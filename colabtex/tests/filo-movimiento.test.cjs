'use strict';
/* FILO, el movimiento: cada gesto hace lo que promete, nadie queda pegado y
   un robot termina cada nivel. */
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const J = path.join(__dirname, '../../juegos/club/filo');
const M = require(path.join(J, 'motor.js')), R = require(path.join(J, 'robot.js'));
const NIVELES = require(path.join(J, 'niveles/indice.js')).filter(n => n.ruta && !n.infinito);
const K = M.K;

const pista = (cajas, mas = {}) => ({ id: 'pista', nombre: 'Pista', cajas: [[-6, -1, -20, 6, 0, 10], ...cajas], malos: [], inicio: { x: 0, y: 0, z: 0, giro: 0 },
  puntos: [], meta: { x0: -1, y0: 90, z0: -1, x1: 1, y1: 91, z1: 1 }, fondo: -20, medallas: [1, 2, 3], ...mas });
/* Corre n pasos; `e(i, est)` devuelve la entrada. Junta los sucesos. */
const corre = (est, n, e) => { const ev = []; for (let i = 0; i < n; i++) { M.paso(est, e(i, est)); for (const q of est.ev) ev.push([...q, i]); } return ev; };
const hubo = (ev, que) => ev.some(q => q[0] === que), v = e => Math.hypot(e.vx, e.vz);
const ADEL = { az: -1 };

test('correr llega a su tope casi al instante y frena igual', () => {
  const e = M.crea(pista([])); corre(e, 18, () => ADEL); assert.ok(v(e) > 10.4 && v(e) <= K.corre + 1e-9);
  corre(e, 18, () => ({ poder: true })); assert.ok(v(e) < 0.1);
});
test('en diagonal no se corre más rápido', () => {
  const e = M.crea(pista([])); corre(e, 40, () => ({ az: -1, ax: 1 })); assert.ok(v(e) <= K.corre + 1e-9);
});
test('el salto sube 1,6 m y mantener la tecla no salta de nuevo', () => {
  const e = M.crea(pista([])); let alto = 0; const ev = corre(e, 240, (i, q) => { alto = Math.max(alto, q.y); return { salta: true }; });
  assert.ok(alto > 1.55 && alto < 1.65, 'alto ' + alto); assert.strictEqual(ev.filter(q => q[0] === 'salto').length, 1);
});
test('perdona saltar tarde y saltar antes de caer', () => {
  const T = pista([[-6, -1, -60, 6, 0, -24]]);
  const tarde = M.crea(T); corre(tarde, 400, (i, q) => ({ az: -1, salta: q.z < -20.9 })); assert.ok(tarde.z < -24 && tarde.y > -1, 'salto tarde');
  const e = M.crea(pista([])); const ev = corre(e, 260, i => ({ salta: i < 4 || i >= 84 && i < 88 }));
  assert.strictEqual(ev.filter(q => q[0] === 'salto').length, 2, 'salto adelantado');
});
test('deslizarse da velocidad, pasa bajo un ducto y no se repite apretando mil veces', () => {
  const T = pista([[-6, 1.15, -8, 6, 4.5, -7]]), e = M.crea(T);
  const ev = corre(e, 170, (i, q) => ({ az: -1, desliza: q.z < -4 })); assert.ok(e.z < -9); assert.ok(hubo(ev, 'desliza'));
  const parado = M.crea(T); corre(parado, 200, () => ADEL); assert.ok(parado.z > -7, 'de pie no pasa');
  const loco = M.crea(pista([[-6, -1, -400, 6, 0, -20]])); let max = 0; corre(loco, 900, (i, q) => { max = Math.max(max, v(q)); return { az: -1, desliza: i % 6 < 3 }; });
  assert.ok(max <= K.desliz + 0.1, 'tope ' + max);
});
test('sin vuelo bajo un ducto se gatea: nadie queda pegado', () => {
  const T = pista([[-6, 1.15, -30, 6, 4.5, -7], [-6, -1, -60, 6, 0, -20]]), e = M.crea(T);
  corre(e, 700, (i, q) => ({ az: -1, desliza: q.z < -5 && q.z > -12 })); assert.ok(e.z < -31, 'z ' + e.z);
});
test('corre por un muro marcado, a los dos lados, y salta de él', () => {
  for (const s of [-1, 1]) {
    const T = pista([[s > 0 ? 1.5 : -4.5, -5, -60, s > 0 ? 4.5 : -1.5, 9, -21, { muro: true }]]), e = M.crea(T);
    const ev = corre(e, 520, (i, q) => ({ az: -1, giro: q.z < -14 && !q.muro ? -s * 90 : 0, salta: q.z < -19.4 && q.z > -21 || q.z < -40 && q.muro !== 0 }));
    const m = ev.find(q => q[0] === 'muro'); assert.ok(m, 'no se pegó'); assert.strictEqual(m[1], s); assert.ok(hubo(ev, 'saltoMuro'));
  }
});
test('por un muro sin marcar no se corre, y el muro se acaba a los 1,7 s', () => {
  const caja = [1.5, -5, -90, 4.5, 9, -21], haz = (i, q) => ({ az: -1, giro: q.z < -14 && !q.muro ? 4006 : 0, salta: q.z < -19.4 && q.z > -21 });
  assert.ok(!hubo(corre(M.crea(pista([caja])), 520, haz), 'muro'));
  const e = M.crea(pista([[...caja, { muro: true }]])); let pasos = 0; const ev = corre(e, 520, (i, q) => { if (q.muro) pasos++; return haz(i, q); });
  assert.ok(Math.abs(pasos / 120 - K.muroT) < 0.05, 'dura ' + pasos / 120); assert.strictEqual(ev.filter(q => q[0] === 'muro').length, 1, 'no se vuelve a pegar al mismo');
});
test('saltar contra la misma pared no la trepa', () => {
  const e = M.crea(pista([[1.5, 0, -200, 4.5, 40, 10, { muro: true }], [-6, -1, -200, 6, 0, -20]])); let alto = 0;
  corre(e, 2400, (i, q) => { alto = Math.max(alto, q.y); return { az: -1, ax: 1, salta: i % 12 < 6 }; }); assert.ok(alto < 5, 'llegó a ' + alto);
});
test('entre dos paredes sí se sube', () => {
  const e = M.crea(pista([[3, 0, -80, 5, 30, 9, { muro: true }], [-5, 0, -80, -3, 30, 9, { muro: true }], [-6, -1, -80, 6, 0, -20]])); let alto = 0;
  corre(e, 500, (i, q) => { alto = Math.max(alto, q.y); return { az: -1, giro: q.muro > 0 || q.vx < 0 ? 500 : 3596, salta: q.muro ? i % 2 === 0 : q.z < -2 && q.suelo && i % 20 < 10 }; }); assert.ok(alto > 5, 'llegó a ' + alto);
});
test('un borde a la altura del pecho se trepa sin perder el vuelo', () => {
  const e = M.crea(pista([[-6, 0, -20, 6, 1.2, -8]])), ev = corre(e, 160, () => ADEL);
  assert.ok(hubo(ev, 'trepa')); assert.ok(e.y > 1.19 && e.z < -10 && v(e) > 10);
  const alto = M.crea(pista([[-6, 0, -20, 6, 2.4, -8]])); corre(alto, 160, () => ADEL); assert.ok(alto.y < 0.1);
});
test('los escalones no frenan ni hacen saltar', () => {
  const e = M.crea(pista([[-6, 0, -20, 6, 0.4, -5], [-6, 0, -20, 6, 0.8, -9]])), ev = corre(e, 170, () => ADEL);
  assert.ok(e.z < -13.5 && Math.abs(e.y - 0.8) < 0.01); assert.ok(!hubo(ev, 'cae') && !hubo(ev, 'trepa'));
});
test('rozar la esquina de una caja desvía en vez de frenar', () => {
  const e = M.crea(pista([[0.25, 0, -9, 2, 2.6, -7]])); corre(e, 130, () => ADEL); assert.ok(e.z < -9 && v(e) > 10);
});
test('el impulso avanza 4,5 m, espera su turno y en el aire se gasta', () => {
  const e = M.crea(pista([])); const ev = corre(e, 19, i => ({ impulso: i > 0 })); assert.ok(hubo(ev, 'impulso')); assert.ok(e.z < -4.2 && e.z > -4.9, 'z ' + e.z);
  const a = M.crea(pista([], { inicio: { x: 0, y: 60, z: 0, giro: 0 } }));
  const n = corre(a, 200, i => ({ az: -1, impulso: i % 20 > 16 })).filter(q => q[0] === 'impulso').length; assert.strictEqual(n, 1);
});
test('mantener C se gasta: no gana a correr, y saltar deslizándose tampoco se regala', () => {
  const largo = pista([[-6, -1, -900, 6, 0, -20]]);
  const mide = f => { const e = M.crea(largo); let s = 0; corre(e, 1200, (i, q) => { if (i > 240) s += v(q); return { az: -1, ...f(i, q) }; }); return s / 959; };
  assert.ok(mide(() => ({ desliza: true })) < 7);
  assert.ok(mide(i => ({ desliza: i % 78 < 40 })) < K.corre + 0.5);
  assert.ok(mide((i, q) => ({ impulso: q.dashC <= 0 && i % 2 === 0 })) < 14);
  let n = 0; assert.ok(mide((i, q) => { n = q.desl ? n + 1 : 0; return { desliza: q.suelo && i > 60, salta: n > 0 }; }) < K.muroVel, 'C con salto no gana a los muros');
  // el primer deslizamiento baja de 15,5 a 7 en 1,4 s
  const e = M.crea(largo); corre(e, 60, () => ADEL); corre(e, 160, () => ({ az: -1, desliza: true })); assert.ok(e.desl && v(e) < 8.2 && v(e) > 6.9, 'v ' + v(e));
});
test('un toque de impulso en el aire sale al soltar y no frena el tiempo', () => {
  for (const n of [4, 9]) {
    const e = M.crea(pista([], { inicio: { x: 0, y: 60, z: 0, giro: 0 } }));
    const ev = corre(e, 60, i => ({ az: -1, impulso: i >= 30 && i < 30 + n }));
    assert.ok(!hubo(ev, 'lento')); assert.ok(ev.find(q => q[0] === 'impulso')[1] <= 30 + n);
  }
});
test('chocar con el canto de un muro para correr te corre al costado y engancha', () => {
  for (const x of [-0.8, -0.2, 0.2]) {
    const e = M.crea(pista([[-3, -3, -45, 0, 9, -21.5, { muro: true }]], { inicio: { x, y: 0, z: 0, giro: 0 } })); let min = 99;
    const ev = corre(e, 260, (i, q) => { if (q.z < -5) min = Math.min(min, v(q)); return { az: -1, salta: q.z < -19.4 }; });
    assert.ok(hubo(ev, 'muro'), 'x ' + x); assert.ok(min > 8, 'no frena: ' + min);
  }
});
test('tras dos caídas en el mismo lugar, el muro atrae a quien solo corre y salta', () => {
  const T = NIVELES.find(n => n.id === 'techos1'), p = T.puntos[1];
  for (const x of [-1, 0, 2]) {
    const e = M.crea({ ...T, malos: [], puntos: [], inicio: { x, y: p.y, z: p.z, giro: 0 }, fondo: -9 }); let caidas = 0, muro = 0;
    for (let i = 0; i < 120 * 20 && !muro; i++) { M.paso(e, { az: -1, salta: e.suelo && e.z < -99.2 }); for (const q of e.ev) { if (q[0] === 'muere') caidas++; if (q[0] === 'muro') muro = 1; } }
    assert.ok(muro, 'x ' + x); assert.strictEqual(caidas, 2);
  }
});
test('los pórticos del tren: bajo la viga se desliza, el cable se salta, el brazo se esquiva', () => {
  const T = tipo => pista([[-6, -1, -400, 6, 0, -20]], { moviles: { v: 20, cada: 900, primero: 60, desde: -300, hasta: 40, tipos: [tipo] } });
  const viga = { en: 0, tipo: 'viga', caja: [-4.2, 1.15, 4.2, 1.9], hondo: 0.5 }, cable = { en: 0, tipo: 'cable', caja: [-4.2, 0.7, 4.2, 1], hondo: 0.3 };
  const brazo = { en: 0, tipo: 'brazo', caja: [-4.2, 0.7, 0.1, 3.4], hondo: 0.5 };
  const muere = (tipo, f) => hubo(corre(M.crea(T(tipo)), 330, (i, q) => { const c = q.moviles[0], d = c ? q.z - c[5] : 99; return { az: -1, ...f(d, i) }; }), 'muere');
  for (const t of [viga, cable, brazo]) assert.ok(muere(t, () => ({})), t.tipo + ' hiere de pie');
  assert.ok(!muere(viga, d => ({ desliza: d < 12 }))); assert.ok(!muere(cable, d => ({ salta: d < 11 }))); assert.ok(!muere(brazo, (d, i) => ({ ax: i < 40 ? 1 : 0 })));
  assert.ok(muere(cable, d => ({ desliza: d < 12 })), 'el cable no se pasa deslizándose');
});
test('mantener el impulso en el aire frena el tiempo; al soltar, sale', () => {
  const T = pista([], { inicio: { x: 0, y: 60, z: 0, giro: 0 } }), e = M.crea(T);
  let ev = corre(e, 60, i => ({ az: -1, impulso: i > 5 })); assert.ok(hubo(ev, 'lento') && e.lento); const y = e.y;
  corre(e, 20, () => ({ impulso: true })); assert.ok(y - e.y < 0.25, 'cae lento');
  ev = corre(e, 3, () => ({})); assert.ok(hubo(ev, 'impulso') && !e.lento);
  const max = M.crea(T); ev = corre(max, 200, i => ({ az: -1, impulso: i > 5 })); assert.ok(hubo(ev, 'impulso'), 'se suelta solo');
  assert.ok(ev.find(q => q[0] === 'impulso')[1] <= (K.lentoMax + K.lentoTras) * 120 + 9);
});
test('la Estocada del combate usa su propia velocidad y no la deja puesta', () => {
  const e = M.crea(pista([])); corre(e, 2, () => ADEL); Object.assign(e, { dash: 0.1, dashV: 60, dx: 0, dy: 0, dz: -1 });
  corre(e, 3, () => ADEL); assert.ok(v(e) > 59); corre(e, 30, () => ADEL); assert.strictEqual(e.dashV, 0);
});
test('el ventilador lanza hacia arriba', () => {
  const e = M.crea(pista([[-2, 0, -8, 2, 0.25, -5, { sube: 17.5 }]])); let alto = 0; const ev = corre(e, 170, (i, q) => { alto = Math.max(alto, q.y); return ADEL; });
  assert.ok(hubo(ev, 'ventila') && alto > 6.5);
});

test('nunca se atraviesa una caja, se haga lo que se haga', () => {
  const T = NIVELES[0]; let s = 11; const az = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let vez = 0; vez < 6; vez++) {
    const e = M.crea(T, { inmune: true }); let q = ADEL; e.punto = Math.floor(az() * T.puntos.length); M.revive(e);
    for (let i = 0; i < 4000; i++) {
      if (az() < 0.05) q = { ax: az() * 2 - 1, az: -az() * 1.4 + 0.3, giro: az() * 4096, alza: az() * 1200 - 600, salta: az() < 0.5, desliza: az() < 0.3, impulso: az() < 0.4 };
      M.paso(e, q); assert.ok(Number.isFinite(e.x + e.y + e.z + e.vx + e.vy + e.vz));
      for (const b of T.cajas) assert.ok(!(e.x > b[0] + 0.01 && e.x < b[3] - 0.01 && e.z > b[2] + 0.01 && e.z < b[5] - 0.01 && e.y + 0.4 > b[1] + 0.01 && e.y + 0.4 < b[4] - 0.01), `dentro de una caja en ${e.x},${e.y},${e.z}`);
    }
  }
});

for (const T of NIVELES) {
  test(`${T.id}: el robot llega a la meta sin caerse y pasa por todos los puntos`, () => {
    const una = () => {
      const e = M.crea(T, { inmune: true }), r = R.crea(T), ev = []; let lento = 0;
      for (let i = 0; i < 120 * 240 && !e.fin; i++) { M.paso(e, r.lee(e)); for (const q of e.ev) ev.push(q[0]); if (i > 40 && v(e) < 6) lento++; }
      return { e, ev, lento: lento / 120 };
    };
    const a = una(), b = una();
    assert.ok(a.e.fin, `no llegó: quedó en ${a.e.x.toFixed(1)}, ${a.e.y.toFixed(1)}, ${a.e.z.toFixed(1)}`);
    assert.strictEqual(a.e.muertes, 0); assert.strictEqual(a.e.punto, T.puntos.length - 1);
    assert.ok(a.lento < 1.5, 'segundos sin vuelo: ' + a.lento); assert.ok(a.e.fin < T.medallas[0], 'oro alcanzable');
    assert.deepStrictEqual([a.e.fin, a.e.x, a.e.y, a.e.z], [b.e.fin, b.e.x, b.e.y, b.e.z]);
  });
  test(`${T.id}: desde cada punto se puede seguir`, () => {
    T.puntos.forEach((p, k) => {
      const e = M.crea(T, { inmune: true }), r = R.crea(T); e.punto = k; M.revive(e); r.ubica(e); const m0 = e.muertes;
      for (let i = 0; i < 120 * 25 && e.punto === k && !e.fin; i++) M.paso(e, r.lee(e));
      assert.ok(e.muertes === m0 && (e.punto > k || e.fin), `punto ${k}: quedó en ${e.x.toFixed(1)}, ${e.y.toFixed(1)}, ${e.z.toFixed(1)}`);
    });
  });
}

test('techos3: ningún pórtico puede herir en la locomotora, donde está la meta', () => {
  const T = NIVELES.find(n => n.id === 'techos3'), m = T.moviles, loco = -458;
  assert.ok(m.desde + m.nace > loco + 5, 'los pórticos hieren recién pasada la locomotora');
  // parada frente a la meta durante dos vueltas completas de la serie: no la toca nada
  const e = M.crea({ ...T, malos: [], inicio: { x: 0, y: 0, z: -482, giro: 0 } }, {});
  for (let i = 0; i < 120 * 20; i++) { M.paso(e, {}); assert.ok(!e.herida, `la hirió un ${e.herida} a los ${(i / 120).toFixed(1)} s`); }
});

test('volver del otro tren por el aire no lo castiga un pórtico; saltar por el borde del propio, sí', () => {
  // pórtico altísimo, imposible de esquivar: solo se salva quien viene cruzando
  const T = x => pista([], { cajas: [[-4, -1, -200, 4, 0, 20], [6.5, -1, -200, 14.5, 0, 20]], inicio: { x, y: 0, z: 0, giro: 0 },
    moviles: { v: 20, cada: 900, primero: 14, desde: -300, hasta: 40, vecino: 6, tipos: [{ en: 0, tipo: 'viga', caja: [-4.2, 0, 4.2, 5], hondo: 0.5 }] } });
  const cruce = M.crea(T(7)); let encima = false;
  const ev = corre(cruce, 110, (i, q) => { const c = q.moviles[0]; if (c && !q.suelo && q.x < 4.2 && c[2] < q.z + .4 && c[5] > q.z - .4) encima = true; return { az: 0, ax: -1, salta: i > 24 && i < 60 }; });
  assert.ok(encima, 'el pórtico no lo alcanzó en el aire: la prueba no prueba nada'); assert.ok(!hubo(ev, 'muere'), 'murió cruzando');
  assert.ok(hubo(corre(M.crea(T(3.6)), 160, i => ({ salta: i > 60 })), 'muere'), 'por el borde del propio tren no hay perdón');
});
