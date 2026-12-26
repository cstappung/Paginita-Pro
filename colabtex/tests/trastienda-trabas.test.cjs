/* Trastienda: que nadie quede pegado. Cada prueba es un percance que se vio en partidas simuladas (dic 2026). */
const test = require("node:test"), assert = require("node:assert"), path = require("node:path"), http = require("node:http");
const R = process.env.MOTOR || path.join(__dirname, "../../juegos/trastienda/motor/"); // MOTOR=<otra carpeta>/ compara con un motor de antes
const M = require(R + "mapa.js"), T = require(R + "motor.js"), Red = require(R + "red.js"), robot = require(R + "robot.js"), { CEL, N } = M;

test("nadie queda clavado en la rendija entre un mueble y el muro", () => {
  for (const [s, nivel, x0, z0] of [[21136, 2, 38.18, 23.24], [21153, 2, 48.42, 12.34], [21612, 2, 38.22, 41.14], [41272, 4, 13.54, 6.97]]) {
    const e = T.crea(s, { nivel }), j = e.jug[0], anda = (g, n) => { for (let i = 0; i < n; i++) { e.inq.fuera = true; e.dir.calma = 1e9; T.paso(e, [{ giro: g, az: -1 }]); } };
    const pone = (x, z) => { j.x = x; j.z = z; j.vx = j.vz = 0; }, sale = () => { const { x, z } = j; let mejor = 0; for (let g = 0; g < 16 && mejor < 0.3; g++) { pone(x, z); anda(g * Math.PI / 8, 40); mejor = Math.max(mejor, Math.hypot(j.x - x, j.z - z)); } return mejor >= 0.3; };
    for (let g = 0; g < 12; g++) { // llegando a pie desde todos lados
      const c = M.cerca(e.libreInq, Math.floor((x0 + Math.cos(g * Math.PI / 6) * 1.4) / CEL), Math.floor((z0 + Math.sin(g * Math.PI / 6) * 1.4) / CEL), 3); if (c < 0) continue;
      pone((c % N + 0.5) * CEL, ((c / N | 0) + 0.5) * CEL); anda(Math.atan2(j.x - x0, j.z - z0), 80); assert.ok(sale(), `nivel ${nivel} semilla ${s}: clavado en ${j.x.toFixed(2)}, ${j.z.toFixed(2)}`);
    }
  }
});
test("un muro sigue siendo un muro: corriendo contra todo nadie termina adentro ni al otro lado", () => {
  for (const nivel of [1, 4]) {
    const e = T.crea(77, { nivel }), j = e.jug[0], r = M.azar(9); let g = 0;
    for (let i = 0; i < 60 * 60; i++) { e.inq.fuera = true; e.dir.calma = 1e9; if (i % 50 === 0) g = r() * 7; T.paso(e, [{ giro: g, az: -1, corre: true, usa: i % 40 === 0 }]); if (j.dentro < 0 && !(j.tras > 0)) assert.notEqual(e.mapa.s[Math.floor(j.z / CEL) * N + Math.floor(j.x / CEL)], 1, `nivel ${nivel}: dentro de un muro en ${j.x}, ${j.z}`); }
  }
});
test("todo lo que se registra se alcanza, y los fusibles siguen alcanzando", () => {
  for (const nivel of [1, 2, 3, 4, 5]) for (let s = 0; s < 6; s++) {
    const m = M.genera(nivel * 1000 + s, nivel), e = T.crea(1, { nivel, mapa: m }), j = e.jug[0];
    m.cajones.forEach((o, i) => { const c0 = Math.floor(o.x / CEL), f0 = Math.floor(o.z / CEL); let ok = false;
      for (let f = f0 - 6; f <= f0 + 6 && !ok; f++) for (let c = c0 - 6; c <= c0 + 6 && !ok; c++) { if (!e.libreInq[f * N + c]) continue; j.x = (c + 0.5) * CEL; j.z = (f + 0.5) * CEL; j.giro = Math.atan2(j.x - o.x, j.z - o.z); for (const alza of [-0.9, 0]) { j.alza = alza; const q = T.objetivo(e, j); if (q && q.q === "registra" && q.i === i) ok = true; } }
      assert.ok(ok, `nivel ${nivel} semilla ${nivel * 1000 + s}: el cajón ${i} no se puede abrir`); });
    if (nivel !== 2) if (nivel !== 4) if (nivel !== 3) assert.ok(m.cajones.filter(o => o.que === "fusible").length >= 3); // en los túneles no hay fusibles: se lleva una llama // en el hotel no se repara nada: tests/trastienda-hotel.test.cjs // las piscinas no tienen piezas que buscar: sus cajones son tapones
  }
});
test("lo que llevas de una cosa no se le abona a otra", () => {
  const e = T.crea(7), j = e.jug[0], [a, b] = e.mapa.cajones, va = o => { j.x = o.fx; j.z = o.fz; j.vx = j.vz = 0; j.giro = Math.atan2(o.fx - o.x, o.fz - o.z); }, usa = n => { for (let i = 0; i < n; i++) { e.inq.fuera = true; e.dir.calma = 1e9; T.paso(e, [{ giro: j.giro, alza: -0.6, usa: true }]); } };
  va(a); usa(20); assert.equal(j.hazQ, "registra"); const antes = j.haz; assert.ok(antes > 0.1); va(b); usa(1); assert.ok(j.haz < antes, "siguió contando"); assert.ok(e.caj[0] && e.caj[1]);
});
test("Tomás no se queda para siempre frente a algo que no alcanza", () => {
  const e = T.crea(51000, { nivel: 5 }), b = robot(e, 0, 0.9, true); while (!e.fin && e.t < 1500) T.paso(e, [b()]); assert.ok(e.fin, "sigue dando vueltas");
});

/* ---------- en grupo: se corta, se minimiza, se va ---------- */
function sala(n, nivel, s = 3) { // todos quietos; `calla` es quien no manda ni recibe
  const mapa = M.genera(s, nivel), P = Array.from({ length: n }, (_, k) => { const e = T.crea(s, { n, yo: k, mapa, nivel }); return { e, r: Red(e, k + 1, "x"), muere: 0 }; });
  P.corre = (seg, calla = []) => { for (let t = 0; t < seg * 60; t++) { P.forEach((p, k) => { if (calla.includes(k)) return; p.e.inq.fuera = true; p.e.inq.est = "lejos"; p.e.dir.calma = 1e9; const en = []; en[k] = { giro: 0 }; T.paso(p.e, en); p.r.anota(); p.r.recoge(); for (const v of p.e.ev) if (v[0] === "muere") p.muere++; }); if (t % 4 === 0) P.forEach((p, k) => { if (calla.includes(k)) return; const m = JSON.stringify(p.r.sale()); P.forEach((q, i) => { if (i !== k && !calla.includes(i)) q.r.entra(k, JSON.parse(m)); }); }); } };
  return P;
}
const vivos = P => P.map(p => p.e.jug.map(j => j.vivo ? "v" : "x").join("")).join(" ");
test("quien calla un minuto (una llamada, otra pestaña) sale de la cuenta, y al volver sigue vivo para todos", () => {
  const P = sala(3, 1); P.corre(3); P.corre(60, [1]); assert.equal(P[0].e.jug[1].vivo, false); assert.equal(P[2].e.jug[1].vivo, false);
  P.corre(3); assert.equal(vivos(P), "vvv vvv vvv"); assert.equal(P[1].muere, 0);
});
test("una carga lenta: quien llega a los 50 s entra vivo", () => { const P = sala(2, 2); P.corre(50, [1]); P.corre(3); assert.equal(vivos(P), "vv vv"); assert.equal(P[1].muere, 0); });
test("quien dirigía y calla un minuto vuelve vivo, y dirige uno solo", () => { const P = sala(3, 1); P.corre(3); P.corre(60, [0]); P.corre(3); assert.equal(vivos(P), "vvv vvv vvv"); assert.equal(P.filter(p => p.e.rol === "dirige").length, 1); });
test("si estaba encerrado, al volver sigue encerrado; y quien se va de verdad no vuelve a la cuenta", () => {
  const P = sala(3, 1); P.corre(2); P.forEach(p => T.aplica(p.e, ["preso", 1, 0])); P.corre(1); P.corre(50, [1]); P.corre(3); assert.ok(P.every(p => p.e.jug[1].preso && p.e.jug[1].dentro === 0 && p.e.jug[1].vivo));
  const Q = sala(2, 1); Q.corre(2); Q[0].r.va(1); Q.corre(5, [1]); assert.equal(Q[0].e.jug[1].vivo, false); assert.ok(!Q[0].e.jug[1].falta);
});
test("tomar el relevo mientras el Farolero acecha no se cae", () => {
  const P = sala(2, 2); P.corre(1); const e = P[1].e; e.rol = "dirige"; Object.assign(e.inq, { fuera: false, est: "acecha", t: 0, sosp: null, x: e.jug[1].x + 3, z: e.jug[1].z }); for (let i = 0; i < 120; i++) T.paso(e, [null, { giro: 0 }]);
});

test("una bajada que falla se intenta de nuevo, y si no hay caso avisa", async () => {
  const r = await require("esbuild").build({ entryPoints: [path.join(__dirname, "../src/trastienda/baja.js")], bundle: true, format: "cjs", write: false }), m = { exports: {} }; new Function("module", "exports", r.outputFiles[0].text)(m, m.exports);
  let van = 0; const srv = http.createServer((q, a) => { van++; if (q.url === "/mala" || van < 2) { a.statusCode = 503; a.end(); } else a.end('{"ok":1}'); }); await new Promise(s => srv.listen(0, "127.0.0.1", s)); const base = "http://127.0.0.1:" + srv.address().port;
  try { assert.deepEqual(await m.exports.baja(base + "/buena", "json"), { ok: 1 }); await assert.rejects(m.exports.baja(base + "/mala", "json", 2)); } finally { srv.close(); srv.closeAllConnections(); }
});
