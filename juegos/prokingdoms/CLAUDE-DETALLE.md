# Pro Kingdoms — detail

Detail moved out of `juegos/prokingdoms/CLAUDE.md` (which is auto-loaded) so it is only read on demand. Grep for the section you need and Read only that part.

## Interface, sound and performance

- `js/ui.js` is split: new windows get their own file in `js/ui/` and add functions to `PK.UI`. The core calls
  `UI.barracksQuick`, `UI.enemyText` and `UI.bestVs`: keep them on `UI`.
- **Redraws keep scroll** (`UI.rerender`, `refreshPanel`); pass `rerender(true)` when switching tabs.
- Grouped menu (`GRUPOS`, `agrupar`); buttons keep their `MENU_VER` rule. `.job-row` has 6 grid columns.
- **Sound:** every sound is a recording in `sfx/` with a measured gain (`GAN`); the synthesized `switch` is the
  fallback, do not delete it. Music and ambience go through `sfx.js`' master (M and the shared volume reach them).
- **Vehicles** (`js/vehiculos.js`, `pk-46`): cart, carromato and barge are small 3D models (boxes, ellipsoids,
  cylinders, wheels) rasterized to pixel art in 8 directions (z-buffer, 4 face tones, dark outline), cached per
  colour/cargo/direction/frame (~4 ms each the first time). `S.cart(col, carga, dir, cuadro, anda)`: `dir` 0..7 (45°
  steps in tile space, 0 = +x) or the old `flip` boolean (caravans). Direction comes from movement with
  hysteresis (`Sp.rumboDe(u)`, drawing only). Animals move tail and ears while parked (render passes a slow frame).
- **Portraits** (`js/retratos.js`, `pk-50`): 36×36 drawn from the seed (face shape, skin, eyes, brows, nose, mouth,
  age, 11 hair styles, beards, freckles, scar, earring); the class sets clothes, headgear and background, the hero's
  `rasgo` the expression. `elegir` always rolls every die even when a trait is fixed (fixing one must not change
  the rest of the face). Story characters fix theirs in `D.PERSONAJES[x].rasgos` (Valdés' patch, the crowns, Tobías'
  monocle); a character turned hero keeps them (looked up by seed + class). Pass accessories draw with the old 24×24
  coordinates scaled (the test looks for them in `retratos.js`). `H.parpadear(img, h)`: whoever talks blinks.
- **Animals and figures** (`js/fauna.js`, `pk-50`): shaded ellipses and strokes with two-segment legs walked by phase,
  outlined, at double resolution (`k: 2`) like villagers. Wolf (6 frames, map and battle), deer (3 poses per deer,
  alternated by `render.js`), the rider's horse (gallop), battle bear, skeleton, golem and flying dragon (cached per
  frame in `batalla.js` `fauna()`), the Coloso statue and the dragon on the tower (stamped
  with the painter's `img`). The wonder `m_coloso` has its own statue at full size (`F.coloso`, `pk-52`; scaling the
  small one ×1.32 blurred the face): gilded helmet and face drawn pixel by pixel from a map (`CAB`), the rest with
  shapes, built by phases. The shield goes on the spear arm with the fist on its rim (`pk-53`; resting on the
  ground it looked stuck to the foot). A speckled green patina was tried and removed (read as dirt). The old box sprites stay as fallback
  when `PK.Fauna` is missing. `S.hit` scales by `k`.
- **Welcome guide** (`js/guia.js`, `PK.Guia`, `pk-48`, longer in `pk-49`): Tobías the steward walks a new kingdom
  through 27 steps (TC → villager → gather wood → house → lumber camp and its radius → a battle → Misiones). The
  battle is not an expedition: `B.empezar` with id `990000001` (not in `S.exp.runs`, so no losses or loot of its
  own), 6 militia against wolves at 30% of their strength and double life, paused until «Cargar»; it is re-armed
  on reload. `libre` steps show no veil (watch the fight) and the dialog fades after 7 s. Placing steps put the
  ghost on the guide's spot and, on touch, highlight it with its ✓ ✕. Missing resources for a step's building are
  given (toast). Each step either talks or highlights ONE target (dark
  veil with a hole, gold ring, pixel hand) and waits for its `listo()`; clicks outside the hole are blocked. Targets
  are found by data attributes (`data-guia`, `data-g`, `data-mid`, `data-b`), never by text (i18n). Each step's
  `antes()` re-creates what it needs (selects the TC, opens the submenu/window) so a reload resumes at
  `flags.guia`; `'fin'` when done or skipped. Not on the sea or `?timelapse`/`?piloto`. Gift on finish: once
  (`flags.guiaRegalo`). «Hazlo por mí» appears after 8 s with no target. Repeat from Opciones. Check with real
  clicks on pc, phone and landscape before changing a step.
- Landscape phones over 900 px wide also get the folding panel header (the `≤900px` blocks include
  `(orientation: landscape) and (max-height: 500px)`). Landscape toasts sit bottom-right, 290 px wide, 2 lines,
  at most 2: centred they covered the middle of the map.
- The standalone page has `data-i18n-sin-selector`: the floating language button covered game buttons. In
  landscape (≤500 px tall) menu labels are hidden, otherwise the wide menu slid under `#acciones` and hid «Libro».
- **Troop pickers on phones** (pk-76): `armyPicker` (conquest, reinforcements, fortress, Ciudadela) shows only units
  you have at home and `.raid-in` wraps. With the 12 Cuartel units in one row it ran off a 390 px screen, so rams
  and siege towers could not be chosen. `.modal select` has `max-width: 100%` (the tactic select was 800 px wide).
  Check new windows at phone width.
- Fog (`fogPaint`) paints only inside the map diamond: painting outside cut buildings and trees on the edges.
- **Performance** (`pk-32`, 300 villagers): the villager sprite cache is an LRU `Map` with a per-frame budget; `mine()`
  in `game.js` is cached (never mutate what it returns); one `fillStyle` per figure; while a battle is open the map is
  not drawn. Measure with `node tools/rendimiento.js`.

## Logistics plan (`PLAN-LOGISTICA.md`)

### L1, routes by time and carts with origin and destination (`pk-41`)

- **`W.rutaCosto(sx, sy, goal, costo, minCosto, maxIter)`** is the A* by time: each tile costs `1 / speed` for that
  traveller (`Infinity` = blocked) and the heuristic uses the fastest tile, so it never overestimates. Villagers,
  wolves, bandits and troops keep `W.findPath` (cost 1).
- **Cost tables per profile** (`L.tabla(perfil)`, `L.PERFIL_DE[kind]`) are rebuilt only when `W.roadVer`,
  `G.blockVer`, `W.terrVer`, `W.apVer` or the road bonus change. **`L.factor(perfil, k)` is the one speed rule**:
  `step()` uses it too (`L.factorUnidad`), so a route's estimated time is the real one.
- **Paths are cached per route** (`L.camino(a, b, perfil)`), at most 2 recomputed per game step (`presupuesto`); a
  stale one is used until its turn. The offline calculation forces them.
- **`step()` only shortcuts a cart through tiles of the same speed** (`parejo` in `entities.js`). Without it a cart cut
  the corner of an L-shaped road through the grass.
- **Routes** (`st.logi.rutas = [{ id, de, a, res }]`, `u.ruta`): load at origin, wait there when there is nothing to
  carry («Esperando carga», leaves with half a load or after 60 s), wait at a full destination with the cargo. **No
  automatic mode** (owner's decision 2): `findJob` is gone. Carts never leave your territory and never serve camps
  (`L.parMalo`); store ↔ store routes are refused while stock is one town pool.
- `put` into a workshop stops at `bufCap`; cargo that no longer fits a changed route goes back (`dropCargo`).
- `L.supplied(b)`: near a store, a belt, or a route ending at it **with carts**. The Capataz's «coming» check only
  counts a cart that is carrying to it.
- **Old saves** (no `st.logi.rutas`): carts lose their job, cargo returns, they stay parked, and `st.logi.avisoRutas`
  shows `UI.avisoRutas` once (after whatever modal is open). The Logística button has a badge with the carts without
  a route, and the Asesor a rule.
- The Carretería makes `2 + 2 × level` carts.


### L2, villagers with a work building and a radius (`pk-42`)

- **Every gatherer of yours works for one building (`task.base`)**: Centro Urbano, a camp, a Mill, a colony dock
  (`G.BASES`: radius and slots per level). It only gathers inside that radius (`G.nodoEnRadio`, measured from the
  building's centre) and drops there. Nothing in the radius → it waits by the building with `task.node = -1`; one
  the Capataz placed (`A.sinRadio`) counts as idle after 20 s and gets another job, **one you sent (`task.m`) waits**.
- **`G.enBase` is cached per game step; every `G.assign` (and any direct write of `task.base`) must call
  `G.baseSucia()`.** Without it the Capataz filled 12 villagers into a 6-slot camp in one step.
- `b.extrae` (saved): what a multi-resource building takes («Saca»); `G.baseToma`/`G.queSaca` read it.
- Old saves: a gatherer with no base gets one in `doGather` (and offline) via `G.baseParaRecurso`.
- **Slots are the new limit of the economy**: a pop of 150 needs ~15 camps. «Entrenar sin parar» stops with 4+ idle,
  the idle toast and the Asesor say «no free slots: build a camp», and the Asesor rule `radio` offers Mover for a
  camp whose radius ran dry. `A.lugarJunto` searches up to the camp radius (your land often ends before the ore).
- **Resource amounts:** `D.NODES[k].priv` multiplies amount and max of nodes **outside common zones** (trees and
  berries ×2.5, mines ×2) and divides their regen (same per hour). Common zones keep `amount`: the server still owns
  them until L4, so no function deploy was needed.
- The autopilot (`tools/piloto.js` → `campoExtra`) moves dry camps, places one where the plan's resource is out of
  reach and adds camps when idle villagers have no useful slot. Pace after L2: Era IV at 108 min (121 before), Era V
  not reached in 310 min (250 before) — iron is the bottleneck; measure again after L3/L4.
- Radius drawing: `circuloRadio` in `render.js` (ghost and selected building); panel `UI.basePanel`, Aldeanos window
  «Lugares de trabajo».

### L3, materials live in buildings, carromatos and the Gran Portón (`pk-43`)

- **Ledger (`js/mayor.js`, `PK.Libro`)**: town stores (anything with `G.capDe(b, r) > 0`: TC, Almacén, Granero) keep
  `b.inv`; **`S.res` is still the town total and still pays for everything**. `Lb.conciliar()` runs after every
  step, every offline chunk and before saving: what changed without a place (pay, reward, market…) is spread
  (spending from the fullest store; income to the nearest store with room, TC first; the excess over every cap stays
  in the TC — pk-34's "rewards go over the cap"). Old saves need no migration: the first run spreads `S.res`.
- **Anything with a place touches the building and `S.res` together** (`Lb.poner`/`Lb.sacar`): villager deposits,
  cart load/unload, bandit theft. Otherwise the conciliation "fixes" it by moving stock between stores.
- **Camps** (`Lb.esCampo`: lumber, mining, and a Mill **outside** your land — inside it is a town store, decision 4)
  keep `b.inv` that does **not** add to `S.res` (cap `D.campoCap(L)` = 300 + 150·(L−1), total). Their villagers wait
  when it is full (`G.llenoPara(base, res)`). Demolishing or moving one sends its stock to the town
  (`Lb.vaciarAlPueblo`). `Lb.fuera(r)` (camps + what vehicles carry) goes into the server snapshot so unloading a
  carromato is not a "jump" (`fotoRes` in `net.js`).
- **Carromato** (`kind: 'carromato'`, profile `carromato`): route from a camp to a town store or a workshop that uses
  its resource (`L.claseRuta(r)` = class by origin). Leaves your land, **never through a small gate (`W.wall` 2)**,
  only through the Gran Portón (3); foreign land without wall costs ×4 (`D.CARROMATO.ajeno`). `D.CARROMATO` speeds
  are tuned with the autopilot (faster off-road than planned: the plan's 0.55 left a forest camp at 30/min).
- `L.camino` tries up to 6 free tiles around the origin: a camp inside a forest used to start from a pocket enclosed
  by trees and report "no path".
- **Establo de Carromatos**: Era I, `max e => 1 + ⌊e/2⌋`, `2 + level` carromatos each; **the first one ever spawns a
  free carromato** (`st.flags.carroGratis`, also for old saves). Without it Era I jams.
- **Gran Portón**: two types, `granporton` (4×2) and `granportonv` (2×4, `alias`), rotated with R or «Girar»;
  `G.countAll/countB` count them together (`G.tipoDe`). Towers block; the 2×2 passage has `W.block` 0 and
  `W.wall` 3 (`G.marcarPorton`, re-applied by `Def.init`). It can be placed over your own walls/gates (they are
  removed with half back). Not movable. `findPath(noGate)` treats ≥ 2 as closed (wolves, bandits). `Def.remove`
  ignores 3. Sprite `Sp.porton(type, owner, wallTier, frame)` follows the wall material; `portonCuadro` in
  `render.js` opens it when a unit of yours is within 2.5 tiles and plays `porton` (`sfx/porton.mp3`, synthesized in
  code with `porton.py`-style math, gain measured like pk-38).
- Bandits now target camps too and steal up to 30% of **that** building's stock (era cap unchanged).
- Asesor rules `establo`, `porton`, `campoLleno`. Autopilot: `carromatos()` creates camp → nearest store routes,
  trains carromatos, upgrades/adds establos when it runs out.
- **Server**: `D.PROTO` was **not** bumped. An old server drops the two unknown building types from snapshots (and
  logs a `suspect`); deploying the function (`firebase deploy --only functions`) makes others see them.
- Pace after L3 (`?timelapse`, 595 min): Era II 12, III 32, IV 116 min; **Era V not reached** (mills and mines run
  dry inside their radius; iron again). L4's per-player common zones are the planned relief: measure after it.

### L6, the sea with cargo barges (`pk-44`, done before L4/L5 as the plan advised)

- **The colony dock (`colonia`) is a camp** (`Lb.tipoCampo`, cap `D.coloniaCap(L)` = 600 + 200·(L−1)); a camp or a
  Lonja on a colony island drops into that island's dock (`Lb.almacenDe`). What colonists gather is not in `S.res`
  until a barge unloads at home. **`L.esCampo` is `Lb.tipoCampo`**: one rule (a separate copy without `colonia` left
  barges waiting with «no necesita nada» next to a full dock).
- **Barge** (`kind: 'barcaza'`, profile `barcaza`: water only, `W.bAt` free): built at the Embarcadero de colonos
  (`1 + level`, cap `D.BARCAZA` + per level), only route colonia → embarcadero. No reverse route: `S.res` pays for
  colony buildings anyway. It docks at `L.atracadero(b)`, the nearest free water tile within 16 (cached per
  `blockVer`): a colony dock usually sits inland on the beach. Arrival is «within 1.9 of the atracadero».
- Speed `L.marMult()`: wind (0.8 + 0.4·`D.vientoMar`) ÷ `D.TORMENTA.viaje` (1.4) in a storm, with `G.ahora()`.
- Sea names: Establo = «Corral de carretas» (carromatos only empty the home island's camps).
- **Colonists choose nodes from where they stand** (`G.nodoEnRadio(res, base, { u })`): measuring reachability from
  the base's side left a colonist born in a pocket between trees cycling two unreachable nodes forever (pk-42/43).
- `css/style.css`: in landscape `#mmwrap` needs `left/bottom: auto` (it stretched over the whole map since pk-20).

### L4, each player's world (`pk-45`, `D.PROTO` 9, needs `firebase deploy --only functions`)

- **Common zones are per player**: no `harvest` in the sync, no `nodes` in the answer, no `COMMON`/`checkHarvest`/bot
  pressure in `sim.js` (saved worlds drop `nodes`, `nv`, `botCur` on load). Simulated kingdoms are seen gathering in
  your common zones but never spend them (`virtual` in `doGather`, and offline). Amounts were not changed.
- **Despeje** is global and pure (see «Villagers, buildings and the map»). Old saves lose `st.despeje.n/.p`.
- **Foreign walls** (`Def.ajenas`, `W.wallOwner` = slot + 1, `W.wallAj` 1 wall / 2 gate): players send
  `snap.muros = { v, t, g, tier }` only when it changes; the server keeps them inside their parcels and under
  `D.WALL.max(era)` (300 + 150·era; gates `D.WALL.gatesMax`), logs `murallas`, and hands them out with version
  `v:tv` against the client's `mv` map. Simulated kingdoms get a generated ring from their Era II (`Def.murosBot`,
  rechecked every 2 s with `Def.revisarAjenas`). Walls block (`W.block` 5); **a foreign gate lets only its own people
  through**: `pathTo` sets `W.pasoDe` around `findPath`; carts and carromatos never (`L.pasa`). Foreign Gran Portones
  travel as buildings (no `gp` field). Your own walls stay in `W.wall`; `compute`, `Def.allowed` and quitar ignore
  foreign ones. The wall cap also applies when you build (`Def.build`, `Def.gate`).
- Pace after L4 (`?timelapse`, 568 min): Era II 10.5, III 31, IV 104, **V 307 min** (inside the 4–6 h target again).

### L5, the Calzada Real (`pk-47`, `D.PROTO` 10, needs `firebase deploy --only functions`)

- **Layer `W.autopista`** (owner slot + 1 per tile, `W.apVer`), drawn by `PK.Calzada.dibujar` after the roads
  (`Sp.calzada`: slabs, curb where it ends, a milestone with the owner's colour every 8 tiles on the edge). In the
  cost tables (`L.factor`): carromato `D.CARROMATO.highway` 3.2, carreta ≥ `D.AUTOPISTA.carreta` 2.2, walkers ≥ 1.5.
- **One rule, both sides:** `W.calzadaPuede(k, slot, terr)` (world.js, pure): not water, common zones, foreign land or
  a place/resource at its `W.ubicarLugares` position (`.ocupa`, non-enumerable). pk-78 changed it (common zones and
  beaten places allowed): see «Owner's requests, third round». Buildings are checked only by the
  client (`Cz.libre`). Trees and bushes under it are hidden per client (`n.calzada`) and come back when it goes.
- **Server:** doc `autopistas/<world>` = `{ v, t: { tile: slot + 1 } }`; `POST /api/autopista { add, del }` (both
  `server/index.js` and `functions/index.js`) trims to the rule, `D.AUTOPISTA.porDia(era)` (60 × era per UTC day,
  `p.apDia`) and `totalMundo` (6000), logs `autopista`; the sync sends the whole layer only when `apv` differs. Remove:
  yours always, someone else's only inside your territory. The client pays first and gets back what was trimmed.
- **Local mode:** only yours, in the save (`st.calzada.t`, daily count `st.calzada.dia`).
- Tool «Trazar Calzada Real» in Logística (`L.tool = 'calzada'`, two taps, 2×2 brush along the stepped plan,
  `Cz.plan`); «Quitar caminos» also removes it. Hover: «Calzada Real de <name>» with the name `translate="no"`.
- The autopilot does not build it yet (its routes are short); measure if that changes.

### After the plan: owner's tweaks to routes (`pk-54`)

- **Wildcard ends** (`L.comodin`): `r.de = 'campo'` (any camp of yours that gathers `r.res`, required; colonies go by
  barge), `r.de = 'bodega'` (any store → a workshop) and `r.a = 'bodega'` (the nearest store with room). Each vehicle
  picks its own ends per trip (`L.extremos(u, r)` → `u.rDe`, `u.rA`, cleared on unloading and in `L.asignar`): the camp
  with the most stock **minus what other vehicles of the route are already going to fetch**; at a camp with less than
  half a load it moves to another with at least half; a full store sends it to the next. Samples (`L.extremosRep`,
  for times, «Ver», offline) ignore those reservations: with them the offline batch picked an empty camp and moved
  nothing. `L.rutasDesde/rutasHacia` include wildcard routes, so «nobody empties this camp» checks see them. Still no
  automatic mode: the player creates every route.
- **Route builder** (`UI.rutaNueva`, `.rt-*` in the CSS): tiles with icon, stock and distance instead of `<select>`s;
  wildcards first; only valid destinations are shown. `.rt-armar` needs `flex-wrap: nowrap` (with wrap, the first step
  stretched into a blank block).
- **Recommended routes** (`L.sugerencias`, `UI.rutasSugeridas`): camps nobody empties (two or more of a resource →
  «any camp»), far workshops without input or output, colonies without a barge, and «Empedrar» for routes with
  vehicles that cross 5+ tiles of your land without road (`L.buildRoad` on the route's cached path). Top 5 by weight.
- **Bigger radii** (`G.BASES`): camps 14 → 22 by level (were 10 → 16), Mill 14–16, colony 18, TC 13. Pace not
  re-measured with the autopilot yet.
- The «Construye la Maravilla» quest (`c5_1`, `B('wonder')`) counts any of `D.WONDERS` (`quests.js`): the 4×4
  `wonder` is retired since pk-19 and the quest never completed.
- **Ships** (`vehiculos.js`, `barcoGrande`): the Galeón del Alba and the colony ship are models like the barge, seen
  diagonally (−0.28 rad: at −45° square sails are edge-on). Sails take their light as if facing the sky (facing the
  camera they were always in shadow). The wreck heels over, with holes, a broken main mast and no sails until it has
  its pieces. `S.barcoColonos` in `sprites-mar.js` defers to `S.barcoColonos3d`.


### War plan, G1 + G2: the siege (`pk-60`; built as pk-55 on a parallel branch)

- **The battle plan is the only truth.** `D.asedioPlan({atk, parts, semilla})` (data.js, pure, seeded) decides the
  whole siege when the campaign arrives: winner, casualties and the three stages (`D.ASEDIO`: frontera = era + around,
  defensas = towers + walls, estandarte = troops + home). `D.asedioEn(plan, t)` gives the state at second `t`.
  Everything else only reads it: `terr.js` (`c.plan`, `c.ini`, `c.lado`, phase `go → asedio → back`), the queue row,
  Territorio, and the drawing. Never keep battle state anywhere else: reload and offline give the same ending because
  of this (checked: same plan after reload, same result an hour later).
- **The win chance by strength ratio did not move** (§1 of the plan; `colabtex/tests/pk-asedio.test.cjs` holds it).
  The roll is the old one (each side ×0.85–1.15); the stages only spread it over ~4 minutes (`D.ASEDIO.total`).
- **`js/frente.js` (`PK.Frente`) draws and nothing else**: it decides nothing and saves nothing; the cast comes
  from the plan's seed, and `Math.random` is only for dust, smoke and the like. A test fails if it calls
  `asedioPlan`/`conquestLoss` or touches camps, threats, battles or resources. Hooks in `render.js` (`suelo`, `collect`,
  `minimapa`).
- The parcel changes owner **at the end** of the siege, not on arrival; meanwhile it is «en disputa»
  (`T.enDisputa`, `G.placeWhy` → `'disputa'`: nothing is built there).
- Neighbours' probes go through the same siege (`th.plan`). A lost probe still costs the fixed 15% of the army, not
  the plan's casualties (kept from before; the plan's text said otherwise).
- Replays: each battle keeps `rep: {plan, units, lado, de, a}`; «Ver de nuevo» calls `PK.Frente.repetir`. Battles
  decided by the server get a plan rebuilt with `D.asedioDe({gano, …})` so they can be replayed too; real
  player-vs-player sieges are G3 (server, PROTO 11, needs `firebase deploy --only functions`).
- The toast on arrival must not show the rolled defence: it gave the result away.
- Realms start 2–4 free parcels from each other: `T.caminoA(slot)` + «Marcar el camino» tell the player which
  parcels to claim to reach a neighbour.
- Autopilot (`tools/piloto.js`): buys wood/stone when short for the next era (it sat on Era III with gold to spare)
  and claims toward the nearest realm (`frontera()`). Era IV at game minute 145–173 (was 104 in `pk-45`); in 311
  minutes it never reached a border, so its sieges are only the probes it defends.
- **Camps and a resource with nowhere to go** (`Lb.lugarCampo`, `mayor.js`): with gold over the store cap (rewards)
  carts stop taking gold, it filled the mixed mining camp and stone stopped coming in. A resource whose store is at
  the cap takes at most half a camp, and what was already over half does not take room from the others (stuck camps
  heal by themselves; a camp can briefly hold up to 1.5× its cap). Villagers and `G.llenoPara` ask `lugarCampo`.

### War plan, G3: sieges between players (`pk-60`, server)

- `tickCamps` (`server/sim.js`): on arrival the campaign gets `c.plan = D.asedioPlan(...)` (same function as local),
  `c.ini`, `c.lado`, and stays in `camps` until `c.ini + plan.total`; only then the parcel changes owner and the
  inbox items go out, now with the whole plan (`plan, ini, lado, units`) for the replay. The plan lives in the camp
  doc, so a restart mid-siege changes nothing.
- **What travels is `D.asedioVista`** (list `asedios`, version `w.asv`/`asv`, sent only when it changes, to everyone
  in the world): only the stages already started, a drawing seed that is not the plan's, and until the last stage
  starts no winner, no casualties and `atk = def` (both bars go down together). Never send `c.plan` or `c.semilla`
  before the end. A partial view has `parcial: true` and `D.asedioEn` never reports `fin` for it.
- Client: `Net.asedios` (server clock converted with `Net.aLocal`); `T.asediosRemotos` puts the view in my remote
  camp; `T.frentes()` adds the others as `mio: 'def'` or `'ver'` (spectator), ids `'r' + id`. **A remote camp is
  never finished by the browser clock** (`!c.remote` in `T.update`): the `conquest_result` does it.
- `D.PROTO` was **not** bumped (the plan said 11): old client + new server and new client + old server both work
  (the result just arrives later, or without a plan and the replay is rebuilt), and a bump would lock everyone out
  between the push and the manual function deploy. Until `firebase deploy --only functions`, player-vs-player
  battles still resolve on arrival.
- At most 2 campaigns against the same player at once. `incoming` only lists campaigns still marching.
- Not done from the plan's G3: `guarn` (the defender's real troop mix in stage 3; the cast is still generic).
- Tests: `node tools/asedio-test.js`.
### Owner's tweaks, second round (`pk-56`; built as pk-55 in parallel with another pk-55)

- **Roads only on your own land** (`L.roadAllowed` needs `ownerAt === 'p'`; outside goes the Calzada Real).
  `revisarCaminos()` runs once per load (first `L.update` with `W.terr`): removes old roads outside, refunds half.
  `L.onTerritory` also drops roads on any tile that stops being yours.
- **Gran Portón layers**: `S.porton` returns the back (towers, floor, open leaves) with `spr.frente` (front tower,
  portcullis, arch) as a second sprite; `render.js` sorts the back at `d + 0.5` and the front at `d + 3.4`, so a unit
  crossing is drawn between them (it used to sink into the floor).
- **Campaign places never inside a territory**: `lugarLibre` in `campana.js` (no `W.terr`, no `terrCommon`, no POI or
  building); `C.revisarLugar` (from `Dz.revisar`) moves an existing one to the nearest free tile. Guard on
  `st.campana.lugares`: without it the game did not start («reading 'hechos'»).
- **Foreign buildings on your land** (`G.ajenoEnTuTierra`): the panel offers «Mudar fuera de mi tierra» (bots: moved
  to a free spot in no-man's land) or «Sacar de mi tierra» (remote players: hidden for you only). Kept in
  `S.desalojo[owner:type:x0,y0]` and re-applied after `setupBots` and in `net.js applyPlayers`, because bot and remote
  buildings are rebuilt on every load. `G.revisarPuestos()` dismantles your own outpost camps whose centre fell in
  someone else's land (half the cost back).
- **«Cualquier campamento minero»** (`r.tipo` = `lumber|mining|mill`, `r.res` optional = «solo X»): routes from a camp
  with no fixed resource carry **mixed cargo**: `u.carga = {res: n}` (only with 2+ kinds; saved in `toJSON`), `u.carry`
  the total and `u.carryRes` the largest (sprite, server snapshot index). Always read cargo through `L.cargaDe(u)`;
  `Lb.fuera`, `inbound` (`job.carga`), `dropCargo`, `descargar` (leftovers → another store, or back to the town if the
  destination does not take them) and `L.offline` all handle it. `mejorBodega` takes a list and prefers the store that
  takes most of it (a Granary next door does not catch a mining load). pk-54 routes (`res` without `tipo`) still work.
- **Campaign place is 3×3** (`pk-57`): `lugarLibre` checks the nine tiles (passable, not water, no wall/foreign wall,
  POI or building, no territory, 2+ from any territory) and `revisarLugar` uses the same distance map. Checking only
  the centre left the camp on top of your wall and half in the sea.
- **«Cualquier <taller>»** (`pk-57`, `'taller:<type>'` as `r.de` or `r.a`, `L.esTallerComodin`, `L.talleresDe`):
  as destination, the workshop of that type that needs most (`tallerDestino`: missing input minus what other carts of
  the route are fetching); as origin, the one with most output (`tallerOrigen`). Validated with a sample of the type
  (`tallerMalo`). A full one sends the cart to the next; a cart waiting with nothing to do re-picks. The route builder
  shows them for types you own two or more of; recommendations group 2+ far workshops of a type into one route.

### Players' reports and the pilot's pace (`pk-61`)

- **`U.fmt`** strips zeros only after a decimal point (stripping any trailing zero turned 220K into «22K»).
- **A camp on «lo que haga falta»** (`!b.extrae`): when a villager's resource runs out in the radius it moves to the
  next one of `G.queSaca(b)` with nodes left (`doGather`), instead of waiting by the camp.
- **`UI.rerender` restores focus and caret** of the field you were typing in; the market's 4 s offer refresh (and the
  guild's) skips redrawing while a field has focus (`UI.modalOcupado`, `quieto` in `net.js`).
- **Vehicles are picked by pixel** (`R.pick`, `Sp.hit` on their mask): their 40×42 box hid the camp underneath.
- **`L.campoAislado(b)`**: a camp no carromato reaches from any of the 3 nearest stores (cached by the carromato table
  version and store count). Its villagers walk to the town store (`goDeposit`, `G.llenoPara`, and the offline
  `tripRate`/`campo` the same way); what it held goes to the town once, with a toast. The camp panel explains it.
- **Bandits always camp outside your land**: `buscarOrigen` walks each direction to the border and camps 2–8 tiles
  past it (it used to accept a tile inside after 100 tries, with a big kingdom they spawned in town).
- **«Atacar su campamento»** (`Inc.cargar`, on the warning toast when troops are home): troops sally at once; when
  one gets within 4 tiles the band breaks camp and fights there. The march start does not re-sally if they are out.
- **Troops hunt wolves** (`Inc.salirLobos`, defenders with `lobos: true`, damage through `PK.Life.herirLobo`, power
  from `Social.power`): from the barracks nearest the pack, within 30 tiles, rechecked every 5 s; they give way to a
  bandit raid. No losses against wolves.
- **The Consejo's marshal recruits a mix**: each available type has a share (catapult 0.1, militia only if alone) and
  it trains the one furthest below it, 3 per pass. It used to train only the strongest (catapults from Era V).
- **«Meta de era» counts the buildings the next era asks for** (`G.metaObras`: `eraReq` entries with `n: 1` you do
  not own, at `buildCost`), in `G.metaNecesita` and `A.metaWeights`: the University's 60 marble was never gathered.
- **Reserve when the meta does not ask for the product** (`G.reservaDe`): 100 of it (or 20% of the cap, if less)
  is enough to hold an input the meta needs. With big stores the Forge and the Steelworks never reached 20% and ate
  every ingot of the Era V cost.
- **Pilot**: switches a camp's fixed `extrae` to a needed resource when the old one has weight 0; a full camp no
  longer counts as «covering» nodes (`lugarPara`); buys marble/ore/gems the meta needs when nobody can gather them.

### Dungeons show only their entrance (`pk-62`, owner's request)

- **A dungeon is a 1×1 entrance you can walk on** (`W.block` 0, `W.poiAt` set so nothing is built on it). The
  generator still places them with their old 2×2/3×3 footprint (so its random sequence and the POI fixture do not
  change) and shrinks them at the end of `W.generate`, before `W.ORIG`, giving the rest of the footprint back as
  grass. Their drawing is `PENT` in `sprites.js` (`S.poi` picks it when `D.POI[kind].dungeon`); `PDRAW` keeps the
  big drawings, unused for dungeons. Anything placed "around" a dungeon must use `p.w`/`p.h`, never `D.POI` sizes.
- **Moved entrances keep apart**: `W.ubicarLugares` puts a moved dungeon at ≥`MZ_SEP` (6, Chebyshev) from every
  other entrance and within `MZ_R` (32) of its original spot, at `W.LEJOS` or nothing. One with no such spot goes in
  `out.sub` («bajo tierra»): `despeje.js` takes it off the map (`p.sub`, position back to `W.ORIG`, `W.subAt` maps
  that tile to it) and it is still entered from the Cuartel. It comes back when the territory no longer covers it.
- **An entrance appears only once found** (`R.poiVisible`: drawing, picking and minimap). Revealing a tile finds an
  underground one through `W.subAt` (`G.revealAt`); one that moves or sinks under already explored land is found on
  the spot with one summary toast (`G.discoverPoi(p, true)`, `hallar` in `despeje.js`).
- No `D.PROTO` bump: the server only uses `W.ubicarLugares` for the Calzada's `ocupa`. Until `firebase deploy --only
  functions`, the deployed server still treats the old footprints as occupied (a Calzada tile there is refused).

## Belt network (`PLAN-CINTAS.md`, C1 `pk-58`, C2 `pk-59`, C3 `pk-60`, menu/packets `pk-67`, `js/cintas.js`, `PK.Cintas`)

- **Pieces, not pairs:** `st.logi.red.t[k] = { p, d, n, i, j?, f?, hasta?/desde?, lp? }` (`p`: `c` belt, `k` crossing,
  `e`/`x` elevated pass in/out; `d` 0 E 1 S 2 W 3 N; `n` level 1..5 from `D.CINTA.niv`). `W.belt[k]` holds the level
  (≥ 0 = occupied; every old `W.belt[k] >= 0` check still means "taken"). Items live on the piece (`i`, and `j` for a
  crossing's second lane) as `[res, q]`, so they are saved with `S`.
- **`rearmar()`** (cached by `Ci.version` + own buildings' done-state) builds lanes: each lane's `sig` (next lane),
  `dst` (building it points at = input port) and `src` (building behind/beside a lane nobody feeds = output port).
  One input per lane in C1 (the one behind wins; others get «hace falta un unidor»). A crossing's cross lane takes its
  direction from whoever enters from the side.
- **Throughput:** each lane accepts one item every `1 / (rate·K)` s (`c.lib`). A gap rule alone did not work: a 1-tile
  lane empties before a 1.2-tile gap is ever measured, and a level I piece let 165/2 min through. Queued items sit
  `JUNTOS` (0.34) apart. `K` is the tree bonus `belt`.
- **Ports:** a workshop gives its output; a camp gives everything it holds, round-robin (mixed); a store gives what the
  player ticks in the port (`pz.f`), never below the workshop reserve. Inputs: workshop inputs up to `bufCap`, stores
  through `Lb.poner`. Something the destination does not use **jams** the lane (`c.atasco`, `c.motivo`, red blink).
- **Carts and carromatos do not cross belts** (`pasa()` in logistics.js; `W.beltVer` is in the table version).
  Villagers walk over. The elevated pass leaves its middle tiles unmarked, so carts go under.
- **Offline:** per output port, the chain's slowest level × dt, split round-robin; a port that would emit something the
  sink rejects moves nothing (it would jam live). Tested against a level I piece (exactly 60/min).
- **Building:** two taps (`L.tool = 'cinta'`), L-shaped plan (`Ci.plan`), starts at a building's free border tile or
  continues a dead end, ends pointing into a building or an existing belt; crossing a perpendicular straight belt
  makes a crossing. `L.tool = 'paso'`: entry and exit 2..`D.CINTA.pasoMax` apart. On touch the panel folds while
  tracing (`plegarAlColocar`). Belts may not go on roads or the Calzada (use a pass). «Quitar varios» removes pieces.
- **Old saves:** `st.logi.belts` become level III pieces with their items (`Ci.init`), `st.logi.avisoCintas` toasts once.
- The server never sees belts; `Lb.fuera` counts what rides on them (`Ci.enCinta`). The autopilot does not build them.
- Levels I–V (`D.CINTA.maxFase` 5 since C3): IV from Era V (300 items/min = 1,200 units with packets), V from Era VI (480 items/min = 1,920 units).
- **C2 nodes** (`Ci.NODO`): `u` unidor (takes from every lane that enters, turn by turn: `turno`/`listo`/`hayLugarDesde`),
  `v` divisor and `s` clasificador (one input, outputs ahead and both sides, round-robin `c.rr` among outs with room).
  Lanes carry `outs` (`{c|b, d}`) and `ent` (`{c, d}`) instead of a single `sig`; every walker (tramo, alimenta,
  bocasDe, offline) must follow `outs`/`ent`, not `sig`. Sorter filters live in `pz.f2[d]`: a resource, `'*'` (what no
  other output took) or `''`; default front `'*'`, sides `''` (`Ci.filtro`). An item no output takes jams with a
  message naming it.
  `'*'` is also the overflow (pk-69, owner's report): `salir` tries the outputs filtered to that resource first and,
  if all are full or blocked, the `'*'` ones; offline sends to its own outputs up to what they can take down to the
  building (`capOut`, one visit per lane) and the rest to `'*'`. Costs in `D.CINTA.nodos`; `Ci.convertir` refunds half of the old node.
- **Tick carry:** `c.lib` may go down to `-dt` (`credito()`), or a 3/s merger delivered 2.4/s at 10 ticks/s. Keep it.
- **Items may sit at a negative `q`** (just behind a lane's start): a new item enters when the last one is within one
  tick of `JUNTOS` (`hayLugar` with `tolera`) and is placed exactly `JUNTOS` behind it (`detras`). Waiting for the
  next tick capped level V (0.32 tiles per tick < 0.34) at 5/s instead of 8. Drawing clamps `q` to the piece.
- **Copy** (`Ci.molde(k)` → `Ci.planCopia(molde, x, y, rot)` → `Ci.estampar(plan)`, tool `L.tool = 'copiar'`): the
  whole connected group (4-neighbours plus both ends of each elevated pass, up to 400 pieces) with sorter filters and
  store-port picks, rotated by quarter turns (`d`, `f2` keys and pass ends rotate together), paid as new
  (`Ci.costoMolde`), empty. Mouse: the ghost follows the cursor, click stamps, R rotates; touch: tap places the
  ghost, a second tap on the same tile or «Estampar aquí» stamps.
- **Drawing cost** (pk-60): `armarDib` builds, once per `rearmar` (`armado`), each piece's screen position and sprite
  per animation phase, and each lane's three item waypoints (`c.pts`); items are batched into one path per colour.
  `K()` caches the tree bonus per game instant (`G.bono` checks the season). Measure with the phone CPU ×4: 1,056 full
  level V pieces ≈ 300 villagers on screen.
- **Autopilot** (`tools/piloto.js`, `cintas()`): from Era III it belts each camp to the nearest store that takes its
  drops (clean plan, ≤ 26 tiles), keeps carromatos on that camp only while it is half full, and upgrades a tramo when
  it holds twice the cost. `?sincintas` turns it off for before/after runs.
- **Auto-joins when tracing** (`Ci.plan`): starting mid-belt turns that piece into a divisor (`dividir`); ending on a
  belt that already has an input turns it into a unidor (`unir`); ending head-on is refused.
- **Offline:** offers from sources flow downstream with each lane's cap, split evenly at divisors and by filter at
  sorters, limited by what sinks accept (`accDe`); sources lose exactly what was delivered.
- **«Ver flujo»** (`Ci.verFlujo`, `Ci.estadoFlujo`): red only for jammed or held back by a lower-level next piece; a
  belt that is full because downstream takes less is amber (normal behind a unidor; red there would read as a fault).
  The Asesor uses the same states (`cintaAtasco` 61, `cintaCuello` 40). `Ci.llegan(k)` (upstream items + port
  options) feeds the sorter panel's short list.
- **Packets (pk-67, owner's request: 4× capacity; pk-74 another 4×, «se saturan fácil»):** an item is `[res, q, cant]`,
  up to `D.CINTA.pila` (16) units. Raise the packet, not `rate`: more items per tile overlap on screen and cost frames;
  no `cant` means 1 (old saves). Same items on screen, so the phone cost does not change. `sacar` takes up to a packet,
  `entregar(b, r, cant)` returns how many fit and the rest waits at the lane's tip (`it0[2]`), `pz.flujo`/`pz.pm`,
  `Ci.enCinta`, `devolverItems` and the offline budget count units. Show rates with `Ci.porMin(n)`, never
  `rate * 60`.
- **Store to store (pk-70, owner's report «saca 3 y nunca llega»):** a packet taken from a store carries `it[3] = 1`;
  delivering it to a store passes that much over the town cap (`Lb.poner(b, r, n, extra)`), because it already
  counted there. Before, with the town full or over the cap (rewards enter over it) the belt filled with 3 packets
  and stopped forever. Offline the same through `deBod`.
- **A port only emits full packets** (pk-75, owner's report): `sacar` waits until the source has `D.CINTA.pila`
  of that resource. Emitting whatever there was (1 to 16) let a port that dripped one unit at a time take a slot like
  a full one, and the belt saturated while moving little. A workshop next to a store (`L.direct`) keeps one packet
  in `outb` when a belt takes its output (`Ci.sacaDe`, memo per `armado`) and sends only the excess to the store;
  otherwise it would never gather 16. Offline is a flow and does not round to packets.
- **A store port draws from that building's shelves** (`Libro.inv(b)`). pk-71 made it draw from the whole town; the
  owner wants each store's own inventory, so pk-72 reverted it. **It ignores the workshop reserve** (pk-73, owner's
  call): a held workshop already stops producing, and a belt that also stopped below the reserve (15% of the cap)
  left ingots stuck in the Centro Urbano with nothing jammed.
- **Divisors and sorters only send to a branch whose downstream receives the item** (pk-72, owner's report: «saca
  solo un par»). `salir` skips lane outs without it in `aceptaAbajo(o.c)` when there is more than one out. Before, a
  divisor dealt items in turns: stone went into the sawmill's branch, sat at its tip and jammed everything behind it,
  so only the resources every workshop used kept flowing. If no out receives it: «Atascada: ninguna salida de aquí
  recibe …».
- **Cargo nobody can ever receive returns to the town** (pk-72, `devolver` in `salir`): at a lane's tip, if every
  output says no (or a sorter has no output for it), the packet goes back to `S.res` and the lane shows «Volvió al
  pueblo: …». Jams used to be permanent, and saves with a blind divisor stayed full with the port unable to emit.
- **`Ci.porQueNoSale(c, r)`** says in words why a port does not emit a resource (nobody downstream, not on these
  shelves); the store-port picker lists it per pick.
- **A port emits only what someone downstream receives** (`aceptaAbajo`, memo per `armado`; a sorter passes its
  filter and everything through `'*'`). Otherwise the source lane shows «No sale nada: adelante nadie recibe …»; a
  belt still jams (red) only with old cargo. The store-port picker shows how much this building holds of each
  resource and warns about picks it does not hold or nobody receives.
- **Several belts per building:** `bordeHacia` prefers a free border tile and only falls back to one with a piece
  (it used to take the nearest even if a belt already left from there, so a second belt collided with the first).
- **Belt menu (pk-67):** `#cintabar` (ui.js `barraCintas`, refreshed with the panel) shows while
  `PK.Render.modoCintas()` (a belt tool in `Ci.HERR`, or a selected piece). Menu button «Cintas» (Reino group, id
  `cintas`), key K, and Logística's «Cintas…» open it (`PK.Input.abrirCintas`). Tap-a-piece tools
  (`Ci.HERR_PIEZA`, handled by `I.usarEnPieza`): `cnodo` (with `L.cintaNodo` u/v/s), `csubir` (whole tramo to
  `L.cintaNivel`), `cgirar`, `cquitar`, `cmolde` (picks the network, then the `copiar` tool). The level starts at
  your era's best until you pick one (`L.cintaNivelElegido`). On phones the labels hide and it wraps in two rows; the
  minimap hides while it is open.
- **Transparent mode (pk-67, owner's request):** while `modoCintas()`, items in the sorted list draw with
  `TRANSP[it.k]` alpha (buildings 0.28), then a veil and the whole network (and the `puente` items) are drawn again on
  top. Anything new that should fade must use a `k` in `TRANSP`.
- **Ports (pk-67):** `Sp.beltBoca(d, entrada, n)` — a hopper where a lane delivers into a building, an arched hatch
  with a chute where a lane takes from one. `Ci.bocas` lists them per `armarDib` as `k: 'puente'` items; when the
  building is behind the belt (d W/N) the port sorts just after the building so it sits on its visible wall.


### War plan, G4: decisions during the siege (`pk-61`)

- **Every decision recalculates the plan from that instant** (`D.asedioReplan(plan, t, ch)`, pure): what was already
  fought stays (the current stage is cut into segments: several `etapas` entries can share an `id`, with `f0`), the
  rest is rebuilt with the forces left. It needs the raw fields a `v: 2` plan keeps (`res`, `rb`, `atkR`, `m`);
  plans saved before G4 return `null` and show no buttons. **Those raw fields never travel** (`D.asedioVista` picks
  fields by hand: add new ones there on purpose, never spread the plan).
- Attacker: tactic at launch (`T.attack(k, units, tactica)`) and one change (`D.ASEDIO.tacticas`: asalto shorter and
  +10 points of losses on a win; cerco longer, −8 points, frontera ×0.9), one column of reinforcements (arrive after
  half the travel time, min 45 s; late ones go home), retreat (15–50 % losses by how far it got). Defender: one sally
  in stages 1–2 (+20 % of `parts.troops` to that stage, costs 5 % of the army) and surrender (no losses, attacker
  gets the parcel and half the loot). `D.ASEDIO.maxAcc` per side.
- **Troop trades** (`D.ASEDIO.oficio`, `D.asedioOficio(units)` → `plan.m`): the attacker's force is worth more or
  less per stage, so with specialists `won` is no longer `atk > def`: compare with `plan.gano`. A host without
  specialists gives `[1, 1, 1]` and the §1 curve; specialists are a mild buff (measured in the test).
- Local (`T.acciones(f)`, `T.accion(id, a, units)` in `terr.js`) and server (`sim.asedio`, `POST /api/asedio`, in
  `server/index.js` **and** `functions/index.js`) apply the same function. The server keeps the counts (`accA`,
  `accD`, `tacCambio`, `salida`, `ref`); reinforcements go through `checkArmy`. On the result the client adds the
  reinforcements **it** sent, not the server's unit count (the server clips units to its snapshot).
- `amenazaDe` must look for the threat **with a plan**: a second threat can be on its way to the same parcel.
- Bots never decide; offline nothing is chosen. Not done from the plan's G4: asking allies for help, and the drawing
  of the reinforcement column / the retreat (a banner over the battle announces each decision instead).

### War plan, G5: comarcas, Fuerte, siege machines (`pk-62`, `D.PROTO` 11)

- **`D.PROTO` went 10 → 11** (new building `fuerte`, new troops `ariete`, `torreAsedio`): publish the page and run
  `firebase deploy --only functions` together, or players get «El servidor se está actualizando» in between.
- **Comarcas** (`D.COMARCAS`, `W.rasgoDe(k)` in `world.js`): one in four parcels that are neither a realm's core nor
  a common zone has a trait, from its own rng (`D.SEED + 6151`, always two rolls per parcel: do not reorder them or
  every trait in the world moves). Vega (farms inside +15 %), Bosque viejo (wood +10 %), Cantera vieja (mining
  +10 %), Cerro (parcel defence ×1.3, for whoever owns it, client and server), Santuario (+3 ánimo, 2 at most).
  Gathering bonuses are the `extra` of `Vida.recoleccion` (inside `D.VIDA_TOPE`, so the server's `LIM.vida` still
  holds) and count where the villager works / where the farm stands, only on your own parcel (`G.comarca`).
  Conquering one gives ×1.5 loot. The plan's «Cruce» (cart speed) was left out: `L.factor` feeds cached route times.
- **Fuerte fronterizo**: counts in `parcelDefenseParts` like a tower, but each tower entry now carries its radius
  (`[x, y, defensa, radio]`, 9 for towers, `D.FUERTE_RADIO` for the fort; full inside, half up to twice). It is in
  `Soc.defense`, `T.defenseParts`, and the server's `towerDefense` (so `defMax`) and `parcelDefense`: a new
  defensive building must be added to all four.
- **Siege machines** have `maquina: true` in `D.ARMY`: drawn with `Sp.maquina` wherever the catapult is
  (`frente.js`, `batalla.js`, `troops.js`; see pk-80 below), with weak stats in `batalla.js` `TROPA` (a test requires an entry per
  troop). The ram is ×3 in the defences stage only if the parcel has walls (`asedioOficio(units, muros)`); a siege
  tower in the host takes 5 points off the losses (`plan.torre`).
- Not measured: the pace with the autopilot before/after (the plan asks comarcas to move it under 5 %).
- `tools/cheat-test.js`: the honest account must only send Calzada Real tiles its client would allow
  (`W.calzadaPuede`, the test loads the same map as the server): it used to send water from its own land, was
  logged as a suspect and «la cuenta honesta no aparece en el registro» failed.

### War plan, G6: fortresses and visible threats (`pk-63`, client only)

- **Fortresses** (`js/fortalezas.js`, `PK.Fort`, `D.FORT`): up to 8 neutral forts, each at the centre of a parcel,
  computed from the terrain, the realms' homes and `W.ORIG` with their own rng (`D.SEED + 7127`). They are **not**
  `W.pois` (the plan said so): the POI list feeds the clearing code and its fixture test, and this avoids both.
  Nothing may be built next to one (`G.placeWhy` → `'fortaleza'`).
- Sieging one is the same three-stage siege (`D.asedioPlan`, parts from `F.partes`), with the PvE force
  (`Exp.powerVs` against its enemy type), no resource cost. `F.frentes()` is concatenated in `T.frentes()` with
  `fort` set, slot `-1` for the garrison (grey in `frente.js`); `T.acciones` returns nothing for them.
- Taken: a daily tribute (3 days at most when coming back), a bonus you choose (`D.FORT.bonos`: goes through the
  `extra` of `Vida.recoleccion` or the ánimo), and every 3–5 real days a host comes to retake it; you defend with
  half its strength plus your army at home. Lost: it goes back one level stronger. State in `st.fort`.
- **Probes**: the neighbour's host is drawn marching its last 3 minutes (`Sq.dibujar` in `saqueos.js`) and can be
  paid off before it arrives (`T.pagarTributo`, 60 % of its power in gold).
- Not done from the plan's G6: «pedir ayuda» against a probe, probes decided by the server when online (online,
  simulated realms still never attack your border), heroes in fortress sieges, and the Crónica chapter.

### War plan, G7: the war of the world (`pk-64`, server)

- **Ciudadela** (`D.CIUDADELA`; server `ciudDe`/`ciudInfo`/`ciudadela`, route `POST /api/ciudadela` in both
  `server/index.js` and `functions/index.js`): one per world, `w.ciud = { sem, imp: { gid: n }, gid, gname }`. One
  campaign per member per day (`checkArmy`, 12 % losses applied by the client), its force × 0.9–1.1 goes to the
  guild's ímpetu. On the first sync of a new week the top guild takes it (kept if nobody sieged). Members of the
  holding guild sell to the merchants for +5 %: the client in `Soc.sellPrice` (`Mundo.ciudMia()`, needs
  `S().guild.id`, set in `applyGuild`) **and** the server's credit in `checkMarket`, or the snapshot check trips.
- Where it stands: `Fort.ciudadela()`, the free 3×3 in the common zone nearest the map centre (from `W.ORIG`); drawn
  with `fuerte` and the guild's banner (`Fort.colorGremio(gid)`), clicked as `k: 'ciud'`. Nothing builds next to it.
- **Diario de guerra**: `w.diario`, the last 20 battles of the world (player sieges with `D.asedioVista(plan,
  Infinity)`, bot conquests without plan), versioned by `w.dv2` (`dv` was already taken by diplomacy). Shown in
  Territorio with «Ver» (`Frente.repetir`).
- Rankings «Conquistas» (`p.conq`, counted by the server in `conquerBot` and `tickCamps`) and «Fortalezas»
  (`rk.fort` from the snapshot, +2 per snapshot at most).
- Not done from the plan's G7: the portrait frame for the holding guild (it lives in Juegos, not here), an ally
  joining your siege, and simulated guilds sieging the Ciudadela.

### War plan, G8: closing content (`pk-65`)

- War stats (`G.stat`): `asedios_ganados` (parcels and fortresses), `ariete_defensas`, `retirada_a_tiempo` (you
  retreat while your ímpetu is below their resistance, read before the replan), `salida_resiste`, `comarcas` (claim
  or conquest), `fortaleza_semana`, `fortalezas_def`, `repeticiones` (`T.verRepeticion`). They feed missions
  `w13`–`w19`, the Retos del Rey `r_asedios` / `r_fortalezas`, and the pase (`D.PASE_ACT`, so the server caps them).
- New `Vida.evento` types `'asedio'` and `'defensa'` (desafíos «Asedio limpio» and «Frontera de hierro»);
  `T.defensaGanada(plan)` is the one place a resisted siege is counted (`st.flags.defDia`).
- The **Mariscal** (it already existed in the Consejo) also: warns once an hour of the weakest neighbour parcel your
  army at home can take, suggests the troop mix in the campaign window (`UI.mezclaSugerida`), and with
  `cs.retirada` orders the retreat when ímpetu < 0.75 × resistance after 40 s. **It only reads what the player
  sees** (`T.estado`), never `plan.gano`: a test checks it.
- Tobías at Era III: `T.guiaGuerra` (flag `guiaGuerra` 1 → 2 → 3), only once the onboarding guide is done and no
  window is open. The autopilot sets the flag so it is never interrupted, and it now sieges fortresses
  (`fortaleza()` in `tools/piloto.js`).
- Pace after G8 (`?timelapse`, one run): Era II 10.8, III 30.3, IV 186.6 min of game; Era V in progress at 422
  (all its checks met). Inside the ±15 range main measured after the belts C3 (Era IV 112–176). The autopilot still
  never reaches a border (2 parcels claimed) nor gets 1.4× a fortress garrison with 70 % of its army, so no siege
  of its own was measured; its siege numbers come from the probes it defends.
- Not done from the plan's G8: new pase cosmetics (banner, siege camp), and the logistics leftovers it listed
  (map view, camp palisade, bandits raiding escorted carts).

### Owner's tweak: moving goods between stores (`pk-68`; built as pk-67 in parallel with the belts pk-67)

- A cart route can join a fixed store (TC, Almacén, Granero) and «cualquier bodega», either way (`L.esTraslado`);
  two fixed stores are still refused («Entre dos bodegas no hace falta»). `r.lista` holds the materials the player
  ticked (none = everything that takes room, `L.listaTraslado`), editable later in the route row.
- The other end is the store (never the fixed one) that can pass the most (`otraBodega`); a cart loads what is in
  the origin's own `inv` and fits in the destination's own room (`Lb.lugar`, minus what is already on its way),
  leaves with half a load or whatever there is after 30 s. Town totals do not change. Offline too (`queTraslado`).
- A store «guarda» a resource only if `capDe(b, k) > 0`: the Almacén accepts food but has no room for it, so a food
  transfer without a Granero is refused (`trasladoMalo`).

### Bug review (`pk-77`, `REVISION-BUGS.md`)

- **A store-to-store cart carries what already counted under the town cap**: it unloads with `Lb.poner(b, k, m, m)`
  capped at that store's own room (`ponerTraslado`), never `put()` (which measures the town cap). A loaded transfer
  cart picks its destination by its cargo (`bodegaParaCarga`), never the fixed end.
- **`D.asedioReplan` returns null for a plan with `fin`** (retreat or surrender ended it). Pending reinforcements are
  applied before any decision, server (`aplicarRefuerzo` in `sim.js`) and local (`terr.js`), with the condition «they
  arrived before the end», not «now is before the end». A server decision costs (sally, tactic flag) only after the
  replan succeeded.
- **`D.asedioVista` sends the ending only once `estandarte` started or the siege ended**, never by «all the plan's
  stages started» (a broken attack has a one-stage plan); partial views drop `rota`.
- **Belts:** a unidor's turn is «ready» only if its tip item can go to it (`listo` checks the sorter filter and
  `aceptaAbajo`); a sorter skips any lane out whose downstream does not receive the item, even a single own out; a
  store port does not emit while `S.res[r] < pila`; offline flow is keyed by `res` or `res|b` (from a store), so the
  pk-70 margin and the per-source discount never mix camps and stores.


### Owner's requests, third round (`pk-78`)

- **Stuck vehicles:** cost tables and cached paths only rebuild on a version bump; a tree regrowing (`W.regrow`), an
  event node or anything else that sets `W.block` without bumping left a cart re-asking the same blocked path forever.
  `W.onBloqueo(k)` / `W.onDesbloqueo(k)` (world.js, life.js) → `L.tapar` / `L.destapar` patch every table and drop the
  cached paths through `k`; `step()` calls `L.tapar` when a cart hits a blocked tile, and `L.vigilar` (from `unstick`,
  every second) rebuilds tables, drops the route's paths and snaps the cart to a passable tile after 5 s without
  progress while it has a path or `u.sinCamino`. Anything new that blocks a tile silently must call `W.onBloqueo`.
- **Dismissing villagers** (`G.despedir`, `UI.confirmDespedir`; villager panel and «Despedir ociosos…» in Aldeanos):
  cargo goes to the town (`G.give`), nothing of the cost comes back.
- **Calzada Real rule** (`W.calzadaPuede(k, slot, terr, ub, venc)`, client and server): common zones are allowed;
  `ocupa` is an `Int32Array` (`-1` resource, `id + 1` POI), so minerals are refused and a camp or dungeon is allowed
  when its id is in `venc`. The server trusts `b.venc` (in-kingdom state is the client's) but only for `W.PISABLE`
  kinds. `ub` must be `W.ubicarLugares(terr, ap, apv)` with the Calzada layer (`ap(k)`); pass it once per batch.
- **What you beat disappears for you** (`G.poiVencido`: camp with `d`, dungeon with `best >= floors`; checked in
  `R.poiVisible`). Dungeons are still repeated from the Cuartel.
- **A POI a Calzada covers moves for everyone**: `W.ubicarLugares(terr, ap, apv)` runs a second pass (cache keyed by
  terr + covered POI ids + `apv`) where covered camps/dungeons are forced to move to the nearest free spot ≥ 2 from any
  territory within `MZ_R` (`cerca`), never onto Calzada tiles; with no covered POI it returns the plain cached result
  (same object). `Dz.revisar` reruns on `terrVer:apVer:moverVer`.
- **Owner colour:** slabs are tinted with `Sp.ownerColor(D.ownerOfSlot(o - 1))` and the curb also marks where another
  realm's Calzada starts (mask compares owners).
- **Decorations** (`D.AUTOPISTA.decos`, index + 1 is what is stored, never reorder; `decoMax` 300): only on your own
  Calzada tiles, drawn in the depth list (`Cz.collect`, `k: 'deco'`, skipped by `R.pick`), lamps glow at night
  (`Cz.luces` in `dibujarClima`). Online in the same doc (`autopistas.d`, `b.deco` in `POST /api/autopista`); local in
  `st.calzada.d`. Removing a tile removes its decoration; replacing or removing refunds half.
- **Moving map resources** (`Dz.planMover` / `Dz.mover`, tool `mrecurso`, node panel «Mover (monedas)…»):
  `D.moverRecursoCosto(dist)` kingdom coins per resource (1 every 3 tiles), groups up to `D.MOVER_RECURSO.max` keep
  their shape. Saved per node id in `st.despeje.mover` (planted trees update `plantas`); `Dz.revisar` puts them there
  instead of the `W.ubicarLugares` spot (trees too), and drops an override that ended up in foreign land. Client only:
  the server's `ocupa` still has the old spot (a Calzada there is refused and refunded).
- **Roads menu** (`js/ui/caminos.js`, `#caminobar`, key J, menu «Caminos», Logística «Caminos…»): tools in
  `PK.Input.HERR_CAMINO` (`road`, `calzada`, `czdeco` with `L.decoTipo` (0 = remove), `qcamino` two-corner removal,
  `mrecurso`). Same CSS pattern as `#cintabar`.
- **Server:** no `D.PROTO` bump. Until `firebase deploy --only functions`, the deployed server refuses Calzada on common
  zones and beaten places (refunded, and logged as `autopista` suspects) and does not keep decorations
  (`autopistas.d` missing → «falta actualizarlo»).

### Owner's report after pk-78 (`pk-79`)

- **A moved resource frees its old tile for the Calzada:** `ocupa` marks resources as `-(id + 1)` and
  `W.calzadaPuede(..., mov)` lets a tile through when that node id is in `mov` (`Cz.movidos()` = keys of
  `st.despeje.mover`, sent as `b.mov` in `POST /api/autopista`; the server only checks they are real node ids).
- **Resources of a common zone never leave it** (`zonaOk` in `despeje.js`: `W.zoneAt` of the target must be the node's
  `zone`); `Dz.revisar` drops an older override that broke the rule.
- **Removing your own Calzada gives back today's quota** (server: `p.apDia.n--` per own tile removed; local:
  `st.calzada.dia.n`; online the client copies `r.hoy`). The daily cap now limits net growth, not tiles placed.
- Needs `firebase deploy --only functions` like pk-78.

### Owner's requests: skins and shared belts (`pk-80`)

- **Siege machines are not carts** (they were drawn with `S.cart`, a donkey cart with stones or logs, and players
  reported «tropas que se ven como carretas»). `S.maquina(tipo, col, dir, cuadro, anda, ataca)` in `vehiculos.js`:
  catapult, covered ram, siege tower, same rasterizer as the vehicles; `ataca` animates the trade (arm, swinging
  beam, drawbridge). With the old `flip` boolean they are drawn three-quarter (rumbo 0/2): side-on they were a flat
  box. `Sp.esMaquina(t)` is the one test; `troopIcon` crops the machine for the Cuartel. New machines go there.
- **Each troop has its own gear** (`S.villager` troop block, `torsoM`): militia jerkin with the realm's sash and a
  buckler, spear quartered round shield, archer quiver, knight closed helm and surcoat, cleric stole, crossbow pavise,
  monk tonsure, mage brimmed hat and grey beard. Keep the realm colour visible on every troop (`COLR`).
- **Heroes look like their portrait**: `PK.Retratos.rasgos(h, cl)` draws the portrait once and returns what its face
  picked (`R.ultimo`; the corsair's hat is a roll made while drawing, now kept as `f.tricornio` without changing any
  portrait). `H.figura(h)` (cached, aspect colour included) → `Sp.heroe(fig, …)` = `S.villager` with a `hero`
  argument and the looks `hpal hgua hcle hing hhec hjug hcor`. `H.armaDe(h)` is the attack tool. Battle figures carry
  `heroeId`; used in `batalla.js`, `troops.js` (march) and `armada.js` (sea boat).
- **Neighbours see your belts and skins** (server, both need `firebase deploy --only functions`; no `D.PROTO` bump,
  old clients and an old server ignore the new fields). `snap.cintas = {v, t: [[k, p, d, n, x]]}` (`Ci.foto`) and
  `snap.cf = {v, s}` (what runs on each piece, one base-36 char, from `pz.ur`/`pz.pm`) and `snap.asp = {v, b, o, c}`
  (`fotoAsp` in `net.js`: aspect per building type, per building `'x,y'`, banner colour). Each travels only when its
  version changes; viewers send `ck`/`av` maps. The server (`cleanCintas`, `cleanAsp`) keeps pieces inside the
  owner's parcels, stores the kept indices (`i`) to realign `cf`, accepts only aspect ids that exist, and sends `cf`
  **only while the owner is online**. Remote belts are drawing only (`Ci.ponerAjenas`, `dibujarAjenas`): they never
  touch `W.belt`; with the owner offline they stay still and empty (owner's answer: visual only, the offline belt
  flow of your own economy did not change). Remote aspects: `Sp.aspectosAjenos(owner, a)`, `S.aspectoDe` now answers
  remote owners, banners use `S.colorBanderas(owner)`; per-building ones are set on remote `b.asp` (`ponerAspO`).
  Aspect ownership is not verified (cosmetic, client-only state).

### Extra builders (`pk-81`, owner's request)

- Two more Maestros de Obras bought with kingdom coins (`D.MAESTRO_EXTRA`: 1000 each, from Era VI and Era VIII, in
  order), in the Obras window. `st.flags.maestrosExtra` counts them on the land state; `G.maestrosComprados()` reads
  the land state (`S.otro` at sea), so they work in the archipelago too, but are bought only on land.

## Plan «Hacha y Pico» (`PLAN-HACHA-Y-PICO.md`)

### P1 + P2: workshop caps, bigger camps and carts, the Taller del Hachero (`pk-82`)

- **Workshop caps** (owner: «que no se puedan construir de manera ilimitada»): every `recipe` building has `max(era)`
  (table in the plan §2.1, sea ones too). Saves with more keep them (owner's decision 1): `G.topeInfo/topeTexto`
  explain it in the panel and in Construir. **`cleanBuildings` skips `max` for `recipe` types** — without it a
  player with grandfathered workshops is dropped from the snapshot and logged as a suspect on every sync (the
  honest account in `cheat-test.js` sends 4 Aserraderos at Era I). Slots now `base + ⌊(L−1)/2⌋`.
- **Capacities:** `D.campoCap` 900 + 450/level, carromato 600 + 120, cart `D.CART.cap` 45 + `capLvl` 12, colony dock
  1500 + 500, barge 700 + 140. «Half a load» goes through `media(cap)` in `logistics.js` (never more than
  `L.MEDIA_MAX`, 250): with 600-unit carromatos a new camp made them wait forever. A test counts `cap * 0.5`.
- **Taller del Hachero** (`hachero`, `D.HACHERO`, `js/ui/hachero.js`): three branches × 5 levels. Filo multiplies
  gathering speed, Golpe what each hit gives, Aguante how long the tree lasts. **The villager gathers
  `rate × f × g` but the tree loses `1 / (g × a)` per unit** (`G.talaDesgaste`, in `doGather` and in the offline
  `take`): wood per minute ×4 and per tree ×4 at the top, and the tree lasts what it lasted. The woodcutter's
  `carryCap` is ×g. Not through `Vida.recoleccion`: like the `axes` tech, it is in the server's `kindRate`
  (`D.talaMax(era)`, the best `f × g` the era allows). Tools never wear out (owner's decision 4).
- Its state is **land state** (`G.state.tala`, `S.otro.tala` at sea): the bonus works in both worlds, research and
  the field test (wood felled since that branch's last level, `cortado[rama]`, reset when the next level starts)
  only on land. One research at a time; it pauses without a finished Taller. The tala functions read `G.state`, not
  `S`, so the tests can fake a state; `G.talaTick` runs from `updateTimers`.
- Golpe ≥ II draws the woodcutter with a two-man saw (`tool 'saw'`); Filo speeds the swing (drawing only).
- **pk-87 (owner: «que se note que el aldeano tiene mejoras»):** `G.talaLook()` (`{ f, g, a, k }`, same object while
  the levels do not change, `k` goes into the sprite-cache key) is passed as the 15th argument of `Sp.villager` for
  your villagers whose task gathers wood (walking too). From any level: red plaid shirt; Aguante I rope across the
  chest, III realm-coloured knit cap, V pulley at the belt; Golpe I mallet and wedge at the belt, III/V one/two more
  logs carried; total 6+ leather gloves. The axe follows Filo (bright edge, forged iron ×1.3, tempered steel, double
  bit, crucible steel with a gold ferrule) and goes on the shoulder while walking. With Golpe ≥ II only even ids saw
  (so Filo still shows): crosscut (II), bow saw with a frame (III), steam saw with an engine and smoke (IV), band saw
  (V). Impacts: more chips with Golpe, a glint with Filo ≥ III. The Taller's window shows the current woodcutter
  (`lenadorVista`). Your villagers only: remote/bot ones keep the realm tunic.
- **Camps redrawn (pk-87, owner: «se ven muy parecidos»):** `BDRAW.lumber` is a log cabin with a log pile drawn log
  by log (`tronco`: bark strip plus a ringed end facing front-right), a stump with an axe stuck in it, split
  firewood and a sawbuck with a half-sawn log (a tripod crane from tier 3); `BDRAW.mining` is a rock outcrop (flat
  colours: the `rock` texture has mortar joints and read as a stone building) with a timbered adit and a lantern,
  rails, a loaded mine cart, an ore heap with pick and shovel, a hand windlass over a test pit and the flag on the
  summit. `BTOP` lumber 28, mining 36. The sea keeps its own (`sprites-mar.js`).

### P3 + P4 + P5: the Mina Profunda (`pk-83`)

- **One formula** (`js/mina.js`, `PK.Mina.paso`, called first in `G.updateBuildings`, so live and offline are the same
  code with any `dt`; a test compares one hour in 1 s and 60 s steps within 1 %). Per floor: the miners there
  (`b.mina.asig[uid]`) work the first uncovered vein, `D.MINA.avance` of them dig the front (stone at half rate;
  `avanceCosto(n)` of miner·seconds uncovers the next vein, at most `maxVetas` waiting). Everything is scaled by one
  `k`: the lift (`montacargas[mont].sube` per minute) and the free room of the mine's store. A vein whose resource has
  no room is skipped (miners dig instead). Nothing random: veins are `D.vetaMina(sem, n, i)`, hazards
  `D.pisoMina(sem, n)` (water halves a floor without a pump, gas closes it without ventilation).
- **The vein list is not saved**, only `b.mina = { sem, pisos: [{ v: [{ k, q, e }], i, fr, m }], asig, mont, mano }`.
  `sem` comes from the building id and `S.created`: rebuilding the mine gives other veins. Not movable (`G.MOVE_NO`).
- **It is a camp for logistics** (`Libro.CAMPOS.mina`, `capCampo` → `D.minaCap`; `L.camposDe(…, 'mining')` includes
  it) **but nobody drops there**: `findDrop`, `autoTask` and the drop branch of `G.command` skip `def.mina`. Isolated
  (no carromato reaches it): output goes to the town at half rate, like `L.campoAislado`.
- **Miners** are villagers with `task { t: 'mina', b }` (`doMina` walks them in; `PK.Mina.entrar` pushes to
  `b.workers`, sets `u.inside` and picks the floor; `G.release` calls `soltar`). Offline a walking miner enters at
  once. Job `mina` in `A.JOBS`; the Capataz fills the mine **only up to the share of mining in `st.auto.w`**
  (`minaLibre`): without that every idle villager went down even with food short. Floors are rebalanced every 10 s
  (`Mi.repartir`) unless the player moved someone by hand (`b.mina.mano`).
- **Server:** `kindRate` × `D.minaMax(era)` for stone, gold, ore, marble, gems (deepest floor of the era with rails and
  lamps). New building type: needs `firebase deploy --only functions` (no `D.PROTO` bump, like L3).
- **Specials** (owner's decision 2, fair measure): from floor 14, about one vein in eight carries crystal or star
  iron, 1–3 per 1000 units mined; one vein in six ends in a gem pocket. Both through `G.give`.
- **The cutaway view** (`js/ui/mina.js`, `UI.abrirMina`, `#minavista`) only draws: `main.js` skips the map while
  `UI.minaAbierta()`. Redone in `pk-85` (owner: «mejora muy drástica»): x = 0 is the shaft, each floor is 100 px tall
  and much wider the deeper it is (`alcance`: base 60 + 16·n per side, veins every `sep(n)` = 64 + 5·n). The camera
  pans in both axes with an integer scale (`medir`: a floor ≈ half the height; a `ResizeObserver` re-measures keeping
  the centre, because the panel fills after opening and the browser was stretching the canvas into uneven pixels).
  Per floor, the rock, the carved gallery (the back wall is written with ImageData), the niches, cobwebs and the
  timbering are cached in `V.fondos[n]` keyed by revealed/exhausted veins and the world width; veins, the front,
  props, water, gas, pumps, lanterns, critters and miners are drawn live. Light: one offscreen canvas per visible floor
  filled dark and cut with `destination-out` gradients (lanterns, helmet lamps, open veins, the shaft landing, event
  flashes); vein glints, the water surface, dust motes and event labels are drawn **after** the shade so they read.
- **pk-86 (owner: «mineros con más píxeles… que cualquier evento se vea, que se sienta vivo»).** All view-only;
  nothing feeds back into `PK.Mina`:
  - Miners are 48×72 sprites drawn at 24×36 (double resolution, auto-outlined by `contorno`), built on a two-bone IK
    skeleton (`ik`) per pose: picar, barrenar, palear, empujar, cargar, caminar, descansar (sitting on a crate),
    festejar, esperar (hand lantern). Face, beard, skin, hair, clothes and build come from the villager id through
    `U.rng` — **not `U.hash`**: it gives near-equal values for consecutive ids and neighbours came out identical.
    Sprites live in small LRU caches (`cache`).
  - Each miner is an actor (`V.act`, synced with `b.workers` and `b.mina.asig` in `sincronizar`) that walks to its
    job, so a new active vein makes the crew walk over. A new worker walks in at the surface, waits at the headframe
    and rides the cage down; one who leaves or changes floor walks to the landing and waits. The cage (`jaulaPaso`)
    carries people first, then ore runs floor by floor; unloading at the hopper shows «+N mineral» from the vein `q`
    diffs of that floor (`V.prod`). With the storage full it stays up, more miners rest, ore piles up by the hopper
    and a sign blinks.
  - Events are diffs against the previous frame (`eventos`; none on the first frame): new vein (blast at the old
    front, shake, debris, dust, the crew cheers), exhausted vein (niche collapse; gem burst if `hall`), special (`a.e`
    went down), upgrade bought (rails laid and lanterns lit outwards, the pump lowers the water, ventilation clears the
    gas: `progObra`, `V.agua`, `V.gasA`), new floor (fades in), new lift (headframe glow).
  - Life: rats that flee walking miners, bats on floors ≤ 6, the canary on ventilated gas floors, dust from the
    ceiling, embers on floor 14+, bubbles in deep water, the front cracking with `p.fr` and charged drill holes past
    80 %, props (`propsDe`: barrels, crates, tool racks, shrines with candles, a slate counting exhausted veins…), the
    malacate horse (lift 1), the steam cylinder (lift ≥ 2), the ox cart that leaves full and returns, porters with
    sacks when the mine is isolated.
  - Sounds `campana` (cage arrives), `torno` (cage starts, surface on screen), `gota`, `rata`: ElevenLabs recordings
    in `sfx/`, gains measured against `pick`/`deposit`, synthesized fallbacks in `sfx.js`.
- **pk-87 (owner: «las vetas en el techo se ven raras»):** veins are picked in the back wall at chest height
  (`VY` = 58 from the floor top), never above the gallery: `fondo()` darkens an alcove (`horn`) per uncovered vein
  in the back-wall ImageData and only lifts the ceiling a little; `veta()` draws a thin broken seam inside the wall,
  nuggets on the wall face around `VY` and the broken-out ore heaped at its foot. Event effects of a vein use `VY`.
- Miner look: `troop === 'minero'` (leather helmet with a carbide lamp, overalls, realm-coloured scarf, soot, pick on
  the shoulder); villagers walking to the mine wear it on the map too (`render.js`).
- Asesor rules `minaLlena`, `minaMont`, `minaAgua`, `minaPuestos`; missions `i14`–`i19`; the autopilot builds it in
  Era III and buys lift, pumps, ventilation and rails with at most 15 % of each material.

### P6 + P7: the Posada de los Viajeros (`pk-84`, the owner's accepted proposal, plan §10)

- `js/datos-posada.js` (tables, client only: 24 travellers with a 5-chapter story each, 6 illustrious visitors) and
  `js/posada.js` (`PK.Posada`, ticked from `G.updateTimers`, so offline is the same). The building is in `data.js`.
- **Design rules (plan §10.1):** nothing expires (a full board just waits; an unattended illustrious visitor stays),
  the reward is shown before delivering, and everything is seeded: orders by `st.posada.n` (and `S.created`), the
  Diligencia by its 4 h block, the visitor by the day. Arrivals use `G.ahora()`.
- **Anti-cheat:** orders pay gold at 0.6 of their value (≤ `LIM.resSlack` per sync even with several at once); the
  Diligencia and the Feria pay in things the server does not track (tools, books, gems, ingots, marble, specials).
  Kingdom coins from orders, the Diligencia bonus and visitors share a daily cap (`D.POSADA.monedasDia`, 30);
  the weekly Feria (30 steps, paid when crossed) is outside that cap.
- Chapters at 1, 3, 6, 10 and 15 deliveries to the same traveller (`p.album[id] = { n, c }`, unread in `p.cola`).
  Travellers unlock with the inn's fame level (`D.POSADA.fama`). A hard Diligencia crate can be asked from the guild
  through the existing «Necesito…» board (`Soc.askNeed`, server caps unchanged).
- Menu button «Posada» (group Mundo, land only) with a badge of ready orders and unread chapters; Asesor rule
  `posada`; missions `t20`–`t24`; the autopilot builds it in Era II and delivers what `A.cabeMeta` allows.

### Pace after the plan (`?timelapse`, one run each, game minutes)

- Before (`pk-81`): Era II 12.4, III 31.8, IV 113, **V 349**.
- After (`pk-83` code with the Hachero's first-level cost lowered): Era II 9.8, III 29.3, IV 113.1, **V 276** (inside
  the 4–6 h target). The pilot kept the mine at 1–2 floors (its `mejorar()` picks the cheapest upgrades), so a deep
  mine was not measured. A first `pk-82` run reached Era II at 26 and Era III at 46: the Hachero's level I (300 wood,
  150 gold, 40 planks) ate the gold Era III asks for; it costs 250/60/30 now and the pilot asks `A.cabeMeta` first.

## Reasons to come back (`pk-88`, owner: «que los motive a volver… visualmente atractivo»)

### The Árbol del Reino (`js/arbol.js` rules + drawing, `js/ui/arbol.js` window)

- Building `arbol` (3×3, `max: 1`, `noUp`, **`local: true`**). `local` means it never travels: `net.js` drops it
  from the snapshot's building list, so the server neither sees nor rejects it. It gives no resources, coins or
  stats beyond `stat('riegos')`: everything it opens is cosmetic, so there is nothing to cheat.
- State is `st.arbolReino` on the **land** state (`G.state` or `G.state.otro` at sea; at sea there is no tree).
  **`st.arbol` was already taken** by the talent tree in `vida.js`; the first version used it and broke.
- One watering per `U.dayKey()` (`last`). Each watering is one day of growth: 30 to full size (`A.CRECE`), then a
  golden age up to 60 (`A.MAX`). A missed day only pauses (never wilts: the owner asked for no punishment).
- Unlocks by watering count live in the tables (`ADORNOS` with their colours, `HOJAS`, `SUELOS`, `EXTRAS`,
  `ETAPAS`) and `A.huecos(d)` (ornament slots, 0 before 6, up to 24). The test checks that **every watering 1–30
  opens something** (stage, item or one more slot). Waterings 2, 5 and 23 were empty and got a floor, an extra and
  a leaf colour. Keep that when tuning the tables.
- Drawing: per pixel into `Buf`s (ground, tree, on top), from a seeded skeleton (`esqueleto(sem)`: trunk, branches,
  leaf balls with `z` < 0 behind the trunk, 24 anchors for ornaments, swing and nest anchors) scaled by
  `A.escalaDe(d)`. Days 0–5 have their own small sprites. `A.dibujar` needs no `document` (the test draws in Node);
  `A.cuadro` makes the canvas + mask + `_techo`, with an LRU cache keyed by everything that changes the look.
  The map uses 4 sway frames (`A.sprite`), `A.luces` in the night pass, a bobbing water drop when it can be watered
  and `A.escala()` for the hop after watering. `BDRAW.arbol` is only the build-menu icon and the placing ghost.
- Window: animated preview (day/night, tap an ornament to pick its slot), name (`translate="no"`), stage and
  progress, the button, a 60-cell calendar showing what each watering opens, and tabs Adornos / Copa / Suelo /
  Extras («Llenar los vacíos», «Al azar», «Vaciar»). Menu button «Árbol del Reino» (group Reino, land only, after
  the guide) with a 💧 badge; building panel buttons; Asesor rule `arbol` (priority 12, not counted); a
  notification the next day at 10:00.

### El regreso en movimiento (`js/regreso.js`, `PK.Regreso`)

- `main.js` takes `Re.foto()` **before** `simulateOffline` (boot and tab gaps ≥ `Re.MIN_SEG`, 10 min) and calls
  `Re.correr(foto, report, alFinal)`. It returns false, and the report opens as before, when nothing changed, the
  absence was short, the player asked for less motion (`PK.menosMov`), or land/sea changed.
- Shots (`Re.planos`, tested): title card, up to 3 finished buildings (they rise from the ground over their
  scaffold: `Re.subiendo(b)` in `drawBuilding`), up to 3 upgrades (Centro Urbano first; the mine says its floor;
  `Re.destello`), resources gained + new villagers, new era, and the tree if it can be watered (last: an invitation).
  The camera eases between shots with integer zooms, the HUD hides (`body.rg-cine`: on phones it covered the target),
  and «Saltar», Esc/Space/Enter or a tap ends it; tapping the scene advances to the next shot.

## Buildings that look like their name, and Pase skins that change the building (`pk-89`)

Owner: «re work a los diseños de algunas estructuras que no se ven como el nombre indica, tal como hiciste con los
campamentos… revisa todas las skins de los pases de batalla y mejóralas todas, que se sienta que la estructura
realmente cambia con el skin».

- **Redrawn in `BDRAW`** (they were a generic box with a roof): granary (red gambrel barn, stone silo, hay, sacks),
  masonry (stonecutter's yard: crane with a hanging block, ashlars, a raw boulder), sawmill (water wheel on a channel,
  open shed with a frame saw and a log on the carriage, plank stacks), builder (house with a hammer sign and a
  half-built wall with scaffold), barracks (yard with palisade, weapon rack, dummy, target; tower from tier 3),
  beasthouse (long stable with oxen and a mule, paddock, manger), workshop (sawtooth glazed roof, gear, boiler,
  gantry), university (columned portico, drum and dome). `BTOP` changed to fit. The old ones are in git history.
- **Shared drawing helpers** (`sprites.js`, before `BDRAW`): `cilindro` (round body, flat/cone/dome cap), `sello`
  (pixel map anchored at `P(x,y,z)`), `cara` (any vertical polygon in tile coordinates), `dosAguas` (gable, optional
  gambrel), `ruedaR`, `engranajeL`, and the `BUEY`/`MULA` maps. They reach other files through `S.pintar`.
- **Every `tema:edificio` and `tema:deco` aspect has its own full drawing** in `js/sprites-temas.js` (loaded right
  after `sprites.js`): `S.ASPDRAW[id] = (p, col, meta, tier, lvl)` like a `BDRAW` entry, plus `S.ASPTOP[id]` (extra
  canvas height). `S.building` uses it instead of `BDRAW[type]` (never at sea: `BDRAW_MAR` wins there); without an
  entry it falls back to the old roof swap (`techoAsp`). A test fails if any of the 52 has no drawing, so **a new
  Pase theme needs both drawings** before it ships. The `techo`/`col` fields in `D.PASE_TEMAS` stay (banner colour;
  roof for anything that falls back).
- **Use the material aliases in aspect drawings**: `pizarra paja tabla losa piedra cal teja` are `slate thatch plank
  paving stone plaster tile` under another name. `TIER_MAT` swaps materials by name (stone→marble at tier 3,
  slate→blue glaze at 16), which turned the haunted tavern's roof blue at level 16. The test rejects the plain names
  in `sprites-temas.js`; arrays and theme materials (`rock`, `obsidiana`, `jade`…) are never swapped.
- Helpers local to `sprites-temas.js`: `capa` (snow/moss on the silhouette, image-space), `carambanos`, `guirnalda`
  (lights or bunting), `copa` (tree crown), `carpa` (striped round tent/tower), `bulbo` (onion dome), `techoOriente`
  (upturned eaves), `prisma` (crystal), `pino`, `toldo`, `bola`, `creciente`, `solDisco`.
- **The Molino gigante has longer blades**: the drawing sets `meta.hubR = 1.6`, `isoSprite` passes it as
  `spr.hubR`, and `render.js` scales blade length (and width, and slows the spin) by it.
- Contact sheet for checking skins: `S.building(type, 'p', lvl, 'tema:edificio')` at levels 1/16/20; the
  Aspectos window uses the same sprite through `S.buildingIcon`.

### Decorations in the game's style (`pk-90`, owner: «los adornos… no se parecen al estilo del resto del juego»)

- **Calzada Real decorations** (`calzada.js`, `Sp.calzadaDeco`) were flat front-facing 22×38 pixel sprites with a black
  outline; now they are painted with the building painter (`S.pintar.painter`) on a 52 px tile canvas, no outline,
  round shadow. Anchor `{ox: 26, oy: DTOP + 8}` is the tile centre; `Cz.collect` uses the sprite's own size. The
  farol's lantern sits at z ≈ 27 (`Cz.luces` glows at `py - 28`). `Cz.icono` crops to the opaque box for the bar.
- **Small decorations redrawn in `BDRAW`**: farol, banca, pozo, frutal, estandarte, hoguera, jardin (taller `BTOP`).
  One-tile decorations get a round shadow sized to the object (`isoSprite(..., chica)` from `S.building` when
  `def.deco && def.w === 1`) instead of the shadow of the whole lot.
- `rect suelo motas copa tronco bola` moved from `sprites-temas.js` to `sprites.js` and are shared via `S.pintar`.

## Espejo de edificios (`pk-91`, owner: «rotar estructuras… solo dos posiciones… que nunca den la espalda» → «con que se cambien en espejo está bien»)

- `b.esp` (true/undefined) per building. Saved in `toJSON`/load, toggled from the building panel («⇋ Espejar», free and instant), with **R** on a selected building, and while placing or moving (R, the panel button, the touch bar's ⇋). A move starts with the building's own `esp`; «moving» to the same tile with the other `esp` just flips it (no cost).
- Only **square footprints** (`S.espejable`: `w === h`, no portón, no Árbol). Mirroring happens around `ox`, which is the canvas centre only when `w === h`. Mina, establo and the portones would land on the wrong tiles. The portón already has its own «Girar».
- The sprite is **redrawn** with `painter(…, esp)`, not flipped as an image. A flipped canvas put the bright wall on the right and the shadow on the left, against the rest of the village. In mirror mode:
  - `P` swaps the screen x around `ox`.
  - `fill` multiplies each face's light by `LUZ_ESP[dir]` and negates the texture skew. `dir` is given by `roof` or deduced from the skew (box/quad) or, for `cara`, from its 3D points (`haciaDonde`).
  - The shadow uses `P0` (unmirrored).
  - Anything painted pixel by pixel from one anchor (flags, `sello`, `cilindro`, text) stays as-is, so emblems never read backwards.
  - New drawing helpers must go through `P`/`fill`, or accept that they don't flip.
- Cache key suffix `|e` (BCACHE and icons). `smoke`/`hub` come out mirrored for free because they are `p.P` points.
- Online: `fotoAsp` adds `e: ['x,y', …]` and `ponerAspO` sets `b.esp` on the neighbour's remote buildings. The server's `cleanAsp` keeps `e` (≤300 keys `\d,\d`). **Needs `firebase deploy --only functions`**: until then the old server drops `e` and neighbours simply see the normal orientation.

## Players' reports, Dec 1 (`pk-92`)

- **Window redraws keep `<details>` open** (`UI.rerender`): keyed by `data-k`, else by index. «¿Qué me frena?» refreshes every few seconds and folded «Otras cosas». Give a `data-k` to any `<details>` whose position can change.
- **Market limits are shown**: `listOffers` (and post/accept answers) carry `lim` (`limOffers`: 3 published at once, offers and accepts per UTC day, value received today, max value per offer). The window prints them; an old server sends none and the line falls back to «0 de 3». The errors now say the numbers. Server change: needs `firebase deploy --only functions`.
- **Extra Centros Urbanos**: `G.tcPrincipal()` (the first own TC, home of villagers and regions) never moves; the others move like any building (`G.canMove`). «Demoler» shows on a TC when you own two or more (`G.demolish` already allowed it).
- **«Mientras no estabas» counts the camps**: offline mining goes into the camps' stock (not `S.res`) until a carromato brings it, so the report showed only food and wood. `simulateOffline` returns `campos` (rise of `Libro.fuera` per resource: camps, vehicles, belts), shown under «Quedó en tus campamentos…» and added to the return cinematic's loot.
- **Siege waves scare only nearby villagers** (`refugio`: within `REFUGIO_R` 10 of the band's path, target or camp). Before, every villager on the map ran to the TC.
- **«Atacar su campamento» stays available** after the toast: the raid row in the queue (`Inc.fila` → `go: Inc.cargar` while `Inc.puedeCargar()`) and Asesor rule `bandidos` (priority 88).
- **Locusts**: burning costs 60 % of what the plague would still take (`e.r` = farm food/s at the start × 0.5 × time left), shown in the event text; the event needs working food farms (`cond`). It was 10 % of all food, which with millions stored made waiting always better.
- The toll for using another realm's Calzada Real (suggestion #5) was done in `pk-98` and withdrawn in `pk-99` by the owner.

## The open sea from Era IX (`pk-93`, owner: «que ya en la era 9 sea posible empezar con el mar abierto… preparar más cosas durante la era 8»)

- **Before:** the four Galeón pieces came from chapters VI–IX of the Crónica and you sailed on closing chapter X (Era XI in practice). **Now** (`D.GALEON`): the Crónica gives only the casco (ch. VI, Era VII) and the timón (ch. VII, Era VIII). The four `preparativos` (velas, brújula, jarcias, víveres) are paid from Era VIII (`preparaDesde`). Each finishes after `min` minutes of `G.ahora()`, so they also finish offline. You sail from Era IX (`zarpa`).
- State lives in the **land** `campana.prep = { id: finMs }` (`Mar.prepSt`). `Mar.prepHecho(id)` counts a piece the old Crónica already gave, and `viejaLista()` lets a save that closed chapter X with all four pieces sail as before. Never read `campana.galeon` alone for «has the piece»: use `Mar.piezas()`.
- `Mar.tick()` (from `G.updateTimers`, not offline) toasts once per finished preparativo and once when ready (`campana.prepAviso`). Toast wording uses each preparativo's `listo` (gender/number).
- Asesor rules `galeonListo` (40) and `galeonPrep` (34). Client only: the server never sees the sea, so there is no function deploy.

## The mine was never saved (`pk-94`, owner's report: «tuve que comprar todas las mejoras de nuevo», miners piled on floor 1, «Saca 0/min»)

- **`b.mina` was missing from `toJSON` and the load since pk-83.** Every reload reset the veins, upgrades, lift and `asig`. Miners still inside (`b.workers`, `u.inside`) had no floor: `Mi.cuenta` counted 0 on every floor, so `pasoMina` produced nothing (live and offline), `Mi.repartir` skipped empty floors, and the view clamped them to floor 1 (`m.asig[id] || 1`). Now it is saved, and **`Mi.sanear(b)`** (run from `Mi.paso` before each mine's step) gives every worker without a valid floor one through `Mi.ubicar` and drops `asig` entries of miners no longer inside. That heals old saves.
- **Any new per-building state must be added to both `Building.toJSON` (entities.js) and the `Object.assign` in the load (game.js).** The test only checks what it was told to check. The snapshot to the server is a separate tuple list (`net.js`), so saving more fields does not reach it.
- Lost upgrades are not refunded: there is no record of what was bought.

## Bug sweep after pk-82 to pk-94 (`pk-95`, owner: «buscar todo tipo de bugs entre las cosas que actualizamos… visuales como de juego»)

- **How it was swept** (scratchpad script, not in the repo): an Era IX kingdom with every new building (Hachero, Mina 8 floors, Posada, Árbol, the redrawn buildings, decorations, some mirrored), every new window opened at 1280×800, 390×844, 915×412, 1000×478 and 1920×1080, a reload with 3 h away (`PK.Game.noSave = true` first, or `beforeunload` saves over the faked `lastSeen`), the return cinematic and «Saltar», console errors, and NaN/negatives in `S.res`, `b.inv`, the mine and the units. Plus a `?timelapse` run with the same watcher.
- **Mine view, black bands:** the world was only as wide as its longest gallery, so on wide or landscape screens nothing was drawn at the sides (the owner's screenshot). `ancho()` now never makes `V.XW` narrower than half the visible width.
- **Mine view in landscape:** the panel goes in a side column (grid). An older rule further down capped it at `30vh` and cut it: keep one rule per property when adding media blocks.
- **Lift name** was drawn at the world's top-left corner, under the mine's HTML bar; now it sits on the dirt strip left of the shaft.
- **Obras › «Tus edificios» on phones** was one `nowrap` line: names cut to «T..», «Nv» over the costs, and with 5–6 materials (the mine) the button left the screen. Those rows have `wk-ed` and a two-line grid; `.work-row` is also the queue's class, so do not restyle the bare class.
- Checked and fine: saves keep everything in `S` (only `b.mina` was missing, pk-94), offline report and cinematic, Posada/Hachero/Árbol/Galeón windows at every size, pearls for the Brújula exist on land from Era VIII (Templo Hundido).

## Coral colonists sent home by the rescue (`pk-96`, owner's report: «bug con los corales… los aldeanos no cosechan nada», second realm)

- **The stuck-villager rescue (`unstick` → `homeRegions`) only counted the regions around your TCs as home.** A colonist that stands still 6 s on a colony island (waiting for low tide at a reef, or with its dock full) was «rescued» to the home island: it kept the colony's task, could not cross water and held one of the colony's slots, so the colony stopped gathering. `homeRegions` now also takes the regions around each own `colonia` building.
- **`PK.Arch.repatriar()`** (from `A.init`, sea only) puts back any villager whose `task.base`/`task.b` is on another island next to that building, with one toast. That heals saves stranded before pk-96.
- Anything new that leaves a villager idle on purpose (like `mareaWait`, `fullWait`) must still be inside a home region, or `unstick` moves it.

## Sea nodes and the mine bar (`pk-97`, owner's report: «los corales y las palmeras… se queda pegado», «la barra superior queda parpadeando» in the mine)

- **The node panel threw on every sea node** and, since it refreshes every frame, the game looked frozen. Sea kinds (palma, arrecife, almeja, naufragio) have no `Sp.rocks` entry: the portrait now comes from `Sp.nodoMar(n, true)`. Then `Dz.movible` read `W.ORIG.n`, but `W.ORIG` does not exist at sea: the panel checks `!G().enMar()` first and `movible` guards `W.ORIG`. Any new panel row must survive a sea node.
- **The mine's top bar is built once** (`pintarTop`, `v.topEl`): the data cells only change their text; the buttons are rebuilt only when their key (next upgrade, its reason and cost, lift, `mano`) changes, and never while `V.apretado` (a pointer is down outside the canvas). Rebuilding the whole bar every frame replaced the button between pointerdown and pointerup, so «Volver a la superficie» never got its click. `pintarPanel` respects `apretado` too.

## Players' reports, Dec 21 (`pk-98`)

- **The hero sheet threw at sea** (and the window stayed empty): it read `D.ENEMY[e].name` for the hero's specialties, and `aplicarTema('mar')` replaces `D.ENEMY`. The same happened with «contra …» on equipment, and with the Corsaria on land. Use `D.nombreEnemigo(k)`. The Corsaria also had no `TAL_NOMBRES`, so her sheet never opened anywhere.
- **Governing at sea:** `H.GOB_MAR` gives each land class a building of the island; read it through `H.gobierno(clase)`, never `H.CLASES[c].gob/pas/pasTxt`. New passives `pesca` (farmRate of the Cabaña it governs) and `taller` (prodMult of the workshop it governs).
- **The inbox belongs to the land kingdom.** At sea `applyInbox` gave everything to the island (400K wood of an accepted offer became 400K teak), and troops, sieges and `guild_help` hit the wrong world. Now items are acknowledged and kept in `S.otro.buzon`; `Net.vaciarBuzon()` applies them on land. Only `titulo` and coin-only `res` (Regata, duels) apply at sea. A new inbox type that belongs to the sea must be added to `soloMonedas`.
- **Casa de comercio:** amounts 10 / 100 / 1.000 / 10.000 / Todo (`flags.cmCant`) and barter (`A.trueque`, pays `sell` of the value once). Prices are fixed, `sell` ≤ 0.85 < `buy`, so no loop gives value (tested for every pair). It lists `D.COMERCIO_MAR`: a new sea resource only needs a price there.
- **Mariscal's mix:** `cs.mezcla = { troop: % }` or null (the old even split). Each troop stops at its share of the garrison (`C.metaTropa`, largest remainder); one that cannot be paid is waited for, never filled with another. Only troops trainable today count.
- **Toll of the Calzada Real: withdrawn in `pk-99`** (owner: «no implementes el cobro por usar la calzada real»). Using another realm's Calzada is free; do not propose or rebuild the toll. The code is in the history (PR 417).

## Mareas Profundas (`pk-102`, owner: «continuar el contenido de las islas del mar, dado que se siente sin acabar, que agregue más cosas y más mecánicas»)

Client only: the server never sees the sea, so no `D.PROTO` bump and no function deploy. Everything opens from Mundo → **Carta náutica** (`PK.Oceano.abrir(tab)`: `carta`, `islas`, `rutas`, `reliquias`, `almirante`).

- **State** in `S.oce` (defaults in `Oc.init`; an old save gets them on load). Travel and cooldowns are real-time stamps resolved in `Oc.tick`, like colonies, so they finish with the game closed. Places are not saved: `Oc.lugares()` derives them from the seed and the home slot (one per sector, always open water).
- **Old saves do not move.** `S.colonias` stores island **indexes** and nodes are saved by id, so Calavera and Ruinas are generated after the five original islands with their own rng (`seed + 991`). A test compares both maps for every home slot. Same rule for any future island.
- **Chart:** 16 sectors of 64 tiles; the Carabela explores one per trip. Ruinas needs its sector explored; Calavera needs its den beaten (`Oc.porQueNoIsla`).
- **Island buildings** (`D.ISLA_B`, `isla:` in the def, `G.placeWhy` → `'isla'`): one per island. The ones with `farmRes` are «farms» with `farmRate`. **A solid one is worked from the outside** (`cerrado` in `doFarm`): the farm rule walks onto the footprint, so nobody ever reached the Ronería. The Capataz fills an empty one directly (`islaLibre` in `auto.js`): its share of the weights is too small for `rebalance` to move anybody.
- **Ids are shared with the land:** both table files load in both worlds. The spice garden was first called `jardin` and overwrote the land's flower garden; it is `especiero`.
- **Dens** (`D.GUARIDAS`) are expeditions with `target.guarida`; they grow 20% per win up to 8. **El Rey Ahogado** (`JEFE.rey`) is the Era VII boss; 45% ghost and 55% marine on purpose: with 70% ghost the planner only sent fireships and the fight lasted 7 s.
- **Diving:** each step costs one air; the button shows the exact risk that is rolled, from a saved seed (reloading does not re-roll). The first level has no risk. A scare halves the loot.
- **Colony ranks:** 3, 7 and 15 orders; each rank adds `D.ISLA_BONO`. Orders are deterministic (`D.pedidoCol`).
- **Trade routes:** two goods in demand per port and day. **`D.rutaCabe` caps the value per ship** (6 gold per cargo unit): without it, buying pearls at the Casa de comercio and shipping them to Nácar printed gold.
- **Bonuses** go through `Vida.bono` (`Oc.bonos`): relics, sets, Almirantazgo, ranks and the whales' luck. A new `ef` key needs a reader (tested).
- **Last era:** `D.eraCost` returns `{}` past Era VII; the old `{ gold: 1e9 }` made the Asesor ask for «1B de oro».

## Things that move: animated buildings, belts, wind (`pk-100`, owner: «mejoras visuales a ciertos objetos… mejorar las animaciones… las cintas se sienten un poco vagas»)

- **Animated buildings (`sprites.js`).** The painter has `p.f` (frame), `p.gira` (0..1 of the loop) and `p.on` (false
  in an idle workshop: fire out, machines stopped); reading any of them marks the sprite `vivo`. `p.flag` waves by
  itself, Pase skins included. `meta.cuadros` changes the 8 frames (pond: 24). `conCuadros` stores `spr.hacer(f, on)`,
  which repaints the building in another frame, so a drawing must be **deterministic** (`U.hash`, never
  `Math.random` or the clock) or everything flickers. The motion must close: use `p.gira * 2π × integer`.
- `S.cuadro(spr, on, f)` builds one frame per call while `S.presCuadros` lasts (render.js refills it: 1 every 2 frames,
  5 on phones), then keeps a base with the pixels that never change plus one small patch per frame; null = not ready,
  draw `spr.c`. Everything hangs from the sprite, so it dies with its `BCACHE` entry. Icons, ghosts, sites and the
  mirror use `spr.c` (frame 0, working). `render.js` `vivo()` draws it; `trabaja(b)` decides `on`.
- Helpers for drawings: `llama`, `horno` (oven mouth on a wall), `aguaRedonda`, `chorros`, `brilla`; `ruedaR` and
  `engranajeL` take `gira`; `cilindro` has `tapa: 'nada'` (a hoop).
- Redrawn: warehouse, smelter, forge, steelworks, scriptorium, observatory, faro, fuente, estanque, estatua, farm (green
  sprouts without a farmer), hoguera, wishwell. `BTOP` grew with them.
- **Belts (`sprites-cintas.js`)**: everything is generated at double resolution (`k: 2`) from a height field
  (`relieve`), with straight and curved paths (`recorrido`). `S.cintaPunto(ent, sal, q)` is the only source of the path:
  packets follow it, so change it there and both stay together. 8 phases (`S.CINTA_FASES`), tread speed tied to the
  level's speed; a jammed belt stops and blinks red. Packets are `S.cintaItem(res)` (a drawing per resource, a crate in
  its colour for the rest); below zoom 1 they are squares. `drawBelts` runs **after the building aprons**, which used
  to cover the belt ends.
- **`ambiente.js` (`PK.Ambiente`)**: wind (rows sheared by height, 8 frames × 2 strengths per sprite in a WeakMap; the
  gust is a wave over the map), the tree that falls when its node runs out (`items` with `pinta`, left out of
  `R.drawn`), the bounce of a finished or upgraded building (`salto`), wavelets, cloud shadows and flocks. Drawing only.
  All off with `PK.menosMov`; clouds and birds also with `flags.sinClima`.
- Cost measured (phone size, CPU ×4, 5 belt loops and 14 buildings): 8.1 ms per draw against 7.9 before.

## Other realms as their owner sees them (`pk-101`, owner: «que todos vean al resto como se ven a sí mismos… sus skins, su mega árbol con skin, los árboles que taló, etc.»)

- **What was missing** (buildings, walls, belts and building skins already travelled since pk-45/pk-80): the Árbol del Reino (`local: true`, never in `buildings`), trees felled/planted/moved/exhausted, roads, works in progress, the Hachero's gear, the garrison with its troop skins, villagers in the realm's chosen colour, lit windows at night, the ground by the owner's era, and gates in the wall's material. A neighbour's forest used to grow through their buildings, because everyone saw their own copy of those trees.
- **Three packets in the snapshot, each with its version** (`v`), sent only when it changes; the viewer answers with what it has in `vv` (`{pid, 'pid:c', 'pid:n'}`): `vi` (tree `ar`, works `ob`, gear `tl`, troop skins `tr`, garrison figures `gu`), `cm` (road tiles) and `nd` (trees). `nd` is recomputed at most every 45 s (`ND_MS`): while chopping it changes all the time. Tile and id lists travel as `U.empaca` (sorted, base-36 deltas).
- **`nd` is a difference against `W.ORIG`**, the same for everyone: `g` ids that are gone or were moved away, `d` ids exhausted, `a` what is there and is not original (planted, brought from outside, event nodes). In parcels of a neighbour that sent `nd`, `V.tapa` hides your copies and `V.nodosEn` gives theirs. Outside territories each player still sees their own resources (they are per player since L4).
- **Offline neighbours:** the server adds `hace` (seconds since the last snapshot); past the tree's regrow time the exhausted ones and saplings are shown grown. Felled ones stay gone.
- **The server cannot check that it is true** (all of this is client-only state with no effect on the game): it checks shape, size, known ids and that the tree and the planted nodes are inside the owner's parcels. The viewer drops roads and trees outside the owner's land (`rehace`), also after a parcel changes hands.
- `gu` carries the figures that are drawn (up to 12 per Cuartel), not how many soldiers there are.
- **Not shared on purpose:** marching columns, heroes on the march and expeditions (they would give away an attack), and the archipelago (nobody else sees it).
- **«De visita»** draws the same data with its own owner id (`'visita'`), because the visited realm may be from another world and share a slot with one of your neighbours.
- Server change: needs `firebase deploy --only functions`. No `D.PROTO` bump: an old server drops the new fields and an old client ignores them, and then the neighbour is seen as before.
