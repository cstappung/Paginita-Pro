/* Cuentas de la retención y cómo se escriben. Sin pantalla, para poder probarlas solas. */
export const one = (n) => n.toFixed(n >= 10 ? 0 : 1).replace('.', ',').replace(/,0$/, '');
export const percent = (n) => `${one(n)} %`;
/** Segundos como 0:32. */
export const clock = (s) => { const n = Math.round(s); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };

/** Qué fracción sigue mirando en un punto del video (0 a 1). */
export function stillAt(curve, x) {
  const i = curve.findLastIndex((p) => p[0] <= x);
  if (i < 0) return curve[0][1];
  const [a, b] = [curve[i], curve[i + 1]];
  return b ? a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]) : a[1];
}
/** El tramo en que se va más gente, sin contar el comienzo: ahí se va siempre. */
export function worstDrop(curve, start = 0.1) {
  let worst = null;
  for (let i = 0; i < curve.length; i++) {
    if (curve[i][0] < start) continue;
    const j = curve.findIndex((p) => p[0] >= curve[i][0] + 0.05);
    if (j < 0) break;
    const lost = curve[i][1] - curve[j][1];
    if (lost > 0.03 && (!worst || lost > worst.lost)) worst = { from: curve[i][0], to: curve[j][0], lost };
  }
  return worst;
}
