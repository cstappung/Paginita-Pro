import { taller, foto } from "./taller.js";
import { utileria } from "./utileria.js";
import { ESCENAS, BANNER } from "./escenas.js";
window.IDS = Object.keys(ESCENAS).map(id => ({ id, banner: id in BANNER }));
window.listo = Promise.all(["Lilita One", "Bungee", "Caprasimo", "700 20px Caveat", "700 20px IBM Plex Sans"].map(f => document.fonts.load(/px/.test(f) ? f : `20px "${f}"`, "¿Aá9"))).then(() => 1);
window.haz = async (id, ancho, borrador) => {
  await window.listo;
  const k = taller(); ESCENAS[id](k, utileria(k));
  const [W, H] = ancho ? (borrador ? [720, 252] : [1440, 504]) : borrador ? [400, 300] : [640, 480], b = BANNER[id] || {};
  /* En el banner el motivo se corre a la derecha: a la izquierda va el texto. */
  const c = await foto(k, W, H, borrador ? 14 : ancho ? 28 : 32, ancho ? [-(b.x ?? .23), b.y ?? 0] : [0, 0], ancho ? b.zoom ?? .84 : 1);
  return c.toDataURL("image/webp", ancho ? .82 : .84);
};
/* Color medio de una foto (de su cuarto izquierdo, si es ancha). */
window.color = async (src, ancha) => {
  const i = new Image(); i.src = src; await i.decode();
  const c = document.createElement("canvas"); c.width = 16; c.height = 16; const x = c.getContext("2d");
  x.drawImage(i, 0, 0, ancha ? i.width / 4 : i.width, i.height, 0, 0, 16, 16);
  const d = x.getImageData(0, 0, 16, 16).data, s = [0, 0, 0]; for (let j = 0; j < d.length; j++) if (j % 4 < 3) s[j % 4] += d[j] / 256;
  return s;
};
