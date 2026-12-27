/* La cumbre en la partida: qué se avisa con cada suceso y a quién mueve el
   compañero. main.js pregunta por aquí en el nivel 7, como con fondo/partida.js. */
import Nieve from "../../../../juegos/trastienda/motor/nieve.js";
export const compañero = (est, k, habil, lider) => Nieve.robot(est, k, habil, lider);

export function suceso(e, est, A, h) {
  if (e[0] !== "hace" && e[0] !== "pasa") return false;
  const j = est.jug[h.ojos], o = est.nie;
  if (e[0] === "hace") {
    const [, k, que] = e, mio = k === est.yo;
    if (que === "entra") { if (mio) { h.sacude(0.12); if (h.una("entra", 3)) h.aviso(A.entra, 4.5); } else h.aviso(`${h.quien(k)} ${A.otro}.`, 3); }
    else if (que === "helada" && mio) h.aviso(A.helada, 3.5);
    return true;
  }
  const [, que, a, x, z] = e;
  if (que === "modo") {
    if (a === "aviso") { h.aviso(o.n < 2 ? `${A.viene} ${A.canto}` : A.viene, 5); h.sacude(0.2); }
    else if (a === "blanco") h.sacude(0.35);
    else if (a === "calma") h.visto.pasa = est.t + 3.4; // se dice cuando ya se ve
    else if (a === "cima") h.aviso(A.cima, 5);
  } else if (que === "molesta") { if (Math.hypot(x - j.x, z - j.z) < 9 && h.una("molesta", 4)) h.aviso(j.linterna ? A.luz : j.modo === 3 ? A.corre : A.molesta, 3); }
  else if (que === "toma") h.sacude(h.sustos ? 1 : 0.4);
  else if (que === "vuelve") { if (a === est.yo) h.vuelve(e[5]); }
  return true;
}

let reloj = 0;
export function mira(est, dt, A, h) { // lo que hay que decir en el momento justo
  if ((reloj -= dt) > 0) return; reloj = 0.2; const j = est.jug[est.yo], o = est.nie; if (!j || !j.vivo || j.fuera || j.caido > 0) return;
  if (h.visto.pasa && est.t > h.visto.pasa) { h.visto.pasa = 0; h.aviso(o.n === 1 && h.una("detras", 1) ? `${A.pasa} ${A.detras}` : A.pasa, 3); return; }
  if (j.bajo >= 0 && j.vis > 0.3 && !h.visto.mira) { h.visto.mira = 1; h.aviso(A.mira, 2.2); } else if (j.vis < 0.05) h.visto.mira = 0;
  if (j.frio > 0.55 && h.una("frio", 3)) h.aviso(A.frio, 3);
}

// Cuánto miedo da estar aquí, de 0 a 1: nunca llega a cero. Lo usa cuerpo.js para el pulso y el aire.
export function miedo(est, j) {
  const o = est.nie; let m = 0.10 + 0.02 * o.n; for (const a of o.aves) { const d = Math.hypot(a.x - j.x, a.z - j.z); if (d < 5) m = Math.max(m, 0.12 + 0.20 * (1 - d / 5) + a.alerta * 0.4); }
  if (o.modo === "aviso") m = Math.max(m, 0.34); if (o.modo === "blanco") m = Math.max(m, j.bajo >= 0 ? 0.30 : 0.46 + 0.36 * j.frio); if (j.bajo >= 0) m = Math.max(m, Math.min(0.5, 0.2 + j.bajoT * 0.05) + 0.4 * j.vis); if (o.modo === "cima") m = Math.max(m, 0.36 + 0.5 * o.cierra); return m;
}
