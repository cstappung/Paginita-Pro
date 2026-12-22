"""Geocodificación de direcciones con Nominatim (OpenStreetMap).

Se usa solo para fuentes que no publican coordenadas (ChilePropiedades). Respeta la
política de uso de Nominatim: máximo 1 consulta por segundo, User-Agent identificable
y caché local permanente (tabla geocode_cache), así cada dirección se consulta una sola vez.

Solo se geocodifican direcciones con número de calle: una calle sin número puede medir
kilómetros y pondría el aviso en un lugar engañoso del mapa.
"""
from __future__ import annotations

import logging
import math
import re
import threading
import time
from typing import Callable

import requests

from . import db
from .config import COMUNAS_BY_NAME

log = logging.getLogger(__name__)

URL = "https://nominatim.openstreetmap.org/search"
UA = "RadarInmobiliario/1.0 (analisis personal de precios de vivienda)"
_lock = threading.Lock()
_last = 0.0
_session = requests.Session()
_session.headers.update({"User-Agent": UA, "Accept-Language": "es"})

ESPACIOS = re.compile(r"\s+")
HAS_NUMBER = re.compile(r"\b\d{2,5}\b")


def _km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    dx = (lng2 - lng1) * 111.32 * math.cos(math.radians(lat1))
    dy = (lat2 - lat1) * 110.54
    return math.hypot(dx, dy)


def _consulta(street: str, comuna: str) -> str:
    return f"{re.sub(ESPACIOS, ' ', street or '').strip(' ,.')}, {comuna}"


def en_cache(street: str, comuna: str) -> bool:
    """True si esa dirección ya se consultó antes (con o sin resultado): no gasta otra consulta."""
    return db.geocode_get(_consulta(street, comuna)) is not None


def geocode(street: str, comuna: str, should_stop: Callable[[], bool] | None = None
            ) -> tuple[float, float, str] | None:
    """Devuelve (lat, lng, precisión) de "calle número, comuna" o None si no es confiable.
    Precisión: "exacta" (número de casa encontrado) o "calle" (tramo de la calle)."""
    global _last
    street = re.sub(r"\s+", " ", (street or "")).strip(" ,.")
    if not street or not comuna or not HAS_NUMBER.search(street):
        return None
    query = _consulta(street, comuna)
    cached = db.geocode_get(query)
    if cached is not None:
        return cached if cached[0] is not None else None  # type: ignore[return-value]
    with _lock:
        wait = 1.1 - (time.monotonic() - _last)
        while wait > 0:
            if should_stop and should_stop():
                from .scrapers.base import StopRequested
                raise StopRequested()
            time.sleep(min(wait, 0.25))
            wait -= 0.25
        _last = time.monotonic()
        try:
            r = _session.get(URL, params={
                "street": street, "city": comuna, "state": "Región Metropolitana de Santiago",
                "country": "Chile", "format": "jsonv2", "limit": 1, "countrycodes": "cl",
            }, timeout=20)
            data = r.json() if r.ok else None
        except (requests.RequestException, ValueError) as exc:
            log.warning("Nominatim falló para %s: %s", query, exc)
            return None  # sin caché: se reintenta en otra corrida
    lat = lng = prec = None
    if data:
        hit = data[0]
        cand_lat, cand_lng = float(hit["lat"]), float(hit["lon"])
        c = COMUNAS_BY_NAME.get(comuna.lower())
        # el resultado debe ser una dirección (no una ciudad/región) y quedar cerca de la comuna
        kind = hit.get("addresstype") or hit.get("type") or ""
        if kind in ("building", "house", "place", "apartments"):
            p = "exacta"
        elif kind in ("road", "residential", "street", "primary", "secondary", "tertiary", "trunk",
                      "living_street", "unclassified", "service", "pedestrian"):
            p = "calle"
        else:
            p = None   # ciudad, comuna, región…: no sirve para el mapa
        near = c is None or _km(cand_lat, cand_lng, c.lat, c.lng) < 9
        if p and near and -34.2 < cand_lat < -32.9:
            lat, lng, prec = cand_lat, cand_lng, p
    db.geocode_put(query, lat, lng, prec)
    return (lat, lng, prec) if lat is not None else None
