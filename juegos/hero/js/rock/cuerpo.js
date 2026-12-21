// El cuerpo de los rockeros, la parte de forma: el torso, los brazos y las piernas se arman como tubos por
// separado (buildBodySrc, en escena.js) y aquí se funden en una sola superficie. Sin esto se veía dónde entra
// un tubo en otro: el pantalón parecía un calzón encima de dos piernas, y el hombro una bola pegada al torso.
//
// Cómo: cada parte tiene una distancia aproximada a su superficie (`fT` el torso, `fL` una pierna, `fA` un brazo).
// La unión suave de esas distancias (`smin`) es la piel de verdad; los vértices de las dos mallas que están cerca
// de la junta se llevan a esa piel y toman su normal, y los que quedaron adentro se hunden un poco más. Las dos
// mallas pasan por el mismo lugar, así que la costura no se ve. Los pesos del esqueleto salen de una función de la
// posición, igual para las dos: si no, al moverse se separaban.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (t) => t * t * (3 - 2 * t);
const paso = (a, b, x) => smooth(clamp((x - a) / (b - a), 0, 1));
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

/* geo/meta: la malla de GeoB. C = {ySp, torsoAt, pwY, feat, pierna(i) → {x, y, rad(s, a), z(s)}, brazo(i) → {…}} */
export function fundeCuerpo(geo, meta, C) {
  const P = geo.attributes.position, N = geo.attributes.normal;
  const fT = (x, y, z) => {
    const yy = y - C.ySp, [, w, kf, kb, zo] = C.torsoAt(clamp(yy, -0.17, 0.74)), dz = z - zo, d = dz > 0 ? w * kf : w * kb, p = 2 / C.pwY(yy);
    const ax = Math.abs(x) / Math.max(w, 1e-3), az = Math.abs(dz) / Math.max(d, 1e-3), q = (ax ** p + az ** p) ** (1 / p);
    const esc = q > 1e-4 ? (w * ax + d * az) / (ax + az + 1e-6) : Math.min(w, d);
    return (q - 1) * esc - C.feat(x, yy, dz) * (az / (ax + az + 1e-6)) + Math.max(0, -0.17 - yy);
  };
  const tubo = (T) => (x, y, z) => { const s = y - T.y, dx = x - T.x, dz = z - T.z(s); return Math.hypot(dx, dz) - T.rad(clamp(s, T.s0, T.s1), Math.atan2(dx, dz)) + Math.max(0, s - T.s1); };
  const fL = [0, 1].map((i) => tubo(C.pierna(i))), fA = [0, 1].map((i) => tubo(C.brazo(i)));
  const JL = C.pierna(0).y, JA = C.brazo(0).y;
  const cadera = (x, y, z) => smin(fT(x, y, z), smin(fL[0](x, y, z), fL[1](x, y, z), 0.03), 0.055);
  const hombro = (i, x, y, z) => smin(fT(x, y, z), fA[i](x, y, z), C.kHombro);
  const e = 0.0015, G = [0, 0, 0];
  const grad = (f, x, y, z) => { G[0] = f(x + e, y, z) - f(x - e, y, z); G[1] = f(x, y + e, z) - f(x, y - e, z); G[2] = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(...G) || 1; G[0] /= l; G[1] /= l; G[2] /= l; return G; };
  for (let v = 0; v < P.count; v++) {
    const m = meta[v]; let x = P.getX(v), y = P.getY(v), z = P.getZ(v), f = null, k = 0;
    if (m.part === 0 || m.part === 3 || m.part === 4) {
      const s = y - JL; k = m.part === 0 ? paso(0.16, 0.08, s) : paso(-0.3, -0.18, s);
      if (k > 0.001) f = cadera;
    }
    if (!f && (m.part === 0 || m.part === 1 || m.part === 2)) {
      const i = m.part === 0 ? (x > 0 ? 0 : 1) : m.part - 1, s = y - JA;
      k = (m.part === 0 ? paso(C.sw * 0.3, C.sw * 0.6, Math.abs(x)) * paso(-0.16, -0.08, s) * paso(0.13, 0.07, s) : paso(-0.17, -0.09, s)) * C.wHombro;
      if (k > 0.001) f = (a, b, c) => hombro(i, a, b, c);
    }
    if (!f) continue;
    if (f !== cadera) {   // hombro: cuánto sigue al brazo, con la misma cuenta para las dos mallas
      const i = m.part === 0 ? (x > 0 ? 0 : 1) : m.part - 1, s = y - JA; let t = paso(-0.05, 0.075, fT(x, y, z) - fA[i](x, y, z));
      t = m.part === 0 ? t * paso(-0.15, -0.05, s) : Math.max(t, paso(-0.02, -0.15, s));
      C.pesoHombro(v, i, t, k, m.part === 0);
    }
    const d0 = f(x, y, z), hondo = paso(0.012, 0.034, -d0);   // muy adentro: no sale a la piel, se esconde
    for (let it = 0; it < 4; it++) { const d = f(x, y, z), g = grad(f, x, y, z), a = -d * k * (1 - hondo) * 0.9; x += g[0] * a; y += g[1] * a; z += g[2] * a; }
    const g = grad(f, x, y, z), h = 0.004 * hondo * k; P.setXYZ(v, x - g[0] * h, y - g[1] * h, z - g[2] * h);
    const nx = N.getX(v) * (1 - k) + g[0] * k, ny = N.getY(v) * (1 - k) + g[1] * k, nz = N.getZ(v) * (1 - k) + g[2] * k, l = Math.hypot(nx, ny, nz) || 1;
    N.setXYZ(v, nx / l, ny / l, nz / l);
  }
  /* a qué distancia del eje está la piel de la cadera, en el ángulo `a` y la altura `y` (la falda se apoya ahí) */
  return { radioCadera: (y, a) => { const sx = Math.sin(a), sz = Math.cos(a); let lo = 0.02, hi = 0.4; for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (cadera(sx * mid, y + C.ySp, sz * mid) < 0) lo = mid; else hi = mid; } return lo; } };
}

/* cuánto sigue a cada muslo (0 izquierda del modelo, 1 derecha) y a la cadera un punto de la zona de la junta */
export function pesoCadera(x, s) {
  const u = paso(0.085, -0.075, s), lado = paso(-0.035, 0.035, x);
  return { cadera: 1 - u, muslo: [u * lado, u * (1 - lado)] };
}
