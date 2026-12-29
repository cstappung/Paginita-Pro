/* FILO — La Penumbra (15.000 a 20.000 m): los tramos del barrio sin luz. Mismas
   reglas de niveles/tramos.js (entran en z = 0, salen en `sale` a z = −L, nada
   fuera de esa franja, 12 m libres al llegar). Lo propio de esta zona:
   - `farol(x, y, z, r)`: farol colgante, con su mancha de luz de radio r en el
     piso (x, y, z). Con `fila: true` está apagado hasta que se golpea el tablero.
   - `tablero(x, y, z)`: la caja eléctrica que enciende la cuadra, contra un costado.
   - Letras de `sitios`: s sombra, b búho, f farsante.
   Siempre queda un camino a oscuras y uno alumbrado: elegir es el juego.
   Si cambia una caja o un farol hay que hornear (filo3d/LEEME.md). */
'use strict';
const crea = require('../niveles/piezas.js');
const arma = [];
const tramo = (id, nombre, L, sale, desde, haz) => {
  const p = crea(), sitios = [], cierres = [], faroles = []; let barril, tablero;
  p.sitio = (x, y, z, t, mas) => sitios.push({ x, y, z, t, ...mas });
  p.cierre = (x, y, z, k) => cierres.push({ x, y, z, k });
  p.barril = (x, y, z) => { barril = { x, y, z }; };
  p.farol = (x, y, z, r, fila) => faroles.push({ x, y, z, r, ...(fila && { fila }) });
  p.tablero = (x, y, z) => { tablero = { x, y: y + 1.35, z }; };
  haz(p); const T = p.arma({});
  let y0 = 0; for (const c of T.cajas) if (c[6].papel === 'piso' && c[4] < y0) y0 = c[4];
  arma.push({ id, nombre, L, sale, desde, cajas: T.cajas, ruta: T.ruta, sitios, cierres, barril, faroles, tablero, fondo: y0 - 10 });
};
const costados = (p, a, z0, z1, izq, der, y = 0) => { if (izq) p.lado(-a - 3.3, z0, -a - 0.1, z1, y - 9, y + izq); if (der) p.lado(a + 0.1, z0, a + 3.3, z1, y - 9, y + der); };

tramo('umbral', 'La última luz', 86, [0, 0], 0, p => {
  p.techo(-5, 0, 5, -43, 0); costados(p, 5, -0.2, -20, 5.4, 6.8); costados(p, 5, -20.4, -42.8, 7.2, 4.6);
  p.techo(-6, -48, 6, -86, 0); costados(p, 6, -48.2, -66, 4.8, 7.6); costados(p, 6, -66.4, -85.8, 6.6, 5);
  p.cosa(-4.2, 0, -34, 1, 0.9, 1, 'caja'); p.cosa(4.8, 0, -70, 1.6, 1.1, 1.2, 'clima');
  p.farol(-1.6, 0, -20, 3.8); p.farol(2, 0, -64, 4); p.farol(1.4, 0, -36, 4, true); p.farol(-2, 0, -53, 4, true); p.farol(-2.4, 0, -76, 4.4, true); p.tablero(4.75, 0, -25);
  p.sitio(1, 0, -31, 's'); p.sitio(-1, 0, -59, 'sf'); p.sitio(0.4, 0, -74, 'bf'); p.sitio(-3, 0, -66, 's'); p.sitio(3.4, 0, -78, 'sf'); p.sitio(-2.6, 0, -38, 's');
  p.va(0, 0, -3); p.va(0, 0, -20); p.va(0, 0, -34); p.va(0, 0, -42.3, 'salta'); p.va(0, 0, -54); p.va(0, 0, -68); p.va(0, 0, -82);
  p.cierre(0, 0, -12.5, 'ABCD'); p.cierre(0, 0, -81, 'ABD'); p.barril(1.4, 0, -60);
});

tramo('pasaje', 'El pasaje de los cordeles', 88, [0, 0], 0, p => {
  p.techo(-5, 0, 5, -14, 0); p.techo(-3.8, -14, 3.8, -74, 0); p.techo(-5, -74, 5, -88, 0);
  costados(p, 5, -0.2, -13.8, 5, 6.4); costados(p, 3.8, -14.1, -34, 6.6, 7.8); costados(p, 3.8, -34.4, -54, 8.2, 5.8); costados(p, 3.8, -54.4, -73.9, 5.6, 7); costados(p, 5, -74.1, -87.8, 6, 4.6);
  p.viga(-3.8, 3.8, 0, -27); p.cosa(0, 0, -51, 7.6, 0.7, 0.9, 'ducto'); p.cosa(-3, 0, -64, 1, 0.9, 1, 'caja');
  p.farol(-1.4, 0, -20, 3); p.farol(1.6, 0, -44, 3.2); p.farol(-1.4, 0, -68, 3.2); p.farol(0, 0, -34, 3.6, true); p.farol(0, 0, -57, 3.6, true); p.farol(1, 0, -79, 4, true); p.tablero(-3.55, 0, -39);
  p.sitio(0.6, 0, -37, 's'); p.sitio(-0.6, 0, -60, 'sf'); p.sitio(0, 0, -78, 'bs'); p.sitio(-2, 0, -46, 's'); p.sitio(1.6, 0, -65, 'fs'); p.sitio(2.4, 0, -40, 's'); p.sitio(-3, 0, -80, 's');
  p.va(0, 0, -3); p.va(0, 0, -21.6, 'desliza'); p.va(0, 0, -32); p.va(0, 0, -48.4, 'salta'); p.va(0, 0, -60); p.va(0, 0, -72); p.va(0, 0, -84);
  p.cierre(0, 0, -11, 'ABCD'); p.cierre(0, 0, -71, 'A'); p.barril(1.4, 0, -59);
});

tramo('cancha', 'La cancha', 86, [0, 0], 1, p => {
  p.techo(-5, 0, 5, -16, 0); p.techo(-13, -16, 13, -64, 0); p.techo(-5, -64, 5, -86, 0);
  costados(p, 5, -0.2, -15.8, 6, 5); costados(p, 13, -16, -40, 6.4, 7.6); costados(p, 13, -40.4, -64, 7, 5.2); costados(p, 5, -64.2, -85.8, 5.2, 6.8);
  p.cosa(-10, 0, -57, 5, 0.9, 2.4, 'grada'); p.cosa(10, 0, -57, 5, 0.9, 2.4, 'grada'); p.cosa(-4.4, 0, -30, 2.6, 2.2, 0.8, 'biombo'); p.cosa(4.8, 0, -38, 2.6, 2.2, 0.8, 'biombo'); p.cosa(-5.6, 0, -46, 2.6, 2.2, 0.8, 'biombo'); p.cosa(8.6, 0, -26, 1, 0.9, 1, 'caja');
  p.farol(0, 0, -33, 4.6, true); p.farol(-7.6, 0, -40, 4.6, true); p.farol(7.6, 0, -46, 4.6, true); p.farol(0, 0, -53, 4.6, true); p.farol(8.4, 0, -20.6, 3.2); p.farol(0, 0, -75, 3.8); p.tablero(-12.75, 0, -34);
  p.sitio(10, 0.9, -57, 'b'); p.sitio(0, 0, -42, 'sf'); p.sitio(-10, 0.9, -57, 'b'); p.sitio(-3, 0, -36, 's'); p.sitio(3.6, 0, -49, 'fs'); p.sitio(5, 0, -32, 's'); p.sitio(-8, 0, -48, 's'); p.sitio(0.6, 0, -72, 'fs'); p.sitio(1, 0, -56, 's');
  p.va(0, 0, -3); p.va(0, 0, -22); p.va(0, 0, -36); p.va(0, 0, -50); p.va(0, 0, -66); p.va(0, 0, -82);
  p.cierre(0, 0, -12, 'ABCD'); p.cierre(0, 0, -68, 'ABCD'); p.barril(1.4, 0, -44);
});

tramo('cerro', 'La escala del cerro', 90, [0, 6], 1, p => {
  const E = [[0, -20, 0, 5], [-20, -30, 1.2, 5], [-30, -40, 2.4, 5], [-40, -56, 3.6, 7], [-56, -66, 4.8, 5], [-66, -90, 6, 6]];
  for (const [a, b, y, w] of E) p.techo(-w, a, w, b, y);
  costados(p, 5, -0.2, -19.8, 5.6, 7); costados(p, 5, -20.2, -39.8, 9.4, 8.2); costados(p, 7, -40.2, -55.8, 5, 6.6, 3.6); costados(p, 5, -56.2, -65.8, 7.4, 5.4, 4.8); costados(p, 6, -66.2, -89.8, 5.2, 7.6, 6);
  p.cosa(-5.8, 3.6, -50, 2.2, 1.3, 1.4, 'clima'); p.cosa(4.6, 6, -78, 1, 0.9, 1, 'caja');
  p.farol(2, 0, -15, 3.4); p.farol(-1.8, 2.4, -35, 3.6); p.farol(3.2, 3.6, -48, 3.8); p.farol(-2, 6, -72, 3.8, true); p.farol(2, 4.8, -61, 3.6, true); p.farol(1.6, 6, -83, 4, true); p.tablero(-6.75, 3.6, -45);
  p.sitio(3, 2.4, -36, 's'); p.sitio(-2, 3.6, -50, 'sf'); p.sitio(0, 6, -78, 'bf'); p.sitio(1.6, 1.2, -26, 's'); p.sitio(0, 4.8, -62, 's'); p.sitio(-3, 6, -74, 'fs'); p.sitio(3, 6, -82, 's');
  p.va(0, 0, -3); p.va(0, 0, -17); p.va(0, 1.2, -25); p.va(0, 2.4, -35); p.va(0, 3.6, -47); p.va(0, 4.8, -61); p.va(0, 6, -72); p.va(0, 6, -86);
  p.cierre(0, 0, -11.5, 'ABCD'); p.cierre(0, 6, -85.5, 'ABD'); p.barril(1.2, 3.6, -51);
});

tramo('tejados', 'Los tejados', 96, [0, -6], 1, p => {
  p.techo(-5, 0, 5, -19, 0); costados(p, 5, -0.2, -18.8, 6.4, 5);
  p.techo(-6, -23.5, 6, -41, -2); costados(p, 6, -23.7, -40.8, 5.4, 7, -2);
  p.techo(-5.4, -45.5, 5.4, -62, -4); costados(p, 5.4, -45.7, -61.8, 7.6, 5, -4);
  p.techo(-6, -66.5, 6, -96, -6); costados(p, 6, -66.7, -82, 6, 7.4, -6); costados(p, 6, -82.4, -95.8, 7.8, 5, -6);
  p.cosa(-4.4, -2, -28, 2.2, 1.3, 1.4, 'clima'); p.cosa(4, -4, -58, 1, 0.9, 1, 'caja'); p.cosa(4.4, -6, -88, 2.4, 3, 2.4, 'estanque');
  p.farol(2.2, -2, -34, 3.8); p.farol(-2, -4, -52, 3.6); p.farol(-2, -2, -27, 3.4, true); p.farol(2, -4, -57, 3.4, true); p.farol(0, -6, -76, 4.4, true); p.farol(-2, -6, -88, 3.8); p.tablero(-5.75, -2, -36);
  p.sitio(-3, -2, -32, 's'); p.sitio(2.6, -4, -53, 'sf'); p.sitio(0, -6, -84, 'bf'); p.sitio(-3, -2, -38, 's'); p.sitio(2.6, -6, -75, 's'); p.sitio(-2, -6, -78, 'fs'); p.sitio(-3, -4, -58, 's');
  p.va(0, 0, -3); p.va(0, 0, -18.2, 'salta'); p.va(0, -2, -30); p.va(0, -2, -40.2, 'salta'); p.va(0, -4, -51); p.va(0, -4, -61.2, 'salta'); p.va(0, -6, -73); p.va(0, -6, -92);
  p.cierre(0, 0, -12.5, 'ABCD'); p.cierre(0, -6, -91, 'ABD'); p.barril(1.6, -6, -77);
});

tramo('galeria', 'La galería', 90, [0, 0], 2, p => {
  p.techo(-5, 0, 5, -15, 0); p.techo(-7, -15, 7, -70, 0); p.techo(-5, -70, 5, -90, 0);
  costados(p, 5, -0.2, -14.8, 6.6, 5.4); costados(p, 7, -15, -42, 6.2, 7.2); costados(p, 7, -42.4, -70, 7.4, 5.8); costados(p, 5, -70.2, -89.8, 5, 6.6);
  for (let i = 0; i < 6; i++) { p.cosa(-3, 0, -21 - i * 8.4, 0.9, 4.2, 0.9, 'pilar'); p.cosa(3, 0, -21 - i * 8.4, 0.9, 4.2, 0.9, 'pilar'); }
  p.farol(-5, 0, -29, 3); p.farol(5, 0, -46, 3); p.farol(0, 0, -38, 3.4, true); p.farol(0, 0, -55, 3.4, true); p.farol(-5, 0, -62, 3, true); p.farol(0, 0, -79, 4); p.tablero(6.75, 0, -34);
  p.sitio(0, 0, -64, 'b'); p.sitio(-1, 0, -34, 's'); p.sitio(1, 0, -50, 'sf'); p.sitio(5, 0, -56, 's'); p.sitio(-5, 0, -48, 'sf'); p.sitio(0.6, 0, -83, 'bf'); p.sitio(-5, 0, -40, 's'); p.sitio(1.4, 0, -74, 'fs');
  p.va(0, 0, -3); p.va(0, 0, -20); p.va(0, 0, -36); p.va(0, 0, -52); p.va(0, 0, -66); p.va(0, 0, -86);
  p.cierre(0, 0, -11.5, 'ABCD'); p.cierre(0, 0, -74, 'ABCD'); p.barril(1.3, 0, -46);
});

tramo('carteles', 'Los carteles muertos', 92, [0, -1], 2, p => {
  p.techo(-6, 0, 6, -24, 0); costados(p, 6, -0.2, -17, 6.4, 7.2);
  p.muro(-7, -25.5, -3.8, -47.5, -3, 9); p.muro(3.8, -25.5, 7, -47.5, -3, 9);
  p.techo(-6.5, -48.5, 6.5, -92, -1); costados(p, 6.5, -49, -70, 7, 5.6, -1); costados(p, 6.5, -70.4, -91.8, 5, 7.4, -1);
  p.cosa(-5, -1, -62, 1, 0.9, 1, 'caja'); p.cosa(5, -1, -74, 2.2, 1.3, 1.4, 'clima');
  p.farol(-2.4, 0, -21, 3.4); p.farol(-2.4, -1, -53, 3.6); p.farol(2.4, -1, -61, 3.8, true); p.farol(-2, -1, -72, 4, true); p.farol(2, -1, -84, 3.8, true); p.tablero(6.25, -1, -57);
  p.sitio(-3, -1, -68, 'b'); p.sitio(1.6, -1, -60, 's'); p.sitio(0, -1, -76, 'sf'); p.sitio(3.4, -1, -66, 's'); p.sitio(-1, -1, -83, 'fb'); p.sitio(1, 0, -17.5, 's'); p.sitio(-4, -1, -77, 's');
  p.va(0, 0, -3); p.va(0, 0, -15); p.va(2, 0, -23.4, 'salta'); p.va(3.2, 1, -30); p.va(3.2, 1, -44, 'salta'); p.va(0.6, -1, -53); p.va(0, -1, -66); p.va(0, -1, -88);
  p.cierre(0, 0, -11.5, 'ABCD'); p.cierre(0, -1, -86.5, 'ABD'); p.barril(1.4, -1, -64);
});

tramo('feria', 'La feria dormida', 88, [0, 0], 1, p => {
  p.techo(-5, 0, 5, -14, 0); p.techo(-9, -14, 9, -68, 0); p.techo(-5, -68, 5, -88, 0);
  costados(p, 5, -0.2, -13.8, 5.2, 6.6); costados(p, 9, -14, -40, 7.2, 6); costados(p, 9, -40.4, -68, 5.8, 7.6); costados(p, 5, -68.2, -87.8, 6.4, 5);
  for (const [x, z] of [[-4.4, -24], [3.4, -31], [-2.2, -41], [5, -47], [-6, -53], [1.8, -58]]) p.cosa(x, 0, z, 2.6, 2.8, 3.4, 'kiosco');
  p.farol(5.6, 0, -23, 3.2); p.farol(-6, 0, -33, 3.2); p.farol(0.8, 0, -49, 3.6); p.farol(0, 0, -35, 3.2, true); p.farol(6, 0, -39, 3.4, true); p.farol(-3, 0, -61, 3.8, true); p.farol(-1, 0, -80, 3.8, true); p.tablero(-8.75, 0, -46);
  p.sitio(0.6, 0, -36, 's'); p.sitio(-1.6, 0, -50, 'fs'); p.sitio(0, 0, -76, 'bf'); p.sitio(6.4, 0, -36, 's'); p.sitio(-6.4, 0, -40, 'sf'); p.sitio(5, 0, -56, 's'); p.sitio(-3.4, 0, -63, 's'); p.sitio(2.6, 0, -66, 'f');
  p.va(0, 0, -3); p.va(-0.6, 0, -20); p.va(-0.6, 0, -30); p.va(1.6, 0, -39); p.va(1.6, 0, -47); p.va(-1.6, 0, -55); p.va(-1, 0, -66); p.va(0, 0, -72); p.va(0, 0, -84);
  p.cierre(0, 0, -11, 'ABCD'); p.cierre(0, 0, -71.5, 'ABCD'); p.barril(1, 0, -44.4);
});

tramo('lavadero', 'El lavadero', 90, [0, 0], 2, p => {
  p.techo(-5, 0, 5, -17, 0); costados(p, 5, -0.2, -16.8, 5.6, 7);
  p.techo(-9, -19, 9, -60, -4); costados(p, 9, -19.2, -40, 9.6, 8.4, -4); costados(p, 9, -40.4, -60, 8.2, 10, -4); p.lado(5.2, -15.7, 12.3, -18.9, -13, 3.6); p.lado(-12.3, -15.7, -5.2, -18.9, -13, 3);
  p.techo(-5, -60, 5, -63.5, -2.7); p.techo(-5, -63.5, 5, -67, -1.35); p.techo(-6, -67, 6, -90, 0); costados(p, 5, -60.2, -66.9, 9.6, 8, -2.7); costados(p, 6, -67.2, -89.8, 5, 6.4);
  p.cosa(-5.4, -4, -31, 3.4, 1.1, 1.6, 'clima'); p.cosa(5.6, -4, -38, 3.4, 1.1, 1.6, 'clima'); p.cosa(-5.4, -4, -48, 3.4, 1.1, 1.6, 'clima');
  p.farol(3.4, -4, -29, 3.6); p.farol(-3, -4, -42, 3.6); p.farol(0, -4, -35, 3.4, true); p.farol(3.4, -4, -50, 4, true); p.farol(-1, 0, -73, 3.8, true); p.farol(2, 0, -83, 3.8); p.tablero(8.75, -4, -44);
  p.sitio(-1, -4, -36, 's'); p.sitio(2, -4, -46, 'fs'); p.sitio(0, 0, -78, 'bf'); p.sitio(-7.4, -4, -41, 's'); p.sitio(5, -4, -33, 'sf'); p.sitio(-2, -4, -53, 's'); p.sitio(3, 0, -75, 's'); p.sitio(5.4, -4, -54, 'b');
  p.va(0, 0, -3); p.va(0, 0, -16.4, 'salta'); p.va(0, -4, -28); p.va(0, -4, -42); p.va(0, -4, -57); p.va(0, -2.7, -61.8); p.va(0, -1.35, -65.4); p.va(0, 0, -70); p.va(0, 0, -86);
  p.cierre(0, 0, -11.5, 'ABCD'); p.cierre(0, 0, -86, 'ABD'); p.barril(1.4, -4, -47);
});

tramo('pasarelas', 'Las pasarelas a ciegas', 90, [0, 0], 3, p => {
  p.techo(-5, 0, 5, -18, 0); costados(p, 5, -0.2, -17.8, 6, 5.2);
  p.techo(-4.2, -18.1, -1, -42, 0); p.techo(1, -18.1, 4.2, -34, 0); p.techo(1, -39, 4.2, -64, 0);
  p.lado(-11, -20, -7.8, -44, -12, 6.6); p.lado(7.8, -28, 11, -62, -12, 7.8);
  p.techo(-6, -66.5, 6, -90, 0); costados(p, 6, -66.7, -89.8, 5.6, 7);
  p.cosa(4.6, 0, -72, 1, 0.9, 1, 'caja');
  p.farol(2.6, 0, -27, 3); p.farol(-2.6, 0, -34, 2.8, true); p.farol(2.6, 0, -52, 2.8, true); p.farol(-2.4, 0, -72, 3.6); p.farol(1.6, 0, -82, 4, true); p.tablero(-4.75, 0, -14.6);
  p.sitio(-2.6, 0, -33, 's'); p.sitio(2.6, 0, -56, 'sf'); p.sitio(0, 0, -80, 'bf'); p.sitio(2.6, 0, -31, 'b'); p.sitio(2.6, 0, -47, 's'); p.sitio(-4, 0, -77, 's'); p.sitio(3, 0, -77, 'fs');
  p.va(0, 0, -3); p.va(-1.6, 0, -14); p.va(-2.6, 0, -21); p.va(-2.6, 0, -38); p.va(-1.7, 0, -41.2, 'salta'); p.va(2.4, 0, -47); p.va(2.6, 0, -60); p.va(1.8, 0, -63.4, 'salta'); p.va(0, 0, -72); p.va(0, 0, -86);
  p.cierre(0, 0, -11, 'ABCD'); p.cierre(0, 0, -84.5, 'ABD'); p.barril(1.4, 0, -76);
});

module.exports = { TRAMOS: arma };
