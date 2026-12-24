# Juegos — covers and Novedades scenes (the real game, recorded)

Every cover in the lobby (cards, «Tus juegos», the ficha, the guest welcome,
`Inicio.dc.html`) and every slide of the Novedades banner is **the real game,
played by a robot and recorded for a few seconds**: a photo (webp) plus a
short loop (mp4) that **plays only while it is pointed at**. A 2D game looks
2D; only the 3D games look 3D. Owner's request, Dec 2026: people disliked the
earlier covers, where 2D games were drawn as 3D models, and their low
quality. Do not go back to models or drawings made only for the cover.

| What | Where |
|---|---|
| The recorder | `colabtex/portadas/graba.cjs` |
| One script per game: how to reach a good moment, what the robot does, the crop | `portadas/guiones/*.cjs` |
| Which ones also come out wide, and their crop | `portadas/banners.cjs` |
| The fake clock and the fixed randomness (`__R`) | `portadas/reloj.js` |
| A room game with no network (`window.S`) | `portadas/sala.js` |
| Whole matches played by the robots of `tests/*.cjs` | `portadas/robots.cjs` |
| The results | `juegos/portadas/<id>.webp`/`.mp4` (960×720), `<id>-banner.*` (1920×672), 30 fps |
| Hash, background, veil (`v`) and video hash (`m`) of each | `src/juegos/portadas-datos.js` (generated) |
| The `<img>`, and which game borrows another's cover (`MISMA`, `ANCHA`) | `src/juegos/portadas-foto.js` |
| When a video plays | `src/juegos/portadas-video.js` |

**To make or change one**, from `colabtex/`:

```
npm run portadas -- <id> --mira --salida=/tmp/x   # a sheet of 6 small frames: look at it
npm run portadas -- <id> [--tarjeta|--banner]     # final; also rewrites the data file
npm run build
```

- `npm run build` does **not** record: commit the webp, mp4 and the data file.
  `salon.test.cjs` fails if a visible game has no photo, a slide has no wide
  one, or a hash does not match its file (`-- --datos` rewrites them).
- **When a game changes how it looks, record it again.** 2D ones take 20–60 s;
  3D ones several minutes (no graphics card in the cloud).

## A script

`{ url | sala: 1 | pagina, vista, corte, dur, foto, prepara(s), cuadro(s, t, i) }`

- `url`: a page of the site. `sala: 1`: a room game mounted by `sala.js`:
  `S.crea(juego, n, options)`, `S.mete(uid, move)`, `S.pon(match, howMany)`,
  `S.sigue()`, `S.monta()`. `pagina`: its own HTML (or a function that builds
  it), for games that need a parent page to talk to (PRODROP, Mascotas).
- `vista` is the window in CSS pixels: **smaller makes everything bigger**.
  `corte` is what is shown (`null` = all, `[x, y, w, h]`, `{sel, cubre, margen,
  dx, dy}` or a function), always taken to 4:3. It must read at 160 px wide:
  crop to the action and leave menus out.
- `prepara` brings the game to a good moment and stops the clock
  (`s.para()`); from there only `s.pasa(ms)` moves it, so a slow machine
  records the same as a fast one. `cuadro` runs before each frame.
- `foto` (seconds) is the photo **and where the loop starts**, so the change
  from photo to video is not seen; the end fades into the beginning.
- `asoma: {"file.js": "{a, b}"}` leaves things from inside a closure in
  `window.__g`; `cambia` rewrites a file on the way (never the repo's);
  `css` hides notices; `gifs: 1` drives the Pokémon GIFs frame by frame.
- The strings a person would write (names, answers, memes) are invented and
  kid-friendly. Never record a real account.
- Weight: the quality drops by steps until the card is under 1.3 MB and the
  banner under 2.2 MB.

## The wide ones

- The text goes on the left, over the **veil** (`--velo`): the photo's own
  left colour, darkened until white reads on it. So what matters stays right.
- Board games are not wide: with `prop` the shot keeps that proportion, sits on
  the right and fades on the left into `fondo`. Open-world games fill it.
- `filo` finds its moment (the first clash of swords) by running the engine:
  if the level changes, the banner follows.
- `mareas` is Pro Kingdoms at sea; `mundosvivos`, the Christmas kingdom of PRO
  DEFENDER; `casino`, the real 3D salon.

## Rules for the page

- **One video at a time, only while pointed at** (owner's request, Dec 2026:
  with every cover moving the page was tiring): mouse over, keyboard focus or
  a finger resting on it. `portadas-video.js` listens on the document, waits
  a moment (`esperaVideo`), fades the video in and removes it on leaving.
  Photos only with reduced motion, data saver, hidden tab or a paused banner.
  Do not go back to playing whatever is on screen, and do not scale the photo
  on hover: the change to the video would jump. A new place that paints
  `fotoPortada` needs nothing if it sits in a button, a link or one of `ZONA`; its
  container must be `position:relative`.
- Only H.264: a browser without it keeps the photo. A second format doubled
  the weight of the repo for almost nobody.
- The card covers the top-left corner (stamps) and the bottom-right one (▶).
- bt3 and mkw are hidden games: they have no photo on purpose (`arteSala` in
  `juegos-main.js` draws them in CSS). A new game with no photo shows its
  name and icon on its colour until it has one.
- `portadas3d/` now only makes the Christmas decorations (`npm run navidad3d`).
