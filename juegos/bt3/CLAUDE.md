# Budokai Tenkaichi 3 (`juegos/bt3/`)

The PS2 game compiled to WebAssembly, played from **each player's own ISO**. Read
`colabtex/src/juegos/CLAUDE.md` too (room games, mute/volume rule).

## Where it comes from

- Code: the decompilation port [z3xox/Tenkaichi3Decomp](https://github.com/z3xox/Tenkaichi3Decomp) (MIT), through
  the browser fork [stufno102/Tenkaichi3Decomp](https://github.com/stufno102/Tenkaichi3Decomp), pinned in
  `fuente/construir.sh` (`COMMIT`). Our changes to that fork are **one patch**, `fuente/parche.diff`; never edit the
  generated files here by hand.
- **Chrome or Edge: on a PC, or Chrome on Android.** Only the JSPI build is made; the fork's Asyncify build
  (Safari/iPhone, where every browser is Safari underneath) is not, and the page says so on a browser without JSPI.
  On Android (`body.coarse`) the fork's touch pad shows, and `pagina.py`/`pagina.js` adapt the site's parts:
  - the bar goes centred between the pad's columns while playing (`translate`, not `transform`, which the bar's
    hide animation owns), without the volume slider or an idle controller badge, and the ♪ label is short;
  - the floating language picker of `i18n.js` is hidden once the game runs (it sat on the stick);
  - without a mouse the bar never came back (it revives on mouse moves), so ☰ (top centre) shows it; the bar gets
    ⛶ (enter/leave fullscreen) and 🎮 (pad size 70–120 % and opacity: `--esc`/`--opa` on #pad, `bt3.pad.*`;
    the size is capped at 110 % in landscape and 120 % in portrait, past that buttons overlap — `choques.cjs`);
  - the fork caches where each touch button is (`Touch.rects`) and re-measured only on rotation, but the buttons
    also move when the height changes without rotating (fullscreen, Chrome's bar hiding): taps landed on the old
    places and «didn't react the first time» until the phone was turned and back. `Touch.down` now measures on every
    new finger (~18 rects). Bench test: `prueba54` (fails with the old page, passes now);
  - fullscreen is asked by itself only ONCE (first tap with the game running): asking on every tap made it
    impossible to leave;
  - «🔊 Activar el sonido» shows while the game's AudioContext is not running (a tap on a real button always
    unlocks it). Bench test: `prueba53`;
  - the fork blocks `touchmove` everywhere but `.card` (no page scroll or zoom while playing); the modes sit outside
    the card, so a finger could scroll down over the card and never back up over the modes. The exception now
    covers `#start` (removed when the game starts), `#vetos` and `#registro`. Bench test: `prueba51`;
  - the mode list is one column under 500 px, and `#start` centres with `safe center` (plain `center` cut off the
    top of a card taller than the screen, out of reach of the scroll).
  `@controles: tactil teclado` in `pagina.js` makes the lobby tag it for phones too. Bench test: `prueba50`
  (Pixel 7, both orientations). Speed on a real phone was never measured.
- **The fork's on-screen touch pad must not show on a PC.** The fork shows it on `pointer: coarse` or
  `maxTouchPoints > 1`, which a Windows PC with touch drivers or a touchscreen laptop reports even when played with
  a mouse: the pad covered the fight. `pagina.py` makes "touch" require that there is **no** fine pointer
  (`any-pointer: fine`), and ignores the stored `bt3.touch` there, because the fork stored `'1'` on its own at
  start. With a mouse only `?touch=1` shows it.
- `fuente/construir.sh <workdir>` clones the fork, applies the patch, builds with Emscripten 6.x, copies
  `bt3-jspi.{js,wasm}` here, generates
  `index.html` with `fuente/pagina.py` from the fork's `port/web/shell.html`, and runs `npm run build:bt3`
  (`colabtex/src/juegos/bt3-marco.js` + `malla.js` → `red.js`). Bump `VER` in `construir.sh` when the program
  changes: it is the `?v=` of the page's scripts and of the `.wasm` (`locateFile`). Bump it too after editing only `pagina.js` or
  `pagina.py` (their `?v=` is the same `VER`, so the browser kept the old `pagina.js`): then there is no need to
  compile, just rerun `pagina.py` on the patched fork's `shell.html`, the `BT3_VER` sed and `npm run build`.
- `pagina.js` (hand-written) is what the site adds to the page. `pagina.py` fails loudly if the fork's page changed
  where it patches: fix the patch there, never by editing `index.html`.

## No game data, ever (the legal line)

**Nothing from the disc may be committed or published.** The fork's own browser build bakes the game's data
tables into the `.wasm` (`gen_data_web.py`, built from the user's disc) and says never to publish it. Our patch
replaces that with `gen_data_skeleton.py`: the tables go in **blank** (the desktop release's `port/data/*.s`), and
`plat_mem.c` (`BT3_WEB_SKELETON`) fills ~210 KB from the player's ISO at start and checks the desktop release's
hash, so a wrong or modified ISO stops with "not the unmodified USA release". Traps found doing it:

- `port/data/index.txt` offsets are positions in the flat image that starts at PS2 address 0x100000, **not**
  addresses. Subtracting 0x100000 read every piece from the wrong place and every good disc failed the hash.
- The fill reads the disc, which suspends (JSPI), and that is only allowed inside `main`. It runs in
  `__wrap_Game_Main` (`-Wl,--wrap=Game_Main`), not in the `Port_MapMemory` constructor like on desktop
  ("trying to suspend without WebAssembly.promising").
- In wasm a symbol is data or a function, never both: names the tables point to that nothing defines yet are
  declared `void(void)` functions (link.py stubs them); `D_3BE71C` is a fixed address (`ABSOLUTE`).

Players pick the ISO; with File System Access (Chrome, Edge) its handle is kept in IndexedDB (`bt3-iso`) so the
next time is one click ("Usar …"). The file is read in place, never copied or uploaded.

## Friends only: the private disc and the hidden game

The owner wants BT3 **only for a list of friends** (who own the game), and without anyone choosing an ISO.

- **The list lives in the Worker** (the owner's variable plus the admins' list, below): the Worker's `AMIGOS` variable (Google emails, verified by Google in the token, or Firebase uids; comma-separated) in
  `fuente/disco/worker.js`, deployed by hand in the owner's Cloudflare dashboard (one file, no build). The
  Worker serves the ISO from an R2 bucket (`DISCO`) in 1 MiB pieces (`pieza/NNNNN.bin` + `indice.json`) only to
  a request carrying a **valid Firebase ID token** (RS256 checked against Google's JWKs, `aud`/`iss` =
  `mi-pagina-pro`, not expired) whose uid is on the list. `/soy` answers 200 to a friend, 403 otherwise.
  `/subir` is a page served by the Worker itself that uploads the ISO from the owner's browser with
  `CLAVE_SUBIDA`. Verified tokens are cached in memory: the free plan gives little CPU per request.
  `colabtex/tests/bt3-disco.test.cjs` pins the access rules with a local key pair and a fake bucket.
- **Requests are batched** (`/lote?p=a,b,…`, up to 8 pieces in one response, streamed one after another with a
  pull-based `ReadableStream` so the Worker holds one piece at a time). The free Workers plan counts requests
  (100k/day), not bytes: one piece per request made a first start ~272 requests. The page's queue (`Cola`) sends up
  to 8 pieces per call for prefetching and 4 for what the game is waiting on, and hands each piece over as soon as
  its bytes are in (`deLote`). Two traps found in the bench: dispatching on push sent every piece alone (now
  `pronto()`, a setTimeout 0), and «lo esencial» ran 4 workers awaiting one piece each (now batches of 64). Bench:
  `prueba57` («lo esencial» 41 → 8 requests, pieces byte-identical, last short piece, 401 and >8 refused). An old
  Worker answers 404 to `/lote`: `P.sinLote` and back to one by one. **The owner must redeploy `worker.js`** for it.
- `disco-privado.json` holds the Worker's address (empty = no private disc). The address is not a secret.
- **Hidden unless a friend** (`colabtex/src/juegos/bt3-amigos.js`): on every sign-in the lobby asks `/soy`; until
  it says yes, BT3 is filtered out of the catalogue, the solo list, the novedades banner (`filtraNovedades` in
  `juegos-main.js`), open rooms, games in progress, ranks and logros (`ocultos` in `logros-vista.js`: it used to
  re-add every game missing from `orden`, BT3 included), and never named elsewhere (`juegoOculto` in
  `juegos/ocultos.js`: the coins table, the shop's champion prize). A BT3 room opened by link shows only «Sala
  privada» — no players, no chat, no «Unirse» — and `entrar()` refuses it. `tests/bt3.test.cjs` pins these gates:
  a new view that lists games must go through `bt3Visible()` or `juegoOculto()`.
- **Two ways to add a friend, both in the Worker, nothing in Firebase.** The owner's `AMIGOS` variable (Cloudflare →
  Variables → save), and since November 2026 **the admins' list**: `/amigos` (GET, PUT/DELETE `{uid}`), driven from
  the admin panel's «Juegos privados» tab (`admin.js` `privadosHtml`, through `listaAmigosBt3`/`cambiaAmigoBt3` in
  `bt3-amigos.js`). Each friend is an R2 object `amigos/<uid>` in `DISCO` (one per friend, so two admins cannot
  overwrite each other; `customMetadata.por` = who added them). The Worker decides who is an admin by asking the
  site's database for `admins/<uid>` **with the caller's own token** (the rules let each account read only its own
  entry; only the boolean `true` counts), so there is no second admin list and no new secret. Both answers are
  remembered in memory (admin 60 s, friend 60 s, «not a friend» 20 s): removing someone can take a minute, and
  Firebase or R2 failing means «no». Admins cannot see or remove the owner's `AMIGOS` (emails never leave the
  Worker, only their count). A friend must reload the page (`/soy` is asked once per session). The page's admins
  (`admins/<uid>`) are still not friends by being admins: they add themselves. **The owner must redeploy
  `worker.js`**; an old Worker answers 404 and the tab says so. Pinned in `tests/bt3-disco.test.cjs`.
- Honest limit: the lobby query still downloads waiting BT3 rooms to every signed-in browser (hidden in the UI), and
  the rules let any signed-in user create one from the console. Only the disc is truly locked (the Worker). BT3 rooms are never announced on Discord; they are in
  `enCurso` (juego and names only) so friends can watch, and only friends are shown them. This hides the game; the page files are public like the whole site (they hold nothing of the
  game), and the disc itself is what the Worker protects.
- The frame gets the token from its parent (`bt3.js` answers `{tipo:"token"}` only to a same-origin iframe
  loading `/juegos/bt3/index.html`) and, if `indice.json` answers, starts on the private disc without the ISO
  picker (`discoPrivado` in `pagina.js`); otherwise it falls back to the remembered ISO, then to choosing one.

## More detail: `CLAUDE-DETALLE.md` (not auto-loaded)

These parts were moved to `CLAUDE-DETALLE.md` next to this file to keep the context small. Never Read it whole: `grep -n` a word from the list, then Read just that part with `offset`/`limit` (`grep -n "^#" CLAUDE-DETALLE.md` lists every section). New delivery notes and long explanations go there; this file keeps only what every edit needs.

- Online: Firebase only introduces, the fight is WebRTC
- One player: the modes
- Speed
- Random: a fresh seed, and 🎲
- Small touches (bench test `prueba56`)
- Battle music: «chinchonchin» from PRO HERO
- Page details
