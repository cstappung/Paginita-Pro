// Prueba de lo que cada reino comparte para verse como lo ve su dueño (pk-101: Árbol del Reino, caminos, árboles, obras y
// guarnición), sin red: carga server/sim.js en el mismo proceso con datos temporales. Uso: node tools/vecinos-test.js
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
process.env.PK_DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'pk-vec-'));
process.env.PK_TICK_PEREZOSO = '1';
const sim = require('../server/sim.js');
const vm = require('vm'), ctx = vm.createContext({ window: {}, console });
for (const f of ['js/util.js', 'js/data.js', 'js/pase.js', 'js/world.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx);
const PK = ctx.window.PK, D = PK.D, W = PK.World;
D.setupRealms(-1, null);
W.generate(D.SEED);
let fallas = 0;
const ok = (c, que, det) => { console.log((c ? '  ok    ' : '  FALLA ') + que + (det !== undefined ? '  → ' + det : '')); if (!c) fallas++; };

const snapDe = extra => Object.assign({ era: 4, pop: 30, defense: 100, res: { food: 100, wood: 100, stone: 100, gold: 100 } }, extra);
const ja = sim.join({ proto: D.PROTO, name: 'Dueña' }), a = sim.byToken(ja.player.token);
const jb = sim.join({ proto: D.PROTO, name: 'Vecina' }), b = sim.byToken(jb.player.token);
ok(a.world === b.world, 'los dos jugadores están en el mismo mundo');
// casillas de la parcela de A (el reparto inicial del mapa) y una de afuera
const propias = [], ajena = [];
for (let k = 0; k < D.MAP * D.MAP && (propias.length < 3 || !ajena.length); k++) {
  const t = W.terrStart[W.parcel(k % D.MAP, Math.floor(k / D.MAP))];
  if (t === a.slot + 1) propias.push(k); else if (t === b.slot + 1) ajena.push(k);
}
const xy = k => [k % D.MAP, Math.floor(k / D.MAP)], [px, py] = xy(propias[0]), [ax, ay] = xy(ajena[0]);
const trop = Object.keys(D.PASE_TEMAS).map(t => t + ':tropa').find(id => { const x = D.aspecto(id); return x && x.o && x.o.t; }), tipo = D.aspecto(trop).o.t;
const arbol = { x: px, y: py, l: 1, d: 999, s: 7, n: '<b>Roble</b>', h: 'cerezo', u: 'oro', e: ['banca', '¡no!'], a: [['farol', 'rojo'], 0, ['<x>', 'rojo']] };
const vi = { v: 'v1', ar: arbol, ob: [[px, py, 9], ['x', 1, 1]], tl: [9, -1, 2], tr: { [tipo]: trop, constructor: trop }, gu: [[tipo, 99], ['constructor', 1], ['nada', 1]] };
sim.sync(a, { snap: snapDe({ vi, cm: { v: 'c1', s: '5.1.1' }, nd: { v: 'n1', g: 'a.b', d: '1<2', a: [['tree', px, py, 'oak', 1, 0, 1], ['tree', ax, ay, 'oak', 1, 0, 1], ['constructor', px, py]] } }) });
const de = (r, o) => r.players.find(q => q.id === o.id);
let va = de(sim.sync(b, { snap: snapDe({}) }), a);
ok(va.vi && va.vi.ar && va.vi.ar.d === 60 && !/[<>]/.test(va.vi.ar.n), 'el árbol llega, con su tamaño recortado y el nombre limpio', JSON.stringify(va.vi.ar));
ok(va.vi.ar.e.join() === 'banca' && va.vi.ar.a.length === 3 && va.vi.ar.a[2] === 0, 'los adornos raros no pasan');
ok(va.vi.ob.length === 1 && va.vi.ob[0][2] === 3 && va.vi.tl.join() === '5,0,2', 'obras y equipo, en su rango');
ok(va.vi.tr[tipo] === trop && Object.keys(va.vi.tr).length === 1 && va.vi.gu.length === 1 && va.vi.gu[0][1] === D.RANKS.length - 1, 'tropas: solo las que existen');
ok(va.cm === '5.1.1' && va.nd.g === 'a.b' && va.nd.d === '', 'caminos y árboles pasan; un texto raro no');
ok(va.nd.a.length === 1 && va.nd.a[0][1] === px, 'lo plantado, solo dentro de su tierra', JSON.stringify(va.nd.a));
ok(va.hace === undefined, 'conectado: no hace falta saber hace cuánto');
const vv = { [a.id]: va.viv, [a.id + ':c']: va.cmv, [a.id + ':n']: va.ndv };
va = de(sim.sync(b, { snap: snapDe({}), vv }), a);
ok(va.vi === undefined && va.cm === undefined && va.nd === undefined, 'si ya los tiene, no vuelven a viajar');
sim.sync(a, { snap: snapDe({ cm: { v: 'c2', s: '5' } }) });
va = de(sim.sync(b, { snap: snapDe({}), vv }), a);
ok(va.cm === '5' && va.vi === undefined && va.nd === undefined, 'si cambian los caminos, viajan solo los caminos');
sim.sync(a, { snap: snapDe({ vi: { v: 'v2', ar: Object.assign({}, arbol, { x: ax, y: ay }) } }) });
va = de(sim.sync(b, { snap: snapDe({}), vv }), a);
ok(va.vi && !va.vi.ar, 'un árbol en tierra ajena no pasa');
a.snapAt = a.lastSeen = Date.now() - 600000;
va = de(sim.sync(b, { snap: snapDe({}), vv }), a);
ok(!va.online && va.hace >= 599 && va.hace < 700, 'desconectado: dice hace cuánto fue la última foto', va.hace);
const v = sim.visita(b, { id: a.id });
ok(v.nd && v.cm === '5' && v.vi && v.parc.length > 0 && v.parc.includes(W.parcel(px, py)), 'la visita trae todo lo que hace falta para dibujarla igual');
ok(sim.visita(a, { id: b.id }).nd === undefined, 'de quien todavía no lo manda, la visita sigue funcionando');
sim.deleteSave(a);
ok(!a.vi && !a.cm && !a.nd, 'al borrar la partida se borra también esto');
console.log(fallas ? fallas + ' FALLAS' : 'todo bien');
process.exit(fallas ? 1 : 0);
