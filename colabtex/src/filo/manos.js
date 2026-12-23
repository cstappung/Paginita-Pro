/* FILO, combate: las dos manos de Centella en primera persona (Combate).
   Quien la usa dice dónde va cada muñeca, hacia dónde miran los dedos y el
   dorso, y qué gesto hace; de aquí salen la mano, sus quince articulaciones y
   el antebrazo. El codo sale solo de un hombro fijo, y la muñeca nunca se dobla
   más de lo que dobla una de verdad: si la pose lo pide, cede el antebrazo.

   Coordenadas de la mano: +y los dedos, +z el dorso, −x el pulgar (derecha); la
   izquierda es su espejo. Los gestos y el agarre salen de huesosmano.py y
   viajan en el .json del modelo: agarre, palma, relajada, puno, borde, roza, tensa. */
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), NQ = () => new THREE.Quaternion(), GR = Math.PI / 180;
const lim = (x, a, b) => Math.max(a, Math.min(b, x));
export const DER = 0, IZQ = 1;
/* Hasta dónde dobla la muñeca, en grados: hacia el meñique, hacia el pulgar, extender y flexionar. */
export const TOPE = { menique: 32, pulgar: 20, extiende: 58, flexiona: 48 };
const BRAZO = .30, ANTE = .275, HOMBRO = V(.25, -.37, .06);
const _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V(), _a = V(), _b = V(), _c = V(), _q = NQ();

/* Giro de una mano: hacia dónde los dedos y hacia dónde el dorso. */
export function orienta(dedos, dorso, q = NQ()) { _y.copy(dedos).normalize(); _x.crossVectors(_y, dorso).normalize(); _z.crossVectors(_x, _y); return q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); }
/* Una pose escrita a mano: lugar de la muñeca, dedos, dorso y nombre del gesto. */
export const pose = (p, dedos, dorso, gesto) => ({ p: V(...p), q: orienta(V(...dedos), V(...dorso)), gesto });

/* Cuánto se dobla la muñeca con el antebrazo hacia `f` (en coordenadas de la
   mano, el pulgar en −x), y el antebrazo más parecido que sí puede. */
export function muneca(f, sale = f) {
  const c = lim(-f.y, -1, 1), t = Math.acos(c), r = Math.hypot(f.x, f.z); if (r < 1e-5) return 0;
  const x = f.x / r, z = f.z / r, X = (x > 0 ? TOPE.menique : TOPE.pulgar) * GR, Z = (z > 0 ? TOPE.extiende : TOPE.flexiona) * GR, L = 1 / Math.hypot(x / X, z / Z);
  // cerca del tope cede de a poco, para que no se note un golpe
  const k = t / L, g = k < .75 ? k : 1 - .25 * Math.exp(-(k - .75) / .25), n = Math.min(t, g * L); sale.set(x * Math.sin(n), -Math.cos(n), z * Math.sin(n)); return k;
}

export function crea(M, H) {
  const h = M.huesos, D = h[1].manos, n = D.p.length, ante = [0, 2], mano = [1, 3], hum = ['brazoD', 'brazoI'].map(k => h.findIndex(b => b.n === k)), dedo = [[], []], lado = [1, -1];
  h.forEach((b, i) => { if (/^[DI]\d\d$/.test(b.n)) dedo[b.n[0] === 'D' ? DER : IZQ].push(i); });
  // cada gesto, ya en giros de la mano; el de la izquierda es el reflejo
  const E1 = NQ(), eje = (x, y, z, a) => NQ().setFromAxisAngle(V(x, y, z), a * GR), G = {};
  for (const [k, g] of Object.entries(D.gestos)) {
    const s = [new Float32Array(n * 4), new Float32Array(n * 4)];
    g.forEach(([d, a, t], i) => { const R = NQ().fromArray(D.r[i]); E1.copy(R).multiply(eje(0, 1, 0, a)).multiply(eje(1, 0, 0, -d)).multiply(eje(0, 0, 1, t)).multiply(R.clone().invert()); E1.toArray(s[0], i * 4); s[1].set([E1.x, -E1.y, -E1.z, E1.w], i * 4); });
    G[k] = s;
  }
  // el agarre: de la mano a la espada (hoja −z, filo −y); la izquierda, en espejo
  const g = D.mango, B = new THREE.Matrix4().makeBasis(V(...g.x), V(...g.y), V(...g.z)).transpose().multiply(new THREE.Matrix4().makeTranslation(-g.o[0], -g.o[1], -g.o[2])), ESP = new THREE.Matrix4().makeScale(-1, 1, 1);
  const TOMA = [B, new THREE.Matrix4().copy(ESP).multiply(B).multiply(ESP)], off = lado.map((l, i) => V(...h[mano[i]].p)), hom = V(), I = new THREE.Matrix4(), J = new THREE.Matrix4(), A = [0, 0], ROL = [0, 0];

  /* Hacia dónde queda el codo (en `_c`, en coordenadas de la mano con el pulgar
     en −x): dos huesos desde el hombro, colgando hacia afuera, sin pasar el tope. */
  function codo(l, p, q, cel, abre) {
    const s = lado[l]; hom.copy(HOMBRO); hom.x *= s * cel; _a.subVectors(p, hom); const d = Math.min(_a.length(), (BRAZO + ANTE) * .995); _a.normalize(); const e = lim((BRAZO * BRAZO - ANTE * ANTE + d * d) / (2 * d), -BRAZO, BRAZO), alto = Math.sqrt(Math.max(0, BRAZO * BRAZO - e * e));
    _b.set(s * abre, -1, .15); _b.addScaledVector(_a, -_b.dot(_a)).normalize(); _c.copy(hom).addScaledVector(_a, e).addScaledVector(_b, alto).sub(p).normalize().applyQuaternion(_q.copy(q).invert()); _c.x *= s; return muneca(_c);
  }

  return {
    gestos: G, forzada: A,                   // forzada: cuánto del tope pedía cada muñeca (más de 1: cedió el antebrazo)
    /* Una pose de dedos en blanco, y cómo acercarla a un gesto (k de 0 a 1; `por` cambia k dedo a dedo). */
    dedos: (l, gesto = 'relajada') => G[gesto][l].slice(),
    hacia(o, l, gesto, k, por = null) {
      const s = G[gesto][l]; for (let i = 0; i < n; i++) { const e = por ? k * por[i / 3 | 0] : k, j = i * 4; let c = 0, m = 0; for (let q = 0; q < 4; q++) c += o[j + q] * s[j + q]; const sg = c < 0 ? -1 : 1; for (let q = 0; q < 4; q++) { o[j + q] += (s[j + q] * sg - o[j + q]) * e; m += o[j + q] ** 2; } m = 1 / Math.sqrt(m); for (let q = 0; q < 4; q++) o[j + q] *= m; }
    },
    /* Muñeca y giro de la mano que toma un mango en `S` (matriz del arma), a `z`
       metros de su origen. La mano gira hasta 32° alrededor del mango si con eso
       descansa la muñeca; `dt` 0 la acomoda de golpe. */
    enMango(l, S, z, rol, p, q, cel = 1, dt = 0) {
      const va = r => { I.copy(S).multiply(J.makeRotationZ(r)).multiply(J.makeTranslation(0, 0, z)).multiply(TOMA[l]).decompose(p, q, _a); };
      let mejor = 0, m = 1e9; for (let i = -4; i <= 4; i++) { const r = rol + i * .14; va(r); const k = Math.max(.6, codo(l, p, q, cel, .55)) + i * i * .012; if (k < m) { m = k; mejor = r; } }
      ROL[l] += (mejor - ROL[l]) * (dt ? 1 - Math.exp(-dt * 16) : 1); va(ROL[l]);
    },
    /* Dónde va la muñeca para que la palma toque el punto `c` con ese giro. */
    apoya: (l, c, q, p, dedos = .072, palma = .030) => p.set(0, -dedos, palma).applyQuaternion(q).add(c),
    alcance: (l, p, cel = 1, max = BRAZO + ANTE - .015) => { hom.copy(HOMBRO); hom.x *= lado[l] * cel; _a.subVectors(p, hom); const d = _a.length(); if (d > max) p.copy(hom).addScaledVector(_a, max / d); return d; },
    /* Pone la mano `l`: muñeca en `p`, giro `q`, dedos `o`. `cel` acerca los hombros en pantallas angostas; `abre` levanta el codo hacia afuera. */
    pon(l, p, q, o, cel = 1, abre = .55) {
      const s = lado[l], f = off[l]; H[mano[l]].makeRotationFromQuaternion(q).setPosition(p).multiply(J.makeTranslation(-f.x, -f.y, -f.z));
      for (let i = 0; i < n; i++) { const b = dedo[l][i], w = h[b].p; I.makeTranslation(-w[0], -w[1], -w[2]); J.makeRotationFromQuaternion(_q.fromArray(o, i * 4)).setPosition(w[0], w[1], w[2]).multiply(I); H[b].multiplyMatrices(H[h[b].padre], J); }
      A[l] = codo(l, p, q, cel, abre); _c.x *= s; _y.copy(_c).negate(); _b.set(0, 0, 1); _x.crossVectors(_y, _b).normalize(); _z.crossVectors(_x, _y);
      H[ante[l]].makeRotationFromQuaternion(q).multiply(J.makeBasis(_x, _y, _z)).setPosition(p).multiply(J.makeTranslation(-f.x, -f.y, -f.z));
      // del codo al hombro
      _a.copy(_c).applyQuaternion(q).multiplyScalar(ANTE).add(p); hom.copy(HOMBRO); hom.x *= s * cel; _b.subVectors(hom, _a); const largo = _b.length(); _y.copy(_b).divideScalar(-largo); _x.set(0, 0, 1).cross(_y).normalize(); _z.crossVectors(_x, _y);
      _y.multiplyScalar(largo / .30); H[hum[l]].makeBasis(_x, _y, _z).setPosition(_a).multiply(J.makeTranslation(-h[hum[l]].p[0], 0, 0));
    },
  };
}
