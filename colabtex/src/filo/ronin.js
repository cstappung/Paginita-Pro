/* FILO, combate: cómo se mueve el Ronin (Combate). enemigos.js lo llama en cada
   cuadro. Una pose de su espada es lugar de las manos, hacia dónde va la hoja y
   hacia dónde mira el filo, en coordenadas del cuerpo (frente −z); torso,
   piernas, brazos, falda y bufanda salen de ahí. No hay animaciones guardadas. */
import * as THREE from 'three';
import { apunta, alcanza } from './cuerpos.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
const _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V();
const mira = (hoja, filo) => { _z.set(...hoja).normalize().negate(); _y.set(...filo).negate(); _x.crossVectors(_y, _z).normalize(); _y.crossVectors(_z, _x); return new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
/* giro: torso hacia la izquierda (+) o la derecha; incl: hacia adelante; hondo: cuánto se agacha; zancada: pie izquierdo (+) o derecho (−) adelante. */
const pose = (p, hoja, filo, giro = 0, incl = .06, hondo = .05, zancada = .12, dos = 1) => ({ p: V(...p), q: mira(hoja, filo), giro, incl, hondo, zancada, dos });
/* Lo mismo, visto en un espejo: el tajo que viene del otro lado. */
const espejo = a => { const q = a.q.clone(); q.y *= -1; q.z *= -1; return { ...a, p: a.p.clone().setX(-a.p.x), q, giro: -a.giro, zancada: -a.zancada }; };
const QUIETO = pose([.36, .93, -.02], [.22, -.72, -.50], [.10, -.55, .80], -.10, .02, .02, .05, 0);
const TROTE = pose([.40, .98, .12], [.42, -.10, .95], [.10, -1, 0], -.34, .24, .10, 0, 0);
const GUARDIA = pose([.04, 1.12, -.36], [-.05, .52, -1], [0, -1, -.52], -.22, .08, .10, .20);
const ALZA = pose([.24, 1.64, -.08], [.34, .80, .62], [-.05, .60, -.80], -.62, -.04, .12, .26);
const MEDIO = pose([.03, 1.24, -.52], [-.06, .04, -1], [-.62, -.78, 0], .10, .24, .20, -.36);
const FIN = pose([-.30, .88, -.34], [-.72, -.42, -.42], [-.45, -.30, .85], .66, .40, .26, -.44);
const TAPA = pose([.16, 1.20, -.42], [-.90, .42, -.30], [-.30, -.05, -1], -.30, .02, .14, .24);
const VENCIDO = pose([.46, 1.50, .06], [.62, .66, .42], [.30, .40, -.85], -.50, -.34, .08, .30, 0);
const LADOS = [1, -1].map(s => [ALZA, MEDIO, FIN].map(a => s > 0 ? a : espejo(a)));

const DATO = ['giro', 'incl', 'hondo', 'zancada', 'dos'], FRENTE = V(0, 0, -1), ABAJO = V(0, -1, 0);
const p = V(), q = V(), r = V(), codo = V(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), PIE = V();
const copia = (o, a) => { o.p.copy(a.p); o.q.copy(a.q); for (const k of DATO) o[k] = a[k]; return o; };
const mezcla = (o, a, b, t) => { o.p.lerpVectors(a.p, b.p, t); o.q.slerpQuaternions(a.q, b.q, t); for (const k of DATO) o[k] = a[k] + (b[k] - a[k]) * t; return o; };
const vacia = () => ({ p: V(), q: new THREE.Quaternion() });
const T1 = vacia();

/* Lo que cada Ronin recuerda entre cuadros. */
export const memoria = () => ({ a: copia(vacia(), QUIETO), desde: copia(vacia(), QUIETO), est: '', tapa: 0, rastro: Array.from({ length: 10 }, () => [V(), V()]), nr: 0, fin: 9 });
export const TAJO = .16;

export function posa(c, m, dt, reloj) {
  const S = c.ron, P = c.P, n = P.n, h = P.h, a = S.a, L = LADOS[m.lado > 0 ? 0 : 1];
  if (S.est !== m.estado) { if (m.estado === 'ataca') copia(S.desde, a); S.est = m.estado; S.fin = m.estado === 'recupera' || (m.estado === 'abierto' || m.estado === 'avisa') ? 0 : 9; }
  S.fin += dt; S.tapa *= Math.exp(-dt * 7);
  const roto = m.abierto > 0, corre = roto ? 0 : sm((c.v - 3) / 3);
  // ---- la pose que toca ----
  if (m.estado === 'ataca') {                  // un solo golpe de látigo: del alto al centro justo cuando pega
    const s = lim(m.t / TAJO, 0, 1), e = s * s * (1.6 - .6 * s); if (e < .72) mezcla(a, S.desde, L[1], e / .72); else mezcla(a, L[1], L[2], (e - .72) / .28 * .45);
  } else {
    let meta = QUIETO, k = 7;
    if (m.estado === 'acecha') { meta = mezcla(T1, GUARDIA, TROTE, corre); k = 9; }
    else if (m.estado === 'avisa') { meta = L[0]; k = m.otra ? 20 : 13; }
    else if (m.estado === 'recupera') { meta = m.t < .42 ? L[2] : GUARDIA; k = m.t < .42 ? 26 : 7; }
    else if (roto) { meta = VENCIDO; k = 15; }
    if (S.tapa > .25 && m.estado !== 'abierto') { meta = TAPA; k = 32; }
    mezcla(a, a, meta, 1 - Math.exp(-dt * k));
  }
  const tiembla = m.estado === 'abierto' ? .035 * Math.exp(-S.fin * 3) : m.estado === 'avisa' ? .004 + .006 * m.ap : 0, tx = Math.sin(reloj * 71 + c.i) * tiembla, respira = Math.sin(reloj * 2.1 + c.i * 2.1);

  // ---- cadera, torso y cabeza ----
  const alto = h[n.cadera].p[1], f = c.paso, anda = lim(c.v / 5, 0, 1), incl = a.incl + .10 * corre;
  P.quieta();
  P.w[n.cadera].makeRotationFromEuler(E.set(-incl * .3, a.giro * .45 + Math.sin(f) * .14 * corre, Math.sin(f) * .03 * anda)).setPosition(tx + Math.sin(f) * .018 * anda, alto - a.hondo - .03 * anda + Math.abs(Math.cos(f)) * .055 * anda + respira * .004, tx - .04 * a.incl);
  P.g[n.torso].setFromEuler(E.set(-incl * .8, a.giro * .55 - Math.sin(f) * .20 * corre, -a.giro * .06 + tx)); P.resuelve(n.torso);
  P.g[n.cabeza].setFromEuler(E.set(lim(c.alza + incl * 1.05 - (m.estado === 'abierto' ? .5 * Math.exp(-S.fin * 2) : 0), -.8, .8), -a.giro * .95, .04 * respira + (m.estado === 'abierto' ? .22 : 0))); P.resuelve(n.cabeza);

  // ---- piernas ----
  const musl = {}; const ade = c.va;             // ade: 1 si avanza, −1 si retrocede
  for (const s of [1, -1]) {
    const l = s > 0 ? 'D' : 'I', mu = n['muslo' + l], pi = n['pierna' + l], pe = n['pie' + l], g = f + (s > 0 ? 0 : Math.PI), am = .15 + .27 * corre, x0 = h[mu].p[0];
    p.set(h[mu].p[0], h[mu].p[1] - alto, h[mu].p[2]).applyMatrix4(P.w[n.cadera]);
    const ven = Math.max(0, Math.cos(g)), z = s * a.zancada * (1 - corre) + Math.sin(g) * am * anda * -ade;
    q.set(x0 + s * (.045 + .05 * (1 - corre)), h[pe].p[1] + ven * (.09 + .16 * corre) * anda, z + .02);
    const la = h[mu].p[1] - h[pi].p[1], lb = h[pi].p[1] - h[pe].p[1], fin = alcanza(P, mu, pi, p, q, la, lb, r.set(s * .25, 0, -1), codo);
    const punta = ven * corre * .6; apunta(P, pe, fin, r.set(0, -1, -punta), PIE.set(s * .22, -punta * .5, -1)); musl[l] = Math.atan2(p.z - codo.z, p.y - codo.y);   // muslo hacia adelante: +
  }

  // ---- la espada y los brazos ----
  q.copy(a.p); q.y += -a.hondo * .9 + respira * .006 + Math.abs(Math.cos(f)) * .05 * anda; q.x += tx * 1.5 + Math.sin(f) * .03 * corre; q.z += -Math.sin(f) * .10 * corre * (1 - a.dos) + tx;
  Q.setFromEuler(E.set(tx * 2 + respira * .012, tx * 2, Math.sin(f) * .05 * anda)).multiply(a.q); P.w[n.cosa].makeRotationFromQuaternion(Q).setPosition(q);
  for (const s of [1, -1]) {
    const l = s > 0 ? 'D' : 'I', br = n['brazo' + l], an = n['ante' + l], ma = n['mano' + l], t = h[n.torso].p, la = h[br].p[1] - h[an].p[1], lb = h[an].p[1] - h[ma].p[1];
    p.set(h[br].p[0] - t[0], h[br].p[1] - t[1], h[br].p[2] - t[2]).applyMatrix4(P.w[n.torso]);
    q.set(0, 0, s > 0 ? -.050 : .105).applyMatrix4(P.w[n.cosa]);
    if (s < 0 && a.dos < 1) {                    // la mano libre: junto a la vaina, o en contra del paso
      r.set(-.36 - .22 * (m.estado === 'abierto' ? 1 : 0), 1.02 + .10 * corre + (m.estado === 'abierto' ? .22 : 0), -.08 + Math.sin(f) * .30 * corre + (m.estado === 'abierto' ? .1 : 0)); q.lerp(r, 1 - a.dos);
    }
    const alza = lim((q.y - 1.3) * 2, 0, 1); r.set(s * .9, -.8 + .7 * alza, .35 - .5 * alza);
    alcanza(P, br, an, p, q, la, lb, r, codo, FRENTE); _x.subVectors(q, codo).normalize(); q.addScaledVector(_x, -.062);          // la muñeca queda detrás de la palma
    const fin = alcanza(P, br, an, p, q, la, lb, r, codo, FRENTE); apunta(P, ma, fin, _z.subVectors(fin, codo), FRENTE);
  }

  // ---- lo que cuelga ----
  const viento = Math.min(1, c.v / 6), on = Math.sin(reloj * 9 + c.i), on2 = Math.sin(reloj * 13.7 + c.i * 2);
  for (const [k, s, x] of [['faldaD', 1, musl.D], ['faldaI', -1, musl.I]]) { P.g[n[k]].setFromEuler(E.set(Math.max(0, x - .12) * .85 - viento * .10, 0, s * (.05 + .10 * a.hondo * 3 + .05 * viento * (1 + on * .5)))); P.resuelve(n[k]); }
  P.g[n.faldaT].setFromEuler(E.set(Math.min(0, Math.min(musl.D, musl.I) + .10) * .8 - viento * (.22 + .05 * on), 0, .02 * on2)); P.resuelve(n.faldaT);
  P.g[n.banda].setFromEuler(E.set(.85 - .80 * viento + incl * .8 + (.10 + .10 * viento) * on, -a.giro * .5 + .22 * on2 * (.4 + viento), .12 * on2)); P.resuelve(n.banda);
  P.vuelca(c.u);
}

/* El rastro de su hoja mientras corta: los últimos lugares de la punta. */
export function rastro(c, m, D, w) {
  const S = c.ron, corta = m.estado === 'ataca' || (m.estado === 'recupera' && m.t < .05), R = S.rastro;
  if (corta && w > 0) { const u = R.pop(); M4.multiplyMatrices(c.malla.matrixWorld, c.P.w[c.P.n.cosa]); u[0].set(0, .05, -1.14).applyMatrix4(M4); u[1].set(0, .01, -.62).applyMatrix4(M4); R.unshift(u); S.nr = Math.min(R.length, S.nr + 1); }
  else if (w > 0 && S.nr > 0) S.nr--;
  for (let i = 0; i < S.nr - 1; i++) {
    const e = 1 - i / S.nr, A = R[i], B = R[i + 1]; D.hilo(B[0].x, B[0].y, B[0].z, A[0].x, A[0].y, A[0].z, .030 * e + .006, 9 * e, 1.5 * e, .5 * e); D.hilo(B[1].x, B[1].y, B[1].z, A[1].x, A[1].y, A[1].z, .10 * e, 1.6 * e, .18 * e, .07 * e);
  }
}
/* Un punto de la hoja (0 guarda, 1 punta), en el mundo. */
export const enHoja = (c, t, o) => o.set(0, .06 * t * t, -.135 - 1.02 * t).applyMatrix4(c.P.w[c.P.n.cosa]).applyMatrix4(c.malla.matrixWorld);

/* La señal de cortar (0 a 1): empieza 0,22 s antes del ataque, y no cuando la
   espada ya baja, porque una persona tarda 0,25 a 0,35 s en reaccionar. El
   culatazo no tiene embestida después: la suya empieza 0,38 s antes. */
export function senal(m, tranquilo) {
  if (m.estado === 'ataca') return 1;
  if ((m.estado !== 'avisa' && m.estado !== 'golpe') || m.ap < .02) return 0;       // `golpe`: el culatazo del Vigía
  const falta = m.t * (1 / m.ap - 1); return Math.max(0, Math.min(1, ((m.estado === 'golpe' ? (tranquilo ? .55 : .38) : tranquilo ? .33 : .22) - falta) / .10));
}
