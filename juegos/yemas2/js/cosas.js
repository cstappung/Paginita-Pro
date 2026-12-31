// Los objetos del mapa, uno por función. Cada uno se dibuja en el origen,
// apoyado en y=0 y mirando a +z, dentro de lo que `TAM` dice que tapa.
// Materiales especiales además de los de texturas.js: 'vidrio', 'brillo'
// (emite siempre), 'brilloE' (emite con la luz puesta).

import { auto as sedan } from './afuera.js';

const P = Math.PI;
// Azar fijo por objeto: el mapa es igual en todas las pantallas.
export const dado = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

const huevo = (o, x, y, z, r, c = '#e9dcc8', ry = 0, rx = 0, rz = 0) => {
  o.en(x, y, z, ry, rx, rz).color(c);
  o.torno('cascara', 0, 0, 0, [[0, -r], [r * .42, -r * .9], [r * .74, -r * .55], [r * .8, -r * .1], [r * .72, r * .35], [r * .5, r * .78], [r * .24, r * 1.02], [0, r * 1.1]], 14);
  o.color(null).fuera();
};
const pernos = (o, puntos, r = .014) => { for (const [x, y, z] of puntos) o.esfera('metal', x, y, z, r, { lados: 6 }); };
const rueda = (o, x, y, z, r, a) => {
  o.en(x, y, z).color('#23211f'); o.aro('goma', 0, 0, 0, r - a * .42, a * .5, { eje: 'x', lados: 26 });
  o.cil('goma', -a * .46, 0, 0, r * .8, a * .92, { eje: 'x', lados: 26 }); o.color('#8d8a80');
  o.cil('pintura', -a * .5, 0, 0, r * .52, a, { eje: 'x', lados: 18 }); o.color('#4a4640'); o.cil('metal', -a * .58, 0, 0, r * .2, a * 1.16, { eje: 'x', lados: 10 });
  for (let i = 0; i < 6; i++) { const t = i / 6 * P * 2; for (const s of [-1, 1]) o.esfera('metal', s * a * .52, Math.cos(t) * r * .34, Math.sin(t) * r * .34, .022, { lados: 6 }); }
  o.color(null).fuera();
};
const patas = (o, w, d, h, r = .03, mat = 'metal') => { for (const x of [-w, w]) for (const z of [-d, d]) o.caja(mat, x, 0, z, r * 2, h, r * 2, .004); };

export const DIBUJA = {
  camion(o, R) {
    // Cabina y chasis de reparto, viejo y oxidado. Mira a +z.
    o.color('#39352f'); for (const x of [-.55, .55]) o.caja('oxido', x, .55, 0, .14, .2, 6.8); o.color(null);
    for (const [z, x] of [[2.45, 1.02], [-1.9, 1.02], [-2.9, 1.02]]) for (const s of [-1, 1]) rueda(o, s * x, .5, z, .5, .32);
    o.color('#4d6b66');
    o.caja('pintura', 0, .62, 2.55, 2.3, .75, 1.7, .08); o.caja('pintura', 0, 1.36, 2.2, 2.2, .2, 1.05, .06);
    o.caja('pintura', 0, 2.3, 2.05, 2.16, .16, 1.15, .07); for (const x of [-1.03, 1.03]) { o.caja('pintura', x, 1.5, 2.62, .09, .84, .09); o.caja('pintura', x, 1.5, 1.52, .1, .84, .1); }
    o.caja('pintura', 0, 1.3, 1.5, 2.16, 1.05, .08); for (const s of [-1, 1]) { o.en(s * 1.02, .82, 2.45); o.aro('pintura', 0, 0, 0, .58, .09, { eje: 'x', arco: P, lados: 18 }); o.fuera(); }
    o.color('#2a2a2a'); o.caja('goma', 0, .9, 3.41, 1.3, .42, .03); for (let i = 0; i < 7; i++) o.caja('metal', 0, .93 + i * .055, 3.43, 1.24, .018, .02, .003);
    o.color('#6d6a63'); o.caja('metal', 0, .46, 3.5, 2.4, .2, .12, .03);
    for (const x of [-.86, .86]) { o.color('#8f8d86'); o.cil('metal', x, 1.1, 3.38, .15, .07, { eje: 'z' }); o.color(R.faro || '#ffe2a8'); o.cil('brillo', x, 1.1, 3.43, .115, .03, { eje: 'z' }); o.color(null); }
    o.caja('vidrio', 0, 1.56, 2.66, 1.96, .72, .012, .001); for (const x of [-1.03, 1.03]) o.caja('vidrio', x, 1.56, 2.07, .012, .72, 1, .001);
    // Caja de carga con toldo roto.
    o.color('#8b6b45'); o.caja('madera', 0, .8, -1.25, 2.46, .1, 5); for (const x of [-1.2, 1.2]) for (let i = 0; i < 3; i++) o.caja('madera', x, .95 + i * .27, -1.25, .05, .22, 4.95, .01);
    for (let i = 0; i < 3; i++) o.caja('madera', 0, .95 + i * .27, 1.2, 2.4, .22, .05, .01); o.color('#5d584f');
    for (const z of [-3.6, -2, -.4, 1.1]) o.cano('oxido', [[-1.2, .9, z], [-1.2, 2.3, z], [-.8, 2.86, z], [0, 2.95, z], [.8, 2.86, z], [1.2, 2.3, z], [1.2, .9, z]], .025, { lados: 6 });
    o.color('#6f6a52'); for (const [z, l] of [[-2.8, 1.62], [-1.2, 1.62]]) { for (const s of [-1, 1]) { o.en(s * 1.02, 2.6, z, 0, 0, -s * .95); o.caja('arpillera', 0, 0, 0, .75, .015, l, .004); o.fuera(); } o.caja('arpillera', 0, 2.93, z, 1.65, .015, l, .004); }
    o.color(null); for (let i = 0; i < 5; i++) { const x = -.75 + (i % 3) * .72, z = -3.1 + Math.floor(i / 3) * .8; o.en(x, .9, z, R() * .3); DIBUJA.jaba(o, R, true); o.fuera(); }
  },
  jaba(o, R, conHuevos) {
    o.color('#a07a4c'); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { o.caja('madera', 0, .02 + i * .11, s * .29, .62, .085, .018, .004); o.caja('madera', s * .31, .02 + i * .11, 0, .018, .085, .6, .004); }
    o.caja('madera', 0, 0, 0, .6, .02, .58); for (const x of [-.29, .29]) for (const z of [-.27, .27]) o.caja('madera', x, 0, z, .04, .34, .04, .004); o.color('#c9a24f'); o.caja('paja', 0, .02, 0, .56, .16, .54); o.color(null);
    if (conHuevos) for (let i = 0; i < 9; i++) huevo(o, -.18 + (i % 3) * .18 + R() * .03, .23, -.18 + Math.floor(i / 3) * .18, .075, R() < .5 ? '#d9b48c' : '#efe6d6', R() * 6, R() * .8, R() * .8);
  },
  sacos(o, R) {
    const saco = (x, y, z, g) => { o.en(x, y, z, g, 0, 0).color(['#a58d62', '#94805c', '#b39a70'][R() * 3 | 0]); o.esfera('arpillera', 0, .15, 0, .42, { ry: .165, rz: .27, lados: 14 }); for (const s of [-1, 1]) o.esfera('arpillera', s * .4, .15, 0, .08, { ry: .05, rz: .13, lados: 8 }); o.color(null).fuera(); };
    for (let k = 0; k < 4; k++) for (const z of k % 2 ? [0] : [-.27, .27]) for (let i = 0; i < 3; i++) saco((i - 1) * .7 + (k % 2 ? .1 : 0) + R() * .05, k * .23, z * (k > 1 ? .8 : 1), R() * .2 - .1 + (R() < .5 ? P : 0));
  },
  tarima(o, R) {
    o.color('#8f6f49'); for (const z of [-.5, 0, .5]) o.caja('madera', 0, .03, z, 1.18, .09, .09, .006); for (let i = 0; i < 6; i++) { o.caja('madera', -.52 + i * .208, .12, 0, .15, .025, 1.18, .004); if (i % 2) o.caja('madera', -.52 + i * .208, 0, 0, .13, .025, 1.18, .004); } o.color(null);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4; i++) { if (k && i === 3) continue; const x = i % 2 ? .29 : -.29, z = i > 1 ? .29 : -.29, g = R() * .12 - .06; o.en(x, .15 + k * .42, z, g).color('#b08d5e'); o.caja('carton', 0, 0, 0, .54, .4, .54, .008); o.color('#cdb98a'); o.caja('carton', 0, .401, 0, .07, .003, .545, .001); o.color(null).fuera(); }
  },
  barril(o, R) {
    const c = ['#5a4a36', '#3f5a55', '#6e3a2c'][R() * 3 | 0]; o.color(c);
    o.torno('oxido', 0, 0, 0, [[0, .01], [.29, .01], [.31, .03], [.31, .3], [.335, .32], [.31, .345], [.31, .62], [.335, .64], [.31, .665], [.31, .95], [.325, .97], [.325, 1], [.29, 1], [.285, .97], [0, .97]], 26); o.color('#777');
    o.cil('metal', .17, .97, .05, .035, .035, { lados: 10 }); o.color(null);
  },
  jaulas(o, R) {
    // Batería de jaulas: tres pisos de reja con ponederas vacías.
    o.color('#77736a'); for (const x of [-1.96, -.66, .66, 1.96]) for (const z of [-.5, .5]) o.caja('oxido', x, 0, z, .05, 2.18, .05, .004);
    for (let k = 0; k < 3; k++) {
      const y = .22 + k * .66; for (const z of [-.5, .5]) for (const e of [0, .54]) o.caja('oxido', 0, y + e, z, 3.95, .03, .03, .003);
      for (let i = 0; i <= 44; i++) { const x = -1.95 + i * 3.9 / 44; if (R() < .1) continue; o.caja('metal', x, y, .5, .008, .56, .008, .001); if (i % 2) o.caja('metal', x, y, -.5, .008, .56, .008, .001); if (i % 2) o.caja('metal', x, y, 0, .008, .008, 1, .001); }
      o.color('#5b564c'); o.caja('chapa', 0, y - .05, 0, 3.9, .012, 1.04, .002); o.en(0, y + .06, .6, 0, .5); o.caja('chapa', 0, 0, 0, 3.9, .1, .015, .002); o.fuera(); o.color('#b39550');
      for (let i = 0; i < 4; i++) if (R() < .75) o.esfera('paja', -1.5 + i + R() * .3, y + .03, R() * .4 - .2, .27, { ry: .07, rz: .22, lados: 9 }); o.color('#77736a');
      for (let i = 0; i < 4; i++) if (R() < .55) huevo(o, -1.6 + R() * 3.2, y + .06, .32, .055, '#e3d2b8', R() * 6, 1.4);
      o.color('#77736a');
    }
    o.color(null);
  },
  comedero(o) {
    o.color('#8a867c'); for (const s of [-1, 1]) { o.en(0, .34, s * .19, 0, s * .55); o.caja('chapa', 0, 0, 0, 4.9, .3, .02, .003); o.fuera(); } o.caja('chapa', 0, .3, 0, 4.9, .02, .2); for (const x of [-2.2, -.75, .75, 2.2]) { o.caja('oxido', x, 0, 0, .05, .32, .6, .004); }
    o.color('#c4a050'); o.caja('paja', 0, .32, 0, 4.8, .1, .3, .03); o.color('#6d695f'); o.cano('oxido', [[-2.4, .66, 0], [2.4, .66, 0]], .03, { recto: true }); for (const x of [-2.4, 2.4]) o.caja('oxido', x, .3, 0, .04, .4, .04); o.color(null);
  },
  escritorio(o, R) {
    o.color('#7a5636'); o.caja('madera', 0, .72, 0, 1.8, .045, .88, .008); for (const x of [-.62, .62]) { o.caja('madera', x, 0, 0, .44, .06, .74); o.caja('madera', x, .06, 0, .48, .66, .8, .006); for (let i = 0; i < 3; i++) { o.color('#8a633f'); o.caja('madera', x, .1 + i * .205, .405, .43, .19, .02, .006); o.color('#b9a77a'); o.cil('metal', x, .19 + i * .205, .415, .016, .03, { eje: 'z', lados: 8 }); } o.color('#7a5636'); } o.color('#d8d0ba');
    for (let i = 0; i < 6; i++) { o.en(-.5 + R() * 1.1, .766 + i * .002, R() * .5 - .25, R() * 3); o.caja('carton', 0, 0, 0, .21, .002, .297, .0005); o.fuera(); }
    o.color('#2f3a34'); o.caja('pintura', .55, .766, -.12, .34, .3, .3, .03); o.color('#0d1a12'); o.caja('brilloE', .55, .82, .031, .26, .2, .004, .001); o.color('#22302b'); o.caja('pintura', .5, .766, .2, .4, .025, .15, .005);
    o.color('#93231c'); o.torno('pintura', -.65, .766, .22, [[0, 0], [.04, 0], [.045, .01], [.045, .1], [.04, .1], [.038, .015], [0, .012]], 14); o.color(null);
  },
  mostrador(o) {
    o.color('#6b4a30'); o.caja('madera', 0, 0, .3, 4.9, 1.02, .06); for (let i = 0; i < 9; i++) { o.color(i % 2 ? '#7a5638' : '#6f4d32'); o.caja('madera', -2.18 + i * .545, .12, .345, .5, .82, .025, .01); } o.color('#4a3423'); o.caja('madera', 0, 0, .34, 4.96, .12, .04); for (const x of [-2.45, 2.45]) o.caja('madera', x, 0, -.02, .06, 1.02, .7);
    o.color('#8a5a34'); o.caja('madera', 0, 1.02, 0, 5, .06, .9, .015); o.color('#6b4a30'); o.caja('madera', 0, .5, -.1, 4.8, .03, .6);
    o.color('#b08d3f'); o.torno('metal', -1.7, 1.08, .15, [[0, 0], [.07, 0], [.07, .012], [.055, .04], [.02, .06], [0, .062]], 16); o.color('#d8d0ba'); o.en(.9, 1.082, .1, .3); o.caja('carton', 0, 0, 0, .42, .03, .3, .003); o.fuera(); o.color('#2b2b2b'); o.caja('goma', 1.75, 1.08, -.05, .24, .07, .2, .015); o.cano('goma', [[1.65, 1.17, .02], [1.75, 1.2, .02], [1.85, 1.17, .02]], .02, { lados: 8 }); o.color(null);
  },
  banca(o) {
    o.color('#6c4c31'); for (let i = 0; i < 4; i++) o.caja('madera', 0, .46, -.21 + i * .14, 2.18, .035, .12, .008); o.color('#3a3835'); for (const x of [-.85, .85]) { o.caja('metal', x, 0, 0, .06, .46, .5); o.caja('metal', x, .02, 0, .1, .03, .58); } o.color(null);
  },
  archivador(o, R) {
    for (let k = 0; k < 3; k++) { const x = -.53 + k * .53, c = k === 1 ? '#5e6b62' : '#6a756c'; o.color(c); o.caja('pintura', x, 0, -.02, .51, 1.38, .54, .008); for (let i = 0; i < 4; i++) { const a = R() < .2 ? .16 : 0; o.color(c); o.caja('pintura', x, .04 + i * .335, .255 + a / 2, .46, .31, .025 + a, .006); o.color('#b9b4a6'); o.caja('metal', x, .22 + i * .335, .275 + a, .12, .02, .02, .004); o.color('#e6ddc4'); o.caja('carton', x, .27 + i * .335, .27 + a, .1, .04, .004, .001); } } o.color(null);
  },
  incubadora(o, R) {
    // Gabinete con puertas de vidrio: bandejas de huevos y lámpara interior.
    o.color('#b9b7a6'); o.caja('pintura', 0, 0, -.55, 3.18, 2.28, .06); for (const x of [-1.57, 0, 1.57]) o.caja('pintura', x, 0, 0, .07, 2.28, 1.14); o.caja('pintura', 0, 0, 0, 3.18, .22, 1.16, .02); o.caja('pintura', 0, 2.02, 0, 3.18, .28, 1.16, .02);
    o.color('#39413c'); o.caja('pintura', 0, 2.08, .585, 3.0, .16, .02, .004); for (let i = 0; i < 4; i++) { o.color(['#ff5a3c', '#ffb02e', '#7dff8a', '#ff5a3c'][i]); o.cil('brilloE', -1.3 + i * .12, 2.16, .59, .022, .02, { eje: 'z', lados: 10 }); } o.color('#e8e0c8'); for (const x of [.8, 1.2]) o.cil('carton', x, 2.16, .59, .055, .012, { eje: 'z', lados: 18 });
    for (const c of [-.785, .785]) {
      for (let k = 0; k < 4; k++) { const y = .3 + k * .43; o.color('#96928a'); o.caja('rejilla', c, y, 0, 1.46, .02, 1.02, .003); for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) if (R() < .72) huevo(o, c - .6 + i * .2, y + .085, .33 - j * .27, .072, R() < .4 ? '#d3a980' : '#ece2d0', 0, R() * .35, R() * .35); }
      o.color('#ff9a3d'); o.cil('brilloE', c - .6, 1.99, -.2, .03, 1.2, { eje: 'x', lados: 8 });
      o.color('#8d8b80'); for (const e of [-.71, .71]) o.caja('metal', c + e, .22, .57, .06, 1.8, .035, .006); o.caja('metal', c, .22, .57, 1.46, .06, .035, .006); o.caja('metal', c, 1.96, .57, 1.46, .06, .035, .006); o.color(null); o.caja('vidrio', c, .28, .57, 1.38, 1.68, .008, .001); o.color('#222'); o.caja('metal', c + (c < 0 ? .62 : -.62), 1, .61, .03, .26, .03, .008);
    }
    o.color(null);
  },
  estante(o, R) {
    o.color('#5d655f'); for (const x of [-1.47, 1.47]) for (const z of [-.27, .27]) o.caja('metal', x, 0, z, .04, 2.2, .04, .003); for (let k = 0; k < 4; k++) { const y = .12 + k * .62; o.color('#6b736c'); o.caja('chapa', 0, y, 0, 2.96, .03, .58, .004); if (k === 3) continue;
      for (let x = -1.25; x < 1.3;) { const w = .2 + R() * .28, q = R(); if (q < .35) { o.color('#b08d5e'); o.caja('carton', x + w / 2, y + .03, R() * .1 - .05, w, .22 + R() * .2, .4, .006); } else if (q < .6) { o.color(['#7b3b2e', '#3d5c54', '#c9bfa5', '#806a34'][R() * 4 | 0]); o.cil('pintura', x + .1, y + .03, .05, .085, .24, { lados: 14 }); } else if (q < .78) { o.color('#cfd6c8'); o.cil('vidrio', x + .1, y + .03, .05, .08, .26, { lados: 14 }); o.color('#e0a030'); o.cil('cascara', x + .1, y + .035, .05, .07, .14, { lados: 12 }); } x += w + .05; } }
    o.color(null);
  },
  ganchos(o, R) {
    o.color('#8b9296'); for (const z of [0]) o.cano('metal', [[-2.2, 3.55, z], [2.2, 3.55, z]], .035, { recto: true }); for (const x of [-2, 0, 2]) o.cano('metal', [[x, 3.55, 0], [x, 4, 0]], .02, { recto: true });
    for (let i = 0; i < 6; i++) { const x = -1.9 + i * .76; o.color('#a7adb0'); o.cano('metal', [[x, 3.55, 0], [x, 3.3, 0], [x + .05, 3.2, 0], [x, 3.13, 0], [x - .06, 3.2, 0]], .011, { lados: 6 }); if (R() < .6) { o.color('#d8c9b0'); o.en(x, 2.72, 0, R() * 3); o.esfera('cascara', 0, 0, 0, .17, { ry: .3, rz: .15, lados: 12 }); for (const s of [-1, 1]) { o.esfera('cascara', s * .13, -.05, .02, .06, { ry: .17, rz: .09, lados: 8 }); o.cano('cascara', [[s * .07, .2, 0], [s * .05, .42, 0]], .028, { recto: true, lados: 7 }); } o.fuera(); } } o.color(null);
  },
  hielo(o, R) {
    for (let k = 0; k < 2; k++) for (let i = 0; i < 4 - k; i++) { o.en((i % 2 ? .4 : -.4) * (k ? .5 : 1), k * .53, (i > 1 ? .29 : -.29), R() * .1).color('#bfe0ec'); o.caja('hielo', 0, 0, 0, .76, .5, .54, .03); o.color(null).fuera(); }
  },
  generador(o) {
    o.color('#3a3d3a'); o.caja('hormigon', 0, 0, 0, 4.4, .22, 2.2, .03); o.color('#4e6a4a'); o.caja('pintura', -.8, .22, 0, 2.5, 1.25, 1.25, .06); o.color('#5a7755'); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { o.en(-1.85 + i * .42, 1.36, s * .3, 0, s * .5); o.caja('pintura', 0, 0, 0, .34, .5, .36, .04); o.fuera(); }
    o.color('#6a675f'); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) o.cano('oxido', [[-1.85 + i * .42, 1.62, s * .5], [-1.85 + i * .42, 1.72, s * .72], [-1.85 + i * .42, 1.5, s * .82]], .05, { lados: 8 }); o.cano('oxido', [[-2, 1.48, s * .84], [.4, 1.48, s * .84], [.7, 1.9, s * .5], [.7, 2.36, s * .3]], .09, { lados: 12 }); }
    o.color('#8a4a2a'); o.cil('pintura', 1.25, 1, 0, .72, 1.35, { eje: 'x', lados: 28 }); o.color('#3c3a36'); for (let i = 0; i < 9; i++) o.aro('metal', .72 + i * .14, 1, 0, .725, .018, { eje: 'x', lados: 28 }); o.cil('metal', 1.95, 1, 0, .3, .12, { eje: 'x' }); o.color('#c9c2ae'); o.caja('pintura', 1.75, .22, .85, .7, 1.5, .4, .02);
    for (let i = 0; i < 3; i++) { o.color('#efe9d6'); o.cil('carton', 1.55 + i * .2, 1.45, 1.05, .075, .015, { eje: 'z' }); } o.color('#7dff8a'); o.cil('brilloE', 1.6, 1.15, 1.05, .03, .02, { eje: 'z' }); o.color('#ff4b30'); o.cil('brillo', 1.8, 1.15, 1.05, .03, .02, { eje: 'z' }); o.color(null);
  },
  caldera(o) {
    o.color('#4c3a30'); o.cil('oxido', 0, .2, 0, 1.15, 2.7, { lados: 32 }); o.torno('oxido', 0, 2.9, 0, [[1.15, 0], [1.02, .28], [.65, .5], [.28, .6], [.28, .75], [0, .75]], 32); o.color('#2b2623'); for (const y of [.35, 1.55, 2.75]) { o.aro('metal', 0, y, 0, 1.16, .045, { lados: 32 }); for (let i = 0; i < 24; i++) { const a = i / 24 * P * 2; o.esfera('metal', Math.sin(a) * 1.2, y, Math.cos(a) * 1.2, .022, { lados: 5 }); } }
    o.caja('oxido', 0, 0, 0, 2.2, .22, 2.2, .03); o.color('#35302c'); o.cil('metal', 0, 1, 1.02, .46, .2, { eje: 'z', lados: 24 }); o.color('#ff7a1e'); o.cil('brillo', 0, 1, 1.2, .3, .035, { eje: 'z', lados: 20 }); o.color('#1c1917'); for (let i = -3; i < 4; i++) o.caja('metal', i * .085, .7, 1.24, .022, .6, .02, .004); o.aro('metal', 0, 1, 1.23, .36, .045, { eje: 'z' });
    o.color('#efe9d6'); o.cil('carton', .55, 2.1, 1.0, .14, .06, { eje: 'z' }); o.color('#b58a3a'); o.aro('metal', .55, 2.1, 1.05, .14, .02, { eje: 'z' }); o.color('#5b4a3c'); o.cano('oxido', [[0, 3.6, 0], [0, 5.6, 0]], .24, { recto: true, lados: 16 }); o.cano('oxido', [[-1.1, 2.2, -.3], [-1.3, 2.2, -.3], [-1.3, 3.4, -.3], [-1.3, 5.5, -.3]], .08, { lados: 10 }); o.color('#a02318'); o.aro('metal', -1.3, 1.9, .05, .15, .02, { eje: 'z' }); o.cano('metal', [[-1.3, 2.2, -.3], [-1.3, 1.9, -.2], [-1.3, 1.9, .05]], .025); o.color(null);
  },
  bombona(o) {
    for (const x of [-.22, .22]) { o.color(x < 0 ? '#a34a22' : '#43606a'); o.torno('pintura', x, 0, 0, [[0, .01], [.18, .01], [.2, .05], [.2, 1.25], [.17, 1.42], [.08, 1.5], [.05, 1.52], [.05, 1.6], [0, 1.6]], 22); o.color('#b59a55'); o.cil('metal', x, 1.58, 0, .03, .08, { lados: 8 }); o.aro('metal', x, 1.66, 0, .06, .012, { lados: 14 }); } o.color('#333'); o.caja('metal', 0, .95, -.2, .86, .05, .04); o.color(null);
  },
  mesalab(o, R) {
    o.color('#9aa39c'); o.caja('pintura', 0, .08, 0, 3.3, .76, 1.05, .01); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { o.color('#aab3ab'); o.caja('pintura', -1.36 + i * .545, .14, s * .53, .5, .66, .02, .008); o.color('#55584f'); o.caja('metal', -1.36 + i * .545, .68, s * .55, .16, .018, .02, .004); }
    o.color('#2c302e'); o.caja('goma', 0, .86, 0, 3.4, .05, 1.2, .012);
    for (let i = 0; i < 7; i++) { const x = -1.45 + i * .46 + R() * .15, z = R() * .6 - .3, c = ['#ffb62e', '#8fe388', '#e9e1c6'][R() * 3 | 0]; if (R() < .5) { o.color(null); o.torno('vidrio', x, .91, z, [[0, 0], [.09, 0], [.095, .02], [.03, .17], [.03, .25], [.038, .255]], 16); o.color(c); o.torno(c === '#ffb62e' ? 'brilloE' : 'cascara', x, .915, z, [[0, 0], [.085, .004], [.06, .08], [0, .08]], 14); } else { o.color('#6f6a60'); o.caja('madera', x, .91, z, .28, .1, .07, .006); for (let k = 0; k < 4; k++) { o.color(null); o.cil('vidrio', x - .1 + k * .066, .93, z, .013, .15, { lados: 8 }); o.color(c); o.cil('cascara', x - .1 + k * .066, .935, z, .011, .07, { lados: 7 }); } } }
    o.color(null); o.en(1.1, .91, .1, -.6).color('#33383a'); o.caja('metal', 0, 0, 0, .18, .03, .24, .01); o.caja('metal', 0, .03, -.08, .05, .28, .05, .01); o.en(0, .3, 0, 0, .45); o.cil('metal', 0, -.1, 0, .024, .24, { lados: 12 }); o.fuera(); o.caja('metal', 0, .1, .02, .13, .015, .13, .003); o.fuera().color(null);
  },
  tanque(o, R) {
    // Cuba de cultivo: algo grande flota adentro.
    o.color('#4d5450'); o.cil('metal', 0, 0, 0, .74, .42, { lados: 30 }); o.cil('metal', 0, 2.4, 0, .74, .3, { lados: 30 }); o.color('#2d322f'); for (const y of [.42, 2.38]) o.aro('metal', 0, y, 0, .72, .03, { lados: 30 }); for (let i = 0; i < 4; i++) { const a = i / 4 * P * 2 + .78; o.caja('metal', Math.sin(a) * .71, .4, Math.cos(a) * .71, .05, 2.02, .05, .006); }
    o.color(null); o.cil('vidrio', 0, .42, 0, .68, 1.98, { lados: 30, tapas: false }); o.color('#d6cba8'); o.en(0, 1.35, 0, R() * 6, .25, .12); huevo(o, 0, 0, 0, .42, '#d8cfae'); o.color('#c4a27e'); for (const s of [-1, 1]) o.cano('cascara', [[s * .3, .05, .1], [s * .42, -.2, .22], [s * .34, -.42, .3]], .035, { lados: 7 }); o.fuera();
    o.color('#9dff7a'); o.aro('brilloE', 0, .47, 0, .6, .025, { lados: 30 }); o.color('#4d5450'); o.cano('metal', [[.4, 2.7, 0], [.4, 3.3, 0], [.7, 3.6, 0], [.7, 4, 0]], .06); o.color(null);
  },
  camilla(o) {
    o.color('#8f9896'); patas(o, .38, .9, .62, .018); o.caja('metal', 0, .62, 0, .84, .04, 2.05, .01); o.color('#c9c8b8'); o.caja('arpillera', 0, .66, 0, .8, .12, 1.95, .05); o.color('#dcdac8'); o.caja('arpillera', 0, .78, -.75, .56, .07, .34, .03); o.color('#6b1a12'); o.esfera('mojado', .08, .775, .1, .26, { ry: .012, rz: .36, lados: 12 }); o.color('#4b3524'); for (const z of [-.2, .6]) { o.caja('goma', 0, .785, z, .86, .012, .07, .003); } o.color(null);
  },
  tractor(o) {
    for (const s of [-1, 1]) { rueda(o, s * .76, .78, -.95, .78, .42); rueda(o, s * .62, .42, 1.25, .42, .24); } o.color('#8a2f20'); o.caja('oxido', 0, .82, .85, .7, .72, 1.75, .06); o.caja('oxido', 0, 1.54, .85, .62, .06, 1.65, .03); o.color('#332f2b'); o.caja('oxido', 0, .5, 0, .5, .4, 2.9, .04); o.caja('metal', 0, .88, 1.74, .56, .56, .03); for (let i = 0; i < 6; i++) o.caja('metal', -.22 + i * .088, .9, 1.76, .02, .52, .02, .003);
    o.color('#8a2f20'); for (const s of [-1, 1]) { o.en(s * .76, .82, -.95); o.aro('oxido', 0, 0, 0, .88, .05, { eje: 'x', arco: P, lados: 18 }); o.fuera(); } o.color('#2b2623'); o.caja('goma', 0, 1.05, -.95, .5, .1, .45, .04); o.caja('goma', 0, 1.12, -1.17, .5, .4, .08, .03); o.cano('metal', [[0, 1.3, .1], [0, 1.58, -.35]], .02, { recto: true }); o.en(0, 1.6, -.38, 0, 1.0); o.aro('goma', 0, 0, 0, .2, .018, { lados: 22 }); o.fuera(); o.cano('oxido', [[.2, 1.5, 1.1], [.2, 2.28, 1.1]], .04, { recto: true }); for (const s of [-1, 1]) { o.color('#8f8d86'); o.cil('metal', s * .42, 1.35, 1.55, .1, .12, { eje: 'z' }); } o.color(null);
  },
  bloque(o, R) {
    // Fardo de paja con dos cuerdas.
    o.en(0, 0, 0, R() * .06 - .03).color('#c2a057'); o.caja('paja', 0, 0, 0, 1.96, .88, .68, .05); o.color('#6e5630'); for (const x of [-.55, .55]) { o.caja('arpillera', x, -.004, 0, .025, .89, .692, .012); } o.color('#b8954c'); for (let i = 0; i < 26; i++) { o.en(R() * 1.8 - .9, .87, R() * .6 - .3, R() * 6, R() - .5, R() - .5); o.caja('paja', 0, 0, 0, .012, .006, .22, .001); o.fuera(); } o.color(null).fuera();
  },
  cajon(o, R) {
    o.color('#85653f'); o.caja('madera', 0, .03, 0, 1.02, 1.04, 1.02, .004); o.color('#9a774b'); for (const y of [0, .98]) { for (const s of [-1, 1]) { o.caja('madera', 0, y, s * .53, 1.1, .12, .04, .006); o.caja('madera', s * .53, y, 0, .04, .12, 1.02, .006); } } for (const x of [-1, 1]) for (const z of [-1, 1]) { o.caja('madera', x * .49, .12, z * .53, .12, .86, .04, .006); o.caja('madera', x * .53, .12, z * .49, .04, .86, .12, .006); } for (const s of [-1, 1]) { o.en(0, .55, s * .53, 0, 0, .78); o.caja('madera', 0, -.05, 0, 1.2, .1, .03, .006); o.fuera(); } o.color(null);
  },
  tablero(o, R) {
    o.color('#5c6a64'); o.caja('pintura', 0, 0, -.05, 2.38, 2.08, .38, .015); for (let i = 0; i < 3; i++) { o.color('#68776f'); o.caja('pintura', -.78 + i * .78, .1, .15, .72, 1.88, .02, .01); for (let k = 0; k < 2; k++) { o.color('#ece4cc'); o.cil('carton', -.95 + i * .78 + k * .34, 1.7, .16, .11, .012, { eje: 'z' }); o.color('#222'); o.aro('metal', -.95 + i * .78 + k * .34, 1.7, .172, .11, .012, { eje: 'z' }); o.en(-.95 + i * .78 + k * .34, 1.7, .178, 0, 0, R() * 2 - 1); o.caja('metal', 0, 0, 0, .008, .085, .003, .001); o.fuera(); } for (let k = 0; k < 6; k++) { o.color(['#ff4b30', '#ffb02e', '#6fe07a'][R() * 3 | 0]); o.cil(R() < .35 ? 'brillo' : 'brilloE', -1 + i * .78 + (k % 3) * .2, 1.35 - (k > 2 ? .13 : 0), .16, .022, .02, { eje: 'z', lados: 9 }); } o.color('#1d1d1d'); for (let k = 0; k < 3; k++) o.caja('metal', -.98 + i * .78 + k * .2, .75, .17, .05, .16, .05, .008); } o.color(null);
  },
  auto(o) { sedan(o, { color: '#4b5f62', sinRueda: true }); },
  neumaticos(o, R) {
    for (let k = 0; k < 4; k++) { o.en(R() * .1 - .05, .02 + k * .235, R() * .1 - .05, R() * 3).color(k % 2 ? '#262421' : '#1f1d1b'); o.torno('goma', 0, 0, 0, [[.24, .03], [.27, 0], [.4, .01], [.43, .05], [.43, .18], [.4, .22], [.27, .23], [.24, .2], [.24, .03]], 24); o.fuera(); } o.color(null);
  },
  carretilla(o, R) {
    o.color('#5b6a55'); const V = [-.3, .34, .55, .3, .34, .55, .38, .7, .78, -.38, .7, .78, -.3, .34, -.3, .3, .34, -.3, .38, .66, -.5, -.38, .66, -.5]; for (const q of [[0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7], [1, 5, 6, 2]]) { // cada plancha, por fuera y por dentro
      const p = q.flatMap(k => V.slice(k * 3, k * 3 + 3)), a = [p[3] - p[0], p[4] - p[1], p[5] - p[2]], b = [p[6] - p[0], p[7] - p[1], p[8] - p[2]], n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n); for (const c of [1, -1]) o.mete('chapa', p, [0, 1, 2, 3].flatMap(() => n.map(v => c * v / l)), c > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]); }
    o.color('#4a3a28'); o.esfera('tierra', 0, .5, .12, .33, { ry: .16, rz: .5, lados: 14 }); rueda(o, 0, .19, .74, .19, .09);
    o.color('#7a5a38'); for (const s of [-1, 1]) o.cano('madera', [[s * .08, .2, .74], [s * .28, .36, -.1], [s * .31, .5, -.84]], .022, { recto: true, lados: 6 }); o.color('#4d4a44'); for (const s of [-1, 1]) o.cano('metal', [[s * .27, .36, -.05], [s * .27, 0, -.2], [s * .27, .36, -.34]], .016, { recto: true, lados: 5 }); o.color(null);
  },
  bidones(o, R) {
    for (const x of [-.36, .02, .38]) { o.en(x, 0, R() * .1 - .05, R() - .5).color(['#8f959a', '#7d8387'][R() * 2 | 0]); o.torno('chapa', 0, 0, 0, [[0, 0], [.155, 0], [.165, .02], [.165, .38], [.1, .49], [.09, .56], [.115, .57], [.115, .6], [0, .6]], 18); o.color('#5d6266'); for (const s of [-1, 1]) o.cano('metal', [[s * .15, .36, 0], [s * .2, .43, 0], [s * .11, .49, 0]], .012, { lados: 5 }); o.fuera(); } o.color(null);
  },
  maceta(o, R) {
    o.color('#8a4e36'); o.torno('pintura', 0, 0, 0, [[0, 0], [.17, 0], [.24, .36], [.27, .37], [.27, .44], [.22, .44], [.2, .38], [0, .38]], 18); o.color('#2c2118'); o.cil('tierra', 0, .37, 0, .21, .02, { lados: 14 }); o.color('#4a3a26'); for (let k = 0; k < 7; k++) { const a = k * .9 + R(), h = .4 + R() * .45, r = .14 + R() * .16; o.cano('madera', [[0, .38, 0], [Math.cos(a) * r * .4, .38 + h * .6, Math.sin(a) * r * .4], [Math.cos(a) * r, .38 + h, Math.sin(a) * r]], .009, { lados: 4, tramos: 5 }); for (let i = 0; i < 3; i++) { o.en(Math.cos(a) * r * (.5 + i * .25), .38 + h * (.6 + i * .18), Math.sin(a) * r * (.5 + i * .25), R() * 6, R(), R()).color(['#6b5a2c', '#5b4a24', '#4a5228'][R() * 3 | 0]); o.mete('paja', [-.07, 0, 0, 0, .02, .025, .07, 0, 0, 0, .02, -.025], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]); o.fuera(); } o.color('#4a3a26'); } o.color(null);
  },
  bandejas(o, R) {
    // Rumas de bandejas de cartón llenas de huevos.
    for (const x of [-.3, .3]) for (const z of [-.18]) { const n = 9 + R() * 4 | 0; for (let k = 0; k < n; k++) { o.en(x + R() * .02, k * .085, z + .18 + R() * .02, R() * .08 - .04).color(k % 2 ? '#a59a84' : '#978c76'); o.caja('carton', 0, 0, 0, .54, .05, .54, .012); if (k === n - 1) for (let i = 0; i < 25; i++) { if (R() < .3) continue; huevo(o, -.2 + (i % 5) * .1, .075, -.2 + Math.floor(i / 5) * .1, .038, R() < .5 ? '#d9b48c' : '#e8dcc6'); } else { o.color('#d9c3a4'); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) o.esfera('cascara', -.2 + i * .1, .066, s * .235, .034, { lados: 7 }); } o.fuera(); } } o.color(null);
  },
  pilar(o, R, c = {}) {
    const h = c.alto || 3.6; o.color('#a9a28c'); o.caja('yeso', 0, 0, 0, .62, h, .62, .02); o.color('#6b5a44'); o.caja('hormigon', 0, 0, 0, .8, .22, .8, .03); o.color('#8d8570'); o.caja('hormigon', 0, h - .24, 0, .8, .24, .8, .03);
    o.color('#3f5a50'); o.caja('pintura', 0, .22, 0, .64, .95, .64, .012); o.color('#c9a22f'); o.caja('pintura', 0, 1.17, 0, .645, .05, .645, .006); // zócalo pintado
    for (const s of [-1, 1]) { o.color('#c9a22f'); o.caja('metal', s * .33, .22, .33, .05, .9, .05, .006); o.caja('metal', s * .33, .22, -.33, .05, .9, .05, .006); }
    o.color('#8a2b1d'); o.cil('pintura', 0, 1.32, .4, .085, .5, { lados: 16 }); o.color('#1d1b19'); o.cil('goma', 0, 1.82, .4, .03, .07, { lados: 10 }); o.cano('goma', [[.02, 1.86, .42], [.12, 1.8, .45], [.12, 1.5, .47]], .014, { lados: 6 }); o.color(null); // extintor
  },
  vitrina(o, R) {
    o.color('#4a3423'); o.caja('madera', 0, 0, 0, 2.2, .82, .8, .02); o.color('#6b4a30'); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) o.caja('madera', -.7 + i * .7, .1, s * .402, .6, .6, .012, .006); o.color('#b08d3f'); o.caja('metal', 0, .82, 0, 2.2, .04, .8, .006);
    o.caja('metal', 0, 2.0, 0, 2.2, .05, .8, .008); for (const x of [-1.07, 1.07]) for (const z of [-.37, .37]) o.caja('metal', x, .86, z, .035, 1.16, .035, .004); o.color(null);
    for (const s of [-1, 1]) { o.caja('vidrio', 0, .87, s * .37, 2.1, 1.12, .01, .001); o.caja('vidrio', s * 1.07, .87, 0, .01, 1.12, .7, .001); }
    // El huevo campeón de 1931 y sus copas.
    o.color('#5a1f22'); o.caja('arpillera', 0, .86, 0, 2.05, .035, .68, .01); o.color('#caa23c'); o.torno('metal', 0, .9, 0, [[0, 0], [.17, 0], [.15, .05], [.05, .1], [.06, .17], [.15, .26], [.17, .33]], 22); huevo(o, 0, 1.38, 0, .21, '#e2c27a');
    for (const [x, k] of [[-.68, 1], [.68, .82]]) { o.en(x, .9, 0, R()).color('#b7a06a'); o.caja('madera', 0, 0, 0, .2, .07, .2, .008); o.torno('metal', 0, .07, 0, [[.07 * k, 0], [.02, .05], [.02, .13 * k], [.1 * k, .2 * k], [.13 * k, .38 * k], [.12 * k, .4 * k]], 18); for (const s of [-1, 1]) o.cano('metal', [[s * .11 * k, .07 + .34 * k, 0], [s * .2 * k, .07 + .3 * k, 0], [s * .17 * k, .07 + .2 * k, 0], [s * .08 * k, .07 + .17 * k, 0]], .011, { lados: 6 }); o.fuera(); }
    o.color('#ffd9a0'); o.caja('brillo', 0, 1.985, 0, 1.5, .012, .05, .001); o.color(null);
  },
  sofa(o) {
    o.color('#5a2f28'); o.caja('arpillera', 0, .14, .04, 1.9, .28, .8, .07); for (const s of [-1, 1]) { o.caja('arpillera', s * .93, .1, .02, .22, .55, .86, .09); o.caja('arpillera', s * .42, .38, .1, .82, .14, .64, .06); } o.color('#532a24'); o.en(0, .36, -.32, 0, -.16); o.caja('arpillera', 0, 0, 0, 1.78, .5, .2, .08); o.fuera(); o.color('#c9b88a'); o.esfera('paja', .3, .53, .2, .13, { ry: .03, rz: .09, lados: 9 }); o.esfera('paja', -.55, .7, -.2, .1, { ry: .06, rz: .05, lados: 8 }); o.color('#33241a'); for (const x of [-.85, .85]) for (const z of [-.3, .34]) o.cil('madera', x, 0, z, .035, .12, { lados: 8 }); o.color(null);
  },
  expendedora(o, R) {
    o.color('#7c2a20'); o.caja('pintura', 0, 0, -.03, 1, 1.92, .7, .05); o.color('#e2d6b4'); o.caja('pintura', 0, 1.5, .33, .86, .34, .02, .01); o.color('#7c2a20'); huevo(o, 0, 1.66, .34, .1, '#c9962a'); o.color('#15181a'); o.caja('goma', -.12, .62, .325, .62, .8, .015, .004);
    for (let k = 0; k < 4; k++) { const y = .66 + k * .19; o.color('#8d8a80'); o.caja('metal', -.12, y, .345, .6, .012, .05, .002); for (let i = 0; i < 5; i++) if (R() < .6) huevo(o, -.35 + i * .115, y + .06, .35, .04, ['#d9b48c', '#e8dcc6', '#c96f4a'][R() * 3 | 0]); } o.color(null); o.caja('vidrio', -.12, .62, .385, .62, .8, .006, .001); o.color('#c9b27a'); o.caja('metal', .34, 1.05, .33, .13, .3, .02, .006); o.color('#1c1a18'); o.caja('goma', .34, 1.22, .345, .07, .012, .01, .001); o.caja('goma', -.1, .2, .325, .52, .2, .02, .004); o.color('#ffdf9a'); o.caja('brilloE', 0, 1.85, .335, .8, .03, .02, .004); o.color(null);
  },
  cinta(o, R) {
    // Cinta que llevaba los huevos a clasificar.
    o.color('#4d5a55'); for (const x of [-2.2, -.75, .75, 2.2]) for (const s of [-1, 1]) o.caja('pintura', x, 0, s * .34, .07, .82, .07, .006); for (const s of [-1, 1]) { o.color('#5f6e68'); o.caja('pintura', 0, .76, s * .4, 4.96, .2, .05, .01); } o.color('#1f1e1c'); o.caja('goma', 0, .86, 0, 4.8, .035, .72, .01); o.caja('goma', 0, .72, 0, 4.7, .02, .7, .006); o.color('#8d8a80'); for (let k = 0; k <= 8; k++) o.cil('metal', -2.4 + k * .6, .81, 0, .045, .74, { eje: 'z', lados: 10 });
    for (let k = 0; k < 26; k++) { const x = -2.3 + R() * 4.6, z = R() * .56 - .28; huevo(o, x, .93, z, .045, R() < .5 ? '#d9b48c' : '#e8dcc6', R() * 6, 1.35, R()); } o.color('#8a4a2a'); o.caja('pintura', 2.1, .3, .47, .5, .42, .1, .02); o.color('#2a2a28'); o.cil('metal', 1.98, .5, .53, .07, .03, { eje: 'z', lados: 12 }); o.color(null);
  },
  congelador(o) {
    o.color('#c3cac8'); o.caja('pintura', 0, .06, 0, 1.86, .78, .8, .05); o.color('#aeb7b6'); o.caja('pintura', 0, .85, 0, 1.9, .09, .84, .035); o.color('#5a6260'); o.caja('metal', 0, .78, .42, .26, .07, .04, .012); o.color('#2e3231'); for (let k = 0; k < 6; k++) o.caja('goma', .62, .14 + k * .035, .405, .36, .014, .01, .002); o.color('#e2eef2'); o.caja('hielo', -.5, .7, .36, .5, .16, .12, .05); o.color('#7a4a30'); for (const x of [-.7, .3]) o.esfera('oxido', x, .3, .4, .13, { ry: .17, rz: .012, lados: 9 }); o.color(null);
  },
  pileta(o) {
    o.color('#b9bfb6'); for (const x of [-.72, .72]) for (const z of [-.24, .24]) o.cil('metal', x, 0, z, .025, .7, { lados: 7 }); for (const s of [-1, 1]) { o.caja('pintura', 0, .62, s * .29, 1.58, .27, .05, .014); o.caja('pintura', s * .77, .62, 0, .05, .27, .6, .014); } o.caja('pintura', 0, .62, 0, .05, .25, .56, .01); o.color('#8a9088'); o.caja('pintura', 0, .62, 0, 1.52, .04, .56, .01); o.color('#a9b0a8'); o.caja('pintura', 0, .86, -.31, 1.58, .09, .05, .01); o.color('#a8713d'); for (const x of [-.38, .38]) o.cano('metal', [[x, .92, -.3], [x, .95, -.22], [x, .95, -.1], [x, .9, -.08]], .016, { lados: 7 }); o.color('#4a2a14'); o.esfera('mojado', -.38, .665, .02, .22, { ry: .012, rz: .17, lados: 12 }); o.color(null);
  },
  casilleros(o, R) {
    for (let k = 0; k < 5; k++) { const x = -.84 + k * .42, a = R() < .3 ? .5 + R() * .7 : 0; o.color(k % 2 ? '#51645c' : '#5a6d64'); o.caja('pintura', x, 0, -.03, .41, 1.94, .42, .006); o.color('#161a18'); if (a) o.caja('goma', x, .08, .185, .36, 1.78, .01, .002); o.en(x - .19, .05, .19, -a).color(k % 2 ? '#5b7067' : '#637a70'); o.caja('pintura', .19, 0, 0, .385, 1.84, .02, .005); o.color('#252b28'); for (let i = 0; i < 4; i++) o.caja('goma', .19, 1.58 + i * .05, .011, .22, .018, .004, .001); o.color('#a8a394'); o.caja('metal', .33, .92, .018, .025, .1, .02, .004); o.fuera(); } o.color(null);
  },
  pozo(o) {
    for (let y = 0; y < 5; y++) for (let k = 0; k < 14; k++) { const a = (k + (y % 2) * .5) / 14 * P * 2; o.en(Math.sin(a) * .76, y * .16, Math.cos(a) * .76, a).color(['#7f7a70', '#8d877c', '#6f6a62'][(k * 7 + y * 3) % 3]); o.caja('hormigon', 0, 0, 0, .335, .152, .26, .03); o.fuera(); } o.color('#070808'); o.cil('goma', 0, .5, 0, .66, .01, { lados: 24 }); o.color('#5d432c'); for (const s of [-1, 1]) o.caja('madera', s * .78, .5, 0, .12, 1.7, .12, .012); o.cil('madera', 0, 1.62, 0, .07, 1.5, { eje: 'x', lados: 12 }); o.color('#4a3a28'); for (const s of [-1, 1]) { o.en(0, 2.34, s * .36, 0, s * .72); o.caja('madera', 0, 0, 0, 1.86, .05, .96, .01); o.fuera(); } o.color('#8a7a55'); for (let k = 0; k < 6; k++) o.aro('arpillera', -.15 + k * .05, 1.62, 0, .085, .014, { eje: 'x', lados: 12 }); o.cano('arpillera', [[.1, 1.55, .07], [.1, .95, .07]], .012, { recto: true, lados: 5 }); o.color('#6b4c31'); o.torno('madera', .1, .72, .07, [[0, 0], [.1, 0], [.125, .22]], 12); o.color('#4d443c'); o.aro('metal', .1, .88, .07, .122, .01, { lados: 14 }); o.color(null);
  },
  tubo(o) { o.color('#6d6559'); o.cano('oxido', [[0, 0, 0], [0, 5.5, 0]], .13, { recto: true, lados: 14 }); for (const y of [.6, 2.4, 4.2]) o.cil('oxido', 0, y, 0, .19, .07, { lados: 14 }); o.color(null); },
};

// ---- lo que tiene su propio lugar en el mapa ----
export const maquina = (o, color) => {
  o.color(color); o.torno('pintura', 0, 0, 0, [[.5, 0], [.52, .04], [.52, .12]], 4 * 8);
  o.caja('pintura', 0, .06, -.06, 1.0, 1.42, .82, .07); o.caja('pintura', 0, 1.42, -.02, 1.06, .16, .94, .06); o.color('#ddd3b8'); o.caja('pintura', 0, .62, .36, .8, .78, .03, .02);
  o.color('#2a2623'); o.caja('metal', 0, .16, .33, .5, .34, .12, .02); o.color('#c9b27a'); for (const x of [-.47, .47]) o.cano('metal', [[x, .1, .38], [x, 1.46, .38]], .022, { recto: true }); o.color(color); for (const y of [.595, 1.425]) o.cil('brilloE', 0, y, .385, .018, .78, { eje: 'x', lados: 8 }); for (const x of [-.415, .415]) o.cil('brilloE', x, .6, .385, .018, .82, { lados: 8 });
  // Un huevo de vidrio encima, con la bebida adentro.
  o.color('#c9b27a'); o.cil('metal', 0, 1.56, 0, .2, .06); o.color(color); o.torno('brilloE', 0, 1.6, 0, [[0, .01], [.14, .04], [.2, .16], [.19, .26], [0, .26]], 20); o.color(null); o.torno('vidrio', 0, 1.6, 0, [[.05, 0], [.17, .04], [.235, .17], [.215, .3], [.14, .42], [.05, .48], [0, .485]], 22); o.color(null);
};
export const cajaSorpresa = (o, tapa) => {
  if (tapa) { o.color('#6a4629'); for (let i = 0; i < 5; i++) o.caja('madera', 0, .02, .1 + i * .165, 2.06, .05, .155, .008); o.color('#a5864a'); for (const x of [-.8, 0, .8]) o.caja('metal', x, .06, .43, .07, .02, .88, .004); o.color('#ffd76a'); for (const x of [-.4, .4]) { o.en(x, .075, .43, 0, -P / 2); o.torno('brillo', 0, 0, 0, [[0, .012], [.11, .006], [.12, 0]], 18); o.fuera(); } o.color(null); return; }
  o.color('#5f3f26'); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { o.caja('madera', 0, .03 + i * .2, s * .42, 2.05, .19, .04, .008); o.caja('madera', s * 1.01, .03 + i * .2, 0, .04, .19, .84, .008); } } o.caja('madera', 0, .02, 0, 2, .04, .84); o.color('#a5864a'); for (const x of [-1, -.4, .4, 1]) for (const s of [-1, 1]) o.caja('metal', x, .01, s * .445, .08, .62, .012, .004); for (const x of [-.7, .7]) o.torno('metal', x, 0, .45, [[0, 0], [.03, 0], [.03, .1], [0, .1]], 8); o.color('#d6b257'); o.caja('paja', 0, .06, 0, 1.94, .36, .78, .03); o.color('#ffcf5a'); o.en(0, .3, .447, 0, P / 2); o.torno('brillo', 0, 0, 0, [[0, .012], [.09, .01], [.13, 0]], 20); o.fuera().color(null);
};
export const prensa = o => {
  o.color('#3b3f3c'); o.caja('metal', 0, 0, 0, 1.96, .55, 1.36, .04); for (const x of [-.82, .82]) { o.caja('metal', x, .55, -.1, .2, 1.4, .6, .02); o.color('#c9a24f'); o.cil('metal', x * .62, .55, .15, .05, 1.35); o.color('#3b3f3c'); } o.caja('metal', 0, 1.9, -.05, 1.96, .3, .9, .04); o.color('#7a3fb8'); o.cil('brillo', 0, 1.45, .05, .1, .45); o.color('#54585a'); o.cil('metal', 0, 1.25, .05, .34, .22, { lados: 24 }); o.cil('metal', 0, .55, .05, .4, .1, { lados: 24 }); o.color('#c9a24f'); for (const x of [-.6, .6]) { o.aro('metal', x, .3, .7, .17, .03, { eje: 'z' }); for (let i = 0; i < 10; i++) { const a = i / 10 * P * 2; o.en(x + Math.cos(a) * .2, .3 + Math.sin(a) * .2, .7, 0, 0, a); o.caja('metal', 0, -.02, 0, .05, .04, .05, .004); o.fuera(); } } o.color('#b77bff'); o.caja('brillo', 0, 2.0, .41, 1.2, .1, .02, .004); o.color(null);
};
export const mesa = o => {
  o.color('#6e4d30'); o.caja('madera', 0, .84, 0, 2.2, .09, 1, .01); for (const x of [-.98, .98]) for (const z of [-.4, .4]) o.caja('madera', x, 0, z, .1, .84, .1, .01); o.caja('madera', 0, .25, 0, 1.96, .04, .8); o.color('#4c5256'); o.caja('metal', -.75, .93, .2, .2, .14, .3, .02); o.caja('metal', -.75, 1.0, .4, .22, .1, .06, .01); o.cano('metal', [[-.75, .98, .43], [-.75, .98, .62]], .014, { recto: true }); o.color('#8f2f22'); o.caja('pintura', .7, .29, 0, .5, .24, .28, .02); o.color('#c4bfae'); o.caja('chapa', 0, 1.15, -.47, 2.1, .9, .03); o.color('#7a7770'); for (let i = 0; i < 6; i++) { o.caja('metal', -.8 + i * .28, 1.35 + (i % 2) * .1, -.44, .035, .3, .02, .005); o.aro('metal', -.8 + i * .28, 1.68 + (i % 2) * .1, -.44, .035, .012, { eje: 'z', lados: 12 }); } o.color(null);
};
export const calentador = o => {
  o.color('#6d5a3a'); o.cil('oxido', 0, .12, 0, .34, 1.02, { lados: 22 }); o.torno('oxido', 0, 1.14, 0, [[.34, 0], [.28, .14], [.1, .24], [.1, .36], [0, .36]], 22); for (let i = 0; i < 3; i++) { const a = i / 3 * P * 2; o.caja('metal', Math.sin(a) * .26, 0, Math.cos(a) * .26, .05, .14, .05); } o.color('#262220'); for (let i = 0; i < 5; i++) o.caja('metal', 0, .34 + i * .11, .33, .34, .025, .05, .005); o.color('#b13024'); o.aro('metal', .2, 1.05, .36, .08, .014, { eje: 'z', lados: 14 }); o.color('#e9e1c6'); o.cil('carton', -.12, 1.03, .31, .07, .04, { eje: 'z', lados: 14 }); o.color('#5f574c'); o.cano('oxido', [[-.3, .9, -.1], [-.5, .9, -.25], [-.5, 2.2, -.3], [-.5, 3.2, -.3]], .045); o.color(null);
};
export const palanca = o => {
  o.color('#4b5550'); o.caja('pintura', 0, .7, -.09, .9, 1.25, .16, .02); o.color('#e0b02a'); o.caja('pintura', 0, 1.78, 0, .8, .1, .02, .004); o.color('#232323'); for (const x of [-.18, .18]) { o.caja('metal', x, .98, .02, .06, .6, .08, .008); } for (const y of [1.02, 1.52]) for (const x of [-.18, .18]) { o.color('#b7793b'); o.caja('metal', x, y, .06, .05, .08, .07, .004); } o.color('#5b574e'); for (const x of [-.3, 0, .3]) o.cano('metal', [[x, 1.95, -.08], [x, 5.4, -.08]], .035, { recto: true, lados: 8 }); o.color(null);
};
export const nido = (o, R) => {
  for (let i = 0; i < 90; i++) { const a = R() * P * 2, r = .42 + R() * .16; o.en(Math.sin(a) * r, .05 + R() * .3 * (1.2 - Math.abs(r - .5) * 4), Math.cos(a) * r, a + P / 2 + R() * .5 - .25, R() * .5 - .25, R() * .4).color(['#8e6f3c', '#a88547', '#6b5230'][R() * 3 | 0]); o.caja('madera', 0, 0, 0, .55 + R() * .2, .022, .022, .003); o.fuera(); } o.color('#b08d4a'); o.esfera('paja', 0, .06, 0, .48, { ry: .1, rz: .48, lados: 14 }); o.color(null);
};
export { huevo, rueda, pernos };
