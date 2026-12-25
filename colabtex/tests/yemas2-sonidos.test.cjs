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

test("cada grabación reemplaza un sonido que el juego toca", async () => {
  const { MUESTRAS, TIRO } = await carga("muestras.js");
  const audio = fs.readFileSync(path.join(RAIZ, "js/audio.js"), "utf8"), tiros = new Set(Object.values(TIRO).map((t) => t[0]));
  for (const n of Object.keys(MUESTRAS)) assert.ok(n === "ambiente" || tiros.has(n) || new RegExp(`\\b${n}: \\(?a`).test(audio), n);
});
