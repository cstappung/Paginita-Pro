# Yemas 2, weapons — notes for Claude

The contract with the game is `../ARMAS.md`; read it first. This folder owns the
models, hands, animations, muzzle effects and sounds, and nothing else: numbers
(damage, magazine, times) live in `../js/arsenal.js` and are only read here.

| File | What it holds |
|---|---|
| `armas.js` | entry point, the only file the game imports |
| `modelos.js` | downloads and decodes `modelos/<id>.bin/.webp`; first-person mesh, map mesh, loose pieces |
| `materiales.js` | one shader for every weapon: palette per material id, triplanar detail, baked AO and wear |
| `manos.js` | one gloved hand, mirrored for the left; grips come from `modelos/poses.json` |
| `pistas.js` | keyframe tracks and springs, no Three |
| `guiones.js` | per weapon: hip position, kick, reload tracks, after-shot tracks |
| `acciones.js` | pan hit, grenade, wind-up hen, drinking; same on any weapon |
| `vista.js` | first-person view that plays all of the above |
| `efectos.js` | particles and dropped casings |
| `sonidos.js` | the fallback of every sound, computed sample by sample; what is normally heard is recorded (`../js/muestras.js`) |

## Things that are easy to break

- **Tracks run on `p` (0 to 1), never on seconds.** The game sets how long a reload
  lasts, and a perk halves it.
- **When a weapon is empty** the view looks for `'<phase>-vacia'`, then the phase,
  then `entera`. A weapon with a single reload only defines `entera`.
- **Space:** x right, y up, barrel towards −z, metres, grip at the origin. Euler
  order is YXZ: rx + lifts the muzzle, ry + turns it left, rz + leans the top left.
- **A hand grip belongs to a bone** (`h` in `poses.json`), so the hand follows the
  magazine without extra keys. `g` means the bone turns and the hand does not (a crank).
- **The left arm must not cover the weapon.** `codos` says where the elbow goes for
  each grip, in camera space. If the forearm still hides it, the grip itself is
  wrong: fingers should point right (`dedos` x near .8), not away from the eye.
- **`cargador`, `cartucho` and so on:** `oculta` lists bones hidden at rest and
  `salen` those visible at rest; `ve` opens the stretches where that flips.
- **At most 12 opaque materials per weapon**: the shader's palette has that size.
- **`prepara({ luz })`** takes the game's `conLuz`, so weapons on the map get its baked
  light. Without it they are lit only by the scene's lights.
- **`userData.lista`** on map models and pieces is a promise. Before it resolves the
  group is empty, so measuring its box gives nothing.
- **Sounds (fallback; the recordings are explained in `../CLAUDE.md`):** a gunshot is crack + low thump + gas + mechanism + tail. The tail is
  added after saturation. Everything must still be heard on a phone, which plays
  nothing under about 200 Hz: keep energy in the gas and bark layers. Every name
  used in a track must exist in `MANO` (a test checks it).

## Making or changing a model

Sources are in `colabtex/yemas2-armas3d/` (Blender as a Python module; needs
`bpy` 4.5, `numpy`, `opencv-python`, `scipy` in a virtual environment).

- One file per weapon with `disena()`; `taller.py` holds the shapes and the export,
  `comun.py` the shared grip and trigger. All weapons share the same grip, so the
  right hand works for all.
- `python <weapon>.py` exports; `python poses.py <weapon>…` recomputes its grips
  (one to two minutes each). `guantes.py` makes the hands, `detalle.py` the
  surface textures, `cosas.py` the grenade, hen and bottle.
- `node mira.cjs out.png "code"` takes a picture; `node hoja.cjs` puts chosen
  moments of several weapons in one sheet. Look at the sheet before calling an
  animation done: tests do not see an arm in front of the weapon.
- The hand mesh is MIT (`modelos/LICENCIA.md` must travel with it). The rest is ours.
  No real brands, weapon names or copied silhouettes.

Tests: `node --test tests/yemas2-armas.test.cjs` from `colabtex/`. They run the real
view with all weapons in Node. Sizes today: 5.8 MB in all, about 1 MB to start.
