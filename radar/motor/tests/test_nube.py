"""nube.py: cuándo toca actualizar el Radar en Paginita Pro (sin red ni Firebase)."""
import sys
import unittest
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from nube import decidir, semilla_valida  # noqa: E402

H = 3600_000


def ms(dt: datetime) -> int:
    return int(dt.timestamp() * 1000)


class Decidir(unittest.TestCase):
    ahora = datetime(2026, 12, 20, 15, 0, tzinfo=timezone.utc)

    def test_primera_vez_sin_nada_espera_la_hora_diaria(self):
        self.assertEqual(decidir(None, None, self.ahora), "diaria")
        temprano = datetime(2026, 12, 20, 8, 0, tzinfo=timezone.utc)
        self.assertIsNone(decidir(None, None, temprano))

    def test_primera_vez_pedida(self):
        temprano = datetime(2026, 12, 20, 8, 0, tzinfo=timezone.utc)
        self.assertEqual(decidir(None, {"at": ms(temprano) - 1000}, temprano), "pedido")

    def test_pedido_respeta_la_espera_de_6_horas(self):
        est = {"fase": "listo", "inicio": ms(self.ahora) - 3 * H}
        self.assertIsNone(decidir(est, {"at": ms(self.ahora) - 1000}, self.ahora))
        est = {"fase": "listo", "inicio": ms(self.ahora) - 7 * H}
        self.assertEqual(decidir(est, {"at": ms(self.ahora) - 1000}, self.ahora), "pedido")

    def test_pedido_viejo_no_cuenta(self):
        est = {"fase": "listo", "inicio": ms(self.ahora) - 5 * H - 1}
        hoy9 = ms(self.ahora.replace(hour=9))
        self.assertLess(est["inicio"], hoy9 + 2 * H)
        est = {"fase": "listo", "inicio": hoy9 + 60_000}
        self.assertIsNone(decidir(est, {"at": hoy9}, self.ahora.replace(hour=23)))

    def test_en_curso_no_se_pisa(self):
        est = {"fase": "actualizando", "inicio": ms(self.ahora) - 8 * H + 2 * H}
        self.assertIsNone(decidir(est, {"at": ms(self.ahora)}, self.ahora))

    def test_una_diaria_por_dia(self):
        est = {"fase": "listo", "inicio": ms(self.ahora.replace(hour=9, minute=5))}
        self.assertIsNone(decidir(est, None, self.ahora.replace(hour=20)))
        ayer = {"fase": "listo", "inicio": ms(self.ahora.replace(day=19, hour=9))}
        self.assertEqual(decidir(ayer, None, self.ahora), "diaria")

    def test_tras_una_falla_se_reintenta_a_las_2_horas(self):
        est = {"fase": "error", "inicio": ms(self.ahora) - 3 * H}
        self.assertEqual(decidir(est, {"at": ms(self.ahora)}, self.ahora), "pedido")

    # «Enviar al Radar»: páginas enviadas desde el navegador (navegador.py)
    def test_envio_corre_a_los_20_minutos_sin_esperar_las_6_horas(self):
        est = {"fase": "listo", "inicio": ms(self.ahora) - 2 * H, "lectura": ms(self.ahora) - 2 * H}
        self.assertEqual(decidir(est, None, self.ahora, envios=True), "envio")
        self.assertIsNone(decidir(est, None, self.ahora, envios=False))
        recien = {**est, "inicio": ms(self.ahora) - 10 * 60_000}
        self.assertIsNone(decidir(recien, None, self.ahora, envios=True))
        self.assertIsNone(decidir({**est, "fase": "publicando"}, None, self.ahora, envios=True))

    def test_un_envio_no_corre_la_pausa_ni_la_diaria(self):
        # la última que leyó portales fue ayer: aunque hubo un envío hace 1 h, hoy toca la diaria
        est = {"fase": "listo", "motivo": "envio", "inicio": ms(self.ahora) - H,
               "lectura": ms(self.ahora.replace(day=19, hour=9))}
        self.assertEqual(decidir(est, None, self.ahora), "diaria")
        # y un pedido posterior a la última lectura (de hace 7 h) cuenta aunque el envío sea más nuevo
        est = {"fase": "listo", "inicio": ms(self.ahora) - H, "lectura": ms(self.ahora.replace(hour=8))}
        self.assertEqual(decidir(est, {"at": ms(self.ahora) - 2 * H}, self.ahora), "pedido")

    def test_la_diaria_va_antes_que_un_envio(self):
        ayer = {"fase": "listo", "inicio": ms(self.ahora.replace(day=19, hour=9))}
        self.assertEqual(decidir(ayer, None, self.ahora, envios=True), "diaria")

    def test_si_falla_un_envio_no_se_adelanta_una_lectura(self):
        est = {"fase": "error", "motivo": "envio", "inicio": ms(self.ahora) - 3 * H, "lectura": ms(self.ahora) - 4 * H}
        self.assertIsNone(decidir(est, {"at": ms(self.ahora)}, self.ahora))
        self.assertEqual(decidir(est, None, self.ahora, envios=True), "envio")
        self.assertIsNone(decidir({**est, "inicio": ms(self.ahora) - H}, None, self.ahora, envios=True))


class Semilla(unittest.TestCase):
    def test_la_subida_en_la_consola_vale(self):
        self.assertTrue(semilla_valida("radar/semilla/Radar.zip", set()))

    def test_la_de_un_admin_vale(self):
        self.assertTrue(semilla_valida("radar/semilla/abc/semilla.zip", {"abc"}))

    def test_la_de_cualquier_otra_cuenta_no(self):
        self.assertFalse(semilla_valida("radar/semilla/xyz/semilla.zip", {"abc"}))

    def test_solo_zip_y_solo_en_su_carpeta(self):
        self.assertFalse(semilla_valida("radar/semilla/abc/otra/semilla.zip", {"abc"}))
        self.assertFalse(semilla_valida("radar/semilla/notas.txt", set()))
        self.assertFalse(semilla_valida("radar/datos/v1/x.zip", set()))


class _Blob:
    def __init__(self, name, data, updated):
        self.name, self.data, self.updated = name, data, updated

    def download_as_bytes(self):
        return self.data


class _Bucket:
    def __init__(self, blobs):
        self.blobs = {b.name: b for b in blobs}

    def get_blob(self, name):
        return self.blobs.get(name)

    def list_blobs(self, prefix=""):
        return [b for n, b in self.blobs.items() if n.startswith(prefix)]


class BajarEstado(unittest.TestCase):
    """Lo guardado gana, salvo una semilla de un admin subida después."""

    def _zip(self):
        import io, zipfile
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as z:
            z.writestr("Radar/data/avisos.db", b"semilla")
        return buf.getvalue()

    def _tar(self):
        import io, tarfile
        buf = io.BytesIO()
        with tarfile.open(fileobj=buf, mode="w:gz") as t:
            info = tarfile.TarInfo("avisos.db"); info.size = 7
            t.addfile(info, io.BytesIO(b"guarda!"))
        return buf.getvalue()

    def _correr(self, t_estado, t_semilla):
        import tempfile
        from nube import ESTADO_BLOB, bajar_estado
        blobs = [_Blob("radar/semilla/abc/semilla.zip", self._zip(), t_semilla)]
        if t_estado:
            blobs.append(_Blob(ESTADO_BLOB, self._tar(), t_estado))
        with tempfile.TemporaryDirectory() as tmp:
            origen = bajar_estado(_Bucket(blobs), Path(tmp) / "data", {"abc"})
            return origen, (Path(tmp) / "data" / "avisos.db").read_bytes()

    def test_sin_estado_usa_la_semilla(self):
        self.assertEqual(self._correr(None, datetime(2026, 12, 20, tzinfo=timezone.utc))[1], b"semilla")

    def test_estado_mas_nuevo_gana(self):
        o, d = self._correr(datetime(2026, 12, 21, tzinfo=timezone.utc), datetime(2026, 12, 20, tzinfo=timezone.utc))
        self.assertEqual((o, d), ("guardado", b"guarda!"))

    def test_semilla_subida_despues_gana(self):
        o, d = self._correr(datetime(2026, 12, 20, tzinfo=timezone.utc), datetime(2026, 12, 21, tzinfo=timezone.utc))
        self.assertEqual(d, b"semilla")


if __name__ == "__main__":
    unittest.main()
