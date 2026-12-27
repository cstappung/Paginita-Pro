/* Los pájaros de la cumbre. El cuerpo es una forma lisa que casi no se ve; lo que
   se ve son miles de mechones, cada uno una cinta que cae por su peso y que el
   viento mueve. Dos movimientos se suman: el del viento, que se calcula en la
   tarjeta por mechón, y el de la inercia, que lo llevan unas setenta guías
   (péndulos con resorte) calculadas aquí: si el pájaro gira o se agacha, las
   plumas llegan después y se pasan de largo. Quien se acerca las aparta.

   Medidas en metros con talla 1: 3,5 m de alto, mira hacia -z. */
import * as THREE from "three";
import { baja } from "../baja.js";
import { lee } from "../mundo.js";
import { U, GLSL } from "./comun.js";

const lim = (v, a, b) => (v < a ? a : v > b ? b : v), mz = (a, b, t) => a + (b - a) * t, su = u => { u = lim(u, 0, 1); return u * u * (3 - 2 * u); }, TAU = Math.PI * 2;
export const COL = 12, FIL = 5, NG = COL + 2, NH = 12; // columnas y filas de guías (dos columnas más son las mangas) y huesos
const HUESOS = [[0, 0, 0], [0, 1.0, 0], [0, 1.95, 0], [0, 2.52, -0.02], [0, 2.88, -0.05], [0, 3.20, -0.08], [0.44, 2.36, -0.06], [0.57, 1.56, -0.10], [0.57, 0.84, -0.24], [-0.44, 2.36, -0.06], [-0.57, 1.56, -0.10], [-0.57, 0.84, -0.24]];
// El contorno: alto, medio ancho, medio fondo, y cuánto se echa hacia adelante
const PERFIL = [[0.03, 0.70, 1.02, 0.30], [0.35, 0.66, 0.84, 0.14], [0.9, 0.60, 0.65, 0.03], [1.5, 0.55, 0.54, 0.01], [2.0, 0.52, 0.45, 0], [2.32, 0.46, 0.37, -0.01], [2.56, 0.33, 0.29, -0.02], [2.78, 0.225, 0.225, -0.035], [3.0, 0.185, 0.19, -0.055], [3.22, 0.165, 0.175, -0.07]];
function contorno(y) { let i = 0; while (i < PERFIL.length - 2 && y > PERFIL[i + 1][0]) i++; const a = PERFIL[i], b = PERFIL[i + 1], t = su((y - a[0]) / (b[0] - a[0])); return [mz(a[1], b[1], t), mz(a[2], b[2], t), mz(a[3], b[3], t)]; }
const cuerpo = (an, y, v) => { const [a, b, c] = contorno(y); return v.set(Math.sin(an) * a, y, Math.cos(an) * b + c); };
const nA = new THREE.Vector3(), nB = new THREE.Vector3(), nC = new THREE.Vector3(), nD = new THREE.Vector3(); const normalDe = (an, y, v) => { cuerpo(an + 0.05, y, nA); cuerpo(an - 0.05, y, nB); cuerpo(an, y + 0.09, nC); cuerpo(an, y - 0.09, nD); return v.crossVectors(nA.sub(nB), nC.sub(nD)).normalize(); };
const peso = y => { for (let i = 1; i < 6; i++) if (y < HUESOS[i][1]) return [i - 1, i, su((y - HUESOS[i - 1][1]) / (HUESOS[i][1] - HUESOS[i - 1][1]))]; return [5, 5, 0]; };

/* ---------- los sombreadores ---------- */
const PIEL = /* glsl */`
uniform mat4 uH[${NH}]; uniform sampler2D uGuias; uniform vec4 uPiso, uVe; uniform vec3 uYo; uniform float uAncho, uGuia, uTalla, uErizo;
mat4 hueso(vec3 w) { return uH[int(w.x)] * (1. - w.z) + uH[int(w.y)] * w.z; }
vec3 guiaEn(vec2 g) { float f = clamp(g.y, 0., ${(FIL - 1).toFixed(1)}), f0 = floor(f), k = f - f0; ivec2 q = ivec2(int(g.x), int(f0)); int r1 = min(q.y + 1, ${FIL - 1}); vec3 a, b;
  if (g.x >= ${COL}.) { a = texelFetch(uGuias, ivec2(q.x, q.y), 0).xyz; b = texelFetch(uGuias, ivec2(q.x, r1), 0).xyz; }
  else { float c = fract(g.x); int c0 = q.x % ${COL}, c1 = (q.x + 1) % ${COL}; a = mix(texelFetch(uGuias, ivec2(c0, q.y), 0).xyz, texelFetch(uGuias, ivec2(c1, q.y), 0).xyz, c); b = mix(texelFetch(uGuias, ivec2(c0, r1), 0).xyz, texelFetch(uGuias, ivec2(c1, r1), 0).xyz, c); }
  return mix(a, b, k); }
`;
// `position.x` es el lado de la cinta (-1, 1) y `position.y`, a qué altura del mechón (0 la raíz, 1 la punta).
const VPLUMA = seg => /* glsl */`
${GLSL}${PIEL}
attribute vec3 aRaiz, aNor, aHueso; attribute vec2 aGuia; attribute vec4 aPelo; attribute vec4 aTono; // aPelo: largo, ancho, semilla, tiesura
varying vec3 vP, vN, vD, vB; varying vec2 vU; varying vec4 vS; varying float vM;
void main() {
  mat4 S = hueso(aHueso); vec3 r = (S * vec4(aRaiz, 1.)).xyz, n = normalize(mat3(S) * aNor); float se = aPelo.z, L = aPelo.x * uTalla, t = position.y;
  vec3 ab = vec3(0., -1., 0.), tg = ab - n * dot(ab, n); float lt = length(tg); tg = lt > .05 ? tg / lt : normalize(vec3(n.z, 0., -n.x) + .001); vec3 la = normalize(cross(n, tg));
  float a1 = (h11(se * 7.3) - .5), a2 = (h11(se * 3.1 + 5.) - .5), ti = aPelo.w;
  vec3 d0 = normalize(tg * (1.1 - uErizo * .7) + n * (.34 + .22 * a2 + uErizo * 1.1) + la * a1 * .42);
  float ra = rafaga(r + n * .5), fz = length(uViento); vec3 vi = (uViento * (.24 + .52 * ra)) * (1. - ti * .85), gu = guiaEn(aGuia) * (1. - ti * .7) * uGuia;
  // el viento no atraviesa el cuerpo: del lado resguardado solo lame
  float cara = dot(normalize(uViento + 1e-4), n); vi *= .55 + .45 * smoothstep(.55, -.35, cara); vi -= n * min(0., dot(vi, n)) * .75; vi += la * dot(uViento, la) * .16;
  vec3 p = r + n * .004, d = d0; float paso = L / ${seg}.; int hasta = int(t * ${seg}. + .5);
  for (int i = 1; i <= ${seg}; i++) { if (i > hasta) break; float s = float(i) / ${seg}., k = s * (1. - ti);
    float fl = sin(uT * (7. + 5. * h11(se)) + se * 40. - s * 5.) * (.05 + .10 * fz * max(ra, .1)) * s * s * (1. - ti);
    d = d0 * (1. - .62 * k) + ab * (1.05 * k) + (vi + gu) * (.25 + 1.05 * s) * k + la * ((sin(aTono.w * 50. + s * 4.6) * .34 + sin(se * 60. + s * 6.) * .10 + aTono.z * (1.3 - s)) * k + fl) + n * ((sin(aTono.w * 31. + s * 5.1) * .24 + abs(aTono.z) * -.25) * k + fl * .5);
    d -= n * min(0., dot(d, n) + .02 - .35 * max(0., s - .5)) ; d = normalize(d); p += d * paso; }
  // Se apartan de quien pasa entre ellas
  { vec3 q = p - uYo; float y = clamp(q.y, -1.5, .22); q.y -= y; float l = length(q), R = .40; if (l < R) { float e = (R - l) * smoothstep(.0, 1., t) * 1.25; vec3 f = normalize(vec3(q.x, 0., q.z) + n * .02); p += f * e; d = normalize(d + f * e * 1.6); } }
  // y se abren como una cortina entre tus ojos y la cara que baja a mirarte
  if (uVe.w > .001) { vec3 a = uVe.xyz - uYo; float k = clamp(dot(p - uYo, a) / dot(a, a), .0, .80); vec3 q = p - uYo - a * k; q.y *= .55; float l = length(q), R = (.16 + .30 * k) * uVe.w * smoothstep(.34, .60, distance(r, uVe.xyz)); if (l < R) { vec3 la2 = normalize(vec3(a.z, 0., -a.x)); float s = dot(q, la2) < 0. ? -1. : 1.; p += (la2 * s * .9 + vec3(0., .1, 0.)) * (R - l) * 1.6 * smoothstep(.0, .5, t); } }
  // y se tienden en la nieve
  { float y0 = uPiso.w + dot(p.xz - uH[0][3].xz, uPiso.xy) + .012 + .03 * h11(se * 9.); if (p.y < y0) { float e = y0 - p.y; p.y = y0; p.xz += (n.xz + uViento.xz * .12) * e * .75; d = normalize(vec3(d.x + n.x * .6, d.y * .12, d.z + n.z * .6)); } }
  vec3 V = normalize(cameraPosition - p); vec3 lado = normalize(cross(d, V) + 1e-5); float w = aPelo.y * uAncho * uTalla * mix(.16, 1., smoothstep(.15, .9, distance(cameraPosition, p))) * smoothstep(-.03, .24, t) * pow(max(0., 1. - t), .55) * (1. - .35 * t);
  p += lado * position.x * w; vec3 fr = normalize(cross(lado, d)); if (dot(fr, V) < 0.) fr = -fr;
  vP = p; vD = d; vN = normalize(fr * sqrt(max(0., 1. - position.x * position.x * .82)) + lado * position.x * .8); vB = n; vU = vec2(position.x, t); vS = vec4(se, aTono.xy, aTono.w); vM = abs(aTono.z); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;
const FPLUMA = /* glsl */`
${GLSL}
uniform float uMudo, uCobijo, uDura;
varying vec3 vP, vN, vD, vB; varying vec2 vU; varying vec4 vS; varying float vM;
void main() {
  float x = vU.x, t = vU.y, se = vS.x, fi = vn(vec2(x * 7. + se * 91., t * 2.6 + se * 13.)), f2 = vn(vec2(x * 19. + se * 57., t * 6. + se * 3.));
  // Las barbas: en la orilla y hacia la punta el mechón se abre en hebras
  float bo = 1. - abs(x), ab = smoothstep(.35, 1., t); float al = smoothstep(.0, .42, bo + (f2 - .55) * .50) * mix(1., smoothstep(.06, .42, fi + (1. - t) * .75 - .18), ab);
  // Orilla de un píxel de ancho, repartida entre las muestras; sin ellas (calidad baja), corte seco
  float cu = clamp((al - .36) / max(fwidth(al), 1e-3) + .5, 0., 1.); if (cu < mix(.02, .5, uDura)) discard;
  vec3 N = normalize(mix(vN, vB, .42)), V = normalize(cameraPosition - vP), T = normalize(vD); float raiz = smoothstep(.0, .62, t + (fi - .5) * .16);
  vec3 c = mix(vec3(.50, .475, .47), vec3(.83, .805, .78), .22 + .45 * vS.y + .38 * fi); c = mix(c, vec3(.56, .48, .385), smoothstep(.45, 1., vS.z) * .5 * (.4 + t)); c *= .74 + .36 * f2; float so = fract(vS.y * 7.31 + vS.x * 3.7); c = mix(c, c * vec3(.70, .70, .74), uMudo * .55);
  float oc = mix(.17, 1., raiz) * mix(.40, 1., smoothstep(.02, .55, so + t * .35)) * (1. - .30 * pow(abs(x), 2.)); oc *= mix(.50, 1., clamp(vB.y * .6 + .72, 0., 1.)) * (1. - .62 * smoothstep(.05, .30, vM) * (1. - .75 * t)); oc *= .82 + .36 * fract(vS.w * 5.17);
  vec3 L = uSol; float nl = dot(N, L), dif = smoothstep(-.35, 1., nl), tl = dot(T, L), sn = sqrt(max(0., 1. - tl * tl)); float tr = pow(max(0., dot(-V, L)), 3.) * (1. - .7 * smoothstep(.0, .5, dot(vB, V)));
  vec3 E = luzCielo() * mix(.56, 1.02, N.y * .5 + .5) + vec3(.10, .115, .14) * (1. - uTarde * .5) * smoothstep(.3, -.7, N.y); vec3 o = c * oc * (E + luzSol() * (dif * 1.0 * (.35 + .65 * sn) + tr * .9 * raiz));
  vec3 H = normalize(L + V); float th = dot(T, H); o += luzSol() * pow(max(0., 1. - th * th), 46.) * .10 * oc * (.3 + f2) + luzCielo() * pow(1. - max(dot(vN, V), 0.), 3.) * .10 * oc;
  if (uCobijo > .001) { float l = distance(vP, cameraPosition); float de = dot(vB, V); o *= mix(1., mix(.10, .52, smoothstep(.1, 1.1, l)) * (de < 0. ? .85 : .6), uCobijo); o += uCobijo * vec3(.66, .64, .66) * pow(max(0., 1. - bo * 1.1), 2.) * .05 * raiz; }
  gl_FragColor = vec4(enAire(o, vP), cu);
}`;
const VLISO = /* glsl */`
${GLSL}${PIEL}
attribute vec3 aHueso, aCol; varying vec3 vP, vN, vC, vL;
void main() { mat4 S = hueso(aHueso); vec4 p = S * vec4(position, 1.); vP = p.xyz; vN = normalize(mat3(S) * normal); vC = aCol; vL = position - vec3(0., 3.30, -.14); gl_Position = projectionMatrix * viewMatrix * p; }`;
const FFONDO = /* glsl */`
${GLSL}
varying vec3 vP, vN, vC, vL; void main() { vec3 N = normalize(vN); float f = vn(vL.xy * vec2(60., 9.) + vL.z * 40.); vec3 c = vec3(.25, .235, .235) * (.55 + .8 * f); vec3 o = c * (luzCielo() * mix(.35, .8, N.y * .5 + .5) + luzSol() * .3 * max(0., dot(N, uSol))); gl_FragColor = vec4(enAire(o, vP), 1.); }`;
// La cara: piel seca y arrugada, cuerno manchado hacia la punta. El interior del pico, rojo oscuro.
const FCARA = /* glsl */`
${GLSL}
uniform float uMudo, uCobijo, uBoca; varying vec3 vP, vN, vC, vL;
float tri(vec3 p, vec3 w) { return vn(p.zy) * w.x + vn(p.xz + 3.) * w.y + vn(p.xy + 7.) * w.z; }
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vP), w = pow(abs(N) + .01, vec3(4.)); w /= w.x + w.y + w.z; float ma = tri(vL * 34., w), mb = tri(vL * 110., w), mc = tri(vL * 11. + 9., w), cu = vC.b, li = vn(vec2(vL.x * 260., vL.y * 7. + vL.z * 7.));
  float punta = smoothstep(-.36, -.66, vL.y + (mc - .5) * .22); vec3 piel = mix(vec3(.60, .565, .55), vec3(.42, .37, .37), smoothstep(.35, .75, ma)); piel = mix(piel, vec3(.34, .27, .28), smoothstep(.55, .8, mc) * .6);
  vec3 cue = mix(vec3(.60, .565, .51), vec3(.30, .265, .245), smoothstep(.42, .72, mc + (li - .5) * .35)); cue = mix(cue, vec3(.045, .042, .045), punta); cue *= .78 + .4 * li; vec3 c = mix(piel, cue, cu);
  vec3 q = vec3(abs(vL.x), vL.yz); float o1 = length(q - vec3(.098, .040, -.176)); c = mix(c, vec3(.022, .018, .019), smoothstep(.058, .043, o1 + (ma - .5) * .012) * .96); c = mix(c, vec3(.17, .145, .145), smoothstep(.13, .045, o1 + (mc - .5) * .05) * .5); // la ojera
  float po = smoothstep(.62, .95, mb) * (1. - cu); c *= 1. - .35 * po; c = mix(c, c * .62, uMudo * .5);
  float gx = (ma * .7 + mb * .5) * mix(1., .35, cu) + li * .5 * cu; vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, N), r2 = cross(N, dx); float de = dot(dx, r1); N = normalize(abs(de) * N - sign(de) * .0016 * (dFdx(gx) * r1 + dFdy(gx) * r2));
  float oc = mix(.16, 1., smoothstep(.12, .85, vC.r)); vec3 E = luzCielo() * mix(.42, 1.02, N.y * .5 + .5) + vec3(.09, .10, .12) * smoothstep(.2, -.8, N.y); vec3 o = c * oc * (E + luzSol() * smoothstep(-.25, 1., dot(N, uSol)) * .9);
  float ru = mix(.55, .26, cu); vec3 H = normalize(uSol + V); float nh = max(dot(N, H), 0.), fr = .04 + .96 * pow(1. - max(dot(N, V), 0.), 5.); o += luzSol() * pow(nh, mix(14., 70., cu)) * mix(.05, .30, cu) * oc + bruma(reflect(-V, N)) * fr * mix(.10, .42, cu) * oc * (1. - ru);
  o *= mix(1., .40, uCobijo); gl_FragColor = vec4(enAire(o, vP), 1.);
}`;
// El ojo: el que canta tiene el iris claro con anillos; el callado, negro entero. La membrana cruza de lado.
const VOJO = /* glsl */`${GLSL} uniform mat4 uOjo; uniform float uEs; varying vec3 vP, vN, vL; void main() { vec4 p = uOjo * vec4(position, 1.); vP = p.xyz; vN = normalize(mat3(uOjo) * normal); vL = normalize(position); gl_Position = projectionMatrix * viewMatrix * p; }`;
const FOJO = /* glsl */`
${GLSL}
uniform float uMudo, uCobijo, uPupila, uVelo, uLado; uniform vec2 uMira; varying vec3 vP, vN, vL;
void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vP); vec2 q = vL.xy - uMira * .26; float r = vL.z < 0. ? length(q) : 2., an = atan(q.y, q.x), fi = vn(vec2(an * 11., r * 5.)), f2 = vn(vec2(an * 31., r * 9.));
  vec3 iris = mix(vec3(.66, .63, .55), vec3(.30, .27, .235), smoothstep(.2, .75, fi)); iris *= .72 + .5 * f2; iris *= 1. - .6 * smoothstep(.04, .0, abs(r - .46));
  vec3 c = mix(iris, vec3(.020, .016, .016), smoothstep(.52, .64, r)); c = mix(vec3(.004), c, smoothstep(uPupila, uPupila + .035, r)); c = mix(c, vec3(.0035, .003, .004), uMudo);
  vec3 E = luzCielo() * mix(.25, .8, N.y * .5 + .5) * smoothstep(1.5, .3, length(vL.xy - vec2(0., -.25))) + luzSol() * max(0., dot(N, uSol)) * .3; vec3 o = c * E;
  float ve = smoothstep(.12, -.05, (vL.x * uLado * .5 + .5) - uVelo * 1.15); o = mix(o, vec3(.46, .45, .47) * E * (.7 + .3 * fi), ve * .93);
  vec3 R = reflect(-V, N); float fr = .035 + .965 * pow(1. - max(dot(N, V), 0.), 5.), ho = smoothstep(-.05, .12, R.y); o += mix(vec3(.16, .17, .19), bruma(R) * 1.15, ho) * fr * mix(1.5, 1., ve) + vec3(1.5) * pow(max(dot(R, uSol), 0.), 340.) * (1. - uBlanco) ;
  o *= mix(1., .62, uCobijo); gl_FragColor = vec4(enAire(o, vP), 1.);
}`;

/* ---------- lo que se arma una sola vez ---------- */
export async function molde(ctx) {
  const [buf, j] = await Promise.all([baja(ctx.url("mod/pajaro.bin"), "arrayBuffer"), baja(ctx.url("mod/pajaro.json"), "json")]), d = lee(buf, j), trozo = n => { const [v0, vn, t0, tn] = j.piezas[n]; return { p: d.p.slice(v0 * 3, (v0 + vn) * 3), n: d.n.slice(v0 * 3, (v0 + vn) * 3), c: d.c.slice(v0 * 3, (v0 + vn) * 3), t: d.t.slice(t0 * 3, (t0 + tn) * 3), nv: vn }; };
  const liso = (q, hueso, mueve) => { const g = new THREE.BufferGeometry(), h = new Float32Array(q.nv * 3), p = Float32Array.from(q.p); for (let i = 0; i < q.nv; i++) { h[i * 3] = h[i * 3 + 1] = hueso; if (mueve) mueve(p, i * 3); } g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(q.n, 3, true)); g.setAttribute("aCol", new THREE.BufferAttribute(q.c, 3, true)); g.setAttribute("aHueso", new THREE.BufferAttribute(h, 3)); g.setIndex(new THREE.BufferAttribute(q.t, 1)); return g; };
  const C = HUESOS[5], alCuello = (p, i) => { p[i] += C[0]; p[i + 1] += C[1] + 0.10; p[i + 2] += C[2] - 0.06; }, cab = trozo("cabeza"), qui = trozo("quijada"), man = trozo("mano");
  const gCab = liso(cab, 5, alCuello), gQui = liso(qui, 5, alCuello), manoEn = s => { const q = { ...man, n: Int8Array.from(man.n), t: Uint32Array.from(man.t) }; if (s < 0) { for (let i = 0; i < q.nv; i++) q.n[i * 3] *= -1; for (let i = 0; i < q.t.length; i += 3) [q.t[i], q.t[i + 1]] = [q.t[i + 1], q.t[i]]; } const h = s > 0 ? 8 : 11; return liso(q, h, (p, i) => { p[i] = p[i] * s + HUESOS[h][0]; p[i + 1] += HUESOS[h][1] - 0.10; p[i + 2] += HUESOS[h][2]; }); };
  const gManI = manoEn(1), gManD = manoEn(-1);
  // El cuerpo de abajo y las mangas: tubos lisos y oscuros
  const v = new THREE.Vector3(), n = new THREE.Vector3(), P = [], Nn = [], Hh = [], Cc = [], T = [];
  { const A = 22, B = 22; for (let b = 0; b <= B; b++) for (let a = 0; a <= A; a++) { const y = 0.02 + b / B * 3.24, an = a / A * TAU; cuerpo(an, y, v); normalDe(an, y, n); v.x *= 0.95; v.z *= 0.95; P.push(v.x, v.y, v.z); Nn.push(n.x, n.y, n.z); Hh.push(...peso(y)); Cc.push(1, 1, 1); } for (let b = 0; b < B; b++) for (let a = 0; a < A; a++) { const i = b * (A + 1) + a, k = i + A + 1; T.push(i, i + 1, k, i + 1, k + 1, k); } }
  const manga = (s, u, an, f) => { const a = HUESOS[s > 0 ? 6 : 9], b = HUESOS[s > 0 ? 7 : 10], c = HUESOS[s > 0 ? 8 : 11], h = u < 0.5 ? [a, b, u * 2] : [b, c, u * 2 - 1], r = mz(0.105, 0.034, su(u * 1.15)) * mz(0.35, 1, su(u * 9)); const x = mz(h[0][0], h[1][0], h[2]), y = mz(h[0][1], h[1][1], h[2]), z = mz(h[0][2], h[1][2], h[2]); n.set(Math.sin(an), 0.12, Math.cos(an)).normalize(); v.set(x + n.x * r * f, y, z + n.z * r * f); const o = s > 0 ? 6 : 9; return u < 0.5 ? [o, o + 1, su((u - 0.38) / 0.24)] : [o, o + 1, su((u - 0.38) / 0.24)]; };
  for (const s of [1, -1]) { const i0 = P.length / 3, A = 9, B = 12; for (let b = 0; b <= B; b++) for (let a = 0; a <= A; a++) { const w = manga(s, b / B, a / A * TAU, 1); P.push(v.x, v.y, v.z); Nn.push(n.x, n.y, n.z); Hh.push(...w); Cc.push(1, 1, 1); } for (let b = 0; b < B; b++) for (let a = 0; a < A; a++) { const i = i0 + b * (A + 1) + a, k = i + A + 1; T.push(i, k, i + 1, i + 1, k, k + 1); } }
  const gFondo = new THREE.BufferGeometry(); gFondo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); gFondo.setAttribute("normal", new THREE.Float32BufferAttribute(Nn, 3)); gFondo.setAttribute("aHueso", new THREE.Float32BufferAttribute(Hh, 3)); gFondo.setAttribute("aCol", new THREE.Float32BufferAttribute(Cc, 3)); gFondo.setIndex(T);

  /* Los mechones. Se siembran en orden revuelto: dibujar solo los primeros es
     verlo de lejos, y para que no quede ralo cada uno se ensancha. */
  let sem = 20261; const r = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }, M = [];
  const pone = (p, nn, h, g, pelo, tono, mata) => M.push([p.x, p.y, p.z, nn.x, nn.y, nn.z, ...h, ...g, ...pelo, ...tono, ...(mata || [0, r()])]);
  // Las matas: los mechones vecinos se juntan hacia la misma punta y se enroscan igual, y entre una mata y otra queda la sombra
  const azar = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }, mataDe = (u, w, ancho, largo, rad) => { const f = Math.floor(w / largo), c = Math.floor(u / ancho + azar(f, 9) + 0.5), cen = (c - azar(f, 9) + (azar(c, f) - 0.5) * 0.5) * ancho; return [Math.max(-0.55, Math.min(0.55, (cen - u) * rad)), azar(c * 1.7, f * 2.3)]; };
  const guiaDe = (an, y) => [((an / TAU + 1) % 1) * COL, lim((2.6 - y) / 2.3, 0, 1) * (FIL - 1)];
  for (let k = 0; k < 10400; k++) { // el cuerpo: por área, y más cortos hacia el cuello
    const y = Math.pow(r(), 0.92) * 3.26 + 0.05; if (r() > contorno(y)[0] / 0.68 + 0.16) { k--; continue; } const an = r() * TAU, t = r(); cuerpo(an, y, v); normalDe(an, y, n); const alt = su((y - 2.5) / 0.75), lar = mz(0.40 + 0.36 * r(), 0.20 + 0.20 * r(), alt), fino = t < 0.30, corto = t > 0.72; // hebras sueltas, mechones, y el relleno de abajo
    pone(v, n, peso(y), guiaDe(an, y), [lar * (fino ? 1.18 : corto ? 0.62 : 1) * (y > 2.4 && r() < 0.4 ? 1.7 : 1), fino ? 0.0036 + 0.003 * r() : mz(corto ? 0.024 : 0.014 + 0.014 * r() * r() * 2, 0.0062 + 0.004 * r(), alt), r(), mz(0.02, 0.36, alt) + r() * 0.10], [r(), corto ? r() * 0.4 : r() * (y < 0.7 ? 1 : 0.62)], mataDe(an, y, mz(0.22, 0.34, alt), 0.22, fino ? 0.8 : 2.6)); }
  for (const s of [1, -1]) for (let k = 0; k < 1500; k++) { const u = Math.pow(r(), 0.75) * 0.96, an = r() * TAU, h = manga(s, u, an, 1), fino = r() < 0.28; pone(v, n, h, [s > 0 ? COL : COL + 1, u * (FIL - 1)], [(0.24 + 0.46 * su(u * 1.5) * (0.6 + 0.5 * r())) * (fino ? 1.15 : 1), fino ? 0.0045 : 0.016 + 0.013 * r(), r(), 0.03 + r() * 0.1], [r(), r() * 0.7], mataDe(an, u, 0.7, 0.12, 0.7)); }
  // La pelusa de la cabeza, donde la escultura dice
  { const L = []; for (let i = 0; i < cab.nv; i++) { const k = i * 3; if (cab.p[k + 2] > 0.02) cab.c[k + 1] = Math.max(cab.c[k + 1], 255 * su((cab.p[k + 2] - 0.02) / 0.08)); if (cab.c[k + 1] > 25) L.push(i); } for (let k = 0; k < 5600; k++) { const i = L[Math.floor(r() * L.length)] * 3, f = cab.c[i + 1] / 255; if (r() > f * 1.1) continue; v.set(cab.p[i] + (r() - 0.5) * 0.008, cab.p[i + 1] + (r() - 0.5) * 0.008, cab.p[i + 2] + (r() - 0.5) * 0.008); alCuello(v2 = [v.x, v.y, v.z], 0); v.set(...v2); n.set(cab.n[i], cab.n[i + 1], cab.n[i + 2]).normalize(); const nuca = su((cab.p[i + 2] + 0.02) / 0.2); pone(v, n, [5, 5, 0], guiaDe(Math.atan2(n.x, n.z), 2.6), [(0.022 + 0.05 * f * r() + nuca * (0.08 + 0.20 * r())), 0.0022 + 0.0050 * r() + nuca * 0.003, r(), 0.55 - nuca * 0.3 + r() * 0.2], [0.35 + 0.65 * r(), r() * 0.45]); } }
  var v2; for (let i = M.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [M[i], M[k]] = [M[k], M[i]]; }
  const N = M.length, datos = new Float32Array(N * 19); M.forEach((m, i) => datos.set(m, i * 19)); const ib = new THREE.InstancedInterleavedBuffer(datos, 19);
  const cinta = seg => { const g = new THREE.InstancedBufferGeometry(), p = [], t = []; for (let i = 0; i <= seg; i++) { p.push(-1, i / seg, 0, 1, i / seg, 0); if (i < seg) t.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(t); [["aRaiz", 3, 0], ["aNor", 3, 3], ["aHueso", 3, 6], ["aGuia", 2, 9], ["aPelo", 4, 11], ["aTono", 4, 15]].forEach(([n, k, o]) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, k, o))); return g; };
  const gOjo = new THREE.SphereGeometry(j.ro, 28, 20);
  return { N, cinta, gCab, gQui, gManI, gManD, gFondo, gOjo, ojo: j.ojo, gozne: j.gozne };
}

/* ---------- un pájaro ----------
   `s` es la pose, y quien lo usa solo mueve sus metas (`m`): dónde está, para dónde
   mira, cuánto se yergue, abre las mangas, baja la cabeza o abre el pico. */
const seguro = new THREE.Vector3(0, -99, 0);
export function crea(mo, op = {}) {
  const G = new THREE.Group(), H = Array.from({ length: NH }, () => new THREE.Matrix4()), mudo = op.mudo ? 1 : 0, guias = new Float32Array(NG * FIL * 4), tG = new THREE.DataTexture(guias, NG, FIL, THREE.RGBAFormat, THREE.FloatType); tG.needsUpdate = true;
  const u = { ...U, uH: { value: H }, uGuias: { value: tG }, uPiso: { value: new THREE.Vector4() }, uYo: { value: new THREE.Vector3(0, -99, 0) }, uVe: { value: new THREE.Vector4() }, uAncho: { value: 1 }, uGuia: { value: 1 }, uTalla: { value: op.talla || 1 }, uErizo: { value: 0 }, uMudo: { value: mudo }, uCobijo: { value: 0 }, uBoca: { value: 0 } };
  const mat = (v, f, o) => new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: u, ...o }), pon = (g, m) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; G.add(q); return q; };
  const S1 = 7, S2 = 3, plumas = [[mo.cinta(S1), S1], [mo.cinta(S2), S2]].map(([g, s]) => pon(g, mat(VPLUMA(s), FPLUMA, { side: THREE.DoubleSide, alphaToCoverage: true })));
  const fondo = pon(mo.gFondo, mat(VLISO, FFONDO)), mc = mat(VLISO, FCARA), cara = pon(mo.gCab, mc), uQ = { ...u, uH: { value: H.map(() => new THREE.Matrix4()) } }, quij = pon(mo.gQui, new THREE.ShaderMaterial({ vertexShader: VLISO, fragmentShader: FCARA, uniforms: uQ })), manI = pon(mo.gManI, mc), manD = pon(mo.gManD, mc);
  const ojos = [1, -1].map(l => { const uo = { ...u, uOjo: { value: new THREE.Matrix4() }, uPupila: { value: 0.27 }, uVelo: { value: 0 }, uLado: { value: l }, uMira: { value: new THREE.Vector2() } }, q = pon(mo.gOjo, new THREE.ShaderMaterial({ vertexShader: VOJO, fragmentShader: FOJO, uniforms: uo })); q.userData.u = uo; return q; });
  const s = { x: 0, y: 0, z: 0, g: 0, alza: 0, abre: 0, cab: new THREE.Vector3(), cabV: new THREE.Vector3(), mix: 0, boca: 0, erizo: 0, incl: 0, velo: 0, veloT: 1 + (op.sem || 0) % 5, mx: 0, my: 0, garra: 0, pup: 0.27, ladea: 0 }, m = { x: 0, y: 0, z: 0, g: 0, alza: 0, abre: 0, mira: new THREE.Vector3(0, 1.6, -9), cerca: 0, boca: 0, erizo: 0, garra: 0, pup: 0.27, quieto: 0, av: 0, ladea: 0, sigue: 1 };
  const vel = new Float32Array(NG * FIL * 3), ant = new Float32Array(NG * FIL * 3), antV = new Float32Array(NG * FIL * 3); let nuevo = true, sem = op.sem || 0;
  const O = new THREE.Object3D(), b = HUESOS.map(h => new THREE.Vector3(...h)), inv = HUESOS.map(h => new THREE.Matrix4().makeTranslation(-h[0], -h[1], -h[2])), raiz = new THREE.Matrix4(), t1 = new THREE.Matrix4(), t2 = new THREE.Matrix4(), v1 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e1 = new THREE.Euler(0, 0, 0, "YXZ"), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), mat3 = [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()], ARR = new THREE.Vector3(0, 1, 0), UNO = new THREE.Vector3(1, 1, 1);
  const local = (i, padre, pos, rx, ry, rz) => { t1.makeRotationFromEuler(e1.set(rx, ry, rz)); t1.setPosition(pos); return H[i].multiplyMatrices(padre, t1); };
  function pose(dt, T) {
    const ex = (k, a, t) => { s[k] += (a - s[k]) * (1 - Math.exp(-dt / t)); }; if (nuevo) { for (const k of ["x", "y", "z", "g", "alza", "abre"]) s[k] = m[k]; }
    ex("x", m.x, 0.10); ex("y", m.y, 0.14); ex("z", m.z, 0.10); s.g += Math.atan2(Math.sin(m.g - s.g), Math.cos(m.g - s.g)) * (1 - Math.exp(-dt / 0.55)); ex("alza", m.alza, m.alza > s.alza ? 0.16 : 0.7); ex("abre", m.abre, m.abre > s.abre ? 0.55 : 0.8); ex("boca", m.boca, 0.09); ex("erizo", m.erizo, 0.2); ex("garra", m.garra, 0.16); ex("mix", m.cerca, 0.75); ex("incl", lim(m.av * 0.05, 0, 0.16), 0.5); ex("pup", m.pup, 0.25); ex("ladea", m.ladea, 0.35);
    const K = op.talla || 1, vivo = 1 - m.quieto, a = sem, bal = Math.sin(T * 0.53 + a) * 0.030 * vivo, res = Math.sin(T * 1.05 + a * 1.7) * vivo, cab = Math.sin(T * 0.31 + a * 2.1) * 0.05 * vivo, cam = m.av > 0.05 ? Math.sin(T * 5.2 + a) * lim(m.av, 0, 1) : 0;
    q1.setFromEuler(e1.set(0, s.g, 0)); raiz.compose(v1.set(s.x, s.y + Math.abs(cam) * 0.03, s.z), q1, v3.setScalar(K));
    H[0].copy(raiz); H[0].multiply(t1.makeRotationZ(cam * 0.02)); local(1, H[0], v1.copy(b[1]).setY(1.0 + s.alza * 0.16), -s.incl + s.alza * 0.05, 0, bal * 0.7 + cam * 0.03); local(2, H[1], v1.copy(b[2]).sub(b[1]).setY(0.95 + s.alza * 0.14 + res * 0.008), -s.incl * 0.7 - s.mix * 0.20 + s.alza * 0.06, 0, bal + cam * -0.02);
    // El cuello es una curva entre el pecho y la cabeza: puede estirarse más de lo que debería
    const pe = H[2], P0 = v1.copy(b[3]).sub(b[2]).applyMatrix4(pe).clone(), alto = 0.70 + s.alza * 0.30 + res * 0.010, rec = v3.set(Math.sin(cab) * 0.05 + s.ladea * 0.06, b[3].y - b[2].y + alto, -0.08 - s.incl * 0.3).applyMatrix4(pe).clone();
    // hacia dónde mira
    const mi = v4.copy(m.mira), D = mi.clone().sub(rec), lg = D.length() || 1; let gx = Math.atan2(-D.x, -D.z) - s.g; gx = Math.atan2(Math.sin(gx), Math.cos(gx)); const max = 1.9; gx = lim(gx, -max, max) * m.sigue; const gy = lim(Math.atan2(D.y, Math.hypot(D.x, D.z)), -0.9, 0.5) * m.sigue; if (nuevo) { s.mx = gx; s.my = gy; } s.mx += (gx - s.mx) * (1 - Math.exp(-dt / (m.golpe ? 0.05 : 0.42))); s.my += (gy - s.my) * (1 - Math.exp(-dt / 0.4)); void lg;
    // de cerca: la cabeza baja hasta quedar frente a quien está abajo
    const E = m.cara || rec, fin = rec.clone().lerp(E, su(s.mix)), Q = q2.setFromEuler(e1.set(s.my * 0.8 + 0.30 * (1 - s.mix) - s.alza * 0.12, s.g + s.mx, s.ladea + Math.sin(T * 0.41 + a) * 0.05 * vivo)).clone(); if (s.mix > 0.01 && m.cara) { t1.lookAt(fin, mi, ARR); e1.setFromRotationMatrix(t1, "YXZ"); q1.setFromEuler(e1.set(e1.x + 0.02, e1.y, s.ladea + 0.13 + Math.sin(T * 0.7) * 0.07)); Q.slerp(q1, su(s.mix)); }
    X.set(0, 1, 0).transformDirection(pe); const len = P0.distanceTo(fin), T0 = X.clone().multiplyScalar(Math.max(len, 0.7) * mz(0.36, 0.95, s.mix)), T1 = new THREE.Vector3(0, mz(-1, 0.10, s.mix), mz(0.05, 1, s.mix)).applyQuaternion(Q).multiplyScalar(len * mz(0.30, 0.55, s.mix));
    const A1 = P0.clone().add(T0), A2 = fin.clone().add(T1), bez = (t, o) => { const w = 1 - t; return o.set(0, 0, 0).addScaledVector(P0, w * w * w).addScaledVector(A1, 3 * w * w * t).addScaledVector(A2, 3 * w * t * t).addScaledVector(fin, t * t * t); }, der = (t, o) => { const w = 1 - t; return o.set(0, 0, 0).addScaledVector(Y.copy(A1).sub(P0), 3 * w * w).addScaledVector(Z.copy(A2).sub(A1), 6 * w * t).addScaledVector(v3.copy(fin).sub(A2), 3 * t * t).normalize(); };
    const ejeZ = new THREE.Vector3(0, 0, 1).transformDirection(pe), marco = (i, t) => { const p = bez(t, new THREE.Vector3()), y = der(t, new THREE.Vector3()), x = new THREE.Vector3().crossVectors(y, ejeZ).normalize(), z = new THREE.Vector3().crossVectors(x, y).normalize(); ejeZ.copy(z); const est = lim(len / 0.7, 1, 2.6) * K; H[i].makeBasis(x.multiplyScalar(K), y.multiplyScalar(est), z.multiplyScalar(K)); H[i].setPosition(p); }; marco(3, 0.02); marco(4, 0.5);
    H[5].compose(fin, Q, v3.setScalar(K));
    for (const [i, sg] of [[6, 1], [9, -1]]) { // los brazos: colgando, abiertos como capa, o hacia quien se lleva
      const ab = s.abre, ga = s.garra; local(i, pe, v1.copy(b[i]).sub(b[2]).setY(b[i].y - b[2].y + res * 0.012 + ab * 0.05), mz(0.04 + res * 0.015, 0.55, ab) + ga * 1.15 + Math.sin(T * 0.7 + i) * 0.02 * vivo, 0, sg * (mz(0.0, 0.62, ab) + ga * 0.10 + 0.02 * res));
      local(i + 1, H[i], v1.copy(b[i + 1]).sub(b[i]), mz(0.05, 0.30, ab) + ga * 0.35, 0, sg * (mz(0, 0.20, ab) - ga * 0.28)); local(i + 2, H[i + 1], v1.copy(b[i + 2]).sub(b[i + 1]), mz(0, -0.25, ab) - ga * 0.35, sg * -0.5 * ga, sg * 0.1 * ab); }
    // La quijada gira en su gozne
    { const gz = mo.gozne, c = b[5]; t1.makeTranslation(gz[0] + c.x, gz[1] + c.y + 0.10, gz[2] + c.z - 0.06); t2.makeRotationX(s.boca * -0.42); const h = uQ.uH.value[5]; h.copy(H[5]).multiply(inv[5]).multiply(t1).multiply(t2); t1.copy(t1).invert(); h.multiply(t1); }
    for (let i = 0; i < NH; i++) H[i].multiply(inv[i]);
    // Los ojos siguen antes que la cabeza, y cada tanto cruza la membrana
    if ((s.veloT -= dt) < 0) { s.veloT = 2.8 + ((T * 7.3 + a) % 6); s.vk = 0; } s.vk = (s.vk === undefined ? 9 : s.vk) + dt; s.velo = m.pup > 0.5 ? 0 : s.vk < 0.16 ? s.vk / 0.16 : lim(1 - (s.vk - 0.24) / 0.22, 0, 1);
    ojos.forEach((q, i) => { const uo = q.userData.u, l = i ? -1 : 1; t1.makeTranslation(mo.ojo[0] * l * 0.95 + b[5].x, mo.ojo[1] + b[5].y + 0.10, mo.ojo[2] + 0.010 + b[5].z - 0.06); t2.makeRotationY(-0.26 * l); uo.uOjo.value.copy(H[5]).multiply(t1).multiply(t2); v3.copy(m.mira).applyMatrix4(t1.copy(uo.uOjo.value).invert()).normalize(); const k = m.sigue; uo.uMira.value.set(lim(v3.x, -0.62, 0.62) * k, lim(v3.y, -0.5, 0.5) * k); uo.uPupila.value = s.pup; uo.uVelo.value = s.velo; });
    u.uErizo.value = s.erizo; u.uPiso.value.set(m.px || 0, m.pz || 0, 0, s.y);
  }
  // Las guías: cada una es un resorte colgado de un punto del cuerpo
  const P2 = new THREE.Vector3(), rafa = (x, z, T) => { const w = U.uViento.value, l = w.length(), q = (x * w.x + z * w.z) / (l || 1) * 0.4 - T * (1.2 + l * 0.7); return 0.42 + 0.30 * Math.sin(q) + 0.22 * Math.sin(q * 2.3 + 1.7) + 0.14 * Math.sin(q * 4.1 + x); };
  function guia(dt, T) {
    const w = U.uViento.value, n = Math.max(1, Math.min(4, Math.ceil(dt / 0.02))), h = dt / n, sal = nuevo || dt > 0.12;
    for (let c = 0; c < NG; c++) for (let f = 0; f < FIL; f++) {
      const i = c * FIL + f, k = i * 3; if (c < COL) { const an = c / COL * TAU, y = 2.6 - f / (FIL - 1) * 2.3; cuerpo(an, y, P2); const [a, bb, ww] = peso(y); v1.copy(P2).applyMatrix4(H[a]); v3.copy(P2).applyMatrix4(H[bb]); P2.copy(v1).lerp(v3, ww); } else { const o = c === COL ? 6 : 9, uu = f / (FIL - 1); P2.copy(b[uu < 0.5 ? o : o + 1]).lerp(b[uu < 0.5 ? o + 1 : o + 2], uu < 0.5 ? uu * 2 : uu * 2 - 1).applyMatrix4(H[uu < 0.5 ? o : o + 1]); }
      const g = (f * NG + c) * 4, xyz = [P2.x, P2.y, P2.z]; if (sal) { for (let e = 0; e < 3; e++) { ant[k + e] = xyz[e]; antV[k + e] = 0; vel[k + e] = 0; } guias[g] = w.x * 0.1; guias[g + 1] = 0; guias[g + 2] = w.z * 0.1; continue; }
      const om = mz(7.6, 4.7, f / (FIL - 1)), ze = 0.20, ra = rafa(P2.x, P2.z, T); for (let e = 0; e < 3; e++) { const vv = (xyz[e] - ant[k + e]) / dt, ac = lim((vv - antV[k + e]) / dt, -34, 34); antV[k + e] = vv; ant[k + e] = xyz[e]; const F = -ac * 1.5 - vv * 5.5 + (e === 0 ? w.x : e === 2 ? w.z : 0) * ra * 9; for (let j2 = 0; j2 < n; j2++) { vel[k + e] += (F - om * om * guias[g + e] - 2 * ze * om * vel[k + e]) * h; guias[g + e] = lim(guias[g + e] + vel[k + e] * h, -1.6, 1.6); } }
    } tG.needsUpdate = true;
  }
  return {
    G, m, s, u, H, mudo, get cabeza() { return H[5]; },
    // `d`: a cuántos metros está de quien mira. De eso depende cuánto detalle lleva.
    cuadro(dt, T, d, cal, yo) {
      pose(dt, T); const cer = d < 38; if (cer) guia(dt, T); u.uGuia.value = cer ? 1 : 0; nuevo = false; if (yo) u.uYo.value.copy(yo); else u.uYo.value.copy(seguro); if (yo && m.dentro && m.cara) u.uVe.value.set(m.cara.x, m.cara.y, m.cara.z, m.cerca); else u.uVe.value.w = 0;
      const de = lim((cal === "alta" ? 1 : cal === "media" ? 0.62 : 0.34) * 4.6 / Math.max(d / (op.talla || 1), 4.6), 0.045, 1), n = Math.floor(mo.N * Math.pow(de, 0.92)); plumas[0].visible = de > 0.38; plumas[1].visible = !plumas[0].visible; plumas.forEach(p => { p.geometry.instanceCount = n; }); u.uAncho.value = Math.pow(1 / Math.pow(de, 0.92), 0.62); const f = d < 60; quij.visible = f; manI.visible = manD.visible = d < 22; fondo.visible = !m.dentro;
    },
    cara(v) { return v.set(0, 3.27, -0.42).applyMatrix4(H[5]); }, ojoEn(v) { return v.set(0, 3.34, -0.34).applyMatrix4(H[5]); }, renace() { nuevo = true; },
    suelta() { tG.dispose(); G.traverse(o => { if (o.material) o.material.dispose(); }); plumas.forEach(p => p.geometry.dispose()); },
  };
}
