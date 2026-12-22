/* El modo Navidad del salón (src/juegos/navidad.js): cuándo se enciende,
   la cuenta atrás de la cinta, y que el script en línea del <head> de
   juegos.html —que lo pone antes de pintar— diga lo mismo que el módulo
   todos los días del año. Gemelo de tests/halloween.test.cjs. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm");
const sin = f => fs.readFileSync(f, "utf8").replace(/^import [\s\S]*?;$/mg, "").replace(/\bexport\s+/g, "");
const ctx = {}; vm.createContext(ctx);
vm.runInContext(sin("src/juegos/navidad.js") + "\n;globalThis.__N={enTemporada,cuentaNavidad,estadoNavidad,navidadHtml};", ctx);
const N = ctx.__N;
const fecha = (m, d, h = 12, a = 2026) => new Date(a, m - 1, d, h);

test("navidad: del 1 de diciembre al 1 de enero, los dos incluidos", () => {
  assert.equal(N.enTemporada(fecha(11, 30, 23)), false);
  assert.equal(N.enTemporada(fecha(12, 1, 0)), true);
  assert.equal(N.enTemporada(fecha(12, 24)), true);
  assert.equal(N.enTemporada(fecha(12, 31, 23)), true);
  assert.equal(N.enTemporada(fecha(1, 1, 23, 2027)), true);
  assert.equal(N.enTemporada(fecha(1, 2, 0, 2027)), false, "el 2 de enero se apaga solo");
  assert.equal(N.enTemporada(fecha(10, 31)), false, "nunca a la vez que Halloween");
  assert.equal(N.enTemporada(fecha(11, 1)), false);
});

test("navidad: la elección guardada y la URL", () => {
  assert.equal(N.estadoNavidad(fecha(12, 10), "", ""), "on");
  assert.equal(N.estadoNavidad(fecha(12, 10), "no", ""), "off");
  assert.equal(N.estadoNavidad(fecha(12, 10), "si", ""), "on");
  assert.equal(N.estadoNavidad(fecha(6, 10), "", ""), "");
  assert.equal(N.estadoNavidad(fecha(6, 10), "", "?navidad=1"), "on");
  assert.equal(N.estadoNavidad(fecha(12, 10), "", "?x=2&navidad=0"), "");
  assert.equal(N.estadoNavidad(fecha(12, 10), "", "?halloween=1"), "on", "el parámetro de Halloween no lo apaga");
});

test("navidad: la cuenta atrás", () => {
  assert.equal(N.cuentaNavidad(fecha(12, 3)), "Faltan 21 noches para Nochebuena");
  assert.equal(N.cuentaNavidad(fecha(12, 23)), "Mañana es Nochebuena: queda 1 noche");
  assert.match(N.cuentaNavidad(fecha(12, 24)), /Esta noche es Nochebuena/);
  assert.match(N.cuentaNavidad(fecha(12, 25)), /Feliz Navidad/);
  assert.equal(N.cuentaNavidad(fecha(12, 27)), "Faltan 4 días para Año Nuevo");
  assert.equal(N.cuentaNavidad(fecha(12, 30)), "Mañana es la última noche del año");
  assert.match(N.cuentaNavidad(fecha(12, 31)), /Año Nuevo/);
  assert.match(N.cuentaNavidad(fecha(1, 1, 12, 2027)), /Último día/);
  for (let d = 1; d <= 31; d++) assert.ok(N.cuentaNavidad(fecha(12, d)).length > 5, "diciembre " + d);
});

test("navidad: el script del <head> dice lo mismo que el módulo", () => {
  const html = fs.readFileSync("../juegos.html", "utf8");
  const m = /\(function \(\) \{ var f = \/\[\?&\]navidad[\s\S]*?\}\)\(\);/.exec(html);
  assert.ok(m, "no encuentro el script del modo Navidad en juegos.html");
  const corre = (f, guardado, busqueda) => {
    const raiz = { dataset: {} };
    const icono = { href: "marca/favicon-32.png", getAttribute: () => "marca/favicon-navidad-32.png" };
    const RealDate = Date;
    const c = {
      location: { search: busqueda },
      localStorage: { getItem: () => guardado || null },
      document: { documentElement: raiz, querySelectorAll: () => [icono] },
      Date: function () { return new RealDate(f.getTime()); },
    };
    vm.runInNewContext(m[0], c);
    assert.equal(icono.href.includes("navidad"), raiz.dataset.navidad === "on", "el favicon sigue al modo");
    return raiz.dataset.navidad || "";
  };
  for (let d = new Date(2026, 0, 1, 12); d.getFullYear() === 2026; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12))
    for (const g of ["", "no"])
      for (const q of ["", "?navidad=1", "?navidad=0"])
        assert.equal(corre(d, g, q), N.estadoNavidad(d, g, q), d.toDateString() + " " + g + " " + q);
});

const partes = sel => {
  const out = []; let n = 0, ini = 0;
  for (let i = 0; i < sel.length; i++) {
    if (sel[i] === "(") n++; else if (sel[i] === ")") n--;
    else if (sel[i] === "," && !n) { out.push(sel.slice(ini, i)); ini = i + 1; }
  }
  return out.concat(sel.slice(ini));
};

test("navidad: toda la piel cuelga del atributo (fuera de temporada no cambia nada)", () => {
  const html = fs.readFileSync("../juegos.html", "utf8");
  const ini = html.indexOf("Modo Navidad (juegos/navidad.js)");
  const fin = html.indexOf("Modo Halloween (juegos/halloween.js)", ini);
  assert.ok(ini > 0 && fin > ini, "el bloque va antes del de Halloween");
  const bloque = html.slice(html.indexOf("*/", ini) + 2, html.lastIndexOf("/* ====", fin)).replace(/\/\*[\s\S]*?\*\//g, "").replace(/url\("[^"]*"\)/g, "url()");
  const reglas = bloque.replace(/@keyframes[^{]*\{(?:[^{}]*\{[^}]*\})*[^}]*\}/g, "").replace(/@media[^{]*\{/g, "").match(/[^{}]+(?=\{)/g);
  assert.ok(reglas.length > 60);
  for (const sel of reglas.map(s => s.trim()).filter(Boolean))
    for (const parte of partes(sel))
      assert.match(parte.trim(), /data-navidad|^\.jg-nv|^\.nv-|^html\[data-tema=oscuro\] \.nv-/, "regla sin el atributo: " + parte.trim());
});

test("navidad: fuera de temporada la cinta no se escribe", () => {
  const c = { document: { documentElement: { dataset: {} } } }; vm.createContext(c);
  vm.runInContext(sin("src/juegos/navidad.js") + "\n;globalThis.__h=navidadHtml;", c);
  assert.equal(c.__h(fecha(6, 1)), "");
  c.document.documentElement.dataset.navidad = "on";
  assert.match(c.__h(fecha(12, 20)), /Faltan 4 noches para Nochebuena/);
});

test("navidad: cada foto que pide la página existe, y Inicio usa la misma regla", () => {
  for (const f of ["../juegos.html", "../Inicio.dc.html"]) {
    const pide = [...new Set(fs.readFileSync(f, "utf8").match(/juegos\/navidad\/[\w-]+\.webp/g))];
    assert.ok(pide.length > 4, f);
    for (const x of pide) assert.ok(fs.existsSync("../" + x), f + " pide " + x);
  }
  const m = /const d = new Date\(\)[\s\S]*?const navidad = [^;]*;/.exec(fs.readFileSync("../Inicio.dc.html", "utf8"));
  assert.ok(m, "no encuentro la regla del modo Navidad en Inicio");
  const RealDate = Date;
  for (let d = new Date(2026, 0, 1, 12); d.getFullYear() === 2026; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12))
    for (const g of ["", "no"]) for (const q of ["", "?navidad=1", "?navidad=0"]) {
      const c = { location: { search: q }, localStorage: { getItem: () => g || null }, Date: function () { return new RealDate(d.getTime()); } };
      assert.equal(vm.runInNewContext("(() => {" + m[0] + "return navidad;})()", c), N.estadoNavidad(d, g, q) === "on", d.toDateString() + g + q);
    }
});
