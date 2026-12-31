# Tetris (room) and Tetris Club — notes for Claude

Room screen: `colabtex/src/juegos/tetris.js`; engine and club game in this folder. Solo Club game of Juegos. Shared club rules (anti-cheat proof, castigo, modo celular) are in `juegos/club/CLAUDE.md`; logros/coins/ranking/champion-frame wiring in `docs/claude/juegos/perfiles-y-economia.md`; music and volume in `juegos/audio/CLAUDE.md`. Room architecture in `colabtex/src/juegos/CLAUDE.md`.

**Tetris (`tetris`) is the one real-time game, and the log still only
carries what crosses between wells.** Every browser simulates its own well
with the room's public seed, on `juegos/club/tetris/motor.js` (UMD: the
room imports it through esbuild, and Tetris Club loads it as a plain script).
The log holds only `{t:"ataque", a, n}` (n ≤ 12 lines of garbage for `a`)
and `{t:"cae", l, p}`. `redTetris` adds up `basura[uid]`, and the screen feeds
the engine only the difference from what it already applied. The rivals'
wells are thumbnails. They come from `fb.tetrisVivo`, a 200-character summary
each tab writes every 250 ms to a disposable node, as in Circuit Breakers.
The last one standing wins. **Tetris Club** (`juegos/club/tetris/`) is
the solo version on the same engine: Maratón, Sprint (40 lines; the
result is `puntos: 40` plus the time, so the ranking orders it by time) and
Ultra (two minutes), plus the **Batalla ELO** (below; it replaced the
three-difficulty VS Bots in December 2026). Its categories are
`club-tetris-*` in `soloRanks`.

**The room's `cae` is written from `paso()`, not only inside the `!s.fin`
branch** (`tetris.js`). Most losses come from a key (a hard drop or a spawn
that no longer fits), and keys run outside the loop: the loop then saw
`s.fin` already set, skipped the branch, and the room said «Quedan N en pie»
forever. `avisaCaida` retries until the reducer marks the player `fuera` (a
`jugar` that gives up returns false without throwing). A hidden tab gets no
`requestAnimationFrame`, so `alOcultar` drives the pit with a 1 s interval
cut into 100 ms steps: in a simultaneous game the well keeps falling, and
someone who switched tabs still loses.

**Both start after a 3-second countdown** (red 3, 2, 1 and a green «¡YA!»
in the middle of the pit, `TFX.cartelCuenta`; race-start beeps and a
revving engine, `sonido.cuenta`). In the Club it is the `'cuenta'` state of
`game.js`: the well already shows its piece, but no step runs and no key,
wall clock or key log (`pulsos`) is recorded until «¡YA!», so the proof is
exactly what it was without the countdown. Blur or pause during the count
pauses, and «Seguir» restarts the count. In the room each browser counts
its own well (`largadaHasta` in `tetris.js`; nothing crosses the network):
`paso` returns early, so the well neither falls nor takes garbage nor writes
`tetrisVivo` until then, and the mando/touch handlers ignore input.

**Targets (room and VS Bots).** Every well attacks exactly one rival, and
the screen says who: your target gets a gold reticle and an «🎯 Objetivo»
tag; under each rival card is who *it* attacks («→ TÚ» in red when it is
you, `.teapunta`); your pit glows red per rival aiming at you
(`data-apuntan`); a bar above the pit sums it up (hidden in immersive phone
mode, where the cards and the glow carry it). You change target by tapping a
rival or with the `objetivo` action (`E`/`Tab`, gamepad RB; it is in
`TM.ACCIONES`, so the key panel offers it). In the **room** the reducer
already accepted any living `a` in `{t:"ataque"}`, so nothing changed in the
log or the rules: the default target is still `blancoTetris` (next living
seat), and the current one travels as `o` in the disposable `tetrisVivo`
summary so the others can draw it; a tab that does not send `o` (old code)
is assumed to aim at its next living seat, which is what it does. Projectiles
are `TFX.misil` (fx.js), shared by both.

**VS Bots** (`juegos/club/tetris/vs.js`, UMD `TetrisVS`, mode `bots` in
`game.js`) is the room played alone: your well plus three bot wells, free
for all, garbage (≤ 12 per attack, as in the room) goes to the sender's
target, last one standing wins. Three difficulties, one table each:
`club-tetris-bots-(facil|medio|dificil)`, `puntos` fixed at 3 and the
**time** competes (lower is better, like Sprint; losing saves nothing).
Rules that keep it provable:

- **The whole match is deterministic, so the proof is still only the
  player's moves** (`{v:3, m:"bots", d, u, a, n, e, w, k}`; target changes
  are letters `O`/`P`/`Q`/`R` in `e`). The four wells step together in
  `TM.PASO` steps; bots decide with their own seeded `rng` and integer
  weights; their target choices come from a seeded `rng` too. `TV.rehace`
  replays the bots and the verifier demands all three out. Anything that
  changes how a bot decides (weights, `BONO_ARMA`, timings, `PERFIL`,
  targeting, `PERSONAS`, the mood maths, `semillaPozo`) changes old proofs'
  outcome: **add a v4 and freeze v3**, exactly as v1 and v2 are kept (the
  `======== Versión 1/2` blocks, `mundoV1`/`mundoV2` and their `…V1`/`…V2`
  functions; `TV.VERSIONES` lists what `rehace` accepts;
  `tests/fixtures/tetris-vs-v1.json` and `-v2.json` hold real games that
  must keep verifying). v3 reuses v2's pure well helpers (`cabeOc`,
  `coloca`, `colocaciones`, `valoraV2`…): those are frozen too.
- **The level rises only with time** (`soloTiempo` in `crear`, 30 s per
  level as in the room). With line-based levels too, the fast bots sped up
  their own gravity and killed themselves; it also bounds the match.
## Batalla ELO (`club-tetris-elo`, vs.js versions 4–5, December 2026)

Replaced VS Bots' three difficulties (their tables are hidden from `SOLO` in
`ranks.js`, and their `v:1`–`v:3` proofs still verify: **v4 froze nothing,
it only added**). Anti-cheat details: `docs/antitrampas/tetris.md`.

- **The table row is the current ELO** (`puntos`, 100–4000) and the games
  played (`tiempo`), rewritten every battle, up or down. Everything that
  assumed "only a better mark is written" special-cases it: `mejorClub` /
  `esEloClub` (club-datos.js: the newest row wins), `guardaClub` and
  `fb.guardarSolo` (skip only when the row already has as many games),
  `guardaConPodio` (no podium coins, no Discord, no admin review), the
  `soloRanks` and `podios` rules, and one proof kept (the old one deleted).
- **The pairing is a pure function of (account, games played, ELO)**:
  `TV.emparejamiento` → three bots (one weaker, one even, one stronger, in
  random order), random persona out of five (`PERSONAS_ELO`: v3's three plus
  Muralla and Caótico) and name, and the ELO for each place. Reloading shows
  the same battle; the verifier recomputes the salt (`salElo`). Do not add
  anything random to it.
- **Bot skill comes from its ELO**: `perfilElo(elo, ver)` interpolates every
  field of the profile between anchors, integers only. **Two frozen
  ladders**: v4 (`ANCLAS`, 800 = old Fácil, 1200 = Medio, 1600 = Difícil,
  bots up to 2800) and **v5** (`ANCLAS_V5`, the default since Dec 2026: 400 /
  1000 / 1600 / 2100 / 2600 / 3000 / 3400, with 1000 = old Fácil, 2100 = Medio,
  2600 = Difícil, bots up to 3800). v5 came from a real player stuck at ~1050
  after 20 games who should reach ~2000: v4's ladder was too short. v5 also
  adds two fields v4 lacks (so v4 replays unchanged): `pila` (−70 → 0, added to
  the stack penalty: low bots leave holes and stack higher) and `foco` (1700 →
  1000, ‰ on `repiensa`: low bots re-pick targets less often, so they gang up
  far less). **Any change to bot decisions = a v6, with v4 and v5 frozen**
  (`VERSIONES_ELO`, the verifier accepts every listed one; a pending result
  in localStorage may still be v4). Fixture: `tests/fixtures/tetris-elo-v4.json`.
- **ELO maths**: pairwise against each bot (1 if it fell before you, ½ same
  step, 0 after) minus `esperado` (logistic on 400, a ‰ table rounded once,
  so `Math.pow`'s last bit never matters), × K/3 with K = 80 / 56 / 40 by
  games (5, 15). `resultadoElo` gives place, half-points and the new ELO.
- **Abandon = 4th place.** At «¡YA!» `game.js` stores `elo.enCurso`; if the
  page dies, on return `revisaAbandono` sends a proof with `ab: 1`
  (`TV.pruebaAbandono`). It waits for the cloud row (`club-tabla` for the elo
  category, 5 s fallback) and opens the game in the ELO mode to get it. An
  abandon does not pay the club play.
## La mesa: tamaños, posiciones y el editor (`mesa.js`)

**Everything on the club's play screen is placed by `mesa.js`**, also when the
player customised nothing: `auto(W, H)` picks sizes for the room there is,
and «🎛 Acomodar pantalla» replaces it with the player's own arrangement
(move, resize, hide, lay flat, 1–5 next pieces). Rules:

- `html.tt-mesa` = active (≥ 560 px wide and not `club-inm`). Without it the
  old CSS columns rule and there is no editor. Blocks are `absolute` with
  `transform: scale` and a **fixed base size**: style them under
  `html.tt-mesa` at that size, never per screen size.
- Saved per account in this browser (`tetris-club-mesa`), one arrangement for
  the ELO battle and one for the other modes, in **units of the table's
  height from its centre**, so it carries over to any window. `coloca`
  clamps to the edges and shrinks everything until blocks that were apart do
  not touch; overlaps the player made are kept.
- In a window the frame grows with its content, so the height comes from
  `window.top.innerHeight`, never from the frame's own.
- The well is drawn in 300 × 600 units with a scaled context; `nitidez` in
  fx.js gives sharp sprites. Do not read `pozo.width` as a logical size.
- Purely visual: nothing reaches the game, `pulsos` or the proof. Opening the
  editor pauses. Test: `tests/tetris-mesa.test.cjs`.

## En el teléfono (`tactil.js`, `acomodo.js`, `movil.css`)

**The Club and the room share the whole touch layer**, so a change in one of
these files changes both. Portrait or landscape, smaller side ≤ 600 px:

- `TT.reparte(W, H, {elo, botones})` (pure) picks the shape and every size:
  `lados` (columns beside the well), `tira` (a strip above it, tall screens
  without buttons) or `apaisado`. `TT.medidas` turns it into CSS variables and
  canvas sizes (`--pw`, `--lado`, `--mini`…; more than three rivals go two per
  row, `muchos`). CSS only places by `data-forma`: `movil.css` under
  `html.club-inm`, and the block `html.jg-tt-inm` of `juegos.html` for the
  room. **Never put HUD on top of the well**, and never give `.tt-pozo` a
  `z-index`: the pause sheet lives inside it.
- Buttons are `TT.crear`'s (`.tp-pad`, three groups: move, hold/target,
  rotate/drop); gestures are `crearGestos` (tap, drag by columns, pull and
  hold, flick, swipe up). Every action goes through the same `accion`/`mando`
  as the keyboard, with origin `T` in the proof, and dragging is capped at
  `PASOS_SEG` (34 columns/s), so one swipe cannot
  teleport the piece (the held arrow key repeats 22 times/s).
- Settings («🎮 Controles») are per device: `jg.tetris.tactil`.
- **«🎛 Acomodar pantalla» on a phone is `acomodo.js`**, not `mesa.js` (that
  one is for ≥ 560 px). Blocks are real elements, dragged and stretched;
  rectangles are saved as fractions of the screen in `jg.tetris.acomodo`, one
  per mode, position and with/without buttons (`TA.cual`). `coloca` keeps
  minimum sizes and the screen edges; `fijo` blocks cannot be hidden. The room
  only **reads** the ELO battle's arrangement (blocks `batalla` ↔ `#ttHist`):
  it cannot be edited during a live match. A saved arrangement = `data-forma=suelto`.
- Pause and game over stay immersive; the menu and ranking are one button
  away. Turning the phone while playing pauses the Club (the room cannot
  pause: it just re-lays). In the Club measure turns with `deLado()`
  (`window.top`): the frame resizes later and gave false pauses.
- In the room, ☰ goes back to the room (chat, rules) and «📱 Jugar en grande»
  returns; its bar carries the mute, because the page header is hidden.
- Test: `tests/tetris-tactil.test.cjs`.

## Pantalla completa

**Club**: ⛶ in the footer and the phone HUD, or **F** (unless F is bound to an
action): Fullscreen API on the iframe's document (`allow="fullscreen"`),
`html.tt-pleno` leaves only the game (mesa.js fills the height); leaving it while playing pauses.
Hidden where there is no element fullscreen (iPhone: the phone immersive mode
covers it). **Room**: ⛶ in the game bar clicks the header's `#jgInm`
(`html.jg-inm`), and juegos.html sizes the pit to `100dvh` there; before,
the room's fullscreen kept the pit at 260 px, which read as "not working".

`repite.js`, loaded only with `?repite=1`, replays a Batalla ELO proof for the
admin's videos (`juegos/club/CLAUDE.md`, «Repeticiones»).

## More detail: `CLAUDE-DETALLE.md` (not auto-loaded)

These parts were moved to `CLAUDE-DETALLE.md` next to this file to keep the context small. Never Read it whole: `grep -n` a word from the list, then Read just that part with `offset`/`limit` (`grep -n "^#" CLAUDE-DETALLE.md` lists every section). New delivery notes and long explanations go there; this file keeps only what every edit needs.

- Tetris' look and sound live in `juegos/club/tetris/fx.js`
- v2 bots attack
- Human-like mistakes
- v3: three different heads
- No hard-coded «if X then Y»
- Human-likeness, measured (scratchpad `analiza.cjs`, Dec 2026)
- Faster
- Cloud vs local
- Between battles
- Music
