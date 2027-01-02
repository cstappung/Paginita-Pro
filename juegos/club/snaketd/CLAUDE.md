# Snake Club 3D — notes for Claude

Solo Club game of Juegos (id `snaketd`, route `#solo/snaketd`). Shared club rules (anti-cheat proof, castigo, modo celular) are in `juegos/club/CLAUDE.md`; logros/coins/ranking wiring in `docs/claude/juegos/perfiles-y-economia.md`; volume in `juegos/audio/CLAUDE.md`; the proof in `docs/antitrampas/snaketd.md`.

**A snake on floating 3D islands that can jump.** The owner's brief (Dec
2026): jumps and weird things, **two modes, three map sizes, one standard
speed**. Do not add a speed selector or a third mode without asking her.

- **The id has no digits on purpose**: `juegoDeCategoria` (`/^club-([a-z]+)-/`)
  and the rules only take letters, so `snake3d` would never reach its verifier.
- Plain files, no build (`?v=snaketd-N` on all of them, also inside
  `juego.js` where it imports `mundo.js`): `motor.js` (UMD `SnakeTDMotor`,
  pure), `mundo.js` (three.js scene), `juego.js` (input, sound, HUD, proof),
  `estilo.css`. three.js is PRO HERO's vendored r160, through an import map.

## Engine (`motor.js`)

- Fixed tick `PASO_MS` = 125 for every mode and size. Integers only, one
  random state `E.az` (mulberry32, seed mixed with the account).
- **The body occupies cells in 3D** (`{x, y, z}`): a jump leaves the body
  arched, so passing over it and under it are both legal. Only an equal
  `x, y, z` bites. `PERFIL` holds the height steps of each jump: the normal
  one clears two cells and lands on the third, or crosses three of water.
- A step up needs a jump on the tick before; going down is free; trees are
  walls of height 9. A trampoline launches on the tick after stepping on it.
- **Style**: over/under passes light up to five lights, paid only with the
  next fruit. Paying them directly let a player farm points in circles.
- Isla = terrain only. Locura = the same maps plus a «rareza» every 4 fruits
  and a power every 3. The earthquake never moves a block with something on it
  or within 3 cells of the head.
- `MAPAS` are drawn as rectangles and mirrored by a half turn; the test
  checks symmetry, a clear start and that every floor cell is reachable.
- **Anything that changes how a game plays needs a new `PRUEBA_V`**, keeping
  the old one replayable: stored records are replayed from their proof.

## Screen

- A move is applied just before the next tick and recorded as
  `[Δtics, code, origin]`. Nothing on the screen may touch `E`.
- Two cameras (`C` / 🎥): from above, where arrows are map directions, and
  behind the head, where left/right turn relative to the snake and ▲ jumps.
  The engine always receives map directions.
- Touch: swipe turns, tap jumps, plus the bottom pad: a cross when upright,
  and the thumb can slide from one arrow to the next without lifting. The page lays itself
  out in fullscreen (`data-pleno-ajuste="no"`, `html.club-pleno`) and in phone
  mode (`html.club-inm`).
- **Music**: `snaketd-isla`, `snaketd-locura` (loops) and `snaketd-fin`. Both
  loops are at 120 bpm because a sixteenth note is then 125 ms, exactly one
  step: keep that if the tempo or the tick ever changes (a test checks it).
- `window.__snaketd` (`estado`, `motor`, `rareza(id)`, `toca(f)`) is a test
  hook: a game touched by it is never sent to the ranking.

Six tables, `club-snaketd-(isla|locura)-(chico|mediano|grande)`. Each record
pays 1 coin per 50 points (`extraRecord`). Guest scores pass to the account
(`DE_INVITADO`).

`?repite=1` (`window.__repite` in `juego.js`) replays a proof for the admin's videos (`juegos/club/CLAUDE.md`, «Repeticiones»).
