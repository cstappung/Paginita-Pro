// Esqueletos sin librerías: cadenas, piernas y brazos que alcanzan un punto,
// pasos que no resbalan, resortes y muñecos de trapo. Puro: se prueba en Node.
export const P = Math.PI;
export const lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), suave = x => { x = lim(x); return x * x * (3 - 2 * x); }, mez = (a, b, t) => a + (b - a) * t;
/** Sube entre a y b y baja entre c y d. */
export const meseta = (x, a, b, c, d) => suave((x - a) / (b - a)) * (1 - suave((x - c) / (d - c)));
const h3 = [0, 0, 0], g3 = [0, 0, 0];

/** Lo fijo de un cuerpo: huesos = [{n, padre, p:{x,y,z}}]. */
export function molde(huesos) {
  const n = huesos.length, m = { n, padre: new Int16Array(n), p: new Float32Array(n * 3), d: new Float32Array(n * 3), num: {} };
  huesos.forEach((h, i) => { m.num[h.n] = i; m.padre[i] = h.padre; m.p.set([h.p.x, h.p.y, h.p.z], i * 3); });
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) m.d[i * 3 + k] = m.p[i * 3 + k] - (m.padre[i] < 0 ? 0 : m.p[m.padre[i] * 3 + k]);
  return m;
}
export function qEuler(o, i, x, y, z) { // orden YXZ
  const a = Math.cos(x / 2), b = Math.cos(y / 2), c = Math.cos(z / 2), s = Math.sin(x / 2), t = Math.sin(y / 2), u = Math.sin(z / 2);
  o[i] = s * b * c + a * t * u; o[i + 1] = a * t * c - s * b * u; o[i + 2] = a * b * u - s * t * c; o[i + 3] = a * b * c + s * t * u;
}
export function qMul(o, k, a, i, b, j) {
  const ax = a[i], ay = a[i + 1], az = a[i + 2], aw = a[i + 3], bx = b[j], by = b[j + 1], bz = b[j + 2], bw = b[j + 3];
  o[k] = aw * bx + ax * bw + ay * bz - az * by; o[k + 1] = aw * by - ax * bz + ay * bw + az * bx; o[k + 2] = aw * bz + ax * by - ay * bx + az * bw; o[k + 3] = aw * bw - ax * bx - ay * by - az * bz;
}
export function qGira(o, q, i, x, y, z) {
  const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x);
  o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o;
}
// Base de tres ejes desde una dirección y hacia dónde dobla.
const base = (o, x, y, z, u, v, w) => {
  let l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; let d = u * x + v * y + w * z; u -= d * x; v -= d * y; w -= d * z; l = Math.hypot(u, v, w);
  if (l < 1e-5) { if (Math.abs(x) < .8) { u = 1; v = w = 0; } else { v = 1; u = w = 0; } d = u * x + v * y + w * z; u -= d * x; v -= d * y; w -= d * z; l = Math.hypot(u, v, w); }
  u /= l; v /= l; w /= l; o[0] = x; o[1] = y; o[2] = z; o[3] = u; o[4] = v; o[5] = w; o[6] = y * w - z * v; o[7] = z * u - x * w; o[8] = x * v - y * u; return o;
};
const qMat = (o, i, a, b, c, d, e, f, g, h, k) => { // filas
  const t = a + e + k; let s;
  if (t > 0) { s = .5 / Math.sqrt(t + 1); o[i + 3] = .25 / s; o[i] = (h - f) * s; o[i + 1] = (c - g) * s; o[i + 2] = (d - b) * s; }
  else if (a > e && a > k) { s = 2 * Math.sqrt(1 + a - e - k); o[i + 3] = (h - f) / s; o[i] = .25 * s; o[i + 1] = (b + d) / s; o[i + 2] = (c + g) / s; }
  else if (e > k) { s = 2 * Math.sqrt(1 + e - a - k); o[i + 3] = (c - g) / s; o[i] = (b + d) / s; o[i + 1] = .25 * s; o[i + 2] = (f + h) / s; }
  else { s = 2 * Math.sqrt(1 + k - a - e); o[i + 3] = (d - b) / s; o[i] = (c + g) / s; o[i + 1] = (f + h) / s; o[i + 2] = .25 * s; }
};
const A = new Float64Array(9), B = new Float64Array(9), T4 = new Float64Array(4);
/** El giro que lleva la dirección (y el doblez) del molde a la de ahora. */
export function qLleva(o, i, d, u, d0, u0) {
  base(A, d[0], d[1], d[2], u[0], u[1], u[2]); base(B, d0[0], d0[1], d0[2], u0[0], u0[1], u0[2]);
  const f = (r, c) => A[r] * B[c] + A[3 + r] * B[3 + c] + A[6 + r] * B[6 + c]; qMat(o, i, f(0, 0), f(0, 1), f(0, 2), f(1, 0), f(1, 1), f(1, 2), f(2, 0), f(2, 1), f(2, 2));
}

/** Una postura: giro, lugar y tamaño de cada hueso, en metros y mirando a +z. */
export class Pose {
  constructor(m) { this.m = m; this.q = new Float64Array(m.n * 4); this.p = new Float64Array(m.n * 3); this.s = new Float64Array(m.n).fill(1); }
  raiz(x, y, z, rx = 0, ry = 0, rz = 0, s = 1) { const d = this.m.d; this.p[0] = d[0] * s + x; this.p[1] = d[1] * s + y; this.p[2] = d[2] * s + z; this.s[0] = s; qEuler(this.q, 0, rx, ry, rz); }
  lugar(i) { // dónde nace el hueso, según su padre
    const k = this.m.padre[i], d = this.m.d, s = this.s[k]; qGira(h3, this.q, k * 4, d[i * 3] * s, d[i * 3 + 1] * s, d[i * 3 + 2] * s); for (let j = 0; j < 3; j++) this.p[i * 3 + j] = this.p[k * 3 + j] + h3[j];
  }
  gira(i, x = 0, y = 0, z = 0, s = 1) { const k = this.m.padre[i]; this.lugar(i); this.s[i] = this.s[k] * s; qEuler(T4, 0, x, y, z); qMul(this.q, i * 4, this.q, k * 4, T4, 0); }
  // Apunta el hueso i hacia (x,y,z); `hijo` dice cuál es su largo en el molde.
  apunta(i, hijo, x, y, z, u, u0 = u) {
    this.lugar(i); this.s[i] = this.s[this.m.padre[i]]; const m = this.m.p; for (let j = 0; j < 3; j++) g3[j] = m[hijo * 3 + j] - m[i * 3 + j];
    qLleva(this.q, i * 4, [x - this.p[i * 3], y - this.p[i * 3 + 1], z - this.p[i * 3 + 2]], u, g3, u0);
  }
  largo(i, j) { const m = this.m.p; return Math.hypot(m[i * 3] - m[j * 3], m[i * 3 + 1] - m[j * 3 + 1], m[i * 3 + 2] - m[j * 3 + 2]) * this.s[0]; }
  // Dos huesos (i, j) para que k llegue a (x,y,z), doblando hacia u.
  alcanza(i, j, k, x, y, z, u, u0 = u) {
    this.lugar(i); const p = this.p, a = p[i * 3], b = p[i * 3 + 1], c = p[i * 3 + 2], l1 = this.largo(i, j), l2 = this.largo(j, k); let dx = x - a, dy = y - b, dz = z - c, l = Math.hypot(dx, dy, dz) || 1e-4; dx /= l; dy /= l; dz /= l; l = lim(l, Math.abs(l1 - l2) + .01, (l1 + l2) * .998);
    const t = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - t * t)), e = u[0] * dx + u[1] * dy + u[2] * dz; let ux = u[0] - e * dx, uy = u[1] - e * dy, uz = u[2] - e * dz; const n = Math.hypot(ux, uy, uz) || 1; ux /= n; uy /= n; uz /= n;
    this.apunta(i, j, a + dx * t + ux * h, b + dy * t + uy * h, c + dz * t + uz * h, u, u0); this.apunta(j, k, a + dx * l, b + dy * l, c + dz * l, u, u0);
  }
  // Un hueso que mira como quiera, sin seguir el giro del padre.
  suelto(i, rx, ry, rz, s = 1) { this.lugar(i); this.s[i] = this.s[this.m.padre[i]] * s; qEuler(this.q, i * 4, rx, ry, rz); }
  punto(i, x, y, z, o) { const m = this.m.p, s = this.s[i]; qGira(o, this.q, i * 4, (x - m[i * 3]) * s, (y - m[i * 3 + 1]) * s, (z - m[i * 3 + 2]) * s); o[0] += this.p[i * 3]; o[1] += this.p[i * 3 + 1]; o[2] += this.p[i * 3 + 2]; return o; }
  // Orienta el hueso i: la dirección d0 del molde queda en d (y su doblez u0 en u).
  dirige(i, dx, dy, dz, ax, ay, az, ux, uy, uz, vx = ux, vy = uy, vz = uz) { qLleva(this.q, i * 4, [dx, dy, dz], [ux, uy, uz], [ax, ay, az], [vx, vy, vz]); }
  apuntaD(i, dx, dy, dz, d0) { this.lugar(i); this.s[i] = this.s[this.m.padre[i]]; this.dirige(i, dx, dy, dz, d0[0], d0[1], d0[2], 0, 0, 1); }
  // Escribe las matrices 3x4 (tres textos por hueso), ya puestas en el mundo.
  escribe(sal, i0, x, y, z, yaw) {
    const c = Math.cos(yaw), s = Math.sin(yaw), { q, p, m, n = m.n } = this;
    for (let i = 0, k = i0; i < n; i++, k += 12) {
      const e = this.s[i], a = q[i * 4], b = q[i * 4 + 1], d = q[i * 4 + 2], w = q[i * 4 + 3], r0 = (1 - 2 * (b * b + d * d)) * e, r1 = 2 * (a * b - d * w) * e, r2 = 2 * (a * d + b * w) * e, r3 = 2 * (a * b + d * w) * e, r4 = (1 - 2 * (a * a + d * d)) * e, r5 = 2 * (b * d - a * w) * e, r6 = 2 * (a * d - b * w) * e, r7 = 2 * (b * d + a * w) * e, r8 = (1 - 2 * (a * a + b * b)) * e;
      const mx = m.p[i * 3], my = m.p[i * 3 + 1], mz = m.p[i * 3 + 2], tx = p[i * 3] - r0 * mx - r1 * my - r2 * mz, ty = p[i * 3 + 1] - r3 * mx - r4 * my - r5 * mz, tz = p[i * 3 + 2] - r6 * mx - r7 * my - r8 * mz;
      sal[k] = c * r0 + s * r6; sal[k + 1] = c * r1 + s * r7; sal[k + 2] = c * r2 + s * r8; sal[k + 3] = c * tx + s * tz + x;
      sal[k + 4] = r3; sal[k + 5] = r4; sal[k + 6] = r5; sal[k + 7] = ty + y; sal[k + 8] = c * r6 - s * r0; sal[k + 9] = c * r7 - s * r1; sal[k + 10] = c * r8 - s * r2; sal[k + 11] = c * tz - s * tx + z;
    }
  }
}
/** Un punto del mundo llevado al molde, por la matriz ya escrita del hueso i. */
export function alMolde(D, i0, i, x, y, z) {
  const k = i0 + i * 12, dx = x - D[k + 3], dy = y - D[k + 7], dz = z - D[k + 11], e = D[k] ** 2 + D[k + 4] ** 2 + D[k + 8] ** 2 || 1;
  return [(D[k] * dx + D[k + 4] * dy + D[k + 8] * dz) / e, (D[k + 1] * dx + D[k + 5] * dy + D[k + 9] * dz) / e, (D[k + 2] * dx + D[k + 6] * dy + D[k + 10] * dz) / e];
}

/** Resorte: r = [valor, rapidez]. k dureza, c freno. */
export function resorte(r, meta, k, c, dt) { let q = dt; while (q > 0) { const h = Math.min(q, .02); r[1] += ((meta - r[0]) * k - r[1] * c) * h; r[0] += r[1] * h; q -= h; } return r[0]; }

/** Pasos plantados: un pie apoyado no se mueve hasta que le toca. pies = [{x, z, f}], f = desfase.
 *  Devuelve en e.pies lugares propios (x,y,z) y s = avance en el aire (o -1). */
export function pisa(e, z, dt, { pies, ciclo, aire = .42, alto = .1, yaw = z.yaw, suelo = null, corre = 0 }) {
  const c = Math.cos(yaw), s = Math.sin(yaw), v = e.vel, dx = Math.sin(z.yaw), dz = Math.cos(z.yaw); let F = e.pies;
  if (!F || F.length !== pies.length || Math.hypot(e.ux - z.x, e.uz - z.z) > 1.6 || Math.abs(e.uy - z.y) > 1.1) { F = e.pies = pies.map(p => ({ X: z.x + p.x * c + p.z * s, Y: z.y, Z: z.z - p.x * s + p.z * c, u: 1, s: -1, ex: 0 })); e.fase = e.fase || 0; }
  e.ux = z.x; e.uy = z.y; e.uz = z.z; let lejos = 0;
  F.forEach((f, i) => { const p = pies[i]; lejos = Math.max(lejos, Math.hypot(z.x + p.x * c + p.z * s - f.X, z.z - p.x * s + p.z * c - f.Z)); });
  const L = ciclo, r = Math.max(v / L, lejos > .2 * L ? 1.5 : 0, F.some(f => f.s >= 0) ? 1.1 : 0); e.fase = (e.fase + r * dt) % 1; e.ritmo = r; e.piso = 0;
  F.forEach((f, i) => {
    const p = pies[i], u = (e.fase + p.f) % 1;
    if (u < aire && r > 0) {
      if (f.s < 0) { f.a = f.X; f.b = f.Y; f.c = f.Z; }
      const t = (aire - u) / r + (1 - aire) / r * .5, vx = dx * v * t, vz = dz * v * t, X = z.x + p.x * c + p.z * s + vx, Z = z.z - p.x * s + p.z * c + vz; f.s = u / aire; const k = suave(f.s);
      if (f.u >= aire || f.G === undefined) f.G = z.y; if (suelo && f.s > .5 && !f.m) { f.m = 1; const y = suelo(X, Z, z.y + .62); f.G = y > z.y - .7 ? y : z.y; }
      f.X = mez(f.a, X, k); f.Z = mez(f.c, Z, k); f.Y = mez(f.b, f.G, k) + Math.sin(f.s * P) * alto * mez(1, 1.7, corre);
    } else if (f.s >= 0) { f.s = -1; f.m = 0; f.Y = f.G ?? z.y; e.piso = i + 1; }
    f.u = u; const ax = f.X - z.x, az = f.Z - z.z; f.x = ax * Math.cos(z.yaw) - az * Math.sin(z.yaw); f.y = f.Y - z.y; f.z = ax * Math.sin(z.yaw) + az * Math.cos(z.yaw);
  });
  return F;
}

/** Algo que cuelga: t = {x,y,z,a,b,c} en el mundo. Devuelve su dirección. */
export function cuelga(t, ox, oy, oz, rx, ry, rz, largo, dt, peso = 1, freno = 3) {
  const X = ox + rx * largo, Y = oy + ry * largo, Z = oz + rz * largo; if (t.x === undefined || Math.hypot(t.x - ox, t.y - oy, t.z - oz) > largo * 4) { t.x = X; t.y = Y; t.z = Z; t.a = t.b = t.c = 0; }
  const h = Math.min(dt, .033), K = 60; t.a += ((X - t.x) * K - t.a * freno) * h; t.b += ((Y - t.y) * K - t.b * freno - 9.8 * peso) * h; t.c += ((Z - t.z) * K - t.c * freno) * h; t.x += t.a * h; t.y += t.b * h; t.z += t.c * h;
  let dx = t.x - ox, dy = t.y - oy, dz = t.z - oz; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; t.x = ox + dx * largo; t.y = oy + dy * largo; t.z = oz + dz * largo; const f = t.a * dx + t.b * dy + t.c * dz; t.a -= f * dx; t.b -= f * dy; t.c -= f * dz; return [dx, dy, dz];
}

/** Muñeco de trapo: puntos con radio unidos por palos. Las uniones se leen de sus lugares al nacer. */
export class Trapo {
  constructor(puntos, palos) { this.n = puntos.length; this.x = new Float64Array(this.n * 3); this.o = new Float64Array(this.n * 3); this.r = puntos.map(p => p[3]); puntos.forEach((p, i) => { for (let k = 0; k < 3; k++) this.x[i * 3 + k] = this.o[i * 3 + k] = p[k]; }); this.palos = palos.map(([a, b, min]) => [a, b, this.dista(a, b), min || 0]); this.golpe = 0; this.acum = 0; }
  dista(a, b) { const x = this.x; return Math.hypot(x[a * 3] - x[b * 3], x[a * 3 + 1] - x[b * 3 + 1], x[a * 3 + 2] - x[b * 3 + 2]); }
  empuja(i, vx, vy, vz) { const h = 1 / 60; this.o[i * 3] -= vx * h; this.o[i * 3 + 1] -= vy * h; this.o[i * 3 + 2] -= vz * h; }
  paso(dt, piso) { // paso fijo: igual a 30 que a 144 cuadros
    this.acum = Math.min(this.acum + dt, .1); const { x, o, r } = this; this.golpe = 0;
    while (this.acum > 1 / 60) {
      this.acum -= 1 / 60;
      for (let i = 0; i < this.n * 3; i++) { const v = (x[i] - o[i]) * .992; o[i] = x[i]; x[i] += v - (i % 3 === 1 ? 9.8 / 3600 * 1.25 : 0); }
      for (let q = 0; q < 5; q++) {
        for (const [a, b, l, min] of this.palos) { const i = a * 3, j = b * 3, dx = x[j] - x[i], dy = x[j + 1] - x[i + 1], dz = x[j + 2] - x[i + 2], d = Math.hypot(dx, dy, dz) || 1e-6; if (min && d > l * min) continue; const k = (d - (min ? l * min : l)) / d * .5; x[i] += dx * k; x[i + 1] += dy * k; x[i + 2] += dz * k; x[j] -= dx * k; x[j + 1] -= dy * k; x[j + 2] -= dz * k; }
        for (let i = 0; i < this.n; i++) { const k = i * 3, y = piso + r[i]; if (x[k + 1] < y) { const v = o[k + 1] - x[k + 1]; if (q === 0 && v > .03) this.golpe = Math.max(this.golpe, v * 60); x[k + 1] = y; o[k + 1] = y - Math.max(0, v) * .28; o[k] = mez(o[k], x[k], .32); o[k + 2] = mez(o[k + 2], x[k + 2], .32); } }
      }
    }
  }
}
/** Un pedazo que salió volando: gira, rebota y queda botado. */
export function vuelaPedazo(t, dt, piso, radio = .12) {
  const h = Math.min(dt, .04); t.v[1] -= 11 * h; for (let k = 0; k < 3; k++) t.p[k] += t.v[k] * h;
  if (t.p[1] < piso + radio) { t.p[1] = piso + radio; if (t.v[1] < 0) t.v[1] *= -.32; t.v[0] *= .7; t.v[2] *= .7; for (let k = 0; k < 3; k++) t.w[k] *= .62; }
  const a = Math.hypot(...t.w) * h; if (a > 1e-5) { const s = Math.sin(a / 2) / (a / h), d = [t.w[0] * s, t.w[1] * s, t.w[2] * s, Math.cos(a / 2)], q = [0, 0, 0, 0]; qMul(q, 0, d, 0, t.q, 0); const l = Math.hypot(...q); t.q = q.map(v => v / l); }
}
