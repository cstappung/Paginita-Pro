/* ============================================================
   El Topo — la Planta Madriguera en datos (equipo Mapa).

   Puro: sin DOM ni dibujo. El formato es el contrato de
   `docs/claude/juegos/topo-rediseno.md` §5; la geometría que lo lee está
   en `topo-mapa.js` y el dibujo en `topo-escenario.js`.

   - `rejilla`: una fila por casilla. '#' roca, '.' suelo de sala,
     ',' pasillo, '~' tierra (galería), 'D' puerta de derrumbe (suelo
     mientras está abierta). La rejilla manda sobre lo que es suelo.
   - Una casilla es de la sala `k` si es '.' (o '~') y cae dentro del
     rectángulo de `salas[k]`.
   - Todo en casillas de `TP_TILE` px; las x, y de puntos pueden tener
     decimales.
   - Hay exactamente `TP_ESTACIONES` (motor.js) estaciones, en el orden de
     sus índices (los de `misTareasTp`).

   Esta es la planta de antes del rediseño, pasada al formato nuevo (el
   esqueleto): el equipo Mapa la reemplaza por la nueva.
   ============================================================ */
export const TP_PLANTA = {
  w: 54, h: 40,
  rejilla: [
    "######################################################",
    "#..............#####..............#####..............#",
    "#..............#####..............#####..............#",
    "#..............#####..............#####..............#",
    "#..............,,,,,..............,,,,,..............#",
    "#..............,,,,,..............,,,,,..............#",
    "#..............,,,,,..............,,,,,..............#",
    "#..............#####..............#####..............#",
    "#..............#####..............#####..............#",
    "#..............#####..............#####..............#",
    "#..............#####..............#####..............#",
    "######,,,################,,,################,,,#######",
    "######,,,################,,,################,,,#######",
    "######,,,################,,,################,,,#######",
    "######,,,##########................#########,,,#######",
    "#..............####................####..............#",
    "#..............####................####..............#",
    "#..............####................####..............#",
    "#..............,,,,................####..............#",
    "#..............,,,,................,,,,..............#",
    "#..............,,,,................,,,,..............#",
    "#..............####................,,,,..............#",
    "#..............####................####..............#",
    "#..............####................####..............#",
    "#..............####................####..............#",
    "######,,,##########................#########,,,#######",
    "######,,,#################,,,###############,,,#######",
    "######,,,#################,,,###############,,,#######",
    "######,,,#################,,,###############,,,#######",
    "#..............#####..............#####..............#",
    "#..............#####..............#####..............#",
    "#..............#####..............#####..............#",
    "#..............#####..............#####..............#",
    "#..............,,,,,..............,,,,,..............#",
    "#..............,,,,,..............,,,,,..............#",
    "#..............,,,,,..............,,,,,..............#",
    "#..............#####..............#####..............#",
    "#..............#####..............#####..............#",
    "#..............#####..............#####..............#",
    "######################################################"
  ],
  /* `color` es el tinte del suelo de hoy; `piso` y `luz` son para el escenario nuevo. */
  salas: [
    { id: "control", n: "Sala de Control", icono: "🖥️", x: 1, y: 1, w: 14, h: 10, piso: "baldosa", color: "#1d3b4f", luz: "#ffc861" },
    { id: "lab", n: "Laboratorio", icono: "🧪", x: 20, y: 1, w: 14, h: 10, piso: "baldosa", color: "#25404a", luz: "#ffc861" },
    { id: "torre", n: "Torre de Enfriamiento", icono: "🗼", x: 39, y: 1, w: 14, h: 10, piso: "baldosa", color: "#1f3f45", luz: "#ffc861" },
    { id: "panol", n: "Pañol", icono: "🧰", x: 1, y: 15, w: 14, h: 10, piso: "baldosa", color: "#3b3424", luz: "#ffc861" },
    { id: "comedor", n: "Comedor", icono: "☕", x: 19, y: 14, w: 16, h: 12, piso: "baldosa", color: "#3a2f2a", luz: "#ffc861" },
    { id: "generador", n: "Generador", icono: "⚡", x: 39, y: 15, w: 14, h: 10, piso: "baldosa", color: "#3d3520", luz: "#ffc861" },
    { id: "bodega", n: "Bodega", icono: "📦", x: 1, y: 29, w: 14, h: 10, piso: "baldosa", color: "#33302a", luz: "#ffc861" },
    { id: "taller", n: "Taller", icono: "🔧", x: 20, y: 29, w: 14, h: 10, piso: "baldosa", color: "#2e3434", luz: "#ffc861" },
    { id: "subestacion", n: "Subestación", icono: "🔌", x: 39, y: 29, w: 14, h: 10, piso: "baldosa", color: "#26314a", luz: "#ffc861" }
  ],
  /* `solido` corta el paso (nunca la vista); `alto` en casillas, para el orden y la cara frontal. */
  objetos: [
    { tipo: "mesa", x: 24.5, y: 18.6, w: 5, h: 2.8, solido: true, alto: 0.6, sala: "comedor" },
    { tipo: "banco", x: 21, y: 15.2, w: 3, h: 1, solido: true, alto: 0.4, sala: "comedor" },
    { tipo: "banco", x: 30, y: 15.2, w: 3, h: 1, solido: true, alto: 0.4, sala: "comedor" },
    { tipo: "banco", x: 21, y: 23.8, w: 3, h: 1, solido: true, alto: 0.4, sala: "comedor" },
    { tipo: "banco", x: 30, y: 23.8, w: 3, h: 1, solido: true, alto: 0.4, sala: "comedor" },
    { tipo: "escritorio", x: 6, y: 5, w: 4, h: 1.2, solido: true, alto: 0.8, sala: "control" },
    { tipo: "escritorio", x: 24, y: 5.4, w: 6, h: 1.2, solido: true, alto: 0.8, sala: "lab" },
    { tipo: "tanque", x: 44, y: 4, w: 3, h: 3, solido: true, alto: 2, sala: "torre" },
    { tipo: "estante", x: 5, y: 20, w: 5, h: 1, solido: true, alto: 1.6, sala: "panol" },
    { tipo: "maquina", x: 44, y: 18, w: 4, h: 3, solido: true, alto: 1.4, sala: "generador" },
    { tipo: "caja", x: 5, y: 32, w: 2, h: 2, solido: true, alto: 0.8, sala: "bodega" },
    { tipo: "caja", x: 9, y: 34, w: 2, h: 1.5, solido: true, alto: 0.8, sala: "bodega" },
    { tipo: "banco-taller", x: 24, y: 33, w: 5, h: 1.2, solido: true, alto: 0.8, sala: "taller" },
    { tipo: "transformador", x: 45, y: 33, w: 3, h: 2, solido: true, alto: 1.4, sala: "subestacion" }
  ],
  estaciones: [
    { id: "e0", n: "Panel de mando", mini: "interruptores", x: 3, y: 2.2, sala: "control", mira: "s" },
    { id: "e1", n: "Consola de cámaras", mini: "secuencia", x: 12.5, y: 2.2, sala: "control", mira: "s" },
    { id: "e2", n: "Analizador", mini: "secuencia", x: 22, y: 2.2, sala: "lab", mira: "s" },
    { id: "e3", n: "Microscopio", mini: "calibrar", x: 31.5, y: 2.2, sala: "lab", mira: "s" },
    { id: "e4", n: "Válvula de presión", mini: "calibrar", x: 41.5, y: 2.2, sala: "torre", mira: "s" },
    { id: "e5", n: "Bomba de agua", mini: "cables", x: 51.5, y: 9.5, sala: "torre", mira: "s" },
    { id: "e6", n: "Caja de herramientas", mini: "cables", x: 2.2, y: 17, sala: "panol", mira: "s" },
    { id: "e7", n: "Cargadores", mini: "interruptores", x: 12.5, y: 23.8, sala: "panol", mira: "s" },
    { id: "e8", n: "Cafetera", mini: "calibrar", x: 33.6, y: 17.5, sala: "comedor", mira: "s" },
    { id: "e9", n: "Turbina", mini: "calibrar", x: 51.5, y: 17, sala: "generador", mira: "s" },
    { id: "e10", n: "Disyuntores", mini: "interruptores", x: 41.5, y: 23.8, sala: "generador", mira: "s" },
    { id: "e11", n: "Inventario", mini: "secuencia", x: 2.2, y: 31, sala: "bodega", mira: "s" },
    { id: "e12", n: "Montacargas", mini: "cables", x: 12.5, y: 37.8, sala: "bodega", mira: "s" },
    { id: "e13", n: "Soldadora", mini: "cables", x: 22, y: 37.8, sala: "taller", mira: "s" },
    { id: "e14", n: "Torno", mini: "calibrar", x: 31.5, y: 30.2, sala: "taller", mira: "s" },
    { id: "e15", n: "Transformador", mini: "interruptores", x: 51.5, y: 31, sala: "subestacion", mira: "s" },
    { id: "e16", n: "Medidores", mini: "secuencia", x: 41.5, y: 37.8, sala: "subestacion", mira: "s" }
  ],
  boton: { x: 27, y: 20 },
  luces: { n: "Cuadro eléctrico", x: 40.2, y: 31.5 },
  /* El generador: hacen falta dos personas, una en cada panel. */
  paneles: [{ n: "Panel del Generador", x: 42.4, y: 19.5 }, { n: "Panel de la Torre", x: 40.2, y: 8 }],
  /* Las madrigueras del topo: se viaja entre las de la misma red. */
  tuneles: [
    { x: 13, y: 9.3, red: 0 },
    { x: 2.6, y: 23.4, red: 0 },
    { x: 13, y: 30.6, red: 0 },
    { x: 47.6, y: 9.3, red: 1 },
    { x: 51.4, y: 23.4, red: 1 },
    { x: 40.8, y: 37.4, red: 1 },
    { x: 32, y: 9.3, red: 2 },
    { x: 20.6, y: 24.6, red: 2 },
    { x: 32.6, y: 37.4, red: 2 }
  ],
  puertas: [],      // derrumbes: { id, x, y, w, h }
  salidas: [],      // si trae 10 puntos, se usan en vez del círculo alrededor del botón
  camaras: []       // { n, x, y, radio }
};
