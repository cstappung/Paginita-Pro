import { ronda } from './progresion.mjs';
// Tres objetos exclusivos por puesto y ronda. Los puestos conservan sus
// precios al volver, y sacan de la vitrina lo que el héroe ya lleva.
export const inicioExclusivos = 159;
export const mercaderes = [
  ['Iris del Vado', 'Traje estas piezas por el puente de la luna.'],
  ['Lin del Loto', 'Mi barca llegó antes de que despertara el río.'],
  ['Asha de la Caldera', 'Las rescaté del último barco de ceniza.'],
];
export const rondaTienda = (j) => ronda(j.t, j.version) - 1;
export const anteriores = [12, 18, 28, 42, 60];
export const precios = [6, 11, 18, 28, 38];
export const suministros = [
  ['Pan de loto', 'Recupera un 25% de vida.', 'era78', 20],
  ['Escudo de viaje', 'Gana 35 de escudo, hasta 60.', 'cota', 25],
  ['Reloj de campaña', 'Recarga tu poder y tu esquiva.', 'reloj', 30],
];
export function escaparate(j, p, total) {
  // Una pieza destacada rota por el catálogo. Se reserva la siguiente para
  // la próxima ronda y se sortean las dos acompañantes en cada puesto.
  let s = j.inicio ^ Math.imul(p.x, 73856093) ^ Math.imul(p.y, 19349663);
  const ids = Array.from({ length: total - inicioExclusivos }, (_, i) => i + inicioExclusivos);
  for (let i = ids.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const k = Math.floor(((i + 1) * s) / 4294967296);
    [ids[i], ids[k]] = [ids[k], ids[i]];
  }
  const libres = ids.filter((id) => !j.equipo.includes(id));
  if (!libres.length) return [];
  const ronda = rondaTienda(j);
  const desde = ronda % libres.length;
  const orden = libres.slice(desde).concat(libres.slice(0, desde));
  if (orden.length <= 3) return orden;
  orden.splice(1, 1);
  s ^= Math.imul(ronda + 1, 0x9e3779b9);
  for (let i = orden.length - 1; i > 1; i--) {
    s = (Math.imul(s, 22695477) + 1) >>> 0;
    const k = 1 + Math.floor((i * s) / 4294967296);
    [orden[i], orden[k]] = [orden[k], orden[i]];
  }
  return orden.slice(0, 3);
}
