# FILO con pistola (nivel 3, «A quemarropa», `techos4`)

Read this before touching the gun level. The general contract is `CLAUDE.md`.
A level is a gun level when its trazado says `arma: 'pistola'`; nothing else
switches it. The rest of the game (movement, enemies, camera) is shared.

## Files

- `motor-disparo.js`: the rules (numbers in `P`). Called by `motor-combate.js`
  with the common pieces `COMUN`. Same determinism rules as the rest of the
  engine: no `Math.sin/random/hypot…`, no clock.
- `niveles/techos4.trazado.js`: `blanco(tipo, x, y, z, r)` (`cerradura`,
  `gancho`, `bidon`) and `parte(tipo, con, caja, va, T)` (`cortina`, `letrero`,
  `carga`): a part moves when every blanco in `con` has been shot.
- `colabtex/src/filo/pistola.js`: hands, gun, reload, HUD bullets.
  `tiros.js`: everything that is shot or moves, bullet marks, tracers,
  explosions. `punteria.js`: aim help for finger and gamepad.
- Model: `colabtex/filo3d/combate/pistola.py` (hands: `manopistola.py`, `MANOS.md`) → `combate/pistola*`, then
  `chico.py` for `combate/m/` (it also rewrites the other models: restore the
  ones you did not touch).

## Rules that must hold

- **Every `parte` closes the way**: `tests/filo-pistola.test.cjs` takes them
  away one by one and the level must become impossible. A new part that can be
  skipped fails there. That is what Pía asked for: shooting is essential.
- The shot leaves from the eyes through the centre of the screen. So the camera
  may not turn by itself with a gun (`desvia` in `camara.js` is 0): kicks and
  explosions shake its position, never its aim. Recoil lives in the hands.
- With a finger the shot goes where you touch: `punteria.pasa` turns only the
  engine input of that step and counter-rotates `ax/az`; the view stays. It
  never helps through walls and never with the mouse.
- The input is the usual one: `tajo` shoots, `poder` is the Ráfaga, `recarga`
  (R, X, «Recargar») reloads by hand. That sixth button fills the recording's
  one-character mask: a seventh does not fit without changing the format.
- The dash reloads at once. It is the rhythm of the level: do not make the
  normal reload faster than it.
- `corta` arrives with n = −3 (bullet, `est.impacto` says where) or −4 (barrel).
- Nothing is created during a run: marks, shells, smoke and debris are pools
  warmed in `calienta`.
- Nothing solid may stand behind a door, 2 m behind a screen or above the
  container: the cranes and rails they hang from are drawn by `tiros.js`.

- A door that needs several boxes gets one light per box on its lintel, by
  itself (`luces` in `tiros.js`): red while it is missing, white once hit.

## Ambushes

`embosca(tipo, x, y, z, giro, a, X, Y, eje)`: the enemy waits outside the map
until the player is within `a` metres, then jumps from a roof at `X` and lands
on `x, y, z`. Start it 2 m behind the roof edge and 0.8 m below its top, or it
is seen popping in or crossing the wall (there is a test). It exists because
with a gun everybody fell 20 m away, before attacking. Not in the last group:
one more ambush there took the beginner from 5 deaths to 9.

## Checking

The robot (`robot.js`) finishes in 37 s and waits in front of whatever is
closed. If you move a blanco, check that it can be seen from every checkpoint
that comes before its door: after dying you must be able to shoot it again.
