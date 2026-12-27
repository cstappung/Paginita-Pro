# PRO TILES — notes for Claude

Solo Club game of Juegos (a Piano Tiles with 13 endless levels: 8 classics,
one per genre, and 5 «Niveles nuevos» with a real backing track), brought in
by the owner as a single `index.html` and split here. Shared club rules (anti-cheat proof, castigo, modo celular) are in
`juegos/club/CLAUDE.md`; logros/coins/ranking/champion-frame wiring in
`docs/claude/juegos/perfiles-y-economia.md`; anti-cheat in
`docs/antitrampas/protiles.md`.

Plain files, no build (`?v=protiles-N`):

- `motor.js` (UMD `ProTilesMotor`, pure): the songs, accompaniment styles,
  the old endless composer (v1/v2 only) and the game itself:
  fixed 4 ms steps (`paso`), `golpe` (hit the next tile), `suelta` (release
  a long tile), `falla` (tap outside), the proof codec and `rehace`.
  Geometry is in rows (the screen is 4 rows tall). **Lanes come from
  mulberry32 seeded with seed + account**; the melody is the same for
  everyone. No `Math.exp`/`Math.random`: `expNeg` is a hand-made exponential
  so the replay is bit-identical across engines (a test greps for it).
- `juego.js`: the screen — the original canvas, piano (Salamander samples
  from `tonejs.github.io`, synth fallback offline) and drums, adapted to
  the box `#app` instead of the window (it lives in an iframe that sizes
  itself). Everything that was `position:fixed` is absolute inside the box.
  What is drawn is `vp` (engine pos + the part of the current step, or the
  fail animation); hits are tested against `E.pos`.
- `escenas.js` (`ProTilesEscenas`): one stage per new level (palette, animated
  background, tile shape, spark colours). Paint only.
- `pistas/`: `<level>.mp3` backing tracks and `<voz>.wav` one-note samples.
- `estilo.css`: the original's CSS with its variables renamed `--pt-*`,
  because `conexion.css` redefines `--ink`, `--paper` and `--line` (and
  their dark twins) on `html.club-integrado`.

**Fourteen tables, one per song plus the mix** (`club-protiles-<id>`,
`club-protiles-mezcla`), points with time as tiebreak. Playing a song
switches the side ranking panel to its table (`Club.category`); the
`#selTabla` select in the aside picks any of them. The result is sent
only when the game ends (a tile escapes or a tap misses) with score ≥ 1;
quitting from the pause menu sends nothing, as in the original.

**Proof versions** (`PRUEBA_V` = 4, `PRUEBA_VERSIONES` = [1, 2, 3, 4]): a tile
escapes when more than half of its length is below the edge (`escapeDe`);
v1 used 0.15 rows. `SONGS_V1` and `SONGS_V2` (the composed songs) are kept
only so stored and pending proofs still replay. **Any change to what decides
a tile (song data, `hold`, the composer, escape, speed) needs a new
version**, with the old data kept for the verifier; `STYLES` and drums are
sound only and can change freely.

**v3 songs are transcriptions** of eight royalty-free Pixabay tracks the
owner chose (chill pop, lo-fi, reggaetón, tropical house, synthwave, disco,
K-pop, EDM), kept under the old ids/names (tables, logros and `discord.js`
hang on them). Nothing is composed any more: each song is fixed `secs`
(`mel` as `Note:len` in eighths, bars of 8, half rows allowed; `ch` one
chord per bar or `A,B`), played as `form` once, then `loop` forever (`x+`
goes up a tone every other loop); the mix plays each song's `mix`. Lo-fi
runs at 60 (half time). K-pop and EDM are written at half time (`medio`):
lengths double and each written bar becomes two, so their tiles are a row
tall at 160/150 BPM; there a tile is long from 4 rows (`hold`). The
transcription came from basic-pitch notes + beat-synced chroma (melody,
rhythm and progression per section), simplified for piano: sixteenth runs
merged, rests absorbed into the previous tile.

**New levels (v4, `NUEVAS`)**: marea (afro house), altiplano (folclor
electrónico), derrape (phonk), pixel (chiptune), vertigo (drum and bass).
v4 adds nothing to the classics' tiles.
- The backing track (ElevenLabs Music, no lead) carries everything but the
  melody, which the player's tiles play with the level's `voz`. A section's
  `pista:'0-3,7'` lists which bars of the mp3 sound, one per written bar.
- `juego.js` plays the track in sixteenth-note grains, so it follows the
  screen when it speeds up without changing pitch; each join is searched ±6 ms
  (`buscaCalce`), except where a drum hit starts. On game over the track brakes
  like a turntable (`frenaDisco`).
- **An mp3 decodes with a different silence in each browser**: every track
  has a one-sample click at 40 ms and bar 0 starts exactly 200 ms after it.
  A track exported without that mark plays out of time.
- If the track fails or takes over 8 s, the `style` accompaniment sounds
  instead (events with `resp`). Bump `VOZ` when a file in `pistas/` changes.
- **Double tiles** (`A5+E5:2`) are two tiles with the same start, played in any
  order; `golpe` needs the lane and `apunta` says which tile it is. Never
  long (len < 3). Two doubles in a row use the four lanes.
- The mix is still the eight classics, so its records stay comparable.
- Melodies were checked against the track's harmony (no sustained semitone
  clashes); do it again if a `mel` or a `pista` list changes.
- The ElevenLabs credit in `.pie` is mandatory (free plan: attribution, no
  commercial use). `cencerro.wav` is synthesised here, not from ElevenLabs.

Traps:
- **The piano credit is mandatory (CC BY 3.0)** and must not be a
  `<footer>`: `conexion.css` hides footers inside Juegos. It is `.pie`.
- Resizing the box (including entering/leaving the phone immersive mode)
  releases a held long tile (`layout` → `soltar`), recorded in the proof.
- A long tile held when the game ends gives no bonus (`falla` / escape
  clear `E.hold`), as in the original.
- Mute: the game's own `#sound-button` (in the scorebar) plus the Club's
  volume slider (`volumen.js`), also visible in the immersive strip.
- Guests play it without saving anything (not a `DESTACADOS_INVITADO`, so a guest score is not kept after login).
- **Phone width**: in `html.club-inm` / `html.pt-pc` the `.layout` column
  must `align-items:stretch`; with the normal layout's `start` the box shrank
  to its content (268 px) and sat against the left edge of every phone.
- **Fullscreen** (⛶ in the scorebar and the pause card): `requestFullscreen`
  on the document (Metro Rush's approach); `html.pt-pc` reuses the immersive
  layout. Hidden where the API is missing (iPhone). No keyboard shortcut:
  F is a lane key.
- **⚙ Ajustes** (`#ajustes`, from the menu or the pause): the four lane keys
  (`teclas`, stored as `KeyboardEvent.code` in `save.teclas`; a key already
  used elsewhere is swapped; Escape/Tab/Meta… are refused) and five palettes
  (`TEMAS` in `juego.js`: clasico, medianoche, menta, atardecer, neon). A
  palette sets the box's `--pt-*` variables inline and the canvas colours
  `C`; `--pt-ficha`/`--pt-sobre` are the tile colour and what goes on it, also
  used by solid buttons, so dark palettes (light tiles) keep their contrast.
  Neither touches the proof: keys only map to lanes, colours are paint.
- Light optimisations, same picture: the lane-glow gradient is built once per
  size and palette (intensity via `globalAlpha`), the nearest piano sample is
  memoised per note, and a finished long tile drops its audio voices (every
  tile stays in `E.tiles`, so they were never freed).

`tests/protiles.test.cjs` covers the engine, the replay and the verifier.

`?repite=1` (`window.__repite` in `juego.js`) replays a proof for the admin's videos (`juegos/club/CLAUDE.md`, «Repeticiones»).
