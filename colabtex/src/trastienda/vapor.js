/* El vapor de los túneles: nubes que tapan la vista (a ti y al Farolero; el
   motor usa la misma cuenta, Motor.nube) y que cualquier luz enciende. */
import * as THREE from "three";
import Motor from "../../../juegos/trastienda/motor/motor.js";
import { COMUN } from "./materiales.js";

const POR = 22, CH = 6;
let tb = null;
export function bola() { // una mancha redonda que se apaga de a poco hasta el borde: en lo oscuro se notaba el disco
  if (tb) return tb; const c = document.createElement("canvas"); c.width = c.height = 128; const k = c.getContext("2d"), q = k.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, "rgba(255,255,255,1)"); for (let i = 1; i < 17; i++) { const u = i / 16; q.addColorStop(u, `rgba(255,255,255,${(Math.pow(1 - u, 6) * 0.8).toFixed(4)})`); } k.fillStyle = q; k.fillRect(0, 0, 128, 128); return tb = new THREE.CanvasTexture(c);
}

export function crea(ctx, mapa, mat, G) {
  const V = mapa.vapor, n = V.length * (POR + CH), g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
  const c = new Float32Array(n * 4), d = new Float32Array(n * 4), f = new Float32Array(n); let k = 0, sem = 7; const r = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  V.forEach(v => { for (let i = 0; i < POR; i++) { const a = r() * 6.283, l = Math.sqrt(r()) * 0.85; c.set([v.x + Math.sin(a) * l, 0.35 + r() * 1.75, v.z + Math.cos(a) * l, 0.62 + r() * 0.45], k * 4); d.set([r() * 6.283, r(), 0, 0], k * 4); k++; } for (let i = 0; i < CH; i++) { c.set([v.bx, 1.18, v.bz, 0.10], k * 4); d.set([i / CH, 1 + r(), v.dx, v.dz], k * 4); k++; } });
  g.setAttribute("aC", new THREE.InstancedBufferAttribute(c, 4)); g.setAttribute("aD", new THREE.InstancedBufferAttribute(d, 4)); const aF = new THREE.InstancedBufferAttribute(f, 1); aF.usage = THREE.DynamicDrawUsage; g.setAttribute("aF", aF);
  const u = { ...mat.U, uHora: { value: 0 }, uFp: { value: new THREE.Vector3() }, uFd: { value: new THREE.Vector3(0, 0, -1) }, uFi: { value: 0 }, uFa: { value: 0 }, uLp: { value: new THREE.Vector3() }, uLd: { value: new THREE.Vector3(0, 0, -1) }, uLi: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aC, aD; attribute float aF; uniform float uHora; varying vec3 vMun, vNor; varying vec2 vQ; varying float vF; varying float vS;
      void main() { vec3 p = aC.xyz; float t = uHora, e = aC.w; vF = aF;
        if (aD.y < 1.) { p += vec3(sin(t * .5 + aD.x) * .22, sin(t * .37 + aD.x * 3.) * .14 + .1, cos(t * .43 + aD.x) * .22); e *= .7 + .45 * aF; }
        else { float w = fract(t * 1.15 + aD.x); p += vec3(aD.z, .25 * w, aD.w) * w * 1.25; e += w * .5; vF *= (1. - w) * 1.5; }
        vS = aD.x * 1.7 + aD.y * 9.; vQ = position.xy; vNor = vec3(0., 1., 0.); vMun = p; vec4 q = viewMatrix * vec4(p, 1.); float ce = -q.z; q.xy += position.xy * e; q.z += min(.35, ce * .3); vF *= smoothstep(.15, .9, ce); gl_Position = vF > .004 ? projectionMatrix * q : vec4(2., 2., 2., 1.); }`,
    fragmentShader: COMUN + /* glsl */`uniform float uHora, uFi, uFa, uLi; uniform vec3 uFp, uFd, uLp, uLd; varying vec2 vQ; varying float vF, vS;
      float haz(vec3 a, vec3 d, float c0, float c1) { vec3 q = vMun - a; float l = length(q); return smoothstep(c0, c1, dot(q / max(l, .01), d)) / (.6 + l * l * .35); }
      void main() { float r = length(vQ); if (r > 1.) discard; float an = vS + uHora * .12; vec2 q = mat2(cos(an), sin(an), -sin(an), cos(an)) * vQ; float b = texture2D(tMugre, q * .16 + vS + uHora * .012).b, b2 = texture2D(tMugre, q * .34 - uHora * .02 + vS).b;
        float a = smoothstep(1., .1, r) * smoothstep(.12, .60, b * .7 + b2 * .5) * vF * .62; vec3 L = irrSonda(vMun, vec3(0., 1., 0.)) * 1.1 + vec3(1., .88, .66) * uFi * mix(haz(uFp, uFd, .86, .97), .9 / (.7 + dot(vMun - uFp, vMun - uFp)), uFa) * .34 + vec3(1., .62, .26) * uLi * (haz(uLp, uLd, .55, .95) + .25 / (.8 + dot(vMun - uLp, vMun - uLp))) * .5;
        gl_FragColor = vec4(L * vec3(.62, .61, .58) * (.7 + .6 * b), a); }` })); m.frustumCulled = false; m.renderOrder = 6; G.add(m);
  const fr = new Float32Array(V.length);
  return {
    u, cuanto: i => fr[i],
    cuadro(est, T, dt, cam) { // ctx.lampara: lo pone criatura.js; ctx.foco, vista.js
      u.uHora.value = T % 1000; V.forEach((v, i) => { const h = Motor.nube(est, i); fr[i] += (h - fr[i]) * Math.min(1, dt * 3 || 1); const b = i * (POR + CH); for (let e = 0; e < POR; e++) f[b + e] = fr[i]; const ch = h > 0.02 && h < 1 || h >= 1 ? h : 0; for (let e = 0; e < CH; e++) f[b + POR + e] = ch; }); aF.needsUpdate = true; void cam;
      const o = ctx.haz; if (o) { u.uFp.value.copy(o.p); u.uFd.value.copy(o.d); u.uFi.value = o.i; u.uFa.value = o.a || 0; } const l = ctx.lampara; if (l) { u.uLp.value.copy(l.p); u.uLd.value.copy(l.d); u.uLi.value = l.i; }
    },
  };
}
