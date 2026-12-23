'use strict';
/* FILO con pistola (motor-disparo.js y techos4): sin disparar no se avanza,
   seis balas y recarga, escudo, ronin, bidón, y revivir deja todo como estaba. */
const { test } = require('node:test'), assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const J = path.join(__dirname, '../../juegos/club/filo'), M = require(path.join(J, 'motor.js')), R = require(path.join(J, 'robot.js'));
const T4 = require(path.join(J, 'niveles/indice.js')).find(n => n.id === 'techos4');
const G = 4096 / (2 * Math.PI);

/* Una plataforma pelada con lo que se le ponga encima. */
const sala = mas => ({ ...T4, cajas: [[-20, -2, -60, 20, 0, 10]], malos: [], blancos: [], partes: [], guia: [], puntos: [], ruta: [], inicio: { x: 0, y: 0, z: 0, giro: 0 }, meta: { x0: 15, y0: 0, z0: 5, x1: 16, y1: 1, z1: 6 }, ...mas });
const vigia = (x, z, o) => ({ tipo: 'vigia', x, y: 0, z, giro: 2048, ...o });
function mesa(T, op = { inmune: true }) {
  const e = M.crea(T, op), ev = []; let giro = 0, alza = 0;
  const paso = (en = {}, n = 1) => { for (let i = 0; i < n; i++) { M.paso(e, { giro, alza, ...en }); ev.push(...e.ev.map(q => [...q])); } };
  paso({ az: -1 }, 2);   // el reloj y los rivales parten con la primera tecla
  return { e, ev, paso, son: k => ev.filter(q => q[0] === k),
    apunta(x, y, z) { giro = Math.round(Math.atan2(-(x - e.x), -(z - e.z)) * G) & 4095; alza = Math.round(Math.atan2(y - e.y - 1.62, Math.hypot(x - e.x, z - e.z)) * G); },
    tira() { paso({ tajo: true }); paso({}, 26); } };
}

test('sin disparar no se pasa: el robot sin gatillo no llega a la meta', () => {
  const e = M.crea(T4, { inmune: true }), r = R.crea(T4);
  for (let i = 0; i < 120 * 60 && !e.fin; i++) { if (e.pasos % 600 === 0) r.ubica(e); M.paso(e, { ...r.lee(e), tajo: false, poder: false }); }
  assert.ok(!e.fin); assert.equal(e.punto, -1, 'ni al primer punto: la primera puerta está cerrada');
});
test('cada cosa que se mueve cierra el paso: con una menos, el nivel no se termina', () => {
  const grupos = T4.partes.map(p => p.con); assert.ok(grupos.length >= 9, 'momentos en que hay que disparar: ' + grupos.length);
  for (let k = 0; k < grupos.length; k++) {
    // esa parte queda sin blanco vivo que la suelte: un blanco inalcanzable
    const T = { ...T4, blancos: T4.blancos.map((b, i) => grupos[k].includes(i) ? { ...b, y: 400 } : b) }, e = M.crea(T, { inmune: true }), r = R.crea(T); let m = 0;
    for (let i = 0; i < 120 * 70 && !e.fin; i++) { if (e.muertes !== m && !e.muerto) { m = e.muertes; r.ubica(e); } M.paso(e, r.lee(e)); }
    assert.ok(!e.fin, `se terminó sin mover la parte ${k}`);
  }
});
test('seis balas, el clic en seco, y se recarga sola o al instante con el impulso', () => {
  const m = mesa(sala()); m.paso({}, 5);
  for (let i = 0; i < 6; i++) m.tira(); assert.equal(m.e.cargador, 0); assert.equal(m.son('tiro').length, 6);
  m.tira(); assert.equal(m.son('tiro').length, 6); assert.ok(m.son('seco').length + m.son('recarga').length > 0);
  m.paso({}, 240); assert.equal(m.e.cargador, 6);
  for (let i = 0; i < 6; i++) m.tira(); assert.equal(m.e.cargador, 0); m.paso({ az: -1, impulso: true }, 3); m.paso({ az: -1 }, 40); assert.equal(m.e.cargador, 6);
});
test('un tiro tumba a un vigía de frente, aunque se cubra', () => {
  for (const z of [-25, -4]) { const m = mesa(sala({ malos: [vigia(0, z)] })); m.apunta(0, 1.2, z); m.paso({}, 40); const q = m.e.malos[0]; m.apunta(q.x, 1.2, q.z); m.tira(); assert.equal(q.vivo, false, 'a ' + -z + ' m'); }
});
test('un muro tapa el tiro', () => {
  const m = mesa(sala({ cajas: [[-20, -2, -60, 20, 0, 10], [-3, 0, -11, 3, 3, -10]], malos: [vigia(0, -20)] })); m.apunta(0, 1.2, -20); m.tira();
  assert.ok(m.e.malos[0].vivo); assert.equal(m.son('pega').length, 1); assert.ok(Math.abs(m.son('pega')[0][3] + 10) < .05);
});
test('el escudo aguanta dos tiros, el tercero lo abre y el cuarto lo tumba', () => {
  const m = mesa(sala({ malos: [{ tipo: 'escudo', x: 0, y: 0, z: -14, giro: 2048 }] })), q = m.e.malos[0]; m.paso({}, 5);
  const da = () => { m.apunta(q.x, 1.1, q.z); m.tira(); };
  da(); da(); assert.equal(m.son('abre').length, 0); assert.equal(m.son('rebota').length, 2); da(); assert.equal(m.son('abre').length, 1); assert.ok(q.vivo); da(); assert.equal(q.vivo, false);
});
test('el ronin desvía las balas, menos en el dorado', () => {
  const pone = () => { const m = mesa(sala({ malos: [{ tipo: 'ronin', x: 0, y: 0, z: -9, giro: 2048 }] })); return [m, m.e.malos[0]]; };
  let [m, q] = pone(); for (let i = 0; i < 600 && q.estado !== 'acecha'; i++) m.paso(); assert.equal(q.estado, 'acecha');
  m.apunta(q.x, 1.2, q.z); m.tira(); assert.ok(q.vivo); assert.equal(m.son('rebota').length, 1);
  [m, q] = pone(); for (let i = 0; i < 1200 && q.estado !== 'ataca'; i++) m.paso(); assert.equal(q.estado, 'ataca');
  m.apunta(q.x, 1.2, q.z); m.paso({ tajo: true }); assert.equal(m.son('abre').length, 1); m.paso({}, 24); m.apunta(q.x, 1.2, q.z); m.tira(); assert.equal(q.vivo, false);
});
test('el bidón se lleva a los que tiene cerca y a los de lejos no', () => {
  const m = mesa(sala({ blancos: [{ tipo: 'bidon', x: 0, y: .55, z: -20, r: .5 }], malos: [vigia(-2, -20), vigia(2, -21), vigia(12, -20)] }));
  m.apunta(0, .55, -20); m.tira(); m.paso({}, 60); assert.equal(m.son('explota').length, 1); assert.deepEqual(m.e.malos.map(q => q.vivo), [false, false, true]);
});
test('bala contra bala: la que venía se rompe', () => {
  const m = mesa(sala({ malos: [vigia(0, -24)] }), {}); for (let i = 0; i < 900 && !m.e.balas.length; i++) m.paso({}); assert.ok(m.e.balas.length);
  m.paso({}, 20); const b = m.e.balas[0]; m.apunta(b.x, b.y, b.z); m.paso({ tajo: true }); assert.equal(m.son('choca').length, 1); assert.equal(m.e.balas.filter(x => !x.mia).length, 0);
});
test('la ráfaga da a los que están al frente y necesita estar cargada', () => {
  const m = mesa(sala({ malos: [vigia(-3, -14), vigia(0, -16), vigia(3, -14)] })); m.apunta(0, 1.2, -16); m.paso({}, 12); m.paso({ poder: true }); m.paso({}, 80);
  assert.equal(m.e.malos.filter(q => q.vivo).length, 3); m.e.poder = 1; m.paso({ poder: true }); m.paso({}, 80); assert.equal(m.e.malos.filter(q => q.vivo).length, 0);
});
test('revivir repone lo que se movió después del punto y respeta lo de antes', () => {
  const e = M.crea(T4, { inmune: true }), r = R.crea(T4); while (e.punto < 0) M.paso(e, r.lee(e));
  const antes = e.partes.map(p => p.t >= 0), b0 = e.blancos.map(b => b.vivo); assert.ok(antes.some(Boolean));
  for (let i = 0; i < 120 * 20 && e.partes.filter(p => p.t >= 0).length === antes.filter(Boolean).length && e.punto === 0; i++) M.paso(e, r.lee(e));
  assert.ok(e.partes.filter(p => p.t >= 0).length > antes.filter(Boolean).length, 'soltó otra'); const n = e.punto; if (n !== 0) return;
  M.revive(e); assert.deepEqual(e.partes.map(p => p.t >= 0), antes); assert.deepEqual(e.blancos.map(b => b.vivo), b0); assert.equal(e.cargador, 6);
});
test('la puntería asistida: va a lo que está cerca del toque y no atraviesa muros', () => {
  const m = {}; new Function('m', fs.readFileSync(path.join(__dirname, '../src/filo/punteria.js'), 'utf8').replace(/^export (function|const) (\w+)/gm, 'm.$2 = $2; $1 $2'))(m);
  const est = { x: 0, y: 0, z: 0, h: 1.8, cajas: [], balas: [], blancos: [{ vivo: true, x: 1, y: 1.62, z: -10, r: .4 }], malos: [] };
  const c = m.cercano(est, 0, 0, .15); assert.ok(c && Math.abs(c.giro + Math.atan2(1, 10) * G) < 1, 'gira hacia el blanco');
  assert.equal(m.cercano(est, 600, 0, .15), null, 'lejos del toque no ayuda'); est.cajas = [[-3, 0, -6, 3, 4, -5]]; assert.equal(m.cercano(est, 0, 0, .15), null, 'detrás de un muro tampoco');
});
test('emboscada: no está hasta que te acercas, cae en su lugar y al revivir espera de nuevo', () => {
  const T = sala({ malos: [vigia(0, -20, { salta: { a: 12, de: [-6, 5, -20] } })], puntos: [] }), m = mesa(T), e = m.e, r = e.malos[0];
  m.paso({}, 240); assert.ok(r.x > 500, 'lejos, donde nadie lo ve'); assert.equal(m.son('despierta').length, 0); assert.equal(e.balas.length, 0);
  m.apunta(0, 1.6, -20); let alto = 0, n = 0; while (r.x > 500 && n++ < 600) m.paso({ az: -1 });
  assert.ok(Math.abs(e.z + 20) <= 12.1 && Math.abs(e.z + 20) > 11, 'salta a los doce metros: ' + e.z); assert.equal(m.son('despierta').length, 1);
  for (let i = 0; i < 84; i++) { m.paso(); alto = Math.max(alto, r.y); assert.ok(!e.balas.length, 'en el aire no dispara'); }
  assert.ok(alto > 4); assert.ok(Math.abs(r.x) < .2 && r.y === 0 && Math.abs(r.z + 20) < .2, 'en su lugar: ' + [r.x, r.y, r.z]);
  M.revive(e); m.paso(); assert.ok(e.malos[0].vivo && e.malos[0].x > 500, 'espera otra vez');
});
test('en techos4, quien espera en un techo cae en suelo firme y despejado', () => {
  const S = T4.malos.filter(m => m.salta); assert.ok(S.length >= 6);
  for (const m of S) {
    assert.ok(T4.cajas.some(c => m.x > c[0] && m.x < c[3] && m.z > c[2] && m.z < c[5] && Math.abs(c[4] - m.y) < .01), 'pisa: ' + [m.x, m.y, m.z]);
    assert.ok(!T4.cajas.some(c => m.x > c[0] - .3 && m.x < c[3] + .3 && m.z > c[2] - .3 && m.z < c[5] + .3 && m.y + 1 > c[1] && m.y + 1 < c[4]), 'dentro de una caja: ' + [m.x, m.y, m.z]);
    const [x, y, z] = m.salta.de; assert.ok(T4.cajas.some(c => x > c[0] - .1 && x < c[3] + .1 && z > c[2] - .1 && z < c[5] + .1 && c[4] - y > .5 && c[4] - y < 1), 'parte escondido tras el borde de un techo: ' + [x, y, z]);
    // sale por encima del borde, no a través del muro
    const W = T4.cajas.find(c => x > c[0] && x < c[3] && z > c[2] && z < c[5] && c[4] > y), e = M.crea({ ...T4, puntos: [], malos: [m], inicio: { x: m.x, y: m.y, z: m.z + 3, giro: 0 } }, { inmune: true }), r = e.malos[0];
    for (let i = 0; i < 90; i++) { M.paso(e, { az: i ? 0 : -1 }); if (r.x > W[0] && r.x < W[3] && r.z > W[2] && r.z < W[5] && i > 25) assert.ok(r.y > W[4] - .3, 'atraviesa el muro: ' + [r.x, r.y, r.z]); }
    assert.equal(r.y, m.y);
  }
});
