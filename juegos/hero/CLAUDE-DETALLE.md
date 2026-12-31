# PRO HERO — detail

Detail moved out of `juegos/hero/CLAUDE.md` (which is auto-loaded) so it is only read on demand. Grep for the section you need and Read only that part.

## Battle mode (`js/game/batalla.js`, Guitar Hero III style)

- **1 vs 1 only**: local (Elegir instrumento › «Modo: ⚔️ Batalla» on P1; alone
  → a bot rival with your part and difficulty) or a room whose director picks
  «Modo: Batalla» (move `{t:"modo", m}` in `redHero`, `room.modo`; with ≠ 2
  players in the round it plays normal).
- **No Star Power**: each completed SP phrase gives a power (max 3,
  `PODERES`: amp overload, broken string, crossed keys, double notes,
  blackout, drain, steal; against drums `PODERES_BATERIA`, without double
  notes); the SP button launches the oldest at the rival (`_lanzaBt`; it
  never reaches the engine). A **life bar** replaces the SP cell: hits +,
  misses/overstrums −; 0 = K.O., the song ends `FIN_KO` s later. No K.O. →
  more life wins, then score (`cierra`).
- Effects (`p.batalla` from `bt.pintura` → `highway.js`): `amp` shakes,
  rotates and stretches the whole highway and strobes the gems; `apagon` lets
  you see the notes appear on the far part of the highway (to guess where
  they land) and covers from `APAGON_DESDE` down past the strike bar with
  opaque black (only hit flames show; covering it all was too much); `roto` overlay; each active attack's icon has a
  ring that empties (`quedan`).
- **Input effects** happen before the `Grabadora`: in battle the guitar's
  sounding frets are `_trastesBt` = what you press (`p.fis`) through
  `cruzado` (crossed keys swap two lanes, `a·8+b` in the attack's `l`; the
  highway rings each with the other's colour, draws ⇄ and swaps the key
  labels) minus the broken string; it is re-applied every tick so held frets
  follow a swap starting or ending.
- **Double notes** are the only attack that changes the chart: `dobla(notes,
  t0, t1)` turns every single guitar note in the window (from
  `DOBLES_ANTES` after the hit) into a chord with the next fret, sustains
  too, once (`nt.dbl`). So in battle `_makePlayer` gives **each player its
  own copy of the notes** (same part and difficulty used to share the array:
  the bot's notes doubled with yours). Online the window travels in the
  state (`dn`) and the rival doubles your highway on their screen with it.
- The bot is hit through `Bot.torpe` / `sinTraste` / `sinSP`.
- **Battles are never saved** (no `prueba`, no `resultado`): no stars,
  records or coins. The results screen says who won and how.
- **Online**: each client simulates only its own player; its state packet
  carries `bt` = `vista()` (life, powers, effects with seconds left, K.O. and
  the last launched attacks, repeated because the mesh drops packets). The
  rival applies attacks once per id (`recibidos`) and copies the rest
  (`ponRemoto`); attacks during the countdown are ignored (stale packets).
  The `fin` move adds `bv` (life ×1000) and `ko`.

## Online room (`hero-sala.js`, `redHero`)

- **The race chart** («La carrera», results screen after a room song): each
  player's frame samples their own score at `CURVA_N` (60) equal steps of
  `song.endTime` (`session._anotaCurva`, only with `net`), sends it with
  `done`, and the postman writes it in the `fin` move as `cv`, base-36
  numbers joined by `.` (`codificaCurvaHero`; a string, not an array, so
  RTDB can't turn it into an object). `redHero` reads it with
  `leeCurvaHero` and drops anything malformed (the result still counts).
  `results.js` (`carreraEl`) draws one line per player in their highway
  colour, a strip of who was first in each stretch (`lideres` in
  `js/game/carrera.js`), names at the line ends only with ≤ 4 players, and
  a crosshair tooltip. `CURVA_N` and `HR_CURVA` must agree (test).
- The page's chat and «Abandonar» are used; the frame hides its own chat
  and leave button (`sitio.sala`). Spectators see the lobby read-only.
- **What the host is browsing** (the song marked in their selector, `onBrowse`
  in `songSelect.js` → `browse`) goes over the mesh as a `mira` packet,
  never to the move log (browsing is dozens of changes), and is repeated
  every `OK_MS` for late joiners. `alDatos` must catch `mira` **before**
  `directo.recibe`, which would take it for the host's live state. Only the
  director's is believed; it is cleared when the round starts or the
  director changes. The lobby shows that card («El anfitrión está
  mirando…») and plays its preview, else the chosen song's
  (`tocaVistaPrevia`, shared with the selector). Test in `hero.test.cjs`.
- The lobby has **«Controles» / «Ajustes»** buttons: `SettingsScreen.back()`
  → `goMenu()` → in a room, `openOnline()` → back to the lobby.
- Room option: only `cupo`.

## Performance (`render/highway.js`, `game/session.js`)

Measured without GPU (headless Chromium, flushing the canvas each frame):
the neck was ~40 % of every frame, and the first Star Power bolt stalled.

- **The neck** is one `drawImage` per screen line. Its per-line geometry is
  cached (`_neckLines`), consecutive lines sampling the same texture row are
  one draw, and lines are 1 px tall at integer scales (1.5 only at
  fractional ones, where 1 px leaves seams). With several highways
  (`opts.compartido`) it is painted once into a side canvas and copied to
  each, landing on whole device pixels with the subpixel offset baked in;
  the canvas must be as wide as the **last** line (below the strike bar the
  neck keeps widening — sized by `2·hw` it was clipped). Shake/wobble → drawn
  directly.
- **`precalienta`** runs at the end of `session.load`: it creates every
  sprite the track can ask for, uploads each, and draws two fake frames
  with every effect (bolt, SP on/off, flames, sparks, popups) using a copy
  of the engine (`Object.create`), then clears. A new effect in the renderer
  should get an event there too, or it will hitch the first time it shows.
- **Popups** («¡Racha de 100 notas!») are drawn once with their glow
  (`popupSprite`) and copied each frame: blurred text shadows with a changing
  size are among the most expensive things in a canvas. No `shadowBlur` on
  anything new that is redrawn every frame.
- **Alto rendimiento** (`settings.altoRendimiento`, in Ajustes › Juego and in
  the room): canvas at `ESCALA_ALTO` (0.75) CSS px with no HiDPI, every
  other neck line without smoothing, no `shadowBlur`, ⅓ of the sparks, one
  flame tongue, no ribbon halo / wide rail glow, simpler bolt and inlays;
  the menu background at 0.75 too. Normal mode must look the same: compare
  screenshots before/after when touching the renderer.

## Modo celular (`js/sitio/celular.js`, `js/ui/tactil.js`)

- **Detected by the screen, not the iframe**: `pointer:coarse` and the short
  side of `screen` ≤ 600 px; `?celular=1`/`=0` forces it (Playwright's
  `devices['Pixel 7 landscape']` triggers it by itself). Adds `html.celular`.
- **Landscape only**: in portrait `.gira` covers everything, and turning the
  phone mid-song pauses it (not in a room). Club mode asks fullscreen +
  `screen.orientation.lock` on every `pointerup` (not `pointerdown`: the
  resize moved the click onto another button); a room only does it in
  `pantallaCompleta`, so the page's chat stays visible in the lobby.
- **Starts in alto rendimiento and «todo taps»** (set in memory at startup;
  no strum with five buttons). `_makePlayer` forces `taps` for local players,
  so the proof header agrees. Drums are hidden (they need a kick).
- **Five buttons = five equal columns** of the screen. The renderer
  (`opts.celular`) raises the strike bar to 70 % and widens the highway
  (`anchoCelular`) so each lane is exactly one fifth wide at the buttons'
  centre (90 %): changing one side means changing the other. Gems are
  flattened (`tilt` × 0.62), the HUD moves to the top-left (`_hudCelular`),
  ★ (Star Power) and ❚❚ (pause) are DOM buttons on the right, and only your
  own highway is drawn (in a room the others' `fxQueue` is emptied).
- **Touch never calls the engine**: `Tactil` emits `{device: 'touch', code:
  't0'…'t4' | 'tsp' | 'tpausa'}` and the human player gets the `TACTIL`
  profile, so everything goes through the `Grabadora` like a gamepad.
  Multi-touch chords and sliding a finger across colours work (a count of
  fingers per lane).
- **Nothing is saved from a phone** (the owner's call: unfair to PC players):
  `mandaResultado` returns early, so no `resultado` → no stars, no ranking,
  no coins. The results screen and the room lobby say so.
- Outside Juegos, i18n.js's floating language selector sat on the green
  button: hidden while playing (`html.celular.tocando`).

## Vertical videos for social networks (`js/video/`, `js/ui/video.js`)

Admins only: «Crear video» in the main menu (`sitio.admin`, sent by `mandaAdmin` in
`colabtex/src/juegos/hero.js` as the `admin` message; it only hides the button, nothing it does is
privileged). Pick a song, part, length and start; the bot plays it and you get a 1080×1920 `.mp4`
with sound. Computer only (`celular` → toast).

- **It is not a screen recording.** `SesionVideo` extends `GameSession` with its own clock
  (`_reloj`, `opts.perf`) and silent audio (`_creaAudio` → `AudioVideo`, which writes down each
  effect); `cuadro(v, dt)` draws second `v`, always in order. So the video is even on a slow PC.
  **Anything new drawn in the highway must read `this.perf`, never `performance.now()`**, or it
  runs at the wrong speed in videos.
- **Nothing is saved**: the player is the bot (no `Grabadora`, no `prueba`), and nothing in
  `js/video/` talks to the page (test).
- **The 3D stage runs in the page**, not the worker (its canvas must be copied in the same task):
  `rock.video({yo, w, h, abre, sube})` fixes the size, full quality, no loop and no governor
  (`VIDEO` in `escena.js`); `rock.cuadro(dt, pinta)` steps it; `desmonta` ends the mode. Scene
  titles are off (they covered the song's name). Without WebGL: the blurred cover.
- Starting mid-song, the bot plays everything before and the stage runs `CALIENTA` seconds
  undrawn, so the score, streak, crowd and lights are the ones of that moment.
- `guion.js` (pure, tested): `mejorTramo` (most notes, solos worth more), fades, closing card.
- `encuadre.js`: layout in 540×960 units. The invitation, song and score stay top/left: apps cover
  the bottom (caption) and the right side (buttons). The highway's geometry goes in as
  `opts.video`, its score is `_hudVideo`.
- `grabador.js`: WebCodecs + `vendor/mp4-muxer-5.2.2`. H.264 + AAC when the browser has them
  (Chrome/Edge on Windows/Mac), else VP9/Opus with a warning: Playwright's Chromium has no AAC.
- To test: the fake `api/library` of `?fuente=servidor` and a page that embeds `index.html` and
  answers `listo` with `admin {si: true}`. SwiftShader takes ~2 s per frame with the stage.
