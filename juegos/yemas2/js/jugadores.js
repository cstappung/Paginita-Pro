// Los huevos que juegan: cascara sana, ojos de verdad, guantes, botas y equipo. Uno por asiento, sin instancias (son pocos).
// El modelo mira a +z; el arma viene mirando a -z, asi que va dada vuelta.
import * as THREE from 'three';
import { conLuz } from './luz.js';
import { CUERPO, grietas, geoCascara, junta, curvo, geoHueso, dosHuesos } from './huevos.js';

const P = Math.PI, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { R, H } = CUERPO;
const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, suave = x => { x = lim(x); return x * x * (3 - 2 * x); }, mez = (a, b, t) => a + (b - a) * t;
// Cascaras como las hay: blanca, morena, celeste de araucana y pintada de codorniz. 'marca' es el color del equipo.
export const ASIENTOS = [
  { nombre: 'Blanco', cascara: 0xe9dfcb, pinta: 0, marca: 0xc8402f, iris: 0x5a3a1c, gorro: 'casco' },
  { nombre: 'Moreno', cascara: 0xb9794f, pinta: 0.25, marca: 0x3f7fd0, iris: 0x2f6a4a, gorro: 'boina' },
  { nombre: 'Celeste', cascara: 0xa9cdc6, pinta: 0.08, marca: 0xe0a92c, iris: 0x3a5f92, gorro: 'aviador' },
  { nombre: 'Codorniz', cascara: 0xd8c9a6, pinta: 1, marca: 0x58a04a, iris: 0x7a5a1e, gorro: 'jockey' },
];

// ---- radio del huevo a la altura y (metros, desde el centro) ----
const radio = y => { const n = lim(y / H, -1, 1); return R * (1 - 0.15 * n - 0.05 * n * n) * Math.sqrt(Math.max(0, 1 - n * n)); };
const sobre = (a, y, d = 0) => [Math.sin(a) * (radio(y) + d), y, Math.cos(a) * (radio(y) + d)];
const rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const TELA = 0, CUERO = 1, METAL = 2, GOMA = 3, LUZ = 4;
const vuelta = (pr, n = 44, a0 = 0, al = 2 * P) => new THREE.LatheGeometry(pr.map(q => new THREE.Vector2(...q)), n, a0, al);
const banda = (y0, y1, d, g = 0.012, n = 6) => { const p = []; for (let i = 0; i <= n; i++) { const y = mez(y0, y1, i / n); p.push([radio(y) + d + g * Math.pow(Math.sin(i / n * P), 0.35), y]); } return vuelta([[radio(y0), y0], ...p, [radio(y1), y1]]); };
const caja = (w, h, d, b = 0.012) => { // caja con canto redondo
  const g = new THREE.BoxGeometry(w, h, d, 6, 6, 6), p = g.attributes.position, q = V(), c = V(); for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); c.set(lim(q.x, -w / 2 + b, w / 2 - b), lim(q.y, -h / 2 + b, h / 2 - b), lim(q.z, -d / 2 + b, d / 2 - b)); q.sub(c); if (q.lengthSq() > 1e-9) q.setLength(b); q.add(c); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); return g; };
const enPiel = (g, a, y, d, giro = 0) => { const s = sobre(a, y, d), i = Math.atan2(radio(y - 0.02) - radio(y + 0.02), 0.04); g.rotateZ(giro); g.rotateX(-i); g.rotateY(a); g.translate(...s); return g; };

function geoEquipo(s) {
  const L = [], pon = (g, c, q = TELA) => L.push({ g, c: rgb(c), q }), M = s.marca, cu = 0x3b2a1c, lona = 0x4c4a36, neg = 0x17181a, fie = 0x8d8f90;
  pon(banda(-0.255, -0.185, 0.006), cu, CUERO); pon(enPiel(caja(0.085, 0.07, 0.02), 0, -0.22, 0.022), 0xa98a4c, METAL); pon(enPiel(caja(0.05, 0.036, 0.022), 0, -0.22, 0.025), neg, METAL);
  for (const a of [0.42, 0.82, -0.42, -0.82]) { pon(enPiel(caja(0.105, 0.125, 0.058, 0.016), a, -0.235, 0.036), lona); pon(enPiel(caja(0.112, 0.05, 0.064, 0.016), a, -0.19, 0.04), 0x413f2d); pon(enPiel(caja(0.016, 0.014, 0.012, 0.004), a, -0.208, 0.075), fie, METAL); }
  for (const a of [1.5, -1.5]) { const g = new THREE.SphereGeometry(0.036, 14, 10); g.scale(1, 1.25, 1); pon(enPiel(g, a, -0.24, 0.05), 0xd8ccb0, CUERO); pon(enPiel(caja(0.02, 0.05, 0.02, 0.006), a, -0.19, 0.056), fie, METAL); }
  for (const l of [-1, 1]) pon(tirante(l), lona); // tirantes por el costado de la cara
  pon(enPiel(caja(0.34, 0.3, 0.15, 0.045), P, -0.02, 0.08), lona); pon(enPiel(caja(0.3, 0.07, 0.16, 0.03), P, 0.135, 0.075), 0x3c3a2a); pon(enPiel(caja(0.2, 0.12, 0.05, 0.02), P, -0.07, 0.165), 0x413f2d);
  { const g = new THREE.CylinderGeometry(0.052, 0.052, 0.36, 18); g.rotateZ(P / 2); pon(enPiel(g, P, 0.215, 0.075), M); }
  pon(enPiel(caja(0.075, 0.13, 0.04, 0.01), -2.25, 0.02, 0.05), neg, GOMA); { const g = curvo([[0, 0, 0, 0.004], [0, 0.14, 0, 0.003], [0, 0.28, 0.01, 0.002]], 5); pon(enPiel(g, -2.25, 0.09, 0.05), neg, GOMA); }
  pon(enPiel(caja(0.05, 0.05, 0.008, 0.003), 1.18, 0.0, 0.03), M);
  const G = s.gorro, borde = y => radio(y);
  if (G === 'casco') {
    pon(vuelta([[borde(0.33) + 0.004, 0.335], [borde(0.33) + 0.052, 0.31], [borde(0.33) + 0.058, 0.318], [borde(0.36) + 0.03, 0.365], [borde(0.42) + 0.036, 0.44], [0.215, 0.545], [0.12, 0.605], [0, 0.625]]), 0x4b5138, METAL);
    pon(banda(0.375, 0.41, 0.032, 0.008), 0x26271c, GOMA); for (const a of [P / 2, -P / 2]) pon(curvo([sobre(a, 0.33, 0.012), sobre(a, 0.12, 0.012), sobre(a * 0.86, -0.08, 0.012), sobre(a * 0.5, -0.17, 0.014), sobre(0, -0.182, 0.014)].map(q => [...q, 0.009]), 6), cu, CUERO);
    pon(enPiel(caja(0.075, 0.06, 0.05, 0.012), 0, 0.4, 0.062), neg, GOMA); const g = new THREE.CylinderGeometry(0.023, 0.023, 0.012, 18); g.rotateX(P / 2); pon(enPiel(g, 0, 0.4, 0.09), 0xfff0cc, LUZ);
  } else if (G === 'boina') {
    pon(banda(0.36, 0.395, 0.006, 0.01), 0x1c1a18, CUERO); const g = vuelta([[borde(0.39), 0.39], [0.33, 0.43], [0.35, 0.462], [0.32, 0.5], [0.2, 0.56], [0, 0.592]]), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = lim((y - 0.39) / 0.05); p.setX(i, x + 0.055 * k); p.setY(i, y - k * (x > 0 ? 0.22 * x : 0.05 * x) + 0.006 * Math.sin(x * 40 + p.getZ(i) * 25) * k); } g.computeVertexNormals(); pon(g, M);
    pon(enPiel(caja(0.045, 0.045, 0.01, 0.004), -0.55, 0.42, 0.05), 0xc9a54a, METAL);
  } else if (G === 'aviador') {
    pon(vuelta([[borde(0.31) + 0.002, 0.3], [borde(0.32) + 0.018, 0.305], [borde(0.4) + 0.016, 0.4], [borde(0.48) + 0.016, 0.48], [0.13, 0.565], [0, 0.588]]), 0x5a3a22, CUERO); pon(curvo([sobre(0, 0.33, 0.02), sobre(0, 0.44, 0.02), sobre(0, 0.52, 0.02), [0, 0.59, 0], sobre(P, 0.52, 0.02), sobre(P, 0.42, 0.02), sobre(P, 0.31, 0.02)].map(q => [...q, 0.007]), 6), 0x3c2616, CUERO);
    for (const l of [-1, 1]) { const g = caja(0.13, 0.22, 0.026, 0.012); pon(enPiel(g, l * 1.45, 0.2, 0.012), 0x5a3a22, CUERO); }
    pon(banda(0.375, 0.41, 0.018, 0.006), neg, GOMA); for (const l of [-1, 1]) { const g = new THREE.TorusGeometry(0.064, 0.016, 10, 26); pon(enPiel(g, l * 0.27, 0.4, 0.045), 0xa8803c, METAL); const v = new THREE.SphereGeometry(0.064, 20, 8, 0, 2 * P, 0, P / 2); v.rotateX(P / 2); v.scale(1, 1, 0.3); pon(enPiel(v, l * 0.27, 0.4, 0.045), M, METAL); }
  } else {
    pon(vuelta([[borde(0.345), 0.34], [borde(0.35) + 0.014, 0.345], [borde(0.42) + 0.018, 0.42], [borde(0.5) + 0.02, 0.5], [0.1, 0.588], [0, 0.6]]), M);
    const g = new THREE.CylinderGeometry(borde(0.36) + 0.17, borde(0.36) + 0.17, 0.014, 40, 4, false, -0.72, 1.44), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), rr = Math.hypot(x, z), k = lim((rr - 0.28) / 0.2); if (rr < 0.05) { p.setX(i, 0); p.setZ(i, 0.24); } p.setY(i, p.getY(i) + 0.355 - x * x * 0.9 - k * 0.03); } g.computeVertexNormals(); pon(g, 0x2a2c2a);
    const b = new THREE.SphereGeometry(0.014, 10, 8); b.translate(0, 0.602, 0); pon(b, 0x2a2c2a); pon(enPiel(caja(0.1, 0.06, 0.012, 0.005), 0, 0.43, 0.024), 0xe8dcc0);
  }
  for (const l of [-1, 1]) pon(curvo([[l * 0.2, 0.262, 0.03], [l * 0.15, 0.283, 0.02], [l * 0.085, 0.268, 0.012], [l * 0.045, 0.247, 0.006]].map(([x, y, r]) => { const q = Math.sqrt(Math.max(0, radio(y) ** 2 - x * x)); return [x, y, q + 0.004, r * 0.55]; }), 8), s.pinta > 0.2 ? 0x2c1a10 : 0x4a3423, CUERO); // cejas
  return junta(L);
}
const tirante = l => curvo(Array.from({ length: 15 }, (_, i) => { const t = i / 14, a = l * mez(1.05, P - 0.5, t), y = mez(-0.2, 0.2, Math.sin(t * P)) + 0.02 * (1 - t); return [...sobre(a, y, 0.012), 0.017]; }), 6);

// Guante: cuelga de la muneca hacia -y; 'cierra' dobla los dedos hacia +z para agarrar.
function geoGuante(cierra, l) {
  const L = [], pon = (g, c, q = CUERO) => L.push({ g, c: rgb(c), q }), pal = new THREE.SphereGeometry(0.05, 18, 14); pal.scale(1, 1.05, 0.62); pal.translate(0, -0.05, 0); pon(pal, 0x4a3524);
  pon(vuelta([[0.034, 0.035], [0.05, 0.03], [0.05, -0.02], [0.044, -0.035]], 20), 0x2c2018); { const g = caja(0.07, 0.045, 0.02, 0.009); g.translate(0, -0.055, -0.026); pon(g, 0x241a12, GOMA); }
  for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.024, lg = [0.055, 0.064, 0.061, 0.05][i], pts = []; let y = -0.086, z = 0, a = 0; for (let k = 0; k < 7; k++) { pts.push([x, y, z, mez(0.0145, 0.0105, k / 6)]); a = cierra * mez(0.2, 2.5, k / 6); y -= Math.cos(a) * lg / 3.4; z += Math.sin(a) * lg / 3.4; } pts.push([x, y, z, 0.002]); pon(curvo(pts, 8), 0x4a3524); }
  pon(curvo([[l * 0.03, -0.035, 0.008, 0.017], [l * 0.056, -0.062, 0.022, 0.016], [l * mez(0.06, 0.035, cierra), -0.09, mez(0.03, 0.05, cierra), 0.014], [l * mez(0.06, 0.008, cierra), -0.108, mez(0.034, 0.062, cierra), 0.011], [l * mez(0.06, -0.002, cierra), -0.112, mez(0.036, 0.064, cierra), 0.002]], 8), 0x4a3524);
  return junta(L);
}
function geoBota() {
  const L = [], pon = (g, c, q = CUERO) => L.push({ g, c: rgb(c), q }), c = 0x33261b; pon(vuelta([[0.058, 0.23], [0.075, 0.225], [0.072, 0.2], [0.07, 0.13], [0.062, 0.07], [0.055, 0.02]], 22), c);
  const f = new THREE.SphereGeometry(1, 24, 18), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * (0.068 + 0.012 * lim(z)), Math.max(-0.03, y * (z > 0 ? 0.062 - 0.012 * z : 0.075)), z * 0.135); } f.computeVertexNormals(); f.translate(0, 0.045, 0.045); pon(f, c);
  const s = new THREE.CylinderGeometry(1, 1, 0.03, 26), q = s.attributes.position; for (let i = 0; i < q.count; i++) { const z = q.getZ(i); q.setXYZ(i, q.getX(i) * (0.074 + 0.012 * lim(z)), q.getY(i) + 0.012, z * 0.143 + 0.045); } s.computeVertexNormals(); pon(s, 0x15120f, GOMA);
  for (let i = 0; i < 4; i++) pon(curvo([[-0.036, 0.09 + i * 0.032, 0.066 - i * 0.002, 0.004], [0, 0.098 + i * 0.032, 0.079 - i * 0.004, 0.005], [0.036, 0.09 + i * 0.032, 0.066 - i * 0.002, 0.004]], 5), 0x9a8a68, TELA);
  return junta(L);
}

const BULTO = 'vec3 hBulto(vec3 pos, vec3 nor, float h) { vec3 sx = dFdx(pos), sy = dFdy(pos), r1 = cross(sy, nor), r2 = cross(nor, sx); float d = dot(sx, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * nor - g); }\n';
const GRI = 'uniform sampler2D uGri; vec4 hGri(vec3 n, float giro) { float a = atan(n.x, n.z) / 6.28318 + giro, b = fract(a + .5) - .5; a = fract(a); return texture2D(uGri, vec2(fwidth(a) <= fwidth(b) + 1e-4 ? a : b, acos(clamp(n.y, -1., 1.)) / 3.14159)); }\n';

function matCascara(u) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0 });
  const extra = s => {
    Object.assign(s.uniforms, u); s.uniforms.uGri = { value: grietas() };
    s.vertexShader = 'varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL = position;');
    s.fragmentShader = GRI + BULTO + 'uniform vec3 uCasc; uniform float uPinta, uDan, uBoca, uSem; varying vec3 vL;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `
        vec3 hn = normalize(vL / vec3(${R.toFixed(3)}, ${H.toFixed(3)}, ${R.toFixed(3)})); vec4 g1 = hGri(hn, uSem), g2 = hGri(hn.zxy, uSem * 3.7), g3 = hGri(hn.yzx, uSem * 1.9);
        vec3 celda = floor(hn * 95.); vec3 cp = fract(hn * 95.) - .5; float poro = smoothstep(.3, .1, length(cp)) * step(.55, fract(sin(dot(celda, vec3(12.9, 78.2, 37.7))) * 4375.5));
        vec3 pc = uCasc * (.88 + .2 * g2.b); pc = mix(pc, uCasc * vec3(.82, .62, .5), smoothstep(.55, .8, g3.b) * .35); pc *= 1. - poro * .12;
        float man = smoothstep(.6, .64, g2.b * .6 + g1.b * .35 + g1.g * .12), man2 = smoothstep(.71, .73, fract(g3.g * 7.) * .55 + g3.b * .5) * smoothstep(.12, .3, g3.r); pc = mix(pc, vec3(.13, .07, .035), clamp((man + man2) * uPinta, 0., 1.) * .85);
        float raja = (1. - smoothstep(.015, .045 + uDan * .05, g1.r)) * smoothstep(1.24 - uDan * 1.12, 1.3 - uDan * 1.04, g2.b + .12 * g1.g + .1); pc = mix(pc, vec3(.5, .24, .02), raja);
        float bx = hn.x / .2, by = hn.y + .13 - .03 * bx * bx, bh = (.008 + uBoca * .1) * sqrt(max(0., 1. - bx * bx)); float boca = abs(bx) < 1. && hn.z > 0. ? smoothstep(.012, -.004, abs(by) - bh) : 0., labio = abs(bx) < 1.15 && hn.z > 0. ? smoothstep(.035, .0, abs(abs(by) - bh - .012)) : 0.;
        pc *= 1. - labio * .22; pc = mix(pc, vec3(.035, .012, .01), boca); float dien = boca * smoothstep(bh - .035, bh - .025, by) * step(.05, uBoca); pc = mix(pc, vec3(.75, .7, .6), dien);
        float sucio = smoothstep(-.35, -.95, hn.y) * (.4 + .6 * g2.b) + smoothstep(.62, .8, g3.b) * .25; pc = mix(pc, vec3(.12, .095, .06), sucio * .65); diffuseColor.rgb = pc;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.36 + .16 * g3.b, .1, raja) + sucio * .3;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = hBulto(-vViewPosition, normal, g2.b * .004 - poro * .0009 - raja * .006 + labio * .006 - boca * .012);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3(.55, .25, .02) * raja * uDan * .35;');
  }; extra.clave = 'sana'; return conLuz(m, extra);
}
let matEq = null;
function matEquipo() {
  if (matEq) return matEq; const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
  const extra = s => {
    s.uniforms.uGri = { value: grietas() }; s.vertexShader = 'attribute float aParte; varying vec3 vL, vNL; varying float vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL = position; vNL = normal; vQ = aParte;');
    s.fragmentShader = 'uniform sampler2D uGri; varying vec3 vL, vNL; varying float vQ;\n' + BULTO + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 an = abs(vNL); vec2 pq = an.y > an.x && an.y > an.z ? vL.xz : an.x > an.z ? vL.zy : vL.xy; vec4 e1 = texture2D(uGri, pq * 1.7), e2 = texture2D(uGri, pq * 5.3 + .3); float hilo = sin(pq.x * 1500.) * sin(pq.y * 1500.), q = floor(vQ + .5);
        float tela = step(q, .5), cuero = step(abs(q - 1.), .5), fierro = step(abs(q - 2.), .5), luzq = step(abs(q - 4.), .5), bul = tela * (hilo * .0004 + e2.b * .006) + cuero * (e2.r * .0012 + e1.b * .005) + (1. - tela - cuero) * e2.b * .0012;
        diffuseColor.rgb *= mix(1., .72 + .5 * e1.b + .1 * hilo, tela); diffuseColor.rgb *= mix(1., .6 + .7 * e2.b, cuero); float gasta = fierro * smoothstep(.6, .72, e2.b * .6 + e1.b * .45); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.32, .3, .27), gasta * .7);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.11, .09, .06), smoothstep(.55, .75, e1.b) * .4 * (1. - luzq));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = tela * .95 + cuero * (.45 + .25 * e1.b) + fierro * (.42 + .2 * e2.b) + step(2.5, q) * .55;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = fierro * (.35 + .5 * gasta);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = hBulto(-vViewPosition, normal, bul * faceDirection);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor * luzq * 3.;');
  }; extra.clave = 'equipo'; return matEq = conLuz(m, extra);
}
function matOjo(iris) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.07, metalness: 0 }), c = new THREE.Color(iris);
  const extra = s => {
    s.uniforms.uIris = { value: c }; s.vertexShader = 'varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL = position;');
    s.fragmentShader = 'uniform vec3 uIris; varying vec3 vL; float oh(float a) { return fract(sin(a * 91.7) * 4375.5); }\n' + s.fragmentShader.replace('#include <color_fragment>', `
      vec3 o = normalize(vL); float d = acos(clamp(o.z, -1., 1.)), a = atan(o.y, o.x); float f1 = mix(oh(floor(a * 14.)), oh(floor(a * 14.) + 1.), fract(a * 14.)), f2 = mix(oh(floor(a * 31.) + 7.), oh(floor(a * 31.) + 8.), fract(a * 31.));
      vec3 bl = mix(vec3(.82, .79, .74), vec3(.7, .42, .34), smoothstep(.75, 1.5, d) * .8); float vena = smoothstep(.06, .0, abs(sin(a * 7. + sin(d * 13.) * .7))) * smoothstep(.65, 1.2, d); bl = mix(bl, vec3(.6, .16, .1), vena * .4);
      vec3 ir = uIris * (.45 + .9 * f1 * f2 + .5 * smoothstep(.45, .22, d)); ir = mix(ir, uIris * .12, smoothstep(.4, .52, d)); vec3 ojo = mix(ir, bl, smoothstep(.5, .55, d)); ojo = mix(vec3(.004), ojo, smoothstep(.19, .215, d)); diffuseColor.rgb = ojo;`);
  }; extra.clave = 'ojo'; return conLuz(m, extra);
}

let G = null;
const formas = () => G ||= {
  cascara: geoCascara(72, 56), ojo: new THREE.SphereGeometry(0.066, 28, 20), parpado: new THREE.SphereGeometry(0.0725, 28, 12, 0, 2 * P, 0, P * 0.5),
  brazo: junta([{ g: vuelta([[0.62, -1], [0.86, -0.97], [0.8, -0.8], [0.98, -0.55], [0.94, -0.3], [1.1, -0.1], [0.8, 0.02], [0, 0.08]], 18), c: rgb(0x5a5842) }]), pierna: junta([{ g: vuelta([[0.75, -1.02], [0.95, -0.95], [0.86, -0.75], [1.02, -0.5], [0.98, -0.25], [1.12, -0.05], [0.8, 0.05], [0, 0.1]], 18), c: rgb(0x45463a) }]),
  bota: geoBota(), dedoD: geoGuante(1, 1), dedoI: geoGuante(0.8, -1), abiertaI: geoGuante(0.18, -1),
};

const ABAJO = V(0, -1, 0), a = V(), b = V(), c = V(), d = V(), e1 = V(), e2 = V(), pole = V(), q = new THREE.Quaternion(), mm = new THREE.Matrix4(), eu = new THREE.Euler();
const hueso = (m, p, h, r) => { d.subVectors(h, p); const l = d.length() || 1e-4; m.position.copy(p); m.quaternion.setFromUnitVectors(ABAJO, d.multiplyScalar(1 / l)); m.scale.set(r, l, r); };
const mano = (m, codo, muneca, haciaZ) => { d.subVectors(muneca, codo).normalize(); e1.crossVectors(d, haciaZ).normalize(); e2.crossVectors(e1, d).normalize(); mm.makeBasis(e1.negate(), c.copy(d).negate(), e2); m.quaternion.setFromRotationMatrix(mm); m.position.copy(muneca); };

export class Jugador {
  constructor(asiento, armas) {
    const s = this.s = ASIENTOS[asiento % ASIENTOS.length], f = formas(), eq = matEquipo(); this.armas = armas; this.T = asiento * 7.3; this.fase = 0; this.k = { vel: 0, ag: 0, des: 0, cae: 0, rev: 0, tiro: 0, rec: 0, aire: 0, pit: 0, dir: 0, golpe: 0 }; this.pest = 1; this.sig = 2;
    this.u = { uCasc: { value: new THREE.Color(s.cascara) }, uPinta: { value: s.pinta }, uDan: { value: 0 }, uBoca: { value: 0 }, uSem: { value: asiento * 0.23 + 0.1 } };
    const M = (g, m, padre) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; padre.add(x); return x; };
    this.g = new THREE.Group(); this.cuerpo = new THREE.Group(); this.g.add(this.cuerpo); const piel = this.piel = matCascara(this.u); M(f.cascara, piel, this.cuerpo); M(geoEquipo(s), eq, this.cuerpo);
    const ojo = matOjo(s.iris), par = conLuz(new THREE.MeshStandardMaterial({ color: new THREE.Color(s.cascara).multiplyScalar(0.8), roughness: 0.5, side: THREE.DoubleSide })); this.ojos = [-1, 1].map(l => {
      const o = new THREE.Group(); o.position.set(l * 0.122, 0.165, Math.sqrt(radio(0.165) ** 2 - 0.122 ** 2) - 0.036); o.rotation.y = l * 0.14; this.cuerpo.add(o); const g = M(f.ojo, ojo, o), up = M(f.parpado, par, o), lo = M(f.parpado, par, o); g.castShadow = up.castShadow = lo.castShadow = false; lo.rotation.x = P; return { o, g, up, lo }; });
    this.bra = [-1, 1].map(() => [M(f.brazo, eq, this.g), M(f.brazo, eq, this.g)]); this.pie = [-1, 1].map(() => [M(f.pierna, eq, this.g), M(f.pierna, eq, this.g), M(f.bota, eq, this.g)]);
    this.manos = [M(f.dedoD, eq, this.g), M(f.dedoI, eq, this.g)]; this.arma = new THREE.Group(); this.arma.rotation.order = 'YXZ'; this.g.add(this.arma); this.puntas = V(); this.boca = V();
  }
  ponArma(id, mejorada) { const k = (id || '') + (mejorada ? '+' : ''); if (k === this.kArma) return; this.kArma = k; this.arma.clear(); this.m = null; if (!id) return; try { this.m = this.armas.modeloMundo(id, { mejorada }); this.arma.add(this.m); this.m.traverse(o => { if (o.isMesh) o.castShadow = true; }); } catch { this.m = null; } }
  bocaMundo(sal) { const p = this.m?.userData.boca; return p ? this.arma.localToWorld(sal.copy(p)) : sal.copy(this.g.position).setY(this.g.position.y + 1.1); }
  // e: {x,y,z, yaw (hacia donde mira el modelo, +z), pitch, vel, lado, adelante, est:'pie'|'agacha'|'desliza'|'caido', aire, revive, tiro (0..1), recarga (0..1 o 0), golpe (0..1), dan 0..1, habla, arma, mejorada}
  pon(e, dt) {
    const k = this.k, T = this.T += dt, va = (n, m, v = 10) => k[n] += (m - k[n]) * Math.min(1, dt * v); this.ponArma(e.arma, e.mejorada);
    va('vel', e.vel || 0, 9); va('ag', e.est === 'agacha' || e.revive ? 1 : 0, 9); va('des', e.est === 'desliza' ? 1 : 0, 12); va('cae', e.est === 'caido' ? 1 : 0, 6); va('rev', e.revive ? 1 : 0, 8); va('aire', e.aire ? 1 : 0, 10); va('pit', e.pitch || 0, 14); va('dir', (e.lado || 0), 8);
    k.tiro = Math.max(e.tiro || 0, k.tiro - dt * 7); k.golpe = Math.max(e.golpe || 0, k.golpe - dt * 2.6); const corre = lim((k.vel - 5.1) / 1.6) * (1 - k.cae), paso = mez(0.55, 1.05, lim(k.vel / 10)), atras = (e.adelante ?? 1) < -0.1 ? -1 : 1; this.fase += k.vel * dt / paso * P * 0.55 * atras;
    const f = this.fase, mueve = lim(k.vel * 0.8) * (1 - k.des) * (1 - k.aire), g = this.g; g.position.set(e.x, e.y, e.z); g.rotation.y = e.yaw; this.u.uDan.value = e.dan || 0;
    let alto = CUERPO.cadera - 0.04 - 0.2 * k.ag - 0.3 * k.des; alto = mez(alto, 0.0, k.cae); const bob = Math.abs(Math.cos(f)) * mez(0.022, 0.06, corre) * mueve + Math.sin(T * 1.7) * 0.004, inc = mez(0.04 + corre * 0.26 + k.ag * 0.12 - k.des * 0.5 + k.rev * 0.32 + k.pit * -0.28, 1.12 + 0.05 * Math.sin(f), k.cae);
    this.cuerpo.rotation.set(inc, Math.sin(f) * 0.07 * mueve + (1 - corre) * 0.1 * (1 - k.cae), Math.sin(f) * 0.045 * mueve - k.dir * 0.09, 'YXZ'); this.cuerpo.position.set(0, H * 0.86, 0).applyQuaternion(this.cuerpo.quaternion); this.cuerpo.position.y += alto + bob; if (k.cae > 0.01) { this.cuerpo.position.y = mez(this.cuerpo.position.y, 0.47, k.cae); this.cuerpo.position.z -= 0.3 * k.cae; }
    this.cuerpo.updateMatrix(); const MB = this.cuerpo.matrix;
    // arma: a la altura del pecho, apunta segun la mirada
    const r = e.recarga ? Math.sin(lim(e.recarga) * P) : 0, larga = this.m && this.m.userData.manoIzq && this.m.userData.manoIzq.z < -0.16, gz = Math.sin(k.golpe * P), rev = k.rev;
    const ay = mez(alto + bob + 0.43, 0.42, k.cae), ap = this.arma; a.set(-0.17 + 0.06 * corre, ay - 0.1 * corre - 0.07 * r, mez(larga ? 0.43 : 0.6, 0.62, k.cae) + gz * 0.22 - 0.045 * k.tiro - 0.12 * corre); ap.position.copy(a); ap.rotation.set(k.pit * (1 - corre) * (1 - rev) - corre * 0.35 + r * 0.45 + k.tiro * 0.09 - rev * 0.6, P + corre * 0.75 * (larga ? 1 : 0.3) + (larga ? 0.05 : 0.1) + gz * 0.5, r * 0.5, 'YXZ'); ap.updateMatrix();
    // brazos
    const izq = this.m?.userData.manoIzq || null, fren = V(0, 0, 1);
    for (let i = 0; i < 2; i++) {
      const l = i ? 1 : -1; b.set(l * 0.372, -0.03, 0.05).applyMatrix4(MB); let dedos = i ? 'dedoI' : 'dedoD';
      if (!i) { if (this.m) e1.set(0.0, -0.035, 0.075).applyMatrix4(ap.matrix); else e1.set(-0.34, alto + 0.25, 0.2 + Math.sin(f) * 0.2 * mueve); }
      else if (izq && !rev) { e1.copy(izq); e1.y -= 0.05; e1.z += 0.05; e1.x -= 0.0; e1.applyMatrix4(ap.matrix); if (r > 0) { e2.set(0.2, alto + 0.26, 0.4); e1.lerp(e2, suave(r * 1.2) * (0.6 + 0.4 * Math.sin(T * 9))); } if (k.cae > 0.4) e1.set(0.4, 0.06, 0.32 + Math.sin(f) * 0.16); } else { e1.set(0.16, mez(alto + 0.3, 0.35, rev) + Math.sin(T * 7) * 0.03 * rev, 0.62); dedos = 'abiertaI'; }
      if (k.cae > 0.4 && i) dedos = 'abiertaI'; const mu = a.copy(e1), codo = V(); pole.set(l * 0.75, -0.8, -0.25); dosHuesos(b, mu, codo, 0.3, 0.3, pole); hueso(this.bra[i][0], b, codo, 0.062); hueso(this.bra[i][1], codo, mu, 0.052);
      const hz = i ? fren.set(-0.6, 0.75, 0.15) : fren.set(0.55, 0.1, 0.8); mano(this.manos[i], codo, mu, hz); if (this.manos[i].geometry !== G[dedos]) this.manos[i].geometry = G[dedos];
      // piernas
      b.set(l * 0.165, -0.46, 0).applyMatrix4(MB); const fp = f + (i ? 0 : P), z = Math.sin(fp) * paso * 0.42 * mueve, y = Math.max(0, Math.cos(fp)) * mez(0.1, 0.24, corre) * mueve; let alza = (Math.max(0, Math.cos(fp)) * 0.5 - Math.max(0, Math.sin(fp)) * 0.25) * mueve;
      const pi = e1.set(l * 0.18 + (e.lado || 0) * z * 0.6, 0.1 + y, z * (1 - Math.abs(e.lado || 0) * 0.5) + (i ? 0.05 : -0.05) + k.ag * (i ? 0.16 : -0.2)); if (k.aire > 0.02) { e2.set(l * 0.17, 0.2 + 0.08 * i, i ? 0.16 : -0.2); pi.lerp(e2, k.aire); alza = mez(alza, i ? 0.1 : 0.7, k.aire); } if (k.des > 0.02) { e2.set(l * 0.17, i ? 0.14 : 0.1, i ? 0.62 : 0.3); pi.lerp(e2, k.des); alza = mez(alza, -0.7, k.des); } if (k.ag > 0.02 && !i) alza = mez(alza, 0.75, k.ag * (1 - mueve));
      if (k.cae > 0.02) { e2.set(l * 0.2, 0.1, -0.95 + Math.sin(fp) * 0.1); pi.lerp(e2, k.cae); alza = mez(alza, 1.35, k.cae); } const ro = V(); pole.set(l * 0.2, mez(0.1, -0.6, k.cae), 1); const des = pi.clone(); dosHuesos(b, des, ro, 0.33, 0.33, pole); hueso(this.pie[i][0], b, ro, 0.086); hueso(this.pie[i][1], ro, des, 0.07);
      const bo = this.pie[i][2]; bo.rotation.set(alza, l * 0.16, 0, 'YXZ'); bo.position.copy(d.set(0, -0.1, 0).applyEuler(bo.rotation).add(des));
    }
    // cara: mira, pestanea, aprieta los dientes
    this.sig -= dt; if (this.sig < 0) this.sig = 1.6 + Math.random() * 3.4; const cierra = lim(Math.max(this.sig < 0.14 ? Math.sin(this.sig / 0.14 * P) : 0, k.tiro * 0.35, (e.dan || 0) * 0.35, k.cae * 0.3)); for (const o of this.ojos) { o.g.rotation.set(lim(-k.pit * 0.4 - inc * 0.35, -0.4, 0.4), 0.14 * Math.sin(T * 0.7) * Math.sin(T * 0.31), 0); o.up.rotation.x = mez(-0.72, 0.42, cierra); o.lo.rotation.x = P + mez(0.62, 0.3, cierra); }
    const boca = Math.max(e.habla || 0, corre * 0.35 * (0.6 + 0.4 * Math.sin(T * 6)), k.cae * 0.5, gz * 0.8); this.u.uBoca.value += (boca - this.u.uBoca.value) * Math.min(1, dt * 14);
  }
}

// ---- huevo frito: lo que queda cuando alguien se estrella ----
let frito = null;
export function huevoFrito() {
  if (!frito) {
    const cl = new THREE.CircleGeometry(1, 72, 0), p = []; const N = 72, M = 10, ix = []; for (let i = 0; i <= M; i++) for (let j = 0; j < N; j++) { const t = i / M, an = j / N * 2 * P, rr = (0.36 + 0.05 * Math.sin(an * 3 + 1) + 0.035 * Math.sin(an * 5 + 2) + 0.018 * Math.sin(an * 11)) * t; p.push(Math.sin(an) * rr, 0.022 * Math.pow(1 - t, 0.5) + 0.012 * Math.pow(Math.max(0, 1 - Math.abs(t - 0.86) / 0.14), 0.6) + 0.003 * Math.sin(an * 9 + t * 7), Math.cos(an) * rr); }
    for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const u = i * N + j, v = i * N + (j + 1) % N; ix.push(u, u + N, v, v, u + N, v + N); } cl.dispose(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const y = new THREE.SphereGeometry(0.135, 32, 14, 0, 2 * P, 0, P / 2); y.scale(1, 0.62, 1); y.translate(0.02, 0.018, 0.015);
    frito = { clara: g, yema: y, mc: conLuz(new THREE.MeshStandardMaterial({ color: 0xf2ece0, roughness: 0.28 })), my: conLuz(new THREE.MeshStandardMaterial({ color: 0xf08a08, roughness: 0.12, emissive: 0x502000 })) };
  }
  const g = new THREE.Group(); for (const [x, m] of [[frito.clara, frito.mc], [frito.yema, frito.my]]) { const q = new THREE.Mesh(x, m); q.receiveShadow = true; g.add(q); } return g;
}
