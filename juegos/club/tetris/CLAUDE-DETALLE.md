# Tetris (room) and Tetris Club — detail

Detail moved out of `juegos/club/tetris/CLAUDE.md` (which is auto-loaded) so it is only read on demand. Grep for the section you need and Read only that part.

**Tetris' look and sound live in `juegos/club/tetris/fx.js`** (UMD
`TetrisFX`, shared by the Club and the room), and **none of it decides
anything**: the motor has already locked, cleared and raised garbage, and the
Club's proof is replayed without this file. The motor only adds data to its
events for it (`fija` carries `bloq`, `filas` and their `colores`, `seco` is
the hard drop, `basura` its `hueco`); adding fields to an event is safe,
changing state is not. It is cheap on purpose: one sprite per colour and
size, the background cached per level, no `shadowBlur`, capped particles,
and the shake written to the canvas's `transform` only when it changes.
Cleared rows flash and shatter, and the rows above **fall after the flash**
(`desp`); garbage pushes the stack up from below; a red band at the bottom of
the pit shows garbage on its way (`pendiente`); the piece slides to where it
is, so at high speed it is seen falling, with a trail. In the room an attack
also flies as a projectile in the attacker's colour from pit to pit (WAAPI
over `<body>`), and the victim gets a «⚠ X te manda N» banner, an alarm, then
a metal impact when the rows rise. The sound is **not** the site's chip: the
pit is an instrument (each column a note of A minor pentatonic, panned where
the piece is; each clear the next chord of Am–F–C–G, FM bells through an echo).
In the room it goes through `salidaFx()` from `sonido.js` (the page's effects
bus), in the Club through its own `fx` gain. Falls are dry and punchy (a kick,
a click and a square pluck), and each lock that comes within `RACHA_S` of the
previous one steps the pluck up the scale, so playing fast climbs an arpeggio;
clears are a drum hit plus a 1/32 sawtooth arpeggio on the chord.

- **v2 bots attack.** v1 only cleared singles (sent ~5–8 lines/min on
  Medio/Difícil) and never failed. v2 has two modes with hysteresis: below
  `umbral` it keeps an edge column empty and builds for a Tetris (singles
  and doubles cost, `BONO_ARMA`); above it, or with much garbage pending,
  it survives (clears anything: every clear delays the garbage). What made
  v1's Tetris attempt bury itself was not having that way out. Medio and
  Difícil also look at the next piece for their best `mira` moves. Measured
  solo: Medio ~19 and Difícil ~39 attack lines/min; in a 4-bot battle
  ~13 / ~28 per well; Fácil ~2.
- **Human-like mistakes** (per `PERFIL`, in ‰): off by one column
  (`desvio`), sometimes noticed and corrected after a pause (`corrige`);
  over-rotating and undoing (`sobregiro`); second-best picks (`duda`);
  soft-dropping instead of hard-dropping (`blando`); long pauses
  (`distrae`, only at slow gravity); a startle when hit (`susto`); with
  the stack above 13 they hurry and fail twice as much. ~0.5 / 0.9 / 1.6
  pieces per second. Each bot gets its own bag (`semillaPozo`) so the
  three do not play in lockstep.
- **v3: three different heads** (`PERSONAS`, one per bot, like the
  Pac-Man ghosts). In v2 all three used the same targeting function, so
  they reached the same conclusion and piled onto one well (usually the
  human, who plays differently). Now: **Píxel, Cazador** (goes for the
  leader/most threatening, avoids wells others already hit, calm, builds
  Tetrises); **Turbo, Carroñero** (goes for the weakest, joins a fight a
  bit, avoids the dangerous one when stressed, fast and sloppy, `metralla`:
  doubles/triples now rather than waiting for the Tetris); **Glitch,
  Rencoroso** (long memory of who hit it, returns fire, anger makes it
  faster, more erratic and impulsive). Measured (Medio/Difícil, 10 games):
  all three on the same well 0–1 % of the time (v2: 2–4 %), two or more on
  you at about the random baseline.
- **No hard-coded «if X then Y».** Each bot has a mood of three integers
  0–1000 that move by themselves once per second (`respira`) and on events:
  `estres` (towards what its stack and pending garbage say), `enojo` (up
  with each hit × `sangre`, fades), `confianza` (up with its own clears and
  KOs, back towards 500). Mood shifts everything a little at a time:
  thinking time (`prisa`), mistakes (`nervios` × `torpeza`), the build
  threshold, the Tetris/metralla blend, and the targeting weights.
  Targeting (`piensa`) sums motives per living rival (`debil`, `amenaza`,
  `lider`, `rencor`, `devuelve`, `monton`, `sigue`, each 0–1000) × the
  persona's weights (moved by mood) × the difficulty's `criterio`, plus a
  `corazonada` (noise; bigger on Fácil via `azar` and when angry). The
  highest sum wins; the motive that contributed most is `m.motivo[i]` (or
  «corazonada» if without the noise it would have picked someone else).
  It re-thinks at its own pace (`piensa` range), when hit for ≥ 2 lines
  (not within `FIRME_PASOS` of its last change, or the screen flickers) and
  when its target falls. Memory lives in the world: `rencor[i][j]` (fades
  per `memoria`) and `ritmo[j]` (recent attack, −10 %/s). The last hit
  within `KO_PASOS` (10 s) of a fall is the KO (`m.ko`, `m.verdugo`).
- The screen shows each bot's role, a mood face (`cara()` in game.js:
  😡 😰 😠 😎 😬 🙂) and the reason for its target («huele sangre»,
  «venganza», «va por el líder»…, `PORQUE`), in the card and the feed.
- The rival wells are `TM.pintaResumen` thumbnails; `ubicaRivales` moves
  them under the pit on narrow screens and back as a thin third column in
  immersive phone mode. Nothing on screen decides anything: `vsEventos`
  only drains `m.ataques`/`m.cambios`/`m.kos`/`m.caidas` for projectiles,
  banners, the feed, sounds (`fijado`, `teApuntan` in fx.js) and KO marks.
  The only thing the screen sends is your target change, as an action
  (`g.pide('apunta2')` / `'objetivo'`), so it lands in the proof.
- No logros for this mode on purpose: every game has exactly ten
  (`tests/logros.test.cjs`). Tests: `colabtex/tests/tetris-vs.test.cjs`.
- The room's waiting screen and manual point to it («¿Sin rivales?…»).

## Batalla ELO (`club-tetris-elo`, vs.js versions 4–5, December 2026)

- **Human-likeness, measured (scratchpad `analiza.cjs`, Dec 2026)**: v4 at
  800–1050 had ≥2 bots on the human 39–52 % of the time (random is 26 %),
  which read as "they organize". v5: 13–30 % at every ELO. No bot reacts
  under 200 ms (`piensa[0] ≥ 20` steps, tested). ~0.9 PPS / ~10 APM at 2000,
  ~1.5 PPS / ~21 APM at 2600 (good human club players, not superhuman). A v4
  1050-level proxy breaks even around 1900–2000 in v5.
- **Faster** (asked for, "like Tetris online"): level every 20 s
  (`SUBE_CADA_ELO`) and the **furia**, `TV.furia(ms)`: from 1:00 every attack
  ×1.2, +0.2 every 20 s up to ×3 (`ATAQUE_MAX_ELO` 16). The **room uses the
  same two** (`tetris.js`; its cap stays 12, the reducer's).
- **Cloud vs local**: `eloDeNube` adopts the cloud row when it has more games
  (or the same with another ELO); a row behind means local results are still
  pending. «Batallar» stays disabled until the cloud answered. Guests and the
  standalone page keep the ELO only in localStorage and send nothing.
- **Between battles** (`terminaElo`, `pintaSiguiente`, `autoPaso`): the end
  overlay (`#capa.resultado`, inside the pit, so it shows in fullscreen too)
  counts the ELO up, shows the rank and bar, and **the account per bot**
  (`resultadoElo().porBot`: fell before / with / after you, its ELO, its
  contribution `K·(s−esp)/3`, one decimal; the rounded sum is the change),
  expected vs actual wins and K; then the **next battle** (rivals and ±ELO
  per place, from the same `emparejamiento`) with a countdown on the button:
  it starts by itself after `AUTO_MS` (8 s) unless «Empezar sola» is
  unchecked (`elo.auto`). The countdown stops on pause, hidden tab, key
  configuration or mode change.
- Screen: the ELO panel (rank by 200 points: Hierro … Leyenda, stats, the
  three rivals and the ELO per place) hides while playing; the battle bar
  adds players standing and the furia; the big stamp (`#sello`, K.O. and
  FURIA) and the red pit border with a high stack (`data-peligro`); the scene
  heats with the furia (`#tt[data-furia]`). Sounds `ko` and `furia` in fx.js.
  The room got the same (`.jg-tt-cartelazo` — **not** `.jg-tt-sello`, which is
  the «🎯 Objetivo» tag and broke it when reused).
- **Music**: «Batalla de bloques» (`tetris-batalla` in temas.js, A minor 168
  with sidechain, the clears' chords). The Club plays it in the ELO mode
  (arpeggio layer and tempo up with stack, aim and furia) and «Neón 84» solo;
  the room has it in `CANCIONES` (`juegos: ["tetris"]`), and `progreso`
  (motor.js) speeds it up as wells fall.
