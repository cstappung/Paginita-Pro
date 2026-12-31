# ¡Canta, Pollo! — notes for Claude

Room game of Juegos (id `cantapollo`, 2 to 4) plus a practice against bots.
The shared architecture is in `colabtex/src/juegos/CLAUDE.md`; logros and
coins in `docs/claude/juegos/perfiles-y-economia.md`. Asked for by the owner
in Dec 2026: an interrogation game that is «very very funny», exaggerated,
irreverent Chilean humour, 3D, soft characters like Gang Beasts, **and very
good animation above all**. When adding anything, that is the bar.

One player is the chicken («el pollo»), who knows three things (what was
stolen, where it is, who helped). The others are detectives: they take turns
asking yes/no questions, hit the chicken with silly tools, shout «¡Chamullo!»
when they think it lies, and accuse. Everybody sits in the chair once.
A second suspect at the same time was proposed and left for later.

## Files

| File | What |
|---|---|
| `js/casos.js` | The cases: 3 categories × 6 cards × 5 questions, `si: "10110"` |
| `js/motor.js` | UMD `CantaPolloMotor`: the whole game as a pure reducer |
| `js/bots.js` | What a bot would do now (`decide`), reading only what that seat can see |
| `js/cara.js` | The «cara de palo» minigame (spirit level), pure |
| `js/mesa.js` / `js/red.js` | The two connections, same contract (header of `mesa.js`): practice / room iframe |
| `js/cuerpo.js` | The soft bodies: one skinned mesh, springs, `pose()` |
| `js/escena.js` | Room, lights, camera (`E.plano`), particles, `aPantalla` |
| `js/objetos.js` | Props and costumes |
| `js/teatro.js` | Who is on stage and the timeline (`G.a`, `G.en`, `G.pon`) |
| `js/gags.js` | One function per scene (32), `DURA`, `MARCAS` |
| `js/sonido.js` | Everything synthesized, no files: 97 effects and the bass line |
| `js/iconos.js` | Each tool and maña drawn once from its 3D model, as a sticker (`COSAS`) |
| `js/manos.js` | Playing with the hands: touching the chicken, dragging and throwing, no rules in it |
| `js/main.js`, `estilo.css` | The screen: notebook, table, answers, notices, menus |
| `colabtex/src/juegos/cantapollo.js` | The room postman: `limpia` whitelists each move, signs it and dates it |

No build step: plain files, three r160 from `../hero/vendor/`. The `?v=` of
all of them (importmap included) is one hash of the folder, written by
`stamp-version.js`: after an edit, `npm run build`.

## Engine

- **`hechos` is the list of things to show**; each has `ini` and `ms`, and
  `ocupado` is when the last one ends. Moves are refused while the stage is
  busy (400 ms of grace) and `plazo` always counts from `ocupado`, so nobody
  loses time to an animation.
- **`ms` in the engine and `DURA` in `gags.js` are the same number.** A test
  compares them. Change both.
- Deadlines: anyone sends `{t:"cierra", r, k, e}` after `plazo`; `k` counts
  stages, so a late one does not close the next. `red.js` does it by seat
  turns (`RELEVO`), so a closed tab never stalls the room. `at` is the server
  clock, enforced by `database.rules.json` (±8 s list).
- **The secret comes from the chicken's private seed** (`secretoDe`), so
  nobody else can compute it. What only it knows (`fue`, `pista`,
  `veredicto`, `confiesa`) its screen answers alone through `autoPollo`; at
  the end the seeds are revealed and `auditar` replays it. Lying in a normal
  answer is the game; lying in one of those is flagged with the name.
- Look tools up with `tiene(GOLPES, g)`, never `GOLPES[g]`: a move with
  `g: "constructor"` got through once.
- A case must split: in each category no two cards with the same `si`, each
  question true for 2 to 4 of the 6, no repeated emoji. The test checks it.
- Balance (robots, 250 matches): the chicken sings about 65 % of the rounds.
  After touching a number, run the robots test.

## Stage

- **Write a scene only on the timeline** (`G.a(second, fn)`,
  `G.en(second, length, fn(k))`), never `setTimeout`: slow motion, the cover
  recorder and the tests all drive the clock by hand.
- In one tick, tweens that end run **before** the acts of that moment;
  otherwise the last tween frame overwrote the act (the chicken stayed in the
  ceiling).
- What a scene adds with `G.pon` goes away with it. What must last the round
  goes through `T.danio(kind)`; list it in `MARCAS` too, for whoever comes in
  late and skips the scene.
- The screen paints `vis`, not `est`: `vis` stays on the previous state until
  the stage is free, so the folder never tells the ending before the scene.
- Arms stretch like rubber to whatever `c.mano("L", vector)` asks (up to 3×);
  the vector is kept by reference, so a moving target is followed.
- `en(o, x, y, z)` **resets the rotation** when no angles are given: a bread
  roll stood up on its end for it.
- Increments per frame use `G.dt`, never a constant: at 120 fps everything ran
  double. A faint is `G.desmaya(t, c)`, sideways (forward faints foreshorten).
- When a scene ends, everybody walks back in .34 s (`acomoda`); do not snap.
- Look at a new scene from the left, with 1 and 3 detectives and in portrait:
  somebody covering the chicken is the usual mistake.
- The body never bleeds and nothing is gory: bumps, cream, footprints.
- Weak machines: `cuadro()` drops the resolution after 45 slow frames.

## Screen

The owner asked (25 Dec 2026) that it **not be a panel of buttons**. The rule:
what is done to the chicken is done on the chicken.

- Touch the chicken: a slap. Tools are objects on a table (`#mesada`): drag or
  flick them to it; a first tap lifts one and says what it does, a second one
  (or a tap on the chicken) throws it. The chicken answers with speech bubbles;
  «¿le crees?» is a card pushed to one side (`.juicio`). Every gesture has a
  tap and a key too (0–9, ← →, S N L).
- **The canvas takes the whole window** and the notebook (`#carpeta`) lies on
  top: at the side, or as a bottom sheet in portrait (`alta`). `Z` in `main.js`
  is the free rectangle; `E.ventana` frames for it, `--vw` and `--sobra` place
  the rest. Clamp anything new to `Z`, not to the window.
- The sheet comes down and the table goes away (`.funcion`) while a scene
  plays. It only opens by itself for the last word; `aMano` is what the
  finger decided, forgotten on each change of stage.
- There is no «accuse mode»: photos can be marked at any time (`sel.trio`) and
  with three the red button appears, which asks for a second tap.
- `mesada` is repainted while something is being dragged: `manos.js` remembers
  ids, never elements.
- The cream covers the answers but never the top bar: mute must stay visible.
- Dark mode follows the parent page (`data-tema`) or `jg.tema`.
- `ocupado(true)` holds the room's final card until 7 s after the frame's own
  prize screen; the postman lets go after `OCUPADO_MAX` anyway.
- The room plays no song of its own here (`PROPIAS` in `sonido.js`): the
  music lives in the frame, with ♫, and the volume in `[data-volumen]`.
- For screen tests: `globalThis.CantaPollo` (`prisa`, `T`, `E`, `est`,
  `practica()`).

## Adding a tool

`GOLPES` in the engine, its scene and `DURA`/`MARCAS` in `gags.js`, its sticker in
`iconos.js`, sounds in `sonido.js`; then `tests/cantapollo.test.cjs`, the count in the Novedades
slide and in `reglas.js`. The cover is recorded from the real stage:
`npm run portadas -- cantapollo` (`portadas/guiones/cantapollo.cjs`).
