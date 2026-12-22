/* Las portadas del salón: una foto por juego, de una maqueta en 3D.
   Las escenas viven en `colabtex/portadas3d/` y se fotografían con
   `npm run portadas -- <id>` (ver docs/claude/juegos/salon-portadas.md); el
   sitio solo carga el resultado, `juegos/portadas/3d/<id>.webp`. Una imagen
   quieta no gasta nada al desplazarse: lo que se mueve (acercarse al pasar
   el ratón, el paneo del banner) es `transform`, en juegos.html. */
import { FOTOS } from "./portadas-3d-datos.js";

/* Las novedades que usan la escena de otra portada. */
const MISMA = { futbol: "desafios", tetris: "tetrisclub" };
const RUTA = "juegos/portadas/3d/";
/* Cambia sola al rehacer una foto (la huella va en los datos): si no, el
   navegador seguiría mostrando la vieja. */
const url = (nombre, d) => `${RUTA}${nombre}.webp?h=${d.h}`;

export const tieneFoto = id => !!FOTOS[id];

/* La tarjeta (4:3). "" si el juego todavía no tiene foto. */
export function fotoPortada(id, { ya = false } = {}) {
  const d = FOTOS[id];
  return d ? `<img class="jg-foto3d" src="${url(id, d)}" width="640" height="480" alt="" decoding="async"${ya ? "" : ' loading="lazy"'} draggable="false" style="background:${d.c}">` : "";
}

/* La escena ancha del banner y su color profundo, que es el velo bajo el
   texto. `ya` es la primera diapositiva: se pide sin esperar. */
export function fotoBanner(id, ya = false) {
  const n = MISMA[id] || id, d = FOTOS[n + "-banner"];
  return d ? { velo: d.v, html: `<img class="jg-ban-foto" src="${url(n + "-banner", d)}" width="1440" height="504" alt="" decoding="async"${ya ? ' fetchpriority="high"' : ' loading="lazy"'} draggable="false">` } : null;
}
