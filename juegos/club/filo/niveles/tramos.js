/* FILO — los tramos de «Sin fin». Cada uno es un pedazo de ciudad que ENTRA y
   SALE mirando a −z, así que se encadenan en cualquier orden solo corriéndolos
   (motor-infinito.js). Reglas para que calcen; las cuida tests/filo-sinfin:
   - La azotea de llegada parte en z = 0, con y = 0 y al menos x de −5 a 5. Sus
     primeros 12 m van sin rivales ni obstáculos: ahí se revive y se cambia de arma.
   - Termina en z = −L sobre una azotea de 10 m de ancho centrada en `sale` [x, y].
     El tramo que sigue parte HUECO metros más allá.
   - Nada se sale de z entre −L y 0: los costados son de cada tramo.
   - `sitios`: dónde puede haber un rival y de qué tipos (v vigía, e escudo,
     m mastín, r ronin). Van del más importante al menos: con poca dificultad
     solo salen los primeros.
   - `cierre(x, y, z, modelos)`: dónde cabe un portón cuando se lleva la pistola
     (cierres.js), con fachadas a los dos lados. `barril`: dónde va un bidón.
   Si cambia una caja hay que volver a calcular la luz (filo3d/LEEME.md). */
'use strict';
const HUECO = 5;
const crea = require('./piezas.js');
const arma = [];
/* fondo: hasta dónde se cae antes de morir. desde: con cuántos tramos ya
   terminados puede salir. */
const tramo = (id, nombre, L, sale, desde, haz) => {
  const p = crea(), sitios = [], cierres = []; let barril;
  p.sitio = (x, y, z, t, mas) => sitios.push({ x, y, z, t, ...mas });
  p.cierre = (x, y, z, k) => cierres.push({ x, y, z, k });
  p.barril = (x, y, z) => { barril = { x, y, z }; };
  haz(p); const T = p.arma({});
  let y0 = 0; for (const c of T.cajas) if (c[6].papel === 'piso' && c[4] < y0) y0 = c[4];
  arma.push({ id, nombre, L, sale, desde, cajas: T.cajas, ruta: T.ruta, sitios, cierres, barril, fondo: y0 - 10 });
};
/* costados de una azotea de media anchura `a`: qué lados llevan fachada */
const costados = (p, a, z0, z1, izq, der, y = 0) => {
  if (izq) p.lado(-a - 3.3, z0, -a - 0.1, z1, y - 9, y + izq);
  if (der) p.lado(a + 0.1, z0, a + 3.3, z1, y - 9, y + der);
};

tramo('callejon', 'El callejón', 84, [0, 0], 0, p => {
  p.techo(-5, 0, 5, -36, 0); costados(p, 5, -0.2, -17, 7.6, 5.2); costados(p, 5, -17.4, -36, 5.4, 3.1);
  p.cosa(0, 0, -21, 10, 0.7, 0.9, 'ducto'); p.cosa(4.1, 0, -9, 0.9, 0.9, 0.9, 'caja');
  p.techo(-5, -41, 5, -84, 0); costados(p, 5, -42, -66, 6.8, 8.4); p.lado(-8.3, -66.4, -5.1, -83.8, -9, 4.6);
  p.viga(-5, 5, 0, -53); p.cosa(4, 0, -72, 2.2, 1.3, 1.4, 'clima');
  p.sitio(0.3, 0, -30, 'v'); p.sitio(0.2, 0, -62, 'vre'); p.sitio(-2, 0, -68, 'vm'); p.sitio(2.4, 0, -66, 'v'); p.sitio(-2, 0, -33, 'v'); p.sitio(0.6, 0, -76, 'vem'); p.sitio(-3.2, 0, -75, 'v');
  p.va(0, 0, -3); p.va(0, 0, -18.4, 'salta'); p.va(0, 0, -28); p.va(0, 0, -35.4, 'salta'); p.va(0, 0, -48, 'desliza'); p.va(0, 0, -57); p.va(0, 0, -68); p.va(0, 0, -80);
  p.cierre(0, 0, -13, 'ABCD'); p.cierre(0, 0, -46, 'ABCD'); p.barril(1.6, 0, -67);
});

tramo('pantalla', 'La pantalla gigante', 78, [0, -1], 0, p => {
  p.techo(-5, 0, 5, -22, 0); costados(p, 5, -0.2, -21, 5.8, 8.6);
  p.muro(-6.6, -23.5, -3.4, -45.5, -3, 9.6); p.lado(4.8, -24, 8, -44, -12, 8.8);
  p.techo(-6, -46.5, 6, -78, -1); costados(p, 6, -47, -77.8, 6.4, 4.2, -1);
  p.cosa(-4.6, -1, -55, 1, 0.9, 1, 'caja'); p.cosa(4.8, -1, -58, 1.6, 1.1, 1.2, 'clima');
  p.sitio(-1, -1, -58, 'vr'); p.sitio(2, -1, -62, 'vm'); p.sitio(0, -1, -67, 'evr'); p.sitio(-3, -1, -65, 'v'); p.sitio(3.4, -1, -70, 'v'); p.sitio(0.4, 0, -17, 'v');
  p.va(0, 0, -3); p.va(0, 0, -14); p.va(-1.6, 0, -21.4, 'salta'); p.va(-2.9, 1, -28); p.va(-2.9, 1, -41.5, 'salta'); p.va(-1, -1, -51); p.va(0, -1, -62); p.va(0, -1, -74);
  p.cierre(0, 0, -12.5, 'ABCD'); p.cierre(0, -1, -73.5, 'ABCD'); p.barril(1.2, -1, -65);
});

tramo('plaza', 'La azotea de los estanques', 76, [0, 0], 1, p => {
  p.techo(-5, 0, 5, -14, 0); p.techo(-13, -14, 13, -56, 0); p.techo(-5, -56, 5, -76, 0);
  costados(p, 5, -0.2, -13.8, 6.2, 5); costados(p, 13, -14, -34, 7.4, 9); costados(p, 13, -34.4, -56, 4.4, 5.6); costados(p, 5, -56.2, -75.8, 5.2, 7.8);
  p.cosa(-8, 0, -22, 2.6, 3.4, 2.6, 'estanque'); p.cosa(8.4, 0, -30, 2.6, 3.4, 2.6, 'estanque'); p.cosa(-8.6, 0, -46, 2.6, 3.4, 2.6, 'estanque'); p.cosa(9, 0, -49, 2.2, 1.3, 1.4, 'clima'); p.cosa(4.4, 0, -20, 1, 0.9, 1, 'caja');
  p.sitio(0, 0, -30, 'rve'); p.sitio(-4, 0, -36, 'v'); p.sitio(4, 0, -38, 'vm'); p.sitio(0, 0, -46, 'evr'); p.sitio(7, 0, -42, 'mv'); p.sitio(-6, 0, -30, 'mv'); p.sitio(-3.6, 0, -52, 'v'); p.sitio(3.6, 0, -52, 'v'); p.sitio(0.6, 0, -64, 'ver');
  p.va(0, 0, -3); p.va(0, 0, -20); p.va(0, 0, -34); p.va(0.4, 0, -46); p.va(0, 0, -58); p.va(0, 0, -72);
  p.cierre(0, 0, -10.5, 'ABCD'); p.cierre(0, 0, -59, 'ABCD'); p.barril(1.4, 0, -37);
});

tramo('chimenea', 'La chimenea', 92, [0, 5], 1, p => {
  p.techo(-5, 0, 5, -26, 0); p.techo(-5, -26, 5, -34, 1.2); p.techo(-5, -34, 5, -42, 2.4);
  costados(p, 5, -0.2, -24, 6.6, 7.8); costados(p, 5, -24.4, -41.8, 8.8, 9.6);
  p.muro(3, -42.4, 6.2, -55.6, -3, 10.6, 'fachada'); p.muro(-6.2, -42.4, -3, -55.6, -3, 10.6, 'fachada');
  p.techo(-6, -56, 6, -92, 5); costados(p, 6, -56.2, -74, 5.4, 3.2, 5); p.lado(6.1, -74.4, 9.3, -91.8, -4, 11);
  p.cosa(-4.2, 5, -64, 2.2, 1.3, 1.4, 'clima'); p.cosa(4.2, 5, -80, 2.6, 3.4, 2.6, 'estanque');
  p.sitio(0, 0, -20, 'vr'); p.sitio(0, 5, -70, 'evr'); p.sitio(-2.6, 5, -75, 'v'); p.sitio(2.6, 5, -73, 'vm'); p.sitio(0, 5, -81, 'rvm'); p.sitio(-3, 5, -83, 'v');
  p.va(0, 0, -3); p.va(0, 0, -23); p.va(0.6, 1.2, -29); p.va(1.4, 2.4, -38); p.va(1.8, 2.4, -41.4, 'salta'); p.va(2.4, 4, -45.6, 'salta'); p.va(-2.4, 5, -51.4, 'salta'); p.va(0, 5, -60); p.va(0, 5, -74); p.va(-1, 5, -88);
  p.cierre(0, 0, -12.5, 'ABCD'); p.barril(1.2, 5, -73.6);
});

tramo('ventilador', 'El ventilador', 80, [0, 6], 2, p => {
  p.techo(-5, 0, 5, -33, 0); costados(p, 5, -0.2, -32.8, 8.6, 0); p.lado(5.1, -0.2, 8.3, -20, -9, 7);
  p.ventilador(0, 0, -30, 17.5); p.cosa(-3.8, 0, -16, 1, 0.9, 1, 'caja');
  p.techo(-6, -39, 6, -80, 6); costados(p, 6, -39.4, -58, 4.4, 3, 6); costados(p, 6, -58.4, -79.8, 6.2, 4.6, 6);
  p.cosa(-4.4, 6, -50, 1.6, 1.1, 1.2, 'clima'); p.cosa(4.4, 6, -62, 1, 0.9, 1, 'caja');
  p.sitio(0.6, 0, -22, 'v'); p.sitio(0, 6, -54, 'vr'); p.sitio(-2.8, 6, -60, 'v'); p.sitio(2.6, 6, -57, 'vm'); p.sitio(0, 6, -68, 'erv'); p.sitio(3.4, 6, -71, 'v');
  p.va(0, 0, -3); p.va(0, 0, -20); p.va(0, 0, -29.6); p.va(0, 7, -39); p.va(0, 6, -46); p.va(0, 6, -60); p.va(0, 6, -76);
  p.cierre(0, 0, -12, 'ABCD'); p.cierre(0, 6, -75, 'ABCD'); p.barril(1, 6, -58.4);
});

tramo('terrazas', 'Las terrazas', 94, [0, -6], 1, p => {
  p.techo(-5, 0, 5, -18, 0); costados(p, 5, -0.2, -17.8, 5.6, 7);
  p.techo(-6, -22, 6, -39, -2); costados(p, 6, -22.2, -38.8, 7.6, 0, -2);
  p.techo(-5, -43, 5, -59, -4); costados(p, 5, -43.2, -58.8, 0, 8.4, -4);
  p.techo(-6, -63, 6, -94, -6); costados(p, 6, -63.2, -93.8, 6.8, 5.2, -6);
  p.cosa(-4, -2, -26, 1, 0.9, 1, 'caja'); p.cosa(3.6, -4, -56, 1.6, 1.1, 1.2, 'clima'); p.cosa(-4, -6, -80, 2.6, 3.4, 2.6, 'estanque');
  p.sitio(0, -2, -31, 'vr'); p.sitio(0, -4, -52, 'vem'); p.sitio(0, -6, -74, 'rve'); p.sitio(3, -2, -34, 'v'); p.sitio(-2.6, -4, -54, 'v'); p.sitio(3, -6, -77, 'vm'); p.sitio(-2.4, -6, -70, 'v'); p.sitio(0.8, -6, -84, 'mv');
  p.va(0, 0, -3); p.va(0, 0, -17.2, 'salta'); p.va(0, -2, -27); p.va(0, -2, -38.2, 'salta'); p.va(0, -4, -48); p.va(0, -4, -58.2, 'salta'); p.va(0, -6, -69); p.va(0, -6, -90);
  p.cierre(0, 0, -12.5, 'ABCD'); p.cierre(0, -6, -88, 'ABCD'); p.barril(1.6, -6, -75);
});

tramo('fachada', 'La fachada larga', 72, [36, -1], 2, p => {
  p.techo(-5, 0, 5, -31, 0); p.lado(-8.3, -0.2, -5.1, -31, -9, 7.4); p.lado(5.1, -0.2, 8.3, -17, -9, 5.4); p.lado(-8.3, -31.1, 5, -34.3, -9, 6.4);
  p.muro(6.2, -27.8, 28, -31, -4, 8.6, 'fachada'); p.lado(9.4, -14.6, 27, -17.8, -13, 5.2);
  p.techo(29, -14, 43, -72, -1); p.lado(29, -10.7, 43, -13.9, -9, 5.6); p.lado(43.1, -14, 46.3, -44, -9, 7.8); p.lado(25.7, -34, 28.9, -58, -9, 6); p.lado(43.1, -44.4, 46.3, -71.8, -9, 4.6);
  p.cosa(41.4, -1, -30, 2.2, 1.3, 1.4, 'clima'); p.cosa(30.6, -1, -52, 1, 0.9, 1, 'caja');
  p.sitio(0.4, 0, -19, 'v'); p.sitio(36, -1, -40, 'vre'); p.sitio(33, -1, -45, 'v'); p.sitio(39, -1, -44, 'vm'); p.sitio(36, -1, -54, 'ervm'); p.sitio(39.4, -1, -58, 'v'); p.sitio(32.6, -1, -59, 'v');
  p.va(0, 0, -3); p.va(0, 0, -21); p.va(1.6, 0, -25.6); p.va(4.2, 0, -26.8, 'salta'); p.va(11, 1, -27.2); p.va(24.6, 1, -27.2, 'salta'); p.va(33, -1, -26); p.va(36, -1, -33); p.va(36, -1, -50); p.va(36, -1, -68);
  p.cierre(0, 0, -12.5, 'ABCD'); p.barril(36.6, -1, -43);
});

tramo('vigas', 'Las pasarelas', 88, [0, 0], 3, p => {
  p.techo(-5, 0, 5, -20, 0); costados(p, 5, -0.2, -19.8, 6.8, 6.2);
  p.techo(-3.8, -20.1, -1, -43, 0); p.techo(1, -42, 3.8, -64, 0);
  p.lado(-10.4, -22, -7.2, -44, -12, 7); p.lado(7.2, -30, 10.4, -63, -12, 8);
  p.techo(-6, -66, 6, -88, 0); costados(p, 6, -66.2, -87.8, 5, 6.6);
  p.cosa(4.6, 0, -71, 1, 0.9, 1, 'caja');
  p.sitio(-2.4, 0, -31, 'v'); p.sitio(2.4, 0, -54, 've'); p.sitio(0, 0, -75, 'rve'); p.sitio(-2.4, 0, -38, 'v'); p.sitio(2.4, 0, -60, 'v'); p.sitio(-3, 0, -79, 'v'); p.sitio(3, 0, -78, 'mv');
  p.va(0, 0, -3); p.va(-1.6, 0, -15); p.va(-2.4, 0, -22); p.va(-2.4, 0, -40); p.va(-1.6, 0, -42, 'salta'); p.va(2.3, 0, -47.4); p.va(2.4, 0, -60); p.va(1.6, 0, -63.4, 'salta'); p.va(0, 0, -71); p.va(0, 0, -84);
  p.cierre(0, 0, -12, 'ABCD'); p.cierre(0, 0, -82, 'ABCD'); p.barril(1.4, 0, -76.6);
});

tramo('pantallas', 'Las tres pantallas', 116, [0, -1.4], 4, p => {
  p.techo(-6, 0, 6, -24, 0); costados(p, 6, -0.2, -16, 7.2, 4.4);
  p.muro(3.2, -25.4, 6.4, -46, -5, 8.6); p.muro(-6.6, -41.5, -3.4, -64, -5, 8.6); p.muro(3.2, -59.5, 6.4, -82, -5, 8.6);
  p.lado(-11, -24, -7.8, -40, -12, 9); p.lado(8.6, -48, 11.8, -58, -12, 10);
  p.techo(-6, -83.5, 6, -116, -1.4); costados(p, 6, -84, -100, 6, 8, -1.4); p.lado(-9.3, -100.4, -6.1, -115.8, -10, 3);
  p.cosa(-4.4, -1.4, -92, 1.6, 1.1, 1.2, 'clima');
  p.sitio(0.4, 0, -16, 'v'); p.sitio(0, -1.4, -96, 'vre'); p.sitio(-2.6, -1.4, -101, 'v'); p.sitio(2.8, -1.4, -99, 'vm'); p.sitio(0, -1.4, -107, 'erv');
  p.va(0, 0, -3); p.va(0, 0, -15); p.va(2, 0, -22.9, 'salta'); p.va(2.7, 1, -29); p.va(2.7, 1, -42.5, 'salta'); p.va(-2.9, 1, -49); p.va(-2.9, 1, -60.5, 'salta'); p.va(2.7, 1, -67); p.va(2.7, 1, -78.5, 'salta'); p.va(0, -1.4, -89); p.va(0, -1.4, -101); p.va(0, -1.4, -112);
  p.cierre(0, 0, -11.5, 'ABCD'); p.barril(1.2, -1.4, -98.4);
});

tramo('pasillo', 'El pasillo de servicio', 90, [0, 0], 2, p => {
  p.techo(-5, 0, 5, -14, 0); p.techo(-3.8, -14, 3.8, -76, 0); p.techo(-5, -76, 5, -90, 0);
  costados(p, 5, -0.2, -13.8, 5, 7); costados(p, 3.8, -14.1, -44, 8.6, 7.4); costados(p, 3.8, -44.4, -75.9, 7, 9.4); costados(p, 5, -76.1, -89.8, 6, 4.4);
  p.viga(-3.8, 3.8, 0, -24); p.cosa(0, 0, -40, 7.6, 0.7, 0.9, 'ducto'); p.viga(-3.8, 3.8, 0, -56);
  p.sitio(0, 0, -33, 'vm'); p.sitio(0.4, 0, -48, 'vem'); p.sitio(0, 0, -66, 'erv'); p.sitio(-1.8, 0, -36, 'v'); p.sitio(-1.6, 0, -51, 'v'); p.sitio(2, 0, -70, 'mv'); p.sitio(0, 0, -82, 'vr');
  p.va(0, 0, -3); p.va(0, 0, -18.6, 'desliza'); p.va(0, 0, -29); p.va(0, 0, -37.4, 'salta'); p.va(0, 0, -50.6, 'desliza'); p.va(0, 0, -61); p.va(0, 0, -74); p.va(0, 0, -86);
  p.cierre(0, 0, -11, 'ABCD'); p.cierre(0, 0, -61.5, 'A'); p.barril(1.4, 0, -35);
});

tramo('impulso', 'El salto largo', 84, [0, -1], 3, p => {
  p.techo(-5, 0, 5, -34, 0); costados(p, 5, -0.2, -16, 7.8, 5); p.lado(-8.3, -16.4, -5.1, -33.8, -9, 4.8);
  p.viga(-5, 5, 0, -23.6);
  p.techo(-7, -46.4, 7, -84, -1); costados(p, 7, -47, -66, 6.4, 7.6, -1); costados(p, 7, -66.4, -83.8, 8.4, 4.4, -1);
  p.lado(-12, -34.6, -8.8, -46, -12, 6);
  p.cosa(-5, -1, -58, 2.6, 3.4, 2.6, 'estanque'); p.cosa(5.2, -1, -70, 2.2, 1.3, 1.4, 'clima');
  p.sitio(0.4, 0, -15.5, 'v'); p.sitio(0, -1, -62, 'vre'); p.sitio(3, -1, -65, 'vm'); p.sitio(-2.6, -1, -68, 'v'); p.sitio(0.6, -1, -73, 'erv'); p.sitio(4.6, -1, -60, 'v'); p.sitio(-4, -1, -75, 'mv');
  p.va(0, 0, -3); p.va(0, 0, -19.2, 'desliza'); p.va(0, 0, -26.4); p.va(0, 0, -33.3, 'salta'); p.va(0, 1, -38.6, 'impulso'); p.va(0, -1, -52); p.va(0, -1, -64); p.va(0, -1, -80);
  p.cierre(0, 0, -11.5, 'ABCD'); p.barril(1.4, -1, -64);
});

tramo('puente', 'El puente', 86, [0, 0], 3, p => {
  p.techo(-5, 0, 5, -16, 0); costados(p, 5, -0.2, -15.8, 8, 6);
  p.techo(-2.4, -20, 2.4, -60, 0); p.lado(-11.6, -22, -8.4, -40, -12, 6.4); p.lado(8.4, -40, 11.6, -60, -12, 8.6);
  p.techo(-6, -64, 6, -86, 0); costados(p, 6, -64.2, -85.8, 7, 5.4);
  p.cosa(0, 0, -34, 4.8, 0.7, 0.9, 'ducto'); p.cosa(4.6, 0, -70, 1.6, 1.1, 1.2, 'clima');
  p.sitio(0, 0, -44, 'evr'); p.sitio(0.4, 0, -28, 'v'); p.sitio(0, 0, -54, 'vm'); p.sitio(0, 0, -76, 'rve'); p.sitio(-1.2, 0, -49, 'v'); p.sitio(-3.4, 0, -79, 'v'); p.sitio(3.4, 0, -80, 'v');
  p.va(0, 0, -3); p.va(0, 0, -15.2, 'salta'); p.va(0, 0, -26); p.va(0, 0, -31.4, 'salta'); p.va(0, 0, -42); p.va(0, 0, -59.2, 'salta'); p.va(0, 0, -69); p.va(0, 0, -82);
  p.cierre(0, 0, -11.5, 'ABCD'); p.cierre(0, 0, -67.5, 'ABD'); p.barril(1.4, 0, -77.4);
});

tramo('patio', 'El patio hundido', 84, [0, 0], 2, p => {
  p.techo(-5, 0, 5, -16, 0); costados(p, 5, -0.2, -15.8, 6, 7.4);
  p.techo(-10, -18, 10, -52, -4.5); costados(p, 10, -18.2, -36, 9, 11, -4.5); costados(p, 10, -36.4, -52, 12, 8.4, -4.5); p.lado(5.2, -14.7, 13.3, -17.9, -13, 3.4); p.lado(-13.3, -14.7, -5.2, -17.9, -13, 4.2);
  p.ventilador(0, -4.5, -48.4, 17.5); p.cosa(-6.6, -4.5, -28, 2.6, 3.4, 2.6, 'estanque'); p.cosa(7, -4.5, -40, 2.2, 1.3, 1.4, 'clima');
  p.techo(-6, -57.4, 6, -84, 0); costados(p, 6, -57.8, -83.8, 5.6, 6.8);
  p.sitio(0, -4.5, -32, 'rve'); p.sitio(-4, -4.5, -36, 'v'); p.sitio(4, -4.5, -34, 'vm'); p.sitio(0.6, 0, -72, 'evr'); p.sitio(6, -4.5, -30, 'v'); p.sitio(-5.4, -4.5, -42, 'mv'); p.sitio(3.4, -4.5, -42, 'v'); p.sitio(-2.6, 0, -76, 'v');
  p.va(0, 0, -3); p.va(0, 0, -15.4, 'salta'); p.va(0, -4.5, -27); p.va(0, -4.5, -40); p.va(0, -4.5, -48); p.va(0, 1, -57); p.va(0, 0, -64); p.va(0, 0, -80);
  p.cierre(0, 0, -11.5, 'ABCD'); p.cierre(0, 0, -66.5, 'ABCD'); p.barril(1.6, -4.5, -34.6);
});

module.exports = { HUECO, TRAMOS: arma };
