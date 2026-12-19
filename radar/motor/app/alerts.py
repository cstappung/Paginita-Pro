"""Alertas: búsquedas guardadas que se revisan al terminar cada actualización.

Una alerta guarda los mismos filtros que usa la pantalla. Al crearla se anota lo que ya cumple
(no se avisa de eso) y después se avisa una sola vez por cada aviso nuevo y por cada rebaja.
`matches` replica `applyFilters` de web/js/filters.js: si cambia uno hay que cambiar el otro.
"""
from __future__ import annotations

import json
import logging
import math
import unicodedata
from datetime import datetime, timedelta, timezone
from typing import Any, Callable

from . import analysis, db

log = logging.getLogger(__name__)

DROP_MIN = 0.01          # rebaja mínima que se avisa
NEW_DAYS = 10            # un aviso que recién cumple después de estos días ya no es "nuevo"
MAX_EVENTS = 200         # por alerta y por actualización (los de mejor puntaje)
KEEP_EVENTS = 2000
BROAD = 1500             # más coincidencias que esto: alerta demasiado amplia

DEFAULTS: dict[str, Any] = {
    "op": "venta", "tipos": None, "fuentes": None, "estado": ["usado", "proyecto"], "comunas": None,
    "price": [None, None], "ufm2": [None, None], "area": [None, None], "dorms": [], "baths": [],
    "parking": False, "storage": False, "ageMax": 60, "loc": "", "metroMax": 0, "pub": 0, "discMax": 0,
    "yieldMin": 0, "scoreMin": 0, "onlyOpp": False, "onlyDrop": False, "hideOutliers": True,
    "zone": None, "q": "",
    "segMin": 0, "riskMax": 3, "onlyPaid": False, "futMetro": False,
}


# ====================================================================== filtros
def clean_filters(f: dict[str, Any]) -> dict[str, Any]:
    """Solo lo que tiene sentido vigilar ("solo nuevos" y "solo favoritos" no se guardan)."""
    return {k: f.get(k, v) for k, v in DEFAULTS.items()}


def norm(s: Any) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", str(s or "")) if not unicodedata.combining(c)).lower()


def hex_key(lat: float, lng: float, width: float) -> str:
    """Igual que hexKey de web/js/hex.js."""
    def rnd(v: float) -> int:
        return math.floor(v + 0.5)
    sq3 = math.sqrt(3)
    s = width / sq3
    x = (lng + 70.65) * math.cos(math.radians(-33.45)) * 111320
    y = (lat + 33.45) * 110540
    xq, zq = ((sq3 / 3) * x - y / 3) / s, (2 / 3) * y / s
    yq = -xq - zq
    rx, ry, rz = rnd(xq), rnd(yq), rnd(zq)
    dx, dy, dz = abs(rx - xq), abs(ry - yq), abs(rz - zq)
    if dx > dy and dx > dz:
        rx = -ry - rz
    elif dy <= dz:
        rz = -rx - ry
    return f"{rx},{rz}"


def matcher(filters: dict[str, Any], uf: float) -> Callable[[dict[str, Any]], bool]:
    f = clean_filters(filters)
    venta = f["op"] == "venta"
    sets = {k: (set(f[k]) if f[k] is not None else None) for k in ("tipos", "fuentes", "comunas")}
    words = norm(f["q"]).split()
    zone = (set(f["zone"]["keys"]), float(f["zone"]["size"])) if f["zone"] else None

    def in_range(v: float | None, r: list[Any]) -> bool:
        lo, hi = r
        return (lo in (None, "") or (v is not None and v >= float(lo))) and \
               (hi in (None, "") or (v is not None and v <= float(hi)))

    def rooms(v: float | None, wanted: list[int], top: int) -> bool:
        return not wanted or (v is not None and any(v >= top if w == top else v == w for w in wanted))

    def at_least(v: float | None, m: float) -> bool:
        return v is not None and v >= m

    def ok(l: dict[str, Any]) -> bool:
        if l["op"] != f["op"]:
            return False
        if sets["tipos"] is not None and l["pt"] not in sets["tipos"]:
            return False
        if sets["fuentes"] is not None and not sets["fuentes"] & {l["src"], *(a["src"] for a in l.get("also") or [])}:
            return False
        if ("proyecto" if l["proj"] else "usado") not in f["estado"]:
            return False
        if sets["comunas"] is not None and l["comuna"] not in sets["comunas"]:
            return False
        ppm = l["uf_m2"] if venta or l["uf_m2"] is None else l["uf_m2"] * uf
        if not (in_range(l["price_uf"] if venta else l["price_clp"], f["price"]) and in_range(ppm, f["ufm2"])
                and in_range(l["area"], f["area"])):
            return False
        if not rooms(l["dorms"], f["dorms"], 4) or not rooms(l["baths"], f["baths"], 3):
            return False
        if (f["parking"] and not at_least(l["parking"], 1)) or (f["storage"] and not at_least(l["storage"], 1)):
            return False
        if f["ageMax"] < 60 and not (l["age"] is not None and l["age"] <= f["ageMax"]):
            return False
        if f["loc"] and (f["loc"] == "exacta") != l["exact"]:
            return False
        if f["metroMax"] > 0 and not (l["metro_m"] is not None and l["metro_m"] <= f["metroMax"]):
            return False
        # seguridad y riesgos: los que no se pueden evaluar (sin ubicación exacta) no se ocultan
        if f["segMin"] > 0 and l["seg"] is not None and l["seg"] < f["segMin"]:
            return False
        if f["riskMax"] < 3 and l["risk"] is not None and l["risk"] > f["riskMax"]:
            return False
        if f["onlyPaid"] and venta and not (l["paid"] is not None and l["paid"] <= 0):
            return False
        if f["futMetro"] and not (l["fmetro_m"] is not None and l["fmetro_m"] <= 800):
            return False
        if f["pub"] > 0 and not (l["dom"] is not None and l["dom"] <= f["pub"]):
            return False
        if f["pub"] < 0 and not at_least(l["dom"], -f["pub"]):
            return False
        if f["discMax"] < 0 and not (l["disc"] is not None and l["disc"] * 100 <= f["discMax"]):
            return False
        if f["yieldMin"] > 0 and venta and not (l["gy"] is not None and l["gy"] * 100 >= f["yieldMin"]):
            return False
        if f["scoreMin"] > 0 and not at_least(l["score"], f["scoreMin"]):
            return False
        if f["onlyOpp"] and l["label"] != "oportunidad":
            return False
        if f["onlyDrop"] and not (l["drop"] is not None and l["drop"] < -0.005):
            return False
        if f["hideOutliers"] and (not l["valid"] or l["outlier"] or l["label"] == "revisar"):
            return False
        if words:
            hay = norm(" ".join(str(l[k] or "") for k in ("title", "addr", "barrio", "comuna", "seller")))
            if not all(w in hay for w in words):
                return False
        if zone and (l["lat"] is None or hex_key(l["lat"], l["lng"], zone[1]) not in zone[0]):
            return False
        return True
    return ok


# ====================================================================== precios y republicaciones
def _price(l: dict[str, Any]) -> tuple[float, str]:
    """Precio en la moneda publicada: así la variación diaria de la UF no parece una rebaja."""
    return (l["price_uf"], "UF") if l["cur"] == "UF" else (l["price_clp"], "CLP")


def _dropped(old: float | None, old_cur: str | None, new: float, cur: str, uf: float) -> bool:
    if not old:
        return False
    if old_cur != cur:       # cambió de moneda: se compara en UF y con más holgura
        a, b = (old if old_cur == "UF" else old / uf), (new if cur == "UF" else new / uf)
        return b < a * (1 - 2 * DROP_MIN)
    return new < old * (1 - DROP_MIN)


def _sig(l: dict[str, Any]) -> str | None:
    """Huella para reconocer el mismo inmueble republicado con otro código."""
    if l["lat"] is None or not l["area"]:
        return None
    return f"{l['op']}|{l['pt']}|{l['lat']:.4f}|{l['lng']:.4f}|{l['area']:.0f}|{l['dorms']}"


def _snapshot(l: dict[str, Any]) -> dict[str, Any]:
    return {k: l.get(k) for k in ("title", "comuna", "barrio", "url", "img", "op", "area", "dorms", "baths",
                                  "disc", "gy", "score", "label", "src", "price_uf", "price_clp")}


# ====================================================================== guardar y leer
def _row(r: Any) -> dict[str, Any]:
    d = dict(r)
    d["filters"] = json.loads(d["filters"])
    for k in ("news", "drops", "others"):
        d[k] = bool(d[k])
    return d


def _all() -> list[dict[str, Any]]:
    with db.session() as conn:
        return [_row(r) for r in conn.execute("SELECT * FROM alerts ORDER BY id")]


def create(name: str, filters: dict[str, Any], news: bool = True, drops: bool = True, others: bool = False) -> dict[str, Any]:
    """Guarda la búsqueda y anota lo que cumple hoy, para avisar solo de lo que cambie."""
    filters = clean_filters(filters)
    data = analysis.get_analysis("real")
    ok = matcher(filters, data["uf"]["valor"])
    found = [l for l in data["listings"] if ok(l)]
    ts = db.now_iso()
    with db.session() as conn:
        aid = conn.execute("INSERT INTO alerts(name, filters, news, drops, others, created_at, checked_at) VALUES(?,?,?,?,?,?,?)",
                           (name.strip()[:80] or "Alerta", json.dumps(filters, ensure_ascii=False),
                            int(news), int(drops), int(others), ts, ts)).lastrowid
        for l in found:
            _remember(conn, aid, l)
    return {"id": aid, "matches": len(found), "broad": len(found) > BROAD}


def update(alert_id: int, **fields: Any) -> bool:
    fields = {k: v for k, v in fields.items() if k in ("name", "news", "drops", "others") and v is not None}
    if not fields:
        return True
    with db.session() as conn:
        return conn.execute(f"UPDATE alerts SET {','.join(f'{k}=?' for k in fields)} WHERE id=?",
                            [*fields.values(), alert_id]).rowcount > 0


def delete(alert_id: int) -> bool:
    with db.session() as conn:
        conn.execute("DELETE FROM alert_seen WHERE alert_id=?", (alert_id,))
        conn.execute("DELETE FROM alert_events WHERE alert_id=?", (alert_id,))
        return conn.execute("DELETE FROM alerts WHERE id=?", (alert_id,)).rowcount > 0


def mark_read(ids: list[int] | None = None) -> None:
    with db.session() as conn:
        if ids is None:
            conn.execute("UPDATE alert_events SET read=1 WHERE read=0")
        else:
            conn.executemany("UPDATE alert_events SET read=1 WHERE id=?", [(i,) for i in ids])


def status() -> dict[str, Any]:
    with db.session() as conn:
        r = conn.execute("SELECT COALESCE(SUM(read=0), 0), COALESCE(MAX(id), 0) FROM alert_events").fetchone()
    return {"unread": r[0], "last_id": r[1]}


def summary(limit: int = 300) -> dict[str, Any]:
    with db.session() as conn:
        ev = [dict(r) for r in conn.execute("SELECT * FROM alert_events ORDER BY read, id DESC LIMIT ?", (limit,))]
    for e in ev:
        e["data"], e["read"] = json.loads(e["data"]), bool(e["read"])
    return {"alerts": _all(), "events": ev, **status()}


# ====================================================================== favoritos (compartidos entre navegadores)
def sync_favs(add: list[str], remove: list[str]) -> list[str]:
    ts = db.now_iso()
    with db.session() as conn:
        for i in remove:
            conn.execute("DELETE FROM favorites WHERE listing_id=?", (i,))
        for i in add:
            conn.execute("INSERT OR IGNORE INTO favorites(listing_id, added_at, price, cur) "
                         "SELECT id, ?, price_value, price_currency FROM listings WHERE id=?", (ts, i))
        return [r[0] for r in conn.execute("SELECT listing_id FROM favorites ORDER BY added_at, rowid")]


# ====================================================================== revisión tras cada actualización
def _remember(conn: Any, aid: int, l: dict[str, Any]) -> None:
    sig = _sig(l)
    rows = [(l["id"], *_price(l))] + [(a["id"], *_price(a)) for a in l.get("also") or []]
    for lid, price, cur in rows:
        conn.execute("INSERT INTO alert_seen(alert_id, listing_id, price, cur, sig) VALUES(?,?,?,?,?) "
                     "ON CONFLICT(alert_id, listing_id) DO UPDATE SET price=excluded.price, cur=excluded.cur, sig=excluded.sig",
                     (aid, lid, price, cur, sig))


def _event(conn: Any, aid: int, kind: str, l: dict[str, Any], prev: float | None, prev_cur: str | None) -> None:
    price, cur = _price(l)
    conn.execute("INSERT INTO alert_events(alert_id, at, kind, listing_id, price, cur, prev, prev_cur, data) "
                 "VALUES(?,?,?,?,?,?,?,?,?)",
                 (aid, db.now_iso(), kind, l["id"], price, cur, prev, prev_cur, json.dumps(_snapshot(l), ensure_ascii=False)))


def _check(conn: Any, alert: dict[str, Any], data: dict[str, Any]) -> int:
    uf, recs, aid = data["uf"]["valor"], data["_recs"], alert["id"]
    seen: dict[str, tuple[float | None, str | None]] = {}
    sigs: dict[str, float] = {}
    for r in conn.execute("SELECT listing_id, price, cur, sig FROM alert_seen WHERE alert_id=?", (aid,)):
        seen[r["listing_id"]] = (r["price"], r["cur"])
        if r["sig"] and r["price"]:
            p = r["price"] if r["cur"] == "UF" else r["price"] / uf
            sigs[r["sig"]] = min(p, sigs.get(r["sig"], p))
    fresh = max(alert["created_at"], (datetime.now(timezone.utc) - timedelta(days=NEW_DAYS)).isoformat())
    ok = matcher(alert["filters"], uf)
    events: list[tuple[str, dict[str, Any], float | None, str | None]] = []
    for l in sorted((l for l in data["listings"] if ok(l)), key=lambda l: l["price_uf"]):
        price, cur = _price(l)
        sig = _sig(l)
        ids = [l["id"], *(a["id"] for a in l.get("also") or [])]
        known = next((seen[i] for i in ids if i in seen), None)
        if known is not None:
            own = seen.get(l["id"], known)
            if _dropped(*own, price, cur, uf):
                if alert["drops"]:
                    events.append(("rebaja", l, *own))
                _remember(conn, aid, l)
            elif any(i not in seen for i in ids):     # apareció también en otro portal
                for a in [l, *(l.get("also") or [])]:
                    if a["id"] not in seen:
                        conn.execute("INSERT INTO alert_seen VALUES(?,?,?,?,?)", (aid, a["id"], *_price(a), sig))
            continue
        _remember(conn, aid, l)
        twin = sigs.get(sig) if sig else None
        if sig:
            sigs[sig] = min(l["price_uf"], twin or l["price_uf"])
        if twin is not None and l["price_uf"] >= twin * (1 - DROP_MIN):
            continue                                   # el mismo inmueble, republicado
        rec = recs[l["id"]]
        prev = rec.get("_prev")                        # (cuándo cambió, precio anterior, moneda)
        if rec["_fs"] >= fresh:
            if alert["news"]:
                events.append(("nuevo", l, None, None))
        elif prev and prev[0] >= alert["checked_at"] and _dropped(prev[1], prev[2], price, cur, uf):
            if alert["drops"]:
                events.append(("rebaja", l, prev[1], prev[2]))
        elif alert["others"]:
            events.append(("cumple", l, None, None))
    events.sort(key=lambda e: e[1]["score"] or 0)      # el mejor queda último = primero en pantalla
    for e in events[-MAX_EVENTS:]:
        _event(conn, aid, *e)
    conn.execute("UPDATE alerts SET checked_at=? WHERE id=?", (db.now_iso(), aid))
    return min(len(events), MAX_EVENTS)


def _check_favs(conn: Any, data: dict[str, Any]) -> int:
    uf, n = data["uf"]["valor"], 0
    by_id = {l["id"]: l for l in data["listings"]}
    rows = conn.execute("SELECT f.listing_id, f.price, f.cur, l.price_value, l.price_currency, l.title, l.comuna, l.barrio, l.url, "
                        "l.image, l.operation, l.area_util, l.area_total, l.dorms, l.baths, l.source "
                        "FROM favorites f JOIN listings l ON l.id=f.listing_id WHERE l.active=1").fetchall()
    for r in rows:
        price, cur = r["price_value"], "UF" if (r["price_currency"] or "").upper() == "UF" else "CLP"
        if not price or not _dropped(r["price"], "UF" if (r["cur"] or "").upper() == "UF" else "CLP", price, cur, uf):
            continue
        l = by_id.get(r["listing_id"]) or {
            "title": r["title"], "comuna": r["comuna"], "barrio": r["barrio"], "url": r["url"], "img": r["image"],
            "op": r["operation"], "area": r["area_util"] or r["area_total"], "dorms": r["dorms"], "baths": r["baths"], "src": r["source"]}
        uf_price = price if cur == "UF" else price / uf
        _event(conn, 0, "rebaja", {**l, "id": r["listing_id"], "cur": cur, "price_uf": uf_price, "price_clp": uf_price * uf},
               r["price"], r["cur"])
        conn.execute("UPDATE favorites SET price=?, cur=? WHERE listing_id=?", (price, cur, r["listing_id"]))
        n += 1
    return n


def evaluate() -> int:
    """Revisa todas las alertas y los favoritos. Devuelve cuántas novedades hubo."""
    alerts = _all()
    with db.session() as conn:
        favs = conn.execute("SELECT COUNT(*) FROM favorites").fetchone()[0]
    if not alerts and not favs:
        return 0
    data = analysis.get_analysis("real")
    n = 0
    for a in [*alerts, None]:
        try:
            with db.session() as conn:
                n += _check(conn, a, data) if a else _check_favs(conn, data)
        except Exception:              # una alerta con problemas no debe callar a las demás
            log.exception("No se pudo revisar la alerta %s", a["name"] if a else "de favoritos")
    with db.session() as conn:
        conn.execute("DELETE FROM alert_events WHERE id <= (SELECT MAX(id) FROM alert_events) - ?", (KEEP_EVENTS,))
    return n
