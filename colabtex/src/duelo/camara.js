/* Mundos Partidos: la cámara. Encuadra a los dos, se sacude, se mete en los
   golpes y, cuando hay un poder, filma su propia toma. */
import * as THREE from "three";
const V = (x, y, z) => new THREE.Vector3(x, y, z), suave = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
export class Camara {
  constructor() { this.c = new THREE.PerspectiveCamera(36, 1.6, .1, 260); this.p = V(0, 2.4, 11); this.m = V(0, 1.6, 0); this.t = 0; this.tra = 0; this.pu = 0; this.rol = 0; this.fov = 36; this.orb = 0; this.orbO = 0; this.ladoG = 1; }
  sacude(k) { this.tra = Math.min(1, this.tra + k * (this.suave ? .35 : 1)); }
  golpe(k) { this.pu = Math.min(1.4, Math.max(this.pu, k)); }
  gira(a) { this.orbO = a; this.orbT = 1.1; }
  anima(dt, f, est, toma, menu) {
    this.t += dt; const c = this.c, asp = c.aspect, tan = Math.tan(this.fov * Math.PI / 360), [a, b] = f, dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y), cx = (a.x + b.x) / 2, piso = Math.min(a.y, b.y), al = Math.max(a.y, b.y);
    const margen = asp < 1 ? 1.15 : 2.1 + (this.aire || 0); let z = Math.max((dx / 2 + margen) / (tan * asp), (dy / 2 + 1.9) / tan, asp < 1 ? 8.2 : 6.9); z = Math.min(z, asp < 1 ? 30 : 17);
    let px = cx, py = piso + 1.25 + dy * .5 + z * .055, mx = cx, my = piso + 1.12 + dy * .48, mz = 0, fov = 36, v = 5.2, rol = 0;
    if (piso < .5) { my = Math.max(my, z * tan * .8 - .42 + dy * .1); py = Math.max(.9, my + .1); }
    this.orbT = (this.orbT || 0) - dt; if (this.orbT < 0) this.orbO *= Math.exp(-2 * dt); this.orb += (this.orbO + Math.sin(this.t * .31) * .05 - this.orb) * (1 - Math.exp(-3 * dt));
    px += Math.sin(this.orb) * z; let pz = Math.cos(this.orb) * z;
    if (toma) { const q = toma; px = q.p[0]; py = q.p[1]; pz = q.p[2]; mx = q.m[0]; my = q.m[1]; mz = q.m[2] || 0; fov = q.fov || 36; v = q.v || 9; rol = q.rol || 0; if (asp < 1 && !q.fija) { const k = Math.min(1.9, 1.25 / asp); px = mx + (px - mx) * k; py = my + (py - my) * k; pz = mz + (pz - mz) * k; } }
    const k = 1 - Math.exp(-v * dt); if (toma && toma.corte && this.ultima !== toma.corte) { this.p.set(px, py, pz); this.m.set(mx, my, mz); this.fov = fov; } this.ultima = toma ? toma.corte : null;
    this.p.x += (px - this.p.x) * k; this.p.y += (py - this.p.y) * k; this.p.z += (pz - this.p.z) * k; this.m.x += (mx - this.m.x) * k; this.m.y += (my - this.m.y) * k; this.m.z += (mz - this.m.z) * k; this.fov += (fov - this.fov) * k; this.rol += (rol - this.rol) * k;
    this.pu *= Math.exp(-6 * dt); this.tra = Math.max(0, this.tra - dt * 1.9); const s = this.tra * this.tra, T = this.t * 34, q = V(Math.sin(T * 1.1) + Math.sin(T * 2.3) * .5, Math.sin(T * 1.37 + 2) + Math.sin(T * 2.9) * .5, 0).multiplyScalar(s * .2 * Math.max(.6, this.p.z / 10));
    c.position.copy(this.p).lerp(this.m, this.pu * .2).add(q); c.position.y = Math.max(.28, c.position.y); c.up.set(Math.sin(this.rol + s * Math.sin(T * .9) * .03), Math.cos(this.rol), 0); c.lookAt(this.m.x + q.x * .6, this.m.y + q.y * .6, this.m.z); c.fov = this.fov - this.pu * 3; c.updateProjectionMatrix(); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
  }
}
/* Las tomas. Devuelven {p, m, fov} según en qué paso va la escena. */
export function toma(est, f, lado, tiempo) {
  const P = est.pausa;
  if (est.fatal) return tomaFatal(est, f);
  if (est.cine) return tomaCine(est, f);
  if (est.duelo) { const [a, b] = f, k = est.duelo.t / 250, cx = (a.x + b.x) / 2, y = (a.y + b.y) / 2; const an = Math.sin(k * 5) * .35; return { p: [cx + Math.sin(an) * 9.5, y + 1.3 - k * .5, Math.cos(an) * (9.8 - k * 1.5)], m: [cx, y + 1.45, 0], v: 4, rol: Math.sin(k * 9) * .03 }; }
  if (est.rafaga) { const R = est.rafaga, k = R.t / 84, an = -.5 + k * 1.1; return { p: [R.x + Math.sin(an) * 5.6, f[0].y + 1.2, Math.cos(an) * 5.6], m: [R.x, f[0].y + 1.1, 0], v: 7, rol: Math.sin(k * 7) * .05 }; }
  const se = est.f.findIndex(q => q.e === "serie"); if (se >= 0 && !P) { const a = est.f[se], o = f[1 - se], y = f[se], s = y.mira, mz = a.id === "payaso" && a.ata === "c2" && a.t > 12 && a.t < 80 ? 1 : 0, cx = (y.x + o.x) / 2 - mz * s * .5, cy = Math.min(y.y, o.y) + 1.1 + mz * .55 + Math.min(.7, Math.max(0, est.f[1 - se].vy) * .07) + Math.abs(o.y - y.y) * .5, an = (a.paso % 2 ? .42 : -.34) * (1 + a.paso * .06) * s, z = Math.max(4.7 + mz * 2.1, Math.abs(o.x - y.x) * .8 + 2.6, Math.abs(o.y - y.y) * 1.35 + 4.2); return { p: [cx + Math.sin(an) * z, Math.max(.7, cy - .25 + (a.paso % 3) * .3), Math.cos(an) * z], m: [cx, cy, 0], v: 15, fov: 42, rol: (a.paso % 2 ? .11 : -.11) }; }
  if (est.fase === "remate") { const g = est.ganador, y = f[g], o = f[1 - g], k = Math.min(1, est.tf / 200), cx = (y.x + o.x) / 2, L = Math.abs(y.x - o.x); return { p: [cx - o.mira * .8, .8, Math.max(5, L * .8 + 3.4) - k * .5], m: [cx, 1.15 + Math.max(0, y.y) * .4, 0], v: 4, fov: 42, rol: .04 * o.mira }; }
  if (P) { const q = f[P.q], t = q.t, s = q.mira, k = suave(t / 50); if (q.e === "desp") return { p: [q.x + s * (1.2 - k * .7), q.y + .7 + k * .5, 4.3 - k * .9 + (t > 48 ? 2 : 0)], m: [q.x, q.y + 1.25, 0], fov: 40, v: 11, corte: "d" + P.q }; return { p: [q.x + s * (2.1 - k * .5), q.y + 1 + k * .35, 3.2 - k * .5], m: [q.x + s * .25, q.y + 1.35, 0], fov: 38, v: 10, corte: "f" + P.q, rol: s * .09 }; }
  for (let i = 0; i < 2; i++) { const q = f[i]; if (q.e === "rayo" && q.t > 6 && q.t < 37) { const o = f[1 - i], s = q.mira; if (Math.abs(o.x - q.x) > 2.4) return { p: [q.x + s * 2.6, q.y + 1.15, 4.6], m: [q.x + s * .9, q.y + 1.2, 0], v: 6, fov: 38, rol: s * .05 }; } }
  if (est.fase === "entrada" && est.ronda === 1) { const t = est.tf, k = suave(t / 100), q = t < 50 ? 0 : 1; if (t < 50) return { p: [f[0].x + 1.6 - t * .012, 1.25, 3.4], m: [f[0].x, 1.3, 0], fov: 36, v: 3, corte: "e0", rol: -.05 }; if (t < 100) return { p: [f[1].x - 1.6 + (t - 50) * .012, 1.2, 3.7], m: [f[1].x, 1.5, 0], fov: 36, v: 3, corte: "e1", rol: .05 }; }
  if (est.fase === "ko" && est.tf > 74 || est.fase === "fin") { const g = f[est.ganador], t = est.fase === "fin" ? 200 : est.tf, s = g.mira; return { p: [g.x + s * 1.3, g.y + 1, 4.2 - Math.min(.8, t * .004)], m: [g.x, g.y + 1.25, 0], fov: 36, v: 2.6 }; }
  return null;
}
function tomaCine(est, f) {
  const C = est.cine, t = C.t, y = f[C.q], o = f[1 - C.q], s = C.mira;
  if (C.id === "crupier") {
    if (t < 20) return { p: [y.x + s * 1.2, 1, 4.6], m: [(y.x + o.x) / 2, 1.1, 0], v: 12, corte: "c1" };
    if (t < 52) return { p: [y.x - s * 1.5, .5, 5.4], m: [(y.x + o.x) / 2 + s * .4, o.y * .6 + 1.2, 0], v: 9, fov: 48, rol: s * .1 };
    if (t < 118) { const k = (t - 52) / 66; return { p: [o.x + Math.sin(k * 2.6 - 1.2) * 7.5, o.y + .2 + k, Math.cos(k * 2.6 - 1.2) * 7.5], m: [o.x, o.y + 1, 0], v: 8, fov: 40, corte: "c2" }; }
    if (t < 148) return { p: [y.x + s * 1.1, 1.35, 2.5], m: [y.x + s * .1, 1.58, 0], v: 7, fov: 34, corte: "c3", rol: -s * .1 };
    if (t < 208) { const k = (t - 148) / 60; return { p: [o.x - s * 1, o.y - 1.5, 9 - k * 1.2], m: [o.x, o.y + 1.2, 0], v: 8, fov: 46, corte: "c4", rol: s * .06 * k }; }
    return { p: [y.x + s * 2.2, .95, 6.4], m: [y.x + s * .9, 2.3, 0], v: 4, fov: 50, corte: "c5" };
  }
  if (t < 40) return { p: [C.x - s * .3, 1.2, 4.9], m: [C.x - s * .3, 1.3, 0], v: 10, corte: "p1", rol: -s * .07 };
  if (t < 76) return { p: [y.x - s * 2.6, 1, 5.5], m: [C.x + s * 1.6, 2.4, 0], v: 8, fov: 46 };
  if (t < 150) { const k = (t - 76) / 74; return { p: [y.x + s * (2.8 - k * 1.2), .5, 7.4 + k * 1.6], m: [y.x, 2.9 + k * .9, 0], v: 6, fov: 46, corte: "p2", rol: s * .07 * (1 - k) }; }
  if (t < 168) return { p: [y.x + s * 1, 1.6, 2.7], m: [y.x + s * .05, 1.95, 0], v: 9, fov: 36, corte: "p3", rol: s * .1 };
  return { p: [C.x + s * 1.2, 1.9, 11.5], m: [C.x + s * 1.8, 2.5, 0], v: 7, fov: 44, corte: "p4" };
}
function tomaFatal(est, f) {
  const F = est.fatal, t = F.t, y = f[F.q], o = f[1 - F.q], s = F.mira, x = F.x, c = (n, p, m, e = {}) => Object.assign({ p, m, v: 7, corte: "F" + n }, e), k = (a, b) => suave((t - a) / (b - a));
  if (F.id === "crupier") {
    if (t < 36) return c(1, [x - s * 1.6, 1.2, 6], [x - s * 1.4, 1.2, 0], { v: 6, rol: -s * .05 });
    if (t < 94) return c(2, [x + s * 2.4, .6, 6.4 - k(36, 94)], [x - s * .5, 1.55, 0], { fov: 46, rol: s * .07 });
    if (t < 126) return c(3, [x + s * .5, 1.7, 5 - k(94, 126) * .9], [x, 1.5, 0], { fov: 40 });
    if (t < 141) return c(4, [y.x + s * 1.1, 1.5, 2.5], [y.x - s * .02, 1.62, 0], { fov: 36, rol: -s * .1 });
    if (t < 168) return c(5, [x - s * .9, 1.2, 6.8], [x - s * 1, 1.6, 0], { fov: 44 });
    if (t < 262) return c(6, [y.x + s * .9, 1.5, 3.5 - k(168, 262) * .75], [y.x - s * .02, 1.62, 0], { fov: 36, v: 5, rol: s * .04 });
    if (t < 350) return c(7, [x - s * 1.5, 1.5, 7 - k(262, 350) * .9], [x - s * 1.5, 1.9, 0], { fov: 42, rol: -s * .05 });
    return c(8, [y.x + s * 1.2, .9, 4.6 - k(350, 440) * .5], [y.x + s * .35, 1.5, 0], { fov: 42, v: 5 });
  }
  if (t < 42) return c(1, [x - s * .8, 1.2, 5.6], [x - s * .6, 1.4, 0], { rol: s * .05 });
  if (t < 168) return c(2, [x - s * .4 + s * k(42, 168) * 1.4, .9, 5.4 + k(60, 168) * .7], [x - s * .45, 1.5, 0], { fov: 42, rol: -s * .05 });
  if (t < 198) return c(3, [x + s * .9, o.y + 1.3, 3.7], [x + s * .1, o.y + 1.5, 0], { fov: 42, rol: s * .06 });
  if (t < 262) return c(4, [x - s * 1.6, .7 + o.y * .3, 7.2], [x - s * .4, 1.4 + o.y * .62, 0], { fov: 46 });
  if (t < 291) return c(5, [y.x + s * 1.2, 1.3, 3.4], [y.x + s * .1, 1.85, 0], { fov: 40, rol: -s * .1 });
  if (t < 336) return c(6, [o.x - s * .8, o.y + .2, 6.8], [o.x, o.y + 1.1, 0], { fov: 46, rol: s * .05 });
  if (t < 384) return c(7, [x - s * .5, 1.1, 6], [x - s * .4, 1.5, 0], { fov: 44 });
  return c(8, [y.x + s * 1.4, 1.1, 4.1 - k(384, 440) * .5], [y.x + s * .3, 1.45, 0], { fov: 42, v: 5 });
}
