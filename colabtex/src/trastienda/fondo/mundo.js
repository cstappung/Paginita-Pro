/* Lo que se ve en los niveles 6 y 7 además de muros, piso y tubos. mundo.js
   llama a `crea` antes de armar sus lotes (para poner piezas repetidas), a
   `monta` cuando ya puede entregar piezas sueltas, y a `cuadro` en cada cuadro.
   Aquí nada decide: todo se lee del estado de la partida. */
import * as THREE from "three";
import * as Hospital from "./hospital.js";
import * as Super from "./super.js";
// Cuánto hay que teñir una pieza para que quede de un color: la tela parte café y el metal, verdoso.
export const tela = (r, g, b) => [r / .17, g / .125, b / .065], metal = (r, g, b) => [r / .40, g / .385, b / .30];
export const LEJOS = { baranda: 17, sirena: 24, letrero: 40, filaCajas: 8, filaLatas: 6.5, filaBotellas: 7, filaBolsas: 8, gondola: 9, filaCajasLejos: 27, filaLatasLejos: 24, filaBotellasLejos: 26, filaBolsasLejos: 27, gondolaLejos: 34, neveraFondo: 24, vitrina: 26, carrito: 20, rack: 40, pallet: 26, evaporador: 24, colgante: 22, aviso: 22, persianaCaja: 40, camilla: 28, ruedas: 24, carro: 24, catre: 22, percha: 24 };
// Lo que se repite cientos de veces tiene una versión sencilla, que recién aparece a esta distancia.
export const DESDE = { filaCajasLejos: 8, filaLatasLejos: 6.5, filaBotellasLejos: 7, filaBolsasLejos: 8, gondolaLejos: 9 };
export const SINSOMBRA = ["baranda", "sirena", "letrero", "filaCajas", "filaLatas", "filaBotellas", "filaBolsas", ...Object.keys(DESDE), "evaporador", "aviso", "persianaCaja"];
export const CARNE = ["carne", [3.4, 0.55, 0.75]];
// Un letrero de tela de canvas que brilla con luz propia. `pinta(c, ancho, alto)`.
export function cartel(telas, an, al, w, h, pinta) {
  const l = document.createElement("canvas"); l.width = w; l.height = h; pinta(l.getContext("2d"), w, h); const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; telas.push(t);
  return new THREE.Mesh(new THREE.PlaneGeometry(an, al), new THREE.MeshBasicMaterial({ map: t }));
}
export const crea = q => { const telas = [], o = (q.NV === 6 ? Hospital : Super).crea({ ...q, telas, tela, metal, cartel: (...a) => cartel(telas, ...a) }); return { ...o, suelta() { telas.forEach(t => t.dispose()); if (o.suelta) o.suelta(); } }; };
