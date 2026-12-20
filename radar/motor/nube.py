"""Radar en Paginita Pro: la actualización en segundo plano.

Lo corre .github/workflows/radar-datos.yml cada 30 minutos. Casi siempre solo mira Firebase y termina en segundos:
actualiza de verdad cuando (a) alguien pulsó «Pedir actualización» en radar.html y pasaron 6 h desde la última, o
(b) es la corrida diaria (desde las 9:00 UTC, las 6 de la mañana en Chile en verano) y hoy no hubo ninguna.

Una actualización:
  1. baja el estado guardado (radar/privado/estado.tar.gz: la base SQLite, el historial, las fuentes de entorno y
     el mapa base). La primera vez, si no existe, lo saca del .zip que se subió a radar/semilla/ (el paquete
     original de la app, con su carpeta data/), o parte de cero;
  2. corre la actualización diaria de la app original (scheduler.payload(): los 4 portales, todas las comunas,
     respetando robots.txt y las pausas entre pedidos) y refresca las fuentes públicas vencidas;
  3. exporta los avisos analizados (exportar.build(solo_datos=True)) y los sube comprimidos a
     radar/datos/<version>/; luego cambia radar/estado/version, y así todos los navegadores ven los nuevos;
  4. guarda el estado nuevo y borra las versiones viejas.
Va escribiendo en radar/estado en qué va, para que la página lo muestre.

Uso:  python nube.py --revisar  (solo dice si toca: el flujo instala el motor únicamente entonces)
      python nube.py            (decide solo si toca)
      python nube.py --forzar   (actualiza ya: «Run workflow» en GitHub)
Variables: FIREBASE_SERVICE_ACCOUNT (JSON de la cuenta de servicio), opcionales RADAR_BUCKET y RADAR_DB_URL.
"""
from __future__ import annotations

import argparse
import gzip
import io
import json
import logging
import os
import shutil
import sys
import tarfile
import tempfile
import threading
import time
import zipfile
from datetime import datetime, timezone
from pathlib import Path

log = logging.getLogger("radar.nube")

BUCKET = os.environ.get("RADAR_BUCKET") or "mi-pagina-pro.firebasestorage.app"
DB_URL = os.environ.get("RADAR_DB_URL") or "https://mi-pagina-pro-default-rtdb.firebaseio.com"
ESTADO_BLOB = "radar/privado/estado.tar.gz"
SEMILLA = "radar/semilla/"
DATOS = "radar/datos/"
ESPERA_H = 6            # entre una actualización y la siguiente (lo mismo dice radar.html)
HORA_DIARIA_UTC = 9
GUARDAR_VERSIONES = 2   # la actual y la anterior (quien tenga la página abierta sigue leyendo la suya)
ULTIMAS = 12            # corridas que se recuerdan en radar/estado/ultimas
PORTALES = ["portalinmobiliario", "toctoc", "yapo", "chilepropiedades"]


def ahora_ms() -> int:
    return int(time.time() * 1000)


# ---------------------------------------------------------------- Firebase
def conectar():
    import firebase_admin
    from firebase_admin import credentials, db, storage

    cred = json.loads(os.environ["FIREBASE_SERVICE_ACCOUNT"])
    firebase_admin.initialize_app(credentials.Certificate(cred), {"databaseURL": DB_URL, "storageBucket": BUCKET})
    return db, storage.bucket()


def decidir(estado: dict | None, pedido: dict | None, ahora: datetime) -> str | None:
    """Qué corrida toca ahora: "pedido", "diaria" o None. Pura: la prueba tests/test_nube.py."""
    est = estado or {}
    ms = int(ahora.timestamp() * 1000)
    ini = int(est.get("inicio") or 0)
    if est.get("fase") in ("preparando", "actualizando", "publicando") and ms - ini < 7 * 3600_000:
        return None                                    # hay una en curso (o murió hace poco: se espera)
    espera = 2 if est.get("fase") == "error" else ESPERA_H     # tras una falla se reintenta antes
    if ini and ms - ini < espera * 3600_000:
        return None
    if pedido and int(pedido.get("at") or 0) > ini:
        return "pedido"
    hoy = ahora.replace(hour=HORA_DIARIA_UTC, minute=0, second=0, microsecond=0)
    if ahora >= hoy and ini < int(hoy.timestamp() * 1000):
        return "diaria"
    return None


class Estado:
    """radar/estado: lo que muestra la página."""

    def __init__(self, ref, previo: dict | None, motivo: str):
        self.ref = ref
        self.previo = previo or {}
        self.motivo = motivo
        self.inicio = ahora_ms()

    def poner(self, fase: str, mensaje: str, avance: float | None = None, **extra) -> None:
        cambios = {"fase": fase, "mensaje": mensaje, "inicio": self.inicio, "motivo": self.motivo, **extra}
        if avance is not None:
            cambios["avance"] = round(max(0.0, min(1.0, avance)), 3)
        try:
            self.ref.update(cambios)
        except Exception as exc:  # noqa: BLE001 - que un fallo al informar no tumbe la actualización
            log.warning("No se pudo escribir radar/estado: %s", exc)

    def cerrar(self, ok: bool, **extra) -> None:
        ultimas = list(self.previo.get("ultimas") or [])[-(ULTIMAS - 1):]
        ultimas.append({"inicio": self.inicio, "fin": ahora_ms(), "ok": ok, "motivo": self.motivo,
                        **({"nuevos": extra.pop("nuevos")} if "nuevos" in extra else {})})
        self.poner("listo" if ok else "error", extra.pop("mensaje", "Lista" if ok else "Falló"), fin=ahora_ms(),
                   ultimas=ultimas, **extra)


# ---------------------------------------------------------------- estado guardado
def semilla_valida(nombre: str, admins: set[str]) -> bool:
    """Un zip sirve de semilla si se subió en la consola (radar/semilla/x.zip) o lo subió un admin desde
    radar.html (radar/semilla/<uid>/semilla.zip, con <uid> en admins/): las reglas de Storage dejan que
    cualquiera con sesión escriba en su carpeta, así que el resto se ignora."""
    if not nombre.startswith(SEMILLA) or not nombre.lower().endswith(".zip"):
        return False
    partes = nombre[len(SEMILLA):].split("/")
    return len(partes) == 1 or (len(partes) == 2 and partes[0] in admins)


def bajar_estado(bucket, data: Path, admins: set[str] = frozenset()) -> str:
    data.mkdir(parents=True, exist_ok=True)
    zips = [b for b in bucket.list_blobs(prefix=SEMILLA) if semilla_valida(b.name, admins)]
    z = max(zips, key=lambda b: b.updated) if zips else None
    blob = bucket.get_blob(ESTADO_BLOB)
    # Lo guardado gana, salvo que un admin haya subido una semilla después (p. ej. la primera corrida
    # partió de cero antes de que alcanzara a subir su zip): entonces se parte de nuevo desde la semilla.
    if blob is not None and (z is None or z.updated <= blob.updated):
        with tarfile.open(fileobj=io.BytesIO(blob.download_as_bytes()), mode="r:gz") as t:
            t.extractall(data, filter="data")
        return "guardado"
    if z is not None:
        with zipfile.ZipFile(io.BytesIO(z.download_as_bytes())) as zf:
            for info in zf.infolist():
                partes = Path(info.filename).parts
                if "data" not in partes or info.is_dir():
                    continue
                rel = Path(*partes[partes.index("data") + 1:])
                if not rel.parts or rel.is_absolute() or ".." in rel.parts:
                    continue
                dest = data / rel
                dest.parent.mkdir(parents=True, exist_ok=True)
                with zf.open(info) as src, open(dest, "wb") as dst:
                    shutil.copyfileobj(src, dst)
        return "semilla " + z.name
    return "vacío"


def subir_estado(bucket, data: Path) -> None:
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as t:
        for p in sorted(data.iterdir()):
            if p.name.endswith((".tmp", "-journal", "-wal", "-shm")):
                continue
            t.add(p, arcname=p.name)
    blob = bucket.blob(ESTADO_BLOB)
    blob.upload_from_string(buf.getvalue(), content_type="application/gzip")


def subir_datos(bucket, carpeta: Path, version: str) -> int:
    total = 0
    for f in sorted(carpeta.glob("*.json")):
        gz = gzip.compress(f.read_bytes(), 6)
        blob = bucket.blob(f"{DATOS}{version}/{f.name}")
        blob.content_encoding = "gzip"
        blob.cache_control = "private, max-age=31536000, immutable"
        blob.upload_from_string(gz, content_type="application/json")
        total += len(gz)
    return total


def borrar_viejas(bucket, actual: str) -> None:
    versiones = sorted({b.name[len(DATOS):].split("/", 1)[0] for b in bucket.list_blobs(prefix=DATOS)})
    quedan = set(([v for v in versiones if v != actual][-(GUARDAR_VERSIONES - 1):] if GUARDAR_VERSIONES > 1 else []) + [actual])
    for v in versiones:
        if v not in quedan:
            for b in bucket.list_blobs(prefix=f"{DATOS}{v}/"):
                b.delete()


# ---------------------------------------------------------------- la corrida
def admins_de_la_base() -> set[str]:
    try:
        from firebase_admin import db
        return {uid for uid, v in (db.reference("admins").get() or {}).items() if v is True}
    except Exception as exc:  # noqa: BLE001 - sin la lista solo cuentan las semillas subidas en la consola
        log.warning("No se pudo leer admins/: %s", exc)
        return set()


def actualizar(est: Estado, bucket, data: Path) -> None:
    est.poner("preparando", "Bajando los datos guardados", 0.02)
    origen = bajar_estado(bucket, data, admins_de_la_base())
    log.info("Estado de partida: %s", origen)
    est.poner("preparando", {"guardado": "Partiendo de los datos guardados", "vacío": "Partiendo de cero (no hay zip ni datos guardados)"}
              .get(origen, "Partiendo de tu zip"), 0.03)

    os.environ["RADAR_DATA"] = str(data)       # antes de importar la app: config.py lo lee al cargarse
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from app import db as rdb, entorno, exportar, pipeline, pois, scheduler

    rdb.init_db()
    est.poner("actualizando", "Revisando las fuentes públicas (delitos, riesgos, lugares)", 0.04)
    entorno.refresh()                          # solo lo vencido; lo que falle sigue con la copia anterior
    try:
        pois.ensure_loaded(background=False)
    except Exception as exc:  # noqa: BLE001
        log.warning("Lugares: %s", exc)

    # La actualización diaria de la app, mientras se informa el avance cada minuto
    fin = threading.Event()

    def informar() -> None:
        while not fin.wait(60):
            s = pipeline.STATE.snapshot()
            hechos, total = s.get("done_tasks") or 0, s.get("total_tasks") or 0
            avance = 0.05 + 0.85 * (hechos / total if total else 0)
            c = s.get("counters") or {}
            est.poner("actualizando", f"Leyendo los portales: {c.get('avisos', 0)} avisos, {c.get('nuevos', 0)} nuevos", avance,
                      tareas=[hechos, total])

    hilo = threading.Thread(target=informar, daemon=True)
    hilo.start()
    try:
        res = scheduler.run_now()
    finally:
        fin.set()
    contadores = res.get("counters") or {}
    fuentes = res.get("sources") or {}

    est.poner("publicando", "Calculando precios de mercado y publicando", 0.92)
    with tempfile.TemporaryDirectory() as tmp:
        exportar.build(out=Path(tmp), solo_datos=True)
        meta = json.loads((Path(tmp) / "datos" / "meta.json").read_text(encoding="utf-8"))
        version = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M")
        peso = subir_datos(bucket, Path(tmp) / "datos", version)
    log.info("Publicada la versión %s (%.1f MB comprimidos)", version, peso / 1e6)

    por_fuente = (meta.get("counts") or {}).get("por_fuente") or {}
    portales = {}
    for f in PORTALES:
        s = fuentes.get(f) or {}
        portales[f] = {"avisos": int(por_fuente.get(f, 0)), "ok": s.get("status") not in ("error", "blocked")}
    est.cerrar(True, version=version, generado=meta.get("generated_at"), avisos=(meta.get("counts") or {}).get("total"),
               portales=portales, nuevos=int(contadores.get("nuevos", 0)), mensaje="Lista", avance=1)
    subir_estado(bucket, data)
    borrar_viejas(bucket, version)


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s", datefmt="%H:%M:%S")
    p = argparse.ArgumentParser()
    p.add_argument("--forzar", action="store_true", help="Actualizar ya, sin mirar la espera ni el pedido")
    p.add_argument("--revisar", action="store_true",
                   help="Solo decir si toca (toca=<motivo> en $GITHUB_OUTPUT), sin instalar ni correr el motor")
    a = p.parse_args()
    if not os.environ.get("FIREBASE_SERVICE_ACCOUNT"):
        print("::warning::Falta el secreto FIREBASE_SERVICE_ACCOUNT: el Radar no se puede actualizar.")
        return
    fdb, bucket = conectar()
    ref = fdb.reference("radar/estado")
    estado = ref.get()
    motivo = "manual" if a.forzar else decidir(estado, fdb.reference("radar/pedido").get(), datetime.now(timezone.utc))
    if a.revisar:
        salida = os.environ.get("GITHUB_OUTPUT")
        if salida:
            with open(salida, "a", encoding="utf-8") as f:
                f.write(f"toca={motivo or ''}\n")
        log.info("¿Toca actualizar? %s", motivo or "no")
        if motivo:
            # La página muestra «Partió: instalando el motor» mientras se instala (un par de minutos).
            # Campo aparte: tocar fase/inicio aquí haría que la corrida de verdad creyera que ya hay una en curso.
            try:
                ref.update({"turno": ahora_ms()})
            except Exception as exc:  # noqa: BLE001
                log.warning("No se pudo avisar el turno: %s", exc)
        return
    if not motivo:
        log.info("No toca actualizar todavía")
        return
    est = Estado(ref, estado, motivo)
    with tempfile.TemporaryDirectory() as tmp:
        try:
            actualizar(est, bucket, Path(tmp) / "data")
        except BaseException as exc:
            log.exception("La actualización falló")
            est.cerrar(False, mensaje=f"{type(exc).__name__}: {exc}"[:300])
            raise


if __name__ == "__main__":
    main()
