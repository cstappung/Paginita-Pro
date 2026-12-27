// El mapa que se está jugando. Los datos de cada uno viven en mapas/<id>.js;
// aquí se elige uno, UNA vez y antes de construir nada, y los demás módulos lo
// leen de estas mismas variables (los `export let` de un módulo se ven al día).
// Sin elegir nada, es El Nidal: así lo toman los tests viejos.
import * as nidal from './mapas/nidal.js';
import * as balneario from './mapas/balneario.js';
export { BEBIDAS, COSTO_CAJA, COSTO_PRENSA, COSTO_TRAMPA, TAM, SUBIBLE, cajaDe } from './mapas/comun.js';

export const MAPAS = { nidal, balneario };
export let ID, NOMBRE, ZONA0, TABLA, BOTON, LIMITES, INICIO, ZONAS, PUERTAS, REJAS, VENTANAS, BROTES, PARED, MAQUINAS, CAJAS, PRENSA, LUZ, MESA, TRAMPAS,
  CALENTADORES, NIDOS, PIEZAS, FRASCOS, RELOJES, DIALES, GRANINCUBADORA, GALLINITAS, NOTAS, VELETA, SILO, COSAS, LAMPARAS, construye,
  // Solo del balneario: en El Nidal quedan vacías.
  LENTES, FARO, SIRENA, CANONES, GARRA, CHALECO, MUNICION, BOTELLAS, CAMPANAS, ARPON, PARARRAYOS, BANCO, JEFE, SUELO0, TECHO0, NIVELES, MAXBEBIDAS;

export function usaMapa(id) {
  const m = MAPAS[id] || nidal;
  ({ ID, NOMBRE, ZONA0, TABLA, BOTON, LIMITES, INICIO, ZONAS, PUERTAS, REJAS, VENTANAS, BROTES, PARED, MAQUINAS, CAJAS, PRENSA, LUZ, MESA = null, TRAMPAS,
    CALENTADORES = [], NIDOS = [], PIEZAS = null, FRASCOS = [], RELOJES = [], DIALES = [], GRANINCUBADORA = null, GALLINITAS = [], NOTAS = [], VELETA = null, SILO = null, COSAS, LAMPARAS, construye,
    LENTES = [], FARO = null, SIRENA = null, CANONES = [], GARRA = null, CHALECO = null, MUNICION = null, BOTELLAS = [], CAMPANAS = [], ARPON = null, PARARRAYOS = null, BANCO = null, JEFE = GRANINCUBADORA && { x: GRANINCUBADORA.x, z: GRANINCUBADORA.z + 4.6, y: 0 },
    SUELO0 = -0.1, TECHO0 = 9, NIVELES = 1, MAXBEBIDAS = 4 } = m);
  return ID;
}
usaMapa('nidal');

export function zonaDe(x, z) {
  for (const id in ZONAS) { const q = ZONAS[id]; if (x >= q.x0 && x < q.x1 && z >= q.z0 && z < q.z1) return id; }
  return null;
}
// Una zona vive si es la de partida o se abrió una puerta hacia ella.
export function zonasActivas(abiertas) {
  const s = new Set([ZONA0]);
  for (let vuelta = 0; vuelta < 20; vuelta++) for (const p of PUERTAS) if (abiertas.has(p.id)) { if (s.has(p.une[0])) s.add(p.une[1]); if (s.has(p.une[1])) s.add(p.une[0]); }
  return s;
}
