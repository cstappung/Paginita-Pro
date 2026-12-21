/* ============================================================
   El Topo — la Huerta de Abajo en datos (antes «Planta Madriguera»; los nombres
   cambiaron en dic 2026 con el estilo caricatura, el trazado no).

   Puro: sin DOM ni dibujo. El formato es el contrato de
   `docs/claude/juegos/topo-rediseno.md` §5; la geometría que lo lee está
   en `topo-mapa.js` y el dibujo en `topo-escenario.js`.

   - `rejilla`: una fila por casilla. '#' roca, '.' suelo de sala,
     ',' pasillo, '~' tierra (galería), 'D' puerta de derrumbe (suelo
     mientras está abierta). La rejilla manda sobre lo que es suelo: las
     esquinas romas, los pilares y las muescas de las salas son '#'
     dentro de su rectángulo.
   - Una casilla es de la sala `k` si es '.' (o '~') y cae dentro del
     rectángulo de `salas[k]`.
   - Todo en casillas de `TP_TILE` px; las x, y de puntos pueden tener
     decimales.
   - Hay exactamente `TP_ESTACIONES` (motor.js) estaciones, en el orden de
     sus índices (los de `misTareasTp`). Cada una trae `tipo`: "corta",
     "comun" (todos la tienen) o "larga" (dos pasos: `larga` 0..2 dice
     cuál, `paso` 1 o 2, en salas distintas). Lo pidió Jugabilidad.

   Cómo se recorre (lo comprueba `tests/topo.test.cjs`):
   - Doce salas; cada una tiene al menos dos salidas, así que hay siempre
     dos caminos. El Comedor y su botón quedan al centro.
   - Tres cuellos de botella de una casilla: Torre ⇄ Ascensor,
     Enfermería ⇄ Bodega y Subestación ⇄ Galería.
   - Dos rincones sin salida: el callejón norte (sale del pasillo Control
     ⇄ Laboratorio) y el callejón sur (sale del Pañol).
   - Cinco puertas de derrumbe (d0..d4) en los pasillos del Comedor y en
     Generador ⇄ Subestación; cerrar cualquiera deja todo alcanzable.
   ============================================================ */
export const TP_PLANTA = {
  w: 64, h: 46,
  rejilla: [
    "################################################################",
    "################,###############################################",
    "################,##..............######........#################",
    "###........#####,##..............######........#######.......###",
    "###........#####,##..............####............#####.......###",
    "###........#####,##..............,,,,............#####.......###",
    "###............,,,,..#........#..,,,,............,,,,,.......###",
    "###............,,,,..#........#..##,,............#####.......###",
    "###............####..............##,,............#####.......###",
    "###............####..............##,,............#####.......###",
    "###............####..............####............#####.......###",
    "###............############,,##########........##########,,#####",
    "########,,#################DD##########........##########,,#####",
    "########,,#################,,,,,###########,,############,,#####",
    "######,,,,#################,,,,,###########,,,,,,,,######,,#####",
    "######,,,,####################,,###########,,,,.....#........###",
    "###..........############.............#########..............###",
    "###..........############.............#########..............###",
    "###..........##########.................#######..............###",
    "###..........##########.................#######..............###",
    "###..........,,,,,,####.................#######..............###",
    "###..........,,,,,,####.................#######..............###",
    "###..........####,,D,,,.................,,,D,,,..............###",
    "###..........####,,D,,,.................,,,D,,,..............###",
    "###..........##########.................#######.....#........###",
    "#######,###############.................#######..............###",
    "#######,#################.............###########,,######,,#####",
    "#######,#################.............###########,,######,,#####",
    "#######,,,#######################,,##############DD#####~~~~####",
    "#########,#######################DD##############,,#####~~~~####",
    "#########,#######################,,##############,,#####~~~~####",
    "#####.........###################,,########.........###~~~~~~###",
    "#####.........###........###............###.........###~~~~~~###",
    "#####.........###........###............###.........##~~~~~~~###",
    "##............###........###............###.........,,~~~~~#####",
    "##............,,,........###............###.........##~~~~~#####",
    "##............,,,........,,,............###.........##~~~~~~~~##",
    "##............###........,,,............,,,.........####~~~~~~##",
    "##............###........###............,,,,,#......####~~~~~~##",
    "##............######,#######............######......#####~~~~~##",
    "##............######,#######............###############~~~~~~~##",
    "##............######,#######............###############~~~~~####",
    "##............######,##################################~~~~~####",
    "####################,,,,,##############################~~~~~~###",
    "################################################################",
    "################################################################"
  ],
  /* `color` es el tinte del suelo (para el minimapa y el escenario plano);
     `piso` y `luz`, para el escenario nuevo; `ancla`, el objeto que la
     identifica de lejos. */
  salas: [
    { id: "control", n: "Raíz Vigía", icono: "👁️", x: 3, y: 3, w: 12, h: 8, piso: "tierra", color: "#4a3a24", luz: "#d8f5a8", ancla: "pantallas" },
    { id: "lab", n: "Invernadero de Hongos", icono: "🍄", x: 19, y: 2, w: 14, h: 9, piso: "musgo", color: "#2f4a26", luz: "#d4ffb0", ancla: "probetas" },
    { id: "torre", n: "Pozo de Riego", icono: "💧", x: 37, y: 2, w: 12, h: 11, piso: "piedra", color: "#2c4650", luz: "#bfe9ff", ancla: "torre" },
    { id: "ascensor", n: "Ascensor de Lombriz", icono: "🪱", x: 54, y: 3, w: 7, h: 8, piso: "tierra", color: "#4a2f33", luz: "#ffd0e0", ancla: "jaula" },
    { id: "enfermeria", n: "Spa de Barro", icono: "🛁", x: 3, y: 16, w: 10, h: 9, piso: "barro", color: "#4a3526", luz: "#ffe2b8", ancla: "camilla" },
    { id: "comedor", n: "La Gran Sopa", icono: "🍲", x: 23, y: 16, w: 17, h: 12, piso: "tablas", color: "#4a3326", luz: "#ffc861", ancla: "mesa" },
    { id: "generador", n: "Frasco de Luciérnagas", icono: "✨", x: 47, y: 15, w: 14, h: 11, piso: "piedra", color: "#4a4426", luz: "#fff0a0", ancla: "generador" },
    { id: "bodega", n: "Despensa de Semillas", icono: "🌰", x: 2, y: 31, w: 12, h: 12, piso: "tablas", color: "#45382a", luz: "#ffd98a", ancla: "estanteria" },
    { id: "panol", n: "Cobertizo de Palitas", icono: "🧺", x: 17, y: 32, w: 8, h: 7, piso: "tablas", color: "#45392a", luz: "#ffd27a", ancla: "panel-herramientas" },
    { id: "taller", n: "La Compostera", icono: "♻️", x: 28, y: 32, w: 12, h: 10, piso: "tierra", color: "#3d3a22", luz: "#e8ffb0", ancla: "trituradora" },
    { id: "subestacion", n: "Raíces que Zumban", icono: "⚡", x: 43, y: 31, w: 9, h: 9, piso: "musgo", color: "#35304a", luz: "#d8c8ff", ancla: "transformador" },
    { id: "galeria", n: "El Lombricario", icono: "🐛", x: 54, y: 28, w: 9, h: 17, piso: "tierra", color: "#3a2c1f", luz: "#ffb060", ancla: "vagoneta" }
  ],
  /* `solido` corta el paso (nunca la vista); `alto` en casillas, para el
     orden y la cara frontal. `tipo` dice cómo lo pinta el escenario. */
  objetos: [
    /* Sala de Control */
    { tipo: "pantallas", x: 3.4, y: 3, w: 6.2, h: 0.9, solido: true, alto: 1.8, sala: "control" },
    { tipo: "consola", x: 5, y: 6.6, w: 4, h: 1.2, solido: true, alto: 0.9, sala: "control" },
    /* Laboratorio */
    { tipo: "estante-lab", x: 19.2, y: 2, w: 3, h: 0.8, solido: true, alto: 1.8, sala: "lab" },
    { tipo: "mesa-lab", x: 22.5, y: 4.6, w: 7, h: 1.4, solido: true, alto: 0.9, sala: "lab" },
    { tipo: "probetas", x: 29.6, y: 2, w: 2.8, h: 1, solido: true, alto: 2.2, sala: "lab" },
    /* Torre de Enfriamiento */
    { tipo: "torre", x: 40.5, y: 4.5, w: 4, h: 4, solido: true, alto: 3.2, sala: "torre" },
    { tipo: "tuberia", x: 39, y: 10.4, w: 3, h: 0.5, solido: true, alto: 0.6, sala: "torre" },
    /* Ascensor de carga */
    { tipo: "jaula", x: 55.5, y: 3, w: 4, h: 3.2, solido: true, alto: 2.6, sala: "ascensor" },
    /* Enfermería */
    { tipo: "botiquin", x: 9, y: 16, w: 2.5, h: 0.7, solido: true, alto: 1.6, sala: "enfermeria" },
    { tipo: "camilla", x: 3.8, y: 18.6, w: 2.6, h: 1.2, solido: true, alto: 0.7, sala: "enfermeria" },
    { tipo: "camilla", x: 3.8, y: 21.8, w: 2.6, h: 1.2, solido: true, alto: 0.7, sala: "enfermeria" },
    /* Comedor */
    { tipo: "mesa", x: 27, y: 20, w: 8, h: 2.6, solido: true, alto: 0.6, sala: "comedor" },
    /* Bancos partidos: por el hueco del medio se llega al botón. */
    { tipo: "banco", x: 27.3, y: 18.9, w: 2.5, h: 0.7, solido: true, alto: 0.4, sala: "comedor" },
    { tipo: "banco", x: 32.2, y: 18.9, w: 2.5, h: 0.7, solido: true, alto: 0.4, sala: "comedor" },
    { tipo: "banco", x: 27.3, y: 23.1, w: 2.5, h: 0.7, solido: true, alto: 0.4, sala: "comedor" },
    { tipo: "banco", x: 32.2, y: 23.1, w: 2.5, h: 0.7, solido: true, alto: 0.4, sala: "comedor" },
    { tipo: "barra", x: 33.5, y: 16, w: 4.5, h: 0.8, solido: true, alto: 1.1, sala: "comedor" },
    /* Generador */
    { tipo: "generador", x: 53, y: 18, w: 5, h: 3.4, solido: true, alto: 2, sala: "generador" },
    { tipo: "tuberia", x: 54.5, y: 21.4, w: 0.6, h: 2.6, solido: true, alto: 0.6, sala: "generador" },
    /* Bodega */
    { tipo: "estanteria", x: 3.5, y: 36, w: 5, h: 0.9, solido: true, alto: 1.8, sala: "bodega" },
    { tipo: "estanteria", x: 3.5, y: 39, w: 5, h: 0.9, solido: true, alto: 1.8, sala: "bodega" },
    { tipo: "cajas", x: 10, y: 38.6, w: 2, h: 2, solido: true, alto: 1, sala: "bodega" },
    { tipo: "montacargas", x: 10.4, y: 32, w: 1.8, h: 1.6, solido: true, alto: 1.4, sala: "bodega" },
    /* Pañol */
    { tipo: "panel-herramientas", x: 18, y: 32, w: 5, h: 0.8, solido: true, alto: 1.8, sala: "panol" },
    { tipo: "explosivos", x: 18.6, y: 37.2, w: 1.6, h: 1, solido: true, alto: 0.8, sala: "panol" },
    /* Taller */
    { tipo: "banco-taller", x: 29, y: 32, w: 4.5, h: 1, solido: true, alto: 0.9, sala: "taller" },
    { tipo: "trituradora", x: 34.5, y: 35, w: 4, h: 2.2, solido: true, alto: 1.6, sala: "taller" },
    /* Subestación */
    { tipo: "transformador", x: 45.4, y: 33, w: 3.4, h: 2.4, solido: true, alto: 2, sala: "subestacion" },
    /* Galería de la Mina: rieles (suelo) y puntales */
    { tipo: "rieles", x: 57.2, y: 28, w: 1.2, h: 15.5, solido: false, alto: 0, sala: "galeria" },
    { tipo: "vagoneta", x: 58.6, y: 31.8, w: 1.4, h: 1.2, solido: true, alto: 1, sala: "galeria" },
    { tipo: "puntal", x: 55.2, y: 33.2, w: 0.5, h: 0.5, solido: true, alto: 2, sala: "galeria" },
    { tipo: "puntal", x: 60.2, y: 37, w: 0.5, h: 0.5, solido: true, alto: 2, sala: "galeria" },
    { tipo: "puntal", x: 55.6, y: 41, w: 0.5, h: 0.5, solido: true, alto: 2, sala: "galeria" }
  ],
  /* 22 estaciones: 15 cortas, 1 común y 3 largas de dos pasos.
     `mira` es hacia dónde da su cara (la pared está del otro lado). */
  estaciones: [
    { id: "e0", n: "Tablero de ramitas", mini: "interruptores", tipo: "corta", x: 12, y: 6.8, sala: "control", mira: "s" },
    { id: "e1", n: "Archivo de hojas secas", mini: "secuencia", tipo: "corta", x: 10.2, y: 3.8, sala: "control", mira: "s" },
    { id: "e2", n: "Regar esporas", mini: "calibrar", tipo: "corta", x: 23.6, y: 2.8, sala: "lab", mira: "s" },
    { id: "e3", n: "Recoger hongos", mini: "secuencia", tipo: "larga", larga: 0, paso: 1, x: 27.4, y: 2.8, sala: "lab", mira: "s" },
    { id: "e4", n: "Llave del pozo", mini: "valvula", tipo: "corta", x: 45.8, y: 2.8, sala: "torre", mira: "s" },
    { id: "e5", n: "Bomba de riego", mini: "cables", tipo: "corta", x: 48.4, y: 8.6, sala: "torre", mira: "o" },
    { id: "e6", n: "Frenar la lombriz", mini: "calibrar", tipo: "corta", x: 60.4, y: 7.6, sala: "ascensor", mira: "o" },
    { id: "e7", n: "Lupa de barro", mini: "microscopio", tipo: "larga", larga: 0, paso: 2, x: 7, y: 16.8, sala: "enfermeria", mira: "s" },
    { id: "e8", n: "Revolver la sopa", mini: "secuencia", tipo: "comun", x: 26, y: 16.8, sala: "comedor", mira: "s" },
    { id: "e9", n: "Tetera de raíz", mini: "valvula", tipo: "corta", x: 35.8, y: 17.2, sala: "comedor", mira: "s" },
    { id: "e10", n: "Dar de comer a las luciérnagas", mini: "caldera", tipo: "corta", x: 59.6, y: 16, sala: "generador", mira: "s" },
    { id: "e11", n: "Interruptores del frasco", mini: "interruptores", tipo: "corta", x: 60.4, y: 22, sala: "generador", mira: "o" },
    { id: "e12", n: "Contar semillas", mini: "secuencia", tipo: "corta", x: 7.2, y: 31.8, sala: "bodega", mira: "s" },
    { id: "e13", n: "Carretilla de semillas", mini: "mantener", tipo: "corta", x: 13.4, y: 32.8, sala: "bodega", mira: "o" },
    { id: "e14", n: "Linternas de luciérnaga", mini: "interruptores", tipo: "corta", x: 24.4, y: 33.8, sala: "panol", mira: "o" },
    { id: "e15", n: "Vainas que revientan", mini: "secuencia", tipo: "larga", larga: 2, paso: 1, x: 17.6, y: 36.2, sala: "panol", mira: "e" },
    { id: "e16", n: "Remendar sacos", mini: "cables", tipo: "corta", x: 28.6, y: 39.6, sala: "taller", mira: "e" },
    { id: "e17", n: "Moler cáscaras", mini: "calibrar", tipo: "larga", larga: 1, paso: 2, x: 39.4, y: 34, sala: "taller", mira: "o" },
    { id: "e18", n: "Desenredar raíces", mini: "cables", tipo: "corta", x: 44, y: 31.8, sala: "subestacion", mira: "s" },
    { id: "e19", n: "Medir el zumbido", mini: "calibrar", tipo: "corta", x: 51.4, y: 37.4, sala: "subestacion", mira: "o" },
    { id: "e20", n: "Carrito de nuez", mini: "vagoneta", tipo: "larga", larga: 1, paso: 1, x: 57, y: 29.6, sala: "galeria", mira: "s" },
    { id: "e21", n: "Cavar túnel nuevo", mini: "dinamita", tipo: "larga", larga: 2, paso: 2, x: 57.2, y: 42.6, sala: "galeria", mira: "s" }
  ],
  /* Encima de la mesa del Comedor. */
  boton: { x: 31, y: 21.3 },
  /* Sabotaje de apagón: se repara aquí. */
  luces: { n: "Interruptor de las luciérnagas", x: 51.4, y: 32, sala: "subestacion" },
  /* Sabotaje de radio cortada: se repara aquí. */
  radio: { n: "Radio de raíz", x: 3.8, y: 9.6, sala: "control" },
  /* Desde aquí se miran las `camaras` (Sala de Control). */
  vigilancia: { n: "Ojos de la Raíz Vigía", x: 7, y: 8.4, sala: "control" },
  /* El generador: hacen falta dos personas, una en cada panel. */
  paneles: [
    { n: "Tapa del Frasco", x: 52.2, y: 19.6, sala: "generador" },
    { n: "Rueda del Pozo", x: 37.8, y: 5.6, sala: "torre" }
  ],
  /* Las madrigueras del topo: se viaja entre las de la misma red.
     0 oeste, 1 este, 2 centro (dos de sus bocas están en los rincones). */
  tuneles: [
    { x: 4.2, y: 10.3, red: 0 },
    { x: 12.6, y: 41.6, red: 0 },
    { x: 23.6, y: 43.5, red: 0 },
    { x: 55, y: 9.8, red: 1 },
    { x: 50.6, y: 38.6, red: 1 },
    { x: 56.6, y: 35.6, red: 1 },
    { x: 16.5, y: 1.6, red: 2 },
    { x: 24.2, y: 25, red: 2 },
    { x: 38.8, y: 40.8, red: 2 }
  ],
  /* Derrumbes: rectángulos de 'D' en la rejilla, en casillas. `entre`
     solo informa (para avisos: «derrumbe entre el Comedor y el Taller»). */
  puertas: [
    { id: "d0", x: 27, y: 12, w: 2, h: 1, entre: ["lab", "comedor"] },
    { id: "d1", x: 43, y: 22, w: 1, h: 2, entre: ["comedor", "generador"] },
    { id: "d2", x: 33, y: 29, w: 2, h: 1, entre: ["comedor", "taller"] },
    { id: "d3", x: 19, y: 22, w: 1, h: 2, entre: ["enfermeria", "comedor"] },
    { id: "d4", x: 49, y: 28, w: 2, h: 1, entre: ["generador", "subestacion"] }
  ],
  /* Los 10 puestos de salida, alrededor de la mesa y sus bancos. */
  salidas: [
    { x: 28.5, y: 18.1 }, { x: 31, y: 18.1 }, { x: 33.5, y: 18.1 },
    { x: 36.2, y: 20.6 }, { x: 36.2, y: 22.2 },
    { x: 33.5, y: 24.6 }, { x: 31, y: 24.6 }, { x: 28.5, y: 24.6 },
    { x: 25.8, y: 22.2 }, { x: 25.8, y: 20.6 }
  ],
  /* Lo que se ve desde la Sala de Control. `radio` en casillas. */
  camaras: [
    { n: "Pasillo del Invernadero", x: 29, y: 13.5, radio: 4.5 },
    { n: "Pasillo del Frasco", x: 44, y: 22.5, radio: 5 },
    { n: "Pasillo de la Despensa", x: 15.5, y: 35.5, radio: 4.5 },
    { n: "Entrada del Lombricario", x: 57.5, y: 27.5, radio: 5 }
  ]
};
