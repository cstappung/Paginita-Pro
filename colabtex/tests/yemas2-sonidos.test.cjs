// Los efectos grabados de Yemas 2: la tabla y la carpeta tienen que decir lo mismo.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, "../../juegos/yemas2"), DIR = path.join(RAIZ, "sonidos");
const carga = (f) => import("data:text/javascript;base64," + Buffer.from(fs.readFileSync(path.join(RAIZ, "js", f), "utf8")).toString("base64"));

test("cada toma anunciada existe y no sobra ningún archivo", async () => {
  const { MUESTRAS } = await carga("muestras.js");
  const debe = Object.entries(MUESTRAS).flatMap(([n, [t]]) => Array.from({ length: t }, (_, i) => `${n}-${i + 1}.mp3`)).sort();
  assert.ok(debe.length > 0); assert.deepEqual(fs.readdirSync(DIR).sort(), debe);
  for (const f of debe) assert.ok(fs.statSync(path.join(DIR, f)).size > 500, f);
});

test("cada grabación reemplaza un sonido que el juego toca, y ninguno queda sin respaldo", async () => {
  const { MUESTRAS, TIRO } = await carga("muestras.js"), tiros = Object.values(TIRO).map((x) => x[0]);
  const { NOMBRES } = await import(require("url").pathToFileURL(path.join(RAIZ, "armas/sonidos.js")).href);
  const audio = fs.readFileSync(path.join(RAIZ, "js/audio.js"), "utf8");
  for (const n of Object.keys(MUESTRAS)) {
    if (n === "ambiente" || n === "d-prensada") continue;
    if (/^[td]-/.test(n)) assert.ok(tiros.includes(n), n);
    else if (n.startsWith("m-")) assert.ok(NOMBRES.includes(n.slice(2).replace(/-(fusil|precision)$/, "")), n);
    else assert.ok(/^camp\d$/.test(n) || new RegExp(`(\\b|')${n}'?: \\(?a`).test(audio), n);
  }
});

test("todas las armas tienen su disparo y todos sus gestos grabados", async () => {
  const { MUESTRAS, TIRO, MANOS } = await carga("muestras.js"), { ARSENAL } = await carga("arsenal.js");
  const { NOMBRES } = await import(require("url").pathToFileURL(path.join(RAIZ, "armas/sonidos.js")).href);
  for (const id of Object.keys(ARSENAL)) if (id !== "sarten") { assert.ok(MUESTRAS[TIRO[id]?.[0]], id); assert.ok(MANOS[id], id); }
  assert.equal(new Set(Object.values(TIRO).map((x) => x[0])).size, Object.keys(TIRO).length, "dos armas comparten disparo");
  // el golpe del sartén y las explosiones suenan por `suena`, no por las manos
  for (const n of NOMBRES) if (n !== "zas" && n !== "explosion") assert.ok(MUESTRAS["m-" + n], n);
});

test("lo grabado no pesa más de lo que un teléfono baja en el menú", async () => {
  const peso = fs.readdirSync(DIR).reduce((s, f) => s + fs.statSync(path.join(DIR, f)).size, 0);
  assert.ok(peso < 3e6, `${(peso / 1e6).toFixed(2)} MB`);
});
