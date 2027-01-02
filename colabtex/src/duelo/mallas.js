/* Mundos Partidos: el taller de mallas. Un personaje es una sola malla con
   huesos; cada pieza es una superficie (u, v) → punto, con dos colores por
   vértice y una coordenada de rayas que el sombreador corta con borde limpio. */
import * as THREE from "three";

const TAU = Math.PI * 2;
export class Taller {
  constructor() { this.p = []; this.n = []; this.a = []; this.b = []; this.r = []; this.s = []; this.w = []; this.i = []; this.uv = []; }
  /* op: nu, nv, u0, u1, v0, v1, color, otro, raya(u,v), ropa, pesos(punto,v) o hueso */
  superficie(fn, op) {
    const { nu = 16, nv = 10, u0 = 0, u1 = TAU, v0 = 0, v1 = 1 } = op, base = this.p.length / 3, A = new THREE.Color(op.color), C = new THREE.Color(op.otro == null ? op.color : op.otro);
    const P = new THREE.Vector3(), U = new THREE.Vector3(), V = new THREE.Vector3(), N = new THREE.Vector3(), q = new THREE.Vector3(), e = 1e-3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = u0 + (u1 - u0) * i / nu, v = v0 + (v1 - v0) * j / nv; fn(u, v, P);
      fn(u + e, v, U); fn(u - e, v, q); U.sub(q);
      fn(u, Math.min(1, v + e), V); fn(u, Math.max(0, v - e), q); V.sub(q);
      N.crossVectors(U, V);
      if (N.lengthSq() < 1e-18) { const vv = Math.min(1 - 4e-3, Math.max(4e-3, v)); fn(u + e, vv, U); fn(u - e, vv, q); U.sub(q); fn(u, vv + e, V); fn(u, vv - e, q); V.sub(q); N.crossVectors(U, V); }
      N.normalize(); if (op.voltea) N.negate();
      this.p.push(P.x, P.y, P.z); this.n.push(N.x, N.y, N.z);
      this.a.push(A.r, A.g, A.b); this.b.push(C.r, C.g, C.b);
      this.r.push(op.raya ? op.raya(u, v, P) : .25, op.ropa || 0, op.brillo || 0);
      this.uv.push(i / nu, j / nv);
      const pe = op.pesos ? op.pesos(P, v) : [[op.hueso, 1]];
      const s = [0, 0, 0, 0], w = [0, 0, 0, 0]; pe.forEach((x, k) => { s[k] = x[0]; w[k] = x[1]; });
      this.s.push(...s); this.w.push(...w);
    }
    const f = nu + 1;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = base + j * f + i, b = a + 1, c = a + f, d = c + 1;
      if (op.voltea) this.i.push(a, c, b, b, c, d); else this.i.push(a, b, c, b, d, c);
    }
    return this;
  }
  elipsoide(c, r, op) {          // v = 0 arriba, 1 abajo
    return this.superficie((u, v, P) => { const t = v * Math.PI, s = Math.sin(t); P.set(c[0] + r[0] * s * Math.sin(u), c[1] + r[1] * Math.cos(t), c[2] + r[2] * s * Math.cos(u)); }, Object.assign({ nu: 16, nv: 10 }, op, { voltea: true }));
  }
  /* anillos: [{p:[x,y,z], rx, rz}], de arriba hacia abajo */
  tubo(anillos, op) {
    const n = anillos.length - 1, cr = (a, b, c, d, t) => .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    const fn = (u, v, P) => {
      const x = Math.min(.99999, Math.max(0, v)) * n, k = Math.floor(x), t = x - k, g = i => anillos[Math.max(0, Math.min(n, i))], A = g(k - 1), B = g(k), C = g(k + 1), D = g(k + 2), m = f => cr(f(A), f(B), f(C), f(D), t);
      const o = op.onda ? 1 + op.onda(u, v) : 1, rx = Math.max(0, m(q => q.rx)) * o, rz = Math.max(0, m(q => q.rz == null ? q.rx : q.rz)) * o;
      P.set(m(q => q.p[0]) + rx * Math.sin(u), m(q => q.p[1]), m(q => q.p[2]) + rz * Math.cos(u));
    };
    op.fn && op.fn(fn);
    return this.superficie(fn, Object.assign({ nu: 16, nv: n * 3 }, op, { voltea: true }));
  }
  /* tubo que sigue un camino cualquiera: [{p:[x,y,z], r, a}], «a» aplasta la sección. Para mechones, bigotes, cintas. */
  guia(pts, op) {
    const n = pts.length - 1, cr = (a, b, c, d, t) => .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t), g = i => pts[Math.max(0, Math.min(n, i))];
    const en = (v, f) => { const x = Math.min(.99999, Math.max(0, v)) * n, k = Math.floor(x), t = x - k; return cr(f(g(k - 1)), f(g(k)), f(g(k + 1)), f(g(k + 2)), t); };
    const C = v => new THREE.Vector3(en(v, q => q.p[0]), en(v, q => q.p[1]), en(v, q => q.p[2])), T = new THREE.Vector3(), U = new THREE.Vector3(), W = new THREE.Vector3(), ref = new THREE.Vector3(...(op.ref || [0, 0, 1]));
    return this.superficie((u, v, P) => { const c = C(v); T.copy(C(Math.min(1, v + .01))).sub(C(Math.max(0, v - .01))).normalize(); U.crossVectors(T, ref).normalize(); W.crossVectors(U, T); const r = Math.max(0, en(v, q => q.r)), a = en(v, q => q.a == null ? 1 : q.a); P.copy(c).addScaledVector(U, Math.cos(u) * r).addScaledVector(W, Math.sin(u) * r * a); }, Object.assign({ nu: 8, nv: n * 3 }, op, { voltea: true }));
  }
  caja(c, r, op) {               // caja redondeada: superelipsoide
    const po = (x, k) => Math.sign(x) * Math.pow(Math.abs(x), k), k = op.filo || .35;
    return this.superficie((u, v, P) => { const t = v * Math.PI, s = Math.sin(t); P.set(c[0] + r[0] * po(s, k) * po(Math.sin(u), k), c[1] + r[1] * po(Math.cos(t), k), c[2] + r[2] * po(s, k) * po(Math.cos(u), k)); }, Object.assign({ nu: 16, nv: 10 }, op, { voltea: true }));
  }
  geometria() {
    const g = new THREE.BufferGeometry(), f = (k, a, n, T = Float32Array) => g.setAttribute(k, new THREE.BufferAttribute(new T(a), n));
    f("position", this.p, 3); f("normal", this.n, 3); f("aA", this.a, 3); f("aB", this.b, 3); f("aR", this.r, 3); f("uv", this.uv, 2); f("skinIndex", this.s, 4, Uint16Array); f("skinWeight", this.w, 4);
    g.setIndex(this.i); return g;
  }
}
export const mezcla2 = (y, alto, bajo, a, b) => { const t = Math.min(1, Math.max(0, (alto - y) / (alto - bajo))), s = t * t * (3 - 2 * t); return [[a, 1 - s], [b, s]]; };
