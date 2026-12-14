# PRODROP — notes for Claude

Card-pack opener inside Juegos. Coins it spends are computed in `colabtex/src/juegos/monedas.js` (`docs/claude/juegos/perfiles-y-economia.md`). Shared architecture in `colabtex/src/juegos/CLAUDE.md`.

**PRODROP is a card-pack opener paid in coins** (`juegos/prodrop/`, its
own document in an iframe like Clue: `index.html`, `style.css`, `app.js`,
the webp cards in `cards/<rareza>/` and `cards/componentes/<tema>/`, `revela.js` (the
reveal animations), and `motor.js`, UMD on
`ProdropMotor`, shared with the page and the tests). `#cartas` (tab 🃏
Sobres) mounts it full-window (`html.jg-prodrop`, like sortEm), and
`colabtex/src/juegos/prodrop.js` (`crearProdrop`) is the postman: it sends
the account (`datos`: saldo, packs, graded, exhibited) whenever it changes
and does the three writes the frame may ask for (`comprar`, `graduar`,
`exhibir`), one at a time. The frame never touches Firebase. Plain files,
no build: bump `?v=pd-N` on its two scripts/stylesheet and in `prodrop.js`.
The cards are real people (teachers), served from the public repo like any
other file of the site. Things that hold it together:

- **Three collections; four packs on sale** (`COLECCIONES`; Fútbol below): **Profes** (`profes`,
  17 people x 10 variants = 170, Star Wars being the tenth, epic) and
  **Componentes** (`comp`, 25 components x 11 themes = 275: realista,
  bioware, esquemático common; pixelart, void, bélico rare; halloween,
  dieciochero, arcano epic; quemado and navidad legendary). The opener asks
  which pack first (`eligeSobre`, phase `elige`), and «Cambiar sobre» goes
  back to it. **The collection is the first letter of the pack key**: the
  postman writes `p` or `c` + the push key (`fb.comprarSobre(uid, p, pre)`,
  same for `sobreGratis` and `rerollCartas`), so no rule changed (the key
  regex already allows it) and the buyer still cannot pick the contents.
  `poolDe(key)` picks the cards: `c` the components, `p` all 170 profes,
  and a key with no prefix (every pack written before collections, and
  whatever a cached old opener writes) the first `LEGADO` = 153 cards, so
  **every old pack and re-roll rebuilds exactly as before** (new cards are
  only ever appended to `CARDS`, never inserted). Inside a rarity the
  card is uniform as before, unless the pool has weights: `peso` is 3 for
  quemado and 1 for navidad, so one components legendary in four is a
  Christmas one (`elige`, and `probabilidad(...).exacta` divides by the
  pool's weight). A re-roll's ten inputs must all be of its key's
  collection (`economia` checks it; no prefix means profes), and the new
  card comes from that collection. Each collection numbers its own cards
  (`num`, N.º 12/275), the collection view has a tab per collection with a
  section per variant or theme, and the market filters by collection.
- **The Serie 01 (Profes) is only for the admin's list** (`prodropSerie1/<uid>`
  = `{at, por}`, written from the panel's «Serie 01» tab, readable by anyone
  signed in because trades need the other side's answer). For everyone
  else the collection does not exist on any screen. **It is view-only**:
  `economia()` never reads the list, so leaving it loses no card, coin or
  spend, and coming back shows everything again. One filter does it:
  `prodrop-cartas.js` holds the list and the viewer (`fijaSerie1`, set by
  `juegos-main.js` from `fb.watchSerie1`; until it arrives nothing of the
  series shows) and `copia()` returns null for a hidden collection, so
  exhibited cards, drops, both card tables (`total` is `totalVisible()`),
  `cifras` and the market's `fichaCopia` all follow. A copy's collection is
  read from its pack key (`coleccionDe`: no prefix is profes), never
  rebuilt. A Serie 01 card only trades between two accounts that both see
  it (`gente`, `puedeProponer`, the composer), and a trade naming one does
  not exist for a viewer who cannot see it. The postman sends `serie1`, and
  filters `mias`, `sobres`, `ofertas` and `exh`; it refuses buying a hidden
  pack (also an old opener's prefix-less one) and keeps hidden exhibited
  cards when the frame saves its list. The frame (`fijaColecciones`) drops
  the chooser, «Cambiar sobre», the collection and re-roll tabs and the
  Profes paragraph of the odds (`.solo-serie1`) when only one collection is
  left. A change of list re-sends `datosP` as a new object
  (`alCambiarSerie1`), which repaints every view. The images are still
  public files of the repo: this hides, it does not lock.
- **A pack is derived, not rolled.** `cartas/s/<uid>/<push key>` = `{at,
  p}`, and the rule demands `at === now`. The five cards (and each one's
  hidden grade and wear seed) are `sobre(uid, key, at)`: SHA-256 of that,
  seeding xoshiro128**, with integer weights (ten-thousandths for rarity,
  thousandths for grade), so every browser rebuilds the same pack. The
  buyer cannot pick the server's millisecond, so cannot pick the contents,
  and anyone can verify anyone's legendary. The grade was decided at
  purchase; grading only reveals it.
- **Odds** (`TIERS`, `GRADE_W`, `DIOS`): 80 / 17.4 / 2.4 / 0.2 % per card,
  the fifth card rare or better, and 2 % god packs (five epic or better, at
  most one legendary: after the first legendary the rest are epic).
  `ESPERADO` is the exact expected count of each rarity per pack, and
  `probabilidad(id, g)` is what grading announces: a card of this rarity
  or better with this grade or more, per card and per pack, plus this
  exact card with that grade. `tests/prodrop.test.cjs` simulates 60 000
  packs against those numbers.
- **Prices live in the rule too.** `p === (now < 1791169200000 ? 50 : 80)`
  (launch price through 4-10-2026, until 5-10 00:00 Chile, `PRECIO.promoHasta`) and
  grading `cartas/g/<uid>/<key>/<i>` = `{at: now, p: 100}`, only for a pack
  that exists. Both write-once, never deleted: they are the spending. The
  test pins the rule's timestamp to the motor's.
- **Packs, gradings and re-rolls before the economy cierre live in
  `archivo/`** (`docs/claude/juegos/perfiles-y-economia.md`): `e.sobres`
  keeps only packs with a live copy (marked `cierre: true`), and packs
  opened are counted in `e.cierre.est` per collection (`cifras`,
  `topColecciones`). The grading rule accepts a pack that is archived.
- **Everything that moves coins or cards is one replay: `economia(datos)`**
  (monedas.js, memoised per `datos` object). It walks, in server-time
  order (ties: pack, grading, listing, withdrawal, sale, trade), packs
  (`cartas/s`), gradings (`cartas/g`), market listings and sales
  (`mercado/o`) and accepted trades (`mercado/t`), and produces who owns
  every copy (`dueno`), which copies are graded or listed, which packs are
  valid, and per account `gastadas`, `cobradas` and `parada`. A copy is
  named `<origin uid>~<pack key>.<i>`: the pack (so the card, its hidden
  grade and wear) belongs to whoever bought it, the copy can change hands.
  `monedasDe` = earned from games (`ganadoDe`) + `cobradas` − `gastadas`.
- **The balance can never go negative, and nothing is bought without
  money.** The rules cannot add up what was earned, so they cannot refuse
  an unfunded write from a modified client; the replay does not trust the
  writes instead. A spend (pack, grading, market purchase) counts only if
  the account is not stopped and the balance covers it; the first one that
  does not fit is void (what it bought does not exist) and **stops** the
  account from there on: none of its later actions count until its
  earnings cover the gap. Stopping, rather than skipping, is what keeps
  the accepted set growing monotonically as earnings grow. A void sale
  leaves the card with the seller and closes the listing (`impaga`). On top
  of that the frame disables the buttons and the postman re-checks every
  action against the complete read (`watchLogros` sets `completo` once all
  six nodes arrived), one at a time, so an honest client never writes an
  unfunded spend. Honest screens never offer listings or trades with a
  stopped account, which is what keeps a stopped account's later
  un-stopping from rewriting anyone else's history.
- **A free pack every 6 hours** (`p: 0`): written together with
  `cartas/gratis/<uid>` = `{at, k}` in one multi-path update; the rule on
  `gratis` demands 6 h since the previous one and that the pack it names is
  this `p: 0` pack, and the rule on the pack demands that `gratis` names it.
  The replay re-checks the spacing (`proximoGratis`).
- **The collection comes from the replay**, not localStorage: the postman
  sends `mias` (copies owned now, including bought or received ones), the
  active listings, my sales and trades, and the cards of everyone else for
  the trade composer. The pack being opened stays out of the collection
  (`abriendo`) until the summary; a pack bought and not opened is
  remembered in `localStorage` (`prodrop.pendiente.<uid>`) and resumed.
## Posiciones de los futbolistas

- Cada futbolista tiene una o dos posiciones (`M.POSICIONES`, `"DC/EI"`; la primera es la principal): LD, LI, DFC, MC, MD, MI, ED, EI, DC y POR. Salen de EA FC (`alternatePositions` de la misma API de ratings): CDM/CM/CAM = MC, RB/RWB = LD, LB/LWB = LI, ST/CF = DC; se queda la principal y la primera alternativa de otro grupo. `c.posiciones` está en la carta y `c.pos` (línea POR/DEF/MED/DEL) es la de la principal. **No afecta a los sobres** (la rareza sale de la media). Los RM/LM de EA van de extremo cuando la web del club los pone de delanteros.
- `M.ajuste(casilla, posiciones)` → `{nivel: ok|incomodo|mal, pen}`: la cancha de los desafíos lo muestra (anillo verde/amarillo/rojo y «!» o «✕») y `retos.js` lo usa para el castigo.
- Un jugador no puede estar dos veces en el once: en el selector sale con su casilla y, al elegirlo, se va de ella y pasa a la nueva.

## More detail: `CLAUDE-DETALLE.md` (not auto-loaded)

These parts were moved to `CLAUDE-DETALLE.md` next to this file to keep the context small. Never Read it whole: `grep -n` a word from the list, then Read just that part with `offset`/`limit`. New delivery notes and long explanations go there; this file keeps only what every edit needs.

- Fútbol
- Two football packs
- Old football packs keep working
- Adding teams to the football catalogue
- Bayern Múnich
- Chile, Argentina, the MLS and Saudi Arabia
- Mbappé · Dictador
- FIFA Pro World 11
- Leyendas
- FC 27 ratings, new rarity bands and the Atlético
- Salón banner
- Special cards
- «Especial» is a displayed rarity, not an engine tier
- Football menu
- Collection search
- The football collection goes by club
- Football re-roll
- The football menu scrolls
- Local test page
- The football pack covers are fixed
- «Sobres de Fútbol» is its own menu
- «Mi plantilla» (the profile's football squad) was removed
- Football walkout
- Reveal animations are per collection and rarity
- The market left the frame
- Visor mode
- Trades
- Grading
- One, two or three packs open together
- Re-roll
- Re-roll v2
- Exhibited cards
- The Clasificación's Cartas tab is per collection
- Últimos drops
- Desafíos de plantilla (reto semanal, mejor plantilla y álbum de clubes)
