/* La cumbre (nivel 7): lo que comparten el cerro, el cielo y los pájaros. Aquí la
   luz no se calcula como adentro: es la de un día nublado, igual en todas partes,
   y todo se va perdiendo en el blanco. */
import * as THREE from "three";
export const U = {
  uT: { value: 0 }, uSol: { value: new THREE.Vector3(-0.45, 0.62, -0.64).normalize() }, // el sol, detrás de las nubes
  uBlanco: { value: 0 },   // 0 despejado … 1 viento blanco
  uTarde: { value: 0 },    // cuánto se ha subido: la luz se pone azul y baja
  uViento: { value: new THREE.Vector3(1, 0, 0.35) }, uAdentro: { value: 0 }, uDura: { value: 0 }, // uAdentro: bajo las plumas. uDura: sin suavizado de bordes (calidad baja)
};
export const GLSL = /* glsl */`
uniform float uT, uBlanco, uTarde, uAdentro; uniform vec3 uSol, uViento;
float h11(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + 1.), f.x), f.y); }
float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * vn(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= .5; } return s; }
vec3 luzSol() { return mix(vec3(.66, .63, .58), vec3(.26, .28, .36), uTarde) * (1. - .75 * uBlanco); }
vec3 luzCielo() { return mix(vec3(.66, .69, .76), vec3(.36, .41, .53), uTarde) * (1. - .12 * uBlanco); }
vec3 bruma(vec3 d) { float s = max(dot(d, uSol), 0.); vec3 c = mix(vec3(.80, .815, .85), vec3(.37, .41, .50), uTarde); c += mix(vec3(.24, .20, .13), vec3(.12, .10, .09), uTarde) * pow(s, 5.); return mix(c, mix(vec3(.80, .81, .83), vec3(.46, .49, .56), uTarde), uBlanco); }
// Cuánto tapa el aire: poco cuando está despejado, casi todo a los seis metros en lo blanco.
float tapa(float l, float y) { l = max(0., l - 1.7 * uAdentro); float b = uBlanco * uBlanco, k = mix(.0062, .20, b) + .010 * uBlanco; float bajo = mix(.0014, .0, uBlanco) * smoothstep(6., -20., y) * 12.; return 1. - exp(-pow(l * (k + bajo), mix(1.25, 1.12, b))); }
vec3 enAire(vec3 c, vec3 p) { vec3 v = p - cameraPosition; float l = length(v); return mix(c, bruma(v / l), tapa(l, p.y)); }
float rafaga(vec3 p) { vec2 w = normalize(uViento.xz + 1e-4); float s = length(uViento); vec2 q = p.xz * .16 - w * uT * (.55 + .30 * s); return vn(q) * 1.3 + vn(q * 3.1 + 7.) * .5 - .45; }
`;
