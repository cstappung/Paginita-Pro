/* Fútbol Tapitas — el rival automático de la práctica.
 *
 * No sabe trucos: prueba tiros con la misma simulación del motor, puntúa
 * cómo queda la cancha y elige el mejor. El nivel es cuántos tiros prueba
 * y cuánto le tiembla la mano al ejecutar el elegido. */
import { TP, tpClona, tpSimula, tpRadio } from "./tapitas-motor.js";

export const TP_NIVELES = {
  facil: { n: "Fácil", prueba: 9, tiembla: 0.15 },
  normal: { n: "Normal", prueba: 45, tiembla: 0.045 },
  dificil: { n: "Difícil", prueba: 130, tiembla: 0.012, piensa: 1 }
};

/* Qué tan buena queda la cancha para el bando `b` (que ataca el arco `ax`). */
function valor(m, b) {
  if (m.gol >= 0) return m.gol === b ? 5000 : -5000;
  const P = m.q[12], ax = b === 0 ? TP.L : 0, dx = 1 - Math.abs(ax - P.x) / TP.L;
  let v = dx * 420 - Math.abs(P.y - TP.W / 2) * 0.12;
  /* Quién tiene un tiro limpio desde ahí: una tapa detrás de la pelota,
     mirando al arco contrario. El rival es el que juega después. */
  for (let i = 0; i < 12; i++) {
    const mio = (i < 6 ? 0 : 1) === b, q = m.q[i], gx = mio ? ax : TP.L - ax;
    const ux = P.x - q.x, uy = P.y - q.y, ul = Math.sqrt(ux * ux + uy * uy) || 1;
    const vx = gx - P.x, vy = TP.W / 2 - P.y, vl = Math.sqrt(vx * vx + vy * vy) || 1;
    const c = (ux * vx + uy * vy) / (ul * vl);
    if (c > 0.75) v += (mio ? 26 : -120) * (c - 0.75) * 4 * (1 - Math.min(1, ul / 900)) * (1 - Math.min(1, vl / 1300) * 0.6);
  }
  return v;
}

/* Un tiro con intención, sin saber si sirve: una tapa al azar que manda la
   pelota al arco, por banda o a donde caiga. */
function apunta(mesa, b, azar, tope) {
  const P = mesa.q[12], ax = b === 0 ? TP.L + 30 : -30;
  const i = Math.floor(azar() * 6), q = mesa.q[b * 6 + i], s = tpRadio(b * 6 + i) + TP.RP;
  /* Adónde se quiere mandar la pelota: al arco, directo o por banda, o a donde caiga. */
  const mod = azar(), ty = TP.W / 2 + (azar() - 0.5) * TP.ARCO * 0.8;
  const by = mod < 0.6 ? ty : mod < 0.9 ? (azar() < 0.5 ? 2 * TP.RP - ty : 2 * (TP.W - TP.RP) - ty) : azar() * TP.W;
  const tx = ax - P.x, tyy = by - P.y, tl = Math.sqrt(tx * tx + tyy * tyy) || 1;
  let dx = P.x - tx / tl * s * 0.98 - q.x, dy = P.y - tyy / tl * s * 0.98 - q.y;
  const l = Math.sqrt(dx * dx + dy * dy) || 1;
  dx /= l; dy /= l;
  return { i, dx, dy, f: Math.min(tope, 0.28 + azar() * 0.72) };
}
/* Un tiro para `b`: `{i, dx, dy, f}`, con `i` de 0 a 5. `azar` da 0–1. */
export function tpPiensa(mesa, b, nivel = "normal", azar = Math.random, tope = 1) {
  const N = TP_NIVELES[nivel] || TP_NIVELES.normal;
  const vistos = [];
  for (let k = 0; k < N.prueba; k++) {
    const t = apunta(mesa, b, azar, tope), m = tpClona(mesa);
    tpSimula(m, { ...t, i: t.i + b * 6 });
    const v = valor(m, b) + azar();
    vistos.push({ v, t, m });
  }
  vistos.sort((x, y) => y.v - x.v);
  /* El difícil mira además qué le pueden contestar: de sus mejores tiros
     descarta los que le dejan el gol servido al otro. */
  if (N.piensa && vistos[0].v < 4000) for (const x of vistos.slice(0, 6)) {
    let peor = 0;
    for (let k = 0; k < 14; k++) { const c = tpClona(x.m), y = apunta(c, 1 - b, azar, 1); tpSimula(c, { ...y, i: y.i + (1 - b) * 6 }); if (c.gol === 1 - b) peor += 130; }
    x.v -= peor;
  }
  const mejor = vistos.reduce((x, y) => (y.v > x.v ? y : x));
  const t = mejor.t, e = (azar() + azar() - 1) * N.tiembla;
  let dx = t.dx - t.dy * e, dy = t.dy + t.dx * e;
  const l = Math.sqrt(dx * dx + dy * dy);
  return { i: t.i, dx: +(dx / l).toFixed(4), dy: +(dy / l).toFixed(4), f: +Math.max(0.1, Math.min(tope, t.f * (1 + (azar() - 0.5) * N.tiembla * 2))).toFixed(3) };
}
