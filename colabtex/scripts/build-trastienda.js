/* Trastienda: el cálculo de la luz va en workers, y para que el juego siga
   siendo un solo archivo su código viaja como texto dentro del principal. */
const { build } = require("esbuild"), path = require("path");
const S = path.join(__dirname, "../src/trastienda"), comun = { bundle: true, minify: true, target: "es2020", legalComments: "none", logLevel: "warning" };
(async () => {
  const w = await build({ ...comun, entryPoints: [path.join(S, "luz-obrero.js")], format: "iife", write: false });
  await build({ ...comun, entryPoints: [path.join(S, "main.js")], format: "iife", outfile: path.join(__dirname, "../../juegos/trastienda/trastienda.js"),
    plugins: [{ name: "obrero", setup(b) { b.onResolve({ filter: /^obrero:luz$/ }, a => ({ path: a.path, namespace: "obrero" })); b.onLoad({ filter: /.*/, namespace: "obrero" }, () => ({ contents: w.outputFiles[0].text, loader: "text" })); } }] });
})().catch(e => { console.error(e.message); process.exit(1); });
