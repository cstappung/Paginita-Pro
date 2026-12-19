"""Versión sin servidor: que los datos comprimidos vuelvan iguales y no salgan datos de personas."""
from __future__ import annotations

import unittest

from app import exportar


def expand(c: dict) -> list:
    """Lo mismo que hace colabtex/src/radar/estatico.js"""
    return [None if v is None else c["d"][v] if "d" in c else bool(v) if c.get("b") else v for v in c["v"]]


class ColumnaTest(unittest.TestCase):
    def test_ida_y_vuelta(self):
        for vals in (["a", "b", None, "a", "a", "b"], ["x", "y"], [1.0, 2.5, None], [True, False, None],
                     [[{"id": "a"}], None], [None, None]):
            self.assertEqual(expand(exportar.column(vals)), vals)

    def test_linea_en_diferencias(self):
        geom = [{"lat": -33.4, "lon": -70.6}, {"lat": -33.41, "lon": -70.6}, {"lat": -33.41, "lon": -70.59}]
        self.assertEqual(exportar._line(geom, 1e-5), [-3340000, -7060000, -1000, 0, 0, 1000])

    def test_no_publica_fotos_ni_quien_vende(self):
        self.assertLessEqual({"img", "seller"}, exportar.SKIP)
        for t in ("Depto +56 9 1234 5678", "Depto 912345678", "Depto ana.p@corredora.cl"):
            self.assertEqual(exportar.no_contact(t), "Depto")
        for t in ("Casa 140 m2 UF 9.500", "Av. Macul 2990, depto 1204", "$ 912.345.678"):
            self.assertEqual(exportar.no_contact(t), t)


    # En Paginita Pro no viene web/: la interfaz es radar.html del sitio y solo se exportan los datos
    # (build(solo_datos=True), que usa nube.py). Por eso no está la prueba de la página completa.


if __name__ == "__main__":
    unittest.main()
