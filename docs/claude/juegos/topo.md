# El Topo — notes for Claude

Screen: `colabtex/src/juegos/topo.js`. Map data: `topo-planta.js`; collisions and line of sight (pure): `topo-mapa.js`; all the drawing files and the minigames are listed in `topo-rediseno.md`. Reducer (`redTopo`, `auditaTopo`, `equiposTopo` and the `*Tp` helpers): the end of `colabtex/src/juegos/motor.js`. Room game of Juegos for 4–10 players. The shared architecture (move log, `reducir`, rooms, fin cartel, votes, sound) is in `colabtex/src/juegos/CLAUDE.md`. Tests: `colabtex/tests/topo.test.cjs`.

**Module map:** `topo-rediseno.md` says what each file is, the art rules (hand-drawn champis in a garden), the visible words and how missions work; read it before touching El Topo. Below, «technician» is the role key `tecnico`, which players see as **champi**, and «generator» is the frasco de luciérnagas.

**What it is.** A real-time social-deduction game in the Among Us family, on
a walkable top-down map: La Huerta de Abajo (`TP_PLANTA`, 64×46 tiles of
`TP_TILE` px). It has twelve rooms with loops, bottlenecks and dead ends
around La Gran Sopa (`comedor`) and its emergency button, 22 task stations, three tunnel networks for the topo, the
light panel and the two generator panels. Each player walks with WASD, the
arrows or a touch joystick, and sees only a visibility polygon (`vistaTp`,
ray-marched on the tile grid; furniture blocks movement but not sight).
Technicians do their tasks (local minigames). One topo, or two with 7+ players
if the host picks it, attacks, hides in tunnels, sabotages and fakes tasks.
(It was a turn-based, count-only game until 2026-12-06. The user wanted a
walkable map, so it was rewritten with the same game id `topo`.)

**The characters are mushrooms**, one species per colour, and the topo is a
mole in a mushroom suit. Do not draw a visor, a backpack or a bean-shaped
body: that is another game's look, and this game must keep its own.

## What travels where

- **Positions never touch RTDB.** They go over the room's WebRTC mesh
  (`malla.js` + `crearDirecto` from `yemas-red.js`, the same mesh Yemas
  uses). `mandaEstado` sends `{x, y, d, dr, a, m, g, tn, cm, tr}` at most
  every `ENVIO_RED_MS` (`dr` 4-way facing, `a` current `TP_ANIM`, `cm` =
  watching the cameras). `leeOtros` smooths what arrives. A peer without a direct
  channel shows up in `.jg-tp2-red`.
- **Mesh messages use `y` as the type key** (`y:"mata"`, `"cae"`,
  `"nocae"`). So a coordinate can never be called `y` in them: the attack
  carries `px`/`py`. A literal with `y: "mata", …, y: coord` silently
  dropped every attack, and only the browser harness caught it.
- **The move log** (`partidas/<pid>/jugadas`) holds only what decides the
  game: the deal, the census, deaths, meetings, votes, repairs and seeds.
  Every entry carries `at: Math.round(ahora())`. The rules validate it
  against server time (now−8 s … now+3 s; `topo` is in that list in
  `database.rules.json`). The reducer's clock is `S.reloj = max(prev, at)`,
  and `avanza(t)` fires the timed transitions: meeting end, expulsion card
  end, and the generator melting.

## Hidden information without a server

- **Roles** are dealt with SRA mental poker, reusing Presidente's helpers
  (`mezclaPr`/`quitaPr`/`abreManoPr`). The `reparto` stage takes one step
  per seat, each written by `automatismos()` in that seat's tab. Then
  `rolTp(est, uid, secreto)` gives each player their role.
- **The census** (`{t:"c", f, v}`) runs every `TP_T.censo` (5 s), written by
  each participant's tab. The vector `vectorTp` is
  `[tasks done, topo alive, is topo, lights, generator, derrumbe door+1,
  radio]` (`TP_L` = 7; changing it breaks open games, so press «Exigir esta
  versión»). Sabotage priority when several are wanted: gen > luces > radio
  > derrumbe.
  It is masked mod 2^32 with pairwise DH words (`mascaraTp`, `pksTp`), so
  only the sum is public. That sum drives the task bar
  (`progreso/total`), the number-based win and the start of a sabotage.
  The sabotage start is what keeps the saboteur hidden. A census during
  which someone died or was ejected is `sucio`: it updates the bar but not
  the topo count. Anyone leaving bumps `epoca` and reopens the census,
  because a missing mask would never cancel.
- **A kill is peer-to-peer.** The topo sends `{y:"mata", n, px, py, tr}`
  to the victim only. The victim's screen checks the distance and the
  tramo, then writes `{t:"muere", uid, x, y, por}`. `por` is the attacker's
  seat sealed with the victim's key (`porTp`/`abrePorTp`), so the log never
  says who killed. A topo victim answers `{y:"nocae"}` instead: topos do not
  know each other and find out this way.
- **Seeds are revealed** at the end, and also by a player who is voted out.
  The expulsion card then says what they were.

## Rules of play (engine)

- **Timings** live in `TP_T`, but the reducer reads `S.tt = tiemposTp(p)`
  (room options `enfria` 15/22/30 s and `votacion` 30/60/90 s change it):
  - the first kill needs `enfria0` (12 s) into the tramo, then `enfria`
    (22 s) between kills;
  - the button opens after `boton` (15 s), and each player has one press
    per game;
  - a meeting has `charla` (15 s, votes refused before it) inside `reunion`
    (80 s);
  - the expulsion card lasts `expulsion` (7 s);
  - a sabotage can start only `inicio` after the tramo starts, and
    `sabEspera` after the last one ended;
  - the generator gives `gen` (40 s); a `derrumbe` lasts `derrumbe` (25 s).
- **Tasks.** `misTareasTp(llave, T, estaciones)` gives the common station
  to all, long pairs (`larga`/`paso`; 1 pair if T≥4, 2 if T≥8) and short
  ones; `antesTp` locks a step 2 until its step 1 is done. `T` is 4/6/8
  (`tareasTp`, default 6).
- **Meetings.** `{t:"reunion", uid, cuerpo?}` with a body, or with the
  button. Not with the button during a generator sabotage. A meeting
  cancels any sabotage and clears the bodies. Votes `{t:"vota", uid, a}`
  are public, decided by plurality; a tie or a skip expels nobody. The
  meeting closes when every living player has voted, or at `hasta`. The
  next move after the card opens a new tramo, and `nuevoTramo()` sends
  everyone back to `salidaTp(seat)` around the table.
- **Sabotage.** `luces` shrinks the technicians' sight to
  `TP_VISTA.apagon` until someone writes `{t:"repara", s:"luces"}` at the
  light panel (minigame `linternas`). `gen` needs two **different**
  players to hold panel 0 (Frasco) and panel 1 (Pozo). Each one writes
  `{t:"repara", s:"gen", p}` after the `mantener` minigame (2.6 s of
  holding). Otherwise it melts and the topos win. `radio` hides every
  technician's task list and bar until `{t:"repara", s:"radio"}` at
  `TP_MAPA.radio` (`zumbido`). `derrumbe` closes door `puertas[puerta]`
  (blocks walking and sight via the `cerradas` Set) until it times out in
  `avanza` or someone digs it (`{t:"repara", s:"derrumbe"}`, `cavar`).
  The audit flags a technician census asking for any sabotage.
- **Win reasons** (`RAZONES` in `juegos-main.js`):
  - `tareas`: the bar is full;
  - `limpio`: no topo left;
  - `mayoria`: topos ≥ technicians, from a clean census;
  - `generador`;
  - `abandono`;
  - `eterna`: the move key reached `TP_MAX_JUGADAS` (9800), because keys
    only sort up to 9999.
- **The audit** (`auditaTopo`, shown on the fin panel) replays every
  revealed seed. It checks the deal, every census (role-consistent,
  monotonic tasks, sabotage only from topos) and every kill (`por` opens to
  a living topo, spacing ≥ the cooldown with a 2.5 s margin). Codes:
  `oculta, reparto, censo, tarea, sabotaje, ataque, espera, cae`.

## Honest limits (say them, do not hide them)

- The fog is client-side. Positions arrive at every peer, so a modified
  client can see everyone. Nothing short of a server fixes that.
- Movement is not verified. Cheating on tasks, sabotage or kills is caught
  only by the end-of-game audit, not prevented.
- A peer with no direct WebRTC path cannot be seen or attacked
  (`malla.sano`). The screen says so.

## Screen notes

- **All the El Topo CSS lives in one block of `juegos.html`** (`/* ---------- El Topo ----------` up to Garabato). A merge that took main's `juegos.html` (9f66780) silently swapped it for the pre-redesign block: giant icons, no task or meeting cards, a game that looked broken. When merging, resolve only the `?v=` stamps; `topo.test.cjs` now fails if a `jg-tp2-*` class used by `topo*.js` has no rule.
- `topo-escenario.js` bakes the static plant into 12-tile chunks at the
  canvas's exact scale and blits them unscaled (scaled `drawImage` of the
  chunks tripled the frame cost); a zoom change rebakes. Keep it that way.

- Meeting and expulsion are a full-scene layer from `topo-reunion.js`
  (portraits, room chat `chat/<pid>` filtered to the meeting, optional
  voice, falling vote chips, speech bubbles, then the worm scene). Intro,
  attack and end are `elenco.escena` drawn every frame on a canvas inside
  `.jg-tp2-capa`; a click skips.
- Camera zoom is fixed per screen shape (rounded to 1/8) on purpose: the
  painted plant rebakes on every zoom change.
- One canvas (scene) plus a fog canvas composited with `destination-out`;
  a 1/8-scale memory canvas keeps visited areas in penumbra.
  The DOM HUD is split into zones (`data-z`: tareas, alerta, lugar, rol,
  toast, botones, capa, final) and repainted by signature at most every
  120 ms.
- `.jg-tp2-capa` has `display:flex`, so it needs its explicit
  `[hidden]{display:none}`. Without it the empty, half-transparent layer
  dimmed the whole game.
- The task list is a `<details>`. It starts folded below 600 px, and its
  state is kept in `firmas.listaAbierta` (a `toggle` listener), because the
  HUD is rebuilt when a task changes.
- Tasks done are kept in `localStorage` under `jg.topo.<pid>.<uid>`, so a
  reload does not lose them. The census is what counts them.
- Spectators and ghosts see the whole map (`veTodo`). Spectators join the
  mesh but send nothing.
- Keys are captured only while `juego()`, and never in form fields:
  E/Space use, Q attack, R report, F sabotage, M map, G and 1–4 gestures, A/D or ◀▶ to change
  holes inside a tunnel. Minigames capture their own keys first
  (`topo-mini.js`, capture phase).

## Testing

`tests/topo.test.cjs` covers:
- the map: every station inside a room, tunnels and spawn points free,
  walls stopping both movement and sight;
- census masks cancelling, and the `por` seal round trip;
- full robot games driven by a simulated server clock, with a clean audit
  and both teams winning;
- the generator melting;
- the audit catching a lying census, a technician's sabotage, a
  technician's kill, a broken seal and tasks from a topo;
- meeting timing, someone leaving mid-game, and a room vote-out counted as
  abandono.

Drawing and missions are tested there too, and the browser bench plays whole
games against robots: see `topo-rediseno.md`.
