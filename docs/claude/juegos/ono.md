# ONO (called UNO until December 2026) — notes for Claude

**Only the visible name changed.** UNO is a trademark, so the page says ONO
(and Sin piedad, Todo comodín, Mentiroso for No Mercy, All Wild, Liar's), with
its own logo and card drawing. Inside, the id is still `uno` and the modes
`nomercy`, `nomercyx`, `allwild`, `liar`: saved rooms, ranks, logros, coins and
the Firebase rules hang from them, so **never rename those**. The visible name
is `NOMBRE_ONO` + `logo()` in `ono-cartas.js` and `JUEGOS.uno.nombre` in
`motor.js`. Below, the English mode names are the ids'. Searching «uno» must
still find it (`buscador.js`, tested).

Screen: `colabtex/src/juegos/ono.js` (+ `ono-mesa.js`, `ono-cartas.js`, `ono-estilo.js`); reducer in `colabtex/src/juegos/motor.js`. Room game of Juegos. The shared architecture (move log, `reducir`, rooms, fin cartel, votes, sound) is in `colabtex/src/juegos/CLAUDE.md`; logros/coins/ranking wiring in `docs/claude/juegos/perfiles-y-economia.md`.

**ONO (`uno`) has five versions over one reducer** (`redUno`, `MODOS_UNO`:
`clasico`, `nomercy`, `nomercyx`, `allwild`, `liar`), chosen when the room is
opened and stored in `modo` like Flip 7's. The problem is the usual one here
with no server — every hand secret, nobody choosing what they draw — and it
is solved by four pieces (the long version is the comment above `MODOS_UNO`):

- **Every player draws from a deck of their own.** Card number k that `u`
  draws is `mazo[H(sem, sal, mezcla, k) mod largo]` (`cartaUno`): their
  private seed from `misPartidas/<uid>/<pid>/sec`, as in cartas, Flip 7 and
  cacho, and a `mezcla` nobody knows until the game starts. It is sampling
  with replacement from the version's box, so the proportions are the box's
  and the deck never runs out. The mezcla comes out of a commit-and-reveal
  start: the ficha carries `hcad = H(arr)`, each screen sends `arr` by itself
  (`{t:"k"}`), and the mezcla is the hash of all of them — so nobody can shop
  for a seed with a good hand.
- **The reducer only knows how many cards each hand holds.** It also keeps
  `ops`, a list of what happened to each hand (drew n, played this, discarded
  that colour, swapped), and each screen replays it with its own secret to
  know what it holds (`repasaUno` → `manoUno`). Everyone else is card backs.
- **What is not shown is promised with a hash or sealed.** Liar's face-down
  cards are played as `H(carta + ":" + sal)` (`tapaUno`, codes starting with
  `~`), and hand swaps — No Mercy's 7 and 0, All Wild's forced swap — travel
  as **sobres**: the hand encrypted with a Diffie-Hellman key between the two
  players (RFC 3526 group 14, public key `pk` in the ficha, private key
  derived from the seed so the audit can check it). The reducer waits for
  every envelope (`espera.k === "sobres"`) and applies them at once, which is
  what the 0's rotating hands need.
- **At the end everyone reveals `{t:"s"}` and `auditaUno` replays the whole
  game with every hand visible**: each card played was in the hand, the
  draw-until-playable stopped where it should, the answer to a +4 challenge
  was true, each envelope held the real hand. A liar is named in red, as in
  Flip 7. The price, said aloud in the code: whoever opens the console can
  compute what *they themselves* would draw next — their deck is theirs.
  They cannot change it, nor see anyone else's.

What the screen sends by itself, without asking — the start key, the
envelopes, the answer to a +4 challenge, the face-down card when doubted — is
exactly what only that browser can send and the whole table is waiting for;
`ono.js` has the same heartbeat (`LATIDO_MS`) and write timeout (`ENVIO_MAX`)
as Flip 7 and cacho for the same reasons. `est.debe` says who owes something
now (it can be several: the No Mercy + expansion coin toss, the envelopes),
and `meToca` reads it. Three versions add a way out besides winning: in No
Mercy a hand that reaches `UNO_TOPE` (25) is **eliminated** (`elim[u]`, its
count set to 0 on purpose so the seat reads empty), and the last one standing
wins with `motivo: "piedad"`; otherwise it is `motivo: "uno"`. Forgetting to
call ONO leaves `olvido` set until the next player acts, and anyone can
`{t:"pilla"}` in that window for two cards. The history is written in the
second person for the viewer (`verbo`, `ati`: «duda de ti», never «de tú»).
`tests/uno.test.cjs` plays robot games in every version to the end and
through the audit, and checks that the audit catches a card that was not in
the hand, a forged envelope and a short draw-until-playable, and that a false
start key does not start the game. It also checks the names and that every card code has a drawing.

**Four modules, one job each.** `ono.js` decides *what* is told (hand, turn,
history); `ono-mesa.js` knows *how it moves* and nothing about rules;
`ono-cartas.js` draws a card (SVG glyphs, so it is sharp at any size);
`ono-estilo.js` injects the CSS, all under `.jg-ono`/`.on-*`. The old
`.jg-uno`/`.jg-un-*` rules in juegos.html now belong to **Presidente and
Spicy**: do not use them here nor delete them as leftovers.

- **The table is CSS 3D with a projection we know.** `.on-plano` is tilted
  under `perspective: 1200px`; `proyecta` goes plane → screen and `deFrente`
  back, so a card leaves from exactly where the hand drew it. What flies lives
  in a second plane (`.on-aire`) with the **same** transform, above seats and
  hand: change the tilt or the perspective in one and cards land off the pile.
  No WebGL on purpose: up to 10 players on a phone, and lobby-size bundle.
- **`mide()` is the only place that sizes the table** (`chico` ≤ 620 px wide,
  `bajo` < 480 px tall = phone lying down). It must get the hand's height
  (`mh`), which is also `--mh` and, for the floating chat in fullscreen,
  `--on-mano`.
- **The state arrives at once but is shown on time.** The top card, the cloth's
  colour, the direction and everyone's count change when the card *lands*, not
  when it was played: `porCaer` (cards still in the air) and `pend` (counts
  still to come). Anything new painted from `est` must ask them, or it spoils
  the flight (this happened with the first card's colour and «Salió X»). When
  `quieto()` (hidden tab, reduced motion) nothing flies and all is shown at once.
- `animaSucesos` tells the new `hist` events on a timeline; `ocupado()` is true
  while something flies, so `pintaFin` never covers the winning card.
- **The hand is keyed** (code + repetition), never repainted whole: pointer
  gestures need the same element from press to release. Tap plays; dragging
  towards the table throws it from where the finger let go; on touch, sliding
  along the hand lifts each card and the next tap plays it. The button stays
  put and the card inside moves, or hover flickers.
- **Colour is never alone**: each has a figure (● red ▲ yellow ■ green ◆ blue)
  on the cards, the table sign and the colour wheel.
- The table is always dark, in both themes; no `data-tema` twin on purpose.
- Fullscreen: `uno` is in `SIN_AJUSTE`; the rules are the `html.jg-inm` block at
  the end of `ono-estilo.js`. `.jg-partida-layout` needs `align-items:stretch`
  there or the game gets width 0 (blank screen).

**No Mercy's roulette is played by its victim**: the victim picks the
colour (not whoever threw the card) and then draws one card at a time with
the button until that colour comes out.
