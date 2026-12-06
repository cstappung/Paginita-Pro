/* ============================================================
   El Topo — la Planta Madriguera: el mapa, los choques y la vista.

   Puro (sin DOM, sin Firebase) para poder probarlo en Node. Todo se
   mide en casillas de `TP_TILE` píxeles de mundo: las salas y los
   pasillos son rectángulos de suelo tallados en roca, y lo que no es
   suelo es pared. Los muebles cortan el paso pero no la vista.

   Las nueve salas forman una cuadrícula de 3×3 unida por pasillos, con
   el Comedor (y su botón de emergencia) en el centro. Hay 17 estaciones
   de tarea (`TP_ESTACIONES` en motor.js), el cuadro eléctrico que
   arregla el apagón, los dos paneles del generador (uno en el
   Generador, otro en la Torre: hacen falta dos personas) y tres redes
   de túneles que solo usa el topo.
   ============================================================ */
export const TP_TILE = 32;
export const TP_RADIO = 11;            // el cuerpo de un minero, en px
export const TP_VEL = 150;             // px por segundo caminando
export const TP_ALCANCE = {            // en px
  usar: 1.7 * TP_TILE,
  atacar: 1.8 * TP_TILE,
  reportar: 2.2 * TP_TILE,
  boton: 2.6 * TP_TILE
};
/* Hasta dónde ve cada uno, en px. */
export const TP_VISTA = { tecnico: 6.5 * TP_TILE, topo: 8.5 * TP_TILE, apagon: 2.4 * TP_TILE };

const sala = (id, n, i, x, y, w, h, piso) => ({ id, n, i, x, y, w, h, piso });
export const TP_MAPA = {
  w: 54, h: 40,
  salas: [
    sala("control", "Sala de Control", "🖥️", 1, 1, 14, 10, "#1d3b4f"),
    sala("lab", "Laboratorio", "🧪", 20, 1, 14, 10, "#25404a"),
    sala("torre", "Torre de Enfriamiento", "🗼", 39, 1, 14, 10, "#1f3f45"),
    sala("panol", "Pañol", "🧰", 1, 15, 14, 10, "#3b3424"),
    sala("comedor", "Comedor", "☕", 19, 14, 16, 12, "#3a2f2a"),
    sala("generador", "Generador", "⚡", 39, 15, 14, 10, "#3d3520"),
    sala("bodega", "Bodega", "📦", 1, 29, 14, 10, "#33302a"),
    sala("taller", "Taller", "🔧", 20, 29, 14, 10, "#2e3434"),
    sala("subestacion", "Subestación", "🔌", 39, 29, 14, 10, "#26314a")
  ],
  pasillos: [
    [15, 4, 5, 3], [34, 4, 5, 3], [6, 11, 3, 4], [44, 11, 3, 4], [25, 11, 3, 3], [15, 18, 4, 3],
    [35, 19, 4, 3], [26, 26, 3, 3], [6, 25, 3, 4], [44, 25, 3, 4], [15, 33, 5, 3], [34, 33, 5, 3]
  ],
  /* Cortan el paso, no la vista. `t` dice cómo se dibujan. */
  muebles: [
    { x: 24.5, y: 18.6, w: 5, h: 2.8, t: "mesa" },
    { x: 21, y: 15.2, w: 3, h: 1, t: "banco" }, { x: 30, y: 15.2, w: 3, h: 1, t: "banco" },
    { x: 21, y: 23.8, w: 3, h: 1, t: "banco" }, { x: 30, y: 23.8, w: 3, h: 1, t: "banco" },
    { x: 6, y: 5, w: 4, h: 1.2, t: "escritorio" },
    { x: 24, y: 5.4, w: 6, h: 1.2, t: "escritorio" },
    { x: 44, y: 4, w: 3, h: 3, t: "tanque" },
    { x: 5, y: 20, w: 5, h: 1, t: "estante" },
    { x: 44, y: 18, w: 4, h: 3, t: "maquina" },
    { x: 5, y: 32, w: 2, h: 2, t: "caja" }, { x: 9, y: 34, w: 2, h: 1.5, t: "caja" },
    { x: 24, y: 33, w: 5, h: 1.2, t: "banco-taller" },
    { x: 45, y: 33, w: 3, h: 2, t: "transformador" }
  ],
  /* Las estaciones de tarea, en el orden de sus índices (los de `misTareasTp`). */
  estaciones: [
    { n: "Panel de mando", mini: "interruptores", x: 3, y: 2.2 },
    { n: "Consola de cámaras", mini: "secuencia", x: 12.5, y: 2.2 },
    { n: "Analizador", mini: "secuencia", x: 22, y: 2.2 },
    { n: "Microscopio", mini: "calibrar", x: 31.5, y: 2.2 },
    { n: "Válvula de presión", mini: "calibrar", x: 41.5, y: 2.2 },
    { n: "Bomba de agua", mini: "cables", x: 51.5, y: 9.5 },
    { n: "Caja de herramientas", mini: "cables", x: 2.2, y: 17 },
    { n: "Cargadores", mini: "interruptores", x: 12.5, y: 23.8 },
    { n: "Cafetera", mini: "calibrar", x: 33.6, y: 17.5 },
    { n: "Turbina", mini: "calibrar", x: 51.5, y: 17 },
    { n: "Disyuntores", mini: "interruptores", x: 41.5, y: 23.8 },
    { n: "Inventario", mini: "secuencia", x: 2.2, y: 31 },
    { n: "Montacargas", mini: "cables", x: 12.5, y: 37.8 },
    { n: "Soldadora", mini: "cables", x: 22, y: 37.8 },
    { n: "Torno", mini: "calibrar", x: 31.5, y: 30.2 },
    { n: "Transformador", mini: "interruptores", x: 51.5, y: 31 },
    { n: "Medidores", mini: "secuencia", x: 41.5, y: 37.8 }
  ],
  boton: { x: 27, y: 20 },
  luces: { n: "Cuadro eléctrico", x: 40.2, y: 31.5 },
  paneles: [{ n: "Panel del Generador", x: 42.4, y: 19.5 }, { n: "Panel de la Torre", x: 40.2, y: 8 }],
  /* Las madrigueras del topo: se viaja entre las de la misma red. */
  tuneles: [
    { x: 13, y: 9.3, red: 0 }, { x: 2.6, y: 23.4, red: 0 }, { x: 13, y: 30.6, red: 0 },
    { x: 47.6, y: 9.3, red: 1 }, { x: 51.4, y: 23.4, red: 1 }, { x: 40.8, y: 37.4, red: 1 },
    { x: 32, y: 9.3, red: 2 }, { x: 20.6, y: 24.6, red: 2 }, { x: 32.6, y: 37.4, red: 2 }
  ]
};

/* ---------- la rejilla ---------- */
const M = TP_MAPA;
export const TP_SUELO = (() => {
  const g = new Uint8Array(M.w * M.h);
  const talla = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j * M.w + i] = v; };
  M.pasillos.forEach(([x, y, w, h]) => talla(x, y, w, h, 255));
  M.salas.forEach((s, k) => talla(s.x, s.y, s.w, s.h, k + 1));
  return g;
})();
/* ¿Es suelo la casilla (i, j)? Fuera del mapa es roca. */
export const sueloTp = (i, j) => i >= 0 && j >= 0 && i < M.w && j < M.h && TP_SUELO[j * M.w + i] > 0;
const paredEn = (x, y) => !sueloTp(Math.floor(x / TP_TILE), Math.floor(y / TP_TILE));

/* La sala (índice) donde está un punto, o -1 en un pasillo. */
export function salaEnTp(x, y) {
  const i = Math.floor(x / TP_TILE), j = Math.floor(y / TP_TILE);
  if (i < 0 || j < 0 || i >= M.w || j >= M.h) return -1;
  const v = TP_SUELO[j * M.w + i];
  return v > 0 && v < 255 ? v - 1 : -1;
}
/* Un punto del mapa en px (los datos están en casillas). */
export const pxTp = o => ({ x: o.x * TP_TILE, y: o.y * TP_TILE });

/* ---------- choques ---------- */
function choca(x, y, r) {
  for (const [dx, dy] of [[-r, -r], [r, -r], [-r, r], [r, r], [0, -r], [0, r], [-r, 0], [r, 0]]) if (paredEn(x + dx, y + dy)) return true;
  for (const m of M.muebles) {
    const ax = m.x * TP_TILE, ay = m.y * TP_TILE, bx = ax + m.w * TP_TILE, by = ay + m.h * TP_TILE;
    const cx = Math.max(ax, Math.min(x, bx)), cy = Math.max(ay, Math.min(y, by));
    if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) return true;
  }
  return false;
}
/* Mueve un minero de (x, y) por (dx, dy), resbalando por las paredes.
   El fantasma atraviesa todo, pero no sale del mapa. */
export function mueveTp(x, y, dx, dy, fantasma = false) {
  const r = TP_RADIO;
  if (fantasma) {
    return { x: Math.max(r, Math.min(M.w * TP_TILE - r, x + dx)), y: Math.max(r, Math.min(M.h * TP_TILE - r, y + dy)) };
  }
  const pasos = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 6));
  for (let k = 0; k < pasos; k++) {
    const sx = dx / pasos, sy = dy / pasos;
    if (!choca(x + sx, y, r)) x += sx;
    if (!choca(x, y + sy, r)) y += sy;
  }
  return { x, y };
}
export const libreTp = (x, y) => !choca(x, y, TP_RADIO);

/* ---------- la vista ---------- */
const PASO_VISTA = 4;
/* Hasta dónde llega un rayo desde (x, y) en la dirección `a` antes de una pared. */
function rayo(x, y, a, R) {
  const cx = Math.cos(a), cy = Math.sin(a);
  let d = 0;
  while (d < R) {
    const n = d + PASO_VISTA;
    if (paredEn(x + cx * n, y + cy * n)) {
      /* Afinar dentro del último paso para que el borde no tiemble. */
      let lo = d, hi = n;
      for (let k = 0; k < 3; k++) { const m = (lo + hi) / 2; if (paredEn(x + cx * m, y + cy * m)) hi = m; else lo = m; }
      return lo + 3;   // un poco dentro de la pared, para verla
    }
    d = n;
  }
  return R;
}
/* El polígono de lo que se ve desde (x, y) con radio R: una lista de [x, y]. */
export function vistaTp(x, y, R, rayos = 240) {
  const out = new Array(rayos);
  for (let k = 0; k < rayos; k++) {
    const a = (k / rayos) * Math.PI * 2, d = rayo(x, y, a, R);
    out[k] = [x + Math.cos(a) * d, y + Math.sin(a) * d];
  }
  return out;
}
/* ¿Se ve el punto b desde a, a menos de R y sin pared en medio? */
export function seVeTp(ax, ay, bx, by, R) {
  const d = Math.hypot(bx - ax, by - ay);
  if (d > R) return false;
  const n = Math.ceil(d / 6);
  for (let k = 1; k < n; k++) if (paredEn(ax + (bx - ax) * k / n, ay + (by - ay) * k / n)) return false;
  return true;
}

/* Dónde aparece cada asiento al empezar un tramo: alrededor de la mesa. */
export function salidaTp(asiento, n) {
  const a = (asiento / Math.max(1, n)) * Math.PI * 2 - Math.PI / 2;
  const c = pxTp(M.boton);
  return { x: c.x + Math.cos(a) * 3.9 * TP_TILE, y: c.y + Math.sin(a) * 2.75 * TP_TILE };
}

/* El más cercano de una lista de puntos en px, si está a menos de `max`. */
export function cercanoTp(lista, x, y, max) {
  let mejor = -1, md = max;
  lista.forEach((o, i) => { if (!o) return; const d = Math.hypot(o.x - x, o.y - y); if (d <= md) { md = d; mejor = i; } });
  return mejor;
}
