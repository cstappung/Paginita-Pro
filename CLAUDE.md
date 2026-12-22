# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**Paginita Pro** (called «Laboratorio» until October 2026) — a static site
(published to GitHub Pages) that hosts a small suite of browser-only tools.
The brand lives in `marca/`: the logo (`paginita-pro.png` is the master,
`-128` the header copy), the favicons every main page links, and the
Halloween version (`paginita-pro-halloween.svg` + its favicons), which
juegos.html swaps in with its Halloween mode. There is **no application backend**: everything
runs client-side, and persistence for the collaborative tools lives in Firebase.
`index.html` redirects to `Inicio.dc.html`, the landing menu.

- **CSV·Scope** (`CSV Oscilloscope.dc.html` + `scope-engine.js`) — offline oscilloscope for CSV captures.
- **FiltroLab** (`Filtros.dc.html` + `filtros-engine.js`) — analog filter designer.
- **AjusteLab** (`Ajustes.dc.html` + `ajuste-engine.js`) — curve fitting with uncertainties.
- **ColabTeX** (`colabtex.html` + `colabtex-app.js`, source in `colabtex/src/`) — Overleaf-style collaborative LaTeX editor, with GitHub pull/push (`colabtex/src/github/`).
- **ColabDraw** (`colabdraw.html` + `colabdraw-app.js`, source in `colabtex/src/draw/`) — Inkscape-style collaborative SVG editor.
- **Informes** (`informes.html` + `informes-app.js`) — the shared bug tracker.
- **Viajes** (`viajes.html` + `viajes-app.js`, source in `colabtex/src/viajes/`) — Splitwise-style trip expense splitting: currencies, invite links, simplified debts.
- **Radar Inmobiliario** (`radar.html` + `radar-app.js`, source in `colabtex/src/radar/`, Python engine in `radar/motor/`) — investment map of Santiago listings; data in Firebase Storage, refreshed in the background by `.github/workflows/radar-datos.yml`.
- **Juegos** (`juegos.html` + `juegos-app.js`, source in `colabtex/src/juegos/`, iframe games in `juegos/`) — multiplayer room games, the Solo Club (single-player games with rankings), coins, logros, profiles, the Casino, PRODROP, Mascotas (3D pets, source in `colabtex/src/mascotas/`) and PRO HERO (`juegos/hero/`, Clone Hero–style, songs in Firebase Storage) and Pro Kingdoms (`juegos/prokingdoms/`).

ColabTeX, ColabDraw, FiltroLab, AjusteLab, Juegos, Informes, Viajes and Radar are authored in
**Spanish** — UI text, comments and identifiers alike. **CSV·Scope is the
exception: it is in English**, and its own comments follow. Match whichever app
you are editing rather than the repo as a whole.

## Docs map — read the right doc before working

This root file is deliberately short: it is loaded in every conversation. The
detailed notes (decisions, traps, "do not break this") live next to the code,
**one doc per app and per game**. Before editing an area, **Read its doc(s)
with the Read tool** — do it as soon as the request names the app or game
(«el tetris», «arregla Metro Rush», «las monedas»…), without waiting to be told
which file. A `CLAUDE.md` inside a subfolder is also loaded automatically when
you read a file in that folder, but read it up front anyway: you need it
before the first edit. Read only the docs the task needs.

| Area / what the user may call it | Read |
|---|---|
| CSV·Scope, osciloscopio | `docs/claude/csv-scope.md` |
| FiltroLab, filtros | `docs/claude/filtrolab.md` |
| AjusteLab, ajustes, regresión | `docs/claude/ajustelab.md` |
| ColabTeX, editor LaTeX, compilar, PDF, BusyTeX, fuentes | `docs/claude/colabtex.md` |
| ColabTeX ⇄ GitHub: repo, pull, push, commit, ramas, conflictos de mezcla | `docs/claude/colabtex-github.md` (+ `docs/claude/colabtex.md`) |
| ColabDraw, dibujo, figuras, SVG | `colabtex/src/draw/CLAUDE.md` |
| Informes, reportes, errores, ⚑ | `docs/claude/informes.md` |
| Viajes, dividir gastos, Splitwise, saldos, monedas, tipo de cambio | `docs/claude/viajes.md` |
| Radar Inmobiliario, propiedades, avisos, portales, rentabilidad, mapa de calor | `docs/claude/radar.md` |
| Firebase rules, Storage, security, deploy, any new RTDB node | `docs/claude/firebase.md` |
| Idiomas, traducción, i18n | `docs/claude/i18n.md` |
| **Any Juegos work** (rooms, a new game, a game screen) | `colabtex/src/juegos/CLAUDE.md` (always), plus the game's doc below |
| Salón / lobby, portada, fichas, invitado, rieles, chat general, novedades, «Tus juegos» (favoritos ⭐, recientes), modo Halloween, modo Navidad | `docs/claude/juegos/salon.md` |
| Portadas y miniaturas de los juegos, imágenes del carrusel de novedades | `docs/claude/juegos/salon-portadas.md` |
| Perfiles, marcos, fondos, tienda, tienda de Halloween y de Navidad (edición limitada, regalos), clasificación/ranking, logros, monedas, recompensa diaria, referidos, códigos, color del nombre, cierre de la economía, archivo, descarga de la base | `docs/claude/juegos/perfiles-y-economia.md` |
| Música, canciones, reproductor ♪, YouTube, volumen, mandos/controles | `juegos/audio/CLAUDE.md` |
| Solo Club in general, antitrampas, castigo, modo celular | `juegos/club/CLAUDE.md` |
| Crear un juego nuevo, agregar un juego | `docs/claude/juegos/crear-un-juego.md` |
| Panel de administración | `docs/claude/juegos/admin.md` |
| PRODROP, sobres, cartas coleccionables, mercado, fútbol, plantilla, desafíos de plantilla (retos semanales, álbum de clubes) | `juegos/prodrop/CLAUDE.md` |
| Mascotas, crianza, mascota del perfil, regalos, comida, poción, Pueblo (plaza, vecinos, visitas, cariños) | `juegos/mascotas/CLAUDE.md` |
| Tu año en Paginita, resumen anual, Wrapped, rewind, `#anio` | `docs/claude/juegos/tu-anio.md` |
| Lienzo (r/place, píxeles, pintar entre todos, 5 por minuto) | `docs/claude/juegos/lienzo.md` |
| Mercado (comprar, vender, intercambiar cartas y mascotas), visor 3D | `docs/claude/juegos/mercado.md` |
| Cacerías de récords, «Fichado», fichar, mercenarios, poner precio a un récord, recompensas por superar un n.º 1 | `docs/claude/juegos/cazas.md` |
| Casino, apuestas, el avión, el pingüino(ito), ruleta, blackjack, póker, plinko | `docs/claude/juegos/casino.md` |
| Pro Kingdoms (reinos, isométrico; skins/aspectos del Pase del Reino, la Mina Profunda, el Taller del Hachero, la Posada de los Viajeros, el Árbol del Reino, la vuelta de cámara al regresar, el mar: islas, carta náutica, buceo, rutas), sus reportes de errores y sugerencias (🐞), beta testers, juegos en beta, servidor del mundo compartido | `juegos/prokingdoms/CLAUDE.md` |

Room games (read `colabtex/src/juegos/CLAUDE.md` too):

| Game | Read |
|---|---|
| Escondite | `docs/claude/juegos/escondite.md` |
| Cartas (tres elementos, Card-Jitsu) | `docs/claude/juegos/cartas.md` |
| Cuadritos | `docs/claude/juegos/cuadritos.md` |
| Reversi | `docs/claude/juegos/reversi.md` |
| Órbita | `docs/claude/juegos/orbita.md` |
| Chain Reaction (cadena) | `docs/claude/juegos/cadena.md` |
| Flip 7 | `docs/claude/juegos/flip7.md` |
| Cacho | `docs/claude/juegos/cacho.md` |
| UNO | `docs/claude/juegos/uno.md` |
| Catan | `docs/claude/juegos/catan.md` |
| Presidente | `docs/claude/juegos/presidente.md` |
| Spicy | `docs/claude/juegos/spicy.md` |
| Ajedrez | `docs/claude/juegos/ajedrez.md` |
| Pool 8 (billar, 1 contra 1 y 2 contra 2, física, línea guía) | `docs/claude/juegos/pool.md` |
| El Topo (estilo Among Us, impostor, tareas, mapa, tiempo real, sabotajes, topo) | `docs/claude/juegos/topo.md` (+ `topo-rediseno.md`, the module map) |
| Tetris (room and Tetris Club, Batalla ELO, ex VS Bots, furia, pantalla completa, acomodar pantalla) | `juegos/club/tetris/CLAUDE.md` |
| Circuit Breakers (worms) | `juegos/worms/CLAUDE.md` |
| Yemas (shooter, zombis, voz) | `juegos/yemas/CLAUDE.md` |
| Clue | `juegos/clue/CLAUDE.md` |
| Pro BoxHead (boxhead, zombis, diablos) | `juegos/boxhead/CLAUDE.md` |
| HaxBall | `juegos/haxball/CLAUDE.md` |
| Budokai Tenkaichi 3 (BT3, PS2 port, ISO, online rooms) | `juegos/bt3/CLAUDE.md` |
| Mario Kart Wii (MKW, Retro Rewind, WiiCompiled port, online rooms, VR) | `juegos/mkw/CLAUDE.md` (the port) and `juegos/mkw/docs/en-linea.md` + the header of `colabtex/src/juegos/mkw.js` (the room) |
| Pokémon (rooms, team editor) | `colabtex/src/juegos/pokemon/CLAUDE.md` |
| Tulones en línea (room) | `juegos/club/tulones/CLAUDE.md` |
| Memazo (memes, plantillas, estilo Make It Meme) | `docs/claude/juegos/memazo.md` |
| Basta (Bachillerato, Stop, Tutti Frutti; temas, hot topics, chat de voz) | `docs/claude/juegos/basta.md` |
| Dibuja Pro (id `garabato`, ex Teléfono Garabato: dibujar y adivinar, en vivo, cuadernos) | `docs/claude/juegos/garabato.md` |
| Type Race (mecanografía, ppm, copa, puestos, turbos, Viaje por Chile) | `juegos/typerace/CLAUDE.md` |
| PRO HERO (guitarra, canciones, estrellas, modo batalla; club card and online room) | `juegos/hero/CLAUDE.md` |
| Batalla de Rock (fondo 3D de PRO HERO, tu rockero, cajas de rock) | `juegos/hero/js/rock/CLAUDE.md` |

Solo Club games (read `juegos/club/CLAUDE.md` too):

| Game | Read |
|---|---|
| sortEm | `juegos/club/sortem/CLAUDE.md` |
| BBTAN | `juegos/club/bbtan/CLAUDE.md` |
| Sopa de letras | `juegos/club/sopa/CLAUDE.md` |
| Electrodle | `juegos/club/electro/CLAUDE.md` |
| Integrodle (integral diaria, cálculo, primitivas) | `juegos/club/integral/CLAUDE.md` |
| Sudoku Arcade | `juegos/club/sudoku/CLAUDE.md` |
| FANAL | `juegos/club/fanal/CLAUDE.md` |
| ALETEO | `juegos/club/aleteo/CLAUDE.md` |
| 2048 (dosmil) | `juegos/club/dosmil/CLAUDE.md` |
| Trigon | `juegos/club/trigon/CLAUDE.md` |
| PRO TILES (piano tiles, canciones, mezcla) | `juegos/club/protiles/CLAUDE.md` |
| Atasco | `juegos/club/atasco/CLAUDE.md` |
| Metro Rush | `juegos/club/metrorush/CLAUDE.md` |
| Mina Club (buscaminas) | `juegos/club/minas/CLAUDE.md` |
| Frontera Batalla | `docs/claude/juegos/frontera.md` |
| Tulones (hot-seat) | `juegos/club/tulones/CLAUDE.md` |
| Pokelike (roguelike Pokémon, en construcción) | `juegos/club/pokelike/CLAUDE.md` |
| PRO DEFENDER (tower defense, reinos, rondas, monedas por ronda, segunda, tercera y cuarta era, pactos, eventos, eventos de titanes, poder del reino, héroes a elección, mundos vivos) | `juegos/club/prodefender/CLAUDE.md` |
| PRO PACMAN (pacman, laberinto, fantasmas, racha, turbo, pulso) | `juegos/club/propac/CLAUDE.md` |
<<<<<<< HEAD
| Snake Club 3D (id `snaketd`: saltos, islas, Locura) | `juegos/club/snaketd/CLAUDE.md` |
=======
| FILO (espada y carreras, Nimbo, estilo Ghostrunner; en construcción) | `juegos/club/filo/CLAUDE.md` |
>>>>>>> 0eeb3e11cdc0af6c9af54413092f7a19fa3913df
| Ajedrez Club (ajedrez solo, contra bots, 4 dificultades, puzles de mate, estrellas) | `juegos/club/ajedrez/CLAUDE.md` |

Snake and Gato have no doc yet; read their code.

**Creating a new game?** Read `docs/claude/juegos/crear-un-juego.md` first:
the checklist of every file and list a new room or Solo Club game must be
added to. Then the docs it names.

### Keeping the docs small

- New notes go in the doc of the area they describe, **never in this root
  file** unless they apply to the whole site. A new game gets its own doc: a
  `CLAUDE.md` in its own folder (`juegos/club/<x>/`, `juegos/<x>/`) or, for a
  room game that lives only in `colabtex/src/juegos/<x>.js`,
  `docs/claude/juegos/<x>.md`. Then add a row to the tables above.
- Do **not** pull docs in with `@path` imports: those load in every
  conversation, which is exactly what this split avoids.
- Write rules and traps in a few lines ("X must Y, because Z broke"). Long
  stories of how a bug was found belong in the commit message or a code
  comment.
- **Docs have a size budget**, because every chat pays for what it loads: a
  folder `CLAUDE.md` loads by itself whenever a file of that folder is read.
  Budgets: this file 18 KB, a folder `CLAUDE.md` 20 KB, a `docs/claude/` doc
  25 KB. `npm run build` warns when one is over (`npm run docs:tamano` alone).
  Over budget, **move** (never delete) whole sections to the companion file
  next to it — `CLAUDE-DETALLE.md` beside a `CLAUDE.md`, `<doc>-detalle.md`
  beside a `docs/claude/` doc — and keep its title in the doc's «More detail»
  list. Companion files have no budget, are never auto-loaded and are never
  Read whole: `grep -n` the topic, then Read that part with `offset`/`limit`.
- **A delivery is not a section.** Notes titled by version or by request
  («Phase 3.2», «`pk-95`», «§236», «owner's tweaks, second round») go to the
  companion file; the main doc keeps only the rule it left, under its topic.

## Commands

`colabtex/` is the build workspace for **both** web apps — it is the only
web-side folder with `node_modules` (the other is `functions/`, the Cloud
Function behind Pro Kingdoms online, deployed on merge by
`funciones-firebase.yml`; see `juegos/prokingdoms/CLAUDE.md`), and duplicating it just for Firebase + Yjs would
cost ~200 MB. Run everything from there:

```
cd colabtex
npm install          # first time only
npm run build        # bundle both apps + pdf worker, then stamp versions
npm start            # static preview server at http://localhost:8123
```

- `npm run build` runs esbuild several times (IIFE bundles of `src/main.js` →
  `../colabtex-app.js`, `src/draw-main.js` → `../colabdraw-app.js`,
  `src/reports-main.js` → `../informes-app.js`, `src/juegos-main.js` →
  `../juegos-app.js`, `src/viajes-main.js` → `../viajes-app.js`, `src/draw/math-engine.js` →
  `../colabdraw-math.js` via `build:math`, the Mascotas game
  `src/mascotas/main.tsx` → `../juegos/mascotas/app.js` + `app.css` via
  `build:mascotas` (React + three.js, TSX), plus the
  pdf.js worker), then `scripts/stamp-version.js` rewrites the `?v=…` query on
  the `<script>` tag of **each** page (its `PAGES` table) so GitHub
  Pages/browsers don't serve a stale cached bundle. The three `.dc.html`
  instruments (`scope-engine.js`, `filtros-engine.js`, `ajuste-engine.js`)
  are in that table too even though they never go through esbuild, because
  the failure is the same and it was seen: the page arrived fresh with a new
  signal in its `<select>` while the browser kept the old engine from cache,
  which did not know the option and fell through to a sine. **After editing
  one of those engines without running the build, bump its `?v=` by hand.**
  The replacement is anchored to `src="…"`: in the `.dc` pages the engine's
  name appears earlier inside a CSS comment, and "first occurrence" stamped
  the comment. **After editing anything
  under `colabtex/src/`, you must `npm run build`** — the root `*-app.js` files
  are generated and not hand-edited.
- `colabdraw-math.js` is **not** in `PAGES` and no page has a `<script>` tag for
  it: it is loaded on demand by `draw/latex.js`, which appends the *page's* own
  `?v=…` (see the `latex.js` part of `colabtex/src/draw/CLAUDE-DETALLE.md`). It is a build artifact all the
  same and must be committed like the other bundles.
- Previewing goes **through the server**, never by opening the file: double-click
  `Iniciar ColabTeX.cmd` (it starts `server/static.js` and opens
  `http://localhost:8123/Inicio.dc.html`) or run `npm start` yourself. On
  `file://` the origin is `null`, so Google login is refused and the BusyTeX
  `vendor/` fetches are blocked — the site looks broken for reasons that have
  nothing to do with the code.
- **`npm test` is the npm stub and exits 1.** The games have
  `npm run test:juegos` (`node --test` over `colabtex/tests/*.test.cjs`; a
  new game's test must be added to that script), and the Firebase rules have
  the security-rules test below. ColabTeX/ColabDraw have `npm run test:colab`
  (Node) and `npm run test:colab-navegador` (browser + real engine; see
  `docs/claude/colabtex.md`). For the rest there is no suite. The pure
  modules (`reports.js`, `draw/geom.js`, and the path/format arithmetic in
  `file-move.js` and `format.js`) are written to be exercisable from Node
  without a browser, so ad-hoc checks are cheap — there is just no runner.

### Security-rules test (Firebase emulator)

`colabtex/test-rules.mjs` checks every DB operation against the rules. Run it
after changing `firebase/database.rules.json`; it cannot be run directly (it
must be bundled first): steps in `docs/claude/firebase.md`.

## Site-wide rules (details in the linked docs)

- **Firebase rules publish themselves; never ask the owner to paste them.**
  Merging a change to `database.rules.json`, `storage.rules` or
  `firebase.json` into `main` runs `.github/workflows/reglas-firebase.yml`:
  `test-rules.mjs` in the emulators, a `--dry-run` on the real project, then
  `firebase deploy --only database,storage` with the secret
  `FIREBASE_SERVICE_ACCOUNT` (set, and verified working 2026-12-14). To
  republish without a change: Actions → «Publicar reglas de Firebase» → Run
  workflow on `main`. After a merge that touches rules, check that run is
  green instead of listing «publicar reglas» as a manual step; if it is red,
  the rules were NOT published. Cloud Functions publish the same way
  (`funciones-firebase.yml`); Storage CORS stays manual.
  Every new node is written assuming a stranger with a console. Full model and invariants: `docs/claude/firebase.md`.
- **i18n** (`i18n.js`, every page): anything that paints what a person wrote
  carries `translate="no"`; never compare against a UI string you wrote
  earlier (it may be translated by then); a new page needs the `i18n.js`
  `<script>`. Details: `docs/claude/i18n.md`.
- **Every game must offer a mute and a volume control** visible where it is
  played (room, Solo Club iframe, fullscreen). Details in
  `colabtex/src/juegos/CLAUDE.md`.

## The `.dc.html` format

`Inicio.dc.html` and `CSV Oscilloscope.dc.html` are "Design Component"
documents: an `<x-dc>` template (with `<helmet>` for head content and
attributes like `style-hover`, `data-screen-label`) rendered by `support.js` at
runtime via React. `support.js` is **generated** from an external `dc-runtime`
project ("do not edit" — rebuild there); treat it as a vendored runtime.
Plain `.html` files (`colabtex.html`, `index.html`) are ordinary pages.

`Inicio.dc.html` (the landing): Juegos is the big card on top; its
thumbnails are the lobby's covers, `juegos/portadas/3d/*.webp`. The game count is «más de 50» on purpose, so it does not go
stale. The i18n selector is moved to the header by CSS (`.i18n-flota`).

`ColabTeX.dc.html` at the root is **dead** — a landing page from the very first
ColabTeX commit, never touched since, linked from nowhere and absent from
`stamp-version.js`'s `PAGES`. The live editor is `colabtex.html`; edit that one.
