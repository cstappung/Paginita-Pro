/* Un jugador: el rockero vestido para la cancha, con su raqueta y sus golpes.

   El motor dice dónde está parado y cuándo le pega; aquí se decide cómo se ve.
   Cada golpe es un recorrido de la raqueta con cinco posturas (atrás, abajo,
   contacto, adelante, final), y `s` va de -1 a 1 con el contacto en 0. Cerca
   del contacto la mano se corre para que el centro de las cuerdas toque la
   pelota de verdad.

   Espacio del jugador: mira hacia +z, su derecha es -x. */
import * as THREE from "three";
import { Rocker, makeTextures, handFrame, smooth } from "rockero:taller";
import { viste } from "./materiales.js";
import { creaRaqueta, DULCE } from "./raqueta.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z), lim = (x, a, b) => Math.max(a, Math.min(b, x)), mez = (a, b, k) => a + (b - a) * k, am = (a, b, l, dt) => mez(a, b, 1 - Math.exp(-l * dt));
const EJE_X = new THREE.Vector3(1, 0, 0), EJE_Z = new THREE.Vector3(0, 0, 1);
export const ESCALA = 1.1;
/* [s, muñeca, hacia dónde apunta la raqueta, hacia dónde mira la palma, giro del tronco, flexión] */
const K = (s, w, a, n, g, h = .1) => ({ s, w: V(...w), a: V(...a).normalize(), n: V(...n).normalize(), g, h });
const GOLPES = {
  drive: [K(-1, [-.5, 1.12, -.2], [-.25, .85, -.5], [-.7, .2, .6], -1.05, .14), K(-.45, [-.56, .84, -.16], [-.55, -.3, -.8], [-.5, -.5, .6], -.85, .2), K(0, [-.5, .9, .34], [-.93, .02, .3], [.1, .02, 1], .05, .12), K(.4, [-.1, 1.22, .5], [-.25, .55, .8], [.85, -.2, .5], .5, .06), K(1, [.24, 1.32, .16], [.55, .25, -.75], [.5, -.7, .1], .85, .05)],
  reves: [K(-1, [.34, 1.02, .02], [.35, .75, -.55], [-.6, .1, -.75], .95, .14), K(-.45, [.4, .8, .06], [.5, -.25, -.8], [-.5, .5, -.6], .85, .2), K(0, [.34, .88, .42], [.93, .03, .32], [.1, -.02, -1], .15, .12), K(.4, [-.06, 1.15, .52], [.15, .6, .75], [-.9, .1, .3], -.4, .07), K(1, [-.36, 1.34, .2], [-.6, .35, -.65], [-.3, .8, .3], -.75, .05)],
  saque: [K(-1, [-.44, 1.2, -.14], [-.2, .95, .1], [.2, 0, 1], -.95, .16), K(-.45, [-.34, 1.4, -.2], [.15, -.9, -.4], [-.9, 0, .2], -.7, .1), K(0, [-.2, 1.84, .2], [.04, .98, .16], [.05, -.15, 1], .1, -.02), K(.4, [-.02, 1.28, .56], [.1, .05, 1], [.2, -1, .1], .45, .1), K(1, [.26, .82, .28], [.55, -.6, -.45], [.4, -.3, -.8], .7, .16)],
};
GOLPES.remate = GOLPES.saque;
const LISTA = K(0, [-.31, .9, .3], [-.5, .66, .55], [.75, .2, .5], 0, .15);
const _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4();
const TH = .95;   // ángulo entre los dedos y el mango, en la toma de «dar la mano»

function enTabla(T, s, o) {
  let i = 0; while (i < T.length - 2 && T[i + 1].s < s) i++; const A = T[i], B = T[i + 1], k = lim((s - A.s) / (B.s - A.s), 0, 1), p0 = T[Math.max(0, i - 1)], p3 = T[Math.min(T.length - 1, i + 2)], k2 = k * k, k3 = k2 * k;
  const cr = (a, b, c, d) => .5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k2 + (-a + 3 * b - 3 * c + d) * k3);
  for (const q of ["w", "a", "n"]) o[q].set(cr(p0[q].x, A[q].x, B[q].x, p3[q].x), cr(p0[q].y, A[q].y, B[q].y, p3[q].y), cr(p0[q].z, A[q].z, B[q].z, p3[q].z));
  o.a.normalize(); o.n.addScaledVector(o.a, -o.n.dot(o.a)).normalize(); o.g = cr(p0.g, A.g, B.g, p3.g); o.h = cr(p0.h, A.h, B.h, p3.h); return o;
}

let listo = false;
export class Tenista {
  constructor(look, colores = []) {
    if (!listo) { makeTextures(); listo = true; }
    const R = this.R = new Rocker(look, "tenis"); viste(R); this.fem = R.fem;
    R.head.scale.setScalar(1.07); R.handB.forEach(h => h.scale.setScalar(1.18)); R.legs.forEach(l => l.foot.scale.setScalar(1.1)); R.root.scale.setScalar(ESCALA); R.root.add(...R.tgt);
    R.poleMk[1].position.set(-R.b.sw - .35, .1, -.35); R.poleMk[0].position.set(R.b.sw + .35, .05, -.3); R.simHairTodo = R.simHair;
    this.raq = creaRaqueta(...colores); this.raq.scale.setScalar(1.12); R.root.add(this.raq); this.pos = { w: LISTA.w.clone(), a: LISTA.a.clone(), n: LISTA.n.clone(), g: 0, h: .15 }; this.meta = { w: V(), a: V(), n: V(), g: 0, h: 0 };
    this.P = { ...R.p }; this.fase = 0; this.vel = 0; this.golpe = null; this.brinco = 0; this.humor = 0; this.humorT = 0; this.izq = V(.13, .98, .42); this.giro = 0; this.ant = null;
    /* la mano sigue a la raqueta: `solve` orienta los huesos en el espacio del tronco, que recién ahí se conoce */
    const mio = this, base = R.solve; R.st.ori = [{ w: 0, f: V(0, 0, 1), p: V(0, -1, 0) }, { w: 1, f: V(0, 0, 1), p: V(1, 0, 0) }];
    R.solve = function (k) {
      R.torso.updateWorldMatrix(true, false); R.torso.getWorldQuaternion(_q); R.root.getWorldQuaternion(_q2); _q.premultiply(_q2.invert()).invert();
      const { a, n } = mio.pos, O = R.st.ori[1]; _a.crossVectors(n, a); O.f.copy(a).multiplyScalar(Math.cos(TH)).addScaledVector(_a, Math.sin(TH)).applyQuaternion(_q); O.p.copy(n).applyQuaternion(_q);
      const I = R.st.ori[0]; I.w = mio.dosManos ? 1 : mio.palmaW || 0; if (mio.dosManos) { _a.crossVectors(a, n); I.f.copy(a).multiplyScalar(-Math.cos(TH)).addScaledVector(_a, -Math.sin(TH)).applyQuaternion(_q); I.p.copy(n).multiplyScalar(-1).applyQuaternion(_q); } else { I.f.set(.1, .3, 1); I.p.set(0, 1, .1); }
      base.call(this, k);
    };
    const mano = R.setHand.bind(R); R.setHand = (i, p, q) => mano(i, i ? "grip" : mio.dosManos ? "grip" : mio.manoIzq || "medio", q);
  }
  get grupo() { return this.R.root; }
  ponte(x, z, yaw) { this.R.place(x, 0, z, yaw); this.yaw0 = yaw; this.ant = { x, z }; this.giro = 0; }
  /* planea un golpe: tipo de GOLPES, `tc` momento del contacto, `punto` en el mundo, `e` efecto */
  prepara(tipo, tc, punto, e = 0) { this.golpe = { tipo, tc, punto: punto ? punto.clone() : null, e, dado: false, amp: tipo === "volea" ? .42 : 1 }; }
  pegale(tc, punto, e = 0, tipo, mano) { const t = tipo === "remate" || tipo === "saque" ? "saque" : mano < 0 ? "reves" : "drive"; if (!this.golpe || this.golpe.tipo !== t) this.prepara(t, tc, punto, e); Object.assign(this.golpe, { tc, e, dado: true, amp: tipo === "volea" ? .42 : 1 }); this.golpe.punto = punto ? punto.clone() : null; }
  latigazo(t, mano = 1) { if (this.golpe?.dado) return; this.golpe = null; this.pegale(t + .08, null, 0, "drive", mano); }
  /* el celular avisó que la mano partió: la raqueta sale ya; el contacto exacto llega unos ms después y la corrige */
  amaga(t) { const g = this.golpe; if (g?.dado) return; if (g) { g.tc = t + .12; g.dado = true; } else this.latigazo(t, 1); }
  suelta() { if (this.golpe && !this.golpe.dado) this.golpe = null; }
  siente(h, seg = 2.2) { this.humor = h; this.humorT = seg; }

  /* v = {x, z, t, dt, mira (Vector3), lanza (0..1 brazo de la pelota), corre:true} */
  paso(v) {
    const { t, dt } = v, R = this.R, p = R.p, P = this.P, ant = this.ant || (this.ant = { x: v.x, z: v.z }), idt = dt > 1e-4 ? 1 / dt : 0;
    const vx = (v.x - ant.x) * idt, vz = (v.z - ant.z) * idt; ant.x = v.x; ant.z = v.z; const cy = Math.cos(this.yaw0), sy = Math.sin(this.yaw0);
    const lx = vx * cy - vz * sy, lz = vx * sy + vz * cy; this.lx = am(this.lx || 0, lim(lx, -8, 8), 16, dt); this.lz = am(this.lz || 0, lim(lz, -8, 8), 16, dt); const vel = this.vel = Math.hypot(this.lx, this.lz);
    // ---- golpe
    const G = this.golpe, M = this.meta; let w = 0, s = -1;
    if (G) {
      const falta = G.tc - t, ade = G.tipo === "saque" ? .3 : .17;
      if (!G.dado) { w = smooth(lim((.95 - falta) / .5, 0, 1)); s = -1; if (falta < -.3) this.golpe = null; }
      else if (falta > 0) { w = 1; const u = lim(1 - falta / ade, 0, 1); s = -1 + u * u * (1.6 - .6 * u); } else { s = lim(-falta / .34, 0, 1); s = 1 - (1 - s) ** 2; w = 1 - smooth(lim((-falta - .38) / .4, 0, 1)); if (falta < -.8) this.golpe = null; }
      enTabla(GOLPES[G.tipo], s < 0 ? s * G.amp : s * mez(G.amp, 1, .3), M); M.w.y -= G.e * .2 * (s < 0 ? -s * (1 + s) * 3 : -s * .4) * (G.tipo === "saque" ? 0 : 1);
      if (!G.dado && G.tipo === "saque") w = Math.max(w, v.lanza ? 1 : 0);
      // que las cuerdas lleguen a la pelota
      const c = Math.exp(-s * s / .09); if (c > .02 && G.punto) { R.root.updateWorldMatrix(true, false); _b.copy(G.punto); R.root.worldToLocal(_b); _c.copy(M.w).addScaledVector(M.a, DULCE + .07).sub(_b).negate(); _c.clampLength(0, .55); M.w.addScaledVector(_c, c * w); }
    }
    const O = this.pos, L = LISTA, bal = Math.sin(t * 2.6 + R.seed) * .012, kS = G?.dado ? (G.tc > t ? Math.min(1, 2.4 * dt / (G.tc - t + 1e-3)) : 1) : 1 - Math.exp(-14 * dt);
    if (!G) { M.w.copy(L.w); M.a.copy(L.a); M.n.copy(L.n); M.g = 0; M.h = L.h; } else if (w < 1) { M.w.lerp(L.w, 1 - w); M.a.lerp(L.a, 1 - w).normalize(); M.n.lerp(L.n, 1 - w); M.n.addScaledVector(M.a, -M.n.dot(M.a)).normalize(); M.g *= w; M.h = mez(L.h, M.h, w); }
    if (!G || w < 1) M.w.y += bal; if (this.humorT > 0) this.gesticula(M, t);
    // entre golpes la raqueta copia cómo está tomado el celular: adelante/atrás (p) y ladeo (r)
    let kG = kS; const md = v.mando; if (md && (!G || (!G.dado && w < 1))) { const k = G ? 1 - w : 1; M.a.applyAxisAngle(EJE_X, md.p * 1.5 * k).applyAxisAngle(EJE_Z, -md.r * 1.4 * k); M.n.applyAxisAngle(EJE_X, md.p * 1.5 * k).applyAxisAngle(EJE_Z, -md.r * 1.4 * k); if (!G) kG = 1 - Math.exp(-28 * dt); }   // menos suavizado: responde al tiro
    O.w.lerp(M.w, kS); O.a.lerp(M.a, kG).normalize(); O.n.lerp(M.n, kG); O.n.addScaledVector(O.a, -O.n.dot(O.a)).normalize(); O.g = mez(O.g, M.g, kS); O.h = mez(O.h, M.h, kS);
    R.tgt[1].position.copy(O.w);
    // ---- mano izquierda: en la garganta de la raqueta, acompaña el revés, lanza la pelota o equilibra
    const dos = G && G.tipo === "reves" && w > .5 && s < .55; this.dosManos = !!dos; this.palmaW = am(this.palmaW || 0, v.lanza ? 1 : 0, 12, dt); this.manoIzq = v.lanza || this.humorT > 0 && this.humor > 0 ? "palma" : "medio";
    if (dos) _a.copy(O.w).addScaledVector(O.a, .1); else if (v.lanza) _a.set(.2, mez(.95, 1.78, smooth(v.lanza)), mez(.4, .34, v.lanza)); else if (G && w > .4) { const q = smooth(lim(s + 1, 0, 1)); if (G.tipo === "saque") _a.set(mez(.24, .14, q), mez(1.62, .92, q), mez(.3, .2, q)); else _a.set(mez(.34, .3, q), mez(1.12, .98, q), mez(.44, .02, q)); } else if (this.humorT > 0) _a.copy(this.izqH || L.w); else _a.set(.3, .93 + bal, .3);   // mano libre adelante, a su lado: cruzada sobre el pecho rompía la manga
    this.izq.lerp(_a, 1 - Math.exp(-(dos || v.lanza ? 30 : 12) * dt)); R.tgt[0].position.copy(this.izq);
    // ---- piernas: al correr, zancadas; parado, los pasitos de acomodo del rockero
    const corre = smooth(lim((vel - .9) / 1.3, 0, 1)), dx = vel > .05 ? this.lx / vel : 0, dz = vel > .05 ? this.lz / vel : 0; this.fase += vel * dt * Math.PI * 2 / mez(1.1, 1.9, lim(vel / 5, 0, 1)); const f = this.fase, zan = mez(.16, .36, lim(vel / 5, 0, 1));
    Object.assign(P, { pegado: corre > .5 ? 1 : 0, suelto: corre > .5 ? 1 : 0 });
    if (corre > .5) { const a = Math.cos(f), b = -a, la = Math.max(0, -Math.sin(f)), lb = Math.max(0, Math.sin(f)); P.fwdL = a * zan * dz; P.fwdR = b * zan * dz; P.xL = a * zan * dx - .06; P.xR = -b * zan * dx - .06; P.liftL = la * .19; P.liftR = lb * .19; P.pitL = Math.max(0, -a) * .5; P.pitR = Math.max(0, -b) * .5; } else P.fwdL = P.fwdR = P.liftL = P.liftR = P.pitL = P.pitR = P.xL = P.xR = 0;
    this.brinco = Math.max(0, this.brinco - dt * 3.2); const br = Math.sin(Math.PI * this.brinco);
    P.stance = mez(.07, .0, corre) + (G && w > .5 ? .05 : 0); if (corre < .5 && G && w > .3) { const d = G.tipo === "reves" ? 1 : -1; P.fwdL = (d < 0 ? .16 : -.12) * w; P.fwdR = -P.fwdL; }
    const atento = this.atento = am(this.atento ?? 1, G || this.humorT > 0 ? 0 : 1 - corre, 7, dt); P.stance += .045 * atento;   // esperando: como un tenista, no como un maniquí
    P.rootY = br * .07 + corre * Math.abs(Math.sin(f)) * .045 + (this.salto || 0); P.hipDrop = O.h * .75 + .02 - br * .03 + .06 * atento; P.lean = mez(.16, .2, corre) + .08 * atento + dz * .12 * corre + (G && s > 0 ? .1 * w : 0); P.torsoRoll = -dx * .1 * corre; P.bodyRoll = -dx * .05 * corre;
    const giroMov = lim(dx * 1.05, -1.1, 1.1) * corre * (G && G.tc - t < .28 ? .25 : 1); this.giro = am(this.giro, giroMov, 9, dt);
    P.rootYaw = this.giro; P.bodyYaw = O.g * .42; P.torsoYaw = O.g * .62 - this.giro * .35; P.hipX = 0; P.hipZ = G ? .05 * Math.max(0, s) : 0;
    if (G?.tipo === "saque" && G.dado) P.rootY += .1 * Math.exp(-((t - G.tc) ** 2) / .012);
    // ---- cabeza y cara
    if (v.mira) { R.mira = v.mira; R.root.updateWorldMatrix(true, false); _a.copy(v.mira); R.root.worldToLocal(_a); const yw = lim(Math.atan2(_a.x, _a.z), -1.2, 1.2), pt = lim(-Math.atan2(_a.y - 1.45, Math.hypot(_a.x, _a.z)), -.7, .6); P.headYaw = am(P.headYaw, lim(yw - P.bodyYaw - P.torsoYaw, -1.15, 1.15), 13, dt); P.headPitch = am(P.headPitch, pt - P.lean * .7, 11, dt); }
    const esf = G?.dado ? Math.exp(-((t - G.tc) ** 2) / .03) : 0; P.mouth = am(P.mouth, .45 * esf + (this.humorT > 0 && this.humor > .5 ? .7 : 0), 18, dt); P.brow = am(P.brow, .5 * esf + (this.humorT > 0 && this.humor < 0 ? -.5 : .12), 9, dt); P.alegre = am(P.alegre, this.humorT > 0 ? this.humor : .22, 7, dt); P.lid = .22 + .25 * esf;
    this.humorT = Math.max(0, this.humorT - dt); if (this.humorT <= 0) { this.salto = 0; }
    Object.assign(p, P); R.base.set(v.x, 0, v.z); R.baseYaw = this.yaw0; R.applyPose(t, dt, {}); R.simHair(dt); R.actOjos();
    // ---- la raqueta, pegada a la mano de verdad
    R.handB[1].getWorldPosition(_a); R.root.worldToLocal(_a); _b.crossVectors(O.n, O.a); _c.copy(O.a).multiplyScalar(Math.cos(TH)).addScaledVector(_b, Math.sin(TH));   // _c = dedos
    this.raq.position.copy(_a).addScaledVector(_c, .088).addScaledVector(O.n, .034); _b.crossVectors(O.a, O.n); this.raq.quaternion.setFromRotationMatrix(_m.makeBasis(_b, O.a, O.n)); this.raq.userData.paso(dt);
  }
  gesticula(M, t) {
    const u = this.humorT, I = this.izqH ||= V();
    if (this.humor > .6) { const q = Math.sin(t * 9); this.salto = Math.max(0, Math.sin(t * 7)) * .13; M.w.set(-.36, 1.72 + q * .05, .16); M.a.set(-.1, .95, .1).normalize(); M.n.set(1, 0, .1); M.g = 0; I.set(.38, 1.66 - q * .06, .2); }
    else if (this.humor > 0) { const q = Math.max(0, Math.sin(t * 8)); M.w.set(-.34, .8, .22); I.set(.24, 1.2 + q * .12, .36); M.g = .15; }
    else { M.w.set(-.34, .64, .12); M.a.set(-.1, -.95, .25).normalize(); M.n.set(1, 0, .1); M.h = .06; I.set(.3, .68, .1); this.P.headPitch += .02; }
  }
}
