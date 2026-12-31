# Juegos — shared architecture — detail

Detail moved out of `colabtex/src/juegos/CLAUDE.md` (which is auto-loaded) so it is only read on demand. Grep for the section you need and Read only that part.

**Winning has a screen, and it is a fixed layer.** `datosFin(p, est)` in
`juegos-main.js` reads the outcome from `partidas/<pid>/fin` when it is there
and from the reducer's own `fase === "fin"` when it is not, so the cartel
appears the moment the board says the game is over rather than waiting for the
write that closes the room. It is `position:fixed` (`.jg-fin-capa`) for a
reason that was a real bug: as an ordinary block after the board it rendered
*below* a board taller than the screen, so winning looked like nothing
happening. There are four faces — won, lost, drawn and "you were watching" —
plus the final scoreboard and a ✕ that dismisses it, because looking at the
finished board is half the point. Each screen additionally refuses to act on
`fase === "fin"` (`alClic` returns, `echar()` requires `"jugando"`): the
central `jugar()` gate already blocks the *write*, but without the local guard
the UI still highlighted a card and invited a move that no longer exists —
which is what "you can repeat the last move infinitely" was.

**The cartel waits for the last move to be seen.** Appearing "the moment the
board says so" was itself the next bug: the winning box, the last flipped
discs or the final clash were still animating — or had not even been painted —
when the overlay covered them, so the last point looked uncounted. `pintaFin`
now holds the cartel back in two steps: while the screen says `ocupado()`
(Chain Reaction's replay), and then for a per-game grace (`PAUSA_FIN`, 0.8 s
for cadena up to 2.8 s for the cartas clash) counted from the moment the end
was **first seen** (`finDesde`), which restarts if `ocupado()` comes back. The
grace applies only to a game this tab watched live (`finVivo`) and never to an
abandono: opening a room that finished yesterday, or seeing your rival leave,
shows the result at once. The **fanfarria lives there too**, played once per
room, and only for a game seen live, when the cartel actually appears
(`finSonado`) — each screen used to play
its own `sonoFin` on the same repaint that decided the winner, so the victory
sounded before the move that won it. Worms is excluded: its frame has its own
ending music. The last point also has to be *visible*: a closed box pops in
(`.jg-caja-nueva`), a score that just went up bounces (`.jg-m-sube`, cuadritos
and órbita), and in órbita the launch itself is replayed before the cartel.

**A hidden tab does not get the cartel until it comes back.** The loser was
the one who never saw the ending: the winner is looking at the board when the
last move lands, the loser is usually in another tab waiting for their turn,
and every timer there — the grace, the replay, the flights — ran with nobody
watching, so the first thing on screen on returning was «Perdiste». So
`pintaFin` does nothing while `document.hidden` for a game seen live that did
not end by abandono (it resets `finDesde`), a document-wide `visibilitychange`
listener in `juegos-main.js` calls it again on return, and the screens that
animate keep the move they skipped (`pendiente` in `cadena.js` and `flip7.js`)
and play it on their own `visibilitychange` (`alVolver`) — so the grace is
counted from the moment the move was actually seen. The final scoreboard
reads `est.puntos` before `est.cuenta`: `redCadena` returns `puntos` with **0
for anyone `fuera` or `caido`**, because someone who abandons leaves their orbs
on the board and `cuenta` showed an eliminated player with their score from
before dying; `cadena.js`'s marcador does the same once the replay is over.

`juegos.html` carries the whole `.jg-*` stylesheet — unlike CSV·Scope this is a
plain page, not a generated `.dc.html` with nowhere to put it, so the skin
caches with the page instead of being injected on every load. Its header is a
**deliberate copy** of `informes.html`'s: the shared part is a dozen rules, and
a common file for that costs more than it saves.

**The room has an immersive mode** (⛶ in its header, `ponInmersivo` in
`juegos-main.js`): `html.jg-inm` turns `#pantalla` into a `position:fixed;
inset:0` layer with the site header hidden, and asks for real fullscreen
where the browser has it — iOS has no element fullscreen, so the class alone
has to be the whole effect. The chat becomes a background-less overlay in the
bottom-left corner whose messages fade out: each carries `--edad` (seconds
since `at`, from `fb.ahora()`) and a 10 s animation starts at
`-var(--edad)`, so an old message does not relight on repaint. 💬 or Intro
opens it to write, Escape closes it or leaves the mode. Leaving the room
always leaves the mode (`armazon`).

**Dark mode is one block at the end of that stylesheet**, every rule prefixed
`html[data-tema=oscuro]`. The prefix out-ranks the light rule without touching
it, so the light theme stays exactly as it was: when you add a light surface,
add its dark twin there too. The block redefines `--jg-ink`/`--jg-muted` and
adds a few `--os-*` surface and border tokens. It darkens only the chrome: page,
cards, rooms, chat, end-of-game panels, dialogs, tables, footers and the
Flip 7 history. The art keeps its own colours: the covers are already dark,
the Flip 7 table is felt, cards are white like real cards, and the Reversi
board is green. The attribute is set by a tiny inline script in `<head>`,
before first paint; waiting for the bundle flashed the light page first.
With nothing stored it follows `prefers-color-scheme`, live. The ☾/☀ button
(`wireTema` in `juegos-main.js`) stores an explicit choice in `jg.tema`, and
from then on that choice wins over the system setting.

**Voting someone out is a move, not a new mechanism** (`votacion` and
`mayoriaExpulsion` in `motor.js`). A vote is `{t:"voto", uid, contra}`, and
withdrawing it is another entry with `no:true`, so the log stays append-only
and the rules needed nothing new. `reducir()` runs `votacion(p)` **before**
any game reducer. The vote that reaches the majority of the *other* players
still in the room is rewritten, at read time and at its own key, as
`{t:"abandona", uid, expulsado:true, por}`. Every game already handles a
player who left. Votes that expel nobody are removed before the game reducer
sees them, so no game had to learn to ignore them. `est.votos` (who is voting
against whom) and `est.expulsados` (`[{uid, por, k}]`) come out alongside.
Order decides here too:

- a vote counts against the room as it is at that moment;
- a vote from or against someone already gone does not count;
- pending votes do not fire by themselves when the room shrinks.

With two players the majority is one vote, so expelling someone means
winning. That is why `pintaQuienes` in `juegos-main.js` offers the ⏏ button
in a duel only when the move is not mine and the board has not moved for
`VOTO_DUELO_MS` (90 s). The reducer cannot check that delay because moves
carry no time, which is the same price abandonar already pays. With three or
more players the button is always there. It is never shown to spectators,
against yourself, or against someone already out. The seat stays in the
header, struck through (`.jg-quien-chip.fuera`), and the fin cartel names who
was expelled and by whom (`.jg-fin-exp`). Circuit Breakers needs one extra
step: `worms.js`'s `reenvia()` reads the **raw** log to forward `abandona`
entries to the frame, and an expulsion is not in the raw log, so it also
forwards `est.expulsados`. Without that the expelled squad kept playing
inside the iframe. `tests/votos.test.cjs` covers the majority table, vote
withdrawal, votes that come too late, and each reducer treating an expulsion
as an abandono.

**Anyone signed in can watch a room** (spectator mode). The rules already
let everyone read `partidas/`; what was missing was a screen that did not
assume the viewer plays. `soyJugador()` in `juegos-main.js` gates `jugar()`
and `terminar()`. Every module gets `ctx.mirando`, and a spectator's
`secreto()` resolves `null` without touching `misPartidas`. Cartas is the
only screen that needed real work: a spectator sees the duel from the first
player's seat, with no hand (it is secret by construction) and every "tú"
replaced by a name. Flip 7's `cierre()` returns early for a spectator, which
otherwise re-armed its one-second timer forever. `anotar()` already skipped
non-members. For games in progress to appear in the lobby ("En juego
ahora"), each player's tab writes a small notice to `enCurso/<pid>` while the
game runs, refreshing it every five minutes (`enCursoToque`) and removing it
(`fb.quitaEnCurso`) when the game ends; the lobby queries only notices
newer than `EN_CURSO_FRESCO` (15 min), so a tab that died mid-game drops
out by itself. Nobody
has to listen to `partidas` as a whole, which would download every move log.

**Rooms close themselves after six hours without a move** (`salaInactiva`
and `ultimaActividad` in `motor.js`, `INACTIVA_MS`). The last activity is the
latest of the room's `at`, `toque` (the server time of the last move or join,
written by `tocaSala` in `juegos-main.js` at most every ten minutes per tab,
and by `fb.unirse`), each ficha's `at` and `fin.at`. Rooms from before `toque`
also count the `at` some moves carry (chess). Closing writes
`fin = {ganador: "", motivo: "inactiva"}` and then `estado = "fin"`
(`fb.cierraInactiva`). The rules let anyone signed in do that only when `at`
and `toque` are both six hours old, so nobody can close a live room that is
not theirs. Three places trigger it: the lobby, for waiting rooms (which it
also stops offering); a room on open, unless the board already says the game
is over (then the module closes it with its winner); and «Tus partidas»
(`revisaMias`), which looks at the header of every entry older than six hours
through `fb.resumenSala` (never the move log) and drops from the list any room
that is gone, closed or dormant. `anotar` skips `motivo: "inactiva"`: a room
that closed itself was not played and does not count for the ranking. Solo
club games (BBTAN, sortEm, the Sopa…) have no room and are untouched.
`tests/salas-dormidas.test.cjs` covers the arithmetic and `test-rules.mjs` the
rule.

**Every game has a manual** (`reglas.js`, the 📖 **Reglas** button). It is a
modal hanging off `<body>` in `position:fixed` at z-index 80 — above the fin
cartel (60) and `jg-modal-capa` (70), because the question «what did this card
do?» comes up exactly when the cartel is on screen. It opens from three
places: the room header (mid-game, which is when people ask), the ficha of
every game in the lobby (before opening a room — it opens on the variant
picked in the ficha's options), and a bar above the solo games' iframe (Mina
Club, Snake Club). Games with variants (ONO, Flip 7, cacho with or without
*siciliana*) get one tab per variant and open on the room's: whoever is
playing No Mercy need not read the whole classic first. The text describes
**what the engine does, not what the box says** — where this version departs
from the table game (ONO draws from private decks, Flip 7 does not shuffle)
the manual says what happens here. Change a rule in `motor.js` and change it
there too: a manual that lies is worse than none. Escape, the backdrop, ✕ and
«Entendido» close it, and focus goes back to the button that opened it.

**"Your turn" is in the tab title.** `meToca(est, uid)` answers for every game
(the escondite's hiding phase and the cartas commit are simultaneous, so there
it means "you still owe a move"), `avisaTurno` prefixes `● Tu turno ·` to the
title, and the `turno` chime plays **only when the tab is hidden** and only on
a change after the first snapshot — reopening a room where it is already your
turn should not ring.

`colabtex/src/fb-juegos.js` is the data layer, over three nodes **outside**
`projects/` for the same reason the reports are: a game belongs to the team,
not to anybody's document. Two rule facts shape it, and its header says so:
a move is written once and never rewritten, and **a `.write` granted on a
parent cannot be revoked by a child** — so `partidas/$pid` grants write only to
create the room or to let its host delete it, and estado, players and moves
each hang off their own child rule. A convenient `.write` at the top would have
let anyone rewrite a whole game, and no rule below would have stopped it.

The lobby queries only `estado === 'esperando'` (`orderByChild`, with its
`.indexOn` in the rules), which are exactly the games that do not have a single
move yet: listening to `partidas` whole would have pulled down the move log of
every game ever played. The clock comes from `.info/serverTimeOffset`
(`fb.ahora()`), because the escondite counts down to a specific instant and the
two computers' clocks do not agree.

**A new room is announced on Discord** (`juegos/discord.js`), with no bot
and no server: a Discord *webhook* that the host's own browser POSTs to
(Discord answers CORS for it) right after `crear()` in `juegos-main.js`.
Rematches are not announced, and neither is `localhost`. The webhook URL is
**not in the bundle**. It lives in `discord/webhook`, readable by anyone signed
in and writable by nobody from the web, and is pasted by hand in the console,
with an optional `discord/mencion`. So a leaked URL is fixed by swapping that
value, with no build. The message carries a link button (`style: 5`, sent
with `?with_components=true`, the only kind a plain webhook may send), and it
is retried without components on a 400. It never throws: a room that could not
be announced plays the same. `mensajeSala` is pure and tested in
`tests/discord.test.cjs`.

The same webhook announces a **club record that lifts someone onto the
podium** of its category (`anunciaPodio` / `mensajePodio`). `crearSolo`
receives `guardaConPodio` from `juegos-main.js` instead of `fb.guardarSolo`.
It reads the category **before** writing (`fb.leerSolo`) to learn the old
place, and it derives the table after the write with `conRecord` instead of
reading it again. It announces only when the transaction committed and the
place **improved** to 1–3: beating your own time while staying second is not
news. `ordenSolo` is the club table's own order (points, then time, then uid),
so the announced place is the one the club shows. No rules change was needed,
because `soloRanks` is already readable by anyone signed in.

**The new nodes need their rules published by hand** in the Firebase console,
exactly like the reports' (`firebase/CONFIGURAR-FIREBASE.md`). Until then
everything fails with `PERMISSION_DENIED`, and the lobby says so in plain
language instead of looking broken (`avisoReglas()` in `juegos-main.js`, and
the same in `ranks.js`).
