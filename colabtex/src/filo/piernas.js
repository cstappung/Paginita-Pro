/* FILO, combate: las piernas de Centella en primera persona (Combate). Se ven
   cuando de verdad se verían: al deslizarse, en la barrida que rompe la guardia
   y al pisar a un rival desde el aire. El resto del tiempo no se dibujan. */
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
/* Cada pose: tobillo, rodilla y cadera, derecha e izquierda, y cuánto levanta la punta del pie. */
const pose = (...v) => v.map(p => V(...p));
const SENTADA = pose([.165, -.385, -1.06], [.215, -.415, -.66], [.13, -.56, -.27], [-.060, -.425, -.92], [-.215, -.345, -.54], [-.13, -.52, -.22]);
const PATADA = pose([.030, -.200, -1.14], [.140, -.310, -.75], [.13, -.48, -.34], [-.100, -.480, -.74], [-.215, -.300, -.44], [-.13, -.52, -.12]);
const PISA = pose([.120, -.440, -.80], [.170, -.330, -.41], [.13, -.60, -.10], [-.110, -.470, -.70], [-.175, -.330, -.33], [-.13, -.60, -.02]);

/* Deja los triángulos de las piernas al final del índice, para no dibujarlos cuando no se ven. */
export function aparta(g, desde) {
  if (g.userData.cuerpo) return; const I = g.index.array, h = g.attributes.hueso.array, a = [], b = [];
  for (let i = 0; i < I.length; i += 3) (h[I[i] * 4] >= desde ? b : a).push(I[i], I[i + 1], I[i + 2]);
  I.set(a); I.set(b, a.length); g.index.needsUpdate = true; g.userData.cuerpo = a.length;
}

export function crea(M, H) {
  const n = k => M.huesos.findIndex(h => h.n === k), IX = ['D', 'I'].map(c => [n('bota' + c), n('cana' + c), n('muslo' + c)]), P = SENTADA.map(p => p.clone()), a = V(), x = V(), y = V(), z = V(), f = V(), J = new THREE.Matrix4();
  for (const g of [M.cerca, M.lejos]) aparta(g, Math.min(...IX.flat()));
  let bajo = 0, patada = 9, pisa = 9, reloj = 0, vista = false;
  /* Un hueso de `o` hacia `d`, con el frente (−z) lo más cerca de `f`. */
  const hueso = (i, o, d, gira = 0) => { y.subVectors(d, o).normalize(); z.copy(f).addScaledVector(y, -f.dot(y)).normalize().negate(); x.crossVectors(y, z); H[i].makeBasis(x, y, z).setPosition(o); if (gira) H[i].multiply(J.makeRotationX(gira)); const p = M.huesos[i].p; H[i].multiply(J.makeTranslation(-p[0], -p[1], -p[2])); };
  return {
    reinicia() { bajo = 0; patada = pisa = 9; },
    evento(ev) { if (ev[0] === 'rompe') { if (ev[2] === 'barrida') patada = 0; else if (ev[2] === 'pisoton') pisa = 0; } },
    cuadro(e, dt, w, esc, malla) {
      reloj += dt; patada += w; pisa += w; bajo += ((e.desl ? 1 : 0) - bajo) * (1 - Math.exp(-dt * (e.desl ? 13 : 11)));
      const pa = patada < .34 ? patada < .05 ? sm(patada / .05) : 1 - sm((patada - .12) / .22) : 0, pi = pisa < .36 ? pisa < .06 ? sm(pisa / .06) : 1 - sm((pisa - .12) / .24) : 0, k = Math.max(bajo, pa, pi), g = malla.geometry; vista = k > .015; g.setDrawRange(0, vista ? Infinity : g.userData.cuerpo);
      if (!vista) return;
      for (let i = 0; i < 6; i++) { P[i].copy(SENTADA[i]).lerp(PISA[i], pi * (1 - bajo)).lerp(PATADA[i], pa); P[i].y += -(1 - k) * .55 + Math.sin(reloj * 27 + i) * .0035 * bajo; P[i].z += (1 - k) * .16; P[i].x /= esc.x; P[i].y /= esc.y; }
      for (let l = 0; l < 2; l++) { const [b, c, m] = IX[l], t = P[l * 3], r = P[l * 3 + 1]; f.set(l ? -.12 : .10, 1, -.55); hueso(c, t, r); hueso(b, t, r, -.10 - (l ? 0 : .12 * pa)); f.set(0, 1, -.3); hueso(m, r, P[l * 3 + 2]); }
    },
  };
}
