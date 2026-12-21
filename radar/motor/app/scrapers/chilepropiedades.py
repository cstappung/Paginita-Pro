"""Scraper de ChilePropiedades (chilepropiedades.cl).

- Listados: /propiedades/{venta|arriendo}/{tipo}/{comuna}/{página desde 0}, 10 avisos por
  página (HTML). Cada tarjeta trae precio (UF o CLP), dormitorios, baños, superficie,
  estacionamientos, fecha de publicación, corredora y la dirección (en la URL del aviso).
- El sitio pide Crawl-delay: 2 en robots.txt (lo aplica PoliteSession automáticamente).
- El sitio no publica coordenadas (el mapa está protegido por reCAPTCHA y no se usa):
  la ubicación se obtiene geocodificando la dirección con OpenStreetMap (ver app/geocode.py),
  solo cuando la dirección tiene número.
- Ficha opcional (--fichas-opcionales): año de construcción, gastos comunes, piso,
  superficie útil y dirección completa desde el JSON-LD.
"""
from __future__ import annotations

import html as htmllib
import json
import logging
import re
from datetime import datetime, timezone
from typing import Any, Iterator

from .. import geocode
from ..config import COMUNAS_BY_NAME, COMUNAS_BY_SLUG
from .base import BaseScraper, Listing, parse_number

log = logging.getLogger(__name__)

BASE = "https://chilepropiedades.cl"
PAGE_SIZE = 10
CARD_SPLIT = re.compile(r'<div id="publication_(\d+)"')
TAGS = re.compile(r"<[^>]+>")
SVG = re.compile(r"<svg.*?</svg>", re.S)


def _text(fragment: str) -> str:
    t = TAGS.sub(" ", SVG.sub(" ", fragment))
    return re.sub(r"\s+", " ", htmllib.unescape(t)).strip()


def _feature(text: str, *names: str) -> float | None:
    for n in names:
        m = re.search(rf"{n}\s*:\s*([\d.,]+)", text, re.I)
        if m:
            return parse_number(m.group(1))
    return None


def street_from_url(url: str) -> str | None:
    """/ver-publicacion/venta/providencia/departamento/willie-arthur-2257/42636158 → "Willie Arthur 2257"."""
    parts = url.strip("/").split("/")
    if len(parts) < 6:
        return None
    slug = parts[-2]
    words = [w for w in slug.split("-") if w]
    return " ".join(w if w.isdigit() else w.capitalize() for w in words) or None


class ChilePropiedadesScraper(BaseScraper):
    source = "chilepropiedades"
    details_optional = True     # la ficha solo agrega datos secundarios
    supports_projects = False
    ficha_sin_portal = True     # sin fichas opcionales, inspect() solo ubica la dirección en OpenStreetMap
    base = BASE

    @staticmethod
    def search_url(operation: str, ptype: str, comuna_slug: str, page: int) -> str:
        return f"{BASE}/propiedades/{operation}/{ptype}/{comuna_slug}/{page}"

    def search(self, operation: str, ptype: str, comuna_slug: str, max_pages: int,
               on_page: Any = None, segment: str = "todas") -> Iterator[Listing]:
        if segment == "proyectos":
            return
        comuna = COMUNAS_BY_SLUG.get(comuna_slug)
        seen: set[str] = set()
        self.ultima_completa = False
        # 10 avisos por página (vs 48 de Portal Inmobiliario): se piden más páginas
        pages = max(1, max_pages * 4)
        for page in range(pages):
            url = self.search_url(operation, ptype, comuna_slug, page)
            html = self.http.get(url)
            if not html:
                break
            m = re.search(r'data-search-traversal-total="(\d+)"', html)
            total = int(m.group(1)) if m else None
            # si la comuna no existe, el sitio redirige a otra búsqueda: se valida el encabezado
            parts = CARD_SPLIT.split(html)
            new = 0
            for i in range(1, len(parts) - 1, 2):
                lst = self._parse(parts[i], parts[i + 1], operation, ptype, comuna.nombre if comuna else None)
                if lst is None or lst.ext_id in seen:
                    continue
                seen.add(lst.ext_id)
                new += 1
                yield lst
            # entero: el portal ya no tiene más (llegamos a su total, o la página vino sin tarjetas)
            entero = len(parts) < 3 or (total is not None and (page + 1) * PAGE_SIZE >= total)
            if on_page and on_page(url=url, page=page, new=new, total=total) is False:
                break
            if entero:
                self.ultima_completa = True
                break
            if new == 0:
                break

    def _parse(self, ext_id: str, card: str, operation: str, ptype: str,
               comuna_nombre: str | None) -> Listing | None:
        card = card.split('<div id="search-traversal', 1)[0]
        m = re.search(r'data-search-traversal-url="([^"]+)"', card)
        path = htmllib.unescape(m.group(1)) if m else None
        # rutas: /ver-publicacion/venta/... o /ver-publicacion/arriendo-mensual/...
        if not path or not path.startswith(f"/ver-publicacion/{operation}") or "diario" in path:
            return None
        text = _text(card)
        # la comuna del aviso va en su URL: /ver-publicacion/<operación>/<comuna>/<tipo>/…
        wanted = COMUNAS_BY_NAME.get(comuna_nombre.lower()) if comuna_nombre else None
        if wanted and path.split("/")[3] != wanted.slug:
            return None

        # desde 10 millones de pesos el precio viene en notación científica: value="1.25E8"
        pm = re.search(r'value="([\d.]+(?:E\d+)?)"\s+valueUnit="(\d+)"', card)
        if not pm:
            return None
        value, unit = float(pm.group(1)), pm.group(2)
        currency = {"3": "UF", "1": "CLP"}.get(unit)
        if currency is None or value <= 0:   # USD u otra moneda: se omite
            return None

        title_m = re.search(r'data-search-traversal-title="([^"]*)"', card)
        lst = Listing(
            source=self.source, ext_id=ext_id, operation=operation, ptype=ptype,
            url=BASE + path, title=htmllib.unescape(title_m.group(1)).strip() if title_m else None,
            comuna=comuna_nombre, price_value=value, price_currency=currency,
        )
        lst.dorms = _feature(text, "Habitaciones", "Dormitorios")
        lst.baths = _feature(text, "Baños")
        lst.parking = _feature(text, "Estacionamientos")
        area = _feature(text, "Superficie Útil", "Superficie Construida")
        total = _feature(text, "Terreno", "Superficie Total", "Superficie")
        if ptype == "casa":
            lst.area_util, lst.area_total = area, total
        else:  # en departamentos la "superficie total" de la tarjeta suele ser la útil
            lst.area_util = area or total
        dm = re.search(r"(\d{2})/(\d{2})/(\d{4})", text)
        if dm:
            lst.published_est = f"{dm.group(3)}-{dm.group(2)}-{dm.group(1)}"
            try:
                days = (datetime.now(timezone.utc).date()
                        - datetime(int(dm.group(3)), int(dm.group(2)), int(dm.group(1))).date()).days
                lst.published_text = f"Publicado hace {max(days, 0)} días"
            except ValueError:
                pass
        sm = re.search(r'class="imagen-corredora-list-clp">\s*<img[^>]*title="([^"]+)"', card)
        if sm:
            lst.seller = htmllib.unescape(sm.group(1)).strip()
        im = re.search(r'<img[^>]*src="(/imagenes/publicacion/[^"]+)"', card)
        if im:
            lst.image = BASE + im.group(1)
        lst.address = street_from_url(path)
        return lst

    # ------------------------------------------------------------ ubicación y ficha
    def inspect(self, listing: dict[str, Any], verify: bool = False) -> tuple[str, dict[str, Any]]:
        state, detail = "partial", None
        now = datetime.now(timezone.utc)
        out: dict[str, Any] = {"detail_fetched_at": now.replace(microsecond=0).isoformat()}
        extra = listing.get("extra")
        if isinstance(extra, str):
            try:
                extra = json.loads(extra)
            except ValueError:
                extra = {}
        extra = dict(extra or {})
        street = listing.get("address")

        if self.fetch_optional or verify:
            state, detail = super().inspect(listing, verify)
            if state in ("gone", "unknown"):
                return state, {}
            d = detail
            if d:
                street = d.pop("_street", None) or street
                ficha = d.pop("_ficha", None)
                out.update(d)
                if ficha:
                    extra["ficha"] = {**(extra.get("ficha") or {}), **ficha}

        if listing.get("lat") is None and street and listing.get("comuna"):
            g = geocode.geocode(street, listing["comuna"], self.http.should_stop)
            if g:
                out["lat"], out["lng"] = g[0], g[1]
                extra["geo"] = {"fuente": "OpenStreetMap", "precision": g[2], "direccion": street}
        out["extra"] = extra
        return state, out

    def page_state(self, html: str, listing: dict[str, Any]) -> str:
        return "alive" if "RealEstateListing" in html and listing["ext_id"] in html else "unknown"

    def parse_detail(self, html: str, listing: dict[str, Any]) -> dict[str, Any] | None:
        now = datetime.now(timezone.utc)
        out: dict[str, Any] = {}
        for raw in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
            try:
                data = json.loads(raw)
            except ValueError:
                continue
            for node in data.get("@graph", [data]):
                about = node.get("about") if isinstance(node, dict) else None
                if not about:
                    continue
                addr = (about.get("address") or {}).get("streetAddress")
                if addr:
                    out["_street"] = addr
                ficha = {}
                for p in about.get("additionalProperty") or []:
                    name, val = (p.get("name") or "").lower(), str(p.get("value") or "")
                    num = parse_number(val)
                    if "útil" in name and num:
                        out["area_util"] = num
                    elif "total" in name and "superficie" in name and num:
                        out["area_total"] = num
                    elif "año" in name and num and 1900 < num <= now.year + 3:
                        out["age_years"] = float(max(0, now.year - int(num)))
                    elif "gastos" in name and num:
                        out["gastos_comunes_clp"] = num
                    elif "piso" in name and num:
                        out["floor"] = num
                    elif name and val:
                        ficha[p.get("name")] = val
                if ficha:
                    out["_ficha"] = ficha
        return out
