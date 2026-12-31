/* Trastienda, la antesala: la sala de las siete puertas, qué niveles abre cada
   quien y cómo una sala parte de nuevo sin pedir revancha. */
const test = require("node:test"), assert = require("node:assert"), path = require("node:path"), fs = require("node:fs"), vm = require("node:vm");
const R = path.join(__dirname, "../../juegos/trastienda/motor/"), src = f => fs.readFileSync(path.join(__dirname, "../src/", f), "utf8");
const M = require(R + "mapa.js"), T = require(R + "motor.js"), Red = require(R + "red.js"), { CEL, N } = M;
const carga = async f => { const r = await require("esbuild").build({ entryPoints: [path.join(__dirname, "../src/" + f)], bundle: true, format: "cjs", write: false }), m = { exports: {} }; new Function("module", "exports", "require", r.outputFiles[0].text)(m, m.exports, require); return m.exports; };
const sala = (o = {}) => T.crea(5, { mapa: M.sala(5), ...o });
const ante = (e, k, i) => { const s = e.mapa.niveles[i], G = M.GIROS[s.g], j = e.jug[k]; Object.assign(j, { x: s.x + G[0] * 0.8, z: s.z + G[1] * 0.8, giro: Math.atan2(G[0], G[1]), alza: 0 }); };
// Mantiene la mano en la puerta i por s segundos y devuelve lo que pasó
const abre = (e, k, i, s = 1.6) => { ante(e, k, i); const ev = []; for (let t = 0; t < s * 60; t++) { const giro = e.jug[k].giro; T.paso(e, e.jug.map((_, a) => a === k ? { giro, usa: t > 2 } : { giro: 0 })); ev.push(...e.ev.map(x => x.slice())); } return ev; };

test("a las ocho puertas se llega caminando, y ahí no hay monstruo ni final", () => {
  const e = sala({ hasta: 8 }), m = e.mapa, anda = M.camina(m.s, m.muebles, 2), c = (x, z) => M.cerca(anda, Math.floor(x / CEL), Math.floor(z / CEL), 7), d = M.distancias(anda, c(m.inicio.x, m.inicio.z));
  assert.ok(e.sala); assert.deepEqual(m.niveles.map(q => q.n), [1, 2, 3, 4, 5, 6, 7, 8]);
  m.niveles.forEach(q => assert.equal(m.zona(q.x, q.z + 0.6), q.n, "el nicho no es el de su puerta"));
  for (const q of m.niveles) { const G = M.GIROS[q.g], k = c(q.x + G[0] * -0.8, q.z + G[1] * -0.8), k2 = c(q.x + G[0] * 0.8, q.z + G[1] * 0.8); assert.ok(d[k] >= 0 || d[k2] >= 0, "no se llega a la puerta " + q.n); }
  for (let i = 0; i < 60 * 90; i++) T.paso(e, [{ giro: 0, z: 1 }]);
  assert.ok(!e.fin); assert.ok(e.jug[0].vivo); assert.equal(e.jug[0].vidas, 3);
});
test("se abre lo que ya se pasó y el nivel que sigue; lo demás está cerrado", () => {
  for (const hasta of [1, 2, 4, 6, 7, 8]) for (let i = 0; i < 8; i++) {
    const e = sala({ hasta }), ev = abre(e, 0, i), abrio = ev.some(x => x[0] === "elige" && x[2] === i + 1);
    assert.equal(abrio, i + 1 <= hasta, `con ${hasta} abiertos, puerta ${i + 1}`); assert.equal(e.elige || 0, abrio ? i + 1 : 0); assert.equal(ev.some(x => x[0] === "cerrada"), !abrio);
  }
});
test("en grupo mandan los niveles de quien abrió la sala, y si se va abre otro con los suyos", () => {
  const e = sala({ n: 2, yo: 0, anfitrion: 1 }); e.hastas = [3, 2];
  assert.equal(T.quienAbre(e), 1); assert.equal(T.hastaDe(e), 2);
  assert.ok(!T.puedeAbrir(e, 0, 0), "el invitado no elige"); assert.ok(T.puedeAbrir(e, 1, 1)); assert.ok(!T.puedeAbrir(e, 1, 2), "que el invitado lo tenga no lo abre");
  e.jug[1].ido = true; assert.equal(T.quienAbre(e), 0); assert.ok(T.puedeAbrir(e, 0, 2));
});
test("si quien abrió la sala deja de dar señales, a los 25 s puede abrir otro; si vuelve, manda de nuevo", () => {
  const e = sala({ n: 2, yo: 0, anfitrion: 1 }), f = sala({ n: 2, yo: 1, anfitrion: 1, hasta: 2 }), a = Red(e, "x"), b = Red(f, "y"), corre = s => { for (let i = 0; i < s * 60; i++) { T.paso(e, [{ giro: 0 }, { giro: 0 }]); a.anota(); } };
  corre(20); assert.equal(T.quienAbre(e), 1); corre(6); assert.equal(T.quienAbre(e), 0);
  T.paso(f, [{ giro: 0 }, { giro: 0 }]); b.anota(); a.entra(1, JSON.parse(JSON.stringify(b.sale()))); corre(0.1); assert.equal(T.quienAbre(e), 1); assert.equal(T.hastaDe(e), 2);
});
test("lo que llega de quien sigue en otro lugar no mueve a nadie", () => {
  const e = T.crea(5, { nivel: 2, n: 2, yo: 0 }), f = T.crea(5, { nivel: 2, n: 2, yo: 1 }), a = Red(e, "x", "2"), otro = Red(f, "y", "antesala"), igual = Red(f, "y", "2");
  otro.anota(); a.entra(1, otro.sale()); assert.ok(!a.oyo); igual.anota(); a.entra(1, igual.sale()); assert.ok(a.oyo);
});
test("las salidas de antes de que hubiera puertas también cuentan", async () => {
  const { pasado, abiertos } = await carga("trastienda/avance.js");
  assert.equal(pasado(null), 0); assert.equal(pasado({}), 0); assert.equal(pasado({ mejor: { solo: { t: 1 } } }), 1); assert.equal(pasado({ mejor: { robot2: { t: 1 }, linea: { t: 1 } } }), 2);
  assert.equal(pasado({ paso: 1, mejor: { linea3: { t: 1 } } }), 3); assert.equal(pasado({ paso: 3, mejor: { robot5: { t: 1 } } }), 5); assert.equal(pasado({ mejor: { solo4: 9 } }), 4); assert.equal(pasado({ paso: 9 }), 0); assert.equal(pasado({ mejor: { solo8: 9 } }), 8);
  assert.equal(pasado({ mejor: { linea7: 9 } }), 7); assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8].map(abiertos), [1, 2, 3, 4, 5, 6, 7, 8, 8]);
});
test("la sala espera la puerta en la antesala, y la primera que se abre vale", async () => {
  const { redTrastienda: red, nivelTrastienda, varianteTrastienda } = await carga("juegos/motor.js"), js = [{ uid: "a" }, { uid: "b" }], est = (variante, jug) => red({ variante, jugadas: Object.fromEntries(jug.map((j, i) => ["k" + i, { n: 0, ...j, i }])) }, js);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => nivelTrastienda({ variante: varianteTrastienda(n) })), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(est("puertas", []).nivel, 0);
  const e = est("puertas", [{ t: "hecho", uid: "a", q: "sale", s: 9 }, { t: "nivel", uid: "a", n: 9 }, { t: "nivel", uid: "a", n: 5 }, { t: "nivel", uid: "b", n: 1 }]);
  assert.equal(e.nivel, 5); assert.deepEqual(Object.keys(e.hechos), [], "en la antesala nadie sale ni muere"); assert.notEqual(e.fase, "fin");
  assert.equal(est("tuneles", [{ t: "nivel", uid: "a", n: 3 }]).nivel, 2, "abajo ya no se cambia");
});
test("«Volver a jugar» no recarga el juego ni muestra el cartel de revancha", () => {
  const c = src("juegos/trastienda.js"), p = src("juegos-main.js");
  assert.match(c, /ocupado: terminaAdentro/); assert.match(c, /sigue: \(\) => vivo && juego\(\)/); assert.match(p, /modulo\.pasa\(state\.pid\)/); assert.match(p, /salto === state\.pid && modulo\) return;/);
});
