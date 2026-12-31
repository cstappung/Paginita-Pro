/* Snake Club 3D — el mundo que se ve.
   No decide nada: recibe el estado del motor y lo dibuja con Three.js. Una
   casilla mide 1 y un nivel de altura también; la casilla (x, y) del motor es
   (x − c, z) en el mundo, con el sur hacia la cámara.

   La serpiente es un solo tubo que se rearma en cada cuadro (`Tubo`): recorre
   las casillas del cuerpo desde la cabeza interpolada, así que un salto deja
   de verdad un arco. Todo lo repetido (bloques, agua, partículas) son
   InstancedMesh para que en un celular sean pocas llamadas. */
import * as THREE from 'three';

const M = window.SnakeTDMotor;
const TAU = Math.PI * 2;
const clamp = (n, a, b) => n < a ? a : n > b ? b : n;
const mix = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t);
const lin = hex => new THREE.Color(hex);

/* ---------- Los paisajes: uno por mapa, y su versión de noche para Locura ---------- */
export const PAISAJES = {
  chico: {
    isla: { cielo: ['#8fd9ff', '#dff6ff'], piso: ['#8ed05a', '#7fc44d'], alto: ['#b4e86f', '#a6de60'], cima: ['#d6f58c', '#cbee7c'], tierra: '#a9713f', roca: '#8a5a34', fondo: '#e2c386', agua: '#3cb9ee', luz: '#fff3d6', cielo2: '#bfe6ff', suelo2: '#6f9c4a', arbol: 'copa' },
    locura: { cielo: ['#2b1659', '#8a3f9e'], piso: ['#5b4ab8', '#5142a8'], alto: ['#8c6be0', '#7f5fd6'], cima: ['#c39bff', '#b58af7'], tierra: '#3a2a78', roca: '#2a1d5c', fondo: '#4a3a9a', agua: '#21e0d0', luz: '#ffd9f4', cielo2: '#9d8bff', suelo2: '#40206e', arbol: 'copa' }
  },
  mediano: {
    isla: { cielo: ['#ffb87a', '#ffeccb'], piso: ['#f0cf8c', '#e7c37c'], alto: ['#f7e0ac', '#efd59b'], cima: ['#fff0c9', '#f8e6b8'], tierra: '#c78a4c', roca: '#a56a37', fondo: '#d9b978', agua: '#2fc4b5', luz: '#fff0cf', cielo2: '#ffe2b8', suelo2: '#b98548', arbol: 'cactus' },
    locura: { cielo: ['#3a0f3f', '#d2476b'], piso: ['#a03f6b', '#92375f'], alto: ['#d25f7f', '#c65474'], cima: ['#ff9f8f', '#f99283'], tierra: '#5d1f49', roca: '#44163a', fondo: '#7a2c55', agua: '#22d3ee', luz: '#ffe3c4', cielo2: '#ff9ac0', suelo2: '#5a1a4a', arbol: 'cactus' }
  },
  grande: {
    isla: { cielo: ['#7fb6f5', '#eaf4ff'], piso: ['#e9f3fb', '#d8e8f5'], alto: ['#ffffff', '#f1f8fe'], cima: ['#ffffff', '#fff6ff'], tierra: '#8fb4d6', roca: '#6d92b8', fondo: '#7fa9cf', agua: '#2a86d8', luz: '#fff6ea', cielo2: '#d9ecff', suelo2: '#8fb2d6', arbol: 'pino' },
    locura: { cielo: ['#081a3d', '#1f7d8c'], piso: ['#1f5c78', '#1a5069'], alto: ['#2f8d98', '#288089'], cima: ['#5fe0c0', '#50d2b2'], tierra: '#123a58', roca: '#0c2a44', fondo: '#174a66', agua: '#ff5fb0', luz: '#d6fff4', cielo2: '#7fd9ff', suelo2: '#0f3350', arbol: 'pino' }
  }
};
export const PIELES = {
  lima: { nombre: 'Lima', a: '#7ed321', b: '#4aa80f', panza: '#f0ffc2', c: '#c1f45a' },
  coral: { nombre: 'Coral', a: '#ff6b5a', b: '#d93d4a', panza: '#ffe3c9', c: '#ff7d6b' },
  hielo: { nombre: 'Hielo', a: '#4cc9f0', b: '#2487d6', panza: '#e6fbff', c: '#69dbe8' },
  uva: { nombre: 'Uva', a: '#b06bff', b: '#7a35d8', panza: '#f6e4ff', c: '#b98cff' },
  tigre: { nombre: 'Tigre', a: '#ffa62b', b: '#3b2a20', panza: '#fff1cf', c: '#ffb648' }
};
const COL_PORTAL = ['#b04dff', '#19c8ff'];
const COL_RAREZA = { luna: '#5a74d8', fantasma: '#7fe0d0', festin: '#ff8fc4', terremoto: '#e08a3c', meteoros: '#ff4d2e', rival: '#c02a5a' };

/* ---------- Piezas ---------- */
/* Un cubo de cantos redondeados (la misma cuenta que RoundedBoxGeometry). */
function cubo(w, h, d, r, s = 1) {
  const seg = s * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, seg, seg, seg).toNonIndexed();
  const p = g.attributes.position, n = g.attributes.normal, medio = 0.5 / seg, v = new THREE.Vector3(), q = new THREE.Vector3();
  const bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); q.copy(v);
    q.x -= Math.sign(q.x) * medio; q.y -= Math.sign(q.y) * medio; q.z -= Math.sign(q.z) * medio; q.normalize();
    p.setXYZ(i, bx * Math.sign(v.x) + q.x * r, by * Math.sign(v.y) + q.y * r, bz * Math.sign(v.z) + q.z * r);
    n.setXYZ(i, q.x, q.y, q.z);
  }
  g.deleteAttribute('uv');
  return g;
}
function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const mat = (color, o) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.72, metalness: 0 }, o));
const malla = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };

/* ---------- La serpiente ---------- */
const LADOS = 12;
class Tubo {
  constructor(piel, opciones = {}) {
    this.grupo = new THREE.Group();
    this.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.02 });
    this.cap = 0; this.bultos = []; this.opciones = opciones;
    this.malla = new THREE.Mesh(new THREE.BufferGeometry(), this.material);
    this.malla.castShadow = true; this.malla.receiveShadow = true; this.malla.frustumCulled = false;
    this.grupo.add(this.malla);
    this.cabeza = this.armaCabeza(); this.grupo.add(this.cabeza);
    this.viste(piel);
    this.rumbo = 0; this.cabeceo = 0; this.punta = new THREE.Vector3();
  }
  viste(piel) {
    this.a = lin(piel.a); this.b = lin(piel.b); this.panza = lin(piel.panza);
    this.mCab.color.set(piel.a); this.mCej.color.set(piel.b);
  }
  armaCabeza() {
    const g = new THREE.Group(), blanco = mat('#ffffff', { roughness: 0.25 }), negro = mat('#1b1626', { roughness: 0.15 });
    this.mCab = mat('#7ed321', { roughness: 0.36 }); this.mCej = mat('#4aa80f', { roughness: 0.45 });
    // La cabeza mira a +Z.
    const craneo = malla(new THREE.SphereGeometry(0.46, 24, 18), this.mCab); craneo.scale.set(1, 0.84, 1.12); g.add(craneo);
    const hocico = malla(new THREE.SphereGeometry(0.34, 20, 14), this.mCab, 0, -0.06, 0.3); hocico.scale.set(1.06, 0.72, 0.95); g.add(hocico);
    this.ojos = [];
    for (const s of [-1, 1]) {
      const ojo = new THREE.Group(); ojo.position.set(s * 0.24, 0.27, 0.17);
      const bl = malla(new THREE.SphereGeometry(0.175, 16, 12), blanco); ojo.add(bl);
      const pu = malla(new THREE.SphereGeometry(0.105, 14, 10), negro, s * 0.02, 0.03, 0.095); ojo.add(pu);
      const br = malla(new THREE.SphereGeometry(0.034, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), s * 0.02 + 0.04, 0.085, 0.175); br.castShadow = false; ojo.add(br);
      if (this.opciones.malo) { const ce = malla(cubo(0.34, 0.09, 0.14, 0.03), this.mCej, 0, 0.15, 0.08); ce.rotation.z = -s * 0.5; ojo.add(ce); }
      g.add(ojo); this.ojos.push(ojo);
      const na = malla(new THREE.SphereGeometry(0.03, 8, 6), negro, s * 0.09, 0.06, 0.59); na.castShadow = false; g.add(na);
      if (!this.opciones.malo) { const me = malla(new THREE.SphereGeometry(0.085, 12, 8), mat('#ff9bb0', { roughness: 0.8 }), s * 0.34, -0.02, 0.27); me.scale.set(0.55, 0.7, 1); me.castShadow = false; g.add(me); }
    }
    const len = new THREE.Group(); len.position.set(0, -0.14, 0.56);
    const ml = mat('#ff3f6e', { roughness: 0.5 });
    len.add(malla(new THREE.BoxGeometry(0.075, 0.025, 0.3), ml, 0, 0, 0.12));
    for (const s of [-1, 1]) { const p = malla(new THREE.BoxGeometry(0.05, 0.025, 0.15), ml, s * 0.045, 0, 0.31); p.rotation.y = s * 0.5; len.add(p); }
    this.lengua = len; g.add(len);
    return g;
  }
  reserva(n) {
    if (n <= this.cap) return;
    this.cap = Math.max(n, this.cap * 2, 128);
    const g = new THREE.BufferGeometry(), v = this.cap * LADOS, idx = new Uint32Array((this.cap - 1) * LADOS * 6);
    for (const k of ['position', 'normal', 'color']) { const a = new THREE.BufferAttribute(new Float32Array(v * 3), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
    let o = 0;
    for (let i = 0; i < this.cap - 1; i++) for (let j = 0; j < LADOS; j++) {
      const a = i * LADOS + j, b = i * LADOS + (j + 1) % LADOS, c = a + LADOS, d = b + LADOS;
      idx[o++] = a; idx[o++] = c; idx[o++] = b; idx[o++] = b; idx[o++] = c; idx[o++] = d;
    }
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    this.malla.geometry.dispose(); this.malla.geometry = g;
  }
  /* `c`: las piezas de la cabeza a la cola, más la que se acaba de ir (o null
     si creció); `a`: cuánto va del tic; `caida(s)`: lo que baja cada parte. */
  pon(c, cola, a, centro, o = {}) {
    const L = c.length, pts = cola ? c.concat([cola]) : c, s0 = 1 - a, s1 = L - 1 + (cola ? 1 - a : 0), largo = Math.max(0.05, s1 - s0);
    const ds = Math.max(0.2, largo / 1500), n = Math.max(4, Math.ceil(largo / ds) + 1);
    this.reserva(n);
    const g = this.malla.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array;
    const R = o.radio || 0.34, ult = pts.length - 1;
    const roto = i => i < 0 || i >= ult ? false : Math.abs(pts[i].x - pts[i + 1].x) + Math.abs(pts[i].y - pts[i + 1].y) > 1;
    const p = [0, 0, 0];
    const en = (s, sal) => {
      const i = clamp(Math.floor(s), 0, Math.max(0, ult - 1)), u = clamp(s - i, 0, 1), A = pts[i], B = pts[Math.min(i + 1, ult)];
      if (roto(i)) { const q = u < 0.5 ? A : B; sal[0] = q.x; sal[1] = q.z; sal[2] = q.y; return; }
      let x = mix(A.x, B.x, u), y = mix(A.y, B.y, u);
      // Las esquinas, redondeadas; cerca de la cabeza se va soltando para que no dé un tirón al girar.
      const k = Math.round(s), peso = clamp((s - s0) / 0.9, 0, 1);
      if (peso > 0 && k > 0 && k < ult && !roto(k - 1) && !roto(k)) {
        const t = s - k + 0.5, D = pts[k - 1], E = pts[k], F = pts[k + 1];
        const ax = (D.x + E.x) / 2, ay = (D.y + E.y) / 2, bx = (E.x + F.x) / 2, by = (E.y + F.y) / 2, q = 1 - t;
        x = mix(x, q * q * ax + 2 * q * t * E.x + t * t * bx, peso); y = mix(y, q * q * ay + 2 * q * t * E.y + t * t * by, peso);
      }
      // La altura: sube antes de la arista y baja después, para no atravesar los bloques.
      const w = 1 - u, dz = A.z - B.z;
      const v = dz > 0 ? suave(clamp(w * 1.7, 0, 1)) : dz < 0 ? suave(clamp(w * 1.7 - 0.7, 0, 1)) : w;
      sal[0] = x; sal[1] = B.z + dz * v; sal[2] = y;
    };
    const q = [0, 0, 0], r = [0, 0, 0];
    let lx = 1, lz = 0;
    for (let i = 0; i < n; i++) {
      const s = s0 + largo * i / (n - 1), d = s - s0;
      en(s, p); en(Math.max(s0, s - 0.12), q); en(Math.min(s1, s + 0.12), r);
      let tx = q[0] - r[0], ty = q[1] - r[1], tz = q[2] - r[2];
      const m = Math.hypot(tx, ty, tz) || 1; tx /= m; ty /= m; tz /= m;
      const h = Math.hypot(tx, tz);
      if (h > 0.08) { lx = tz / h; lz = -tx / h; }
      // arriba = tangente × lado
      const ux = ty * lz, uy = tz * lx - tx * lz, uz = -ty * lx, um = Math.hypot(ux, uy, uz) || 1, us = uy < 0 ? -1 : 1;
      let rad = R * (0.86 + 0.14 * clamp(d / 1.2, 0, 1)) * clamp(0.16 + (largo - d) / 2.6, 0.16, 1);
      for (const b of this.bultos) { const e = (d - b) / 0.55; if (e > -3 && e < 3) rad += 0.13 * Math.exp(-e * e); }
      const it = Math.floor(s); if (roto(it)) { const u = s - it; rad *= Math.abs(u - 0.5) < 0.26 ? 0 : 0.8; }
      const baja = o.caida ? o.caida(d) : 0;
      const cx = p[0] - centro, cy = p[1] + R * 0.98 - baja, cz = p[2] - centro;
      const banda = (d % 1.6) < 0.62 ? 1 : 0, gris = o.gris || 0;
      for (let j = 0; j < LADOS; j++) {
        const an = j / LADOS * TAU, co = Math.cos(an), se = Math.sin(an);
        const nx = lx * co + ux / um * us * se, ny = uy / um * us * se, nz = lz * co + uz / um * us * se, k = (i * LADOS + j) * 3;
        P[k] = cx + nx * rad; P[k + 1] = cy + ny * rad; P[k + 2] = cz + nz * rad;
        N[k] = nx; N[k + 1] = ny; N[k + 2] = nz;
        const col = se < -0.55 ? this.panza : banda && se > 0.1 ? this.b : this.a;
        C[k] = mix(col.r, 0.35, gris); C[k + 1] = mix(col.g, 0.33, gris); C[k + 2] = mix(col.b, 0.4, gris);
      }
    }
    g.setDrawRange(0, (n - 1) * LADOS * 6);
    for (const k of ['position', 'normal', 'color']) { const at = g.attributes[k]; at.clearUpdateRanges && at.clearUpdateRanges(); at.addUpdateRange && at.addUpdateRange(0, n * LADOS * 3); at.needsUpdate = true; }

    // La cabeza: va en la punta exacta y mira hacia donde avanza.
    en(s0, p); en(Math.min(s1, s0 + 0.3), r);
    const X = p[0] - centro, Y = p[1] + 0.42 - (o.caida ? o.caida(0) : 0), Z = p[2] - centro;
    this.punta.set(X, Y, Z);
    const meta = Math.atan2(o.dx || 0, o.dz || 0);
    let dif = (meta - this.rumbo) % TAU; if (dif > Math.PI) dif -= TAU; if (dif < -Math.PI) dif += TAU;
    this.rumbo += dif * (o.dt === undefined ? 1 : 1 - Math.exp(-o.dt * 26));
    const pend = Math.atan2(p[1] - r[1], 0.3) * 0.55;
    this.cabeceo += (pend - this.cabeceo) * (o.dt === undefined ? 1 : 1 - Math.exp(-o.dt * 20));
    this.cabeza.position.copy(this.punta);
    this.cabeza.rotation.set(0, 0, 0); this.cabeza.rotation.order = 'YXZ'; this.cabeza.rotation.y = this.rumbo; this.cabeza.rotation.x = -this.cabeceo;
    const t = o.t || 0, saca = (t % 2.3) < 0.35 && !o.gris;
    this.lengua.scale.z = saca ? 0.6 + Math.sin(t * 40) * 0.3 : 0.05; this.lengua.visible = saca;
    const parp = (t % 3.7) < 0.12 || o.gris ? 0.12 : 1;
    for (const oj of this.ojos) oj.scale.y = parp;
    const es = 1 + (o.estira || 0); this.cabeza.scale.set(1 / Math.sqrt(es), 1 / Math.sqrt(es), es);
  }
  fantasma(v) { const tr = v < 0.99; for (const m of [this.material, this.mCab]) { if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = v; } }
}

/* ---------- El mundo ---------- */
export function crearMundo(canvas, { movil = false } = {}) {
  const ren = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
  const hemi = new THREE.HemisphereLight('#ffffff', '#88aa66', 1.55), sol = new THREE.DirectionalLight('#fff3d6', 2.15);
  sol.castShadow = true; sol.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03;
  escena.add(hemi, sol, sol.target);
  let dprMax = Math.min(movil ? 1.75 : 2, window.devicePixelRatio || 1), escala = 1, W = 1, H = 1;

  const isla = new THREE.Group(), cosas = new THREE.Group(), aire = new THREE.Group();
  escena.add(isla, cosas, aire);
  const serp = new Tubo(PIELES.lima), rival = new Tubo({ a: '#ff3d6e', b: '#5a1140', panza: '#ffd0a8' }, { malo: true });
  rival.grupo.visible = false; escena.add(serp.grupo, rival.grupo);

  /* --- piezas compartidas --- */
  const G = {
    tapa: cubo(0.985, 0.3, 0.985, 0.07), bloque: cubo(0.94, 1, 0.94, 0.05), liso: new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    disco: new THREE.CircleGeometry(0.42, 28).rotateX(-Math.PI / 2), aro: new THREE.RingGeometry(0.36, 0.46, 32).rotateX(-Math.PI / 2)
  };
  const D = new THREE.Object3D(), COL = new THREE.Color();
  let P = PAISAJES.chico.isla, E = null, c = 7, n = 15, tapas = null, idx = [], alturas = null, tramp = [], port = [], aguaM = null, nubes = [], estrellas = null, luna = null;
  const fondoA = new THREE.Color(), fondoB = new THREE.Color(), tinte = new THREE.Color(); let tinteV = 0;

  /* --- el cielo: una esfera con degradado, que se tiñe con cada rareza --- */
  const mCielo = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: fondoA }, b: { value: fondoB }, tinte: { value: tinte }, v: { value: 0 } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=q.xyww;}',
    fragmentShader: 'uniform vec3 a,b,tinte;uniform float v;varying vec3 p;void main(){float h=smoothstep(-.95,.35,normalize(p).y);vec3 k=mix(b,a,h);k=mix(k,tinte,v*(.35+.3*h));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}' });
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(180, 24, 16), mCielo); cielo.frustumCulled = false; escena.add(cielo);

  function vacia(g) { for (const o of [...g.children]) { g.remove(o); o.traverse(x => { if (x.isInstancedMesh) x.dispose(); if (x.userData.propia) { x.geometry.dispose(); } }); } }

  function arbol(tipo) {
    const g = new THREE.Group();
    if (tipo === 'copa') {
      g.add(malla(new THREE.CylinderGeometry(0.11, 0.17, 0.9, 8), mat(P.roca), 0, 0.45, 0));
      const m = mat(P === PAISAJES.chico.isla ? '#3f9a3c' : '#ff6fc0'), m2 = mat(P === PAISAJES.chico.isla ? '#57b548' : '#ff93d2');
      for (const [x, y, z, r, k] of [[0, 1.35, 0, 0.56, 0], [0.26, 1.12, 0.2, 0.36, 1], [-0.28, 1.15, -0.05, 0.38, 1], [0.03, 1.78, 0.02, 0.36, 1]]) g.add(malla(new THREE.IcosahedronGeometry(r, 2), k ? m2 : m, x, y, z));
    } else if (tipo === 'cactus') {
      const m = mat(P === PAISAJES.mediano.isla ? '#4f9e57' : '#33d6a6'), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 12);
      g.add(malla(cap(0.24, 1.3), m, 0, 0.85, 0));
      for (const s of [-1, 1]) { const b = malla(cap(0.12, 0.3), m, s * 0.33, 0.75 + (s > 0 ? 0.25 : 0), 0); b.rotation.z = Math.PI / 2; g.add(b); g.add(malla(cap(0.12, 0.4), m, s * 0.45, 1.05 + (s > 0 ? 0.25 : 0), 0)); }
      g.add(malla(new THREE.IcosahedronGeometry(0.13, 1), mat('#ff5fa2'), 0, 1.78, 0));
    } else {
      g.add(malla(new THREE.CylinderGeometry(0.1, 0.14, 0.5, 8), mat('#6b4a35'), 0, 0.25, 0));
      const m = mat(P === PAISAJES.grande.isla ? '#2f7d6a' : '#19a08e'), nv = mat('#ffffff');
      for (let i = 0; i < 3; i++) { g.add(malla(new THREE.ConeGeometry(0.56 - i * 0.13, 0.72, 10), m, 0, 0.75 + i * 0.44, 0)); g.add(malla(new THREE.ConeGeometry(0.36 - i * 0.09, 0.34, 10), nv, 0, 0.96 + i * 0.44, 0)); }
    }
    return g;
  }
  const espiral = col => lienzo(128, 128, (g, w) => {
    g.fillStyle = '#120a2e'; g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, TAU); g.fill();
    g.lineCap = 'round'; for (let b = 0; b < 3; b++) for (let i = 0; i < 60; i++) { const r = i / 60 * w * 0.47, a = b * TAU / 3 + i * 0.075; g.fillStyle = i < 14 ? '#ffffff' : col; g.globalAlpha = 1 - i / 90; g.beginPath(); g.arc(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r, 2 + i * 0.13, 0, TAU); g.fill(); }
  });
  const texPortal = COL_PORTAL.map(espiral);

  /* El brillo del agua: ondas que se repiten sin costura de una casilla a otra. */
  const texAgua = lienzo(128, 128, (g, w) => {
    g.fillStyle = '#c9d6de'; g.fillRect(0, 0, w, w); g.strokeStyle = '#ffffff'; g.lineCap = 'round';
    for (const [y, f, an] of [[20, 0, 5], [52, 2, 3], [84, 4, 5], [112, 1, 3]]) { g.lineWidth = an; g.beginPath(); for (let x = -4; x <= w + 4; x += 4) g.lineTo(x, y + Math.sin(x / w * TAU + f) * 7); g.stroke(); }
  });
  texAgua.wrapS = texAgua.wrapT = THREE.RepeatWrapping;

  /* Arma la isla de una partida: bloques, agua, árboles, trampolines y portales. */
  function nuevaIsla(estado) {
    E = estado; n = E.n; c = (n - 1) / 2; P = PAISAJES[E.tam][E.modo];
    vacia(isla); vacia(cosas); vacia(aire); tramp = []; port = []; nubes = []; fijos.clear(); movidos.length = 0; mets.clear();
    fondoA.set(P.cielo[0]); fondoB.set(P.cielo[1]); hemi.color.set(P.cielo2); hemi.groundColor.set(P.suelo2); sol.color.set(P.luz);
    const T = E.mapa.t, N2 = n * n;
    const mTapa = mat('#ffffff', { roughness: 0.85 }), mTierra = mat('#ffffff', { roughness: 0.95 });
    tapas = new THREE.InstancedMesh(G.tapa, mTapa, N2); tapas.receiveShadow = true; tapas.castShadow = true;
    const cuerpos = new THREE.InstancedMesh(G.bloque, mTierra, N2 * 2); cuerpos.receiveShadow = true; cuerpos.castShadow = true;
    isla.add(tapas, cuerpos); isla.userData.cuerpos = cuerpos;
    alturas = Array.from({ length: N2 }, (_, i) => T[i] === M.AGUA ? -0.72 : E.h[i]);
    idx = [];
    for (let i = 0; i < N2; i++) { ponBloque(i); if (T[i] !== M.AGUA) idx.push(i); }
    tapas.instanceMatrix.needsUpdate = cuerpos.instanceMatrix.needsUpdate = true;
    tapas.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    // El agua, un poco por debajo del pasto.
    const ag = []; for (let i = 0; i < N2; i++) if (T[i] === M.AGUA) ag.push(i);
    aguaM = new THREE.InstancedMesh(G.liso, new THREE.MeshStandardMaterial({ color: P.agua, map: texAgua, transparent: true, opacity: 0.86, roughness: 0.12, metalness: 0.1, emissive: P.agua, emissiveIntensity: E.modo === 'locura' ? 0.45 : 0.12 }), ag.length);
    ag.forEach((i, k) => { D.position.set(i % n - c, -0.2, Math.floor(i / n) - c); D.rotation.set(0, 0, 0); D.scale.set(1, 1, 1); D.updateMatrix(); aguaM.setMatrixAt(k, D.matrix); });
    aguaM.receiveShadow = true; isla.add(aguaM);

    // La panza de roca de la isla flotante.
    const roca = new THREE.ConeGeometry(n * 0.69, n * 0.62, 4, 6).rotateY(Math.PI / 4).rotateX(Math.PI), rp = roca.attributes.position;
    for (let i = 0; i < rp.count; i++) { const y = rp.getY(i), k = Math.sin(rp.getX(i) * 2.3 + y) * Math.cos(rp.getZ(i) * 1.9 - y) * 0.09; if (y < n * 0.3) rp.setXYZ(i, rp.getX(i) * (1 + k), y * (1 + k), rp.getZ(i) * (1 + k)); }
    roca.computeVertexNormals();
    const mr = new THREE.Mesh(roca, mat(P.roca, { flatShading: true, roughness: 1 })); mr.position.y = -1.2 - n * 0.31; mr.userData.propia = true; isla.add(mr);

    let par = 0; const vistos = {};
    for (let i = 0; i < N2; i++) {
      const x = i % n - c, z = Math.floor(i / n) - c;
      if (T[i] === M.ARBOL) { const a = arbol(P.arbol); a.position.set(x, 0, z); a.rotation.y = i * 1.7; a.scale.setScalar(0.92 + (i * 7 % 5) * 0.05); isla.add(a); }
      else if (T[i] === M.TRAMPOLIN) {
        const g = new THREE.Group(); g.position.set(x, 0, z);
        const aro = malla(new THREE.TorusGeometry(0.4, 0.075, 10, 28).rotateX(Math.PI / 2), mat('#ff4f8b', { roughness: 0.4 }), 0, 0.07, 0), lona = malla(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 28), mat('#fff4b8', { emissive: '#ffcf4d', emissiveIntensity: 0.35 }), 0, 0.06, 0);
        g.add(aro, lona);
        const fl = []; for (let k = 0; k < 2; k++) { const f = malla(new THREE.ConeGeometry(0.24, 0.24, 4), new THREE.MeshBasicMaterial({ color: '#ff4f8b', transparent: true, opacity: 0.85 }), 0, 0.6 + k * 0.3, 0); f.rotation.y = Math.PI / 4; f.castShadow = false; g.add(f); fl.push(f); }
        isla.add(g); tramp.push({ g, lona, fl, x, z, b: 0 });
      } else if (T[i] === M.PORTAL) {
        const k = vistos[i] !== undefined ? vistos[i] : par++; vistos[E.mapa.portales[i]] = k; const col = COL_PORTAL[k % 2];
        const g = new THREE.Group(); g.position.set(x, 0, z);
        const d = new THREE.Mesh(new THREE.CircleGeometry(0.44, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: texPortal[k % 2], transparent: true })); d.position.y = 0.03;
        const a1 = malla(new THREE.TorusGeometry(0.45, 0.07, 10, 32).rotateX(Math.PI / 2), mat(col, { emissive: col, emissiveIntensity: 0.7 }), 0, 0.06, 0);
        const luz = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.5, 24, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })); luz.position.y = 0.78;
        g.add(d, a1, luz); isla.add(g); port.push({ g, d, luz, x, z, b: 0 });
      }
    }
    // Nubes (o estrellas y una luna, en Locura) alrededor y por debajo.
    const mN = new THREE.MeshStandardMaterial({ color: E.modo === 'locura' ? '#b98be8' : '#ffffff', roughness: 1, transparent: true, opacity: E.modo === 'locura' ? 0.5 : 0.94 }), gN = new THREE.IcosahedronGeometry(1, 2);
    for (let i = 0; i < 16; i++) {
      const g = new THREE.Group(), a = i / 16 * TAU + 0.3, r = n * (0.78 + (i * 37 % 10) * 0.07);
      for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(gN, mN); s.position.set((k - 1.5) * 1.15, Math.sin(k * 2 + i) * 0.25, Math.cos(k * 3 + i) * 0.4); s.scale.set(1.1 + (k % 2) * 0.55, 0.72 + (k % 2) * 0.35, 0.9); g.add(s); }
      g.position.set(Math.cos(a) * r, -3.2 - (i * 13 % 7) * 1.1, Math.sin(a) * r); g.scale.setScalar(0.8 + (i * 7 % 5) * 0.18); g.userData = { a, r, y: g.position.y }; aire.add(g); nubes.push(g);
    }
    if (E.modo === 'locura') {
      const k = 260, pos = new Float32Array(k * 3);
      for (let i = 0; i < k; i++) { const a = i * 2.399, y = -0.98 + 1.7 * ((i * 0.618) % 1), r = Math.sqrt(1 - Math.min(1, y * y)); pos[i * 3] = Math.cos(a) * r * 120; pos[i * 3 + 1] = y * 120; pos[i * 3 + 2] = Math.sin(a) * r * 120; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      estrellas = new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff3ff', size: 1.3, transparent: true, opacity: 0.85 })); estrellas.userData.propia = true; aire.add(estrellas);
    } else estrellas = null;
    const s = n * 0.62; Object.assign(sol.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: n * 3 }); sol.shadow.camera.updateProjectionMatrix();
    sol.position.set(-n * 0.45, n * 0.95, n * 0.42); sol.target.position.set(0, 0, 0);
    ren.shadowMap.needsUpdate = true;
    marcas.count = 0; marcasDe = null; for (const p of chispas) p.v = 0; tinteV = 0; mCielo.uniforms.v.value = 0;
    serp.bultos.length = 0; serp.rumbo = Math.PI / 2; rival.grupo.visible = false; mirada.set(0, 0, 0); mirando = false; yaw = null;
  }
  function ponBloque(i) {
    const x = i % n, y = Math.floor(i / n), h = alturas[i], agua = E.mapa.t[i] === M.AGUA, par = (x + y) % 2;
    D.rotation.set(0, 0, 0); D.scale.set(1, 1, 1); D.position.set(x - c, h - 0.15, y - c); D.updateMatrix(); tapas.setMatrixAt(i, D.matrix);
    const hh = Math.round(h); COL.set(agua ? P.fondo : (hh >= 2 ? P.cima : hh === 1 ? P.alto : P.piso)[par]); tapas.setColorAt(i, COL);
    // Dos cuerpos por casilla: la tierra de la isla y lo que levanta la plataforma.
    const cu = isla.userData.cuerpos;
    D.position.set(x - c, -0.75, y - c); D.scale.set(1.02, 1, 1.02); D.updateMatrix(); cu.setMatrixAt(i * 2, D.matrix); cu.setColorAt(i * 2, COL.set(P.tierra));
    const alto = Math.max(0.001, h - 0.2); D.position.set(x - c, alto / 2 - 0.1, y - c); D.scale.set(h > 0.2 ? 1 : 0.001, alto, h > 0.2 ? 1 : 0.001); D.updateMatrix(); cu.setMatrixAt(i * 2 + 1, D.matrix); cu.setColorAt(i * 2 + 1, COL.set(P.tierra));
    if (tapas.instanceColor) tapas.instanceColor.needsUpdate = true; if (cu.instanceColor) cu.instanceColor.needsUpdate = true;
  }
  /* Los bloques que cambió un terremoto suben o bajan de a poco. */
  const movidos = [];
  function mueveBloques(dt) {
    if (!movidos.length) return;
    for (let k = movidos.length - 1; k >= 0; k--) {
      const i = movidos[k], meta = E.h[i]; alturas[i] += clamp(meta - alturas[i], -dt * 3.2, dt * 3.2);
      if (Math.abs(meta - alturas[i]) < 0.001) { alturas[i] = meta; movidos.splice(k, 1); } ponBloque(i);
    }
    tapas.instanceMatrix.needsUpdate = isla.userData.cuerpos.instanceMatrix.needsUpdate = true;
  }

  /* --- lo que se come --- */
  const texEmoji = {};
  function burbuja(emoji, col) {
    const g = new THREE.Group();
    texEmoji[emoji] = texEmoji[emoji] || lienzo(128, 128, (x, w) => { x.font = '88px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(emoji, w / 2, w / 2 + 6); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texEmoji[emoji], depthWrite: false })); s.scale.setScalar(0.72); s.position.y = 0.62; s.renderOrder = 3; g.add(s);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 18), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.38, roughness: 0.05, emissive: col, emissiveIntensity: 0.3, depthWrite: false })); b.position.y = 0.62; g.add(b);
    return g;
  }
  function manzana(col, hoja) {
    const g = new THREE.Group(), m = mat(col, { roughness: 0.28, emissive: col, emissiveIntensity: 0.12 });
    const f = malla(new THREE.SphereGeometry(0.4, 24, 18), m, 0, 0.42, 0), p = f.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z) / 0.4; p.setY(i, y - (y > 0 ? 0.13 : -0.07) * Math.exp(-r * r * 7)); }
    f.geometry.computeVertexNormals(); g.add(f);
    g.add(malla(new THREE.CylinderGeometry(0.025, 0.035, 0.24, 6), mat('#6b4226'), 0.01, 0.8, 0));
    const h = malla(new THREE.SphereGeometry(0.13, 10, 8), mat(hoja), 0.13, 0.85, 0); h.scale.set(1, 0.25, 0.55); h.rotation.z = 0.4; g.add(h);
    return g;
  }
  const HACE = {
    fruta: () => manzana('#f5333f', '#55c04a'),
    voladora: () => {
      const g = manzana('#ff8a1f', '#7fd35a'), m = mat('#ffffff', { side: THREE.DoubleSide, roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.25 }); g.userData.alas = [];
      for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.3, 0.52, 0); for (let k = 0; k < 3; k++) { const pl = malla(new THREE.SphereGeometry(0.2, 10, 8), m, s * (0.2 + k * 0.08), 0.13 - k * 0.12, 0); pl.scale.set(1.2 - k * 0.2, 0.36, 0.22); pl.rotation.z = s * 0.5; a.add(pl); } g.add(a); g.userData.alas.push([a, s]); }
      return g;
    },
    dorada: () => { const g = manzana('#ffc21a', '#fff1a8'); g.children[0].material = mat('#ffc933', { roughness: 0.18, metalness: 0.55, emissive: '#ff9d00', emissiveIntensity: 0.4 }); return g; },
    caramelo: () => { const g = new THREE.Group(), col = ['#ff5fa2', '#3dd6ff', '#ffe14d', '#8dff6a', '#c58bff'][Math.floor(Math.random() * 5)], m = mat(col, { roughness: 0.2, emissive: col, emissiveIntensity: 0.25 }); g.add(malla(new THREE.SphereGeometry(0.24, 16, 12), m, 0, 0.34, 0)); for (const s of [-1, 1]) { const q = malla(new THREE.ConeGeometry(0.15, 0.2, 8), m, s * 0.3, 0.34, 0); q.rotation.z = s * Math.PI / 2; g.add(q); } return g; },
    estrella: () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.16 : 0.36, a = i / 10 * TAU + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const g = new THREE.Group(); g.add(malla(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 2 }).translate(0, 0, -0.05), mat('#ffd83d', { roughness: 0.25, emissive: '#ffae00', emissiveIntensity: 0.5 }), 0, 0.46, 0)); return g; },
    tijeras: () => burbuja('✂️', '#7fd8ff'), doble: () => burbuja('✨', '#ffd84d'), escudo: () => burbuja('🛡️', '#8dff9a')
  };
  const fijos = new Map();                                     // objeto del motor → lo que se ve
  function cosa(o, tipo, t, dt) {
    let v = fijos.get(o);
    if (!v) {
      v = { g: HACE[tipo](), nace: 0, tipo }; v.g.position.set(o.x - c, o.z, o.y - c); v.g.scale.setScalar(0.01);
      if (tipo === 'fruta' || tipo === 'voladora' || tipo === 'dorada') {
        const col = tipo === 'dorada' ? '#ffd23f' : tipo === 'voladora' ? '#ffb45a' : '#ff6b70';
        const h = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 7, 20, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: lin(col) } }, vertexShader: 'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;varying float h;void main(){gl_FragColor=vec4(c,.42*(1.-h)*(1.-h));\n#include <colorspace_fragment>\n}' }));
        const an = new THREE.Mesh(G.aro, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85, depthWrite: false }));
        v.haz = new THREE.Group(); h.position.y = 3.5; an.position.y = 0.025; v.haz.add(h, an); v.aro = an; v.haz.position.set(o.x - c, tipo === 'voladora' ? o.alto : o.z, o.y - c); cosas.add(v.haz);
      }
      fijos.set(o, v); cosas.add(v.g);
    }
    v.visto = true; v.nace = Math.min(1, v.nace + dt * 3.2);
    const e = v.nace < 1 ? 1 + Math.sin(v.nace * Math.PI) * 0.35 - (1 - v.nace) : 1, urge = o.t !== undefined && o.t < 24 ? 0.75 + 0.25 * Math.sin(t * 16) : 1;
    v.g.scale.setScalar(Math.max(0.01, e * urge));
    v.g.rotation.y = tipo === 'fruta' ? Math.sin(t * 1.6) * 0.35 : tipo === 'voladora' ? Math.sin(t) * 0.5 : t * 1.9;
    v.g.position.y = o.z + (tipo === 'voladora' ? 0.06 + Math.sin(t * 3.2) * 0.09 : 0.03 + Math.abs(Math.sin(t * 2.6)) * 0.08);
    if (v.g.userData.alas) for (const [a, s] of v.g.userData.alas) a.rotation.z = s * Math.sin(t * 13) * 0.5;
    if (v.aro) { const k = 1 + (t * 0.8 % 1) * 0.5; v.aro.scale.set(k, 1, k); v.aro.material.opacity = 0.9 * (1.5 - k) * 2; }
  }

  /* --- marcas en el piso: la sombra de la cabeza, los bloques que van a cambiar y los blancos de los meteoros --- */
  const sombra = new THREE.Mesh(G.disco, new THREE.MeshBasicMaterial({ color: '#0b0820', transparent: true, opacity: 0.4, depthWrite: false })); sombra.renderOrder = 1; escena.add(sombra);
  const marcas = new THREE.InstancedMesh(G.liso, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false }), 400); marcas.count = 0; marcas.frustumCulled = false; escena.add(marcas);
  let marcasDe = null;
  const mets = new Map(), gBlanco = new THREE.RingGeometry(0.3, 0.44, 28).rotateX(-Math.PI / 2), gRoca = new THREE.IcosahedronGeometry(0.62, 1);
  function meteoro(m, a, t) {
    let v = mets.get(m);
    if (!v) {
      const g = new THREE.Group(), mb = new THREE.MeshBasicMaterial({ color: '#ff3b1f', transparent: true, opacity: 0.9, depthWrite: false });
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = m.x + dx, y = m.y + dy; if (!M.dentro(E, x, y)) continue; const h = M.suelo(E, x, y); const q = new THREE.Mesh(G.liso, mb); q.scale.setScalar(0.92); q.position.set(x - c, (h < 0 ? -0.18 : h > 5 ? 0 : h) + 0.03, y - c); g.add(q); }
      const an = new THREE.Mesh(gBlanco, new THREE.MeshBasicMaterial({ color: '#fff2a8', transparent: true, depthWrite: false })); an.position.set(m.x - c, Math.max(0, Math.min(2, M.suelo(E, m.x, m.y))) + 0.05, m.y - c); g.add(an);
      const r = malla(gRoca, mat('#5b3a34', { flatShading: true, emissive: '#ff5a1f', emissiveIntensity: 0.8 })); g.add(r);
      const co = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3.2, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#ffa53d', transparent: true, opacity: 0.55, depthWrite: false })); g.add(co);
      v = { g, mb, an, r, co }; mets.set(m, v); cosas.add(g);
    }
    v.visto = true;
    const k = clamp((m.t - a) / M.METEORO_AVISO, 0, 1), y = 0.4 + k * 17;
    v.mb.opacity = 0.22 + 0.4 * (1 - k) + 0.12 * Math.sin(t * 20); v.an.scale.setScalar(1 + k * 2.4);
    v.r.position.set(m.x - c + k * 4, y, m.y - c - k * 4); v.r.rotation.set(t * 5, t * 4, 0); v.r.visible = v.co.visible = k < 0.8;
    v.co.position.set(m.x - c + k * 4 + 0.35, y + 1.6, m.y - c - k * 4 - 0.35); v.co.rotation.set(-0.23, 0, -0.23);
  }

  /* --- chispas --- */
  const MAX_CH = movil ? 160 : 300, chispas = Array.from({ length: MAX_CH }, () => ({ v: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 1, d: 1, g: 9 })); let sig = 0;
  const mCh = new THREE.InstancedMesh(cubo(0.2, 0.2, 0.2, 0.05), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.12 }), MAX_CH); mCh.frustumCulled = false; mCh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); escena.add(mCh);
  for (let i = 0; i < MAX_CH; i++) mCh.setColorAt(i, COL.set('#fff'));
  function estalla(p, cuantas, colores, o = {}) {
    for (let i = 0; i < cuantas; i++) {
      const q = chispas[sig], a = Math.random() * TAU, f = (o.fuerza || 3) * (0.4 + Math.random() * 0.8);
      Object.assign(q, { x: p.x - c + (Math.random() - 0.5) * 0.4, y: p.z + 0.4, z: p.y - c + (Math.random() - 0.5) * 0.4, vx: Math.cos(a) * f, vz: Math.sin(a) * f, vy: (o.sube || 4) * (0.5 + Math.random() * 0.7), v: 1, d: (o.dura || 0.7) * (0.7 + Math.random() * 0.6), s: (o.tam || 1) * (0.6 + Math.random() * 0.8), g: o.g === undefined ? 12 : o.g });
      mCh.setColorAt(sig, COL.set(colores[i % colores.length])); sig = (sig + 1) % MAX_CH;
    }
    mCh.instanceColor.needsUpdate = true;
  }
  function pasaChispas(dt) {
    for (let i = 0; i < MAX_CH; i++) {
      const q = chispas[i];
      if (q.v > 0) { q.v -= dt / q.d; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; }
      const s = q.v > 0 ? q.s * Math.min(1, q.v * 1.8) : 0.0001; D.position.set(q.x, q.y, q.z); D.rotation.set(q.v * 6, q.v * 8, 0); D.scale.setScalar(s); D.updateMatrix(); mCh.setMatrixAt(i, D.matrix);
    }
    mCh.instanceMatrix.needsUpdate = true;
  }

  /* --- lo que pasó en un tic --- */
  let sacude = 0, muerteT = -1;
  function evento(ev, piel) {
    const p = ev.p;
    switch (ev.k) {
      case 'come': estalla(p, 16, ['#ff4d57', '#ffd0a0', '#7ed957']); traga(); break;
      case 'oro': estalla(p, 26, ['#ffd23f', '#fff3b0', '#ff9d00'], { sube: 6 }); traga(); break;
      case 'extra': estalla(p, 8, ['#ff8fc4', '#7fe0ff', '#ffe14d'], { sube: 3 }); break;
      case 'poder': estalla(p, 20, ['#ffffff', '#9fe8ff', '#ffe58a'], { sube: 5 }); break;
      case 'salta': estalla(p, 7, [P.piso[0], P.alto[0]], { fuerza: 2, sube: 1.6, dura: 0.4 }); break;
      case 'pisa': estalla(p, 6, [P.piso[0], P.tierra], { fuerza: 2.4, sube: 1.4, dura: 0.35 }); break;
      case 'trampolin': { const x = p.x - c, z = p.y - c, q = tramp.find(k => k.x === x && k.z === z); if (q) q.b = 1; estalla(p, 14, ['#ff4f8b', '#fff4b8'], { sube: 6 }); break; }
      case 'portal': estalla(ev.de, 14, COL_PORTAL, { sube: 5, g: 3 }); estalla(ev.a, 18, COL_PORTAL, { sube: 5, g: 3 }); for (const q of port) if ((q.x === ev.de.x - c && q.z === ev.de.y - c) || (q.x === ev.a.x - c && q.z === ev.a.y - c)) q.b = 1; mirando = false; break;
      case 'corte': ev.trozo.forEach((s, i) => { if (i < 60) estalla(s, 3, [piel.a, piel.b, piel.panza], { fuerza: 1.6 }); }); break;
      case 'impacto': estalla({ x: p.x, y: p.y, z: 0.2 }, 34, ['#ff6a1f', '#ffd23f', '#5b3a34'], { fuerza: 5, sube: 8 }); sacude = Math.max(sacude, 0.5); break;
      case 'tiembla': sacude = 0.7; for (const q of ev.cambia) { movidos.push(q.y * n + q.x); estalla({ x: q.x, y: q.y, z: 0 }, 2, [P.tierra, P.alto[0]], { fuerza: 1.5 }); } break;
      case 'rival-cae': case 'rival-va': ev.c.forEach(s => estalla(s, 5, ['#ff3d6e', '#ffd0a8'], { sube: 5 })); rival.grupo.visible = false; break;
      case 'escudo': estalla(p, 24, ['#8dff9a', '#ffffff'], { fuerza: 4 }); sacude = 0.3; break;
      case 'muere':
        muerteT = 0; sacude = ev.causa === 'vacio' ? 0.15 : 0.6;
        if (ev.causa === 'agua') estalla({ x: p.x, y: p.y, z: -0.6 }, 40, [P.agua, '#ffffff'], { fuerza: 3, sube: 8 });
        else if (ev.causa !== 'vacio') estalla(p, 26, ['#ffffff', '#ffe14d', piel.a], { fuerza: 5, sube: 5 });
        break;
    }
  }

  // Un bulto por comida; rehaciendo una partida de golpe entrarían todos en el mismo sitio y se sumarían.
  function traga() { const b = serp.bultos; if (!b.length || b[b.length - 1] > 0.3) b.push(0); }

  /* --- la cámara --- */
  const mirada = new THREE.Vector3(), ojo = new THREE.Vector3(), meta = new THREE.Vector3(), metaOjo = new THREE.Vector3(); let mirando = false, yaw = null;
  function camara(modo, dt, t, dir) {
    const asp = W / H, k = mirando ? 1 - Math.exp(-dt * 5) : 1, h = serp.punta;
    if (modo === 'vitrina') {
      const a = t * 0.16 + 0.6, rad = n * (asp < 1 ? 1.5 / Math.max(0.55, asp) * 0.72 : 1.08);
      cam.fov = 42; ojo.set(Math.sin(a) * rad, n * (asp < 1 ? 0.95 : 0.66), Math.cos(a) * rad); mirada.set(0, asp < 1 ? -n * 0.05 : -n * 0.03, 0);
    } else if (modo === 'detras') {
      const [dx, dz] = M.DIRS[dir], y = Math.atan2(dx, dz); if (yaw === null) yaw = y;
      let d = (y - yaw) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; yaw += d * (1 - Math.exp(-dt * 7));
      const sx = Math.sin(yaw), sz = Math.cos(yaw), lejos = asp < 1 ? 6.6 : 5.6;
      meta.set(h.x + sx * 3.2, Math.max(0.4, h.y * 0.6), h.z + sz * 3.2); metaOjo.set(h.x - sx * lejos, Math.max(3.4, h.y * 0.7 + 3.6), h.z - sz * lejos);
      cam.fov = asp < 1 ? 70 : 58; mirada.lerp(meta, mirando ? 1 - Math.exp(-dt * 10) : 1); ojo.lerp(metaOjo, mirando ? 1 - Math.exp(-dt * 10) : 1);
    } else {
      // Desde el sur y arriba: que quepan `v` casillas a lo ancho o casi a lo alto; en los mapas grandes sigue a la cabeza.
      cam.fov = 42;
      const vw = Math.min(n + 2.4, asp < 1 ? 13 : 20), vh = Math.min(n + 1.4, asp < 1 ? 19 : 15.5), tg = Math.tan(cam.fov * Math.PI / 360);
      const dist = Math.max(vw / (2 * tg * asp), vh * 0.95 / (2 * tg)), px = clamp((n + 2.4 - vw) / 2, 0, 99), pz = clamp((n + 1.4 - Math.min(n + 1.4, dist * 2 * tg * 1.12)) / 2, 0, 99);
      const inc = 0.98;                                        // unos 56 grados de picado
      meta.set(clamp(h.x, -px, px), 0, clamp(h.z - 0.4, -pz - 0.6, pz + 0.4)); if (px === 0) meta.x = h.x * 0.06; mirada.lerp(meta, k);
      ojo.set(mirada.x, Math.sin(inc) * dist, mirada.z + Math.cos(inc) * dist);
    }
    mirando = true;
    // En el menú ancho la isla se corre a la derecha, para que el panel no la tape.
    if (modo === 'vitrina' && W >= 760) cam.setViewOffset(W, H, -W * 0.21, 0, W, H); else cam.clearViewOffset();
    cam.position.copy(ojo);
    if (sacude > 0) { cam.position.x += Math.sin(t * 91) * sacude * 0.22; cam.position.y += Math.sin(t * 77) * sacude * 0.22; sacude = Math.max(0, sacude - dt * 1.7); }
    cam.lookAt(mirada); cam.updateProjectionMatrix();
  }

  /* --- un cuadro --- */
  let gris = 0, opac = 1, aplasta = 0;
  function pinta(v) {
    const { colaIda, a, dt, t, camara: modoCam, rivalMovio, rivalCola, piel } = v;
    if (!E) return;
    const [dx, dz] = M.DIRS[E.dir], fin = E.estado === 'fin' && E.causa !== 'lleno';
    if (fin && muerteT < 0) muerteT = 0; if (!fin) muerteT = -1; else muerteT += dt;
    gris = fin && E.causa !== 'vacio' && E.causa !== 'agua' ? Math.min(0.75, gris + dt * 2.4) : 0;
    const caida = fin && E.causa === 'vacio' ? d => { const q = Math.max(0, muerteT - d * 0.055); return q * q * 13; } : fin && E.causa === 'agua' ? d => { const q = Math.max(0, muerteT - d * 0.05); return Math.min(1.1, q * 2) * clamp(1.6 - d * 0.5, 0, 1); } : null;
    const enAire = !!E.vuelo; aplasta += ((enAire ? 0.13 : 0) - aplasta) * Math.min(1, dt * 14);
    serp.viste(piel); serp.pon(E.cuerpo, colaIda, a, c, { dx, dz, dt, t, caida, gris, estira: aplasta });
    const va = M.activa(E, 'fantasma') ? 0.42 + 0.1 * Math.sin(t * 6) : 1; opac += (va - opac) * Math.min(1, dt * 8); serp.fantasma(opac > 0.985 ? 1 : opac);
    if (E.rival) { rival.grupo.visible = true; const [rx, rz] = M.DIRS[E.rival.dir]; rival.pon(E.rival.c, rivalMovio ? rivalCola : null, rivalMovio ? a : 1, c, { dx: rx, dz: rz, dt, t: t + 1.1, radio: 0.32 }); } else rival.grupo.visible = false;

    // La sombra bajo la cabeza dice dónde va a caer.
    const hx = Math.round(serp.punta.x + c), hy = Math.round(serp.punta.z + c), g = M.suelo(E, hx, hy), alto = serp.punta.y - 0.42 - Math.max(0, g);
    sombra.visible = g > -1 && g < 9 && alto > 0.12 && !fin; sombra.position.set(serp.punta.x, Math.max(0, g) + 0.035, serp.punta.z); sombra.scale.setScalar(1.15 - Math.min(0.45, alto * 0.16));

    if (E.fruta) cosa(E.fruta, E.fruta.vuela ? 'voladora' : 'fruta', t, dt);
    if (E.dorada) cosa(E.dorada, 'dorada', t, dt);
    if (E.poder) cosa(E.poder, E.poder.tipo, t, dt);
    for (const x of E.extras) cosa(x, x.tipo, t + x.x, dt);
    for (const [o, q] of fijos) { if (!q.visto) { cosas.remove(q.g); if (q.haz) cosas.remove(q.haz); fijos.delete(o); } q.visto = false; }
    for (const m of E.meteoros) meteoro(m, a, t);
    for (const [o, q] of mets) { if (!q.visto) { cosas.remove(q.g); mets.delete(o); } q.visto = false; }
    if (E.marcas !== marcasDe) {
      marcasDe = E.marcas; marcas.count = Math.min(400, E.marcas.length);
      E.marcas.slice(0, 400).forEach((m, i) => { D.position.set(m.x - c, E.h[m.y * n + m.x] + 0.03, m.y - c); D.rotation.set(0, 0, 0); D.scale.set(0.9, 1, 0.9); D.updateMatrix(); marcas.setMatrixAt(i, D.matrix); marcas.setColorAt(i, COL.set(m.h ? '#ffd23f' : '#ff5fa2')); });
      if (marcas.count) { marcas.instanceMatrix.needsUpdate = true; marcas.instanceColor.needsUpdate = true; }
    }
    marcas.material.opacity = 0.45 + 0.35 * Math.sin(t * 16);

    for (const q of tramp) { q.b = Math.max(0, q.b - dt * 2); q.lona.position.y = 0.06 + Math.sin(q.b * 20) * q.b * 0.12; q.fl.forEach((f, i) => { const k = (t * 0.9 + i * 0.5) % 1; f.position.y = 0.45 + k * 0.7; f.material.opacity = 0.9 * Math.sin(k * Math.PI); }); }
    for (const q of port) { q.b = Math.max(0, q.b - dt * 1.6); q.d.rotation.y = t * 2.4; q.luz.material.opacity = 0.14 + 0.05 * Math.sin(t * 3) + q.b * 0.5; q.luz.scale.set(1 + q.b * 0.4, 1 + q.b * 0.6, 1 + q.b * 0.4); }
    if (aguaM) { aguaM.position.y = Math.sin(t * 1.7) * 0.025; texAgua.offset.set(t * 0.07 % 1, t * 0.045 % 1); }
    for (const q of nubes) { const u = q.userData; u.a += dt * 0.012; q.position.x = Math.cos(u.a) * u.r; q.position.z = Math.sin(u.a) * u.r; q.position.y = u.y + Math.sin(t * 0.5 + u.r) * 0.25; }
    mueveBloques(dt); pasaChispas(dt);
    for (let i = serp.bultos.length - 1; i >= 0; i--) { serp.bultos[i] += dt * (v.corre ? 9 : 0); if (serp.bultos[i] > E.cuerpo.length) serp.bultos.splice(i, 1); }
    const r = E.rareza; if (r) tinte.set(COL_RAREZA[r.id]); tinteV += ((r ? 1 : 0) - tinteV) * Math.min(1, dt * 3); mCielo.uniforms.v.value = tinteV;
    camara(modoCam, dt, t, E.dir); cielo.position.copy(cam.position); if (estrellas) estrellas.position.copy(cam.position);
    ren.render(escena, cam);
  }

  function mide(w, h) { W = Math.max(1, w); H = Math.max(1, h); ren.setPixelRatio(dprMax * escala); ren.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); mirando = false; }
  /* Un equipo lento: menos puntos primero y, si no basta, sin sombras. */
  function alivia() {
    if (escala > 0.55) { escala = Math.max(0.5, escala - 0.17); mide(W, H); return true; }
    if (ren.shadowMap.enabled) { ren.shadowMap.enabled = false; sol.castShadow = false; escena.traverse(o => { if (o.material) o.material.needsUpdate = true; }); return true; }
    return false;
  }
  const vp = new THREE.Vector3();
  function enPantalla(p, sube = 1) { vp.set(p.x - c, p.z + sube, p.y - c).project(cam); return { x: (vp.x + 1) / 2 * W, y: (1 - vp.y) / 2 * H, detras: vp.z > 1 }; }
  return { nuevaIsla, pinta, evento, mide, alivia, enPantalla, cabeza: () => serp.punta, info: () => ren.info.render };
}
