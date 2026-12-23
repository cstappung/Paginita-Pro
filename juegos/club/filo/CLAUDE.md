# FILO — notes for Claude

Solo Club game (id `filo`, letters only; route `#solo/filo`): first-person
running and sword, one hit kills. Night megacity **Nimbo**, always raining;
you are **Centella**; the goal is **La Corona**, the white ring that makes the
clouds. Shared club rules: `juegos/club/CLAUDE.md`. Code and UI in Spanish.

Built by several threads on branch `claude/filo` (never PR to `main`; it goes
there once, when Pía asks). **This file is the contract**; art rules, limits per quality and the traps already seen are in
`/mnt/project-files/espadas-plan/contrato-hilos.md`.

`J` = `juegos/club/filo/`, `S` = `colabtex/src/filo/`.

| Owner | Files |
|---|---|
| Base | `J/motor.js`, `J/index.html`, `J/niveles/{indice,prueba.trazado}.js`, `S/main.js`, this file, `package.json`, `tests/filo.test.cjs` |
| Movimiento | `J/motor-movimiento.js`, `S/{control,camara,moviles}.js`, `J/niveles/*.trazado.js` (+ its line in `indice.js`), `tests/filo-movimiento.test.cjs` |
| Ciudad | `colabtex/filo3d/`, `S/{mundo,materiales,salida}.js`, `J/niveles/*.{bin,json,webp}`, `J/tex/` |
| Combate | `J/motor-combate.js`, `S/{espada,enemigos,ronin,cortes,cuerpos,destellos}.js`, `J/combate/`, `tests/filo-combate.test.cjs` |
| Pistola | `J/motor-disparo.js`, `S/pistola.js`, its level (`arma: 'pistola'`), `tests/filo-pistola.test.cjs` |
| Sonido | `S/sonido.js`, `J/audio/` |
| Página | `S/{menu,marcador,carrera,fantasma}.js`, `J/{estilo.css,repeticion.js}`, verifier, registrations |

A file starting with «PROVISORIO» is a stand-in: its owner **replaces it
whole** and wins any conflict in it.

`npm run build:filo` → `J/filo.js` (ESM, everything inside, levels too). It is
in `.gitignore` on this branch so teams do not clash; Unión removes that line
when going to `main`. `npm run test:filo` runs `tests/filo*.test.cjs`.
Open `http://localhost:8123/juegos/club/filo/index.html?nivel=<id>&c=baja|media|alta&dpr=1&inmune`.

## Engine (pure, runs in Node, 120 steps/s)

- No `Math.sin/cos/tan/atan2/hypot/pow/exp/log/random`, no clock: the last
  decimal differs between browsers and the replay drifts. `Math.sqrt` is exact.
  A test reads `motor*.js` looking for them.
- `motor.crea(trazado, opciones) → est`, `motor.paso(est, entrada)`,
  `motor.revive(est)`, `motor.tiempo(est)` (official time, integer ms),
  `motor.limpia(entrada)` (quantises; `paso` applies it, it is idempotent),
  `motor.revisa(trazado) → [errors]`, `VERSION` (raise it when the same input
  gives another result).
- `entrada = {ax, az (−1..1 in eighths), giro (0–4095), alza (±1010, same
  unit), salta, desliza, impulso, tajo, poder}`. **Buttons are «held»**; the
  engine finds the edge. Forward is −z with giro 0, giro grows to the left
  (= three's `rotation.y`), y up, metres.
- Order in `paso`: `dt = mov.escala(est, e)` → `mov.mueve(est, e, dt)` →
  `comb.combate(est, e, dt)` → void, death, checkpoints, goal.
- **`est.ev` holds only this step's events** and `paso` empties it on entry.
  `[name, …data]`: `salto, saltoMuro, muro, cae(v), desliza, impulso, lento,
  tajo(n), corta(i,n), devuelve(x,y,z), dispara(i), chispa(x,y,z), avisa(i,tipo),
  bloquea(i,x,y,z), salta(i), cargado, poder(name), muere(cause), revive,
  punto(i), fin(t), trepa(height), ventila`. Add freely, never rename.
- `est` from Base: `x,y,z`, `xa,ya,za` (position one step ago, to interpolate),
  `giro, alza, reloj` (steps), `t` (s), `partio, fin, punto` (−1 = start),
  `muertes, muerto` (steps left), `trazado, cajas, op`.
- **The clock starts with the first key**, not on load, and never stops: slow
  motion, deaths and the hit freeze all cost real time, so steps = wall time.
- `est.op = {inmune, tranquilo}`. `tranquilo` is the easy mode: Movimiento and
  Combate read it, and those races never reach the ranking.
- To kill the player set `est.herida = 'bala'`; `paso` clears it, emits
  `muere` and revives 38 steps later. To freeze on a hit set
  `est.congela = 6` (steps at 8 % speed). Nobody else stops the engine.
- `motor-movimiento.js`: `K, DT, seno(a), coseno(a), inicia(est)` (birth and
  revival), `escala, mueve`. Leaves `vx,vy,vz,h,suelo,desl,muro(−1/0/1),nx,nz,
  dash,dashC,lento,lentoQ,dx,dy,dz`.
- `motor-combate.js`: `inicia(est, trazado)` (new race), `combate`,
  `guarda(est)` (checkpoint: the fallen stay fallen), `revive(est)`; numbers in
  `C`. Leaves `malos[] {tipo,x,y,z,giro,fx,fz,vivo,ve,ap (0–1, how close the
  attack is),estado,t}`, `balas[] {x,y,z,vx,vy,vz,mia}`, `tajoN`, `poder (0–1)`,
  `culpable` (index of who hit you), `tiro` (where that bullet came from).
  - **The fight: break the guard, finish, fly to the next**.
    Head-on and on foot the slash bounces (`para`). The body opens a guard
    (`rompe(i, como, x,y,z)`: `barrida` slide, `embate` dash, `pisoton` from
    above, `bolos` hit by another body) and launches him **forward**. A click
    with an `abierto` rival 3–10 m ahead, in sight, flies to him (`vuela(i)`,
    then its `corta`). Each `corta` opens who is near and in sight
    (`descoloca(i)`, 1.6 s), never a ronin. A flight never chases a body over
    the void and brakes by an edge: a test tries it all along a roof.
  - `vigia` shoots; under 6.5 m he covers (`m.guarda`), advances and hits with
    the rifle (`golpe`, 0.5 s), which can be clashed. `novato: true` never
    covers. `escudo`: front only from below, side or above, or a returned
    bullet. `mastin` crouches and leaps. At most two attack at once, never
    within 0.25 s of each other nor in the first 0.8 s after birth.
  - `ronin` duels: `acecha → avisa (0.5 s) → ataca (0.16 s) → recupera`; your
    slash in the lunge (or the last 0.12 s of the warning) clashes (`cruza`)
    and he is `abierto` 1.1 s (`duelo: 2` = two clashes). In guard he does not
    let you through (`ronTope`). **The slash that clashed never kills**, and
    only a «clean» click (`e.limpio`) clashes. While he attacks nobody else
    starts. A duel costs ≤ 1 s. Its ring turns gold 0.22 s before (`senal` in
    `S/ronin.js`): people react in 0.25–0.35 s. He never warns while you are
    airborne: leave him ≥ 9 m past a landing.
  - Place rivals in groups 4–9 m apart, in sight of each other, with ≥ 6 m of
    run before the first, or there is no room to slide.
  - **Mashing must not win**: the blade cuts for 0.10 s; a bullet returns only
    if the click was ≤ 0.12 s before, is just deflected up to 0.20 s, and a
    slash that hits nothing closes returning for 0.25 s. A test checks it.
  - Its other events: `despierta(i), gatillo(i)` (0.25 s before the shot),
    `golpea(i), desvia(x,y,z), abre(i,x,y,z), despena(i), arremete(i),
    cruza(i,x,y,z,left)`. `avisa`: `vigia, culatazo, escudo, mastin, ronin`.
    `corta(i, n)`: `tajoN`, −1 a returned bullet, −2 the Estocada.
## Combat on screen (`S/{espada,enemigos,ronin,cortes,cuerpos,destellos}.js`)

- Models: `J/combate/<brazos|vigia|escudo|mastin|ronin>.{bin,json,_*.webp}`, made by
  `colabtex/filo3d/combate/*.py` (`pip install bpy scipy scikit-image`;
  `python brazos.py rapido`, ~3 min each). **UVs change on every run: ship the
  five files of a model together**, or its colours land in the wrong places.
- `cuerpos.js`: one mesh and one draw per body, bones as 20 matrices (`uH`),
  poses computed from `est`. `ENCIMA` squeezes the
  depth of arms and sword so they never enter a wall.
- A body is split by a plane in the shader (`uCorte`). `PLANOS` in `cortes.js` and the middle pose of `TAJOS` in `espada.js` are the
  same plane: change both or the trail misses the wound. `cual()` in
  `cortes.js` picks one on `tajo` and leaves it in `ctx.tajoK` (2, from above,
  is for an open rival) for `espada` and `camara`: `camara` only in `cuadro`,
  its events run before those of cortes. Pieces behind the camera are hidden.
- `espada.js` mixes poses and adds springs for weight; `rompe` strikes with the
  left palm (`IZQ.palma`). A new pose must keep the hands out of the middle third of the screen.
- `ronin.js` poses the rival from `estado` + `ap`, never on its own clock. The camera's slash roll and
  clash shake move the image only, never `giro`, and are off in `tranquilo`.
- `destellos.js` (sparks, bullets, rings, shadows: 3 draws) is refilled every
  frame; `espada.cuadro` paints it last. In `calienta` modules skip `cuadro`.
- **The blade reaches the wound 0.03 s after the click, and the sparks and the
  split wait for it** (`CRUCE` in `cortes.js`, `T0`/`TC` in `espada.js`): keep
  them within two frames. The sweep turns up to 25° towards `ctx.herida`.
- `uLejos` gives far rivals a cold outline, or the signs hide them. A half falls only on floors below it (`h.bajo`), and one that
  reaches the face dissolves for good (`uVer`).
- `combate/m/`: half-size maps and only the light mesh, for quality «baja»
  (`filo3d/chico.py`).
- Warnings read by shape: a ring that closes = he attacks (gold = click now), a
  steady gold ring = open, a laser that thins, a muzzle glint before the shot.

## Level (`J/niveles/<id>.trazado.js`, CommonJS, line in `indice.js`)

`{id, nombre, cajas:[[x0,y0,z0,x1,y1,z1,{muro,papel}?]], malos:[{tipo,x,y,z,
giro, alcance?}], inicio:{x,y,z,giro}, puntos:[{x,y,z,r,giro,zona?,fondo?}], meta:{x0..z1, limpia?},
fondo, lados?:[x0,x1], medallas:[oro,plata,bronce]}`. `papel`: `pantalla | fachada | ducto |
piso`. `meta.limpia` asks for every enemy down. `oculto: true` = not offered in
the menu (`prueba`). Seconds in `medallas`. Checkpoints only advance and need
feet on the ground, inside `zona` (`{x0..z1}`) or, without it, within `r`; a
checkpoint's `fondo` replaces the level's deadly height while it is the last
one. A box may carry `sube: v` (fan that throws you up). **Ciudad dresses it without moving a box.**

## Screen (`S/main.js` calls everyone)

- Each module: `crea(ctx)` → any of `listo` (promise), `reinicia(est)`,
  `evento(ev, est)`, `cuadro(est, dt, a)`, `calidad(c)`, `ajusta(ajustes)`,
  `cambia(estado)`, `calienta(si)`, `suelta()` (dispose). They **only read** `est`.
- States: `carga | portada | juega | pausa | fin`. `cuadro` is called in all of
  them (the city keeps raining behind the menu); the engine only steps in
  `juega`. `cambia(estado)` says when it changes (sound: hush the wind).
- `a` (0–1) is the fraction between the last two steps: draw the position as
  `xa + (x − xa)·a`. `dt` is screen time in seconds; for things of the world
  multiply by the slow motion yourself (`est.lento`, `est.congela`).
- `calienta(true)`: put on screen, in view, **everything that may appear later**
  (bullets, cut halves, sparks, trails); one frame is painted while loading so
  shaders compile and textures upload then. `calienta(false)` hides it.
  Nothing is created during a race.
- `ctx = {THREE, escena, camara, render, lienzo, caja, motor, nivel, trazado,
  ajustes, calidad, tactil, url(path), accion, estado(), carga(0–1, text),
  mira() → {giro, alza}, mundo}`. `ctx.url('tex/x.webp')` is relative to `J` and
  carries the cache stamp. `ctx.mira()` is the live look, for the camera: the
  engine's `giro` is up to one step late. `ctx.mundo` is what `mundo.crea`
  returned (share materials there); enemies and sword are created after
  `mundo.listo`.
- `control`: `lee() → entrada` once per step, `mira()`, `toma()` (lock the
  mouse / show the buttons), `deja()`.
- `salida`: `pinta(est)`, `mide(w, h)`. Pixel ratio and canvas size are set by
  main. `sonido` is created **once** with `{ajustes, url}` and survives level
  changes (`nivel(trazado)`), plus `despierta()`.
- `menu` is created once: `muestra('carga'|'portada'|'pausa'|'fin'|'falla'|
  'lista', datos)`, `esconde()`, `carga(0–1, text)`. `marcador`: `ve(bool)`.
  `carrera.crea({nivel, trazado, opciones, tranquilo})` → `reinicia(),
  paso(entrada) → the entrada the engine must get, pausa(bool), evento(ev, est),
  fin(est)`. `lista` is «everything is loaded, click to run»: after a long load
  the browser no longer grants the mouse; its button sends `sigue`.
- `ctx.accion`: `juega (nivel?) | sigue | pausa | reinicia | portada | nivel
  (id) | ajuste ({k: v}) | calidad (baja|media|alta|auto)`.
- Order: control → engine → camara → mundo → enemigos → cortes → espada →
  sonido → marcador → fantasma → salida.
- With `calidad: 'auto'`, main drops one level when the median frame of 120 is
  over 21 ms.
- `window.__filo`: `para = true` stops the loop; `avanza(n, est => entrada)`
  runs n steps, paints once and returns `{dibujos, triangulos, programas}`.
  Use it for screenshots and for the limits: the cloud has no GPU.

## City (`S/mundo.js`, `materiales.js`, `salida.js`; built by `colabtex/filo3d/`)

- `niveles/<id>.bin/.json/-k.webp` are **generated** from the trazado: moving,
  adding or removing a box means running `hornea.py` again (`filo3d/LEEME.md`),
  else the drawn wall and the real one differ. Enemies, `va` and checkpoints
  can move freely. Then always `chico.py`: «baja» downloads only
  `tex/m/` and `niveles/m/` (half-size images, a mesh without the small bits). A level without its `.json` shows grey boxes.
- A whole level (tex + niveles) must fit in 8 MB.
- `ctx.mundo.luces` = `[{p, n, c, pot, w, d}]` (rectangular lights of the level);
  `scene.environment` changes with the nearest sector.
- The water mirror is one plane at the height of the floor you run on; puddles
  on other heights use the sector's cube.
- Motion blur is capped (`tope` in `salida.js`) and halved while turning fast:
  longer, neon tubes break into dots. Rain is drawn **after** it, or drops
  become bars.
- `salida.js` keeps the four nearest enemies out of the blur and darkens what is
  behind them; white reflections are halved.
- Nothing hangs below 3.9 m over the route, nor clothes within 11 m of a jump.
- Levels with `trazado.tren`: the track sector repeats every 80 m and moves
  with the world's own clock (slow motion included), never with `est.movilT`,
  so it does not jump on respawn. No amber, light blue or magenta near the
  track: those are the colours of the gantries. Each repeat changes signs, wall
  colours and rooms in the shader (`CUADRA` in `materiales.js`), not in the mesh.
- On the train **whatever moves sweeps the whole route**, so seen from the front
  it may not overlap the wagons, screens, gantries, player or other moving
  things: `tests/filo-ciudad.test.cjs` checks it on the baked mesh. Towers keep
  to cells outside `PASILLO` (`viste.py`), and nothing static hangs over the
  track. `lados` in the level kills whoever jumps off before they reach a
  building. After moving a box or a gantry, run that test and re-bake.
- The small pieces of the track (6 of 7 quads) draw only in the nearest repeats
  (`MENUDO` in `mundo.js`) and never in the mirror: they were a third of level 3.

## Movement (`motor-movimiento.js`, `control.js`, `camara.js`)

- **Only boxes with `muro: true` can be run on**, so what looks runnable is.
  Faces under 4 m (the ends of a wall) do not count: players stuck to them.
- The same wall again only after jumping off it and losing height; otherwise a
  building could be climbed against its own side. Two facing walls do climb.
- Speed above 10.5 m/s (slide, dash, wall) decays at 7 m/s² while running
  forward: chaining moves is the reward, do not clamp it.
- Sliding always spends itself (15.5 to 7 m/s in 1.4 s): keys turn, never
  push, and the boost returns 0.8 s after the slide ends (sliding again before
  that costs 2 m/s, so slide-hopping never beats the walls). A ground dash waits
  1.1 s; walls and cuts give it back. Else holding a key beat playing well.
- In the air, slow time starts after 0.1 s of holding dash; a tap is a dash.
- Hitting the end of a `muro` box in the air slides you to its face (overlap
  up to 1.2 m) keeping speed: it used to stop runs dead.
- «Nobody gets stuck»: ledges up to 1.35 m are vaulted keeping speed, corners
  are nudged, and with no speed under a duct you crawl. Tests cover each.
- One air dash per flight; ground, a wall or `mov.recarga(est)` give it back.
- `['pie', ±1]` is each footstep; `est.zanc`/`est.pie` drive the camera bob, so
  sound and camera cannot drift apart. Also `trepa(height)` and `ventila`.
- A box with `sube: v` is a fan that launches upwards at v m/s.
- Phone gestures are read in `control.js` (`GESTO`): a fast flick is decided
  by speed, not on release, so the jump has no lag; a short one on release. A
  thumb slips ~14 px on a tap: keep `quieto` ≥ 20. `tests/filo-control.test.cjs` holds the cases. `ajustes.botones` adds
  on-screen buttons. When no finger looks, the view straightens along the wall;
  it goes through the input, so the replay records it.
- Train (`techos3`): the train stands still in the numbers; what moves is
  `trazado.moviles`, gantries that repeat every `cada` metres and restart from
  the same distance at each revival, so they can be learnt. The engine leaves
  them in `est.moviles` (`[x0..z1, tipo]`) and `moviles.js` draws them; touching
  one is `est.herida = 'portico'`. They are born at `desde`, dissolve in and hurt
  nobody for `nace` metres: keep that over a sunken wagon, never before the goal.
  Jumping back from x > `vecino` is safe until landed: no ducking in the air.
  The drawn beam must fill its collision box; colour lives only in the neon. Arms never close the right side: that is
  where you change trains. Scenery runs back at `trazado.tren.v` m/s.
- If the mouse lock is refused, every click still cuts and looks.
  Keys held through the pause count again on return.
- Two falls in a row from the same checkpoint (`est.caidas`) make `muro` boxes
  pull you sideways in the air; a new checkpoint ends it. A `guia` hint for a
  wall goes 10 m or more before the jump.
- A new level: write `ruta` (points, 4th value `salta|desliza|impulso`) and
  `robot.js` must finish it with no deaths. Give a run-up of 10 m from a
  checkpoint to its first jump, and `zona` = the whole roof.

## Page (menu, HUD, runs, site)

- **Hidden until the owner says so**: `beta: true` on the `filo` row of `SOLOS`
  (`salon-datos.js`) is the only switch; `juegos/en-prueba.js` derives the rest
  (banner, ranking, frame, Discord). To publish: delete it, set today's `alta`
  there and in `NOVEDADES`, drop the «está escondido» test, and take `filo.js`
  out of `.gitignore`. Rules (`club-filo-…`) publish themselves on merge.
- `solo/filo-niveles.js` is what the site knows of each level (name, medals in
  ms, coins). A test ties it to the trazado. `enObra: true` = the city has not
  dressed it: no menu entry, no table, nothing saved. Dressing one: delete the
  flag, add its tab in `ranks.js`.
- **After release a medal time may only go up**: coins and logros are computed
  again from the saved time, so a harder medal takes away coins already spent.
- **After release, any change of physics, combat or trazado bumps
  `motor.VERSION`**: the proof is the recorded input, run again.
- The recording starts at the first key. The engine must stay still until then
  (`est.partio`), movers included; a test waits before starting on every level.
- Two deaths in a row in the same stretch: `marcador.consejo` picks a tip from
  the cause and the walls; every fourth offers the calm mode (pause menu).
- Train gantries: each colour is passed in **one** way (a test proves it). On a
  first run each announces itself (`llega`) over any other tip and goes off once
  passed: a stale colour kills. A new type needs its text.
- Fight tips fire on the event (`enseña`: `para`, `rompe`, `descoloca`): at
  running speed a floor `pista` lasts 0.5 s. The power tip waits for calm.
- Mouse captured = no slider: while running, `M` mutes and `+`/`−` change the
  volume (`VolumenJuego`, the site's); the icon is also a button on phones.
- Resuming waits 1 s (`vuelta` in `main.js`) with the engine **and**
  `carrera`'s clocks stopped: counting it would make the proof look slow.
- `carga.webp` is a real frame (roof 10 of techos1): retake it if the city changes.
- `marcador.ayuda(haz, con)`: hint text for each `guia` `haz`, for keyboard,
  gamepad and finger. Shown until the level is finished once, and again after
  two falls in the same stretch. A new `haz` needs its line there (tested).
- New death cause: its text in `CAUSA` (`marcador.js`).
- HUD and menu never create elements in a race; colours always go with a sign
  or a word. Always dark, whatever the site's theme.
- Cheating limits: `docs/antitrampas/filo.md`.
