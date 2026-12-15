/* ============================================================
   El Topo — la geometría de la planta: choques, salas y vista (equipo Mapa).

   Puro (sin DOM, sin Firebase) para poder probarlo en Node. Los datos
   de la planta están en `topo-planta.js` (`TP_PLANTA`); aquí solo se
   leen. Todo se mide en casillas de `TP_TILE` píxeles de mundo: lo que la
   `rejilla` marca como suelo se camina, lo demás es roca. Los objetos
   `solido` cortan el paso pero no la vista. Las puertas de derrumbe ('D')
   son suelo salvo cuando su id viene en el `Set` de cerradas.

   Las firmas exportadas son contrato con la pantalla (`topo.js`) y los
   tests: ver `docs/claude/juegos/topo-rediseno.md` §5 y §8.
   ============================================================ */
import { TP_PLANTA } from "./topo-planta.js";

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

/* Alias de antes del rediseño: el resto del código aún dice TP_MAPA. */
export const TP_MAPA = TP_PLANTA;

/* ---------- la rejilla ---------- */
const M = TP_PLANTA;
/* 0 roca, k+1 sala k, 255 pasillo o suelo fuera de sala, 254 puerta de derrumbe. */
export const TP_SUELO = (() => {
  const g = new Uint8Array(M.w * M.h);
  for (let j = 0; j < M.h; j++) {
    const fila = M.rejilla[j] || "";
    for (let i = 0; i < M.w; i++) {
      const c = fila[i] || "#";
      if (c === "#") continue;
      if (c === "D") { g[j * M.w + i] = 254; continue; }
      let v = 255;
      if (c === "." || c === "~") {
        const k = M.salas.findIndex(s => i >= s.x && i < s.x + s.w && j >= s.y && j < s.y + s.h);
        if (k >= 0) v = k + 1;
      }
      g[j * M.w + i] = v;
    }
  }
  return g;
})();
/* Qué puerta de derrumbe ocupa cada casilla 'D' (su id), para saber si está cerrada. */
const PUERTA = new Map();
(M.puertas || []).forEach(pt => {
  for (let j = Math.floor(pt.y); j < pt.y + pt.h; j++) for (let i = Math.floor(pt.x); i < pt.x + pt.w; i++) PUERTA.set(j * M.w + i, pt.id);
});
/* ¿Es suelo la casilla (i, j)? Fuera del mapa es roca. Una puerta cerrada no es suelo. */
export const sueloTp = (i, j, cerradas) => {
  if (i < 0 || j < 0 || i >= M.w || j >= M.h) return false;
  const v = TP_SUELO[j * M.w + i];
  if (v === 254) return !(cerradas && cerradas.has(PUERTA.get(j * M.w + i)));
  return v > 0;
};
const paredEn = (x, y, cerradas) => !sueloTp(Math.floor(x / TP_TILE), Math.floor(y / TP_TILE), cerradas);

/* La sala (índice) donde está un punto, o -1 en un pasillo. */
export function salaEnTp(x, y) {
  const i = Math.floor(x / TP_TILE), j = Math.floor(y / TP_TILE);
  if (i < 0 || j < 0 || i >= M.w || j >= M.h) return -1;
  const v = TP_SUELO[j * M.w + i];
  return v > 0 && v < 254 ? v - 1 : -1;
}
/* Un punto del mapa en px (los datos están en casillas). */
export const pxTp = o => ({ x: o.x * TP_TILE, y: o.y * TP_TILE });

/* ---------- choques ---------- */
const SOLIDOS = M.objetos.filter(o => o.solido);
function choca(x, y, r, cerradas) {
  for (const [dx, dy] of [[-r, -r], [r, -r], [-r, r], [r, r], [0, -r], [0, r], [-r, 0], [r, 0]]) if (paredEn(x + dx, y + dy, cerradas)) return true;
  for (const m of SOLIDOS) {
    const ax = m.x * TP_TILE, ay = m.y * TP_TILE, bx = ax + m.w * TP_TILE, by = ay + m.h * TP_TILE;
    const cx = Math.max(ax, Math.min(x, bx)), cy = Math.max(ay, Math.min(y, by));
    if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) return true;
  }
  return false;
}
/* Mueve un minero de (x, y) por (dx, dy), resbalando por las paredes.
   El fantasma atraviesa todo, pero no sale del mapa. `cerradas`: Set de
   ids de puertas de derrumbe cerradas (opcional). */
export function mueveTp(x, y, dx, dy, fantasma = false, cerradas = null) {
  const r = TP_RADIO;
  if (fantasma) {
    return { x: Math.max(r, Math.min(M.w * TP_TILE - r, x + dx)), y: Math.max(r, Math.min(M.h * TP_TILE - r, y + dy)) };
  }
  /* Quien ya estaba dentro de una puerta cuando se derrumbó puede salir:
     para él no cuenta ninguna cerrada (si no, quedaría clavado). */
  if (cerradas && cerradas.size && choca(x, y, r, cerradas) && !choca(x, y, r)) cerradas = null;
  const pasos = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 6));
  for (let k = 0; k < pasos; k++) {
    const sx = dx / pasos, sy = dy / pasos;
    if (!choca(x + sx, y, r, cerradas)) x += sx;
    if (!choca(x, y + sy, r, cerradas)) y += sy;
  }
  return { x, y };
}
export const libreTp = (x, y, cerradas) => !choca(x, y, TP_RADIO, cerradas);

/* ---------- derrumbes ---------- */
/* Las puertas de derrumbe con su centro en px, para `cercanoTp` (picar). */
export const TP_PUERTAS = (M.puertas || []).map(pt => ({ id: pt.id, x: (pt.x + pt.w / 2) * TP_TILE, y: (pt.y + pt.h / 2) * TP_TILE }));
/* El id de la puerta de derrumbe en el punto (x, y) en px, o null. */
export const puertaTp = (x, y) => PUERTA.get(Math.floor(y / TP_TILE) * M.w + Math.floor(x / TP_TILE)) || null;

/* ---------- la vista ---------- */
const PASO_VISTA = 4;
/* Hasta dónde llega un rayo desde (x, y) en la dirección `a` antes de una pared. */
function rayo(x, y, a, R, cerradas) {
  const cx = Math.cos(a), cy = Math.sin(a);
  let d = 0;
  while (d < R) {
    const n = d + PASO_VISTA;
    if (paredEn(x + cx * n, y + cy * n, cerradas)) {
      /* Afinar dentro del último paso para que el borde no tiemble. */
      let lo = d, hi = n;
      for (let k = 0; k < 3; k++) { const m = (lo + hi) / 2; if (paredEn(x + cx * m, y + cy * m, cerradas)) hi = m; else lo = m; }
      return lo + 3;   // un poco dentro de la pared, para verla
    }
    d = n;
  }
  return R;
}
/* El polígono de lo que se ve desde (x, y) con radio R: una lista de [x, y].
   Un derrumbe cerrado (`cerradas`, opcional) tapa la vista como la roca. */
export function vistaTp(x, y, R, rayos = 240, cerradas = null) {
  const out = new Array(rayos);
  for (let k = 0; k < rayos; k++) {
    const a = (k / rayos) * Math.PI * 2, d = rayo(x, y, a, R, cerradas);
    out[k] = [x + Math.cos(a) * d, y + Math.sin(a) * d];
  }
  return out;
}
/* ¿Se ve el punto b desde a, a menos de R y sin pared (ni derrumbe cerrado) en medio? */
export function seVeTp(ax, ay, bx, by, R, cerradas = null) {
  const d = Math.hypot(bx - ax, by - ay);
  if (d > R) return false;
  const n = Math.ceil(d / 6);
  for (let k = 1; k < n; k++) if (paredEn(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, cerradas)) return false;
  return true;
}

/* Dónde aparece cada asiento al empezar un tramo: alrededor de la mesa. */
export function salidaTp(asiento, n) {
  if (M.salidas && M.salidas.length >= n) return pxTp(M.salidas[asiento % M.salidas.length]);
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
