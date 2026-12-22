/* Banco de pruebas de El Topo en el navegador, sin Firebase ni WebRTC.
   Arma /tmp/topo-banco/{index.html,app.js}: la pantalla real (topo.js) con
   robots que reparten y mandan el censo, y `window.__yo` para mover a tu
   minero a mano. Uso (desde colabtex/):
     node tests/topo-banco/arma.mjs
     (cd /tmp/topo-banco && python3 -m http.server 8790) &
     node tests/topo-banco/capturas.cjs      # deja PNG en /tmp/topocap/
   En la página: ?n=7 jugadores, ?s=semilla (s=4 te hace topo, s=5 técnico).
   window.H.mete({...}) escribe una jugada; window.SAB='luces'|'gen'|'radio'|'derrumbe:<n>' hace
   que el topo robot pida ese sabotaje; window.POS mueve a los demás. */
import * as esb from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, "../../..");
const sale = process.argv[2] || "/tmp/topo-banco";
fs.mkdirSync(sale, { recursive: true });
const m = { "fb-juegos.js": "fb.js", "malla.js": "malla.js", "yemas-red.js": "red.js" };
await esb.build({
  entryPoints: [path.join(aqui, "entrada.js")], bundle: true, outfile: path.join(sale, "app.js"), format: "iife",
  plugins: [{ name: "banco", setup(b) {
    b.onResolve({ filter: /(fb-juegos|malla|yemas-red)\.js$/ }, a => ({ path: path.join(aqui, "mocks", m[a.path.split("/").pop()]) }));
    b.onLoad({ filter: /juegos[\\/]topo\.js$/ }, a => ({
      contents: fs.readFileSync(a.path, "utf8").replace("const teclas = new Set();", "const teclas = new Set(); window.__yo = yo;"),
      resolveDir: path.dirname(a.path), loader: "js"
    }));
  } }]
});
const h = fs.readFileSync(path.join(raiz, "juegos.html"), "utf8");
const css = h.slice(h.indexOf("<style>"), h.indexOf("</style>") + 8);
fs.writeFileSync(path.join(sale, "index.html"), `<!doctype html><html lang=es><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">${css}</head><body style="margin:0;padding:8px"><div id=host></div><script src=app.js></script></body></html>`);
console.log("listo:", sale);
