# PRO DEFENDER — detail

Detail moved out of `juegos/club/prodefender/CLAUDE.md` (which is auto-loaded) so it is only read on demand. Grep for the section you need and Read only that part.

## Second era: kingdoms 6–10, one opens each day (owner's request, Oct 2026)

Pantano Sombrío, Cumbres Tormentosas, Fosa Abisal, Ciudadela de Engranajes and
Trono del Eclipse (`levels.js`, after Vacío). Each has `abre: 'YYYY-MM-DD'`, the
Chile day it opens to everyone (Oct 22, 23, 24, 25, 26 of 2026);
`PD.abierto(li)` compares it with `PD.diaChile()` (the browser clock in
America/Santiago). `main.js` re-checks every minute and rebuilds the levels
screen at midnight. The kingdom of the day gets a «¡NUEVO HOY!» pill.

- **Before its day** (`enPrueba(li)` = `!PD.abierto(li)`) only Juegos admins play
  it; everyone else sees «PRÓXIMAMENTE · Se abre mañana / el N de mes» and no
  buttons (`puedeJugar`). Admin comes from the page (`esAdmin` in `crearSolo` →
  `{tipo:'admin'}` → `Club.esAdmin()` / `club-admin`); opening the game alone on
  localhost counts as admin, for previews. Such a game saves no record and pays
  nothing (`reporta`/`escuchaTabla` skip it, `save.best/won` are not written).
- **From its day** it is a normal kingdom: table `club-prodefender-<short in
  lowercase>` (`pantano|cumbres|fosa|engranajes|eclipse`, in `REINOS` of
  prueba.js, the verifier, `club-datos.js`, both rules regexes, `ranks.js`,
  `discord.js`), and **100 coins per round** like Vacío (`monedasProdefender`
  caps the multiplier at 5; `monedasRonda` in main.js the same) — 10 000 each at
  round 100. It does **not** need round 50 of the previous kingdom (`segunda(li)`
  skips `save.unlocked`, which still stops at Vacío). The date is a UI gate only:
  the verifier and the rules do not look at it, so a moved clock plays early but
  still has to play the rounds.
- **Fewer towers**: each sells only `L.torres` (a shrinking subset of the 22,
  plus its own new tower) and its hero (`towersFor`). `musica` picks one of the
  five audio themes.
- Maps are shorter, with several entrances, crossings and portals.
- **Animated scenery** (`render.js`, render-only): `escenaDe` places each
  map's props once with the map's fixed rng, `escenaUnder` animates them under
  enemies and towers (also once, frozen, in the level thumbnails) and
  `escenaOver` adds weather. Engranajes and Eclipse have their own `deco`
  rules (not an `ESTILO` borrowed from a first-era map): conveyor belt with
  moving chevrons, gears turning in the pits, pistons, Tesla coils, reactor;
  and golden energy flowing down the path, the eclipse on the biggest altar,
  rune rings, floating crystals. Obstacle `kind` is art only (`reactor`,
  `shard`): the engine only reads x, y, r. Per-frame work is batched in
  `Path2D`s: keep a frame of 9–10 near Vacío's cost.

New content, all appended (TOWER_ORDER indices matter: never insert before them):
towers `bruja` (frog: `sapifica`, a sapo has no armor/camo/powers and walks at
half speed), `pararrayos` (rod: `protegida` — nothing disables, freezes, blinds
or grabs a tower in its range — plus chain lightning), `burbujas` (bubble:
`atrapa`/`revienta`), `desintegrador` (disint: % of max HP per second, big ×0.4,
boss ×0.08) and `campanario` (bell: repeats `e.eco`, the damage taken lately);
heroes Morgana, Zéfiro, Nerea, Ada and Solenne (abilities `cienaga`,
`tempestad`, `maremoto`, `sobrecarga`, `amanecer`). Enemy mechanics are listed
in a comment at the top of the second-era block in `enemies.js`; per-enemy
logic is `Game.segundaEra`, plus `parte` (Eclipse splits into two bosses at
half HP), `suelta` (Kraken's grabs) and the hooks in `damage`.

**Determinism of kingdoms 1–5**: every new rule runs only when its new field is
present (new enemies, new towers), and new `rnd()` calls only happen for new
enemies. So old proofs replay identically and the proof `VERSION` stayed at 4
(only the `?v=pd-N` cache tag moved): checked by playing the same scripted game
on the old and new engine (identical round by round) and by the bot. If you
change anything that kingdoms 1–5 use, bump `VERSION` as usual.

Balance with `prodefender-bot.cjs --reino nuevos` (see below): `mixta` plays
them blind, `adapta` knows the counters. Tuned with `--ayuda 100` against the
same bot in Vacío (which it finishes losing ~13600 lives and three bosses):
`diff` 1.7 / 1.9 / 2.2 / 2.45 / 2.25 leaves Pantano–Engranajes at 3–6k lives
and 0–1 escaped bosses and Eclipse above Vacío; `adapta` beats `mixta` clearly
in Fosa and Eclipse. Without `--ayuda` the bot dies around round 15 in every
kingdom, Vacío included (its opening), so that number says nothing.

## Third era: kingdoms 11–15, «La Era del Caos» (owner's request, Oct 2026)

Necrópolis Olvidada, Jardín de Esporas, Laberinto de Espejos, Archipiélago Celeste
and La Noche Eterna (`levels.js`, `era: 3`, `abre` Oct 27–31; tables `necropolis`,
`esporas`, `espejos`, `archipielago`, `noche` = `L.slug`; 100 coins a round like
the second era). Harder (`diff` 5.2 / 6.0 / 5.2 / 6.7 / 5.4) and with their own rules, all gated on
`game.era3` or on new enemy fields, so **kingdoms 1–10 replay identically**
(checked: the same scripted game hashed over 280 rounds on the old and new
engine; `VERSION` stays 4, only `?v=pd-8` moved). The `diff` values were
calibrated with `prodefender-bot --reino tercera --ayuda 100` against Eclipse
(~67k lives lost by the bot): all land near it or above. `diff` barely moved
Esporas until dragon and desintegrador left its tower list (the bot's late game
there was only them). What they add:

- **Difficulty after the first win (Oct 27).** The bot calibration (meta play ≈ Eclipse)
  was far too soft for people: the only Necrópolis win never leaked, stacking Furia,
  Cristal, Ofrenda, Codicia and Usura (≈2× damage; Ofrenda's quarter of lives cost
  nothing). Necrópolis was left as played (its records replay identically); kingdoms
  12–15 got `diff` ×1.25, `pactoPrecio: 0.12` (each accepted pact: +12 % enemy HP,
  additive, in `aplicaMods`) and `vidaTarde: {desde: 30, hasta: 80, x: 9/10/10/11}`
  (enemy HP ramps from ×1 at round 30 to ×x at 80; `vidaTarde()` in spawn), all shown on
  the card. Measured by replaying that win with the bot (`--estrategia humana --libro`
  built from its proof): `diff` alone does nothing (it adds enemies, and enemies pay
  gold; even ×6 diff he loses 0), extra HP from round 1 breaks his opening, a late ramp
  is what bites: at ×10 the adaptive replay wins losing 26 lives, his exact moves die
  near round 55. `vidaX`/`oroX` exist for flat HP/gold multipliers (unused).
- **Every kingdom needs round 50 of the previous one**, the dated ones too (before, a
  dated kingdom only waited for its day: `locked = prueba ? !admin : li > save.unlocked`).
  The verifier checks it as well with `ctx.filaEn` (your row of the previous table,
  `solo/club.js`); that rejection says «sin desbloquear» and `esTrampa` lets it through
  unpunished (a previous record may still be pending).
- **One law per kingdom** (owner: «que la forma de ganar cada uno se sienta
  distinta»; `L.ley`, `PD.LEYES` in levels.js, constants at the top of
  engine.js): Necrópolis `purga` (non-boss enemies not finished by fire,
  explosive or arcane go to bones and rise, the skeleton rule), Esporas
  `contagio` (every 1.5 s an infected tower infects towers within 90 px; rods
  protect: spread out), Espejos `cristal` (a hit takes at most 4 % of max HP,
  1 % on bosses, never less than 15; DoTs uncapped: many small hits),
  Archipiélago `altura` (base range ≥ 150: +30 % damage, +20 % range; < 120:
  −30 % damage), Noche `noche` (towers see 40 % less unless within 140 px of a
  Faro, now sold there). `aplicaLey`/`leyEn` run inside `recalcAll`; the bot
  reads `leyEn` to pick sites. Checked with the bot (`--ayuda 100 --pacto
  rechaza`, restricted with `--torres`/`--separa`/`--ciego`): each kingdom's
  meta loses 3–7× fewer lives than the others, and no two share a winner. The
  first try had Dragon and Prism as lights, so Noche was won like Necrópolis.

- **Pacts** (`PD.PACTOS` in engine.js): at round 0 and after every 10th round
  three are offered (`ofertasPacto`: shuffled from `L.seed` + round, minus those
  already taken), the player takes one or declines (`elegirPacto(i)`, i = 3
  declines). `startRound` refuses while `pactoPendiente()`, so main.js opens the
  modal first (`abrePacto`). Each pact has `m` (multipliers), `set`, and instant
  `oro`/`vidas`/`vidasF`; `aplicaMods` folds them into `this.mods` (all 1/0
  without pacts) and `aplicaPactos` applies them to tower stats at the end of
  `recalcAll` (damage keys in `DANIOS`). Pacts and energy are in the snapshot.
  Proof op **7** `[k, 7, i]`.
- **Events** (`PD.EVENTOS` in levels.js): `buildRounds` puts one on rounds 8, 13,
  … 98 from `L.eventos` with its own rng (never two equal in a row; Frenesí
  tightens the groups right there). `startRound` sets `this.evento`; the engine
  applies it in `tickTercera` (timers), `alAparecer` (golden enemies, fake
  copies), `oroDe`, `velTercera`, `updateTowers` (fog, wind, spores) and
  `alCaer` (Noche de los Muertos). The preview and a canvas banner announce it.
- **Kingdom Power** (`PD.PODERES`, `L.poder`): `energia` fills on kills (`alCaer`:
  1, minors 0.4, big 4, bosses 25, × pact) up to `ENERGIA_MAX`; `lanzarPoder(x, y)`
  only during a round. Floración and Hoguera leave `zonas` (cleared at
  `endRound`). Proof op **8** `[k, 8, x, y]`; main.js: button `#poder`, key V,
  `ui.placing = '@poder'`.
- **Hero of your choice**: `heroes: 'todos'` makes `towersFor` include all ten
  heroes; still one per game. `PD.heroesOf(li)`; the shop shows one «A elección»
  item that opens `eligeHeroe`.
- **New mechanics** (comment at the top of the third-era block in enemies.js,
  logic in `terceraEra` + hooks in `damage`/`kill`/`pick`/`canSee`/projectiles):
  bones that rise unless finished by fire/explosive/arcane (`huesosT`, towers that
  can't finish them don't target them), Nigromante raising `caidos`, intangible
  souls, the Lich's phylacteries (invulnerable and slow while any lives; never in
  hurry mode), spores and infection (`t.esporaT`, ×0.5 attack rate), roots, pollen,
  mirror split, `maxHit`, the Mirror Queen swapping with her illusions,
  `frontShield` (uses the tower's position vs `e.a`), the Typhoon's `gust`
  (`vendavalT`), bats draining gold, the Scarecrow's `taunt` (`provoca`) and the
  Horseman's pumpkins (shells with `calabaza`) and `charge`.
- Every timer that could stall a round is off in hurry mode, like the others.
- Art: 22 new `ART` shapes; maps `necro`, `fungi`, `mirror`, `sky`, `night`
  (`TERCERA` in render.js: `sueloTercera`, `caminoTercera`, `bordeTercera`,
  `itemTercera`, `escenaTercera`, `escenaOverTercera`) and event overlays
  (`eventoEncima`, `drawZonas`).
- Bot: `--reino tercera` picks pacts from `PACTOS_PREF` (`--pacto rechaza`),
  casts the power on the strongest enemy and calls `--heroe` (Nyx by default).

## Fourth era: kingdoms 16–20, «La Era de los Titanes» (owner's request, Oct 31 2026)

Templo de Jade, Circo de las Sombras, Biblioteca Infinita, Cinturón Estelar and El
Corazón del Tiempo (`levels.js`, `era: 4`, `abre` Nov 1–5; tables `jade`, `circo`,
`biblioteca`, `estelar`, `tiempo` = `L.slug`, wired like the third era: `REINOS` in
prueba.js and the verifier, `club-datos.js`, both rules regexes — **re-publish the rules**
—, `monedas.js`, `ranks.js`, `discord.js`). The owner asked for: 5 new heroes to choose
from in these 5 kingdoms, one new defense per map, new enemies, new events for rounds
60–100 with more strong enemies, harder and harder, and 5 bosses with new abilities.

- **Same machinery as the third era**: `this.era3 = L.era >= 3` (pacts, events, power,
  hurry rules), plus `this.era4` for what is new. No law (`ley`): what makes each kingdom
  different is its enemies and boss. Only v5 numbers (no `v5` key): there are no v4 runs.
- **Determinism of kingdoms 1–15**: every new rule runs under `era4` or a new field; the
  only shared code that changed reads fields old games never set (`e.elite`,
  `e.paradoT`, `e.callado`, `t.saber`, `escritoT`). Checked: the same scripted 60-round
  game in all fifteen kingdoms hashes identically on the old and new engine, so `VERSION`
  stays 5 and only the cache tag moved (`pd-12`, `pd-13` after the re-balance). `t.saber` goes in the snapshot as `sb`
  only when non-zero, so old snapshots are byte-identical.
- **Heroes** (`towers.js`, `era4: true`, `heroes: 'cuarta'` in the level): Kaito (jade
  marks, buff range/rate, *Vuelo del Dragón*), Madame Lúgubre (`ampAura`, *El Gran
  Escape* swaps the most advanced non-bosses with the least advanced, each once:
  `e.escapado`), Lumen (`silencio`: non-bosses in range can't use powers → `mudo`;
  *Todo Está Escrito*: `escritoT`, resistances ≥1, armour ignored, camo seen, `escritoAmp`),
  Vega (`disruptor` drains shields; *Bombardeo Orbital* hits harder the further along),
  Cronos (`edadAura` ages enemies: `e.edad` adds damage taken; *Detener el Tiempo*).
  `PD.heroOf(li)` is null wherever `L.heroes` is set; `towersFor` gives the third era its
  ten (no `era4`) and the fourth its five.
- **Towers**: `jade` (kind `jade`: projectiles mark, `marcaJade`; a marked enemy that dies
  queues a burst in `jadeQ`, resolved iteratively in `estallidos` — a recursive chain blew
  the stack —, capped at `JADE_TOPE` × the round's HP scale), `ruleta` (`luck`: every hit
  rolls `ruleta()` with `this.rnd()`: crit, stun, gold, jackpot; flat `suerte*` fields,
  never an object in `base`, because `baseStats` copies `base` shallowly), `grimorio`
  (`tome`: homing arcane missiles; `t.saber` counts its kills, +`saberX` damage each up to
  `saberTope`), `satelite` (`orbital`: global beams that move at `beamSpeed` towards their
  target and burn what they cross; pacts' rate scales its `dps`), `crono` (`crono`: stops
  non-bosses in range; `detiene`/`cobra`: damage taken while stopped is dealt again ×`stopX`
  when time resumes; `PARADO_IMM` 1 s after). The Cronotorre is a control tower for the bot.
- **Enemies** (comment at the top of the fourth-era block in enemies.js; per-enemy logic in
  `cuartaEra`, auras in `aurasCuarta`, speed in `velCuarta`, hooks in `damage`, `kill`
  (`alCaerCuarta`) and `updateProjectiles`): esquiva and the Emperor's sky form (dodge
  projectiles, `this.rnd()`), falange, malabares (catch projectiles), sorpresa (random
  children), contrahechizo, clona (clones pay ¼ gold), abduce, fragmenta (explosive splits
  once), cuerda (accelerates), pesado (adds cooldown to the tower that hit it), sinTiempo.
  Top of the ladder from round 90: `colosoTitan` (supertank rank 4) and `nodriza` (blimp
  rank 4). The Pagoda's burst cap `JADE_TOPE` is 40× the round's HP scale (at 120 its chains
  erased whole flotas).
- **Bosses**: Long (formas: ground = +14 armour, slow; sky = fast, dodges; perla heals 20 %
  once), Carcajada (`barajar` swaps two towers' positions — clears `spots` and recalcs —,
  `gran` at 30 %: invulnerable + 6 clowns), El Códice (`roba`: the 2 towers near it with
  most `dealt` attack at half speed, `t.robadoT`, and it heals; `capitulos`: every quarter
  of its life gives every enemy a shield), Vórtex (`pozo`: zones ahead on its path that
  double speed, `this.pozos`; `desvia`: projectiles passing near it may be deflected once,
  `p.desv`), Aion (`rebobina`: every 12 s back to its HP of 6 s ago, `e.hist`; `paradoja`:
  towers near it at half speed, `t.paradojaT`). Timers that could stall a round are off in
  hurry mode.
- **Late events** (`PD.EVENTOS` with `tarde: true`, `L.eventosTarde`): rounds ≤58 keep the
  old cadence (8, 13, … 58); from 60 the late ones fall on rounds ending in 2, 5, 8 (not
  boss rounds) with their own rng (`seed + 6047`): `titanes` (buildRounds adds a group of the
  heaviest big type that fits 40 % more budget, `g.titan`), `elite` (1 in 4: ×2 HP, +5 armour,
  unslowable, ×2 gold), `runas` (shield 40 %), `furia` (<50 % HP: ×1.5 speed), `vital`
  (regen 1.5 %/s, not bosses, stopped by poison), `portales` (every 5 s three jump 100 ahead),
  `terremoto` (every 9 s three towers off 2 s; rods protect). `L.grandes` (1.5) weighs big
  types more from round 60.
- **Powers**: `alientoJade`, `canonHumano`, `olvido` (`e.calladoT`), `agujero` (zone with
  `retiene`), `pausa` (`detiene` with ×1).
- **Flotas** (`L.flota: {desde, de, a, max}`, owner's idea: «enviar muchos de los más duros»):
  from round 50 every non-boss round gets an extra group of the highest big type of the ladder
  already unlocked (tanks and balloons alternating — the other side while one has no ranked type yet —, own rng `seed + 7919`), paid with `de`→`a`
  extra parts of the round's budget, n ≤ `max`, `g.flota` → `e.flota`, inherited by children.
  **They pay ¼ gold** (`oroDe`): paying full, more flota meant more economy and the bot lost
  *fewer* lives. The preview shows «🛸 Flota ×n» (`roundPreview().flota`).
- **Numbers** (Nov 1, re-balanced on the owner's request «x14 tal vez sea mucho»): `vidaTarde`
  from round **20** to 100: Jade x11, Circo x7, Biblioteca x12, Estelar x12, Tiempo x14 (the
  card shows it); flotas `a` 2.0 / 0.8 / 2.0 / 2.2 / 3.6. Jade and Tiempo don't sell the
  Dragon, none sells the Desintegrador, and Tiempo doesn't sell the Mortar either.
- **How it was measured** (the first calibration was wrong): `mixta` with `--ayuda 100` loses
  whole rounds from 60 on in every late kingdom, so it measures nothing there. Instead give
  every kingdom the same handicap, `--vida 0.15` (enemy HP ×0.15, bosses untouched), and read
  `sin jefes [...]` (lives lost outside boss rounds; each escaped boss is 9999 and drowned the
  signal), rounds 61–100, two seeds (`--semilla 1` / `2`: they differ up to 2×). References:
  Esporas 0.3k, Archipiélago 62k, Noche 85k. Final: Jade ~45k, Circo ~61k, Biblioteca ~66k,
  Estelar ~74k, Tiempo ~91k. What the measuring taught:
  - `vidaTarde` barely matters while a kingdom sells the **Desintegrador** (% of max HP) or the
    **Dragon** (fire ignores armour): with them Tiempo lost 3.7k at x16, Biblioteca and Estelar
    29k/14k. Remove them before touching numbers.
  - **Map shape** dominates: Tiempo's first map funnelled three paths into one 670 px exit, the
    second crossed them all in the centre (577 sites saw all three paths within 170 px); either
    way the bot lost nothing before round 82 even at x16. The third has two far crossings of
    two paths each and three exits (~148 such sites): 30k → 88k at the same numbers.
  - In rounds 31–60 Circo costs the bot ~18k (era 3: ~7–10k); the others ~1–3k.
- Art: 21 new `ART` shapes (supertank/blimp got a rank 4), towers and heroes in
  `TART`/`HERO_ART`, maps `jade`, `circo`, `biblio`, `estelar`, `tiempo` with their own rules
  (`CUARTA` in render.js: `sueloCuarta`, `CAPAS_CUARTA`, `caminoCuarta`, `bordeCuarta`,
  `itemCuarta`, `obstaculoCuarta`, `escenaCuarta`, `escenaOverCuarta`), state overlays in
  `drawEstadoCuarta`, late-event overlays in `eventoEncima`.

## Knockback and crowd control

Every push back along the path goes through `Game.retrocede(e, px, src)`:
Ancla, bumerán/balista/géiser pushes (`push(e, amt, src)`) and Ra'kesh's
Tormenta. Each **tower** has its own cap per enemy, `KB_TORRE` (260 px, big
180, boss 140; the Tormenta ×1.5), kept in `e.kb[towerId]`, and its push
yields `KB_SUAVE / (KB_SUAVE + what the other towers pushed)` (520/360/280),
never zero; `e.pulled` is the total. **Children inherit `pulled` and `kb`.**
History: no cap at all let buffed knockback towers keep rounds from ending;
then one lifetime cap per enemy (`KB_MAX`) made the back towers spend it and
the enemy walked through the front ones immune (owner disliked it). One tower
alone pushes as with the old cap; `prodefender-bot.cjs --estrategia control
--ayuda 100` lost slightly fewer lives in Dunas/Glaciar/Caldera and the same
elsewhere. Nyx's Grieta rewinds each enemy **once**
(`e.rifted`, also inherited). A freeze leaves 1 s of `freezeImm` after it ends
(`FREEZE_IMM`; re-freezes only slow), the same idea as `stunImm`. Do not add a
new push that writes `e.dist` directly.

## Pinchos (spikes, like Bloons' road spikes)

`PD.PINCHOS` in `engine.js`: a pile bought from the shop (row under the hero,
key K, `'@pinchos'` in `ui.placing`) and dropped **on the path**
(`spikeSpot`: nearest point of a non-jump segment within `PATH_HALF`, not on
another pile, at most `max` 10). Each ground enemy that walks over it takes one
hit (once per pile, `hit` ids reset at `endRound`) and spends `gasto` spikes
(big 3, boss 4) for `multi` × the damage (phys, ap 0.5); 12 spikes; it lasts
until spent, across rounds (`snapshot.spikes`). Cost and damage follow the
round (`costo`, `danio` = 5 × the round's enemy HP scale). Player action →
op code 6 in `prueba.js` (`Grabadora.pinchos`).

## Balance tools (`colabtex/scripts/`)

- `prodefender-bot.cjs`: a bot that plays well (shooting range per tower and
  tier on the real engine, spends by damage per gold, expert build order) and
  prints the round reached, lives lost per decade and how far enemies get.
  `--reino nuevos` plays kingdoms 6–10; `--estrategia adapta` adds the
  second-era counters (no electricity against Storm Elementals, lightning rods
  over its priciest towers, fire for the Hydra, varied damage types against
  Automata, and the witch/bubble/bell towers).
  `--motor DIR` runs another engine copy (e.g. `git archive` of an older
  commit) to compare; `--ayuda N` gives unlimited lives up to round N (its
  opening is weaker than a person's). Several minutes per 100-round game.
- `prodefender-analiza.cjs`: replays a proof from `soloPruebas` (console
  export) and prints it round by round: lives, gold, leaks by type, max
  advance, what was built. A proof only replays with the engine of its `ve`.
- `prodefender-aprende.cjs export.json`: replays the current-`ve` proofs of a
  console export that reached round 100 (`--todas`: all; longest per player and
  seed) and writes `prodefender-libro.json` — no uids, so it is committed:
  upgrade order per tower, preferred target mode, tower counts and levels every
  5 rounds, and each kingdom's best win move by move (`guiones`: `[ronda,
  cuándo, …]`, where `cuándo` is the step inside the round: most human moves
  happen mid-round, and replaying them before the round broke Cumbres). Re-run
  it after each new export.
- `prodefender-bot.cjs --estrategia humana` (the strongest bot): before every
  round it rebuilds the game from its snapshot with the same seed, so copies
  predict exactly, and tries plans on copies over two rounds (`--horizonte`):
  the kingdom's human script, the script moved 1/3/8 rounds earlier, or (no
  script) spending nothing (`--base ahorra`). If a round would cost lives, the
  rescue buys, one at a time, the cheapest tower or 1–2 upgrade steps that
  saves it (else the most lives saved per gold), selling its own extras when the
  script needs the gold; mid-round script moves run at their step and are
  rewound on a retry. Slow: 2–4 min a game with a script, up to ~1 h without.
  Oct 2026, seed 1, no help (lives lost; the human script's in brackets):
  Prado 0 (0), Dunas 0 (18), Glaciar 37 (32), Caldera 12 (25), Vacío 79 (97),
  Pantano 0 (2), Cumbres 0 (59), Fosa 0 (29). Without a human win it does not
  get far yet: Engranajes 13, Eclipse 15, Necrópolis 49 (`mixta`: 9, 12, —).
  What the export taught: winners open with Dragon, Prism or Ballista, add
  Frost Cannon and Beacon before round 15, push few towers deep (Prism 4-2)
  and buy the hero late; `mixta` spams Spike Launchers and dies by round 9–27.

- `prodefender-haz.cjs`: a player modelled on the people who win (few deep towers, all in
  one spot under a totem; on a map whose paths never meet, split between them). Searches
  plans over snapshots (`--haz`, `--planes`, `--hilos`) or, with `--rapido`, just spends like
  a winner. **To compare two balances**: `--rapido --sinlimite --haz 1 --planes 1 --rondas
  --reino li --desde foto.json --cambia '{"vidaTarde":…}'`, which counts the lives that
  would be lost per round, from the same snapshot. Its opening is worse than a person's:
  read it against a kingdom somebody has won, never as an absolute.

## Engine version 5 (Oct 29): stacked buffs and slow, huge bosses

- **Buffs**: in `recalcAll` the auras of one tower type keep the best (two totems do not
  stack), but different types add up (totem +25 % rate + rod +30 % = +55 %; damage
  multipliers add their bonuses; armour pierce caps at 100 %). Version 4 took the best of
  all sources.
- **Bosses** (`JEFE` in engine.js): x20 HP, a fifth of the speed (the owner asked for «un
  tercio o menos»; at 1/3 no human script beat the round-100 boss of Caldera, Pantano or
  Fosa, at 1/5 all three win), summons 10× further
  apart (at the old pace a x20 boss filled the path with minions: that, not the boss,
  is what leaked in Caldera/Fosa round 25; slowing them changed nothing), and immune to
  slows, freezes, stuns, auras and holds (pushes still at 25 %, walls and soldiers still
  block).
- **Crowd control** (`CC` in engine.js; owner: «que no dejen de frenar o empujar de la
  nada»): no hard per-tower push cap — each tower's push on an enemy decays smoothly with
  what it already pushed (`kbPiso` 15 % floor) — and the «ronda eterna» no longer cuts
  everything at `hurryT`: `ccF()` ramps slows, freezes, stuns and pushes down over
  `rampa` 60 s to `piso` 25 % (enemies still walk, so rounds end). `CC.nuevo = false`
  restores the old rules for comparisons.
- **Kingdom numbers by version** (`PD.nivel(li, ve)`, levels.js `v5`): kingdoms 12–15 keep
  their v4 numbers for v4 runs and use a gentler ladder for v5 (Esporas x2 / pacts 6 %,
  Espejos x4 / 8 %, Archipiélago x6 / 10 %, Noche x9 / 12 %): the bot measured the
  Necrópolis → Esporas jump at x18. `buildRounds(li, L)` caches per numbers object.
- Both only for `this.ve >= 5`. Games started on 4 keep their rules (`prueba.js`:
  `VERSIONES = [4, 5]`, the version travels in the saved run and the proof), so no
  half-played run was thrown away and old records still verify.

## Engine version 6 (Nov 17 2026): slower bosses, new towers in kingdoms 18–20

- **Bosses at half the v5 speed** (owner: «tienen mucha vida y no son lo suficientemente
  lentos»): `JEFE.vel6` 1/10 of their base speed, same x20 HP. `esbirros6` 20 keeps the
  minions per stretch of path as in v5 (they live twice as long). `jefeVel`/`jefeEsbirros`
  in engine.js pick by `this.ve`. A boss round now lasts ~650–1000 s of game time (v5:
  330–770 s); the bot used to cut rounds at 900 s, now `RONDA_MAX` 2400.
- **Towers per version**: `L.v6` in levels.js (on top of `v5`, `PD.nivel`). Biblioteca,
  Estelar and Tiempo (owner: «muy difíciles con las torres actuales») swap towers the bot
  never upgraded: Biblioteca −Segador −Cañón Gélido −Obelisco +Voltaico +Alquimista +Colmena;
  Estelar −Géiser +Colmena; Tiempo −Faro −Cañón Gélido +Voltaico +Alquimista. Still no
  Desintegrador anywhere, no Dragon in Tiempo. Measured as in «Fourth era» (`--ayuda 100
  --vida 0.15`, `sin jefes`, rounds 61–100, old engine via `--motor`): Biblioteca ~71k → ~52k
  (seed 1), Tiempo ~84k → ~34k. Estelar could not be measured this way: its bot plays a few
  deep satellites, and any extra tower in its rotation (Colmena, Obelisco, Alquimista, even
  Huertos) spread its gold and lost more; taking out the Sierras lost the tanks (49k → 80k).
  So Estelar only lost the unused, ground-only Géiser.
  `PD.towersFor(li, ve)` / `PD.heroesOf(li, ve)` take the game's version: prueba.js checks
  placements with `st.ve`, the shop uses `game.ve` (a resumed v5 run keeps its old shop).
- v5 runs and records replay identically (scripted 30-round games in 8 kingdoms hashed equal
  on the old and new engine); `VERSIONES = [4, 5, 6]`, tags `pd-14`.
- The bot placed Huertos and Tótems even where the kingdom does not sell them (Estelar and
  Tiempo had farms in every measurement before this); fixed with `this.vende`.

## Engine version 7 (Nov 17 2026): three new towers for kingdoms 18–20

Owner: «está difícil aún, agrega tres torres nuevas… creativas… que al menos 1 ralentice
en una buena área». All three are sold in Biblioteca, Estelar and Tiempo only (`L.v7`,
appended at the end of `TOWER_ORDER`, `nueva7: true` so `realmTowers` in main.js shows them
as new there; `realm` 19/18/17 only keeps the card's «de reino» count right).

- **Telar de Ámbar** (`telar`, `tTelar`): weaves webs (`this.telas`, cleared at `endRound`,
  dropped when the tower is sold) half a second ahead of an enemy not already in one of its
  webs. A web slows everything inside (`applySlow`, so bosses and elites stay immune), and by
  path: more/bigger webs, flyers (`webAir`), a 1 s hold on entry once per web (`webHold`, not
  big ones); poison (`webDps`) and `webAmp` (+% damage taken, `e.telaAmp` until
  `e.telaHasta` > `rt`, added in the era-4 `amp4` of `damage`).
- **Yunque Estelar** (`yunque`, `tYunque`/`landYunque`): a shell with `yunque: true` falls
  on the strongest targets; the hit is `dmg × bigMult (big and bosses) + armour × armorX`
  (armour becomes damage, `ap` 1), the shockwave gives `splash` of `dmg` to the rest,
  flyers included; `crack` sets `e.corr` (armour −N, 6 s).
- **Pilón de la Aurora** (`pilon`, `enlazaPilones`/`tPilon`): each pilon links to its
  `links` nearest pilons within `range`; a fence is burned once, by the stronger of its two
  pilons (tie: lower id), and hits everything within `width` of the segment (camo and
  flyers too, `dot`). `t.vallas` is what render.js draws. Alone it only zaps (`zapDmg`).
- Old games are untouched: every new rule runs only with the new towers, `amp4` adds 0
  without `telaHasta`, and `webDps`/`zapDmg` in `DANIOS` are absent on old towers.
  Checked: scripted v5 and v6 games hash identically on the v6 and v7 engines.

## Engine version 8 (Dec 16 2026): Tiempo sells all five fourth-era towers

Owner: «está demasiado difícil, propongo empezar habilitando todas las torres nuevas de la
cuarta era». `L.v8` in levels.js (`CAPAS` now `[5, 6, 7, 8]`) adds Pagoda de Jade, Ruleta del
Payaso, Grimorio Viviente and Satélite Orbital to El Corazón del Tiempo (it already had the
Cronotorre). Only the shop list changes; `realmTowers` in main.js shows on the card every
fourth-era tower (`realm` ≥ 15) a fourth-era kingdom sells. `VERSIONES = [4, 5, 6, 7, 8]`, tags
`pd-16`. v6 and v7 runs replay identically (scripted 12-round games in kingdoms 16, 18, 19, 20
hashed equal on the old and new engine); a v7 run in progress keeps its old shop.
Measured with a legal Grabadora player (real gold and lives, proof verified): on v7 a strong
player stalls at round 9–11 (Sombras at 9, the Portaescudos Horde at 10); the owner's own
record is round 21.

## Engine version 9 (Dec 22 2026): kingdoms 16–20 made winnable

Owner: «parecen estar imposibles de pasar, el 17 es el único que alguien hizo hasta el 100».
Read from the players' replays (a console export; it holds uids, never commit it):

- Runs died in **rounds 5–25**, not late: the only Circo win lost 56 of its 70 lives there and
  none after round 50, with 200k gold unspent. The kingdom's own enemies did it (Acróbata,
  Cometa, Terracota, Jinete, Autómata de Cuerda, Eco), arriving with two or three towers up.
- One big enemy through took 60 % of the lives.
- Winners: 2–3 towers at round 10, ~7 at 20, 11–15 at 50, clustered where the paths meet, in
  the totem's radius. Prisma 4-2, Campanario 4-2 and Pagoda 4-2 do most of the damage: the
  Campanario (% of max life) is what makes the late tanks beatable.

`L.v9`: 80 lives, `fugaMax` 0.35, enemy life ×0.65 up to round 20 (`vidaTarde.inicio`), own
enemies later and rarer (`atacantes`), smaller `flota`, and a tower more in three shops:
Campanario (Biblioteca and Estelar), Faro (Tiempo, whose Sombras had no cheap
detection). Tiempo is softest on paper (×0.45 to round 35, ×4 at 100) because its
three paths do not meet: one spot covers half of what it covers elsewhere. The Jinete weighs
0.12 but still fills Estelar's round 30 (single-type round).

Lives the same bot would lose (unlimited lives, 120k gold at round 50, no towers, seed 1),
rounds 50–100. The yardstick is Circo with the version 8 numbers, which a person did win:

| | 51–60 | 61–70 | 71–80 | 81–90 | 91–100 |
|---|---|---|---|---|---|
| **Circo v8 (won)** | 3216 | 3746 | 2467 | 7038 | 18766 |
| Jade v9 | 16 | 263 | 950 | 7937 | 9968 |
| Circo v9 | 2857 | 3321 | 1783 | 5597 | 15684 |
| Biblioteca v9 (to 96) | 1413 | 184 | 930 | 6629 | 11754 |
| Estelar v9 | 1198 | 137 | 523 | 3542 | 8674 |
| Tiempo v9 | 2736 | 3654 | 4500 | 7618 | 7027 |

The same player's real openings, replayed with the new numbers, lose 73 → 23 lives in Jade,
146 → 48 in Circo (to round 30), 41 → 8 in Tiempo (to 27) and 626 (to 44) → 16 (to 35) in
Estelar. Jade's round 99 snapshot now clears round 100 without a leak. No person has won
16, 18, 19 or 20 on version 9 yet: look at new replays before touching them again.

## Fifth era: kingdoms 21–25, «Los Mundos Vivos» (owner's request, Dec 22 2026)

Owner: «Crear 5 niveles nuevos, más creativos y visualmente atractivos que los anteriores,
con contenido novedoso, y que salga un nivel nuevo a la semana, pero que el primero esté
disponible hoy». `abre`: Dec 22, Dec 29, Jan 5, Jan 12, Jan 19 (Tuesdays, Chile's day).

| World | What moves / is touched (`Q` in quinta.js) | New tower | Boss |
|---|---|---|---|
| Expreso de Navidad | train on a closed track crosses the path and rams ground enemies; tap: whistle (x2.5 speed and hit, 20 s rest). A gift drops per lap: gold, energy, cocoa (+30 % attack speed), snowstorm. At most one every 5 s, five on the map | `bolanieve`: snowballs roll up the path and grow | `krampus` |
| Ciudad Neón | two bridges pick the route of whoever has not reached them; switching mid-round shocks the closed street (14 s rest) | `fuegos` | `djMedianoche` |
| Reino de Caramelo | three carousels carry their towers around (+20 % rate); tap: reverse and spin fast | `chicle` | `majestadPastel` (three floors, each resists a damage family) |
| Valle de las Cuatro Estaciones | the season changes every five rounds; the Great Tree gives each season's gift (45 s rest) | `guardian` | `ciervoEterno` (four forms) |
| El Cartucho Perdido | surprise blocks appear for 9 s; streak up to x2 | `arcade` | `jefeFinal` (three phases) |

- Any of the 15 heroes (`heroes: 'cualquiera'`), pacts, events and a power per world
  (`PD.PODERES_QUINTA`), music themes 5–9 in audio.js (`TH.tema`), no `flota`.
- `vidaTarde {desde, hasta, x}` in the level: enemy life grows up to `x` between those rounds.
- Damage of the map is tied to `vidaQ()` (the round's enemy life), so it stays useful at 100.
- Levels screen: worlds first when unlocked, with «¡NUEVO HOY!» / «¡NUEVO ESTA SEMANA!»;
  `FILA` = 20 is the number of kingdoms unlocked in line.
- **How the difficulty was set**: a bot that buys few towers and upgrades them (as the people
  who win do), with 4 lives of retry. It clears Prado and Glaciar and dies before round 21 in
  Vacío, Pantano, Fosa, Eclipse, Necrópolis, Esporas and Archipiélago. Navidad: clears 100 or
  reaches 93 tapping, 62 without tapping. Cartucho 89, Caramelo 71, Estaciones 62, Neón 44
  (this bot plays the bridges badly). A gift per train kill made Navidad trivial: hence `cada`.
- Kingdoms 1–20 replay identically (scripted games hashed equal before and after), so
  `VERSION` stayed at 8; the tag moved to `pd-17`.
- The Novedades slide is `mundosvivos` (recorded in kingdom 21, `portadas/banners.cjs`).
