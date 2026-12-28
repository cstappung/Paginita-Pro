# Yemas 2 — notes for Claude

Co-op zombies for 1 to 4, two maps («El Nidal», an abandoned egg hatchery, and «Balneario Cáscara Brava», a seaside town in a storm), photo-ish look. A game of its own: `juegos/yemas/` is untouched and shares no code with it, only the mesh and postman pattern (read its `CLAUDE.md` for `malla.js` and `yemas-red.js`). Black Ops zombies is the reference **for the feel only**: names, map, weapons, texts and sounds are original and must stay so. The room side is `colabtex/src/juegos/yemas2.js` (postman) and `redYemas2` in `motor.js`. Weapons are a separate module, `armas/` (its own `CLAUDE.md`); `ARMAS.md` is the contract between both.

## Where things are (`js/`)

| Files | What |
|---|---|
| `mapa.js`, `mapas/{comun,nidal,balneario}.js` | the maps as data: rooms, doors, windows, prices, secrets, lamps, and `construye()` (the boxes). `usaMapa(id)` picks one. Axes: +x east, +z south; yaw 0 looks at -z |
| `balneario/` | everything only the second map draws: buildings, signs, sea and rain, the skinned enemies, the soap bubbles, the secret mission |
| `nidal/` | everything only the first map draws: its photo materials (`piel.js`), big furniture (`cosas.js`), what hangs or is stuck to the walls of each room (`lugares.js`), painted signs (`murales.js`), and what moves by itself (`aire.js`: egg rail, gears, feathers, steam, moon shafts) |
| `fisica.js` | boxes, rays, and `Caminos` (the walking graph, two floors) |
| `zombis.js`, `direccion.js`, `estado.js` | the horde, the rounds and purchases, the shared state. **Pure: no Three, no DOM**, the tests run them in Node |
| `arsenal.js` | every weapon number (also pure; the weapons module reads it) |
| `retos.js` | the errand of the round (also pure): each player's own, pays points, every third one gives a drink (`juego.cumple`) |
| `juego.js` | ties all of it to the screen: `pa` in the other files is this object |
| `movil.js` | how the player moves (also pure): start and stop, sprint ramp, air momentum, coyote time and jump buffer, slide, slide-jump, climbing. `mueve()` returns the events of the step and `yo.js` turns them into camera, weapon and sound |
| `yo.js`, `control.js`, `tiros.js`, `uso.js` | the player, input (keyboard, touch, pad), shooting, everything you press E on |
| `afuera.js`, `detalles.js` | what nobody touches: the land past the walls (road, forest, farms, towers), roofs and gates; and wall, ceiling and floor clutter. No collisions, zone `fuera` or the room's |
| `mundo.js`, `salas.js`, `cosas.js`, `muebles.js`, `texturas.js`, `taller.js`, `luz.js`, `ambiente.js`, `materiales.js`, `rotulos.js` | the scene. `salas.js` is El Nidal's walls, floors, lamps and pipes. Textures are painted on the GPU at load (`RECETAS`); both maps lay photos from `mapas/tex/` over them |
| `huevos.js`, `jugadores.js`, `efectos.js`, `pintor.js`, `hud.js`, `audio.js` | zombies (instanced), players, effects, post-processing, HUD, sound |

## The room

- **One frame directs** (the lowest seat present, `Red.dirige`): it runs `Direccion` and its state travels in `zb`. If it leaves, the next seat `adopta`s the last `zb`. Everybody else asks with hits: `z:<id>` for damage, `p:<what>` for a purchase, `u:<uid>` for a revive done. The answer comes back as an `ok`/`no` event, so **points are only charged on `ok`**.
- The log carries only what decides the end: `ronda` (only the next one counts), `muere` (with points and kills), `alba`. It ends when everyone is out at once. Round 10 (`Y2_META`) or the dawn is a win for the whole team (`eq:granja`), except whoever left.
- The map is the room option `mapa` (`Y2_MAPAS`, `mapaYemas2` in `motor.js`), so the postman sets the frame's `src` only once the game is known. Alone, the menu picks it (`y2.mapa`) and **reloads**: nothing swaps maps live.
- The record is `soloRanks/yemas-zombis-<nidal|balneario>` (round, then time), apart from the room's row in `ranks/yemas2`. Playing outside a room is not ranked.
- A hit in `g` must start with a ms timestamp, and `q`, `n`, `x2` belong to `yemas-red.js`: do not use those names in the state for anything else.

## Movement and reach

- **The player and the horde walk by different rules, and every spot the player can stand on must be bitable.** `COSAS` up to `SUBIBLE` (1.75 m) can be climbed; above that, and over walls and roofs, `construye()` puts invisible player-only boxes (`soloJugador`), or people climb out of the map. `alcanza()` in `zombis.js` measures the bite flat plus a separate height (`ALZA`), always with line of sight: a plain 3D distance made anyone on a crate or on the stairs untouchable.
- `Caminos.inunda` starts from the cells that *see* the player, not the nearest one: next to a wall the nearest cell was in the other room and the whole horde went there.
- New furniture goes in `COSAS` with its size in `TAM` and its drawing in `cosas.js`. Leave 1.1 m or nothing between it and the wall: a narrower slot fits the player and not the zombie.
- **What stops the player must be drawn, and what is drawn must stop them.** Curved or open things take their boxes from `FORMA` in `mapas/comun.js` (`cajasDe(c)`); the hulls of both boats come from `casco`, shared by the drawing and the boxes. Each object's random look is seeded by its index in `COSAS`: add new ones at the end or everything after them changes.
- Materials are single-sided except `hoja`, `pinturaD` and `vidrio`: a shell the player can look into (hull, awning, tray) needs its inner face too, and `o.mete` needs the triangle order to agree with the normal, or the plate vanishes from outside.
- Nothing may float: a lamp on furniture carries `pie` (the height of what it stands on), `NOTAS`/`BOTELLAS` sit at the drawn surface, wall weapons need a wall behind them (tested).
- `REJAS` are openings in the outer wall that you see through and nobody crosses.
- Camera sway follows the steps (`zancada`) and is multiplied by `juego.vaiven` (the «Balanceo de la cámara» setting, off by default with reduced motion).
- Outside the baked light grid (`luz.js`) the shader fades to plain night; it used to stretch the last value for ever.
- `Obra.fino` (0.62 in `baja`) lowers the sides of every round piece and `detalle` (0.45) the amount of scenery: check both after adding a lot. In `baja` a whole map is around 1 to 1.2 million triangles before culling.

## The second map (`balneario`)

- **Nothing that depends on the map may be computed when a module loads.** `mapa.js` exports `let`s that `usaMapa` fills; a constant built from `ID` at import time takes El Nidal's value. That is why `deCaja()` is a function.
- What one map lacks is exported empty (`BOTELLAS = []`, `PARARRAYOS = null`), so shared code loops over it and does nothing. The maps share `balneario/fotos.js`, `mundo.js`, `pintor.js` and `mapas/comun.js`: look at both after touching them.
- **The Prensa works from the start** (no power, no mission) and has three levels, `prensa:<weapon>:<level>`. Pía asked for this: do not put a mission in front of it again.
- Enemies are the same six `CLASES` with the same rules, drawn by `balneario/bichos.js` instead of `huevos.js`: skinned models sculpted by code in `colabtex/yemas3d/` (`LEEME.md`), posed by `animos.js`, bones and planted steps in `huesos.js` (pure). The «clueca» is the Admiral, the «avestruz» the Diver.
- **The room for signs is a few sheets (`Laminas`)**. The console says «lámina llena» with the id of what did not fit: that thing is simply not drawn.
- Photo textures are in `mapas/tex/` (`ORIGEN.md`: all CC0). The map's lights are baked like El Nidal's; a light added after loading recompiles every material and freezes the game.
- **La Burbujera** (box only here) shuts up to three enemies in a bubble: state `burbuja`, which floats, bites nobody and bursts alone, by touch or by any hit (`pincha`), hurting those near. The Admiral and the Diver do not fit (`CABE`).
- **La Centella** (secret mission only, never in the box) fires a harpoon whose lightning jumps between enemies (`cadena` in `tiros.js`) and stays stuck a while (`b.fijo`).
- Events of the director used by this map: `w` bubble burst, `m` bell, `z` lightning. `p` was already the power-up.
- The visible mission: power, three lenses, hold the lighthouse 60 s within `FARO_CERCA`, the Admiral, the siren: dawn.

## El Nidal's look

- **Each material is a photo with a «traje»** (`PIELES` and `CLASES` in `nidal/piel.js`): the class tints it, adds relief, puddles and shine in the shader. `PIELES` ids without `n_` replace the painted textures the shared furniture uses; `anota()` keeps their recipe, because `huevos.js` still bakes `pintura` and `arpillera`.
- `salas.js` picks the material of a wall by what it was called in the data (`PIEL`: `yeso` is wallpaper, `chapa` is planks). The names in `mapas/nidal.js` did not change.
- **Lamps have the room's identity.** Types `neon` and `ventana` in `LAMPARAS` only cast light: the tube or the window is drawn in `lugares.js`. Move one and you must move the other.
- `lugares.js` has no collisions: above the head, against the wall or flat on the floor. Anything in the way goes in `COSAS`, and `yemas2-nidal.test.cjs` checks it does not block a door, window, purchase or sprout.
- `aire.poda()` hides the rooms that cannot be seen (own room, its neighbours, and on through open doors, from `mundo.abiertas`). Yards and `fuera` always show. A new moving thing must be pushed to `mundo.zonas`.
- Anything transparent goes through `sinAlfa`: the alpha of the frame is how much each pixel mirrors.

## The horde

- `CLASES` and `ESTADOS` travel by index in `zb`: **append only**.
- **`GRACIA` (0.35 s) is the least time between two bites on the same player**, whoever bites. Without it eight chicks took 120 of health in a third of a second, and nobody learned anything from dying.
- Every special warns before it hurts, with a pose of its own (`carga`, `escupe`): the bloated one swells .95 s and bursts (it hurts its neighbours too), the ostrich lowers its head and charges in a straight line, the spitter fills its crop. Keep the warning if you touch the times.
- The ostrich (`esAvestruz`, round 8 and every 4) is the boss of its round: bar on top (`GRANDES`), stunned 2.8 s and double damage if it crashes, always drops a power-up. Its head is where `cabezaAve()` says, **shared by the drawing, the aim and the bite**.
- `TIPOS.esc` in `huevos.js` (how big it is drawn) must match `FORMA.k` in `tiros.js` (how big it is to a bullet).
- `aire` in `zombis.js` is how close each one gets. Less than that and the face goes behind the camera.
- **Three bite at a time**; the rest wait a step back (`fila`, set in `aparta`). With everyone on top the faces went through each other and the camera ended up inside a shell.
- Getting up pushes and stuns whoever is within 5 m (`p:aparto`) and gives 3 s without damage. Without it Segundo Hervor only delayed the fall 5 s.
- Who wears a helmet is `conCasco(id)`, shared by drawing and rules: from round 4 it absorbs the first headshot.
- The first plague is small and staggered on purpose, and pauses are 6 s before round 4: the evaluator that played the first version found the start slow and round 5 a wall.
- Rounds under 6 speed the last ones up, so nobody waits for a straggler.

## Recorded sounds

- Everything you hear is a recording in `sonidos/<name>-<n>.mp3`; `js/muestras.js` says how many takes each has and its volume. The synth in `audio.js` (`S`) and `armas/sonidos.js` is only the fallback. **Never remove it**: it plays until the file arrives, if it fails, and for the few sounds with no recording.
- **Two sources.** Voices, steps, doors, explosion, ambience and the shots `t-*` are ElevenLabs (`colabtex/portadas/sonidos-yemas2.cjs`; the free plan requires the `.cred` line in the menu; its account has no credits left). Hands `m-<gesture>`, the Alborada's shot, movement, bells and notices are mixes of real CC0 recordings from Freesound, made by `colabtex/portadas/sonidos-yemas2-reales.py` (it downloads the originals; pass names to redo only those). Authors: `ORIGEN-SONIDOS.md`; add there any new one, and only CC0.
- In that recipe each sound says how loud it must be **in dB as heard in the game**; it measures the result and prints the volume for the table. Do not tune volumes by hand: shots −12 to −18, reloads −21 to −26, hits −28.
- **Pía chose the mix (28 Dec 2026): ElevenLabs shots, real recordings for reloads and everything else.** Every weapon has its own shot (`TIRO`) and `MANOS` picks the hand take by class (`-fusil`, `-precision`). A new gesture in `guiones.js` needs its `m-` recording, a new weapon its `TIRO` line (a test checks both). The recipe still knows how to make real shots `d-<weapon>`; only `d-alborada` and `d-prensada` are used.
- The `t-*` volumes were set to the recipe's scale, so shots and reloads match. They come dry: `dispara` sends them to the echo twice as much as the hands (`cola`).
- **A sound that plays on every bullet hit must be a dry tick** (`acierto`): it used to be a five-note bell and it buried everything else.
- Your next shot ducks the tail of the previous one (`dispara`), or bursts turn into mud. `golpe()` skips the silence mp3 puts at the start.
- They download once map and weapons are in, before the first gesture (`prepara`, with an `OfflineAudioContext`), in the order of `ORDEN`. A changed file with the same name needs `V` raised in `muestras.js`.

## First-person smoothness

- **Nothing the camera or the weapon follows may jump in one frame.** Height, slide, crouch, sprint and tilt go through critically damped springs (`Muelle` in `movil.js`, used by `yo.js`); `paraVista()` sends already smoothed 0..1 values. It used to send `desliz` as 0/1 and the weapon turned 25° in one frame. A test walks the whole sequence and fails on jumps.
- When a track is cut (reload cancelled, weapon picked up) `vista.js` keeps the difference with what was on screen and lets it fade (`Resto`, `RestoMano`). If a track itself makes the hand change grip far away, mark the moment with `salto`.
- Do not smooth the landing further: the 30 mm hit is what makes a jump feel heavy.

## Traps

- The light of your own shot weakens with what is in front (`juego.haz`): at point-blank it left the zombie blank white.
- `node --check` does not see errors of modules here: use `node --input-type=module --check < file`.
- `luz.js` adds a constant to the baked light. It is what lets you see the floor of the barn before the power is on; lower it and three rooms go black.

- **Power-ups travel by name** (`MEJORAS`), and `efectos.js` keeps their figures in that order. Looking them up by name as if it were an index crashed the game each time one fell.
- **`Uso` spends the E press every frame**, used or not. If it is kept, a press given far away buys the next thing you walk past.
- Who is being revived is remembered by uid, never by the object: `companeros()` makes new ones each frame and the hold timer never got to the end.
- The weapon scene always needs `environment`, plus the fixed fill light: without it a gun at night is a black shape.
- The player's own muzzle flash is drawn by the weapon view; `fogonazo(..., true)` only lights the world.
- The view of a wall up close: the torch narrows its power with distance (`haz`), or the wall burns white.
- A model that arrives late has `userData.lista` (a promise). Centring with `Box3` before it resolves measures nothing.
- `Direccion` is created on the first step, not in the constructor.
- Every module gets its `?v=` from the import map in `index.html`, **written by `scripts/stamp-version.js`**: after editing any file here run the build (or that script). A new file needs nothing else.

## The secrets (do not put them in the manual)

1. Three china hens sing together when all are awake.
2. The «Alborada», built at the bench from three pieces: the horn (shoot it down in reception), the tuning fork (the three jars, left to right, from the least liquid to the most) and the sun (forged in the boiler).
3. The mission, `E.paso`: 1 power, 2 the three heaters (opens the silo and the Prensa), 3 the Alborada, 5 the four dials with the times of the four clocks, 6 three nests filled with 18 souls each within 7 m, 7 the boss «La Clueca», 8 it falls, 9 fire the Alborada at the weathercock: dawn, and all six drinks.
4. Six notes that tell the story and hint at the above (`NOTAS_TEXTO`; the second map has its own, `NOTAS_MAR`).
5. Balneario, `E.mi`: shoot three bottles with messages (kiosk roof, a shelf in the arcade, the red boat), ring the four pier bells in the order the buoys light up (`cancion(semilla)`, a wrong one starts over), take the old harpoon that comes up at the end of the pier, set it on the beach lightning rod and stay within 11 m for 40 s, then build the Centella at the shipyard bench. Rules in `direccion.js`, drawing in `balneario/secreto.js`.

## Testing it

- `tests/yemas2-{mapa,zombis,especiales,partida,armas,movil,nidal,balneario,balneario-reglas}.test.cjs`: every usable thing can be reached, no furniture inside another, the horde reaches every room, the whole mission, the reducer.
- In the browser, `window.__y2`: `manual = true` stops the clock, `entra()`, `paso(dt, n)`, `juego`. `?mapa=nidal|balneario`, `?calidad=alta|media|baja`; touch starts in `baja`.
- The cover is `portadas/guiones/yemas2.cjs`. `graba.cjs` draws with the processor, which is too slow for this game on Windows: preload a script that launches Chrome with `--use-angle=d3d11`.

- Phone: `../gira.js` while playing (with «Seguir así»); its `gira` event pauses, not online. In a room the voice bar floats over the frame (`celular.css`).
