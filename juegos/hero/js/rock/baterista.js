// Batalla de Rock — la batería y cómo se toca, puro (sin DOM ni three.js): dónde está cada tambor, en qué punto
// se le pega, qué mano pega cada golpe y cómo sube y baja la baqueta. Lo usan escenario.js (arma la batería),
// escena.js (mueve al baterista) y tests/rock.test.cjs. La tabla es una sola a propósito: si un tambor se corre,
// la baqueta lo sigue. Medidas en metros, con x > 0 a la izquierda del baterista y z hacia el público.

const lim = (x, a, b) => Math.max(a, Math.min(b, x)), mez = (a, b, k) => a + (b - a) * k, suave = (t) => t * t * (3 - 2 * t);

// tambores: centro, radio, alto e inclinación (negativa = el parche mira al baterista)
export const TAMBORES = {
  snare: { x: 0.02, y: 0.67, z: 0.52, r: 0.17, h: 0.13, inc: -0.08 },
  tom1: { x: 0.17, y: 0.84, z: 0.77, r: 0.14, h: 0.17, inc: -0.42 },
  tom2: { x: -0.17, y: 0.84, z: 0.77, r: 0.15, h: 0.19, inc: -0.42 },
  ftom: { x: -0.5, y: 0.46, z: 0.46, r: 0.21, h: 0.4, inc: -0.08 },
  ftom2: { x: 0.72, y: 0.4, z: 0.34, r: 0.2, h: 0.36, inc: -0.08 },   // de adorno: queda bajo el charles
};
// platillos, en el orden de `S.cym`: inc y lado los inclinan hacia el baterista
export const PLATOS = {
  hat: { x: 0.47, y: 0.93, z: 0.54, r: 0.18, inc: -0.04, lado: 0.04 },
  crash: { x: 0.66, y: 1.4, z: 0.76, r: 0.32, inc: -0.24, lado: 0.2 },
  ride: { x: -0.6, y: 1.08, z: 0.68, r: 0.35, inc: -0.24, lado: -0.16 },
  crash2: { x: -0.88, y: 1.44, z: 0.6, r: 0.3, inc: -0.2, lado: -0.24 },
};
export const ORDEN_PLATOS = Object.keys(PLATOS);

// Dónde cae la punta en cada pieza (corrimiento desde el centro) y con qué ángulo llega la baqueta de cada mano
// (0 = izquierda, 1 = derecha): `giro` hacia adentro y `cae` = la punta más abajo que la mano, en radianes.
const TOQUE = {
  snare: { d: [0, -0.02], abre: 0.035, giro: [0.52, 0.52], cae: 0.2 },
  tom1: { d: [0, -0.03], abre: 0.03, giro: [0.3, 0.62], cae: 0.2 },
  tom2: { d: [0, -0.03], abre: 0.03, giro: [0.62, 0.3], cae: 0.2 },
  ftom: { d: [0, -0.03], abre: 0.03, giro: [0.9, 0.12], cae: 0.24 },
  hat: { d: [-0.02, -0.09], abre: 0, giro: [0.08, 0.8], cae: 0.12 },
  crash: { d: [-0.1, -0.2], abre: 0, giro: [-0.05, 0.6], cae: -0.06 },
  ride: { d: [0.09, -0.14], abre: 0, giro: [0.7, 0.08], cae: 0.08 },
  crash2: { d: [0.11, -0.17], abre: 0, giro: [0.6, -0.15], cae: -0.06 },
};
export const GOLPEABLES = Object.keys(TOQUE);

/* el punto que toca la punta (sobre el parche o el platillo inclinado) y los ángulos de la baqueta */
export function toque(k, mano) {
  const T = TOQUE[k], q = TAMBORES[k], c = q || PLATOS[k], s = mano ? -1 : 1;
  const dx = T.d[0] + s * T.abre, dz = T.d[1], rz = q ? 0 : c.lado;
  const n = [-Math.sin(rz), Math.cos(rz) * Math.cos(c.inc), Math.cos(rz) * Math.sin(c.inc)], alto = q ? q.h / 2 + 0.01 : 0.012;   // el parche está sobre el centro del tambor
  const x0 = c.x + n[0] * alto, y0 = c.y + n[1] * alto, z0 = c.z + n[2] * alto;
  return { x: x0 + dx, y: y0 - (n[0] * dx + n[2] * dz) / n[1], z: z0 + dz, giro: T.giro[mano], cae: T.cae };
}

/* Qué mano pega cada golpe. A brazos abiertos: la izquierda lleva el charles y el platillo de su lado, la derecha
   el ride, y la caja (al medio) la toca la que está libre. Así los brazos no se cruzan nunca: con la derecha en la
   caja y en el ride a la vez, saltaba de un lado al otro con el codo delante del cuello. Un remate alterna las
   manos y siempre termina con la derecha en el tambor de piso. Devuelve [izquierda, derecha, pie del bombo]. */
export function reparteManos(golpes) {
  const izq = [], der = [], pie = [], por = new Map();
  for (const e of golpes) { if (e.k === 'kick') pie.push({ t: e.t }); else { const q = Math.round(e.t * 1000); if (!por.has(q)) por.set(q, { t: e.t, k: [] }); por.get(q).k.push(e.k); } }
  const L = [...por.values()].sort((a, b) => a.t - b.t), REMATE = 0.12;
  const suelto = (i) => { const d = (a, b) => (a && b ? b.t - a.t : 9); return d(L[i - 1], L[i]) > REMATE && d(L[i], L[i + 1]) > REMATE; };
  for (let i = 0; i < L.length; i++) {
    const { t, k } = L[i], hay = (x) => k.includes(x);
    if (hay('crash')) { izq.push({ t, d: 'crash' }); if (der.length && t - der[der.length - 1].t < 0.16) continue;   // la derecha viene saliendo del remate
      if (hay('ride')) der.push({ t, d: 'ride' }); else if (hay('snare')) der.push({ t, d: 'snare' }); else if (!hay('hat')) der.push({ t, d: 'crash2' }); continue; }
    const tam = k.find((x) => TAMBORES[x]);
    if (tam && !suelto(i)) {   // un remate: manos alternadas, y la última es la derecha
      let j = i; const seg = [];
      while (j < L.length && L[j].k.some((x) => TAMBORES[x]) && !L[j].k.includes('crash') && (j === i || L[j].t - L[j - 1].t <= 2 * REMATE)) seg.push(L[j++]);
      seg.forEach((g, n) => ((seg.length - n) % 2 ? der : izq).push({ t: g.t, d: g.k.find((x) => TAMBORES[x]) }));
      i = j - 1; continue;
    }
    if (hay('ride')) der.push({ t, d: 'ride' });
    if (hay('hat')) izq.push({ t, d: 'hat' });
    if (tam) (hay('ride') || (!hay('hat') && tam === 'tom1') ? izq : der).push({ t, d: tam });
  }
  return [izq, der, pie];
}

/* La altura de la baqueta entre dos golpes (0 = tocando, 1 = el golpe más grande). `a` = segundos desde el golpe
   anterior, `b` = hasta el que viene. Rebota sola, sube y cae cada vez más rápido: lo más veloz es el choque
   (con el seno de antes, la mano llegaba al tambor frenando y parecía que lo acariciaba). */
export function altura(a, b, fuerza = 1) {
  const g = Math.max(0.04, a + b), H = lim((g - 0.05) * 1.9, 0.12, 1) * fuerza, baja = Math.min(0.42 * g, 0.15), reb = Math.min(0.28 * g, 0.11), hr = 0.42 * H;
  if (b <= baja) { const x = 1 - b / baja; return H * (1 - x * x); }
  if (a <= reb) return hr * (1 - (1 - a / reb) ** 2);
  return mez(hr, H, suave(lim((a - reb) / Math.max(1e-3, Math.min(g - reb - baja, 0.4)), 0, 1)));   // sube y espera arriba
}
/* cuánto lleva viajado de un tambor al otro (0–1): sale tras el rebote y llega antes de empezar a caer */
export function viaje(a, b) {
  const g = Math.max(0.04, a + b), sale = 0.12 * g, dura = Math.min(0.5 * g, 0.42), ini = Math.max(sale, g - Math.min(0.3 * g, 0.12) - dura);
  return suave(lim((a - ini) / dura, 0, 1));
}
/* el talón del bombo: se levanta antes del golpe y se clava justo en él (0 = apoyado, 1 = arriba). `b` = segundos que faltan */
export const pisada = (b) => suave(lim((0.2 - b) / 0.12, 0, 1)) * lim(b / 0.05, 0, 1);
