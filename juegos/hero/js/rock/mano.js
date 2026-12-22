// Las manos de los rockeros. La palma es el final del tubo del brazo y cada dedo es otro tubo; aquí está la forma de
// cada uno como distancia a su superficie, y `fundeMano` los lleva a todos a la unión suave de esas distancias: así
// los nudillos, la piel entre los dedos y la base del pulgar son una sola piel. Es la misma idea que cuerpo.js.
//
// Espacio de la mano: el origen es la muñeca, y baja por los dedos, z va hacia el índice y x hacia el dorso (en la
// mano derecha el dorso mira a -x: por eso `lado`). Las medidas son de una mano de hombre y se multiplican por `hs`.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const paso = (a, b, x) => smooth(clamp((x - a) / (b - a), 0, 1));
const gauss = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2);
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const tabla = (T, x) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < x) i++; const A = T[i], B = T[i + 1], t = smooth(clamp((x - A[0]) / (B[0] - A[0]), 0, 1)); return A.map((v, k) => lerp(v, B[k], t)); };
const norma = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* palma: [distancia a la muñeca, medio ancho, medio grueso, centro z] */
const PALMA = [[-0.02, 0.0268, 0.0215, 0], [0.002, 0.0262, 0.0185, 0], [0.02, 0.0285, 0.0168, 0.0005], [0.041, 0.0345, 0.0158, 0.001], [0.064, 0.0375, 0.0142, 0.001], [0.083, 0.0375, 0.0122, 0.001], [0.115, 0.036, 0.0105, 0]];
/* dedos (índice, medio, anular, meñique): nudillo [y, z], largo de las falanges, radio, cuánto se abre; y el pulgar */
const DEDOS = [[0.082, 0.0272, [0.0465, 0.0295, 0.0245], 0.01, 0.05], [0.084, 0.0092, [0.051, 0.0335, 0.0255], 0.0103, 0.008], [0.0805, -0.0086, [0.0475, 0.0315, 0.025], 0.0098, -0.035], [0.0745, -0.0249, [0.0375, 0.024, 0.0225], 0.0087, -0.085]];
const PULGAR = { y: 0.022, z: 0.016, x: -0.008, dir: [-0.24, -0.76, 0.6], L: [0.044, 0.032, 0.0285], r: 0.0112 };

export function creaMano(lado, hs, fem) {
  const fL = fem ? 1.05 : 1, fR = fem ? 0.89 : 1, D = [];
  const dedo = (base, dir, dorso, L, r, pulgar) => {
    dir = norma(dir); const q = dot(dorso, dir); dorso = norma(dorso.map((v, i) => v - dir[i] * q));
    const l = L.map((v) => v * hs * fL), tot = l[0] + l[1] + l[2];
    D.push({ base: base.map((v) => v * hs), dir, dorso, costado: cruz(dir, dorso), L: l, r: r * hs * fR, tot, pulgar });
  };
  for (const [y, z, L, r, ab] of DEDOS) dedo([0.0012, -y, z], [0, -1, ab], [1, 0, 0], L, r, false);
  dedo([PULGAR.x, -PULGAR.y, PULGAR.z], PULGAR.dir, [0.62, 0.1, 0.78], PULGAR.L, PULGAR.r, true);

  /* radio de un dedo a la distancia d del nudillo; `c` = 1 en el dorso, -1 en la yema */
  const radio = (F, d, c) => {
    const [a, b, e] = F.L, u = clamp(d / F.tot, 0, 1), r = F.r, h = hs, pal = Math.max(0, -c), dor = Math.max(0, c);
    let k = 1.03 - (fem ? 0.27 : 0.2) * u;
    if (F.pulgar) k = 1 + 0.36 * paso(-0.16, 0.16, u) * (1 - paso(0.14, 0.44, u)) - 0.06 * u + 0.03 * gauss(d, a + b + e * 0.5, 0.009 * h);
    k += 0.045 * gauss(d, a, 0.0055 * h) + 0.03 * gauss(d, a + b, 0.0045 * h) - 0.03 * gauss(d, a * 0.55, 0.009 * h);   // las articulaciones, más anchas que la falange
    k += pal * ((F.pulgar ? 0 : 0.09) * gauss(d, a * 0.55, 0.009 * h) + 0.07 * gauss(d, a + b * 0.5, 0.006 * h) + 0.12 * gauss(d, a + b + e * 0.5, 0.0065 * h) - 0.08 * (gauss(d, a, 0.0022 * h) + gauss(d, a + b, 0.002 * h)));   // las tres almohadillas de la palma, con su pliegue entre medio
    k += dor * (0.05 * gauss(d, a, 0.005 * h) - 0.1 * paso(a + b + e * 0.25, F.tot, d));   // la punta se aplana hacia la uña
    return r * k;
  };
  const fD = (F, x, y, z) => {
    const p = [x - F.base[0], y - F.base[1], z - F.base[2]], d = dot(p, F.dir), n = dot(p, F.dorso), s = dot(p, F.costado), lat = Math.hypot(n, s);
    const rt = F.r * 0.8, dd = clamp(d, F.pulgar ? -0.012 * hs : -0.03 * hs, F.tot - rt), over = d - dd;
    const r = radio(F, d, lat > 1e-6 ? n / lat : 0) * (over < 0 || d < 0 ? 1 - 0.35 * paso(0, F.pulgar ? -0.02 * hs : -0.045 * hs, d) : 1);
    if (over > 0) return Math.hypot(over * (r / rt), lat) - r;
    return Math.hypot(over, lat) - r;
  };
  /* la mano se ahueca un poco: los nudillos forman un arco y no una regla */
  const arco = (t, z) => 0.0034 * hs * paso(0.02, 0.08, t) * (1 - ((z / hs - 0.006) / 0.034) ** 2);
  const palma = (x, y, z) => {
    const t = -y / hs, [, w, g, zc] = tabla(PALMA, t), W = w * hs * (fem ? 0.95 : 1), H = g * hs * (fem ? 0.92 : 1), dz = z - zc * hs, dx = x - arco(t, z);
    const az = Math.abs(dz) / W, ax = Math.abs(dx) / H, n = lerp(2, 2.7, paso(0.01, 0.06, t)), q = (ax ** n + az ** n) ** (1 / n);
    let f = (q - 1) * (q > 1e-4 ? (W * az + H * ax) / (ax + az + 1e-6) : H);
    const fin = 0.0945 - 0.007 * ((z / hs - 0.009) / 0.034) ** 2 + 0.004 * clamp(-dx / H, -1, 1);   // hasta dónde llega la piel entre los dedos: más corta hacia el meñique y por el dorso
    f = -smin(-f, -(t - fin) * hs, 0.012 * hs);
    // carne de la palma: la base del meñique, y un hueco al centro
    const pal = Math.max(0, -dx / H); f -= hs * pal * (0.0034 * gauss(z / hs, -0.021, 0.011) * gauss(t, 0.04, 0.02) + 0.0026 * gauss(t, 0.076, 0.009) - 0.003 * gauss(z / hs, 0, 0.012) * gauss(t, 0.053, 0.014));
    // dorso: un nudillo por dedo, y los tendones que llegan a ellos
    const dor = Math.max(0, dx / H); for (let k = 0; k < 4; k++) { const [yk, zk] = DEDOS[k]; f -= hs * dor * ((fem ? 0.0018 : 0.0026) * gauss(t, yk - 0.001, 0.0075) * gauss(z / hs, zk, 0.0055) + (fem ? 0.0005 : 0.0009) * gauss(t, yk - 0.032, 0.018) * gauss(z / hs, zk * 0.84, 0.003)); }
    return f;
  };
  const P = D[4];
  /* la membrana entre el pulgar y el índice */
  const A = P.base.map((v, i) => v + P.dir[i] * P.L[0] * 0.62), B = [-0.001 * hs, -0.056 * hs, 0.026 * hs], AB = B.map((v, i) => v - A[i]), ab2 = dot(AB, AB);
  const red = (x, y, z) => { const p = [x - A[0], y - A[1], z - A[2]], t = clamp(dot(p, AB) / ab2, 0, 1); return Math.hypot(p[0] - AB[0] * t, p[1] - AB[1] * t, p[2] - AB[2] * t) - 0.0062 * hs; };
  const base = (x, y, z) => smin(smin(palma(x, y, z), fD(P, x, y, z), 0.018 * hs), red(x, y, z), 0.014 * hs);
  const todo = (x, y, z) => { let m = 9; for (let k = 0; k < 4; k++) m = Math.min(m, fD(D[k], x, y, z)); return smin(base(x, y, z), m, 0.009 * hs); };
  const conDedo = D.map((F, k) => (k === 4 ? todo : (x, y, z) => smin(base(x, y, z), fD(F, x, y, z), 0.009 * hs)));

  /* a qué huesos sigue un punto: [peso de la mano, [falange 1, 2, 3] de cada dedo]. La misma cuenta para la palma y
     los dedos: si no, al doblar la mano se separaban */
  const pesos = (x, y, z, solo) => {
    const f = D.map((F) => fD(F, x, y, z)), m = Math.min(...f), out = []; let suma = 0; const parte = f.map((v, k) => { const w = solo >= 0 ? (k === solo ? 1 : 0) : Math.exp(-(v - m) / (0.0028 * hs)); suma += w; return w; }); let mano = 0;
    D.forEach((F, k) => {
      const w = parte[k] / suma; if (w < 0.004) { mano += w; return; }
      const d = dot([x - F.base[0], y - F.base[1], z - F.base[2]], F.dir), g = 0.009 * hs;
      const w1 = F.pulgar ? paso(-0.002 * hs, 0.028 * hs, d) * (solo === 4 ? 1 : paso(0.012 * hs, 0, f[k])) : paso(-0.007 * hs, 0.011 * hs, d), w2 = paso(-g, g, d - F.L[0]), w3 = paso(-g, g, d - F.L[0] - F.L[1]);
      mano += w * (1 - w1); out.push([k, 0, w * w1 * (1 - w2)], [k, 1, w * w1 * w2 * (1 - w3)], [k, 2, w * w1 * w2 * w3]);
    });
    return { mano, dedos: out };
  };
  const e = 0.0006, grad = (f, x, y, z) => norma([f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)]);
  const M = {
    D, lado,
    /* la palma para el tubo del brazo: el punto del borde a la altura y (medida desde la muñeca) y el ángulo dado por (sa, ca) */
    borde: (y, sa, ca) => { const t = -y / hs, [, w, g, zc] = tabla(PALMA, t), n = 2 / lerp(2, 2.7, paso(0.01, 0.06, t)); const z = Math.sign(ca) * Math.abs(ca) ** n * w * hs * (fem ? 0.95 : 1) + zc * hs; return [Math.sign(sa) * Math.abs(sa) ** n * g * hs * (fem ? 0.92 : 1) + arco(t, z), z]; },
    /* filas de un dedo: más juntas en las articulaciones y en la punta */
    filas: (k) => { const F = D[k], [a, b] = F.L, q = 0.005 * hs, r = F.r * 0.8, t = F.tot, i = F.pulgar ? [-0.006 * hs, 0.002 * hs, 0.012 * hs, 0.024 * hs] : [-0.012 * hs, -0.004 * hs, 0.003 * hs, 0.01 * hs, 0.018 * hs]; return [...i, a - 2.2 * q, a - q, a, a + q, a + 2.2 * q, a + b - 1.8 * q, a + b - 0.8 * q, a + b + 0.2 * q, a + b + 1.3 * q, t - r * 1.5, t - r, t - r * 0.6, t - r * 0.3, t - r * 0.1, t]; },
    punto: (k, d, ang) => { const F = D[k], n = Math.cos(ang), s = Math.sin(ang), rt = F.r * 0.8, o = clamp((d - F.tot + rt) / rt, 0, 1), r = Math.max(radio(F, d, n) * Math.sqrt(1 - o * o), 1e-5); return F.base.map((v, i) => v + F.dir[i] * d + (F.dorso[i] * n + F.costado[i] * s) * r); },
    /* lleva un vértice (en el espacio de la mano, x = dorso) a la piel. dedo -1 = palma */
    funde: (x, y, z, k) => {
      const f = k < 0 ? todo : conDedo[k], d0 = f(x, y, z), hondo = Math.max(paso(0.004, 0.011, -d0), k === 4 ? paso(-0.024, -0.012, y / hs) : 0);   // la raíz del pulgar, junto a la muñeca, va por dentro: ahí manda la palma
      const p = [x, y, z]; for (let i = 0; i < 5; i++) { const d = f(...p), g = grad(f, ...p); for (let q = 0; q < 3; q++) p[q] -= g[q] * clamp(d, -0.006, 0.006) * (1 - paso(0.004, 0.011, -d0)) * 0.9; }
      const n = grad(f, ...p), far = k >= 0 && k < 4 && dot(p.map((v, q) => v - D[k].base[q]), D[k].dir) > 0.024 * hs;
      if (hondo > 0) for (let q = 0; q < 3; q++) p[q] -= n[q] * 0.002 * hondo;
      const otra = k < 0 ? Math.min(...D.slice(0, 4).map((F) => fD(F, ...p))) : k === 4 ? Math.min(palma(...p), red(...p)) : base(...p);   // cerca de la otra malla no va contorno: dibujaba la costura
      return { p, n, costura: k < 0 ? Math.max(hondo, paso(0.008, 0.001, otra) * paso(0.08, 0.088, -p[1] / hs), paso(0.009, 0.003, fD(P, ...p))) : Math.max(hondo, k === 4 ? paso(0.011, 0.003, otra) : paso(0.008, 0.002, otra)), w: pesos(...p, far ? k : -1), hondo };
    },
    /* uña: una placa curva sobre la última falange; en la mujer asoma de la yema */
    una: (k) => {
      const F = D[k], L = F.L[2], largo = fem ? 0.0026 * hs : 0.0002, d0 = F.tot - L * (fem ? 0.6 : 0.56), d1 = F.tot - F.r * 0.22 + largo, pos = [], idx = [], NF = 7, NC = 8;
      for (let i = 0; i <= NF; i++) for (let j = 0; j <= NC; j++) {
        const t = i / NF, u = j / NC * 2 - 1, an = (1 - 0.32 * (1 - Math.min(1, t / 0.3)) ** 2) * (1 - (fem ? 0.42 : 0.16) * Math.max(0, (t - 0.72) / 0.28) ** 2), d = lerp(d0 + 0.0012 * hs * u * u * (1 - t) * 1.5, d1 - (fem ? 0.0016 : 0.0008) * hs * u * u, t);
        const ang = u * 0.92 * an, r0 = radio(F, Math.min(d, F.tot - F.r * 0.8), Math.cos(ang)) , cae = Math.max(0, (d - (F.tot - F.r * 0.8)) / (F.r * 0.8)), r = r0 * (1 - 0.16 * cae * cae) + (Math.abs(u) > 0.99 || i === 0 ? -0.0004 : 0.00075) * hs;
        for (let q = 0; q < 3; q++) pos.push(F.base[q] + F.dir[q] * d + (F.dorso[q] * Math.cos(ang) + F.costado[q] * Math.sin(ang)) * r);
      }
      for (let i = 0; i < NF; i++) for (let j = 0; j < NC; j++) { const a = i * (NC + 1) + j, b = a + 1, c = a + NC + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
      return { pos, idx };
    },
  };
  return M;
}
