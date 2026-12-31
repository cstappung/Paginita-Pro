// Los brazos de la Reina: cómo se doblan y cómo se ven. La postura sale del
// estado que mandan las reglas (mision.js) y de su reloj; el resto (el latigazo,
// el vaivén de la punta) lo pone cada navegador. Las cuentas son puras.
import * as THREE from 'three';
import { Tropa } from './bichos.js';
import { TENTACULO as Q } from '../mapas/balneario-mision.js';
import { T, DURA, datosTe } from './mision.js';

export const N = 16, SEG = Q.largo / N, lim = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), suave = x => { x = lim(x); return x * x * (3 - 2 * x); };
const grueso = u => (0.78 * (1 - u) ** 0.72 + 0.05) * Q.escala; // el radio del molde (yemas3d/reina.py)
/** Varado en el piso: sale del agua, dobla en el borde y queda tendido a su grosor. */
export const TENDIDO = (() => { const l = []; let y = -Q.hondo; for (let i = 0; i < N; i++) { const m = i < 2 ? y + SEG * 0.985 : i < 3 ? y + SEG * 0.8 : grueso((i + 1) / N) * 0.8 + (i < 6 ? 0.35 : 0), c = lim((m - y) / SEG, -0.45, 0.995); l.push(Math.acos(c)); y += c * SEG; } return l; })();
/** Hacia dónde apunta cada tramo (0 derecho arriba, 1,57 tendido hacia adelante). */
export function doblez(e, k, t, f, sal) {
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), mece = -0.12 + Math.sin(t * 1.5 + f - u * 4.2) * 0.34 * u + (0.9 + 0.5 * Math.sin(t * 0.7 + f)) * u ** 3; let a = mece;
    if (e === T.avisa) { const q = suave(k * 1.6); a = mece + (-0.28 - 1.15 * u ** 1.3 + Math.sin(t * 34 + i) * 0.025 * q - mece) * q; }
    else if (e === T.cae || e === T.varado) a = TENDIDO[i] + (e === T.varado ? Math.sin(t * 5 - u * 7 + f) * 0.05 * u * u : 0);
    else if (e === T.sube) { const q = suave(k); a = TENDIDO[i] + (mece - TENDIDO[i]) * q - Math.sin(q * 3.14) * 0.5 * u; }
    else if (e === T.muere) a = mece + Math.sin(t * 17 - u * 9) * 0.5 * u * (1 - k) + k * 0.7 * u;
    sal[i] = a;
  } return sal;
}
export const AMPOLLAS = [5, 8, 11]; // en qué tramos van sus puntos débiles

export class Brazos {
  constructor(cuerpo, calidad, grupo) {
    this.t = new Tropa(cuerpo, 6, 0x9ad0ff, calidad, grupo); this.vivos = new Map(); this.T = 0; this.m = new THREE.Matrix4(); this.sombra = calidad === 'alta';
    // Las ampollas: yema viva bajo la piel, que late cuando se le puede dar.
    const g = new THREE.SphereGeometry(1, 18, 14); this.amp = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff }), 18); this.amp.frustumCulled = false; this.amp.count = 0; this.amp.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(18 * 3), 3); grupo.add(this.amp);
    this.halo = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: {}, vertexShader: 'varying float vF; varying vec3 vC; void main(){ vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.); vec3 n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal); vF=abs(dot(n,normalize(-p.xyz))); vC=instanceColor; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying float vF; varying vec3 vC; void main(){ gl_FragColor=vec4(vC*pow(vF,2.6),1.); }' }), 18);
    this.halo.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(18 * 3), 3); this.halo.frustumCulled = false; this.halo.count = 0; grupo.add(this.halo);
    // La franja que avisa dónde va a caer.
    this.fr = Array.from({ length: 4 }, () => { const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 vU; uniform float uK; void main(){ float b=smoothstep(.36,.5,abs(vU.x-.5)),y=1.-vU.y; float r=step(.5,fract(y*9.-uK*3.)); float a=(.13+.4*b+.22*r*step(y,uK*1.15))*smoothstep(1.,.93,y)*smoothstep(0.,.08,uK); gl_FragColor=vec4(vec3(1.,.22,.08)*(.8+uK),a*.85); }' })); f.visible = false; f.renderOrder = 2; grupo.add(f); return f; });
    this.agarra = null;
  }
  /** l: los de E.mq.te. Deja en `this.blancos` dónde está cada ampolla. */
  paso(dt, l, fx) {
    this.T += dt; const t = this.t; t.empieza(); this.blancos = []; let na = 0, nf = 0; const hay = new Set();
    for (const q of l) {
      const D = datosTe(q.i); let e = this.vivos.get(q.i); if (!e) this.vivos.set(q.i, e = { th: new Float32Array(N), m: new Float32Array(N), yaw: D.yaw, e: 0, r: 0, f: q.i * 2.7, y: -Q.largo - 1, dis: 0, gol: [0, 0, 0], v: [...q.v], n: 1 });
      hay.add(q.i); if (e.e !== q.e) { e.e = q.e; e.r = q.t; e.rebote = 0; } else e.r = Math.max(0, Math.min(e.r - dt, q.t + 0.15)); // el reloj sigue solo entre un mensaje y otro
      const dura = (DURA[q.e] || 2) * (q.i === 10 && q.e === T.varado ? 0.6 : 1), k = q.e === T.mece ? 0 : lim(1 - e.r / dura); e.k = k; doblez(q.e, k, this.T, e.f, e.m);
      const seco = q.e === T.cae ? 30 : q.e === T.varado ? 26 : q.e === T.avisa ? 9 : 5; for (let i = 0; i < N; i++) e.th[i] += (e.m[i] - e.th[i]) * (1 - Math.exp(-dt * seco * (1 - i / N * 0.45))); // la punta llega después: el latigazo
      let g = (q.e === T.mece || q.e === T.sale ? D.yaw + Math.sin(this.T * 0.4 + e.f) * 0.25 : q.a) - e.yaw; g = Math.atan2(Math.sin(g), Math.cos(g)); e.yaw += g * (1 - Math.exp(-dt * (q.e === T.avisa ? 9 : 4)));
      const hondo = q.e === T.sale ? -Q.largo + (Q.largo - Q.hondo) * suave(k * 1.1) : q.e === T.muere ? -Q.hondo - (Q.largo + 2) * suave((k - 0.35) / 0.65) : -Q.hondo; e.y += (hondo - e.y) * (1 - Math.exp(-dt * 12));
      const f = t.fila(); if (f < 0) continue; const S = t.S, i0 = f * t.ancho * 4, W = t.D; S.raiz(0, 0, 0, e.th[0], 0, 0, Q.escala);
      for (let i = 1; i < N; i++) S.gira(i, e.th[i] - e.th[i - 1], 0, (q.e === T.varado || q.e === T.cae ? 0.02 : 0.07) * Math.sin(this.T * 1.1 + e.f * 1.7 - i * 0.5));
      S.escribe(W, i0, D.x, e.y, D.z, e.yaw); const o = i0 + t.nh * 12; W.fill(0, o, o + 28); const dolor = q.v.reduce((s, v) => s + (1 - v), 0) / 3;
      W[o] = dolor * 0.6; W[o + 1] = 1 + (q.e === T.avisa ? 2.4 * k : 0) + 0.3 * Math.sin(this.T * 3 + e.f); W[o + 2] = q.e === T.muere ? 0.5 * suave((k - 0.6) / 0.4) : 0; W[o + 4] = W[o + 5] = W[o + 6] = 0.4; W[o + 24] = 0.85; W[o + 25] = Math.max(...e.gol); t.muestra(f, false);
      // dónde quedó cada ampolla
      const abre = q.i === 10 ? q.e !== T.muere && q.e !== T.sale : q.e === T.varado, h = t.m.p, c = Math.cos(e.yaw), s = Math.sin(e.yaw), P = [0, 0, 0];
      AMPOLLAS.forEach((b, j) => {
        e.gol[j] = Math.max(0, e.gol[j] - dt * 7); if (q.v[j] < e.v[j]) e.gol[j] = 1; e.v[j] = q.v[j]; if (!(q.v[j] > 0) || q.e === T.muere) return; const u = b / N, r = 0.78 * (1 - u) ** 0.72 + 0.05; S.punto(b, q.i === 10 ? (j % 2 ? -1 : 1) * r * 0.95 : 0, h[b * 3 + 1] + 0.3, q.i === 10 ? 0.05 : -r * 0.95, P); // el guardián las lleva a los lados: se ven parado y tendido
        const x = D.x + P[0] * c + P[2] * s, y = e.y + P[1], z = D.z - P[0] * s + P[2] * c, late = 0.5 + 0.5 * Math.sin(this.T * 9 + j), R = (0.36 - j * 0.045) * (abre ? 1 + 0.12 * late : 0.55); if (abre) this.blancos.push({ id: `t${q.i}.${j}`, x, y, z, r: R + 0.3 });
        this.m.makeScale(R, R, R).setPosition(x, y, z); this.amp.setMatrixAt(na, this.m); const w = e.gol[j], v = abre ? 1.6 + late * 1.6 + w * 6 : 0.35; this.amp.instanceColor.setXYZ(na, v * 1.5, v * (0.35 + 0.75 * q.v[j]) + w * 3, v * 0.12 + w * 3);
        this.m.makeScale(R * 2.6, R * 2.6, R * 2.6).setPosition(x, y, z); this.halo.setMatrixAt(na, this.m); const hh = abre ? 0.3 + late * 0.3 : 0; this.halo.instanceColor.setXYZ(na, hh * 1.6, hh * 0.75, hh * 0.15); na++;
      });
      if (q.i === 10) { S.punto(13, 0, h[13 * 3 + 1] + 0.2, 0.25, P); this.agarra = { x: D.x + P[0] * c + P[2] * s, y: e.y + P[1], z: D.z - P[0] * s + P[2] * c, a: e.th[13], yaw: e.yaw }; }
      if (q.e === T.avisa && nf < this.fr.length) { const p = this.fr[nf++], b = 1.7; p.visible = true; p.position.set(D.x + Math.sin(q.a) * b, 0.05, D.z + Math.cos(q.a) * b); p.rotation.y = q.a; p.scale.set(Q.ancho * 2, 1, Q.tira - b); p.material.uniforms.uK.value = k; }
      if (fx && q.e === T.sale && Math.random() < dt * 40) fx.humo.pon({ x: D.x + (Math.random() - 0.5) * 3, y: -2, z: D.z + (Math.random() - 0.5) * 3 }, (Math.random() - 0.5) * 3, 5 + Math.random() * 5, (Math.random() - 0.5) * 3, 0.9, 0.2, 0.5, 0xbfe0e8, 0.6, 1, 11);
    }
    for (; nf < this.fr.length; nf++) this.fr[nf].visible = false; for (const i of this.vivos.keys()) if (!hay.has(i)) { this.vivos.delete(i); if (i === 10) this.agarra = null; }
    for (const m of [this.amp, this.halo]) { m.count = na; m.visible = na > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } t.termina();
  }
}
