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
