/* PRO TENIS: el motor (reglas, determinismo), el rollback del modo online, los gestos del celular y el reductor de la sala. */
const test = require("node:test"), assert = require("node:assert/strict"), path = require("path");
const M = require("../../juegos/club/tenis/motor.js");
const { build } = require("esbuild");
const carga = async f => { const r = await build({ entryPoints: [path.join(__dirname, "../src/", f)], bundle: true, write: false, format: "cjs", platform: "node", logLevel: "error" }); const m = { exports: {} }; new Function("module", "exports", "require", r.outputFiles[0].text)(m, m.exports, require); return m.exports; };
const corre = (op, gs = () => [], tope = 60 * 60 * 20) => { const e = M.crea(op), ev = []; while (e.fase !== "fin" && e.t < tope) { M.paso(e, gs(e)); for (const x of e.ev) ev.push({ ...x, en: e.t }); } return { e, ev }; };
/* una persona de mentira: le pega cerca del momento justo, con un error parejo */
const persona = (j, err, s = 1) => { let a = s; const az = () => { a = Math.imul(a ^ a >>> 15, 2246822519) + 3266489917 | 0; return (a >>> 0) / 4294967296 - .5; }; let plan = null; return e => {
  if (e.fase === "saque" && e.sacador === j && e.t - e.tf === 40) { plan = null; return [{ t: e.t, j, v: .5, e: 0, l: 0, a: 0 }]; }
  if (e.fase === "lanzada" && e.sacador === j) { const t = e.tf + Math.round((M.CIMA - M.ADEL) * 60); if (!plan || plan.k !== "s" + e.tf) plan = { k: "s" + e.tf, t: t + Math.round(az() * err * 60) }; return e.t === plan.t ? [{ t: e.t, j, v: .7, e: 0, l: az(), a: 0 }] : []; }
  const c = e.j[e.atiende[j]].cita; if (e.fase === "juego" && c && e.ult !== j) { const k = "g" + c.t; if (!plan || plan.k !== k) plan = { k, t: c.t + Math.round((az() * err - M.ADEL) * 60) }; if (e.t === plan.t) return [{ t: e.t, j, v: .6, e: az() * .6, l: 0, a: 0 }]; } return []; }; };

test("dos corridas iguales dan exactamente lo mismo", () => { for (const piso of ["dura", "arcilla", "pasto"]) { const a = corre({ semilla: 9, piso, ia: [.5, .6], juegos: 1 }), b = corre({ semilla: 9, piso, ia: [.5, .6], juegos: 1 }); assert.deepEqual(a.e, b.e); assert.ok(a.e.gano !== null, "termina en " + piso); } });
test("copiar a mitad y seguir no cambia el resultado", () => { const a = M.crea({ semilla: 3, ia: [.4, .4] }); for (let i = 0; i < 1500; i++) M.paso(a); const b = M.copia(a); for (let i = 0; i < 3000; i++) { M.paso(a); M.paso(b); } assert.deepEqual({ ...a, ev: 0 }, { ...b, ev: 0 }); });
test("el registro de golpes rehace el partido completo", () => { const g = [], h = persona(0, .1), op = { semilla: 77, ia: [null, .05], juegos: 1 }; const { e } = corre(op, x => { const q = h(x); g.push(...q); return q; }); const r = M.rejuega(op, g); assert.equal(e.fase, "fin"); assert.equal(r.gano, e.gano); assert.equal(r.t, e.t); assert.deepEqual(r.est, e.est); });
test("quien le pega a tiempo le gana al primer rival, y quien no juega pierde", () => { let g = 0; for (let s = 1; s < 7; s++) { const r = M.rival(0); if (corre({ semilla: s, piso: r.piso, ia: [null, r.ia], juegos: 1 }, persona(0, .16, s)).e.gano === 0) g++; } assert.ok(g >= 5, "ganó " + g + " de 6"); assert.equal(corre({ semilla: 2, ia: [null, .3], juegos: 1 }).e.gano, 1); });
test("nadie puede congelar el partido", () => { const { e } = corre({ semilla: 2, ia: [null, null], juegos: 1 }, () => [], 60 * 60 * 12); assert.equal(e.fase, "fin"); });
test("el marcador: 15, 30, 40, iguales, ventaja y muerte súbita", () => { const e = M.crea({ semilla: 1 }); const p = (a, b) => { e.pts = [a, b]; return M.marcador(e).join("-"); }; assert.equal(p(0, 1), "0-15"); assert.equal(p(2, 3), "30-40"); assert.equal(p(3, 3), "40-40"); assert.equal(p(5, 4), "V-40"); assert.equal(p(6, 6), "40-40"); e.tb = true; assert.equal(p(5, 3), "5-3"); });
test("el saque va cruzado: un cuadro equivocado es falta", () => { const { ev } = corre({ semilla: 11, ia: [.9, .9], juegos: 2 }); const s = ev.filter(x => x.t === "golpe" && x.tipo === "saque"); assert.ok(s.length > 6); assert.ok(s.every(x => x.kmh > 60 && x.kmh < 235)); });
test("peloteo: tres vidas", () => { const { e, ev } = corre({ semilla: 5, ia: [null, 1], modo: "peloteo" }, persona(0, .2)); assert.equal(e.fase, "fin"); assert.equal(e.vidas, 0); assert.ok(e.total > 3); assert.equal(ev.filter(x => x.t === "punto" && x.j === 1).length, 3); });

test("rollback: con retraso y mensajes perdidos los dos llegan a lo mismo", async () => {
  const { creaRollback } = await carga("tenis/rollback.js"); for (const [lat, pierde] of [[3, 0], [7, .15], [14, .35]]) {
    const op = { semilla: 21 + lat, ia: [null, null], juegos: 1 }, R = [creaRollback(M, op, 0), creaRollback(M, op, 1)], P = [persona(0, .2, 5), persona(1, .2, 8)], red = [[], []]; let a = 7; const az = () => { a = Math.imul(a ^ a >>> 13, 1540483477) + 12345 | 0; return (a >>> 0) / 4294967296; }; let vueltas = 0, n = 0;
    for (; n < 60 * 60 * 15 && !(R[0].seguro.fase === "fin" && R[1].seguro.fase === "fin"); n++) { for (const i of [0, 1]) { while (red[i].length && red[i][0].en <= n) { const q = R[i].recibe(red[i].shift().p); if (q) vueltas++; } if (!R[i].frenado) { const e = R[i].estado, g = P[i](e); R[i].tic(g); } if (n % 3 === i && az() >= pierde) red[1 - i].push({ en: n + lat + (az() * 3 | 0), p: JSON.parse(JSON.stringify(R[i].paquete())) }); red[1 - i].sort((x, y) => x.en - y.en); } }
    assert.equal(R[0].seguro.fase, "fin", "termina con retraso " + lat); assert.equal(R[0].seguro.gano, R[1].seguro.gano); assert.deepEqual(R[0].seguro.jue, R[1].seguro.jue); assert.ok(vueltas > 5); assert.ok(!R[0].distinto && !R[1].distinto);
  } });
test("rollback: quien recarga copia el partido y sigue igual", async () => { const { creaRollback } = await carga("tenis/rollback.js"); const op = { semilla: 4, ia: [null, null] }, A = creaRollback(M, op, 0); let B = creaRollback(M, op, 1); const P = [persona(0, .15), persona(1, .15, 3)]; const pasa = n => { for (let i = 0; i < n; i++) { A.tic(P[0](A.estado)); B.tic(P[1](B.estado)); B.recibe(A.paquete()); A.recibe(B.paquete()); } }; pasa(900); const f = JSON.parse(JSON.stringify(A.foto())); B = creaRollback(M, op, 1); assert.ok(B.copiaDe(f, A.estado.t)); pasa(900); assert.ok(!B.distinto); assert.deepEqual(A.seguro.pts, B.seguro.pts); assert.equal(A.estado.t, B.estado.t); });

test("gestos: un golpe da un solo aviso, con su fuerza; mover despacio no", async () => {
  const { creaGesto } = await carga("tenis/gesto.js"); const prueba = (pico, dur, ac = 30, arriba = 0) => { const s = [], g = creaGesto(x => s.push(x)); for (let t = 0; t < 1500; t += 16) { const k = Math.max(0, 1 - Math.abs(t - 600) / dur), w = pico * k, a = [ac * k, arriba * k, 0]; g.lee({ t, a, g: [a[0], 9.8 + a[1], a[2]], r: [0, w, 0] }); } return s; };
  const suave = prueba(420, 160, 14), fuerte = prueba(1000, 160, 45); assert.equal(suave.length, 1); assert.equal(fuerte.length, 1); assert.ok(fuerte[0].v > suave[0].v + .3); assert.ok(fuerte[0].a >= 1 && fuerte[0].a <= 6); assert.equal(prueba(150, 300, 3).length, 0); assert.ok(prueba(700, 160, 20, 40)[0].e > .3, "hacia arriba es liftado"); assert.ok(prueba(700, 160, 20, -40)[0].e < -.3, "hacia abajo es cortado"); });

test("la sala: solo quien pierde anota el juego, en orden", async () => {
  const m = await carga("juegos/motor.js"); const p = js => ({ juego: "tenis", estado: "jugando", anfitrion: "a", juegos: 2, piso: "arcilla", semilla: 1, jugadores: { a: { nombre: "A", orden: 0 }, b: { nombre: "B", orden: 1 } }, jugadas: Object.fromEntries(js.map((x, i) => [String(i).padStart(4, "0"), x])) });
  const L = [{ t: "listo", uid: "a" }, { t: "listo", uid: "b" }, { t: "go", uid: "a", at: 1000 }]; assert.equal(m.reducir(p(L.slice(0, 1).concat({ t: "go", uid: "a", at: 9 }))).go, 0); let e = m.reducir(p(L)); assert.equal(e.go, 1000); assert.equal(e.piso, "arcilla"); assert.equal(e.fase, "jugando");
  e = m.reducir(p([...L, { t: "juego", uid: "b", n: 1 }, { t: "juego", uid: "b", n: 1 }])); assert.deepEqual(e.jue, [1, 0]); e = m.reducir(p([...L, { t: "juego", uid: "b", n: 1 }, { t: "juego", uid: "a", n: 2 }, { t: "juego", uid: "a", n: 3 }])); assert.equal(e.ganador, "b"); assert.equal(e.fase, "fin"); assert.equal(m.reducir(p([...L, { t: "abandona", uid: "a" }])).ganador, "b"); });

test("dobles: cuatro cuerpos, un control por equipo, y los partidos terminan", () => {
  let largos = 0; for (let s = 1; s <= 6; s++) { const { e, ev } = corre({ semilla: s, ia: [.4, .45], juegos: 2, dobles: true }); assert.equal(e.j.length, 4); assert.equal(e.fase, "fin", "semilla " + s); const g = ev.filter(x => x.t === "golpe"); assert.ok(g.every(x => (x.k & 1) === x.j)); if (new Set(g.map(x => x.k)).size === 4) largos++; }
  assert.ok(largos >= 5, "los cuatro le pegan"); });
test("dobles: una persona sola mueve a los dos de su equipo y el registro lo rehace", () => {
  const g = [], h = persona(0, .14, 3), op = { semilla: 8, ia: [null, .04], juegos: 1, dobles: true }; const { e, ev } = corre(op, x => { const q = h(x); g.push(...q); return q; });
  assert.equal(e.fase, "fin"); assert.equal(new Set(ev.filter(x => x.t === "golpe" && x.j === 0).map(x => x.k)).size, 2); const r = M.rejuega(op, g); assert.deepEqual([r.gano, r.t], [e.gano, e.t]); });

test('Escalera Pro: el nivel sube al ganar, baja al perder y el rival lo sigue', () => {
  // escalera.js es un módulo ES: esbuild lo pasa a CommonJS para poder cargarlo aquí
  const codigo = require('esbuild').buildSync({ entryPoints: [require('node:path').join(__dirname, '../src/tenis/escalera.js')], bundle: true, format: 'cjs', write: false }).outputFiles[0].text;
  const m = { exports: {} }; new Function('module', 'exports', codigo)(m, m.exports);
  const E = m.exports, M = require('../../juegos/club/tenis/motor.js');
  assert.ok(E.sube(500, true, 4) > 500); assert.ok(E.sube(500, false, -4) < 500);
  assert.ok(E.sube(500, true, 12) > E.sube(500, true, 1), 'una paliza sube más');
  assert.equal(E.sube(0, false, -20), 0); assert.equal(E.sube(E.TOPE, true, 20), E.TOPE);
  assert.ok(E.rivalDe(1200, M.COPA).ia > E.rivalDe(100, M.COPA).ia);
  assert.equal(E.rivalDe(0, M.COPA).nombre, M.COPA[0][0]);
  let n = 0, partidos = 0; while (n < E.PRO) { n = E.sube(n, true, 6); partidos++; }
  assert.ok(partidos >= 8 && partidos <= 20, 'ganando siempre, ' + partidos + ' partidos hasta Pro');
});

test("celular: avisa al empezar el movimiento, antes del golpe, y el golpe sale dentro de 45 ms más una lectura", async () => {
  const { creaGesto } = await carga("tenis/gesto.js"); let ini = null, fin = null, ahora = 0; const g = creaGesto(() => { fin ??= ahora; }, { alInicio: () => { ini ??= ahora; } });
  for (ahora = 0; ahora < 900; ahora += 16) { const k = Math.max(0, Math.min(1, (ahora - 300) / 200)), a = [30 * k, 0, 0]; g.lee({ t: ahora, a, g: [a[0], 9.8, 0], r: [0, 900 * k, 0] }); }   // un giro que sigue subiendo
  assert.ok(ini !== null && fin !== null); assert.ok(fin > ini); assert.ok(fin - ini <= 64, String(fin - ini));
});
test("enlace: el golpe viaja por los dos canales y el computador lo cuenta una sola vez; el ping vuelve como eco", async () => {
  const { ladoPC, ladoCelular } = await carga("tenis/enlace.js");
  const canal = () => ({ readyState: "open", bufferedAmount: 0, send(t) { this.otro?.onmessage?.({ data: t }); } }); const pcs = [];
  class RTC { constructor() { this.ch = []; this.iceGatheringState = "complete"; this.signalingState = "have-local-offer"; pcs.push(this); } createDataChannel() { const c = canal(); this.ch.push(c); return c; } async createOffer() { return {}; } async createAnswer() { return {}; } async setLocalDescription() { this.localDescription = { sdp: "x" }; } async setRemoteDescription() {} addEventListener() {} close() {} }
  const carta = {}, oyen = []; const buzon = { pon(d) { Object.assign(carta, d); queueMicrotask(() => oyen.forEach(f => f({ ...carta }))); }, escucha(f) { oyen.push(f); return () => {}; } };
  const llegan = []; const pc = ladoPC({ buzon, alDato: x => llegan.push(x), RTC }); const cel = ladoCelular({ buzon, RTC });
  await new Promise(s => setTimeout(s, 30)); assert.equal(pcs.length, 2);
  for (let i = 0; i < 2; i++) { const a = pcs[0].ch[i], b = pcs[1].ch[i]; a.otro = b; b.otro = a; } for (const p of pcs) for (const c of p.ch) c.onopen?.();
  cel.golpe({ y: "golpe", v: .7 }); await new Promise(s => setTimeout(s, 30)); assert.equal(llegan.filter(x => x.y === "golpe").length, 1);
  cel.golpe({ y: "golpe", v: .5 }); await new Promise(s => setTimeout(s, 600)); assert.equal(llegan.filter(x => x.y === "golpe").length, 2);
  assert.ok(cel.ms !== null && cel.ms < 50); assert.ok(!llegan.some(x => x.y === "ping")); cel.cierra(); pc.cierra();
});
