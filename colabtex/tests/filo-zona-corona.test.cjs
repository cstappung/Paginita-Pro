'use strict';
/* FILO, La Corona (desde los 20.000 m): notas en juegos/club/filo/zonas/CORONA.md.
   Aquí se juega con el motor de verdad: el robot cruza todos los tramos con las tres
   armas, y cada rival mata a quien lo ignora y cae ante quien lo hace bien. */
const { test } = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const J = path.join(__dirname, '../../juegos/club/filo'), de = f => require(path.join(J, f));
const M = de('motor.js'), R = de('robot.js'), SF = de('niveles/sinfin.trazado.js'), ZONA = de('zonas/indice.js').find(z => z && z.id === 'corona'), Z = ZONA.reglas, ARMAS = ['katana', 'martillo', 'pistola'], H = 8.6;
const T = M.infinito.trazado(SF), nZ = T.zonas.findIndex(z => z && z.id === 'corona');

/* Corre `seg` segundos con el robot. */
function corre(o, seg, cada) { const e = M.crea(T, o), r = R.crea(e.trazado); for (let i = 0; i < seg * 120 && !e.fin; i++) { M.paso(e, r.lee(e)); for (const q of e.ev) if (['tramo', 'revive', 'zona'].includes(q[0])) r.ubica(e); if (cada && cada(e, i) === false) break; } return e; }

test('está en su lugar y tiene con qué durar', () => {
  assert.equal(T.zonas[nZ].desde, 10000); assert.ok(ZONA.tramos.length >= 20);
  assert.ok(ZONA.tramos.filter(t => t.ruta.some(r => r[3] === 'voltea' || r[3] === 'gira')).length >= ZONA.tramos.length * .7, 'casi todos piden darse vuelta');
});

for (const arma of ARMAS) test('el robot cruza todos los tramos con ' + arma, () => {
  const falta = new Set(ZONA.tramos.map(t => t.id)), lento = []; let muertes = 0, metros = 0;
  for (let s = 1; s < 14 && falta.size; s++) {
    let n = -1, t0 = 0, id = ''; const e = corre({ semilla: s * 91, desde: 13000, inmune: true, arma }, 100, e => { if (e.arma !== arma) return false; const g = e.inf; if (g.n === n) { if (e.reloj - t0 > 120 * 45) { lento.push(id); return false; } return true; } if (id) falta.delete(id); n = g.n; t0 = e.reloj; id = ZONA.tramos[g.puestos.find(p => p.n === n).k].id; });
    muertes += e.muertes; metros += e.inf.metros - 13000;
  }
  assert.deepEqual(lento, [], 'se quedó pegado'); assert.deepEqual([...falta], [], 'sin cruzar'); assert.ok(muertes * 400 < metros, `cae demasiado: ${muertes} veces en ${metros | 0} m`);
});

test('de los 20.000 a pasados los 30.000: la dureza llega al tope y la carrera sigue igual', () => {
  const e = corre({ semilla: 5, desde: 14500, inmune: true, arma: 'katana' }, 110), vistos = new Set(); assert.ok(e.inf.metros > 15300 && e.inf.dura === 1 && e.inf.zona === nZ);
  assert.equal(M.crea(T, { semilla: 5, desde: 30000 }).inf.dura, 1); for (let s = 1; s < 5; s++) for (const p of M.crea(T, { semilla: s, desde: 16000 }).inf.puestos) vistos.add(p.k); assert.ok(vistos.size > 4);
});

test('misma semilla, misma carrera; y con otra, otra', () => {
  const f = s => { const e = corre({ semilla: s, desde: 10000, arma: 'katana', inmune: true }, 40); return [e.x, e.y, e.z, e.inf.metros, e.cor.vueltas, e.muertes].join(); }; assert.equal(f(8), f(8)); assert.notEqual(f(8), f(9));
});

test('dar la vuelta dos veces deja el mundo como estaba', () => {
  const e = corre({ semilla: 3, desde: 11000, arma: 'katana', inmune: true }, 6); if (e.cor.volt) Z.gira(e); const foto = () => JSON.stringify([e.x, e.y, e.vx, e.vy, e.cajas, e.trazado.ruta, e.malos.filter(m => m.vivo).map(m => [m.x, m.y, m.giro, m.fx, !!m.inv]), e.balas], (k, v) => typeof v === 'number' ? Math.round(v * 1e6) / 1e6 + 0 : v);
  const a = foto(); Z.gira(e, e.x, e.y + 4); assert.notEqual(foto(), a); Z.gira(e); assert.equal(foto(), a);
});

/* ---------- rival por rival, en una sala de piso y techo ---------- */
const E = de('zonas/escribe.js')(), P = (p, y0, y1, papel) => p.caja(-9, y0, -90, 9, y1, 0, { papel }); for (let i = 0; i < 7; i++) E.tramo('sala' + i, 'Sala', 90, [0, 0], 0, p => { P(p, -1.1, 0, 'losa'); P(p, H, H + 1.1, 'cielo'); p.va(0, 0, -80); });
const SALA = { ...SF, zonas: [SF.zonas[0], { ...ZONA, ...E.zona({ id: 'corona', nombre: 'Sala', cuerpos: ZONA.cuerpos, letras: ZONA.letras, salen: ZONA.salen, alto: 40, ciudad: false, cruces: false, reglas: ZONA.reglas }), desde: 5000 }] };
/* Un rival (o dos gemelos) a `d` metros; `haz(e, i, m)` son los botones. Dice qué pasó. */
function duelo(tipo, d, y, haz, { arma = 'katana', seg = 6, dos } = {}) {
  const e = M.crea(SALA, { semilla: 4, desde: 5000, arma }), v = [], I = []; for (const m of e.malos) { if (I.length < (dos ? 2 : 1) && m.tipo === tipo) I.push(e.malos.indexOf(m)); m.vivo = false; m.sellado = true; } e.x = 0; e.z = -20; e.y = 0; e.inf.sombra = 1e6;
  I.forEach((i, k) => { const m = e.malos[i]; Object.assign(m, { vivo: true, sellado: false, x: 0, z: e.z - d, x0: 0, z0: e.z - d, y: k ? H - 2.2 : y, y0: k ? H - 2.2 : y, giro: 2048, estado: 'quieto', t: 0, ap: 0, ve: false, abierto: 0, lista: 0, par: -1, vx: 0, vz: 0, levanta: 0, cruza: 0, roto: false }); });
  if (dos) { e.malos[I[0]].par = I[1]; e.malos[I[1]].par = I[0]; } Z.acomoda(e); const memo = {};
  for (let i = 0; i < seg * 120 && !e.muerto; i++) { e.inf.sombra = 1e6; M.paso(e, { giro: e.giro, ...haz(e, i, e.malos[I[0]], memo) }); for (const q of e.ev) v.push(q[0] + (typeof q[1] === 'string' ? ':' + q[1] : '')); }
  return { e, v, m: e.malos[I[0]], otro: e.malos[I[1]], murio: e.muerto ? e.herida || e.causa || v.at(-1) : '' };
}
const doble = (i, t) => ({ salta: i >= t && i < t + 5 || i >= t + 22 && i < t + 27 }), nada = () => ({ ax: .1 }), quieto = (e, i) => ({ az: i < 4 ? -1 : 0 });

test('Reflejo: de cabeza no le entra nada y mata a quien espera; date vuelta y cae', () => {
  assert.match(duelo('reflejo', 14, H - 2.2, quieto).v.join(), /dispara.*muere/); const m = duelo('reflejo', 14, H - 2.2, nada).m; assert.ok(m.inv > 0);
  const q = duelo('reflejo', 12, H - 2.2, (e, i, m) => ({ az: Math.abs(e.z - m.z) > 1.8 ? -1 : 0, ...doble(i, 12), tajo: e.suelo && m.abierto > 0 && Math.abs(e.z - m.z) < 2.8 && i % 24 < 3 })); assert.ok(q.v.includes('sorprende') && !q.m.vivo && !q.murio, q.v.join());
});
test('Plomo: de frente rebota todo, su onda barre a quien se queda, y cayéndole encima se rompe (con las tres armas)', () => {
  assert.match(duelo('plomo', 7, 0, nada).v.join(), /golpea.*muere:onda/);
  for (const arma of ARMAS) {
    const f = duelo('plomo', 4, 0, (e, i) => ({ az: -1, tajo: i % 40 < 4 }), { arma, seg: 1.4 }); assert.ok(f.m.vivo, arma + ' de frente');
    const q = duelo('plomo', 24, 0, (e, i, m, o) => { if (e.cor.volt && e.suelo && !o.t && e.z - m.z < 6.4) o.t = i; return { az: -1, ...doble(i, o.t || 8) }; }, { arma }); assert.ok(q.v.includes('aplasta') && !q.m.vivo && !q.murio, arma + ': ' + q.v.join());
  }
});
test('Satélite: la estrella persigue a quien corre en línea recta; la vuelta a último momento la pierde y la espada la devuelve', () => {
  assert.match(duelo('satelite', 20, 3.7, nada).v.join(), /muere:estrella/);
  const lejos = e => e.balas[0] ? Math.hypot(e.balas[0].x - e.x, e.balas[0].z - e.z) : 99;
  const a = duelo('satelite', 20, 3.7, (e, i, m, o) => { if (lejos(e) < 6 && !o.t) o.t = i; return { ax: .1, ...(o.t && doble(i, o.t)) }; }, { seg: 3.4 }); assert.ok(a.v.includes('voltea') && !a.murio, 'a ' + a.v.join());
  const b = duelo('satelite', 20, 3.7, (e, i) => ({ ...quieto(e, i), tajo: lejos(e) < 2.6 })); assert.ok(b.v.includes('devuelve') && !b.m.vivo, 'b ' + b.v.join() + b.murio);
});
test('Gemelos: si cae uno, el otro lo levanta; hay que ir por el que queda', () => {
  const q = duelo('gemelo', 6, 0, (e, i, m, o) => ({ az: m.vivo && !o.ya && e.z - m.z > 1.9 ? -1 : (o.ya = 1, 0), tajo: e.z - m.z < 2.6 && !o.no && (o.no = i % 20 > 3 ? 0 : 0, i % 20 < 4), ax: 0 }), { dos: true, seg: 7 });
  assert.ok(q.v.includes('llama') && q.v.includes('levanta'), q.v.join()); assert.ok(q.otro.vivo);
});
test('nadie se da vuelta hacia el vacío ni dos veces en el mismo salto', () => {
  const q = duelo('satelite', 60, 3.7, (e, i) => ({ salta: i % 12 < 5 }), { seg: 2 }); assert.ok(q.v.filter(x => x === 'voltea').length <= q.v.filter(x => x === 'salto').length + 1, q.v.join());
});
