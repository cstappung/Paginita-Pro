/* Las portadas del salón: cada una es el juego de verdad, jugado por un robot
   y grabado unos segundos (un juego en 2D se ve en 2D; solo los que son en 3D
   salen en 3D). Los guiones viven en `colabtex/portadas/` y se graban con
   `npm run portadas -- <id>` (ver docs/claude/juegos/salon-portadas.md); el
   sitio solo carga el resultado, `juegos/portadas/<id>.webp` (la foto) y
   `.mp4` (el video). Aquí se pinta siempre la foto; `portadas-video.js` le
   pone el video encima a la que se señala, y lo encuentra por su `data-v`. */
import { serieDe } from "./capturas.js";
import { FOTOS } from "./portadas-datos.js";

/* Los que muestran la partida de otro: la sala es el mismo juego que su
   versión del Club, o la novedad ya tiene la suya. */
const MISMA = { tenis: "tenisclub", futbol: "desafios", tetris: "tetrisclub", tulones: "tulonesclub", typerace: "typeraceclub" }, ANCHA = { futbol: "desafios", tetris: "tetrisclub", prokingdoms: "mareas" };
const RUTA = "juegos/portadas/";
/* Cambia sola al rehacer una foto (la huella va en los datos): si no, el
   navegador seguiría mostrando la vieja. */
const url = (nombre, d) => `${RUTA}${nombre}.webp?h=${d.h}`;

const video = (nombre, d) => (d.m ? ` data-v="${RUTA}${nombre}?h=${d.m}"` : "");

export const tieneFoto = id => !!FOTOS[MISMA[id] || id];

/* La foto y el video de un juego, sueltos (para «Tu año en Paginita», que
   los pone en 3D). null si todavía no tiene. */
export const archivosPortada = id => { const n = MISMA[id] || id, d = FOTOS[n]; return d ? { foto: url(n, d), video: d.m ? `${RUTA}${n}?h=${d.m}` : "" } : null; };

/* La tarjeta (4:3). "" si el juego todavía no tiene foto. */
export function fotoPortada(id, { ya = false, miniatura = false } = {}) {
  id = MISMA[id] || id;
  const d = FOTOS[id], serie = miniatura && serieDe(id);
  const src = serie ? `juegos/miniaturas/${serie}.webp` : d && url(id, d);
  return d ? `<img class="jg-foto3d" src="${src}"${video(id, d)} width="960" height="720" alt="" decoding="async"${ya ? "" : ' loading="lazy"'} draggable="false" style="background:${d.c}">` : "";
}

/* La escena ancha del banner y su color profundo, que es el velo bajo el
   texto. `ya` es la primera diapositiva: se pide sin esperar. */
export function fotoBanner(id, ya = false) {
  const n = ANCHA[id] || id, d = FOTOS[n + "-banner"];
  return d ? { velo: d.v, html: `<img class="jg-ban-foto" src="${url(n + "-banner", d)}"${video(n + "-banner", d)} width="1920" height="672" alt="" decoding="async"${ya ? ' fetchpriority="high"' : ' loading="lazy"'} draggable="false">` } : null;
}
