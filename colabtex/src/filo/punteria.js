/* FILO: puntería con dedo y con mando, en los trazados con pistola (Nivel con
   pistola). Con mouse no se usa. La llama control.js.

   Con dedo se dispara a donde se toca: la vista no se mueve, solo el paso del
   disparo lleva el giro hacia ese punto (y ax/az se corrigen, para no torcer la
   carrera). Si el toque cae cerca de algo que se puede dar, va a eso.
   Con mando, cerca de un blanco la palanca se frena y la vista se le arrima. */
const G = Math.PI / 2048, VUELTA = 4096, OJO = 1.62, OJO_BAJO = .6, LEJOS = 42;
const corto = a => ((a + VUELTA * 1.5) % VUELTA + VUELTA) % VUELTA - VUELTA / 2;

/* ¿Se ve ese punto desde los ojos? */
export function libre(cajas, o, p) {
  const D = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
  for (const q of cajas) {
    let a = 0, b = .985;
    for (let k = 0; k < 3 && a <= b; k++) { if (Math.abs(D[k]) < 1e-9) { if (o[k] <= q[k] || o[k] >= q[k + 3]) b = -1; continue; } const u = (q[k] - o[k]) / D[k], v = (q[k + 3] - o[k]) / D[k]; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); }
    if (a < b) return false;
  }
  return true;
}
/* Lo que se puede dar más cerca de esa dirección, a menos de `abre` radianes. */
export function cercano(est, giro, alza, abre) {
  const o = [est.x, est.y + (est.h < 1 ? OJO_BAJO : OJO), est.z], cp = Math.cos(alza * G), f = [-Math.sin(giro * G) * cp, Math.sin(alza * G), -Math.cos(giro * G) * cp]; let mejor = null, nota = abre;
  const mira = (x, y, z, r) => {
    const X = x - o[0], Y = y - o[1], Z = z - o[2], d = Math.hypot(X, Y, Z); if (d > LEJOS || d < .3) return;
    const a = Math.acos(Math.min(1, (X * f[0] + Y * f[1] + Z * f[2]) / d)), n = Math.max(0, a - r / d) + d * .0004; if (n >= nota || !libre(est.cajas, o, [x, y, z])) return;
    nota = n; mejor = { giro: Math.atan2(-X, -Z) / G, alza: Math.asin(Y / d) / G, ang: a };
  };
  for (const b of est.balas || []) if (!b.mia) mira(b.x, b.y, b.z, .4);
  for (const b of est.blancos || []) if (b.vivo) mira(b.x, b.y, b.z, b.r);
  for (const m of est.malos || []) if (m.vivo) mira(m.x, m.y + (m.tipo === 'mastin' ? .45 : 1.15), m.z, .4);
  return mejor;
}

export function crea(ctx) {
  let tiro = null, queda = 0, iman = null, turno = 0;
  return {
    /* Un toque en la pantalla; u y v van de −1 a 1 (derecha y arriba). */
    toca(est, u, v) {
      const c = ctx.camara, t = Math.tan(c.fov * Math.PI / 360), d = c.position.clone().set(u * t * c.aspect, v * t, -1).normalize().applyQuaternion(c.quaternion);
      const giro = Math.atan2(-d.x, -d.z) / G, alza = Math.asin(Math.max(-1, Math.min(1, d.y))) / G; tiro = est && cercano(est, giro, alza, .15) || { giro, alza }; queda = 22;
    },
    /* El botón Disparar: al centro, o a lo que esté cerca del centro. */
    centro(est, giro, alza) { tiro = est && cercano(est, giro, alza, .20); queda = tiro ? 22 : 0; },
    dado() { tiro = null; queda = 0; },
    /* Corrige la entrada del paso mientras el tiro no sale. */
    pasa(en) {
      if (!tiro) return; if (--queda < 0 || en.impulso) { tiro = null; return; }
      const a = (tiro.giro - en.giro) * G, s = Math.sin(a), c = Math.cos(a), x = en.ax, z = en.az; en.ax = Math.round((c * x - s * z) * 8) / 8; en.az = Math.round((s * x + c * z) * 8) / 8; en.giro = tiro.giro; en.alza = tiro.alza;
    },
    /* Con mando: cuánto frena la palanca y cuánto se arrima, por paso. */
    mando(est, giro, alza, mueve) {
      if (++turno % 6 === 0) iman = est && est.partio ? cercano(est, giro, alza, .12) : null; if (!iman) return { k: 1, g: 0, a: 0 };
      const f = 1 - iman.ang / .18; return { k: 1 - .5 * f, g: mueve ? corto(iman.giro - giro) * .030 * f : 0, a: mueve ? (iman.alza - alza) * .030 * f : 0 };
    },
  };
}
