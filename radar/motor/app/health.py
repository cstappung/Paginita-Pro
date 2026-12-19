"""Salud de cada portal: avisa cuando uno deja de responder o cambia su página.

Al terminar cada corrida se compara lo recibido con lo que ese portal entrega normalmente
(según la base): búsquedas que fallan, bloqueos y datos que dejaron de venir (m², ubicación).
"""
from __future__ import annotations

from typing import Any

from . import db
from .scrapers import SCRAPERS, SOURCE_LABELS

MIN_SAMPLE = 20      # con menos avisos no se puede decir si un dato dejó de venir


def _baseline(source: str) -> dict[str, float]:
    with db.session() as conn:
        r = conn.execute("SELECT COUNT(*) n, AVG(COALESCE(area_util, area_total) IS NOT NULL) m2, "
                         "AVG(lat IS NOT NULL) geo FROM listings WHERE source=? AND is_demo=0", (source,)).fetchone()
    return {"n": r["n"], "m2": r["m2"] or 0.0, "geo": r["geo"] or 0.0}


def evaluate(source: str, src: dict[str, Any], base: dict[str, float]) -> tuple[str, str]:
    """(nivel, mensaje). Niveles: ok | alerta | bloqueado."""
    if src["status"] == "blocked":
        return "bloqueado", f"Dejó de responder o pide verificación ({src['mensaje']}). Se reintenta en la próxima actualización."
    if src["status"] == "error":
        return "alerta", f"Falló la lectura: {src['mensaje']}"
    ok, bad = src["combos_ok"], src["combos_mal"]
    if bad and bad >= max(2, 0.3 * (ok + bad)):
        return "alerta", f"{bad} de {ok + bad} búsquedas volvieron vacías o incompletas."
    n = src["avisos"]
    if n >= MIN_SAMPLE:
        if base["m2"] > 0.3 and src["con_m2"] / n < base["m2"] * 0.5:
            return "alerta", "Los avisos llegan sin superficie: es probable que el portal haya cambiado su página."
        # solo los portales que traen la ubicación en el propio listado
        if SCRAPERS[source].details_optional and source != "chilepropiedades" \
                and base["geo"] > 0.3 and src["con_geo"] / n < base["geo"] * 0.5:
            return "alerta", "Los avisos llegan sin ubicación: es probable que el portal haya cambiado su página."
    return "ok", ""


def record(source: str, src: dict[str, Any]) -> None:
    """Guarda la evaluación si esta corrida realmente consultó al portal."""
    if not (src["combos_ok"] or src["combos_mal"] or src["status"] in ("blocked", "error")):
        return
    level, msg = evaluate(source, src, _baseline(source))
    allh = db.get_meta("source_health") or {}
    prev = allh.get(source) or {}
    allh[source] = {"nivel": level, "mensaje": msg, "at": db.now_iso(),
                    "ultimo_ok": db.now_iso() if level == "ok" else prev.get("ultimo_ok")}
    db.set_meta("source_health", allh)


def summary() -> dict[str, Any]:
    allh = db.get_meta("source_health") or {}
    return {s: {"nombre": SOURCE_LABELS.get(s, s), **allh.get(s, {"nivel": "sin datos", "mensaje": "", "at": None})}
            for s in SCRAPERS}


def live_check() -> list[dict[str, Any]]:
    """Consulta una página real de cada portal y comprueba que se siga pudiendo leer."""
    from .scrapers import PoliteSession, SourceBlocked
    out = []
    http = PoliteSession()
    for s, cls in SCRAPERS.items():
        res: dict[str, Any] = {"fuente": SOURCE_LABELS.get(s, s), "avisos": 0, "con_m2": 0, "con_geo": 0}
        http.begin()
        try:
            for lst in cls(http).search("venta", "departamento", "providencia", 1, segment="usadas"):
                res["avisos"] += 1
                res["con_m2"] += bool(lst.area_util or lst.area_total)
                res["con_geo"] += lst.lat is not None
                if res["avisos"] >= 20:
                    break
        except SourceBlocked as exc:
            res["error"] = f"bloqueado ({exc})"
        except Exception as exc:
            res["error"] = repr(exc)
        res["ok"] = not res.get("error") and not http.failures and res["avisos"] >= 5 and res["con_m2"] >= res["avisos"] * 0.3
        out.append(res)
    return out
