/* FILO, zona 5.000–10.000 m: Los Canales, la ciudad baja inundada. Reglas de los
   tramos en ../niveles/tramos.js; lo propio, en canales.motor.js y CANALES.md.
   Todo está a la altura 0 y el agua a AGUA: el espejo es un solo plano.
   Los vacíos de más de 13 m solo se pasan con el gancho o por las barcas.
   Si cambia una caja hay que volver a hornear (CANALES.md). */
'use strict';
const { tramo, costados, zona } = require('./escribe.js')(), reglas = require('./canales.motor.js');
const F = p => p.fondo(-14);
/* un buzo en el agua y la cubierta donde cae cuando le cortan la cuerda */
const buzo = (p, x, z, sx, sz, sy = 0) => p.sitio(x, 0, z, 'b', { solo: true, sale: [sx, sy, sz] });
const libelula = (p, x, y, z) => p.sitio(x, y, z, 'l', { solo: true });
const argolla = (p, x, y, z, brazo = 0) => p.dato('argolla', { x, y, z, brazo });   // brazo: de qué lado cuelga (−1, 1; 0: de un cable)
const barca = (p, x, z, w = 3.6, d = 5.6, giro = 0) => p.dato('barca', { x, y: 0, z, w, d, giro });

/* 0. El que enseña: si no te enganchas, caes a un pontón y vuelves a subir. */
tramo('embarcadero', 'El embarcadero', 86, [0, 0], 0, p => { F(p);
  p.techo(-5, 0, 5, -26, 0); costados(p, 5, -0.2, -17, 6.4, 7.8); p.techo(-6, -43, 6, -86, 0); costados(p, 6, -60, -85.8, 7.2, 5.6);
  p.techo(-3.6, -29, 3.6, -43, -2.3, 'ponton'); p.techo(-3.6, -39.6, 3.6, -43, -1.15, 'ponton');
  p.cosa(4.2, 0, -8, 0.9, 0.9, 0.9, 'caja'); p.cosa(-4.6, 0, -66, 1.6, 1.1, 1.2, 'clima'); argolla(p, 0, 7.4, -35.5, 1);
  p.sitio(0, 0, -62, 'vm'); buzo(p, 12, -52, 2.4, -56); libelula(p, 0, 4.6, -72); p.sitio(-2.6, 0, -70, 'yv'); p.sitio(2.6, 0, -67, 'v'); p.sitio(0, 0, -78, 'yve'); buzo(p, -13, -50, -2.4, -55);
  p.va(0, 0, -3); p.va(0, 0, -16); p.va(0, 0, -25.2, 'salta'); p.va(0, 0, -50); p.va(0, 0, -64); p.va(0, 0, -82);
});

/* 1. Barcas en fila dentro de una esclusa. */
tramo('esclusa', 'La esclusa', 94, [0, 0], 1, p => { F(p);
  p.techo(-5, 0, 5, -17, 0); costados(p, 5, -0.2, -16.8, 7.4, 6.2); p.lado(-13.4, -18, -10.2, -56, -9, 6.6); p.lado(10.2, -18, 13.4, -56, -9, 8.2);
  barca(p, -1.2, -23.2); barca(p, 1.4, -32.8); barca(p, -1, -42.4); barca(p, 0.8, -52);
  p.techo(-6, -57.6, 6, -94, 0); costados(p, 6, -70, -93.8, 6.2, 7.8); p.cosa(4.6, 0, -74, 2.2, 1.3, 1.4, 'clima');
  buzo(p, 7, -38, 2, -61); p.sitio(0, 0, -69, 'yv'); buzo(p, -7.4, -48, -2, -62); p.sitio(-2.6, 0, -76, 'v'); p.sitio(2.4, 0, -79, 'mv'); libelula(p, 0, 4.8, -63); p.sitio(0, 0, -84, 'vey'); p.sitio(-3, 0, -87, 'v');
  p.va(0, 0, -3); p.va(-0.6, 0, -15.8, 'salta'); p.va(-1.1, 0, -23.4); p.va(-0.6, 0, -25.2, 'salta'); p.va(1.3, 0, -33); p.va(0.8, 0, -34.8, 'salta'); p.va(-0.9, 0, -42.6); p.va(-0.6, 0, -44.4, 'salta'); p.va(0.8, 0, -52.2); p.va(0.6, 0, -54, 'salta'); p.va(0, 0, -62); p.va(0, 0, -74); p.va(0, 0, -90);
});

/* 2. Dos argollas seguidas sobre el canal ancho. */
tramo('gruas', 'Las dos grúas', 92, [0, 0], 1, p => { F(p);
  p.techo(-5, 0, 5, -20, 0); costados(p, 5, -0.2, -13, 5.2, 7); argolla(p, 0.6, 7.6, -29.5, 1); argolla(p, -0.6, 7.8, -45, -1);
  p.techo(-7, -53, 7, -92, 0); costados(p, 7, -72, -91.8, 7.4, 6); p.cosa(-5.4, 0, -76, 2.6, 3.4, 2.6, 'estanque'); p.cosa(5.2, 0, -62, 1.6, 1.1, 1.2, 'clima');
  libelula(p, 3.6, 4.4, -37); p.sitio(0, 0, -72, 'yv'); p.sitio(0.6, 0, -66, 'vm'); buzo(p, 13.5, -62, 3, -66); p.sitio(-3, 0, -74, 'v'); p.sitio(3, 0, -76, 'vm'); p.sitio(0, 0, -82, 'yer'); buzo(p, -13.5, -60, -3, -65);
  p.va(0, 0, -3); p.va(0.4, 0, -12); p.va(0.4, 0, -19.2, 'salta'); p.va(0, 0, -59); p.va(0, 0, -70); p.va(0, 0, -88);
});

/* 3. Mercado flotante: ancho, bajo y lleno de rayas. */
tramo('mercado', 'El mercado flotante', 94, [0, 0], 2, p => { F(p);
  p.techo(-5, 0, 5, -13, 0); costados(p, 5, -0.2, -12.8, 6, 5); barca(p, -1.4, -19.2, 4, 5.6); p.techo(-11, -25, 11, -64, 0);
  p.cosa(-7, 0, -31, 2.4, 2.6, 3.2, 'puesto'); p.cosa(7.2, 0, -34, 2.4, 2.6, 3.2, 'puesto'); p.cosa(-7.4, 0, -47, 2.4, 2.6, 3.2, 'puesto'); p.cosa(7, 0, -52, 2.4, 2.6, 3.2, 'puesto'); p.cosa(3.6, 0, -31, 1, 0.9, 1, 'caja'); p.cosa(-3.4, 0, -40, 1, 0.9, 1, 'caja');
  argolla(p, 0, 7.4, -71.6, -1); p.techo(-6, -78, 6, -94, 0); costados(p, 6, -82, -93.8, 5.4, 7);
  p.sitio(0, 0, -38, 'y'); p.sitio(3.4, 0, -45, 'yv'); p.sitio(-3.6, 0, -50, 'vm'); libelula(p, 0, 4.8, -56); buzo(p, 15.5, -42, 5, -44); p.sitio(-4, 0, -57, 'yv'); p.sitio(5, 0, -58, 've'); buzo(p, -15.5, -52, -5, -52); p.sitio(0, 0, -53, 'ry'); p.sitio(0, 0, -87, 'v');
  p.va(0, 0, -3); p.va(-1, 0, -11.8, 'salta'); p.va(-1.4, 0, -19.4); p.va(-1.2, 0, -21.2, 'salta'); p.va(0, 0, -29); p.va(0, 0, -36); p.va(0, 0, -50); p.va(0, 0, -63.2, 'salta'); p.va(0, 0, -83); p.va(0, 0, -90);
});

/* 4. Pared larga y, al final, la argolla. */
tramo('hotel', 'El hotel hundido', 88, [0, 0], 2, p => { F(p);
  p.techo(-5, 0, 5, -18, 0); costados(p, 5, -0.2, -17.8, 7, 6.2); p.muro(3.4, -19.6, 6.6, -36.4, -5, 9.6); p.lado(-11, -20, -7.8, -40, -9, 6.8);
  argolla(p, -0.4, 7.8, -44.5, -1); p.techo(-6, -51, 6, -88, 0); costados(p, 6, -66, -87.8, 6.6, 8.2); p.cosa(-4.4, 0, -70, 1.6, 1.1, 1.2, 'clima');
  libelula(p, -2.4, 4.4, -58); p.sitio(0, 0, -64, 'vm'); buzo(p, -12.5, -57, -2.6, -61); p.sitio(0, 0, -72, 'ye'); p.sitio(2.8, 0, -68, 'v'); p.sitio(-2.6, 0, -76, 'vm'); p.sitio(0.6, 0, -80, 'vry'); buzo(p, 12.5, -59, 2.6, -63);
  p.va(0, 0, -3); p.va(1.4, 0, -10); p.va(2.4, 0, -17.2, 'salta'); p.va(2.8, 1, -24); p.va(2.8, 1, -34.6, 'salta'); p.va(-0.4, 0, -57); p.va(0, 0, -68); p.va(0, 0, -84);
});

/* 5. El canal dobla: argolla en diagonal hacia la otra orilla. */
tramo('recodo', 'El recodo', 84, [20, 0], 2, p => { F(p);
  p.techo(-5, 0, 5, -30, 0); p.lado(-8.3, -0.2, -5.1, -30, -9, 7.2); p.lado(5.1, -0.2, 8.3, -13, -9, 5.8); p.cosa(-3.8, 0, -16, 1, 0.9, 1, 'caja');
  argolla(p, 9.6, 7.6, -36.5, 0); p.techo(13, -42, 27, -84, 0); p.lado(27.1, -44, 30.3, -83.8, -9, 6.4); p.lado(9.7, -62, 12.9, -83.8, -9, 7.6);
  p.cosa(25.4, 0, -52, 2.2, 1.3, 1.4, 'clima'); p.cosa(14.6, 0, -66, 1, 0.9, 1, 'caja');
  p.sitio(0.6, 0, -22, 'v'); p.sitio(20, 0, -56, 'yv'); buzo(p, 7, -52, 15.4, -55); p.sitio(22.6, 0, -60, 'vm'); libelula(p, 19, 4.8, -66); p.sitio(17.6, 0, -64, 'v'); p.sitio(20, 0, -72, 'rey'); p.sitio(23.6, 0, -70, 'v'); buzo(p, 11, -24, 2.6, -24);
  p.va(0, 0, -3); p.va(0, 0, -16); p.va(2.4, 0, -25); p.va(4.4, 0, -29.2, 'salta'); p.va(17, 0, -48); p.va(20, 0, -58); p.va(20, 0, -80);
});

/* 6. El dique: angosto, con agua a los dos lados. */
tramo('dique', 'El dique', 94, [0, 0], 3, p => { F(p);
  p.techo(-5, 0, 5, -14, 0); costados(p, 5, -0.2, -13.8, 5.4, 6.6); p.techo(-2.6, -14, 2.6, -44, 0); p.cosa(0, 0, -30, 5.2, 0.7, 0.9, 'ducto');
  argolla(p, 0, 7.6, -52, 1); p.techo(-6.5, -59, 6.5, -94, 0); costados(p, 6.5, -76, -93.8, 7, 5.4); p.cosa(4.8, 0, -72, 1.6, 1.1, 1.2, 'clima');
  buzo(p, 9.4, -34, 0.6, -36); p.sitio(0, 0, -39, 'vy'); buzo(p, -9.4, -26, -0.6, -23); p.sitio(0, 0, -71, 'yv'); libelula(p, 0, 4.6, -66); p.sitio(-3, 0, -76, 'vm'); p.sitio(3, 0, -79, 'v'); p.sitio(0, 0, -84, 'eyr');
  p.va(0, 0, -3); p.va(0, 0, -18); p.va(0, 0, -27.6, 'salta'); p.va(0, 0, -36); p.va(0, 0, -43.2, 'salta'); p.va(0, 0, -65); p.va(0, 0, -76); p.va(0, 0, -90);
});

/* 7. Tres argollas: de cable en cable sin tocar nada. */
tramo('cables', 'Los cables', 94, [0, 0], 4, p => { F(p);
  p.techo(-5, 0, 5, -16, 0); costados(p, 5, -0.2, -12, 6.6, 5.4); argolla(p, -1.4, 7.6, -25.5); argolla(p, 1.4, 7.9, -41); argolla(p, -0.6, 7.9, -56.5);
  p.techo(-6, -65, 6, -94, 0); costados(p, 6, -74, -93.8, 7.8, 6.4); p.cosa(-4.6, 0, -76, 1, 0.9, 1, 'caja');
  libelula(p, -4.4, 4.4, -33.5); libelula(p, 4.4, 4.6, -48.5); p.sitio(0, 0, -78, 'yv'); buzo(p, 12.5, -72, 2.6, -75); p.sitio(-2.6, 0, -82, 'v'); p.sitio(2.6, 0, -84, 'vm'); p.sitio(0, 0, -87, 'ey');
  p.va(0, 0, -3); p.va(-0.6, 0, -15.2, 'salta'); p.va(0, 0, -71); p.va(0, 0, -80); p.va(0, 0, -90);
});

/* 8. Bajo los ductos del túnel de aguas. */
tramo('tunel', 'El túnel de aguas', 90, [0, 0], 3, p => { F(p);
  p.techo(-5, 0, 5, -24, 0); costados(p, 5, -0.2, -23.8, 5.6, 6.4); p.viga(-5, 5, 0, -20); barca(p, 0, -30.2, 4.4, 5.8); p.techo(-4.4, -36, 4.4, -58, 0); costados(p, 4.4, -36.2, -57.8, 6, 7.4); p.viga(-4.4, 4.4, 0, -48);
  barca(p, 0, -64.2, 4.4, 5.8); p.techo(-6, -70, 6, -90, 0); costados(p, 6, -73, -89.8, 7, 5);
  p.sitio(0, 0, -43, 'yv'); p.sitio(0, 0, -55, 'vey'); p.sitio(-2, 0, -53, 'v'); p.sitio(0, 0, -79, 'vm'); buzo(p, 11.5, -67, 2.6, -75); libelula(p, 0, 4.6, -81); p.sitio(2.6, 0, -83, 'v'); p.sitio(-2.8, 0, -83, 'yv');
  p.va(0, 0, -3); p.va(0, 0, -14.6, 'desliza'); p.va(0, 0, -21.6); p.va(0, 0, -23, 'salta'); p.va(0, 0, -30.4); p.va(0, 0, -32, 'salta'); p.va(0, 0, -39.6); p.va(0, 0, -42.8, 'desliza'); p.va(0, 0, -50); p.va(0, 0, -56.8, 'salta'); p.va(0, 0, -64.4); p.va(0, 0, -66, 'salta'); p.va(0, 0, -74); p.va(0, 0, -86);
});

/* 9. Barca, pared y gancho: todo junto. */
tramo('astillero', 'El astillero', 94, [-14, 0], 5, p => { F(p);
  p.techo(-5, 0, 5, -14, 0); costados(p, 5, -0.2, -13.8, 6.8, 6); barca(p, 1, -20.2); p.muro(-6, -25, -2.8, -41.6, -5, 9.6, 'fachada'); p.lado(6.6, -25, 9.8, -46, -9, 7.4);
  argolla(p, -5.6, 7.8, -50, 0); p.techo(-21, -57, -7, -94, 0); p.lado(-24.3, -58, -21.1, -93.8, -9, 7); p.lado(-6.9, -74, -3.7, -93.8, -9, 5.8); p.cosa(-19, 0, -66, 2.6, 3.4, 2.6, 'estanque'); p.cosa(-8.8, 0, -80, 1.6, 1.1, 1.2, 'clima');
  p.sitio(-14, 0, -70, 'yv'); libelula(p, -11, 4.6, -63); buzo(p, -1.4, -64, -9.4, -67); p.sitio(-11.4, 0, -76, 'vm'); p.sitio(-16.8, 0, -77, 'v'); p.sitio(-14, 0, -83, 'ery'); p.sitio(-17, 0, -86, 'v');
  p.va(0, 0, -3); p.va(0.8, 0, -12.8, 'salta'); p.va(1, 0, -20.4); p.va(0.4, 0, -22, 'salta'); p.va(-2.2, 1, -29); p.va(-2.2, 1, -40, 'salta'); p.va(-10.4, 0, -63); p.va(-14, 0, -70); p.va(-14, 0, -90);
});

module.exports = zona({
  id: 'canales', nombre: 'Los Canales', lema: 'La ciudad baja quedó bajo el agua', color: [0.16, 0.86, 0.8], entrada: 0, alto: 0, cruces: false, reglas, agua: reglas.AGUA,
  cuerpos: [['buzo', 4], ['libelula', 4], ['raya', 4]], letras: { b: 'buzo', l: 'libelula', y: 'raya' }, salen: { v: 0, b: 1, l: 2, y: 3, m: 2, e: 5, r: 6 },
  causas: {
    agua: ['Te llevó la corriente', 'En el aire, salta otra vez mirando una argolla: te cuelgas de ella'],
    arpon: ['El buzo te arrastró al agua', 'Con el arpón encima, golpea: cortas la cuerda y sale volando hasta ti'],
    rayo: ['Te cayó el rayo de la libélula', 'Cuando el círculo se marca en el piso, sal de ahí. Salta hacia ella y salta otra vez: la enganchas'],
    onda: ['Te alcanzó la onda de la raya', 'Salta cuando la onda llega. Después queda volcada: córtala, o cáele encima'],
    apagon: ['Te alcanzó la crecida', 'El agua sube detrás de ti. No te quedes esperando'],
  },
  consejos: ['Saltar de nuevo en pleno columpio te suelta antes: sales más bajo y más rápido.', 'Las barcas aguantan medio segundo. Písalas y sigue.', 'Si te cuelgas mientras un buzo te arrastra, la cuerda se corta sola.'],
  pistas: b => [`En el aire, <b>${b.salta}</b> otra vez mirando una argolla: te cuelgas y sales volando.`, 'Las barcas se hunden al pisarlas. El agua no perdona.', 'Lo que te amarra, córtalo. A lo que vuela, engánchate. Lo que va por el piso, sáltalo.'],
});
