// Cómo se mueve cada arma: dónde se sostiene, cuánto patea y cada recarga
// escrita como pistas (ver pistas.js). Metros y grados; x derecha, y arriba, z
// hacia el ojo. Sin Three ni DOM.
//   cadera: [x, y, z, rx, ry, rz] de la empuñadura en la pantalla.
//   ojo: distancia del ojo al alza con el arma encarada.
//   pat: impulso de cada tiro [x, y, z, rx, ry, rz]; k y c, el resorte.
//   recarga: 'entera' | 'vacia' | 'inicio' | 'cartucho' | 'fin' → pistas:
//     arma: cuánto se corre el arma; huesos: { nombre: pista relativa a su reposo };
//     izq/der: [p, toma, arco x, y, z]; ev: [p, sonido, impulso, acción].

// Cargador que entra por el mango (inclinado `R`): `s` es cuánto baja por el eje.
const mango = (R) => (s, x = 0) => [x, -s * Math.cos(R), s * Math.sin(R)];

function pistola() {
  const m = mango(.298), b = [-.05, -.27, .10, 24, 8, -26], fuera = (s) => m(s);
  const entra = [[.16, ...b], [.30, ...b], [.44, ...fuera(.125), 3, 0, -4], [.50, ...fuera(.075)], [.555, ...fuera(.013)], [.61, ...fuera(.011)], [.64, 0, 0, 0]];
  const mag = (f) => [[0, 0, 0, 0], [.10, 0, 0, 0], [.135, ...m(.03)], [.135, ...b], ...entra.map((k) => [k[0] * f, ...k.slice(1)]).filter((k) => k[0] > .14)];
  const pose = [[0], [.09, -.022, .050, .01, 12, 10, -12], [.17, -.040, .082, .02, 19, 17, -25], [.40, -.048, .092, .02, 23, 20, -30], [.56, -.044, .094, .02, 22, 18, -26]];
  const v = .84;
  return {
    entera: { arma: [...pose, [.72, -.022, .052, .01, 10, 8, -10], [.88, 0, .004, 0, 1, 0, 1], [1]], huesos: { cargador: mag(1) }, izq: [[0, 'apoyo'], [.05, 'apoyo'], [.24, 'carga', -.03, -.05, .03], [.555, 'carga'], [.61, 'empuja', -.02, -.03, 0], [.66, 'empuja'], [.84, 'apoyo', -.03, -.02, 0], [1, 'apoyo']],
      ev: [[.11, 'peine-fuera', [0, .10, 0, 30, 0, 20], 'suelta'], [.46, 'roce', [0, .02, 0, 10, 0, 0]], [.64, 'peine-dentro', [0, .42, 0, 70, -10, 30]]] },
    vacia: { arma: [...pose.map((k) => [k[0] * v, ...k.slice(1)]), [.60, -.046, .064, .02, 6, 24, 2], [.70, -.050, .058, .035, 4, 27, 8], [.77, -.044, .056, .02, 6, 22, 4], [.92, 0, .004, 0, 1, 0, 1], [1]], huesos: { cargador: mag(v), corredera: [[0, 0, 0, .034], [.655, 0, 0, .034], [.70, 0, 0, .0365], [.722, 0, 0, .0365], [.738, 0, 0, 0], [1]] },
      izq: [[0, 'apoyo'], [.04, 'apoyo'], [.20, 'carga', -.03, -.05, .03], [.466, 'carga'], [.512, 'empuja', -.02, -.03, 0], [.55, 'empuja'], [.65, 'tira', -.05, .03, .02], [.722, 'tira'], [.76, 'tiraya'], [.90, 'apoyo', -.04, -.01, .02], [1, 'apoyo']],
      ev: [[.095, 'peine-fuera', [0, .10, 0, 30, 0, 20], 'suelta'], [.38, 'roce', [0, .02, 0, 10, 0, 0]], [.537, 'peine-dentro', [0, .42, 0, 70, -10, 30]], [.66, 'corredera-atras', [0, 0, .12, 14, 0, 0]], [.735, 'corredera', [0, -.05, -.42, -60, 0, -25], 'suelta-corredera']] },
  };
}

export const GUIONES = {
  cascarita: { cadera: [.086, -.124, -.318, 1.5, 3, -2.5], ojo: .34, pat: [.02, .25, 1.15, 150, 16, 26], k: 330, c: 25, abre: 'corredera', ciclo: .085, fuego: .17, humo: .5, vaina: [.0046, .019], recarga: pistola() },
};
export const guion = (id) => GUIONES[id] ?? GUIONES.cascarita;
// Lo que se hace sin importar el arma, con reloj propio (p = tiempo / duración).
export const SACA = [[0, .03, -.30, .06, -48, 12, 18], [.45, .004, -.03, .01, -7, -3, 5], [.72, 0, .006, 0, 2.2, 0, -1], [1]];
export const BAJA = [[0], [.35, .01, -.06, .02, -9, 4, 6], [1, .03, -.32, .07, -46, 12, 18]];
