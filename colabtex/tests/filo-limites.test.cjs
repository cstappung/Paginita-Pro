/* FILO: nadie se sale del recorrido. Las paredes no se pueden pisar por arriba,
   los edificios que se ven alrededor chocan y ningún choque te lanza lejos. Se
   comprueba con jugadas al azar que intentan escaparse desde cada punto. */
'use strict';
const test = require('node:test'), assert = require('node:assert');
const J = '../../juegos/club/filo/', M = require(J + 'motor.js'), MOV = require(J + 'motor-movimiento.js'), NIVELES = require(J + 'niveles/indice.js').filter(n => !n.oculto);
const S = require(J + 'niveles/solidos.js'), { saca } = require('../filo3d/solidos.cjs');

const dado = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const paredes = c => c.filter(b => MOV.pared(b[6]));

/* `intentos` jugadas cortas desde un punto; `ve` mira cada paso. */
function escapa(T, p, azar, intentos, ve) {
  const N = { ...T, malos: [], puntos: [], inicio: { x: p.x, y: p.y, z: p.z, giro: p.giro || 0 }, fondo: p.fondo ?? T.fondo };
  for (let i = 0; i < intentos; i++) {
    const e = M.crea(N, { inmune: true });
    for (const q of e.partes || []) { q.t = q.T; q.sellada = true; for (let k = 0; k < 6; k++) q.caja[k] = q.c0[k] + q.va[k % 3]; }   // lo que se abre a tiros, abierto
    for (let r = 0; r < 9 && !e.muertes && !e.fin; r++) {
      const giro = azar() * 4096 | 0, alza = azar() * 1000 | 0, imp = azar() < 0.6, n = 25 + azar() * 45 | 0;
      for (let k = 0; k < n && !e.muertes && !e.fin; k++) { M.paso(e, { az: -1, giro, alza, salta: k < 6 || k > n - 6, impulso: imp && k > 14 && k < 18 }); ve(e); }
    }
  }
}
const revisa = (T, donde) => e => {
  assert.ok(!(e.suelo && e.piso && MOV.pared(e.piso)), `${donde}: pisa una pared en ${[e.x, e.y, e.z].map(v => v.toFixed(1))}`);
  for (const b of T.solidos || []) assert.ok(!(e.x > b[0] && e.x < b[3] && e.y + 0.9 > b[1] && e.y + 0.9 < b[4] && e.z > b[2] && e.z < b[5]), `${donde}: dentro de un edificio en ${[e.x, e.y, e.z].map(v => v.toFixed(1))}`);
  assert.ok(Math.abs(e.x - e.xa) < 0.9 && Math.abs(e.z - e.za) < 0.9 && e.y - e.ya < 0.9, `${donde}: un choque lo lanza de ${[e.xa, e.ya, e.za].map(v => v.toFixed(1))} a ${[e.x, e.y, e.z].map(v => v.toFixed(1))}`);
};

for (const T of NIVELES.filter(n => !n.tramos)) test(`${T.id}: no hay por dónde salirse`, () => {
  const azar = dado(77); [T.inicio, ...T.puntos].forEach((p, i) => escapa(T, p, azar, 14, revisa(T, `punto ${i}`)));
});
test('«Sin fin»: no hay por dónde salirse de ningún tramo', () => {
  const T = NIVELES.find(n => n.tramos), azar = dado(78);
  for (const t of T.tramos) {
    const N = { id: 'x', cajas: t.cajas, solidos: t.solidos, puntos: [], fondo: t.fondo, meta: { x0: 900, y0: 0, z0: 0, x1: 901, y1: 1, z1: 1 } };
    t.ruta.filter(r => !r[3]).forEach((r, i) => i % 2 || escapa(N, { x: r[0], y: r[1] + 0.01, z: r[2] }, azar, 6, revisa(N, t.id)));
  }
});

const suelto = (cajas, x, y, z, solidos) => { const e = M.crea({ id: 'x', cajas, solidos, malos: [], puntos: [], inicio: { x, y, z, giro: 0 }, meta: { x0: 900, y0: 0, z0: 0, x1: 901, y1: 1, z1: 1 }, fondo: -20 }, {}); return e; };
test('una pared baja no se trepa; un estanque sí', () => {
  const piso = [-5, -1, -20, 5, 0, 5, { papel: 'piso' }];
  for (const [papel, sube] of [['fachada', false], ['estanque', true]]) {
    const e = suelto([piso, [-5, 0, -8, 5, 1.2, -5, { papel }]], 0, 0, 0); let alto = 0;
    for (let i = 0; i < 90; i++) { M.paso(e, { az: -1, giro: 0 }); if (e.suelo) alto = Math.max(alto, e.y); }
    assert.equal(alto > 1.1, sube, papel);
  }
});
test('pisar un edificio de afuera es caerse; chocarlo de lado, no', () => {
  const piso = [-5, -1, -6, 5, 0, 5, { papel: 'piso' }], cae = suelto([piso], 0, 0, 0, [[-5, -40, -30, 5, -3, -6.1]]), choca = suelto([piso], 0, 0, 0, [[-5, -40, -30, 5, 9, -5]]);
  for (let i = 0; i < 160; i++) { M.paso(cae, { az: -1, giro: 0 }); M.paso(choca, { az: -1, giro: 0 }); }
  assert.equal(cae.muertes, 1); assert.equal(choca.muertes, 0); assert.ok(choca.z > -4.7);
});
test('dos techos a la vez no te suben encima (la cortina recogida bajo el dintel)', () => {
  const e = suelto([[-5, -1, -20, 5, 0, 5, { papel: 'piso' }], [-5, 3.1, -5, 5, 8, 5, { papel: 'x' }], [-5, 3.02, -5, 5, 6, 5, { papel: 'cortina' }]], 0, 0, 0);
  for (let i = 0; i < 60; i++) { M.paso(e, { az: -1, giro: 0, alza: 1000, salta: i < 6, impulso: i > 8 && i < 12 }); assert.ok(e.y < 1.5); }
});
test('los edificios son los de la ciudad fabricada: tras hornear, correr filo3d/solidos.cjs', () => {
  assert.deepEqual(S, saca());
  for (const T of NIVELES) if (!T.tren) assert.ok((T.tramos ? T.tramos : [T]).every(t => t.solidos.length > 5 && paredes(t.cajas).length > 3), T.id);
});
