/* La Escalera Pro de PRO TENIS: tu «nivel de habilidad», como en Wii Sports.
   Qué hace: guarda un número que sube cuando ganas y baja cuando pierdes; al
   llegar a 1000 eres «Pro». El rival se arma según ese número, así que el
   partido siempre queda parejo: ganas, te toca alguien mejor; pierdes, alguien
   más fácil. Aquí solo hay cuentas (sin pantalla) para poder probarlas solas. */
export const PRO = 1000, TOPE = 2400, JUEGOS = 2;                   // meta de «Pro», techo del nivel y juegos para ganar cada partido
const lim = (x, a, b) => Math.max(a, Math.min(b, x));               // deja x entre a y b

/* Qué tan bueno es el rival (0 a 1) para tu nivel: 0 → novato, 1000 → como El Muro, ~1870 → lo máximo. */
export const fuerza = nivel => lim(.03 + nivel * .00052, .03, 1);

/* El rival de turno: la fuerza sale de tu nivel y el nombre, la cancha y la cara
   del personaje de la Copa que más se le parece. `copa` es M.COPA del motor. */
export function rivalDe(nivel, copa) {
  const ia = fuerza(nivel);                                          // cuánto va a jugar
  let n = 0;                                                         // índice del personaje más parecido
  for (let i = 1; i < copa.length; i++) if (Math.abs(copa[i][1] - ia) < Math.abs(copa[n][1] - ia)) n = i;
  return { n, nombre: copa[n][0], piso: copa[n][2], ia };
}

/* El nivel nuevo. `dif` = tus puntos menos los del rival en todo el partido:
   una paliza mueve más que un partido apretado. Sobre 1000 se sube más lento. */
export function sube(nivel, gano, dif) {
  const margen = lim(Math.abs(dif), 0, 12);                          // la diferencia cuenta hasta 12 puntos
  const freno = nivel > PRO ? lim(1 - (nivel - PRO) / 2000, .4, 1) : 1;
  const cambio = gano ? Math.round((60 + 5 * margen) * freno) : -Math.round(40 + 4 * margen);
  return lim(nivel + cambio, 0, TOPE);                               // nunca bajo 0 ni sobre el techo
}
