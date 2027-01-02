"use strict";
/* tactil.js: teléfonos que se presentan como un PC (Xiaomi) y la etiqueta en todas las páginas. */
const test = require("node:test"), assert = require("node:assert"), fs = require("fs"), path = require("path"), vm = require("vm");
const RAIZ = path.join(__dirname, "..", "..");
const m = { exports: {} };
vm.runInNewContext(fs.readFileSync(path.join(RAIZ, "tactil.js"), "utf8"), { module: m });
const { corrige, juzga, esEscritorio } = m.exports;

const ANDROID = "Mozilla/5.0 (Linux; Android 14; 23129RAA4G) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36";
const WIN = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const LINUX = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const bien = { grueso: true, fino: false, algunGrueso: true, encima: false }, comoPc = { grueso: false, fino: true, algunGrueso: false, encima: true };
const cel = { corto: 393, largo: 873, dedos: 5 }, pc = { corto: 1080, largo: 1920, dedos: 0 };

test("corrige cada pregunta por el puntero, sola o combinada", () => {
  assert.strictEqual(corrige("(pointer: coarse)"), "(min-width:0px)");
  assert.strictEqual(corrige("(hover:hover) and (pointer:fine)"), "(max-width:0px) and (max-width:0px)");
  assert.strictEqual(corrige("not all and (pointer:coarse)"), "not all and (min-width:0px)");
  assert.strictEqual(corrige("(any-pointer: coarse) and (max-height:500px), (hover:none)"), "(min-width:0px) and (max-height:500px), (min-width:0px)");
  assert.strictEqual(corrige("(max-width:600px)"), "(max-width:600px)");
});
test("un teléfono que dice ser un PC miente; los demás no se tocan", () => {
  assert.ok(juzga({ ua: ANDROID, ...cel, ...comoPc }).miente, "Xiaomi con un mouse inventado");
  assert.ok(juzga({ ua: ANDROID, ...cel, dedos: 0, ...comoPc }).miente, "y que además niega la pantalla táctil");
  assert.ok(juzga({ ua: LINUX, ...cel, ...comoPc }).miente, "y en «Sitio de escritorio»");
  assert.ok(juzga({ ua: ANDROID, ...cel, ...bien, encima: true }).miente, "toca, pero dice que el cursor puede pasar por encima");
  assert.ok(!juzga({ ua: ANDROID, ...cel, ...bien }).miente, "un Android sano");
  assert.ok(!juzga({ ua: WIN, ...pc, ...comoPc }).miente, "un PC");
  assert.ok(!juzga({ ua: WIN, ...pc, dedos: 10, ...comoPc, algunGrueso: true }).miente, "un portátil con pantalla táctil");
  assert.ok(!juzga({ ua: WIN, corto: 600, largo: 1366, dedos: 10, ...comoPc, algunGrueso: true }).miente, "uno de pantalla baja");
  const tab = { corto: 800, largo: 1280, dedos: 5, ua: ANDROID.replace(" Mobile", "") };
  assert.ok(juzga({ ...tab, ...comoPc }).miente, "tableta que no reconoce el dedo");
  assert.ok(!juzga({ ...tab, ...comoPc, algunGrueso: true }).miente, "tableta con un mouse de verdad");
});
test("«Sitio de escritorio» se reconoce por la ventana de 980 en una pantalla chica", () => {
  assert.ok(esEscritorio({ ua: LINUX, ...cel, pantalla: 393, ventana: 980 }));
  assert.ok(!esEscritorio({ ua: ANDROID, ...cel, pantalla: 393, ventana: 393 }));
  assert.ok(!esEscritorio({ ua: LINUX, ...pc, pantalla: 1920, ventana: 1920 }));
});
test("toda página que mira el puntero carga tactil.js, y antes que sus guiones", () => {
  const paginas = fs.readdirSync(RAIZ).filter(f => f.endsWith(".html") && /i18n\.js\?v/.test(fs.readFileSync(path.join(RAIZ, f), "utf8")));
  for (const d of ["juegos", "juegos/club"]) for (const e of fs.readdirSync(path.join(RAIZ, d), { withFileTypes: true }))
    if (e.isDirectory() && fs.existsSync(path.join(RAIZ, d, e.name, "index.html"))) paginas.push(`${d}/${e.name}/index.html`);
  paginas.push("juegos/mkw/web/navegador/index.html");
  assert.ok(paginas.length > 45);
  for (const p of paginas) {
    const s = fs.readFileSync(path.join(RAIZ, p), "utf8"), uno = s.match(/<script[^>]*src="([^"]+)"/);
    assert.ok(uno && /(^|\/)tactil\.js\?v=/.test(uno[1]), `${p}: su primer guion con src debe ser tactil.js (es ${uno && uno[1]})`);
    assert.ok(fs.existsSync(path.join(RAIZ, path.dirname(p), uno[1].split("?")[0])), `${p}: la ruta de tactil.js no existe`);
  }
});
