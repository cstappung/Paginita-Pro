/* Una escena por juego. Unidades: el motivo cabe en unos 6 de ancho y 4 de
   alto, apoyado en y = 0. La tarjeta tapa la esquina de arriba a la izquierda
   (sellos) y la de abajo a la derecha (▶): ahí no va nada que importe. */
import { SOLO } from "./escenas-solo.js";
import { SALA } from "./escenas-sala.js";
import { ARCADE } from "./escenas-arcade.js";
import { ACCION } from "./escenas-accion.js";
import { MESA } from "./escenas-mesa.js";
import { MUNDOS } from "./escenas-mundos.js";
import { PUZLE } from "./escenas-puzle.js";
/* Las que además salen anchas, para el banner de novedades (x: cuánto se corre
   el motivo a la derecha; zoom). */
export const BANNER = { anio: {}, typerace: {}, electro: {}, garabato: {}, lienzo: {}, topo: {}, basta: {}, desafios: {}, boxhead: {}, memazo: {}, prodefender: {}, hero: {}, mascotas: {}, protiles: {}, haxball: {}, tetrisclub: {}, tulones: {}, trigon: {}, prodrop: {}, fanal: {} };
export const ESCENAS = { ...SOLO, ...SALA, ...ARCADE, ...PUZLE, ...ACCION, ...MESA, ...MUNDOS };
