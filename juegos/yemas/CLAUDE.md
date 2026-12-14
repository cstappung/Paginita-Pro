# Yemas — notes for Claude

Room game of Juegos. The shared architecture (move log, `reducir`, rooms, fin cartel, votes, sound) is in `colabtex/src/juegos/CLAUDE.md`; logros/coins/ranking wiring in `docs/claude/juegos/perfiles-y-economia.md`. The room postman is `colabtex/src/juegos/yemas.js`.

**Yemas (`yemas`) is a first-person shooter in an iframe, and the log only
carries deaths.** `juegos/yemas/` is its own document (Three.js from
jsDelivr through an import map, ES modules whose `?v=` lives only in that
import map, physics, bots) and `colabtex/src/juegos/yemas.js` (`crearYemas`)
is the postman, like Circuit Breakers'. Four things hold it together:

- **A death is one entry, written by whoever died**: `{t:"muere", uid,
  por, a, cab}`. `redYemas` counts `bajas`, `muertes`, `cabezas` and kill
  streaks from those, and the first to reach `meta` (10, 15 or 25, the
  room's `meta`, clamped by `metaYemas`) wins; the state freezes on that
  entry. A kill credited to oneself, to an intruder or to someone who left
  adds a death and no kill. Nobody can write a kill for themselves: the
  honest limit, said in the manual, is that a modified client could refuse
  to die.
- **Movement goes browser to browser, not through the database.** The
  frame publishes its state about twelve times a second, and the postman
  sends it over a WebRTC data-channel mesh (`juegos/malla.js`, `voz.js`'s
  sibling, signalled through the same kind of mailbox at
  `vivo/<pid>/rtc`, `fb.senalMalla`). Through RTDB this was N² downloads at
  12 Hz, with the zombies director's `zb` at 2–3 KB each, and it used up
  the daily download quota. The channel is unordered with no retransmits
  (an old state is worthless once the next one is out), negotiated with
  `id: 0` on both sides, and each attempt carries a number `k`, so ICE
  candidates from a dropped attempt are ignored. The offerer re-offers on
  failure (4 s after a channel that had opened, backing off from 10 s for
  one that never did). Spectators connect to players only. «Healthy» means
  the channel is open and the connection is not cut, not «something
  arrived recently»: a hidden tab stops sending but stays healthy, as its
  database entry used to stay.
- **There is no database fallback, on purpose.** An earlier version kept
  `vivo/<pid>/y/<uid>` as a backup for pairs without a channel, and
  listening to it was exactly what drained the quota. It is gone from the
  client, and the rules refuse any write there (`y/$u` `.validate: false`,
  deletes still allowed to clean up old leftovers), so not even a stale
  cached client can bring it back. `juegos/yemas-red.js` (pure, tested by
  `tests/yemas-red.test.cjs`) decides the rest:
  - **A pair without a channel is served by a third peer.** Every peer
    announces, once a second and whenever a channel changes, whom it has a
    healthy channel with (`{y:"ok", l}`). States travel as `{y:"e", o, e}`.
    When the state of O reaches me *directly* and a peer T I am connected
    to has announced it lacks O, I forward it to T, but only if I am the
    lowest uid among the peers connected to both (`destinos`). Two who both
    think they are the chosen one just send T a duplicate, which the `q`
    drops. Only direct states are forwarded, so it is one hop and never
    loops. Spectators relay too.
  - **With nobody in common there is no way to see each other** (a duel
    between two networks that refuse a direct connection). The room says
    so above the frame after `AVISO_MS` (`inalcanzables`, `pintaRed` in
    `yemas.js`), and tells apart someone who left the mesh («no está en la
    partida») from a network problem.
  - The frame sees, per egg, the highest `q` (a per-sender counter that
    only grows), direct or relayed. It stays visible while there is a path
    (a direct channel, or a connected peer announcing one) and for
    `PUENTE_MS` after losing it. A closed tab loses every channel, which is
    how zombies still change director.
  - Before leaving, states are **thinned** (`adelgaza`): hits travel only
    their first `VIDA_GOLPE` ms, and `s`/`n`/`x2` only their first
    `VIDA_SUCESO`. A single burst used to ride every state at 12 Hz until
    the next one. `ep` is never thinned, because the frame removes the
    spatula when it is missing.
  - Packets without `y` come from the previous version (a bare state) and
    count as the sender's own.
  - `rtc` has its own rule, so a spectator can sign up and sign its
    messages (`de === auth.uid`). Until the rules are re-published, a
    spectator cannot join the mesh and sees nothing.
- **Hits have no channel of their own.** Each egg's state carries its last
  eight hits (`g`, `[id, target, damage, head, weapon]`, ids from
  `Date.now()` so a reloaded tab keeps climbing) and each frame applies the
  ones naming it that it had not seen. The first state seen from a player
  only sets the watermark, so joining mid-game never replays old hits. That
  is what let the whole game ride on `vivo` without a rules change there.
- **The frame is configured once the room has started**, with the seats in
  order (the seat decides the shell colour, `PALETA` in `juegos/yemas/js/red.js`),
  and gets the reducer's scoreboard on every repaint plus each `muere` once,
  by key, for the kill feed; the first batch is flagged `viejas` and not
  announced.

**Four variants over one reducer** (`variante` in the room, not `modo`,
which the rules whitelist): `todos` (free-for-all), `equipos` (team
deathmatch), `bandera` (capture the flag) and `zombis` (co-op waves, below). Teams are by seat parity
(`equiposYemas`), so a room splits itself evenly as it fills. The room picks a
`largo` (short/normal/long) rather than a number, because one select cannot
change its options by another; `YM_LARGOS` turns it into 10/15/25 kills,
20/30/50 team kills or 1/3/5 captures, and a room from before, with only a
`meta`, still reads it. In capture the flag **the flags are game state, so
they go in the log**, written by whoever touches them: `{t:"toma", b}`,
`{t:"devuelve", b, auto?}`, `{t:"captura", b}`, plus the carrier's `muere`
with `x`/`z` to drop it where they fell. The log's order settles two players
grabbing at once. A capture needs your own flag at home, and a dropped flag
goes home when a teammate touches it or, after 25 s, when any teammate's
frame sends `auto`. Bases are `YM_BASES` in `motor.js` and `BASES` in the
frame's `mundo.js`, which must agree. There is no friendly fire (the frame
skips teammates in the raycast), and each team spawns in its own half.

**Zombies (`zombis`) are moved by one player's frame, the director**
(`juegos/yemas/js/zombis.js`, wired in `main.js`). There is no server to
run them, so the first seat still in the room whose egg is visible in `vivo`
simulates them (`director()`). If that tab closes, its `vivo` entry goes
with `onDisconnect` and the next seat takes over from the last `zb` it saw
(`adopta`). Two frames may both direct for a moment while that settles; the
cost is a stray bite, not a broken game. Seven things hold it together:

**Zombies rooms are ranked apart, by map and by round.** `anotar` in
`juegos-main.js` does not write `ranks/yemas` for a `zombis` room: it calls
`fb.guardarSolo("yemas-zombis-<mapa>", …)` with `puntos` = the round
reached and `tiempo` = the game's length, so the table orders by round and
then by time. `ranks.js` shows it as **Yemas zombis** (`EXTRA.yzombis`, in
the «En sala» group) with a «Mapa» row. The `soloRanks` regex was widened,
so the rules must be re-published.

**A team win is `ganador: "eq:rojo"`**, and `ganoEn(p, ganador, uid)` in
`motor.js` is the one place that knows it includes the whole team. `anotar`,
`pintaFin` and logros' `contexto` ask it instead of comparing with the uid,
so the ranking gives the win to every member. `nombreDe` says «el equipo
Rojo».

**Voice chat is WebRTC between browsers** (`juegos/voz.js`, generic, used by
`yemas.js`). It is a mesh with no media server, and the database is only
the signalling mailbox, `vivo/<pid>/voz` (`fb.senalVoz`): `en/<uid>` holds
each person's session while they are in, and `b/<uid>/<push>` holds the
offers, answers and ICE candidates sent to them, deleted on read. Both are
removed on disconnect. Three rules keep it simple. The lower uid of each
pair offers, so there is no glare. Every message carries the sender's and
the recipient's session, so leftovers from a reloaded tab are ignored. ICE
candidates that arrive before the offer wait in a queue. The mic is
push-to-talk on V by default, or open; the frame forwards the V key
(`hablar`) and paints who is talking (`voces`, measured with an
`AnalyserNode` in the room page). Only STUN is configured, with no TURN, so
two networks that refuse a direct connection (some mobile carriers) do not
hear each other; the bar strikes that name through in red rather than
staying silent. Because it all lives in `vivo`, **no rules change was
needed**. `voz.js` takes the mailbox as a parameter, so it was tested with
three instances in one page over real `RTCPeerConnection`s, a fake mailbox
and oscillators as microphones.

**The voice outlives the game, not the room.** At `fin` the postman deletes
only the eggs (`fb.borraYemasVivo`, `vivo/<pid>/y`) and keeps the voice.
`vivo/$pid/voz` has its own rule that lets players write after `fin` (a
child grant, OR'ed with the parent's), so a reconnection still signals.
Leaving the room (`destruir`) is what hangs up. Whoever was in the voice
has the room's pid in `sessionStorage` (`yemas.voz`), and the postman
re-enters by itself in a reload of the same room or in the rematch
(`p.origen`). A re-entry without a gesture can leave remote audio
blocked, so `voz.js` retries `play()` on every level check and it sounds
from the first click anywhere, the game frame included. The rules must be
re-published for the after-`fin` part; until then, established
connections keep talking and only new signalling fails.

## More detail: `CLAUDE-DETALLE.md` (not auto-loaded)

These parts were moved to `CLAUDE-DETALLE.md` next to this file to keep the context small. Never Read it whole: `grep -n` a word from the list, then Read just that part with `offset`/`limit`. New delivery notes and long explanations go there; this file keeps only what every edit needs.

- The zombies ride the director's own state
- Shots at a zombie are ordinary hits
- Points live in each frame
- What is bought is the map's
- Rounds and falls are game state
- Before falling there is a last stand
- A fallen player waits for the round
- Zombies walk the map's graph
- Every round is harder, slowly
- Something new arrives every few rounds until past round 30
- A zombie's shape is what gets shot
- The zombies maps are Black Ops' five, as data
- The map is chosen with the room
- What belongs to the room rides the director's `zb` too
- A non-director asks with a zero-damage hit to `p:<what>`
- Perks need the power
- Each dead zombie leaves a green fried egg
- Power-ups
- Zombies collide with players
- Every map is checked by walking it
- The maps carry the originals' landmarks
- In the team variants each player picks a team
- Grenades
- Self-destruct
- Explosions are measured at three points of each egg
- The arsenal
- The golden spatula
- Grenades are a loadout
- Skins
- Sprint and slide are the frame's alone
- A death leaves a fried egg
- Fullscreen is the frame's
- Looks and sound (the «less blocky» pass)
- First-person weapons are `mano.js`
- Other eggs carry their weapon
- Graphics
- Audio is positional
