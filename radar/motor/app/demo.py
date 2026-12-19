"""Generador de datos de DEMOSTRACIÓN (sintéticos) para probar la app sin scrapear.

Los avisos demo se marcan con is_demo=1 y la interfaz los rotula claramente.
NO deben usarse para decisiones de inversión.
"""
from __future__ import annotations

import math
import random
from datetime import date, timedelta

from . import db
from .config import COMUNAS


def generate(n: int = 4500, seed: int = 7) -> int:
    rnd = random.Random(seed)
    db.init_db()
    db.delete_demo()
    today = date.today()
    weights = [max(1.0, c.demo_uf_m2_venta / 20) for c in COMUNAS]
    created = 0
    with db.session() as conn:
        for i in range(n):
            c = rnd.choices(COMUNAS, weights=weights)[0]
            op = "venta" if rnd.random() < 0.62 else "arriendo"
            pt = "departamento" if rnd.random() < 0.82 else "casa"
            # ubicación: mezcla de núcleos dentro de la comuna
            spread = 0.010 if c.demo_uf_m2_venta > 60 else 0.014
            lat = c.lat + rnd.gauss(0, spread)
            lng = c.lng + rnd.gauss(0, spread * 1.2)
            # gradiente espacial suave hacia el nororiente (precios más altos)
            grad = 1 + 1.0 * (lng - c.lng) * 10 + 0.8 * (lat - c.lat) * 10
            grad = max(0.85, min(1.15, grad))

            if pt == "departamento":
                dorms = rnd.choices([1, 2, 3, 4], [30, 42, 22, 6])[0]
                area = max(22, rnd.gauss(28 + dorms * 22, 9))
            else:
                dorms = rnd.choices([2, 3, 4, 5], [10, 45, 35, 10])[0]
                area = max(50, rnd.gauss(60 + dorms * 30, 25))
            baths = max(1, min(dorms, round(dorms * rnd.uniform(0.6, 1.1))))
            age = max(0, int(rnd.expovariate(1 / 15)))
            parking = rnd.choices([0, 1, 2], [35, 52, 13])[0]
            storage = rnd.choices([0, 1], [45, 55])[0]
            floor = rnd.randint(1, 22) if pt == "departamento" else None

            mult = grad
            mult *= (area / 60) ** -0.12
            mult *= 1 - 0.006 * min(age, 50)
            mult *= 1 + 0.05 * parking + 0.02 * storage
            mult *= 0.85 if pt == "casa" else 1.0
            mult *= math.exp(rnd.gauss(0, 0.11))
            amob = op == "arriendo" and rnd.random() < 0.15
            if op == "venta":
                uf_m2 = c.demo_uf_m2_venta * mult
                if rnd.random() < 0.05:   # oportunidades plantadas
                    uf_m2 *= rnd.uniform(0.65, 0.82)
                price = round(uf_m2 * area, -1)
                cur = "UF"
            else:
                uf_m2 = c.demo_uf_m2_arriendo * mult * (1.15 if amob else 1.0)
                price = round(uf_m2 * area * 40_000, -4)
                cur = "CLP"

            days = int(rnd.expovariate(1 / 70))
            pub = (today - timedelta(days=days)).isoformat()
            ext = f"D{i:05d}"
            row = {
                "id": f"demo:{ext}", "source": "demo", "ext_id": ext,
                "url": None,
                "title": f"{'Departamento' if pt == 'departamento' else 'Casa'} {dorms}D{baths}B en {c.nombre}"
                         + (" amoblado" if amob else ""),
                "operation": op, "ptype": pt, "is_project": 0, "comuna": c.nombre,
                "barrio": None, "address": f"Calle demo {rnd.randint(100, 9999)}",
                "lat": lat, "lng": lng, "price_value": price, "price_currency": cur,
                "area_util": round(area, 1), "area_total": round(area * 1.06, 1),
                "dorms": dorms, "baths": baths, "parking": parking, "storage": storage,
                "age_years": age, "gastos_comunes_clp": round(area * rnd.uniform(1800, 3200), -3),
                "floor": floor, "published_est": pub, "published_text": f"Publicado hace {days} días",
                "first_seen": (today - timedelta(days=min(days, 30))).isoformat(),
                "last_seen": db.now_iso(), "detail_fetched_at": db.now_iso(),
                "is_demo": 1, "active": 1,
            }
            db.upsert_listing(conn, row)
            # simular rebajas de precio en ~8%
            if rnd.random() < 0.08:
                old = round(price * rnd.uniform(1.04, 1.15), -1)
                conn.execute(
                    "INSERT OR REPLACE INTO price_history(listing_id, seen_at, price_value, price_currency) VALUES(?,?,?,?)",
                    (row["id"], (today - timedelta(days=days + 5)).isoformat() + "T00:00:00+00:00", old, cur),
                )
            created += 1
    return created
