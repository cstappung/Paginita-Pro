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
test("nuevo: los fusibles alcanzan, y cada archivador cerrado se puede abrir", () => {
  for (let s = 100; s < 108; s++) {
    const m = M.genera(s), anda = M.camina(m.s, m.muebles, 2), celda = (x, z) => M.cerca(anda, Math.floor(x / CEL), Math.floor(z / CEL), 7), d = M.distancias(anda, celda(m.inicio.x, m.inicio.z));
    const cu = q => m.cajones.filter(c => c.que === q).length; assert.equal(m.faltan.filter(Boolean).length, 2); assert.ok(cu("fusible") > 2, "sobran fusibles"); assert.ok(cu("lata") && cu("pila"));
    for (const c of m.cajones) { const k = celda(c.fx, c.fz); assert.ok(k >= 0 && d[k] >= 0, `semilla ${s}: archivador encerrado`); }
    assert.equal(m.sueltos.filter(o => o.t === "plano").length, 2);
  }
});
const quieto = s => { const e = T.crea(s); e.inq.fuera = true; e.dir.calma = 999; return e; };
test("nuevo: un tablero sin fusible no baja, y con fusible sí", () => {
  const e = quieto(7), i = e.mapa.faltan.findIndex(Boolean), t = e.mapa.tableros[i], j = e.jug[0], [gx, gz] = M.GIROS[t.g], ev = [];
  const da = s => { j.x = t.x + gx * 0.6; j.z = t.z + gz * 0.6; for (let k = 0; k < s * 60; k++) { T.paso(e, [{ giro: Math.atan2(gx, gz), alza: 0, usa: k > 2 }]); ev.push(...e.ev.map(v => v[0])); } T.paso(e, [{ giro: Math.atan2(gx, gz) }]); };
  da(5); assert.equal(e.tab[i], 0); assert.ok(ev.includes("falta")); e.llevan = 1; da(2); assert.equal(e.llevan, 0); assert.equal(e.fus[i], 1); da(6); assert.equal(e.tab[i], 1);
});
test("nuevo: entrar y salir del casillero toma tiempo, y corriendo se entra antes pero suena más", () => {
  const tarda = corre => {
    const e = quieto(5), o = e.mapa.casilleros[0], j = e.jug[0], [gx, gz] = M.GIROS[o.g], g = Math.atan2(gx, gz); j.x = o.fx; j.z = o.fz; j.giro = g; T.paso(e, [{ giro: g }]); if (corre) { j.vx = -gx * 4.5; j.vz = -gz * 4.5; j.v = 4.5; }
    let n = 0; while (j.dentro < 0 && n++ < 200) T.paso(e, [{ giro: g, usa: true, corre, az: corre ? -1 : 0 }]); assert.ok(j.dentro >= 0, "no entró"); for (let k = 0; k < 60; k++) T.paso(e, [{ giro: g }]);
    let m = 0; T.paso(e, [{ giro: j.giro, usa: true }]); while (j.tras > 0 && m++ < 200) T.paso(e, [{ giro: j.giro }]); assert.equal(j.dentro, -1); assert.ok(m > 40 && m < 80, `salir: ${m} pasos`); return n;
  }, a = tarda(false), b = tarda(true); assert.ok(a > 60 && a < 100, `entrar: ${a} pasos`); assert.ok(b < a, `corriendo: ${b}`);
});
test("nuevo: el aire se gasta corriendo, frena de a poco y vuelve al descansar", () => {
  const e = quieto(3), j = e.jug[0]; let B = null; for (const q of e.mapa.salas) for (let k = 0; k < 12; k++) { const a = k * 0.524, l = M.rayo(e.mapa.s, q.cx, q.cz, -Math.sin(a), -Math.cos(a), 40); if (!B || l > B.l) B = { l, x: q.cx, z: q.cz, a }; }
  const v = []; for (let k = 0; k < 60 * 14; k++) { if (k % 60 === 0) { j.x = B.x; j.z = B.z; } T.paso(e, [{ az: -1, giro: B.a, corre: true }]); if (k % 60 === 59) v.push(j.v); }
  assert.ok(Math.max(...v) > 4.2, `punta ${Math.max(...v)}`); assert.ok(j.aire < 0.2); assert.ok(v.at(-1) < Math.max(...v) - 0.6, "cansado se corre menos"); const y = j.aire; for (let k = 0; k < 60 * 13; k++) T.paso(e, [{ giro: B.a }]); assert.ok(j.aire > y + 0.6);
});
test("nuevo: una lata tirada suena donde cae, y sin latas no hay nada que tirar", () => {
  const e = quieto(3), j = e.jug[0], ev = []; j.latas = 1; const tira = () => { for (let k = 0; k < 150; k++) { T.paso(e, [{ giro: j.giro, lanza: k < 3 }]); ev.push(...e.ev.map(v => v.slice())); } };
  tira(); assert.equal(j.latas, 0); const c = ev.find(v => v[0] === "cae"); assert.ok(c, "no cayó"); tira(); assert.ok(ev.some(v => v[0] === "sinlata")); assert.equal(ev.filter(v => v[0] === "lanza").length, 1);
});
test("la luz calculada: nada negro donde hay tubos ni valores rotos", async () => {
  const esbuild = require("esbuild"), r = await esbuild.build({ entryPoints: [path.join(__dirname, "../src/trastienda/luz-calculo.js")], bundle: true, format: "cjs", write: false, logLevel: "error" }), mod = { exports: {} };
  new Function("module", "exports", r.outputFiles[0].text)(mod, mod.exports); const L = mod.exports, m = M.genera(3), P = L.prepara(m, L.tiras(m)), D = new Float32Array(P.T * 4); L.marcaTubos(P); L.directa(P, 0, 1, D);
  assert.ok(D.every(v => Number.isFinite(v) && v >= 0)); const luz = (x, z) => { const i = Math.floor(z / CEL) * N + Math.floor(x / CEL); return D[i * 4] + D[i * 4 + 1] + D[i * 4 + 2] + D[i * 4 + 3]; };
  let n = 0; for (const t of m.tubos) if (t.vive && !m.muebles.some(q => Math.abs(q.x - t.x) < q.hx + 0.3 && Math.abs(q.z - t.z) < q.hz + 0.3)) { n++; assert.ok(luz(t.x, t.z) > 0.15, `piso negro bajo el tubo ${t.x},${t.z}: ${luz(t.x, t.z)}`); } assert.ok(n > 40);
});

/* ---------- la sala ---------- */
const vmT = require("node:vm"), fsT = require("node:fs"), pathT = require("node:path");
const motorSala = () => {
  const c = vmT.createContext({ console, globalThis: null }); c.globalThis = c;
  vmT.runInContext(fsT.readFileSync(pathT.join(__dirname, "../src/juegos/motor.js"), "utf8").replace(/\bexport\s+/g, "") + "\n;globalThis.__M={reducir,ganoEn,JUEGOS};", c);
  return c.__M;
};
const sala = (n, jugadas, mas) => ({ juego: "trastienda", estado: "jugando", cupo: n, anfitrion: "a", semilla: 5, at: 1, jugadores: Object.fromEntries("abcd".slice(0, n).split("").map((u, i) => [u, { uid: u, nombre: u.toUpperCase(), orden: i, at: i + 1 }])), jugadas: Object.fromEntries(jugadas.map((j, i) => ["k" + String(i).padStart(4, "0"), j])), ...mas });
const hecho = (uid, q, m) => ({ t: "hecho", uid, q, s: 300, n: 2, b: 1, r: 0, v: 1, ...m });

test("sala: gana quien sale, y termina cuando todos contaron la suya", () => {
  const M = motorSala();
  assert.equal(M.reducir(sala(3, [hecho("a", "sale")])).fase, "jugando");
  const p = sala(3, [hecho("a", "sale"), hecho("b", "muere"), hecho("a", "muere"), hecho("c", "sale")]), e = M.reducir(p);
  assert.equal(e.fase, "fin"); assert.equal(e.ganador, "eq:afuera"); assert.equal(e.motivo, "salida");
  assert.deepEqual(["a", "b", "c"].map(u => M.ganoEn(p, e.ganador, u)), [true, false, true]);   // lo primero que contó «a» es lo que vale
  assert.equal(M.reducir(sala(2, [hecho("a", "sale"), hecho("b", "sale")])).motivo, "todosafuera");
  const nadie = M.reducir(sala(2, [hecho("a", "muere"), hecho("b", "muere")]));
  assert.equal(nadie.fase, "fin"); assert.equal(nadie.ganador, ""); assert.equal(nadie.motivo, "adentro");
});

test("sala: abandonar, cerrar y las jugadas inventadas", () => {
  const M = motorSala();
  let e = M.reducir(sala(2, [hecho("a", "sale"), { t: "abandona", uid: "b" }])); assert.equal(e.fase, "fin"); assert.equal(e.ganador, "eq:afuera");
  assert.equal(M.reducir(sala(2, [{ t: "cierra", uid: "b" }])).fase, "jugando", "no cierra quien sigue adentro");
  e = M.reducir(sala(2, [hecho("a", "sale"), { t: "cierra", uid: "a" }])); assert.equal(e.fase, "fin"); assert.equal(e.motivo, "salida");
  e = M.reducir(sala(2, [hecho("z", "sale"), hecho("a", "vuela"), hecho("a", "sale", { b: 99, n: -4, s: 1e9 })])); assert.equal(e.fase, "jugando");
  assert.deepEqual({ ...e.hechos.a }, { q: "sale", s: 0, n: 0, b: 0, r: 0, v: 1 });
});

/* ---------- en grupo, por una red que pierde paquetes ---------- */
const RedT = require("../../juegos/trastienda/motor/red.js"), robotT = require("../../juegos/trastienda/motor/robot.js"), MotorT = require("../../juegos/trastienda/motor/motor.js"), MapaT = require("../../juegos/trastienda/motor/mapa.js");
function enGrupo(semilla, n, corta) {
  const mapa = MapaT.genera(semilla); let az = semilla * 7 + 1, t = 0; const azar = () => (az = (az * 16807) % 2147483647) / 2147483647;
  const P = Array.from({ length: n }, (_, k) => { const e = MotorT.crea(semilla, { n, yo: k, mapa }); return { e, r: RedT(e, k + 1), b: robotT(e, k, 0.5, true), in: [], cuenta: {} }; });
  while (t < 60 * 60 * 15 && P.some(p => !p.e.fin && !p.cae)) {
    t++;
    P.forEach((p, k) => {
      if (corta && k === 0 && t > corta * 60) { p.cae = true; return; }
      while (p.in.length && p.in[0][0] <= t) { const m = p.in.shift(); p.r.entra(m[1], JSON.parse(m[2])); }
      const en = []; en[k] = p.b(); MotorT.paso(p.e, en); p.r.anota(); p.r.recoge(); for (const e of p.e.ev) p.cuenta[e[0]] = (p.cuenta[e[0]] || 0) + 1;
      if ((t + k) % 4 === 0) { const m = JSON.stringify(p.r.sale()); P.forEach((q, i) => { if (i !== k && azar() > 0.12) { q.in.push([t + 3 + (azar() * 5 | 0), k, m]); q.in.sort((a, b) => a[0] - b[0]); } }); }
    });
  }
  return P;
}
const foto = p => [p.e.fin, p.e.tab.join(""), p.e.jug.map(j => j.fuera ? "F" : j.vivo ? "v" : "x").join("")].join(" ");

test("en grupo todos ven el mismo final aunque se pierdan paquetes, y se rescatan", () => {
  const P = enGrupo(2, 2); assert.ok(P[0].e.fin); assert.deepEqual(P[0].e.caj, P[1].e.caj); assert.deepEqual(P[0].e.fus, P[1].e.fus); assert.equal(P[0].e.llevan, P[1].e.llevan); assert.equal(foto(P[0]), foto(P[1])); assert.ok(P[0].cuenta.rescata >= 1); assert.equal(P[0].cuenta.rescata, P[1].cuenta.rescata);
});
test("si se va quien dirige, otro toma el relevo y la partida termina", () => {
  const P = enGrupo(8, 3, 60); assert.ok(P[1].e.fin); assert.equal(foto(P[1]), foto(P[2])); assert.equal(P.filter(p => !p.cae && p.e.rol === "dirige").length, 1); assert.equal(P[1].e.jug[0].vivo, false);
});
