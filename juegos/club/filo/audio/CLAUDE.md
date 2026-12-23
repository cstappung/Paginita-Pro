# FILO — sound

`colabtex/src/filo/sonido.js` plays it; the files here are **generated** by
`fuente/` (Python: `numpy scipy numba`, plus ffmpeg). Never hand-edit an mp3 or
a json: `python musica.py [song] [--mezcla]`, `python efectos.py [efectos|pistola|lluvia|techo|ciudad]`,
`python cancion.py <song> <recording.mp3>` (a finished song from outside).
Sources and licences: `fuente/ORIGEN.md` (samples all CC0; keep it that way).

- **Music = three stems in phase, always playing together**: `base`
  (always), `bateria` (running > 4 m/s), `furia` (`calor`: speed over 11 m/s,
  cuts, deflections, wall jumps; it cools in ~3 s). Only gain and filter move,
  never `playbackRate`, so they never drift.
  A dead player does not restart the song.
- Songs: `techos1` katana-boom-bap (101 bpm, chosen by Pía) and two variations of
  the same recording, `techos2` katana-galope (113, galloping drums) and `techos3`
  katana-aldea (95, triplets, loose strings): other phrases, sped up or slowed like
  a record (`vel`), plus own drums always on (`suyo`) and an own `furia`. The older
  electronic ones (nunca-pares, alta-tension, mercado-de-neon) are out of the site
  (`musica.py` still makes them): Pía does not want it «muy electro». A level can pick one with `cancion` in its trazado.
- The recording swings: odd sixteenths come .14 late (`ATRASO`); own layers must too.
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
- **Weight: effects + ambience + one song < 3 MB** (tested; level 1 has ~30 KB left:
  new effects for one level only go in their own strip, like `pistola`). Only the chosen
  level's song is downloaded.
- **Not arcade (Pía, 22 Dec 2026)**: she likes the music but asked for fewer
  highs, and disliked the first slow motion (tape brake, falling tone,
  heartbeat). So: no beeps, chimes, lasers or notes that slide in the effects; a
  hit is weight, metal and air, and any note is low: taiko, wood and low shamisen
  («ninja eufórico», hip-hop samurai), never synth pads. Lead and arpeggio sound an
  octave under what is written. Everything loses highs in `hace()` and `MEZCLA`.
- Slow motion and death: music keeps its speed and pitch and goes under a
  low-pass, as if under water; effects at 0.68×; the `hondo` loop fills the inside.
- **Danger must be heard over the music**: `avisa`, `gatillo` and `dispara` lose half
  at 26 m (`LEJOS`), not 9, and duck the music. `avisa` rises for exactly the
  enemy's warning time, follows the enemy every frame (side, distance, dull from
  behind) and stops if it dies. One timbre each: Vigía = ratchet speeding up,
  Escudo = two plate blows, Mastín = growl. `gatillo` hits in its first 5 ms: «cut now».
- **Sword rival (`ronin`)**: `avisa` gathers air for .48 s and is cut by `arremete`,
  a whistle that hits in 5 ms («now»). `cruza` is the richest sound of the game, two
  blades ringing: with `quedan` 0 it is louder and the band answers (`remata`), with
  more to come it is shorter. `para` is dry, no ring. Do not also emit `abre` with `cruza`.
- Own sword: `saca()` draws it on start and revive (once, even if both coincide);
  `giro` is only played when the sword module calls `ctx.sonido.evento(['giro'], est)`;
  the `rasca` loop is the tip on the floor, from `est.desl`.
- **Body and rifle**: `rompe` (heavier for `pisoton`, softer for `bolos`), `vuela`
  is cut by the `tajo`/`corta` it ends in, `descoloca` sounds once per 0.12 s.
  `cruza`/`para` against a `vigia` use `fusil` (no blade ring).
- **Hands on the city**: `main.js` passes `ctx.contacto` (`tacto.js`) through `mano(f)`.
  `palma` sounds once per plant (`fuerza` over .5, re-armed under .25), `frota` is the
  glove sliding. `rasca` is the blade on the floor and on a right-hand wall, silent
  while it cuts. All three stay under the footsteps: they are felt, not listened to.
- **Hammer**: strip `martillo.mp3` (`fuente/martillo.py`), asked for when that
  weapon is in play. «Sin fin» changes song with the weapon (`DE_ARMA` in
  `S/sonido.js`) and downloads the next one ahead (`anticipa`).
- **Pistol levels (`arma: 'pistola'`)** download a second strip, `pistola.mp3`
  (`fuente/pistola.py`), and never draw, spin or scrape a blade (the hand does sound). The shot is powder,
  chest and the towers' echo, never a laser; `corta` −3 is a bullet, −4 a blast (the
  barrel already sounds). A shot and what it hits fall in the same tick: the hit waits
  30–40 ms so it is heard apart, one body sounds per blast, and a shot cuts the reload
  under way. Shots add little heat (`calor`), or furia never rests. `mueve` stops at `encaja` or after its seconds. Song:
  katana-polvora (90 bpm), whose sixteenth is the pistol's 0.17 s; its middle is left
  empty for the shots.
- `furia` switches with hysteresis (`fuego`: on at .5 heat, off at .28) so the song
  breathes with combat: 10–18 changes a race, 2–3 dB louder in combat, at full about a
  third of the time. The longer it burns the faster it cools
  (`ardido`), and it waits ~1 s to return: chained kills kept it on 73 % of level 1. Do not add heat on `avisa`: it left `furia` on 80 % of the race.
- A warning also cuts the tail of a returned bullet, which used to cover it.
- `remata()`: after a cut, a taiko and shamisen hit on the song's next eighth note;
  cuts in a row climb four notes. Never delay the cut itself.
- Levels measured, not guessed: about −14 LUFS in a race, rain −27, cuts and deaths
  duck the music. The last node is a soft clipper (no added latency), not a compressor.
- A new engine event needs a line in `S` (`sonido.js`):
  `tests/filo-sonido.test.cjs` fails if one is silent.
- To hear a race without playing: pass `contexto` (an `OfflineAudioContext`) and
  `azar` to `crea`, and step the engine inside `ctx.suspend(t)`.
