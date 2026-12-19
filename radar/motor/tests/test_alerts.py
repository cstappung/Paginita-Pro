"""Alertas y avisos sin ubicación exacta (sin red ni base real)."""
from __future__ import annotations

import random
import unittest
from datetime import datetime, timedelta, timezone
from unittest import mock

from app import alerts, analysis, db
from tests.test_scraping import DBTest

UF = 40000.0


def ago(days: float) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).replace(microsecond=0).isoformat()


class Base(DBTest):
    def setUp(self):
        super().setUp()
        p = mock.patch.object(analysis, "get_uf", lambda: {"valor": UF, "fecha": "2026-01-01"})
        p.start()
        self.addCleanup(p.stop)
        analysis.invalidate()
        self.addCleanup(analysis.invalidate)

    def put(self, i, price=3000.0, cur="UF", first_seen=None, comuna="Ñuñoa", at=None, **kw):
        d = {"id": f"toctoc:{i}", "source": "toctoc", "ext_id": str(i), "url": f"https://x.cl/{i}", "title": f"Depto {i}",
             "operation": "venta", "ptype": "departamento", "comuna": comuna, "price_value": price, "price_currency": cur,
             "area_util": 50.0 + (i % 7), "dorms": 2, "baths": 1, "lat": -33.45 + i * 0.001, "lng": -70.6, "active": 1,
             "last_seen": at or db.now_iso(), "first_seen": first_seen or ago(60), "is_demo": 0, "is_project": 0, **kw}
        with db.session() as conn:
            db.upsert_listing(conn, d)


class AlertTest(Base):
    def run_alerts(self):
        analysis.invalidate()
        alerts.evaluate()
        return [(e["kind"], e["listing_id"]) for e in sorted(alerts.summary()["events"], key=lambda e: e["id"])]

    def make(self, **kw):
        f = {"op": "venta", "hideOutliers": False, "comunas": ["Ñuñoa"], **kw.pop("filters", {})}
        return alerts.create("Prueba", f, **kw)["id"]

    def test_solo_avisa_de_lo_que_cambia_y_una_vez(self):
        self.put(1)
        self.put(2, comuna="Macul")
        self.make()
        self.assertEqual(self.run_alerts(), [])
        now = datetime.now(timezone.utc).isoformat()
        self.put(3, first_seen=now)
        self.put(4, first_seen=now, comuna="Macul")
        self.assertEqual(self.run_alerts(), [("nuevo", "toctoc:3")])
        self.assertEqual(self.run_alerts(), [("nuevo", "toctoc:3")])

    def test_rebaja_respecto_del_menor_precio_visto(self):
        self.put(1, 3000, at=ago(5))
        self.make()
        self.put(1, 3300, at=ago(4))                       # sube: no se avisa
        self.assertEqual(self.run_alerts(), [])
        self.put(1, 3000, at=ago(3))                       # vuelve al precio de antes: no es rebaja
        self.assertEqual(self.run_alerts(), [])
        self.put(1, 2800, at=ago(2))
        self.assertEqual(self.run_alerts(), [("rebaja", "toctoc:1")])
        e = alerts.summary()["events"][0]
        self.assertEqual((e["prev"], e["price"], e["cur"]), (3000, 2800, "UF"))

    def test_la_variacion_de_la_uf_no_es_rebaja(self):
        self.put(1, 120_000_000, "CLP")
        self.make()
        with mock.patch.object(analysis, "get_uf", lambda: {"valor": UF * 1.1, "fecha": "2026-02-01"}):
            self.assertEqual(self.run_alerts(), [])

    def test_rebaja_que_lo_hace_entrar_al_filtro(self):
        self.put(1, 3300, at=ago(5))
        self.make(filters={"price": [None, 3000]})
        self.put(1, 2900, at=(datetime.now(timezone.utc) + timedelta(seconds=2)).isoformat())
        self.assertEqual(self.run_alerts(), [("rebaja", "toctoc:1")])

    def test_republicado_con_otro_codigo_no_es_nuevo(self):
        self.put(1)
        self.make()
        now = datetime.now(timezone.utc).isoformat()
        same = dict(lat=-33.449, lng=-70.6, area_util=51.0, first_seen=now)
        self.put(100, 3000, **same)
        self.assertEqual(self.run_alerts(), [])
        self.put(101, 2500, **same)                        # igual pero más barato: sí interesa
        self.assertEqual(self.run_alerts(), [("nuevo", "toctoc:101")])

    def test_antiguo_que_pasa_a_cumplir_es_opcional(self):
        self.put(1, parking=0)
        a, b = self.make(filters={"parking": True}), self.make(filters={"parking": True}, others=True)
        self.put(1, parking=1)
        self.run_alerts()
        self.assertEqual([(e["alert_id"], e["kind"]) for e in alerts.summary()["events"]], [(b, "cumple")])
        self.assertNotEqual(a, b)

    def test_favorito_rebajado(self):
        self.put(1, 3000, at=ago(5))
        self.assertEqual(alerts.sync_favs(["toctoc:1", "toctoc:no-existe"], []), ["toctoc:1"])
        self.put(1, 2700, at=ago(1))
        self.assertEqual(self.run_alerts(), [("rebaja", "toctoc:1")])
        self.assertEqual(len(self.run_alerts()), 1)
        self.assertEqual(alerts.status()["unread"], 1)
        alerts.mark_read()
        self.assertEqual(alerts.status()["unread"], 0)
        self.assertEqual(alerts.sync_favs([], ["toctoc:1"]), [])

    def test_una_alerta_rota_no_calla_a_las_demas(self):
        with db.session() as conn:
            conn.execute("INSERT INTO alerts(name, filters, created_at, checked_at) VALUES('mala', '{\"price\": 5}', ?, ?)", (ago(1), ago(1)))
        self.make()
        self.put(1, first_seen=datetime.now(timezone.utc).isoformat())
        self.assertEqual(self.run_alerts(), [("nuevo", "toctoc:1")])

    def test_eliminar_borra_todo_lo_suyo(self):
        a = self.make()
        self.put(1, first_seen=datetime.now(timezone.utc).isoformat())
        self.run_alerts()
        self.assertTrue(alerts.delete(a))
        self.assertEqual((alerts.summary()["alerts"], alerts.summary()["events"]), ([], []))


class LooseLocationTest(Base):
    """Los avisos sin ubicación exacta no fijan precios, pero pueden ser oportunidades."""

    def seed(self):
        rnd = random.Random(1)
        for i in range(1, 81):
            self.put(i, 3000 * rnd.uniform(0.8, 1.2), area_util=50.0)

    def fair(self):
        analysis.invalidate()
        return {k: r["fair_uf_m2"] for k, r in analysis.get_analysis("real")["_recs"].items() if r["exact"]}

    def test_no_influyen_en_los_precios(self):
        self.seed()
        before = self.fair()
        for i in range(200, 230):
            self.put(i, 6000, lat=None, lng=None, area_util=50.0)
        for i in range(300, 330):
            self.put(i, 6000, area_util=50.0, lat=-33.42, extra={"geo": {"precision": "calle"}})
        after = self.fair()
        self.assertEqual(before.keys(), after.keys())
        for k in before:
            self.assertAlmostEqual(before[k], after[k], places=6)

    def test_pueden_ser_oportunidad(self):
        self.seed()
        self.put(200, 2100, lat=None, lng=None, area_util=50.0)
        self.put(201, 2600, lat=None, lng=None, area_util=50.0)     # 13%: no basta sin saber el barrio
        analysis.invalidate()
        r = analysis.get_analysis("real")["_recs"]
        self.assertEqual(r["toctoc:200"]["label"], "oportunidad")
        self.assertNotEqual(r["toctoc:201"]["label"], "oportunidad")


if __name__ == "__main__":
    unittest.main()
