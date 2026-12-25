// Los podridos: huevos a medio nacer. Todo va en instancias (un dibujo por parte del cuerpo, no por zombie).
// La cascara es una capa aparte de la carne: se le caen pedazos donde recibe tiros y deja ver la yema verde.
import * as THREE from 'three';
import { conLuz, uniLuz } from './luz.js';
import { uTiempo } from './ambiente.js';
import { dado } from './cosas.js';
import { cabezaAve } from './zombis.js';

const P = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const CUERPO = { R: 0.4, H: 0.57, cadera: 0.64 };
const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, suave = x => { x = lim(x); return x * x * (3 - 2 * x); }, mez = (a, b, t) => a + (b - a) * t;

// ---- mapa de grietas: celdas sobre la esfera, sin costura. R borde, G azar, B ruido, A altura del trozo ----
let texG = null;
export function grietas() {
  if (texG) return texG;
  const W = 768, H = 384, r = dado(77), N = 190, px = new Float32Array(N * 3), az = new Float32Array(N);
  for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, a = i * 2.39996 + r() * 0.9, y2 = lim(y + (r() - 0.5) * 0.09, -1, 1), s = Math.sqrt(1 - y2 * y2); px.set([Math.sin(a) * s, y2, Math.cos(a) * s], i * 3); az[i] = r(); }
  const ondas = Array.from({ length: 22 }, (_, i) => { const f = 2.2 * Math.pow(1.24, i); const v = V(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(f); return [v.x, v.y, v.z, r() * 7, 1 / Math.pow(f, 0.62)]; });
  const suma = ondas.reduce((a, o) => a + o[4], 0), d = new Uint8Array(W * H * 4);
  for (let j = 0, k = 0; j < H; j++) { const la = (j + 0.5) / H * P, sy = Math.cos(la), sl = Math.sin(la);
    for (let i = 0; i < W; i++, k += 4) { const lo = (i + 0.5) / W * 2 * P; let x = Math.sin(lo) * sl, y = sy, z = Math.cos(lo) * sl, n = 0;
      for (const o of ondas) n += Math.sin(x * o[0] + y * o[1] + z * o[2] + o[3] + 2 * Math.sin(y * o[2] - x * o[1] + o[3])) * o[4];
      n = lim(n / suma * 1.5 + 0.5); const w = (n - 0.5) * 0.1; x += w; y += w * Math.sin(lo * 3); z -= w;
      let a = -9, b = -9, q = 0; for (let m = 0; m < N; m++) { const p = x * px[m * 3] + y * px[m * 3 + 1] + z * px[m * 3 + 2]; if (p > a) { b = a; a = p; q = m; } else if (p > b) b = p; }
      d[k] = lim((Math.acos(lim(b, -1, 1)) - Math.acos(lim(a, -1, 1))) * 5) * 255; d[k + 1] = az[q] * 255; d[k + 2] = n * 255; d[k + 3] = (px[q * 3 + 1] * 0.5 + 0.5) * 255; } }
  texG = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); texG.wrapS = THREE.RepeatWrapping; texG.magFilter = THREE.LinearFilter; texG.minFilter = THREE.LinearMipmapLinearFilter; texG.generateMipmaps = true; texG.anisotropy = 4; texG.needsUpdate = true;
  return texG;
}

// ---- formas ----
const anchoEn = y => 1 - 0.15 * y - 0.05 * y * y; // mas angosto arriba, como un huevo de verdad
export function geoCascara(lados = 56, filas = 44, R = CUERPO.R, H = CUERPO.H, deforma = null) {
  const g = new THREE.SphereGeometry(1, lados, filas), p = g.attributes.position, n = V();
  for (let i = 0; i < p.count; i++) { n.fromBufferAttribute(p, i); const k = deforma ? deforma(n) : 1; p.setXYZ(i, n.x * R * anchoEn(n.y) * k, n.y * H * k, n.z * R * anchoEn(n.y) * k); }
  g.computeVertexNormals(); return g;
}
export function junta(lista) { // [{g, c:[r,g,b], q:parte}] -> una geometria con color y parte
  const p = [], n = [], c = [], q = [], ix = [];
  for (const { g, c: k = [1, 1, 1], q: qq = 0 } of lista) { const b = p.length / 3, P0 = g.attributes.position, N0 = g.attributes.normal; for (let i = 0; i < P0.count; i++) { p.push(P0.getX(i), P0.getY(i), P0.getZ(i)); n.push(N0.getX(i), N0.getY(i), N0.getZ(i)); c.push(...k); q.push(qq); } const I = g.index; if (I) for (let i = 0; i < I.count; i++) ix.push(b + I.getX(i)); else for (let i = 0; i < P0.count; i++) ix.push(b + i); g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('aParte', new THREE.Float32BufferAttribute(q, 1)); g.setIndex(ix); return g;
}
const bulto = (n, x, y, z, a) => Math.exp(-((n.x - x) ** 2 + (n.y - y) ** 2 + (n.z - z) ** 2) / a);
const geoCarne = () => junta([
  { g: geoCascara(40, 32, CUERPO.R * 0.93, CUERPO.H * 0.93, n => 1 - 0.3 * Math.exp(-(n.x * n.x) / 0.1 - ((n.y + 0.2) ** 2) / 0.03) * (n.z > 0 ? 1 : 0) - 0.16 * (bulto(n, -0.38, 0.25, 0.88, 0.05) + bulto(n, 0.38, 0.25, 0.88, 0.05)) - 0.1 * Math.exp(-(1 - n.y) / 0.07) + 0.012 * Math.sin(n.x * 21 + n.y * 13) * Math.sin(n.z * 17 + n.y * 9)) },
  ...[-1, 1].map(s => { const g = new THREE.SphereGeometry(0.078, 20, 14); g.translate(s * 0.142, 0.142, 0.268); return { g, q: 1 }; }),
]);
// Un cono curvo con una lista de puntos y radios (dedos, garras, picos).
export function curvo(pts, lados = 8) {
  const p = [], ix = [], a = V(), b = V(), u = V(), w = V(); pts.forEach((q, i) => { a.set(...pts[Math.max(0, i - 1)]); b.set(...pts[Math.min(pts.length - 1, i + 1)]).sub(a).normalize(); u.set(1, 0, 0); if (Math.abs(b.x) > 0.8) u.set(0, 1, 0); u.cross(b).normalize(); w.crossVectors(b, u); for (let k = 0; k < lados; k++) { const t = k / lados * 2 * P, c = Math.cos(t) * q[3], s = Math.sin(t) * q[3]; p.push(q[0] + u.x * c + w.x * s, q[1] + u.y * c + w.y * s, q[2] + u.z * c + w.z * s); } if (i) for (let k = 0; k < lados; k++) { const m = (i - 1) * lados, k2 = (k + 1) % lados; ix.push(m + k, m + k2, m + lados + k, m + k2, m + lados + k2, m + lados + k); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const UNA = [0.09, 0.075, 0.06];
// Pata de ave: tres dedos adelante y uno atras. Mira a +z, apoyada en y = 0.
const geoPata = () => junta([[-0.55, 0.17], [0, 0.2], [0.55, 0.17], [P, 0.1]].flatMap(([a, l]) => { const s = Math.sin(a), c = Math.cos(a), q = (d, y, r) => [s * d, y, c * d, r]; return [{ g: curvo([q(0, 0.06, 0.034), q(l * 0.35, 0.052, 0.027), q(l * 0.55, 0.034, 0.03), q(l * 0.8, 0.03, 0.021), q(l, 0.022, 0.022)]) }, { g: curvo([q(l * 0.95, 0.028, 0.016), q(l * 1.2, 0.03, 0.011), q(l * 1.42, 0.004, 0.002)], 6), c: UNA, q: 2 }]; }));
// Mano: garras que cuelgan de la muneca hacia -y y se cierran hacia +z.
const geoMano = () => junta([{ g: (() => { const g = new THREE.SphereGeometry(0.05, 12, 9); g.scale(1, 1.15, 0.75); g.translate(0, -0.035, 0); return g; })() }, ...[[-0.036, -0.3, 0.13], [0, 0, 0.15], [0.036, 0.3, 0.13], [0.048, 1.1, 0.08]].flatMap(([x, a, l]) => { const q = (d, z, r) => [x + Math.sin(a) * d, -0.05 - Math.cos(a) * d, z, r]; return [{ g: curvo([q(0, 0, 0.021), q(l * 0.45, 0.02, 0.016), q(l * 0.6, 0.03, 0.019), q(l, 0.062, 0.013)]) }, { g: curvo([q(l * 0.96, 0.058, 0.012), q(l * 1.2, 0.1, 0.008), q(l * 1.24, 0.15, 0.001)], 6), c: UNA, q: 2 }]; })]);
// Hueso: de (0,0,0) a (0,-1,0), radio 1. Musculo arriba, tendon abajo.
export const geoHueso = (perfil = [[0, 0.05], [0.7, 0.03], [1, -0.05], [1.08, -0.2], [1.0, -0.4], [0.76, -0.62], [0.62, -0.8], [0.72, -0.93], [0.7, -1], [0, -1.04]]) => { const g = new THREE.LatheGeometry(perfil.slice().reverse().map(q => new THREE.Vector2(q[0], q[1])), 12); return junta([{ g }]); };

// ---- materiales ----
const V_INST = 'attribute vec4 aA, aB, aC, aD; attribute float aParte; varying vec4 vA, vB, vC, vD; varying vec3 vL; varying float vQ;\n';
const V_CUERPO = '#include <begin_vertex>\n vA = aA; vB = aB; vC = aC; vD = aD; vL = position; vQ = aParte;';
const F_CUERPO = `
uniform sampler2D uGri; uniform float uHora; varying vec4 vA, vB, vC, vD; varying vec3 vL; varying float vQ;
float ss(float a, float b, float x) { return smoothstep(a, b, x); }
vec3 hDir() { return normalize(vL / vec3(${CUERPO.R.toFixed(3)}, ${CUERPO.H.toFixed(3)}, ${CUERPO.R.toFixed(3)})); }
vec4 hGri(vec3 n, float giro) { float a = atan(n.x, n.z) / 6.28318 + giro, b = fract(a + .5) - .5; a = fract(a); return texture2D(uGri, vec2(fwidth(a) <= fwidth(b) + 1e-4 ? a : b, acos(clamp(n.y, -1., 1.)) / 3.14159)); }
vec3 hBulto(vec3 pos, vec3 nor, float h) { vec3 sx = dFdx(pos), sy = dFdy(pos), r1 = cross(sy, nor), r2 = cross(nor, sx); float d = dot(sx, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * nor - g); }
// La cara: < 0 adentro del ojo o de la boca (los dientes son la propia cascara partida).
float hCara(vec3 n, float abre, float gri) {
  if (n.z < 0. || abre < -.5) return 1.; vec2 o = vec2(abs(n.x) - .37, n.y - .25); float s = sign(n.x);
  float ojo = length(vec2(o.x * .93 - o.y * .36, (o.x * .36 + o.y * .93) * 1.45)) - .2 - (gri - .5) * .05;
  float x = n.x / .5, dien = abs(fract(n.x * 9. + .25) - .5) * 2., dien2 = abs(fract(n.x * 9.7 + .6) - .5) * 2.;
  float m = n.y + .2 + .1 * x * x, alto = (.035 + abre * .2) * sqrt(max(0., 1. - x * x));
  float boca = abs(x) < 1. ? max(m - alto * .6 + dien * .07, -m - alto * 1.1 + dien2 * .055) : .2; return min(ojo, boca + .012);
}`;

function matCascara() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0, side: THREE.DoubleSide });
  const extra = s => {
    s.uniforms.uGri = { value: grietas() }; s.uniforms.uHora = uTiempo;
    s.vertexShader = V_INST + s.vertexShader.replace('#include <begin_vertex>', V_CUERPO);
    s.fragmentShader = F_CUERPO + s.fragmentShader
      .replace('#include <color_fragment>', `
        vec3 hn = hDir(); vec4 hg = hGri(hn, vA.x), hf = hGri(hn.zxy, vA.x * 3.7); float hy = hg.a * 2. - 1., dano = vA.y;
        float cara = hCara(hn, vA.z, hf.b), hueco = cara;
        hueco = min(hueco, (vB.w - hy) * .5 + (hg.g - .5) * .06 + min(0., hn.y - .2) * -2.);
        if (hg.g < dano * .72 && hy > -.75) hueco = min(hueco, -.01 + step(.86, hf.g) * .0);
        hueco = min(hueco, length(hn - vC.xyz) - vC.w * (.75 + hg.g * .5)); hueco = min(hueco, length(hn - vD.xyz) - vD.w * (.75 + hg.g * .5));
        if (hueco < 0.) discard;
        float filo = 1. - ss(.0, .035, hueco), mugre = ss(.45, .75, hf.b), abajo = ss(.35, -.9, hn.y);
        float raja = (1. - ss(.02, .05 + dano * .07, hg.r)) * ss(.62 - dano * .7, .7 - dano * .6, hf.b + hg.b * .25);
        float col = hf.b * .5 + hg.b * .5, ang = atan(hn.x, hn.z), tira = abs(fract(ang * 2.9 + vA.x * 9. + sin(hy * 7. + ang * 3.) * .05) - .5) * 2., azt = fract(sin(floor(ang * 2.9 + vA.x * 9.) * 91.7 + vA.x * 50.) * 437.5), chorro = ss(.3, .12, tira) * ss(vB.w - .25 - azt * 1.1, vB.w - .1 - azt * 1.1, hy) * step(.35, azt); chorro = max(chorro, 1. - ss(.0, .13, vB.w - hy - (hg.b - .4) * .25));
        vec3 piel = vB.rgb * (.62 + .5 * col); piel *= 1. - .3 * ss(.55, .75, hGri(hn, vA.x * 5.).b) * vec3(.4, .8, 1.); piel *= .93 + .14 * fract(sin(dot(floor(hn * 90.), vec3(12.9, 78.2, 37.7))) * 4375.5); piel *= mix(vec3(1.), vec3(.55, .5, .38), mugre * .75); piel = mix(piel, vec3(.13, .1, .06), abajo * (.45 + .5 * mugre));
        piel = mix(piel, vec3(.13, .115, .035), chorro * .75); piel *= 1. - .35 * ss(.62, .7, hf.r * hf.g + .1);
        piel = mix(piel, vec3(.05, .055, .03), raja); piel = mix(piel, vec3(.62, .58, .46), filo * .6);
        if (!gl_FrontFacing) piel = vec3(.24, .22, .15) * (.6 + col * .5);
        diffuseColor.rgb = piel;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.62, .3, chorro) + mugre * .2;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = hBulto(-vViewPosition, normal, (hf.b * .012 + hg.b * .006 - raja * .012 - filo * .008) * faceDirection);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3(.42, .36, .06) * raja * vA.w * (.05 + dano * .3) * (gl_FrontFacing ? 1. : 0.);');
  }; extra.clave = 'cascara'; return conLuz(m, extra);
}
function matCarne() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0 });
  const extra = s => {
    s.uniforms.uGri = { value: grietas() }; s.uniforms.uHora = uTiempo;
    s.vertexShader = V_INST + s.vertexShader.replace('#include <begin_vertex>', V_CUERPO);
    s.fragmentShader = F_CUERPO + s.fragmentShader
      .replace('#include <color_fragment>', `
        vec3 hn = hDir(); vec4 hg = hGri(hn, vA.x * 2.), hf = hGri(hn.yzx, vA.x); float vena = ss(.42, .5, hf.b) * ss(.6, .52, hf.b), pulso = .75 + .25 * sin(uHora * 3.1 + vA.x * 40.);
        float hondo = ss(.0, .22, hg.r); vec3 carne = mix(vec3(.06, .045, .014), vec3(.33, .215, .045), hg.b * .6 + hondo * .4), brilla = vec3(0.);
        carne = mix(carne, vec3(.22, .045, .03), vena * .7); float boca = hn.z > 0. ? exp(-hn.x * hn.x * 6. - (hn.y + .2) * (hn.y + .2) * 34.) : 0.;
        carne = mix(carne, vec3(.09, .012, .01), boca * .9); brilla = vec3(.5, .33, .05) * .55 * (ss(.45, 1.05, hn.y) * .34 + .03 + vA.y * .06) * pulso * vA.w * hondo * (.2 + hf.b * 1.1); brilla *= 1. - boca;
        if (vQ > .5 && vA.z < -.5) discard; // el avestruz lleva los ojos en su otra cabeza
        if (vQ > .5) { vec3 oc = vL - vec3(sign(vL.x) * .142, .142, .268); vec2 q = vec2(oc.x + sign(vL.x) * .012, oc.y - .002) / .078; float d = length(q); if (oc.z < 0.) d = 2.;
          carne = mix(vec3(.62, .55, .34), vec3(.5, .08, .04), ss(.45, 1., d) * ss(.35, .65, hf.b) + .15); float iris = 1. - ss(.42, .5, d), pup = 1. - ss(.13, .2, d);
          brilla = mix(vec3(0.), vec3(1.6, .62, .06) * (1.3 - d), iris) * (1. - pup) * vA.w * 2.4 + vec3(.5, .16, .01) * exp(-d * 2.5) * vA.w; carne *= 1. - pup; }
        diffuseColor.rgb = carne;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vQ > .5 ? .08 : .22 + hg.b * .2;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if (vQ < .5) normal = hBulto(-vViewPosition, normal, hf.b * .035 + hg.b * .03 + hondo * .02 - vena * .008);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += brilla;');
  }; extra.clave = 'carne'; return conLuz(m, extra);
}
// Piel de pata de gallina: escamas en filas, unas negras.
function matPiel() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0, vertexColors: true });
  const extra = s => {
    s.vertexShader = 'attribute float aParte; varying vec3 vL; varying float vQ, vRad;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL = position; vQ = aParte; vRad = length(instanceMatrix[0].xyz);');
    s.fragmentShader = `varying vec3 vL; varying float vQ, vRad;
      vec3 hBulto(vec3 pos, vec3 nor, float h) { vec3 sx = dFdx(pos), sy = dFdy(pos), r1 = cross(sy, nor), r2 = cross(nor, sx); float d = dot(sx, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * nor - g); }
      float hAz(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }\n` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 eq = vRad < .5 ? vec2(atan(vL.x, vL.z) * 1.9, vL.y * 22.) : vec2(atan(vL.x, vL.z) * 2.5, (vL.y + length(vL.xz)) * 90.); eq.x += .5 * mod(floor(eq.y), 2.);
        vec2 ef = fract(eq) - .5; float ez = hAz(floor(eq)), eb = smoothstep(.5, .3, max(abs(ef.x), abs(ef.y) * 1.02)); if (vQ > 1.5) { eb = 1.; ez = .5; }
        diffuseColor.rgb *= (.55 + .45 * eb) * (.82 + .3 * ez) * (ez > .93 ? .6 : 1.) * (.65 + .5 * smoothstep(-1.1, -.2, vL.y * (vRad < .5 ? 1. : 0.)));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vQ > 1.5 ? .22 : .42 + .3 * ez;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = hBulto(-vViewPosition, normal, eb * .0025);');
  }; extra.clave = 'piel'; return conLuz(m, extra);
}
function matTela() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, side: THREE.DoubleSide });
  const extra = s => {
    s.uniforms.uGri = { value: grietas() }; s.vertexShader = 'varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL = position;');
    s.fragmentShader = 'uniform sampler2D uGri; varying vec3 vL; vec3 hBulto(vec3 pos, vec3 nor, float h) { vec3 sx = dFdx(pos), sy = dFdy(pos), r1 = cross(sy, nor), r2 = cross(nor, sx); float d = dot(sx, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * nor - g); }\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float ta = atan(vL.x, vL.z), hilo = sin(ta * 420.) * sin(vL.y * 900.); vec4 tg = texture2D(uGri, vec2(ta * .7, vL.y * 1.9)), th = texture2D(uGri, vec2(ta * .33 + .2, vL.y * .8 + .3));
        float cost = min(abs(abs(ta) - 1.57), abs(vL.y + .31 + .01 * sin(ta * 5.)) * 5.), punt = smoothstep(.02, .0, cost); if (th.b > .69 && tg.b > .5) discard;
        diffuseColor.rgb *= (.8 + .2 * hilo) * (.55 + .8 * tg.b) * (1. - punt * .5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.05, .06, .012), smoothstep(.52, .66, th.b) * .85); if (!gl_FrontFacing) diffuseColor.rgb *= .35;`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = hBulto(-vViewPosition, normal, (tg.b * .03 + th.b * .03 - punt * .004) * faceDirection);');
  }; extra.clave = 'tela'; return conLuz(m, extra);
}
const matSimple = o => conLuz(new THREE.MeshStandardMaterial({ vertexColors: true, ...o }));

// ---- ropa ----
const geoCasco = () => { const L = p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(q[0], q[1])), 26), t = L([[0.29, 0], [0.33, -0.012], [0.335, 0], [0.275, 0.03], [0.265, 0.1], [0.22, 0.18], [0.13, 0.235], [0, 0.25]]), v = L([[0.2, 0], [0.37, -0.02], [0.375, -0.008], [0.25, 0.02]]); const viz = v; const p = viz.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) < 0) p.setZ(i, p.getZ(i) * 0.7); const c = new THREE.TorusGeometry(0.25, 0.018, 6, 20, P); c.scale(1, 1, 1.6); c.rotateY(P / 2); c.translate(0, 0.02, 0); const f = new THREE.CylinderGeometry(0.045, 0.05, 0.05, 14); f.rotateX(P / 2); f.translate(0, 0.1, 0.275); return junta([{ g: t }, { g: viz }, { g: c }, { g: f, c: [0.12, 0.12, 0.12] }]); };
// Lo que distingue a La Clueca: cresta, pico, barbas y una cola de plumas rotas.
const geoGala = () => {
  const bola = (x, y, z, a, b, c, gx = 0) => { const g = new THREE.SphereGeometry(1, 14, 10); g.scale(a, b, c); if (gx) g.rotateX(gx); g.translate(x, y, z); return g; };
  const rojo = [0.36, 0.035, 0.025], cuerno = [0.42, 0.27, 0.09], l = [];
  [[0.27, 0.5, 0.07], [0.15, 0.6, 0.1], [0, 0.66, 0.12], [-0.14, 0.6, 0.1], [-0.25, 0.49, 0.075]].forEach(([z, y, h], i) => l.push({ g: bola(0, y, z, 0.03, h, 0.062, (i - 2) * -0.28), c: rojo }));
  for (const s of [-1, 1]) l.push({ g: bola(s * 0.055, -0.17, 0.43, 0.032, 0.085, 0.022), c: rojo });
  l.push({ g: curvo([[0, 0.06, 0.32, 0.1], [0, 0.045, 0.42, 0.082], [0, 0.005, 0.5, 0.046], [0, -0.05, 0.545, 0.006]], 12), c: cuerno }, { g: curvo([[0, -0.03, 0.32, 0.08], [0, -0.06, 0.41, 0.056], [0, -0.085, 0.47, 0.006]], 10), c: [0.3, 0.17, 0.06] });
  for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.27, L = 0.42 - Math.abs(i - 4) * 0.035 - (i % 3 === 1 ? 0.1 : 0), g = new THREE.PlaneGeometry(0.1, L, 2, 6), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const v = p.getY(k) / L + 0.5; p.setXYZ(k, p.getX(k) * (0.5 + Math.sin(Math.min(1, v * 1.1) * 2.6) * 0.75), v * L, -v * v * 0.16 + Math.abs(p.getX(k)) * 0.35); } g.computeVertexNormals(); g.rotateX(-0.75); g.rotateZ(-a); g.translate(Math.sin(a) * 0.1, -0.12 + Math.cos(a) * 0.06, -0.34); const q = 0.05 + (i % 2) * 0.05; l.push({ g, c: [q * 1.5, q * 0.8, q * 0.45] }); }
  return junta(l);
};
const geoOverol = () => { const pr = []; for (let i = 0; i <= 16; i++) { const y = -1 + i / 16 * 0.62, s = Math.sqrt(Math.max(0, 1 - y * y)); pr.push(new THREE.Vector2(CUERPO.R * anchoEn(y) * s * 1.035 + 0.004, CUERPO.H * y * 1.03)); } const g = new THREE.LatheGeometry(pr, 40), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = p.getY(i) / CUERPO.H; if (k > -0.42) p.setY(i, p.getY(i) + 0.02 * Math.sin(a * 5) + 0.014 * Math.sin(a * 13)); }
  const tira = s => curvo(Array.from({ length: 13 }, (_, i) => { const a = i / 12, y = mez(-0.08, 0.55, Math.sin(a * P)), z = Math.cos(a * P), x = s * 0.52, q = Math.sqrt(Math.max(0.02, 1 - y * y - x * x)), k = CUERPO.R * anchoEn(y) * 1.03; return [x * k, y * CUERPO.H, z * q * k, 0.02]; }), 6);
  g.computeVertexNormals(); return junta([{ g }]); };

const pluma = (ancho, L, x, y, z, rx, rz, c, dobla = 0.16) => { const g = new THREE.PlaneGeometry(ancho, L, 2, 6), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const v = p.getY(k) / L + 0.5; p.setXYZ(k, p.getX(k) * (0.5 + Math.sin(Math.min(1, v * 1.1) * 2.6) * 0.75), v * L, -v * v * dobla + Math.abs(p.getX(k)) * 0.35); } g.computeVertexNormals(); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return { g, c }; };
const OSCURA = i => { const q = 0.045 + (i % 3) * 0.03; return [q * 1.4, q * 0.95, q * 0.75]; };
// El avestruz: un ala (cuelga hacia -y) y la cola.
const geoAla = () => junta([0, 1, 2, 3, 4, 5].map(i => pluma(0.13, 0.5 - i * 0.045, 0, 0.02, 0.16 - i * 0.075, 0.12 + i * 0.08, P, OSCURA(i), 0.1)));
const geoCola = () => junta(Array.from({ length: 11 }, (_, i) => { const a = (i - 5) * 0.24; return pluma(0.12, 0.5 - Math.abs(i - 5) * 0.03, Math.sin(a) * 0.1, Math.cos(a) * 0.05, 0, -0.5 - (i % 2) * 0.25, -a, i % 4 === 1 ? [0.5, 0.45, 0.36] : OSCURA(i)); }));
// Su cabeza: un huevo chico con pico y ojos de brasa. Un color mayor que 1 brilla solo.
const geoCabeza = () => {
  const bola = (x, y, z, a, b, c, col) => { const g = new THREE.SphereGeometry(1, 16, 12); g.scale(a, b, c); g.translate(x, y, z); return { g, c: col }; }, hueso = [0.62, 0.52, 0.36], pico = [0.3, 0.17, 0.05];
  return junta([bola(0, 0.02, 0, 0.13, 0.125, 0.17, hueso), { g: curvo([[0, 0.02, 0.12, 0.085], [0, 0.015, 0.24, 0.062], [0, -0.005, 0.35, 0.036], [0, -0.05, 0.42, 0.004]], 10), c: pico }, { g: curvo([[0, -0.05, 0.1, 0.07], [0, -0.075, 0.22, 0.045], [0, -0.09, 0.32, 0.005]], 10), c: [0.2, 0.1, 0.03] },
    ...[-1, 1].flatMap(s => [bola(s * 0.1, 0.055, 0.075, 0.05, 0.05, 0.05, [0.05, 0.03, 0.02]), bola(s * 0.122, 0.058, 0.09, 0.034, 0.036, 0.036, [7, 2.6, 0.35])]), ...[-1, 0, 1].map(i => pluma(0.05, 0.24, i * 0.03, 0.12, -0.05, -0.5, i * -0.35, [0.16, 0.1, 0.07]))]);
};
const geoCuello = () => junta([{ g: new THREE.LatheGeometry([[0.9, -1.06], [1.02, -0.92], [0.97, -0.7], [1.03, -0.5], [0.97, -0.28], [1.02, -0.06], [0.9, 0.06]].map(q => new THREE.Vector2(q[0], q[1])), 14), c: [1, 1, 1] }]);
const geoBuche = () => { const g = new THREE.SphereGeometry(1, 18, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.1 * Math.sin(x * 7 + y * 5) * Math.sin(z * 6 - y * 4) - 0.18 * Math.max(0, y); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return junta([{ g }]); };
function matBrasa() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, side: THREE.DoubleSide });
  const extra = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float brasa = max(0., max(vColor.r, vColor.g) - 1.); diffuseColor.rgb = min(diffuseColor.rgb, vec3(.8));').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(.95, roughnessFactor, smoothstep(.1, .35, max(vColor.r, vColor.g)));').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * step(.001, brasa) * .3;'); }; extra.clave = 'brasa'; return conLuz(m, extra);
}

export const TIPOS = {
  podrido: { esc: 1.13, brazo: 0.36, pierna: 0.34, corona: 0.72 },
  // Tan lleno que se le trasluce lo de adentro.
  hinchado: { esc: 1.16, ancho: 1.42, brazo: 0.32, pierna: 0.33, grueso: 1.15, corona: 0.98, color: [0.36, 0.46, 0.2] },
  // Un pájaro de verdad: patas largas, cuello, alas, y el huevo echado hacia adelante.
  avestruz: { esc: 1.5, ave: 1, ancho: 1.12, cadera: 1.5, brazo: 0.4, pierna: 0.5, grueso: 1.05, corona: 1.2, color: [0.72, 0.66, 0.52] },
  // Flaco, encorvado y con un buche que le brilla antes de tirar.
  escupidor: { esc: 1.12, ancho: 0.86, alarga: 1.1, brazo: 0.4, pierna: 0.36, corona: 1.2, color: [0.4, 0.33, 0.44] },
  // El pollito que no alcanzó a nacer: medio huevo con patas, todo boca.
  polluelo: { esc: 0.6, ancho: 1.08, brazo: 0.24, pierna: 0.4, corona: 0.3, color: [0.66, 0.6, 0.45] },
  // La jefa. Acorazada: solo le duele cuando abre el pecho.
  clueca: { esc: 2.6, ancho: 1.22, brazo: 0.36, pierna: 0.36, grueso: 1.7, corona: 1.05, color: [0.4, 0.2, 0.12] },
};
const TONOS = [[0.78, 0.63, 0.42], [0.6, 0.34, 0.18], [0.74, 0.62, 0.44], [0.5, 0.25, 0.12], [0.7, 0.6, 0.38], [0.55, 0.47, 0.28]];
const ROPA = [0x56606b, 0x6a6048, 0x6b4a3c, 0x4c5a48, 0x59503f], CASCOS = [0xd9a41c, 0xc8c0a8, 0xa83a22, 0x2f5f86];

export class Horda {
  constructor(mundo, max = 40) {
    this.max = max; this.grupo = new THREE.Group(); this.vivos = new Map(); this.T = 0; const attr = n => new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.a = { aA: attr(), aB: attr(), aC: attr(), aD: attr() };
    const casc = geoCascara(); casc.setAttribute('aParte', new THREE.Float32BufferAttribute(new Float32Array(casc.attributes.position.count), 1)); const carne = geoCarne();
    for (const g of [casc, carne]) for (const k in this.a) g.setAttribute(k, this.a[k]);
    const I = (g, m, n, som = true) => { const q = new THREE.InstancedMesh(g, m, n); q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); q.frustumCulled = false; q.castShadow = som; q.receiveShadow = true; q.count = 0; this.grupo.add(q); return q; };
    this.casc = I(casc, matCascara(), max); this.carne = I(carne, matCarne(), max, false); this.carne.instanceMatrix = this.casc.instanceMatrix;
    const piel = this.piel = matPiel(); this.hueso = I(geoHueso(), piel, max * 8); this.mano = I(geoMano(), piel, max * 2); this.pata = I(geoPata(), piel, max * 2);
    const tela = mundo?.tex?.hornea?.('arpillera'), pint = mundo?.tex?.hornea?.('pintura');
    this.overol = I(geoOverol(), matTela(), max); this.casco = I(geoCasco(), matSimple({ roughness: 0.42 }), max); this.gala = I(geoGala(), matSimple({ roughness: 0.55, side: THREE.DoubleSide }), 2);
    const brasa = matBrasa(); this.ala = I(geoAla(), brasa, 8); this.cola = I(geoCola(), brasa, 4); this.cabeza = I(geoCabeza(), brasa, 4); this.buche = I(geoBuche(), brasa, 8); this.buche.castShadow = false; this.cuello = I(geoCuello(), brasa, 4 * 8);
    const c = new THREE.Color(); for (const q of [this.overol, this.casco, this.hueso, this.mano, this.pata, this.buche, this.cuello]) for (let i = 0; i < q.instanceMatrix.count; i++) q.setColorAt(i, c.set(0xffffff));
    mundo?.escena?.add(this.grupo);
  }
  // Cada cuadro: empieza(dt), pon(z) por zombie, termina().
  empieza(dt) { this.T += dt; this.dt = dt; this.n = this.nh = this.nm = this.np = this.no = this.nc = this.ng = this.nv = this.nb = 0; }
  termina() {
    this.casc.count = this.carne.count = this.n; this.hueso.count = this.nh; this.mano.count = this.nm; this.pata.count = this.np; this.overol.count = this.no; this.casco.count = this.nc; this.gala.count = this.ng; this.gala.instanceMatrix.needsUpdate = true;
    this.ala.count = this.nv * 2; this.cola.count = this.cabeza.count = this.nv; this.buche.count = this.nb; this.cuello.count = this.nv * 8;
    for (const q of [this.casc, this.hueso, this.mano, this.pata, this.overol, this.casco, this.ala, this.cola, this.cabeza, this.buche, this.cuello]) { q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; } for (const k in this.a) this.a[k].needsUpdate = true;
  }
  _hueso(a, b, r, c) { const d = _d.subVectors(b, a), l = d.length() || 1e-4; _q.setFromUnitVectors(ABAJO, d.multiplyScalar(1 / l)); _m.compose(a, _q, _s.set(r, l, r)); this.hueso.setMatrixAt(this.nh, _m); this.hueso.setColorAt(this.nh++, c); }
  // El mismo azar que reparte los cascos en `pon`.
  conCasco(id) { const s = Math.sin((id + 1) * 91.7 + 12 * 47.3) * 9137.1; return s - Math.floor(s) < 0.22; }
  // Cuello, cabeza, alas y cola: van colgados del huevo `MB` ya puesto en su sitio.
  _ave(z, e, k, T, cae, est, p) {
    if (this.nv >= 4) return; const i = this.nv++, [h, w] = cabezaAve(est, p, est === 'anda' ? e.fase : T), R = _R;
    A.set(0, CUERPO.H * 0.62, 0.2).applyMatrix4(MB); B.set(0, mez(h, 0.3, cae), mez(w, 1.3, cae)).applyQuaternion(QY); B.x += z.x + (est === 'aturde' ? Math.sin(T * 3.1) * 0.22 : est === 'carga' ? Math.sin(T * 46) * 0.03 : 0); B.y += z.y + (est === 'sale' ? -(1 - suave(p)) * 2.4 : 0); B.z += z.z;
    C.set(0, est === 'embiste' || est === 'carga' ? 0.15 : 0.55, 0.42).applyQuaternion(QY).add(A).lerp(B, 0.28); _c.setRGB(0.44, 0.25, 0.19); let ant = R[0].copy(A);
    for (let j = 1; j <= 8; j++) { const t = j / 8, q = R[1 + j % 2]; q.set(0, 0, 0).addScaledVector(A, (1 - t) * (1 - t)).addScaledVector(C, 2 * t * (1 - t)).addScaledVector(B, t * t); { const d = _d.subVectors(q, ant), l = d.length() || 1e-4, g = mez(0.1, 0.05, Math.sqrt(t)) * k; _q.setFromUnitVectors(ABAJO, d.multiplyScalar(1 / l)); _m.compose(ant, _q, _s.set(g, l, g)); this.cuello.setMatrixAt(i * 8 + j - 1, _m); this.cuello.setColorAt(i * 8 + j - 1, _c); } ant = R[0].copy(q); }
    _q.setFromEuler(_e.set(est === 'embiste' ? 0.1 : est === 'aturde' ? 0.4 + Math.sin(T * 3.1) * 0.3 : cae ? 0.6 : 0.16, est === 'anda' ? Math.sin(T * 0.8) * 0.3 : 0, est === 'aturde' ? Math.sin(T * 2.3) * 0.5 : cae * 1.1, 'YXZ')).premultiply(QY); _m.compose(B, _q, _s.set(k * 0.98, k * 0.98, k * 0.98)); this.cabeza.setMatrixAt(i, _m);
    if (z.casco) { _m2.compose(_d.set(0, 0.06, -0.02), _q2.setFromEuler(_e.set(-0.18, 0, 0.08)), _s.setScalar(0.56)); _m2.premultiply(_m); this.casco.setMatrixAt(this.nc, _m2); this.casco.setColorAt(this.nc++, _c.set(CASCOS[0])); }
    const bate = est === 'embiste' ? 1.15 + Math.sin(T * 30) * 0.3 : est === 'carga' ? 0.7 + Math.sin(T * 24) * 0.25 : est === 'aturde' ? 0.15 : 0.22 + Math.abs(Math.sin(e.fase)) * 0.2;
    for (const s of [-1, 1]) { _m2.compose(_d.set(s * 0.37, 0.14, -0.05), _q2.setFromEuler(_e.set(-1.05, 0, s * bate, 'ZXY')), _s.set(1.25, 1.25, 1.25)); _m2.premultiply(MB); this.ala.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), _m2); }
    _m2.compose(_d.set(0, -CUERPO.H * 0.86, -0.12), _q2.setFromEuler(_e.set(-2.0 + Math.sin(T * 5) * 0.06, 0, 0)), _s.set(1.15, 1.15, 1.15)); _m2.premultiply(MB); this.cola.setMatrixAt(i, _m2);
  }
  // z: {id, sem, tipo, x,y,z, yaw, vel, est, p, dan, hoyos:[[x,y,z,r]x2], sinPiernas, golpe, alba}
  // est: 'carga' (p) | 'embiste' | 'aturde' | 'escupe' (p) son de los que tienen maña;
  // 'anda' | 'ataca' (p 0..1) | 'rompe' (p ciclo) | 'sube' (p) | 'sale' (p) | 'muere' (p segundos)
  pon(z) {
    if (this.n >= this.max || (z.tipo === 'hinchado' && z.est === 'muere')) return; // el que revienta no deja cuerpo
    const t = TIPOS[z.tipo] || TIPOS.podrido, k = t.esc, sem = z.sem || 0, az = i => { const s = Math.sin((sem + 1) * 91.7 + i * 47.3) * 9137.1; return s - Math.floor(s); };
    let e = this.vivos.get(z.id); if (!e) this.vivos.set(z.id, e = { fase: az(1) * 6, boca: 0, inc: 0, vel: 0, golpe: 0 }); e.visto = this.T; e.pecho = (e.pecho || 0) + ((z.abre ? 1 : 0) - (e.pecho || 0)) * Math.min(1, this.dt * 5);
    e.vel += ((z.vel || 0) - e.vel) * Math.min(1, this.dt * 8); e.golpe = Math.max(z.golpe || 0, e.golpe - this.dt * 5); const corre = lim((e.vel - 2.4) / 2.6), paso = mez(0.42, 0.95, lim(e.vel / 5.5)) * k; e.fase += e.vel * this.dt / paso * P * 0.62;
    const f = e.fase, T = this.T + az(2) * 20, cojo = az(3) > 0.55 ? 0.55 : 1, est = z.est || 'anda', bajo = z.sinPiernas ? 1 : 0; let p = z.p || 0;
    let alto = CUERPO.cadera * k * (t.cadera || 1) * (z.sinPiernas ? 0.42 : 1), cab = 0.1 + 0.05 * Math.sin(T * 1.3), lado = Math.sin(f) * mez(0.11, 0.05, corre), boca = 0.18 + 0.16 * Math.sin(T * 1.9) + corre * 0.4, hy = 0, sx = 1, sy = t.alarga || 1, dan = z.dan || 0, brillo = 1, inc = 0.02 + corre * 0.24 + cab * 0.3, buche = 1, giro = 0, sub = 0;
    if (bajo) { inc = 0.95 + 0.06 * Math.sin(f); alto = 0.42 * k; }
    hy = Math.abs(Math.cos(f)) * mez(0.03, 0.075, corre) * k; giro = Math.sin(f) * 0.12;
    if (z.tipo === 'escupidor') inc += 0.12;
    if (z.tipo === 'hinchado') { const l = Math.sin(T * 4.2); dan = Math.max(dan, 0.3); brillo = 1.9 + l * 0.8; sx = 1 + l * 0.02; lado *= 1.8; if (est === 'carga') { const g = suave(p); sx = 1 + g * 0.42 + Math.sin(T * 44) * 0.025 * g; sy = 1 + g * 0.14; brillo = 3 + g * 7; dan = 0.3 + g * 0.5; boca = 0.3 + g * 0.8; inc = -0.15 * g; } }
    // Se echa atrás y recién ahí se tira encima: se le ve la cara y se ve venir.
    if (est === 'ataca') { const g = p < 0.38 ? -suave(p / 0.38) * 0.42 : -0.42 + suave((p - 0.38) / 0.16) * 0.86 - suave((p - 0.6) / 0.4) * 0.44; inc = g; boca = 0.55 + 0.6 * Math.sin(lim(p) * P); }
    else if (est === 'escupe') { const g = p < 0.55 ? -suave(p / 0.55) * 0.55 : -0.55 + suave((p - 0.55) / 0.1) * 1.05 - suave((p - 0.7) / 0.3) * 0.45; inc = g; boca = p < 0.5 ? 0.15 : 1.1; buche = p < 0.6 ? 1 + suave(p / 0.55) * 0.85 : 1.85 - suave((p - 0.6) / 0.12) * 1.2; } else if (est === 'rompe') { inc += 0.1 + 0.16 * Math.sin(p * P * 2); boca = 0.5; }
    else if (est === 'sale') { sub = -(1 - suave(p)) * 1.75 * k; inc += (1 - p) * 0.5; boca = 0.9; lado += Math.sin(T * 9) * 0.1 * (1 - p); } else if (est === 'sube') { inc += Math.sin(p * P) * 0.95; boca = 0.6; }
    let cae = 0, plano = 0; if (est === 'muere') { cae = suave(p / 0.55); plano = suave((p - 1.6) / 1.6); boca = 1; brillo = 1 - lim(p / 1.4) * 0.92; dan = Math.max(dan, mez(dan, 0.75, lim(p * 2))); if (p > 0.45) { const b = Math.exp(-(p - 0.45) * 6) * Math.abs(Math.sin((p - 0.45) * 13)) * 0.09; hy = b; } else hy = 0; alto = mez(alto, 0.36 * k, cae); sx = 1 + plano * 0.35; }
    if (t.ave) { boca = -1; e.boca = -1; inc = (est === 'embiste' ? 1.32 : est === 'carga' ? 0.95 + suave(p * 2) * 0.32 : est === 'aturde' ? 0.8 + Math.sin(T * 3.1) * 0.08 : est === 'ataca' ? 0.95 + 0.25 * Math.sin(lim(p) * P) : 0.95); if (est === 'carga') hy = Math.abs(Math.sin(T * 13)) * 0.05; if (est === 'aturde') lado += Math.sin(T * 3.1) * 0.1; }
    e.boca += (boca - e.boca) * Math.min(1, this.dt * 10);
    const dc = az(4) > 0.45 ? -1 : 1; inc = inc - e.golpe * 0.5; if (cae) { inc = mez(inc, dc * 1.5, cae); lado = mez(lado, (az(5) - 0.5) * 0.7, cae); }
    _pos.set(z.x, z.y + sub + (alto + hy + CUERPO.H * 0.86 * k * mez(1, 0.12, Math.max(cae, bajo * 0.35))) * (1 - plano * 0.75), z.z); _e.set(0, z.yaw, 0, 'YXZ'); QY.setFromEuler(_e); _e.set(inc, giro * (1 - cae), lado, 'YXZ'); QB.setFromEuler(_e).premultiply(QY);
    // El cuerpo gira alrededor de la cadera, no de su centro.
    if (!cae) { _d.set(0, CUERPO.H * 0.86 * k, 0); _pos.sub(_d).add(_d.applyQuaternion(QB)); }
    if (t.ave) _pos.add(_d.set(0, 0, -0.5 * (1 - cae)).applyQuaternion(QY));
    if (cae) _pos.add(_d.set(0, 0, dc * 0.45 * cae * k).applyQuaternion(QY));
    MB.compose(_pos, QB, _s.set(k * (t.ancho || 1) * sx, k * sy, k * (t.ancho || 1) * mez(1, 0.42, plano)));
    const i = this.n++, tono = t.color || TONOS[az(6) * TONOS.length | 0], h = z.tipo === 'clueca' ? [e.pecho > 0.02 ? [0, -0.5, 0.87, 0.66 * e.pecho] : null, (z.hoyos || [])[0]] : z.hoyos || [], w = 0.85 + az(7) * 0.3; this.casc.setMatrixAt(i, MB);
    this.a.aA.setXYZW(i, az(8), dan, e.boca, brillo * (z.brillo || 1) * (1 + e.pecho * 2.2)); this.a.aB.setXYZW(i, tono[0] * w, tono[1] * w, tono[2] * w, t.corona + (az(9) - 0.5) * 0.22);
    for (const [q, a] of [[0, 'aC'], [1, 'aD']]) h[q] ? this.a[a].setXYZW(i, ...h[q]) : this.a[a].setXYZW(i, 0, 5, 0, 0);
    if (az(10) < 0.5 && t === TIPOS.podrido) { this.overol.setMatrixAt(this.no, MB); this.overol.setColorAt(this.no++, _c.set(ROPA[az(11) * 5 | 0])); }
    if (!t.ave && (z.casco ?? (az(12) < 0.22 && t === TIPOS.podrido))) { _m.compose(_d.set(0.01, 0.42, -0.07), _q.setFromEuler(_e.set(-0.4, 0, 0.1)), _s.set(0.98, 0.98, 0.98)).premultiply(MB); this.casco.setMatrixAt(this.nc, _m); this.casco.setColorAt(this.nc++, _c.set(CASCOS[az(13) * 4 | 0])); }
    // extremidades
    _c.setRGB(0.42 + az(14) * 0.16, 0.28 + az(14) * 0.1, 0.09 + az(15) * 0.06); const L1 = t.brazo * k, G1 = t.pierna * k, an = t.ancho || 1, gr = (t.grueso || 1) * k;
    if (z.tipo === 'clueca' && this.ng < 2) this.gala.setMatrixAt(this.ng++, MB);
    if (t.ave) { this._ave(z, e, k, T, cae, est, p); _c.setRGB(0.5, 0.33, 0.16); }
    if (z.tipo === 'escupidor' && this.nb < 8) { const g = 0.125 * buche * (1 + 0.05 * Math.sin(T * 5)); _m.compose(_d.set(0, -0.2 - buche * 0.03, 0.34 + g * 0.3), _q.identity(), _s.set(g * 1.15 / an, g * 1.1, g)).premultiply(MB); this.buche.setMatrixAt(this.nb, _m); const v = cae ? 0.2 : (0.75 + 0.25 * Math.sin(T * 5)) * buche; this.buche.setColorAt(this.nb++, _c2.setRGB(1.05 * v, 1.45 * v, 0.14 * v)); }
    for (const s of [-1, 1]) {
      if (!t.ave) {
      A.set(s * 0.375 * an, -0.02, 0.06).applyMatrix4(MB); // hombro
      const fb = f + (s > 0 ? P : 0); let m;
      if (est === 'ataca') { const q = suave(lim(p * 1.25 - (s > 0 ? 0.12 : 0))), al = Math.sin(q * P); m = T1.set(s * mez(0.5, -0.05, q), 1.25 + al * 0.55 - q * 0.35, 0.45 + al * 0.5); } else if (est === 'rompe') { const q = Math.sin(p * P * 2 + (s > 0 ? P : 0)); m = T1.set(s * 0.26, 1.2 + q * 0.25, 0.62 + q * 0.12); }
      else if (est === 'sale') m = T1.set(s * (0.42 + 0.1 * Math.sin(T * 7 + s)), 1.55 - 0.4 * p + 0.22 * Math.sin(T * 8 + s * 2), 0.35); else if (est === 'sube') m = T1.set(s * 0.32, 1.2 - p * 0.5, 0.55 - p * 0.2);
      else if (bajo) { const q = Math.sin(fb); m = T1.set(s * 0.42, 0.06 + Math.max(0, Math.cos(fb)) * 0.16, 0.62 + q * 0.28); }
      else { const al = 0.16 * Math.sin(T * 1.1 + s * 1.7), br = az(16) > 0.4 ? 1 : (s > 0 ? 0.25 : 1); m = T1.set(s * (0.27 + 0.05 * Math.sin(T * 0.9 + s)), mez(0.72, 1.16, br * (1 - corre * 0.35)) + al * 0.4 + corre * 0.2 * Math.sin(fb), mez(0.22, 0.66, br) + 0.07 * Math.sin(fb) + corre * 0.28 * Math.sin(fb)); }
      m.multiplyScalar(k); if (cae) { _d.set(s * (0.62 + az(17) * 0.2) * k, 0.04 * k, dc * (0.35 + az(18 + s) * 0.6) * k); m.lerp(_d, cae); } m.applyQuaternion(QY); m.x += z.x; m.y += z.y + sub; m.z += z.z;
      B.copy(m); _pole.set(s * 0.8, -0.55, -0.35).applyQuaternion(QY); dosHuesos(A, B, C, L1, L1 * 0.98, _pole); this._hueso(A, C, 0.056 * gr, _c); this._hueso(C, B, 0.046 * gr, _c);
      _d.subVectors(B, C).normalize(); _q.setFromUnitVectors(ABAJO, _d); _q2.setFromAxisAngle(_d, 0); T2.set(0, 0, 1).applyQuaternion(QY); _x.crossVectors(_d, T2).normalize(); T2.crossVectors(_x, _d).normalize(); base(_m, _x.negate(), _d.clone().negate(), T2, B, k); if (s < 0) { _m2.makeScale(-1, 1, 1); } this.mano.setMatrixAt(this.nm, _m); this.mano.setColorAt(this.nm++, _c);
      }
      if (bajo) continue;
      if (t.ave) A.set(s * 0.2, -0.2, -0.16).applyMatrix4(MB); else A.set(s * 0.17 * an, -0.47, 0).applyMatrix4(MB); const fp = f + (s > 0 ? 0 : P), ck = s > 0 ? cojo : 1, zp = Math.sin(fp) * paso * 0.55 * ck * lim(e.vel * 1.4), yp = Math.max(0, Math.cos(fp)) * mez(0.09, 0.26, corre) * ck * lim(e.vel * 1.4);
      T1.set(s * 0.19 * k * an, yp + 0.075 * k, zp + 0.02); let alza = Math.max(0, Math.cos(fp)) * 0.5;
      if (est === 'sube') { const q = lim(p * 1.6 - (s > 0 ? 0 : 0.5)); T1.y += Math.sin(q * P) * 0.55; T1.z += Math.sin(q * P) * 0.25; } if (cae) { _d.set(s * (0.22 + az(20) * 0.2) * k, 0.07 * k, -dc * (0.42 + az(22 + s) * 0.35) * k); T1.lerp(_d, cae); alza = mez(alza, 1.1, cae); }
      T1.applyQuaternion(QY); B.set(z.x + T1.x, z.y + sub + T1.y, z.z + T1.z); _pole.set(s * 0.25, 0.1, 1).applyQuaternion(QY); dosHuesos(A, B, C, G1, G1, _pole); this._hueso(A, C, (t.ave ? 0.1 : 0.074) * gr, _c); this._hueso(C, B, 0.052 * gr, _c);
      _q.setFromEuler(_e.set(alza, s * 0.18, 0, 'YXZ')).premultiply(QY); _d.set(0, -0.055 * k, 0).applyQuaternion(_q).add(B); _m.compose(_d, _q, _s.set(k, k, k)); this.pata.setMatrixAt(this.np, _m); this.pata.setColorAt(this.np++, _c);
    }
  }
  olvida() { for (const [i, e] of this.vivos) if (this.T - e.visto > 2) this.vivos.delete(i); }
}
const ABAJO = V(0, -1, 0), _d = V(), _s = V(), _pos = V(), _pole = V(), _x = V(), A = V(), B = V(), C = V(), T1 = V(), T2 = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), QY = new THREE.Quaternion(), QB = new THREE.Quaternion(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), MB = new THREE.Matrix4(), _e = new THREE.Euler(), _c = new THREE.Color(), _c2 = new THREE.Color(), _R = [V(), V(), V()];
const base = (m, x, y, z, p, k) => { m.makeBasis(x, y, z); m.scale(_s.set(k, k, k)); m.setPosition(p); return m; };
// Codo o rodilla: a fijo, b se acerca si no alcanza, c queda hacia 'pole'.
export function dosHuesos(a, b, c, l1, l2, pole) {
  const d = T2.subVectors(b, a); let l = d.length() || 1e-4; const m = (l1 + l2) * 0.995; if (l > m) { d.multiplyScalar(m / l); b.copy(a).add(d); l = m; } d.multiplyScalar(1 / l);
  const x = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); _x.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); c.copy(a).addScaledVector(d, x).addScaledVector(_x, h);
}
