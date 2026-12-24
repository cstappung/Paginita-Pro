# Tu año en Paginita (resumen anual)

`colabtex/src/juegos/tu-anio.js` (pure data, `tests/tu-anio.test.cjs`),
`tu-anio-vista.js` (DOM, clock, controls), `tu-anio-sonido.js` (song + synth
effects), `tu-anio-poster.js` (share image), `colabtex/src/anio3d/` (three.js,
bundled apart: `npm run build:anio` → `juegos/anio/anio3d.js`), CSS block «Tu
año en Paginita» in `juegos.html`, music `juegos/audio/tu-anio.mp3`. Route
`#anio`. Never call it «Wrapped»: someone else's brand.

- **The idea (Dec 2026 redesign; keep it): every game played is one little
  cube of its game's colour, and the same cubes build every scene.** They rain
  into a heap, form the total, the favourite's cover as a mosaic, one tower per
  game, a striped planet, a cup filled up to the win rate… The first version
  was eleven slides with one centred layout and glow behind; Pía found it flat.
  A new scene needs its own figure, never text over an effect.
- **The cube sentence must be true.** `cubitos()` decides how many cubes a
  game is (few games → several cubes each; more than fit → several games per
  cube) and the text says exactly that. Figures take exactly `m` cubes; the
  leftovers lie on the floor (tested).
- **Scenes** (each appears only if there is something to say): portada →
  partidas → adivina (3+ games; the pick is `r.apuesta`) → favorito → torres →
  variedad (planet + ring of covers, and the least played one) → victorias →
  rival → marca → logros → monedas → constancia → personalidad → final
  (fireworks + poster). Someone with nothing gets portada + final and only sees
  the portada. Colours and length (bars) of each: `ESCENAS` in the view; its
  figures and camera: `ESCENAS` in `anio3d/indice.js`.
- **«The year» is all-time.** `ranks` and `clubJugadas` only keep totals, no
  dates, and the site was born in 2026. For a 2027 edition, snapshot the totals
  at the end of 2026 and subtract them; `anioDe` already returns the right year.
- **Rival** (`rivalDelAnio`): whoever ends up closest to you in the most tables
  (rooms + current club tables, same order as the rankings, via `ctx.orden`);
  needs two tables in common. Only public ranking data.
- **Music is the clock.** 118 BPM from second 0, bars of four; bars 0–15 are
  the soft intro and everything enters at bar 16 (`GOLPE`). Scenes last whole
  bars and change on a downbeat; the song starts just early enough for bar 16
  to land on the favourite, and jumps back to bar 14 so it lands again on the
  personality. Changing the song means measuring `T` and `GOLPE` again.
- **One clock** (`tEsc`) moves text, cubes and bar, so pause is real. Text rows
  use `data-en`/`data-hasta` in beats. Counters are `aria-hidden` with the final
  number beside them for screen readers.
- **Text never overlaps the figure**: the view measures the gap the text leaves
  (`region()`) and the camera frames the figure there. Wide screens: text left
  (46%), figure right; tall ones: text above and below. `cabe()` shrinks a line
  whose word does not fit. Things that fly behind text (partidas, monedas,
  final) have a veil in the background colour.
- **The swarm is computed on the CPU** (`enjambre.js`, up to 2,800 cubes, 1,700
  on phones) because every scene moves it differently and the pointer pushes
  the cubes. `mide()` lowers resolution, then shadows, on slow machines. The
  heavy poster render waits until 5 s after the personality reveal.
- **Fallbacks**: no WebGL → `.sin3d`, the same story in text over each colour
  (`.jg-an-solo2d` elements appear); `prefers-reduced-motion` → figures in
  place, no flights, nothing animated.
- **The text layer is a `<div>`, not a `<main>`**: the page styles `main` (width,
  and paddings of the Christmas and Halloween modes) and broke the layout.
- **Season**: `DESDE`/`HASTA` (15 Dec → 31 Jan, Chile time). Outside it the
  banner slide (`id: "anio"` in `NOVEDADES`) disappears, but `#anio` still
  opens. The cover and the banner are this screen recorded (`anio` in
  `colabtex/portadas/guiones/varios.cjs`): record them again if it changes.
- **Route like the shops**: `revisaRutaAnio` in `juegos-main.js` runs before
  `revisaRutaTienda`, waits for `sesionResuelta`, then puts the previous hash
  back and opens the layer over whatever view was there.
- **Data**: no new node, no rule change. It reads `datosPerfil` once (first
  complete read; 9 s fallback) so the story does not change while it plays;
  `info` = `infoJuegoAnio` (club keys may lack «club»: `hero` ↔ `heroclub`).
- **Sound**: mute + slider in the header (`jg.anio.volumen`, `jg.anio.mudo`)
  rule song and effects; house music yields through `cederMusica(true)`.
- **Share image** (1080×1920): flat colour blocks plus two cube renders from
  `mundo.retrato()`. A Google photo is cross-origin and would taint the canvas,
  so only an uploaded data-URL photo is drawn; otherwise the initial.
- **Seeing it without Firebase**: harness in
  `/mnt/project-files/tu-anio-3d/arnes/` (fake data, stepped clock, stills and
  video with sound).
- **CSS position**: the block sits **before** «Modo Navidad», because the
  Halloween test reads from its header to the end of the stylesheet.
