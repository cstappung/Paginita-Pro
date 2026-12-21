/* Regenera juegos/topo/*.webp (portada y piezas del banner) desde portada.js. Uso, desde colabtex/:
     node tests/topo-banco/portada.mjs */
import * as esb from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const aqui = path.dirname(fileURLToPath(import.meta.url));
const r = await esb.build({ entryPoints: [path.join(aqui, "portada.js")], bundle: true, write: false, format: "iife" });
const b = await chromium.launch(), p = await b.newPage();
await p.setContent("<body style='margin:0'></body>");
await p.addScriptTag({ content: r.outputFiles[0].text });
const salida = await p.evaluate(() => window.salida), sale = path.resolve(aqui, "../../../juegos/topo");
fs.mkdirSync(sale, { recursive: true });
for (const [n, d] of Object.entries(salida)) fs.writeFileSync(path.join(sale, n), Buffer.from(d.split(",")[1], "base64"));
await b.close();
console.log("listo:", sale, Object.keys(salida).join(", "));
