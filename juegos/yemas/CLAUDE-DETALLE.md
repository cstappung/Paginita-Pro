# Yemas — detail

Detail moved out of `juegos/yemas/CLAUDE.md` (which is auto-loaded) so it is only read on demand. Grep for the section you need and Read only that part.

- **The zombies ride the director's own state**, as `zb: {r, q, j, p, e, z, m}`:
  round, how many are still to spawn (`j`: bosses still to spawn), the start
  and between-round timers, each zombie as `[id, x, y, z, ry, hp%, rising,
  burning, phase, window, kind, marks]` (marks: 1 helmet on, 2 charging, 4
  screaming), and the last 20 deaths as `[id, killer, head, weapon, explodes,
  kind]`, where `explodes` is 0, 1 fire, 2 toxic gas or 3 a hell chicken's burst.
  Fields only ever go on the end, so an older frame still reads the state
  (an unknown kind draws as a common one). The other frames only draw them
  (`desdeRed`). Firebase drops empty arrays, so `zb.z` can come back
  missing, and `lista()` reads that as no zombies.
- **Shots at a zombie are ordinary hits** addressed to `z:<id>` in the
  shooter's `g` list. `red.js` hands those to `alGolpeZombi`, and only the
  director applies them. Bites go the other way: the director sends a hit
  with weapon 9 (`ZOMBI`). The victim's frame turns it into a death with
  `por: ""`, so it is nobody's kill.
- **Points live in each frame** (`yo.pz` to spend, `yo.pzT` earned). A hit
  pays 10 and a kill 60, or 100 to the head, or 130 with the pan. A kill
  only pays when a death in `zb.m` names that player. Each `vivo` state
  carries `pz`/`zk` for the Tab table.
- **What is bought is the map's** (see below): wall weapons, the box,
  perks and Pack-a-Punch. `E` buys with points, and buying an owned wall gun
  refills it at half price. None of that goes through the log.
- **Rounds and falls are game state.** When a round is clear the director
  waits `ZB.pausa` and writes `{t:"ronda", r}`. `redYemas` accepts only the
  next round, and accepting it revives everyone who fell. In zombies a
  `muere` marks the player fallen and carries `pts`, `zk` and `r`, all
  integers that only go up. The game ends the moment every player still in
  the room is fallen. The top `pts` wins, and `""` (a draw) if nobody
  scored. Being left alone is not a win by abandono.
- **Before falling there is a last stand** (`cae`, `pasoAbatido`,
  `ABATIDO` in the frame's `main.js`). Reaching 0 hp in zombies does not
  write `muere`: the egg goes down (`yo.abatido`, still `vivo`, so it is
  not in `caidos`) with the pistol — its own, or a borrowed one taken back
  on getting up — crawling at a quarter of the speed, with no perks.
  Zombies ignore it (`pasoZombis` passes `vivo: false`). The state carries
  `ab` (seconds left), which tilts the egg in the other frames. A teammate
  within 1.6 m holds E for 4 s (`pasoRevivir`) and sends a zero-damage hit
  with `a: REVIVE` (99) that lifts it; only when the 30 s run out does it
  `morir`. With nobody else standing the clock drops to 2 s, so a downed
  team still loses. **Quick Revive halves the time it takes you to lift
  others**, and **alone** it lifts you after 3 s, once (it is lost like
  every perk). Alone without it you die at once.
- **A fallen player waits for the round.** The frame only respawns when
  `marcador.ronda` grows, with the pan and the pistol and keeping the
  points. Those still standing get their grenades back. Health regenerates
  after 4 s without damage, in zombies only. A reloaded tab whose player is
  in `caidos` stays fallen.
- **Zombies walk the map's graph.** They spawn outside a window (or rise
  from the ground on the open maps), tear its boards off one at a time,
  climb in, and then go by `nodos`/`enlaces`. A link through a door only
  counts once that door is open, so the distances are recomputed
  (Floyd-Warshall, under fifty nodes) every time one opens. A zombie that
  sees its prey chases it straight.
- **Every round is harder, slowly.** The curve is Black Ops' stretched
  out, so the pressure arrives around rounds 10–15 rather than by round 5
  (players complained it climbed too fast). `hpRonda` is 60 + 35 per round
  up to round 9 and then ×1.09; `velRonda` goes from 2 m/s by 0.25 per
  round up to 5.5, so common zombies never catch a walking player (7 m/s).
  **At most 24 stand at once** (`MAX_ZOMBIS`, as in Call of Duty), however
  many players and whatever the round; below that, `maxVivos(n, r)` = 5 +
  2·players + one per two rounds, and the rest wait their turn. The bite
  (`mordidaRonda`) is 30 in round 1 (four to fall), reaches 50 at round 9
  and tops out at 75. No bite takes more than 95, so a full-health player
  is never killed in one go. A kill pays `CLASE[t].puntos`, plus 40 for
  the head or 70 for the pan.
- **Something new arrives every few rounds until past round 30**, as in
  Black Ops: nine kinds (`TIPOS`, `CLASE`, `FORMA`), mixed in by
  `tipoRonda` from `MEZCLA` (rare kinds first, each growing per round up
  to a cap) and limited by `TOPE_VIVOS` so ten napalms are never a wall of
  fire. The runner (`c`, round 5, `velCorredor`, catches a walking player
  from 13). The big one (`g`, 8: slow, three times the life). The toxic
  one (`t`, 10: crawls, and bursts into gas that hurts whoever is within
  `ZB.gas`). Napalm (`f`, 15: always burning, scorches whoever stands
  close every second, immune to lava, explodes on death). The shrieker
  (`x`, 18: its scream is a zero-damage hit with `a: GRITO` (98) that
  blinds for 1.3 s). The helmeted one (`k`, 22: headshots do 15 % and
  count as body shots until the helmet, 60 % of its life, breaks). From
  round 28 the specials weigh half again and commons nearly vanish.
  **Two kinds of round break the routine**: hell chicken rounds
  (Black Ops' dog rounds, egg-themed; the code keeps the old names:
  `esPerros`: 6, 11, 16…, kind `p`) spawn only hell chickens, out of a
  lightning strike a few metres from a player under orange fog, burst
  into feathers (`plumas` in `main.js`), and the last one drops a Max
  Ammo; boss rounds (`esJefe`: 20, 25, 30…) open with the Mutante (`j`,
  two from round 30 with two or more players), whose life is `jefeHp`,
  that no single hit can take more than 8 % of (so no Insta-Kill
  one-shot, and Kaboom skips it), that charges at ×3.2 when hurt
  (`carga`, `cdCarga`), shakes the screen, shows a bar (`#jefe`, painted
  by `pintaJefe`) and always drops a power-up. A round is only clear when
  `q`, `qj` and the field are all empty. `novedadRonda(r)` announces each
  of these, and the test checks there is never a gap of more than three
  rounds from 5 to 30.
- **A zombie's shape is what gets shot.** `FORMA` (scale `e`, relative
  height `a`) and `MEDIDA_Z` in `mundo.js` must agree (the test compares
  them): `rayoHuevo(o, d, p, escala, alto)` flattens the ellipsoid of a
  chicken or a crawling toxic, the head line is `alto`-scaled in both
  `primerBlanco` and the hit, and `chocaZombis` scales radius and height
  too. The models (`crearZombi` in `mundo.js`) carry what `animar` moves:
  `patas`, `alas` and `cabeza` (a chicken's hop, flap and peck), `piernas`
  (every walker), `brazos` (shoulder pivots), `repta`, `yelmo`, `boca`
  (every kind has one, with teeth), `ojos`. Each model merges its static
  parts by material (`funde`) to keep draw calls down, so its geometries
  are its own: remove one with `soltarZombi`, which spares the shared
  `geoHuevo` and the shared materials.
  `tests/yemas-zombis.test.cjs` pins the curve, the cap, the round each
  kind arrives in and the special rounds.

Practice can be zombies too: the menu's mode select gives `conectarLocal`
`variante: 'zombis'`, `RedLocal` keeps the round and ends the run on the
first death, and a button reloads it.

**The zombies maps are Black Ops' five, as data** (`juegos/yemas/js/mapas.js`:
`nacht`, `kino`, `nuketown`, `riese`, `pueblo`). A map is plain boxes,
decoration, windows, a navigation graph, doors with prices and the zones
they open, and where the perks, the box, the wall weapons, Pack-a-Punch, the
power switch and the lava go. It has no THREE and no DOM, so Node can walk
it. `mundo.js` draws it, `zombis.js` navigates it and
`juegos/yemas/js/interactivo.js` owns everything that is bought or touched.
Things to know:

- **The map is chosen with the room** (`partida.mapa`, an option of the
  yemas card). `mapaYemas` in `motor.js` clamps it to `YM_MAPAS`, the
  config carries it into the frame, and `red.mapa` reads it. Practice uses
  `#mapa-practica`. The rules do not validate `mapa`, so this needed no
  rules change.
- **What belongs to the room rides the director's `zb` too**, under keys
  that do not clash with `zombis.js`'s: `o` open doors, `l` power, `k`
  boards per window, `n` where the box is, `t`/`f`/`w` the teleporter.
  Points, perks and weapons belong to each player and are paid and given
  in their own frame.
- **A non-director asks with a zero-damage hit to `p:<what>`.** `red.js`
  hands it to `alPeticion`, which calls `inter.peticion`. The asking frame
  applies a door or the power at once: those only go one way, so the
  director has nothing to contradict. Boards go both ways, and there the
  director's state wins.
- **Perks need the power** except Quick Revive (500 alone, as in BO1). They
  and Pack-a-Punch are lost on falling. Pack-a-Punch is `conPap` in
  `armas.js` (double damage, a clip and a half). The box can give the Rayo
  batido (`10`), the Amasadora (`11`) and the Huevera (`12`), which exist
  only in zombies, and pulling the teddy bear moves it.
- **Each dead zombie leaves a green fried egg** on the floor (`friteVerde`
  in `zombis.js`: green white and rim, an orange yolk that pulses) for
  `HUEVO_VIDA` seconds, fading over the last three, drawn in every frame
  from `zb.m`. In Pueblo, a zombie that steps in the `lava`
  burns (`quema`) and explodes when it dies, hurting players near it.
- **Power-ups** (`juegos/yemas/js/bonos.js`, `BONOS` in `armas.js`): a
  dead zombie may drop Insta-Kill, Carpintero, Kaboom, Munición máxima or
  the Máquina de muerte (weapon 13, a heavy minigun for 30 s, only for
  whoever took it). They ride `zb` as `b` (on the floor) and `x` (the last
  eight taken); a non-director asks with `p:bono:<id>` and hides it at
  once, and every frame applies each `x` entry once.
- **Zombies collide with players** (`chocaZombis` in `main.js`). The push
  from every zombie is summed, capped at `EMPUJE_MAX` per frame, and applied
  through `empujaCuerpo` in `mundo.js`, which collides with walls like
  walking does. It used to be added to the position directly: a horde
  against a wall pushed you *inside* it, and `moverCuerpo` resolved the
  overlap by lifting you onto the top of the box, i.e. standing on a 4 m
  wall, out of the map. `moverCuerpo` now only rests a body on top if it
  came from above (or a step up), and pushes anything else out sideways
  (`sacaDeCaja`). Zombies
  **climb** rather than jump; a player standing on something makes them
  replan towards the nearest climbable edge instead of piling up below.
- **Every map is checked by walking it** (`tests/yemas-mapas.test.cjs`):
  each link of the graph is walked like a body would walk it (0.3 m wide,
  steps up to 0.6 m, falls when the floor ends, the link's own door open)
  in both directions, and must reach the other node's height; every node,
  spawn and ground spawn must be clear; the graph must be connected; and
  every window must land near a node. It found tables, a fence, a
  mannequin and the Der Riese generator standing on links, where zombies
  used to pile up. A prop that only decorates goes in `decor` (no
  collision); a `caja` must not touch a link.
- **The maps carry the originals' landmarks**: Nacht's barbed-wire ring,
  searchlight and craters; Kino's marquee with its bulbs, an open-air
  alley with a fire escape, the lobby's rope posts, the mannequins on the
  stage and the film reels; Nuketown's burnt, smoking bus, porches,
  mailboxes, the garage hoop, a swing and a picnic table per yard and the
  countdown clock; Der Riese's catwalk across the courtyard, the
  hellhound cages in the lab, the cables from the mainframe, the Gruppe
  935 eagle, the chimneys, the crane and the wagons; Pueblo's parked
  TranZit bus with its stop, the water tower, telephone poles and the
  round vault door (which goes with the `boveda` door). A `cil` decor
  takes `o.rx` to lie down.
- An unbought wall weapon shows only its **silhouette**; Pack-a-Punched
  weapons get a metallic material; drinking a perk plays an animation and
  each perk has an icon on its machine and in the HUD. **Double Tap fires
  two bullets**, not double damage.

**In the team variants each player picks a team** while the room waits:
`{t:"equipo", uid, e}` from the picker the postman draws above the frame.
`equiposYemas` starts from seat parity, applies the last choice of each
player **before the first game event** (a death or a flag touch), so teams
cannot change mid-game, and falls back to parity if a team ends up empty
with two or more in the room. The frame gets the teams on every
`marcador` and repaints the eggs when a colour changes.

**Grenades** (`juegos/yemas/js/granada.js`, the *Huevo duro*, weapon index
3, `YM_ARMAS`): two per life, `G` or `4`. The thrower's frame simulates it,
decides where it bursts and whom it reaches (line of sight from the burst,
damage falling linearly over `radio`), and sends the damage through the
usual hits with `a: 3`. Self damage is half and applied directly, so a
self-kill is a `muere` with `por` = oneself, which counts as a death and no
kill. The state carries the last throw (`n: {i, o, v}`) and the last burst
(`x2: {i, p}`). The others simulate the throw only to see it fly, and they
burst it **where the owner said**, because two simulations with different
frame rates do not land on exactly the same spot.

**Self-destruct** (weapon index 4, `AUTO` in the frame's `main.js`): hold X
for `AUTO.carga` (0.9 s); releasing earlier or losing focus cancels it, so it
never fires by accident. While charging the state carries `ad: 1` and the
other frames make that egg glow red and beep, which gives them a moment to
run. It bursts like a grenade (same `alcanceExplosion`/`golpeaRivales`,
published as `x2`) with its own radius and damage, and the player always dies
with `por` = themselves.

**Explosions are measured at three points of each egg** (feet, middle,
head; `alcanceExplosion`), and the best one with a clear line counts. Damage
is full within `pleno` and falls linearly to `radio`. The rocket used to
burst *inside* the box it hit, so the wall it touched blocked the line to
every egg, and a rocket hitting the wall beside someone did nothing. That is
why `granada.js` now backs the burst point out along the flight before
bursting.

**The arsenal** (weapon ids in the frame's `armas.js`, never renumbered
because the log names them: 0–2 the original three, 3 the grenade, 4 the
self-destruct, 5 the pan (it was a knife, same id), 6 the bazooka, 7 the
pistol, 8 the golden spatula, 9 a zombie's bite, 10–12 the box's wonder weapons, 13 the
Máquina de muerte; `YM_ARMAS` = 14).
Everyone starts with the pan (`SARTEN`) and carries at most two more. The rest lie on
`PUNTOS_ARMA` (frame's `mundo.js`, `YM_PUNTOS_ARMA` in `motor.js`, which must
agree). **Which** weapon lies on point `s` at its appearance `g` comes from
the room's seed (`armaEnPunto`, so every screen sees the same one, and the
postman sends `semilla` in the config). **Who takes it** is game state:
`{t:"recoge", uid, s, g}` counts only if `g` is the next appearance after the
last one taken there, so two players grabbing at once are settled by the log.
`est.armas` is `{s: {g, uid}}`, and the frame grants the weapon when it sees
itself as the taker. Each screen brings the next appearance back
`REAPARECE` (18 s) after seeing one taken; that timing is the screen's alone.
Walking over a free slot or a weapon already owned picks it up (an owned one
only refills it), and with both slots full `E` swaps the one in hand.
Inventory and ammo live in the frame: every gun has its magazine plus
`RECARGAS` (8) reloads per life (`RECARGAS_ZOMBIS`, 14, in zombies), and weapons survive death. Respawn after
being killed refills life, ammo and grenades. After a **suicide that killed
nobody**, it restores the life, ammo and grenades held just before. A kill
that arrives while dead, or within 300 ms before dying (practice resolves it
synchronously), counts as having killed someone. The bazooka's rocket rides
`granada.js` as kind `cohete`. It flies straight, and the owner's frame
bursts it on a wall, on the floor or **near** an egg: `tocaHuevo` inflates
the egg's ellipsoid by `espoleta` (1.4 m). Within `pleno` (2.2 m) it does a
full 150, so hitting the egg itself is not needed.

**The golden spatula** (id 8, `ESPATULA_CFG` in `armas.js`) only appears in
`todos`. `armaEnPunto(..., espatula)` makes one appearance in `rara` (16)
the spatula, from a different slice of the same hash, so every other
appearance stays the weapon it was. It is taken with the usual `recoge` but
occupies no slot (`yo.espatula`), and it is lost on death. `Q` throws it at
the living rival closest to the crosshair. The thrower's frame flies it
through walls at 17 m/s. Every 0.55 s at touching distance it sends a hit
with `a: 8`, and the **victim** takes half of whatever life it has left
(`ceil(hp/2)`, so 100 dies on the seventh). It stops when the target dies,
leaves or 20 s pass. The state carries `ep: {i, u, p}`, so the others see it
fly and the target gets a warning.

**Grenades are a loadout**: two per life, each `duro`, `humo` or `luz`
(`GRANADAS`), chosen in the pause card or with Z/C while dead, kept in
`localStorage` (`yemas.pref`, with the mouse sensitivity and the skin). `T`
picks which one `G` throws. Launches and bursts carry their kind (`n.k`,
`x2.k`). Smoke is local sprites plus a grey overlay while the camera is
inside the cloud; bullets go through it. The flash blinds each viewer by
distance, line of sight and whether they were facing it, the thrower and
teammates included.

**Skins** (`SKINS` and `ponSkin` in the frame's `mundo.js`) are accessories
hung off the egg's body; the shell keeps its seat or team colour. The state
carries `sk`, and a remote egg whose skin changes is rebuilt.

**Sprint and slide are the frame's alone** (`SPRINT`, `DESLIZ` and
`deslizar()` in its `main.js`). Shift while moving forward runs ×1.6 with a
wider FOV and a little more spread; C while running on the ground slides
along the current velocity with friction until it is back to walking pace,
lowering the camera. A slide ends the sprint, and `sinSprint` keeps it ended
until Shift is released, so holding Shift does not chain slides. Jumping
out of a slide jumps 1.3 times higher (and ends the slide, keeping the
momentum). C still cycles the second grenade while dead. The state carries `ds: 1` while
sliding, and the other frames tilt that egg back and play the scrape. Hit
detection still uses the upright egg.

**A death leaves a fried egg** (`huevoFrito` in the frame's `main.js`): an
irregular white `ShapeGeometry` over a golden crispy rim and a glossy
half-dome yolk off-centre, grown in over a third of a second, with a sizzle
(`sonido.fritura`), faded after 14 s, at most 30 on the floor.

**Fullscreen is the frame's**, not the page's. The room header's ⛶ asks the
module first (`modulo.pantallaCompleta()`, which `yemas.js` answers with
`frame.requestFullscreen()`), and only a game without that hook falls back
to the immersive mode. Inside the frame, `F` and a button on the pause card
do the same with the frame's own document (Shift+F, not F alone, which sat
next to G and fired by accident). The voice bar stays outside;
`V` still reaches it, and the pause card has a **🎙 Entrar a la voz**
button that asks the postman (`voz`).

Opened on its own, `juegos/yemas/index.html` is practice against four bots
with the same engine (`conectarLocal`), which is also the quickest place to
test a change. The window hooks `__yemas.paso(dt)` step the game without
`requestAnimationFrame`, which is how it can be driven from a script while
the tab is hidden. `tests/yemas.test.cjs` covers the reducer, the four
variants and `ganoEn`. Practice is free-for-all or zombies. The team modes
and online zombies were tested with several frames driven by a fake room
that runs the real `reducir`.

**Looks and sound (the «less blocky» pass).** Things that hold it together:

- **First-person weapons are `mano.js`** (`yemas/mano` in the import
  map). `construyeArma(id)` builds each weapon's model (egg-themed: the
  mixer SMG, the pump shotgun loaded with eggs, the poached sniper, the
  eggs benedict bazooka…); `armaConManos(id)` adds the two gloves
  (`crearGuante` in `mundo.js`, also used by the eggs and the bottle).
  The convention is muzzle to `-z`, grip at the origin, `userData.boca`
  the muzzle, `der`/`izq` the glove poses and `recarga` the reload kind
  (`cargador`, `cerrojo`, `escopeta`, `cohete`, `rayo`, `cinta`, `peine`).
  `crearVista(escenaArma)` animates it: spring recoil, sway, bob, draw,
  landing, keyframed reloads driven by `recarga` 0–1, muzzle flash and
  ejected casings. The reload keyframes line up with the clicks of
  `sonido.recarga(arma, dur)` in `audio.js`; change both together.
  Materials in `mano.js` are shared and flagged `userData.compartido`:
  anything that disposes a weapon model (`quitaDelSuelo`, `quitaMalla`,
  `interactivo.js`'s `desmonta`) must skip those.
- **Other eggs carry their weapon** (`j.arma`, rebuilt when `e.a`
  changes, in `userData.mano`), kick on each shot, blink and walk.
- **Graphics**: ACES tone mapping (exposure 1.15, 1.45 on the night
  zombies maps), a sky dome shader (its horizon *is* the fog colour
  object, so they always match; sun and clouds by day, stars at night,
  tinted orange on chicken rounds), the sky reflected as
  `escena.environment` through PMREM (`reflejaCielo`, re-run when the sky
  changes), a `RoomEnvironment` for the weapon scene, and a sun whose
  shadow box follows the camera (`sigueSol`). three r160 has no
  `environmentIntensity`, and the environment only lights
  Standard/Physical materials. `three/addons/` is in the import map for
  these.
- **Audio is positional**: every world sound takes a position (or a
  plain distance), and `sonido.oido(pos, yaw)` sets the listener each
  frame. Zombies have Call of Duty–style voices per kind (`grunido`,
  `ataque` when they wind up a bite, `muereZombi`), the hell chickens
  their own. Footsteps follow the bob; landings are louder the harder
  the fall. Past a cap of pieces sounding at once (`carga`,
  `TOPE`/`TOPE_LEJOS`; distant sounds drop first) `bus` returns a mute
  bus, and the chain ends in a limiter: a big horde used to make the
  audio crackle and go silent.
