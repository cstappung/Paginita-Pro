# Trastienda: detalle

No se carga solo: busca el tema con `grep -n` y lee esa parte.

## Piscinas (nivel 3): llenar la honda
- **El recorrido**: la salida es una escalera cortada sobre la honda (2,2 m, `hondo` = 2). Cada otra piscina tiene un tapón (`mapa.cajones`, `t: "desague"`); sacarlo manda su agua (`v`, su superficie) a la honda. Hace falta `mapa.cuota` (`P.cuota`, 30 % del total). Con la cuota y el paso abierto, `est.nada` = 1: se nada y se sube.
- **Rejas** (`mapa.rejas`): cada una flota en la piscina `poza` y lleva su número `n`. Tres zonas (`sala.zona`): 0 donde se despierta, 1, y 2 la sala de la honda. La piscina que sostiene una reja siempre queda de este lado. Todo lo que ponga a alguien en el mapa (despertar, quedar preso, el segundo jugador) pasa por `Piscinas.llega` o no cruza muros, o queda atrapado.
- **Rebalse**: tras cada tapón el agua tapa los bordes 13 s + 1,6 por piscina vaciada; el Bañista llega a todas partes y ningún tapón cede (`cede`, suceso `nocede`). Sin esa espera los jugadores simulados vaciaban todo en 40 s. En calma no puede estar en lo seco ni en una piscina vacía: `banista.js` rehace `pisaInq` cuando cambia la `firma`.
- **La final espera a la reja**: si la honda se llenara con la zona 2 cerrada, el agua quedaba arriba para siempre y no se podía sacar el tapón que faltaba. `paso` pide `lleno >= 1` **y** `abierta(est, 2)`.
- **Por la red viajan solo los tapones** (`est.caj`, suceso `registra`). Altura de cada piscina (`est.poz`), rejas y cuota se calculan igual en cada equipo; `rebalsa`, `escurre`, `reja` y `honda` son sucesos locales. `est.tab` son los tercios de la cuota: lo usan la tensión y los sucesos.
- **Dibujo**: la altura del agua es por piscina (`uPoza`, y `tPoza` dice de cuál es cada celda); no uses `uAgua` para una piscina, es la lámina de los bordes. El reflejo se calcula a una sola altura, la de la piscina con agua más cercana.
- La sala de la honda no tiene tubos encendidos: la luz viene de la escotilla y los ojos se ajustan con `ctx.bengala`. Sin eso la pantalla se quema en blanco.
- Pruebas: `tests/trastienda-piscinas.test.cjs`.
