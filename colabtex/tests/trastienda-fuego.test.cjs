/* Trastienda, nivel 2: traer la llama del fogón a la caldera (motor/fuego.js). */
const test = require("node:test"), assert = require("node:assert"), path = require("node:path");
const R = path.join(__dirname, "../../juegos/trastienda/motor/"), M = require(R + "mapa.js"), T = require(R + "motor.js"), Red = require(R + "red.js"), robot = require(R + "robot.js"), { CEL } = M, Fu = T.Fuego, K = Fu.K;
const mapas = {}, nueva = (s = 13, o = {}) => { const e = T.crea(s, { nivel: 2, mapa: mapas[s] || (mapas[s] = M.genera(s, 2)), ...o }); e.suc = []; return e; };
// Anda `n` pasos con él lejos (salvo `con`). Devuelve lo que pasó.
const corre = (e, n, en = {}, con) => { const v = []; for (let i = 0; i < n; i++) { if (!con) { e.inq.fuera = true; e.inq.est = "lejos"; e.dir.calma = 1e9; } T.paso(e, [{ giro: e.jug[0].giro, alza: e.jug[0].alza, ...en }]); v.push(...e.ev); } return v; };
const frente = (e, o, al = 0) => { const j = e.jug[0]; Object.assign(j, { x: o.fx, z: o.fz, xa: o.fx, za: o.fz, vx: 0, vz: 0, giro: Math.atan2(o.fx - o.x, o.fz - o.z), alza: al }); corre(e, 2); };
const toma = (s, o) => { const e = nueva(s, o); frente(e, e.mapa.fuego.fogon); corre(e, 90, { usa: true }); corre(e, 2); assert.ok(Fu.llama(e, 0), "no se pudo tomar el farol"); return e; };
const que = v => v.filter(k => k[0] === "farol").map(k => k[1]);
// Un sitio despejado, lejos de toda nube y de lo que se puede usar
const claro = e => { const F = e.mapa.fuego, lejos = (o, d, x, z) => Math.hypot(o.x - x, o.z - z) > d; for (const q of e.mapa.salas) if (q.c >= 0 && e.libreInq[q.c]) { const x = (q.c % M.N + 0.5) * CEL, z = ((q.c / M.N | 0) + 0.5) * CEL; if ([F.fogon, F.nido, F.caldera, ...F.mecheros, ...e.mapa.vapor, ...e.mapa.casilleros, ...e.mapa.cajones, ...e.mapa.sueltos, ...e.mapa.puertas].every(o => lejos(o, 2.2, x, z))) return { x, z, fx: x, fz: z }; } throw new Error("sin sitio"); };

test("el plano: el fogón queda lejos, se llega a todo, y tres caños guían", () => {
  for (let s = 200; s < 208; s++) {
    const m = M.genera(s, 2), F = m.fuego, anda = M.camina(m.s, m.muebles, 2), celda = o => M.cerca(anda, Math.floor(o.fx / CEL), Math.floor(o.fz / CEL), 7), d = M.distancias(anda, celda(F.caldera));
    for (const o of [F.fogon, F.nido, ...F.mecheros]) assert.ok(celda(o) >= 0 && d[celda(o)] >= 0, `semilla ${s}: no se llega`);
    assert.ok(d[celda(F.fogon)] * CEL > 40, `semilla ${s}: el fogón está a ${d[celda(F.fogon)] * CEL} m`); assert.equal(m.ductos.length, 3); assert.equal(m.tableros.length, 0); assert.ok(F.mecheros.length >= 4); assert.ok(!m.cajones.some(o => o.que === "fusible"));
    assert.ok(Math.hypot(F.caldera.x - m.salida.x, F.caldera.z - m.salida.z) < 12, "la caldera va junto a la compuerta");
  }
  for (const nv of [1, 3, 4, 5]) assert.ok(!M.genera(200, nv).fuego && !T.crea(200, { nivel: nv }).fue);
});
test("tapada se ahoga, destapada se repone, y apagada no enciende la caldera", () => {
  const e = toma(), j = e.jug[0], p = claro(e); Object.assign(j, { x: p.x, z: p.z }); corre(e, 1, { linterna: true }); corre(e, 1); assert.equal(j.linterna, 0);
  corre(e, 60 * 9); const v = e.fue.v; assert.ok(v < 0.55 && v > 0.4, "" + v); corre(e, 1, { linterna: true }); corre(e, 60 * 4); assert.ok(e.fue.v > 0.95);
  corre(e, 1, { linterna: true }); const a = corre(e, 60 * (K.tapada + 1)); assert.deepEqual(que(a), ["apaga"]); assert.equal(a.find(k => k[0] === "farol")[5], "ahoga"); assert.ok(!Fu.llama(e, 0) && Fu.lleva(e, 0));
  frente(e, e.mapa.fuego.caldera); assert.equal(T.objetivo(e, j).q, "fria"); corre(e, 240, { usa: true }); assert.equal(e.fue.e, "mano");
});
test("el vapor y el viento la apagan destapada, y tapada los aguanta", () => {
  const nube = abierta => { const e = toma(), j = e.jug[0], i = e.mapa.vapor.findIndex(v => e.libreInq[Math.floor(v.z / CEL) * M.N + Math.floor(v.x / CEL)]), v = e.mapa.vapor[i]; while (T.nube(e, i) < 0.99) e.t += 1 / 60; if (!abierta) { corre(e, 1, { linterna: true }); corre(e, 1); } Object.assign(j, { x: v.x, z: v.z }); return corre(e, 110).filter(k => k[0] === "farol"); };
  assert.equal(nube(true)[0][5], "vapor"); assert.deepEqual(nube(false), []);
  const e = toma(), j = e.jug[0]; let f = null; for (let i = 0; i < 60 * 8 && !f; i++) { const p = claro(e); j.x = p.x; j.z = p.z; f = corre(e, 1, { az: -1, corre: true }).find(k => k[0] === "farol"); } assert.equal(f && f[5], "viento");
});
test("se vuelve a encender en el fogón, en un mechero prendido o en una bengala que arda", () => {
  const apaga = e => { e.fue.v = 0.0001; e.jug[0].linterna = 0; corre(e, 2); assert.ok(!e.fue.l); };
  let e = toma(), F = e.mapa.fuego; apaga(e); frente(e, F.fogon); corre(e, 70, { usa: true }); assert.ok(Fu.llama(e, 0), "en el fogón"); corre(e, 2);
  frente(e, F.mecheros[0]); assert.equal(T.objetivo(e, e.jug[0]).q, "mechero"); corre(e, 60, { usa: true }); corre(e, 2); assert.ok(Fu.prendido(e, 0)); apaga(e); frente(e, F.mecheros[0]); corre(e, 70, { usa: true }); assert.ok(Fu.llama(e, 0), "en el mechero"); corre(e, 2);
  apaga(e); frente(e, F.mecheros[1]); corre(e, 90, { usa: true }); assert.ok(!e.fue.l, "un mechero apagado no sirve");
  const p = claro(e), j = e.jug[0]; Object.assign(j, { x: p.x, z: p.z, giro: 0, alza: -0.7 }); e.latas.push({ x: p.x, y: 0.03, z: p.z - 0.7, vx: 0, vy: 0, vz: 0, k: 0, t0: e.t, t: 1, n: 1, fin: 1 }); corre(e, 70, { usa: true }); assert.ok(Fu.llama(e, 0), "en la bengala");
});
test("encender la caldera: sube la presión, y recién ahí se suelta la compuerta", () => {
  const e = toma(), F = e.mapa.fuego; frente(e, F.caldera); corre(e, 60 * 2.6, { usa: true }); assert.equal(e.fue.e, "caldera"); assert.deepEqual(e.tab, [0, 0, 0]);
  corre(e, 60 * (K.presion - 2)); assert.deepEqual(e.tab, [0, 0, 0]); const v = corre(e, 60 * 3); assert.ok(v.some(k => k[0] === "suelta_puerta")); assert.deepEqual(e.tab, [1, 1, 1]); assert.equal(Fu.avance(e), 3);
});
test("si te atrapa con el farol se lo lleva, lo cuelga en su rincón y de ahí se le puede quitar", () => {
  const e = toma(), q = e.inq, j = e.jug[0], p = claro(e); Object.assign(j, { x: p.x, z: p.z }); Object.assign(q, { x: p.x + 0.3, z: p.z, est: "persigue", fuera: false, t: 0, presa: 0 }); let v = []; for (let i = 0; i < 60 * 30 && e.fue.e !== "nido"; i++) v.push(...corre(e, 1, {}, true)); assert.ok(v.some(k => k[0] === "atrapa")); assert.deepEqual(que(v), ["quita", "cuelga"]);
  while (j.caido > 0) corre(e, 1); frente(e, e.mapa.fuego.nido); v = corre(e, 120, { usa: true }); assert.deepEqual(que(v), ["roba"]); assert.ok(Fu.llama(e, 0));
});
test("un farol en el piso lo tienta: va y se lo lleva, aunque estés al lado", () => {
  const e = toma(), q = e.inq, j = e.jug[0], p = claro(e); Object.assign(j, { x: p.x, z: p.z, alza: -0.9 }); corre(e, 2); const d = corre(e, 50, { usa: true }); assert.deepEqual(que(d), ["deja"]); j.linterna = 0; Object.assign(j, { x: e.mapa.inicio.x, z: e.mapa.inicio.z });
  Object.assign(q, { x: e.mapa.fuego.nido.fx, z: e.mapa.fuego.nido.fz, est: "ronda", fuera: false, t: 0, meta: -1, sosp: null }); const f = e.fue, c = M.cerca(e.libreInq, Math.floor(f.x / CEL), Math.floor(f.z / CEL), 6); q.x = (c % M.N + 0.5) * CEL + 0.4; q.z = ((c / M.N | 0) + 0.5) * CEL; e.dir.calma = 0;
  const v = []; for (let i = 0; i < 60 * 20 && f.e === "piso"; i++) v.push(...corre(e, 1, {}, true)); assert.ok(v.some(k => k[0] === "tentado")); assert.ok(que(v).includes("quita"));
});
test("en grupo: el farol está en un solo lugar para todos, aunque se pierdan paquetes", () => {
  const mapa = M.genera(6, 2); let az = 31, t = 0, dif = 0, peor = 0; const azar = () => (az = (az * 16807) % 2147483647) / 2147483647, P = [0, 1].map(k => { const e = T.crea(6, { n: 2, yo: k, mapa, nivel: 2 }); return { e, r: Red(e, k + 1), b: robot(e, k, 0.6, true), in: [] }; });
  const f = p => { const u = p.e.fue; return [u.n, u.w, u.e, u.k, u.l, p.e.mech.join(".")].join(); };
  while (t < 60 * 60 * 10 && P.some(p => !p.e.fin)) { t++; P.forEach((p, k) => { while (p.in.length && p.in[0][0] <= t) { const m = p.in.shift(); p.r.entra(m[1], JSON.parse(m[2])); } const en = []; en[k] = p.b(); T.paso(p.e, en); p.r.anota(); p.r.recoge(); if ((t + k) % 4 === 0 && azar() > 0.15) P[1 - k].in.push([t + 3 + (azar() * 5 | 0), k, JSON.stringify(p.r.sale())]); }); dif = f(P[0]) === f(P[1]) ? 0 : dif + 1; peor = Math.max(peor, dif); }
  assert.ok(P[0].e.fue.n > 1); assert.equal(f(P[0]), f(P[1])); assert.ok(peor < 60, `no se pusieron de acuerdo en ${peor / 60} s`);
  // Dos lo toman a la vez: queda en manos de uno solo, el mismo para los dos
  const D = [0, 1].map(k => { const e = T.crea(6, { n: 2, yo: k, mapa, nivel: 2 }); Fu.hecho(e, e.jug[k], k, "farol", 0); return { e, r: Red(e, k + 9) }; }); for (let i = 0; i < 3; i++) { const s = D.map(p => JSON.parse(JSON.stringify(p.r.sale()))); D.forEach((p, k) => { p.r.entra(1 - k, s[1 - k]); p.r.recoge(); }); } assert.equal(D[0].e.fue.k, 0); assert.equal(D[1].e.fue.k, 0);
});
test("un paquete torcido no rompe el farol", () => {
  const e = toma(); for (const o of [null, [], [99], ["a"], [9, 0, 7, 0, 0, 0, 1, 1, 0, 0, ""], [9, 0, 1, 0, NaN, 0, 1, 1, 0, 0, ""], { length: 11 }]) Fu.recibe(e, 1, o, []); assert.ok(Fu.llama(e, 0));
});
