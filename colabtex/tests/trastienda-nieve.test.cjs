/* Trastienda, el nivel 7 (la cumbre: cobijarse bajo los pájaros). */
const test = require("node:test"), assert = require("node:assert"), path = require("node:path"), fs = require("node:fs");
const R = path.join(__dirname, "../../juegos/trastienda/motor/"), M = require(R + "mapa.js"), T = require(R + "motor.js"), Red = require(R + "red.js"), C = require(R + "nieve.js"), { CEL } = M;
const carga = async f => { const r = await require("esbuild").build({ entryPoints: [path.join(__dirname, "../src/trastienda/" + f)], bundle: true, format: "cjs", write: false }), m = { exports: {} }; new Function("module", "exports", "require", r.outputFiles[0].text)(m, m.exports, require); return m.exports; };
const pon = (j, x, z, giro = 0) => Object.assign(j, { x, z, xa: x, za: z, giro, vx: 0, vz: 0, dist: null, rx: x, rz: z });
const corre = (e, s, f = () => ({}), para = () => false) => { const ev = []; for (let i = 0; i < s * 60 && !e.fin; i++) { T.paso(e, [{ giro: e.jug[0].giro, alza: 0, ...f(e, i) }]); ev.push(...e.ev.map(x => x.slice())); if (para(e)) break; } return ev; };
const hay = (ev, que) => ev.filter(x => (x[0] === "pasa" ? x[1] : x[0] === "hace" ? x[2] : x[0]) === que);
const crea = (s = 4, o = {}) => T.crea(s, { nivel: 7, ...o });
// Deja a la persona delante de un pájaro, mirándolo, y sostiene «usar» hasta que pase algo.
const frente = (e, i) => { const a = e.nie.aves[i], g = a.g; pon(e.jug[0], a.x - Math.sin(g) * 1.3, a.z - Math.cos(g) * 1.3, g + Math.PI); };
const mete = (e, i) => { frente(e, i); return corre(e, 3, () => ({ usa: true }), x => x.jug[0].bajo >= 0 || x.inq.est === "atrapa"); };
const canta = e => e.mapa.aves.findIndex(a => a.t === "canta"), muda = e => e.mapa.aves.findIndex(a => a.t === "mudo");

test("cumbre: se llega a la puerta caminando, hay un pájaro que canta por tramo y todas las hojas son del nivel", () => {
  for (let s = 1; s <= 12; s++) {
    const m = M.genera(s, 7), c = q => M.cerca(m.libre, Math.floor(q.x / CEL), Math.floor(q.z / CEL), 6), d = M.distancias(m.libre, c(m.inicio));
    assert.ok(d[m.salida.c] > 0, `semilla ${s}: no se llega`); assert.equal(m.tableros.length, 0);
    const n = t => m.aves.filter(a => a.t === t).length; assert.deepEqual([n("canta"), n("mudo"), n("ronda")], [5, 4, 7]);
    assert.deepEqual(m.sueltos.filter(q => q.t === "nota").map(q => q.n).sort(), [70, 71, 72, 73, 74, 75, 76], `semilla ${s}`);
    assert.ok(m.alto(m.salida.x, m.salida.z) > m.alto(m.inicio.x, m.inicio.z) + 12, "la puerta tiene que estar arriba");
    assert.equal(JSON.stringify(m.ruta.pts), JSON.stringify(M.genera(s, 7).ruta.pts), "la misma semilla da otro lugar");
  }
});
test("cumbre: el viento avisa antes; a la intemperie congela, y se vuelve a la huella", () => {
  const e = crea(), ev = corre(e, 90, () => ({}), x => x.jug[0].vidas < 3), modos = hay(ev, "modo").map(x => x[2]);
  assert.deepEqual(modos.slice(0, 2), ["aviso", "blanco"]); assert.deepEqual(hay(ev, "atrapa")[0].slice(1, 3), [0, "frio"]);
  assert.ok(hay(corre(e, 6), "vuelve").length); assert.ok(e.jug[0].vivo && !e.fin); assert.equal(e.jug[0].frio, 0);
});
test("cumbre: debajo de uno que canta pasa el viento entero; debajo de uno callado, no", () => {
  const e = crea(), a = canta(e); mete(e, a); assert.equal(e.jug[0].bajo, a);
  const g = e.jug[0].bajoG + 1.6; corre(e, 60, () => ({ giro: g, alza: -0.5 }), x => x.nie.n === 1 && x.nie.modo === "calma"); assert.equal(e.nie.n, 1); assert.equal(e.jug[0].vidas, 3); assert.equal(e.jug[0].bajo, a); assert.ok(e.jug[0].frio < 0.05);
  corre(e, 0.5, (x, i) => ({ usa: i > 5 })); assert.equal(e.jug[0].bajo, -1, "no se puede salir");
  const f = crea(), ev = mete(f, muda(f)); assert.equal(f.jug[0].bajo, -1); assert.equal(hay(ev, "atrapa")[0][2], "mudo");
});
test("cumbre: mirarlo a los ojos termina mal; mirar para otro lado, no", () => {
  const e = crea(); mete(e, canta(e)); const g = e.jug[0].bajoG, ev = corre(e, 14, () => ({ giro: g, alza: 0 }), x => x.inq.est === "atrapa"); assert.equal((hay(ev, "atrapa")[0] || [])[2], "ojos"); assert.ok(e.jug[0].bajoT < 14);
  const f = crea(); mete(f, canta(f)); const h = f.jug[0].bajoG + 1.2; corre(f, 14, () => ({ giro: h, alza: 0 })); assert.equal(f.jug[0].vidas, 3); assert.equal(f.jug[0].vis, 0);
});
test("cumbre: la puerta no abre mientras quede viento por venir, y arriba se despeja", () => {
  const e = crea(), s = e.mapa.salida, a = Math.atan2(s.x - s.fx, s.z - s.fz) + Math.PI; pon(e.jug[0], s.fx, s.fz, a); e.nie.modo = "blanco"; e.nie.mt = 1;
  const ev = corre(e, 1, (x, i) => ({ giro: a, usa: i > 2 })); assert.ok(hay(ev, "helada").length); assert.ok(!e.jug[0].fuera);
  corre(e, 30, () => ({ giro: a }), x => x.nie.modo === "cima"); assert.equal(e.nie.modo, "cima"); corre(e, 12, () => ({ giro: a, usa: true })); assert.equal(e.fin, "sale");
});
test("cumbre: los de atrás solo se mueven cuando no se ve", () => {
  const e = crea(5), b = C.robot(e, 0, 0.9, -1); let movio = 0; for (let i = 0; i < 60 * 400 && !e.fin; i++) { const antes = e.nie.aves.map(a => a.u), modo = e.nie.modo; T.paso(e, [b()]); e.nie.aves.forEach((a, k) => { if (Math.abs(a.u - antes[k]) > 1e-9) { movio++; assert.ok(modo === "blanco" || e.nie.modo === "blanco", "se movió en " + modo); } }); }
  assert.equal(e.fin, "sale"); assert.ok(movio > 100);
});
test("cumbre: no es difícil: casi siempre se llega, con o sin cuidado", () => {
  const gana = (h, n) => { let g = 0; for (let s = 21; s < 21 + n; s++) { const e = crea(s), b = C.robot(e, 0, h, -1); for (let i = 0; i < 60 * 600 && !e.fin; i++) T.paso(e, [b()]); g += e.fin === "sale"; } return g; };
  const con = gana(0.8, 6), sin = gana(0.3, 6); assert.ok(con >= 5, `con cuidado ${con} de 6`); assert.ok(sin >= 3, `sin cuidado ${sin} de 6`);
});
test("cumbre: en grupo todos ven el mismo final aunque se pierdan paquetes", () => {
  const mapa = M.genera(3, 7); let az = 22, t = 0; const azar = () => (az = (az * 16807) % 2147483647) / 2147483647, P = [0, 1].map(k => { const e = T.crea(3, { n: 2, yo: k, mapa, nivel: 7 }); return { e, r: Red(e, k + 1), b: C.robot(e, k, 0.7, -1), in: [] }; });
  while (t < 60 * 60 * 15 && P.some(p => !p.e.fin)) { t++; P.forEach((p, k) => { while (p.in.length && p.in[0][0] <= t) { const m = p.in.shift(); p.r.entra(m[1], JSON.parse(m[2])); } const en = []; en[k] = p.b(); T.paso(p.e, en); p.r.anota(); p.r.recoge(); if ((t + k) % 4 === 0 && azar() > 0.12) P[1 - k].in.push([t + 3 + (azar() * 5 | 0), k, JSON.stringify(p.r.sale())]); }); }
  const f = p => [p.e.fin, p.e.jug.map(j => (j.fuera ? "F" : j.vivo ? "v" : "x")).join(""), p.e.nie.n].join(" "); assert.ok(P[0].e.fin); assert.equal(f(P[0]), f(P[1]));
});
test("cumbre: están sus textos, sus letreros y cada sonido que pide", async () => {
  const X = await carga("textos.js"), n = X.NIVELES[7], e = crea(3); assert.equal(X.NIVELES.length, 9); assert.ok(n.nombre && n.lema && n.sale && n.queda && n.cosa.length === 2 && X.REGLAS[7].length); for (let i = 0; i < 7; i++) assert.ok(X.texto(70 + i) && X.esNota(70 + i), "sin hoja " + i);
  assert.ok(n.pista(e).length > 10); assert.ok(n.resumen(e).every(a => a.length === 2)); for (const k of ["frio", "mudo", "ojos", "corre", "luz"]) assert.ok((X.porque(k, 7) || "").length > 10, "sin explicación: " + k);
  for (const [, k] of fs.readFileSync(R + "nieve.js", "utf8").matchAll(/prueba\("(\w+)"/g)) assert.ok(n.usa[k], "sin letrero para usar: " + k);
  const A = path.join(__dirname, "../../juegos/trastienda/audio/"), lee = q => JSON.parse(fs.readFileSync(A + q + ".json", "utf8")), a = { ...lee("efectos"), ...lee("nieve") }, { OTRO } = await carga("sonido.js");
  // Cada nombre que pide el código, y que ningún sonido apunte más allá del final de la tira
  const src = fs.readFileSync(path.join(__dirname, "../src/trastienda/nieve/sonido.js"), "utf8"); for (const [, q] of src.matchAll(/(?:suena|bucle|fijo)\("([a-z_A-Z0-9]+)"/g)) assert.ok(a[q] || OTRO[7][q], "no existe: " + q);
  const nv = lee("nieve"), fin = Math.max(...Object.values(nv).map(q => q[0] + q[1])), largo = fs.statSync(A + "nieve.mp3").size * 8 / 80000; assert.ok(!nv.l_cancion || Math.abs(largo - fin) < 1, `la tira dura ${largo.toFixed(1)} s y el índice llega a ${fin.toFixed(1)}`);
  for (const [k, v] of Object.entries(OTRO[7])) if (Array.isArray(v)) for (let i = 0; i < v[1]; i++) assert.ok(a[v[0] + i], `${k}: falta ${v[0]}${i}`); else assert.ok(a[v], `${k}: falta ${v}`);
});
test("cumbre: lo que se jugó cuando el supermercado era el 7 pasa al 8, una sola vez", async () => {
  const { corre: pasa, pasado } = await carga("trastienda/avance.js").catch(() => carga("avance.js")), m = { paso: 7, mejor: { solo7: { t: 90 }, solo6: { t: 80 } }, hojas: [60, 71] }, r = pasa(JSON.parse(JSON.stringify(m)));
  assert.deepEqual(r.mejor, { solo8: { t: 90 }, solo6: { t: 80 } }); assert.deepEqual(r.hojas, [60, 81]); assert.equal(pasado(r), 8); assert.ok(r.sin7); assert.deepEqual(pasa(JSON.parse(JSON.stringify(r))), r);
});
