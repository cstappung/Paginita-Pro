from .base import BaseScraper, Listing, PoliteSession, SourceBlocked, StopRequested
from .portalinmobiliario import PortalInmobiliarioScraper
from .toctoc import TocTocScraper
from .yapo import YapoScraper
from .chilepropiedades import ChilePropiedadesScraper

SCRAPERS = {
    PortalInmobiliarioScraper.source: PortalInmobiliarioScraper,
    TocTocScraper.source: TocTocScraper,
    YapoScraper.source: YapoScraper,
    ChilePropiedadesScraper.source: ChilePropiedadesScraper,
}

SOURCE_LABELS = {
    "portalinmobiliario": "Portal Inmobiliario",
    "toctoc": "TocToc",
    "yapo": "Yapo",
    "chilepropiedades": "ChilePropiedades",
    "demo": "Demo",
}

__all__ = ["BaseScraper", "Listing", "PoliteSession", "SourceBlocked", "StopRequested", "SCRAPERS", "SOURCE_LABELS",
           "PortalInmobiliarioScraper", "TocTocScraper", "YapoScraper", "ChilePropiedadesScraper"]
