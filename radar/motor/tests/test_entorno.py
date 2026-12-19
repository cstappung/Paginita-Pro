"""Seguridad, riesgos, precio pagado y metro futuro (sin red, con datos inventados)."""
from __future__ import annotations

import unittest
from unittest import mock

import numpy as np

from app import alerts, analysis, db, entorno
from tests.test_alerts import Base

LAT, LNG = -33.45, -70.60


def box(dlat, dlng, r=0.002):
    la, ln = LAT + dlat, LNG + dlng
    return {"type": "Polygon", "coordinates": [[[ln - r, la - r], [ln + r, la - r], [ln + r, la + r], [ln - r, la + r], [ln - r, la - r]]]}


FAKE = {
    "delitos": {"at": "2026-01-01T00:00:00+00:00", "desde": "2025-10-01", "hasta": "2025-12-31",
                "cells": [[LAT, LNG, 50, 10, 10, 100], [LAT + 0.05, LNG, 1, 0, 1, 2]]},
    "poblacion": {"at": "x", "mz": [[LAT, LNG, 3000], [LAT + 0.05, LNG, 3000]]},
    "riesgos": {"at": "x", "areas": [
        ["inundacion", 2, "Zona inundable de nivel alto", "Estudio", box(0, 0)],
        ["inundacion", 3, "Área de riesgo de inundación normada", "PRMS", box(0, 0, 0.001)],
        ["sismo", 1, "Mala respuesta", "Estudio", box(0.01, 0)]],
        "quebradas": [["Macul", 40.0, {"type": "LineString", "coordinates": [[LNG - 0.01, LAT + 0.03], [LNG + 0.01, LAT + 0.03]]}]],
        "falla": [{"type": "LineString", "coordinates": [[LNG + 0.05, LAT - 0.1], [LNG + 0.05, LAT + 0.1]]}]},
    "planos": {"at": "x", "zonas": [["PRC X", "Z-1", "Grande", {}, box(0, 0, 0.01)], ["PRC X", "Z-2", "Chica", {"pisos": "5"}, box(0, 0)]]},
    "metro": {"at": "x", "estaciones": [{"n": "Futura", "lat": LAT, "lng": LNG, "anio": 2030, "lin": "Línea 9", "obra": False}]},
    "pagado": {"at": "x", "tipos": {"departamento": {
        "url": "u", "ventana": {"desde": "2025-04-01", "hasta": "2026-03-31"},
        "antiguedad": ["Antes de 1980", "1981 a 2000", "2001 a 2010", "2011 a 2020", "Desde 2021"],
        "tamano": ["Hasta 45 m²", "46 a 65 m²"], "rangos": [[0, 45], [46, 65]],
        "comunas": {"Ñuñoa": {
            "u": {"s": {"*|*": [100, 40, 50, 60], "*|46 a 65 m²": [60, 45, 55, 65], "2011 a 2020|*": [40, 50, 58, 70]}, "var": 1.0, "h": [], "pm": 1, "m2": 1},
            "n": {"s": {"*|*": [90, 70, 80, 90]}, "var": 2.0, "h": [], "pm": 1, "m2": 1}}}}}},
}


class EntornoBase(Base):
    def setUp(self):
        super().setUp()
        p = mock.patch.object(entorno, "_mem", dict(FAKE))
        p.start()
        self.addCleanup(p.stop)


class RiesgoTest(EntornoBase):
    def test_se_queda_con_el_peor_de_cada_tipo(self):
        inside, edge, sismo, none = entorno.hazards([LAT, LAT + 0.0015, LAT + 0.01, LAT - 0.05], [LNG] * 4)
        self.assertEqual([(r[0], r[1]) for r in inside], [("inundacion", 3)])
        self.assertEqual([(r[0], r[1]) for r in edge], [("inundacion", 2)])
        self.assertEqual([(r[0], r[1]) for r in sismo], [("sismo", 1)])
        self.assertEqual(none, [])

    def test_quebrada_y_falla_segun_distancia(self):
        m = 1 / 110540.0
        faja, cerca, lejos = entorno.hazards([LAT + 0.03 + 30 * m, LAT + 0.03 + 100 * m, LAT + 0.03 + 200 * m], [LNG] * 3)
        self.assertEqual([(r[0], r[1]) for r in faja], [("quebrada", 3)])
        self.assertEqual([(r[0], r[1]) for r in cerca], [("quebrada", 1)])
        self.assertEqual(lejos, [])
        deg = 1 / entorno.KX
        h = entorno.hazards([LAT - 0.05] * 3, [LNG + 0.05 + d * deg for d in (300, 1000, 2000)])
        self.assertEqual([[r[1] for r in x] for x in h], [[2], [1], []])

    def test_un_estudio_nunca_es_riesgo_oficial(self):
        self.assertEqual(entorno._r_flujos({"CLASE_PELI": "Alto", "TIPO_DE_FE": "Flujo de detritos"})[1], 2)
        self.assertEqual(entorno._r_inund({"RANGOS": "alto"})[1], 2)
        self.assertIsNone(entorno._r_flujos({"CLASE_PELI": "Bajo o nula", "TIPO_DE_FE": "Crecidas fluviales"}))
        self.assertEqual(entorno._r_prc({"NOMBRE": "R-4 Remoción", "CAT": "REMOCIÓN EN MASA", "COMUNA": "X"})[:2], ("remocion", 3))

    def test_zona_del_plan_la_mas_especifica(self):
        self.assertEqual(entorno.zoning(LAT, LNG)["zona"], "Z-2")
        self.assertEqual(entorno.zoning(LAT + 0.005, LNG)["zona"], "Z-1")
        self.assertIsNone(entorno.zoning(LAT + 0.2, LNG))


class SeguridadTest(EntornoBase):
    def test_mas_delitos_cerca_es_menos_seguro(self):
        s = entorno.safety([LAT, LAT + 0.05, LAT - 0.1], [LNG] * 3, ["Ñuñoa"] * 3)["total"]
        self.assertTrue(s[0] < s[1] < s[2])
        self.assertTrue(((s >= 0) & (s <= 100)).all())

    def test_la_densidad_conserva_la_cantidad(self):
        """Sumar la densidad sobre toda la zona devuelve los casos de la fuente."""
        step = 50.0
        g = np.arange(-900, 901, step)
        la = LAT + np.repeat(g, len(g)) / entorno.KY
        ln = LNG + np.tile(g, len(g)) / entorno.KX
        total = entorno.crime_density(la, ln)[:, 0].sum() / entorno.CIRCLE_KM2 * (step / 1000) ** 2
        self.assertAlmostEqual(total, 50, delta=1.5)

    def test_todas_las_comunas_tienen_indice(self):
        cc = entorno.crime_comunas()
        self.assertEqual(cc["n"], 35)
        self.assertTrue(all(0 <= c["indice"] <= 100 for c in cc["comunas"].values()))


class PagadoTest(EntornoBase):
    def test_elige_el_segmento_mas_parecido(self):
        ref = lambda **k: entorno.paid_ref("departamento", "Ñuñoa", k.get("proj", False), k.get("age"), k.get("area", 50))
        self.assertEqual(ref()["med"], 55)                       # sin antigüedad: por tamaño
        self.assertEqual(ref(age=10)["med"], 58)                 # con antigüedad
        self.assertEqual(ref(area=40)["med"], 50)                # sin dato para ese tamaño: toda la comuna
        self.assertEqual(ref(proj=True)["med"], 80)
        self.assertIsNone(entorno.paid_ref("departamento", "Macul", False, None, 50))
        self.assertIsNone(entorno.paid_ref("casa", "Ñuñoa", False, None, 50))


class AnalisisTest(EntornoBase):
    def get(self):
        analysis.invalidate()
        return {l["id"]: l for l in analysis.get_analysis("real")["listings"]}

    def test_sin_ubicacion_exacta_no_se_evalua_el_entorno(self):
        self.put(0)
        self.put(1, lat=None, lng=None)
        self.put(2, lat=LAT, lng=LNG, extra={"geo": {"precision": "calle"}})
        L = self.get()
        self.assertEqual(L["toctoc:0"]["risk"], 3)
        self.assertIsNotNone(L["toctoc:0"]["seg"])
        for i in (1, 2):
            l = L[f"toctoc:{i}"]
            self.assertEqual((l["seg"], l["risk"], l["fmetro_m"]), (None, None, None))
            self.assertIsNotNone(l["paid"])
        d = analysis.listing_detail("toctoc:1", "real")["entorno"]
        self.assertNotIn("riesgos", d)
        self.assertIn("comuna", d)

    def test_los_filtros_no_esconden_lo_que_no_se_puede_evaluar(self):
        self.put(0)
        self.put(1, lat=None, lng=None)
        self.put(2, lat=LAT - 0.05)
        L = self.get()
        ok = lambda **f: {i for i, l in L.items() if alerts.matcher({"hideOutliers": False, **f}, 40000.0)(l)}
        self.assertEqual(ok(riskMax=2), {"toctoc:1", "toctoc:2"})
        self.assertIn("toctoc:1", ok(segMin=70))
        self.assertNotIn("toctoc:0", ok(segMin=70))
        self.assertEqual(ok(futMetro=True), {"toctoc:0"})
        self.assertEqual(ok(onlyPaid=True), set())
        self.assertEqual(len(ok()), 3)

    def test_foto_diaria_de_precios(self):
        for i in range(12):
            self.put(i, 2500 + i * 10)
        analysis.invalidate()
        self.assertEqual(analysis.save_snapshot(), 1)
        self.assertEqual(analysis.save_snapshot(), 1)            # el mismo día se reemplaza
        h = db.price_stats()["Ñuñoa|venta|departamento"]
        self.assertEqual((len(h), h[0][1]), (1, 12))

    def test_respuesta_sin_campos_vacios(self):
        self.put(1, lat=None, lng=None)
        analysis.invalidate()
        l = analysis.public_payload(analysis.get_analysis("real"))["listings"][0]
        self.assertNotIn("lat", l)
        self.assertIs(l["exact"], False)


class DescargaTest(unittest.TestCase):
    def test_si_una_fuente_falla_se_conserva_lo_anterior(self):
        import tempfile
        from pathlib import Path

        def boom():
            raise ValueError("caída")
        old = {"at": "2020-01-01T00:00:00+00:00", "estaciones": []}
        with tempfile.TemporaryDirectory() as tmp, mock.patch.object(entorno, "DIR", Path(tmp)), \
                mock.patch.object(entorno, "_mem", {"metro": old}), \
                mock.patch.object(entorno, "_state", {"loading": None, "errors": {}, "tried": {}}), \
                mock.patch.dict(entorno.SOURCES, {"metro": (boom, 30, "Metro")}):
            self.assertTrue(entorno._expired("metro"))
            entorno.refresh(["metro"])
            self.assertIs(entorno.data("metro"), old)
            self.assertIn("caída", entorno.status()["fuentes"]["metro"]["error"])


if __name__ == "__main__":
    unittest.main()
