/* Una escena por juego. Unidades: el motivo cabe en unos 6 de ancho y 4 de
   alto, apoyado en y = 0. La tarjeta tapa la esquina de arriba a la izquierda
   (sellos) y la de abajo a la derecha (▶): ahí no va nada que importe. */
import { ARCADE } from "./escenas-arcade.js";
import { ACCION } from "./escenas-accion.js";
import { MESA } from "./escenas-mesa.js";
import { MUNDOS } from "./escenas-mundos.js";
import { PUZLE } from "./escenas-puzle.js";
/* Las que además salen anchas, para el banner de novedades (x: cuánto se corre
   el motivo a la derecha; zoom; solo: sin tarjeta, es de una novedad). */
export const BANNER = { anio: {}, trastienda: {}, snaketd: {}, casino: { solo: 1, x: .19, zoom: .86 }, typerace: {}, electro: {}, garabato: {}, lienzo: {}, topo: {}, basta: {}, desafios: {}, boxhead: {}, memazo: {}, prodefender: {}, mundosvivos: { solo: 1, x: .2, zoom: 1.12 }, mareas: { solo: 1, x: .27 }, hero: {}, mascotas: {}, protiles: {}, haxball: {}, tetrisclub: {}, tulones: {}, trigon: {}, prodrop: {}, fanal: {} };
export const ESCENAS = { ...ARCADE, ...PUZLE, ...ACCION, ...MESA, ...MUNDOS };
