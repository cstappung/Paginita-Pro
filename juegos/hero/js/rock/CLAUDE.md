# Batalla de Rock — notes for Claude

The owner's «BATALLA DE ROCK» (Three.js) as the background of PRO HERO. Open
to every signed-in account (`ROCK_SOLO_ADMIN` false in
`colabtex/src/juegos/rock-datos.js`; closing it = flag true + `admins` back in
the `rock/c` and `rockLook` rules). `rockSitio.admin` means «enabled for this
account». See also `juegos/hero/CLAUDE.md`,
`docs/claude/juegos/perfiles-y-economia.md`, `docs/claude/juegos/mercado.md`.

## Files

- `catalogo.js` — **pure, no imports**: `ED_CAT` (3rd element of an option =
  legendary with factory colours), `PAL`, factory rockers, `sanitizeLook`,
  `limpiaLook`, `POOL`, `abreCaja`, `iniciales`, `lookPosible`. Shared by the
  scene, the page bundle and `tests/rock.test.cjs`.
- `escena.js` — the scene as a module, singleton; API is `rock` at the end.
  Editor DOM/CSS injected at load (`CAPA`, `ROCK_CSS`).
- `escenario.js` (`creaEscenario`: the «PATIO BASH» festival stage, LED wall,
  lamps, sky, fair) and `publico.js` (`creaPublico`: the crowd). `escena.js`
  builds both and passes what they need; they import only three.
- `cuerpo.js` (`fundeCuerpo` blends hips and legs, `coseHombros` sews the arms),
  `mano.js` (`creaMano`: palm and five fingers as one skin, and the nails),
  `tela.js` (the fabric shader) and `objetos.js` (shoes, buckles, guitar
  hardware). **Every module `escena.js` imports goes in the import maps of
  `index.html` and `rock-visor.html`** (a test checks it).
- `baterista.js` — **pure**: the drum kit's table and how it is played.
- `movimientos.js` — **pure**: every move of the guitarists (`MOVIMIENTOS`,
  37) and the singer's gestures. See Animation.
- `canto.js` — **pure**: the singing mouth. See «The mouth sings».
- `../sitio/rock.js` (frame glue), `../ui/rockero.js` («Tu rockero»).
- Three.js **0.160.0** vendored in `juegos/hero/vendor/three-0.160.0/`,
  imported by relative path (workers have no import map); the addons were
  edited `from 'three'` → `from '../../three.module.min.js'`.
- **In a song the scene runs in a worker** (`trabajador.js` →
  `rock-trabajador.js` via `npm run build:rock`) on an `OffscreenCanvas`;
  falls back to the page. The editor always runs in the page. In the worker
  (`EN_TRABAJADOR`): no DOM, size/dpr arrive in `TAM`, the loop is a timer
  (worker rAF stalls in headless Chromium).
  **After editing any scene module, run `npm run build:rock`.**
- `canvas.rock-lienzo` is styled in `css/style.css`, not the scene's CSS.

## Money (all derived)

- A box: `rock/c/<uid>/<k>` = `{at, p: 500, b}`. Content =
  `cajaRock(uid, k, at, b)` (SHA-256 → xoshiro): 1/10 legendary, a uniform
  `POOL` row of that body and class, then colours (`INV_RAND`; legendaries
  only since `CORTE_CAJAS_3`).
- **`POOL` is append-only and versioned by purchase time** (`poolDe(at)`:
  `POOL_1` = 109 rows before `CORTE_CAJAS_2`, `POOL_2` = 169 before
  `CORTE_CAJAS_4`). Adding rows needs a new cut-off set after the deploy.
  Never reorder: it would change boxes already opened.
- **Synyster** guitar: outline `SYN_C` traced from the owner's photo; stripes
  are a `ShapeGeometry` with an `alphaMap` (`RAYAS_Y`) in `guard`; `metalMat`,
  below bloom (common, not legendary).
- A legendary's glow follows its variant: `legMat(kind, base, glow)` through
  `vivo(x, def)` (factory glow only if the colour is too dark).
- Face and hair pieces are in the boxes too (`INV_CATS` with `cara: true` and
  a `ruta`, `cols: []`). «nada» options (`esNada`) are free. Use
  `rutaInv(k)` / `catDeRuta(path)` / `invVarL(L, k)`, never `L[k].type`.
- `economia()` event `rc`: pays `cajaRock`; an exact repeat of a starter or an
  owned piece refunds `REEMBOLSO`; otherwise copy `rk:<uid>~<k>` in `e.rocas`.
  Starters (`iniciales`) belong to everyone and cannot be sold.
- Market: `rk:` copies list like `ob:`/`ma:`; a listed piece cannot be worn.

## The rocker

- Saved in `rockLook/<uid>` (JSON string ≤ 4000). Re-checked where seen
  (`lookVisible` = `limpiaLook` + `lookPosible`).
- The page (`crearRockHero` in `hero.js`) sends the frame `rock` =
  `{admin, inv, look, looks}` and answers `rock-pide` (`caja`, `guarda`,
  `vende`, `mercado`), re-checking against the full economy.

## In a song (`session.js`: `_preparaRock`, `_pulsoRock`, `_rockEvento`)

- `settings.fondoRock` (default on, never on phones).
- The choreography (63 bars, 140 BPM) follows the real chart:
  `pulso({beats})` → scene time (`vivoMt`, bars 5–59 loop); going back resets
  the riff pointers (`battle.rewound`).
- The song waits for the stage (`estrena()`, cap 20 s). **A new effect must be
  added to its `ocultos` list or it hitches the first time**: hidden things are
  compiled *and drawn* once. Compile only through `compila()`, with the
  composer's target set: three keys a program by its output, so compiling for
  the screen made every shader twice (175 programs instead of 97, the used ones
  one by one). While `ESTRENO.n` the loop draws nothing.
- The stage is prepared while the player picks the song (`adelantaFondo` →
  `rock.prepara`, called by `adelantaRock` in `main.js`; worker only) and, if
  not, in parallel with the download (`session.load`). `preparado` carries `n`:
  an old round must not start the new song.
- The singer (`elCantante()`) and the rival (`PR()`) are built only when they
  come on stage: never touch them in a solo song (`singer` may be null).
- Star Power from the real meter: `rock.carga(q)`, `rock.poder(q, on)`.
- Rests (`ritmo.js` `descansos`): `pulso({toca})` takes the strumming hand
  off. A chart solo forces the 'solo' section.
- The guitarist strums with the real notes: `pulso({golpes})` `{l, a, d}`;
  without them (editor, demo) the old riff loop plays.
- The crowd (`publico.js`, instanced) reacts to `humor` (recent accuracy).
- Solo: rocker centre stage, `hype('racha'|'falla'|'solo')`. Battle: you
  left, rival right; momentum = score difference. Rooms of 3–8: the rest are
  built light (`LIVIANO`: no outlines, no shadows).
- Quality (`NIVELES`, `CAL`, `regula`): the governor reads the game's frame
  interval (`dtJuego`) and drops levels; at the last one it may ask PRO HERO
  to turn the background off (`alDemasiado`). A level that failed is retried
  later each time and never after three (`CAL.fallas`): going up and down every
  14 s was a hitch each time.
- `FUEGO`: the stage heats up with `fuegoDe(engine)` (levels at 0.3 / 0.55 /
  0.78 / 0.94: phones, lasers, strobe/pyro, fireworks).
- Lights follow the song (`MUS`, `analizaMusica`); each pulse sends the song
  second as `seg`, **never `t`** (worker messages use `t` for their type).
- Framing: single player puts the rocker in the left third (`SOLO_CORRE`).
  Titles go where the highway is not (`zonaTitulo`: right side solo, the gap
  between highways in a battle of two), split and shrunk by `cabe`. Each text is
  drawn once into its own texture (`letrero`) and moved as a quad (`comic`):
  redrawing and uploading a full canvas every frame was the hitch of the texts.

## Thumbnails (`MINI`, `miniHaz`, `FOTOGRAFO`)

- Every box piece has a picture (default rocker wearing it, framed with
  `ED_FOCUS` + `MINI_ZOOM`), shot **in a worker** (photographer mode of
  `rock-trabajador.js`); fallback `miniProcesa`, one every 3 frames.
- Cached in localStorage under `claveMini(v)` (`rock-mini-10:<id>`): **bump the
  number when the rocker's look changes**.
- Outside the game: `colabtex/src/juegos/rock-fotos.js`, fallback
  `rock-visor.html`.

## Body, shading and clothes

- **Shoulders**: the torso profile (`K` rows in `buildBodySrc`) keeps its
  width up to the shoulder and slopes to the neck like a trapezius, ending at
  y ≈ 0.61. Raising those rows or `shY` on the male brings back the "coat
  hanger". The female shoulders are deliberately high (owner's call): rows reach
  ≈ 0.625, `shY` +0.066, with a long thin neck rising from them. Arm radius and
  `shY` are tuned together so the top line is monotonic where torso meets arm
  (`herramientas/mide.cjs` prints it): a thicker arm or lower `shY` shows a knob.
  `torsoW`'s neck weight starts at 0.575 to match and falls off with `|x|`.
- **Arm and torso are sewn, not overlapped** (`coseHombros`): one closed mesh,
  cut and stitched with the arm away from the body (`COSE`). As two meshes that
  only met at rest, raising or crossing the arm opened black holes. Traps:
  shoulder weights are a function of **position** (`pesosHombro`), equal on
  both sides of the seam; never give `torsoW` or the arm a weight of its own
  there. `HuesoMedio` (bones `B_MED`, after the fingers) turns half as much as
  the arm by itself: animations do not touch it, and rigid shoulder pieces
  (the `cromo` pads) hang from it. Changing the arm radius means changing
  `radBrazo`, which the mesh and the distance field share.
- `meta.cose` (1 at the shoulder seam → 0) pulls the outline inside (`olw`),
  turns off cloth folds (`tela.js`, `vPc`) and stops `caeTela`: any new
  effect that moves clothes or draws on them must fade with it.
- A body takes ~0.5 s to build, so `cuerpoDe` keeps the last 6; the copy is
  shared, never edit it.
- Clavicles and sternal notch are bumps in `feat()`; their height `yc` must
  move with the shoulder rows.
- The head is scaled (`head.scale` 0.9, before `root.scale`; hair collision
  radii follow it); `BASE_BUILD.neck` shortens the neck (0.86 with the old
  neck read as a pinhead on a pole). `BASE_BUILD` is narrow; Rex and Kid carry their
  own build.
- Female torso rows are twice as dense above y 0.48 (and 80 columns): clip
  edges of tank/crop straps came out as staircases on the sparse neck rows.
  The female arm joint sits inside the torso (`shX` 0.86, small
  cap `cH`) so the shoulder silhouette is the torso's, not a ball on the arm.
  The female chest is **lit as a smooth torso** (`vPla` in
  `bustShade`): with two-tone shading a side lamp or Star Power left a round
  blotch on each side. Every skirt has shorts under it (`CALZA`) because
  cameras go low.
  The crop's straps run over the middle of the trapezius (|x| 0.088–0.106):
  hugging the neck they made it a straight column between two bands. Female
  neck: `neck` −0.005, half-width 0.034. The choker tilts down slightly in front
  (`yA`); its charm takes the z of its own height (the neck flares below it).
  The guitar strap (`armaCorrea`) is a skinned band that hugs the body and
  goes over the baby collar (`conCuello`).
- **Hip welds** (`fundeCuerpo`): near a joint every vertex moves to the smooth
  union of both tubes and takes that union's normal; skin weights are blended
  too. It returns `radioCadera(y, a)`, the real hip surface: belts, chains and
  skirts rest on it (`banda(...)`), never on a fixed radius.
- The bust is one curve per side in `feat()`-space, long above and short
  below, a touch outward; no round ball and no hard crease (owner's request).
- **Fabric** (`tela.js`): folds, stitches, pockets and zips are drawn in the
  shader on rest position (`vPr`), so they cost no triangles. One program,
  the garment in `uTela.x` (`TELA`); folds must be continuous functions of the
  angle (`sin`/`cos` of `a`, never `a` alone) or a line shows at the back.
  A top with `cae` is tucked in under belts and skirts.
- **Metal and lacquer**: `pulido(color)` (buckles, guitar metal, chains) and
  `laca(color)` (guitar bodies). Not `metalMat`, which is for Synyster.
- Long trousers (`larga`) hide the boot shaft: its laces, elastic and tab are
  skipped or they poke through.
- **Millimetre details go in the layer `FINO`** (`mesh(..., { fino: true })`,
  third argument of `Batch.build`): levels 2 and 3 do not draw it. They cast no
  shadow. A new camera that must show them needs `layers.enable(FINO)`.
- Things placed on the shoulder ask `topY(x)` (strap, studs).
- Skin uses `GRAD_SOFT` (smooth ramp); clothes `GRAD_ROPA`; thin brown
  outline (`CONTORNO`).
- Rim light (`rimShader`): `toon()` adds it only while a `Rocker` is being
  built; not on skin. `clipMat` and `bustMat` chain the base material's
  `onBeforeCompile`.
- **Hair is laminae, not loose locks**: `lamina` (a curved sheet with carved
  strands), `melena`, `flequillo`, `marco`, `cola`, `corto`. Every root is
  placed with `sobre(d, o)` on the **real skull** (`buildHeadSrc().craneo`):
  change the head and the hair follows; a fixed ellipsoid let the skull poke
  through. The hair group barely rotates (×0.07) for the same reason.
- Long hair hangs from bone chains (`cadena`, `simHair`): each link follows
  the head less and gravity more, and `fueraTorso` keeps it out of the torso
  and neck (`lado` −1 = out the back, 1 = out the chest). Bone rotation is
  measured from `c.J`, not from `W`, or bent hair stands out like a board.
- The bust crease shade skips the arm (rest pose falls inside the ellipse).
- Stubble is soft blobs along the jaw (a filled polygon read as a mask or as
  dirt); keep them inside `FACE_UV.X`.
- Jacket and tee stop below the neck base (y ≈ 0.6): clipped on the neck
  rows the edge is a staircase.
- **Clipped clothes need near-linear clip functions** (`clp` is interpolated
  per triangle; steep `smooth()` curves come out as a staircase). Tank and
  crop straps are `min(max(a, b), …)` of linear pieces.
- The leather jacket's lapels are a body shell (third piece of
  `TOPS.leather`), not rigid boxes.
- The stubble shadow fades before `FACE_UV.X` (past it the texture's last
  column repeats as streaks).
- Legendary shaders live in `LEG_GLSL`; the aura is dim (×1.2) so bloom does
  not white out hair and face.

- Shadows are tinted, not grey (`TONOS`: skin reddish, clothes violet, hair
  neutral). `LUSTRE_GLSL` (cloth sheen) lifts near-black colours by
  **scaling** them: a `max()` with a fixed colour turned brown hair blue.
- Coloured rim (`BORDE`): the two show colours cut the rocker out from the
  stage. Keep its threshold high (0.62): lower, a thigh raised toward the camera
  turned pink from side to side. Low in thumbnails, where the piece's colour is what matters.

## The stage (`escenario.js`)

- The LED wall is painted **once per frame** into a 320×120 target
  (`ESC.pinta(renderer)`, before `composer.render`); wall, floor reflection,
  stage front, drum riser and side screens read that texture. Six visuals
  (`VISUALES`, changed by section in `compas`) plus lightning on Star Power.
- Lamps are not lights: beams and flares are meshes. Real lights stay at the
  old count (hemi, key, two spots, fx, crowd); one more costs every material.
- Haze is one instanced mesh that fades near the camera (loose sprites cut
  the picture in straight lines).
- Textures with text wait for Bangers (the `<link>` first, then
  `fonts.load`), or they stay in Impact for good.
- The crowd leaves gaps where low cameras stand; the far crowd is one
  instanced silhouette mesh. Moving a camera there means checking the gaps.
- The band: singer Max (battle), drummer Nova, bassist Bruno (`traeBajista`,
  only solo and level ≤ 1, so weak computers do not pay for him).
- A canvas texture that changes size must be `dispose()`d, or the new drawing
  lands on a piece of the old one.
- `grade` ends with a small FXAA (`uPx`), off at level 3.

## Animation (`animGuitar`, `applyPose`)

- `inercia(dt)`: head, torso and guitar follow their pose with springs
  (`RESORTE`), clamped so the head never folds back. New pose channels that
  should feel heavy go in that table.

- Standing height is `PARADO` (hipDrop −0.072); at 0 it was a squat.
- Groove has three styles (`st.gr`), all from `K.beat`. Body tempo is capped
  by `RITMO` (`K.gb` = beat / `RITMO.d`); `addMove` stretches spins and jumps.
- The body shows what is played (`rasg`, `acento`, `sus`, `dens`).
- Feet are planted in world space (`L.w`, `L.paso`); hips never rise above
  what the legs reach (`LEG_MAX`).
- Fingers blend toward poses (`setHand`). The raised fist uses `poleAlto`
  (the strumming pole made a chicken wing). The singer's mic hand targets the
  wrist (`S.micGrip`) and is oriented with `handFrame`.
  The fretting hand's wrist sits below and behind the neck (`FRET_W`), palm up
  (`HAND_G[0]`), pose `traste` (fingers arch onto the board, thumb behind the
  neck); a third value in a `HAND_POSES` entry is the last phalanx (thumb:
  its turn toward the palm; above ~0.95 its web tears from the palm).
- **Hands** (`mano.js`): the palm is the end of the arm tube, each finger is
  its own tube, and both are projected onto the same smooth union. Bone
  weights come from **one function of position** (`pesos`) for palm and
  fingers alike, or the seams open when the fist closes. Near a seam the
  outline hides (`costura` → negative `olw`), or it draws a ring round every
  finger. All ten nails are one skinned mesh. Moving the palm or the thumb
  means checking the plectrum, the drumsticks and the mic, which hang from
  the hand at fixed points.
- **Face**: `mouth`, `brow`, `lid`, `sneer` plus `alegre` (−1 sad, 1 smile),
  `redonda` («oh») and `guino` (wink), eased with `CARA_V`. What each move
  feels is in `CARAS` (`movimientos.js`), not inside its function.
- **Moves** (`movimientos.js`): each one is `{ent, sal, f(p, c)}` and only adds
  to the pose channels of `POSE0`; it never touches bones. A new move also needs
  its length in `DUR_MOV` and a place in the director (`battle.onBar`, or
  `hype` for streaks); the test checks names, channels and that it returns to
  rest. The director does not repeat any of the last three.
  - A free hand is asked for with `ovS`/`ovF` (S = plectrum, F = fretting) plus
    `manoS`/`manoF` in torso space (shoulders at y 0.5, x > 0 = the rocker's
    left) and, if needed, the elbow direction `codoS`/`codoF`
    and `oriS`/`oriF` = [fingers, palm]. Without it the palm follows the forearm
    and a clap or a wave shows its edge. In a full arm turn (`molinete`) the
    elbow points out, perpendicular to the circle, or it flips halfway.
  - Raising the neck goes through `mastil(p, k)`: rotating the guitar alone puts
    the neck across the face.
  - `rod` = knees that really touch the floor, `sienta` = sits on the heels,
    `pegado` = feet follow the body (spins), `pitL/R` = toe up or down.
  - A kick must open to the side: straight at the camera it cannot be read.
- **Nothing may teleport.** Interrupt with `cortaMoves(mt)` (fades), never
  `clearMoves()` during a song; when the scene song loops, `correMoves(d)`
  shifts what is running (a victory used to vanish there). Hands have a top
  speed (`va`) and the elbow a top turn (`giraCodo`),
  because the IK flips sides when the hand crosses the shoulder–pole line.
- **Drummer** (`baterista.js`, pure; `animDrummer`): the **stick tip** leads. `toque(k, hand)`
  gives where it lands and `baqueta()` derives wrist and hand from it; never aim the
  wrist or let the stick follow the forearm (it went through the toms). The kit
  meshes read the same table (`TAMBORES`, `PLATOS`): move a drum there only.
  Open-handed (`reparteManos`): left = hi-hat, right = ride, snare in the middle, so
  arms never cross; fills alternate hands with tom1 left, tom2 and floor right.
  `altura` falls accelerating (easing into the drum read as a caress). No speed
  cap on the hands: a jump of the scene song fades out (`G.dw`). Above ~165 BPM
  she plays half time (`RITMO.d`).

## The mouth sings (`canto.js`, `oyeCanto`, `Rocker.canta`)

- `song.letra` (chart lyrics, `leeLetra` in `songParser.js`) gives time and
  vowel; a `vocals*` stem, how wide. `armaCanto` → 60 fps bytes, sent once with
  `rock.canto(d)` **after** `enVivo`, which clears it. Neither → null: the
  singer mimes as before, your rocker does not sing.
- Finding the voice inside a full mix was tried (stereo centre, small network):
  it sang the guitar solos. Do not bring it back without real test songs.
- Who sings: the singer in a battle of two, else your rocker (`CANTO.quien`).
- `canta(dt)` runs after the moves and wins over their face. It reads
  `ADELANTO` ahead (the face lags); lips closed between two scene frames count.

## Traps

- In the editor the rocker is still (`st.quieto`), and the crowd is hidden.
- The editor needs `battle.start()` to have run once (`rock.editor` does it).
- Headless Chromium uses SwiftShader: screenshots need 10–20 s.
- Material caches (`toon`, `legMat`) key textures by uuid **before**
  `JSON.stringify`.
