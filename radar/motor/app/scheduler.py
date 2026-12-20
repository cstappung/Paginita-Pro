"""Actualización automática diaria mientras la app está abierta.

Si a la hora elegida el computador estaba apagado, se pone al día al abrir la app. Para que
corra con la app cerrada existe `python run.py diaria` (p. ej. desde el Programador de tareas).
"""
from __future__ import annotations

import logging
import threading
from datetime import datetime, timedelta
from typing import Any

from . import db, entorno, pipeline
from .config import COMUNAS

log = logging.getLogger(__name__)

DEFAULT = {"enabled": False, "hour": 9}
RETRY_HOURS = 3          # si la corrida del día falló, cuánto esperar antes de reintentar
START_DELAY = 60         # segundos tras abrir la app, para no competir con la carga inicial
_started = False


def get() -> dict[str, Any]:
    return {**DEFAULT, **(db.get_meta("auto") or {})}


def set_config(enabled: bool, hour: int) -> dict[str, Any]:
    db.set_meta("auto", {"enabled": bool(enabled), "hour": int(hour)})
    return info()


def payload() -> dict[str, Any]:
    """Pasada liviana por todas las comunas: novedades, cambios de precio y avisos dados de baja.
    Evita consultas que no traen nada (ver el encabezado de pipeline.py): corta al toparse con avisos
    conocidos, revisa cada 4 días las búsquedas quietas, da de baja por ausencia los listados leídos
    enteros (por eso basta comprobar 100 avisos uno a uno por portal) y ubica en otro hilo."""
    return dict(comunas=[c.slug for c in COMUNAS], operaciones=["venta", "arriendo"],
                tipos=["departamento", "casa"], segmentos=["usadas"], max_pages=1,
                source=["toctoc", "yapo", "portalinmobiliario", "chilepropiedades"], fetch_details=True, max_details=1500,
                skip_hours=18, verify=100, auto=True,
                parar_en_conocidos=True, quietas_dias=4, baja_por_ausencia=True, geo_aparte=True)


def last_slot(now: datetime, hour: int) -> datetime:
    """Última hora programada que ya pasó."""
    slot = now.replace(hour=hour, minute=0, second=0, microsecond=0)
    return slot if slot <= now else slot - timedelta(days=1)


def due(now: datetime, cfg: dict[str, Any], last_ok: str | None, last_try: str | None) -> bool:
    if not cfg["enabled"]:
        return False
    if last_ok and datetime.fromisoformat(last_ok) >= last_slot(now, cfg["hour"]):
        return False
    return not last_try or now - datetime.fromisoformat(last_try) >= timedelta(hours=RETRY_HOURS)


def _runs() -> tuple[str | None, str | None]:
    """(inicio de la última automática terminada, inicio del último intento)"""
    st = db.get_meta("auto_state") or {}
    return st.get("last_ok"), st.get("last_try")


def run_now() -> dict[str, Any]:
    """Corre la actualización diaria (bloqueante) y deja constancia."""
    start = datetime.now().astimezone().isoformat(timespec="seconds")
    last_ok, _ = _runs()
    db.set_meta("auto_state", {"last_ok": last_ok, "last_try": start})
    res = pipeline.run_scrape(**payload())
    # detenerla a mano también cuenta: no se vuelve a lanzar ese día contra la voluntad del usuario
    if res["status"] in ("done", "stopped"):
        db.set_meta("auto_state", {"last_ok": start, "last_try": start})
    return res


def info() -> dict[str, Any]:
    cfg = get()
    last_ok, last_try = _runs()
    nxt = None
    if cfg["enabled"]:
        now = datetime.now().astimezone()
        nxt = (last_slot(now, cfg["hour"]) + timedelta(days=1)).isoformat()
        if due(now, cfg, last_ok, None):
            nxt = now.isoformat()
    return {**cfg, "last": last_ok, "last_try": last_try, "next": nxt}


def tick() -> bool:
    """Lanza la actualización si corresponde. Devuelve True si la inició."""
    st = pipeline.STATE
    if (st.thread and st.thread.is_alive()) or db.lock_active():
        return False
    last_ok, last_try = _runs()
    if not due(datetime.now().astimezone(), get(), last_ok, last_try):
        return False
    log.info("Inicia la actualización automática diaria")
    return pipeline.start_background(job=run_now)


def start() -> None:
    global _started
    if _started:
        return
    _started = True

    def loop() -> None:
        wait = threading.Event()
        wait.wait(START_DELAY)
        while True:
            try:
                tick()
                entorno.ensure_fresh()
            except Exception:
                log.exception("Fallo en el programador diario")
            wait.wait(60)

    threading.Thread(target=loop, daemon=True, name="scheduler").start()
