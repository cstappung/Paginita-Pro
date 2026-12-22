# Antitrampas de Snake Club 3D

Seis tablas, `club-snaketd-(isla|locura)-(chico|mediano|grande)`: `puntos` es
el puntaje de la partida y `tiempo` los ms de juego (`pasos × 125`) hasta el
final. Tope 1 000 000.

## La prueba

`{v, m, t, s, u, j, n, r, a, w}`:

- `v`: la versión del motor (`PRUEBA_VERSIONES`). `m` y `t`: el modo y el
  tamaño, que tienen que ser los de la tabla.
- `s`: la semilla (32 bits). `u`: la cuenta, mezclada con la semilla en el
  azar (frutas, rarezas, meteoros, la rival), así que una prueba copiada de
  otra persona no rehace la misma partida.
- `j`: las jugadas en texto (`codifica` en `motor.js`): `origen código
  Δpasos` en base 36, separadas por comas. Código 0–3 ir arriba, izquierda,
  abajo, derecha; 4 saltar. Origen `k` teclado, `t` dedo, `r` ratón, `m`
  mando, `x` evento sintético. No se anotan las jugadas que el motor rechaza.
- `n`: el paso en que terminó. `r`: ms de reloj desde el inicio; `a` / `w`:
  lo jugado sin pausas según `performance.now` y según `Date.now`.

## Qué comprueba `solo/verifica/snaketd.js`

1. Que la partida rehecha con el mismo motor (`juegos/club/snaketd/motor.js`)
   llegue al paso `n` con exactamente los puntos declarados.
2. Que la prueba sea de esta cuenta y que no haya jugadas `x`.
3. Que el reloj no vaya más rápido que el juego (`r ≥ 0,9 × tiempo`: hay una
   sola velocidad) y que los dos relojes coincidan (`dosRelojes`).
4. La mano: `RACHA_CAMINO` (25) frutas lejanas seguidas por el camino más
   corto, sin un paso de más, rechazan. Es alto a propósito: el juego es
   nuevo y no hay partidas reales con que afinarlo. Revisarlo cuando las haya.

`sospecha` (filas sin prueba): más de 1 000 000 puntos, más de 120 por
segundo pasados los 1 000, o un tiempo que no es un número entero de pasos.

## El límite honesto

Un programa que juegue con eventos de verdad y se equivoque de camino cada
tanto saca una prueba válida. Para eso haría falta un servidor.
