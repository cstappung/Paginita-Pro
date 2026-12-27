/* La gente que se quedó: capas blancas de pie, con la capucha puesta y nada
   adentro. Y las dos puertas: la de urgencias, por la que se sale al cerro,
   y la de arriba, de una cámara de frío, parada en la nieve: da al supermercado. */
import * as THREE from "three";
import { U, GLSL } from "./comun.js";
const su = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };

export function gente(lista, alto) {
  const A = 96, F = 60, P = [], K = [], T = [], per = [[0.20, 0.50, 0.44], [0.55, 0.45, 0.38], [0.95, 0.37, 0.30], [1.25, 0.31, 0.235], [1.42, 0.265, 0.185], [1.50, 0.18, 0.15], [1.56, 0.128, 0.138], [1.66, 0.130, 0.150], [1.76, 0.108, 0.132], [1.83, 0.055, 0.075], [1.86, 0.004, 0.006]], en0 = y => { let i = 0; while (i < per.length - 2 && y > per[i + 1][0]) i++; const a = per[i], b = per[i + 1], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }, en = y => { const d = y > 1.5 ? 0.022 : 0.07, s = [0, 0]; for (const k of [-1, -0.5, 0, 0.5, 1]) { const q = en0(Math.min(1.86, y + k * d)); s[0] += q[0] / 5; s[1] += q[1] / 5; } return s; };
  for (let f = 0; f <= F; f++) for (let a = 0; a <= A; a++) { const y = 0.20 + Math.pow(f / F, 0.92) * 1.66, g = a / A * Math.PI * 2, [rx, rz] = en(y), c = 1 - su((y - 0.6) / 0.95), pl = (Math.sin(g * 9 + Math.sin(g * 2) * 1.4) * 0.5 + Math.sin(g * 17 + 1.3) * 0.28) * (0.016 + 0.052 * c) * (y < 1.52 ? 1 : 0.15), fr = Math.cos(g); // cos = 1 es la espalda (+z)
    let r = 1 + pl / rx, x = Math.sin(g) * rx * r, z = Math.cos(g) * rz * r, h = y; if (y > 1.52 && fr < -0.2) { z -= 0.035 * su((-fr - 0.2) / 0.6) * su((y - 1.52) / 0.1) * su((1.84 - y) / 0.1); } if (y > 1.55) z += -0.02; if (fr < 0) { const q = Math.hypot(x / 0.092, (y - 1.685) / 0.116); if (q < 1) z += 0.085 * su((1 - q) * 1.9); else z -= 0.014 * su(1.6 - q); } P.push(x, h, z); K.push(c, g, pl); }
  for (let f = 0; f < F; f++) for (let a = 0; a < A; a++) { const i = f * (A + 1) + a, j = i + A + 1; T.push(i, i + 1, j, i + 1, j + 1, j); }
  const n0 = P.length / 3; for (const s of [-1, 1]) { const b = new THREE.CapsuleGeometry(0.052, 0.22, 4, 12), p = b.attributes.position, d = P.length / 3; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + 0.15, z = p.getZ(i); if (y < 0.075) z = z * 1.5 - 0.045; P.push(p.getX(i) + s * 0.095, Math.max(-0.02, y), z); K.push(-1, 0, 0); } for (let i = 0; i < b.index.count; i++) T.push(b.index.getX(i) + d); } void n0; // las botas
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("aK", new THREE.Float32BufferAttribute(K, 3)); g.setIndex(T); const t0 = new THREE.BufferGeometry(); t0.setAttribute("position", g.attributes.position); t0.setIndex(g.index); t0.computeVertexNormals(); g.setAttribute("normal", t0.attributes.normal);
  const L = new Float32Array(lista.length * 4), S = new Float32Array(lista.length * 2); lista.forEach((q, i) => { L.set([q.x, alto(q.x, q.z), q.z, q.g], i * 4); S[i * 2] = q.sem % 100; S[i * 2 + 1] = 0.95 + (q.sem % 7) / 7 * 0.1; }); const aL = new THREE.InstancedBufferAttribute(L, 4); g.setAttribute("aL", aL); g.setAttribute("aS", new THREE.InstancedBufferAttribute(S, 2)); g.instanceCount = lista.length;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U }, vertexShader: /* glsl */`
${GLSL}
attribute vec3 aK; attribute vec2 aS; attribute vec4 aL; varying vec3 vP, vN, vL; varying float vK, vR, vPl; void main() { vPl = aK.z; vec3 p = position * aS.y; float c = cos(aL.w), s = sin(aL.w); mat3 R = mat3(c, 0., -s, 0., 1., 0., s, 0., c); vec3 n = R * normal, q = R * p; float k = max(aK.x, 0.);
  vec3 w = vec3(aL.x, 0., aL.z) + q; float ra = rafaga(w + aS.x), f = length(uViento), so = dot(n, -normalize(uViento)); float e = k * k * (.10 + .55 * max(ra, 0.)) * min(f, 2.6) * .24; q += uViento / max(f, .01) * e * (1. - .75 * smoothstep(.0, .8, so)) ; q += n * sin(uT * (6. + f * 2.) + aK.y * 3. + p.y * 7. + aS.x) * k * k * .016 * min(f, 2.5); q.y += e * .25 * k; q.xz *= 1. - .10 * k * smoothstep(.2, .9, so) * min(f, 1.5);
  vP = q + aL.xyz; vN = n; vL = position; vK = aK.x; vR = aS.x; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`,
    fragmentShader: /* glsl */`
${GLSL}
varying vec3 vP, vN, vL; varying float vK, vR, vPl; void main() { vec3 V = normalize(cameraPosition - vP), F = normalize(cross(dFdx(vP), dFdy(vP))), N = normalize(vN); if (dot(F, V) < 0.) F = -F; N = normalize(mix(N, F, .55)); if (dot(N, V) < 0. && !gl_FrontFacing) N = -N; float tr = vn(vec2(vL.x + vL.z, vL.y) * 230.) * .5 + vn(vec2(vL.x - vL.z, vL.y * 1.6) * 38.) * .5; vec3 c = vec3(.76, .745, .71) * (.86 + .20 * tr);
  float ba = smoothstep(.55, .20, vL.y + (vn(vL.xz * 14. + vR) - .5) * .25); c = mix(c, vec3(.42, .39, .36), ba * .45); if (vK < -.5) c = vec3(.028, .026, .028) * (.6 + tr);
  float o = 1.; vec2 q = vec2(vL.x / .088, (vL.y - 1.685) / .112); float r = length(q); if (vL.z < -.05 && vK > -.5) { o = smoothstep(.62, 1.10, r + (tr - .5) * .06 - .16 * smoothstep(0., .1, vL.y - 1.70)); c = mix(vec3(.004), c * mix(.62, 1., smoothstep(1.0, 1.4, r)), o); } // la cara: nada
  float ao = (vK > -.5 ? mix(.42, 1.06, smoothstep(-.045, .035, vPl)) : 1.) * mix(.55, 1., smoothstep(.0, .6, vL.y)) * mix(1., .7, smoothstep(1.55, 1.50, vL.y) * smoothstep(1.42, 1.50, vL.y)); vec3 E = luzCielo() * (.46 + .48 * N.y) + luzSol() * (smoothstep(-.3, 1., dot(N, uSol)) + .35 * pow(max(dot(-V, uSol), 0.), 2.) * smoothstep(.4, .0, abs(dot(N, V)))) + vec3(.09, .10, .13) * smoothstep(.3, -.8, N.y);
  gl_FragColor = vec4(enAire(c * E * ao * max(o, .02), vP), 1.); }` });
  const q = new THREE.Mesh(g, m); q.frustumCulled = false; return { G: q, L, aL, suelta() { g.dispose(); m.dispose(); } };
}

/* Una puerta que da a otra parte. Adentro no hay modelo: es un pasillo que se
   calcula mirando por el hueco. `que`: 0 la cámara de frío, 1 las oficinas. */
export function puerta(que, alza) {
  const G = new THREE.Group(), an = que ? 1.02 : 1.05, al = 2.06, u = { ...U, uQue: { value: que }, uLuz: { value: que ? 1 : 0.35 }, uInv: { value: new THREE.Matrix4() }, uAbre: { value: 0 } }, tira = [];
  const VS = "varying vec3 vP, vL, vN; void main() { vL = position; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * p; }";
  const solido = (x, y, z, w, h, d, tipo, padre = G) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.ShaderMaterial({ uniforms: { ...u, uTipo: { value: tipo } }, vertexShader: VS, fragmentShader: /* glsl */`
${GLSL}
uniform float uTipo, uQue; varying vec3 vP, vL, vN; void main() { vec3 N = normalize(vN), V = normalize(cameraPosition - vP); float a = fbm(vL.xy * vec2(9., 2.) + vL.z * 7.), b = vn(vL.xy * vec2(140., 5.)), y = vP.y; vec3 c; float ru = .6;
  if (uTipo < .5) { c = mix(vec3(.66, .70, .69), vec3(.52, .57, .57), b * .5); if (uTipo < .1) { float fr = smoothstep(.012, .0, abs(vL.y - .10) - .055); c = mix(c, vec3(.52, .06, .05), fr); } c = mix(c, vec3(.36, .27, .20), smoothstep(.66, .80, a + b * .10)); ru = .4; } // puerta de hospital: esmalte blanco y una franja roja
  else if (uTipo < 1.5) { c = mix(vec3(.26, .285, .30), vec3(.42, .445, .46), b * .6 + a * .4); ru = .3; c = mix(c, vec3(.86, .90, .95), smoothstep(.50, .74, a + .25 * vL.y * .3) * .55); } // acero con escarcha
  else { float r = smoothstep(.40, .5, abs(fract(vL.x * 6.) - .5)); c = vec3(.62, .65, .66) * (1. - .28 * r) * (.85 + .25 * a); c = mix(c, vec3(.30, .20, .13), smoothstep(.68, .84, a + b * .1) * .8); c = mix(c, vec3(.86, .90, .95), smoothstep(.44, .70, a - vL.y * .22) * .6); } // panel de cámara de frío, escarchado
  vec3 E = luzCielo() * (.5 + .4 * N.y) + luzSol() * smoothstep(-.2, 1., dot(N, uSol)); vec3 o = c * E; o += bruma(reflect(-V, N)) * (1. - ru) * .16; float nv = smoothstep(.35, .75, N.y); o = mix(o, vec3(.88, .91, .96) * E, max(nv, smoothstep(.16, .0, vL.y + ${(1).toFixed(1)} * 0. + (a - .5) * .1) * 0.)); gl_FragColor = vec4(enAire(o, vP), 1.); }` })); q.position.set(x, y, z); padre.add(q); tira.push(q); return q; };
  const T = que ? 1 : 0.2, gr = que ? 0.34 : 0.14, ma = que ? 0.15 : 0.09; solido(-an / 2 - ma / 2, al / 2, 0, ma, al + ma * 2, gr, T); solido(an / 2 + ma / 2, al / 2, 0, ma, al + ma * 2, gr, T); solido(0, al + ma / 2, 0, an, ma, gr, T); solido(0, 0.01, 0, an, 0.05, gr, T);
  // El hueco: un plano que muestra lo de adentro. Por atrás, la puerta no tiene nada.
  const hue = new THREE.Mesh(new THREE.PlaneGeometry(an, al), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: /* glsl */`
${GLSL}
uniform float uQue, uLuz, uAbre; uniform mat4 uInv; varying vec3 vP, vL, vN;
void main() { vec3 o = (uInv * vec4(cameraPosition, 1.)).xyz, p = (uInv * vec4(vP, 1.)).xyz, d = normalize(p - o); p.y -= .0; float W = uQue > .5 ? 1.15 : 1.0, H = 2.45, Z = uQue > .5 ? 26. : 11.; vec3 c = vec3(0.); if (o.z < 0.) { gl_FragColor = vec4(enAire(vec3(.02), vP), 1.); return; }
  // caja: x en ±W, y de 0 a H, z de 0 a −Z
  float tx = (d.x > 0. ? W - p.x : -W - p.x) / (abs(d.x) < 1e-4 ? 1e-4 : d.x), ty = (d.y > 0. ? H - p.y : -p.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y), tz = (-Z - p.z) / min(d.z, -1e-4), t = min(tx, min(ty, tz)); vec3 q = p + d * t;
  bool arr = uQue > .5; float sep = arr ? 4.4 : 3.4, lu = 0.; // arriba, una cámara de frío que da a un pasillo del supermercado; abajo, urgencias
  for (int i = 0; i < 6; i++) { float z = -2. - float(i) * sep; if (z < -Z) break; vec3 k = vec3(0., H, z) - q; float m = arr ? (i == 0 ? .16 : 1.) : i == 1 ? step(.45, fract(uT * 2.3 + floor(uT * 5.) * .37)) * .6 + .06 : .55; lu += m * 1.5 / (1. + dot(k, k) * .75); }
  vec3 tono = arr ? vec3(.94, .93, .78) : vec3(.74, .90, .88), e = tono * (lu * 1.05 + .05); float frio = arr ? smoothstep(-3.9, -3.7, q.z) : 0.;
  if (t == ty && d.y > 0.) { vec2 g = abs(fract(vec2(q.x / .6 + .5, q.z / .6)) - .5); c = vec3(.66, .68, .66) * e * (1. - .5 * smoothstep(.46, .5, max(g.x, g.y))); float f = mod(-q.z - 2. + sep * .5, sep) - sep * .5; if (abs(f) < .55 && abs(q.x) < .16) c = tono * ((q.z > -3. && arr) ? .7 : arr ? 3.6 : 1.8); }
  else if (t == ty) { vec2 g = abs(fract(q.xz / .4) - .5); c = mix(vec3(.50, .52, .50), vec3(.24, .25, .24), smoothstep(.47, .5, max(g.x, g.y))) * e * (.75 + .3 * vn(q.xz * 5.)); c = mix(c, vec3(.62, .68, .74) * e, frio * .7); }
  else if (t == tz) { c = arr ? vec3(.30, .27, .20) * e : mix(vec3(.42, .47, .46), vec3(.05), smoothstep(.02, .0, abs(q.x) - .012)) * e; }
  else if (arr) { float s = -q.z; vec2 g = vec2(s / .17, q.y / .40), ce = floor(g), f = fract(g); float hh = h21(ce + (q.x > 0. ? 31. : 7.)), h2 = h21(floor(vec2(g.x / 5., g.y)) + 3.); // góndolas llenas: cajas de colores, cinco iguales y cambia
    vec3 pr = h2 < .3 ? vec3(.62, .13, .10) : h2 < .5 ? vec3(.74, .60, .24) : h2 < .68 ? vec3(.72, .70, .62) : h2 < .84 ? vec3(.16, .28, .44) : vec3(.22, .38, .20); pr = mix(pr, vec3(.62, .58, .50), .22 + .2 * fract(h2 * 17.)) * (.75 + .35 * hh); float al2 = .62 + .26 * h2; float caja = step(f.y, al2) * step(.06, f.x) * step(f.x, .94) * step(.05, hh); c = mix(vec3(.07, .07, .06), pr * .62 * (1. - .4 * step(.4, f.y) * step(f.y, .5)), caja) * e; if (f.y > .93) c = vec3(.75, .74, .68) * e; if (q.y > 2.0) c = vec3(.56, .55, .47) * e;
    float pl = smoothstep(.40, .5, abs(fract(s * 3.) - .5)); vec3 ac = mix(vec3(.46, .50, .53), vec3(.30, .33, .36), pl); ac = mix(ac, vec3(.80, .86, .92), smoothstep(.45, .7, fbm(vec2(s, q.y) * 2.3 + q.x))) * e; if (q.y < 1.35 && s > .7 && s < 3.) ac = mix(vec3(.40, .29, .17), vec3(.62, .66, .70), smoothstep(.45, .62, vn(vec2(s, q.y) * 7.))) * e * (.4 + .6 * step(.04, abs(fract(q.y / .45) - .5))); c = mix(c, ac, frio); }
  else { float s = q.z; vec2 g = abs(fract(vec2(s, q.y) / .3) - .5); c = mix(vec3(.60, .67, .64), vec3(.36, .42, .40), smoothstep(.465, .5, max(g.x, g.y))) * e; if (q.y > 1.5) c = vec3(.60, .64, .58) * e; if (abs(q.y - 1.5) < .06) c = vec3(.10, .32, .26) * e; if (abs(q.y - .9) < .07) c = vec3(.30, .20, .12) * e; float hu = mod(-s, 4.4); if (hu > 2.9 && hu < 4. && q.y < 2.1) c = vec3(.03, .035, .035); c *= .82 + .3 * vn(vec2(s, q.y) * 4.); }
  c *= arr ? uLuz * 1.05 : .75;
  gl_FragColor = vec4(enAire(c, vP), 1.); }` })); hue.position.set(0, al / 2, 0.03); G.add(hue); tira.push(hue);
  const hoja = new THREE.Group(); hoja.position.set(-an / 2, 0, gr / 2); G.add(hoja); solido(an / 2, al / 2, 0, an, al, que ? 0.11 : 0.05, que ? 1 : 0, hoja);
  if (que) { solido(an - 0.13, 1.05, 0.12, 0.05, 0.52, 0.05, 1, hoja); for (const y of [0.83, 1.27]) solido(an - 0.13, y, 0.08, 0.05, 0.05, 0.06, 1, hoja); for (const y of [0.35, 1.7]) solido(0.02, y, 0.07, 0.20, 0.09, 0.04, 1, hoja);
    solido(0, 1.20, -0.16, an + ma * 2 + 0.62, 2.52, 0.14, 2); } // un pedazo de la cámara, detrás del marco
  else { solido(an / 2, 1.05, 0.055, an * 0.80, 0.06, 0.05, 1, hoja); solido(an / 2, 1.58, 0.028, 0.34, 0.44, 0.012, 1, hoja); solido(0, al + ma + 0.14, 0, an + 0.2, 0.26, 0.12, 0, G); } // la barra de emergencia, el vidrio y el letrero apagado
  return { G, u, hoja, abre(v) { hoja.rotation.y = -v * 1.9; u.uAbre.value = v; }, cuadro() { G.updateMatrixWorld(); u.uInv.value.copy(G.matrixWorld).invert(); }, suelta() { tira.forEach(q => { q.geometry.dispose(); q.material.dispose(); }); }, alza };
}
