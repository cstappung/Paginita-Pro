import { taller, estudio } from "./taller.js";
import { utileria } from "./utileria.js";
import { ESCENAS, BANNER } from "./escenas.js";
window.IDS = Object.keys(ESCENAS).map(id => ({ id, banner: id in BANNER, solo: !!(BANNER[id] || {}).solo }));
window.listo = Promise.all(["Lilita One", "Bungee", "Caprasimo", "700 20px Caveat", "700 20px IBM Plex Sans"].map(f => document.fonts.load(/px/.test(f) ? f : `20px "${f}"`, "¿Aá9"))).then(() => 1);
let cuadro = null, quieta = 0;
/* Deja lista una escena. `modo`: "foto" (la imagen quieta) o "video". */
window.monta = async (id, ancho, borrador, modo) => {
  await window.listo;
  const k = taller(modo === "foto" ? 1 : .5); ESCENAS[id](k, utileria(k)); quieta = k.quieta ?? 0;
  const foto = modo === "foto", b = BANNER[id] || {};
  const [W, H] = ancho ? (borrador ? [720, 252] : foto ? [1440, 504] : [960, 336]) : borrador ? [320, 240] : foto ? [640, 480] : [480, 360];
  /* En el banner el motivo se corre a la derecha: a la izquierda va el texto. */
  cuadro = await estudio(k, W, H, borrador ? 5 : foto ? 30 : 6, ancho ? [-(b.x ?? .23), b.y ?? 0] : [0, 0], ancho ? b.zoom ?? .84 : 1);
  return { dur: k.dur ?? 4, anima: !!k.anima, W, H };
};
/* El cuadro en t (0 a 1), contado desde el instante de la foto: el video
   arranca exactamente donde está la imagen quieta. */
window.toma = (t, tipo = "image/jpeg", q = .95) => cuadro((quieta + t) % 1).toDataURL(tipo, q);
/* Color medio de una foto (de su cuarto izquierdo, si es ancha). */
window.color = async (src, ancha) => {
  const i = new Image(); i.src = src; await i.decode();
  const c = document.createElement("canvas"); c.width = 16; c.height = 16; const x = c.getContext("2d");
  x.drawImage(i, 0, 0, ancha ? i.width / 4 : i.width, i.height, 0, 0, 16, 16);
  const d = x.getImageData(0, 0, 16, 16).data, s = [0, 0, 0]; for (let j = 0; j < d.length; j++) if (j % 4 < 3) s[j % 4] += d[j] / 256;
  return s;
};
