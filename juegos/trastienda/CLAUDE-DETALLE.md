# Trastienda: detalle por nivel

No se carga solo. Buscar el tema con `grep -n` y leer esa parte.

## Nivel 5, el trencito (Pía, 25 dic 2026)

Pía pidió que cada nivel tuviera un objetivo distinto: los cinco eran «activar tres cosas y salir por
una puerta». El de la fiesta es **pasar desapercibido**. Pruebas: `tests/trastienda-fiesta.test.cjs`.

- **Modos de la fila** (`f.modo`): `espera` (pasea; si alguien con careta la ve, aguarda 13 s con el hueco
  abierto), `marcha`, `sale` y `mira` (se desarmó y todos miran a quien se delató). Fases de la marcha: `anda`,
  `aviso` (la música se frena), `quieto`, `agacha`, `canta`.
- **Orden de la marcha**: la torta más cercana que falte, después la siguiente, después la puerta, con una parada
  cada nueve a catorce segundos. En la puerta los cuenta 8,5 s y salen de a uno; quien camina con ellos
  cruza sin apretar nada (`cruza`). Se cierra 14 s después del último y la fila vuelve entera.
- **La música miente solo después de la segunda torta**: o se corta y ellos siguen, o se detienen con música.
  La regla que nunca miente son los invitados. Antes de eso sería injusto.
- **Desarmar la fila no borra lo soplado.** Que te descubran cuesta la persecución y volver a encontrarla.
- **Revienta a un invitado cada dos paradas, nunca al primero, y deja a alguien delante y detrás de ti**
  (`elige`): sin nadie al lado no hay entre quién esconderse.
- **Hay medio segundo de gracia** (`tole`) antes de sospechar, más para quien llega por la red. Bajarlo castiga
  la demora de la conexión, no a la persona.
- Dentro de la fila, «adelante» camina al paso de ellos (`paso1`); detenerse sigue siendo cosa de quien juega.
- **La fila camina sobre la huella del primero** (`f.pts`), por su derecha: al doblar en un pasillo se cruza
  consigo misma. Solo quien dirige tiene la huella; quien toma el relevo la rehace con los puestos que veía (`rehace`).
- Los puestos (`j.fila`, `j.filaD`) los saca cada pantalla por su cuenta: no viajan.
- El motor tiene los tres `est.tab` como siempre (luz, final y marcas los leen), y `est.fus` parte en `[1,1,1]`.
- En la fila el miedo de la pantalla se baja (`cuerpo.js`): el Animador va siempre al lado y la vista quedaba borrosa
  toda la partida.
- La careta es un borde con dos agujeros (`.ts-careta`). Más cerrada no dejaba ver al que revisa.

## El hotel (nivel 4): quién era el Botones
Pedido de diciembre de 2026: que cada nivel tenga un objetivo distinto, no «activar tres cosas y salir». Este es **investigar**.

- **El caso** (`motor/hotel.js`, `prepara`): ocho huéspedes con cinco rasgos de sí o no (`ras`: pelo cano, bigote, lentes, humita, clavel rojo). Los siete falsos difieren del Botones en **exactamente dos** rasgos, cada uno en un par distinto. Por eso cuatro pistas dejan siempre a uno solo y tres suelen dejar a dos: se puede arriesgar. No cambiar cómo se reparten sin correr la prueba «una sola respuesta».
- **Las pistas** (`est.hotel.pis`, cinco): 0 el libro del mostrador, 1 y 2 sus maletas (un botón negro cosido en la tapa), 3 el ropero de su pieza, 4 mirarlo a él de cerca, con luz, 1,4 s. El rastro es libro → ropero → maleta → maleta (`sabe`); los dos planos de Nora llevan directo a las maletas (`o.meta`). La pista 4 es siempre el cuello o el clavel, lo único que se puede ver en el uniforme.
- **El retrato**: uno a la vez por persona (`j.cua`); al descolgar otro, el anterior vuelve al muro, y también si te atrapa. Con uno en las manos el Botones vuelve antes. Mostrarlo es mantener «usar» 1,4 s a menos de 3,1 m, con él a la vista.
- **Si era él**: `est.hotel.libre`, estado `libre` del Botones (`guia`), los tres `est.tab` en 1 (eso abre la salida, como en los demás niveles) y no vuelve a cazar. **Si no**: `cua[i] = 2` (ojos cosidos, descartado), oscuridad (`furia`) y viene por ti.
- **`est.tab` no es algo que se toque**: `avanza` echa a andar relojes según lo que se sabe. Así `est.negro`, la música y el final siguen leyendo lo mismo que en los otros niveles.
- **El timbre** (`llama`) lo trae al mostrador: sin eso, quien ya sabía la respuesta daba vueltas sin encontrarlo.
- **En sala** (`red.js`): `pista`, `descuelga`, `muestra` y `llama` viajan como sucesos, y `o.w[6]` lleva el estado entero (15 letras, `cuenta`/`lee`) por si se pierde uno. Lo que averigua una persona les llega a todas; tachar es de cada una.
- **La libreta** (`libreta.js`) reemplaza a las notas en este nivel desde que se lee el libro (Tab, J o el botón). A solas se abre sola al leerlo; en sala no, porque el juego no se detiene.
- **Los retratos** se dibujan en un canvas por partida (`retratos`, `cara`, `oleo`), la misma hoja para los muros, la mano y la libreta. Los rasgos tienen que leerse de una mirada: probar los ocho juntos al tocar `cara`.
- El Botones lleva puesto **siempre** su cuello y su clavel verdaderos (`puesto`, colgado de `ctx.huesos()`).
- Medido (12 semillas): descuidado 11 de 12 en 46 a 106 s, cuidadoso 12 de 12 en 127 a 188 s, con Tomás 6 de 6; atrapa entre 0,1 y 0,3 veces por partida.
- Pruebas: `colabtex/tests/trastienda-hotel.test.cjs`.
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
