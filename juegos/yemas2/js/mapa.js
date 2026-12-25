// «El Nidal»: el único mapa de Yemas 2, como datos. Puro (sin Three ni DOM):
// de aquí salen los choques, los caminos de los zombis, la luz y lo que se
// dibuja. Metros; +x es el este, +z el sur, y=0 el piso.
//
//             x -34      -16              16        34
//   z -38                 ┌── laboratorio ─┬─ silo ──┐
//   z -20      ┌── frío ──┼── incubadora ──┼ máquinas┤
//   z   0/4    ├─ galpón ─┼── recepción ───┼─────────┘
//   z  12/34   └──────────┴──── patio ─────┘
//
// giro: 0 mira a +z, 1 a +x, 2 a -z, 3 a -x.

export const LIMITES = { x0: -34.5, z0: -38.5, x1: 34.5, z1: 34.5 };
export const INICIO = [[-2.4, 27], [0, 27.6], [2.4, 27], [-1.2, 29], [1.2, 29], [-3.6, 29], [3.6, 29], [0, 30.5]];

export const ZONAS = {
  patio: { nombre: 'Patio de carga', x0: -16, z0: 12, x1: 16, z1: 34, alto: 5, cielo: true },
  galpon: { nombre: 'Galpón de crianza', x0: -34, z0: 4, x1: -16, z1: 30, alto: 5 },
  recepcion: { nombre: 'Recepción', x0: -16, z0: 0, x1: 16, z1: 12, alto: 3.6 },
  incubadora: { nombre: 'Sala de incubación', x0: -16, z0: -20, x1: 16, z1: 0, alto: 8 },
  frio: { nombre: 'Cámara fría', x0: -34, z0: -20, x1: -16, z1: 4, alto: 4 },
  maquinas: { nombre: 'Sala de máquinas', x0: 16, z0: -20, x1: 34, z1: 4, alto: 5.6 },
  laboratorio: { nombre: 'Laboratorio', x0: -16, z0: -38, x1: 16, z1: -20, alto: 4 },
  silo: { nombre: 'Patio del silo', x0: 16, z0: -38, x1: 34, z1: -20, alto: 5, cielo: true },
};

export const PUERTAS = [
  { id: 'galpon', costo: 750, x: -16, z: 21.5, giro: 1, ancho: 3, alto: 3, une: ['patio', 'galpon'], tipo: 'chatarra' },
  { id: 'recepcion', costo: 750, x: 5.5, z: 12, giro: 0, ancho: 3, alto: 2.8, une: ['patio', 'recepcion'], tipo: 'porton' },
  { id: 'incubadora', costo: 1000, x: -4.5, z: 0, giro: 0, ancho: 3, alto: 2.8, une: ['recepcion', 'incubadora'], tipo: 'chatarra' },
  { id: 'frio', costo: 1000, x: -25.5, z: 4, giro: 0, ancho: 3, alto: 2.8, une: ['galpon', 'frio'], tipo: 'porton' },
  { id: 'frigorifico', costo: 1250, x: -16, z: -4.5, giro: 1, ancho: 3, alto: 2.8, une: ['frio', 'incubadora'], tipo: 'porton' },
  { id: 'maquinas', costo: 1250, x: 16, z: -6.5, giro: 1, ancho: 3, alto: 3, une: ['incubadora', 'maquinas'], tipo: 'chatarra' },
  { id: 'laboratorio', costo: 1500, x: 0, z: -20, giro: 0, ancho: 3.4, alto: 3, une: ['incubadora', 'laboratorio'], tipo: 'porton' },
  { id: 'trasera', costo: 1250, x: 25.5, z: -20, giro: 0, ancho: 3, alto: 3, une: ['maquinas', 'silo'], tipo: 'porton' },
  { id: 'patiolab', costo: 1250, x: 16, z: -30.5, giro: 1, ancho: 3, alto: 2.8, une: ['laboratorio', 'silo'], tipo: 'chatarra' },
  // Las del silo no se compran: ceden al encender los tres calentadores.
  { id: 'silo', costo: 0, x: 22.6, z: -29, giro: 1, ancho: 2, alto: 2.6, une: ['silo', 'silo'], tipo: 'silo' },
];

// Rejas: se ve (y se dispara) hacia afuera, pero no pasa nadie.
export const REJAS = [
  { x: 0, z: 34, giro: 0, ancho: 6.4, tipo: 'entrada' },
  { x: 34, z: -28.2, giro: 1, ancho: 3.6, tipo: 'malla' }, { x: 26.6, z: -38, giro: 0, ancho: 6, tipo: 'malla' },
];

// Por dónde entran: (x, z) es el vano; giro mira hacia ADENTRO.
const V = (zona, x, z, giro, lejos = 7) => {
  const nx = [0, 1, 0, -1][giro], nz = [1, 0, -1, 0][giro];
  return { zona, x, z, y: 0.9, nx, nz, giro, ix: x + nx * 1.15, iz: z + nz * 1.15, ox: x - nx * lejos, oz: z - nz * lejos };
};
export const VENTANAS = [
  V('patio', -9, 34, 2), V('patio', 9, 34, 2), V('patio', 16, 22, 3),
  V('galpon', -34, 11, 1), V('galpon', -34, 23, 1), V('galpon', -24, 30, 2),
  V('recepcion', 16, 7, 3),
  V('frio', -34, -2, 1), V('frio', -34, -14, 1), V('frio', -27, -20, 0),
  V('maquinas', 34, -1, 3), V('maquinas', 34, -14, 3), V('maquinas', 26, 4, 2),
  V('laboratorio', -16, -25, 1), V('laboratorio', -16, -33.5, 1), V('laboratorio', -6, -38, 0), V('laboratorio', 8, -38, 0),
  V('silo', 20.5, -38, 0), V('silo', 34, -24, 3),
];
// Brotes: rejillas y tierra floja por donde salen del suelo.
export const BROTES = [
  { zona: 'patio', x: -12, z: 17 }, { zona: 'patio', x: 12, z: 29 },
  { zona: 'galpon', x: -20, z: 27 }, { zona: 'recepcion', x: -13, z: 4 },
  { zona: 'incubadora', x: -9.5, z: -2 }, { zona: 'incubadora', x: 9.5, z: -2 }, { zona: 'incubadora', x: -9.5, z: -14.5 }, { zona: 'incubadora', x: 10.5, z: -14.5 },
  { zona: 'frio', x: -20, z: -17 }, { zona: 'maquinas', x: 19.5, z: -17 }, { zona: 'laboratorio', x: 12.5, z: -35 },
  { zona: 'silo', x: 19, z: -22.5 }, { zona: 'silo', x: 31.5, z: -35 }, { zona: 'silo', x: 19, z: -35 },
];

// ---- lo que se compra ----
export const PARED = [
  { id: 'codorniz', x: -3.2, z: 12.24, giro: 0, costo: 500 },
  { id: 'revuelta', x: 15.76, z: 16.5, giro: 3, costo: 750 },
  { id: 'batidora', x: -33.76, z: 17, giro: 1, costo: 1000 },
  { id: 'merengue', x: -9, z: 11.76, giro: 2, costo: 1200 },
  { id: 'benedictina', x: -33.76, z: -8, giro: 1, costo: 1500 },
  { id: 'omelet', x: 15.76, z: -18.2, giro: 3, costo: 1800, y: 5.1 },
  { id: 'poche', x: 15.76, z: -24, giro: 3, costo: 1500 },
  { id: 'duro', x: 16.24, z: -12, giro: 1, costo: 250 },
];
export const BEBIDAS = {
  segundo: { nombre: 'Segundo Hervor', costo: 1500, solo: 500, color: 0x3f8cff, corto: 'Levanta más rápido; a solas, te levanta', sinLuz: true },
  dura: { nombre: 'Cáscara Dura', costo: 2500, color: 0xff3b30, corto: 'Aguantas mucho más', sinLuz: true },
  batida: { nombre: 'Mano Batida', costo: 3000, color: 0x35d46a, corto: 'Recargas en la mitad del tiempo' },
  doble: { nombre: 'Doble Yema', costo: 2000, color: 0xffb020, corto: 'Disparas más rápido y más fuerte' },
  patas: { nombre: 'Patas Ligeras', costo: 2000, color: 0xf2d36b, corto: 'Corres más y sin cansarte' },
  canasta: { nombre: 'Tres Canastas', costo: 4000, color: 0xb96bff, corto: 'Llevas una tercera arma' },
};
export const MAQUINAS = [
  { id: 'segundo', x: -14.9, z: 27, giro: 1 },
  { id: 'batida', x: -32.9, z: 27.5, giro: 1 },
  { id: 'dura', x: -9, y: 3.6, z: -19.2, giro: 0 },
  { id: 'doble', x: 32.9, z: -8, giro: 3 },
  { id: 'patas', x: -13.5, z: -20.8, giro: 2 },
  { id: 'canasta', x: 31, z: -20.8, giro: 2 },
];
export const CAJAS = [
  { x: 11.5, z: 1.1, giro: 0 }, { x: -31.5, z: 5.1, giro: 0 }, { x: -20, z: -7.5, giro: 1 },
  { x: 7, y: 3.6, z: -19.2, giro: 0 }, { x: 30, z: 2.9, giro: 2 }, { x: -11.5, z: -36.9, giro: 0 }, { x: 32.9, z: -31, giro: 3 },
];
export const COSTO_CAJA = 950, COSTO_PRENSA = 5000, COSTO_TRAMPA = 1000;
export const PRENSA = { x: 28.1, z: -29, giro: 3 };
export const LUZ = { x: 32.0, z: -18.6, giro: 3 };
export const MESA = { x: 19.2, z: 2.9, giro: 2 }; // banco donde se arma la Alborada
// Parrillas eléctricas: cruzan un paso y tuestan lo que lo pise.
export const TRAMPAS = [
  { id: 't1', x: -4.5, z: 0, ancho: 3, giro: 0, palanca: { x: -1.9, z: -0.28, giro: 2 } },
  { id: 't2', x: 16, z: -6.5, ancho: 3, giro: 1, palanca: { x: 15.72, z: -3.9, giro: 3 } },
];

// ---- la misión y los secretos ----
export const CALENTADORES = [{ x: -18.2, z: 6, giro: 0 }, { x: -32.6, z: -18.4, giro: 1 }, { x: 13.8, z: -21.4, giro: 2 }];
export const NIDOS = [{ x: -29.5, z: 14.2 }, { x: -22.5, z: -12.6 }, { x: 19.6, z: -26.6 }];
export const PIEZAS = {
  // El fonógrafo roto de recepción: la bocina cae a tiros. El diapasón aparece
  // al hacer sonar los tres frascos. El sol se forja en la caldera.
  bocina: { x: -13.8, y: 2.7, z: 11.4 },
  diapason: { x: 9.6, y: 1.0, z: -30.4 },
  sol: { x: 24, y: 1.2, z: -13.4 },
};
export const FRASCOS = [{ x: 4.4, y: 1.75, z: -37.3 }, { x: 11.6, y: 1.75, z: -37.3 }, { x: 14.2, y: 1.75, z: -37.3 }];
export const RELOJES = [{ x: -9.4, y: 2.7, z: 0.26, giro: 0 }, { x: -20.5, y: 2.8, z: 4.26, giro: 0 }, { x: -20.5, y: 2.9, z: 3.74, giro: 2 }, { x: 20.4, y: 3.2, z: -19.74, giro: 0 }];
export const DIALES = [{ x: 0, z: -5.62, giro: 0 }, { x: 3.38, z: -9, giro: 1 }, { x: 0, z: -12.38, giro: 2 }, { x: -3.38, z: -9, giro: 3 }];
export const GRANINCUBADORA = { x: 0, z: -9, r: 3 };
export const GALLINITAS = [{ x: 13.6, y: 1.02, z: 13 }, { x: -17, y: 2.02, z: -18.8 }, { x: -14.4, y: 4.62, z: -19.3 }];
export const NOTAS = [
  { x: -10.6, y: 0.79, z: 6.2 }, { x: -18.6, y: 1.12, z: 16.4 }, { x: -30.6, y: 0.86, z: -10.6 },
  { x: 29.4, y: 0.92, z: -18.9 }, { x: -3.2, y: 0.93, z: -29.4 }, { x: 25.2, y: 0.75, z: -32 },
];
export const VELETA = { x: 26, y: 15.6, z: -29 };
export const SILO = { x: 26, z: -29, r: 3.6, alto: 12 };

// ---- cosas: tamaño [ancho x, alto, fondo z] con giro 0 ----
export const TAM = {
  camion: [2.6, 3, 7.2], sacos: [2.2, 1.0, 1.1], tarima: [1.2, 1.0, 1.2], barril: [0.7, 1.0, 0.7],
  jaulas: [4, 2.2, 1.1], comedero: [5, 0.7, 0.8], escritorio: [1.8, 0.78, 0.9], mostrador: [5, 1.1, 0.9],
  banca: [2.2, 0.5, 0.6], archivador: [1.6, 1.4, 0.6], incubadora: [3.2, 2.3, 1.2], estante: [3, 2.2, 0.6],
  ganchos: [4.4, 0, 0.4], hielo: [1.6, 1.1, 1.2], generador: [4.4, 2.4, 2.2], caldera: [2.6, 3.6, 2.6],
  bombona: [0.9, 1.7, 0.9], mesalab: [3.4, 0.92, 1.2], tanque: [1.5, 2.8, 1.5], camilla: [0.9, 0.85, 2.1],
  tractor: [2, 2.3, 3.8], bloque: [2, 0.9, 0.7], cajon: [1.1, 1.1, 1.1], tablero: [2.4, 2.1, 0.5], tubo: [0.5, 0, 0.5],
  auto: [1.9, 1.45, 4.3], neumaticos: [0.9, 0.96, 0.9], carretilla: [0.8, 0.72, 1.8], bidones: [1.1, 0.6, 0.45], maceta: [0.55, 1.1, 0.55], bandejas: [1.2, 1.0, 0.6],
  sofa: [2.1, 0.85, 0.95], expendedora: [1.05, 1.95, 0.8], cinta: [5, 0.95, 0.9], congelador: [1.9, 0.94, 0.86], pileta: [1.6, 0.95, 0.66], casilleros: [2.12, 1.95, 0.46], pozo: [1.9, 2.6, 1.9],
  pilar: [0.8, 0, 0.8], vitrina: [2.2, 2.05, 0.8],
};
const C = (tipo, x, z, giro = 0, mas) => ({ tipo, x, z, giro, y: 0, ...mas });
export const COSAS = [
  // patio
  C('camion', 11, 23.5), C('sacos', -6.5, 20.5), C('sacos', -4.4, 21.6, 1), C('tarima', -11.5, 13.2), C('tarima', -10, 13.3), C('barril', 14.9, 31.6), C('barril', 14.1, 32.3), C('barril', -14.8, 32.6),
  C('bloque', 1.6, 18.4), C('bloque', -1.6, 17.8), C('cajon', 13.6, 13), C('cajon', 12.4, 13), C('bloque', -12, 23.6, 1), C('bombona', -15.2, 15.6), C('bombona', -15.2, 16.6),
  C('auto', 4.2, 22.6, 1), C('neumaticos', 8, 31.8), C('carretilla', -8.4, 16.4, 1), C('pozo', -9.6, 27.8), C('bidones', 15.4, 26.6, 1), C('maceta', 3.3, 12.6), C('maceta', 7.7, 12.6),
  // galpón
  C('jaulas', -23, 11.5), C('jaulas', -28.5, 11.5), C('jaulas', -23, 18), C('jaulas', -28.5, 18), C('comedero', -25, 21.4), C('jaulas', -28.5, 24.6), C('sacos', -17.4, 16.4, 1), C('sacos', -18, 9.8), C('tarima', -33, 7.6), C('comedero', -25, 8.2), C('barril', -16.9, 25),
  C('carretilla', -19.6, 14.2), C('bidones', -33.3, 14.2, 1), C('bandejas', -16.8, 13.2, 1), C('bandejas', -20.6, 29.2),
  // recepción
  C('mostrador', 0.5, 7), C('escritorio', -10.6, 6.2), C('archivador', -14.9, 7.6, 1), C('archivador', -12.6, 0.7), C('banca', 11.8, 10.9, 2), C('banca', 8.7, 0.9), C('escritorio', 11, 5.4, 1), C('estante', -13.7, 11.4, 2, { alto: 1.9 }), C('cajon', 14.9, 3.4),
  // Al medio, para tener algo que rodear: pilares, la vitrina del huevo campeón y bancas.
  C('pilar', -6.6, 3.6, 0, { alto: 3.6 }), C('pilar', 7, 3.8, 0, { alto: 3.6 }), C('pilar', -6.6, 8.2, 0, { alto: 3.6 }), C('vitrina', 7, 7.4, 1), C('banca', 1.6, 3.3), C('banca', 1.6, 2.7, 2),
  C('sofa', -6.4, 11.1, 2), C('expendedora', 5.6, 0.75), C('maceta', -15.3, 9.7), C('maceta', 14.9, 1.2),
  // incubación
  C('incubadora', -8.5, -6), C('incubadora', -8.5, -10.8), C('incubadora', 8.5, -6), C('incubadora', 8.5, -10.8), C('mesalab', 8, -1.2), C('barril', -15.2, -1), C('bombona', 3, -19.2), C('tanque', -4, -19), C('tanque', 5, -19), C('tablero', 11, -19.4),
  C('cinta', 0, -15), C('bandejas', -15.2, -8.4, 1), C('bandejas', 14.7, -1), C('bidones', -11.4, -0.8),
  // cámara fría
  C('ganchos', -25, -6, 1), C('ganchos', -21.6, -2, 1), C('ganchos', -28.6, -2, 1), C('ganchos', -28.4, -12, 1), C('hielo', -30.6, -10.6), C('hielo', -19, 1.6), C('estante', -17, -11, 3), C('estante', -17, -15.5, 3), C('estante', -20.6, -19.4), C('hielo', -32.8, 2.6), C('camilla', -24.2, -16.6), C('tarima', -29.4, 2.8),
  // Dos pasillos de estantes en medio de la cámara.
  C('estante', -25.5, -2.2, 3), C('estante', -24.9, -2.2, 1), C('estante', -25.5, -7.6, 3), C('estante', -24.9, -7.6, 1), C('hielo', -21.4, -1.6, 1), C('hielo', -29.4, -1.2),
  C('congelador', -29.6, -6.4, 1), C('congelador', -24.6, -11.6), C('bandejas', -18.8, -13.4, 1),
  // máquinas
  C('generador', 23, -2.4), C('caldera', 24, -15.2), C('bombona', 33.2, -4.6), C('bombona', 33.2, -5.6), C('tablero', 29.4, -19.4), C('barril', 17, -1), C('barril', 17.9, -0.75), C('barril', 17.1, 0.1), C('generador', 28.4, -9.6, 1), C('estante', 17, -15.4, 1), C('cajon', 21, -19.1),
  C('pilar', 21.2, -7, 0, { alto: 5.6 }), C('pilar', 26, -5.6, 0, { alto: 5.6 }),
  C('pileta', 33.4, -11.2, 3), C('bidones', 20.6, -11), C('neumaticos', 18.8, -9.2), C('casilleros', 22.6, 3.5, 2),
  // laboratorio
  C('mesalab', -3.2, -29.4), C('mesalab', 4.6, -29.4), C('mesalab', 9.6, -30.4, 1), C('mesalab', -9.6, -29.4), C('tanque', -14.8, -29.2), C('camilla', -11.4, -23.6, 1), C('camilla', -7.4, -23.6, 1), C('estante', 13, -37.4), C('estante', 4, -37.4), C('estante', 0.6, -37.4), C('tanque', 9, -21.2), C('tanque', 11.2, -21.2), C('escritorio', -14.8, -36, 1), C('tablero', 5.4, -20.6, 2),
  C('casilleros', -5.6, -20.5, 2), C('congelador', 3, -25), C('pileta', -15.4, -25 - 2.2, 1),
  // silo
  C('tractor', 31.2, -24.8, 1), C('sacos', 17.4, -37.2), C('sacos', 17, -33.7, 1), C('bloque', 21.4, -22.6), C('barril', 33, -21), C('barril', 32.4, -37), C('escritorio', 25.2, -33.9, 0, { oculto: true }), C('tarima', 17, -25), C('bombona', 33.2, -34),
  C('bidones', 17.2, -28.2, 1), C('neumaticos', 33.3, -27), C('carretilla', 22.6, -36.2, 1),
];

// ---- luces: la mitad espera la palanca ----
const L = (tipo, x, y, z, color, fuerza, alcance, energia = false, mas) => ({ tipo, x, y, z, color, fuerza, alcance, energia, ...mas });
const CAL = 0xffb067, FRI = 0xbfe0ff, ROJ = 0xff4632, VER = 0xa6ff8c, AMB = 0xff8a2a;
export const LAMPARAS = [
  L('farol', -13, 4.6, 24.6, CAL, 26, 15), L('farol', 6.6, 4.6, 14, CAL, 20, 13, false, { tiembla: 1 }), L('farol', 14.9, 4.6, 29.3, CAL, 20, 14), L('fuego', 3.6, 0.9, 31.4, AMB, 14, 11), L('farol', -4.6, 4.6, 36.4, CAL, 22, 13), L('faros', 1.2, 0.7, 40.4, 0xffe2b0, 12, 13, false, { dir: [-0.38, -0.06, -0.92] }), L('faros', 11, 0.95, 19.4, 0xffe2b0, 9, 12, false, { dir: [0, -0.15, -1] }),
  L('campana', -25.5, 3.7, 14.8, 0xffa468, 26, 14), L('campana', -20, 3.7, 7.4, CAL, 18, 12), L('campana', -31, 3.7, 26, 0xffa468, 22, 13, false, { tiembla: 1 }), L('campana', -25.5, 3.7, 22.8, CAL, 34, 14, true), L('campana', -19.5, 3.7, 17, CAL, 30, 13, true), L('campana', -31, 3.7, 9.5, CAL, 30, 13, true), L('campana', -20, 3.7, 27, CAL, 22, 12, true),
  L('tubo', 1, 3.4, 5, FRI, 11, 11, false, { tiembla: 1 }), L('bombilla', -10.6, 1.5, 6, CAL, 5, 6), L('tubo', -9, 3.4, 5, FRI, 18, 12, true), L('tubo', 10, 3.4, 6, FRI, 18, 12, true),
  L('emergencia', -15.6, 3.0, -8, ROJ, 4, 10), L('emergencia', 15.6, 3.0, -3, ROJ, 4, 10), L('nucleo', 0, 1.9, -9, 0xffa030, 9, 12), L('nucleo', 0, 2.3, -9, 0xffb347, 40, 19, true),
  L('campana', -8.5, 5.4, -8, CAL, 26, 14, true), L('campana', 8.5, 5.4, -8, CAL, 26, 14, true), L('campana', -9, 6.3, -18, CAL, 13, 9, true), L('campana', 7, 6.3, -18, CAL, 13, 9, true), L('emergencia', 0, 6.4, -19.6, ROJ, 7, 13), L('bombilla', -12, 6.2, -18.2, CAL, 8, 9), L('bombilla', 12, 6.2, -18.2, CAL, 8, 9, false, { tiembla: 1 }),
  L('tubo', -25, 3.8, -6, FRI, 12, 13), L('tubo', -21, 3.8, -15.5, FRI, 7, 10, false, { tiembla: 1 }), L('tubo', -30, 3.8, -1, FRI, 18, 12, true), L('tubo', -29, 3.8, -15, FRI, 18, 12, true),
  L('caldera', 24, 1.2, -13.2, AMB, 18, 13), L('bombilla', 19.2, 2.7, 2.9, CAL, 9, 8), L('bombilla', 31.2, 3, -18, CAL, 9, 8, false, { tiembla: 1 }), L('emergencia', 33.6, 3.4, -11, ROJ, 6, 11), L('campana', 20.5, 4.6, 0.6, CAL, 17, 12, false, { tiembla: 1 }), L('campana', 21, 4.6, -8, CAL, 24, 14, true), L('campana', 30, 4.6, -3, CAL, 22, 13, true),
  L('frascos', 4, 1.6, -36.9, VER, 7, 9), L('frascos', -14.6, 1.6, -29.2, VER, 8, 10), L('frascos', 10, 1.6, -21.4, VER, 8, 9), L('tubo', -8, 3.8, -30, FRI, 20, 13, true), L('tubo', 6, 3.8, -30, FRI, 20, 13, true), L('tubo', -1, 3.8, -23, FRI, 10, 10, false, { tiembla: 1 }),
  L('farol', 18, 4.6, -24.2, CAL, 18, 13), L('fuego', 31.6, 0.9, -36.2, AMB, 14, 11), L('prensa', 26.6, 2.2, -29, 0xffc24a, 16, 9, true), L('farol', 32.4, 4.6, -31.4, FRI, 20, 13, true),
  // Con la luz, los patios se encienden también: ampolletas de lado a lado.
  L('guirnalda', 0, 4.1, 21, CAL, 34, 17, true, { largo: 31.4 }), L('guirnalda', 0, 4.1, 30.6, CAL, 22, 14, true, { largo: 31.4 }), L('guirnalda', 25, 4.1, -22.6, CAL, 30, 14, true, { largo: 17.4 }), L('guirnalda', 25, 4.1, -36, CAL, 20, 12, true, { largo: 17.4 }),
];

// ---- de los datos a las cajas ----
const E = 0.2; // medio espesor de muro
export const SUBIBLE = 1.75; // lo más alto a lo que se puede subir
const tamanio = c => { const [w, h, d] = TAM[c.tipo]; return c.giro % 2 ? [d, c.alto || h, w] : [w, c.alto || h, d]; };
export const cajaDe = c => { const [w, h, d] = tamanio(c); return { x0: c.x - w / 2, x1: c.x + w / 2, y0: c.y || 0, y1: (c.y || 0) + h, z0: c.z - d / 2, z1: c.z + d / 2 }; };

export function construye() {
  const cajas = [], pisos = [];
  const caja = (x0, y0, z0, x1, y1, z1, mas) => { const c = { x0, y0, z0, x1, y1, z1, ...mas }; cajas.push(c); return c; };
  // Un muro recto con vanos. eje 'x': corre en x con z fijo. `m` material hacia
  // el lado negativo y `n` hacia el positivo.
  const muro = (eje, f, a, b, alto, m, n = m) => {
    const vanos = [];
    const recto = o => (eje === 'x' ? Math.abs(o.z - f) < 0.01 && o.giro % 2 === 0 && o.x > a && o.x < b : Math.abs(o.x - f) < 0.01 && o.giro % 2 === 1 && o.z > a && o.z < b);
    for (const p of PUERTAS) if (p.tipo !== 'silo' && recto(p)) { const c = eje === 'x' ? p.x : p.z; vanos.push({ a: c - p.ancho / 2, b: c + p.ancho / 2, y0: 0, y1: p.alto, puerta: p.id }); }
    for (const v of VENTANAS) if (recto(v)) { const c = eje === 'x' ? v.x : v.z; vanos.push({ a: c - 0.95, b: c + 0.95, y0: 0.9, y1: 2.6, ventana: true }); }
    for (const v of REJAS) if (recto(v)) { const c = eje === 'x' ? v.x : v.z; vanos.push({ a: c - v.ancho / 2, b: c + v.ancho / 2, y0: 0, y1: alto, reja: true }); }
    vanos.sort((p, q) => p.a - q.a);
    const pon = (u, v, y0, y1, mas) => {
      if (v - u < 0.01 || y1 - y0 < 0.01) return;
      const mat = { mat: m, matP: n, eje, ...mas };
      if (eje === 'x') caja(u, y0, f - E, v, y1, f + E, mat); else caja(f - E, y0, u, f + E, y1, v, mat);
    };
    let u = a - E;
    for (const v of vanos) {
      pon(u, v.a, 0, alto); u = v.b;
      pon(v.a, v.b, v.y1, alto);
      pon(v.a, v.b, 0, v.y0);
      if (v.puerta) pon(v.a, v.b, 0, v.y1, { puerta: v.puerta, invisible: true });
      if (v.reja) pon(v.a, v.b, 0, v.y1, { soloJugador: true, muro: true, invisible: true });
      if (v.ventana) pon(v.a, v.b, v.y0, v.y1, { soloJugador: true, invisible: true });
    }
    pon(u, b + E, 0, alto);
  };
  caja(-70, -1, -74, 70, 0, 70, { mat: 'tierra', invisible: true });

  muro('x', 34, -16, 16, 3.4, 'ladrillo'); muro('z', 16, 12, 34, 3.4, 'ladrillo');
  muro('z', -16, 0, 34, 5, 'chapa', 'ladrillo');
  muro('x', 12, -16, 16, 5, 'yeso', 'ladrillo'); muro('z', 16, 0, 12, 4.4, 'yeso', 'ladrillo');
  muro('x', 0, -16, 16, 8.4, 'azulejo', 'yeso');
  muro('x', 30, -34, -16, 5.4, 'chapa', 'ladrillo'); muro('z', -34, 4, 30, 5.4, 'ladrillo', 'chapa');
  muro('x', 4, -34, -16, 5.4, 'panel', 'chapa'); muro('z', -34, -20, 4, 4.4, 'ladrillo', 'panel');
  muro('x', -20, -34, -16, 4.4, 'ladrillo', 'panel'); muro('z', -16, -20, 0, 8.4, 'panel', 'azulejo');
  muro('z', 16, -20, 0, 8.4, 'azulejo', 'hormigon'); muro('x', -20, -16, 16, 8.4, 'azulejo', 'azulejo');
  muro('x', 4, 16, 34, 6, 'hormigon', 'ladrillo'); muro('z', 34, -20, 4, 6, 'hormigon', 'ladrillo'); muro('x', -20, 16, 34, 6, 'ladrillo', 'hormigon');
  muro('z', -16, -38, -20, 4.4, 'ladrillo', 'azulejo'); muro('x', -38, -16, 16, 4.4, 'ladrillo', 'azulejo'); muro('z', 16, -38, -20, 4.4, 'azulejo', 'ladrillo');
  muro('x', -38, 16, 34, 3.4, 'ladrillo'); muro('z', 34, -38, -20, 3.4, 'ladrillo');

  // Techos (el de incubación tiene un lucernario roto en el medio).
  const techo = (z, mat, hueco) => {
    const q = ZONAS[z], y = q.alto;
    const t = (x0, z0, x1, z1) => caja(x0, y, z0, x1, y + 0.3, z1, { mat, techo: true, nopiso: true });
    if (!hueco) return t(q.x0, q.z0, q.x1, q.z1);
    t(q.x0, q.z0, q.x1, hueco.z0); t(q.x0, hueco.z1, q.x1, q.z1); t(q.x0, hueco.z0, hueco.x0, hueco.z1); t(hueco.x1, hueco.z0, q.x1, hueco.z1);
  };
  techo('galpon', 'chapa'); techo('recepcion', 'yeso'); techo('incubadora', 'hormigon', { x0: -4.5, x1: 4.5, z0: -13, z1: -5 });
  techo('frio', 'panel'); techo('maquinas', 'hormigon'); techo('laboratorio', 'yeso');

  const piso = (z, mat) => { const q = ZONAS[z]; pisos.push({ x0: q.x0, z0: q.z0, x1: q.x1, z1: q.z1, y: 0, mat, zona: z }); };
  piso('patio', 'asfalto'); piso('galpon', 'paja'); piso('recepcion', 'baldosa'); piso('incubadora', 'mojado'); piso('frio', 'escarcha'); piso('maquinas', 'mojado'); piso('laboratorio', 'baldosa'); piso('silo', 'tierra');

  // Pasarela de incubación, con una escalera a cada lado.
  caja(-16, 3.35, -20, 16, 3.6, -16.4, { mat: 'rejilla' });
  for (const s of [-1, 1]) for (let n = 0; n < 12; n++) {
    const z1 = -11.36 - n * 0.42, x0 = s < 0 ? -15.8 : 13.9;
    caja(x0, 0, z1 - 0.42, x0 + 1.9, (n + 1) * 0.3, z1, { mat: 'hormigon', escalera: true });
  }
  // Baranda: tapa el paso, no las balas.
  // Llega más afuera de lo que se ve: por el filo del piso cabía un polluelo, que
  // se quedaba pegado del otro lado de la baranda.
  caja(-13.9, 3.6, -16.5, 13.9, 4.6, -15.9, { soloJugador: true, muro: true, invisible: true, baranda: true });
  for (const x of [-11, -5, 5, 11]) caja(x - 0.15, 0, -16.8, x + 0.15, 3.35, -16.5, { mat: 'metal' });

  // La gran incubadora: un tambor hecho de cajas.
  const G = GRANINCUBADORA;
  for (const [w, d] of [[G.r, G.r * 0.42], [G.r * 0.9, G.r * 0.72], [G.r * 0.72, G.r * 0.9], [G.r * 0.42, G.r]])
    caja(G.x - w, 0, G.z - d, G.x + w, 4.4, G.z + d, { invisible: true, vidrio: true, nopiso: true });
  // El silo: un anillo con la puerta al oeste.
  const S = SILO, N = 40;
  for (let n = 0; n < N; n++) {
    const a = (n / N) * Math.PI * 2, x = S.x + Math.cos(a) * S.r, z = S.z + Math.sin(a) * S.r;
    const esPuerta = Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < 0.3;
    if (esPuerta) caja(x - 0.3, 0, z - 0.32, x + 0.3, 2.6, z + 0.32, { puerta: 'silo', invisible: true, nopiso: true });
    caja(x - 0.3, esPuerta ? 2.6 : 0, z - 0.32, x + 0.3, S.alto, z + 0.32, { mat: 'chapa', invisible: true, nopiso: true });
  }
  caja(S.x - S.r, S.alto, S.z - S.r, S.x + S.r, S.alto + 0.4, S.z + S.r, { invisible: true, nopiso: true });

  for (const c of COSAS) {
    if (c.oculto || !(c.alto || TAM[c.tipo][1])) continue;
    caja(...(({ x0, y0, z0, x1, y1, z1 }) => [x0, y0, z0, x1, y1, z1])(cajaDe(c)), { invisible: true, cosa: c.tipo, nopiso: true });
  }
  for (const m of MAQUINAS) caja(m.x - 0.55, m.y || 0, m.z - 0.55, m.x + 0.55, (m.y || 0) + 2.1, m.z + 0.55, { invisible: true, nopiso: true });
  for (const m of CAJAS) { const w = m.giro % 2 ? 0.45 : 1.05, d = m.giro % 2 ? 1.05 : 0.45; caja(m.x - w, m.y || 0, m.z - d, m.x + w, (m.y || 0) + 0.7, m.z + d, { invisible: true, nopiso: true }); }
  caja(PRENSA.x - 0.7, 0, PRENSA.z - 1, PRENSA.x + 0.7, 2.2, PRENSA.z + 1, { invisible: true, nopiso: true });
  caja(MESA.x - 1.1, 0, MESA.z - 0.5, MESA.x + 1.1, 0.95, MESA.z + 0.5, { invisible: true, nopiso: true });
  for (const c of CALENTADORES) caja(c.x - 0.4, 0, c.z - 0.4, c.x + 0.4, 1.5, c.z + 0.4, { invisible: true, nopiso: true });
  for (const c of NIDOS) caja(c.x - 0.6, 0, c.z - 0.6, c.x + 0.6, 0.55, c.z + 0.6, { invisible: true, nopiso: true });
  // A lo que un zombi no alcanza desde el suelo no se sube nadie: muros, techos
  // y muebles altos llevan encima un tope que solo siente el jugador.
  for (const c of [...cajas]) if (!c.soloJugador && !c.puerta && !c.escalera && c.mat !== 'rejilla' && c.mat !== 'metal' && c.y1 - (c.y0 > 3 && !c.mat ? c.y0 : 0) > SUBIBLE && c.y1 < 12) caja(c.x0, c.y1, c.z0, c.x1, 14, c.z1, { soloJugador: true, invisible: true, nopiso: true });
  return { cajas, pisos };
}

export function zonaDe(x, z) {
  for (const id in ZONAS) { const q = ZONAS[id]; if (x >= q.x0 && x < q.x1 && z >= q.z0 && z < q.z1) return id; }
  return null;
}
// Una zona vive si es el patio o se abrió una puerta hacia ella.
export function zonasActivas(abiertas) {
  const s = new Set(['patio']);
  for (let vuelta = 0; vuelta < 8; vuelta++) for (const p of PUERTAS) if (abiertas.has(p.id)) { if (s.has(p.une[0])) s.add(p.une[1]); if (s.has(p.une[1])) s.add(p.une[0]); }
  return s;
}
