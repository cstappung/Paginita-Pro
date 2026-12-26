/* Qué niveles tiene abiertos una persona. Se abre el que sigue al más hondo que
   haya pasado: con el 1 se abre el 2, y así hasta el 7. Lo leen el juego (marcas.js)
   y la sala (juegos/trastienda-avance.js), que además lo guarda en la cuenta. */
export const CLAVE = "jg.trastienda.marcas";
export const TOPE = 7; // cuántos niveles hay
/* `m`: lo guardado en este navegador. Las salidas de antes de que existieran las
   puertas también cuentan: están en `mejor` como «solo», «robot2», «linea3»… */
export function pasado(m) {
  let p = m && m.paso >= 1 && m.paso <= TOPE ? m.paso | 0 : 0;
  for (const k of Object.keys(m && m.mejor || {})) { const x = /^(?:solo|robot|linea)([2-7]?)$/.exec(k); if (x) p = Math.max(p, +x[1] || 1); }
  return p;
}
export const abiertos = paso => Math.min(TOPE, Math.max(0, paso | 0) + 1);
