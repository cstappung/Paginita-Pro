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

## Piscinas (nivel 3): llenar la honda
- **El recorrido**: la salida es una escalera cortada sobre la honda (2,2 m, `hondo` = 2). Cada otra piscina tiene un tapón (`mapa.cajones`, `t: "desague"`); sacarlo manda su agua (`v`, su superficie) a la honda. Hace falta `mapa.cuota` (`P.cuota`, 30 % del total). Con la cuota y el paso abierto, `est.nada` = 1: se nada y se sube.
- **Rejas** (`mapa.rejas`): cada una flota en la piscina `poza` y lleva su número `n`. Tres zonas (`sala.zona`): 0 donde se despierta, 1, y 2 la sala de la honda. La piscina que sostiene una reja siempre queda de este lado. Todo lo que ponga a alguien en el mapa (despertar, quedar preso, el segundo jugador) pasa por `Piscinas.llega` o no cruza muros, o queda atrapado.
- **Rebalse**: tras cada tapón el agua tapa los bordes 13 s + 1,6 por piscina vaciada; el Bañista llega a todas partes y ningún tapón cede (`cede`, suceso `nocede`). Sin esa espera los jugadores simulados vaciaban todo en 40 s. En calma no puede estar en lo seco ni en una piscina vacía: `banista.js` rehace `pisaInq` cuando cambia la `firma`.
- **La final espera a la reja**: si la honda se llenara con la zona 2 cerrada, el agua quedaba arriba para siempre y no se podía sacar el tapón que faltaba. `paso` pide `lleno >= 1` **y** `abierta(est, 2)`.
- **Por la red viajan solo los tapones** (`est.caj`, suceso `registra`). Altura de cada piscina (`est.poz`), rejas y cuota se calculan igual en cada equipo; `rebalsa`, `escurre`, `reja` y `honda` son sucesos locales. `est.tab` son los tercios de la cuota: lo usan la tensión y los sucesos.
- **Dibujo**: la altura del agua es por piscina (`uPoza`, y `tPoza` dice de cuál es cada celda); no uses `uAgua` para una piscina, es la lámina de los bordes. El reflejo se calcula a una sola altura, la de la piscina con agua más cercana.
- La sala de la honda no tiene tubos encendidos: la luz viene de la escotilla y los ojos se ajustan con `ctx.bengala`. Sin eso la pantalla se quema en blanco.
- Pruebas: `tests/trastienda-piscinas.test.cjs`.

## Niveles 6 y 7, el hospital y el supermercado (Pía, 26 dic 2026)

Pedido: que cada nivel tenga un objetivo distinto, y no «activar tres cosas y
salir por una puerta». El 6 es **escapar** y el 8 es **cazar** (el supermercado fue el 7 hasta el 27 dic 2026). Ninguno usa
tableros, fusibles ni escondites.

- **Dónde está.** Motor: `motor/hospital.js` y `motor/super.js` (plano, monstruo,
  robot, avisos por la red). Pantalla: `src/trastienda/fondo/` (`mundo.js` reparte;
  `hospital.js` y `super.js` ponen las cosas; `bestias.js`, los dos monstruos;
  `partida.js`, sucesos y luz; `sonido.js`; `textos.js`). Modelos: `trastienda3d/esculpe_fondo.py`
  y `muebles_fondo.py` (`piezas_fondo`, se baja al entrar). Sonido: `sonidos_fondo.py` → `audio/fondo.mp3`.
  En lo compartido solo hay enganches: `propio(est)` en `motor.js`, `deFondo` en
  `main.js`. Un nivel nuevo con reglas propias se agrega igual.
- **Dos sucesos para todo**: `hace` (lo de una persona) y `pasa` (lo que decide
  quien dirige). Van por la red y los aplica `aplica` de cada nivel; lo nuevo entra ahí,
  no en `MIOS`/`SUYOS`.
- **Los niveles 1 a 5 no cambian con la misma semilla** por culpa de estos dos: se comparó plano y partida.

### 6, el hospital: el Camillero
- Un corredor de 208 tramos que dobla sobre sí mismo. La alarma suena sola: no se puede esperar al comienzo.
- No se cansa y va más rápido que quien camina. Se le gana botando cosas (`tum`), cerrando cortafuegos (`cor`, `vida` 8,5, 7 y 6 s) y no siguiendo los letreros chuecos (`miente`), que llevan a un fondo ciego.
- El letrero derecho siempre dice la verdad y el chueco siempre miente: es la única pista, una prueba lo comprueba. Nunca van tres iguales seguidos.
- Después de cerrar un cortafuego hay 3 s en que seguir apretando no lo abre (`cerroT`): la misma tecla hace las dos cosas y la gente la deja apretada.
- Al atraparte se despierta en el último cortafuego que alguien pasó (`hito`).
- Si una puerta está entre él y alguien se decide por el camino a pie (`medio`), no por el lado: el pasillo da la vuelta y él cruzaba puertas cerradas.
- Medido (12 partidas): sin cuidado 1, cuidado medio 10, mucho 12, de a dos 12. Dura cerca de 2 min 40 s.

### 8, el supermercado: la Rastrera
- No ve ni oye: sigue las pisadas unos segundos detrás. El piso mojado no las guarda y lava los zapatos; la carne de los congeladores la distrae.
- Ganar: que cruce una cámara de frío detrás de ti, bajar la palanca con ella adentro y **mantener** el frío (6,5 s la cría, 9 la madre). Si se suelta, rompe la cortina y esa cámara no sirve más un rato (`rota` 40 s).
- La puerta de calle no se abre con la primera: era la cría. La segunda es más grande y sale a los 13 s.
- Cada cámara tiene palanca en las dos bocas. Sin eso no hay por dónde salir y volver.
- Es la escena más pesada (680 mil triángulos): lo lejano usa piezas simples, `DESDE` y `LEJOS` en `fondo/mundo.js`. Mueble nuevo con detalle: necesita su versión `…Lejos`.
- Medido: 7 a 8 de 8 con cuidado, una o dos personas.

### Trampas
- `aTinte` solo tiñe metal y tela.
- La captura mueve huesos que otros cuadros también mueven: las posiciones se ponen, no se suman (la Rastrera salía volando).
- La barra de «Aire» y «Frío» (`N.barra`) va arriba (`.ts-aliento.alto`): abajo quedaba debajo del aviso de la tecla.
- Pruebas: `tests/trastienda-fondo.test.cjs`. 

## La cumbre (nivel 7): cobijarse bajo los pájaros
Pedido de Pía (26 dic 2026): los Opium Bird de internet, realistas, con buen
plumaje; **no difícil, sino de muy mal rollo**. Va entre el hospital y el supermercado
(ella lo pidió): la puerta de urgencias da al cerro y la de arriba es de una cámara de frío del súper.

- **Dónde está.** Motor: `motor/nieve.js` (cerro, reglas, robot; se lee desde su cabecera).
  Pantalla: `src/trastienda/nieve/`: `ave.js` el pájaro y su plumaje, `cerro.js` la malla, `cielo.js`,
  `gente.js` (los que se quedaron, y las dos puertas), `partida.js`, `sonido.js`, `textos.js`, `umbral.js` (su puerta en la antesala).
  Sonido: `sonidos_nieve.py` y después `cancion_nieve.py <mp3>` → `audio/nieve.mp3`. No usa texturas ni modelos bajados: abre en unos 6 s.
- **El motor sigue siendo plano**: la altura (`mapa.alto`) es solo para dibujar y la cámara.
- **Nada hace daño si haces caso.** Los pájaros no persiguen; se mueven solo en lo blanco y eso es el susto. No agregar un perseguidor.
- El canto manda: es la única pista cuando no se ve. Sale del pájaro que canta más cercano y la prueba exige uno por tramo.
- Hojas 70–76; el supermercado pasó a 80–86. `corre()` (`avance.js`) traslada una sola vez lo guardado de antes (`orden8`); `sin7`: abrió el 8 sin haber hecho el 7.

### El plumaje
- Son cintas instanciadas con borde suave (`alphaToCoverage`), no una textura: se mueven en el sombreador con el viento, la respiración y el paso.
- `uVe` abre las plumas entre tus ojos y su cara cuando estás debajo: sin eso la cara quedaba tapada justo en el momento importante.
- Estando debajo, la niebla no cuenta el primer metro y medio (`tapa`, `comun.js`), o la cara sale lavada.
- `uDura`: en «baja» no hay suavizado de bordes y las plumas se recortan duro.
- Quien se dibuja en la ladera (`mapa.lejos`) necesita su saliente (`repisas`): parados en la pendiente se veían flotando.

### Medido y probado
- Con jugadores simulados se llega casi siempre (la prueba pide 5 de 6 con cuidado y 3 de 6 sin él); dura unos 3 min 20 s.
- Pruebas: `tests/trastienda-nieve.test.cjs`. Escena de Novedades: `trastiendacumbre` (reemplazó a `trastiendaurgencias`).
- **La canción** (`l_cancion`, 80 s de «Interface», de Sgarz) la puso Pía el 27 dic 2026 sabiendo que no se le conoce licencia. Para sacarla: volver a correr `sonidos_nieve.py` sin `cancion_nieve.py`; el juego vuelve solo al canto propio (`l_canto`).
- Suena dos veces a compás: pareja en todo el cerro (`lecho`) y desde el pájaro más cercano, que guía. Con solo la segunda no se oía: se parte a 17 m.
- Casi toda su fuerza está bajo 150 Hz y un parlante chico no la da: `cancion_nieve.py` la ecualiza. Una grabación nueva se compara de 200 a 6000 Hz, no por volumen total.
- Medido en la mezcla (200–6000 Hz): al partir, la canción va unos 10 dB sobre el viento; en el viento blanco, casi parejos. Pía pidió el viento más bajo: no subirlo.

## Túneles (nivel 2): traer la llama
- **Túneles, el objetivo: traer la llama** (`motor/fuego.js`, reglas en su cabecera; `src/trastienda/fuego.js` lo dibuja y lo dice). Del fogón (`mapa.fuego.fogon`) a la caldera junto a la compuerta; tapar el farol es la tecla de la linterna. `mapa.tableros` va **vacío** y `est.tab` pasa de golpe a [1,1,1] cuando la presión llega a 1: así todo lo de la salida sirve igual. Todo cambio pasa por `cambia` (lo cuenta en `est.fue.n`); por la red viaja el estado entero y manda el `n` más alto. Al sacar la llama se apagan las lámparas (`oscuro`, `main.js`): el farol tiene que ser lo que alumbra. `ductos` va en el orden de los colores de `CINTA`: fogón rojo, rincón blanco, caldera azul. Las luces de lo que arde son 4 y se comparten con las bengalas.

## La voz (solo en sala)
- La conexión es `colabtex/src/juegos/voz.js` (la de Yemas y Basta) **dentro del marco**; el cartero solo presta el buzón (`fb.senalVoz`, mensajes `voz`). Sin reglas de Firebase nuevas. El marco necesita `microphone` en `allow`.
- Para `voz.js` el micrófono siempre es «pulsar»: abrir, cerrar o mantener lo decide `abierto()` en `voz.js` de aquí.
- Contexto de audio propio: el del juego se duerme en el menú (`calla`) y ahí se sigue hablando. El `<audio>` de cada par existe pero mudo: sin él, Chrome entrega silencio.
- Distancia caminando (`porDonde`), no en línea recta; a 26 m se pierde. Quien salió o murió no se oye adentro (soplaría dónde está él); al terminar, todos con todos.
- La voz va 60 ms detrás de quien detecta si alguien habla: sin eso la llave se come la primera sílaba. Nivel de cerca, unos −16 dB: como Tomás; más alto tapa los pasos.
- **Hablar no atrae a los monstruos** (decisión pendiente de Pía): cambiaría la dificultad medida.

## Teclas: que nada saque del juego
- Una tecla que abre un panel **corta el evento** (`control.js`): el mismo Tab llegaba a `interfaz.js`, cerraba las notas y acababa en la pausa. Las que abren o cierran ignoran la repetición.
- Agacharse es solo C. Nunca volver a poner una acción en Ctrl: Ctrl+W cierra la pestaña y Ctrl+Tab la cambia, y no se puede evitar en ventana.
- A pantalla completa, `juegos/candado.js` pide Escape, Ctrl+W y Windows (solo Chrome y Edge, y solo la página de arriba: en sala lo hace el cartero). Los permisos de Alt+Tab no se tocan.
- En la pausa el foco da la vuelta dentro del panel; en la portada incrustada no, para no atrapar a quien navega con teclado.
