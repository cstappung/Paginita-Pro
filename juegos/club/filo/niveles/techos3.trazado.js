// FILO — nivel 3, «El tren de la lluvia»: una carrera por el techo de dos
// trenes elevados que van a la par hacia La Corona. En los números el tren está
// quieto y lo que corre es lo demás: los pórticos de la vía (moviles) y, en
// pantalla, la ciudad entera pasando hacia atrás a tren.v metros por segundo.
'use strict';
const p = require('./piezas.js')();
const { caja, muro, cosa, viga, malo, punto, va, pista, IZQ } = p;

// Entre vagón y vagón hay 2 m: corriendo se pasan sin saltar.
const vagon = (x, z0, z1, y, ancho) => caja(x - (ancho || 6) / 2, y - 3.2, z0, x + (ancho || 6) / 2, y, z1, { papel: 'vagon' });
const V1 = 0, V2 = 10.5;                       // centro de cada vía

// ---- 1. El último vagón: aprender los pórticos ----
vagon(V1, 6, -18, 0); vagon(V1, -20, -44, 0); vagon(V1, -46, -70, 0);
cosa(-2.1, 0, -30, 1.2, 0.6, 2.4, 'clima'); cosa(-2.1, 0, -58, 1.2, 0.6, 2.4, 'clima');
pista(0, 0, 5, 'portico');
punto(0, 0, -22, 0, -5, -3, -20, 3, -44);
malo('vigia', 0, 0, -61, 2048, 12); malo('vigia', 0.8, 0, -66, 2048, 7);
va(0, 0, -10); va(0, 0, -30); va(0, 0, -50); va(0.3, 0, -63);
// carro bajo: los pórticos pasan por encima de la cabeza
vagon(V1, -70.2, -97.8, -1.2); cosa(-1.7, -1.2, -80, 2, 1, 3, 'caja'); cosa(1.7, -1.2, -88, 2, 1, 3, 'caja');
punto(0, -1.2, -75, 0, -6, -3, -72, 3, -96);
malo('ronin', 0, -1.2, -92); pista(0, -72, 4, 'duelo');
va(0.6, -1.2, -80); va(-0.6, -1.2, -88); va(0, -1.2, -91); va(0.4, 0, -101);
vagon(V1, -98, -122, 0); vagon(V1, -124, -148, 0, 8);
cosa(-2.1, 0, -110, 1.2, 0.6, 2.4, 'clima');
malo('vigia', 0.6, 0, -119, 2048, 16);
punto(0, 0, -101, 0, -5, -3, -98, 3, -122);
va(0.4, 0, -118); va(1, 0, -131); va(3.3, 0, -140, 'salta');

// ---- 2. El tren de al lado ----
vagon(V2, -132, -168, 0, 8);                   // plataforma: más ancha, para caer bien
pista(1.6, -134, 4, 'cambio'); malo('vigia', 9, 0, -153, 2048, 7); malo('vigia', 11.6, 0, -158);
cosa(10.5, 0, -162, 8, 0.7, 0.8, 'ducto');
punto(9.4, 0, -146, 0, -5, 6.5, -132, 14.5, -168);
va(10.6, 0, -147); va(11, 0, -157); va(11.4, 0, -166.6, 'salta');
pista(11, -154, 4, 'muro');
// Los muros son delgados por detrás: a un lado pasan los postes de la vía y al
// otro los mástiles de los pórticos (tests/filo-ciudad.test.cjs lo cuida).
muro(12.8, -169, 14.4, -186, -3.2, 6.6);
va(12.3, 1, -173); va(12.3, 1, -183, 'salta');
vagon(V2, -187.5, -218, 0);
malo('vigia', 9.4, 0, -203); malo('ronin', 11, 0, -210);
va(9.8, 0, -197); va(9.6, 0, -202); va(11.4, 0, -211.4);
// carro bajo con carga: vigas fijas para deslizarse
vagon(V2, -218.2, -251.8, -1.2); viga(7.5, 13.5, -1.2, -232); viga(7.5, 13.5, -1.2, -242);
punto(10.5, -1.2, -223, 0, -6, 7.5, -220, 13.5, -250);
va(10.5, -1.2, -224); va(10.5, -1.2, -227.4, 'desliza'); va(10.5, -1.2, -245); va(10.5, 0, -255);
cosa(10.5, 0, -214.6, 6, 0.7, 0.8, 'ducto');
vagon(V2, -252, -278, 0); malo('mastin', 10.5, 0, -267); malo('vigia', 9.6, 0, -274, 2048, 16);
punto(10.5, 0, -254.5, 0, -5, 7.5, -252, 13.5, -278);
va(10.5, 0, -266); va(10.6, 0, -273); va(11.8, 0, -276.6, 'salta');
pista(11, -263, 4, 'muro');
muro(12.9, -279, 14.5, -301, -3.2, 7.6); muro(6.2, -297, 7.8, -319, -3.2, 7.6);
va(12.4, 1, -284); va(12.4, 1, -297, 'salta'); va(8.3, 1, -304); va(8.3, 1, -315.5, 'salta');
vagon(V2, -320, -358, 0, 8);
punto(10.5, 0, -324, 0, -5, 6.5, -320, 14.5, -358);
malo('escudo', 10.5, 0, -340); malo('vigia', 12.6, 0, -347, 2048, 8);
va(10.4, 0, -326); va(10.5, 0, -334.4, 'desliza'); va(10.5, 0, -343); va(9.4, 0, -345); va(7, 0, -350, 'salta');

// ---- 3. De vuelta al primero: hasta la locomotora ----
vagon(V1, -344, -376, 0, 8);
pista(9, -346, 4, 'cambio');
punto(0.6, 0, -359.5, 0, -5, -4, -344, 4, -376);
malo('vigia', 1.4, 0, -372, 2048, 10);   // recién se cae del otro tren y ya viene una viga
va(1.4, 0, -359); va(0.4, 0, -375);
vagon(V1, -378, -402, 0, 2.6);                 // el estanque: angosto
va(0, 0, -390); va(0, 0, -403);
vagon(V1, -404, -430, 0); cosa(-2.1, 0, -412, 1.2, 0.6, 2.4, 'clima');
punto(0, 0, -407, 0, -5, -3, -404, 3, -430);
malo('vigia', -1, 0, -419); malo('vigia', 1, 0, -425);
va(-0.8, 0, -418); va(0.8, 0, -424.4);
vagon(V1, -430.2, -457.8, -1.2); malo('mastin', 0, -1.2, -446);
va(0, -1.2, -436); va(0, -1.2, -445); va(0, 0, -461);
// locomotora
vagon(V1, -458, -492, 0); cosa(0, 0, -489, 3, 1.6, 3, 'cabina');
cosa(-2.7, 0, -484.6, 0.5, 7, 1.2, 'portico'); cosa(2.7, 0, -484.6, 0.5, 7, 1.2, 'portico');
punto(0, 0, -461, 0, -5, -3, -458, 3, -492);
malo('ronin', 0.3, 0, -476, 2048, 0, 2);
va(0.4, 0, -476); va(0, 0, -485);

module.exports = p.arma({
  id: 'techos3', nombre: 'El tren de la lluvia', sector: 1,
  inicio: { x: 0, y: 0, z: 3, giro: 0 },
  meta: { x0: -2.45, y0: 0, z0: -485.4, x1: 2.45, y1: 7, z1: -483.8 },
  fondo: -6, medallas: [54, 68, 92],
  lados: [-8.6, 19.1],   // quien salta fuera del tren cae antes de entrar en los edificios que pasan
  tren: { v: 20, vias: [V1, V2] },
  // viga: deslizarse. brazo: correrse a la derecha. cable: saltar. Bajo los
  // vagones hundidos pasan sobre la cabeza. El brazo nunca cierra la derecha,
  // que es por donde se cambia de tren. Se acercan a
  // unos 30 m/s: uno cada segundo y medio, más o menos. Nacen sobre el último
  // vagón hundido: en la locomotora no hay ninguno que cruce la meta.
  moviles: { v: 20, cada: 200, primero: 80, desde: -458, nace: 12, vecino: 6, hasta: 40, tipos: [
    { en: 0, tipo: 'viga', caja: [-4.2, 1.15, 4.2, 1.9], hondo: 0.5 },
    { en: 62, tipo: 'brazo', caja: [-4.2, 0.7, 0.1, 3.4], hondo: 0.5 },
    { en: 112, tipo: 'cable', caja: [-4.2, 0.7, 4.2, 1], hondo: 0.3 },
    { en: 156, tipo: 'brazo', caja: [-4.2, 0.7, 0.1, 3.4], hondo: 0.5 },
  ] },
});
