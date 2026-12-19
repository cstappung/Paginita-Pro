"""Entorno de cada propiedad: seguridad, riesgos naturales, plan regulador, precios pagados y metro futuro.

Todo viene de fuentes públicas y se guarda en data/entorno/ (se refresca solo cuando vence):
  * delitos    Carabineros de Chile, mapa STOP: casos de los últimos 90 días en celdas de ~6 ha
  * riesgos    MINVU (Centro de Estudios): Plan Regulador Metropolitano, planes comunales y estudios regionales
  * planos     MINVU: zonas de los planes reguladores comunales
  * pagado     compraventas inscritas en el SII, procesadas por LucasFinanzas
  * metro      OpenStreetMap: estaciones en construcción o proyectadas
  * app/datos/delitos_comunas.json: casos policiales por comuna y año (CEAD), fijo, viene con la app

Regla: nada de esto se calcula para avisos sin ubicación exacta (solo el dato de su comuna).
"""
from __future__ import annotations

import json
import logging
import math
import re
import threading
import time
import unicodedata
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Callable
from urllib.parse import quote, unquote

import numpy as np
import requests
import shapely
from scipy.spatial import cKDTree
from shapely.geometry import mapping, shape

from .config import COMUNAS, DATA_DIR

log = logging.getLogger(__name__)

DIR = DATA_DIR / "entorno"
UA = {"User-Agent": "RadarInmobiliario/1.0 (uso personal; analisis de mercado inmobiliario)"}
BBOX = (-70.95, -33.80, -70.40, -33.15)      # oeste, sur, este, norte
BBOX_STR = ",".join(map(str, BBOX))
KX, KY = math.cos(math.radians(-33.45)) * 111_320.0, 110_540.0

_lock = threading.Lock()
_mem: dict[str, Any] = {}             # datos ya leídos y estructuras derivadas
_state: dict[str, Any] = {"loading": None, "errors": {}, "tried": {}}


def xy(lat: Any, lng: Any) -> np.ndarray:
    lat, lng = np.atleast_1d(np.asarray(lat, float)), np.atleast_1d(np.asarray(lng, float))
    return np.column_stack([(lng + 70.65) * KX, (lat + 33.45) * KY])


def norm(s: Any) -> str:
    t = unicodedata.normalize("NFD", str(s or ""))
    return re.sub(r"\s+", " ", "".join(c for c in t if not unicodedata.combining(c))).strip().lower()


# ====================================================================== delitos (STOP, Carabineros)
STOP = "https://stop.carabineros.cl/"
DELITOS = {       # código en el mapa → (nombre, peso en el índice)
    "EVE_ROB_VI": ("Robos con violencia", 4.0),
    "EVE_LESIONES": ("Lesiones", 3.0),
    "EVE_ROB_FU": ("Robos con fuerza", 2.0),
    "EVE_HURTO": ("Hurtos", 1.0),
}
PESOS = np.array([w for _, w in DELITOS.values()])
SIGMA_M = 250.0              # ancho del suavizado: pesa sobre todo lo que pasa a pocas cuadras
CIRCLE_KM2 = math.pi * 0.25  # círculo de 500 m de radio


def _fetch_delitos() -> dict[str, Any]:
    """Cuatro consultas, iguales a las del mapa público. Las celdas calzan entre sí."""
    s = requests.Session()
    s.headers.update(UA)
    s.get(STOP, timeout=40).raise_for_status()
    h = {"X-XSRF-TOKEN": unquote(s.cookies.get("XSRF-TOKEN", "")), "X-Requested-With": "XMLHttpRequest",
         "Accept": "application/json"}
    desde, hasta = f"{date.today() - timedelta(days=91)} 23:59", f"{date.today()} 00:00"
    cells: dict[tuple[float, float], list[int]] = {}
    rango: list[str] = []
    for i, code in enumerate(DELITOS):
        time.sleep(2)
        r = s.post(f"{STOP}serviceCall4/{BBOX_STR}/{code}/14/{quote(desde)}/{quote(hasta)}", headers=h, timeout=120)
        r.raise_for_status()
        total = 0
        for f in r.json().get("features", []):
            p = f.get("properties") or {}
            if f.get("id") == "bbox":
                rango += [x for x in (p.get("event_fecha_min"), p.get("event_fecha_max")) if x]
                continue
            n = int(p.get("cantidad") or 0)
            g = f.get("geometry") or {}
            if n <= 0 or g.get("type") not in ("Polygon", "MultiPolygon"):
                continue
            c = shape(g).centroid
            cells.setdefault((round(c.y, 5), round(c.x, 5)), [0] * len(DELITOS))[i] += n
            total += n
        if total < 200:                      # en todo Santiago siempre hay miles: algo cambió en la fuente
            raise ValueError(f"STOP devolvió {total} casos de {code}")
    return {"desde": min(rango, default=None), "hasta": max(rango, default=None),
            "cells": [[lat, lng, *n] for (lat, lng), n in cells.items()]}


def _fetch_poblacion() -> dict[str, Any]:
    """Personas por manzana (Censo, publicado por MINVU), como puntos."""
    mz: list[list[float]] = []
    n = 0
    while True:
        r = requests.post(f"{ARC}Censo_RM/FeatureServer/0/query", headers=UA, timeout=120, data={
            "where": "n_per > 0", "geometry": BBOX_STR, "geometryType": "esriGeometryEnvelope", "inSR": 4326, "outSR": 4326,
            "spatialRel": "esriSpatialRelIntersects", "outFields": "n_per", "returnGeometry": "false", "orderByFields": "FID",
            "returnCentroid": "true", "geometryPrecision": 5, "resultOffset": n, "resultRecordCount": 2000, "f": "json"})
        r.raise_for_status()
        j = r.json()
        if "features" not in j:
            raise ValueError(f"Censo: {str(j)[:120]}")
        mz += [[round(f["centroid"]["y"], 5), round(f["centroid"]["x"], 5), int(f["attributes"]["n_per"])]
               for f in j["features"] if f.get("centroid")]
        n += len(j["features"])
        if not j["features"] or not j.get("exceededTransferLimit"):
            break
        time.sleep(0.3)
    total = sum(m[2] for m in mz)
    if total < 4_000_000:
        raise ValueError(f"solo llegaron {total} personas")
    return {"mz": mz}


def _prep_delitos(d: dict[str, Any]) -> dict[str, Any]:
    a = np.array(d["cells"], float)
    return {"tree": cKDTree(xy(a[:, 0], a[:, 1])), "n": a[:, 2:]}


def _around(d: dict[str, Any], lat: Any, lng: Any, k: int) -> np.ndarray:
    """Suma suavizada de lo que hay alrededor, en la escala de un círculo de 500 m de radio."""
    q = xy(lat, lng)
    k = min(k, len(d["n"]))
    out = np.zeros((len(q), d["n"].shape[1]))
    for s in range(0, len(q), 8000):
        dist, idx = d["tree"].query(q[s:s + 8000], k=k, distance_upper_bound=3 * SIGMA_M)
        dist, idx = dist.reshape(-1, k), idx.reshape(-1, k)
        ok = np.isfinite(dist)
        w = np.where(ok, np.exp(-0.5 * (np.where(ok, dist, 0) / SIGMA_M) ** 2), 0.0)
        out[s:s + 8000] = np.einsum("ij,ijk->ik", w, d["n"][np.where(ok, idx, 0)])
    return out / (2 * math.pi * (SIGMA_M / 1000) ** 2) * CIRCLE_KM2


def crime_density(lat: Any, lng: Any) -> np.ndarray | None:
    """Casos en 90 días dentro de ~500 m a la redonda, por tipo (n × 4), suavizados."""
    d = _prepared("delitos", _prep_delitos)
    return None if d is None else _around(d, lat, lng, 160)


def residents(lat: Any, lng: Any) -> np.ndarray | None:
    """Personas que viven en ese mismo círculo (Censo)."""
    d = _prepared("poblacion", lambda d: {"tree": cKDTree(xy([m[0] for m in d["mz"]], [m[1] for m in d["mz"]])),
                                          "n": np.array([[m[2]] for m in d["mz"]], float)})
    return None if d is None else _around(d, lat, lng, 400)[:, 0]


# ====================================================================== riesgos naturales (MINVU)
ARC = "https://services3.arcgis.com/cTnMkBRk4HWkUCRo/ArcGIS/rest/services/"
# Nivel 3 = área de riesgo de un plan regulador (tiene efecto legal sobre lo que se puede construir),
# 2 = señalada por estudios o a pocos metros de la falla, 1 = exposición menor.
NIVELES = {3: "Área de riesgo oficial", 2: "Señalada por estudios", 1: "Exposición menor"}
TIPOS_RIESGO = {
    "inundacion": "Inundación", "quebrada": "Quebrada", "remocion": "Deslizamientos y aluviones",
    "suelo": "Suelo inestable", "falla": "Falla San Ramón", "sismo": "Respuesta del suelo en sismos",
    "incendio": "Incendio forestal", "peligrosas": "Actividades peligrosas",
}
PRMS, PRC = "Plan Regulador Metropolitano (MINVU)", "Plan regulador comunal (MINVU)"
REGIONAL = "Estudio regional de amenazas publicado por MINVU"


def _arc(service: str, layer: int, offset: float = 0.00005) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    while True:
        r = requests.post(f"{ARC}{service}/FeatureServer/{layer}/query", headers=UA, timeout=180, data={
            "where": "1=1", "geometry": BBOX_STR, "geometryType": "esriGeometryEnvelope", "inSR": 4326, "outSR": 4326,
            "spatialRel": "esriSpatialRelIntersects", "outFields": "*", "maxAllowableOffset": offset,
            "geometryPrecision": 5, "resultOffset": len(out), "resultRecordCount": 500, "f": "geojson"})
        r.raise_for_status()
        j = r.json()
        if "features" not in j:
            raise ValueError(f"{service}/{layer}: {str(j)[:120]}")
        out += j["features"]
        more = j.get("exceededTransferLimit") or (j.get("properties") or {}).get("exceededTransferLimit")
        if not j["features"] or (len(j["features"]) < 500 and not more):
            return out
        time.sleep(0.3)


def _clean(s: Any) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[\x00-\x1f\x7f-\x9f\xad]", " ", str(s or ""))).strip(" -")


def _r_prms_inund(p: dict[str, Any]) -> tuple:
    t = _clean(p.get("RIESGO"))
    if "Excavaciones" in t:
        return "suelo", 3, "Zona de excavaciones y laboreos mineros", PRMS
    if "Mal Drenaje" in t:
        return "inundacion", 2, "Suelos de mal drenaje", PRMS
    if "Poco Frecuente" in _clean(p.get("ZONA")):
        return "inundacion", 2, "Área inundable poco frecuente (cada 25 a 100 años)", PRMS
    return "inundacion", 3, "Área de riesgo de inundación normada", PRMS


def _r_prms_suelo(p: dict[str, Any]) -> tuple:
    sector = _clean(p.get("ORD_2"))
    if norm(sector).startswith("conos de dey"):
        return "remocion", 3, "Cono de deyección: por ahí bajan los aluviones de la quebrada", PRMS
    return "suelo", 3, f"Derrumbe o asentamiento del suelo{f' ({sector})' if sector else ''}", PRMS


def _r_prms_remocion(p: dict[str, Any]) -> tuple:
    sector = _clean(p.get("SECTOR"))
    return "remocion", 3, f"Área de riesgo de remoción en masa normada{f' ({sector})' if sector else ''}", PRMS


def _r_prc(p: dict[str, Any]) -> tuple:
    n, cat = _clean(p.get("NOMBRE")), norm(p.get("CAT"))
    t = norm(n)
    tipo = "remocion" if "remocion" in cat else "inundacion" if "inund" in cat + t or "napa" in t else "suelo"
    if "derrumbe" in t or "asentamiento" in t:
        tipo = "suelo"
    elif "quebrada" in t and "inund" not in t:
        tipo = "quebrada"
    return tipo, 3, n[:140] or "Área de riesgo", f"{PRC} · {_clean(p.get('COMUNA'))}"


def _r_flujos(p: dict[str, Any]) -> tuple | None:
    lv = {"alto": 2, "medio": 1}.get(norm(p.get("CLASE_PELI")))
    if not lv:
        return None
    if norm(p.get("TIPO_DE_FE")) == "flujo de detritos":
        return "remocion", 2, "Peligro alto de flujos de detritos (aluviones)", REGIONAL
    return "inundacion", lv, f"Peligro {'alto' if lv == 2 else 'medio'} de crecida de ríos o esteros", REGIONAL


def _r_inund(p: dict[str, Any]) -> tuple | None:
    lv = {"alto": 2, "medio": 1}.get(norm(p.get("RANGOS")))
    return ("inundacion", lv, f"Zona inundable de nivel {'alto' if lv == 2 else 'medio'}", REGIONAL) if lv else None


def _r_sismo(p: dict[str, Any]) -> tuple:
    muy = norm(p.get("RESPUESTA")).startswith("muy")
    return "sismo", 2 if muy else 1, f"{'Muy mala' if muy else 'Mala'} respuesta sísmica: el suelo amplifica más los temblores", REGIONAL


def _r_lara(que: str) -> Callable[[dict[str, Any]], tuple | None]:
    def f(p: dict[str, Any]) -> tuple | None:
        m = re.match(r"(\d+)", _clean(p.get("Indice")))
        lv = {25: 1, 50: 2, 75: 2}.get(int(m.group(1)), 0) if m else 0
        return ("remocion", lv, f"Susceptibilidad de {que}: índice {_clean(p['Indice'])} de 100",
                "Lara, Sepúlveda y Celis (2018), publicado por MINVU") if lv else None
    return f


CAPAS: list[tuple[str, int, Callable[[dict[str, Any]], tuple | None]]] = [
    ("PGIOT_RIESGOS_RM_", 1, _r_prms_inund),
    ("PGIOT_RIESGOS_RM_", 2, lambda p: ("inundacion", 2, "Afloramiento de napas subterráneas", PRMS)),
    ("PGIOT_RIESGOS_RM_", 3, _r_prms_suelo),
    ("PGIOT_RIESGOS_RM_", 4, _r_prms_remocion),
    ("PGIOT_RIESGOS_RM_", 5, lambda p: ("peligrosas", 2, _clean(p.get("NOMBRE_")).replace("Agurre", "Aguirre")
                                        or "Área de riesgo por actividades peligrosas", PRMS)),
    ("Riesgos_IPT", 1, _r_prc),
    ("Visor_riesgo", 3, _r_flujos),
    ("Visor_riesgo", 4, _r_inund),
    ("Visor_riesgo", 5, lambda p: ("incendio", 2, "Alto riesgo de incendio forestal", REGIONAL)),
    ("Visor_riesgo", 7, lambda p: ("remocion", 2, "Alcance de flujos concentrados (barro y agua) que bajan de las quebradas", REGIONAL)),
    ("Riesgo_sernageomin_RMS", 3, _r_sismo),
    ("Susceptibilidad_agol", 2, _r_lara("deslizamiento de rocas")),
    ("Susceptibilidad_agol", 3, _r_lara("caída de rocas")),
    ("Susceptibilidad_agol", 4, _r_lara("deslizamiento de suelo")),
    ("Susceptibilidad_agol", 5, _r_lara("flujos de escombros")),
]
FALLA_M = ((500, 2), (1500, 1))     # distancia a la traza → nivel (criterio de la app)


def _geom(g: Any) -> Any:
    g = shape(g) if isinstance(g, dict) else g
    return g if g.is_valid else shapely.make_valid(g, method="structure", keep_collapsed=False)


def _fetch_riesgos() -> dict[str, Any]:
    """Áreas [tipo, nivel, texto, fuente, geometría], quebradas con su faja y trazas de la falla."""
    areas: list[list[Any]] = []
    for service, layer, rule in CAPAS:
        feats = _arc(service, layer)
        if not feats:
            raise ValueError(f"{service}/{layer} llegó vacía")
        for f in feats:
            r = rule(f["properties"])
            if r and f.get("geometry"):
                areas.append([*r, f["geometry"]])
        time.sleep(0.5)
    quebradas = [[f["properties"].get("NOMBRE"), float(f["properties"].get("FAJA") or 40), f["geometry"]]
                 for f in _arc("PGIOT_RIESGOS_RM_", 0) if f.get("geometry")]
    falla = [f["geometry"] for s, l in (("Visor_riesgo", 1), ("GRD_RMS", 10)) for f in _arc(s, l) if f.get("geometry")]
    if not quebradas or not falla:
        raise ValueError("faltan las quebradas o la falla")
    return {"areas": areas, "quebradas": quebradas, "falla": falla}


def _metric(g: Any) -> Any:
    """Geometría en metros, con el mismo plano local que `xy`."""
    return shapely.transform(g, lambda c: np.column_stack([(c[:, 0] + 70.65) * KX, (c[:, 1] + 33.45) * KY]))


def _prep_riesgos(d: dict[str, Any]) -> dict[str, Any]:
    info: list[tuple] = []
    geoms: list[Any] = []
    for tipo, nivel, texto, fuente, g in d["areas"]:
        for part in shapely.get_parts(_geom(g)):        # por partes: el índice descarta mucho más rápido
            if part.geom_type == "Polygon" and not part.is_empty:
                info.append((tipo, nivel, texto, fuente))
                geoms.append(_metric(part))
    return {"info": info, "areas": np.array(geoms, dtype=object), "cache": {},
            "q_tree": shapely.STRtree([_metric(shape(g)) for _, _, g in d["quebradas"]]),
            "quebradas": [(_clean(n), f) for n, f, _ in d["quebradas"]],
            "falla": shapely.union_all([_metric(shape(g)) for g in d["falla"]])}


def hazards(lat: Any, lng: Any) -> list[list[tuple]] | None:
    """Por punto, los riesgos (tipo, nivel, texto, fuente) de mayor a menor; el peor de cada tipo."""
    d = _prepared("riesgos", _prep_riesgos)
    if d is None:
        return None
    keys = [(round(a, 5), round(b, 5)) for a, b in zip(np.atleast_1d(lat).tolist(), np.atleast_1d(lng).tolist())]
    todo = list({k for k in keys if k not in d["cache"]})       # cada punto se calcula una sola vez
    if todo:
        d["cache"].update(zip(todo, _hazards(d, [k[0] for k in todo], [k[1] for k in todo])))
    return [d["cache"][k] for k in keys]


def _hazards(d: dict[str, Any], lat: list[float], lng: list[float]) -> list[list[tuple]]:
    pts = shapely.points(xy(lat, lng))
    found: list[dict[str, tuple]] = [{} for _ in pts]

    def put(i: int, r: tuple) -> None:
        if r[0] not in found[i] or r[1] > found[i][r[0]][1]:
            found[i][r[0]] = r
    # se buscan los puntos dentro de cada área (y no al revés): así las áreas, que son complejas, se preparan una vez
    for j, i in zip(*shapely.STRtree(pts).query(d["areas"], predicate="intersects")):
        put(int(i), d["info"][j])
    for i, j in zip(*d["q_tree"].query(pts, predicate="dwithin", distance=150.0)):
        name, faja = d["quebradas"][j]
        dist = float(shapely.distance(pts[i], d["q_tree"].geometries[j]))
        near = dist <= faja
        put(int(i), ("quebrada", 3 if near else 1, f"A {dist:.0f} m de la quebrada {name or 'sin nombre'}"
                     + (f", dentro de su faja de {faja:.0f} m" if near else ""), PRMS))
    df = shapely.distance(pts, d["falla"])
    for i in np.nonzero(df <= FALLA_M[-1][0])[0]:
        lv = next(n for m, n in FALLA_M if df[i] <= m)
        put(int(i), ("falla", lv, f"A unos {round(float(df[i]) / 10) * 10} m de la traza mapeada (posición aproximada)",
                     "Trazas publicadas por MINVU"))
    return [sorted(f.values(), key=lambda r: -r[1]) for f in found]


def hazard_map() -> dict[str, Any] | None:
    """Capas de riesgo para dibujar, sin los niveles bajos (cubrirían media ciudad)."""
    d = data("riesgos")
    if d is None:
        return None
    feats = []
    for tipo, nivel, texto, fuente, g in d["areas"]:
        if nivel >= 2:
            s = _geom(g).simplify(0.00015)
            if not s.is_empty:
                feats.append({"type": "Feature", "properties": {"t": tipo, "n": nivel, "x": texto, "f": fuente},
                              "geometry": mapping(s)})
    for name, faja, g in d["quebradas"]:
        feats.append({"type": "Feature", "geometry": g, "properties": {
            "t": "quebrada", "n": 3, "x": f"Quebrada {_clean(name)} (faja de {faja:.0f} m)", "f": PRMS}})
    for g in d["falla"]:
        feats.append({"type": "Feature", "geometry": g, "properties": {
            "t": "falla", "n": 2, "x": "Falla San Ramón (traza aproximada)", "f": "MINVU"}})
    feats.sort(key=lambda f: f["properties"]["n"])       # los altos quedan dibujados encima
    return {"type": "FeatureCollection", "features": feats, "tipos": TIPOS_RIESGO}


# ====================================================================== planes reguladores comunales
def _fetch_planos() -> dict[str, Any]:
    meta = requests.get(f"{ARC}PRC_2022/FeatureServer", params={"f": "json"}, headers=UA, timeout=60).json()
    zonas = []
    for layer in meta["layers"]:
        for f in _arc("PRC_2022", layer["id"], 0.00003):
            p = f["properties"]
            zona = _clean(p.get("SIGLA") or p.get("ZONA"))
            nombre = _clean(p.get("NOMBRE")) or _clean(p.get("CLASE") or p.get("TIPO"))
            g = f.get("geometry")
            if not g or not (zona or nombre):
                continue
            extra = {k: _clean(v) for k, v in (("usos", p.get("UPERM")), ("prohibidos", p.get("UPROH")),
                                               ("pisos", p.get("ALT_EMAX_P")), ("constructibilidad", p.get("COEF_CONST")))
                     if _clean(v) and _clean(v) != "0"}
            zonas.append([layer["name"].replace("_", " "), zona, nombre, extra, g])
        time.sleep(0.3)
    if len(zonas) < 2000:
        raise ValueError(f"solo llegaron {len(zonas)} zonas")
    return {"zonas": zonas}


def zoning(lat: float, lng: float) -> dict[str, Any] | None:
    d = _prepared("planos", lambda d: {"tree": shapely.STRtree([_geom(z[4]) for z in d["zonas"]]), "z": d["zonas"]})
    if d is None:
        return None
    hits = d["tree"].query(shapely.Point(lng, lat), predicate="intersects")
    if not len(hits):
        return None
    j = min(hits, key=lambda i: d["tree"].geometries[i].area)
    plan, zona, nombre, extra, _ = d["z"][j]
    return {"plan": plan, "zona": zona, "nombre": nombre, **extra}


# ====================================================================== precios pagados (SII)
PAGADO = {"departamento": "https://www.lucasfinanzas.cl/herramientas/precio-m2-departamentos-santiago/",
          "casa": "https://www.lucasfinanzas.cl/herramientas/precio-m2-casas/"}


def _fetch_pagado() -> dict[str, Any]:
    out: dict[str, Any] = {"tipos": {}}
    for tipo, url in PAGADO.items():
        page = requests.get(url, headers=UA, timeout=60)
        page.raise_for_status()
        raw = None
        for js in dict.fromkeys(re.findall(r'(?:data-)?src="(https://www\.lucasfinanzas\.cl/[^"]+\.js[^"]*)"', page.text)):
            m = re.search(r"VM2_DATOS\s*=\s*(?=\{)", (t := requests.get(js, headers=UA, timeout=60).text))
            if m and '"comunas"' in t[m.end():m.end() + 3000]:
                raw = json.JSONDecoder().raw_decode(t, m.end())[0]
                break
            time.sleep(0.5)
        if not raw:
            raise ValueError(f"no se encontró la tabla de {tipo}")
        com = {}
        for c in raw["comunas"]:
            if c["zona"] == "Gran Santiago":
                com[c["comuna"]] = {v: {"s": {k: x[:4] for k, x in d["s"].items() if len(x) >= 4 and x[2] is not None},
                                        "var": ((d["s"].get("*|*") or [])[4:5] or [None])[0], "h": [x[:4] for x in d["h"]],
                                        "pm": d.get("pm"), "m2": d.get("m2")}
                                    for v, d in c["v"].items() if d}
        if len(com) < 20:
            raise ValueError(f"solo llegaron {len(com)} comunas de {tipo}")
        out["tipos"][tipo] = {"url": url, "ventana": raw["ventana"], "antiguedad": raw["antiguedad"],
                              "tamano": raw["tamano"], "rangos": raw["tamano_rangos"], "comunas": com}
    return out


def _bin_age(age: float) -> int:
    y = date.today().year - age
    return 0 if y <= 1980 else 1 if y <= 2000 else 2 if y <= 2010 else 3 if y <= 2020 else 4


def paid_ref(grp: str, comuna: str | None, proj: bool, age: float | None, area: float | None) -> dict[str, Any] | None:
    """Lo que se pagó por m² construido en ventas parecidas: comuna, nuevo o usado, antigüedad y tamaño."""
    t = ((data("pagado") or {}).get("tipos") or {}).get(grp)
    c = t and t["comunas"].get(comuna or "")
    if not c or not area:
        return None
    s = (c.get("n" if proj else "u") or {}).get("s") or {}
    m2 = round(area)
    tam = next((t["tamano"][i] for i, (lo, hi) in enumerate(t["rangos"]) if lo <= m2 <= hi), None)
    ant = t["antiguedad"][_bin_age(age)] if age is not None and not proj else None
    for a, b in ((ant, tam), (ant, "*"), ("*", tam), ("*", "*")):
        x = s.get(f"{a}|{b}") if a and b else None
        if x:
            return {"n": x[0], "p25": x[1], "med": x[2], "p75": x[3], "estado": "nuevos" if proj else "usados",
                    "antiguedad": None if a == "*" else a, "tamano": None if b == "*" else b}
    return None


# ====================================================================== metro y tren futuros
def _fetch_metro() -> dict[str, Any]:
    from .pois import _dist_m, _overpass
    w, s, e, n = BBOX
    box = f"({s},{w},{n},{e})"
    els = _overpass(f"""[out:json][timeout:80];
        (node["construction:railway"~"stop|station"]{box};node["proposed:railway"~"stop|station"]{box};)->.a;
        .a out;rel(bn.a)["name"];out body;""")["elements"]
    lineas: dict[int, set[str]] = {}
    for r in els:
        if r["type"] != "relation":
            continue
        name = r.get("tags", {}).get("name", "")
        m = re.search(r"l[ií]nea\s+(\w+)", name, re.I)
        label = f"Línea {m.group(1).upper()}" if m else re.split(r"[:(→]", name)[0].strip() \
            if re.search(r"tren|ramal", name, re.I) else ""
        for mb in r.get("members", []):
            if label and mb["type"] == "node":
                lineas.setdefault(mb["ref"], set()).add(label)
    out: list[dict[str, Any]] = []
    for x in els:
        t = x.get("tags", {})
        if x["type"] != "node" or not t.get("name"):
            continue
        m = re.search(r"20\d\d", t.get("start_date", "") + " " + t.get("opening_date", ""))
        year = int(m.group(0)) if m else None
        st = {"n": re.sub(r"^Estación (?!Central)", "", t["name"]), "lat": x["lat"], "lng": x["lon"], "anio": year,
              "lin": lineas.get(x["id"], set()), "obra": "construction:railway" in t}
        for o in out:       # andenes y sentidos de la misma estación
            if norm(o["n"]) == norm(st["n"]) and o["anio"] == year and _dist_m(o["lat"], o["lng"], st["lat"], st["lng"]) < 400:
                o["lin"] |= st["lin"]
                o["obra"] |= st["obra"]
                break
        else:
            out.append(st)
    if len(out) < 15:
        raise ValueError(f"solo llegaron {len(out)} estaciones futuras")
    # nodos sueltos que repiten una estación ya reconocida con su línea
    out = [o for o in out if o["lin"] or not any(
        p["lin"] and norm(p["n"]) == norm(o["n"]) and _dist_m(p["lat"], p["lng"], o["lat"], o["lng"]) < 400 for p in out)]
    return {"estaciones": [{**o, "lin": ", ".join(sorted(o["lin"]))} for o in out]}


def future_metro(lat: Any, lng: Any) -> tuple[np.ndarray, list[dict[str, Any]]] | None:
    d = _prepared("metro", lambda d: {"tree": cKDTree(xy([s["lat"] for s in d["estaciones"]], [s["lng"] for s in d["estaciones"]])),
                                      "e": d["estaciones"]})
    if d is None:
        return None
    dist, i = d["tree"].query(xy(lat, lng))
    return dist, [d["e"][j] for j in i]


# ====================================================================== delitos por comuna (CEAD, incluido en la app)
def crime_comunas() -> dict[str, Any]:
    """Casos por 100.000 habitantes y por año, el lugar de cada comuna (1 = menos delitos, promedio de
    los últimos 3 años) y su índice de delitos graves (100 = la mejor)."""
    if "cead" not in _mem:
        raw = json.loads((Path(__file__).parent / "datos" / "delitos_comunas.json").read_text(encoding="utf-8"))
        names = [c.nombre for c in COMUNAS if c.nombre in raw["comunas"]]
        groups = list(raw["grupos"])
        rate = {c: {g: [round(n / p * 1e5, 1) for n, p in zip(raw["comunas"][c][g], raw["comunas"][c]["pob"])]
                    for g in groups} for c in names}
        last3 = {c: {g: float(np.mean(rate[c][g][-3:])) for g in groups} for c in names}
        rank: dict[str, dict[str, int]] = {c: {} for c in names}
        for g in groups:
            for i, c in enumerate(sorted(names, key=lambda c: last3[c][g])):
                rank[c][g] = i + 1

        def indice(c: str) -> float:
            lugar = sum(w * (rank[c][g] - 1) for g, w in GRAVES.items()) / sum(GRAVES.values())
            return round(100.0 * (1.0 - lugar / (len(names) - 1)), 1)
        _mem["cead"] = {"anios": raw["anios"], "fuente": raw["fuente"], "hasta": raw["hasta"], "n": len(names),
                        "mediana": {g: float(np.median([rate[c][g][-1] for c in names])) for g in groups},
                        "comunas": {c: {"tasa": rate[c], "lugar": rank[c], "indice": indice(c)} for c in names}}
    return _mem["cead"]


MIN_POP = 1500.0            # bajo esto la tasa por habitante no dice nada (zonas casi sin vecinos)
GRAVES = {"homicidios": 2.0, "violentos": 1.0, "lesiones": 1.0, "casas": 1.0}    # peso de cada uno en la parte comunal


def safety(lat: Any, lng: Any, comunas: list[str]) -> dict[str, np.ndarray] | None:
    """Seguridad 0-100 (100 = la más segura entre las zonas con avisos), en tres partes:
      * 30%  delitos registrados a pocas cuadras, por superficie (lo que se ve en la calle)
      * 30%  los mismos delitos por habitante del entorno (una zona densa no es peor solo por ser densa)
      * 40%  tasa comunal de delitos graves: homicidios (doble), robos violentos, lesiones y robos a casas"""
    dens, pop = crime_density(lat, lng), residents(lat, lng)
    if dens is None:
        return None
    idx = dens @ PESOS
    # cada zona (celda de 300 m) cuenta una vez, para que los sectores con más avisos no definan la escala
    _, first = np.unique(np.floor(xy(lat, lng) / 300.0), axis=0, return_index=True)

    def pct(v: np.ndarray) -> np.ndarray:       # % de zonas con más delitos que esta
        ref = np.sort(v[first])
        return 100.0 * (1.0 - (np.searchsorted(ref, v, "left") + np.searchsorted(ref, v, "right")) / 2.0 / len(ref))
    near = pct(idx)
    rate = pct(idx / np.maximum(pop, MIN_POP)) if pop is not None else near
    cc = crime_comunas()
    com = np.array([cc["comunas"].get(c, {}).get("indice", np.nan) for c in comunas], float)
    local = (near + rate) / 2
    return {"total": np.where(np.isnan(com), local, 0.6 * local + 0.4 * com), "cerca": near, "habitante": rate, "comuna": com}


# ====================================================================== descarga y caché
SOURCES: dict[str, tuple[Callable[[], dict[str, Any]], int, str]] = {      # descarga, días de vigencia, nombre
    "delitos": (_fetch_delitos, 7, "Delitos (Carabineros)"), "pagado": (_fetch_pagado, 30, "Precios pagados (SII)"),
    "metro": (_fetch_metro, 30, "Metro futuro (OpenStreetMap)"), "riesgos": (_fetch_riesgos, 90, "Riesgos naturales (MINVU)"),
    "planos": (_fetch_planos, 180, "Planes reguladores (MINVU)"), "poblacion": (_fetch_poblacion, 365, "Población (Censo)"),
}
RETRY_S = 6 * 3600


def data(name: str) -> dict[str, Any] | None:
    if name not in _mem:
        try:
            _mem[name] = json.loads((DIR / f"{name}.json").read_text(encoding="utf-8"))
        except (OSError, ValueError):
            _mem[name] = None
    return _mem[name]


def _prepared(name: str, build: Callable[[dict[str, Any]], Any]) -> Any:
    d = data(name)
    if d is None:
        return None
    with _lock:
        if _mem.get(f"_{name}", (None,))[0] is not d:
            _mem[f"_{name}"] = (d, build(d))
        return _mem[f"_{name}"][1]


def _expired(name: str) -> bool:
    d = data(name)
    return d is None or datetime.now(timezone.utc) - datetime.fromisoformat(d["at"]) > timedelta(days=SOURCES[name][1])


def refresh(only: list[str] | None = None) -> None:
    """Descarga lo indicado (o lo vencido). Si una fuente falla se conserva lo que había."""
    DIR.mkdir(parents=True, exist_ok=True)
    for name in only if only is not None else [n for n in SOURCES if _expired(n)]:
        _state["loading"] = name
        _state["tried"][name] = time.time()
        try:
            d = {"at": datetime.now(timezone.utc).isoformat(timespec="seconds"), **SOURCES[name][0]()}
            tmp = DIR / f"{name}.tmp"
            tmp.write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            tmp.replace(DIR / f"{name}.json")
            _mem[name] = d
            _state["errors"].pop(name, None)
            log.info("Entorno: %s actualizado", name)
        except Exception as exc:  # noqa: BLE001 - cualquier fuente externa puede cambiar o caerse
            _state["errors"][name] = f"{type(exc).__name__}: {exc}"[:200]
            log.warning("Entorno: %s no se pudo actualizar: %s", name, exc)
        finally:
            _state["loading"] = None


_busy = threading.Lock()


def ensure_fresh() -> None:
    """Lanza en segundo plano la descarga de lo vencido (lo que falló se reintenta a las 6 h)."""
    due = [n for n in SOURCES if _expired(n) and time.time() - _state["tried"].get(n, 0) > RETRY_S]
    if not due or not _busy.acquire(blocking=False):
        return

    def run() -> None:
        try:
            refresh(due)
        finally:
            _busy.release()
    threading.Thread(target=run, daemon=True, name="entorno").start()


def version() -> str:
    return "|".join((data(n) or {}).get("at", "") for n in SOURCES)


def status() -> dict[str, Any]:
    return {"loading": _state["loading"], "fuentes": {
        n: {"nombre": nombre, "at": (data(n) or {}).get("at"), "dias": dias, "error": _state["errors"].get(n)}
        for n, (_, dias, nombre) in SOURCES.items()}}
