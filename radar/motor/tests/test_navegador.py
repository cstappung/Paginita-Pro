"""Páginas de Portal Inmobiliario enviadas con el marcador «Enviar al Radar» (navegador.py) y la corrida «envío»
de nube.py. Sin red: OpenStreetMap se reemplaza."""
import gzip
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import navegador  # noqa: E402
import nube  # noqa: E402
from app import db, geocode, ubicar  # noqa: E402
from nube import envio_valido, juntar_envios  # noqa: E402

VISTO = "2026-12-21T06:00:00+00:00"


def tarjeta(i, precio=5000, lugar="Av. Pocuro 2500, Pocuro, Providencia"):
    i = 1000000 + i
    return {"polycard": {"metadata": {"id": f"MLC{i}", "url": f"portalinmobiliario.com/MLC-{i}-depto-_JM"}, "components": [
        {"id": "price", "type": "price", "price": {"current_price": {"value": precio, "currency": "CLF"}}},
        {"id": "title", "type": "title", "title": {"text": f"Depto {i}"}},
        {"id": "attributes_list", "type": "attributes_list", "attributes_list": {"texts": ["2 dormitorios", "60 m² útiles"]}},
        {"id": "location", "type": "location", "location": {"text": lugar}}]}}


def pagina(*cards, extra=""):
    return "\n".join("window.x=" + json.dumps(c, separators=(",", ":"), ensure_ascii=False) for c in cards) + extra


URL = "https://www.portalinmobiliario.com/venta/departamento/propiedades-usadas/providencia-metropolitana/_Desde_49"


class Ruta(unittest.TestCase):
    def test_busquedas(self):
        r = navegador.leer_ruta(URL)
        self.assertEqual((r["tipo"], r["op"], r["ptype"], r["comuna_slug"], r["proyectos"]),
                         ("listado", "venta", "departamento", "providencia", False))
        r = navegador.leer_ruta("https://www.portalinmobiliario.com/arriendo/casa/proyectos/las-condes-metropolitana")
        self.assertEqual((r["op"], r["ptype"], r["comuna_slug"], r["proyectos"]), ("arriendo", "casa", "las-condes", True))
        # sin comuna en la dirección: la toma de cada tarjeta
        self.assertIsNone(navegador.leer_ruta("https://www.portalinmobiliario.com/venta/departamento")["comuna_slug"])

    def test_ficha(self):
        r = navegador.leer_ruta("https://www.portalinmobiliario.com/MLC-1597384948-depto-en-pocuro-_JM#position=2")
        self.assertEqual(r, {"tipo": "ficha", "ext_id": "MLC1597384948"})

    def test_otros_sitios_no(self):
        for u in ("https://www.portalinmobiliario.com.evil.cl/venta/casa/nunoa-metropolitana",
                  "http://www.portalinmobiliario.com/venta/casa/nunoa-metropolitana",
                  "https://www.portalinmobiliario.com/ayuda", "https://www.portalinmobiliario.com/venta/terreno/x", "nada"):
            self.assertIsNone(navegador.leer_ruta(u), u)


class Leer(unittest.TestCase):
    def test_tarjetas(self):
        filas = navegador.avisos_del_listado(pagina(tarjeta(1), tarjeta(2), tarjeta(1)), navegador.leer_ruta(URL), VISTO)
        self.assertEqual([f["id"] for f in filas], ["portalinmobiliario:MLC1000001", "portalinmobiliario:MLC1000002"])
        f = filas[0]
        self.assertEqual((f["comuna"], f["address"], f["price_value"], f["price_currency"], f["dorms"], f["area_util"], f["last_seen"]),
                         ("Providencia", "Av. Pocuro 2500", 5000, "UF", 2, 60, VISTO))
        self.assertIsNone(f["lat"])

    def test_puntos_del_mapa(self):
        extra = '{"id":"MLC1000002","type":"x","location":{"latitude":-33.43,"longitude":-70.6}}'.replace(
            '"latitude":-33.43,"longitude":-70.6', '"latitude":"-33.43","longitude":"-70.6"')
        extra += '{"id":"MLC9","latitude":"-40.1","longitude":"-70.6"}'           # fuera de Santiago: no
        self.assertEqual(navegador.coordenadas(extra), {"MLC1000002": (-33.43, -70.6)})
        filas = navegador.avisos_del_listado(pagina(tarjeta(2), extra=extra), navegador.leer_ruta(URL), VISTO)
        self.assertEqual((filas[0]["lat"], filas[0]["lng"]), (-33.43, -70.6))

    def test_envio_comprimido_o_no(self):
        d = {"formato": 1, "url": URL, "html": "x"}
        self.assertEqual(navegador.leer_envio(gzip.compress(json.dumps(d).encode()))["url"], URL)
        self.assertEqual(navegador.leer_envio(json.dumps(d).encode())["html"], "x")
        for malo in ({"formato": 2, "url": URL, "html": "x"}, {"formato": 1, "url": 3, "html": "x"}, [1]):
            with self.assertRaises(ValueError):
                navegador.leer_envio(json.dumps(malo).encode())


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        p = mock.patch.object(db, "DB_PATH", Path(self.tmp.name) / "t.db")
        p.start()
        self.addCleanup(p.stop)
        self.addCleanup(self.tmp.cleanup)
        db.init_db()

    def juntar(self, url, html, visto=VISTO):
        with db.session() as conn:
            return navegador.juntar_envio(conn, {"url": url, "html": html}, visto)

    def fila(self, i):
        with db.session() as conn:
            return dict(conn.execute("SELECT * FROM listings WHERE id=?", (f"portalinmobiliario:MLC{1000000 + i}",)).fetchone())


class Juntar(Base):
    def test_busqueda_y_luego_ficha(self):
        c = self.juntar(URL, pagina(tarjeta(1), tarjeta(2)))
        self.assertEqual((c["tipo"], c["avisos"], c["nuevos"]), ("listado", 2, 2))
        # otra vez, con un precio nuevo: no es nuevo y queda en el historial
        c = self.juntar(URL, pagina(tarjeta(1, precio=4800)), "2026-12-22T06:00:00+00:00")
        self.assertEqual((c["avisos"], c["nuevos"]), (1, 0))
        with db.session() as conn:
            self.assertEqual(conn.execute("SELECT COUNT(*) FROM price_history WHERE listing_id='portalinmobiliario:MLC1000001'").fetchone()[0], 2)
        ficha = '"status":"active" "latitude":"-33.42","longitude":"-70.60" "id":"Antigüedad","text":"8 años"'
        c = self.juntar("https://www.portalinmobiliario.com/MLC-1000001-depto-_JM", ficha)
        self.assertEqual(c["fichas"], 1)
        f = self.fila(1)
        self.assertEqual((f["lat"], f["lng"], f["age_years"], f["price_value"]), (-33.42, -70.6, 8, 4800))
        self.assertNotIn("geo", json.loads(f["extra"]))       # el punto es el del portal, no uno estimado
        # la ficha de uno que no está en la base no inventa un aviso sin precio
        self.assertEqual(self.juntar("https://www.portalinmobiliario.com/MLC-1000055-x-_JM", ficha)["fichas"], 0)

    def test_ficha_pausada_lo_da_de_baja(self):
        self.juntar(URL, pagina(tarjeta(3)))
        pausada = '"id":"item_status_message","type":"ui_message","state":"VISIBLE","body":{"text":"Publicación pausada"}'
        self.juntar("https://www.portalinmobiliario.com/MLC-1000003-x-_JM", pausada)
        self.assertEqual(self.fila(3)["active"], 0)

    def test_pagina_ajena_no_entra(self):
        with self.assertRaises(ValueError):
            self.juntar("https://otro.cl/venta/departamento/providencia-metropolitana", pagina(tarjeta(1)))

    def test_se_ubican_como_los_del_ayudante_y_no_pierden_lo_sabido(self):
        self.juntar(URL, pagina(tarjeta(4)))
        with mock.patch.object(geocode, "geocode", return_value=(-33.43, -70.61, "calle")), \
                mock.patch.object(ubicar, "get_uf", return_value={"valor": 40000}):
            self.assertEqual(ubicar.ubicar()["osm"], 1)
        # volver a mandarlo no borra que el punto es estimado (pasaría por exacto)
        self.juntar(URL, pagina(tarjeta(4, precio=4900)), "2026-12-22T06:00:00+00:00")
        f = self.fila(4)
        self.assertEqual((f["lat"], f["price_value"], json.loads(f["extra"])["geo"]["precision"]), (-33.43, 4900, "calle"))
        # una ficha sin punto suma detalles y tampoco lo borra; con punto, lo reemplaza
        u = "https://www.portalinmobiliario.com/MLC-1000004-x-_JM"
        self.juntar(u, '"status":"active" "id":"Mascotas","text":"Sí"')
        e = json.loads(self.fila(4)["extra"])
        self.assertEqual((e["geo"]["precision"], e["ficha"]["Mascotas"]), ("calle", "Sí"))
        self.juntar(u, '"status":"active" "latitude":"-33.42","longitude":"-70.60"')
        f = self.fila(4)
        self.assertEqual((f["lat"], "geo" in json.loads(f["extra"])), (-33.42, False))

    def test_no_pisa_algo_visto_despues(self):
        self.juntar(URL, pagina(tarjeta(6, precio=4500)), "2026-12-22T06:00:00+00:00")
        self.juntar(URL, pagina(tarjeta(6, precio=5000)), VISTO)
        self.assertEqual((self.fila(6)["price_value"], self.fila(6)["last_seen"]), (4500, "2026-12-22T06:00:00+00:00"))


class Blob:
    def __init__(self, nombre, datos):
        self.name, self.datos, self.size, self.borrado = nombre, datos, len(datos), False

    def download_as_bytes(self):
        return self.datos

    def delete(self):
        self.borrado = True


class JuntarDesdeStorage(Base):
    def test_junta_solo_las_de_admins(self):
        env = lambda html: gzip.compress(json.dumps({"formato": 1, "url": URL, "html": html}).encode())
        blobs = [Blob("radar/navegador/adm/1797746400000.json.gz", env(pagina(tarjeta(1), tarjeta(2)))),
                 Blob("radar/navegador/adm/1797746500000.json.gz", b"basura"),
                 Blob("radar/navegador/extrano/1797746400000.json.gz", env(pagina(tarjeta(9))))]
        bucket = mock.Mock(list_blobs=lambda prefix: blobs)
        # sin la lista de admins no se toca nada: esperan a la próxima corrida
        self.assertEqual(juntar_envios(bucket, db.DB_PATH, set())[1], [])
        c, revisados = juntar_envios(bucket, db.DB_PATH, {"adm"})
        self.assertEqual((c["envios"], c["avisos"], c["nuevos"], c["descartados"]), (1, 2, 2, 2))
        # se borran al final de la corrida (actualizar), con la base ya guardada
        self.assertEqual(len(revisados), 3)
        self.assertFalse(any(b.borrado for b in blobs))
        self.assertEqual(self.fila(1)["first_seen"], "2026-12-20T06:00:00+00:00")
        with db.session() as conn:
            self.assertIsNone(conn.execute("SELECT 1 FROM listings WHERE id='portalinmobiliario:MLC1000009'").fetchone())


class CorridaEnvio(Base):
    """nube.actualizar con motivo «envio»: no lee portales y borra lo enviado solo si todo quedó guardado."""

    def correr(self, falla=False):
        blob = Blob("radar/navegador/adm/1797746400000.json.gz",
                    gzip.compress(json.dumps({"formato": 1, "url": URL, "html": pagina(tarjeta(1))}).encode()))
        bucket = mock.Mock(list_blobs=lambda prefix: [blob] if prefix == nube.NAVEGADOR else [])
        ref = mock.Mock()
        est = nube.Estado(ref, {"portales": {"portalinmobiliario": {"ok": False}, "yapo": {"ok": True}}}, "envio")

        def exportar_falso(out, solo_datos):
            (out / "datos").mkdir()
            (out / "datos" / "meta.json").write_text('{"counts": {"total": 1, "por_fuente": {"portalinmobiliario": 1}}}')

        from app import entorno, exportar, pois, scheduler
        data = Path(self.tmp.name)
        with mock.patch.object(db, "DB_PATH", data / "inmuebles.db"), \
                mock.patch.object(nube, "admins_de_la_base", return_value={"adm"}), \
                mock.patch.object(nube, "bajar_estado", return_value="guardado"), \
                mock.patch.object(nube, "subir_datos", return_value=1), mock.patch.object(nube, "borrar_viejas"), \
                mock.patch.object(nube, "subir_estado", side_effect=RuntimeError("x") if falla else None), \
                mock.patch.object(exportar, "build", side_effect=exportar_falso), \
                mock.patch.object(pois, "ensure_loaded"), mock.patch.object(geocode, "geocode", return_value=None), \
                mock.patch.object(ubicar, "get_uf", return_value={"valor": 40000}), \
                mock.patch.object(entorno, "refresh") as fuentes, mock.patch.object(scheduler, "run_now") as leer, \
                mock.patch.dict("os.environ"):
            try:
                nube.actualizar(est, bucket, data)
            except RuntimeError:
                self.assertTrue(falla)
        fuentes.assert_not_called()
        leer.assert_not_called()
        return blob, [c.args[0] for c in ref.update.call_args_list]

    def test_completa(self):
        blob, escrito = self.correr()
        self.assertTrue(blob.borrado)
        self.assertFalse(any("lectura" in e for e in escrito))          # no gasta la pausa de 6 h
        fin = escrito[-1]
        self.assertEqual((fin["fase"], fin["ultimas"][-1]["nuevos"], fin["portales"]["portalinmobiliario"]["ok"]), ("listo", 1, True))

    def test_si_falla_no_se_pierde_lo_enviado(self):
        self.assertFalse(self.correr(falla=True)[0].borrado)


class Carpeta(unittest.TestCase):
    def test_solo_de_admins_y_con_su_nombre(self):
        self.assertTrue(envio_valido("radar/navegador/adm/1766300000000.json.gz", {"adm"}))
        self.assertFalse(envio_valido("radar/navegador/otro/1766300000000.json.gz", {"adm"}))
        self.assertFalse(envio_valido("radar/navegador/adm/x.json.gz", {"adm"}))
        self.assertFalse(envio_valido("radar/navegador/adm/a/1766300000000.json.gz", {"adm"}))
        self.assertFalse(envio_valido("radar/semilla/adm/1766300000000.json.gz", {"adm"}))


if __name__ == "__main__":
    unittest.main()
