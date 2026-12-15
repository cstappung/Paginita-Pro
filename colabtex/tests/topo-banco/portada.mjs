/* Regenera juegos/topo/portada.webp (132×86 css, a 3×) desde portada.js. Uso, desde colabtex/:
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
const d = await p.evaluate(() => window.png);
const sale = path.resolve(aqui, "../../../juegos/topo/portada.webp");
fs.mkdirSync(path.dirname(sale), { recursive: true });
fs.writeFileSync(sale, Buffer.from(d.split(",")[1], "base64"));
await b.close();
console.log("listo:", sale);
