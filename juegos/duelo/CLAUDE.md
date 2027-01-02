# Mundos Partidos (id `duelo`) — notes for Claude

A 2.5D fighting game in the style of Dragon Ball (FighterZ camera, cel
shading), born from the owner's promo video «Team Crupier o Team Payaso». It is a
**first test with two characters**: `beta: true` in `SOLOS` (`bots-duelo`), so
only beta testers and admins see it in the lobby. The page itself opens for anyone
with its address. Everything must look like the video: violet night fair, flat
fire auras in two bands, black-and-white ink frames, full-screen tints, the
floor split in two (carpet | checkerboard).

**To publish it**: delete `beta: true`, set today's `alta`, change the list in
«lo que está en beta» (`salon.test.cjs`), and add its slide to Novedades.

## Files

| What | Where |
|---|---|
| Rules, robots, move data. Pure, deterministic, 60 steps/s, runs in Node | `juegos/duelo/motor.js` |
| Loop, modes, options (`localStorage duelo.op`) | `colabtex/src/duelo/main.js` |
| HUD and menus | `interfaz.js` + `juegos/duelo/estilo.css` |
| Keyboard, pads, touch → button mask | `control.js` |
| Joins everything seen; engine events → effects (`suceso`), lasting things (`sigue`) | `vista.js` |
| Particles, rings, lightning, beams, projectiles | `efectos.js` |
| Fire auras (screen-space simulation that travels with the body) | `aura.js` |
| Props: chip, dice, box, bumper car, mallet, everything in the fatalities | `cosas.js` |
| Colour swooshes of fast fists and feet (automatic, by speed) | `estelas.js` |
| Bloom, tints, speed lines, ink frames | `post.js` |
| The three places (feria, islas, espacio) and the crack | `escena.js` |
| Body shader, hair and cloth physics, awakened extras, ghosts | `personajes.js` |
| Body meshes and bones; the 7 faces | `cuerpos.js`, `caras.js` (+ `mallas.js`) |
| ~80 poses per fighter; `SERIES` = poses of each chain step | `poses.js` |
| Shots | `camara.js` |
| Synthesized effects and the three songs | `sonido.js` |
| Tests | `colabtex/tests/duelo.test.cjs` |

`npm run build:duelo` bundles `src/duelo/main.js` → `juegos/duelo/duelo.js`.

## Rules to keep

- **The engine never sees the screen.** `paso(est, maskA, maskB)`; no
  `Math.random`, no clock. Everything visual comes from `est.ev` (cleared each
  step) or from reading the state. Same seed + same masks = same fight: that is
  what an online room would need.
- A robot is given the state and returns a mask. It never touches life or energy.
  After changing a move, check both fighters stay even and the levels still differ
  (the test plays 16 fights).
- No repeated button may trap the rival forever (the third homing dash of a combo
  ends it; a test mashes every button).
- **Chains** (`LUCHADORES[id].cadenas` + `series`): a sequence of G/F presses that
  connected (`f.sec`) starts state `serie`, a script of timed hits (`pasos`: time,
  place relative to the rival, damage, launch). Each once per combo (`f.usadas`).
  The rival can only leave with the escape. `noMata`: only the last hit may kill.
  `SERIES` in `poses.js` needs one pose pair per step (a test counts them).
- Side specials: `adel` / `retr`. What stays on stage lives in `est.cosas`
  (`pasoCosas`); `cosas.js` draws it. Die numbers come from the engine's `azar`.
- **Fatality**: at the match-deciding K.O. the phase is `remate` (rival `mareado`,
  `REMATE` steps); final or power starts `est.fatal`. Positions and moments are in
  `pasoFatal` / `HITOS`; shots in `tomaFatal`, acting in `fatal` (`poses.js`). The loser
  ends in state `fuera` (invisible). No blood: they are toys. `ensayaFatal` rehearses
  it in practice. «Golpes» (`ui.golpes`) is written from the engine's own data.
- **Middle hits of a chain are light** (`especial`, case `golpe`): when each one
  had the full effect the screen went white and nobody could be seen.
- **Auras**: `vista.llama` gives the body centre (from bones) and how much the fire
  travels with it. Smoke left in place trailed metres behind a dash.
- Add a move: data in `LUCHADORES[id].golpes` (or `PODERES`), its pose in
  `poses.js`, its event in `vista.js`, its sound in `sonido.js`.
- **Nothing may be white for long.** The scene is HDR: bloom starts at 1.12.
  Cores over ~1.8, additive rings or sprites spawned every frame burn the picture to
  white and the colours of the video are lost. Colour first, a thin white core.
- Flashes: every strong flash goes through `post.impacto` / `post.destello` /
  `post.tinte`, because «Menos destellos» (`suave`) tames them there. It is on by
  default with `prefers-reduced-motion`.
- The view shifts (`setViewOffset` in `vista.dibuja`) so that neither the menu nor
  the touch buttons cover the fighters. The HUD's energy bars move to the top on touch.
- The canvas is replaced when quality changes (`rehace`); never keep the old one.
- Resolution drops by itself when frames take too long (`vista.ritmo`).
- Key tables live in `TECLAS`; two players on one keyboard must not share any.
  «Final» without full energy awakens when that is possible.
- `mando.js` only moves the cursor in menus; pads are read directly in `control.js`
  because it must know which pad is whose.
- The menu's fight is the real game played by two robots, silent (`oreja`).

## Looking at it

`index.html?prueba` exposes `window.Duelo`: `Duelo.para = true` stops the clock;
`Duelo.pelea(mode, [ids], [humanA, humanB], level)`;
`Duelo.avanza(n, maskA|null, maskB|null, draw)` (null = robot). Without a graphics
card, call `readPixels` every few frames or a screenshot times out.
The cover: `npm run portadas -- duelo`.

## Not done yet

Online room, ranking, coins, logros, more fighters, mirror matches (needs a
second palette), voices. Fonts: Dela Gothic One and Barlow Condensed (OFL).
