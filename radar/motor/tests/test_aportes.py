"""Aportes del ayudante de la casa (radar/ayudante/): validar, juntar con la base y cuándo corre. Sin red."""
import gzip
import importlib.util
import json
import os
import sqlite3
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI.parent))
from nube import aporte_al_dia, aviso_valido, juntar_aporte  # noqa: E402

_spec = importlib.util.spec_from_file_location("ayudante", AQUI.parent.parent / "ayudante" / "ayudante.py")
ayudante = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ayudante)

ESQUEMA = """
CREATE TABLE listings (id TEXT PRIMARY KEY, source TEXT NOT NULL, ext_id TEXT NOT NULL, url TEXT, title TEXT,
  operation TEXT NOT NULL, ptype TEXT NOT NULL, comuna TEXT, lat REAL, lng REAL, price_value REAL,
  price_currency TEXT, image TEXT, first_seen TEXT, last_seen TEXT, active INTEGER DEFAULT 1, is_demo INTEGER DEFAULT 0,
  extra TEXT, checked_at TEXT, inactive_at TEXT, inactive_reason TEXT);
CREATE TABLE price_history (listing_id TEXT NOT NULL, seen_at TEXT NOT NULL, price_value REAL, price_currency TEXT,
  PRIMARY KEY (listing_id, seen_at));
"""


def aviso(**k):
    base = dict(id="portalinmobiliario:MLC-1", source="portalinmobiliario", ext_id="MLC-1",
                url="https://www.portalinmobiliario.com/MLC-1", title="Depto", operation="venta",
                ptype="departamento", comuna="Ñuñoa", lat=-33.45, lng=-70.6, price_value=5000.0,
                price_currency="UF", first_seen="2026-12-10T05:00:00+00:00", last_seen="2026-12-19T05:00:00+00:00",
                active=1, is_demo=0)
    base.update(k)
    return base


class Validar(unittest.TestCase):
    def test_bueno(self):
        self.assertIsNotNone(aviso_valido(aviso()))
        self.assertIsNotNone(aviso_valido(aviso(id="yapo:9", source="yapo", url="https://www.yapo.cl/x")))

    def test_otros_portales_no(self):
        self.assertIsNone(aviso_valido(aviso(id="toctoc:1", source="toctoc")))
        self.assertIsNone(aviso_valido(aviso(id="yapo:1")))           # id de otro portal

    def test_enlaces_ajenos_no(self):
        self.assertIsNone(aviso_valido(aviso(url="https://malo.example/x")))
        self.assertIsNone(aviso_valido(aviso(url="javascript:alert(1)")))
        self.assertIsNone(aviso_valido(aviso(image="javascript:x"))["image"])

    def test_tipos(self):
        self.assertIsNone(aviso_valido(aviso(price_value="5000")))
        self.assertIsNone(aviso_valido(aviso(lat=True)))
        self.assertIsNone(aviso_valido(aviso(title={"x": 1})))
        self.assertIsNone(aviso_valido(aviso(title="x" * 3000)))
        self.assertIsNone(aviso_valido(aviso(operation="robar")))
        self.assertEqual(aviso_valido(aviso(is_demo=1, raro="x"))["is_demo"], 0)
        self.assertNotIn("raro", aviso_valido(aviso(raro="x")))


class Juntar(unittest.TestCase):
    def setUp(self):
        self.conn = sqlite3.connect(":memory:")
        self.conn.executescript(ESQUEMA)

    def fila(self, id_="portalinmobiliario:MLC-1"):
        self.conn.row_factory = sqlite3.Row
        r = self.conn.execute("SELECT * FROM listings WHERE id=?", (id_,)).fetchone()
        self.conn.row_factory = None
        return dict(r) if r else None

    def test_formato_malo(self):
        with self.assertRaises(ValueError):
            juntar_aporte(self.conn, {"formato": 2, "avisos": []})

    def test_nuevo_y_historial(self):
        c = juntar_aporte(self.conn, {"formato": 1, "avisos": [aviso(), aviso(id="toctoc:1", source="toctoc")],
                                      "historial": [["portalinmobiliario:MLC-1", "2026-12-10", 5200, "UF"],
                                                    ["toctoc:1", "2026-12-10", 1, "UF"]]})
        self.assertEqual((c["nuevos"], c["descartados"]), (1, 1))
        self.assertEqual(self.fila()["price_value"], 5000)
        self.assertEqual(self.conn.execute("SELECT COUNT(*) FROM price_history").fetchone()[0], 1)

    def test_mas_nuevo_actualiza_y_conserva_primera_vez(self):
        juntar_aporte(self.conn, {"formato": 1, "avisos": [aviso(first_seen="2026-11-01T00:00:00+00:00")]})
        c = juntar_aporte(self.conn, {"formato": 1, "avisos": [aviso(
            price_value=4800.0, last_seen="2026-12-20T05:00:00+00:00", first_seen="2026-12-15T00:00:00+00:00")]})
        self.assertEqual(c["actualizados"], 1)
        f = self.fila()
        self.assertEqual((f["price_value"], f["first_seen"]), (4800, "2026-11-01T00:00:00+00:00"))

    def test_mas_viejo_no_pisa(self):
        juntar_aporte(self.conn, {"formato": 1, "avisos": [aviso(last_seen="2026-12-20T05:00:00+00:00")]})
        c = juntar_aporte(self.conn, {"formato": 1, "avisos": [aviso(price_value=1.0)]})
        self.assertEqual(c["actualizados"], 0)
        self.assertEqual(self.fila()["price_value"], 5000)

    def test_baja_y_vuelta(self):
        juntar_aporte(self.conn, {"formato": 1, "avisos": [aviso()]})
        juntar_aporte(self.conn, {"formato": 1, "avisos": [aviso(active=0, inactive_at="2026-12-19T06:00:00+00:00",
                                  inactive_reason="ya no está publicado", checked_at="2026-12-19T06:00:00+00:00")]})
        self.assertEqual(self.fila()["active"], 0)
        juntar_aporte(self.conn, {"formato": 1, "avisos": [aviso(last_seen="2026-12-21T05:00:00+00:00",
                                  checked_at="2026-12-19T06:00:00+00:00")]})
        f = self.fila()
        self.assertEqual((f["active"], f["inactive_at"]), (1, None))


class AlDia(unittest.TestCase):
    ahora = datetime(2026, 12, 20, 12, tzinfo=timezone.utc)

    def test_reciente_y_bien(self):
        d = {"generado": "2026-12-20T07:00:00+00:00",
             "fuentes": {"portalinmobiliario": {"status": "done"}, "yapo": {"status": "blocked"}, "toctoc": {"status": "done"}}}
        self.assertEqual(set(aporte_al_dia(d, self.ahora)), {"portalinmobiliario"})

    def test_viejo_no_cuenta(self):
        d = {"generado": "2026-12-18T07:00:00+00:00", "fuentes": {"yapo": {"status": "done"}}}
        self.assertEqual(aporte_al_dia(d, self.ahora), {})
        self.assertEqual(aporte_al_dia(None, self.ahora), {})


class Toca(unittest.TestCase):
    tz = timezone(timedelta(hours=-3))

    def t(self, d, h, m=0):
        return datetime(2026, 12, d, h, m, tzinfo=self.tz)

    def test_primera_vez(self):
        self.assertTrue(ayudante.toca(self.t(20, 1), 2, {}))

    def test_ya_corrio_hoy(self):
        est = {"ultimo_ok": self.t(20, 2, 5).isoformat(), "ultimo_intento": self.t(20, 2, 5).isoformat()}
        self.assertFalse(ayudante.toca(self.t(20, 9, 59), 2, est))
        self.assertTrue(ayudante.toca(self.t(20, 10, 1), 2, est))               # el segundo horario
        self.assertFalse(ayudante.toca(self.t(20, 15), 2, est, turnos=1))
        self.assertTrue(ayudante.toca(self.t(21, 2, 1), 2, est, turnos=1))

    def test_horarios(self):
        self.assertEqual(ayudante.horarios(2, 3), [2, 10, 18])
        self.assertEqual(ayudante.horarios(20, 3), [4, 12, 20])
        self.assertEqual(ayudante.ultimo_turno(self.t(20, 1), 2, 3), self.t(19, 18))
        self.assertEqual(ayudante.ultimo_turno(self.t(20, 17), 2, 3), self.t(20, 10))

    def test_maquina_apagada_se_pone_al_dia(self):
        est = {"ultimo_ok": self.t(18, 2).isoformat(), "ultimo_intento": self.t(18, 2).isoformat()}
        self.assertTrue(ayudante.toca(self.t(20, 18), 2, est))

    def test_tras_falla_espera_3_horas(self):
        est = {"ultimo_ok": self.t(19, 2).isoformat(), "ultimo_intento": self.t(20, 2).isoformat()}
        self.assertFalse(ayudante.toca(self.t(20, 4), 2, est))
        self.assertTrue(ayudante.toca(self.t(20, 5, 1), 2, est))


class Cuota(unittest.TestCase):
    tz = timezone(timedelta(hours=-3))

    def t(self, d, h, m=0):
        return datetime(2026, 12, d, h, m, tzinfo=self.tz)

    def test_mil_al_dia_en_tres_partes_y_nunca_mas(self):
        lecturas, total = [], []
        for d in (20, 21):
            for h in (2, 5, 10, 13, 18, 21):                                    # con reintentos de por medio
                n = ayudante.cuota(self.t(d, h, 3), {"lecturas": lecturas})
                lecturas = [*lecturas, [self.t(d, h, 3).isoformat(), n]]
                total.append(n)
        self.assertEqual(total[:4], [333, 333, 333, 1])
        for i in range(len(lecturas)):
            ini = datetime.fromisoformat(lecturas[i][0])
            self.assertLessEqual(sum(n for c, n in lecturas if ini <= datetime.fromisoformat(c) < ini + timedelta(hours=23)), 1000)

    def test_tres_horarios_seguidos_dan_lo_mismo_cada_dia(self):
        lecturas = []
        for d in (20, 21, 22):
            for h in (2, 10, 18):
                n = ayudante.cuota(self.t(d, h, 5), {"lecturas": lecturas})
                self.assertEqual(n, 333)
                lecturas = [*ayudante.lecturas_del_dia(self.t(d, h, 5), {"lecturas": lecturas}), [self.t(d, h, 5).isoformat(), n]]

    def test_despues_de_un_bloqueo_va_lento_una_semana(self):
        est = {"portal_bloqueado": self.t(20, 2).isoformat()}
        self.assertEqual(ayudante.cuota(self.t(21, 10), est), 0)
        self.assertEqual(ayudante.cuota(self.t(22, 2), est), 100)
        self.assertEqual(ayudante.cuota(self.t(27, 10), est), 333)

    def test_yapo_una_vez_al_dia(self):
        est = {"yapo_ok": self.t(20, 2).isoformat()}
        self.assertEqual(ayudante.fuentes_de_hoy(self.t(20, 10), est), ["portalinmobiliario"])
        self.assertEqual(ayudante.fuentes_de_hoy(self.t(21, 2, 1), est), ["portalinmobiliario", "yapo"])


class Corrida(unittest.TestCase):
    """La corrida entera con portales y Storage de mentira."""

    def setUp(self):
        from unittest import mock
        self.dir = Path(tempfile.mkdtemp())
        (self.dir / "data").mkdir()
        conn = sqlite3.connect(str(self.dir / "data" / "inmuebles.db"))
        conn.executescript(ESQUEMA)
        for i in range(3):
            a = aviso(id=f"portalinmobiliario:MLC-{i}", ext_id=f"MLC-{i}")
            conn.execute(f"INSERT INTO listings({','.join(a)}) VALUES({','.join('?' * len(a))})", list(a.values()))
        conn.execute("INSERT INTO price_history VALUES('portalinmobiliario:MLC-1','2026-12-10',5000,'UF')")
        conn.commit()
        conn.close()
        self.subidas, self.leidas, self.falla, self.portal = [], [], False, "done"
        self.ahora = datetime(2026, 12, 20, 2, 5, tzinfo=timezone(timedelta(hours=-3)))

        def sube(ruta, **k):
            if self.falla:
                raise OSError("sin internet")
            self.subidas.append(json.loads(gzip.decompress(Path(ruta).read_bytes())))

        def lee(paginas):
            self.leidas.append(paginas)
            return {"status": self.portal, "paginas": paginas, "avisos": 5 if self.portal == "done" else 0, "nuevos": 1}

        from app import turnos
        blob = mock.Mock(upload_from_filename=sube)
        for p in (mock.patch.multiple(ayudante, BASE=self.dir, ESTADO=self.dir / "estado.json",
                                      PENDIENTE=self.dir / "pendiente.json.gz", cargar_motor=lambda: (None, None, None),
                                      ahora_chile=lambda: self.ahora, leer_portal=lee,
                                      leer_yapo=lambda *a: {"status": "done", "avisos": 2, "nuevos": 0},
                                      conectar_bucket=lambda: mock.Mock(blob=lambda n: blob)),
                  mock.patch.multiple(turnos, avance=lambda f: {}, topes=lambda f: []),
                  mock.patch.dict(os.environ, RADAR_DATA=str(self.dir / "data"))):
            p.start()
            self.addCleanup(p.stop)

    def test_dos_horarios(self):
        ayudante.corrida()
        self.ahora += timedelta(hours=8)
        ayudante.corrida()
        self.assertEqual(self.leidas, [333, 333])
        una, dos = self.subidas
        self.assertEqual((una["formato"], len(una["avisos"]), una["historial"]),
                         (1, 3, [["portalinmobiliario:MLC-1", "2026-12-10", 5000.0, "UF"]]))
        self.assertEqual(set(dos["fuentes"]), {"yapo", "portalinmobiliario"})   # Yapo sigue al día sin releerlo
        self.assertEqual([n for _, n in dos["informe"]["lecturas"]], [333, 333])

    def test_si_falla_la_subida_no_vuelve_a_leer(self):
        self.falla = True
        with self.assertRaises(OSError):
            ayudante.corrida()
        self.ahora += timedelta(hours=3, minutes=1)
        self.assertTrue(ayudante.toca(self.ahora, 2, ayudante.leer_estado()))
        self.falla = False
        ayudante.corrida()
        self.assertEqual((self.leidas, len(self.subidas)), ([333], 1))
        self.assertFalse(ayudante.toca(self.ahora, 2, ayudante.leer_estado()))
        self.assertFalse(ayudante.PENDIENTE.exists())

    def test_con_verificacion_descansa(self):
        self.portal = "blocked"
        ayudante.corrida()
        self.ahora += timedelta(hours=8)
        ayudante.corrida()
        self.assertEqual(self.leidas, [333])
        self.assertIn("descansa", ayudante.leer_estado()["mensaje"])


class Descanso(unittest.TestCase):
    def test_portal_descansa_tras_pedir_verificacion(self):
        t = datetime(2026, 12, 20, 2, tzinfo=timezone(timedelta(hours=-3)))
        est = {"portal_bloqueado": t.isoformat()}
        self.assertEqual(ayudante.fuentes_de_hoy(t + timedelta(hours=24), est), ["yapo"])
        self.assertIn("portalinmobiliario", ayudante.fuentes_de_hoy(t + timedelta(hours=48), est))
        self.assertIn("portalinmobiliario", ayudante.fuentes_de_hoy(t, {}))

    def test_probar_no_molesta_al_portal_mientras_descansa(self):
        import contextlib
        import io
        from types import SimpleNamespace
        from unittest import mock
        from app import scrapers, turnos
        http = SimpleNamespace(fetch=lambda url, retries=3: SimpleNamespace(status="ok"))
        guardado = {}
        muro = {"estado": "blocked", "total": None, "paginas": None, "pruebas": [], "cortes": []}

        def correr(est):
            salida = io.StringIO()
            with mock.patch.multiple(ayudante, cargar_motor=lambda: (None, None, None), subir=lambda *a: None,
                                     leer_estado=lambda: est, guardar_estado=lambda **k: guardado.update(k)), \
                    mock.patch.object(scrapers, "PoliteSession", lambda: http), \
                    mock.patch.object(turnos, "sondear", return_value=muro) as sondear, contextlib.redirect_stdout(salida):
                ayudante.probar()
            return sondear.call_count, salida.getvalue()

        n, texto = correr({"portal_bloqueado": ayudante.ahora_chile().isoformat()})
        self.assertEqual((n, guardado), (0, {}))
        self.assertIn("descansa hasta", texto)
        n, texto = correr({})
        self.assertEqual(n, 1)
        self.assertIn("NO responde normal (blocked)", texto)
        self.assertIn("portal_bloqueado", guardado)                        # y desde ahí descansa


class Pausas(unittest.TestCase):
    def test_pausa_propia_del_sitio(self):
        from unittest import mock
        from app.scrapers import base
        pausas = base.leer_pausas("www.portalinmobiliario.com=4-7,malo")
        self.assertEqual(pausas, {"www.portalinmobiliario.com": (4.0, 7.0)})
        with mock.patch.object(base, "PAUSAS", pausas):
            s = base.PoliteSession()
            self.assertEqual(s._host("https://www.portalinmobiliario.com/x")[1].pausa, (4.0, 7.0))
            self.assertIsNone(s._host("https://www.yapo.cl/x")[1].pausa)

if __name__ == "__main__":
    unittest.main()
