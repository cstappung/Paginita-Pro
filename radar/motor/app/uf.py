"""Valor de la UF del día (mindicador.cl), con caché diaria en la base y respaldo offline."""
from __future__ import annotations

import logging
from datetime import date

import requests

from . import db
from .config import UF_FALLBACK

log = logging.getLogger(__name__)


def get_uf() -> dict:
    """Devuelve {"valor": float, "fecha": str, "fuente": str}."""
    cached = db.get_meta("uf")
    today = date.today().isoformat()
    if cached and cached.get("consultado") == today:
        return cached
    try:
        r = requests.get("https://mindicador.cl/api/uf", timeout=8)
        r.raise_for_status()
        serie = r.json()["serie"][0]
        data = {
            "valor": float(serie["valor"]),
            "fecha": serie["fecha"][:10],
            "fuente": "mindicador.cl",
            "consultado": today,
        }
        db.set_meta("uf", data)
        return data
    except Exception as exc:  # sin red o API caída
        log.warning("No se pudo obtener la UF (%s); usando respaldo", exc)
        if cached:
            return cached
        return {"valor": UF_FALLBACK, "fecha": today, "fuente": "respaldo", "consultado": today}
