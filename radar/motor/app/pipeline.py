"""Orquestación del scraping: recorre comunas × operaciones × tipos, guarda en SQLite,
completa fichas de detalle y expone el progreso para la interfaz.

Optimización: cada fuente (portal) corre en su propio hilo. El límite de velocidad es
por sitio (ver PoliteSession), así que TocToc, Yapo y Portal Inmobiliario avanzan en
paralelo y la corrida dura lo que tarde la fuente más lenta, no la suma de todas.

La diaria (scheduler.payload) además evita consultas que no traen nada, sin pedir más rápido:
- `parar_en_conocidos`: deja de pasar páginas cuando la mitad de una ya estaba en la base;
- `quietas_dias`: las búsquedas con menos de 2 avisos nuevos en 14 días se revisan cada esos días;
- `baja_por_ausencia`: si se leyó el listado entero, lo que no aparece suma una ausencia (a la
  segunda, baja) y la comprobación uno a uno queda para las búsquedas grandes;
- `geo_aparte`: las ubicaciones en OpenStreetMap van en su propio hilo (es otro sitio);
- un portal que en la corrida anterior quedó bloqueado se prueba con una sola consulta.
Cada búsqueda queda anotada en scrape_log (páginas, nuevos por página, por qué terminó).
"""
from __future__ import annotations

import logging
import os
import queue
import threading
import time
import uuid
from collections import deque
from datetime import datetime, timedelta, timezone
from typing import Any
from urllib.parse import urlparse

from . import db, health
from .config import COMUNAS_BY_SLUG
from .scrapers import SCRAPERS, SOURCE_LABELS, PoliteSession, SourceBlocked, StopRequested

log = logging.getLogger(__name__)

# SQLite admite un solo escritor: los hilos serializan sus escrituras (que son breves)
_DB_WRITE = threading.Lock()

COUNTER_KEYS = ("paginas", "avisos", "nuevos", "nuevos_geo", "cambios_precio",
                "fichas", "fichas_pendientes", "requests", "omitidos", "verificados", "bajas",
                "quietas", "cortadas", "ausentes")

OWNER = f"{os.getpid()}-{uuid.uuid4().hex[:8]}"   # identifica a este proceso en el candado
MAX_FAILED = 4      # combinaciones o fichas fallidas seguidas antes de dejar en paz a un portal
MAX_BACKLOG = 300   # fichas atrasadas por corrida
LISTADO_CHICO = 40  # con parar_en_conocidos, los listados de hasta estos avisos se leen enteros igual
                    # (así sirven para la baja por ausencia)
QUIETAS_VENTANA_DIAS = 14


class AlreadyRunning(RuntimeError):
    """Ya hay una actualización en curso (en este proceso o en otro)."""


class ScrapeState:
    def __init__(self) -> None:
        self.lock = threading.Lock()
        self.stop_event = threading.Event()
        self.thread: threading.Thread | None = None
        self.reset()

    def reset(self) -> None:
        self.status = "idle"          # idle | running | stopping | done | error | stopped
        self.phase = ""
        self.started_at: str | None = None
        self.finished_at: str | None = None
        self.params: dict[str, Any] = {}
        self.counters = {k: 0 for k in COUNTER_KEYS}
        self.current = ""
        self.total_tasks = 0
        self.done_tasks = 0
        self.sources: dict[str, dict[str, Any]] = {}
        self.logs: deque[str] = deque(maxlen=300)
        self.run_id: int | None = None
        self.opts: dict[str, Any] = {}
        self.geo: _ColaGeo | None = None

    def log(self, msg: str) -> None:
        ts = datetime.now().strftime("%H:%M:%S")
        with self.lock:
            self.logs.append(f"[{ts}] {msg}")
        log.info(msg)

    def add(self, fuente: str, key: str, n: int = 1) -> None:
        with self.lock:
            self.counters[key] += n
            src = self.sources.get(fuente)
            if src is not None and key in src:
                src[key] += n

    def snapshot(self) -> dict[str, Any]:
        with self.lock:
            current = " | ".join(s["current"] for s in self.sources.values() if s.get("current"))
            return {
                "status": self.status, "phase": self.phase, "started_at": self.started_at,
                "finished_at": self.finished_at, "params": self.params,
                "counters": dict(self.counters), "current": current or self.current,
                "total_tasks": self.total_tasks, "done_tasks": self.done_tasks,
                "sources": {k: dict(v) for k, v in self.sources.items()},
                "logs": list(self.logs)[-80:],
            }


STATE = ScrapeState()


def run_scrape(
    comunas: list[str],
    operaciones: list[str],
    tipos: list[str],
    segmentos: list[str] | None = None,
    max_pages: int = 2,
    fetch_details: bool = True,
    optional_details: bool = False,
    detail_ttl_days: int = 14,
    max_details: int | None = None,
    min_delay: float = 0.8,
    max_delay: float = 1.6,
    source: str | list[str] = "portalinmobiliario",
    skip_hours: float = 24,
    verify: int = 0,
    verify_days: float = 5,
    auto: bool = False,
    parar_en_conocidos: bool = False,
    quietas_dias: float = 0,
    baja_por_ausencia: bool = False,
    geo_aparte: bool = False,
    state: ScrapeState = STATE,
) -> dict[str, Any]:
    """Ejecuta un scraping completo (bloqueante), asegurando que haya uno solo a la vez."""
    db.init_db()
    if not db.acquire_lock(OWNER):
        raise AlreadyRunning("Ya hay una actualización en curso")
    try:
        opts = dict(parar_en_conocidos=parar_en_conocidos, quietas_dias=quietas_dias,
                    baja_por_ausencia=baja_por_ausencia, geo_aparte=geo_aparte)
        return _run(comunas, operaciones, tipos, segmentos, max_pages, fetch_details, optional_details,
                    detail_ttl_days, max_details, min_delay, max_delay, source, skip_hours,
                    verify, verify_days, auto, state, opts)
    except BaseException:
        state.status, state.finished_at = "error", db.now_iso()
        raise
    finally:
        db.release_lock(OWNER)


def _run(comunas: list[str], operaciones: list[str], tipos: list[str], segmentos: list[str] | None,
         max_pages: int, fetch_details: bool, optional_details: bool, detail_ttl_days: int,
         max_details: int | None, min_delay: float, max_delay: float, source: str | list[str],
         skip_hours: float, verify: int, verify_days: float, auto: bool, state: ScrapeState,
         opts: dict[str, Any] | None = None) -> dict[str, Any]:
    """Por cada combinación comuna × operación × tipo × segmento descarga los listados y
    luego las fichas de detalle pendientes de esa combinación, para que el mapa se
    vaya poblando de forma pareja aunque la corrida se detenga a la mitad.

    `skip_hours`: las combinaciones que ya se scrapearon hace menos de esas horas, con al
    menos la misma profundidad, se saltan (0 = no saltar nada). Solo cuentan las que terminaron
    bien: si el portal falló o se detuvo la corrida quedan "parcial" y se repiten. Al saltar
    una combinación igual se bajan las fichas que le hubieran quedado pendientes.

    `verify`: al final, cuántos avisos por portal se comprueban uno a uno (los no confirmados
    hace más de `verify_days` días) para dar de baja los que ya no existen.
    """
    segmentos = segmentos or ["usadas", "proyectos"]
    fuentes = [source] if isinstance(source, str) else list(source)
    fuentes = [f for f in fuentes if f in SCRAPERS] or ["portalinmobiliario"]
    params = dict(comunas=comunas, operaciones=operaciones, tipos=tipos, segmentos=segmentos,
                  max_pages=max_pages, fetch_details=fetch_details, optional_details=optional_details,
                  detail_ttl_days=detail_ttl_days, max_details=max_details, fuentes=fuentes,
                  min_delay=min_delay, skip_hours=skip_hours, verify=verify, auto=auto,
                  **{k: v for k, v in (opts or {}).items() if v})
    state.reset()
    state.opts = dict(opts or {})
    state.stop_event.clear()
    state.status, state.params = "running", params
    state.started_at = db.now_iso()
    state.phase = "scrapeando"
    run_id = db.start_run(params, state.started_at)
    state.run_id = run_id
    try:
        db.prune_log()
    except Exception:
        log.exception("No se pudo podar scrape_log")

    http = PoliteSession(min_delay=min_delay, max_delay=max_delay,
                         should_stop=state.stop_event.is_set)
    cutoff = (datetime.now(timezone.utc) - timedelta(days=detail_ttl_days)).isoformat()
    details_budget = {"left": max_details if max_details else float("inf")}
    budget_lock = threading.Lock()

    plan: dict[str, list[tuple[str, str, str, str]]] = {}
    for f in fuentes:
        segs = segmentos if SCRAPERS[f].supports_projects else [s for s in segmentos if s != "proyectos"]
        plan[f] = [(c, o, t, g) for c in comunas for o in operaciones for t in tipos for g in segs]
        state.sources[f] = {"label": SOURCE_LABELS.get(f, f), "status": "running", "done": 0,
                            "total": len(plan[f]), "avisos": 0, "nuevos": 0, "fichas": 0,
                            "omitidos": 0, "verificados": 0, "bajas": 0, "current": "",
                            "quietas": 0, "cortadas": 0, "ausentes": 0, "paginas": 0,
                            "combos_ok": 0, "combos_mal": 0, "con_m2": 0, "con_geo": 0, "mensaje": ""}
    state.total_tasks = sum(len(v) for v in plan.values())
    errors: list[str] = []
    stopped = threading.Event()

    skip_before = (datetime.now(timezone.utc) - timedelta(hours=skip_hours)).isoformat() if skip_hours else None
    ahora = datetime.now(timezone.utc)
    quietas_dias = (opts or {}).get("quietas_dias") or 0
    quieta_antes = (ahora - timedelta(days=quietas_dias)).isoformat() if quietas_dias else None
    if fetch_details and (opts or {}).get("geo_aparte"):
        state.geo = _ColaGeo(state)

    def worker(fuente: str) -> None:
        scraper = SCRAPERS[fuente](http)
        scraper.fetch_optional = optional_details
        src = state.sources[fuente]
        failed = 0
        # un portal que la vez anterior nos bloqueó se prueba con una sola consulta, sin reintentos
        max_failed = MAX_FAILED
        if ((db.get_meta("source_health") or {}).get(fuente) or {}).get("nivel") == "bloqueado":
            max_failed = 1
            if scraper.base:
                http.reintentos[urlparse(scraper.base).netloc] = 1
            state.log(f"{src['label']}: en la corrida anterior estaba bloqueado; se prueba con una sola consulta")
        con_movimiento = (db.busquedas_con_movimiento(
            fuente, (ahora - timedelta(days=QUIETAS_VENTANA_DIAS)).isoformat()) if quieta_antes else set())
        try:
            for comuna_slug, op, tipo, seg in plan[fuente]:
                prev = db.get_combo(fuente, comuna_slug, op, tipo, seg) if (skip_before or quieta_antes) else None
                want = 1 if seg == "proyectos" else max_pages
                al_dia = bool(prev and (prev["pages"] or 0) >= want and prev["status"] != "parcial")
                reciente = bool(skip_before and al_dia and prev["last_at"] >= skip_before)
                # búsqueda quieta (casi nunca trae nuevos) revisada hace menos de quietas_dias: se salta
                quieta = bool(not reciente and quieta_antes and al_dia and seg != "proyectos"
                              and prev["last_at"] >= quieta_antes
                              and (_nombre(comuna_slug), op, tipo) not in con_movimiento)
                if reciente or quieta:
                    state.add(fuente, "quietas" if quieta else "omitidos")
                    if quieta:
                        with _DB_WRITE, db.session() as conn:
                            db.save_log(conn, state.run_id, fuente, comuna_slug, op, tipo, seg, 0, 0, 0, [],
                                        prev["total_portal"], 0, "quieta")
                    if fetch_details and scraper.has_details:
                        pend = db.pending_details(fuente, _nombre(comuna_slug), op, tipo, seg == "proyectos")
                        _run_details(state, http, scraper, fuente, _label(src, comuna_slug, op, tipo, seg),
                                     pend, details_budget, budget_lock)
                    with state.lock:
                        state.done_tasks += 1
                        src["done"] += 1
                    continue
                ok = _run_combo(state, http, scraper, fuente, comuna_slug, op, tipo, seg, max_pages,
                                fetch_details, optional_details, cutoff, details_budget, budget_lock)
                failed = 0 if ok else failed + 1
                if failed >= max_failed:
                    raise SourceBlocked(f"{failed} búsquedas seguidas sin respuesta válida")
                with state.lock:
                    state.done_tasks += 1
                    src["done"] += 1
            if fetch_details and scraper.has_details and details_budget["left"] > 0:
                # lo que quede del cupo se usa en fichas atrasadas de corridas anteriores
                rows = db.backlog(fuente, [_nombre(c) for c in comunas], operaciones, tipos,
                                  int(min(details_budget["left"], MAX_BACKLOG)))
                _run_details(state, http, scraper, fuente, f"{src['label']} · fichas atrasadas", rows,
                             details_budget, budget_lock)
            if verify:
                _verify(state, http, scraper, fuente, verify, verify_days, [_nombre(c) for c in comunas])
            src["status"] = "done"
            if src["quietas"] or src["cortadas"] or src["ausentes"]:
                state.log(f"{src['label']}: {src['quietas']} búsquedas quietas saltadas, {src['cortadas']} cortadas al "
                          f"toparse con avisos conocidos, {src['ausentes']} bajas por no aparecer en el listado completo")
            if src["omitidos"]:
                state.log(f"{src['label']}: {src['omitidos']} combinaciones omitidas (ya actualizadas hace menos de {skip_hours:g} h)")
        except StopRequested:
            src["status"] = "stopped"
            stopped.set()
        except SourceBlocked as exc:
            src["status"] = "blocked"
            src["mensaje"] = str(exc)
            state.log(f"{src['label']}: el portal no está respondiendo como se espera ({exc}). "
                      "Se deja de consultar en esta corrida; lo pendiente se reintenta en la próxima.")
        except Exception as exc:  # una fuente caída no debe botar a las demás
            src["status"] = "error"
            src["mensaje"] = repr(exc)
            errors.append(f"{fuente}: {exc!r}")
            state.log(f"Error en {src['label']}: {exc!r}")
            log.exception("Fallo en scraping de %s", fuente)
        finally:
            src["current"] = ""
            try:
                with _DB_WRITE:
                    health.record(fuente, src)
            except Exception:
                log.exception("No se pudo registrar la salud de %s", fuente)

    # refresco periódico del análisis mientras se scrapea (el mapa se va actualizando)
    def refresher() -> None:
        from . import analysis
        while not finished.wait(45):
            analysis.invalidate()
            try:
                db.acquire_lock(OWNER)      # renueva el candado
            except Exception:
                log.exception("No se pudo renovar el candado")

    finished = threading.Event()
    threads = [threading.Thread(target=worker, args=(f,), daemon=True, name=f"scrape-{f}") for f in fuentes]
    ref = threading.Thread(target=refresher, daemon=True)
    state.log(f"Inicio: {len(fuentes)} fuente(s) en paralelo · {state.total_tasks} combinaciones"
              + (f" · se saltan las actualizadas hace menos de {skip_hours:g} h" if skip_hours else ""))
    for t in threads:
        t.start()
    ref.start()
    for t in threads:
        t.join()
    if state.geo is not None:
        state.geo.cerrar()          # las ubicaciones que queden, antes de dar la corrida por terminada
    finished.set()

    status = "stopped" if stopped.is_set() or state.stop_event.is_set() else (
        "error" if all(state.sources[f]["status"] in ("error", "blocked") for f in fuentes) else "done")
    state.counters["requests"] = http.requests_made
    # antes de dar la corrida por terminada, para que la pantalla ya encuentre las novedades
    from . import alerts, analysis
    analysis.invalidate()
    state.phase = "revisando alertas"
    try:
        db.acquire_lock(OWNER)
        n = alerts.evaluate()
        if n:
            state.log(f"Alertas: {n} novedades")
    except Exception:
        log.exception("No se pudieron revisar las alertas")
    try:
        analysis.save_snapshot()
    except Exception:
        log.exception("No se pudo guardar la foto de precios del día")
    state.status = status
    state.phase = ""
    state.current = ""
    state.finished_at = db.now_iso()
    db.finish_run(run_id, status, state.counters)
    db.set_meta("last_scrape", {"at": state.finished_at, "started_at": state.started_at,
                                "status": status, "fuentes": fuentes, "auto": auto, **state.counters})
    if status == "stopped":
        state.log("Scraping detenido por el usuario.")
    state.log(f"Fin ({status}). {state.counters['avisos']} avisos, "
              f"{state.counters['nuevos']} nuevos ({state.counters['nuevos_geo']} con ubicación), "
              f"{state.counters['fichas']} fichas, {state.counters['bajas']} bajas, {http.requests_made} requests.")
    return state.snapshot()


def _nombre(comuna_slug: str) -> str:
    return COMUNAS_BY_SLUG[comuna_slug].nombre if comuna_slug in COMUNAS_BY_SLUG else comuna_slug


def _label(src: dict[str, Any], comuna_slug: str, op: str, tipo: str, seg: str) -> str:
    return f"{src['label']} · {op} · {tipo}{' · proyectos' if seg == 'proyectos' else ''} · {_nombre(comuna_slug)}"


def _run_combo(state: ScrapeState, http: PoliteSession, scraper: Any, fuente: str, comuna_slug: str,
               op: str, tipo: str, seg: str, max_pages: int, fetch_details: bool,
               optional_details: bool, cutoff: str, budget: dict[str, float],
               budget_lock: threading.Lock) -> bool:
    """Descarga una combinación. Devuelve False si el portal no entregó una respuesta válida."""
    src = state.sources[fuente]
    label = _label(src, comuna_slug, op, tipo, seg)
    src["current"] = label
    batch_ts = db.now_iso()

    portal_total: list[int | None] = [None]
    parar = bool(state.opts.get("parar_en_conocidos"))
    por_pagina: list[int] = []     # avisos que no estaban en la base, página por página
    marca = [0]                    # dónde empieza en `rows` la página actual
    corte: list[str | None] = [None]
    t0 = time.monotonic()

    def on_page(url: str, page: int, new: int, total: int | None) -> bool:
        state.add(fuente, "paginas")
        if total:
            portal_total[0] = total
        state.counters["requests"] = http.requests_made
        ids_pag = [r["id"] for r in rows[marca[0]:]]
        marca[0] = len(rows)
        nuevos = len(ids_pag) - len(db.known_ids(ids_pag)) if ids_pag else 0
        por_pagina.append(nuevos)
        state.log(f"{label}: página {page + 1} → {new} avisos, {nuevos} nuevos"
                  + (f" (de {total:,} en el portal)".replace(",", ".") if total else ""))
        # la diaria corta cuando la mitad de la página ya se conocía (los portales ordenan de más
        # nuevo a más viejo; un aviso destacado conocido arriba no basta para cortar). Los listados
        # chicos se leen enteros igual: así sirven para dar de baja por ausencia.
        if (parar and ids_pag and (len(ids_pag) - nuevos) * 2 >= len(ids_pag)
                and not (total is not None and total <= LISTADO_CHICO)):
            corte[0] = "conocidos"
            return False
        return True

    # 1) listados: se descargan primero y luego se escriben en una transacción corta,
    #    para no bloquear la base mientras se espera la red
    pages = 1 if seg == "proyectos" else max_pages
    rows: list[dict[str, Any]] = []
    interrupted: Exception | None = None
    scraper.ultima_completa = False
    http.begin()
    try:
        for lst in scraper.search(op, tipo, comuna_slug, pages, on_page=on_page, segment=seg):
            row = lst.to_row()
            row["last_seen"] = batch_ts
            rows.append(row)
    except (StopRequested, SourceBlocked) as exc:   # se guarda lo alcanzado a bajar
        interrupted = exc

    prev = db.get_combo(fuente, comuna_slug, op, tipo, seg)
    # cero avisos solo es creíble si el portal no informa otra cosa y antes tampoco había
    complete = (interrupted is None and not http.failures
                and bool(rows or not (portal_total[0] or (prev and prev["avisos"]))))
    # el scraper solo marca ultima_completa si llegó al final (un corte por conocidos no lo es)
    entero = complete and bool(scraper.ultima_completa)
    if entero:
        corte[0] = None
    fin = "completa" if entero else corte[0] or ("tope" if complete else "falla")
    ausentes: list[str] | None = []
    with _DB_WRITE, db.session() as conn:
        ids: list[str] = []
        n_new = 0
        for row in rows:
            res = db.upsert_listing(conn, row)
            ids.append(row["id"])
            if res == "new":
                n_new += 1
                state.add(fuente, "nuevos")
                if row.get("lat") is not None:
                    state.add("", "nuevos_geo")
            elif res == "price_change":
                state.add(fuente, "cambios_precio")
        if n_new:
            # "Solo avisos nuevos" apunta a la última corrida que trajo novedades
            db.put_meta(conn, "scrape_started_at", state.started_at)
        if rows or not isinstance(interrupted, StopRequested):
            # una falla sin avisos no debe borrar el conteo anterior (sirve para detectarla de nuevo)
            avisos = len(rows) if rows or complete else (prev["avisos"] if prev else 0) or 0
            db.save_combo(conn, fuente, comuna_slug, op, tipo, seg, pages, avisos, n_new, portal_total[0],
                          "ok" if complete else "parcial")
            db.save_log(conn, state.run_id, fuente, comuna_slug, op, tipo, seg, len(por_pagina), len(rows), n_new,
                        por_pagina, portal_total[0], time.monotonic() - t0, fin)
        if entero and state.opts.get("baja_por_ausencia"):
            ausentes = db.registrar_ausencias(conn, fuente, _nombre(comuna_slug), op, tipo, seg == "proyectos", ids)
    if ausentes is None:
        state.log(f"{label}: faltan demasiados avisos en el listado completo; no se da de baja ninguno")
    elif ausentes:
        state.add(fuente, "ausentes", len(ausentes))
        state.add(fuente, "bajas", len(ausentes))
    if corte[0]:
        state.add(fuente, "cortadas")
    state.add(fuente, "avisos", len(rows))
    with state.lock:
        src["con_m2"] += sum(1 for r in rows if r.get("area_util") or r.get("area_total"))
        src["con_geo"] += sum(1 for r in rows if r.get("lat") is not None)
        if not isinstance(interrupted, StopRequested):
            src["combos_ok" if complete else "combos_mal"] += 1
    if interrupted:
        raise interrupted
    if not complete:
        state.log(f"{label}: respuesta incompleta del portal; se reintentará en la próxima corrida")

    # 2) fichas de detalle pendientes (solo las que faltan o están vencidas)
    if fetch_details and ids and scraper.has_details:
        with db.session() as conn:
            q = (f"SELECT * FROM listings WHERE id IN ({','.join('?' * len(ids))}) "
                 f"AND (detail_fetched_at IS NULL OR detail_fetched_at < ?)")
            if scraper.details_optional and not optional_details:
                q += " AND lat IS NULL"
            pending = [dict(r) for r in conn.execute(q, [*ids, cutoff])]
        _run_details(state, http, scraper, fuente, label, pending, budget, budget_lock)
    return complete or bool(rows)


def _inspect_one(state: ScrapeState, scraper: Any, fuente: str, row: dict[str, Any], verify: bool) -> str:
    """Baja una ficha y guarda el resultado: campos nuevos, vigencia confirmada o baja."""
    try:
        status, fields = scraper.inspect(row, verify=verify)
    except (StopRequested, SourceBlocked):
        raise
    except Exception as exc:  # una ficha rota no debe botar la corrida
        state.log(f"Error en ficha {row['ext_id']}: {exc!r}")
        return "unknown"
    if status == "unknown":
        return status
    with _DB_WRITE, db.session() as conn:
        if status == "gone":
            db.mark_inactive(conn, row["id"], "ya no está publicado")
        else:
            db.update_listing_fields(conn, row["id"], fields)
            if status == "alive":
                db.mark_checked(conn, row["id"])
    if status == "gone":
        state.add(fuente, "bajas")
    elif row.get("lat") is None and fields.get("lat") is not None and row.get("first_seen", "") >= (state.started_at or ""):
        state.add("", "nuevos_geo")
    return status


def _run_details(state: ScrapeState, http: PoliteSession, scraper: Any, fuente: str, label: str,
                 pending: list[dict[str, Any]], budget: dict[str, float], budget_lock: threading.Lock) -> None:
    geo = state.geo if (state.geo is not None and scraper.ficha_sin_portal and not scraper.fetch_optional) else None
    if geo is not None:
        pending = geo.sin_repetir(pending)      # las fichas atrasadas pueden ser las que aún esperan en la cola
    with budget_lock:
        take = int(min(len(pending), budget["left"]))
        budget["left"] -= take
    pending = pending[:take]
    if not pending:
        return
    if geo is not None:
        geo.poner(scraper, fuente, label, pending)     # no consulta al portal: va en su propio hilo
        return
    src = state.sources[fuente]
    state.add(fuente, "fichas_pendientes", len(pending))
    done = unknown = 0
    for i, row in enumerate(pending, 1):
        src["current"] = f"{label} · ficha {i}/{len(pending)}"
        status = _inspect_one(state, scraper, fuente, row, verify=False)
        unknown = unknown + 1 if status == "unknown" else 0
        if status in ("alive", "partial"):
            state.add(fuente, "fichas")
            done += 1
        state.counters["requests"] = http.requests_made
        if unknown >= MAX_FAILED:
            raise SourceBlocked(f"{unknown} fichas seguidas sin respuesta válida")
    state.log(f"{label}: {done} fichas de detalle procesadas")


class _ColaGeo:
    """Hilo propio para las fichas que no consultan al portal (ChilePropiedades: solo ubicar la dirección
    en OpenStreetMap, que tiene su propio límite de 1 por segundo en geocode.py). Así el portal sigue
    leyendo listados mientras se ubican los avisos, en vez de esperar uno a uno."""

    def __init__(self, state: ScrapeState) -> None:
        self.state = state
        self.q: queue.Queue = queue.Queue()
        self.vistos: set[str] = set()
        self.lock = threading.Lock()
        self.hilo = threading.Thread(target=self._correr, daemon=True, name="geo")
        self.hilo.start()

    def sin_repetir(self, rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
        with self.lock:
            return [r for r in rows if r["id"] not in self.vistos]

    def poner(self, scraper: Any, fuente: str, label: str, rows: list[dict[str, Any]]) -> None:
        with self.lock:
            self.vistos.update(r["id"] for r in rows)
        self.state.add(fuente, "fichas_pendientes", len(rows))
        self.q.put((scraper, fuente, label, rows))

    def cerrar(self) -> None:
        self.q.put(None)
        self.hilo.join()

    def _correr(self) -> None:
        state, rendido = self.state, False
        while True:
            item = self.q.get()
            if item is None:
                return
            scraper, fuente, label, rows = item
            if rendido or state.stop_event.is_set():
                continue
            done = unknown = 0
            try:
                for row in rows:
                    status = _inspect_one(state, scraper, fuente, row, verify=False)
                    unknown = unknown + 1 if status == "unknown" else 0
                    if status in ("alive", "partial"):
                        state.add(fuente, "fichas")
                        done += 1
                    if unknown >= MAX_FAILED:
                        state.log(f"{label}: las ubicaciones no están respondiendo; se dejan para la próxima corrida")
                        rendido = True
                        break
            except StopRequested:
                rendido = True
            except Exception:  # una falla aquí no debe dejar colgada la corrida
                log.exception("Fallo ubicando avisos de %s", fuente)
                rendido = True
            if done:
                state.log(f"{label}: {done} avisos ubicados")


def _verify(state: ScrapeState, http: PoliteSession, scraper: Any, fuente: str, limit: int,
            days: float, comunas: list[str]) -> None:
    """Comprueba en el portal si siguen publicados los avisos que no aparecen hace días en los
    listados. Se parte por las mejores oportunidades, que es donde más molesta un aviso muerto."""
    from . import analysis
    src = state.sources[fuente]
    before = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()
    rows = db.to_verify(fuente, limit, before, analysis.priority_ids(), comunas)
    if not rows:
        return
    unknown = gone = 0
    for i, row in enumerate(rows, 1):
        src["current"] = f"{src['label']} · comprobando vigencia {i}/{len(rows)}"
        status = _inspect_one(state, scraper, fuente, row, verify=True)
        state.counters["requests"] = http.requests_made
        unknown = unknown + 1 if status == "unknown" else 0
        if status != "unknown":
            state.add(fuente, "verificados")
            gone += status == "gone"
        if unknown >= MAX_FAILED:
            raise SourceBlocked(f"{unknown} fichas seguidas sin respuesta válida")
    state.log(f"{src['label']}: {len(rows)} avisos comprobados, {gone} ya no están publicados")


def start_background(job: Any = None, **kwargs: Any) -> bool:
    """Lanza run_scrape(**kwargs) (o `job`) en segundo plano. False si ya hay una corrida."""
    if STATE.thread and STATE.thread.is_alive():
        return False
    if not db.acquire_lock(OWNER):     # otro proceso está actualizando
        return False

    def target() -> None:
        try:
            job() if job else run_scrape(**kwargs)
        except Exception:
            log.exception("La actualización terminó con error")

    STATE.thread = threading.Thread(target=target, daemon=True)
    STATE.thread.start()
    return True


def stop() -> None:
    if STATE.thread and STATE.thread.is_alive():
        STATE.status = "stopping"
        STATE.stop_event.set()
