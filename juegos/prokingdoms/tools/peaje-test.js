// Prueba del peaje de la Calzada Real (pk-98), sin red: carga server/sim.js en el mismo proceso con una carpeta de datos
// temporal y adelanta el reloj a mano. Uso: node tools/peaje-test.js (la corre también tests/prokingdoms.test.cjs)
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
process.env.PK_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'pk-pej-'));
process.env.PK_TICK_PEREZOSO = '1';
const sim = require('../server/sim.js');
const vm = require('vm'), ctx = vm.createContext({ window: {}, console });
for (const f of ['js/util.js', 'js/data.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx);
const D = ctx.window.PK.D;
let fallas = 0;
const ok = (c, que, det) => { console.log((c ? '  ok    ' : '  FALLA ') + que + (det !== undefined ? '  → ' + det : '')); if (!c) fallas++; };
const real = Date.now;
let corre = 0;
Date.now = () => real() + corre;
const err = fn => { try { fn(); return null; } catch (e) { return e.message; } };

const entra = (name, era) => {
  const p = sim.byToken(sim.join({ proto: D.PROTO, name }).player.token);
  p.snap = { era, pop: 30, defense: 100, truce: false, army: 0, score: 0, res: { food: 5000, wood: 5000, stone: 5000, gold: 50000 } };
  p.vera = era;
  return p;
};
const a = entra('Dueño', 4), b = entra('Viajera', 4), ESC = 1000 * Math.pow(1.6, 3);
const lote = (n, casillas) => sim.sync(b, { peaje: { n, t: { [a.slot]: casillas } } }).peaje;

ok(lote(1, 100).oro === 0, 'sin tarifa no se cobra');
ok(/tarifa/.test(err(() => sim.autopista(a, { peaje: 9 })) || ''), 'una tarifa que no existe se rechaza');
const v0 = sim.sync(b, {}).autopistas.v, r = sim.autopista(a, { peaje: 2 });
ok(r.autopistas.p[a.slot] === 2 && r.autopistas.v > v0, 'poner la tarifa sube la versión: los demás se enteran');
ok(sim.sync(b, { apv: v0 }).autopistas.p[a.slot] === 2, 'el sync trae la tarifa');

const antes = b.snap.res.gold, r1 = lote(2, 100), justo = Math.floor(D.peajeOro(2, 100, 4));
ok(r1.oro === justo && b.snap.res.gold === antes - justo, 'cobra la tarifa por casilla', r1.oro);
ok(lote(2, 100).oro === justo && b.snap.res.gold === antes - justo, 'el mismo lote repetido no se cobra dos veces');
ok(sim.sync(b, { peaje: { n: 3, t: { [b.slot]: 500, 99: 500, x: 5 } } }).peaje.oro === 0, 'ni a uno mismo ni a reinos que no existen');
ok(sim.sync(b, { peaje: { n: 4, t: { [a.slot]: -50 } } }).peaje.oro === 0, 'casillas negativas no dan nada');
ok(sim.sync(b, { peaje: 'x' }).peaje === undefined, 'basura en el lote no rompe el sync');

// fracciones: tarifa baja de a una casilla
sim.autopista(a, { peaje: 1 });
let suma = 0;
for (let i = 0; i < 100; i++) suma += lote(100 + i, 1).oro;
ok(Math.abs(suma - D.peajeOro(1, 100, 4)) <= 1.5, 'lotes chicos suman lo mismo que uno grande', suma);

// llega junto, con su crédito para la antitrampa
ok(!a.inbox.some(i => i.type === 'peaje'), 'no llega un aviso por cada carromato');
corre += D.PEAJE.junta * 1000 + 1000;
sim.sync(a, {});
const it = a.inbox.find(i => i.type === 'peaje');
ok(it && it.res.gold === justo + suma && /Viajera/.test(it.text) && a.cred.gold >= it.res.gold, 'lo cobrado llega junto al buzón', it && it.text);

// topes: ni quien paga ni quien cobra pasan de D.PEAJE.dia por día, y nadie paga lo que no tiene
sim.autopista(a, { peaje: 3 });
b.snap.res.gold = 1e6;
for (let i = 0; i < 60; i++) lote(1000 + i, 1e9);
ok(b.day.pjPaga <= D.PEAJE.dia * ESC && b.day.pjPaga > D.PEAJE.dia * ESC * 0.95, 'tope diario de quien paga', b.day.pjPaga);
const c = entra('Otra', 4); // el dueño ya cobró su tope
ok(sim.sync(c, { peaje: { n: 1, t: { [a.slot]: 2000 } } }).peaje.oro <= 1, 'tope diario de quien cobra');
corre += 24 * 3600e3;
b.snap.res.gold = 3;
ok(lote(5000, 2000).oro <= 3 && b.snap.res.gold >= 0, 'nunca más oro del que tiene');
sim.autopista(a, { peaje: 0 });
ok(lote(5001, 100).oro === 0, 'gratis otra vez');
ok(sim.sync(b, { mundo: 'mar', peaje: { n: 5002, t: { [a.slot]: 100 } } }).peaje === undefined, 'en el archipiélago no hay peaje');

console.log(fallas ? '\n' + fallas + ' FALLAS' : '\nTodo en orden.');
process.exit(fallas ? 1 : 0);
