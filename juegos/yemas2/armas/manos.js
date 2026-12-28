// Las dos manos: un solo modelo (la derecha) y su espejo. Cada mano se coloca
// con una toma: { h: hueso del arma, p: muñeca, q: giro, d: quince dedos }.
import * as THREE from 'three';
const sello = new URL(import.meta.url).search, trae = (r) => import(new URL(r + sello, import.meta.url).href);
const { arma } = await trae('./modelos.js');

export function leeTomas(J) {
  const r = {}; for (const [n, t] of Object.entries(J)) { const x = (i, k) => t[k][i] / 1e4, q = (k, i) => new THREE.Quaternion(x(i, k), x(i + 1, k), x(i + 2, k), x(i + 3, k)).normalize(); r[n] = { h: t.h, o: t.o && new THREE.Vector3(x(0, 'o'), x(1, 'o'), x(2, 'o')), g: t.g && new THREE.Vector3(x(0, 'g'), x(1, 'g'), x(2, 'g')), p: new THREE.Vector3(x(0, 'p'), x(1, 'p'), x(2, 'p')), q: q('q', 0), d: Array.from({ length: 15 }, (_, i) => q('d', i * 4)) }; }
  // al soltar la corredera la mano sigue de largo hacia atrás mientras la corredera vuelve
  if (r.tira) { const o = r.tira; r.tiraya = { h: 'raiz', p: o.p.clone().add(o.o || new THREE.Vector3()).add(new THREE.Vector3(-.006, .012, .075)), q: o.q, d: o.d.map((q) => q.clone().slerp(new THREE.Quaternion(), .35)) }; }
  return r;
}
export const tomaNueva = () => ({ h: 'raiz', p: new THREE.Vector3(), q: new THREE.Quaternion(), d: Array.from({ length: 15 }, () => new THREE.Quaternion()) });
export function copia(a, b) { a.h = b.h; a.p.copy(b.p); a.q.copy(b.q); for (let i = 0; i < 15; i++) a.d[i].copy(b.d[i]); return a; }
export function mezcla(a, b, t, dedos = t) { if (t > 0) { a.p.lerp(b.p, t); a.q.slerp(b.q, t); } if (dedos > 0) for (let i = 0; i < 15; i++) a.d[i].slerp(b.d[i], dedos); return a; }

// El mismo truco para una mano: guarda la diferencia con donde estaba y la suelta en `dura` segundos.
export class RestoMano {
  constructor(dura = .2) { this.u = tomaNueva(); this.r = tomaNueva(); this.t = 1; this.dura = dura; this.hay = false; }
  paso(s, corte, dt) {
    const { u, r } = this;
    if (corte && this.hay) { r.p.copy(u.p).sub(s.p); r.q.copy(u.q).multiply(q.copy(s.q).invert()); for (let i = 0; i < 15; i++) r.d[i].copy(s.d[i]).invert().multiply(u.d[i]); this.t = 0; }
    if (this.t < 1) { this.t = Math.min(1, this.t + dt / this.dura); const k = 1 - this.t * this.t * (3 - 2 * this.t); s.p.addScaledVector(r.p, k); s.q.premultiply(q.identity().slerp(r.q, k)); for (let i = 0; i < 15; i++) s.d[i].multiply(q.identity().slerp(r.d[i], k)); }
    copia(u, s); this.hay = true; return s;
  }
  quieto() { this.t = 1; this.hay = false; }
}

const ABAJO = new THREE.Vector3(0, -1, 0), v = new THREE.Vector3(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), UNO = new THREE.Vector3(1, 1, 1);
export class Mano {
  constructor(M, izquierda) {
    this.izq = izquierda; this.a = arma(M, false); this.fuera = new THREE.Group(); this.dentro = new THREE.Group(); this.fuera.add(this.dentro); this.dentro.add(this.a.grupo); if (izquierda) this.dentro.scale.x = -1; else this.a.huesos.reloj.scale.setScalar(0);
    this.dedos = Array.from({ length: 15 }, (_, i) => this.a.huesos['d' + i]); this.codo = new THREE.Vector3(izquierda ? -.24 : .24, -.36, .16); this.giroMax = 1; this.aguja = this.a.huesos.aguja;
  }
  // `t` ya en el espacio del padre de la mano; `codo` también.
  pon(t, codo = this.codo) {
    this.fuera.position.copy(t.p); this.fuera.quaternion.copy(t.q); for (let i = 0; i < 15; i++) this.dedos[i].quaternion.copy(t.d[i]);
    v.copy(codo).sub(t.p).applyQuaternion(q.copy(t.q).invert()).normalize(); if (this.izq) v.x = -v.x;
    q.setFromUnitVectors(ABAJO, v); const an = 2 * Math.acos(Math.min(1, Math.abs(q.w))); if (an > this.giroMax) q.slerp(new THREE.Quaternion(), 1 - this.giroMax / an); this.a.huesos.ante.quaternion.copy(q);
  }
}
// Pasa una toma del espacio de un hueso (matriz B) al del padre de la mano.
export function lleva(t, B) { m.compose(t.p, t.q, UNO).premultiply(B); m.decompose(t.p, t.q, v); return t; }
