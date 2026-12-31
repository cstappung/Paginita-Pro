// El guion de un video vertical, puro (tests/hero-video.test.cjs): qué tramo de la canción se muestra y qué se ve y
// se oye en cada instante. Todo en segundos; `v` es el segundo del video y `ini + v` el de la canción.

export const DURACIONES = [15, 30, 45, 60, 90, 0]; // 0 = la canción completa
const ENTRADA = 1.6; // desde el principio: la autopista sube antes del segundo 0
const ANTES = 0.8; // desde una sección: un respiro antes de su primera nota
const COLA = 1.2; // la canción completa: lo que sigue a la última nota antes del cierre
export const CIERRE = 3.6; // la tarjeta del final

// El tramo de `dur` segundos con más que mirar: el que más notas trae (un acorde vale más, y en un solo o en una frase
// de Star Power, más todavía). Parte siempre en una sección del chart; sin secciones, cada dos segundos.
export function mejorTramo({ notas, secciones = [], fin, dur }) {
  const tope = Math.max(0, fin - dur);
  if (!dur || tope <= 0 || !notas.length) return 0;
  const vale = notas.map((n) => 1 + (n.frets & (n.frets - 1) ? 0.5 : 0) + (n.solo >= 0 ? 0.8 : 0) + (n.sp >= 0 ? 0.3 : 0));
  const suma = [0];
  for (const x of vale) suma.push(suma[suma.length - 1] + x);
  const desde = (t) => { let a = 0, b = notas.length; while (a < b) { const m = (a + b) >> 1; if (notas[m].time < t) a = m + 1; else b = m; } return a; };
  let cand = secciones.map((s) => s.time).filter((t) => t >= 0 && t <= tope);
  if (cand.length < 3) for (let t = 0; t <= tope; t += 2) cand.push(t);
  cand = [...new Set(cand)].sort((a, b) => a - b);
  let mejor = 0, puntos = -1;
  for (const t of cand) {
    const p = suma[desde(t + dur - CIERRE)] - suma[desde(t)];
    if (p > puntos + 1e-9) { puntos = p; mejor = t; }
  }
  return mejor;
}

// `desde`: el segundo de la canción donde parte (0 = el principio); `dur` 0 = completa
export function guion({ desde = 0, dur = 0, fin }) {
  const todo = fin + ENTRADA + COLA + CIERRE;
  if (!dur || dur >= todo) return { ini: -ENTRADA, total: todo, intro: true };
  const intro = desde < ANTES;
  return { ini: intro ? -ENTRADA : Math.min(desde - ANTES, fin + COLA + CIERRE - dur), total: dur, intro };
}

const lim = (x) => Math.max(0, Math.min(1, x));
// Cuánto se ve el cierre (0 a 1) en el segundo `v`
export const cierreEn = (g, v) => { const k = lim((v - (g.total - CIERRE)) / 0.5); return k * k * (3 - 2 * k); };
// El volumen de la canción: [segundo, ganancia], por tramos rectos. Entra suave si parte a la mitad y se apaga al final
export const volumen = (g) => [[0, g.intro ? 1 : 0], [g.intro ? 0.01 : 0.35, 1], [g.total - 2, 1], [g.total - 0.05, 0]];

export function nombreArchivo(artista, cancion) {
  const limpia = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  return ['pro-hero', limpia(artista), limpia(cancion)].filter(Boolean).join('-') + '.mp4';
}
