# Trastienda (terror en los Backrooms)

Primera persona, realista, de tensión. Idea central: para abrir la salida hay
que bajar tres tableros, y cada uno apaga un tercio del lugar. El Inquilino
camina cuando tú caminas y da **un paso de más** cuando te detienes.
Estado: zona 1 (oficinas), publicada el 23 dic 2026: sala de 2 a 4
(`JUEGOS.trastienda`) y para una persona, a solas o con Tomás
(`bots-trastienda` en `SOLOS`: se abre en su propia página, sin clasificación;
los récords quedan en el equipo). Falta: túneles, piscinas y clasificación.

## Dónde está cada cosa
- `motor/` (sin pantalla, corre en Node): `mapa.js` (plano por semilla, celdas de 0,2 m), `motor.js` (reglas, 60 pasos/s, `est.jug[]`, `est.ev`), `red.js` (qué se cuentan los jugadores), `robot.js` (jugador de mentira y el compañero).
- `colabtex/src/trastienda/` → `trastienda.js` con `npm run build:trastienda`. `luz*.js` calcula la luz con rebotes en workers; `materiales.js` los sombreadores; `mundo.js`, `criatura.js`, `cuerpo.js` (miedo, cansancio, respiración y pulso: una sola cuenta que leen la vista, el sonido y `salida.js`), `hojas.js` (las hojas y los planos, dibujados en canvas; la misma imagen va en el piso, en la mano y en el lector), `vista.js` (cámara, manos, linterna), `companeros.js` (los otros: traje, linterna, nombre), `enlinea.js` (habla con la sala), `salida.js` (post), `sonido.js`, `control.js`, `interfaz.js`, `textos.js` (notas de Nora).
- `colabtex/trastienda3d/`: `texturas.py`, `esculpe.py [inquilino|mano|traje]`, `muebles.py` (necesitan `pip install bpy numpy scipy scikit-image pillow`), `suelto.py` (un solo .html para probar).
- La sala: cartero `colabtex/src/juegos/trastienda.js` (malla WebRTC, como Boxhead) y `redTrastienda` en `motor.js`.
- `audio/fuente/sonidos.py` fabrica los tres mp3 y `voces.py` las voces (`voces.mp3` + `voces.json`: inicio y duración de cada frase). Orígenes y licencias: `ORIGEN.md`.

## Reglas
- El motor es determinista: nada de `Math.random` ni reloj ahí; todo lo que se ve u oye sale de `est` y `est.ev`. Es lo que permitirá que un anfitrión lleve la partida de varios.
- `genera` reintenta hasta un plano que se pueda ganar y donde se despierte con luz. Si agregas muebles o salas, `tests/trastienda.test.cjs` lo comprueba.
- Justicia del Inquilino: pausa de 0,7 s al descubrirte; fuera de una persecución solo te atrapa al tocarte (1 m); atraparte cancela el llamado del tablero, y despertar da calma. No quitar.
- La luz va separada por circuito (rojo, verde, azul = tableros 0, 1, 2; alfa = tubos que parpadean): apagar es multiplicar, no recalcular.
- El brillo de los tubos se limita por la luz que llega al punto (`FIN`, `materiales.js`): sin ese tope los rincones oscuros chispean.
- El reflejo de los tubos supone su grilla (x = 1,2 + 3a, z = 0,9 + 2,4b). Mover los tubos rompe el brillo.
- Sonido: cada ruido entra por la esquina por la que llegaría (`dobla`, usa `jug.dist`). Los tubos solo zumban con corriente. No poner música: el silencio después de cortar es el susto.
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
- La dificultad y el ritmo se midieron y están bien: no subirlos ni bajarlos sin volver a medir.

## Tomás
- Cerebro en `robot.js`; con `lider` acompaña, sin él juega solo (lo usan las pruebas). Avisa solo de lo que puede ver u oír, a lo más cada 20 s. No baja tableros mientras vivas.
- `T`, LB o su botón: esperar o seguir (`j.orden`). Escondido o esperando apaga la luz y se agacha. Pisa más suave que tú (`e.suave`), porque si no atrae al Inquilino.
- Una frase nueva va en cuatro lados: `FRASES` de `robot.js` (cuántas), `FRASES` de `textos.js`, `voces.py` y volver a fabricar el audio. Una prueba los compara.

## Tu cuerpo y tus cosas
- La carrera parte en `K.parte` y llega a `K.corre`; bajo 40 % de aire baja hasta `K.agota`. El aire vuelve tras `K.espera` quieto o caminando. Cansado jadeas (ruido que él oye) y aguantas menos la respiración.
- Entrar y salir del casillero es un estado (`j.tras`, `trasQ` 1 o −1): mientras dura te ve. `entra`/`sale` son el comienzo; `adentro`/`afuera`, el final, y solo locales. Repetir casillero (`est.usos`) hace que lo abra.
- Dos de tres tableros parten sin fusible (`mapa.faltan`; el más cercano lo tiene). Los fusibles (`est.llevan`) y los cajones (`est.caj`) son de todo el grupo y viajan en `o.w`. Hay cuatro para dos huecos: no bajar de tres.
- Lata: suena donde cae (`K.oyeLata`) y él va. Linterna de frente a menos de 6,5 m: `q.ciego` 1,5 s, una vez cada 16 s.
- El miedo (`cuerpo.miedo`) mueve la vista doble, el túnel y el latido en `salida.js`. Tope a propósito: al máximo tiene que leerse dónde está él. «Tranquilo» y «menos movimiento» lo bajan; al atraparte se atenúa para que se vea la cara.
- La cámara inclina sola la vista en cajones, fusible y palanca (`s.aten`): sin eso la mano queda fuera de cuadro.
- El grito (`migrito`) es una grabación de Freedoom (BSD, licencia en `audio/fuente/voz/`), no síntesis.

## En grupo
- **Cada uno mueve su cuerpo; uno solo dirige** (`est.rol`): mueve al Inquilino y decide a quién atrapa. Si se calla 2,2 s lo releva el de menor número; `ep` crece y manda el más alto. Quien calla 45 s deja de contar.
- Lo que alguien hace va numerado y se repite 3 s, porque el canal pierde paquetes. Un suceso nuevo del motor tiene que entrar en `MIOS` o `SUYOS` (`red.js`) y en `aplica` (`motor.js`), o los demás no se enteran.
- Al recargar la página cambia `marca` y la cuenta parte de cero; sin eso se ignoraba todo lo que hacía quien volvía.
- Atrapado: encerrado en un casillero (`preso`) hasta que otro lo saque. A la tercera, o a los 150 s, o si no queda nadie libre: fuera.
- A la base va solo `hecho` (sale o muere, una vez por persona) y `cierra`. Ganan los que salen (`eq:afuera`).
- En una sala, «Entrar» de la portada (`accion("solo")`) no cambia `grupo`: si pasa a `null`, cada quien queda jugando solo sin aviso. Probar la sala con ese botón, no llamando a `accion`.
- En línea nunca se pausa: con el menú abierto el mundo sigue. Solo y con Tomás sí (`corre()`, `main.js`).
- Los nombres van en `.ts-nombres` con `translate="no"`.

## Probar
- Varias pestañas sin sala: `?canal=x&n=2&yo=0`, `?canal=x&n=2&yo=1` (BroadcastChannel).
- Sala de verdad: emuladores de Firebase y dos cuentas de prueba (`window.__FIREBASE_EMU`, ver `docs/claude/firebase.md`).
- `window.__trastienda`: `para = true` detiene el dibujo; `avanza(n, entrada)`, `pinta()`, `pon(x, z, giro, alza)`, `sinNegro()`, `ciego = true` (no dibuja), `ctx.muestraInq`, `ctx.libre(camara, criatura)` para capturas.
- `?semilla=`, `?c=alta|media|baja`, `?dpr=`, `?dedos` (controles táctiles), `?fps`.
- En la nube no hay tarjeta de video: con `c=alta` va a ~1 cuadro/s; sirve para mirar, no para medir fluidez.
