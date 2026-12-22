/* La caída de una bola de plinko. Pura: la usan el tablero en 3D
   (casino3d/plinko.js) y el de lienzo (casino-plinko.js).

   La fila i tiene i + 3 clavos separados 1, y tras rebotar en ella con R
   derechas acumuladas la bola está en (R − (i + 1)/2). Entre clavo y clavo
   hace un saltito parabólico. Unidades: la separación entre clavos; `y`
   crece hacia abajo y 0 es la primera fila. */
export const FILA = 0.86, R_CLAVO = 0.09, R_BOLA = 0.21;
export const yCasilla = n => (n - 1) * FILA + FILA * 0.95;
export const xCasilla = (c, n) => c - n / 2;

export function creaBola(camino, n) {
  const pts = []; let R = 0;
  for (let i = 0; i < n; i++) { pts.push({ x: R - i / 2, y: i * FILA - R_CLAVO - R_BOLA, i, j: R + 1 }); R += camino[i]; }
  pts.push({ x: R - n / 2, y: yCasilla(n), fin: true });
  const x = (Math.random() - 0.5) * 0.06;
  return { pts, seg: -1, u: 0, T: n <= 8 ? 0.2 : n <= 12 ? 0.16 : 0.13, n, x, y: -FILA * 1.1, x0: x };
}
/* Avanza `dt` segundos; `toca(p)` por cada clavo. true si llegó. */
export function avanzaBola(b, dt, toca) {
  b.u += dt / (b.seg < 0 ? 0.22 : b.T);
  while (b.u >= 1) {
    b.u -= 1; b.seg++;
    const p = b.pts[b.seg];
    if (!p) return true;
    if (p.fin) { b.x = p.x; b.y = p.y; return true; }
    toca(p);
  }
  const u = b.u, z = b.pts[b.seg + 1];
  if (b.seg < 0) { b.x = b.x0 + (z.x - b.x0) * u; b.y = -FILA * 1.1 + (z.y + FILA * 1.1) * u * u; }
  else {
    const a = b.pts[b.seg], salto = FILA * (z.fin ? 0.15 : 0.32);
    b.x = a.x + (z.x - a.x) * (1 - Math.pow(1 - u, 1.4));
    b.y = a.y + (z.y - a.y) * u * u - salto * Math.sin(Math.PI * u) * (1 - u * 0.4);
  }
  return false;
}
