# PRO TAMAGO GAME — notes for Claude

Solo Club game (id `tamago`, «tamago» is Japanese for egg): drop eggs into a
nest, two equal eggs merge into the next of eleven. Shared club rules are in
`juegos/club/CLAUDE.md`. Plain files, no build (`?v=tamago-N`).

- `motor.js` (UMD `TamagoMotor`, pure): position-based physics, fixed 60 Hz
  steps, each egg is three circles. **Only + − × ÷ √** (and `Math.imul` for the
  RNG): a `Math.sin` or `Math.random` would make replays differ between
  browsers and reject honest records.
- **Changing any number in `motor.js` breaks the replay of saved games and of
  stored proofs**: bump the proof `v` in `juego.js` and the verifier.
- `arte.js` (canvas, sprites cached per scale), `sonido.js` (WebAudio; also
  renders offline for review), `juego.js` (loop, input, save, report).
- `fuente/hacer.py` builds the game's own fonts: «Tamago Pío» (titles, small
  caps) and «Tamago Pío Texto» (thin, real lowercase, body text). Both
  `.woff2` are committed; add a missing glyph there and run it.
- Eggs are bottom-heavy (`BAJA` in `motor.js`): (x, y) is the centre of mass,
  the drawing sits `BAJA·r` above it. With a centred mass every egg toppled
  and rolled 50–135 px away from where it was aimed.
- A resting egg falls asleep (`DORMIR`/`CERCA`/`IMPACTO` in `motor.js`) and
  only wakes on a real hit, any merge or a shake. Without it small eggs
  rocked in place forever.
- Mass is proportional to `r`, not to area: with `r²` big eggs crushed small
  ones into each other (up to 35 px, visible).
- The combo follows the eggs (`cad`/`nacio`), not a global clock: with a
  clock, dropping fast made it climb past 30.
- On a phone the game stays immersive on pause and game over (unlike other
  club games): leaving it pushed «Otra partida» off screen. «Ver
  clasificación» leaves it.
- It has its own ⛶ layout (`data-pleno-ajuste="no"`): the common zoom
  overlapped the canvas with the scorebar.
- One table, `club-tamago-puntos` (score; time = simulated ms). Proof
  `{v, s, u, j, n, a, w, fin}` replayed by `solo/verifica/tamago.js`
  (`docs/antitrampas/tamago.md`). `tests/tamago.test.cjs`.
