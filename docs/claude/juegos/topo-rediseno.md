# El Topo — module map and art rules

Who owns what, how it is drawn, and the interfaces between the files. The
game itself (network, roles, census, rules) is in `topo.md`.

**History.** Dec 15 2026: three teams rebuilt it as a mine with miners. Dec 21
2026: the user asked for a full caricature style with non-human characters and
picked **Champis (mushrooms) in La Huerta de Abajo**. Only drawing, minigames
and words changed: the grid, collisions, network and reducer are the same.
The first contract (data format of the plant §5, rules §6, log of the teams)
is in `topo-rediseno-detalle.md`; its art sections (§3, §7) are obsolete.

## Words

Visible text says **champi** (never técnico, never minero), **huerta** (never
planta) and **frasco de luciérnagas** (never generador). In code the role key
stays `tecnico`, the sabotage key `gen`, the win reason `generador` and the
room ids (`comedor`, `lab`, `generador`…): they travel in saved games.

## Art rules

- **Hand-drawn cartoon, not «computer».** Thick purple ink `TINTA` (#2a1736),
  never black; flat colour plus one hard shadow shape and one highlight, no
  gradients or blur on characters. Every contour goes through `topo-mano.js`
  (`ovalo`, `poli`, `curva`, `pieza`), which wobbles it by a seed; characters
  re-seed about 7 times a second («boil»).
- **Rubber animation:** squash and stretch, anticipation, and the hat follows
  with its own spring (`Cuerda` in `topo-personajes.js`).
- **One species per seat** (`TP_ESPECIES`, same order as `TP_COLORES`): the
  silhouette tells people apart without colour. A new colour needs a new hat.
- The topo is a star-nosed mole inside a mushroom suit (`topoReal`). In the
  map nothing may hint at it: only scenes and the attacker's own screen show it.
- HUD: cut paper (`--tp-papel`), 3–4 px ink border, hard offset shadow,
  Grandstander. It is the same in light and dark theme on purpose.
- No beans, visors or backpacks: that is another game's look.

## Files (`colabtex/src/juegos/`)

| File | What it is |
|---|---|
| `topo-estilo.js` | palette, `TP_COLORES`, HUD font |
| `topo-mano.js` | the hand: wobbly shapes, ink, colour mixing, easings |
| `topo-personajes.js` | `TP_ANIM`, `poseTp` (pure), species, `topoReal`, `crearElenco` |
| `topo-escenas.js` | full-screen cartoons: deal, attack, expulsion, end. `TP_ESCENA_MS` |
| `topo-planta.js` | the map as data (grid, rooms, objects, stations) |
| `topo-mapa.js` | pure geometry: collisions, sight, rooms |
| `topo-cueva.js` | floors, walls and grass of the map |
| `topo-huerta.js` | furniture, station props and small animals |
| `topo-escenario.js` | bakes the map, lights, minimap |
| `topo-mini-juegos.js` | the 23 missions (`TP_MINIS`) |
| `topo-mini.js` | their frame: canvas, pointer, keyboard hand, success |
| `topo-reunion.js` | meeting, votes, expulsion |
| `topo-guia.js`, `topo-iconos.js` | shortest route; HUD icons |
| `topo-sonido.js` | what sounds and when (see Sound) |
| `topo-sonidos.js` | generated: where each effect sits in the strip |
| `topo.js` | screen: loop, input, camera, fog, network, HUD |

## Characters

`crearElenco({dpr})` → `{pinta, nombre, retrato, escena, vivo, alto, cuadro}`.

- `pinta(g, m, t)`: `m = {x, y, dir, anim, desde, color, nombre, yo, alfa}`,
  feet in world px. Each seat has a small canvas per scale that is redrawn at
  most every `CADENCIA` (40 ms) and copied the other frames; seats take turns,
  so eight champis never redraw in the same frame. Do not go back to a
  pre-baked atlas: springs, blinking and idle fidgets need live drawing.
- `vivo(g, m, t, quien)`: draws straight on `g` with the feet at 0,0. `quien`
  keeps the springs of a scene apart from those of the map.
- `retrato(color, cara)`: 256×256, a new canvas per call. Faces: normal,
  susto, fantasma, topo, triste, feliz, enojo.
- `poseTp(anim, dir, f)` returns numbers only; a test walks all of them.
- `TP_GESTOS` (saluda, baila, acusa, llora) travel in the position message as
  `a`, like any animation. They change nothing in the game.
- `escena(g, w, h, ms, op)`: `op.tipo` = tecnico, topo, muerte, expulsa,
  nadie, fin; device px, no clock inside, so any instant can be captured.

## Missions

- `TP_MINIS[key] = {n, d, k, boton?, fondo(g), crea(M)}` on a 480×300 paper.
  **One per station** (`mini` in `topo-planta.js`; a test forbids repeats),
  plus `mantener` for the frasco. Repairs reuse `linternas`, `zumbido`,
  `cavar` and `mantener` (`REPARA` in `topo.js`).
- Each must be playable by mouse, finger and keyboard. The frame turns arrows
  and Space into a moving hand; `boton: true` means a one-button game.
- Never punish with an exit: a mistake costs time only.
- `guia()` says what a perfect hand would do now. The test plays every
  mission with it (≤ 8 s, six seeds); a new mission without it cannot pass.

## Sound

- `juegos/topo/audio/efectos.mp3` is **one strip** with every effect;
  `topo-sonidos.js` says where each one starts. Both are written by
  `python3 efectos.py` in `juegos/topo/audio/fuente/`: never edit them by hand,
  and rerun it after touching a take. `lazo.py` writes the three songs.
- Use `sonTp(name, {vol, en, tono})`. Until the strip has loaded (or if it
  fails) it plays the old synth name from `SUPLENTE`: a new effect needs one.
- **Hearing must never tell what the eye cannot.** `crearOidoTp().oye` gets
  the same list the canvas draws (`gente()`); never pass it the raw network
  positions, or the ears give the mole away behind a wall.
- Scenes are cued by `TP_GUION` (ms, name). Move a beat in
  `topo-escenas.js` and move its cue here too.
- Music: `musicaTp(state)` picks the variant (play, `reunion`, `peligro`,
  `callada` in full-screen scenes) and the play song resumes where it was.
- Made with ElevenLabs (originals in `fuente/elevenlabs/`): meeting song,
  moles' ending, click, attack ×2, death, bell, gavel, worm, party, fire.
  **On a free plan: the credit naming «Eleven Music» in `reglas.js` and in
  the song's description is required, and commercial use is not covered.** Everything else is synthesised by those scripts.

## Testing it

- `tests/topo.test.cjs` draws characters, scenes and missions on a fake
  canvas that rejects NaN.
- Browser bench without Firebase: `node tests/topo-banco/arma.mjs [folder]`,
  serve the folder, `?n=7&s=5`. Add **`&juego=1`** to play a whole game
  against robots that walk, work, kill, sabotage, talk and vote
  (`robots.js`). With `n=7`, seeds 4, 10, 11, 14, 23 make you the topo.
- Cover: the script `topo` in `portadas/guiones/salas-mesa.cjs` (`salon-portadas.md`).
- Frame cost: median under 8 ms on the bench at 1366×768 with 8 on screen.
