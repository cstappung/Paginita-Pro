// El Nidal, sala por sala: lo que cuelga, brilla o va pegado a los muros. Nada
// de esto tiene choque: va arriba de la cabeza, contra la pared o a ras de piso.
// Lo que estorba el paso va en COSAS (mapas/nidal.js) y se dibuja en cosas.js;
// lo que se mueve, en aire.js. Los murales pintados están en murales.js.
import * as THREE from 'three';
import { dado, huevo } from '../cosas.js';
import { gallina, cresta, pico, lamina, manometro, volanteV } from './cosas.js';

const P = Math.PI, G = g => (g * P) / 2, c = .2;
const COBRE = '#b8703c', LATON = '#c39a48', NOGAL = '#4a3020', FIERRO = '#4b5052';

// ---- piezas que se repiten ----
// La gallina de la marca, de perfil: la misma línea sirve de neón, de sombra en la ventana y de mural.
export const SILUETA = [[-1.2, .66], [-.98, .74], [-.72, .46], [-.45, .24], [-.1, .16], [.22, .28], [.4, .54], [.48, .84], [.6, 1.0], [.76, .98], [.84, .86], [.8, .72], [.73, .56], [.75, .3], [.67, -.05], [.45, -.34], [.1, -.49], [-.3, -.47], [-.62, -.26], [-.86, .08], [-1.06, .4]];
export const CRESTA = [[.46, 1.0], [.48, 1.18], [.56, 1.1], [.62, 1.26], [.7, 1.12], [.8, 1.2], [.8, 1.0]];
const neon = (o, color, p, { r = .017, cierra = false, recto = false, mat = 'brilloN', z = 0 } = {}) => { o.color(color); o.cano(mat, p.map(([x, y]) => [x, y, z]), r, { lados: 6, cierra, recto }); };
const caja = (o, mat, color, ...a) => { o.color(color); o.caja(mat, ...a); };
// Letras de tubo: cada una es una lista de trazos en una caja de .6 x 1.
const LETRA = { H: [[[0, 0], [0, 1]], [[.56, 0], [.56, 1]], [[0, .5], [.56, .5]]], U: [[[0, 1], [0, .22], [.28, 0], [.56, .22], [.56, 1]]], E: [[[.52, 1], [0, 1], [0, 0], [.52, 0]], [[0, .52], [.42, .52]]], V: [[[0, 1], [.28, 0], [.56, 1]]], O: [[[.28, 1], [0, .74], [0, .26], [.28, 0], [.56, .26], [.56, .74], [.28, 1]]], S: [[[.54, 1], [.06, 1], [0, .94], [0, .58], [.06, .52], [.5, .52], [.54, .46], [.54, .06], [.48, 0], [0, 0]]] };
function palabra(o, t, x, y, h, color, mat) { const w = h * .78; [...t].forEach((l, i) => { for (const p of LETRA[l]) neon(o, color, p.map(([a, b]) => [x + (i - t.length / 2) * w + a * h, y + b * h]), { recto: true, mat, z: .09 }); }); }
// Ventanal de fierro mirando a +z: paños de vidrio que dejan pasar luz de luna o de ampolleta.
function ventanal(o, w, h, nx, ny, luz, { marco = FIERRO, mat = 'brilloL', roto = .2, R = dado(5), g = .07 } = {}) {
  const a = w / nx, b = h / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const x = -w / 2 + a * (i + .5), y = b * j, q = R(); if (q < roto) { o.color('#0a0d12'); o.caja('goma', x, y, .012, a, b, .01, .001); o.color('#7f93a8'); o.mete('vidrio', [x - a / 2, y, .03, x + a / 2, y, .03, x + a * (R() - .5) * .7, y + b * (.3 + R() * .4), .03], [0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 1, 2]); continue; }
    o.color(new THREE.Color(luz).multiplyScalar(.62 + q * .55)); o.caja(mat, x, y, .012, a, b, .012, .001);
  }
  o.color(marco); for (let i = 0; i <= nx; i++) o.caja('metal', -w / 2 + a * i, 0, .03, i % nx ? .035 : g, h, .05, .004); for (let j = 0; j <= ny; j++) o.caja('metal', 0, b * j - .02, .03, w + g, j % ny ? .035 : g, .055, .004); o.color(null);
}
// Una gallina de verdad (chica), que mira desde las vigas.
function polla(o, x, y, z, g, s, color) { const f = o.fino; o.fino = .4; o.en(x, y, z, g); o.m.scale(new THREE.Vector3(s, s, s)); o.color(color); gallina(o, 'n_felpa', { pico: 'pintura' }); o.color('#b3261c'); cresta(o, 'laca'); o.color('#c98a2a'); pico(o, 'pintura'); o.fuera().color(null); o.fino = f; }
// Un caño con bridas en cada quiebre y abrazaderas.
function linea(o, mat, color, r, ...p) { o.color(color); o.cano(mat, p, r, { recto: true, lados: 12 }); for (let i = 1; i < p.length - 1; i++) o.esfera(mat, ...p[i], r * 1.3, { lados: 12 }); for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), e = Math.abs(a[0] - b[0]) > .01 ? 'x' : Math.abs(a[1] - b[1]) > .01 ? 'y' : 'z', n = Math.max(1, Math.round(l / 1.6)); for (let k = 0; k <= n; k++) { const t = k / n; o.aro(mat, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r * 1.12, r * .28, { eje: e, lados: 14 }); } } o.color(null); }
const cuelga = (o, p, q, comba, n = 14) => { const s = []; for (let i = 0; i <= n; i++) { const t = i / n; s.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(t * P) * comba, p[2] + (q[2] - p[2]) * t]); } return s; };

// ---- patio de carga ----
function patio(o, R) {
  o.zona = 'patio';
  // Fachada: pilastras, friso de dentículos y zócalo.
  for (const x of [-7.4, 2.75, 8.25, 15.62]) { caja(o, 'n_revoque', '#b9ad95', x, 0, 12.27, .52, 4.62, .15, .02); caja(o, 'hormigon', '#9a9384', x, 0, 12.29, .64, .34, .19, .02); caja(o, 'hormigon', '#9a9384', x, 4.5, 12.29, .68, .16, .2, .02); }
  caja(o, 'hormigon', '#9a9384', 0, 4.66, 12.31, 31.6, .1, .24, .02); caja(o, 'hormigon', '#8f8878', 0, 4.76, 12.36, 31.6, .1, .34, .02); o.color('#a59d8c'); for (let x = -15.5; x < 15.6; x += .42) o.caja('hormigon', x, 4.54, 12.27, .18, .12, .14, .01);
  // El neón de la marca, en la azotea sobre la entrada: gallina roja que se ve desde todo el patio.
  o.color('#3a332c'); for (const x of [3.9, 5.5, 7.1]) { o.cano('oxido', [[x, 4.9, 11.9], [x, 8.2, 11.9]], .045, { recto: true, lados: 6 }); o.cano('oxido', [[x, 7.6, 11.9], [x, 4.6, 10.2]], .035, { recto: true, lados: 5 }); } for (const y of [5.5, 6.7, 7.9]) o.cano('oxido', [[3.5, y, 11.93], [7.5, y, 11.93]], .03, { recto: true, lados: 5 });
  o.en(5.6, 6.75, 12.05); { const E = p => p.map(([x, y]) => [x * 1.45, y * 1.45]), T = (c, p, r = .036, mas) => neon(o, c, E(p), { r, ...mas }); o.color('#0f0e10'); lamina(o, 'goma', E(SILUETA).map(([x, y]) => [x, y]), .004); T('#ff3a22', SILUETA, .044, { cierra: true, z: .1 }); T('#ff3a22', SILUETA.map(([x, y]) => [(x + .1) * .86 - .1, (y - .2) * .84 + .19]), .02, { cierra: true, z: .1 }); T('#ffb02e', CRESTA, .034, { z: .1 }); T('#ffb02e', [[.86, .93], [1.07, .83], [.86, .75]], .034, { recto: true, z: .1 }); T('#ffb02e', [[-.42, 0], [-.2, -.24], [.12, -.22], [.36, .06], [.08, .02], [-.14, -.06], [-.42, 0]], .026, { z: .1 }); for (const x of [-.12, .16]) T('#ffb02e', [[x, -.52], [x, -.8], [x + .16, -.86]], .03, { recto: true, z: .1 }); T('#fff0c0', [[-.62, -.62], [-.76, -.68], [-.8, -.84], [-.68, -.98], [-.54, -.98], [-.44, -.84], [-.48, -.68]], .034, { cierra: true, z: .1 }); } o.fuera();
  o.en(-4, 4.05, 12.28); neon(o, '#ffc65a', [[-2.72, -.66], [2.72, -.66], [2.72, .66], [-2.72, .66], [-2.72, -.66]], { recto: true, r: .02, mat: 'brilloT' }); o.color('#2a2c2e'); for (const x of [-2.4, -.8, .8, 2.4]) for (const y of [-.66, .66]) o.cil('metal', x, y, 0, .02, .1, { eje: 'z', lados: 6 }); o.fuera();
  // Dos ventanas prendidas en el altillo. En una hay alguien mirando.
  for (const [x, quien] of [[-11.4, 1], [12.4, 0]]) { o.en(x, 3.12, 12 + c); ventanal(o, 1.5, 1.12, 3, 2, '#ff9f45', { marco: '#4b3423', roto: .12, R, mat: 'brilloS' }); o.color('#4b3423'); o.caja('madera', 0, -.1, .1, 1.86, .09, .24, .01); o.caja('madera', 0, 1.16, .06, 1.8, .1, .16, .01); for (const s of [-1, 1]) { o.en(s * 1.06, 0, .05, s * .22); o.color('#2f5148'); o.caja('pintura', 0, 0, 0, .52, 1.12, .04, .01); for (let k = 0; k < 7; k++) o.caja('pintura', 0, .1 + k * .14, .03, .42, .03, .03, .004); o.fuera(); } if (quien) { o.en(-.1, .42, .06); o.m.scale(new THREE.Vector3(.42, .5, 1)); o.color('#070504'); lamina(o, 'goma', SILUETA, .004); lamina(o, 'goma', CRESTA, .004); o.fuera(); } o.fuera().color(null); }
  // Toldo a rayas sobre la puerta de la recepción.
  { const z0 = 12.22, z1 = 13.65, y0 = 4.12, y1 = 3.66, n = 14, w = 3.9; for (let k = 0; k < n; k++) { const a = 5.5 - w / 2 + k * w / n, b = a + w / n, N = [0, .95, .3]; o.color(k % 2 ? '#d8cbaa' : '#7d2418'); o.mete('n_felpa', [a, y0, z0, a, y1, z1, b, y1, z1, b, y0, z0], [...N, ...N, ...N, ...N], [0, 1, 2, 0, 2, 3]); o.mete('n_felpa', [a, y0 - .01, z0, b, y0 - .01, z0, b, y1 - .01, z1, a, y1 - .01, z1], [...N, ...N, ...N, ...N].map(v => -v), [0, 1, 2, 0, 2, 3]); const m = (a + b) / 2, h = k === 4 || k === 10 ? .1 : .24; o.mete('hoja', [a, y1, z1, a, y1 - h * .7, z1, m, y1 - h, z1, b, y1 - h * .7, z1, b, y1, z1], [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 1, 2, 0, 2, 3, 0, 3, 4]); }
    o.color('#3a3d3e'); for (const s of [-1, 1]) o.cano('metal', [[5.5 + s * w / 2, y1, z1], [5.5 + s * w / 2, y1 - .3, z0 + .02]], .018, { recto: true, lados: 6 }); o.cano('metal', [[5.5 - w / 2, y1, z1], [5.5 + w / 2, y1, z1]], .018, { recto: true, lados: 6 }); }
  // Banderines de la última fiesta de la cosecha.
  const COL = ['#b23a26', '#d8a83a', '#2f6f63', '#d9cfb2', '#8a4a6a'];
  for (const [a, b, m] of [[[-7.4, 4.5, 12.5], [14.9, 4.3, 29.3], 1.1], [[-15.7, 4.7, 26], [2.75, 4.5, 12.5], .9], [[-3.4, 3.9, 33.7], [15.7, 3.2, 20.6], .7]]) {
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(L / .42), q = cuelga(o, a, b, m, n), dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L; o.color('#2a2620'); o.cano('goma', q, .008, { lados: 4, tramos: n });
    q.slice(1, -1).forEach(([x, y, z], k) => { if (R() < .16) return; const s = .13, h = .26 + R() * .05, f = (R() - .5) * .14; o.color(COL[k % 5]); o.mete('hoja', [x - dx * s, y, z - dz * s, x + dx * s, y, z + dz * s, x - dz * f, y - h, z + dx * f], [-dz, .2, dx, -dz, .2, dx, -dz, .2, dx], [0, 2, 1]); });
  }
  // Una rueda de carreta y tarros lecheros contra el muro del galpón.
  o.en(-15.62, .74, 25.7, P / 2, -.14); o.color('#5a3d26'); o.aro('madera', 0, 0, 0, .7, .055, { eje: 'z', lados: 30 }); o.cil('madera', 0, 0, 0, .13, .2, { eje: 'z', lados: 14 }); for (let k = 0; k < 10; k++) { o.en(0, 0, 0, 0, 0, k * P / 5); o.caja('madera', 0, .1, 0, .055, .58, .04, .01); o.fuera(); } o.fuera();
  o.color('#8b9092'); for (const [x, z] of [[-15.5, 24.0], [-15.3, 23.55]]) o.torno('n_acero', x, 0, z, [[0, 0], [.17, 0], [.18, .03], [.18, .42], [.1, .54], [.1, .62], [.13, .64], [.12, .68], [0, .7]], 20);
  o.color(null);
}

// ---- galpón de crianza ----
function galpon(o, R) {
  o.zona = 'galpon';
  // Altillo del heno contra el muro del patio, con sus fardos y sus vecinas.
  o.color('#6b4c30'); for (let k = 0; k < 9; k++) o.caja('madera', -18.42 + k * .27, 3.02, 13.4, .255, .06, 10.4, .008); o.color('#4f3822'); for (const z of [8.4, 11.7, 15.1, 18.4]) { o.caja('madera', -17.35, 2.84, z, 2.3, .18, .16, .012); o.en(-17.3, 2.86, z, 0, 0, .82); o.caja('madera', 0, -1.44, 0, .11, 1.44, .13, .01); o.fuera(); } o.caja('madera', -18.5, 2.86, 13.4, .1, .24, 10.4, .012);
  const fardo = (x, y, z, g) => { o.en(x, y, z, g).color(['#c9a552', '#b8944a', '#d3b364'][R() * 3 | 0]); o.caja('paja', 0, 0, 0, 1.1, .46, .56, .05); o.color('#5a4426'); for (const s of [-.28, .28]) o.caja('goma', s, -.004, 0, .02, .47, .575, .003); o.fuera(); };
  for (const [x, y, z, g] of [[-16.9, 3.08, 9, 1.6], [-16.9, 3.08, 10.3, 1.5], [-17.6, 3.08, 9.5, 1.66], [-16.9, 3.54, 9.6, 1.52], [-16.9, 3.08, 16.6, 1.55], [-16.95, 3.08, 17.9, 1.62], [-17.6, 3.08, 17.2, 1.4], [-16.9, 3.54, 17.2, 1.6], [-17.3, 3.08, 12.6, .2]]) fardo(x, y, z, g);
  o.color('#c9a552'); for (let k = 0; k < 90; k++) { const z = 8.4 + R() * 10; o.en(-18.52 + R() * .06, 3.08 - R() * .3, z, R() * 6, (R() - .5) * 1.2, (R() - .5) * .8); o.caja('paja', 0, -.14, 0, .008, .3, .006, .001); o.fuera(); }
  polla(o, -18.2, 3.1, 12.2, -1.5, .34, '#c9b494'); polla(o, -18.15, 3.1, 14.4, -1.9, .32, '#7a4a2c'); polla(o, -17.4, 3.56, 12.6, -1.2, .33, '#e2dac8');
  // El tornillo que reparte el alimento: sale de la tolva y baja a los comederos.
  linea(o, 'n_acero', '#a7aeb0', .09, [-22.4, 3.0, 25], [-22.4, 3.5, 25], [-24.4, 3.5, 25], [-24.4, 3.5, 7.4]); for (const z of [21.4, 8.2]) { linea(o, 'n_acero', '#a7aeb0', .06, [-24.4, 3.5, z], [-24.4, .95, z]); o.color('#8f2f22'); o.torno('pintura', -24.4, .72, z, [[.17, 0], [.08, .22], [.08, .3]], 14); } o.color('#2f5f4c'); o.caja('pintura', -24.4, 3.3, 7.1, .34, .4, .5, .04); o.color('#17140f'); for (const z of [11, 14.5, 18, 23]) o.cano('metal', [[-24.4, 3.58, z], [-24.4, 4.45, z]], .008, { recto: true, lados: 4 });
  // Canastos, faroles viejos y monturas en las vigas.
  const canasto = (x, z, y) => { o.color('#3a2f22'); o.cano('goma', [[x, 4.42, z], [x, y + .34, z]], .007, { recto: true, lados: 4 }); o.color('#a07c46'); for (let k = 0; k < 6; k++) o.aro('paja', x, y + k * .032, z, .15 + k * .012, .018, { lados: 14 }); o.cano('paja', [[x - .2, y + .17, z], [x, y + .36, z], [x + .2, y + .17, z]], .013, { lados: 5 }); for (let k = 0; k < 6; k++) huevo(o, x + Math.cos(k * 1.05) * .09, y + .17, z + Math.sin(k * 1.05) * .09, .042, k % 2 ? '#d9b48c' : '#eadfc8'); };
  canasto(-29.8, 14.9, 2.75); canasto(-21, 10.55, 2.9); canasto(-27.2, 19.25, 2.7); canasto(-22.2, 23.6, 2.95);
  for (const [x, z] of [[-33.4, 12.9], [-33.4, 20.4]]) { o.color('#6a5236'); for (let k = 0; k < 4; k++) o.aro('goma', x + .12, 1.92 - k * .02, z + k * .012, .2 + k * .012, .016, { eje: 'x', lados: 18 }); }
  // Una escalera de mano apoyada en el altillo.
  o.en(-19.05, 0, 10.9, 0, 0, -.17); o.color('#7a5a38'); for (const s of [-.2, .2]) o.caja('madera', 0, 0, s, .06, 3.3, .05, .008); for (let k = 0; k < 9; k++) o.cano('madera', [[0, .3 + k * .34, -.2], [0, .3 + k * .34, .2]], .018, { recto: true, lados: 6 }); o.fuera();
  o.color(null);
}

// ---- recepción ----
function recepcion(o) {
  o.zona = 'recepcion'; const y = 3.6;
  // Cielo de casetones con vigas de nogal, moldura y una roseta en cada lámpara.
  for (const z of [.34, 3.8, 8.1, 11.66]) { const m = z < 1 || z > 11; caja(o, 'madera', NOGAL, 0, y - (m ? .16 : .24), z, 31.6, m ? .16 : .24, m ? .26 : .22, .025); }
  for (let x = -15.66; x < 15.8; x += 3.132) { const m = Math.abs(x) > 15; caja(o, 'madera', NOGAL, x, y - (m ? .16 : .2), 6, m ? .26 : .18, m ? .16 : .2, 11.5, .025); }
  o.color('#c2ab7c'); for (let i = 0; i < 10; i++) for (const [z, h] of [[2.07, 3.0], [5.95, 3.9], [9.88, 3.1]]) { const x = -14.09 + i * 3.132; for (const s of [-1, 1]) { o.caja('n_yeso', x + s * 1.36, y - .05, z, .06, .05, h - .1, .01); o.caja('n_yeso', x, y - .05, z + s * (h / 2 - .08), 2.72, .05, .06, .01); } }
  o.color('#d2bd8c'); for (const [x, z] of [[.6, 5.2], [-10.5, 6], [10.8, 6.4], [-3.4, 9.4]]) o.torno('n_yeso', x, y - .07, z, [[0, 0], [.16, .0], [.2, .02], [.34, .02], [.36, .05], [.46, .05], [.48, .07]], 30);
  // Neón de la entrada: «HUEVOS» con un huevo que late.
  o.en(1.2, 2.32, c + .03); caja(o, 'goma', '#17191b', 0, -.26, .03, 1.72, .84, .06, .03); palabra(o, 'HUEVOS', .04, -.12, .29, '#ff4a2e'); o.en(0, 0, .09); neon(o, '#ffb43a', [[-.76, .36], [.76, .36]], { recto: true, r: .013 }); neon(o, '#ffb43a', [[-.76, -.2], [.76, -.2]], { recto: true, r: .013 }); o.fuera(2);
  // Marcos dorados de los fundadores (la pintura va en murales.js) y su luz de cuadro.
  for (const [x, z, g, w, h, cy] of RETRATOS) { o.en(x, cy, z, G(g)); o.color('#a5813a'); for (const s of [-1, 1]) { o.caja('bronce', 0, s * (h / 2 + .045) - .05, .04, w + .24, .1, .07, .02); o.caja('bronce', s * (w / 2 + .045), -h / 2 - .05, .04, .1, h + .1, .07, .02); } o.color('#6d5324'); for (const s of [-1, 1]) for (const t of [-1, 1]) o.esfera('bronce', s * (w / 2 + .05), t * (h / 2 + .05), .07, .07, { rz: .03, lados: 12 }); o.color('#3b2a1a'); o.caja('madera', 0, -h / 2, .008, w, h, .012, .001); o.color(LATON); o.cano('bronce', [[0, h / 2 + .06, .05], [0, h / 2 + .22, .1], [0, h / 2 + .2, .22]], .012, { lados: 6 }); o.cil('bronce', 0, h / 2 + .18, .23, .035, .46, { eje: 'x', lados: 12 }); o.color('#ffc98a'); o.cil('brilloE', 0, h / 2 + .16, .23, .022, .4, { eje: 'x', lados: 8 }); o.fuera().color(null); }
  // Casillero de llaves y timbres de servicio detrás del mesón, en el pilar.
  o.en(-6.6, 1.35, 8.2 + .36); caja(o, 'madera', '#4a3020', 0, 0, .03, .5, .72, .07, .01); for (let k = 0; k < 12; k++) { const x = -.17 + (k % 4) * .115, yy = .56 - (k / 4 | 0) * .21; o.color('#1a120b'); o.caja('goma', x, yy - .07, .068, .09, .16, .006, .001); if (k % 3 !== 1) { o.color(LATON); o.caja('bronce', x, yy - .02, .078, .012, .08, .006, .001); o.aro('bronce', x, yy + .05, .078, .02, .005, { eje: 'z', lados: 8 }); } } o.fuera();
  // Cortina de felpa recogida a los lados de la puerta de la incubadora.
  for (const s of [-1, 1]) { o.en(-4.5 + s * 1.86, 0, c + .1); o.color('#6d1f1a'); const n = 7, p = [], q = [], t = [], A = [[0, .30], [.9, .30], [1.35, .17], [1.9, .26], [2.95, .34]]; for (const [yy, w] of A) for (let k = 0; k <= n * 2; k++) { p.push((k / n - 1) * w, yy, (k % 2 ? .07 : 0)); q.push(k % 2 ? .5 : -.5, 0, .85); } for (let a = 0; a < A.length - 1; a++) for (let k = 0; k < n * 2; k++) { const e = a * (n * 2 + 1) + k, f = e + n * 2 + 1; t.push(e, e + 1, f + 1, e, f + 1, f); } o.mete('n_felpa', p, q, t); o.color('#c39a48'); o.cano('bronce', [[-.18, 1.36, .02], [0, 1.3, .12], [.18, 1.36, .02]], .02, { lados: 6 }); o.fuera(); }
  o.color(LATON); o.cano('bronce', [[-6.75, 3.0, c + .12], [-2.25, 3.0, c + .12]], .024, { recto: true, lados: 8 }); for (const x of [-6.78, -2.22]) o.esfera('bronce', x, 3.0, c + .12, .05, { lados: 12 });
  o.color(null);
}
// Dónde va cada retrato: x, z, giro, ancho, alto, centro en y.
export const RETRATOS = [[-6.4, 11.78, 2, 1.5, 1.0, 2.25], [-11.2, .22, 0, .84, 1.1, 2.1], [-7.4, .22, 0, .84, 1.1, 2.1], [.1, 11.78, 2, .84, 1.1, 2.1]];

// ---- sala de incubación ----
export const RIEL = { x: 11.9, z0: -14.3, z1: -3.3, r: 1.3, y: 4.9 }; // por dónde giran los huevos (aire.js)
export const rielEn = (s, v) => { // s en metros a lo largo del riel → [x, z, rumbo]
  const { x: X, z0, z1, r } = RIEL, a = 2 * (X - r), b = z1 - z0 - 2 * r, q = r * P / 2, L = 2 * (a + b) + 4 * q; s = ((s % L) + L) % L;
  const T = [[a, t => [-X + r + t, z0, 0]], [q, t => { const w = t / r; return [X - r + Math.sin(w) * r, z0 + r - Math.cos(w) * r, w]; }], [b, t => [X, z0 + r + t, P / 2]], [q, t => { const w = t / r; return [X - r + Math.cos(w) * r, z1 - r + Math.sin(w) * r, P / 2 + w]; }], [a, t => [X - r - t, z1, P]], [q, t => { const w = t / r; return [-X + r - Math.sin(w) * r, z1 - r + Math.cos(w) * r, P + w]; }], [b, t => [-X, z1 - r - t, P * 1.5]], [q, t => { const w = t / r; return [-X + r - Math.cos(w) * r, z0 + r - Math.sin(w) * r, P * 1.5 + w]; }]];
  for (const [l, f] of T) { if (s <= l) return v ? L : f(s); s -= l; } return T[0][1](0);
};
export const LARGO_RIEL = rielEn(0, true);
function incubadora(o, R) {
  o.zona = 'incubadora';
  // Ventanales altos, por donde entra la luna.
  for (const [x, z, g, y, h] of [[-16 + c, -5, 1, 4.7, 2.6], [-16 + c, -12, 1, 4.9, 2.4], [16 - c, -9, 3, 6.05, 1.35], [16 - c, -3.4, 3, 6.05, 1.35], [16 - c, -14.6, 3, 6.05, 1.35]]) { o.en(x, y, z, G(g)); ventanal(o, x < 0 ? 4.4 : 3.8, h, 6, h > 2 ? 4 : 2, '#4d6ea6', { R, roto: .16 }); o.color('#6d7468'); o.caja('hormigon', 0, -.16, .1, x < 0 ? 4.8 : 4.2, .12, .26, .02); o.fuera(); }
  // Riel de reparto: los huevos recorren la sala colgados.
  { const q = []; for (let k = 0; k <= 96; k++) { const [x, z] = rielEn(LARGO_RIEL * (k % 96) / 96); q.push([x, RIEL.y, z]); } o.color('#8d9490'); o.cano('n_acero', q, .045, { recto: true, lados: 6, tramos: 200 }); o.color('#565c58'); for (let k = 0; k < 18; k++) { const [x, z] = rielEn(LARGO_RIEL * (k + .5) / 18); o.cano('metal', [[x, RIEL.y, z], [x, 7.5, z]], .014, { recto: true, lados: 5 }); o.caja('metal', x, RIEL.y - .01, z, .1, .09, .1, .01); } }
  // Colector de cobre: baja del estanque del techo a las bombas de la pasarela.
  for (const x of [-13.4, -12.9, -12.4, -11.9]) { linea(o, 'bronce', COBRE, .07, [x, 0, -.42], [x, 5.8, -.42]); } linea(o, 'bronce', COBRE, .11, [-14.4, 5.8, -.42], [-7, 5.8, -.42]); linea(o, 'bronce', COBRE, .09, [-7, 5.8, -.42], [-7, 7.9, -.42]);
  for (const [x, y] of [[-13.4, 2.3], [-12.4, 2.3], [-12.9, 2.75], [-11.9, 2.75]]) volanteV(o, x, y, -.62 + .06, .14, '#a8301f'); o.en(0, 0, -.52, P); for (const [x, y] of [[13.4, 3.2], [12.65, 3.5], [11.9, 3.2]]) manometro(o, x, y, .06, .14, x * 3); o.fuera();
  for (const s of [-1, 1]) { linea(o, 'bronce', COBRE, .055, [s * 3.6, 3.05, -19.72], [s * 3.6, 3.05, -17], [s * 10.6, 3.05, -17], [s * 10.6, 3.05, -13]); linea(o, 'pintura', '#5b7f6d', .08, [s * 2.4, 6.9, -19.6], [s * 13.6, 6.9, -19.6]); }
  // Rejilla de desagüe a lo largo del pasillo y franjas de guía hacia las salas.
  o.color('#3d4340'); for (const z of [-3.3]) for (let x = -7.6; x < 7.7; x += .8) o.caja('metal', x, .002, z, .76, .012, .34, .004); o.color('#0c0d0c'); for (let x = -7.9; x < 7.95; x += .1) o.caja('goma', x, .012, -3.3, .035, .006, .27, .001);
  o.color(null);
}

// ---- cámara fría ----
function frio(o, R) {
  o.zona = 'frio';
  const carambano = (x, y, z, l) => { const r = .018 + l * .06; o.cil('hielo', x, y - l, z, .003, l, { r2: r, lados: 7, tapas: false }); };
  o.color('#d8f0ff'); // carámbanos: en los evaporadores, los rieles, las vigas y los marcos
  for (let k = 0; k < 3; k++) for (let i = 0; i < 26; i++) carambano(-33.65 + R() * .72, 2.72, -18.15 + k * 8 + i * .092, .12 + R() ** 2 * .6);
  for (const x of [-30.5, -28.5, -25, -21.6]) for (let g = 0; g < 9; g++) { const z = -18.6 + R() * 21; for (let i = 0; i < 6; i++) carambano(x + (R() - .5) * .1, 3.73, z + i * .06, .07 + R() ** 2 * .42); }
  for (let i = 0; i < 34; i++) carambano(-26.95 + i * .087, 2.78, 3.74, .08 + R() ** 2 * .34); for (let i = 0; i < 34; i++) carambano(-16.27, 2.78, -5.95 + i * .087, .08 + R() ** 2 * .34);
  for (let g = 0; g < 16; g++) { const x = -33.6 + R() * 17.2, s = R() < .5; for (let i = 0; i < 7; i++) carambano(x + i * .07, 3.99, s ? -19.7 : 3.7, .1 + R() ** 2 * .7); }
  // Nieve amontonada contra los muros y en los rincones: baja, no estorba.
  o.color('#eaf4fb'); for (let k = 0; k < 46; k++) { const l = k % 4, u = R(); let x, z; if (l === 0) { x = -33.7 + R() * .2; z = -19.6 + u * 23; } else if (l === 1) { x = -16.4 - R() * .2; z = -19.4 + u * 23; if (z > -6.4 && z < -2.6) continue; } else if (l === 2) { z = -19.7 + R() * .2; x = -33.4 + u * 16.8; } else { z = 3.7 - R() * .2; x = -33.4 + u * 16.8; if (x > -27.4 && x < -23.6) continue; } const r = .35 + R() * .55; o.esfera('n_nieve', x, -.02, z, r, { ry: .1 + R() * .2, rz: r * (.6 + R() * .5), lados: 12 }); }
  for (const [x, z] of [[-33.6, -19.6], [-16.5, -19.5], [-33.6, 3.5], [-16.6, 3.5]]) { o.esfera('n_nieve', x, -.04, z, 1.1, { ry: .52, rz: 1, lados: 18 }); o.esfera('n_nieve', x + (x < -25 ? .7 : -.7), -.03, z + (z < 0 ? .3 : -.3), .7, { ry: .26, lados: 14 }); }
  // Serpentín escarchado y termómetro grande en el muro del oeste.
  { const p = []; for (let k = 0; k < 7; k++) { const a = k % 2 ? [-12.7, -9.4] : [-9.4, -12.7]; p.push([-33.66, 1.5 + k * .27, a[0]], [-33.66, 1.5 + k * .27, a[1]]); } o.color('#cfe2ec'); o.cano('n_acero', p, .05, { recto: true, lados: 9, tramos: 150 }); o.color('#7f8c92'); for (const z of [-12.2, -11, -9.9]) o.caja('metal', -33.72, 1.4, z, .05, 1.9, .06, .004); o.color('#f2f8fb'); for (let k = 0; k < 16; k++) o.esfera('n_nieve', -33.64, 1.52 + (k % 7) * .27, -12.6 + R() * 3.1, .09, { ry: .05, rz: .16, lados: 8 }); }
  o.en(-20.4, 2.25, -20 + c); o.color('#c9d3d6'); o.cil('pintura', 0, 0, .05, .42, .08, { eje: 'z', lados: 34 }); o.color('#eef3f2'); o.cil('carton', 0, 0, .06, .38, .08, { eje: 'z', lados: 30 }); o.color('#1c2a33'); for (let k = 0; k < 13; k++) { o.en(0, 0, .104, 0, 0, -2.3 + k * .383); o.caja('goma', 0, .27, 0, k % 3 ? .01 : .022, .08, .004, .001); o.fuera(); } o.color('#b3261c'); o.en(0, 0, .11, 0, 0, 1.9); o.caja('laca', 0, -.05, 0, .022, .3, .006, .001); o.fuera(2);
  // Cortina de tiras en las dos puertas: solo quedan las de arriba.
  for (const [x, z, g] of [[-25.5, 3.68, 0], [-16.32, -4.5, 1]]) { o.en(x, 0, z, G(g)); o.color('#8c9698'); o.caja('metal', 0, 2.66, 0, 3, .06, .05, .006); o.color('#6f93a4'); for (let k = 0; k < 14; k++) { const l = .16 + R() ** 1.5 * .5; if (R() < .2) continue; o.en(-1.4 + k * .215, 2.66, (k % 2) * .02, (R() - .5) * .2, (R() - .5) * .12); o.caja('hielo', 0, -l, 0, .2, l, .006, .001); o.fuera(); } o.fuera(); }
  o.color(null);
}

// ---- sala de máquinas ----
export const ENGRANES = [[29.2, 4.15, .78, 20, 1], [30.42, 3.58, .52, 13, -1], [28.2, 4.9, .52, 13, -1]]; // x, y, radio, dientes, sentido: giran en aire.js
function maquinas(o) {
  o.zona = 'maquinas';
  // Batería de caños en el muro del sur y del este, con llaves y relojes.
  [[4.35, .13, COBRE, 'bronce'], [4.02, .08, '#8c3b2c', 'pintura'], [4.68, .08, '#3f6d74', 'pintura']].forEach(([y, r, col, m], k) => { linea(o, m, col, r, [16.45, y, 3.56 - k * .02], [33.5, y, 3.56 - k * .02], [33.5, y, -19.4]); });
  for (const [z, y] of [[-7.6, 4.35], [-3.2, 4.35], [-10.4, 4.02]]) { linea(o, 'bronce', COBRE, .07, [33.5, y, z], [33.5, 2.55, z]); o.en(33.36, 3.1, z, -P / 2); volanteV(o, 0, 0, .1, .2, '#a8301f'); manometro(o, .02, .62, .06, .15, z); o.fuera(); }
  for (const x of [24.6, 27.7]) { linea(o, 'bronce', COBRE, .07, [x, 4.35, 3.56], [x, 2.8, 3.56]); o.en(x, 3.2, 3.44, P); volanteV(o, 0, 0, .06, .17, '#c79a2b'); manometro(o, 0, .5, .04, .13, x); o.fuera(); }
  // Tren de engranajes a la vista: placa, ejes y su reja. Los dientes giran en aire.js.
  o.en(29.3, 0, -20 + c); o.color('#33403d'); o.caja('pintura', 0, 2.95, .03, 3.3, 2.55, .05, .02); o.color('#6b7472'); for (const s of [-1, 1]) for (let k = 0; k < 6; k++) o.esfera('metal', s * 1.55, 3.1 + k * .44, .06, .028, { lados: 7 }); o.fuera(); for (const [x, y] of ENGRANES) { o.color('#9aa0a0'); o.cil('n_acero', x, y, -19.62, .07, .34, { eje: 'z', lados: 14 }); }
  // Puente grúa: riel amarillo a lo largo de la sala, carro, cadena y un motor colgado.
  const X = 29.1; o.color('#c08c1c'); for (const y of [4.98, 4.66]) o.caja('pintura', X, y, -8, .3, .045, 23.4, .006); o.caja('pintura', X, 4.7, -8, .045, .3, 23.4, .004); o.color('#17140f'); for (let z = -19; z < 3.4; z += 1.5) o.caja('goma', X - .024, 4.72, z, .004, .24, .3, .001);
  o.en(X, 0, -9.7); o.color('#8f2f22'); o.caja('pintura', 0, 4.36, 0, .52, .26, .62, .03); o.color(FIERRO); for (const s of [-1, 1]) for (const z of [-.2, .2]) o.cil('metal', s * .11, 4.74, z, .07, .05, { eje: 'x', lados: 14 }); for (let y = 4.34, i = 0; y > 3.25; y -= .085, i++) { o.en(0, y, 0, i % 2 ? P / 2 : 0); o.aro('metal', 0, 0, 0, .03, .01, { eje: 'z', lados: 8 }); o.fuera(); } o.color('#c08c1c'); o.caja('pintura', 0, 3.02, 0, .16, .24, .12, .03); o.color('#8d9494'); o.cano('n_acero', [[0, 3.02, 0], [0, 2.9, 0], [.1, 2.8, 0], [.04, 2.68, 0], [-.09, 2.72, 0]], .026, { lados: 8 }); o.color('#17140f'); o.cano('goma', [[.26, 4.4, .2], [.34, 3.2, .3], [.3, 1.9, .3]], .014, { lados: 5 }); o.color('#c08c1c'); o.caja('pintura', .3, 1.62, .3, .09, .3, .07, .015); o.fuera();
  // Planchas de piso alrededor de cada máquina, con su canto amarillo.
  const plancha = (x, z, w, d) => { o.color('#8b9092'); o.caja('n_rombo', x, .001, z, w, .014, d, .004); o.color('#c49a1e'); for (const s of [-1, 1]) { o.caja('pintura', x, .002, z + s * (d / 2 - .05), w, .015, .09, .002); o.caja('pintura', x + s * (w / 2 - .05), .002, z, .09, .015, d - .1, .002); } };
  plancha(23, -2.4, 5.8, 3.6); plancha(28.4, -9.6, 3.6, 5.8); plancha(24, -15.2, 4, 4); plancha(23.4, -9.4, 4.2, 2.7);
  // Cables gruesos por el piso y bandejas de cable por el techo.
  o.color('#1a1714'); o.cano('goma', [[25.4, .04, -2.8], [27, .035, -4], [27.4, .035, -6.4], [28, .04, -6.8]], .035, { lados: 6 }); o.cano('goma', [[30.1, .04, -11.2], [31.2, .035, -14], [31, .035, -17], [30.2, .04, -19]], .035, { lados: 6 }); o.color('#6b7070'); for (let z = -19.4; z < 3.4; z += .5) o.caja('metal', 18.2, 4.9, z, .5, .02, .04, .003); for (const s of [-.25, .25]) o.caja('metal', 18.2 + s, 4.88, -8, .03, .09, 23.2, .004); o.color('#14120f'); for (const x of [-.14, -.03, .08, .16]) o.cano('goma', cuelga(o, [18.2 + x, 4.96, -19.4], [18.2 + x, 4.96, 3.3], 0, 4), .03, { recto: true, lados: 5, tramos: 4 });
  o.color(null);
}

// ---- laboratorio ----
function laboratorio(o, R) {
  o.zona = 'laboratorio';
  // El suero corre por tubos de vidrio, de los tanques a cada experimento.
  const suero = (col, ...p) => { o.color(col); o.cano('brilloS', p, .034, { recto: true, lados: 7 }); o.color('#dff5e8'); o.cano('vidrio', p, .075, { recto: true, lados: 10 }); o.color(LATON); for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], e = Math.abs(a[0] - b[0]) > .01 ? 'x' : Math.abs(a[1] - b[1]) > .01 ? 'y' : 'z', l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), n = Math.max(1, Math.round(l / 1.9)); for (let k = 0; k <= n; k++) { const t = k / n; o.aro('bronce', a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, .082, .018, { eje: e, lados: 14 }); } } };
  suero('#5cff9a', [-14.8, 2.4, -29.2], [-14.8, 3.42, -29.2], [-14.8, 3.42, -31.4], [-5.7, 3.42, -31.4], [-5.7, 3.42, -33.2], [-5.7, 1.7, -33.2]); suero('#5cff9a', [-5.7, 3.42, -31.4], [2.2, 3.42, -31.4], [2.2, 3.42, -25], [2.2, 1.15, -25]); suero('#a77bff', [2.2, 3.42, -28.2], [10, 3.42, -28.2], [10, 3.42, -26.9], [10, 2.5, -26.9]); suero('#5cff9a', [9, 2.4, -21.2], [9, 3.42, -21.2], [9, 3.42, -23.7], [10, 3.42, -23.7], [10, 2.5, -23.9]); suero('#5cff9a', [11.2, 2.4, -21.2], [11.2, 3.42, -21.2], [15.3, 3.42, -21.2], [15.3, 3.42, -33.6], [15.3, 2.4, -33.6]);
  o.color('#171a19'); for (const x of [-14.8, 2.2, 15.3]) for (const z of [-31.4, -28.2]) o.cano('metal', [[x, 3.5, z], [x, 3.98, z]], .008, { recto: true, lados: 4 });
  // Negatoscopio: la radiografía va encima, en murales.js.
  for (const [x, y, z, g, w, h] of [RADIO]) { o.en(x, y, z, G(g)); o.color('#5f6b68'); o.caja('pintura', 0, -h / 2 - .07, .05, w + .14, h + .14, .1, .02); o.color('#d6f2ff'); o.caja('brilloS', 0, -h / 2, .098, w, h, .01, .001); o.color('#c3ccc9'); for (const s of [-1, 1]) o.caja('n_acero', 0, s * h / 2 - .015, .11, w, .03, .02, .004); o.fuera(); }
  // Repisa de especímenes: frascos con algo adentro que no terminó de crecer.
  for (const [x, z, g, n] of [[-12.4, -20 - c, 2, 6], [13.2, -20 - c, 2, 5]]) { o.en(x, 0, z, G(g)); const w = n * .34 + .2; for (const y of [1.52, 2.14]) { o.color('#9dffc4'); o.caja('brilloS', 0, y + .44, .03, w - .1, .025, .02, .002); o.color('#6d7775'); o.caja('n_acero', 0, y, .16, w, .03, .32, .005); for (const s of [-1, 1]) o.caja('metal', s * (w / 2 - .1), y - .2, .05, .03, .2, .06, .004); for (let k = 0; k < n; k++) { const a = -w / 2 + .27 + k * .34, h = .3 + R() * .1, v = R() < .5 ? '#8dffb0' : '#ffd27a'; o.color('#d5efe2'); o.cil('vidrio', a, y + .03, .16, .11, h, { lados: 16 }); o.color(v); o.cil('brilloL', a, y + .035, .16, .05, .02, { lados: 12 }); o.color(R() < .4 ? '#d9a08a' : '#e6dcc4'); o.esfera('mojado', a, y + .03 + h * .48, .16, .055, { ry: .075, lados: 10 }); if (R() < .5) o.esfera('mojado', a + .03, y + .03 + h * .7, .17, .032, { lados: 8 }); o.color('#1d1f1f'); o.cil('goma', a, y + .03 + h, .16, .112, .035, { lados: 16 }); } } o.fuera(); }
  // Biombo de tela contra el muro y focos de cirugía apagados.
  o.color('#d9e4df'); for (const [x, z, g] of [[-15.5, -22.9, .12], [-15.42, -21.9, -.12]]) { o.en(x, 0, z, P / 2 + g); o.color('#9aa5a2'); for (const s of [-.46, .46]) o.cano('n_acero', [[s, .04, 0], [s, 1.8, 0]], .016, { recto: true, lados: 6 }); for (const y of [.22, 1.78]) o.cano('n_acero', [[-.46, y, 0], [.46, y, 0]], .012, { recto: true, lados: 6 }); o.color('#cfdcd5'); o.caja('hoja', 0, .24, 0, .9, 1.52, .012, .001); o.fuera(); }
  // Zócalo de acero y desagües en el piso, donde lavaban.
  o.color('#8f9a97'); for (const [x, z] of [[-4.4, -31.7], [-9.4, -24.8], [6.6, -24.4]]) { o.cil('n_acero', x, .001, z, .2, .008, { lados: 24 }); o.color('#0c0f0e'); for (let k = 0; k < 8; k++) { const a = k / 8 * P * 2; o.cil('goma', x + Math.cos(a) * .12, .008, z + Math.sin(a) * .12, .022, .002, { lados: 8 }); } o.color('#8f9a97'); }
  o.color(null);
}
export const RADIO = [15.78, 1.85, -26.65, 3, 1.7, 1.16];

// ---- patio del silo ----
function silo(o, R) {
  o.zona = 'silo';
  // Girasoles secos al pie de los muros: miran al que entra.
  const girasol = (x, z, g, h) => { o.en(x, 0, z, g, .05, (R() - .5) * .16); o.color('#6f6a3a'); o.cano('paja', [[0, 0, 0], [.02, h * .55, .02], [0, h, .05], [0, h + .04, .16]], .018, { lados: 5 }); for (let k = 0; k < 5; k++) { const a = R() * 6, y = h * (.25 + k * .13); o.en(0, y, 0, a, .9); o.color(['#5f6a35', '#7a7040', '#4f5a30'][k % 3]); o.mete('hoja', [-.1, .13, .01, 0, 0, 0, .1, .13, .01, .05, .26, -.02, 0, .36, -.08, -.05, .26, -.02], [-.3, .4, .9, 0, .4, .9, .3, .4, .9, .2, .5, .8, 0, .6, .8, -.2, .5, .8], [0, 1, 2, 0, 2, 3, 0, 3, 5, 5, 3, 4]); o.fuera(); } o.en(0, h, .18, 0, .35); o.color('#3b2817'); o.cil('paja', 0, 0, 0, .13, .05, { eje: 'z', lados: 16 }); o.color('#c98f1f'); for (let k = 0; k < 26; k++) { o.color(['#c98f1f', '#b87a1a', '#dba63a'][k % 3]); o.en(0, 0, .02 - (k % 2) * .012, 0, 0, k / 26 * P * 2 + R() * .12); o.mete('hoja', [-.03, .11, 0, .03, .11, 0, (R() - .5) * .04, .2 + R() * .08, .05 - R() * .12], [0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 1, 2]); o.fuera(); } o.fuera(2); };
  for (const [x, z, g] of [[24.4, -37.6, 0], [25.1, -37.5, .3], [25.9, -37.6, -.2], [23.7, -37.55, .1], [30.3, -37.6, 0], [31, -37.5, .4], [33.7, -36.1, -1.6], [33.6, -35.3, -1.4], [33.65, -32.4, -1.6], [16.4, -36, 1.5], [16.45, -31.9 - 3, 1.6], [18.6, -20.4, 3.1], [19.4, -20.45, 2.9]]) girasol(x, z, g, 1.35 + R() * .5);
  // La huerta del espantapájaros: surcos, repollos y zapallos.
  for (let f = 0; f < 3; f++) { const z = -34.6 - f * .75; o.color('#5a4634'); o.esfera('n_barro', 19.9, -.02, z, 1.7, { ry: .1, rz: .22, lados: 16 }); for (let k = 0; k < 5; k++) { const x = 18.5 + k * .68 + R() * .12; if (R() < .18) continue; if (f === 1) { const s = .13 + R() * .07; o.color(['#b8622a', '#c4742c', '#a8752f'][R() * 3 | 0]); for (let j = 0; j < 7; j++) { const a = j / 7 * P * 2; o.esfera('n_felpa', x + Math.cos(a) * s * .5, .06 + s * .6, z + Math.sin(a) * s * .5, s * .62, { ry: s * .72, lados: 9 }); } o.color('#5a5a32'); o.cil('paja', x, .06 + s * 1.2, z, .018, .08, { lados: 6 }); } else { o.color('#8fa878'); o.esfera('n_felpa', x, .13, z, .1, { lados: 10 }); for (let j = 0; j < 7; j++) { o.en(x, .06, z, j * .9 + R(), .75 + R() * .3); o.color(['#6f8f5a', '#5f7f4e'][j % 2]); o.mete('hoja', [-.07, .1, 0, 0, 0, 0, .07, .1, 0, .04, .22, .03, -.04, .22, .03], [0, .4, .9, 0, .4, .9, 0, .4, .9, 0, .4, .9, 0, .4, .9], [0, 1, 2, 0, 2, 3, 0, 3, 4]); o.fuera(); } } } }
  // Gallinas en el techo del gallinero y en el tractor.
  polla(o, 28.0, 1.72, -36.6, .6, .33, '#d8cdb8'); polla(o, 29.0, 1.72, -36.7, -.5, .3, '#6e4228');
  // Cañón de descarga del silo, con sus abrazaderas y una lona que tapa la rotura.
  linea(o, 'n_acero', '#9aa2a4', .17, [22.75, 8.4, -29], [21.2, 8.4, -29], [21.2, 5.2, -29]); o.color('#8f9a9c'); o.torno('n_acero', 21.2, 4.75, -29, [[.3, 0], [.18, .3], [.18, .48]], 20);
  o.color(null);
}

export function lugares(o) { const R = dado(9091); patio(o, R); galpon(o, R); recepcion(o); incubadora(o, R); frio(o, R); maquinas(o); laboratorio(o, R); silo(o, R); o.color(null); }
