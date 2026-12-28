# Juegos — profiles, frames, shop, ranking, logros, coins

`perfil*.js`, `marcos-animados.js`, `tienda.js`, `ranks.js`, `logros*.js`, `monedas*.js`, `referidos*.js` in `colabtex/src/juegos/`. Read this when adding a game (its logros, `NIVEL` digits, coins, champion frame) or touching any of those. Shared architecture in `colabtex/src/juegos/CLAUDE.md`.

**Everyone's apodo, foto and colour live in `users/<uid>/perfil`**
(`juegos/perfil.js` for the editor, `fb-juegos.js` for the three calls). Not in
the ficha: the ficha is written once by rule — so nobody renames themselves
mid-duel — and its `foto` is capped at 400 characters by `.validate`, which
fits a Google URL and no uploaded photo at all. Three consequences:

- **The live profile is laid over the frozen ficha at paint time**, in
  `juegos-main.js`'s `vistePerfiles(est)`, right after `reducir()`. That is why
  **no game module had to change**, and why changing your apodo changes it in
  yesterday's games too. It writes **into** each ficha with `Object.assign`
  rather than substituting the object, because `auditaCartas` holds references
  to those very objects.
- **A photo that would not fit goes out as `""`** (`fotoBreve`). Sending a
  ~13 kB data URL to `jugadores/$uid/foto` or `ranks/$juego/$uid/foto` does not
  merely look wrong: the `.validate` rejects the **whole write**, so creating a
  room would have failed with `PERMISSION_DENIED`. The real photo only ever
  lives under `users/`, which has no cap, and reaches the screen through the
  overlay.
- **Profiles are watched on demand**, one listener per uid asked about
  (`perfilDe`). Reading `users` whole would download the profile of everyone who
  has ever opened ColabTeX in order to paint two names. And `users/$uid` is
  already readable by anyone signed in and writable only by its owner, with no
  validation — so this needed **no rules change**, which after Reversi is a
  feature in itself.

- **The Google photo is published in the profile** (`fotoGoogle` in
  `juegos-main.js`): only your own session knows it, so others saw it only
  where a row had copied it (a room ficha, a room-game rank) and the coins
  top showed initials. Whoever has `foto` unset, or an old Google URL,
  writes the current one to `users/<uid>/perfil/foto`. An https `foto` still
  means «use Google» in the editor (`esFotoGoogle`): uploads are data URLs
  and «no photo» is `""`, neither is touched. Until someone opens Juegos
  with the new bundle their profile has no photo, so every list also falls
  back to the Google photo a room-game rank row copied (`fotoEnDatos`, and
  `foto` in `topMonedas` rows), the same fallback the mini card always had.
- **Frozen rows show the live apodo** (`nombreVivo(uid, nombre)`): waiting
  rooms, room chat and the Club iframe's ranking (`crearSolo({nombreDe})`,
  re-sent by `refresca()` when a profile arrives) used to print the name
  stored in the row, which is the Google name if it was written before the
  apodo existed.

**Everyone has a public profile: a card and a page** (`juegos/perfil-tarjeta.js`,
pure, and `juegos/perfil-vista.js`, the DOM). Clicking any element with
`data-perfil="<uid>"` opens the mini card. One document listener,
`alTocarPerfil` in `juegos-main.js`, handles every such element: the header
avatar, the room's player chips, chat names, ranking rows and podium, and
the names in Logros. Tapping the same element again closes the card. On
desktop it is anchored to the element; at ≤600 px it is a bottom sheet. It
shows the background, the photo with its frame, the bio, three numbers and
the first three pieces of the vitrina, plus **Ver perfil**, which opens
`#perfil/<uid>`. The page holds the hero, five totals, the whole vitrina,
every ranking table with its position, and the logros grouped by game.
The header's **Perfil** goes to your own page, and **✎ Personalizar** opens
`abrePerfil`. That editor has five tabs (datos, marco, fondo, vitrina,
mascota) and a live preview of the card.

Four decisions:

- **No rules change** for these four (the pet, below, did need one). The new
  fields `marco`, `fondo`, `bio` and `vitrina` live in `users/<uid>/perfil`
  beside nick, foto and colour. Everything
  else is computed from what Logros already reads (`fb.watchLogros`).
  There is one shared listener per session (`datosPerfil`), opened the
  first time someone touches a photo.
- **Frames and backgrounds are CSS, not images.** A catalogue of ids
  (`MARCOS`, `FONDOS`), with the `.jg-marco-<id>` classes in juegos.html
  reading `--t` (size) and `--c` (colour). The same frame works on a 20 px
  chip and a 116 px portrait. The laurel and the crown are inline SVG data
  URIs, not emoji.
- **Some are earned, and checked where they are seen.** A `req` is either a
  number of logros, a podium / first place in a table of three or more, a
  n.º 1 of a given game (`top`) or a shop purchase (`tienda`).
  `marcoVisible` and `fondoVisible` re-check it against the owner's stats
  every time they paint. A frame written into the database by hand is
  stored, but others see the plain ring.
- **The vitrina stores keys, not copies.** `l:<juego>:<id>` is a logro,
  `r:<juego>` a room ranking and `s:<categoría>` a club record. The keys
  are resolved against live data (`vitrinaDe`), so the position shown is
  today's, and anything gone drops out. Choosing nothing gives an
  automatic vitrina: the best positions, then the rarest logros.
  `limpiaPerfil` keeps only known ids, a bio of `LARGO_BIO` characters and
  up to `MAX_VITRINA` keys.

**The pet of the profile** (`perfil-mascota.js`). `users/<uid>/perfil/mascota`
= `{m: "ma:…", b?: "ob:…" | "start-dance-<id>"}`; the rule checks only the
shapes. It shows on the card's banner and in the page's hero, in 3D through
the Mascotas viewer (`docs/claude/juegos/mercado.md`).
- **Re-checked where it is seen**, like the frames: `mascotaVisible` hides a
  pet the account no longer owns or has listed, and drops a dance it no
  longer has. The stage, the name and what it wears (each piece re-checked
  the same way) come from its `mascotasEstado`, read by key. A cached state
  older than `FRESCO_MS` (2 min) is shown at once and re-read behind, so a
  change of clothes arrives without reloading and without listening to the
  node; what the game saves in this tab goes straight into the cache
  (`alGuardar` → `pon`). Only adults dance, in a loop.
- **The live view sits in its own layer** (`capaMascota`), outside the
  card's `innerHTML`: the card repaints on every data arrival, and an iframe
  that leaves the document reloads. The page's hero is rebuilt only when
  its signature changes; then the layer moves to the new hero.
- **One iframe at a time, in a stack** (`montaVisor`): the card opened over
  a profile page takes the iframe, and closing it gives it back.
- The editor offers your pets not on sale and your dances (starters plus
  gift dances). Without the full economy it offers nothing and saves the
  pet as it was; `editaPerfil` also keeps it, as it keeps `cartas`. (The
  football `plantilla` was removed; see `juegos/prodrop/CLAUDE.md`.)

`tests/perfil.test.cjs` covers the stats, the requirements, the vitrina,
the cleaning and the pet re-check.

**Champion frames, the shop and animated backgrounds.** Three more kinds of
frame and background:

- **Champion frames** (`req: {top}`). There is one per game, not one per
  modality: every room game, every club game (Tetris Club shares Tetris's),
  Yemas zombies apart from Yemas, plus the coins leader (`tmonedas`) and the
  PRODROP collector (`tprodrop`).
- **Shop items** (`req: {tienda}`). There are five frames and five
  backgrounds at `PRECIO_TIENDA` (5000) each. They are listed in
  `juegos/tienda.js`, which is pure so monedas, perfil and the tests share it.

The animated frames are SVG drawings in `juegos/marcos-animados.js`, and
`adorno(id)` returns them. Each drawing is a
`<b class="jg-av-ad">` that `avatarMarco` adds over the photo (inset −20 %,
so it overflows), with the class `.jg-marco-anim` hiding the static
`::before/::after`. The CSS animates them through `.jg-av-ad [class]` and
`--d`, with keyframes `ja*`. Never use `.jg-av-ad *`: it would also move
the positional `<g>`s. Animated backgrounds add a layer (`capaFondo`,
`.jg-fanim-<id>`, keyframes `jf*`). Things that hold it together:

- **A n.º 1 counts only against someone.** `campeones(datos)` takes the
  first of each table with two or more rows (room tables also need a
  point). The coins and PRODROP leaders need the whole economy, so
  `juegos-main.js` derives them once (`lideresDe`) and hands them in as
  `datos.lideres`. The purchases are under `datos.compras` (`comprasDe`, what
  `economia()` accepted). Both are lazy getters on `datosP`.
- **A purchase is `tienda/<uid>/<item>` = {at: now, p: 5000}**, write-once
  and never deleted, like a PRODROP pack. The rules cannot add up earnings,
  so `economia()` replays it with the rest of the spending (event `c`). It
  counts only if the balance covers it, and otherwise it stops the account.
  `monedasDe`'s `saldo` includes it.
- **The rules re-check everything where a frame is seen**: `marcoVisible`
  with `estadisticas(...).tops/compras`. Losing a n.º 1 shows the plain
  ring until you win it back. While the reads are partial (`parcial`), the
  stored choice is trusted, so a frame does not flicker on load.
- **Every top shows the photo with its frame**: the Clasificación (podium,
  tables, solo tables, the card tables), the coins tops (lobby and page),
  the featured podium, the drops strip and the room chips. All of them go
  through `marcoDeUid`. Child selectors (`li>i`, `li>span`) keep the
  host lists' styles out of the avatar's insides, and `.jg-av>.jg-av-ad`
  resets with `!important` whatever a host might put on a `<b>`.

The `tienda` node needs the rules re-published. `tests/tienda.test.cjs`
covers the charge, the champion rules and that every animated frame has its
drawing. (It is not in `test:juegos`: its champion-frame test already
failed for Pokelike, which has no champion frame yet.)

**Club frames** (`club<club>`, `req: {desafio: <club>}`): one per club of the
PRODROP album (16, Bayern included), the prize of that club's Desafío de plantilla. CSS only
(«Marcos de club» in juegos.html): a ring in the club's colours (`--anillo`,
`--borde`) and the card crest (`juegos/prodrop/escudos/<club>.png`) at the
bottom. Earned, like the Halloween collector rewards, without any write or
rule: `economia()` records `usuarios[u].desafios[<club>]` when the claim of
`club-<club>_3` (all eleven graded 8 or more, `PREMIO_MARCO`) is accepted, `juegos-main.js` derives `datos.desafios`
(`desafiosDe`, lazy like `compras`) and `estadisticas` carries it as
`est.desafios`. The field travels in the cierre snapshot with the rest of
the user and `verificaCierre` compares it. Adding a club to the album needs
its row in `MARCOS` and its CSS line.
The editor's «Clubes» group lists only the ones already won (plus the one
worn): they are meant to be a surprise, not a checklist.

**Logros: ten per game, three sources, one table** (`juegos/logros.js`,
the view in `logros-vista.js`, the **Logros** tab at `#logros`). Four of
every room game's ten are **derived from its `ranks` row** (first win, ten
wins, a streak of three, 25 games) and the ten of each solo game from its best
`soloRanks` marks (`deMarca`); neither is ever written, so they are
retroactive and cannot disagree with the tables they come from. The other six
of a room game are detected **live on every repaint** (`detecta`) — `hist` is
a short window, so waiting for the end would miss what happened early — and
written once to `logros/<juego>/<uid>/<id>` (a timestamp; the rules refuse a
rewrite or a delete). A logro may name a mode (`m`) but belongs to the game.
`reparto` joins the three reads; the percentage is over people who have played
that game, not over the whole site. The tab opens on a *desafío*: the most
common logro you lack, the person just ahead and one of theirs you lack, and
the rarest logro anyone holds. The `logros` node needs the rules re-published.
`tests/logros.test.cjs` checks ten unique ids per game and that the rules'
whitelist names every room game.

**Coins 🪙 are computed, never stored** (`juegos/monedas.js`, pure; the
view in `monedas-vista.js`, the **🪙 Monedas** tab at `#monedas`, a
*Top monedas* box in the lobby's sidebar and your balance in the header).
A stored balance would be a number anyone with a console could rewrite. A
sum of things the rules already check cannot be. So, like the fila and solo
logros, the balance is derived from the same four reads the profile uses
(`fb.watchLogros`, now also listening to `diario`, through `datosPerfil`):

- **Room games** (`ranks`): `TARIFA` 20 per game, 40 per win, 20 per draw,
  times the game's `PESO` (1 for a short duel up to 3 for Catan). No daily
  cap: a room needs someone else, and playing is what is meant to be
  farmable. The tariffs are retroactive, like everything derived.
- **Club records** (`soloRanks`): `RECORD[club]` once per modality with a
  mark, so improving a mark never pays twice and the easy game cannot be
  farmed. On top of the record: BBTAN pays ⌊n/4⌋ for every round n up to
  the record (`monedasBbtan`, closed form: reaching round 5 pays 2, round
  100 pays 1 225; the per-round pay stops growing at round 450, 112 a round
  from there, and nothing past round 600 pays), sortEm pays the mode's blocks
  plus 2 per second under 3 s per block (`monedasSortem`), the Sopa,
  Electrodle and Integrodle streaks 10 per day, and Integrodle's total
  points one coin per 10 (Electrodle's, one per 50: it scores ~6× more a day). PRO DEFENDER pays 20 × the kingdom number for every
  round up to each kingdom's record (`monedasProdefender`: 2000…10 000 at
  round 100; kingdoms 6–20 pay 100 a round like Vacío) and has no per-game pay (not in `PAGO_CLUB`).
- **Club plays** (`clubJugadas/<uid>/<juego>` = `{dia, hoy, total, at}`):
  every club game that ends with a result pays `PAGO_CLUB[juego]` (15 to 25
  by how long a game lasts), up to `TOPE_CLUB_DIA` (15) per game per Chile
  day. **BBTAN stays at 8 and 10 a day** (`topeClub`): its record already
  pays every round, and that is what cannot be farmed. `marcaJugadaClub` in
  `juegos-main.js` writes it from `alResultado`, chained so two results do
  not read the same counter; the rule recomputes exactly what
  `registraJugadaClub` does (today only, `total` up by one, `hoy` ≤ 10 for
  bbtan and ≤ 15 for the rest).
- **Podiums** (`podios/<uid>/<partida>` = `{c, p, q, at}`): taking the
  1st, 2nd or 3rd place of a club table (or a Yemas zombies one) from
  *someone else* pays 500, 250 or 100 (`PODIO`), every time it happens.
  `guardaConPodio` writes it right after the record transaction commits,
  when the place improved to 1–3 and someone else held it; the rule demands
  that `soloRanks/<c>/<uid>/partida` is the claim's key, so there is one
  claim per record write. `podioValido` re-checks that both have a row in
  that table and that it is not oneself. Club marks are client-claimed
  (the honest limit of every solo game), so this is no weaker than them.
- **The Balneario mission** (`mareas/<uid>` = `{n, dia, p, at}`, Yemas 2):
  giving the egg back in a room pays `PAGO_MAREA` 10,000 the first time and
  1,000 after, once per Chile day (Pía's choice). The rule adds one at a
  time and demands that match `p` is yemas2 on `balneario`, ended with
  `motivo: 'marea'`, at least 10 min old, with that player in it.
- **Logros**: by difficulty. `NIVEL[juego]` is one digit 1–4 per logro, in
  `LOGROS[juego]` order (room games start with the fila's four, `F`), worth
  `VALOR_NIVEL` 15/40/100/250. A new logro needs its digit, and
  `tests/monedas.test.cjs` fails if a game's string does not match its list.
  This is the big pot on purpose: hard things pay most.
**`economia()` reruns on every Firebase read, in every open tab, so it must
stay linear in the site's history.** Each box looked for the buyer's pieces
by walking `rocas` for *everyone*: quadratic, ~0.6 s per read at 1800 boxes
and 13 s at 7200, which froze the lobby a while after the Synyster opened
the boxes. Now `rocasPor[uid]` lists the copies that reached each account
(`llegaRoca` on a box, a sale and a trade; filtered by `dueno` when read),
and `repetidaRock` keeps each piece's `invId` in a WeakMap. The memos of
`cajaRock` and `MascotasMotor.regalo` hold 50 000: they are asked for every
box/gift of the site on each pass, and with a cap below that total
(it was 4000) they emptied mid-pass and never hit. A new per-event lookup
must index by account, never scan a whole-site map.

## The economy is closed by periods (`juegos/cierre.js`, `cierre-datos.js`)

Every tab downloaded the whole spending history to replay it: in October
2026 each page load cost **~3.8 MB** (`users/*/consumo` showed it per tab),
almost all `cartas` (each re-roll carries ten copy keys) and `casino` (one
mark per plane tick), and 20 daily players used up the free plan's 360 MB.
So an admin **closes** the history:

- `economiaCierre` = `{v, T, d, por, at}`, admin-written, read by everyone:
  `d` is the replay's state after every event with `at ≤ T`, packed as
  text (accounts by index, times in base 36; ~0.3 MB for the October
  export). `recorreEconomia(datos, hasta, crudo)` starts from it and
  replays only events after `T`; `economia()` is that, memoised. A record
  still live with `at ≤ T` (an active listing, an unfinished casino round,
  an adoption) is skipped, its state comes from the cierre.
- The old records of `casino`, `cartas` and `mercado` (closed listings and
  trades) move to `archivo/` (admins only). Everything else stays: it is
  small, or the rules read its history (first free adoption, the shop,
  referrals, the free pack). Unfinished rounds and active listings stay
  live.
- The cierre keeps only what a later event can look at: per-account state
  (amounts **unrounded**: casino hundredths are floored once at the end),
  every live copy grouped by pack (`at`, live and graded masks; `aj` for
  copies that changed hands), live pets/objects/rock pieces, active
  listings, unfinished rounds' validity, and per-collection pack totals
  (`est`) for `cifras`/`topColecciones`, which skip `so.cierre` packs. Per
  account it drops `sobres`, keeps the last `MOVS_CIERRE` movements and the
  rock boxes PRO HERO shows (`cajasPrevias` counts the rest).
- **Nobody stopped is closed** (owner's decision): a stopped account
  recovers when its earnings grow, because spends are measured against
  what is earned *now*, and a cierre would freeze it. `hacerCierre` puts
  `T` before the first unfunded spend of every account stopped now
  (`paradaDesde`, `frenos`); an adjustment unblocks it.
- **Nothing is written unchecked**: `verificaCierre` compares the economy
  with everything against the cierre plus what will stay live (balances,
  owners, graded copies, listings, pets…). Tested on the October export:
  0 differences, two chained cierres, and rebuilding from the archive.
- What is closed stops moving: if an admin later deletes records and
  someone ends up owing something from before `T`, it still counts. The
  panel's **Recalcular** reads `archivo/`, joins it with the live data
  (`conArchivo`), replays from scratch, lists the accounts that differ and
  can **rebuild the cierre from scratch** (never to a `T` before the
  current one).
- Writing (`fb.escribeCierre`) copies to `archivo/`, writes the cierre and
  deletes the originals, in batches of 800; it need not be atomic, since
  live records at or before `T` are skipped anyway.
- An admin's page closes by itself (`cierraSiToca` in juegos-main.js):
  the first time from `PRIMER_CIERRE` (26-10-2026, 1:30 Chile, the owner's
  choice; a timer if the page is already open), then every
  `AUTO_CIERRE_DIAS`, with the same check; the panel can also do it by
  hand. A cached old bundle does not know the cierre and shows balances
  without the archived history: the owner accepted that the first cierre
  comes ~3 h after the deploy and fixes stopped accounts by hand.
- **A cierre is only written by the published code** (`codigoAlDia` in
  juegos-main.js: reads `juegos.html` with no cache and compares the
  `juegos-app.js?v=` stamp; the auto cierre and the panel's both check).
  A cierre freezes what the tab's code accepted. In December 2026 an admin
  tab opened before the Christmas shop closed without knowing it: Christmas
  purchases and gifts before `T` stayed written, uncharged and worthless,
  and the window said «se está confirmando» forever (a second purchase is
  `PERMISSION_DENIED`). `recorreEconomia` replays those (`perdida`: a
  Christmas `tienda` record at or before `T` that the cierre lacks) at
  their own time, with today's checks. Admin tabs on code from before
  this check can still close: after deploying, raise `juegosVersion/min`
  so the ones that know that switch reload.
- **A cierre is only computed with a live connection** (`fb.alDia()`,
  connected for ≥ 15 s). A dormant or offline tab holds stale data, and a
  cierre computed on it, written once the connection returns, would leave
  out real events at or before `T`.
- The rules forbid rewriting an archived key (`casino`, `cartas/s|r|g`:
  `!archivo/... exists()`), let a copy of an archived pack be graded, and
  let admins delete those records. `tests/cierre.test.cjs` and
  `test-rules.mjs` cover it.

## Casino

The Casino tab bets coins: a bet is a spend (`ca`, through `paga`) and a
payout is income (`cp`, in `premios`, summed in hundredths and floored once).
Saldo = ganado + cobradas + premios − gastadas. Details:
`docs/claude/juegos/casino.md`.

**Never write the 🪙 emoji.** It renders as an empty box on some systems
(Windows 10). In HTML use `MONEDA` (the SVG in `monedas-vista.js`); in a
canvas, `pintaMoneda(g, x, y, r)`; in escaped text (`esc()`, `textContent`,
SVG `<text>`) say «monedas»; in a game inside an iframe, a copy of the SVG
with its own `width/height="1em"` (PRO HERO `results.js`, PRO DEFENDER
`main.js`) or the `.mo` CSS class (Sudoku `resumen.html`).

## More detail: `perfiles-y-economia-detalle.md`

These parts were moved to `perfiles-y-economia-detalle.md` next to this file so this doc stays short to read. Never Read it whole: `grep -n` a word from the list, then Read just that part with `offset`/`limit` (`grep -n "^#" perfiles-y-economia-detalle.md` lists every section). New delivery notes and long explanations go there; this file keeps only what every edit needs.

Sections: The Halloween shop: limited edition · Three places agree on prices and the closing time · Bought is forever; unbought disappears · Two collector rewards that are not sold · The window · Each frame is worn, not just a ring · Edition numbers · Background scenes animate HTML, not SVG · The Christmas shop: limited edition that can be… · Gifting without a new node · Three prizes · The window · Received gifts arrive wrapped · «Tuyo» comes from the economy, not from the click · - **Vuelo de Nochebuena (the Mítico background)… · The ranking is written by each player about them… · The Clasificación is a stage, not a table · The Clasificación opens on a General table · Old club tables are hidden · Mario Kart Wii has two tables · The daily reward · Referidos · - `c/<CÓDIGO>` = uid and `m/<uid>` = {c, at}, wr… · - `u/<uid>` = {c, r, at}: the code used. The rul… · Both sides need `MIN_JUEGOS` (3) distinct games… · The colour of the name · Every painted name goes through `nombreHtml(uid,… · One stylesheet, no repaints · Contrast is per background, via `--tn-*` vars · The coins tab explains itself · Mascotas spends coins and pays none · - `mascotas/a` adoptions: the first one *written… · - `mascotas/r` gifts: 500, content from `Mascota… · - `mascotas/p` gift pieces (event `mp`, `ORDEN`… · - `mascotas/c` purchases: · Batalla de Rock boxes · Desafíos de plantilla · Super chats · Cacerías de récords · Pro Kingdoms' Pase del Reino
