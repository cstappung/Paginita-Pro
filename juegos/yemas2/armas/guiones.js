// Cómo se mueve cada arma: dónde se sostiene, cuánto patea y cada recarga
// escrita como pistas (ver pistas.js). Metros y grados; x derecha, y arriba, z
// hacia el ojo. Sin Three ni DOM.
//   cadera: [x, y, z, rx, ry, rz] de la empuñadura en la pantalla.
//   ojo: distancia del ojo al alza con el arma encarada.
//   pat: impulso de cada tiro [x, y, z, rx, ry, rz]; k y c, el resorte.
//   recarga: 'entera' | 'vacia' | 'inicio' | 'cartucho' | 'fin' → pistas:
//     arma: cuánto se corre el arma; huesos: { nombre: pista relativa a su reposo };
//     izq/der: [p, toma, arco x, y, z]; ev: [p, sonido, impulso, acción];
//     ve: { hueso: [[a, b], …] } tramos en que se ve (de los que nombra `oculta`
//     —escondidos en reposo— o `salen` —a la vista en reposo—).
//     '<fase>-vacia' reemplaza a la fase cuando el arma quedó sin balas.
//   tras: pista(s) después de cada tiro (corredera de mano, cerrojo, sartenazo).
//   mueve: lo que se mueve solo (tambores, engranes, agujas).

// Cargador que entra por el mango (inclinado `R`): `s` es cuánto baja por el eje.
const mango = (R) => (s, x = 0) => [x, -s * Math.cos(R), s * Math.sin(R)];

function pistola() {
  const m = mango(.298), b = [-.05, -.27, .10, 24, 8, -26], fuera = (s) => m(s);
  const entra = [[.16, ...b], [.30, ...b], [.44, ...fuera(.125), 3, 0, -4], [.50, ...fuera(.075)], [.555, ...fuera(.013)], [.61, ...fuera(.011)], [.64, 0, 0, 0]];
  const mag = (f) => [[0, 0, 0, 0], [.10, 0, 0, 0], [.135, ...m(.03)], [.135, ...b], ...entra.map((k) => [k[0] * f, ...k.slice(1)]).filter((k) => k[0] > .14)];
  const pose = [[0], [.09, -.022, .050, .01, 12, 10, -12], [.17, -.040, .082, .02, 19, 17, -25], [.40, -.048, .092, .02, 23, 20, -30], [.56, -.044, .094, .02, 22, 18, -26]];
  const v = .84;
  // `salto`: el cargador viejo cae y la mano pasa al nuevo, que aparece abajo; ahí la mano se suelta de a poco.
  return {
    entera: { salto: .135, arma: [...pose, [.72, -.022, .052, .01, 10, 8, -10], [.88, 0, .004, 0, 1, 0, 1], [1]], huesos: { cargador: mag(1) }, izq: [[0, 'apoyo'], [.05, 'apoyo'], [.24, 'carga', -.03, -.05, .03], [.555, 'carga'], [.61, 'empuja', -.02, -.03, 0], [.66, 'empuja'], [.84, 'apoyo', -.03, -.02, 0], [1, 'apoyo']],
      ev: [[.11, 'peine-fuera', [0, .10, 0, 30, 0, 20], 'suelta'], [.46, 'roce', [0, .02, 0, 10, 0, 0]], [.64, 'peine-dentro', [0, .42, 0, 70, -10, 30]]] },
    vacia: { salto: .135, arma: [...pose.map((k) => [k[0] * v, ...k.slice(1)]), [.60, -.046, .064, .02, 6, 24, 2], [.70, -.050, .058, .035, 4, 27, 8], [.77, -.044, .056, .02, 6, 22, 4], [.92, 0, .004, 0, 1, 0, 1], [1]], huesos: { cargador: mag(v), corredera: [[0, 0, 0, .034], [.655, 0, 0, .034], [.70, 0, 0, .0365], [.722, 0, 0, .0365], [.738, 0, 0, 0], [1]] },
      izq: [[0, 'apoyo'], [.04, 'apoyo'], [.20, 'carga', -.03, -.05, .03], [.466, 'carga'], [.512, 'empuja', -.02, -.03, 0], [.55, 'empuja'], [.65, 'tira', -.05, .03, .02], [.722, 'tira'], [.76, 'tiraya'], [.90, 'apoyo', -.04, -.01, .02], [1, 'apoyo']],
      ev: [[.095, 'peine-fuera', [0, .10, 0, 30, 0, 20], 'suelta'], [.38, 'roce', [0, .02, 0, 10, 0, 0]], [.537, 'peine-dentro', [0, .42, 0, 70, -10, 30]], [.66, 'corredera-atras', [0, 0, .12, 14, 0, 0]], [.735, 'corredera', [0, -.05, -.42, -60, 0, -25], 'suelta-corredera']] },
  };
}

// Corre una pieza `s` metros por el eje `e` y la gira en torno a `c`
// (medido desde el origen de su hueso): devuelve la clave [x, y, z, rx, ry, rz].
const RAD = Math.PI / 180;
export function gira(c, r, m = [0, 0, 0]) {
  const [a, b, d] = r.map((x) => x * RAD), [x0, y0, z0] = c, x1 = x0 * Math.cos(d) - y0 * Math.sin(d), y1 = x0 * Math.sin(d) + y0 * Math.cos(d), y2 = y1 * Math.cos(a) - z0 * Math.sin(a), z2 = y1 * Math.sin(a) + z0 * Math.cos(a);
  return [x0 - (x1 * Math.cos(b) + z2 * Math.sin(b)) + m[0], y0 - y2 + m[1], z0 - (-x1 * Math.sin(b) + z2 * Math.cos(b)) + m[2], ...r];
}
const por = (v, k) => v.map((x) => x * k), LEVE = [0, .004, 0, 1, 0, 1];
// El arma se ladea hasta `Z` en `a`, se queda ahí con un leve vaivén y vuelve desde `b`.
const posa = (Z, a, b, ...m) => [[0], [a * .5, ...por(Z, .5)], [a, ...Z], ...m, [b, ...por(Z, .95)], [b + (1 - b) * .62, ...LEVE], [1]];

// Recarga de cargador: la mano lo suelta, lo baquetea (`gira`), se lo lleva fuera
// de la vista (`baja`) y vuelve con otro. Con el arma vacía, después tira de `remate`.
function peine({ Z, Z2, eje, corto = .018, largo = .14, c = [0, 0, 0], ladeo = [0, 0, 0], baja, hueso = 'cargador', vz = .78, remate, golpes = [[0, .10, .02, 22, 0, 10], [0, .40, 0, 60, -8, 22]] }) {
  const va = (s, k) => gira(c, por(ladeo, k), por(eje, s)), mag = (f) => [[0], [.20 * f], [.235 * f, ...va(corto * .5, 1)], [.31 * f, ...va(largo, 1.1)], [.385 * f, ...baja], [.43 * f, ...baja], [.545 * f, ...va(largo, .9)], [.60 * f, ...va(corto, .9)], [.625 * f, ...va(corto * .8, .8)], [.655 * f], [1]];
  const mano = (f) => [[0, 'apoyo'], [.03 * f, 'apoyo'], [.17 * f, 'carga', -.04, -.04, .03], [.69 * f, 'carga']];
  const ev = (f) => [[.205 * f, 'peine-fuera', golpes[0]], [.60 * f, 'roce', [0, .03, 0, 6, 0, 3]], [.65 * f, 'peine-dentro', golpes[1]]];
  const R = remate, r = R.rec, q = R.queda ? r : 0;
  return {
    entera: { arma: posa(Z, .16, .74, [.31, ...por(Z, 1.08)], [.56, ...por(Z, .98)], [.645, ...por(Z, 1.02)]), huesos: { [hueso]: mag(1) }, izq: [...mano(1), [.87, 'apoyo', -.03, -.03, .02], [1, 'apoyo']], ev: ev(1) },
    vacia: {
      arma: posa(Z, .13, .86, [.24, ...por(Z, 1.08)], [.44, ...por(Z, .98)], [.53, ...por(Z, 1.02)], [.66, ...Z2], [.80, ...Z2]),
      huesos: { [hueso]: mag(vz), ...R.huesos, [R.hueso]: R.pista ?? [[0, 0, 0, q], [.695, 0, 0, q], [.755, 0, 0, r], [.775, 0, 0, r], [.795], [1]] },
      izq: R.der ? [...mano(vz), [.70, 'apoyo', -.03, -.03, .02], [1, 'apoyo']] : [...mano(vz), [.675, R.toma ?? 'tira', -.05, .03, .02], [.775, R.toma ?? 'tira'], ...(R.sigue ? [[.80, R.toma ?? 'tira']] : [[.805, 'tiraya']]), [.93, 'apoyo', -.04, -.01, .02], [1, 'apoyo']],
      ...(R.der && { der: R.der }), ev: [...ev(vz), [.70, 'cerrojo-atras', [0, -.02, .16, 14, 0, 4]], [.785, 'cerrojo', [0, -.03, -.34, -40, 0, -14]]],
    },
  };
}

// La escopeta: cada cartucho entra por abajo, empujado con el pulgar.
function escopeta() {
  const Z = [-.055, .060, -.05, 14, 16, -40], off = [-.16, -.34, .06], ocu = (a, b) => ({ cartucho: [[a, b]] }), bomba = (a, b, c, d) => [[0], [a], [b, 0, 0, .084], [c, 0, 0, .084], [d], [1]];
  return {
    inicio: { arma: [[0], [.6, ...por(Z, .9)], [1, ...Z]], huesos: { cartucho: [[0, ...off], [1, ...off]] }, izq: [[0, 'apoyo'], [.12, 'apoyo'], [.85, 'carga', -.04, -.03, .02], [1, 'carga']], ve: ocu(.8, 2), ev: [] },
    cartucho: {
      arma: [[0, ...Z], [.40, ...por(Z, 1.04)], [.62, -.054, .067, -.056, 17, 16, -39], [1, ...Z]],
      huesos: { cartucho: [[0, ...off], [.34, -.012, -.085, .120, 26, 0, 0], [.48, 0, -.042, .105, 14, 0, 0], [.62, 0, -.006, .055, 2, 0, 0], [.72, 0, 0, .02], [.74, ...off], [1, ...off]] },
      izq: [[0, 'carga'], [.46, 'carga'], [.60, 'mete', 0, -.004, 0], [.72, 'mete'], [1, 'carga', -.02, -.03, .02]], ve: ocu(0, .73), ev: [[.44, 'roce', [0, .04, 0, 6, 0, 0]], [.63, 'cartucho', [0, .14, -.03, 26, 0, 6]]],
    },
    fin: { arma: [[0, ...Z], [.45, ...por(Z, .55)], [.85, ...LEVE], [1]], huesos: { cartucho: [[0, ...off], [1, ...off]] }, izq: [[0, 'carga'], [.55, 'apoyo', -.03, 0, 0], [1, 'apoyo']], ev: [[.56, 'roce']] },
    'fin-vacia': { arma: [[0, ...Z], [.34, ...por(Z, .6)], [.55, -.006, .02, .03, 8, 4, -12], [.72, -.002, .012, -.01, 2, 2, -6], [1]], huesos: { cartucho: [[0, ...off], [1, ...off]], bomba: bomba(.40, .56, .60, .76), cerrojo: bomba(.40, .56, .60, .76) }, izq: [[0, 'carga'], [.36, 'apoyo', -.03, 0, 0], [1, 'apoyo']], ev: [[.42, 'bomba-atras', [0, -.02, .20, 18, 0, 0]], [.66, 'bomba', [0, .02, -.32, -26, 0, 0]]] },
  };
}

// El revólver se parte: el tambor sube solo, la estrella empuja las seis vainas y entra el cargador redondo.
function partido() {
  const Z = [-.055, .060, .015, 22, 14, -16], ab = [-52, 0, 0], C = [-.28, -.22, -.04, 20, 0, 30];
  return { entera: {
    arma: [[0], [.07, -.03, .04, .01, 14, 8, -10], [.13, ...Z], [.20, -.06, .10, .03, 66, 12, -14], [.27, -.06, .10, .03, 64, 12, -14], [.36, -.05, .045, -.07, 10, 14, -18], [.60, -.05, .040, -.07, 9, 14, -18], [.72, -.04, .055, .015, 18, 10, -8], [.79, -.02, .03, .0, 4, 4, 4], [.90, ...LEVE], [1]],
    huesos: { basculante: [[0], [.075], [.125, 0, 0, 0, ...ab], [.71, 0, 0, 0, ...ab], [.775], [1]], estrella: [[0], [.185], [.205, 0, 0, .022], [.26, 0, 0, .022], [.31], [1]], cargador: [[0, ...C], [.34, ...C], [.42, -.10, -.06, .06, 6, 0, 10], [.47, 0, 0, .062], [.52, 0, 0, .046], [.575], [.61], [.63, 0, 0, .02], [1, 0, 0, .02]] },
    ve: { cargador: [[.33, .615]], casquillos: [[0, .20], [.585, 2]] },
    izq: [[0, 'apoyo'], [.055, 'canon', -.02, 0, -.02], [.14, 'canon'], [.32, 'carga', -.05, -.06, .02], [.60, 'carga'], [.70, 'canon', -.05, -.03, 0], [.80, 'canon'], [.92, 'apoyo', -.02, -.02, 0], [1, 'apoyo']],
    ev: [[.085, 'abre', [0, .04, 0, 16, 0, 6]], [.20, 'vainas', [0, .16, .06, 26, 0, 0], 'casquillos'], [.53, 'roce'], [.575, 'tambor', [0, .02, -.18, -14, 0, 0]], [.612, 'roce', null, 'suelta'], [.77, 'cierra', [0, .24, 0, 46, 0, -16]]],
  } };
}

// La escopeta de dos cañones: se quiebra, saltan los dos cartuchos y entran dos nuevos juntos.
function doble() {
  const Z = [-.045, .060, .02, 12, 14, -14], ab = [-38, 0, 0], C = [-.30, -.24, -.02, 16, 0, 28], k = [[0, ...C], [.30, ...C], [.40, -.10, -.06, .09, 5, 0, 8], [.45, 0, .004, .098], [.515, 0, 0, .058], [.575], [1]];
  return { entera: {
    arma: [[0], [.07, -.02, .03, .01, 6, 6, -8], [.14, ...Z], [.19, -.045, .075, .03, 30, 13, -13], [.27, -.045, .07, .025, 22, 14, -14], [.38, -.045, .040, -.06, 10, 13, -14], [.68, -.045, .040, -.06, 10, 13, -14], [.775, -.02, .04, .0, 2, 5, 0], [.90, ...LEVE], [1]],
    huesos: { palanca: [[0], [.05], [.085, 0, 0, 0, 0, -34, 0], [.70, 0, 0, 0, 0, -34, 0], [.765], [1]], canones: [[0], [.085], [.145, 0, 0, 0, ...ab], [.69, 0, 0, 0, ...ab], [.76], [1]], carga1: k, carga2: k },
    ve: { carga1: [[0, .18], [.29, 2]], carga2: [[0, .18], [.29, 2]] },
    izq: [[0, 'apoyo'], [.17, 'apoyo'], [.29, 'carga', -.05, -.06, .02], [.585, 'carga'], [.68, 'apoyo', -.04, -.02, 0], [1, 'apoyo']],
    ev: [[.055, 'palanca', [0, .03, 0, 8, 0, 6]], [.14, 'abre', [0, .10, 0, 30, 0, 0]], [.18, 'vainas', [0, .10, .10, 18, 0, 0], 'suelta'], [.50, 'roce'], [.565, 'cartucho', [0, .02, -.22, -18, 0, 0]], [.755, 'cierra', [0, .34, 0, 60, 0, -14]]],
  } };
}

// La ametralladora: tapa arriba, caja fuera, caja nueva, cinta a su sitio, tapa y palanca.
function deCinta() {
  const Z = [-.035, .035, .03, 12, 16, -18], B = [-.24, -.40, .10, 0, 0, 40], F = (f, vacia) => ({
    arma: posa(Z, .07, vacia ? .90 : .84, [.20 * f, -.04, .045, .03, 14, 18, -22], [.44 * f, -.04, .05, .03, 15, 18, -24], [.64 * f, -.03, .030, .035, 8, 14, -12], [.80 * f, -.03, .034, .03, 9, 13, -12]),
    huesos: { tapa: [[0], [.075 * f], [.135 * f, 0, 0, 0, -78, 0, 0], [.155 * f, 0, 0, 0, -72, 0, 0], [.745 * f, 0, 0, 0, -72, 0, 0], [.79 * f], [1]], caja: [[0], [.215 * f], [.25 * f, -.02, -.012, 0, 0, 0, 6], [.32 * f, ...B], [.38 * f, ...B], [.475 * f, -.03, -.016, 0, 0, 0, 8], [.52 * f], [1]], cinta: [[0], [.17 * f], [.55 * f, -.035, -.055, 0, 0, 0, 40], [.60 * f, -.03, -.02, 0, 0, 0, 26], [.655 * f, 0, .018, 0, 0, 0, 8], [.685 * f], [1]], ...(vacia && { cerrojo: [[0, 0, 0, .06], [.845, 0, 0, .06], [.862], [.885], [.915, 0, 0, .06], [1, 0, 0, .06]] }) },
    ve: { cinta: [[0, .19 * f], [.52 * f, 2]] },
    izq: [[0, 'apoyo'], [.015, 'apoyo'], [.072 * f, 'tapa', -.03, .02, 0], [.14 * f, 'tapa'], [.205 * f, 'carga', -.05, 0, 0], [.53 * f, 'carga'], [.59 * f, 'cinta', -.04, .02, 0], [.685 * f, 'cinta'], [.735 * f, 'tapa', -.02, .04, 0], [.795 * f, 'tapa'], [.90 * f, 'apoyo', -.04, 0, 0], [1, 'apoyo']],
    ev: [[.08 * f, 'tapa-abre', [0, .10, 0, 24, 0, 8]], [.22 * f, 'peine-fuera', [0, .06, 0, 8, 0, -16]], [.47 * f, 'roce'], [.515 * f, 'caja', [0, .30, 0, 26, 0, 34]], [.62 * f, 'cinta', [0, .02, 0, 4, 0, 6]], [.68 * f, 'cinta', [0, -.06, 0, -10, 0, 0]], [.782 * f, 'tapa', [0, -.30, 0, -40, 0, 0]], ...(vacia ? [[.86, 'cerrojo', [0, 0, -.16, -10, 0, 0]], [.895, 'cerrojo-atras', [0, 0, .22, 16, 0, 0]]] : [])],
    ...(vacia && { der: [[0, 'fuera'], [.775, 'fuera'], [.838, 'tiraDer', .04, .04, .02], [.918, 'tiraDer'], [.975, 'gatillo', .03, .02, .02], [1, 'gatillo']] }),
  });
  return { entera: F(1), vacia: F(.90, true) };
}

// El fusil de cerrojo. El mismo gesto sirve para después de cada tiro y para terminar la recarga vacía.
const cerrojo = (a, b) => { const e = (x) => a + (b - a) * x, L = 64; return {
  cerrojo: [[0], [e(.30)], [e(.40), 0, 0, 0, 0, 0, L], [e(.55), 0, 0, .072, 0, 0, L], [e(.60), 0, 0, .072, 0, 0, L], [e(.74), 0, 0, 0, 0, 0, L], [e(.82)], [1]],
  der: [[Math.max(0, e(.06)), 'gatillo'], [e(.27), 'perilla', .03, .02, .01], [e(.82), 'perilla'], [Math.min(1, e(1)), 'gatillo', .02, .01, .01]],
  ev: [[e(.31), 'cerrojo-sube', [0, .04, 0, 8, 0, -20]], [e(.42), 'cerrojo-atras', [0, -.02, .20, 18, 0, 0]], [e(.53), null, null, 'casquete'], [e(.62), 'cerrojo', [0, 0, -.26, -20, 0, 0]], [e(.76), 'cerrojo-baja', [0, -.05, 0, -8, 0, 22]]],
}; };
function deCerrojo() {
  const Z = [-.030, .050, .03, 12, 12, -22], c = cerrojo(.62, .98), R = peine({ Z, Z2: [-.01, .02, .02, 6, 5, -8], eje: [0, -1, 0], corto: .02, largo: .11, c: [0, .05, -.165], ladeo: [9, 0, 0], baja: [-.12, -.36, .10, 30, 0, 10], vz: .72, remate: { hueso: 'cerrojo', rec: .072, pista: c.cerrojo, der: [[0, 'gatillo'], ...c.der] } });
  R.vacia.ev = [...R.vacia.ev.slice(0, 3), ...c.ev]; return R;
}

// La Fotónica: la cápsula salta con un resorte, se cambia y se aprieta hasta que engancha.
function capsula() {
  const Z = [-.050, .010, -.06, 12, 20, -14], B = [-.20, -.34, .10, 0, 0, 50], F = {
    arma: posa(Z, .13, .84, [.30, -.050, .014, -.06, 14, 20, -16], [.62, -.050, .004, -.06, 9, 19, -12]),
    huesos: { palanca: [[0], [.12], [.185, 0, 0, 0, -58, 0, 0], [.72, 0, 0, 0, -58, 0, 0], [.78], [1]], cargador: [[0], [.18], [.20, 0, .026, 0], [.31, 0, .022, 0], [.37, -.03, .075, 0, 0, 0, 14], [.44, ...B], [.48, ...B], [.585, -.02, .070, 0, 0, 0, 8], [.63, 0, .026, 0], [.655, 0, .023, 0], [.685], [1]] },
    izq: [[0, 'apoyo'], [.03, 'apoyo'], [.115, 'tira', -.04, .02, .02], [.19, 'tira'], [.30, 'carga', -.03, .06, 0], [.695, 'carga'], [.725, 'tira', -.03, .03, 0], [.785, 'tira'], [.92, 'apoyo', -.04, 0, 0], [1, 'apoyo']],
    ev: [[.13, 'palanca', [0, .03, 0, 6, 0, 8]], [.185, 'capsula-fuera', [0, .08, 0, 14, 0, 0]], [.63, 'roce'], [.675, 'capsula-dentro', [0, -.34, 0, -34, 0, 0]], [.745, 'palanca', [0, .03, 0, 6, 0, -10]], [.80, 'carga-luz']],
  }; return { entera: F };
}

// La Alborada: se abre la jaula, sale el corazón gastado, entra uno nuevo y se le da cuerda.
function corazon() {
  const Z = [-.050, .010, -.06, 13, 20, -14], B = [-.18, -.38, .14, 0, 0, 30], F = {
    arma: posa(Z, .11, .88, [.28, -.05, .017, -.06, 16, 20, -17], [.55, -.05, .007, -.06, 10, 19, -12], [.70, -.045, .010, -.05, 9, 17, -10]),
    huesos: { jaula: [[0], [.075], [.125, 0, 0, 0, -74, 0, 0], [.145, 0, 0, 0, -68, 0, 0], [.575, 0, 0, 0, -68, 0, 0], [.62], [1]], corazon: [[0], [.215], [.27, -.01, .08, 0], [.34, ...B, 0, 0, 0], [.40, ...B, 0, 0, 0], [.485, -.01, .08, 0], [.535], [1]], manivela: [[0], [.70], [.90, 0, 0, 0, -720, 0, 0], [1, 0, 0, 0, -720, 0, 0]], engrane: [[0], [.70], [.90, 0, 0, 0, 1080, 0, 0], [1, 0, 0, 0, 1080, 0, 0]] },
    izq: [[0, 'apoyo'], [.015, 'apoyo'], [.07, 'jaula', -.03, .03, 0], [.135, 'jaula'], [.205, 'carga', -.02, .05, 0], [.545, 'carga'], [.575, 'jaula', -.01, .05, 0], [.625, 'jaula'], [.695, 'tira', -.04, 0, .02], [.905, 'tira'], [.97, 'apoyo', -.04, 0, 0], [1, 'apoyo']],
    ev: [[.08, 'tapa-abre', [0, .06, 0, 12, 0, 6]], [.225, 'corazon-fuera', [0, .10, 0, 12, 0, 0]], [.53, 'corazon-dentro', [0, -.30, 0, -30, 0, 0]], [.61, 'tapa', [0, -.16, 0, -18, 0, 0]], [.705, 'cuerda'], [.79, 'cuerda'], [.875, 'cuerda'], [.905, 'carga-luz', [0, .06, 0, 8, 0, 0]]],
  }; return { entera: F };
}

// La Burbujera: se destapa el frasco, se saca, entra uno lleno, se gira y la turbina sopla.
function frasco() {
  const Z = [-.030, .000, -.05, 10, 14, 6], B = [-.24, -.34, .12, 0, 0, 60], A = [-.045, .056, 0], F = {
    arma: posa(Z, .12, .86, [.27, -.030, .008, -.05, 13, 15, 2], [.60, -.030, -.004, -.05, 8, 13, 9]),
    huesos: { cargador: [[0], [.12], [.19, 0, 0, 0, 0, 0, 34], [.215, 0, 0, 0, 0, 0, 34], [.285, ...A, 0, 0, 20], [.37, ...B], [.43, ...B], [.53, ...A, 0, 0, -18], [.60, 0, 0, 0, 0, 0, -30], [.68], [1]], rueda: [[0], [.70], [.90, 0, 0, 0, 0, 0, 360], [1, 0, 0, 0, 0, 0, 360]] },
    izq: [[0, 'apoyo'], [.02, 'apoyo'], [.105, 'carga', -.05, .02, .02], [.13, 'carga'], [.69, 'carga'], [.74, 'carga', -.05, .02, .01], [.90, 'apoyo', -.03, 0, 0], [1, 'apoyo']],
    ev: [[.135, 'roce'], [.215, 'corcho', [0, .10, 0, 12, 0, 10]], [.50, 'glu'], [.595, 'peine-dentro', [0, -.22, 0, -20, 0, -10]], [.66, 'seguro'], [.72, 'sopla', [0, .06, 0, 8, 0, 0]]],
  }; return { entera: F };
}
// La Centella: sale la botella gastada, entra una cargada y la dínamo la despierta.
function leyden() {
  const Z = [-.040, .012, -.05, 11, 22, -8], B = [-.22, -.34, .14, 0, 0, 30], A = [-.070, .014, 0], F = {
    arma: posa(Z, .11, .88, [.26, -.040, .018, -.05, 14, 23, -12], [.52, -.040, .006, -.05, 8, 20, -5], [.70, -.036, .012, -.05, 9, 18, -8]),
    huesos: { cargador: [[0], [.135], [.20, ...A], [.30, ...B], [.37, ...B], [.47, ...A], [.535], [1]], manivela: [[0], [.66], [.88, 0, 0, 0, -1080, 0, 0], [1, 0, 0, 0, -1080, 0, 0]], engrane: [[0], [.66], [.88, 0, 0, 0, 1620, 0, 0], [1, 0, 0, 0, 1620, 0, 0]] },
    izq: [[0, 'apoyo'], [.02, 'apoyo'], [.10, 'carga', -.05, .01, .02], [.13, 'carga'], [.545, 'carga'], [.58, 'carga', -.05, .01, .02], [.655, 'tira', -.04, .01, .02], [.67, 'tira'], [.885, 'tira'], [.96, 'apoyo', -.04, 0, 0], [1, 'apoyo']],
    ev: [[.14, 'chispazo', [0, .06, 0, 9, 0, 6]], [.525, 'peine-dentro', [0, -.18, 0, -18, 0, -8]], [.54, 'chispazo'], [.67, 'cuerda'], [.75, 'cuerda'], [.83, 'cuerda'], [.885, 'carga-luz', [0, .06, 0, 8, 0, 0]]],
  }; return { entera: F };
}

const gradual = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x)), hacia = (a, k, v, r, dt) => (a[k] = (a[k] ?? 0) + (v - (a[k] ?? 0)) * (1 - Math.exp(-dt * r)));
const BATE = { eje: [-1, 0, 0], corto: .014, largo: .13, baja: [-.34, -.34, .08, 0, 0, 50] };
const ANIMA = {
  // el batidor se embala mientras hay fuego y se queda girando solo
  batidora(a, { dt, ciclo }) { const v = hacia(a, 'vel', ciclo < .12 ? 46 : 0, ciclo < .12 ? 14 : 2.2, dt), h = a.huesos; h.batidor.rotation.z -= v * dt; h.engrane.rotation.x += v * dt * .42; h.perilla.rotation.y += v * dt * .15; },
  benedictina(a, { ciclo, tiro }) { a.huesos.haz.rotation.z = (tiro % 3 - 1 + gradual(ciclo / .055)) * 2 * Math.PI / 3; },
  codorniz(a, { ciclo, tiro, p, pista }) { const h = a.huesos; if (!pista) h.tambor.rotation.z = (tiro % 6 - 1 + gradual((ciclo - .06) / .10)) * Math.PI / 3; else h.tambor.rotation.z = p > .2 ? 0 : h.tambor.rotation.z; h.martillo.rotation.x = ciclo < .05 ? 0 : .62 * gradual((ciclo - .05) / .12); },
  docena(a, { ciclo, pista }) { if (!pista) a.huesos.cinta.position.x = a.huesos.cinta.userData.reposo.x - .014 * (1 - gradual(ciclo / .07)); },
  fotonica(a, { dt, e, d, t, ciclo }) { a.huesos.aguja.rotation.z = hacia(a, 'ag', 1.0 - 2.0 * tope01((e.balas ?? 0) / (e.cargador || d.cargador || 20)), 9, dt) + Math.sin(t * 31) * .015 + (ciclo < .12 ? Math.sin(ciclo * 90) * .12 : 0); },
  alborada(a, { t, dt, ciclo, pista, p }) { const h = a.huesos; h.corazon.rotation.y += dt * (.9 + 9 * Math.exp(-ciclo * 3)); h.corazon.scale.setScalar(1 + .035 * Math.sin(t * 5) ** 8); h.diapason.position.x = h.diapason.userData.reposo.x + .0032 * Math.sin(ciclo * 260) * Math.exp(-ciclo * 4.5); if (!pista) h.engrane.rotation.x = 0; void p; },
  // la turbina se embala con cada soplido y la rueda pasa al aro siguiente, recién mojado
  burbujera(a, { dt, ciclo, tiro, pista }) { const h = a.huesos; h.turbina.rotation.z -= hacia(a, 'vel', ciclo < .25 || pista ? 60 : 7, ciclo < .25 ? 16 : 1.6, dt) * dt; if (!pista) h.rueda.rotation.z = (tiro % 4 - 1 + gradual((ciclo - .08) / .22)) * Math.PI / 2; h.palanca.rotation.x = -.7 * gradual(1 - ciclo / .3); },
  // la chispa sube por los cuernos; el arpón que salió vuelve a asomar desde la caja
  centella(a, { t, ciclo, e, pista }) { const h = a.huesos, s = t * 1.7 % 1, v = ciclo < .55; for (let i = 0; i < 3; i++) { const on = v ? 0 : Math.abs(s * 3 - i - .5) < .62 && Math.sin(t * 61 + i * 9) > -.6; h[`arco${i + 1}`].scale.set(on ? 1 : .001, on ? 1 + .7 * Math.sin(t * 90 + i * 3) : .001, on ? 1 : .001); }
    h.arpon.position.z = h.arpon.userData.reposo.z + (pista || (e.balas ?? 1) > 0 ? .30 * (1 - gradual((ciclo - .45) / .45)) : .30); h.arpon.visible = ciclo > .42 && ((e.balas ?? 1) > 0 || !!pista); },
};
const tope01 = (x) => Math.min(1, Math.max(0, x));

const LARGA = { tira: [-.60, -.30, -.10], carga: [-.34, -.48, .06] };
export const GUIONES = {
  cascarita: { cadera: [.086, -.124, -.318, 1.5, 3, -2.5], ojo: .34, pat: [.02, .25, 1.15, 150, 16, 26], k: 330, c: 25, abre: 'corredera', ciclo: .085, fuego: .17, humo: .5, vaina: [.0046, .019], recarga: pistola() },
  codorniz: { cadera: [.092, -.128, -.330, 1.5, 3, -2.5], ojo: .36, pat: [.03, .55, 1.9, 330, 26, 50], k: 210, c: 21, ciclo: .1, fuego: .24, humo: .8, guardaVaina: true, vaina: null, casquillos: [.0062, .030, 0, .0145, 6], oculta: ['cargador'], salen: ['casquillos'], sueltos: [[['cargador'], [-.5, -.3, .5]]], recarga: partido(), mueve: ANIMA.codorniz },
  batidora: { cadera: [.090, -.150, -.285, 1.5, 3, -2.5], ojo: .22, pat: [.05, .10, .95, 48, 16, 22], k: 420, c: 27, abre: 'cerrojo', ciclo: .066, fuego: .15, humo: .45, vaina: [.0046, .019], mueve: ANIMA.batidora, codos: { ...LARGA, carga: [-.62, -.36, .02] },
    recarga: peine({ Z: [-.010, .030, .03, 7, -6, 20], Z2: [-.030, .030, .03, 7, 12, 10], ...BATE, remate: { hueso: 'cerrojo', rec: .054, queda: true, sigue: true, pista: [[0, 0, 0, .054], [.655, 0, 0, .054], [.70], [.725], [.785, 0, 0, .054], [1, 0, 0, .054]] } }) },
  merengue: { cadera: [.088, -.142, -.300, 1.5, 3, -2.5], ojo: .24, pat: [.05, .09, .80, 40, 18, 22], k: 460, c: 28, abre: 'cerrojo', ciclo: .05, fuego: .14, humo: .4, vaina: [.0046, .019],
    recarga: peine({ Z: [-.050, .125, -.05, 22, 18, -28], Z2: [-.050, .010, -.07, 9, 14, -8], eje: [0, -Math.cos(.298), Math.sin(.298)], corto: .025, largo: .20, baja: [-.06, -.40, .12, 20, 0, -20], remate: { hueso: 'cerrojo', rec: .034, queda: true } }), codos: { ...LARGA, tira: [-.62, -.52, -.26] } },
  omelet: { cadera: [.094, -.148, -.262, 1.5, 3, -2.5], ojo: .20, pat: [.05, .15, 1.15, 62, 18, 30], k: 360, c: 25, abre: 'cerrojo', noQueda: true, ciclo: .085, fuego: .22, humo: .55, vaina: [.0056, .036], codos: { ...LARGA, tira: [-.55, -.18, .06] },
    recarga: peine({ Z: [-.035, .060, .03, 15, 13, -30], Z2: [-.030, .030, .03, 9, 10, 24], eje: [0, -.952, -.306], corto: .02, largo: .15, c: [0, .056, -.135], ladeo: [24, 0, 0], baja: [-.10, -.40, .14, 30, 0, 14], remate: { hueso: 'cerrojo', rec: .058 } }) },
  benedictina: { cadera: [.096, -.150, -.270, 1.5, 3, -2.5], ojo: .20, pat: [.03, .16, 1.05, 60, 14, 24], k: 380, c: 25, abre: 'cerrojo', ciclo: .055, fuego: .22, humo: .55, vaina: [.0056, .036], mueve: ANIMA.benedictina, codos: LARGA,
    recarga: peine({ Z: [-.035, .055, .03, 14, 12, -26], Z2: [-.045, .025, .03, 8, 16, -14], eje: [0, -1, 0], corto: .016, largo: .15, ladeo: [0, 0, 6], baja: [-.12, -.40, .12, 24, 0, 24], remate: { hueso: 'cerrojo', rec: .056, queda: true, sigue: true, pista: [[0, 0, 0, .056], [.70, 0, 0, .056], [.755], [1]], huesos: { palanca: [[0], [.695], [.755, 0, 0, .05], [.775, 0, 0, .05], [.80], [1]] } } }) },
  revuelta: { cadera: [.096, -.152, -.268, 1.5, 3, -2.5], ojo: .21, pat: [.05, .75, 3.1, 330, 40, 60], k: 190, c: 20, ciclo: .1, fuego: .36, humo: 1, guardaVaina: true, vaina: [.0098, .058, 0xa8322a], oculta: ['cartucho'], codos: LARGA, recarga: escopeta(),
    tras: { dura: .62, flojo: .35, arma: [[0], [.22, 0, .004, 0], [.44, -.004, .016, .028, 7, 3, -9], [.52, -.004, .016, .028, 7, 3, -9], [.70, -.002, .006, -.012, -1, 1, -4], [1]], huesos: { bomba: [[0], [.24], [.44, 0, 0, .084], [.50, 0, 0, .084], [.68], [1]], cerrojo: [[0], [.24], [.44, 0, 0, .084], [.50, 0, 0, .084], [.68], [1]] }, ev: [[.26, 'bomba-atras', [0, -.02, .16, 16, 0, 0]], [.42, null, null, 'casquete'], [.52, 'bomba', [0, .02, -.30, -24, 0, 0]]] } },
  docena: { cadera: [.104, -.158, -.262, 1.5, 3, -2.5], ojo: .20, pat: [.07, .12, 1.0, 44, 22, 30], k: 340, c: 24, abre: 'cerrojo', ciclo: .08, fuego: .28, humo: .7, vaina: [.0062, .044], salen: ['cinta'], corre: [-.03, -.05, .05, -10, 26, 14], codos: { ...LARGA, tapa: [-.55, -.22, .02], cinta: [-.62, -.30, -.04], carga: [-.58, -.42, 0] }, recarga: deCinta(), mueve: ANIMA.docena },
  poche: { cadera: [.096, -.152, -.265, 1.5, 3, -2.5], ojo: .10, pat: [.04, .8, 3.6, 360, 30, 50], k: 170, c: 20, ciclo: .1, fuego: .38, humo: 1, guardaVaina: true, vaina: [.0066, .056], codos: LARGA, trasNoUltima: true, recarga: deCerrojo(),
    tras: { dura: 1.0, flojo: .2, arma: [[0], [.20, 0, .004, 0], [.36, .002, .010, .010, 4, 2, -7], [.55, 0, .012, .026, 7, 2, -5], [.72, 0, .006, -.004, 1, 1, -5], [1]], huesos: { cerrojo: cerrojo(.0, 1).cerrojo }, der: cerrojo(0, 1).der, ev: cerrojo(0, 1).ev } },
  volcan: { cadera: [.094, -.146, -.290, 1.5, 3, -2.5], ojo: .34, pat: [.10, 1.0, 4.4, 520, 60, 90], k: 150, c: 18, ciclo: .1, fuego: .50, humo: 1.4, guardaVaina: true, vaina: null, salen: ['carga1', 'carga2'], sueltos: [[['carga1'], [-.35, .7, 1.7]], [['carga2'], [.2, .9, 1.5]]], codos: LARGA, recarga: doble() },
  fotonica: { cadera: [.090, -.136, -.310, 1.5, 3, -2.5], ojo: .30, pat: [.02, .30, 1.3, 130, 14, 30], k: 260, c: 22, ciclo: .1, fuego: .20, humo: 0, guardaVaina: true, vaina: null, color: [.55, 3.2, 5.2], llega: .5, codos: { tira: [-.50, -.62, -.16], carga: [-.62, -.50, -.30] }, recarga: capsula(), mueve: ANIMA.fotonica },
  alborada: { cadera: [.098, -.150, -.275, 1.5, 3, -2.5], ojo: .22, pat: [.05, .7, 3.6, 260, 30, 60], k: 160, c: 18, ciclo: .1, fuego: .46, humo: 0, ondas: true, guardaVaina: true, vaina: null, color: [5.2, 3.0, .8], codos: { tira: [-.56, -.56, -.14], carga: [-.62, -.52, -.30], jaula: [-.62, -.52, -.30] }, recarga: corazon(), mueve: ANIMA.alborada,
    trasNoUltima: true, tras: { dura: 1.1, flojo: .5, arma: [[0], [.30, -.01, .008, .01, 3, 6, -6], [.80, -.01, .008, .01, 3, 6, -6], [1]], huesos: { manivela: [[0], [.40], [.78, 0, 0, 0, -360, 0, 0], [1, 0, 0, 0, -360, 0, 0]], engrane: [[0], [.40], [.78, 0, 0, 0, 540, 0, 0], [1, 0, 0, 0, 540, 0, 0]] }, izq: [[0, 'apoyo'], [.16, 'apoyo'], [.38, 'tira', -.04, 0, .02], [.79, 'tira'], [.97, 'apoyo', -.04, 0, 0], [1, 'apoyo']], ev: [[.42, 'cuerda'], [.62, 'cuerda']] } },
  burbujera: { cadera: [.096, -.146, -.290, 1.5, 3, -2.5], ojo: .26, pat: [.03, .28, 2.2, 110, 16, 40], k: 190, c: 19, ciclo: .1, fuego: .10, humo: 0, guardaVaina: true, vaina: null, color: [1.6, 2.6, 3.6], llega: .5, codos: { ...LARGA, carga: [-.66, -.34, -.10], tira: [-.66, -.34, -.10] }, recarga: frasco(), mueve: ANIMA.burbujera },
  centella: { cadera: [.098, -.152, -.265, 1.5, 3, -2.5], ojo: .22, pat: [.06, .55, 3.2, 230, 40, 70], k: 170, c: 19, ciclo: .1, fuego: .40, humo: 0, guardaVaina: true, vaina: null, color: [1.2, 2.8, 6.0], codos: { ...LARGA, tira: [-.56, -.56, -.14], carga: [-.66, -.40, -.20] }, recarga: leyden(), mueve: ANIMA.centella,
    trasNoUltima: true, tras: { dura: 1.0, flojo: .4, arma: [[0], [.26, -.008, .008, .01, 3, 6, -6], [.78, -.008, .008, .01, 3, 6, -6], [1]], huesos: { manivela: [[0], [.36], [.76, 0, 0, 0, -360, 0, 0], [1, 0, 0, 0, -360, 0, 0]], engrane: [[0], [.36], [.76, 0, 0, 0, 540, 0, 0], [1, 0, 0, 0, 540, 0, 0]] }, izq: [[0, 'apoyo'], [.14, 'apoyo'], [.34, 'tira', -.04, 0, .02], [.77, 'tira'], [.97, 'apoyo', -.04, 0, 0], [1, 'apoyo']], ev: [[.40, 'cuerda'], [.60, 'cuerda'], [.80, 'cerrojo', [0, .02, -.10, -8, 0, 0]]] } },
  sarten: { cadera: [.150, -.190, -.360, 6, 20, 10], ojo: .36, pat: [0, 0, 0, 0, 0, 0], golpe: true, guardaVaina: true, vaina: null, recarga: {},
    tras: [
      { dura: .75, flojo: 0, arma: [[0], [.10, .10, .09, .06, 26, -34, -44], [.213, -.10, .07, -.13, -28, 6, 34], [.32, -.22, .08, -.10, -34, 40, 66], [.44, -.22, .05, -.05, -28, 40, 68], [.74, -.04, -.03, .02, -10, 8, 16], [1]] },
      { dura: .75, flojo: 0, arma: [[0], [.10, -.24, .05, .03, 20, 34, 58], [.213, .00, .06, -.14, -26, -10, -16], [.32, .05, .07, -.10, -32, -34, -48], [.44, .05, .04, -.05, -26, -34, -50], [.74, .03, -.03, .02, -8, -8, -12], [1]] },
    ] },
};
export const guion = (id) => GUIONES[id] ?? GUIONES.cascarita;
