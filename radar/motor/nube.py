"""Radar en Paginita Pro: la actualización en segundo plano.

Lo corre .github/workflows/radar-datos.yml cada 30 minutos. Casi siempre solo mira Firebase y termina en segundos:
actualiza de verdad cuando (a) alguien pulsó «Pedir actualización» en radar.html y pasaron 6 h desde la última, o
(b) es la corrida diaria (desde las 9:00 UTC, las 6 de la mañana en Chile en verano) y hoy no hubo ninguna.
(c) Si solo hay páginas enviadas desde el navegador (radar/navegador/), hace una corrida «envío»: no lee ningún
portal, solo las junta, ubica y publica (unos minutos); no cuenta para la pausa de 6 h.

Una actualización:
  1. baja el estado guardado (radar/privado/estado.tar.gz: la base SQLite, el historial, las fuentes de entorno y
     el mapa base). La primera vez, si no existe, lo saca del .zip que se subió a radar/semilla/ (el paquete
     original de la app, con su carpeta data/), o parte de cero;
  2. corre la actualización diaria de la app original (scheduler.payload(): los 4 portales, todas las comunas,
     respetando robots.txt y las pausas entre pedidos) y refresca las fuentes públicas vencidas;
     Después junta la foto más nueva que subió el ayudante de la casa (radar/ayudante/: Portal Inmobiliario
     y Yapo, que rechazan a los servidores) desde radar/aportes/, y las páginas de Portal Inmobiliario que una
     admin envió desde su navegador (radar/navegador/, ver navegador.py);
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
from datetime import datetime, timedelta, timezone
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
UBICAR_POR_CORRIDA = 600  # direcciones nuevas a OpenStreetMap por corrida (~11 min a 1 por segundo)
TOCTOC_POR_CORRIDA = 200  # páginas de TocToc por barrio en cada diaria (~12 min; una vuelta completa, unos 5 días)
ULTIMAS = 12            # corridas que se recuerdan en radar/estado/ultimas
PORTALES = ["portalinmobiliario", "toctoc", "yapo", "chilepropiedades"]
NAVEGADOR = "radar/navegador/"
ESPERA_ENVIO_MIN = 20   # entre una corrida y una de «envío»
NAVEGADOR_VIGENTE_D = 3 # un envío del navegador así de reciente cuenta como «Portal Inmobiliario al día»


def ahora_ms() -> int:
    return int(time.time() * 1000)


# ---------------------------------------------------------------- Firebase
def conectar():
    import firebase_admin
    from firebase_admin import credentials, db, storage

    cred = json.loads(os.environ["FIREBASE_SERVICE_ACCOUNT"])
    firebase_admin.initialize_app(credentials.Certificate(cred), {"databaseURL": DB_URL, "storageBucket": BUCKET})
    return db, storage.bucket()


def decidir(estado: dict | None, pedido: dict | None, ahora: datetime, envios: bool = False) -> str | None:
    """Qué corrida toca ahora: "pedido", "diaria", "envio" o None. Pura: la prueba tests/test_nube.py.
    La pausa de 6 h y la diaria se cuentan desde la última que leyó portales (`lectura`; antes de existir ese
    campo, `inicio`): una corrida de «envío» no lee portales, así que no la corre."""
    est = estado or {}
    ms = int(ahora.timestamp() * 1000)
    ini = int(est.get("inicio") or 0)
    lect = int(est.get("lectura") or ini)
    if est.get("fase") in ("preparando", "actualizando", "publicando") and ms - ini < 7 * 3600_000:
        return None                                    # hay una en curso (o murió hace poco: se espera)
    error = est.get("fase") == "error"
    if error and est.get("motivo") == "envio":         # falló una de «envío»: la pausa de 6 h sigue igual
        error = False
        if ms - ini < 2 * 3600_000:
            return None
    if error and ms - ini < 2 * 3600_000:              # tras una falla se reintenta a las 2 h
        return None
    if not lect or ms - lect >= ESPERA_H * 3600_000 or error:
        if pedido and int(pedido.get("at") or 0) > lect:
            return "pedido"
        hoy = ahora.replace(hour=HORA_DIARIA_UTC, minute=0, second=0, microsecond=0)
        if ahora >= hoy and lect < int(hoy.timestamp() * 1000):
            return "diaria"
    if envios and ms - ini >= ESPERA_ENVIO_MIN * 60_000:
        return "envio"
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


# ---------------------------------------------------------------- aportes del ayudante de la casa
# Portal Inmobiliario y Yapo rechazan a los servidores (GitHub incluido) pero no a una casa: radar/ayudante/ corre
# en una máquina de la casa de la dueña y sube una foto de sus avisos de esos dos portales a radar/aportes/. Su
# clave solo puede crear archivos, así que lo que llega se valida entero antes de tocar la base: solo esos dos
# portales, columnas conocidas, tipos simples, enlaces a los propios portales.
APORTES = "radar/aportes/"
APORTE_FUENTES = {"portalinmobiliario": ("https://www.portalinmobiliario.com/", "https://portalinmobiliario.com/"),
                  "yapo": ("https://www.yapo.cl/", "https://yapo.cl/")}
APORTE_VIGENTE_H = 36           # más viejo que esto ya no cuenta como «el portal está al día»
APORTE_MAX_BYTES = 80 * 1024 * 1024
APORTE_TEXTO = {"id", "source", "ext_id", "url", "title", "operation", "ptype", "comuna", "barrio", "address",
                "price_currency", "orientation", "seller", "image", "published_text", "published_est", "first_seen",
                "last_seen", "detail_fetched_at", "extra", "checked_at", "inactive_at", "inactive_reason"}
APORTE_NUMERO = {"is_project", "lat", "lng", "price_value", "area_util", "area_total", "area_terraza", "dorms",
                 "baths", "parking", "storage", "age_years", "gastos_comunes_clp", "floor", "portal_discount_pct",
                 "active"}
APORTE_ESTADO = ("active", "inactive_at", "inactive_reason", "checked_at")   # se copian aunque vengan vacíos


def aviso_valido(a) -> dict | None:
    """El aviso limpio, o None si algo no calza (se descarta solo ese aviso)."""
    if not isinstance(a, dict):
        return None
    fuente = a.get("source")
    if fuente not in APORTE_FUENTES or not isinstance(a.get("id"), str) or not a["id"].startswith(fuente + ":"):
        return None
    if a.get("operation") not in ("venta", "arriendo") or not isinstance(a.get("ptype"), str):
        return None
    limpio = {}
    for k, v in a.items():
        if v is None:
            limpio[k] = None
        elif k in APORTE_TEXTO:
            if not isinstance(v, str) or len(v) > (20000 if k == "extra" else 2000):
                return None
            limpio[k] = v
        elif k in APORTE_NUMERO:
            if isinstance(v, bool) or not isinstance(v, (int, float)) or v != v or abs(v) > 1e12:
                return None
            limpio[k] = v
        # el resto (is_demo, columnas desconocidas) se ignora
    if limpio.get("url") and not limpio["url"].startswith(APORTE_FUENTES[fuente]):
        return None
    if limpio.get("image") and not limpio["image"].startswith("https://"):
        limpio["image"] = None
    if not limpio.get("last_seen"):
        return None
    limpio["is_demo"] = 0
    if limpio.get("active") == 1:                # vigente: no puede quedar marcado como dado de baja
        limpio["inactive_at"] = limpio["inactive_reason"] = None
    return limpio


def _extra(previo: str | None, nuevo: str | None, trae_punto: bool) -> str:
    from app.db import conservar_extra
    try:
        n = json.loads(nuevo) if nuevo else {}
    except ValueError:
        n = {}
    return json.dumps(conservar_extra(previo, n if isinstance(n, dict) else {}, trae_punto), ensure_ascii=False)


def juntar_aporte(conn, datos: dict) -> dict:
    """Mete la foto del ayudante en la base. Un aviso que ya está se actualiza solo con información más nueva
    (visto o comprobado después); la primera vez que se vio queda la más antigua; el historial de precios se suma.
    Devuelve {"avisos", "nuevos", "actualizados", "descartados"}."""
    if not isinstance(datos, dict) or datos.get("formato") != 1 or not isinstance(datos.get("avisos"), list):
        raise ValueError("El aporte no tiene el formato esperado")
    cols_db = {r[1] for r in conn.execute("PRAGMA table_info(listings)")}
    cuenta = {"avisos": 0, "nuevos": 0, "actualizados": 0, "descartados": 0}
    validos = set()
    for crudo in datos["avisos"]:
        a = aviso_valido(crudo)
        if a is None:
            cuenta["descartados"] += 1
            continue
        a = {k: v for k, v in a.items() if k in cols_db}
        cuenta["avisos"] += 1
        validos.add(a["id"])
        prev = conn.execute("SELECT first_seen, last_seen, checked_at, extra FROM listings WHERE id=?", (a["id"],)).fetchone()
        if prev is None:
            cols = list(a)
            conn.execute(f"INSERT INTO listings({','.join(cols)}) VALUES({','.join('?' * len(cols))})",
                         [a[c] for c in cols])
            cuenta["nuevos"] += 1
            continue
        p_first, p_last, p_checked = prev[0], prev[1], prev[2]
        mas_nuevo = a["last_seen"] > (p_last or "") or (a.get("checked_at") or "") > (p_checked or "")
        if not mas_nuevo:
            continue
        cambios = {k: v for k, v in a.items() if k != "id" and (v is not None or k in APORTE_ESTADO)}
        if p_first and (not a.get("first_seen") or p_first < a["first_seen"]):
            cambios["first_seen"] = p_first
        if (p_last or "") > a["last_seen"]:
            cambios["last_seen"] = p_last
        if "extra" in cambios or a.get("lat") is not None:   # no perder que un punto es estimado (ubicar.py)
            cambios["extra"] = _extra(prev[3], a.get("extra"), a.get("lat") is not None)
        conn.execute(f"UPDATE listings SET {','.join(f'{k}=?' for k in cambios)} WHERE id=?",
                     list(cambios.values()) + [a["id"]])
        cuenta["actualizados"] += 1
    for h in datos.get("historial") or []:
        if (isinstance(h, list) and len(h) == 4 and h[0] in validos and isinstance(h[1], str)
                and isinstance(h[2], (int, float)) and not isinstance(h[2], bool) and (h[3] is None or isinstance(h[3], str))):
            conn.execute("INSERT OR IGNORE INTO price_history(listing_id, seen_at, price_value, price_currency) "
                         "VALUES(?,?,?,?)", h)
    conn.commit()
    return cuenta


def aporte_reciente(bucket) -> tuple[dict | None, object | None]:
    """La foto más nueva de radar/aportes/ (y su blob). Borra las anteriores y los archivos de prueba."""
    blobs = list(bucket.list_blobs(prefix=APORTES))
    fotos = sorted((b for b in blobs if b.name.endswith(".json.gz")), key=lambda b: b.name)
    ultima = fotos[-1] if fotos else None
    for b in blobs:
        if b is not ultima:
            try:
                b.delete()
            except Exception as exc:  # noqa: BLE001
                log.warning("No se pudo borrar %s: %s", b.name, exc)
    if ultima is None or (ultima.size or 0) > APORTE_MAX_BYTES:
        return None, None
    crudo = ultima.download_as_bytes()
    try:
        crudo = gzip.decompress(crudo)       # sin Content-Encoding llega tal cual se subió
    except OSError:
        pass
    if len(crudo) > 6 * APORTE_MAX_BYTES:
        return None, None
    return json.loads(crudo.decode("utf-8")), ultima


def aporte_al_dia(datos: dict | None, ahora: datetime) -> dict:
    """{fuente: estado} de los portales que el ayudante leyó bien hace menos de APORTE_VIGENTE_H horas."""
    if not datos:
        return {}
    try:
        gen = datetime.fromisoformat(str(datos.get("generado")))
    except ValueError:
        return {}
    if gen.tzinfo is None or ahora - gen > timedelta(hours=APORTE_VIGENTE_H):
        return {}
    return {f: s for f, s in (datos.get("fuentes") or {}).items()
            if f in APORTE_FUENTES and isinstance(s, dict) and s.get("status") not in ("error", "blocked", None)}


def juntar_aportes(bucket, db_path: Path) -> dict:
    """Junta la foto más nueva si no se había juntado ya. Devuelve los portales que el ayudante tiene al día."""
    import sqlite3
    try:
        datos, blob = aporte_reciente(bucket)
    except Exception as exc:  # noqa: BLE001 - un aporte malo no debe tumbar la actualización
        log.warning("No se pudo leer el aporte del ayudante: %s", exc)
        return {}
    if datos is None:
        return {}
    conn = sqlite3.connect(str(db_path), timeout=30)
    try:
        fila = conn.execute("SELECT value FROM meta WHERE key='aporte_juntado'").fetchone()
        if fila and json.loads(fila[0]) == blob.name:
            log.info("El aporte %s ya estaba en la base", blob.name)
        else:
            cuenta = juntar_aporte(conn, datos)
            conn.execute("INSERT OR REPLACE INTO meta(key, value) VALUES('aporte_juntado', ?)", (json.dumps(blob.name),))
            conn.commit()
            log.info("Aporte del ayudante %s: %s", blob.name, cuenta)
            log.info("Cómo le respondieron los portales al ayudante: %s", json.dumps(
                {"fuentes": datos.get("fuentes"), **(datos.get("informe") or {})}, ensure_ascii=False)[:14000])
    except Exception as exc:  # noqa: BLE001
        log.warning("No se pudo juntar el aporte del ayudante: %s", exc)
        return {}
    finally:
        conn.close()
    return aporte_al_dia(datos, datetime.now(timezone.utc))


# ---------------------------------------------------------------- páginas enviadas desde el navegador
def envio_valido(nombre: str, admins: set[str]) -> bool:
    """radar/navegador/<uid>/<ms>.json.gz de una admin. Las reglas de Storage dejan que cualquiera con sesión
    escriba en su carpeta (no pueden leer admins/), así que el resto se ignora (y se borra al juntar)."""
    if not nombre.startswith(NAVEGADOR):
        return False
    partes = nombre[len(NAVEGADOR):].split("/")
    return len(partes) == 2 and partes[0] in admins and partes[1].endswith(".json.gz") and partes[1][:-8].isdigit()


def envios_pendientes(bucket, admins: set[str]) -> list:
    try:
        return [b for b in bucket.list_blobs(prefix=NAVEGADOR) if envio_valido(b.name, admins)]
    except Exception as exc:  # noqa: BLE001 - sin poder mirar, se juntan en la próxima diaria
        log.warning("No se pudo mirar radar/navegador/: %s", exc)
        return []


def juntar_envios(bucket, db_path: Path, admins: set[str]) -> tuple[dict, list]:
    """Junta todas las páginas enviadas, las más viejas primero (el punto se lo pone después app/ubicar.py).
    Devuelve ({"envios", "avisos", "nuevos", "fichas", "descartados"}, archivos ya revisados): se borran recién
    cuando la base nueva quedó guardada, para no perderlas si la corrida falla antes."""
    import sqlite3
    import navegador

    cuenta = {"envios": 0, "avisos": 0, "nuevos": 0, "fichas": 0, "descartados": 0}
    if not admins:                             # no se pudo leer admins/: que esperen, no que se descarten
        return cuenta, []
    try:
        blobs = sorted(bucket.list_blobs(prefix=NAVEGADOR), key=lambda b: b.name.rsplit("/", 1)[-1])
    except Exception as exc:  # noqa: BLE001
        log.warning("No se pudo mirar radar/navegador/: %s", exc)
        return cuenta, []
    for b in blobs:
        try:
            if not envio_valido(b.name, admins) or (b.size or 0) > navegador.MAX_HTML:
                cuenta["descartados"] += 1
                continue
            envio = navegador.leer_envio(b.download_as_bytes())
            visto = datetime.fromtimestamp(int(b.name[:-8].rsplit("/", 1)[-1]) / 1000, timezone.utc)
            visto = min(visto, datetime.now(timezone.utc)).replace(microsecond=0).isoformat()
            conn = sqlite3.connect(str(db_path), timeout=30)
            conn.row_factory = sqlite3.Row
            try:
                c = navegador.juntar_envio(conn, envio, visto)
                conn.commit()
            finally:
                conn.close()
            cuenta["envios"] += 1
            for k in ("avisos", "nuevos", "fichas"):
                cuenta[k] += c[k]
            log.info("Envío %s (%s): %s avisos, %s nuevos", b.name, envio["url"][:120], c["avisos"], c["nuevos"])
        except Exception as exc:  # noqa: BLE001 - una página rara no debe tumbar la corrida (ni repetirse)
            cuenta["descartados"] += 1
            log.warning("Envío %s descartado: %s", b.name, exc)
    return cuenta, blobs


# ---------------------------------------------------------------- la corrida
def admins_de_la_base() -> set[str]:
    try:
        from firebase_admin import db
        return {uid for uid, v in (db.reference("admins").get() or {}).items() if v is True}
    except Exception as exc:  # noqa: BLE001 - sin la lista solo cuentan las semillas subidas en la consola
        log.warning("No se pudo leer admins/: %s", exc)
        return set()


def leer_toctoc(est: Estado) -> int:
    """Las búsquedas de TocToc que no caben en su única página, por barrio y por turnos. Devuelve los avisos nuevos."""
    from app import turnos
    from app.scrapers import PoliteSession
    est.poner("actualizando", "Leyendo TocToc por barrios", 0.9)
    try:
        return turnos.leer("toctoc", TOCTOC_POR_CORRIDA, http=PoliteSession(2, 4))["nuevos"]
    except Exception as exc:  # noqa: BLE001 - lo de la diaria ya está guardado
        log.warning("No se pudo seguir con TocToc por barrios: %s", exc)
        return 0


def actualizar(est: Estado, bucket, data: Path) -> None:
    solo_envios = est.motivo == "envio"
    est.poner("preparando", "Bajando los datos guardados", 0.02, **({} if solo_envios else {"lectura": est.inicio}))
    admins = admins_de_la_base()
    origen = bajar_estado(bucket, data, admins)
    log.info("Estado de partida: %s", origen)
    est.poner("preparando", {"guardado": "Partiendo de los datos guardados", "vacío": "Partiendo de cero (no hay zip ni datos guardados)"}
              .get(origen, "Partiendo de tu zip"), 0.03)

    os.environ["RADAR_DATA"] = str(data)       # antes de importar la app: config.py lo lee al cargarse
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from app import db as rdb, entorno, exportar, pipeline, pois, scheduler

    rdb.init_db()
    if not solo_envios:
        est.poner("actualizando", "Revisando las fuentes públicas (delitos, riesgos, lugares)", 0.04)
        entorno.refresh()                      # solo lo vencido; lo que falle sigue con la copia anterior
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

    if solo_envios:                            # no se lee ningún portal: el estado de cada uno sigue como estaba
        res = {"counters": {}, "sources": {f: {"status": "error" if (p or {}).get("ok") is False else "ok"}
                                           for f, p in (est.previo.get("portales") or {}).items()}}
    else:
        hilo = threading.Thread(target=informar, daemon=True)
        hilo.start()
        try:
            res = scheduler.run_now()
        finally:
            fin.set()
    contadores = res.get("counters") or {}
    fuentes = res.get("sources") or {}
    mas_toctoc = leer_toctoc(est) if (fuentes.get("toctoc") or {}).get("status") == "done" and not solo_envios else 0

    est.poner("publicando", "Juntando lo que leyó el ayudante de la casa", 0.91)
    al_dia = juntar_aportes(bucket, data / "inmuebles.db")
    est.poner("publicando", "Juntando las páginas enviadas desde el navegador", 0.912)
    env, juntados = juntar_envios(bucket, data / "inmuebles.db", admins)
    if juntados:
        log.info("Enviado desde el navegador: %s", env)
    est.poner("publicando", "Ubicando en el mapa los avisos que vinieron sin punto", 0.915)
    from app import analysis, ubicar
    try:
        ubicar.ubicar(UBICAR_POR_CORRIDA)
    except Exception as exc:  # noqa: BLE001 - sin punto se publican igual («sin ubicación exacta»)
        log.warning("No se pudieron ubicar los avisos sin punto: %s", exc)
    analysis.invalidate()                      # lo calculado al cerrar la lectura no tiene lo recién juntado

    est.poner("publicando", "Calculando precios de mercado y publicando", 0.92)
    with tempfile.TemporaryDirectory() as tmp:
        exportar.build(out=Path(tmp), solo_datos=True)
        meta = json.loads((Path(tmp) / "datos" / "meta.json").read_text(encoding="utf-8"))
        version = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M")
        peso = subir_datos(bucket, Path(tmp) / "datos", version)
    log.info("Publicada la versión %s (%.1f MB comprimidos)", version, peso / 1e6)

    por_fuente = (meta.get("counts") or {}).get("por_fuente") or {}
    portales = {}
    nav_previo = int(((est.previo.get("portales") or {}).get("portalinmobiliario") or {}).get("navegador") or 0)
    nav = est.inicio if env["envios"] else nav_previo
    for f in PORTALES:
        s = fuentes.get(f) or {}
        portales[f] = {"avisos": int(por_fuente.get(f, 0)), "ok": s.get("status") not in ("error", "blocked")}
        if f in al_dia:                        # lo leyó bien el ayudante de la casa (radar/ayudante/)
            portales[f].update(ok=True, casa=True)
        if f == "portalinmobiliario" and nav:  # alguien envió páginas desde su navegador (navegador.py)
            portales[f]["navegador"] = nav
            if est.inicio - nav < NAVEGADOR_VIGENTE_D * 86400_000:
                portales[f]["ok"] = True
    nuevos = int(contadores.get("nuevos", 0)) + env["nuevos"] + mas_toctoc
    est.cerrar(True, version=version, generado=meta.get("generated_at"), avisos=(meta.get("counts") or {}).get("total"),
               portales=portales, nuevos=nuevos, mensaje="Lista", avance=1)
    subir_estado(bucket, data)
    for b in juntados:
        try:
            b.delete()
        except Exception as exc:  # noqa: BLE001 - si queda, la próxima corrida lo vuelve a juntar sin duplicar
            log.warning("No se pudo borrar %s: %s", b.name, exc)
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
    envios = bool(envios_pendientes(bucket, admins_de_la_base())) if not a.forzar else False
    motivo = "manual" if a.forzar else decidir(estado, fdb.reference("radar/pedido").get(), datetime.now(timezone.utc),
                                               envios)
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
