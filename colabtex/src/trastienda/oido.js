/* Por dónde te llega un ruido: baja por el campo de distancias, desde donde
   sonó hacia ti, hasta la primera esquina que ves. Si caminas siempre hacia
   donde suena, llegas (lo comprueba tests/trastienda.test.cjs). */
import M from "../../../juegos/trastienda/motor/mapa.js";

const { CEL, N } = M;

export function porDonde(est, mapa, j, c, x, z) { // `c`: tus oídos
  const recto = Math.hypot(x - c.x, z - c.z); if (recto < 0.6 || !j || !j.dist || M.ve(mapa.s, c.x, c.z, x, z)) return { x, z, d: recto, tapa: 0 };
  let k = M.cerca(est.libreInq, Math.floor(x / CEL), Math.floor(z / CEL), 6); if (k < 0 || j.dist[k] < 0) return { x, z, d: recto * 1.4, tapa: 1 };
  const d = j.dist[k] * CEL; let tapa = 0.35, px = x, pz = z;
  for (let n = 0; n < 700; n++) {
    let m = k, md = j.dist[k]; const i = k % N, q = (k / N) | 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const h = (q + b) * N + i + a, v = j.dist[h]; if (v >= 0 && v < md) { md = v; m = h; } } if (m === k) break; k = m;
    px = (k % N + 0.5) * CEL; pz = (((k / N) | 0) + 0.5) * CEL; if (md * CEL < 1.6) break; // Pegado a una esquina no hay «primera que ves»: sin este corte bajaba hasta ti y sonaba dentro de tu cabeza
    if (n % 4 === 0 || md * CEL < 4) { for (let u = 0; u < est.puertas.length; u++) if (!est.puertas[u].ab) { const p = mapa.puertas[u]; if (Math.abs(p.x - px) < 0.5 && Math.abs(p.z - pz) < 0.5) tapa = 0.8; } if (M.ve(mapa.s, c.x, c.z, px, pz)) break; }
  }
  return { x: px, z: pz, d: Math.max(d, recto), tapa };
}
