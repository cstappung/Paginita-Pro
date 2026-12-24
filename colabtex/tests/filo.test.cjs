'use strict';
/* FILO, la base: el motor es puro y repetible, y los niveles están bien
   escritos. Lo de correr y lo de pelear tienen su propio archivo de tests. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const J = path.join(__dirname, '../../juegos/club/filo');
const M = require(path.join(J, 'motor.js')), NIVELES = require(path.join(J, 'niveles/indice.js'));

const llano = (mas = {}) => ({ id: 'llano', nombre: 'Llano', cajas: [[-5, -1, -100, 5, 0, 10]], malos: [], inicio: { x: 0, y: 0, z: 0, giro: 0 },
  puntos: [{ x: 0, y: 0, z: -10, r: 3, giro: 0 }], meta: { x0: -5, y0: 0, z0: -42, x1: 5, y1: 4, z1: -40 }, fondo: -6, medallas: [4, 5, 6], ...mas });
const corre = (est, n, e) => { const ev = []; for (let i = 0; i < n; i++) { M.paso(est, typeof e === 'function' ? e(i, est) : e); ev.push(...est.ev.map(q => q.slice())); } return ev; };
const ADELANTE = { az: -1 };

test('el motor no usa nada que cambie de un navegador a otro', () => {
  for (const f of fs.readdirSync(J).filter(f => /^motor.*\.js$/.test(f))) {
    const s = fs.readFileSync(path.join(J, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    const mal = s.match(/Math\.(sin|cos|tan|asin|acos|atan2?|hypot|pow|exp|expm1|log\w*|cbrt|sinh|cosh|tanh|random)\b|\*\*|Date\b|performance\b|document\b|window\b/g);
    assert.deepStrictEqual(mal, null, f);
  }
});
test('la tabla de seno es la de siempre', () => {
  for (let i = 0; i < 4096; i++) { assert.ok(Math.abs(M.seno(i) - Math.sin(i * Math.PI / 2048)) < 1e-12); assert.ok(Math.abs(M.coseno(i) - Math.cos(i * Math.PI / 2048)) < 1e-12); }
});
test('todos los niveles están bien escritos y su salida no toca nada', () => {
  assert.strictEqual(new Set(NIVELES.map(n => n.id)).size, NIVELES.length);
  for (const n of NIVELES) {
    assert.deepStrictEqual(M.revisa(n), [], n.id);
    const est = M.crea(n); corre(est, 240, { salta: true });
    assert.ok(est.suelo && !est.muertes, n.id + ': se cae sin moverse');
  }
});
test('revisa encuentra lo que falta', () => {
  assert.ok(M.revisa({}).length > 5);
  assert.deepStrictEqual(M.revisa(llano({ medallas: [6, 5, 4] })).length, 1);
  assert.deepStrictEqual(M.revisa(llano({ cajas: [[1, 0, 0, 0, 1, 1]] })).length, 1);
});
test('la misma entrada da el mismo resultado, decimal por decimal', () => {
  const n = NIVELES[0]; let s = 7; const az = () => (s = s * 16807 % 2147483647) / 2147483647, cinta = [];
  let e = {}; for (let i = 0; i < 6000; i++) { if (az() < .08) e = { ax: az() * 2 - 1, az: -az(), giro: az() * 700 - 350, alza: az() * 400 - 200, salta: az() < .4, desliza: az() < .2, impulso: az() < .2, tajo: az() < .3, poder: az() < .1 }; cinta.push(e); }
  const una = () => { const est = M.crea(n); corre(est, cinta.length, i => cinta[i]); const { trazado, cajas, op, ...r } = est; return JSON.stringify(r); };
  assert.strictEqual(una(), una());
  // pasar la entrada por limpia antes no cambia nada
  const est = M.crea(n); corre(est, cinta.length, i => M.limpia(cinta[i])); const { trazado, cajas, op, ...r } = est;
  assert.strictEqual(JSON.stringify(r), una());
});
test('limpia deja solo valores que se pueden grabar', () => {
  const q = M.limpia({ ax: .3, az: -7, giro: -1.2, alza: 5000, salta: 1 });
  assert.deepStrictEqual(q, { ax: .25, az: -1, giro: 4095, alza: 1010, salta: true, desliza: false, impulso: false, tajo: false, poder: false, recarga: false });
  assert.deepStrictEqual(M.limpia(q), q); assert.ok(Number.isFinite(M.limpia({ ax: NaN, giro: 'x' }).ax));
});
test('el reloj parte con la primera tecla y mirar no cuesta', () => {
  const est = M.crea(llano()); corre(est, 300, { giro: 90 });
  assert.strictEqual(est.reloj, 0); assert.strictEqual(est.giro, 90);
  corre(est, 120, ADELANTE); assert.strictEqual(M.tiempo(est), 1000);
});
test('puntos, caída, vuelta al último punto y meta', () => {
  const T = llano({ cajas: [[-5, -1, -20, 5, 0, 10], [-5, -1, -100, 5, 0, -34]] }), est = M.crea(T);
  let ev = corre(est, 600, (i, e) => e.muertes ? {} : ADELANTE);
  assert.deepStrictEqual(ev.filter(q => ['punto', 'muere', 'revive'].includes(q[0])).map(q => q[0]), ['punto', 'muere', 'revive']);
  assert.strictEqual(est.punto, 0); assert.strictEqual(est.z, -10); assert.strictEqual(est.muertes, 1); assert.strictEqual(est.xa, est.x);
  const recto = M.crea(llano()); ev = corre(recto, 900, ADELANTE);
  assert.ok(recto.fin > 3.5 && recto.fin < 4.5, 'tarda ' + recto.fin); assert.strictEqual(ev.filter(q => q[0] === 'fin').length, 1);
  assert.strictEqual(M.tiempo(recto), Math.round(recto.fin * 1000)); // el reloj se detiene en la meta
});
test('una herida mata una vez y se revive en menos de 0,35 s', () => {
  const est = M.crea(llano()); corre(est, 60, ADELANTE); est.herida = 'bala';
  const ev = corre(est, 42, ADELANTE); assert.deepStrictEqual(ev.filter(q => q[0] === 'muere' || q[0] === 'revive'), [['muere', 'bala'], ['revive']]);
  assert.ok(est.reloj === 102, 'morir no detiene el reloj');
});
test('la meta con «limpia» espera a que caigan todos', () => {
  const T = llano({ meta: { ...llano().meta, limpia: true }, malos: [{ tipo: 'vigia', x: 4, y: 0, z: 8, giro: 0 }] }), est = M.crea(T, { inmune: true });
  corre(est, 900, (i, e) => e.z > -41 ? ADELANTE : {}); assert.strictEqual(est.fin, 0);
  est.malos[0].vivo = false; corre(est, 2, {}); assert.ok(est.fin > 0);
});
test('un paso cuesta poco: diez minutos de carrera se revisan en segundos', () => {
  const est = M.crea(NIVELES[0], { inmune: true }), t = process.hrtime.bigint(); corre(est, 72000, i => ({ az: i % 400 < 300 ? -1 : 1, salta: i % 90 < 10 }));
  assert.ok(Number(process.hrtime.bigint() - t) / 1e9 < 8);
});
test('un punto con zona vale en toda la zona, y su fondo mata antes', () => {
  const T = llano({ cajas: [[-5, -1, -20, 5, 0, 10]], puntos: [{ x: 0, y: 0, z: -10, giro: 0, fondo: -2, zona: { x0: -5, y0: 0, z0: -14, x1: 5, y1: 3, z1: -8 } }] });
  assert.deepStrictEqual(M.revisa(T), []);
  const est = M.crea(T); est.x = 4.2; let y = 0;
  const ev = corre(est, 600, (i, e) => { y = Math.min(y, e.y); return e.muertes ? {} : ADELANTE; });
  assert.ok(ev.some(q => q[0] === 'punto')); assert.ok(y < -2 && y > -2.5, 'muere a ' + y); assert.strictEqual(est.x, 0);
});
test('el arma la dice el trazado: con pistola la katana no corta', () => {
  const T = arma => llano({ ...(arma && { arma }), malos: [{ tipo: 'vigia', x: 0, y: 0, z: -2, giro: 2048 }] });
  assert.deepStrictEqual(M.revisa(T('pistola')), []); assert.ok(M.revisa(T('arco')).includes('arma'));
  const katana = M.crea(T()), pistola = M.crea(T('pistola')), clic = i => ({ tajo: i === 0 });
  assert.ok(corre(katana, 20, clic).some(q => q[0] === 'corta')); assert.ok(!corre(pistola, 20, clic).some(q => q[0] === 'tajo'));
});
