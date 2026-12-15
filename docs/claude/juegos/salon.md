# Juegos — lobby (salón), guest mode, side rails

The lobby: `colabtex/src/juegos/salon*.js`, `rieles*.js`, `juegos-main.js`, `juegos.html`. Shared architecture in `colabtex/src/juegos/CLAUDE.md`.

**The lobby is the *salón*** (`juegos/salon-datos.js`, pure, and
`juegos/salon.js`, the DOM; the proposal behind it, with screenshots, is
[docs/salon-rediseno.md](docs/salon-rediseno.md)). Mobile first, top to
bottom: the *Novedades* **banner**, a greeting, the **mode bar** (Todos ·
1 jugador · Multijugador, sticky, remembered in `jg.modoSalon`), the guest
notice, **«Para jugar solo» as a carousel right at the entrance** (it used
to be a block at the very end that nobody reached), the rooms column, the
**multiplayer** grid with its Todos/Duelos/En grupo filter, *Últimos tops*,
the PRODROP drops strip, the Mascotas legendaries strip and the Batalla de
Rock legendaries strip. `.jg-sal`
places them by grid areas; from 901 px the rooms column
(`aside.jg-ves-lado`, sticky) sits to the right and **spans every row down
to the last strip** (`tirar`; a new strip must be added to the three
`grid-template-areas` of the media query, with the `1fr` row moved to it): Chrome bounds a sticky grid
item by the whole grid, not by its area, so when the column ended at
«Multijugador» it stayed stuck on top of the strip below. A mode only hides
the section that does not apply (`data-modo` on `.jg-sal`); *Novedades* and
the rooms column (open rooms, top coins, your games) are never hidden.

- **The entrance stays short** (Dec 2026: the first game sat over a screen
  down on PC). The banner is ~300 px (its `datos` figures are hidden), the
  season ribbon and its shop strip render as one piece (`.jg-nv-junto`: the
  ribbon is a thin top strip, no countdown), the guest notice is one thin
  line under the mode bar (login lives in the bar), and the reCAPTCHA notice
  sits under the guest box's Google button (it must stay on the login path,
  see `firebase.js`). Don't add another full-width card above the games.
- **The search** (`buscadorHtml`/`enganchaBuscador` in `juegos-main.js`,
  ranking in `juegos/buscador.js`, pure, `tests/buscador.test.cjs`) lives in
  the sticky mode bar: a field with a «/» shortcut on PC, a 🔍 that unfolds
  over the bar on a phone (`.jg-modos.buscando`, and the bar scrolls up to
  stick so the list has room above the tab bar). It is **not a literal
  match**: each query word scores its best hit across weighted fields
  (`PESOS`: name, `APODOS`, genre, tags derived from the entry —
  solo/multi/duelo/celular/diario—, modes, lema), exact > prefix > one typo
  (Damerau, same first letter, words ≥ 5 letters) > substring. Popularity
  and «nuevo» only break ties (≤ 2.5 points); a bots practice goes after
  its game. Picking a result opens the **ficha** (never plays or opens a
  room); Mascotas and PRODROP (`SITIOS_BUSCA`) navigate. A new game is
  found by its name with no change; give it a row in `APODOS` (the test
  requires one for every non-bots entry).
- **A `SOLOS` row can be a screen, not a game** (`tipo: "sitio"`: today only
  «Desafío de plantilla», `ruta: "#cartas/retos"`). It has no manual
  (`reglas` absent, so the ficha hides 📖), its ficha shows `nota` instead of
  the club text, it needs an account (`CON_CUENTA_SOLO`), its cover is
  `portadaSolo("desafios")`, and `build-controles.js` reads the folder in
  `codigo` (`juegos/prodrop`). `salon.test.cjs` checks that branch.
- **One thumbnail for both modes** (`.jg-mn`, `tarjeta()`): a 4:3 cover
  (`arteJuego` for room games and their bot practice; for the club an
  illustrated SVG scene from `juegos/portadas-solo.js`, `viewBox` 400×300
  with `slice`, over the old `.sp-e-<id>` background, which stays only as
  the fallback), the name, and one meta line (genre, then
  open rooms / «Duelo» / «En grupo» for multiplayer, «🏆 Ranking» / «📅 Reto
  diario» / «Sin ranking» for solo). What tells the modes apart at a glance
  is the **mode badge** on the cover: one person and «1 jugador» in amber, or
  two people and «2–10 jugadores» in violet — colour never on its own. The
  card and its cover are size containers: `75cqw` is the cover's height
  (where the ▶ sits) and container queries scale the fixed-px art.
- **Stamps only where they tell games apart** (Dec 2026): the cover no
  longer repeats «1 jugador», «Celular · PC» or «🏆 Ranking» (the section
  says it). It keeps the multiplayer cupo, «Contra bots», «📅 Reto diario»
  and `selloPlataforma` («Solo PC»), stacked in `.jg-mn-sellos`; the
  aria-label still says everything. The ficha and Novedades keep the full
  `plataformas` pill. Hover lifts 6 px, a one-shot shine crosses the cover
  (`::after`, transform only) and the game's `lema` rises (`.jg-mn-frase`;
  not on locked cards). **Wide card** (`.ancha`, `anchasSalon` in
  salon-datos.js): the first solo, the first duel and the first group game
  span two columns with the lema always visible; the grids are `row dense`
  so it leaves no hole.
- **Card states**: *nuevo* (green tag; `nuevos()` = the four most recent
  `alta`s of the last 14 days, so the tag cannot spread to half the shop),
  *más jugado* (gold, a star only on narrow cards), *seleccionada* (`.sel`,
  ring in the game's colour, `aria-expanded`, while its ficha is open) and
  *bloqueada* (guest + multiplayer: greyed cover, padlock, «Requiere
  cuenta»).
- **Tapping a card opens its ficha; it never plays or opens a room** —
  opening a room lists it for everyone and announces it on Discord, so it
  cannot happen from a thumb brushing past. **▶ plays at once**, and only
  solo cards have it (it is a real link). **Long-press opens the same
  ficha** (with a short vibration): no action lives only behind a gesture.
  Hover (pointer devices only) lifts the card and shows «Ver opciones y
  abrir sala →» on multiplayer covers.
- **The ficha** (`.jg-hoja`) is a modal bottom sheet up to 720 px — close
  with ✕, the backdrop, Escape or by dragging it down; buttons at the
  bottom, where the thumb is — and a non-modal panel on the right above
  that, starting at 76 px so the header and the mode bar stay usable;
  clicking another card swaps it. It carries the game's open rooms
  («Unirme» to the oldest), the room options (see «Room options» below), the hall of fame
  (`podioHtml`, from the `ranks` `leerPopularidad()` already brought), 📖
  Reglas (in the variant chosen), 📋 Equipos for Pokémon, and «Abrir sala e
  invitar». The capa ignores taps while it closes (230 ms), or the invisible
  backdrop swallowed the next card's tap.
**«Tus juegos»** (`juegos/tus-juegos.js`, pure, `tests/tus-juegos.test.cjs`; `mini` in salon.js) is a small
sliding row above «Para jugar solo»: ⭐ favourites (newest first), then recently played, max 12, hidden when empty
and never hidden by a mode. ⭐ is a toggle next to the ficha's title. A solo tile plays on tap (it is the ▶ link);
a multiplayer or locked tile opens the ficha. Covers are still (`animation-name:none`). Played = a `SOLOS` route or
`url` opened (`idDeRuta`: hashchange + a capture click on non-hash links) or a room where you are a player. Data
`{fav, rec}` of `{id: ms}`, always through `limpia`: with an account `users/<uid>/tusJuegos` (owner node, no rule
change, written by transaction, watched live); as guest `localStorage` `jg.tusJuegos`, merged into the account on
login and then removed from the device. A new `SOLOS` row needs a unique `ruta`/`url` (the test checks).
- **The ficha grows out of its card** (`midePieza`/`crece`/`encoge` in
  `salon.js`): a fixed `.jg-hoja-fantasma` holding a copy of the cover is
  animated (left/top/width/height, never `scale`: covers reflow by width and
  scaled ones looked stretched) from the card to the ficha, which waits
  invisible under `.crece`; on close it shrinks back into the visible card.
  No morph with reduced motion or a card off screen. `abre` always drops
  `.crece` first, or a skipped morph left the ficha invisible.
- **The ficha's podium and «tu mejor marca»** (`podioHtml` in
  `juegos-main.js`, pure part `juegos/ficha-datos.js`, `tests/ficha.test.cjs`):
  rooms read `ranks/<juego>`; club games read the `soloRanks` table with most
  people (`podioSolo`), which `leerPopularidad` now also returns trimmed
  (`solo`, kept in `state.soloTablas`): no extra read. Your mark is your best
  position across that game's tables (`miMarcaSolo`). Guests get neither.
  Then **«Si te gusta X, prueba»** (`parecidos`): three entries by genre, then
  mode, then popularity, never the same game, its bots practice, a screen
  (`tipo: "sitio"`), «trabajando para usted» or, for a guest, anything locked.

**For a guest «Para jugar solo» is a grid, not a carousel** (`.jg-sal-inv`
on `.jg-sal`, the same rules as `data-modo=solo`, arrows and «Ver todos»
hidden): in a sideways row the solo games looked few next to the
multiplayer grid, and they are exactly what a guest can play (owner, Oct
2026).

**Without a session the lobby opens in guest mode** (`state.invitado`), with
no login wall, and **every single-player game is playable** — the whole
club, Frontera and the bot practices — **except PRO HERO and Tenkaichi 3**
(`CON_CUENTA_SOLO` in `salon-datos.js`: PRO HERO keeps songs and stars in the
account, BT3's disc is private). Owner's call, Oct 2026: with only eight
free games new visitors were asked to log in before they had played
anything, and they left instead. A new solo game is therefore free for
guests by default. The four *destacados* BBTAN, ALETEO, FANAL and Trigon
(`DESTACADOS_INVITADO`) still go first in the guest's carousel and are the
only ones whose score survives a later login. Rooms wear the padlock
(`bloqueado`), and a typed `#solo/hero` or `#solo/bt3` (`rutaLibre`) gets the
`MOTIVO_CUENTA.solo` gate in `armazon`. Nothing is saved — no ranking,
logros, coins or cloud save. It needs **no rules change**: the guest never
touches the database. The club games already knew guest mode
(`invitado=1`, conexion.js `club-8`: PRO DEFENDER's `EN_LA_NUBE`, Metro
Rush's ghost) and Frontera plays with the `INVITADO` user.

- **The guest picks a name** (`pideNombreInvitado` in `juegos-main.js`,
  `.jg-nom`): the first game a guest opens shows «¿Cómo te llamamos?» over
  the game (which keeps loading behind), prefilled with a suggestion
  (`sugiereNombreInvitado`, «Pudú 27») so playing stays one tap; it is not
  auto-focused on a phone (the keyboard would cover the game). The mobile
  welcome asks it in step 2 instead, so the game does not ask again. It is
  cleaned by `limpiaNombreInvitado` (20 chars, no `<>`/controls) and lives
  **only in `sessionStorage`** (`jg.invitado.nombre`): «nothing is saved» holds
  for the name too, and the next visit asks again. It shows in the greeting,
  the solo bar and the lobby notice («cambiar» reopens the prompt), always
  under `translate="no"` (`[data-nombre-inv]`, repainted in place by
  `pintaNombreInvitado`), and Frontera gets it through `invitadoConNombre()`.
  It is never sent anywhere; Analytics only gets `jg_invitado_nombre {cambio,
  desde}`.

- Multiplayer cards are shown locked, not hidden (they are the reason for an
  account). Their ficha explains why, offers «Iniciar sesión y jugar»,
  «Seguir como invitado» and, when the game has one, its bot practice
  («Practica solo contra bots, sin cuenta»). Every
  `[data-login]` goes through `entrarConGoogle(juego)`, which remembers the
  game and **reopens its ficha unlocked** once the account arrives. A shared
  `#p/<pid>` shows a gate (`puertaHtml`, texts in `MOTIVO_CUENTA`), and after
  logging in the unchanged hash drops you into that room.
- Ranks, logros, coins, PRODROP and profiles show the same gate; their tabs
  wear a padlock. «Iniciar sesión» is always in reach: the header
  (`#btnEntrar`), the sticky mode bar, the solo bar, every gate.
- `crearSolo({usuario: null})` is the club's guest mode: it watches and writes
  nothing, answers `partida-pedir` with null and loads the frame with
  `cuenta=invitado&invitado=1`, which `conexion.js` (`?v=club-8`) reads to
  replace the ranking panel with the notice. The Frontera still knows the
  `INVITADO` user (`usuario.invitado`: no ranking, no cloud run, teams in
  `localStorage` only), with the guest's chosen name.
**On a phone the tabs are a bottom bar** in the menu views (`html[data-vista]`,
set by `render()`): icon plus a short label (`.tab-c`, «Ranking»), fixed above
the safe area. In a room or a club game they are hidden — those screens
have their own «volver». **Five tabs, not eight, and nothing floats over
the cards** (`juegos/mas-movil.js`): Logros, Casino, Sobres and Mercado
hide from the bar (CSS) and go into the «Más» sheet with the general chat
and the ⚑ (the bubble and the ⚑ used to cover the ▶ of the right-hand
cards). The sheet clones each hidden `#tab…` icon and calls its `click()`.
Outside the menu views the chat bubble is the only floating button and
opens the same sheet without sections (`alBurbuja` in rieles.js). PC is
unchanged. `tests/mas-movil.test.cjs`.

**On a phone the header is two rows** (≤ 600 px): logo and buttons on top,
the site sections (scrolling sideways) and the 🌐 language selector below.
The selector is therefore a loose child of `.head` (`.jg-idioma`), not inside
`.head-right`: with everything on one row, «Salir» fell off the screen at
360 px and the whole page widened to 389 px. «Perfil» is hidden there (the
avatar opens the same card, with «Ver perfil»), and on touch screens the
header buttons are at least 36 px. Two other phone rules of the same kind:
the ranking table keeps puesto, jugador and puntos and moves jugadas and
ganadas under the name (`jg-jug-sub`, the rest is `jg-opc`), because with
nine columns the points sat behind a sideways scroll; and `.jg-hoja-cuerpo`
is `minmax(0,1fr)`, because the implicit grid column took the min-content of
its widest child (a long podium name, the longest `<option>`) and pushed
the ficha out of a 320 px screen.

**The lobby has two side rails on a wide PC** (`juegos/rieles.js`, the DOM;
`juegos/rieles-datos.js`, pure; `juegos/repeticion.js`, the replays). On the
left, the best game *of the day* of four of the club's most played games,
each in one of its modes (a different lineup each day), stacked and
replayed on a loop with who played it. On the right, the general chat. They hang off
`<body>` and show only in the menu views (`VISTAS_RIEL` in `juegos-main.js`
sets `html.jg-rieles` through `rieles.pon()`, on every `render()`) and from
1400 px (`ANCHO`, which must match the `@media` in juegos.html). There the
`main` narrows to leave them room (`--riel`), rather than the rails covering
it, and the ⚑ moves left of the chat. Narrower, the replays are gone and the
chat is a 💬 button with an unread badge that opens a panel, a bottom sheet
on a phone. Things to keep:

- **The 20 s between chat messages is the rule's, not the page's.**
  `chatGeneral/<id>` and `chatGeneralUlt/<uid>` = `{at, k}` go in one
  `update`, and each rule checks the other (the `gratis` pattern), with
  `now >= previous at + 20000`. The page counts down on the button and shows
  only the last 15 minutes. It re-subscribes every 10 min so the query
  window does not grow with the session. Messages older than a day can be
  deleted by anyone signed in, and the lobby sweeps a few on opening.
- Guests see a login gate in both rails (no rule change for them). Names in
  both rails get `translate="no"` and the live profile through `mezcla`.
- **The general chat is on every view, not just the menus.** `rieles.pon(si,
  conChat)`: `si` = the rails (menu views), `conChat` = the chat (every view
  with a session). Docked in the right rail only on a wide PC menu view;
  everywhere else it is the 💬 bubble with the red unread count
  (`html.jg-cg-flota`, set by `ponFlota`), a panel on PC and a bottom sheet
  on a phone. In a room on PC the bubble goes bottom-left, because the
  room's own chat is the right column. **Fullscreen hides it**: one rule
  lists `jg-inm`, `jg-tt-inm`, `jg-club-inm`, `jg-club-pleno`, `jg-prodrop`
  and `jg-mascotas`; a new fullscreen mode must join that list.
**Lobby performance: no animation inside an SVG that runs all the time.**
A traced lobby spent ~75 % of the main thread in «Layerize»: any repaint
makes Chrome recompose the whole page, and an animated `transform` on an
SVG child (or a non-composited pseudo-element) repaints every frame. So:
the Halloween bat wings and spider legs, and Catan's sea and boat
(`arteCatan`, three stacked SVGs), animate HTML wrappers instead; the
banner's «Jugar» pulse runs only on the visible slide, with `will-change`,
and pauses with the scene when the banner leaves the viewport (`.fuera`,
an IntersectionObserver in `enganchaBanner`, which also stops moving the
progress bar then); the banner tick only moves that bar and repaints the
pause button only when it changes (it used to rewrite its text 10×/s,
which i18n.js re-scanned); and a card off screen pauses its cover's
animations (`.dormida`, `vigilaPortadas` in salon.js). A new cover or
scene that must animate forever should move an HTML element, not
something inside its SVG. The strips that `pintaMonedas` fills (top coins, PRODROP drops, últimos
tops, referidos) go through `ponHtml`, which skips the write when the HTML
is the same: it runs on every Firebase read, and rewriting reloaded the 24
card photos and made i18n.js rescan the text each time (the Mascotas and
Rock strips have their own `firma`).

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

**Any animation Chrome cannot run on the GPU re-layers the whole page
every frame, on screen or not.** In October 2026 this was measured against
the exported database on the emulator: the lobby kept the main thread at
90–100 % at every height, with 21–38 fps on PC and 23–29 on a phone,
scrolling or not.

GPU-only means `transform`, `opacity` and `filter` on an HTML element or
pseudo-element. `box-shadow`, `text-shadow`, `background-position`, a
registered `--property` and anything inside an SVG run on the main thread.

What was running then:

- the rail's avatar frames (64 SVG pieces; the rail was outside the rule
  above);
- 47 animated names;
- the green «live» dots;
- the daily-reward button and day;
- the 1.º aura and ring;
- the legendary cards;
- the header's «+» coin.

Now:

- **The pulses that must keep moving are GPU-only**, each built from
  transform, opacity or filter. A new pulse should be built the same way:
  - `jgVivo`: a `::after` ring that scales and fades, on `.jg-vivo`,
    `.jg-mn-vivo i` and `.jg-hoja-salas i`;
  - `jgReclama`: a `::after` glow that fades;
  - `jgHoyTitila`: opacity;
  - the header chip's `jgRachaTitila`: filter, plus a `::before` tint;
  - the «+» coin's `jgRefLatido`: a `::before` ring;
  - the 1.º aura: `::before` opacity.
- **Off screen, everything pauses.** `vigilaFueraDeVista` in
  juegos-main.js uses one IntersectionObserver to put `.jg-fuera-vista` on
  each section of `.jg-sal` and on the header. The banner has its own
  `.fuera`, and its clock does not count off screen either.
- **Outside the menu views** (`html:not(.jg-rieles)`: a room, a club game),
  the header's «+» shine and the streak chip stay still. They repainted the
  page every frame during a game, and a game's iframe shares the main
  thread with the page.

The result: 55–60 fps from the catalogue down on PC and 57–60 on a phone,
with the main thread at ~25–45 % (mostly the rail's replays). The top still
costs: the banner scene and the Halloween strips are SVG by design, so look
there next.

To check, filter `document.getAnimations()` to `playState === "running"` on
the lobby. Anything running that is not transform, opacity or filter on HTML
costs every frame.

**Count the GPU layers too: what is still is `animation-name:none`, not
paused.** A paused animation keeps its composited layer, and Chrome syncs
every layer on every frame («Commit», «Layerize»). The lobby had **926
layers** (the 13 banner scenes, the paused avatar frames, the sleeping
cards); now ~160. So the still frames and names, `.jg-mn.dormida`,
`.jg-fuera-vista` and the banner slides that are not `.on` all set
`animation-name:none`; their loops restart from zero when they come back.
Count with CDP `LayerTree.enable` (and `LayerTree.compositingReasons`).

**The banner paints only the slide on show and its neighbours**
(`.cerca`, set in `enganchaBanner`; on a jump with the dots, every slide in
between until `transitionend`). The track has `will-change:transform`, so
Chrome painted all thirteen scenes. Its animated scene is still the most
expensive thing on the page, and that cost grows with everything else
painted on the page.

**Far sections are not painted** (`content-visibility:auto` on the solo
carousel, the multiplayer catalogue, «Últimos tops» and the three strips,
with an estimated `contain-intrinsic-block-size` that becomes the real one
once painted). The banner, the intro, the mode bar and the sticky rooms
column are left out: sticky cannot live in a contained box, and what is on
screen at entry gains nothing. With the catalogue unpainted, each banner
frame costs ~20–25 % less at the top. Paint containment clips what overflows
these sections; today their rows scroll and their covers clip, so nothing
shows. A full-page screenshot shows these sections empty, but scrolling to
them paints them.

**No `backdrop-filter` on what stays on screen while scrolling or under an
animation**: the sticky mode bar, the phone tab bar and the banner's fact
pills used to blur what moved beneath them on every frame, which is heavy on
integrated GPUs. They were 90–95 % opaque already; now they are opaque.

## Salas «trabajando para usted» (`SALAS_EN_OBRA`)

A multiplayer game whose rooms are broken can be closed without removing it: list it in `SALAS_EN_OBRA`
(`salon-datos.js`, `{ juego: { solo: "#ruta" } }`; Mario Kart Wii since 2026-10-27). Its card gets the yellow
«🚧 Trabajando para usted» tag, its sheet replaces rooms/options/«Abrir sala» with the notice and, when `solo` is set,
a «▶ Jugar solo» button; `crear()`/`entrar()` refuse it, its open rooms are left out of the lobby, and a room reached by
a link shows only the notice (`pintaPartida`, without mounting the game). `?salasObra=0` keeps them open for testing.
Removing the game's line reopens everything.

## Room options in the ficha (`OPCIONES` + `RAPIDAS`, `salon.js`)

Each game's options are rows of `OPCIONES` in `juegos-main.js` (`{clave, etiqueta, por, valores:[{v, t, c?, si?}],
si?, avanzada?, ayuda?, oculta?}`); `salon.js` picks the control: segmented buttons when the values are few and short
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

## More detail: `salon-detalle.md`

These parts were moved to `salon-detalle.md` next to this file so this doc stays short to read. Never Read it whole: `grep -n` a word from the list, then Read just that part with `offset`/`limit` (`grep -n "^#" salon-detalle.md` lists every section). New delivery notes and long explanations go there; this file keeps only what every edit needs.

Sections: The banner · Últimos drops legendarios · Mascotas · Últimos drops legendarios · Batalla de Rock · Últimos tops · The «Celular · PC» tags · The club covers keep clear of what the card puts… · Two class names were already taken · The mobile welcome · What a newcomer sees first can be played right t… · «Lo que te estás perdiendo» · «Reta a un amigo» · Install as an app · The guest name can become the nickname · Login in the iPhone home-screen app · A destacado's score is saved if the guest signs… · The half-played game follows too · The guest funnel is measured · The pool and the daily lineup · A replay is the anti-cheat proof, not a video · Each scene is drawn like its game · BBTAN is the one replay that is not fully real t… · `repeticiones/<cat>/<uid>` · What is replayed is verified first · Super chats · Cacerías de récords · Halloween mode · Christmas mode · Estrenos: the «look what is new» window · The Halloween shop strip
