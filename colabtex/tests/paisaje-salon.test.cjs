/* El paisaje del salón (juegos/paisaje-salon.js): la hora elige el momento y
   el saludo, y cada momento tiene sus colores en juegos.html, en los dos temas. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const modulo = import("data:text/javascript;base64," + fs.readFileSync(path.join(__dirname, "../src/juegos/paisaje-salon.js")).toString("base64"));

test("cada hora del día tiene su momento y su saludo", async () => {
  const { momentoDelDia, saludoDe } = await modulo;
  assert.deepEqual([0, 5, 6, 8, 9, 17, 18, 20, 21, 23].map(momentoDelDia),
    ["noche", "noche", "alba", "alba", "dia", "dia", "ocaso", "ocaso", "noche", "noche"]);
  assert.deepEqual([4, 5, 11, 12, 19, 20].map(saludoDe),
    ["Buenas noches", "Buenos días", "Buenos días", "Buenas tardes", "Buenas tardes", "Buenas noches"]);
});

test("los momentos tienen colores en claro y en oscuro, y los saludos traducción", () => {
  const html = fs.readFileSync(path.join(__dirname, "../../juegos.html"), "utf8");
  for (const m of ["alba", "ocaso", "noche"]) {   // «dia» es la base
    assert.ok(html.includes(`html[data-momento=${m}]{--cielo1`), m);
    assert.ok(html.includes(`html[data-tema=oscuro][data-momento=${m}]{--cielo1`), m + " oscuro");
  }
  const dic = fs.readFileSync(path.join(__dirname, "../../i18n/juegos.txt"), "utf8");
  for (const s of ["Buenos días", "Buenas tardes", "Buenas noches"]) assert.match(dic, new RegExp("^" + s + " \\|\\| .+ \\|\\| .+$", "m"));
});
