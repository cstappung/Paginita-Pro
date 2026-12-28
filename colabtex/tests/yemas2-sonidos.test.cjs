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
  const { MUESTRAS, TIRO, MANOS } = await carga("muestras.js");
  const audio = fs.readFileSync(path.join(RAIZ, "js/audio.js"), "utf8"), tiros = new Set([...Object.values(TIRO), ...Object.values(MANOS)].map((t) => t[0]));
  for (const n of Object.keys(MUESTRAS)) assert.ok(n === "ambiente" || tiros.has(n) || new RegExp(`\\b${n}: \\(?a`).test(audio), n);
});

test("cada arma de fuego tiene su propio disparo grabado", async () => {
  const { MUESTRAS, TIRO } = await carga("muestras.js"), { ARSENAL } = await carga("arsenal.js");
  // la Alborada canta su acorde y el sartén no dispara
  const debe = Object.keys(ARSENAL).filter((k) => k !== "alborada" && ARSENAL[k].clase !== "cuerpo").sort();
  assert.deepEqual(Object.keys(TIRO).sort(), debe); assert.equal(new Set(Object.values(TIRO).map((t) => t[0])).size, debe.length);
  // se bajan primero: antes llegaban al final y la partida empezaba con los de respaldo
  assert.ok(Object.keys(MUESTRAS).slice(0, debe.length).every((n) => n.startsWith("t-")));
});

test("cada gesto grabado de las manos existe en el sintetizador", async () => {
  const { MUESTRAS, MANOS } = await carga("muestras.js"), fuente = fs.readFileSync(path.join(RAIZ, "armas/sonidos.js"), "utf8");
  const { NOMBRES } = await import("data:text/javascript;base64," + Buffer.from(fuente).toString("base64"));
  for (const [g, [n]] of Object.entries(MANOS)) { assert.ok(NOMBRES.includes(g), g); assert.ok(MUESTRAS[n], n); }
  for (const n of Object.keys(MUESTRAS).filter((n) => n.startsWith("m-"))) assert.ok(MANOS[n.slice(2)], n);
});
