/* Trastienda, el chat de voz por cercanía: a quién se oye, cuánto y por qué camino. */
const test = require("node:test"), assert = require("node:assert"), path = require("node:path"), fs = require("node:fs");
const R = path.join(__dirname, "../../juegos/trastienda/motor/"), M = require(R + "mapa.js"), T = require(R + "motor.js"), S = f => path.join(__dirname, "../src/", f);
const carga = async f => { const r = await require("esbuild").build({ entryPoints: [S("trastienda/" + f)], bundle: true, format: "cjs", write: false }), m = { exports: {} }; new Function("module", "exports", "require", r.outputFiles[0].text)(m, m.exports, require); return m.exports; };
const partida = (n = 3, nivel = 1) => T.crea(7, { mapa: M.genera(7, nivel), n, yo: 0 });

test("adentro se oye de cerca; quien ya no está no le sopla a los de adentro", async () => {
  const { comoOye } = await carga("voz-reglas.js"), e = partida();
  assert.equal(comoOye(e, 0, 0), ""); assert.equal(comoOye(e, 0, 1), "cerca"); assert.equal(comoOye(e, 0, 9), "");
  e.jug[1].fuera = true; assert.equal(comoOye(e, 0, 1), "", "salió: los de adentro no lo oyen"); assert.equal(comoOye(e, 1, 0), "cerca", "pero él sí oye a quien mira");
  e.jug[2].vivo = false; assert.equal(comoOye(e, 1, 2), "directo", "los que ya no están hablan entre ellos"); assert.equal(comoOye(e, 0, 2), "");
  e.fin = "sale"; for (const [a, b] of [[0, 1], [1, 0], [0, 2], [2, 1]]) assert.equal(comoOye(e, a, b), "directo", "al final hablan todos");
});

test("la voz baja, se opaca y se ensucia con la distancia, y se pierde", async () => {
  const { alcance, VOZ } = await carga("voz-reglas.js"); let a = alcance(0);
  assert.ok(a.gana > 0.95 && a.gana <= 1);
  for (let d = 1; d < VOZ.lejos; d++) { const b = alcance(d); assert.ok(b.gana <= a.gana && b.corte <= a.corte && b.ruido >= a.ruido, "a " + d + " m"); assert.ok(b.gana >= 0 && b.ruido < 0.05); a = b; }
  assert.equal(alcance(VOZ.lejos).gana, 0); assert.equal(alcance(NaN).gana, 0);
  assert.ok(alcance(6).gana > 0.4, "a 6 m se conversa"); assert.ok(alcance(13).gana < 0.25, "a 13 m apenas");
  assert.ok(alcance(5, 0.8).gana < alcance(5).gana, "una puerta cerrada tapa"); assert.ok(alcance(5, 0, 1).corte < alcance(5).corte, "desde un casillero suena opaco");
});

test("quien está en un casillero habla desde el frente de la puerta", async () => {
  const { boca } = await carga("voz-reglas.js"), e = partida(), o = e.mapa.casilleros[0], j = e.jug[1]; Object.assign(j, { dentro: 0, x: o.x, z: o.z });
  assert.deepEqual(boca(e, 1), { x: o.fx, y: 1.4, z: o.fz, tapado: 1 }); j.dentro = -1; assert.equal(boca(e, 1).x, j.x); assert.equal(boca(e, 1).tapado, 0);
});

test("el marco puede pedir el micrófono, y la voz no suena dos veces", () => {
  const c = fs.readFileSync(S("juegos/trastienda.js"), "utf8"), v = fs.readFileSync(S("juegos/voz.js"), "utf8");
  assert.match(c, /frame\.allow = "[^"]*microphone/); assert.match(c, /muerto = true;\s+cuelga\(\);/, "salir de la sala cuelga");
  assert.equal(v.match(/muted = silencio \|\| !!alSonar/g).length, 2, "el <audio> queda mudo cuando la voz va por la radio");
});

test("el candado de teclas dura lo que dura la pantalla completa del juego", async () => {
  const { candado, TECLAS } = await carga("../juegos/candado.js"); let oye = null; const dicho = [], doc = { fullscreenElement: null, addEventListener: (_, f) => { oye = f; }, removeEventListener: () => { oye = null; } }, nav = { keyboard: { lock: async t => { dicho.push(t); }, unlock: () => dicho.push("suelta") } }, yo = {};
  const quita = candado(e => e === yo, doc, nav); doc.fullscreenElement = {}; oye(); assert.deepEqual(dicho, [], "la pantalla completa de otra cosa no cuenta");
  doc.fullscreenElement = yo; oye(); oye(); assert.deepEqual(dicho, [TECLAS]); doc.fullscreenElement = null; oye(); assert.deepEqual(dicho, [TECLAS, "suelta"]); quita(); assert.equal(oye, null);
  assert.ok(!TECLAS.includes("Tab"), "Alt+Tab sigue siendo de la persona"); candado(() => true, doc, {})();
});

test("ninguna acción del juego vive en Ctrl", () => assert.doesNotMatch(fs.readFileSync(S("trastienda/control.js"), "utf8"), /Control(Left|Right): "/));
