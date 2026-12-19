"""Configuración central: rutas, comunas del Gran Santiago y parámetros del scraper/análisis."""
from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = Path(os.environ.get("RADAR_DATA") or ROOT / "data")   # RADAR_DATA: otra carpeta (p. ej. para probar)
DB_PATH = DATA_DIR / "inmuebles.db"
WEB_DIR = ROOT / "web"

DATA_DIR.mkdir(exist_ok=True)


@dataclass(frozen=True)
class Comuna:
    nombre: str
    slug: str            # slug usado por Portal Inmobiliario (sin sufijo -metropolitana)
    lat: float           # centroide aproximado (solo para datos demo y etiquetas)
    lng: float
    # Referencias aproximadas para el generador DEMO (no se usan con datos reales)
    demo_uf_m2_venta: float
    demo_uf_m2_arriendo: float  # UF/m² mensual


# Gran Santiago. Las referencias demo son órdenes de magnitud aproximados 2025-2026,
# solo para que la app funcione sin scrapear. El análisis real usa los datos scrapeados.
COMUNAS: list[Comuna] = [
    Comuna("Vitacura", "vitacura", -33.3870, -70.5750, 98, 0.33),
    Comuna("Las Condes", "las-condes", -33.4110, -70.5650, 86, 0.32),
    Comuna("Lo Barnechea", "lo-barnechea", -33.3500, -70.5150, 80, 0.29),
    Comuna("Providencia", "providencia", -33.4310, -70.6100, 76, 0.33),
    Comuna("Ñuñoa", "nunoa", -33.4560, -70.5980, 68, 0.31),
    Comuna("La Reina", "la-reina", -33.4450, -70.5400, 66, 0.27),
    Comuna("Santiago", "santiago", -33.4440, -70.6510, 52, 0.30),
    Comuna("San Miguel", "san-miguel", -33.4970, -70.6510, 55, 0.29),
    Comuna("Macul", "macul", -33.4900, -70.5970, 56, 0.29),
    Comuna("San Joaquín", "san-joaquin", -33.4950, -70.6280, 50, 0.28),
    Comuna("Huechuraba", "huechuraba", -33.3700, -70.6350, 56, 0.27),
    Comuna("Peñalolén", "penalolen", -33.4850, -70.5400, 54, 0.26),
    Comuna("La Florida", "la-florida", -33.5300, -70.5800, 50, 0.27),
    Comuna("Independencia", "independencia", -33.4170, -70.6640, 47, 0.30),
    Comuna("Recoleta", "recoleta", -33.4050, -70.6400, 46, 0.29),
    Comuna("Estación Central", "estacion-central", -33.4600, -70.6950, 45, 0.30),
    Comuna("Quinta Normal", "quinta-normal", -33.4290, -70.6980, 44, 0.28),
    Comuna("La Cisterna", "la-cisterna", -33.5300, -70.6630, 47, 0.28),
    Comuna("Maipú", "maipu", -33.5100, -70.7580, 41, 0.25),
    Comuna("Puente Alto", "puente-alto", -33.6100, -70.5750, 35, 0.23),
    Comuna("Quilicura", "quilicura", -33.3600, -70.7300, 38, 0.24),
    Comuna("Conchalí", "conchali", -33.3850, -70.6750, 40, 0.25),
    Comuna("Cerrillos", "cerrillos", -33.5000, -70.7150, 40, 0.25),
    Comuna("Pudahuel", "pudahuel", -33.4400, -70.7600, 38, 0.24),
    Comuna("Renca", "renca", -33.4050, -70.7250, 37, 0.24),
    Comuna("San Bernardo", "san-bernardo", -33.5950, -70.7000, 33, 0.22),
    Comuna("Colina", "colina", -33.2800, -70.6500, 52, 0.22),
    Comuna("Pedro Aguirre Cerda", "pedro-aguirre-cerda", -33.4900, -70.6750, 38, 0.25),
    Comuna("Lo Prado", "lo-prado", -33.4450, -70.7250, 36, 0.24),
    Comuna("La Granja", "la-granja", -33.5400, -70.6250, 36, 0.24),
    Comuna("San Ramón", "san-ramon", -33.5400, -70.6450, 34, 0.24),
    Comuna("El Bosque", "el-bosque", -33.5600, -70.6750, 34, 0.23),
    Comuna("Cerro Navia", "cerro-navia", -33.4250, -70.7450, 33, 0.23),
    Comuna("Lo Espejo", "lo-espejo", -33.5200, -70.6900, 32, 0.23),
    Comuna("La Pintana", "la-pintana", -33.5850, -70.6300, 30, 0.22),
]

COMUNAS_BY_SLUG = {c.slug: c for c in COMUNAS}
COMUNAS_BY_NAME = {c.nombre.lower(): c for c in COMUNAS}

# Comunas "core" para un scrape inicial razonable
COMUNAS_CORE = [
    "santiago", "providencia", "las-condes", "nunoa", "vitacura", "la-reina",
    "san-miguel", "macul", "estacion-central", "independencia", "la-florida",
    "maipu", "lo-barnechea", "san-joaquin", "penalolen", "recoleta",
    "quinta-normal", "la-cisterna", "huechuraba", "puente-alto",
]

OPERACIONES = ["venta", "arriendo"]
TIPOS = ["departamento", "casa", "oficina"]

# Límites de cordura para descartar avisos mal cargados
LIMITES = {
    "area_min": 15, "area_max": 3000,
    "uf_m2_venta_min": 8, "uf_m2_venta_max": 450,
    "uf_m2_arriendo_min": 0.05, "uf_m2_arriendo_max": 2.5,
}

UF_FALLBACK = 40_500.0  # usado solo si no hay conexión a mindicador.cl
