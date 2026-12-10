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

Rules: `viajes`, `viajesTokens`, `misViajes`, `viajesRecibos` in
`firebase/database.rules.json` — published by hand (CONFIGURAR-FIREBASE.md).
They were checked against the emulator with three accounts (owner, invited,
stranger); repeat that after touching them.
