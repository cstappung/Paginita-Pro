# El Topo — notes for Claude

Screen: `colabtex/src/juegos/topo.js`; minigames in `colabtex/src/juegos/topo-mini.js`; reducer (`redTopo`, `auditaTopo`, `equiposTopo` and the `*Tp` helpers) in `colabtex/src/juegos/motor.js`. Room game of Juegos (4–10 players). The shared architecture (move log, `reducir`, rooms, fin cartel, votes, sound) is in `colabtex/src/juegos/CLAUDE.md`; logros/coins/ranking wiring in `docs/claude/juegos/perfiles-y-economia.md`.

**What it is.** A social-deduction game in the Among Us family, played in
simultaneous rounds on a 3×3 plant (`TP_SALAS`). Technicians do their tasks
(one local minigame per room, `TP_MINIS`). One topo (two with 7+ players if the
host picks it) attacks, sabotages the Generator and fakes tasks. **The twist:
nobody sees who was where. After each round only the counts are public**:
people per room, tasks per room, and whether there was an attack, where and
from which room. Players then argue from their own memory of where they stood,
using the bitácora (the per-room count table with your own path marked).

**Hidden information without a server**, all in `motor.js`:
- **Roles** are dealt with SRA mental poker, reusing Presidente's helpers
  (`mezclaPr`/`quitaPr`/`abreManoPr` on the 384-bit prime). The stages are
  `reparto` (mezcla in seat order, then quita), then `rolTp`.
- **Actions and votes** are a secure aggregation. Each player's vector
  (`formaTp`, mod 2^32) is masked with PRF words from pairwise DH secrets
  (`parTp`, with `pk` stored in the room via `fb-juegos.js` `secreto()`). The
  masks cancel in the sum.
- Each vector travels **commit then reveal**: `{t:"c"}` carries the
  XOR-encrypted vector and `{t:"v"}` its phase key. That way nobody can choose
  after seeing the others.
- The **phase id** `f` = type (`a`/`v`/`k`) + round + `.` + epoch. Any
  departure bumps the epoch and restarts the open phase, because the masks of
  someone who left would never cancel.
- **Census** (`k`): after an ejection every alive player sends one "am I a
  topo" slot. Only the sum is published, which tells whether the ejected
  player was a topo.
- **Attacks**: the victim's own client answers `{t:"cae"}`. They fall only if
  they are a technician in the topo's room or an adjacent one (`alcanceTp`).
  The rules for when an attack is allowed are `frioTp` (no attack in round 1
  or right after a death) and `sabotajeTp`.

**Honest limit, stated in the manual.** During play a lying client can send a
bad vector or deny a hit. That is only caught **at the end**: every seat
reveals `{t:"s", sem, sal}` and `auditaTopo` replays every deal step, vector,
vote, census slot, move (`puedeIrTp`, vents only for topos), task and `cae`.
The fin cartel waits for the seeds (`ocupado()`, at most `ESPERA_SEMILLAS`)
so the audit runs before it shows.

**Ending.** The winner is a team, `eq:topos` or `eq:tecnicos`, resolved by
`ganoEn` → `equiposTopo(p)`. The motives:
- `tareas`: technicians fill the task bar.
- `limpio`: all topos ejected.
- `mayoria`: topos ≥ technicians.
- `generador`: the sabotage was not repaired within `TP_PLAZO` rounds.
- `abandono`.

The robot balance from the tests is about 60% topo wins with random robots and
about 10 rounds a game. Raising `TP_PLAZO` or narrowing `alcanceTp` shifts it a
lot. Simulate again before tuning either.

**Traps.**
- `motor.js` is loaded by the test inside a vm with `export` stripped. Any new
  `const` the test needs must go in its `Object.assign` list.
- `redTopo` is memoized in a WeakMap keyed on `p.jugadas`. Never mutate the
  log object.
- The minigames are purely local and decide nothing. A completed one only
  enables «hice la tarea». Input after completion must stay ignored (the
  `acabada` flag and the guards in `calibrar` and `secuencia`); without them a
  late click threw on a removed node.
- The CSS (`.jg-tp-*` in `juegos.html`) is always dark and has no dark twin on
  purpose.
- Changing a rule means changing `reglas.js` and `reglas-ejemplos.js` too.

`tests/topo.test.cjs` covers:
- the map (neighbours, vents);
- the masks cancelling in the sum;
- robot games for 4–10 players (meetings, secret votes and census included)
  that end with a team winner and a clean audit, with more than one ending
  motive;
- the audit catching a forged task and a victim who refuses to fall;
- a departure mid-game (the epoch bump);
- a room vote-out handled as an abandono.
