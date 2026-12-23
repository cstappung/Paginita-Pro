/* Trastienda: que todo plano se pueda ganar y que el Inquilino sea justo. */
const test = require("node:test"), assert = require("node:assert"), path = require("node:path");
const R = path.join(__dirname, "../../juegos/trastienda/motor/");
const M = require(R + "mapa.js"), T = require(R + "motor.js"), robot = require(R + "robot.js"), { CEL, N } = M;

test("todo plano se puede ganar: tableros, salida, pilas y notas al alcance", () => {
  for (let s = 100; s < 114; s++) {
    const m = M.genera(s), anda = M.camina(m.s, m.muebles, 2), celda = (x, z) => M.cerca(anda, Math.floor(x / CEL), Math.floor(z / CEL), 7);
    const d = M.distancias(anda, celda(m.inicio.x, m.inicio.z)), llega = (x, z, q) => { const c = celda(x, z); assert.ok(c >= 0 && d[c] >= 0, `semilla ${s}: no se llega a ${q}`); return d[c] * CEL; };
    assert.equal(m.tableros.length, 3); assert.ok(llega(m.salida.x, m.salida.z, "la salida") > 15, `semilla ${s}: la salida está al lado`);
    m.tableros.forEach((t, i) => llega(t.x, t.z, "tablero " + i)); m.casilleros.forEach((c, i) => llega(c.fx, c.fz, "casillero " + i)); m.sueltos.forEach(o => llega(o.x, o.z, o.t));
    assert.equal(m.sueltos.filter(o => o.t === "nota").length, 7); assert.equal(m.ductos.length, 3);
    assert.ok(m.tubos.some(t => t.vive && t.sec < 3 && M.ve(m.s, m.inicio.x, m.inicio.z, t.x, t.z)), `semilla ${s}: se despierta a oscuras`);
  }
});
test("la misma semilla y las mismas entradas dan la misma partida", () => {
  const corre = () => { const e = T.crea(41), b = robot(e, 0, 0.5, true); for (let i = 0; i < 60 * 90 && !e.fin; i++) T.paso(e, [b()]); return JSON.stringify([e.t, e.tab, e.jug[0].x, e.jug[0].z, e.inq.x, e.inq.z, e.inq.est]); };
  assert.equal(corre(), corre());
});
const juega = (s, cu, ve) => { const e = T.crea(s), b = robot(e, 0, cu, true); while (!e.fin && e.t < 1500) { T.paso(e, [b()]); if (ve) for (const v of e.ev) ve(v, e); } return e; };
test("con cuidado se gana casi siempre y el primer minuto es tranquilo", () => {
  let gana = 0; for (const s of [1, 2, 5, 6]) { let antes = null; const e = juega(s, 1, (v, e2) => { if (v[0] === "atrapa" && antes === null) antes = e2.t; }); if (e.fin === "sale") gana++; assert.ok(antes === null || antes > 60, `semilla ${s}: lo atrapó a los ${antes} s`); }
  assert.ok(gana >= 2, `ganó ${gana} de 4`);
});
test("a lo loco se paga: lo atrapan, y despertar da un respiro", () => {
  let golpes = 0; for (const s of [11, 12, 13, 15]) { let ult = -99; const e = juega(s, 0, (v, e2) => { if (v[0] === "atrapa") { golpes++; assert.ok(e2.t - ult > 7, `semilla ${s}: dos veces en ${(e2.t - ult).toFixed(1)} s`); ult = e2.t; } }); assert.ok(e.fin); }
  assert.ok(golpes >= 4, `solo ${golpes}`);
});
test("bajar los tres tableros suelta la puerta; antes está trabada", () => {
  const e = T.crea(7), j = e.jug[0], s = e.mapa.salida, [gx, gz] = M.GIROS[s.g]; e.inq.fuera = true; e.dir.calma = 999;
  const empuja = () => { const evs = []; j.x = s.x + gx * 0.75; j.z = s.z + gz * 0.75; for (let i = 0; i < 240 && !e.fin; i++) { T.paso(e, [{ ax: 0, az: 0, giro: Math.atan2(gx, gz), alza: 0, usa: i > 2 }]); evs.push(...e.ev.map(v => v[0])); } return evs; };
  assert.ok(empuja().includes("trabada")); assert.equal(e.fin, null); T.paso(e, [{ giro: 0 }]); e.tab = [1, 1, 1]; assert.ok(empuja().includes("escapa")); assert.equal(e.fin, "sale");
});
test("la luz calculada: nada negro donde hay tubos ni valores rotos", async () => {
  const esbuild = require("esbuild"), r = await esbuild.build({ entryPoints: [path.join(__dirname, "../src/trastienda/luz-calculo.js")], bundle: true, format: "cjs", write: false, logLevel: "error" }), mod = { exports: {} };
  new Function("module", "exports", r.outputFiles[0].text)(mod, mod.exports); const L = mod.exports, m = M.genera(3), P = L.prepara(m, L.tiras(m)), D = new Float32Array(P.T * 4); L.marcaTubos(P); L.directa(P, 0, 1, D);
  assert.ok(D.every(v => Number.isFinite(v) && v >= 0)); const luz = (x, z) => { const i = Math.floor(z / CEL) * N + Math.floor(x / CEL); return D[i * 4] + D[i * 4 + 1] + D[i * 4 + 2] + D[i * 4 + 3]; };
  let n = 0; for (const t of m.tubos) if (t.vive && !m.muebles.some(q => Math.abs(q.x - t.x) < q.hx + 0.3 && Math.abs(q.z - t.z) < q.hz + 0.3)) { n++; assert.ok(luz(t.x, t.z) > 0.15, `piso negro bajo el tubo ${t.x},${t.z}: ${luz(t.x, t.z)}`); } assert.ok(n > 40);
});
