"""Radar en Paginita Pro: avisos de Portal Inmobiliario enviados desde el navegador de una persona.

Portal Inmobiliario pide verificación a los servidores y, desde el 20 dic 2026, también a la máquina de la casa
(radar/ayudante/). Lo que sí funciona siempre es una persona mirando el portal en su navegador. El marcador
«Enviar al Radar» (colabtex/src/radar/marcador.js) toma lo que ya está en la página que ella tiene abierta, sin
navegar solo ni pedir nada más al portal, y radar.html lo sube a Storage radar/navegador/<uid>/<ms>.json.gz.
nube.py lo junta aquí con el mismo lector de tarjetas del motor (scrapers/portalinmobiliario.py), así que si el
portal cambia su página se arregla en Python sin reinstalar el marcador.

- Una página de búsqueda trae ~48 tarjetas («polycard») sin coordenadas: se ubican por la dirección de la tarjeta
  en OpenStreetMap (geocode.py, 1 por segundo y con caché), como ChilePropiedades. Si la página trae puntos del
  mapa (vista de mapa), se usan esos.
- Una ficha (/MLC-…-_JM) trae la ubicación exacta y los detalles: completa un aviso que ya esté en la base.

Python 3.9 como el resto del motor. Las funciones de lectura son puras y las prueba tests/test_navegador.py.
"""
from __future__ import annotations

import gzip
import json
import logging
import re
from typing import Any, Optional
from urllib.parse import urlparse

log = logging.getLogger("radar.navegador")

FORMATO = 1
MAX_HTML = 12 * 1024 * 1024
UBICAR_POR_CORRIDA = 400          # direcciones nuevas a OpenStreetMap por corrida (~7 min a 1 por segundo)
HOST = re.compile(r"^([a-z0-9-]+\.)*portalinmobiliario\.com$")
FICHA = re.compile(r"/(MLC)-?(\d{6,14})")
EN_RM = (-34.2, -32.9, -71.2, -70.2)


def _en_rm(lat: float, lng: float) -> bool:
    return EN_RM[0] < lat < EN_RM[1] and EN_RM[2] < lng < EN_RM[3]


def leer_ruta(url: str) -> Optional[dict]:
    """Qué página mandó: {"tipo": "listado", "op", "ptype", "comuna_slug", "proyectos"} o {"tipo": "ficha",
    "ext_id"}; None si no es de Portal Inmobiliario o no se entiende."""
    try:
        u = urlparse(url or "")
    except ValueError:
        return None
    if u.scheme != "https" or not HOST.match((u.hostname or "").lower()):
        return None
    m = FICHA.search(u.path)
    if m:
        return {"tipo": "ficha", "ext_id": m.group(1) + m.group(2)}
    from app.config import COMUNAS_BY_SLUG, OPERACIONES, TIPOS

    partes = [p for p in u.path.lower().split("/") if p and not p.startswith("_")]
    if len(partes) < 2 or partes[0] not in OPERACIONES or partes[1] not in TIPOS:
        return None
    comuna = None
    for p in partes[2:]:
        base = p[:-len("-metropolitana")] if p.endswith("-metropolitana") else None
        if base in COMUNAS_BY_SLUG:
            comuna = base
            break
        if base:                                   # «barrio-comuna-metropolitana» y parecidos: la comuna al final
            for slug in COMUNAS_BY_SLUG:
                if base.endswith("-" + slug):
                    comuna = slug
    return {"tipo": "listado", "op": partes[0], "ptype": partes[1], "comuna_slug": comuna,
            "proyectos": "proyectos" in partes}


def coordenadas(html: str) -> dict:
    """{ext_id: (lat, lng)} de los puntos que trae la página (vista de mapa), si los trae."""
    out = {}
    for m in re.finditer(r'"id":"(MLC\d+)"(?:(?!"id":"MLC).){0,600}?"latitude":"?(-?\d+\.\d+)"?,"longitude":"?(-?\d+\.\d+)"?',
                         html, re.S):
        lat, lng = float(m.group(2)), float(m.group(3))
        if _en_rm(lat, lng):
            out.setdefault(m.group(1), (lat, lng))
    return out


def avisos_del_listado(html: str, ruta: dict, visto: str) -> list:
    """Las filas (como las del motor) de las tarjetas de una página de búsqueda."""
    from app.config import COMUNAS_BY_SLUG
    from app.scrapers.portalinmobiliario import PortalInmobiliarioScraper, _iter_json_objects

    s = PortalInmobiliarioScraper(None)
    comuna = COMUNAS_BY_SLUG.get(ruta.get("comuna_slug") or "")
    puntos = coordenadas(html)
    filas, vistos = [], set()
    for card in _iter_json_objects(html, '"polycard":'):
        lst = s._parse_card(card, ruta["op"], ruta["ptype"], comuna.nombre if comuna else None)
        if lst is None or lst.ext_id in vistos:
            continue
        vistos.add(lst.ext_id)
        if ruta.get("proyectos"):
            lst.is_project = True
        if lst.ext_id in puntos:
            lst.lat, lst.lng = puntos[lst.ext_id]
            lst.extra["geo"] = {"fuente": "Portal Inmobiliario (mapa)", "precision": "exacta"}
        fila = lst.to_row()
        fila["last_seen"] = visto
        filas.append(fila)
    return filas


def datos_de_ficha(html: str) -> dict:
    """Ubicación exacta y detalles de una ficha (los mismos que lee el motor)."""
    from app.scrapers.portalinmobiliario import PortalInmobiliarioScraper

    s = PortalInmobiliarioScraper(None)
    if s.page_state(html, {}) == "gone":
        return {"_baja": True}
    return s.parse_detail(html, {"extra": None}) or {}


def leer_envio(crudo: bytes) -> dict:
    """El archivo que subió radar.html (gzip o no) → {"url", "html", ...}. ValueError si no calza."""
    try:
        crudo = gzip.decompress(crudo)
    except OSError:
        pass
    if len(crudo) > MAX_HTML + 4096:
        raise ValueError("demasiado grande")
    d = json.loads(crudo.decode("utf-8"))
    if not isinstance(d, dict) or d.get("formato") != FORMATO or not isinstance(d.get("url"), str) \
            or not isinstance(d.get("html"), str):
        raise ValueError("no tiene el formato esperado")
    return d


def juntar_envio(conn, envio: dict, visto: str) -> dict:
    """Mete un envío en la base. Devuelve {"tipo", "avisos", "nuevos", "fichas", "ids"} ("ids": a ubicar)."""
    from app import db

    cuenta = {"tipo": None, "avisos": 0, "nuevos": 0, "fichas": 0, "ids": []}
    ruta = leer_ruta(envio["url"])
    if ruta is None:
        raise ValueError("no es una página de Portal Inmobiliario que el Radar entienda")
    cuenta["tipo"] = ruta["tipo"]
    if ruta["tipo"] == "listado":
        for fila in avisos_del_listado(envio["html"], ruta, visto):
            if db.upsert_listing(conn, fila) == "new":
                cuenta["nuevos"] += 1
            cuenta["avisos"] += 1
            if fila.get("lat") is None:
                cuenta["ids"].append(fila["id"])
        return cuenta
    lid = "portalinmobiliario:" + ruta["ext_id"]
    if conn.execute("SELECT 1 FROM listings WHERE id=?", (lid,)).fetchone() is None:
        return cuenta                              # la ficha sola no trae precio: sirve para completar uno conocido
    campos = datos_de_ficha(envio["html"])
    if campos.pop("_baja", False):
        db.mark_inactive(conn, lid, "ya no está publicado")
    else:
        if campos.get("lat") is not None:
            prev = conn.execute("SELECT extra FROM listings WHERE id=?", (lid,)).fetchone()[0]
            try:
                extra = json.loads(prev) if prev else {}
            except ValueError:
                extra = {}
            extra = {**(extra or {}), **(campos.get("extra") or {})}
            extra["geo"] = {"fuente": "Portal Inmobiliario (ficha)", "precision": "exacta"}
            campos["extra"] = extra
        db.update_listing_fields(conn, lid, campos)
        db.mark_checked(conn, lid)
    cuenta["fichas"] = 1
    conn.commit()
    return cuenta


def ubicar(ids: list, limite: int = UBICAR_POR_CORRIDA) -> int:
    """Ubica por su dirección (OpenStreetMap) los avisos recién llegados sin punto. Devuelve cuántos ubicó."""
    from app import db, geocode

    if not ids:
        return 0
    hechos = consultas = 0
    with db.session() as conn:
        filas = [dict(r) for r in conn.execute(
            f"SELECT id, address, comuna, extra FROM listings WHERE lat IS NULL AND id IN ({','.join('?' * len(ids))})",
            ids)]
    for f in filas:
        if consultas >= limite:
            break
        if not f.get("address") or not f.get("comuna"):
            continue
        consultas += 1
        g = geocode.geocode(f["address"], f["comuna"])
        if not g:
            continue
        try:
            extra = json.loads(f["extra"]) if f.get("extra") else {}
        except ValueError:
            extra = {}
        extra["geo"] = {"fuente": "OpenStreetMap", "precision": g[2], "direccion": f["address"]}
        with db.session() as conn:
            db.update_listing_fields(conn, f["id"], {"lat": g[0], "lng": g[1], "extra": extra})
        hechos += 1
    return hechos
