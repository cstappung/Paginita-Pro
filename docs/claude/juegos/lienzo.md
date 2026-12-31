# El Lienzo (r/place del salón)

Read before touching `colabtex/src/juegos/lienzo/`, the `lienzo*` rules, or
the Lienzo card of the salón rail. Asked for by the owner on 2026-12-15:
«un r/place de 500x500, 5 píxeles cada 5 min, que se vea en el menú principal».

## Pieces

- `lienzo/datos.js` — pure (Node-testable, `tests/lienzo.test.cjs`): `LADO`
  500, `CUPO` 5, `VENTANA_MS` 1 min (was 5 min until 19 dic 2026, Pía asked for 5 per minute), the 48-colour `PALETA` (16 until 19 dic 2026: existing entries never move or change, since the base stores the index; new ones only append; the rules say `c <= 47` in `lienzo` and `lienzoHistoria`; `ORDEN` is only the on-screen order) (index 0 is the
  blank white), keys `x_y`, tizas, the cache packing, `escritura`, zoom maths.
- `lienzo/almacen.js` — **one in-memory copy per tab**, shared by the screen,
  the rail card and the salón cover. Subscribing starts the listener.
- `lienzo/vista.js` — the `#lienzo` screen (route in `leerRuta`, mounted in
  `armazon`, `lienzoVista`). Pick a colour, tap a pixel, «Pintar». Drag pans,
  wheel / pinch zooms, arrows + Enter from the keyboard. Own 🔊 (the shared
  `jg.sonido` mute) and ⛶ (real fullscreen, or `.pleno` where there is none; on a phone the board already fills the window under
  `html.jg-cel-mundo` and ⛶ only shows if the API exists). With a finger, a
  tap on a far-away view zooms in first; the next one picks the pixel.
- `lienzo/mini.js` — the live thumbnail: first card of the rail
  (`rieles.js`, replaces one replay: `alineacionDelDia(..., POR_DIA - 1)`)
  and its «Tus juegos» tile (`portadaLienzo` in
  `juegos-main.js`, a canvas over its photo; the catalogue card shows the photo).
- Registered as a `SOLOS` row `tipo: "sitio"` (needs an account:
  `CON_CUENTA_SOLO`, `MOTIVO_CUENTA.lienzo`), `APODOS`, `COLOR_SOLO`, the
  Novedades banner (photo `lienzo-banner`). CSS: the
  «El Lienzo» block in `juegos.html`, which must stay **before** the Navidad
  and Halloween blocks (their tests treat everything after them as theirs).

## Data and rules (`firebase/database.rules.json`)

- `lienzo/<x>_<y> = {c, t}` — colour index and server time. The `_` keeps
  the database from turning numeric keys into an array. Read by anyone signed
  in (as a query by `t`, `.indexOn: t`); never deleted, only repainted.
- `lienzoCupo/<uid>/<0..4> = {k, t}` — the five tizas. A tiza is rewritten
  only if its old `t` is ≥ 60 000 ms old (`VENTANA_MS`; the rule repeats the number). Owner-read only.
- `lienzoQuien/<x>_<y> = {u, h}` — who painted it and the key of its
  history line, read by key on tap.
- `lienzoHistoria/<pushId> = {k, c, t, u}` — **every pixel ever painted**
  (owner's ask, 2026-12-15: to watch the evolution or go back to a moment
  later). Write-once, never deleted, not read while painting. It exists
  from the first deploy on purpose: what is painted before a log exists is
  lost. Rebuild any moment by replaying it in key (= time) order.
- **A pixel write must be one multi-path update** (`escritura`): the pixel
  with `t == now`, its `lienzoQuien`, its history line (same `k`, `c`,
  `t == now`, named by `lienzoQuien/h`) and one tiza with `k == $k` and
  `t == now`. A pixel without its line is refused. The pixel rule checks the five tizas by name (five ORs: rules
  cannot loop), so `CUPO` cannot change without editing the rule. Admins
  may paint without tizas (moderation: paint over in white), but the client
  only does so while their ∞ button (`.jg-lz-inf`, admins only, never saved:
  off on every visit) is on; by default they spend tizas like everyone; vetados and
  suspended accounts cannot paint. `test-rules.mjs` covers all of it.

## Download (the 90 MB/day cap matters)

The whole canvas is ≤ 250 000 small entries (~9 MB if every pixel were
painted). So the tab keeps a copy in `localStorage` `jg.lienzo.v2` (one byte per
pixel, ~333 KB; the old 4-bit `v1` from the 16-colour days is removed) plus the newest `t` seen, and only asks for pixels painted
since then (`watchLienzo`, `startAt(t - 1)`). The listener is dropped a
minute after the last viewer leaves or the tab hides, and resumes from the
newest `t`: left on, `fb.desconecta` (sleeping tab) made the server resend the
whole original query on return. Bump the key's version if the format changes.

## Not done (ideas left for later)

No timelapse / history screen yet (the data is there: `lienzoHistoria`), no admin rectangle eraser, no per-pixel author on
the cached copy (it is read on tap).
