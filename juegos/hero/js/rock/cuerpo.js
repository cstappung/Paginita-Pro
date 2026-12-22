// El cuerpo de los rockeros, la parte de forma: el torso, los brazos y las piernas se arman como tubos por
// separado (buildBodySrc, en escena.js) y aquí se funden en una sola superficie. Sin esto se veía dónde entra
// un tubo en otro: el pantalón parecía un calzón encima de dos piernas, y el hombro una bola pegada al torso.
//
// Cómo: cada parte tiene una distancia aproximada a su superficie (`fT` el torso, `fL` una pierna, `fA` un brazo).
// La unión suave de esas distancias (`smin`) es la piel de verdad; los vértices de las dos mallas que están cerca
// de la junta se llevan a esa piel y toman su normal. En las caderas las dos mallas pasan por el mismo lugar, así que
// la costura no se ve; en los hombros, que se mueven mucho más, además se cosen (`coseHombros`). Los pesos del
// esqueleto salen de una función de la posición, igual para las dos: si no, al moverse se separaban.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (t) => t * t * (3 - 2 * t);
const paso = (a, b, x) => smooth(clamp((x - a) / (b - a), 0, 1));
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

/* Las distancias: `fT` el torso, `fL` cada pierna, `fA` cada brazo (en reposo, colgando).
   C = {ySp, torsoAt, pwY, feat, pierna(i) → {x, y, s0, s1, rad(s, a), z(s)}, brazo(i) → {…}} */
function campos(C) {
  const fT = (x, y, z) => {
    const yy = y - C.ySp, [, w, kf, kb, zo] = C.torsoAt(clamp(yy, -0.17, 0.74)), dz = z - zo, d = dz > 0 ? w * kf : w * kb, p = 2 / C.pwY(yy);
    const ax = Math.abs(x) / Math.max(w, 1e-3), az = Math.abs(dz) / Math.max(d, 1e-3), q = (ax ** p + az ** p) ** (1 / p);
    const esc = q > 1e-4 ? (w * ax + d * az) / (ax + az + 1e-6) : Math.min(w, d);
    return (q - 1) * esc - C.feat(x, yy, dz) * (az / (ax + az + 1e-6)) + Math.max(0, -0.17 - yy);
  };
  const tubo = (T) => (x, y, z) => { const s = y - T.y, dx = x - T.x - (T.dx?.(s) ?? 0), dz = (z - T.z(s)) / (T.kz ?? 1); return Math.hypot(dx, dz) - T.rad(clamp(s, T.s0, T.s1), Math.atan2(dx, dz)) + Math.max(0, s - T.s1); };
  return { fT, fL: [0, 1].map((i) => tubo(C.pierna(i))), fA: [0, 1].map((i) => tubo(C.brazo(i))) };
}
const _e = 0.0015;
function gradiente(f, x, y, z, G) { G[0] = f(x + _e, y, z) - f(x - _e, y, z); G[1] = f(x, y + _e, z) - f(x, y - _e, z); G[2] = f(x, y, z + _e) - f(x, y, z - _e); const l = Math.hypot(...G) || 1; G[0] /= l; G[1] /= l; G[2] /= l; return G; }

/* las caderas: los vértices de cerca de la junta van a la unión suave del torso y las piernas */
export function fundeCuerpo(geo, meta, C) {
  const P = geo.attributes.position, N = geo.attributes.normal, { fT, fL } = campos(C), JL = C.pierna(0).y, G = [0, 0, 0];
  const cadera = (x, y, z) => smin(fT(x, y, z), smin(fL[0](x, y, z), fL[1](x, y, z), 0.03), 0.055);
  for (let v = 0; v < P.count; v++) {
    const m = meta[v]; if (!(m.part === 0 || m.part === 3 || m.part === 4)) continue;
    let x = P.getX(v), y = P.getY(v), z = P.getZ(v); const s = y - JL, k = m.part === 0 ? paso(0.16, 0.08, s) : paso(-0.3, -0.18, s); if (k <= 0.001) continue;
    const f = cadera, hondo = paso(0.012, 0.034, -f(x, y, z));   // muy adentro: no sale a la piel, se esconde
    for (let it = 0; it < 4; it++) { const d = f(x, y, z), g = gradiente(f, x, y, z, G), a = -d * k * (1 - hondo) * 0.9; x += g[0] * a; y += g[1] * a; z += g[2] * a; }
    const g = gradiente(f, x, y, z, G), h = 0.004 * hondo * k; P.setXYZ(v, x - g[0] * h, y - g[1] * h, z - g[2] * h);
    const nx = N.getX(v) * (1 - k) + g[0] * k, ny = N.getY(v) * (1 - k) + g[1] * k, nz = N.getZ(v) * (1 - k) + g[2] * k, l = Math.hypot(nx, ny, nz) || 1;
    N.setXYZ(v, nx / l, ny / l, nz / l);
  }
  /* a qué distancia del eje está la piel de la cadera, en el ángulo `a` y la altura `y` (la falda se apoya ahí) */
  return { radioCadera: (y, a) => { const sx = Math.sin(a), sz = Math.cos(a); let lo = 0.02, hi = 0.4; for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (cadera(sx * mid, y + C.ySp, sz * mid) < 0) lo = mid; else hi = mid; } return lo; } };
}

/* ---------- los hombros ----------
   El brazo y el torso van COSIDOS: una sola malla, sin un tubo metido en el otro. Cuando eran dos mallas encimadas
   que solo coincidían en reposo, al subir o cruzar el brazo se abrían (hoyos negros en la axila, un escalón en el
   pecho). Se cosen con el brazo separado del cuerpo (`COSE`, a medio camino entre colgando y en alto):
     1. se borra lo que cada parte tiene adentro de la otra, cortando los triángulos justo en la curva donde se cruzan;
     2. las dos orillas caen en esa curva y se unen con una tira de triángulos;
     3. lo cercano se redondea a la unión suave de las dos formas;
     4. cada punto recibe cuánto sigue al brazo (`t`), una función de la posición: igual a los dos lados de la costura;
     5. se deshace la pose, para que la malla quede en reposo como la espera todo lo demás (ropa, manos, tatuajes).
   Entre el pecho y el brazo hay un hueso ayudante, `medio`, que gira la mitad que el brazo (`HuesoMedio`, en
   escena.js): sin él, con el brazo en alto el hombro se aplastaba. */
export const COSE = 1.15;
/* la rotación mínima de (0, -1, 0) a `d`, como matriz 3×3 por filas */
function giro(d) {
  const [x, y, z] = d, c = -y, k = 1 / Math.max(1e-6, 1 + c), vx = -z, vz = x;   // eje = (0,-1,0) × d
  return [1 - k * vz * vz, -vz, k * vx * vz, vz, 1 - k * (vx * vx + vz * vz), -vx, k * vx * vz, vx, 1 - k * vx * vx];
}
const por = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];
function inversa(M) {
  const [a, b, c, d, e, f, g, h, i] = M, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, q = 1 / (a * A + b * B + c * C);
  return [A * q, (c * h - b * i) * q, (b * f - c * e) * q, B * q, (a * i - c * g) * q, (c * d - a * f) * q, C * q, (b * g - a * h) * q, (a * e - b * d) * q];
}
/* de cuánto sigue un punto al brazo (0–1) a sus tres huesos: [pecho, medio, brazo] */
export const pesosHombro = (t) => [(1 - t) * (1 - t), 2 * t * (1 - t), t * t];

/* Cose los dos brazos. `huesos(i)` = {medio, brazo}: índices en el esqueleto. Cambia `geo` y devuelve la meta nueva. */
export function coseHombros(geo, meta, C) {
  const at = geo.attributes, nombres = Object.keys(at), V = meta.length, { fT, fA } = campos(C), K = C.kHombro;
  const D = Object.fromEntries(nombres.map((n) => [n, Array.from(at[n].array)])), M = meta.slice(); let I = Array.from(geo.index.array);
  const infoCostura = [];
  for (let i = 0; i < 2; i++) {
    const lado = i ? -1 : 1, T = C.brazo(i), dir = [lado * Math.sin(COSE), -Math.cos(COSE), 0], U = giro(dir), Ui = inversa(U), H = giro([lado * Math.sin(COSE / 2), -Math.cos(COSE / 2), 0]), pt = 1 + i;
    const f = (x, y, z) => { const q = por(Ui, x - T.x, y - T.y, z); return fA[i](q[0] + T.x, q[1] + T.y, q[2]); };   // el brazo, separado
    const piel = (x, y, z) => smin(fT(x, y, z), f(x, y, z), K);
    // 0. el brazo a su pose, y cuánto está cada vértice fuera de la otra parte
    const val = new Map(), P = D.position, esDe = (v) => M[v].part === pt || (M[v].part === 0 && P[v * 3] * lado > 0.01 && M[v].s > 0.2);
    for (let v = 0; v < M.length; v++) {
      if (M[v].part === pt) { const q = por(U, P[v * 3] - T.x, P[v * 3 + 1] - T.y, P[v * 3 + 2]), n = por(U, D.normal[v * 3], D.normal[v * 3 + 1], D.normal[v * 3 + 2]); P[v * 3] = q[0] + T.x; P[v * 3 + 1] = q[1] + T.y; P[v * 3 + 2] = q[2]; for (let c = 0; c < 3; c++) D.normal[v * 3 + c] = n[c]; }
      if (esDe(v)) { const g = (M[v].part ? fT : f)(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); val.set(v, Math.abs(g) < 1e-5 ? 1e-5 : g); }
    }
    // 1. cortar. `aLaCurva`: el punto más cercano donde se cruzan las dos superficies
    const g = [0, 0, 0], aLaCurva = (v) => {
      let x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2];
      for (let it = 0; it < 6; it++) for (const F of [fT, f]) { gradiente(F, x, y, z, g); const d = F(x, y, z); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; }
      const dx = x - P[v * 3], dy = y - P[v * 3 + 1], dz = z - P[v * 3 + 2], q = Math.min(1, 0.008 / (Math.hypot(dx, dy, dz) || 1));   // donde se cruzan casi de plano el punto se iba lejos
      P[v * 3] += dx * q; P[v * 3 + 1] += dy * q; P[v * 3 + 2] += dz * q; val.set(v, 0);
    };
    const sitio = (v) => M[v].part + '|' + Math.round(P[v * 3] * 1e5) + '|' + Math.round(P[v * 3 + 1] * 1e5) + '|' + Math.round(P[v * 3 + 2] * 1e5), nodo = new Map();   // en la raya de la textura hay dos vértices en el mismo lugar
    /* un vértice nuevo sobre la arista a–b: donde `val` cruza el cero, o al medio */
    const entre = (a, b, medio) => {
      const o = P[a * 3] - P[b * 3] || P[a * 3 + 1] - P[b * 3 + 1] || P[a * 3 + 2] - P[b * 3 + 2]; if (o > 0) [a, b] = [b, a];   // siempre en el mismo orden: las dos aristas de la raya de la textura dan el mismo punto
      const u = medio || val.get(a) / (val.get(a) - val.get(b)), v = M.length;
      for (const n of nombres) { const z = at[n].itemSize, A = D[n]; if (n === 'skinIndex' || n === 'skinWeight') { const w = u < 0.5 ? a : b; for (let c = 0; c < z; c++) A.push(A[w * z + c]); } else for (let c = 0; c < z; c++) A.push(A[a * z + c] + (A[b * z + c] - A[a * z + c]) * u); }
      const A = M[a], B = M[b], m = { ...A }; for (const q of ['s', 'x', 'w']) if (A[q] !== undefined) m[q] = A[q] + (B[q] - A[q]) * u;
      let da = B.a - A.a; da -= Math.PI * 2 * Math.round(da / (Math.PI * 2)); m.a = A.a + da * u; M.push(m); return v;
    };
    // cerca de la curva, triángulos chicos: sobre el hombro los del torso eran tiras largas y se doblaban
    for (let vez = 0; vez < 4; vez++) {
      const medios = new Map(), J = []; let hubo = false;
      const parte = (a, b) => {
        if (!val.has(a) || !val.has(b) || Math.min(Math.abs(val.get(a)), Math.abs(val.get(b))) > 0.03) return -1;
        if (Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]) < 0.0125) return -1;
        const k = a < b ? a + ',' + b : b + ',' + a; let v = medios.get(k); if (v === undefined) { v = entre(a, b, 0.5); val.set(v, (M[v].part ? fT : f)(P[v * 3], P[v * 3 + 1], P[v * 3 + 2])); medios.set(k, v); } hubo = true; return v;
      };
      for (let q = 0; q < I.length; q += 3) {
        const t = [I[q], I[q + 1], I[q + 2]], e = [parte(t[0], t[1]), parte(t[1], t[2]), parte(t[2], t[0])], n = e.filter((x) => x >= 0).length;
        if (!n) J.push(...t);
        else if (n === 3) J.push(t[0], e[0], e[2], e[0], t[1], e[1], e[2], e[1], t[2], e[0], e[1], e[2]);
        else if (n === 1) { const k = e.findIndex((x) => x >= 0), a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3]; J.push(a, e[k], c, e[k], b, c); }
        else { const k = e.indexOf(-1), a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3], bc = e[(k + 1) % 3], ca = e[(k + 2) % 3]; J.push(c, ca, bc); J.push(a, b, bc, a, bc, ca); }   // el lado entero es a–b
      }
      I = J; if (!hubo) break;
    }
    for (const v of val.keys()) nodo.set(v, sitio(v));
    const cerquita = new Set();   // un vértice casi en la curva se corre hasta ella: cortando al ras salían astillas
    for (let q = 0; q < I.length; q++) { const a = I[q], b = I[q % 3 === 2 ? q - 2 : q + 1]; if (!val.has(a) || !val.has(b)) continue; const A = val.get(a), B = val.get(b); if (A * B < 0) { const u = A / (A - B); if (u < 0.3) cerquita.add(nodo.get(a)); else if (u > 0.7) cerquita.add(nodo.get(b)); } }
    for (const v of [...val.keys()]) if (cerquita.has(nodo.get(v))) aLaCurva(v);
    const nuevos = new Map(), I2 = [], corta = (a, b) => { const k = a < b ? a + ',' + b : b + ',' + a; let v = nuevos.get(k); if (v === undefined) { v = entre(a, b, 0); aLaCurva(v); nuevos.set(k, v); } return v; };
    for (let q = 0; q < I.length; q += 3) {
      const t = [I[q], I[q + 1], I[q + 2]]; if (!t.every((v) => val.has(v))) { I2.push(...t); continue; }
      const w = t.map((v) => Math.sign(val.get(v))), mas = w.filter((x) => x > 0).length, menos = w.filter((x) => x < 0).length;
      if (!mas) continue; if (!menos) { I2.push(...t); continue; }
      const k = mas === 1 ? w.indexOf(1) : w.indexOf(-1), a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3];   // `a`, el que está solo de su lado
      if (mas === 1) I2.push(a, val.get(b) ? corta(a, b) : b, val.get(c) ? corta(a, c) : c);
      else { const ab = corta(a, b), ac = corta(a, c); I2.push(ab, b, c, ab, c, ac); }
    }
    // las orillas: las aristas sobre la curva que quedaron con un solo triángulo ([de, a], del torso y del brazo)
    const orilla = [[], []], ari = new Map(), nd = (v) => { let k = nodo.get(v); if (k === undefined || val.get(v) === 0) nodo.set(v, k = sitio(v)); return k; };
    for (let q = 0; q < I2.length; q++) { const a = I2[q], b = I2[q % 3 === 2 ? q - 2 : q + 1]; if (val.get(a) === 0 && val.get(b) === 0) ari.set(nd(a) + '>' + nd(b), [a, b]); }
    for (const [a, b] of ari.values()) if (nd(a) !== nd(b) && !ari.has(nd(b) + '>' + nd(a))) orilla[M[a].part ? 1 : 0].push([a, b]);
    // 2. la tira que une las dos orillas, avanzando por el ángulo alrededor del brazo
    const ang = (v) => { const q = por(Ui, P[v * 3] - T.x, P[v * 3 + 1] - T.y, P[v * 3 + 2]); return Math.atan2(q[0], q[2]); }, vuelta = (x) => x - Math.PI * 2 * Math.round(x / (Math.PI * 2));
    const recorre = (o) => {   // en el orden en que se siguen, no por ángulo: arriba del hombro la curva puede devolverse un poco
      const de = new Map(o.map((w) => [nd(w[0]), w])), L = []; let w = o[0];
      while (w && de.has(nd(w[0]))) { de.delete(nd(w[0])); L.push({ u: w[0], v: w[1], d: vuelta(ang(w[1]) - ang(w[0])) }); w = de.get(nd(w[1])); }
      return L;
    };
    const tor = recorre(orilla[0]).reverse(), bra = recorre(orilla[1]), sg = Math.sign(bra.reduce((q, w) => q + w.d, 0)) || 1;   // el brazo recorre la curva en un sentido y el torso en el otro: se lee al revés
    infoCostura.push({ torso: tor.length, brazo: bra.length, sueltas: orilla[0].length + orilla[1].length - tor.length - bra.length, giroT: tor.reduce((q, w) => q + w.d, 0) * -sg, giroB: bra.reduce((q, w) => q + w.d, 0) * sg });
    {
      const nT = tor.length, nB = bra.length, a0 = ang(bra[0].u);
      let j0 = 0, mejor = 9; tor.forEach((w, j) => { const d = Math.hypot(P[w.v * 3] - P[bra[0].u * 3], P[w.v * 3 + 1] - P[bra[0].u * 3 + 1], P[w.v * 3 + 2] - P[bra[0].u * 3 + 2]); if (d < mejor) { mejor = d; j0 = j; } });   // se parte del punto del torso más cercano
      let a = 0, b = 0, pa = a0, pb = a0 + vuelta(ang(tor[j0].v) - a0);
      while (a < nB || b < nT) {
        const wa = bra[a % nB], wb = tor[(j0 + b) % nT];
        if (a < nB && (b >= nT || sg * (pa + wa.d) <= sg * (pb - wb.d))) { I2.push(wa.v, wa.u, wb.v); pa += wa.d; a++; }
        else { I2.push(wb.v, wb.u, wa.u); pb -= wb.d; b++; }
      }
    }
    I = I2;
    // 3–5. redondear, repartir los pesos y volver a la pose de reposo
    const G = [0, 0, 0], hondura = (v) => fT(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]) - f(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]);
    {   // cerca de la costura los puntos se reparten parejo sobre la piel (cada uno hacia el medio de sus vecinos)
      const todos = new Map(), de = new Map(), vec = new Map(), kk = (v) => Math.round(P[v * 3] * 1e5) + '|' + Math.round(P[v * 3 + 1] * 1e5) + '|' + Math.round(P[v * 3 + 2] * 1e5);
      for (const v of new Set(I)) if (val.has(v)) { const k = kk(v); de.set(v, k); if (!todos.has(k)) todos.set(k, []); todos.get(k).push(v); }
      for (let q = 0; q < I.length; q++) { const a = de.get(I[q]), b = de.get(I[q % 3 === 2 ? q - 2 : q + 1]); if (a === undefined || b === undefined || a === b) continue; for (const [x, y] of [[a, b], [b, a]]) { if (!vec.has(x)) vec.set(x, new Set()); vec.get(x).add(y); } }
      const pos = new Map(); for (const [k, L] of todos) pos.set(k, [P[L[0] * 3], P[L[0] * 3 + 1], P[L[0] * 3 + 2]]);
      const mov = [...todos].map(([k, L]) => [k, (1 - paso(0.012, 0.035, Math.abs(hondura(L[0])))) * 0.6]).filter((w) => w[1] > 0.001 && vec.has(w[0]));
      for (let vez = 0; vez < 10; vez++) for (const [k, w] of mov) {
        const p = pos.get(k), m = [0, 0, 0], V2 = vec.get(k); for (const o of V2) { const q = pos.get(o); m[0] += q[0]; m[1] += q[1]; m[2] += q[2]; }
        for (let c = 0; c < 3; c++) p[c] += (m[c] / V2.size - p[c]) * w;
        const d = piel(...p), g2 = gradiente(piel, ...p, G); for (let c = 0; c < 3; c++) p[c] -= g2[c] * d * w / 0.6;
      }
      for (const [k, L] of todos) { const p = pos.get(k); for (const v of L) for (let c = 0; c < 3; c++) P[v * 3 + c] = p[c]; }
    }
    const hb = C.huesos(i), N = D.normal, [SI, SW] = [D.skinIndex, D.skinWeight];
    for (const v of val.keys()) {
      let x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; const d0 = fT(x, y, z) - f(x, y, z);
      const cerca = 1 - paso(0.6 * K, K, Math.abs(d0)), cn = 1 - paso(0.7 * K, 1.2 * K, Math.abs(d0));
      if (cerca > 0) for (let it = 0; it < 4; it++) { const d = piel(x, y, z), g = gradiente(piel, x, y, z, G); x -= g[0] * d * cerca; y -= g[1] * d * cerca; z -= g[2] * d * cerca; }
      let n = [N[v * 3], N[v * 3 + 1], N[v * 3 + 2]]; if (cn > 0) { const g = gradiente(piel, x, y, z, G); n = n.map((q, c) => q * (1 - cn) + g[c] * cn); }
      M[v] = { ...M[v], cose: (1 - paso(0.004, 0.03, Math.abs(d0))) * (1 - 0.6 * paso(0, 0.03, y - T.y)) };   // en el pliegue de la axila el contorno se mete hacia adentro; arriba del hombro, apenas se afina (es silueta)
      const bajo = paso(0.01, -0.06, y - T.y), t = paso(-C.sigue[0] + 0.035 * bajo, C.sigue[1] - 0.035 * bajo, d0), [wp, wm, wb] = pesosHombro(t);
      if (!(M[v].part && M[v].s < -0.27)) {   // más abajo el brazo ya va entero con su hueso (y empieza a repartirse con el antebrazo)
        const W = new Map(); let suma = 0; const base = [];
        if (M[v].part) base.push([C.pecho, 1]); else for (let q = 0; q < 4; q++) { const w = SW[v * 4 + q]; if (w > 0 && SI[v * 4 + q] !== hb.brazo) base.push([SI[v * 4 + q], w]); }
        for (const w of base) suma += w[1]; for (const [b, w] of base) W.set(b, w / suma * wp);
        W.set(hb.medio, wm); W.set(hb.brazo, wb);
        const L = [...W].filter((w) => w[1] > 1e-4).sort((p, q) => q[1] - p[1]).slice(0, 4), tot = L.reduce((q, w) => q + w[1], 0);
        for (let q = 0; q < 4; q++) { SI[v * 4 + q] = L[q]?.[0] ?? 0; SW[v * 4 + q] = (L[q]?.[1] ?? 0) / tot; }
      }
      const R = inversa(U.map((u, q) => wp * (q % 4 ? 0 : 1) + wm * H[q] + wb * u)), p = por(R, x - T.x, y - T.y, z); n = por(R, ...n); const l = Math.hypot(...n) || 1;
      P[v * 3] = p[0] + T.x; P[v * 3 + 1] = p[1] + T.y; P[v * 3 + 2] = p[2]; for (let c = 0; c < 3; c++) N[v * 3 + c] = n[c] / l;
    }
  }
  // afuera los vértices que ya nadie usa
  const mapa = new Int32Array(M.length).fill(-1), quedan = []; for (let q = 0; q < I.length; q++) { const v = I[q]; if (mapa[v] < 0) { mapa[v] = quedan.length; quedan.push(v); } I[q] = mapa[v]; }
  for (const n of nombres) { const z = at[n].itemSize, A = new at[n].array.constructor(quedan.length * z); quedan.forEach((v, k) => { for (let c = 0; c < z; c++) A[k * z + c] = D[n][v * z + c]; }); geo.setAttribute(n, new at[n].constructor(A, z)); }
  geo.setIndex(I);
  return { meta: quedan.map((v) => M[v]), costura: infoCostura, antes: V };
}

/* cuánto sigue a cada muslo (0 izquierda del modelo, 1 derecha) y a la cadera un punto de la zona de la junta */
export function pesoCadera(x, s) {
  const u = paso(0.085, -0.075, s), lado = paso(-0.035, 0.035, x);
  return { cadera: 1 - u, muslo: [u * lado, u * (1 - lado)] };
}
