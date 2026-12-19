"""Punto de entrada de la aplicación.

    python run.py serve                  # levanta la app en http://127.0.0.1:8000
    python run.py scrape --comunas core  # scrapea Portal Inmobiliario (ver --help)
    python run.py scrape --fuentes toctoc --comunas core   # scrapea TocToc
    python run.py scrape --fuentes todas --comunas core    # los 3 portales en paralelo
    python run.py demo                   # genera datos de demostración
    python run.py demo --borrar          # elimina los datos de demostración
    python run.py stats                  # resumen de la base de datos
    python run.py diaria                 # actualización diaria (la misma que hace la app sola)
    python run.py salud                  # comprueba que cada portal se siga pudiendo leer
"""
from __future__ import annotations

import argparse
import logging
import sys
import webbrowser

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")


def main() -> None:
    from app.config import COMUNAS, COMUNAS_CORE

    p = argparse.ArgumentParser(description="Radar Inmobiliario Santiago")
    sub = p.add_subparsers(dest="cmd", required=True)

    s = sub.add_parser("serve", help="Levantar la aplicación web")
    s.add_argument("--host", default="127.0.0.1")
    s.add_argument("--port", type=int, default=8000)
    s.add_argument("--no-browser", action="store_true")

    sc = sub.add_parser("scrape", help="Scrapear avisos")
    sc.add_argument("--comunas", default="core",
                    help="'core', 'todas' o lista separada por comas de slugs (ej: providencia,nunoa)")
    sc.add_argument("--operaciones", default="venta,arriendo")
    sc.add_argument("--tipos", default="departamento")
    sc.add_argument("--segmentos", default="usadas,proyectos")
    sc.add_argument("--paginas", type=int, default=2, help="Páginas (48 avisos) por combinación")
    sc.add_argument("--sin-fichas", action="store_true", help="No descargar fichas de detalle")
    sc.add_argument("--max-fichas", type=int, default=None)
    sc.add_argument("--delay", type=float, default=0.8, help="Pausa mínima entre requests al mismo portal (s)")
    sc.add_argument("--fuentes", default="portalinmobiliario",
                    help="portalinmobiliario, toctoc, yapo (separadas por coma) o todas")
    sc.add_argument("--saltar-horas", type=float, default=24,
                    help="Saltar combinaciones ya scrapeadas hace menos de N horas (0 = no saltar)")
    sc.add_argument("--verificar", type=int, default=0,
                    help="Cuántos avisos antiguos por portal comprobar al final (da de baja los que ya no existen)")
    sc.add_argument("--fichas-opcionales", action="store_true",
                    help="Descargar también fichas no necesarias para el mapa (TocToc: fecha exacta, año de construcción)")

    d = sub.add_parser("demo", help="Generar datos de demostración")
    d.add_argument("--n", type=int, default=4500)
    d.add_argument("--borrar", action="store_true")

    sub.add_parser("stats", help="Resumen de la base")
    sub.add_parser("diaria", help="Ejecutar ahora la actualización diaria")
    sub.add_parser("salud", help="Comprobar en vivo que cada portal se siga pudiendo leer")

    ex = sub.add_parser("exportar", help="Crear la versión sin servidor en artifact/ (foto de los datos)")
    ex.add_argument("--web", action="store_true", help="Para un sitio web normal: la crea en version-web/ con index.html")

    a = p.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s",
                        datefmt="%H:%M:%S")

    from app import db
    db.init_db()

    if a.cmd == "serve":
        import uvicorn
        url = f"http://{a.host}:{a.port}"
        print(f"\n  Radar Inmobiliario → {url}\n")
        if not a.no_browser:
            import threading
            threading.Timer(1.5, lambda: webbrowser.open(url)).start()
        uvicorn.run("app.server:app", host=a.host, port=a.port, log_level="warning")

    elif a.cmd == "scrape":
        from app import pipeline
        if a.comunas == "core":
            comunas = COMUNAS_CORE
        elif a.comunas == "todas":
            comunas = [c.slug for c in COMUNAS]
        else:
            comunas = [c.strip() for c in a.comunas.split(",") if c.strip()]
        res = pipeline.run_scrape(
            comunas=comunas,
            operaciones=a.operaciones.split(","),
            tipos=a.tipos.split(","),
            segmentos=a.segmentos.split(","),
            max_pages=a.paginas,
            fetch_details=not a.sin_fichas,
            max_details=a.max_fichas,
            min_delay=a.delay,
            max_delay=a.delay * 2,
            source=(["portalinmobiliario", "toctoc", "yapo", "chilepropiedades"] if a.fuentes == "todas"
                    else [f.strip() for f in a.fuentes.split(",") if f.strip()]),
            optional_details=a.fichas_opcionales,
            skip_hours=a.saltar_horas,
            verify=a.verificar,
        )
        print(res["counters"])

    elif a.cmd == "demo":
        from app import demo
        if a.borrar:
            print(f"Eliminados {db.delete_demo()} avisos demo")
        else:
            n = demo.generate(a.n)
            print(f"Generados {n} avisos demo")

    elif a.cmd == "diaria":
        from app import pipeline, scheduler
        try:
            print(scheduler.run_now()["counters"])
        except pipeline.AlreadyRunning as exc:
            sys.exit(str(exc))

    elif a.cmd == "exportar":
        from app import exportar
        sizes = exportar.build(web=a.web)
        print(*(f"{k:<12} {v / 1e6:6.2f} MB" for k, v in sizes.items()), sep=chr(10))
        print(f"Total datos: {sum(sizes.values()) / 1e6:.1f} MB en {exportar.OUT_WEB if a.web else exportar.OUT}")

    elif a.cmd == "salud":
        from app import health
        res = health.live_check()
        for r in res:
            print(f"{'OK   ' if r['ok'] else 'FALLA'} {r['fuente']:<20} {r['avisos']} avisos · {r['con_m2']} con m² · "
                  f"{r['con_geo']} con ubicación {r.get('error', '')}")
        sys.exit(0 if all(r["ok"] for r in res) else 1)

    elif a.cmd == "stats":
        print(db.count_listings(), db.vigencia())
        for r in db.last_runs(5):
            print(r["id"], r["status"], r["started_at"], r["stats"])


if __name__ == "__main__":
    main()
