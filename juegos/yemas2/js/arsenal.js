// El arsenal de Yemas 2: solo números, sin Three ni DOM (los tests lo cargan
// desde Node). Los modelos, las animaciones y los sonidos viven en ../armas/
// y se piden por este mismo id: el trato está escrito en ../ARMAS.md.
//
// `n` es el número que viaja por la red: no se reordena ni se reutiliza.
// Tiempos en segundos, distancias en metros, dispersión en radianes.
//   modo: 'auto' | 'semi' | 'rafaga' | 'bomba' | 'cerrojo'
//   recarga: con bala en la recámara; vacia: cargador en cero.
//   porCartucho: se carga de a uno; entonces `recarga` es lo que tarda cada
//   cartucho, y `inicio`/`fin` lo de antes y después.
export const ARSENAL = {
  cascarita: {
    n: 1, nombre: 'Cascarita', clase: 'pistola', modo: 'semi',
    danio: 40, cabeza: 2.5, perdigones: 1, cadencia: 0.14, cargador: 8, reserva: 80,
    recarga: 1.5, vacia: 1.8, sacar: 0.45, guardar: 0.25,
    dispersion: 0.02, apuntada: 0.004, alcance: 60, retroceso: 0.018, apuntar: 0.18, fov: 60,
    mejorada: { nombre: 'Cáscara y Clara', danio: 900, cargador: 12, reserva: 96, radio: 2.2 },
  },
  codorniz: {
    n: 2, nombre: 'Codorniz', clase: 'pistola', modo: 'semi',
    danio: 260, cabeza: 2.5, perdigones: 1, cadencia: 0.34, cargador: 6, reserva: 60,
    recarga: 2.4, vacia: 2.6, sacar: 0.5, guardar: 0.3,
    dispersion: 0.022, apuntada: 0.003, alcance: 80, retroceso: 0.05, apuntar: 0.22, fov: 55,
    mejorada: { nombre: 'Codorniz Real', danio: 900, cargador: 12, reserva: 96 },
  },
  batidora: {
    n: 3, nombre: 'Batidora', clase: 'subfusil', modo: 'auto',
    danio: 85, cabeza: 2, perdigones: 1, cadencia: 0.075, cargador: 32, reserva: 192,
    recarga: 1.9, vacia: 2.4, sacar: 0.5, guardar: 0.3,
    dispersion: 0.032, apuntada: 0.009, alcance: 45, retroceso: 0.012, apuntar: 0.2, fov: 60,
    mejorada: { nombre: 'Batidora de Varillas', danio: 190, cargador: 50, reserva: 300 },
  },
  merengue: {
    n: 4, nombre: 'Merengue', clase: 'subfusil', modo: 'auto',
    danio: 80, cabeza: 2, perdigones: 1, cadencia: 0.055, cargador: 40, reserva: 200,
    recarga: 2.1, vacia: 2.5, sacar: 0.45, guardar: 0.3,
    dispersion: 0.036, apuntada: 0.011, alcance: 40, retroceso: 0.010, apuntar: 0.18, fov: 60,
    mejorada: { nombre: 'Punto de Nieve', danio: 160, cargador: 64, reserva: 384 },
  },
  omelet: {
    n: 5, nombre: 'Omelet', clase: 'fusil', modo: 'auto',
    danio: 130, cabeza: 2.2, perdigones: 1, cadencia: 0.095, cargador: 30, reserva: 210,
    recarga: 2.1, vacia: 2.7, sacar: 0.65, guardar: 0.35,
    dispersion: 0.03, apuntada: 0.004, alcance: 90, retroceso: 0.016, apuntar: 0.25, fov: 50,
    mejorada: { nombre: 'Omelet Surprise', danio: 290, cargador: 45, reserva: 315 },
  },
  benedictina: {
    n: 6, nombre: 'Benedictina', clase: 'fusil', modo: 'rafaga', rafaga: 3, pausa: 0.24,
    danio: 170, cabeza: 2.4, perdigones: 1, cadencia: 0.06, cargador: 30, reserva: 180,
    recarga: 2.2, vacia: 2.8, sacar: 0.65, guardar: 0.35,
    dispersion: 0.028, apuntada: 0.003, alcance: 100, retroceso: 0.015, apuntar: 0.25, fov: 45,
    mejorada: { nombre: 'Salsa Holandesa', danio: 380, cargador: 45, reserva: 270 },
  },
  revuelta: {
    n: 7, nombre: 'Revuelta', clase: 'escopeta', modo: 'bomba',
    danio: 75, cabeza: 1.4, perdigones: 8, cadencia: 0.75, cargador: 7, reserva: 56,
    porCartucho: true, inicio: 0.45, recarga: 0.48, fin: 0.55, vacia: 0.48, sacar: 0.65, guardar: 0.35,
    dispersion: 0.075, apuntada: 0.055, alcance: 22, retroceso: 0.055, apuntar: 0.24, fov: 62,
    mejorada: { nombre: 'Todo Revuelto', danio: 190, cargador: 10, reserva: 80 },
  },
  docena: {
    n: 8, nombre: 'Docena', clase: 'ametralladora', modo: 'auto',
    danio: 150, cabeza: 2, perdigones: 1, cadencia: 0.088, cargador: 100, reserva: 400,
    recarga: 4.6, vacia: 5.2, sacar: 1, guardar: 0.55, lenta: 0.88,
    dispersion: 0.045, apuntada: 0.008, alcance: 90, retroceso: 0.017, apuntar: 0.38, fov: 55,
    mejorada: { nombre: 'Docena de Fraile', danio: 330, cargador: 130, reserva: 650 },
  },
  poche: {
    n: 9, nombre: 'Poché', clase: 'precision', modo: 'cerrojo', optica: true,
    danio: 900, cabeza: 4, perdigones: 1, cadencia: 1.15, cargador: 5, reserva: 50, atraviesa: 5,
    recarga: 2.7, vacia: 3.3, sacar: 0.8, guardar: 0.4,
    dispersion: 0.08, apuntada: 0, alcance: 200, retroceso: 0.08, apuntar: 0.32, fov: 22,
    mejorada: { nombre: 'Escalfado Perfecto', danio: 3200, cargador: 8, reserva: 80, atraviesa: 12 },
  },
  volcan: {
    n: 10, nombre: 'Volcán', clase: 'lanzador', modo: 'semi', proyectil: 'cohete',
    danio: 1200, cabeza: 1, perdigones: 1, cadencia: 0.9, cargador: 2, reserva: 20,
    recarga: 3.2, vacia: 3.6, sacar: 0.9, guardar: 0.5, lenta: 0.9,
    dispersion: 0.012, apuntada: 0.002, alcance: 120, retroceso: 0.07, apuntar: 0.35, fov: 50,
    velocidad: 34, radio: 4.5,
    mejorada: { nombre: 'Volcán de Yema', danio: 3600, cargador: 4, reserva: 40, radio: 6 },
  },
  fotonica: {
    n: 11, nombre: 'Fotónica', clase: 'maravilla', modo: 'semi', proyectil: 'plasma',
    danio: 1300, cabeza: 1, perdigones: 1, cadencia: 0.2, cargador: 20, reserva: 160,
    recarga: 2.6, vacia: 2.9, sacar: 0.6, guardar: 0.35,
    dispersion: 0.012, apuntada: 0.002, alcance: 90, retroceso: 0.022, apuntar: 0.22, fov: 58,
    velocidad: 52, radio: 2.4,
    mejorada: { nombre: 'Fotónica Solar', danio: 2600, cargador: 40, reserva: 200, radio: 3 },
  },
  // La maravilla del mapa: se arma con tres piezas. Una bocina que canta el
  // amanecer: la onda trisa todas las cáscaras del cono, sin tope de ronda.
  alborada: {
    n: 12, nombre: 'Alborada', clase: 'maravilla', modo: 'semi', proyectil: 'onda',
    danio: Infinity, cabeza: 1, perdigones: 1, cadencia: 1.3, cargador: 2, reserva: 12,
    recarga: 3.4, vacia: 3.4, sacar: 0.95, guardar: 0.5, lenta: 0.92,
    dispersion: 0, apuntada: 0, alcance: 15, cono: 0.5, retroceso: 0.09, apuntar: 0.3, fov: 65,
    mejorada: { nombre: 'Alborada Eterna', cargador: 4, reserva: 24, alcance: 20 },
  },
  sarten: {
    n: 13, nombre: 'Sartén', clase: 'cuerpo', modo: 'semi',
    danio: 150, cabeza: 1, cadencia: 0.75, golpe: 0.16, alcance: 2.1, sacar: 0.4, guardar: 0.2,
  },
  // Las dos maravillas del balneario. La Burbujera sale de la caja: encierra a
  // los que toca en burbujas que los suben y revientan (`encierra`: cuántos).
  burbujera: {
    n: 14, nombre: 'Burbujera', clase: 'maravilla', modo: 'semi', proyectil: 'burbuja',
    danio: 1500, cabeza: 1, perdigones: 1, cadencia: 0.55, cargador: 6, reserva: 42,
    recarga: 2.7, vacia: 2.7, sacar: 0.7, guardar: 0.4,
    dispersion: 0.012, apuntada: 0.002, alcance: 45, retroceso: 0.02, apuntar: 0.25, fov: 60,
    velocidad: 19, radio: 2.3, encierra: 3,
    mejorada: { nombre: 'Baño de Espuma', danio: 3800, cargador: 10, reserva: 80, radio: 3.4, encierra: 6 },
  },
  // La Centella se gana con la misión secreta. El rayo salta de uno a otro
  // (`cadena`: a cuántos, `salto`: metros) y, clavada en el suelo, sigue dando.
  centella: {
    n: 15, nombre: 'Centella', clase: 'maravilla', modo: 'semi', proyectil: 'arpon',
    danio: Infinity, cabeza: 1, perdigones: 1, cadencia: 1.05, cargador: 4, reserva: 28,
    recarga: 3.1, vacia: 3.1, sacar: 0.9, guardar: 0.5, lenta: 0.94,
    dispersion: 0, apuntada: 0, alcance: 90, retroceso: 0.07, apuntar: 0.3, fov: 55,
    velocidad: 62, radio: 3.2, cadena: 6, salto: 6.5,
    mejorada: { nombre: 'Ira de Neptuno', cargador: 8, reserva: 56, radio: 5, cadena: 12, salto: 8 },
  },
};

// Lo que se lanza. `mecha` corre desde que se tira.
export const LANZABLES = {
  duro: { n: 20, nombre: 'Huevo duro', lleva: 4, danio: 460, radio: 5, mecha: 1.7, lanzar: 0.55 },
  // La gallina de cuerda: camina, cacarea y se lleva a todos los zombis.
  gallina: { n: 21, nombre: 'Gallina de cuerda', lleva: 3, danio: 2500, radio: 6, mecha: 7.5, lanzar: 0.9 },
};

export const PORNUM = Object.fromEntries(
  [...Object.entries(ARSENAL), ...Object.entries(LANZABLES)].map(([id, a]) => [a.n, id]));



// Lo que hace de más cada pasada por la Prensa (la 2 y la 3, solo en el balneario).
export const NIVEL = [null, null, { danio: 1.7, reserva: 1.25, sello: ' II' }, { danio: 2.7, reserva: 1.5, sello: ' III' }];
/** Los números de un arma. `mejorada`: 0/false tal cual sale, 1/true prensada, 2 y 3 prensada otra vez. */
export function datos(id, mejorada = false) {
  const a = ARSENAL[id];
  if (!a) return null;
  if (!mejorada || !a.mejorada) return { ...a, id, pap: false };
  const d = { ...a, ...a.mejorada, id, pap: true }, n = NIVEL[+mejorada];
  if (n) { d.pap = +mejorada; d.nombre += n.sello; if (Number.isFinite(d.danio)) d.danio = Math.round(d.danio * n.danio); d.reserva = Math.round(d.reserva * n.reserva); }
  return d;
}
