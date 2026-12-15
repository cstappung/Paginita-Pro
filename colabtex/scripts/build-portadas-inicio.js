"use strict";
/* Saca de portadas-solo.js las escenas que la portada del sitio
   (Inicio.dc.html) muestra en la tarjeta de Juegos, como archivos .svg en
   juegos/portadas/. Inicio es una página .dc (React, sin el bundle de
   juegos), así que no puede llamar a portadaSolo(): las lee como <img>.
   Se regeneran en cada `npm run build`, para que no se queden viejas si
   alguien retoca una escena. Lo que se anima (clases a-*) queda quieto:
   la animación vive en el CSS de juegos.html. */
const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");

const ROOT = path.join(__dirname, "..", "..");
const SALIDA = path.join(ROOT, "juegos", "portadas");
/* Las que pinta Inicio.dc.html (mantener las dos listas iguales). */
const IDS = ["tetrisclub", "heroclub", "metrorush", "prodefender", "propac", "ajedrezclub"];

const { outputFiles } = esbuild.buildSync({
  entryPoints: [path.join(__dirname, "..", "src", "juegos", "portadas-solo.js")],
  bundle: true, format: "cjs", platform: "node", write: false,
});
const m = { exports: {} };
new Function("module", "exports", "require", outputFiles[0].text)(m, m.exports, require);

fs.mkdirSync(SALIDA, { recursive: true });
for (const id of IDS) {
  const svg = m.exports.portadaSolo(id);
  if (!svg) { console.error(`build-portadas-inicio: «${id}» no tiene portada`); process.exit(1); }
  const archivo = svg
    .replace(/^<svg class="[^"]*"/, '<svg xmlns="http://www.w3.org/2000/svg"')
    .replace(/ aria-hidden="true" focusable="false"/, "")
    .replace(/\n\s+/g, "\n");
  fs.writeFileSync(path.join(SALIDA, id + ".svg"), archivo + "\n");
}
