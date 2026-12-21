"""Pone en el mapa los avisos que llegaron sin coordenadas (los listados de Portal Inmobiliario no las traen).

Pedir la ficha de cada uno es lo que hizo que el portal marcara la conexión, así que se ubican con lo que ya hay en
la base, de lo más a lo menos preciso (medido con 9.200 avisos cuyo punto real se conoce, dic 2026):
  1. gemelo: el mismo inmueble publicado en otro portal que sí da el punto (misma comuna, operación, tipo,
     dormitorios y baños; precio ±0,3 % y superficie ±1 %; todos los candidatos en el mismo lugar). 9 de cada 10
     quedan a menos de 200 m. analysis._dedupe los muestra después como un solo aviso;
  2. libreta: otro aviso con la misma calle y número (mediana 2 m);
  3. OpenStreetMap, solo si la dirección trae número (geocode.py: 1 por segundo, con caché, `limite` por corrida);
  4. la misma calle con un número cercano, o una calle corta (mediana ~90 m): precisión "calle";
  5. el barrio que informa el portal (mediana ~500 m): precisión "barrio". El punto se reparte dentro del barrio
     para que no queden cientos en el mismo lugar.
Lo de precisión "calle" o "barrio" es `aprox`: no entra al modelo de precios y la página lo dice.
Queda anotado en extra.geo con "por": "ubicar". Cada corrida lo vuelve a intentar y solo cambia si mejora.
"""
from __future__ import annotations

import hashlib
import json
import logging
import math
import re
import statistics
import unicodedata
from collections import defaultdict
from typing import Any, Callable

from . import db, geocode
from .scrapers import SOURCE_LABELS
from .uf import get_uf

log = logging.getLogger(__name__)

FUENTES = ("portalinmobiliario",)
RANGO = {"exacta": 3, "calle": 2, "barrio": 1}
GEMELO_PRECIO, GEMELO_AREA, GEMELO_JUNTOS_M = 0.003, 0.01, 150
NUMERO_CERCA = 150         # diferencia de numeración que cuenta como «cerca» en la misma calle
CALLE_CORTA_M = 500
BARRIO_MIN = 5
REPARTO_M = 250            # radio máximo del reparto dentro de un barrio

_VIA = re.compile(r"\b(avenida|avda|av|calle|pasaje|pje|psje|santiago|chile|region metropolitana)\b")
_DIR = re.compile(r"^(.*?[a-z].*?)\s+0*(\d{2,5})\b")


def _norm(s: str | None) -> str:
    s = "".join(c for c in unicodedata.normalize("NFD", (s or "").lower()) if not unicodedata.combining(c))
    return " ".join(_VIA.sub(" ", re.sub(r"[^a-z0-9 ]", " ", s)).split())


def direccion(texto: str | None) -> tuple[str, int | None]:
    """'Av. Irarrázaval 2150, depto 4' → ('irarrazaval', 2150); sin número, (calle, None)."""
    n = _norm(texto)
    m = _DIR.match(n)
    return (m.group(1).strip(), int(m.group(2))) if m else (n, None)


def metros(a: tuple[float, float], b: tuple[float, float]) -> float:
    return math.hypot((a[0] - b[0]) * 110_540, (a[1] - b[1]) * 111_320 * math.cos(math.radians(a[0])))


def _mediana(ps: list[tuple[float, float]]) -> tuple[float, float]:
    return statistics.median(p[0] for p in ps), statistics.median(p[1] for p in ps)


def _extra(r: dict[str, Any]) -> dict[str, Any]:
    try:
        e = json.loads(r["extra"]) if isinstance(r.get("extra"), str) else r.get("extra")
    except ValueError:
        e = None
    return e if isinstance(e, dict) else {}


class Conocidos:
    """Índices de los avisos cuyo punto es de fiar (del portal o de una dirección exacta)."""

    def __init__(self, filas: list[dict[str, Any]], uf: float):
        self.uf = uf
        self.gemelos: dict[tuple, list[dict[str, Any]]] = defaultdict(list)
        self.numero: dict[tuple, list[tuple[float, float]]] = defaultdict(list)
        self.calle: dict[tuple, list[tuple[int | None, tuple[float, float]]]] = defaultdict(list)
        self.barrio: dict[tuple, list[tuple[float, float]]] = defaultdict(list)
        for r in filas:
            geo = _extra(r).get("geo") or {}
            if r["lat"] is None or geo.get("por") == "ubicar" or geo.get("precision", "exacta") != "exacta":
                continue
            p = (r["lat"], r["lng"])
            if r["active"]:
                self.gemelos[self._grupo(r)].append(r)
            calle, num = direccion(r["address"])
            if len(calle) >= 4:
                self.calle[r["comuna"], calle].append((num, p))
                if num:
                    self.numero[r["comuna"], calle, num].append(p)
            if r["barrio"]:
                self.barrio[r["comuna"], _norm(r["barrio"])].append(p)

    @staticmethod
    def _grupo(r: dict[str, Any]) -> tuple:
        return r["operation"], r["ptype"], r["comuna"], r["dorms"]

    def _precio(self, r: dict[str, Any]) -> float:
        v = r["price_value"] or 0.0
        return v if (r["price_currency"] or "").upper() == "UF" else v / self.uf

    def gemelo(self, r: dict[str, Any]) -> dict[str, Any] | None:
        area, precio = r["area_util"] or r["area_total"], self._precio(r)
        if not area or not precio or not r["dorms"] or r["is_project"]:
            return None
        calle, num = direccion(r["address"])
        cand = []
        for q in self.gemelos.get(self._grupo(r), ()):
            a = q["area_util"] or q["area_total"]
            if (q["source"] == r["source"] or not a or abs(a - area) > GEMELO_AREA * area
                    or abs(self._precio(q) - precio) > GEMELO_PRECIO * precio
                    or (q["baths"] and r["baths"] and q["baths"] != r["baths"])):
                continue
            c2, n2 = direccion(q["address"])
            if num and n2 and c2 == calle and n2 != num:      # misma calle, otro número: es otro inmueble
                continue
            cand.append(q)
        if not cand:
            return None
        centro = _mediana([(q["lat"], q["lng"]) for q in cand])
        cand.sort(key=lambda q: metros(centro, (q["lat"], q["lng"])))
        return cand[0] if metros(centro, (cand[-1]["lat"], cand[-1]["lng"])) <= GEMELO_JUNTOS_M else None

    def por_calle(self, r: dict[str, Any]) -> tuple[tuple[float, float], str] | None:
        calle, num = direccion(r["address"])
        if len(calle) < 4:
            return None
        if num and (ps := self.numero.get((r["comuna"], calle, num))):
            centro = _mediana(ps)
            return centro, ("exacta" if max(metros(centro, p) for p in ps) <= CALLE_CORTA_M else "calle")
        puntos = self.calle.get((r["comuna"], calle), ())
        if num:
            cerca = sorted((abs(n - num), p) for n, p in puntos if n and abs(n - num) <= NUMERO_CERCA)
            if cerca:
                return cerca[0][1], "calle"
        if len(puntos) >= 2:
            ps = [p for _, p in puntos]
            centro = _mediana(ps)
            if max(metros(centro, p) for p in ps) < CALLE_CORTA_M:
                return centro, "calle"
        return None

    def por_barrio(self, r: dict[str, Any]) -> tuple[float, float] | None:
        ps = self.barrio.get((r["comuna"], _norm(r["barrio"])), ()) if r["barrio"] else ()
        if len(ps) < BARRIO_MIN:
            return None
        la, ln = _mediana(list(ps))
        radio = min(REPARTO_M, statistics.median(metros((la, ln), p) for p in ps))
        h = hashlib.sha1(r["id"].encode()).digest()          # siempre el mismo lugar para el mismo aviso
        d, ang = radio * math.sqrt(h[0] / 255), 2 * math.pi * h[1] / 256
        return la + d * math.cos(ang) / 110_540, ln + d * math.sin(ang) / (111_320 * math.cos(math.radians(la)))


def ubicar(limite: int = 600, fuentes: tuple[str, ...] = FUENTES,
           parar: Callable[[], bool] | None = None) -> dict[str, int]:
    """Ubica lo que falta. `limite`: consultas nuevas a OpenStreetMap. Devuelve cuántos quedaron por cada vía."""
    with db.session() as c:
        filas = [dict(r) for r in c.execute(
            "SELECT id, source, operation, ptype, comuna, barrio, address, lat, lng, price_value, price_currency, "
            "area_util, area_total, dorms, baths, is_project, active, extra FROM listings WHERE is_demo=0")]
    con = Conocidos(filas, get_uf()["valor"])
    faltan = []
    for r in filas:
        if r["active"] and r["source"] in fuentes:
            r["_extra"] = _extra(r)
            r["_geo"] = r["_extra"].get("geo") or {}
            if r["lat"] is None or r["_geo"].get("por") == "ubicar":
                faltan.append(r)
    # si OpenStreetMap no alcanza para todos, primero los que hoy no tienen ni el barrio, y las ventas
    faltan.sort(key=lambda r: (RANGO.get(r["_geo"].get("precision"), 0), r["operation"] != "venta"))
    cuenta = {"revisados": len(faltan), "gemelo": 0, "libreta": 0, "osm": 0, "calle": 0, "barrio": 0, "sin": 0,
              "consultas": 0}
    cambios = []
    for r in faltan:
        via, punto, geo = _buscar(r, con, limite - cuenta["consultas"], cuenta, parar)
        cuenta[via] += 1
        if punto is None:
            continue
        # no se baja la precisión que ya tenía (el gemelo pudo darse de baja), y si es igual no se toca
        viejo = r["_geo"] if r["lat"] is not None else {}
        if RANGO[geo["precision"]] < RANGO.get(viejo.get("precision"), 0) or \
                (geo == {k: v for k, v in viejo.items() if k != "por"} and metros(punto, (r["lat"], r["lng"])) < 1):
            continue
        cambios.append((punto[0], punto[1], json.dumps({**r["_extra"], "geo": {**geo, "por": "ubicar"}},
                                                      ensure_ascii=False), r["id"]))
    with db.session() as c:
        c.executemany("UPDATE listings SET lat=?, lng=?, extra=? WHERE id=?", cambios)
    log.info("Ubicados sin pedir la ficha: %s", cuenta)
    return cuenta


def _buscar(r: dict[str, Any], con: Conocidos, quedan: int, cuenta: dict[str, int],
            parar: Callable[[], bool] | None) -> tuple[str, tuple[float, float] | None, dict[str, Any]]:
    g = con.gemelo(r)
    if g is not None:
        return "gemelo", (g["lat"], g["lng"]), {"fuente": SOURCE_LABELS.get(g["source"], g["source"]), "precision": "exacta",
                                              "gemelo": g["id"]}
    calle = con.por_calle(r)
    if calle and calle[1] == "exacta":
        return "libreta", calle[0], {"fuente": "otro aviso en la misma dirección", "precision": "exacta"}
    osm = None
    if r["address"] and r["comuna"] and geocode.HAS_NUMBER.search(r["address"]):
        if geocode.en_cache(r["address"], r["comuna"]):
            osm = geocode.geocode(r["address"], r["comuna"], parar)
        elif quedan > 0:
            cuenta["consultas"] += 1
            osm = geocode.geocode(r["address"], r["comuna"], parar)
    if osm and (osm[2] == "exacta" or not calle):
        return "osm", (osm[0], osm[1]), {"fuente": "OpenStreetMap", "precision": osm[2], "direccion": r["address"]}
    if calle:
        return "calle", calle[0], {"fuente": "otros avisos de la misma calle", "precision": "calle"}
    b = con.por_barrio(r)
    if b:
        return "barrio", b, {"fuente": "barrio que informa el portal", "precision": "barrio"}
    return "sin", None, {}
