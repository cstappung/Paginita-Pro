"""Scraper de Portal Inmobiliario.

- Listados: lee el JSON embebido ("polycard") de las páginas de búsqueda
  /{operacion}/{tipo}/{comuna}-metropolitana[/_Desde_N] (permitidas por robots.txt).
  El portal muestra 42 páginas por búsqueda. Las que no caben se dividen por dormitorios y después por barrio
  (…/2-dormitorios/estadio-nacional-nunoa-santiago-metropolitana), con los nombres que traen los propios avisos.
- Detalle: lee coordenadas, superficies, antigüedad, gastos comunes y fecha de
  publicación desde la ficha /MLC-XXXX-..._JM.
"""
from __future__ import annotations

import json
import logging
import re
import unicodedata
from datetime import datetime, timedelta, timezone
from typing import Any, Iterator

from ..config import COMUNAS_BY_SLUG
from .base import BaseScraper, Listing, parse_number, parse_range_min

log = logging.getLogger(__name__)

BASE = "https://www.portalinmobiliario.com"
PAGE_SIZE = 48
SEGMENTS = {"usadas": "propiedades-usadas", "proyectos": "proyectos", "todas": ""}


def _slug(texto: str | None) -> str:
    """Como los escribe el portal: «Parque O'Higgins» → parque-ohiggins, «Franklin - Biobío» → franklin-biobio."""
    t = unicodedata.normalize("NFKD", (texto or "").lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", t.replace("'", "")).strip("-")


def _iter_json_objects(html: str, marker: str) -> Iterator[dict[str, Any]]:
    """Extrae objetos JSON balanceados que siguen a `marker` (p. ej. '"polycard":')."""
    start = 0
    while True:
        i = html.find(marker, start)
        if i < 0:
            return
        j = html.find("{", i + len(marker))
        if j < 0:
            return
        depth, in_str, esc = 0, False, False
        for k in range(j, len(html)):
            c = html[k]
            if in_str:
                if esc:
                    esc = False
                elif c == "\\":
                    esc = True
                elif c == '"':
                    in_str = False
                continue
            if c == '"':
                in_str = True
            elif c == "{":
                depth += 1
            elif c == "}":
                depth -= 1
                if depth == 0:
                    try:
                        yield json.loads(html[j:k + 1])
                    except ValueError:
                        pass
                    start = k + 1
                    break
        else:
            return


def _clean_seller(text: str | None) -> str | None:
    if not text:
        return None
    return re.sub(r"\{[^}]*\}", "", text).strip() or None


def _published_from_text(text: str, now: datetime) -> str | None:
    m = re.search(r"hace\s+(\d+|un|una)\s+(hora|día|dia|semana|mes|año|ano)", text, re.I)
    if not m:
        return None
    n = 1 if m.group(1).lower() in ("un", "una") else int(m.group(1))
    unit = m.group(2).lower()
    days = {"hora": 0, "día": 1, "dia": 1, "semana": 7, "mes": 30.4, "año": 365, "ano": 365}[unit] * n
    return (now - timedelta(days=days)).date().isoformat()


SPEC_MAP = {
    "Superficie total": "area_total",
    "Superficie útil": "area_util",
    "Superficie construida": "area_util",
    "Superficie de terraza": "area_terraza",
    "Dormitorios": "dorms",
    "Baños": "baths",
    "Estacionamientos": "parking",
    "Bodegas": "storage",
    "Número de piso de la unidad": "floor",
    "Orientación": "orientation",
}


class PortalInmobiliarioScraper(BaseScraper):
    source = "portalinmobiliario"
    base = BASE
    page_size = PAGE_SIZE
    max_paginas = 42
    cortes = ("sin-dormitorios", "1-dormitorio", "2-dormitorios", "3-dormitorios", "mas-de-4-dormitorios")
    # el portal no las reconoce: entregaba la búsqueda completa y se repetían 42 páginas por cada una
    cortes_viejos = ("4-dormitorios", "5-dormitorios")

    @staticmethod
    def search_url(operation: str, ptype: str, comuna_slug: str, page: int,
                   segment: str = "todas", corte: str = "") -> str:
        seg = SEGMENTS.get(segment, "")
        # una parte por barrio ya trae el lugar: "2-dormitorios/las-lilas-providencia-santiago-metropolitana"
        lugar = "" if "/" in corte else f"{comuna_slug}-metropolitana"
        url = f"{BASE}/{operation}/{ptype}/" + "/".join(x for x in (seg, corte, lugar) if x)
        if page > 0:
            url += f"/_Desde_{page * PAGE_SIZE + 1}"
        return url

    # ------------------------------------------------------------ listados
    def _leer(self, html: str, operation: str, ptype: str, comuna_nombre: str | None
              ) -> tuple[list[Listing], int | None]:
        """Los avisos de una página de búsqueda y el total que informa el portal."""
        m = re.search(r"([\d.]+)\s+resultados", html)
        cards = (self._parse_card(c, operation, ptype, comuna_nombre) for c in _iter_json_objects(html, '"polycard":'))
        # la página trae cada aviso tres veces (visto en vivo: 144 tarjetas, 48 avisos)
        return list({c.ext_id: c for c in cards if c is not None}.values()), int(m.group(1).replace(".", "")) if m else None

    def pagina(self, operation: str, ptype: str, comuna_slug: str, page: int, corte: str = ""
               ) -> tuple[str, list[Listing], int | None]:
        p = self.http.fetch(self.search_url(operation, ptype, comuna_slug, page, corte=corte))
        if p.status != "ok":
            return p.status, [], None
        comuna = COMUNAS_BY_SLUG.get(comuna_slug)
        nombre = comuna.nombre if comuna else None
        if "/" not in corte:
            return ("ok", *self._leer(p.text, operation, ptype, nombre))
        # si el barrio no existe el portal podría buscar esas palabras en todo el país: se comprueba la comuna
        # que dice cada aviso, y si la mayoría es de otra parte la división no sirve
        todos, total = self._leer(p.text, operation, ptype, None)
        avisos = [a for a in todos if not a.comuna or _slug(a.comuna) == comuna_slug]
        if len(avisos) * 2 < len(todos):
            return "gone", [], None
        for a in avisos:
            a.comuna = nombre
        return "ok", avisos, total

    def dividir(self, corte: str, comuna_slug: str, barrios: list[str]) -> tuple[str, ...]:
        if not corte:
            return self.cortes
        if "/" in corte:
            return ()
        nombres = dict.fromkeys(_slug(b) for b in barrios)
        return tuple(f"{corte}/{b}-{comuna_slug}-santiago-metropolitana" for b in nombres
                     if b not in ("", "chile", "santiago", comuna_slug) and not b[0].isdigit() and len(b) <= 60)

    def otra_forma(self, corte: str, comuna_slug: str) -> str | None:
        """Hay barrios escritos distinto: «Plaza Ñuñoa» es plaza-nunoa-santiago-metropolitana (no repite la comuna) y
        «Parque Almagro» es rm-metropolitana/santiago/parque-almagro."""
        dorms, _, lugar = corte.partition("/")
        fin = "-santiago-metropolitana"
        if not lugar.endswith(fin):
            return None
        lugar = lugar[:-len(fin)]
        barrio = lugar.removesuffix(f"-{comuna_slug}") if lugar.endswith(f"-{comuna_slug}") else lugar
        if barrio != lugar and barrio.endswith(f"-{comuna_slug}"):
            return f"{dorms}/{barrio}{fin}"
        return f"{dorms}/rm-metropolitana/{comuna_slug}/{barrio}"

    def search(self, operation: str, ptype: str, comuna_slug: str, max_pages: int,
               on_page: Any = None, segment: str = "todas") -> Iterator[Listing]:
        seen: set[str] = set()
        comuna = COMUNAS_BY_SLUG.get(comuna_slug)
        for page in range(max_pages):
            url = self.search_url(operation, ptype, comuna_slug, page, segment)
            html = self.http.get(url)
            if not html:
                break
            avisos, total = self._leer(html, operation, ptype, comuna.nombre if comuna else None)
            new = 0
            for lst in avisos:
                if lst.ext_id in seen:
                    continue
                if segment == "proyectos":
                    lst.is_project = True
                seen.add(lst.ext_id)
                new += 1
                yield lst
            if on_page and on_page(url=url, page=page, new=new, total=total) is False:
                break
            if new == 0 or (total is not None and (page + 1) * PAGE_SIZE >= total):
                break

    def _parse_card(self, card: dict[str, Any], operation: str, ptype: str,
                    comuna_nombre: str | None) -> Listing | None:
        md = card.get("metadata") or {}
        ext_id = md.get("id")
        if not ext_id or not ext_id.startswith("MLC"):
            return None
        domain = md.get("domain_id") or ""
        comps = {c.get("id"): c.get(c.get("type"), {}) for c in card.get("components", [])}

        price = (comps.get("price") or {}).get("current_price") or {}
        value = price.get("value")
        if value is None:
            return None
        currency = {"CLF": "UF", "CLP": "CLP"}.get(price.get("currency"), price.get("currency"))
        desde = ((comps.get("price") or {}).get("prefix") or {}).get("text", "").lower() == "desde"

        lst = Listing(
            source=self.source, ext_id=ext_id, operation=operation, ptype=ptype,
            price_value=float(value), price_currency=currency,
            is_project="DEVELOPMENT" in domain or "project" in comps or desde,
            portal_discount_pct=(comps.get("price") or {}).get("discount_pct"),
        )

        # URL canónica de la ficha
        raw_url = md.get("url") or ""
        if "portalinmobiliario.com/MLC-" in raw_url:
            lst.url = "https://www." + raw_url.split("://")[-1].removeprefix("www.").split("#")[0]
        else:
            slug = ((card.get("pictures") or {}).get("sanitized_title") or "").strip()
            lst.url = f"{BASE}/MLC-{ext_id[3:]}{slug}-_JM"

        lst.title = (comps.get("title") or {}).get("text")
        lst.seller = _clean_seller((comps.get("seller") or {}).get("text"))
        pics = (card.get("pictures") or {}).get("pictures") or []
        if pics and pics[0].get("id"):
            lst.image = f"https://http2.mlstatic.com/D_NQ_NP_{pics[0]['id']}-O.webp"

        for txt in (comps.get("attributes_list") or {}).get("texts", []):
            t = txt.lower()
            val, _ = parse_range_min(t)
            if "dormitorio" in t:
                lst.dorms = val
            elif "baño" in t:
                lst.baths = val
            elif "m²" in t or "m2" in t:
                if "útil" in t or "construid" in t:
                    lst.area_util = val
                elif "total" in t:
                    lst.area_total = val
                else:
                    lst.area_util = lst.area_util or val

        loc = (comps.get("location") or {}).get("text")
        if loc:
            parts = [p.strip() for p in loc.split(",") if p.strip()]
            lst.address = parts[0] if parts else None
            if len(parts) >= 3:
                lst.barrio = parts[-2]
        lst.comuna = comuna_nombre or (loc.split(",")[-1].strip() if loc else None)
        if lst.is_project:
            lst.extra["proyecto"] = {
                "posesion": (comps.get("possession_date") or {}).get("text"),
                "unidades": (comps.get("available_units") or {}).get("text"),
            }
        return lst

    # ------------------------------------------------------------ detalle
    def page_state(self, html: str, listing: dict[str, Any]) -> str:
        m = re.search(r'"id":"item_status_message".{0,200}?"text":"([^"]+)"', html)
        if m and re.search(r"pausada|finalizada", m.group(1), re.I):
            return "gone"
        # la página de verificación de Mercado Libre también responde 200, pero no trae este estado
        return "alive" if '"status":"active"' in html else "unknown"

    def parse_detail(self, html: str, listing: dict[str, Any]) -> dict[str, Any] | None:
        now = datetime.now(timezone.utc)
        out: dict[str, Any] = {"detail_fetched_at": now.replace(microsecond=0).isoformat()}

        m = re.search(r'"latitude":"?(-?\d+\.\d+)"?,"longitude":"?(-?\d+\.\d+)"?', html)
        if m:
            lat, lng = float(m.group(1)), float(m.group(2))
            if -34.2 < lat < -32.9 and -71.2 < lng < -70.2:  # dentro de la RM
                out["lat"], out["lng"] = lat, lng

        specs: dict[str, str] = {}
        for sm in re.finditer(r'"id":"([^"]{2,60})","text":"([^"]{1,80})"', html):
            specs.setdefault(sm.group(1), sm.group(2))

        extra: dict[str, Any] = {}
        for k, v in specs.items():
            field = SPEC_MAP.get(k)
            if field == "orientation":
                out[field] = v
            elif field:
                num, _ = parse_range_min(v)
                if num is not None and not (field == "area_util" and out.get("area_util")):
                    out[field] = num
            elif k == "Antigüedad":
                if "estrenar" in v.lower():
                    out["age_years"] = 0.0
                else:
                    age = parse_number(v)
                    if age:  # "0 años" en usados suele ser dato no informado
                        out["age_years"] = age
            elif k == "Año de construcción":
                yr = parse_number(v)
                if yr and 1900 < yr <= now.year + 3:
                    out["age_years"] = max(0.0, now.year - yr)
            elif k == "Gastos comunes":
                num = parse_number(v)
                if num is not None:
                    if "UF" in v.upper():
                        extra["gastos_comunes_uf"] = num
                    else:
                        out["gastos_comunes_clp"] = num
            elif v in ("Sí", "No") or len(v) <= 40:
                extra[k] = v

        pm = re.search(r"Publicado hace[^\"<]{1,40}", html)
        if pm:
            out["published_text"] = pm.group(0)
            out["published_est"] = _published_from_text(pm.group(0), now)

        prev = listing.get("extra")
        if isinstance(prev, str):
            try:
                prev = json.loads(prev)
            except ValueError:
                prev = {}
        prev = dict(prev or {})
        # con el punto de la ficha, la ubicación deja de ser la estimada por ubicar.py
        tenia_estimada = "lat" in out and prev.pop("geo", None) is not None
        if extra or tenia_estimada:
            out["extra"] = {**prev, **({"ficha": extra} if extra else {})}
        return out
