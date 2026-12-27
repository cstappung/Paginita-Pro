# Juegos — lobby (salón), guest mode, side rails — detail

Detail moved out of `docs/claude/juegos/salon.md` so it is only read on demand. Grep for the section you need and Read only that part.

- **The banner** (`novedadesHtml` + `enganchaBanner` in `juegos-main.js`,
  `.jg-ban` in juegos.html) shows one slide at a time and advances by
  itself every `BAN_MS` (7 s), the next one entering from the right. After
  the last slide goes an `inert` copy of the first, so the loop keeps going
  right and then snaps back without a transition. The clock is a 100 ms tick
  that only counts while nobody is looking closely: mouse over, focus
  inside, hidden tab, the ⏸ button, an open ficha and reduced motion all
  hold it; the active dot fills with the time left. Swipe on touch; a drag
  is never a click. **Each slide is a wide photo of a 3D
  model** (`fotoBanner`, see `salon-portadas.md`) with the text on the left
  over a veil of the photo's colour (`--velo`). Only the visible slide
  (`.on`) moves (a slow zoom); its text enters in a cascade (not again when
  the loop snaps back: `.ya`). Each game's
  name is a logo in its own font (Bungee, Lilita One, Cinzel; Google Fonts
  link in juegos.html), with a hook line (`gancho`) and three big facts
  (`datos`) under the lema.
- **Últimos drops legendarios · Mascotas** (`pintaDropsMascotas`, from
  `mejoresDropsMascotas` in `mascotas-datos.js`): the last six (`DROPS_3D`)
  legendary items of valid gifts, newest first, with who and when (names `translate="no"`).
  The photos come from the Mascotas viewer, requested only once the strip
  is in view (`vigilaDropsMascotas`, an IntersectionObserver): the lobby
  does not load three.js for someone who never scrolls there. Dances have
  no photo and show their emoji. A guest gets the `MOTIVO_CUENTA.mascotas`
  gate in the strip instead (the PRODROP strip is simply hidden).
- **Últimos drops legendarios · Batalla de Rock** (`tiraRockHtml`,
  `pintaDropsRock`, from `dropsRock` in `monedas.js`: the last six
  legendary pieces of valid `cajasRock`, newest first; the PRODROP strip
  keeps 24). Photos from `rock-fotos.js` (the rock
  scene's photographer worker; localStorage `claveMini`, shared with the
  game's editor), asked only once the strip is in view
  (`vigilaDropsRock`). Hidden for guests and when `veRock()` is false.
- **Últimos tops** (`topsLista`, from `ultimosPodios` in `monedas.js`) are
  the latest `podios` claims — the only club record with a date, since a
  `soloRanks` row has none — still valid by `podioValido`, newest first,
  with the mark only while the row is still that same game. The frame says
  the place: gold with a breathing aura for 1.º, plain silver and copper for
  2.º and 3.º.

- **The «Celular · PC» tags** (since Dec 2026 the lobby card shows only the
  exception, «Solo PC», via `selloPlataforma`; the pill below is Novedades') sit in one white pill under the mode badge
  (`plataformas` in `salon.js`): «Celular» in sky blue (a colour no other
  mark uses) for games played with a finger, «PC» in slate for games played
  with keyboard or mouse, i.e. every game today. The ficha says it as a
  sentence — «Se juega en el celular y en el PC», or «Solo en PC: se juega
  con teclado (y ratón)». **Nobody maintains a list**: the table is
  `src/juegos/controles-datos.js`, **generated** by
  `colabtex/scripts/build-controles.js` at the start of every
  `npm run build` (committed like the bundles), which **reads each game's
  own code** for what it listens to — touch (`touchstart`, `pointer:coarse`),
  pointer/click, movement keys (arrows/WASD) and mouse look
  (`requestPointerLock`). Mouse look without touch, or movement keys with
  no touch and no pointer, means not on a phone. Which code is a game's
  comes from the lobby tables themselves (the `src/juegos/<id>.js` module
  plus the iframe folder it opens, `juegos/club/<x>/`, or a bots practice's
  `url` folder), never the shared files (`mando.js` synthesises arrow keys
  for every game). When the reading is wrong, the game says so in its own
  code with a `@controles: tactil raton teclado` comment, which wins —
  sortEm does, because its one `pointerdown` only picks the mode on the
  title screen. `tests/controles.test.cjs` checks the rule, that the
  reading matches the 34 games tried on an emulated phone (touch,
  390 × 844), and that the generated file is up to date with the code (if
  not: `npm run build`). Novedades read the same table through
  `juegoDeNovedad` (its `juego`, the room it opens or its `#solo/<x>`
  route), so a new one gets its tags too.
- **The club covers keep clear of what the card puts on top**: badges top
  left, the name bottom left, ▶ bottom right; the motif goes top right and
  centre, and the bottom is darkened for the name. Gradient ids carry a
  counter (the same game is in the carousel and in the ficha, and a
  repeated `url(#id)` points at the first one, which may be hidden). The
  pieces with an `a-*` class animate only on hover/focus and in the ficha,
  and never carry an SVG `transform` themselves (the animation would
  replace it): a positioned piece is wrapped in a `<g>` that carries it.
  The ficha is a wider crop that shows only y ≈ 62–238 of the 400×300
  scene, its ✕ covers x > 345, y < 115, and on a phone it writes the name
  on one wide line (up to x ≈ 255). So a figure that has to be seen whole
  goes between those lines. Metro Rush's cover was checked against all
  three shapes (card, row, ficha) in light and dark, at 1280 px and on a
  3× phone: a runner on a board, a train coming head-on and the «MR»
  wagon, with the coins above the name rather than beside it.
- **Two class names were already taken**: `.jg-mini` is the profile mini
  card and `.jg-ficha` a chip in `cartas.js`. That is why the thumbnail is
  `.jg-mn` and the sheet `.jg-hoja`; check before naming a new piece.

*Novedades* is still a hand-written list (`NOVEDADES` in `juegos-main.js`),
because what is new is not always a room game (Mascotas, PRODROP). Today it
holds the owner's slides in her order (`salon.test.cjs` pins the list; «Tu 2026 en Paginita», `anio`, leads it only during its season, see `tu-anio.md`) — PRODROP · Fútbol (the football pack, scene `futbol`), Pro BoxHead, Momazo :v, PRO DEFENDER, PRO HERO, Mascotas, PRO TILES,
HaxBall, TULONES (one slide for the local and the online game), Trigon,
PRODROP, FANAL — pinned by `salon.test.cjs`. The order is not by date: the
«★ Lo último» seal goes to the newest `alta` (`selloNovedad`), «Nuevo» to
the last 14 days, «Destacado» to the rest. Each slide has its scene
and a **big «Jugar» button** (`.jg-ban-jugar`, the game's
colour, text in `--tinta` from `tintaSobre` so yellow gets dark text): it
goes to `ruta`, or opens the game's ficha (`ficha`) for a room game — the
banner never opens a room by itself. For a guest the same button reads
«Iniciar sesión y jugar» when the slide needs an account. Entries may carry
`modo` (the same badge as the thumbnails). On a phone the banner puts the
art on top and the button spans the width. `novedades()` in `motor.js` is
the older date-driven version and is no longer called.

- **The mobile welcome** (`abreBienvenida` in `juegos-main.js`, `.jg-bv`):
  a first visit from a phone (`pointer:coarse`, smaller side ≤ 600 px)
  without a session, on the lobby route only, gets **one screen to play
  now**: «Juega ya, sin cuenta», how many solo games are free, the guest
  name field and the four destacados as big covers with ▶; «Ver todos los
  juegos» and «Ya tengo cuenta · Iniciar sesión» sit below as secondary
  exits. It used to open on Iniciar sesión / Crear cuenta / «Continuar como
  invitado», and asking for an account before playing is what made new
  people leave (owner, Oct 2026). Once per device (`jg.bienvenida`, also
  set on any login). A link to a game or a room skips it.
- **What a newcomer sees first can be played right there**
  (`ordenaNovedades`, `ordenaEntradas` in `salon-datos.js`, stable sorts):
  for a guest, banner slides that need an account (`novedadPideCuenta`) go
  last, and on a phone (`enCelular`) PC-only games go after the rest, in
  the banner, the solo carousel and the multiplayer grid. Within each group
  the owner's order (banner) or popularity (catalogue) stands; logged in on
  a PC nothing changes. The first slide a guest saw on a phone was Pro
  BoxHead: multiplayer, PC only, «Iniciar sesión y jugar».
- **«Lo que te estás perdiendo»** (`avisaPerdido`): every finished club game
  reaches `alTerminar` (crearSolo, before verifying, with or without
  account), which keeps the visit's tally in memory (`visita`: plays, best
  per category, last). A guest who finishes a game that does not carry over
  gets a bottom card: «¡Buena partida, <nombre>!», what an account would
  have earned this visit (`ganariaInvitado` in `monedas.js`: `PAGO_CLUB` per
  play with the daily cap, `RECORD` + `extraRecord` per best, logros by
  `deMarca`), «Crear cuenta gratis» and «📣 Retar». It shows on the first
  game of each title and then only on a new best or a new logro. The
  carry-over games put the same line in «¿Guardamos esta partida?»
  (`lineaGanaria`). Inside that card a `<b>` in the paragraph renders as a
  block (`.jg-invg-txt b` is the title): use `<strong>`.
- **«Reta a un amigo»** (`reto.js`, pure; tests in `enganche.test.cjs`):
  «📣 Retar a un amigo» in the solo bar (games with ranking) shares the
  visit's best mark in the last category played, as
  `juegos.html?rc=<cat>&rp=<puntos>&rt=<ms>&rn=<nombre>#solo/<x>` (share
  sheet on a phone, else clipboard + WhatsApp). Whoever opens it gets a
  `.jg-reto-tira` («Pia te reta: supera 60.00 s en Mina Club · Fácil») and,
  when a result beats it in the club's order (`superaReto`), «¡Le ganaste a
  Pia!» with «Devolver el reto». The reto lives in `sessionStorage`
  (`jg.reto`) and leaves the address bar at once, so the next share does
  not carry someone else's. Nothing is verified or saved: it is only a
  local notice, so a made-up reto costs nothing. Works with or without
  account; no rules.
- **Install as an app** (`manifest.webmanifest`, linked from `juegos.html`
  only, start `juegos.html?desde=app`; icons `marca/icono-192.png`, the
  512 master and `icono-maskable-512.png`): `ofreceInstalar` offers it once
  per visit, when the person comes back to the salón after playing, never in
  the installed app (`enApp`). Chrome/Android/PC: the saved
  `beforeinstallprompt` behind «Instalar»; iPhone: the Compartir → «Agregar
  a inicio» instructions. «Ahora no» silences it 14 days on that device
  (`jg.instalar.no`).
- **The guest name can become the nickname**: an account just created
  (`sign_up`) in a tab that was the guest with a name gets «¿Te seguimos
  llamando <nombre>?» (`ofreceApodo`); only on «sí» it writes
  `users/<uid>/perfil/nick` (`fb.ponNickPerfil`, existing rule).
- **Login in the iPhone home-screen app** is a redirect on our own domain
  (`conRedireccion` in `src/firebase.js`, details in
  `docs/claude/firebase.md`): `entrarConGoogle` keeps the game to reopen and
  the origin in `sessionStorage` (`jg.login.vuelta`) and
  `recogeLoginRedirigido` picks them up, with `resultadoLogin()` for
  `sign_up` and the nickname offer.
- **A destacado's score is saved if the guest signs in later.** The four
  plus Tetris, Snake, 2048 and PRO PACMAN (`DE_INVITADO` in
  `solo/verifica.js`; the welcome and the carousel still feature only the
  four `DESTACADOS_INVITADO`): `crearSolo`
  verifies the guest's result with uid `invitado` and keeps the best per
  category in `jg.club.pendientes.invitado.<juego>`; a new best opens
  «¿Guardamos esta partida?» (`ofreceGuardar`, fixed on `<body>`, above the
  immersive game), and the game screen carries a guest strip
  (`.jg-inv-tira`) from the start. On login `subeDeInvitado` re-verifies
  each pending result, saves it through `guardaClub`, runs
  `alResultadoClub` (coins, logros) and toasts; on a write failure it is
  moved to the account's own pending key, which `crearSolo` retries.
  **Only if this tab was the guest** (`vinoDeInvitado`, the
  `jg.visitaInvitado` flag of `limpiaInvitado`): leftovers from another
  visit may be another person's. The proof keeps `u: "invitado"` (the
  account is in each game's seed, so it cannot be re-signed), and
  `verificaClub` accepts that `u` for any owner in those games, audits
  included. Honest limit: another account could copy such a proof from
  `soloPruebas` and tie that mark, never beat it. No rules change.
- **The half-played game follows too.** The frame of a destacado opened
  with an account in a tab that was the guest gets `&deinvitado=1`, and
  `Club.deInvitado(key)` (conexion.js) hands the game what it stored under
  `key.cuenta.invitado`, once, deleting it: BBTAN and Trigon adopt their
  `*-partida` (Trigon accepts `u: "invitado"` in `retoma`), ALETEO and
  FANAL merge their `*.progreso` with `mezclaProgreso` (FANAL's travesía
  checkpoint included), 2048 merges its progress (not the half-played board,
  whose seed is the guest's), and the cloud copy follows by itself.
- **The guest funnel is measured** with Firebase Analytics (`evento()` in
  `src/firebase.js`, which never throws and does nothing without Analytics):
  `jg_bienvenida_ver`, `jg_bienvenida_elige {opcion, paso}`,
  `jg_bienvenida_juego {juego}`, `jg_invitado_abre {juego}`,
  `jg_invitado_partida {juego, categoria, mejoro}`, `jg_invitado_aviso` /
  `jg_invitado_aviso_cierra`, `jg_login_pide` / `jg_login_cancela {origen}`,
  the standard `login` / `sign_up {method, origen}` (from
  `getAdditionalUserInfo().isNewUser`; `app: 1` after the iPhone redirect)
  and `jg_invitado_guardado`; since Oct 2026 also `jg_invitado_nombre
  {cambio, desde}`, `jg_invitado_resultado {juego, categoria, mejoro}` (every
  guest game), `jg_perdiste_ver {juego, monedas, logros}` /
  `jg_perdiste_cierra`, `jg_reto_comparte {juego, marca}` / `jg_reto_llega
  {categoria}` / `jg_reto_gana`, `jg_instalar_ver {tipo}` / `_acepta` /
  `_rechaza` / `_cierra` / `_hecho`, `jg_app_abre {ios}` and
  `jg_apodo_invitado {usa}`. The funnel to build in GA4 (Explore → Funnel):
  `first_visit` → `jg_invitado_abre` → `jg_invitado_resultado` →
  `jg_login_pide` → `sign_up`; retention is GA4's own cohort report. `origen`
  is the button's `data-origen` (`bienvenida-entrar`, `aviso-guardar`,
  `franja-invitado`, `nombre-invitado`, `perdiste`…; `ficha` or `otro` by default). Event names and site
  ids only, never anything a person wrote. Read them in the Firebase
  console → Analytics → Events (custom params need registering as custom
  dimensions to show in reports).
- What a guest leaves in `localStorage` (`*.cuenta.invitado`,
  `frontera.invitado`, `pk.equipos.invitado`: `esClaveInvitado`) is wiped
  once per tab session (`limpiaInvitado`, flag in `sessionStorage`), so a
  reload mid-game survives but the next visit starts clean.

- **The pool and the daily lineup.** `REPES` lists every mode of the five
  games the rail rotates: Tetris (maratón, sprint, ultra), Snake (6 modes ×
  4 sizes), sortEm (10, 20), buscaminas (easy, medium, hard) and 2048
  (puntos, ficha), 34 tables. ALETEO and BBTAN have replays in
  `repeticion.js` but are left out of the rail on purpose (the owner's
  choice); FANAL and Metro Rush cannot be replayed frame by frame, and the
  daily puzzles are a still grid. Each day `alineacionDelDia(dia, popular)`
  picks `POR_DIA` (4) distinct games, sorted by `state.popular` and drawn
  without replacement with the day as the seed and a weight that falls with
  the rank, and then one mode of each, drawn with the same seed among its
  tables that have records (weight: the square root of how many; uniform
  when there is no data). `leerPopularidad` counts the `soloRanks` rows per
  table too (`n[categoria]`) for this. Everyone sees the same lineup that
  day; `pon()` re-checks it on every render.
- **A replay is the anti-cheat proof, not a video.** Every club result
  already carries what it takes to rebuild it, and the four engines are
  deterministic, so `repeticion.js` replays the proof step by step with the
  same engine, copying each verifier's loop (`crearRepro`: `dur`, `en(ms)`,
  `pinta(ctx, w, h)`, `marcador()`). Going backwards rebuilds from the start.
  It always plays at the speed it was played, however long: an earlier
  version sped games over two minutes up to ×4, and a Tetris Maratón
  stopped looking like Tetris.
- **Each scene is drawn like its game**, not as a generic grid: Tetris'
  well with its Guardada/Siguientes boxes and numbers, Snake's lime stroke
  body (interpolated between ticks) under its light score bar, sortEm's
  neon 800-wide scene cropped to the «Time:» and the blocks, Mina Club's
  garden with its flags/time bar, 2048's sand board with the moves sliding
  (`movs` from the engine), ALETEO's sky in `AleteoLore.paleta` of the
  pipes passed (it darkens like the game) and BBTAN's dotted board with
  pixel-framed blocks. The colours and shapes are copied from each game's
  `game.js`/`style.css`, so a reskin of a game has to be mirrored there.
  `tests/rieles.test.cjs` plays robot games of each and checks the replay
  reaches the engine's own final score, also after seeking backwards.
- **BBTAN is the one replay that is not fully real time.** The physics
  plays at the game's own pace (`shotPace` integrated: ×1 for 5 s, then up
  to ×4; squeezed into the real gap when the player fast-forwarded), but the
  thinking before each shot is cut to `BB_APUNTA_MAX` (1.5 s), or a long
  game would be mostly a still board. It keeps a board snapshot before every
  shot, so seeking (the last-stretch start, going back) never re-simulates
  hundreds of rounds of physics on the lobby's thread. The rail splits its
  height by each scene's `aspecto`, with no card box around them.
- **`repeticiones/<cat>/<uid>`** = `{c, dia, o, p, t, n, v, d, at}`: each
  account's best game of the day. `c` is the category and the rule
  demands it equal to the path: the three Mina Club tables order the same
  way (by time), so without it a game of one fit in another. An entry
  without `c` (a tab on older code) is still accepted. `apuntaRepeticion` in `juegos-main.js`
  writes it from `alResultado` (which now also gets the proof, third
  argument in `solo/club.js`) even when it is not a record, only when it
  beats the stored one, one write at a time. `o = dia·1e10 + score`, where
  score is the points, or `1e9 − tiempo` for the time tables. The rule
  recomputes it, so «the three highest `o`» (`watchRepeticiones`) are the
  best of the latest day with games, without downloading every proof. The
  rule whitelists the `REPES` categories and lists the time tables for
  `o` (a test checks both match `REPES`), so a
  new game in the pool needs the rules re-published; until then its daily
  write fails quietly and the rail shows its all-time record.
- **What is replayed is verified first**, with the same `verificaClub` and
  the owner's uid; a hand-written row that does not check out is skipped for
  the next one. With nothing stored (or before the rules are published) the
  card replays the all-time record of the club table, whose proof is already
  in `soloPruebas`.
- **Super chats** (`SUPER_CHAT` in `rieles-datos.js`: ⭐ Destacado 100 🪙 for
  1 h, 🌟 Estelar 300 🪙 for 2 h), bought from the ✦ button of the form. The
  same `chatGeneral/<id>` carries `s` (the price) and `sa` (server time
  again, only on these, indexed), and the charge is `superChat/<uid>/<id>` =
  `{at, p}`, all in the one `update`; each rule checks the other's price,
  and the charge is write-once. Live ones come from a second query
  (`watchSuperChats`, `orderByChild("sa")` since `SUPER_MAX_MS`), so the
  15-minute query does not have to grow. `chatVisibles` merges both lists
  without duplicates and gives each message its level's duration. The
  economy charges it (event `sc`, category `superChat`); one that was not
  funded stops the account like any spend and is painted as a normal
  message (`ctx.superPagado` → `false`). The whole message gets the outline
  (gold, or a moving gradient for Estelar). Changing a price or duration is
  `SUPER_CHAT` **and** the rules (`chatGeneral/$id/s`, `superChat/$uid/$k/p`;
  `tests/rieles.test.cjs` checks they match).

- **Cacerías de récords**: the cartel «Se busca» sits at the top of the chat
  rail (`chat.prepend(cartel)`) and their notices are interleaved in the chat
  list (`ctx.avisosCaza`). Details: `docs/claude/juegos/cazas.md`.

The nodes (and `superChat`, and the `sa` index) need the rules re-published (`firebase/CONFIGURAR-FIREBASE.md`).

**Halloween mode** (`juegos/halloween.js`, its CSS block «Modo Halloween»
at the end of `juegos.html`, `tests/halloween.test.cjs`): from 1 October to
1 November inclusive, in the viewer's local time, and off by itself on
2 November (a timer re-checks at midnight, so an open tab turns too).
Everything hangs off `html[data-halloween]`: `on`, `off` (the person
turned it off from the salón ribbon, `jg.halloween = "no"`) or absent out
of season. An inline script in `<head>` sets it before first paint, like
the dark theme; it repeats `estadoHalloween` in one line and the test runs
both over every day of the year. Every rule of the block must require the
attribute or be a mode-only piece (`.jg-hw*`, `.hw-*`) — the test checks
it — so out of season the page is exactly the usual one. `?halloween=1` /
`?halloween=0` force it to preview or remove it. What it does: night/pumpkin
header with bunting and the Halloween logo (`marca/paginita-pro-halloween.svg`,
swapped by CSS; the favicon is swapped by the inline script and by
`aplica()` in halloween.js through `link[data-favicon-hw]`), orange accents, cobwebs on
the thumbnails and the banner (on `.jg-mn::after` and `.jg-ban::after`, not
on the cover: `.sp-e-metrorush` already uses the cover's pseudo-elements),
a spider on every fourth card, and the ribbon with the countdown in
`.jg-sal-intro` (its 🎃 sends a «¡Bu!» ghost across). Two `pointer-events:none`
layers on `<body>` — `.jg-hw-fondo` behind the content (moon, stars,
graveyard with the haunted house, fog) and `.jg-hw` in front (bats, ghosts
peeking from the edges, the spider) — show only on the menu views and the
login screen, never in a room, a club game or immersive mode; reduced
motion hides the front layer. Game art is never repainted. The page gradient lives on
`.jg-hw-fondo` (fixed), never on `<body>` with `background-attachment:
fixed`: iOS Safari ignores `fixed`, the gradient repeated every screen
height and scrolling showed a hard horizontal cut. The sticky mode bar's
colour matches the top of that gradient for the same reason. The far hill fades upwards (a
gradient fill) and the cemetery box keeps the drawing's aspect ratio on
wide screens: a hard hill edge with the orange glow behind it, and a
`slice` crop that flattened the tree and the chimney, read as an orange
line across the page.

**Christmas mode** (`juegos/navidad.js`, CSS block «Modo Navidad» in
juegos.html, `tests/navidad.test.cjs`) works like the Halloween mode: 1
December to 1 January, `html[data-navidad]` = `on`/`off`/absent set by an
inline `<head>` script that the test runs against `estadoNavidad` for
every day of the year, `jg.navidad`, `?navidad=1/0`, and every rule of its
block requires the attribute or is a `.jg-nv*`/`.nv-*` piece. The block
sits **before** the Halloween one, because the Halloween test reads from
its own header to the end of the stylesheet. `montaNavidad` runs after
`montaHalloween` so the latter's reset does not undo the favicon.

- **Every ornament is a photo of a 3D figure** (owner, Dec 2026: the flat
  SVG version looked cheap): `juegos/navidad/*.webp`, transparent, made with
  `npm run navidad3d -- [ids] [--borrador] [--salida=dir]` from
  `colabtex/portadas3d/navidad/` (`escenas.js` has one function per piece,
  sizes at 2× in `PIEZAS`). `npm run build` does not render them: commit the
  webp. They download only with the mode on, and only one valley per theme.
- **Pieces**: garland on `.head::before` (two bows per 360 px tile, seamless
  because the camera is orthographic and the tile is modelled three times),
  its lights on `::after`; sleigh crossing the header behind the buttons
  (`.nv-ruta`, inserted by JS); snow on the top edge of each card and of the
  banner (the edge sits at the middle of the photo); a bow on the banner's
  corner (`.jg-ban` is `overflow:visible` in this mode, `.jg-ban-vista`
  clips); a hat on the section circles; ▶ as a bauble; the little shop over
  the strip (`.jg-nv-junto::before`); the gift that sends Santa across.
- **The header is `z-index:21` with `isolation`**: the garland goes behind
  its text (`z-index:-1`), and the header must stay above the rails and the
  mode bar (20) and below every modal (40+).
- **The valley is always as wide as the window**, so the cabin and the tree
  stay at the sides; a haze of the sky's colour covers the middle
  (`.nv-valle::after`), because loose text sits there. Nothing festive may
  sit on top of text or buttons.
- **Few moving things, on purpose**: 4 snow layers (tiles moved by
  `transform`, not one element per flake), the lights (opacity), the sleigh
  and the aurora. It went from 55 running animations to 7 and half the main
  thread. In front of the content only two narrow side strips have snow.
- After 25 December the shop is closed and `.jg-nv-cinta` shows alone, with
  the countdown to New Year. The shop strip's own colours are in the «Tienda
  de Navidad» block, since it also shows with the decoration off.
- `Inicio.dc.html` wears the same garland and night valley (`navidad` in
  its `renderVals`, the same rule and the same `jg.navidad`).

**Estrenos: the «look what is new» window** (`juegos/estrenos.js`, CSS block
«Estrenos» in juegos.html, `tests/estrenos.test.cjs`). Half the window per
game (today Pro Kingdoms and the Pro BoxHead update), each with a **real
screenshot of the game** (`juegos/estrenos/<id>.webp`, 1000×1000, `pos` is its
`object-position`; the owner rejected the drawn covers) and a play button
that closes it and goes to the route. The screenshots were taken with
Playwright and no HUD: Pro Kingdoms with `index.html?local&timelapse` after
100 s (zoom 2, `flags.sinNoche`), BoxHead with the `__boxhead` test hooks
(`inmortal`, `armas`, `salta(11)`, a bot through `entrada`) at 1600×1000 ×2,
cropped around the fight. A replaced image needs a new `?v=`.
It opens by itself in the lobby (`quizaAbreEstrenos` in juegos-main.js), for
accounts and guests, when nothing else is in front, and it yields to the
Halloween and Christmas shops and to the phone welcome. `debeAbrirEstrenos` is the rule:
until `ESTRENOS.hasta`, once a day per device, `VECES` (3) times in all, and
never after «No mostrar más» (`jg.estrenos`). A new campaign replaces
`ESTRENOS` whole with a new `id`, which shows it to everyone again.
`?estrenos=1` forces it for a preview. Write only what the game really has:
the test checks routes and images, not the claims.

**The Halloween shop strip** (`tiraTiendaHtml`, inside `.jg-sal-intro`
under the Halloween ribbon, so no grid area changed) shows while the
limited shop sells, whether or not the decoration is on; its countdown is
refreshed every 30 s by `refrescaCuentas`, never by repainting the salón.
The shop window itself opens on entry once a day. Details in
`docs/claude/juegos/perfiles-y-economia.md`.

## Avatar frames are still in the salón

**Avatar frames are still in the salón, the general chat and the replays
rail** (rule after the Halloween reduced-motion block in juegos.html):
every `.jg-av`, animated name (`.jg-nm`, which animates its text-shadow) and
legendary PRODROP card (`.jg-pdc`) inside `.jg-sal`, `.jg-cg-lista` or
`.jg-riel` has its animations paused (the SVG adorno and the
`::before`/`::after` of the CSS frames), and so has the turning ring of the
1.º in «Últimos tops»; they run while the pointer is over their row or tile
(`.jg-drop`, `.jg-top`, `.jg-cg-msg`, `.jg-rp`, `li`, `a`).
Measured with this stylesheet: 4 moving frames on screen kept the main
thread 25 % busy, 12 → 41 %, 30 → 92 % at 26 fps; the three drop strips
(24 tiles each, mostly the heavy box openers, who wear animated frames)
froze the page at the bottom. The rock photos themselves cost nothing once
painted (their one-time cost is in the worker). A new list of avatars in the
lobby is covered by the rule; one outside `.jg-sal`, `.jg-cg-lista` and
`.jg-riel` needs adding to it.

## Count the GPU layers too

**Count the GPU layers too: what is still is `animation-name:none`, not
paused.** A paused animation keeps its composited layer, and Chrome syncs
every layer on every frame («Commit», «Layerize»). The lobby had **926
layers** (the 13 banner scenes, the paused avatar frames, the sleeping
cards); now ~160. So the still frames and names, `.jg-mn.dormida`,
`.jg-fuera-vista` and the banner slides that are not `.on` all set
`animation-name:none`; their loops restart from zero when they come back.
Count with CDP `LayerTree.enable` (and `LayerTree.compositingReasons`).

## One write by anyone must not freeze the lobby

`watchLogros` fires on every write of any of its twenty nodes (someone else's
club game, pack, casino round), and each one redid everybody's coins, the
n.º 1s and the tops: 50–150 ms with the page frozen, measured with 150
accounts on the emulator. In the lobby `preparaDatosP` (juegos-main.js) now
warms the memos of the **new** object in separate turns (`economia`,
`topMonedas`, `lideres`, `campeones`, own `estadisticas`), then swaps `datosP`
and calls each listener in its own turn. So:

- In the lobby `datosP` may lag a few tenths of a second behind Firebase.
  Every other view still gets it at once. A new costly memo keyed by `datos`
  that the lobby paints goes in that list of steps.
- `ordenDe` (perfil-tarjeta.js) sorts each table once per arrival and
  `topMonedas` is memoized: every avatar on screen used to re-sort every table.
- Profiles arrive by the dozen at entry; `repintaPerfiles` paints once per
  batch (60 ms), not once per profile.
- `--jg-scroll` is set on the two rails and registered with `inherits:false`.
  On `<html>`, each scroll step near the top restyled the whole page (3,500
  elements, 40 ms). Never write a changing custom property on the root.
- A `filter` never goes on the element that moves: the aurora's blur is on a
  still `::before`, so it is not redone every frame. The back snow is its own
  box (`.jg-nv-nieve`), above `.jg-ps-luz`, so sky, valley and light share one
  layer.

To measure with a session: Firebase emulators + a session written in
IndexedDB + `window.__FIREBASE_EMU`, and trace the main thread while writing
to the database with `Authorization: Bearer owner`.

## Room options in the ficha (`OPCIONES` + `RAPIDAS`, `salon.js`)

Each game's options are rows of `OPCIONES` in `juegos-main.js` (`{clave, etiqueta, por, valores:[{v, t, c?, si?}],
si?, avanzada?, ayuda?, oculta?, enRapidas?}`); `salon.js` picks the control: segmented buttons when the values are few and short
(`c` is the button text, `t` the long one Discord and the title use), a − n + stepper for a numeric `cupo` with more
than four values, a `<select>` otherwise. `si(ops)` hides an option — or one value — that does not affect what is
already chosen (Yemas' map only in zombies, Basta's «Temas por jugador» only when each one proposes); a hidden option
still sends its value, which the engine ignores, and a value that stops applying falls back to the first valid one
(`sana`). `avanzada` folds it into «Más ajustes». `RAPIDAS[juego]` are the quick setups on top: they set only the keys
they name (never `cupo`), the one matching the current values is marked, otherwise «✎ Personalizada». The choice is
stored per game in `localStorage` `jg.ops.<juego>`, so the next room starts like the last. Tests read `OPCIONES` as
text from `juegos-main.js` (basta, mkw, `rapidas`): keep the table there. `tests/rapidas.test.cjs` checks that every
quick setup names real keys and values, never `cupo`, and comes out marked once picked (a value another option's `si`
can veto, like El Topo's second topo, must stay out of a preset), and that no row falls back to a `<select>` unless it
has too many values for buttons (`ajedrez/ritmo`, `boxhead/mapa`, `pokemon/formato`): give a new row its short `c`.
Games whose only option is `cupo` (Tetris, Presidente, Spicy, Clue, PRO HERO, BT3) cannot have presets.
