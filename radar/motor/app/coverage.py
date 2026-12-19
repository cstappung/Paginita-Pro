"""Cobertura del scraping: qué se ha scrapeado (fuente × comuna × operación × tipo),
cuándo y con qué profundidad, y sugerencias de próximos scrapings.

- `scrape_combos` registra cada combinación desde que existe esta función.
- Para lo anterior se reconstruye (una sola vez) a partir del historial de corridas y
  de los avisos guardados (`backfill`).
"""
from __future__ import annotations

import json
from datetime import datetime, timedelta, timezone
from typing import Any

from . import db
from .config import COMUNAS, COMUNAS_BY_NAME, COMUNAS_CORE
from .scrapers import SCRAPERS, SOURCE_LABELS

FAST_SOURCES = ["toctoc", "yapo"]          # traen coordenadas en el listado
STALE_DAYS = 7


def _parse(ts: str | None) -> datetime | None:
    if not ts:
        return None
    try:
        return datetime.fromisoformat(ts)
    except ValueError:
        return None


def backfill() -> int:
    """Reconstruye scrape_combos desde las corridas terminadas que aún no se procesaron
    (incluye las hechas con versiones anteriores de la app, que no registraban cobertura)."""
    from .pipeline import STATE
    upto = int(db.get_meta("combos_backfill_upto") or 0)
    slug_of = {c.nombre: c.slug for c in COMUNAS}
    n = 0
    runs = sorted((r for r in db.last_runs(500) if r["id"] > upto), key=lambda r: r["id"])
    # solo corridas cerradas (las que siguen en curso se procesan cuando terminen)
    cutoff = (datetime.now(timezone.utc) - timedelta(hours=6)).isoformat()
    # una corrida sin fecha de término está cerrada si después empezó otra (solo puede haber
    # una a la vez) o si es muy antigua: el servidor se cerró a mitad de camino
    last_id = max((r["id"] for r in runs), default=0)
    done_ids = [r["id"] for r in runs if r.get("finished_at") or r["id"] < last_id
                or (r["started_at"] < cutoff and STATE.started_at != r["started_at"] and not db.lock_active())]
    new_upto = upto
    for r in runs:
        if r["id"] in done_ids:
            new_upto = r["id"]
        else:
            break
    runs = [r for r in runs if r["id"] <= new_upto]
    with db.session() as conn:
        for run in runs:
            p = run.get("params") or {}
            fuentes = p.get("fuentes") or [p.get("source") or "portalinmobiliario"]
            if isinstance(fuentes, str):
                fuentes = [fuentes]
            start = run.get("started_at")
            end = run.get("finished_at") or "9999"
            if not start:
                continue
            # combinaciones que efectivamente guardaron avisos durante la corrida
            rows = conn.execute(
                "SELECT source, comuna, operation, ptype, is_project, COUNT(*) n, MAX(last_seen) ls "
                "FROM listings WHERE last_seen >= ? AND last_seen <= ? AND is_demo=0 "
                "GROUP BY source, comuna, operation, ptype, is_project", (start, end)).fetchall()
            for r in rows:
                slug = slug_of.get(r["comuna"])
                if not slug or r["source"] not in fuentes:
                    continue
                seg = "proyectos" if r["is_project"] and "proyectos" in (p.get("segmentos") or []) else "usadas"
                pages = 1 if seg == "proyectos" else int(p.get("max_pages") or 1)
                conn.execute(
                    "INSERT INTO scrape_combos(source, comuna, operation, ptype, segment, last_at, pages, avisos, nuevos) "
                    "VALUES(?,?,?,?,?,?,?,?,0) ON CONFLICT(source, comuna, operation, ptype, segment) DO UPDATE SET "
                    "last_at=MAX(excluded.last_at, scrape_combos.last_at), pages=MAX(excluded.pages, scrape_combos.pages), "
                    "avisos=excluded.avisos",
                    (r["source"], slug, r["operation"], r["ptype"], seg, r["ls"], pages, r["n"]))
                n += 1
    if new_upto != upto:
        db.set_meta("combos_backfill_upto", new_upto)
    return n


def summary() -> dict[str, Any]:
    """Matriz comuna × fuente con avisos, última actualización y detalle por segmento."""
    backfill()
    now = datetime.now(timezone.utc)
    combos = db.all_combos()
    counts = db.listing_coverage()
    fuentes = list(SCRAPERS)
    slug_of = {c.nombre: c.slug for c in COMUNAS}

    cells: dict[tuple[str, str], dict[str, Any]] = {}
    for c in COMUNAS:
        for f in fuentes:
            cells[(c.slug, f)] = {"avisos": 0, "geo": 0, "last_at": None, "combos": []}
    for r in counts:
        slug = slug_of.get(r["comuna"])
        if not slug or (slug, r["source"]) not in cells:
            continue
        cell = cells[(slug, r["source"])]
        cell["avisos"] += r["n"]
        cell["geo"] += r["geo"] or 0
    for r in combos:
        key = (r["comuna"], r["source"])
        if key not in cells:
            continue
        cell = cells[key]
        if not cell["last_at"] or (r["last_at"] or "") > cell["last_at"]:
            cell["last_at"] = r["last_at"]
        cell["combos"].append({k: r[k] for k in ("operation", "ptype", "segment", "last_at", "pages", "avisos", "nuevos", "total_portal", "status")})
        cell["parcial"] = cell.get("parcial", False) or r["status"] == "parcial"

    # totales por comuna y operación (todas las fuentes)
    por_comuna: dict[str, dict[str, int]] = {c.slug: {"venta": 0, "arriendo": 0} for c in COMUNAS}
    for r in counts:
        slug = slug_of.get(r["comuna"])
        if slug and r["operation"] in ("venta", "arriendo"):
            por_comuna[slug][r["operation"]] += r["n"]

    rows = []
    for c in COMUNAS:
        row = {"slug": c.slug, "nombre": c.nombre, "core": c.slug in COMUNAS_CORE,
               "venta": por_comuna[c.slug]["venta"], "arriendo": por_comuna[c.slug]["arriendo"], "fuentes": {}}
        for f in fuentes:
            cell = cells[(c.slug, f)]
            age = None
            if cell["last_at"]:
                dt = _parse(cell["last_at"])
                age = (now - dt).total_seconds() / 3600 if dt else None
            row["fuentes"][f] = {**cell, "age_h": round(age, 1) if age is not None else None}
        rows.append(row)

    runs = []
    from .pipeline import STATE
    recent = db.last_runs(25)
    newest = recent[0]["id"] if recent else 0
    for r in recent:
        p = r.get("params") or {}
        st = r["status"]
        if st == "running" and STATE.started_at != r["started_at"] and not (r["id"] == newest and db.lock_active()):
            st = "interrumpida"
        f = p.get("fuentes") or [p.get("source") or "portalinmobiliario"]
        if isinstance(f, str):
            f = [f]
        dur = None
        if r.get("finished_at"):
            a, b = _parse(r["started_at"]), _parse(r["finished_at"])
            dur = int((b - a).total_seconds()) if a and b else None
        runs.append({
            "id": r["id"], "status": st, "started_at": r["started_at"], "dur_s": dur,
            "fuentes": [SOURCE_LABELS.get(x, x) for x in f], "comunas": len(p.get("comunas") or []),
            "operaciones": p.get("operaciones"), "tipos": p.get("tipos"), "segmentos": p.get("segmentos"), "auto": bool(p.get("auto")),
            "paginas": p.get("max_pages"), "stats": r.get("stats") or {},
        })
    return {
        "fuentes": [{"id": f, "nombre": SOURCE_LABELS.get(f, f)} for f in fuentes],
        "comunas": rows, "runs": runs, "suggestions": suggestions(rows), "stale_days": STALE_DAYS,
    }


def suggestions(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Próximos scrapings recomendados, cada uno con los parámetros listos para /api/scrape."""
    out: list[dict[str, Any]] = []
    base = {"tipos": ["departamento"], "segmentos": ["usadas"], "max_pages": 2,
            "fetch_details": True, "optional_details": False, "skip_hours": 24}

    def fast_age(row: dict[str, Any]) -> float | None:
        ages = [row["fuentes"][f]["age_h"] for f in FAST_SOURCES if f in row["fuentes"] and row["fuentes"][f]["age_h"] is not None]
        return min(ages) if ages else None

    # 1) comunas principales sin datos de ninguna fuente rápida
    empty_core = [r for r in rows if r["core"] and fast_age(r) is None and r["venta"] + r["arriendo"] < 30]
    if empty_core:
        out.append({"id": "core-vacias", "prioridad": 1,
                    "titulo": f"Cargar {len(empty_core)} comuna(s) principal(es) sin datos",
                    "detalle": ", ".join(r["nombre"] for r in empty_core[:8]) + ("…" if len(empty_core) > 8 else ""),
                    "payload": {**base, "comunas": [r["slug"] for r in empty_core], "operaciones": ["venta", "arriendo"],
                                "fuentes": FAST_SOURCES}})

    # 2) datos desactualizados (> STALE_DAYS días en las fuentes rápidas)
    stale = [r for r in rows if (a := fast_age(r)) is not None and a > STALE_DAYS * 24]
    if stale:
        out.append({"id": "desactualizadas", "prioridad": 1,
                    "titulo": f"Refrescar {len(stale)} comuna(s) con datos de más de {STALE_DAYS} días",
                    "detalle": "Detecta rebajas de precio y avisos nuevos. " + ", ".join(r["nombre"] for r in stale[:8]),
                    "payload": {**base, "comunas": [r["slug"] for r in stale], "operaciones": ["venta", "arriendo"],
                                "fuentes": FAST_SOURCES, "skip_hours": 0}})

    # avisos que no están en el mapa porque falta bajar su ficha (PI) o ubicar su dirección (CP)
    v = db.vigencia()
    n = v["sin_ficha"] + v["sin_ficha_cp"]
    if n >= 50:
        out.append({"id": "sin-ficha", "prioridad": 1, "secs": int(max(v["sin_ficha"] * 1.6, v["sin_ficha_cp"] * 1.15)),
                    "titulo": f"Ubicar en el mapa {n:,} avisos pendientes".replace(",", "."),
                    "detalle": "Ya están en la base, pero sin ubicación: falta bajar la ficha de Portal Inmobiliario o buscar la dirección de ChilePropiedades. Puedes detenerlo y seguir otro día.",
                    "payload": {**base, "comunas": [c.slug for c in COMUNAS], "operaciones": ["venta", "arriendo"],
                                "tipos": ["departamento", "casa"], "segmentos": ["usadas", "proyectos"], "max_pages": 1,
                                "fuentes": ["portalinmobiliario", "chilepropiedades"], "skip_hours": 1440}})

    # 3) pocos arriendos: la rentabilidad estimada es poco confiable
    few_rent = [r for r in rows if r["venta"] >= 60 and r["arriendo"] < max(30, r["venta"] * 0.12)]
    if few_rent:
        out.append({"id": "faltan-arriendos", "prioridad": 2,
                    "titulo": f"Más arriendos en {len(few_rent)} comuna(s)",
                    "detalle": "Con pocos arriendos la rentabilidad estimada es poco confiable: "
                               + ", ".join(f"{r['nombre']} ({r['arriendo']} arr. / {r['venta']} vta.)" for r in few_rent[:6]),
                    "payload": {**base, "comunas": [r["slug"] for r in few_rent], "operaciones": ["arriendo"],
                                "tipos": ["departamento", "casa"], "max_pages": 4,
                                "fuentes": FAST_SOURCES + ["chilepropiedades"], "skip_hours": 0}})

    # 4) fuentes nunca usadas
    for f in SCRAPERS:
        used = any(r["fuentes"][f]["last_at"] or r["fuentes"][f]["avisos"] for r in rows)
        if not used:
            out.append({"id": f"fuente-{f}", "prioridad": 2,
                        "titulo": f"Probar {SOURCE_LABELS.get(f, f)} en las comunas principales",
                        "detalle": "Esta fuente todavía no tiene datos: suma avisos que no están en los otros portales.",
                        "payload": {**base, "comunas": COMUNAS_CORE, "operaciones": ["venta", "arriendo"], "fuentes": [f]}})

    # 5) poca profundidad: el portal tiene muchos más avisos de los que se bajaron
    deep = []
    for r in rows:
        for f in FAST_SOURCES:
            for c in r["fuentes"].get(f, {}).get("combos", []):
                tot, got = c.get("total_portal"), c.get("avisos") or 0
                if f == "yapo" and tot and tot > 200 and got / tot < 0.15:
                    deep.append(r)
                    break
    deep = list({r["slug"]: r for r in deep}.values())
    if deep:
        out.append({"id": "profundizar", "prioridad": 3,
                    "titulo": f"Profundizar en {len(deep)} comuna(s) con muchos avisos sin revisar",
                    "detalle": "Yapo informa muchos más avisos de los descargados: " + ", ".join(r["nombre"] for r in deep[:8]),
                    "payload": {**base, "comunas": [r["slug"] for r in deep], "operaciones": ["venta", "arriendo"],
                                "max_pages": 8, "fuentes": ["yapo"], "skip_hours": 0}})

    # 6) ampliar a comunas periféricas nunca scrapeadas
    rest = [r for r in rows if not r["core"] and fast_age(r) is None and r["venta"] + r["arriendo"] < 30]
    if rest:
        out.append({"id": "perifericas", "prioridad": 3,
                    "titulo": f"Ampliar a {len(rest)} comuna(s) sin datos fuera de las principales",
                    "detalle": ", ".join(r["nombre"] for r in rest[:10]) + ("…" if len(rest) > 10 else ""),
                    "payload": {**base, "comunas": [r["slug"] for r in rest], "operaciones": ["venta", "arriendo"],
                                "fuentes": FAST_SOURCES}})
    out.sort(key=lambda s: s["prioridad"])
    return out
