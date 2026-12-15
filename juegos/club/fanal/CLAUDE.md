# FANAL — notes for Claude

Solo Club game of Juegos. Shared club rules (anti-cheat proof, castigo, modo celular) are in `juegos/club/CLAUDE.md`; logros/coins/ranking/champion-frame wiring in `docs/claude/juegos/perfiles-y-economia.md`; music and volume in `juegos/audio/CLAUDE.md`.

**FANAL (`juegos/club/fanal/`) is a Solo Club game too**, a Space Invaders
retold as a lonely voyage: you carry the last light (a lantern on a boat)
through the night towards «el Alba», and the invaders are moths drawn to
it. Plain files, no build (`?v=fanal-N` on its five scripts and its
stylesheet): `relato.js` (every text: the per-jornada log, the 25 letters
the Mensajera carries, the revelation, the three endings, the endless «ecos»,
the taller and the augurios),
`motor.js` (pure: jornadas, difficulty, points, the pulse judgement, the
progress merge), `sprites.js` (pixel art), `musica.js` (a procedural
music engine) and `juego.js` (the screen). The first four are UMD and run
in Node, so `tests/fanal.test.cjs` covers them without a browser. The
story is 20 jornadas in ten acts, **one wave and one boss per act** (odd
jornadas fight the swarm, even ones the boss): the first part (enjambre,
niebla, oscuro, alba; 1–8, la Nodriza, el Faro Ciego, la Esfinge, the
lumbres and el Alba), «la otra orilla» (los cascos, la seda, la hoguera;
9–14, el Casco, la Crisálida, la Hoguera) and «lo alto» (la marea, el
firmamento, el cenit; 15–20, la Luna, las Siete Hermanas, **el Sol**, the
last one). Internally the later acts are 6–11 (5 is the endless;
`ROMANO_ACTO` shows them as V–X). After the Sol the same run turns endless
(21+, `CICLO_SINFIN`), cycling the nine fighting acts in blocks of two
(wave + boss), the bosses in **phase 2** on the first lap, **phase 3** on
the second, **phase 4** on the third, **phase 5** on the fourth, **phase 6**
on the fifth and **phase 7** from the sixth on (`fase`, `faseDeVuelta`,
`FASE_MAX`, `VIDA_FASE`; boss jornadas 22–38, 40–56, 58–74, 76–92, 94–110,
112+). **There is one mode and no checkpoints**: every
travesía starts at jornada 1. But it can be resumed: `guardaPunto` stores
`prog.punto` (with the proof so far, `ver`, the upgrades and `perdidas`, a
flame lost mid-jornada that is re-applied on resuming) at the start of
every jornada and after every hit, and «Seguir la travesía» rebuilds the
state from the proof (`retoma`). Losing every flame or «Terminar la
travesía» sends the result and clears it; «Nueva travesía» with one saved
first sends that one. Things that matter:

- **Delayed things run on a game-time agenda** (`programa`/`corre`), never
  `setTimeout`: a pause right after the last moth used to start the transit
  under the pause panel, and a timer from a run that had died opened the
  game-over screen over the next run. The agenda stops in pause and drops
  whatever belongs to another run.
- **Every attack is announced.** The Faro's beam sweeps a *sector* marked
  by two dotted lines (it used to sweep the whole screen faster than the
  boat can row, so only a wreck could save you); wrecks cast shadows that
  block it. The Esfinge marks a dive's column and the only gap of its dust
  wall, which shots cannot break.
- **Categories**: `club-fanal-travesia` (points, capped at 1 000 000 000 —
  it was 1 000 000 until oct. 2026: long runs passed it (the test robot
  has 4.7 M at jornada 112), the
  table filled with ties at the cap, a tie only enters with a shorter time
  and longer runs take longer, so nothing new was saved; the verifier still
  accepts an exact 1 000 000 from a cached game when the proof is above it,
  `TOPE_VIEJO`; coins stay capped at 1 000 000 points) and
  `club-fanal-jornadas` (the furthest jornada completed: 8 is the Alba, 14
  the Hoguera, 20 the Sol). `club-fanal-sinfin` only keeps the marks from
  before proof version 4 (shown as «Sin fin (hasta oct. 2026)»; the rules
  still accept it, so they needed no change). `jornadas` is only sent when it
  improves, because every result counts as a club play and pays coins —
  improves **the cloud row** (`mejoraJornada`, from `club-tabla`; same jornada
  with less time also counts), not the local record: a local best raised by
  a run the cloud never stored (rejected, too big before v5) used to block
  every later honest run below it. Guests and offline fall back to local.
  **The top is the jornadas table** (since oct. 2026): the game's own panel
  (`Club.category("club-fanal-jornadas")`, «jornada N» in `conexion.js`) and
  the first option in the Clasificación (`ranks.js`). Ties go to the shorter
  time, as in every club table. Points still have their own table
  (Travesía). The champion frame already went to the n.º 1 of *any* FANAL
  table (`campeones`), so it did not change.
  Ten logros (`deMarca`), coins (the jornadas record pays like BBTAN's
  rounds, `monedasFanal`: jornada n pays 5n + 5 up to 250 from the 49th,
  nothing past the 160th — 220 for the Alba, 1150 for the Sol; and 1
  per 1000 points up to the cap), the
  `tfanal` champion frame, the Discord podium and the manual are wired
  like Sudoku Arcade's. Read letters, the endings seen, the saved travesía
  and local records travel as one blob in `users/<uid>/club/fanal`
  (`Club.guardarPartida`, merged with `mezclaProgreso`). The `soloRanks`
  and `clubJugadas` regexes were widened, so the rules must be
  re-published.
- The log and the revelation are written as whole lines and revealed with
  CSS, never letter by letter: `i18n.js` would translate every fragment.
  `window.__fanal` (`salta(n)`, `sigue()`, `estado()`, `mundo()`,
  `brasas(n)`, `taller()`, `prueba()`…) drives the game from a script,
  which is how the story and the bosses were played through in Chromium.
  The proof is version 4: one mode, always from jornada 1 (`docs/antitrampas/fanal.md`);
  any change to it must bump `club-N` in `solo/club.js`. **A long proof
  travels packed as version 5** (`FP.ajusta` → `empaca`: `J` as LZW text in
  `Z`/`zl`, ~8× smaller) once it passes `EMPACA_DESDE` (150 000 chars),
  because everything that stores a proof caps it at 200 000 and runs past
  ~90 jornadas no longer fitted. `rehace` reads both through `jornadasDe`;
  anything new that reads a proof's jornadas must use it too, never
  `prueba.J` directly. The saved travesía packs its `pr` the same way
  (`prDelPunto`, cached per jornada; `pruebaGuardada` unpacks it, since
  `P.prueba` keeps appending).

**Guest destacado.** Playable without an account; a guest's score is saved
if they sign in afterwards, and the game adopts what it left under the
`invitado` account through `Club.deInvitado` (`docs/claude/juegos/salon.md`).
Its proof may carry `u: "invitado"` for any owner (`DE_INVITADO`).

## More detail: `CLAUDE-DETALLE.md` (not auto-loaded)

These parts were moved to `CLAUDE-DETALLE.md` next to this file to keep the context small. Never Read it whole: `grep -n` a word from the list, then Read just that part with `offset`/`limit` (`grep -n "^#" CLAUDE-DETALLE.md` lists every section). New delivery notes and long explanations go there; this file keeps only what every edit needs.

- Brasas, the taller and evolutions
- Augurios: every jornada is a bit harder, and it says why
- The other shore has its own mechanics, none of them in the proof
- Lo alto
- Rigor starts in phase 6 and has no ceiling
- Phase 7, «la de oro»
- Phases 2 to 6 have their own model and their own ability per boss
- The counter «✦ luces» is the twist made visible
- The light is layered and pixel art too
- The music keeps the clock

## Pantalla completa del Club (⛶ común)

FANAL sets `<html data-pleno-ajuste="no">`: the common ⛶ (`conexion.js`) does
not zoom it. Instead `html.club-pleno:not(.club-inm)` in `estilo.css` reuses
the phone-mode idea: scorebar on top, the 3:4 canvas at the full remaining
height (`(100dvh - 92px) * .75`), and with a finger (`pointer:coarse`) the
`.tactil` strip floats at the bottom on both sides of the narrow canvas.
