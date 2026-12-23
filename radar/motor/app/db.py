"""Capa de persistencia SQLite: avisos, historial de precios, metadatos y corridas de scraping."""
from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from typing import Any, Iterable

from .config import DB_PATH

SCHEMA = """
CREATE TABLE IF NOT EXISTS listings (
    id                  TEXT PRIMARY KEY,         -- "<source>:<ext_id>"
    source              TEXT NOT NULL,
    ext_id              TEXT NOT NULL,
    url                 TEXT,
    title               TEXT,
    operation           TEXT NOT NULL,            -- venta | arriendo
    ptype               TEXT NOT NULL,            -- departamento | casa | oficina | ...
    is_project          INTEGER DEFAULT 0,        -- proyecto nuevo (precio "desde")
    comuna              TEXT,
    barrio              TEXT,
    address             TEXT,
    lat                 REAL,
    lng                 REAL,
    price_value         REAL,
    price_currency      TEXT,                     -- UF | CLP
    area_util           REAL,
    area_total          REAL,
    area_terraza        REAL,
    dorms               REAL,
    baths               REAL,
    parking             REAL,
    storage             REAL,
    age_years           REAL,
    gastos_comunes_clp  REAL,
    floor               REAL,
    orientation         TEXT,
    seller              TEXT,
    image               TEXT,
    published_text      TEXT,
    published_est       TEXT,                     -- fecha estimada de publicación (ISO)
    portal_discount_pct REAL,
    first_seen          TEXT,
    last_seen           TEXT,
    detail_fetched_at   TEXT,
    active              INTEGER DEFAULT 1,
    is_demo             INTEGER DEFAULT 0,
    extra               TEXT
);
CREATE INDEX IF NOT EXISTS ix_listings_op ON listings(operation, ptype);
CREATE INDEX IF NOT EXISTS ix_listings_comuna ON listings(comuna);

CREATE TABLE IF NOT EXISTS price_history (
    listing_id     TEXT NOT NULL,
    seen_at        TEXT NOT NULL,
    price_value    REAL,
    price_currency TEXT,
    PRIMARY KEY (listing_id, seen_at)
);

CREATE TABLE IF NOT EXISTS meta (
    key   TEXT PRIMARY KEY,
    value TEXT
);

-- cobertura: última vez que se scrapeó cada combinación (para saltar lo reciente y sugerir)
CREATE TABLE IF NOT EXISTS scrape_combos (
    source       TEXT NOT NULL,
    comuna       TEXT NOT NULL,                  -- slug
    operation    TEXT NOT NULL,
    ptype        TEXT NOT NULL,
    segment      TEXT NOT NULL,
    last_at      TEXT,
    pages        INTEGER,                        -- páginas pedidas en esa corrida
    avisos       INTEGER,
    nuevos       INTEGER,
    total_portal INTEGER,                        -- total de avisos que informa el portal
    PRIMARY KEY (source, comuna, operation, ptype, segment)
);

CREATE TABLE IF NOT EXISTS geocode_cache (
    query TEXT PRIMARY KEY,
    lat   REAL,
    lng   REAL,
    prec  TEXT,                                  -- exacta | calle
    at    TEXT
);

-- alertas: búsquedas guardadas, lo que ya se vio en cada una y las novedades encontradas
CREATE TABLE IF NOT EXISTS alerts (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    filters    TEXT NOT NULL,                    -- JSON, los mismos filtros de la pantalla
    news       INTEGER DEFAULT 1,                -- avisar de publicaciones nuevas
    drops      INTEGER DEFAULT 1,                -- avisar de rebajas
    others     INTEGER DEFAULT 0,                -- avisar de avisos antiguos que pasan a cumplir
    created_at TEXT,
    checked_at TEXT
);
CREATE TABLE IF NOT EXISTS alert_seen (
    alert_id   INTEGER NOT NULL,
    listing_id TEXT NOT NULL,
    price      REAL,                             -- menor precio del que ya se avisó
    cur        TEXT,
    sig        TEXT,                             -- huella para reconocer republicaciones
    PRIMARY KEY (alert_id, listing_id)
);
CREATE TABLE IF NOT EXISTS alert_events (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    alert_id   INTEGER NOT NULL,                 -- 0 = favoritos
    at         TEXT,
    kind       TEXT,                             -- nuevo | rebaja | cumple
    listing_id TEXT,
    price      REAL,
    cur        TEXT,
    prev       REAL,
    prev_cur   TEXT,
    data       TEXT,                             -- copia del aviso, por si deja de estar publicado
    read       INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS price_stats (         -- foto diaria de los precios publicados
    day       TEXT, comuna TEXT, operation TEXT, grp TEXT,
    n         INTEGER, uf_m2 REAL, price_uf REAL,
    PRIMARY KEY (day, comuna, operation, grp)
);
CREATE TABLE IF NOT EXISTS favorites (
    listing_id TEXT PRIMARY KEY,
    added_at   TEXT,
    price      REAL,
    cur        TEXT
);

-- qué trajo cada búsqueda en cada corrida (para medir cuáles rinden y ajustar la diaria)
CREATE TABLE IF NOT EXISTS scrape_log (
    run_id      INTEGER,
    at          TEXT,
    source      TEXT, comuna TEXT, operation TEXT, ptype TEXT, segment TEXT,
    paginas     INTEGER,
    avisos      INTEGER,
    nuevos      INTEGER,
    por_pagina  TEXT,                            -- JSON: nuevos de cada página, en orden
    total_portal INTEGER,
    segundos    REAL,
    fin         TEXT                             -- completa | conocidos | tope | falla | quieta
);
CREATE INDEX IF NOT EXISTS ix_scrape_log_at ON scrape_log(at);

CREATE TABLE IF NOT EXISTS scrape_runs (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at TEXT,
    finished_at TEXT,
    status     TEXT,
    params     TEXT,
    stats      TEXT
);
"""

LISTING_COLUMNS = [
    "id", "source", "ext_id", "url", "title", "operation", "ptype", "is_project", "comuna",
    "barrio", "address", "lat", "lng", "price_value", "price_currency", "area_util",
    "area_total", "area_terraza", "dorms", "baths", "parking", "storage", "age_years",
    "gastos_comunes_clp", "floor", "orientation", "seller", "image", "published_text",
    "published_est", "portal_discount_pct", "first_seen", "last_seen", "detail_fetched_at",
    "active", "is_demo", "extra",
]


def now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, timeout=30)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA synchronous=NORMAL")
    return conn


@contextmanager
def session():
    conn = connect()
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def _add_column(conn: sqlite3.Connection, table: str, col: str, decl: str) -> bool:
    if col in {r["name"] for r in conn.execute(f"PRAGMA table_info({table})")}:
        return False
    conn.execute(f"ALTER TABLE {table} ADD COLUMN {col} {decl}")
    return True


def init_db() -> None:
    with session() as conn:
        conn.executescript(SCHEMA)
        # migraciones sobre bases creadas con versiones anteriores
        _add_column(conn, "listings", "checked_at", "TEXT")        # última vez que se comprobó la ficha
        _add_column(conn, "listings", "inactive_at", "TEXT")       # cuándo se detectó la baja
        _add_column(conn, "listings", "inactive_reason", "TEXT")
        _add_column(conn, "scrape_combos", "status", "TEXT")       # ok | parcial (NULL = ok, anterior)
        # veces seguidas que el aviso faltó en un listado leído entero (a la segunda se da de baja)
        _add_column(conn, "listings", "ausencias", "INTEGER DEFAULT 0")
        # sin "www." cada ficha de Portal Inmobiliario costaba una redirección extra
        conn.execute("UPDATE listings SET url=REPLACE(url, 'https://portalinmobiliario.com/', "
                     "'https://www.portalinmobiliario.com/') WHERE source='portalinmobiliario' "
                     "AND url LIKE 'https://portalinmobiliario.com/%'")


# ---------------------------------------------------------------- meta
def get_meta(key: str, default: Any = None) -> Any:
    with session() as conn:
        row = conn.execute("SELECT value FROM meta WHERE key=?", (key,)).fetchone()
    if row is None:
        return default
    try:
        return json.loads(row["value"])
    except (TypeError, ValueError):
        return row["value"]


def put_meta(conn: sqlite3.Connection, key: str, value: Any) -> None:
    """Como set_meta, dentro de una transacción ya abierta."""
    conn.execute("INSERT INTO meta(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
                 (key, json.dumps(value, ensure_ascii=False)))


def set_meta(key: str, value: Any) -> None:
    with session() as conn:
        put_meta(conn, key, value)


# ---------------------------------------------------------------- listings
def conservar_extra(previo: Any, nuevo: dict[str, Any], trae_punto: bool) -> dict[str, Any]:
    """Un listado no trae lo que se supo por otra vía (la ficha, o de dónde salió la ubicación): al volver a ver
    el aviso no debe borrarse. Sin `geo`, un punto aproximado pasaría por exacto."""
    try:
        previo = json.loads(previo) if isinstance(previo, str) else previo
    except ValueError:
        previo = None
    if not isinstance(previo, dict):
        return nuevo
    guarda = {k: previo[k] for k in ("ficha",) + (() if trae_punto else ("geo",)) if k in previo and k not in nuevo}
    return {**nuevo, **guarda}


def upsert_listing(conn: sqlite3.Connection, data: dict[str, Any]) -> str:
    """Inserta o actualiza un aviso. Registra cambios de precio en price_history.

    Devuelve "new", "price_change" o "seen".
    """
    ts = data.get("last_seen") or now_iso()
    row = conn.execute(
        "SELECT price_value, price_currency, first_seen, extra FROM listings WHERE id=?", (data["id"],)
    ).fetchone()

    if isinstance(data.get("extra"), dict):
        data = {**data, "extra": conservar_extra(row["extra"] if row else None, data["extra"], data.get("lat") is not None)}
    if isinstance(data.get("extra"), (dict, list)):
        data = {**data, "extra": json.dumps(data["extra"], ensure_ascii=False)}

    status = "seen"
    if row is None:
        status = "new"
        data = {**data, "first_seen": data.get("first_seen") or ts, "last_seen": ts}
        cols = [c for c in LISTING_COLUMNS if c in data]
        conn.execute(
            f"INSERT INTO listings({','.join(cols)}) VALUES({','.join('?' * len(cols))})",
            [data[c] for c in cols],
        )
    else:
        changed = (
            data.get("price_value") is not None
            and (row["price_value"] != data.get("price_value") or row["price_currency"] != data.get("price_currency"))
        )
        if changed:
            status = "price_change"
        data = {**data, "last_seen": ts, "active": 1}
        data.pop("first_seen", None)
        cols = [c for c in LISTING_COLUMNS if c in data and c != "id" and data[c] is not None]
        conn.execute(
            f"UPDATE listings SET {','.join(f'{c}=?' for c in cols)} WHERE id=?",
            [data[c] for c in cols] + [data["id"]],
        )
        # volvió a aparecer en el portal: deja de estar dado de baja
        conn.execute("UPDATE listings SET inactive_at=NULL, inactive_reason=NULL "
                     "WHERE id=? AND inactive_at IS NOT NULL", (data["id"],))
        conn.execute("UPDATE listings SET ausencias=0 WHERE id=? AND ausencias>0", (data["id"],))

    if data.get("price_value") is not None and status in ("new", "price_change"):
        conn.execute(
            "INSERT OR IGNORE INTO price_history(listing_id, seen_at, price_value, price_currency) VALUES(?,?,?,?)",
            (data["id"], ts, data["price_value"], data.get("price_currency")),
        )
    return status


def update_listing_fields(conn: sqlite3.Connection, listing_id: str, fields: dict[str, Any]) -> None:
    fields = {k: v for k, v in fields.items() if k in LISTING_COLUMNS and k != "id" and v is not None}
    if not fields:
        return
    if isinstance(fields.get("extra"), (dict, list)):
        fields["extra"] = json.dumps(fields["extra"], ensure_ascii=False)
    conn.execute(
        f"UPDATE listings SET {','.join(f'{k}=?' for k in fields)} WHERE id=?",
        list(fields.values()) + [listing_id],
    )


def fetch_listings(include_demo: bool = True) -> list[dict[str, Any]]:
    with session() as conn:
        q = "SELECT * FROM listings WHERE active=1"
        if not include_demo:
            q += " AND is_demo=0"
        rows = conn.execute(q).fetchall()
    return [dict(r) for r in rows]


def fetch_price_history(ids: Iterable[str] | None = None) -> dict[str, list[tuple[str, float, str]]]:
    with session() as conn:
        rows = conn.execute(
            "SELECT listing_id, seen_at, price_value, price_currency FROM price_history ORDER BY seen_at"
        ).fetchall()
    wanted = set(ids) if ids is not None else None
    out: dict[str, list[tuple[str, float, str]]] = {}
    for r in rows:
        if wanted is not None and r["listing_id"] not in wanted:
            continue
        out.setdefault(r["listing_id"], []).append((r["seen_at"], r["price_value"], r["price_currency"]))
    return out


def count_listings() -> dict[str, int]:
    with session() as conn:
        real = conn.execute("SELECT COUNT(*) FROM listings WHERE is_demo=0 AND active=1").fetchone()[0]
        demo = conn.execute("SELECT COUNT(*) FROM listings WHERE is_demo=1 AND active=1").fetchone()[0]
        geo = conn.execute(
            "SELECT COUNT(*) FROM listings WHERE active=1 AND lat IS NOT NULL AND is_demo=0"
        ).fetchone()[0]
    return {"real": real, "demo": demo, "real_geolocalizados": geo}


def delete_demo() -> int:
    with session() as conn:
        n = conn.execute("DELETE FROM listings WHERE is_demo=1").rowcount
        conn.execute("DELETE FROM price_history WHERE listing_id LIKE 'demo:%'")
    return n


# ---------------------------------------------------------------- scrape runs
def start_run(params: dict[str, Any], started_at: str | None = None) -> int:
    with session() as conn:
        cur = conn.execute(
            "INSERT INTO scrape_runs(started_at, status, params) VALUES(?, 'running', ?)",
            (started_at or now_iso(), json.dumps(params, ensure_ascii=False)),
        )
        return int(cur.lastrowid)


def finish_run(run_id: int, status: str, stats: dict[str, Any]) -> None:
    with session() as conn:
        conn.execute(
            "UPDATE scrape_runs SET finished_at=?, status=?, stats=? WHERE id=?",
            (now_iso(), status, json.dumps(stats, ensure_ascii=False), run_id),
        )


def last_runs(n: int = 10) -> list[dict[str, Any]]:
    with session() as conn:
        rows = conn.execute("SELECT * FROM scrape_runs ORDER BY id DESC LIMIT ?", (n,)).fetchall()
    out = []
    for r in rows:
        d = dict(r)
        for k in ("params", "stats"):
            try:
                d[k] = json.loads(d[k]) if d[k] else None
            except ValueError:
                pass
        out.append(d)
    return out


# ---------------------------------------------------------------- cobertura
def get_combo(source: str, comuna: str, operation: str, ptype: str, segment: str) -> dict[str, Any] | None:
    with session() as conn:
        r = conn.execute(
            "SELECT * FROM scrape_combos WHERE source=? AND comuna=? AND operation=? AND ptype=? AND segment=?",
            (source, comuna, operation, ptype, segment)).fetchone()
    return dict(r) if r else None


def save_combo(conn: sqlite3.Connection, source: str, comuna: str, operation: str, ptype: str, segment: str,
               pages: int, avisos: int, nuevos: int, total_portal: int | None, status: str = "ok") -> None:
    conn.execute(
        "INSERT INTO scrape_combos(source, comuna, operation, ptype, segment, last_at, pages, avisos, nuevos, total_portal, status) "
        "VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(source, comuna, operation, ptype, segment) DO UPDATE SET "
        "last_at=excluded.last_at, pages=excluded.pages, avisos=excluded.avisos, nuevos=excluded.nuevos, status=excluded.status, "
        "total_portal=COALESCE(excluded.total_portal, scrape_combos.total_portal)",
        (source, comuna, operation, ptype, segment, now_iso(), pages, avisos, nuevos, total_portal, status))


def known_ids(ids: list[str]) -> set[str]:
    """Cuáles de estos avisos ya están en la base (activos o no)."""
    out: set[str] = set()
    with session() as conn:
        for i in range(0, len(ids), 500):
            chunk = ids[i:i + 500]
            out |= {r[0] for r in conn.execute(
                f"SELECT id FROM listings WHERE id IN ({','.join('?' * len(chunk))})", chunk)}
    return out


def busquedas_con_movimiento(source: str, desde: str, minimo: int = 2) -> set[tuple[str, str, str]]:
    """(comuna, operación, tipo) de esta fuente con al menos `minimo` avisos nuevos (sin proyectos)
    desde `desde`. Las que no están son "quietas": la diaria las revisa cada pocos días."""
    with session() as conn:
        return {(r[0], r[1], r[2]) for r in conn.execute(
            "SELECT comuna, operation, ptype FROM listings WHERE source=? AND is_demo=0 AND is_project=0 "
            "AND first_seen>=? GROUP BY comuna, operation, ptype HAVING COUNT(*)>=?", (source, desde, minimo))}


def registrar_ausencias(conn: sqlite3.Connection, source: str, comuna: str, operation: str, ptype: str,
                        project: bool, vistos: list[str], max_frac: float = 0.5) -> list[str] | None:
    """Tras leer un listado ENTERO: los avisos activos de esa búsqueda que no aparecieron suman una
    ausencia; a la segunda seguida se dan de baja. Devuelve los dados de baja, o None si faltan
    demasiados (más de `max_frac`): eso huele a cambio del portal y no se toca nada."""
    rows = conn.execute(
        "SELECT id, COALESCE(ausencias, 0) a FROM listings WHERE active=1 AND is_demo=0 AND source=? AND comuna=? "
        "AND operation=? AND ptype=? AND is_project=?",
        (source, comuna, operation, ptype, int(project))).fetchall()
    visto = set(vistos)
    faltan = [r for r in rows if r["id"] not in visto]
    if len(faltan) > 5 and len(faltan) > max_frac * len(rows):
        return None
    return sumar_ausencias(conn, faltan)


def sumar_ausencias(conn: sqlite3.Connection, faltan: list[sqlite3.Row]) -> list[str]:
    """Una ausencia más a cada aviso (filas con `id` y `a`, las que lleva); a la segunda, baja. Devuelve las bajas."""
    bajas = []
    for r in faltan:
        if r["a"] + 1 >= 2:
            mark_inactive(conn, r["id"], "no aparece en el listado completo del portal")
            conn.execute("UPDATE listings SET ausencias=0 WHERE id=?", (r["id"],))
            bajas.append(r["id"])
        else:
            conn.execute("UPDATE listings SET ausencias=? WHERE id=?", (r["a"] + 1, r["id"]))
    return bajas


def save_log(conn: sqlite3.Connection, run_id: int | None, source: str, comuna: str, operation: str, ptype: str,
             segment: str, paginas: int, avisos: int, nuevos: int, por_pagina: list[int],
             total_portal: int | None, segundos: float, fin: str) -> None:
    conn.execute("INSERT INTO scrape_log(run_id, at, source, comuna, operation, ptype, segment, paginas, avisos, "
                 "nuevos, por_pagina, total_portal, segundos, fin) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                 (run_id, now_iso(), source, comuna, operation, ptype, segment, paginas, avisos, nuevos,
                  json.dumps(por_pagina), total_portal, round(segundos, 1), fin))


def prune_log(days: int = 90) -> None:
    with session() as conn:
        conn.execute("DELETE FROM scrape_log WHERE at < ?",
                     ((datetime.now(timezone.utc) - timedelta(days=days)).isoformat(),))


def all_combos() -> list[dict[str, Any]]:
    with session() as conn:
        return [dict(r) for r in conn.execute("SELECT * FROM scrape_combos")]


def listing_coverage() -> list[dict[str, Any]]:
    """Resumen de avisos activos por fuente × comuna × operación × tipo × proyecto (incluye
    lo scrapeado antes de que existiera la tabla scrape_combos)."""
    with session() as conn:
        rows = conn.execute(
            "SELECT source, comuna, operation, ptype, is_project, COUNT(*) n, "
            "SUM(lat IS NOT NULL) geo, MAX(last_seen) last_seen FROM listings "
            "WHERE active=1 AND is_demo=0 GROUP BY source, comuna, operation, ptype, is_project").fetchall()
    return [dict(r) for r in rows]


def geocode_get(query: str) -> tuple[float | None, float | None, str | None] | None:
    with session() as conn:
        r = conn.execute("SELECT lat, lng, prec FROM geocode_cache WHERE query=?", (query,)).fetchone()
    return (r["lat"], r["lng"], r["prec"]) if r else None


def geocode_put(query: str, lat: float | None, lng: float | None, prec: str | None) -> None:
    with session() as conn:
        conn.execute("INSERT OR REPLACE INTO geocode_cache(query, lat, lng, prec, at) VALUES(?,?,?,?,?)",
                     (query, lat, lng, prec, now_iso()))


# ---------------------------------------------------------------- vigencia de los avisos
def mark_inactive(conn: sqlite3.Connection, listing_id: str, reason: str) -> None:
    ts = now_iso()
    conn.execute("UPDATE listings SET active=0, inactive_at=?, inactive_reason=?, checked_at=? WHERE id=?",
                 (ts, reason, ts, listing_id))


def mark_checked(conn: sqlite3.Connection, listing_id: str) -> None:
    conn.execute("UPDATE listings SET checked_at=? WHERE id=?", (now_iso(), listing_id))


def pending_details(source: str, comuna: str, operation: str, ptype: str, project: bool) -> list[dict[str, Any]]:
    """Avisos que quedaron sin ubicación porque nunca se alcanzó a bajar su ficha."""
    with session() as conn:
        return [dict(r) for r in conn.execute(
            "SELECT * FROM listings WHERE active=1 AND is_demo=0 AND lat IS NULL AND detail_fetched_at IS NULL "
            "AND source=? AND comuna=? AND operation=? AND ptype=? AND is_project=?",
            (source, comuna, operation, ptype, int(project)))]


def backlog(source: str, comunas: list[str], operaciones: list[str], tipos: list[str], limit: int) -> list[dict[str, Any]]:
    """Avisos sin ubicación cuya ficha nunca se bajó, de cualquier corrida anterior (ventas primero)."""
    def marks(x: list[str]) -> str:
        return ",".join("?" * len(x))
    with session() as conn:
        return [dict(r) for r in conn.execute(
            "SELECT * FROM listings WHERE active=1 AND is_demo=0 AND lat IS NULL AND detail_fetched_at IS NULL "
            f"AND source=? AND comuna IN ({marks(comunas)}) AND operation IN ({marks(operaciones)}) "
            f"AND ptype IN ({marks(tipos)}) ORDER BY operation='venta' DESC, last_seen DESC LIMIT ?",
            (source, *comunas, *operaciones, *tipos, limit))]


def to_verify(source: str, limit: int, older_than: str, priority: set[str],
              comunas: list[str] | None = None) -> list[dict[str, Any]]:
    """Avisos cuya vigencia conviene comprobar: no confirmados (ni en un listado ni por su ficha)
    desde `older_than`. Primero los de `priority` (oportunidades), luego los sin ubicación y
    después los que llevan más tiempo sin confirmarse."""
    with session() as conn:
        rows = [dict(r) for r in conn.execute(
            "SELECT * FROM listings WHERE active=1 AND is_demo=0 AND source=? AND url IS NOT NULL "
            "AND MAX(last_seen, COALESCE(checked_at, '')) < ?", (source, older_than))]
    if comunas is not None:
        wanted = set(comunas)
        rows = [r for r in rows if r["comuna"] in wanted]
    rows.sort(key=lambda r: (r["id"] not in priority,
                             not (r["lat"] is None and r["detail_fetched_at"] is None),
                             max(r["last_seen"] or "", r["checked_at"] or "")))
    return rows[:limit]


def inactive_among(ids: list[str]) -> list[dict[str, Any]]:
    out: list[dict[str, Any]] = []
    with session() as conn:
        for i in range(0, len(ids), 500):
            chunk = ids[i:i + 500]
            out += [dict(r) for r in conn.execute(
                f"SELECT id, title, comuna, inactive_at, inactive_reason FROM listings "
                f"WHERE active=0 AND id IN ({','.join('?' * len(chunk))})", chunk)]
    return out


def vigencia() -> dict[str, Any]:
    with session() as conn:
        r = conn.execute("SELECT SUM(active=0), MAX(inactive_at), SUM(active=1 AND lat IS NULL AND "
                         "detail_fetched_at IS NULL AND source='portalinmobiliario'), SUM(active=1 AND lat IS NULL AND "
                         "detail_fetched_at IS NULL AND source='chilepropiedades') FROM listings WHERE is_demo=0").fetchone()
    return {"bajas": r[0] or 0, "ultima_baja": r[1], "sin_ficha": r[2] or 0, "sin_ficha_cp": r[3] or 0}


# ---------------------------------------------------------------- una sola corrida a la vez
LOCK_MINUTES = 5


def save_price_stats(day: str, rows: list[tuple]) -> None:
    with session() as conn:
        conn.executemany("INSERT OR REPLACE INTO price_stats VALUES (?,?,?,?,?,?,?)", [(day, *r) for r in rows])


def price_stats() -> dict[str, list[list[Any]]]:
    """{"comuna|operación|tipo": [[día, avisos, UF/m², precio UF], …]}"""
    out: dict[str, list[list[Any]]] = {}
    with session() as conn:
        for r in conn.execute("SELECT * FROM price_stats ORDER BY day"):
            out.setdefault(f"{r[1]}|{r[2]}|{r[3]}", []).append([r[0], r[4], round(r[5], 3), round(r[6], 1)])
    return out


def acquire_lock(owner: str) -> bool:
    """Evita que dos procesos (la app y una tarea de Windows, o dos ventanas) scrapeen a la vez.
    El dueño renueva el candado mientras corre; si se cae, vence solo."""
    conn = connect()
    try:
        conn.execute("BEGIN IMMEDIATE")
        row = conn.execute("SELECT value FROM meta WHERE key='scrape_lock'").fetchone()
        cur = json.loads(row["value"]) if row else None
        if cur and cur.get("owner") != owner:
            age = (datetime.now(timezone.utc) - datetime.fromisoformat(cur["at"])).total_seconds()
            if age < LOCK_MINUTES * 60:
                conn.rollback()
                return False
        conn.execute("INSERT OR REPLACE INTO meta(key, value) VALUES('scrape_lock', ?)",
                     (json.dumps({"owner": owner, "at": now_iso()}),))
        conn.commit()
        return True
    finally:
        conn.close()


def release_lock(owner: str) -> None:
    cur = get_meta("scrape_lock")
    if cur and cur.get("owner") == owner:
        with session() as conn:
            conn.execute("DELETE FROM meta WHERE key='scrape_lock'")


def lock_active() -> bool:
    cur = get_meta("scrape_lock")
    return bool(cur) and (datetime.now(timezone.utc) - datetime.fromisoformat(cur["at"])).total_seconds() < LOCK_MINUTES * 60
