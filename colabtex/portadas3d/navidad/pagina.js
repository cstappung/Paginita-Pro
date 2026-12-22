import { taller } from "../taller.js";
import { foto } from "./estudio.js";
import { PIEZAS } from "./escenas.js";
window.IDS = Object.keys(PIEZAS);
window.toma = (id, borrador) => {
  const [f, w, h, n, q] = PIEZAS[id], e = borrador && w > 900 && n ? .5 : 1, W = Math.round(w * e), H = Math.round(h * e), k = taller(borrador ? .6 : 1);
  const c = f(k, W, H) || foto(k, W, H, borrador ? 5 : n);
  return c.toDataURL("image/webp", q);
};
