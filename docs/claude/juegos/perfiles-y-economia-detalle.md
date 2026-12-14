# Juegos — profiles, frames, shop, ranking, logros, coins — detail

Detail moved out of `docs/claude/juegos/perfiles-y-economia.md` so it is only read on demand. Grep for the section you need and Read only that part.

**The Halloween shop: limited edition** (`tienda.js` for the catalogue,
`juegos/tienda-halloween.js` for the window and the lobby strip, the
frames in `marcos-animados.js`, the background scenes in
`juegos/fondos-halloween.js`, CSS block «Tienda de Halloween» in
juegos.html). Six frames and five backgrounds (`hw: true` in `MARCOS` /
`FONDOS`), priced by rarity (`RAREZAS_HW`: raro 3 000, épico 5 000,
legendario 7 500, mítico 10 000; capped at 10 000 on purpose), on sale only inside `VENTA_HALLOWEEN`
(until 2 Nov 00:00 Chile). It is meant to make the 50 000+ hoarders spend.

- **Three places agree on prices and the closing time**: `tienda.js`,
  the `tienda` rule (`now < …`, a price per id group) and `economia()`
  (`precioDe` + `aLaVenta(id, at)`, with `at` the server time the rule
  pinned). Change one, change all; `tienda.test.cjs` parses the rule and
  fails if they differ. A new season = new ids + a new window in all three.
- **Bought is forever; unbought disappears.** After the close, `requisito`
  returns `agotado` for an unowned Halloween item and the editor hides it
  (`hw()` in perfil.js); owners keep it and everyone still sees it.
- **Two collector rewards that are not sold** (`req: {coleccion: n}`,
  `PREMIOS_HALLOWEEN`): the Rey Calabaza frame at 5 Halloween items and the
  Noche eterna background at all 11. Derived from `est.compras` like
  everything else, so no write and no rule. Classic shop items do not count.
- **The window** opens by itself on entering the lobby with a session, once
  a day per device (`jg.tiendaHw.visto`, `quizaAbreTienda` in
  juegos-main.js, skipped if another modal is open), from the lobby strip
  (`data-tienda-hw`), from the editor's Halloween group and from
  `#tienda` (not a view: it opens the window and restores the previous
  hash; Inicio.dc.html links `juegos.html#tienda`). Buying is a two-step
  confirm; putting it on is separate and writes only `perfil/marco` or
  `perfil/fondo` (`fb.ponEnPerfil`, an `update`, so the rest of the profile
  is untouched). It repaints by signature, not on every data arrival, or
  the animations would restart.
- **Each frame is worn, not just a ring**: the Parca's hood (an evenodd
  path with a face-sized hole) and a scythe drawn only outside the photo,
  the witch hat, the crown, the ghost peeking over the rim, the bat hugging
  the top. Behind the photo, `.jg-marco-hw::before` is a blurred conic aura
  that rotates (HTML, colours `--h1..3` per frame), which `avatarMarco`
  turns on with the class `jg-marco-hw`.
- **Edition numbers** (`edicion` / `edicionesDe` in tienda.js, pure): the
  n-th account to buy an item, by server time (ties by uid), and how many
  own it; a reward is numbered by the time of its n-th purchase. Derived,
  never stored. `estadisticas` carries them as `ediciones`, the card and
  the profile page show them as seals (`sellosHw` in perfil-vista.js,
  «🎃 La Parca n.º 2/3»), and the shop says «Solo 2 personas lo tienen.
  Serías la edición n.º 3».
- **Background scenes animate HTML, not SVG** (`.hwf-*`, sized in
  `cqw/cqh` inside the `.jg-fanim` container); the silhouettes are still
  SVGs. In the lobby strip the frames are paused until hover.
- Frame ids must match `^[a-z]{1,20}$` (the `perfil/marco` rule): no
  digits or dashes. Exported names in `tienda.js` must not clash with
  other modules concatenated in tests (`RAREZAS` and `rarezaDe` were
  taken by `tacos.js`).

**The Christmas shop: limited edition that can be gifted** (`tienda.js`
for the catalogue, `juegos/tienda-navidad.js` for the window and the lobby
strip, frames in `marcos-animados.js`, scenes in `juegos/fondos-navidad.js`,
CSS blocks «Tienda de Navidad: las piezas…» and «…: la ventana» in
juegos.html). Seven frames and six backgrounds (`nv: true`), same rarity
prices (`RAREZAS_NV = RAREZAS_HW`), on sale inside `VENTA_NAVIDAD` (1–25
December, closes 26 Dec 00:00 Chile). Everything the Halloween bullets say
holds; what is new:

- **Gifting without a new node.** A gift is a purchase under the giver
  with the key `<item>-<recipient uid>` (`claveRegalo` / `leeRegalo`). The
  rule accepts that suffix only for Christmas ids, refuses a key ending in
  the writer's own uid, and checks the same price and window. `economia()`
  charges the giver and writes the item into the recipient's `tienda`, so
  the cierre snapshot needs no new field. A gift is ignored (and not
  charged) if the recipient already owns it, if that same giver already
  gave it, or if it is to oneself. `regalosRecibidos(uid, compras)` reads
  who gave what.
- **Three prizes**: Ángel de Navidad at 5 Christmas items (gifts received
  count), «Envuelto para regalo» for **giving** 2 (`req: {regalar: 2}`,
  `regalosHechos`), Nochebuena (background) at all 13. Editions of the
  gifting prize are numbered by the time of the 2nd gift.
- **The window** (`abreTiendaNavidad`) reuses the `.jg-th-*` skeleton with
  the `.jg-tn` skin. «🎁 Regalárselo a alguien» opens a searchable list of
  everyone the economy knows (`cuentasEconomia` in monedas.js plus the
  profile nick when it was already heard, `conocidosTienda` in
  juegos-main.js); people who already own it are greyed out. A 4th tab,
  «🎄 Tu árbol», shows the collection as ornaments (HTML, lit when owned),
  the star for all 13 and gift boxes given/received under it.
- **Received gifts arrive wrapped**: the first time the window sees one
  (`pendientesDe`), a box opens on click and offers «Ponérmelo ya». Opened
  ids are remembered per device (`jg.tiendaNv.abiertos.<uid>`). The window
  auto-opens once a day (`jg.tiendaNv.visto`) and **also** on a day it was
  already seen if there is an unopened gift (`quizaAbreTiendaNv`, one read
  of the data the lobby already holds). Estrenos yield to it like to
  Halloween.
- Routes: `#navidad` opens it; the old `#tienda` opens whichever shop is
  selling. Inicio.dc.html has its own card (`tiendaNv` in `renderVals`,
  the window repeated there). The coins page and the history know Christmas
  purchases and gifts («🎁 Regalo de Navidad · …»).
- Name clash trap: `monedas.js` is concatenated with `motor.js` in tests,
  and `motor.js` already exports `jugadoresDe`, hence `cuentasEconomia`.
- **«Tuyo» comes from the economy, not from the click.** The window keeps
  what was bought in this session (`aqui`) only until the purchase arrives
  in the data. Before that, a purchase the economy then refused (account
  *parada*) showed as owned and could be worn, then vanished on reload; a
  second purchase always fails with `PERMISSION_DENIED`, because each item
  is written once. Now a written-but-refused item says why and how much
  is missing (`ctx.cuenta` → `{parada, falta}` from `monedasDe`). It
  counts by itself once that is earned, so the window never offers to buy
  it again. A parada account cannot buy or gift: that write would never
  count.
- **Vuelo de Nochebuena (the Mítico background) must keep the sleigh on
  screen.** A blind comparison with the Halloween set rated the first
  version, a village with a small sleigh that crossed now and then, the
  worst item of both sets. Now the team flies in silhouette in front of
  the moon (`.nvf-vuelo`, sized in cqh like the moon so they always
  overlap), and the clouds pass underneath. The reindeer's two leg poses
  are separate SVGs inside HTML boxes (`.pa`/`.pb`), and the gallop
  alternates the boxes, never anything inside the SVG. The cloud strips
  move a whole number of tiles (`--t`) so the loop has no seam.

**The ranking is written by each player about themselves.** `ranks/<juego>/<uid>`
is the only row a browser may touch, so the table is the sum of what each one
noted about itself. That has a price, said out loud on the page: whoever closes
the tab before the game ends does not record it. What it does *not* allow is
inventing victories — the rules check that `ultima` names a game that exists,
has finished, is of that game, and has the writer in it, that it is not the one
already counted, and that `jugadas` goes up by exactly one. Three points for a
win and one for a draw, because ordering by wins alone ranks whoever plays
most.

**The Clasificación is a stage, not a table** (`ranks.js`): a 2-1-3 podium with
metal blocks, a crown over the first, and under it a card that tells *you* what
you need — how many points (and wins) to reach the podium, to pass the next
one, or how far ahead you are if you already lead. The table stays below for
everyone else. The entry animation plays **once per game** (`animado` holds
the key) and the scene repaints by signature (`firma`), because `watchRanks`
fires on every write and replaying the rise each time would make it twitch.

**The Clasificación opens on a General table** (`ranks.js`, key `general`)
that counts **podiums**: every first place in any table is 3 points, every
second 2, every third 1 (`podiosGeneral` in `perfil-tarjeta.js`, pure and
tested in `tests/perfil.test.cjs`). Tables: each room game the picker shows
(only rows with points can be on the podium) and every **current** club
category; a table counts only with `MIN_PODIO` (3) people, the same cut as
the profile's «podios», and vetted accounts are skipped (`fb.watchVetados`).
It reads the lobby's data (`ctx.datos`: ranks + soloRanks).
**Old club tables are hidden**: `categoriaVigente` (`ranks.js`) is every
combination of its `SOLO` rows; categories from older versions of a game
(the old Snake and Mina Club) stay in the database but `conDerivados` passes
it as `datos.vigente`, so the profile's tables, podiums and tops skip them
too. A new club table must be added to `SOLO` or it is invisible there.
The picker lists the games in the lobby's
popularity order, room games and solo games under separate labels, and the
choice persists in `jg.rankJuego`. Each game's ficha in the lobby carries
that game's top three (`podioHtml`, from the `ranks` that
`leerPopularidad()` now returns alongside the counts as `{n, ranks}`).

**Mario Kart Wii has two tables** (`ranks.js` + `juegos/mkw-records.js`):
«Ver: Récords de tiempo | Sala» (`jg.mkwVer`). Sala is the usual 3/1/0
table; Récords reads `mkw/records` whole (`fb.watchMkwRecords`, written by
the game: one row per pilot, track and table, only if faster) and shows
Tabla CR 150 / CR 200 / Carrera + only the cc that have times (`jg.mkwCat`),
a podium by records held, and the track list: one button per row (the
`mando.js` cursor), accordion top 10, search over track/cup/pilot with
filters «Tú» and «Consola» (`sessionStorage` `jg.mkwBusca`/`jg.mkwFiltro`).
Track names and cup icons belong to the game and are never in the site:
`pistasMkw()` in `mkw.js` fetches the same `indice.json` + `copas.<hash>.pak`
the game uses from the friends Worker (Bearer token) and keeps them in Cache
Storage `jg-mkw-pistas` (index refreshed at most daily, a 401/403 remembered
a day in `jg.mkwPistas.no`): **do not add per-visit Worker calls** (100 k a
day for the whole site). Without them rows say «Copa N · Pista M». Passed to
`crearRanks` only when `bt3Visible()`. Tests: `tests/mkw-records.test.cjs`;
with the emulators, `herramientas/prueba-panel-records.mjs` in the MKW repo.

- **The daily reward** (`diario/<uid>` = `{dia, racha, mejor, dias, bono, at}`):
  claimed with a **button** (`data-reclama-dia`, drawn by `rachaHtml` above
  the lobby's *Top monedas* and on the coins page; `reclamaDia()` in
  `juegos-main.js` answers it through one document listener). Playing no
  longer records the day. `registraDia` pays `pagoDia(racha)` = 250 × the
  streak day, capped at 1000 from the fourth (`PAGO_DIA`, `TOPE_DIA`), and
  the rule recomputes exactly that from the previous record. `bono` is a
  running sum, so what was paid under the old 10–50 scale stays valid. `dia` is
  the Chile date as a day number, because rules can compare numbers with
  `now` but cannot format dates. The rule accepts it inside a 25-hour window
  that covers UTC−3 and UTC−4. So a client can only record *today*, once,
  with the right streak and sum. Deleting the node only loses coins.

Coins are spent in PRODROP, in Mascotas and in the profile shop, and that spending **is** stored:
`monedasDe` returns `total` (earned, `ganadoDe`), `gastadas`, `cobradas`
(market sales) and `saldo`. **The header chip and the top both show
`saldo`**: the top used to order by `total`, and the mismatch with the
header read as "the top is not updating". `datosPerfil` hands every node
`watchLogros` reads (`Object.assign({}, d)`), not a hand-picked list: a
list that forgot `mercado` silently ran the economy without the market.
The streak is shown loudly: a card in the lobby's coins box and on the
coins page (`rachaHtml`: days, the claim button or what tomorrow pays,
four steps 250/500/750/1000), a 🔥N next to the header balance that blinks
while today is still unclaimed, and a toast when it is claimed (`avisaMonedas`, the
same queue as the logros toast, also used for club plays and podiums).
The `diario`, `clubJugadas` and `podios` nodes need the rules re-published.
`test-rules.mjs` covers it: no invented streak, no tomorrow, no twice a day,
and nobody writes someone else's.

**Referidos** (`juegos/referidos.js`, pure; the view in
`referidos-vista.js`). Whoever enters someone's code and that someone each
get `PREMIO_REFERIDO` (5000), derived like every other income
(`ganadoDe`'s `p.referidos`), never stored. Three branches of `referidos/`,
all write-once:

- `c/<CÓDIGO>` = uid and `m/<uid>` = {c, at}, written **together** in one
  `update` (`fb.configuraCodigo`); each rule checks the other, so a code
  belongs to one person and a person has one code, never changed. Codes
  are `^[A-Z0-9]{4,12}$` (`normalizaCodigo` uppercases and strips the rest).
- `u/<uid>` = {c, r, at}: the code used. The rule demands `c/<c> === r`,
  `r !== uid` and that `r` did not already use yours (no mutual pair).
- **Both sides need `MIN_JUEGOS` (3) distinct games played** to refer
  *and* to redeem (a `ranks` row with `jugadas`, a `clubJugadas` entry or
  a club mark). The rule cannot count, so `referidos()` checks both where
  it is paid: a code set or used by hand by someone short of it pays
  nobody until they qualify. The UI disables both until you qualify.

UI: a gold coin «+» (`#userReferir`) shares one pill with the header
balance (`#userSaldo`, `.jg-saldo-grupo`); it shines always and, while
there is something left to cash (no code used yet, or you qualify and have
no code), it pulses with a «5K» badge (`.llama`, set by `pintaBoton`). It
opens a popover: the code field (just «✓ Código ya usado» once you used one), the
3-games bar and **Referir a otros**, a centred `.jg-modal` that explains it
and sets your code with a two-step confirm. **Top referidos** (`topReferidos`, top 5 by valid referrals, ties to
whoever got there first): a box under *Top monedas* in the lobby
(`#vesReferidos`, with a `data-referir` button that opens the window) and
at the bottom of the window. `tests/referidos.test.cjs`
covers the arithmetic; `test-rules.mjs` the rule. The node needs the rules
re-published; until then the read fails alone and the rest of the economy
works. Abuse limit, stated: an alt account still farms it after three cheap
club games; the minimum only raises the cost.

**The colour of the name** (`juegos/tintas.js`, pure). Referrals unlock
it: 1 → rojo «brasa», 3 → verde claro «destello», 5 → azul «reflejo», 10 →
dorado «aura dorada»; each step adds effects (`EFECTOS`, a test checks they
grow). Optional: `users/<uid>/perfil/tinta` (kept by `limpiaPerfil`, chosen
in the editor's Datos tab, «Normal» = unset). **`perfil` has a
`$otro: false` rule**: a new profile field must be named in
`database.rules.json` (`tinta` was not, and saving any colour failed with
`PERMISSION_DENIED`), and `test-rules.mjs` must write it.

- **Every painted name goes through `nombreHtml(uid, esc(name))`** →
  `<span class="jg-nm" data-nm=uid>`. A new place that paints a person's
  name must use it, or that name never gets its colour. Not used on
  coloured buttons (the purple «Unirme a…») or on your own `.yo` logros
  pill, where the colour would fight the background.
- **One stylesheet, no repaints**: `pintaTintas()` in `juegos-main.js`
  writes `#jgTintas` from the watched `perfiles` and the referral counts
  (`cssTintas`), re-checked like the frames (`tintaVisible`; trusts the
  stored choice while the economy is partial). The editor preview uses
  `jg-tn-<id>` classes, emitted after the uid rules by the same sheet, so
  they win.
- **Contrast is per background, via `--tn-*` vars** in juegos.html: light
  surfaces get deep red/blue and a dark contour on light green/gold; dark
  ones (`html[data-tema=oscuro]`, `.head`, `.jg-cs`, `.jg-rk-podio`,
  `.jg-pf-hero.oscuro`) bright fills and more glow; `.jg-pf-hero:not(.oscuro)`
  is light even in dark theme; the immersive chat keeps its black shadow.
  A new dark surface that shows names must join the dark list.
- The reflejo is `background-clip:text`, so azul/dorado put glow and
  contour in `filter: drop-shadow` (a `text-shadow` covers the fill), and
  their sparkles reset `-webkit-text-fill-color` or they inherit
  transparent. Reduced motion stops every animation.

`tests/tintas.test.cjs` covers thresholds, the re-check, the sheet and
that every `--tn-*` var and `jgTn*` keyframe the effects use exists.

**The coins tab explains itself** (`detalleHtml` in `monedas-vista.js`):
a balance of what came in and went out, every source as a bar with its %,
the games that paid you most (`monedasDe(...).porJuego`, filled by
`ganadoDe(uid, d, porJuego)`), what you spent by category with a
per-game casino table, your recent movements (consecutive bets in one
casino game collapse into one row) and «lo que más paga», a ranking of
what each action is worth. The spending side comes from `economia()`:
every `paga(u, p, cat, d)` notes the category (`gasto`, `cuenta`) and a
movement (`movs`), and market sales and casino prizes note income. A new
spend must pass its category to `paga`, or it counts in `gastadas` but
shows nowhere in the tab. `tests/monedas.test.cjs` checks that the
categories add up to `gastadas` and the games to their sources.

**Mascotas spends coins and pays none** (`juegos/mascotas/CLAUDE.md`).
`economia()` replays three more nodes, between the re-roll and the
listing at equal `at` (`ORDEN`: `ma` 2.1, `mr` 2.2, `mc` 2.3; the old
events keep their order):

- `mascotas/a` adoptions: the first one *written* by an account is free
  (`intentos`, the same thing the rule can see), the rest cost 1000, and
  none happens with 6 pets owned now.
- `mascotas/r` gifts: 500, content from `MascotasMotor.regalo`; or free with
  `p: 0, z: 5` if the account has five unused pieces.
- `mascotas/p` gift pieces (event `mp`, `ORDEN` 2.15): at most
  `PIEZAS_DIA` per Chile day count; the count lives in the account state.
- `mascotas/c` purchases:
  - food, 20 a ration (premium 40, gourmet 70, counted in `comidas`);
  - potion, 1000, only for an own pet that is not listed and not frozen
    yet;
  - a background, once;
  - `adios`, free.

An unfunded one stops the account like a pack. One that fails for another
reason (cap, someone else's pet) does not happen and charges nothing.
`ganadoDe` is unchanged: the only Mascotas income is market sales
(`cobradas`). The replay also returns `mascotas`, `regalos`, `congelada`
and `historial` (previous owners). `mascotasDe`/`objetosDe` list what an
account owns now. `watchLogros` reads `mascotas` whole (11 nodes); the
per-pet state (`mascotasEstado`) is read only by key.


**Batalla de Rock boxes** (`rock/c/<uid>/<k>`, 500, event `rc`, category
`cajaRock`; an exact repeat refunds as `premios`): `juegos/hero/js/rock/CLAUDE.md`.

**Desafíos de plantilla** (`plantillas/p/<uid>/<plantilla>_<n>`, event `pl`, income in `premios`, category `plantilla`; its prize pack is a `p: 0` pack with `pl`): `juegos/prodrop/CLAUDE.md`. `watchLogros` reads `plantillas` whole (`NODOS_MONEDAS` is 18).

**Super chats** (`superChat/<uid>/<message id>` = `{at, p}`, 100 or 300,
event `sc`, category `superChat`; `superChats` in the replay lists the
paid ones): `docs/claude/juegos/salon.md`. `watchLogros` reads the node
whole (`NODOS_MONEDAS` is 17 with `economiaCierre`, below).

**Cacerías de récords** (`cazas/b` bounties, event `cz`, category `caza`; `cazas/g` claims, event `cg`, income in `premios`; open ones travel in the cierre as `cz`): `docs/claude/juegos/cazas.md`. `NODOS_MONEDAS` is 20.

**Pro Kingdoms' Pase del Reino** (`pkPase/<uid>/<period>` = `{at: now, p:
2500, s}`, event `pk`, category `pkPase`; `pkPase` in the replay maps each
period to its purchase time): the only link between the kingdom and Juegos
coins, one way only (the game never pays coins out). The period arithmetic is
in `juegos/pase-pk.js` and repeated in the rule (two weeks from 2-11-2026
03:00 UTC, one hour of margin each side for the winter offset) and in
`juegos/prokingdoms/js/pase.js`; `tests/monedas.test.cjs` compares them.
The replay skips a purchase whose `s` is not its key or that is out of its
period, so a write that slipped past an older rule charges nothing. The
read rule is `auth != null`, not owner + admins as the plan asked: every tab
replays everyone's spends. The game's server reads it with the Admin SDK
before opening the gold track (`juegos/prokingdoms/CLAUDE.md`). `NODOS_MONEDAS`
is 19.
