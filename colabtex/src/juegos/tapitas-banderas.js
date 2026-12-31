/* PRO TAPAGOL — las banderas.
 * Son las reales (flag-icons, MIT: `juegos/tapitas/BANDERAS-LICENCIA.md`), en
 * una sola hoja de 211 casillas que arma `scripts/banderas-tapitas.cjs` en el
 * orden de TP_EQUIPOS. No volver a dibujarlas con código: los escudos quedaban
 * simplificados (el dragón de Gales era una mancha) y es una falta de respeto.
 * La hoja se pide recién al abrir el juego; mientras llega, la tapa va lisa
 * con el color de su lata y quien la dibujó la repinta con `alLlegar`. */
import { TP_EQUIPOS } from "./tapitas-motor.js";
const LADO = 128, COLS = 16, avisos = new Set();
let hoja = null, pedida = false, lista = false;
const PUESTO = Object.fromEntries(TP_EQUIPOS.map((e, i) => [e.id, i]));
function pide(intento) {
  /* La práctica vive en `juegos/tapitas/`; la sala, en la raíz. */
  const f = (/\/juegos\/tapitas\//.test(location.pathname) ? "" : "juegos/tapitas/") + "banderas.webp?v=1";
  const im = new Image();
  im.onload = () => { hoja = im; lista = true; for (const f of [...avisos]) try { f(); } catch (e) { console.error(e); } };
  im.onerror = () => { if (intento < 6) setTimeout(() => pide(intento + 1), 1500 * intento); };
  im.src = new URL(f, document.baseURI).href;
}
export const hayBanderas = () => { if (!pedida) { pedida = true; pide(1); } return lista; };
/** Avisa cuando llega la hoja. Devuelve cómo dejar de escuchar. */
export function alLlegar(f) { avisos.add(f); return () => avisos.delete(f); }
/** Pinta la bandera `id` en el cuadrado de −1 a 1. Devuelve si ya estaba. */
export function pintaBandera(g, id) {
  const i = PUESTO[id];
  if (!hayBanderas() || i === undefined) return false;
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
  /* Medio píxel menos por lado: al achicar no se cuela la casilla vecina. */
  g.drawImage(hoja, i % COLS * LADO + 0.5, Math.floor(i / COLS) * LADO + 0.5, LADO - 1, LADO - 1, -1, -1, 2, 2);
  return true;
}
