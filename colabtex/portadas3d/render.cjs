/* Hace las fotos: npm run portadas -- [ids…] [--borrador] [--tarjeta|--banner] [--salida=dir]
   Sin ids las hace todas; --datos solo reescribe portadas-3d-datos.js.
   Cada escena sale en 640×480 (tarjeta) y las de `BANNER` además en 1440×504. */
const path = require("path"), fs = require("fs"), http = require("http"), crypto = require("crypto"), esbuild = require("esbuild");
const { chromium } = require("playwright");
const RAIZ = path.join(__dirname, "../.."), SALIDA = path.join(RAIZ, "juegos/portadas/3d");
/* Por foto: su huella (para el ?h=), el color de fondo mientras carga y, en
   las anchas, el velo: el tono de su lado izquierdo, bien oscuro pero vivo,
   para que el texto blanco se lea encima. */
function velo(r, g, b) {
  const M = Math.max(r, g, b) / 255, m = Math.min(r, g, b) / 255, d = M - m, l = (M + m) / 2, R = r / 255, G = g / 255, B = b / 255;
  const h = !d ? 0 : M === R ? ((G - B) / d + 6) % 6 : M === G ? (B - R) / d + 2 : (R - G) / d + 4;
  const L = Math.min(l, .19), S = Math.min(.72, Math.max(.5, d / (1 - Math.abs(2 * l - 1) || 1))), C = (1 - Math.abs(2 * L - 1)) * S;
  const f = n => { const k = (n + h * 2) % 12; return L - C / 2 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return "#" + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
}
async function datos(p) {
  const f = {};
  for (const a of fs.readdirSync(SALIDA).filter(x => x.endsWith(".webp")).sort()) {
    const b = fs.readFileSync(path.join(SALIDA, a)), id = a.slice(0, -5);
    const [r, g, z] = await p.evaluate(([d, ancha]) => window.color(d, ancha), ["data:image/webp;base64," + b.toString("base64"), id.endsWith("-banner")]);
    const hex = m => "#" + [r, g, z].map(v => Math.round(v * m).toString(16).padStart(2, "0")).join("");
    f[id] = { h: crypto.createHash("sha1").update(b).digest("hex").slice(0, 6), c: hex(1), ...(id.endsWith("-banner") ? { v: velo(r, g, z) } : {}) };
  }
  fs.writeFileSync(path.join(__dirname, "../src/juegos/portadas-3d-datos.js"), "/* Lo escribe portadas3d/render.cjs: no se edita a mano. */\nexport const FOTOS = {\n" + Object.entries(f).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n};\n");
}
(async () => {
  const args = process.argv.slice(2), borrador = args.includes("--borrador"), sal = (args.find(a => a.startsWith("--salida=")) || "").slice(9) || SALIDA;
  const pedidos = args.filter(a => !a.startsWith("--"));
  const js = (await esbuild.build({ entryPoints: [path.join(__dirname, "pagina.js")], bundle: true, write: false, format: "iife", logLevel: "error" })).outputFiles[0].text;
  const srv = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split("?")[0]);
    if (u === "/_") { r.setHeader("content-type", "text/html"); return r.end('<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Bungee&family=Caprasimo&family=Caveat:wght@700&family=IBM+Plex+Sans:wght@700&display=block"><script src="/_js"></script>'); }
    if (u === "/_js") { r.setHeader("content-type", "text/javascript"); return r.end(js); }
    const f = path.join(RAIZ, path.normalize(u)); if (!f.startsWith(RAIZ) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
    if (f.endsWith(".svg")) r.setHeader("content-type", "image/svg+xml"); fs.createReadStream(f).pipe(r);
  }).listen(0);
  const dir = `http://localhost:${srv.address().port}/_`;
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const abre = async () => { const p = await b.newPage(); p.on("pageerror", e => console.log("ERR", e.message)); await p.goto(dir); await p.evaluate(() => window.listo); return p; };
  const p0 = await abre(), todos = await p0.evaluate(() => window.IDS), cola = pedidos.length ? todos.filter(t => pedidos.includes(t.id)) : todos;
  const tareas = args.includes("--datos") ? [] : cola.flatMap(t => [...(args.includes("--banner") ? [] : [[t.id, 0]]), ...(t.banner && !args.includes("--tarjeta") ? [[t.id, 1]] : [])]);
  fs.mkdirSync(sal, { recursive: true });
  const obrero = async p => { for (let t; (t = tareas.shift());) { const [id, ancho] = t, t0 = Date.now(); try { const d = await p.evaluate(([id, ancho, bo]) => window.haz(id, ancho, bo), [id, ancho, borrador]); const f = path.join(sal, id + (ancho ? "-banner" : "") + ".webp"); fs.writeFileSync(f, Buffer.from(d.split(",")[1], "base64")); console.log(path.basename(f), Math.round(fs.statSync(f).size / 1024) + " KB", ((Date.now() - t0) / 1000).toFixed(1) + " s"); } catch (e) { console.log("FALLA", id, e.message.slice(0, 300)); } } };
  await Promise.all([p0, await abre(), await abre()].map(obrero));
  if (sal === SALIDA) await datos(p0);
  await b.close(); srv.close();
})();
