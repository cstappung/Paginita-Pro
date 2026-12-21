"""Motor de análisis de inversión.

Para cada aviso calcula:
  * UF/m² (precio normalizado a UF con la UF del día)
  * Valor justo (fair value) con un modelo hedónico ridge sobre log(UF/m²) por segmento
    (operación × tipo), con efectos fijos por comuna y atributos (m², dormitorios, baños,
    estacionamientos, bodegas, antigüedad, piso, amenidades, amoblado), más un ajuste
    espacial: promedio ponderado (kernel gaussiano) de los residuos de los vecinos.
  * Descuento vs valor justo, z-score robusto y nº de comparables cercanos (confianza)
  * Arriendo estimado y rentabilidad bruta (para ventas), usando el modelo de arriendos
  * Rebajas de precio (historial entre scrapes) y días publicados
  * Puntaje de oportunidad 0-100 y etiqueta
"""
from __future__ import annotations

import json
import logging
import math
import re
import threading
from datetime import date, datetime, timedelta
from typing import Any

import numpy as np
from scipy.spatial import cKDTree

from . import db, entorno, pois
from .config import LIMITES
from .uf import get_uf

log = logging.getLogger(__name__)

_cache: dict[str, Any] = {}
_lock = threading.Lock()

AMENIDADES = {
    "Piscina", "Gimnasio", "Quincho", "Conserjería", "Ascensor", "Estacionamiento de visitas",
    "Con área verde", "Sala de eventos", "Salón de fiestas", "Lavandería", "Cancha de tenis",
    "Jacuzzi", "Sauna", "Parque infantil", "Área de juegos infantiles", "Cowork", "Bicicletero",
    "Seguridad", "Portón eléctrico", "Calefacción", "Aire acondicionado", "Terraza", "Balcón",
}

SPATIAL_SIGMA_M = 550.0      # ancho del kernel espacial
SPATIAL_RADIUS_M = 1500.0    # radio máximo de vecinos
SPATIAL_K = 20               # vecinos máximos
STALE_CONFIRM_DAYS = 21      # sin confirmarse en el portal por más días: "sin confirmar"
COMPS_RADIUS_M = 1000.0      # radio para contar comparables (confianza)


# ====================================================================== caché
def invalidate() -> None:
    with _lock:
        _cache.clear()


def _data_version(dataset: str) -> str:
    with db.session() as conn:
        r = conn.execute(
            "SELECT COUNT(*), MAX(last_seen), MAX(detail_fetched_at) || '|' || COALESCE(MAX(checked_at), ''), SUM(is_demo) FROM listings WHERE active=1"
        ).fetchone()
    return f"{dataset}|{r[0]}|{r[1]}|{r[2]}|{r[3]}|{date.today()}|{pois.version()}|{entorno.version()}"


def resolve_dataset(dataset: str | None) -> str:
    counts = db.count_listings()
    if dataset in ("real", "demo", "all"):
        return dataset
    return "real" if counts["real_geolocalizados"] >= 50 else "demo"


REFRESH_SECONDS = 20    # mientras hay scraping en curso, recalcular como máximo cada 20 s (el cálculo toma ~5 s)


def get_analysis(dataset: str | None = None) -> dict[str, Any]:
    ds = resolve_dataset(dataset)
    key = _data_version(ds)
    now = datetime.now()
    with _lock:
        entry = _cache.get(ds)
        if entry and (entry["key"] == key or (now - entry["at"]).total_seconds() < REFRESH_SECONDS):
            return entry["data"]
    data = compute(ds)
    with _lock:
        _cache[ds] = {"key": key, "data": data, "at": now}
    return data


# ====================================================================== helpers
def _ptype_group(pt: str) -> str:
    return pt if pt in ("departamento", "casa", "oficina") else "otro"


def _to_xy(lat: np.ndarray, lng: np.ndarray) -> np.ndarray:
    lat0, lng0 = -33.45, -70.65
    x = (lng - lng0) * math.cos(math.radians(lat0)) * 111_320.0
    y = (lat - lat0) * 110_540.0
    return np.column_stack([x, y])


def _days_between(d1: str | None, today: date) -> float | None:
    if not d1:
        return None
    try:
        return float((today - date.fromisoformat(d1[:10])).days)
    except ValueError:
        return None


def _nan(v: Any) -> float:
    return float("nan") if v is None else float(v)


def _clip01(x: float) -> float:
    return 0.0 if x != x else max(0.0, min(1.0, x))


def _round(v: Any, nd: int = 2) -> Any:
    if v is None:
        return None
    try:
        if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
            return None
        return round(float(v), nd)
    except (TypeError, ValueError):
        return None


# ====================================================================== normalización
def _normalize(rows: list[dict[str, Any]], uf: float, history: dict[str, list]) -> list[dict[str, Any]]:
    today = date.today()
    out = []
    for r in rows:
        cur = (r.get("price_currency") or "").upper()
        pv = r.get("price_value")
        if pv is None or pv <= 0:
            continue
        price_uf = pv if cur == "UF" else pv / uf
        area = r.get("area_util") or r.get("area_total")
        extra = r.get("extra")
        if isinstance(extra, str):
            try:
                extra = json.loads(extra)
            except ValueError:
                extra = {}
        extra = extra or {}
        ficha = extra.get("ficha") or {}
        amen = sum(1 for k, v in ficha.items() if k in AMENIDADES and v == "Sí")
        title = r.get("title") or ""
        amoblado = bool(re.search(r"amoblad|amueblad", title, re.I)) or ficha.get("Amoblado") == "Sí"

        # historial de precios → rebaja
        hist = history.get(r["id"], [])
        drop = None
        last_change = None
        prev = None
        if len(hist) >= 2:
            def to_uf(v: float, c: str) -> float:
                return v if (c or "").upper() == "UF" else v / uf
            vals = [to_uf(v, c) for _, v, c in hist]
            peak = max(vals[:-1])
            if peak > 0:
                drop = vals[-1] / peak - 1.0
            last_change = hist[-1][0][:10]
            prev = (hist[-1][0], hist[-2][1], "UF" if (hist[-2][2] or "").upper() == "UF" else "CLP")

        rec = {
            "id": r["id"], "src": r["source"], "url": r.get("url"), "title": title,
            "op": r["operation"], "pt": r["ptype"], "grp": _ptype_group(r["ptype"]),
            "proj": bool(r.get("is_project")), "comuna": r.get("comuna"), "barrio": r.get("barrio"),
            "addr": r.get("address"), "lat": r.get("lat"), "lng": r.get("lng"),
            "price_uf": price_uf, "price_clp": price_uf * uf, "cur": cur,
            "area": area, "area_total": r.get("area_total"), "terraza": r.get("area_terraza"),
            "dorms": r.get("dorms"), "baths": r.get("baths"), "parking": r.get("parking"),
            "storage": r.get("storage"), "age": r.get("age_years"), "gc": r.get("gastos_comunes_clp"),
            "floor": r.get("floor"), "orient": r.get("orientation"), "seller": r.get("seller"),
            "img": r.get("image"), "pub": r.get("published_est"),
            "dom": _days_between(r.get("published_est") or r.get("first_seen"), today),
            "first_seen": (r.get("first_seen") or "")[:10], "_fs": r.get("first_seen") or "", "last_seen": (r.get("last_seen") or "")[:10],
            "confirmed": max(r.get("last_seen") or "", r.get("checked_at") or "")[:10],
            "drop": drop, "last_change": last_change, "_prev": prev, "portal_disc": r.get("portal_discount_pct"),
            "amob": amoblado, "amen": amen, "demo": bool(r.get("is_demo")),
            "detail": bool(r.get("detail_fetched_at")),
            # ubicación aproximada: solo se supo la calle o el barrio (geocode.py, ubicar.py)
            "aprox": (extra.get("geo") or {}).get("precision") in ("calle", "barrio"),
            "ubic": "barrio" if (extra.get("geo") or {}).get("precision") == "barrio" else None,
        }
        # sin ubicación exacta no sirve de referencia de precios (pero sí puede ser una oportunidad)
        rec["exact"] = rec["lat"] is not None and not rec["aprox"]
        rec["stale"] = not rec["demo"] and (_days_between(rec["confirmed"], today) or 0) > STALE_CONFIRM_DAYS
        rec["uf_m2"] = price_uf / area if area else None
        # El portal muestra "0 años" cuando el dato no fue informado en propiedades usadas
        if rec["age"] == 0 and not rec["proj"]:
            rec["age"] = None

        valid = area is not None and LIMITES["area_min"] <= area <= LIMITES["area_max"]
        if valid:
            key = "venta" if rec["op"] == "venta" else "arriendo"
            lo, hi = LIMITES[f"uf_m2_{key}_min"], LIMITES[f"uf_m2_{key}_max"]
            valid = lo <= rec["uf_m2"] <= hi
        rec["valid"] = valid
        # avisos que probablemente no son la tipología declarada (edificios completos, etc.)
        if valid and rec["grp"] == "departamento" and (area > 350 or (rec["dorms"] or 0) > 6):
            rec["outlier"] = rec["suspect"] = True
        if valid and rec["grp"] == "casa" and area > 1500:
            rec["outlier"] = rec["suspect"] = True
        out.append(rec)
    return out


# ====================================================================== cercanía (POIs)
def _add_proximity(recs: list[dict[str, Any]]) -> None:
    """Distancia al metro y al mall más cercanos (si ya se descargaron los lugares de OSM)."""
    pois.ensure_loaded()
    geo = [r for r in recs if r["lat"] is not None]
    if not geo or not pois.version():
        return
    lats = np.array([r["lat"] for r in geo])
    lngs = np.array([r["lng"] for r in geo])
    for cat, key in (("metro", "metro"), ("mall", "mall"), ("parque", "parque")):
        d, names = pois.nearest(lats, lngs, cat)
        for r, dist, nm in zip(geo, d, names):
            if np.isfinite(dist):
                r[f"{key}_m"] = float(dist)
                r[f"{key}_n"] = nm


# ====================================================================== entorno (seguridad, riesgos, precio pagado)
def _add_entorno(recs: list[dict[str, Any]]) -> dict[str, Any]:
    """Solo con ubicación exacta: un punto aproximado daría una seguridad falsa. El precio pagado sí se
    calcula para todos, porque se compara con la comuna. Devuelve la brecha típica pedido/pagado por comuna."""
    geo = [r for r in recs if r["exact"]]
    if geo:
        lats, lngs = np.array([r["lat"] for r in geo]), np.array([r["lng"] for r in geo])
        s = entorno.safety(lats, lngs, [r["comuna"] or "" for r in geo])
        if s:
            for r, v in zip(geo, s["total"]):
                r["seg"] = int(round(float(v)))
        for r, h in zip(geo, entorno.hazards(lats, lngs) or ()):
            r["risk"] = h[0][1] if h else 0
            r["risks"] = " ".join(t for t, n, *_ in h if n >= 2)
        fm = entorno.future_metro(lats, lngs)
        if fm:
            for r, d, st in zip(geo, *fm):
                r["fmetro_m"], r["fmetro_n"] = float(d), " · ".join(
                    str(x) for x in (st["n"], st["lin"], st["anio"]) if x)
    gaps: dict[tuple[str, str], list[float]] = {}
    for r in recs:
        if r["op"] == "venta" and r["valid"]:
            ref = entorno.paid_ref(r["grp"], r["comuna"], r["proj"], r["age"], r["area"])
            if ref:
                r["paid_uf_m2"], r["paid"] = ref["med"], r["uf_m2"] / ref["med"] - 1.0
                if r["exact"] and not r.get("outlier"):
                    gaps.setdefault((r["grp"], r["comuna"]), []).append(r["paid"])
    return {f"{g}|{c}": {"brecha": round(float(np.median(v)), 4), "n": len(v)} for (g, c), v in gaps.items() if len(v) >= 15}


# ====================================================================== deduplicación
def _richness(r: dict[str, Any]) -> int:
    keys = ("age", "parking", "storage", "gc", "floor", "barrio", "pub")
    return sum(r.get(k) is not None for k in keys) + 2 * bool(r["detail"]) + (r["lat"] is not None) * 3


def _dedupe(recs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Fusiona el mismo inmueble publicado en distintos portales: misma operación y tipo,
    a ≤40 m, superficie ±4%, mismos dormitorios y precio ±4%. Se conserva el aviso con más
    información y se adjuntan los enlaces alternativos ("también en ...")."""
    geo = [r for r in recs if r["lat"] is not None and r["area"]]
    if len({r["src"] for r in geo}) < 2:
        return recs
    cell = 50.0
    xy = _to_xy(np.array([r["lat"] for r in geo]), np.array([r["lng"] for r in geo]))
    grid: dict[tuple[int, int], list[int]] = {}
    for i, (x, y) in enumerate(xy):
        grid.setdefault((int(x // cell), int(y // cell)), []).append(i)
    removed: set[str] = set()
    for i, r in enumerate(geo):
        if r["id"] in removed:
            continue
        cx, cy = int(xy[i][0] // cell), int(xy[i][1] // cell)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for j in grid.get((cx + dx, cy + dy), []):
                    if j <= i:
                        continue
                    o = geo[j]
                    if o["id"] in removed or o["src"] == r["src"] or o["op"] != r["op"] or o["grp"] != r["grp"]:
                        continue
                    if np.hypot(*(xy[i] - xy[j])) > 40:
                        continue
                    if abs(o["area"] / r["area"] - 1) > 0.04 or abs(o["price_uf"] / r["price_uf"] - 1) > 0.04:
                        continue
                    if r["dorms"] is not None and o["dorms"] is not None and r["dorms"] != o["dorms"]:
                        continue
                    keep, drop = (r, o) if _richness(r) >= _richness(o) else (o, r)
                    # completar campos faltantes del conservado con los del duplicado
                    for k in ("age", "parking", "storage", "gc", "floor", "barrio", "pub", "img"):
                        if keep.get(k) is None and drop.get(k) is not None:
                            keep[k] = drop[k]
                    keep.setdefault("also", []).append(
                        {"id": drop["id"], "src": drop["src"], "url": drop["url"], "cur": drop["cur"],
                         "price_uf": round(drop["price_uf"], 1), "price_clp": round(drop["price_clp"])})
                    keep["also"].extend(drop.get("also", []))
                    removed.add(drop["id"])
                    if drop is r:
                        break
                if r["id"] in removed:
                    break
            if r["id"] in removed:
                break
    return [r for r in recs if r["id"] not in removed]


# ====================================================================== modelo
class SegmentModel:
    """Ridge sobre log(UF/m²) + suavizado espacial de residuos."""

    NUM_FEATURES = ["log_area", "dorms", "baths", "parking", "storage", "age", "age2",
                    "floor", "amen", "amob", "metro"]

    def __init__(self, recs: list[dict[str, Any]], op: str, grp: str):
        self.op, self.grp = op, grp
        self.ok = False
        train = [r for r in recs if r["valid"] and r["exact"] and not r["proj"] and not r.get("outlier")]
        self.n = len(train)
        if self.n < 25:
            return
        self.comunas = sorted({r["comuna"] for r in train if r["comuna"]})
        self.cidx = {c: i for i, c in enumerate(self.comunas)}
        # imputación: medianas del segmento
        self.med = {}
        for f in ("dorms", "baths", "parking", "storage", "age", "floor", "metro_m"):
            vals = [r[f] for r in train if r.get(f) is not None]
            self.med[f] = float(np.median(vals)) if vals else 0.0
        self.mean_log_area = float(np.mean([math.log(r["area"]) for r in train]))

        X = self._design(train)
        y = np.array([math.log(r["uf_m2"]) for r in train])
        lam = np.full(X.shape[1], 2.0)
        lam[0] = 0.0                                     # intercepto sin penalizar
        lam[1:1 + len(self.comunas)] = 0.5               # efectos comuna: penalización suave
        A = X.T @ X + np.diag(lam)
        self.beta = np.linalg.solve(A, X.T @ y)
        pred = X @ self.beta
        resid = y - pred
        self.r2 = float(1 - resid.var() / y.var()) if y.var() > 0 else 0.0
        self.rmse = float(np.sqrt(np.mean(resid ** 2)))
        mad = float(np.median(np.abs(resid - np.median(resid))))
        self.sigma = max(1.4826 * mad, 0.04)

        # vecinos para suavizado espacial
        self.train_xy = _to_xy(np.array([r["lat"] for r in train]), np.array([r["lng"] for r in train]))
        self.train_resid = resid
        self.train_ids = [r["id"] for r in train]
        self.train_recs = train
        self.ok = True

    # --------------------------------------------------------------
    def _row_features(self, r: dict[str, Any]) -> list[float]:
        def g(f: str) -> float:
            v = r.get(f)
            return self.med[f] if v is None else float(v)
        age = min(g("age"), 80.0)
        return [
            math.log(r["area"]) - self.mean_log_area,
            min(g("dorms"), 6), min(g("baths"), 5), min(g("parking"), 4), min(g("storage"), 3),
            age / 10.0, (age / 10.0) ** 2, min(g("floor"), 30) / 10.0,
            float(r.get("amen") or 0), 1.0 if r.get("amob") else 0.0,
            math.log(min(max(g("metro_m"), 100.0), 4000.0)),
        ]

    def _design(self, recs: list[dict[str, Any]]) -> np.ndarray:
        X = np.zeros((len(recs), 1 + len(self.comunas) + len(self.NUM_FEATURES)))
        X[:, 0] = 1.0
        for i, r in enumerate(recs):
            ci = self.cidx.get(r["comuna"])
            if ci is not None:
                X[i, 1 + ci] = 1.0
            X[i, 1 + len(self.comunas):] = self._row_features(r)
        return X

    def predict_log(self, recs: list[dict[str, Any]], exclude_self: bool = True,
                    overrides: dict[str, Any] | None = None) -> dict[str, np.ndarray]:
        """Predicción hedónica + ajuste espacial. Devuelve arrays alineados con recs."""
        n = len(recs)
        rows = [{**r, **overrides} if overrides else r for r in recs]
        X = self._design(rows)
        base = X @ self.beta
        adj = np.zeros(n)
        neigh = np.zeros(n)
        geo_idx = np.array([i for i, r in enumerate(recs) if r["lat"] is not None], dtype=int)
        if len(geo_idx) and len(self.train_xy):
            q = _to_xy(np.array([recs[i]["lat"] for i in geo_idx]), np.array([recs[i]["lng"] for i in geo_idx]))
            tree = self._tree()
            k = min(SPATIAL_K + 1, len(self.train_xy))
            dn, nn = tree.query(q, k=k, distance_upper_bound=SPATIAL_RADIUS_M)
            dn, nn = np.atleast_2d(dn), np.atleast_2d(nn)
            if dn.shape[0] != len(geo_idx):
                dn, nn = dn.reshape(len(geo_idx), -1), nn.reshape(len(geo_idx), -1)
            valid = np.isfinite(dn)
            nn_safe = np.where(valid, nn, 0)
            if exclude_self:
                pos = {tid: j for j, tid in enumerate(self.train_ids)}
                self_j = np.array([pos.get(recs[i]["id"], -1) for i in geo_idx])
                valid &= nn_safe != self_j[:, None]
            # quedarse con SPATIAL_K vecinos válidos
            w = np.where(valid, np.exp(-0.5 * (np.where(valid, dn, 0) / SPATIAL_SIGMA_M) ** 2), 0.0)
            w[:, SPATIAL_K:] *= (np.cumsum(valid, 1)[:, SPATIAL_K:] <= SPATIAL_K)
            rn = self.train_resid[nn_safe]
            W = w.sum(1)
            wmean = np.where(W > 0, (w * rn).sum(1) / np.maximum(W, 1e-9), 0.0)
            adj[geo_idx] = (W / (W + 2.0)) * wmean
            cnt = np.asarray(tree.query_ball_point(q, r=COMPS_RADIUS_M, return_length=True), dtype=float)
            if exclude_self:
                cnt -= (self_j >= 0)
            neigh[geo_idx] = np.maximum(cnt, 0)
        return {"log": base + adj, "base": base, "adj": adj, "neigh": neigh}

    def _tree(self):
        if getattr(self, "_kd", None) is None:
            self._kd = cKDTree(self.train_xy)
        return self._kd

    def coef_summary(self) -> dict[str, Any]:
        if not self.ok:
            return {"ok": False, "n": self.n}
        nb = self.beta[1 + len(self.comunas):]
        names = {
            "log_area": "Superficie (+10% m²)", "dorms": "Dormitorio adicional", "baths": "Baño adicional",
            "parking": "Estacionamiento", "storage": "Bodega", "floor": "Piso (+10 pisos)", "amen": "Amenidad adicional",
            "amob": "Amoblado",
        }
        eff = {}
        coef = dict(zip(self.NUM_FEATURES, nb))
        for f, b in coef.items():
            if f in ("age", "age2", "metro"):
                continue
            if f == "log_area":
                eff[names[f]] = (math.exp(b * math.log(1.1)) - 1) * 100
            else:
                eff[names[f]] = (math.exp(b) - 1) * 100
        if self.med.get("metro_m"):
            eff["Metro a 400 m (vs 1,5 km)"] = (math.exp(coef["metro"] * (math.log(400) - math.log(1500))) - 1) * 100
        for yrs in (10, 30):
            t = yrs / 10.0
            eff[f"Antigüedad {yrs} años vs nuevo"] = (math.exp(coef["age"] * t + coef["age2"] * t * t) - 1) * 100
        base_int = self.beta[0]
        com = {c: math.exp(base_int + self.beta[1 + i]) for c, i in self.cidx.items()}
        return {"ok": True, "n": self.n, "r2": round(self.r2, 3), "rmse_log": round(self.rmse, 3),
                "sigma": round(self.sigma, 3),
                "efectos_pct": {k: round(v, 2) for k, v in eff.items()},
                "comuna_base_uf_m2": {k: round(v, 3) for k, v in sorted(com.items(), key=lambda x: -x[1])}}


# ====================================================================== cálculo principal
def new_since(last_news: str | None) -> str:
    """Desde cuándo un aviso cuenta como "nuevo": la última corrida con novedades y las de las
    20 h previas, para que una corrida chica no esconda lo que trajo la grande de ese día."""
    return (datetime.fromisoformat(last_news) - timedelta(hours=20)).isoformat() if last_news else ""


def compute(dataset: str = "real") -> dict[str, Any]:
    t0 = datetime.now()
    ufd = get_uf()
    uf = ufd["valor"]
    rows = db.fetch_listings(include_demo=dataset in ("demo", "all"))
    if dataset == "real":
        rows = [r for r in rows if not r["is_demo"]]
    elif dataset == "demo":
        rows = [r for r in rows if r["is_demo"]]
    history = db.fetch_price_history()
    recs = _normalize(rows, uf, history)
    since = new_since(db.get_meta("scrape_started_at"))
    for r in recs:
        r["new"] = bool(since) and r["_fs"] >= since
    n_before = len(recs)
    recs = _dedupe(recs)
    n_dups = n_before - len(recs)
    _add_proximity(recs)

    # ---- outliers por comuna × segmento (IQR sobre log UF/m²)
    groups: dict[tuple, list[dict]] = {}
    for r in recs:
        groups.setdefault((r["op"], r["grp"], r["comuna"]), []).append(r)
    for g in groups.values():
        vals = np.array([math.log(r["uf_m2"]) for r in g if r["valid"] and r["exact"]])
        if len(vals) >= 8:
            q1, q3 = np.percentile(vals, [25, 75])
            iqr = q3 - q1
            lo, hi = q1 - 2.5 * iqr, q3 + 2.5 * iqr
            for r in g:
                if r["valid"] and not (lo <= math.log(r["uf_m2"]) <= hi):
                    r["outlier"] = True

    brechas = _add_entorno(recs)

    # ---- modelos por segmento
    segs: dict[tuple, list[dict]] = {}
    for r in recs:
        segs.setdefault((r["op"], r["grp"]), []).append(r)
    models: dict[tuple, SegmentModel] = {}
    for key, rs in segs.items():
        m = SegmentModel(rs, *key)
        models[key] = m
        valid = [r for r in rs if r["valid"]]
        if not m.ok or not valid:
            # respaldo: mediana por comuna
            med = {}
            ref = [r for r in valid if r["exact"]] or valid
            for c in {r["comuna"] for r in ref}:
                med[c] = float(np.median([r["uf_m2"] for r in ref if r["comuna"] == c]))
            allmed = float(np.median([r["uf_m2"] for r in ref])) if ref else None
            for r in valid:
                fair = med.get(r["comuna"], allmed)
                r["fair_uf_m2"] = fair
                r["neigh"] = sum(1 for x in valid if x["comuna"] == r["comuna"]) - 1
                r["z"] = None
            continue
        pv = m.predict_log(valid, overrides={"amob": False} if key[0] == "venta" else None)
        cm, cn = _comps_median(valid, [x for x in m.train_recs])
        areas = np.array([x["area"] for x in m.train_recs]) if m.train_recs else np.array([1.0])
        a_lo, a_hi = np.percentile(areas, [2, 98])
        by_com: dict[str, list[dict]] = {}
        for x in m.train_recs:
            by_com.setdefault(x["comuna"], []).append(x)
        for i, (r, lg, nb) in enumerate(zip(valid, pv["log"], pv["neigh"])):
            r["model_uf_m2"] = math.exp(lg)
            if cn[i] >= 3:
                w = 0.5 * cn[i] / (cn[i] + 4.0)       # hasta ~33% de peso a comparables directos
                lg = (1 - w) * lg + w * cm[i]
            r["comps_n"] = int(cn[i])
            r["fair_uf_m2"] = math.exp(lg)
            r["neigh"] = int(nb)
            if r["lat"] is None:      # se compara con los parecidos de toda la comuna
                r["comps_com"] = sum(
                    0.7 <= x["area"] / r["area"] <= 1.43
                    and (r["dorms"] is None or x["dorms"] is None or abs(x["dorms"] - r["dorms"]) <= 1)
                    for x in by_com.get(r["comuna"], ()))
            r["z"] = (math.log(r["uf_m2"]) - lg) / m.sigma
            r["extrap"] = not (a_lo <= r["area"] <= a_hi)

    for r in recs:
        if r.get("fair_uf_m2") and r["area"]:
            r["fair_price"] = r["fair_uf_m2"] * r["area"]
            r["disc"] = r["price_uf"] / r["fair_price"] - 1.0
        else:
            r["fair_price"] = r["disc"] = None

    # ---- arriendo estimado y rentabilidad (ventas)
    for grp in ("departamento", "casa", "oficina", "otro"):
        sales = [r for r in segs.get(("venta", grp), []) if r["valid"]]
        rm = models.get(("arriendo", grp))
        if not sales:
            continue
        if rm is not None and rm.ok:
            pr = rm.predict_log(sales, exclude_self=False, overrides={"amob": False, "proj": False})
            for r, lg, nb in zip(sales, pr["log"], pr["neigh"]):
                r["rent_uf"] = math.exp(lg) * r["area"]
                r["rent_neigh"] = int(nb)
        else:
            rents = [x for x in segs.get(("arriendo", grp), []) if x["valid"] and x["exact"]]
            if len(rents) >= 5:
                byc: dict[str, list[float]] = {}
                for x in rents:
                    byc.setdefault(x["comuna"], []).append(x["uf_m2"])
                for r in sales:
                    vs = byc.get(r["comuna"])
                    if vs and len(vs) >= 3:
                        r["rent_uf"] = float(np.median(vs)) * r["area"]
                        r["rent_neigh"] = len(vs)
        for r in sales:
            if r.get("rent_uf"):
                r["gy"] = r["rent_uf"] * 12 / r["price_uf"]

    # ---- puntaje
    for r in recs:
        _score(r)

    # ---- serialización
    listings = [_serialize(r) for r in recs]
    meta_models = {f"{k[0]}|{k[1]}": m.coef_summary() for k, m in models.items()}
    comunas = sorted({r["comuna"] for r in recs if r["comuna"]})
    lat = [r["lat"] for r in recs if r["lat"] is not None]
    result = {
        "dataset": dataset,
        "generated_at": db.now_iso(),
        "uf": ufd,
        "counts": {
            "total": len(recs), "geo": len(lat), "validos": sum(r["valid"] for r in recs),
            "outliers": sum(bool(r.get("outlier")) for r in recs),
            "duplicados_fusionados": n_dups,
            "por_fuente": {src: sum(r["src"] == src for r in recs) for src in sorted({r["src"] for r in recs})},
            "nuevos": sum(bool(r.get("new")) for r in recs),
            "sin_confirmar": sum(r["stale"] for r in recs),
            "venta": sum(r["op"] == "venta" for r in recs),
            "arriendo": sum(r["op"] == "arriendo" for r in recs),
        },
        "comunas": comunas,
        "last_scrape_started": db.get_meta("scrape_started_at"),
        "models": meta_models,
        "brechas": brechas,
        "listings": listings,
        "elapsed_ms": int((datetime.now() - t0).total_seconds() * 1000),
    }
    # índice interno para comparables bajo demanda
    result["_recs"] = {r["id"]: r for r in recs}
    return result


def _comps_median(recs: list[dict[str, Any]], pool: list[dict[str, Any]],
                  k: int = 8, radius: float = 2000.0) -> tuple[np.ndarray, np.ndarray]:
    """Mediana de log(UF/m²) de los k comparables más cercanos con superficie similar
    (±30%) y dormitorios ±1, dentro de `radius` metros. Excluye al propio aviso."""
    n = len(recs)
    med = np.full(n, np.nan)
    cnt = np.zeros(n, dtype=int)
    if not pool:
        return med, cnt
    pxy = _to_xy(np.array([p["lat"] for p in pool]), np.array([p["lng"] for p in pool]))
    plog = np.log(np.array([p["uf_m2"] for p in pool]))
    parea = np.array([p["area"] for p in pool])
    pdorm = np.array([np.nan if p["dorms"] is None else p["dorms"] for p in pool])
    pid = {p["id"]: j for j, p in enumerate(pool)}
    geo = np.array([i for i, r in enumerate(recs) if r["lat"] is not None], dtype=int)
    if not len(geo):
        return med, cnt
    tree = cKDTree(pxy)
    kk = min(60, len(pool))
    q = _to_xy(np.array([recs[i]["lat"] for i in geo]), np.array([recs[i]["lng"] for i in geo]))
    dn, nn = tree.query(q, k=kk, distance_upper_bound=radius)
    dn, nn = dn.reshape(len(geo), -1), nn.reshape(len(geo), -1)
    ok = np.isfinite(dn)
    nn_s = np.where(ok, nn, 0)
    qa = np.array([recs[i]["area"] for i in geo])[:, None]
    ratio = parea[nn_s] / qa
    qd = np.array([np.nan if recs[i]["dorms"] is None else recs[i]["dorms"] for i in geo])[:, None]
    pd_ = pdorm[nn_s]
    dorm_ok = np.isnan(qd) | np.isnan(pd_) | (np.abs(qd - pd_) <= 1)
    self_j = np.array([pid.get(recs[i]["id"], -1) for i in geo])
    mask = ok & (ratio >= 0.7) & (ratio <= 1.43) & dorm_ok & (nn_s != self_j[:, None])
    mask &= np.cumsum(mask, 1) <= k            # los k más cercanos que cumplen
    vals = np.where(mask, plog[nn_s], np.nan)
    c = mask.sum(1)
    has = c > 0
    with np.errstate(all="ignore"):
        m = np.nanmedian(np.where(has[:, None], vals, 0.0), axis=1)
    med[geo[has]] = m[has]
    cnt[geo] = c
    return med, cnt


def _score(r: dict[str, Any]) -> None:
    disc = r.get("disc")
    if disc is None or not r["valid"]:
        r["score"], r["label"] = None, "sin datos" if not r["valid"] else "sin modelo"
        return
    nowhere = r["lat"] is None and "comps_com" in r      # solo se conoce la comuna
    neigh = r["comps_com"] if nowhere else r.get("neigh") or 0
    conf = 0.35 + 0.65 * _clip01(neigh / 12.0)
    if r.get("outlier"):
        conf *= 0.5
    if r["lat"] is None:
        conf *= 0.7
    if r.get("extrap"):
        conf *= 0.6
    if r.get("aprox"):
        conf *= 0.65 if r.get("ubic") == "barrio" else 0.75      # ubicada solo a nivel de barrio o de calle
    if r.get("stale"):
        conf *= 0.7          # hace semanas que no se confirma que siga publicado
    if (r.get("comps_n") or 0) < 3 and not nowhere:
        conf *= 0.85
    suspicious = disc < -0.45 or bool(r.get("suspect"))
    if suspicious:
        conf *= 0.4

    value_s = _clip01((0.05 - disc) / 0.30)            # +5% → 0 ; -25% → 1
    drop_s = _clip01(-(r.get("drop") or 0) / 0.10)      # rebaja de 10% → 1
    dom = r.get("dom")
    dom_s = _clip01(((dom or 0) - 30) / 150.0)          # más tiempo publicado → más negociable

    if r["op"] == "venta":
        gy = r.get("gy")
        yield_s = _clip01(((gy or 0) - 0.035) / 0.040) if gy else 0.3
        raw = 0.50 * value_s + 0.30 * yield_s + 0.12 * drop_s + 0.08 * dom_s
    else:
        raw = 0.80 * value_s + 0.12 * drop_s + 0.08 * dom_s
    r["conf"] = conf
    r["score"] = 100.0 * raw * (0.55 + 0.45 * conf)

    # sin saber el barrio hay más dispersión: se pide un descuento más claro
    d_min, z_min = (-0.18, -1.3) if r["lat"] is None else (-0.12, -1.0)
    if suspicious:
        r["label"] = "revisar"
    elif disc <= d_min and conf >= 0.55 and not r.get("stale") and (r.get("z") is None or r["z"] <= z_min):
        r["label"] = "oportunidad"
    elif disc <= -0.06:
        r["label"] = "bajo mercado"
    elif disc < 0.06:
        r["label"] = "en mercado"
    else:
        r["label"] = "sobre mercado"


def _serialize(r: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": r["id"], "src": r["src"], "url": r["url"], "title": r["title"], "op": r["op"],
        "pt": r["pt"], "proj": r["proj"], "comuna": r["comuna"], "barrio": r["barrio"],
        "addr": r["addr"], "lat": _round(r["lat"], 6), "lng": _round(r["lng"], 6),
        "price_uf": _round(r["price_uf"], 1), "price_clp": _round(r["price_clp"], 0), "cur": r["cur"],
        "area": _round(r["area"], 1), "area_total": _round(r["area_total"], 1),
        "dorms": r["dorms"], "baths": r["baths"], "parking": r["parking"], "storage": r["storage"],
        "age": r["age"], "gc": r["gc"], "floor": r["floor"], "img": r["img"], "seller": r["seller"],
        "pub": r["pub"], "dom": r["dom"], "first_seen": r["first_seen"], "drop": _round(r["drop"], 4),
        "amob": r["amob"], "amen": r["amen"], "valid": r["valid"], "outlier": bool(r.get("outlier")),
        "uf_m2": _round(r["uf_m2"], 4), "fair_uf_m2": _round(r.get("fair_uf_m2"), 4),
        "fair_price": _round(r.get("fair_price"), 1), "disc": _round(r.get("disc"), 4),
        "z": _round(r.get("z"), 2), "neigh": r.get("neigh"), "rent_uf": _round(r.get("rent_uf"), 2),
        "gy": _round(r.get("gy"), 4), "score": _round(r.get("score"), 1), "label": r.get("label"),
        "conf": _round(r.get("conf"), 2), "demo": r["demo"], "detail": r["detail"],
        "model_uf_m2": _round(r.get("model_uf_m2"), 4), "comps_n": r.get("comps_n"),
        "extrap": bool(r.get("extrap")), "suspect": bool(r.get("suspect")),
        "also": r.get("also"), "new": bool(r.get("new")), "aprox": bool(r.get("aprox")), "ubic": r.get("ubic"),
        "exact": r["exact"], "comps_com": r.get("comps_com"),
        "confirmed": r["confirmed"], "stale": r["stale"],
        "metro_m": _round(r.get("metro_m"), 0), "metro_n": r.get("metro_n"),
        "mall_m": _round(r.get("mall_m"), 0), "parque_m": _round(r.get("parque_m"), 0),
        "seg": r.get("seg"), "risk": r.get("risk"), "risks": r.get("risks"),
        "paid": _round(r.get("paid"), 4), "paid_uf_m2": r.get("paid_uf_m2"),
        "fmetro_m": _round(r.get("fmetro_m"), 0), "fmetro_n": r.get("fmetro_n"),
    }


# ====================================================================== detalle y comparables
def listing_detail(listing_id: str, dataset: str | None = None) -> dict[str, Any] | None:
    data = get_analysis(dataset)
    recs = data["_recs"]
    r = recs.get(listing_id)
    if r is None:
        return None
    comps = []
    if r["lat"] is not None and r["area"]:
        cand = [x for x in recs.values()
                if x["id"] != r["id"] and x["op"] == r["op"] and x["grp"] == r["grp"]
                and x["valid"] and not x.get("outlier") and x["exact"]
                and 0.65 <= x["area"] / r["area"] <= 1.5
                and (r["dorms"] is None or x["dorms"] is None or abs(x["dorms"] - r["dorms"]) <= 1)]
        if cand:
            xy = _to_xy(np.array([x["lat"] for x in cand]), np.array([x["lng"] for x in cand]))
            q = _to_xy(np.array([r["lat"]]), np.array([r["lng"]]))[0]
            d = np.sqrt(((xy - q) ** 2).sum(1))
            order = np.argsort(d)[:10]
            for i in order:
                if d[i] > 2500:
                    break
                c = cand[i]
                comps.append({**_serialize(c), "dist_m": int(d[i])})
    rent_comps = []
    if r["op"] == "venta" and r["lat"] is not None and r["area"]:
        cand = [x for x in recs.values()
                if x["op"] == "arriendo" and x["grp"] == r["grp"] and x["valid"]
                and not x.get("outlier") and x["exact"] and 0.6 <= x["area"] / r["area"] <= 1.6]
        if cand:
            xy = _to_xy(np.array([x["lat"] for x in cand]), np.array([x["lng"] for x in cand]))
            q = _to_xy(np.array([r["lat"]]), np.array([r["lng"]]))[0]
            d = np.sqrt(((xy - q) ** 2).sum(1))
            for i in np.argsort(d)[:6]:
                if d[i] > 2500:
                    break
                rent_comps.append({**_serialize(cand[i]), "dist_m": int(d[i])})
    hist = db.fetch_price_history([listing_id]).get(listing_id, [])
    cerca = pois.around(r["lat"], r["lng"]) if r["lat"] is not None else {}
    return {
        "listing": _serialize(r),
        "comparables": comps,
        "comparables_arriendo": rent_comps,
        "historial": [{"fecha": h[0][:10], "valor": h[1], "moneda": h[2]} for h in hist],
        "cerca": cerca,
        "entorno": _entorno_detail(r, data),
        "uf": data["uf"],
    }


def _entorno_detail(r: dict[str, Any], data: dict[str, Any]) -> dict[str, Any]:
    out: dict[str, Any] = {"exacta": r["exact"]}
    cc = entorno.crime_comunas()
    c = cc["comunas"].get(r["comuna"] or "")
    if c:
        out["comuna"] = {**c, "n": cc["n"], "anios": cc["anios"], "mediana": cc["mediana"], "hasta": cc["hasta"]}
    if r["exact"]:
        d = entorno.data("delitos")
        dens = entorno.crime_density(r["lat"], r["lng"])
        if dens is not None:
            geo = [x for x in data["_recs"].values() if x["exact"]]
            key = id(data)
            if _zone_med.get("key") != key:        # cuántos hay normalmente en una zona con avisos
                _zone_med.update(key=key, med=np.median(entorno.crime_density(
                    np.array([x["lat"] for x in geo]), np.array([x["lng"] for x in geo])), axis=0))
            out["delitos"] = {"desde": d["desde"], "hasta": d["hasta"], "casos": [
                {"n": n, "v": round(float(v)), "med": round(float(m))}
                for (n, _), v, m in zip(entorno.DELITOS.values(), dens[0], _zone_med["med"])]}
        hz = entorno.hazards(r["lat"], r["lng"])
        if hz is not None:
            out["riesgos"] = [{"t": entorno.TIPOS_RIESGO[t], "nivel": n, "x": x, "f": f} for t, n, x, f in hz[0]]
        out["zona"] = entorno.zoning(r["lat"], r["lng"])
    ref = entorno.paid_ref(r["grp"], r["comuna"], r["proj"], r["age"], r["area"]) if r["op"] == "venta" else None
    if ref:
        t = entorno.data("pagado")["tipos"][r["grp"]]
        out["pagado"] = {**ref, "ventana": t["ventana"], "url": t["url"],
                         "brecha": data["brechas"].get(f"{r['grp']}|{r['comuna']}")}
    return out


_zone_med: dict[str, Any] = {}


# ====================================================================== evolución de los precios publicados
def save_snapshot() -> int:
    """Guarda la foto del día: mediana por comuna, operación y tipo (usados, con ubicación exacta)."""
    groups: dict[tuple, list[tuple[float, float]]] = {}
    for r in get_analysis("real")["_recs"].values():
        if r["valid"] and r["exact"] and not r["proj"] and not r.get("outlier") and not r["stale"] and r["comuna"] \
                and r["grp"] in ("departamento", "casa"):
            groups.setdefault((r["comuna"], r["op"], r["grp"]), []).append((r["uf_m2"], r["price_uf"]))
    rows = [(*k, len(v), float(np.median([x[0] for x in v])), float(np.median([x[1] for x in v])))
            for k, v in groups.items() if len(v) >= 10]
    db.save_price_stats(date.today().isoformat(), rows)
    return len(rows)


def priority_ids() -> set[str]:
    """Avisos cuya vigencia conviene comprobar primero: los que la app destacaría."""
    recs = get_analysis("real")["_recs"].values()
    return {r["id"] for r in recs if r["op"] == "venta" and r["label"] in ("oportunidad", "bajo mercado", "revisar")
            and (r.get("score") or 0) >= 45}


def public_payload(data: dict[str, Any]) -> dict[str, Any]:
    """Sin los índices internos ni los campos vacíos de cada aviso (la pantalla trata igual vacío y ausente)."""
    out = {k: v for k, v in data.items() if not k.startswith("_")}
    out["listings"] = [{k: v for k, v in l.items() if v is not None} for l in data["listings"]]
    return out
