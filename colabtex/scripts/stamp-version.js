"use strict";
/* Estampa ?v=<marca de tiempo> en la etiqueta <script> de cada página
   para que GitHub Pages / el navegador no sirvan un bundle viejo
   cacheado. Hay una entrada por aplicación web del sitio. */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const PAGES = [
  { html: "colabtex.html", bundle: "colabtex-app.js" },
  { html: "colabdraw.html", bundle: "colabdraw-app.js" },
  { html: "informes.html", bundle: "informes-app.js" },
  { html: "juegos.html", bundle: "juegos-app.js", css: "juegos/celular.css" },
  { html: "viajes.html", bundle: "viajes-app.js" },
  { html: "radar.html", bundle: "radar-app.js" },
  { html: "multicanal.html", bundle: "multicanal-app.js", css: "multicanal/estilo.css" },
  /* Mascotas: su paquete (build:mascotas) y la hoja que esbuild saca al
     lado. `css` sella también el <link>, que se rompe igual con la caché. */
  { html: "juegos/mascotas/index.html", bundle: "app.js", css: "app.css" },
  /* El visor (mercado, perfil, salón) carga el mismo paquete, sin la hoja. */
  { html: "juegos/mascotas/visor.html", bundle: "app.js" },
  /* Pokelike: solo su puente a la cuenta (build:pokelike); el resto del
     juego son archivos planos con su ?v= a mano. */
  { html: "juegos/club/pokelike/index.html", bundle: "nube.js" },
  { html: "juegos/tapitas/index.html", bundle: "app.js" },
  { html: "juegos/trastienda/index.html", bundle: "trastienda.js", css: "estilo.css" },
  { html: "juegos/duelo/index.html", bundle: "duelo.js", css: "estilo.css" },
  /* FILO: el juego entero (motor, niveles y pantalla) en un paquete. */
  { html: "juegos/club/filo/index.html", bundle: "filo.js" },
  /* Los motores de las herramientas .dc no pasan por esbuild, pero el
     problema de la caché es el mismo: la página se sirve fresca (trae la
     opción nueva) y el navegador reutiliza el motor viejo, que no la
     entiende. Quien edite uno de estos y no compile, que suba el ?v= a
     mano. */
  { html: "CSV Oscilloscope.dc.html", bundle: "scope-engine.js" },
  { html: "Filtros.dc.html", bundle: "filtros-engine.js" },
  { html: "Ajustes.dc.html", bundle: "ajuste-engine.js" }
];

const v = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 12); // AAAAMMDDHHMM
let failed = false;

for (const page of PAGES) {
  const file = path.join(ROOT, page.html);
  const src = fs.readFileSync(file, "utf8");
  const nombre = page.bundle.replace(/\./g, "\\.");
  /* Se comprueba que la etiqueta ESTÉ, no que el texto cambie: dos
     compilaciones dentro del mismo minuto dan la misma marca, el
     reemplazo no altera nada y aquello se daba por «etiqueta no
     encontrada» — con lo que `npm run build` salía con error después de
     haber ido perfectamente. */
  /* Anclado a src="…": en las páginas .dc el nombre del motor aparece antes
     en un comentario CSS, y «la primera aparición» sellaba el comentario y
     dejaba la etiqueta como estaba. */
  const patron = new RegExp('src="' + nombre + '(\\?v=[^"]*)?"');
  if (!patron.test(src)) {
    console.error(`stamp-version: no se encontró la etiqueta de ${page.bundle} en ${page.html}`);
    failed = true;
    continue;
  }
  let out = src.replace(patron, `src="${page.bundle}?v=${v}"`);
  if (page.css) {
    const css = new RegExp('href="' + page.css.replace(/\./g, "\\.") + '(\\?v=[^"]*)?"');
    if (!css.test(out)) { console.error(`stamp-version: no se encontró la hoja ${page.css} en ${page.html}`); failed = true; continue; }
    out = out.replace(css, `href="${page.css}?v=${v}"`);
  }
  if (out !== src) fs.writeFileSync(file, out);
  console.log(`stamp-version: ${page.bundle}?v=${v}`);
}

/* Yemas 2 son módulos sueltos, sin paquete: el mapa de imports le pone a cada
   uno su ?v= (la huella de todos juntos, así solo cambia si cambió el juego).
   Sin esto el navegador mezclaba módulos nuevos con viejos de la caché. */
{
  const dir = path.join(ROOT, "juegos/yemas2"), file = path.join(dir, "index.html");
  const lista = ["js", "armas"].filter((d) => fs.existsSync(path.join(dir, d)))
    .flatMap((d) => fs.readdirSync(path.join(dir, d), { recursive: true }).map((f) => d + "/" + String(f).replace(/\\/g, "/")))
    .filter((f) => f.endsWith(".js")).sort();
  const huella = require("crypto").createHash("sha1");
  for (const f of [...lista, "estilo.css"]) huella.update(f + fs.readFileSync(path.join(dir, f), "utf8").replace(/\r\n/g, "\n"));
  const sello = huella.digest("hex").slice(0, 8), src = fs.readFileSync(file, "utf8"), nl = src.includes("\r\n") ? "\r\n" : "\n";
  const mapa = [
    ["three", "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"],
    ["three/addons/", "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"],
    ["yemas2/arsenal", `./js/arsenal.js?v=${sello}`],
    ...lista.map((f) => ["./" + f, `./${f}?v=${sello}`]),
  ].map((x) => x.map((t) => JSON.stringify(t)).join(":")).join("," + nl);
  const out = src.replace(/(<script type="importmap">)[\s\S]*?(<\/script>)/, (_, a, b) => `${a}${nl}{"imports":{${nl}${mapa}${nl}}}${nl}${b}`)
    .replace(/(estilo\.css|js\/main\.js)\?v=[^"]*/g, `$1?v=${sello}`);
  if (out !== src) fs.writeFileSync(file, out);
  console.log(`stamp-version: yemas2 (${lista.length} módulos)?v=${sello}`);
}

/* ¡Canta, Pollo! mezcla guiones sueltos y módulos: todos llevan la misma
   huella, que cambia solo si cambió el juego. La portada de la sala lo abre
   con el `?v=` del propio paquete. */
{
  const dir = path.join(ROOT, "juegos/cantapollo"), file = path.join(dir, "index.html");
  const lista = fs.readdirSync(path.join(dir, "js")).filter((f) => f.endsWith(".js")).sort().map((f) => "js/" + f);
  const huella = require("crypto").createHash("sha1");
  for (const f of [...lista, "estilo.css"]) huella.update(f + fs.readFileSync(path.join(dir, f), "utf8").replace(/\r\n/g, "\n"));
  const sello = huella.digest("hex").slice(0, 8), src = fs.readFileSync(file, "utf8");
  const out = src.replace(/((?:"|\.\/)(?:js\/[a-z]+\.js|estilo\.css))\?v=[^"]*/g, `$1?v=${sello}`);
  if (out !== src) fs.writeFileSync(file, out);
  console.log(`stamp-version: cantapollo?v=${sello}`);
}

/* PRO GOLFITO: guiones sueltos, todos con la misma huella; además la dirección con que lo abre la práctica no cambia. */
{
  const dir = path.join(ROOT, "juegos/minigolf"), file = path.join(dir, "index.html");
  const huella = require("crypto").createHash("sha1");
  for (const f of [...fs.readdirSync(path.join(dir, "js")).filter((f) => f.endsWith(".js")).sort().map((f) => "js/" + f), "estilo.css"]) huella.update(f + fs.readFileSync(path.join(dir, f), "utf8").replace(/\r\n/g, "\n"));
  const sello = huella.digest("hex").slice(0, 8), src = fs.readFileSync(file, "utf8");
  const out = src.replace(/("(?:js\/[a-z]+\.js|estilo\.css))\?v=[^"]*/g, `$1?v=${sello}`);
  if (out !== src) fs.writeFileSync(file, out);
  console.log(`stamp-version: minigolf?v=${sello}`);
}

/* i18n.js y su diccionario (i18n-datos.js hereda este mismo ?v=) van en
   todas las páginas, también en las de los juegos que viven en un iframe,
   con la ruta relativa que les toque. */
const I18N_PAGINAS = [
  "Inicio.dc.html", "index.html", "colabtex.html", "colabdraw.html", "informes.html", "viajes.html", "radar.html", "multicanal.html",
  "juegos.html", "CSV Oscilloscope.dc.html", "Filtros.dc.html", "Ajustes.dc.html",
  ...["juegos", "juegos/club"].flatMap((d) =>
    fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })
      .filter((e) => e.isDirectory() && fs.existsSync(path.join(ROOT, d, e.name, "index.html")))
      .map((e) => d + "/" + e.name + "/index.html"))
];
for (const html of I18N_PAGINAS) {
  const file = path.join(ROOT, html);
  const src = fs.readFileSync(file, "utf8");
  const patron = /src="((?:\.\.\/)*)i18n\.js(\?v=[^"]*)?"/;
  if (!patron.test(src)) {
    console.error(`stamp-version: no se encontró la etiqueta de i18n.js en ${html}`);
    failed = true;
    continue;
  }
  /* tactil.js (teléfonos que se presentan como un PC) va en las mismas
     páginas, antes que i18n.js y que cualquier guion que mire el puntero. */
  const dedos = /src="((?:\.\.\/)*)tactil\.js(\?v=[^"]*)?"/;
  if (!dedos.test(src)) { console.error(`stamp-version: no se encontró la etiqueta de tactil.js en ${html}`); failed = true; continue; }
  const out = src.replace(patron, (_, pre) => `src="${pre}i18n.js?v=${v}"`).replace(dedos, (_, pre) => `src="${pre}tactil.js?v=${v}"`);
  if (out !== src) fs.writeFileSync(file, out);
}
console.log(`stamp-version: i18n.js?v=${v} en ${I18N_PAGINAS.length} páginas`);

if (failed) process.exit(1);
