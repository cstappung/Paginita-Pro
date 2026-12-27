/* El cerro: la nieve, las rocas y la huella pisada. La altura sale del motor
   (`mapa.alto`), que es la misma en todos los equipos. */
import * as THREE from "three";
import { U, GLSL } from "./comun.js";
const lim = (v, a, b) => (v < a ? a : v > b ? b : v);

export function crea(mapa, cal) {
  /* La malla sigue la huella: por cada punto del camino, una fila que va desde su
     centro hacia afuera hasta el centro de la vuelta de abajo (o hasta donde ya no
     se ve). Con una cuadrícula cualquiera, el pie de las paredes salía dentado. */
  const C = mapa.cerro, CX = mapa.N * mapa.CEL / 2, VU = 2.5, PV = cal === "alta" ? 480 : cal === "media" ? 360 : 240, NU = PV * VU, H = cal === "baja" ? 7 : 11, W = cal === "baja" ? 14 : 28, P = [], N = [], D = [], T = [], e = 0.10, tipo = [];
  const punto = (ang, r, uu, off, muro) => { const x = CX + Math.cos(ang) * r, z = CX + Math.sin(ang) * r, y = C.alto(x, z), dx = (C.alto(x + e, z) - C.alto(x - e, z)) / (2 * e), dz = (C.alto(x, z + e) - C.alto(x, z - e)) / (2 * e), l = Math.hypot(dx, 1, dz), q = 1.1, a = C.alto(x - Math.cos(ang) * q, z - Math.sin(ang) * q) - y, b = C.alto(x + Math.cos(ang) * q, z + Math.sin(ang) * q) - y; P.push(x, y, z); N.push(-dx / l, 1 / l, -dz / l); D.push(1 / (1 + 0.16 * (Math.max(0, a) + Math.max(0, b))), lim(off / C.ancho(lim(uu, 0, 1)), -3, 3), uu * mapa.ruta.largo, !muro && uu > 0.004 && uu <= 1 ? 1 : 0); };
  const tira = (i0, i1, radios) => { let n0 = -1, m = 0; for (let i = i0; i <= i1; i++) { const u = i / NU, ang = C.ang(u), L = radios(u), k = P.length / 3; m = L.length; for (const [r, uu, off, muro] of L) punto(ang, r, uu, off, muro); if (n0 >= 0) for (let q = 0; q < m - 1; q++) { const a = n0 + q, c = k + q; if (C.s > 0) T.push(a, c, a + 1, a + 1, c, c + 1); else T.push(a, a + 1, c, a + 1, c + 1, c); } n0 = k; } };
  const pared = q => { q = lim(q, 0, 1); return q * 0.5 + 0.5 * q * q * (3 - 2 * q); };
  tira(Math.round(NU / VU), NU, u => { const v = u - 1 / VU, r0 = C.radio(u), r1 = C.radio(v), w0 = C.ancho(u), w1 = C.ancho(v), o = []; for (let i = 0; i <= H; i++) o.push([r0 + w0 * i / H, u, w0 * i / H]); for (let i = 1; i < W; i++) { const r = r0 + w0 + (r1 - w1 - r0 - w0) * pared(i / W), k = i / W; o.push(k < 0.5 ? [r, u, r - r0, 1] : [r, v, r - r1, 1]); } for (let i = H; i >= 0; i--) o.push([r1 - w1 * i / H, v, -w1 * i / H]); return o; });
  tira(0, Math.round(NU / VU), u => { const r0 = C.radio(u), w = C.ancho(u), o = []; for (let i = 0; i <= H; i++) o.push([r0 + w * i / H, u, w * i / H]); let r = r0 + w, p = 0.14; while (r < 95) { r += p; p *= 1.15; o.push([r, u, r - r0]); if (o.length > 48) break; } while (o.length < 49) o.push([95, u, 9]); return o; });
  tira(Math.round(NU * (1 - 1 / VU)), NU, u => { const r0 = C.radio(u), o = []; for (let i = 0; i <= 16; i++) { const r = Math.max(0.01, r0 * i / 16); o.push([r, u, r - r0]); } return o; }); void tipo;
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("aD", new THREE.Float32BufferAttribute(D, 4)); g.setIndex(T);
  const un = { ...U, uAves: { value: Array.from({ length: 10 }, () => new THREE.Vector4(0, 0, 1, 0)) }, uDetalle: { value: cal === "baja" ? 0 : 1 }, uLampara: { value: new THREE.Vector4() }, uHaz: { value: new THREE.Vector3(0, 0, -1) }, uPuerta: { value: new THREE.Vector4(mapa.salida.x, C.alto(mapa.salida.x, mapa.salida.z), mapa.salida.z, 0) }, uFrente: { value: new THREE.Vector2(Math.sin(mapa.salida.giro), Math.cos(mapa.salida.giro)) } };
  const m = new THREE.ShaderMaterial({ uniforms: un, side: THREE.DoubleSide, vertexShader: /* glsl */`attribute vec4 aD; varying vec3 vP, vN; varying vec4 vD; void main() { vP = position; vN = normal; vD = aD; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
    fragmentShader: /* glsl */`
${GLSL}
uniform vec4 uAves[10], uLampara, uPuerta; uniform vec3 uHaz; uniform vec2 uFrente; uniform float uDetalle; varying vec3 vP, vN; varying vec4 vD;
// La superficie, de lo grande a lo chico: ondas que labró el viento, terrones, grano
float liso(vec2 p) { vec2 w = normalize(vec2(.94, .34)), q = vec2(dot(p, w), dot(p, vec2(-w.y, w.x))); float a = vn(q * vec2(.75, 2.6)), b = vn(q * vec2(2.3, 7.) + a * 2.), c = vn(p * 9.); return a * .085 + b * b * .040 + c * .011; }
float grano(vec2 p) { return vn(p * 34.) * .0042 + vn(p * 90.) * .0018; }
float vn3(vec3 p) { vec3 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); float a = h11(i.x + i.y * 57. + i.z * 113.), b = h11(i.x + 1. + i.y * 57. + i.z * 113.), c = h11(i.x + (i.y + 1.) * 57. + i.z * 113.), d = h11(i.x + 1. + (i.y + 1.) * 57. + i.z * 113.), e = h11(i.x + i.y * 57. + (i.z + 1.) * 113.), g = h11(i.x + 1. + i.y * 57. + (i.z + 1.) * 113.), h = h11(i.x + (i.y + 1.) * 57. + (i.z + 1.) * 113.), k = h11(i.x + 1. + (i.y + 1.) * 57. + (i.z + 1.) * 113.); return mix(mix(mix(a, b, f.x), mix(c, d, f.x), f.y), mix(mix(e, g, f.x), mix(h, k, f.x), f.y), f.z); }
// Las pisadas: dos filas que suben. No hay ninguna que baje.
float pisada(vec2 s) { float o = 0.; for (int k = 0; k < 2; k++) { float f = float(k), v = s.x / .74 + f * .5, id = floor(v), h1 = h21(vec2(id, f + 3.)), h2 = h21(vec2(id, f + 9.)); if (h1 < .10) continue; vec2 q = vec2((fract(v) - .5) * .74 + (h2 - .5) * .10, s.y - (f - .5) * .24 - sin(s.x * .32) * .28 - (h1 - .5) * .09); q = mat2(.98, -.18 * (f - .5) * 2., .18 * (f - .5) * 2., .98) * q; float d = length(q / vec2(.155, .058 + .012 * step(0., q.x))); o = max(o, smoothstep(1.12, .72, d)); } return o; }
// Los surcos: por ahí se arrastraron
float surco(vec2 s) { float o = 0.; for (int k = 0; k < 2; k++) { float f = float(k) * 2. - 1., c = f * 1.15 + sin(s.x * .21 + f * 2.) * .35; float d = abs(s.y - c); o = max(o, smoothstep(.62, .25, d) * smoothstep(.35, .62, vn(vec2(s.x * .13 + f * 9., f)))); } return o; }
void main() {
  vec3 V = normalize(cameraPosition - vP); float l = distance(cameraPosition, vP), ce = smoothstep(16., 3., l), N0y = normalize(vN).y; vec3 N = normalize(vN);
  float w = 2.6, la = vD.y * w, cam = vD.w * smoothstep(1.05, .75, abs(vD.y)); vec2 s = vec2(vD.z, la);
  float ro = smoothstep(.72, .56, N0y + (vn(vP.xz * 1.3 + vP.y) - .5) * .28 + (vn(vP.xz * 5. + vP.y * 3.) - .5) * .12) * (1. - cam * .9);
  float pi = 0., su2 = 0.; if (l < 24. && cam > .01) { pi = pisada(s) * cam; su2 = surco(s) * cam; }
  float al = liso(vP.xz) - pi * .060 - su2 * .045 + su2 * vn(vec2(s.x * 1.2, s.y * 26.)) * .035; if (uDetalle > .5 && ce > .01) al += grano(vP.xz) * ce;
  float rh = 0., gri = 0., rb = 0.; if (ro > .01) { // la roca: quebrada, cada escala girada respecto de la anterior
    vec3 q = vP * vec3(.55, .80, .55); mat3 R = mat3(.36, .48, -.80, -.80, .60, 0., .48, .64, .60); float a = .5, v = 1.; q += (vn3(q * 1.1 + 5.) - .5) * .5; for (int k = 0; k < 5; k++) { float n = abs(vn3(q) * 2. - 1.); if (k < 3) gri = max(gri, smoothstep(.09, .0, n) * (1. - float(k) * .25)); rh += a * v * (k < 2 ? n : 1. - n * n); v = mix(1., n, .5); q = R * q * 2.13 + 3.1; a *= .52; } rb = vn3(vP * 9.) * .6 + vn3(vP * 27.) * .4; rh += rb * .035; }
  float at = mix(al, rh * .72, ro); vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, N), r2 = cross(N, dx); float de = dot(dx, r1); vec3 gr = sign(de) * (dFdx(at) * r1 + dFdy(at) * r2) / max(abs(de), 1e-7); gr *= min(1., mix(1.4, 2.4, ro) / (length(gr) + .001)); N = normalize(N - gr * smoothstep(60., 14., l));
  float ao = vD.x * (1. - .42 * pi) * (1. - .20 * su2);
  // La sombra de cada pájaro: oscura al pie, y tendida para el lado contrario del sol
  vec2 sd = -normalize(uSol.xz); float so = 0.; for (int i = 0; i < 10; i++) { vec4 a = uAves[i]; if (a.w <= 0.) continue; vec2 q = vP.xz - a.xy; float u = dot(q, sd), v = dot(q, vec2(-sd.y, sd.x)); if (abs(v) > a.z * 4. || u > a.z * 11. || u < -a.z * 4.) continue; so = max(so, .72 * exp(-dot(q, q) / (a.z * a.z * 2.1))); so = max(so, .50 * smoothstep(a.z * (1.4 + u * .16), 0., abs(v)) * smoothstep(-a.z, a.z, u) * smoothstep(a.z * 10., a.z, u)); }
  ao *= 1. - so;
  float nl = dot(N, uSol), dif = smoothstep(-.30, .95, nl);
  vec3 nie = vec3(.90, .925, .965), sos = vec3(.62, .72, .90); vec3 E = luzCielo() * (.52 + .48 * N.y) + luzSol() * dif * (1. - so); vec3 c = nie * E * mix(sos, vec3(1.), smoothstep(.35, 1., ao)) * mix(.42, 1., ao);
  c = mix(c, c * vec3(.80, .80, .83), su2 * .35 + pi * .25);
  // destellos sueltos
  if (l < 9.) { vec2 q = vP.xz * 130.; float h = h21(floor(q)); vec3 mn = normalize(vec3(h - .5, 1.1, h21(floor(q) + 7.) - .5)); float b = pow(max(dot(reflect(-V, mn), uSol), 0.), 60.); c += luzSol() * b * step(.86, h21(floor(q) + 3.)) * 1.6 * smoothstep(9., 2., l) * ao; }
  if (ro > .01) { vec3 p = mix(vec3(.040, .043, .052), vec3(.185, .18, .182), clamp(rh * .75 + (rb - .5) * .5, 0., 1.)); p *= 1. - .72 * gri; p = mix(p, vec3(.12, .095, .075), smoothstep(.55, .75, vn3(vP * .9 + 30.)) * .5); vec3 o = p * (luzCielo() * (.5 + .5 * N.y) + luzSol() * dif * 1.2) * mix(.35, 1., ao); float pol = smoothstep(.55, .80, N.y + (rb - .5) * .55 + (vn3(vP * 1.4 + 11.) - .5) * .28); pol = max(pol, smoothstep(.50, .75, rb) * .30); o = mix(o, c * .92, pol * .85); c = mix(c, o, ro); }
  // la linterna, y la luz amarilla que sale de la puerta
  { vec3 q = vP - uLampara.xyz; float d = length(q); c += nie * vec3(1., .86, .62) * uLampara.w * smoothstep(.86, .985, dot(q / d, uHaz)) * max(dot(N, -q / d), 0.) / (1. + d * d * .12); }
  if (uPuerta.w > 0.) { vec2 q = vP.xz - uPuerta.xz; float u = dot(q, uFrente), v = dot(q, vec2(-uFrente.y, uFrente.x)); c += nie * vec3(1.15, .86, .34) * uPuerta.w * smoothstep(-.02, .3, u) * smoothstep(.55 + u * .55, .30 + u * .25, abs(v)) / (1. + u * u * .32); }
  // nieve que corre a ras del suelo
  { vec2 wi = normalize(uViento.xz + 1e-4); vec2 q = vec2(dot(vP.xz, wi) * .35 - uT * (1.5 + length(uViento) * 1.7), dot(vP.xz, vec2(-wi.y, wi.x)) * 1.7 + vn(vP.xz * .5) * 1.5); float a = vn(q) * vn(q * vec2(2.1, 2.7) + 5.); c = mix(c, bruma(-V) * .98, smoothstep(.22, .62, a) * clamp(length(uViento) * .42 + uBlanco * .3, 0., .8) * N0y); }
  gl_FragColor = vec4(enAire(c, vP), 1.);
}` });
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; return { G: q, u: un, suelta() { g.dispose(); m.dispose(); } };
}
