/* Partidas de sala ya jugadas por los robots de los tests (`tests/*.cjs`):
   se carga la parte de arriba del archivo, sin sus pruebas, y se le piden sus
   funciones. Devuelve el registro entero; la página lo va reproduciendo. */
const fs = require("fs"), path = require("path"), RAIZ = path.join(__dirname, "..");
function de(archivo, nombres) {
  const f = path.join(RAIZ, "tests", archivo), t = fs.readFileSync(f, "utf8"), i = t.search(/^test\(/m);
  const antes = process.cwd(); process.chdir(RAIZ);
  try { return new Function("require", "__dirname", (i < 0 ? t : t.slice(0, i)) + `;return {${nombres}};`)(r => r === "node:test" ? { test() {} } : require(r.startsWith(".") ? path.join(path.dirname(f), r) : r), path.dirname(f)); } finally { process.chdir(antes); }
}
/* Deja la partida lista para la página: `hasta` = cuántas jugadas ya hechas. */
const guion = (p, sec, uid = "a") => ({ p: JSON.parse(JSON.stringify(p)), sec: sec ? JSON.parse(JSON.stringify(sec[uid])) : null, uid });
module.exports = {
  async cacho(n = 4, sem = 3) { const m = de("cacho.test.cjs", "juega"), r = m.juega(n, sem); return guion(r.p, Object.fromEntries(Object.entries(r.cad).map(([u, cad], i) => [u, { sem: (sem * 7919 + i * 104729) >>> 0, sal: "sal" + sem + u }]))); },
  async presidente(n = 4, sem = 3, rondas = 1) { const m = de("presidente.test.cjs", "sala,juega,azar,reducir"), { p, sec } = m.sala(n, sem); m.juega(p, sec, m.reducir(p), m.azar(11), e => e.rondas.length >= rondas && e.R && e.R.salidos && e.R.salidos.length >= 1); return guion(p, Object.fromEntries(Object.entries(sec).map(([u, s]) => [u, { sem: s.sem, sal: s.sal }]))); },
  async spicy(n = 4, sem = 4) { const m = de("spicy.test.cjs", "partida,sala"), r = await m.partida(n, sem); return guion(r.p, (await m.sala(n, sem)).sec); },
  async flip7(n = 4, sem = 5) { const m = require("../tests/flip7-comun.cjs"), a = process.cwd(); const r = await m.juega("normal", n, sem); return guion(r.p, r.sec); },
  async catan(n = 4, sem = 7) { const m = require("../tests/catan-robots.cjs"), r = await m.juega(n, sem, {}, 900); return guion(r.p, Object.fromEntries(Object.entries(r.sec).map(([u, s]) => [u, { sem: s.sem, sal: s.sal }]))); },
  async basta(n = 5, extra = {}) { const m = de("basta.test.cjs", "partida"), r = m.partida(n, { rondas: 3, ...extra }); return guion(r.p); },
  de
};
