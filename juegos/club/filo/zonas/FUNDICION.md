# FILO, «Sin fin»: La Fundición (10.000–15.000 m)

Contract of zones: `../ZONAS.md`. A steel hall over a lake of molten metal where
**everything beats to one four-beat bar** (0,594 s a beat, the pulse of «Katana
Boom Bap»). What is learnt here is WHEN, not where.

| Beat | What happens |
|---|---|
| 0 | big hammer: plates of family 0 (light blue) lock in; the Yunque lands and sends a wave |
| 1 | the Laminadora throws a red-hot bar: low (jump) or high (slide), in turns |
| 2 | family 1 (amber) locks in, family 0 leaves; the Fogonero opens its furnace |
| 3 | the Fogonero spits and closes; the Yunque takes off |

Files: rules `fundicion.motor.js` (pure), stretches `fundicion.zona.js`, screen
`S/zonas/{fundicion,rivales-fundicion}.js`, city `colabtex/filo3d/fundicion.py`,
bodies `colabtex/filo3d/combate/maquinas.py`, sounds `audio/fuente/fundicion.py` →
`zonas/fundicion.{mp3,json}`, tests `tests/filo-zona-fundicion.test.cjs`.

## Rules to keep

- The clock is the world's (`e.compas.t`): slow motion slows it, reviving puts it
  back to beat 0, so a stretch can be learnt. A rival only starts at a beat 0.
- What beats goes in `p.dato('compas', …)` (`placa, persiana, prensa, soplo`), and
  the engine moves the same box it collides with.
- **Plates are 8,6 m long, one every 12 m.** Two beats are 12,5 m at 10,5 m/s, so
  whoever enters in time crosses without stopping. With 11 m plates the window was
  0,2 s; now it is about 0,5 (tested).
- **No `muro` box beside a plate**: running on it skipped the whole mechanic (tested).
- **A press that reaches the player stops being a wall for them** (`bajo`): else the
  movement engine popped them out standing on top, unhurt.
- Each machine asks for another way to play, and none dies to plain mashing:
  - *Fogonero*: nothing enters while closed; open from beat 2 until it spits
    (`fogEscupe`), and then the sword flies to it. Doing nothing kills you.
  - *Yunque*: the core is on top: only from the air, or a hammer blow to the ground.
  - *Laminadora*: does not move; the rollers show the next bar from beat 1,8.
- Colours: light blue = family 0, amber = family 1, blinking red = about to leave,
  gold ring = now. The four marks under the crosshair show the bar.

## Screen and sound

- One instanced mesh per material (`FIERRO`); the hall follows the camera. The lake
  is 9 m under the floor (`HONDO`), the void kills at 7.
- `nave: [r, g, b]` in the city's `.json` turns the outside off (no rain, sky,
  towers or traffic) and sets the indoor air. Any zone can use it.
- `sonido.acompasa(u)` jumps the song to the nearest point that matches the bar,
  never changing its speed; only when it is off by more than 0,06 s.
- Re-bake after moving a box: `filo3d/LEEME.md`, with
  `node -p "JSON.stringify(require('./zonas/fundicion.zona.js'))"` as the input.
