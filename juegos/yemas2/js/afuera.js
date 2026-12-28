// Lo que hay más allá de los muros: el camino, el bosque, las granjas vecinas y
// los techos de la planta. Nada de esto se pisa, así que no tiene choque; está
// para que, por encima de un muro o entre las rejas, el mundo siga.
//
// Los zombis caminan los siete metros de afuera de cada ventana: ahí el piso es
// plano (LLANO) y no se pone nada grande.

import { LIMITES, REJAS, VENTANAS, SILO } from './mapa.js';
import { DIBUJA, dado, rueda, huevo } from './cosas.js';

const P = Math.PI, G = g => (g * P) / 2, LLANO = 13;
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = t => t * t * (3 - 2 * t);
const CAMINO = z => Math.sin((z - 34) * 0.045) * 7 * suave(lim((z - 44) / 40));
// Alto del terreno: plano junto a los muros y en el camino, y se va ondulando.
export function terreno(x, z) {
  const d = Math.max(LIMITES.x0 - x, x - LIMITES.x1, LIMITES.z0 - z, z - LIMITES.z1), k = suave(lim((d - LLANO) / 55));
  if (k <= 0) return 0;
  const c = z > 34 ? suave(lim((Math.abs(x - CAMINO(z)) - 4) / 14)) : 1;
  return k * c * (3.4 + 2.6 * Math.sin(x * 0.043 + 1.3) * Math.cos(z * 0.037) + 1.5 * Math.sin(x * 0.11 + z * 0.083) + 0.7 * Math.sin(z * 0.21 - x * 0.17));
}
const libre = (x, z, m = 2.4) => {
  if (z > 33 && Math.abs(x - CAMINO(z)) < 5.4) return false;
  if (x > LIMITES.x0 - 1.4 && x < LIMITES.x1 + 1.4 && z > LIMITES.z0 - 1.4 && z < LIMITES.z1 + 1.4) return !(x > -36 && x < 36 && z > -40 && z < 36);
  return !VENTANAS.some(v => { const a = (x - v.x) * -v.nx + (z - v.z) * -v.nz; return a > -1 && a < 9 && Math.abs((x - v.x) * v.nz + (z - v.z) * v.nx) < m; });
};

function suelo(o) {
  o.zona = 'fuera'; const R = dado(3), L = 6, A = -126, B = 126, N = (B - A) / L;
  const pos = [], nor = [], tin = [], idx = [], tono = (x, z) => { const m = 0.5 + 0.5 * Math.sin(x * 0.09 + Math.sin(z * 0.07) * 2), v = 0.86 + R() * 0.28; return [(0.13 + 0.055 * m) * v, (0.128 + 0.02 * m) * v, (0.075 + 0.012 * m) * v]; };
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = A + i * L, z = A + j * L, e = 0.8, hx = terreno(x + e, z) - terreno(x - e, z), hz = terreno(x, z + e) - terreno(x, z - e), l = Math.hypot(hx, 2 * e, hz);
    pos.push(x, terreno(x, z) - 0.02, z); nor.push(-hx / l, (2 * e) / l, -hz / l); tin.push(...tono(x, z));
    if (i < N && j < N) { const a = j * (N + 1) + i; if (x >= -30 && x + L <= 30 && z >= -36 && z + L <= 30) continue; idx.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); }
  }
  o.mete('tierra', pos, nor, idx, { tintes: tin });
  // Asfalto viejo hasta la curva, con la línea del medio gastada y las huellas de barro.
  o.color('#6c6a66'); for (let z = 34.2; z < 118; z += 3) {
    const a = CAMINO(z), b = CAMINO(z + 3), y = 0.02, q = (w, mat, h) => o.mete(mat, [a - w, terreno(a, z) + h, z, a - w + 2 * w, terreno(a, z) + h, z, b + w, terreno(b, z + 3) + h, z + 3, b - w, terreno(b, z + 3) + h, z + 3], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 2, 1, 0, 3, 2]);
    q(3.1, 'asfalto', y); if (z % 2 < 1.1) { o.color('#a8905a'); q(0.07, 'pintura', y + 0.008); o.color('#6c6a66'); }
  }
  o.color(null);
}

// ---- plantas ----
function pino(o, x, z, h, R) {
  const y = terreno(x, z) - 0.2, n = 5 + Math.round(h / 3), c = ['#1c2a1c', '#21301f', '#18241b'][R() * 3 | 0], tor = (R() - 0.5) * 0.06;
  o.en(x, y, z, R() * 6, tor, tor).color('#3a2f26'); o.cil('madera', 0, 0, 0, 0.09 + h * 0.012, h * 0.9, { r2: 0.03, lados: 6, tapas: false }); o.color(c);
  for (let k = 0; k < n; k++) { // cada piso es una estrella caída, no un cono liso
    const t = k / n, yy = h * (0.14 + 0.8 * t), r = (h * 0.21 + 0.35) * (1 - t) ** 0.85 + 0.16, H = h * 0.2 * (1 - t * 0.5), L = 11, p = [0, yy + H, 0], q = [0, 1, 0], i = [], g = R() * 6;
    for (let a = 0; a < L * 2; a++) { const u = g + a / L * P, s = r * (a % 2 ? 0.5 + R() * 0.12 : 0.86 + R() * 0.3), X = Math.cos(u), Z = Math.sin(u); p.push(X * s, yy - (a % 2 ? 0 : H * 0.42), Z * s); q.push(X * 0.75, 0.66, Z * 0.75); i.push(0, 1 + (a + 1) % (L * 2), 1 + a); }
    o.mete('arpillera', p, q, i); if (k < 3) o.mete('arpillera', p, q.map(v => -v), i.slice().reverse());
  }
  o.fuera().color(null);
}
function seco(o, x, z, h, R, n = 3) { // árbol pelado
  o.color('#3b3128'); const rama = (a, b, c, dx, dy, dz, l, r, m) => { const X = a + dx * l, Y = b + dy * l, Z = c + dz * l; o.cano('madera', [[a, b, c], [(a + X) / 2 + (R() - 0.5) * l * 0.22, (b + Y) / 2, (c + Z) / 2 + (R() - 0.5) * l * 0.22], [X, Y, Z]], r, { lados: 5, tramos: 3 }); if (m) for (let k = 0; k < 3; k++) { const u = R() * P * 2; rama(X, Y, Z, dx * 0.5 + Math.cos(u) * 0.62, dy * 0.7 + 0.25, dz * 0.5 + Math.sin(u) * 0.62, l * 0.66, r * 0.58, m - 1); } };
  rama(x, terreno(x, z) - 0.2, z, (R() - 0.5) * 0.12, 1, (R() - 0.5) * 0.12, h * 0.36, 0.05 + h * 0.024, n);
}
// Matas de pasto: hojas de un triángulo, por los dos lados.
export function pasto(o, x, z, R, { alto = 0.5, hojas = 7, ancho = 0.28, y = terreno(x, z), tono = null } = {}) {
  const p = [], q = [], i = [], C = tono || [['#6d6438', '#59572f', '#7a6c42'], ['#4c5230', '#5d5c34', '#3f4a2b']][R() * 2 | 0]; o.color(C[R() * 3 | 0]);
  for (let k = 0; k < hojas; k++) { const a = R() * P * 2, r = R() * ancho, h = alto * (0.5 + R() * 0.7), X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, g = R() * P, w = 0.014 + R() * 0.016, u = Math.cos(g) * w, v = Math.sin(g) * w, f = (0.12 + R() * 0.4) * h, b = p.length / 3; p.push(X - u, y, Z - v, X + u, y, Z + v, X + Math.cos(a) * f, y + h, Z + Math.sin(a) * f); for (let s = 0; s < 3; s++) q.push(Math.cos(a) * 0.35, 0.93, Math.sin(a) * 0.35); i.push(b, b + 1, b + 2, b, b + 2, b + 1); }
  o.mete('paja', p, q, i); o.color(null);
}

// ---- construcciones ----
function casa(o, x, z, giro, w, d, h, { techo = 2.6, mat = 'madera', color = '#5b3127', teja = '#3b3a3c', luz = [], porton = true } = {}) {
  o.en(x, terreno(x, z) - 0.3, z, giro).color(color); o.caja(mat, 0, 0, 0, w, h, d, 0.02);
  // Techo a dos aguas con alero, y los hastiales.
  const a = Math.atan2(techo, d / 2), L = Math.hypot(techo, d / 2) + 0.55; for (const s of [-1, 1]) { o.mete(mat, s < 0 ? [-w / 2, h, d / 2, -w / 2, h + techo, 0, -w / 2, h, -d / 2] : [w / 2, h, -d / 2, w / 2, h + techo, 0, w / 2, h, d / 2], [s, 0, 0, s, 0, 0, s, 0, 0], [0, 1, 2]); }
  o.color(teja); for (const s of [-1, 1]) { o.en(0, h + techo / 2 + 0.02, s * (d / 4 + 0.12), 0, s * a); o.caja('chapa', 0, 0, 0, w + 0.8, 0.09, L, 0.01); o.fuera(); } o.caja('chapa', 0, h + techo + 0.02, 0, w + 0.8, 0.1, 0.4, 0.02);
  if (porton) { o.color('#2c1b16'); o.caja('madera', 0, 0, d / 2 + 0.03, w * 0.34, h * 0.72, 0.06, 0.01); o.color('#8c8071'); for (const s of [-1, 1]) { o.en(s * w * 0.085, h * 0.36, d / 2 + 0.08, 0, 0, s * 0.62); o.caja('madera', 0, -h * 0.4, 0, 0.14, h * 0.8, 0.03, 0.005); o.fuera(); } }
  for (const [u, y, c] of luz) { o.color('#8c8071'); o.caja('madera', u, y - 0.08, d / 2 + 0.03, 1.16, 1.36, 0.06, 0.01); o.color(c || '#ffb45c'); o.caja('brillo', u, y, d / 2 + 0.05, 0.98, 1.18, 0.05, 0.002); o.color('#2c241d'); o.caja('madera', u, y, d / 2 + 0.09, 0.06, 1.18, 0.02, 0.002); o.caja('madera', u, y + 0.56, d / 2 + 0.09, 0.98, 0.06, 0.02, 0.002); }
  o.fuera().color(null);
}
function estanque(o, x, z, h) { // torre de agua con su baliza roja
  o.en(x, terreno(x, z), z).color('#4f463c'); for (let k = 0; k < 4; k++) { const a = k * P / 2 + P / 4, c = Math.cos(a), s = Math.sin(a); o.cano('oxido', [[c * 3.1, 0, s * 3.1], [c * 2, h, s * 2]], 0.13, { recto: true, lados: 6 }); }
  for (let n = 0; n < 4; n++) { const y = h * (n + 0.5) / 4.4, r = 3.1 - 1.1 * y / h, r2 = 3.1 - 1.1 * (y + h / 4.6) / h; for (let k = 0; k < 4; k++) { const a = k * P / 2 + P / 4, b = a + P / 2; o.cano('oxido', [[Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(b) * r, y, Math.sin(b) * r]], 0.05, { recto: true, lados: 4 }); o.cano('oxido', [[Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(b) * r2, y + h / 4.6, Math.sin(b) * r2]], 0.03, { recto: true, lados: 4 }); } }
  o.color('#8b8377'); o.torno('chapa', 0, h, 0, [[0, -1.1], [1.6, -0.7], [2.8, 0], [2.85, 3.6], [2.95, 3.65], [1.5, 4.7], [0.3, 5.2], [0, 5.25]], 26); o.color('#5d4632'); for (const y of [0.1, 1.8, 3.5]) o.aro('oxido', 0, h + y, 0, 2.88, 0.05, { lados: 28 });
  o.color('#6a5a48'); o.aro('oxido', 0, h - 0.05, 0, 3.5, 0.05, { lados: 26 }); o.aro('oxido', 0, h + 0.95, 0, 3.5, 0.035, { lados: 26 }); for (let k = 0; k < 14; k++) { const a = k / 14 * P * 2; o.cano('oxido', [[Math.cos(a) * 3.5, h - 0.05, Math.sin(a) * 3.5], [Math.cos(a) * 3.5, h + 0.95, Math.sin(a) * 3.5]], 0.025, { recto: true, lados: 4 }); }
  o.cano('oxido', [[0, 0, 0], [0, h - 1, 0]], 0.3, { recto: true, lados: 10 }); o.color('#ff3a24'); o.esfera('brillo', 0, h + 5.45, 0, 0.24, { lados: 10 }); o.fuera().color(null);
}
function torres(o, L) { // línea de alta tensión con los cables en comba
  const tope = []; for (const [x, z, g] of L) {
    const h = 19; o.en(x, terreno(x, z), z, g).color('#4b4c4a'); for (const s of [-1, 1]) for (const t of [-1, 1]) o.cano('metal', [[s * 1.9, 0, t * 1.9], [s * 0.55, h * 0.66, t * 0.55], [s * 0.3, h, t * 0.3]], 0.075, { recto: true, lados: 4, tramos: 2 });
    for (let k = 0; k < 7; k++) { const y = k * h / 7.4, r = 1.9 - 1.35 * Math.min(1, y / (h * 0.66)), y2 = y + h / 7.4, r2 = 1.9 - 1.35 * Math.min(1, y2 / (h * 0.66)); for (const [a, b, c, d] of [[-1, 1, 1, 1], [1, -1, -1, -1], [1, 1, 1, -1], [-1, -1, -1, 1]]) o.cano('metal', [[a * r, y, b * r], [c * r2, y2, d * r2]], 0.03, { recto: true, lados: 3, tramos: 1 }); }
    for (const [y, w] of [[h * 0.72, 3.6], [h * 0.88, 2.7]]) { for (const s of [-1, 1]) { o.cano('metal', [[0, y + 0.5, 0], [s * w, y, 0], [0, y - 0.1, 0]], 0.05, { recto: true, lados: 4 }); o.color('#8a8f8c'); o.cil('vidrio', s * w, y - 0.75, 0, 0.09, 0.7, { lados: 6 }); o.color('#4b4c4a'); } }
    o.fuera(); tope.push([[-3.6, h * 0.72], [3.6, h * 0.72], [-2.7, h * 0.88], [2.7, h * 0.88]].map(([u, y]) => [x + Math.cos(g) * u, terreno(x, z) + y - 0.75, z - Math.sin(g) * u]));
  }
  o.color('#101114'); for (let k = 1; k < tope.length; k++) for (let c = 0; c < 4; c++) { const a = tope[k - 1][c], b = tope[k][c], p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 3.2 * Math.sin(P * t), a[2] + (b[2] - a[2]) * t]); } o.cano('goma', p, 0.028, { lados: 3, tramos: 14 }); }
  o.color(null);
}
function molino(o, x, z, h) {
  o.en(x, terreno(x, z), z, 0.7).color('#5a5147'); for (let k = 0; k < 4; k++) { const a = k * P / 2 + P / 4; o.cano('oxido', [[Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5], [0, h, 0]], 0.07, { recto: true, lados: 5 }); }
  for (let n = 1; n < 6; n++) { const r = 1.5 * (1 - n / 6.6), y = h * n / 6.6; for (let k = 0; k < 4; k++) { const a = k * P / 2 + P / 4, b = a + P / 2; o.cano('oxido', [[Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(b) * r, y, Math.sin(b) * r]], 0.03, { recto: true, lados: 4 }); } }
  o.color('#8d877b'); o.cil('metal', 0, h, 0.35, 0.16, 0.7, { eje: 'z', lados: 10 }); for (let k = 0; k < 14; k++) { if (k === 4 || k === 9) continue; o.en(0, h, 0.7, 0, 0, k / 14 * P * 2); o.en(0, 1.15, 0, 0.5); o.caja('chapa', 0, -0.62, 0, 0.36, 1.3, 0.02, 0.004); o.fuera(2); } o.aro('metal', 0, h, 0.7, 1.15, 0.025, { eje: 'z', lados: 26 }); o.caja('chapa', 0, h - 0.45, -1.7, 0.03, 0.9, 1.3, 0.004); o.cano('metal', [[0, h, 0], [0, h, -1.8]], 0.04, { recto: true });
  o.fuera().color(null);
}
export function auto(o, { color = '#5c2d25', luces = false, sinRueda = false } = {}) {
  // Un sedán de los cincuenta, abandonado. Mira a +z; ocupa 1,8 x 1,45 x 4,3.
  for (const [x, z] of [[-1, 1.35], [1, 1.35], [-1, -1.3], [1, -1.3]]) if (!(sinRueda && x > 0 && z > 0)) rueda(o, x * 0.74, 0.33, z, 0.33, 0.2);
  const perfil = (mat, c, L, w, b = 0) => { // manto lateral + lomo de una silueta [z, y]
    o.color(c); const n = L.length, y0 = L.map(q => q[1]).reduce((a, q) => Math.min(a, q), 9); for (const s of [-1, 1]) { const p = [0, 0, 0], q = [s, 0.05, 0], i = []; p[0] = s * w; p[1] = (y0 + L[n >> 1][1]) / 2; p[2] = (L[0][0] + L[n - 1][0]) / 2; for (const [z, y] of L) { p.push(s * (w - (y > y0 + 0.3 ? b : 0)), y, z); q.push(s, 0.1, 0); } for (let k = 1; k <= n; k++) { const m = k % n + 1; i.push(...(s > 0 ? [0, k, m] : [0, m, k])); } o.mete(mat, p, q, i); }
    for (let k = 0; k < n; k++) { const A = L[k], B = L[(k + 1) % n], wa = w - (A[1] > y0 + 0.3 ? b : 0), wb = w - (B[1] > y0 + 0.3 ? b : 0), nz = -(B[1] - A[1]), ny = B[0] - A[0], l = Math.hypot(nz, ny) || 1, N = [0, ny / l, nz / l]; o.mete(mat, [-wa, A[1], A[0], wa, A[1], A[0], wb, B[1], B[0], -wb, B[1], B[0]], [...N, ...N, ...N, ...N], [0, 2, 1, 0, 3, 2]); } };
  perfil('oxido', color, [[-2.1, 0.36], [-2.12, 0.62], [-1.95, 0.84], [-0.9, 0.9], [0.75, 0.92], [1.75, 0.84], [2.08, 0.66], [2.1, 0.36]], 0.86, 0.05);
  perfil('oxido', color, [[-1.12, 0.9], [-0.72, 1.36], [-0.45, 1.43], [0.2, 1.42], [0.42, 1.34], [0.86, 0.92]], 0.74, 0.09);
  o.color('#0d1114'); for (const s of [-1, 1]) for (const [a, b] of [[-0.74, -0.2], [-0.12, 0.48]]) o.caja('goma', s * 0.705, 0.96, (a + b) / 2, 0.05, 0.33, b - a - 0.05, 0.02); o.en(0, 1.13, 0.66, 0, -0.83); o.caja('goma', 0, -0.2, 0.0, 1.22, 0.42, 0.03, 0.01); o.fuera(); o.en(0, 1.13, -0.95, 0, 0.72); o.caja('goma', 0, -0.2, 0, 1.22, 0.42, 0.03, 0.01); o.fuera();
  o.color('#8f8d86'); for (const s of [-1, 1]) { o.caja('metal', 0, 0.4, s * 2.13, 1.76, 0.13, 0.1, 0.03); } for (let k = 0; k < 5; k++) o.caja('metal', 0, 0.55 + k * 0.045, 2.1, 0.9, 0.018, 0.03, 0.004); for (const x of [-0.64, 0.64]) { o.color('#8f8d86'); o.aro('metal', x, 0.66, 2.08, 0.13, 0.025, { eje: 'z', lados: 16 }); o.color(luces ? '#ffe2a8' : '#6a6a62'); o.cil(luces ? 'brillo' : 'cascara', x, 0.66, 2.08, 0.115, 0.03, { eje: 'z', lados: 14 }); o.color(luces ? '#ff3a24' : '#5a1a14'); o.cil(luces ? 'brillo' : 'pintura', x, 0.64, -2.11, 0.06, 0.03, { eje: 'z', lados: 10 }); }
  o.color(null);
}
function espantapajaros(o, x, z, g) {
  o.en(x, terreno(x, z), z, g, 0, 0.07).color('#4d3b29'); o.cano('madera', [[0, 0, 0], [0, 2, 0]], 0.045, { recto: true }); o.cano('madera', [[-0.85, 1.5, 0], [0.85, 1.42, 0]], 0.035, { recto: true });
  o.color('#4b4030'); o.torno('arpillera', 0, 0.75, 0, [[0.34, 0], [0.26, 0.5], [0.22, 0.86], [0.05, 0.92]], 10); for (const s of [-1, 1]) { o.en(s * 0.5, 1.46, 0, 0, 0, s * 1.5); o.torno('arpillera', 0, -0.36, 0, [[0.13, 0], [0.09, 0.7]], 8); o.fuera(); } huevo(o, 0, 1.95, 0, 0.2, '#a08c64'); o.color('#33291c'); o.cil('paja', 0, 2.05, 0, 0.36, 0.03, { lados: 14 }); o.cil('paja', 0, 2.07, 0, 0.19, 0.2, { r2: 0.14, lados: 14 }); o.fuera().color(null);
}

// Las rejas del patio y del silo: barrotes con punta, y malla con sus postes.
export function rejas(o) {
  for (const r of REJAS) {
    o.zona = r.zona || (r.z > 0 ? 'patio' : 'silo'); o.en(r.x, 0, r.z, G(r.giro)); const w = r.ancho / 2;
    if (r.tipo === 'entrada') {
      for (const s of [-1, 1]) { o.color(null); o.caja('ladrillo', s * (w + 0.12), 0, 0, 0.62, 3.75, 0.62, 0.02); o.color('#8d877c'); o.caja('hormigon', s * (w + 0.12), 3.75, 0, 0.8, 0.16, 0.8, 0.03); huevo(o, s * (w + 0.12), 4.2, 0, 0.3, '#a49a84'); }
      for (const s of [-1, 1]) { // dos hojas, algo vencidas
        o.en(s * w * 0.5, 0, 0, s * 0.035).color('#26241f'); const L = w - 0.16; for (const y of [0.18, 1.35, 2.75]) o.caja('metal', 0, y, 0, L, 0.07, 0.05, 0.008);
        for (let k = 0; k <= 17; k++) { const x = -L / 2 + k * L / 17, y = 3 + 0.36 * Math.cos((x * s + L / 2) / L * P * 0.5); o.cano('metal', [[x, 0.1, 0], [x, y, 0]], 0.016, { recto: true, lados: 5 }); o.cil('metal', x, y, 0, 0.032, 0.13, { r2: 0.002, lados: 5 }); }
        for (let k = 0; k < 6; k++) o.aro('metal', -L / 2 + (k + 0.5) * L / 6, 1.55, 0, 0.12, 0.012, { eje: 'z', lados: 14 }); o.fuera();
      }
      o.color('#6d6a62'); for (let k = 0; k < 9; k++) { o.en(Math.sin(k * 2.1) * 0.05, 1.16 + Math.abs(k - 4) * 0.045, 0.06 * (k % 2 ? 1 : -1), k * 0.7); o.aro('metal', 0, 0, 0, 0.05, 0.013, { eje: 'z', lados: 10 }); o.fuera(); } o.color('#a8842c'); o.caja('metal', 0, 0.98, 0.07, 0.13, 0.15, 0.05, 0.015);
    } else {
      o.color('#6a6f70'); for (let x = -w; x <= w + 0.01; x += r.ancho / Math.ceil(r.ancho / 2)) o.cano('metal', [[x, 0, 0], [x, 3.4, 0]], 0.04, { recto: true, lados: 8 }); for (const y of [0.08, 3.32]) o.cano('metal', [[-w, y, 0], [w, y, 0]], 0.025, { recto: true, lados: 6 });
      const p = [], q = [], i = [], hilo = (x0, y0, x1, y1) => { const b = p.length / 3, l = Math.hypot(x1 - x0, y1 - y0), a = -(y1 - y0) / l * 0.006, c = (x1 - x0) / l * 0.006; p.push(x0 - a, y0 - c, 0, x0 + a, y0 + c, 0, x1 + a, y1 + c, 0, x1 - a, y1 - c, 0); for (let k = 0; k < 4; k++) q.push(0, 0.2, 0.98); i.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 2, b + 1, b, b + 3, b + 2); };
      for (let k = -3.24; k < r.ancho; k += 0.17) for (const s of [1, -1]) { let a = k, b = k + 3.24, ya = 0, yb = 3.24; if (a < 0) { ya = -a; a = 0; } if (b > r.ancho) { yb -= b - r.ancho; b = r.ancho; } if (yb - ya < 0.05) continue; hilo(s * (a - w), 0.08 + ya, s * (b - w), 0.08 + yb); } o.color('#7c8284'); o.mete('metal', p, q, i);
      const n = Math.round(r.ancho / 0.18), e = []; for (let k = 0; k <= n; k++) e.push([-w + k / n * r.ancho, 3.6 + Math.sin(k * 1.15) * 0.16, Math.cos(k * 1.15) * 0.16]); o.color('#4d443c'); o.cano('metal', e, 0.006, { lados: 3, tramos: n * 3 });
    }
    o.fuera().color(null);
  }
}

// Los techos de la planta, que asoman desde los dos patios.
function techos(o) {
  o.zona = 'fuera';
  // El galpón lleva un techo a dos aguas con linterna de ventilación.
  const agua = (x0, x1, z0, z1, y, h) => { const m = (x0 + x1) / 2, l = Math.hypot(x1 - x0, 2 * h), nx = 2 * h / l, ny = (x1 - x0) / l; o.color('#6b625a'); o.mete('chapa', [x0 - 0.3, y, z1, m, y + h, z1, m, y + h, z0, x0 - 0.3, y, z0], [-nx, ny, 0, -nx, ny, 0, -nx, ny, 0, -nx, ny, 0], [0, 1, 2, 0, 2, 3]); o.mete('chapa', [m, y + h, z1, x1 + 0.3, y, z1, x1 + 0.3, y, z0, m, y + h, z0], [nx, ny, 0, nx, ny, 0, nx, ny, 0, nx, ny, 0], [0, 1, 2, 0, 2, 3]); o.color('#5a4028'); for (const [z, s] of [[z1, 1], [z0, -1]]) o.mete('madera', [x0, y, z, x1, y, z, m, y + h, z], [0, 0, s, 0, 0, s, 0, 0, s], s > 0 ? [0, 1, 2] : [0, 2, 1]); };
  agua(-34.2, -15.8, 3.8, 30.2, 5.38, 3); o.color('#5a4f45'); o.caja('chapa', -25, 8.1, 17, 1.8, 0.7, 14, 0.03); agua(-26.3, -23.7, 9.8, 24.2, 8.8, 0.5);
  for (const z of [8, 27]) { o.color('#7a756b'); o.cil('metal', -20.5, 6.6, z, 0.28, 1, { lados: 14 }); o.esfera('metal', -20.5, 7.75, z, 0.42, { ry: 0.34, lados: 14 }); }
  // Remate de la recepción y las letras de la avícola, con su andamio.
  o.color('#8d877c'); o.caja('hormigon', 0, 5, 12, 32.4, 0.22, 0.62, 0.04); for (const x of [-15.8, -8, 8, 15.8]) o.caja('ladrillo', x, 5.2, 12, 0.7, 0.55, 0.6, 0.03);
  o.color('#4b443c'); for (const x of [-7.4, -4.2, -1]) { o.cano('oxido', [[x, 3.9, 9.6], [x, 7.9, 9.6]], 0.05, { recto: true, lados: 5 }); o.cano('oxido', [[x, 7.4, 9.6], [x, 3.9, 7.6]], 0.04, { recto: true, lados: 5 }); } for (const y of [5.6, 7.7]) o.cano('oxido', [[-7.8, y, 9.6], [-0.6, y, 9.6]], 0.04, { recto: true, lados: 5 });
  huevo(o, -4.2, 7.0, 9.75, 1.25, '#c9bfa6'); o.color('#7c1e12'); o.aro('pintura', -4.2, 7.05, 9.9, 1.55, 0.09, { eje: 'z', lados: 36 }); o.color('#ffb347'); for (let k = 0; k < 18; k++) { const a = k / 18 * P * 2; if (k % 5 !== 3) o.esfera(k % 4 ? 'brilloE' : 'brilloT', -4.2 + Math.cos(a) * 1.55, 7.05 + Math.sin(a) * 1.55, 10.02, 0.07, { lados: 7 }); }
  // Sala de incubación: estanque, ductos y respiraderos sobre la losa.
  o.color('#8a6f50'); o.en(-10.5, 8.35, -6); for (let k = 0; k < 4; k++) { const a = k * P / 2 + P / 4; o.caja('madera', Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3, 0.16, 2, 0.16, 0.01); } o.cil('madera', 0, 2, 0, 1.7, 2.6, { lados: 22 }); o.color('#4d443c'); for (const y of [2.3, 3.3, 4.3]) o.aro('oxido', 0, y, 0, 1.72, 0.035, { lados: 24 }); o.color('#5c5a55'); o.cil('chapa', 0, 4.6, 0, 1.9, 0.95, { r2: 0.05, lados: 22 }); o.fuera();
  o.color('#8a8579'); for (const [x, z] of [[10, -4], [12.4, -9], [9.4, -15]]) { o.caja('chapa', x, 8.3, z, 1.5, 0.9, 1.3, 0.04); o.color('#3a3835'); for (let k = 0; k < 5; k++) o.caja('metal', x, 8.42 + k * 0.14, z + 0.66, 1.2, 0.05, 0.03, 0.004); o.color('#8a8579'); } o.cano('metal', [[10, 9, -4], [6.6, 9, -4], [6.6, 9, -16], [12, 9, -16]], 0.24, { recto: true, lados: 10 });
  // Chimenea de la caldera y antena.
  o.color('#6f3a2b'); o.torno('ladrillo', 24, 5.8, -15.2, [[1.05, 0], [0.78, 8.2], [0.92, 8.3], [0.92, 8.8], [0.7, 8.8]], 20); o.color('#4d443c'); for (const y of [2, 4.4, 6.8]) o.aro('oxido', 24, 5.8 + y, -15.2, 1.0 - y * 0.032, 0.04, { lados: 22 });
  o.color('#5b5c5a'); for (const [a, b] of [[-0.25, -0.15], [0.25, -0.15], [0, 0.28]]) o.cano('metal', [[13.6 + a, 8.3, -1.6 + b], [13.6, 15.5, -1.6]], 0.03, { recto: true, lados: 4 }); for (let k = 1; k < 7; k++) o.aro('metal', 13.6, 8.3 + k, -1.6, 0.26 * (1 - k / 8), 0.016, { lados: 6 }); o.color('#ff3a24'); o.esfera('brilloT', 13.6, 15.6, -1.6, 0.11, { lados: 8 });
  // Laboratorio y cámara fría.
  o.color('#9a968a'); for (const x of [-11, 2]) { o.caja('chapa', x, 4.32, -31, 2.4, 1.1, 1.6, 0.05); o.color('#2b2d2c'); o.cil('metal', x - 0.55, 5.42, -31, 0.46, 0.05, { lados: 18 }); o.cil('metal', x + 0.55, 5.42, -31, 0.46, 0.05, { lados: 18 }); o.color('#9a968a'); } for (const z of [-15, -8, -1]) o.caja('chapa', -27, 4.35, z, 2.8, 0.8, 1.6, 0.05);
  o.color(null);
}

export function afuera(o, detalle = 1) {
  const R = dado(1234); suelo(o); rejas(o); techos(o); o.zona = 'fuera';
  // Bosque: ralo cerca de los muros y tupido más atrás.
  const N = Math.round(210 * detalle); for (let k = 0, n = 0; n < N && k < 3000; k++) { const a = R() * P * 2, r = 43 + R() ** 0.7 * 66, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!libre(x, z, 4) || (Math.abs(x + 13.5) < 8 && z > 0 && z < 47) || Math.hypot(x + 60, z + 26) < 15 || Math.hypot(x - 56, z + 4) < 13 || Math.hypot(x - 50, z - 48) < 15 || Math.hypot(x + 46, z - 52) < 13) continue; n++; if (R() < 0.8) pino(o, x, z, 6 + R() * 8, R); else if (detalle === 1 || n % 3 === 0) seco(o, x, z, 6 + R() * 4, R, 2); }
  for (const [x, z, h] of [[-21, 37.5, 7], [22, 26, 6.6], [27, 12, 7], [16.5, 41.5, 8], [-41, 18, 7], [-42, -9, 7.4], [43, -32, 7], [41, -8, 6.4], [-22, -43, 7.6], [12.5, -45, 8], [31, -47, 7], [-28, 45, 7]]) seco(o, x, z, h, R);
  // Pinos pegados a los patios, para que asomen por sobre el muro.
  for (const [x, z, h] of [[20.4, 31.5, 11], [23.6, 17, 12], [31, 22.5, 13], [28, 29, 10.5], [-20.5, 46.5, 12], [-5.8, 47, 10], [8.8, 48, 12.5], [21, 43, 11], [38.5, -36.5, 12], [41.5, -20, 11.5], [44, -28, 13], [16, -46, 11], [23.5, -48, 13], [31.5, -52, 12], [38, -45, 13], [40, 6, 11], [-39.5, 31, 12], [-44, 5, 13], [-40, -21, 12]]) pino(o, x, z, h, R);
  // Vecinos: granero, casa con luz, silos gemelos, torre de agua, molino.
  casa(o, -60, -26, 1.2, 15, 11, 5.2, { techo: 4.4, luz: [[-5, 2.4]] }); casa(o, 50, 48, -2.35, 11, 8, 3.4, { techo: 2.8, color: '#8d8674', porton: false, luz: [[-3, 1.2], [1.2, 1.2, '#ff9d42'], [3.8, 1.2]] }); casa(o, -46, 52, 2.5, 13, 9, 4.6, { techo: 3.6, color: '#4a3a2c', luz: [[4.6, 2]] });
  for (const [x, z, h] of [[-50, -44, 13], [-44.6, -46.5, 11]]) { o.en(x, terreno(x, z), z).color('#8a867c'); o.cil('chapa', 0, 0, 0, 2.5, h, { lados: 26 }); o.color('#6a5038'); for (let y = 1.6; y < h; y += 2) o.aro('oxido', 0, y, 0, 2.52, 0.05, { lados: 26 }); o.color('#77736a'); o.torno('chapa', 0, h, 0, [[2.75, 0], [0.4, 1.7], [0, 1.8]], 26); o.fuera(); }
  estanque(o, 52, -4, 15); estanque(o, -30, 62, 13); molino(o, -52, 26, 12); torres(o, [[-96, 78, 0.1], [-40, 74, 0.05], [22, 76, -0.05], [84, 66, -0.25]]); torres(o, [[66, -86, 1.2], [60, -50, 1.45], [70, 22, 1.65]]);
  // El camino: un choque con las luces prendidas, postes y el letrero de la granja.
  const en = (x, z, g, f, rx = 0, rz = 0) => { o.en(x, terreno(x, z), z, g, rx, rz); f(); o.fuera(); };
  en(1.9, 42.6, -2.75, () => auto(o, { luces: true })); en(-2.6, 54, 0.5, () => auto(o, { color: '#3d4b50' })); en(5.4, 63, 1.9, () => auto(o, { color: '#6d6a58', sinRueda: true }), 0, 0.08); en(-7.5, 40.5, 0.3, () => DIBUJA.tarima(o, R)); en(6.1, 37.4, 0.2, () => DIBUJA.barril(o, R)); en(-5.2, 38.2, 1.1, () => DIBUJA.cajon(o, R));
  o.color('#4a3c2f'); const poste = []; for (let k = 0; k < 8; k++) { const z = 38 + k * 11, x = CAMINO(z) - 6.2, y = terreno(x, z); o.en(x, y - 0.2, z, 0, 0, (R() - 0.5) * 0.09); o.cano('madera', [[0, 0, 0], [0, 7.4, 0]], 0.11, { recto: true, lados: 7 }); o.caja('madera', 0, 6.7, 0, 1.9, 0.12, 0.12, 0.01); o.fuera(); poste.push([x, y + 6.65, z]); }
  o.color('#101114'); for (let k = 1; k < poste.length; k++) for (const s of [-0.8, 0.8]) { const [a, b, c] = poste[k - 1], [d, e, f] = poste[k], p = []; for (let i = 0; i <= 8; i++) { const t = i / 8; p.push([a + (d - a) * t + s, b + (e - b) * t + 0.15 - Math.sin(P * t) * 0.8, c + (f - c) * t]); } o.cano('goma', p, 0.018, { lados: 3, tramos: 10 }); }
  o.color('#4a3c2f'); for (const x of [-16.6, -10.4]) o.cano('madera', [[x, -0.2, 45], [x, 9.4, 45]], 0.17, { recto: true, lados: 7 }); for (let k = 0; k < 6; k++) { o.color(k % 2 ? '#6d5a44' : '#5f4e3b'); o.caja('madera', -13.5, 5.6 + k * 0.62, 44.86, 7.4, 0.58, 0.07, 0.01); }
  // Campo: hileras secas, fardos, cerco y dos espantapájaros mirando hacia acá.
  const H = Math.round(560 * detalle); for (let k = 0; k < H; k++) { const f = k % 2, x = f ? -46 - (k % 9) * 1.7 : 42 + (k % 8) * 1.7, z = (R() - 0.5) * 34 + (f ? 2 : 28); if (libre(x, z)) pasto(o, x, z, R, { alto: 1.5, hojas: 5, ancho: 0.16, tono: ['#7d6a3a', '#6b5a33', '#8a7542'] }); }
  for (const [x, z] of [[-43, 30], [-48, 34], [45, 18], [-12, -52], [3, -50], [40, 42]]) { o.en(x, terreno(x, z) + 0.75, z, R() * 3).color('#a08648'); o.cil('paja', 0, 0, 0, 0.8, 1.3, { eje: 'x', lados: 18 }); o.fuera(); } espantapajaros(o, -43, 12, 1.5); espantapajaros(o, 41, 31, -1.9); espantapajaros(o, 11, -47, 0.2);
  o.color('#5a4a38'); let ant = null; for (let k = 0; k <= 60; k++) { const t = k / 60 * P * 2, x = Math.cos(t) * 41 * (1 + 0.1 * Math.sin(2 * t) ** 2), z = Math.sin(t) * 42 + 1; if (Math.abs(x - CAMINO(z)) < 5 && z > 30) { ant = null; continue; } const y = terreno(x, z); o.en(x, y - 0.1, z, R(), (R() - 0.5) * 0.16, (R() - 0.5) * 0.16); o.caja('madera', 0, 0, 0, 0.13, 1.35, 0.13); o.fuera(); if (ant && R() < 0.8) for (const h of [0.55, 1.05]) o.cano('metal', [[ant[0], ant[1] + h, ant[2]], [x, y + h, z]], 0.008, { recto: true, lados: 3, tramos: 1 }); ant = [x, y, z]; }
  // Pasto alto al pie de los muros, por fuera y a los lados del camino.
  const M = Math.round(900 * detalle); for (let k = 0; k < M; k++) { const lado = k % 5; let x, z; if (lado === 4) { z = 36 + R() * 34; x = CAMINO(z) + (R() < 0.5 ? -1 : 1) * (3.3 + R() ** 2 * 5); if (Math.abs(x) > 6 && z < 43 && Math.abs(Math.abs(x) - 9) < 2.4) continue; } else { const u = -1 + R() * 2, d = 0.4 + R() ** 2 * 9; x = lado < 2 ? u * 44 : (lado === 2 ? -34.6 - d : 34.6 + d); z = lado < 2 ? (lado ? 34.6 + d : -38.6 - d) : u * 40; if (lado === 1 && x > 16.3 && x < 34) z -= R() * 28; if (!libre(x, z, 1.4) && !(x > 17 && x < 34 && z > 5 && z < 34)) continue; } pasto(o, x, z, R, { alto: 0.35 + R() * 0.55 }); }
  // Cajones junto a las ventanas del galpón y de máquinas.
  for (const [x, z, g] of [[-36.4, 14.4, 1], [-36.6, 26.4, 1], [37, -16.8, 1], [36.6, 2, 1], [29, 5.8, 0]]) { o.en(x, 0, z, G(g) + 0.2); DIBUJA.cajon(o, R); o.fuera(); }
  o.color(null); void SILO;
}
