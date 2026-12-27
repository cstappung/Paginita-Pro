"""Lectura por turnos: recorre los listados ENTEROS de un portal de a unas pocas páginas por día.

La diaria (scheduler.payload) solo mira las primeras páginas de cada búsqueda. Para tener el portal completo sin
cargarlo, aquí cada día se leen `paginas` páginas y al siguiente se sigue donde quedó: una vuelta a Portal
Inmobiliario (~95.000 avisos, 48 por página) son ~2.000 páginas, una semana a 300 por día. La usa el ayudante de
la casa (radar/ayudante/). NO se piden las fichas: fue eso (5.500 en dos horas), y no los listados, lo que hizo que
el portal marcara la conexión. Sin ficha no hay coordenadas; las pone después ubicar.py con la dirección.

Tabla `turnos`: una fila por búsqueda (comuna × operación × tipo, y `corte` si hubo que dividirla) con la página
donde sigue. El orden: primero la que quedó a medias, luego las nunca leídas (comunas en el orden de config.py) y
después las que hace más tiempo no se leen. Una búsqueda recién leída descansa `descanso_dias`.

- Leída hasta el final: lo que no apareció en la vuelta suma una ausencia (db.registrar_ausencias; dos = baja).
- Si se sabe cuántas páginas deja ver el portal (`max_paginas`) y la búsqueda no cabe, se divide sin gastar las
  42: las partes por dormitorios la cubren entera. Una parte que tampoco cabe se vuelve a dividir, por barrio.
- El portal no deja pasar de cierta página (página vacía o repetida antes del total): queda `tope` y, si el scraper
  sabe `dividir` (Portal Inmobiliario: por dormitorios; TocToc: por barrio), se agregan esas partes como búsquedas
  propias. Una parte que informa tantos avisos como la búsqueda completa no filtró nada: se descarta sola.
- Una parte leída entera también da de baja: lo que estaba en su vuelta anterior, no apareció en esta y nadie más
  vio desde entonces suma una ausencia (`turnos_antes`).
- TocToc (`una_pagina`) entrega un solo bloque por búsqueda y la diaria ya lo lee: aquí van solo las que no caben.
  Corre en la nube (nube.py), porque TocToc sí responde allá.
- Si el portal pide verificación se termina en el acto, con UNA consulta. No se intenta pasarla.
"""
from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone
from typing import Any, Callable

from . import db
from .config import COMUNAS, COMUNAS_BY_SLUG
from .pipeline import OWNER, AlreadyRunning
from .scrapers import SCRAPERS, PoliteSession, SourceBlocked, StopRequested

log = logging.getLogger(__name__)

MAX_FALLOS = 3            # páginas ilegibles seguidas antes de dejarlo para otro día
MAX_RAROS = 12            # barrios seguidos sin un listado que se entienda: ahí el problema no son los barrios
VUELTA_VIEJA_DIAS = 10    # una vuelta a medias más vieja que esto se empieza de nuevo
PAGINAS_CON_CORTES = 5    # de una búsqueda ya dividida, la completa solo se mira por encima
SIN_FILTRO = 0.97         # una parte con más de esto del total no filtró nada

TABLA = """CREATE TABLE IF NOT EXISTS turnos (
    source TEXT NOT NULL, comuna TEXT NOT NULL, operation TEXT NOT NULL, ptype TEXT NOT NULL,
    corte  TEXT NOT NULL DEFAULT '',
    orden  INTEGER DEFAULT 0,
    pagina INTEGER DEFAULT 0,            -- próxima página (0 = la primera)
    desde  TEXT,                         -- cuándo empezó la vuelta en curso (NULL = no hay)
    total  INTEGER,                      -- avisos que informa el portal
    leidos INTEGER DEFAULT 0,            -- en la vuelta en curso o, si no hay, en la última
    tope   INTEGER,                      -- páginas que dejó ver el portal, si no llegó al final
    cerrada_at TEXT,                     -- última vuelta terminada
    descartada INTEGER DEFAULT 0,        -- parte que no filtra: no se vuelve a pedir
    PRIMARY KEY (source, comuna, operation, ptype, corte))"""


def preparar(source: str, operaciones: tuple[str, ...] = ("venta", "arriendo"),
             tipos: tuple[str, ...] = ("departamento", "casa"), solo_mayores: int | None = None) -> None:
    """`solo_mayores`: solo las búsquedas en que la diaria vio que el portal tiene más avisos que esos."""
    with db.session() as c:
        c.execute(TABLA)
        # lo visto en la vuelta en curso de cada búsqueda: así se nota si el portal repite la última página
        c.execute("CREATE TABLE IF NOT EXISTS turnos_vistos (turno TEXT, id TEXT, PRIMARY KEY (turno, id))")
        c.execute("CREATE TABLE IF NOT EXISTS turnos_antes (turno TEXT, id TEXT, PRIMARY KEY (turno, id))")
        filas = [(source, com.slug, op, t) for com in COMUNAS for op in operaciones for t in tipos]
        if solo_mayores is not None:
            grandes = {tuple(r) for r in c.execute("SELECT comuna, operation, ptype FROM scrape_combos WHERE source=? "
                                                   "AND total_portal>?", (source, solo_mayores))}
            filas = [f for f in filas if f[1:] in grandes]
        c.executemany("INSERT INTO turnos(source, comuna, operation, ptype, orden) VALUES(?,?,?,?,?) "
                      "ON CONFLICT(source, comuna, operation, ptype, corte) DO UPDATE SET orden=excluded.orden", [(*f, i * 10) for i, f in enumerate(filas)])


def siguiente(source: str, ahora: datetime, descanso_dias: float, saltar: set[tuple]) -> dict[str, Any] | None:
    antes = (ahora - timedelta(days=descanso_dias)).isoformat()
    with db.session() as c:
        for r in c.execute("SELECT * FROM turnos WHERE source=? AND descartada=0 AND (desde IS NOT NULL OR "
                           "cerrada_at IS NULL OR cerrada_at < ?) ORDER BY desde IS NULL, desde, "
                           "COALESCE(cerrada_at, ''), orden", (source, antes)):
            if clave(r) not in saltar:
                return dict(r)
    return None


def clave(t: Any) -> tuple[str, str, str, str]:
    return t["comuna"], t["operation"], t["ptype"], t["corte"]


def _turno(source: str, t: Any) -> str:
    return "|".join((source, *clave(t)))


def _poner(source: str, t: dict[str, Any], **campos: Any) -> None:
    t.update(campos)
    with db.session() as c:
        c.execute(f"UPDATE turnos SET {','.join(f'{k}=?' for k in campos)} WHERE source=? AND comuna=? AND operation=? "
                  "AND ptype=? AND corte=?", [*campos.values(), source, *clave(t)])


def leer(source: str, paginas: int, http: PoliteSession | None = None, descanso_dias: float = 5,
         parar: Callable[[], bool] | None = None) -> dict[str, Any]:
    """Lee hasta `paginas` páginas siguiendo los turnos. Devuelve status (done | blocked | error | stopped), paginas,
    avisos, nuevos, bajas y mensaje, con los nombres que usa el pipeline."""
    db.init_db()
    sc = SCRAPERS[source]
    preparar(source, solo_mayores=sc.page_size if sc.una_pagina else None)
    if not db.acquire_lock(OWNER):
        raise AlreadyRunning("Ya hay una actualización en curso")
    http = http or PoliteSession(should_stop=parar)
    res: dict[str, Any] = {"status": "done", "paginas": 0, "avisos": 0, "nuevos": 0, "bajas": 0, "mensaje": ""}
    try:
        scraper = sc(http)
        _dividir_pendientes(scraper, source)
        _leer(scraper, source, paginas, descanso_dias, res)
    except SourceBlocked:
        res.update(status="blocked", mensaje="el portal pidió verificación")
    except StopRequested:
        res["status"] = "stopped"
    finally:
        db.release_lock(OWNER)
    log.info("%s por turnos (%s): %d páginas, %d avisos, %d nuevos, %d bajas%s", source, res["status"], res["paginas"],
             res["avisos"], res["nuevos"], res["bajas"], f" · {res['mensaje']}" if res["mensaje"] else "")
    return res


def _leer(scraper: Any, source: str, paginas: int, descanso_dias: float, res: dict[str, Any]) -> None:
    fallos = raros = 0
    saltar: set[tuple] = set()          # las que fallaron hoy
    while res["paginas"] < paginas:
        ahora = datetime.now(timezone.utc)
        t = siguiente(source, ahora, descanso_dias, saltar)
        if t is None:
            res["mensaje"] = "todo al día"
            return
        if not t["desde"] or t["desde"] < (ahora - timedelta(days=VUELTA_VIEJA_DIAS)).isoformat():
            _poner(source, t, desde=db.now_iso(), pagina=0, leidos=0)
            with db.session() as c:
                turno = (_turno(source, t),)
                if t["cerrada_at"]:         # lo de la vuelta anterior, para notar en _cerrar lo que ya no está
                    c.execute("DELETE FROM turnos_antes WHERE turno=?", turno)
                    c.execute("INSERT INTO turnos_antes SELECT turno, id FROM turnos_vistos WHERE turno=?", turno)
                c.execute("DELETE FROM turnos_vistos WHERE turno=?", turno)
        db.acquire_lock(OWNER)          # renueva el candado
        page = t["pagina"]
        estado, avisos, total = scraper.pagina(t["operation"], t["ptype"], t["comuna"], page, t["corte"])
        res["paginas"] += 1
        if estado == "blocked":
            raise SourceBlocked(source)
        nombre = " · ".join(x for x in (source, t["operation"], t["ptype"], t["corte"], t["comuna"]) if x)
        # sin avisos y sin total no se sabe qué pasó, salvo que sea una página de más (ahí es el tope del portal)
        vacio = estado == "ok" and not avisos and total is None and page == 0
        raros = raros + 1 if vacio else 0
        if raros >= MAX_RAROS:
            res.update(status="error", mensaje="el portal no entrega los barrios como se espera")
            return
        # en un barrio lo más probable es que el portal no lo conozca por ese nombre
        ilegible = estado == "error" or (vacio and "/" not in t["corte"])
        if ilegible:
            fallos += 1
            log.warning("%s: página %d ilegible", nombre, page + 1)
            saltar.add(clave(t))
            if fallos >= MAX_FALLOS:
                res.update(status="error", mensaje="el portal no entrega los listados como se espera")
                return
            continue
        fallos = 0
        if t["corte"] and page == 0 and (estado != "ok" or not avisos or _no_filtra(source, t, total)):
            vacia = estado == "ok" and total == 0
            _poner(source, t, desde=None, cerrada_at=db.now_iso(), total=total, leidos=0, descartada=int(not vacia))
            log.info("%s: %s", nombre, "sin avisos" if vacia else "no existe o no divide; no se usa más")
            otra = None if vacia else scraper.otra_forma(t["corte"], t["comuna"])
            if otra:
                _dividir(source, t, (otra,))
            continue
        total = total if total is not None else t["total"]
        repetidos, nuevos = _guardar(source, t, avisos)
        res["avisos"] += len(avisos)
        res["nuevos"] += nuevos
        leidos = t["leidos"] + len(avisos) - repetidos
        log.info("%s: página %d → %d avisos, %d nuevos (de %s)", nombre, page + 1, len(avisos), nuevos, total)
        # vacía, o el portal repite la última, o no hay más páginas que esta
        de_mas = not avisos or (page > 0 and repetidos == len(avisos))
        agotada = de_mas or scraper.una_pagina or page + 1 == scraper.max_paginas
        cabe = not scraper.max_paginas or total is None or total <= scraper.max_paginas * scraper.page_size
        if t["corte"] and page > 0 and _no_filtra(source, t, total):
            # empezó filtrando y ya no: el portal volvió a la búsqueda completa
            _poner(source, t, desde=None, pagina=0, leidos=leidos, cerrada_at=db.now_iso(), tope=page)
            log.info("%s: dejó de filtrar en la página %d", nombre, page + 1)
        elif (total is not None and (page + 1) * scraper.page_size >= total) or (total is None and agotada):
            res["bajas"] += _cerrar(source, t, total, leidos, completa=total is not None)
        elif agotada:
            tope = page + int(not de_mas)
            _poner(source, t, desde=None, pagina=0, leidos=leidos, total=total, cerrada_at=db.now_iso(), tope=tope)
            log.info("%s: el portal solo deja ver %d páginas de %d avisos", nombre, tope, total)
            _dividir(source, t, _partes(scraper, source, t))
        elif page + 1 >= PAGINAS_CON_CORTES and scraper.cortes and (
                (not cabe and not t["corte"]) or (t["tope"] and _tiene_cortes(source, t))):
            _poner(source, t, desde=None, pagina=0, leidos=leidos, total=total, cerrada_at=db.now_iso(),
                   tope=t["tope"] or scraper.max_paginas)
            _dividir(source, t, _partes(scraper, source, t))
        else:
            _poner(source, t, pagina=page + 1, leidos=leidos, total=total)


def _guardar(source: str, t: dict[str, Any], avisos: list[Any]) -> tuple[int, int]:
    """Guarda una página. Devuelve (ya vistos en esta vuelta, nuevos en la base)."""
    ts = db.now_iso()
    nuevos = repetidos = 0
    with db.session() as c:
        turno = _turno(source, t)
        for a in avisos:
            fila = a.to_row()
            fila["last_seen"] = ts
            repetidos += c.execute("INSERT OR IGNORE INTO turnos_vistos VALUES(?,?)", (turno, fila["id"])).rowcount == 0
            nuevos += db.upsert_listing(c, fila) == "new"
        if nuevos:
            db.put_meta(c, "scrape_started_at", ts)
    return repetidos, nuevos


def _cerrar(source: str, t: dict[str, Any], total: int | None, leidos: int, completa: bool) -> int:
    """La vuelta llegó al final. Devuelve cuántos avisos se dieron de baja por no aparecer."""
    bajas = 0
    if completa and t["corte"]:
        with db.session() as c:
            bajas = _ausentes_de_la_parte(c, source, t)
    elif completa:
        nombre = COMUNAS_BY_SLUG[t["comuna"]].nombre
        with db.session() as c:
            vistos = [r[0] for r in c.execute(
                "SELECT id FROM listings WHERE source=? AND comuna=? AND operation=? AND ptype=? AND last_seen>=?",
                (source, nombre, t["operation"], t["ptype"], t["desde"]))]
            fuera = db.registrar_ausencias(c, source, nombre, t["operation"], t["ptype"], False, vistos)
        if fuera is None:
            log.info("%s %s: faltan demasiados avisos; no se da de baja ninguno", source, clave(t))
        bajas = len(fuera or ())
    # llegó al final: si antes había un tope, ya no
    _poner(source, t, desde=None, pagina=0, leidos=leidos, total=total, cerrada_at=db.now_iso(), tope=None)
    return bajas


def _ausentes_de_la_parte(c: Any, source: str, t: dict[str, Any]) -> int:
    turno = _turno(source, t)
    antes = c.execute("SELECT COUNT(*) FROM turnos_antes WHERE turno=?", (turno,)).fetchone()[0]
    faltan = c.execute(
        "SELECT l.id, COALESCE(l.ausencias, 0) a FROM turnos_antes v JOIN listings l ON l.id=v.id WHERE v.turno=? "
        "AND l.active=1 AND l.last_seen<=? AND v.id NOT IN (SELECT id FROM turnos_vistos WHERE turno=?)",
        (turno, t["cerrada_at"] or "", turno)).fetchall()
    if len(faltan) > 5 and len(faltan) > 0.5 * antes:
        log.info("%s: faltan demasiados avisos; no se da de baja ninguno", turno)
        bajas = []
    else:
        bajas = db.sumar_ausencias(c, faltan)
    # los que siguen vigentes se recuerdan, para que la próxima vuelta pueda confirmar que no están
    c.executemany("INSERT OR IGNORE INTO turnos_vistos VALUES(?,?)",
                  [(turno, r["id"]) for r in faltan if r["id"] not in set(bajas)])
    return len(bajas)


def _partes(scraper: Any, source: str, t: dict[str, Any]) -> tuple[str, ...]:
    with db.session() as c:
        barrios = [r[0] for r in c.execute(
            "SELECT barrio FROM listings WHERE source=? AND comuna=? AND operation=? AND ptype=? AND barrio IS NOT NULL "
            "GROUP BY barrio HAVING COUNT(*)>=2 ORDER BY COUNT(*) DESC LIMIT 40",
            (source, COMUNAS_BY_SLUG[t["comuna"]].nombre, t["operation"], t["ptype"]))]
    return scraper.dividir(t["corte"], t["comuna"], barrios)


def _dividir_pendientes(scraper: Any, source: str) -> None:
    """Divide lo que quedó topado en vueltas anteriores (sin esperar a releerlo) y olvida las divisiones viejas."""
    with db.session() as c:
        c.executemany("DELETE FROM turnos WHERE source=? AND corte=?", [(source, x) for x in scraper.cortes_viejos])
        topadas = [dict(r) for r in c.execute("SELECT * FROM turnos WHERE source=? AND tope IS NOT NULL AND descartada=0 "
                                              "AND desde IS NULL", (source,))]
    for t in topadas:
        _dividir(source, t, _partes(scraper, source, t))


def _dividir(source: str, t: dict[str, Any], cortes: tuple[str, ...]) -> None:
    with db.session() as c:
        c.executemany("INSERT OR IGNORE INTO turnos(source, comuna, operation, ptype, corte, orden) VALUES(?,?,?,?,?,?)",
                      [(source, t["comuna"], t["operation"], t["ptype"], x, (t["orden"] or 0) + i)
                       for i, x in enumerate(cortes, 1)])


def _no_filtra(source: str, t: dict[str, Any], total: int | None) -> bool:
    # la búsqueda de la que salió: la completa, o la de esos dormitorios si es de un barrio
    madre = t["corte"].partition("/")[0] if "/" in t["corte"] else ""
    with db.session() as c:
        r = c.execute("SELECT total FROM turnos WHERE source=? AND comuna=? AND operation=? AND ptype=? AND corte=?",
                      (source, t["comuna"], t["operation"], t["ptype"], madre)).fetchone()
    return total is None or bool(r and r[0] and total >= SIN_FILTRO * r[0])


def _tiene_cortes(source: str, t: dict[str, Any]) -> bool:
    """Si ya se leyó alguna de las partes en que se dividió."""
    with db.session() as c:
        return c.execute("SELECT 1 FROM turnos WHERE source=? AND comuna=? AND operation=? AND ptype=? AND corte<>? "
                         "AND corte LIKE ? AND descartada=0 AND total>0 AND cerrada_at IS NOT NULL LIMIT 1",
                         (source, t["comuna"], t["operation"], t["ptype"], t["corte"],
                          f"{t['corte']}/%" if t["corte"] else "%")).fetchone() is not None


def avance(source: str) -> dict[str, int]:
    """Cuánto del portal hay en la base: {"tiene", "total", "busquedas", "leidas"}."""
    preparar(source)
    with db.session() as c:
        tot = c.execute("SELECT SUM(total), COUNT(*), SUM(cerrada_at IS NOT NULL) FROM turnos WHERE source=? AND corte=''",
                        (source,)).fetchone()
        tiene = c.execute("SELECT COUNT(*) FROM listings WHERE source=? AND active=1 AND is_demo=0", (source,)).fetchone()[0]
    return {"tiene": tiene, "total": tot[0] or 0, "busquedas": tot[1], "leidas": tot[2] or 0}


def topes(source: str) -> list[dict[str, Any]]:
    """Las búsquedas que el portal no dejó leer enteras y las divisiones que no filtraron (para el informe)."""
    preparar(source)
    with db.session() as c:
        return [{"busqueda": " · ".join(x for x in clave(r) if x), "total": r["total"],
                 **({"no_filtra": True} if r["descartada"] else {"paginas": r["tope"]})}
                for r in c.execute("SELECT * FROM turnos WHERE source=? AND (tope IS NOT NULL OR descartada=1) "
                                   "ORDER BY descartada, orden LIMIT 90", (source,))]


def sondear(source: str, http: PoliteSession | None = None, comuna: str = "providencia",
            barrio: str = "Las Lilas") -> dict[str, Any]:
    """Prueba corta (a lo más seis páginas) de lo que la lectura por turnos supone de un portal: que responde, hasta
    qué página deja llegar y si las divisiones filtran. No guarda avisos. Se detiene con el primer rechazo.
    Devuelve {"estado", "total", "paginas", "pruebas": [{"pagina", "estado", "avisos", "repetidos"}],
    "cortes": [{"nombre", "estado", "total", "avisos", "filtra"}]}."""
    sc = SCRAPERS[source](http or PoliteSession())
    estado, avisos, total = sc.pagina("venta", "departamento", comuna, 0)
    res: dict[str, Any] = {"estado": estado, "total": total, "pruebas": [], "cortes": [],
                           "paginas": -(-total // sc.page_size) if total else None}
    if estado != "ok" or not avisos or not total:
        if estado == "ok":
            res["estado"] = "ilegible"
        return res
    primeros = {a.ext_id for a in avisos}
    ultima = res["paginas"] - 1
    for page in sorted({ultima // 2, ultima} - {0}):
        estado, avisos, _ = sc.pagina("venta", "departamento", comuna, page)
        res["pruebas"].append({"pagina": page + 1, "estado": estado, "avisos": len(avisos),
                               "repetidos": sum(a.ext_id in primeros for a in avisos)})
        if estado == "blocked":
            res["estado"] = estado
            return res
    dos = next((x for x in sc.cortes if x.startswith("2-")), "")
    for corte in dict.fromkeys(x for x in (dos, *sc.cortes[-1:], *(sc.dividir(dos, comuna, [barrio]) if dos else ())) if x):
        estado, avisos, parte = sc.pagina("venta", "departamento", comuna, 0, corte)
        res["cortes"].append({"nombre": corte, "estado": estado, "total": parte, "avisos": len(avisos),
                              "filtra": bool(estado == "ok" and avisos and parte and parte < SIN_FILTRO * total)})
        if estado == "blocked":
            res["estado"] = estado
            break
    return res


# ---------------------------------------------------------------- pocas fichas: solo las que prometen
def fichas_prometedoras(source: str, limite: int, http: PoliteSession | None = None) -> dict[str, Any]:
    """Baja la ficha (ubicación exacta, antigüedad, gastos comunes) solo de los avisos que se ven más convenientes y
    aún no la tienen."""
    from . import analysis
    res: dict[str, Any] = {"status": "done", "fichas": 0, "bajas": 0}
    if limite <= 0:
        return res
    recs = [r for r in analysis.get_analysis("real")["_recs"].values()
            if r["src"] == source and not r["detail"] and r.get("score") is not None and not r["proj"]]
    recs.sort(key=lambda r: (r["op"] != "venta", -r["score"]))
    ids = [r["id"] for r in recs[:limite]]
    scraper = SCRAPERS[source](http or PoliteSession())
    fallos = 0
    try:
        for lid in ids:
            with db.session() as c:
                fila = dict(c.execute("SELECT * FROM listings WHERE id=?", (lid,)).fetchone())
            estado, campos = scraper.inspect(fila)
            fallos = fallos + 1 if estado == "unknown" else 0
            if fallos >= MAX_FALLOS or scraper.http.bloqueado(fila["url"]):       # con el primer muro se deja
                res["status"] = "blocked"
                break
            with db.session() as c:
                if estado == "gone":
                    db.mark_inactive(c, lid, "ya no está publicado")
                    res["bajas"] += 1
                elif estado == "alive":
                    db.update_listing_fields(c, lid, campos)
                    db.mark_checked(c, lid)
                    res["fichas"] += 1
    except SourceBlocked:
        res["status"] = "blocked"
    analysis.invalidate()
    log.info("%s: %d fichas de los avisos más convenientes, %d ya no estaban (%s)", source, res["fichas"], res["bajas"],
             res["status"])
    return res
