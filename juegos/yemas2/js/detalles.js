// Los detalles que no se tocan: lo que cuelga, lo que está tirado en el piso,
// lo que creció solo. Nada de esto tiene choque (lo que estorba el paso va en
// COSAS de mapa.js), así que se puede poner donde sea menos delante de lo que
// se usa. Los rótulos y manchas pintados están en rotulos.js.

import { ZONAS, BROTES, LAMPARAS } from './mapa.js';
import { dado, huevo } from './cosas.js';
import { pasto } from './afuera.js';

const P = Math.PI, G = g => (g * P) / 2;

// ---- piezas de pared: se dibujan mirando a +z, pegadas a z = 0 ----
const PARED = {
  extintor(o) { o.color('#a3231a'); o.torno('pintura', 0, 0.9, 0.11, [[0, 0], [0.075, 0], [0.08, 0.02], [0.08, 0.38], [0.05, 0.45], [0.025, 0.47], [0.025, 0.52]], 16); o.color('#222'); o.caja('metal', 0, 1.41, 0.12, 0.04, 0.04, 0.13, 0.008); o.cano('goma', [[0.03, 1.4, 0.13], [0.12, 1.32, 0.15], [0.11, 1.1, 0.15], [0.09, 1.0, 0.15]], 0.012, { lados: 6 }); o.color('#8f8d86'); o.caja('metal', 0, 1.1, 0.02, 0.2, 0.05, 0.03, 0.004); },
  fusibles(o, R) { o.color('#5a635d'); o.caja('pintura', 0, 1.15, 0.08, 0.6, 0.8, 0.16, 0.015); o.en(-0.3, 1.15, 0.17, -1.9); o.color('#66706a'); o.caja('pintura', 0.29, 0, 0, 0.58, 0.8, 0.02, 0.006); o.fuera(); o.color('#1d1d1b'); o.caja('goma', 0, 1.2, 0.155, 0.5, 0.7, 0.012, 0.002); for (let i = 0; i < 8; i++) { o.color(R() < 0.6 ? '#d8d0ba' : '#3a2a1c'); o.cil('pintura', -0.17 + (i % 4) * 0.115, 1.42 - (i > 3 ? 0.24 : 0), 0.18, 0.036, 0.05, { eje: 'z', lados: 10 }); } o.color('#22201d'); for (const x of [-0.15, 0.05, 0.2]) o.cano('goma', [[x, 1.95, 0.06], [x + 0.03, 2.4, 0.05], [x, 3.0, 0.04]], 0.018, { lados: 5 }); },
  repisa(o, R) { for (const y of [1.35, 1.85]) { o.color('#6b4c31'); o.caja('madera', 0, y, 0.14, 1.5, 0.035, 0.27, 0.006); o.color('#3a3630'); for (const x of [-0.6, 0.6]) o.caja('metal', x, y - 0.16, 0.05, 0.025, 0.16, 0.05, 0.003); for (let x = -0.66; x < 0.68; x += 0.13 + R() * 0.1) { const k = R(); if (k < 0.35) { o.color(['#7c5a2a', '#3d5c3e', '#5b2d22'][R() * 3 | 0]); o.torno('vidrio', x, y + 0.035, 0.14, [[0, 0], [0.036, 0], [0.036, 0.13], [0.014, 0.18], [0.014, 0.24]], 10); } else if (k < 0.7) { o.color(['#8a3a28', '#c0a35a', '#4a6a66', '#d2c8a8'][R() * 4 | 0]); o.cil('pintura', x, y + 0.035, 0.14, 0.045, 0.11 + R() * 0.05, { lados: 12 }); } else if (k < 0.85) huevo(o, x, y + 0.1, 0.14, 0.05, '#d9c3a2', 0, 1.4, R()); } } },
  corcho(o, R) { o.color('#5a3f28'); o.caja('madera', 0, 1.15, 0.025, 1.7, 1.05, 0.05, 0.01); o.color('#a8814f'); o.caja('carton', 0, 1.2, 0.04, 1.58, 0.94, 0.03, 0.004); for (let i = 0; i < 11; i++) { const x = -0.66 + R() * 1.3, y = 1.36 + R() * 0.62; o.en(x, y, 0.057 + i * 0.0012, 0, 0, R() * 0.3 - 0.15); o.color(['#ddd6c0', '#e8dfc4', '#c9d0c4', '#d9c08a'][R() * 4 | 0]); o.caja('carton', 0, -0.1, 0, 0.13 + R() * 0.09, 0.2, 0.002, 0.0005); o.color('#9a2a1c'); o.esfera('pintura', 0, 0.08, 0.008, 0.01, { lados: 6 }); o.fuera(); } o.color('#8a1c12'); o.cano('goma', [[-0.5, 1.9, 0.075], [0.1, 1.5, 0.075], [0.55, 1.85, 0.075], [0.2, 1.35, 0.075]], 0.003, { recto: true, lados: 3 }); },
  pizarra(o) { o.color('#4d3522'); o.caja('madera', 0, 1.0, 0.025, 2.6, 1.3, 0.05, 0.012); o.color('#1d2a25'); o.caja('goma', 0, 1.06, 0.045, 2.46, 1.18, 0.02, 0.002); o.color('#d6d2c2'); const L = (...p) => o.cano('carton', p.map(([x, y]) => [x, y, 0.058]), 0.004, { recto: true, lados: 3 }); for (let k = 0; k < 3; k++) { const x = -0.8 + k * 0.62, s = 0.13 + k * 0.05, q = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * P * 2; q.push([x + Math.cos(a) * s * (1 - 0.18 * Math.sin(a)), 1.72 + Math.sin(a) * s * 1.25]); } L(...q); if (k < 2) L([x + 0.22, 1.72], [x + 0.36, 1.72], [x + 0.31, 1.76]); } for (let k = 0; k < 4; k++) L([-1.0, 1.42 - k * 0.075], [-0.2 - (k % 3) * 0.17, 1.42 - k * 0.075]); L([0.25, 1.2], [0.25, 1.48], [0.25, 1.2], [1.05, 1.2]); L([0.27, 1.23], [0.45, 1.25], [0.6, 1.3], [0.74, 1.4], [0.82, 1.52]); o.color('#4d3522'); o.caja('madera', 0, 0.98, 0.09, 2.5, 0.025, 0.09, 0.004); },
  herramientas(o) { o.color('#7d6648'); o.caja('madera', 0, 1.05, 0.015, 1.7, 1, 0.03, 0.006); o.color('#8a8d8c'); for (let i = 0; i < 5; i++) { const x = -0.65 + i * 0.16; o.caja('metal', x, 1.35, 0.045, 0.03, 0.34 - i * 0.03, 0.016, 0.004); o.aro('metal', x, 1.72 - i * 0.03, 0.045, 0.034, 0.011, { eje: 'z', lados: 10 }); } o.color('#6b4a2c'); o.caja('madera', 0.32, 1.3, 0.05, 0.035, 0.42, 0.03, 0.01); o.color('#4f5354'); o.caja('metal', 0.32, 1.7, 0.05, 0.2, 0.08, 0.06, 0.012); o.color('#8a8d8c'); o.caja('metal', 0.62, 1.32, 0.04, 0.12, 0.5, 0.008, 0.002); o.color('#6b4a2c'); o.caja('madera', 0.62, 1.82, 0.045, 0.13, 0.12, 0.03, 0.01); o.color('#8f2f22'); o.cano('goma', [[-0.2, 1.2, 0.05], [0.0, 1.13, 0.05], [0.12, 1.24, 0.05], [0.0, 1.3, 0.05], [-0.16, 1.25, 0.05]], 0.018, { lados: 6, cierra: true }); },
  manguera(o) { o.color('#7a2f22'); o.aro('pintura', 0, 1.3, 0.09, 0.27, 0.03, { eje: 'z', lados: 22 }); for (let k = 0; k < 4; k++) { o.color(k % 2 ? '#3a4a34' : '#445640'); o.aro('goma', 0, 1.3, 0.06 + k * 0.035, 0.21 + (k % 2) * 0.025, 0.022, { eje: 'z', lados: 24 }); } o.color('#3a4a34'); o.cano('goma', [[0.22, 1.3, 0.1], [0.26, 0.8, 0.12], [0.18, 0.3, 0.14], [0.3, 0.03, 0.3], [0.7, 0.025, 0.42], [0.9, 0.025, 0.2]], 0.02, { lados: 6 }); },
  percha(o, R) { o.color('#5a4028'); o.caja('madera', 0, 1.62, 0.02, 1.5, 0.13, 0.04, 0.008); for (let i = 0; i < 5; i++) { const x = -0.6 + i * 0.3; o.color('#8c7a4a'); o.cano('metal', [[x, 1.68, 0.03], [x, 1.66, 0.11], [x, 1.71, 0.13]], 0.009, { lados: 5 }); if (R() < 0.6) { o.color(['#d5d0be', '#8a8f7c', '#3c4a4a'][R() * 3 | 0]); o.torno('arpillera', x, 0.78, 0.13, [[0.19, 0], [0.15, 0.4], [0.13, 0.72], [0.05, 0.9]], 9); } } },
  ventilador(o) { o.color('#7f8684'); o.caja('chapa', 0, 2.2, 0.06, 1.1, 1.1, 0.12, 0.02); o.color('#121413'); o.cil('goma', 0, 2.75, 0.12, 0.46, 0.03, { eje: 'z', lados: 26 }); o.color('#6a6f6d'); for (let k = 0; k < 4; k++) { o.en(0, 2.75, 0.15, 0, 0, k * P / 2 + 0.3); o.en(0, 0.22, 0, 0.55); o.caja('metal', 0, -0.19, 0, 0.17, 0.38, 0.012, 0.004); o.fuera(2); } o.cil('metal', 0, 2.75, 0.16, 0.07, 0.07, { eje: 'z' }); o.color('#44494a'); for (let k = 1; k < 4; k++) o.aro('metal', 0, 2.75, 0.2, k * 0.15, 0.007, { eje: 'z', lados: 22 }); },
  cristo(o) { o.color('#5b4632'); o.aro('madera', 0, 1.75, 0.04, 0.2, 0.035, { eje: 'z', lados: 18 }); for (let k = 0; k < 14; k++) { const a = k / 14 * P * 2; o.en(Math.cos(a) * 0.2, 1.75 + Math.sin(a) * 0.2, 0.05, a, 0, a); o.color(['#7a5d33', '#8c6c3c'][k % 2]); o.caja('paja', 0, -0.06, 0, 0.02, 0.13, 0.02, 0.003); o.fuera(); } },
  cuadro(o, R) { o.en(0, 1.45, 0.02, 0, 0, R() * 0.16 - 0.08); o.color('#4a3423'); o.caja('madera', 0, 0, 0, 0.62, 0.76, 0.035, 0.01); o.color('#9a8c68'); o.caja('carton', 0, 0.06, 0.018, 0.5, 0.64, 0.004, 0.001); huevo(o, 0, 0.36, 0.024, 0.11, '#6b5b40'); o.color('#33291c'); o.caja('carton', 0, 0.1, 0.022, 0.34, 0.12, 0.004, 0.001); o.fuera(); },
  foco(o) { o.color('#3a3f40'); o.cano('metal', [[0, 2.9, 0], [0, 3.05, 0.3], [0, 2.95, 0.42]], 0.02, { lados: 6 }); o.torno('metal', 0, 2.72, 0.42, [[0.2, 0], [0.18, 0.05], [0.06, 0.18], [0, 0.2]], 18); o.color('#4a4a44'); o.esfera('cascara', 0, 2.76, 0.42, 0.05, { lados: 8 }); },
  canaleta(o) { o.color('#6d6559'); o.cano('oxido', [[0, 0.12, 0.16], [0, 0.3, 0.09], [0, 4.5, 0.09]], 0.055, { recto: true, lados: 8 }); for (const y of [0.9, 2.3, 3.8]) o.caja('oxido', 0, y, 0.05, 0.17, 0.04, 0.1, 0.004); },
  casita(o) { o.color('#8a6a42'); o.caja('madera', 0, 1.9, 0.12, 0.26, 0.3, 0.22, 0.008); o.color('#5a2a20'); for (const s of [-1, 1]) { o.en(s * 0.075, 2.25, 0.12, 0, 0, -s * 0.75); o.caja('madera', 0, 0, 0, 0.24, 0.02, 0.28, 0.003); o.fuera(); } o.color('#15100b'); o.cil('goma', 0, 2.06, 0.235, 0.045, 0.01, { eje: 'z', lados: 12 }); },
};
// [qué, x, z, giro]. z y x son la cara del muro.
const c = 0.21;
const EN_PARED = [
  // patio
  ['canaleta', -11.4, 12 + c, 0], ['canaleta', 14.6, 12 + c, 0], ['fusibles', -1.2, 12 + c, 0], ['manguera', 9.4, 12 + c, 0], ['foco', 5.5, 12 + c, 0], ['foco', -4, 12 + c, 0], ['cristo', 1.4, 12 + c, 0], ['canaleta', -16 + c, 18.8, 1], ['herramientas', -16 + c, 24.6, 1], ['casita', -16 + c, 30.4, 1], ['extintor', 16 - c, 18.9, 3], ['casita', 16 - c, 28.6, 3],
  // galpón
  ['herramientas', -34 + c, 19.6, 1], ['repisa', -34 + c, 14, 1], ['ventilador', -34 + c, 27.4, 1], ['ventilador', -29.8, 30 - c, 2], ['percha', -19, 30 - c, 2], ['manguera', -16 - c, 11.4, 3], ['extintor', -16 - c, 19.1, 3], ['ventilador', -31, 4 + c, 0], ['cristo', -22.7, 4 + c, 0], ['fusibles', -16 - c, 27.4, 3],
  // recepción
  ['corcho', -13.8, c, 0], ['cuadro', -11.2, c, 0], ['cuadro', -7.4, c, 0], ['percha', 14.1, c, 0], ['corcho', 2.6, 12 - c, 2], ['cuadro', -3.2, 12 - c, 2], ['cuadro', -4.1, 12 - c, 2], ['cuadro', 0.1, 12 - c, 2], ['extintor', 7.7, 12 - c, 2], ['fusibles', -16 + c, 4.6, 1], ['cuadro', -16 + c, 2.6, 1], ['repisa', 1.2, c, 0], ['cuadro', 3.6, c, 0],
  // incubación
  ['fusibles', -16 + c, -7.2, 1], ['extintor', -1.9 - 5.6, -c, 2], ['manguera', 12.6, -c, 2], ['herramientas', 3, -c, 2], ['ventilador', -16 + c, -10, 1], ['ventilador', 16 - c, -10, 3], ['percha', -13.2, -c, 2], ['corcho', 6.3, -c, 2],
  // cámara fría
  ['extintor', -16 - c, -1.4, 3], ['fusibles', -34 + c, -5, 1], ['percha', -28.6, 4 - c, 2], ['ventilador', -18.4, 4 - c, 2], ['manguera', -34 + c, -17, 1],
  // máquinas
  ['fusibles', 23, -20 + c, 0], ['herramientas', 16 + c, -9.4, 1], ['extintor', 16 + c, -4, 1], ['manguera', 34 - c, -17.2, 3], ['ventilador', 34 - c, -5.2, 3], ['repisa', 34 - c, 1.9, 3], ['foco', 28.6, 4 - c, 2], ['cuadro', 24.6, 4 - c, 2],
  // laboratorio
  ['pizarra', -1.6 - 1.6, -20 - c, 2], ['corcho', -16 + c, -22, 1], ['pizarra', -16 + c, -29.4, 1], ['cuadro', 16 - c, -26.2, 3], ['cuadro', 16 - c, -27.1, 3], ['fusibles', 16 - c, -34, 3], ['extintor', 16 - c, -28.4, 3], ['repisa', -8.6, -38 + c, 0], ['percha', 2.8, -20 - c, 2],
  // silo
  ['canaleta', 16 + c, -21, 1], ['canaleta', 33, -20 - c, 2], ['manguera', 28.2, -20 - c, 2], ['foco', 16 + c, -34, 1], ['fusibles', 16 + c, -27, 1], ['casita', 34 - c, -33, 3], ['extintor', 23.2, -20 - c, 2], ['herramientas', 20, -20 - c, 2],
];

// ---- cosas de cielo raso ----
function cuelgan(o, R, k) {
  const aspas = (zona, x, y, z, g) => { o.zona = zona; o.en(x, y, z, g).color('#4b4138'); o.cil('metal', 0, 0, 0, 0.12, 0.16, { lados: 14 }); o.cano('metal', [[0, 0.1, 0], [0, 0.62, 0]], 0.018, { recto: true, lados: 6 }); for (let i = 0; i < 4; i++) { o.en(0, 0.04, 0, i * P / 2); o.color('#5d432c'); o.en(0.52, 0, 0, 0, 0.16, i === 2 ? -0.5 : 0); o.caja('madera', 0, 0, 0, 0.8, 0.014, 0.16, 0.004); o.fuera(2); } o.fuera(); };
  aspas('recepcion', -5, 2.98, 5.6, 0.4); aspas('recepcion', 5.6, 2.98, 4.2, 1.1); aspas('laboratorio', -4.5, 3.36, -34, 0.2);
  // cadenas con gancho
  const cadena = (zona, x, y0, y1, z, gancho = true) => { o.zona = zona; o.color('#4a463f'); for (let y = y1, i = 0; y > y0; y -= 0.075, i++) { o.en(x, y, z, i % 2 ? P / 2 : 0); o.aro('metal', 0, 0, 0, 0.026, 0.008, { eje: 'z', lados: 7 }); o.fuera(); } if (gancho) o.cano('metal', [[x, y0, z], [x + 0.07, y0 - 0.09, z], [x + 0.02, y0 - 0.2, z], [x - 0.08, y0 - 0.14, z]], 0.014, { lados: 6 }); };
  for (const [x, y, z] of [[21, 3.0, -4.6], [27.6, 2.7, -13.6], [30.8, 3.1, -6.2]]) cadena('maquinas', x, y, 5.5, z); for (const [x, y, z] of [[-12.6, 4.6, -5], [12.6, 5, -12.8], [-3, 5.6, -3]]) cadena('incubadora', x, y, 7.5, z); for (const [x, z] of [[-29.6, 9.4], [-20.4, 22.4]]) cadena('galpon', x, 3, 4.4, z);
  // cables que cuelgan de los techos rotos
  for (const [zona, y] of [['recepcion', 3.58], ['laboratorio', 3.98], ['incubadora', 7.4], ['maquinas', 5.1], ['galpon', 4.6]]) { const q = ZONAS[zona]; o.zona = zona; for (let i = 0; i < 6 * k; i++) { const x = q.x0 + 2 + R() * (q.x1 - q.x0 - 4), z = q.z0 + 1.5 + R() * (q.z1 - q.z0 - 3), l = 0.4 + R() * 0.9, a = R() * 6; o.color(R() < 0.3 ? '#5a1c14' : '#14130f'); o.cano('goma', [[x, y, z], [x + Math.cos(a) * 0.05, y - l * 0.5, z + Math.sin(a) * 0.05], [x + Math.cos(a) * 0.2, y - l, z + Math.sin(a) * 0.2]], 0.008, { lados: 4, tramos: 6 }); } }
  // telarañas en las esquinas altas: unos pocos hilos
  for (const [zona, y] of [['recepcion', 3.5], ['laboratorio', 3.9], ['frio', 3.9], ['galpon', 4.3], ['maquinas', 5.4]]) { const q = ZONAS[zona]; o.zona = zona; o.color('#8b8d8a'); for (const [x, z, a, b] of [[q.x0 + 0.22, q.z0 + 0.22, 1, 1], [q.x1 - 0.22, q.z0 + 0.22, -1, 1], [q.x1 - 0.22, q.z1 - 0.22, -1, -1], [q.x0 + 0.22, q.z1 - 0.22, 1, -1]]) { const L = 0.55 + R() * 0.45; for (let i = 1; i <= 4; i++) { const t = L * i / 4; o.cano('arpillera', [[x + a * t, y, z], [x + a * t * 0.42, y - t * 0.42, z + b * t * 0.42], [x, y, z + b * t]], 0.0022, { lados: 3, tramos: 4 }); } o.cano('arpillera', [[x, y, z], [x + a * L * 0.42, y - L * 0.42, z + b * L * 0.42]], 0.0022, { recto: true, lados: 3 }); } }
}

// ---- lo tirado en el piso ----
const TIRADO = {
  pluma(o, R) { o.color(['#d8d2c2', '#b9ab93', '#8a7760'][R() * 3 | 0]); const l = 0.05 + R() * 0.06, w = l * 0.24; o.mete('carton', [-l, 0.006, 0, 0, 0.012, w, l, 0.006, 0, 0, 0.012, -w], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 1, 2, 0, 2, 3]); },
  roto(o, R) { // un huevo quebrado con su yema
    o.color('#d3caa8'); o.cil('hielo', 0, 0.002, 0, 0.1 + R() * 0.06, 0.004, { lados: 12 }); o.color('#d08a18'); o.esfera('mojado', 0.02, 0.012, 0.01, 0.04, { ry: 0.017, lados: 10 }); for (const s of [-1, 1]) { o.en(s * 0.09, 0.03, R() * 0.1 - 0.05, R() * 6, 0, s * 0.9); o.color(R() < 0.5 ? '#d9b48c' : '#e6dac4'); o.torno('cascara', 0, 0, 0, [[0.005, -0.04], [0.032, -0.028], [0.042, 0], [0.04, 0.018]], 9); o.torno('cascara', 0, 0, 0, [[0.038, 0.018], [0.04, 0], [0.03, -0.027], [0.004, -0.038]], 9); o.fuera(); } },
  papel(o, R) { o.color(['#d8d0ba', '#cfc4a4', '#c3c8bc'][R() * 3 | 0]); o.caja('carton', 0, 0.002 + R() * 0.004, 0, 0.21, 0.002, 0.297, 0.0005); },
  tabla(o, R) { o.color(['#6b4c33', '#7a5a3c', '#54402e'][R() * 3 | 0]); o.en(0, 0.005, 0, 0, 0, R() * 0.05); o.caja('madera', 0, 0, 0, 0.5 + R() * 0.9, 0.025, 0.12, 0.004); o.fuera(); },
  escombro(o, R) { for (let i = 0; i < 5; i++) { const s = 0.03 + R() * 0.08; o.en(R() * 0.5 - 0.25, 0, R() * 0.5 - 0.25, R() * 6, R() * 0.6, R() * 0.6); o.color(R() < 0.5 ? '#8a5040' : '#9a948a'); o.caja('hormigon', 0, -s * 0.2, 0, s * 1.6, s, s, 0.008); o.fuera(); } },
  vidrio(o, R) { o.color(null); const p = [], q = [], i = []; for (let k = 0; k < 8; k++) { const x = R() * 0.6 - 0.3, z = R() * 0.6 - 0.3, s = 0.02 + R() * 0.05, a = R() * 6, b = p.length / 3; for (let j = 0; j < 3; j++) { p.push(x + Math.cos(a + j * 2.1) * s, 0.008 + R() * 0.01, z + Math.sin(a + j * 2.1) * s * (0.4 + R())); q.push(0, 1, 0); } i.push(b, b + 2, b + 1); } o.mete('vidrio', p, q, i); },
  hojas(o, R) { for (let k = 0; k < 6; k++) { const x = R() * 0.7 - 0.35, z = R() * 0.7 - 0.35, a = R() * 6, l = 0.035 + R() * 0.03; o.color(['#6b4a22', '#7d5a26', '#4f3a20'][R() * 3 | 0]); o.en(x, 0.006, z, a, R() * 0.4 - 0.2, R() * 0.4 - 0.2); o.mete('paja', [-l, 0, 0, 0, 0.008, l * 0.5, l, 0, 0, 0, 0.008, -l * 0.5], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 1, 2, 0, 2, 3]); o.fuera(); } },
  brizna(o, R) { o.color(['#b8954c', '#9c7c3e'][R() * 2 | 0]); for (let k = 0; k < 9; k++) { o.en(R() * 0.6 - 0.3, 0.006, R() * 0.6 - 0.3, R() * 6, R() * 0.2 - 0.1); o.caja('paja', 0, 0, 0, 0.007, 0.006, 0.12 + R() * 0.16, 0.001); o.fuera(); } },
  bandeja(o, R) { o.color('#a59a84'); o.caja('carton', 0, 0.004, 0, 0.3, 0.03, 0.3, 0.008); for (let i = 0; i < 9; i++) if (R() < 0.35) huevo(o, -0.1 + (i % 3) * 0.1, 0.055, -0.1 + Math.floor(i / 3) * 0.1, 0.034, R() < 0.5 ? '#d9b48c' : '#e6dac4'); else { o.color('#8d836f'); o.cil('carton', -0.1 + (i % 3) * 0.1, 0.03, -0.1 + Math.floor(i / 3) * 0.1, 0.03, 0.012, { lados: 7 }); } },
  tarro(o, R) { o.color(['#7c2f22', '#8a7a4a', '#4a5a56'][R() * 3 | 0]); o.cil('oxido', 0, 0.05, 0, 0.05, 0.13, { eje: 'x', lados: 12 }); },
  balde(o) { o.en(0, 0.13, 0, 0, 0, 1.45); o.color('#7f8482'); o.torno('chapa', 0, -0.14, 0, [[0, 0], [0.1, 0], [0.135, 0.27], [0.142, 0.28]], 16); o.torno('chapa', 0, -0.14, 0, [[0.138, 0.28], [0.13, 0.27], [0.096, 0.01], [0, 0.01]], 16); o.fuera(); },
};
const DONDE = { // cuántos de cada cosa por sala
  patio: { hojas: 22, escombro: 9, papel: 7, tabla: 7, tarro: 5, roto: 4, brizna: 8, balde: 1, pluma: 10 },
  galpon: { brizna: 30, pluma: 34, roto: 9, bandeja: 4, tabla: 6, balde: 2, papel: 3 },
  recepcion: { papel: 26, vidrio: 7, escombro: 8, tarro: 3, pluma: 6, roto: 2, tabla: 3 },
  incubadora: { roto: 14, bandeja: 8, vidrio: 12, escombro: 14, pluma: 10, papel: 7, tabla: 4, balde: 1 },
  frio: { vidrio: 5, pluma: 14, roto: 5, bandeja: 4, papel: 3 },
  maquinas: { escombro: 10, tarro: 8, tabla: 5, papel: 5, balde: 2, vidrio: 3 },
  laboratorio: { papel: 24, vidrio: 14, roto: 5, escombro: 6, tarro: 3 },
  silo: { hojas: 14, escombro: 8, tabla: 6, roto: 7, brizna: 10, pluma: 14, balde: 1 },
};
function tirado(o, cajas, R, k) {
  const bajas = cajas.filter(q => !q.soloJugador && !q.techo && q.y0 < 0.3 && q.y1 > 0.02);
  const pisa = (x, z, m) => bajas.some(q => x > q.x0 - m && x < q.x1 + m && z > q.z0 - m && z < q.z1 + m);
  for (const [zona, l] of Object.entries(DONDE)) { const q = ZONAS[zona]; o.zona = zona; for (const [que, n] of Object.entries(l)) for (let i = 0; i < Math.round(n * k); i++) {
    let x, z, v = 0; do { // lo barrido se junta contra los muros
      x = q.x0 + 0.5 + R() * (q.x1 - q.x0 - 1); z = q.z0 + 0.5 + R() * (q.z1 - q.z0 - 1); if (R() < 0.45) { if (R() < 0.5) x = R() < 0.5 ? q.x0 + 0.4 + R() * 0.8 : q.x1 - 0.4 - R() * 0.8; else z = R() < 0.5 ? q.z0 + 0.4 + R() * 0.8 : q.z1 - 0.4 - R() * 0.8; }
    } while (pisa(x, z, 0.22) && ++v < 30); if (v >= 30) continue; o.en(x, 0, z, R() * P * 2); TIRADO[que](o, R); o.fuera().color(null); } }
}

// Por dónde salen del suelo: rejilla reventada adentro, tierra removida afuera.
function brotes(o, R) {
  for (const b of BROTES) {
    o.zona = b.zona; const t = ['patio', 'silo', 'galpon'].includes(b.zona); o.en(b.x, 0, b.z, R() * 0.5 - 0.25);
    if (t) { o.color('#2c2218'); o.esfera('tierra', 0, 0, 0, 0.55, { ry: 0.05, rz: 0.5, lados: 14 }); for (let k = 0; k < 16; k++) { const a = k / 16 * P * 2 + R() * 0.3, r = 0.52 + R() * 0.24, s = 0.09 + R() * 0.13; o.color(['#5b4836', '#4a3a2b', '#6b5643'][R() * 3 | 0]); o.esfera('tierra', Math.cos(a) * r, 0, Math.sin(a) * r, s, { ry: s * 0.62, lados: 7 }); } } else {
      o.color('#0b0a09'); o.caja('goma', 0, 0.001, 0, 0.94, 0.006, 0.94, 0.001); o.color('#5a4a3a'); for (const s of [-1, 1]) { o.caja('oxido', s * 0.52, 0, 0, 0.09, 0.03, 1.12, 0.006); o.caja('oxido', 0, 0, s * 0.52, 1.12, 0.03, 0.09, 0.006); } o.color('#6a5f52'); for (let k = 0; k < 7; k++) { if (k === 2 || k === 3) continue; o.en(-0.39 + k * 0.13, 0.012, 0, 0, k > 4 ? -0.06 : 0, 0); o.caja('oxido', 0, 0, 0, 0.022, 0.022, 0.94, 0.003); o.fuera(); } o.en(0.3, 0.05, 0.42, 0.7, 0.22, 0.1); for (let k = 0; k < 3; k++) o.caja('oxido', k * 0.13, 0, 0, 0.022, 0.022, 0.7, 0.003); o.fuera(); }
    o.fuera().color(null);
  }
}
// Pasto y enredaderas donde nadie corta: al pie de los muros y en las grietas.
function verde(o, cajas, R, k) {
  const muebles = cajas.filter(q => q.cosa), tapa = (x, z) => muebles.some(q => x > q.x0 - 0.1 && x < q.x1 + 0.1 && z > q.z0 - 0.1 && z < q.z1 + 0.1);
  for (const zona of ['patio', 'silo']) { const q = ZONAS[zona]; o.zona = zona; for (let i = 0; i < 130 * k; i++) { const b = i % 5; let x = q.x0 + 0.3 + R() * (q.x1 - q.x0 - 0.6), z = q.z0 + 0.3 + R() * (q.z1 - q.z0 - 0.6); const d = 0.26 + R() ** 2 * 0.7; if (b === 0) x = q.x0 + d; else if (b === 1) x = q.x1 - d; else if (b === 2) z = q.z0 + d; else if (b === 3) z = q.z1 - d; if (tapa(x, z) || (b === 4 && R() < 0.6)) continue; pasto(o, x, z, R, { y: 0, alto: b === 4 ? 0.14 : 0.2 + R() * 0.42, hojas: 8, ancho: b === 4 ? 0.14 : 0.22 }); } }
  const hiedra = (zona, x, z, g, alto, ancho) => { o.zona = zona; o.en(x, 0, z, G(g)); const n = Math.round(230 * k), p = [], q = [], t = []; for (let i = 0; i < n; i++) { const u = R() * 2 - 1, y = R() ** 0.8 * alto * (1 - Math.abs(u) ** 1.6 * (0.35 + 0.5 * R())), a = R() * 6, s = 0.05 + R() * 0.075, X = u * ancho * (0.6 + 0.4 * Math.sin(y * 2 + 1)), Z = 0.02 + R() * 0.09, b = p.length / 3; for (const [c1, s1] of [[1, 0], [-0.3, 0.8], [-0.9, 0], [-0.3, -0.8]]) { p.push(X + (Math.cos(a) * c1 - Math.sin(a) * s1) * s, y + (Math.sin(a) * c1 + Math.cos(a) * s1) * s, Z + s1 * 0.03); q.push(R() * 0.5 - 0.25, 0.25, 0.92); } t.push(b, b + 1, b + 2, b, b + 2, b + 3); } o.color(['#5d7a48', '#6d8449'][R() * 2 | 0]); o.mete('arpillera', p, q, t); o.color('#33291e'); for (let i = 0; i < 4; i++) { const u = (R() - 0.5) * ancho; o.cano('madera', [[u, 0, 0.03], [u + R() * 0.3 - 0.15, alto * 0.35, 0.03], [u + R() * 0.6 - 0.3, alto * 0.72, 0.03]], 0.014, { lados: 4, tramos: 6 }); } o.fuera().color(null); };
  hiedra('patio', -14.1, 12 + c, 0, 3.9, 1.5); hiedra('patio', 13, 12 + c, 0, 3.2, 0.9); hiedra('patio', 16 - c, 32.2, 3, 3.1, 1.2); hiedra('patio', -4.9, 34 - c, 2, 3.1, 1.0); hiedra('patio', 12.8, 34 - c, 2, 2.9, 1.6); hiedra('patio', -16 + c, 32.4, 1, 3.8, 1.1);
  hiedra('silo', 31.4, -38 + c, 0, 2.9, 1.3); hiedra('silo', 34 - c, -36, 3, 3.1, 1.5); hiedra('silo', 16 + c, -23.4, 1, 3.6, 1.2); hiedra('silo', 17.6, -20 - c, 2, 4.2, 1.1);
}

export function detalles(o, cajas, k = 1) {
  const R = dado(4711);
  for (const [que, x, z, g] of EN_PARED) { const n = [[0, 1], [1, 0], [0, -1], [-1, 0]][g]; o.zona = zonaEn(x + n[0] * 0.5, z + n[1] * 0.5); o.en(x, 0, z, G(g)); PARED[que](o, R); o.fuera().color(null); }
  cuelgan(o, R, k); tirado(o, cajas, R, k); brotes(o, R); verde(o, cajas, R, k);
  // Un cubresuelo y su felpudo en la recepción, y grasa seca bajo cada foco del patio.
  o.zona = 'recepcion'; o.color('#5c2b22'); o.caja('arpillera', 0.5, 0.004, 4.4, 5.4, 0.008, 2.2, 0.002); o.color('#a88a4a'); for (const s of [-1, 1]) o.caja('arpillera', 0.5, 0.0045, 4.4 + s * 0.98, 5.4, 0.009, 0.08, 0.002); o.color('#3a3126'); o.caja('arpillera', 5.5, 0.004, 10.8, 1.7, 0.014, 0.9, 0.003); o.color(null); void LAMPARAS;
}
const zonaEn = (x, z) => { for (const id in ZONAS) { const q = ZONAS[id]; if (x >= q.x0 && x < q.x1 && z >= q.z0 && z < q.z1) return id; } return ''; };
