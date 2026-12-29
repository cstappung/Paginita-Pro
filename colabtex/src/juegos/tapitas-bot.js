/* PRO TAPAGOL — el rival automático de la práctica.
 *
 * No sabe trucos: prueba tiros con la misma simulación del motor, puntúa
 * cómo queda la cancha y elige el mejor. El nivel es cuántos tiros prueba
 * y cuánto le tiembla la mano al ejecutar el elegido. */
import { TP, tpClona, tpSimula, tpRadio } from "./tapitas-motor.js";

export const TP_NIVELES = {
  facil: { n: "Fácil", prueba: 3, tiembla: 0.11, duda: 1600, fuerza: 0.6 },
  normal: { n: "Normal", prueba: 7, tiembla: 0.085, duda: 400, fuerza: 0.4 },
  dificil: { n: "Difícil", prueba: 12, tiembla: 0.08, piensa: 2 },
  experto: { n: "Experto", prueba: 80, tiembla: 0.02, piensa: 5 }
};

/* Fácil para quien viene perdiendo o recién empieza: no sale en el menú. */
export const TP_SUAVE = { prueba: 2, tiembla: 0.1, duda: 2500, fuerza: 0.8 };

/* Cómo le gusta jugar: cambia qué tiros busca, no cuánto sabe. `banda` es la
   parte de tiros que prueba por la banda, `pase` lo que valora seguir y
   `cuida` cuánto le teme a la respuesta. `gusta` es lo que se nota jugando:
   premia el tiro de su estilo, y pesa tanto como la duda del nivel. `pulso`
   empareja los cuatro: el estilo no puede pesar más que el nivel. */
export const TP_ESTILOS = [
  { d: ", que va directo al arco", banda: 0.12, pase: 40, cuida: 0.7, pulso: 0.8, gusta: r => (r.bandaP ? 0 : 0.35) },
  { d: ", que busca el pase", banda: 0.25, pase: 170, cuida: 1, pulso: 0.88, gusta: (r, sigo) => (sigo ? 0.6 : 0) },
  { d: ", que juega por la banda", banda: 0.62, pase: 60, cuida: 1, gusta: r => (r.bandaP ? 0.6 : 0) },
  { d: ", que cuida su arco", banda: 0.3, pase: 60, cuida: 1.9, pulso: 1.2, gusta: (r, sigo, m, b) => { let n = 0; for (let i = b * 6; i < b * 6 + 6; i++) if (b ? m.q[i].x > m.q[12].x : m.q[i].x < m.q[12].x) n++; return n * 0.13; } }
];
const SIN = { banda: 0.3, pase: 60, cuida: 1, gusta: () => 0 };

/* Qué tan buena queda la cancha para el bando `b` (que ataca el arco `ax`). */
function valor(m, b, sigo, E) {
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
    if (c > 0.75) v += (sigo ? (mio ? 150 : -20) : mio ? 26 : -120 * E.cuida) * (c - 0.75) * 4 * (1 - Math.min(1, ul / 900)) * (1 - Math.min(1, vl / 1300) * 0.6);
  }
  return v + (sigo ? E.pase : 0);
}

/* Un tiro con intención, sin saber si sirve: una tapa al azar que manda la
   pelota al arco, por banda o a donde caiga. */
export function tpApunta(mesa, b, azar, tope, banda = 0.3) {
  const P = mesa.q[12], ax = b === 0 ? TP.L + 30 : -30, con = mesa.con >= 0 ? mesa.con : -1;
  const n = Math.floor(azar() * 6), i = con >= 0 ? con % 6 : n, q = mesa.q[b * 6 + i], s = tpRadio(b * 6 + i) + TP.RP;
  /* Adónde se quiere mandar la pelota: al arco, directo o por banda, o a donde caiga. */
  const mod = azar(), ty = TP.W / 2 + (azar() - 0.5) * TP.ARCO * 0.8;
  const by = mod < 0.9 - banda ? ty : mod < 0.9 ? (azar() < 0.5 ? 2 * TP.RP - ty : 2 * (TP.W - TP.RP) - ty) : azar() * TP.W;
  /* Con la pelota pegada gira y le pega derecho: basta mirar hacia allá. */
  if (con >= 0) { const x = ax - q.x, y = by - q.y, l = Math.sqrt(x * x + y * y) || 1; return { i, dx: x / l, dy: y / l, f: Math.min(tope, 0.28 + azar() * 0.72) }; }
  const tx = ax - P.x, tyy = by - P.y, tl = Math.sqrt(tx * tx + tyy * tyy) || 1;
  let dx = P.x - tx / tl * s * 0.98 - q.x, dy = P.y - tyy / tl * s * 0.98 - q.y;
  const l = Math.sqrt(dx * dx + dy * dy) || 1;
  dx /= l; dy /= l;
  return { i, dx, dy, f: Math.min(tope, 0.28 + azar() * 0.72) };
}
/* Un tiro para `b`: `{i, dx, dy, f}`, con `i` de 0 a 5. `azar` da 0–1 y
   `pases` dice si un pase todavía le daría otro tiro. */
export function tpPiensa(mesa, b, nivel = "normal", azar = Math.random, tope = 1, pases = 1, estilo = -1) {
  const N = nivel === "suave" ? TP_SUAVE : TP_NIVELES[nivel] || TP_NIVELES.normal;
  const E = TP_ESTILOS[estilo] || SIN, vistos = [], pulso = E.pulso || 1;
  /* Un tiro que ni toca la pelota no cuenta entre los que prueba. */
  for (let k = 0, x = 0; k < N.prueba && x < N.prueba * 4; x++) {
    const t = tpApunta(mesa, b, azar, tope, E.banda), m = tpClona(mesa);
    const r = tpSimula(m, { ...t, i: t.i + b * 6, p: pases > 0 && tope === 1 ? 1 : 0 }), sigo = r.pase >= 0;
    /* El que juega peor elige peor, pero igual le apunta a la pelota. */
    const v = valor(m, b, sigo, E) + azar() * (N.duda || 1) - (r.toque < 0 ? 1500 : 0) + E.gusta(r, sigo, m, b) * (N.duda || 260);
    if (r.toque >= 0) k++;
    vistos.push({ v, t, m, sigo });
  }
  vistos.sort((x, y) => y.v - x.v);
  /* Los dos de arriba miran además qué le pueden contestar: de sus mejores tiros
     descartan los que le dejan el gol servido al otro. */
  if (N.piensa && vistos[0].v < 4000) for (const x of vistos.slice(0, N.piensa)) {
    if (x.sigo) { let bien = 0; for (let k = 0; k < 14; k++) { const c = tpClona(x.m), y = tpApunta(c, b, azar, 1); tpSimula(c, { ...y, i: y.i + b * 6 }); if (c.gol === b) bien += 90; } x.v += Math.min(700, bien); continue; }
    let peor = 0;
    for (let k = 0; k < 14; k++) { const c = tpClona(x.m), y = tpApunta(c, 1 - b, azar, 1); tpSimula(c, { ...y, i: y.i + (1 - b) * 6 }); if (c.gol === 1 - b) peor += 130 * E.cuida; }
    x.v -= peor;
  }
  const mejor = vistos.reduce((x, y) => (y.v > x.v ? y : x));
  const t = mejor.t, e = (azar() + azar() - 1) * N.tiembla * pulso;
  let dx = t.dx - t.dy * e, dy = t.dy + t.dx * e;
  const l = Math.sqrt(dx * dx + dy * dy);
  return { i: t.i, dx: +(dx / l).toFixed(4), dy: +(dy / l).toFixed(4), f: +Math.max(0.1, Math.min(tope, t.f * (1 + (azar() - (N.fuerza ? 0.3 : 0.5)) * (N.fuerza || N.tiembla * 2) * pulso))).toFixed(3) };
}
