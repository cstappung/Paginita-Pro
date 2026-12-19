"""Pruebas sin red ni base real:  python -m unittest discover tests"""
from __future__ import annotations

import json
import logging
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest import mock

from app import analysis, db, health, pipeline, scheduler
from app.scrapers import (BaseScraper, ChilePropiedadesScraper, Listing, PoliteSession, PortalInmobiliarioScraper,
                          SourceBlocked, StopRequested, TocTocScraper, YapoScraper)
from app.scrapers.base import Page, RobotsRules, parse_number
from app.scrapers.toctoc import parse_description

logging.disable(logging.CRITICAL)


# ================================================================== red simulada
class FakeResponse:
    def __init__(self, status=200, body="", location=None):
        self.status_code, self.text = status, body
        self.content = body.encode()
        self.ok = status < 400
        self.headers = {"Location": location} if location else {}
        self.is_redirect = bool(location) and status in (301, 302, 303, 307, 308)


def fake_http(routes: dict[str, FakeResponse]) -> PoliteSession:
    """PoliteSession real, con respuestas fijas en vez de red y sin pausas."""
    http = PoliteSession(0, 0)
    http.asked = []
    http._sleep_interruptible = lambda s: None
    original = http._host

    def _host(url):
        key, h = original(url)

        def get(u, **kw):
            if not u.endswith("robots.txt"):
                http.asked.append(u)
            return routes.get(u) or FakeResponse(404)
        h.session = mock.Mock(get=get)
        return key, h
    http._host = _host
    return http


class FetchTest(unittest.TestCase):
    def test_ok_y_404(self):
        http = fake_http({"https://a.cl/x": FakeResponse(200, "hola")})
        self.assertEqual(http.fetch("https://a.cl/x").text, "hola")
        self.assertEqual(http.fetch("https://a.cl/nada").status, "gone")

    def test_redireccion_al_mismo_sitio_se_sigue_y_se_cuenta(self):
        http = fake_http({"https://a.cl/x": FakeResponse(301, location="https://www.a.cl/y"),
                          "https://www.a.cl/y": FakeResponse(200, "ok")})
        self.assertEqual(http.fetch("https://a.cl/x").text, "ok")
        self.assertEqual(http.requests_made, 2)

    def test_redireccion_a_otro_sitio_no_se_sigue(self):
        http = fake_http({"https://a.cl/x": FakeResponse(302, location="https://otro.cl/y")})
        self.assertEqual(http.fetch("https://a.cl/x").status, "error")
        self.assertEqual(http.asked, ["https://a.cl/x"])

    def test_avisos_terminados_por_redireccion(self):
        for loc in ("https://listado.mercadolibre.cl/z#redirectedFromVip=1", "/algo?addeletedid=99"):
            http = fake_http({"https://a.cl/x": FakeResponse(302, location=loc)})
            self.assertEqual(http.fetch("https://a.cl/x").status, "gone")
            self.assertEqual(len(http.asked), 1)

    def test_muro_de_verificacion_no_se_elude(self):
        http = fake_http({"https://a.cl/x": FakeResponse(302, location="https://a.cl/gz/account-verification?go=x")})
        for _ in range(3):
            self.assertEqual(http.fetch("https://a.cl/x").status, "blocked")
        with self.assertRaises(SourceBlocked):
            http.fetch("https://a.cl/x")
        self.assertEqual(set(http.asked), {"https://a.cl/x"})

    def test_403_repetido_es_bloqueo(self):
        http = fake_http({"https://a.cl/x": FakeResponse(403)})
        self.assertIsNone(http.get("https://a.cl/x"))
        self.assertEqual(http.failures, 1)

    def test_robots(self):
        http = fake_http({"https://a.cl/robots.txt": FakeResponse(200, "User-agent: *\nDisallow: /no\n")})
        self.assertEqual(http.fetch("https://a.cl/no/x").status, "robots")
        self.assertEqual(http.asked, [])
        r = RobotsRules("User-agent: *\nDisallow: /*?page=\nAllow: /ok$\nCrawl-delay: 2")
        self.assertFalse(r.allowed("/a?page=2"))
        self.assertEqual(r.crawl_delay, 2)


# ================================================================== lectura de cada portal
def yapo_html(**over) -> str:
    ad = {"allowContactByForm": True, "id": 77, "vertical": "realestate", "active": True, "title": "Depto 2D",
          "link": "/depto/77", "price_value": 5000, "price_symbol": "UF", "regionName": "Providencia",
          "location": {"lat": -33.43, "lon": -70.61}, "square": 60, "rooms": 2, "bathrooms": 1, "age": 2015,
          "maintenanceCost": {"amount": {"value": 120000}}, "dateCreated": "$D2026-10-01T00:00:00.000Z", **over}
    payload = json.dumps(ad, separators=(",", ":")) + '"total":1,"page":1,"itemsPerPage":20,"totalPages":1'
    return f"<script>self.__next_f.push([1,{json.dumps(payload)}])</script>"


def toctoc_html(data) -> str:
    body = {"props": {"pageProps": {"initialState": {"property": {"property": {"data": data}}}}}}
    return f'<title>x</title><script id="__NEXT_DATA__" type="application/json">{json.dumps(body)}</script>'


class ParserTest(unittest.TestCase):
    def test_numeros_chilenos(self):
        self.assertEqual([parse_number(x) for x in ("1.234,5", "120.000", "82.5", "", None)],
                         [1234.5, 120000, 82.5, None, None])

    def test_descripcion(self):
        f, _ = parse_description("Piso 8, gastos comunes $95.000, 2 estacionamientos, sin bodega, 12 años de antigüedad",
                                 datetime.now(timezone.utc))
        self.assertEqual((f["floor"], f["gastos_comunes_clp"], f["parking"], f["storage"], f["age_years"]),
                         (8, 95000, 2, 0, 12))

    def test_yapo(self):
        url = YapoScraper.search_url("venta", "departamento", "providencia", 1)
        self.assertIn("apartamentos.2/region-metropolitana-providencia",
                      YapoScraper.search_url("venta", "departamento", "providencia", 2))
        got = list(YapoScraper(fake_http({url: FakeResponse(200, yapo_html())})).search("venta", "departamento", "providencia", 1))
        self.assertEqual(len(got), 1)
        x = got[0]
        self.assertEqual((x.ext_id, x.price_value, x.price_currency, x.area_util, x.dorms, x.lat, x.gastos_comunes_clp, x.comuna),
                         ("77", 5000, "UF", 60, 2, -33.43, 120000, "Providencia"))
        self.assertEqual(x.age_years, datetime.now(timezone.utc).year - 2015)
        # inactivos y de otra comuna no entran
        for over in ({"active": False}, {"regionName": "Maipú"}):
            s = YapoScraper(fake_http({url: FakeResponse(200, yapo_html(**over))}))
            self.assertEqual(list(s.search("venta", "departamento", "providencia", 1)), [])

    def test_yapo_vigencia(self):
        s, row = YapoScraper(None), {"ext_id": "77"}
        self.assertEqual(s.page_state(yapo_html(), row), "alive")
        self.assertEqual(s.page_state(yapo_html(active=False), row), "gone")
        self.assertEqual(s.page_state("<html>otra cosa</html>", row), "unknown")

    def test_portal_inmobiliario(self):
        card = {"polycard": {"metadata": {"id": "MLC123", "url": "portalinmobiliario.com/MLC-123-depto-_JM#x"}, "components": [
            {"id": "price", "type": "price", "price": {"current_price": {"value": 4200, "currency": "CLF"}}},
            {"id": "title", "type": "title", "title": {"text": "Depto"}},
            {"id": "attributes_list", "type": "attributes_list",
             "attributes_list": {"texts": ["2 dormitorios", "1 baño", "55 m² útiles"]}},
            {"id": "location", "type": "location", "location": {"text": "Los Leones 10, Pedro de Valdivia, Providencia"}}]}}
        url = PortalInmobiliarioScraper.search_url("venta", "departamento", "providencia", 0, "usadas")
        s = PortalInmobiliarioScraper(fake_http({url: FakeResponse(200, "1 resultados " + json.dumps(card, separators=(",", ":"), ensure_ascii=False))}))
        x, = s.search("venta", "departamento", "providencia", 1, segment="usadas")
        self.assertEqual(x.url, "https://www.portalinmobiliario.com/MLC-123-depto-_JM")
        self.assertEqual((x.price_value, x.price_currency, x.area_util, x.dorms, x.baths, x.barrio),
                         (4200, "UF", 55, 2, 1, "Pedro de Valdivia"))

    def test_portal_inmobiliario_ficha(self):
        s, row = PortalInmobiliarioScraper(None), {"ext_id": "MLC123", "extra": None}
        ficha = ('"status":"active" "latitude":"-33.42","longitude":"-70.60" "id":"Antigüedad","text":"8 años" '
                 '"id":"Gastos comunes","text":"90.000 CLP" "id":"Superficie útil","text":"55 m²"')
        self.assertEqual(s.page_state(ficha, row), "alive")
        d = s.parse_detail(ficha, row)
        self.assertEqual((d["lat"], d["age_years"], d["gastos_comunes_clp"], d["area_util"]), (-33.42, 8, 90000, 55))
        pausada = '"id":"item_status_message","type":"ui_message","state":"VISIBLE","body":{"text":"Publicación pausada"}'
        self.assertEqual(s.page_state(pausada, row), "gone")
        # la página de verificación de Mercado Libre menciona el aviso, pero no es una ficha
        self.assertEqual(s.page_state("<title>Mercado Libre</title> go=MLC-123", row), "unknown")

    def test_toctoc(self):
        res = [{"hashId": "h1", "tipoOperacion": "Venta usado", "precios": [{"prefix": "UF", "value": "6.500"}],
                "superficie": ["70,5"], "dormitorios": ["3"], "bannos": ["2"], "latitud": -33.4, "longitud": -70.6,
                "titulo": "Depto, Suecia 100", "urlFicha": "https://www.toctoc.com/h1", "horasPublicado": 48}]
        page = {"props": {"pageProps": {"propiedades": {"results": res, "total": 900}}}}
        url = TocTocScraper.search_url("venta", "departamento", "providencia")
        s = TocTocScraper(fake_http({url: FakeResponse(200, f'<script id="__NEXT_DATA__">{json.dumps(page)}</script>')}))
        x, = s.search("venta", "departamento", "providencia", 1, segment="usadas")
        self.assertEqual((x.price_value, x.area_util, x.dorms, x.address, x.lat), (6500, 70.5, 3, "Suecia 100", -33.4))

    def test_toctoc_ficha(self):
        s, row = TocTocScraper(None), {"ext_id": "h1", "extra": "{}"}
        html = toctoc_html({"characteristics": [{"name": "Año de construcción:", "value": "2009"}, {"name": "Piso", "value": "0"}]})
        self.assertEqual(s.page_state(html, row), "alive")
        d = s.parse_detail(html, row)
        self.assertEqual(d["age_years"], datetime.now(timezone.utc).year - 2009)
        self.assertNotIn("floor", d)     # "0" es "no informado"
        self.assertEqual(s.page_state("<title>Propiedad no disponible</title>", row), "gone")
        self.assertEqual(s.page_state("<title>Mantención</title>", row), "unknown")

    def test_chilepropiedades(self):
        card = ('<div id="publication_42"><a data-search-traversal-url="/ver-publicacion/venta/providencia/departamento/suecia-2257/42" '
                'data-search-traversal-title="Depto Suecia"></a><h3>Venta / Departamento / Providencia</h3> UF '
                '<i value="5400" valueUnit="3"></i> Habitaciones: 2 Baños: 1 Superficie Total: 61 10/09/2026</div>')
        url = ChilePropiedadesScraper.search_url("venta", "departamento", "providencia", 0)
        s = ChilePropiedadesScraper(fake_http({url: FakeResponse(200, 'data-search-traversal-total="1" ' + card)}))
        x, = s.search("venta", "departamento", "providencia", 1)
        self.assertEqual((x.ext_id, x.price_value, x.price_currency, x.area_util, x.dorms, x.address, x.published_est),
                         ("42", 5400, "UF", 61, 2, "Suecia 2257", "2026-09-10"))

        # los precios en pesos vienen en notación científica desde 10 millones
        pesos = card.replace('value="5400" valueUnit="3"', 'value="1.25E8" valueUnit="1"')
        s = ChilePropiedadesScraper(fake_http({url: FakeResponse(200, 'data-search-traversal-total="1" ' + pesos)}))
        x, = s.search("venta", "departamento", "providencia", 1)
        self.assertEqual((x.price_value, x.price_currency), (125_000_000, "CLP"))

        # destacado: la palabra "Venta" en el título y la fecha con "/" no confunden la comuna
        dest = card.replace("<h3>", "Venta urgente, Destacado 01/12/2026 <h3>")
        s = ChilePropiedadesScraper(fake_http({url: FakeResponse(200, 'data-search-traversal-total="1" ' + dest)}))
        self.assertEqual(len(list(s.search("venta", "departamento", "providencia", 1))), 1)
        otra = card.replace("venta/providencia/", "venta/nunoa/")
        s = ChilePropiedadesScraper(fake_http({url: FakeResponse(200, 'data-search-traversal-total="1" ' + otra)}))
        self.assertEqual(list(s.search("venta", "departamento", "providencia", 1)), [])

    def test_inspect_distingue_baja_de_falla(self):
        row = {"ext_id": "h1", "url": "https://www.toctoc.com/h1", "extra": None}
        self.assertEqual(TocTocScraper(fake_http({})).inspect(row)[0], "gone")
        self.assertEqual(TocTocScraper(fake_http({row["url"]: FakeResponse(500)})).inspect(row)[0], "unknown")


# ================================================================== pipeline con base temporal
class DBTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        p = mock.patch.object(db, "DB_PATH", Path(self.tmp.name) / "t.db")
        p.start()
        self.addCleanup(self.tmp.cleanup)
        self.addCleanup(p.stop)
        db.init_db()

    def row(self, lid):
        with db.session() as c:
            return dict(c.execute("SELECT * FROM listings WHERE id=?", (lid,)).fetchone())


class FakeScraper(BaseScraper):
    source = "toctoc"
    supports_projects = False
    ids: list[str] = ["1", "2"]
    fail = stop = False
    total = None
    states: dict[str, str] = {}
    inspected: list[str] = []
    searches = 0

    def search(self, operation, ptype, comuna_slug, max_pages, on_page=None, segment="todas"):
        type(self).searches += 1
        for i in self.ids:
            yield Listing(source=self.source, ext_id=i, operation=operation, ptype=ptype, comuna="Providencia",
                          url=f"https://t/{i}", price_value=100.0, price_currency="UF", area_util=50.0)
        if self.stop:
            raise StopRequested()
        if self.fail:
            self.http._tl.failures = 1
        elif on_page:
            on_page(url="u", page=0, new=len(self.ids), total=self.total)

    def inspect(self, listing, verify=False):
        self.inspected.append(listing["ext_id"])
        st = self.states.get(listing["ext_id"], "alive")
        return st, {"lat": -33.4, "lng": -70.6, "detail_fetched_at": db.now_iso()} if st == "alive" else {}


class PipelineTest(DBTest):
    def setUp(self):
        super().setUp()
        self.S = type("S", (FakeScraper,), {"inspected": [], "states": {}, "searches": 0})
        for p in (mock.patch.dict(pipeline.SCRAPERS, {"toctoc": self.S}),
                  mock.patch.object(analysis, "priority_ids", return_value=set())):
            p.start()
            self.addCleanup(p.stop)

    def run_it(self, **kw):
        args = dict(comunas=["providencia"], operaciones=["venta"], tipos=["departamento"], segmentos=["usadas"],
                    max_pages=1, source="toctoc", min_delay=0, max_delay=0, state=pipeline.ScrapeState())
        return pipeline.run_scrape(**{**args, **kw})

    def combo(self):
        return db.get_combo("toctoc", "providencia", "venta", "departamento", "usadas")

    def test_segunda_corrida_se_salta(self):
        self.run_it()
        res = self.run_it()
        self.assertEqual((self.S.searches, res["counters"]["omitidos"]), (1, 1))
        self.run_it(max_pages=3)       # más profundidad: no se salta
        self.assertEqual(self.S.searches, 2)

    def test_falla_del_portal_no_queda_al_dia(self):
        self.S.fail = True
        self.run_it()
        self.assertEqual(self.combo()["status"], "parcial")
        self.S.fail = False
        self.run_it()
        self.assertEqual((self.S.searches, self.combo()["status"]), (2, "ok"))

    def test_cero_avisos_sospechoso(self):
        self.run_it()
        self.S.ids = []
        for _ in range(2):      # sigue siendo sospechoso aunque se repita
            self.run_it(skip_hours=0)
            self.assertEqual((self.combo()["status"], self.combo()["avisos"]), ("parcial", 2))

    def test_cero_avisos_legitimo(self):
        self.S.ids = []
        self.run_it()
        self.assertEqual(self.combo()["status"], "ok")

    def test_detener_guarda_lo_bajado_y_se_retoma(self):
        self.S.stop = True
        self.assertEqual(self.run_it()["status"], "stopped")
        self.assertEqual((self.combo()["status"], db.count_listings()["real"]), ("parcial", 2))

    def test_al_saltar_se_bajan_las_fichas_pendientes(self):
        self.run_it(fetch_details=False)
        self.assertEqual(self.S.inspected, [])
        self.run_it()
        self.assertEqual((self.S.searches, sorted(self.S.inspected)), (1, ["1", "2"]))
        self.assertIsNotNone(self.row("toctoc:1")["lat"])

    def test_fichas_atrasadas_de_avisos_que_ya_no_aparecen_en_el_listado(self):
        self.run_it(fetch_details=False)
        self.S.ids = ["3"]
        self.run_it(skip_hours=0, max_details=2)      # 1 ficha del listado + 1 atrasada
        self.assertEqual((len(self.S.inspected), self.S.inspected[0]), (2, "3"))

    def test_nuevos_solo_cambia_si_hay_novedades(self):
        a = self.run_it()["started_at"]
        with mock.patch.object(db, "now_iso", return_value="2030-01-01T00:00:00+00:00"):
            self.run_it(skip_hours=0)
            self.assertEqual(db.get_meta("scrape_started_at"), a)
            self.S.ids = ["1", "3"]
            self.run_it(skip_hours=0)
        self.assertEqual(db.get_meta("scrape_started_at"), "2030-01-01T00:00:00+00:00")

    def age(self, days=30):
        with db.session() as c:
            c.execute("UPDATE listings SET last_seen=?, checked_at=NULL", ((datetime.now(timezone.utc) - timedelta(days=days)).isoformat(),))

    def test_verificacion_da_de_baja_y_reaparece(self):
        self.run_it()
        self.age()
        self.S.states = {"1": "gone", "2": "alive"}
        res = self.run_it(verify=10)
        self.assertEqual((res["counters"]["verificados"], res["counters"]["bajas"]), (2, 1))
        self.assertEqual((self.row("toctoc:1")["active"], self.row("toctoc:2")["active"]), (0, 1))
        self.assertIsNotNone(self.row("toctoc:2")["checked_at"])
        self.assertEqual([g["id"] for g in db.inactive_among(["toctoc:1", "toctoc:2"])], ["toctoc:1"])
        self.S.states = {}
        self.run_it(skip_hours=0)
        self.assertEqual((self.row("toctoc:1")["active"], self.row("toctoc:1")["inactive_at"]), (1, None))

    def test_sin_respuesta_nunca_da_de_baja(self):
        self.S.ids = [str(i) for i in range(9)]
        self.run_it(fetch_details=False)
        self.age()
        self.S.states = {i: "unknown" for i in self.S.ids}
        res = self.run_it(verify=10, fetch_details=False)
        self.assertEqual((res["counters"]["bajas"], db.count_listings()["real"]), (0, 9))
        self.assertEqual(len(self.S.inspected), pipeline.MAX_FAILED)      # deja de insistir
        self.assertEqual(db.get_meta("source_health")["toctoc"]["nivel"], "bloqueado")

    def test_una_sola_corrida_a_la_vez(self):
        self.assertTrue(db.acquire_lock("otro"))
        with self.assertRaises(pipeline.AlreadyRunning):
            self.run_it()
        db.release_lock("otro")
        self.run_it()
        self.assertFalse(db.lock_active())


class HealthTest(unittest.TestCase):
    base = {"n": 1000, "m2": 0.95, "geo": 0.99}

    def ev(self, **kw):
        src = {"status": "done", "mensaje": "", "combos_ok": 10, "combos_mal": 0, "avisos": 100, "con_m2": 95, "con_geo": 99, **kw}
        return health.evaluate("toctoc", src, self.base)[0]

    def test_niveles(self):
        self.assertEqual(self.ev(), "ok")
        self.assertEqual(self.ev(combos_mal=1), "ok")
        self.assertEqual(self.ev(combos_mal=6), "alerta")
        self.assertEqual(self.ev(con_m2=5), "alerta")
        self.assertEqual(self.ev(con_geo=5), "alerta")
        self.assertEqual(self.ev(status="blocked"), "bloqueado")


class StaleTest(unittest.TestCase):
    def rec(self, days):
        seen = (datetime.now() - timedelta(days=days)).isoformat()
        r, = analysis._normalize([{"id": "a", "source": "yapo", "operation": "venta", "ptype": "departamento", "price_value": 3000,
                                   "price_currency": "UF", "area_util": 60, "last_seen": seen, "first_seen": seen}], 39000, {})
        r.update(lat=-33.4, lng=-70.6, disc=-0.25, neigh=20, comps_n=8, z=-2, gy=0.06)
        analysis._score(r)
        return r

    def test_sin_confirmar_no_es_oportunidad(self):
        fresh, old = self.rec(1), self.rec(40)
        self.assertEqual((fresh["stale"], fresh["label"]), (False, "oportunidad"))
        self.assertEqual((old["stale"], old["label"]), (True, "bajo mercado"))
        self.assertLess(old["score"], fresh["score"])


class NewSinceTest(unittest.TestCase):
    def test_junta_el_dia_pero_no_el_anterior(self):
        since = analysis.new_since("2026-12-02T14:25:00+00:00")
        self.assertTrue("2026-12-02T13:55:11+00:00" >= since > "2026-12-01T14:00:00+00:00")
        self.assertEqual(analysis.new_since(None), "")


class SchedulerTest(unittest.TestCase):
    def test_due(self):
        on = {"enabled": True, "hour": 9}
        now = datetime(2026, 12, 2, 15, 0).astimezone()
        iso = lambda d, h: datetime(2026, 12, d, h, 0).astimezone().isoformat()
        self.assertFalse(scheduler.due(now, {"enabled": False, "hour": 9}, None, None))
        self.assertTrue(scheduler.due(now, on, None, None))
        self.assertFalse(scheduler.due(now, on, iso(2, 9), None))        # ya corrió hoy
        self.assertTrue(scheduler.due(now, on, iso(1, 9), None))         # la app estuvo cerrada a las 9
        self.assertFalse(scheduler.due(now, on, iso(1, 9), iso(2, 14)))  # falló hace una hora: espera
        early = datetime(2026, 12, 2, 7, 0).astimezone()
        self.assertFalse(scheduler.due(early, on, iso(1, 9), None))


if __name__ == "__main__":
    unittest.main()
