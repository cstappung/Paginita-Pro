/* Viajes: la boleta (src/viajes/boleta.js, puro): ítems por persona,
   descuentos, propina, lo que llega de los lectores y el guardado. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const esbuild = require('esbuild');
const carga = f => { const mod = { exports: {} }; new Function('module', 'exports', 'require', esbuild.buildSync({ entryPoints: [f], bundle: true, format: 'cjs', platform: 'node', write: false }).outputFiles[0].text)(mod, mod.exports, require); return mod.exports; };
const B = carga('src/viajes/boleta.js');
const C = carga('src/viajes/calc.js');
const M = carga('src/viajes/monedas.js');
const suma = m => Object.values(m).reduce((s, n) => s + n, 0);
const HOY = '2026-12-24';
const it = (d, m, p, q = 1) => ({ d, q, m, p });
const boleta = (items, o = {}) => Object.assign(B.nuevaBoleta('CLP', HOY), { items }, o);

test('propina del 10 % por omisión, sobre lo de cada uno', () => {
  const r = B.calcularBoleta(boleta([it('Lomo', 12000, ['a']), it('Pizza', 9000, ['a', 'b', 'c'])]));
  assert.ok(r.ok, r.error);
  assert.deepEqual(r.consumo, { a: 15000, b: 3000, c: 3000 });
  assert.deepEqual(r.propina, { a: 1500, b: 300, c: 300 });
  assert.equal(r.total, 23100);
});

test('propinas distintas: sin propina, otro porcentaje, un monto fijo', () => {
  const items = ['a', 'b', 'c', 'd'].map(p => it(p, 10000, [p]));
  const r = B.calcularBoleta(boleta(items, { prop: { t: 'pct', v: 10, por: { b: { t: 'pct', v: 0 }, c: { t: 'pct', v: 20 }, d: { t: 'monto', v: 500 } } } }));
  assert.deepEqual(r.propina, { a: 1000, c: 2000, d: 500 });
  assert.equal(r.total, 43500); assert.ok(r.ok);
  /* un monto para la mesa: el resto cubre lo que falta, según lo consumido */
  const t = B.calcularBoleta(boleta([it('x', 30000, ['a']), it('y', 10000, ['b']), it('z', 5000, ['c'])], { prop: { t: 'monto', v: 4100, por: { c: { t: 'monto', v: 100 } } } }));
  assert.deepEqual(t.propina, { a: 3000, b: 1000, c: 100 });
});

test('el 10 % de la mesa da lo mismo que imprime la boleta, sin pesos de más', () => {
  const r = B.calcularBoleta(boleta([it('x', 22767, ['a']), it('y', 15857, ['b']), it('z', 13866, ['c'])]));
  assert.equal(r.totalPropina, 5249); assert.equal(r.total, 57739); assert.ok(r.ok);
});

test('descuento y cargos según lo consumido; siempre cuadra', () => {
  let r = B.calcularBoleta(boleta([it('x', 30000, ['a']), it('y', 10000, ['b'])], { dcto: 4000, prop: { t: 'pct', v: 0, por: {} } }));
  assert.deepEqual(r.deben, { a: 27000, b: 9000 });
  for (let k = 1; k < 300; k++) {
    const items = [it('a', 997 * k, ['a', 'b', 'c']), it('b', 331 + k, ['b', 'd']), it('c', 7 * k, ['c'])];
    r = B.calcularBoleta(boleta(items, { dcto: k * 13, cargo: k * 5, prop: { t: 'pct', v: k % 23, por: { d: { t: 'monto', v: k } } } }));
    assert.ok(r.ok, `k=${k}`); assert.equal(suma(r.deben), r.total);
    assert.ok(Object.values(r.deben).every(n => Number.isInteger(n) && n > 0));
  }
});

test('ítems sin asignar: avisa y no deja guardar', () => {
  const r = B.calcularBoleta(boleta([it('x', 6000, ['a']), it('y', 4000, [])]));
  assert.equal(r.ok, false); assert.deepEqual(r.sinAsignar, [1]); assert.equal(r.falta, 4000); assert.match(r.error, /1 ítem/);
  assert.deepEqual(r.consumo, { a: 6000 });
  assert.match(B.calcularBoleta(boleta([])).error, /Agrega/);
  assert.match(B.calcularBoleta(boleta([it('x', 100, ['a'])], { dcto: 100 })).error, /descuento/);
});

test('separar un ítem de varias unidades no pierde plata', () => {
  const r = B.separarItem([it('z', 5, []), it('Cerveza', 10000, ['a'], 3)], 1);
  assert.equal(r.length, 4); assert.deepEqual(r.slice(1).map(x => x.m), [3334, 3333, 3333]); assert.ok(r.slice(1).every(x => x.q === 1));
});

test('guardar y volver a abrir da la misma cuenta, y es un gasto válido del viaje', () => {
  const b = boleta([it('Lomo "a lo pobre"', 12000, ['pA']), it('Vino', 9000, ['pA', 'pB'], 2)], { desc: 'Liguria', dcto: 1000, impreso: 20000, prop: { t: 'pct', v: 10, por: { pB: { t: 'monto', v: 700 } } } });
  const c = B.calcularBoleta(b);
  const g = { tipo: 'gasto', desc: b.desc, cat: b.cat, fecha: b.fecha, moneda: 'CLP', tasa: 1, total: c.total, pagan: { pA: c.total }, deben: c.deben, modo: 'items', entrada: B.aEntrada(b, 'pA') };
  assert.ok(C.esValido(g));
  const v = B.deGasto(g);
  assert.deepEqual(B.calcularBoleta(v), c); assert.equal(v.pagador, 'pA');
  /* fusionar a dos personas cambia el id dentro del JSON (formularios.js) */
  const f = B.deGasto({ ...g, entrada: g.entrada.split('"pB"').join('"pA"') });
  assert.deepEqual(f.items[1].p, ['pA']);
  assert.equal(B.deGasto({ entrada: '{"modo":"igual"}' }), null); assert.equal(B.deGasto({ entrada: 'x' }), null);
});

test('una boleta enorme entra en el tope de la regla', () => {
  const ps = Array.from({ length: 12 }, (_, i) => '-OabcdefghijklmnopQ' + i);
  const b = boleta(Array.from({ length: B.MAX_ITEMS }, (_, i) => it('Un nombre de plato bastante largo y "con comillas" ' + i, 12345, ps)));
  const e = B.aEntrada(b, ps[0]);
  assert.ok(e && e.length <= 8000, String(e && e.length));
  assert.equal(B.deGasto({ entrada: e, moneda: 'CLP' }).items.length, B.MAX_ITEMS);
});

test('deLectura: la propina sugerida del papel no se cuenta dos veces', () => {
  const l = { comercio: 'LIGURIA', fecha: '2026-12-20', moneda: 'CLP', items: [{ nombre: 'PISCO SOUR', cantidad: 2, unitario: 4900, total: 9800 }, { nombre: 'Lomo', cantidad: 1, unitario: 12900, total: 12900 }], subtotal: 22700, propina: 2270, total: 24970 };
  const b = B.deLectura(l, 'CLP', HOY);
  assert.equal(b.impreso, 22700); assert.equal(b.items[0].d, 'Pisco sour'); assert.equal(b.fecha, '2026-12-20');
  assert.deepEqual(b.prop, { t: 'pct', v: 10, por: {} });
  /* sin subtotal impreso */
  assert.equal(B.deLectura({ ...l, subtotal: 0 }, 'CLP', HOY).impreso, 22700);
});

test('deLectura: corrige precio por unidad, IVA ya incluido y descuentos', () => {
  let b = B.deLectura({ items: [{ nombre: 'Cerveza', cantidad: 3, unitario: 3000, total: 3000 }, { nombre: 'Papas', cantidad: 1, unitario: 5000, total: 5000 }], total: 14000 }, 'CLP', HOY);
  assert.equal(b.items[0].m, 9000); assert.equal(b.impreso, 14000);
  b = B.deLectura({ items: [{ nombre: 'Pan', cantidad: 1, total: 11900 }], cargo: 1900, total: 11900 }, 'CLP', HOY);
  assert.equal(b.cargo, 0);
  b = B.deLectura({ items: [{ nombre: 'Pan', cantidad: 1, total: 10 }], cargo: 0.88, total: 10.88, moneda: 'USD' }, 'CLP', HOY);
  assert.equal(b.moneda, 'USD'); assert.equal(b.cargo, 88); assert.equal(b.impreso, 1088);
  b = B.deLectura({ items: [{ nombre: 'Pan', total: 5000 }, { nombre: 'Promo 2x1', total: -1000 }], descuento: 1000, total: 4000 }, 'CLP', HOY);
  assert.equal(b.dcto, 1000); assert.equal(b.items.length, 1); assert.equal(b.impreso, 4000);
  /* no cuadra: se conserva lo que dice el papel para avisar */
  b = B.deLectura({ items: [{ nombre: 'Pan', total: 5000 }], total: 9000 }, 'CLP', HOY);
  assert.equal(b.impreso, 9000);
});

test('deLectura aguanta basura', () => {
  const b = B.deLectura({ items: [{ nombre: null, total: 'x' }, { total: 500 }, null].filter(Boolean), fecha: '2031-01-01', moneda: 'ZZZ', categoria: 'zzz' }, 'CLP', HOY);
  assert.equal(b.items.length, 1); assert.equal(b.items[0].d, 'Ítem'); assert.equal(b.fecha, HOY); assert.equal(b.moneda, 'CLP');
  assert.equal(B.deLectura({}, 'CLP', HOY).items.length, 0);
});

test('leerTexto: boleta de restorán chileno', () => {
  const l = B.leerTexto(`BAR LIGURIA
RUT: 77.123.456-7
AV. PROVIDENCIA 1373   FONO 222357914
MESA 12   GARZON PEDRO
FECHA 20/12/2026 21:43
2 PISCO SOUR          9.800
1 LOMO A LO POBRE   $12. 900
3 x Cerveza Kunstmann 3.500 10.500
Papas fritas ....... 5.900
SUBTOTAL            39.100
PROPINA SUGERIDA 10%  3.910
TOTAL              $43.010
EFECTIVO            50.000
VUELTO               6.990`, 'CLP');
  assert.equal(l.comercio, 'BAR LIGURIA');
  assert.deepEqual(l.items.map(x => [x.nombre, x.cantidad, x.total]), [['PISCO SOUR', 2, 9800], ['LOMO A LO POBRE', 1, 12900], ['Cerveza Kunstmann', 3, 10500], ['Papas fritas', 1, 5900]]);
  const b = B.deLectura(l, 'CLP', HOY);
  assert.equal(b.desc, 'Bar Liguria'); assert.equal(l.fecha, '2026-12-20');
  assert.equal(b.impreso, 39100); assert.equal(B.calcularBoleta({ ...b, items: b.items.map(x => ({ ...x, p: ['a'] })) }).neto, 39100);
});

test('leerTexto: supermercado, con códigos, cantidades y descuento', () => {
  const l = B.leerTexto(`SUPERMERCADO JUMBO
7801234567890 LECHE COLUN 1L      1.190
COCA COLA 2 x 1.990              3.980
7802222222222 PAN MOLDE
   2 X 1.500                     3.000
DESCUENTO SOCIO                  -500
TOTAL                            7.670`, 'CLP');
  assert.deepEqual(l.items.map(x => [x.nombre, x.cantidad, x.total]), [['LECHE COLUN 1L', 1, 1190], ['COCA COLA', 2, 3980], ['PAN MOLDE', 2, 3000]]);
  assert.equal(l.descuento, 500);
  assert.equal(B.deLectura(l, 'CLP', HOY).impreso, 7670);
});

test('leerTexto: dólares con impuesto', () => {
  const l = B.leerTexto(`JOE'S DINER
2 Burger 25.98
Coffee 3.50
Subtotal 29.48
Sales Tax 2.60
Total 32.08`, 'USD');
  assert.deepEqual(l.items.map(x => [x.nombre, x.cantidad, x.total]), [['Burger', 2, 25.98], ['Coffee', 1, 3.5]]);
  const b = B.deLectura(l, 'USD', HOY);
  assert.equal(b.cargo, 260); assert.equal(b.impreso, 3208);
});

test('resumen para WhatsApp', () => {
  const b = boleta([it('Lomo', 10000, ['a']), it('Pizza', 9000, ['a', 'b'])], { desc: 'Liguria' });
  const t = B.resumenBoleta({ b, nombre: p => ({ a: 'Ana', b: 'Beto' }[p]), fmt: M.formato, pagadores: ['a'], datosPago: () => 'Banco X 123' });
  assert.match(t, /Liguria: \$20\.900/); assert.match(t, /\*Beto: \$4\.950\*\nPizza \(1\/2\) \+ propina \$450/); assert.match(t, /Pagó Ana\.\nDatos de Ana: Banco X/);
});

test('leerTexto: «$» borroso, euros por ceros y basura del borde', () => {
  const l = B.leerTexto(`1 2 REINETA PLANCHA  6.980
E 1 HAMB ITALIANA   s5.800
MN 2 BEBIDA LATA    4.400
$ SUBTOTAL   17.18€`, 'CLP');
  assert.deepEqual(l.items.map(x => [x.nombre, x.cantidad, x.total]), [['REINETA PLANCHA', 2, 6980], ['HAMB ITALIANA', 1, 5800], ['BEBIDA LATA', 2, 4400]]);
  assert.equal(l.subtotal, 17180); assert.ok(B.cuadraLectura(l, 'CLP'));
});

const lectura = (precios, x) => ({ comercio: 'Bar', fecha: '', descuento: 0, cargo: 0, subtotal: 0, total: 0, propina: 0, ...x, items: precios.map(([nombre, total]) => ({ nombre, cantidad: 1, total })) });

test('combinaLecturas: junta lo bien leído de cada pasada', () => {
  const a = lectura([['LOMO A LO POBRE', 12900], ['PAPAS FRITAS', 5290], ['PISCO SOUR', 9800]], { subtotal: 28600, propina: 2860, total: 31460 });
  const b = lectura([['LOMO A LO P0BRE', 12500], ['PAPAS FRITAS', 5900]], { subtotal: 28600, propina: 2860, total: 31460 });
  assert.ok(!B.cuadraLectura(a, 'CLP') && !B.cuadraLectura(b, 'CLP'));
  const r = B.combinaLecturas([a, b], 'CLP');
  assert.ok(r.cuadra); assert.deepEqual(r.lectura.items.map(x => x.total), [12900, 5900, 9800]);
});

test('combinaLecturas: en pesos, el último 0 leído como 8 o 9', () => {
  const x = { subtotal: 11880, propina: 1188, total: 13068 };
  const r = B.combinaLecturas([lectura([['REINETA', 6988], ['LATA', 4909]], x), lectura([['REINETA', 6980], ['LATA', 4908]], x)], 'CLP');
  assert.ok(r.cuadra); assert.deepEqual(r.lectura.items.map(i => i.total), [6980, 4900]);
});

test('combinaLecturas: si nada suma, no inventa y marca lo dudoso', () => {
  const r = B.combinaLecturas([lectura([['LOMO', 12900], ['PAPAS', 5290]], { total: 99000 }), lectura([['LOMO', 12900], ['PAPAS', 5900]], { total: 98000 })], 'CLP');
  assert.equal(r.cuadra, false); assert.deepEqual(r.lectura.items.map(i => !!i.duda), [false, true]);
  const d = B.deLectura(r.lectura, 'CLP', HOY);
  assert.deepEqual(d.items.map(i => !!i.duda), [false, true]);
  assert.ok(!JSON.stringify(B.aEntrada({ ...d, items: d.items.map(i => ({ ...i, p: ['a'] })) }, 'a')).includes('duda'));
  assert.equal(B.combinaLecturas([lectura([], {}), lectura([], {})], 'CLP').lectura.items.length, 0);
});
