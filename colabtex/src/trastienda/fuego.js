/* Túneles: el farol y todo lo que arde. Las reglas están en motor/fuego.js; aquí
   se dibujan el fogón, la caldera fría, los mecheros, el rincón del Farolero y el
   farol, en el mundo y en tu mano. No decide nada. */
import * as THREE from "three";
import M from "../../../juegos/trastienda/motor/mapa.js";
import Motor from "../../../juegos/trastienda/motor/motor.js";
import { bola } from "./vapor.js";

const { GIROS } = M, Fu = Motor.Fuego, TAU = Math.PI * 2, lim = (v, a, b) => (v < a ? a : v > b ? b : v), mz = (a, b, t) => a + (b - a) * t;
const V = (x, y) => new THREE.Vector2(x, y);
// Una lista de piezas [geometría, material 0-7 (materiales.js, PAL), claridad, tinte] en una sola malla.
function junta(l) {
  let n = 0; const g = l.map(([a]) => { const b = a.index ? a.toNonIndexed() : a; n += b.attributes.position.count; return b; }), p = new Float32Array(n * 3), q = new Float32Array(n * 3), c = new Uint8Array(n * 3), t = new Float32Array(n * 3); let o = 0;
  g.forEach((b, i) => { p.set(b.attributes.position.array, o * 3); q.set(b.attributes.normal.array, o * 3); const [, k, cl, ti] = l[i]; for (let e = 0; e < b.attributes.position.count; e++) { c.set([238, k * 32 + 6, cl * 255], (o + e) * 3); t.set(ti || [1, 1, 1], (o + e) * 3); } o += b.attributes.position.count; });
  const r = new THREE.BufferGeometry(); r.setAttribute("position", new THREE.BufferAttribute(p, 3)); r.setAttribute("normal", new THREE.BufferAttribute(q, 3)); r.setAttribute("aCol", new THREE.BufferAttribute(c, 3, true)); r.setAttribute("aTinte", new THREE.BufferAttribute(t, 3)); return r;
}
const cil = (r0, r1, h, x, y, z, n = 18, ab = false) => new THREE.CylinderGeometry(r0, r1, h, n, 1, ab).translate(x, y, z);
const COBRE = [1.5, 0.62, 0.34], LATON = [1.7, 1.25, 0.55], ROJO = [1.05, 0.22, 0.16];
// El farol, de 27 cm, con el origen en el asa: cuelga de ahí.
let cuerpoG = null, tapaG = null, vidrioG = null, llamaG = null;
function piezasFarol() {
  if (cuerpoG) return; const l = [], y0 = -0.272;
  l.push([new THREE.LatheGeometry([V(0.001, 0), V(0.058, 0), V(0.063, 0.006), V(0.063, 0.040), V(0.057, 0.050), V(0.030, 0.058), V(0.024, 0.074), V(0.001, 0.074)], 28).translate(0, y0, 0), 0, 0.5, ROJO]);
  l.push([new THREE.TorusGeometry(0.0635, 0.0028, 8, 28).rotateX(Math.PI / 2).translate(0, y0 + 0.007, 0), 6, 0.5], [new THREE.TorusGeometry(0.046, 0.0025, 8, 24).rotateX(Math.PI / 2).translate(0, y0 + 0.074, 0), 6, 0.5]);
  l.push([cil(0.0085, 0.0085, 0.014, 0.046, y0 + 0.052, 0.02, 10), 0, 0.5, LATON]); // el tapón del combustible
  l.push([new THREE.LatheGeometry([V(0.046, 0), V(0.050, 0.006), V(0.044, 0.018), V(0.026, 0.028), V(0.026, 0.040), V(0.034, 0.044), V(0.022, 0.052), V(0.001, 0.054)], 28).translate(0, y0 + 0.176, 0), 6, 0.36]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; l.push([cil(0.0017, 0.0017, 0.104, Math.cos(a) * 0.049, y0 + 0.125, Math.sin(a) * 0.049, 6), 6, 0.42]); }
  l.push([new THREE.TorusGeometry(0.050, 0.0016, 6, 24).rotateX(Math.PI / 2).translate(0, y0 + 0.126, 0), 6, 0.42]);
  for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[0.050, 0.045], [0.070, 0.062], [0.073, 0.12], [0.066, 0.178], [0.046, 0.188]].map(([x, y]) => new THREE.Vector3(s * x, y0 + y, 0))); l.push([new THREE.TubeGeometry(c, 16, 0.0048, 8), 0, 0.42, ROJO]); }
  { const c = new THREE.CatmullRomCurve3([[-0.070, 0.150], [-0.066, 0.215], [-0.040, 0.262], [0, 0.272], [0.040, 0.262], [0.066, 0.215], [0.070, 0.150]].map(([x, y]) => new THREE.Vector3(x, y0 + y, 0))); l.push([new THREE.TubeGeometry(c, 28, 0.0022, 6), 6, 0.45]); l.push([cil(0.0075, 0.0075, 0.062, 0, 0, 0, 10).rotateZ(Math.PI / 2), 1, 0.55]); }
  cuerpoG = junta(l);
  tapaG = junta([[new THREE.CylinderGeometry(0.0445, 0.0445, 1, 24, 1, true), 6, 0.20], [new THREE.CylinderGeometry(0.0435, 0.0435, 1, 24, 1, true).scale(-1, 1, 1), 5, 0.3]]); tapaG.translate(0, -0.5, 0); // nace en el techo y baja
  vidrioG = new THREE.LatheGeometry([V(0.033, 0), V(0.041, 0.018), V(0.043, 0.045), V(0.038, 0.075), V(0.031, 0.100)], 28).translate(0, y0 + 0.076, 0);
  llamaG = new THREE.LatheGeometry([V(0.0001, 0), V(0.0085, 0.006), V(0.0125, 0.016), V(0.0105, 0.028), V(0.0055, 0.042), V(0.0001, 0.056)], 12);
}
const ENCIMA = "gl_Position.z = (gl_Position.z / gl_Position.w * .04 - .96) * gl_Position.w;";
const deMano = m => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n" + ENCIMA); }; m.customProgramCacheKey = () => "encima"; return m; };
// `mano`: el que llevas tú se dibuja sobre todo lo demás, como la mano.
function farol(mat, mano) {
  piezasFarol(); const g = new THREE.Group(), b = q => (mano ? deMano(q) : q), m = mano ? mat.enMano : mat.objeto, malla = new THREE.Mesh(cuerpoG, m), tapa = new THREE.Mesh(tapaG, m), vid = new THREE.Mesh(vidrioG, b(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0, side: THREE.DoubleSide }))), fl = new THREE.Mesh(llamaG, b(new THREE.MeshBasicMaterial({ color: 0 })));
  tapa.position.y = -0.096; fl.position.y = -0.196; g.add(malla, tapa, fl, vid); const halo = new THREE.Sprite(b(new THREE.SpriteMaterial({ map: bola(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0 }))); halo.position.y = -0.165; g.add(halo);
  if (mano) for (const q of [malla, tapa, vid, fl, halo]) { q.frustumCulled = false; q.renderOrder = q === halo ? 3 : q === vid ? 2 : -1; } else malla.castShadow = false;
  let ab = 0;
  return { g, brillo: 0, cuadro(v, abierto, T, dt, sem = 0) { // v: cuánta llama (0 apagado); abierto: destapado
    ab += ((abierto ? 1 : 0) - ab) * Math.min(1, dt * 11 || 1); tapa.scale.y = mz(0.103, 0.010, ab); const t = v > 0 ? tiembla(T, sem, v) : 0, vis = v > 0;
    fl.visible = vis && ab > 0.05; const h = mz(0.45, 1, v); fl.scale.set(mz(0.7, 1, v) * (0.95 + 0.1 * t), h * (0.72 + 0.4 * t), mz(0.7, 1, v)); fl.position.x = Math.sin(T * 7 + sem) * 0.0012 / Math.max(0.3, v); fl.material.color.setRGB(9 * t * h, 4.4 * t * h, 1.2 * t * h);
    const k = ab * t * h * (vis ? 1 : 0); vid.material.color.setRGB(0.34 * k + 0.006, 0.15 * k + 0.006, 0.04 * k + 0.006); halo.visible = k > 0.01; halo.scale.setScalar(0.30 + 0.10 * h); halo.material.color.setRGB(0.95 * k, 0.42 * k, 0.11 * k); this.brillo = k; return k; } };
}
const tiembla = (T, s, v) => 0.86 + 0.09 * Math.sin(T * 9.1 + s) + 0.05 * Math.sin(T * 23.7 + s * 3) - (v < 0.5 ? (0.5 - v) * 0.9 * (0.5 + 0.5 * Math.sin(T * 31 + s) * Math.sin(T * 17.3)) : 0); // ahogándose parpadea

export function crea(ctx, mapa, mat, G, suelta) {
  const F = mapa.fuego, L = []; piezasFarol(); const en = (o, x, y, z) => { const d = GIROS[o.g]; return new THREE.Vector3(o.x + d[1] * x + d[0] * z, y, o.z - d[0] * x + d[1] * z); };
  const pon = (l, o, x, y, z, ry = 0) => { const q = new THREE.Mesh(junta(l), mat.objeto); q.position.copy(en(o, x, y, z)); q.rotation.y = o.g * Math.PI / 2 + ry; q.castShadow = q.receiveShadow = true; G.add(q); return q; };
  const chispa = (p, e) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: bola(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0 })); q.position.copy(p); q.scale.setScalar(e); G.add(q); return q; };

  // El fogón: la boca con brasas en el frente de la caldera vieja, y un gancho donde cuelga el farol
  const uB = { T: { value: 0 }, v: { value: 1 } }, brasas = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.24), new THREE.ShaderMaterial({ uniforms: uB, vertexShader: "varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: /* glsl */`uniform float T, v; varying vec2 q;
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
    void main() { vec2 p = q * vec2(9., 5.); float a = n(p * 1.3 + 3.) * .6 + n(p * 3.1) * .4, l = n(vec2(p.x * 1.1, p.y * .9 - T * 2.1)) * .65 + n(vec2(p.x * 2.4, p.y * 1.7 - T * 3.7)) * .35; float br = smoothstep(.34, .85, a + .10 * sin(T * 1.7 + p.x)) * smoothstep(.62, .10, q.y), ll = smoothstep(.40 + q.y * .55, .95, l) * 1.3;
      vec3 c = vec3(3.4, .72, .10) * br + vec3(5.2, 2.1, .42) * ll + vec3(.05, .012, .003); float reja = step(.16, abs(fract(q.x * 7.) - .5) * 2.); gl_FragColor = vec4(c * v * mix(.02, 1., reja) * smoothstep(0., .06, q.x) * smoothstep(1., .94, q.x), 1.); }` }));
  brasas.position.copy(en(F.fogon, 0, 0.58, 0.463)); brasas.rotation.y = F.fogon.g * Math.PI / 2; G.add(brasas);
  pon([[new THREE.BoxGeometry(0.50, 0.035, 0.05).translate(0, 0.137, 0), 6, 0.22], [new THREE.BoxGeometry(0.50, 0.035, 0.05).translate(0, -0.137, 0), 6, 0.22], [new THREE.BoxGeometry(0.035, 0.31, 0.05).translate(-0.232, 0, 0), 6, 0.22], [new THREE.BoxGeometry(0.035, 0.31, 0.05).translate(0.232, 0, 0), 6, 0.22]], F.fogon, 0, 0.58, 0.468);
  const gancho = (o, x, y, z) => pon([[new THREE.TorusGeometry(0.022, 0.005, 8, 16, Math.PI * 1.35).rotateZ(-Math.PI * 1.1).rotateY(Math.PI / 2).translate(0, 0.02, 0), 6, 0.4], [cil(0.005, 0.005, z, 0, 0, 0, 8).rotateX(Math.PI / 2).translate(0, 0.043, -z / 2), 6, 0.4]], o, x, y, z);
  gancho(F.fogon, 0, 1.44, 0.56); const lugarFogon = en(F.fogon, 0, 1.44, 0.56), chF = chispa(en(F.fogon, 0, 0.6, 0.52), 1.1);

  // La caldera de la compuerta: un quemador apagado con su bandeja, y el manómetro que dice cuánto le falta
  pon([[new THREE.LatheGeometry([V(0.001, 0), V(0.055, 0.004), V(0.095, 0.05), V(0.10, 0.058), V(0.088, 0.056), V(0.05, 0.014), V(0.001, 0.012)], 26), 6, 0.30], [cil(0.02, 0.02, 0.32, 0, 0, 0, 12).rotateX(Math.PI / 2).translate(0, 0.02, -0.16), 0, 0.5, COBRE]], F.caldera, 0, 0.98, 0.30);
  const esfera = document.createElement("canvas"); esfera.width = esfera.height = 256; { const k = esfera.getContext("2d"); k.fillStyle = "#d9cfae"; k.beginPath(); k.arc(128, 128, 127, 0, 7); k.fill(); k.translate(128, 128); k.strokeStyle = "#1d1a14"; k.lineWidth = 6; for (let i = 0; i <= 10; i++) { const a = (i / 10 * 270 + 135) * Math.PI / 180; k.strokeStyle = i > 7 ? "#a3201a" : "#1d1a14"; k.beginPath(); k.moveTo(Math.cos(a) * 88, Math.sin(a) * 88); k.lineTo(Math.cos(a) * 112, Math.sin(a) * 112); k.stroke(); } k.fillStyle = "#1d1a14"; k.font = "700 30px Arial, sans-serif"; k.textAlign = "center"; k.fillText("VAPOR", 0, 68); }
  const tE = new THREE.CanvasTexture(esfera); tE.colorSpace = THREE.SRGBColorSpace; const vidE = new THREE.MeshStandardMaterial({ map: tE, roughness: 0.5 });
  const man = new THREE.Group(), cara = new THREE.Mesh(new THREE.CircleGeometry(0.075, 32), vidE), aguja = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.062).translate(0, 0.024, 0.004), new THREE.MeshBasicMaterial({ color: 0x120805 })); man.add(cara, aguja); man.position.copy(en(F.caldera, 0.0, 1.66, 0.17)); man.rotation.y = F.caldera.g * Math.PI / 2; G.add(man);
  pon([[new THREE.TorusGeometry(0.078, 0.011, 10, 32), 0, 0.5, LATON], [cil(0.08, 0.08, 0.05, 0, 0, 0, 28).rotateX(Math.PI / 2).translate(0, 0, -0.03), 0, 0.4, LATON]], F.caldera, 0.0, 1.66, 0.165);
  const fogata = [0, 1, 2, 3, 4].map(i => { const q = new THREE.Mesh(llamaG, new THREE.MeshBasicMaterial({ color: 0 })), a = i * 1.257; q.position.copy(en(F.caldera, Math.cos(a) * (i ? 0.045 : 0), 1.0, 0.30 + Math.sin(a) * (i ? 0.045 : 0))); q.visible = false; G.add(q); return q; }), chC = chispa(en(F.caldera, 0, 1.12, 0.32), 0.9);

  // El rincón del Farolero: la repisa con todo lo que ha juntado
  const lugarNido = en(F.nido, 0, 1.52, 0.30), botin = []; gancho(F.nido, 0, 1.52, 0.30);
  [[-0.38, 0.30, 0.22, 0], [-0.13, 0.27, 0.21, 0.4], [0.36, 0.29, 0.20, 1.1], [0.14, 0.72, 0.19, 0.2], [-0.33, 0.74, 0.20, 2.0], [0.39, 1.62, 0.26, 0.8], [-0.38, 1.60, 0.27, 0.1]].forEach(([x, y, z, r], i) => { const q = farol(mat, false); q.g.position.copy(en(F.nido, x, y + 0.27, z)); q.g.rotation.y = r; q.g.scale.setScalar(0.82 + 0.05 * (i % 4)); q.g.traverse(o => { if (o.isSprite) o.scale.setScalar(0.2); }); G.add(q.g); botin.push(q); });
  for (let i = 0; i < 4; i++) { const q = suelta("linterna"), p = en(F.nido, -0.27 + i * 0.17, 1.13 + (i % 2) * 0.03, 0.16); q.position.copy(p); q.rotation.y = F.nido.g * Math.PI / 2 + Math.PI + (i - 1.5) * 0.22; q.castShadow = false; }
  const chN = chispa(en(F.nido, 0, 0.95, 0.35), 1.5);

  // Los mecheros de gas de los muros
  const gMech = junta([[cil(0.042, 0.042, 0.012, 0, 0, 0, 20).rotateX(Math.PI / 2).translate(0, 0, 0.006), 0, 0.5, LATON], [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0, -0.012, 0.05], [0, -0.03, 0.10], [0, 0.0, 0.135], [0, 0.03, 0.14]].map(p => new THREE.Vector3(...p))), 14, 0.0075, 8), 0, 0.5, LATON], [cil(0.022, 0.014, 0.022, 0, 0.038, 0.14, 14), 0, 0.5, LATON], [new THREE.LatheGeometry([V(0.040, 0), V(0.043, 0.004), V(0.024, 0.0045)], 20).translate(0, 0.05, 0.14), 6, 0.5], [cil(0.011, 0.011, 0.03, 0.024, 0.0, 0.10, 8).rotateZ(0), 6, 0.4]]);
  const gTubo = new THREE.LatheGeometry([V(0.026, 0), V(0.034, 0.02), V(0.036, 0.05), V(0.027, 0.10), V(0.025, 0.15)], 20).translate(0, 0.052, 0.14);
  const mech = F.mecheros.map((o, i) => { const g = new THREE.Group(), a = new THREE.Mesh(gMech, mat.objeto), v = new THREE.Mesh(gTubo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0x050505, side: THREE.DoubleSide })), f = new THREE.Mesh(llamaG, new THREE.MeshBasicMaterial({ color: 0 })), h = new THREE.Sprite(new THREE.SpriteMaterial({ map: bola(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0 })); a.receiveShadow = true; f.position.set(0, 0.055, 0.14); f.scale.set(1.1, 1.25, 1.1); h.position.set(0, 0.09, 0.16); h.scale.setScalar(0.62); g.add(a, v, f, h); g.position.set(o.x, 1.52, o.z); g.rotation.y = o.g * Math.PI / 2; G.add(g); return { v, f, h, p: en(o, 0, 1.62, 0.17), k: 0, s: i * 2.3 }; });

  // El farol, cuando no lo llevas tú
  const suyo = farol(mat, false); G.add(suyo.g); const w = new THREE.Vector3(), cand = []; let ap = 1;
  const luz = (p, i, r) => { if (i > 0.01) cand.push({ p, i, r }); }, vela = {};
  return {
    // `libres`: las luces que no están ocupando las bengalas (mundo.js)
    cuadro(est, T, dt, cam, libres) {
      const f = est.fue, vo = ctx.vo || 0; cand.length = 0; uB.T.value = T % 500;
      { const t = 0.85 + 0.15 * Math.sin(T * 7.3) * Math.sin(T * 3.1); ap = mz(ap, f.n ? 0.55 : 1, Math.min(1, dt * 0.7)); uB.v.value = ap * t; chF.material.color.setRGB(1.5 * ap * t, 0.45 * ap * t, 0.09 * ap * t); luz(w.copy(en(F.fogon, 0, 0.75, 0.85)).clone(), 6.5 * ap * t, 10); }
      { const on = f.e === "caldera", v = on ? lim(f.sube * 3 + 0.35, 0, 1) : 0; fogata.forEach((q, i) => { q.visible = on; const t = tiembla(T * 1.3, i * 1.9, 1); q.scale.set(2.6 * v, (2.4 + (i ? 0 : 1.2)) * v * t, 2.6 * v); q.material.color.setRGB(8 * t, 3.6 * t, 0.9 * t); }); const t = tiembla(T, 4, 1); chC.material.color.setRGB(1.9 * v * t, 0.8 * v * t, 0.2 * v * t); if (on) luz(en(F.caldera, 0, 1.25, 0.6), 13 * v * t, 13); aguja.rotation.z = (135 - 270 * lim(f.sube + (on && f.sube < 1 ? Math.sin(T * 19) * 0.012 : 0), 0, 1)) * Math.PI / 180; }
      botin.forEach((q, i) => q.cuadro(i % 3 === 1 ? 0 : 0.16 + 0.06 * (i % 2), 1, T, dt, i * 1.7)); chN.material.color.setRGB(0.20, 0.085, 0.022); luz(en(F.nido, 0, 1.0, 0.75), 1.3, 6);
      mech.forEach((o, i) => { const si = Fu.prendido(est, i); o.k += ((si ? 1 : 0) - o.k) * Math.min(1, dt * (si ? 6 : 14)); const k = o.k * tiembla(T, o.s, 1); o.f.visible = o.k > 0.03; o.f.material.color.setRGB(8 * k, 4.3 * k, 1.4 * k); o.v.material.color.setRGB(0.012 + 0.32 * k, 0.012 + 0.16 * k, 0.012 + 0.05 * k); o.h.material.color.setRGB(1.1 * k, 0.5 * k, 0.14 * k); luz(o.p, 4.4 * k, 8.5); });
      // Dónde está el farol
      let p = null, v = f.l ? f.v : 0, ab = 1, r = 0; const q = est.inq;
      if (f.e === "fogon") { p = lugarFogon; r = F.fogon.g * Math.PI / 2; } else if (f.e === "nido") { p = lugarNido; r = F.nido.g * Math.PI / 2; }
      else if (f.e === "piso") p = w.set(f.x, 0.274, f.z);
      else if (f.e === "caldera") { p = en(F.caldera, 0.24, 0.274, 0.42); v = 0; }
      else if (f.e === "el") { if (!q.fuera || q.est === "atrapa") { const x = q.xa === undefined ? q.x : q.xa, z = q.za === undefined ? q.z : q.za; p = w.set(x + Math.cos(q.giro) * 0.30 - Math.sin(q.giro) * 0.12, 0.98 + Math.sin(T * 5) * 0.012, z - Math.sin(q.giro) * 0.30 - Math.cos(q.giro) * 0.12); r = q.giro; v = 1; } }
      else if (f.k !== vo) { const j = est.jug[f.k], m = ctx.manos && ctx.manos[f.k]; if (j && j.vivo) { p = m ? w.copy(m) : w.set(j.x + Math.cos(j.giro) * 0.3, 0.95, j.z - Math.sin(j.giro) * 0.3); r = j.giro; ab = j.linterna && j.dentro < 0 ? 1 : 0; if (j.dentro >= 0) p = null; } }
      suyo.g.visible = !!p; if (p) { suyo.g.position.copy(p); suyo.g.rotation.y = r; const k = suyo.cuadro(v, ab, T, dt, 5); luz(suyo.g.position.clone().setY(p.y - 0.12), 7.5 * k, 11); }
      // Las que más se notan desde aquí. La que está detrás de un muro apenas: estas luces no saben de muros.
      const c = cam.position; for (const o of cand) { const d = Math.hypot(o.p.x - c.x, o.p.z - c.z); o.d = d; const ve = d < 1.2 || d < 26 && M.ve(mapa.s, c.x, c.z, o.p.x, o.p.z) ? 1 : d < 14 ? 0.30 : 0; o.q = o.i * ve; o.w = o.q / (1 + Math.max(0, d - o.r * 0.5) ** 2 * 0.06); } cand.sort((a, b) => b.w - a.w);
      let cerca = 0; for (const o of cand) if (o.d < 9) cerca += o.q / (3 + o.d * o.d); ctx.fogata = Math.min(1.2, cerca * 0.8);
      libres.forEach((l, i) => { const o = cand[i], id = o ? o.p.x.toFixed(1) + o.p.z.toFixed(1) : ""; if (!o || o.w < 0.004) { l.intensity = 0; vela[i] = ""; return; } l.color.setHex(0xff9444); l.distance = o.r; l.position.copy(o.p); l.intensity = vela[i] === id ? l.intensity + (o.q - l.intensity) * Math.min(1, dt * 7) : i < 2 ? o.q : o.q * 0.5; vela[i] = id; });
      void L;
    },
    suelta() { tE.dispose(); },
  };
}

/* El que llevas en la mano. Encendido va en la derecha, en vez de la linterna;
   apagado cuelga de la izquierda y la linterna vuelve a la derecha. */
export function enMano(ctx, mat, cam) {
  const q = farol(mat, true), c = document.createElement("canvas"); c.width = c.height = 128; { const k = c.getContext("2d"), g = k.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#fff"); g.addColorStop(0.45, "#c9c9c9"); g.addColorStop(0.8, "#4a4a4a"); g.addColorStop(1, "#000"); k.fillStyle = g; k.fillRect(0, 0, 128, 128); }
  const haz = new THREE.CanvasTexture(c); haz.colorSpace = THREE.SRGBColorSpace; q.g.visible = false; cam.add(q.g); let sx = 1, alto = 0, bx = 0, vx = 0, bz = 0, vz = 0, gA = 0, vA = 0; const p = new THREE.Vector3(), e = new THREE.Euler(0, 0, 0, "YXZ");
  return {
    haz, p, k: 0, // `p`: dónde está la llama; `k`: cuánto alumbra
    cuadro(est, j, k, dt, T, o) { // o: { giro, alza, by, corre, baja } de la vista
      const lleva = Fu.lleva(est, k) && !(j.caido > 0) && !(j.dentro >= 0), f = est.fue, on = lleva && !!f.l; alto += ((lleva ? 1 : 0) - alto) * Math.min(1, dt * 7); q.g.visible = alto > 0.03; this.k = 0; if (!q.g.visible) { gA = o.giro; return on; }
      const lado = f.l || !lleva ? 1 : -1; if (lado !== Math.sign(sx) && alto > 0.5) alto = 0.45; sx = lado;
      // Cuelga del asa: se queda atrás al girar y al frenar, y vuelve
      const h = Math.min(dt, 0.05); let dg = Math.atan2(Math.sin(o.giro - gA), Math.cos(o.giro - gA)); gA = o.giro; const vf = -(j.vx * Math.sin(o.giro) + j.vz * Math.cos(o.giro)), ac = lim((vf - vA) / Math.max(h, 0.004), -14, 14); vA = vf;
      for (let i = 0; i < 2; i++) { vx += (-58 * bx - 4.2 * vx + dg / Math.max(h, 0.004) * -0.9) * h / 2; bx += vx * h / 2; vz += (-58 * bz - 4.2 * vz - ac * 0.7) * h / 2; bz += vz * h / 2; } bx = lim(bx, -0.5, 0.5); bz = lim(bz, -0.45, 0.45);
      const m = ctx.ajustes.movimiento ? 1 : 0.35; q.g.position.set(sx * 0.215 + Math.sin(T * 1.1) * 0.002, -0.035 + o.by * 0.7 - (1 - su(alto)) * 0.42 - o.baja * 0.2, -0.47); q.g.rotation.copy(e.set(-o.alza * 0.85 + bz * m, Math.PI / 2 - 0.35 * sx, 0)); q.g.rotateX(bx * m); q.g.scale.setScalar(0.92);
      this.k = q.cuadro(on ? f.v : 0, on && j.linterna, T, dt, 1); q.g.updateMatrixWorld(); q.g.localToWorld(p.set(0, -0.165, 0)); return on;
    },
    mano: v => v.set(sx * 0.215, -0.035, -0.47),
  };
}
const su = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); };
