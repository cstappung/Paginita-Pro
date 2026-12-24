/* Graba las miniaturas: npm run portadas -- [ids…] [--tarjeta|--banner] [--mira] [--foto] [--salida=dir]
   Cada una es el juego de verdad, jugándose (`guiones/*.cjs`). Sin ids las
   hace todas; --mira saca solo unos cuadros chicos en una lámina, para ver
   cómo va; --foto solo la imagen quieta; --datos reescribe
   portadas-datos.js y nada más. Ver docs/claude/juegos/salon-portadas.md */
const path = require("path"), fs = require("fs"), http = require("http"), os = require("os"), { spawn, spawnSync } = require("child_process"), crypto = require("crypto"), esbuild = require("esbuild");
const { chromium } = require("playwright");
const RAIZ = path.join(__dirname, "../.."), SALIDA = path.join(RAIZ, "juegos/portadas"), FPS = 30;
const TAM = { tarjeta: [960, 720], banner: [1920, 672] };
const args = process.argv.slice(2), hay = a => args.includes("--" + a), sal = (args.find(a => a.startsWith("--salida=")) || "").slice(9) || SALIDA, pedidos = args.filter(a => !a.startsWith("--"));
const GUIONES = Object.assign({}, ...fs.readdirSync(path.join(__dirname, "guiones")).filter(f => f.endsWith(".cjs")).map(f => require("./guiones/" + f)));
require("./banners.cjs")(GUIONES);
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".wasm": "application/wasm", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".m4a": "audio/mp4", ".glb": "model/gltf-binary" };

/* La página de una sala: la hoja de estilos de juegos.html y el juego
   montado sin red (sala.js). */
let salaJs = null;
async function pagSala() {
  salaJs = salaJs || (await esbuild.build({ entryPoints: [path.join(__dirname, "sala.js")], bundle: true, write: false, format: "iife", logLevel: "error" })).outputFiles[0].text;
  const h = fs.readFileSync(path.join(RAIZ, "juegos.html"), "utf8"), cab = h.slice(h.indexOf("<head>") + 6, h.indexOf("</head>")).replace(/<script[\s\S]*?<\/script>/g, "");
  return `<!doctype html><html lang="es"><head>${cab}</head><body><main style="max-width:1180px;margin:0 auto;padding:12px 8px"><div id="pantalla"><div id="jgHost"></div></div></main><script src="/_sala.js"></script></body></html>`;
}
const srv = http.createServer(async (q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  if (u === "/_sala.html") { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(await pagSala()); }
  if (u === "/_sala.js") { await pagSala(); r.setHeader("content-type", "text/javascript; charset=utf-8"); return r.end(salaJs); }
  if (u === "/_pag.html") { r.setHeader("content-type", "text/html; charset=utf-8"); const g = GUIONES[new URL(q.url, "http://x").searchParams.get("id")].pagina; return r.end(typeof g === "function" ? g() : g); }
  const f = path.join(RAIZ, path.normalize(u)); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
  const n = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ""); r.setHeader("content-type", TIPOS[path.extname(f)] || "application/octet-stream"); r.setHeader("accept-ranges", "bytes");
  if (m) { const a = +m[1], b = m[2] ? +m[2] : n - 1; r.statusCode = 206; r.setHeader("content-range", `bytes ${a}-${b}/${n}`); return fs.createReadStream(f, { start: a, end: b }).pipe(r); }
  /* `sirve`: lo mismo que `cambia`, para lo que pide un trabajador (la página no lo ve pasar). */
  const otro = Object.values(GUIONES).find(g => g.sirve && g.sirve[u]); if (otro) return r.end(otro.sirve[u](fs.readFileSync(f, "utf8")));
  fs.createReadStream(f).pipe(r);
});
const reloj = fs.readFileSync(path.join(__dirname, "reloj.js"), "utf8");

/* Las bibliotecas que los juegos piden a jsDelivr o unpkg salen del registro
   de npm, que es lo mismo: así se graba también donde esos sitios no llegan. */
const paquetes = new Map();
function paquete(n) {
  if (!paquetes.has(n)) paquetes.set(n, new Promise((si, no) => {
    const d = path.join(os.tmpdir(), "portadas-npm", n.replace(/[^\w.@-]/g, "_")); if (fs.existsSync(path.join(d, "package"))) return si(path.join(d, "package"));
    fs.mkdirSync(d, { recursive: true }); const h = spawn("sh", ["-c", 'npm pack "$1" --silent --ignore-scripts && tar xzf *.tgz && rm *.tgz', "sh", n], { cwd: d }); h.on("close", c => c ? no(new Error("npm pack " + n)) : si(path.join(d, "package"))); }));
  return paquetes.get(n);
}
const sirveCdn = async r => { const m = /(?:jsdelivr\.net\/npm|unpkg\.com)\/((?:@[^/]+\/)?[^/@]+(?:@[^/]+)?)\/([^?]+)/.exec(r.request().url()); try { const f = path.join(await paquete(m[1]), m[2]); await r.fulfill({ contentType: TIPOS[path.extname(f)] || "text/plain", headers: { "access-control-allow-origin": "*" }, body: fs.readFileSync(f) }); } catch (e) { await r.abort(); } };

/* Los sprites de Pokémon que los juegos piden a GitHub, sacados de npm. Los
   GIF andan con su propio reloj: `pintaGifs` los cambia por el cuadro que toca. */
const SPR = m => paquete("pokeapi-sprites").then(d => path.join(d, "sprites/pokemon/versions/generation-v/black-white/animated", (/back\//.test(m) ? "back/" : "") + /(\d+)\.\w+(\?|$)/.exec(m)[1] + ".gif"));
const sirveSprite = async r => { try { await r.fulfill({ contentType: "image/gif", headers: { "access-control-allow-origin": "*" }, body: fs.readFileSync(await SPR(r.request().url())) }); } catch (e) { await r.abort(); } };
const cuadrosGif = async u => { const f = await SPR(u), d = fs.mkdtempSync(path.join(os.tmpdir(), "gif-")); spawnSync("ffmpeg", ["-loglevel", "error", "-i", f, "-vf", "fps=15", path.join(d, "%03d.png")]); const c = fs.readdirSync(d).sort().map(x => "data:image/png;base64," + fs.readFileSync(path.join(d, x)).toString("base64")); fs.rmSync(d, { recursive: true }); return c; };
const pintaGifs = t => (async () => { const C = window.__gifs = window.__gifs || {}; for (const im of document.querySelectorAll("img")) { if (/\/PokeAPI\/sprites\/.*\.(gif|png)/.test(im.src)) im.__u = im.src; else if (!im.__u || !im.src.startsWith("data:")) continue; const c = C[im.__u] = C[im.__u] || await __cuadrosGif(im.__u); if (!c.length) continue; const oe = im.onerror; im.onerror = null; im.src = c[Math.floor(t * 15) % c.length]; await im.decode().catch(() => 0); im.onerror = oe; } })();

/* Lo que un guion recibe para manejar la página. */
async function escenario(b, g, W) {
  const vista = g.vista || [960, 720], c0 = g.dpr || Math.min(4, W / (g.anchoCorte || vista[0]));
  const c = await b.newContext({ viewport: { width: vista[0], height: vista[1] }, deviceScaleFactor: c0, colorScheme: g.oscuro ? "dark" : "light", locale: "es-CL", timezoneId: "America/Santiago", hasTouch: !!g.tactil, isMobile: !!g.tactil, ignoreHTTPSErrors: true });
  await c.addInitScript(({ e, s }) => { window.__EPOCA = e; window.__SEMILLA = s; }, { e: Date.parse(g.fecha || "2026-11-18T15:00:00Z"), s: g.azar || 7 });
  await c.addInitScript(reloj);
  if (g.guarda) await c.addInitScript(o => { for (const k in o) if (localStorage.getItem(k) === null) localStorage.setItem(k, typeof o[k] === "string" ? o[k] : JSON.stringify(o[k])); }, g.guarda);
  const p = await c.newPage(); p.setDefaultTimeout(60000);
  p.on("pageerror", e => hay("mira") && console.log("  ERR", e.message.slice(0, 200))); p.on("console", m => { if (hay("mira") && m.type() === "error" && !/ERR_|Failed to load|WebSocket/.test(m.text())) console.log("  CON", m.text().slice(0, 200)); });
  for (const [k, f] of Object.entries(g.cambia || {})) await p.route(k, async r => r.fulfill({ contentType: k.endsWith(".js*") || k.endsWith(".js") ? "text/javascript; charset=utf-8" : "text/html; charset=utf-8", body: f(await (await r.fetch()).text()) }));
  /* `asoma`: deja a mano, en `window.__g`, lo que un juego guarda para sí. */
  for (const [k, expr] of Object.entries(g.asoma || {})) await p.route("**/" + k + "*", async r => { const t = await (await r.fetch()).text(), i = /^(import|export)\b/m.test(t) ? t.length : t.lastIndexOf("})"); r.fulfill({ contentType: "text/javascript; charset=utf-8", body: t.slice(0, i) + `;window.__g=${expr};` + t.slice(i) }); });
  await p.route(/cdn\.jsdelivr\.net\/npm\/|unpkg\.com\//, sirveCdn);
  await p.route(/firebaseio|googletagmanager|google\.com\/recaptcha|google-analytics/, r => r.abort());
  if (g.gifs) { await p.route(/githubusercontent\.com\/PokeAPI\/sprites/, sirveSprite); await p.exposeFunction("__cuadrosGif", cuadrosGif); }
  if (g.rutas) await g.rutas(p);
  const base = `http://localhost:${srv.address().port}/`;
  await p.goto(base + (g.sala ? "_sala.html" : g.pagina ? "_pag.html?id=" + g.id + (g.query || "") : g.url), { waitUntil: "load" });
  await p.evaluate(({ o, css }) => { if (o) document.documentElement.dataset.tema = "oscuro"; if (css) document.head.appendChild(Object.assign(document.createElement("style"), { textContent: css })); }, { o: !!g.oscuro, css: g.css || "" });
  await p.evaluate(() => document.fonts.ready.then(() => 1));
  const marcos = () => p.frames().filter(f => f === p.mainFrame() || f.url().startsWith(base));
  const s = { g,
    p, base, marcos, espera: ms => p.waitForTimeout(ms),
    para: async () => { for (const f of marcos()) await f.evaluate(() => window.__R && __R.para()); },
    sigue: async () => { for (const f of marcos()) await f.evaluate(() => window.__R && __R.sigue()); },
    /* Avanza el reloj de todos los documentos; `n` pasos parejos. */
    pasa: async (ms, n = Math.max(1, Math.round(ms / (1000 / 60)))) => { for (const f of marcos()) await f.evaluate(async ([d, n]) => { for (let i = 0; i < n; i++) { __R.pasa(d); await null; } }, [ms / n, n]); },
    ev: (f, a) => p.evaluate(f, a)
  };
  return s;
}
const caja = async (s, corte, prop) => {
  let r = typeof corte === "function" ? await corte(s) : corte;
  if (typeof r === "string") r = { sel: r };
  if (r && r.sel) { const b = await s.p.locator(r.sel).filter({ visible: true }).first().boundingBox(), m = r.margen || 0; r = [b.x - m + (r.dx || 0), b.y - m + (r.dy || 0), b.width + 2 * m, b.height + 2 * m]; }
  if (!r) { const v = s.p.viewportSize(); r = [0, 0, v.width, v.height]; }
  let [x, y, w, h] = r; const cx = x + w / 2, cy = y + h / 2;
  if (corteCubre(corte)) { if (w / h > prop) w = h * prop; else h = w / prop; } else if (w / h > prop) h = w / prop; else w = h * prop;
  /* Si el corte se sale de la ventana, se corre la página entera: el resto es
     su propio fondo. */
  x = cx - w / 2; y = cy - h / 2; const v = s.p.viewportSize(), dx = x < 0 ? -x : Math.min(0, v.width - x - w), dy = y < 0 ? -y : Math.min(0, v.height - y - h);
  if (dx || dy) { await s.ev(([a, b]) => { const e = document.body; e.style.position = "relative"; e.style.left = a + "px"; e.style.top = b + "px"; }, [dx, dy]); x += dx; y += dy; }
  if (w > v.width + 1 || h > v.height + 1) console.log("  ojo: el corte no cabe en la ventana", Math.round(w), Math.round(h));
  return { x, y, width: w, height: h };
};
const corteCubre = c => c && c.cubre;

async function filma(b, id, ancho) {
  const g0 = { ...GUIONES[id], id }, g = ancho ? { ...g0, ...g0.banner } : g0, nom = path.join(sal, id + (ancho ? "-banner" : "")), mira = hay("mira");
  const [W, H] = TAM[ancho ? "banner" : "tarjeta"], prop = g.prop || W / H, w = mira ? Math.round(W / 2.4 / 2) * 2 : W, anchoFoto = Math.round((ancho && g.prop ? H * g.prop : W) * (mira ? 1 / 2.4 : 1));
  const s = await escenario(b, g, mira ? w : g.prop ? H * g.prop : W); try {
  if (g.prepara) await g.prepara(s); if (await s.ev(() => __R.vivo)) await s.para();
  const cdp = await s.p.context().newCDPSession(s.p), N = Math.round((mira && g.lento ? 1 : g.dur || 5) * FPS), F = g.funde ?? 9, clip = await caja(s, g.corte, prop), sub = g.pasos || 2, P = Math.round((g.foto || 0) * FPS);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "portada-")), dpr = await s.ev(() => devicePixelRatio);
  const cuadro = async (i, png) => { const { data } = await cdp.send("Page.captureScreenshot", { format: png ? "png" : "jpeg", ...(png ? {} : { quality: 96 }), clip: { ...clip, scale: anchoFoto / clip.width / dpr }, captureBeyondViewport: false }); fs.writeFileSync(path.join(tmp, `${String(i).padStart(4, "0")}.${png ? "png" : "jpg"}`), Buffer.from(data, "base64")); };
  const cada = mira ? Math.ceil(N / 6) : 1, soloFoto = hay("foto");
  for (let i = 0; i < N; i++) {
    if (g.cuadro) await g.cuadro(s, i / FPS, i);
    await s.pasa(1000 / FPS, sub); if (g.gifs) await s.p.evaluate(pintaGifs, i / FPS);
    if (i === P && !mira) await cuadro(9999, true);
    if (soloFoto) { if (i === P) break; continue; }
    if (i % cada === 0) await cuadro(i / cada);
  }
  const ff = (...o) => new Promise((si, no) => { const h = spawn("ffmpeg", ["-y", "-loglevel", "error", ...o]); let e = ""; h.stderr.on("data", d => e += d); h.on("close", c => c ? no(new Error(e.slice(0, 500))) : si()); });
  /* El banner con `prop` propia: la toma va a la derecha y se funde a la
     izquierda con su color de fondo, que es donde va el texto. */
  const lado = ancho && g.prop ? `,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*clip(X/${Math.round(anchoFoto * (g.velo ?? .28))},0,1)'` : "";
  const pega = (ent, fin) => lado ? `color=${g.fondo || "black"}:s=${W}x${H}:r=${FPS}[f];${ent}scale=${anchoFoto}:${H}${lado}[v];[f][v]overlay=${W - anchoFoto}:0:shortest=1${fin}` : `${ent}scale=${W}:${H}:flags=lanczos${fin}`;
  fs.mkdirSync(sal, { recursive: true });
  if (mira) { await ff("-i", path.join(tmp, "%04d.jpg"), "-vf", `scale=${ancho ? 640 : 360}:-2,tile=${ancho ? "2x3" : "3x2"}`, "-frames:v", "1", "-q:v", "3", nom + "-mira.jpg"); fs.rmSync(tmp, { recursive: true }); return "lámina"; }
  await ff("-i", path.join(tmp, "9999.png"), "-filter_complex", pega("[0:v]", ",format=yuv420p"), "-frames:v", "1", "-c:v", "libwebp", "-quality", "90", "-preset", "picture", nom + ".webp");
  if (!soloFoto && g.dur !== 0) {
    fs.rmSync(path.join(tmp, "9999.png"));
    /* En bucle: parte en el cuadro de la foto, sigue hasta el final, se funde
       con el principio y vuelve a la foto. */
    const n = N - F, e = ["-framerate", String(FPS), "-i", path.join(tmp, "%04d.jpg")];
    const lazo = F ? `[0:v]split=3[a][b][c];[a]trim=start_frame=${P}:end_frame=${n},setpts=PTS-STARTPTS[x];[b]trim=start_frame=${n}:end_frame=${N},setpts=PTS-STARTPTS[y];[c]split=2[c1][c2];[c1]trim=start_frame=0:end_frame=${F},setpts=PTS-STARTPTS[z];[y][z]blend=all_expr='A*(1-(N+1)/${F + 1})+B*(N+1)/${F + 1}'[m];` +
      (P > F ? `[c2]trim=start_frame=${F}:end_frame=${P},setpts=PTS-STARTPTS[w];[x][m][w]concat=n=3[o];` : `[c2]nullsink;[x][m]concat=n=2[o];`) : `[0:v]null[o];`;
    /* Con mucho movimiento pesa de más: se aprieta hasta el tope. */
    for (let crf = g.crf || 21; crf <= 36; crf += 3) {
    await ff(...e, "-filter_complex", lazo + pega("[o]", ",format=yuv420p,scale=out_color_matrix=bt709:out_range=tv"), "-an", "-r", String(FPS), "-c:v", "libx264", "-crf", String(crf), "-preset", "slow", "-tune", "animation", "-profile:v", "high", "-g", "300", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", nom + ".mp4");
    if (fs.statSync(nom + ".mp4").size <= (ancho ? 2.2e6 : 1.3e6)) break; }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  return ["webp", "mp4"].filter(x => fs.existsSync(nom + "." + x)).map(x => Math.round(fs.statSync(nom + "." + x).size / 1024) + " KB " + x).join(", ");
  } finally { await s.p.context().close(); }
}
/* Por foto: su huella (para el ?h=), el color de fondo mientras carga, la del
   video y, en las anchas, el velo: el tono de su lado izquierdo, bien oscuro
   pero vivo, para que el texto blanco se lea encima. */
function velo(r, g, b) {
  const M = Math.max(r, g, b) / 255, m = Math.min(r, g, b) / 255, d = M - m, l = (M + m) / 2, R = r / 255, G = g / 255, B = b / 255;
  const h = !d ? 0 : M === R ? ((G - B) / d + 6) % 6 : M === G ? (B - R) / d + 2 : (R - G) / d + 4;
  const L = Math.min(l, .19), S = Math.min(.72, Math.max(.5, d / (1 - Math.abs(2 * l - 1) || 1))), C = (1 - Math.abs(2 * L - 1)) * S;
  const f = n => { const k = (n + h * 2) % 12; return L - C / 2 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return "#" + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
}
function datos() {
  const huella = f => crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex").slice(0, 6), out = [];
  for (const a of fs.readdirSync(SALIDA).filter(x => x.endsWith(".webp")).sort()) {
    const id = a.slice(0, -5), ancha = id.endsWith("-banner"), f = path.join(SALIDA, a), v = path.join(SALIDA, id + ".mp4");
    const px = spawnSync("ffmpeg", ["-loglevel", "error", "-i", f, "-vf", (ancha ? "crop=iw/4:ih:0:0," : "") + "scale=1:1:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]).stdout, [r, g, b] = px;
    out.push(`  ${JSON.stringify(id)}: ${JSON.stringify({ h: huella(f), c: "#" + px.toString("hex", 0, 3), ...(ancha ? { v: velo(r, g, b) } : {}), ...(fs.existsSync(v) ? { m: huella(v) } : {}) })}`);
  }
  fs.writeFileSync(path.join(__dirname, "../src/juegos/portadas-datos.js"), "/* Lo escribe portadas/graba.cjs: no se edita a mano. */\nexport const FOTOS = {\n" + out.join(",\n") + "\n};\n");
}
module.exports = { GUIONES };
if (require.main === module) (async () => {
  await new Promise(r => srv.listen(0, r));
  const ids = pedidos.length ? pedidos : Object.keys(GUIONES), tareas = hay("datos") ? [] : ids.flatMap(id => { if (!GUIONES[id]) { console.log("no hay guion:", id); return []; } const g = GUIONES[id]; return [...(hay("banner") || g.solo ? [] : [[id, 0]]), ...(g.banner && !hay("tarjeta") ? [[id, 1]] : [])]; });
  const obrero = async () => { for (let t; (t = tareas.shift());) { const t0 = Date.now(), b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--mute-audio", "--autoplay-policy=no-user-gesture-required"] }); try { console.log(t[0] + (t[1] ? "-banner" : ""), await filma(b, ...t), ((Date.now() - t0) / 1000).toFixed(0) + " s"); } catch (e) { console.log("FALLA", t[0], e.message.slice(0, 600)); process.exitCode = 1; } await b.close(); } };
  await Promise.all(Array.from({ length: Math.min(3, tareas.length) }, obrero));
  srv.close();
  if (sal === SALIDA && !hay("mira")) datos();
})();
