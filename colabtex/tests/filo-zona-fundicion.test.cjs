'use strict';
/* FILO, «Sin fin», La Fundición (10.000 a 15.000 m): el compás de cuatro tiempos,
   sus tres máquinas y los nueve tramos. Reglas: juegos/club/filo/zonas/FUNDICION.md. */
const { test } = require('node:test'), assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs');
const J = path.join(__dirname, '../../juegos/club/filo');
const M = require(path.join(J, 'motor.js')), R = require(path.join(J, 'robot.js')), SF = require(path.join(J, 'niveles/sinfin.trazado.js')), Z = require(path.join(J, 'zonas/fundicion.zona.js')), G = require(path.join(J, 'zonas/fundicion.motor.js')), E = require(path.join(J, 'zonas/escribe.js'));
const { F } = G, T4 = F.COMPAS;
/* La zona con un solo tipo de tramo, para mirar una cosa a la vez. */
const con = z => ({ ...SF, zonas: SF.zonas.map((q, i) => i === 2 ? { ...z, desde: 10000 } : q) });
const solo = haz => { const e = E(); for (let i = 0; i < 7; i++) e.tramo('llano' + i, 'Llano', 80, [0, 0], 0, p => { p.techo(-8, 0, 8, -80, 0); p.fondo(-7); const c = (tipo, caja, mas) => p.dato('compas', { tipo, caja, ...mas }); p.prensa = z => c('prensa', [-3, 0, z - 1.3, 3, 3.4, z + 1.3], { en: 2, sube: 3.6 }); p.soplo = z => c('soplo', [-3, 0, z - 3, 3, 2.6, z + 3], { en: 2 }); haz(p, i); p.va(0, 0, -3); p.va(0, 0, -40); p.va(0, 0, -76); }); return con(e.zona({ ...Z, reglas: G })); };
/* El reloj parte con la primera tecla. */
const crea = (T, op = {}) => { const e = M.crea(T, { semilla: 3, desde: 10000, inmune: true, arma: 'katana', ...op }); M.paso(e, { az: 1 }); return e; };
/* Pasos quietos hasta que el compás llegue al tiempo u (o venga `si`). */
const hasta = (e, u, max = 1200, ent = {}) => { for (let i = 0; i < max; i++) { M.paso(e, ent); const q = e.compas; if (q.antes < u && q.u >= u) return i; } assert.fail('no llegó al tiempo ' + u); };
const junto = (e, tipo) => { const i = e.malos.findIndex(m => m.vivo && m.tipo === tipo); assert.ok(i >= 0, tipo); for (const [k, m] of e.malos.entries()) if (k !== i) m.vivo = false; return [i, e.malos[i]]; };
const pon = (e, x, y, z) => { e.x = e.xa = x; e.y = e.ya = y; e.z = e.za = z; e.vx = e.vy = e.vz = 0; e.giro = 0; e.poder = 0; };

test('el robot cruza los nueve tramos con las tres armas', () => {
  const vistos = {};
  for (const arma of ['katana', 'martillo', 'pistola']) for (const semilla of [1, 2, 3]) {
    const e = crea(SF, { semilla, arma }), r = R.crea(e.trazado); assert.equal(e.trazado.tramos, Z.tramos);
    for (let i = 0; i < 100 * 120; i++) {
      const p = e.inf.puestos.find(p => p.n === e.inf.n), k = e.trazado.tramos[p.k].id + ' ' + e.arma; M.paso(e, r.lee(e)); const v = vistos[k] ||= { pasa: 0, cae: 0 };
      for (const q of e.ev) { if (q[0] === 'tramo') v.pasa++; if (q[0] === 'muere') v.cae++; } if (e.ev.some(q => ['tramo', 'revive', 'zona'].includes(q[0]))) r.ubica(e);
    }
  }
  const falta = []; for (const t of Z.tramos) for (const a of ['katana', 'martillo', 'pistola']) { const v = vistos[t.id + ' ' + a]; if (!v?.pasa || v.cae > v.pasa * 2) falta.push(`${t.id} ${a} ${JSON.stringify(v)}`); }
  assert.deepEqual(falta, []);
});

test('las planchas se turnan: siempre hay una familia, y a paso de carrera se cruza sin parar', () => {
  for (let u = 0; u < 4; u += .05) assert.ok(G.puesta(0, u) || G.puesta(1, u), 'sin piso en ' + u);
  assert.ok(G.puesta(0, 1) && !G.puesta(0, 3) && G.puesta(1, 3) && !G.puesta(1, 1));
  // la ventana para entrar a la primera y salir de la última, corriendo a 10,5 m/s y sin frenar
  const t = Z.tramos.find(t => t.id === 'planchas'), P = t.datos.compas.filter(c => c.tipo === 'placa'); let ventana = 0;
  for (let s = 0; s < 4; s += .01) if (P.every(c => { const d = z => (P[0].caja[5] - z) / 10.5 / F.TIEMPO; for (let u = s + d(c.caja[5]); u <= s + d(c.caja[2]); u += .05) if (!G.puesta(c.fam, u % 4)) return false; return true; })) ventana += .01;
  assert.ok(ventana * F.TIEMPO > .4, 'ventana de ' + (ventana * F.TIEMPO).toFixed(2) + ' s');
});

test('ningún muro junto a las planchas permite saltárselas', () => {
  for (const id of ['planchas', 'escalera', 'puente']) { const t = Z.tramos.find(t => t.id === id); for (const c of t.datos.compas) if (c.tipo === 'placa') for (const b of t.cajas) if (b[6]?.muro) assert.ok(b[2] >= c.caja[5] - 1 || b[5] <= c.caja[2] + 1, `${id}: muro junto a la plancha`); }
});

test('quien se queda en una plancha se cae, quien se queda bajo la prensa o en la parrilla no la cuenta', () => {
  const causa = (haz, z) => { const e = crea(solo(haz), { inmune: false }); for (const m of e.malos) m.vivo = false; pon(e, 0, 0, z); for (let i = 0; i < 480; i++) { M.paso(e, {}); const q = e.ev.find(q => q[0] === 'muere'); if (q) return q[1]; } };
  assert.equal(causa(p => p.prensa(-20), -20), 'prensa');
  assert.equal(causa(p => p.soplo(-21), -21), 'fuego');
  const e = crea(con(Z)), k = e.compas.cosas.find(c => c.tipo === 'placa'); if (k) { hasta(e, .5); const b = k.c0; assert.equal(k.hay, k.fam === 0); assert.ok(b[4] > -50); }
});

test('el Fogonero cerrado no se corta; abierto sí, y si nadie hace nada, quema', () => {
  const T = solo(p => p.sitio(0, 0, -20, 'f'));
  const prueba = (u, mueve) => { const e = crea(T), [i, m] = junto(e, 'fogonero'); pon(e, m.x, 0, m.z + 4); hasta(e, 3.9); pon(e, m.x, 0, m.z + 4); hasta(e, .2); hasta(e, u); pon(e, m.x, 0, m.z + 2.2); const ev = []; for (let k = 0; k < 30; k++) { M.paso(e, { tajo: k === 1 }); ev.push(...e.ev.map(q => q.slice())); } return { ev, m, i }; };
  let q = prueba(.6); assert.ok(q.m.vivo && q.ev.some(v => v[0] === 'tapa' && v[1] === q.i), 'cerrado lo tapa');
  q = prueba(2.2); assert.ok(!q.m.vivo && q.ev.some(v => v[0] === 'corta'), 'abierto cae: ' + JSON.stringify(q.ev) + q.m.estado + q.m.abierto);
  const e = crea(T, { inmune: false }), [, m] = junto(e, 'fogonero'); let c; for (let i = 0; i < 900 && !c; i++) { pon(e, m.x, 0, m.z + 2.5); M.paso(e, {}); c = e.ev.find(q => q[0] === 'muere')?.[1]; } assert.equal(c, 'llama');
});

test('el Yunque: del piso no se alcanza, desde el aire sí, y su onda se salta', () => {
  const T = solo(p => p.sitio(0, 0, -20, 'y'));
  const corta = y => { const e = crea(T), [, m] = junto(e, 'yunque'); pon(e, m.x, 0, m.z + 6); hasta(e, .2); hasta(e, 1); pon(e, m.x, y, m.z + 1.9); for (let k = 0; k < 24 && m.vivo; k++) M.paso(e, { tajo: k === 1 }); return !m.vivo; };
  assert.equal(corta(0), false); assert.equal(corta(1.5), true);
  const onda = salta => { const e = crea(T, { inmune: false }), [, m] = junto(e, 'yunque'); pon(e, m.x, 0, m.z + 7); let c = false, puso = false; for (let i = 0; i < 1500 && !c; i++) { const o = e.compas.ondas[0], cerca = o && Math.abs(e.z - o.z) - o.r < 2.2; M.paso(e, { salta: salta && cerca }); if (e.ev.some(q => q[0] === 'yunque')) puso = true; c = e.ev.some(q => q[0] === 'muere' && q[1] === 'onda'); if (e.suelo) e.x = m.x, e.z = m.z + 7; } assert.ok(puso); return c; };
  assert.equal(onda(false), true); assert.equal(onda(true), false);
});

test('la Laminadora alterna barra baja y alta: una se salta, la otra se pasa agachada', () => {
  const T = solo(p => p.sitio(0, 0, -40, 'l')); const e = crea(T), [i, m] = junto(e, 'laminadora'); pon(e, m.x, 0, m.z + 20); const v = [];
  for (let k = 0; k < 9 * T4 * 120 && v.length < 6; k++) { M.paso(e, {}); if (e.suelo) e.z = m.z + 20; for (const q of e.ev) if (q[0] === 'barra') v.push(q[2]); }
  assert.ok(v.length === 6 && v.every((a, k) => !k || a !== v[k - 1]), v.join());
  const golpe = (alta, y, h) => { const e = crea(T, { inmune: false }); junto(e, 'laminadora')[1].vivo = false; pon(e, 0, y, -20); e.compas.barras.push({ x: 0, y: 0, z: -20.1, dx: 0, dz: 1, alta, l: 0, de: i }); e.h = h; G.despues(e, {}, 1 / 120); return e.herida === 'barra'; };
  assert.ok(golpe(false, 0, 1.75) && !golpe(false, .9, 1.75)); assert.ok(golpe(true, 0, 1.75) && !golpe(true, 0, .9));
});

test('al revivir el compás parte de nuevo y nadie ataca antes de un compás entero', () => {
  const e = crea(SF, { inmune: false, semilla: 5 }); for (let i = 0; i < 200; i++) M.paso(e, {}); e.herida = 'fuego'; let r = false; for (let i = 0; i < 400 && !r; i++) { M.paso(e, {}); r = e.ev.some(q => q[0] === 'revive'); }
  assert.ok(r); assert.ok(e.compas.t < .1 && !e.compas.ondas.length && !e.compas.barras.length);
});

test('cada causa de muerte tiene su texto y su consejo, y los sonidos existen', () => {
  for (const c of ['prensa', 'fuego', 'llama', 'onda', 'barra']) { assert.equal(typeof Z.causas[c], 'string'); const k = Z.consejos[c]; assert.ok(typeof (typeof k === 'function' ? k({ corta: 'clic', salta: 'espacio', desliza: 'C' }) : k) === 'string'); }
  assert.ok(fs.existsSync(path.join(J, 'audio', Z.audio.archivo + '.mp3'))); const S = fs.readFileSync(path.join(__dirname, '../src/filo/zonas/fundicion.js'), 'utf8');
  for (const m of S.matchAll(/son\('(\w+)'/g)) assert.ok(Z.audio.efectos[m[1]], m[1]);
});
