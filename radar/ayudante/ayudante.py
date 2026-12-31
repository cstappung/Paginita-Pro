"""Ayudante del Radar: lee Portal Inmobiliario y Yapo desde una conexión de hogar y sube lo que encuentra.

Esos dos portales rechazan a los servidores (GitHub, Google Cloud...) pero responden normal a una casa. Este
programa corre en una máquina de la casa (pensado para Debian 11 con systemd, ver instalar.sh y LEEME.txt):

  * una vez al día (por defecto a las 02:00 de Chile; si la máquina estaba apagada, apenas vuelve) lee, respetando
    robots.txt y las pausas entre pedidos y sin saltarse ninguna verificación:
      - Yapo: las novedades de cada búsqueda (la diaria del motor, scheduler.payload()) y PAGINAS_YAPO páginas más
        por turnos (radar/motor/app/turnos.py), hasta tenerlo entero;
      - Portal Inmobiliario: PAGINAS_PORTAL páginas de sus listados por turnos (el portal entero en una semana) y
        solo FICHAS_POR_DIA fichas, las de los avisos más convenientes. Los demás los ubica la nube (ubicar.py);
  * sube una foto completa de sus avisos de esos dos portales a Storage: radar/aportes/<fecha>.json.gz;
  * la actualización de GitHub (radar/motor/nube.py) junta la foto más nueva con la base antes de publicar.

La clave es de una cuenta de servicio que SOLO puede crear archivos (no leer, ni borrar, ni sobrescribir),
idealmente limitada a radar/aportes/ (ver LEEME.txt). No puede tocar los datos publicados ni la base.

Uso:  ayudante.py            se queda corriendo (lo lanza systemd) y actualiza cuando toca
      ayudante.py --ahora    actualiza ya y sube
      ayudante.py --probar   prueba si los portales responden a esta conexión y si la clave sube archivos
      ayudante.py --estado   muestra la última corrida
Variables (las pone el servicio): RADAR_AYUDANTE_DIR (datos; /var/lib/radar-ayudante), RADAR_AYUDANTE_CLAVE
(clave.json), RADAR_AYUDANTE_HORA (hora de Chile, 0-23), RADAR_AYUDANTE_FUENTES (yapo,portalinmobiliario),
RADAR_AYUDANTE_PAGINAS (de Portal Inmobiliario por día, 300), RADAR_AYUDANTE_PAGINAS_YAPO (400),
RADAR_AYUDANTE_FICHAS (de Portal Inmobiliario por día, 60),
RADAR_AYUDANTE_RED (ipv4 | auto), RADAR_ESPERA (segundos de espera por página, 90), RADAR_BUCKET.
"""
from __future__ import annotations

import argparse
import gzip
import json
import logging
import os
import sqlite3
import sys
import tempfile
import time
import warnings
from datetime import datetime, timedelta, timezone
from pathlib import Path

try:
    from zoneinfo import ZoneInfo
    CHILE = ZoneInfo("America/Santiago")
except Exception:  # noqa: BLE001 - sin tzdata se usa la hora de la máquina
    CHILE = None

warnings.filterwarnings("ignore", category=FutureWarning)   # avisos de Google por usar Python 3.9 (Debian 11)
log = logging.getLogger("radar.ayudante")

AQUI = Path(__file__).resolve().parent
BASE = Path(os.environ.get("RADAR_AYUDANTE_DIR") or "/var/lib/radar-ayudante")
CLAVE = Path(os.environ.get("RADAR_AYUDANTE_CLAVE") or "/etc/radar-ayudante/clave.json")
BUCKET = os.environ.get("RADAR_BUCKET") or "mi-pagina-pro.firebasestorage.app"
HORA = int(os.environ.get("RADAR_AYUDANTE_HORA") or 2)
APORTES = "radar/aportes/"
FUENTES = [f.strip() for f in (os.environ.get("RADAR_AYUDANTE_FUENTES") or "portalinmobiliario,yapo").split(",")
           if f.strip() in ("portalinmobiliario", "yapo")] or ["portalinmobiliario", "yapo"]
# Por defecto sale solo por IPv4, como un computador de la casa: en una máquina con IPv6 Python lo prefiere, y por
# esa vía Yapo se quedaba sin responder y Portal Inmobiliario pedía verificación (curl, que elige la vía que
# responde, sí llegaba). RADAR_AYUDANTE_RED=auto deja que el sistema elija.
RED = (os.environ.get("RADAR_AYUDANTE_RED") or "ipv4").lower()


def solo_ipv4() -> None:
    if RED == "ipv4":
        import urllib3.util.connection as conexion
        conexion.HAS_IPV6 = False          # requests/urllib3 piden al sistema solo direcciones IPv4
PAUSAS = "www.portalinmobiliario.com=10-20,www.yapo.cl=3-6"
PAGINAS_PORTAL = int(os.environ.get("RADAR_AYUDANTE_PAGINAS") or 300)
PAGINAS_YAPO = int(os.environ.get("RADAR_AYUDANTE_PAGINAS_YAPO") or 400)
FICHAS_POR_DIA = int(os.environ.get("RADAR_AYUDANTE_FICHAS") or 60)
DESCANSO_PORTAL_H = 44   # si Portal Inmobiliario pidió verificación, no se le vuelve a pedir nada hasta pasado esto
REINTENTO_H = 3          # tras una corrida fallida
REVISAR_CADA_S = 600     # cada cuánto mira si toca
FORMATO = 1

DATA = BASE / "data"
ESTADO = BASE / "estado.json"


# ---------------------------------------------------------------- cuándo toca (puro: lo prueba test_ayudante)
def ultimo_turno(ahora: datetime, hora: int) -> datetime:
    t = ahora.replace(hour=hora, minute=0, second=0, microsecond=0)
    return t if t <= ahora else t - timedelta(days=1)


def toca(ahora: datetime, hora: int, estado: dict) -> bool:
    """Toca si desde el último turno (hora fija, hora de Chile) no hubo una corrida buena, y si la última
    fallida fue hace más de REINTENTO_H horas. Si la máquina estuvo apagada, toca apenas vuelve."""
    ok, intento = estado.get("ultimo_ok"), estado.get("ultimo_intento")
    if ok and datetime.fromisoformat(ok) >= ultimo_turno(ahora, hora):
        return False
    return not intento or ahora - datetime.fromisoformat(intento) >= timedelta(hours=REINTENTO_H)


def fuentes_de_hoy(ahora: datetime, estado: dict) -> list:
    """FUENTES, sin Portal Inmobiliario si pidió verificación hace menos de DESCANSO_PORTAL_H horas."""
    bloq = estado.get("portal_bloqueado")
    if bloq and ahora - datetime.fromisoformat(bloq) < timedelta(hours=DESCANSO_PORTAL_H):
        return [f for f in FUENTES if f != "portalinmobiliario"]
    return list(FUENTES)


def ahora_chile() -> datetime:
    return datetime.now(CHILE) if CHILE else datetime.now().astimezone()


def leer_estado() -> dict:
    try:
        return json.loads(ESTADO.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def guardar_estado(**cambios) -> dict:
    est = {**leer_estado(), **cambios}
    BASE.mkdir(parents=True, exist_ok=True)
    tmp = ESTADO.with_suffix(".tmp")
    tmp.write_text(json.dumps(est, ensure_ascii=False, indent=1), encoding="utf-8")
    tmp.replace(ESTADO)
    return est


# ---------------------------------------------------------------- el motor
def cargar_motor():
    """El motor (radar/motor/app) viaja junto a este archivo en el zip (motor/app) o se usa el del repo."""
    os.environ["RADAR_DATA"] = str(DATA)       # antes de importar: config.py lo lee al cargarse
    solo_ipv4()
    os.environ.setdefault("RADAR_ESPERA", "90")  # Yapo a veces tarda más de 25 s en responder (scrapers/base.py)
    # Portal Inmobiliario marca la dirección de la casa si se le pide rápido (el 20 dic pedía verificación tras
    # una corrida de ~5.600 pedidos en 2 h): aquí van ~360 pedidos en hora y media.
    os.environ.setdefault("RADAR_PAUSAS", PAUSAS)
    DATA.mkdir(parents=True, exist_ok=True)
    for cand in (AQUI / "motor", AQUI.parent / "motor"):
        if (cand / "app").is_dir():
            sys.path.insert(0, str(cand))
            break
    from app import db, pipeline, scheduler
    db.init_db()
    return db, pipeline, scheduler


def foto(db_path: Path, generado: str, fuentes_estado: dict, informe: dict | None = None) -> dict:
    """Todos los avisos de los dos portales (vigentes y dados de baja) con su historial de precios."""
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    try:
        marcas = ",".join("?" * len(FUENTES))
        avisos = [dict(r) for r in conn.execute(f"SELECT * FROM listings WHERE source IN ({marcas}) AND is_demo=0",
                                                FUENTES)]
        historial = [list(r) for r in conn.execute(
            "SELECT h.listing_id, h.seen_at, h.price_value, h.price_currency FROM price_history h "
            f"JOIN listings l ON l.id = h.listing_id WHERE l.source IN ({marcas}) AND l.is_demo=0", FUENTES)]
    finally:
        conn.close()
    return {"formato": FORMATO, "generado": generado, "fuentes": fuentes_estado,
            "informe": informe or {}, "avisos": avisos, "historial": historial}


def conectar_bucket():
    from google.cloud import storage
    return storage.Client.from_service_account_json(str(CLAVE)).bucket(BUCKET)


def subir(nombre: str, cuerpo: bytes, tipo: str) -> None:
    blob = conectar_bucket().blob(nombre)
    blob.upload_from_string(cuerpo, content_type=tipo)


def leer_yapo(pipeline, scheduler) -> dict:
    """Las novedades de cada búsqueda y después más páginas por turnos, hasta tener el portal entero."""
    from app import turnos
    res = (pipeline.run_scrape(**{**scheduler.payload(), "source": ["yapo"]}).get("sources") or {}).get("yapo") or {}
    out = {k: res.get(k) or 0 for k in ("avisos", "nuevos")}
    if res.get("status") != "done":
        return {"status": res.get("status"), **out}
    mas = turnos.leer("yapo", PAGINAS_YAPO)
    # si falla recién en los turnos, las novedades ya se leyeron: el portal está al día igual
    return {"status": "done", "avisos": out["avisos"] + mas["avisos"], "nuevos": out["nuevos"] + mas["nuevos"],
            "turnos": mas["status"], "paginas": mas["paginas"]}


def leer_portal() -> dict:
    from app import turnos
    res = turnos.leer("portalinmobiliario", PAGINAS_PORTAL)
    if res["status"] == "done":
        fichas = turnos.fichas_prometedoras("portalinmobiliario", FICHAS_POR_DIA)
        res["fichas"] = fichas["fichas"]
        if fichas["status"] == "blocked":
            res["status"] = "blocked"
    return {k: v for k, v in res.items() if v != ""}


def corrida() -> dict:
    db, pipeline, scheduler = cargar_motor()
    ahora = ahora_chile()
    inicio = ahora.isoformat(timespec="seconds")
    previo = guardar_estado(ultimo_intento=inicio, fase="leyendo")
    hoy = fuentes_de_hoy(ahora, previo)
    if not hoy:
        guardar_estado(ultimo_ok=inicio, fase="listo", mensaje="Portal Inmobiliario descansa hoy (pidió verificación)")
        return leer_estado()
    log.info("Inicia la lectura de %s", ", ".join(hoy))
    fuentes = {f: (leer_yapo(pipeline, scheduler) if f == "yapo" else leer_portal()) for f in hoy}
    if (fuentes.get("portalinmobiliario") or {}).get("status") == "blocked":
        log.warning("Portal Inmobiliario pidió verificación: descansa %d h (no se intenta pasarla)", DESCANSO_PORTAL_H)
        guardar_estado(portal_bloqueado=inicio)
    log.info("Lectura terminada: %s", fuentes)
    if all(f["status"] in ("blocked", "error") for f in fuentes.values()):
        guardar_estado(fase="error", fuentes=fuentes,
                       mensaje="Los portales rechazaron la lectura; se reintenta en unas horas")
        raise RuntimeError("Los portales rechazaron la lectura")

    generado = datetime.now(timezone.utc).isoformat(timespec="seconds")
    from app import turnos
    avance = {f: turnos.avance(f) for f in FUENTES}
    # cómo respondieron los portales: nube.py lo escribe en el registro de la actualización, y así se puede revisar
    # sin entrar a esta máquina (solo cuentas: nada de la casa ni de la clave)
    informe = {"avance": avance, "topes": turnos.topes("portalinmobiliario"), "sondeo": leer_estado().get("sondeo")}
    datos = foto(Path(os.environ["RADAR_DATA"]) / "inmuebles.db", generado, fuentes, informe)
    cuerpo = gzip.compress(json.dumps(datos, ensure_ascii=False, separators=(",", ":")).encode("utf-8"), 6)
    nombre = f"{APORTES}{datetime.now(timezone.utc).strftime('%Y%m%d-%H%M%S')}.json.gz"
    subir(nombre, cuerpo, "application/gzip")
    log.info("Subido %s: %d avisos, %.1f MB", nombre, len(datos["avisos"]), len(cuerpo) / 1e6)
    return guardar_estado(ultimo_ok=inicio, fase="listo", fuentes=fuentes, subido=nombre,
                          avisos=len(datos["avisos"]), mensaje="", avance=avance)


# ---------------------------------------------------------------- comandos
def contar_sondeo(s: dict) -> list:
    """El resultado de turnos.sondear en frases, para pegárselas a Claude."""
    if s["estado"] != "ok" and not s["pruebas"] and not s["cortes"]:
        return [f"✘ portalinmobiliario: NO responde normal ({s['estado']})"]
    out = [f"✔ portalinmobiliario: responde normal · dice tener {s['total']} avisos ({s['paginas']} páginas) en la búsqueda de prueba"]
    for p in s["pruebas"]:
        bien = p["estado"] == "ok" and p["avisos"] > p["repetidos"]
        out.append(f"{'✔' if bien else '•'} página {p['pagina']}: "
                   + (f"{p['avisos']} avisos, {p['repetidos']} repetidos de la primera" if p["estado"] == "ok" else p["estado"]))
    for c in s["cortes"]:
        out.append(f"{'✔' if c['filtra'] else '•'} dividir por {'barrio' if '/' in c['nombre'] else 'dormitorios'} ({c['nombre']}): "
                   + (f"{c['total']} avisos, {'sí filtra' if c['filtra'] else 'NO filtra'}" if c["estado"] == "ok" else c["estado"]))
    if s["estado"] == "blocked":
        out.append("✘ portalinmobiliario pidió verificación durante la prueba: descansa y no se insiste")
    return out


def probar() -> int:
    """Pocas lecturas de cada portal (las mismas que hace el motor) y una subida de prueba. Sin evadir nada: si Portal
    Inmobiliario está descansando porque pidió verificación, no se le pide nada."""
    _, pipeline, _ = cargar_motor()
    from app.scrapers import SCRAPERS, PoliteSession
    http = PoliteSession()
    print(f"Saliendo a internet por: {'solo IPv4' if RED == 'ipv4' else 'lo que elija el sistema'}")
    bien = True
    ahora, est = ahora_chile(), leer_estado()
    if "portalinmobiliario" not in fuentes_de_hoy(ahora, est):
        hasta = datetime.fromisoformat(est["portal_bloqueado"]) + timedelta(hours=DESCANSO_PORTAL_H)
        print(f"• portalinmobiliario: descansa hasta el {hasta:%d-%m a las %H:%M} (pidió verificación). Repite esta prueba después.")
    else:
        from app import turnos
        print("  Probando Portal Inmobiliario (unos dos minutos)…")
        s = turnos.sondear("portalinmobiliario", http)
        cuando = ahora.isoformat(timespec="seconds")
        guardar_estado(sondeo={"cuando": cuando, **s}, **({"portal_bloqueado": cuando} if s["estado"] == "blocked" else {}))
        bien &= s["estado"] == "ok"
        print("\n".join(contar_sondeo(s)))
    for f in ("yapo",):
        sc = SCRAPERS[f]
        url = sc.search_url("venta", "departamento", "nunoa", 1)
        t0 = time.monotonic()
        pag = http.fetch(url, retries=2)
        seg = time.monotonic() - t0
        ok = pag.status == "ok"
        bien &= ok
        print(f"{'✔' if ok else '✘'} {f}: {'responde normal' if ok else 'NO responde normal (' + pag.status + ')'}"
              f" · tardó {seg:.0f} s")
    try:
        subir(f"{APORTES}prueba-{int(time.time())}.txt", b"prueba del ayudante", "text/plain")
        print("✔ La clave puede subir archivos al Radar")
    except Exception as exc:  # noqa: BLE001
        bien = False
        print(f"✘ La clave NO pudo subir: {type(exc).__name__}: {str(exc)[:200]}")
    print("Todo listo." if bien else "Hay algo que revisar (ver LEEME.txt, «Si algo falla»).")
    return 0 if bien else 1


def mostrar_estado() -> int:
    est = leer_estado()
    if not est:
        print("Todavía no ha corrido.")
        return 0
    for k in ("fase", "ultimo_ok", "ultimo_intento", "subido", "avisos", "fuentes", "mensaje"):
        if est.get(k) not in (None, ""):
            print(f"{k}: {est[k]}")
    for f, a in (est.get("avance") or {}).items():
        print(f"{f}: {a['tiene']} avisos de unos {a['total']} ({a['leidas']} de {a['busquedas']} búsquedas leídas enteras)")
    return 0


def vigilar() -> None:
    """Lo que corre systemd: mira cada 10 minutos si toca. Si el programa se cae, systemd lo vuelve a lanzar;
    si la máquina se apaga a la mitad, al volver toca de nuevo (no hubo corrida buena desde el turno)."""
    log.info("Ayudante del Radar en marcha: actualiza a diario desde las %02d:00 (Chile)", HORA)
    avisado = False
    while True:
        try:
            if not CLAVE.is_file():
                if not avisado:
                    log.warning("Falta la clave (%s): se espera a que la pongas con «sudo radar-ayudante clave»", CLAVE)
                    avisado = True
            elif toca(ahora_chile(), HORA, leer_estado()):
                corrida()
        except Exception as exc:  # noqa: BLE001 - se reintenta en REINTENTO_H horas
            log.exception("La corrida falló")
            guardar_estado(fase="error", mensaje=f"{type(exc).__name__}: {exc}"[:300])
        time.sleep(REVISAR_CADA_S)


def main() -> int:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s", datefmt="%Y-%m-%d %H:%M:%S")
    p = argparse.ArgumentParser(description="Ayudante del Radar Inmobiliario")
    g = p.add_mutually_exclusive_group()
    g.add_argument("--ahora", action="store_true", help="Actualizar ya y subir")
    g.add_argument("--probar", action="store_true", help="Probar los portales y la clave")
    g.add_argument("--estado", action="store_true", help="Ver la última corrida")
    a = p.parse_args()
    if a.estado:
        return mostrar_estado()
    if a.probar:
        return probar()
    if a.ahora:
        try:
            corrida()
        except Exception as exc:  # noqa: BLE001
            log.error("No se pudo: %s", exc)
            return 1
        print("Listo: lo subido aparecerá en el Radar con su próxima actualización.")
        return 0
    vigilar()
    return 0


if __name__ == "__main__":
    sys.exit(main())
