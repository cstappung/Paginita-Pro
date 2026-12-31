/* Trastienda, nivel 5: el trencito. Irse escondido entre los invitados: careta, hueco, hacer
   lo mismo que ellos y salir con la fila. Lo general de los niveles de abajo está en trastienda-hondo. */
const test = require("node:test"), assert = require("node:assert"), path = require("node:path"), fs = require("node:fs");
const R = path.join(__dirname, "../../juegos/trastienda/motor/"), T = require(R + "motor.js"), Red = require(R + "red.js"), F = require(R + "fila.js");
const carga = async f => { const r = await require("esbuild").build({ entryPoints: [path.join(__dirname, "../src/trastienda/" + f)], bundle: true, format: "cjs", write: false }), m = { exports: {} }; new Function("module", "exports", "require", r.outputFiles[0].text)(m, m.exports, require); return m.exports; };

// Una fiesta con la persona puesta en su hueco. `sigue` camina con la fila mirando al piso.
function fiesta(s = 13, careta = 1, op = {}) {
  const e = T.crea(s, { nivel: 5, ...op }), j = e.jug[0], f = e.fila, vio = []; e.suc = []; e.llevan = careta; j.linterna = 0;
  const alHueco = () => { const l = f.sit[0]; Object.assign(j, { x: l.x, z: l.z, xa: l.x, za: l.z, giro: l.giro }); };
  const sigue = () => { const l = f.sit[0], dx = l.x - j.x, dz = l.z - j.z, va = f.v > 0.2 && Math.hypot(dx, dz) > 0.12; return { giro: va ? Math.atan2(-dx, -dz) : j.giro, alza: -1.3, az: va ? -1 : 0, agacha: f.fase === "agacha" }; };
  const corre = (hasta, seg, en) => { for (let i = 0; i < seg * 60 && !e.fin; i++) { if (hasta && hasta()) return true; T.paso(e, [{ ...sigue(), ...(typeof en === "function" ? en() : en) }]); for (const v of e.ev) vio.push(v.slice()); } return !hasta || !!hasta(); };
  const hay = t => vio.some(v => v[0] === t); alHueco(); return { e, j, f, q: e.inq, vio, hay, corre, alHueco };
}
const parada = a => a.corre(() => a.f.fase === "quieto" && a.f.modo === "marcha" && a.q.est === "revista" && !a.f.final, 120);

test("sin careta el hueco no sirve: los invitados se dan vuelta y lo llaman", () => {
  const a = fiesta(13, 0); assert.ok(a.corre(() => a.hay("senala"), 5)); assert.equal(a.j.fila, -1); assert.equal(a.e.fila.modo, "espera"); assert.ok(!a.q.fuera); assert.equal(a.q.est, "investiga");
  a.corre(null, 5); assert.ok(!a.hay("marcha")); assert.equal(a.vio.filter(v => v[0] === "senala").length, 1, "lo llaman una vez, no en cada paso");
});
test("con careta y en el hueco la fila parte, sopla las tres tortas, se abre la puerta y sales con ellos", () => {
  const a = fiesta(); assert.ok(a.corre(() => a.hay("marcha"), 6)); assert.equal(a.e.abre, 0, "la puerta parte cerrada");
  assert.ok(a.corre(() => a.hay("puertaF"), 600)); assert.deepEqual(a.e.tab, [1, 1, 1]); assert.equal(a.vio.filter(v => v[0] === "sopla").length, 3); assert.ok(!a.hay("corte"), "las tortas las soplan ellos");
  assert.ok(!a.hay("atrapa") && !a.hay("ve"), "quien hace todo igual pasa desapercibido"); a.corre(null, 60); assert.equal(a.e.fin, "sale");
});
test("no hay atajos: solo no se soplan las tortas ni se abre la puerta", () => {
  const a = fiesta(), pon = (x, z) => Object.assign(a.j, { x, z, xa: x, za: z }), m = a.e.mapa; a.e.inq.fuera = true; a.e.dir.calma = 999; a.f.pausaE = 999;
  for (const t of m.tableros) { pon(t.fx, t.fz); for (let i = 0; i < 240; i++) T.paso(a.e, [{ giro: Math.atan2(t.fx - t.x, t.fz - t.z), usa: true }]); }
  assert.deepEqual(a.e.tab, [0, 0, 0]); const s = m.salida; let abrio = 0; const G = require(R + "mapa.js").GIROS[s.g]; pon(s.x + G[0] * 0.7, s.z + G[1] * 0.7);
  for (let i = 0; i < 240; i++) { T.paso(a.e, [{ giro: Math.atan2(G[0], G[1]), usa: true }]); abrio += a.e.abre; } assert.equal(abrio, 0); assert.ok(!a.e.fin);
});
test("en la parada: quieto no sospecha; moverte infla el globo hasta que te corre", () => {
  const a = fiesta(); assert.ok(parada(a)); a.corre(() => a.f.fase !== "quieto", 9); assert.ok(a.q.ve < 0.05, "quieto: " + a.q.ve); assert.ok(!a.hay("sospecha"));
  const b = fiesta(); assert.ok(parada(b)); let n = 0; b.corre(() => b.q.est === "persigue", 9, () => ({ az: n++ % 60 < 30 ? -1 : 1 })); assert.equal(b.q.est, "persigue"); assert.ok(b.vio.some(v => v[0] === "sospecha" && v[2] === "mueve"));
  b.corre(() => b.hay("deshace"), 2); assert.ok(b.hay("deshace"), "la fila se desarma");
});
test("lo distinto se nota: linterna y mirarlo a la cara también inflan el globo", () => {
  const por = (que, en) => { const a = fiesta(); assert.ok(parada(a)); a.corre(() => a.vio.some(v => v[0] === "sospecha" && v[2] === que), 9, en(a)); assert.ok(a.vio.some(v => v[0] === "sospecha" && v[2] === que), que); assert.ok(a.q.ve > 0); };
  por("mira", a => () => ({ giro: Math.atan2(a.j.x - a.q.x, a.j.z - a.q.z), alza: 0 })); por("luz", a => () => { a.j.linterna = 1; return {}; });
});
test("si se agachan hay que agacharse: de pie te nota, agachado no", () => {
  for (const [agacha, ve] of [[true, false], [false, true]]) { const a = fiesta(); assert.ok(a.corre(() => a.f.fase === "agacha", 400), "nunca se agacharon"); const n = a.vio.length; a.corre(() => a.f.fase !== "agacha" || a.q.est === "persigue", 9, { agacha }); assert.equal(a.vio.slice(n).some(v => v[0] === "sospecha" && v[2] === "parado"), ve); }
});
test("la música miente después de la segunda torta, y antes no", () => {
  const cuenta = [0, 0]; for (const s of [13, 14, 15]) { const a = fiesta(s); let antes = 1; a.corre(() => { const k = a.e.tab[0] + a.e.tab[1] + a.e.tab[2], m = a.f.mus; if (a.f.modo === "marcha" && a.f.fase === "anda" && m === 0 && antes) cuenta[k > 1 ? 1 : 0]++; if (a.f.fase === "quieto" && !a.f.final && m === 1 && a.f.fe < 0.02) cuenta[k > 1 ? 1 : 0]++; antes = m; return a.f.final; }, 500); }
  assert.equal(cuenta[0], 0); assert.ok(cuenta[1] > 0);
});
test("si la fila se va sin ti, lo soplado queda, y vuelve a pasar", () => {
  const a = fiesta(); assert.ok(a.corre(() => a.hay("sopla"), 200)); const c = a.e.mapa.casilleros[0]; Object.assign(a.j, { x: c.fx, z: c.fz, xa: c.fx, za: c.fz }); a.e.dir.calma = 999;
  assert.ok(a.corre(() => a.hay("deshace"), 40, { az: 0, aguanta: true })); assert.equal(a.e.tab[0] + a.e.tab[1] + a.e.tab[2], 1); a.vio.length = 0; a.e.jug[0].caido = 0; a.alHueco(); a.corre(() => { if (a.f.modo === "espera" && a.f.t < 0.5) a.alHueco(); return a.hay("marcha"); }, 60); assert.ok(a.hay("marcha"));
});
test("el Animador revienta invitados, pero siempre queda alguien delante y detrás de ti", () => {
  for (const s of [13, 21, 34]) { const a = fiesta(s); a.corre(() => a.f.final, 600); const v = a.f.inv.filter(g => g.vivo); assert.ok(v.length < 8, "no reventó a nadie"); assert.ok(v.some(g => g.i < F.DELANTE) && v.some(g => g.i >= F.DELANTE)); }
});
test("la puerta no espera para siempre: si no sales, se cierra y la fila vuelve entera", () => {
  const a = fiesta(); assert.ok(a.corre(() => a.hay("salen"), 600)); a.corre(() => a.vio.some(v => v[0] === "puertaF" && !v[1]), 60, { az: 0 }); assert.equal(a.e.abre, 0); assert.ok(!a.e.fin); assert.equal(a.f.modo, "espera"); assert.deepEqual(a.e.tab, [1, 1, 1]);
});
test("en grupo: hay un hueco por persona, la fila se ve igual en las dos pantallas y sigue si se cae quien dirige", () => {
  const P = [0, 1].map(k => { const e = T.crea(13, { nivel: 5, n: 2, yo: k }); e.suc = []; e.llevan = 2; return { e, r: Red(e, k + 1) }; }); assert.equal(P[0].e.fila.sit.length, 2);
  const da = (n, solo) => { for (let i = 0; i < n; i++) { P.forEach((p, k) => { if (solo !== undefined && k !== solo) return; const j = p.e.jug[k], l = p.e.fila.sit[k], dx = l.x - j.x, dz = l.z - j.z, d = Math.hypot(dx, dz); if (d > 3) Object.assign(j, { x: l.x, z: l.z, xa: l.x, za: l.z }); const en = []; en[k] = { giro: d > 0.1 ? Math.atan2(-dx, -dz) : j.giro, alza: -1.3, az: p.e.fila.v > 0.2 && d > 0.12 ? -1 : 0, agacha: p.e.fila.fase === "agacha" }; T.paso(p.e, en); p.r.anota(); p.r.recoge(); }); if (solo === undefined && i % 4 === 0) P.forEach((p, k) => P[1 - k].r.entra(k, JSON.parse(JSON.stringify(p.r.sale())))); } };
  da(60 * 25); const [a, b] = P.map(p => p.e.fila); assert.equal(a.modo, "marcha"); assert.equal(b.modo, "marcha"); assert.equal(a.fase, b.fase); a.inv.forEach((g, i) => { assert.equal(g.vivo, b.inv[i].vivo); if (g.vivo) assert.ok(Math.hypot(g.x - b.inv[i].x, g.z - b.inv[i].z) < 0.6, `invitado ${i}`); }); assert.deepEqual(P[1].e.jug.map(j => j.fila >= 0), [true, true]);
  const x = b.inv[0].x, z = b.inv[0].z; da(60 * 4, 1); assert.ok(P[1].r.dirige); assert.ok(b.pts, "rehace la huella"); assert.ok(Math.hypot(b.inv[0].x - x, b.inv[0].z - z) < 8, "no salta al otro lado del mapa"); da(60 * 40, 1); assert.ok(b.inv.every(g => isFinite(g.x) && isFinite(g.z)));
});
test("cada aviso de la fila tiene su texto, y el juego no promete tortas que soplar", async () => {
  const X = await carga("textos.js"), n = X.NIVELES[5], src = fs.readFileSync(R + "fila.js", "utf8"); for (const k of ["careta", "fila", "hueco", "dentro", "puerta"]) assert.ok(n.pistas[k]);
  const por = [...new Set([...src.slice(src.indexOf("function sospecha")).matchAll(/, "([a-z]+)"\]/g)].map(m => m[1]))]; assert.ok(por.length >= 5, por.join()); for (const k of por) assert.ok(n.avisos.sospecha[k], "sin aviso para " + k);
  for (const k of ["espera", "marcha", "para", "agacha", "cantan", "desfila", "revienta", "senala", "deshace", "cuenta", "salen", "cierra"]) assert.ok(n.avisos[k], k);
  for (const e of [...src.matchAll(/est\.ev\.push\(\["(\w+)"/g)].map(m => m[1])) assert.ok(fs.readFileSync(R + "red.js", "utf8").includes(`"${e}"`), `«${e}» no viaja por la red`);
});
