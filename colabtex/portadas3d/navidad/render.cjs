/* Hace los adornos del modo Navidad: npm run navidad3d -- [ids…] [--borrador] [--salida=dir]
   Sin ids los hace todos. Salen en juegos/navidad/*.webp, con transparencia. */
const path = require("path"), fs = require("fs"), esbuild = require("esbuild"), { chromium } = require("playwright");
const args = process.argv.slice(2), borrador = args.includes("--borrador"), ids = args.filter(a => !a.startsWith("--"));
const sal = (args.find(a => a.startsWith("--salida=")) || "").slice(9) || path.join(__dirname, "../../../juegos/navidad");
(async () => {
  const js = (await esbuild.build({ entryPoints: [path.join(__dirname, "pagina.js")], bundle: true, write: false, format: "iife", logLevel: "error" })).outputFiles[0].text;
  fs.mkdirSync(sal, { recursive: true });
  const bs = [], abre = async () => { const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); bs.push(b); const p = await b.newPage(); p.setDefaultTimeout(0); p.on("pageerror", e => console.log("ERR", e.message)); p.on("console", m => { if (m.type() === "error") console.log(m.text().slice(0, 300)); }); await p.addScriptTag({ content: js }); return p; };
  const p0 = await abre(), cola = (await p0.evaluate(() => window.IDS)).filter(i => !ids.length || ids.includes(i));
  const obrero = async p => { for (let id; (id = cola.shift());) { const t = Date.now(); try { const d = await p.evaluate(a => window.toma(...a), [id, borrador]); const b = Buffer.from(d.split(",")[1], "base64"); fs.writeFileSync(path.join(sal, id + ".webp"), b); console.log(id, Math.round(b.length / 1024) + " KB", ((Date.now() - t) / 1000).toFixed(1) + " s"); } catch (e) { console.log("FALLA", id, e.message.slice(0, 500)); } } };
  await Promise.all([p0, ...(cola.length > 1 ? [await abre(), await abre()] : [])].map(obrero));
  for (const b of bs) await b.close();
})();
