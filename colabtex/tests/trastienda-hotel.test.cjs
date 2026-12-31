/* Trastienda, nivel 4: averiguar quién era el Botones y mostrarle su retrato. Que el caso siempre tenga una sola
   respuesta, que se alcance todo, y que en una sala lo que averigua una persona les llegue a las demás. */
const test = require("node:test"), assert = require("node:assert"), path = require("node:path"), fs = require("node:fs");
const R = path.join(__dirname, "../../juegos/trastienda/"), M = require(R + "motor/mapa.js"), T = require(R + "motor/motor.js"), H = require(R + "motor/hotel.js"), Red = require(R + "motor/red.js"), robot = require(R + "motor/robot.js"), { CEL, N } = M;
const carga = async f => { const r = await require("esbuild").build({ entryPoints: [path.join(__dirname, "../src/trastienda/" + f)], bundle: true, format: "cjs", write: false }), m = { exports: {} }; new Function("module", "exports", "require", r.outputFiles[0].text)(m, m.exports, require); return m.exports; };
const PLANOS = [3, 41, 77, 100, 205, 640].map(s => [s, M.genera(s, 4)]);
// Una partida con el Botones lejos, y alguien parado frente a `o`
const nueva = (i = 0, mas = {}) => { const [s, mapa] = PLANOS[i], e = T.crea(s, { nivel: 4, mapa, ...mas }); e.suc = []; e.inq.fuera = true; e.dir.calma = 1e9; return e; };
const ante = (e, o, k = 0) => { const j = e.jug[k]; Object.assign(j, { x: o.fx, z: o.fz, xa: o.fx, za: o.fz, vx: 0, vz: 0, giro: Math.atan2(o.fx - o.x, o.fz - o.z), alza: o.alza || 0 }); return j; };
const da = (e, n, m = {}, k = 0) => { const v = []; for (let i = 0; i < n; i++) { const j = e.jug[k]; T.paso(e, e.jug.map((p, q) => (q === k ? { giro: j.giro, alza: j.alza, ...m } : { giro: p.giro }))); v.push(...e.ev); } return v; };
const toca = (e, o, k) => { ante(e, o, k); da(e, 3, {}, k); return da(e, 3, { usa: true, usaToca: true }, k); };
const frente = (e, d = 2) => { // el Botones a `d` metros, de frente, en un lugar despejado
  const m = e.mapa, j = e.jug[0], q = e.inq; for (const p of m.salas) if (p.pasillo) for (let z = p.z * 3 + 2; z < (p.z + p.h) * 3 - 2; z += 2) for (let x = p.x * 3 + 2; x < (p.x + p.w) * 3 - 2; x += 2) { const c = z * N + x, X = (x + 0.5) * CEL, Z = (z + 0.5) * CEL; if (!e.libreInq[c] || m.deSala && m.sueltos.some(o => Math.hypot(o.x - X, o.z - Z) < 2)) continue;
    for (let g = 0; g < 4; g++) { const a = g * Math.PI / 2, x2 = X - Math.sin(a) * d, z2 = Z - Math.cos(a) * d; if (!e.libreInq[Math.floor(z2 / CEL) * N + Math.floor(x2 / CEL)] || !M.ve(m.s, X, Z, x2, z2)) continue; Object.assign(j, { x: X, z: Z, xa: X, za: Z, vx: 0, vz: 0, giro: a, alza: 0, linterna: 1 }); Object.assign(q, { x: x2, z: z2, giro: a + Math.PI, fuera: false, est: "acecha", quien: 0, t: 0, harto: 0 }); const o = T.objetivo(e, j); if (o && (o.q === "examina" || o.q === "muestra")) return; } }
  throw new Error("sin lugar");
};

test("cada caso tiene una sola respuesta, y cuatro pistas bastan siempre", () => {
  for (const [s, m] of PLANOS) {
    const h = m.hotel, el = h.cuadros[h.culpa].ras; assert.equal(h.cuadros.length, 8); assert.equal(new Set(h.cuadros.map(o => o.ras.join(""))).size, 8, `semilla ${s}: dos iguales`); assert.equal(new Set(h.cuadros.map(o => o.ap)).size, 8); assert.deepEqual([...h.orden].sort(), [0, 1, 2, 3, 4]); assert.ok(h.orden[4] > 2, "lo que lleva puesto tiene que verse en el uniforme");
    for (let falta = 0; falta < 5; falta++) assert.equal(h.cuadros.filter(o => h.orden.every((t, k) => k === falta || o.ras[t] === el[t])).length, 1, `semilla ${s}: sin la pista ${falta} quedan dos`);
    for (let k = 0; k < 5; k++) assert.ok(h.cuadros.filter(o => o.ras[k] !== el[k]).length >= 2, "una pista que no descarta a nadie");
  }
});
test("el libro, el timbre, los ocho retratos, el ropero y las maletas se alcanzan y se pueden usar", () => {
  for (let i = 0; i < PLANOS.length; i++) {
    const e = nueva(i), m = e.mapa, h = m.hotel, s = PLANOS[i][0], d = M.distancias(e.libreInq, M.cerca(e.libreInq, Math.floor(m.inicio.x / CEL), Math.floor(m.inicio.z / CEL), 7)), llega = o => d[M.cerca(e.libreInq, Math.floor(o.fx / CEL), Math.floor(o.fz / CEL), 4)] >= 0;
    assert.ok(Math.hypot(m.inicio.x - h.libro.x, m.inicio.z - h.libro.z) < 4, "se parte frente al mostrador"); for (const o of [h.libro, ...h.cuadros, m.casilleros[h.cas], ...h.maletas.map(n => m.cajones[n])]) assert.ok(llega(o), `semilla ${s}: no se llega`);
    ante(e, h.libro).alza = -0.5; assert.equal(T.objetivo(e, e.jug[0]).q, "libro"); h.cuadros.forEach((o, k) => { const q = T.objetivo(e, ante(e, o)); assert.deepEqual(q && [q.q, q.i], ["retrato", k], `semilla ${s}, retrato ${k}`); });
    assert.equal(new Set([1, 2, 3].map(k => H.numero(h.lugar[k].n))).size, 3); assert.ok(m.cajones.every(o => o.que !== "fusible")); assert.ok(!m.tableros.some(t => T.objetivo(e, ante(e, t))?.q === "tablero"), "los relojes ya no se usan");
  }
});
test("el rastro: libro, ropero y dos maletas; y mientras más se sabe, más relojes andan", () => {
  const e = nueva(), h = e.mapa.hotel, pis = () => e.hotel.pis.join(""); assert.equal(H.quedan(e).length, 8); assert.ok(!H.sabe(e, 3));
  let v = toca(e, { ...h.libro, alza: -0.5 }); assert.ok(v.some(a => a[0] === "pista" && a[2] === 0)); assert.equal(pis(), "10000"); assert.ok(H.sabe(e, 3) && !H.sabe(e, 1)); assert.ok(e.dir.calma <= 12); e.dir.calma = 1e9;
  toca(e, e.mapa.casilleros[h.cas]); da(e, 150); assert.equal(pis(), "10010"); assert.ok(H.sabe(e, 1) && !H.sabe(e, 2)); assert.deepEqual(e.tab, [1, 0, 0]); da(e, 3, { usa: true, usaToca: true }); da(e, 90);
  for (const n of [0, 1]) { e.inq.fuera = true; e.negro = 0; e.dir.calma = 1e9; e.dir.corte = 0; ante(e, { ...e.mapa.cajones[h.maletas[n]], alza: -0.8 }); da(e, 260, { usa: true }); assert.equal(e.hotel.pis[n + 1], 1, "maleta " + n); }
  assert.deepEqual(H.quedan(e), [h.culpa]); assert.deepEqual(e.tab, [1, 1, 0]); assert.ok(!e.fin);
});
test("mirarlo bien, de cerca y con calma, también es una pista", () => { const e = nueva(); e.hotel.pis[0] = 1; frente(e); const v = da(e, 150, { usa: true }); assert.ok(v.some(a => a[0] === "pista" && a[2] === 4), JSON.stringify(e.jug[0].mira)); });
test("su retrato: se acuerda, deja de cazar y espera junto al ascensor", () => {
  const e = nueva(1), h = e.mapa.hotel; toca(e, h.cuadros[h.culpa]); assert.equal(e.jug[0].cua, h.culpa); frente(e); const v = da(e, 120, { usa: true }); assert.ok(v.some(a => a[0] === "muestra" && a[3] === 1)); assert.equal(e.inq.est, "libre"); assert.deepEqual(e.tab, [1, 1, 1]); assert.equal(e.jug[0].cua, -1);
  const j = e.jug[0], b = robot(e, 0, 0.5, true); while (!e.fin && e.t < 400) T.paso(e, [b()]); assert.equal(e.fin, "sale"); assert.equal(j.caidas || 0, 0); assert.ok(Math.hypot(e.inq.x - e.mapa.salida.x, e.inq.z - e.mapa.salida.z) < 14, "no guió a nadie");
});
test("el retrato de otro: se ofende, le cose los ojos y queda descartado", () => {
  const e = nueva(2), h = e.mapa.hotel, mal = (h.culpa + 1) % 8; toca(e, h.cuadros[mal]); frente(e); const v = da(e, 120, { usa: true }); assert.ok(v.some(a => a[0] === "muestra" && a[3] === 0)); assert.equal(e.hotel.cua[mal], 2); assert.equal(e.hotel.libre, 0); assert.equal(e.hotel.fallos, 1); assert.notEqual(e.inq.est, "libre"); assert.ok(!H.quedan(e).includes(mal)); assert.ok(!e.tab.every(Boolean), "la salida no se abre por error");
  e.inq.fuera = true; ante(e, h.cuadros[mal]); assert.notEqual(T.objetivo(e, e.jug[0])?.q, "retrato", "ya no se descuelga");
});
test("un retrato a la vez, y si te atrapa vuelve al muro", () => {
  const e = nueva(3), h = e.mapa.hotel, j = e.jug[0]; toca(e, h.cuadros[0]); const v = toca(e, h.cuadros[1]); assert.deepEqual(v.find(a => a[0] === "descuelga"), ["descuelga", 0, 1, 0]); assert.equal(j.cua, 1); assert.ok(!H.enMano(e, 0) && H.enMano(e, 1)); H.devuelve(j); assert.ok(!H.enMano(e, 1));
});
test("el timbre lo llama al mostrador", () => { const e = nueva(4), h = e.mapa.hotel; e.hotel.pis[0] = 1; e.t = 60; const v = toca(e, { ...h.libro, alza: -0.5 }); assert.ok(v.some(a => a[0] === "llama")); assert.ok(e.dir.corte > 0 && Math.hypot(e.dir.donde.x - h.libro.fx, e.dir.donde.z - h.libro.fz) < 0.1); assert.ok(!da(e, 30, { usa: true, usaToca: true }).some(a => a[0] === "llama"), "no se puede tocar sin parar"); });
test("en una sala: las pistas y los retratos equivocados les llegan a los demás aunque se pierda un aviso", () => {
  const [s, mapa] = PLANOS[5], a = T.crea(s, { nivel: 4, mapa, n: 2 }), b = T.crea(s, { nivel: 4, mapa, n: 2, yo: 1, rol: "sigue" }), h = mapa.hotel, mal = (h.culpa + 1) % 8;
  for (const e of [["pista", 0, 0], ["pista", 0, 3], ["descuelga", 0, mal, -1], ["muestra", 0, mal, 0], ["descuelga", 0, 2, -1]]) { T.aplica(a, e); } const w = H.cuenta(a, a.jug[0]); assert.equal(w.length, 15);
  const L = T.H, o = H.lee(b, 0, w, L); assert.deepEqual(b.hotel.pis, [1, 0, 0, 1, 0]); assert.equal(b.hotel.cua[mal], 2); assert.equal(b.jug[0].cua, 2); assert.equal(o.length, 2); assert.deepEqual(H.lee(b, 0, w, L), [], "no se repite");
  T.aplica(a, ["muestra", 0, h.culpa, 1]); assert.equal(H.lee(b, 0, H.cuenta(a, a.jug[0]), L).length, 1); assert.equal(b.hotel.libre, 1); assert.deepEqual(b.tab, [1, 1, 1]);
  for (const malo of [undefined, 5, "", "1", "x".repeat(15)]) assert.doesNotThrow(() => H.lee(b, 0, malo, L)); for (const e of [["pista", 0, 9], ["pista", 7, 1], ["descuelga", 0, 40], ["muestra", 0, -1, 1]]) assert.ok(!T.aplica(b, e)); assert.ok(Red);
});
test("cada pista tiene su texto, distinto para cada rasgo, y todo lo que se avisa existe", async () => {
  const X = await carga("textos-hotel.js"), vistos = new Set(); for (let k = 0; k < 5; k++) for (let t = k === 4 ? 3 : 0; t < 5; t++) for (const v of [0, 1]) { const x = X.DICE[k][t][v]; assert.ok(x.length > 15 && !vistos.has(x), `${k} ${t} ${v}`); vistos.add(x); }
  for (const k of ["pista", "si", "no", "otroNo", "timbre", "reloj", "reloj2"]) assert.ok(X.AVISOS[k], k); for (const f of ["hotel.json", "hotel.mp3"]) assert.ok(fs.statSync(R + "audio/" + f).size > 100);
});
