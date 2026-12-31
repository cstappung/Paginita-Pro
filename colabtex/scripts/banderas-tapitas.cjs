/* PRO TAPAGOL — arma juegos/tapitas/banderas.webp, la hoja con las banderas.
 *
 *   npm pack flag-icons   (y descomprimirlo en una carpeta aparte)
 *   NODE_PATH=$(npm root -g) node scripts/banderas-tapitas.cjs <carpeta>/package
 *
 * Son las banderas reales de flag-icons (MIT), no dibujos propios: los nuestros
 * simplificaban los escudos y el dueño lo sintió, con razón, como una falta de
 * respeto al país. Una casilla de 128 px por país, en el orden de TP_EQUIPOS. */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const LADO = 128, COLS = 16, pkg = process.argv[2], RAIZ = path.join(__dirname, "../..");
const OTRO = { gb: "gb-eng", sct: "gb-sct", wls: "gb-wls", nir: "gb-nir" };   // las del Reino Unido van con otro código
/* La tapa es redonda y se come las esquinas. A las que tienen ahí el emblema
   se las achica a `z` y se las corre (x, y); lo que falta se rellena estirando
   el borde, que son franjas o fondo liso. */
const E = [0.84, 1, 1], AJUSTE = {
  cl: [0.9, 1, 1], pa: [0.92, 0, 0], cn: E, sg: E, mt: [0.78, 1, 1], ws: [0.8, 1, 1], to: [0.8, 1, 1], cw: E, cf: E, aw: E, cd: [0.9, 0, 0], om: E,
  tw: E, my: E, tm: [0.88, -1, 1], uz: E, uy: E, us: [0.9, 1, 1], li: E, si: E, na: [0.88, 0, 0], rw: [0.86, -1, 1], zm: [0.82, -1, 1], tg: [0.9, 1, 1], lr: [0.9, 1, 1],
  mh: [0.9, 0, 0], sb: [0.9, 0, 0], ba: [0.92, 0, 0], ki: [0.88, 0, 1], mz: [0.9, 1, 0], er: [0.94, 1, 0], pg: [0.92, 0, 0], kz: [0.94, 1, 0], gi: [0.86, 0, 0], ge: [0.88, 0, 0],
  nir: [0.92, 0, 1], hr: [0.92, 0, 1], sm: [0.94, 0, 0], np: [0.76, 0.5, 0, 1], rs: [0.94, 0, 0], va: [0.88, -1, 0], cy: [0.94, 0, 0], bm: [0.92, 0, 0], fj: [0.9, 0, 0], tv: [0.9, 0, 0], hm: [0.92, 0, 0], au: [0.92, 0, 0]
};
(async () => {
  const txt = fs.readFileSync(path.join(RAIZ, "colabtex/src/juegos/tapitas-motor.js"), "utf8").split("const PAISES = [")[1].split("\n];")[0];
  const ids = [...txt.matchAll(/[",]([a-z]{2,3}):/g)].map(m => m[1]);
  const svg = ids.map(id => "data:image/svg+xml;base64," + fs.readFileSync(path.join(pkg, "flags/1x1", (OTRO[id] || id) + ".svg")).toString("base64"));
  const b = await chromium.launch(), p = await b.newPage();
  const sale = await p.evaluate(async ({ ids, svg, AJUSTE, LADO, COLS }) => {
    const hoja = document.createElement("canvas"); hoja.width = COLS * LADO; hoja.height = Math.ceil(ids.length / COLS) * LADO;
    const g = hoja.getContext("2d");
    for (let i = 0; i < ids.length; i++) {
      const im = new Image(); im.src = svg[i]; await im.decode();
      const [z, x, y, solo] = AJUSTE[ids[i]] || [1, 0, 0], n = Math.round(LADO * z), a = Math.round((LADO - n) * (1 + x) / 2), e = Math.round((LADO - n) * (1 + y) / 2);
      const c = document.createElement("canvas"); c.width = c.height = n; const k = c.getContext("2d");
      k.fillStyle = "#fff"; k.fillRect(0, 0, n, n); k.drawImage(im, 0, 0, n, n);
      /* La de Nepal no es un rectángulo: va entera sobre blanco, sin estirar. */
      const X = i % COLS * LADO, Y = Math.floor(i / COLS) * LADO, d = LADO - a - n, f = LADO - e - n;
      if (solo) { g.fillStyle = "#fff"; g.fillRect(X, Y, LADO, LADO); g.drawImage(c, X + a, Y + e); continue; }
      for (const [sx, sw, dx, dw] of [[1, 1, 0, a], [n - 2, 1, a + n, d], [0, n, a, n]]) for (const [sy, sh, dy, dh] of [[1, 1, 0, e], [n - 2, 1, e + n, f], [0, n, e, n]]) if (dw && dh) g.drawImage(c, sx, sy, sw, sh, X + dx, Y + dy, dw, dh);
    }
    return hoja.toDataURL("image/webp", 0.86);
  }, { ids, svg, AJUSTE, LADO, COLS });
  await b.close();
  const f = path.join(RAIZ, "juegos/tapitas/banderas.webp"); fs.writeFileSync(f, Buffer.from(sale.split(",")[1], "base64"));
  console.log(ids.length, "banderas,", Math.round(fs.statSync(f).size / 1024), "KB");
})();
