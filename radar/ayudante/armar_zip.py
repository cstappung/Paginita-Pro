"""Arma ayudante-radar.zip para instalar en la máquina de la casa: este folder + el motor (radar/motor/app).

Uso:  python radar/ayudante/armar_zip.py [destino.zip]   (por defecto ./ayudante-radar.zip)
"""
import sys
import zipfile
from pathlib import Path

AQUI = Path(__file__).resolve().parent
MOTOR = AQUI.parent / "motor" / "app"
RAIZ = "ayudante-radar/"
ARRIBA = ["LEEME.txt", "instalar.sh", "radar-ayudante", "radar-ayudante.service"]
PROGRAMA = ["ayudante.py", "requisitos.txt"]


def entrada(z: zipfile.ZipFile, origen: Path, nombre: str, ejecutable: bool = False) -> None:
    info = zipfile.ZipInfo(RAIZ + nombre, date_time=(2026, 1, 1, 0, 0, 0))
    info.external_attr = (0o755 if ejecutable else 0o644) << 16
    info.compress_type = zipfile.ZIP_DEFLATED
    z.writestr(info, origen.read_bytes())


def main() -> None:
    destino = Path(sys.argv[1] if len(sys.argv) > 1 else "ayudante-radar.zip")
    with zipfile.ZipFile(destino, "w") as z:
        for n in ARRIBA:
            entrada(z, AQUI / n, n, n in ("instalar.sh", "radar-ayudante"))
        for n in PROGRAMA:
            entrada(z, AQUI / n, "programa/" + n)
        for f in sorted(MOTOR.rglob("*")):
            if f.is_file() and "__pycache__" not in f.parts and f.suffix != ".pyc":
                entrada(z, f, "programa/motor/app/" + f.relative_to(MOTOR).as_posix())
    print(f"{destino} listo")


if __name__ == "__main__":
    main()
