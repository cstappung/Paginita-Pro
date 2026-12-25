/* Qué niveles tiene abiertos una persona. Se abre el que sigue al más hondo que
   haya pasado: con el 1 se abre el 2, con el 2 el 3. Lo leen el juego (marcas.js)
   y la sala (juegos/trastienda-avance.js), que además lo guarda en la cuenta. */
export const CLAVE = "jg.trastienda.marcas";
/* `m`: lo guardado en este navegador. Las salidas de antes de que existieran las
   puertas también cuentan: están en `mejor` como «solo», «robot2», «linea3»… */
export function pasado(m) {
  let p = m && [1, 2, 3].includes(m.paso) ? m.paso : 0;
  for (const k of Object.keys(m && m.mejor || {})) { const x = /^(?:solo|robot|linea)([23]?)$/.exec(k); if (x) p = Math.max(p, +x[1] || 1); }
  return p;
}
export const abiertos = paso => Math.min(3, Math.max(0, paso | 0) + 1);
