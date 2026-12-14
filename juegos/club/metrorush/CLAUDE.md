# Metro Rush — notes for Claude

Solo Club game of Juegos. Shared club rules (anti-cheat proof, castigo, modo celular) are in `juegos/club/CLAUDE.md`; logros/coins/ranking/champion-frame wiring in `docs/claude/juegos/perfiles-y-economia.md`; music and volume in `juegos/audio/CLAUDE.md`.

**Metro Rush (`juegos/club/metrorush/`) is a Solo Club endless runner in
3D**, in the vein of Subway Surfers: three lanes, trains, low and high
barriers, ramps up onto the roofs, coins, power-ups, a multiplier and an
inspector with his dog who catch you after two stumbles. Plain files, no
build (`?v=metrorush-N` on its scripts, its stylesheet and the
`modulepreload`s, `club-N` in `solo/club.js` for the iframe). Three.js r160
comes from jsDelivr through an import map, the same URL Yemas uses, so the
browser cache shares it. Five files: `motor.js` (UMD `MetroRushMotor`, pure:
the track generator, physics constants, scoring, stations, story, shop,
missions and the progress merge, tested by `tests/metrorush-motor.test.cjs`),
`mundo.js` (the 3D world, an ES module), `audio.js` (music and synthesised
effects), `juego.js` (the loop, input, HUD and menus) and `estilo.css`.
Things that matter:

- **The track is generated so it can always be run.** `crearGenerador(seed)`
  walks a "camino", a lane that moves at most one lane per row, and never
  blocks it; every obstacle reserves its lane up to where it ends
  (`libre[c]`), so two things never overlap. Blocks are a row, a convoy (a
  ramp plus two to four cars with coins on the roofs), a breather (zigzag
  coins) and the tunnel. Moving trains (11 m/s) only start moving `APARECE`
  (170 m) before they arrive, which keeps their reservations short, but
  they must wait **out of view**: with 120 m they waited stopped 156 m
  away at top speed, inside the 195 m that is drawn, looked parked, and
  nobody noticed that trains came head-on. The test runs a simulated player
  over 12 seeds × 12 km and checks it never meets an unavoidable obstacle.
- **What the runner stands on and what hits it is pure** (`M.soporte`,
  `M.caja`, in `motor.js`; `juego.js` only calls them). The rule: a roof
  holds you over the whole stretch in which its car can hit you, so
  `MARGEN_TECHO` (0.4 m) is larger than `MEDIO_LARGO` (0.3 m, how far the
  runner reaches ahead for collisions). With 0.2 there was a 10 cm gap at
  the top of every ramp where the car already hit and the roof did not hold
  yet, and climbing a ramp killed you from a third to nearly all of the time
  depending on the frame rate. At the top of a ramp the roof counts the
  ramp's height, and the ramp is followed between the previous frame's D
  and this one (`c.Dantes`), because a 50 ms frame at full speed is 1.5 m of
  track. `tests/metrorush-motor.test.cjs` climbs it at 20–144 fps and every
  speed, and checks that a car's front, a low jump into it and a side entry
  under a ramp still crash. The same rule holds **sideways**: a roof holds
  you while you are within `ANCHO_TECHO` (0.98 m + the runner's half width)
  of its lane centre, i.e. exactly as far as its car can hit you. It used to
  hold only within 1.05 m while the car hit up to 1.33 m, so zigzagging from
  roof to roof dropped the runner off the edge mid-change and it died
  against the very car it had just left.
- **A stale game in cache is not cheating.** PR #135 raised the proof to
  VERSION 2 without bumping the iframe's `?v=club-N`, so browsers kept the
  old `index.html` (old engine, VERSION 1 proofs) while the page verified
  with the new one, and honest players got the castigo. `esTrampa` now
  skips any «otra versión» rejection (it is still rejected, not punished),
  and **any change to a club game's proof must bump `club-N` in
  `solo/club.js`**.
- **The world is built to run on a phone, and the cost is draw calls.**
  Every prop is merged per material with vertex colours (`Arma`), pooled
  (`kit.saca`/`guarda`), and coins and sleepers are `InstancedMesh`es;
  scrolling is texture offsets. Measuring with `desglose()` found ~470
  visible meshes in `baja`, and four changes took it to ~170:
  buildings come in **blocks** of two or three (`edificio` → `unEdificio`,
  one awning colour per block, shop signs in **one atlas** texture through
  `franja`), so a block costs what one building did; trees, lamps and
  catenary posts are **instanced** (`Serie`, written every frame like the
  coins; in neon, where edge lines and halo sprites cannot be instanced,
  the instanced pole is a glowing tube instead, `farol(lado, true)`);
  the 49 cloud puffs are one mesh. **A station's kit is freed** when
  the next one takes over (`liberaKits` → `Kit.libera`, keeping the active
  one and the one being preloaded): each used to stay on the GPU, four by
  Óxido. The runner rebuilt for each kit or outfit frees its geometry too
  (`suelta3D`).
  Each station palette builds its own kit, prepared a few steps per frame
  ahead of time (`precarga`, 4 ms budget) and compiled inside the tunnel, so
  the switch does not stutter. Quality `alta`/`media`/`baja` sets pixel
  ratio (`dpr` 3 / 2.5 / 2, never more than the device's: at 1.5 / 1 / 0.8 a
  3× phone drew a third of its resolution and the game looked blurred;
  anti-aliasing is MSAA on the composer's target, 4 samples, only below 2×,
  never FXAA, which blurred the whole frame; no chromatic aberration; line
  widths are in CSS pixels, `mundo.resolucion` = CSS size, or a 2.2 px neon
  edge was 0.7 px on a 3× phone), shadows, ambient occlusion (toy style only), bloom and the neon
  mirror floor; `baja` also shortens the view to 125 m with the fog closer
  (`vista`), which is what saves draw calls. In «auto» it steps down by
  itself when frames average over 28 ms. **Every geometry must carry
  normals**: SAO (high quality, toy style) redraws every mesh with a normals
  material, a geometry without them gives NaN, and bloom spreads that NaN
  into black blocks (that is what the oncoming trains' headlights did).
  Points get constant up normals (`normalesFijas`). Two nets catch the rest:
  the GTAO pass's `overrideVisibility` is replaced so its normals pass hides
  sprites, `LineSegments2`/`Line2` and **anything whose geometry has no
  `normal` attribute** (stock GTAO only hides points and lines, and the
  jetpack's glow sprite drew a black square on the backpack), and a
  `SIN_NAN` pass right before bloom (WebGL2 only, `isnan`/`isinf`) turns a
  stray NaN into one black pixel instead of a square. **The pixel style is
  gone; its stations are the comic style** (`BASE_COMIC` in `mundo.js`,
  `estilo: "comic"` for Ocaso, Cocheras, Óxido and City's Los Muelles).
  Pixel art at 400–800 rows never read well in motion (the owner gave up
  on it), so `PasadaPixel`, `ladoPixel`, `FILAS_PIXEL` and `medidasPixel`
  were removed. The comic look is flat, saturated colour plus a thick ink
  outline drawn by `PasadaTinta` (one extra full-screen pass that finds
  edges in the depth buffer; 2 px wide from a 1.5× pixel ratio, 1 px below), with its own
  palettes: Ocaso is the sunset, Óxido the rust, Cocheras a smoggy morning
  and Los Muelles a sunny sea noon. The HUD is skinned by
  `.pantalla[data-estilo="comic"]` in Bangers (a hard offset shadow, a
  tilted red multiplier, the loudspeaker as a speech bubble). Its score and
  coins are `7.4 × --u`, 12 % over the base because Bangers is narrow: an
  `em` there is relative to the 15 px parent and left them at half the size
  of the other styles. The option
  «Siempre cómic» locks it (`PALETA_FIJA.comic = 'ocaso'`), and a saved
  `estilo: 'pixel'` is migrated to `'comic'` when the options load.
  The short `.aviso` is centred with `left/right + margin:auto` (with
  `left:50%` it only got half the width and became a tall bubble on a
  phone), and in portrait it sits at `top: 21cqh`, over the sky: at the
  bottom it covered the energy bar and the «Salto doble» pill.
- **Anti-cheat: every run carries a proof** (`prueba.js`, UMD
  `MetroRushPrueba`, shared by the game and `solo/verifica/metrorush.js`;
  `docs/antitrampas/metrorush.md`). It is not a frame-by-frame replay: it
  holds the track seed, the base multiplier and 2× level at the start, the
  requests the game made to the generator (tunnel, ticket, jetpack coin
  ribbon) with the exact `dSig` they were made at, the events that change
  the score (star and 2× pickups with the object's id, 2× end, +5, crash,
  continue) and a distance/clock sample every 2 s. `rehace` regenerates the
  track, checks each pickup exists where it was taken, the metres against
  the speed integral (`metrosEntre`), game time against real time, and
  recomputes the exact score (10 × multiplier × metres, segment by
  segment). That needed **the track to depend only on the seed**: oncoming
  trains used the speed of the frame that generated their block, which
  moved the free lanes and everything after; now `velocidadEn(d)` derives
  it from distance. A run touched with the gameplay hooks of
  `__metrorush` (`puntos`, `pulsa`, `poder`, `inmortal`, `logica`,
  `avanza`) or with synthetic key events is played but not sent, and the
  game self-checks with `rehace` before sending, so a bug of its own never
  reaches the club as a «trampa» (which would trigger the castigo). A crash
  ends the frame (no pickups or power timers after it in that frame), and a
  run closed from the pause gets its crash event, for the same reason.
- **Categories**: `club-metrorush-carrera` (points of the run, sent at the end
  of every run, capped at 1e9) and `club-metrorush-distancia` (metres, only
  when it improves). Progress (coins, upgrades, outfits, tickets, mission
  level, records) is one blob in `users/<uid>/club/metrorush` merged with
  `mezclaProgreso`. **That node is `{d, at}` and the reply is that object**,
  not the string: the game used to `JSON.parse` the whole object, which
  always threw and was swallowed, so the cloud copy was never read and a
  second browser started from zero (then overwrote the cloud). Now
  `progresoDeNube` reads `d`, nothing is uploaded until the cloud has been
  read (`nubeLeida`, a save before that waits in `subirLuego`), and an
  empty reply is asked once more before trusting it. `mezclaProgreso` also
  spots a copy that **started from scratch** (the older one has every
  lifetime `totales` ≥ and one >): its newer timestamp no longer wins the
  coins, skateboards and boosters, the max of each does, which recovers a
  balance an earlier overwrite had wiped from the cloud. Logros, coins, the `tmetrorush` champion frame, the
  Discord podium and the manual are wired like FANAL's; the `soloRanks` and
  `clubJugadas` regexes were widened, so the rules must be re-published.
- `window.__metrorush` (`estado()`, `puntos(n)`, `inmortal()`, `poder(k)`,
  `avanza(seg)`, `calidad(n)`, `logica(n)`…) drives a run from a script;
  `avanza` steps the game without drawing, which is how every station was
  visited in Chromium (any hook that changes the run makes it a test run
  that is not sent; `estado`, `prueba`, `calidad` and `desglose` only read),
  and `estado().info` reports draw calls, triangles,
  geometries and textures. Those counts are for the **whole frame**:
  `renderer.info.autoReset` is off and `dibuja()` resets it once, because
  with post-processing every pass reset it and the reading was always 1.
  `modo(id)` picks the mode like a tap on its card and `objetos(m)` lists
  what is ahead (both read-only: neither makes the run a test run).

## More detail: `CLAUDE-DETALLE.md` (not auto-loaded)

These parts were moved to `CLAUDE-DETALLE.md` next to this file to keep the context small. Never Read it whole: `grep -n` a word from the list, then Read just that part with `offset`/`limit`. New delivery notes and long explanations go there; this file keeps only what every edit needs.

- Speed is also felt, never faked
- The catenary is high on purpose
- The jump is Subway Surfers'
- The distance decides the scenery
- The numbers are tuned for the «million points»
- Progress is Subway Surfers' own loop
- Power-ups
- The pogo stick only comes out of the mystery box
- The chase is loud and visible, and none of it is game state
- The female runners
- The male runners are not palette swaps either
- Lore and secrets
- The story is also told while running, without stopping anything
- The three new stations are their own scenery
- What you play against must read before the scenery
- Music is a playlist per station
- The menus are dressed like Subway Surfers' home screen
- The first two runs teach the moves
- Mobile
- Modes are data
- The station banner can be turned off
- Fullscreen
