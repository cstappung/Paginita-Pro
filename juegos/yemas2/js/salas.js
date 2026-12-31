// El Nidal, sala por sala: muros, pisos, techos, marcos, lámparas, cañerías y
// todo lo que es único (la gran incubadora, el silo, los relojes). Dibuja con
// una Obra; las cajas de choque ya vienen de mapa.js y acá no se inventan.

import { ZONAS, PUERTAS, VENTANAS, LAMPARAS, COSAS, GRANINCUBADORA, SILO, VELETA, RELOJES, DIALES, FRASCOS, TRAMPAS, NIDOS, CALENTADORES, MESA, PRENSA, zonaDe } from './mapa.js';
import { afuera } from './afuera.js';
import { detalles } from './detalles.js';
import { DIBUJA as GRANDES } from './nidal/cosas.js';
import { DIBUJA as DE_SIEMPRE, dado, mesa, prensa, calentador, palanca, nido, huevo, rueda, pernos } from './cosas.js';

const DIBUJA = { ...DE_SIEMPRE, ...GRANDES };
const P = Math.PI, G = g => (g * P) / 2;

function cuad(o, mat, a, b, c, d, n) { // cuatro esquinas en orden antihorario vistas desde n
  o.mete(mat, [...a, ...b, ...c, ...d], [...n, ...n, ...n, ...n], [0, 1, 2, 0, 2, 3]);
}

// Qué material y qué color lleva cada muro y cada techo según la sala a la que mira.
const PIEL = { ladrillo: ['n_ladrillo', '#a8664c'], chapa: ['n_tabla', '#e6dfca'], yeso: ['n_papel', '#2f5a4c'], azulejo: ['n_azulejo', '#a9c9b4'], panel: ['n_panel', '#b9ccd4'], hormigon: ['n_encofrado', '#ddd9cf'] };
const piel = (o, mat, zona) => { const [m, c] = zona === 'laboratorio' && mat === 'azulejo' ? ['n_blanco', '#dfe6de'] : PIEL[mat] || [mat, null]; o.color(c); return m; };

function muros(o, cajas) {
  for (const c of cajas) {
    if (c.invisible) continue;
    const { x0, y0, z0, x1, y1, z1 } = c, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    if (c.eje) {
      const X = c.eje === 'x';
      const lado = (dx, dz) => o.zona = zonaDe(mx + dx, mz + dz) || 'fuera';
      if (X) {
        lado(0, -0.6); cuad(o, piel(o, c.mat, o.zona), [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
        lado(0, 0.6); cuad(o, piel(o, c.matP, o.zona), [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
      } else {
        lado(-0.6, 0); cuad(o, piel(o, c.mat, o.zona), [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
        lado(0.6, 0); cuad(o, piel(o, c.matP, o.zona), [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]);
      }
      o.color('#8d877c');
      if (X) { cuad(o, 'hormigon', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]); cuad(o, 'hormigon', [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]); }
      else { cuad(o, 'hormigon', [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]); cuad(o, 'hormigon', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]); }
      cuad(o, 'hormigon', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
      if (y0 > 0.5) cuad(o, 'hormigon', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
      remata(o, c);
    } else if (c.techo) {
      o.zona = zonaDe(mx, mz) || ''; const [tm, tc] = { recepcion: ['n_yeso', '#d8ccaa'], laboratorio: ['n_yeso', '#b9c0b4'], galpon: ['chapa', '#a39684'], frio: ['n_panel', '#a9bcc6'] }[o.zona] || ['n_encofrado', '#b5ae9f']; o.color(tc);
      cuad(o, tm, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
      o.zona = 'fuera'; o.color('#5b5750'); cuad(o, 'chapa', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
      cuad(o, 'chapa', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]); cuad(o, 'chapa', [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
      cuad(o, 'chapa', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]); cuad(o, 'chapa', [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]);
    } else {
      o.zona = zonaDe(mx, mz) || ''; o.color(c.escalera ? '#a8a298' : null);
      o.caja(c.mat, mx, y0, mz, x1 - x0, y1 - y0, z1 - z0, 0.01);
      if (c.escalera) { o.color('#c79a2b'); o.caja('pintura', mx, y1 - 0.045, z1 - 0.02, x1 - x0 - 0.02, 0.05, 0.05, 0.006); }
    }
    o.color(null);
  }
}
// Zócalos, guardapolvos y cornisas: rompen la pared lisa.
function remata(o, c) {
  const X = c.eje === 'x', { x0, y0, z0, x1, y1, z1 } = c, L = X ? x1 - x0 : z1 - z0, m = X ? (x0 + x1) / 2 : (z0 + z1) / 2;
  for (const s of [-1, 1]) {
    const mat = s < 0 ? c.mat : c.matP, f = X ? (s < 0 ? z0 : z1) : (s < 0 ? x0 : x1);
    o.zona = zonaDe(X ? m : f + s * 0.4, X ? f + s * 0.4 : m) || 'fuera';
    const barra = (mm, y, h, g, col) => { if (y < y0 - 0.001 || y + h > y1 + 0.001) return; o.color(col); X ? o.caja(mm, m, y, f + s * g / 2, L, h, g, 0.006) : o.caja(mm, f + s * g / 2, y, m, g, h, L, 0.006); };
    if (mat === 'yeso') { barra('madera', 0, 0.16, 0.05, '#4a3626'); barra('madera', 1.12, 0.07, 0.05, '#4a3626'); barra('madera', 3.42, 0.12, 0.07, '#4a3626'); }
    else if (mat === 'azulejo') { barra('goma', 0, 0.12, 0.03, '#3a4541'); barra('pintura', 1.62, 0.06, 0.03, '#3f6b57'); }
    else if (mat === 'panel') { barra('metal', 0, 0.22, 0.035, '#8c9698'); barra('metal', 1.05, 0.16, 0.05, '#8c9698'); }
    else if (mat === 'chapa') { barra('madera', 0, 0.2, 0.09, '#5a4028'); barra('madera', 1.4, 0.14, 0.09, '#5a4028'); barra('madera', 2.9, 0.14, 0.09, '#5a4028'); }
    else if (mat === 'ladrillo' && y1 < 3.5 && y0 === 0) barra('hormigon', 0, 0.3, 0.06, '#8d877c');
    else if (mat === 'hormigon') { barra('pintura', 0, 0.9, 0.012, '#4f5a4e'); barra('pintura', 0.9, 0.06, 0.014, '#b08a2a'); }
  }
  if (y1 === 3.4) { // remate de los muros de afuera, con alambre de púa
    o.zona = 'fuera'; o.color('#8d877c'); const x = (x0 + x1) / 2, z = (z0 + z1) / 2;
    o.caja('hormigon', x, y1, z, x1 - x0 + 0.16, 0.12, z1 - z0 + 0.16, 0.02); o.color('#4d443c');
    for (let u = 0; u <= L; u += 3) { const a = X ? x0 + u : x, b = X ? z : z0 + u; o.cano('oxido', [[a, y1 + 0.1, b], [a, y1 + 0.62, b]], 0.02, { recto: true, lados: 5 }); }
    const n = Math.max(2, Math.round(L / 0.18)), p = [];
    for (let k = 0; k <= n; k++) { const u = (k / n) * L, r = 0.16, a = k * 1.15; const lx = X ? x0 + u : x + Math.cos(a) * r, lz = X ? z + Math.cos(a) * r : z0 + u; p.push([lx, y1 + 0.4 + Math.sin(a) * r, lz]); }
    if (L > 1) o.cano('metal', p, 0.006, { lados: 3, tramos: n * 3 });
  }
}

function pisos(o, lista) {
  const T = { asfalto: ['n_adoquin', '#a89c90'], paja: ['paja', '#e0c79a'], baldosa: ['n_damero', '#d8cdb4'], mojado: ['n_mojado', '#a9a89c'], escarcha: ['n_escarcha', '#c4d8e4'], tierra: ['n_barro', '#c2a88a'] };
  for (const p of lista) {
    o.zona = p.zona; const [m, c] = p.zona === 'laboratorio' ? ['n_hexa', '#e6ebe4'] : T[p.mat]; o.color(c);
    cuad(o, m, [p.x0, 0, p.z1], [p.x1, 0, p.z1], [p.x1, 0, p.z0], [p.x0, 0, p.z0], [0, 1, 0]);
  }
  o.color(null);
}

function marcos(o) {
  for (const p of PUERTAS) {
    if (p.tipo === 'silo') continue;
    o.zona = zonaDe(p.x + 0.01, p.z + 0.01) || ''; o.en(p.x, 0, p.z, G(p.giro));
    o.color(p.tipo === 'porton' ? '#5d6a63' : '#5a4028'); const m = p.tipo === 'porton' ? 'pintura' : 'madera', w = p.ancho / 2;
    for (const s of [-1, 1]) o.caja(m, s * (w + 0.02), 0, 0, 0.16, p.alto + 0.1, 0.52, 0.02);
    o.caja(m, 0, p.alto - 0.04, 0, p.ancho + 0.32, 0.2, 0.54, 0.02);
    o.color('#6b675f'); o.caja('metal', 0, 0, 0, p.ancho, 0.015, 0.44, 0.004); o.fuera().color(null);
  }
  for (const v of VENTANAS) {
    o.zona = v.zona; o.en(v.x, 0.9, v.z, G(v.giro)); o.color('#54422f');
    for (const s of [-1, 1]) o.caja('madera', s * 0.99, -0.06, 0, 0.12, 1.84, 0.5, 0.012);
    o.caja('madera', 0, 1.68, 0, 2.1, 0.13, 0.52, 0.012); o.caja('madera', 0, -0.07, 0.04, 2.24, 0.08, 0.64, 0.012);
    // restos de vidrio en el marco
    for (let k = 0; k < 7; k++) { const a = (k * 37) % 19 / 19 * 1.7 - 0.85, h = 0.08 + ((k * 13) % 7) / 40; o.mete('vidrio', [a - 0.09, 0.01, 0, a + 0.1, 0.01, 0, a + 0.03, h, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 1, 2]); }
    o.fuera().color(null);
  }
}

function techos(o) {
  // galpón: cerchas de madera
  o.zona = 'galpon'; o.color('#5d4329');
  for (let z = 6.2; z < 30; z += 4.35) {
    o.caja('madera', -25, 4.42, z, 17.6, 0.24, 0.2, 0.015);
    for (const x of [-33.6, -16.4]) { o.caja('madera', x, 0, z, 0.22, 4.5, 0.24, 0.015); o.en(x + (x < -25 ? 0.6 : -0.6), 3.9, z, 0, 0, x < -25 ? -0.78 : 0.78); o.caja('madera', 0, -0.75, 0, 0.12, 1.5, 0.14, 0.01); o.fuera(); }
  }
  for (const x of [-31, -28, -25, -22, -19]) o.caja('madera', x, 4.66, 17, 0.14, 0.3, 25.6, 0.01);
  // laboratorio: cielo falso con placas caídas
  for (const [zn, y] of [['laboratorio', 4]]) {
    const q = ZONAS[zn]; o.zona = zn; o.color('#cfcbb8');
    for (let x = q.x0 + 1; x < q.x1; x += 1.22) o.caja('metal', x, y - 0.03, (q.z0 + q.z1) / 2, 0.035, 0.03, q.z1 - q.z0 - 0.4, 0.003);
    for (let z = q.z0 + 1; z < q.z1; z += 1.22) o.caja('metal', (q.x0 + q.x1) / 2, y - 0.03, z, q.x1 - q.x0 - 0.4, 0.03, 0.035, 0.003);
    const R = dado(y * 99); o.color('#1a1815');
    for (let k = 0; k < 9; k++) { const x = q.x0 + 1 + 1.22 * (1 + Math.floor(R() * 24)) - 0.61, z = q.z0 + 1 + 1.22 * (1 + Math.floor(R() * ((q.z1 - q.z0) / 1.22 - 2))) - 0.61; o.color('#14120f'); o.caja('goma', x, y - 0.012, z, 1.18, 0.01, 1.18, 0.001); if (k % 2) { o.en(x + 0.5, y - 0.02, z, 0, 0, -1.1 - R() * 0.4); o.color('#a09c88'); o.caja('yeso', -0.58, -0.02, 0, 1.16, 0.03, 1.16, 0.004); o.fuera(); } }
  }
  // incubación: vigas de acero y lucernario roto
  o.zona = 'incubadora'; o.color('#4a4f4c');
  const viga = (x, z, L, eje) => { const y = 7.5; if (eje === 'x') { o.caja('metal', x, y, z, L, 0.05, 0.26); o.caja('metal', x, y + 0.42, z, L, 0.05, 0.26); o.caja('metal', x, y, z, L, 0.45, 0.04); } else { o.caja('metal', x, y, z, 0.26, 0.05, L); o.caja('metal', x, y + 0.42, z, 0.26, 0.05, L); o.caja('metal', x, y, z, 0.04, 0.45, L); } };
  for (const x of [-10.5, -4.8, 4.8, 10.5]) viga(x, -10, 19.5, 'z'); for (const z of [-16.2, -13.3, -4.7, -1.8]) viga(0, z, 31.5, 'x');
  o.color('#39403c'); for (const x of [-4.5, -2.25, 0, 2.25, 4.5]) o.caja('metal', x, 8.1, -9, 0.08, 0.14, 8, 0.01); for (const z of [-13, -11, -9, -7, -5]) o.caja('metal', 0, 8.1, z, 9, 0.12, 0.08, 0.01);
  o.color(null); const Rv = dado(77);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if (Rv() < 0.55) continue; const x = -3.37 + i * 2.25, z = -12 + j * 2; o.mete('vidrio', [x - 1.1, 8.2, z + 0.95, x + 1.1, 8.2, z + 0.95, x + 1.1 * Rv(), 8.2, z - 0.95 * Rv(), x - 1.1, 8.2, z - 0.95], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 1, 2, 0, 2, 3]); }
  // cámara fría: rieles
  o.zona = 'frio'; o.color('#6f7a7d'); for (const x of [-30.5, -28.5, -25, -21.6]) { o.caja('metal', x, 3.72, -8, 0.08, 0.14, 23, 0.01); for (let z = -18; z < 3; z += 3) o.caja('metal', x, 3.84, z, 0.05, 0.18, 0.05); }
  for (let k = 0; k < 3; k++) { const z = -17 + k * 8; o.color('#aeb9bc'); o.caja('metal', -33.3, 2.7, z, 0.8, 0.8, 2.4, 0.03); o.color('#2b3032'); for (const d of [-0.6, 0.6]) o.aro('metal', -32.88, 3.1, z + d, 0.3, 0.03, { eje: 'x', lados: 20 }); }
  // máquinas: ductos
  o.zona = 'maquinas'; o.color('#8a8579'); for (const z of [-17, -11, -5, 1]) o.caja('hormigon', 25, 5.1, z, 17.6, 0.5, 0.4, 0.02);
  o.color('#9b9a92'); o.cano('metal', [[24, 3.4, -15.2], [24, 4.5, -15.2], [24, 4.7, -12], [24, 4.7, 3.6]], 0.34, { recto: true, lados: 20 }); for (let z = -14; z < 3; z += 2.4) o.aro('metal', 24, 4.7, z, 0.36, 0.03, { eje: 'z', lados: 22 });
  o.color(null);
}

function canerias(o) {
  const cano = (zona, mat, col, r, ...p) => { o.zona = zona; o.color(col); o.cano(mat, p, r, { recto: true, lados: 9 }); for (let i = 1; i < p.length - 1; i++) o.esfera(mat, ...p[i], r * 1.45, { lados: 10 }); o.color(null); };
  cano('incubadora', 'oxido', '#8a6a4c', 0.09, [-15.7, 0, -14.4], [-15.7, 6.8, -14.4], [-15.7, 6.8, -0.4], [15.7, 6.8, -0.4], [15.7, 6.8, -15]);
  cano('incubadora', 'metal', '#a3703f', 0.05, [-15.72, 6.4, -14], [-15.72, 6.4, -0.36], [15.6, 6.4, -0.36]);
  cano('incubadora', 'pintura', '#8c3b2c', 0.07, [15.7, 5.2, -15.4], [15.7, 5.2, -5.4], [15.7, 7.2, -5.4]);
  cano('maquinas', 'oxido', '#7a5a42', 0.11, [16.4, 3.4, -19.7], [16.4, 3.4, 3.7], [33.7, 3.4, 3.7]); cano('maquinas', 'pintura', '#a8842c', 0.06, [16.32, 3.75, -19.7], [16.32, 3.75, 3.76], [33.7, 3.75, 3.76], [33.7, 0, 3.76]);
  cano('maquinas', 'metal', '#9b8a70', 0.08, [25.3, 2.8, -15.2], [33.6, 2.8, -15.2], [33.6, 0, -15.2]);
  cano('laboratorio', 'metal', '#8c9a8c', 0.05, [-15.72, 3.5, -37.7], [15.72, 3.5, -37.7], [15.72, 3.5, -33]); cano('laboratorio', 'pintura', '#4f7a5c', 0.07, [-15.7, 0, -36], [-15.7, 3.2, -36], [-15.7, 3.2, -20.5]);
  cano('frio', 'metal', '#c7d0d2', 0.06, [-33.6, 3.5, -19.6], [-33.6, 3.5, 3.6], [-16.4, 3.5, 3.6]); cano('galpon', 'oxido', '#6b5138', 0.05, [-33.7, 2.4, 29.6], [-33.7, 2.4, 22], [-33.7, 0, 22]);
  cano('patio', 'oxido', '#7a5a42', 0.07, [-15.6, 0, 12.4], [-15.6, 4.6, 12.4], [-8, 4.6, 12.4]);
  // cables colgando entre lámparas
  for (const [z, a, b] of [['patio', [-13, 4.7, 24.6], [6.6, 4.7, 14]], ['patio', [6.6, 4.7, 14], [5.4, 4.8, 12.3]], ['silo', [18, 4.7, -24.2], [32.4, 4.7, -31.4]]]) {
    const p = []; for (let k = 0; k <= 12; k++) { const t = k / 12; p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * P) * 0.7, a[2] + (b[2] - a[2]) * t]); }
    o.zona = z; o.color('#17151a'); o.cano('goma', p, 0.014, { lados: 4, tramos: 24 }); o.color(null);
  }
}

function baranda(o) {
  o.zona = 'incubadora'; o.color('#b08a2a');
  for (const y of [4.05, 4.55]) o.cano('pintura', [[-13.9, y, -16.45], [13.9, y, -16.45]], 0.028, { recto: true });
  for (let x = -13.9; x <= 13.91; x += 1.39) o.cano('pintura', [[x, 3.6, -16.45], [x, 4.55, -16.45]], 0.024, { recto: true });
  o.caja('pintura', 0, 3.6, -16.43, 27.8, 0.12, 0.012); o.color('#4a4f4c'); o.caja('metal', 0, 3.2, -16.44, 32, 0.2, 0.06);
  for (const s of [-1, 1]) for (const x of [s * 15.7, s * 13.95]) { o.color('#b08a2a'); o.cano('pintura', [[x, 1.25, -11.5], [x, 4.55, -16.3]], 0.028, { recto: true }); for (let k = 0; k < 6; k++) { const n = k * 2 + 1; o.cano('pintura', [[x, n * 0.3, -11.36 - n * 0.42 + 0.2], [x, n * 0.3 + 1.0, -11.36 - n * 0.42 + 0.2]], 0.02, { recto: true, lados: 6 }); } }
  o.color(null);
}

function lamparas(o) {
  for (const l of LAMPARAS) {
    const br = l.energia ? 'brilloE' : l.tiembla ? 'brilloT' : 'brillo'; o.zona = zonaDe(l.x, l.z) || '';
    const techo = (ZONAS[zonaDe(l.x, l.z)] || {}).alto || 5;
    if (l.tipo === 'farol') {
      o.color('#33383a'); o.cil('metal', l.x + 0.9, 0, l.z, 0.16, 0.5, { r2: 0.09 }); o.cil('metal', l.x + 0.9, 0.5, l.z, 0.07, 4.2, { r2: 0.05 });
      o.cano('metal', [[l.x + 0.9, 4.6, l.z], [l.x + 0.6, 4.95, l.z], [l.x, 4.95, l.z]], 0.035); o.torno('metal', l.x, 4.68, l.z, [[0.3, 0], [0.27, 0.06], [0.1, 0.2], [0.05, 0.3], [0, 0.3]], 24);
      o.color(l.color); o.esfera(br, l.x, 4.68, l.z, 0.1, { lados: 12 });
    } else if (l.tipo === 'guirnalda') {
      const n = Math.round(l.largo / 1.3), en = i => { const t = i / n * 2 - 1; return [l.x + t * l.largo / 2, l.y + 0.12 + t * t * 0.75, l.z]; };
      o.color('#16140f'); o.cano('goma', Array.from({ length: 9 }, (_, i) => en(i * n / 8)), 0.011, { lados: 5 });
      for (let i = 1; i < n; i++) { const [x, y] = en(i); o.color('#16140f'); o.cil('goma', x, y - 0.09, l.z, 0.022, 0.09, { lados: 8 }); o.color(l.color); o.esfera(br, x, y - 0.13, l.z, 0.05, { lados: 10 }); }
    } else if (l.tipo === 'campana') {
      o.color('#16140f'); o.cano('goma', [[l.x, l.y + 0.3, l.z], [l.x, techo - 0.02, l.z]], 0.012, { recto: true, lados: 5 });
      o.color('#355044'); o.torno('pintura', l.x, l.y + 0.02, l.z, [[0.34, 0], [0.33, 0.03], [0.2, 0.14], [0.08, 0.2], [0.06, 0.32], [0, 0.33]], 26); o.color('#e8e2cc'); o.torno('pintura', l.x, l.y + 0.01, l.z, [[0.03, 0.2], [0.19, 0.13], [0.33, 0]], 26);
      o.color(l.color); o.esfera(br, l.x, l.y + 0.07, l.z, 0.065, { ry: 0.08, lados: 12 });
    } else if (l.tipo === 'tubo') {
      o.color('#c9c7ba'); o.caja('pintura', l.x, l.y + 0.03, l.z, 1.5, 0.08, 0.2, 0.01); o.color('#16140f'); for (const s of [-0.6, 0.6]) o.cano('goma', [[l.x + s, l.y + 0.1, l.z], [l.x + s, techo, l.z]], 0.008, { recto: true, lados: 4 });
      o.color(l.color); for (const s of [-0.05, 0.05]) o.cil(br, l.x, l.y, l.z + s, 0.018, 1.36, { eje: 'x', lados: 8 });
    } else if (l.tipo === 'emergencia') {
      o.color('#2a2a28'); o.cil('metal', l.x, l.y - 0.06, l.z, 0.11, 0.05); o.color(l.color); o.cil(br, l.x, l.y - 0.02, l.z, 0.065, 0.15, { lados: 14 }); o.color('#2a2a28');
      for (let k = 0; k < 4; k++) { const a = (k * P) / 4; o.cano('metal', [[l.x + Math.cos(a) * 0.1, l.y - 0.02, l.z + Math.sin(a) * 0.1], [l.x + Math.cos(a) * 0.09, l.y + 0.17, l.z + Math.sin(a) * 0.09], [l.x - Math.cos(a) * 0.09, l.y + 0.17, l.z - Math.sin(a) * 0.09], [l.x - Math.cos(a) * 0.1, l.y - 0.02, l.z - Math.sin(a) * 0.1]], 0.007, { recto: true, lados: 4 }); }
    } else if (l.tipo === 'bombilla') {
      o.color('#5a4a22'); o.cil('metal', l.x + 0.2, 0.78, l.z, 0.09, 0.02); o.cano('metal', [[l.x + 0.2, 0.8, l.z], [l.x + 0.22, 1.2, l.z], [l.x + 0.02, 1.4, l.z]], 0.012); o.color('#244a35'); o.torno('pintura', l.x, 1.24, l.z, [[0.13, 0], [0.09, 0.1], [0.03, 0.15], [0, 0.15]], 20); o.color(l.color); o.esfera(br, l.x, 1.27, l.z, 0.035, { lados: 10 });
    } else if (l.tipo === 'globo' && !l.suelto) { // globo de opalina colgado de un tubo de bronce
      o.color('#c39a48'); o.cil('bronce', l.x, techo - 0.06, l.z, 0.14, 0.06, { r2: 0.1, lados: 20 }); o.cano('bronce', [[l.x, l.y + 0.2, l.z], [l.x, techo - 0.02, l.z]], 0.014, { recto: true, lados: 7 }); o.torno('bronce', l.x, l.y + 0.14, l.z, [[0.1, 0], [0.09, 0.05], [0.03, 0.09], [0, 0.09]], 18); o.color(l.color); o.esfera(br === 'brillo' ? 'brilloS' : br, l.x, l.y, l.z, 0.17, { ry: 0.155, lados: 20 });
    } else if (l.tipo === 'aplique') { // brazo de bronce en el muro más cercano
      const q = ZONAS[zonaDe(l.x, l.z)], d = [[-1, 0, l.x - q.x0], [1, 0, q.x1 - l.x], [0, -1, l.z - q.z0], [0, 1, q.z1 - l.z]].sort((a, b) => a[2] - b[2])[0], x = l.x + d[0] * (d[2] - 0.22), z = l.z + d[1] * (d[2] - 0.22), X = -d[0], Z = -d[1];
      o.color('#c39a48'); o.esfera('bronce', x, l.y - 0.12, z, 0.07, { ry: 0.13, lados: 12 }); for (const s of [-0.13, 0.13]) { const a = x + X * 0.17 - Z * s, b = z + Z * 0.17 + X * s; o.color('#c39a48'); o.cano('bronce', [[x, l.y - 0.14, z], [x + X * 0.12 - Z * s * 0.6, l.y - 0.24, z + Z * 0.12 + X * s * 0.6], [a, l.y - 0.1, b]], 0.012, { lados: 6 }); o.torno('bronce', a, l.y - 0.11, b, [[0, 0], [0.04, 0.01], [0.045, 0.03], [0, 0.03]], 12); o.color(l.color); o.torno(br === 'brillo' ? 'brilloS' : br, a, l.y - 0.08, b, [[0.03, 0], [0.065, 0.05], [0.075, 0.12], [0.06, 0.17]], 14); }
    } else if (l.tipo === 'arana') { // la araña de los huevos
      const y = l.y; o.color('#c39a48'); o.cil('bronce', l.x, techo - 0.08, l.z, 0.2, 0.08, { r2: 0.13, lados: 24 }); o.cano('bronce', [[l.x, y + 0.3, l.z], [l.x, techo - 0.02, l.z]], 0.018, { recto: true, lados: 8 }); o.torno('bronce', l.x, y - 0.12, l.z, [[0, 0], [0.05, 0.03], [0.03, 0.09], [0.13, 0.2], [0.1, 0.3], [0.03, 0.42], [0, 0.44]], 20); o.aro('bronce', l.x, y - 0.02, l.z, 0.62, 0.016, { lados: 36 });
      for (let k = 0; k < 10; k++) { const a = k / 10 * P * 2, c = Math.cos(a), s = Math.sin(a), h = k % 2 ? -0.02 : -0.16; o.color('#c39a48'); o.cano('bronce', [[l.x + c * 0.1, y + 0.14, l.z + s * 0.1], [l.x + c * 0.36, y + 0.1, l.z + s * 0.36], [l.x + c * 0.62, y - 0.02, l.z + s * 0.62], [l.x + c * 0.62, y + h, l.z + s * 0.62]], 0.011, { lados: 6 }); o.color(l.color); o.en(l.x + c * 0.62, y + h - 0.09, l.z + s * 0.62); o.torno(br, 0, 0, 0, [[0, -0.085], [0.036, -0.075], [0.062, -0.045], [0.066, -0.008], [0.06, 0.03], [0.042, 0.064], [0.02, 0.085], [0, 0.09]], 14); o.fuera(); }
    } else if (l.tipo === 'criadora') { // campana de calor colgada bajo
      o.color('#16140f'); o.cano('goma', [[l.x, l.y + 0.3, l.z], [l.x, techo - 0.3, l.z]], 0.01, { recto: true, lados: 5 }); for (let k = 0; k < 3; k++) { const a = k * 2.09; o.cano('metal', [[l.x, l.y + 0.7, l.z], [l.x + Math.cos(a) * 0.44, l.y + 0.12, l.z + Math.sin(a) * 0.44]], 0.006, { recto: true, lados: 4 }); }
      o.color('#a9b0b2'); o.torno('chapa', l.x, l.y, l.z, [[0.62, 0], [0.6, 0.03], [0.3, 0.2], [0.13, 0.26], [0.1, 0.38], [0, 0.4]], 32); o.color('#d8b8a0'); o.torno('pintura', l.x, l.y - 0.005, l.z, [[0.02, 0.24], [0.28, 0.18], [0.6, 0]], 32); o.color(l.color); for (const a of [0, 2.09, 4.19]) o.esfera(br, l.x + Math.cos(a) * 0.2, l.y + 0.04, l.z + Math.sin(a) * 0.2, 0.075, { lados: 14 });
    } else if (l.tipo === 'quirofano') { // la lámpara grande del laboratorio, con su brazo
      const y = l.y; o.color('#b9c2be'); o.cil('pintura', l.x, techo - 0.1, l.z, 0.24, 0.1, { lados: 24 }); o.cano('n_acero', [[l.x, techo, l.z], [l.x, techo - 0.35, l.z], [l.x + 0.7, techo - 0.4, l.z], [l.x + 0.72, y + 0.42, l.z], [l.x, y + 0.36, l.z], [l.x, y + 0.2, l.z]], 0.035, { recto: true, lados: 10 }); o.torno('pintura', l.x, y, l.z, [[0.66, 0], [0.68, 0.05], [0.62, 0.14], [0.2, 0.24], [0, 0.25]], 40); o.color('#e8efec'); o.torno('pintura', l.x, y - 0.005, l.z, [[0, 0.06], [0.6, 0.05], [0.66, 0]], 40); o.color(l.color); o.cil(br, l.x, y + 0.0, l.z, 0.12, 0.04, { lados: 18 }); for (let k = 0; k < 6; k++) { const a = k / 6 * P * 2; o.cil(br, l.x + Math.cos(a) * 0.38, y + 0.0, l.z + Math.sin(a) * 0.38, 0.12, 0.04, { lados: 18 }); }
    } else if (l.tipo === 'fuego') { o.color('#5a4030'); o.torno('oxido', l.x, 0, l.z, [[0, 0.02], [0.32, 0.02], [0.33, 0.3], [0.32, 0.32], [0.33, 0.6], [0.32, 0.86], [0.29, 0.86], [0.29, 0.5], [0, 0.5]], 22); o.color('#ff7a1c'); o.cil('brillo', l.x, 0.6, l.z, 0.28, 0.02); }
    o.color(null);
  }
}

function grande(o) { // la gran incubadora
  const { x, z } = GRANINCUBADORA; o.zona = 'incubadora'; o.en(x, 0, z);
  o.color('#4e5a54'); o.torno('pintura', 0, 0, 0, [[3.1, 0], [3.1, 0.16], [2.98, 0.22], [2.98, 0.82], [3.06, 0.88], [3.06, 1.0], [2.8, 1.02], [2.5, 1.02]], 64);
  o.color('#a8713d'); for (const y of [1.02, 2.2, 3.4]) o.aro('metal', 0, y, 0, 2.86, 0.06, { lados: 64 });
  for (let k = 0; k < 12; k++) { const a = (k / 12) * P * 2 + P / 12; o.color('#7e5733'); o.en(Math.sin(a) * 2.86, 0, Math.cos(a) * 2.86, a); o.caja('metal', 0, 1, 0, 0.12, 2.5, 0.1, 0.02); o.color('#c9a24f'); pernos(o, [[0, 1.25, 0.055], [0, 1.6, 0.055], [0, 2.9, 0.055], [0, 3.2, 0.055]]); o.fuera(); }
  o.color(null); o.torno('vidrio', 0, 1.02, 0, [[2.82, 0], [2.82, 2.42]], 64);
  o.color('#4e5a54'); o.torno('pintura', 0, 3.42, 0, [[2.6, 0], [3.02, 0], [3.02, 0.24], [2.7, 0.5], [1.4, 0.86], [1.1, 0.98], [0, 1.0]], 64);
  o.color('#a8713d'); for (let k = 0; k < 4; k++) { const a = (k * P) / 2 + P / 4, X = Math.sin(a), Z = Math.cos(a); o.cano('metal', [[X * 1.9, 4.1, Z * 1.9], [X * 1.9, 5, Z * 1.9], [X * 2.6, 6, Z * 2.6], [X * 3.6, 7.4, Z * 3.6]], 0.13, { lados: 14, tramos: 18 }); }
  o.cano('metal', [[0, 4.4, 0], [0, 7.6, 0]], 0.28, { recto: true, lados: 20 }); for (const y of [4.8, 5.6, 6.4]) o.aro('metal', 0, y, 0, 0.3, 0.05, { lados: 24 });
  // bandejas de adentro y el lugar de los tres huevos de oro
  o.color('#6b6f66'); o.cil('metal', 0, 1.02, 0, 2.7, 0.05, { lados: 48 }); for (const r of [1.5, 2.2]) o.aro('metal', 0, 1.35, 0, r, 0.03, { lados: 48 });
  const R = dado(5); for (let k = 0; k < 34; k++) { const a = (k / 34) * P * 2, r = k % 2 ? 1.6 : 2.25; if (R() < 0.2) continue; huevo(o, Math.sin(a) * r, 1.1, Math.cos(a) * r, 0.16, R() < 0.3 ? '#3c4a26' : '#c2b28e', 0, R() * 0.5); }
  o.fuera().color(null);
}

function diales(o) {
  for (const d of DIALES) {
    o.zona = 'incubadora'; o.en(d.x, 0, d.z, G(d.giro)); o.color('#4b5550'); o.caja('pintura', 0, 0, -0.12, 0.7, 0.95, 0.4, 0.03);
    o.en(0, 1.12, -0.05, 0, -0.5); o.caja('pintura', 0, -0.26, -0.05, 0.74, 0.62, 0.14, 0.03); o.color('#c9a24f'); o.aro('metal', 0, 0.06, 0.05, 0.25, 0.025, { eje: 'z', lados: 32 }); o.color('#e9e0c4'); o.cil('carton', 0, 0.06, 0.03, 0.245, 0.012, { eje: 'z', lados: 32 }); o.fuera(2).color(null);
  }
}

function silo(o) {
  const { x, z, r, alto } = SILO; o.zona = 'silo'; o.en(x, 0, z); const N = 96, M = 'chapa';
  for (const dentro of [0, 1]) for (let k = 0; k < N; k++) {
    const a = (k / N) * P * 2, b = ((k + 1) / N) * P * 2, m = (a + b) / 2, d = Math.abs(Math.atan2(Math.sin(m - P), Math.cos(m - P))), y0 = d < 0.29 ? 2.6 : 0, q = dentro ? r - 0.16 : r + 0.16;
    const A = [Math.cos(a) * q, Math.sin(a) * q], B = [Math.cos(b) * q, Math.sin(b) * q], s = dentro ? -1 : 1, na = [Math.cos(a) * s, 0, Math.sin(a) * s], nb = [Math.cos(b) * s, 0, Math.sin(b) * s];
    o.color(dentro ? '#8a7f70' : '#a39c8e');
    const v = [[A[0], y0, A[1], ...na, a * q], [B[0], y0, B[1], ...nb, b * q], [B[0], alto, B[1], ...nb, b * q], [A[0], alto, A[1], ...na, a * q]], w = dentro ? v : [v[1], v[0], v[3], v[2]];
    o.mete(M, w.flatMap(t => t.slice(0, 3)), w.flatMap(t => t.slice(3, 6)), [0, 1, 2, 0, 2, 3], { uv: w.flatMap(t => [t[6], t[1]]) });
  }
  o.color('#6a5038'); for (let y = 2.9; y < alto; y += 1.8) o.aro('oxido', 0, y, 0, r + 0.19, 0.045, { lados: 64 });
  o.color('#8a8478'); o.torno('chapa', 0, alto, 0, [[r + 0.45, 0], [r + 0.42, 0.08], [0.5, 2.4], [0.4, 2.7], [0, 2.75]], 48);
  o.color('#574a3c'); for (const s of [-1, 1]) { o.caja('oxido', -r - 0.02, 0, s * 1.08, 0.5, 2.75, 0.16, 0.02); } o.caja('oxido', -r - 0.02, 2.6, 0, 0.5, 0.2, 2.3, 0.02);
  // escalerilla de afuera
  o.color('#7a5a42'); for (const s of [-0.24, 0.24]) o.cano('oxido', [[s, 0.3, r + 0.42], [s, alto + 0.4, r + 0.42]], 0.025, { recto: true, lados: 6 }); for (let y = 0.5; y < alto; y += 0.36) o.cano('oxido', [[-0.24, y, r + 0.42], [0.24, y, r + 0.42]], 0.016, { recto: true, lados: 5 });
  o.color('#8e8a80'); o.cil('hormigon', 0, 0.002, 0, r - 0.1, 0.02, { lados: 48 }); o.fuera().color(null);
}
// La veleta, un gallo de hierro sobre el silo (el centro queda en su eje).
export function veleta(o) {
  o.color('#2a2622'); o.cano('metal', [[0, -1.4, 0], [0, 0.1, 0]], 0.04, { recto: true }); o.cano('metal', [[-0.9, -0.5, 0], [0.9, -0.5, 0]], 0.025, { recto: true }); o.cano('metal', [[0, -0.5, -0.9], [0, -0.5, 0.9]], 0.025, { recto: true });
  o.esfera('metal', 0, -0.2, 0, 0.12); o.cano('metal', [[-1.1, 0.02, 0], [1.1, 0.02, 0]], 0.03, { recto: true }); o.cil('metal', 1.05, 0.02, 0, 0.14, 0.3, { r2: 0.001, eje: 'x', lados: 4 });
  o.color('#b0782c'); const S = [[-0.5, 0.5], [-0.75, 0.95], [-0.95, 0.8], [-0.85, 0.5], [-0.6, 0.18], [-0.1, 0.05], [0.3, 0.15], [0.45, 0.5], [0.5, 0.75], [0.72, 0.78], [0.55, 0.88], [0.52, 1.05], [0.42, 0.98], [0.34, 1.04], [0.28, 0.9], [0.22, 0.6], [-0.1, 0.45]];
  for (const s of [1, -1]) { const p = [], n = [], i = []; S.forEach(([a, b]) => { p.push(a, b, s * 0.02); n.push(0, 0, s); }); p.push(-0.1, 0.25, s * 0.05); n.push(0, 0, s); const c = S.length; for (let k = 0; k < c; k++) i.push(...(s < 0 ? [c, k, (k + 1) % c] : [c, (k + 1) % c, k])); o.mete('metal', p, n, i); }
  o.color(null);
}

export function reloj(o) { // esfera sin manecillas: las pone el juego
  o.color('#3a2c1e'); o.cil('madera', 0, 0, 0.05, 0.36, 0.1, { eje: 'z', lados: 32 }); o.color('#b98d45'); o.aro('metal', 0, 0, 0.1, 0.33, 0.028, { eje: 'z', lados: 40 }); o.color('#e6dcc0'); o.cil('carton', 0, 0, 0.1, 0.32, 0.012, { eje: 'z', lados: 40 });
  o.color('#221b14'); for (let k = 0; k < 12; k++) { const a = (k / 12) * P * 2; o.en(Math.sin(a) * 0.27, Math.cos(a) * 0.27, 0.108, 0, 0, -a); o.caja('goma', 0, -0.03, 0, k % 3 ? 0.012 : 0.026, 0.06, 0.004, 0.001); o.fuera(); }
  o.color(null);
}
export function frasco(o, k) { // el líquido va más alto o más bajo: cada uno suena distinto
  const h = [0.12, 0.24, 0.36][k]; o.torno('vidrio', 0, 0, 0, [[0.02, 0], [0.17, 0.01], [0.18, 0.05], [0.18, 0.44], [0.13, 0.52], [0.13, 0.58]], 24); o.color('#5fae3a'); o.cil('brillo', 0, 0.02, 0, 0.16, h, { lados: 22 }); huevo(o, 0, 0.03, 0, 0.12); o.color('#a8713d'); o.cil('metal', 0, 0.56, 0, 0.145, 0.06, { lados: 24 }); o.color(null);
}

function trampas(o) {
  for (const t of TRAMPAS) {
    const p = t.palanca, w = t.ancho / 2 + 0.1; o.zona = zonaDe(t.x + 0.3, t.z - 0.3) || ''; o.en(t.x, 0, t.z, G(t.giro));
    for (const s of [-1, 1]) { o.color('#a8842c'); o.caja('pintura', s * w, 0.3, 0.3, 0.16, 2.3, 0.1, 0.01); o.color('#a8713d'); for (let y = 0.5; y < 2.5; y += 0.3) { o.cil('metal', s * (w - 0.12), y, 0.3, 0.05, 0.08, { eje: 'x', lados: 14 }); o.color('#e6e0d0'); o.cil('pintura', s * (w - 0.05), y, 0.3, 0.035, 0.1, { eje: 'x', lados: 12 }); o.color('#a8713d'); } }
    o.fuera().en(p.x, 1.1, p.z, G(p.giro)); o.color('#7d2a20'); o.caja('pintura', 0, -0.2, 0.05, 0.34, 0.5, 0.12, 0.015); o.color('#d8c23a'); o.caja('pintura', 0, 0.2, 0.115, 0.28, 0.07, 0.006, 0.002); o.fuera().color(null);
  }
}

export function levanta(o, { cajas, pisos: ps, detalle = 1 }) {
  muros(o, cajas); pisos(o, ps); marcos(o); techos(o); canerias(o); baranda(o); lamparas(o); grande(o); diales(o); silo(o); trampas(o); afuera(o, detalle); detalles(o, cajas, detalle);
  const pon = (zona, x, y, z, giro, f, ...a) => { o.zona = zona; o.en(x, y, z, G(giro)); f(o, ...a); o.fuera().color(null); };
  let n = 0; for (const c of COSAS) pon(zonaDe(c.x, c.z) || '', c.x, c.y || 0, c.z, c.giro, (q, R) => DIBUJA[c.tipo](q, R, c), dado(100 + n++ * 17));
  pon('maquinas', MESA.x, 0, MESA.z, MESA.giro, mesa); pon('silo', PRENSA.x, 0, PRENSA.z, PRENSA.giro, prensa);
  for (const c of CALENTADORES) pon(zonaDe(c.x, c.z), c.x, 0, c.z, c.giro || 0, calentador);
  NIDOS.forEach((c, k) => pon(zonaDe(c.x, c.z), c.x, 0, c.z, 0, nido, dado(k + 5)));
  for (const r of RELOJES) pon(zonaDe(r.x, r.z) || '', r.x, r.y, r.z, r.giro, reloj);
}
