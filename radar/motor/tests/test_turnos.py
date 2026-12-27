"""Lectura por turnos (app/turnos.py) y ubicación sin pedir la ficha (app/ubicar.py). Sin red."""
from __future__ import annotations

import json
import unittest
from datetime import datetime, timedelta, timezone
from unittest import mock

from app import analysis, db, geocode, turnos, ubicar
from app.scrapers import Listing, PortalInmobiliarioScraper, TocTocScraper, YapoScraper
from app.scrapers.base import Page
from nube import juntar_aporte
from tests.test_scraping import DBTest, FakeResponse, fake_http, yapo_html

VD = ("venta", "departamento")


def tarjeta(n: int) -> str:
    return json.dumps({"polycard": {"metadata": {"id": f"MLC{n}", "url": f"portalinmobiliario.com/MLC-{n}-depto-_JM"},
                       "components": [{"type": "price", "id": "price", "price": {"current_price": {"value": 5000, "currency": "CLF"}}},
                                      {"type": "location", "id": "location", "location": {"text": "Suecia 100, Barrio X, Providencia"}}]}},
                      separators=(",", ":"))


def pagina(ids, total) -> FakeResponse:
    return FakeResponse(200, f"{total:,} resultados ".replace(",", ".") + "".join(tarjeta(i) for i in ids))


class Portal:
    """Portal Inmobiliario falso: {(comuna, corte): cuántos avisos}; `tope`: páginas que deja ver por búsqueda."""

    def __init__(self, avisos, tope=99, muro_en=None):
        self.avisos, self.tope, self.muro_en, self.pedidas = avisos, tope, muro_en, []

    def fetch(self, url, retries=3):
        self.pedidas.append(url)
        if self.muro_en is not None and len(self.pedidas) > self.muro_en:
            return Page("blocked", url)
        partes = url.split("portalinmobiliario.com/")[1].split("/")
        page = (int(partes.pop().split("_")[-1]) - 1) // 48 if partes[-1].startswith("_Desde") else 0
        comuna, corte = partes[-1].replace("-metropolitana", ""), partes[2] if len(partes) == 4 else ""
        if comuna.endswith("-santiago"):                    # por barrio: el lugar va en el corte
            comuna, corte = comuna.split("-")[-2], f"{partes[2]}/{partes[3]}"
        ids = self.avisos.get((partes[0], partes[1], comuna, corte), [])
        ver = ids[page * 48:(page + 1) * 48] if page < self.tope else []
        r = pagina(ver, len(ids))
        return Page("ok", url, r.text)


class TurnosTest(DBTest):
    def setUp(self):
        super().setUp()
        p = mock.patch.object(turnos, "COMUNAS", [c for c in turnos.COMUNAS if c.slug in ("providencia", "nunoa")])
        p.start()
        self.addCleanup(p.stop)

    def leer(self, portal, n=50, **kw):
        return turnos.leer("portalinmobiliario", n, http=portal, **kw)

    def activos(self):
        with db.session() as c:
            return {r[0].split("MLC")[1] for r in c.execute("SELECT id FROM listings WHERE active=1")}

    def turno(self, comuna="providencia", op="venta", tipo="departamento", corte=""):
        with db.session() as c:
            r = c.execute("SELECT * FROM turnos WHERE comuna=? AND operation=? AND ptype=? AND corte=?",
                          (comuna, op, tipo, corte)).fetchone()
        return dict(r) if r else None

    def envejecer(self, dias=6):
        viejo = (datetime.now(timezone.utc) - timedelta(days=dias)).isoformat()
        with db.session() as c:
            c.execute("UPDATE turnos SET cerrada_at=? WHERE cerrada_at IS NOT NULL", (viejo,))
            c.execute("UPDATE listings SET last_seen=?", (viejo,))

    def test_sigue_donde_quedo_y_no_repite_lo_recien_leido(self):
        p = Portal({(*VD, "providencia", ""): list(range(1000, 1200))})        # 5 páginas
        r = self.leer(p, 3)
        self.assertEqual((r["paginas"], r["nuevos"], self.turno()["pagina"]), (3, 144, 3))
        r = self.leer(p, 2)
        self.assertEqual((r["nuevos"], len(self.activos())), (56, 200))
        self.assertTrue(p.pedidas[3].endswith("/providencia-metropolitana/_Desde_145"))
        self.assertEqual((self.turno()["leidos"], self.turno()["desde"], self.turno()["tope"]), (200, None, None))
        r = self.leer(p, 50)                                                    # las 7 búsquedas que faltan, vacías
        self.assertEqual((r["paginas"], r["mensaje"]), (7, "todo al día"))
        self.assertEqual(self.leer(p, 50)["paginas"], 0)

    def test_baja_a_la_segunda_vuelta_sin_aparecer(self):
        ids = list(range(1000, 1100))
        self.leer(Portal({(*VD, "providencia", ""): ids}))
        for esperado in (100, 99):
            self.envejecer()
            self.leer(Portal({(*VD, "providencia", ""): ids[1:]}))
            self.assertEqual(len(self.activos()), esperado)

    def test_un_solo_pedido_tras_el_muro_y_no_pierde_el_turno(self):
        p = Portal({(*VD, "providencia", ""): list(range(1000, 1200))}, muro_en=2)
        r = self.leer(p)
        self.assertEqual((r["status"], len(p.pedidas), len(self.activos()), self.turno()["pagina"]), ("blocked", 3, 96, 2))
        self.assertFalse(db.lock_active())

    def test_tope_del_portal_divide_por_dormitorios(self):
        todos = list(range(1000, 1480))                                         # 10 páginas; el portal muestra 3
        k = (*VD, "providencia")
        p = Portal({(*k, ""): todos, (*k, "1-dormitorio"): todos[:140], (*k, "2-dormitorios"): todos[140:280],
                    (*k, "3-dormitorios"): todos,                               # como si el portal ignorara el filtro
                    (*k, "mas-de-4-dormitorios"): todos[280:420]}, tope=3)
        self.leer(p, 100)
        self.assertEqual(self.turno()["tope"], 3)
        self.assertEqual(self.turno(corte="3-dormitorios")["descartada"], 1)
        self.assertEqual(self.turno(corte="sin-dormitorios")["descartada"], 0)  # vacía hoy, no descartada
        self.assertEqual(len(self.activos()), 420)
        self.envejecer()
        p.pedidas.clear()
        self.leer(p, 100)
        self.assertEqual(sum("dormitorio" in u for u in p.pedidas if "providencia" in u and "venta/dep" in u), 10)
        self.assertEqual(len(self.activos()), 420)                              # con tope no se da de baja a nadie

    def test_si_no_cabe_se_divide_sin_gastar_las_42_y_lo_grande_va_por_barrio(self):
        todos = list(range(10000, 12500))                                       # 53 páginas
        dos = todos[:2100]                                                      # 44 páginas: tampoco cabe
        k, dd = (*VD, "providencia"), "2-dormitorios"
        p = Portal({(*k, ""): todos, (*k, "1-dormitorio"): todos[2100:], (*k, dd): dos,
                    (*k, f"{dd}/barrio-x-providencia-santiago-metropolitana"): dos[1000:]}, tope=42)
        self.leer(p, 400)
        url = [u.split("/venta/departamento/")[1] for u in p.pedidas if "/venta/departamento/" in u and "providencia" in u]
        self.assertEqual(sum(u.startswith("providencia-") for u in url), turnos.PAGINAS_CON_CORTES)
        self.assertEqual((self.turno()["tope"], self.turno(corte=dd)["tope"]), (42, 42))
        self.assertEqual(sum(u.startswith(f"{dd}/providencia-") for u in url), 42)      # ni una de más
        self.assertEqual(len(self.activos()), 2500)
        self.envejecer()
        p.pedidas.clear()
        self.leer(p, 400)
        self.assertEqual(sum(f"/{dd}/providencia-" in u for u in p.pedidas), turnos.PAGINAS_CON_CORTES)

    def test_si_deja_de_filtrar_a_mitad_se_corta(self):
        class Vuelve(Portal):
            def fetch(self, url, retries=3):
                return super().fetch(url.replace("/1-dormitorio/", "/") if "_Desde_" in url else url)
        k = (*VD, "providencia")
        p = Vuelve({(*k, ""): list(range(1000, 1480)), (*k, "1-dormitorio"): list(range(1000, 1200))}, tope=3)
        self.leer(p, 100)
        self.assertEqual(self.turno(corte="1-dormitorio")["tope"], 1)

    def test_olvida_las_divisiones_viejas_y_divide_lo_que_ya_estaba_topado(self):
        turnos.preparar("portalinmobiliario")
        with db.session() as c:
            c.execute("UPDATE turnos SET tope=42, total=6197, cerrada_at=? WHERE comuna='providencia' AND ptype='departamento' "
                      "AND operation='venta'", (db.now_iso(),))
            c.execute("INSERT INTO turnos(source, comuna, operation, ptype, corte, desde, pagina) VALUES"
                      "('portalinmobiliario','providencia','venta','departamento','4-dormitorios','2026-12-26',9)")
        p = Portal({})
        self.leer(p, 5)
        self.assertIsNone(self.turno(corte="4-dormitorios"))
        self.assertIsNotNone(self.turno(corte="mas-de-4-dormitorios"))
        self.assertFalse(any("/4-dormitorios" in u for u in p.pedidas))

    def test_barrios_como_los_escribe_el_portal(self):
        s = PortalInmobiliarioScraper(None)
        d = "3-dormitorios"
        self.assertEqual(s.dividir(d, "santiago", ["Parque O'Higgins", "Franklin - Biobío", "Centro Histórico De Santiago",
                                                   "Santiago", "Chile", "2400 - 2700", "Parque O’Higgins"]),
                         tuple(f"{d}/{b}-santiago-santiago-metropolitana" for b in
                               ("parque-ohiggins", "franklin-biobio", "centro-historico-de-santiago")))
        self.assertEqual(s.dividir("", "santiago", ["X"]), s.cortes)
        self.assertEqual(s.dividir(f"{d}/x", "santiago", ["X"]), ())
        self.assertEqual(s.search_url("venta", "casa", "nunoa", 1, corte=f"{d}/plaza-nunoa-santiago-metropolitana"),
                         "https://www.portalinmobiliario.com/venta/casa/3-dormitorios/plaza-nunoa-santiago-metropolitana/_Desde_49")
        self.assertEqual(s.otra_forma(f"{d}/plaza-nunoa-nunoa-santiago-metropolitana", "nunoa"),
                         f"{d}/plaza-nunoa-santiago-metropolitana")
        self.assertEqual(s.otra_forma(f"{d}/parque-almagro-santiago-santiago-metropolitana", "santiago"),
                         f"{d}/rm-metropolitana/santiago/parque-almagro")
        self.assertIsNone(s.otra_forma(f"{d}/rm-metropolitana/santiago/parque-almagro", "santiago"))
        self.assertIsNone(s.otra_forma("sin-dormitorios", "santiago"))

    def test_cada_aviso_de_la_pagina_se_cuenta_una_vez(self):
        class Triple(Portal):
            def fetch(self, url, retries=3):
                r = super().fetch(url)
                r.text = r.text * 3
                return r
        s = PortalInmobiliarioScraper(Triple({(*VD, "providencia", ""): list(range(100))}))
        self.assertEqual(len(s.pagina(*VD, "providencia", 1)[1]), 48)

    def test_un_barrio_que_trae_avisos_de_otra_comuna_no_sirve(self):
        k = "2-dormitorios/barrio-x-nunoa-santiago-metropolitana"               # las tarjetas dicen Providencia
        p = Portal({(*VD, "nunoa", k): list(range(9))})
        s = PortalInmobiliarioScraper(p)
        self.assertEqual(s.pagina(*VD, "nunoa", 0, k), ("gone", [], None))
        k = k.replace("nunoa", "providencia")
        p.avisos[(*VD, "providencia", k)] = list(range(9))
        estado, avisos, total = s.pagina(*VD, "providencia", 0, k)
        self.assertEqual((estado, len(avisos), total, avisos[0].comuna), ("ok", 9, 9, "Providencia"))

    def test_pagina_repetida_cuenta_como_tope(self):
        class Repite(Portal):
            def fetch(self, url, retries=3):
                return super().fetch(url.replace("_Desde_97", "_Desde_49"))
        self.leer(Repite({(*VD, "providencia", ""): list(range(1000, 1300))}), 4)
        self.assertEqual(self.turno()["tope"], 2)

    def test_pagina_ilegible_no_da_de_baja_y_se_rinde(self):
        class Raro:
            pedidas = 0

            def fetch(self, url, retries=3):
                self.pedidas += 1
                return Page("ok", url, "<html>otra cosa</html>")
        r = self.leer(Raro())
        self.assertEqual((r["status"], r["paginas"]), ("error", turnos.MAX_FALLOS))

    def test_yapo_pagina(self):
        url = YapoScraper.search_url("venta", "departamento", "providencia", 3)
        s = YapoScraper(fake_http({url: FakeResponse(200, yapo_html())}))
        estado, avisos, total = s.pagina("venta", "departamento", "providencia", 2)
        self.assertEqual((estado, len(avisos), total), ("ok", 1, 1))

    def test_fichas_solo_de_las_que_prometen_y_para_en_el_muro(self):
        for i in range(5):
            self.aviso(f"MLC{i}")
        recs = {f"portalinmobiliario:MLC{i}": {"id": f"portalinmobiliario:MLC{i}", "src": "portalinmobiliario",
                                               "detail": i == 4, "score": i * 10, "proj": False, "op": "venta"} for i in range(5)}
        pedidas = []

        class Http:
            def fetch(self, url, retries=3):
                pedidas.append(url)
                return Page("ok", url, '"status":"active" "latitude":-33.43,"longitude":-70.61') if len(pedidas) < 2 \
                    else Page("blocked", url)

            def bloqueado(self, url):
                return len(pedidas) >= 2
        with mock.patch.object(analysis, "get_analysis", return_value={"_recs": recs}):
            r = turnos.fichas_prometedoras("portalinmobiliario", 4, Http())
        self.assertEqual((r["status"], r["fichas"], [u[-1] for u in pedidas]), ("blocked", 1, ["3", "2"]))

    def aviso(self, ext, source="portalinmobiliario", **kw):
        base = dict(url=f"https://x/{ext}", comuna="Providencia", price_value=5000.0, price_currency="UF", area_util=60.0,
                    dorms=2.0, baths=2.0)
        with db.session() as c:
            db.upsert_listing(c, Listing(source=source, ext_id=ext, operation="venta", ptype="departamento",
                                         **{**base, **kw}).to_row())

    def test_sondeo_dice_si_hay_tope_y_si_los_dormitorios_filtran(self):
        ids = list(range(1000, 1480))                                      # 10 páginas
        p = Portal({(*VD, "providencia", ""): ids, (*VD, "providencia", "2-dormitorios"): ids[:100]}, tope=7)
        s = turnos.sondear("portalinmobiliario", p)
        self.assertEqual((s["estado"], s["total"], s["paginas"], len(p.pedidas)), ("ok", 480, 10, 6))
        self.assertEqual([(x["pagina"], x["avisos"]) for x in s["pruebas"]], [(5, 48), (10, 0)])
        self.assertEqual([(x["nombre"], x["filtra"]) for x in s["cortes"]], [
            ("2-dormitorios", True), ("mas-de-4-dormitorios", False),
            ("2-dormitorios/las-lilas-providencia-santiago-metropolitana", False)])
        self.assertEqual(self.activos(), set())                            # no guarda nada
        p.avisos[(*VD, "providencia", "2-dormitorios")] = ids
        self.assertFalse(turnos.sondear("portalinmobiliario", p)["cortes"][0]["filtra"])

    def test_sondeo_se_detiene_con_el_primer_muro(self):
        for muro, pedidas in ((0, 1), (1, 2), (3, 4)):
            p = Portal({(*VD, "providencia", ""): list(range(1000, 1480))}, muro_en=muro)
            self.assertEqual(turnos.sondear("portalinmobiliario", p)["estado"], "blocked")
            self.assertEqual(len(p.pedidas), pedidas)

    def test_topes_para_el_informe(self):
        self.leer(Portal({(*VD, "providencia", ""): list(range(1000, 1480))}, tope=2), 8)
        t = turnos.topes("portalinmobiliario")
        self.assertIn({"busqueda": "providencia · venta · departamento", "total": 480, "paginas": 2}, t)


class TocToc:
    """TocToc falso: {ruta después de metropolitana/: ids}; cada página muestra a lo más 260 y la lista de barrios."""

    def __init__(self, avisos, barrios):
        self.avisos, self.barrios, self.pedidas = avisos, barrios, []

    def fetch(self, url, retries=3):
        self.pedidas.append(url.split("metropolitana/")[1])
        ids = self.avisos.get(self.pedidas[-1], [])
        d = {"propiedades": {"total": len(ids), "results": [
                {"hashId": f"h{i}", "tipoOperacion": "Venta", "precios": [{"prefix": "UF", "value": "5.000"}],
                 "latitud": -33.42, "longitud": -70.61, "dormitorios": ["2"], "superficie": ["60"]} for i in ids[:260]]},
             "estructuraPrincipal": {"filtros": [{"id": "barrio", "values": [{"id": b} for b in self.barrios]}]}}
        return Page("ok", url, '<script id="__NEXT_DATA__" type="application/json">'
                    + json.dumps({"props": {"pageProps": d}}) + "</script>")


class TocTocPorBarrios(DBTest):
    envejecer = TurnosTest.envejecer

    def setUp(self):
        super().setUp()
        with db.session() as c:         # lo que vio la diaria
            db.save_combo(c, "toctoc", "providencia", "venta", "departamento", "usadas", 1, 260, 0, 400, "ok")
            db.save_combo(c, "toctoc", "nunoa", "venta", "departamento", "usadas", 1, 90, 0, 90, "ok")

    def leer(self, http, n=50):
        return turnos.leer("toctoc", n, http=http)

    def activos(self):
        with db.session() as c:
            return {int(r[0]) for r in c.execute("SELECT SUBSTR(ext_id, 2) FROM listings WHERE active=1")}

    def test_solo_las_que_no_caben_y_por_barrio(self):
        t = TocToc({"providencia": range(400), "providencia/pocuro": range(150), "providencia/sucre": range(150, 390)},
                   ["pocuro", "sucre", "el-golf", "../../login", "Mal Barrio"])
        r = self.leer(t)
        self.assertEqual(t.pedidas, ["providencia", "providencia/pocuro", "providencia/sucre", "providencia/el-golf"])
        self.assertEqual((r["status"], r["paginas"], r["mensaje"], self.activos()), ("done", 4, "todo al día", set(range(390))))

    def test_lo_que_desaparece_de_su_barrio_se_da_de_baja_a_la_segunda(self):
        rutas = {"providencia": list(range(400)), "providencia/pocuro": list(range(260, 300)), "providencia/sucre": list(range(300, 400))}
        self.leer(TocToc(rutas, ["pocuro", "sucre"]))
        rutas["providencia/pocuro"] = list(range(262, 300))         # 260 y 261 ya no están
        rutas["providencia/sucre"] = list(range(300, 400)) + [261]  # pero 261 solo cambió de barrio
        for bajas, activo in ((0, True), (1, False)):
            self.envejecer()
            r = self.leer(TocToc(rutas, ["pocuro", "sucre"]))
            self.assertEqual((r["bajas"], 260 in self.activos(), 261 in self.activos()), (bajas, activo, True))

    def test_si_un_barrio_se_vacia_de_golpe_no_se_da_de_baja(self):
        rutas = {"providencia": list(range(400)), "providencia/pocuro": list(range(260, 300))}
        self.leer(TocToc(rutas, ["pocuro"]))
        rutas["providencia/pocuro"] = list(range(290, 300))
        for _ in range(3):
            self.envejecer()
            self.assertEqual(self.leer(TocToc(rutas, ["pocuro"]))["bajas"], 0)

    def test_pagina_sin_avisos_pero_con_total_es_ilegible(self):
        class Rara(TocToc):
            def fetch(self, url, retries=3):
                p = super().fetch(url)
                return Page("ok", url, p.text.replace('"results": [', '"results": [], "x": ['))
        s = TocTocScraper(Rara({"providencia": range(9)}, []))
        self.assertEqual(s.pagina("venta", "departamento", "providencia", 0), ("error", [], None))


class UbicarTest(DBTest):
    aviso = TurnosTest.aviso

    def setUp(self):
        super().setUp()
        self.osm = mock.patch.object(geocode, "geocode", return_value=None)
        self.pedido = self.osm.start()
        self.addCleanup(self.osm.stop)

    def leer(self, ext="MLC1"):
        with db.session() as c:
            r = dict(c.execute("SELECT * FROM listings WHERE ext_id=?", (ext,)).fetchone())
        return r["lat"], (json.loads(r["extra"] or "{}").get("geo") or {})

    def test_direccion(self):
        self.assertEqual(ubicar.direccion("Av. Irarrázaval 02150, depto 4"), ("irarrazaval", 2150))
        self.assertEqual(ubicar.direccion("Calle Suecia"), ("suecia", None))

    def test_gemelo_en_otro_portal(self):
        self.aviso("t1", "toctoc", lat=-33.42, lng=-70.61, price_value=5010.0)
        self.aviso("MLC1")
        self.assertEqual(ubicar.ubicar()["gemelo"], 1)
        lat, geo = self.leer()
        self.assertEqual((lat, geo["precision"], geo["gemelo"], geo["por"]), (-33.42, "exacta", "toctoc:t1", "ubicar"))
        analysis.invalidate()
        L = analysis.compute("real")["listings"]                # y se muestran como uno solo
        self.assertEqual((len(L), len(L[0]["also"])), (1, 1))

    def test_gemelos_en_lugares_distintos_no_sirven(self):
        self.aviso("t1", "toctoc", lat=-33.42, lng=-70.61)
        self.aviso("t2", "toctoc", lat=-33.44, lng=-70.61)
        self.aviso("MLC1")
        self.assertEqual(ubicar.ubicar()["sin"], 1)
        self.assertIsNone(self.leer()[0])

    def test_libreta_calle_y_barrio(self):
        for i in range(5):
            self.aviso(f"y{i}", "yapo", lat=-33.42 - i / 1e4, lng=-70.61, price_value=9000.0 + 500 * i,
                       address=f"Suecia {100 + i * 40}", barrio="Barrio X")
        self.aviso("MLC1", address="Suecia 0140")
        self.aviso("MLC2", address="Suecia 150")
        self.aviso("MLC3", address="Otra", barrio="barrio x")
        c = ubicar.ubicar()
        self.assertEqual((c["libreta"], c["calle"], c["barrio"]), (1, 1, 1))
        self.assertEqual([self.leer(f"MLC{i}")[1]["precision"] for i in (1, 2, 3)], ["exacta", "calle", "barrio"])
        analysis.invalidate()
        r = analysis.compute("real")["_recs"]["portalinmobiliario:MLC3"]
        self.assertEqual((r["aprox"], r["exact"], r["ubic"]), (True, False, "barrio"))
        # lo estimado no alimenta la libreta, y mejora cuando aparece algo más preciso
        self.pedido.return_value = (-33.4, -70.6, "exacta")
        self.aviso("MLC3", address="Otra 555", barrio="barrio x")
        ubicar.ubicar()
        self.assertEqual((self.leer("MLC3")[0], self.leer("MLC3")[1]["fuente"]), (-33.4, "OpenStreetMap"))

    def test_osm_respeta_el_limite(self):
        for i in range(3):
            self.aviso(f"MLC{i}", address=f"Calle {i}x 12{i}")
        self.assertEqual(ubicar.ubicar(limite=2)["consultas"], 2)
        self.assertEqual(self.pedido.call_count, 2)

    def test_volver_a_verlo_no_borra_lo_que_se_sabia(self):
        self.aviso("MLC1", lat=-33.4, lng=-70.6, extra={"geo": {"precision": "calle"}, "ficha": {"Piscina": "Sí"}})
        self.aviso("MLC1")
        with db.session() as c:
            e = json.loads(c.execute("SELECT extra FROM listings").fetchone()[0])
        self.assertEqual(e, {"geo": {"precision": "calle"}, "ficha": {"Piscina": "Sí"}})
        self.aviso("MLC1", lat=-33.41, lng=-70.61)              # ahora con el punto del portal
        self.assertEqual(self.leer()[1], {})

    def test_el_aporte_de_la_casa_no_convierte_lo_estimado_en_exacto(self):
        self.aviso("MLC1", lat=-33.4, lng=-70.6, extra={"geo": {"precision": "barrio", "por": "ubicar"}})
        fila = {"id": "portalinmobiliario:MLC1", "source": "portalinmobiliario", "ext_id": "MLC1", "operation": "venta",
                "ptype": "departamento", "url": "https://www.portalinmobiliario.com/MLC-1", "price_value": 4900.0,
                "price_currency": "UF", "active": 1, "extra": "{}", "last_seen": "2099-01-01T00:00:00+00:00"}
        with db.session() as c:
            juntar_aporte(c, {"formato": 1, "avisos": [fila], "historial": []})
        self.assertEqual(self.leer()[1]["precision"], "barrio")
        with db.session() as c:                                  # la ficha sí trae el punto
            juntar_aporte(c, {"formato": 1, "avisos": [{**fila, "lat": -33.41, "lng": -70.61,
                                                        "last_seen": "2099-01-02T00:00:00+00:00"}], "historial": []})
        self.assertEqual(self.leer(), (-33.41, {}))

    def test_la_ficha_reemplaza_la_ubicacion_estimada(self):
        out = PortalInmobiliarioScraper(None).parse_detail(
            '"latitude":-33.43,"longitude":-70.61', {"extra": '{"geo": {"precision": "barrio"}, "x": 1}'})
        self.assertEqual((out["lat"], out["extra"]), (-33.43, {"x": 1}))


if __name__ == "__main__":
    unittest.main()
