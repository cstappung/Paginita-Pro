/* ============================================================
   El Topo — la guía hacia las tareas (equipo Jugabilidad).

   Puro (sin DOM): lo prueba Node. Una búsqueda en anchura sobre la
   rejilla de la planta desde la casilla del minero da, para cada meta,
   cuántos metros de camino faltan (una casilla = un metro) y hacia dónde
   apuntar: no la línea recta, que atraviesa paredes, sino un punto unas
   casillas más allá por el camino de verdad. Así la flecha de la lista y
   la brújula alrededor del minero llevan por los pasillos.
   ============================================================ */
import { TP_PLANTA } from "./topo-planta.js";
import { TP_TILE, sueloTp } from "./topo-mapa.js";

const VECINOS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/* Desde (x, y) en px, hacia cada meta `{x, y}` en px (o null).
   Devuelve, por meta, `{ d, hx, hy }` (metros de camino y el punto en px
   hacia el que apuntar) o null si no hay camino. `mira`: cuántas casillas
   por delante del minero se toma el punto de rumbo. */
export function guiaTp(x, y, metas, cerradas = null, mira = 3) {
  const W = TP_PLANTA.w, H = TP_PLANTA.h, N = W * H;
  const dist = new Int16Array(N).fill(-1), padre = new Int32Array(N).fill(-1), cola = new Int32Array(N);
  let i0 = Math.floor(x / TP_TILE), j0 = Math.floor(y / TP_TILE);
  i0 = Math.max(0, Math.min(W - 1, i0)); j0 = Math.max(0, Math.min(H - 1, j0));
  const ini = j0 * W + i0;
  let a = 0, b = 0;
  dist[ini] = 0; cola[b++] = ini;
  while (a < b) {
    const k = cola[a++], i = k % W, j = (k - i) / W;
    for (const [di, dj] of VECINOS) {
      const ni = i + di, nj = j + dj;
      if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
      const nk = nj * W + ni;
      if (dist[nk] >= 0 || !sueloTp(ni, nj, cerradas)) continue;
      dist[nk] = dist[k] + 1; padre[nk] = k; cola[b++] = nk;
    }
  }
  return metas.map(m => {
    if (!m) return null;
    /* La estación puede estar en una casilla de mueble o de pared: vale la vecina caminable más cercana. */
    const mi = Math.floor(m.x / TP_TILE), mj = Math.floor(m.y / TP_TILE);
    let mejor = -1;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ni = mi + di, nj = mj + dj;
      if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
      const nk = nj * W + ni;
      if (dist[nk] >= 0 && (mejor < 0 || dist[nk] < dist[mejor])) mejor = nk;
    }
    if (mejor < 0) return null;
    let k = mejor;
    while (dist[k] > mira && padre[k] >= 0) k = padre[k];
    const ki = k % W, kj = (k - ki) / W;
    const cerca = dist[mejor] <= mira;
    return {
      d: dist[mejor],
      hx: cerca ? m.x : (ki + 0.5) * TP_TILE,
      hy: cerca ? m.y : (kj + 0.5) * TP_TILE
    };
  });
}
