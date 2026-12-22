# Juegos — covers and Novedades scenes (3D photos)

Every cover in the lobby (cards, «Tus juegos», the ficha, the guest welcome,
`Inicio.dc.html`) and every slide of the Novedades banner is a **photo of a
clay-like 3D model**, taken once on a developer's machine and published as
webp. The site never loads three.js for them.

| What | Where |
|---|---|
| The scenes, one function per game | `colabtex/portadas3d/escenas-solo.js` (club and sites), `escenas-sala.js` (rooms) |
| Props that repeat (eyes, cards, trees, trophy…) | `portadas3d/utileria.js` |
| The studio: shapes, materials, light, camera | `portadas3d/taller.js` |
| Which scenes also come out wide | `BANNER` in `portadas3d/escenas.js` |
| The photos | `juegos/portadas/3d/<id>.webp` (640×480), `<id>-banner.webp` (1440×504) |
| Hash, background and veil of each photo | `src/juegos/portadas-3d-datos.js` (generated) |
| The `<img>` | `fotoPortada`, `fotoBanner` in `src/juegos/portadas-3d.js` |

**To make or change one**: edit its scene, then from `colabtex/`:

```
npm run portadas -- <id> --borrador --salida=/tmp/x   # 400×300, 5 s: look at it
npm run portadas -- <id>                              # final; also rewrites the data file
npm run build
```

- `npm run build` does **not** render: commit the webp and the data file.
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
- Motion is CSS `transform` on the `<img>` only (hover on a card, slow
  zoom on the visible slide). Do not bring animated SVG back: it cost most
  of the lobby's main thread.
- bt3 and mkw are hidden games: they have no photo on purpose (`arteSala` in
  `juegos-main.js` draws them in CSS). A new game with no photo shows its
  name and icon on its colour until it has one.
- The typeface of the 3D letters is Lilita One (OFL), `lilita-one.json`.
