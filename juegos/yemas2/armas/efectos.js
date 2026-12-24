// Fogonazo, humo, chispas y brillos del arma: todo sale en un solo dibujo.
// Cada partícula es un cuadro que mira a la cámara; con opacidad 0 suma luz
// (fuego) y con opacidad tapa (humo), así comparten la misma mezcla.
import * as THREE from 'three';

export const HUMO = 0, CHISPA = 1, ESTRELLA = 2, HALO = 3, ONDA = 4, LENGUA = 5, GOTA = 6;
const VERT = `attribute vec4 a; attribute vec4 b; attribute vec4 c; attribute vec4 d; varying vec2 vU; varying vec4 vC; varying vec3 vK;
void main(){ vU = position.xy * 2.; vC = c; vK = vec3(d.x, d.y, a.w); vec4 p = modelViewMatrix * vec4(a.xyz, 1.); vec2 e = position.xy * b.xy; float s = sin(b.z), k = cos(b.z); p.xy += vec2(e.x * k - e.y * s, e.x * s + e.y * k); gl_Position = projectionMatrix * p; }`;
const FRAG = `varying vec2 vU; varying vec4 vC; varying vec3 vK;
float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return n(p) * .55 + n(p * 2.1 + 7.) * .28 + n(p * 4.3 + 3.) * .17; }
void main(){ float r = length(vU), t = vK.x, s = vK.y, i = 0., al = 0.; vec3 col = vC.rgb; int k = int(vK.z + .5);
 if (k == 0) { float m = fb(vU * 1.6 + s * 31. + vec2(0, -t * .8)); i = smoothstep(1., .05, r + (m - .5) * 1.1) * m * vC.a; gl_FragColor = vec4(col * i * (.75 + .5 * m), i); return; }
 if (k == 1) { i = smoothstep(1., 0., abs(vU.y)) * smoothstep(1., .2, abs(vU.x)); }
 else if (k == 2) { float an = atan(vU.y, vU.x), pt = floor(4. + s * 3.); float ra = pow(abs(cos(an * pt * .5 + s * 20.)), 7.) * (.55 + .45 * n(vec2(an * 2.1, s * 40.))); float ru = fb(vU * 3. + s * 17.); i = smoothstep(.26 + ra * .74, .0, r) * (.5 + ru); i = i * i * 3.2 + smoothstep(.38, 0., r) * 1.6; col = mix(col, vec3(1., .93, .78), smoothstep(.45, 0., r)); }
 else if (k == 3) { i = exp(-r * r * 4.5) * smoothstep(1., .7, r); }
 else if (k == 4) { float w = fb(vec2(atan(vU.y, vU.x) * 3., s * 9.)); i = smoothstep(.16, 0., abs(r - .82 - w * .06)) + smoothstep(1., .2, r) * .10; }
 else if (k == 5) { float x = (vU.x + 1.) * .5, a = abs(vU.y) / (.15 + .85 * sin(3.14 * pow(x, .6))), m = fb(vec2(x * 4. - t * 3., vU.y * 3.) + s * 23.); i = smoothstep(1., .1, a + m * .5) * smoothstep(1., .5, x) * (.6 + m) * 1.7; col = mix(vec3(1., .93, .78), col, smoothstep(.05, .5, x)); }
 else { i = smoothstep(1., .82, r); al = i * vC.a; vec3 q = vec3(vU, sqrt(max(0., 1. - r * r))); float l = .35 + .65 * max(0., dot(q, normalize(vec3(-.4, .8, .5)))); gl_FragColor = vec4(col * l * al + pow(max(0., dot(q, normalize(vec3(-.3, .6, .75)))), 40.) * al, al); return; }
 gl_FragColor = vec4(col * i * vC.a, 0.); }`;

export class Particulas {
  constructor(n = 72) {
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.n = n; this.L = []; this.at = {}; for (const k of 'abcd') { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); this.at[k] = a.array; } g.instanceCount = 0;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation }));
    this.m.frustumCulled = false; this.m.renderOrder = 10;
  }
  // o: { t: tipo, p, v, vida, tam, crece, largo, color, alfa, giro, gira, cae, freno }
  echa(o) { if (this.L.length >= this.n) this.L.shift(); this.L.push({ v: null, vida: .1, tam: .1, crece: 0, largo: 1, alfa: 1, giro: Math.random() * 6.28, gira: 0, cae: 0, freno: 0, s: Math.random(), ...o, p: o.p.clone(), v: o.v ? o.v.clone() : new THREE.Vector3(), e: 0 }); }
  paso(dt) {
    const { a, b, c, d } = this.at; let k = 0; const L = this.L;
    for (let i = 0; i < L.length; i++) {
      const o = L[i]; o.e += dt; if (o.e >= o.vida) { L.splice(i--, 1); continue; } o.v.y -= o.cae * dt; if (o.freno) o.v.multiplyScalar(Math.exp(-o.freno * dt)); o.p.addScaledVector(o.v, dt); o.giro += o.gira * dt;
      const t = o.e / o.vida, tam = o.tam + o.crece * (1 - (1 - t) ** 2), j = k * 4; let g = o.giro, l = o.largo; if (o.t === CHISPA) { g = Math.atan2(o.v.y - o.p.y * o.v.z / (o.p.z || -1), o.v.x - o.p.x * o.v.z / (o.p.z || -1)); l = o.largo; }
      a[j] = o.p.x; a[j + 1] = o.p.y; a[j + 2] = o.p.z; a[j + 3] = o.t; b[j] = tam * l; b[j + 1] = tam; b[j + 2] = g; c[j] = o.color.r; c[j + 1] = o.color.g; c[j + 2] = o.color.b; c[j + 3] = o.alfa * (o.t === HUMO ? Math.min(1, t * 9) * (1 - t) ** 1.4 : o.t === GOTA ? 1 : 1 - t * t); d[j] = o.e; d[j + 1] = o.s; k++;
    }
    this.g.instanceCount = k; this.m.visible = k > 0; if (k) for (const q of 'abcd') this.g.attributes[q].needsUpdate = true;
  }
  limpia() { this.L.length = 0; this.g.instanceCount = 0; this.m.visible = false; }
}

// Vainas y cargadores que caen: mallas prestadas con su propia física.
export class Caidos {
  constructor(padre) { this.padre = padre; this.L = []; this.libres = new Map(); }
  echa(clave, crea, m, v, w, vida = 1) {
    const pila = this.libres.get(clave) ?? []; this.libres.set(clave, pila); const o = pila.pop() ?? crea(); m.decompose(o.position, o.quaternion, o.scale); o.visible = true; o.frustumCulled = false; this.padre.add(o);
    this.L.push({ o, pila, v: v.clone(), w: w.clone(), e: 0, vida }); if (this.L.length > 14) this.quita(0);
  }
  quita(i) { const [x] = this.L.splice(i, 1); this.padre.remove(x.o); x.pila.push(x.o); }
  paso(dt) { const q = new THREE.Quaternion(), eje = new THREE.Vector3(); for (let i = 0; i < this.L.length; i++) { const x = this.L[i]; x.e += dt; if (x.e > x.vida) { this.quita(i--); continue; } x.v.y -= 9.8 * dt; x.o.position.addScaledVector(x.v, dt); const g = x.w.length(); if (g > .01) x.o.quaternion.premultiply(q.setFromAxisAngle(eje.copy(x.w).divideScalar(g), g * dt)); } }
  limpia() { while (this.L.length) this.quita(0); }
}
