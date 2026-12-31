# Type Race — notes for Claude

A race of keycaps with wheels down Chile: every good letter moves your key.
Rebuilt from scratch in Dec 2026 (the owner: «hacer un re invento completo»,
«con nuevos puestos»). **The design is ours**: road signs, route shield,
postcards of Chile. Do not drift back to a Monkeytype look or copy TypeRacer.

- **Room**: `colabtex/src/juegos/typerace.js`, reducer `redTyperace` in
  `colabtex/src/juegos/motor.js`. 1–10 racers, one race or a cup of 3/5 stages.
- **One player** (Solo Club, `#solo/typerace`): `juegos/club/typerace/index.html`
  + `juego.js` + `estilo.css` here. Modes: **Viaje** (15 stops, 3 rivals each,
  stars by place), **Carrera libre**, **Clasificatoria**. The old standalone page
  `juegos/typerace/index.html` only redirects there.

Shared UMD pieces in this folder, loaded **in this order** (the page's
`?v=typerace-N` is one stamp for all; bump it when any changes, the build does not):

| File | What |
|---|---|
| `postales.js` | zones, 15 postcards (es+en, written for the game), animal rivals |
| `motor.js` | pure engine: texts, typing, turbos, places, rivals, ghost, Viaje progress |
| `pista.js` | canvas scene: 5 zones, cars, start/finish, podium. Knows no rules |
| `tablero.js` | HUD: place tower, shield, lights, notices, route bar, panel. Injects `.trc*` CSS |
| `vista.js` | the typing box + `crearSonido` |

Covers and banner: `colabtex/src/juegos/typerace-arte.js` (SVG twins of the canvas cars).

## Rules and traps

- **Strict typing everywhere** (`crear(..., {estricto:true})`): a word closed wrong
  is typed again. Before, mashing keys + space crossed the finish first and *won*.
  The non-strict path stays only to replay v1 proofs.
- **The English word bank must not change**: stored proofs are replayed with it.
  The Spanish one can grow.
- **`palabras()` keeps a stable prefix** (300 words start like 50), and so do
  `marcasTurbo`: contrarreloj (`largo: 0`) grows the text while typing.
- **Texts other than words end at a full stop**, near the length asked
  (`textoCarrera`); a stage never repeats the previous stage's piece.
- **Turbos** save words from the **end** of my text, never the next one (removing
  what the eye is already reading made people fail). 1 word for the leader, 2 mid,
  3 last (`fuerzaTurbo`). They add to the distance `d`, never to the ppm.
- **Places** come from `M.puestos(list, previousOrder)`: arrived by time, rest by
  `d`; ties keep the previous order or two cars swap on every reading.
- **Typing goes through the value of a transparent `<input>`**, not keydown (dead
  keys, phone keyboards, IME). One event can close several words, so `refresca`
  repaints from the word where it started.
- **ppm** = correct chars of correct words (+ spaces) / 5 / minutes.

## The room

- Log moves carry `at` and `k` (stage, from 0): `arranca`, `meta {ok,c,e,p,d,tb,r,ms}`,
  `corta`, `lista`. **`jugadasDe` fills a missing `k` with the move's own key (a
  string)**, so the reducer only trusts a numeric `k`; old rooms count as stage 0.
- Stages: `arranque → carrera → (cierre) → resumen → carrera … → fin`. Points
  `TR_PUNTOS` + `TR_LIMPIA` for no errors; not arrived under «margen» = 1 point.
- Finals: `margen` (default: first arrives, 30 s left), `todos`, `primero`, `tiempo`.
  After the cut only metas within `TR_HOLGURA_MS` count, none as arrived.
- `arranca`/`corta` are written in a relay (first active seat, +1.8 s per seat). Each
  tab retries its own `meta` until the reducer counts it.
- `ajustesTyperace` (motor.js of Juegos) duplicates `ajustes()` here because that
  file imports nothing; a test checks both agree. Change both.
- Live progress goes by `vivo/<pid>/t/<uid>` (`{k,d,w,tb,r}`, ~2/s, only when it
  changed), never in the log. No Firebase rules of its own.
- `PAUSA_FIN.typerace` is 7 s so the podium is seen before the final card.
- The tablero sizes itself in fullscreen (`typerace` is in `SIN_AJUSTE`); with the
  phone keyboard open (also lying down: `inmersivo(true,{apaisado:true})`) `tab.aprieta(height)` shrinks the scene.
- One-runner rooms are practice: `anotar` skips them.

## One player

- **Viaje**: `{v:1, e:{paseo,ruta,carrera}}`, one digit 0–3 per stop. Kept in
  `localStorage` and in the account (`Club.guardarPartida`), merged by best
  (`mezclaViaje`); never write to the account before having read it. A stop opens
  with a star in the previous one, in any level. It pays no coins.
- **Libre**: rivals at 118/100/85 % of the average of the last 8 races, plus the
  ghost of your best with those settings (`tr.fantasma.*`). `tr.record.*` stays local.
- **Clasificatoria** is the only one that ranks: English words, no turbos,
  `club-typerace-en-<10|25|50|100|200>`, score = ppm. Text from
  `M.textoClasif(seed, uid, largo)` (the account is in the seed); the clock starts
  with the first letter. Proof `{v:2,u,s,e,a,w}`: v2 = strict, v1 still valid with
  its own rule (`docs/antitrampas/typerace.md`). **Times are integer ms**
  (`Math.round(performance.now())`) or the replay does not match.
- `html.tr-con-tabla` shows the ranking panel of `conexion.js`; only that mode has it.
- Solo ids: `typeraceclub` (logros, coins, ranks, salón) and `typerace` (verifier,
  route, category), like Tetris.
- The result buttons ignore clicks for 0.5 s: the last space of the race pressed them.

Tests: `colabtex/tests/typerace.test.cjs` and `typerace-club.test.cjs`.

`repite.js`, loaded only with `?repite=1`, replays a proof for the admin's videos
(`juegos/club/CLAUDE.md`, «Repeticiones»). It draws the words letter by letter: ligatures moved the text.
