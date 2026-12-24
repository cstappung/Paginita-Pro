// FILO — nivel 2, «Más arriba»: subir a chorros de aire, bajar por las
// pantallas y volver a subir. Es el nivel que enseña el mazo (MARTILLO.md): cada
// azotea trae una cosa nueva y casi siempre se le cae encima a alguien.
// La Ciudad no mueve ninguna caja; los rivales sí se pueden mover sin hornear.
'use strict';
const p = require('./piezas.js')();
const { techo, lado, muro, cosa, viga, ventilador, malo, punto, va, pista, carga, IZQ, DER } = p;

// ---- 1. Salida: la fachada y los dos Vigías ----
techo(-5, 8, 5, -26, 0);
lado(-8.4, 8, -5.1, -26, -9, 6.4); lado(5.1, 8, 8.4, -12, -9, 8.2); lado(5.1, -12.4, 8.4, -26, -9, 4.2);
cosa(0, 0, -12.5, 10, 0.8, 0.8, 'ducto'); cosa(3.4, 0, -18, 2.2, 1.3, 1.4, 'clima'); cosa(-3.8, 0, -8, 1, 0.9, 1, 'caja');
muro(-6.8, -27.5, -3.6, -46, -4, 9, 'fachada'); lado(5, -28, 8.2, -45, -12, 6.6);
pista(-1, -11, 4, 'muro');
va(-1.8, 0, -25.2, 'salta'); va(-3.1, 1, -32); va(-3.1, 1, -43, 'salta');
techo(-5, -47, 5, -78, 1);
lado(-8.4, -48, -5.1, -78, -8, 7.6); lado(5.1, -47, 8.4, -66, -8, 5);
cosa(3.6, 1, -54, 1.6, 1.1, 1.2, 'clima');
punto(0, 1, -49.5, 0, -8, -5, -47, 5, -78);
pista(0, -52, 3.5, 'corta', 'El mazo'); pista(0, -61.5, 3.5, 'barrido', 'De un solo golpe');
malo('vigia', -1.4, 1, -59.5); malo('vigia', -1.6, 1, -67.4); malo('vigia', 1.2, 1, -68);        // primero uno solo; después dos juntos
va(-1.4, 1, -52); va(-1.2, 1, -62); va(0, 1, -67);

// ---- 2. Tres ventiladores hacia el cielo ----
ventilador(0, 1, -75, 17.5);
pista(0, -69, 4, 'ventila');
va(0, 1, -71); va(0, 1, -75); va(0, 7, -84.5);
techo(-4, -83, 4, -93.5, 6.5); ventilador(0, 6.5, -90.5, 17.5);
lado(-8.4, -82, -5.2, -96, -4, 13.4);
va(0.4, 6.5, -88); va(1, 7, -91); va(7, 13, -99.5);
techo(4, -98.5, 12, -109, 12); ventilador(8, 12, -106, 17.5);
lado(12.6, -97, 15.8, -111, 0, 19);
pista(8, -101, 3.5, 'martillazo', 'Cae con todo');
va(8, 12, -103); va(8, 13, -106.4); va(8, 18, -115);

// ---- 3. La azotea del cielo: Escudo y Mastín ----
techo(0, -114, 16, -152, 17.5);
lado(-3.3, -116, -0.1, -134, 4, 22.6); lado(16.1, -114, 19.3, -140, 4, 24);
cosa(2.4, 17.5, -121, 2.6, 3.4, 2.6, 'estanque'); cosa(13.8, 17.5, -128, 2.6, 3.4, 2.6, 'estanque'); cosa(2.6, 17.5, -145, 2.2, 1.3, 1.4, 'clima');
punto(8, 17.5, -117, 0, 6, 0, -114, 16, -152);
malo('vigia', 7, 17.5, -122.5); malo('vigia', 9.2, 17.5, -123.2);      // el chorro lo deja a uno justo encima
pista(8, -127, 3.5, 'escudo', 'Rompe el escudo'); malo('escudo', 8, 17.5, -134.5); malo('mastin', 8.6, 17.5, -145.5);
va(8, 17.5, -121); va(8, 17.5, -128); va(8, 17.5, -134); va(9.4, 17.5, -142); va(10.4, 17.5, -148.4);

// ---- 4. Bajar por las pantallas ----
muro(11.2, -153.5, 14.4, -174, 4, 24); muro(1.6, -170, 4.8, -192, 2, 22);
pista(9, -140, 4, 'muro');
va(9.8, 17.5, -151.2, 'salta'); va(10.7, 18, -157); va(10.7, 18, -170.5, 'salta'); va(5.3, 18, -177); va(5.3, 18, -188.5, 'salta');
techo(1, -194, 15, -228, 13);
lado(15.1, -194, 18.3, -228, 2, 19); lado(-2.3, -194, 0.9, -211, 2, 17.4); lado(-10, -228.1, 18.3, -231.3, 2, 18.6);
viga(1, 15, 13, -207);
cosa(12.8, 13, -199, 1, 0.9, 1, 'caja'); cosa(13.4, 13, -224, 2.6, 3.4, 2.6, 'estanque');
punto(8, 13, -197, 0, 4, 1, -194, 15, -228);
pista(7, -209.5, 3, 'bala', 'Tápate con el mazo'); malo('vigia', 5, 13, -218.5); malo('vigia', 8.4, 13, -222.5);
va(7, 13, -199); va(6.4, 13, -202.4, 'desliza'); va(6.2, 13, -209); va(6, 13, -213); va(8.4, 13, -218.4); va(4, 13, -220.5);

// ---- 5. Giro a la izquierda: dos impulsos seguidos ----
techo(-9, -212, 1, -228, 13);
lado(-9, -208.7, 0.9, -211.9, 2, 16.6);
pista(-4, -220, 4, 'impulso'); cosa(-1.6, 13, -220, 0.8, 0.8, 15.9, 'ducto');
va(-8.3, 13, -220, 'salta'); va(-13.6, 14, -220, 'impulso');
techo(-28, -215, -20.5, -225, 12.5); cosa(-24, 12.5, -223.8, 1.6, 1.1, 1.2, 'clima');
va(-22, 12.5, -220); va(-27.3, 12.5, -220, 'salta'); va(-32.6, 13.5, -220, 'impulso');
techo(-60, -212, -39.5, -228, 12);
lado(-60, -208.7, -39.5, -211.9, 2, 17); lado(-63.3, -212, -60.1, -238, 2, 16); lado(-46, -228.1, -39.5, -231.3, 2, 15.2);
cosa(-43, 12, -214.6, 1, 0.9, 1, 'caja'); cosa(-58, 12, -214.4, 2.6, 3.4, 2.6, 'estanque');
punto(-42.5, 12, -220, IZQ, 2, -60, -228, -39.5, -212);
carga(); pista(-43.5, -220, 3.5, 'poder', 'Tu poder: el Terremoto');
malo('vigia', -49.6, 12, -219.6, DER); malo('escudo', -52.4, 12, -220.2, DER); malo('vigia', -55.4, 12, -219.4, DER);   // en fila: la grieta se los lleva
va(-43, 12, -220); va(-52, 12, -219.4); va(-52.6, 12, -227);

// ---- 6. La caída ----
techo(-60, -228, -46.2, -238, 12);
pista(-52, -235, 3, 'caida', 'Mientras más alto, mejor'); cosa(-53.1, 12, -229.4, 13.7, 0.8, 0.8, 'ducto'); 
va(-51.8, 12, -233.4); va(-52, 12, -237.2, 'salta');
techo(-61, -247, -43, -280, 2);
lado(-64.3, -248, -61.1, -280, -9, 10.4); lado(-42.9, -247, -39.7, -274, -9, 8);
cosa(-45, 2, -256, 2.2, 1.3, 1.4, 'clima'); cosa(-58.6, 2, -262, 2.6, 3.4, 2.6, 'estanque'); cosa(-45.4, 2, -272, 1.6, 2.4, 3, 'kiosco');
punto(-52, 2, -250.5, 0, -7, -61, -247, -43, -280);
malo('vigia', -53.4, 2, -252.6); malo('vigia', -50.4, 2, -253.4); pista(-52, -258, 3, 'ronin', 'Pega de lejos'); malo('ronin', -52.4, 2, -268);
va(-52.4, 2, -252); va(-54.4, 2, -261); va(-49.6, 2, -266.4); va(-51.4, 2, -273);

// ---- 7. Bajo fuego: correr por la pantalla mientras disparan ----
pista(-51, -266, 4, 'muro');
muro(-49.4, -281.5, -46.2, -303, -4, 10.6);
techo(-66, -286, -59.4, -298, 2.5); malo('vigia', -62.6, 2.5, -289.5, DER); malo('vigia', -62, 2.5, -294.5, DER);
lado(-69.3, -284, -66.1, -300, -6, 9);
va(-50.8, 2, -279.3, 'salta'); va(-49.9, 3, -285.5); va(-49.9, 3, -299.5, 'salta');
muro(-58.6, -300, -55.4, -321.5, -4, 10.6);
va(-54.9, 3, -306.5); va(-54.9, 3, -318, 'salta');
techo(-59, -323, -43, -352, 2);
lado(-62.3, -323, -59.1, -352, -8, 8.6); lado(-42.9, -325, -39.7, -350, -8, 10.8);
viga(-59, -43, 2, -335.5); cosa(-45, 2, -330, 1, 0.9, 1, 'caja');
punto(-51, 2, -326.5, 0, -7, -59, -323, -43, -352);
malo('escudo', -51, 2, -345.5); malo('vigia', -54.4, 2, -349, 2048, 8);
va(-51.4, 2, -329); va(-51, 2, -331.4, 'desliza'); va(-51, 2, -337.5); va(-50.6, 2, -340.4, 'desliza'); va(-49.6, 2, -347);

// ---- 8. La chimenea y el último chorro ----
muro(-48.6, -353, -45.4, -378, -4, 14, 'fachada'); muro(-56.6, -353, -53.4, -378, -4, 14, 'fachada');
pista(-51, -348, 3, 'chimenea');
va(-49.2, 2, -351.4, 'salta'); va(-49, 4, -356.6, 'salta'); va(-53, 5, -363.4, 'salta'); va(-49, 6, -371, 'salta');
techo(-58, -379.5, -44, -398, 4);
lado(-61.3, -379, -58.1, -398, -6, 11.6); lado(-43.9, -379, -40.7, -394, -6, 10);
punto(-51, 4, -383, 0, -5, -58, -379.5, -44, -398);
ventilador(-51, 4, -395, 20.5);
va(-51, 4, -390); va(-51, 4.5, -395); va(-51, 13, -405);
techo(-60, -404, -42, -436, 12);
lado(-63.3, -404, -60.1, -424, 0, 17.6); lado(-41.9, -406, -38.7, -436, 0, 19);
cosa(-57.6, 12, -412, 2.6, 3.4, 2.6, 'estanque'); cosa(-44.4, 12, -418, 2.2, 1.3, 1.4, 'clima');
punto(-51, 12, -407, 0, 2, -60, -404, -42, -436);
malo('vigia', -52.6, 12, -414.5); malo('vigia', -49.6, 12, -415.4); malo('ronin', -52, 12, -422); malo('mastin', -50, 12, -428);
cosa(-55.8, 12, -432.6, 0.6, 10, 1.6, 'portico'); cosa(-46.2, 12, -432.6, 0.6, 10, 1.6, 'portico');
va(-52, 12, -408); va(-53.4, 12, -418); va(-49, 12, -422.4); va(-51, 12, -426.5); va(-51, 12, -433);

module.exports = p.arma({
  id: 'techos2', nombre: 'Más arriba', arma: 'martillo', enseña: 'El mazo', calma: 1.2, sector: 1,
  inicio: { x: 0, y: 0, z: 4, giro: 0 },
  meta: { x0: -55.5, y0: 12, z0: -433.4, x1: -46.5, y1: 21, z1: -431.8 },
  solidos: require('./solidos.js').techos2,
  fondo: -12, medallas: [58, 72, 97],
});
