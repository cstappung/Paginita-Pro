'use strict';
/* Mundos Partidos: el motor da siempre la misma pelea, toda pelea termina,
   cada botón hace lo suyo y los tres niveles de la máquina se notan. */
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const M = require('../../juegos/duelo/motor.js'), { B } = M;
const C = ['crupier', 'payaso'];
function pelea(quien, a, b, semilla) { const e = M.nueva({ quien, semilla }), ra = M.robot(a, semilla * 5 + 1), rb = M.robot(b, semilla * 9 + 2), ev = {}; let n = 0; while (e.fase !== 'fin' && n++ < 36000) { M.paso(e, M.piensa(e, 0, ra), M.piensa(e, 1, rb)); for (const v of e.ev) ev[v.k] = (ev[v.k] || 0) + 1; for (const f of e.f) { assert.ok(Number.isFinite(f.x + f.y + f.vx + f.vy + f.vida + f.ki), 'número roto en ' + f.e); assert.ok(Math.abs(f.x) <= M.ANCHO + .01 && f.y >= -.01 && f.y <= M.TECHO + 4, 'fuera del escenario: ' + f.e); assert.ok(f.ki >= 0 && f.ki <= M.KI && f.vida <= M.VIDA); } } return { e, ev, n }; }
/* Una pelea ya empezada, con los dos quietos a `d` de distancia. */
function lista(d = 2, o = {}) { const e = M.nueva({ quien: o.quien || C, semilla: 3, entrada: 2, entreno: o.entreno }); while (e.fase !== 'pelea') M.paso(e, 0, 0); e.f[0].x = -d / 2; e.f[1].x = d / 2; return e; }
const corre = (e, n, a = 0, b = 0) => { const ev = []; for (let i = 0; i < n; i++) { M.paso(e, typeof a === 'function' ? a(i) : a, typeof b === 'function' ? b(i) : b); ev.push(...e.ev.map(x => ({ ...x }))); } return ev; };

test('la misma semilla y los mismos botones dan la misma pelea', () => { const a = pelea(C, 1, 1, 21), b = pelea(C, 1, 1, 21); assert.equal(a.n, b.n); assert.deepEqual(JSON.parse(JSON.stringify(a.e)), JSON.parse(JSON.stringify(b.e))); });

test('toda pelea termina, con rondas de duración razonable', () => {
  let pasos = 0, rondas = 0; const visto = new Set(); for (let s = 1; s <= 24; s++) { const r = pelea(s % 2 ? C : [...C].reverse(), s % 3, (s >> 1) % 3, s * 31); assert.equal(r.e.fase, 'fin', 'semilla ' + s); assert.equal(r.e.gan[r.e.ganador], M.GANA); pasos += r.n; rondas += r.e.ronda; for (const k in r.ev) visto.add(k); }
  const seg = pasos / 60 / rondas; assert.ok(seg > 20 && seg < 80, 'segundos por ronda: ' + seg.toFixed(0)); for (const k of ['golpe', 'bloqueo', 'embiste', 'tiro', 'rayo', 'castillo', 'globo', 'giro', 'tele', 'rafaga', 'despierta', 'cine', 'cinegolpe', 'pared', 'suelo', 'ko', 'ronda']) assert.ok(visto.has(k), 'nunca pasó: ' + k);
});

test('los niveles de la máquina se notan y los dos luchadores están parejos', () => {
  let alto = 0, cru = 0; for (let s = 1; s <= 16; s++) { const q = s % 2 ? C : [...C].reverse(); if (pelea(q, 2, 0, s * 13).e.ganador === 0) alto++; const r = pelea(q, 1, 1, s * 17).e; if (r.f[r.ganador].id === 'crupier') cru++; } assert.ok(alto >= 14, 'el nivel alto ganó ' + alto + ' de 16'); assert.ok(cru >= 3 && cru <= 13, 'el Crupier ganó ' + cru + ' de 16');
});

test('cuatro golpes seguidos: el cuarto lo lanza por el aire', () => { for (const id of C) { const e = lista(1.3, { quien: [id, C.find(x => x !== id)] }), ev = corre(e, 110, i => i % 6 < 2 ? B.GOLPE : 0); assert.ok(ev.filter(v => v.k === 'golpe').length >= 4, id); assert.ok(e.f[1].vida < M.VIDA - 100 && ev.some(v => v.k === 'golpe' && v.tipo === 'lanza'), id + ' no lo lanzó'); } });

test('ningún botón repetido deja al rival encerrado para siempre', () => { for (const id of C) for (const b of [B.DASH, B.GOLPE, B.FUERTE, B.KI, B.DASH | B.GOLPE, B.GOLPE | B.FUERTE | B.DASH]) for (const cada of [2, 4, 7]) { const e = lista(2, { quien: [id, C.find(x => x !== id)], entreno: true }); let max = 0; for (let i = 0; i < 1500; i++) { M.paso(e, i % cada ? 0 : b, 0); e.f[0].ki = Math.min(e.f[0].ki, 90); max = Math.max(max, e.f[0].combo); } assert.ok(max <= 24, id + ': ' + max + ' golpes seguidos repitiendo ' + b + ' cada ' + cada); } });

test('cubrirse tapa el daño y la guardia se rompe', () => { const e = lista(1.3), ev = corre(e, 420, i => i % 50 < 2 ? B.FUERTE : e.f[1].x - e.f[0].x > 1.5 ? B.DER : 0, B.GUARDIA); assert.ok(ev.some(v => v.k === 'bloqueo')); assert.ok(ev.some(v => v.k === 'roto'), 'la guardia aguanta todo'); });

test('la energía: un toque dispara, mantener carga, y los poderes la gastan', () => {
  let e = lista(8); e.f[0].ki = 50; let ev = corre(e, 4, i => i < 2 ? B.KI : 0); ev = ev.concat(corre(e, 20)); assert.ok(ev.some(v => v.k === 'tiro')); const k = e.f[0].ki; corre(e, 90, B.KI); assert.ok(e.f[0].ki > k + 40, 'cargar no suma'); corre(e, 30);
  for (const [b, n] of [[B.PODER, 'rayo'], [B.PODER | B.ABA, 'abajo'], [B.PODER | B.ARR, 'arriba']]) { e = lista(8); e.f[0].ki = 100; ev = corre(e, 3, i => i < 2 ? b : 0); assert.ok(ev.some(v => v.k === 'poder' && v.n === n), n); assert.ok(e.f[0].ki < 5, n + ' no gastó'); } e = lista(8); e.f[0].ki = 60; ev = corre(e, 3, B.PODER); assert.ok(!ev.some(v => v.k === 'poder'), 'un poder sin energía');
});

test('dos rayos a la vez chocan y gana quien más golpea', () => { for (const gana of [0, 1]) { const e = lista(7); e.f.forEach(f => { f.ki = 100; }); corre(e, 2, B.PODER, B.PODER); const ev = []; for (let i = 0; i < 400 && !ev.some(v => v.k === 'finduelo'); i++) { const m = i % 6 < 3 ? B.GOLPE : 0; ev.push(...corre(e, 1, gana ? 0 : m, gana ? m : 0)); } assert.ok(ev.some(v => v.k === 'duelo'), 'no chocaron'); corre(e, 60); assert.ok(e.f[1 - gana].vida < M.VIDA && e.f[gana].vida === M.VIDA, 'ganó quien no golpeaba'); } });

test('el poder final pide las tres barras y el despertar, media vida y una vez', () => {
  let e = lista(1.6); e.f[0].ki = 299; assert.ok(!corre(e, 3, B.DEFIN).some(v => v.k === 'poder')); e = lista(1.6); e.f[0].ki = 300; const ev = corre(e, 120, i => i < 2 ? B.DEFIN : 0); assert.ok(ev.some(v => v.k === 'cine'), 'no conectó a quemarropa'); corre(e, M.CINE); assert.ok(e.f[1].vida < M.VIDA * .75 && !e.cine);
  e = lista(6); assert.ok(!corre(e, 4, B.DESP).some(v => v.k === 'poder'), 'despertó con toda la vida'); e.f[0].vida = 400; corre(e, 4); assert.ok(corre(e, 120, i => i < 2 ? B.DESP : 0).some(v => v.k === 'despierta')); assert.ok(e.f[0].desp); corre(e, 30); e.f[0].vida = 300; assert.ok(!corre(e, 90, i => i < 2 ? B.DESP : 0).some(v => v.k === 'despierta'), 'despertó dos veces');
});

test('en la práctica nadie pierde', () => { const e = lista(1.3, { entreno: true }), r = M.robot(2, 4); for (let i = 0; i < 6000; i++) M.paso(e, M.piensa(e, 0, r), 0); assert.equal(e.fase, 'pelea'); });

test('la página: volumen, mando y teclas de los dos jugadores sin choques', () => {
  const h = fs.readFileSync(path.join(__dirname, '../../juegos/duelo/index.html'), 'utf8'), f = n => fs.readFileSync(path.join(__dirname, '../src/duelo/' + n), 'utf8'); for (const s of ['tactil.js', 'i18n.js', 'audio/mando.js', 'audio/volumen.js', '@controles:', 'gira.js']) assert.ok(h.includes(s), 'falta ' + s); assert.ok(h.indexOf('volumen.js') < h.indexOf('duelo.js')); assert.ok((f('interfaz.js').match(/data-volumen/g) || []).length >= 2, 'el volumen va en la pelea y en Opciones');
  const src = f('control.js').replace(/^import.*$/m, '').replace(/^export /gm, '').replace('const { B } = MOT;', ''); const { TECLAS } = new Function('B', src + ';return {TECLAS}')(B); const [a, b] = TECLAS.dos; for (const k in a) assert.ok(!(k in b), k + ' la usan los dos'); const suma = m => Object.values(m).reduce((x, y) => x | y, 0); assert.equal(suma(a), 4095 & suma(a) | suma(b)); for (const m of [TECLAS.uno[0], a, b]) for (const n of ['IZQ', 'DER', 'ARR', 'ABA', 'GOLPE', 'FUERTE', 'KI', 'PODER', 'DASH', 'GUARDIA', 'DEFIN', 'DESP']) assert.ok(suma(m) & B[n], 'sin tecla: ' + n);
});
