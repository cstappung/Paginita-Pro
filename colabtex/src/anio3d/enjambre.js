/* El enjambre: los cubitos de «Tu año en Paginita», que son los mismos de
   principio a fin. `va(forma, estilo)` los lleva de donde estén a otra
   forma; `paso` calcula dónde está cada uno.

   Se calcula en la CPU (menos de 3.000 cubos: cerca de un milisegundo) y
   no en un shader, porque cada escena los mueve distinto y porque el dedo
   los empuja. Todo sale del reloj del cuento, así que la pausa los detiene
   en el aire. */
import { InstancedMesh, InstancedBufferAttribute, DynamicDrawUsage } from "three";
import { azar } from "./formas.js";

const TAU = Math.PI * 2, ADIOS = 0.24;
/* sRGB a lineal (los colores llegan como se escriben en la página). */
const lineal = x => x * (x * (x * 0.305306011 + 0.682171111) + 0.012522878);
const sale = x => 1 - Math.pow(1 - x, 4);
const entraSale = x => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2);
const golpe = x => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
function rebota(x) {
  const n = 7.5625, d = 2.75;
  if (x < 1 / d) return n * x * x;
  if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75;
  if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375;
  return n * (x -= 2.625 / d) * x + 0.984375;
}

export class Enjambre {
  constructor(geo, mat, tope) {
    this.tope = tope; this.m = 0;
    this.malla = new InstancedMesh(geo, mat, tope);
    this.malla.instanceMatrix.setUsage(DynamicDrawUsage);
    this.malla.instanceColor = new InstancedBufferAttribute(new Float32Array(tope * 3).fill(1), 3);
    this.malla.instanceColor.setUsage(DynamicDrawUsage);
    this.malla.frustumCulled = false; this.malla.castShadow = this.malla.receiveShadow = true;
    const F = n => new Float32Array(tope * n);
    this.p = F(3); this.p0 = F(3); this.c0 = F(3); this.col = F(3).fill(1); this.base = F(3).fill(1);
    this.a = F(1); this.a0 = F(1); this.e = F(1); this.e0 = F(1); this.dem = F(1); this.arco = F(1); this.az = F(4);
    this.eje = F(3); this.emp = F(3); this.vel = F(3); this.pv = F(4); this.llego = new Uint8Array(tope);
    const r = azar(77);
    for (let i = 0; i < tope; i++) {
      const u = r() * 2 - 1, t = r() * TAU, q = Math.sqrt(1 - u * u);
      this.eje.set([q * Math.cos(t), u, q * Math.sin(t)], i * 3);
      this.az.set([r(), r(), r(), r()], i * 4);
    }
    this.f = null; this.estilo = null; this.t = 0; this.energia = 0; this.giro = 0; this.color = true;
  }
  /* Cuántos cubos hay y el color de cada uno (el de su juego). Los que se
     suman nacen encima de otro, sin tamaño. */
  piezas(m, base) {
    m = Math.min(m, this.tope);
    for (let i = this.m; i < m; i++) {
      const k = this.m ? Math.floor(this.az[i * 4] * this.m) : -1;
      for (let d = 0; d < 3; d++) this.p[i * 3 + d] = k < 0 ? 0 : this.p[k * 3 + d];
      this.e[i] = 0;
    }
    this.m = m; this.malla.count = m;
    if (base) this.base.set(base.subarray(0, m * 3));
  }
  /* `estilo` = {dur, escalon, orden, arco, giros, ease, modo, caida, explota} */
  va(f, estilo = {}) {
    const E = Object.assign({ dur: 0.9, escalon: 0.6, orden: "azar", arco: 2, giros: 1, ease: "sale", modo: "", caida: 0, explota: 0 }, estilo);
    const g = this.giro, cg = Math.cos(g), sg = Math.sin(g), { p, p0, a, a0, e, e0, col, c0, az } = this;
    /* Lo que estaba girando con el conjunto queda donde se veía. */
    for (let i = 0; i < this.m; i++) {
      const j = i * 3, x = p[j], z = p[j + 2];
      p0[j] = x * cg + z * sg; p0[j + 1] = p[j + 1]; p0[j + 2] = -x * sg + z * cg;
      /* Antes de llover, los de la figura anterior se encogen donde están. */
      if (E.caida) { this.pv.set([p0[j], p0[j + 1], p0[j + 2], e[i]], i * 4); p0[j] = f.p[j] + (az[i * 4] - 0.5) * 1.5; p0[j + 1] = f.p[j + 1] + E.caida * (0.8 + az[i * 4 + 1] * 0.4); p0[j + 2] = f.p[j + 2] + (az[i * 4 + 2] - 0.5) * 1.5; }
      a0[i] = a[i] % TAU; e0[i] = E.caida ? 0 : e[i];
      c0[j] = col[j]; c0[j + 1] = col[j + 1]; c0[j + 2] = col[j + 2];
      let k = az[i * 4 + 3];
      if (E.orden === "indice") k = i / this.m;
      else if (E.orden === "x") k = Math.min(1, Math.max(0, f.p[j] / f.ancho + 0.5)) * 0.8 + k * 0.2;
      else if (E.orden === "y") k = Math.min(1, f.p[j + 1] / f.alto) * 0.8 + k * 0.2;
      else if (E.orden === "centro") k = Math.min(1, Math.hypot(f.p[j], f.p[j + 1] - f.alto / 2) / (f.ancho * 0.6)) * 0.8 + k * 0.2;
      this.dem[i] = k * E.escalon + (E.caida ? ADIOS : 0);
      this.arco[i] = E.arco * (0.4 + az[i * 4 + 1] * 1.2);
      this.llego[i] = 0;
    }
    this.f = f; this.estilo = E; this.t = 0; this.giro = 0; this.color = true;
  }
  /* Todo en su sitio, sin vuelo (movimiento reducido, fotos). */
  yaEsta() { this.t = 1e6; }
  empuja(rayo, fuerza) { this.rayo = rayo; this.fuerza = fuerza; }

  /* Devuelve cuántos cubos llegaron en este paso (para que suenen). */
  paso(dt, t, pulso, quieto) {
    const f = this.f, m = this.m;
    if (!f) return 0;
    this.t += dt;
    const E = this.estilo, { p, p0, a, a0, e, e0, eje, az, emp, vel, col, c0, base, dem, arco, llego } = this;
    const M = this.malla.instanceMatrix.array, lado = f.lado, modo = quieto ? (E.modo === "vortice" || E.modo === "fuegos" ? E.modo : "") : E.modo;
    const ease = E.ease === "golpe" ? golpe : E.ease === "suave" ? entraSale : sale, volando = this.t < E.dur + E.escalon + ADIOS + 0.1, adios = E.caida && this.t < ADIOS ? 1 - this.t / ADIOS : 0;
    let llegan = 0, energia = 0, ox = 0, oy = 0, oz = 0, dx = 0, dy = 0, dz = 0, hay = !!this.rayo;
    if (hay) { const cg = Math.cos(-this.giro), sg = Math.sin(-this.giro), o = this.rayo.origin, d = this.rayo.direction; ox = o.x * cg + o.z * sg; oy = o.y; oz = -o.x * sg + o.z * cg; dx = d.x * cg + d.z * sg; dy = d.y; dz = -d.x * sg + d.z * cg; }
    const fisica = hay || this.energia > 1e-4, kd = Math.exp(-5.5 * dt);
    for (let i = 0; i < m; i++) {
      const j = i * 3, q = i * 4;
      let k = E.dur > 0 ? (this.t - dem[i]) / E.dur : 1;
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      if (k === 1 && !llego[i]) { llego[i] = 1; llegan++; }
      let x1 = f.p[j], y1 = f.p[j + 1], z1 = f.p[j + 2], s1 = f.s[i], a1 = f.ang[i];
      switch (modo) {
        case "olas": { const w = Math.sin(x1 * 0.75 - t * 2.4) * 0.5 + 0.5; z1 += w * w * lado * 1.3; s1 *= 1 + pulso * 0.05; break; }
        case "pulso": { const w = Math.max(0, Math.sin(Math.hypot(x1, y1 - f.alto / 2) * 0.9 - t * 5)); z1 += w * w * lado * 0.9 * (0.4 + pulso); break; }
        case "salta": { if (i < f.figura) y1 += pulso * (0.12 + 0.2 * (y1 / f.alto)); break; }
        case "torres": { if (i < f.figura) y1 *= 1 + pulso * 0.025; break; }
        case "llama": {
          const u = y1 / f.alto; x1 += (Math.sin(t * 5.2 - u * 5) * 0.4 + Math.sin(t * 8.7 - u * 9) * 0.16) * u * u * 1.5; z1 += Math.sin(t * 4.4 - u * 6 + 1) * 0.4 * u;
          y1 *= 1 + Math.sin(t * 7 + az[q] * 2) * 0.03 + pulso * 0.05; s1 *= 0.95 + 0.07 * Math.sin(t * 9 + az[q] * TAU);
          /* una de cada nueve se suelta y sube, como chispa */
          if (az[q + 1] < 0.07) { const v = (t * (0.35 + az[q + 2] * 0.3) + az[q]) % 1; y1 = f.alto * (0.35 + v * 1.05); x1 += Math.sin(v * 9 + az[q] * TAU) * 0.8 * v; s1 *= (1 - v) * 0.9; a1 = t * 3; }
          break; }
        case "vortice": {
          const R = 1.2 + 5.6 * Math.pow(az[q], 0.7), w = (2.1 + E.ritmo * 1.2) / Math.sqrt(R), g = az[q + 1] * TAU + t * w * 1.7;
          const h = (az[q + 2] + t * 0.06) % 1; x1 = Math.cos(g) * R * (0.55 + 0.6 * h); z1 = Math.sin(g) * R * (0.55 + 0.6 * h); y1 = h * f.alto; s1 *= (0.55 + az[q + 3] * 0.7) * Math.min(1, h * 8, (1 - h) * 8); a1 = t * 2 + az[q] * TAU; break; }
        case "fuegos": {
          const B = 11, b = i % B, P = E.compas * 1.0, v = ((t / P + b / B * 1.0 + (b * 0.37) % 1 * 0.12) % 1 + 1) % 1, n = Math.floor(t / P + b / B), cx = (((b * 0.618 + n * 0.29) % 1) - 0.5) * f.ancho * 0.95, cy = f.alto * (0.42 + ((b * 0.41 + n * 0.17) % 1) * 0.5), cz = -2 - ((b * 0.77) % 1) * 5;
          if (v < 0.22) { const u = v / 0.22, cola = az[q] * 0.13; const h = Math.max(0, u - cola); x1 = cx + Math.sin(h * 20 + i) * 0.05; y1 = cy * (1 - Math.pow(1 - h, 2)); z1 = cz; s1 *= h > 0 ? 0.35 : 0; }
          else { const u = (v - 0.22) / 0.78, r = 3.9 * (1 - Math.pow(1 - u, 3)) * (0.86 + az[q] * 0.18), ca = eje[j], cb = eje[j + 1], cc = eje[j + 2]; x1 = cx + ca * r; y1 = cy + cb * r - u * u * 2.4; z1 = cz + cc * r; s1 *= u < 0.55 ? 1 : 1 - (u - 0.55) / 0.45; }
          a1 = t * 3 + az[q] * TAU; break; }
      }
      /* el vuelo */
      const u = E.caida ? k : ease(k), s = Math.sin(Math.PI * k), vx = E.explota ? Math.sin(Math.PI * Math.min(1, k * 1.2)) * E.explota : 0;
      let x = p0[j] + (x1 - p0[j]) * u, y = p0[j + 1] + (y1 - p0[j + 1]) * (E.caida ? rebota(k) : u), z = p0[j + 2] + (z1 - p0[j + 2]) * u;
      if (!E.caida && s > 0) { y += s * arco[i]; x += s * (az[q] - 0.5) * E.arco * 1.6 + eje[j] * vx; z += s * (az[q + 2] - 0.3) * E.arco * 1.6 + eje[j + 2] * vx; y += eje[j + 1] * vx * 0.7; if (y < lado * 0.4 && y1 >= 0) y = lado * 0.4; }
      const an = a0[i] + (a1 - a0[i]) * k + (E.caida ? (1 - k) * 5 * az[q] : (1 - u) * E.giros * TAU * (az[q + 1] < 0.5 ? 1 : -1));
      let es = lado * s1; es = e0[i] + (es - e0[i]) * (E.caida ? Math.min(1, k * 8) : u);
      if (adios) { const v = this.pv; x = v[q]; y = v[q + 1]; z = v[q + 2]; es = v[q + 3] * adios; }
      p[j] = x; p[j + 1] = y; p[j + 2] = z; a[i] = an; e[i] = es;
      /* el dedo: los cercanos al rayo salen empujados y vuelven solos */
      if (fisica) {
        if (hay) {
          const rx = x + emp[j] - ox, ry = y + emp[j + 1] - oy, rz = z + emp[j + 2] - oz, pr = rx * dx + ry * dy + rz * dz, cx = rx - dx * pr, cy = ry - dy * pr, cz = rz - dz * pr, d2 = cx * cx + cy * cy + cz * cz;
          if (d2 < 2.2) { const d = Math.sqrt(d2) + 0.05, F = (1.5 - d) * this.fuerza * dt * (0.6 + az[q]) / d; vel[j] += cx * F; vel[j + 1] += cy * F + this.fuerza * dt * 0.15; vel[j + 2] += (cz + 0.7) * F; }
        }
        for (let h = 0; h < 3; h++) { vel[j + h] = (vel[j + h] - emp[j + h] * 46 * dt) * kd; emp[j + h] += vel[j + h] * dt; }
        energia = Math.max(energia, Math.abs(emp[j]) + Math.abs(emp[j + 1]) + Math.abs(vel[j]) * 0.1);
        x += emp[j]; y += emp[j + 1]; z += emp[j + 2];
      }
      /* la matriz, a mano: eje y ángulo por escala */
      const w = an + (fisica ? (emp[j] + emp[j + 1]) * 1.4 : 0), c = Math.cos(w), n = Math.sin(w), r = 1 - c, X = eje[j], Y = eje[j + 1], Z = eje[j + 2], h = i * 16, S = es * 0.95;
      M[h] = (c + X * X * r) * S; M[h + 1] = (Y * X * r + Z * n) * S; M[h + 2] = (Z * X * r - Y * n) * S; M[h + 3] = 0;
      M[h + 4] = (X * Y * r - Z * n) * S; M[h + 5] = (c + Y * Y * r) * S; M[h + 6] = (Z * Y * r + X * n) * S; M[h + 7] = 0;
      M[h + 8] = (X * Z * r + Y * n) * S; M[h + 9] = (Y * Z * r - X * n) * S; M[h + 10] = (c + Z * Z * r) * S; M[h + 11] = 0;
      M[h + 12] = x; M[h + 13] = y; M[h + 14] = z; M[h + 15] = 1;
      if (this.color) {
        const B = f.c || base; const v = Math.min(1, k * 1.4);
        col[j] = c0[j] + (B[j] - c0[j]) * v; col[j + 1] = c0[j + 1] + (B[j + 1] - c0[j + 1]) * v; col[j + 2] = c0[j + 2] + (B[j + 2] - c0[j + 2]) * v;
      }
    }
    this.energia = energia;
    this.malla.instanceMatrix.needsUpdate = true;
    if (this.color) { const L = this.malla.instanceColor.array; for (let i = 0; i < m * 3; i++) L[i] = lineal(col[i]); this.malla.instanceColor.needsUpdate = true; if (!volando) this.color = false; }
    this.malla.rotation.y = this.giro;
    return llegan;
  }
}
