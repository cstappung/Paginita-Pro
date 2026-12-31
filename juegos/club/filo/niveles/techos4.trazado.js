// FILO — nivel 3, «A quemarropa» (el id es de cuando era el cuarto): enseña la pistola. Hay puertas,
// pantallas y contenedores que solo se mueven a tiros, y casi siempre hay que
// darles corriendo o en el aire. Lo que se mueve va en `partes` (piezas.js):
// la Ciudad no lo dibuja, pero no puede colgar nada por donde pasa.
'use strict';
const p = require('./piezas.js')();
const { techo, lado, muro, cosa, viga, ventilador, malo, punto, va, pista, carga, blanco, parte, caja, embosca, DER, ATRAS } = p;

/* Un muro de lado a lado con una puerta de cortina metálica. Devuelve nada: la
   cortina queda unida a los blancos `con`. */
function porton(con, x0, x1, z, y, a0, a1, alto, tope) {
  caja(x0, y, z, a0, y + tope, z - 0.9, { papel: 'fachada' }); caja(a1, y, z, x1, y + tope, z - 0.9, { papel: 'fachada' });
  caja(a0, y + alto, z, a1, y + tope, z - 0.9, { papel: 'fachada' });
  parte('cortina', con, a0, y, z - 0.3, a1, y + alto, z - 0.6, [0, alto - 0.08, 0], 0.38);
}

// ---- 1. La salida: la primera cortina se abre de un tiro ----
techo(-5, 8, 5, -38, 0);
lado(-8.4, 8, -5.1, -19.8, -9, 7.4); lado(5.1, 8, 8.4, -19.8, -9, 5.8);
cosa(-4, 0, -4, 1, 0.9, 1, 'caja'); cosa(3.8, 0, -10, 2.2, 1.3, 1.4, 'clima');
porton(blanco('cerradura', 2.9, 2.1, -19.85, 0.38), -5, 5, -20, 0, -1.9, 1.9, 3.1, 6.4);
lado(-8.4, -21, -5.1, -38, -9, 6); lado(5.1, -21, 8.4, -36, -9, 8.4);
pista(0, 1, 5, 'dispara', 'Dispara'); pista(0, -13, 4.5, 'cerradura', 'Abre a tiros'); pista(0, -25, 4, 'recargaR', 'Recarga');
malo('vigia', 1.4, 0, -33, ATRAS, 11);
va(0, 0, -19); va(0, 0, -24); va(-1, 0, -37.2, 'salta');

// ---- 2. Bidones: uno de tus tiros vale por tres ----
techo(-5.5, -43, 5.5, -80, 0);
lado(-8.9, -43, -5.6, -64, -9, 8.6); lado(-8.9, -64.4, -5.6, -80, -9, 5); lado(5.6, -43, 8.9, -80, -9, 7);
punto(0, 0, -45.5, 0, -8, -5.5, -43, 5.5, -80);
blanco('bidon', 0.4, 0.55, -60.5, 0.5);
embosca('vigia', -2.4, 0, -60, ATRAS, 15.5, -7.6, 7.8); malo('vigia', 2.8, 0, -62.4); malo('vigia', 0.6, 0, -63.6);
cosa(4.4, 0, -50, 1, 0.9, 1, 'caja'); cosa(-4.4, 0, -54, 1.6, 1.1, 1.2, 'clima');
pista(0, -47, 4, 'bidon', 'Un tiro por tres');
malo('escudo', 0.4, 0, -69.5); blanco('bidon', 2.6, 0.55, -70.4, 0.5);
va(-1, 0, -46); va(-1.2, 0, -56); va(-1.2, 0, -66); va(-2.4, 0, -74);

// ---- 3. La pantalla colgada: suéltala y corre por ella ----
{ const g = blanco('gancho', -4.4, 7.6, -80.8, 0.5);
  parte('letrero', g, -6.6, 11, -81.5, -3.4, 24, -103, [0, -15, 0], 0.6, { muro: true, papel: 'pantalla' }); }
lado(5.2, -81, 8.5, -103, -12, 9);
pista(-1, -72, 4, 'gancho', 'Suelta la pantalla');
va(-1.8, 0, -79.2, 'salta'); va(-2.9, 1, -86); va(-2.9, 1, -99.5, 'salta');

// ---- 4. El chorro: la puerta de arriba se abre en el aire ----
techo(-6, -105, 6, -140, 0);
lado(-9.4, -105, -6.1, -139, -9, 9); lado(6.1, -105, 9.4, -139, -9, 7);
punto(0, 0, -108, 0, -8, -6, -105, 6, -140);
malo('mastin', -1, 0, -121); embosca('vigia', 3, 0, -118, ATRAS, 13, 8.1, 6.2); embosca('vigia', -3.4, 0, -124, ATRAS, 15, -8.1, 8.2);
ventilador(0, 0, -131, 20);
techo(-6, -140, 6, -206, 7);
porton(blanco('cerradura', 0, 11.9, -140.15, 0.42), -6, 6, -140.3, 7, -2.1, 2.1, 4.1, 8.4);
pista(0, -124, 5, 'vuelo', 'Dispara en el aire'); pista(0, -110, 3, 'recarga', 'El impulso recarga');
va(0.6, 0, -112); va(0, 0, -126); va(0, 0, -131); va(0, 8, -141); va(0, 7, -144);

// ---- 5. Tres cortinas seguidas: tiro, carrera, tiro. Tras cada una hay alguien ----
lado(-9.4, -141.3, -6.1, -173, 0, 13.6); lado(-9.4, -173.4, -6.1, -206, 0, 12); lado(6.1, -141.3, 9.4, -206, 0, 15);
punto(0, 7, -144, 0, 0, -6, -141.3, 6, -157);
porton(blanco('cerradura', 1.4, 9.4, -157.85, 0.4), -6, 6, -158, 7, -4.6, -1.2, 3.1, 6.4);
malo('vigia', -2, 7, -166, ATRAS, 12);
porton(blanco('cerradura', -1.6, 9.4, -173.85, 0.4), -6, 6, -174, 7, 1.2, 4.6, 3.1, 6.4);
malo('mastin', 2.6, 7, -187.4); malo('vigia', -2.4, 7, -185, ATRAS, 13);
porton(blanco('cerradura', 0, 11.2, -189.85, 0.4), -6, 6, -190, 7, -1.8, 1.8, 3.1, 6.4);
punto(0, 7, -193, 0, 0, -6, -191, 6, -206);
pista(0, -146, 4, 'cerradura');
va(-2.9, 7, -155); va(-2.9, 7, -161); va(2.9, 7, -171); va(2.9, 7, -177); va(0, 7, -187); va(0, 7, -193);
malo('ronin', 0.4, 7, -201);
va(1.6, 7, -201); va(1, 7, -204.8, 'salta');

// ---- 6. El contenedor: tíralo al vacío y písalo ----
{ const g = blanco('gancho', 0.8, 14.6, -209.2, 0.5);
  parte('carga', g, -0.9, 20, -210, 2.5, 22.6, -219, [0, -15.8, 0], 0.7); }
caja(-0.7, -14, -210.2, 2.3, 4.2, -218.8, { papel: 'fachada', bajo: true });   // sostiene el contenedor: el camino pasa por encima
lado(-9.4, -208, -6.1, -226, -6, 12); lado(8, -208, 11.3, -226, -6, 14);
pista(1, -205, 3, 'carga', 'Haz tu puente'); pista(0, -194, 3, 'ronin', 'El de la espada');
va(0.9, 6.8, -212); va(0.9, 6.8, -217.9, 'salta');

// ---- 7. El patio: tres cajas eléctricas, un portón ----
techo(-11, -225, 11, -262, 6.6);
lado(-14.3, -225, -11.1, -262, -3, 13); lado(11.1, -225, 14.3, -262, -3, 11.6);
punto(0.6, 6.6, -228, 0, 0, -11, -225, 11, -262);
cosa(-6.4, 6.6, -240, 2.6, 3.4, 2.6, 'estanque'); cosa(6.6, 6.6, -247, 2.6, 3.4, 2.6, 'estanque'); cosa(0, 6.6, -243, 3, 1.3, 1.2, 'clima');
{ const a = blanco('cerradura', -11.0, 11.4, -237, 0.42), b = blanco('cerradura', 11.0, 11.0, -242, 0.42), c = blanco('cerradura', 0, 11.6, -261.9, 0.42);
  porton([a, b, c], -11, 11, -262, 6.6, -2, 2, 3.6, 7.4); }
blanco('bidon', 4.4, 7.15, -251, 0.5); blanco('bidon', -4, 7.15, -252.4, 0.5);
embosca('vigia', -5, 6.6, -251.4, ATRAS, 17, -13.1, 12.2); embosca('vigia', 5.6, 6.6, -253, ATRAS, 15.5, 13.1, 10.8); malo('escudo', 0, 6.6, -250); malo('mastin', -8, 6.6, -255);
carga(); pista(0, -229, 4, 'tres', 'Tres cajas, un portón'); pista(0, -238, 4, 'poder', 'Tu poder: la Ráfaga');
va(0.6, 6.6, -234); va(-2.6, 6.6, -242); va(-2, 6.6, -252); va(0, 6.6, -260); va(0, 6.6, -265);

// ---- 8. Giro a la derecha: de pantalla en pantalla, soltando la siguiente ----
techo(-5, -262.9, 12, -280, 6.6);
lado(-8.3, -263, -5.1, -283.4, -3, 12.6); lado(-5, -280.1, 12, -283.4, -3, 14);
punto(0, 6.6, -267, DER, 0, -5, -262.9, 12, -280);
va(3, 6.6, -274); va(11.2, 6.6, -275, 'salta');
muro(13, -276.4, 33, -279.6, 0, 16);
{ const g = blanco('gancho', 32, 14.2, -266.6, 0.5);
  parte('letrero', g, 34, 20, -267, 55, 33, -263.8, [0, -17, 0], 0.6, { muro: true, papel: 'pantalla' }); }
pista(8, -275, 4, 'gancho');
va(17, 7.6, -275.9); va(31.4, 7.6, -275.9, 'salta'); va(38, 7.8, -267.5); va(52.6, 7.8, -267.5, 'salta');

// ---- 9. La caída: abajo esperan, y se les dispara cayendo ----
techo(57, -262, 80, -278, 6);
lado(57, -258.7, 80, -261.9, -3, 12); lado(57, -278.1, 80, -281.3, -3, 13.4);
punto(59.5, 6, -269.5, DER, -14, 57, -278, 80, -262);
malo('vigia', 71, 6, -272.4, 1024); malo('mastin', 75, 6, -268, 1024);
pista(74, -270, 5, 'cayendo', 'Dispara cayendo');
va(66, 6, -270); va(79, 6, -270, 'salta');
techo(84, -258, 128, -282, -6);
lado(84, -254.7, 128, -257.9, -16, 5); lado(84, -282.1, 128, -285.3, -16, 7);
punto(90, -6, -270, DER, -14, 84, -282, 128, -258);
embosca('vigia', 97, -6, -266, 1024, 13, -255.9, 4.2, 'z'); malo('vigia', 98, -6, -273.4, 1024); malo('vigia', 101, -6, -269.6, 1024); blanco('bidon', 98.6, -5.45, -269.6, 0.5);
va(89, -6, -270.4); va(96, -6, -270.8);

// ---- 10. La última cortina ----
viga2(108, -282, -258, -6);
malo('vigia', 116, -6, -264.5, 1024); malo('escudo', 114.5, -6, -270.4, 1024); blanco('bidon', 115, -5.45, -267.4, 0.5);
malo('ronin', 124.6, -6, -269.4, 1024);
{ const g = blanco('cerradura', 127.85, -1.6, -270, 0.42);
  caja(128, -6, -258, 128.9, 1.4, -268, { papel: 'fachada' }); caja(128, -6, -272, 128.9, 1.4, -282, { papel: 'fachada' }); caja(128, -2.4, -268, 128.9, 1.4, -272, { papel: 'fachada' });
  parte('cortina', g, 128.3, -6, -268, 128.6, -2.4, -272, [0, 3.52, 0], 0.38); }
techo(128.9, -264, 140, -276, -6); lado(140.1, -264, 143.3, -276, -15, 1); lado(129, -260.7, 140, -263.9, -15, 1); lado(129, -276.1, 140, -279.3, -15, 1);
va(106.6, -6, -270.6, 'desliza'); va(113, -6, -272.4); va(118, -6, -273.4); va(124.4, -6, -271.4); va(134, -6, -270);

/* La viga de piezas.js va de lado a lado en x; esta, en z. */
function viga2(x, z0, z1, y) {
  caja(x - 0.5, y + 1.15, z0, x + 0.5, y + 2.6, z1, { papel: 'ducto' });
  cosa(x, y, z0 + 0.3, 0.6, 1.15, 0.6, 'columna'); cosa(x, y, z1 - 0.3, 0.6, 1.15, 0.6, 'columna');
}

module.exports = p.arma({
  id: 'techos4', nombre: 'A quemarropa', arma: 'pistola', enseña: 'La pistola', sector: 3,
  inicio: { x: 0, y: 0, z: 4, giro: 0 },
  meta: { x0: 131.6, y0: -6, z0: -275.5, x1: 135, y1: 0, z1: -264.5 },
  solidos: require('./solidos.js').techos4,
  fondo: -15, medallas: [50, 64, 88],
});
