'use strict';
/* FILO: la maza (motor-martillo.js) y «Sin fin» (motor-infinito.js,
   niveles/tramos.js): vidas, brasas, cambio de arma, el Apagón y su tabla. */
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const J = path.join(__dirname, '../../juegos/club/filo');
const M = require(path.join(J, 'motor.js')), R = require(path.join(J, 'robot.js')), REP = require(path.join(J, 'repeticion.js')), SF = require(path.join(J, 'niveles/sinfin.trazado.js')), { TRAMOS, HUECO } = require(path.join(J, 'niveles/tramos.js'));
const { I } = M.infinito, NADA = {}, YA = { tajo: true };
const hay = (ev, k) => ev.filter(q => q[0] === k);
const corre = (e, n, en) => { const ev = []; for (let i = 0; i < n && !e.fin; i++) { M.paso(e, typeof en === 'function' ? en(e, i) : en); ev.push(...e.ev.map(q => q.slice())); } return ev; };

/* ---------- la maza ---------- */
const pista = (malos, mas = {}) => ({ id: 'pista', nombre: 'Pista', arma: 'martillo', cajas: [[-6, -1, -80, 6, 0, 20]], malos: malos.map(m => ({ y: 0, giro: 2048, ...m })), inicio: { x: 0, y: 0, z: 0, giro: 0 },
  puntos: [], meta: { x0: -6, y0: 0, z0: -80, x1: 6, y1: 4, z1: -78 }, fondo: -6, medallas: [4, 5, 6], ...mas });
const golpe = (e, i) => i === 0 ? YA : NADA;

test('el mazo sale tarde, llega más lejos que la espada y no corta: manda a volar', () => {
  const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -3.6 }])), ev = corre(e, 60, golpe), c = hay(ev, 'corta');
  assert.deepEqual(c.map(q => [q[1], q[2]]), [[0, -5]]); assert.ok(Math.abs(Math.hypot(...e.impacto) - 1) < 1e-6);
  const f = M.crea(pista([{ tipo: 'vigia', x: 0, z: -3.6 }])); assert.equal(hay(corre(f, 12, golpe), 'corta').length, 0, 'a los 0,1 s todavía va atrás');
});
test('un barrido se lleva a todos los que tenga delante', () => {
  const e = M.crea(pista([-1.8, 0, 1.8].map(x => ({ tipo: 'vigia', x, z: -2.6 })))); assert.equal(hay(corre(e, 60, golpe), 'corta').length, 3);
});
test('al Escudo de frente le rompe la guardia y el segundo golpe lo saca', () => {
  const e = M.crea(pista([{ tipo: 'escudo', x: 0, z: -2.6 }])), ev = corre(e, 60, golpe);
  assert.equal(hay(ev, 'corta').length, 0); assert.deepEqual(hay(ev, 'rompe').map(q => q[2]), ['mazazo']);
  assert.equal(hay(corre(e, 240, (q, i) => i % 50 === 0 ? { ...YA, az: -.4 } : { az: -.4 }), 'corta').length, 1);
});
test('la cabeza tapa las balas de frente; si el golpe fue al aire, el descanso queda descubierto', () => {
  const tira = (e, z) => e.balas.push({ x: 0, y: 1.2, z: e.z - z, x0: 0, y0: 1.2, z0: e.z - z, vx: 0, vy: 0, vz: 30, v: 0, de: 0, mia: false, fuera: false });
  const a = M.crea(pista([{ tipo: 'vigia', x: 0, z: -60 }])); corre(a, 6, golpe); tira(a, 2); let ev = corre(a, 20, NADA);
  assert.equal(hay(ev, 'desvia').length, 1); assert.equal(hay(ev, 'muere').length, 0);
  const b = M.crea(pista([{ tipo: 'vigia', x: 0, z: -60 }])); corre(b, 60, golpe); assert.ok(b.tajo > 0); tira(b, 2); ev = corre(b, 20, NADA);
  assert.equal(hay(ev, 'desvia').length, 0); assert.equal(hay(ev, 'muere').length, 1);
});
test('en el aire cae con todo: la onda mata cerca y descoloca más lejos', () => {
  const e = M.crea(pista([{ tipo: 'vigia', x: 1.2, z: -1.6 }, { tipo: 'vigia', x: -1.2, z: -1.6 }, { tipo: 'vigia', x: 0, z: -30 }], { inicio: { x: 0, y: 3, z: 0, giro: 0 } }));
  const ev = corre(e, 120, golpe); assert.equal(hay(ev, 'martillazo').length, 1); assert.equal(hay(ev, 'corta').length, 2); assert.ok(e.malos[2].vivo);
});
test('el Terremoto se lleva una fila entera y gasta el poder', () => {
  const e = M.crea(pista([-5, -9, -13].map(z => ({ tipo: 'escudo', x: 0, z })))); e.poder = 1;
  const ev = corre(e, 120, (q, i) => ({ poder: i === 0 })); assert.equal(hay(ev, 'terremoto').length, 1); assert.equal(hay(ev, 'corta').length + hay(ev, 'rompe').length >= 3, true); assert.ok(e.poder < 1);
});

/* ---------- «Sin fin» ---------- */
function juega(semilla, { seg = 240, cuenta = 'ana', op = {}, graba = false, mira } = {}) {
  const T = M.infinito.trazado(SF), o = { semilla }, e = M.crea(T, { ...o, ...op }), r = R.crea(e.trazado), g = graba && REP.graba(), ev = [];
  for (let i = 0; i < 120 * seg && !e.fin; i++) {
    const en = r.lee(e); M.paso(e, g ? g.paso(en) : en); for (const q of e.ev) { if (q[0] === 'revive' || q[0] === 'tramo') r.ubica(e); ev.push([e.t, ...q]); } if (mira) mira(e, i);
  }
  if (!g) return { e, ev };
  const n = g.n, j = g.texto(), ms = REP.msDe(n);
  return { e, ev, dato: { categoria: 'club-filo-sinfin', puntos: Math.floor(e.inf.metros), tiempo: ms, partida: 'abc-1' }, prueba: { v: M.VERSION, l: 'sinfin', o, u: cuenta, n, j, k: REP.sello(cuenta, 'sinfin', n, j), r: ms + 900, a: ms + 40, w: ms + 41 } };
}
const fila = (ev, k) => ev.filter(q => q[1] === k);

test('cada tramo cabe en su largo, sus rivales están en el piso y el robot lo cruza solo', () => {
  assert.equal(new Set(TRAMOS.map(t => t.id)).size, TRAMOS.length);
  for (const t of TRAMOS) {
    for (const c of t.cajas) assert.ok(c[2] >= -t.L - .001 && c[5] <= .001, t.id + ': una caja se sale del tramo');
    for (const s of t.sitios) { assert.ok(!t.cajas.some(c => s.x > c[0] - .2 && s.x < c[3] + .2 && s.z > c[2] - .2 && s.z < c[5] + .2 && s.y + .1 < c[4] && s.y + 1.7 > c[1]), t.id + ': rival dentro de una caja'); assert.ok(t.cajas.some(c => s.x > c[0] && s.x < c[3] && s.z > c[2] && s.z < c[5] && Math.abs(c[4] - s.y) < .02), t.id + ': rival en el aire ' + [s.x, s.y, s.z]); }
    const z = -t.L - HUECO, T = { id: t.id, inicio: { x: 0, y: 0, z: -2, giro: 0 }, malos: [], puntos: [], guia: [], fondo: t.fondo, medallas: [1, 2, 3], cajas: t.cajas.concat([[t.sale[0] - 5, t.sale[1] - 1.1, z - 20, t.sale[0] + 5, t.sale[1], z, { papel: 'piso' }]]),
      ruta: t.ruta.concat([[t.sale[0], t.sale[1], -t.L + .8, 'salta'], [t.sale[0], t.sale[1], z - 6], [t.sale[0], t.sale[1], z - 14]]), meta: { x0: t.sale[0] - 5, y0: t.sale[1], z0: z - 12, x1: t.sale[0] + 5, y1: t.sale[1] + 6, z1: z - 8 } };
    const e = M.crea(T), r = R.crea(T); corre(e, 120 * 40, q => r.lee(q)); assert.ok(e.fin && !e.muertes, t.id + ': el robot no lo cruza');
  }
});
test('la misma semilla da la misma ciudad y otra da otra; nunca repite un tramo pronto', () => {
  const lista = s => { const L = []; juega(s, { seg: 60, op: { inmune: true }, mira: e => { for (const p of e.inf.puestos) L[p.n] = SF.tramos[p.k].id; } }); return L; }, a = lista(7), b = lista(7), c = lista(8);
  assert.deepEqual(a, b); assert.notDeepEqual(a, c); assert.ok(a.length > 6);
  a.forEach((x, i) => assert.ok(!a.slice(Math.max(0, i - 3), i).includes(x), 'repite ' + x));
});
test('tres vidas: caer cuesta una, se vuelve al tramo y al acabarse termina', () => {
  const e = M.crea(M.infinito.trazado(SF), { semilla: 3 }); assert.equal(e.inf.vidas, I.vidas); for (const m of e.malos) m.vivo = false;
  const ev = corre(e, 120 * 90, { az: -1 }); assert.ok(e.fin); assert.equal(hay(ev, 'muere').length, 3); assert.equal(e.inf.vidas, 0); assert.equal(hay(ev, 'revive').length, 2); assert.ok(!ev.some(q => q[0] === 'fin') || hay(ev, 'fin').length === 1);
});
test('una vida cuesta: brasas de tramos limpios, cada vez más, con tope, y caer las apaga', () => {
  let previo = null; const pide = [];
  for (const s of [1, 2, 3, 4, 5]) juega(s, { mira: e => { const g = e.inf; assert.ok(g.vidas <= I.tope && g.brasas < g.pide || g.vidas === I.tope, 'brasas de más'); if (previo && previo.g === g && g.vidas > previo.v && !hay(e.ev, 'zona').length) pide.push([previo.p, g.pide]); if (hay(e.ev, 'muere').length) assert.equal(g.brasas, 0); previo = { g, v: g.vidas, p: g.pide }; } });
  assert.ok(pide.length, 'nadie recuperó una vida'); for (const [a, b] of pide) assert.equal(b, Math.min(I.brasasTope, a + 1));
});
test('el arma cambia cada tres tramos, nunca a la misma, y se sabe desde antes', () => {
  const { e, ev } = juega(5, { seg: 150, op: { inmune: true }, mira: e => assert.ok(e.inf.armas[Math.floor((e.inf.n + 2) / I.cada)], 'el arco no sabría qué mostrar') });
  const A = ['katana', ...fila(ev, 'arma').map(q => q[2])]; assert.deepEqual(A.slice(0, 3), ['katana', 'martillo', 'pistola']); assert.ok(e.inf.n >= 12);
  A.forEach((a, i) => assert.ok(!i || a !== A[i - 1])); assert.equal(A.length, 1 + Math.floor(e.inf.n / I.cada));
});
test('el Apagón alcanza a quien se queda y no a quien corre', () => {
  const T = M.infinito.trazado(SF), e = M.crea(T, { semilla: 2 }), r = R.crea(e.trazado); while (e.inf.n < 1) { M.paso(e, r.lee(e)); if (hay(e.ev, 'tramo').length) r.ubica(e); }
  for (const m of e.malos) m.vivo = false; const ev = corre(e, 120 * 40, NADA); assert.equal(hay(ev, 'muere')[0][1], 'apagon');
  for (const s of [1, 2, 3, 4]) assert.ok(!fila(juega(s, { seg: 90, op: { inmune: true } }).ev, 'muere').length);
});
test('con la pistola hay que abrirse paso: portón y cruce en cada tramo, y solo con ella', () => {
  const visto = {}; let tramos = 0;
  for (const s of [3, 8, 14]) juega(s, { seg: 110, op: { inmune: true }, mira: e => {
    if (!hay(e.ev, 'tramo').length) return; const g = e.inf;
    for (const p of g.puestos) {
      const k = p.mods.map(i => SF.modulos[i]), pist = g.armas[Math.floor(p.n / I.cada)] === 'pistola'; if (!pist) { assert.equal(k.length, 0, 'cerrado sin pistola'); assert.equal(p.hueco, 0); continue; }
      tramos++; assert.ok(k.some(m => m.k < 'E'), 'sin portón'); assert.equal(k.filter(m => m.hueco).length, 1, 'sin cruce'); for (const m of k) visto[m.k] = 1;
    }
    const usados = g.puestos.flatMap(p => p.mods); assert.equal(new Set(usados).size, usados.length); assert.equal(g.modulos.filter(Boolean).length, usados.length, 'copias que no se devuelven');
  } });
  assert.ok(tramos > 12); assert.ok(Object.keys(visto).length >= 7, Object.keys(visto).join());
});
test('lo cerrado cierra: sin darle no se pasa, y quien lo intenta abierto sigue de largo', () => {
  const probados = {};
  for (let s = 1; s < 60 && Object.keys(probados).length < 7; s++) {
    const e = M.crea(M.infinito.trazado(SF), { semilla: s * 13, inmune: true }), r = R.crea(e.trazado), sigue = () => { M.paso(e, r.lee(e)); if (e.ev.some(v => v[0] === 'tramo' || v[0] === 'revive')) r.ubica(e); };
    const g = e.inf, nuevo = () => e.arma === 'pistola' && e.z > ahora().z - 4 ? ahora().mods.find(k => SF.modulos[k].partes.some(j => e.partes[j].t < 0) && !probados[SF.modulos[k].k]) : undefined, ahora = () => g.puestos.find(o => o.n === g.n);
    let i; while ((i = nuevo()) === undefined && g.n < 9 && e.t < 90) sigue(); if (i === undefined) continue;
    const m = SF.modulos[i], l = g.modulos[i], y = m.blancos.map(k => e.blancos[k].y); probados[m.k] = 1;
    for (const k of m.blancos) e.blancos[k].y = 900; const n = g.n; for (let q = 0; q < 120 * 12; q++) { sigue(); if (!e.muerto) assert.ok(m.hueco ? g.n === n : e.z > l.z - 1, `${m.k}: pasó sin abrir`); }
    m.blancos.forEach((k, j) => { e.blancos[k].y = y[j]; }); for (let q = 0; q < 120 * 40 && g.n === n; q++) sigue(); assert.ok(g.n > n, m.k + ': abierto tampoco pasa');
  }
  assert.ok(Object.keys(probados).length >= 6, Object.keys(probados).join());
});
test('al caer, lo que se abrió en este tramo se vuelve a cerrar', () => {
  const e = M.crea(M.infinito.trazado(SF), { semilla: 3, inmune: true }), r = R.crea(e.trazado); while (e.arma !== 'pistola' || !e.partes.some(p => p.t >= 0 && !p.sellada)) { M.paso(e, r.lee(e)); if (e.ev.some(v => v[0] === 'tramo' || v[0] === 'revive')) r.ubica(e); }
  const p = e.partes.find(q => q.t >= 0 && !q.sellada); M.revive(e); assert.equal(p.t, -1); assert.deepEqual(p.caja.slice(0, 6), p.c0); assert.ok(p.con.every(k => e.blancos[k].vivo));
});
test('los portones caben: sin tapar un rival ni una caja, con fachada a cada lado', () => {
  for (const t of TRAMOS) {
    assert.ok(t.cierres.length && t.barril, t.id);
    for (const c of t.cierres) {
      assert.ok(!t.sitios.some(s => Math.abs(s.z - c.z) < 1.6 && s.y === c.y), t.id + ': rival en el portón ' + c.z);
      assert.ok(!t.cajas.some(q => q[6].papel !== 'piso' && q[6].papel !== 'fachada' && q[5] > c.z - 1.6 && q[2] < c.z + 1 && q[4] > c.y + .1 && q[1] < c.y + 3), t.id + ': una caja lo atraviesa ' + c.z);
      for (const s of [-1, 1]) assert.ok(t.cajas.some(q => q[6].papel === 'fachada' && (s < 0 ? q[3] > c.x - 7 && q[3] < c.x : q[0] < c.x + 7 && q[0] > c.x) && q[2] < c.z - .9 && q[5] > c.z && q[4] > c.y + 4), t.id + ': sin fachada al lado ' + c.z);
    }
    const b = t.barril; assert.ok(t.cajas.some(c => b.x > c[0] && b.x < c[3] && b.z > c[2] && b.z < c[5] && Math.abs(c[4] - b.y) < .02) && !t.cajas.some(c => b.x > c[0] - .4 && b.x < c[3] + .4 && b.z > c[2] - .4 && b.z < c[5] + .4 && c[4] > b.y + .1 && c[1] < b.y + 1), t.id + ': el bidón no cabe');
  }
});
test('puede durar mucho sin crecer: cajas, ruta y rivales tienen techo', () => {
  let cajas = 0; const { e } = juega(11, { seg: 200, op: { inmune: true }, mira: q => { cajas = Math.max(cajas, q.cajas.length); } }), malos = e.malos.length;
  assert.ok(cajas < 260, 'cajas: ' + cajas); assert.equal(malos, [...M.infinito.RANURAS, ...require(path.join(J, 'zonas/indice.js')).flatMap(z => z?.cuerpos || [])].reduce((s, q) => s + q[1], 0)); assert.ok(e.inf.puestos.length === 4 && e.inf.n > 12);
});
test('los dos motores nuevos no usan reloj, azar ni cuentas que cambien de un equipo a otro', () => {
  for (const f of ['motor-martillo.js', 'motor-infinito.js']) assert.doesNotMatch(fs.readFileSync(path.join(J, f), 'utf8'), /Math\.(sin|cos|tan|atan2?|hypot|pow|exp|log|random)|Date|performance/, f);
});

/* ---------- la tabla ---------- */
const mod = f => { const m = { exports: {} }; new Function('module', 'exports', require('esbuild').buildSync({ entryPoints: [path.join(__dirname, '..', f)], bundle: true, write: false, format: 'cjs' }).outputFiles[0].text)(m, m.exports); return m.exports; };
const V = mod('src/juegos/solo/verifica/filo.js'), F = mod('src/juegos/solo/filo-niveles.js');
test('la tabla acepta la carrera y rechaza metros, semilla, cuenta o reloj cambiados', async () => {
  const { dato, prueba } = juega(6, { graba: true, seg: 200 }), v = async (d, p, uid = 'ana') => V.verifica({ ...dato, ...d }, { ...prueba, ...p }, { uid });
  assert.equal(await v(), null); assert.equal(V.sospecha(dato.categoria, dato), null);
  for (const [d, p, uid] of [[{ puntos: dato.puntos + 1 }], [{ puntos: 1.5 }], [{ puntos: 0 }], [{ tiempo: dato.tiempo - 100 }], [{}, { o: { semilla: 7 } }], [{}, { o: {} }], [{}, { o: { semilla: 6, inmune: true } }], [{}, {}, 'beto'], [{}, { a: dato.tiempo / 2 }], [{}, { l: 'techos1' }]]) assert.ok(await v(d, p, uid), JSON.stringify([d, p, uid]).slice(0, 90));
  assert.ok(V.sospecha(dato.categoria, { puntos: 90000, tiempo: 60000 }));
});
test('una parte de una carrera larga también vale: los metros solo suben', async () => {
  const T = M.infinito.trazado(SF), o = { semilla: 9 }, e = M.crea(T, o), r = R.crea(e.trazado), g = REP.graba(); for (let i = 0; i < 120 * 12; i++) { M.paso(e, g.paso(r.lee(e))); if (hay(e.ev, 'tramo').length) r.ubica(e); }
  const n = g.n, j = g.texto(), ms = REP.msDe(n); assert.ok(!e.fin);
  assert.equal(await V.verifica({ categoria: 'club-filo-sinfin', puntos: Math.floor(e.inf.metros), tiempo: ms }, { v: M.VERSION, l: 'sinfin', o, u: 'ana', n, j, k: REP.sello('ana', 'sinfin', n, j), r: ms + 9, a: ms + 9, w: ms + 9 }, { uid: 'ana' }), null);
});
test('las distancias pagan una vez cada una y la marca se lee en metros', () => {
  const c = 'club-filo-sinfin'; assert.deepEqual([0, 249, 250, 600, 99999].map(p => F.monedasFilo(c, 60000, p)), [0, 0, 30, 80, 280]);
  assert.equal(F.marcaFilo(c, { puntos: 1234, tiempo: 5 }), '1.234 m'); assert.equal(F.marcaFilo('club-filo-techos1', { puntos: 1, tiempo: 48350 }), '0:48,35'); assert.equal(F.medallaFilo('sinfin', 1000), '');
});
