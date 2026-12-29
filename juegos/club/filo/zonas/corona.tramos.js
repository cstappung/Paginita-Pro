/* FILO — los tramos de La Corona (zona de los 20.000 m). Las reglas para que
   calcen son las de ../tramos.js; además aquí hay dos caras:
   - `losa` es piso y `cielo` es techo que se pisa por debajo, a C.alto (8,6 m).
     Las dos se cruzan al menos 14 m donde hay que darse vuelta: la caída dura
     0,7 s y a la carrera son 8 a 9 m.
   - Los primeros 14 m y los últimos 8 van con piso abajo: ahí se revive, se
     cambia de arma y se entra al que sigue. El robot sale siempre derecho.
   - `altar` y `columna` cierran el paso: no sirven para caer.
   - ruta: 'voltea' = saltar y darse vuelta (ver corona.robot.js). x, z y la altura de los PIES en el
     mundo derecho (en el techo, C.alto).
   - Cada tramo sale también en espejo: son dos lugares distintos para quien juega. */
'use strict';
const crea = require('../niveles/piezas.js');
const H = 8.6, MEDIO = H / 2 - 0.6;
const TRAMOS = [];
const espeja = t => ({ ...t, id: t.id + '-e', de: t.id, espejo: true, sale: [-t.sale[0], t.sale[1]], cajas: t.cajas.map(c => [-c[3], c[1], c[2], -c[0], c[4], c[5], c[6]]), ruta: t.ruta.map(r => [-r[0], ...r.slice(1)]), sitios: t.sitios.map(s => ({ ...s, x: -s.x })) });
function tramo(id, nombre, L, sale, desde, haz, mas = {}) {
  const p = crea(), sitios = [], cortinas = [];
  p.sitio = (x, y, z, t) => sitios.push({ x, y, z, t });
  p.losa = (x0, z0, x1, z1, y = 0) => p.techo(x0, z0, x1, z1, y, 'losa');
  p.cielo = (x0, z0, x1, z1, y = H) => p.caja(x0, y, z0, x1, y + 1.1, z1, { papel: 'cielo' });
  p.arriba = (x, z, t, y = H) => p.sitio(x, y - 2.2, z, t);
  p.medio = (x, z, t, y = MEDIO) => p.sitio(x, y, z, t);
  p.altar = (x0, z0, x1, z1, y0, y1) => p.caja(x0, y0, z0, x1, y1, z1, { papel: 'altar' });
  p.columna = (x, z, y0 = 0, y1 = H, a = 0.7) => p.caja(x - a, y0, z - a, x + a, y1, z + a, { papel: 'columna' });
  p.vela = (x0, z0, x1, z1, y0 = -3, y1 = H + 3) => p.caja(x0, y0, z0, x1, y1, z1, { muro: true, papel: 'pantalla' });
  p.cortina = (cara, z0, z1, v, cada, en) => cortinas.push({ cara, z0, z1, v, cada, en });
  haz(p); const T = p.arma({}); let y0 = 0; for (const c of T.cajas) if (c[6].papel === 'losa' && c[4] < y0) y0 = c[4];
  const t = { id, nombre, L, sale, desde, cajas: T.cajas, ruta: T.ruta, sitios, cierres: [], fondo: y0 - 11, ...(cortinas.length && { cortinas }), ...mas };
  TRAMOS.push(t); if (!mas.fijo) TRAMOS.push(espeja(t));
}

/* El primero de la zona: enseña. Dos vueltas con mucho margen y nadie en contra
   hasta haber dado la primera. */
tramo('umbral', 'El umbral', 118, [0, 0], 0, p => {
  p.losa(-5, 0, 5, -42); p.cielo(-6, -20, 6, -84); p.losa(-6, -62, 6, -118);
  p.columna(-6.4, -20.8, -1, H + 1); p.columna(6.4, -20.8, -1, H + 1); p.columna(-6.9, -83, -1, H + 1); p.columna(6.9, -83, -1, H + 1);
  p.arriba(0, -58, 'R'); p.sitio(0, 0, -92, 'R'); p.sitio(-3, 0, -100, 'v');
  p.va(0, 0, -4); p.va(0, 0, -27, 'voltea'); p.va(0, H, -44); p.va(0, H, -69, 'voltea'); p.va(0, 0, -86); p.va(0, 0, -108);
}, { fijo: true });

tramo('galeria', 'La galería', 100, [0, 0], 0, p => {
  p.losa(-5, 0, 5, -36); p.cielo(-6, -17, 6, -72); p.losa(-6, -54, 6, -100);
  for (const z of [-19, -31]) { p.columna(-5.6, z, -1, H + 1); p.columna(5.6, z, -1, H + 1); } for (const z of [-56, -69]) { p.columna(-6.6, z, -1, H + 1); p.columna(6.6, z, -1, H + 1); }
  p.arriba(1.5, -28, 'R'); p.arriba(-1.5, -50, 'RvG'); p.medio(0, -47, 'S'); p.arriba(2.6, -60, 'vR'); p.sitio(0, 0, -78, 'PR'); p.sitio(-3, 0, -84, 'v'); p.sitio(3, 0, -88, 'vr');
  p.va(0, 0, -4); p.va(0, 0, -24, 'voltea'); p.va(0, H, -40); p.va(0, H, -59, 'voltea'); p.va(0, 0, -76); p.va(0, 0, -94);
});

tramo('nave', 'La nave mayor', 112, [0, 0], 1, p => {
  p.losa(-5, 0, 5, -14); p.losa(-9, -14, 9, -100); p.losa(-5, -100, 5, -112); p.cielo(-9, -14, 9, -100);
  p.altar(-9, -38, 9, -40.4, 0, 4.7); p.altar(-9, -61, 9, -63.4, H - 4.7, H); p.altar(-9, -84, 9, -86.4, 0, 4.7);
  for (const z of [-18, -28, -50, -73, -95]) { p.columna(-7.6, z); p.columna(7.6, z); }
  p.arriba(0, -30, 'RP'); p.sitio(2.5, 0, -29, 'vR'); p.arriba(-3, -52, 'GRv'); p.medio(3, -52, 'S'); p.sitio(0, 0, -72, 'PRe'); p.arriba(3, -74, 'vR'); p.sitio(-4, 0, -76, 'v'); p.sitio(0, 0, -95, 'vR');
  p.va(0, 0, -4); p.va(0, 0, -21, 'voltea'); p.va(0, H, -42); p.va(0, H, -45, 'voltea'); p.va(0, 0, -64); p.va(0, 0, -68, 'voltea'); p.va(0, H, -87); p.va(0, H, -89, 'voltea'); p.va(0, 0, -106);
});

tramo('escala', 'La escala', 108, [0, 6], 1, p => {
  p.losa(-5, 0, 5, -34); p.cielo(-6, -16, 6, -58); p.losa(-6, -47, 6, -108, 5.2); p.losa(-5, -98, 5, -108, 6);
  p.columna(-5.6, -17, -1, H + 1); p.columna(5.6, -17, -1, H + 1); p.columna(-6.7, -57, 4, H + 1); p.columna(6.7, -57, 4, H + 1);
  p.altar(-6, -78, -1, -79.4, 5.2, 8.4); p.altar(1, -90, 6, -91.4, 5.2, 8.4);
  p.arriba(0, -34, 'RGv'); p.arriba(-3, -42, 'v'); p.medio(2, -29, 'S'); p.sitio(0, 5.2, -70, 'reP'); p.sitio(2.6, 5.2, -76, 'v'); p.sitio(-2.6, 5.2, -88, 'vm'); p.sitio(0, 5.2, -94, 'v');
  p.va(0, 0, -4); p.va(0, 0, -22, 'voltea'); p.va(0, H, -38); p.va(0, H, -51.5, 'voltea'); p.va(1, 5.2, -64); p.va(2.6, 5.2, -79); p.va(-2.4, 5.2, -91); p.va(0, 6, -103);
});

tramo('caida', 'La gran caída', 116, [0, -7], 1, p => {
  p.losa(-5, 0, 5, -32); p.cielo(-6, -15, 6, -56); p.losa(-7, -40, 7, -116, -7); p.cielo(-7, -74, 7, -100, H - 7);
  p.columna(-5.6, -16, -1, H + 1); p.columna(5.6, -16, -1, H + 1); for (const z of [-76, -98]) { p.columna(-7.6, z, -8, H - 6); p.columna(7.6, z, -8, H - 6); }
  p.altar(-7, -88, 7, -90, -7, -2.4);
  p.arriba(0, -30, 'Rv'); p.arriba(2, -44, 'vR'); p.medio(-2, -52, 'S', -1); p.medio(2.6, -60, 'S', -2); p.sitio(0, -7, -68, 'PR'); p.sitio(-3, -7, -72, 'v'); p.arriba(0, -84, 'Rv', H - 7); p.sitio(0, -7, -103, 'vR');
  p.va(0, 0, -4); p.va(0, 0, -20, 'voltea'); p.va(0, H, -36); p.va(0, H, -46, 'voltea'); p.va(0, -7, -62); p.va(0, -7, -75.5, 'voltea'); p.va(0, H - 7, -91); p.va(0, H - 7, -92.5, 'voltea'); p.va(0, -7, -110);
});

tramo('velas', 'Las velas', 122, [0, 0], 2, p => {
  p.losa(-5, 0, 5, -22); p.vela(3.4, -23.6, 5.6, -48); p.cielo(-6, -47.5, 6, -76); p.vela(-5.6, -77.6, -3.4, -98, -3, H + 3); p.losa(-6, -92, 6, -122);
  p.columna(-6.6, -49, 5, H + 1); p.columna(6.6, -49, 5, H + 1);
  p.sitio(0.6, 0, -15.5, 'v'); p.arriba(0, -59, 'RG'); p.arriba(-3, -64, 'v'); p.arriba(3, -67, 'vR'); p.medio(0, -60, 'S', 1.5); p.sitio(0, 0, -106, 'PR'); p.sitio(3, 0, -110, 'v');
  p.va(0, 0, -4); p.va(1.6, 0, -20.6, 'salta'); p.va(3, 1, -28); p.va(3, 1, -45, 'salta'); p.va(1, 1, -47.6, 'gira'); p.va(0, H, -60); p.va(-2, H, -74.6, 'salta'); p.va(-3, H - 1, -82); p.va(-3, H - 1, -93, 'salta'); p.va(-1, H - 1, -95.4, 'gira'); p.va(0, 0, -108); p.va(0, 0, -117);
});

tramo('cortinas', 'Las cortinas de luz', 128, [0, 0], 3, p => {
  p.losa(-5, 0, 5, -14); p.losa(-7, -14, 7, -118); p.losa(-5, -118, 5, -128); p.cielo(-7, -14, 7, -118);
  for (const z of [-16, -40, -66, -92, -116]) { p.columna(-7.5, z, -1, H + 1); p.columna(7.5, z, -1, H + 1); }
  p.cortina(0, -112, -20, 9, 46, 0); p.cortina(1, -112, -20, 9, 46, 23);
  p.arriba(0, -48, 'R'); p.sitio(0, 0, -74, 'R'); p.medio(0, -90, 'S'); p.arriba(2.6, -84, 'vR'); p.sitio(-2.6, 0, -100, 'v'); p.sitio(0, 0, -122, 'v');
  p.va(0, 0, -4); p.va(0, 0, -30); p.va(0, 0, -60); p.va(0, 0, -90); p.va(0, 0, -105, 'derecho'); p.va(0, 0, -123);
});

tramo('jardin', 'El jardín colgante', 104, [0, 0], 2, p => {
  p.losa(-5, 0, 5, -14); p.losa(-12, -14, 12, -90); p.losa(-5, -90, 5, -104); p.cielo(-12, -18, 12, -86);
  for (const [x, z] of [[-9, -24], [9, -24], [-9, -52], [9, -52], [-9, -80], [9, -80], [-4.5, -66], [4.5, -38]]) p.columna(x, z);
  p.sitio(-1, 0, -44, 'G'); p.arriba(-1, -44, 'G'); p.sitio(3, 0, -72, 'GP'); p.arriba(3, -72, 'GP'); p.medio(-4, -58, 'S'); p.arriba(5, -58, 'R'); p.sitio(-6, 0, -76, 'vR'); p.sitio(6, 0, -56, 'v'); p.sitio(0, 0, -96, 'v');
  p.va(0, 0, -4); p.va(1.5, 0, -38); p.va(-1, 0, -56); p.va(0, 0, -78); p.va(0, 0, -99);
}, { parejas: [[0, 1], [2, 3]] });

tramo('puente', 'El puente de cristal', 118, [0, 0], 3, p => {
  p.losa(-5, 0, 5, -18); p.losa(-2, -18, 2, -52); p.cielo(-2.2, -36, 2.2, -84); p.losa(-2, -68, 2, -102); p.losa(-6, -102, 6, -118);
  p.medio(5.5, -40, 'S'); p.medio(-5.5, -58, 'S'); p.arriba(0, -58, 'Rv'); p.sitio(0, 0, -34, 'v'); p.sitio(0, 0, -88, 'Pr'); p.sitio(0, 0, -110, 'vR'); p.arriba(0, -72, 'v');
  p.va(0, 0, -4); p.va(0, 0, -20); p.va(0, 0, -40, 'voltea'); p.va(0, H, -57); p.va(0, H, -72, 'voltea'); p.va(0, 0, -90); p.va(0, 0, -112);
});

tramo('organo', 'El órgano', 110, [0, 0], 2, p => {
  p.losa(-5, 0, 5, -14); p.losa(-8, -14, 8, -100); p.losa(-5, -100, 5, -110); p.cielo(-8, -16, 8, -98);
  for (const [z, L] of [[-28, [-4.8, 0, 4.8]], [-42, [-7, -2.4, 2.4, 7]], [-56, [-4.8, 0, 4.8]], [-70, [-7, -2.4, 2.4, 7]], [-84, [-4.8, 0, 4.8]]]) for (const x of L) p.columna(x, z);
  p.arriba(2.4, -35, 'R'); p.sitio(-2.4, 0, -49, 'PR'); p.arriba(0, -63, 'GR'); p.sitio(0, 0, -63, 'Gv'); p.arriba(-5, -77, 'vR'); p.sitio(5, 0, -77, 'v'); p.sitio(0, 0, -92, 'mv'); p.medio(5, -49, 'S');
  p.va(0, 0, -4); p.va(2.4, 0, -28); p.va(0, 0, -42); p.va(2.4, 0, -56); p.va(0, 0, -70); p.va(-2.4, 0, -84); p.va(0, 0, -98); p.va(0, 0, -105);
}, { parejas: [[2, 3]] });

tramo('metronomo', 'El metrónomo', 132, [0, 0], 4, p => {
  p.losa(-5, 0, 5, -26); p.cielo(-5, -16, 5, -48); p.losa(-5, -38, 5, -70); p.cielo(-5, -60, 5, -92); p.losa(-6, -82, 6, -132);
  for (const z of [-17, -47, -61, -91]) { p.columna(-5.6, z, -1, H + 1); p.columna(5.6, z, -1, H + 1); }
  p.arriba(0, -33, 'Rv'); p.sitio(0, 0, -54, 'vR'); p.arriba(0, -76, 'Rv'); p.medio(3.6, -54, 'S'); p.sitio(0, 0, -108, 'PR'); p.sitio(-3, 0, -112, 'v'); p.sitio(3, 0, -116, 've');
  p.va(0, 0, -4); p.va(0, 0, -17.6, 'voltea'); p.va(0, H, -33); p.va(0, H, -39.6, 'voltea'); p.va(0, 0, -55); p.va(0, 0, -61.6, 'voltea'); p.va(0, H, -77); p.va(0, H, -83.6, 'voltea'); p.va(0, 0, -100); p.va(0, 0, -126);
});

tramo('reja', 'La reja', 114, [0, 0], 4, p => {
  p.losa(-5, 0, 5, -14); p.losa(-7, -14, 7, -104); p.losa(-5, -104, 5, -114); p.cielo(-7, -14, 7, -102);
  p.altar(-7, -34, 7, -35.6, 0, 4.4); p.altar(-7, -52, 7, -53.6, H - 4.4, H); p.altar(-7, -70, 7, -71.6, 0, 4.4); p.altar(-7, -88, 7, -89.6, H - 4.4, H);
  p.arriba(0, -26, 'v'); p.arriba(-3, -44, 'R'); p.sitio(3, 0, -44, 'vR'); p.sitio(0, 0, -62, 'Pv'); p.arriba(0, -62, 'vP'); p.arriba(0, -80, 'R'); p.sitio(0, 0, -80, 'v'); p.sitio(0, 0, -97, 'vm');
  p.va(0, 0, -4); p.va(0, 0, -18, 'voltea'); p.va(0, H, -36.4, 'voltea'); p.va(0, 0, -54.4, 'voltea'); p.va(0, H, -72.4, 'voltea'); p.va(0, 0, -92); p.va(0, 0, -109);
});

module.exports = { H, TRAMOS };
