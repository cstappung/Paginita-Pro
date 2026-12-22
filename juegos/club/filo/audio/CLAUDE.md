# FILO — sound

`colabtex/src/filo/sonido.js` plays it; the files here are **generated** by
`fuente/` (Python: `numpy scipy numba`, plus ffmpeg). Never hand-edit an mp3 or
a json: `python musica.py [song] [--mezcla]`, `python efectos.py [efectos|lluvia|techo|ciudad]`,
`python cancion.py <song> <recording.mp3>` (a finished song from outside).
Sources and licences: `fuente/ORIGEN.md` (samples all CC0; keep it that way).

- **Music = three stems in phase, always playing together**: `base`
  (always), `bateria` (running > 4 m/s), `furia` (`calor`: speed over 11 m/s,
  cuts, deflections, wall jumps; it cools in ~8 s). Only gain and filter move,
  never `playbackRate`, so they never drift.
  A dead player does not restart the song.
- Songs: `techos1` katana-boom-bap (101 bpm, chosen by Pía), `techos2`
  alta-tension (152), `techos3` mercado-de-neon (140, tribal triplets);
  nunca-pares (174) is spare. A level can pick one with `cancion` in its trazado.
- **A finished recording is not split into instruments** (`turno: true`): `base`
  is its own quiet part, `bateria` its full part, and they take turns, never
  overlap; `furia` is taiko and shamisen made here on top. To add one: find bpm and
  the second of the first full downbeat, cut whole 8-bar phrases, add a row to
  `CANCIONES` in `cancion.py`. Each stem loops on its own length (`capas`), all
  multiples of the shortest (tested). Pressing play from the menu restarts the song.
- Pitched effects are written in D and A; `nota` (shamisen, taiko) and `metal`
  (returned bullet, Estocada) in `canciones.json` retune them to the song.
  They are bare fifths, so they fit major and minor.
- The stems of our own songs share one limiter curve: mix them only in `acaba()` (`MEZCLA`).
- **Every mp3 loop carries 0.12 s of itself on each side** (`COLCHON`): browsers
  disagree on the encoder's padding and a bare loop clicks. `efectos.mp3` is one
  strip that starts with a click at 0.1 s; `corta()` finds it to undo the delay.
- Decoding uses an `OfflineAudioContext`, before any gesture. The real context is
  born on the first touch (`despierta`, or any click in the menu).
- **Weight: effects + ambience + one song < 3 MB** (tested). Only the chosen
  level's song is downloaded.
- **Not arcade (Pía, 22 Dec 2026)**: she likes the music but asked for fewer
  highs, and disliked the first slow motion (tape brake, falling tone,
  heartbeat). So: no beeps, chimes, lasers or notes that slide in the effects; a
  hit is weight, metal and air, and any note is low: taiko, wood and low shamisen
  («ninja eufórico», hip-hop samurai), never synth pads. Lead and arpeggio sound an
  octave under what is written. Everything loses highs in `hace()` and `MEZCLA`.
- Slow motion and death: music keeps its speed and pitch and goes under a
  low-pass, as if under water; effects at 0.68×; the `hondo` loop fills the inside.
- Danger must be heard: `avisa` rises for exactly the enemy's warning time and is
  placed left/right and by distance; it stops if that enemy dies. `gatillo` is
  the rifle bolt, dry and close: it says «cut now».
- Levels measured, not guessed: about −14 LUFS in a race, rain −27, cuts and deaths
  duck the music. The last node is a soft clipper (no added latency), not a compressor.
- A new engine event needs a line in `S` (`sonido.js`):
  `tests/filo-sonido.test.cjs` fails if one is silent.
- To hear a race without playing: pass `contexto` (an `OfflineAudioContext`) and
  `azar` to `crea`, and step the engine inside `ctx.suspend(t)`.
