/* Trastienda, los niveles 6 (el hospital: escapar del Camillero) y 7 (el
   supermercado: encerrar y congelar a la Rastrera). */
const test = require("node:test"), assert = require("node:assert"), path = require("node:path"), fs = require("node:fs");
const R = path.join(__dirname, "../../juegos/trastienda/motor/"), M = require(R + "mapa.js"), T = require(R + "motor.js"), Red = require(R + "red.js"), H = require(R + "hospital.js"), S = require(R + "super.js"), { CEL } = M;
const carga = async f => { const r = await require("esbuild").build({ entryPoints: [path.join(__dirname, "../src/trastienda/" + f)], bundle: true, format: "cjs", write: false }), m = { exports: {} }; new Function("module", "exports", "require", r.outputFiles[0].text)(m, m.exports, require); return m.exports; };
const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]], pon = (j, x, z, giro = 0) => Object.assign(j, { x, z, xa: x, za: z, giro, vx: 0, vz: 0, dist: null, rx: x, rz: z });
const corre = (e, s, f = () => ({}), para = () => false) => { const ev = []; for (let i = 0; i < s * 60 && !e.fin; i++) { T.paso(e, [{ giro: e.jug[0].giro, ...f(e, i) }]); ev.push(...e.ev.map(x => x.slice())); if (para(e)) break; } return ev; };
const hay = (ev, que) => ev.filter(x => (x[0] === "pasa" ? x[1] : x[0] === "hace" ? x[2] : x[0]) === que);
const juega = (e, robots, seg) => { const ev = []; for (let i = 0; i < seg * 60 && !e.fin; i++) { T.paso(e, robots.map(b => b())); ev.push(...e.ev.map(x => x.slice())); } return ev; };

/* ---------- el hospital ---------- */
test("hospital: el camino llega a urgencias, y los letreros derechos lo siguen", () => {
  for (let s = 1; s <= 12; s++) {
    const m = M.genera(s, 6), anda = M.camina(m.s, m.muebles.filter(q => !q.mio), 2), c = q => M.cerca(anda, Math.floor(q.x / CEL), Math.floor(q.z / CEL), 6), d = M.distancias(anda, c(m.salida));
    assert.ok(d[c(m.inicio)] > 0, `semilla ${s}: no se llega`); assert.equal(m.cortes.length, 3); assert.equal(m.tableros.length, 0); assert.ok(m.tumbables.length > 10); assert.ok(m.desvios.length >= 3);
    for (const o of m.letreros) { const g = (o.d + (o.hacia === 1 ? 1 : o.hacia === -1 ? 3 : 0)) % 4; assert.equal(m.dirs[o.i] === g, !o.miente, `semilla ${s}, letrero ${o.i}`); }
    m.cortes.forEach((q, i) => i && assert.ok(q.i > m.cortes[i - 1].i)); assert.equal(JSON.stringify(m.ruta), JSON.stringify(M.genera(s, 6).ruta), "la misma semilla da otro lugar");
  }
});
test("hospital: la alarma suena sola, y quedarse quieto termina en la camilla", () => {
  const e = T.crea(4, { nivel: 6 }), ev = corre(e, 60, () => ({}), x => x.jug[0].vidas < 3); assert.ok(hay(ev, "alarma").length && hay(ev, "sale").length); assert.deepEqual(hay(ev, "atrapa")[0].slice(1, 3), [0, "camilla"]);
  const ev2 = corre(e, 5); assert.ok(hay(ev2, "vuelve").length); assert.ok(!e.fin); assert.ok(e.jug[0].vivo);
});
test("hospital: lo que botas lo frena, y un cortafuego cerrado lo demora hasta que lo rompe", () => {
  const tarda = cerrada => { const e = T.crea(9, { nivel: 6 }), c = e.mapa.cortes[0], D = DIR[c.d], q = e.inq, j = e.jug[0], p = e.mapa.ruta[c.i + 5]; pon(j, p.x, p.z); e.hos.alarma = 0.01; e.hos.hito = 1; e.dir.calma = 0; q.salio = 1; q.fuera = false; q.est = "viene"; q.x = q.xa = c.x - D[0] * 3; q.z = q.za = c.z - D[1] * 3; q.t = 3; pon(j, c.x + D[0] * 1.1, c.z + D[1] * 1.1, Math.atan2(D[0], D[1]));
    q.x = q.xa = e.mapa.ruta[1].x; q.z = q.za = e.mapa.ruta[1].z; const ev = cerrada ? corre(e, 2.5, () => ({ usa: true })) : []; if (cerrada) { assert.ok(hay(ev, "cierra").length, "no se cerró"); assert.equal(e.hos.cor[0], 1); } Object.assign(q, { est: "viene", fuera: false, t: 3, v: 0, x: c.x - D[0] * 3, z: c.z - D[1] * 3 }); pon(j, p.x, p.z); const t0 = e.t; ev.push(...corre(e, 40, () => ({}), x => (x.inq.x - c.x) * D[0] + (x.inq.z - c.z) * D[1] > 0.5)); if (cerrada) { assert.ok(hay(ev, "golpe").length >= 2); assert.equal(hay(ev, "rompe").length, 1); } return e.t - t0; };
  const libre = tarda(false), con = tarda(true); assert.ok(con > libre + 4, `con la puerta tardó ${con.toFixed(1)} s y sin ella ${libre.toFixed(1)}`);
  let choques = 0; for (let s = 1; s <= 3; s++) { const e = T.crea(s, { nivel: 6 }); choques += hay(juega(e, [H.robot(e, 0, 0.8, -1)], 400), "choca").length; } assert.ok(choques >= 3);
});
test("hospital: jugando con cuidado se sale; corriendo sin pensar, casi nunca", () => {
  let bien = 0, mal = 0; for (let s = 21; s <= 26; s++) { let e = T.crea(s, { nivel: 6 }); juega(e, [H.robot(e, 0, 0.8, -1)], 500); bien += e.fin === "sale"; e = T.crea(s, { nivel: 6 }); juega(e, [H.robot(e, 0, 0, -1)], 500); mal += e.fin === "sale"; }
  assert.ok(bien >= 5, `ganó ${bien} de 6`); assert.ok(mal <= 3, `ganó ${mal} de 6 sin usar nada`);
});

/* ---------- el supermercado ---------- */
const enTrampa = (e, k = 0) => { const c = e.mapa.camaras[k], q = e.inq, o = c.mandos[0]; q.fuera = false; q.est = "ronda"; q.t = 5; q.x = q.xa = c.x; q.z = q.za = c.z; e.dir.calma = 0; pon(e.jug[0], o.fx, o.fz, Math.atan2(o.fx - o.x, o.fz - o.z)); };
const baja = (e, k = 0) => (_, i) => { const c = e.mapa.camaras[k], q = e.inq; if (q.est !== "encerrada" && e.sup.cam[k].st < 2) Object.assign(q, { est: "husmea", t: 0, fuera: false, x: c.x, z: c.z }); return { usa: i > 2 && i < 12 }; };
test("supermercado: hay cámaras con palanca por los dos lados, y a todo se llega caminando", () => {
  for (let s = 1; s <= 10; s++) { const m = M.genera(s, 7), anda = M.camina(m.s, m.muebles, 2), c = (x, z) => M.cerca(anda, Math.floor(x / CEL), Math.floor(z / CEL), 4), d = M.distancias(anda, c(m.inicio.x, m.inicio.z)); assert.ok(m.camaras.length >= 3); assert.ok(m.neveras.some(q => q.que)); assert.ok(m.mojado.length >= 5 && m.mojado.length <= 12, "caben doce en la pantalla"); for (const k of m.camaras) for (const o of k.mandos) assert.ok(d[c(o.fx, o.fz)] >= 0, `semilla ${s}: no se llega a una palanca`); for (const n of m.neveras) assert.ok(d[c(n.fx, n.fz)] >= 0); assert.ok(d[c(m.salida.x, m.salida.z)] >= 0); }
});
test("supermercado: sigue tus pisadas, y el piso mojado las corta", () => {
  const e = T.crea(3, { nivel: 7 }), j = e.jug[0]; corre(e, 3, () => ({ giro: j.giro, z: 1, az: -1 })); assert.ok(e.sup.ras.length >= 3, "no dejó pisadas"); const n = e.sup.ras.length, o = e.mapa.mojado[0]; pon(j, o.x, o.z); corre(e, 0.2); assert.ok(j.limpio > e.t); pon(j, o.x + o.a + 0.4, o.z); const n2 = e.sup.ras.length; corre(e, 1.5, () => ({ giro: -Math.PI / 2, z: 1, az: -1 })); assert.ok(e.sup.ras.length <= n2, "con las suelas mojadas marcó igual"); assert.ok(n2 >= n - 1);
});
test("supermercado: caer en la cámara no basta, hay que sostener el frío; si se suelta, rompe la cortina", () => {
  const e = T.crea(5, { nivel: 7 }); enTrampa(e); let ev = corre(e, 1.5, baja(e)); assert.ok(hay(ev, "cortina").length && hay(ev, "encierra").length); assert.equal(e.inq.est, "encerrada"); ev = corre(e, 40, () => ({}), x => x.sup.cam[0].st === 3); assert.equal(hay(ev, "revienta").length, 1); assert.equal(e.sup.presas, 0);
  const f = T.crea(5, { nivel: 7 }); enTrampa(f); corre(f, 1.5, baja(f)); ev = corre(f, 30, () => ({ usa: true }), x => x.sup.presas); assert.equal(hay(ev, "hiela").length, 1); assert.equal(f.sup.cam[0].st, 2); assert.ok(!f.fin, "con una no se abre"); ev = corre(f, 40, () => ({}), x => x.sup.madre); assert.ok(hay(ev, "madre").length);
  enTrampa(f, 1); corre(f, 1.5, baja(f, 1)); corre(f, 40, () => ({ usa: true })); assert.equal(f.sup.presas, 2); assert.equal(f.fin, "sale");
});
test("supermercado: una cortina que cae vacía se vuelve a abrir, y las puertas de calle no ceden", () => {
  const e = T.crea(6, { nivel: 7 }), o = e.mapa.camaras[2].mandos[1]; pon(e.jug[0], o.fx, o.fz, Math.atan2(o.fx - o.x, o.fz - o.z)); let ev = corre(e, 1, (_, i) => ({ usa: i > 2 && i < 12 })); assert.equal(e.sup.cam[2].st, 1); assert.ok(e.topes.length === 2); ev = corre(e, 15, () => ({}), x => !x.sup.cam[2].st); assert.ok(hay(ev, "abre").length); assert.equal(e.topes.length, 0);
  const s = e.mapa.salida, G = M.GIROS[s.g]; pon(e.jug[0], s.x + G[0] * 0.8, s.z + G[1] * 0.8, Math.atan2(G[0], G[1])); ev = corre(e, 1, (_, i) => ({ usa: i > 2 && i < 12 })); assert.ok(hay(ev, "cerradas").length); assert.ok(!e.jug[0].fuera);
});
test("supermercado: quien juega con cuidado las encierra a las dos", () => {
  let g = 0; for (let s = 31; s <= 34; s++) { const e = T.crea(s, { nivel: 7 }); juega(e, [S.robot(e, 0, 0.7, -1)], 900); g += e.fin === "sale" && e.sup.presas === 2; } assert.ok(g >= 3, `ganó ${g} de 4`);
});

/* ---------- los dos ---------- */
for (const [nv, X] of [[6, H], [7, S]]) test(`nivel ${nv}: en grupo todos ven el mismo final aunque se pierdan paquetes`, () => {
  const mapa = M.genera(3, nv); let az = 22, t = 0; const azar = () => (az = (az * 16807) % 2147483647) / 2147483647, P = [0, 1].map(k => { const e = T.crea(3, { n: 2, yo: k, mapa, nivel: nv }); return { e, r: Red(e, k + 1), b: X.robot(e, k, 0.7, -1), in: [] }; });
  while (t < 60 * 60 * 15 && P.some(p => !p.e.fin)) { t++; P.forEach((p, k) => { while (p.in.length && p.in[0][0] <= t) { const m = p.in.shift(); p.r.entra(m[1], JSON.parse(m[2])); } const en = []; en[k] = p.b(); T.paso(p.e, en); p.r.anota(); p.r.recoge(); if ((t + k) % 4 === 0 && azar() > 0.12) P[1 - k].in.push([t + 3 + (azar() * 5 | 0), k, JSON.stringify(p.r.sale())]); }); }
  const f = p => [p.e.fin, p.e.jug.map(j => j.fuera ? "F" : j.vivo ? "v" : "x").join(""), p.e.sup ? p.e.sup.presas : p.e.hos.hito].join(" "); assert.ok(P[0].e.fin); assert.equal(f(P[0]), f(P[1]));
});
test("los dos niveles tienen sus textos, y ninguna explicación falta", async () => {
  const X = await carga("textos.js");
  for (const nv of [6, 7]) {
    const n = X.NIVELES[nv], e = T.crea(3, { nivel: nv }); assert.ok(n.nombre && n.lema && n.sale && n.queda && n.cosa.length === 2 && n.de); for (let i = 0; i < 7; i++) assert.ok(X.texto(nv * 10 + i), `sin hoja ${nv}/${i}`); assert.ok(X.esNota(nv * 10 + 3)); assert.ok(!X.esNota(X.ORDEN));
    assert.ok(n.pista(e).length > 10); assert.equal(n.hechos(e), 0); assert.ok(n.resumen(e).every(a => a.length === 2)); assert.ok(X.REGLAS[nv].length); n.barra(e, e.jug[0]);
    const fu = fs.readFileSync(R + (nv === 6 ? "hospital.js" : "super.js"), "utf8"), c = nv === 6 ? ["camilla", "sinaire", "ciego"] : ["bestia", "quieto", "adentro"]; for (const k of c) { assert.ok(fu.includes(`"${k}"`)); assert.ok((X.porque(k, nv) || "").length > 10, "sin explicación: " + k); }
    const usa = [...fu.matchAll(/prueba\("(\w+)"/g)].map(m => m[1]); for (const k of usa) assert.ok(n.usa[k], "sin letrero para usar: " + k);
  }
});
test("cada sonido de los dos niveles existe en su grabación", async () => {
  const A = path.join(__dirname, "../../juegos/trastienda/audio/"), lee = n => JSON.parse(fs.readFileSync(A + n + ".json", "utf8")), f = lee("fondo"), a = lee("efectos"), { OTRO } = await carga("sonido.js"), hay = n => f[n] || a[n];
  for (const nv of [6, 7]) for (const [k, v] of Object.entries(OTRO[nv])) if (Array.isArray(v)) for (let i = 0; i < v[1]; i++) assert.ok(hay(v[0] + i), `${k}: falta ${v[0]}${i}`); else assert.ok(hay(v), `${k}: falta ${v}`);
  const src = fs.readFileSync(path.join(__dirname, "../src/trastienda/fondo/sonido.js"), "utf8"); for (const [, n] of src.matchAll(/(?:suena|fijo)\("([a-z_A-Z0-9]+)"/g)) assert.ok(hay(n) || OTRO[6][n] || OTRO[7][n], "no existe: " + n); for (const [, n, k] of src.matchAll(/elige\("(\w+)", (\d)\)/g)) for (let i = 0; i < +k; i++) assert.ok(hay(n + i), "no existe: " + n + i);
});
test("cada mueble y cada parte de los monstruos que se pinta viene en su archivo", () => {
  const mod = n => JSON.parse(fs.readFileSync(path.join(__dirname, "../../juegos/trastienda/mod/" + n + ".json"), "utf8")), p = { ...mod("piezas").piezas, ...mod("piezas_fondo").piezas };
  for (const f of ["hospital.js", "super.js", "mundo.js"]) for (const [, n] of fs.readFileSync(path.join(__dirname, "../src/trastienda/fondo/", f), "utf8").matchAll(/(?:pon|suelta)\("(\w+)"/g)) assert.ok(p[n], "falta la pieza " + n);
});

test("en celular cada nivel nombra sus botones, y los que no sirven se van", () => {
  const f = fs.readFileSync(path.join(__dirname, "../src/trastienda/control.js"), "utf8"), T = new Function("return " + /TIRA = (\[[^\]]*\])/.exec(f)[1])();
  assert.equal(T[6], null); assert.match(T[7], /carne/); assert.match(f, /bot\.aguanta\.hidden = !m/); // sin esto los niveles 6 y 7 no abrían con pantalla táctil
});

test("hospital: el Camillero no cruza una puerta cerrada en toda una partida", () => {
  for (const s of [2, 5]) { const e = T.crea(s, { nivel: 6 }), r = H.robot(e, 0, 0.8), m = e.mapa, DD = [[1, 0], [0, 1], [-1, 0], [0, -1]]; let cerradas = 0;
    const lado = c => (e.inq.x - c.x) * DD[c.d][0] + (e.inq.z - c.z) * DD[c.d][1];
    while (!e.fin && e.t < 400) { const antes = m.cortes.map(lado), cor = [...e.hos.cor]; T.paso(e, [r()]); m.cortes.forEach((c, i) => { if (cor[i] === 1 && e.hos.cor[i] === 1 && Math.hypot(e.inq.x - c.x, e.inq.z - c.z) < 2.2 && !e.inq.fuera) { cerradas++; assert.ok(!(antes[i] < 0 && lado(c) > 0), `semilla ${s}, puerta ${i}`); } }); }
    assert.ok(cerradas > 0); }
});
