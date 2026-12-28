// El balneario, lugar por lugar: muros, pisos, techos, fachadas y lámparas.
// Las cajas de choque vienen de mapas/balneario.js; acá solo se visten.
import { ZONAS, PUERTAS, VENTANAS, LAMPARAS, COSAS, zonaDe } from '../mapa.js';
import { HUECOS, PILETA, TORRE, PISO2 } from '../mapas/balneario.js';
import { rejas } from '../afuera.js';
import { DIBUJA as VIEJAS, dado } from '../cosas.js';
import { DIBUJA as NUEVAS } from './cosas.js';
import { piedra } from './piedra.js';

const P = Math.PI, G = g => g * P / 2;
export const DIBUJA = { ...VIEJAS, ...NUEVAS };
const cuad = (o, mat, a, b, c, d, n) => o.mete(mat, [...a, ...b, ...c, ...d], [...n, ...n, ...n, ...n], [0, 1, 2, 0, 2, 3]);

// Con qué color va cada pared según dónde mira.
const PINTURA = {
  terminal: { f_yeso: '#d8b27a', f_ladrillo: '#c9b8a8' }, costanera: { f_yeso: '#c98f78', f_ladrillo: '#c9b8a8' }, hotel: { f_papel: '#86a58c' }, mercado: { f_madera: '#5b7f8c', f_ladrillo: '#b8a898' },
  juegos: { f_neon: '#33285a' }, termas: { f_muroazul: '#5fb0ac' }, casa: { f_tabique: '#6d5478', f_madera: '#6d5478' }, playa: { f_ladrillo: '#b5a290', f_madera: '#8f9c94' }, muelle: { f_madera: '#a8a08c' }, faro: { f_madera: '#54485c' }, astillero: { f_chapa: '#7f97a0' }, rueda: { chapa: '#8a7a6c' }, '': { f_yeso: '#a89878', f_madera: '#6a6058', chapa: '#75685a' },
};
const tinta = (z, m) => (PINTURA[z] || PINTURA[''])[m] || PINTURA[''][m] || null;

function muros(o, cajas) {
  for (const c of cajas) {
    if (c.baranda && c.mat !== 'baranda') { barandaHotel(o, c); continue; } if (c.invisible) continue;
    const { x0, y0, z0, x1, y1, z1 } = c, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, w = x1 - x0, h = y1 - y0, d = z1 - z0;
    if (c.mat === 'baranda') { baranda(o, c); continue; }
    if (c.eje) {
      const X = c.eje === 'x', tapa = '#8d877c';
      for (const s of [-1, 1]) {
        const mat = s < 0 ? c.mat : c.matP, z = zonaDe(mx + (X ? 0 : s * .6), mz + (X ? s * .6 : 0)) || ''; o.zona = z || 'fuera'; o.color(tinta(z, mat));
        if (X) { const f = s < 0 ? z0 : z1; s < 0 ? cuad(o, mat, [x1, y0, f], [x0, y0, f], [x0, y1, f], [x1, y1, f], [0, 0, -1]) : cuad(o, mat, [x0, y0, f], [x1, y0, f], [x1, y1, f], [x0, y1, f], [0, 0, 1]); }
        else { const f = s < 0 ? x0 : x1; s < 0 ? cuad(o, mat, [f, y0, z0], [f, y0, z1], [f, y1, z1], [f, y1, z0], [-1, 0, 0]) : cuad(o, mat, [f, y0, z1], [f, y0, z0], [f, y1, z0], [f, y1, z1], [1, 0, 0]); }
        remata(o, c, s, mat, z);
      }
      o.color(tapa);
      if (X) { cuad(o, 'f_hormigon', [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]); cuad(o, 'f_hormigon', [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]); }
      else { cuad(o, 'f_hormigon', [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]); cuad(o, 'f_hormigon', [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]); }
      cuad(o, 'f_hormigon', [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]);
      if (y0 > .5) cuad(o, 'f_hormigon', [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    } else if (c.techo) {
      if (c.vidrio) continue; const z = zonaDe(mx, mz) || ''; o.zona = z; const m = c.mat === 'chapa' ? 'chapa' : c.mat; o.color({ casa: '#2a2030', juegos: '#5a5470', hotel: '#c8bca0', termas: '#b9cfc8', mercado: '#7a8488', astillero: '#6f7c82' }[z]);
      cuad(o, m, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]); o.zona = 'fuera'; o.color('#5b5750'); o.caja('chapa', mx, y0 + .02, mz, w + .3, h, d + .3, .02); // sin pasar el grueso del muro: el alero asomaba en la pieza de al lado
    } else if (c.escalera || c.descanso) {
      const z = zonaDe(mx, mz) || ''; o.zona = z; o.color(c.mat === 'f_tablon' ? '#c9b89c' : c.mat === 'f_azulejo' ? '#9fd4cc' : '#e0d6c4');
      const pie = c.mat === 'f_tablon' && z !== 'hotel'; if (pie) { o.caja(c.mat, mx, y1 - .07, mz, w, .07, d + .04, .012); for (const s of [-1, 1]) o.caja('madera', mx + (w > d ? s * (w / 2 - .12) : 0), y0, mz + (w > d ? 0 : s * (d / 2 - .12)), .1, h - .07, .1, .006); }
      else { o.caja(c.mat, mx, y0, mz, w, h, d, .012); if (c.mat === 'f_marmol' && c.escalera) { o.color('#8a1f22'); o.caja('f_felpa', mx + .012, y1 - .3, mz, w, .314, 1.8, .008); o.color('#c79a3a'); o.cil('metal', x1 - .02, y1 + .02, mz, .012, 1.8, { eje: 'z', lados: 6 }); } }
    } else {
      o.zona = zonaDe(mx, mz) || ''; o.color(c.losa ? '#b8ac92' : '#d9cfba'); o.caja(c.mat, mx, y0, mz, w, h - (c.losa ? .03 : 0), d, .02);
      if (c.losa) { o.color('#6a4a30'); o.caja('madera', mx, y0 - .12, mz, w - .02, .12, d - .02, .02); }
    }
    o.color(null);
  }
}

// Zócalos, guardapolvos y cornisas según la pared.
function remata(o, c, s, mat, z) {
  const X = c.eje === 'x', { x0, y0, z0, x1, y1, z1 } = c, L = X ? x1 - x0 : z1 - z0, m = X ? (x0 + x1) / 2 : (z0 + z1) / 2, f = X ? (s < 0 ? z0 : z1) : (s < 0 ? x0 : x1), pisoZ = y0 > 4 ? 4.2 : (ZONAS[z]?.y || 0);
  const barra = (mm, y, h, g, col, u = 0, l = L) => { if (y < y0 - .001 || y + h > y1 + .001) return; o.color(col); X ? o.caja(mm, m + u, y, f + s * g / 2, l, h, g, .006) : o.caja(mm, f + s * g / 2, y, m + u, g, h, l, .006); };
  if (mat === 'f_papel') { for (const b of y0 > 4 ? [4.2] : [0, 4.2]) { barra('f_madera', b, .22, .05, '#5a3b26'); barra('f_madera', b + .98, .09, .06, '#5a3b26'); for (let u = -L / 2 + .5; u < L / 2 - .2; u += .92) barra('f_madera', b + .3, .6, .025, '#6d4930', u + .2, .7); } barra('f_yeso', 3.66, .22, .14, '#d3c39a'); }
  else if (mat === 'f_yeso' || (mat === 'f_ladrillo' && y0 >= 0)) { barra('f_hormigon', 0, .5, .05, '#8f857a'); if (y1 > 4) { barra('f_yeso', y1 - .34, .3, .26, z === 'costanera' ? '#e0c9a8' : '#e6d6b4'); barra('f_yeso', y1 - .5, .14, .14, '#cbb793'); if (y1 > 6.5) barra('f_yeso', 4.0, .2, .12, '#e0cda6'); } }
  else if (mat === 'f_neon') { barra('goma', 0, .2, .03, '#17121f'); barra('f_metal', 1.0, .05, .03, '#8d8aa8'); barra('brilloE', 1.07, .025, .02, z === 'juegos' ? '#ff3fa8' : '#3fe0ff'); barra('brilloE', 3.9, .03, .03, '#3fe0ff'); }
  else if (mat === 'f_muroazul') { barra('f_azulejo', 0, .16, .03, '#2d5a5e'); barra('f_azulejo', 2.4, .16, .025, '#e0b25a'); barra('f_azulejo', 2.9, .05, .025, '#2d5a5e'); }
  else if (mat === 'f_tabique') { barra('madera', 0, .2, .04, '#1d1420'); barra('madera', 2.75, .1, .05, '#1d1420'); }
  else if (mat === 'f_madera') { barra('madera', pisoZ, .2, .06, '#4a3a2c'); if (y1 > 2.6) barra('madera', Math.min(y1 - .16, pisoZ + 3.2), .14, .08, '#4a3a2c'); }
  else if (mat === 'f_chapa' || mat === 'chapa') { for (const y of [0, 1.5, 3.2, 5, 7]) barra('oxido', y, .16, .12, '#5a4c42'); if (L > 2) for (let u = -L / 2 + .4; u < L / 2; u += 4) { o.color('#54606a'); const a = m + u; X ? o.caja('metal', a, 0, f + s * .12, .2, y1, .22, .01) : o.caja('metal', f + s * .12, 0, a, .22, y1, .2, .01); } }
}

// Pasamanos y balaustres torneados del hotel: la galería, el hueco de la escalera de servicio y los dos lados de la escalera de honor.
function balaustrada(o, a, b, y0, y1) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / .21)), en = t => [a[0] + (b[0] - a[0]) * t, y0 + (y1 - y0) * t, a[1] + (b[1] - a[1]) * t]; o.zona = 'hotel';
  const [p, q] = [en(0), en(1)], alza = (v, h) => [v[0], v[1] + h, v[2]]; o.color('#5a3b26'); o.cano('f_madera', [alza(p, 1.0), alza(q, 1.0)], .05, { recto: true, lados: 8, tramos: 1 }); o.cano('f_madera', [alza(p, .1), alza(q, .1)], .032, { recto: true, lados: 6, tramos: 1 });
  o.color('#e6dcc4'); for (let k = 0; k < n; k++) { const v = en((k + .5) / n); o.torno('f_marmol', v[0], v[1] + .1, v[2], [[.022, 0], [.022, .06], [.042, .2], [.03, .38], [.018, .48], [.03, .56], [.02, .64], [.024, .88]], 8); }
  const m = Math.max(1, Math.round(L / 3.2)); for (let k = 0; k <= m; k++) { const v = en(k / m); o.color('#4d3120'); o.caja('f_madera', v[0], v[1], v[2], .13, 1.12, .13, .012); o.color('#c79a3a'); o.esfera('metal', v[0], v[1] + 1.18, v[2], .07, { lados: 12 }); } o.color(null);
}
function barandaHotel(o, c) {
  const x = (c.x0 + c.x1) / 2, z = (c.z0 + c.z1) / 2; if (c.sube) balaustrada(o, [c.x1 - .1, z], [c.x0 + .1, z], .3, PISO2); else balaustrada(o, [x, c.z0 + .06], [x, c.z1 - .06], PISO2, PISO2);
}

// Baranda de fierro pintado sobre el mar.
function baranda(o, c) {
  const X = c.eje === 'x', a = X ? c.x0 : c.z0, b = X ? c.x1 : c.z1, L = b - a, f = X ? (c.z0 + c.z1) / 2 : (c.x0 + c.x1) / 2; if (L < .02) return; const vano = c.y0 > .2, y0 = c.y0, q = (u, y) => (X ? [u, y, f] : [f, y, u]);
  o.zona = zonaDe(X ? (a + b) / 2 : f - .5, X ? f + .5 : (a + b) / 2) || zonaDe(X ? (a + b) / 2 : f + .5, X ? f - .5 : (a + b) / 2) || 'fuera';
  if (vano) return; const alto = c.y1 > 2 ? 1.14 : c.y1; o.color('#8fa6a2');
  for (const y of [.12, alto]) o.cano('pintura', [q(a, y), q(b, y)], y > .5 ? .036 : .024, { recto: true, lados: 6, tramos: 1 });
  const n = Math.max(1, Math.round(L / 1.6)); for (let i = 0; i <= n; i++) { const [x, , z] = q(a + L * i / n, 0); o.color('#7d928e'); o.cil('pintura', x, 0, z, .045, alto + .06, { lados: 8 }); o.esfera('pintura', x, alto + .1, z, .062, { lados: 8 }); }
  o.color('#a9b8b0'); const k = Math.round(L / .16); for (let i = 0; i < k; i++) { const u = a + (i + .5) * L / k, [x, , z] = q(u, 0); o.caja('pintura', x, .12, z, .014, alto - .12, .014, .002); }
}

const PISO = { f_adoquin: '#b8b0a6', f_vereda: '#c2b6a4', f_losa: '#b4bab8', f_tablon: '#a89a84', f_roca: '#9a958c', f_hormigon: '#a8aaa6', f_azulejo: '#bfe0d8', f_parquet: '#c89a6a', f_arena: '#c8b898' };
function pisos(o, lista) {
  for (const p of lista) {
    o.zona = p.zona; if (p.zona === 'hotel' && p.y > 1) o.color('#6b2a30'); else o.color(PISO[p.mat]); const mat = p.zona === 'hotel' && p.y > 1 ? 'f_felpa' : p.mat;
    if (p.mat === 'f_arena' || p.mat === 'f_roca') { terreno(o, p, mat); continue; }
    cuad(o, mat, [p.x0, p.y, p.z1], [p.x1, p.y, p.z1], [p.x1, p.y, p.z0], [p.x0, p.y, p.z0], [0, 1, 0]);
    if (p.zona === 'muelle' || p.zona === 'rueda') cuad(o, 'madera', [p.x0, p.y - .22, p.z0], [p.x1, p.y - .22, p.z0], [p.x1, p.y - .22, p.z1], [p.x0, p.y - .22, p.z1], [0, -1, 0]);
  }
  o.color(null); // la piscina: paredes de azulejo
  const p = PILETA; o.zona = 'termas'; o.color('#8fd0c8'); const y0 = p.y, y1 = 0;
  cuad(o, 'f_azulejo', [p.x0, y0, p.z0], [p.x1, y0, p.z0], [p.x1, y1, p.z0], [p.x0, y1, p.z0], [0, 0, 1]); cuad(o, 'f_azulejo', [p.x1, y0, p.z1], [p.x0, y0, p.z1], [p.x0, y1, p.z1], [p.x1, y1, p.z1], [0, 0, -1]);
  o.color('#e8dcc0'); for (const [x, z, w, d] of [[(p.x0 + p.x1) / 2, p.z0 - .16, p.x1 - p.x0, .32], [(p.x0 + p.x1) / 2, p.z1 + .16, p.x1 - p.x0, .32]]) o.caja('f_marmol', x, 0, z, w, .05, d, .02); o.color(null);
}
// Arena y roca con lomas suaves (nunca más de unos centímetros sobre lo pisable).
function terreno(o, p, mat) {
  const nx = Math.round((p.x1 - p.x0) / .8), nz = Math.round((p.z1 - p.z0) / .8), q = [], n = [], i = [], roca = mat === 'f_roca';
  const h = (x, z) => p.y + (roca ? .07 : .06) * (Math.sin(x * .9 + Math.sin(z * .7) * 1.7) * Math.sin(z * 1.1 + 1.3) - .35) + (roca ? .05 * Math.sin(x * 3.1 + z * 2.3) : .016 * Math.sin((x * .8 + z * .35) * 9 + Math.sin(z) * 1.4));
  for (let b = 0; b <= nz; b++) for (let a = 0; a <= nx; a++) { const x = p.x0 + (p.x1 - p.x0) * a / nx, z = p.z0 + (p.z1 - p.z0) * b / nz, e = .15, dx = h(x + e, z) - h(x - e, z), dz = h(x, z + e) - h(x, z - e), l = Math.hypot(dx, 2 * e, dz); q.push(x, h(x, z), z); n.push(-dx / l, 2 * e / l, -dz / l); if (a < nx && b < nz) { const k = b * (nx + 1) + a; i.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } }
  o.mete(mat, q, n, i);
}

function marcos(o) {
  for (const p of PUERTAS) {
    const y = 0; o.zona = zonaDe(p.x + .01, p.z + .01) || ''; o.en(p.x, y, p.z, G(p.giro)); const w = p.ancho / 2, por = p.tipo === 'porton', m = por ? 'pintura' : 'f_madera'; o.color(por ? '#3f6b72' : '#5f452f');
    for (const s of [-1, 1]) o.caja(m, s * (w + .02), 0, 0, .18, p.alto + .1, .56, .02);
    o.caja(m, 0, p.alto - .04, 0, p.ancho + .36, .24, .58, .02); if (por) { o.color('#ddb24a'); for (const s of [-1, 1]) o.caja('pintura', 0, p.alto + .02, s * .296, p.ancho + .1, .05, .01, .002); } o.color('#6b675f'); o.caja('f_rombo', 0, 0, 0, p.ancho, .015, .5, .004); o.fuera().color(null);
  }
  for (const h of HUECOS) { o.zona = zonaDe(h.x, h.z) || ''; o.en(h.x, h.y || 0, h.z, G(h.giro)); o.color(o.zona === 'casa' ? '#1d1420' : '#5a3b26'); for (const s of [-1, 1]) o.caja('f_madera', s * (h.ancho / 2 - .03), 0, 0, .1, h.alto, .48, .01); o.caja('f_madera', 0, h.alto - .08, 0, h.ancho, .12, .48, .01); o.fuera().color(null); }
  for (const v of VENTANAS) {
    o.zona = v.zona; o.en(v.x, v.y, v.z, G(v.giro)); const mar = v.hondo > 0; o.color(mar ? '#6d7f7a' : '#4d3a29'); const mm = mar ? 'oxido' : 'f_madera';
    for (const s of [-1, 1]) o.caja(mm, s * .99, mar ? -.9 : -.06, 0, .13, mar ? 2.7 : 1.84, .5, .012);
    o.caja(mm, 0, 1.68, 0, 2.12, .13, .54, .012); o.caja(mm, 0, -.07, .04, 2.26, .08, .66, .012);
    if (mar) { o.color('#5a4636'); o.caja('madera', 0, -.9, 0, 1.86, .84, .06, .008); // por acá trepan: una escala que baja al mar
      o.color('#6b5a4a'); for (const s of [-.42, .42]) o.cano('oxido', [[s, .02, -.12], [s, .02, -.42], [s, -.4, -.5], [s, -3.6, -.5]], .032, { recto: true, lados: 6 }); for (let k = 0; k < 8; k++) o.cil('oxido', 0, -.42 - k * .4, -.5, .02, .84, { eje: 'x', lados: 6 }); }
    else for (let k = 0; k < 7; k++) { const a = (k * 37) % 19 / 19 * 1.7 - .85, h = .08 + ((k * 13) % 7) / 40; o.mete('vidrio', [a - .09, .01, 0, a + .1, .01, 0, a + .03, h, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 1, 2]); }
    o.fuera().color(null);
  }
}

// Armazones que se ven desde abajo y lo que cuelga de ellos.
function techos(o, R) {
  const viga = (m, x, y, z, L, eje, a = .16, h = .26) => (eje === 'x' ? o.caja(m, x, y, z, L, h, a, .012) : o.caja(m, x, y, z, a, h, L, .012));
  { const q = ZONAS.mercado; o.zona = 'mercado'; const mx = (q.x0 + q.x1) / 2, mz = (q.z0 + q.z1) / 2; o.color('#7a6a54'); for (let z = q.z0 + 2.6; z < q.z1; z += 4.3) { viga('madera', mx, 4.7, z, 27.4, 'x'); for (let x = q.x0 + 3; x < q.x1; x += 5.5) { o.caja('madera', x, 4.9, z, .12, .7, .12, .01); for (const s of [-1, 1]) { o.en(x + s * 1.1, 5.2, z, 0, 0, s * .32); o.caja('madera', 0, -.05, 0, 2.3, .1, .09, .008); o.fuera(); } } }
    for (let x = q.x0 + 1.4; x < q.x1; x += 2.6) viga('madera', x, 5.4, mz, 25.4, 'z', .1, .14);
    // redes de pesca con boyas de vidrio
    for (const [x, z, w] of [[24, 28, 5], [38, 33, 6], [30, 47, 5]]) { o.color('#c4b890'); for (let i = 0; i <= 10; i++) for (const e of [0, 1]) { const p = []; for (let k = 0; k <= 8; k++) { const a = i / 10 * w - w / 2, b = k / 8 * 3 - 1.5, c = 4.6 - Math.cos(a / w * P) * .55 * Math.cos(b / 3 * P); p.push(e ? [x + (k / 8 - .5) * w, 4.6 - Math.cos((k / 8 - .5) * P) * .55 * Math.cos((i / 10 - .5) * P), z + (i / 10 - .5) * 3] : [x + a, c, z + b]); } o.cano('soga', p, .013, { lados: 3, tramos: 8 }); } for (const a of [-1, 1]) for (const b of [-1, 1]) o.cano('soga', [[x + a * w / 2, 4.6, z + b * 1.5], [x + a * w / 2, 5.56, z + b * 1.5]], .012, { recto: true, lados: 4 }); for (let k = 0; k < 6; k++) { o.color(['#d8602a', '#e8c23a', '#3a7f8c'][k % 3]); const a = (R() - .5) * w * .8, h = R() * .2, b = (R() - .5) * 2, r = .1 + R() * .05; o.esfera('pintura', x + a, 4.6 - Math.cos(a / w * P) * .55 * Math.cos(b / 3 * P) + r * .7, z + b, r, { lados: 12 }); } } }
  { const q = ZONAS.astillero; o.zona = 'astillero'; const mx = -38; o.color('#5d6a70'); for (let z = q.z0 + 4; z < q.z1; z += 5) { for (const y of [7.6, 8.7]) viga('metal', mx, y, z, 35.4, 'x', .14, .12); for (let x = q.x0 + 1.4, k = 0; x < q.x1; x += 1.6, k++) { o.en(x + .8, 8.2, z, 0, 0, k % 2 ? .6 : -.6); o.caja('metal', 0, -.04, 0, 1.9, .07, .07, .006); o.fuera(); } }
    o.color('#c79a2b'); viga('pintura', mx, 7.1, -44, 35, 'x', .34, .4); viga('pintura', mx, 7.1, -47.4, 35, 'x', .34, .4); o.caja('pintura', -33.5, 6.9, -45.7, 1.6, .7, 4, .03); o.color('#33383a'); o.cano('metal', [[-33.5, 6.9, -45.7], [-33.5, 5.5, -45.7]], .02, { recto: true }); o.torno('metal', -33.5, 5.1, -45.7, [[0, 0], [.13, .05], [.16, .2], [.1, .4], [0, .42]], 14); o.aro('metal', -33.5, 4.95, -45.7, .16, .035, { eje: 'z', arco: 4.6 });
    // el agujero del techo: chapas colgando
    o.color('#8a7a6a'); for (let k = 0; k < 9; k++) { const s = k % 2 ? -1 : 1; o.en(-44 + .6 + k * .95, 8.95, s > 0 ? -42.1 : -49.9, 0, s * (.5 + R() * .7), R() * .3); o.caja('chapa', 0, -.02, s * .5, .9, .02, 1.1, .003); o.fuera(); } }
  { o.zona = 'termas'; o.color('#dfe9e2'); for (let x = -44; x <= -25; x += 1.9) o.caja('pintura', x, 6.9, 11, .1, .18, 8, .01); for (let z = 7; z <= 15; z += 2) o.caja('pintura', -34.5, 6.98, z, 19, .1, .08, .01); for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) { if (R() < .22) continue; const x = -43.05 + i * 1.9, z = 8 + j * 2; o.color('#b9d8d6'); o.mete('vidrio', [x - .9, 7.12, z + .95, x + .9, 7.12, z + .95, x + .9, 7.12, z - .95, x - .9, 7.12, z - .95], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 1, 2, 0, 2, 3, 2, 1, 0, 3, 2, 0]); } }
  { o.zona = 'hotel'; o.color('#5a3b26'); for (let z = 25; z < 50; z += 5) viga('f_madera', -26, 8.02, z, 15.6, 'x', .3, .34); for (const x of [-30, -22]) viga('f_madera', x, 8.1, 36, 27.4, 'z', .24, .26); }
  { const q = ZONAS.juegos; o.zona = 'juegos'; o.color('#3a3550'); for (let x = q.x0 + 1.2; x < q.x1; x += 2.44) o.caja('metal', x, 4.96, 12, .05, .04, 23.6, .003); for (let z = 1.2; z < 24; z += 2.44) o.caja('metal', 32, 4.96, z, 27.6, .04, .05, .003); o.color('#6a6680'); o.cano('f_metal', [[20, 4.5, 2], [20, 4.5, 22], [44, 4.5, 22]], .24, { recto: true, lados: 16 }); o.color('#4a4660'); for (const [x, z] of [[20, 4], [20, 10], [20, 16], [20, 21.6], [26, 22], [32, 22], [38, 22], [43.6, 22]]) { o.cil('metal', x, 4.72, z, .012, .28, { lados: 5 }); o.aro('metal', x, 4.5, z, .25, .012, { eje: z === 22 ? 'x' : 'z', lados: 16 }); } }
  { o.zona = 'casa'; o.color('#1d1420'); for (let x = 20; x < 46; x += 4.2) viga('madera', x, 5.1, -13, 25.4, 'z', .2, .24); const tela = (x, z, g, w, h) => { o.en(x, 0, z, g); o.color('#5a1520'); for (let k = 0; k < 9; k++) o.cil('f_tela', (k / 8 - .5) * w, 5 - h + R() * .14, Math.sin(k * 2.4) * .05, .11 * w / 1.6, h, { lados: 8, tapas: false }); o.fuera(); }; tela(18.5, -6, P / 2, 2.4, 3.6); tela(45.4, -14, P / 2, 3, 3.4); tela(30, -25.6, 0, 3, 3.6); tela(24, -.5, 0, 2, 3.6); }
  o.color(null);
}

// Las fachadas que se ven desde la calle: ventanas con cortina, toldos, balcones y bajadas de agua.
function fachadas(o, R) {
  const ventana = (x, y, z, g, luz, w = 1.3, h = 1.7, balcon = false) => { o.en(x, y, z, G(g)); o.color('#e3d6b8'); for (const s of [-1, 1]) o.caja('f_yeso', s * (w / 2 + .08), -.05, .04, .16, h + .1, .12, .01); o.caja('f_yeso', 0, h, .06, w + .42, .16, .18, .02); o.caja('f_yeso', 0, -.14, .08, w + .4, .12, .24, .02);
    o.color(luz || '#10151a'); luz ? o.caja('brillo', 0, 0, .012, w, h, .02, .002) : o.caja('goma', 0, 0, .012, w, h, .02, .002); if (luz) { o.color('#7a5a48'); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) o.caja('f_tela', s * (w / 2 - .05 - k * .09), 0, .035, .08, h, .02, .004); } o.color('#5b4a3a'); o.caja('f_madera', 0, h * .5, .05, w, .05, .04, .004); o.caja('f_madera', 0, 0, .05, .05, h, .04, .004); if (!luz) { o.color('#7d9aa0'); o.caja('vidrio', 0, 0, .03, w, h, .004, .001); }
    if (balcon) { o.color('#d8c8a4'); o.caja('f_yeso', 0, -.32, .5, w + 1, .16, 1, .03); o.color('#3a3f40'); for (let k = 0; k <= 12; k++) o.caja('metal', (k / 12 - .5) * (w + .9), -.16, .96, .02, .9, .02, .002); o.caja('metal', 0, .74, .96, w + .96, .05, .05, .006); for (const s of [-1, 1]) o.caja('metal', s * (w + .9) / 2, .74, .48, .04, .04, .96, .004); } o.fuera().color(null); };
  const toldo = (x, y, z, g, w, a, b) => { o.en(x, y, z, G(g)); const n = Math.round(w / .5); for (let k = 0; k < n; k++) { o.color(k % 2 ? a : b); const u = (k + .5) / n * w - w / 2; o.en(u, 0, .03, 0, .5); o.caja('f_tela', 0, -.02, .7, w / n, .03, 1.44, .004); o.fuera(); o.caja('f_tela', u, -.94, 1.27, w / n, .24, .02, .004); } o.color('#54504a'); for (const s of [-1, 1]) o.cano('metal', [[s * w / 2, -.75, .02], [s * w / 2, -.72, 1.26], [s * w / 2, 0, .02]], .018, { recto: true, lados: 5 }); o.fuera().color(null); };
  o.zona = 'terminal'; const L = ['#ffb765', '#ffd08a', '#ff9a52'];
  for (const [i, z] of [31, 36, 44, 47.4].entries()) ventana(-17.8, 5.2, z, 1, i % 2 ? L[i % 3] : null, 1.3, 1.9, i === 1 || i === 2); for (const z of [31.4, 45.8]) ventana(17.8, 3.7, z, 3, z > 40 ? L[1] : null, 1.6, 1.3);
  for (const x of [-13.6, -4.6, 4.6, 9.4, 14]) ventana(x, 3.15, 28.2, 0, x === 9.4 ? L[0] : null, 1.1, .95); toldo(9.2, 3.0, 28.2, 0, 4.4, '#b5382a', '#e8dcc0'); toldo(17.8, 3.4, 34, 3, 3.4, '#2f6f74', '#e8dcc0');
  o.zona = 'costanera'; for (const [i, z] of [3, 7, 15.4, 19.6].entries()) ventana(-17.8, 4.6, z, 1, i === 2 ? '#8fe8dc' : i === 0 ? '#8fe8dc' : null, 1.3, 1.6); for (const [i, z] of [4, 9.4, 19.6].entries()) ventana(17.8, 3.4, z, 3, ['#ff6ac0', '#5fe0ff', null][i], 1.7, 1.2);
  for (const x of [-10, 5.4, 10, 14.6]) ventana(x, 3.1, 27.8, 2, x === 10 ? L[2] : null, 1.1, .95); toldo(-9, 3.0, 27.8, 2, 5, '#2f6f74', '#e8dcc0'); toldo(17.8, 3.1, 18.8, 3, 4, '#7a3a9a', '#e8dcc0'); toldo(-17.8, 3.0, 6, 1, 4, '#c98a2a', '#e8dcc0');
  // bajadas de agua y cables cruzando la calle
  for (const [z, x, y, zz] of [['terminal', -17.72, 8.4, 34.4], ['terminal', 17.7, 5.6, 47.6], ['costanera', -17.72, 7, 21], ['costanera', 17.7, 5, 11.4]]) { o.zona = z; o.color('#7a857f'); o.cano('oxido', [[x, y, zz], [x, .3, zz], [x - Math.sign(x) * .3, .12, zz]], .055, { recto: true, lados: 8 }); for (let q = 1; q < y; q += 2) o.aro('metal', x, q, zz, .075, .016, { lados: 10 }); }
  o.color('#0f0e0d'); const cable = (z, a, b, c) => { o.zona = z; const p = []; for (let k = 0; k <= 10; k++) { const t = k / 10; p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * P) * c, a[2] + (b[2] - a[2]) * t]); } o.cano('goma', p, .014, { lados: 4, tramos: 12 }); };
  for (let k = 0; k < 4; k++) { cable('terminal', [-17.8, 6.6 + k * .14, 32 + k * .2], [17.8, 5.7 + k * .12, 35 + k * 2.4], .9 + k * .1); cable('costanera', [-17.8, 6.2 + k * .12, 21 - k * .4], [17.8, 5.1, 22.6 - k], 1); } o.color(null);
}

// La pared más cercana a un punto (muros de `albanil`): [x, z] de su cara y hacia dónde mira. Nada, si queda lejos.
function pared(cajas, x, y, z, tope = 1.2) {
  let m = null; for (const c of cajas) { if (!c.eje || c.invisible || c.mat === 'baranda' || y < c.y0 || y > c.y1) continue; const X = c.eje === 'x'; if (X ? x < c.x0 || x > c.x1 : z < c.z0 || z > c.z1) continue; for (const s of [-1, 1]) { const f = X ? (s < 0 ? c.z0 : c.z1) : s < 0 ? c.x0 : c.x1, d = ((X ? z : x) - f) * s; if (d >= 0 && d < tope) { tope = d; m = X ? { x, z: f, nx: 0, nz: s } : { x: f, z, nx: s, nz: 0 }; } } }
  return m;
}
function lamparas(o, cajas) {
  for (const l of LAMPARAS) {
    const br = l.energia ? 'brilloE' : l.tiembla ? 'brilloT' : 'brillo', z = zonaDe(l.x, l.z) || '', q = ZONAS[z] || {}, pie = l.y > 4.2 && z === 'hotel' && l.x < -34 ? 4.2 : q.y || 0, techo = q.alto || 5; o.zona = z;
    if (l.tipo === 'farola') { // farol de paseo, de fierro fundido y dos globos
      const y = l.y - .1; o.color('#24393c'); o.torno('pintura', l.x, pie, l.z, [[.24, 0], [.25, .1], [.17, .2], [.15, .55], [.09, .7], [.07, .8], [.062, y - pie - .35], [.1, y - pie - .3], [.05, y - pie - .2], [0, y - pie - .2]], 16);
      o.cano('pintura', [[l.x - .46, y - .1, l.z], [l.x - .3, y - .32, l.z], [l.x, y - .3, l.z], [l.x + .3, y - .32, l.z], [l.x + .46, y - .1, l.z]], .024, { lados: 6 });
      for (const s of [-.46, .46]) { o.color('#24393c'); o.torno('pintura', l.x + s, y - .1, l.z, [[0, 0], [.09, .02], [.1, .07], [0, .07]], 12); o.color(l.color); o.esfera(br, l.x + s, y + .12, l.z, .15, { lados: 14 }); o.color('#24393c'); o.torno('pintura', l.x + s, y + .25, l.z, [[.12, 0], [.05, .05], [.015, .13], [0, .13]], 12); }
    } else if (l.tipo === 'farol') { o.color('#24393c'); { const dx = l.x - TORRE.x, dz = l.z - TORRE.z, d = Math.hypot(dx, dz), en = (r, y) => [TORRE.x + dx / d * r, y, TORRE.z + dz / d * r], r = 3.9 - (l.y + .2) / TORRE.alto * 1.35; o.cano('pintura', [en(r - .1, l.y + .1), en(r + .25, l.y + .62), [l.x, l.y + .6, l.z], [l.x, l.y + .34, l.z]], .025, { lados: 6 }); o.esfera('pintura', ...en(r, l.y + .12), .1, { lados: 10 }); for (const a of [-.11, .11]) for (const b of [-.11, .11]) o.caja('pintura', l.x + a, l.y - .28, l.z + b, .015, .46, .015, .002); } o.caja('pintura', l.x, l.y - .3, l.z, .28, .06, .28, .01); o.torno('pintura', l.x, l.y + .16, l.z, [[.24, 0], [.06, .16], [0, .2]], 4); o.color(l.color); o.cil(br, l.x, l.y - .24, l.z, .09, .36, { lados: 10 }); }
    else if (l.tipo === 'guirnalda') {
      const n = Math.round(l.largo / 1.1), en = i => { const t = i / n * 2 - 1, u = t * l.largo / 2; return [l.x + u, l.y + .12 + t * t * .8, l.z]; }; o.color('#16140f'); o.cano('goma', Array.from({ length: 11 }, (_, i) => en(i * n / 10)), .011, { lados: 4 });
      for (let i = 1; i < n; i++) { const [x, y] = en(i); o.color('#16140f'); o.cil('goma', x, y - .09, l.z, .022, .09, { lados: 6 }); o.color(['#ffb067', '#ff5f8a', '#6fe0ff', '#ffe070'][i % 4]); o.esfera(br, x, y - .14, l.z, .055, { lados: 8 }); }
      if (z === 'muelle') for (const s of [-1, 1]) { const x = l.x + s * (l.largo / 2 + .1), y = l.y + .92; o.color('#24393c'); o.cil('pintura', x, 0, l.z, .045, y + .12, { lados: 8 }); o.torno('pintura', x, 0, l.z, [[.13, 0], [.12, .06], [.05, .14]], 10); o.esfera('pintura', x, y + .15, l.z, .065, { lados: 8 }); o.color('#16140f'); o.cano('goma', [[x, y, l.z], en(s < 0 ? 0 : n)], .011, { recto: true, lados: 4 }); }
    } else if (l.tipo === 'campana') {
      o.color('#16140f'); o.cano('goma', [[l.x, l.y + .3, l.z], [l.x, (z === 'hotel' && l.x < -34 && l.y < 4 ? 3.9 : techo) - .02, l.z]], .012, { recto: true, lados: 5 }); o.color(z === 'mercado' ? '#2f6f74' : z === 'astillero' ? '#c79a2b' : '#7a2a24');
      const k = z === 'astillero' ? 1.7 : 1.15; o.torno('pintura', l.x, l.y + .02, l.z, [[.34 * k, 0], [.33 * k, .03], [.2 * k, .16], [.08, .24], [.06, .36], [0, .37]], 24); o.color('#f0e8d0'); o.torno('pintura', l.x, l.y + .01, l.z, [[.03, .22], [.19 * k, .15], [.33 * k, 0]], 24); o.color(l.color); o.esfera(br, l.x, l.y + .07, l.z, .075, { ry: .09, lados: 12 });
    } else if (l.tipo === 'tubo') { o.color('#c9c7ba'); o.caja('pintura', l.x, l.y + .03, l.z, 1.5, .08, .2, .01); o.color('#16140f'); for (const s of [-.6, .6]) o.cano('goma', [[l.x + s, l.y + .1, l.z], [l.x + s, techo, l.z]], .008, { recto: true, lados: 4 }); o.color(l.color); for (const s of [-.05, .05]) o.cil(br, l.x, l.y, l.z + s, .02, 1.36, { eje: 'x', lados: 8 }); }
    else if (l.tipo === 'emergencia') { const w = pared(cajas, l.x, l.y, l.z), x = w ? w.x + w.nx * .15 : l.x, zz = w ? w.z + w.nz * .15 : l.z; o.color('#2a2a28'); if (w) { const g = w.nx ? .03 : .2, h = w.nx ? .2 : .03; o.caja('metal', w.x + w.nx * .02, l.y - .14, w.z + w.nz * .02, g, .24, h, .006); o.caja('metal', x - w.nx * .07, l.y - .07, zz - w.nz * .07, w.nx ? .16 : .06, .03, w.nx ? .06 : .16, .004); } o.cil('metal', x, l.y - .06, zz, .11, .05); o.color(l.color); o.cil(br, x, l.y - .02, zz, .065, .15, { lados: 14 }); }
    else if (l.tipo === 'arana') { // la araña del hotel, colgada de lado
      o.color('#b98a3a'); o.cano('metal', [[l.x, techo, l.z], [l.x, l.y + .9, l.z]], .02, { recto: true, lados: 6 }); o.torno('metal', l.x, l.y - .2, l.z, [[0, 0], [.08, .04], [.05, .2], [.16, .34], [.1, .5], [.04, .7], [.06, 1.1], [0, 1.12]], 18);
      for (const [n, r, y] of [[12, 1.15, 0], [8, .68, .42]]) for (let k = 0; k < n; k++) { const a = k / n * P * 2, c = Math.cos(a), s = Math.sin(a); o.color('#b98a3a'); o.cano('metal', [[l.x, l.y + y + .1, l.z], [l.x + c * r * .5, l.y + y - .16, l.z + s * r * .5], [l.x + c * r, l.y + y, l.z + s * r]], .013, { lados: 5 }); o.color('#efe6cf'); o.cil('pintura', l.x + c * r, l.y + y, l.z + s * r, .022, .12, { lados: 8 }); o.color(l.color); o.esfera(br, l.x + c * r, l.y + y + .16, l.z + s * r, .028, { ry: .05, lados: 8 }); o.color('#cfe8ee'); for (let j = 0; j < 3; j++) o.esfera('hielo', l.x + c * r * (1 - j * .22), l.y + y - .1 - j * .07, l.z + s * r * (1 - j * .22), .022, { ry: .04, lados: 6 }); } }
    else if (l.tipo === 'lampara') { const y = l.pie == null ? l.y : l.pie + .5; o.color('#8a6a3a'); o.cil('metal', l.x, y - .1, l.z, .012, .2, { lados: 6 }); o.cil('metal', l.x, y + .08, l.z, .12, .008, { lados: 14 }); o.torno('metal', l.x, y - .5, l.z, [[.12, 0], [.11, .03], [.03, .07], [.05, .2], [.02, .3], [.02, .42], [0, .42]], 16); o.color(l.color); o.torno(br === 'brillo' ? 'brilloS' : br, l.x, y - .16, l.z, [[.21, 0], [.11, .27]], 20); }
    else if (l.tipo === 'aplique') { const d = [[-1, 0, l.x - q.x0], [1, 0, q.x1 - l.x], [0, -1, l.z - q.z0], [0, 1, q.z1 - l.z]].sort((a, b) => a[2] - b[2])[0], x = l.x + d[0] * (d[2] - .24), zz = l.z + d[1] * (d[2] - .24); o.color('#b98a3a'); o.cil('metal', x, l.y - .1, zz, .07, .05); o.cano('metal', [[x, l.y - .2, zz], [x - d[0] * .16, l.y - .24, zz - d[1] * .16], [x - d[0] * .18, l.y - .05, zz - d[1] * .18]], .014); o.color(l.color); o.torno(br === 'brillo' ? 'brilloS' : br, x - d[0] * .18, l.y - .05, zz - d[1] * .18, [[.04, 0], [.1, .08], [.12, .2]], 16); }
    else if (l.tipo === 'fuego') { o.color('#5a4030'); o.torno('oxido', l.x, pie, l.z, [[0, .02], [.32, .02], [.33, .3], [.32, .32], [.33, .6], [.32, .86], [.29, .86], [.29, .5], [0, .5]], 20); o.color('#ff7a1c'); o.cil('brillo', l.x, pie + .6, l.z, .28, .02); }
    o.color(null);
  }
}

// Bajo el muelle y la plaza: pilotes, y la torre del faro.
function estructuras(o, R) {
  o.zona = 'fuera'; const pilote = (x, z) => { o.color('#4f463c'); o.cil('madera', x, -5.2, z, .2, 5.1, { r2: .17, lados: 10 }); o.color('#3d4a34'); o.cil('goma', x, -3, z, .215, .5, { lados: 10, tapas: false }); };
  for (let z = -1.2; z > -46; z -= 4.4) for (const x of [-8.6, -3, 3, 8.6]) pilote(x, z); for (let x = -18; x <= 20.1; x += 5.4) for (const z of [-46.6, -52, -58, -64, -69.6]) pilote(x, z); for (const x of [11, 14.5]) for (const z of [-10.4, -13.6]) pilote(x, z);
  o.color('#5b4f42'); for (const x of [-8.8, 8.8]) o.caja('madera', x, -.42, -23, .3, .3, 46, .02); for (const z of [-46.4, -69.8]) o.caja('madera', 1, -.42, z, 42, .3, .3, .02);
  // muros de contención: arena, islote y pueblo contra el mar
  o.color('#8f897e'); const cont = (x0, z0, x1, z1, y1) => o.caja('f_hormigon', (x0 + x1) / 2, -5, (z0 + z1) / 2, x1 - x0, y1 + 5, z1 - z0, .03); cont(-9.2, -30, -8.9, 0, PLAYA_Y - .05); cont(-9, -.6, 18.2, -.25, -.02); cont(17.7, -26, 18, -.3, -.02); cont(-56, -30.6, -9, -30.2, PLAYA_Y - .05); cont(-20.2, -60, -19.9, -46, -.05); 
  o.color('#8a857a'); for (let k = 0; k < 90; k++) { const a = R(), lado = k % 3, x = lado === 0 ? 22 + a * 24 : lado === 1 ? 21.6 : 46.4, z = lado === 0 ? -58.4 : -26 - a * 32, r = .7 + R() * 1.3; piedra(o, x + (R() - .5) * 1.6, -2.4 + R() * 1.4 - r * .4, z - (lado === 0 ? R() * 2 : 0), r, R); } for (let k = 0; k < 26; k++) piedra(o, -56 + R() * 47, -2.9, -31.5 - R() * 1.4, .5 + R() * 1, R);
  // el faro: franjas rojas, balcón y linterna
  const T = TORRE; o.zona = 'faro'; const cono = [[4.35, 0], [4.4, .5], [4.05, .6]], H = T.alto; o.color('#8f897e'); o.torno('f_hormigon', T.x, 0, T.z, cono, 40);
  for (let k = 0; k < 6; k++) { const r = t => 3.9 - t * 1.35, a = k / 6, b = (k + 1) / 6; o.color(k % 2 ? '#e8e0d0' : '#b5382a'); o.torno('f_yeso', T.x, .6, T.z, [[r(a), a * (H - 1)], [r(b), b * (H - 1)]], 48); }
  o.color('#e8e0d0'); o.torno('f_yeso', T.x, H - .5, T.z, [[2.5, 0], [3.3, .5], [3.4, .7], [0, .72]], 40); o.color('#24393c'); for (let k = 0; k < 28; k++) { const a = k / 28 * P * 2; o.cil('pintura', T.x + Math.cos(a) * 3.3, H + .2, T.z + Math.sin(a) * 3.3, .02, 1, { lados: 5 }); } o.aro('pintura', T.x, H + 1.2, T.z, 3.3, .035, { lados: 40 }); o.torno('pintura', T.x, H + .2, T.z, [[1.9, 0], [1.9, .7], [1.8, .75]], 24); for (let k = 0; k < 10; k++) { const a = k / 10 * P * 2; o.cil('pintura', T.x + Math.cos(a) * 1.8, H + .9, T.z + Math.sin(a) * 1.8, .045, 2.2, { lados: 6 }); } o.color('#b5382a'); o.torno('pintura', T.x, H + 3.1, T.z, [[2.2, 0], [2.1, .16], [1.2, .9], [.3, 1.3], [.2, 1.6], [.06, 2.6], [0, 2.6]], 32); o.color('#bcd4d6'); o.torno('vidrio', T.x, H + .9, T.z, [[1.78, 0], [1.78, 2.2]], 24);
  for (let k = 0; k < 5; k++) { const a = -2.4 + k * 1.1, y = 4 + k * 3.6, r = 3.9 - (y / H) * 1.35 + .02; o.en(T.x + Math.cos(a) * r, y, T.z + Math.sin(a) * r, P / 2 - a); o.color('#8f897e'); o.caja('f_hormigon', 0, -.1, 0, .9, 1.5, .16, .02); o.color(k % 2 ? '#ffb765' : '#0c0f12'); o.caja(k % 2 ? 'brillo' : 'goma', 0, 0, .07, .6, 1.2, .04, .01); o.color('#24393c'); o.caja('pintura', 0, 0, .1, .04, 1.2, .03); o.caja('pintura', 0, .6, .1, .6, .04, .03); o.fuera(); } o.color(null);
}
const PLAYA_Y = -1.6;

// De qué se sujetan los letreros de neón que no van pegados a una pared, y el de la entrada.
function sostenes(o) {
  const palo = (z, ...p) => { o.zona = z; o.cano('metal', p, .025, { recto: true, lados: 6 }); }; o.color('#3a4044');
  for (const s of [-1, 1]) { palo('terminal', [s * 2.2, 4.0, 28.18], [s * 2.2, 4.0, 28.5]); palo('costanera', [s * 2.2, 4.0, 27.82], [s * 2.2, 4.0, 27.5]); palo('hotel', [-46.92, 2.9, 35.2 + s * .6], [-46.92, 3.92, 35.2 + s * .6]); palo('muelle', [-6.64, 2.3, -20 + s * .95], [-6.64, 3.08, -20 + s * .95]); palo('muelle', [7.06, 2.3, -28.4 + s * 1.1], [7.06, 3.08, -28.4 + s * 1.1]); palo('rueda', [17.4 + s * .8, 2.05, -46.58], [17.4 + s * .8, 3.1, -46.58]); palo('costanera', [s * 1.44, 0, 22.4], [s * 1.44, 3.12, 22.4]); for (const t of [-1, 1]) palo('costanera', [s * 1.44, 2.75, 22.4], [s * 1.44, 2.75, 22.4 + t * .7]); }
  palo('costanera', [-1.44, 3.1, 22.4], [1.44, 3.1, 22.4]); o.zona = 'terminal'; for (const y of [2.62, 3.72]) o.caja('metal', 0, y, 49.86, 7.1, .08, .08, .008); o.color(null);
}

export function levanta(o, { cajas, pisos: ps, detalle = 1 }) {
  const R = dado(4242); muros(o, cajas); pisos(o, ps); marcos(o); techos(o, R); fachadas(o, R); lamparas(o, cajas); estructuras(o, R); rejas(o); sostenes(o);
  let n = 0; for (const c of COSAS) { o.zona = zonaDe(c.x, c.z) || ''; o.en(c.x, c.y || 0, c.z, G(c.giro)); (DIBUJA[c.tipo] || DIBUJA.cajon)(o, dado(100 + n++ * 17), c); o.fuera().color(null); }
  return detalle;
}
