// «Balneario Cáscara Brava»: el segundo mapa de Yemas 2, como datos. Puro.
// Un pueblo de playa cerrado hace años, de noche y con temporal. Doce lugares,
// dos veces y media el tamaño de El Nidal. Metros; +x es el este, +z el sur,
// y = 0 la calle; la playa queda en -1.6 y el mar en -2.7.
//
//          x -56        -20        -9    9       22        46
//   z -70                ┌──── plaza de la rueda ─┬─ faro ──┐
//   z -60  ┌─ astillero ─┤                        │         │
//   z -46  │             └───────┬ muelle ┬───────┘         │
//   z -30  ├──── playa ──────────┤        │      ┌──────────┤
//   z -26  │                     │        ├──────┤ casa del │
//   z   0  ├─ termas ──┬─────────┴────────┴──────┤  terror  │
//   z  22  │           │       costanera         ├─ juegos ─┤
//   z  28  ├─ hotel ───┼─────── terminal ────────┼─ mercado ┤
//   z  50  └───────────┴─────────────────────────┴──────────┘
//
// giro: 0 mira a +z, 1 a +x, 2 a -z, 3 a -x.
import { TAM, SUBIBLE, cajasDe, V, albanil } from './comun.js';

export const ID = 'balneario', NOMBRE = 'Balneario Cáscara Brava', ZONA0 = 'terminal', TABLA = 'yemas-zombis-balneario', BOTON = 'Entrar al balneario';
export const LIMITES = { x0: -56.5, z0: -70.5, x1: 46.5, z1: 50.5 };
export const SUELO0 = -2.4, TECHO0 = 9.4, NIVELES = 3, MAXBEBIDAS = 6;
export const INICIO = [[-2.4, 44], [0, 44.6], [2.4, 44], [-1.2, 46], [1.2, 46], [-3.6, 46], [3.6, 46], [0, 47.4]];
export const PLAYA = -1.6, MAR = -2.7, PISO2 = 4.2;

export const ZONAS = {
  terminal: { nombre: 'Terminal de buses', x0: -18, z0: 28, x1: 18, z1: 50, alto: 6, cielo: true },
  mercado: { nombre: 'Mercado de pescadores', x0: 18, z0: 24, x1: 46, z1: 50, alto: 5.6 },
  hotel: { nombre: 'Hotel Miramar', x0: -50, z0: 22, x1: -18, z1: 50, alto: 8.4 },
  costanera: { nombre: 'Costanera', x0: -18, z0: 0, x1: 18, z1: 28, alto: 6, cielo: true },
  juegos: { nombre: 'Sala de juegos', x0: 18, z0: 0, x1: 46, z1: 24, alto: 5 },
  termas: { nombre: 'Termas', x0: -50, z0: 0, x1: -18, z1: 22, alto: 7, claraboya: true },
  playa: { nombre: 'Playa', x0: -56, z0: -30, x1: -9, z1: 0, alto: 5, cielo: true, y: PLAYA },
  muelle: { nombre: 'Muelle', x0: -9, z0: -46, x1: 18, z1: 0, alto: 5, cielo: true },
  casa: { nombre: 'Casa del Terror', x0: 18, z0: -26, x1: 46, z1: 0, alto: 5.4 },
  faro: { nombre: 'Islote del faro', x0: 22, z0: -58, x1: 46, z1: -26, alto: 6, cielo: true },
  rueda: { nombre: 'Plaza de la rueda', x0: -20, z0: -70, x1: 22, z1: -46, alto: 6, cielo: true },
  astillero: { nombre: 'Astillero', x0: -56, z0: -60, x1: -20, z1: -30, alto: 9, claraboya: true },
};

export const PUERTAS = [
  { id: 'arco', costo: 750, x: 0, z: 28, giro: 0, ancho: 4, alto: 3, une: ['terminal', 'costanera'], tipo: 'porton' },
  { id: 'hotel', costo: 750, x: -18, z: 40, giro: 1, ancho: 3, alto: 3, une: ['terminal', 'hotel'], tipo: 'chatarra' },
  { id: 'mercado', costo: 750, x: 18, z: 40, giro: 1, ancho: 3, alto: 3, une: ['terminal', 'mercado'], tipo: 'porton' },
  { id: 'vestuario', costo: 1000, x: -29, z: 22, giro: 0, ancho: 3, alto: 2.8, une: ['hotel', 'termas'], tipo: 'chatarra' },
  { id: 'termas', costo: 1000, x: -18, z: 11, giro: 1, ancho: 3, alto: 2.8, une: ['costanera', 'termas'], tipo: 'porton' },
  { id: 'fichas', costo: 1000, x: 18, z: 14, giro: 1, ancho: 3, alto: 2.8, une: ['costanera', 'juegos'], tipo: 'porton' },
  { id: 'trastienda', costo: 1000, x: 32, z: 24, giro: 0, ancho: 3, alto: 2.8, une: ['mercado', 'juegos'], tipo: 'chatarra' },
  { id: 'bajada', costo: 1000, x: -13.5, z: 0, giro: 0, ancho: 3, alto: 2.8, une: ['costanera', 'playa'], tipo: 'chatarra' },
  { id: 'muelle', costo: 1250, x: 2, z: 0, giro: 0, ancho: 4, alto: 3, une: ['costanera', 'muelle'], tipo: 'porton' },
  { id: 'duchas', costo: 1250, x: -34, z: 0, giro: 0, ancho: 3, alto: 2.8, une: ['termas', 'playa'], tipo: 'porton' },
  { id: 'terror', costo: 1250, x: 32, z: 0, giro: 0, ancho: 3, alto: 2.8, une: ['juegos', 'casa'], tipo: 'chatarra' },
  { id: 'botes', costo: 1000, x: -9, z: -12, giro: 1, ancho: 3, alto: 2.8, une: ['playa', 'muelle'], tipo: 'chatarra' },
  { id: 'pasarela', costo: 1250, x: 18, z: -12, giro: 1, ancho: 3, alto: 2.8, une: ['muelle', 'casa'], tipo: 'porton' },
  { id: 'astillero', costo: 1500, x: -38, z: -30, giro: 0, ancho: 4, alto: 3, une: ['playa', 'astillero'], tipo: 'porton' },
  { id: 'dique', costo: 1500, x: -20, z: -53, giro: 1, ancho: 3, alto: 3, une: ['astillero', 'rueda'], tipo: 'porton' },
  { id: 'molinete', costo: 1500, x: 0, z: -46, giro: 0, ancho: 4, alto: 3, une: ['muelle', 'rueda'], tipo: 'chatarra' },
  { id: 'roquerio', costo: 1500, x: 27, z: -26, giro: 0, ancho: 3, alto: 2.8, une: ['casa', 'faro'], tipo: 'chatarra' },
  { id: 'puente', costo: 1250, x: 22, z: -52, giro: 1, ancho: 3, alto: 2.8, une: ['faro', 'rueda'], tipo: 'porton' },
];

// Vanos sin puerta: arcos y pasos dentro de un mismo lugar.
export const HUECOS = [
  { x: -42, z: 28.5, giro: 1, ancho: 1.6, alto: 2.3, y: PISO2 }, { x: -42, z: 37, giro: 1, ancho: 1.6, alto: 2.3, y: PISO2 }, { x: -42, z: 45.5, giro: 1, ancho: 1.6, alto: 2.3, y: PISO2 },
  { x: -45.6, z: 32.6, giro: 0, ancho: 1.5, alto: 2.2, y: PISO2 }, { x: -45.6, z: 41.4, giro: 0, ancho: 1.5, alto: 2.2, y: PISO2 },
  // laberinto de la casa del terror
  { x: 27, z: -9, giro: 0, ancho: 2.6, alto: 2.6 }, { x: 41, z: -9, giro: 0, ancho: 2.6, alto: 2.6 }, { x: 33, z: -4.5, giro: 1, ancho: 2.4, alto: 2.6 },
  { x: 36, z: -13, giro: 1, ancho: 2.4, alto: 2.6 }, { x: 36, z: -22, giro: 1, ancho: 2.4, alto: 2.6 }, { x: 24.5, z: -18, giro: 0, ancho: 2.4, alto: 2.6 }, { x: 32.5, z: -18, giro: 0, ancho: 2.4, alto: 2.6 },
];
// Barandas y rejas: se ve (y se dispara) hacia afuera, pero no pasa nadie.
export const REJAS = [{ x: 0, z: 50, giro: 0, ancho: 7, tipo: 'entrada', zona: 'terminal' }];

const AGUA = { hondo: 2.9 }, ARENA = { b: PLAYA };
export const VENTANAS = [
  V('terminal', -11, 50, 2), V('terminal', 11, 50, 2), V('terminal', -18, 33.5, 1, 1.4),
  V('mercado', 46, 30, 3), V('mercado', 46, 43, 3), V('mercado', 30, 50, 2),
  V('hotel', -50, 33, 1), V('hotel', -50, 45, 1), V('hotel', -26, 50, 2), V('hotel', -40, 50, 2),
  V('juegos', 46, 8, 3), V('juegos', 46, 18, 3),
  V('termas', -50, 5, 1), V('termas', -50, 16.5, 1),
  V('playa', -56, -8, 1, 7, ARENA), V('playa', -56, -21, 1, 7, ARENA),
  V('muelle', -9, -27, 1, 1.5, AGUA), V('muelle', -9, -39, 1, 1.5, AGUA), V('muelle', 9, -22, 3, 1.5, AGUA), V('muelle', 9, -35, 3, 1.5, AGUA),
  V('casa', 46, -6, 3), V('casa', 46, -20, 3),
  V('faro', 46, -34, 3, 1.5, AGUA), V('faro', 46, -50, 3, 1.5, AGUA), V('faro', 40, -58, 0, 1.5, AGUA),
  V('rueda', -20, -65, 1, 1.5, AGUA), V('rueda', -12, -70, 0, 1.5, AGUA), V('rueda', 13, -70, 0, 1.5, AGUA), V('rueda', 22, -64, 3, 1.5, AGUA),
  V('astillero', -56, -38, 1), V('astillero', -56, -52, 1), V('astillero', -40, -60, 0), V('astillero', -27, -60, 0),
];
export const BROTES = [
  { zona: 'terminal', x: -14, z: 46.5 }, { zona: 'terminal', x: 14.5, z: 31 }, { zona: 'costanera', x: -8, z: 24.5 }, { zona: 'costanera', x: 15.4, z: 4 }, { zona: 'costanera', x: -15.5, z: 4 },
  { zona: 'mercado', x: 21, z: 27 }, { zona: 'mercado', x: 43, z: 37 }, { zona: 'hotel', x: -22, z: 26 }, { zona: 'hotel', x: -38, z: 33.6, y: PISO2 }, { zona: 'hotel', x: -46, z: 45.5, y: PISO2 },
  { zona: 'juegos', x: 21, z: 3.4 }, { zona: 'juegos', x: 42, z: 12.5 }, { zona: 'termas', x: -21.5, z: 3 }, { zona: 'termas', x: -47, z: 11 },
  { zona: 'playa', x: -48, z: -14, y: PLAYA }, { zona: 'playa', x: -30, z: -20, y: PLAYA }, { zona: 'playa', x: -18, z: -10, y: PLAYA }, { zona: 'playa', x: -21, z: -26, y: PLAYA },
  { zona: 'muelle', x: 0, z: -33 }, { zona: 'casa', x: 22, z: -22 }, { zona: 'casa', x: 43, z: -14 }, { zona: 'faro', x: 26, z: -34 }, { zona: 'faro', x: 27, z: -46 },
  { zona: 'rueda', x: -15, z: -50 }, { zona: 'rueda', x: 16, z: -50 }, { zona: 'rueda', x: 0, z: -56 }, { zona: 'astillero', x: -24, z: -34 }, { zona: 'astillero', x: -51, z: -45 },
];

// ---- lo que se compra ----
export const PARED = [
  { id: 'codorniz', x: -8, z: 28.24, giro: 0, costo: 500 },
  { id: 'revuelta', x: 17.76, z: 34, giro: 3, costo: 750 },
  { id: 'batidora', x: 45.76, z: 36.5, giro: 3, costo: 1000 },
  { id: 'merengue', x: -17.76, z: 18, giro: 1, costo: 1200 },
  { id: 'poche', x: 45.76, z: 13, giro: 3, costo: 1500 },
  { id: 'benedictina', x: -40, z: 21.76, giro: 2, costo: 1500 },
  { id: 'omelet', x: -30, z: -30.24, giro: 2, costo: 1800 },
  { id: 'codorniz', x: 35.76, z: -4.6 - 13, giro: 3, costo: 500 },
  { id: 'duro', x: -18.24, z: 30.6, giro: 3, costo: 250 },
  { id: 'duro', x: -8.76, z: -8, giro: 1, costo: 250 },
];
export const MAQUINAS = [
  { id: 'segundo', x: -16.9, z: 44, giro: 1 },
  { id: 'dura', x: 25, z: 25.1, giro: 0 },
  { id: 'patas', x: 10, z: 1.1, giro: 0 },
  { id: 'batida', x: -34.9, y: PISO2, z: 48.9, giro: 2 },
  { id: 'gaviota', x: 44.9, z: 3, giro: 3 },
  { id: 'erizo', x: 28.5, z: -49, giro: 1 },
  { id: 'doble', x: 23, z: -13.9, giro: 2 },
  { id: 'canasta', x: 6.5, z: -47.1, giro: 2 },
];
export const CAJAS = [
  { x: 13.5, z: 48.9, giro: 2 }, { x: 40, z: 48.9, giro: 2 }, { x: -48.9, z: 39, giro: 1 }, { x: -30, z: 1.1, giro: 0 }, { x: -50, y: PLAYA, z: -1.1, giro: 2 },
  { x: 38, z: 22.9, giro: 2 }, { x: 44.9, z: -23.6, giro: 3 }, { x: -9, z: -68.9, giro: 0 }, { x: -48, z: -31.1, giro: 2 },
];
// La Prensa está a la vista y anda desde que llegas: solo cuesta puntos. Tres veces por arma.
export const PRENSA = { x: 0, z: 22.4, giro: 0 };
export const PRECIOS_PRENSA = [5000, 8000, 12000];
export const LUZ = { x: -20.4, z: -40, giro: 3 };
// tipo 'arco': cruza un paso. 'sillas': las sillas voladoras barren un ruedo entero.
export const TRAMPAS = [
  { id: 't1', x: -29, z: 22, ancho: 3, giro: 0, palanca: { x: -26.4, z: 22.28, giro: 0 } },
  { id: 't2', x: 32, z: 0, ancho: 3, giro: 0, palanca: { x: 29.4, z: 0.28, giro: 0 } },
  { id: 't3', tipo: 'sillas', x: 0, z: 10.5, r: 6.2, ancho: 0, giro: 0, palanca: { x: 7.4, z: 15.4, giro: 0 } },
];
// ---- lo que solo tiene este mapa ----
// Hombre bala: te subes, pagas y vuelas al otro lado.
export const CANONES = [
  { x: -8.5, z: 40, giro: 2, a: { x: 0, z: -53, y: 0 }, hacia: 'la plaza de la rueda' },
  { x: 31, z: -29.5, giro: 0, a: { x: 0, z: 40.6, y: 0 }, hacia: 'el terminal' },
];
export const COSTO_CANON = 500;
export const GARRA = { x: 23.4, z: 22.6, giro: 2, costo: 750 };     // una mejora al azar, una vez por ronda
export const CHALECO = { x: -20.8, y: PLAYA, z: -1.0, giro: 2, costo: 1500 }; // chaleco salvavidas
export const MUNICION = { x: -13.6, z: 14, giro: 1, costo: 2500 };  // llena todas las armas
// El faro: tres lentes, a la vista y con su lugar escrito en pantalla.
export const LENTES = [
  { x: -46.4, y: PISO2 + 0.95, z: 36.6, donde: 'pieza 2 del Hotel Miramar' },
  { x: -37.5, y: -0.6, z: 11, donde: 'el fondo de la piscina, en las termas' },
  { x: 43.6, y: 1.0, z: -11.6, donde: 'la sala de espejos, en la Casa del Terror' },
];
// La misión secreta: botellas con mensaje, campanas que copian a las boyas, el
// arpón viejo, el pararrayos y el banco donde se arma la Centella.
export const BOTELLAS = [{ x: -13.8, y: 2.7, z: 36.9 }, { x: 45.3, y: 2.01, z: 21.1 }, { x: -44, y: -1.03, z: -10.25 }];
export const CAMPANAS = [
  { x: 8.55, z: -13.2, color: '#c8302a', luz: '#ff3a2a', nombre: 'roja', boya: [15, -19] }, { x: -8.55, z: -13.2, color: '#e8b82a', luz: '#ffc22a', nombre: 'amarilla', boya: [15.8, -25.5] },
  { x: 8.55, z: -35.4, color: '#2f9a52', luz: '#3aff7a', nombre: 'verde', boya: [14.6, -32] }, { x: -8.55, z: -38, color: '#2a62c8', luz: '#3a8aff', nombre: 'azul', boya: [15.6, -38.5] },
];
export const ARPON = { x: 0, z: -44.6 };
export const PARARRAYOS = { x: -41, y: PLAYA, z: -15.5, r: 11, dura: 40, mata: 15 };
export const BANCO = { x: -44, z: -58.6, giro: 0 };
export const TORRE = { x: 36.5, z: -43, r: 3.7, alto: 24 };
export const FARO = { x: 32.4, z: -43, giro: 3, dura: 60 };          // la caja de mando, al pie de la torre
export const SIRENA = { x: 32.4, z: -43, giro: 3 };
export const JEFE = { x: 0, z: -60, y: 0 };
export const PILETA = { x0: -44, x1: -25, z0: 6, z1: 16, y: -1.3, agua: -0.35 };
export const RUEDA = { x: 1, z: -67.2, y: 14.5, r: 11.5 };
export const NOTAS = [
  { x: -12.4, y: 1.08, z: 36.4 }, { x: -24.6, y: 1.08, z: 34 }, { x: 40.5, y: 1.08, z: 14.2 }, { x: 24.3, y: 0.775, z: -39.7 }, { x: -31.75, y: 0.91, z: -57.2 },
];

const C = (tipo, x, z, giro = 0, mas) => ({ tipo, x, z, giro, y: 0, ...mas });
const PL = { y: PLAYA }, P2 = { y: PISO2 };
export const COSAS = [
  // terminal
  C('bus', 9.6, 37, 0), C('kiosco', -13, 36.4, 1), C('fuente', 0, 36), C('banca', -5, 32, 0), C('banca', 5.2, 31, 0), C('maletas', -4.8, 47.8), C('maletas', 5.4, 46.6, 1), C('palmera', -7, 31), C('palmera', 7.4, 48.2),
  C('auto', -13.6, 41, 1), C('tacho', -17.2, 37.6), C('maceta', -5, 28.8), C('maceta', 5, 28.8), C('neumaticos', 15.6, 45), C('cajon', 16.8, 43.6), C('barril', 17, 29), C('rollo', -16.6, 30.4),
  // mercado
  C('puesto', 25, 30.4), C('puesto', 30.5, 30.4), C('puesto', 36, 30.4), C('puesto', 25, 35.6), C('puesto', 30.5, 35.6), C('puesto', 36, 35.6), C('puesto', 27, 44.6), C('puesto', 33, 44.6), C('puesto', 38.6, 41.4, 1),
  C('pescados', 21.2, 33), C('pescados', 21.2, 34.3), C('pescados', 41, 27), C('pescados', 41, 28.4), C('pescados', 22.4, 47.6), C('congelador', 44.9, 47.2, 3), C('congelador', 44.9, 45, 3), C('barril', 19, 45), C('barril', 19.1, 46.1), C('tarima', 34.8, 48.8), C('hielo', 36.4, 25.2), C('hielo', 40, 25.1), C('pilar', 22.6, 40.6, 0, { alto: 5.6 }), C('pilar', 35.6, 39, 0, { alto: 5.6 }), C('carretilla', 44.8, 33.6), C('rollo', 19.2, 30.4),
  // hotel, abajo
  C('mostrador', -24.8, 33.8), C('sofa', -22.4, 44.8, 1), C('sofa', -26.8, 44.8, 3), C('mesita', -24.6, 44.8), C('piano', -31, 45.4), C('maceta', -19, 37.6), C('maceta', -19, 42.6), C('maletas', -21, 48), C('pilar', -33.4, 29.4, 0, { alto: 8.4 }), C('pilar', -33.4, 41.6, 0, { alto: 8.4 }), C('estante', -23, 22.6), C('expendedora', -18.7, 26.4, 3),
  C('barra', -47.6, 35.2, 1), C('mesita', -43, 32), C('mesita', -39, 30.6), C('mesita', -43.4, 37.4), C('mesita', -39.4, 40), C('mesita', -43.4, 43), C('mesita', -37.6, 45.6), C('banca', -36, 22.9), C('maceta', -35.2, 49.2), C('camarin', -45.4, 48.8),
  // hotel, arriba: tres piezas y la galería
  C('cama', -47.6, 26 + 1.4, 1, { ...P2, x: -44.6 }), C('archivador', -49.4, 31.4, 1, P2), C('cama', -48.7, 38.6, 1, P2), C('escritorio', -46.4, 36.6, 0, { ...P2 }), C('cama', -48.7, 47.2, 1, P2), C('archivador', -44, 49.4, 2, P2), C('sofa', -40.9, 33, 1, P2), C('maceta', -41.3, 40.6, 0, P2), C('maletas', -40.6, 24, 0, P2),
  // costanera
  C('banca', -12, 6, 1), C('banca', 12.4, 20, 3), C('banca', 12.4, 10, 3), C('palmera', -11, 2.6), C('palmera', 13, 25), C('palmera', -11, 19.6), C('palmera', 14.6, 7.6), C('carrito', 13.6, 14.2, 1), C('carrito', -8, 3.4), C('tacho', 9, 18), C('maceta', -4.4, 27), C('maceta', 4.6, 27), C('auto', 13.4, 27 - 9.6 + 5.4, 0, { x: 9.6 }), C('bloque', -8.6, 21.6), C('bloque', 6.2, 3.2), C('kiosco', -15.6, 14 + 9.6, 1),
  // sala de juegos
  ...[0, 1, 2, 3, 4].flatMap(i => [C('maquinita', 24 + i * 1.3, 11.6, 0), C('maquinita', 24 + i * 1.3, 10.4, 2)]), ...[0, 1, 2, 3].flatMap(i => [C('maquinita', 34 + i * 1.3, 7.4, 0), C('maquinita', 34 + i * 1.3, 6.2, 2)]), ...[0, 1, 2, 3].map(i => C('maquinita', 21 + i * 1.3, 0.75, 0)), ...[0, 1, 2].map(i => C('maquinita', 35.6 + i * 1.3, 0.75, 0)),
  C('hockey', 26, 17.4), C('hockey', 31, 17.4), C('mostrador', 40.6, 15.4, 1), C('estante', 45.4, 21, 3), C('estante', 45.4, 15.2 + 0.2, 3), C('expendedora', 26.4, 23.4, 2), C('expendedora', 27.6, 23.4, 2), C('sofa', 19, 20, 1), C('autito', 36.5, 12), C('autito', 36.8, 17.4, 1), C('pilar', 21.4, 7, 0, { alto: 5 }), C('pilar', 41.6, 9.6, 0, { alto: 5 }), C('mostrador', 24, 5.6 + 3, 0, { x: 24.3, z: 7 + 0.4 }),
  // termas
  C('reposera', -47.6, 3), C('reposera', -46.2, 3), C('reposera', -44.8, 3), C('reposera', -24, 19), C('reposera', -22.6, 19), C('maceta', -49, 9), C('maceta', -19, 6), C('maceta', -19, 15.4), C('casilleros', -45, 21.5, 2), C('casilleros', -47.4, 21.5, 2), C('casilleros', -35, 21.5, 2), C('caldera', -48, 19.4), C('pileta', -24, 0.8), C('pileta', -26, 0.8), C('camilla', -39.6, 3.2, 1), C('banca', -34, 18.8), C('banca', -40, 0.9 + 0.2), C('pilar', -46.4, 7.6, 0, { alto: 7 }), C('pilar', -46.4, 14.4, 0, { alto: 7 }), C('pilar', -22.6, 7.6, 0, { alto: 7 }), C('pilar', -22.6, 14.4, 0, { alto: 7 }),
  // playa
  C('bote', -44, -10, 1, PL), C('bote', -26, -14, 0, PL), C('bote', -16, -22, 1, PL), C('torre', -36, -20, 0, PL), C('sombrilla', -22, -5.6, 0, PL), C('sombrilla', -41, -4.4, 0, PL), C('sombrilla', -50, -24, 0, PL), C('reposera', -23.4, -5.8, 0, PL), C('reposera', -20.6, -5.8, 0, PL), C('reposera', -42.6, -4.6, 0, PL), C('reposera', -48.4, -24.4, 0, PL), C('roca', -52.6, -27.4, 0, PL), C('rocon', -47.4, -27.6, 0, PL), C('roca', -26, -27.6, 1, PL), C('rocon', -30, -27.4, 1, PL), C('roca', -11.4, -28.4, 0, PL), C('camarin', -26.6, -1.1, 2, PL), C('camarin', -28.2, -1.1, 2, PL), C('camarin', -46.4, -1.1, 2, PL), C('camarin', -44.8, -1.1, 2, PL), C('rollo', -13.2, -16.4, 0, PL), C('cajon', -11.2, -24, 0, PL), C('barril', -54.8, -14, 0, PL),
  // muelle
  C('puestito', -6.6, -4.4, 1), C('puestito', -7.2, -20, 1, { x: -7.7 }), C('puestito', 7.7, -28.4, 3), C('puestito', -7.7, -33, 1), C('carrito', 4.2, -17.6), C('carrito', -2.8, -26), C('banca', 0, -9.4, 0), C('banca', 0, -39.4, 2), C('rollo', 7.9, -41), C('rollo', -7.8, -44.4), C('barril', 8.2, -44.4), C('tacho', 8.3, -16), C('bloque', 2.4, -37), C('bloque', -3.4, -14.6), C('cajon', 7.8, -38.6), C('maceta', -1.2, -1.4), C('maceta', 5.2, -1.4),
  // casa del terror
  C('ataud', 20.4, -3), C('ataud', 22, -3), C('vagon', 25, -5.6, 1), C('vagon', 38, -5.8, 1), C('estante', 41, -0.6, 2), C('espejo', 38.4, -11, 1), C('espejo', 40.6, -13.4), C('espejo', 42.6, -16.4, 1), C('espejo', 38.6, -17.4), C('espejo', 44.6, -10.8), C('espejo', 40.6, -20.4, 1), C('escritorio', 43.6, -11.6), C('ataud', 30, -11, 1), C('ataud', 21, -11.4 - 5), C('barril', 34.6, -10.2), C('cajon', 19.4, -7.8), C('cajon', 20.8, -8), C('vagon', 29.6, -22), C('ataud', 34.6, -24.6, 1), C('barril', 19, -19.2), C('estante', 22, -25.4), C('expendedora', 45.2, -2.8, 3),
  // faro
  C('rocon', 43.4, -29.6), C('rocon', 24.4, -55.4), C('rocon', 43.4, -55.4), C('roca', 33.6, -55.8), C('roca', 40, -30), C('roca', 24, -29.4), C('bote', 43.6, -44.4), C('barril', 30.6, -56.6), C('barril', 31.6, -56.4), C('escritorio', 24.2, -39.6, 1), C('cajon', 23.4, -42.2), C('cajon', 23.4, -43.6), C('generador', 40, -52.4, 1), C('rollo', 33, -31.6), C('roca', 42.4, -38.6, 1), C('tarima', 28, -40.6),
  // plaza de la rueda
  C('cabina', -14.6, -57, 0), C('cabina', 14.4, -58.6), C('puestito', -18.6, -59.4, 1), C('puestito', 20.6, -57.6 - 1.4, 3), C('carrito', -8, -48.4), C('carrito', 11.8, -49.4), C('banca', -12, -49), C('bloque', -6, -54.6), C('bloque', 6.6, -55.4), C('bloque', 9.4, -62, 1), C('bloque', -8.8, -62.6, 1), C('tacho', 4.2, -47.2), C('barril', 20.8, -68.6), C('barril', 19.8, -69), C('cajon', -18.8, -47.2), C('rollo', -17.2, -68.6), C('kiosco', 17.4, -47.8),
  // astillero
  C('barco', -40.6, -46, 0), C('generador', -23.6, -45.6), C('generador', -30, -34.2, 0, { x: -26.4, z: -31.6 }), C('tablero', -20.6 - 0.1, -37, 3), C('estante', -55.4, -33.4, 1), C('estante', -55.4, -44.8, 1), C('mesalab', -31.2, -57.4), C('barril', -21.2, -57.6), C('barril', -21.3, -58.8), C('barril', -22.4, -59), C('tarima', -47, -57.4), C('tarima', -48.4, -57.4), C('cajon', -54.4, -58.2), C('neumaticos', -52.6, -58.6), C('rollo', -34.6, -40), C('rollo', -34, -52.6), C('bote', -49.6, -40.4), C('bombona', -20.9, -49), C('bombona', -20.9, -48), C('pilar', -31, -39, 0, { alto: 9 }), C('pilar', -31, -51, 0, { alto: 9 }), C('pilar', -51, -50.6, 0, { alto: 9 }), C('casilleros', -34.6, -31, 2, { x: -45 + 0.6 }), C('bidones', -28.8, -47.4),
  // donde se apoyan las lámparas (al final: el azar de cada cosa depende de su lugar en la lista)
  C('velador', -49.4, 36.6, 0, P2), C('velador', -49.4, 45.4, 0, P2), C('velador', -44, 25, 0, P2), C('cajon', -52, -18, 0, PL), C('barril', 20.6, -5.2), C('barril', 39, -22.6), C('barril', 22, -23.6),
];

// ---- luces: la mitad espera la palanca ----
const L = (tipo, x, y, z, color, fuerza, alcance, energia = false, mas) => ({ tipo, x, y, z, color, fuerza, alcance, energia, ...mas });
const CAL = 0xffb067, FRI = 0xbfe0ff, ROJ = 0xff3b30, AMB = 0xff8a2a, CIA = 0x3fe0ff, MAG = 0xff3fa8, VIO = 0x9a5cff, VER = 0x6dff8a, AGU = 0x46d8d0;
const T1 = { tiembla: 1 };
export const LAMPARAS = [
  // terminal
  L('farola', -6.2, 4.4, 38.6, CAL, 30, 16), L('farola', 6, 4.4, 41.6, CAL, 26, 15), L('farola', -14.6, 4.4, 47, CAL, 20, 13, false, T1), L('kiosco', -10.9, 2.0, 36.4, CAL, 9, 8), L('faros', 9, 0.9, 31.4, 0xffe2b0, 12, 14, false, { dir: [-0.2, -0.1, -1] }), L('neon', 0, 4.6, 28.7, MAG, 13, 12), L('farola', 15.6, 4.4, 47, CAL, 24, 14, true), L('fuego', 14.2, 0.95, 40.8, AMB, 14, 11), L('guirnalda', 0, 4.9, 45, CAL, 28, 16, true, { largo: 35 }),
  // mercado
  L('campana', 27.6, 3.8, 33, CAL, 26, 13), L('campana', 36, 3.8, 33, CAL, 22, 12, false, T1), L('campana', 24, 3.8, 45, CAL, 18, 12), L('campana', 41.6, 3.8, 45, FRI, 20, 12, true), L('campana', 32, 3.8, 40, CAL, 30, 14, true), L('campana', 42, 3.8, 29, FRI, 22, 12, true), L('neon', 32, 4.4, 24.5, CIA, 10, 11, true),
  // hotel
  L('arana', -25.5, 5.6, 38, CAL, 34, 17, true), L('lampara', -24.8, 1.6, 33.6, CAL, 7, 8), L('lampara', -31, 1.6, 45.6, CAL, 6, 8, false, { pie: 0.92 }), L('aplique', -19, 2.6, 27, CAL, 9, 9), L('aplique', -29.4, 2.5, 22.6, CAL, 8, 9), L('fuego', -21.4, 0.6, 24, AMB, 14, 12), L('neon', -47.6, 2.9, 34.9, MAG, 8, 10), L('campana', -39, 3.2, 38, CAL, 16, 11, true), L('campana', -42, 3.2, 27, CAL, 14, 11), L('campana', -40, 3.2, 47, CAL, 14, 10, false, T1), L('tubo', -37.8, 7.9, 30, CAL, 10, 11), L('tubo', -37.8, 7.9, 44, CAL, 14, 12, true), L('lampara', -49.4, 5.36, 36.6, CAL, 7, 7), L('lampara', -49.4, 5.36, 45.4, ROJ, 6, 7, false, T1), L('lampara', -44, 5.36, 25, CAL, 7, 7),
  // costanera
  L('farola', -9, 4.4, 10, CAL, 28, 16), L('farola', 9.6, 4.4, 6.4, CAL, 28, 16), L('farola', -9.4, 4.4, 26, CAL, 20, 13), L('neon', 0, 3.7, 21.9, 0xffc24a, 20, 13), L('neon', 17.4, 3.6, 14, CIA, 12, 11), L('neon', -17.4, 3.6, 11, AGU, 12, 11), L('sillas', 0, 5.2, 10.5, 0xffd070, 24, 17, true), L('guirnalda', 0, 4.7, 17.4, CAL, 26, 15, true, { largo: 35 }), L('guirnalda', 0, 4.7, 2.4, CAL, 24, 14, true, { largo: 35 }), L('farola', 14, 4.4, 17, CAL, 22, 13, true),
  // sala de juegos
  L('pantallas', 26.6, 1.5, 13, CIA, 10, 9), L('pantallas', 26.6, 1.5, 9, MAG, 10, 9), L('pantallas', 36, 1.5, 8.8, VIO, 11, 9), L('pantallas', 23, 1.5, 2.2, VER, 8, 8), L('neon', 32, 4.2, 23.6, MAG, 14, 13), L('neon', 45.4, 3.8, 13, CIA, 15, 13, true), L('neon', 18.6, 3.8, 8, VIO, 14, 13, true), L('campana', 28.5, 3.6, 17.4, CAL, 22, 11, true), L('campana', 40, 3.6, 19, CAL, 13, 10), L('neon', 32, 4.2, 0.6, ROJ, 11, 11),
  // termas: el agua alumbra
  L('agua', -39, 0.1, 11, AGU, 17, 13), L('agua', -30, 0.1, 11, AGU, 17, 13), L('aplique', -49.4, 2.8, 11, CAL, 9, 10), L('aplique', -18.8, 2.8, 5, CAL, 9, 10, false, T1), L('caldera', -48, 1.2, 17.6, AMB, 10, 9), L('tubo', -34.5, 6.4, 5, FRI, 24, 15, true), L('tubo', -34.5, 6.4, 17.4, FRI, 24, 15, true), L('emergencia', -34, 3.2, 0.6, ROJ, 6, 10),
  // playa
  L('fuego', -31.6, PLAYA + 0.6, -8.4, AMB, 22, 15), L('farola', -14, 3.4, -4.6, CAL, 22, 14), L('farola', -47.4, 3.4, -7, CAL, 22, 14, true), L('lampara', -36, 2.8, -20, CAL, 9, 11, false, { pie: 0.7 }), L('farola', -30, 3.4, -24.4, FRI, 20, 14, true), L('lampara', -52, 0.2, -18, CAL, 8, 10, false, { pie: -0.5 }),
  // muelle
  L('farola', -4.8, 4.2, -11, CAL, 22, 14), L('farola', 4.8, 4.2, -24, CAL, 22, 14), L('farola', -4.8, 4.2, -37, CAL, 22, 14), L('neon', 7.0, 2.6, -28.4, MAG, 9, 9), L('neon', -7.0, 2.6, -20, CIA, 9, 9), L('guirnalda', 0, 4.6, -16, CAL, 24, 14, true, { largo: 17 }), L('guirnalda', 0, 4.6, -31, CAL, 24, 14, true, { largo: 17 }), L('guirnalda', 0, 4.6, -43.4, CAL, 20, 13, true, { largo: 17 }), L('farola', 13.4, 3.6, -14, CAL, 12, 11),
  // casa del terror
  L('neon', 32, 3.7, -0.7, VER, 11, 11), L('emergencia', 26.6, 3.6, -8.4, ROJ, 9, 10), L('lampara', 20.6, 1.6, -5.2, VIO, 9, 9, false, { pie: 1 }), L('neon', 41, 3.8, -8.4, VIO, 10, 10), L('emergencia', 44.8, 3.4, -16, MAG, 9, 10), L('lampara', 39, 1.8, -22.6, VER, 9, 9, false, { pie: 1 }), L('emergencia', 27, 3.6, -17.5, VER, 9, 10), L('lampara', 22, 1.6, -23.6, ROJ, 8, 9, false, { pie: 1 }), L('tubo', 30, 5.0, -13.4, VIO, 12, 11, true), L('tubo', 40, 5.0, -4.4, VIO, 12, 11, true), L('tubo', 30, 5.0, -22, ROJ, 11, 11, true),
  // faro
  L('farol', 32.9, 3.2, -40.4, CAL, 16, 12), L('fuego', 28.6, 0.9, -53, AMB, 15, 12), L('farola', 27.4, 4.2, -31.4, CAL, 20, 13), L('lampara', 24.2, 1.6, -39, CAL, 6, 8, false, { pie: 0.78 }), L('farola', 42, 4.2, -34, FRI, 20, 13, true), L('farola', 34, 4.2, -52, FRI, 20, 13, true),
  // plaza de la rueda
  L('farola', -10.8, 4.4, -52, CAL, 26, 15), L('farola', 10.8, 4.4, -52, CAL, 26, 15), L('rueda', 1, 4.6, -65.6, MAG, 20, 17), L('rueda', -5, 5.2, -65.6, CIA, 30, 18, true), L('rueda', 7, 5.2, -65.6, 0xffc24a, 30, 18, true), L('farola', -17, 4.4, -64, CAL, 18, 12, true), L('farola', 18.4, 4.4, -63, CAL, 18, 12, true), L('neon', 17.4, 2.9, -49.4, CIA, 8, 9),
  // astillero
  L('campana', -34, 5.6, -36, CAL, 26, 15), L('campana', -48, 5.6, -46, CAL, 22, 14, false, T1), L('campana', -30, 5.6, -46, CAL, 34, 16, true), L('campana', -46, 5.6, -56, CAL, 30, 15, true), L('campana', -50, 5.6, -36, CAL, 28, 15, true), L('emergencia', -20.6, 3.2, -41.6, ROJ, 9, 12), L('lampara', -31.2, 1.6, -57.2, CAL, 8, 9, false, { pie: 0.92 }), L('fuego', -26, 0.95, -55.2, AMB, 15, 12), L('emergencia', -40.6, 7.6, -30.8, ROJ, 7, 12),
];
// Los lugares cerrados se comen la luz: se les da más.
for (const l of LAMPARAS) l.fuerza *= { casa: 1.9, hotel: 1.45, astillero: 1.4, mercado: 1.3, playa: 1.25 }[zonaDeMapa(l.x, l.z)] || 1;

export function construye() {
  const cajas = [], pisos = [];
  const caja = (x0, y0, z0, x1, y1, z1, mas) => { const c = { x0, y0, z0, x1, y1, z1, ...mas }; cajas.push(c); return c; };
  const muro = albanil(caja, { PUERTAS, VENTANAS, REJAS, HUECOS });
  const piso = (x0, z0, x1, z1, y, mat, zona) => { caja(x0, y - 1, z0, x1, y, z1, { mat, invisible: true, piso: true }); pisos.push({ x0, z0, x1, z1, y, mat, zona }); };
  const Z = ZONAS, zona = (id, mat) => { const q = Z[id]; piso(q.x0, q.z0, q.x1, q.z1, q.y || 0, mat, id); };

  // ---- pisos ----
  zona('terminal', 'f_adoquin'); zona('mercado', 'f_losa'); zona('hotel', 'f_parquet'); zona('costanera', 'f_vereda'); zona('juegos', 'f_alfombra'); zona('playa', 'f_arena'); zona('casa', 'f_tablon'); zona('faro', 'f_roca'); zona('rueda', 'f_tablon'); zona('astillero', 'f_hormigon');
  piso(-9, -46, 9, 0, 0, 'f_tablon', 'muelle'); piso(9, -14, 18, -10, 0, 'f_tablon', 'muelle');
  { // termas: cuatro franjas alrededor de la piscina, y gradas en los dos lados cortos
    const p = PILETA, q = Z.termas; piso(q.x0, q.z0, q.x1, p.z0, 0, 'f_azulejo', 'termas'); piso(q.x0, p.z1, q.x1, q.z1, 0, 'f_azulejo', 'termas'); piso(q.x0, p.z0, p.x0, p.z1, 0, 'f_azulejo', 'termas'); piso(p.x1, p.z0, q.x1, p.z1, 0, 'f_azulejo', 'termas'); piso(p.x0, p.z0, p.x1, p.z1, p.y, 'f_azulejo', 'termas');
    for (let n = 0; n < 4; n++) for (const s of [0, 1]) { const y = p.y + (n + 1) * 0.26, a = 1.68 - n * 0.42; s ? caja(p.x1 - a, p.y, p.z0, p.x1, y, p.z1, { mat: 'f_azulejo', escalera: true }) : caja(p.x0, p.y, p.z0, p.x0 + a, y, p.z1, { mat: 'f_azulejo', escalera: true }); }
  }
  { // lo sólido de la misión secreta: postes de las campanas, base del pararrayos y banco
    for (const c of CAMPANAS) caja(c.x - .1, 0, c.z - .1, c.x + .1, 2.4, c.z + .1, { mat: 'f_madera', invisible: true });
    const q = PARARRAYOS, b = BANCO; caja(q.x - .8, q.y - .1, q.z - .8, q.x + .8, q.y + .42, q.z + .8, { mat: 'f_hormigon', invisible: true, nopiso: true }); caja(q.x - .12, q.y, q.z - .12, q.x + .12, q.y + 8, q.z + .12, { mat: 'metal', invisible: true, nopiso: true }); caja(b.x - 1.25, 0, b.z - .5, b.x + 1.25, .92, b.z + .48, { mat: 'f_madera', invisible: true, nopiso: true });
  }
  // Afuera, por donde se acercan a las ventanas de tierra.
  for (const [a, b, c, d] of [[-80, 50, 80, 74], [46, -26, 80, 50], [-80, 0, -50, 50], [-90, -30, -56, 0], [-80, -60, -56, -30], [-56, -70, -20, -60]]) caja(a, -3, b, c, b === -30 && c === -56 ? PLAYA : 0, d, { mat: 'tierra', invisible: true, nopiso: true });

  // ---- muros ----
  const est = 'f_yeso', lad = 'f_ladrillo';
  muro('x', 50, -18, 18, 3.6, lad); muro('x', 28, -18, 18, 4.6, lad);
  muro('z', -18, 22, 50, 8.8, 'f_papel', est); muro('z', 18, 24, 50, 6, lad, 'f_madera');
  // mercado
  muro('x', 24, 18, 46, 6, 'f_neon', 'f_madera'); muro('z', 46, 24, 50, 6, 'f_madera', lad); muro('x', 50, 18, 46, 6, 'f_madera', lad);
  // hotel
  muro('x', 22, -50, -18, 8.8, 'f_muroazul', 'f_papel'); muro('z', -50, 22, 50, 8.8, est, 'f_papel'); muro('x', 50, -50, -18, 8.8, 'f_papel', est);
  // costanera
  muro('z', -18, 0, 22, 7.4, 'f_muroazul', est); muro('z', 18, 0, 24, 5.4, est, 'f_neon');
  muro('x', 0, -18, 18, 3.4, lad, est);
  // juegos y casa
  muro('z', 46, 0, 24, 5.4, 'f_neon', lad); muro('x', 0, 18, 46, 5.8, 'f_tabique', 'f_neon'); muro('z', 18, -26, 0, 5.8, 'f_madera', 'f_tabique'); muro('z', 46, -26, 0, 5.8, 'f_tabique', 'f_madera'); muro('x', -26, 18, 46, 5.8, 'f_madera', 'f_tabique');
  muro('x', -9, 18.2, 45.8, 4.4, 'f_tabique'); muro('z', 33, -8.8, -0.2, 4.4, 'f_tabique'); muro('z', 36, -25.8, -9.2, 4.4, 'f_tabique'); muro('x', -18, 18.2, 35.8, 4.4, 'f_tabique');
  // termas
  muro('z', -50, 0, 22, 7.4, est, 'f_muroazul'); muro('x', 0, -50, -18, 7.4, lad, 'f_muroazul');
  // playa
  muro('z', -56, -30, 0, 1.6, lad, lad, { y0: PLAYA }); muro('x', 0, -56, -50, 3.4, lad, lad, { y0: PLAYA });
  muro('z', -9, -30, 0, 3.0, 'f_madera', 'f_madera', { y0: PLAYA });
  caja(-50, PLAYA - 0.6, -0.27, -9.2, 0, 0.2, { mat: 'f_hormigon' }); // lo que sostiene la calle: sin él se veía por debajo del pueblo
  // astillero
  muro('x', -30, -56, -9, 9.4, 'chapa', 'f_chapa', { y0: PLAYA }); muro('z', -56, -60, -30, 9.4, 'f_chapa', 'chapa'); muro('x', -60, -56, -20, 9.4, 'f_chapa', 'chapa'); muro('z', -20, -60, -30, 9.4, 'chapa', 'f_chapa');
  // Barandas de fierro sobre el mar: bajas, con vanos tapados por donde trepan.
  const bar = (eje, f, a, b) => muro(eje, f, a, b, 2.9, 'baranda');
  bar('z', -9, -46, -30); bar('z', 9, -46, -14.2); bar('z', 9, -9.8, 0); bar('x', -46, -20, -9); bar('x', -46, 9, 22); bar('x', -46, -9, 9);
  bar('z', -20, -70, -60); bar('x', -70, -20, 22); bar('z', 22, -70, -46); bar('x', -58, 22, 46); bar('z', 46, -58, -26); bar('z', 22, -46, -26);
  bar('x', -14, 9, 18); bar('x', -10, 9, 18);
  // Entre los barrotes pasan las balas y la luz; las personas y la horda, no.
  for (const c of cajas) if (c.mat === 'baranda' && c.y0 === 0 && c.y1 > 2) Object.assign(c, { soloJugador: true, muro: true });

  // ---- techos ----
  const techo = (x0, z0, x1, z1, y, mat, mas) => caja(x0, y, z0, x1, y + 0.3, z1, { mat, techo: true, nopiso: true, ...mas });
  const T = (id, mat) => { const q = Z[id]; techo(q.x0, q.z0, q.x1, q.z1, q.alto, mat); };
  T('mercado', 'chapa'); T('hotel', 'f_yeso'); T('juegos', 'f_cielo'); T('casa', 'f_tabique');
  // Las termas tienen una claraboya larga; el astillero, un paño volado por el viento.
  techo(-50, 0, -18, 7, 7, 'f_yeso'); techo(-50, 15, -18, 22, 7, 'f_yeso'); techo(-50, 7, -44, 15, 7, 'f_yeso'); techo(-25, 7, -18, 15, 7, 'f_yeso'); techo(-44, 7, -25, 15, 7, 'vidrio', { vidrio: true, claro: true });
  techo(-56, -60, -20, -50, 9, 'chapa'); techo(-56, -42, -20, -30, 9, 'chapa'); techo(-56, -50, -44, -42, 9, 'chapa'); techo(-36, -50, -20, -42, 9, 'chapa');

  // ---- segundo piso del hotel ----
  const losa = (x0, z0, x1, z1) => { caja(x0, PISO2 - 0.3, z0, x1, PISO2, z1, { mat: 'f_yeso', losa: true }); pisos.push({ x0, z0, x1, z1, y: PISO2, mat: 'f_alfombra', zona: 'hotel' }); };
  losa(-49.8, 30, -34, 49.8); losa(-47.6, 22.2, -34, 30); // el hueco del rincón es la escalera de servicio
  for (let n = 0; n < 14; n++) { // escalera de honor, desde el salón
    const x1 = -28.12 - n * 0.42; caja(x1 - 0.42, 0, 35.2, x1, (n + 1) * 0.3, 38.4, { mat: 'f_marmol', escalera: true });
    const z1 = 30 - n * 0.56; if (n < 14) caja(-49.8, 0, z1 - 0.56, -47.6, (n + 1) * 0.3, z1, { mat: 'f_tablon', escalera: true });
  }
  caja(-49.8, PISO2 - 0.3, 22.2, -47.6, PISO2, 22.21, { invisible: true });
  const barra = (x0, z0, x1, z1, y = PISO2) => caja(x0, y, z0, x1, y + 1.05, z1, { soloJugador: true, muro: true, invisible: true, baranda: true });
  barra(-34.1, 22.2, -33.9, 35.1); barra(-34.1, 38.5, -33.9, 49.8); barra(-47.7, 23.6, -47.5, 30.1);
  for (const z of [35.1, 38.45]) caja(-34, 0, z - 0.05, -28.1, 4.6, z + 0.05, { soloJugador: true, muro: true, invisible: true, baranda: true, sube: true });
  muro('z', -42, 24.6, 49.8, 8.3, 'f_papel', 'f_papel', { y0: PISO2 }); muro('x', 32.6, -49.8, -42.2, 8.3, 'f_papel', 'f_papel', { y0: PISO2 }); muro('x', 41.4, -49.8, -42.2, 8.3, 'f_papel', 'f_papel', { y0: PISO2 });
  for (const z of [25.6, 32, 41.6, 48]) caja(-34.35, 0, z - 0.2, -33.95, PISO2 - 0.3, z + 0.2, { mat: 'f_marmol' });

  // ---- bajadas a la playa: descanso arriba y peldaños ----
  const bajada = (x, z, s, eje) => { // s: hacia dónde baja (±1) en `eje`
    const w = 2.2, hasta = (u, v, y, mas) => { const a = Math.min(u, v), b = Math.max(u, v); eje === 'z' ? caja(x - w, PLAYA, a, x + w, y, b, mas) : caja(a, PLAYA, z - w, b, y, z + w, mas); }, o = (eje === 'z' ? z : x) + s * 0.2;
    hasta(o, o + s * 1.7, 0, { mat: 'f_tablon', descanso: true }); for (let n = 0; n < 6; n++) hasta(o + s * (1.7 + n * 0.42), o + s * (2.12 + n * 0.42), -(n + 1) * 1.6 / 7, { mat: 'f_tablon', escalera: true });
  };
  bajada(-13.5, 0, -1, 'z'); bajada(-34, 0, -1, 'z'); bajada(-38, -30, 1, 'z'); bajada(-9, -12, -1, 'x');

  // La torre de las sillas voladoras, el faro y el pie de la rueda.
  caja(-1.3, 0, 9.2, 1.3, 9, 11.8, { invisible: true, nopiso: true });
  const F = TORRE, N = 28; for (let n = 0; n < N; n++) { const a = (n / N) * Math.PI * 2, x = F.x + Math.cos(a) * F.r, z = F.z + Math.sin(a) * F.r; caja(x - 0.45, 0, z - 0.45, x + 0.45, F.alto, z + 0.45, { invisible: true, nopiso: true }); }
  caja(F.x - F.r * 0.7, 0, F.z - F.r * 0.7, F.x + F.r * 0.7, F.alto, F.z + F.r * 0.7, { invisible: true, nopiso: true });
  for (const s of [-1, 1]) for (const t of [-1, 1]) caja(RUEDA.x + s * 6.6 - 0.6, 0, RUEDA.z + t * 1.08 - 0.24, RUEDA.x + s * 6.6 + 0.6, 2, RUEDA.z + t * 1.08 + 0.24, { invisible: true, nopiso: true });
  for (const [y, z] of [[0.35, 1.8], [0.7, 0.8]]) caja(RUEDA.x - 2.4, 0, RUEDA.z - 1.2, RUEDA.x + 2.4, y, RUEDA.z + z, { invisible: true, nopiso: true });
  { const p = TRAMPAS[2].palanca; caja(p.x - 0.16, 0, p.z - 0.16, p.x + 0.16, 1.4, p.z + 0.16, { invisible: true, nopiso: true }); }

  for (const c of COSAS) {
    if (c.oculto || !(c.alto || TAM[c.tipo][1])) continue;
    for (const q of cajasDe(c)) caja(q.x0, q.y0, q.z0, q.x1, q.y1, q.z1, { invisible: true, cosa: c.tipo, nopiso: true });
  }
  for (const l of LAMPARAS) { // los faroles y los tambores con fuego también son sólidos
    const r = { farola: 0.13, fuego: 0.33 }[l.tipo]; if (!r) continue; const y = Z[zonaDeMapa(l.x, l.z)]?.y || 0; caja(l.x - r, y, l.z - r, l.x + r, y + (l.tipo === 'fuego' ? 0.88 : 4), l.z + r, { invisible: true, nopiso: true });
  }
  for (const c of COSAS) if (c.tipo === 'palmera' || c.tipo === 'sombrilla') caja(c.x - 0.16, c.y, c.z - 0.16, c.x + 0.16, c.y + 6, c.z + 0.16, { invisible: true, nopiso: true });
  for (const m of [...MAQUINAS]) caja(m.x - 0.55, m.y || 0, m.z - 0.55, m.x + 0.55, (m.y || 0) + 2.1, m.z + 0.55, { invisible: true, nopiso: true });
  for (const m of CAJAS) { const w = m.giro % 2 ? 0.45 : 1.05, d = m.giro % 2 ? 1.05 : 0.45; caja(m.x - w, m.y || 0, m.z - d, m.x + w, (m.y || 0) + 0.7, m.z + d, { invisible: true, nopiso: true }); }
  const mueble = (q, w, h, d) => { const g = q.giro % 2; caja(q.x - (g ? d : w) / 2, q.y || 0, q.z - (g ? w : d) / 2, q.x + (g ? d : w) / 2, (q.y || 0) + h, q.z + (g ? w : d) / 2, { invisible: true, nopiso: true }); };
  mueble(PRENSA, 2, 2.2, 1.4); mueble(GARRA, 1.3, 2.1, 1.2); mueble(CHALECO, 1.5, 1.9, 0.7); mueble(MUNICION, 1.8, 1.3, 0.9); for (const c of CANONES) mueble(c, 1.7, 1.9, 2.6);
  // A lo que un zombi no alcanza desde el suelo no se sube nadie (ver nidal.js).
  // Bajo la losa del hotel el tope llega hasta ella: si no, sale por el piso de arriba.
  const bajoLosa = c => c.y1 <= PISO2 - 0.3 && c.x0 > -50 && c.x1 <= -33.9 && c.z0 > 22.2;
  for (const c of [...cajas]) { const sub = (Z[zonaDeMapa((c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2)]?.y || 0), pie = c.y0 > 3 && !c.mat ? c.y0 : sub; if ((!c.soloJugador || c.mat === 'baranda') && !c.puerta && !c.escalera && !c.losa && !c.piso && !c.descanso && c.mat !== 'tierra' && c.y1 - pie > SUBIBLE && c.y1 < 14 && !(bajoLosa(c) && c.y1 > PISO2 - 0.4)) caja(c.x0, c.y1, c.z0, c.x1, bajoLosa(c) ? PISO2 - 0.3 : Math.max(14, c.y1 + 1), c.z1, { soloJugador: true, invisible: true, nopiso: true }); }
  return { cajas, pisos };
}
function zonaDeMapa(x, z) { return Object.keys(ZONAS).find(id => { const q = ZONAS[id]; return x >= q.x0 && x < q.x1 && z >= q.z0 && z < q.z1; }); }
