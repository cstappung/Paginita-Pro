"""Infraestructura común para scrapers: sesión HTTP "educada" (respeta robots.txt,
limita la tasa de peticiones, reintenta con backoff) y modelo de aviso normalizado."""
from __future__ import annotations

import logging
import os
import random
import re
import threading
import time
from dataclasses import dataclass, field
from typing import Any, Callable, Iterator
from urllib.parse import urljoin, urlparse

import requests

log = logging.getLogger(__name__)

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/130.0 Safari/537.36"
)


class StopRequested(Exception):
    """Se lanza cuando el usuario pide detener el scraping."""


class SourceBlocked(Exception):
    """El sitio rechaza las consultas o pide verificación: se deja de consultar en esta corrida."""


# Segundos que se espera la respuesta de una página. El ayudante de la casa (radar/ayudante/) lo sube con
# RADAR_ESPERA: desde ahí Yapo responde bien pero a veces tarda más de 25 s en mandar la página.
ESPERA_LECTURA = float(os.environ.get("RADAR_ESPERA") or 25)
# Pausa mínima propia de un sitio, más larga que la general: RADAR_PAUSAS="www.portalinmobiliario.com=4-7"
# (el ayudante de la casa la usa para leer Portal Inmobiliario con más calma).
def leer_pausas(texto: str) -> dict[str, tuple[float, float]]:
    out = {}
    for par in texto.split(","):
        try:
            sitio, rango = par.strip().split("=")
            lo, hi = (float(x) for x in rango.split("-"))
            out[sitio.strip()] = (lo, max(lo, hi))
        except ValueError:
            pass
    return out


PAUSAS = leer_pausas(os.environ.get("RADAR_PAUSAS") or "")
MAX_BLOCKED = 3                                          # bloqueos seguidos antes de desistir
GONE_MARKERS = ("redirectedFromVip", "addeletedid")      # así redirigen los avisos terminados
WALL_MARKERS = ("account-verification", "captcha")       # muros de verificación: no se eluden


@dataclass
class Page:
    status: str            # ok | gone | blocked | error | robots
    url: str = ""
    text: str = ""


def _site(url: str) -> str:
    return urlparse(url).netloc.removeprefix("www.")


class RobotsRules:
    """Parser de robots.txt con soporte de comodines (*) y anclas ($), que la
    librería estándar no soporta. Aplica la regla más específica (más larga)."""

    def __init__(self, text: str):
        self.rules: list[tuple[bool, re.Pattern[str], int]] = []
        self.crawl_delay: float | None = None
        applies = False
        in_agents = False       # varias líneas User-agent seguidas forman un mismo grupo
        for raw in text.splitlines():
            line = raw.split("#", 1)[0].strip()
            if not line or ":" not in line:
                continue
            key, val = (p.strip() for p in line.split(":", 1))
            key = key.lower()
            if key == "user-agent":
                applies = (applies and in_agents) or val == "*"
                in_agents = True
                continue
            in_agents = False
            if applies and key in ("allow", "disallow") and val:
                self.rules.append((key == "allow", self._compile(val), len(val)))
            elif key == "crawl-delay":
                try:
                    self.crawl_delay = max(self.crawl_delay or 0.0, float(val))
                except ValueError:
                    pass

    @staticmethod
    def _compile(pattern: str) -> re.Pattern[str]:
        anchored = pattern.endswith("$")
        if anchored:
            pattern = pattern[:-1]
        rx = "".join(".*" if ch == "*" else re.escape(ch) for ch in pattern)
        return re.compile("^" + rx + ("$" if anchored else ""))

    def allowed(self, path: str) -> bool:
        best: tuple[int, bool] | None = None
        for allow, rx, length in self.rules:
            if rx.match(path) and (best is None or length > best[0] or (length == best[0] and allow)):
                best = (length, allow)
        return True if best is None else best[1]


class _Host:
    """Estado por sitio: sesión HTTP propia, robots.txt y control de ritmo."""

    def __init__(self) -> None:
        self.session = requests.Session()
        self.session.headers.update({
            "User-Agent": USER_AGENT,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "es-CL,es;q=0.9,en;q=0.6",
        })
        self.lock = threading.Lock()
        self.last = 0.0
        self.robots: RobotsRules | None = None
        self.blocked = 0     # respuestas de bloqueo seguidas
        self.penalty = 1.0   # se alarga el intervalo si el sitio responde 403/429
        self.pausa: tuple[float, float] | None = None   # PAUSAS del sitio, si tiene


class PoliteSession:
    """Sesión HTTP "educada". El límite de velocidad es **por sitio**: cada portal
    recibe como máximo una petición cada `min_delay`–`max_delay` segundos, pero
    portales distintos se pueden consultar en paralelo (cada fuente corre en su
    propio hilo), lo que reduce mucho el tiempo total sin cargar más a ningún sitio."""

    def __init__(self, min_delay: float = 0.8, max_delay: float = 1.6,
                 should_stop: Callable[[], bool] | None = None):
        self.min_delay, self.max_delay = min_delay, max_delay
        self._hosts: dict[str, _Host] = {}
        self._hosts_lock = threading.Lock()
        self._count_lock = threading.Lock()
        self.should_stop = should_stop or (lambda: False)
        self.requests_made = 0
        self._tl = threading.local()
        # reintentos máximos por sitio (netloc): 1 para un portal que en la corrida anterior nos bloqueó
        self.reintentos: dict[str, int] = {}

    def _host(self, url: str) -> tuple[str, _Host]:
        p = urlparse(url)
        key = f"{p.scheme}://{p.netloc}"
        with self._hosts_lock:
            h = self._hosts.get(key)
            if h is None:
                h = self._hosts[key] = _Host()
                h.pausa = PAUSAS.get(p.netloc)
        return key, h

    def _robots_for(self, url: str) -> RobotsRules:
        key, h = self._host(url)
        if h.robots is None:
            try:
                r = h.session.get(key + "/robots.txt", timeout=(15, ESPERA_LECTURA))
                h.robots = RobotsRules(r.text if r.ok else "")
            except requests.RequestException:
                h.robots = RobotsRules("")
        return h.robots

    def allowed(self, url: str) -> bool:
        p = urlparse(url)
        path = p.path + (f"?{p.query}" if p.query else "")
        return self._robots_for(url).allowed(path)

    def _wait(self, h: _Host) -> None:
        with h.lock:
            lo, hi = self.min_delay, self.max_delay
            if h.pausa:
                lo, hi = max(lo, h.pausa[0]), max(hi, h.pausa[1])
            cd = h.robots.crawl_delay if h.robots else None
            if cd:  # respetar el Crawl-delay del sitio
                lo, hi = max(lo, cd), max(hi, cd * 1.25)
            delay = random.uniform(lo, hi) * h.penalty
            remaining = delay - (time.monotonic() - h.last)
            # dormir en tramos cortos para responder rápido a "detener"
            while remaining > 0:
                if self.should_stop():
                    raise StopRequested()
                time.sleep(min(0.25, remaining))
                remaining -= 0.25
            h.last = time.monotonic()

    # ---- registro de fallos por hilo (cada fuente corre en el suyo)
    def begin(self) -> None:
        """Reinicia el contador de fallos del hilo actual (al empezar una combinación)."""
        self._tl.failures = 0

    @property
    def failures(self) -> int:
        return getattr(self._tl, "failures", 0)

    def get(self, url: str, retries: int = 3) -> str | None:
        """Texto de la página, o None si no existe o no se pudo obtener (ver `failures`)."""
        page = self.fetch(url, retries)
        if page.status in ("error", "blocked"):
            self._tl.failures = self.failures + 1
        return page.text if page.status == "ok" else None

    def fetch(self, url: str, retries: int = 3) -> Page:
        """Descarga una página distinguiendo *por qué* no se obtuvo:
        ok | gone (ya no existe) | blocked (el sitio pide verificación o rechaza) | error | robots.
        Las redirecciones se siguen a mano: solo dentro del mismo sitio, respetando robots.txt
        y el ritmo. Si el sitio pide verificación NO se intenta pasarla."""
        if self.should_stop():
            raise StopRequested()
        retries = min(retries, self.reintentos.get(urlparse(url).netloc, retries))
        hops = 0
        attempt = 0
        while True:
            if not self.allowed(url):
                log.info("robots.txt no permite %s; se omite", url)
                return Page("robots", url)
            _, h = self._host(url)
            if h.blocked >= MAX_BLOCKED:
                raise SourceBlocked(urlparse(url).netloc)
            self._wait(h)
            try:
                r = h.session.get(url, timeout=(15, ESPERA_LECTURA), allow_redirects=False)
            except requests.RequestException as exc:
                log.warning("Error de red (%s) en %s", exc, url)
                attempt += 1
                if attempt >= retries:
                    return Page("error", url)
                self._sleep_interruptible(5 * attempt)
                continue
            with self._count_lock:
                self.requests_made += 1
            if r.is_redirect:
                target = urljoin(url, r.headers.get("Location", ""))
                if any(m in target for m in GONE_MARKERS):
                    h.blocked = 0
                    return Page("gone", target)
                if any(m in target for m in WALL_MARKERS):
                    h.blocked += 1
                    log.warning("%s pide verificación; no se continúa", urlparse(url).netloc)
                    return Page("blocked", target)
                hops += 1
                if hops > 4 or _site(target) != _site(url):
                    return Page("error", target)
                url = target
                continue
            if r.status_code == 200:
                h.blocked = 0
                return Page("ok", url, r.content.decode("utf-8", errors="replace"))
            if r.status_code in (404, 410):
                h.blocked = 0
                return Page("gone", url)
            attempt += 1
            if r.status_code in (403, 429, 503):
                # el sitio pide bajar el ritmo: se respeta para el resto de la corrida
                h.penalty = min(h.penalty * 1.6, 5.0)
                if attempt >= retries:
                    h.blocked += 1
                    return Page("blocked", url)
                log.warning("HTTP %s en %s; esperando %ss", r.status_code, url, 15 * attempt)
                self._sleep_interruptible(15 * attempt)
                continue
            log.warning("HTTP %s en %s", r.status_code, url)
            if attempt >= retries:
                return Page("error", url)

    def bloqueado(self, url: str) -> bool:
        """True si lo último que respondió ese sitio fue un rechazo o un pedido de verificación."""
        return self._host(url)[1].blocked > 0

    def _sleep_interruptible(self, seconds: float) -> None:
        end = time.monotonic() + seconds
        while time.monotonic() < end:
            if self.should_stop():
                raise StopRequested()
            time.sleep(0.25)


@dataclass
class Listing:
    source: str
    ext_id: str
    operation: str
    ptype: str
    url: str | None = None
    title: str | None = None
    is_project: bool = False
    comuna: str | None = None
    barrio: str | None = None
    address: str | None = None
    lat: float | None = None
    lng: float | None = None
    price_value: float | None = None
    price_currency: str | None = None
    area_util: float | None = None
    area_total: float | None = None
    area_terraza: float | None = None
    dorms: float | None = None
    baths: float | None = None
    parking: float | None = None
    storage: float | None = None
    age_years: float | None = None
    gastos_comunes_clp: float | None = None
    floor: float | None = None
    orientation: str | None = None
    seller: str | None = None
    image: str | None = None
    published_text: str | None = None
    published_est: str | None = None
    portal_discount_pct: float | None = None
    extra: dict[str, Any] = field(default_factory=dict)

    @property
    def id(self) -> str:
        return f"{self.source}:{self.ext_id}"

    def to_row(self) -> dict[str, Any]:
        d = {k: v for k, v in self.__dict__.items()}
        d["id"] = self.id
        d["is_project"] = int(self.is_project)
        return d


class BaseScraper:
    """Interfaz para agregar nuevas fuentes (TocToc, Yapo, ChilePropiedades, etc.)."""

    source: str = "base"
    base: str = ""           # dirección del sitio (https://…), para reconocer su host
    # True si la última search() leyó el listado ENTERO (sin tope ni corte): lo que no apareció ya no
    # está publicado. Solo lo marcan los portales que pueden saberlo con certeza.
    ultima_completa: bool = False
    # True si inspect() sin verify ni fichas opcionales no consulta al portal (solo ubica la dirección
    # en OpenStreetMap): el pipeline puede hacerlo en otro hilo sin frenar la lectura del portal
    ficha_sin_portal: bool = False
    # True si el listado ya trae coordenadas y la ficha solo agrega detalles secundarios
    details_optional: bool = False
    # False si la fuente no distingue proyectos nuevos (se omite el segmento "proyectos")
    supports_projects: bool = True
    # False si la ficha no aporta nada que el listado no traiga (no se descarga)
    has_details: bool = True
    # True si el usuario pidió también las fichas opcionales (lo fija el pipeline)
    fetch_optional: bool = False

    # Lectura por turnos (turnos.py): avisos por página y en qué partes se puede dividir una búsqueda
    # que el portal no deja recorrer hasta el final
    page_size: int = 0
    cortes: tuple[str, ...] = ()
    cortes_viejos: tuple[str, ...] = ()     # divisiones que se dejaron de usar: turnos.py las olvida
    max_paginas: int | None = None          # páginas que deja ver el portal por búsqueda, si se sabe
    una_pagina = False      # el portal entrega un solo bloque por búsqueda (page_size avisos como máximo)

    def __init__(self, session: PoliteSession):
        self.http = session

    def search(self, operation: str, ptype: str, comuna_slug: str, max_pages: int,
               on_page: Any = None, segment: str = "todas") -> Iterator[Listing]:
        """Avisos de la búsqueda. Tras cada página llama on_page(url=, page=, new=, total=); si
        devuelve False no se pide la página siguiente (la diaria corta al toparse con conocidos)."""
        raise NotImplementedError

    def dividir(self, corte: str, comuna_slug: str, barrios: list[str]) -> tuple[str, ...]:
        """En qué partes se divide una búsqueda que el portal no deja leer entera (recién leída con `pagina`).
        `barrios`: los que nombran los avisos de esa búsqueda que ya están en la base."""
        return () if corte else self.cortes

    def otra_forma(self, corte: str, comuna_slug: str) -> str | None:
        """Otra manera de escribir una parte que el portal no reconoció, o None."""
        return None

    def pagina(self, operation: str, ptype: str, comuna_slug: str, page: int, corte: str = ""
               ) -> tuple[str, list[Listing], int | None]:
        """Una sola página del listado (0 = la primera), para la lectura por turnos (turnos.py):
        (estado de la respuesta como en Page.status, avisos, total que informa el portal).
        `corte` divide una búsqueda muy grande (solo en los portales que tienen `cortes`)."""
        raise NotImplementedError

    def inspect(self, listing: dict[str, Any], verify: bool = False) -> tuple[str, dict[str, Any]]:
        """Descarga la ficha y devuelve (estado, campos). Estado: "alive" (publicado),
        "gone" (ya no está), "unknown" (no se pudo saber: nunca se da de baja por esto) o
        "partial" (se agregaron campos sin comprobar la vigencia).
        `verify=True` exige mirar la ficha en el portal."""
        page = self.http.fetch(listing.get("url") or "") if listing.get("url") else Page("error")
        if page.status == "gone":
            return "gone", {}
        if page.status != "ok":
            return "unknown", {}
        state = self.page_state(page.text, listing)
        return state, (self.parse_detail(page.text, listing) or {}) if state == "alive" else {}

    def page_state(self, html: str, listing: dict[str, Any]) -> str:
        """Estado del aviso según el contenido de su ficha (respuesta 200)."""
        return "alive"

    def parse_detail(self, html: str, listing: dict[str, Any]) -> dict[str, Any] | None:
        """Campos adicionales de la ficha (coordenadas, antigüedad, etc.)."""
        raise NotImplementedError


# ---------------------------------------------------------------- helpers de parseo
_NUM = re.compile(r"(\d+(?:[.,]\d+)*)")


def parse_number(text: str | None) -> float | None:
    """'1.234,5' -> 1234.5 ; '82.5' -> 82.5 ; '120.000 CLP' -> 120000"""
    if not text:
        return None
    m = _NUM.search(text)
    if not m:
        return None
    s = m.group(1)
    if "," in s:  # formato chileno: miles con punto, decimales con coma
        s = s.replace(".", "").replace(",", ".")
    elif s.count(".") >= 1:
        parts = s.split(".")
        # "120.000" -> miles ; "82.5" -> decimal
        if all(len(p) == 3 for p in parts[1:]):
            s = s.replace(".", "")
    try:
        return float(s)
    except ValueError:
        return None


def parse_range_min(text: str | None) -> tuple[float | None, bool]:
    """'2 a 3 dormitorios' -> (2, True) ; '82 - 129 m²' -> (82, True) ; '3 baños' -> (3, False)"""
    if not text:
        return None, False
    is_range = bool(re.search(r"\d\s*(a|-|–)\s*\d", text))
    return parse_number(text), is_range
