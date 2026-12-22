# El Topo — rediseño completo (contrato entre equipos)

Estado: **histórico**. Es el contrato del rediseño minero (en main desde el 15 dic 2026). Sigue valiendo el formato del mapa (§5) y las reglas (§6); el estilo, los personajes y los archivos de hoy están en `topo-rediseno.md`.
Lo leen los tres equipos (personajes y animaciones, mapa, jugabilidad)
**antes de su primer cambio** y cada vez que otro equipo avise que lo
cambió. Las notas técnicas del juego actual siguen en `topo.md`: lo que
aquí no se toca, se queda como está.

## 1. Lo que falla hoy (revisado con capturas)

Capturas del juego actual: `/mnt/project-files/topo-rediseno/antes/`
(banco de pruebas en `colabtex/tests/topo-banco/`, ver §9).

1. **Se ve como un prototipo.** Las salas son rectángulos lisos con una
   rejilla encima; los muebles, cajas grises redondeadas; las paredes, una
   franja. Las nueve salas son iguales (14×10) salvo el tinte del suelo.
2. **Los mineros son diminutos y rígidos** (cuerpo de 22 px): un solo
   dibujo de lado, el pico siempre en la misma pose, casi sin paso. No hay
   animación de usar, atacar, morir, entrar al túnel ni de fantasma; el
   cuerpo caído es el mismo muñeco tumbado.
3. **La niebla es un círculo negro.** Fuera de la linterna no hay nada:
   ni contorno de paredes ni recuerdo de dónde estuviste. El mapa se
   siente vacío y desorienta.
4. **Las tareas no se encuentran.** La estación es un rectángulo cian
   chico; la lista dice «Taller: Torno» sin flecha ni distancia. Cinco
   minijuegos (cables, interruptores, calibrar, secuencia, mantener) se
   repiten en 17 estaciones.
5. **Flechas amarillas sueltas** en los bordes (otros jugadores fuera de
   vista) sin nombre ni color: tapan los botones en el celular.
6. **HUD de celular apretado:** lista, rol, sala y alerta se apilan y
   comen un tercio de la pantalla; los botones dicen «Usar (E)» en un
   teléfono; los desactivados casi no se distinguen de los activos.
7. **El mapa es una cuadrícula de 3×3** con pasillos cortos y rectos: no
   hay rutas alternativas, rincones ni zonas con carácter; el minimapa son
   cajas iguales.
8. **La reunión es una ventanita** con círculos grises en vez de los
   mineros, sin quién murió ni dónde, sin chat ni voz dentro, y sin
   suspenso al votar. La expulsión es un cartel de texto.
9. **Poco que hacer:** dos sabotajes, ningún evento de mapa, fantasmas
   sin propósito, sin cinemática de inicio ni de final.

Lo que **sí** funciona y se conserva: la red (posiciones por WebRTC), el
reparto secreto de papeles, el censo enmascarado, el ataque sellado y la
auditoría final. El rediseño cambia lo que se ve y se juega, no la
manera de esconder quién es el topo.

## 2. Visión

**«La Planta Madriguera»**: una planta minera bajo tierra, cálida y
ruidosa de día, inquietante cuando se va la luz. Los técnicos son
mineros con overol, casco con lámpara y pico; el topo es uno de ellos.
Debe sentirse como un juego terminado de tienda: personajes con
personalidad, salas que se reconocen al primer vistazo, sonido y
pequeñas animaciones en todo.

- **Identidad propia** (regla de `topo.md`): mineros con cara, casco y
  pico. Nada de cuerpos de frijol, visores ni mochilas, ni salas, sonidos
  o pantallas copiados de otro juego del género.
- Partida objetivo: **7 jugadores, 8–12 minutos**, 2–3 reuniones.
- Debe correr a **60 fps en un celular medio** y verse bien en
  computador, celular vertical y horizontal, pantalla completa.

## 3. Estilo visual (lo fijan todos, lo dueña Personajes)

- **Vista cenital 3/4**: el suelo se ve desde arriba, pero paredes,
  muebles y personas muestran su cara frontal (sur) con altura. Todo lo
  que tiene altura se ordena por su `y` de pie (y-sort).
- **Ilustración vectorial limpia** pintada en Canvas 2D: formas
  redondeadas, contorno oscuro de 2 px de mundo, sombra suave abajo, un
  brillo arriba. Sin píxel art, sin texturas fotográficas.
- **Luz como protagonista**: cada sala tiene lámparas que tiñen el suelo;
  la linterna del casco es un cono cálido; el apagón deja solo los
  cascos y los avisos de emergencia.
- **Paleta** (en `topo-estilo.js`, ver §8; nadie usa colores sueltos):

| Token | Hex | Uso |
|---|---|---|
| `roca` | `#1b1612` | fuera del mapa, fondo |
| `roca2` | `#2a221b` | cara frontal de las paredes |
| `borde` | `#0d0a08` | contornos |
| `tierra` | `#5a4532` | suelo de túneles y galería |
| `tabla` | `#7a5a3c` | madera: vigas, mesas, cajones |
| `metal` | `#5f6b73` | máquinas, rejas |
| `maquina` | `#2f8f8a` | paneles y pantallas (verde azulado) |
| `lampara` | `#ffc861` | luz cálida, casco, tareas pendientes |
| `peligro` | `#e5484d` | sabotaje, botón, ataque |
| `ok` | `#4cc38a` | tarea hecha, reparado |
| `topo` | `#b04a8f` | solo lo que ve el topo (túneles, su HUD) |
| `texto` | `#f3ece2` | HUD sobre oscuro |

- Los 10 colores de jugador se quedan (`COLORES` de `topo.js`, pasa a
  `TP_COLORES`) pero ajustados para leerse sobre suelo oscuro y con
  daltonismo: cada color lleva además un **distintivo** (estrella,
  rayo, gota…) en el pecho del overol.
- **HUD**: tarjetas oscuras translúcidas con borde `lampara` al 30 %,
  letra del sitio (system-ui), íconos dibujados (no emojis) en botones de
  acción. Siempre oscuro: el juego no cambia con el modo claro u oscuro
  del sitio, pero la ficha y el panel de sala sí lo respetan.

## 4. Escala y cámara (lo dueña Jugabilidad)

- **Casilla lógica `TP_TILE = 32` px de mundo** (no cambia: los tests,
  el motor y la red la usan).
- El minero mide **1,6 casillas de alto** de dibujo (≈ 52 px de mundo);
  su choque sigue siendo un círculo en los pies, `TP_RADIO = 12`.
- Cámara pegada al jugador con suavizado (adelanto de 1 casilla hacia
  donde camina). Zoom fijo por pantalla: **≈ 17 × 10 casillas** a la vista
  en horizontal y **≈ 10 × 15** en vertical, redondeado para que la
  escala sea limpia (sin borrosidad).
- Niebla nueva: lo que ya viste queda **en penumbra** (paredes y suelo
  apagados, sin personas); lo que ves ahora, iluminado con borde suave.
  La vista sigue el polígono de `vistaTp`.

## 5. El mapa (lo dueña Mapa)

**Planta nueva**, unas **64 × 46 casillas**, 11–12 salas de formas y
tamaños distintos, con el Comedor y su botón cerca del centro:

- Salas: Comedor, Sala de Control (cámaras), Laboratorio, Torre de
  Enfriamiento, Generador, Subestación, Pañol, Bodega, Taller,
  Enfermería, **Galería de la Mina** (túneles de tierra, oscura, con
  rieles y carritos) y Ascensor de carga.
- **Bucles**: de cualquier sala se puede ir a otra por dos caminos;
  al menos **3 cuellos de botella** y **2 rincones sin salida** (donde el
  topo arriesga). Pasillos con vueltas, no rectas de 3 casillas.
- Cada sala tiene un **objeto ancla** reconocible desde lejos (la torre
  con vapor, el generador que vibra, la mesa larga del comedor…).
- 3 redes de madrigueras del topo, de 3 agujeros cada una (como hoy).
- Entre 20 y 24 **estaciones de tarea**, repartidas para que nadie haga
  todo en una sola zona.
- **Puertas de derrumbe** en 4–6 pasillos, para el sabotaje nuevo (§6).

### Formato de datos (`topo-planta.js`, puro, sin DOM)

```js
export const TP_PLANTA = {
  w: 64, h: 46,
  // Una fila por casilla: '#' roca, '.' suelo de sala, ',' pasillo,
  // '~' tierra (galería), 'D' puerta de derrumbe (suelo si está abierta).
  rejilla: ["####....", ...],
  salas: [{ id, n, icono, x, y, w, h, piso: "baldosa"|"madera"|"tierra"|"metal", luz: "#ffc861" }],
  // x, y, w, h en casillas; `solido` corta el paso; `alto` en casillas
  // para el y-sort y la cara frontal; `tipo` dice cómo lo pinta escenario.
  objetos: [{ tipo, x, y, w, h, solido: true, alto: 1.5, sala }],
  estaciones: [{ id, n, mini, tipo: "corta"|"comun"|"larga", larga, paso, x, y, sala, mira: "s"|"n"|"e"|"o" }],
  boton: { x, y }, luces: { n, x, y },      // apagón: se repara en luces
  radio: { n, x, y }, vigilancia: { n, x, y }, // radio cortada; mirar cámaras
  paneles: [{ n, x, y }, { n, x, y }],      // generador: dos personas
  tuneles: [{ x, y, red }],
  puertas: [{ id, x, y, w, h }],            // derrumbes
  salidas: [{ x, y }],                      // 10 puestos alrededor del botón
  camaras: [{ n, x, y, radio }]             // lo que ve la Sala de Control
};
```

- `rejilla` manda: salas y pasillos dejan de tallarse por rectángulos.
  `salas[]` solo nombra y da piso y luz a una región (la casilla es de la
  sala si cae en su rectángulo y es `.`).
- `topo-mapa.js` sigue siendo **la geometría pura** y conserva sus
  nombres y firmas (`mueveTp`, `vistaTp`, `seVeTp`, `salidaTp`, `pxTp`,
  `salaEnTp`, `cercanoTp`, `libreTp`, `sueloTp`), ahora leyendo
  `TP_PLANTA`. Los derrumbes cerrados son un `Set` de ids que pasa la
  pantalla: `mueveTp(x, y, dx, dy, fantasma, cerradas)`,
  `vistaTp(x, y, R, rayos, cerradas)`, `seVeTp(ax, ay, bx, by, R, cerradas)`,
  `libreTp(x, y, cerradas)`. Quien estaba dentro de la puerta al cerrarse
  puede salir. `TP_PUERTAS` (centros en px, para `cercanoTp` al picar) y
  `puertaTp(x, y)` → id o null.
- `TP_MAPA` queda como alias de `TP_PLANTA` mientras se migra.
- El número de estaciones lo fija Jugabilidad (`TP_ESTACIONES` en
  `motor.js`); Mapa pone exactamente esas, y el test lo comprueba.

## 6. Reglas y ritmo (lo dueña Jugabilidad)

Se mantiene: 4–10 jugadores; 1 topo (2 con 7+ si la sala lo pide);
técnicos ganan con la barra de tareas llena o sin topos; topos ganan por
mayoría o generador fundido.

**Tareas**
- 3 tipos: **cortas** (≤ 5 s), **largas** (2 pasos en salas distintas:
  «saca la muestra en el Laboratorio → analízala en Enfermería») y
  **comunes** (todos tienen la misma, p. ej. «fichar en el reloj del
  Comedor»; el topo puede fingirla).
- Opción de sala: 4 / 6 / 8 tareas por técnico (combina tipos).
- **10 minijuegos** (los 5 de hoy rehechos con el nuevo estilo + 5
  nuevos ligados a su estación: vagoneta de mineral, dinamita sin mecha,
  muestras al microscopio, presión de la caldera, girar la válvula
  siguiendo la aguja). Cada uno ≤ 8 s, jugable con mouse, dedo y
  teclado, con sonido de éxito y fallo.
- La lista de tareas muestra **distancia y flecha** a la siguiente; la
  estación pendiente brilla en `lampara` dentro y fuera de la niebla.
- **Fantasmas técnicos** siguen haciendo tareas (atraviesan paredes); los
  fantasmas topo pueden sabotear. Así morir no saca a nadie del juego.

**Topo**
- Atacar (espera `enfria0` 12 s / `enfria` 22 s; opción de sala 15/22/30 s),
  madrigueras, sabotajes, tareas falsas.
- **Sabotajes**: apagón (hoy), generador (hoy, dos personas), **derrumbe**
  (cierra una puerta de pasillo 25 s, se despeja sola o picando 3 s), y
  **radio cortada** (los técnicos no ven su lista ni la barra hasta
  repararla en la Sala de Control). Uno a la vez; `sabEspera` entre ellos.

**Reunión** (pantalla completa propia, no una ventanita)
- Al llamarla: cinemática de 2 s (sirena, todos corren al Comedor).
- Muestra los **retratos** de todos, quién llamó, a quién encontraron y
  en qué sala, quién murió desde la última reunión.
- **Chat de texto dentro** y **voz opcional** con `voz-barra.js` (la de
  Basta). Discusión 15 s → votación hasta 80 s (opciones de sala
  30/60/90). Al votar, el retrato muestra «votó» sin decir a quién; al
  cerrar se revela cada voto con fichas que caen sobre el retrato.
- **Expulsión**: el minero baja en el ascensor de carga; la opción de
  sala «confirmar expulsiones» dice o no si era topo.

**Cámaras**: en la Sala de Control se pueden mirar las `camaras` del mapa
(el topo sabe que lo ven: la cámara tiene luz roja encendida).

**Fin**: cinemática con los ganadores en pose de victoria y los
perdedores en pose de derrota, luego el panel actual (auditoría incluida).

**Tiempos nuevos** van en `TP_T`. Toda jugada nueva del registro
(`t:"derrumbe"`, `t:"radio"`, `t:"pica"`…) pasa por `redTopo`, la
auditoría y, si la regla de `database.rules.json` restringe tipos, por
las reglas (con su test en el emulador).

**Opciones de sala** (`OPCIONES.topo` en `juegos-main.js`): jugadores,
topos, tareas, espera de ataque, tiempo de votación, confirmar
expulsiones, vista de técnicos (corta/normal/larga).

## 7. Personajes y animaciones (lo dueña Personajes)

- Cada minero se dibuja **una vez por color** en un **atlas** (canvas
  fuera de pantalla) al cargar, y luego solo se copian cuadros: nada de
  dibujar con trazos en cada fotograma.
- **4 direcciones**: frente (s), espalda (n), lado (e; o = espejo).
- Animaciones (`TP_ANIM`, con su duración en ms y cuadros):

| Clave | Qué | Notas |
|---|---|---|
| `quieto` | respira, la lámpara parpadea | bucle |
| `camina` | 8 cuadros, polvo en los pies | bucle, velocidad según paso |
| `usa` | pica, aprieta, gira | mientras hay minijuego |
| `ataca` | el topo da el golpe | 500 ms; la víctima ve `cae` |
| `cae` | la víctima cae y suelta el casco | 700 ms → `cuerpo` |
| `cuerpo` | tendido, casco al lado, polvo | estático |
| `fantasma` | flota, translúcido, sin pies | bucle |
| `baja` / `sube` | el topo se hunde / asoma de la madriguera | 450 ms |
| `boton` | golpea el botón de emergencia | 600 ms |
| `gana` / `pierde` | poses del final | bucle |

- **Retratos** de 128 px (busto con expresión neutra, sorprendida,
  fantasma) para la reunión, el fin y la portada.
- **Distintivo** del color en el pecho y **gorro/casco** como capa aparte
  (`sombrero`), pensado para que luego la tienda venda cascos. En esta
  etapa solo hay el casco base.
- También rehace la **portada** del juego (`.jg-art-tp` en `juegos.html`
  y `juegos/portadas/topo.svg` si existe) con el nuevo estilo, y la
  animación de la intro «Eres TÉCNICO / Eres TOPO».

## 8. Interfaces de código (quién toca qué)

Todo en `colabtex/src/juegos/`. **Un archivo tiene un solo dueño**; si
otro equipo necesita un cambio ahí, se lo pide (§10).

| Archivo | Dueño | Qué es |
|---|---|---|
| `topo-estilo.js` (nuevo) | Personajes | paleta, `TP_COLORES`, distintivos, tipografía del HUD |
| `topo-personajes.js` (nuevo) | Personajes | atlas, `TP_ANIM`, dibujo de mineros y retratos |
| `topo-planta.js` (nuevo) | Mapa | los datos de §5 |
| `topo-mapa.js` | Mapa | geometría pura (choques, vista, salas) |
| `topo-escenario.js` (nuevo) | Mapa | cómo se pinta la planta, sus luces y el minimapa |
| `topo.js` | Jugabilidad | pantalla: bucle, entrada, cámara, niebla, red, HUD |
| `topo-mini.js` | Jugabilidad | minijuegos |
| `topo-reunion.js` (nuevo) | Jugabilidad | pantalla de reunión y expulsión |
| `topo-iconos.js`, `topo-guia.js` (nuevos) | Jugabilidad | iconos SVG del HUD; ruta más corta a cada meta (brújula) |
| sección `topo` de `reglas.js` | Jugabilidad | el manual del juego |
| `motor.js` (bloque `TP_*`, `redTopo`, `auditaTopo`) | Jugabilidad | reglas |
| CSS `.jg-tp2-*` en `juegos.html` | Jugabilidad | HUD (con la paleta de `topo-estilo.js`) |
| CSS `.jg-art-tp` en `juegos.html` | Personajes | portada |
| `tests/topo.test.cjs` | cada uno sus `test(...)` | ver §9 |

**Personajes → Jugabilidad** (`topo-personajes.js`):

```js
export const TP_ANIM;                  // { clave: { ms, cuadros, bucle } }
export function crearElenco({ dpr });  // arma los atlas; síncrono, < 150 ms
elenco.pinta(g, m, t);                 // g ya está en coordenadas de mundo
//  m = { x, y,            // pies, px de mundo
//        dir,             // "s"|"n"|"e"|"o"
//        anim, desde,     // clave de TP_ANIM y ms (performance.now) en que empezó
//        color,           // índice 0..9
//        nombre, yo,      // etiqueta; `yo` la resalta
//        alfa, sombrero } // opcionales
elenco.retrato(color, cara) → HTMLCanvasElement   // 128×128, fondo transparente, un lienzo nuevo por llamada
//  cara: "normal"|"susto"|"fantasma"|"topo"|"triste"|"feliz"
elenco.alto                                        // px de mundo (54), para la cámara
elenco.nombre(g, m)              // solo la etiqueta: pintarla tras `techo` (y `pinta` con nombre: "")
elenco.prepara([colores])        // opcional: arma el atlas en ratos libres (llamar al repartir)
elenco.escena(g, w, h, ms, op)   // intro y final dibujados en un lienzo; op =
//  { tipo: "tecnico"|"topo", yo: color, otros: [colores] }  o
//  { tipo: "fin", ganan: [colores], pierden: [colores], topos: bool }
```

- `TP_ANIM.tunel` es un bucle (montículo que avanza); `cae` termina en el
  mismo dibujo que `cuerpo`. `poseTp(anim, dir, f)` es pura y la usan los tests.
- Lo que el atlas **no** trae y se pinta en vivo: sombra, aro de `yo` y nombre.
  La sombra de `cuerpo` va corrida a la izquierda (queda tendido hacia allá).

**Mapa → Jugabilidad** (`topo-escenario.js`):

```js
export function crearEscenario(planta, { dpr });
esc.capas(vista, t, info) → {
  suelo(g),                      // suelo, alfombras, rieles, sombras
  ordenables: [{ y, pinta(g) }], // paredes y objetos con altura
  techo(g),                      // vigas y lámparas que tapan a las personas
  luces: [{ x, y, r, color }]    // para la niebla y el apagón
}
//  vista = { x0, y0, x1, y1 } en px de mundo (solo pinta lo visible)
//  info  = { apagon, cerradas: Set, pendientes: [idx estación], topo: bool,
//            tunel: idx de madriguera o -1, sabotaje: est.sabotaje }
esc.minimapa(canvas, { yo: { x, y, color }, pendientes, sabotaje, vistas: Set de salas, cerradas })
```

La pantalla junta `ordenables` del escenario con un `{ y, pinta }` por
minero (`elenco.pinta`) y los ordena por `y`. Así un minero queda detrás
de una máquina si está más arriba que ella.

**Jugabilidad → todos**: el estado que la pantalla expone para pintar ya
existe (`est` de `redTopo`) y no cambia de forma; los campos nuevos de
`est` se anotan en `topo.md` al agregarlos.

**Red**: el mensaje de posición gana `a` (animación) y `dr` (dirección
de 4): `{x, y, d, dr, a, m, g, tn, tr}`. Ojo: la clave `y` de tipo
(ver `topo.md`) sigue prohibida para coordenadas en mensajes con tipo.

## 9. Pruebas y calidad (todos)

- `npm run test:juegos` verde en cada PR a la rama de integración.
- Banco del navegador: `colabtex/tests/topo-banco/` (`arma.mjs` +
  `capturas.cjs`) muestra la pantalla real con 7 robots, sin Firebase.
  Cada PR trae capturas de **computador, celular vertical, pantalla
  completa** y, si toca la ficha o el panel, **modo oscuro**, en
  `/mnt/project-files/topo-rediseno/<equipo>/`.
- Rendimiento: ≤ 8 ms por cuadro en el banco con CPU ×4 más lenta
  (Chrome DevTools) y 7 jugadores en pantalla.
- Mapa: test de que toda estación, botón, panel y madriguera se alcanza
  caminando desde las salidas (BFS en la rejilla) y de que no hay salas
  aisladas al cerrar una sola puerta de derrumbe.
- Personajes: test de que cada `TP_ANIM` tiene cuadros en las 4
  direcciones y de que `retrato` devuelve 128×128.
- Jugabilidad: los tests de robots de hoy siguen pasando con las jugadas
  nuevas, y la auditoría detecta un sabotaje nuevo pedido por un técnico.
- El juego sigue teniendo **silencio y volumen** visibles en la sala y en
  pantalla completa (regla del sitio).

## 10. Ramas, orden y comunicación

- **Rama de integración: `claude/topo-rediseno`**, sale de `main`. Nadie
  fusiona a `main` hasta que Pía lo pida, con todo integrado y probado.
- Cada equipo trabaja en su propia rama y abre **PR hacia
  `claude/topo-rediseno`** (no hacia `main`). Antes de abrirlo integra
  la rama de integración.
- **Orden:**
  0. **Esqueleto** (antes de abrir los equipos, ~½ día): crea los
     archivos nuevos con las interfaces de §8 implementadas con el dibujo
     de hoy (el minero y la planta actuales detrás de `elenco` y
     `escenario`), `topo-estilo.js` con la paleta y el banco de pruebas.
     Así los tres equipos parten de algo que ya corre y no se esperan.
  1. **Mapa** fusiona primero la planta nueva (datos + geometría + tests),
     aunque el escenario siga feo: Jugabilidad necesita las coordenadas.
  2. **Personajes** fusiona el elenco nuevo (no depende de nadie).
  3. **Mapa** fusiona el escenario pintado.
  4. **Jugabilidad** fusiona por etapas: cámara/niebla/HUD → tareas y
     minijuegos → sabotajes nuevos → reunión → cinemáticas.
  5. **Pulido conjunto**: una ronda de capturas de todo, lista de
     arreglos repartida, y PR de `claude/topo-rediseno` a `main` cuando
     Pía lo pida.
- **Cómo se hablan:**
  - Un cambio a una interfaz de §8 o a la paleta se hace **primero en
    este documento**, en un PR chico a la rama de integración, y se avisa
    a los otros dos hilos antes de usarlo.
  - Cada equipo anota sus decisiones y pedidos en la **bitácora** al
    final de este documento (fecha, equipo, una línea). Si crece, pasa a
    `topo-rediseno-detalle.md`.
  - Al fusionar algo en la integración, el equipo avisa a los otros dos
    para que integren.
- **Al terminar** (cuando llegue a `main`): reescribir `topo.md` con lo
  nuevo, mover este contrato a `topo-rediseno-detalle.md`, anunciarlo en
  el banner de Novedades y, si hay partidas en curso, pulsar «Exigir esta
  versión» en #admin.

## Bitácora

- 15 dic 2026 · plan: documento creado; espera aprobación de Pía.
- 15 dic 2026 · plan: Pía aprobó el plan completo (con sabotajes nuevos y cámaras).
- 15 dic 2026 · esqueleto: archivos de §8 creados con el dibujo de antes
  detrás de las interfaces; `topo-planta.js` es la planta vieja en el
  formato nuevo (rejilla generada). El botón de emergencia va en
  `ordenables` justo tras la mesa sobre la que está. `TP_RADIO` sigue en
  11 hasta que Mapa y Jugabilidad lo suban a 12 juntos.
- 15 dic 2026 · mapa: planta nueva 64×46 con 12 salas, 22 estaciones
  (15 cortas, 1 común «Reloj de fichar», 3 largas de 2 pasos; `tipo`,
  `larga`, `paso` pedidos por Jugabilidad), 5 derrumbes d0–d4, 4 cámaras,
  10 salidas; nuevos `radio` y `vigilancia` (Sala de Control). Minis con
  las 10 claves de §6 (las nuevas caen a «cables» hasta que existan).
  `TP_ESTACIONES = 22` llega en el PR de Mapa (commit de Jugabilidad).
- 15 dic 2026 · personajes: mineros nuevos en `topo-personajes.js` (4
  direcciones, todas las animaciones de `TP_ANIM`, atlas perezoso que se
  rehace si la cámara acerca, distintivos, pelo por asiento). Agregados a la
  interfaz: `prepara`, `escena` (intro «Eres TÉCNICO/TOPO» y final) y caras
  `topo|triste|feliz`. Portada: `juegos/topo/portada.webp` (se regenera con
  `node tests/topo-banco/portada.mjs`), solo CSS `.jg-art-tp`. Pedido a
  Jugabilidad: mandar `dr` de 4 direcciones y `a` por la red, montar
  `escena` en la intro y el fin, y llamar `prepara` al repartir.
- 15 dic 2026 · mapa: escenario pintado. Suelo, paredes y luces fijas se
  hornean en trozos de 12 casillas a la escala exacta del lienzo (copiar
  sin reescalar es lo que lo hace barato); los objetos, como recortes;
  lo animado encima. `info.cerradas` pinta los derrumbes y `apagon`
  oscurece y apaga lámparas. La pantalla debe pasar `cerradas`.
- 15 dic 2026 · jugabilidad: `TP_ESTACIONES = 22` (autorizado por el plan).
  Censo de 7 (`radio`, `derrumbe` = puerta+1), `S.tt` con las opciones
  `enfria`/`votacion`/`confirmar`/`vista`, tareas 4/6/8 por `tipo`. La
  pantalla manda `dr`, `a` y `cm`; pasa `cerradas` a `capas`/`minimapa`
  y `vistas` al minimapa; etiquetas con `elenco.nombre` tras el techo;
  `prepara` al repartir; `escena` en la intro y el final. Zoom fijo por
  forma de pantalla (no rehornea). Reunión en `topo-reunion.js`.
- 15 dic 2026 · integración: los tres equipos juntos en `claude/topo-rediseno`, main integrado (Teléfono Garabato), novedad «El Topo, renovado» con su escena en el banner, HUD compacto para celular de lado (`max-height:500px`, la lista empieza plegada).
