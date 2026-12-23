/* La ciudad del tren (nivel 3) pasa entera por todo el recorrido: lo que se
   mueve no puede atravesar lo que va quieto con el tren, ni los pórticos, ni el
   lugar de quien juega, ni otra cosa que también se mueve. Como avanza en línea
   recta por z, basta comparar de frente (x, y): si dos siluetas se tocan ahí, se
   cruzan en algún momento de la vuelta. Se mira la malla ya fabricada. */
'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const DIR = path.join(__dirname, '../../juegos/club/filo/niveles');
const M = require('../../juegos/club/filo/motor.js'), traza = require('../../juegos/club/filo/niveles/techos3.trazado.js'), J = JSON.parse(fs.readFileSync(path.join(DIR, 'techos3.json')));
const malla = f => zlib.inflateSync(fs.readFileSync(path.join(DIR, f))), D = malla('techos3.bin');

const GRUPOS = ['pbr', 'fino', 'calco', 'luz', 'cuarto'];     // mismo orden que filo3d/malla.py
/* cada cuadro del sector como caja [x0,y0,z0,x1,y1,z1] (ver columnas() de hornea.py) */
function cuadros(s, D) {
  const sale = []; let o = s.b[0];
  for (const g of GRUPOS) {
    const n = s.n[g]; if (!n) continue;
    const v = (c, q) => D[o + c * n + q] | D[o + (12 + c) * n + q] << 8, ac = [0, 0, 0];
    for (let q = 0; q < n; q++) {
      const b = [0, 0, 0, 0, 0, 0], P = [[], [], [], []];
      for (let j = 0; j < 3; j++) {
        const p = ac[j] = (ac[j] + v(j, q)) & 0xffff, a = v(3 + j, q), c = v(6 + j, q), r = v(9 + j, q), e = [p, p + a, p + a + c + r, p + c].map(k => s.o[j] + (k & 0xffff) * s.e);
        b[j] = Math.min(...e); b[j + 3] = Math.max(...e); e.forEach((k, i) => { P[i][j] = k; });
      }
      b.P = P;
      sale.push(b);
    }
    o += n * (24 + 16 + 6 + (g === 'pbr' || g === 'fino' || g === 'calco' ? 16 : 0) + 4);
  }
  assert.equal(o, s.b[0] + s.b[1], 'la malla se leyó entera');
  return sale;
}
const via = J.sectores.filter(s => s.via).flatMap(s => cuadros(s, D)), quieto = J.sectores.filter(s => !s.via).flatMap(s => cuadros(s, D));
const torres = J.torres.map(([x, up, z, w, h, d]) => [x - w / 2, up - h, z - d / 2, x + w / 2, up, z + d / 2]);

/* silueta de frente en casillas de 10 cm */
const PASO = .1, X0 = -60, Y0 = -20, NX = 1200, NY = 700;
function silueta(cajas, margen) {
  const m = new Int32Array(NX * NY).fill(-1), en = (v, o, n) => Math.min(n - 1, Math.max(0, Math.floor((v - o) / PASO)));
  cajas.forEach((b, i) => { for (let x = en(b[0] - margen, X0, NX); x <= en(b[3] + margen, X0, NX); x++) for (let y = en(b[1] - margen, Y0, NY); y <= en(b[4] + margen, Y0, NY); y++) m[y * NX + x] = i; });
  return m;
}
function sinCruce(a, b, que, margen = .05) {
  const A = silueta(a, margen), B = silueta(b, margen), malos = new Map();
  for (let i = 0; i < A.length; i++) if (A[i] >= 0 && B[i] >= 0) malos.set(`${a[A[i]].map(v => v.toFixed(1))} con ${b[B[i]].map(v => v.toFixed(1))}`, 1);
  assert.equal(malos.size, 0, `${que}: ${[...malos.keys()].slice(0, 6).join(' | ')}`);
}
const cajas = traza.cajas.map(c => c.slice(0, 6));
// el marco de moviles.js: mástiles por fuera del tren y cercha arriba; más lo que hiere
const portico = [[-5.92, -6, 0, -5.24, 5.96, 1], [5.24, -6, 0, 5.92, 5.96, 1], [-5.92, 4.1, 0, 5.92, 6, 1]], hiere = traza.moviles.tipos.map(t => [t.caja[0], t.caja[1], 0, t.caja[2], t.caja[3], 1]);
const jugador = [[-4.6, -4, 0, 15, 9, 1]];

test('la vía no atraviesa el tren, los muros ni a quien juega', () => {
  assert.ok(via.length > 5000 && quieto.length > 5000);
  sinCruce(via, cajas, 'vía y cajas del trazado'); sinCruce(via, quieto, 'vía y lo que viste al tren', 0); sinCruce(via, jugador, 'vía y quien juega');
});
test('quien salta fuera del tren cae antes de entrar en un edificio que pasa', () => {
  const [a, b] = traza.lados, altos = via.filter(q => q[4] > -4 && (q[0] < a || q[3] > b) && q[3] - q[0] < 30);
  for (const q of altos) assert.ok(q[3] < a - .2 || q[0] > b + .2, `la vía asoma dentro de los lados: ${q}`);
  for (const giro of [Math.PI / 2, -Math.PI / 2]) {
    const e = M.crea({ ...traza, malos: [], inicio: { x: 0, y: 6, z: 0, giro } }); let n = 0;
    while (!e.muertes && n++ < 600) { M.paso(e, { az: -1, giro, salta: n % 20 === 0, impulso: n % 30 === 0 }); assert.ok(e.x > a - .5 && e.x < b + .5); }
    assert.ok(e.muertes, 'cae');
  }
});
test('las torres pasan por fuera del tren, de la vía y de La Corona', () => {
  assert.ok(torres.length > 300);
  sinCruce(torres, cajas, 'torres y cajas'); sinCruce(torres, quieto, 'torres y tren'); sinCruce(torres, via, 'torres y vía'); sinCruce(torres, jugador, 'torres y quien juega');
  for (const t of torres) assert.ok(t[0] > J.corona[0] + 42 || t[3] < J.corona[0] - 42, `torre dentro de La Corona: ${t}`);
});
test('las torres no se tocan entre ellas, tampoco donde la vuelta empalma', () => {
  assert.ok(J.vuelta > 0);
  // una torre puede llevar otra más angosta encima: esa va contenida en la de abajo
  const dentro = (a, b) => a[0] >= b[0] - .01 && a[3] <= b[3] + .01 && a[2] >= b[2] - .01 && a[5] <= b[5] + .01;
  for (let i = 0; i < torres.length; i++) for (let k = i + 1; k < torres.length; k++) for (const s of [-J.vuelta, 0, J.vuelta]) {
    const a = torres[i], b = torres[k].map((v, j) => j % 3 === 2 ? v + s : v);
    if (a[0] < b[3] && a[3] > b[0] && a[2] < b[5] && a[5] > b[2] && a[1] < b[4] && a[4] > b[1]) assert.ok(dentro(a, b) || dentro(b, a), `${a} con ${b}`);
  }
});
test('los pórticos pasan sin tocar los muros, los postes ni los edificios', () => {
  // corren con la vía: con ella basta no compartir lugar. Nacen en `desde`: lo que está más adelante no los ve.
  const cruza = quieto.filter(b => b[5] > traza.moviles.desde + 1), alcanza = cajas.filter(b => b[5] > traza.moviles.desde + 1);
  sinCruce(portico, alcanza, 'pórtico y cajas'); sinCruce(portico, cruza, 'pórtico y tren'); sinCruce(hiere, alcanza, 'lo que hiere y cajas', -.02);
  sinCruce(portico, via.filter(b => b[4] > -3), 'pórtico y vía');
});
test('la malla del celular conserva las piezas grandes: el piso de la vía se perdía', () => {
  const grandes = c => c.filter(b => Math.max(b[3] - b[0], b[5] - b[2]) > 15).map(b => b.map(v => v.toFixed(0) * 1).join()).sort(), chica = JSON.parse(fs.readFileSync(path.join(DIR, 'm/techos3.json'))), C = malla('m/techos3.bin');
  const a = grandes([...quieto, ...via]), b = grandes(chica.sectores.flatMap(s => cuadros(s, C)));
  assert.ok(a.length > 50); assert.ok(Math.abs(a.length - b.length) < 3, `${a.length} y ${b.length}`);
  assert.ok(b.some(q => /,-5,-80,/.test(q)), 'está el piso de la vía');
});

/* Nivel 4, el puerto: con la pistola se mueven cosas (`partes`) y hay a qué
   dispararle (`blancos`). La ciudad no puede ocupar por donde pasan ni tapar un
   blanco desde el recorrido. Mientras el trazado no esté en la rama, se salta. */
const P4 = path.join(DIR, 'techos4.trazado.js'), falta = !fs.existsSync(P4) && 'falta el trazado del nivel 4';
const puerto = () => { const q = malla('techos4.bin'); return JSON.parse(fs.readFileSync(path.join(DIR, 'techos4.json'))).sectores.flatMap(s => cuadros(s, q)); };
test('puerto: queda libre todo lo que recorren las partes que se mueven a tiros', { skip: falta }, () => {
  const T = require(P4), Q = puerto(), m = .06; assert.ok(T.partes.length > 5 && Q.length > 20000);
  for (const p of T.partes) {
    const c = p.caja, lo = [0, 1, 2].map(i => Math.min(c[i], c[i] + p.va[i]) + m), hi = [0, 1, 2].map(i => Math.max(c[i + 3], c[i + 3] + p.va[i]) - m);
    // la cortina se guarda dentro del dintel: la cara de abajo del dintel es la ranura por donde entra
    const malos = Q.filter(b => [0, 1, 2].every(i => b[i] < hi[i] && b[i + 3] > lo[i]) && !(p.tipo === 'cortina' && b[4] - b[1] < .02 && Math.abs(b[1] - c[4]) < .1));
    assert.equal(malos.length, 0, `${p.tipo} ${c.slice(0, 6)}: ${malos.slice(0, 4).map(b => b.map(v => v.toFixed(2))).join(' | ')}`);
  }
});
test('puerto: ninguna torre se mete en el camino ni en una puerta', { skip: falta }, () => {
  const T = require(P4), F = JSON.parse(fs.readFileSync(path.join(DIR, 'techos4.json'))).torres.map(([x, up, z, w, h, d]) => [x - w / 2, up - h, z - d / 2, x + w / 2, up, z + d / 2]);
  T.ruta.slice(1).forEach((q, i) => { if (T.ruta[i][3]) return; const a = T.ruta[i], n = Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1], q[2] - a[2]) / .25); for (let k = 0; k <= n; k++) {
    const [x, y, z] = [0, 1, 2].map(j => a[j] + (q[j] - a[j]) * k / n), t = F.find(b => b[0] < x + .8 && b[3] > x - .8 && b[1] < y + 2 && b[4] > y + .1 && b[2] < z + .8 && b[5] > z - .8); assert.ok(!t, `torre ${t} en el camino, en ${[x, y, z]}`); } });
});
test('puerto: nada tapa un blanco desde el recorrido', { skip: falta }, () => {
  const T = require(P4), Q = puerto(), solidos = [...T.cajas, ...T.partes.map(p => p.caja)], S = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], E = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const corta = (o, d, c) => { let a = 0, b = 1; for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) { if (o[i] < c[i] || o[i] > c[i + 3]) return false; continue; } const p = (c[i] - o[i]) / d[i], q = (c[i + 3] - o[i]) / d[i]; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } return a <= b; };
  const tri = (o, d, A, B, C) => { const u = S(B, A), v = S(C, A), p = X(d, v), k = E(u, p); if (Math.abs(k) < 1e-12) return false; const t = S(o, A), a = E(t, p) / k; if (a < 0 || a > 1) return false; const q = X(t, u), b = E(d, q) / k; if (b < 0 || a + b > 1) return false; const r = E(v, q) / k; return r > 0 && r < 1; };
  for (const b of T.blancos) {
    let libres = 0; const malos = [];
    T.ruta.slice(1).forEach((q, i) => { const a = T.ruta[i], n = Math.max(1, Math.round(Math.hypot(q[0] - a[0], q[2] - a[2]) / 2)); for (let k = 0; k < n; k++) {
      const o = [0, 1, 2].map(j => a[j] + (q[j] - a[j]) * k / n), g = S([b.x, b.y, b.z], o), L = Math.hypot(...g);
      if (L < 3.5 || L > 28 || g[0] * (q[0] - a[0]) + g[2] * (q[2] - a[2]) < 0) continue;
      for (const h of [.7, 1.62]) { const O = [o[0], o[1] + h, o[2]], d = S([b.x, b.y, b.z], O).map(v => v * (1 - (b.r + .05) / L)); if (solidos.some(c => corta(O, d, c))) continue; libres++; const m = Q.find(c => corta(O, d, c) && (tri(O, d, c.P[0], c.P[1], c.P[2]) || tri(O, d, c.P[0], c.P[2], c.P[3]))); if (m) malos.push(`${O.map(v => v.toFixed(1))} por ${m.map(v => v.toFixed(1))}`); }
    } });
    assert.ok(libres > 1, `${b.tipo} en ${b.x},${b.y},${b.z}: se ve desde ${libres} puntos`); assert.equal(malos.length, 0, `${b.tipo} en ${b.x},${b.y},${b.z}: ${malos.slice(0, 4).join(' | ')}`);
  }
});
