// Los objetos chicos de los rockeros: zapatos, hebillas, orejas y las piezas de metal de la guitarra. Solo formas:
// cada función entrega geometrías (en metros) y escena.js les pone el material. Nada aquí mira la escena.
//
// El zapato es una superficie con dos coordenadas: `z` de talón a punta y `a` de un costado (-π/2) al otro (π/2)
// pasando por arriba. Todo lo que lleva encima (puntera, talonera, ojeteras, lengüeta, correas, cordones) se pone con
// esas mismas coordenadas (`parche`, `cordon`), así que calza con la horma aunque la horma cambie. Origen = tobillo.
import * as THREE from '../../vendor/three-0.160.0/three.module.min.js';
import { mergeGeometries } from '../../vendor/three-0.160.0/addons/utils/BufferGeometryUtils.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const cl = (x, a, b) => Math.max(a, Math.min(b, x)), sm = t => t * t * (3 - 2 * t), st = (a, b, x) => sm(cl((x - a) / (b - a), 0, 1)), mez = (a, b, t) => a + (b - a) * t;
function tab(T, x) { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return mez(T[i - 1][1], T[i][1], sm((x - T[i - 1][0]) / (T[i][0] - T[i - 1][0]))); return T[T.length - 1][1]; }

/* junta piezas: todas quedan sin índice y solo con posición, normal y uv */
export function junta(list) {
  const L = list.filter(Boolean).map(g => {
    const q = g.index ? g.toNonIndexed() : g.clone(); q.clearGroups();
    for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(a)) q.deleteAttribute(a);
    if (!q.attributes.normal) q.computeVertexNormals();
    if (!q.attributes.uv) q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2));
    return q;
  });
  return L.length ? mergeGeometries(L) : null;
}
const pone = (g, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => g.clone().applyMatrix4(new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(...s)));
const tubo = (pts, r, segs, rad = 5, cerrado = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, cerrado, 'centripetal'), segs, r, rad, cerrado);
/* malla de filas × columnas; `f(i, j)` da el punto */
function malla(nr, nc, f, alReves = false) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nr; i++) for (let j = 0; j <= nc; j++) { const p = f(i / nr, j / nc); pos.push(p.x, p.y, p.z); uv.push(j / nc, i / nr); }
  for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) { const a = i * (nc + 1) + j, b = a + 1, c = a + nc + 1, d = c + 1; alReves ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* ---------- hebilla: marco redondeado con su barra y el pasador (mirando hacia +z) ---------- */
export function hebilla(w, h, r = 0.0022) {
  const pts = [], c = Math.min(w, h) * 0.24;
  for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, Math.PI / 2], [-1, -1, Math.PI], [1, -1, Math.PI * 1.5]]) for (const k of [0, 0.5, 1]) { const a = a0 + k * Math.PI / 2; pts.push(V(sx * (w / 2 - c) + Math.cos(a) * c, sy * (h / 2 - c) + Math.sin(a) * c, 0)); }
  return junta([tubo(pts, r, 40, 6, true).scale(1, 1, 0.8), tubo([V(-w * 0.12, h / 2, -r * 0.5), V(-w * 0.12, -h / 2, -r * 0.5)], r * 0.7, 2, 5), tubo([V(-w * 0.12, 0, r * 0.5), V(w * 0.2, 0, r * 1.5), V(w / 2 + r * 0.6, 0, r * 0.9)], r * 0.62, 6, 5)]);
}

/* ---------- zapatos ---------- */
export const PISO = { boot: -0.099, sneaker: -0.099, platform: -0.1675 }, SUELA = { boot: 0.026, sneaker: 0.03, platform: 0.088 };
const ZT = -0.071, ZP = 0.19;   // talón y punta
const ancho = z => 0.052 * (1 + 0.1 * Math.exp(-((z - 0.11) ** 2) / 0.004)) * (z < 0 ? mez(1, 0.84, cl(-z / 0.075, 0, 1)) : 1) * (1 - 0.07 * Math.exp(-((z - 0.035) ** 2) / 0.0012));   // cintura del pie
const tuerce = (z, lado) => -lado * 0.011 * st(0.05, 0.19, z) + lado * 0.003 * st(-0.01, -0.07, z);   // el dedo gordo va por dentro: izquierdo y derecho no son iguales
const ALTO = {
  boot: [[-0.071, 0.112], [-0.02, 0.118], [0.03, 0.112], [0.065, 0.084], [0.1, 0.06], [0.135, 0.05], [0.19, 0.045]],
  sneaker: [[-0.071, 0.088], [-0.02, 0.08], [0.03, 0.088], [0.065, 0.073], [0.1, 0.056], [0.14, 0.046], [0.19, 0.04]],
  platform: [[-0.071, 0.092], [-0.02, 0.09], [0.03, 0.094], [0.065, 0.076], [0.1, 0.06], [0.14, 0.053], [0.19, 0.047]],
};
function horma(kind, lado) {
  const top = PISO[kind] + SUELA[kind] - 0.004, T = ALTO[kind], pu = kind === 'boot' ? 2.5 : 2.2, tal = kind === 'boot' ? 0.62 : 0.86;
  const P = (z, a, out = 0) => {
    const q = (Z, A) => {
      const zz = cl(Z, ZT, ZP), ut = cl((-0.022 - zz) / (-0.022 - ZT), 0, 1), up = cl((zz - 0.115) / (ZP - 0.115), 0, 1);
      const w = ancho(zz) * 0.985 * Math.sqrt(Math.max(0, 1 - ut * ut)) ** 0.9 * Math.max(0, 1 - up ** pu) ** (1 / pu), h = tab(T, zz) * (0.4 + 0.6 * Math.max(0, 1 - up ** 2.6) ** (1 / 2.6)) * (tal + (1 - tal) * Math.sqrt(Math.max(0, 1 - ut ** 2.6)));
      const s = Math.sin(A), c = Math.max(0, Math.cos(A)), em = st(0.12, 0.03, zz) * st(-0.03, 0.02, zz);   // en el empeine la sección es más puntuda; adelante y atrás, más llena
      return V(tuerce(zz, lado) + w * Math.sign(s) * Math.abs(s) ** mez(0.86, 1.1, em), top + h * c ** mez(0.72, 0.95, em), zz);
    };
    const p = q(z, a); if (!out) return p;
    const e = 0.02, dz = 0.002, n = q(cl(z + dz, ZT, ZP - 0.001), a).sub(q(cl(z - dz, ZT + 0.001, ZP), a)).cross(q(cl(z, ZT + 0.002, ZP - 0.002), Math.min(1.57, a + e)).sub(q(cl(z, ZT + 0.002, ZP - 0.002), Math.max(-1.57, a - e))));
    if (n.lengthSq() < 1e-14) n.set(0, 0, z > 0 ? 1 : -1); n.normalize();
    return p.addScaledVector(n, out);
  };
  /* pieza cosida encima: `f(u, v)` da [z, a]; el canto se hunde en la horma */
  const parche = (f, nu, nv, th, bordes = [1, 1, 1, 1]) => malla(nu, nv, (u, v) => {
    const e = Math.min(bordes[0] ? u * nu : 9, bordes[1] ? (1 - u) * nu : 9, bordes[2] ? v * nv : 9, bordes[3] ? (1 - v) * nv : 9), [z, a] = f(u, v);
    return P(z, a, e < 0.5 ? -0.001 : th * (e < 1.5 ? 0.92 : 1));
  });
  const linea = (f, n, r, out) => tubo(Array.from({ length: n + 1 }, (_, k) => { const [z, a] = f(k / n); return P(z, a, out); }), r, n * 2, 4);
  return { P, parche, linea, top };
}
/* contorno de la suela a la altura v (0 piso, 1 arriba) */
function suela(kind, lado) {
  const h = SUELA[kind], y0 = PISO[kind], NA = 72, prof = kind === 'platform' ? [0, 0.04, 0.12, 0.13, 0.3, 0.31, 0.5, 0.51, 0.7, 0.71, 0.9, 0.96, 1] : kind === 'boot' ? [0, 0.12, 0.13, 0.62, 0.63, 0.92, 1] : [0, 0.12, 0.4, 0.42, 0.6, 0.62, 0.9, 1];
  const anillo = (v, a) => {
    const c = Math.cos(a), s = Math.sin(a), z = 0.06 + Math.sign(c) * Math.abs(c) ** 0.92 * 0.137;
    const tacoZ = st(0.0, -0.012, z), punta = st(0.085, 0.2, z) * (kind === 'platform' ? 0.024 : 0.012);
    // el piso: la punta se levanta y entre el taco y la planta queda el arco
    const arco = kind === 'sneaker' ? 0 : (kind === 'boot' ? 0.013 : 0.02) * (1 - tacoZ) * st(0.075, 0.03, z);
    const y = mez(y0 + punta + arco, y0 + h, v), orilla = v <= 0 ? 0.0035 : v >= 1 ? 0.0025 : 0;
    let g = 1.13 - (kind === 'platform' ? 0.04 * v : 0);
    let gr = 0;
    if (kind === 'platform') gr = -0.0022 * (Math.floor(prof.findIndex(q => q >= v - 1e-6) / 2) % 2 ? 1 : 0) * (v > 0.05 && v < 0.95 ? 1 : 0);
    if (kind === 'boot' && v < 0.13 && v > 0) gr = 0.0028 * (Math.cos(a * 34) > 0 ? 0 : -1);   // dientes de la suela
    if (kind === 'boot' && v < 0.63 && v > 0.12) gr = -0.0025;
    if (kind === 'sneaker' && v > 0.41 && v < 0.61) gr = -0.0014;
    const zz = cl(z, ZT - 0.007, ZP + 0.008), w = Math.max(0, ancho(zz) * g - orilla + gr), sx = Math.sign(s) * Math.abs(s) ** 0.92;
    return V(tuerce(zz, lado) + sx * w, y, 0.06 + (z - 0.06) * (1 + (gr - orilla) / 0.137));
  };
  const lados = malla(prof.length - 1, NA, (u, v) => anillo(prof[Math.round(u * (prof.length - 1))], v * Math.PI * 2), true);
  const tapa = (v, inv) => malla(1, NA, (u, k) => { const p = anillo(v, k * Math.PI * 2); return u ? p : V(tuerce(p.z, lado), p.y, p.z); }, inv);
  return { geo: junta([lados, tapa(0, true), tapa(1, false)]), anillo };
}
/* cordones cruzados entre los ojetes y una rosa arriba */
function amarra(H, filas, a0, r = 0.0031, rosa = true) {
  const L = [], O = [];
  filas.forEach((z, k) => {
    for (const s of [-1, 1]) O.push(pone(new THREE.TorusGeometry(0.0042, 0.0014, 5, 10), H.P(z, s * a0, 0.0042).toArray(), [-1.1, s * a0 * 0.8, 0]));
    if (k < filas.length - 1) for (const s of [-1, 1]) L.push(tubo([H.P(z, s * a0, 0.002), H.P(mez(z, filas[k + 1], 0.25), s * a0 * 0.55, 0.0065), H.P(mez(z, filas[k + 1], 0.5), 0, 0.0065 + (s > 0 ? 0.0035 : 0)), H.P(mez(z, filas[k + 1], 0.75), -s * a0 * 0.55, 0.0065), H.P(filas[k + 1], -s * a0, 0.002)], r, 10, 5));
    else L.push(tubo([H.P(z, -a0, 0.002), H.P(z, 0, 0.007), H.P(z, a0, 0.002)], r, 6, 5));
  });
  if (rosa) {
    const z = filas[filas.length - 1], c = H.P(z, 0, 0.009);
    L.push(pone(new THREE.SphereGeometry(r * 1.7, 8, 6), c.toArray(), [0, 0, 0], [1.2, 0.9, 0.9]));
    for (const s of [-1, 1]) {
      L.push(tubo([c, c.clone().add(V(s * 0.018, 0.006, 0.006)), c.clone().add(V(s * 0.031, -0.003, 0.011)), c.clone().add(V(s * 0.02, -0.007, 0.012)), c], r * 0.8, 14, 5));
      L.push(tubo([c, c.clone().add(V(s * 0.011, -0.006, 0.014)), c.clone().add(V(s * 0.017, -0.023, 0.02))], r * 0.8, 6, 5));
    }
  }
  return [L, O];
}
/* el zapato completo por materiales: cuero, forro, suela, vira (el vivo), goma, metal, cordon, hilo */
export function zapato(kind, tipo, lado) {
  const H = horma(kind, lado), S = suela(kind, lado), M = { cuero: [], forro: [], suela: [S.geo], vira: [], goma: [], metal: [], cordon: [], hilo: [], correa: [] };
  M.cuero.push(malla(28, 20, (u, v) => H.P(mez(ZT, ZP, (1 - Math.cos(u * Math.PI)) / 2), (v - 0.5) * Math.PI)));
  const aro = (y, esc, r) => { const p = []; for (let k = 0; k < 56; k++) { const q = S.anillo(y, k / 56 * Math.PI * 2), c = tuerce(q.z, lado); p.push(V(c + (q.x - c) * esc, q.y, 0.06 + (q.z - 0.06) * (1 + (esc - 1) * 0.6))); } return tubo(p, r, 112, 5, true); };
  const cordonEn = (f, n = 14, r = 0.0011, out = 0.0036) => M.hilo.push(H.linea(f, n, r, out));
  if (kind === 'boot') {
    M.vira.push(aro(1, 1.0, 0.0042)); M.hilo.push(aro(1, 0.985, 0.0016).translate(0, 0.0028, 0));
    if (tipo !== 'chelsea') {   // bototo: puntera, talonera, ojeteras con cordones y lengüeta
      M.cuero.push(H.parche((u, v) => { const a = (v - 0.5) * 3.1; return [mez(0.128 + 0.014 * Math.cos(a), ZP, 1 - (1 - u) ** 2), a]; }, 11, 20, 0.0034, [1, 0, 0, 0]));
      cordonEn(u => { const a = (u - 0.5) * 3; return [0.133 + 0.014 * Math.cos(a), a]; }, 18, 0.0012, 0.0036); cordonEn(u => { const a = (u - 0.5) * 3; return [0.138 + 0.014 * Math.cos(a), a]; }, 18, 0.0012, 0.0036);
      for (const s of [-1, 1]) {
        M.cuero.push(H.parche((u, v) => [mez(-0.0705, mez(-0.034, -0.006, v), u), s * mez(0.62, 1.54, v)], 6, 7, s > 0 ? 0.003 : 0.003, [0, 1, 1, 0]));
        const oj = (u, v) => [mez(0.004, mez(0.118, 0.098, v), u), s * mez(mez(0.3, 0.5, u), mez(1.0, 1.2, st(0.5, 0, u)), v)];
        M.cuero.push(H.parche(oj, 10, 5, 0.0036)); cordonEn(u => [mez(0.006, 0.1, u), s * mez(mez(0.3, 0.5, u), mez(1.0, 1.2, st(0.5, 0, u)), 0.9)], 10, 0.0012, 0.0038);
      }
      M.forro.push(H.parche((u, v) => [mez(0.0, 0.118, u), (v - 0.5) * mez(0.9, 1.1, u)], 8, 6, 0.0016));
      const [L, O] = amarra(H, [0.106, 0.086, 0.066, 0.046, 0.026], 0.62, 0.0032, false); M.cordon.push(...L); M.metal.push(...O);
    } else {   // botín: una costura limpia que separa la caña del empeine
      for (const s of [-1, 1]) cordonEn(u => [mez(0.052, -0.055, u), s * mez(0.12, 1.5, u ** 0.8)], 12, 0.0013, 0.0008);
      cordonEn(u => { const a = (u - 0.5) * 3; return [0.128 + 0.01 * Math.cos(a), a]; }, 18, 0.0012, 0.0006);
    }
  } else if (kind === 'sneaker') {
    M.vira.push(aro(0.5, 1.012, 0.0042)); M.hilo.push(aro(1, 0.985, 0.0014).translate(0, 0.002, 0));
    M.goma.push(H.parche((u, v) => { const a = (v - 0.5) * 3.13; return [mez(0.132 + 0.02 * Math.cos(a), ZP, 1 - (1 - u) ** 2), a]; }, 11, 20, 0.0036, [1, 0, 0, 0]));   // puntera de goma
    cordonEn(u => { const a = (u - 0.5) * 3; return [0.1285 + 0.02 * Math.cos(a), a]; }, 18, 0.0011, 0.001);
    for (const s of [-1, 1]) {
      const oj = (u, v) => [mez(0.022, mez(0.124, 0.1, v), u), s * mez(0.34, mez(0.86, 0.98, u), v)];
      M.cuero.push(H.parche(oj, 9, 4, 0.003)); cordonEn(u => [mez(0.022, 0.106, u), s * mez(0.8, 0.92, u)], 10, 0.0011, 0.0032);
      if (tipo === 'sneaker') M.goma.push(H.parche((u, v) => { const t = mez(1.42, 0.82, u); return [mez(0.075, 0.0, u) + (v - 0.5) * mez(0.026, 0.012, u) - 0.02 * Math.sin(u * 3.1), s * t]; }, 10, 3, 0.0022));   // la franja del costado
      M.vira.push(H.parche((u, v) => [mez(-0.0708, -0.052, u), s * mez(0.3, 1.5, v)], 3, 6, 0.0026, [0, 1, 1, 0]));   // el parche del talón
    }
    M.forro.push(H.parche((u, v) => [mez(0.004, 0.12, u), (v - 0.5) * 0.9], 8, 6, 0.0014));
    const [L, O] = amarra(H, [0.11, 0.094, 0.078, 0.062, 0.046, 0.032].slice(0, tipo === 'hightops' ? 6 : 6), 0.52, 0.0036, tipo === 'sneaker'); M.cordon.push(...L); M.metal.push(...O);
    if (tipo === 'sneaker') {   // cuello acolchado y lengüeta que asoma
      const y = H.top, bo = []; for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, c = Math.cos(a), q = V(Math.sin(a) * 0.0415, 0, -0.012 + c * 0.05); bo.push(V(q.x + tuerce(q.z, lado), y + mez(0.076, 0.093, c < 0 ? c * c : c * c * 0.75), q.z)); }
      M.forro.push(tubo(bo, 0.0062, 56, 7, true));
      M.cuero.push(malla(6, 6, (u, v) => V((v - 0.5) * mez(0.04, 0.046, u) + tuerce(0.03, lado), y + mez(0.084, 0.113, u) - 0.006 * (2 * v - 1) ** 2, mez(0.045, 0.037, u) - 0.012 * (2 * v - 1) ** 2)), malla(6, 6, (u, v) => V((v - 0.5) * mez(0.04, 0.046, u) + tuerce(0.03, lado), y + mez(0.084, 0.1135, u) - 0.006 * (2 * v - 1) ** 2, mez(0.041, 0.033, u) - 0.012 * (2 * v - 1) ** 2), true));
    }
  } else {   // plataforma: pala con ribete y correas con hebilla
    M.vira.push(aro(1, 1.0, 0.0042)); M.hilo.push(aro(1, 0.985, 0.0016).translate(0, 0.0028, 0));
    const mo = u => { const t = (u - 0.5) * 2, a = t * 1.05; return [mez(0.158, 0.062, Math.abs(t) ** 2.2), a]; };
    M.correa.push(H.linea(mo, 22, 0.0028, 0.0012));   // el ribete de la pala
    for (const s of [-1, 1]) M.cuero.push(H.parche((u, v) => [mez(-0.0705, mez(-0.03, -0.01, v), u), s * mez(0.55, 1.54, v)], 6, 7, 0.003, [0, 1, 1, 0]));
    const correa = z0 => {
      M.correa.push(H.parche((u, v) => [z0 + (v - 0.5) * 0.017 + 0.012 * Math.abs(u - 0.5), (u - 0.5) * 3.0], 20, 3, 0.0042, [0, 0, 1, 1]));
      const a = lado * 0.85, p = H.P(z0 + 0.004, a, 0.0062), n = H.P(z0 + 0.004, a, 0.02).sub(p).normalize(), t = H.P(z0 + 0.004, a + 0.12, 0.0062).sub(p).normalize();
      M.metal.push(hebilla(0.022, 0.026, 0.0021).applyMatrix4(new THREE.Matrix4().makeBasis(t, V().crossVectors(n, t), n).setPosition(p)));
      for (const da of [0.3, 0.45]) M.metal.push(pone(new THREE.SphereGeometry(0.0017, 6, 4), H.P(z0 + 0.004, a + lado * da * 0.8, 0.0044).toArray()));
    };
    if (tipo === 'platform') { correa(0.05); correa(0.018); const bo = []; for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, c = Math.cos(a); bo.push(V(Math.sin(a) * 0.041 + tuerce(-0.01, lado), H.top + 0.088 + 0.006 * c * c, -0.012 + c * 0.047)); } M.correa.push(tubo(bo, 0.0055, 56, 7, true)); }
    else { M.cuero.push(H.parche((u, v) => { const a = (v - 0.5) * 3.1; return [mez(0.135 + 0.014 * Math.cos(a), ZP, 1 - (1 - u) ** 2), a]; }, 11, 20, 0.0032, [1, 0, 0, 0])); correa(0.03); }
  }
  const R = {}; for (const k in M) { const g = junta(M[k]); if (g) R[k] = g; } return R;
}

/* ---------- oreja: contorno con lóbulo, hélice enrollada y el hueco (mira hacia +x) ---------- */
export function oreja() {
  return malla(11, 30, (u, v) => {
    const a = v * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);   // a = 0 arriba
    const R = 0.0285 * (1 - 0.12 * c) , y = c * R * (c > 0 ? 1.02 : 1.08), z = s * R * mez(0.68, 0.46, st(0.2, -1, c)) - 0.002 * c;
    const r = u, hel = Math.exp(-((r - 0.84) ** 2) / 0.008) * st(-0.85, -0.2, c + (s > 0 ? 0.35 : 0)), anti = Math.exp(-((r - 0.52) ** 2) / 0.012) * st(0.3, -0.5, s) * 0.8, con = Math.exp(-((r) ** 2) / 0.09);
    const x = 0.0072 * (1 - r ** 4) ** 0.5 + 0.0046 * hel + 0.0034 * anti - 0.0068 * con;
    return V(r > 0.995 ? -0.002 : x, y * r, z * r);
  });
}

/* ---------- guitarra: herrajes. Cada función devuelve { material: geometría } en el espacio de la guitarra (x a lo largo del mástil, z hacia el público) ---------- */
const pastilla = (w, h, d, r) => {   // bloque de cantos redondos
  const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: Math.min(0.0018, d / 3), bevelSize: 0.0014, bevelSegments: 1, curveSegments: 3 });
};
const disco = (r, h, n = 14, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n).rotateX(Math.PI / 2);
const tornillo = (x, y, z, r = 0.0021) => [pone(new THREE.SphereGeometry(r, 7, 2, 0, 7, 0, Math.PI / 2).rotateX(Math.PI / 2), [x, y, z], [0, 0, 0], [1, 1, 0.55])];
export const CUERDA_Y = i => -0.026 + i * 0.0104;
export function herrajes(T, fretX) {
  const M = { metal: [], negro: [], crema: [], perla: [], marco: [], carrete: [], oscuro: [], perilla: [], perillaTapa: [] };
  for (const [kind, x] of T.pickups) {
    if (kind === 'hum') {   // doble bobina: marco con sus tornillos, dos carretes redondos y los polos
      M.marco.push(pone(pastilla(0.05, 0.09, 0.004, 0.006), [x, 0, 0.037]));
      for (const y of [-0.0405, 0.0405]) M.metal.push(...tornillo(x, y, 0.0432, 0.0019));
      for (const s of [-1, 1]) { M.carrete.push(pone(pastilla(0.0145, 0.069, 0.007, 0.0068), [x + s * 0.0092, 0, 0.0415])); for (let k = 0; k < 6; k++) M.metal.push(pone(s < 0 ? disco(0.0028, 0.0024, 10) : disco(0.0024, 0.0018, 6), [x + s * 0.0092, CUERDA_Y(k), 0.0512])); }
    } else { M.crema.push(pone(pastilla(0.0165, 0.074, 0.009, 0.008), [x, 0, 0.0385])); for (let k = 0; k < 6; k++) M.metal.push(pone(disco(0.0026, 0.0026, 10), [x, CUERDA_Y(k), 0.0502])); for (const y of [-0.042, 0.042]) M.metal.push(...tornillo(x, y, 0.0415, 0.0019)); }
  }
  const b = T.bridge;
  if (T.trem) {   // flotante: placa, seis silletas con su tornillo de afinación, los dos pivotes y la palanca
    M.metal.push(pone(pastilla(0.052, 0.084, 0.0035, 0.004), [b - 0.012, 0, 0.0385]));
    for (let k = 0; k < 6; k++) { const y = CUERDA_Y(k); M.metal.push(pone(pastilla(0.02, 0.0086, 0.0095, 0.0016), [b - 0.002, y, 0.0435]), pone(disco(0.0024, 0.013, 8).rotateY(Math.PI / 2), [b - 0.034, y, 0.049])); M.oscuro.push(pone(disco(0.0017, 0.001, 6), [b - 0.004, y, 0.0556])); }
    for (const y of [-0.047, 0.047]) M.metal.push(pone(disco(0.0062, 0.009, 14), [b + 0.016, y, 0.042]));
    M.metal.push(tubo([V(b - 0.02, -0.043, 0.044), V(b - 0.022, -0.05, 0.062), V(b - 0.032, -0.075, 0.071), V(b - 0.066, -0.135, 0.078)], 0.0027, 18, 7)); M.crema.push(pone(new THREE.CapsuleGeometry(0.0045, 0.016, 4, 8), [b - 0.069, -0.141, 0.0785], [0, 0, -0.52]));
  } else {   // puente fijo con silletas, sobre dos postes, y el cordal
    M.metal.push(pone(pastilla(0.0145, 0.086, 0.007, 0.0065), [b, 0, 0.0455]));
    for (let k = 0; k < 6; k++) M.metal.push(pone(new THREE.CylinderGeometry(0.0042, 0.0042, 0.0075, 3).rotateY(Math.PI / 6), [b + (k % 2 ? 0.0012 : -0.0012), CUERDA_Y(k), 0.0546], [0, 0, 0], [1.1, 1, 0.8]));
    for (const y of [-0.038, 0.038]) M.metal.push(pone(disco(0.0066, 0.004, 16), [b, y, 0.0425]), pone(disco(0.0034, 0.002, 6), [b, y, 0.0545]));
  }
  if (T.tail !== undefined) { M.metal.push(pone(new THREE.CapsuleGeometry(0.0078, 0.074, 5, 12), [T.tail, 0, 0.049], [0, 0, 0], [1, 1, 0.85])); for (const y of [-0.041, 0.041]) M.metal.push(pone(disco(0.0078, 0.012, 16, 0.0068), [T.tail, y, 0.0455])); for (let k = 0; k < 6; k++) M.oscuro.push(pone(disco(0.0022, 0.001, 8).rotateY(Math.PI / 2), [T.tail + 0.0078, CUERDA_Y(k), 0.049])); }
  const per = new THREE.LatheGeometry([[0, 0.0165], [0.0098, 0.0165], [0.0108, 0.0152], [0.0114, 0.006], [0.0142, 0.0022], [0.0145, 0]].map(q => new THREE.Vector2(...q)), 18).rotateX(Math.PI / 2);   // la perilla con su falda, la tapa y la raya
  T.knobs.forEach(([x, y], k) => { M.perilla.push(pone(per, [x, y, 0.0375])); M.perillaTapa.push(pone(disco(0.0058, 0.0012, 18), [x, y, 0.0542])); M.metal.push(pone(disco(0.0165, 0.0014, 22), [x, y, 0.0382])); const a = 0.7 + k * 1.1; M.oscuro.push(pone(new THREE.BoxGeometry(0.0018, 0.008, 0.001), [x + Math.sin(a) * 0.0058, y + Math.cos(a) * 0.0058, 0.0551], [0, 0, -a])); });
  M.metal.push(pone(disco(0.0088, 0.0022, 20), [T.sw[0], T.sw[1], 0.0392]), pone(disco(0.0052, 0.0055, 6), [T.sw[0], T.sw[1], 0.0415]), pone(new THREE.CylinderGeometry(0.0016, 0.0024, 0.018, 8).rotateX(Math.PI / 2 + 0.35), [T.sw[0], T.sw[1] + 0.003, 0.051])); M.crema.push(pone(new THREE.SphereGeometry(0.0046, 10, 8), [T.sw[0], T.sw[1] + 0.0062, 0.0605], [0.35, 0, 0], [1, 1, 1.35]));
  for (const q of [T.tailBtn, T.hornBtn]) M.metal.push(pone(new THREE.LatheGeometry([[0, 0.008], [0.0068, 0.0076], [0.0072, 0.006], [0.0038, 0.004], [0.0036, -0.006]].map(p => new THREE.Vector2(...p)), 14).rotateX(-Math.PI / 2), [q[0], q[1], -0.032]));   // botones de la correa, por atrás
  const R = {}; for (const k in M) { const g = junta(M[k]); if (g) R[k] = g; } return R;
}
/* mástil: trastes redondeados, marcas (puntos, bloques o rombos), filete y los puntos del canto */
export function mastil(fretX, marca) {
  const M = { traste: [], perla: [], crema: [], oscuro: [] };
  for (let n = 1; n <= 22; n++) { const x = fretX(n); if (x < 0.14) break; M.traste.push(pone(new THREE.CapsuleGeometry(0.0016, 0.0525, 1, 5), [x, 0, 0.0332])); }
  const forma = (h, w) => { const s = new THREE.Shape(); (marca === 'rombo' ? [[-w / 2, 0], [0, -h / 2], [w / 2, 0], [0, h / 2]] : [[-w / 2, -h / 2], [w / 2, -h * 0.42], [w / 2, h * 0.42], [-w / 2, h / 2]]).forEach(([a, b], i) => i ? s.lineTo(a, b) : s.moveTo(a, b)); return new THREE.ShapeGeometry(s); };
  for (const n of [3, 5, 7, 9, 12, 15, 17, 19]) {
    const x = (fretX(n) + fretX(n - 1)) / 2, w = fretX(n - 1) - fretX(n); if (x < 0.15) continue;
    if (marca === 'punto') { for (const y of n === 12 ? [-0.015, 0.015] : [0]) M.perla.push(pone(disco(0.0052, 0.001, 16), [x, y, 0.0329])); }
    else M.perla.push(pone(forma(n === 12 ? 0.044 : 0.034, w * (marca === 'rombo' ? 0.7 : 0.62)), [x, 0, 0.03325]));
    M.oscuro.push(pone(disco(0.0016, 0.001, 8).rotateX(Math.PI / 2), [x, 0.0292, 0.0285]));
  }
  for (const s of [-1, 1]) M.crema.push(pone(new THREE.BoxGeometry(0.77, 0.0022, 0.0072), [0.515, s * 0.0287, 0.0294]));
  M.crema.push(pone(pastilla(0.0052, 0.055, 0.007, 0.0012), [0.9, 0, 0.0285]));
  const R = {}; for (const k in M) { const g = junta(M[k]); if (g) R[k] = g; } return R;
}
/* clavijas: por delante el poste con su tuerca, por atrás la caja con la mariposa; y la tapa del alma */
export function clavijas(T) {
  const M = { metal: [], negro: [] };
  for (const [x, y, s] of T.tuners) {
    M.metal.push(pone(disco(0.0068, 0.003, 6), [x, y * 0.7, 0.0128]), pone(new THREE.LatheGeometry([[0.0036, 0], [0.0036, 0.006], [0.0027, 0.0085], [0.0036, 0.0115], [0.003, 0.0132], [0, 0.0134]].map(q => new THREE.Vector2(...q)), 12).rotateX(Math.PI / 2), [x, y * 0.7, 0.013]));
    M.metal.push(pone(pastilla(0.015, 0.018, 0.009, 0.003), [x, y * 0.8, -0.021]), pone(new THREE.CylinderGeometry(0.0021, 0.0021, 0.02, 8), [x, y + s * 0.008, -0.0165]), pone(new THREE.SphereGeometry(0.0095, 10, 7), [x, y + s * 0.0225, -0.0165], [0, 0, 0], [0.82, 1.05, 0.42]));
  }
  M.negro.push(pone(pastilla(0.026, 0.013, 0.0015, 0.005), [0.024, 0, 0.0105])); M.metal.push(...tornillo(0.015, 0, 0.0132, 0.0016), ...tornillo(0.033, 0, 0.0132, 0.0016));
  const R = {}; for (const k in M) R[k] = junta(M[k]); return R;
}
/* filete: el vivo claro que recorre el borde de la tapa */
export function filete(forma, r = 0.0026) {
  const p = forma.getPoints(12), q = []; for (const a of p) if (!q.length || q[q.length - 1].distanceTo(V(a.x, a.y, 0.0375)) > 0.004) q.push(V(a.x, a.y, 0.0375));
  if (q[0].distanceTo(q[q.length - 1]) < 0.004) q.pop(); const c = new THREE.CurvePath(), n = q.length; for (let i = 0; i < n; i++) c.add(new THREE.LineCurve3(q[i], q[(i + 1) % n]));
  return new THREE.TubeGeometry(c, Math.round(n * 1.5), r, 4, true);
}
/* por dónde va cada cuerda del clavijero: [cuerda, clavija] */
export const reparto = T => (T.tuners.every(t => t[2] > 0) ? [0, 1, 2, 3, 4, 5].map(i => [i, 5 - i]) : [[0, 0], [1, 1], [2, 2], [5, 3], [4, 4], [3, 5]]);
