"""Lugares de referencia (POIs) desde OpenStreetMap vía Overpass API.

Descarga una vez (y refresca cada 7 días) metro con sus líneas, malls, supermercados,
parques, salud y educación del Gran Santiago, y los guarda en data/pois.json.
También calcula, para cualquier coordenada, la distancia al lugar más cercano de cada tipo.
"""
from __future__ import annotations

import json
import logging
import math
import threading
import time
from datetime import datetime, timedelta, timezone
from typing import Any

import numpy as np
import requests
from scipy.spatial import cKDTree

from .config import DATA_DIR

log = logging.getLogger(__name__)

POIS_PATH = DATA_DIR / "pois.json"
BBOX = (-33.70, -70.90, -33.25, -70.45)  # sur, oeste, norte, este
TTL_DAYS = 7
ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]
UA = "RadarInmobiliario/1.0 (uso personal; analisis de mercado inmobiliario)"

CATEGORIES: dict[str, dict[str, Any]] = {
    "metro": {"nombre": "Metro", "q": ['node["station"="subway"]', 'node["railway"="station"]["subway"="yes"]']},
    "mall": {"nombre": "Malls y centros comerciales", "q": ['nwr["shop"="mall"]']},
    "super": {"nombre": "Supermercados", "q": ['nwr["shop"="supermarket"]']},
    "parque": {"nombre": "Parques", "q": ['way["leisure"="park"]["name"]', 'relation["leisure"="park"]["name"]']},
    "salud": {"nombre": "Clínicas y hospitales", "q": ['nwr["amenity"="hospital"]', 'nwr["amenity"="clinic"]["name"]']},
    "colegio": {"nombre": "Colegios", "q": ['nwr["amenity"="school"]["name"]']},
    "universidad": {"nombre": "Universidades e institutos", "q": ['nwr["amenity"="university"]["name"]', 'nwr["amenity"="college"]["name"]']},
    "paradero": {"nombre": "Paraderos de buses", "uno": "Paradero", "q": ['node["highway"="bus_stop"]']},
}

_state: dict[str, Any] = {"data": None, "loading": False, "error": None, "trees": None}
_lock = threading.Lock()


def _overpass(query: str) -> dict[str, Any]:
    last = None
    for url in ENDPOINTS:
        try:
            r = requests.post(url, data={"data": query}, headers={"User-Agent": UA}, timeout=90)
            if r.status_code == 200:
                return r.json()
            last = f"HTTP {r.status_code}"
        except (requests.RequestException, ValueError) as exc:
            last = str(exc)
        time.sleep(3)
    raise RuntimeError(f"Overpass no respondió: {last}")


def _center(e: dict[str, Any]) -> tuple[float, float] | None:
    if "lat" in e:
        return e["lat"], e["lon"]
    c = e.get("center")
    if c:
        return c["lat"], c["lon"]
    return None


def _dedupe(items: list[dict[str, Any]], radius_m: float) -> list[dict[str, Any]]:
    """Fusiona elementos con el mismo nombre a menos de radius_m (p. ej. andenes de una estación)."""
    out: list[dict[str, Any]] = []
    for it in items:
        dup = False
        for o in out:
            if o["n"] == it["n"] and _dist_m(o["lat"], o["lng"], it["lat"], it["lng"]) < radius_m:
                dup = True
                break
        if not dup:
            out.append(it)
    return out


def _dist_m(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    kx = math.cos(math.radians((lat1 + lat2) / 2)) * 111_320
    return math.hypot((lng1 - lng2) * kx, (lat1 - lat2) * 110_540)


def _fetch_category(cat: str, bb: str) -> list[dict[str, Any]]:
    spec = CATEGORIES[cat]
    q = "[out:json][timeout:80];(" + "".join(f"{x}{bb};" for x in spec["q"]) + ");out center tags;"
    data = _overpass(q)
    rows = []
    for el in data.get("elements", []):
        c = _center(el)
        name = (el.get("tags") or {}).get("name")
        if not c or (not name and cat in ("metro", "mall")):
            continue
        rows.append({"c": cat, "n": name or spec.get("uno") or spec["nombre"][:-1], "lat": round(c[0], 6), "lng": round(c[1], 6)})
    return _dedupe(rows, {"metro": 400, "paradero": 35}.get(cat, 150))


def _fetch_lines(bb: str) -> list[dict[str, Any]]:
    lines: dict[str, dict[str, Any]] = {}
    data = _overpass(f'[out:json][timeout:80];relation["route"="subway"]["network"="Metro de Santiago"]{bb};out geom;')
    for rel in data.get("elements", []):
        t = rel.get("tags") or {}
        ref = t.get("ref")
        if not ref or ref in lines:
            continue
        segs = [[[round(p["lat"], 5), round(p["lon"], 5)] for p in m["geometry"]]
                for m in rel.get("members", [])
                if m.get("type") == "way" and m.get("role", "") == "" and m.get("geometry")]
        if segs:
            lines[ref] = {"ref": ref, "color": t.get("colour") or "#888888", "segs": segs}
    return sorted(lines.values(), key=lambda x: x["ref"])


def fetch_all(only_missing: bool = False) -> dict[str, Any]:
    """Descarga cada categoría por separado; si una falla se conserva lo anterior y se
    reintenta más tarde (campo "missing")."""
    s, w, n, e = BBOX
    bb = f"({s},{w},{n},{e})"
    prev = _load_file() or {}
    prev_items: dict[str, list[dict[str, Any]]] = {}
    for it in prev.get("items", []):
        prev_items.setdefault(it["c"], []).append(it)
    todo = list(CATEGORIES)
    if only_missing and prev:
        todo = [c for c in todo if c in set(prev.get("missing", [])) or c not in prev_items]
    by_cat = dict(prev_items)
    missing: list[str] = []
    lines = prev.get("metro_lines") or []
    for cat in todo:
        try:
            by_cat[cat] = _fetch_category(cat, bb)
            log.info("POIs %s: %d", cat, len(by_cat[cat]))
        except Exception as exc:
            log.warning("POIs %s fallaron: %s", cat, exc)
            missing.append(cat)
        if cat == "metro" and (not lines or not only_missing):
            try:
                lines = _fetch_lines(bb)
                log.info("Líneas de metro: %d", len(lines))
            except Exception as exc:
                log.warning("Líneas de metro fallaron: %s", exc)
                if not lines:
                    missing.append("lineas")
        time.sleep(2)  # ser amable con el servidor público
    if not lines and "lineas" not in missing and "metro" in todo:
        missing.append("lineas")
    items = [it for c in CATEGORIES for it in by_cat.get(c, [])]
    if not items:
        raise RuntimeError("No se pudo descargar ningún lugar de OpenStreetMap")
    result = {
        "fetched_at": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "source": "© OpenStreetMap contributors (ODbL)",
        "categories": {k: v["nombre"] for k, v in CATEGORIES.items()},
        "items": items,
        "metro_lines": lines,
        "missing": missing,
    }
    POIS_PATH.write_text(json.dumps(result, ensure_ascii=False), encoding="utf-8")
    return result


def _load_file() -> dict[str, Any] | None:
    if not POIS_PATH.exists():
        return None
    try:
        return json.loads(POIS_PATH.read_text(encoding="utf-8"))
    except ValueError:
        return None


def _is_stale(d: dict[str, Any]) -> bool:
    try:
        ts = datetime.fromisoformat(d["fetched_at"])
    except (KeyError, ValueError):
        return True
    age = datetime.now(timezone.utc) - ts
    if d.get("missing"):
        return age > timedelta(minutes=30)   # reintentar pronto lo que faltó
    return age > timedelta(days=TTL_DAYS)


def _is_old(d: dict[str, Any]) -> bool:
    try:
        return datetime.now(timezone.utc) - datetime.fromisoformat(d["fetched_at"]) > timedelta(days=TTL_DAYS)
    except (KeyError, ValueError):
        return True


def _refresh_bg() -> None:
    try:
        cur = _state["data"]
        d = fetch_all(only_missing=bool(cur and cur.get("missing") and not _is_old(cur)))
        with _lock:
            _state["data"], _state["trees"], _state["error"] = d, None, None
        from . import analysis
        analysis.invalidate()
    except Exception as exc:
        log.warning("No se pudieron descargar los POIs: %s", exc)
        _state["error"] = str(exc)
    finally:
        _state["loading"] = False


def ensure_loaded(background: bool = True) -> None:
    """Carga desde disco y lanza una descarga en segundo plano si falta o está vencido."""
    with _lock:
        if _state["data"] is None:
            _state["data"] = _load_file()
        d = _state["data"]
        # categorías agregadas en versiones nuevas (p. ej. paraderos): se descargan solas
        if d is not None and set(CATEGORIES) - {it["c"] for it in d.get("items", [])} - set(d.get("missing", [])):
            d["missing"] = sorted(set(d.get("missing", [])) | (set(CATEGORIES) - {it["c"] for it in d["items"]}))
            d["fetched_at"] = "2000-01-01T00:00:00+00:00" if not d.get("fetched_at") else d["fetched_at"]
        need = d is None or _is_stale(d) or bool(set(CATEGORIES) - {it["c"] for it in d.get("items", [])} and not _state["error"])
        if not need or _state["loading"]:
            return
        _state["loading"] = True
    if background:
        threading.Thread(target=_refresh_bg, daemon=True).start()
    else:
        _refresh_bg()


def get() -> dict[str, Any] | None:
    ensure_loaded()
    return _state["data"]


def status() -> dict[str, Any]:
    d = _state["data"]
    return {"loading": _state["loading"], "error": _state["error"],
            "fetched_at": d.get("fetched_at") if d else None,
            "count": len(d["items"]) if d else 0}


def version() -> str:
    d = _state["data"]
    return d.get("fetched_at", "") if d else ""


# ------------------------------------------------------------------ cercanía
def _to_xy(lat: np.ndarray, lng: np.ndarray) -> np.ndarray:
    return np.column_stack([(lng + 70.65) * math.cos(math.radians(-33.45)) * 111_320.0, (lat + 33.45) * 110_540.0])


def _trees() -> dict[str, tuple[cKDTree, list[dict[str, Any]]]]:
    with _lock:
        if _state["trees"] is not None:
            return _state["trees"]
        d = _state["data"]
        trees: dict[str, tuple[cKDTree, list[dict[str, Any]]]] = {}
        if d:
            by: dict[str, list[dict[str, Any]]] = {}
            for it in d["items"]:
                by.setdefault(it["c"], []).append(it)
            for c, its in by.items():
                xy = _to_xy(np.array([i["lat"] for i in its]), np.array([i["lng"] for i in its]))
                trees[c] = (cKDTree(xy), its)
        _state["trees"] = trees
        return trees


def nearest(lats: np.ndarray, lngs: np.ndarray, cat: str) -> tuple[np.ndarray, list[str | None]]:
    """Distancia (m) y nombre del lugar más cercano de la categoría para cada punto."""
    t = _trees().get(cat)
    if t is None or not len(lats):
        return np.full(len(lats), np.nan), [None] * len(lats)
    tree, its = t
    d, idx = tree.query(_to_xy(lats, lngs), k=1)
    return d, [its[i]["n"] for i in idx]


def around(lat: float, lng: float, per_cat: int = 3, radius_m: float = 2000) -> dict[str, list[dict[str, Any]]]:
    """Lugares más cercanos de cada categoría para la ficha de un aviso."""
    out: dict[str, list[dict[str, Any]]] = {}
    q = _to_xy(np.array([lat]), np.array([lng]))
    for cat, (tree, its) in _trees().items():
        k = min(per_cat, len(its))
        d, idx = tree.query(q, k=k)
        d, idx = np.atleast_1d(d[0]), np.atleast_1d(idx[0])
        rows = [{"n": its[i]["n"], "m": int(dist), "lat": its[i]["lat"], "lng": its[i]["lng"]}
                for dist, i in zip(d, idx) if dist <= radius_m]
        if cat == "metro" and not rows and len(d):
            rows = [{"n": its[idx[0]]["n"], "m": int(d[0]), "lat": its[idx[0]]["lat"], "lng": its[idx[0]]["lng"]}]
        out[cat] = rows
    return out


# ------------------------------------------------------------------ recorridos de buses
BUSES_PATH = DATA_DIR / "buses.json"
BUSES_TTL_DAYS = 30
_bus: dict[str, Any] = {"data": None, "loading": False, "error": None}


def _rdp(pts: list[list[float]], eps: float) -> list[list[float]]:
    """Simplificación Douglas-Peucker (eps en grados, ~1e-4 ≈ 10 m)."""
    if len(pts) < 3:
        return pts
    a, b = np.array(pts[0]), np.array(pts[-1])
    arr = np.array(pts[1:-1])
    ab = b - a
    n = np.hypot(*ab)
    if n == 0:
        d = np.hypot(*(arr - a).T)
    else:
        d = np.abs(ab[0] * (arr[:, 1] - a[1]) - ab[1] * (arr[:, 0] - a[0])) / n
    i = int(np.argmax(d))
    if d[i] <= eps:
        return [pts[0], pts[-1]]
    i += 1
    return _rdp(pts[: i + 1], eps)[:-1] + _rdp(pts[i:], eps)


def fetch_buses() -> dict[str, Any]:
    """Recorridos de buses (Red Metropolitana de Movilidad y otros) desde OpenStreetMap.
    Cada tramo de calle se guarda una sola vez con la lista de recorridos que pasan por él."""
    s, w, n, e = BBOX
    bb = f"({s},{w},{n},{e})"
    data = _overpass(f'[out:json][timeout:180];relation["route"="bus"]{bb}->.r;.r out body;way(r.r);out geom;')
    els = data.get("elements", [])
    routes: list[dict[str, Any]] = []
    way_routes: dict[int, set[int]] = {}
    seen_refs: dict[str, int] = {}
    for rel in (x for x in els if x["type"] == "relation"):
        t = rel.get("tags") or {}
        ref = (t.get("ref") or "").strip()
        if not ref:
            continue
        # ida y vuelta son dos relaciones con el mismo número: se agrupan
        idx = seen_refs.get(ref)
        if idx is None:
            idx = seen_refs[ref] = len(routes)
            name = t.get("name") or ""
            if ":" in name:
                name = name.split(":", 1)[1].strip()
            routes.append({"ref": ref, "name": name.replace("=>", "→"), "color": t.get("colour") or "#e2001a",
                           "op": t.get("operator") or "", "red": t.get("network") == "Red Metropolitana de Movilidad"})
        for m in rel.get("members", []):
            if m.get("type") == "way":
                way_routes.setdefault(m["ref"], set()).add(idx)
    segs = []
    for wy in (x for x in els if x["type"] == "way"):
        rs = way_routes.get(wy["id"])
        geom = wy.get("geometry")
        if not rs or not geom:
            continue
        pts = _rdp([[round(p["lat"], 5), round(p["lon"], 5)] for p in geom], 0.00006)
        segs.append({"r": sorted(rs), "p": pts})
    if not segs:
        raise RuntimeError("Overpass no devolvió recorridos de buses")
    result = {
        "fetched_at": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "source": "© OpenStreetMap contributors (ODbL)",
        "routes": routes, "segs": segs,
    }
    BUSES_PATH.write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    log.info("Recorridos de buses: %d recorridos, %d tramos", len(routes), len(segs))
    return result


def _buses_bg() -> None:
    try:
        _bus["data"], _bus["error"] = fetch_buses(), None
    except Exception as exc:
        log.warning("No se pudieron descargar los recorridos de buses: %s", exc)
        _bus["error"] = str(exc)
    finally:
        _bus["loading"] = False


def get_buses() -> dict[str, Any] | None:
    """Datos de buses (o None mientras se descargan en segundo plano)."""
    with _lock:
        if _bus["data"] is None and BUSES_PATH.exists():
            try:
                _bus["data"] = json.loads(BUSES_PATH.read_text(encoding="utf-8"))
            except ValueError:
                _bus["data"] = None
        d = _bus["data"]
        stale = d is None
        if d is not None:
            try:
                stale = datetime.now(timezone.utc) - datetime.fromisoformat(d["fetched_at"]) > timedelta(days=BUSES_TTL_DAYS)
            except (KeyError, ValueError):
                stale = True
        if stale and not _bus["loading"]:
            _bus["loading"] = True
            threading.Thread(target=_buses_bg, daemon=True).start()
    return d


def buses_status() -> dict[str, Any]:
    return {"loading": _bus["loading"], "error": _bus["error"]}
