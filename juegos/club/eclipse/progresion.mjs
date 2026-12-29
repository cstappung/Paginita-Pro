// El reloj real de medallas y asedios no cambia. Las grabaciones antiguas
// conservan tanto la duración como los pasos exactos de cada encuentro.
export const calendario = (version) => (version >= 9 ? rapido : clasico);
const rapido = { duracion: 900, mini: 300, jefe: 660 };
const clasico = { duracion: 1800, mini: 720, jefe: 1350 };
export const ronda = (t, version) => 1 + Math.floor(t / calendario(version).duracion);
export function cambioRonda(j) {
  const { duracion } = calendario(j.version);
  return Math.ceil((duracion - (j.t % duracion)) / 30);
}
export function dificultad(t, riesgo = 0, expedicion = false, version = 7) {
  // Durante las tres primeras rondas entran primero los grupos pequeños,
  // luego los velocistas y por último el caudal completo de refuerzos.
  const apertura = version >= 10 ? Math.min(1, t / 2700) : 1;
  // Solo después de la primera ronda. El refuerzo se incorpora de forma
  // continua durante las dos siguientes y se conserva en cada ciclo.
  const refuerzo = version >= 11 ? Math.max(0, Math.min(1, (t - 900) / 1800)) : 0;
  const minutos = t / calendario(version).duracion;
  const pasadas = ronda(t, version) - 1;
  const veterania = Math.max(0, pasadas - 7);
  const ritmo = Math.min(1, t / 15000);
  // La velocidad se aproxima a un máximo esquivable. Vida y golpe siguen
  // creciendo incluso cuando la pantalla ya está llena.
  const presion = expedicion ? pasadas + riesgo * 2 : 0;
  // Los primeros 10 s permiten orientarse. La presión crece durante
  // el primer minuto y vuelve a aumentar con cada ronda del modo infinito.
  const empuje = version >= 8 ? Math.min(1, Math.max(0, (t - 300) / 1500)) + pasadas / (pasadas + 6) : 0;
  return {
    ritmo,
    velocidad:
      (1 + 0.08 * refuerzo) *
      (0.75 + 0.25 * apertura) *
      (1 + 0.09 * empuje + (0.2 * presion) / (presion + 24)),
    densidad:
      (1 + 0.2 * refuerzo) *
      (0.2 + 0.8 * apertura) *
      ((version >= 8 ? 1.32 : 1) + 0.18 * empuje + (0.9 * presion) / (presion + 14)),
    resistencia:
      (1 + 0.25 * refuerzo) *
      (0.65 + 0.35 * apertura) *
      (1 + 0.14 * empuje + 1.1 * ritmo + 0.08 * veterania + 0.0009 * veterania * veterania) *
      (1 + 0.12 * riesgo),
    golpe:
      (1 + 0.18 * refuerzo) *
      (0.55 + 0.45 * apertura) *
      (1 + 0.13 * empuje + 0.12 * Math.min(7, minutos) + 0.028 * veterania) *
      (1 + 0.08 * riesgo),
  };
}
export function metaNivel(n) {
  // Evitar que el coste cuadrático convierta las últimas subidas en horas de espera.
  const base = Math.min(60, n);
  return 3 + base * 3 + Math.floor(Math.max(0, base - 7) ** 2 * 0.49) + Math.max(0, n - 60) * 18;
}
export const tasaCritica = (j) => 7 + 10 * j.mod[8] + (j.efectosDe.s4 ? 6 : 0) + (j.efectosDe.era49 ? 35 : 0);
export function multiplicadorCritico(porcentaje, azar, cataclismo) {
  const grados = Math.floor(porcentaje / 100) + (azar * 100 < porcentaje % 100 ? 1 : 0);
  return 1 + grados * (cataclismo ? 2 : 1);
}
// El número de impactos se conserva como potencia si coinciden más
// emisores que los que se pueden distinguir visualmente.
const grupos = { 2: 16, 10: 16, 14: 20, 15: 12 };
export const emisores = (j, k) => Math.min(j.mod[k], grupos[k]);
export const fuerzaEmisor = (j, k) => j.mod[k] / Math.max(1, emisores(j, k));
export function beneficio(j, k, texto) {
  const n = j.mod[k];
  if (k === 8 && tasaCritica(j) >= 100) return '+10 puntos de crítico. Cada 100% añade otro grado de daño.';
  if (k === 9 && n >= 5) return '+1 PV al curarte cada 3 bajas.';
  if (k === 13 && n + (j.efectosDe.era107 ? 10 : 0) >= 97)
    return '+1% de daño por suerte que supera el 100%.';
  if (k === 5 && n >= 14) return 'Amplía la atracción y añade un 5% de experiencia de gemas.';
  if (k === 1 && n >= 10) return '+16% de cadencia extra convertida en daño de todos los ataques.';
  if (k === 3 && n >= 5) return '+12% de daño en movimiento en lugar de más velocidad.';
  if (k === 11 && n >= 12) return '+18% de daño en lugar de más radio.';
  if (k === 7 && n >= 10) return '+20% de daño con el poder cargado.';
  if (k in grupos && n >= grupos[k]) return '+1 emisor agrupado. Suma su daño al resto.';
  return texto;
}

// Desde la versión 8 la primera mejora se gana pronto. El coste adicional
// crece sobre todo al inicio, cuando ya hay muchas gemas y pocas armas.
export function costeNivel(n) {
  if (n === 1) return 12;
  if (n === 2) return 40;
  return metaNivel(n) + Math.round(16 * Math.min(16, n) + Math.max(0, 32 - 3 * n) + 2 * Math.max(0, n - 16));
}
export function intervaloNivel(j) {
  if (j.version < 8) return 120;
  if (j.nivel === 1) return 210;
  // Incluso un imán de pantalla completa deja tiempo para usar la mejora.
  const base = j.nivel === 2 ? 165 : 270 + Math.min(90, (j.nivel - 2) * 6);
  // El excedente se conserva y permite adelantar la próxima elección.
  const reserva = Math.max(0, j.xp / j.meta - 1);
  return Math.max(120, base - Math.floor((base - 120) * Math.min(1, reserva)));
}
