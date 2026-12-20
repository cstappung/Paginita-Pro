"""La diaria sin consultas inútiles (ver el encabezado de app/pipeline.py). Sin red:
python -m unittest discover tests"""
from __future__ import annotations

import json
import threading
import unittest
from datetime import datetime, timedelta, timezone
from unittest import mock

from app import analysis, db, pipeline, scheduler
from app.scrapers import BaseScraper, ChilePropiedadesScraper, Listing
from tests.test_scraping import DBTest, FakeResponse, fake_http


def tarjeta(n: int) -> str:
    return (f'<div id="publication_{n}"><a data-search-traversal-url="/ver-publicacion/venta/providencia/departamento/'
            f'suecia-{n}/{n}" data-search-traversal-title="Depto {n}"></a> UF <i value="5400" valueUnit="3"></i> '
            'Habitaciones: 2 Superficie Total: 61</div>')


class ChilePropiedadesPaginasTest(unittest.TestCase):
    def rutas(self, total: int, paginas: int) -> dict[str, FakeResponse]:
        url = lambda p: ChilePropiedadesScraper.search_url("venta", "departamento", "providencia", p)  # noqa: E731
        return {url(p): FakeResponse(200, f'data-search-traversal-total="{total}" '
                                     + "".join(tarjeta(p * 10 + i) for i in range(min(10, total - p * 10))))
                for p in range(paginas)}

    def test_lee_entero_y_lo_dice(self):
        http = fake_http(self.rutas(25, 3))
        s = ChilePropiedadesScraper(http)
        self.assertEqual(len(list(s.search("venta", "departamento", "providencia", 1))), 25)
        self.assertTrue(s.ultima_completa)
        self.assertEqual(len(http.asked), 3)

    def test_con_tope_no_es_entero(self):
        s = ChilePropiedadesScraper(fake_http(self.rutas(100, 5)))
        self.assertEqual(len(list(s.search("venta", "departamento", "providencia", 1))), 40)    # 4 páginas
        self.assertFalse(s.ultima_completa)

    def test_on_page_false_corta(self):
        http = fake_http(self.rutas(25, 3))
        s = ChilePropiedadesScraper(http)
        list(s.search("venta", "departamento", "providencia", 1, on_page=lambda **k: False))
        self.assertEqual((len(http.asked), s.ultima_completa), (1, False))


class ReintentosTest(unittest.TestCase):
    def test_un_solo_intento_para_un_portal_que_bloqueo(self):
        http = fake_http({"https://a.cl/x": FakeResponse(403)})
        http.reintentos["a.cl"] = 1
        self.assertEqual(http.fetch("https://a.cl/x").status, "blocked")
        self.assertEqual(len(http.asked), 1)


class Paginado(BaseScraper):
    """Portal falso con páginas de ids; `completo`: si leer todas las páginas es leer el listado entero."""
    source = "toctoc"
    supports_projects = False
    ficha_sin_portal = False
    details_optional = True
    paginas: list[list[str]] = []
    total: int | None = None
    completo = True
    fail = False
    pedidas: list[int] = []
    inspected: list[str] = []
    hilos: set[str] = set()

    def search(self, operation, ptype, comuna_slug, max_pages, on_page=None, segment="todas"):
        self.ultima_completa = False
        tope = max_pages * 4
        for i, ids in enumerate(self.paginas[:tope]):
            self.pedidas.append(i)
            if self.fail:                       # el portal no respondió: nada en esta página
                self.http._tl.failures = 1
                return
            for x in ids:
                yield Listing(source=self.source, ext_id=x, operation=operation, ptype=ptype, comuna="Providencia",
                              url=f"https://t/{x}", price_value=100.0, price_currency="UF", area_util=50.0)
            if on_page and on_page(url="u", page=i, new=len(ids), total=self.total) is False:
                return
        self.ultima_completa = self.completo and len(self.paginas) <= tope

    def inspect(self, listing, verify=False):
        self.inspected.append(listing["ext_id"])
        self.hilos.add(threading.current_thread().name)
        return "partial", {"lat": -33.4, "lng": -70.6, "detail_fetched_at": db.now_iso()}


def ids(a: int, b: int) -> list[str]:
    return [str(i) for i in range(a, b)]


class DiariaTest(DBTest):
    def setUp(self):
        super().setUp()
        self.S = type("S", (Paginado,), {"pedidas": [], "inspected": [], "hilos": set(), "paginas": [ids(0, 10)]})
        for p in (mock.patch.dict(pipeline.SCRAPERS, {"toctoc": self.S}),
                  mock.patch.object(analysis, "priority_ids", return_value=set())):
            p.start()
            self.addCleanup(p.stop)

    def run_it(self, **kw):
        args = dict(comunas=["providencia"], operaciones=["venta"], tipos=["departamento"], segmentos=["usadas"],
                    max_pages=1, source="toctoc", min_delay=0, max_delay=0, skip_hours=0, fetch_details=False,
                    state=pipeline.ScrapeState())
        return pipeline.run_scrape(**{**args, **kw})

    def log(self):
        with db.session() as c:
            return [dict(r) for r in c.execute("SELECT * FROM scrape_log ORDER BY rowid")]

    # ---- 1. cortar al toparse con conocidos
    def test_corta_cuando_la_mitad_de_la_pagina_ya_se_conocia(self):
        self.S.total = 1000
        self.S.paginas = [ids(0, 10), ids(10, 20), ids(20, 30), ids(30, 40)]
        self.run_it(parar_en_conocidos=True)
        self.assertEqual(self.S.pedidas, [0, 1, 2, 3])          # todo nuevo: sigue hasta el tope
        self.S.pedidas.clear()
        self.S.paginas = [ids(100, 102) + ids(0, 8), ids(8, 18), ids(18, 28), ids(28, 38)]
        res = self.run_it(parar_en_conocidos=True)
        self.assertEqual(self.S.pedidas, [0])
        self.assertEqual((res["counters"]["nuevos"], res["counters"]["cortadas"]), (2, 1))
        ultimo = self.log()[-1]
        self.assertEqual((ultimo["fin"], json.loads(ultimo["por_pagina"]), ultimo["paginas"]), ("conocidos", [2], 1))

    def test_un_destacado_conocido_no_corta(self):
        self.S.total = 1000
        self.run_it()
        self.S.pedidas.clear()
        self.S.paginas = [["0"] + ids(50, 59), ids(60, 70)]
        self.run_it(parar_en_conocidos=True)
        self.assertEqual(self.S.pedidas, [0, 1])

    def test_listado_chico_se_lee_entero(self):
        self.S.total = 30
        self.S.paginas = [ids(0, 10), ids(10, 20), ids(20, 30)]
        self.run_it()
        self.S.pedidas.clear()
        self.run_it(parar_en_conocidos=True)
        self.assertEqual(self.S.pedidas, [0, 1, 2])
        self.assertEqual(self.log()[-1]["fin"], "completa")

    def test_sin_la_opcion_lee_todo(self):
        self.S.total = 1000
        self.S.paginas = [ids(0, 10), ids(10, 20)]
        self.run_it()
        self.S.pedidas.clear()
        self.run_it()
        self.assertEqual(self.S.pedidas, [0, 1])

    # ---- 3. baja por ausencia
    def activo(self, i):
        return self.row(f"toctoc:{i}")["active"]

    def test_baja_a_la_segunda_ausencia_en_un_listado_entero(self):
        self.run_it()
        self.S.paginas = [ids(0, 3) + ids(4, 10)]
        res = self.run_it(baja_por_ausencia=True)
        self.assertEqual((self.activo(3), self.row("toctoc:3")["ausencias"], res["counters"]["ausentes"]), (1, 1, 0))
        res = self.run_it(baja_por_ausencia=True)
        self.assertEqual((self.activo(3), res["counters"]["ausentes"], res["counters"]["bajas"]), (0, 1, 1))
        self.assertIn("listado completo", self.row("toctoc:3")["inactive_reason"])
        self.S.paginas = [ids(0, 10)]                       # reaparece: vuelve y sin ausencias
        self.run_it(baja_por_ausencia=True)
        self.assertEqual((self.activo(3), self.row("toctoc:3")["ausencias"]), (1, 0))

    def test_verlo_en_otra_lectura_borra_la_ausencia(self):
        self.run_it()
        self.S.paginas = [ids(0, 3) + ids(4, 10)]
        self.run_it(baja_por_ausencia=True)
        self.S.paginas = [ids(0, 10)]
        self.S.completo = False                             # lectura parcial que igual lo ve
        self.run_it(baja_por_ausencia=True)
        self.S.completo = True
        self.S.paginas = [ids(0, 3) + ids(4, 10)]
        self.run_it(baja_por_ausencia=True)
        self.assertEqual(self.activo(3), 1)                 # cuenta de nuevo desde 1

    def test_sin_listado_entero_no_hay_ausencias(self):
        self.run_it()
        self.S.completo = False
        self.S.paginas = [ids(0, 3)]
        for _ in range(3):
            self.run_it(baja_por_ausencia=True)
        self.assertEqual(self.activo(9), 1)

    def test_si_faltan_demasiados_no_se_toca_nada(self):
        self.run_it()
        self.S.paginas = [ids(0, 2)]
        for _ in range(3):
            self.run_it(baja_por_ausencia=True)
        self.assertEqual(sum(self.activo(i) for i in range(10)), 10)

    def test_corte_por_conocidos_no_cuenta_como_entero(self):
        self.S.total = 1000
        self.S.paginas = [ids(0, 10), ids(10, 20)]
        self.run_it()
        self.S.paginas = [ids(0, 10)]                       # el 10..19 no se alcanza a ver
        for _ in range(2):
            self.run_it(parar_en_conocidos=True, baja_por_ausencia=True)
        self.assertEqual(self.activo(15), 1)

    # ---- 2. búsquedas quietas
    def envejecer(self, dias):
        viejo = (datetime.now(timezone.utc) - timedelta(days=dias)).isoformat()
        with db.session() as c:
            c.execute("UPDATE listings SET first_seen=?", (viejo,))

    def test_quieta_se_revisa_cada_pocos_dias(self):
        self.run_it()
        self.envejecer(30)                                  # sin avisos nuevos en 14 días
        self.S.pedidas.clear()
        res = self.run_it(quietas_dias=4)
        self.assertEqual((self.S.pedidas, res["counters"]["quietas"]), ([], 1))
        self.assertEqual(self.log()[-1]["fin"], "quieta")
        with db.session() as c:
            c.execute("UPDATE scrape_combos SET last_at=?",
                      ((datetime.now(timezone.utc) - timedelta(days=5)).isoformat(),))
        self.run_it(quietas_dias=4)
        self.assertEqual(self.S.pedidas, [0])               # pasaron los 4 días

    def test_con_movimiento_va_a_diario(self):
        self.run_it()                                       # 10 nuevos hoy
        self.S.pedidas.clear()
        self.run_it(quietas_dias=4)
        self.assertEqual(self.S.pedidas, [0])

    def test_quieta_que_fallo_no_se_salta(self):
        self.S.fail = True
        self.run_it()
        self.envejecer(30)
        self.S.fail = False
        self.S.pedidas.clear()
        self.run_it(quietas_dias=4)
        self.assertEqual(self.S.pedidas, [0])

    # ---- 5. portal bloqueado la vez anterior
    def test_bloqueado_antes_se_prueba_una_sola_vez(self):
        self.S.fail = True
        self.S.base = "https://www.toctoc.com"
        db.set_meta("source_health", {"toctoc": {"nivel": "bloqueado"}})
        st = pipeline.ScrapeState()
        self.run_it(comunas=["providencia", "nunoa", "santiago", "macul"], state=st)
        self.assertEqual(len(self.S.pedidas), 1)
        self.assertEqual(st.sources["toctoc"]["status"], "blocked")
        db.set_meta("source_health", {"toctoc": {"nivel": "ok"}})
        self.S.pedidas.clear()
        self.run_it(comunas=["providencia", "nunoa", "santiago", "macul"])
        self.assertEqual(len(self.S.pedidas), pipeline.MAX_FAILED)

    # ---- 4. ubicaciones en su propio hilo
    def test_ubicaciones_en_otro_hilo_y_terminan_antes_del_fin(self):
        self.S.ficha_sin_portal = True
        res = self.run_it(fetch_details=True, geo_aparte=True)
        self.assertEqual((sorted(self.S.inspected, key=int), self.S.hilos), (ids(0, 10), {"geo"}))
        self.assertEqual(res["counters"]["fichas"], 10)
        self.assertIsNotNone(self.row("toctoc:5")["lat"])

    def test_sin_geo_aparte_va_en_el_hilo_del_portal(self):
        self.S.ficha_sin_portal = True
        self.run_it(fetch_details=True)
        self.assertEqual(self.S.hilos, {"scrape-toctoc"})

    # ---- 6. registro por búsqueda
    def test_registro_por_busqueda(self):
        self.S.total = 1000
        self.S.paginas = [ids(0, 10), ids(10, 20)]
        self.run_it()
        r = self.log()[-1]
        self.assertEqual((r["source"], r["comuna"], r["paginas"], r["avisos"], r["nuevos"], r["total_portal"], r["fin"]),
                         ("toctoc", "providencia", 2, 20, 20, 1000, "completa"))
        self.assertEqual(json.loads(r["por_pagina"]), [10, 10])


class PayloadTest(unittest.TestCase):
    def test_la_diaria_usa_las_medidas(self):
        p = scheduler.payload()
        self.assertTrue(p["parar_en_conocidos"] and p["baja_por_ausencia"] and p["geo_aparte"])
        self.assertEqual((p["quietas_dias"], p["verify"]), (4, 100))


if __name__ == "__main__":
    unittest.main()
