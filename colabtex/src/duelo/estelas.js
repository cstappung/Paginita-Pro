/* Mundos Partidos: el barrido de color que deja un puño o un pie rápido. Una
   cinta por mano y por pie; aparece sola cuando la punta va más rápido que el
   cuerpo, así sirve para cualquier golpe sin anotarlo uno por uno. */
import * as THREE from "three";
import { h } from "./cuerpos.js";
const PUNTAS = [["anteI", "dedosI", .5], ["anteD", "dedosD", .5], ["canillaI", "pieI", .35], ["canillaD", "pieD", .35]].map(([a, b, k]) => [h[a], h[b], k]), M = 9, N = 8;
const ATACA = { golpe: 1, serie: 1, arriba: 1, rafaga: 1, tira: 1, adel: 1, embiste: .5 };
export class Estelas {
  constructor(esc) {
    const v = N * M * 2, g = new THREE.BufferGeometry(), ix = []; this.p = new Float32Array(v * 3); this.c = new Float32Array(v * 4); for (let b = 0; b < N; b++) for (let i = 0; i < M - 1; i++) { const a = (b * M + i) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const u = new Float32Array(v); for (let i = 0; i < v; i++) u[i] = i % 2;
    g.setIndex(ix); g.setAttribute("position", new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute("c", new THREE.BufferAttribute(this.c, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute("u", new THREE.BufferAttribute(u, 1));
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: `attribute vec4 c; attribute float u; varying vec4 k; varying float w; void main(){ k=c; w=u; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`, fragmentShader: `varying vec4 k; varying float w; void main(){ float a=k.a*smoothstep(1.-k.a*1.15,1.-k.a*1.15+.06,w); vec3 q=mix(k.rgb*1.1,vec3(1.35),smoothstep(.72,.78,w)*k.a); gl_FragColor=vec4(q*a*.95,a*.6); }` })); this.m.frustumCulled = false; this.m.renderOrder = 24.5; esc.add(this.m); this.t = Array.from({ length: N }, () => ({ l: [], n: 0 })); this.co = new THREE.Color();
  }
  cuadro(est, per, color, dt) {
    this.c.fill(0); if (dt > 0) for (let i = 0; i < 2; i++) {
      const q = est.f[i], p = per[i], cu = p.pos[2], at = ATACA[q.e] || 0; PUNTAS.forEach(([a, b, lar], j) => {
        const T = this.t[i * 4 + j], A = p.pos[a], B = p.pos[b], rx = B.x - cu.x, ry = B.y - cu.y, rz = B.z - cu.z, v = T.r ? Math.hypot(rx - T.r[0], ry - T.r[1], rz - T.r[2]) / dt : 0; T.r = [rx, ry, rz]; const salto = T.u && Math.hypot(B.x - T.u[0], B.y - T.u[1]) > 2.2; T.u = [B.x, B.y]; if (salto) T.l.length = 0;
        const fz = Math.min(1, Math.max(0, (v - 6) / 9)) * at; T.l.forEach(s => { s.t += dt; }); const e = 1.12; T.l.unshift({ t: 0, f: salto ? 0 : fz, a: [A.x + (B.x - A.x) * lar, A.y + (B.y - A.y) * lar, A.z + (B.z - A.z) * lar], b: [A.x + (B.x - A.x) * e, A.y + (B.y - A.y) * e, A.z + (B.z - A.z) * e] }); if (T.l.length > M) T.l.length = M;
      });
    }
    let hay = 0; for (let b = 0; b < N; b++) { const T = this.t[b], C = this.co.set(color(b >> 2)); for (let i = 0; i < M; i++) { const s = T.l[Math.min(i, T.l.length - 1)]; if (!s) continue; const al = i < T.l.length ? s.f * Math.max(0, 1 - s.t / .13) : 0; if (al > .02) hay = 1; for (let k = 0; k < 2; k++) { const z = (b * M + i) * 2 + k; this.p.set(k ? s.b : s.a, z * 3); this.c[z * 4] = C.r; this.c[z * 4 + 1] = C.g; this.c[z * 4 + 2] = C.b; this.c[z * 4 + 3] = al; } } }
    this.m.visible = !!hay; const a = this.m.geometry.attributes; a.position.needsUpdate = a.c.needsUpdate = true;
  }
}
