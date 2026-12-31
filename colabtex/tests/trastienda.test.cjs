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
  const P = enGrupo(1, 2); assert.ok(P[0].e.fin); assert.deepEqual(P[0].e.caj, P[1].e.caj); assert.deepEqual(P[0].e.fus, P[1].e.fus); assert.equal(P[0].e.llevan, P[1].e.llevan); assert.equal(foto(P[0]), foto(P[1])); assert.ok(P[0].cuenta.rescata >= 1); assert.equal(P[0].cuenta.rescata, P[1].cuenta.rescata);
});
test("si se va quien dirige, otro toma el relevo y la partida termina", () => {
  const P = enGrupo(8, 3, 60); assert.ok(P[1].e.fin); assert.equal(foto(P[1]), foto(P[2])); assert.equal(P.filter(p => !p.cae && p.e.rol === "dirige").length, 1); assert.equal(P[1].e.jug[0].vivo, false);
});

// ---- Las mejoras de la evaluación (diciembre 2026) ----
const textosT = async () => { const r = await require("esbuild").build({ entryPoints: [path.join(__dirname, "../src/trastienda/textos.js")], bundle: true, format: "cjs", write: false }), m = { exports: {} }; new Function("module", "exports", r.outputFiles[0].text)(m, m.exports); return m.exports; };
test("se despierta con el papel de Nora delante, un tubo del cielo a la vista y una puerta abierta cerca", () => {
  for (let s = 200; s < 212; s++) {
    const m = M.genera(s), i = m.inicio, p = m.sueltos.find(o => o.t === "nota" && o.n === 0), d = Math.hypot(p.x - i.x, p.z - i.z);
    assert.ok(d > 1.3 && d < 2 && M.ve(m.s, i.x, i.z, p.x, p.z), `semilla ${s}: el papel está a ${d.toFixed(1)} m`);
    assert.ok((-Math.sin(i.giro) * (p.x - i.x) - Math.cos(i.giro) * (p.z - i.z)) / d > 0.97, `semilla ${s}: el papel no está delante`);
    const anda = M.camina(m.s, m.muebles, 2), c = (x, z) => M.cerca(anda, Math.floor(x / CEL), Math.floor(z / CEL), 7), dist = M.distancias(anda, c(i.x, i.z));
    assert.ok(m.puertas.some(q => { const k = c(q.x, q.z); return q.abierta && k >= 0 && dist[k] >= 0 && dist[k] * CEL < 13; }), `semilla ${s}: ninguna puerta abierta cerca`);
  }
});
test("nada se usa a través de un muro", () => {
  let vistos = 0, mal = 0; for (let s = 0; s < 4; s++) {
    const e = T.crea(s * 7919 + 13), m = e.mapa, j = e.jug[0], r = M.azar(s + 5), L = { nota: m.sueltos, plano: m.sueltos, pila: m.sueltos, lata: m.sueltos, tablero: m.tableros, fusible: m.tableros, registra: m.cajones, casillero: m.casilleros };
    for (let n = 0; n < 30000; n++) { const c = r.ent(0, N * N - 1); if (!e.libreInq[c]) continue; j.x = (c % N + 0.5) * CEL; j.z = (Math.floor(c / N) + 0.5) * CEL; j.giro = r() * 6.283; const o = T.objetivo(e, j), de = o && L[o.q]; if (!de) continue; vistos++;
      const p = de[o.i], suelto = de === m.sueltos; if ((suelto || de === m.casilleros) && !M.ve(m.s, j.x, j.z, suelto ? p.x : p.fx, suelto ? p.z : p.fz)) mal++; }
  }
  assert.ok(vistos > 300, `solo ${vistos}`); assert.ok(mal <= vistos * 0.01, `${mal} de ${vistos} a través de un muro`);
});
test("si te vio entrar, golpea la puerta dos veces antes de sacarte, y dice por qué", async () => {
  const { PORQUE } = await textosT(), e = T.crea(9), j = e.jug[0], o = e.mapa.casilleros[0], q = e.inq; e.dir.calma = 999; j.x = o.fx; j.z = o.fz; const g = Math.atan2(o.fx - o.x, o.fz - o.z);
  for (let i = 0; i < 240 && j.dentro < 0; i++) T.paso(e, [{ giro: g, alza: 0, usa: i > 2 && i < 8 }]); assert.equal(j.dentro, 0);
  q.fuera = false; q.x = o.fx; q.z = o.fz; q.est = "persigue"; q.quien = 0; q.sabe = 1; e.dir.calma = 0; const golpes = []; let cuando = 0, como = "";
  for (let i = 0; i < 300 && !cuando; i++) { T.paso(e, [{ giro: 0 }]); for (const v of e.ev) { if (v[0] === "golpea") golpes.push(e.t); if (v[0] === "atrapa") { cuando = e.t; como = v[2]; } } }
  assert.equal(golpes.length, 2); assert.ok(cuando - golpes[0] > 0.85, `solo ${(cuando - golpes[0]).toFixed(2)} s de aviso`); assert.equal(como, "casillero");
  for (const c of ["casillero", "respira", "abre", "alcanza", "roza"]) assert.ok(PORQUE[c], "sin explicación: " + c);
});
test("cada partida trae dos sucesos distintos, y no repite los de la anterior", () => {
  let antes = ""; const vistos = new Set(); for (let s = 0; s < 10; s++) { const e = T.crea(300 + s, { evita: antes, mapa: M.genera(300 + s % 3) }), k = e.suc.join("+"); assert.equal(new Set(e.suc).size, 2); assert.ok(e.suc.every(x => T.SUCESOS.includes(x))); assert.notEqual(k, antes); antes = k; vistos.add(k); }
  assert.ok(vistos.size > 2);
});
test("Tomás espera cuando se lo piden, y te sigue cuando lo llamas", () => {
  const e = T.crea(21, { n: 2 }), b = robot(e, 1, 0.75, true, 0), j = e.jug[0], t = e.jug[1], ords = []; e.dir.calma = 9999;
  const da = (s, ent) => { for (let i = 0; i < s * 60; i++) { T.paso(e, [ent(i), b()]); for (const v of e.ev) if (v[0] === "orden") ords.push(v[2]); } };
  da(4, i => ({ giro: j.giro, orden: i > 5 && i < 9 })); const x = t.x, z = t.z; da(8, () => ({ giro: j.giro })); assert.ok(Math.hypot(t.x - x, t.z - z) < 1.5, `se movió ${Math.hypot(t.x - x, t.z - z).toFixed(1)} m`);
  da(1, i => ({ giro: j.giro, orden: i > 5 && i < 9 })); assert.equal(ords.length, 2); assert.notEqual(ords[0], ords[1]);
});
test("cada frase de Tomás y de Nora tiene su texto y su grabación", async () => {
  const { FRASES, LLAMADAS } = await textosT(), lee = f => JSON.parse(fsT.readFileSync(path.join(__dirname, "../../juegos/trastienda/audio/" + f), "utf8")), voz = { ...lee("voces.json"), ...lee("hotel.json") }, ids = []; for (const k in robot.FRASES) for (let i = 0; i < robot.FRASES[k]; i++) ids.push(k + i);
  assert.deepEqual(Object.keys(FRASES).sort(), ids.sort()); for (const k of ids) assert.ok(voz[k] && voz[k][1] > 0.2, "sin voz: " + k);
  LLAMADAS.forEach((_, i) => assert.ok(Object.keys(voz).some(k => !ids.includes(k) && k.endsWith(String(i))), "llamada sin voz: " + i));
});
test("en una sala, el botón «Entrar» no te saca del grupo", () => {
  const m = fsT.readFileSync(path.join(__dirname, "../src/trastienda/main.js"), "utf8"); assert.match(m, /const g = grupo === "linea" \? grupo : /);
});

test("aguantar la respiración alcanza: escucha, se convence y se va caminando", () => {
  let libres = 0, sinAguantar = 0, total = 0;
  for (let s = 0; s < 4; s++) { const mapa = M.genera(500 + s); for (let v = 0; v < 3; v++) for (const aguanta of [true, false]) {
    const e = T.crea(500 + s, { mapa }), j = e.jug[0], q = e.inq, i = (v * 5 + s) % mapa.casilleros.length, o = mapa.casilleros[i]; e.r = M.azar(s * 31 + v); e.suc = [];
    Object.assign(j, { x: o.x, z: o.z, dentro: i, entro: -99, aliento: 0.6 }); T.paso(e, [{ giro: 0 }]); // llegó sin aire
    const d = M.distancias(e.libreInq, M.cerca(e.libreInq, Math.floor(o.fx / CEL), Math.floor(o.fz / CEL), 4)), c = d.findIndex(x => Math.abs(x * CEL - 8) < 0.3);
    Object.assign(q, { fuera: false, x: (c % N + 0.5) * CEL, z: ((c / N | 0) + 0.5) * CEL, est: "investiga", t: 0, duda: 0, meta: -1, ve: 0, sosp: { x: o.fx, z: o.fz, que: "casillero", t: 0 } });
    let mal = false, seVa = 0, pasos = 0; for (let k = 0; k < 60 * 90 && !mal && !q.fuera; k++) { T.paso(e, [{ giro: 0, aguanta: aguanta && Math.hypot(q.x - o.x, q.z - o.z) < 9 && !j.sinAire }]); for (const x of e.ev) { if (x[0] === "atrapa") mal = true; if (x[0] === "desiste") seVa = 1; if (x[0] === "pisa" && seVa) pasos++; } }
    if (aguanta) { total++; if (!mal) { libres++; assert.ok(seVa && pasos > 5, "se fue sin que se oyeran sus pasos"); } } else if (mal) sinAguantar++;
  } }
  assert.ok(libres >= total - 1, `libre ${libres} de ${total}`); assert.equal(sinAguantar, total, "respirar tiene que costar");
});

test("el aire dura y vuelve pronto: agotado aguantas 20 s, y en 2,5 s lo recuperas entero", () => {
  const e = quieto(5), o = e.mapa.casilleros[0], j = e.jug[0], [gx, gz] = M.GIROS[o.g], g = Math.atan2(gx, gz); j.x = o.fx; j.z = o.fz; j.giro = g; j.aire = 0; T.paso(e, [{ giro: g }]);
  T.paso(e, [{ giro: g, usa: true }]); for (let k = 0; k < 120 && j.dentro < 0; k++) T.paso(e, [{ giro: g }]); assert.equal(j.dentro, 0);
  let s = 0; while (!j.sinAire && s < 60) { T.paso(e, [{ giro: 0, aguanta: true }]); s += T.DT; } assert.ok(s > 20 && s < 26, `aguantó ${s.toFixed(1)} s`);
  let r = 0; while (j.aliento < 1 && r < 60) { T.paso(e, [{ giro: 0 }]); r += T.DT; } assert.ok(r < 2.6, `tardó ${r.toFixed(1)} s en volver`); assert.equal(j.sinAire, 0);
});

test("si sigues los golpes de un casillero, llegas a él", async () => {
  const r = await require("esbuild").build({ entryPoints: [path.join(__dirname, "../src/trastienda/oido.js")], bundle: true, format: "cjs", write: false }), m = { exports: {} }; new Function("module", "exports", "require", r.outputFiles[0].text)(m, m.exports, require);
  for (let s = 0; s < 4; s++) { const mapa = M.genera(500 + s), e = T.crea(500 + s, { mapa }), j = e.jug[0], x0 = j.x, z0 = j.z; mapa.casilleros.forEach((o, i) => {
    let x = x0, z = z0, n = 0; for (; n < 60 && Math.hypot(x - o.fx, z - o.fz) > 1.2; n++) { j.dist = M.distancias(e.libreInq, M.cerca(e.libreInq, Math.floor(x / CEL), Math.floor(z / CEL), 6)); const D = m.exports.porDonde(e, mapa, j, { x, z }, o.fx, o.fz); assert.ok(Math.hypot(D.x - x, D.z - z) > 0.3, `casillero ${i}: suena encima de ti`); x = D.x; z = D.z; }
    assert.ok(n < 60, `plano ${s}, casillero ${i}: el sonido no lleva`); }); }
});

test("quien no dirige también se entera de que él desiste", () => {
  const a = MotorT.crea(5, { n: 2, yo: 0 }), b = MotorT.crea(5, { n: 2, yo: 1 }), ra = RedT(a), rb = RedT(b); let oyo = 0;
  for (let k = 0; k < 90; k++) { MotorT.paso(a, [{ giro: 0 }]); if (k === 20) a.ev.push(["desiste", 1]); ra.anota(); ra.recoge(); MotorT.paso(b, [, { giro: 0 }]); rb.anota(); rb.recoge(); oyo += b.ev.filter(e => e[0] === "desiste").length; if (k % 4 === 0) rb.entra(0, JSON.parse(JSON.stringify(ra.sale()))); }
  assert.equal(oyo, 1);
});
