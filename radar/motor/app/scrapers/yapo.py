"""Scraper de Yapo (yapo.cl, plataforma Encuentra24).

- Listados: /bienes-raices-{venta-de-propiedades|alquiler}-{tipo}[.N]/region-metropolitana-{comuna}
  (20 avisos por página, permitidos por robots.txt). La página es Next.js (App Router):
  los avisos vienen serializados en el payload RSC (`self.__next_f.push`) con
  coordenadas, precio, m², dormitorios, baños, estacionamientos, año de construcción,
  piso, gastos comunes y fecha de publicación. No hace falta descargar fichas.
- Detalle (solo si un aviso no trae coordenadas): la ficha trae el mismo objeto.
"""
from __future__ import annotations

import json
import logging
import re
import unicodedata
from datetime import datetime, timezone
from typing import Any, Iterator

from ..config import COMUNAS, COMUNAS_BY_SLUG
from .base import BaseScraper, Listing, parse_number
from .toctoc import parse_area, parse_description

log = logging.getLogger(__name__)

BASE = "https://www.yapo.cl"
PAGE_SIZE = 20
RSC_RE = re.compile(r'self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)')
PAGINATION_RE = re.compile(r'"total":(\d+),"page":(\d+),"itemsPerPage":(\d+),"totalPages":(\d+)')
AD_MARKER = '{"allowContactByForm":'

CATEGORY = {
    ("venta", "departamento"): "bienes-raices-venta-de-propiedades-apartamentos",
    ("venta", "casa"): "bienes-raices-venta-de-propiedades-casas",
    ("venta", "oficina"): "bienes-raices-venta-de-propiedades-oficinas",
    ("arriendo", "departamento"): "bienes-raices-alquiler-apartamentos",
    ("arriendo", "casa"): "bienes-raices-alquiler-casas",
    ("arriendo", "oficina"): "bienes-raices-alquiler-alquiler-de-oficinas",
}


def _norm(s: str | None) -> str:
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z]+", " ", s).strip()


COMUNA_BY_NORM = {_norm(c.nombre): c for c in COMUNAS}


def rsc_payload(html: str) -> str:
    """Concatena los fragmentos RSC de Next.js en un único texto."""
    out = []
    for chunk in RSC_RE.findall(html):
        try:
            out.append(json.loads('"' + chunk + '"'))
        except ValueError:
            continue
    return "".join(out)


def iter_ads(payload: str) -> Iterator[dict[str, Any]]:
    """Extrae los objetos de aviso (JSON balanceado que empieza con AD_MARKER)."""
    dec = json.JSONDecoder()
    start = 0
    while True:
        i = payload.find(AD_MARKER, start)
        if i < 0:
            return
        try:
            obj, end = dec.raw_decode(payload, i)
        except ValueError:
            start = i + len(AD_MARKER)
            continue
        start = end
        if isinstance(obj, dict) and obj.get("id") and obj.get("vertical") == "realestate":
            yield obj


def _val(v: Any) -> Any:
    """Los valores ausentes vienen como "$undefined" o null."""
    if v in (None, "", "$undefined", "null"):
        return None
    return v


def _num(v: Any) -> float | None:
    v = _val(v)
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return float(v)
    return parse_number(str(v))


def _money(v: Any) -> float | None:
    """maintenanceCost / rent: {"amount": {"value": 120000}} o número."""
    v = _val(v)
    if isinstance(v, dict):
        return _num((v.get("amount") or {}).get("value"))
    return _num(v)


class YapoScraper(BaseScraper):
    source = "yapo"
    base = BASE
    page_size = PAGE_SIZE
    details_optional = True   # el listado ya trae coordenadas
    supports_projects = False
    # La ficha trae el mismo objeto que el listado: si un aviso no trae coordenadas en el
    # listado tampoco las trae en la ficha, así que no se descarga (ahorra ~2 s por aviso)
    has_details = False

    @staticmethod
    def search_url(operation: str, ptype: str, comuna_slug: str, page: int = 1) -> str | None:
        cat = CATEGORY.get((operation, ptype))
        if not cat:
            return None
        # ".N" es la forma canónica de paginar; "?page=N" redirige y gasta otra petición
        return f"{BASE}/{cat}{f'.{page}' if page > 1 else ''}/region-metropolitana-{comuna_slug}"

    def _leer(self, html: str, operation: str, ptype: str, comuna_nombre: str | None, now: datetime
              ) -> tuple[list[Listing], int | None, int | None]:
        """Avisos de una página, total de avisos y total de páginas que informa el portal."""
        payload = rsc_payload(html)
        m = PAGINATION_RE.search(payload)
        avisos = (self._parse(ad, operation, ptype, comuna_nombre, now) for ad in iter_ads(payload))
        return ([a for a in avisos if a is not None], int(m.group(1)) if m else None, int(m.group(4)) if m else None)

    def pagina(self, operation: str, ptype: str, comuna_slug: str, page: int, corte: str = ""
               ) -> tuple[str, list[Listing], int | None]:
        url = self.search_url(operation, ptype, comuna_slug, page + 1)
        if not url:
            return "error", [], None
        p = self.http.fetch(url)
        if p.status != "ok":
            return p.status, [], None
        comuna = COMUNAS_BY_SLUG.get(comuna_slug)
        avisos, total, _ = self._leer(p.text, operation, ptype, comuna.nombre if comuna else None,
                                      datetime.now(timezone.utc))
        return "ok", avisos, total

    def search(self, operation: str, ptype: str, comuna_slug: str, max_pages: int,
               on_page: Any = None, segment: str = "todas") -> Iterator[Listing]:
        if segment == "proyectos":
            return  # Yapo publica proyectos en otra sección con otra estructura
        comuna = COMUNAS_BY_SLUG.get(comuna_slug)
        seen: set[str] = set()
        now = datetime.now(timezone.utc)
        # 20 avisos por página (vs 48 de Portal Inmobiliario): se piden el doble de páginas
        pages = max(1, max_pages * 2)
        for page in range(1, pages + 1):
            url = self.search_url(operation, ptype, comuna_slug, page)
            if not url:
                return
            html = self.http.get(url)
            if not html:
                break
            avisos, total, total_pages = self._leer(html, operation, ptype, comuna.nombre if comuna else None, now)
            new = 0
            for lst in avisos:
                if lst.ext_id in seen:
                    continue
                seen.add(lst.ext_id)
                new += 1
                yield lst
            if on_page and on_page(url=url, page=page - 1, new=new, total=total) is False:
                break
            if new == 0 or (total_pages is not None and page >= total_pages):
                break

    def _parse(self, ad: dict[str, Any], operation: str, ptype: str,
               comuna_nombre: str | None, now: datetime) -> Listing | None:
        if ad.get("active") is False:
            return None
        # comuna del aviso: los destacados de otras comunas se cuelan en los listados
        region = _val(ad.get("regionName"))
        ad_comuna = COMUNA_BY_NORM.get(_norm(region)) if region else None
        if ad_comuna is None:
            loc = (ad.get("location") or {}).get("locality") or ""
            ad_comuna = COMUNA_BY_NORM.get(_norm(loc.split(",")[-1]))
        if comuna_nombre and ad_comuna is not None and ad_comuna.nombre != comuna_nombre:
            return None
        if comuna_nombre is None and ad_comuna is None:
            return None

        price = _num(ad.get("price_value"))
        if price is None:
            price = _num(((ad.get("price") or {}).get("amount") or {}).get("value"))
        if not price or price <= 0:
            return None
        sym = (_val(ad.get("price_symbol")) or
               (((ad.get("price") or {}).get("currency") or {}).get("symbol")) or "").upper()
        currency = "UF" if sym in ("UF", "CLF") else "CLP"

        link = _val(ad.get("link")) or ""
        lst = Listing(
            source=self.source, ext_id=str(ad["id"]), operation=operation, ptype=ptype,
            url=BASE + link if link.startswith("/") else (link or None),
            title=(_val(ad.get("title")) or "").strip() or None,
            comuna=ad_comuna.nombre if ad_comuna else comuna_nombre,
            price_value=float(price), price_currency=currency,
            image=_val(ad.get("principalImage")),
            seller=_val(((ad.get("user") or {}).get("contact") or {}).get("company"))
            or _val(ad.get("advertiserType")),
        )
        if isinstance(lst.seller, dict):
            lst.seller = lst.seller.get("name") or None

        loc = ad.get("location") or {}
        lat, lng = _num(loc.get("lat")), _num(loc.get("lon"))
        if lat is not None and lng is not None and -34.2 < lat < -32.9 and -71.2 < lng < -70.2:
            lst.lat, lst.lng = lat, lng
        addr = _val(ad.get("exactAddress")) or _val(loc.get("address"))
        if addr:
            lst.address = str(addr).split(",")[0].strip() or None

        lst.area_util = _num(ad.get("square"))
        lot = _num(ad.get("lotSize"))
        if lot and (lst.area_util is None or lot >= lst.area_util):
            lst.area_total = lot
        lst.dorms = _num(ad.get("rooms"))
        lst.baths = _num(ad.get("bathrooms"))
        lst.parking = _num(ad.get("parking"))
        lst.floor = _num(ad.get("floor"))
        year = _num(ad.get("age"))
        if year and 1900 < year <= now.year + 3:
            lst.age_years = float(max(0, now.year - int(year)))
        elif year is not None and 0 <= year < 120:
            lst.age_years = float(year)
        gc = _money(ad.get("maintenanceCost"))
        if gc and 10_000 <= gc <= 3_000_000:
            lst.gastos_comunes_clp = gc

        created = _val(ad.get("dateCreated"))
        if isinstance(created, str):
            created = created.lstrip("$D")
            lst.published_est = created[:10]
            try:
                days = (now - datetime.fromisoformat(created.replace("Z", "+00:00"))).days
                lst.published_text = f"Publicado hace {max(days, 0)} días"
            except ValueError:
                pass

        lst.is_project = bool(_val(ad.get("projectStatus")))
        if lst.is_project and lst.age_years is None:
            lst.age_years = 0.0

        ficha: dict[str, Any] = {}
        if ad.get("swimmingPool") is True:
            ficha["Piscina"] = "Sí"
        if _val(ad.get("balcon")):
            ficha["Terraza"] = "Sí"
        if ad.get("furnished") is True:
            ficha["Amoblado"] = "Sí"
        if ad.get("petFriendly") is True:
            ficha["Admite mascotas"] = "Sí"
        desc = _val(ad.get("description"))
        if isinstance(desc, str) and not desc.startswith("$"):
            fields, f2 = parse_description(desc, now)
            for k, v in fields.items():
                if getattr(lst, k, None) is None:
                    setattr(lst, k, v)
            ficha.update(f2)
        if lst.area_util is None:
            lst.area_util = parse_area(lst.title, desc if isinstance(desc, str) else None)
            if lst.area_util is not None:
                lst.extra["area_desde_texto"] = True
        if ficha:
            lst.extra["ficha"] = ficha
        lst.extra["coords_listado"] = lst.lat is not None
        return lst

    # ------------------------------------------------------------ detalle
    @staticmethod
    def _own_ad(html: str, listing: dict[str, Any]) -> dict[str, Any] | None:
        return next((a for a in iter_ads(rsc_payload(html)) if str(a["id"]) == listing["ext_id"]), None)

    def page_state(self, html: str, listing: dict[str, Any]) -> str:
        ad = self._own_ad(html, listing)
        if ad is None:
            return "unknown"
        return "gone" if ad.get("active") is False else "alive"

    def parse_detail(self, html: str, listing: dict[str, Any]) -> dict[str, Any] | None:
        now = datetime.now(timezone.utc)
        out: dict[str, Any] = {"detail_fetched_at": now.replace(microsecond=0).isoformat()}
        for ad in iter_ads(rsc_payload(html)):
            if str(ad.get("id")) != listing.get("ext_id"):
                continue
            lst = self._parse(ad, listing["operation"], listing["ptype"], listing.get("comuna"), now)
            if lst:
                for k in ("lat", "lng", "area_util", "dorms", "baths", "parking", "age_years",
                          "gastos_comunes_clp", "floor", "address"):
                    v = getattr(lst, k)
                    if v is not None:
                        out[k] = v
            break
        return out
