"""nube.py: cuándo toca actualizar el Radar en Paginita Pro (sin red ni Firebase)."""
import sys
import unittest
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from nube import decidir  # noqa: E402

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


if __name__ == "__main__":
    unittest.main()
