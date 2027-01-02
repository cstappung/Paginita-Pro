# Juegos — shared architecture

Read this for any Juegos work. Each game has its own doc too: see the docs map in the root `CLAUDE.md`. Lobby/salón: `docs/claude/juegos/salon.md`; profiles, ranks, logros, coins: `docs/claude/juegos/perfiles-y-economia.md`; music, volume, controllers: `juegos/audio/CLAUDE.md`; Solo Club: `juegos/club/CLAUDE.md`.

Nineteen games, on the same Firebase project and the same Google session
as ColabTeX and ColabDraw. Turn-based on purpose (Tetris and Yemas are the
real-time exceptions, and both still keep the log to what decides the game): with one move per turn the
network carries a handful of fields and there is nothing to interpolate, so no
game loop ever has to be synchronised.

**How many people fit is a property of the room, not of the game.** `JUEGOS`
declares `minimo` and `cupo` (escondite, cartas, reversi and ajedrez are duels by
construction — two landscapes, one clash, two colours; yemas has
`minimo: 1`, but `minimoDe(p)` lowers it to one only for the zombies variant,
which is the one that can be played alone), and whoever opens the
room picks inside that range along with anything else the game offers;
`crearPartida(juego, quien, extra)` writes those over the defaults, so a game
that offers nothing passes nothing. The lobby's player-count options are
derived from `JUEGOS` (`cupos(k)` in `juegos-main.js`), so raising a `cupo` is
one number in `motor.js` plus the rule's ceiling
(`partidas/$pid/cupo` `.validate`, now `<= 12` for Mario Kart Wii). Each ceiling is where *that*
game stops working, not a round number:

- **cuadritos, 10.** Nothing on the board depends on the count; with ten a
  4×4 board is thin, which is the host's choice to make.
- **cadena, 8.** Colour is by seat (`PALETA`), and eight is how many tones can
  still be told apart at a glance on an orb.
- **flip7, 10.** Past eight the half moon stops being a diagonal: nine and
  ten sit three per side plus a row along the bottom, in a 1260 px room with
  150 px seats (`PUESTOS`) — following the diagonal to the bottom stacked
  the lower seats on top of each other. The deck holds up (it reshuffles the
  discard), and `tests/flip7.test.cjs` plays robot games up to ten to prove it.
- **cacho, 8.** Forty dice on the table: past that a bet of «22 quinas» is
  a lottery rather than a read, and the oval stops holding the cups.
- **uno, 10.** Nothing on the table depends on the count: every player
  draws from a deck of their own (below), so the box never runs short, and
  the seats spread over an arc of the table that `ono-mesa.js` works out
  from the count.
- **catan, 6.** What the 5–6 extension admits: past that the big island has
  no coast left for everyone. Five or more players switch the board to the
  30-hex one and turn on the special building phase by themselves.
- **worms, 8.** Eight squads of six spawn on all four maps; at ten `tidal`
  runs out of ground. The frame's `engine.js` carries eight colours, eight
  team names and 48 engineers' names, and clamps humans/bots to eight.

Cuadritos also offers three board sizes (`TAMANOS`, 4×4 to 7×7 boxes).
`cupoDe(p)` / `ladoDe(p)` clamp what comes back from the database to what the
game admits, which is also what makes a room created before any of this existed
read as the two-player 6×6 it was. With a cupo above the minimum the room does
**not** start by itself when it fills — a room for six with four inside would
never begin — so the host gets an *Empezar* button, and closing the room is
also what bolts the door, since the rules only let someone in while the state
is `esperando`.

**The move log is the state.** A game lives in `partidas/<pid>` and everything
that happens is one append-only entry in `jugadas/<0000…>`; `reducir(partida)`
in `juegos/motor.js` replays that log into whatever the screen draws — whose
turn it is, which phase is running, who won. **No client ever writes a derived
board**, which is what makes the two screens agree without either of them
being the authority: there is nothing to disagree about, only a list to
replay. It is also what makes cheating structural rather than a matter of
trust — the rules refuse a second write to the same key, so a move cannot be
taken back, and a move out of turn simply does not exist for the reducer.

`fb.jugar` writes the entry with `runTransaction` on the **exact** key, not with
`push`: when both players write move number 4 at the same instant the second
transaction aborts, `jugar` returns false, and `juegos-main.js` re-reads the log
and retries with the next index (up to 25 times). A `push` would have accepted
both and left the log with two move fours in an order neither client chose.

**`terminar` waits for the moves still in flight** (`enVuelo` in
`juegos-main.js`, a Set of the `jugar` promises not yet settled). The SDK fires
a transaction's *optimistic* events synchronously, so the screen sees the
winning move — and calls `terminar` — before that move has reached the server.
Writing `fin` right away sent it ahead of the move, and the rules then refused
the move itself (`jugadas/$n` requires `!fin.exists()`): the room closed on the
board *before* the winning move, which is exactly how the loser in Chain
Reaction kept their old score and neither side saw the final chain. So
`terminar` awaits `Promise.allSettled(enVuelo)` and writes `fin` only if the
state it re-reads really says the game is over.

**What is chosen at the same time travels as a hash first** (`compromiso`,
SHA-256 over the value plus a random salt). Both games with hidden information —
the escondite's hiding place and the card's index — publish the hash, and only
when both hashes are up do they publish value and salt. Without it, whoever
wrote second would read the other's choice out of the database before making
their own. The honest limit is stated in the code and on the screen: the
browser that is searching has to draw the other's character to let it be found,
so those coordinates are in its memory and anyone who opens the developer tools
will see them. There is no way around that without a server that arbitrates,
which is exactly what this site does not have.

**Sound is driven by the move log, not by the click** (`juegos/sonido.js`, a
small WebAudio synth — no files to host, no CORS, nothing to wait for). Playing
it on the local click would make the game silent for everything the *opponent*
does, which is most of what you are waiting for; watching the log grow instead
means both sides are audible. Each screen counts `partida.jugadas` between
repaints and, where it matters who moved, reads the author out of the raw log
with its own little `ultimoAutor` — the reducers record the move, never who
wrote it, and adding an author to the state for a sound effect would put a fact
in two places. The header's 🔊 mutes it, persisted in `localStorage` under
`jg.sonido`, and the context is created on the first gesture because a browser
refuses one before that.

**The room chat lives outside the move log**, in `chat/<pid>`. The log is the
state, and a «hola» must not change whose turn it is. Players and spectators
both write to it, each message is written once and signed with the writer's
own uid, and the length is capped at `CHAT_LARGO` characters. The spectator
tag on a message is computed at paint time from `partida.jugadores`, not
stored. Both new nodes, `chat` and `enCurso`, need the rules re-published
(`firebase/CONFIGURAR-FIREBASE.md`). Until then games play normally, but the
chat sends nothing and the lobby shows no games in progress.

**A `PERMISSION_DENIED` now says what to do about it.** The rules in the repo
are not the rules in force: they are published by hand in the console and
pushing to Pages does not deploy them, so the live copy lags behind every new
game. Reversi was refused for exactly that — `database.rules.json` lists it in
the `juego` whitelist, the deployed copy did not, and a room of a game the
rules have never heard of cannot be created. A bare `alert("permission denied")` left
no way to tell that apart from a bug, so `juegos-main.js` routes it to a
`.jg-fin-capa` overlay with a **Copiar las reglas** button: the site serves its
own repo, so `firebase/database.rules.json` is fetchable same-origin, and the
panel links straight to Realtime Database → Reglas.

**Cuadritos and reversi are SVG, cartas and the escondite are not.** What has
to be hit with the mouse in cuadritos is a two-millimetre line, so each gap
carries its own fat invisible click zone
(`.jg-hueco{stroke:transparent;stroke-width:16}`) and the browser aims for you;
painting that zone would draw the board full of lines that are not there.
Reversi's legal-square hint is the same idea from the other side: the dot is a
third of the square, so the clickable `<g>` wraps a transparent rect covering
the **whole** square — hitting the dot with a finger would be marksmanship,
not play.

**Repaints go by signature.** Each region of each screen builds a signature
string and skips the `innerHTML` when it has not changed. Rewriting it on every
tick restarts the CSS animations, and the cards would blink forever.

Modules in [colabtex/src/juegos/](colabtex/src/juegos/):

- `motor.js` — everything pure: the `JUEGOS` table, the seeded PRNG, the
  commitment, the escondite's scene, the card decks and their resolution, the
  dots-and-boxes arithmetic, the reducer and the ranking. No DOM, no Firebase —
  verifiable from Node.
- `paisaje.js` — draws the scene `motor.js` decided. Split from it because the
  only thing the two machines must share is the layout, and that is a number.
- `escondite.js`, `cartas.js`, `cuadritos.js`, `reversi.js`, `cadena.js`,
  `flip7.js`, `cacho.js`, `ono.js`, `catan.js`, `ajedrez.js`, `ranks.js` — one screen each.
- `reglas.js` — the 📖 manual of every game (`abreReglas`, `tieneReglas`); see
  below.
- `sonido.js` — the WebAudio synth and the mute flag. No DOM beyond the header
  button's state, no Firebase.
- `perfil.js` — the profile editor: `COLORES`, `mezcla` (ficha + perfil → what
  is painted, pure and verifiable in Node), `recorta` (the browser-side 160×160
  centre crop to a JPEG data URL, which is what keeps the photo at ~15 kB) and
  `abrePerfil`, the modal.
- All of them expose the **same shape**: `crearX(ctx)` with
  `ctx = {uid, pid, jugar, terminar, ahora}`, returning
  `{montar(hostEl), actualizar(partida, estado), destruir()}`. Adding a
  game is a file, a row in `JUEGOS`, a row in `FABRICAS` and one in the
  rules' `juego` whitelist — and an entry in `reglas.js`. `ranks.js` is the exception —
  `crearRanks({uid, watchRanks})` with no `actualizar`, since it watches its
  own node.

## Download cap (`src/consumo.js`)

The free plan gives the whole site ~360 MB of RTDB download a day, and the
database has no per-user quota, so **each player is capped at 90 MB a day**
on the client. `consumo.js` is imported **first** in `juegos-main.js`: the
SDK captures the `WebSocket` class when it is evaluated, but sets
`onmessage` on every new connection, so wrapping the *setter* on
`WebSocket.prototype` counts every frame from `firebaseio.com` /
`firebasedatabase.app` (long-polling is not measured). Bytes are summed per
Chile day across tabs (`localStorage` `fb.consumo.d.<day>.<tab>`) and across
devices of the same account (`users/<uid>/consumo` = `{dia, t: {tab:
bytes}}`, a transaction every ≥30 s and ≥256 KB; owner-only node, no rule
change). `crearMedidor` is pure (clock and store injected) and covered by
`tests/consumo.test.cjs`. Over `LIMITES.aviso` (40 MB) in the day, over
`rafaga` (15 MB) in five minutes in one tab, or at `tope`, it writes
`sospechas/<uid>` with `c: "red-descarga"`, once per day and kind; at the
cap it writes that first (≤4 s), then `goOffline` (`fb.desconecta`) and an
overlay until midnight, when the page reloads itself. It is a client-side
limit: a rewritten client or the REST API skips it. What the **server**
enforces is that no whole collection can be read: `partidas` only through
the lobby query (`orderByChild('estado')` + `equalTo('esperando')`) or by
pid, and `vivo`, `chat`, `soloPruebas` and `mascotasEstado` only by key
(`test-rules.mjs` pins it). A new node that clients read by key should get its `.read` at the key
level, not on the collection.

What actually spent the quota (October 2026, measured on an export) was
`watchLogros`: every page load downloaded the whole spending history,
~3.8 MB a tab. That is now the **economy cierre**
(`docs/claude/juegos/perfiles-y-economia.md`): old history moves to
`archivo/` and tabs start from a compact snapshot. A new whole-node read
of something that only grows must get the same treatment, or stay small.

**Old tabs can be told to reload** (`juegosVersion/min`, admin-written,
`revisaVersion` in `juegos-main.js`). The `?v=` stamp only reaches new page
loads; a tab left open keeps its old bundle. When a data change needs every
tab on new code (the economy cierre was the first), the admin raises the
minimum to their tab's stamp (`#admin` → Economía, and the manual cierre
does it before archiving). Older tabs reload by themselves if hidden (once
per version, `sessionStorage`, so a stale cached page cannot loop) or get
a «Recargar» cover. Never from localhost: a dev stamp is newer than the
published one and would cover the whole site (`VER_PUBLICA`). Tabs on code
from before this switch existed cannot be reached: only waiting helps them.

**A tab hidden for `OCULTA_MS` (10 min) goes offline** (`duerme` in
`juegos-main.js`, `fb.desconecta`/`fb.reconecta`), so it stops receiving
every bet and message of the site. Only in views where nothing waits on
the network (`VISTAS_DORMIBLES`: lobby, ranks, logros, coins, profile,
packs, market, pets) and never with a waiting room of yours open: its
`onDisconnect` would delete the room. On return the SDK re-listens with a
hash and the server resends **whole** any node that changed (the web SDK
has no per-range hashes), which is why this only pays off with small
nodes.

## Fullscreen fits the screen (`juegos/ajuste-pantalla.js`)

The room's ⛶ (`html.jg-inm`) paints the game as usual, so most tables were
taller than a laptop or a landscape phone. `crearAjuste` (wired in
`ponInmersivo`/`montaJuego`) scales `#jgHost` with the shared engine
`juegos/club/ajuste.js` (`zoom`, or `max-width` for games that grow with their
width) until it fits; it restarts on resize and only shrinks when the game
repaints. `SIN_AJUSTE` games size themselves (tetris, basta, topo, garabato, typerace, uno, mkw, bt3);
`MARCOS` (iframe games) are not scaled: their frame is stretched to the
bottom of the window instead. A new game that sizes itself for `jg-inm`
must join `SIN_AJUSTE`; a new iframe game, `MARCOS`. Tested by
`tests/ajuste.test.cjs`.

## Phones (`celular.js` + `juegos/celular.css`)

Phone = touch and short side ≤600 px → `html.jg-cel` (+ `-solo`, `-sala`,
`-mundo`); in a Club frame, `html.club-cel`. A 44 px bar and the game takes the
rest, so **⛶ on a phone only calls the browser API and never changes the
layout**. All phone CSS goes under those classes: PC must not change. The site
header is hidden, so the bar's 🔊 (`abreSonido`) is the mute/volume. A game
that needs landscape loads `juegos/gira.js` («Gira el celular»). Tetris, BT3
and MKW have their own mode (`CEL_PROPIO`).

- **`/tactil.js` goes first in every page's `<head>`**: some Androids (Xiaomi)
  claim to have a mouse, so it corrects `matchMedia` and the `@media` rules
  (`html.dedos`). Ask `(pointer:coarse)` as always, never the user agent.
- **The header row must fit 320 px with a session and many coins** (it was
  wider and the page slid sideways): theme, 🛡️ and «Salir» live in the «Más»
  sheet (`pintaCuenta`). Test overflow logged in; a guest's row is shorter.

## Every game can be muted and turned down (a rule, not a nicety)

**Every game must offer both a mute and a volume control that are visible
where it is played**: in the room, in the Solo Club iframe and in fullscreen.
A control that exists only in the standalone page does not count. Tetris Club
had a 🔊 in its own header, and that header is exactly what
`.club-integrado .shell>header` hides inside Juegos, so nobody could turn
it down. A new game, or new audio in an old one, must keep this true. Where
the controls come from:

- **Room games** (the ones painted by the page itself) go through the
  header's ♪ player. It holds the music volume (`jg.volumen`) and, below
  it, an **Efectos** slider (`configurarEfectos`, `jg.volEfectos`, applied to
  `busFx` in `sonido.js`). The 🔊 next to it mutes the effects (`jg.sonido`).
  New sounds must go through `busFx` or the music `bus`, never straight to
  `ctx.destination`, or they escape both sliders.
- **Games in their own document** (the Club's, Yemas, PRODROP) load
  `juegos/audio/volumen.js` **before any of their own scripts**. It wraps
  `AudioContext` so that `destination` is a gain node of its own, and scales
  `<audio>.volume`. Whatever the game connects «to the speaker» is therefore
  governed without the game knowing. It draws a 🔊 button plus a slider in
  every `[data-volumen]` slot. In the Club, `conexion.js` puts one next to the
  `.scorebar`, or floats it in a corner when the game left no slot. The
  setting is `jg.club.volumen`/`jg.club.mudo`, shared by all of them and
  synced across tabs. Each game's own sound button stays: that one turns
  the game's sound off, while this one sets how loud it is.
- Games that already had both controls keep their own and do not load
  `volumen.js`: Mina Club (toggle + slider), Circuit Breakers (music,
  effects, volume in its settings) and FANAL (its options have music and
  effects volumes; it loads `volumen.js` anyway so the mute is one click).
  Clue, Sopa, Electrodle and Integrodle make no sound. Atasco has its own 🔊 in the
  scoreboard and loads `volumen.js`, like Sudoku Arcade.

**Presentation timing and layout:** `presentacion.test.cjs` checks that
Chain Reaction's footer, elimination badges and the shared rematch prompt
wait for the reaction. The Chain Reaction header reserves space for turn
text, so the board stays still. Flip 7 preserves its displayed state during
the card flight and holds the face-up card for 240 ms before its effects.
Room chat sits in a sticky right column on desktop and below the game on
narrow screens. Solo Club retains isolated audio/game documents, with shared
navigation, automatic height, parent theme updates and rankings in the game
sidebar; embedded documents hide standalone branding, intros and footers.


**Visual rules:** `juegos/reglas-ejemplos.js` supplies the Spanish examples,
`reglas-ilustraciones.js` draws their own local SVGs, and `reglas-guia.js`
mounts a selector and step player inside `reglas.js`. There is no autoplay
on opening; reduced-motion uses manual steps. Hiding the tab, changing
variant or closing the manual cancels the timer. Keep examples consistent
with current engines when changing rules. Do not fetch external illustrations
or write to a real match. `tests/reglas-visuales.test.cjs` checks manual and
variant coverage, playback and teardown. Styles live in `juegos.html`.

## More detail: `CLAUDE-DETALLE.md` (not auto-loaded)

These parts were moved to `CLAUDE-DETALLE.md` next to this file to keep the context small. Never Read it whole: `grep -n` a word from the list, then Read just that part with `offset`/`limit` (`grep -n "^#" CLAUDE-DETALLE.md` lists every section). New delivery notes and long explanations go there; this file keeps only what every edit needs.

- Winning has a screen, and it is a fixed layer
- The cartel waits for the last move to be seen
- A hidden tab does not get the cartel until it comes back
- The room has an immersive mode
- Dark mode is one block at the end of that stylesheet
- Voting someone out is a move, not a new mechanism
- Anyone signed in can watch a room
- Rooms close themselves after six hours without a move
- Every game has a manual
- "Your turn" is in the tab title
- A new room is announced on Discord
- The new nodes need their rules published by hand
