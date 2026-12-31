/* Tu cuerpo: miedo, cansancio, respiración y pulso. Se calcula una vez por
   cuadro y de aquí leen la vista, el sonido y la salida: por eso el aire que
   oyes es el mismo que mueve la cámara. No decide nada de la partida. */
import { miedo as enLaCumbre } from "./nieve/partida.js";
const lim = (v, a, b) => (v < a ? a : v > b ? b : v), mz = (a, b, t) => a + (b - a) * t;

export function crea() {
  const c = { miedo: 0, fatiga: 0, F: 0, resp: 0, lado: 0, fase: 0, entra: 0, late: 0, pulso: 0, bpm: 60, latT: 0, sobre: 0, corta: 0 };
  return {
    c, reinicia() { Object.assign(c, { miedo: 0, F: 0, fase: 0, latT: 0, sobre: 0, corta: 0 }); },
    cuadro(est, j, dt, seVen, tranquilo) {
      const q = est.inq, vivo = j.vivo && !j.fuera, caza = vivo && q.est === "persigue" && !q.fuera; let m = 0;
      if (vivo && !q.fuera) {
        const recto = Math.hypot(q.x - j.x, q.z - j.z), d = Math.min(q.cerca === undefined ? 99 : q.cerca, recto * 1.6 + 1); m = Math.pow(lim((13.5 - d) / 11, 0, 1), 1.25);
        if (recto < 16 && j.dentro < 0) { const g = ((q.x - j.x) * -Math.sin(j.giro) + (q.z - j.z) * -Math.cos(j.giro)) / (recto || 1); if (g > 0.6 && seVen(est, j.x, j.z, q.x, q.z)) m = Math.max(m, 0.45) + 0.18; }
        if (q.est === "acecha") m *= 0.82; if (caza) m = Math.max(m, 0.72); if (j.dentro >= 0 && recto < 3) m = 1;
        if (q.est === "desfila" || q.est === "revista") m = m * 0.42 + (q.ve || 0) * 0.5; // en la fila lo tienes al lado todo el rato: el miedo lo pone el globo
      }
      if (est.nie && vivo) m = enLaCumbre(est, j);
      if (j.caido > 0) m = 1;
      m = lim(m, 0, 1) * (tranquilo ? 0.65 : 1); c.sube = m > c.miedo + 0.02;
      c.miedo += (m - c.miedo) * (1 - Math.exp(-dt / (m > c.miedo ? 0.45 : 2.6)));
      c.fatiga = lim(1.06 - j.aire * 1.15, 0, 1);
      const f = Math.max(c.fatiga, c.miedo * 0.82, caza ? 0.8 : 0); c.F += (f - c.F) * Math.min(1, dt * (f > c.F ? 1.8 : 0.24));
      // Respirar: cada vuelta es una entrada y una salida de aire
      c.sopla = 0; if (j.aguanta || j.caido > 0) c.fase = 0.2; else { c.fase += dt / (mz(1.75, 0.44, Math.min(1, c.F * 1.12)) * (c.entra ? 0.85 : 1.15)); if (c.fase >= 1) { c.fase = 0; c.entra ^= 1; c.sopla = 1; } }
      const o = 0.5 - 0.5 * Math.cos(c.fase * Math.PI); c.resp += ((c.entra ? o : 1 - o) - 0.5 - c.resp) * (1 - Math.exp(-dt * 14));
      const p = Math.max(c.F, c.miedo, j.aguanta ? 0.6 : 0); c.bpm = mz(56, 162, p); c.late = 0; c.latT += dt; if (c.latT > 60 / c.bpm) { c.latT = 0; c.late = 1; }
      const g = t => (t < 0 ? 0 : Math.exp(-t * 13) * Math.min(1, t * 40)); c.pulso = (g(c.latT) + 0.6 * g(c.latT - 0.17)) * lim((p - 0.3) / 0.6, 0, 1); c.fuerza = p;
      return c;
    },
  };
}
