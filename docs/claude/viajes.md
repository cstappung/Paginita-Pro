# Viajes — notes for Claude

`viajes.html` + `viajes-app.js`, entry `colabtex/src/viajes-main.js`, source in
`colabtex/src/viajes/`. Splitwise-style expense splitting for trips. Spanish.

- `calc.js` — the **pure** part (splits, balances, debt simplification, stats,
  CSV, Splitwise import). Tested by `tests/viajes.test.cjs` (in `test:juegos`).
- `monedas.js` — currency list, minor units, formatting, parsing what people
  type, exchange rates (`open.er-api.com`, free, no key, CORS open).
- `fb-viajes.js` — the RTDB nodes (shape in its header).
- `estado.js` (state, hash routes, the per-trip `modelo`), `vistas.js` (list,
  trip tabs, join page), `formularios.js` (every modal), `ui.js` (helpers).
- `boleta.js` (**pure**: receipt maths, tips, turning a reading into a
  receipt), `lector.js` (photo → text), `boleta-ui.js` (the 4-step editor and
  the page of a loose receipt). Tested by `tests/boleta.test.cjs`.

Decisions that must not regress:

- **Money is integers in the currency's minor unit**, everywhere: in the
  base, in `calc.js`, in the rules (`% 1 === 0`). `repartir` hands leftover
  units by largest remainder, so payers and shares always sum to `total`
  exactly. `DEC` in `monedas.js` is practical, not ISO (COP, IDR, HUF: 0).
- **A gasto stores its computed `pagan` and `deben`**, plus `modo` and the
  form input (`entrada`, JSON) only to re-open the editor. Balances never
  depend on the mode. A payment between two people is the same object with
  `tipo: "pago"`.
- **The rate lives in each gasto** (1 unit of its currency in the trip's).
  Conversion converts the *total* and re-splits it by the original weights
  (`enMoneda`): converting each share separately left trips off by a peso.
  Rates come from one USD table crossed (`r[base]/r[mon]`): a CLP-based table
  has 4 significant digits. Trip-level fixed rates (`tasas/<MON>`) win.
- **`acceso` ≠ `personas`.** `acceso/<uid>` is who can open the trip;
  `personas/<pid>` are who expenses are split between, and may have no
  account. Joining with the link writes `acceso` (rules demand a live token
  of that trip and role `miembro`), then the person picks "who am I" and the
  persona gets their `uid` (rules: only your own uid, only on an unlinked one).
- **Receipts are a separate node** (`viajesRecibos/<tid>/<gid>`, JPEG data
  URL ≤ 600 KB, compressed in the browser) so opening a trip doesn't download
  every photo. **Activity is read with `limitToLast`** and is append-only.
- **The list cleans itself:** a trip in `misViajes` that can no longer be read
  (deleted, kicked out) is removed — but only when `misViajes` itself was
  readable, so unpublished rules never wipe someone's list.
- The modal focuses its `[autofocus]` field synchronously: a `setTimeout`
  stopped the iPhone keyboard from opening and stole keystrokes.
- Negative money is written `−$1.500` (Intl es-CL gives `$-1.500`).

## Dividing a receipt («Dividir una boleta»)

Photo → items → who had what → tip and total. Inside a trip (📷 button) or
loose, for one dinner.

- **A receipt is an ordinary gasto** with `modo: "items"` and computed `pagan`
  / `deben`; balances know nothing about it. The items live compacted in
  `entrada.b` (`aEntrada` / `deGasto`, cap 8000 characters, checked by the
  rules) only to reopen the editor. A gasto with `entrada.b` must open
  `editorBoleta`, never the ordinary form, which would drop the tip.
- **A loose receipt is a trip with `meta.tipo: "boleta"`** and one gasto, so
  invites, payments and photos work unchanged. «Convertir en viaje» just
  removes `tipo`. `vistas.js` keeps them in their own list section.
- **Tip:** 10 % by default (`PROPINA_ESTANDAR`, the Chilean custom), on what
  each person had after discounts. `prop.por[pid]` overrides one person. The
  percentage is rounded **on the table's sum** and split with `repartir`:
  rounding each person gave $57.740 where the paper says $57.739. A tip given
  as an amount is the whole table's, so personal ones are subtracted from it.
- The tip printed on the paper is a suggestion: `deLectura` takes it out of
  the total and never adds it as an item. `impreso` (total without tip) is
  what the items are checked against in step 2.
- **Typing must not repaint** the tip step: it closed the phone keyboard. Only
  `numeros()` runs on input.
- The draft is saved in `localStorage` (`viajes.boleta.<uid>.<tid|suelta>`,
  3 days): phones kill the page when the camera opens.

**The reader is free and runs in the browser** (the owner chose it over a paid
AI reader, 2026-12-24): Tesseract in `vendor/tesseract/`, 6 MB loaded only
when used. No server, no key, the photo is not sent anywhere to be read.

- `limpia` prepares the photo: crops the paper, evens out shadows, and shears
  columns so the lines are level. Without the shear a slanted photo put each
  price next to the wrong item.
- One pass is enough for a good photo. If the items do not add up to the
  printed total, up to four passes with other settings are read and
  `combinaLecturas` looks for the mix of prices that does. It only aims at
  totals read twice or consistent with the tip: with enough combinations,
  some wrong one always adds up.
- What stays unresolved is marked (`duda`, yellow in step 2), never guessed.
- Changing `leerTexto` or `limpia`? Measure on several photos, not one: a fix
  for one receipt has broken others. Made-up receipts rendered with tilt,
  blur and shade in Chromium were enough to compare.

Rules: `viajes`, `viajesTokens`, `misViajes`, `viajesRecibos` in
`firebase/database.rules.json` (published on merge). They were checked against
the emulator with three accounts (owner, invited, stranger); repeat that after
touching them.
