// FILO — nivel 1, «Nunca pares», en cajas grises. Generado por funciones para
// que las medidas se lean; el resultado son solo números.
//
// Se avanza hacia −z. y hacia arriba, en metros. La Ciudad lo viste SIN MOVER
// NINGUNA CAJA: el recorrido está medido al centímetro con el robot.
'use strict';
let corre = 0;                                // corrimiento en z del tramo que se está escribiendo
const cajas = [], malos = [], puntos = [], ruta = [], guia = [];
const caja = (x0, y0, z0, x1, y1, z1, m) => cajas.push([
  Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1) + corre, Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1) + corre, m]);
const techo = (x0, z0, x1, z1, y) => caja(x0, y - 1.1, z0, x1, y, z1, { papel: 'piso' });
const lado = (x0, z0, x1, z1, y0, y1) => caja(x0, y0, z0, x1, y1, z1, { papel: 'fachada' });
const muro = (x0, z0, x1, z1, y0, y1, papel) => caja(x0, y0, z0, x1, y1, z1, { muro: true, papel: papel || 'pantalla' });
const cosa = (x, y, z, a, h, l, papel) => caja(x - a / 2, y, z - l / 2, x + a / 2, y + h, z + l / 2, { papel });
const malo = (tipo, x, y, z, giro, alcance) => { const m = { tipo, x, y, z: z + corre, giro: giro === undefined ? 2048 : giro }; if (alcance) m.alcance = alcance; malos.push(m); };
// Un punto vale al PISAR cualquier parte de su zona (la azotea entera): con un
// círculo chico, quien aterriza largo o corrido se lo saltaba. «fondo» es la
// altura mortal mientras ese sea el último punto.
const punto = (x, y, z, giro, fondo, x0, z0, x1, z1) => puntos.push({
  x, y, z: z + corre, r: 8, giro, fondo, zona: { x0, y0: y - 0.5, z0: Math.min(z0, z1) + corre, x1, y1: y + 4, z1: Math.max(z0, z1) + corre } });
// ruta: por dónde pasa el robot. El 4.º dato es lo que hace al llegar.
const va = (x, y, z, haz) => ruta.push(haz ? [x, y, z + corre, haz] : [x, y, z + corre]);
const pista = (x, z, r, haz, leccion) => guia.push({ x, z: z + corre, r, haz, ...(leccion && { leccion }) });   // `leccion`: título de la tarjeta (piezas.js)
const DER = 3072, IZQ = 1024;                // giro mirando a +x y a −x

// ---- 1. El callejón: correr, saltar, deslizarse, primer Vigía ----
techo(-4.5, 6, 4.5, -34, 0);
lado(-7.8, 6, -4.6, -13, -9, 7.6); lado(-7.8, -13.4, -4.6, -34, -9, 5.4);
lado(4.6, 6, 7.8, -18, -9, 5.2); lado(4.6, -18.4, 7.8, -33, -9, 3.1);
cosa(0, 0, -20, 9, 0.7, 0.9, 'ducto');       // cañerías de lado a lado: se saltan
cosa(3.6, 0, -9, 0.9, 0.9, 0.9, 'caja'); cosa(3.7, 0, -10.1, 0.7, 0.7, 0.7, 'caja');
pista(0, 0, 6, 'corre', 'Corre y mira'); pista(0, -14, 5, 'salta', 'Salta');
// La primera pelea enseña a encadenar: el primero no se cubre (novato), al
// caer descoloca a los otros dos, y el último está cruzando el vacío.
malo('vigia', 0.3, 0, -28); malo('vigia', -1.8, 0, -32.6); malo('vigia', 1.2, 0, -41); for (const q of malos) q.alcance = 9; malos[0].novato = true;
pista(0, -21, 3.5, 'corta', 'Corta'); pista(0, -28, 3.5, 'remata', 'Encadena');
va(0, 0, -17.6, 'salta'); va(0.2, 0, -28); va(0, 0, -33.4, 'salta');

techo(-4.5, -39, 4.5, -70, 0);
lado(-7.8, -41, -4.6, -69, -9, 6.8); lado(4.6, -39, 7.8, -58, -9, 8.4); lado(4.6, -58.4, 7.8, -70, -9, 3);
caja(-4.5, 1.15, -51.5, 4.5, 2.6, -52.5, { papel: 'ducto' });
cosa(-4.2, 0, -52, 0.6, 1.15, 0.6, 'columna'); cosa(4.2, 0, -52, 0.6, 1.15, 0.6, 'columna');
punto(0, 0, -42, 0, -9, -4.5, -39, 4.5, -70);
pista(0, -45, 4, 'desliza', 'Deslízate');
malo('vigia', 0.2, 0, -60); malo('vigia', -2, 0, -65.5);    // se sale de la viga deslizándose: derecho a romperle la guardia
pista(0, -51.5, 3, 'rompe', 'Rompe la guardia');
va(0, 0, -47, 'desliza'); va(0, 0, -55); va(0, 0, -62);

// ---- 1b. El muro de ensayo: abajo hay piso, equivocarse no cuesta la vida ----
techo(-4.5, -70, 4.5, -82, -1.3);
muro(-6.6, -70.4, -3.4, -81.6, -4, 6.4);
lado(4.6, -70.4, 7.8, -100, -9, 6.2); lado(-7.8, -82, -4.6, -100, -9, 4.6);
pista(-1, -62.5, 4.5, 'muro', 'Corre por la pared'); pista(0, -84.5, 2.5, 'bala', 'Devuelve la bala'); pista(0, -88, 5, 'muro');   // la ayuda sale 1 s antes de tener que saltar
va(-1.6, 0, -69.2, 'salta'); va(-2.9, 1, -74.5); va(-2.9, 1, -79.4, 'salta');
techo(-4.5, -82, 4.5, -100, 0);
punto(0, 0, -84, 0, -9, -4.5, -82, 4.5, -100);
malo('vigia', 0.4, 0, -94.5);
va(-0.2, 0, -93.6);

// ---- 2. La pantalla gigante ----
corre = -30;
muro(-6.6, -71.5, -3.4, -93.5, -3, 9.6);
lado(4.8, -72, 8, -92, -12, 8.8);
va(-1.6, 0, -69.4, 'salta'); va(-2.9, 1, -76); va(-2.9, 1, -89.5, 'salta');

techo(-5.5, -94.5, 5.5, -124, -1);
techo(5.5, -110, 13, -124, -1);
lado(-8.8, -95, -5.6, -124, -9, 5.8); lado(5.6, -95, 8.8, -109.6, -9, 3.6);
lado(-8.8, -124.1, 13, -127.3, -9, 7.4);
cosa(-4.4, -1, -103, 1, 0.9, 1, 'caja'); cosa(4.6, -1, -99, 1.6, 1.1, 1.2, 'clima');
punto(0, -1, -97.5, 0, -10, -5.5, -94.5, 13, -124);
malo('ronin', -1.2, -1, -114); pista(-1, -96, 4, 'duelo', 'Duelo de espadas'); malo('vigia', 11.8, -1, -111.5);   // el segundo espera tras la fachada
va(-1.8, -1, -98); va(-1.4, -1, -109);
cosa(6.2, -1, -117, 0.8, 0.8, 14, 'ducto');     // cañería al doblar: se trepa sola o se salta
va(4.4, -1, -117.6);

// ---- 3. Giro a la derecha: la fachada larga ----
muro(14.2, -120.4, 36, -123.6, -4, 8.6, 'fachada');
lado(15, -108, 35, -111.2, -13, 5.2);
va(12, -1, -118.3, 'salta'); va(19, 0, -119.6); va(32.5, 0, -119.6, 'salta');

techo(37, -108, 64, -124, -1);
lado(37, -104.7, 64, -107.9, -9, 6.6); lado(37, -124.1, 49.6, -127.3, -9, 6.2);
cosa(43, -1, -110.2, 1, 0.9, 1, 'caja'); cosa(44.2, -1, -110, 0.8, 0.8, 0.8, 'caja'); cosa(46, -1, -122.6, 2.2, 1.3, 1.4, 'clima');
punto(40, -1, -116.5, DER, -10, 37, -108, 64, -124);
malo('vigia', 48, -1, -110, IZQ); malo('vigia', 53, -1, -120.5, IZQ); malo('mastin', 57, -1, -116, IZQ);
va(40, -1, -117.6); va(45.2, -1, -118); va(50, -1, -116.5); va(56, -1, -118);

// ---- 4. Trepar: los climas y la chimenea ----
lado(64.1, -108, 67.3, -152, -9, 9.5);
techo(50, -124, 64, -132, 0.2); techo(50, -132, 64, -140, 1.4);
pista(57, -122, 4, 'trepa', 'Trepa');
va(57.4, 0.2, -126); va(58.4, 1.4, -137);
muro(60, -140.4, 63.2, -153.6, -4, 9.6, 'fachada');
muro(50.8, -140.4, 54, -153.6, -4, 9.6, 'fachada');
pista(57, -137, 3, 'chimenea', 'De pared en pared');
va(58.8, 1.4, -139.4, 'salta'); va(59.4, 3, -143.6, 'salta'); va(54.6, 4, -149.4, 'salta');

// ---- 5. La azotea alta: Escudo ----
techo(49, -154, 63, -188, 4);
lado(45.6, -154, 48.9, -170, -6, 9.4); lado(63.1, -156, 66.3, -178, -6, 7.2);
cosa(51, 4, -159, 2.6, 3.4, 2.6, 'estanque'); cosa(60.8, 4, -163, 2.6, 3.4, 2.6, 'estanque');
cosa(51.4, 4, -180, 2.6, 3.4, 2.6, 'estanque'); cosa(61.4, 4, -183, 1.6, 1.1, 1.2, 'clima');
punto(56, 4, -157, 0, -5, 49, -154, 63, -188);
malo('escudo', 56, 4, -174); malo('vigia', 53.4, 4, -179); malo('vigia', 59.4, 4, -183.5);
pista(56, -163, 3, 'escudo', 'El escudo');
va(56, 4, -158); va(56, 4, -168.5, 'desliza'); va(56, 4, -177); va(58.8, 4, -182.6);

// ---- 6. Dos muros sobre el vacío ----
pista(57, -178, 4, 'muro');
muro(59.2, -189.4, 62.4, -209.4, 0, 12.6);
muro(49.8, -205, 53, -227, 0, 12.6);
va(58, 4, -187.4, 'salta'); va(58.7, 5, -193); va(58.7, 5, -206, 'salta'); va(53.5, 5, -213); va(53.5, 5, -223.5, 'salta');

techo(49, -228.5, 63, -266, 3);
lado(63.1, -230, 66.3, -266, -6, 9); lado(49, -266.1, 66.3, -269.3, -6, 7.6);
lado(45.6, -228.5, 48.9, -248.8, -6, 6.4);
cosa(60.6, 3, -240, 2.2, 1.3, 1.4, 'clima'); cosa(51, 3, -238, 1, 0.9, 1, 'caja'); cosa(61.5, 3, -262, 1.6, 2.4, 3, 'kiosco');
punto(56, 3, -231.5, 0, -6, 49, -228.5, 63, -266);
malo('vigia', 53, 3, -243); malo('ronin', 58, 3, -249); malo('mastin', 55, 3, -258);
va(55, 3, -232); va(53.2, 3, -242); va(58.6, 3, -247.4); va(53, 3, -257.4);

// ---- 7. Giro a la izquierda: el salto con impulso ----
techo(38, -249, 49, -266, 3);
lado(38, -266.1, 48.9, -269.3, -6, 5);
pista(42, -257.5, 3, 'impulso', 'El impulso');
caja(47.6, 4.15, -249, 48.6, 5.6, -266, { papel: 'ducto' });
cosa(48.1, 3, -249.3, 0.6, 1.15, 0.6, 'columna'); cosa(48.1, 3, -265.7, 0.6, 1.15, 0.6, 'columna');
va(51.8, 3, -257.5, 'desliza'); va(45.6, 3, -257.5);
va(38.7, 3, -257.5, 'salta'); va(33.4, 4, -257.5, 'impulso');
techo(-4, -250, 25.5, -265, 2);
lado(4, -246.7, 25.5, -249.9, -9, 7.8); lado(12.1, -265.1, 25.5, -268.3, -9, 6.6);
cosa(17, 2, -252, 1, 0.9, 1, 'caja'); cosa(12, 2, -263.6, 2.2, 1.3, 1.4, 'clima');
punto(22, 2, -257.5, IZQ, -8, -4, -250, 25.5, -265);
malo('vigia', 11, 2, -255.5, DER); malo('vigia', 6.4, 2, -258, DER);
va(22, 2, -257.5); va(10, 2, -257.5); va(5.4, 2, -259);

// ---- 8. El ventilador y las terrazas ----
techo(-1, -265, 11, -275, 2);
lado(-4.3, -250, -1.1, -275, -9, 8.6); lado(11.1, -265.1, 12, -275, -9, 4);
caja(3.4, 2, -270.4, 6.6, 2.25, -273.6, { papel: 'ventilador', sube: 17.5 });
pista(5, -266, 3, 'ventila', 'El ventilador');
malo('vigia', 5.8, 2, -268.6);
va(5, 2, -265.4); va(5, 2, -272); va(5, 9, -280);
techo(-1, -281, 11, -306, 8);
lado(-4.3, -281, -1.1, -300, -4, 12.4); lado(11.1, -283, 14.3, -306, -4, 11);
cosa(0.6, 8, -290, 1, 0.9, 1, 'caja'); cosa(9.4, 8, -297, 1.6, 1.1, 1.2, 'clima');
punto(5, 8, -284.5, 0, -2, -1, -281, 11, -306);
malo('vigia', 7, 8, -298.5, 2048, 9); malo('vigia', 3.6, 8, -304.5); malo('vigia', 6.6, 6.4, -323, 2048, 10);     // el segundo, tapado por el ducto
va(4.6, 8, -285); va(4, 8, -302.5); va(5, 8, -305.4, 'salta');
techo(-1, -312, 11, -344, 6.4);
lado(-4.3, -314, -1.1, -344, -4, 11.4); lado(11.1, -312, 14.3, -330, -4, 9.6);
caja(-1, 7.55, -318.5, 11, 9.1, -319.5, { papel: 'ducto' });
cosa(-0.7, 6.4, -319, 0.6, 1.15, 0.6, 'columna'); cosa(10.7, 6.4, -319, 0.6, 1.15, 0.6, 'columna');
malo('escudo', 5, 6.4, -331);
va(5, 6.4, -314.6, 'desliza'); va(5, 6.4, -322); va(5, 6.4, -325.4, 'desliza'); va(5, 6.4, -334);

// ---- 9. Las tres pantallas ----
corre = -36;
cosa(5, 6.4, -333.6, 12, 0.8, 0.8, 'ducto');  // cañería: se trepa sola o se salta
punto(4, 6.4, -330.5, 0, -4, -1, -327.5, 11, -338);
pista(5, -330, 4.5, 'muro');
muro(8.2, -339.4, 11.4, -360, 1.4, 15);
muro(-1.6, -355.5, 1.6, -378, 1.4, 15);
muro(8.2, -373.5, 11.4, -396, 1.4, 15);
va(7, 6.4, -336.9, 'salta'); va(7.7, 7, -343); va(7.7, 7, -356.5, 'salta');
va(2.1, 7, -363); va(2.1, 7, -374.5, 'salta'); va(7.7, 7, -381); va(7.7, 7, -392.5, 'salta');

// ---- 10. La última azotea y la meta ----
techo(-3, -397.5, 13, -446, 5);
lado(-6.3, -398, -3.1, -428, -4, 10.2); lado(-6.3, -428.4, -3.1, -446, -4, 8.2);
lado(13.1, -398, 16.3, -420, -4, 8.4); lado(13.1, -420.4, 16.3, -446, -4, 11.4);
cosa(-1.4, 5, -409, 2.2, 1.3, 1.4, 'clima'); cosa(11, 5, -416, 2.6, 3.4, 2.6, 'estanque'); cosa(-1.6, 5, -431, 1, 0.9, 1, 'caja');
punto(5, 5, -401, 0, -5, -3, -397.5, 13, -446); puntos[puntos.length - 1].carga = true; pista(4, -405, 4, 'poder', 'Tu poder: la Estocada');
malo('vigia', 2, 5, -414); malo('ronin', 5, 5, -422); malo('escudo', 5, 5, -430.5); malo('mastin', 4, 5, -437);
cosa(0.2, 5, -442.6, 0.6, 10, 1.6, 'portico'); cosa(9.8, 5, -442.6, 0.6, 10, 1.6, 'portico');
va(5, 5, -402); va(2.2, 5, -413); va(7.6, 5, -418); va(5.4, 5, -425, 'desliza'); va(5, 5, -433); va(5, 5, -443);

module.exports = {
  id: 'techos1', nombre: 'Nunca pares', sector: 1, enseña: 'Lo básico, con la katana',
  inicio: { x: 0, y: 0, z: 3, giro: 0 },
  cajas, malos, puntos, guia, ruta,
  meta: { x0: 0.5, y0: 5, z0: -443.4 + corre, x1: 9.5, y1: 14, z1: -441.8 + corre },
  solidos: require('./solidos.js').techos1,
  fondo: -14, medallas: [60, 74, 98],
};
