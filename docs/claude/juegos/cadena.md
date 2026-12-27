# Chain Reaction (cadena) — notes for Claude

Screen: `colabtex/src/juegos/cadena.js`; effects: `cadena-fx.js` (same folder); reducer in `colabtex/src/juegos/motor.js`. Room game of Juegos. The shared architecture (move log, `reducir`, rooms, fin cartel, votes, sound) is in `colabtex/src/juegos/CLAUDE.md`; logros/coins/ranking wiring in `docs/claude/juegos/perfiles-y-economia.md`.

**Chain Reaction (`cadena`) is decided by the reducer, and the screen only
retells it.** `redCadena` in `motor.js` resolves the whole chain when it
replays a move and keeps, in `ultima`, the board *before* the orb (`antes`)
and the list of **waves** (`ondas`, the cells that burst in each one);
`cadena.js` replays that list slowly, from `antes`, with `crOnda` — the very
function the reducer used — so what is animated can never differ from what
was decided. Rules that are easy to get wrong:

- **Waves are simultaneous.** Every cell that reached its critical mass (its
  number of orthogonal neighbours) bursts in the same wave; resolving them one
  at a time from a queue gives a different board, and the two browsers would
  have to agree on the queue order.
- **The chain stops as soon as no active rival has an orb left**, not when the
  board is stable: past that point the mover already owns every orb and a full
  board would loop forever. `CR_TOPE` (1000 waves) is only a safety net.
- **A player is out only after having played** and then reaching zero orbs —
  otherwise everybody but the first player would be out after move one.
- The seat decides the colour (`PALETA` in `cadena.js`, fixed), not
  `colorForUid`: in an eight-player board two nearly identical tones would make it
  unreadable, as in Reversi.

The move that wins is usually the longest chain of the game, so the fin
overlay **waits for the animation**: the screen exposes `ocupado()` and calls
`ctx.listo()` when the replay ends, and `pintaFin` in `juegos-main.js` does not
show the cartel while `ocupado()` is true. A hidden tab skips the replay and
paints the final board, and a generation counter (`gen`) cancels a replay that
a newer move made stale. Each orb is **three nested `<g>`s** (position → pop →
shake → spin) because a CSS `transform` animation *replaces* the element's
`transform` attribute: animating the group that carries the `translate` would
throw every orb to the corner of the board. A replay longer than `MAX_ONDAS` (60) jumps straight to the end.

## Effects (`cadena-fx.js`)

A canvas over the SVG board paints everything that lasts a moment: the orb
falling in, comets with trails, sparks, shock rings, lightning (from wave 3),
shards of the conquered colour, and the grid while it bends. The SVG stays the
board of record; `cadena.js` says *when* and *which cell*, `fx` says *how*.

- **The rAF loop runs only while something is alive** (`hayAlgo`). Never add an
  idle effect to the canvas: idle motion is CSS on the SVG (`jg-cr-late`, `jg-cr-arco`).
- **One grid at a time.** While waves bend it the canvas draws it and
  `.jg-cr-viva` hides the SVG's. `empuje` must be ~0 when a wave expires (0.95 s)
  or the grid jumps on the handover (the test pins it).
- **The canvas covers `.jg-tablero` by undoing its padding** (`left/top` of
  `.jg-cr-fx`, desktop and ≤600 px in `juegos.html`, plus phone in `celular.css`). Change that padding and those move too.
- **The camera moves `#crCamara`** (SVG and canvas together). `mide` straightens
  it, so mid-chain it only re-measures when the size really changed.
- **Time is real, not frames**: a slow machine skips frames but the chain lasts
  the same. Below ~35 fps `calidad` drops (fewer sparks, smaller canvas).
- **The winning chain has its own ending** (`remate`, ~2.6 s: slow last wave,
  implosion, supernova, fireworks) *before* `ctx.listo()`, so the fin cartel waits.
- `prefers-reduced-motion` keeps the flying orbs (they tell the move) and drops
  shake, bending, white flashes and most sparks.
- After the game ends the board keeps the winner's colour (`tiñe(turno || ganador)`).

Tests: `tests/cadena-fx.test.cjs`.
