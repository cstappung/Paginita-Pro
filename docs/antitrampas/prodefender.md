# Antitrampas de PRO DEFENDER

Veinticinco tablas, una por reino: `club-prodefender-(prado|dunas|glaciar|caldera|vacio|pantano|cumbres|fosa|engranajes|eclipse|necropolis|esporas|espejos|archipielago|noche|jade|circo|biblioteca|estelar|tiempo|navidad|neon|dulce|estaciones|cartucho)`.
Cada reino pide la ronda 50 del anterior (los Mundos Vivos, 21–25, la del Prado): la interfaz lo bloquea y el verificador lo
comprueba con tu fila de la tabla anterior (`ctx.filaEn`, que pasa `solo/club.js`; las
auditorías no la tienen y no lo miran). Ese rechazo («Reino sin desbloquear…») no castiga.
Los reinos 6–10 (la «segunda era»), 11–15 (la «tercera») y 16–20 (la «cuarta») se abren a todos uno por día
(`abre` en `levels.js`, día de Chile, del 22 de octubre al 5 de noviembre de 2026), y los Mundos
Vivos uno por semana (`data/quinta.js`, del 22 de diciembre de 2026 al 19 de enero de 2027). Antes de su día solo los
juegan los administradores y `main.js` no manda su resultado; esa puerta es de la
interfaz y del reloj del navegador, no de seguridad: quien adelante su reloj juega
antes, pero igual tiene que jugar las rondas, y la prueba se verifica igual que las
demás (el verificador y las reglas no miran la fecha).
`puntos` = la ronda más alta superada en una partida (1–100); `tiempo` = los ms
de juego que llevaba esa partida al superarla (pasos del motor × 1000 / 60). Las
monedas salen de la fila (`monedasProdefender` en `colabtex/src/juegos/monedas.js`:
20 × el número del reino por ronda, 100 en los reinos 5–25), así que la fila es lo que hay que proteger.

## La prueba

El motor (`juegos/club/prodefender/js/engine.js`) es determinista: el azar sale
de una semilla (mulberry32, `Game.rnd`) y avanza en pasos fijos de 1/60 s. Todo
lo que el jugador le hace al motor pasa por la `Grabadora` (`js/prueba.js`), que
lo anota con el paso en que ocurrió:

`{v: 1, ve, u, r, s, j, k}`: versión de la prueba, versión del motor, la cuenta,
el reino, la semilla, las jugadas y el último paso. Cada jugada es
`[paso, código, …]`: 0 colocar (torre, x, y enteros), 1 mejorar (id, camino),
2 vender (id), 3 objetivo (id, modo), 4 empezar ronda, 5 recargar (c),
6 pinchos (x, y enteros; el motor los deja en el punto del camino más cercano),
7 elegir pacto (0–2, o 3 para rechazarlos; tercera era), 8 lanzar el Poder del Reino
(x, y enteros; tercera era: solo vale con la energía llena y durante una ronda),
9 tocar el mapa (x, y enteros; quinta era: solo vale si ahí hay algo que tocar y no descansa).

- **Recargar** es reanudar una partida guardada (c = 0) o reintentar la ronda
  perdida (c = 1, gasta uno de los tres reintentos). El motor se rehace desde la
  foto (`snapshot`) de ese instante, que tiene que ser un rato quieto (sin ronda
  ni enemigos), y la semilla cambia con el tramo. Al reanudar, el juego corta lo
  que había después de la foto guardada, así que la prueba siempre es una
  historia lineal que acaba en el estado de verdad.
- **Entre rondas el motor solo corre 3 s** (`QUIETO_MAX`, 180 pasos) después de
  la última jugada o del fin de la ronda; la pantalla sigue animándose con su
  propio reloj (`ui.vt` en `main.js`, que `render.js` usa en vez de `g.time`).
  Así una prueba nunca obliga a simular horas de espera, y una que pida más
  pasos quietos de los posibles se rechaza.
- La **cuenta va en la semilla** de cada tramo: una prueba copiada de otra
  cuenta no se rehace igual (y además `u` tiene que ser el uid de quien guarda).

Para mirar cómo jugó alguien (balance, sospechas), `colabtex/scripts/prodefender-analiza.cjs`
rehace una prueba exportada de `soloPruebas` y la cuenta ronda a ronda (vidas, oro, qué se
escapó, qué construyó). Solo con el motor de la versión de la prueba (`ve`; `--motor`).

## La verificación (`colabtex/src/juegos/solo/verifica/prodefender.js`)

Se vuelve a jugar la partida con el mismo motor y la ronda y el tiempo tienen que
salir **exactos**. Cada jugada tiene que ser posible en el estado rehecho (oro
suficiente, sitio libre, una torre que existe, una mejora permitida, un reintento
que quede); si no, se rechaza.

Rehacer cien rondas son decenas de segundos de cálculo, así que en el navegador
se hace en un **Web Worker** (`js/verificador.js`), que carga los mismos archivos
del juego con el mismo `?v=` y guarda en qué quedó cada partida: la ronda
siguiente de la misma partida solo simula lo nuevo, y una recarga sale de la foto
del rato quieto correspondiente en vez de empezar de cero. En la práctica cada
ronda se verifica en decenas de ms; la primera tras recargar la página, en unos
segundos. En Node (tests, `scripts/auditar-club.cjs`) se usa el motor cargado en
`globalThis.PD`.

- Un fallo del trabajador (no cargó, se cayó) lanza: verificaClub lo convierte en
  «No se pudo comprobar…», que no castiga.
- Una prueba de **otra versión del motor** (`ve`) se rechaza con «otra versión»,
  que tampoco castiga. **Sube `VERSION` en `prueba.js` y el `?v=pd-N` del juego,
  del trabajador y de `verifica/prodefender.js` con cualquier cambio del motor,
  los datos (`js/data/`) o las reglas de pasos**: una partida grabada con otro
  motor no se rehace igual.
- **Varias versiones a la vez** (`VERSIONES` en `prueba.js`, hoy 4 a 9): el motor recibe la
  versión (`new PD.Game(li, snap, semilla, ve)`) y aplica las reglas de esa versión, así que
  una partida empezada antes de un cambio se sigue jugando, reanudando y verificando con
  sus reglas. La 5 suma los bufos de estructuras distintas y da a los jefes x20 de vida y
  un quinto de la velocidad; la 6, la mitad de eso (1/10), y cambia las torres de Biblioteca,
  Estelar y Tiempo (`L.v6`; la prueba comprueba cada torre con la lista de su versión:
  `PD.towersFor(r, ve)`); la 7 les suma tres defensas nuevas (Telar de Ámbar, Yunque Estelar
  y Pilón de la Aurora, `L.v7`); la 8, las de la cuarta era a Tiempo; la 9 ablanda los reinos
  16–20 (`L.v9`). Para un cambio de reglas, mejor esto que subir `VERSION`
  a secas: eso descarta las partidas guardadas a medias de todos.

`sospecha()` (filas sin prueba): más de 100 rondas, o menos de 5 s de juego por
ronda.

## El juego solo manda lo que supera el récord

`main.js` escucha las tablas de los reinos abiertos al abrir (`recorreTablas`) y
manda con `Club.result` cada ronda que supera la que ya está en la nube. La deja
anotada (`save.pend`, con su prueba) hasta que la tabla la tiene: si la pestaña se
cerró antes de guardarla, se manda al volver a abrir. Una partida que no bate el
récord no se verifica ni se guarda.

La página guarda **una sola prueba por cuenta y reino**: al escribirse la fila nueva
borra la del récord anterior (la regla deja al dueño borrar sus pruebas salvo la que
nombra su fila), y la guarda **compacta** (`v: 2`: las jugadas en un texto, una letra
por código y números en base 36, el paso como lo que avanzó en su tramo; ver
`compacta`/`expande` en `verifica/prodefender.js`; A–G las jugadas de siempre, H el pacto
e I el Poder del Reino de la tercera era, J el toque de la quinta). El juego sigue mandando la `v: 1`;
el verificador acepta las dos y expande la `v: 2` antes de rehacerla.

## Límite honesto

Un programa que juegue de verdad saca una prueba válida, y la prueba no dice
quién estaba frente al teclado. Tampoco se verifica que el reino estuviera
desbloqueado (eso vive en el navegador): jugar el Vacío sin pasar por el Prado
exige igual jugar sus rondas. La prueba de cada récord queda en `soloPruebas` y
se puede auditar después; un navegador que no sea Chromium podría redondear
alguna función matemática distinto y no cuadrar en una auditoría hecha en Node,
así que un rechazo de auditoría aquí no es, por sí solo, prueba de trampa.
