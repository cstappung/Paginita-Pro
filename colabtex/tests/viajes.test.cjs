/* Viajes: repartos, saldos, simplificación de deudas, monedas y CSV
   (src/viajes/calc.js y src/viajes/monedas.js, puros). */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const esbuild = require('esbuild');
const carga = f => { const mod = { exports: {} }; new Function('module', 'exports', 'require', esbuild.buildSync({ entryPoints: [f], bundle: true, format: 'cjs', platform: 'node', write: false }).outputFiles[0].text)(mod, mod.exports, require); return mod.exports; };
const C = carga('src/viajes/calc.js');
const M = carga('src/viajes/monedas.js');
const suma = m => Object.values(m).reduce((s, n) => s + n, 0);
const gasto = (o) => Object.assign({ tipo: 'gasto', desc: 'x', fecha: '2026-12-01', moneda: 'CLP', tasa: 1 }, o);

test('repartir no pierde ni inventa unidades y es estable', () => {
  assert.deepEqual(C.repartir(100, [['a', 1], ['b', 1], ['c', 1]]), { a: 34, b: 33, c: 33 });
  assert.deepEqual(C.repartir(2, [['a', 1], ['b', 1], ['c', 1]]), { a: 1, b: 1 });
  for (let t = 1; t < 400; t += 7) {
    const r = C.repartir(t, [['a', 3], ['b', 1.5], ['c', 0.7], ['d', 2]]);
    assert.equal(suma(r), t);
  }
  assert.equal(C.repartir(10, [['a', 0]]), null);
});

test('modos de reparto', () => {
  let r = C.calcularReparto('igual', { p: ['a', 'b', 'c'] }, 10000, 'CLP');
  assert.ok(r.ok); assert.equal(suma(r.deben), 10000);
  r = C.calcularReparto('partes', { v: { a: 2, b: 1, c: 1 } }, 10000, 'CLP');
  assert.deepEqual(r.deben, { a: 5000, b: 2500, c: 2500 });
  r = C.calcularReparto('porcentaje', { v: { a: 50, b: 30 } }, 10000, 'CLP');
  assert.equal(r.ok, false); assert.match(r.error, /20 %/); assert.equal(r.falta, 2000);
  r = C.calcularReparto('porcentaje', { v: { a: 50, b: 30, c: 20 } }, 10000, 'CLP');
  assert.ok(r.ok); assert.deepEqual(r.deben, { a: 5000, b: 3000, c: 2000 });
  r = C.calcularReparto('exacto', { v: { a: '12.5', b: 7.5 } }, 2000, 'USD');
  assert.ok(r.ok); assert.deepEqual(r.deben, { a: 1250, b: 750 });
  r = C.calcularReparto('exacto', { v: { a: 10 } }, 2000, 'USD');
  assert.equal(r.ok, false); assert.equal(r.falta, 1000);
  /* ajustes: 30.000 entre tres, con 6.000 extra para a → 8.000 + 6.000, 8.000, 8.000 */
  r = C.calcularReparto('ajuste', { p: ['a', 'b', 'c'], v: { a: 6000 } }, 30000, 'CLP');
  assert.ok(r.ok); assert.deepEqual(r.deben, { a: 14000, b: 8000, c: 8000 });
  /* ítems: la propina (2.000) se reparte según lo consumido */
  r = C.calcularReparto('items', { items: [{ m: 6000, p: ['a'] }, { m: 4000, p: ['a', 'b'] }, { m: 8000, p: ['b'] }] }, 20000, 'CLP');
  assert.ok(r.ok, r.error); assert.equal(r.extra, 2000); assert.equal(suma(r.deben), 20000);
  assert.deepEqual(r.deben, { a: 8889, b: 11111 });
  r = C.calcularReparto('items', { items: [{ m: 30000, p: ['a'] }] }, 20000, 'CLP');
  assert.equal(r.ok, false);
});

test('saldos, conversión y simplificación', () => {
  const gs = [
    gasto({ total: 90000, pagan: { a: 90000 }, deben: { a: 30000, b: 30000, c: 30000 } }),
    gasto({ total: 3000, moneda: 'USD', tasa: 950, pagan: { b: 3000 }, deben: { a: 1000, b: 1000, c: 1000 } }),
    gasto({ tipo: 'pago', total: 10000, pagan: { c: 10000 }, deben: { a: 10000 } })
  ];
  const s = C.saldos(gs, 'CLP').CLP;
  assert.equal(suma(s), 0);
  assert.deepEqual(s, { a: 40500, b: -11000, c: -29500 });
  const t = C.simplificar(s);
  assert.deepEqual(t, [{ de: 'c', para: 'a', monto: 29500 }, { de: 'b', para: 'a', monto: 11000 }]);
  const porMoneda = C.saldos(gs);
  assert.deepEqual(Object.keys(porMoneda).sort(), ['CLP', 'USD']);
  assert.equal(suma(porMoneda.USD), 0);
  /* la conversión con decimales feos sigue sumando cero */
  const raro = [gasto({ total: 1001, moneda: 'USD', tasa: 937.123, pagan: { a: 1001 }, deben: { a: 334, b: 334, c: 333 } })];
  assert.equal(suma(C.saldos(raro, 'CLP').CLP), 0);
});

test('simplificar casa primero las deudas exactas', () => {
  const t = C.simplificar({ a: 50, b: 30, c: -30, d: -50 });
  assert.equal(t.length, 2);
  assert.deepEqual(t.map(x => `${x.de}>${x.para}:${x.monto}`).sort(), ['c>b:30', 'd>a:50']);
});

test('deudas directas compensadas par a par', () => {
  const gs = [
    gasto({ total: 100, pagan: { a: 100 }, deben: { a: 50, b: 50 } }),
    gasto({ total: 60, pagan: { b: 60 }, deben: { a: 30, b: 30 } })
  ];
  assert.deepEqual(C.deudasDirectas(gs, 'CLP'), { CLP: [{ de: 'b', para: 'a', monto: 20 }] });
});

test('un gasto que no cuadra no cuenta', () => {
  assert.equal(C.esValido(gasto({ total: 100, pagan: { a: 100 }, deben: { a: 60, b: 30 } })), false);
  assert.deepEqual(C.saldos([gasto({ total: 100, pagan: { a: 100 }, deben: { b: 99 } })], 'CLP'), {});
});

test('leer montos según la moneda', () => {
  assert.equal(M.leerMonto('12.500', 'CLP'), 12500);
  assert.equal(M.leerMonto('$ 12.500', 'CLP'), 12500);
  assert.equal(M.leerMonto('1.234.567', 'CLP'), 1234567);
  assert.equal(M.leerMonto('12,5', 'USD'), 12.5);
  assert.equal(M.leerMonto('3.99', 'USD'), 3.99);
  assert.equal(M.leerMonto('1,234.56', 'USD'), 1234.56);
  assert.equal(M.leerMonto('1.234,56', 'EUR'), 1234.56);
  assert.equal(M.leerMonto('1,234', 'USD'), 1234);
  assert.equal(M.leerMonto('12000+3500-500', 'CLP'), 15000);
  assert.ok(Number.isNaN(M.leerMonto('hola', 'CLP')));
  assert.equal(M.aMenor(12.34, 'USD'), 1234);
  assert.equal(M.aMenor(0.1 + 0.2, 'USD'), 30);
  assert.equal(M.formato(1250000, 'CLP'), '$1.250.000');
  assert.equal(M.formato(-150000, 'CLP'), '−$150.000');
  assert.equal(M.formato(1500, 'USD', { signo: true }), '+US$15,00');
  assert.equal(M.aTexto(1250, 'USD'), '12,5');
  assert.equal(M.cruzar({ USD: 1, CLP: 950, EUR: 0.9 }, 'EUR', 'CLP'), 1055.556);
});

test('categoría sugerida por la descripción', () => {
  assert.equal(C.sugerirCategoria('Uber al aeropuerto'), 'vuelos');
  assert.equal(C.sugerirCategoria('Uber al centro'), 'transporte');
  assert.equal(C.sugerirCategoria('Cena en el puerto'), 'comida');
  assert.equal(C.sugerirCategoria('Airbnb Pucón'), 'alojamiento');
  assert.equal(C.sugerirCategoria('Bencina Copec'), 'auto');
  assert.equal(C.sugerirCategoria('zzz'), null);
});

test('CSV de ida y vuelta, e importar de Splitwise', () => {
  const gs = [gasto({ desc: 'Cena, "la buena"', total: 30000, pagan: { a: 30000 }, deben: { a: 15000, b: 15000 } })];
  const csv = C.aCSV({ moneda: 'CLP', nombre: 'v' }, gs, [{ id: 'a', nombre: 'Ana' }, { id: 'b', nombre: 'Beto' }]);
  const filas = C.leerCSV(csv);
  assert.equal(filas[1][1], 'Cena, "la buena"');
  assert.equal(filas[1][10], '15000'); assert.equal(filas[1][11], '-15000');
  const sw = 'Date,Description,Category,Cost,Currency,Ana,Beto,Carla\n' +
    '2026-01-02,Hotel,Hotel,300.00,USD,200.00,-100.00,-100.00\n' +
    '2026-01-03,Taxi,Taxi,30.00,USD,-10.00,20.00,-10.00\n' +
    '2026-01-04,Beto pagó a Ana,Payment,50.00,USD,-50.00,50.00,0.00\n' +
    ',Total balance, , ,USD,140.00,-30.00,-110.00\n';
  const r = C.leerSplitwise(sw);
  assert.deepEqual(r.personas, ['Ana', 'Beto', 'Carla']);
  assert.equal(r.gastos.length, 3);
  assert.equal(r.gastos[2].pago, true);
  assert.equal(C.categoriaSplitwise('Hotel'), 'alojamiento');
  const bal = {};
  for (const g of r.gastos) {
    const netos = Object.fromEntries(Object.entries(g.netos).map(([k, v]) => [k, M.aMenor(v, g.moneda)]));
    const x = C.desdeNetos(M.aMenor(g.costo, g.moneda), netos);
    assert.ok(C.esValido(Object.assign({ tasa: 1 }, x)), g.desc);
    for (const [k, v] of Object.entries(x.pagan)) bal[k] = (bal[k] || 0) + v;
    for (const [k, v] of Object.entries(x.deben)) bal[k] = (bal[k] || 0) - v;
  }
  assert.deepEqual(bal, { Ana: 14000, Beto: -3000, Carla: -11000 });
});

test('reglas: se entra solo con un enlace del viaje y como miembro', () => {
  const R = JSON.parse(require('node:fs').readFileSync('../firebase/database.rules.json', 'utf8')).rules;
  const v = R.viajes.$tid;
  assert.match(v['.read'], /acceso'\)\.child\(auth\.uid\)\.exists\(\)/);
  const acc = v.acceso.$uid['.write'];
  assert.match(acc, /newData\.child\('rol'\)\.val\(\) === 'miembro'/);
  assert.match(acc, /root\.child\('viajesTokens'\)\.child\(newData\.child\('via'\)\.val\(\)\)\.child\('tid'\)\.val\(\) === \$tid/);
  assert.match(v.personas.$pid['.write'], /newData\.child\('uid'\)\.val\(\) === auth\.uid/);
  assert.equal(v.gastos.$gid.$otro['.validate'], false);
  assert.match(v.gastos.$gid.total['.validate'], /% 1 === 0/);
  assert.match(v.actividad.$aid['.write'], /!data\.exists\(\)/);
  assert.equal(R.viajesTokens['.read'], undefined, 'nadie lista los enlaces');
  assert.match(R.misViajes.$uid['.read'], /auth\.uid === \$uid/);
  assert.match(R.viajesRecibos.$tid.$gid['.validate'], /beginsWith\('data:image\/'\)/);
});
