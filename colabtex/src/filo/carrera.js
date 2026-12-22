/* PROVISORIO de la Base (dueño: Página): graba la carrera y manda el resultado. */
import motor from '../../../juegos/club/filo/motor.js';
export function crea() { return { reinicia() {}, paso: e => motor.limpia(e), pausa() {}, fin: est => ({ ms: motor.tiempo(est) }) }; }
