# Dibuja Pro — notes for Claude

Called **«Teléfono Garabato» until December 2026**: only the visible name changed. The id stays `garabato` everywhere (rooms, records, logros, frame `tgarabato`, CSS prefix `jg-gb-`), because saved games and profiles hang from it. Never rename it.

Files: screen `colabtex/src/juegos/garabato.js`; drawing editor `garabato-lienzo.js`; stroke codec, rendering, replay and exports `garabato-trazos.js`; GIF encoder `garabato-gif.js` (own, no library); reducer `redGarabato` / `redVivoGarabato` and their helpers at the end of `motor.js`. The codec and GIF files have no imports so the test loads them in Node. Room game, 3–12 players. Own name, art and texts: do not copy any commercial game's look. Shared architecture in `colabtex/src/juegos/CLAUDE.md`; the clock pattern is Memazo's.

## Rules (reducer)

- **Notebooks:** one album per seat; `pasos` = seats (1 when `unaObraGarabato(v)`: obra, retratos). In step `k` seat `i` works album `albumGarabato(i,k,n) = (i-k) mod n`, so every album passes once through every hand. What each step is comes from `tipoPasoGarabato(variante, k)`: `escribe`, `dibuja`, `adivina`, `copia`, `capa`, `cuadro`.
- **15 variants (`variante`, never `modo`)** in `GB_VARIANTES` (`r` ≤ 40 chars feeds the quick options). Same chain, different sheet: ciegas, linea (one stroke), tres (`coloresGarabato`: three random colours), espejo. Different chain: frase, alreves, memoria, capas, animacion, cuento, relampago. One gallery: obra, retratos (`al.modelo` = the next seat). And `vivo`.
- **Moves:** `arranca`, `paso {k, x|d}` (last one wins until the close), `salta {a}` (more than half → the notebook shows entirely, `est.visto` moves), `corazon {a, w, i}` (`i=-1` passes; `w` only matters in galleries), `reac {a,e}` (ignored by the reducer) and `cierra {e, k|a}`. All carry `at` (rules pin it to server time). **The vote move is `corazon`, never `voto`:** `votacion()` rewrites every `t:"voto"` as a vote-out.
- **En vivo** has its own reducer. Stages `elige` → `vivo` → `muestra`, one turn per `k`, `vueltas` (1–3) turns each. Moves: `elige {k,o}`, `tz {k,q,d,s}` (batch: drop the last `q` strokes, append `d`; `s` = the first one continues the last), `prueba {k,x}`. Points: 40–100 by speed, +15/+8 first/second, +10 hard word; the drawer gets the table's average. `corazones` aliases `puntos` so the shared screens work; `motivo` is `"puntos"`. Guessing right publishes no text. The word can be derived by anyone with a console: accepted, same as every open-log game.
- **Judging** (`juzgaGarabato`): accents, case and articles do not matter; 2 = right, 1 = «¡casi!», 0 = no. `GB_PALABRAS` must stay unique across levels (test).
- **Timing lives in the reducer:** `inicio`, `plazo`, `visto`. A `corazon` before `visto` is ignored; the screen's `todoVisto()` / `destapadas()` read the same `guionAlbumGarabato`.
- **Winner:** most ❤ (or points) among active players; tie at the top or zero is `empate`. Logros that need a win accept `motivo` `votos` **or** `puntos`.

## Drawings

- **They travel as text:** per stroke, tool letter + 6 hex + zig-zag varints in a 64-char URL alphabet on an 800×600 logical canvas, ≤ `GB_DIB_MAX` chars («ink»). Adding a tool = a new letter in the codec; **old tabs cannot decode it**, so after a merge that adds letters the owner must press «Exigir esta versión».
- Brushes with grain (crayon, spray) use a noise seeded by the stroke, never `Math.random()`: everyone must see the same drawing.
- `x` (clear all) stays in the list so it can be undone; `visibles()` drops what came before it. The fill floods what is visible but paints only the own layer, and grows 2 px under the line so no white halo shows.
- **The screen never repaints the editor:** it is mounted once per step (`trabajo.clave`) and destroyed when the step changes. Auto-send at 2.5 s and 0.3 s before `plazo`; the step `cierra` waits `HOLGURA_PASO`.
- Live: the drawer sends a batch every `LOTE_MS`; the viewer (`crearVisor`) plays it back over that same time so it looks continuous. Coming back to a live turn restores the strokes (`previos`).
- Exports: `laminaCuaderno` (PNG) and `cuadrosCuaderno` + `crearGif` (animated notebook, shared with `navigator.share` when it exists).

## Screen

- All colours are `--gb-*` variables on `.jg-garabato`; dark mode only changes those values. Drawings are always on white.
- **Sizes look at the table, not the window:** `.jg-garabato` is a container (`@container gb (max-width:700px)` is the narrow layout), because on a computer the chat takes a column.
- The workshop is one grid; `.jg-gb-sitio` and `.jg-gb-editor` are `display:contents`. The sheet width comes from `100dvh` so tools, sheet, colours and «¡Listo!» fit without scrolling. Narrow: brushes and figures open as panels above the toolbar, and the header with the clock is sticky. In the phone room the rules in `juegos/celular.css` win (44 px bar, colours as tall cells, side-by-side drawing and answer with the keyboard open, `html.jg-cel-teclado`). Landscape phone (`max-height:500px`): «¡Listo!» goes to the top row.
- `grid-area` names belong only under `.jg-gb-taller`; the same `.jg-gb-consigna` / `.jg-gb-envio` are used in the writing card, where a loose area name piles everything up.
- The strip under the reveal never shows the entry on stage: it would spoil the drawing being replayed.
- The room option `variante` has `enRapidas: true`: no row of its own, it is chosen through the 15 quick cards. With `oculta` the lobby's `sana` would drop it.

## Tests

`tests/garabato.test.cjs`: whole robot games of every variant, En vivo (points, invalid moves, the drawer leaving), votes, clocks, codec and batches round trip, GIF header, names. To see a screen without Firebase: a page with the `<head>` of juegos.html plus an esbuild bundle that mounts `crearGarabato(ctx)` with a local `jugar` that appends to the log and calls `reducir`.
