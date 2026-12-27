/* Qué niveles tiene abiertos una persona. Se abre el que sigue al más hondo que
   haya pasado: con el 1 se abre el 2, y así hasta el 8. Lo leen el juego (marcas.js)
   y la sala (juegos/trastienda-avance.js), que además lo guarda en la cuenta. */
export const CLAVE = "jg.trastienda.marcas";
export const TOPE = 8; // cuántos niveles hay
/* `m`: lo guardado en este navegador. Las salidas de antes de que existieran las
   puertas también cuentan: están en `mejor` como «solo», «robot2», «linea3»… */
export function pasado(m) {
  let p = m && m.paso >= 1 && m.paso <= TOPE ? m.paso | 0 : 0;
  for (const k of Object.keys(m && m.mejor || {})) { const x = /^(?:solo|robot|linea)([2-8]?)$/.exec(k); if (x) p = Math.max(p, +x[1] || 1); }
  return p;
}
/* La cumbre llegó después y se puso antes del supermercado, que pasó de 7 a 8. Lo
   guardado de antes (sin `orden8`) se corre una vez: el tiempo, el intento y las
   hojas del supermercado siguen siendo suyos. `sin7`: abrió el 8 sin haber hecho el 7. */
export function corre(m) {
  if (m.orden8) return m; m.orden8 = 1; for (const o of [m.mejor, m.tab]) for (const q of ["solo", "robot", "linea"]) if (o && o[q + 7] !== undefined) { o[q + 8] = o[q + 7]; delete o[q + 7]; m.sin7 = 1; }
  if (Array.isArray(m.hojas)) m.hojas = m.hojas.map(n => (n > 69 && n < 80 ? n + 10 : n)); if (m.paso === 7) { m.paso = 8; m.sin7 = 1; } return m;
}
export const abiertos = paso => Math.min(TOPE, Math.max(0, paso | 0) + 1);
