/* FILO, «Sin fin», de 10.000 a 15.000 m: La Fundición. Una nave de acero sobre un
   lago de metal donde todo va al mismo compás de cuatro tiempos (0,594 s cada
   uno). Lo que se aprende aquí es CUÁNDO: planchas que se turnan, prensas,
   llamas y tres máquinas que solo se abren en su momento. Las reglas del compás:
   fundicion.motor.js; lo que se mueve en pantalla: S/zonas/fundicion.js; cómo
   se diseñó y qué cuidar: FUNDICION.md.

   Lo que late va en `p.dato('compas', …)`, sin correr:
   - placa / persiana (fam 0 o 1): piso o muro para correr que está dos tiempos sí
     y dos no; las familias se turnan. Van cada 12 m porque a 10,5 m/s dos
     tiempos son 12,5 m: quien entra a tiempo cruza sin parar. Miden 8,6 y lo
     demás se salta: con planchas de 11 m la ventana para entrar era de 0,2 s; así, 0,5.
   - prensa(…, en): cae en ese tiempo. soplo(…, en): llama en ese tiempo.
   Junto a las planchas no va ningún muro: correr por él se las saltaría.
   Rivales: f fogonero, y yunque, l laminadora; v m r los de siempre. */
'use strict';
const E = require('./escribe.js')(), { costados } = E;
const caja = (x0, y0, z0, x1, y1, z1) => [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)];
const tramo = (id, nombre, L, sale, desde, haz) => E.tramo(id, nombre, L, sale, desde, p => {
  const late = q => p.dato('compas', q);
  p.placa = (fam, x0, z0, x1, z1, y) => late({ tipo: 'placa', fam, caja: caja(x0, y - 0.35, z0, x1, y, z1), m: { papel: 'placa' } });
  p.persiana = (fam, x0, z0, x1, z1, y0, y1) => late({ tipo: 'persiana', fam, caja: caja(x0, y0, z0, x1, y1, z1), m: { papel: 'persiana', muro: true } });
  p.prensa = (x0, x1, y, z, fondo, en, bajo) => late({ tipo: 'prensa', en, sube: 3.6, caja: caja(x0, y + (bajo || 0), z + fondo / 2, x1, y + 3.4, z - fondo / 2), m: { papel: 'prensa' } });
  p.soplo = (x0, y0, z0, x1, y1, z1, en, hacia) => late({ tipo: 'soplo', en, hacia: hacia || 'y', caja: caja(x0, y0, z0, x1, y1, z1) });
  p.fondo(Math.min(0, sale[1]) - 7);          // el metal está 9 m más abajo
  haz(p);
});

/* Las planchas que se turnan, sin nada más: aquí se aprende el compás. */
tramo('planchas', 'Las planchas', 92, [0, 0], 0, p => {
  p.techo(-5, 0, 5, -20, 0); costados(p, 5, -0.2, -19.8, 8.4, 7);
  p.placa(0, -3, -20.6, 3, -29.2, 0); p.placa(1, -3, -32.6, 3, -41.2, 0); p.placa(0, -3, -44.6, 3, -53.2, 0);
  p.techo(-6, -55.6, 6, -92, 0); costados(p, 6, -62, -79, 7.6, 0); costados(p, 6, -74.4, -91.8, 0, 8.2);
  p.cosa(-4.8, 0, -66, 1.6, 1.1, 1.2, 'clima'); p.cosa(4.8, 0, -80, 1, 0.9, 1, 'caja');
  p.sitio(0, 0, -72, 'f'); p.sitio(2.6, 0, -79, 'fv'); p.sitio(-2.6, 0, -78, 'vf'); p.sitio(0.4, 0, -84, 'yv'); p.sitio(-3.4, 0, -84, 'v');
  p.va(0, 0, -3); p.va(0, 0, -17); p.va(0, 0, -28.4, 'salta'); p.va(0, 0, -36); p.va(0, 0, -40.4, 'salta'); p.va(0, 0, -48); p.va(0, 0, -52.4, 'salta'); p.va(0, 0, -59); p.va(0, 0, -72); p.va(0, 0, -88);
  p.cierre(0, 0, -12.5, 'ABCD'); p.barril(1.6, 0, -77);
});

/* Prensas en fila cada 12 m: la que toca y la siguiente caen con dos tiempos de
   diferencia, así entrar a tiempo abre todas. */
tramo('prensas', 'El pasillo de las prensas', 98, [0, 0], 0, p => {
  p.techo(-5, 0, 5, -14, 0); p.techo(-3.6, -14, 3.6, -66, 0); p.techo(-6, -66, 6, -98, 0);
  costados(p, 5, -0.2, -13.8, 7, 0); costados(p, 6, -66.1, -82, 0, 8.6); costados(p, 6, -82.4, -97.8, 8.2, 0);
  p.prensa(-3.6, 3.6, 0, -20, 2.6, 0); p.prensa(-3.6, 3.6, 0, -32, 2.6, 2); p.prensa(-3.6, 3.6, 0, -44, 2.6, 0); p.prensa(-3.6, 3.6, 0, -56, 2.6, 2);
  p.cosa(-4.7, 0, -73, 1, 0.9, 1, 'caja');
  p.sitio(0, 0, -82, 'yf'); p.sitio(-2.8, 0, -87, 'fv'); p.sitio(2.8, 0, -88, 'fv'); p.sitio(0.4, 0, -76, 'v'); p.sitio(0, 0, -92, 'fv');
  p.va(0, 0, -3); p.va(0, 0, -17); p.va(0, 0, -38); p.va(0, 0, -62); p.va(0, 0, -76); p.va(0, 0, -94);
  p.cierre(0, 0, -11, 'ABCD'); p.barril(1.4, 0, -84);
});

/* La pista: larga y recta, con la laminadora al fondo. Saltar, agacharse. */
tramo('laminador', 'La pista del laminador', 104, [0, 0], 1, p => {
  p.techo(-5, 0, 5, -16, 0); p.techo(-3.4, -16, 3.4, -80, 0); p.techo(-5.4, -80, 5.4, -104, 0);
  costados(p, 5, -0.2, -15.8, 0, 7.4); costados(p, 5.4, -86, -103.8, 7.4, 8.2);
  p.cosa(-2.6, 0, -36, 1, 0.9, 1, 'caja'); p.cosa(2.6, 0, -58, 1, 0.9, 1, 'caja');
  p.sitio(0, 0, -84, 'l'); p.sitio(0.6, 0, -56, 'fv'); p.sitio(-3, 0, -91, 'fv'); p.sitio(3, 0, -92, 'vf'); p.sitio(-0.6, 0, -36, 'v'); p.sitio(0, 0, -97, 'y');
  p.va(0, 0, -3); p.va(0, 0, -20); p.va(0, 0, -50); p.va(1.9, 0, -78); p.va(2.2, 0, -86); p.va(0, 0, -100);
  p.cierre(0, 0, -12.5, 'ABCD'); p.barril(1.4, 0, -53);
});

/* Persianas: muros que se cierran por turno. Se corre por uno y se salta al que
   acaba de bajar. */
tramo('persianas', 'Las persianas', 100, [0, -1], 1, p => {
  p.techo(-5, 0, 5, -22, 0); costados(p, 5, -0.2, -21.8, 7.8, 6.6);
  p.persiana(0, 3, -23.4, 3.7, -38.4, -2.4, 6.4); p.persiana(1, -3.7, -36.4, -3, -52.4, -2.4, 6.4); p.persiana(0, 3, -50.4, 3.7, -65.4, -2.4, 6.4);
  p.techo(-6, -67, 6, -100, -1); costados(p, 6, -72, -84, 0, 8.8, -1); costados(p, 6, -84.4, -99.8, 8, 0, -1);
  p.cosa(4.8, -1, -78, 1.6, 1.1, 1.2, 'clima');
  p.sitio(0, -1, -83, 'fy'); p.sitio(-3, -1, -88, 'fv'); p.sitio(3, -1, -87, 'vf'); p.sitio(0.3, -1, -92, 'fv'); p.sitio(0, 0, -17, 'v');
  p.va(0, 0, -3); p.va(0, 0, -14); p.va(1.6, 0, -21.4, 'salta'); p.va(2.4, 1, -27); p.va(2.4, 1, -36.6, 'salta'); p.va(-2.4, 1, -41.6); p.va(-2.4, 1, -50.6, 'salta'); p.va(2.4, 1, -55.6); p.va(2.4, 1, -64, 'salta'); p.va(0, -1, -73); p.va(0, -1, -84); p.va(0, -1, -96);
  p.cierre(0, 0, -11.5, 'ABCD'); p.barril(1.2, -1, -85.6);
});

/* Patio ancho con quemadores en damero: siempre hay camino, pero cambia. */
tramo('quemadores', 'El patio de los quemadores', 90, [0, 0], 2, p => {
  p.techo(-5, 0, 5, -14, 0); p.techo(-11, -14, 11, -68, 0); p.techo(-5, -68, 5, -90, 0);
  costados(p, 5, -0.2, -13.8, 6.4, 7.6); costados(p, 11, -14, -40, 8.6, 0); costados(p, 11, -40.4, -68, 0, 7.4); costados(p, 5, -72, -89.8, 7.2, 0);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) p.soplo(-9.4 + j * 7, 0, -22 - i * 10, -4.4 + j * 7, 2.6, -27 - i * 10, (i + j) % 2 ? 2 : 0);
  p.cosa(-9.4, 0, -33, 2.2, 2.2, 2.2, 'estanque'); p.cosa(9.4, 0, -57, 2.2, 2.2, 2.2, 'estanque');
  p.sitio(0, 0, -41, 'yf'); p.sitio(-7, 0, -42, 'fv'); p.sitio(7, 0, -40, 'fv'); p.sitio(0, 0, -64.5, 'fy'); p.sitio(-5.4, 0, -64.5, 'vf'); p.sitio(5.4, 0, -64.5, 'vf'); p.sitio(0, 0, -80, 'fv');
  p.va(0, 0, -3); p.va(0, 0, -19.5); p.va(0, 0, -29.6); p.va(0, 0, -39.6); p.va(0, 0, -49.6); p.va(0, 0, -61); p.va(0, 0, -72); p.va(0, 0, -86);
  p.cierre(0, 0, -10.5, 'ABCD'); p.cierre(0, 0, -71.5, 'ABCD'); p.barril(1.6, 0, -39.6);
});

/* Sube a la torre del horno por planchas que se turnan. */
tramo('escalera', 'La escalera del horno', 96, [0, 5], 1, p => {
  p.techo(-5, 0, 5, -20, 0); costados(p, 5, -0.2, -19.8, 8.6, 9.6);
  p.placa(0, -3, -21.6, 3, -29.6, 1.1); p.placa(1, -3, -32.4, 3, -40.4, 2.2); p.placa(0, -3, -43.2, 3, -51.2, 3.3); p.placa(1, -3, -54, 3, -61, 4.2);
  p.techo(-6, -62.4, 6, -96, 5); costados(p, 6, -70, -80, 7, 0, 5); costados(p, 6, -80.4, -95.8, 0, 8.4, 5);
  p.cosa(-4.7, 5, -74, 1, 0.9, 1, 'caja');
  p.sitio(0, 5, -78, 'yf'); p.sitio(-2.8, 5, -84, 'fv'); p.sitio(2.8, 5, -83, 'fv'); p.sitio(0.4, 5, -89, 'fv'); p.sitio(0, 0, -16, 'v');
  p.va(0, 0, -3); p.va(0, 0, -16.6); p.va(0, 0, -19.4, 'salta'); p.va(0, 1.1, -25.6); p.va(0, 1.1, -28.8, 'salta'); p.va(0, 2.2, -36.4); p.va(0, 2.2, -39.6, 'salta'); p.va(0, 3.3, -47.2); p.va(0, 3.3, -50.4, 'salta'); p.va(0, 4.2, -57.4); p.va(0, 4.2, -60.2, 'salta'); p.va(0, 5, -69); p.va(0, 5, -80); p.va(0, 5, -92);
  p.cierre(0, 0, -11.5, 'ABCD'); p.barril(1.4, 5, -81);
});

/* La boca del horno: puertas de guillotina que dejan un metro por abajo. */
tramo('boca', 'La boca del horno', 94, [0, 0], 2, p => {
  p.techo(-5, 0, 5, -16, 0); p.techo(-3.8, -16, 3.8, -62, 0); p.techo(-6, -62, 6, -94, 0);
  costados(p, 5, -0.2, -15.8, 9, 7); costados(p, 3.8, -16.1, -40, 10, 10); costados(p, 3.8, -40.4, -61.9, 10, 10); costados(p, 6, -62.1, -78, 7.4, 0); costados(p, 6, -78.4, -93.8, 0, 8.8);
  p.prensa(-3.8, 3.8, 0, -23, 1.2, 0, 1.05); p.soplo(-3.8, 0, -29, 3.8, 2.4, -32, 2); p.prensa(-3.8, 3.8, 0, -39, 1.2, 2, 1.05); p.soplo(-3.8, 0, -45, 3.8, 2.4, -48, 0); p.prensa(-3.8, 3.8, 0, -55, 2.6, 0);
  p.cosa(4.7, 0, -70, 1, 0.9, 1, 'caja');
  p.sitio(0, 0, -78, 'fy'); p.sitio(-2.8, 0, -83, 'fv'); p.sitio(2.8, 0, -82, 'vf'); p.sitio(0.2, 0, -88, 'yfv'); p.sitio(0, 0, -72, 'v');
  p.va(0, 0, -3); p.va(0, 0, -19); p.va(0, 0, -27); p.va(0, 0, -35); p.va(0, 0, -43); p.va(0, 0, -51.5); p.va(0, 0, -66); p.va(0, 0, -78); p.va(0, 0, -90);
  p.cierre(0, 0, -12, 'ABCD'); p.barril(1.6, 0, -80.6);
});

/* El canal de colada: de costado por un muro que echa llamas. */
tramo('colada', 'El canal de colada', 78, [36, -1], 3, p => {
  p.techo(-5, 0, 5, -31, 0); p.lado(-8.3, -0.2, -5.1, -31, -11, 8.6); p.lado(5.1, -0.2, 8.3, -17, -11, 6.4); p.lado(-8.3, -31.1, 5, -34.3, -11, 7.4);
  p.muro(6.2, -27.8, 28, -31, -4, 9, 'fachada'); p.lado(9.4, -14.6, 27, -17.8, -13, 6.2);
  p.soplo(12, -2, -27.8, 15, 5, -25.6, 0, 'z'); p.soplo(20, -2, -27.8, 23, 5, -25.6, 2, 'z');
  p.techo(29, -14, 43, -78, -1); p.lado(29, -10.7, 43, -13.9, -11, 6.6); p.lado(43.1, -14, 46.3, -46, -11, 8.8); p.lado(25.7, -34, 28.9, -60, -11, 7); p.lado(43.1, -46.4, 46.3, -77.8, -11, 6); p.lado(25.7, -60.4, 28.9, -77.8, -11, 8.2);
  p.cosa(41.4, -1, -30, 2.2, 1.3, 1.4, 'clima'); p.cosa(30.6, -1, -56, 1, 0.9, 1, 'caja');
  p.sitio(36, -1, -46, 'fy'); p.sitio(33, -1, -51, 'fv'); p.sitio(39, -1, -50, 'vf'); p.sitio(36, -1, -62, 'yf'); p.sitio(39.4, -1, -66, 'fv'); p.sitio(32.6, -1, -67, 'v'); p.sitio(0.4, 0, -19, 'v');
  p.va(0, 0, -3); p.va(0, 0, -21); p.va(1.6, 0, -25.6); p.va(4.2, 0, -26.8, 'salta'); p.va(11, 1, -27.2); p.va(24.6, 1, -27.2, 'salta'); p.va(33, -1, -26); p.va(36, -1, -33); p.va(36, -1, -52); p.va(36, -1, -74);
  p.cierre(0, 0, -12.5, 'ABCD'); p.barril(36.6, -1, -48.6);
});

/* Puente de planchas con una laminadora barriéndolo a lo largo. */
tramo('puente', 'El puente del turno', 102, [0, -2], 4, p => {
  p.techo(-5, 0, 5, -20, 0); costados(p, 5, -0.2, -19.8, 7, 8.6);
  p.placa(0, -3.2, -20.6, 3.2, -29.2, 0); p.techo(-3.2, -32, 3.2, -40, 0); p.placa(1, -3.2, -40.6, 3.2, -49.2, 0); p.techo(-3.2, -52, 3.2, -60, 0);
  p.techo(-6, -62, 6, -102, -2); costados(p, 6, -66, -82, 7.6, 0, -2); costados(p, 6, -82.4, -101.8, 0, 8.4, -2);
  p.cosa(-4.7, -2, -72, 1.6, 1.1, 1.2, 'clima');
  p.sitio(0, -2, -88, 'l'); p.sitio(0, -2, -76, 'yf'); p.sitio(-3, -2, -80, 'fv'); p.sitio(3, -2, -81, 'fv'); p.sitio(0, -2, -95, 'fv');
  p.va(0, 0, -3); p.va(0, 0, -17); p.va(0, 0, -28.4, 'salta'); p.va(0, 0, -36); p.va(0, 0, -48.4, 'salta'); p.va(0, 0, -56); p.va(0, -2, -68); p.va(0, -2, -80); p.va(2.4, -2, -88); p.va(0, -2, -98);
  p.cierre(0, 0, -11.5, 'ABCD'); p.barril(1.6, -2, -78);
});

module.exports = E.zona({
  id: 'fundicion', nombre: 'La Fundición', lema: 'Aquí todo va al mismo compás. Escúchalo y entra a tiempo.', color: [1, .46, .1],
  pistas: () => ['Las planchas <b>celestes</b> y las <b>ámbar</b> se turnan: si tiemblan en rojo, ya se van.', 'El <b>Fogonero</b> solo cae con la caldera abierta, justo antes de escupir fuego.', 'El <b>Yunque</b> manda una onda por el piso: salta y pégale desde el aire.'],
  entrada: 0, alto: 11, tema: 'fundicion', aparte: 400,   // los dos últimos, para hornear su ciudad (filo3d/fundicion.py)
  cuerpos: [['fogonero', 6], ['yunque', 4], ['laminadora', 2]],
  letras: { f: 'fogonero', y: 'yunque', l: 'laminadora' }, salen: { f: 0, y: 1, l: 1 },
  causas: { prensa: 'Te aplastó una prensa', fuego: 'Te quemó una llama', llama: 'Te quemó el Fogonero', onda: 'Te botó la onda del Yunque', barra: 'Te arrolló una barra al rojo' },
  consejos: {
    prensa: 'Pasa justo después de que caiga y se levante',
    fuego: 'Mira el piso: se pone rojo un tiempo antes de la llama',
    llama: b => `Cuando abra la caldera, vuela a él: ${b.corta}`,
    onda: 'Salta cuando el Yunque toque el piso, y pégale desde arriba',
    barra: 'Los rodillos muestran antes si la barra sale baja o alta',
    caida: 'Espera a que la plancha se encienda y salta con ella',
  },
  audio: { archivo: '../zonas/fundicion', efectos: require('./fundicion.json'), cancion: 'katana-boom-bap', lluvia: 0 },
  reglas: require('./fundicion.motor.js'),
});
