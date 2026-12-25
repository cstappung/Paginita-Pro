// Luz horneada: una rejilla 3D de lo que llega a cada punto del mapa (color y
// de dónde viene), calculada al cargar con rayos desde cada lámpara. Un solo
// muestreo por píxel ilumina muros, huevos y armas por igual, con decenas de
// lámparas y sin luces que atraviesen paredes. Dos juegos: lo que alumbra
// siempre y lo que espera la palanca de la luz.

import * as THREE from 'three';
import { Solidos } from './fisica.js';
import { LIMITES, zonaDe, ZONAS } from './mapa.js';

const PASO = 0.7, PASOY = 0.72, ALTO = 9;
export const uniLuz = {
  uLuz: { value: null }, uLuzDir: { value: null }, uLuzMin: { value: new THREE.Vector3() }, uLuzTam: { value: new THREE.Vector3(1, 1, 1) },
  uTiembla: { value: 1 }, uBrillo: { value: 2.4 }, uAlba: { value: 0 },
};

const VERT_P = 'varying vec3 vLuzPos;\n';
const VERT = `
  vec4 luzP = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
    luzP = instanceMatrix * luzP;
  #endif
  vLuzPos = (modelMatrix * luzP).xyz;`;
const FRAG_P = `
precision highp sampler3D;
varying vec3 vLuzPos; uniform sampler3D uLuz, uLuzDir; uniform vec3 uLuzMin, uLuzTam; uniform float uTiembla, uBrillo, uAlba;
`;
const FRAG = `
#if defined( RE_IndirectDiffuse )
{
  vec3 luzN = inverseTransformDirection(normal, viewMatrix), luzG = inverseTransformDirection(nonPerturbedNormal, viewMatrix);
  vec3 luzU = (vLuzPos + luzG * .36 - uLuzMin) / uLuzTam;
  vec4 luzC = texture(uLuz, luzU); vec4 luzD = texture(uLuzDir, luzU);
  vec3 luzE = luzC.rgb * mix(1., uTiembla, luzC.a) * uBrillo + vec3(.085,.098,.125);
  // Fuera de la rejilla no hay nada horneado: solo la noche, no el último valor estirado.
  vec3 luzA = max(abs(luzU - .5) - .5, 0.) * uLuzTam; float luzQ = 1. - exp(-dot(luzA, luzA) * .11);
  luzE = mix(luzE, vec3(.18,.25,.38) * uBrillo + vec3(.085,.098,.125), luzQ); luzD = mix(luzD, vec4(0., .25, 0., 1.), luzQ);
  luzE += vec3(1.5,.72,.36) * uAlba * (.25 + luzD.w * 5.);
  float luzL = length(luzD.xyz), luzK = clamp(luzL, 0., 1.); vec3 luzV = luzD.xyz / max(luzL, .001);
  float luzNL = dot(luzN, luzV);
  irradiance += luzE * (luzK * max(luzNL, 0.) * 1.25 + (1. - luzK) * .5 + .09);
  iblIrradiance = vec3(0.);
  #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
    radiance *= dot(luzE, vec3(.3, .55, .15)) * .55 + .012;
    radiance *= mix(vec3(1.), luzE / max(max(luzE.r, max(luzE.g, luzE.b)), .001), .6);
  #endif
  #ifdef STANDARD
    if (luzNL > 0.) {
      vec3 luzVista = normalize((viewMatrix * vec4(luzV, 0.)).xyz);
      reflectedLight.directSpecular += luzE * luzK * luzNL * min(BRDF_GGX(luzVista, geometryViewDir, geometryNormal, material), vec3(12.));
    }
  #endif
}
#endif`;

// Engancha la luz horneada a cualquier MeshStandardMaterial.
export function conLuz(mat, extra = null) {
  mat.onBeforeCompile = (s, r) => {
    Object.assign(s.uniforms, uniLuz);
    s.vertexShader = VERT_P + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n${VERT}`);
    s.fragmentShader = FRAG_P + s.fragmentShader.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>\n${FRAG}`);
    if (extra) extra(s, r);
  };
  const clave = extra ? extra.clave || extra.toString() : '';
  mat.customProgramCacheKey = () => `luz${clave}`;
  return mat;
}

const suave = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export class Luz {
  constructor(cajas) {
    this.min = [LIMITES.x0 - 3, -0.1, LIMITES.z0 - 3];
    this.nx = Math.ceil((LIMITES.x1 - LIMITES.x0 + 6) / PASO); this.ny = Math.ceil(ALTO / PASOY); this.nz = Math.ceil((LIMITES.z1 - LIMITES.z0 + 6) / PASO);
    this.n = this.nx * this.ny * this.nz;
    this.sol = new Solidos(cajas.filter(c => !c.soloJugador && !c.vidrio && !c.puerta && c.cosa !== 'tanque'));
    this.capas = [0, 1].map(() => ({ c: new Float32Array(this.n * 3), d: new Float32Array(this.n * 3), t: new Float32Array(this.n) }));
    this.cielo = new Float32Array(this.n); this.dentro = new Uint8Array(this.n);
    this.color = new Uint16Array(this.n * 4); this.dir = new Uint16Array(this.n * 4);
    this.fc = new Float32Array(this.n * 4); this.fd = new Float32Array(this.n * 4);
    this.energia = -1;
    const tex = datos => {
      const t = new THREE.Data3DTexture(datos, this.nx, this.ny, this.nz);
      t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; return t;
    };
    this.texC = tex(this.color); this.texD = tex(this.dir);
    uniLuz.uLuz.value = this.texC; uniLuz.uLuzDir.value = this.texD;
    uniLuz.uLuzMin.value.set(...this.min); uniLuz.uLuzTam.value.set(this.nx * PASO, this.ny * PASOY, this.nz * PASO);
  }
  i(x, y, z) { return x + this.nx * (y + this.ny * z); }
  px(x) { return this.min[0] + (x + 0.5) * PASO; } py(y) { return this.min[1] + (y + 0.5) * PASOY; } pz(z) { return this.min[2] + (z + 0.5) * PASO; }

  // Generador: cada paso devuelve el avance (0..1), para no congelar la página.
  *hornea(lamparas) {
    const { nx, ny, nz, sol } = this;
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const X = this.px(x), Y = this.py(y), Z = this.pz(z); let d = 0;
      for (const c of sol.cerca(X, Z, X, Z, [])) if (X > c.x0 && X < c.x1 && Y > c.y0 && Y < c.y1 && Z > c.z0 && Z < c.z1) { d = 1; break; }
      this.dentro[this.i(x, y, z)] = d;
    }
    yield 0.05;
    let hecho = 0;
    for (const l of lamparas) {
      const K = this.capas[l.energia ? 1 : 0], R = l.alcance, c = new THREE.Color(l.color);
      const x0 = Math.max(0, Math.floor((l.x - R - this.min[0]) / PASO)), x1 = Math.min(nx - 1, Math.ceil((l.x + R - this.min[0]) / PASO));
      const z0 = Math.max(0, Math.floor((l.z - R - this.min[2]) / PASO)), z1 = Math.min(nz - 1, Math.ceil((l.z + R - this.min[2]) / PASO));
      const cono = l.dir && new THREE.Vector3(...l.dir).normalize();
      for (let z = z0; z <= z1; z++) for (let y = 0; y < ny; y++) for (let x = x0; x <= x1; x++) {
        const i = this.i(x, y, z); if (this.dentro[i]) continue;
        const X = this.px(x), Y = this.py(y), Z = this.pz(z), dx = l.x - X, dy = l.y - Y, dz = l.z - Z, q = dx * dx + dy * dy + dz * dz;
        if (q > R * R) continue;
        const D = Math.sqrt(q); let v = Math.max(0, 1 - (q / (R * R)) ** 2) ** 2 / (q + 0.35) * l.fuerza;
        if (l.tipo === 'campana') v *= 0.05 + 0.95 * suave((dy / D + 0.12) / 0.55);
        if (cono) v *= 0.02 + 0.98 * suave(((-dx * cono.x - dy * cono.y - dz * cono.z) / D - 0.55) / 0.35);
        if (v < 0.004 || !sol.ve(l.x, l.y, l.z, X, Y, Z)) continue;
        K.c[i * 3] += c.r * v; K.c[i * 3 + 1] += c.g * v; K.c[i * 3 + 2] += c.b * v;
        const m = (c.r * 0.3 + c.g * 0.55 + c.b * 0.15) * v / Math.max(D, 0.01);
        K.d[i * 3] += dx * m; K.d[i * 3 + 1] += dy * m; K.d[i * 3 + 2] += dz * m;
        if (l.tiembla) K.t[i] += m * D;
      }
      yield 0.05 + 0.5 * (++hecho / lamparas.length);
    }
    // Cielo: cuánto se ve desde cada punto (luna y resplandor de la ciudad).
    const rayos = [[0, 1, 0], [0.55, 0.8, 0.2], [-0.5, 0.8, 0.35], [0.15, 0.75, -0.6], [-0.35, 0.7, -0.6], [0.5, 0.6, -0.6]].map(v => new THREE.Vector3(...v).normalize());
    const o = new THREE.Vector3();
    for (let z = 0; z < nz; z++) {
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
        const i = this.i(x, y, z); if (this.dentro[i]) continue;
        o.set(this.px(x), this.py(y), this.pz(z)); const zona = ZONAS[zonaDe(o.x, o.z)];
        if (zona && !zona.cielo && zona !== ZONAS.incubadora) continue;
        let s = 0; for (const r of rayos) if (sol.rayo(o, r, 30) >= 29.9) s++; this.cielo[i] = s / rayos.length;
      }
      if (z % 8 === 0) yield 0.55 + 0.2 * (z / nz);
    }
    const noche = [0.18, 0.25, 0.38];
    for (let i = 0; i < this.n; i++) { const s = this.cielo[i]; if (!s) continue; const K = this.capas[0]; for (let k = 0; k < 3; k++) K.c[i * 3 + k] += noche[k] * s; K.d[i * 3 + 1] += 0.03 * s; }
    // Rebote: lo que llega se reparte entre celdas vecinas que se ven.
    const pasa = new Uint8Array(this.n), dx = [1, 0, 0], dy = [0, 1, 0], dz = [0, 0, 1];
    for (let z = 0; z < nz; z++) {
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
        const i = this.i(x, y, z); if (this.dentro[i]) continue;
        for (let k = 0; k < 3; k++) {
          const a = x + dx[k], b = y + dy[k], c = z + dz[k]; if (a >= nx || b >= ny || c >= nz || this.dentro[this.i(a, b, c)]) continue;
          if (sol.ve(this.px(x), this.py(y), this.pz(z), this.px(a), this.py(b), this.pz(c))) pasa[i] |= 1 << k;
        }
      }
      if (z % 12 === 0) yield 0.75 + 0.1 * (z / nz);
    }
    const salto = [1, nx, nx * ny];
    for (const K of this.capas) {
      let a = Float32Array.from(K.c, v => Math.min(v, 6) * 0.42), b = new Float32Array(a.length); const suma = new Float32Array(a.length);
      for (let v = 0; v < 14; v++) {
        b.fill(0); const cu = new Float32Array(this.n).fill(1);
        for (let i = 0; i < this.n; i++) { if (this.dentro[i]) continue; for (let c = 0; c < 3; c++) b[i * 3 + c] += a[i * 3 + c]; const p = pasa[i]; if (!p) continue;
          for (let k = 0; k < 3; k++) if (p >> k & 1) { const j = i + salto[k]; cu[i]++; cu[j]++; for (let c = 0; c < 3; c++) { b[i * 3 + c] += a[j * 3 + c]; b[j * 3 + c] += a[i * 3 + c]; } } }
        for (let i = 0; i < this.n; i++) { const f = 0.985 / cu[i]; for (let c = 0; c < 3; c++) { const u = i * 3 + c; b[u] *= f; } }
        [a, b] = [b, a]; if (v % 4 === 3) yield 0.86 + 0.01 * v;
      }
      for (let i = 0; i < suma.length; i++) suma[i] = a[i];
      for (let i = 0; i < this.n; i++) for (let c = 0; c < 3; c++) K.c[i * 3 + c] += suma[i * 3 + c];
      // Las celdas dentro de un muro copian a sus vecinas para que no asome negro.
      for (let v = 0; v < 2; v++) {
        const lleno = v ? this._ll : (this._ll = Uint8Array.from(this.dentro, q => (q ? 0 : 1))), nuevo = [];
        for (let i = 0; i < this.n; i++) if (!lleno[i]) {
          let c = 0; const s = [0, 0, 0, 0, 0, 0, 0];
          for (const k of salto) for (const j of [i - k, i + k]) if (j >= 0 && j < this.n && lleno[j]) { c++; for (let q = 0; q < 3; q++) { s[q] += K.c[j * 3 + q]; s[q + 3] += K.d[j * 3 + q]; } s[6] += K.t[j]; }
          if (c) { for (let q = 0; q < 3; q++) { K.c[i * 3 + q] = s[q] / c; K.d[i * 3 + q] = s[q + 3] / c; } K.t[i] = s[6] / c; nuevo.push(i); }
        }
        for (const i of nuevo) lleno[i] = 1;
      }
    }
    this.mezcla(0); yield 1;
  }

  // e: 0 sin luz, 1 con la palanca arriba.
  mezcla(e) {
    if (e === this.energia) return; this.energia = e;
    const [A, B] = this.capas, H = THREE.DataUtils.toHalfFloat;
    for (let i = 0; i < this.n; i++) {
      const r = A.c[i * 3] + B.c[i * 3] * e, g = A.c[i * 3 + 1] + B.c[i * 3 + 1] * e, b = A.c[i * 3 + 2] + B.c[i * 3 + 2] * e, l = r * 0.3 + g * 0.55 + b * 0.15 + 1e-4;
      const j = i * 4, f = this.fc, d = this.fd;
      f[j] = r; f[j + 1] = g; f[j + 2] = b; f[j + 3] = Math.min(1, (A.t[i] + B.t[i] * e) / l);
      for (let k = 0; k < 3; k++) d[j + k] = (A.d[i * 3 + k] + B.d[i * 3 + k] * e) / l;
      d[j + 3] = this.cielo[i];
      for (let k = 0; k < 4; k++) { this.color[j + k] = H(Math.min(f[j + k], 200)); this.dir[j + k] = H(d[j + k]); }
    }
    this.texC.needsUpdate = this.texD.needsUpdate = true;
  }

  // Lo que llega a un punto, para lo que se dibuja aparte (el arma en mano).
  muestra(x, y, z, sal) {
    const a = Math.max(0, Math.min(this.nx - 1, Math.floor((x - this.min[0]) / PASO))), b = Math.max(0, Math.min(this.ny - 1, Math.floor((y - this.min[1]) / PASOY))), c = Math.max(0, Math.min(this.nz - 1, Math.floor((z - this.min[2]) / PASO)));
    const j = this.i(a, b, c) * 4, t = 1 + (uniLuz.uTiembla.value - 1) * this.fc[j + 3];
    sal.r = this.fc[j] * t; sal.g = this.fc[j + 1] * t; sal.b = this.fc[j + 2] * t; sal.x = this.fd[j]; sal.y = this.fd[j + 1]; sal.z = this.fd[j + 2]; return sal;
  }
}
