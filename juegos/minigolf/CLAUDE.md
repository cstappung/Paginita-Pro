# PRO GOLFITO — notes for Claude

Called «Minigolf Pro» until 2026-12-29; the id is still `minigolf`.

Room game of Juegos (id `minigolf`, 2 to 8, individual or teams) plus a
practice against bots or with friends on the same device. The shared
architecture is in `colabtex/src/juegos/CLAUDE.md`. Asked for by the owner in
Dec 2026: **2D, light but beautiful, fun themed maps with things that move,
selectable difficulty, and just as good on a phone as on a PC**. Every hole
was reviewed by map-only critics; keep that bar when adding one.

## Files (plain scripts, no build, no images, no libraries)

| File | What |
|---|---|
| `js/campos.js` | `CAMPOS`: 6 worlds × 9 holes as data: 3 easy, 3 normal, 3 expert (`nv`), each with its mechanic (`mec`) for the draw |
| `js/motor.js` | UMD `MinigolfMotor`: physics, rules, the draw (`recorrido`), the reducer |
| `js/bots.js` | `MinigolfBots.plan1`: tries shots with the real physics, then adds the error of its level |
| `js/mundo.js` | `MinigolfMundo`: draws course, scenery and pieces on the canvas |
| `js/sonido.js` | `MinigolfSonido`: effects and composed songs (`MUS`), all synthesized |
| `js/juego.js` | The screen: camera, aiming, bots' turns, HUD, menu, score card, the talk with the room |
| `colabtex/src/juegos/minigolf.js` | The room postman: `limpia` whitelists each move, signs it and dates it |

`?v=` of all of them is one hash written by `stamp-version.js`: after an
edit, `npm run build`.

## The state is the list of shots

- A move is `{t:"tiro", dx, dy, f, r, p?}`: direction, strength and **the world
  clock at that instant** (`r`, 240 steps per second). Where the ball ends is
  never sent: every screen simulates it, so nobody can lie about it.
- So **the physics must give the same bits everywhere**: only `+ − × ÷ √` in
  `motor.js`. `Math.sin`, `Math.hypot`, `Math.random` or `Date` are banned
  (a test greps for them); there are `sen`/`cos` of its own.
- The clock field is `r`, not `k`: `jugadasDe` puts the database key in `k`.
- Changing a constant of the physics or a hole changes games being played.
  Fine between versions, but never add anything that depends on the device.
- `movs` counts turns; `tarde` names the turn it closes, so several screens
  reporting the same timeout count once. 45 s, judged with the server clock.
- `reducir` remembers simulated shots by the hash of everything before them.
- `est` is the truth and `ver` what is on screen: `avanza()` plays the
  pending shots one by one. The room's final notice waits for the ball
  (`ocupado`).

## Rules worth remembering

- `variante`: `individual`, `mejor` (each team keeps its best ball per hole),
  `alterno` (one ball per team, taking turns). Teams are seat parity; the
  winner is `eq:rojo` / `eq:azul` and `ganoEn` knows it. Team rooms are even
  and need 4 (`cupoDe`, `minimoDe`). No option may be called `modo`.
- **`dificultad` is the difficulty of the maps** (owner's words): it picks
  which holes come out (`nv`), and `mixta` climbs from easy to expert. The
  physics, the hole and the aiming line are the same for everybody. One
  world with one difficulty has only 3 holes (`largosDe`).
- The owner found the first set «too simple», then asked for normal and
  expert maps «much more complex, bigger and longer», with wind, ice and mud
  combined. So: easy is compact (par 2–3); normal is 25–40 units of path in
  3+ sections (par 4–5); expert is 45–80 units, several floors and forks
  (par 6–8). No bare rectangles.
- The stroke cap is per hole, `H.tope` = par + 5, never under 8.
- Wind blows in gusts (`P`, `abre`); `alterna` reverses every other gust and
  `piel:"ventilador"` draws the fan. `sopla(c, k)` says which way it blows.
- Pushing pieces (magnet, wind, belt, turntable) fade out after 6 s, because
  balls used to orbit forever.
- Rematch: `opcionesDe` in `fb-juegos.js` must list every room option, and
  the seed comes from `semillaFresca` so the holes are not the same.

## Poderes (power-ups, asked for by the owner)

- `PODERES` in `motor.js` (iman, fantasma, salto, burbuja, tiempo, cohete);
  each hole lists its own in `poder: [[x, y, id]]`: 2 easy, 3 normal, 4 expert
  (a test counts them). The drawing of each is `poder()` in `mundo.js`.
- Rolling over one stores it in `est.bolsa[ball]` (3 at most, the oldest goes
  out; it carries over to the next hole). **Every ball picks its own**
  (`m.p["object,ball"]`), so playing first gives no advantage.
- It is spent with the optional `p` of the shot. The reducer ignores a `p`
  that is not in the bag; `limpia` only lets known ones through.
- «Congelar» freezes the pieces, not the clock: anything that asks where a
  piece is during a shot must use `M.relojDe(S)`, never `S.k`.
- Bots aim at them and spend them when the gain beats `GASTO`. Measured: the
  strokes per hole stay about the same with and without powers.

## Trampas y obstáculos (debuffs, asked for by the owner)

- `TRAMPAS` in `motor.js`; holes list them in `trampa: [[x, y, id]]` (1 easy,
  2 normal, 3 expert). Own bag `est.malas` (3). Alone they do not come out.
- Move `{t:"trampa", p, a}` (rival's ball number) or `{t:"trampa", p, x, y, h}`
  for the ones with `pone`. **Allowed at any time, also out of turn**, and it
  does not count as a turn (`movs`).
- **It never changes the shot being aimed**: a trap waits in `est.cae` and
  becomes `est.pesa` when that ball's next turn starts (one per victim); an
  obstacle stands for the shots `a` ≤ `movs` < `z`, one round. That is what
  makes the order of arrival by the network irrelevant. Keep it.
- `ciego`, `mareo` and `niebla` live only in `juego.js` (`mece`, `pintaMira`,
  `pintaNiebla`); bots pay them with a shakier hand (`mal` in `plan`).
- The ball's radius is `b.R` (giant 0.2): never write `K.R` in a collision,
  and the wall grid's margin must cover `R_GIGANTE`.
- Active obstacles travel in the hole's world (`m.o`), so bots see them too.
- The engine remembers shots by hash: a test that swaps `H.poderes` must use
  a different `r` or it gets the old result.

## Adding or changing a hole

1. Edit `campos.js`. Each world keeps **three holes per `nv`**, with three
   different `mec`: the draw relies on it.
2. `npm run test:juegos`: start, hole and star on the course, a path for the
   bots, every hole finishes, no ball rolls forever.
3. Look at it in the browser: `__minigolf.hoyo("pirata", 2)` in the
   console opens one hole; `__minigolf.pega({dx,dy,f})` hits.
4. A good hole has a safe route and a risky one that pays, its piece is
   unavoidable or tempting, and a hole in one is possible but not usual.
   Avoid bowls that suck in any shot, and falls right after the start.

## The screen

- The whole course is drawn once into a still layer; only what moves is
  redrawn. Keep it that way: it is what makes it light on phones.
- Paths and rivers that cross the whole landscape are drawn every frame under
  that layer (`pintaBajo`), so they reach the edge of any screen.
- A course that does not fit gets a camera that looks **along the path**
  (`B.adelante`, not straight at the hole) and a mini-map (`#mapita`).
- The bots' distance map has two floors per cell where a bridge crosses the
  course: always pass the ball's `z` to `falta` and `adelante`.
- **Never size the screen with `100dvh` alone**: on the owner's Android it is
  taller than what is seen and the menu's «Jugar» was cut. `altoReal` writes the
  smallest height the browser reports. «Jugar» goes above the summary.
- A button of the menu that must not repaint it returns early in the `#menu`
  click handler: the repaint cancelled the scroll of «Más opciones».
- `giro` turns the course so it fills the screen (portrait phones too).
- Fullscreen: alone it asks the browser; in a room it asks the postman
  (`pleno`), which uses the site's immersive mode. It is in `MARCOS` of
  `ajuste-pantalla.js`. ⛶ hides where the browser has no such thing (iPhone).

## Ritmo, carga y red (reglas que dejó la crítica)

- **Bots**: el nivel automático nunca pasa de Aficionado (Pro hace unos 1,5
  golpes bajo el par por hoyo experto). «⏭ Mi turno» (`salta`) adelanta el
  reloj del mundo hasta el instante que eligió el bot; solo existe sin conexión.
- **Hoyo siguiente**: se pinta por partes mientras se mira la tarjeta
  (`adelanta` → `V.porPartes`). `previo` se bota si cambia el tamaño.
- **Capa fija**: nunca más de 4.096 px de lado ni 8 Mpx en pantallas táctiles.
  `vigila` baja la resolución sola si los cuadros pasan de 27 ms.
- **Jugada que no se escribió**: el cartero manda `rechazada` y el marco deja
  repetir el golpe. Sin eso el turno quedaba trabado 45 s.
- **`enLinea`** (sala y marco, los dos): el `r` del golpe tiene que calzar con
  su `at` (±12 s). Si uno lo lleva y el otro no, las pantallas se separan.
- **Memoria de golpes**: tiene que caber la partida más larga (936); con 600
  cada repintado volvía a simular todo.
- **Botones del HUD**: sueltan el foco tras un clic; si no, Espacio no pega.
- **Música** (`MUS` en sonido.js): canciones escritas en grados de la escala,
  forma A-A-B-A. Un mundo nuevo necesita la suya.
- El código va formateado con prettier (ancho 140, `--arrow-parens avoid
  --trailing-comma none`); `campos.js` no, porque son datos.
- **Un atajo tiene que pagar**: la ruta con riesgo deja la bola más adelante
  que la segura (en «Dos ríos» era al revés y era una trampa). Un lanzador
  nuevo se prueba con cientos de tiros: ¿dónde cae de verdad?
- **Abrir una baranda cerca del hoyo** se mide antes de dejarla: en «La
  cumbre» ningún bot volvió a terminar.
- `{t:"adorno", piel}` solo se mira: el motor lo ignora (la cabeza del kraken).
- **Tu turno siempre recupera la cámara**: `turno()` apaga `manual` y `todo`
  si te toca. Sin eso, tras pasear por el mapa la bola quedaba fuera.
- Sonido de fondo: `S.fondo(velocidad, mundo, viento)` en cada cuadro (rodado,
  viento, aire del mundo). La canción cambia con fundido (`pedido` → `tema`).
  Al final hay un tope suave: probar el peor caso si se suben volúmenes.
- **La fuerza no se escribe en %** (pedido del dueño): se ve en la flecha y el
  aro de la bola.
