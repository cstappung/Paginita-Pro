// El escenario de Batalla de Rock: el festival «PATIO BASH» de noche. Lo arma `creaEscenario` una vez y
// `paso` lo mueve cada cuadro. No sabe de rockeros ni de cámaras: escena.js le pasa lo que necesita (X).
//
// La pieza central es la **pantalla LED** del fondo. No se dibuja en la escena: un shader la pinta una vez por
// cuadro en una textura chica (LED_W × LED_H, los píxeles de una pantalla LED de verdad) y esa textura la usan
// la pantalla, el reflejo del piso, el frente de la tarima, los tubos y las pantallas de los costados. Así un
// dibujo complicado cuesta lo mismo en pantalla completa que en una esquina.
import * as THREE from '../../vendor/three-0.160.0/three.module.min.js';
import { mergeGeometries } from '../../vendor/three-0.160.0/addons/utils/BufferGeometryUtils.js';

const LED_W = 320, LED_H = 120;
/* dónde está la pantalla (el piso calcula su reflejo con estos números) */
const PANTALLA = { x: 6.6, z: -4.55, y0: 0.45, alto: 4.9 };
/* las imágenes de la pantalla por tramo de la canción: el índice es `m` en LED_FRAG */
export const VISUALES = { rayos: 0, ciudad: 1, tunel: 2, atardecer: 3, llamas: 4, ondas: 5 };
const POR_TRAMO = { intro: [3], verse: [1, 5, 3], pre: [2, 5], chorus: [0, 2, 0], solo: [4, 0], break: [5, 1], outro: [3, 0] };

const LED_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;
uniform float uT, uBeat, uKick, uG, uM, uA, uF, uPod, uMx, uLogo, uDes;
uniform vec3 uC1, uC2; uniform float uMa, uMb; uniform sampler2D uTxt;
float h1(float n) { return fract(sin(n * 91.345) * 47453.545); }
float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.545); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { return 0.55 * ns(p) + 0.28 * ns(p * 2.1 + 3.0) + 0.17 * ns(p * 4.3 + 7.0); }
vec3 rayos(vec2 p) {   // viñeta de cómic: rayos que giran y una estrella que late con el bombo
  vec2 q = p - vec2(0.0, 0.5); float r = length(q), a = atan(q.y, q.x);
  float s = smoothstep(-0.12, 0.12, sin(a * 11.0 + uT * 0.55));
  vec3 c = mix(uC1 * 0.16, uC1 * 0.75, s) * (0.35 + 0.75 * r);
  vec2 g = fract(p * 15.0) - 0.5; c = mix(c, uC2 * 0.8, (1.0 - smoothstep(0.0, 0.08, length(g) - 0.42 * smoothstep(0.55, 1.35, r))) * 0.8);
  float st = 0.2 + 0.07 * uKick + 0.055 * cos(a * 12.0 - uT * 0.8);
  c = mix(c, uC2 * 1.25, 1.0 - smoothstep(0.0, 0.02, r - st)); c = mix(c, vec3(1.0, 0.96, 0.85), 1.0 - smoothstep(0.0, 0.02, r - st * 0.62));
  return c;
}
vec3 ciudad(vec2 p) {   // los edificios del telón de siempre, ahora un ecualizador
  vec3 c = mix(uC2 * 0.5, vec3(0.03, 0.01, 0.09), smoothstep(0.0, 0.85, p.y));
  float R = length((p - vec2(0.62, 0.66)) * vec2(1.0, 1.0)); c = mix(c, vec3(1.0, 0.92, 0.75) * 0.8, 1.0 - smoothstep(0.13, 0.14, R)); c += uC2 * 0.25 * exp(-R * 5.0);
  for (int k = 0; k < 2; k++) {
    float fk = float(k), n = 9.0 - 2.5 * fk, x = p.x * n + fk * 3.7, id = floor(x), fx = fract(x);
    float banda = mix(uG, uA, h1(id + 9.0 * fk)), v = 0.5 * banda + 0.5 * h1(id * 1.7 + floor(uBeat * 2.0) * 3.1) * (0.4 + 0.6 * uKick);
    float alto = (0.2 + 0.24 * h1(id + 5.0) + (0.12 + 0.24 * fk) * v) * (1.2 - 0.35 * fk);
    float d = step(p.y, alto) * step(0.05, fx) * step(fx, 0.95);
    vec3 e = mix(uC1 * 0.13, uC1 * 0.5, fk * 0.7 + 0.3 * p.y);
    vec2 w = vec2(fract(fx * 4.0), fract(p.y * 21.0)); float luz = step(0.25, w.x) * step(w.x, 0.8) * step(0.3, w.y) * step(0.42, h2(vec2(id * 4.0 + floor(fx * 4.0), floor(p.y * 21.0) + fk * 30.0)));
    e = mix(e, mix(uC2, vec3(1.0, 0.85, 0.45), 0.6) * 1.1, luz); e += uC1 * step(alto - 0.022, p.y) * 1.2;
    c = mix(c, e, d);
  }
  return c;
}
vec3 tunel(vec2 p) {   // hexágonos de neón que salen del centro con el pulso
  vec2 q = p - vec2(0.0, 0.5); float an = uT * 0.12; q = mat2(cos(an), -sin(an), sin(an), cos(an)) * q;
  vec2 b = abs(q); float r = max(b.x * 0.866 + b.y * 0.5, b.y) + 1e-3;
  float z = log(r) * 2.2 - uBeat * 0.5, l = abs(fract(z) - 0.5), id = floor(z);
  vec3 c = mix(uC1, uC2, step(0.5, h1(id))) * (0.06 / (l * l * 9.0 + 0.045)) * smoothstep(0.02, 0.5, r);
  float a = atan(q.y, q.x); c += uC2 * 0.35 * pow(max(0.0, cos(a * 3.0 + 1.57)), 40.0) * smoothstep(0.1, 0.8, r);
  return c * (0.55 + 0.45 * uKick) + vec3(1.0, 0.95, 0.9) * exp(-r * (15.0 - 6.0 * uKick)) * 0.9;
}
vec3 atardecer(vec2 p) {   // sol a rayas y una carretera de luz
  float hz = 0.34; vec3 c = mix(uC1 * 0.6, vec3(0.03, 0.01, 0.1), smoothstep(hz, 1.0, p.y));
  float r = length(p - vec2(0.0, 0.52)), sol = 1.0 - smoothstep(0.31, 0.318, r), y = (p.y - 0.2) * 2.0;
  float ray = step(0.5 - 0.5 * smoothstep(0.95, 0.2, p.y), fract(p.y * 17.0 - uT * 0.15));
  c = mix(c, mix(uC1 * 1.2, mix(uC2, vec3(1.0, 0.85, 0.4), 0.55) * 1.2, clamp(y, 0.0, 1.0)), sol * ray); c += uC1 * 0.3 * exp(-max(0.0, r - 0.3) * 6.0);
  float mt = hz + 0.17 * fbm(vec2(p.x * 3.0, 1.0)) * smoothstep(0.15, 1.1, abs(p.x)) * 1.7; c = mix(c, vec3(0.03, 0.01, 0.07) + uC2 * 0.55 * smoothstep(0.02, 0.0, abs(p.y - mt)), step(p.y, mt));
  if (p.y < hz) { float d = 0.12 / (hz - p.y + 0.012); vec2 g = vec2(p.x * d * 2.2, d + uBeat * 0.5); vec2 l = abs(fract(g) - 0.5); float ln = max(smoothstep(0.42, 0.5, l.x), smoothstep(0.4, 0.5, l.y)); c = mix(vec3(0.03, 0.0, 0.07), uC2 * (0.7 + 0.5 * uKick), ln * smoothstep(9.0, 1.0, d)); }
  return c;
}
vec3 llamas(vec2 p) {
  float n = fbm(vec2(p.x * 3.2, p.y * 2.0 - uT * 1.5)), m = fbm(vec2(p.x * 7.0 + 4.0, p.y * 4.0 - uT * 2.6));
  float f = n * 0.8 + m * 0.5 - p.y * (1.12 - 0.35 * uG - 0.2 * uKick) + 0.12;
  vec3 c = mix(vec3(0.05, 0.0, 0.02), vec3(0.75, 0.07, 0.02), smoothstep(0.08, 0.3, f)); c = mix(c, vec3(1.0, 0.45, 0.05), smoothstep(0.26, 0.46, f)); c = mix(c, vec3(1.0, 0.9, 0.5), smoothstep(0.46, 0.68, f));
  float ch = step(0.985, h2(floor(vec2(p.x * 40.0, p.y * 40.0 - uT * 14.0)))) * smoothstep(0.9, 0.2, p.y); return c + vec3(1.0, 0.6, 0.2) * ch;
}
vec3 ondas(vec2 p) {   // osciloscopio: cinco cuerdas que vibran con la canción
  vec3 c = mix(vec3(0.02, 0.01, 0.06), uC1 * 0.18, 1.0 - abs(p.y - 0.5) * 2.0);
  for (int i = 0; i < 5; i++) { float f = float(i), e = exp(-p.x * p.x * 0.9), am = (0.05 + 0.2 * mix(uG, uA, f / 4.0) + 0.09 * uKick) * e;
    float y = 0.5 + (f - 2.0) * 0.055 + am * sin(p.x * (5.0 + f * 2.3) + uT * (2.0 + f * 0.7)) * cos(p.x * 2.0 - uT + f);
    c += mix(uC1, uC2, f / 4.0) * 0.011 / (abs(p.y - y) + 0.008) * 0.75; }
  return c;
}
vec3 modo(float m, vec2 p) { return m < 0.5 ? rayos(p) : m < 1.5 ? ciudad(p) : m < 2.5 ? tunel(p) : m < 3.5 ? atardecer(p) : m < 4.5 ? llamas(p) : ondas(p); }
void main() {
  vec2 p = vec2((vUv.x - 0.5) * ${(PANTALLA.x * 2 / PANTALLA.alto).toFixed(3)}, vUv.y);
  // el cambio de imagen: una cortina en diagonal
  float co = uMx * 1.6 - 0.3, w = vUv.x * 0.7 + vUv.y * 0.3; vec3 c = w < co ? modo(uMb, p) : modo(uMa, p);
  c += vec3(1.0) * smoothstep(0.03, 0.0, abs(w - co)) * step(0.001, uMx) * step(uMx, 0.999);
  if (uPod > 0.01) {   // Star Power: todo azul, con relámpagos
    float l = dot(c, vec3(0.3, 0.5, 0.2)); vec3 z = vec3(0.05, 0.42, 0.95) * l * 1.3 + vec3(0.0, 0.03, 0.12);
    for (int i = 0; i < 3; i++) { float f = float(i), x = (h1(floor(uT * 7.0) + f * 17.0) - 0.5) * 2.4 + (fbm(vec2(p.y * 4.0, floor(uT * 7.0) + f)) - 0.5) * 0.7; z += vec3(0.4, 0.85, 1.0) * 0.012 / (abs(p.x - x) + 0.006) * step(0.4, h1(floor(uT * 7.0) * 1.3 + f)); }
    c = mix(c, z, uPod);
  }
  if (uLogo > 0.01) { vec4 k = texture2D(uTxt, (vUv - 0.5) * vec2(1.25, 1.35) / (1.0 + 0.05 * uKick) + 0.5); c = mix(c * mix(1.0, 0.35, uLogo), k.rgb * 1.1, k.a * uLogo); }
  c += uDes * vec3(0.7);
  gl_FragColor = vec4(min(c, vec3(1.6)), 1.0);
}`;

const VERT_PLANO = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

export function creaEscenario(X) {
  const { scene, S, SY, V, toon, mesh, G, canvasTex, TX, R, rr, catenary } = X;
  const C = c => new THREE.Color(c);
  const LED = {
    uT: { value: 0 }, uBeat: { value: 0 }, uKick: { value: 0 }, uG: { value: 0.4 }, uM: { value: 0.4 }, uA: { value: 0.4 }, uF: { value: 0 }, uPod: { value: 0 }, uMx: { value: 0 }, uLogo: { value: 0 }, uDes: { value: 0 },
    uC1: { value: C(0xff2a8a) }, uC2: { value: C(0x2ad8ff) }, uMa: { value: 3 }, uMb: { value: 3 }, uTxt: { value: null },
  };
  // --- la textura de la pantalla
  const rt = new THREE.WebGLRenderTarget(LED_W, LED_H, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  rt.texture.anisotropy = 4;
  const ledCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), ledEsc = new THREE.Scene();
  const ledM = new THREE.ShaderMaterial({ uniforms: LED, vertexShader: VERT_PLANO, fragmentShader: LED_FRAG, depthTest: false, depthWrite: false, toneMapped: false });
  ledEsc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), ledM));
  const letrero = (g, w, h, txt, px, rot = -0.035) => {   // «PATIO BASH» en letras de cómic
    g.clearRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.rotate(rot); g.font = `${px}px Bangers, Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const k = Math.min(1, w * 0.86 / g.measureText(txt).width); g.scale(k, k);
    g.lineWidth = px * 0.2; g.strokeStyle = '#120a22'; g.strokeText(txt, px * 0.03, px * 0.05);
    const gr = g.createLinearGradient(0, -px / 2, 0, px / 2); gr.addColorStop(0, '#fff3b0'); gr.addColorStop(0.45, '#ffcf3a'); gr.addColorStop(0.55, '#ff7ac0'); gr.addColorStop(1, '#a03cff');
    g.fillStyle = gr; g.fillText(txt, 0, 0); g.lineWidth = px * 0.025; g.strokeStyle = '#fff'; g.strokeText(txt, -px * 0.012, -px * 0.018); g.restore();
  };
  LED.uTxt.value = canvasTex(1024, 384, (g, w, h) => letrero(g, w, h, 'PATIO BASH', 210));

  const W = { uLed: { value: rt.texture }, uBri: { value: 0.8 }, uTb: LED.uT, uKick: LED.uKick, uBeat: LED.uBeat, uC1: LED.uC1, uC2: LED.uC2, uF: LED.uF };
  /* la textura con la trama de puntos de una pantalla LED (de lejos se funde sola) */
  const ledPantalla = (u0, v0, us, vs, nx, ny, bri = 1) => new THREE.ShaderMaterial({
    uniforms: { ...W, uZ: { value: new THREE.Vector4(u0, v0, us, vs) }, uN: { value: new THREE.Vector2(nx, ny) }, uK: { value: bri } }, fog: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D uLed; uniform vec4 uZ; uniform vec2 uN; uniform float uBri, uK; varying vec2 vUv;
      void main(){ vec3 c = texture2D(uLed, uZ.xy + vUv * uZ.zw).rgb; vec2 q = vUv * uN, f = fract(q) - 0.5; float px = max(fwidth(q.x), fwidth(q.y));
        float d = mix(1.35 * (1.0 - smoothstep(0.3, 0.48, length(f))) + 0.12, 1.0, smoothstep(0.18, 0.5, px));
        vec2 m = fract(q / 20.0); float j = mix(0.72, 1.0, step(0.03, m.x) * step(0.03, m.y));
        gl_FragColor = vec4(c * d * j * uBri * uK, 1.0); }`,
  });

  // --- materiales del escenario
  const metal = toon(0x5b6274), negro = toon(0x17161f), negroM = toon(0x24222e), cromo = toon(0xc9ccd8);
  const basico = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
  const lote = new Map();   // piezas quietas del mismo material, en una sola malla
  const pon = (mat, geo, pos = [0, 0, 0], rot = [0, 0, 0], esc = [1, 1, 1]) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); g.clearGroups(); for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
    g.applyMatrix4(new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V(...esc)));
    if (!lote.has(mat)) lote.set(mat, []); lote.get(mat).push(g);
  };
  const barra = (mat, a, b, r, n = 5) => {
    const d = V().subVectors(b, a), L = d.length(), g = new THREE.CylinderGeometry(r, r, L, n, 1, true), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
    g.applyQuaternion(q); const c = V().addVectors(a, b).multiplyScalar(0.5); pon(mat, g, [c.x, c.y, c.z]);
  };
  /* celosía de aluminio de `a` a `b`: cuatro largueros y las diagonales */
  const celosia = (a, b, l = 0.2, r = 0.028) => {
    const eje = V().subVectors(b, a), L = eje.length(); eje.normalize(); const u = Math.abs(eje.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), v = V().crossVectors(eje, u).normalize(); u.crossVectors(v, eje).normalize();
    const esq = (k, t) => a.clone().addScaledVector(eje, t).addScaledVector(u, (k & 1 ? 1 : -1) * l).addScaledVector(v, (k & 2 ? 1 : -1) * l);
    for (let k = 0; k < 4; k++) barra(metal, esq(k, 0), esq(k, L), r, 6);
    const n = Math.max(1, Math.round(L / (l * 2.6)));
    for (let i = 0; i < n; i++) for (const [p, q] of [[0, 1], [2, 3], [0, 2], [1, 3]]) barra(metal, esq(i % 2 ? p : q, L * i / n), esq(i % 2 ? q : p, L * (i + 1) / n), r * 0.6, 4);
  };

  /* ---------- el cielo, la ciudad y la feria ---------- */
  scene.background = C(0x090616);
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(260, 24, 14), new THREE.ShaderMaterial({
    uniforms: W, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; uniform vec3 uC1, uC2; uniform float uTb, uF;
      void main(){ float y = vP.y; vec3 c = mix(vec3(0.24, 0.075, 0.2), vec3(0.055, 0.03, 0.14), smoothstep(-0.02, 0.24, y)); c = mix(c, vec3(0.008, 0.007, 0.03), smoothstep(0.2, 0.75, y));
        c += vec3(0.32, 0.11, 0.05) * exp(-max(0.0, y) * 16.0) * 0.8;
        float a = atan(vP.x, vP.z), o = sin(a * 5.0 + uTb * 0.05) + 0.5 * sin(a * 11.0 - uTb * 0.08), b = exp(-pow((y - 0.42 - 0.06 * o) * 7.0, 2.0));
        c += mix(uC1, uC2, 0.5 + 0.5 * sin(a * 3.0 + uTb * 0.06)) * b * (0.05 + 0.1 * uF) * (0.7 + 0.3 * sin(a * 60.0 + o * 4.0));
        gl_FragColor = vec4(c, 1.0); }`,
  })); cielo.renderOrder = -10; cielo.frustumCulled = false; scene.add(cielo);
  { const sp = []; for (let i = 0; i < 900; i++) { const th = R() * Math.PI * 2, y = 0.12 + 0.86 * R(), q = Math.sqrt(1 - y * y); sp.push(q * Math.cos(th) * 240, y * 240, q * Math.sin(th) * 240); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfd6ff, size: 1.3, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.6, depthWrite: false }))); }
  const luna = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.moon, fog: false, transparent: true, depthWrite: false, color: 0xffe9d0 })); luna.position.set(-58, 58, -150); luna.scale.setScalar(44); scene.add(luna);
  // la ciudad, pintada en un cilindro: dos filas de edificios con ventanas
  const urbe = canvasTex(2048, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (const [col, base, alto, n] of [['#1b1236', 60, 120, 70], ['#0d0a1e', 30, 88, 90]]) for (let i = 0; i < n; i++) {
      const bw = 16 + R() * 34, x = R() * (w - bw), bh = base + R() * R() * alto; g.fillStyle = col; g.fillRect(x, h - bh, bw, bh); if (R() < 0.3) g.fillRect(x + bw / 2 - 1, h - bh - 16, 2, 16);
      for (let y = h - bh + 5; y < h - 6; y += 7) for (let q = x + 3; q < x + bw - 4; q += 6) if (R() < 0.3) { g.fillStyle = ['#ffcf7a', '#ffb45a', '#9ad8ff', '#ff8ac0'][R() * 4 | 0]; g.globalAlpha = 0.35 + R() * 0.5; g.fillRect(q, y, 2.6, 3); g.globalAlpha = 1; }
    }
  }, { repeat: [2, 1] }); urbe.wrapT = THREE.ClampToEdgeWrapping;
  const muro = new THREE.Mesh(new THREE.CylinderGeometry(105, 105, 30, 48, 1, true), new THREE.MeshBasicMaterial({ map: urbe, side: THREE.BackSide, transparent: true, fog: false, depthWrite: false })); muro.position.y = 13; muro.renderOrder = -8; scene.add(muro);
  // la rueda de la feria
  const rueda = new THREE.Group(); rueda.position.set(27, 14.5, -34); rueda.rotation.y = -0.55; scene.add(rueda);
  {
    const pts = [], col = [], c = C(0); const Rr = 12, BR = [[2.4, 0.5, 1.5], [0.4, 1.6, 2.6], [2.4, 1.7, 0.5]];
    for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; pts.push(Math.cos(a) * Rr, Math.sin(a) * Rr, 0); c.setRGB(...BR[i % 3]); col.push(c.r, c.g, c.b); }
    for (let k = 0; k < 12; k++) for (let j = 1; j < 8; j++) { const a = k / 12 * Math.PI * 2; pts.push(Math.cos(a) * Rr * j / 8, Math.sin(a) * Rr * j / 8, 0); c.setRGB(...BR[k % 3]).multiplyScalar(0.6); col.push(c.r, c.g, c.b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const lp = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.5, map: TX.glow, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); rueda.add(lp);
    const seg = []; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, b = (k + 1) / 12 * Math.PI * 2; seg.push(0, 0, 0, Math.cos(a) * Rr, Math.sin(a) * Rr, 0, Math.cos(a) * Rr, Math.sin(a) * Rr, 0, Math.cos(b) * Rr, Math.sin(b) * Rr, 0); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3)); rueda.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x4a3c78, fog: false })));
    const pie = new THREE.BufferGeometry(); pie.setAttribute('position', new THREE.Float32BufferAttribute([27, 14.5, -34, 21, 0, -31, 27, 14.5, -34, 33, 0, -37], 3)); scene.add(new THREE.LineSegments(pie, new THREE.LineBasicMaterial({ color: 0x3a2f60, fog: false })));
  }
  // carpas de la feria, a los costados del público
  const lona = [canvasTex(128, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff0d8' : '#e0356a'; g.fillRect(i * 16, 0, 16, h); } }), canvasTex(128, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff0d8' : '#2a8ad0'; g.fillRect(i * 16, 0, 16, h); } })].map(m => new THREE.MeshBasicMaterial({ map: m, color: 0x7a6474 }));
  const adentro = basico(0.8, 0.42, 0.2);
  [[-17, 4], [-18.5, 11], [-19, 18], [17.5, 5], [18.5, 12.5], [19, 20]].forEach(([x, z], i) => {
    pon(lona[i % 2], new THREE.ConeGeometry(2.7, 1.7, 12, 1, true), [x, 3.9, z]); pon(adentro, new THREE.CylinderGeometry(2.0, 2.0, 1.5, 12, 1, true), [x, 2.2, z]); pon(lona[1 - i % 2], new THREE.CylinderGeometry(2.45, 2.5, 0.5, 12, 1, true), [x, 2.95, z]); pon(negroM, new THREE.CylinderGeometry(2.1, 2.1, 1.45, 12, 1, true), [x, 0.72, z]);
  });
  // el suelo del recinto
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(120, 48).rotateX(-Math.PI / 2), toon(0x7a6cb0, { map: TX.grass })); suelo.position.y = -0.01; scene.add(suelo);
  const patio = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), toon(0xc4b8e8, { map: TX.patio })); patio.position.set(0, 0.01, 9); patio.receiveShadow = true; scene.add(patio);

  /* ---------- la tarima ---------- */
  const AN = 9.0, ZA = 3.05, ZT = -5.0;   // medio ancho, borde de adelante y de atrás
  const tablas = canvasTex(512, 512, (g, w, h) => {
    const n = 8, ph = h / n;
    for (let i = 0; i < n; i++) { const l = 44 + R() * 20; g.fillStyle = `rgb(${l + 6},${l},${l + 10})`; g.fillRect(0, i * ph, w, ph); for (let k = 0; k < 22; k++) { g.strokeStyle = `rgba(${R() < 0.5 ? '0,0,0' : '150,130,170'},${0.04 + R() * 0.07})`; g.lineWidth = 1 + R() * 2; const y = (i + R()) * ph; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + R() * 4 - 2); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.8)'; g.fillRect(0, i * ph, w, 2.5); g.fillRect(R() * w, i * ph, 2.5, ph); }
  }, { repeat: [3, 2] });
  const pisoM = new THREE.MeshLambertMaterial({ color: 0xffffff, map: tablas });
  /* el reflejo de la pantalla en el piso: el rayo que rebota se cruza con el plano de la pantalla y se lee la
     textura ahí, más borrosa cuanto más lejos (sus mipmaps). Sin volver a dibujar nada */
  pisoM.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, W);
    sh.vertexShader = 'varying vec3 vPw;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvPw = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vPw; uniform sampler2D uLed; uniform float uBri, uKick; uniform vec3 uC1, uC2;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 vd = normalize(vPw - cameraPosition); float veta = diffuseColor.r * 14.0; vec3 rd = vec3(vd.x + (veta - 0.8) * 0.035, -vd.y, vd.z);
        float fr = 0.22 + 0.95 * pow(1.0 - clamp(-vd.y, 0.0, 1.0), 3.0);
        if (rd.z < -0.02) { float tt = (${PANTALLA.z.toFixed(2)} - vPw.z) / rd.z; vec3 q = vPw + rd * tt; vec2 uvL = vec2(q.x / ${(PANTALLA.x * 2).toFixed(2)} + 0.5, (q.y - ${(SY + PANTALLA.y0).toFixed(2)}) / ${PANTALLA.alto.toFixed(2)});
          float bo = smoothstep(-0.06, 0.1, uvL.x) * smoothstep(1.06, 0.9, uvL.x) * smoothstep(-0.15, 0.05, uvL.y) * smoothstep(1.15, 0.8, uvL.y);
          totalEmissiveRadiance += textureLod(uLed, clamp(uvL, 0.0, 1.0), clamp(1.5 + tt * 0.28, 0.0, 5.0)).rgb * bo * fr * uBri * (0.7 + 0.5 * veta); }
        float ch = exp(-abs(vPw.x - ${(AN - 0.25).toFixed(2)}) * 1.6) ; ch += exp(-abs(vPw.x + ${(AN - 0.25).toFixed(2)}) * 1.6); totalEmissiveRadiance += mix(uC1, uC2, step(0.0, vPw.x)) * ch * 0.12; }`);
  };
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(AN * 2, ZA - ZT).rotateX(-Math.PI / 2), pisoM); piso.position.set(0, SY + 0.001, (ZA + ZT) / 2); piso.receiveShadow = true; scene.add(piso);
  pon(negro, new THREE.BoxGeometry(AN * 2, SY - 0.03, ZA - ZT - 0.1), [0, (SY - 0.03) / 2, (ZA + ZT) / 2]);
  pon(negroM, new THREE.BoxGeometry(AN * 2 + 0.16, 0.34, 0.2), [0, SY - 0.175, ZA]);
  // el borde: una tira de luz que corre con el pulso, y paneles con la imagen de la pantalla en el frente
  const tiraM = (n, vert = false) => new THREE.ShaderMaterial({ uniforms: W, fog: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vUv; uniform float uBeat, uKick, uF, uTb; uniform vec3 uC1, uC2; void main(){ float x = ${vert ? 'vUv.y' : 'abs(vUv.x - 0.5) * 2.0'}, q = floor(x * ${n.toFixed(1)}), f = fract(x * ${n.toFixed(1)});
      float o = fract(q / 12.0 - uBeat * 0.5), l = 0.3 + 1.5 * pow(1.0 - o, 4.0) + 0.7 * uKick * uF; gl_FragColor = vec4(mix(uC1, uC2, smoothstep(0.25, 0.75, fract(q / 24.0 + uBeat * 0.125))) * l * (0.35 + 0.65 * step(0.14, f) * step(f, 0.86)) + 0.12 * l, 1.0); }` });
  const tira = new THREE.Mesh(new THREE.PlaneGeometry(AN * 2, 0.07), tiraM(70)); tira.position.set(0, SY - 0.1, ZA + 0.105); scene.add(tira);
  const frente = new THREE.Mesh(new THREE.PlaneGeometry(AN * 2 - 0.6, 0.95), ledPantalla(0, 0.12, 1, 0.26, 190, 11, 0.5)); frente.position.set(0, SY - 0.93, ZA - 0.04); scene.add(frente);
  // valla de seguridad
  for (let i = -5; i <= 5; i++) { const x = i * 1.72; pon(metal, new THREE.BoxGeometry(1.66, 0.05, 0.05), [x, 1.12, 4.25]); pon(negroM, new THREE.BoxGeometry(1.62, 0.95, 0.03), [x, 0.6, 4.25]); pon(metal, new THREE.BoxGeometry(0.05, 1.12, 0.05), [x - 0.83, 0.56, 4.25]); }

  /* ---------- la pantalla del fondo ---------- */
  const pH = PANTALLA.alto, pY = SY + PANTALLA.y0 + pH / 2;
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(PANTALLA.x * 2, pH), ledPantalla(0, 0, 1, 1, 240, 89)); pantalla.position.set(0, pY, PANTALLA.z); scene.add(pantalla);
  pon(negro, new THREE.BoxGeometry(PANTALLA.x * 2 + 0.3, pH + 0.3, 0.2), [0, pY, PANTALLA.z - 0.12]);
  pon(negro, new THREE.BoxGeometry(AN * 2, 7.4, 0.12), [0, SY + 3.4, ZT - 0.02]);
  // tubos de luz a los lados de la pantalla
  const tuboM = tiraM(16, true), tubos = [];
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const x = s * (6.95 + k * 0.5), h = 4.6 - k * 0.7; pon(negroM, new THREE.BoxGeometry(0.16, h + 0.1, 0.1), [x, SY + 0.35 + h / 2, -4.4 + k * 0.12]); tubos.push(new THREE.PlaneGeometry(0.09, h).translate(x, SY + 0.35 + h / 2, -4.34 + k * 0.12)); }
  scene.add(new THREE.Mesh(mergeGeometries(tubos), tuboM));

  /* ---------- la estructura ---------- */
  const YA = SY + 6.7, YB = SY + 5.75, ZF = 2.6, ZB = -3.75, XT = 8.45;
  for (const s of [-1, 1]) { celosia(V(s * XT, 0, ZF), V(s * XT, YA, ZF), 0.22); celosia(V(s * XT, SY, ZB), V(s * XT, YB + 0.3, ZB), 0.18); celosia(V(s * XT, YA, ZF), V(s * XT, YB + 0.3, ZB), 0.17); }
  celosia(V(-XT, YB, ZB), V(XT, YB, ZB), 0.18);
  { // el arco de adelante
    const n = 8, P = i => { const u = i / n * 2 - 1; return V(u * XT, YA + 1.15 * (1 - u * u), ZF); }; for (let i = 0; i < n; i++) celosia(P(i), P(i + 1), 0.2);
    const tubo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => P(i).add(V(0, 0.27, 0.24)))), 48, 0.035, 5); scene.add(new THREE.Mesh(tubo, tiraM(60))); }
  // el techo de lona oscura entre el arco y la viga de atrás
  { const g = new THREE.PlaneGeometry(XT * 2, 1, 16, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / XT, at = p.getY(i) > 0; p.setXYZ(i, p.getX(i), at ? YB + 0.45 + 0.5 * (1 - u * u) : YA + 0.35 + 1.15 * (1 - u * u), at ? ZB - 0.4 : ZF); } g.computeVertexNormals(); scene.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x1c1830, side: THREE.DoubleSide }))); }
  // el letrero de neón del arco
  const neonT = canvasTex(1024, 256, (g, w, h) => {
    g.font = '190px Bangers, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    { const k = Math.min(1, w * 0.9 / g.measureText('PATIO BASH').width); g.translate(w / 2, h / 2); g.scale(k, k); g.translate(-w / 2, -h / 2); }
    for (const [lw, a] of [[34, 0.1], [22, 0.16], [12, 0.3]]) { g.lineWidth = lw; g.strokeStyle = `rgba(255,60,170,${a})`; g.strokeText('PATIO BASH', w / 2, h / 2); }
    g.lineWidth = 6; g.strokeStyle = '#ff9ad8'; g.strokeText('PATIO BASH', w / 2, h / 2); g.lineWidth = 2.2; g.strokeStyle = '#fff'; g.strokeText('PATIO BASH', w / 2, h / 2);
  });
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), new THREE.MeshBasicMaterial({ map: neonT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); neon.position.set(0, YA + 1.0, ZF + 0.34); scene.add(neon);

  // parlantes colgados (en curva) y subgraves en el suelo
  const rejilla = toon(0x4a4858, { map: TX.grill });
  for (const s of [-1, 1]) {
    for (let k = 0; k < 8; k++) { const y = YA - 0.9 - k * 0.46, z = ZF + 0.55 - k * k * 0.018, a = 0.03 + k * 0.045; pon(negroM, new THREE.BoxGeometry(1.35, 0.42, 0.6), [s * (XT + 0.95), y, z], [a, -s * 0.18, 0]); pon(rejilla, new THREE.PlaneGeometry(1.25, 0.35), [s * (XT + 0.95) - s * 0.055, y - 0.31 * Math.sin(a), z + 0.305], [a, -s * 0.18, 0]); }
    celosia(V(s * XT, YA, ZF), V(s * (XT + 1.7), YA, ZF), 0.13);
  }
  const conoG = new THREE.CylinderGeometry(0.3, 0.1, 0.16, 24, 1, true).rotateX(Math.PI / 2), conoM = toon(0x4a4a58, { side: THREE.DoubleSide }), tapaM = toon(0x2c2b38);
  for (const s of [-1, 1]) for (const [x, y, w, h] of [[6.2, 0, 1.6, 0.9], [7.9, 0, 1.6, 0.9], [7.05, 0.9, 1.6, 0.9]]) {
    pon(negroM, new THREE.BoxGeometry(w, h - 0.03, 0.8), [s * x, y + h / 2, 3.72]);
    for (const q of [-1, 1]) { const cg = new THREE.Group(); cg.position.set(s * x + q * 0.38, y + h / 2, 4.08); scene.add(cg); mesh(cg, conoG, conoM, { scale: 1.08, outline: 0 }); mesh(cg, G('dcap', () => new THREE.SphereGeometry(0.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2)), tapaM, { pos: [0, 0, -0.06], outline: 0 }); cg.userData.z = 4.08; S.cones.push(cg); }
  }

  // amplificadores: un muro a cada lado de la batería (S.amps: los dos que reciben los ataques)
  const dorado = toon(0xd8a840), led = basico(3, 0.35, 0.2), logoM = new THREE.MeshBasicMaterial({ map: TX.ampLogo, transparent: true });
  const amp = (x, z, ry, principal) => {
    const g = new THREE.Group(); g.position.set(x, SY, z); g.rotation.y = ry; g.updateMatrix(); const P = (m, geo, pos) => { const k = geo.clone().translate(...pos); k.applyMatrix4(g.matrix); pon(m, k); };
    for (const y of [0.5, 1.5]) { P(negro, new THREE.BoxGeometry(1.08, 0.97, 0.55), [0, y, 0]); P(rejilla, new THREE.PlaneGeometry(0.94, 0.82), [0, y, 0.281]); for (const [w, h, a, b] of [[0.98, 0.018, 0, 0.42], [0.98, 0.018, 0, -0.42], [0.018, 0.86, 0.48, 0], [0.018, 0.86, -0.48, 0]]) P(dorado, new THREE.BoxGeometry(w, h, 0.02), [a, y + b, 0.283]); P(logoM, new THREE.PlaneGeometry(0.42, 0.13), [0, y + 0.3, 0.296]); }
    P(negro, new THREE.BoxGeometry(1.08, 0.34, 0.46), [0, 2.17, -0.02]); P(dorado, new THREE.BoxGeometry(0.96, 0.13, 0.02), [0, 2.15, 0.215]); for (let k = 0; k < 7; k++) P(negro, new THREE.CylinderGeometry(0.024, 0.024, 0.03, 8).rotateX(Math.PI / 2), [-0.36 + k * 0.11, 2.15, 0.235]); P(led, new THREE.SphereGeometry(0.02, 8, 6), [0.43, 2.15, 0.235]);
    if (principal) { scene.add(g); S.amps.push(g); }
  };
  amp(-4.6, -3.55, 0.12, true); amp(4.6, -3.55, -0.12, true); amp(-3.45, -3.75, 0.05); amp(3.45, -3.75, -0.05); amp(-5.75, -3.3, 0.22); amp(5.75, -3.3, -0.22);
  // retornos (monitores de piso): una cuña con su rejilla
  const cuna = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.62, 0); s.lineTo(0.5, 0.16); s.lineTo(0.12, 0.42); s.lineTo(0, 0.36); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: false }).translate(0, 0, -0.45).rotateY(Math.PI / 2); })();
  for (const [x, r] of [[-5.2, 0.25], [-3.0, 0.12], [3.0, -0.12], [5.2, -0.25]]) pon(negroM, cuna, [x, SY, 2.9], [0, r, 0]);

  /* ---------- la batería, en su tarima ---------- */
  pon(negroM, new THREE.CylinderGeometry(1.95, 2.0, 0.3, 40).scale(1, 1, 0.68), [0, SY + 0.15, -2.7]);
  { const g = new THREE.CylinderGeometry(2.0, 2.02, 0.2, 48, 1, true, -1.25, 2.5).scale(1, 1, 0.68); const m = ledPantalla(0.2, 0.3, 0.6, 0.12, 90, 4, 0.9); const o = new THREE.Mesh(g, m); o.position.set(0, SY + 0.16, -2.7); scene.add(o); }
  const kit = new THREE.Group(); kit.position.set(0, SY + 0.3, -2.85); scene.add(kit);
  const brillo = canvasTex(128, 64, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#ff5aa8'); k.addColorStop(0.5, '#d01a6a'); k.addColorStop(1, '#6a0a4a'); g.fillStyle = k; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = R() < 0.6 ? '#ffd0ea' : '#fff'; g.globalAlpha = 0.15 + R() * 0.6; g.fillRect(R() * w, R() * h, 1.2, 1.2); } g.globalAlpha = 1; });
  const casco = toon(0xffffff, { map: brillo }), parche = toon(0xf4eee4), platoM = toon(0xf0bc48, { side: THREE.DoubleSide });
  const bombo = new THREE.Group(); bombo.position.set(0, 0.36, 0.85); kit.add(bombo); S.kick = bombo;
  mesh(bombo, new THREE.CylinderGeometry(0.37, 0.37, 0.44, 32).rotateX(Math.PI / 2), casco, { outline: 0.012, shadow: true });
  mesh(bombo, new THREE.CircleGeometry(0.355, 32), toon(0xffffff, { map: TX.drumHead }), { pos: [0, 0, 0.226], outline: 0 });
  for (const z of [0.215, -0.2]) mesh(bombo, new THREE.TorusGeometry(0.37, 0.022, 8, 32), cromo, { pos: [0, 0, z], outline: 0 });
  const tambor = (x, y, z, r, h, tilt) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.x = tilt; kit.add(g); mesh(g, new THREE.CylinderGeometry(r, r, h, 22), casco, { outline: 0.01 }); mesh(g, new THREE.CylinderGeometry(r * 0.97, r * 0.97, 0.01, 22), parche, { pos: [0, h / 2 + 0.004, 0], outline: 0 }); for (const s of [-1, 1]) mesh(g, G('aro' + r, () => new THREE.TorusGeometry(r, 0.011, 6, 24).rotateX(Math.PI / 2)), cromo, { pos: [0, s * h / 2, 0], outline: 0 }); };
  tambor(0.22, 0.62, 0.42, 0.17, 0.13, 0.25); tambor(0.13, 0.86, 0.72, 0.14, 0.17, 0.5); tambor(-0.19, 0.86, 0.72, 0.15, 0.19, 0.5); tambor(-0.5, 0.42, 0.42, 0.21, 0.4, 0.1); tambor(0.62, 0.4, 0.25, 0.2, 0.36, 0.1);
  const fierro = (a, b) => mesh(kit, new THREE.CylinderGeometry(0.009, 0.012, 1, 6), cromo, { pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], scale: [1, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), 1], outline: 0 });
  const plato = (x, y, z, r, tilt) => { fierro([x, 0, z], [x, y, z]); for (const a of [0.5, 2.6, 4.7]) { const m = mesh(kit, G('patap', () => new THREE.CylinderGeometry(0.007, 0.007, 0.36, 5).translate(0, -0.18, 0)), cromo, { pos: [x, 0.3, z], outline: 0 }); m.rotation.set(Math.sin(a) * 0.6, 0, Math.cos(a) * 0.6); }
    return mesh(kit, new THREE.LatheGeometry([[0, 0.03], [r * 0.2, 0.024], [r * 0.24, 0.008], [r, -0.012], [r, -0.016], [0, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 28), platoM, { pos: [x, y, z], rot: [tilt, 0, x > 0 ? -0.2 : 0.2], outline: 0.006 }); };
  S.cym = [plato(0.5, 0.95, 0.38, 0.18, 0.05), plato(0.64, 1.38, 0.72, 0.32, 0.3), plato(-0.64, 1.25, 0.62, 0.35, 0.25), plato(-0.95, 1.42, 0.3, 0.3, 0.2)]; S.cym.forEach(c => c.userData.r0 = c.rotation.x);
  mesh(kit, new THREE.CylinderGeometry(0.2, 0.22, 0.58, 14), negroM, { pos: [0, 0.29, -0.05], outline: 0.012 });

  /* ---------- focos móviles: haces con neblina ---------- */
  const hazM = () => new THREE.ShaderMaterial({
    uniforms: { uColor: { value: C(0xfff0b0) }, uI: { value: 0.2 }, uTb: LED.uT },
    vertexShader: 'varying float vY; varying vec3 vN, vV, vQ; void main(){ vY = uv.y; vec4 w = modelMatrix * vec4(position, 1.0); vQ = w.xyz; vec4 mv = viewMatrix * w; vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform vec3 uColor; uniform float uI, uTb; varying float vY; varying vec3 vN, vV, vQ;
      void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.2), y = max(vY, 0.0);
        float n = 0.75 + 0.25 * sin(vQ.x * 1.7 + uTb * 0.5 + sin(vQ.y * 1.3 - uTb * 0.35) * 1.6) * sin(vQ.z * 1.1 - uTb * 0.4 + vQ.y * 0.9);
        gl_FragColor = vec4((uColor + 0.35 * pow(y, 6.0)) * uI * (pow(y, 1.8) + 0.08 * y) * f * n, 1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const cabezal = G('cabezal', () => new THREE.CylinderGeometry(0.17, 0.21, 0.42, 14).rotateX(Math.PI / 2));
  const foco = (pos, tgt, len, base, rad) => {
    const g = new THREE.Group(); g.position.copy(pos); scene.add(g); mesh(g, cabezal, negroM, { outline: 0 });
    const lens = new THREE.MeshBasicMaterial({ color: C(0xffffff) }); mesh(g, G('lente', () => new THREE.CircleGeometry(0.17, 18)), lens, { pos: [0, 0, 0.215], outline: 0 });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5, fog: false })); glow.position.z = 0.3; glow.scale.setScalar(1.15); g.add(glow);
    const cg = new THREE.CylinderGeometry(0.15, rad, len, 20, 1, true); cg.translate(0, -len / 2, 0); cg.rotateX(-Math.PI / 2);
    const beam = new THREE.Mesh(cg, hazM()); g.add(beam); S.cans.push({ g, tgt, lens, glow, beam, base });
  };
  [[-6.6, 'p1'], [-4.0, 'p1'], [-1.4, 'singer'], [1.4, 'singer'], [4.0, 'p2'], [6.6, 'p2']].forEach(([x, t]) => foco(V(x, SY + 5.3, -3.5), t, 9, 0.3, 1.25));
  for (const s of [-1, 1]) { foco(V(s * 8.0, SY + 0.3, -3.2), s < 0 ? 'p1' : 'p2', 9, 0.24, 1.0); foco(V(s * 5.2, YA + 0.45, ZF - 0.1), s < 0 ? 'p1' : 'p2', 8, 0.16, 1.3); }

  /* ---------- guirnaldas y faroles sobre el público ---------- */
  const focosP = [], cuerda = new THREE.LineBasicMaterial({ color: 0x2a2440 });
  const guirnalda = (a, b, sag) => { const pts = catenary(a, b, sag, 22); scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cuerda)); const c = new THREE.CatmullRomCurve3(pts), n = Math.floor(c.getLength() / 0.75); for (let i = 1; i < n; i++) focosP.push(c.getPointAt(i / n)); return pts; };
  const postes = [[-13.5, 7.5], [13.5, 7.5], [-13.5, 17], [13.5, 17]].map(([x, z]) => { barra(negroM, V(x, 0, z), V(x, 6.6, z), 0.08, 6); return V(x, 6.5, z); });
  const TI = V(-XT, YA - 0.2, ZF + 0.2), TD = V(XT, YA - 0.2, ZF + 0.2);
  const largas = [guirnalda(TI, postes[0], 1.0), guirnalda(TD, postes[1], 1.0), guirnalda(postes[0], postes[2], 1.1), guirnalda(postes[1], postes[3], 1.1), guirnalda(TI, postes[1], 2.0), guirnalda(TD, postes[0], 2.0)]; void largas;
  const bulbos = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6).scale(1, 1.25, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: false }), focosP.length);
  const BC = [[2.6, 1.5, 0.5], [2.4, 0.5, 1.4], [2.6, 1.7, 0.7], [0.5, 1.5, 2.6]], d = new THREE.Object3D(), c0 = C(0);
  focosP.forEach((p, i) => { d.position.copy(p); d.position.y -= 0.08; d.updateMatrix(); bulbos.setMatrixAt(i, d.matrix); bulbos.setColorAt(i, c0.setRGB(...BC[i % BC.length])); });
  scene.add(bulbos); S.bulbs = { mesh: bulbos, BC, n: focosP.length };
  const farolM = new THREE.MeshBasicMaterial({ map: TX.lantern, color: new THREE.Color(1.3, 0.95, 0.85) }), tapa = toon(0x1b1626);
  const farol = (p, t) => { const g = new THREE.Group(); g.position.copy(p); scene.add(g); const b = new THREE.Group(); b.position.y = -0.2 - t; g.add(b); mesh(b, G('farolG', () => new THREE.SphereGeometry(1, 18, 12)), farolM, { scale: [t, t * 0.85, t], outline: 0 }); for (const s of [-1, 1]) mesh(b, G('farolT', () => new THREE.CylinderGeometry(0.38, 0.42, 0.14, 12)), tapa, { pos: [0, s * t * 0.85, 0], scale: t, outline: 0 }); S.lanterns.push({ pivot: g, ph: R() * 6 }); };
  largas.slice(0, 4).forEach(p => { for (const u of [0.35, 0.65]) farol(p[Math.round(u * (p.length - 1))], rr(0.34, 0.46)); });

  /* ---------- pantallas de los costados con el nombre de quien toca ---------- */
  const lados = [-1, 1].map(s => {
    const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false }), g = new THREE.Group(); g.position.set(s * 13.0, 5.4, 2.6); g.rotation.y = -s * 0.32; scene.add(g);
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(2.7, 4.8), ledPantalla(s < 0 ? 0.02 : 0.76, 0, 0.22, 1, 54, 96, 0.55))); const n = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.6), m); n.position.z = 0.03; g.add(n);
    g.updateMatrix(); const caja = new THREE.BoxGeometry(2.95, 5.05, 0.2).translate(0, 0, -0.12); caja.applyMatrix4(g.matrix); pon(negro, caja); celosia(V(s * 13.1, 0, 2.3), V(s * 13.1, 7.8, 2.3), 0.18);
    m.visible = false; return { m, n };
  });
  function nombres(lista) {
    lados.forEach((L, i) => {
      const q = lista[i] || lista[0]; L.m.map?.dispose(); L.m.visible = !!q; L.n.visible = !!q; if (!q) return;
      L.m.map = canvasTex(256, 452, (g, w, h) => {
        const ps = String(q.nombre || '').toUpperCase().split(/\s+/).filter(Boolean).slice(0, 3); g.fillStyle = 'rgba(8,4,20,.45)'; g.fillRect(0, h * 0.24, w, h * 0.52); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
        ps.forEach((p, k) => { let px = 92; g.font = `${px}px Bangers, Impact, sans-serif`; px *= Math.min(1, 225 / g.measureText(p).width); g.font = `${px}px Bangers, Impact, sans-serif`; const y = h / 2 + (k - (ps.length - 1) / 2) * 82; g.lineWidth = px * 0.16; g.strokeStyle = '#0a0418'; g.strokeText(p, w / 2, y); g.fillStyle = k % 2 ? '#fff' : q.color || '#ffd23a'; g.fillText(p, w / 2, y); });
      }); L.m.needsUpdate = true;
    });
  }

  // palmeras, en silueta contra la ciudad
  const hojaG = new THREE.PlaneGeometry(1.0, 3.8, 2, 8); { hojaG.translate(0, -1.9, 0); const p = hojaG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -(y * y) * 0.075 - Math.abs(p.getX(i)) * 0.25); } hojaG.computeVertexNormals(); }
  const hojaM = new THREE.MeshLambertMaterial({ map: TX.leaf, color: 0x6a7a9a, alphaTest: 0.4, side: THREE.DoubleSide }), tronco = toon(0x4a3a48), hojas = [];
  for (const [x, z, h, lean] of [[-13.5, -9, 10, 1.4], [-10.5, -14, 12.5, -0.8], [12.5, -12, 12, -1.4], [-20, 1, 10.5, 0.9], [21, 0, 11, -1], [15.8, -7, 8.5, 0.8]]) {
    const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(V(x + Math.sin(t * 1.4) * lean, t * h, z)); } pon(tronco, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.22, 6));
    for (let i = 0; i < 11; i++) { const o = new THREE.Object3D(); o.position.copy(pts[8]); o.rotation.set(0, i / 11 * Math.PI * 2 + rr(-0.2, 0.2), 0, 'YXZ'); o.rotateX(-0.9 - rr(0, 0.6)); o.updateMatrix(); hojas.push(o.matrix); }
  }
  const palma = new THREE.InstancedMesh(hojaG, hojaM, hojas.length); hojas.forEach((m, i) => palma.setMatrixAt(i, m)); palma.frustumCulled = false; scene.add(palma);
  // boquillas de pirotecnia
  for (const x of [-5.6, -2.0, 2.0, 5.6]) pon(negroM, new THREE.CylinderGeometry(0.13, 0.17, 0.22, 10), [x, SY + 0.11, 2.85]);

  for (const [m, l] of lote) { const o = new THREE.Mesh(mergeGeometries(l), m); o.receiveShadow = m === negro || m === negroM; scene.add(o); l.forEach(g => g.dispose()); }

  /* ---------- luces ----------
     Pocas y con papel fijo (cada una se paga en cada píxel): un ambiente violeta, la luz de adelante cálida y con
     sombra, dos focos de color por detrás (los de la paleta) y la de los efectos. El borde de color de los
     rockeros no es una luz: lo pinta su material (`BORDE`, en escena.js). */
  const hemi = new THREE.HemisphereLight(0xa49ae0, 0x54305a, 1.15); scene.add(hemi); S.lights.hemi = hemi;
  const key = new THREE.SpotLight(0xfff1e4, 1.9, 0, 0.44, 0.75, 0); key.position.set(-5.5, 11.5, 13); key.target.position.set(0, SY + 0.6, -0.4);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 6; key.shadow.camera.far = 40; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; scene.add(key, key.target); S.lights.key = key;
  for (const s of [-1, 1]) { const sp = new THREE.SpotLight(0xffffff, 1.2, 24, 0.36, 0.7, 0); sp.position.set(s * 6.2, SY + 5.4, -3.6); scene.add(sp, sp.target); S.lights[s < 0 ? 'spotL' : 'spotR'] = sp; }
  const fx = new THREE.PointLight(0xff8a3a, 0, 10, 1.2); fx.position.set(0, SY + 1.5, 2); scene.add(fx); S.lights.fx = fx;
  const publico = new THREE.PointLight(0xff4a9a, 6, 26, 0.9); publico.position.set(0, SY + 3.2, 4.6); scene.add(publico); S.lights.publico = publico;

  /* ---------- cada cuadro ---------- */
  let modo = 3, tramoAnt = '', vuelta = 0, desde = -99, logoT = 6;
  const cm = C(0);
  return {
    LED, W, neon, pantalla,
    nombres,
    ponVisual(m) { modo = m; LED.uMa.value = LED.uMb.value; LED.uMb.value = m; LED.uMx.value = 0; },
    /* la imagen de la pantalla cambia con el tramo de la canción y cada ocho compases */
    compas(bar, tramo, solo) {
      const cambia = tramo !== tramoAnt; if (!cambia && bar % 8) return; tramoAnt = tramo;
      const L = solo ? POR_TRAMO.solo : POR_TRAMO[tramo] || POR_TRAMO.verse; const m = L[vuelta++ % L.length]; if (m !== modo) this.ponVisual(m);
      if (cambia && (tramo === 'chorus' || tramo === 'outro')) logoT = 2.6;
    },
    logo(s) { logoT = s; },
    paso(dt, q) {
      const { t, beat, kick, flash, F, mus, ed, c1, c2, poder, estrobo } = q;
      LED.uT.value = t % 1000; LED.uBeat.value = beat % 4096; LED.uKick.value = ed ? 0.2 : kick; LED.uF.value = F;
      const k = 1 - Math.exp(-14 * dt); for (const [u, v] of [['uG', mus.g], ['uM', mus.m], ['uA', mus.a]]) LED[u].value += (v - LED[u].value) * k;
      const kc = 1 - Math.exp(-3 * dt); LED.uC1.value.lerp(c1, kc); LED.uC2.value.lerp(c2, kc);
      LED.uPod.value += ((poder ? 1 : 0) - LED.uPod.value) * (1 - Math.exp(-8 * dt)); LED.uMx.value = Math.min(1, LED.uMx.value + dt * 1.5); if (LED.uMx.value >= 1) LED.uMa.value = LED.uMb.value;
      logoT -= dt; LED.uLogo.value += ((logoT > 0 && !ed ? 1 : 0) - LED.uLogo.value) * (1 - Math.exp(-6 * dt)); LED.uDes.value = estrobo * 0.5;
      W.uBri.value = ed ? 0.3 : (0.55 + 0.2 * F + 0.22 * kick + 0.3 * flash) * (0.75 + 0.25 * q.vivo);
      neon.material.color.setScalar((ed ? 0.5 : 0.95 + 0.6 * kick) * (Math.sin(t * 31) > 0.985 ? 0.4 : 1));
      rueda.rotation.z = t * 0.06;
      cm.copy(LED.uC1.value).lerp(LED.uC2.value, 0.5 + 0.5 * Math.sin(t * 0.5)); publico.color.copy(cm); publico.intensity = (5 + 7 * kick + 9 * flash) * (0.7 + 0.6 * F);
    },
    /* pinta la textura de la pantalla (antes de la escena) */
    pinta(renderer) { const a = renderer.getRenderTarget(), tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(rt); renderer.render(ledEsc, ledCam); renderer.setRenderTarget(a); renderer.toneMapping = tm; },
  };
}
