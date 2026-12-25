/* Trastienda, los niveles de abajo: túneles (2) y piscinas (3). Que se puedan
   ganar, que sus reglas se cumplan y que nada quede sin texto ni sonido. */
const test = require("node:test"), assert = require("node:assert"), path = require("node:path"), fs = require("node:fs"), vm = require("node:vm");
const R = path.join(__dirname, "../../juegos/trastienda/motor/"), A = path.join(__dirname, "../../juegos/trastienda/audio/");
const M = require(R + "mapa.js"), T = require(R + "motor.js"), Red = require(R + "red.js"), robot = require(R + "robot.js"), { CEL, N } = M;
const carga = async f => { const r = await require("esbuild").build({ entryPoints: [path.join(__dirname, "../src/trastienda/" + f)], bundle: true, format: "cjs", write: false }), m = { exports: {} }; new Function("module", "exports", "require", r.outputFiles[0].text)(m, m.exports, require); return m.exports; };
const centro = c => [(c % N + 0.5) * CEL, ((c / N | 0) + 0.5) * CEL], nada = { giro: 0 };

test("todo plano de abajo se puede ganar, y cada nivel trae sus propias hojas", () => {
  for (const nv of [2, 3]) for (let s = 100; s < 107; s++) {
    const m = M.genera(s, nv), anda = M.camina(m.s, m.muebles, 2), celda = (x, z) => M.cerca(anda, Math.floor(x / CEL), Math.floor(z / CEL), 7), d = M.distancias(anda, celda(m.inicio.x, m.inicio.z));
    const llega = (x, z, q) => { const c = celda(x, z); assert.ok(c >= 0 && d[c] >= 0, `nivel ${nv}, semilla ${s}: no se llega a ${q}`); return d[c] * CEL; };
    assert.equal(m.nivel, nv); assert.equal(m.tableros.length, 3); assert.ok(llega(m.salida.x, m.salida.z, "la salida") > 15);
    m.tableros.forEach((t, i) => llega(t.fx, t.fz, "lo que se acciona " + i)); m.cajones.forEach((o, i) => llega(o.fx, o.fz, "cajón " + i)); m.casilleros.forEach((c, i) => llega(c.fx, c.fz, "escondite " + i)); m.sueltos.forEach(o => llega(o.x, o.z, o.t));
    assert.ok(m.cajones.filter(o => o.que === "fusible").length >= 3, `nivel ${nv}, semilla ${s}: faltan piezas`);
    const notas = m.sueltos.filter(o => o.t === "nota").map(o => o.n).sort((a, b) => a - b); assert.deepEqual(notas, [0, 1, 2, 3, 4, 5, 6].map(n => n + (nv - 1) * 10));
    if (nv === 2) assert.ok(m.vapor.length > 5); else assert.ok(m.pozas.length > 2);
  }
});
test("la misma semilla y las mismas entradas dan la misma partida, también abajo", () => {
  for (const nv of [2, 3]) { const corre = () => { const e = T.crea(41, { nivel: nv }), b = robot(e, 0, 0.5, true); for (let i = 0; i < 60 * 60 && !e.fin; i++) T.paso(e, [b()]); return JSON.stringify([e.t, e.tab, e.agua, e.jug[0].x, e.jug[0].z, e.inq.x, e.inq.z, e.inq.est]); }; assert.equal(corre(), corre()); }
});
for (const nv of [2, 3]) test(`nivel ${nv}: con cuidado se sale, y sin que nada se trabe`, () => {
  let sale = 0; for (let s = 0; s < 4; s++) { const e = T.crea(s * 7919 + 13, { nivel: nv }), b = robot(e, 0, 0.9, true); while (!e.fin && e.t < 1500) T.paso(e, [b()]); assert.ok(e.fin, `semilla ${s}: sigue a los 25 minutos`); if (e.fin === "sale") { sale++; assert.deepEqual(e.tab, [1, 1, 1]); } } assert.ok(sale >= 2, `solo ${sale} de 4`);
});

/* ---------- túneles ---------- */
// Dos puntos de un túnel que se ven, a unos `d` metros, sin vapor entremedio
function tramo(e, d) { const m = e.mapa; for (const q of m.salas) if (q.c >= 0) { const [x, z] = centro(q.c); for (let g = 0; g < 4; g++) { const a = g * Math.PI / 2, l = M.rayo(m.s, x, z, -Math.sin(a), -Math.cos(a), d + 2); if (l > d + 0.6) return { x, z, a, x2: x - Math.sin(a) * d, z2: z - Math.cos(a) * d }; } } throw new Error("sin tramo"); }
const tunel = (luz, s = 9) => { const e = T.crea(s, { nivel: 2 }), j = e.jug[0], q = e.inq, t = tramo(e, 10); e.suc = []; e.calla = 999; e.dir.calma = 0; Object.assign(j, { x: t.x, z: t.z, xa: t.x, za: t.z, giro: t.a, linterna: luz }); Object.assign(q, { x: t.x2, z: t.z2, giro: t.a + Math.PI, est: "ronda", fuera: false, t: 1, meta: -1, ve: 0 }); q.espera = 99; e.dir.calma = 0; return { e, j, q, t }; };
test("el Farolero: si ve tu luz apaga la suya; sin luz y a diez metros no te ve", () => {
  const con = tunel(1), visto = []; for (let i = 0; i < 90; i++) { T.paso(con.e, [{ giro: con.t.a }]); for (const v of con.e.ev) visto.push(v[0]); } assert.ok(visto.includes("apaga")); assert.equal(con.q.est, "acecha");
  const sin = tunel(0), nadie = []; for (let i = 0; i < 90; i++) { T.paso(sin.e, [{ giro: sin.t.a }]); for (const v of sin.e.ev) nadie.push(v[0]); } assert.ok(!nadie.includes("apaga") && !nadie.includes("ve"), nadie.join());
});
test("el Farolero: una bengala lo deja mirándola, y mientras tanto no atrapa", () => {
  const { e, j, q, t } = tunel(0); e.latas.push({ x: t.x2, y: 0.03, z: t.z2, vx: 0, vy: 0, vz: 0, k: 0, t0: e.t, t: 1, n: 1, fin: 1 }); let em = 0;
  for (let i = 0; i < 60 * 8; i++) { T.paso(e, [{ giro: t.a }]); if (e.ev.some(v => v[0] === "embobado")) em++; } assert.equal(em, 1); assert.ok(q.bobo > 0); assert.ok(!j.caido); assert.ok(Math.hypot(q.x - t.x2, q.z - t.z2) < 2);
});
test("túneles: el vapor tapa la vista, y cerrar una llave apaga el de su lado", () => {
  const e = T.crea(9, { nivel: 2 }), V = e.mapa.vapor, i = 0, v = V[i]; let u = 0; while (T.nube(e, i) < 0.99 && u++ < 900) e.t += 1 / 60; assert.ok(T.nube(e, i) > 0.99);
  assert.ok(T.tapa(e, v.x - 3, v.z, v.x + 3, v.z)); e.tab[v.sec] = 1; for (let k = 0; k < V.length; k++) if (V[k].sec === v.sec) assert.equal(T.nube(e, k), 0);
});
test("túneles: en el casillero, los ojos cerrados no brillan y abiertos sí", () => {
  let cerrados = 0, abiertos = 0; for (let s = 0; s < 3; s++) for (const cierra of [true, false]) {
    const e = T.crea(500 + s, { nivel: 2 }), j = e.jug[0], q = e.inq, i = 3 + s, o = e.mapa.casilleros[i]; e.suc = []; Object.assign(j, { x: o.x, z: o.z, dentro: i, entro: -99, aliento: 1 }); T.paso(e, [nada]);
    const d = M.distancias(e.libreInq, M.cerca(e.libreInq, Math.floor(o.fx / CEL), Math.floor(o.fz / CEL), 4)), c = d.findIndex(x => Math.abs(x * CEL - 7) < 0.3), [x, z] = centro(c); Object.assign(q, { fuera: false, x, z, est: "investiga", t: 0, duda: 0, meta: -1, ve: 0, sosp: { x: o.fx, z: o.fz, que: "casillero", t: 0 } });
    let como = ""; for (let k = 0; k < 60 * 60 && !como && !q.fuera; k++) { T.paso(e, [{ giro: 0, aguanta: cierra && Math.hypot(q.x - o.x, q.z - o.z) < 9 && !j.sinAire }]); for (const v of e.ev) if (v[0] === "atrapa") como = v[2]; } if (como) cierra ? cerrados++ : abiertos++; }
  assert.equal(cerrados, 0); assert.ok(abiertos >= 2, `abiertos: ${abiertos} de 3`);
});

/* ---------- piscinas ---------- */
test("piscinas: cada bomba sube el agua, y con la tercera se abre la salida", () => {
  const e = T.crea(9, { nivel: 3 }), n = [e.agua]; e.dir.calma = 9999; for (let i = 0; i < 3; i++) { e.tab[i] = 1; for (let k = 0; k < 60 * 20; k++) T.paso(e, [nada]); n.push(e.agua); } assert.ok(n[0] < 0 && n[0] < n[1] && n[1] < n[2] && n[2] < n[3] && n[3] > 0.2, n.join());
});
function enAgua(s) { const e = T.crea(s, { nivel: 3 }), m = e.mapa, j = e.jug[0], anda = M.camina(m.s, m.muebles, 2); e.suc = []; const c = anda.findIndex((v, i) => { if (!v) return false; const [x, z] = centro(i); return [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].every(([a, b]) => T.cuantaAgua(e, x + a, z + b) > 0.05); }); assert.ok(c >= 0); const [x, z] = centro(c); Object.assign(j, { x, z, xa: x, za: z }); for (let i = 0; i < 90; i++) T.paso(e, [nada]); return { e, j, q: e.inq, x, z }; }
test("el Bañista: quieto se para debajo de ti y se va; si te mueves, te atrapa", () => {
  for (const mueve of [false, true]) { const { e, j, q, x, z } = enAgua(9), dicho = []; e.dir.calma = 0; Object.assign(q, { fuera: false, x: x + 1.2, z, est: "busca", t: 0, meta: -1, vueltas: 0, oido: 0, cas: -1 });
    let como = "", bajo = 0; for (let k = 0; k < 60 * 12 && !como && q.est !== "lejos"; k++) { T.paso(e, [{ giro: 0, az: mueve && bajo > 40 ? -1 : 0 }]); if (bajo) bajo++; for (const v of e.ev) { dicho.push(v[0]); if (v[0] === "debajo") bajo = 1; if (v[0] === "atrapa") como = v[2]; } }
    assert.ok(dicho.includes("debajo"), dicho.join()); if (mueve) assert.ok(como === "movio" || como.startsWith("alcanza"), como); else { assert.equal(como, ""); assert.ok(dicho.includes("desiste")); } }
});
test("el Bañista: correr en el agua lo llama, y por el borde seco no te siente", () => {
  const { e, j, q, x, z } = enAgua(9); e.dir.calma = 0; let c = -1; for (let i = 0; i < e.pisaInq.length && c < 0; i++) if (e.pisaInq[i]) { const [a, b] = centro(i), d = Math.hypot(a - x, b - z); if (d > 5 && d < 6) c = i; } assert.ok(c >= 0); const [a, b] = centro(c); Object.assign(q, { fuera: false, x: a, z: b, est: "ronda", t: 0, meta: -1 });
  let oyo = 0; for (let k = 0; k < 90 && !oyo; k++) { T.paso(e, [{ giro: 0, az: k % 40 < 20 ? 1 : -1, corre: true }]); oyo += e.ev.filter(v => v[0] === "oyo" || v[0] === "ve").length; } assert.ok(oyo);
  const s = T.crea(9, { nivel: 3 }), k = s.jug[0]; s.suc = []; const seco = M.camina(s.mapa.s, s.mapa.muebles, 2).findIndex((v, i) => v && T.cuantaAgua(s, ...centro(i)) === 0); [k.x, k.z] = centro(seco); T.paso(s, [{ giro: 0, az: 1, corre: true }]); assert.equal(k.ola || 0, 0);
});

/* ---------- en grupo, textos, sonidos y la sala ---------- */
for (const nv of [2, 3]) test(`nivel ${nv}: en grupo todos ven el mismo final aunque se pierdan paquetes`, () => {
  const mapa = M.genera(3, nv); let az = 22, t = 0; const azar = () => (az = (az * 16807) % 2147483647) / 2147483647, P = [0, 1].map(k => { const e = T.crea(3, { n: 2, yo: k, mapa, nivel: nv }); return { e, r: Red(e, k + 1), b: robot(e, k, 0.6, true), in: [] }; });
  while (t < 60 * 60 * 15 && P.some(p => !p.e.fin)) { t++; P.forEach((p, k) => { while (p.in.length && p.in[0][0] <= t) { const m = p.in.shift(); p.r.entra(m[1], JSON.parse(m[2])); } const en = []; en[k] = p.b(); T.paso(p.e, en); p.r.anota(); p.r.recoge(); if ((t + k) % 4 === 0 && azar() > 0.12) P[1 - k].in.push([t + 3 + (azar() * 5 | 0), k, JSON.stringify(p.r.sale())]); }); }
  const f = p => [p.e.fin, p.e.tab.join(""), p.e.llevan, p.e.fus.join(""), p.e.jug.map(j => j.fuera ? "F" : j.vivo ? "v" : "x").join("")].join(" "); assert.ok(P[0].e.fin); assert.equal(f(P[0]), f(P[1])); if (nv === 3) assert.ok(Math.abs(P[0].e.agua - P[1].e.agua) < 0.02);
});
test("cada nivel tiene sus textos: hojas, avisos y por qué te atrapó", async () => {
  const X = await carga("textos.js"); assert.equal(X.TOTAL, 21); assert.equal(X.LLAMADAS.length, 6);
  for (const nv of [1, 2, 3]) { const n = X.NIVELES[nv]; assert.ok(n.nombre && n.lema && n.sale && n.queda && n.cosa.length === 2); for (let i = 0; i < 7; i++) assert.ok(X.texto((nv - 1) * 10 + i), `sin hoja ${nv}/${i}`); assert.deepEqual(Object.keys(n.avisos).filter(k => !n.avisos[k] && k !== "sinAire"), []); }
  const causas = nv => new Set([...fs.readFileSync(R + (nv === 2 ? "farolero.js" : "banista.js"), "utf8").matchAll(/atrapa\(est, \w+, ([^;]+)\);/g)].flatMap(m => [...m[1].matchAll(/(?<!=== )"(\w+)"/g)].map(x => x[1])));
  for (const nv of [2, 3]) { const c = causas(nv); assert.ok(c.size > 1); for (const k of c) assert.ok((X.porque(k, nv) || "").length > 10, `nivel ${nv}: sin explicación para «${k}»`); }
});
test("cada sonido de abajo existe en la grabación", async () => {
  const { OTRO } = await carga("sonido.js"), h = JSON.parse(fs.readFileSync(A + "hondo.json", "utf8")), arriba = JSON.parse(fs.readFileSync(A + "efectos.json", "utf8")), hay = n => h[n] || arriba[n];
  for (const nv of [2, 3]) for (const [k, v] of Object.entries(OTRO[nv])) { if (v === "") continue; if (Array.isArray(v)) for (let i = 0; i < v[1]; i++) assert.ok(hay(v[0] + i), `${k}: falta ${v[0]}${i}`); else assert.ok(hay(v), `${k}: falta ${v}`); }
  const fuente = fs.readFileSync(path.join(__dirname, "../src/trastienda/sonido.js"), "utf8"), usados = [...fuente.matchAll(/(?:suena|fijo|l)\("([a-z_A-Z0-9]+)"/g)].map(m => m[1]); for (const n of usados) if (n !== "nora") assert.ok(hay(n) || OTRO[2][n] || OTRO[3][n], "no existe: " + n);
});
test("la sala reparte el nivel que eligió quien la abrió; una sala de antes son las oficinas", () => {
  const src = fs.readFileSync(path.join(__dirname, "../src/juegos/motor.js"), "utf8").replace(/^export /gm, "").replace(/^import .*$/gm, ""), i = src.indexOf("const TS_NIVELES"), j = src.indexOf("function redTrastienda"), c = {}; vm.runInNewContext(src.slice(i, j) + ";this.f = nivelTrastienda;", c);
  assert.deepEqual(["puertas", "oficinas", "tuneles", "piscinas", undefined, "otro"].map(v => c.f({ variante: v })), [0, 1, 2, 3, 1, 1]);
  assert.match(fs.readFileSync(path.join(__dirname, "../src/juegos/trastienda.js"), "utf8"), /nivel: est\.nivel/);
});
