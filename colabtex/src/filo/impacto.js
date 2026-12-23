/* FILO: lo que la maza le hace al piso. Una onda con grietas donde cae el
   martillazo, la grieta larga del Terremoto, trozos de losa que saltan y polvo.
   Todo se crea al cargar y se reusa; lo mueve martillo.js. */
import * as THREE from 'three';
import { entorno } from './cuerpos.js';

const ONDAS = 3, TROZOS = 90, POLVO = 26, LARGO = 17;
const RUIDO = `float az(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  vec2 az2(vec2 p) { return vec2(az(p), az(p + 7.31)); }
  // distancia al borde entre celdas: grietas de losa
  float grieta(vec2 p) { vec2 n = floor(p), f = fract(p), mg, mr; float m = 9.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(i, j), r = g + az2(n + g) - f; float d = dot(r, r); if (d < m) { m = d; mr = r; mg = g; } }
    m = 9.; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { vec2 g = mg + vec2(i, j), r = g + az2(n + g) - f; if (dot(mr - r, mr - r) > .00001) m = min(m, dot(.5 * (mr + r), normalize(r - mr))); } return m; }`;

export function crea(ctx) {
  const { escena } = ctx, cosas = [], G = new THREE.Group(); escena.add(G);
  const piso = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); cosas.push(piso);
  const plano = (fs, un) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: un,
    vertexShader: 'varying vec2 u; void main() { u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: fs }), q = new THREE.Mesh(piso, m); q.visible = false; q.renderOrder = 3; G.add(q); cosas.push(m); return q; };
  // t: segundos; R: radio en metros. La grieta oscurece el piso (alfa) y brilla por dentro mientras está caliente
  const O = Array.from({ length: ONDAS }, () => { const u = { t: { value: 9 }, R: { value: 4 }, s: { value: 0 } }; return { u, m: plano(`varying vec2 u; uniform float t, R, s; ${RUIDO}
    void main() { float r = length(u); if (r > 1.) discard; vec2 p = u * R; float an = atan(u.y, u.x), cr = grieta(p * .8 + .07 * sin(p.yx * 6. + s) + .035 * sin(p.yx * 15.) + s);
      float hasta = .86 + .14 * az(vec2(floor(an * 5.), s)), v = smoothstep(hasta, hasta * .45, r) * smoothstep(0., .05, t);
      float g = smoothstep(.042 * v, .0, cr) * v, hondo = smoothstep(.12 * v, .0, cr) * v, cal = exp(-t * 1.9), hoyo = smoothstep(.34, .0, r) * .5;
      float f = t * 3.4, q = (r - f) * 11., onda = exp(-q * q) * smoothstep(1., .7, r) * exp(-t * 4.);
      vec3 c = vec3(2.6, 1.05, .22) * g * cal * (1.6 - r) + vec3(.62, .52, .42) * onda * .6;
      float a = (max(hondo * .85, hoyo * v)) * smoothstep(5., 3.2, t); gl_FragColor = vec4(c, a); }`, u) }; });
  const L = (() => { const u = { t: { value: 9 }, l: { value: 0 }, s: { value: 0 } }; return { u, m: plano(`varying vec2 u; uniform float t, l, s; ${RUIDO}
    float n1(float x) { float i = floor(x), f = fract(x); return mix(az(vec2(i, s)), az(vec2(i + 1., s)), f * f * (3. - 2. * f)) - .5; }
    void main() { float z = (1. - (u.y * .5 + .5)) * ${LARGO}., x = u.x * 1.7; if (1. - (u.y * .5 + .5) > 1. || z > l) discard; // z: metros desde los pies
      float curva = n1(z * .7) * .7 + n1(z * 2.3) * .35 + n1(z * 6.) * .12, an = (.20 + .10 * n1(z * 3.)) * smoothstep(0., 1.2, z) * smoothstep(l, l - 2.5, z) * smoothstep(0., .05, t), d = abs(x - curva);
      float rama = smoothstep(.05, .0, grieta(vec2(x, z) * .9)) * smoothstep(1.5, .3, d), g = smoothstep(an, an * .3, d) + rama * .6, cal = exp(-max(0., t - .3) * 1.5), punta = exp(-abs(z - l) * 1.4) * step(t, .6);
      vec3 c = vec3(2.8, 1.15, .25) * (g * cal * 1.3 + exp(-d * 3.5) * cal * .22 + exp(-d * 2.) * punta * .9); float a = clamp(smoothstep(an * 1.6, an * .5, d) + rama * .6, 0., .92) * smoothstep(6., 4., t); gl_FragColor = vec4(c, a); }`, u) }; })();

  // ---- trozos de losa: saltan, caen y se quedan un rato
  const gt = new THREE.DodecahedronGeometry(1, 0), mt = new THREE.MeshStandardMaterial({ color: 0x5d6168, roughness: .72, metalness: .05, envMap: entorno(ctx), envMapIntensity: 1.9, flatShading: true }); cosas.push(gt, mt);
  const T = new THREE.InstancedMesh(gt, mt, TROZOS); T.frustumCulled = false; T.instanceMatrix.setUsage(THREE.DynamicDrawUsage); G.add(T);
  const tr = Array.from({ length: TROZOS }, () => ({ t: 99, p: new THREE.Vector3(), v: new THREE.Vector3(), e: new THREE.Euler(), w: new THREE.Vector3(), s: new THREE.Vector3(.001, .001, .001), piso: 0, fijo: 0 })); let sig = 0;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), al = (a, b) => a + Math.random() * (b - a);
  function trozo(x, y, z, vx, vy, vz, s, fijo = 0) { const o = tr[sig]; sig = (sig + 1) % TROZOS; o.t = fijo ? -fijo : 0; o.p.set(x, y, z); o.v.set(vx, vy, vz); o.e.set(al(0, 6), al(0, 6), al(0, 6)); o.w.set(al(-9, 9), al(-9, 9), al(-9, 9)); o.s.set(s * al(.7, 1.3), s * al(.4, .8), s * al(.7, 1.3)); o.piso = y; o.fijo = fijo; }
  // ---- polvo: bocanadas bajas que se abren y se van
  const gp = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)), PA = new THREE.InstancedBufferAttribute(new Float32Array(POLVO * 4), 4), PB = new THREE.InstancedBufferAttribute(new Float32Array(POLVO * 2), 2); PA.setUsage(THREE.DynamicDrawUsage); PB.setUsage(THREE.DynamicDrawUsage); gp.setAttribute('a', PA); gp.setAttribute('b', PB); gp.instanceCount = POLVO;
  const mp = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'attribute vec4 a; attribute vec2 b; varying vec2 u; varying float o, k; void main() { u = uv * 2. - 1.; o = b.x; k = b.y; vec4 m = viewMatrix * vec4(a.xyz, 1.); o *= smoothstep(.8, 2.6, -m.z); m.xy += position.xy * a.w; gl_Position = projectionMatrix * m; }',
    fragmentShader: 'varying vec2 u; varying float o, k; void main() { float r = length(u); if (r > 1.) discard; float n = .75 + .25 * sin(u.x * 5. + k * 9.) * sin(u.y * 6. + k * 5.); float f = (1. - r) * (1. - r) * n; gl_FragColor = vec4(mix(vec3(.20, .19, .22), vec3(.42, .26, .15), k * .5), f * o); }' }); cosas.push(gp, mp);
  const POL = new THREE.Mesh(gp, mp); POL.frustumCulled = false; POL.renderOrder = 4; G.add(POL); const po = Array.from({ length: POLVO }, () => ({ t: 9, T: 1, p: new THREE.Vector3(), v: new THREE.Vector3(), s: 1, k: 0 })); let sp = 0;
  function polvo(x, y, z, vx, vz, s, T = 1) { const o = po[sp]; sp = (sp + 1) % POLVO; o.t = 0; o.T = T; o.p.set(x, y + s * .25, z); o.v.set(vx, .5, vz); o.s = s; o.k = Math.random(); }
  let so = 0, gr = null;

  return {
    onda(x, y, z, R) {
      const o = O[so]; so = (so + 1) % ONDAS; o.u.t.value = 0; o.u.R.value = R; o.u.s.value = Math.random() * 40; o.m.position.set(x, y + .02, z); o.m.scale.set(R * 2, 1, R * 2); o.m.visible = true;
      for (let i = 0; i < 26; i++) { const a = al(0, 6.283), r = al(.3, R * .7), v = al(2, 6); trozo(x + Math.sin(a) * r, y + .06, z + Math.cos(a) * r, Math.sin(a) * v, al(2.5, 7), Math.cos(a) * v, al(.05, .16)); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + al(-.2, .2), v = R * 1.5; polvo(x + Math.sin(a) * .8, y, z + Math.cos(a) * .8, Math.sin(a) * v, Math.cos(a) * v, al(1.4, 2.4), al(.7, 1.2)); }
    },
    terremoto(x, y, z, dx, dz) { L.u.t.value = 0; L.u.l.value = 0; L.u.s.value = Math.random() * 40; L.m.rotation.y = Math.atan2(-dx, -dz); L.m.position.set(x + dx * LARGO / 2, y + .025, z + dz * LARGO / 2); L.m.scale.set(3.4, 1, LARGO); L.m.visible = true; gr = { x, y, z, dx, dz, l: 0 }; },
    /* Al paso de la grieta se levantan losas a los dos lados. */
    cuadro(est, dt) {
      const g = est.grieta; if (gr) { const l = g ? g.l : gr.l; L.u.l.value = Math.max(L.u.l.value, l); while (gr.l < l - .5) { gr.l += .5; const s = Math.random() < .5 ? 1 : -1, q = al(.25, .75) * s, X = gr.x + gr.dx * gr.l - gr.dz * q, Z = gr.z + gr.dz * gr.l + gr.dx * q; trozo(X, gr.y - .08, Z, 0, 0, 0, al(.16, .34), .001); trozo(X, gr.y + .1, Z, gr.dx * 4 - gr.dz * q * 5, al(4, 8), gr.dz * 4 + gr.dx * q * 5, al(.06, .13)); if (gr.l % 1 < .5) polvo(X, gr.y, Z, -gr.dz * q * 2, gr.dx * q * 2, al(1, 1.8), .9); ctx.destellos?.chispas(X, gr.y + .1, Z, 5, { dir: { x: gr.dx * .4, y: 1, z: gr.dz * .4 }, abre: .7, v: 7, piso: gr.y, reparte: .2 }); } if (!g && L.u.t.value > .5) gr = null; }
      for (const o of [...O, L]) if (o.m.visible && (o.u.t.value += dt) > 6) o.m.visible = false;
      tr.forEach((o, i) => {
        if (o.t > 98) return; o.t += dt; let k = 1;
        if (o.fijo) { k = Math.min(1, o.t / .07); o.p.y = o.piso - .08 + .16 * k; if (o.t > 3.4) k = Math.max(0, 1 - (o.t - 3.4) / .5); if (o.t > 4) o.t = 99; }
        else { o.v.y -= 20 * dt; o.p.addScaledVector(o.v, dt); o.e.x += o.w.x * dt; o.e.y += o.w.y * dt; o.e.z += o.w.z * dt; if (o.p.y < o.piso + o.s.y * .4 && o.v.y < 0 && o.p.y > o.piso - .5) { o.p.y = o.piso + o.s.y * .4; o.v.y *= -.28; o.v.x *= .5; o.v.z *= .5; o.w.multiplyScalar(.4); } k = o.t > 2.2 ? Math.max(0, 1 - (o.t - 2.2) / .5) : 1; if (o.t > 2.8) o.t = 99; }
        T.setMatrixAt(i, M4.compose(o.p, Q.setFromEuler(o.e), S.copy(o.s).multiplyScalar(Math.max(k, .0001)))); T.instanceMatrix.needsUpdate = true;
      });
      let hay = 0; po.forEach((o, i) => { if (o.t >= o.T) { PB.array[i * 2] = 0; return; } hay++; o.t += dt; const f = o.t / o.T; o.v.multiplyScalar(Math.exp(-dt * 3.2)); o.p.addScaledVector(o.v, dt); PA.setXYZW(i, o.p.x, o.p.y, o.p.z, o.s * (.5 + 1.5 * Math.sqrt(f))); PB.setXY(i, .34 * Math.sin(Math.min(1, f * 5) * 1.57) * (1 - f), o.k); }); POL.visible = hay > 0; if (hay) PA.needsUpdate = PB.needsUpdate = true;
    },
    reinicia() { for (const o of [...O, L]) { o.m.visible = false; o.u.t.value = 9; } gr = null; tr.forEach((o, i) => { o.t = 99; T.setMatrixAt(i, M4.makeScale(1e-4, 1e-4, 1e-4)); }); T.instanceMatrix.needsUpdate = true; for (const o of po) o.t = 9; },
    calienta(si) { for (const o of [...O, L]) o.m.visible = si; POL.visible = si; },
    suelta() { escena.remove(G); T.dispose(); for (const c of cosas) c.dispose(); },
  };
}
