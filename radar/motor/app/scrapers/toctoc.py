"""Scraper de TocToc (toctoc.com).

- Listados: la página /{operacion}/{tipo}/metropolitana/{comuna} trae embebido (Next.js,
  __NEXT_DATA__) el primer bloque de hasta 260 avisos con coordenadas, precio en UF y CLP,
  superficie, dormitorios, baños, horas desde publicación y descripción completa.
  Las páginas siguientes se cargan desde una API protegida con reCAPTCHA: NO se usan
  (no se elude la protección anti-bots), por lo que se toma solo ese primer bloque.
- Los filtros del enlace (?dormitorios=2,x) NO dividen: el servidor los ignora y entrega el mismo bloque; los aplica
  después el navegador con esa API. El barrio sí, porque va en la dirección (.../{comuna}/{barrio}, comprobado el
  23 dic 2026: Providencia por barrios da 1.246 de sus 1.348 departamentos). La lista de barrios viene en la misma
  página de la comuna; turnos.py lee así, de a poco, las búsquedas de más de 260 avisos.
- Detalle (opcional): /venta|arriendo/.../o_<hash> trae fecha exacta de publicación,
  características y amenidades.

Desde la descripción se extraen gastos comunes, estacionamientos, bodegas, antigüedad,
piso y amoblado cuando el corredor los menciona.
"""
from __future__ import annotations

import json
import logging
import re
from datetime import datetime, timedelta, timezone
from typing import Any, Iterator

from ..config import COMUNAS_BY_SLUG
from .base import BaseScraper, Listing, parse_number

log = logging.getLogger(__name__)

BASE = "https://www.toctoc.com"
BLOQUE = 260        # avisos que trae como máximo una página
BARRIO_RE = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
NEXT_RE = re.compile(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', re.S)


def _next_data(html: str) -> dict[str, Any] | None:
    m = NEXT_RE.search(html)
    if not m:
        return None
    try:
        return json.loads(m.group(1))
    except ValueError:
        return None


def _num_list(vals: Any) -> tuple[float | None, bool]:
    """['70,57', '102,12'] -> (70.57, True) ; ['2'] -> (2.0, False)"""
    if not vals:
        return None, False
    nums = [parse_number(str(v)) for v in vals if str(v).strip()]
    nums = [n for n in nums if n is not None and n > 0]
    if not nums:
        return None, False
    return min(nums), len(set(nums)) > 1


# ------------------------------------------------------------------ texto libre
_RX = {
    "gc": re.compile(r"gastos?\s+comun(?:es)?[^\d$]{0,25}\$?\s*([\d.]{4,9})", re.I),
    "gc_uf": re.compile(r"gastos?\s+comun(?:es)?[^\d]{0,25}(\d+(?:[.,]\d+)?)\s*uf", re.I),
    "park_n": re.compile(r"(\d)\s*estacionamientos?", re.I),
    "park": re.compile(r"\bestacionamiento\b", re.I),
    "no_park": re.compile(r"sin\s+estacionamiento|no\s+(?:tiene|incluye)\s+estacionamiento", re.I),
    "stor_n": re.compile(r"(\d)\s*bodegas?", re.I),
    "stor": re.compile(r"\bbodega\b", re.I),
    "no_stor": re.compile(r"sin\s+bodega|no\s+(?:tiene|incluye)\s+bodega", re.I),
    "age": re.compile(r"(\d{1,2})\s*años?\s+de\s+antig[uü]edad|antig[uü]edad[^\d]{0,15}(\d{1,2})\s*años?", re.I),
    "year": re.compile(r"(?:construi(?:do|da)|construcci[oó]n|edificio\s+del?)\D{0,15}((?:19|20)\d{2})", re.I),
    "floor": re.compile(r"\bpiso\s+(\d{1,2})\b", re.I),
    "area": re.compile(r"(\d{2,4}(?:[.,]\d{1,2})?)\s*(?:m2|m²|mt2|mts2?|mts\.?|metros\s+cuadrados)\s*(útiles|utiles|construidos|totales|útil|util)?", re.I),
    "amob": re.compile(r"\bamoblad|\bamueblad", re.I),
    "no_amob": re.compile(r"sin\s+(?:amoblar|muebles|amueblar)|no\s+amoblad", re.I),
}


def parse_area(*texts: str | None) -> float | None:
    """Superficie útil mencionada en título/descripción ("65 m² útiles", "54m2")."""
    best_util, first = None, None
    for t in texts:
        if not t:
            continue
        for m in _RX["area"].finditer(t):
            v = parse_number(m.group(1))
            if v is None or not 15 <= v <= 1500:
                continue
            kind = (m.group(2) or "").lower()
            if kind.startswith(("útil", "util", "construid")) and best_util is None:
                best_util = v
            if first is None:
                first = v
    return best_util or first


def parse_description(text: str | None, now: datetime) -> tuple[dict[str, Any], dict[str, Any]]:
    """Devuelve (campos, ficha_extra) inferidos de la descripción del aviso."""
    out: dict[str, Any] = {}
    ficha: dict[str, Any] = {}
    if not text:
        return out, ficha
    t = text.replace("\xa0", " ")
    m = _RX["gc"].search(t)
    if m:
        v = parse_number(m.group(1))
        if v and 10_000 <= v <= 3_000_000:
            out["gastos_comunes_clp"] = v
    elif (m := _RX["gc_uf"].search(t)):
        ficha["gastos_comunes_uf"] = parse_number(m.group(1))
    if _RX["no_park"].search(t):
        out["parking"] = 0.0
    elif (m := _RX["park_n"].search(t)) and 1 <= int(m.group(1)) <= 6:
        out["parking"] = float(m.group(1))
    elif _RX["park"].search(t):
        out["parking"] = 1.0
    if _RX["no_stor"].search(t):
        out["storage"] = 0.0
    elif (m := _RX["stor_n"].search(t)) and 1 <= int(m.group(1)) <= 4:
        out["storage"] = float(m.group(1))
    elif _RX["stor"].search(t):
        out["storage"] = 1.0
    if (m := _RX["age"].search(t)):
        out["age_years"] = float(m.group(1) or m.group(2))
    elif (m := _RX["year"].search(t)):
        yr = int(m.group(1))
        if 1900 < yr <= now.year + 3:
            out["age_years"] = float(max(0, now.year - yr))
    if (m := _RX["floor"].search(t)) and 1 <= int(m.group(1)) <= 45:
        out["floor"] = float(m.group(1))
    if _RX["amob"].search(t) and not _RX["no_amob"].search(t):
        ficha["Amoblado"] = "Sí"
    return out, ficha


class TocTocScraper(BaseScraper):
    source = "toctoc"
    details_optional = True
    base = BASE
    page_size = BLOQUE
    una_pagina = True

    def __init__(self, session):
        super().__init__(session)
        self._page_cache: dict[str, list[dict[str, Any]] | None] = {}
        self._barrios: tuple[str, ...] = ()

    @staticmethod
    def search_url(operation: str, ptype: str, comuna_slug: str) -> str:
        return f"{BASE}/{operation}/{ptype}/metropolitana/{comuna_slug}"

    def _results(self, url: str, on_page: Any = None) -> tuple[list[dict[str, Any]], int | None]:
        if url in self._page_cache:
            return self._page_cache[url] or [], None
        html = self.http.get(url)
        data = _next_data(html) if html else None
        props = ((data or {}).get("props") or {}).get("pageProps") or {}
        block = props.get("propiedades") or {}
        results = block.get("results") or []
        self._page_cache[url] = results
        if len(self._page_cache) > 8:
            self._page_cache.pop(next(iter(self._page_cache)))
        return results, block.get("total")

    def pagina(self, operation: str, ptype: str, comuna_slug: str, page: int, corte: str = ""
               ) -> tuple[str, list[Listing], int | None]:
        self._barrios = ()
        p = self.http.fetch(self.search_url(operation, ptype, comuna_slug) + (f"/{corte}" if corte else ""))
        if p.status != "ok":
            return p.status, [], None
        props = (((_next_data(p.text) or {}).get("props") or {}).get("pageProps")) or {}
        block = props.get("propiedades") or {}
        results, total = block.get("results") or [], block.get("total")
        if total and not results:
            return "error", [], None
        self._barrios = tuple(str(v.get("id")) for f in (props.get("estructuraPrincipal") or {}).get("filtros") or []
                              if f.get("id") == "barrio" for v in f.get("values") or []
                              if BARRIO_RE.fullmatch(str(v.get("id"))))
        comuna = COMUNAS_BY_SLUG.get(comuna_slug)
        now = datetime.now(timezone.utc)
        avisos = (self._parse(r, operation, ptype, comuna.nombre if comuna else None, now) for r in results)
        return "ok", [a for a in avisos if a is not None], total

    def dividir(self, corte: str, comuna_slug: str, barrios: list[str]) -> tuple[str, ...]:
        return () if corte else self._barrios

    def search(self, operation: str, ptype: str, comuna_slug: str, max_pages: int,
               on_page: Any = None, segment: str = "todas") -> Iterator[Listing]:
        url = self.search_url(operation, ptype, comuna_slug)
        cached = url in self._page_cache
        results, total = self._results(url)
        # el bloque trae todo lo que hay si el portal informa a lo más esos avisos (hasta 260)
        self.ultima_completa = not cached and total is not None and len(results) >= total
        comuna = COMUNAS_BY_SLUG.get(comuna_slug)
        now = datetime.now(timezone.utc)
        n = 0
        for r in results:
            lst = self._parse(r, operation, ptype, comuna.nombre if comuna else None, now)
            if lst is None:
                continue
            if segment == "usadas" and lst.is_project:
                continue
            if segment == "proyectos" and not lst.is_project:
                continue
            n += 1
            yield lst
        if on_page:
            on_page(url=url + (" (caché)" if cached else ""), page=0, new=n, total=total)

    def _parse(self, r: dict[str, Any], operation: str, ptype: str,
               comuna_nombre: str | None, now: datetime) -> Listing | None:
        hid = r.get("hashId")
        if not hid:
            return None
        op_txt = (r.get("tipoOperacion") or "").lower()
        if operation == "venta" and "arriendo" in op_txt:
            return None
        precios = {p.get("prefix"): p.get("value") for p in r.get("precios") or []}
        uf = parse_number(precios.get("UF"))
        clp = parse_number(precios.get("$"))
        if r.get("currencyType") == 1 and clp:
            value, cur = clp, "CLP"
        elif uf:
            value, cur = uf, "UF"
        elif clp:
            value, cur = clp, "CLP"
        else:
            return None

        area, area_rng = _num_list(r.get("superficie"))
        dorms, _ = _num_list(r.get("dormitorios"))
        baths, _ = _num_list(r.get("bannos"))
        lst = Listing(
            source=self.source, ext_id=hid, operation=operation, ptype=ptype,
            url=r.get("urlFicha") or None, title=(r.get("titulo") or "").strip() or None,
            is_project="nuevo" in op_txt or r.get("idEstadoPropiedad") == 1 or area_rng,
            comuna=comuna_nombre or r.get("comuna"),
            lat=r.get("latitud"), lng=r.get("longitud"),
            price_value=value, price_currency=cur,
            area_util=area, dorms=dorms, baths=baths,
            image=(r.get("imagenPrincipal") or {}).get("src"),
            seller=((r.get("imagenInmobiliaria") or {}).get("alt") or "").strip() or None,
        )
        if lst.lat is not None and not (-34.2 < lst.lat < -32.9 and -71.2 < lst.lng < -70.2):
            lst.lat = lst.lng = None
        if lst.title and "," in lst.title:
            lst.address = lst.title.split(",", 1)[1].strip() or None
        hrs = r.get("horasPublicado")
        if isinstance(hrs, (int, float)) and hrs >= 0:
            lst.published_est = (now - timedelta(hours=hrs)).date().isoformat()
            lst.published_text = f"Publicado hace {int(hrs // 24)} días"
        disc = ((r.get("oferta") or {}).get("dsctoPorcentaje")) or None
        lst.portal_discount_pct = disc
        fields, ficha = parse_description(r.get("description"), now)
        for k, v in fields.items():
            setattr(lst, k, v)
        if lst.area_util is None:
            lst.area_util = parse_area(lst.title, r.get("description"))
            if lst.area_util is not None:
                lst.extra["area_desde_texto"] = True
        if lst.is_project and lst.age_years is None:
            lst.age_years = 0.0
        if ficha:
            lst.extra["ficha"] = ficha
        lst.extra["toctoc_id"] = r.get("idProperty")
        # Hay coordenadas en el listado: se marca la ficha como no requerida
        lst.extra["coords_listado"] = lst.lat is not None
        return lst

    # ------------------------------------------------------------ detalle
    def page_state(self, html: str, listing: dict[str, Any]) -> str:
        if re.search(r"<title[^>]*>\s*Propiedad no disponible", html):
            return "gone"
        try:
            _next_data(html)["props"]["pageProps"]["initialState"]["property"]["property"]["data"]
            return "alive"
        except (KeyError, TypeError):
            return "unknown"

    def parse_detail(self, html: str, listing: dict[str, Any]) -> dict[str, Any] | None:
        data = _next_data(html)
        if not data:
            return None
        now = datetime.now(timezone.utc)
        out: dict[str, Any] = {"detail_fetched_at": now.replace(microsecond=0).isoformat()}
        try:
            x = data["props"]["pageProps"]["initialState"]["property"]["property"]["data"]
        except (KeyError, TypeError):
            return out
        loc = ((x.get("address") or {}).get("location") or {}).get("coordinates")
        if loc and len(loc) == 2 and -34.2 < loc[1] < -32.9:
            out["lng"], out["lat"] = float(loc[0]), float(loc[1])
        pub = (x.get("operation") or {}).get("publicationDate")
        if pub:
            out["published_est"] = pub[:10]
        ficha: dict[str, Any] = {}
        for c in x.get("characteristics") or []:
            name = (c.get("name") or "").strip().rstrip(":").strip()
            val = (c.get("value") or "").strip()
            low = name.lower()
            num = parse_number(val)
            if low.startswith("estacionamiento") and num is not None:
                out["parking"] = num
            elif low.startswith("bodega") and num is not None:
                out["storage"] = num
            elif "terraza" in low and num is not None:
                out["area_terraza"] = num
            elif "total" in low and "superf" in low and num is not None:
                out["area_total"] = num
            elif "antig" in low and num is not None:
                out["age_years"] = num
            elif "construcci" in low and num and 1900 < num <= now.year + 3:
                out["age_years"] = float(max(0, now.year - int(num)))
            elif "gastos" in low and num is not None:
                out["gastos_comunes_clp"] = num
            elif "piso" in low and num:   # "0" = no informado
                out["floor"] = num
            elif "orienta" in low:
                out["orientation"] = val
            elif val:
                ficha[name] = val
        for a in x.get("amenities") or []:
            nm = a.get("name") if isinstance(a, dict) else str(a)
            if nm:
                ficha[nm.strip()] = "Sí"
        fields, f2 = parse_description(x.get("description"), now)
        for k, v in fields.items():
            out.setdefault(k, v)
        ficha.update(f2)
        if ficha:
            prev = listing.get("extra")
            if isinstance(prev, str):
                try:
                    prev = json.loads(prev)
                except ValueError:
                    prev = {}
            prev = prev or {}
            out["extra"] = {**prev, "ficha": {**(prev.get("ficha") or {}), **ficha}}
        return out
