# «La Ofrenda» — the Balneario's mission

Asked for by Pía (Dec 2026): almost the point of the map, at the level of a Call of Duty: Black Ops 3 easter egg, with something animated at every step, steps that force other steps, one step escorting an egg like TF2's cart, and the match over when it is done. **Do not put the solutions in the manual** (`reglas.js` only tells the cart's rules and the reward).

Then Pía asked for two things that must stay: **the cart is one step of seventeen, nothing else revolves around it**, and a **sinister, disconcerting story** where the egg is a tender baby that stands for evil.

Story: every last night of summer the town gave the sea an egg, and the first one grew into the Queen. Thirty years ago the captain (now the Admiral) refused: he took the lenses out, silenced the siren, hid the egg and nailed the Queen in place, because while she is there "the other thing" cannot pass. Don Anselmo drowned the first night; the kind voice on the loudspeakers is that thing, using his. Everything that attacks is trying to **stop** the delivery. You deliver. What hatches is a sweet baby whose eyes turn round.
- The voice is never a villain openly: it is warm, and slips (knows too much, is glad, forgets it is Anselmo). It gets stranger with progress (`VOZ.raro`). Lines with no speaker are the thing itself.
- No text outside the match gives the twist away (manual, Novedades, coins, album).

| File | What |
|---|---|
| `js/mapas/balneario-mision.js` | places, times, lives, the empty state, `objetivo(E)` (the line at the top right). Pure |
| `js/balneario/mision.js` | the rules, `Marea`, run by the frame that directs inside `Direccion`. Pure |
| `js/balneario/marea.js` | `MareaVista`: what each frame draws, plays and says; the scenes; the end |
| `js/balneario/{prendas,tentaculo,reina,escenas,voces}.js` | props, arms, the Queen, camera shots, Anselmo's lines and the synth sounds `mq-*` |
| `colabtex/yemas3d/reina.py` | sculpts the Queen, the arm and the egg |

State: `E.mq` (`misionVacia`), all of it in `zb`, so another frame can take over mid-step. `E.mi` keeps bottles, bells, harpoon and the Centella. News travel as `['q', what, ...]`; what is shot at (blisters, eyes, sockets, the harpoon) arrives as `p:blanco:<id>:<damage>` with no reply.

1. **Lighthouse.** Power. Lens 0: the hotel safe, three dials, numbers painted with glowing algae at one of two places each. Lens 1: 16 kills near the pool. Lens 2: six hits to the eye that jumps between mirrors (the flashlight dies there: its reflection blinded). Hold the lamp 60 s; the Admiral.
2. **A bolt.** Three bottles, three bell songs (3, 4, 5 notes; a mistake brings crabs), an arm that guards the harpoon (its three blisters in a row or it heals), 40 s at the lightning rod cutting the leaks, two parts, the bench. Without the Centella the siren is mute.
3. **The cart** (`f: 2`, its only push). ~135 m of rail, faster with more people, stuck with enemies on it, rolls back to the last stop if it breaks. An ambush and two arms on the pier. Three times (half the pool kills, the last mirror, stop 2) every drowned freezes and stares for a moment (`callan`, state `mira`).
4. **The Queen** (`f: 3`, `re.fa` 1–4): four arms; dazzle her with the booth spotlights and hit the eye; the harpoon in thirds with waves and ink. With her free (`fa: 4`) enemies stop coming, the cart goes to the shore **by itself** (`camina`) between rows of drowned that only look (`testigos`), and you hand it over. `f: 4` the ending (31 s: birth, the eyes turn at `VUELTA`, the Queen sinks, the radio booth, the morning after with a black sun), `f: 5` over.

- Between siren and end `d.fase` is `'marea'`: **no rounds**, `llueve` keeps enemies coming every `LLEGAN[n]` s. A robot that kills 0.6–1 per second crosses alone in 4–6 min and breaks the egg once or twice; with two or more, 2–3.5 min. Measure again after touching those numbers.
- During a scene (`escena()`) nobody bites or is bitten, and each stage revives whoever was out.
- The egg is one more prey (`presas`) only in `f: 2`, under the uid `huevo`: its bites must never reach the network (`traga`).
- **Finishing**: at `f: 5` each frame waits 3 s; alone it calls `termina()`, in a room the director writes `marea` (anyone does if it left). `cobraMarea` in `juegos-main.js` then writes `mareas/<uid>`: 10,000 coins the first time, 1,000 after, once per Chile day, rooms only.
- Lights cannot be added after loading: everything glows by material or with `fx.luz`.
- To look at a step in the browser set `__y2.juego.E.mq` by hand with `manual = true`; draw few frames.
