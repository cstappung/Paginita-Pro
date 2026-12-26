# Trastienda (terror en los Backrooms)

Primera persona, realista, de tensión. Idea central: para abrir la salida hay
que bajar tres tableros, y cada uno apaga un tercio del lugar. El Inquilino
camina cuando tú caminas y da **un paso de más** cuando te detienes.
Cinco niveles: 1 oficinas (el Inquilino), 2 túneles (el Farolero), 3 piscinas
(el Bañista), 4 hotel (el Botones), 5 fiesta (el Animador). Sala de 2 a 4 (`JUEGOS.trastienda`) y para una persona, a solas o
con Tomás (`bots-trastienda` en `SOLOS`: se abre en su propia página, sin
clasificación; los récords quedan en el equipo). Falta: clasificación.

## Dónde está cada cosa
- `motor/` (sin pantalla, corre en Node): `mapa.js` (plano por semilla, celdas de 0,2 m), `motor.js` (reglas, 60 pasos/s, `est.jug[]`, `est.ev`), `red.js` (qué se cuentan los jugadores), `robot.js` (jugador de mentira y el compañero), `fuego.js` (la llama de los túneles), `farolero.js`, `banista.js`, `botones.js` y `animador.js` (los monstruos 2 a 5), `hotel.js` (el objetivo del 4).
- `colabtex/src/trastienda/` → `trastienda.js` con `npm run build:trastienda`. `agua.js` (reflejo, olas) y `piscinas.js` + `piscinas-juego.js` (lo propio del nivel 3: dibujo y frases), `vapor.js` (túneles), `adornos.js` (hotel y fiesta: relojes, ascensor, tortas, globos, letrero), `hotel.js` + `libreta.js` + `textos-hotel.js` (recepción, retratos, libreta de sospechosos). `luz*.js` calcula la luz con rebotes en workers; `materiales.js` los sombreadores; `mundo.js`, `criatura.js`, `cuerpo.js` (miedo, cansancio, respiración y pulso: una sola cuenta que leen la vista, el sonido y `salida.js`), `hojas.js` (las hojas y los planos, dibujados en canvas; la misma imagen va en el piso, en la mano y en el lector), `vista.js` (cámara, manos, linterna), `companeros.js` (los otros: traje, linterna, nombre), `enlinea.js` (habla con la sala), `salida.js` (post), `sonido.js`, `cercania.js` (lo que el lugar hace cuando él se acerca), `control.js`, `interfaz.js`, `textos.js` (notas de Nora), `voz.js` (chat de voz; `voz-reglas.js` quién oye a quién, `radio.js` el efecto).
- `colabtex/trastienda3d/`: `texturas.py`, `esculpe.py [inquilino|mano|traje]`, `muebles.py`, `muebles_alto.py` (los del hotel y la fiesta, en `piezas_alto`, 2,6 MB: se bajan al entrar a uno de esos niveles y no en la antesala) (necesitan `pip install bpy numpy scipy scikit-image pillow`), `suelto.py` (un solo .html para probar).
- La sala: cartero `colabtex/src/juegos/trastienda.js` (malla WebRTC, como Boxhead) y `redTrastienda` en `motor.js`.
- `audio/fuente/`: `sonidos.py` fabrica los tres mp3 de arriba, `sonidos_hondo.py` el de los niveles 2 y 3 (`hondo.mp3`, que se baja solo al elegirlos), `sonidos_alto.py` el de los 4 y 5 (`alto.mp3`), `taller.py` lo que comparten y `voces.py` las voces (`voces.mp3` + `voces.json`: inicio y duración de cada frase). Orígenes y licencias: `ORIGEN.md`.

## Los cinco niveles (`est.nivel`)
- **El mismo esqueleto con otros nombres.** Tablero, fusible, cajón, casillero y lata son en los túneles (que no tienen tableros ni fusibles: ver abajo) caja de herramientas, casillero y bengala; en las piscinas no hay tableros ni fusibles, el cajón es un tapón y el resto es silla alta y boya; en el hotel maleta, ropero y espejo (no hay tablero ni fusible: su objetivo es otro); en la fiesta torta, careta, regalo, mesa con mantel y caja de aplausos. El motor usa siempre los nombres del nivel 1; lo que se lee está en `NIVELES` (`textos.js`) y lo que suena, en `OTRO` y `DICE` (`sonido.js`). Un suceso nuevo se pone una vez y se traduce ahí.
- El nivel 1 no puede cambiar con la misma semilla: lo de abajo va siempre tras `nivel > 1`.
- Las hojas van de 10 en 10 (0–6, 10–16… 40–46), los planos desde 100. Récords por nivel (`marcas.js`).
- **Túneles**. El Farolero ve luces a 24 m; con su lámpara encendida solo ve lo que alumbra (8 m). Al ver una la **apaga** (`acecha`): 1,3 s inmóvil, que es el momento para apagar la tuya y moverse, y va a donde estabas. Una nube de vapor (`nube`, `tapa`) corta la vista de los dos; sopla 8 s y descansa 4. La bengala lo deja `bobo` 22 s. En el casillero, «aguantar» es cerrar los ojos.
- **Túneles, el objetivo: traer la llama** (`motor/fuego.js`, reglas en su cabecera; `src/trastienda/fuego.js` lo dibuja y lo dice). Del fogón (`mapa.fuego.fogon`) a la caldera junto a la compuerta; tapar el farol es la tecla de la linterna. `mapa.tableros` va **vacío** y `est.tab` pasa de golpe a [1,1,1] cuando la presión llega a 1: así todo lo de la salida sirve igual. Todo cambio pasa por `cambia` (lo cuenta en `est.fue.n`); por la red viaja el estado entero y manda el `n` más alto. Al sacar la llama se apagan las lámparas (`oscuro`, `main.js`): el farol tiene que ser lo que alumbra. `ductos` va en el orden de los colores de `CINTA`: fogón rojo, rincón blanco, caldera azul. Las luces de lo que arde son 4 y se comparten con las bengalas.
- **Piscinas**. El Bañista no ve ni oye: siente `j.ola` (0 quieto o en lo seco, más con profundidad y velocidad). Vive en la capa `CAPA`, que solo dibuja el reflejo; el agua lee su opacidad 2 como seña para hacer el espejo casi entero ahí: **si se pierde, el nivel deja de tener monstruo**. Al llegar se para debajo de ti (`debajo`, 4,6 s): inmóvil se va, moverse es `movio`. `hondoEn` es la altura del fondo; `j.hund`, cuánto bajaste. **Objetivo propio** (Pía, 25 dic 2026: ningún nivel debe repetir «activa tres cosas y sal»): llenar la piscina honda, en `motor/piscinas.js`; reglas y trampas en `CLAUDE-DETALLE.md`. En la silla, «aguantar» es agarrarse mientras la sacude.
- **Hotel**. El Botones solo camina si nadie lo ve: verlo es tenerlo delante **con luz** (`mirado`, `botones.js`). Antes de tomarte toca la campanilla y espera (`AVISO`): sin ese segundo no hay cómo salvarse. Mirarlo harto (`q.harto`) lo hace irse. Los relojes andando cortan la luz (`est.negro`) y ahí avanza. El espejo lo deja quieto. **Objetivo: averiguar quién era**: libro del mostrador, ropero de su pieza, dos maletas y él mismo dan 5 pistas; se descuelga su retrato, se le muestra y él guía al ascensor. `est.tab` ahí no lo toca nadie: cuenta cuánto se sabe (1 con dos pistas, 2 con cuatro o un error, tres cuando recuerda). Reglas y trampas: `CLAUDE-DETALLE.md`, «El hotel».
- **Fiesta: el trencito** (`motor/fila.js`, dibujo `fila.js`, música `sonido-fila.js`). Aquí no se activa nada: con una careta de los regalos (`est.llevan`, vale por todo el grupo) te metes en el hueco de la fila de invitados (`est.fila.sit`, uno por persona) y haces lo mismo que ellos hasta la puerta. Las tortas las soplan **ellos** (`sopla`, no `corte`); la puerta se abre solo con la fila. El detalle, en `CLAUDE-DETALLE.md`.
- **El Animador**: mirarlo le infla la cabeza (`q.ve`, 0 a 1, viaja por la red); en la fila también la inflan moverse, no agacharse, correr, la linterna y salirse (`sospecha`). Llena, corre. Los ojos se cierran en cualquier parte (`j.aguanta` fuera del escondite, solo aquí) y se le sigue por el tarareo. El letrero lleva el nombre de `sessionStorage` `jg.nombre`, que la página pone al entrar y borra al salir de la cuenta.
- Los dos usan los mismos huesos que los demás (`criatura.js`), y `alto.mp3` **no trae los lazos de `hondo.mp3`**: en `bucles()` la rama de `nv > 3` va primero o el juego se cae al empezar.
- Medido con jugadores simulados (ganadas): túneles 11 de 12 descuidado, 21 de 24 cuidadoso, 4 de 8 con Tomás (el robot sabe el camino; lo atrapa 1,6 veces por partida, igual que con el objetivo viejo); piscinas 5 de 12, 12 de 12 y 20 de 20; hotel 11 de 12, 12 de 12 y 6 de 6 (el más amable); fiesta (con la fila) 6 de 12, 4 de 4 y 4 de 4, unos cinco minutos. Volver a medir antes de tocar números.

## La antesala y los niveles abiertos (Pía, 25 dic 2026)
- **Cinco nichos y cuatro circuitos de luz**: el primero va con la sala, 4 y 5 comparten uno, y al quinto cerrado lo tapa la mancha de `uNegro` (`main.js`). Un sexto necesita otra solución.
- **`nivel` 0 es la antesala** en `main.js`, la sala y los textos; en el motor es `est.sala` (plano `M.sala`, no `genera`) y `est.nivel` queda en 1. Ahí `paso` retorna antes del monstruo y del final.
- **Abiertos = el más hondo pasado + 1.** Lo decide solo `trastienda/avance.js`: cuenta `paso` y también los récords viejos (`mejor`), para no quitarle nada a quien ya había salido. `juegos/trastienda-avance.js` lo junta con la cuenta (`users/<uid>/club/trastienda`, sin reglas nuevas).
- **En una sala mandan los niveles de quien la abrió** (`est.hastas`, `quienAbre`); los demás no necesitan ninguno. Si se va, o calla 25 s (`mudo`), abre otro con los suyos.
- La sala nace con `variante` «puertas» (antesala) o «oficinas» (quien la abre no ha salido nunca): lo pone `crear()`, no hay opción en la ficha. La puerta es la jugada `nivel`; vale la primera, y mientras no llegue el reductor ignora `hecho` y `cierra`.
- **«Volver a jugar» es una revancha que nadie pide**: el anfitrión lo aprieta en el final, la página crea la sala nueva y los demás van solos (`sigue()`); parte cuando llegan todos o a los 10 s con dos. A los 25 s sin respuesta puede partir cualquiera.
- **El marco no se desmonta en ese salto** (`salto` en `juegos-main.js`, `pasa()` en el cartero, `reempieza()` adentro): se perderían la pantalla completa y la voz. Al agregar estado al cartero, reiniciarlo en `pasa()`.
- `red.js` recibe `lugar` (partida y nivel) y bota lo que llega de otro: uno puede seguir en la antesala o en la partida anterior mientras otro ya bajó.
- `ui.fin` tiene que soltar los botones (`ocupa(false)`): el marco es el mismo, y quedaban apagados en la segunda vuelta.

## Reglas
- El motor es determinista: nada de `Math.random` ni reloj ahí; todo lo que se ve u oye sale de `est` y `est.ev`. Es lo que permitirá que un anfitrión lleve la partida de varios.
- `genera` reintenta hasta un plano que se pueda ganar y donde se despierte con luz. Si agregas muebles o salas, `tests/trastienda.test.cjs` lo comprueba.
- Justicia del Inquilino: pausa de 0,7 s al descubrirte; fuera de una persecución solo te atrapa al tocarte (1 m); atraparte cancela el llamado del tablero, y despertar da calma. No quitar.
- La luz va separada por circuito (rojo, verde, azul = tableros 0, 1, 2; alfa = tubos que parpadean): apagar es multiplicar, no recalcular.
- El brillo de los tubos se limita por la luz que llega al punto (`FIN`, `materiales.js`): sin ese tope los rincones oscuros chispean.
- El reflejo de los tubos supone su grilla (x = 1,2 + 3a, z = 0,9 + 2,4b). Mover los tubos rompe el brillo.
- Sonido: cada ruido entra por la esquina por la que llegaría (`porDonde` en `oido.js`, usa `jug.dist`): siguiendo el sonido se llega, y un test lo comprueba. Un parlante recién hecho se pone con `planta`, no con `pon` (ese desliza: el golpe partía sonando en la esquina 0,0 del plano). Ningún ruido de ambiente puede parecer golpes con dirección: la gente los seguía buscando a alguien. Los tubos solo zumban con corriente. No poner música: el silencio después de cortar es el susto.
- La cabeza del Inquilino es una malla aparte más fina, pegada en el cuello; sus puntos van enteros con el hueso `cabeza` o la mandíbula se estira.
- Cerca (menos de 8 m) la cara te sigue; al atraparte la cámara va a `criatura.cara()` y la linterna lo alumbra desde abajo.
- Opciones para gente sensible: «tranquilo», sin destellos, sin sustos, menos movimiento, subtítulos de sonidos. Todo evento sonoro nuevo lleva su subtítulo con `dice()`.

## Lo que dejó la evaluación (dic 2026): no deshacer
- **Se entiende en el primer minuto**: `despierta()` (`mapa.js`) pone la nota 0 delante de los ojos, bajo un tubo encendido, con un ducto a la vista; la sala de partida tiene una puerta abierta, la primera de `hojas`. La nota 0 dice el objetivo entero y `.ts-meta` lo recuerda (`pista()`).
- **Nada se usa a través de un muro**: `alFrente` en `objetivo()`. Todo lo nuevo que se use pasa por ahí.
- **Cada captura dice por qué**: el tercer dato de `atrapa` (`casillero|respira|abre|alcanza|roza`) y su texto en `PORQUE`. Una causa nueva necesita los dos. Antes de sacarte del casillero golpea dos veces en 1 s (`golpea`).
- La cara al atraparte: la cámara primero retrocede y después apunta; `criatura.s.sep` cuida la distancia. Sin eso la cara quedaba cortada.
- **Quién eres**: Ariel Vidal, de mantención; la orden de trabajo (`DE_ORDEN`) sale una vez. Las mangas llevan el color del traje (`vista.traje`).
- **Sucesos** (`SUCESOS`): dos por partida, de la semilla, distintos de los anteriores (`op.evita`). El teléfono necesita `mapa.fono`.
- `marcas.js` (`localStorage`, `jg.trastienda.marcas`): mejor tiempo por modo y hojas leídas. Las notas desde `ORDEN` no cuentan.
- **Aguantar la respiración alcanza** (`K.aliento` 25 s, llegas al menos con 21 y vuelve en `K.toma` 2,5 s; Pía pidió dos veces que fuera más fácil): si te escucha y no respiras, `desiste`, se va caminando a 13–19 m (`q.seva`) y recién ahí desaparece; sus pasos dicen cuándo soltar el aire. Con 9 s, y él rondando después de escuchar, encontraba a 43 de cada 100. Sigue costando que te vea entrar, respirar o el tercer uso del mismo casillero.
- **La puerta por dentro está quieta** (`cas` y `cab` en `vista.js`, `hueco` en `salida.js`): cada punto de la pantalla se cruza con la chapa a 26 cm de los ojos, y lo que se mueve es la cabeza (se asoma, se agacha, respira). Antes el hueco seguía a la mirada. El miedo no ondula las rendijas (`firme`). La cámara sigue afuera de la hoja (0,34 m): el modelo del casillero es macizo.
- **Encerrados** (`golpes()` en `sonido.js`): suenan desde el frente del casillero (`fx, fz`; el centro cae a veces al otro lado del muro), casi sin eco (el eco no tiene lado), solos cada 4 s sin atraerlo, y la puerta tiembla (`mundo.tiembla`). De cerca se ve el nombre.
- **Se siente venir** (`cercania.js`): manchas en muros y cielo (`uMal`), bajón de luz y polvo con cada pisada, sacudón (`vista.pisa`) y un golpe grave (`peso`). Sin destellos la luz solo decae despacio. Solo pantalla: el motor no sabe.
- Las pisadas se fabrican sin el vaivén inaudible de la grabación (`lo=42`): se comía el volumen y unas salían al triple que otras.
- La dificultad y el ritmo se midieron y están bien: no subirlos ni bajarlos sin volver a medir.

## Tomás
- Cerebro en `robot.js`; con `lider` acompaña, sin él juega solo (lo usan las pruebas). Avisa solo de lo que puede ver u oír, a lo más cada 20 s. No baja tableros mientras vivas.
- `T`, LB o su botón: esperar o seguir (`j.orden`). Escondido o esperando apaga la luz y se agacha. Pisa más suave que tú (`e.suave`), porque si no atrae al Inquilino.
- Una frase nueva va en cuatro lados: `FRASES` de `robot.js` (cuántas), `FRASES` de `textos.js`, `voces.py` y volver a fabricar el audio (las que solo son del hotel, en su propia tira: `voces.py <carpeta> hotel`). Una prueba los compara. Terminada en `T` es solo de los túneles en `P` solo de las piscinas, en `H` del hotel y en `F` de la fiesta; sin letra, sirve en todos.

## Tu cuerpo y tus cosas
- La carrera parte en `K.parte` y llega a `K.corre`; bajo 40 % de aire baja hasta `K.agota`. El aire vuelve tras `K.espera` quieto o caminando. Cansado jadeas (ruido que él oye) y aguantas menos la respiración.
- Entrar y salir del casillero es un estado (`j.tras`, `trasQ` 1 o −1): mientras dura te ve. `entra`/`sale` son el comienzo; `adentro`/`afuera`, el final, y solo locales. Repetir casillero (`est.usos`) hace que lo abra.
- Dos de tres tableros parten sin fusible (`mapa.faltan`; el más cercano lo tiene). Los fusibles (`est.llevan`) y los cajones (`est.caj`) son de todo el grupo y viajan en `o.w`. Hay cuatro para dos huecos: no bajar de tres.
- Lata: suena donde cae (`K.oyeLata`) y él va. Linterna de frente a menos de 6,5 m: `q.ciego` 1,5 s, una vez cada 16 s.
- El miedo (`cuerpo.miedo`) mueve la vista doble, el túnel y el latido en `salida.js`. Tope a propósito: al máximo tiene que leerse dónde está él. «Tranquilo» y «menos movimiento» lo bajan; al atraparte se atenúa para que se vea la cara.
- La cámara inclina sola la vista en cajones, fusible y palanca (`s.aten`): sin eso la mano queda fuera de cuadro.
- El grito (`migrito`) es una grabación de Freedoom (BSD, licencia en `audio/fuente/voz/`), no síntesis.

## En grupo
- **Cada uno mueve su cuerpo; uno solo dirige** (`est.rol`): mueve al Inquilino y decide a quién atrapa. Si se calla 2,2 s lo releva el de menor número; `ep` crece y manda el más alto. Quien calla 45 s sale de la cuenta (`falta`) pero **vuelve como estaba** al primer paquete (`vuelve`); solo `va` (dejó la sala) es para siempre. Confundirlos mataba al que contestaba una llamada o cargaba lento.
- Lo que alguien hace va numerado y se repite 3 s, porque el canal pierde paquetes. Un suceso nuevo del motor tiene que entrar en `MIOS` o `SUYOS` (`red.js`) y en `aplica` (`motor.js`), o los demás no se enteran.
- Al recargar la página cambia `marca` y la cuenta parte de cero; sin eso se ignoraba todo lo que hacía quien volvía.
- Atrapado: encerrado en un casillero (`preso`) hasta que otro lo saque. A la tercera, o a los 150 s, o si no queda nadie libre: fuera.
- A la base va solo `hecho` (sale o muere, una vez por persona) y `cierra`. Ganan los que salen (`eq:afuera`).
- En una sala, «Entrar» de la portada (`accion("solo")`) no cambia `grupo`: si pasa a `null`, cada quien queda jugando solo sin aviso. Probar la sala con ese botón, no llamando a `accion`.
- En línea nunca se pausa: con el menú abierto el mundo sigue. Solo y con Tomás sí (`corre()`, `main.js`).
- Los nombres van en `.ts-nombres` con `translate="no"`.

## Que nadie quede pegado (`tests/trastienda-trabas.test.cjs`)
- **Choques** (`empuja`): se saca primero del más hondo y se vuelve a mirar; si no cabe, resbala por un eje o se queda donde estaba. En orden de lista, una rendija entre mueble y muro clavaba para siempre.
- Un mueble puesto tarde puede tapar un cajón: `alcanza` (`mapa.js`) lo quita y pasa lo que guardaba a otro, **sin usar el azar** (los planos no cambian).
- Lo mantenido se cuenta por cosa (`hazQ` y `hazI`): cambiar de cosa parte de cero, y la que ya tienes gana al mover la vista.
- Quien toma el relevo no sabe lo que el otro monstruo guardaba (`q.sosp`): cada estado tiene que aguantar que falte.
- **Todo archivo se baja con `baja.js`** (cuatro intentos), nunca `fetch` a secas. Si igual falla, `ui.reintenta` ofrece el botón, y antes hay que soltar el mouse (`ctl.deja()`) o no se puede apretar.
- Todo lo que se le pide a la sala lleva `plazo` (15 s): si no contesta, los botones vuelven.
- `salva` y el `try` por suceso (`main.js`): un error de dibujo o de sonido no detiene el cuadro. `despide` sigue mandando 4 s después del final, o los demás no se enteran del último suceso.
- Al pausar, `control.js` suelta teclas y dedos (`suelta`): si no, se volvía caminando solo.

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

## Probar
- Varias pestañas sin sala: `?canal=x&n=2&yo=0`, `?canal=x&n=2&yo=1` (BroadcastChannel).
- Sala de verdad: emuladores de Firebase y dos cuentas de prueba (`window.__FIREBASE_EMU`, ver `docs/claude/firebase.md`).
- `window.__trastienda`: `para = true` detiene el dibujo; `avanza(n, entrada)`, `pinta()`, `pon(x, z, giro, alza)`, `sinNegro()`, `ciego = true` (no dibuja), `ctx.muestraInq`, `ctx.libre(camara, criatura)` para capturas.
- `?nivel=0` a `5`, `?semilla=`, `?c=alta|media|baja`, `?dpr=`, `?dedos` (controles táctiles), `?fps`.
- En la nube no hay tarjeta de video: con `c=alta` va a ~1 cuadro/s; sirve para mirar, no para medir fluidez.
