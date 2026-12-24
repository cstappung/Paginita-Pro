/* «Tu año en Paginita» en 3D: las formas que arman los cubitos.

   Puro y sin imports (tests/tu-anio.test.cjs las prueba en Node). Cada
   forma reparte exactamente `m` cubos, ni uno más ni uno menos, porque el
   cuento dice «cada cubito es una partida»: los que no caben en la figura
   quedan sueltos en el suelo, alrededor.

   Una forma es {m, p, lado, s, ang, c, ancho, alto, fondo, y0}: `p` son las
   posiciones (x, y, z), `lado` el tamaño del cubo, `s` una escala propia,
   `ang` cuánto queda girado y `c` su color (o null: el de su juego). El
   suelo es y = 0 y la figura va centrada en x y z. */

/* Un azar con semilla: el cuento sale igual cada vez que se mira. */
export const azar = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
export function rgb(hex) {
  let h = String(hex || "").replace("#", "");
  if (h.length === 3) h = [...h].map(x => x + x).join("");
  const n = /^[0-9a-f]{6}$/i.test(h) ? parseInt(h, 16) : 0xf6bc64;
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}
export const mezclaRgb = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/* Junta celdas [{x,y,z,c}] en una forma de `m` cubos; lo que sobra, al suelo. */
function arma(celdas, m, lado, { suelto = null, semilla = 5, orden = null, atras = false } = {}) {
  if (orden) celdas.sort(orden);
  if (celdas.length > m) celdas.length = m;
  const f = { m, lado, p: new Float32Array(m * 3), s: new Float32Array(m).fill(1), ang: new Float32Array(m), c: null };
  let x1 = 0, y0 = 1e9, y1 = 0, z1 = 0;
  const conColor = celdas.some(q => q.c);
  if (conColor) f.c = new Float32Array(m * 3);
  celdas.forEach((q, i) => {
    f.p[i * 3] = q.x; f.p[i * 3 + 1] = q.y; f.p[i * 3 + 2] = q.z;
    if (conColor) f.c.set(q.c || [1, 1, 1], i * 3);
    x1 = Math.max(x1, Math.abs(q.x)); y1 = Math.max(y1, q.y); y0 = Math.min(y0, q.y); z1 = Math.max(z1, Math.abs(q.z));
  });
  f.figura = celdas.length;
  f.ancho = 2 * x1 + lado; f.alto = y1 + lado / 2; f.fondo = 2 * z1 + lado; f.y0 = celdas.length ? y0 - lado / 2 : 0;
  const r = azar(semilla);
  for (let i = celdas.length; i < m; i++) {
    const a = r() * Math.PI * 2, d = 0.62 + r() * 0.75, rx = Math.max(x1, 3), s = 0.45 + r() * 0.35;
    f.p[i * 3] = Math.cos(a) * d * rx; f.p[i * 3 + 1] = lado * s / 2; f.p[i * 3 + 2] = atras ? -2.2 - Math.abs(Math.sin(a)) * d * 5 : Math.sin(a) * d * Math.max(3.4, rx * 0.55) - 0.4;
    f.s[i] = s; f.ang[i] = r() * 6;
    if (conColor) f.c.set(suelto || f.c.subarray((i % celdas.length) * 3, (i % celdas.length) * 3 + 3), i * 3);
  }
  return f;
}

/* De una imagen (datos RGBA) a cubos: un número, un emoji o una portada.
   Busca el cubo más chico con el que alcanzan los `m`. `capas` es el grosor. */
export function deImagen(px, w, h, m, { ancho = 10, alto = 99, capas = 2, color = null, propio = false, orden = "x", piso = true, umbral = 0.5, suelto = null } = {}) {
  let ax = w, ay = h, bx = -1, by = -1;
  const sat = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let fila = 0;
    for (let x = 0; x < w; x++) {
      const a = px[(y * w + x) * 4 + 3];
      if (a > 40) { if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; }
      fila += a; sat[(y + 1) * (w + 1) + x + 1] = sat[y * (w + 1) + x + 1] + fila;
    }
  }
  if (bx < 0) return arma([], m, 0.3);
  const W = bx - ax + 1, H = by - ay + 1;
  const cubre = (x, y, c) => {
    const X0 = Math.round(x), Y0 = Math.round(y), X1 = Math.min(w, Math.round(x + c)), Y1 = Math.min(h, Math.round(y + c));
    const n = (X1 - X0) * (Y1 - Y0);
    return n > 0 ? (sat[Y1 * (w + 1) + X1] - sat[Y0 * (w + 1) + X1] - sat[Y1 * (w + 1) + X0] + sat[Y0 * (w + 1) + X0]) / n / 255 : 0;
  };
  const celdasDe = c => {
    const cols = Math.max(1, Math.round(W / c)), filas = Math.max(1, Math.round(H / c)), cx = W / cols, cy = H / filas, L = [];
    for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) if (cubre(ax + i * cx, ay + j * cy, Math.min(cx, cy)) > umbral) L.push([i, j]);
    return { L, cols, filas, cx, cy };
  };
  let mejor = null;
  for (let c = Math.max(W, H) / 3; c >= 2; c *= 0.965) {
    const q = celdasDe(c);
    if (q.L.length * capas > m) break;
    if (q.L.length && (!mejor || q.L.length >= mejor.L.length)) mejor = q;
  }
  if (!mejor) mejor = celdasDe(Math.max(W, H) / 5);
  const lado = Math.min(ancho / mejor.cols, alto / mejor.filas), celdas = [];
  for (const [i, j] of mejor.L) {
    let c = null;
    if (propio) {
      let R = 0, G = 0, B = 0, A = 0;
      const xa = Math.floor(ax + i * mejor.cx), ya = Math.floor(ay + j * mejor.cy), paso = Math.max(1, Math.floor(mejor.cx / 6));
      for (let y = ya; y < ya + mejor.cy; y += paso) for (let x = xa; x < xa + mejor.cx; x += paso) {
        const o = (Math.min(h - 1, y) * w + Math.min(w - 1, x)) * 4, a = px[o + 3];
        R += px[o] * a; G += px[o + 1] * a; B += px[o + 2] * a; A += a;
      }
      c = A ? [R / A / 255, G / A / 255, B / A / 255] : [1, 1, 1];
    } else if (color) c = typeof color === "function" ? color(i / mejor.cols, 1 - j / mejor.filas) : color;
    for (let k = 0; k < capas; k++) celdas.push({ x: (i - (mejor.cols - 1) / 2) * lado, y: (mejor.filas - j - 0.5) * lado, z: (k - (capas - 1) / 2) * lado, c: c && k !== capas - 1 && propio ? c.map(v => v * 0.8) : c });
  }
  return arma(celdas, m, lado, { suelto, orden: orden === "x" ? (a, b) => a.x - b.x || a.y - b.y : (a, b) => a.y - b.y || a.x - b.x });
}

/* Un sólido dado por una función: solo la cáscara, que es lo que se ve.
   `fn(x, y, z)` devuelve falso, verdadero o el color. */
export function solido(fn, [X, Y, Z], m, { orden = null, suelto = null } = {}) {
  let mejor = null;
  for (let lado = Math.max(X, Y, Z) / 6; lado > 0.05; lado *= 0.955) {
    const nx = Math.ceil(X / lado / 2), ny = Math.ceil(Y / lado), nz = Math.ceil(Z / lado / 2), celdas = [];
    const A = 2 * nx + 1, C = 2 * nz + 1, val = new Array(A * ny * C);
    for (let j = 0; j < ny; j++) for (let k = 0; k < C; k++) for (let i = 0; i < A; i++) val[(j * C + k) * A + i] = fn((i - nx) * lado, (j + 0.5) * lado, (k - nz) * lado);
    const en = (i, j, k) => i >= 0 && i < A && j >= 0 && j < ny && k >= 0 && k < C && val[(j * C + k) * A + i];
    for (let j = 0; j < ny; j++) for (let k = 0; k < C; k++) for (let i = 0; i < A; i++) {
      const v = en(i, j, k);
      if (v && !(en(i - 1, j, k) && en(i + 1, j, k) && en(i, j - 1, k) && en(i, j + 1, k) && en(i, j, k - 1) && en(i, j, k + 1)))
        celdas.push({ x: (i - nx) * lado, y: (j + 0.5) * lado, z: (k - nz) * lado, c: v === true ? null : v });
    }
    if (celdas.length > m) break;
    mejor = { celdas, lado };
  }
  return arma(mejor ? mejor.celdas : [], m, mejor ? mejor.lado : 0.3, { suelto, orden: orden || ((a, b) => a.y - b.y || a.x - b.x) });
}

/* La copa: el cáliz se llena de oro hasta `lleno` (0–1), la parte de
   partidas ganadas; el pie es siempre de oro. */
export function copa(m, lleno, oro, vacio) {
  const claro = mezclaRgb(oro, [1, 1, 1], 0.4);
  return solido((x, y, z) => {
    const r = Math.hypot(x, z);
    let hay = false;
    if (y < 0.9) hay = r < 2.7;
    else if (y < 1.6) hay = r < 2;
    else if (y < 3.6) hay = r < (Math.abs(y - 2.6) < 0.4 ? 1.15 : 0.72);
    else if (y < 9.6) { const R = 1 + 2.7 * Math.sqrt((y - 3.6) / 6); hay = r < R && (y < 4.8 || r > R - 0.85); }
    if (!hay && y > 4.6 && y < 9) { const d = Math.hypot(Math.abs(x) - 3.6, y - 6.9); hay = Math.abs(d - 1.45) < 0.36 && Math.abs(z) < 0.45 && Math.abs(x) > 2.6; }
    if (!hay) return false;
    const k = (y - 3.6) / 6;
    return k <= lleno ? (k > lleno - 0.07 && k > 0 ? claro : oro) : vacio;
  }, [11, 9.7, 8], m);
}
/* La gema de los logros, tallada en ocho caras. */
export function gema(m, tonos) {
  return solido((x, y, z) => {
    if (y < 0.9) return false;
    const v = y - 0.9, r = v < 5.2 ? 0.2 + 4.5 * v / 5.2 : 4.7 - (v - 5.2) * 1.05;
    if (v > 6.9) return false;
    let d = 0, cara = 0;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.39, q = x * Math.cos(a) + z * Math.sin(a); if (q > d) { d = q; cara = k; } }
    if (d >= r) return false;
    return v > 6.5 ? tonos[0] : tonos[1 + (cara + (v > 5.2 ? 1 : 0)) % (tonos.length - 1)];
  }, [10, 7.9, 10], m);
}
/* Un planeta con franjas: los cubos van en orden, así que cada juego ocupa
   su propia franja de latitud. */
export function planeta(m, R = 3.5) {
  const lado = Math.sqrt(4 * Math.PI * R * R / m) * 0.98, celdas = [];
  for (let i = 0; i < m; i++) {
    const y = 1 - (i + 0.5) * 2 / m, r = Math.sqrt(1 - y * y), a = i * 2.399963;
    celdas.push({ x: Math.cos(a) * r * R, y: y * R + R + 0.7, z: Math.sin(a) * r * R });
  }
  return arma(celdas, m, lado);
}
/* El montón donde caen al principio: de abajo hacia arriba. */
export function monton(m) {
  const R = 4.6, H = 4.4, r = azar(23);
  let lado = 0.6, puntos = [];
  for (; lado > 0.08; lado *= 0.96) {
    puntos = [];
    const n = Math.ceil(R / lado);
    for (let j = 0; j * lado * 0.86 < H; j++) for (let i = -n; i <= n; i++) for (let k = -n; k <= n; k++) {
      const x = (i + (j % 2) / 2) * lado, y = (j * 0.86 + 0.5) * lado, z = (k + (j % 2) / 2) * lado, d = Math.hypot(x, z);
      if (d < R * Math.pow(1 - y / H, 0.8) + lado * 0.3 && y < H) puntos.push({ x: x + (r() - 0.5) * lado * 0.4, y, z: z + (r() - 0.5) * lado * 0.4 });
    }
    if (puntos.length >= m) break;
  }
  const f = arma(puntos, m, lado);
  for (let i = 0; i < m; i++) f.ang[i] = r() * 6;
  return f;
}
/* Una torre por juego: `cuantos` cubos cada una, en ese orden; los demás
   juegos quedan en el suelo. `x` es dónde va cada torre. */
export function torres(m, cuantos) {
  const max = Math.max(1, ...cuantos), k = Math.max(1, Math.round(Math.cbrt(max / 5))), n = cuantos.length;
  const sep = k + Math.max(1.2, k * 0.55), pisos = Math.ceil(max / (k * k));
  const lado = Math.min(10 / (n * sep), 8 / pisos), celdas = [], x = [], y = [];
  cuantos.forEach((q, t) => {
    const cx = (t - (n - 1) / 2) * sep * lado;
    x.push(cx); y.push(Math.ceil(q / (k * k)) * lado);
    for (let i = 0; i < q; i++) {
      const p = Math.floor(i / (k * k)), e = i % (k * k);
      celdas.push({ x: cx + (e % k - (k - 1) / 2) * lado, y: (p + 0.5) * lado, z: (Math.floor(e / k) - (k - 1) / 2) * lado });
    }
  });
  const f = arma(celdas, m, lado, { atras: true });
  f.torres = { x, y, w: k * lado };
  return f;
}
/* El marco de la portada: un anillo rectangular de varias vueltas. */
export function marco(m, W, H, cy, color) {
  for (let lado = 0.9; ; lado *= 0.96) {
    const celdas = [];
    for (let v = 0; v < 3; v++) for (let c = 0; c < 3; c++) {
      const w = Math.round(W / lado / 2) + 0.5 + v, h = Math.round(H / lado / 2) + 0.5 + v;
      for (let i = -w; i <= w; i++) for (const s of [-1, 1]) celdas.push({ x: i * lado, y: cy + s * h * lado, z: (c - 1.2) * lado, c: color });
      for (let j = -h + 1; j <= h - 1; j++) for (const s of [-1, 1]) celdas.push({ x: s * w * lado, y: cy + j * lado, z: (c - 1.2) * lado, c: color });
    }
    if (celdas.length > m * 0.72 || lado < 0.1) return arma(celdas, m, lado, { suelto: color, orden: (a, b) => Math.atan2(a.y - cy, a.x) - Math.atan2(b.y - cy, b.x) });
  }
}
/* Junta dos formas en una (los dos marcadores del rival, el número y su
   podio), cada una con su corrimiento. */
export function junta(lista) {
  const m = lista.reduce((t, [f]) => t + f.m, 0), r = { m, p: new Float32Array(m * 3), s: new Float32Array(m), ang: new Float32Array(m), c: null, figura: 0 };
  const lado = r.lado = Math.max(...lista.map(([f]) => f.lado));
  if (lista.some(([f]) => f.c)) r.c = new Float32Array(m * 3).fill(1);
  let o = 0, x1 = 0, y1 = 0, z1 = 0, y0 = 1e9;
  for (const [f, dx = 0, dy = 0, dz = 0] of lista) {
    for (let i = 0; i < f.m; i++) {
      const suelto = i >= f.figura;
      r.p[(o + i) * 3] = f.p[i * 3] + dx; r.p[(o + i) * 3 + 1] = f.p[i * 3 + 1] + (suelto ? 0 : dy); r.p[(o + i) * 3 + 2] = f.p[i * 3 + 2] + dz;
      r.s[o + i] = f.s[i] * f.lado / lado; r.ang[o + i] = f.ang[i];
      if (f.c) r.c.set(f.c.subarray(i * 3, i * 3 + 3), (o + i) * 3);
    }
    x1 = Math.max(x1, Math.abs(dx) + f.ancho / 2); y1 = Math.max(y1, f.alto + dy); y0 = Math.min(y0, f.y0 + dy); z1 = Math.max(z1, Math.abs(dz) + f.fondo / 2);
    o += f.m; r.figura += f.figura;
  }
  r.ancho = 2 * x1; r.alto = y1; r.y0 = y0; r.fondo = 2 * z1;
  return r;
}
/* Escalones de podio: cajas [x, ancho, alto, profundidad]. */
export const podio = (m, cajas, c) => {
  const X = 2 * Math.max(...cajas.map(q => Math.abs(q[0]) + q[1] / 2)), Y = Math.max(...cajas.map(q => q[2])), Z = Math.max(...cajas.map(q => q[3]));
  return solido((x, y, z) => cajas.some(q => Math.abs(x - q[0]) <= q[1] / 2 && y < q[2] && Math.abs(z) <= q[3] / 2) && c, [X, Y, Z], m);
};
/* Las que se mueven solas (el remolino, los fuegos): el sitio lo calcula el
   enjambre en cada cuadro; aquí solo su tamaño y sus colores. */
export function libre(m, { lado, ancho, alto, c = null }) {
  return { m, lado, p: new Float32Array(m * 3), s: new Float32Array(m).fill(1), ang: new Float32Array(m), c, ancho, alto, fondo: ancho, y0: 0, figura: m };
}
