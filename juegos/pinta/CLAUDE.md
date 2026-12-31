# La Pinta — notes for Claude

Room game of Juegos (`pinta`), 2–10 players: tag on the rooftops, first person, moving with the hands. **An original game**: the genre (tag + arm locomotion) is shared with others, but the name, the titíes, the maps, the paint theme, the modes and the sounds are ours. Keep it that way: do not add another game's characters, maps or look.

- `js/motor.js` (UMD, pure, runs in Node): solids as signed distances, the body (a sphere), the hands, bots. `js/mapas.js`: the two maps as data; what is drawn is what is touched (`adornos` are not). `js/escena.js` paints a map merged by material; `js/titi.js` the characters; `js/sonido.js` the synth; `js/juego.js` the screen.
- three.js is the copy in `juegos/hero/vendor/`. After editing any file here bump `pinta-N` in `index.html`, in the imports of `juego.js` and in `SRC` of `colabtex/src/juegos/pinta.js`.
- **Two locomotions, one body.** `paso` (keyboard, touch, pad): a held hand grabs what you look at, pulls you just above itself and launches you on release. `pasoVR`: the hands are the controllers; a planted hand never moves, so the body moves the opposite way. In VR the head's real displacement also moves the body, or the world would slide under the player.
- **The log carries only** `{t:"pinta", uid, a, r}` and `{t:"tiempo", uid, r}` (`redPinta` in `motor.js` of Juegos). Practice has its own referee (`arbitro` in `juego.js`) with the same scoring: change both together.
- Each painted player reports their own touches; the director (first seat present) runs the clock and publishes it as `t`. If they vanish, anyone closes the round 4 s late.
- States carry the round (`r`): one from another round is ignored, so nobody is touched where they stood before the respawn.
- **Bots** walk a graph derived from the map (`grafo`), nothing drawn by hand. A new map needs 11 free `salidas` and must pass `tests/pinta.test.cjs`.
- The heartbeat has a visual twin (the tinted edges) for people playing muted.
- VR was tested only through `pasoVR` in Node, never on a headset yet.
