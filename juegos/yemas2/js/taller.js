// Taller de modelado: junta piezas simples (cajas con bisel, cilindros, tornos,
// caños) en una malla por material y por zona. Las coordenadas de textura salen
// de los metros de cada pieza, así todo tiene el mismo grano.

import * as THREE from 'three';
import { RECETAS } from './texturas.js';

const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _m3 = new THREE.Matrix3();
const _c = new THREE.Color();

class Monton { constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; } }

export class Obra {
  constructor() { this.montones = new Map(); this.pila = []; this.m = new THREE.Matrix4(); this.zona = ''; this.tinte = [1, 1, 1]; this.fino = 1; }
  en(x, y, z, ry = 0, rx = 0, rz = 0) {
    this.pila.push(this.m.clone());
    this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1)));
    return this;
  }
  fuera(n = 1) { while (n--) this.m = this.pila.pop(); return this; }
  color(c) { if (c == null) this.tinte = [1, 1, 1]; else { _c.set(c); this.tinte = [_c.r, _c.g, _c.b]; } return this; }
  monton(mat) { const k = `${mat}|${this.zona}`; let m = this.montones.get(k); if (!m) this.montones.set(k, (m = new Monton())); return m; }
  // Mete vértices locales [x,y,z,nx,ny,nz] con uv por proyección de caja.
  mete(mat, pos, nor, idx, { uv = null, esc = null, tintes = null } = {}) {
    const M = this.monton(mat), base = M.p.length / 3, e = esc || (RECETAS[mat] ? RECETAS[mat].escala : 1);
    _m3.getNormalMatrix(this.m);
    for (let k = 0; k < pos.length; k += 3) {
      const x = pos[k], y = pos[k + 1], z = pos[k + 2], a = Math.abs(nor[k]), b = Math.abs(nor[k + 1]), c = Math.abs(nor[k + 2]);
      _v.set(x, y, z).applyMatrix4(this.m); M.p.push(_v.x, _v.y, _v.z);
      _n.set(nor[k], nor[k + 1], nor[k + 2]).applyMatrix3(_m3).normalize(); M.n.push(_n.x, _n.y, _n.z);
      if (uv) M.u.push(uv[(k / 3) * 2] / e, uv[(k / 3) * 2 + 1] / e);
      else if (b >= a && b >= c) M.u.push(x / e, z / e); else if (a >= c) M.u.push(z / e, y / e); else M.u.push(x / e, y / e);
      if (tintes) M.c.push(tintes[k], tintes[k + 1], tintes[k + 2]); else M.c.push(...this.tinte);
    }
    for (const i of idx) M.i.push(base + i);
  }
  // Cuántos lados lleva una pieza redonda: en calidad baja, menos.
  vueltas(n) { return n > 8 ? Math.max(8, Math.round(n * this.fino)) : n; }
  geo(mat, g, op) {
    const i = g.index ? Array.from(g.index.array) : Array.from({ length: g.attributes.position.count }, (_, k) => k);
    this.mete(mat, g.attributes.position.array, g.attributes.normal.array, i, op); g.dispose(); return this;
  }
  // Caja centrada en (x,z) y apoyada en y, con bisel b.
  caja(mat, x, y, z, w, h, d, b = 0.012, op) {
    const X = w / 2, Y = h / 2, Z = d / 2, p = [], n = [], i = []; b = Math.min(b, X * 0.9, Y * 0.9, Z * 0.9);
    const cara = (v, nn) => { const k = p.length / 3; for (const q of v) { p.push(x + q[0], y + Y + q[1], z + q[2]); n.push(...nn); } i.push(k, k + 1, k + 2); if (v.length > 3) i.push(k, k + 2, k + 3); };
    const x1 = X - b, y1 = Y - b, z1 = Z - b, r = Math.SQRT1_2;
    cara([[X, -y1, z1], [X, -y1, -z1], [X, y1, -z1], [X, y1, z1]], [1, 0, 0]); cara([[-X, -y1, -z1], [-X, -y1, z1], [-X, y1, z1], [-X, y1, -z1]], [-1, 0, 0]);
    cara([[-x1, Y, z1], [x1, Y, z1], [x1, Y, -z1], [-x1, Y, -z1]], [0, 1, 0]); cara([[-x1, -Y, -z1], [x1, -Y, -z1], [x1, -Y, z1], [-x1, -Y, z1]], [0, -1, 0]);
    cara([[-x1, -y1, Z], [x1, -y1, Z], [x1, y1, Z], [-x1, y1, Z]], [0, 0, 1]); cara([[x1, -y1, -Z], [-x1, -y1, -Z], [-x1, y1, -Z], [x1, y1, -Z]], [0, 0, -1]);
    if (b > 0.001) {
      for (const s of [1, -1]) for (const t of [1, -1]) {
        const o = v => (s * t > 0 ? v : v.slice().reverse());
        cara(o([[s * X, t * y1, z1], [s * X, t * y1, -z1], [s * x1, t * Y, -z1], [s * x1, t * Y, z1]]), [s * r, t * r, 0]);
        cara(o([[-x1, s * y1, t * Z], [x1, s * y1, t * Z], [x1, s * Y, t * z1], [-x1, s * Y, t * z1]]), [0, s * r, t * r]);
        cara(o([[s * x1, -y1, t * Z], [s * X, -y1, t * z1], [s * X, y1, t * z1], [s * x1, y1, t * Z]]), [s * r, 0, t * r]);
        for (const q of [1, -1]) { const v = [[s * X, q * y1, t * z1], [s * x1, q * Y, t * z1], [s * x1, q * y1, t * Z]]; cara(s * t * q > 0 ? v : v.reverse(), [s * 0.577, q * 0.577, t * 0.577]); }
      }
    }
    this.mete(mat, p, n, i, op); return this;
  }
  // Cilindro (o cono) apoyado en y; eje 'x' | 'y' | 'z' centrado en el punto si no es 'y'.
  cil(mat, x, y, z, r, h, { r2 = r, lados = 18, eje = 'y', tapas = true, op } = {}) {
    const g = new THREE.CylinderGeometry(r2, r, h, this.vueltas(lados), 1, !tapas);
    if (eje === 'x') g.rotateZ(-Math.PI / 2); else if (eje === 'z') g.rotateX(Math.PI / 2);
    g.translate(x, eje === 'y' ? y + h / 2 : y, z);
    const uv = []; const P = g.attributes.position, N = g.attributes.normal;
    for (let k = 0; k < P.count; k++) { // el manto se desenrolla en metros
      const u = g.attributes.uv.getX(k), v = g.attributes.uv.getY(k), ta = eje === 'y' ? N.getY(k) : eje === 'x' ? N.getX(k) : N.getZ(k);
      if (Math.abs(ta) > 0.95) uv.push(u * 2 * r, v * 2 * r); else uv.push(u * 6.283 * Math.max(r, r2), v * h);
    }
    return this.geo(mat, g, { uv, ...op });
  }
  torno(mat, x, y, z, perfil, lados = 24, op) {
    const g = new THREE.LatheGeometry(perfil.map(q => new THREE.Vector2(q[0], q[1])), this.vueltas(lados)); g.translate(x, y, z);
    const R = Math.max(...perfil.map(q => q[0])), H = Math.abs(perfil[perfil.length - 1][1] - perfil[0][1]) + R, uv = [];
    for (let k = 0; k < g.attributes.uv.count; k++) uv.push(g.attributes.uv.getX(k) * 6.283 * R, g.attributes.uv.getY(k) * H);
    return this.geo(mat, g, { uv, ...op });
  }
  esfera(mat, x, y, z, r, { ry = r, rz = r, lados = 20, op } = {}) {
    lados = this.vueltas(lados);
    const g = new THREE.SphereGeometry(1, lados, Math.ceil(lados * 0.7)); g.scale(r, ry, rz); g.computeVertexNormals(); g.translate(x, y, z); return this.geo(mat, g, op);
  }
  cano(mat, puntos, r, { lados = 8, tramos = 0, cierra = false, recto = false } = {}) {
    const P = puntos.map(q => new THREE.Vector3(...q)); lados = Math.min(lados, this.vueltas(lados));
    let c;
    if (recto) { c = new THREE.CurvePath(); for (let k = 1; k < P.length; k++) c.add(new THREE.LineCurve3(P[k - 1], P[k])); } else c = new THREE.CatmullRomCurve3(P, cierra, 'catmullrom', 0.3);
    const largo = c.getLength(), g = new THREE.TubeGeometry(c, tramos || Math.max(4, Math.min(80, Math.ceil(largo / 0.18))), r, lados, cierra), uv = [];
    for (let k = 0; k < g.attributes.uv.count; k++) uv.push(g.attributes.uv.getY(k) * 6.283 * r, g.attributes.uv.getX(k) * largo);
    return this.geo(mat, g, { uv });
  }
  aro(mat, x, y, z, R, r, { eje = 'y', lados = 24, arco = Math.PI * 2 } = {}) {
    const g = new THREE.TorusGeometry(R, r, this.fino < 1 ? 6 : 8, this.vueltas(lados), arco); if (eje === 'y') g.rotateX(Math.PI / 2); else if (eje === 'x') g.rotateY(Math.PI / 2); g.translate(x, y, z); return this.geo(mat, g);
  }
  plano(mat, x, y, z, w, h, { giro = 0, acostado = false, op } = {}) {
    const g = new THREE.PlaneGeometry(w, h); if (acostado) g.rotateX(-Math.PI / 2); g.rotateY(giro * Math.PI / 2); g.translate(x, y, z); return this.geo(mat, g, op);
  }
  // Devuelve [{mat, zona, geo}]
  cierra() {
    const sal = [];
    for (const [k, M] of this.montones) {
      if (!M.i.length) continue;
      const g = new THREE.BufferGeometry(), [mat, zona] = k.split('|');
      g.setAttribute('position', new THREE.Float32BufferAttribute(M.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(M.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(M.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(M.c, 3)); g.setIndex(M.i);
      sal.push({ mat, zona, geo: g });
    }
    this.montones.clear(); return sal;
  }
}
