'use strict';
/* FILO, el combate: la espada, los cuatro rivales, las balas y la Estocada. */
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const J = path.join(__dirname, '../../juegos/club/filo');
const M = require(path.join(J, 'motor.js')), R = require(path.join(J, 'robot.js')), NIVELES = require(path.join(J, 'niveles/indice.js')).filter(n => !n.infinito);
const { C } = require(path.join(J, 'motor-combate.js')), { seno, coseno } = require(path.join(J, 'motor-movimiento.js'));

/* Una losa larga. Quien juega parte en z = 0 mirando a −z. */
const pista = (malos, mas = {}) => ({ id: 'pista', nombre: 'Pista', cajas: [[-6, -1, -80, 6, 0, 20]], malos: malos.map(m => ({ y: 0, giro: 2048, ...m })), inicio: { x: 0, y: 0, z: 0, giro: 0 },
  puntos: [], meta: { x0: -6, y0: 0, z0: -80, x1: 6, y1: 4, z1: -78 }, fondo: -6, medallas: [4, 5, 6], ...mas });
const corre = (e, n, en) => { const ev = []; for (let i = 0; i < n; i++) { M.paso(e, typeof en === 'function' ? en(e, i) : en); ev.push(...e.ev.map(q => q.slice())); } return ev; };
const hay = (ev, k) => ev.filter(q => q[0] === k), YA = { tajo: true }, NADA = {}, VA = { az: -1 };

test('la espada corta lo que está delante y a menos de 3,3 m, y congela un instante', () => {
  for (const [x, z, cae] of [[0, -3, true], [0, -3.6, false], [0, 2.5, false], [2.6, -1.5, true]]) {
    const e = M.crea(pista([{ tipo: 'vigia', x, z }])), ev = corre(e, 3, YA);
    assert.strictEqual(hay(ev, 'corta').length, cae ? 1 : 0, x + ',' + z);
    if (cae) { assert.deepStrictEqual(hay(ev, 'corta')[0], ['corta', 0, 1]); assert.ok(e.congela > 0); }
  }
});
test('no corta a través de una pared', () => {
  const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -2.4 }], { cajas: [[-6, -1, -80, 6, 0, 20], [-2, 0, -1.4, 2, 3, -1]] }));
  assert.strictEqual(hay(corre(e, 40, YA), 'corta').length, 0);
});
test('un tajo por toque: mantener el botón no repite, y tocar un poco antes vale', () => {
  const e = M.crea(pista([])); assert.strictEqual(hay(corre(e, 200, YA), 'tajo').length, 1);
  corre(e, 5, NADA); corre(e, 2, YA); corre(e, 28, NADA); const ev = corre(e, 1, YA).concat(corre(e, 20, NADA));
  assert.strictEqual(hay(ev, 'tajo').length, 1, 'el toque adelantado se guarda');
});
test('el Vigía avisa antes de disparar, y quieta te mata', () => {
  const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -15 }])); corre(e, 1, { ax: 1 });
  const ev = corre(e, 480, NADA).map(q => q[0]), a = ev.indexOf('avisa'), d = ev.indexOf('dispara'), m = ev.indexOf('muere');
  assert.ok(a >= 0 && a < d && d < m, ev.join());
});
test('cortar a tiempo devuelve la bala a quien disparó', () => {
  const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -15 }])); corre(e, 1, { ax: 1 });
  const ev = corre(e, 480, q => ({ tajo: q.balas.some(b => !b.mia && b.z > -2.6) }));
  assert.strictEqual(hay(ev, 'devuelve').length, 1); assert.deepStrictEqual(hay(ev, 'corta')[0], ['corta', 0, -1]); assert.strictEqual(e.muertes, 0);
});
test('machacar el clic no devuelve balas ni salva; un clic a tiempo, sí', () => {
  let vuelven = 0, llegan = 0;
  for (let fase = 0; fase < 20; fase++) {
    const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -15 }]), { inmune: true }); corre(e, 1, { ax: 1 });
    const ev = corre(e, 3000, (q, i) => ({ tajo: (i + fase) % 20 < 6 })); vuelven += hay(ev, 'devuelve').length; llegan += hay(ev, 'dispara').length;
  }
  assert.ok(vuelven / llegan < 0.4, vuelven + ' de ' + llegan);
});
test('un clic algo adelantado desvía la bala sin matar, y uno al aire cierra la devolución', () => {
  const con = antes => { const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -15 }])); corre(e, 1, { ax: 1 }); let k = -1;
    return corre(e, 480, (q, i) => { const b = q.balas.find(b => !b.mia); if (b && k < 0 && -b.z - C.devuelve < C.bala * antes) k = i; return { tajo: i === k }; }).map(q => q[0]).filter(q => ['devuelve', 'desvia', 'muere'].includes(q))[0]; };
  assert.deepStrictEqual([con(0.05), con(0.16), con(0.3)], ['devuelve', 'desvia', 'muere']);
});
test('cinco clics por segundo dan todos los tajos que caben', () => {
  const e = M.crea(pista([])), n = hay(corre(e, 1200, (q, i) => ({ tajo: i % 24 < 5 })), 'tajo').length; assert.ok(n >= 24, 'salen ' + n);
});
test('un tajo de frente al Escudo corriendo te desvía sin frenarte, y saltarlo es una salida', () => {
  for (const x of [-0.4, 0, 0.4]) {
    const e = M.crea(pista([{ tipo: 'escudo', x, z: -20 }]), { inmune: true }); let lenta = 0, peor = 0, dio = false;
    for (let i = 0; i < 420; i++) { M.paso(e, { az: -1, tajo: e.z < -16.5 && !dio }); dio = dio || e.ev.some(v => v[0] === 'bloquea'); if (dio) { lenta = e.vz > -6 ? lenta + 1 : 0; peor = Math.max(peor, lenta); } }
    assert.ok(dio); assert.ok(peor <= 36, x + ': lenta ' + peor); assert.ok(e.z < -24, x + ': quedó en ' + e.z);
  }
  const e = M.crea(pista([{ tipo: 'escudo', x: 0, z: -20 }])); corre(e, 330, q => ({ az: -1, salta: q.z < -16.4 && q.z > -17.5 })); assert.strictEqual(e.muertes, 0); assert.ok(e.z < -22, 'saltando quedó en ' + e.z);
});
test('nadie ataca recién llegada, ni tres a la vez, ni dos en el mismo instante', () => {
  const e = M.crea(pista([-4, -2, 0, 2, 4].map(x => ({ tipo: 'vigia', x, z: -14 }))), { inmune: true }); corre(e, 1, { ax: 1 }); let t = [], mas = 0;
  for (let i = 0; i < 2400; i++) { M.paso(e, NADA); for (const v of e.ev) if (v[0] === 'avisa') t.push(i); mas = Math.max(mas, e.malos.filter(m => m.estado === 'apunta').length); }
  assert.ok(t[0] >= 90, 'primero en ' + t[0]); assert.ok(mas <= 2); for (let i = 1; i < t.length; i++) assert.ok(t[i] - t[i - 1] >= 28);
});
test('el Vigía no apunta ni dispara a través de una pared', () => {
  const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -15 }], { cajas: [[-6, -1, -80, 6, 0, 20], [-6, 0, -8, 6, 4, -7]] })); corre(e, 1, { ax: 1 });
  assert.deepStrictEqual(corre(e, 600, NADA), []);
});
test('el Vigía es sólido, de cerca da un culatazo y queda dicho quién mató', () => {
  let e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -9 }]), { inmune: true }); corre(e, 160, VA); assert.ok(e.z > -9, 'llegó a ' + e.z);
  e = M.crea(pista([{ tipo: 'vigia', x: 5, z: -20 }, { tipo: 'vigia', x: 0, z: -1.6 }])); corre(e, 1, { ax: 1 }); const ev = corre(e, 240, NADA);
  assert.deepStrictEqual(hay(ev, 'muere')[0], ['muere', 'culatazo']); assert.ok(hay(ev, 'avisa').some(q => q[2] === 'culatazo'));
});
test('una bala devuelta abre el Escudo un momento', () => {
  const e = M.crea(pista([{ tipo: 'escudo', x: 0, z: -3 }])); corre(e, 1, { ax: 1 });
  e.balas.push({ x: 0, y: 1.3, z: -1, vx: 0, vy: 0, vz: -40, v: 0, de: 0, mia: true, fuera: false });
  assert.strictEqual(hay(corre(e, 8, NADA), 'abre').length, 1); assert.strictEqual(hay(corre(e, 4, YA), 'corta').length, 1);
});
test('deslizarse pasa por debajo de la bala', () => {
  const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -40 }])); let t = 0;
  const ev = corre(e, 420, q => q.balas.some(b => !b.mia && b.z - q.z > -9) || q.desl ? (t++, { az: -1, desliza: true }) : VA);
  assert.ok(t > 0); assert.ok(hay(ev, 'dispara').length > 0);
});
test('el Escudo rechaza el corte de frente y empuja; deslizándose, de lado o desde arriba cae', () => {
  let e = M.crea(pista([{ tipo: 'escudo', x: 0, z: -3 }])), ev = corre(e, 2, YA);
  assert.strictEqual(hay(ev, 'bloquea').length, 1); assert.ok(e.vz > 5); assert.ok(e.malos[0].vivo);
  e = M.crea(pista([{ tipo: 'escudo', x: 0, z: -14 }]));
  ev = corre(e, 200, q => ({ az: -1, desliza: q.z < -7, tajo: q.z < -11.5 })); assert.deepStrictEqual(hay(ev, 'corta')[0], ['corta', 0, 1]); assert.strictEqual(hay(ev, 'bloquea').length, 0);
  e = M.crea(pista([{ tipo: 'escudo', x: 0, z: -3, giro: 1024 }])); assert.strictEqual(hay(corre(e, 2, YA), 'corta').length, 1, 'de lado');
  e = M.crea(pista([{ tipo: 'escudo', x: 0, z: -4 }])); e.y = e.ya = 2; e.vy = 0; e.suelo = false; e.partio = true; e.vz = -9; assert.strictEqual(hay(corre(e, 20, { az: -1, tajo: true }), 'corta').length, 1, 'desde arriba');
});
test('el Escudo no se atraviesa corriendo ni con el impulso, y golpea si te quedas', () => {
  let e = M.crea(pista([{ tipo: 'escudo', x: 0, z: -9 }]), { inmune: true }); corre(e, 240, VA); assert.ok(e.z > -9, 'corriendo llegó a ' + e.z);
  e = M.crea(pista([{ tipo: 'escudo', x: 0, z: -4 }]), { inmune: true }); corre(e, 40, { impulso: true, az: -1 }); assert.ok(e.z > -4, 'impulso');
  e = M.crea(pista([{ tipo: 'escudo', x: 0, z: -2.4 }])); corre(e, 1, { tajo: true, giro: 2048 }); const ev = corre(e, 300, { giro: 2048 }).map(q => q[0]);
  assert.ok(ev.indexOf('avisa') < ev.indexOf('muere') && ev.includes('muere'), ev.join());
});
test('el Mastín despierta, avisa, salta y mata; cortarlo en el salto lo vence', () => {
  let e = M.crea(pista([{ tipo: 'mastin', x: 0, z: -18 }])); corre(e, 1, { ax: 1 });
  const ev = corre(e, 600, NADA).map(q => q[0]); for (const k of ['despierta', 'avisa', 'salta', 'muere']) assert.ok(ev.includes(k), k);
  assert.ok(ev.indexOf('avisa') < ev.indexOf('salta') && ev.indexOf('salta') < ev.indexOf('muere'));
  e = M.crea(pista([{ tipo: 'mastin', x: 0, z: -18 }])); corre(e, 1, { ax: 1 });
  const gana = corre(e, 600, q => ({ tajo: q.malos[0].estado === 'salta' && Math.abs(q.malos[0].z - q.z) < 3 })); assert.strictEqual(hay(gana, 'corta').length, 1); assert.strictEqual(e.muertes, 0);
});
test('el Mastín no se cae de su plataforma persiguiendo ni atraviesa cajas', () => {
  const T = pista([{ tipo: 'mastin', x: 0, z: -14 }], { cajas: [[-6, -1, -3, 6, 0, 20], [-3, -1, -20, 3, 0, -9], [-3, 0, -11, 0.5, 2, -10]] });
  const e = M.crea(T, { inmune: true }); corre(e, 1, { ax: 1 }); let malo = 0;
  corre(e, 2400, (q, i) => { const m = q.malos[0]; if (m.estado !== 'salta' && m.vivo && (m.z > -9 || m.z < -20 || m.y !== 0) && m.z < -3) malo++; if (m.z < -10 && m.z > -11 && m.x < 0.5 && m.y < 1.9) malo++; return { ax: Math.floor(i / 60) % 2 ? 1 : -1 }; });
  assert.strictEqual(malo, 0);
});
test('la Estocada se carga con cuatro cortes y atraviesa a todos los que estén en línea', () => {
  const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -5 }, { tipo: 'escudo', x: 0.3, z: -8 }, { tipo: 'mastin', x: 0, z: -11 }]));
  assert.strictEqual(hay(corre(e, 5, { poder: true }), 'poder').length, 0, 'sin carga no sale'); corre(e, 1, NADA);
  e.poder = 1; const ev = corre(e, 60, { poder: true });
  assert.strictEqual(hay(ev, 'corta').length, 3); assert.ok(hay(ev, 'corta').every(q => q[2] === -2)); assert.strictEqual(e.muertes, 0);
  assert.strictEqual(e.poder, 0); assert.ok(e.z < -11 && e.z > -20, 'llegó a ' + e.z); assert.strictEqual(e.dashV, 0);
  const c = M.crea(pista([0, 1, 2, 3].map(i => ({ tipo: 'vigia', x: i - 1.5, z: -2.5 })))), k = corre(c, 3, YA); assert.strictEqual(hay(k, 'corta').length, 4); assert.strictEqual(hay(k, 'cargado').length, 1); assert.strictEqual(c.poder, 1);
});
test('al revivir vuelven solo los que cayeron después del punto, y la carga de ese momento', () => {
  const T = pista([{ tipo: 'vigia', x: 0, z: -3 }, { tipo: 'mastin', x: 0, z: -40 }], { puntos: [{ x: 0, y: 0, z: -20, r: 5, giro: 0 }] }), e = M.crea(T, { inmune: true });
  corre(e, 3, YA); assert.ok(!e.malos[0].vivo); corre(e, 400, q => q.punto < 0 ? VA : NADA); assert.strictEqual(e.punto, 0);
  e.malos[1].vivo = false; e.malos[1].x = 3; e.poder = 0; M.revive(e);
  assert.deepStrictEqual(e.malos.map(m => m.vivo), [false, true]); assert.strictEqual(e.malos[1].x, 0); assert.strictEqual(e.poder, C.carga); assert.strictEqual(e.balas.length, 0);
});
test('el modo tranquilo da más tiempo para reaccionar', () => {
  const cuando = op => { const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -15 }]), { inmune: true, ...op }); corre(e, 1, { ax: 1 }); for (let i = 0; i < 600; i++) { M.paso(e, NADA); if (e.ev.some(q => q[0] === 'dispara')) return i; } };
  assert.ok(cuando({ tranquilo: true }) > cuando({}) * 1.3);
});
const duelo = (mas, op) => { const e = M.crea(pista([{ tipo: 'ronin', x: 0, z: -14, ...mas }]), op); corre(e, 1, { ax: 1 }); return e; };
const justo = q => ({ tajo: q.malos[0].estado === 'ataca' && q.malos[0].t > 0.05 || q.malos[0].estado === 'abierto' && q.pasos % 8 < 4 });
test('el Ronin te ve, se acerca, avisa casi medio segundo antes y, si no haces nada, te mata', () => {
  const e = duelo(), ev = []; let avisa = 0, da = 0; for (let i = 0; i < 700 && !da; i++) { M.paso(e, NADA); for (const v of e.ev) { ev.push(v[0]); if (v[0] === 'avisa') avisa = i; if (v[0] === 'muere') { da = i; assert.strictEqual(v[1], 'ronin'); } } }
  assert.deepStrictEqual(ev.slice(0, 4), ['despierta', 'avisa', 'arremete', 'golpea']); assert.ok((da - avisa) / 120 > 0.6, 'aviso de ' + (da - avisa) / 120);
});
test('cortar justo cuando el Ronin ataca hace chocar las espadas y lo deja abierto; con duelo 2 hacen falta dos', () => {
  for (const n of [1, 2]) { const e = duelo({ duelo: n }), ev = corre(e, 700, justo); assert.deepStrictEqual(hay(ev, 'cruza').map(q => q[5]), n === 1 ? [0] : [1, 0]); assert.strictEqual(hay(ev, 'corta').length, 1); assert.strictEqual(e.muertes, 0); }
});
test('corriendo de frente, un duelo no corta la carrera por más de un instante', () => {
  const llega = malos => { const e = M.crea(pista(malos)); let i = 0; for (; e.z > -40 && i < 2000; i++) M.paso(e, { az: -1, ...(malos.length ? justo(e) : NADA) }); assert.strictEqual(e.muertes, 0); assert.ok(e.malos.every(m => !m.vivo)); return i / 120; };
  const pierde = llega([{ tipo: 'ronin', x: 0, z: -22 }]) - llega([]); assert.ok(pierde < 1, 'pierde ' + pierde);
});
test('el Ronin tapa de frente; por detrás, desde arriba o tras esquivarlo cae', () => {
  let e = duelo({ z: -3 }), ev = corre(e, 200, q => ({ tajo: q.malos[0].estado === 'avisa' && q.malos[0].t > 0.1 && q.malos[0].t < 0.2 })); assert.ok(hay(ev, 'para').length >= 1); assert.strictEqual(hay(ev, 'corta').length, 0);
  e = M.crea(pista([{ tipo: 'ronin', x: 0, z: -2.6, giro: 0 }])); assert.strictEqual(hay(corre(e, 2, YA), 'corta').length, 1, 'por detrás');
  e = duelo({ z: -7 }); ev = corre(e, 500, q => { const m = q.malos[0], X = m.x - q.x, Z = m.z - q.z; return { ax: m.estado === 'ataca' ? 1 : 0, impulso: m.estado === 'ataca', az: m.estado === 'recupera' ? -1 : 0, giro: Math.round(Math.atan2(-X, -Z) * 2048 / Math.PI) & 4095, tajo: m.estado === 'recupera' && Math.hypot(X, Z) < 3 }; }); assert.strictEqual(hay(ev, 'corta').length, 1, 'esquivado'); assert.strictEqual(e.muertes, 0);
  e = M.crea(pista([{ tipo: 'ronin', x: 0, z: -4 }])); e.y = e.ya = 2; e.suelo = false; e.partio = true; e.vz = -9; assert.strictEqual(hay(corre(e, 20, { az: -1, tajo: true }), 'corta').length, 1, 'desde arriba');
});
const senal = (...a) => { if (!senal.f) { const mod = { exports: {} }; new Function('module', 'exports', require('esbuild').buildSync({ entryPoints: [path.join(__dirname, '../src/filo/ronin.js')], bundle: true, write: false, format: 'cjs' }).outputFiles[0].text)(mod, mod.exports); senal.f = mod.exports.senal; } return senal.f(...a); };
test('la señal dorada del Ronin da tiempo a una persona: reaccionar en 0,20 a 0,32 s choca espadas', () => {
  for (const tranquilo of [false, true]) for (const tarda of [0.2, 0.26, 0.32]) {
    let ve = -1; const e = duelo({}, { tranquilo }), ev = corre(e, 700, q => { if (ve < 0 && senal(q.malos[0], tranquilo) > 0) ve = q.reloj; return { tajo: ve >= 0 && q.reloj >= ve + tarda * 120 && q.reloj < ve + tarda * 120 + 6 }; });
    assert.ok(ve > 0); assert.strictEqual(hay(ev, 'cruza').length, 1, tranquilo + ' ' + tarda); assert.strictEqual(hay(ev, 'para').length, 0);
  }
});
test('la señal dorada del culatazo también: esperar el dorado y reaccionar en 0,20 a 0,35 s lo choca', () => {
  for (const tranquilo of [false, true]) for (const tarda of [0.2, 0.28, 0.35]) {
    let ve = -1; const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -2.6 }]), { tranquilo }); corre(e, 1, { ax: 1 });
    const ev = corre(e, 400, q => { if (ve < 0 && senal(q.malos[0], tranquilo) > 0) ve = q.reloj; return { tajo: ve >= 0 && q.reloj >= ve + tarda * 120 && q.reloj < ve + tarda * 120 + 6 }; });
    assert.ok(ve > 0); assert.strictEqual(ev.map(q => q[0]).find(q => q === 'cruza' || q === 'para' || q === 'muere'), 'cruza', tranquilo + ' ' + tarda);
  }
});
test('el Ronin no empieza a avisar mientras quien juega viene por el aire', () => {
  let n = 0; for (let f = 0; f < 12; f++) {
    const e = duelo({ z: -14 }); for (let i = 0; i < 300; i++) {
      M.paso(e, { az: -1, salta: (i + f * 5) % 60 < 20 }); const m = e.malos[0];
      for (const v of e.ev) if (v[0] === 'avisa') { n++; assert.ok(e.suelo || Math.hypot(m.x - e.x, m.z - e.z) < 3.1, 'avisa en el aire'); }
    }
  }
  assert.ok(n > 0);
});
test('machacar el clic no gana un duelo, y deslizarse pasa por debajo de su tajo', () => {
  let gana = 0; for (let f = 0; f < 40; f++) { const e = duelo({ z: -9 - f % 5 * 0.3 }), ev = corre(e, 500, (q, i) => ({ az: f % 2 ? -1 : 0, tajo: (i + f) % 20 < 6 })); const a = ev.findIndex(q => q[0] === 'corta'), b = ev.findIndex(q => q[0] === 'muere'); if (a >= 0 && (b < 0 || a < b)) gana++; }
  assert.ok(gana / 40 < 0.4, gana + ' de 40');
  for (let z = -20; z > -26; z--) { const e = M.crea(pista([{ tipo: 'ronin', x: 0, z }])); corre(e, 420, q => ({ az: -1, desliza: q.malos[0].estado === 'ataca' || q.desl })); assert.strictEqual(e.muertes, 0); }
});
test('mientras dura un duelo nadie más empieza a atacar', () => {
  const e = M.crea(pista([{ tipo: 'ronin', x: 0, z: -10 }, { tipo: 'vigia', x: 3, z: -16 }, { tipo: 'vigia', x: -3, z: -16 }]), { inmune: true }); corre(e, 1, { ax: 1 });
  for (let i = 0; i < 3000; i++) { M.paso(e, NADA); const r = e.malos[0]; if (e.ev.some(v => v[0] === 'avisa' && v[1] > 0)) assert.ok(!['avisa', 'ataca'].includes(r.estado)); }
});
// ---------- guardia, vuelo y cadena ----------
const abre = (e, i = 0, t = 1.5) => { e.malos[i].abierto = t; e.malos[i].estado = 'abierto'; };
/* Un toque del clic cuando se cumple la condición; antes y después, lo que diga `mas`. */
const toque = (cond, mas = NADA) => { let k = -1; return (e, i) => { if (k < 0 && cond(e, i)) k = i; return { ...mas, tajo: k >= 0 && i < k + 4 }; }; };
test('de frente y a pie el Vigía tapa el corte y contesta; chocar su golpe lo abre y el clic siguiente lo remata', () => {
  const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -3 }])); corre(e, 1, { ax: 1 }); corre(e, 60, NADA); assert.ok(e.malos[0].guarda);
  const ev = corre(e, 3, YA).concat(corre(e, 75, q => ({ tajo: q.malos[0].estado === 'golpe' && q.malos[0].ap > 0.84 }))).concat(corre(e, 60, toque(() => true)));
  assert.deepStrictEqual(ev.map(q => q[0]).filter(q => ['para', 'cruza', 'corta', 'muere'].includes(q)), ['para', 'cruza', 'corta']);
});
test('machacar el clic de frente a un Vigía en guardia no lo vence', () => {
  let gana = 0;
  for (let fase = 0; fase < 20; fase++) {
    const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -3 }])); corre(e, 1, { ax: 1 }); corre(e, 60, NADA);
    const ev = corre(e, 400, (q, i) => ({ tajo: (i + fase) % 20 < 6 })).map(q => q[0]), c = ev.indexOf('corta'), m = ev.indexOf('muere'); if (c >= 0 && (m < 0 || c < m)) gana++;
  }
  assert.ok(gana <= 5, 'gana ' + gana + ' de 20');
});
test('el cuerpo rompe la guardia: deslizarse, el impulso y caerle encima lo mandan volando y abierto', () => {
  for (const [como, en] of [['barrida', e => ({ az: -1, desliza: e.z < -7.5 })], ['embate', e => ({ az: -1, impulso: e.z < -8 })]]) {
    const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -12, alcance: 0 }])), ev = corre(e, 200, q => q.malos[0].lanzado || q.malos[0].abierto > 0 ? NADA : en(q)), r = hay(ev, 'rompe');
    assert.strictEqual(r.length, 1, como); assert.strictEqual(r[0][2], como); assert.ok(e.malos[0].z < -13, como + ': sale hacia adelante'); assert.strictEqual(e.muertes, 0);
  }
  const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -0.3 }])); e.y = 4; e.suelo = false; const ev = corre(e, 120, (q, i) => (i ? NADA : { ax: 1 }));
  assert.strictEqual(hay(ev, 'rompe')[0][2], 'pisoton');
});
test('el que sale volando bota al que tiene detrás, y el Escudo de frente solo cede por debajo', () => {
  const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -12, alcance: 0 }, { tipo: 'vigia', x: 0, z: -15, alcance: 0 }]));
  assert.deepStrictEqual(hay(corre(e, 200, q => ({ az: -1, desliza: q.z < -7.5 })), 'rompe').slice(0, 2).map(q => q[2]), ['barrida', 'bolos']);
  const f = M.crea(pista([{ tipo: 'escudo', x: 0, z: -12 }]), { inmune: true });
  assert.strictEqual(hay(corre(f, 200, q => ({ az: -1, impulso: q.z < -8 })), 'rompe').length, 0);
});
test('el clic vuela hasta el que quedó abierto, a menos de 10 m y a la vista, y lo corta al llegar', () => {
  for (const [z, cajas, va] of [[-8, [], true], [-9.6, [], true], [-11, [], false], [-8, [[-2, 0, -5, 2, 3, -4.6]], false]]) {
    const e = M.crea(pista([{ tipo: 'vigia', x: 0.5, z, alcance: 0 }], { cajas: [[-6, -1, -80, 6, 0, 20], ...cajas] })); abre(e);
    const ev = corre(e, 60, toque(() => true)).map(q => q[0]);
    assert.strictEqual(ev.includes('vuela') && ev.includes('corta'), va, z + ' ' + cajas.length); assert.strictEqual(e.muertes, 0);
  }
});
test('cada caída abre a los que están cerca y a la vista, y así se encadena al grupo; al Ronin no', () => {
  const e = M.crea(pista([{ tipo: 'vigia', x: 0, z: -2.5, novato: true }, { tipo: 'vigia', x: 1, z: -9, alcance: 0 }, { tipo: 'escudo', x: -1, z: -15 }, { tipo: 'ronin', x: 3, z: -8 }]), { inmune: true });
  const ev = corre(e, 2, YA); assert.deepStrictEqual(hay(ev, 'descoloca').map(q => q[1]), [1]); assert.strictEqual(e.malos[3].abierto, 0);
  const m = corre(e, 150, (q, i) => ({ tajo: i % 30 > 25 })); assert.deepStrictEqual(hay(m, 'corta').map(q => q[1]).slice(0, 2), [1, 2]);
});
test('el vuelo no saca a nadie del techo ni cruza paredes, esté donde esté el rival', () => {
  let vuelos = 0;
  for (const borde of [0.4, 0.8, 1.5, 2.5, 4]) for (const d of [3.5, 6, 8, 9.5]) for (const x of [0, 1.5, 4]) for (const barre of [false, true]) for (const espera of [0, 12, 40]) {
    const z = -d, e = M.crea(pista([{ tipo: 'vigia', x: barre ? 0 : x, z, alcance: 0 }], { cajas: [[-6, -1, z - borde, 6, 0, 20]] })); let k = barre ? -1 : espera, volo = false; if (!barre) abre(e);
    const ev = corre(e, 360, (q, i) => { if (k < 0 && q.malos[0].lanzado) k = i + espera; if (k < 0) return { az: -1, desliza: q.z < z + 3.5 }; return { tajo: i >= k && i < k + 4 }; });
    volo = hay(ev, 'vuela').length > 0; if (volo) { vuelos++; assert.strictEqual(hay(ev, 'muere').length, 0, [borde, d, x, barre, espera].join()); }
  }
  assert.ok(vuelos > 80, 'vuelos: ' + vuelos);
  /* Un muro a media altura, a un lado o justo detrás del rival: nunca se termina al otro lado ni metido en él. */
  for (const muro of [[-6, 0, -9.4, 6, 4, -9], [-6, 0, -5, 0.2, 4, -4.6], [0.9, 0, -9, 1.3, 4, -2], [-6, 2.1, -6, 6, 4, -5]]) for (const x of [-1, 0, 0.5, 2]) {
    const e = M.crea(pista([{ tipo: 'vigia', x, z: -8, alcance: 0 }], { cajas: [[-6, -1, -80, 6, 0, 20], muro] })); abre(e); const f = toque(() => true);
    for (let i = 0; i < 120; i++) { M.paso(e, f(e, i)); assert.ok(!(e.x > muro[0] && e.x < muro[3] && e.z > muro[2] && e.z < muro[5] && e.y + e.h > muro[1] + 0.05), 'dentro del muro'); }
    if (muro[2] === -9.4) assert.ok(e.z > -9, 'cruzó el muro');
  }
});
for (const T of NIVELES.filter(n => n.ruta && n.arma !== 'pistola')) test(T.id + ': volar a cualquier rival y soltar todo nunca termina en una caída', () => {
  let vuelos = 0;
  T.malos.forEach((q, k) => {
    for (const d of [3.6, 5, 7, 9]) for (const a of [0, 256, 3840]) for (const alto of [0, 1.6, 3]) {
      const x = q.x - seno(a) * -d, z = q.z + coseno(a) * d, y = q.y + alto;
      if (!T.cajas.some(c => x > c[0] + 0.3 && x < c[3] - 0.3 && z > c[2] + 0.3 && z < c[5] - 0.3 && c[4] <= y + 0.05 && c[4] > q.y - 1.2 && (alto || c[4] > y - 0.05))) continue;
      if (T.cajas.some(c => x > c[0] - 0.36 && x < c[3] + 0.36 && z > c[2] - 0.36 && z < c[5] + 0.36 && y + 1.75 > c[1] && y + 0.05 < c[4])) continue;
      const e = M.crea({ ...T, moviles: undefined, malos: [{ ...q }] }, {}), g = a; e.x = x; e.y = y; e.z = z; e.giro = g; e.vx = -seno(g) * 10; e.vz = -coseno(g) * 10; e.suelo = !alto; e.partio = true; abre(e, 0, 1.4);
      const ev = corre(e, 200, (r, i) => ({ giro: g, tajo: i < 3 })); if (!hay(ev, 'vuela').length) continue;
      vuelos++; assert.ok(!hay(ev, 'muere').some(v => v[1] === 'caida'), [q.tipo, q.z, d, a, alto].join(' '));
    }
  });
  assert.ok(vuelos > 60, 'vuelos: ' + vuelos);
});
for (const T of NIVELES.filter(n => n.ruta)) test(T.id + ': el robot llega a la meta peleando y sin morir', () => {
  const e = M.crea(T), r = R.crea(T); let caen = 0;
  for (let i = 0; i < 120 * 200 && !e.fin; i++) { M.paso(e, r.lee(e)); for (const v of e.ev) { if (v[0] === 'corta') caen++; if (v[0] === 'revive') r.ubica(e); } }
  assert.ok(e.fin, 'no llega'); assert.ok(e.muertes <= 1, 'muertes ' + e.muertes); assert.ok(caen >= T.malos.length * 0.6, 'caen ' + caen);
});
