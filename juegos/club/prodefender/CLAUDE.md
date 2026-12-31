# PRO DEFENDER — notes for Claude

Solo Club game of Juegos: a tower defense with 20 kingdoms × 100 rounds (four
eras of 5) and 5 **Living Worlds** (fifth era, one per week, Dec 22 2026 – Jan 19
2027), 37 towers, 15 heroes and 110+ enemies, written by the owner as plain scripts (no build) and integrated here. Shared club rules (proof, castigo, modo celular) are in
`juegos/club/CLAUDE.md`; logros/coins/ranking wiring in
`docs/claude/juegos/perfiles-y-economia.md`; anti-cheat details in
`docs/antitrampas/prodefender.md`.

## Files (`js/`, loaded in this order, all with `?v=pd-N`)

| File | What |
|---|---|
| `data/enemies.js`, `data/towers.js`, `data/levels.js` | bestiary, towers and upgrade paths, maps + the round generator |
| `data/quinta.js`, `quinta.js` | fifth era: its data, and its rules (methods mixed into `PD.Game`, always behind `this.era5`) |
| `engine.js` | the simulation, no DOM (`PD.Game`); loads before `quinta.js` |
| `prueba.js` | `Grabadora` (records) and `rehace` (replays) — the proof |
| `render.js` | canvas drawing (all art is code); exports `PD.dib` |
| `quinta-figuras.js`, `quinta-arte.js`, `quinta-mundos.js` | fifth-era sprites, the Navidad world + shared hooks (`PD.arte5`), the other four worlds (`PD.mundos5`) |
| `audio.js` | synthesized sound and music (Web Audio) |
| `main.js` | screens, UI, local save, club wiring |
| `verificador.js` | Web Worker the page opens to replay proofs |

Balance knobs (from the owner's README) live in `data/levels.js`: `ANCHORS` and
`PD.growth` (enemy budget per round), `PD.lateMult` (extra hardening from round
44), `PD.hpMult`, `PD.roundBonus` (main income), `PD.incomeMult` (gold per
kill), `PD.hpBoost` (extra life applied at `spawn`: x1 up to round 3, x2 from
round 25, bosses x1.5 — it must stay out of `hpMult`, or `buildRounds` just
spawns half as many enemies), `PD.BOSS_SCALE`/`PD.BOSS_GROW`, each kingdom's
`pool`, and `PD.ABILITIES[].cd`. Changing any of them changes replays: see
Versioning. The Huerto was cut 40 % (owner: people filled the map with farms)
— do not raise it back without asking.

Round composition (`buildRounds`): from round 20 each group prefers the enemy
type that comes out in tens (`ideal`: 30, then 24, then shrinking from round 55
to 5 at round 100), like Bloons' zeppelins. The old fit let late rounds send
hundreds of 9-HP Sombras clamped to `maxN`, which also threw away most of the
round's budget. A group that still overflows `maxN` comes out **reinforced**
(`hpX`, up to x6, applied in `startRound`/`update`) instead of losing the budget. A group never
takes a type of which not even one fits its share (it switches to the heaviest
one that fits), and a kingdom's newcomer only opens its debut round if it fits:
before, `n = max(1, …)` sent the first Fortaleza at several times its budget.

**Late rounds climb the ladder of big enemies** (owner's request: not many of
the same small ones). `hpMult` is unchanged up to round 50 and then grows
0.015/round instead of 0.068 (x30 at round 100, was x356), so the budget buys
*bigger* enemies instead of inflating small ones; big types get a weight bonus
from round 45 (`grande`). The ladder (`enemies.js`, every kingdom's `pool`):
tanks Portador → Titán → **Fortaleza → Ciudadela → Leviatán** and flying balloons
**Zepelín → Dirigible → Acorazado Celeste → Arca**, each splitting into one of
the step below and one (or two) of two steps below (`children`), so each step
is worth ~2.5× the previous one and the top ones fit in a round's budget (with
two of the step below each, the threat doubled every step and they never
fit); from round 70 there are at most 5 groups, so each group's share is big
enough for them; shapes `supertank` and `blimp` in
`render.js`, scaled by `d.rank`. From round 55 the specials Estampida and Noche
de Sombras also admit big types, which come with the group's `mod` (`fast`
x1.35 speed / `camo`), inherited by their children (`Game.modifica`). Each
step has its own colour (`d.color`/`d.accent`: tanks blue → red → black/green,
balloons light blue → red → green → purple) and more spikes and skulls with
`rank`, so they read at a glance. Since big armoured types cost more than
`enemyThreat` says, `PD.lateEase` trims the budget from round 52 (half at 82),
and a non-boss leak takes at most 60 % of the kingdom's lives (`leak`; 35 % in
kingdoms 16–20 since engine 9, `fugaMax`): one lost Titán used to be 90 lives.

## Heroes (`towers.js`, after the 22 towers)

One per kingdom (`PD.heroOf(li)`), only in its own kingdom (`towersFor`) and
**one per game** (`canPlace` → `hasHero`). `kind: 'hero'`, `hero: true`; the
attack is `s.atk` (`tHero` reuses `tProjectile`/`tRail`/`tSniper` and adds
`tSun`/`tSlam`), each has an aura (`lifeRegen` at `endRound`, `shredAura` and
`ampAura` in `updateEnemies`, `slowAura`, or the Caldera's tower buff through
the totem code with radius `s.aura`) and an automatic ability from tier 0
(`selva`, `tormenta`, `invierno`, `erupcion`, `grieta` in `useAbility`; `s.abCd`
overrides `PD.ABILITIES[].cd`). Heroes may take **both** paths to 4 and
**one** of them to a 5th tier of 60000 (`canUpgrade` reads `ups.length`; the
UI draws `P.ups.length` pips, the 5th pink). Their tiers 1–4 cost 50 % more
than the owner's originals (with both paths at 4 they were the best value on
the map). They are appended at the end of `TOWER_ORDER` because proofs
store towers by index there — never insert a tower before them. In `main.js` the
hero sits above the shop on its own row (key H) and `shopTowers` keeps the
number hotkeys for the towers only.

## Living Worlds (fifth era, kingdoms 21–25) — rules

- **The map moves and is touched**: train and gifts (Navidad), bridges (Neón),
  carousels (Caramelo), Great Tree (Estaciones), surprise blocks (Cartucho). Every
  touch goes through `rec.tocar(x, y)` (op 9), never `game.tocar`.
- Nothing in `game.mu` may change by itself between rounds: what lasts goes in
  `fotoQuinta`/`cargaQuinta`, the rest is cleared in `terminaQuinta`, or a resumed
  run diverges. Kingdoms 1–20 never enter this code.
- They ask only for round 50 of the **Prado** (`pide: 0`; `PRIMER_MUNDO` in
  `verifica/prodefender.js`), and pay 100 coins a round like every kingdom from the 5th.
- `game.era4` is true from era 4 on: use `L.era === 4` for fourth-era texts.
- `diff` cannot be compared between kingdoms. A new fast, jumping or flying enemy enters
  at round 10+ : earlier, with two or three towers, it ends the run.

## Determinism — do not break it

- The engine's randomness is `this.rnd()` (mulberry32 seeded per `Game`).
  **Never add `Math.random` to `engine.js`** (the only one left seeds the menu
  demo); `render.js`/`audio.js` may use it, they never touch game state. The
  renderer is read-only except for `f.sp` on `g.fx`.
- **`main.js` never calls `game.place/upgrade/sell/startRound/update` or sets
  `t.mode` directly**: everything goes through `rec` (the `Grabadora`:
  `colocar`, `mejorar`, `vender`, `modo`, `ronda`, `tick`). A direct call is not
  recorded, the replay diverges and the round is rejected (and punished).
  `PD.debug` was removed for the same reason.
- A new player action that changes engine state needs its own op code in
  `prueba.js` (`aplica`) and in the Grabadora.
- Between rounds the engine only runs `QUIETO_MAX` (3 s) after the last action
  or the end of the round; the screen keeps animating with `ui.vt`, which
  `render.js` uses instead of `g.time`.
- Saved runs are `{snap, pr}` (`rec.guardado()`): between rounds, the current
  snapshot; mid-round or after losing, the snapshot taken when the round began
  (`pr.c = 1` after a loss: resuming spends a retry). Resuming cuts the log back
  to the snapshot and appends a reload op (code 5). Runs without `pr` or with
  another `pr.ve` are dropped on load.

## Versioning

Bump **together** whenever the engine, the data or the step rules change:
`VERSION` in `prueba.js`, every `?v=pd-N` in `index.html`, the `importScripts`
in `verificador.js` and `RUTA` in `colabtex/src/juegos/solo/verifica/prodefender.js`
(then `npm run build`). `tests/prodefender.test.cjs` checks that the page and the
worker load the same `?v=`. **Rebalancing a kingdom goes in a layer** (`L.v9`, `CAPAS` in
levels.js), never over the old numbers: runs and proofs of versions 4–8 still replay with
theirs. A layer may set `lives`, `vidaTarde` (`inicio` = enemy life before `desde`), `flota`,
`fugaMax`, `atacantes` (`{type: [debut round, weight]}` over `pool`) and `torres`. A proof from another `ve` is rejected as «otra
versión» (cache, not cheating: no castigo).

## Saving records to the cloud (keep the download low)

Every record round is a new `partida` whose proof is the **whole game since
round 1**, so a 100-round run used to leave up to 100 growing copies in
`soloPruebas` (never deleted), and the console, exports and the admin audit
downloaded them. The record is still saved **every round** (owner's choice:
a 10-round batch was tried and reverted), but:

- **Resent if lost**: a round that beats the record is noted in the local
  save (`save.pend[li] = {r, t, p}`: round, time, `rec.prueba()` at that
  round's end) and sent by `manda(li)`. It is deleted when `club-tabla` shows
  the row (or on a rejection that is not «No se pudo comprobar…»); if the
  frame closed before the page saved it, `recorreTablas` resends it on the
  next open. The game still sends the usual v1 proof, so a stale iframe or
  worker never meets a new format.
- **One proof per account and kingdom** (`UNA_PRUEBA` in
  `verifica/prodefender.js`): after the new row commits, `guardaClub` deletes
  the previous record's proof (or its own, if another tab saved a better one).
  The `soloPruebas` rule lets the owner delete any of theirs **except** the one
  their row names; until the rules are published the delete just fails.
- **Stored compact** (`v: 2`, `compacta`/`expande` in
  `verifica/prodefender.js`, applied through `pruebaGuardable` in
  `verifica.js`): all moves in one string, a letter per op code and base-36
  numbers, the step as a delta within its segment. About 45 % of the v1 size;
  `compacta` only returns v2 if it expands back identical, and the verifier
  expands before replaying. `prodefender-analiza.cjs` expands too.

## In Juegos

- Route `#solo/prodefender`, card `prodefender` in `salon-datos.js`. Guests play it
  (`EN_LA_NUBE` is false: no tables, no coins, nothing saved; not a guest destacado). The iframe is **always full window**
  (`PLENO` in `solo/club.js` → `html.jg-club-pleno` in `juegos.html`), like PRO
  HERO; the game's own «← Volver a Juegos» / «← Juegos» buttons click the
  hidden `.club-volver` link that `conexion.js` adds.
- Twenty-five tables `club-prodefender-<reino>`, `puntos` = best round, `tiempo` = ms
  of game time. `main.js` reads the tables of the open kingdoms once on open (`recorreTablas`,
  via `Club.category` + `club-tabla`) to adopt cloud records and unlock
  kingdoms (round 50 opens the next one), and sends `Club.result` for each
  round that **beats** the cloud record (see «Saving records to the cloud»
  above). The levels screen
  shows each kingdom's table in its `<aside>` (where `conexion.js` puts the
  panel) and the coins won so far.
- **Coins** (owner's spec): each new round of a kingdom's record pays 20 × the
  kingdom number, once: 2000/4000/6000/8000/10000 for reaching round 100 of
  kingdom 1–5, 10000 each for kingdoms 6–25 (100 a round), and beating 60 with 70 pays only the ten new rounds
  (`monedasProdefender` in `monedas.js`, from the row like every club record).
  **No per-game pay**: `prodefender` is not in `PAGO_CLUB`/`JUEGOS_CLUB`, and
  `alResultadoClub` in `juegos-main.js` skips `marcaJugadaClub` for it and
  announces the new coins instead. Logros (`SOLO.prodefender`, low `NIVEL`
  digits) and podiums pay as in every club game.
- Local save is per account: `Club.storageKey('prodefender.save.v1')`. There is no «Borrar progreso» button (the owner removed it).
- Volume: `volumen.js` draws into the `[data-volumen]` slots (menu and HUD;
  hidden in the HUD under 600 px and in phone mode), and the game keeps its own 🔊 (M) and the
  music/effects sliders in the pause menu.
- **Sound effects have a concurrency cap** (`A.play` in `audio.js`: `ATK_MAX`
  tower attacks, `VOCES_MAX`/`VOCES_DURO` in total, counted on `ctx.currentTime`)
  and a limiter after the compressor; the context uses `latencyHint:
  'playback'`. Without them a big map crackled and then went silent (the
  audio thread could not keep up). `audio.js`, `render.js`, `main.js` and the
  CSS are not in the proof, so their tag can move alone (e.g. `pd-13m`)
  without `VERSION`; the test only ties the five files the worker loads.
- **Phone mode** (`acomodaMovil` in main.js, «Celular»; CSS `html.pd-movil` + `pd-vert`/`pd-horiz`):
  a touch screen whose short side is ≤ 600 px (measured in the frame: it fills the window).
  Portrait: thin HUD on top, the map full width, the round bar (`.hud-acc` moved into
  `#barra-acc`) and the shop below. Landscape: the map at full height, `#hud` moved into
  `#side` above `#side-cuerpo`, and `.hud-sis` (⛶ 🔊 ❚❚) floating on the map's corner. Only
  nodes move; the buttons keep their listeners. ⛶ is fullscreen (the club iframe has
  `allow=fullscreen`; hidden where `fullscreenEnabled` is false, i.e. iPhone). On a phone at
  most two toasts show (`colaToast` queues the rest), shorter, closed with a tap; the tower
  panel lists the upgrades before the stats.
- **Placing with a finger** (`ui.tactil` = the last pointerdown was not a mouse): choosing a
  tower, the pinchos or the power does not follow the pointer; a ghost appears on the map
  (`ui.fantasma`, at `ui.mouse`: near the last placement or the centre, at a valid spot that
  reaches the path; the power on the most advanced enemy). It is dragged **relative** to the
  finger from anywhere on the map (the finger never covers it), a short tap moves it there,
  and on release an invalid spot snaps to the nearest valid one within 45 (`acomoda`).
  `#coloca` covers the shop with ✔/✕ and the reason it can't (`motivoNo`); ✔ calls the same
  `rec.colocar`/`rec.pinchos`/`rec.poder`, so the proof is unchanged. Selling with a finger
  asks for a second tap; tooltips are off on touch (a tap also fires `mousemove`). The mouse
  flow is unchanged. `render.js` draws the arrows around the ghost.
- **Tower panel** (`statsRows`/`renderInfo` in main.js): numbers go through `n1` (3 significant
  digits below 100, the integer from 100, Spanish comma — `19,6 s`, not `19.599999999999998`),
  rows longer than half a column span both (`anchaFila`), and the grid is `minmax(0, 1fr)`:
  with `1fr` one long value pushed the other column out of the panel. Every kind needs its own
  rows if it has no `s.dmg` (Satélite, Cronotorre showed «NaN»). Checked by opening the panel of
  every tower in every tier combination, with and without support nearby, at four viewports.
- **Tower size on screen** (`escalaVista` in render.js): each type is scaled once so its
  unupgraded drawing covers the same opaque area (radius `VISTA_TORRE` 22, heroes
  `VISTA_HEROE` 24); before, art ranged from 21 to 26. Drawing only: `def.size` still sets the
  spacing between towers in the engine, so placement and proofs are unchanged.
- **Cursor**: on the map it is a big yellow crosshair with a black outline
  (`#cv.cur-grande`, an inline SVG); the pause menu's «Cursor» select switches
  back to the system crosshair (`save.settings.cursor = 'clasico'`).

- **Videos**: with `?repite=1`, `main.js` stops before the game loop and replays
  a proof with `PD.Prueba.repite` (`juegos/club/CLAUDE.md`, «Repeticiones»). It must
  apply moves exactly like `rehace` (tested).

## More detail: `CLAUDE-DETALLE.md` (not auto-loaded)

These parts were moved to `CLAUDE-DETALLE.md` next to this file to keep the context small. Never Read it whole: `grep -n` a word from the list, then Read just that part with `offset`/`limit` (`grep -n "^#" CLAUDE-DETALLE.md` lists every section). New delivery notes and long explanations go there; this file keeps only what every edit needs.

- Fifth era: kingdoms 21–25, «Los Mundos Vivos» (owner's request, Dec 22 2026)
- Second era: kingdoms 6–10, one opens each day (owner's request, Oct 2026)
- Third era: kingdoms 11–15, «La Era del Caos» (owner's request, Oct 2026)
- Fourth era: kingdoms 16–20, «La Era de los Titanes» (owner's request, Oct 31 2…
- Knockback and crowd control
- Pinchos (spikes, like Bloons' road spikes)
- Balance tools (`colabtex/scripts/`)
- Engine version 5 (Oct 29): stacked buffs and slow, huge bosses
- Engine version 6 (Nov 17 2026): slower bosses, new towers in kingdoms 18–20
- Engine version 7 (Nov 17 2026): three new towers for kingdoms 18–20
- Engine version 8 (Dec 16 2026): Tiempo sells all five fourth-era towers
- Engine version 9 (Dec 22 2026): kingdoms 16–20 made winnable; how people win, and how to measure
