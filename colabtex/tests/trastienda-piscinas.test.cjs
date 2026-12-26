/* Trastienda, nivel 3: juntar el agua en la piscina honda para alcanzar la escalera.
   Que siempre se pueda, que el agua mande sobre el paso y sobre el Bañista, y que lo que se lee sea cierto. */
const test = require("node:test"), assert = require("node:assert"), path = require("node:path");
const R = path.join(__dirname, "../../juegos/trastienda/motor/"), M = require(R + "mapa.js"), T = require(R + "motor.js"), P = require(R + "piscinas.js"), Red = require(R + "red.js"), { CEL, N } = M;
const carga = async f => { const r = await require("esbuild").build({ entryPoints: [path.join(__dirname, "../src/trastienda/" + f)], bundle: true, format: "cjs", write: false }), m = { exports: {} }; new Function("module", "exports", "require", r.outputFiles[0].text)(m, m.exports, require); return m.exports; };
const nada = { giro: 0 }, celda = (x, z) => Math.floor(z / CEL) * N + Math.floor(x / CEL);
// Una partida sin monstruo, para mirar solo el agua
const quieta = (s = 9, op = {}) => { const e = T.crea(s, { nivel: 3, ...op }); e.suc = []; e.dir.calma = 1e9; e.inq.fuera = true; T.paso(e, e.jug.map(() => nada)); return e; };
const corre = (e, seg, en = nada) => { const v = []; for (let i = 0; i < seg * 60; i++) { e.dir.calma = 1e9; e.dir.corte = 0; T.paso(e, e.jug.map(() => en)); v.push(...e.ev); } return v; };
const saca = (e, i, k = 0) => T.aplica(e, ["registra", k, i]), escurre = e => { let n = 0; while (!P.cede(e) && n++ < 90) corre(e, 1); assert.ok(P.cede(e), "el agua no escurre nunca"); };
// Hasta dónde se llega caminando, con las rejas de esas zonas arriba
function alcance(m, cerradas) { const anda = M.camina(m.s, m.muebles, 2); for (const j of m.rejas) if (cerradas.includes(j.zona)) { const [x0, z0, x1, z1] = P.cajaReja(j); for (let z = z0 - 0.2; z <= z1 + 0.2; z += CEL / 2) for (let x = x0 - 0.2; x <= x1 + 0.2; x += CEL / 2) anda[celda(x, z)] = 0; } const c = (x, z) => M.cerca(anda, Math.floor(x / CEL), Math.floor(z / CEL), 4), d = M.distancias(anda, c(m.inicio.x, m.inicio.z)); return (x, z) => { const k = c(x, z); return k >= 0 && d[k] >= 0; }; }

test("todo plano se puede ganar: cada reja la sostiene una piscina de este lado, y hay agua de sobra", () => {
  for (let s = 100; s < 112; s++) {
    const m = M.genera(s, 3), honda = m.pozas.filter(p => p.honda), tapon = p => m.cajones[p.tapon]; assert.equal(honda.length, 1); assert.equal(m.cajones.length, m.pozas.length - 1); assert.equal(m.hondo[celda(m.salida.x, m.salida.z)], 2, "la escalera no cuelga sobre la honda");
    const a0 = alcance(m, [0, 1]), a1 = alcance(m, [1]), a2 = alcance(m, []); assert.ok(m.rejas.some(j => j.zona === 0) && m.rejas.some(j => j.zona === 1));
    for (const j of m.rejas) { const t = tapon(m.pozas[j.poza]); assert.ok((j.zona ? a1 : a0)(t.x, t.z), `semilla ${s}: el tapón de la reja ${j.n} queda detrás de ella`); assert.equal(m.pozas[j.poza].n, j.n); }
    assert.ok(!a0(m.salida.x, m.salida.z) && !a1(m.salida.x, m.salida.z), `semilla ${s}: se llega a la honda sin bajar las rejas`); assert.ok(a2(m.salida.x, m.salida.z));
    m.pozas.forEach(p => { if (!p.honda) assert.equal(a0(tapon(p).x, tapon(p).z), p.zona === 0, `semilla ${s}: la piscina ${p.n} no está en su zona`); });
    const n = m.pozas.filter(p => !p.honda).map(p => p.n).sort((a, b) => a - b); assert.deepEqual(n, n.map((_, i) => i + 1)); assert.ok(m.pozas.reduce((a, p) => a + (p.honda ? 0 : p.v), 0) > m.cuota * 1.5);
  }
});
test("sacar un tapón vacía esa piscina, hace rebalsar un rato y ningún otro cede hasta que escurre", () => {
  const e = quieta(), m = e.mapa, i = 0, p = m.pozas[m.cajones[i].poza], otra = m.pozas.find(q => !q.honda && q !== p); assert.ok(e.agua < 0); saca(e, i); assert.ok(e.lleno > 0 && e.lleno < 1); assert.ok(!P.cede(e));
  const v = corre(e, 9).map(k => k[0]); assert.ok(v.includes("rebalsa")); assert.ok(e.agua > 0.05 && e.agua < 0.1); assert.ok(Math.abs(e.poz[otra.i] - e.agua) < 1e-9, "las llenas siguen al rebalse");
  escurre(e); corre(e, 12); assert.ok(e.poz[p.i] < -0.75, "la piscina no quedó vacía"); assert.equal(e.agua, P.P.mar); assert.equal(T.cuantaAgua(e, m.cajones[i].x, m.cajones[i].z) < 0.06, true);
});
test("mientras rebalsa, mantener la tecla no saca el tapón y se avisa", () => {
  const e = quieta(), m = e.mapa, j = e.jug[0], o = m.cajones[1]; saca(e, 0); corre(e, 1); Object.assign(j, { x: o.x, z: o.z + 0.5, xa: o.x, za: o.z + 0.5 }); const en = { giro: 0, alza: -0.9, usa: true, usar: true }; const v = corre(e, 3, en).map(k => k[0]); assert.ok(e.caj[1], "salió igual"); assert.ok(v.includes("nocede"), [...new Set(v)].join());
});
test("al vaciarse su piscina la reja se hunde, y hasta entonces no se pasa", () => {
  const e = quieta(), m = e.mapa, i = m.rejas.findIndex(j => j.zona === 0), r = m.rejas[i], j = e.jug[0], n = r.eje === 0 ? [1, 0] : [0, 1], lado = P.zonaDe(e, r.x + n[0] * 0.9, r.z + n[1] * 0.9) === 0 ? 1 : -1;
  const cruza = () => { Object.assign(j, { x: r.x + n[0] * 0.8 * lado, z: r.z + n[1] * 0.8 * lado }); j.xa = j.x; j.za = j.z; corre(e, 2.5, { giro: Math.atan2(n[0] * lado, n[1] * lado), az: -1 }); return P.zonaDe(e, j.x, j.z); };
  assert.equal(cruza(), 0, "atravesó la reja cerrada"); assert.ok(!P.abierta(e, 1)); saca(e, m.pozas[r.poza].tapon); const v = corre(e, 40); assert.ok(v.some(k => k[0] === "reja" && k[1] === i)); assert.ok(P.abierta(e, 1)); assert.equal(cruza(), 1, "no se puede pasar con la reja abajo");
});
test("la honda: vacía es un hoyo al que no se entra; llena se nada, y solo entonces se sube", () => {
  const e = quieta(), m = e.mapa, j = e.jug[0], h = m.pozas.find(p => p.honda); assert.ok(P.tapado(e, celda(m.salida.x, m.salida.z))); assert.ok(!P.tapado(e, celda((h.x - 0.7) * 0.6, (h.z + h.h / 2) * 0.6)));
  const orden = m.cajones.map((_, i) => i).sort((a, b) => m.rejas.some(r => m.pozas[r.poza].tapon === b) - m.rejas.some(r => m.pozas[r.poza].tapon === a)); let ev = []; for (const i of orden) { if (e.lleno >= 1 && P.abierta(e, 2)) break; saca(e, i); ev = ev.concat(corre(e, 25)); escurre2(e); } ev = ev.concat(corre(e, 40));
  assert.ok(ev.some(k => k[0] === "honda")); assert.equal(e.nada, 1); assert.deepEqual(e.tab, [1, 1, 1]); assert.equal(e.agua, P.P.final); assert.ok(!P.tapado(e, m.salida.c));
  Object.assign(j, { x: m.salida.x + 0.5, z: m.salida.z, xa: m.salida.x + 0.5, za: m.salida.z }); corre(e, 1); assert.ok(j.nada && j.hund < 1.4, "no flota"); corre(e, 5, { giro: Math.PI / 2, usa: true, usar: true }); assert.equal(e.fin, "sale");
  function escurre2(q) { let n = 0; while (!P.cede(q) && !(q.lleno >= 1 && P.abierta(q, 2)) && n++ < 90) ev = ev.concat(corre(q, 1)); }
});
test("el Bañista no puede estar donde no hay agua, y cuando rebalsa llega a los bordes", () => {
  const e = quieta(11), m = e.mapa, p = m.pozas[m.cajones[0].poza], borde = m.s.findIndex((v, i) => v === 0 && !m.hondo[i] && e.libreInq[i]), hay = () => { let n = 0; for (let i = 0; i < N * N; i++) if (m.poza[i] === p.i + 1 && e.pisaInq[i]) n++; return n; };
  assert.ok(hay() > 20); assert.ok(!e.pisaInq[borde]); saca(e, 0); corre(e, 8); assert.ok(e.pisaInq[borde], "en el rebalse no pisa los bordes"); escurre(e); corre(e, 12); assert.equal(hay(), 0, "sigue en la piscina vacía"); assert.ok(!e.pisaInq[borde]);
});
test("nadie despierta ni queda preso detrás de una reja cerrada", () => {
  for (let s = 20; s < 26; s++) { const e = T.crea(s, { nivel: 3, n: 2 }), m = e.mapa; assert.ok(e.jug.every(j => P.zonaDe(e, j.x, j.z) === 0)); assert.ok(m.casilleros.filter(o => P.llega(e, o.fx, o.fz)).length > 1, `semilla ${s}: sin sillas en la primera zona`); }
});
test("dos equipos llegan a la misma agua aunque uno se entere tarde, por el respaldo del estado", () => {
  const mapa = M.genera(5, 3), [a, b] = [0, 1].map(k => quieta(5, { mapa, n: 2, yo: k })), ra = Red(a, 1), rb = Red(b, 2), i = mapa.rejas.map(r => mapa.pozas[r.poza].tapon)[0]; saca(a, i); corre(a, 0.1); ra.anota(); ra.recoge();
  for (let t = 0; t < 60; t++) { corre(a, 0.5); corre(b, 0.5); ra.anota(); ra.recoge(); rb.anota(); rb.recoge(); if (t > 6) rb.entra(0, JSON.parse(JSON.stringify(ra.sale()))); } // los primeros paquetes se pierden
  assert.equal(b.caj[i], 0); assert.equal(a.lleno, b.lleno); escurre(a); escurre(b); corre(a, 12); corre(b, 12); assert.deepEqual(a.rejas.map(r => r.ab), b.rejas.map(r => r.ab)); a.poz.forEach((v, k) => assert.ok(Math.abs(v - b.poz[k]) < 0.02));
});
test("lo que se lee es cierto en cada momento de la partida", async () => {
  const J = await carga("piscinas-juego.js"), X = await carga("textos.js"), e = quieta(), m = e.mapa, r0 = m.rejas.find(j => j.zona === 0); assert.match(J.pista(e), /tapones/); assert.match(J.mira(e, "reja", m.rejas.indexOf(r0)), new RegExp(`piscina ${r0.n}$`)); assert.match(J.mira(e, "registra", 0), /piscina 1$/); assert.equal(J.mira(e, "salida", 0), "");
  saca(e, 1); assert.match(J.pista(e), /rebalsa/); assert.match(J.mira(e, "registra", 0), /no cede/); assert.match(J.aviso(e, ["registra", 0, 1, ""], true, "")[0], /^Vaciaste la piscina 2\./); assert.match(J.aviso(e, ["registra", 1, 1, ""], false, "Ana")[0], /^Ana vació/);
  escurre(e); if (!P.abierta(e, 1)) assert.match(J.pista(e), new RegExp(`\\b${r0.n}\\b`)); for (const q of [["rebalsa"], ["escurre"], ["reja", 0], ["honda"], ["nocede", 0]]) assert.ok(J.aviso(e, q, true, "")[0].length > 10); assert.equal(J.aviso(e, ["pie", 0], true, ""), null); assert.match(J.cifra(e)[1], /% del agua, con 1 piscina vaciada$/);
  const h = m.pozas.find(p => p.honda); assert.match(J.borde(e, { x: h.x * 0.6 - 0.5, z: (h.z + 1) * 0.6 }), /cortada/); assert.equal(J.borde(e, { x: m.inicio.x, z: m.inicio.z }), "");
  const todo = JSON.stringify([X.NOTAS && X.NOTAS[2], X.NIVELES[3], X.REGLAS[3], ...[0, 1, 2, 3, 4, 5, 6].map(i => X.texto(20 + i))]); assert.ok(!/bomba|puerta verde|flotador|la llave/i.test(todo), "quedó un texto del objetivo de antes"); assert.match(X.texto(20).join(" "), /escalera cortada.*honda.*tapón/s);
});
