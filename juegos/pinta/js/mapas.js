/* La Pinta — los mapas, hechos a mano con cajas, cilindros y esferas.
   Cada sólido lleva `c` (color) y a veces `k`, cómo se pinta: zinc,
   casa (con ventanas), madera, container, hoja, barro, cemento, metal.
   Lo mismo que se ve es lo que se toca. `adornos` no se toca. */
(function (raiz, fab) {
  if (typeof module === 'object' && module.exports) module.exports = fab();
  else raiz.PintaMapas = fab();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const taller = () => {
    const S = [], A = [];
    const pon = s => { S.push(s); return s; };
    // `y` es la base, no el centro: se apilan las cosas sin restar.
    const caja = (x, y, z, w, h, l, c, k, mas) => pon({ t: 'caja', x, y: y + h / 2, z, hx: w / 2, hy: h / 2, hz: l / 2, c, k, ...mas });
    const cil = (x, y, z, r, h, c, k) => pon({ t: 'cil', x, y: y + h / 2, z, r, hy: h / 2, c, k });
    const esf = (x, y, z, r, c, k) => pon({ t: 'esf', x, y, z, r, c, k });
    const casa = (x, y, z, w, h, l, c, techo) => { caja(x, y, z, w, h, l, c, 'casa'); caja(x, y + h, z, w + 0.7, 0.18, l + 0.7, techo, 'zinc'); };
    const escala = (x, y, z, n, ancho, dx, dz, c) => { for (let i = 0; i < n; i++) caja(x + dx * i * 0.55, y, z + dz * i * 0.55, dx ? 0.56 : ancho, 0.3 * (i + 1), dz ? 0.56 : ancho, c, 'cemento'); };
    return { S, A, caja, cil, esf, casa, escala };
  };

  /* El cerro: tres terrazas que bajan hacia la plaza, casas de zinc de
     colores, un ascensor, estanques de agua y ropa tendida. */
  function cerro() {
    const { S, A, caja, cil, esf, casa, escala } = taller();
    caja(0, -1, 0, 52, 1, 52, '#b9a184', 'barro');
    caja(0, 0, -13, 44, 3, 8, '#8d7f8e', 'cemento');            // segunda terraza (z −17 a −9)
    caja(0, 0, -20, 44, 6, 6, '#7c7086', 'cemento');            // tercera (z −23 a −17)
    escala(-9, 0, -3.6, 10, 2.6, 0, -1, '#d8cbb4');
    escala(11, 3, -11.6, 10, 2.4, 0, -1, '#d8cbb4');
    // Abajo: la plaza y sus casas
    casa(-16, 0, 4, 6, 3.2, 5, '#e4572e', '#8fa3ad'); casa(-16, 3.38, 4, 3.6, 2.4, 3.4, '#f3a712', '#8fa3ad');
    casa(-15, 0, 13.5, 7, 2.6, 5, '#2e86ab', '#a5b1b5'); casa(16, 0, 3, 5.5, 4, 6, '#57a773', '#9aa8ad');
    casa(15, 0, 13, 6.5, 2.8, 6, '#d1495b', '#8fa3ad'); casa(15.6, 2.98, 13.6, 3.6, 2.2, 3.6, '#edae49', '#a5b1b5');
    casa(0.5, 0, 17, 6, 3, 4, '#8367c7', '#9aa8ad'); casa(-6.5, 0, 18, 3.4, 4.6, 3, '#f2c14e', '#8fa3ad');
    casa(7, 0, -4, 4, 2.4, 4, '#3aafa9', '#a5b1b5');
    // La pileta y el árbol de la plaza
    cil(0, 0, 5, 2.4, 0.55, '#d8cbb4', 'cemento'); cil(0, 0.55, 5, 0.5, 1.8, '#efe6d2', 'cemento'); esf(0, 2.8, 5, 0.75, '#efe6d2', 'cemento');
    for (const [x, z, h] of [[-7.5, 9, 4.6], [7.5, 9.5, 5.2], [19.5, -3.5, 5.6]]) { cil(x, 0, z, 0.32, h, '#7b5233', 'madera'); esf(x, h + 0.7, z, 1.7, '#3f8f4f', 'hoja'); esf(x + 1.1, h, z + 0.5, 1.1, '#52a35c', 'hoja'); }
    // Segunda terraza
    casa(-17, 3, -13, 6, 3, 5, '#ef8354', '#9aa8ad'); casa(-2.5, 3, -14, 5.4, 2.6, 4, '#4f9dda', '#8fa3ad'); casa(4, 3, -13.2, 3.6, 3.8, 3.6, '#e56b9f', '#a5b1b5');
    casa(18, 3, -13, 5, 2.6, 5, '#c8d96f', '#8fa3ad');
    // Tercera
    casa(-12, 6, -20, 6, 2.8, 4, '#f7d08a', '#8fa3ad'); casa(-3, 6, -20.4, 5, 3.6, 3.6, '#5fad8c', '#9aa8ad'); casa(6, 6, -20.2, 5, 2.4, 4, '#d95d39', '#a5b1b5'); casa(18, 6, -20, 5, 3.4, 4, '#7a9cc6', '#8fa3ad');
    // Estanques de agua sobre patas
    for (const [x, y, z] of [[-19, 6.4, -20.4], [14.2, 4.2, 4], [-8, 3, -15.2]]) {
      for (const a of [-1, 1]) for (const b of [-1, 1]) cil(x + a * 0.75, y, z + b * 0.75, 0.1, 1.4, '#6b5b4b', 'madera');
      cil(x, y + 1.4, z, 1.15, 1.7, '#7f8c8d', 'zinc');
    }
    // El ascensor: rieles inclinados y su carro
    for (const x of [-0.7, 0.7]) caja(x + 9, 1.4, -9.5, 0.22, 0.22, 17.4, '#5b4636', 'madera', { p: 0.36 });
    caja(9, 2.9, -7.4, 2.4, 2, 2.2, '#c1121f', 'casa'); caja(9, 4.9, -7.4, 2.8, 0.16, 2.6, '#f1faee', 'zinc');
    // Tablones y pasarelas entre techos
    caja(-11, 3.38, 9, 0.9, 0.14, 7, '#a9744f', 'madera'); caja(-11.6, 3.5, 5.4, 2.6, 0.14, 0.9, '#a9744f', 'madera');
    caja(3.8, 3.2, 14.4, 0.9, 0.14, 7, '#a9744f', 'madera'); caja(9.6, 3, 13.4, 5.4, 0.14, 0.9, '#a9744f', 'madera');
    caja(0.8, 6.9, -13.6, 2.6, 0.14, 0.9, '#a9744f', 'madera'); caja(-9.6, 6.1, -13.4, 9.4, 0.14, 0.9, '#a9744f', 'madera');
    // Cajones y tambores
    for (const [x, y, z, s, g] of [[-4.6, 0, 0.6, 1.3, 0.3], [-4.2, 1.3, 0.5, 0.9, 0.8], [5, 0, 10.6, 1.4, -0.4], [-10.6, 0, 0, 1.2, 0.1], [12, 0, 8, 1.3, 0.5], [13.4, 3, -10.4, 1.2, 0.3], [-11, 3, -10.6, 1.4, -0.2]]) caja(x, y, z, s, s, s, '#c08a52', 'madera', { g });
    for (const [x, y, z, c] of [[3.6, 0, 0.8, '#2a9d8f'], [4.5, 0, 0.2, '#e9c46a'], [-12.2, 0, 17.6, '#e76f51'], [8.4, 3, -10.6, '#2a9d8f'], [0.6, 6, -18, '#e9c46a']]) cil(x, y, z, 0.45, 1.1, c, 'metal');
    // Postes: se trepan
    for (const [x, y, z, h] of [[-4.6, 0, 11.6, 6.2], [10.6, 0, 1, 6.4], [-11.4, 0, -6.8, 7.6], [13.4, 3, -15.6, 6.4]]) { cil(x, y, z, 0.16, h, '#5b4636', 'madera'); caja(x, y + h - 0.7, z, 1.7, 0.13, 0.13, '#5b4636', 'madera'); }
    A.push({ t: 'cable', a: [-4.6, 5.9, 11.6], b: [10.6, 6.1, 1] }, { t: 'cable', a: [-4.6, 5.9, 11.6], b: [-11.4, 7.3, -6.8] }, { t: 'cable', a: [10.6, 6.1, 1], b: [13.4, 9.1, -15.6] });
    A.push({ t: 'ropa', a: [-12.8, 3.4, 5], b: [-4.6, 4.2, 11.6] }, { t: 'ropa', a: [3.6, 3.2, 17], b: [11.8, 3.4, 14] }, { t: 'ropa', a: [0.3, 6, -12.2], b: [2.2, 6.6, -12.2] }, { t: 'ropa', a: [7.6, 5.6, 9.5], b: [13.2, 4.6, 5] });
    return { id: 'cerro', nombre: 'El Cerro', solidos: S, adornos: A, lim: [-21.6, 21.6, -22.6, 21.6], techo: 19, piso: 0, centro: { x: 0, y: 0.4, z: 0.5 },
      cielo: ['#3d7fc4', '#ffe0b0'], niebla: '#f3d7b4', sol: '#fff0cf', luz: '#9fc3ff', suelo: '#8a6a52', posSol: [18, 26, 14],
      salidas: [[0, 0.4, 0.5], [-10, 0.4, 10], [10, 0.4, 12], [-12.6, 0.4, -2.5], [12, 0.4, -5], [-6, 3.4, -11], [16, 3.4, -10], [0, 0.4, 13], [5, 0.4, 6], [-13.5, 3.4, -16], [12, 6.4, -18.4]] };
  }

  /* El astillero, al atardecer: containers apilados, una grúa que se trepa
     entera, un barco a medio pintar y boyas. */
  function astillero() {
    const { S, A, caja, cil, esf, casa } = taller();
    caja(0, -1, 0, 52, 1, 52, '#6d7178', 'cemento');
    const cont = (x, y, z, c, g) => caja(x, y, z, 6, 2.5, 2.5, c, 'container', { g: g ? Math.PI / 2 : 0 });
    const R = '#c8553d', V = '#2f7f79', M = '#d9a441', Z = '#33658a', P = '#8e5572';
    cont(-15, 0, -14, R); cont(-15, 0, -11.4, Z); cont(-15, 2.5, -12.7, M); cont(-8.6, 0, -14, V); cont(-8.6, 2.5, -14, P); cont(-15, 5, -13.4, V);
    cont(-17, 0, 0, M, 1); cont(-14.4, 0, 0.6, V, 1); cont(-15.8, 2.5, 0.2, R, 1); cont(-10, 0, 6, P); cont(-16, 0, 9, Z); cont(-14.6, 2.5, 8.4, M);
    cont(4, 0, -15, M, 1); cont(6.6, 0, -16, R, 1); cont(5.2, 2.5, -15.4, Z, 1); cont(12, 0, -10, V); cont(0, 0, -7, Z);
    // La grúa pórtico
    for (const x of [-6, 6]) for (const z of [-1.8, 1.8]) caja(x, 0, z, 0.6, 8, 0.6, '#f0a202', 'metal');
    for (const x of [-6, 6]) { caja(x, 3.6, 0, 0.4, 0.3, 3.4, '#f0a202', 'metal'); caja(x, 8, 0, 1.2, 0.5, 5, '#f0a202', 'metal'); }
    caja(0, 8.5, 0, 17, 0.5, 1.8, '#f0a202', 'metal'); caja(2, 6.9, 0, 2, 1.6, 1.8, '#f5efe0', 'casa'); caja(-3, 2.6, 0, 3.4, 0.2, 2, '#6f4e37', 'madera'); cil(-3, 2.8, 0, 0.09, 5.7, '#30343b', 'metal');
    // El barco: casco por escalones, cubierta, puente y mástil
    caja(13, 0, 6, 6.4, 1.2, 19, '#8c2f39', 'metal'); caja(13, 1.2, 6, 7.4, 1.8, 20.6, '#274c77', 'metal'); caja(13, 3, 6, 6.8, 0.2, 20, '#b08968', 'madera');
    casa(13, 3.2, 10.6, 4.4, 2.6, 4.6, '#f1ece0', '#8c2f39'); casa(13, 5.98, 11, 3, 1.9, 2.8, '#f1ece0', '#274c77');
    cil(13, 3.2, 2, 0.2, 6.2, '#6f4e37', 'madera'); caja(13, 7.4, 2, 4.6, 0.18, 0.4, '#6f4e37', 'madera'); caja(13, 3.2, -1.6, 2.4, 0.8, 2, '#d9a441', 'metal');
    caja(7.6, 1.35, 4, 5.2, 0.18, 1.5, '#a9744f', 'madera', { g: 0 }); caja(5.4, 0, 4, 1.4, 0.7, 1.8, '#a9744f', 'madera');
    // Galpón
    casa(-2, 0, 17, 9, 4.2, 6, '#7d8597', '#a4453a'); caja(-8.4, 2.4, 16, 3, 0.16, 3, '#a9744f', 'madera'); caja(-8.4, 0, 16, 0.4, 2.4, 0.4, '#5b4636', 'madera');
    casa(3.8, 0, 11.6, 3, 2.6, 3, '#d9a441', '#6d7178');
    // Boyas, tubos y cajones
    for (const [x, z, r, c] of [[-4, 9.6, 1, '#e4572e'], [-6.6, -9, 0.9, '#f0a202'], [18.6, -14, 1.2, '#e4572e'], [0.6, 6.6, 0.8, '#f5efe0'], [-19, 15.6, 1.2, '#f0a202']]) esf(x, r * 0.8, z, r, c, 'metal');
    for (const [x, y, z, s, g] of [[-9.6, 0, -3.6, 1.3, 0.4], [-9.4, 1.3, -3.6, 0.9, 1], [9, 0, -5, 1.4, -0.3], [-11, 0, 13, 1.4, 0.2], [8.4, 0, 17, 1.4, 0.7], [16.6, 0, -8, 1.3, 0.2], [17.6, 0, -18, 1.4, 0.5]]) caja(x, y, z, s, s, s, '#b98554', 'madera', { g });
    for (const [x, z, h] of [[-19.6, -6.6, 7], [9.6, 18.6, 7], [19, -5.4, 7]]) { cil(x, 0, z, 0.17, h, '#4a4e57', 'metal'); caja(x, h, z, 1.4, 0.2, 0.5, '#ffe8a3', 'metal'); }
    caja(-8.4, 5.04, -8.6, 0.9, 0.14, 8.4, '#a9744f', 'madera'); caja(8.6, 5, -12.8, 4.4, 0.14, 0.9, '#a9744f', 'madera'); cont(12, 2.5, -12, P);
    A.push({ t: 'ropa', a: [6, 7.8, 1.8], b: [13, 9, 2] }, { t: 'cable', a: [-19.6, 6.9, -6.6], b: [-8.5, 8.8, 0] }, { t: 'cable', a: [13, 9.3, 2], b: [13, 7.9, 11] });
    return { id: 'astillero', nombre: 'El Astillero', solidos: S, adornos: A, lim: [-21.6, 21.6, -21.6, 21.6], techo: 19, piso: 0, centro: { x: 0, y: 0.4, z: 3 },
      cielo: ['#3b2c63', '#ff9e6d'], niebla: '#e2906f', sol: '#ffc08a', luz: '#8d8ad6', suelo: '#4c3b4d', posSol: [-22, 14, 16],
      salidas: [[0, 0.4, 3], [-12, 0.4, -7], [8, 0.4, -2], [-12, 0.4, 11], [2, 0.4, -11], [-4, 0.4, 12], [16, 0.4, -12], [-19, 0.4, -18], [13, 3.6, 5], [19.5, 0.4, 18], [6, 0.4, 8]] };
  }
  const FAB = { cerro, astillero };
  return { NOMBRES: { cerro: 'El Cerro', astillero: 'El Astillero' }, mapa: id => (FAB[id] || cerro)() };
});
