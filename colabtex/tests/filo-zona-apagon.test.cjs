'use strict';
/* FILO «Sin fin», 15.000 a 20.000 m: La Penumbra (notas: juegos/club/filo/PENUMBRA.md).
   El robot cruza cada tramo con cada arma, cada rival mata si no haces nada y muere
   si haces lo que pide (y no de otra manera), y la semilla repetida da lo mismo. */
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const J = path.join(__dirname, '../../juegos/club/filo'), S = path.join(__dirname, '../src/filo');
const M = require(path.join(J, 'motor.js')), R = require(path.join(J, 'robot.js')), SF = require(path.join(J, 'niveles/sinfin.trazado.js')), Z = require(path.join(J, 'zonas/apagon.zona.js'));
const ARMAS = ['katana', 'martillo', 'pistola'];

/* Un patio parejo de 24 m de ancho con un solo rival a 30 m: cada regla por separado. */
function patio(letra, { farol = [], tablero, arma = 'katana', semilla = 5 } = {}) {
  const E = require(path.join(J, 'zonas/escribe.js'))();
  for (let i = 0; i < 7; i++) E.tramo('patio' + i, 'Patio', 90, [0, 0], 0, p => {
    p.techo(-12, 0, 12, -90, 0); if (!i) { p.sitio(0, 0, -30, letra, { solo: true }); for (const f of farol) p.dato('farol', { y: 0, r: 4, fila: false, ...f }); if (tablero) p.dato('tablero', { x: 11.8, y: 1.35, z: tablero }); }
    p.va(0, 0, -3); p.va(0, 0, -86); });
  const z = { ...E.zona({ ...Z, id: 'patio', desde: undefined, salen: { s: 0, b: 0, f: 0 } }), desde: 15000, entrada: 0 }, e = M.crea({ ...SF, zonas: [SF.zonas[0], null, null, z] }, { semilla, desde: 15000, arma });
  const m = e.malos.find(q => q.vivo && q.tipo === Z.letras[letra]); assert.ok(m, 'hay un ' + Z.letras[letra]); e.inf.vidas = 99; return { e, m, i: e.malos.indexOf(m) };
}
const en = (e, x, z, giro = 0) => { e.x = x; e.z = z; e.y = 0; e.vx = e.vz = e.vy = 0; e.giro = giro; };
/* `que(k)`: lo que se aprieta en el paso k (120 por segundo). */
function corre(e, pasos, que = () => ({}), para) { const ev = []; M.paso(e, { giro: e.giro, az: 1 }); for (let k = 0; k < pasos; k++) { M.paso(e, { giro: e.giro, ...que(k) }); for (const q of e.ev) ev.push(q.slice()); if (para && para(ev)) break; } return ev; }
const hay = (ev, n) => ev.some(q => q[0] === n);

for (const arma of ARMAS) test(`se cruzan los diez tramos con ${arma}`, () => {
  assert.equal(Z.tramos.length, 10);
  Z.tramos.forEach((t, k) => {
    const T = { ...SF, zonas: SF.zonas.map(z => z && z.id === 'apagon' ? { ...z, entrada: k } : z) }, e = M.crea(T, { semilla: 40 + k, desde: 15000, arma }), r = R.crea(e.trazado); e.inf.vidas = 99;
    let i = 0; for (; i < 120 * 60 && !e.fin && e.inf.metros < 15000 + t.L + 3; i++) M.paso(e, r.lee(e)); assert.ok(e.inf.metros >= 15000 + t.L + 3, `${t.id} con ${arma}: quedó en ${Math.round(e.inf.metros - 15000)} de ${t.L} m`);
  });
});

test('quien no hace nada muere: a manos de la sombra, del búho y del farsante', () => {
  for (const [l, causa] of [['s', 'sombra'], ['b', 'buho'], ['f', 'farsante']]) {
    const { e, m } = patio(l); en(e, 0, m.z + (l === 'b' ? 2.4 : 5)); const ev = corre(e, 1200, () => ({}), v => hay(v, 'muere')); const x = ev.find(q => q[0] === 'muere'); assert.ok(x, causa + ' no mata'); assert.equal(x[1], causa);
  }
});
test('a oscuras la sombra es humo; con el impulso queda de carne y se corta', () => {
  let { e, m, i } = patio('s'); en(e, 0, m.z + 2); let ev = corre(e, 40, k => ({ tajo: k === 2 }), v => hay(v, 'atraviesa')); assert.ok(hay(ev, 'atraviesa') && m.vivo, 'el filo la atraviesa');
  ({ e, m, i } = patio('s')); en(e, 0, m.z + 6); ev = corre(e, 130, k => ({ impulso: k === 0, tajo: k > 14 && k % 30 === 0 }), v => hay(v, 'corta')); assert.ok(ev.some(q => q[0] === 'encandila' && q[1] === i)); assert.ok(!m.vivo, 'encandilada se corta');
});
test('bajo un farol la sombra se corta sin impulso, y con el mazo o la pistola también cae', () => {
  let { e, m } = patio('s', { farol: [{ x: 0, z: -30 }] }); en(e, 0, m.z + 2.2); corre(e, 40, k => ({ tajo: k === 3 })); assert.ok(!m.vivo);
  for (const arma of ['martillo', 'pistola']) { ({ e, m } = patio('s', { arma, farol: [{ x: 0, z: -30 }] })); en(e, 0, m.z + 2.6); corre(e, 160, k => ({ tajo: k % 40 === 3 })); assert.ok(!m.vivo, arma); }
});
test('el búho dispara a quien está en la luz y no ve a quien va por lo oscuro', () => {
  const quieto = farol => { const { e, m } = patio('b', { farol }); m.fx = 0; m.fz = 1; en(e, 10, m.z - 5); return { m, ev: corre(e, 360) }; };
  assert.ok(hay(quieto([{ x: 10, z: -35 }]).ev, 'dispara'), 'en la luz dispara'); assert.ok(!hay(quieto([]).ev, 'dispara'), 'fuera del foco y a oscuras no');
});
test('de frente el búho se cubre; deslizándose se le entra', () => {
  let { e, m } = patio('b'); en(e, 0, m.z + 2.2); m.fx = 0; m.fz = 1; let ev = corre(e, 20, k => ({ tajo: k === 8 })); assert.ok(m.vivo && (hay(ev, 'para') || hay(ev, 'cruza')), 'se cubre');
  ({ e, m } = patio('b')); en(e, 0, m.z + 7); e.vz = -11; m.fx = 0; m.fz = 1; ev = corre(e, 150, k => ({ desliza: k < 100, az: 1, tajo: k === 36 })); assert.ok(!m.vivo, 'por abajo cae');
});
test('con luz el farsante son tres: pegarle a una copia no lo mata y las copias se acaban', () => {
  const { e, m, i } = patio('f', { farol: [{ x: 0, z: -30, r: 14 }] }); en(e, 0, m.z + 9); const ev = corre(e, 200, () => ({}), () => m.copias && m.copias.length && m.abre >= 1); assert.ok(ev.some(q => q[0] === 'parte' && q[1] === i)); assert.equal(m.copias.length, 2);
  const o = patio('f'); en(o.e, 0, o.m.z + 9); assert.ok(!hay(corre(o.e, 90), 'parte'), 'a oscuras es uno solo');
  const c = m.copias[0]; e.x = c.x; e.z = c.z + 1.6; e.vx = e.vz = 0; e.giro = 0; const e2 = corre(e, 40, k => ({ tajo: k === 1 })); assert.ok(hay(e2, 'copia') && m.vivo, 'era de papel');
});
test('el tablero prende la cuadra y encandila a las sombras de ese tramo', () => {
  const { e, m } = patio('s', { farol: [{ x: 0, z: -30, r: 6, fila: true }], tablero: -24 }); en(e, 10.4, -24, -1024); assert.ok(!Z.reglas.alumbra(e, 0, 1, -30));
  const ev = corre(e, 40, k => ({ tajo: k === 2 })); assert.ok(hay(ev, 'tablero')); assert.ok(Z.reglas.farol(e, 0, 0, -30)); assert.ok(m.abierto > 0 || !m.vivo);
});
test('la misma semilla da la misma carrera', () => {
  const va = () => { const e = M.crea(SF, { semilla: 9, desde: 15000, arma: 'katana' }), r = R.crea(e.trazado); for (let i = 0; i < 3000 && !e.fin; i++) M.paso(e, r.lee(e)); return JSON.stringify([e.x, e.y, e.z, e.inf.metros, e.inf.vidas, e.pen, e.malos.map(m => [m.x, m.z, m.estado])]); }; assert.equal(va(), va());
});
test('siempre hay un paso oscuro y uno alumbrado, y todo tramo con tablero tiene qué prender', () => {
  for (const t of Z.tramos) { const d = t.datos || {}; assert.ok((d.farol || []).some(f => !f.fila), t.id + ' tiene un farol prendido'); if (d.tablero) assert.ok(d.farol.some(f => f.fila), t.id); else assert.ok(!d.farol.some(f => f.fila), t.id); }
});
test('cada sonido que pide la zona existe, y pesa menos de 6 MB', () => {
  const t = fs.readFileSync(path.join(S, 'zonas/apagon.js'), 'utf8'), n = new Set([...t.matchAll(/s\.(?:efecto|lazo)\('(\w+)'/g)].map(q => q[1])), A = Z.audio.efectos; n.delete('humo'); assert.ok(n.size > 6);
  for (const k of [...n, 'humo1', 'humo2', 'parte', 'junta', 'saltaSombra1', ...Object.values(Z.audio.suena).filter(k => typeof k === 'string' && k !== 'avisaVigia')]) assert.ok(A[k], k);
  let b = fs.statSync(path.join(J, 'audio/penumbra.mp3')).size; for (const f of fs.readdirSync(path.join(J, 'niveles'))) if (/^apagon[-.]/.test(f)) b += fs.statSync(path.join(J, 'niveles', f)).size;
  for (const f of fs.readdirSync(path.join(J, 'combate'))) if (/^(sombra|buho|farsante)[._]/.test(f)) b += fs.statSync(path.join(J, 'combate', f)).size; assert.ok(b < 6 * 1048576, (b / 1048576).toFixed(2) + ' MB');
});
