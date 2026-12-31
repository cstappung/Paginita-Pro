/* El cielo de la cumbre: nubes, el mar de nubes de abajo, la cordillera de atrás,
   y la nieve que cae y que pasa de lado. */
import * as THREE from "three";
import { U, GLSL } from "./comun.js";

export function crea(mapa, cal) {
  const G = new THREE.Group(), CX = mapa.N * mapa.CEL / 2, tira = [];
  const dom = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: U,
    vertexShader: "varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }",
    fragmentShader: /* glsl */`
${GLSL}
varying vec3 vD; void main() { vec3 d = normalize(vD), c = bruma(d); float y = d.y;
  if (y > .0) { vec2 p = d.xz / (y + .16) * .95 + uT * vec2(.0065, .0022); float a = fbm(p * 1.1), b = fbm(p * 2.7 + a * 1.6 + 9.), de = smoothstep(.36, .78, a * .72 + b * .42), lu = fbm(p * 1.1 - uSol.xz * .16) ; float bo = clamp((a - lu) * 2.4 + .55, 0., 1.);
    vec3 az = mix(vec3(.42, .56, .76), vec3(.17, .21, .31), uTarde), nu = mix(mix(vec3(.60, .635, .70), vec3(.98, .97, .95), bo), mix(vec3(.24, .26, .32), vec3(.52, .52, .56), bo), uTarde); vec3 s = mix(az, nu, max(de, .42)); float g = pow(max(dot(d, uSol), 0.), 9.); s += mix(vec3(.85, .80, .70), vec3(.38, .33, .29), uTarde) * g * (.45 + .55 * bo); c = mix(c, s, smoothstep(.0, .30, y) * (1. - uBlanco)); }
  else { float t = -1. / min(y, -.004); vec2 p = d.xz * t * .55 + uT * .004; float a = fbm(p), b = fbm(p * 2.3 + a * 1.4); float h = a * .65 + b * .45; vec3 m = mix(mix(vec3(.60, .66, .76), vec3(.97, .965, .955), smoothstep(.30, .78, h)), mix(vec3(.23, .26, .34), vec3(.52, .53, .58), smoothstep(.30, .78, h)), uTarde); c = mix(c, m, smoothstep(-.015, -.16, y) * .85 * (1. - uBlanco)); }
  if (uBlanco > .02) { vec2 q = vec2(atan(d.z, d.x) * 2.2 - uT * .9, y * 3.4 + uT * .12); float a = fbm(q) + .5 * fbm(q * vec2(2.6, 3.1) + 7.); c *= 1. + (a - .70) * .55 * uBlanco; c *= 1. - .16 * uBlanco * smoothstep(.1, -.5, y); }
  gl_FragColor = vec4(c, 1.); }` })); dom.frustumCulled = false; dom.renderOrder = -20; G.add(dom); tira.push(dom);

  // La cordillera: dos corridas de cerros, la de más atrás casi del color del aire
  { const A = cal === "baja" ? 220 : 420, F = cal === "baja" ? 26 : 46, P = [], T = [], r = mapa.cerro, vn = (x, z) => r.vn(x, z), cresta = (x, z) => { let s = 0, a = 1, f = 1, p = 1; for (let i = 0; i < 6; i++) { let v = 1 - Math.abs(vn(x * f + i * 17, z * f + i * 31) * 2 - 1); v = v * v * p; p = Math.min(1, v * 1.7); s += v * a; a *= 0.5; f *= 2.07; } return s; };
    for (let f = 0; f <= F; f++) for (let a = 0; a <= A; a++) { const u = f / F, d = 210 + 560 * Math.pow(u, 1.2), g = (a % A) / A * Math.PI * 2, x = Math.cos(g) * d, z = Math.sin(g) * d, su = Math.sin(Math.min(1, u * 1.12) * Math.PI) ** 0.7, cerca = 0.35 + 0.65 * vn(Math.cos(g) * 1.6 + 50, Math.sin(g) * 1.6 + 50) * 1.5; P.push(CX + x, -52 + cresta(x * 0.0062 + 7, z * 0.0062 + 3) * 118 * su * cerca + u * 34, CX + z); }
    for (let f = 0; f < F; f++) for (let a = 0; a < A; a++) { const i = f * (A + 1) + a, j = i + A + 1; T.push(i, i + 1, j, i + 1, j + 1, j); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(T); g.computeVertexNormals(); { const q = g.attributes.normal; for (let f = 0; f <= F; f++) { const i = f * (A + 1), j = i + A, x = q.getX(i) + q.getX(j), y = q.getY(i) + q.getY(j), z = q.getZ(i) + q.getZ(j), l = Math.hypot(x, y, z) || 1; for (const k of [i, j]) q.setXYZ(k, x / l, y / l, z / l); } }
    const q = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: U, vertexShader: "varying vec3 vP, vN; void main() { vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }",
      fragmentShader: /* glsl */`
${GLSL}
varying vec3 vP, vN; void main() { vec3 N = normalize(vN); if (N.y < 0.) N = -N; float a = fbm(vP.xz * .06 + vP.y * .03), b = fbm(vP.xz * .23 + vP.y * .11), l = distance(vP, cameraPosition); vec3 V = (vP - cameraPosition) / l; float g = fbm(vP.xz * .55 + vP.y * .34); N = normalize(N + vec3(a - .47, (g - .47) * .4, b - .47) * 1.1 + vec3(g - .47, 0., .47 - g) * .7);
  float n = smoothstep(.44, .66, N.y + (b - .5) * .40 + (g - .5) * .55 + (a - .5) * .25 + smoothstep(20., 80., vP.y) * .10), d = smoothstep(-.2, .9, dot(N, uSol)); vec3 c = mix(vec3(.050, .058, .078) * (.6 + b), vec3(.84, .87, .93), n) * (luzCielo() * .85 + luzSol() * d * 1.2);
  float t = 1. - exp(-l / 620.); t = max(t, smoothstep(26., -30., vP.y + (a - .5) * 34.)); gl_FragColor = vec4(mix(c, bruma(V), clamp(max(t, uBlanco * 1.6), 0., 1.)), 1.); }` })); q.frustumCulled = false; G.add(q); tira.push(q); }

  // La nieve: copos cuando está tranquilo, rayas de lado cuando viene lo blanco
  const NC = cal === "alta" ? 5200 : cal === "media" ? 3000 : 1500, gc = new THREE.InstancedBufferGeometry(), az = new Float32Array(NC * 4); for (let i = 0; i < NC * 4; i++) az[i] = Math.random(); gc.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); gc.setIndex([0, 1, 2, 0, 2, 3]); gc.setAttribute("aZ", new THREE.InstancedBufferAttribute(az, 4));
  const uC = { ...U, uCorre: { value: new THREE.Vector3() }, uDentro: { value: 0 } }, copos = new THREE.Mesh(gc, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uC, vertexShader: /* glsl */`
${GLSL}
uniform vec3 uCorre; attribute vec4 aZ; varying vec2 vU; varying float vA, vT; void main() { vT = step(.45, fract(aZ.w * 7.7)); vec3 L = vec3(15., 9., 15.), p = aZ.xyz * L + uCorre * (.75 + .5 * aZ.w); p.x += sin(uT * (.8 + aZ.w) + aZ.y * 40.) * .16; p.z += cos(uT * (.7 + aZ.w) + aZ.x * 40.) * .16; p = mod(p - cameraPosition + L * .5, L) + cameraPosition - L * .5;
  float l = distance(p, cameraPosition), ta = (.0045 + .010 * aZ.w * aZ.w); vec3 v = vec3(uViento.x, 0., uViento.z) * (2.2 + 2.2 * uBlanco) + vec3(0., -.75, 0.), V = normalize(p - cameraPosition), e = v - V * dot(v, V); float la = length(e) * .012 * (1. + uBlanco * 1.6); vec3 a = normalize(e + 1e-5), b = normalize(cross(a, V)); p += b * position.x * ta + a * position.y * (ta + la); vU = position.xy; vA = smoothstep(.25, 1.2, l) * smoothstep(7.5, 4., l) * mix(step(aZ.w, .42) * .85, .75, uBlanco) * mix(1., .55, smoothstep(.0, .05, la)); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `${GLSL} uniform float uDentro; varying vec2 vU; varying float vA, vT; void main() { float a = smoothstep(1., .15, length(vU)) * vA * (1. - uDentro); if (a < .01) discard; gl_FragColor = vec4(mix(vec3(1.02, 1.03, 1.06), vec3(.66, .69, .76), uTarde) * mix(1., mix(.62, 1.18, vT), uBlanco), a); }` })); copos.frustumCulled = false; copos.renderOrder = 8; G.add(copos); tira.push(copos);

  // Velos de nieve que pasan de lado: sin ellos el viento blanco se vería como una neblina quieta
  const NV = cal === "baja" ? 5 : 11, gv = new THREE.InstancedBufferGeometry(), av = new Float32Array(NV * 4); for (let i = 0; i < NV * 4; i++) av[i] = Math.random(); gv.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); gv.setIndex([0, 1, 2, 0, 2, 3]); gv.setAttribute("aZ", new THREE.InstancedBufferAttribute(av, 4)); gv.instanceCount = NV;
  const velos = new THREE.Mesh(gv, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: uC, vertexShader: /* glsl */`
${GLSL}
uniform vec3 uCorre; attribute vec4 aZ; varying vec2 vU; varying float vA, vS; void main() { vec3 L = vec3(26., 1., 26.), p = aZ.xyz * L + vec3(uCorre.x, 0., uCorre.z) * (.55 + .5 * aZ.w); p.xz = mod(p.xz - cameraPosition.xz + 13., 26.) + cameraPosition.xz - 13.; p.y = cameraPosition.y - .6 + (aZ.y - .5) * 2.4; float l = distance(p.xz, cameraPosition.xz); vec3 V = normalize(vec3(p.x - cameraPosition.x, 0., p.z - cameraPosition.z)), a = normalize(vec3(-V.z, 0., V.x)); p += a * position.x * 5.5 + vec3(0., position.y * 2.3, 0.); vU = position.xy; vS = aZ.w * 90.; vA = smoothstep(1.2, 4., l) * smoothstep(13., 8., l) * clamp(uBlanco * 1.1 - .04, 0., .9); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `${GLSL} uniform float uDentro; varying vec2 vU; varying float vA, vS; void main() { vec2 q = vU * vec2(1.3, 1.6) + vS + vec2(uT * .5, 0.); float a = fbm(q) * fbm(q * vec2(1.7, 3.) + 4.) * 2.6; a = smoothstep(.35, 1.1, a) * vA * smoothstep(1., .3, abs(vU.x)) * smoothstep(1., .25, abs(vU.y)) * (1. - uDentro); if (a < .008) discard; gl_FragColor = vec4(mix(vec3(.90, .91, .94), vec3(.52, .55, .62), uTarde), a * .75); }` })); velos.frustumCulled = false; velos.renderOrder = 7; G.add(velos); tira.push(velos);
  return { G, cuadro(dt, dentro) { const w = U.uViento.value, k = 2.2 + 2.2 * U.uBlanco.value; uC.uCorre.value.x += w.x * k * dt; uC.uCorre.value.z += w.z * k * dt; uC.uCorre.value.y -= 0.75 * dt; uC.uDentro.value += (dentro - uC.uDentro.value) * Math.min(1, dt * 6); gc.instanceCount = Math.floor(NC * (0.45 + 0.55 * U.uBlanco.value)); }, suelta() { tira.forEach(q => { q.geometry.dispose(); q.material.dispose(); }); } };
}
