# Tu año en Paginita (resumen anual)

`colabtex/src/juegos/tu-anio.js` (pure, `tests/tu-anio.test.cjs`), `tu-anio-vista.js`
(the DOM, the music and the share image), CSS block «Tu año en Paginita» in
`juegos.html`, music `juegos/audio/tu-anio.mp3`. Route `#anio`.

- **What it is.** A full-screen story («Wrapped» style, but never call it
  that: it is someone else's brand): portada → partidas → juego del año (top 5)
  → variedad → victorias (room games) → mejor marca (club table) → logros (the
  rarest) → monedas → constancia (daily reward) → personalidad → final with a
  1080×1920 PNG to share/save. A slide only appears if there is something to
  say (`resumenAnio` builds the list); someone with nothing gets portada +
  final, and the portada says so.
- **«The year» is all-time.** `ranks` and `clubJugadas` only keep totals, no
  dates, and the site was born in 2026. For a 2027 edition, snapshot the totals
  at the end of 2026 (e.g. a JSON in the repo or an admin-written node) and
  subtract them; `anioDe` already returns the right year.
- **Season**: `DESDE`/`HASTA` (15 Dec → 31 Jan, Chile time). Outside it the
  banner slide (`id: "anio"` in `NOVEDADES`, filtered in `filtraNovedades`)
  disappears, but `#anio` still opens. The banner scene is `anio` in
  `colabtex/portadas3d/escenas-solo.js` (hard-codes «2026»).
- **Route like the shops**: `revisaRutaAnio` in `juegos-main.js` runs before
  `revisaRutaTienda`, waits for `sesionResuelta` (set in both auth branches),
  then puts the previous hash back with `replaceState` and opens the layer over
  whatever view was there. Guests get a portada with «Iniciar sesión».
- **Data**: no new node, no rule change. It reads `datosPerfil` once (first
  complete read; 9 s fallback) so the story does not change while it plays;
  `est` = `estadisticas`, `mon` = `monedasDe`, `info` = `infoJuegoAnio`
  (JUEGOS or SOLOS; club keys may lack «club»: `hero` ↔ `heroclub`).
- **Music**: ElevenLabs Music (`eleven_music_v2_5`, Dec 2026, flow
  `dQIO6JyYqg7dneYrMn8L`, take A of four, instrumental synth-pop ~118 BPM,
  trimmed to 148 s, 128 kbps). Own `<audio>` with 🔊 + slider in the header
  (`jg.anio.volumen`, `jg.anio.mudo`), so the mute/volume rule holds; house
  music yields through `cederMusica(true)` and comes back on close. It starts
  on «▶ Empezar» (a click), which is also what makes autoplay legal.
- **Controls**: tap right/left thirds (zones under the content; `.jg-an-esc`
  has `pointer-events:none` and only buttons take clicks), hold to pause,
  arrows, Space, Escape, ⏸. The clock stops on the last slide and with the
  tab hidden. `html.jg-anio-abierto` hides chat, ⚑ and rails.
- **Share image**: drawn on its own canvas. A Google photo is cross-origin and
  would taint the canvas (`toBlob` throws), so only an uploaded data-URL photo
  is drawn; otherwise the initial. `navigator.share({files})` when possible,
  otherwise download.
- **Performance**: only transform/opacity on HTML; the background orbs are
  pre-blurred radial gradients. Reduced motion turns every animation off and
  numbers appear final.
- **CSS position**: the block sits **before** «Modo Navidad», because the
  Halloween test reads from its header to the end of the stylesheet.
