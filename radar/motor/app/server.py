"""API HTTP (FastAPI) + servidor de la interfaz web."""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from . import alerts, analysis, coverage, db, demo, entorno, health, pipeline, pois, scheduler
from .config import COMUNAS, COMUNAS_CORE, OPERACIONES, TIPOS, WEB_DIR
from .scrapers import SCRAPERS, SOURCE_LABELS
from .uf import get_uf

log = logging.getLogger(__name__)
db.init_db()
pois.ensure_loaded()
entorno.ensure_fresh()


@asynccontextmanager
async def lifespan(_: FastAPI):
    scheduler.start()
    yield


app = FastAPI(title="Radar Inmobiliario Santiago", version="1.0", lifespan=lifespan)
app.add_middleware(GZipMiddleware, minimum_size=1024)


@app.middleware("http")
async def no_stale_assets(request, call_next):
    """Que el navegador revalide JS/CSS (ETag) para ver siempre la última versión de la app."""
    resp = await call_next(request)
    if request.url.path.endswith((".js", ".css", ".html")):
        resp.headers["Cache-Control"] = "no-cache"
    return resp


class ScrapeRequest(BaseModel):
    comunas: list[str] = Field(default_factory=lambda: list(COMUNAS_CORE))
    operaciones: list[str] = Field(default_factory=lambda: ["venta", "arriendo"])
    tipos: list[str] = Field(default_factory=lambda: ["departamento"])
    segmentos: list[str] = Field(default_factory=lambda: ["usadas"])
    max_pages: int = Field(2, ge=1, le=40)
    fetch_details: bool = True
    max_details: int | None = None
    min_delay: float = Field(0.8, ge=0.5, le=30)
    fuentes: list[str] = Field(default_factory=lambda: ["portalinmobiliario"])
    optional_details: bool = False
    skip_hours: float = Field(24, ge=0, le=24 * 60)
    verify: int = Field(0, ge=0, le=5000)       # avisos por portal cuya vigencia se comprueba


class AutoRequest(BaseModel):
    enabled: bool
    hour: int = Field(9, ge=0, le=23)


class GoneRequest(BaseModel):
    ids: list[str] = Field(max_length=5000)


class AlertRequest(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    filters: dict[str, Any]
    news: bool = True
    drops: bool = True
    others: bool = False


class AlertPatch(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=80)
    news: bool | None = None
    drops: bool | None = None
    others: bool | None = None


class ReadRequest(BaseModel):
    ids: list[int] | None = None        # None = todas


class FavsRequest(BaseModel):
    add: list[str] = Field(default_factory=list, max_length=5000)
    remove: list[str] = Field(default_factory=list, max_length=5000)


class DemoRequest(BaseModel):
    n: int = Field(4500, ge=100, le=30000)


@app.get("/api/data")
def api_data(dataset: str | None = None) -> JSONResponse:
    data = analysis.get_analysis(dataset)
    return JSONResponse(analysis.public_payload(data))


@app.get("/api/listing/{listing_id:path}")
def api_listing(listing_id: str, dataset: str | None = None) -> dict[str, Any]:
    d = analysis.listing_detail(listing_id, dataset)
    if d is None:
        raise HTTPException(404, "Aviso no encontrado")
    return d


@app.get("/api/pois")
def api_pois() -> JSONResponse:
    d = pois.get()
    if d is None:
        return JSONResponse({"status": pois.status()}, status_code=202)
    return JSONResponse(d, headers={"Cache-Control": "max-age=3600"})


@app.get("/api/buses")
def api_buses() -> JSONResponse:
    """Recorridos de buses (tramos de calle con los recorridos que pasan por cada uno)."""
    d = pois.get_buses()
    if d is None:
        return JSONResponse({"status": pois.buses_status()}, status_code=202)
    return JSONResponse(d, headers={"Cache-Control": "max-age=3600"})


@app.get("/api/entorno")
def api_entorno() -> dict[str, Any]:
    """Seguridad y precios por comuna, estaciones futuras y estado de las fuentes."""
    pagado = entorno.data("pagado") or {}
    return {
        "seguridad": entorno.crime_comunas(), "delitos_peso": [n for n, _ in entorno.DELITOS.values()],
        "pagado": {t: {"url": d["url"], "ventana": d["ventana"], "comunas": {
            c: {v: {"m": x["s"].get("*|*"), "var": x["var"], "h": x["h"], "pm": x["pm"]} for v, x in vs.items()}
            for c, vs in d["comunas"].items()}} for t, d in (pagado.get("tipos") or {}).items()},
        "metro": (entorno.data("metro") or {}).get("estaciones", []),
        "historia": db.price_stats(), "fuentes": entorno.status(), "niveles": entorno.NIVELES,
    }


_riesgos_cache: dict[str, Any] = {}


@app.get("/api/riesgos")
def api_riesgos() -> JSONResponse:
    """Zonas de riesgo para dibujar en el mapa."""
    at = (entorno.data("riesgos") or {}).get("at")
    if not at:
        return JSONResponse({"status": entorno.status()}, status_code=202)
    if _riesgos_cache.get("at") != at:
        _riesgos_cache.update(at=at, data=entorno.hazard_map())
    return JSONResponse(_riesgos_cache["data"], headers={"Cache-Control": "max-age=3600"})


@app.get("/api/status")
def api_status() -> dict[str, Any]:
    return {
        "counts": db.count_listings(),
        "uf": get_uf(),
        "scrape": pipeline.STATE.snapshot(),
        "last_scrape": db.get_meta("last_scrape"),
        "runs": db.last_runs(8),
        "default_dataset": analysis.resolve_dataset(None),
        "pois": pois.status(),
        "health": health.summary(),
        "auto": scheduler.info(),
        "vigencia": db.vigencia(),
        "alertas": alerts.status(),
        "otro_proceso": db.lock_active() and pipeline.STATE.status not in ("running", "stopping"),
    }


@app.post("/api/auto")
def api_auto(req: AutoRequest) -> dict[str, Any]:
    """Activa o desactiva la actualización automática diaria."""
    return scheduler.set_config(req.enabled, req.hour)


@app.post("/api/gone")
def api_gone(req: GoneRequest) -> dict[str, Any]:
    """De una lista de avisos (los favoritos), cuáles ya no están publicados."""
    return {"gone": db.inactive_among(req.ids)}


@app.get("/api/alerts")
def api_alerts() -> dict[str, Any]:
    """Alertas guardadas y sus novedades (primero las no leídas)."""
    return alerts.summary()


@app.post("/api/alerts")
def api_alert_create(req: AlertRequest) -> dict[str, Any]:
    try:
        return alerts.create(req.name, req.filters, req.news, req.drops, req.others)
    except (TypeError, ValueError, KeyError) as exc:
        raise HTTPException(400, "Los filtros de la alerta no son válidos") from exc


@app.patch("/api/alerts/{alert_id}")
def api_alert_update(alert_id: int, req: AlertPatch) -> dict[str, Any]:
    if not alerts.update(alert_id, **req.model_dump()):
        raise HTTPException(404, "Alerta no encontrada")
    return {"ok": True}


@app.delete("/api/alerts/{alert_id}")
def api_alert_delete(alert_id: int) -> dict[str, Any]:
    if not alerts.delete(alert_id):
        raise HTTPException(404, "Alerta no encontrada")
    return {"ok": True}


@app.post("/api/alerts/read")
def api_alerts_read(req: ReadRequest) -> dict[str, Any]:
    alerts.mark_read(req.ids)
    return alerts.status()


@app.post("/api/favs")
def api_favs(req: FavsRequest) -> dict[str, Any]:
    """Agrega o quita favoritos y devuelve la lista completa."""
    return {"favs": alerts.sync_favs(req.add, req.remove)}


@app.get("/api/config")
def api_config() -> dict[str, Any]:
    return {
        "comunas": [{"nombre": c.nombre, "slug": c.slug, "lat": c.lat, "lng": c.lng} for c in COMUNAS],
        "comunas_core": COMUNAS_CORE,
        "operaciones": OPERACIONES,
        "tipos": TIPOS,
        "segmentos": ["usadas", "proyectos"],
        "fuentes": [{"id": k, "nombre": SOURCE_LABELS.get(k, k)} for k in SCRAPERS],
    }


@app.get("/api/coverage")
def api_coverage() -> dict[str, Any]:
    """Qué se ha scrapeado (fuente × comuna), historial de corridas y sugerencias."""
    return coverage.summary()


@app.post("/api/scrape")
def api_scrape(req: ScrapeRequest) -> dict[str, Any]:
    ok = pipeline.start_background(
        comunas=req.comunas, operaciones=req.operaciones, tipos=req.tipos,
        segmentos=req.segmentos, max_pages=req.max_pages, fetch_details=req.fetch_details,
        max_details=req.max_details, min_delay=req.min_delay, max_delay=req.min_delay * 2,
        source=req.fuentes, optional_details=req.optional_details, skip_hours=req.skip_hours,
        verify=req.verify,
    )
    if not ok:
        raise HTTPException(409, "Ya hay un scraping en curso")
    return {"started": True}


@app.post("/api/scrape/stop")
def api_scrape_stop() -> dict[str, Any]:
    pipeline.stop()
    return {"stopping": True}


@app.post("/api/demo")
def api_demo(req: DemoRequest) -> dict[str, Any]:
    n = demo.generate(req.n)
    analysis.invalidate()
    return {"created": n}


@app.delete("/api/demo")
def api_demo_delete() -> dict[str, Any]:
    n = db.delete_demo()
    analysis.invalidate()
    return {"deleted": n}


@app.get("/")
def index() -> FileResponse:
    return FileResponse(WEB_DIR / "index.html", headers={"Cache-Control": "no-cache"})


if WEB_DIR.exists():      # en Paginita Pro no viene web/ (la interfaz es radar.html); nube.py solo usa api_entorno
    app.mount("/", StaticFiles(directory=WEB_DIR), name="web")
