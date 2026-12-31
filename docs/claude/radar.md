# Radar Inmobiliario — notes for Claude

`radar.html` + `radar-app.js`, entry `colabtex/src/radar-main.js`, source in
`colabtex/src/radar/`, styles in `radar/*.css`, the Python engine in
`radar/motor/`, the background job `.github/workflows/radar-datos.yml`.
Spanish. Investment screening of Gran Santiago listings (4 portals) on a
Leaflet map. Imported in December 2026 from the owner's standalone app
(FastAPI + SQLite + vanilla JS); its own docs are `radar/motor/README.md`
(methodology, sources, scrapers) — grep it, don't read it whole.

## How it is wired

- **The UI is the original app's frontend, almost untouched**
  (`radar/*.js` except the files below). It still calls `fetch("/api/…")`;
  `estatico.js` intercepts that: listings, fichas and map layers come from
  Storage, and everything per-account goes to `nube.js`. Keep that seam:
  editing the original modules to call Firebase directly makes future
  updates from the owner's app impossible to merge.
- Own files: `estatico.js` (the original export shim: vector base map from
  OSM + ficha/comparables computed in the browser), `nube.js` (favs, notes,
  alerts), `eventos.js` (pure: alert novelties, tested), `fb-radar.js`
  (RTDB + Storage, node shapes in its header), `actualizar.js` (replaces
  the original `datos.js`: status, «Pedir actualización»), `notas.js`
  («Mis propiedades»), `leaflet-global.js` (sets `window.L`; must be the
  first import because `estatico.js`/`map.js` use `L` at load).
- `main.js` exports `iniciar()`; `radar-main.js` calls it after login and
  once `radar/estado/version` exists (the gate `#rd-puerta` covers both).
- **Data lives in Storage, not in the repo** (the repo is public and the
  listings belong to the portals): `radar/datos/<version>/<name>.json`,
  uploaded gzip with `Content-Encoding: gzip` (~8 MB per visit instead of
  34). Cached in the browser's Cache API per version (`leerArchivo`).
  `radar/privado/estado.tar.gz` is the engine's state (SQLite with price
  history, entorno sources, base map); the seed is the
  original package: `radar/semilla/*.zip` (console) or
  `radar/semilla/<uid>/semilla.zip`, uploaded by an admin from the
  «Todavía no hay datos» gate (it then writes `radar/pedido`). Anyone signed
  in may write their own folder (Storage rules cannot read `admins/`), so
  `nube.semilla_valida` only accepts uids in `admins/`. A seed newer than
  the saved state wins (first run may have started from zero). Rules: only
  `radar/datos/**` is readable (signed in).
- **Alerts have no server**: `eventos.js` derives novelties from the data
  (`first_seen` after the alert's `desde` day → «nuevo»; a ≥1% drop in
  `fichas.historial` after that day → «rebaja»; favourites: drops after
  they were saved). Read state is `leidos/<clave>` + `leidoHasta`. The
  original «Antiguos que pasan a cumplir» was dropped (needs snapshots).
- RTDB keys of listing ids go through `clave()` (ids may contain `.`).
- **«Mi espacio»** (`mio.js`, first tab, default): Comprar/Arrendar cards,
  current search + save, saved searches with unread novelties, favourites
  grouped by `estado` (interesa/visitar/visitada/descartada, also chips in
  the ficha) with «bajó X% desde que la guardaste» (vs `precio`/`mon`
  stored when saved), «Vistas hace poco» (`recientes`, max 12). Filters
  follow the account (`filtros`, JSON, saved 1.5 s after the last change
  through `window.RADAR_FILTROS`; applied before `iniciar()`).
- **«Mis propiedades»** (`notas.js`, ☆ in the top bar and «Ver todas y
  comparar» in Mi espacio): card grid with photo, estado, nota, price
  change, sort, and «Comparar» checkboxes. **Comparar** (`comparar.js`):
  up to 6 (`MAX_COMPARAR`), list in localStorage `ri.comparar` (not the
  account), floating bar `#rd-cmp-barra`, modal `#modal-cmp` built in JS
  with green «best of the row»; the ficha has «⇄ Comparar» and, for a
  non-saved listing, «Compárala con tus propiedades guardadas». Changes
  broadcast the DOM event `rd-comparar`. `ESTADOS` lives in `estados.js`
  (no import cycle: mio ⇄ notas import each other).
- **Photos** are hotlinked from the portals (`img` is exported; only
  `seller`/`demo` are in `SKIP`), with `referrer` off and a house icon
  (`--rd-sin-foto`) under them when they fail. The cloud container blocks
  those hosts, so screenshots there always show the icon.

## Background update (`radar/motor/nube.py`)

Cron every 30 min (`7,37 * * * *`); step 1 is `nube.py --revisar` with only
`firebase-admin` installed, and the engine is installed only if it says
`toca`. It runs when someone requested (`radar/pedido.at` > last start) and
6 h passed, or once a day from 09:00 UTC; 2 h after a failure. «Run
workflow» forces it. A run: download state → `entorno.refresh()` →
`scheduler.run_now()` (the original daily payload: 4 portals, all comunas,
robots.txt, polite delays — never speed it up or make it per-visitor) →
`juntar_aportes()` → `ubicar.ubicar()` →
`exportar.build(solo_datos=True)` → upload new version → write
`radar/estado` (`fase`, `mensaje`, `avance`, `version`, `portales`,
`ultimas`) → upload state → delete old versions (keeps 2). Progress is
written every minute. `decidir()` is pure and tested
(`radar/motor/tests/test_nube.py`).

- **The daily payload avoids useless requests** (Dec 2026, measured: ChilePropiedades was 42 of
  48 min). Options of `run_scrape`, all off by default so the original app's manual runs keep
  their behaviour: `parar_en_conocidos` (stop paging once half a page was already in the base;
  lists of ≤ `LISTADO_CHICO` = 40 are read whole anyway), `quietas_dias=4` (searches with < 2
  `first_seen` in 14 days are skipped if checked < 4 days ago), `baja_por_ausencia` (only when the
  scraper sets `ultima_completa`: CP reached its total, TocToc's block holds the portal's total;
  2nd absence in a row → inactive, column `listings.ausencias`; > 50 % missing → touch nothing),
  `geo_aparte` (CP's `ficha_sin_portal`: Nominatim in its own thread `_ColaGeo`, deduped, joined
  before analysis), `verify` 400 → 100. A source whose `source_health` was `bloqueado` gets one
  try (`max_failed=1`, `http.reintentos[host]=1`). `on_page` returning `False` stops paging in
  every scraper. Every search is logged in `scrape_log` (pages, `por_pagina` new per page, `fin`:
  completa | conocidos | tope | falla | quieta; pruned at 90 days) and the GitHub log shows
  «página N → X avisos, Y nuevos»: use them to re-tune. Tests: `tests/test_diaria.py`.
- **TocToc beyond its 260 ads** (`nube.py` `leer_toctoc`, 200 pages per
  daily run, 2–4 s apart, a lap in about 5 days): its page carries one block
  of 260 and the rest comes from a reCAPTCHA API we never call. The filters
  in its link (`?dormitorios=2,x`) are applied in the browser: the server
  ignores them. What the server does honour is the **barrio in the path**
  (`…/{comuna}/{barrio}`; the list comes in the comuna page). So
  `turnos.leer("toctoc")` reads by barrio only the searches the daily saw
  with > 260 (`una_pagina`, `dividir`, `solo_mayores`). Barrios without a
  page (404) are dropped for good. Measured Dec 23: Providencia 92 %, San
  Miguel 75 %, Ñuñoa 67 %, Las Condes 59 %, Colina 54 %, Santiago 19 % (its
  big barrios have no page or exceed 260).
- Engine changes vs the original: `exportar.build(solo_datos=)`, and
  `server.py` mounts `web/` only if it exists (there is no `web/` here).
  `tests/test_exportar.py` lost the full-page test for the same reason.
- Python tests: `cd radar/motor && python -m unittest discover tests`
  (needs `requirements.txt`; they try mindicador.cl and fall back offline).
- Portal Inmobiliario (account-verification) and Yapo (Cloudflare 403)
  refuse **any** datacenter IP — GitHub and other clouds alike, tested
  2026-12-20 — but answer a home connection. `scrapers/base.py` never
  evades blocks or captchas, and no proxies/disguises: that was ruled out.
  `radar/estado/portales[x].ok === false` shows a ⚠ in the page.

## Ayudante de la casa (`radar/ayudante/`)

The owner's always-on Debian 11 VM at home reads those two portals and
feeds the Radar. `ayudante.py` (systemd service, Python 3.9 and SQLite
3.34: keep the engine compatible, e.g. `ON CONFLICT` needs its target)
runs at 02:00, 10:00 and 18:00 Chile (catch-up if the VM was off, retry
after 3 h; `toca()` is pure and tested), keeps its own SQLite, and uploads
a **full snapshot** of both portals' rows + price history to
`radar/aportes/<utc>.json.gz`. Yapo, once a day: `scheduler.payload()` plus
400 pages by turns. Portal Inmobiliario: **only** by turns + 60 fichas.

- **1,000 Portal Inmobiliario pages a day** (the owner's call, Dec 31; it was
  300), in three slots. `cuota()` is the only place that decides how many:
  never over the daily cap, retries and `ahora` included (pages are booked in
  `lecturas` before reading), zero for 44 h after a wall and 300 a day for
  the following week. Do not bypass it.
- **A failed upload never re-reads**: the snapshot stays in
  `pendiente.json.gz` and only the upload is retried. It is written row by
  row (100,000 ads in memory took ~900 MB); choosing the fichas still needs
  ~1 GB, so it is skipped when the VM is short of memory.

- **By turns (`app/turnos.py`)**: reads whole listings a few pages a day and
  resumes where it stopped (table `turnos`; ~2,000 pages = all of Portal
  Inmobiliario). Read to the end → `registrar_ausencias`. If the
  portal stops before its own total (empty or repeated page) the search
  gets `tope` and is split (`scraper.dividir`); a part that reports its
  parent's total did not filter and is dropped by itself, on any page.
- **Splits of Portal Inmobiliario** (42 pages per search, seen live Dec 22):
  by bedrooms — the 4+ part is `mas-de-4-dormitorios`; `4-` and
  `5-dormitorios` return the whole search and wasted 84 pages a night — and
  what still does not fit, by barrio:
  `2-dormitorios/estadio-nacional-nunoa-santiago-metropolitana`. Barrio
  names come from the ads already stored; the address pattern from pages
  indexed by search engines (`otra_forma` holds the two exceptions seen).
  An unknown barrio could become a nationwide text search, so `pagina`
  checks the comuna each ad states. A comuna search that does not fit is
  split after 5 pages instead of reading its 42. Confirmed live on Dec 26
  (Providencia: 3,159 → 1,129 with 2 bedrooms → 146 in Las Lilas; page 66
  does not exist). Each page embeds every ad three times: `_leer` dedupes.
  A part read whole also retires ads: in its previous lap, missing now and
  not seen elsewhere since = one absence (`turnos_antes`), two = inactive.
- **Never go back to one ficha per listing**: on Dec 2 it was 5,559 fichas
  and 42 listing pages that got the home IP flagged.
  `fichas_prometedoras()` only opens the best-scored ones.
- **Location without ficha (`app/ubicar.py`, runs in the cloud)**: twin ad
  in another portal → same street and number → OpenStreetMap (600 new
  queries per run) → street → barrio. Written as `extra.geo` with
  `por: "ubicar"`, retried every run, never downgraded, never used to
  locate others. `precision` calle/barrio = `aprox` (out of the price
  model; `ubic: "barrio"` changes the text). Measured hiding 5,000 known
  points: 30 % twin (88 % within 200 m), 11 % same address, 14 % street,
  36 % barrio (median 600 m), 9 % nothing.
- `extra` is **merged** when a listing is seen again
  (`db.conservar_extra`, also in `juntar_aporte`): overwriting it lost the
  ficha and turned approximate points into exact ones.

- **What the portals answered, without access to the VM**: `radar-ayudante
  probar` runs `turnos.sondear()` (≤ 6 pages: first, middle, last, two
  bedroom splits, a barrio; skipped while the portal rests) for the owner to paste,
  and every snapshot carries `informe` (`avance`, `topes`, last `sondeo`),
  which `nube.py` writes to the Actions log («Cómo le respondieron…»).
- It forces IPv4 (`RADAR_AYUDANTE_RED`, urllib3 `HAS_IPV6=False`) and waits
  90 s per page (`RADAR_ESPERA`, read by `scrapers/base.py`): on the VM,
  Python preferred IPv6 and Yapo timed out at 25 s while curl got a 200.
  IPv6 turned out not to exist there; Yapo answers from home in ~1 s.
- Portal Inmobiliario flagged the home IP (`captcha/wall/web-risk-verification`,
  also in the browser) after ~5,600 requests in 2 h on Dec 2. So the
  ayudante reads it gently: `RADAR_PAUSAS` (per-site 10–20 s in
  `scrapers/base.py`, Yapo 3–6 s), stops at the first wall and rests 44 h
  (`fuentes_de_hoy`). Never try to pass the wall.
- Its key is a GCP service account with only `storage.objectCreator`,
  conditioned to `radar/aportes/` (steps in `LEEME.txt`): it cannot read,
  overwrite or delete. Storage rules do not apply to it.
- `nube.py` `juntar_aportes()` runs after `scheduler.run_now()` and before
  the export: newest snapshot only (older ones and `prueba-*` are deleted),
  once (`meta.aporte_juntado`), every row through `aviso_valido()` (only
  those two sources, known columns, plain types, URLs on the portal's own
  domain). A row only overwrites with newer `last_seen`/`checked_at`; the
  oldest `first_seen` wins. Then `analysis.invalidate()` (it caches 20 s).
  A snapshot under 36 h old marks `portales[x]` `ok: true, casa: true`
  («Bien (vía ayudante)» in the page).
- The zip for the VM: `python radar/ayudante/armar_zip.py out.zip`
  (bundles `radar/motor/app`). Rebuild it after engine changes; the owner
  reinstalls with `sudo bash instalar.sh` (key and data are kept).
- With both portals complete the page carries ~4× the listings: tried with
  132,000, `datos/` was 19.5 MB gzip, 5 s to load and ~550 MB of memory.
- Tests: `radar/motor/tests/test_aportes.py`, `test_turnos.py`.

## «Enviar al Radar» (Portal Inmobiliario from a person's browser)

Since Dec 20 2026 the portal walls the home VM too, so admins send pages they are viewing themselves.
- `colabtex/src/radar/marcador.js`: the bookmarklet (`marcador` is turned into text by `toString()`, so
  it must stay self-contained, ES5-ish). It only reads the page already open: inline `<script>`s with
  `"polycard"`/`"latitude"`/`item_status_message` plus «N resultados» and «Publicado hace…». **Never make
  it navigate, page through results, fetch fichas or touch the portal's verification** — that would be
  the automated reading the portal refuses. Parsing lives in Python so a portal change needs no reinstall.
- Handshake by `postMessage` with origin checks on both sides: `radarHola` → `radarListo` (or
  `radarEspera` while signing in, `radarError` if not admin) → envío → `radarRecibido`.
- `envios.js` (receiver in `radar-main.js`, `resumirEnvio` pure/tested) gzips and uploads to Storage
  `radar/navegador/<uid>/<ms>.json.gz` (rule: own folder, that name, gzip, < 13 MB, nobody reads).
- The install section is in «Actualizar datos», admins only (`ponerAdmin`).
- `radar/motor/navegador.py` reads it with the engine's `_parse_card`/`parse_detail`: a search page
  upserts its cards (comuna from the URL or the card), a ficha only completes a listing already in the
  base (no price in it) or marks it inactive. Cards have no coordinates:
  `app/ubicar.py` places them like the ayudante's; map-view points are used if the page has them.
  `juntar_envios` never overwrites something seen later, and the files are deleted only after the new
  state is saved (a failed run must not lose them).
- `nube.py`: `envios_pendientes` (admins only) makes `decidir` return **`"envio"`** ≥20 min after the
  last run (GitHub really fires the cron every 3–10 h, measured Dec 20–21: do not promise minutes): no portal is read, only aportes + envíos, geocoding, export. The 6 h pause and the daily
  count from `radar/estado/lectura` (last run that read portals), not `inicio`; the page uses the same
  (`proximaPosible`, `pendiente`). `portales.portalinmobiliario.navegador` = last merged envío (ok for 3 days).
- Tests: `tests/test_navegador.py`, `test_nube.py` (envío cases), `radar.test.cjs` (bookmarklet run in a
  fake DOM, rules).

## Rules and tests

- RTDB: `radar/estado` read-only (service account writes), `radar/pedido`
  `{uid, at: now}` at most every 10 min, `radarUsuarios/<uid>` owner-only
  with validated `favs` (+ `estado`, `precio`, `mon`), `alertas`, `leidos`,
  `leidoHasta`, `recientes`, `filtros`. Covered in
  `test-rules.mjs` (section «Radar Inmobiliario»).
- `tests/radar.test.cjs` (in `test:juegos`): eventos, claves, cooldown and
  the wiring (page ids, build line, stamp, rules, workflow).
- Screenshots without Firebase: bundle `radar-main.js` with an esbuild
  plugin that swaps `firebase.js`, `fb-reports.js` and `fb-radar.js` for
  fakes, and serve `datos/*.json` from a local export
  (`run.py exportar --web` with `RADAR_DATA` pointing at the seed's `data/`).

## Must not regress

- Listings are the portals' content: the page is `noindex`, needs a
  session, never shows `seller` or contacts (`exportar.SKIP`,
  photos are linked, never copied to Storage,
  `no_contact`), and keeps the «estimaciones, no tasaciones» notes and the
  OSM attribution.
- What sellers wrote (titles, addresses) and the user's notes carry
  `translate="no"`.
- `support.js`-style global CSS: `radar/app.css` styles `body`, `.btn`…
  globally, which is why the Radar is its own page and never embedded.
