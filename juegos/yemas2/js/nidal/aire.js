// Lo que se mueve solo en El Nidal: polvo a la luz de las lámparas, plumas que
// caen, vapor, neblina de hielo, brasas, luciérnagas, los rayos de luna de los
// ventanales y las máquinas (riel de huevos, engranajes, volante, aspas). Es
// puro adorno: no choca, no se comparte por la red y se detiene sin corriente.
import * as THREE from 'three';
import { Obra } from '../taller.js';
import { uniLuz } from '../luz.js';
import { uTiempo } from '../ambiente.js';
import { ZONAS, PUERTAS, zonaDe } from '../mapa.js';
import { dado, huevo } from '../cosas.js';
import { sinAlfa } from '../balneario/fotos.js';
import { murales } from './murales.js';
import { RIEL, LARGO_RIEL, rielEn, ENGRANES } from './lugares.js';

const P = Math.PI, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const RUIDO = `float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }`;
const REJILLA = 'precision highp sampler3D; uniform sampler3D uLuz,uLuzDir; uniform vec3 uLuzMin,uLuzTam; uniform float uBrillo,uAlba,uT;';
const naipe = (datos, n) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (const [k, t] of Object.entries(datos)) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(t), t.length / n)); g.instanceCount = n; return g; };
const malla = (g, mat, nombre, orden) => { const m = new THREE.Mesh(g, sinAlfa(mat)); m.frustumCulled = false; m.name = nombre; m.renderOrder = orden; return m; };

// Polvo: una caja de motas que acompaña a la cámara y toma el color de la luz del lugar.
function polvo(n) {
  const R = dado(19), s = []; for (let i = 0; i < n * 4; i++) s.push(R());
  return malla(naipe({ aS: s }, n), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...uniLuz, uT: uTiempo },
    vertexShader: `${REJILLA} attribute vec4 aS; varying vec3 vC; varying vec2 vU;
void main(){ vec3 caja=vec3(13.,4.6,13.), b=aS.xyz*caja+vec3(sin(uT*.13+aS.w*40.)*.9+uT*.05,sin(uT*.21+aS.w*70.)*.4-uT*.035,cos(uT*.11+aS.w*55.)*.9); vec3 p=mod(b-cameraPosition,caja)-caja*.5+cameraPosition;
 vec3 L=texture(uLuz,clamp((p-uLuzMin)/uLuzTam,0.,1.)).rgb*uBrillo; float d=length(p-cameraPosition); vU=position.xy*2.; vC=L*(.05+.10*aS.w)*smoothstep(.35,1.1,d)*smoothstep(6.5,4.,d)*(.5+.5*sin(uT*(.7+aS.w)+aS.w*90.))*step(.03,p.y);
 vec4 v=viewMatrix*vec4(p,1.); v.xy+=position.xy*(.010+.014*aS.w*aS.w)*max(1.,d*.3); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec3 vC; varying vec2 vU; void main(){ gl_FragColor=vec4(vC*smoothstep(1.,.1,length(vU)),1.); }` }), 'polvo', 8);
}
// Chispas: luciérnagas en los patios (a.w = 0) y brasas de los tarros con fuego (a.w = 1).
function chispas(n) {
  const R = dado(23), a = [], b = []; for (let i = 0; i < n; i++) { const f = i % 3 === 0, z = i % 2 ? ZONAS.patio : ZONAS.silo, F = i % 6 ? [3.6, 31.4] : [31.6, -36.2]; a.push(...(f ? [F[0], .9, F[1]] : [z.x0 + 1 + R() * (z.x1 - z.x0 - 2), .5 + R() * 1.8, z.z0 + 1 + R() * (z.z1 - z.z0 - 2)]), f ? 1 : 0); b.push(R(), R(), R()); }
  return malla(naipe({ aP: a, aS: b }, n), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: uTiempo },
    vertexShader: `attribute vec4 aP; attribute vec3 aS; uniform float uT; varying vec3 vC; varying vec2 vU; void main(){ vU=position.xy*2.; vec3 p=aP.xyz; float s; if(aP.w<.5){ float t=uT*.35+aS.x*60.; p+=vec3(sin(t)+.5*sin(t*2.3+aS.y*9.),.45*sin(t*1.7+aS.z*7.),cos(t*.8+aS.y*5.)); float k=smoothstep(.55,1.,sin(uT*(.9+aS.y*.8)+aS.z*40.)); vC=vec3(.9,1.5,.25)*k*1.7; s=.035; }
 else { float t=fract(uT*(.22+.2*aS.x)+aS.y); p+=vec3(sin(t*7.+aS.z*30.)*.22*t+(aS.x-.5)*.3,t*2.3,cos(t*6.+aS.x*30.)*.22*t+(aS.z-.5)*.3); vC=vec3(3.2,1.1,.22)*(1.-t)*smoothstep(0.,.08,t); s=.016; } vec4 v=viewMatrix*vec4(p,1.); v.xy+=position.xy*s*max(1.,-v.z*.12); gl_Position=projectionMatrix*v; }`,
    fragmentShader: `varying vec3 vC; varying vec2 vU; void main(){ float d=length(vU); gl_FragColor=vec4(vC*(smoothstep(.45,.0,d)+.25*smoothstep(1.,.2,d)),1.); }` }), 'chispas', 8);
}
// Vapor de las calderas y bruma de la cámara fría. aP: lugar y tamaño; aS: azar, tipo (0 bruma, 1 chorro) y cuánto pide corriente.
function vapor(denso) {
  const R = dado(29), a = [], b = [], q = ZONAS.frio; for (let i = 0; i < 26 * denso; i++) { a.push(q.x0 + 1.4 + R() * (q.x1 - q.x0 - 2.8), .16 + R() * .2, q.z0 + 1.4 + R() * (q.z1 - q.z0 - 2.8), 3.4 + R() * 2.4); b.push(R(), 0, 0); }
  for (const [x, y, z, s, e] of [[24.9, 2.9, -15.6, 1.5, 0], [22.45, 2.4, -9.4, .9, 1], [33.4, 3.1, -7.6, .7, 0], [-7.3, 1.5, -19.0, .8, 0], [-11.4, 1.5, -19.0, .8, 1], [0, 4.7, -9, 1.7, 1], [-12.4, 2.4, -.7, .6, 0], [-4.4, 1.2, -33.6, .8, 0], [27.7, 2.9, 3.4, .6, 1]]) for (let k = 0; k < Math.ceil(6 * denso); k++) { a.push(x, y, z, s); b.push((k + R() * .5) / Math.ceil(6 * denso), 1, e); }
  const n = a.length / 4, u = { ...uniLuz, uT: uTiempo, uE: { value: 0 } }, m = malla(naipe({ aP: a, aS: b }, n), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u,
    vertexShader: `${REJILLA} uniform float uE; attribute vec4 aP; attribute vec3 aS; varying vec3 vC; varying vec2 vU; varying float vA,vS,vB; void main(){ vU=position.xy+.5; vS=aS.x*20.; vB=aS.y; vec3 p=aP.xyz; vec2 t2=vec2(aP.w,aP.w*.24); float a=.20;
 if(aS.y<.5) p.xz+=vec2(sin(uT*.09+aS.x*30.),cos(uT*.07+aS.x*50.))*1.3; else { float t=fract(uT*.19+aS.x); p+=vec3(sin(t*3.+aS.x*20.)*.25*t,t*1.7*aP.w,cos(t*2.6+aS.x*9.)*.25*t); t2=vec2(aP.w*(.25+.95*t)); a=.30*smoothstep(0.,.12,t)*pow(1.-t,1.4)*mix(1.,uE,aS.z); }
 vec3 L=texture(uLuz,clamp((p-uLuzMin)/uLuzTam,0.,1.)).rgb*uBrillo+.05; vC=L*.30; vec4 v=viewMatrix*vec4(p,1.); v.xy+=position.xy*t2; float d=-v.z; vA=a*smoothstep(.5,3.4,d)*smoothstep(34.,22.,d); gl_Position=vA<.004?vec4(2.,2.,2.,1.):projectionMatrix*v; }`,
    fragmentShader: `uniform float uT; varying vec3 vC; varying vec2 vU; varying float vA,vS,vB; ${RUIDO} void main(){ vec2 q=vU*2.-1.; float r=n(vU*mix(vec2(6.,2.),vec2(3.),vB)+vS+uT*vec2(.10,-.16*vB)); float a=smoothstep(1.,.05,length(q)+(r-.5)*.5)*(.35+.9*r)*vA; gl_FragColor=vec4(vC,a);${FIN}}` }), 'vapor', 6);
  m.energia = u.uE; return m;
}
// Rayos de luna: un tubo elíptico por ventanal, que se apaga con la distancia.
function haces() {
  const L = []; for (const [x, y, z, w, h] of [[-15.7, 6, -5, 4, 2.3], [-15.7, 6.1, -12, 4, 2.2], [15.7, 6.75, -9, 3.4, 1.2], [15.7, 6.75, -3.4, 3.4, 1.2], [15.7, 6.75, -14.6, 3.4, 1.2]]) L.push([x, y, z, x < 0 ? 1 : -1, w, h, 10, .065]);
  for (const z of [9.6, 13.7, 19.6, 25.4]) L.push([-33.7, 3.9, z, 1, .62, .4, 8, .11]);
  const g = new THREE.CylinderGeometry(1, 1.25, 1, 24, 1, true); g.translate(0, -.5, 0); const n = L.length, m = new THREE.InstancedMesh(g, sinAlfa(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: uTiempo, uAlba: uniLuz.uAlba },
    vertexShader: `attribute float aF; varying vec3 vN,vV,vW; varying float vA,vF; void main(){ vA=-position.y; vF=aF; mat4 M=modelMatrix*instanceMatrix; vec4 w=M*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(M)*vec3(position.x,0.,position.z)); vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uT,uAlba; varying vec3 vN,vV,vW; varying float vA,vF; ${RUIDO} void main(){ float d=length(vV),f=pow(max(abs(dot(normalize(vN),vV/max(d,1e-3))),1e-4),1.7); float p=.45+.75*n(vW.xy*vec2(.9,1.6)+vW.z*.7+uT*vec2(.05,-.03)); gl_FragColor=vec4(mix(vec3(.40,.56,1.),vec3(1.7,.8,.4),uAlba)*vF*f*p*pow(1.-vA,1.3)*smoothstep(0.,.04,vA)*smoothstep(.4,2.5,d),1.);\n#include <colorspace_fragment>\n}` })), n);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), f = new Float32Array(n);
  L.forEach(([x, y, z, s, w, h, l, k], i) => { Y.set(-s * .78, .62, 0).normalize(); X.crossVectors(Y, Z).normalize(); M.makeBasis(X, Y, Z); q.setFromRotationMatrix(M); M.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(h * .42, l, w * .5)); m.setMatrixAt(i, M); f[i] = k; });
  g.setAttribute('aF', new THREE.InstancedBufferAttribute(f, 1)); m.frustumCulled = false; m.renderOrder = 5; m.name = 'haces'; return m;
}

export class Aire {
  constructor(mundo) {
    this.m = mundo; const e = mundo.escena, baja = mundo.calidad === 'baja', alta = mundo.calidad === 'alta'; this.k = 0;
    e.add(murales(), haces(), polvo(baja ? 160 : alta ? 620 : 360), chispas(baja ? 24 : 60), (this.vapor = vapor(baja ? .5 : 1)));
    this.plumas(baja ? 22 : 64); this.maquinas(baja);
  }
  // Una pieza suelta: se modela con una Obra y queda como grupo que se puede girar.
  pieza(f, x = 0, y = 0, z = 0) { const o = new Obra(), g = new THREE.Group(); if (this.m.calidad === 'baja') o.fino = .6; f(o); for (const p of o.cierra()) { const m = new THREE.Mesh(p.geo, this.m.mat.pide(p.mat)); m.castShadow = false; m.receiveShadow = true; g.add(m); } g.position.set(x, y, z); this.m.escena.add(g); return g; }
  copias(f, n) { const o = new Obra(); o.fino = .6; f(o); return o.cierra().map(p => { const m = new THREE.InstancedMesh(p.geo, this.m.mat.pide(p.mat), n); m.frustumCulled = false; m.name = 'riel:' + p.mat; this.m.escena.add(m); this.m.zonas.get('incubadora').push(m); return m; }); }

  maquinas(baja) {
    // Huevos que cuelgan del riel de reparto.
    this.nR = Math.floor(LARGO_RIEL / (baja ? 2.3 : 1.15)); this.riel = this.copias(o => { o.color('#a7aeb0'); o.cil('n_acero', 0, -.02, 0, .035, .05, { eje: 'z', lados: 10 }); o.cano('n_acero', [[0, -.02, 0], [0, -.34, 0]], .009, { recto: true, lados: 5 }); for (const s of [-1, 1]) o.cano('n_acero', [[0, -.34, 0], [s * .085, -.42, 0], [s * .085, -.6, 0], [0, -.68, 0]], .008, { recto: true, lados: 4, tramos: 6 }); o.aro('n_acero', 0, -.56, 0, .085, .008, { lados: 14 }); huevo(o, 0, -.54, 0, .085, '#e3c7a2'); }, this.nR); this.s = 0; this.vr = 0; this.ponRiel();
    // Tren de engranajes en el muro de la sala de máquinas.
    this.eng = ENGRANES.map(([x, y, r, n, s], i) => { const g = this.pieza(o => { o.color(['#b98a3c', '#8d9494', '#a4663a'][i]); const p = [], q = [], t = [], m = n * 4, A = k => { const a = (k + .5) / m * P * 2, R = r * (k % 4 === 1 || k % 4 === 2 ? 1.07 : .93); return [Math.cos(a) * R, Math.sin(a) * R]; }; for (const z of [-.06, .06]) { const b = p.length / 3; p.push(0, 0, z); q.push(0, 0, Math.sign(z)); for (let k = 0; k < m; k++) { p.push(...A(k), z); q.push(0, 0, Math.sign(z)); } for (let k = 0; k < m; k++) t.push(...(z > 0 ? [b, b + 1 + k, b + 1 + (k + 1) % m] : [b, b + 1 + (k + 1) % m, b + 1 + k])); } for (let k = 0; k < m; k++) { const a = A(k), c = A(k + 1), d = [c[1] - a[1], a[0] - c[0]], l = Math.hypot(...d), b = p.length / 3; p.push(...a, -.06, ...c, -.06, ...c, .06, ...a, .06); for (let j = 0; j < 4; j++) q.push(d[0] / l, d[1] / l, 0); t.push(b, b + 1, b + 2, b, b + 2, b + 3); } o.mete(i === 1 ? 'n_acero' : 'bronce', p, q, t);
      o.color('#4b3a22'); o.aro('bronce', 0, 0, .062, r * .72, .02, { eje: 'z', lados: 32 }); o.color('#2a2620'); for (let k = 0; k < 5; k++) { const a = k / 5 * P * 2; o.cil('goma', Math.cos(a) * r * .46, Math.sin(a) * r * .46, .062, r * .17, .012, { eje: 'z', lados: 16 }); } o.color('#c39a48'); o.cil('bronce', 0, 0, .07, r * .2, .09, { eje: 'z', lados: 18 }); }, x, y, -19.55); g.userData.v = s * .78 / r; if (s < 0) g.rotation.z = P / n; return g; });
    // La rueda del motor de vapor.
    this.vol = this.pieza(o => { o.color('#8c2f22'); o.aro('pintura', 0, 0, 0, .88, .085, { eje: 'z', lados: 44 }); o.color('#c39a48'); o.aro('bronce', 0, 0, 0, .965, .02, { eje: 'z', lados: 44 }); o.color('#8c2f22'); for (let k = 0; k < 6; k++) { o.en(0, 0, 0, 0, 0, k * P / 3); o.caja('pintura', 0, .12, 0, .09, .72, .07, .02); o.fuera(); } o.color('#c39a48'); o.cil('bronce', 0, 0, 0, .15, .26, { eje: 'z', lados: 22 }); o.cil('n_acero', .3, .12, .16, .035, .12, { eje: 'z', lados: 10 }); }, 24.15, 1.15, -9.4);
    // Aspas de la recepción.
    this.asp = [[-5, 2.98, 7.0, .4], [5.6, 2.98, 5.0, 1.1]].map(([x, y, z, g]) => { const a = this.pieza(o => { o.color('#8a6a34'); o.cil('bronce', 0, -.04, 0, .13, .18, { lados: 20 }); o.cano('bronce', [[0, .1, 0], [0, .6, 0]], .018, { recto: true, lados: 6 }); for (let i = 0; i < 4; i++) { o.en(0, .04, 0, i * P / 2); o.color('#5d432c'); o.en(.56, 0, 0, 0, .16); o.caja('madera', 0, 0, 0, .86, .014, .17, .004); o.fuera(); o.color('#c39a48'); o.caja('bronce', .18, -.01, 0, .2, .02, .05, .004); o.fuera(); } }, x, y, z); a.rotation.y = g; return a; }); this.va = 0; this.m.zonas.get('maquinas').push(...this.eng, this.vol); this.m.zonas.get('recepcion').push(...this.asp);
  }
  // Las salas que no se pueden ver no se dibujan: la propia, las vecinas (una puerta
  // de tablas deja mirar) y todo lo que siga por puertas ya abiertas. Los patios y lo
  // de afuera van siempre, porque asoman sobre los muros.
  poda(aqui) {
    const ab = this.m.abiertas, clave = aqui && ab ? `${aqui}|${ab.size}` : ''; if (clave === this.clave) return; this.clave = clave;
    const s = new Set([aqui]), cola = [aqui]; while (clave && cola.length) { const z = cola.pop(); for (const p of PUERTAS) { const i = p.une.indexOf(z); if (i < 0 || (z !== aqui && !ab.has(p.id))) continue; const o = p.une[1 - i]; if (!s.has(o)) { s.add(o); if (ab.has(p.id)) cola.push(o); } } }
    for (const [z, l] of this.m.zonas) { const v = !clave || !ZONAS[z] || ZONAS[z].cielo || s.has(z); for (const m of l) m.visible = v; }
  }
  ponRiel() { const M = this.M ||= new THREE.Matrix4(), q = this.q ||= new THREE.Quaternion(), E = this.E ||= new THREE.Euler(), p = this.p ||= new THREE.Vector3(), u = this.u ||= new THREE.Vector3(1, 1, 1); for (let i = 0; i < this.nR; i++) { const [x, z, g] = rielEn(this.s + i * LARGO_RIEL / this.nR); E.set(Math.sin(this.m.t * 2.1 + i * 1.7) * .05 * (this.vr + .15), -g, Math.sin(this.m.t * 1.7 + i) * .07 * (this.vr + .15), 'YXZ'); M.compose(p.set(x, RIEL.y - .03, z), q.setFromEuler(E), u); for (const m of this.riel) m.setMatrixAt(i, M); } for (const m of this.riel) m.instanceMatrix.needsUpdate = true; }

  plumas(n) {
    const g = new THREE.BufferGeometry(), pos = [], col = [], idx = []; // raquis curvo con barbas: 5 tramos
    for (let i = 0; i <= 5; i++) { const t = i / 5, w = [.004, .017, .024, .022, .014, .001][i], y = .02 * Math.sin(t * P) + .012 * t; for (const s of [-1, 0, 1]) { pos.push((t - .5) * .13, y + (s ? -.005 : 0), s * w); const c = s ? .92 : .7; col.push(c, c, c); } if (i < 5) { const b = i * 3; idx.push(b, b + 1, b + 3, b + 1, b + 4, b + 3, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = this.pl = new THREE.InstancedMesh(g, this.m.mat.pide('hoja'), n), R = dado(37), c = new THREE.Color(), Z = ['galpon', 'galpon', 'galpon', 'incubadora', 'incubadora', 'patio', 'patio', 'recepcion', 'silo', 'frio', 'laboratorio'];
    this.pd = Array.from({ length: n }, (_, i) => { const q = ZONAS[Z[i % Z.length]]; m.setColorAt(i, c.set(['#f0e8d6', '#d8c4a0', '#b98a5a', '#ffffff', '#8a5a38'][R() * 5 | 0])); return { q, x: q.x0 + 1 + R() * (q.x1 - q.x0 - 2), z: q.z0 + 1 + R() * (q.z1 - q.z0 - 2), y: R() * Math.min(q.alto, 4.4), f: R() * 9, v: .22 + R() * .2, s: .8 + R() * .8, q0: 0 }; });
    m.frustumCulled = false; m.name = 'plumas'; m.castShadow = false; m.receiveShadow = false; this.m.escena.add(m); this.ponPlumas(0);
  }
  ponPlumas(dt) {
    const M = this.M ||= new THREE.Matrix4(), q = this.q ||= new THREE.Quaternion(), E = this.E ||= new THREE.Euler(), p = this.p ||= new THREE.Vector3(), u = new THREE.Vector3(), t = this.m.t;
    this.pd.forEach((a, i) => { const w = t * 1.5 + a.f; if (a.q0 > 0) { if ((a.q0 -= dt) <= 0) { a.y = Math.min(a.q.alto, 5) - .3; a.x = a.q.x0 + 1 + Math.random() * (a.q.x1 - a.q.x0 - 2); a.z = a.q.z0 + 1 + Math.random() * (a.q.z1 - a.q.z0 - 2); } } else if ((a.y -= a.v * dt * (.6 + .6 * Math.abs(Math.cos(w)))) < .015) { a.y = .015; a.q0 = 4 + (i % 7) * 2; a.ex = Math.sin(w) * .22; }
      const v = a.q0 > 0 ? 0 : 1, l = v ? Math.sin(w) * .22 : a.ex || 0; E.set(v * Math.cos(w) * .5, a.f + (v ? t * .35 : 0) * (i % 2 ? 1 : -1), v * Math.sin(w + 1) * .6, 'YXZ'); M.compose(p.set(a.x + l, a.y, a.z + l * .6), q.setFromEuler(E), u.setScalar(a.s)); this.pl.setMatrixAt(i, M); }); this.pl.instanceMatrix.needsUpdate = true;
  }

  paso(dt, camara) {
    const e = this.m.energia, c = camara.position, z = zonaDe(c.x, c.z), va = (a, b, k) => a + (b - a) * (1 - Math.exp(-k * dt)); this.poda(z); this.vapor.energia.value = e; this.vr = va(this.vr, e, .7); this.va = va(this.va, e, .4);
    // Solo se mueve lo que se alcanza a ver desde la sala en que uno está.
    if (this.vr > .002) { this.s += dt * .42 * this.vr; if (z === 'incubadora' || (this.k & 3) === 0) this.ponRiel(); }
    if (z !== 'patio') { for (const g of this.eng) g.rotation.z += dt * g.userData.v * this.vr * .7; this.vol.rotation.z -= dt * 3.1 * this.vr; }
    for (const a of this.asp) a.rotation.y += dt * 2.6 * this.va; this.ponPlumas(dt); this.k++;
  }
}
