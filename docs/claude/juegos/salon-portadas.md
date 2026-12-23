# Juegos — covers and Novedades scenes (3D models drawn as 2D cartoon)

Every cover in the lobby (cards, «Tus juegos», the ficha, the guest welcome,
`Inicio.dc.html`) and every slide of the Novedades banner is a **3D scene
that copies how that game looks inside and plays a few seconds of it, inked
so that it looks like 2D animation** (owner's request, Dec 2026), rendered
once on a developer's machine: a photo (webp) plus a short loop (webm + mp4)
that **plays only while it is pointed at**. The site never loads three.js
for them.

| What | Where |
|---|---|
| The scenes, one function per game | `colabtex/portadas3d/escenas-{arcade,puzle,accion,mesa,mundos}.js` (mesa: board and card games; mundos: characters, Pokémon and the sites) |
| Props that repeat (eyes, cards, trees, trophy…) | `portadas3d/utileria.js` |
| The studio: shapes, light, camera | `portadas3d/taller.js` |
| The cartoon look: two-tone colour (`materialCel`) and ink outline (`entinta`) | `portadas3d/tinta.js` |
| Which scenes also come out wide | `BANNER` in `portadas3d/escenas.js` |
| The results | `juegos/portadas/3d/<id>.webp` (640×480), `<id>-banner.webp` (1440×504), and `.webm`/`.mp4` of each (480×360, 960×336, 12 fps) |
| Hash, background, veil and video hash (`m`) of each | `src/juegos/portadas-3d-datos.js` (generated) |
| The `<img>` | `fotoPortada`, `fotoBanner` in `src/juegos/portadas-3d.js` |
| When a video plays | `src/juegos/portadas-video.js` |

**To make or change one**: edit its scene, then from `colabtex/`:

```
npm run portadas -- <id> --tira --salida=/tmp/x   # 6 small frames across the loop, 3 s: look at them
npm run portadas -- <id>                          # final, ~30 s each; also rewrites the data file
npm run build
```

- `npm run build` does **not** render: commit the webp, webm, mp4 and the data file.
  `salon.test.cjs` fails if a visible game has no photo, a slide has no wide
  scene, or a hash does not match its file (`-- --datos` rewrites them).
- **Composition**: the subject is about 6 wide × 4 high, standing on y = 0,
  and must read at 160 px. The card covers the top-left corner (stamps) and
  the bottom-right one (▶). No game name in the picture: the card says it.
- The camera is `k.cam` (`p` position, `a` target, `fov`); one bright,
  saturated background per game, different from its neighbours'.
- `k.p(object, …)` **overwrites** position, rotation and scale: wrap what
  already has its own in `k.g(…)` first.
- On the wide photo the subject moves right (`x` in `BANNER`, a fraction of
  the width) because the text goes on the left, over the **veil**: the
  photo's own left colour, darkened until white reads on it (`--velo`).
- FILO's banner is a **photo of a real run**, still, by the owner's request:
  `portadas3d/foto-filo.cjs` takes it. It is not in `BANNER`, so
  `npm run portadas -- filo` only redoes the card.
- **Look at the real game first**, not at its old cover: same board, same
  colours, same pieces (owner's request, Dec 2026).
- **The loop**: `k.anima = t => {}` poses everything for `t` 0…1 from scratch
  (no state between frames) and `t = 1` must equal `t = 0`. `k.dur` is its
  length, `k.quieta` the `t` of the photo — the best moment, and where the
  video starts, so the change is not seen. `T` in `taller.js` has the curves
  (`rampa`, `arco`, `resorte`, `cae`, `onda`…). For an endless run the world
  repeats every P units and moves exactly P. `k.neon` adds glow.
- **The cartoon look**: flat colour with one hard shadow, no gradients. The
  outline goes where the figure, its facing or its depth changes; its width
  follows the size of the figure, so small parts get none. What glows
  (`e` ≥ .8) and what is see-through has no outline. Two meshes that form one
  figure share `userData.figura`, or a line shows between them (Pac-Man's
  jaws). Small dark letters go without ink or shadow: they became blots.
  A `k.halo` that the floor cuts takes `atras` (last argument).
- **12 fps on purpose**: drawings held for two frames read as hand
  animation; at 24 it looks like 3D again.
- **One video at a time, only while pointed at** (owner's request, Dec 2026:
  with every cover moving the page was tiring): mouse over, keyboard focus or
  a finger resting on it. `portadas-video.js` listens on the document, waits
  a moment (`esperaVideo`), fades the video in and removes it on leaving.
  Photos only with reduced motion, data saver, hidden tab or a paused banner.
  Do not go back to playing whatever is on screen, and do not scale the photo
  on hover: the change to the video would jump. A new place that paints
  `fotoPortada` needs nothing if it sits in a button, a link or one of `ZONA`; its
  container must be `position:relative`. Do not bring animated SVG back:
  it cost most of the lobby's main thread.
- bt3 and mkw are hidden games: they have no photo on purpose (`arteSala` in
  `juegos-main.js` draws them in CSS). A new game with no photo shows its
  name and icon on its colour until it has one.
- The typeface of the 3D letters is Lilita One (OFL), `lilita-one.json`.
