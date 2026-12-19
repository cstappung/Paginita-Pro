"""Versión "foto" de la app: una carpeta de archivos estáticos que funciona sin servidor (p. ej. como artifact de Claude).

`run.py exportar` la crea en artifact/. Lleva los avisos ya analizados, todo lo que necesitan las fichas y un mapa base propio
hecho con OpenStreetMap, porque ahí no se pueden cargar mapas ni fotos de otros sitios. Deja fuera las fotos y quién publica.
Lo que la app pide a /api/... lo responde web/estatico/estatico.js a partir de estos archivos.
"""
from __future__ import annotations

import json
import logging
import re
import shutil
import time
from datetime import date, datetime
from pathlib import Path
from typing import Any, Callable

import numpy as np
import requests

from . import analysis, db, entorno, pois
from .config import DATA_DIR

log = logging.getLogger(__name__)

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
OUT = ROOT / "artifact"
OUT_WEB = ROOT / "version-web"
LEAFLET_CSS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
SKIP = {"seller", "demo"}                # quién publica: dato de personas (las fotos sí van: Paginita las muestra desde el portal)
BASE_PATH = DATA_DIR / "mapabase.json"
PARTIAL = DATA_DIR / "mapabase.parcial.json"
BASE_BOX = (-33.72, -70.95, -33.15, -70.42)     # sur, oeste, norte, este
PART = 7_000_000                                # tamaño aproximado de cada archivo de avisos


def _dump(path: Path, data: Any) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    raw = json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False).replace(chr(0xFFFD), "").encode()      # letras que ya venían rotas en el aviso
    path.write_bytes(raw)
    return len(raw)


def _clean(v: Any) -> Any:
    if isinstance(v, bool):
        return int(v)
    if isinstance(v, float) and v == int(v):
        return int(v)
    return v


CONTACT = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+|(?<![\d.,])(?:\+?56[\s-]?)?9[\s-]?\d{4}[\s-]?\d{4}(?![\d.,])")


def no_contact(v: Any) -> Any:
    """Algunos avisos llevan teléfonos o correos escritos en el título o la dirección"""
    return CONTACT.sub("", v).strip() if isinstance(v, str) else v


def column(vals: list[Any]) -> dict[str, Any]:
    """Una columna: valores tal cual, o índices a un diccionario si se repiten mucho."""
    if any(isinstance(v, str) for v in vals):
        uniq = sorted({v for v in vals if v is not None})
        if len(uniq) < len(vals) / 2:
            pos = {v: i for i, v in enumerate(uniq)}
            return {"d": uniq, "v": [None if v is None else pos[v] for v in vals]}
    out: dict[str, Any] = {"v": [_clean(v) for v in vals]}
    if any(isinstance(v, bool) for v in vals):
        out["b"] = 1
    return out


# ====================================================================== mapa base
MAJOR = {"motorway": 0, "trunk": 0, "motorway_link": 1, "trunk_link": 1, "primary": 1, "secondary": 2, "tertiary": 3,
         "primary_link": 3, "secondary_link": 3}


def _line(geom: list[dict[str, float]], eps: float) -> list[int]:
    """Coordenadas en enteros de 1e-5 grados, cada punto como diferencia con el anterior."""
    pts = [[g["lat"], g["lon"]] for g in geom if g]
    if len(pts) > 2 and pts[0] == pts[-1]:      # cerrada: se simplifica por mitades
        m = len(pts) // 2
        pts = pois._rdp(pts[: m + 1], eps)[:-1] + pois._rdp(pts[m:], eps)
    else:
        pts = pois._rdp(pts, eps)
    out, pa, po = [], 0, 0
    for a, o in pts:
        a, o = round(a * 1e5), round(o * 1e5)
        out += [a - pa, o - po]
        pa, po = a, o
    return out


def fetch_base() -> dict[str, Any]:
    """Se baja por pasos y cada uno queda guardado: si Overpass está ocupado, la próxima vez se sigue desde ahí."""
    s, w, n, e = BASE_BOX
    bb = f"({s},{w},{n},{e})"
    part: dict[str, list[Any]] = json.loads(PARTIAL.read_text(encoding="utf-8")) if PARTIAL.exists() else {}

    def step(key: str, body: str, conv: Callable[[dict[str, Any]], Any]) -> list[Any]:
        if key not in part:
            for attempt in range(4):
                try:
                    els = pois._overpass(f"[out:json][timeout:85];{body}")["elements"]
                    break
                except RuntimeError:
                    if attempt == 3:
                        raise
                    time.sleep(30)
            part[key] = [x for x in map(conv, els) if x]
            _dump(PARTIAL, part)
            log.info("Mapa base: %s (%d)", key, len(part[key]))
            time.sleep(2)
        return part[key]

    def area(el: dict[str, Any]) -> list[int] | None:
        g = el["geometry"]
        lat, lon = [p["lat"] for p in g], [p["lon"] for p in g]
        return _line(g, 4e-5) if (max(lat) - min(lat)) * (max(lon) - min(lon)) >= 1e-6 else None     # ~100 x 100 m

    way = lambda el: [el["id"], el["tags"].get("name") or "", _line(el["geometry"], 3e-5)]
    out: dict[str, Any] = {"at": date.today().isoformat()}
    out["vias"] = step("vias", f'way["highway"~"^({"|".join(MAJOR)})$"]{bb};out tags geom;',
                       lambda el: [MAJOR[el["tags"]["highway"]], el["tags"].get("name") or "", _line(el["geometry"], 2e-5)])
    out["agua"] = step("agua", f'way["natural"="water"]{bb};out geom;', area)
    out["rios"] = step("rios", f'way["waterway"~"^(river|canal)$"]{bb};out geom;', lambda el: _line(el["geometry"], 4e-5))
    out["verde"] = step("verde", f'way["leisure"~"^(park|golf_course|nature_reserve)$"]{bb};out geom;', area)
    out["limites"] = step("limites", f'relation["boundary"="administrative"]["admin_level"="8"]{bb};way(r){bb};out geom;',
                          lambda el: _line(el["geometry"], 5e-5))
    k, calles = 4, {}
    for i in range(k):
        for j in range(k):
            b = (s + (n - s) * i / k, w + (e - w) * j / k, s + (n - s) * (i + 1) / k, w + (e - w) * (j + 1) / k)
            box = ",".join(f"{x:.4f}" for x in b)
            for wid, name, g in step(f"calles {i}{j}", f'way["highway"~"^(residential|unclassified|living_street)$"]({box});out tags geom;', way):
                calles[wid] = (name, g)
    names: dict[str, int] = {}
    nid = lambda name: names.setdefault(name, len(names)) if name else -1
    out["vias"] = [[c, nid(name), g] for c, name, g in out["vias"]]
    out["calles"] = [[nid(name), g] for name, g in calles.values()]
    out["nombres"] = list(names)
    return out


def base_map() -> dict[str, Any]:
    if BASE_PATH.exists():
        return json.loads(BASE_PATH.read_text(encoding="utf-8"))
    d = fetch_base()
    _dump(BASE_PATH, d)
    PARTIAL.unlink(missing_ok=True)
    return d


# ====================================================================== fichas
def fichas(data: dict[str, Any]) -> dict[str, Any]:
    """Lo que la ficha calcula en el servidor y no está en el listado, en el mismo orden que los avisos."""
    recs = [data["_recs"][l["id"]] for l in data["listings"]]
    exact = [i for i, r in enumerate(recs) if r["exact"]]
    lat, lng = [recs[i]["lat"] for i in exact], [recs[i]["lng"] for i in exact]
    tabla: dict[str, dict[str, int]] = {"riesgos": {}, "zonas": {}, "pagado": {}}

    def idx(t: str, v: Any) -> int | None:
        return None if v is None else tabla[t].setdefault(json.dumps(v, ensure_ascii=False), len(tabla[t]))

    n = len(recs)
    out: dict[str, Any] = {"delitos": [None] * n, "riesgos": [None] * n, "zona": [None] * n, "pagado": [None] * n, "historial": {}}
    dens = entorno.crime_density(np.array(lat), np.array(lng)) if exact else None
    hz = entorno.hazards(lat, lng) if exact else None
    for k, i in enumerate(exact):
        if dens is not None:
            out["delitos"][i] = [round(float(v)) for v in dens[k]]
        if hz is not None:
            out["riesgos"][i] = [idx("riesgos", {"t": entorno.TIPOS_RIESGO[t], "nivel": nv, "x": x, "f": f}) for t, nv, x, f in hz[k]]
        out["zona"][i] = idx("zonas", entorno.zoning(lat[k], lng[k]))
    for i, r in enumerate(recs):
        if r["op"] == "venta":
            out["pagado"][i] = idx("pagado", entorno.paid_ref(r["grp"], r["comuna"], r["proj"], r["age"], r["area"]))
    for lid, h in db.fetch_price_history([r["id"] for r in recs]).items():
        if len(h) > 1:
            out["historial"][lid] = [[x[0][:10], x[1], x[2]] for x in h]
    d = entorno.data("delitos") or {}
    out["tipos_delito"] = [n_ for n_, _ in entorno.DELITOS.values()]
    out["delitos_med"] = [] if dens is None else [round(float(x)) for x in np.median(dens, axis=0)]
    out["delitos_desde"], out["delitos_hasta"] = d.get("desde"), d.get("hasta")
    out["ventanas"] = {t: {"ventana": v["ventana"], "url": v["url"]} for t, v in ((entorno.data("pagado") or {}).get("tipos") or {}).items()}
    out["tablas"] = {t: [json.loads(x) for x in v] for t, v in tabla.items()}
    return out


# ====================================================================== página
def _page(hoy: date) -> str:
    html = (WEB / "index.html").read_text(encoding="utf-8")
    body = re.search(r"<body>(.*)</body>", html, re.S).group(1)
    body = body.replace('<script type="module" src="js/main.js"></script>',
                        '<script src="estatico.js"></script>\n  <script type="module" src="js/main.js"></script>')
    meses = "ene feb mar abr may jun jul ago sep oct nov dic".split()
    foto = f"{hoy.day} {meses[hoy.month - 1]} {hoy.year}"
    body = body.replace("Calculando valor de mercado…", "Cargando avisos…")
    body = body.replace('<span id="dataset-badge"', f'<span class="badge foto" title="Los avisos no se actualizan solos en esta página">Foto del {foto}</span>\n      <span id="dataset-badge"')
    return f"""<title>Radar Inmobiliario Santiago</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap">
<link rel="stylesheet" href="css/leaflet.css">
<link rel="stylesheet" href="css/app.css">
<link rel="stylesheet" href="estatico.css">
{body}"""


def _document(page: str) -> str:
    """La misma página como documento completo, para subirla a cualquier sitio (un artifact agrega esto solo)."""
    head, body = page.split("\n\n", 1)
    return ("<!DOCTYPE html>\n<html lang=\"es\">\n<head>\n<meta charset=\"utf-8\">\n"
            "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
            "<meta name=\"robots\" content=\"noindex\">\n"
            f"{head}\n</head>\n<body>\n{body}\n</body>\n</html>\n")


def _data_day() -> date:
    """Día de los datos: el de la última actualización, no el de la exportación."""
    try:
        return datetime.fromisoformat(db.get_meta("last_scrape")["at"]).astimezone().date()
    except (TypeError, ValueError, KeyError):
        return date.today()


def build(out: Path | None = None, web: bool = False, solo_datos: bool = False) -> dict[str, int]:
    """web=True: carpeta version-web/ con index.html, para un sitio normal. Si no, artifact/ con pagina.html.
    solo_datos=True: solo out/datos/*.json (Paginita Pro: la interfaz vive en el sitio y los datos en Storage, nube.py)."""
    out = out or (OUT_WEB if web else OUT)
    base = base_map()      # primero: si no se puede bajar, no se toca la versión anterior
    data = analysis.get_analysis("real")
    if out.exists():
        shutil.rmtree(out, ignore_errors=True)      # si otro programa la tiene abierta, se reescribe encima
    out.mkdir(parents=True, exist_ok=True)
    sizes: dict[str, int] = {}

    L = data["listings"]
    keys = [k for k in dict.fromkeys(k for l in L for k in l) if k not in SKIP]
    parts: list[dict[str, Any]] = [{}]
    acc = 0
    for k in keys:
        vals = [l.get(k) for l in L]
        c = column([no_contact(v) for v in vals] if k in ("title", "addr", "barrio") else vals)
        size = len(json.dumps(c, ensure_ascii=False, separators=(",", ":")).encode())
        if acc and acc + size > PART:
            parts.append({})
            acc = 0
        parts[-1][k] = c
        acc += size
    for i, p in enumerate(parts):
        sizes[f"avisos-{i}"] = _dump(out / "datos" / f"avisos-{i}.json", p)

    meta = {k: v for k, v in data.items() if not k.startswith("_") and k != "listings"}
    from .server import api_entorno
    files = {
        "meta": {**meta, "partes": len(parts), "n": len(L)}, "fichas": fichas(data), "entorno": api_entorno(),
        "riesgos": entorno.hazard_map(), "pois": pois._load_file(),
        "buses": json.loads(pois.BUSES_PATH.read_text(encoding="utf-8")) if pois.BUSES_PATH.exists() else None,
    }
    files["calles"] = {"calles": base.pop("calles"), "nombres": base["nombres"]}
    files["mapabase"] = base
    for name, d in files.items():
        sizes[name] = _dump(out / "datos" / f"{name}.json", d)

    if solo_datos:
        return sizes
    shutil.copytree(WEB / "js", out / "js", dirs_exist_ok=True)
    shutil.copytree(WEB / "css", out / "css", dirs_exist_ok=True)
    for f in ("estatico.js", "estatico.css"):
        shutil.copy(WEB / "estatico" / f, out / f)
    css = DATA_DIR / "leaflet.css"
    if not css.exists():
        r = requests.get(LEAFLET_CSS, timeout=30)
        r.raise_for_status()
        css.write_text(re.sub(r"url\([^)]*\)", "none", r.text), encoding="utf-8")      # sus iconos no se usan
    shutil.copy(css, out / "css" / "leaflet.css")
    page = _page(_data_day())
    (out / ("index.html" if web else "pagina.html")).write_text(_document(page) if web else page, encoding="utf-8")
    return sizes
