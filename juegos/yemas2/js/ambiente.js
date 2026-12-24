// Lo que no es sólido pero hace el lugar: cielo, conos de luz, neblina,
// llamas y los letreros, afiches y manchas pintados en una sola lámina.

import * as THREE from 'three';
import { conLuz, uniLuz } from './luz.js';
import { LAMPARAS, SILO } from './mapa.js';
import { dado } from './cosas.js';

const P = Math.PI;
export const uTiempo = { value: 0 };

export function cielo() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTiempo, uAlba: uniLuz.uAlba, uLuna: { value: new THREE.Vector3(0.42, 0.62, -0.5).normalize() } },
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uTiempo,uAlba; uniform vec3 uLuna;
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float s=0.,a=.5; for(int k=0;k<5;k++){ s+=a*n(p); p=p*2.07+3.1; a*=.5; } return s; }
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.);
  vec3 c=mix(vec3(.030,.040,.052),vec3(.006,.010,.022),pow(y,.45));
  vec3 al=mix(vec3(1.25,.52,.2),vec3(.16,.24,.42),pow(y,.38)); al+=vec3(1.6,.7,.25)*pow(max(dot(d,normalize(vec3(-.3,.06,-1.))),0.),8.); c=mix(c,al,uAlba);
  vec2 q=d.xz/(y+.16); float nu=smoothstep(.42,.86,fb(q*1.1+uTiempo*vec2(.006,.003)));
  float m=dot(d,uLuna), dis=smoothstep(.99895,.9991,m);
  vec2 lu=(d-uLuna).xz*34.; vec3 luna=vec3(1.5,1.45,1.28)*(.62+.38*n(lu*1.7+4.)); 
  vec2 sq=d.xz/(abs(d.y)+.35)*46.; vec2 sc=floor(sq); float hs=h(sc+7.); vec2 sp=fract(sq)-.5-(vec2(h(sc+1.),h(sc+2.))-.5)*.7; float es=step(.93,hs)*smoothstep(.09,.0,length(sp))*(hs-.92)*14.*smoothstep(.05,.3,y); c+=es*vec3(.5,.55,.7)*(1.-nu)*(1.-uAlba);
  c=mix(c,luna,dis*(1.-uAlba)); c+=vec3(.16,.19,.24)*pow(max(m,0.),60.)*(1.-uAlba)+vec3(.03,.036,.05)*pow(max(m,0.),6.)*(1.-uAlba);
  vec3 cn=mix(vec3(.018,.022,.032)+vec3(.13,.14,.16)*pow(max(m,0.),14.),vec3(.9,.42,.26),uAlba*.8); c=mix(c,cn,nu*.86*smoothstep(.0,.14,y));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), mat); m.frustumCulled = false; m.renderOrder = -10; m.name = 'cielo'; return m;
}

// Conos de luz visibles bajo campanas y faroles, más el rayo de la claraboya.
export function conos() {
  const l = LAMPARAS.filter(q => q.tipo === 'campana' || q.tipo === 'farol' || q.tipo === 'faros'), n = l.length + 1;
  const g = new THREE.CylinderGeometry(0.1, 1, 1, 28, 1, true); g.translate(0, -0.5, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uE: { value: 0 }, uT: uniLuz.uTiembla, uTiempo, uAlba: uniLuz.uAlba },
    vertexShader: `attribute vec4 aCol; attribute vec2 aT; varying vec4 vC; varying vec3 vN,vV,vW; varying float vA; uniform float uE,uT;
void main(){ vA=-position.y; mat4 M=modelMatrix*instanceMatrix; vec4 w=M*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(M)*vec3(position.x,.0,position.z)); vV=cameraPosition-w.xyz; vC=aCol; vC.rgb*=mix(1.,uE,aT.x)*mix(1.,uT,aT.y); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec4 vC; varying vec3 vN,vV,vW; varying float vA; uniform float uTiempo;
float h(vec3 p){ return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5); }
float n(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); float a=mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),b=mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y); return mix(a,b,f.z); }
void main(){ float f=abs(dot(normalize(vN),normalize(vV))); f=pow(f,2.2); float c=smoothstep(0.,.05,vA)*pow(1.-vA,1.5); float d=length(vV);
  float p=n(vW*1.1+vec3(uTiempo*.1,-uTiempo*.05,0.))*.7+.45; gl_FragColor=vec4(vC.rgb*vC.a*f*c*p*smoothstep(.4,2.5,d),1.);
  #include <colorspace_fragment>
}`,
  });
  const m = new THREE.InstancedMesh(g, mat, n), col = new Float32Array(n * 4), at = new Float32Array(n * 2), M = new THREE.Matrix4(), c = new THREE.Color(), q = new THREE.Quaternion(), ab = new THREE.Vector3(0, -1, 0), v = new THREE.Vector3();
  l.forEach((a, i) => {
    c.set(a.color); const f = a.tipo === 'faros'; q.identity(); if (f) q.setFromUnitVectors(ab, v.set(...a.dir).normalize());
    const L = f ? 7 : a.y - 0.05, r = f ? 1.6 : a.tipo === 'farol' ? 2.5 : 2.1; M.compose(new THREE.Vector3(a.x, a.y, a.z), q, new THREE.Vector3(r, L, r)); m.setMatrixAt(i, M);
    col.set([c.r, c.g, c.b, f ? 0.05 : 0.055], i * 4); at.set([a.energia ? 1 : 0, a.tiembla ? 1 : 0], i * 2);
  });
  M.compose(new THREE.Vector3(2.6, 9.4, -10.6), q.setFromUnitVectors(ab, v.set(-0.42, -0.95, 0.35).normalize()), new THREE.Vector3(4.6, 10, 4.6)); m.setMatrixAt(n - 1, M); col.set([0.5, 0.66, 1, 0.05], (n - 1) * 4);
  g.setAttribute('aCol', new THREE.InstancedBufferAttribute(col, 4)); g.setAttribute('aT', new THREE.InstancedBufferAttribute(at, 2)); m.frustumCulled = false; m.renderOrder = 5; m.name = 'conos'; return m;
}

// Motas y bancos de neblina que siempre miran a la cámara.
export function neblina(cuantos = 46) {
  const R = dado(77), g = new THREE.PlaneGeometry(1, 1), c = new Float32Array(cuantos * 4);
  for (let i = 0; i < cuantos; i++) { const s = 5 + R() * 5; const t = i / cuantos; let x, z; if (t < 0.5) { x = -15 + R() * 30; z = 13 + R() * 20; } else if (t < 0.75) { x = 17 + R() * 16; z = -37 + R() * 16; } else { const a = R() * P * 2, r = 38 + R() * 12; x = Math.cos(a) * r; z = Math.sin(a) * r; } c.set([x, 0.5 + R() * 1.1, z, s], i * 4); }
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTiempo, uAlba: uniLuz.uAlba, uFuerza: { value: 1 } },
    vertexShader: `attribute vec4 aC; varying vec2 vU; varying float vD; varying float vS; uniform float uTiempo; void main(){ vU=uv; vS=aC.x; vec3 p=aC.xyz; p.x+=sin(uTiempo*.07+aC.z)*1.6; p.z+=cos(uTiempo*.06+aC.x)*1.6; vec4 m=viewMatrix*vec4(p,1.); m.xy+=position.xy*vec2(aC.w,aC.w*.36); vD=-m.z; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `varying vec2 vU; varying float vD,vS; uniform float uTiempo,uAlba,uFuerza;
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ vec2 q=vU*2.-1.; float a=smoothstep(1.,.0,length(q)); a*=.35+.65*n(vU*vec2(5.,2.5)+vS+uTiempo*.05); a*=smoothstep(.6,5.,vD)*.12*uFuerza; gl_FragColor=vec4(mix(vec3(.10,.125,.16),vec3(.75,.42,.28),uAlba),a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const ig = new THREE.InstancedBufferGeometry(); ig.index = g.index; ig.attributes.position = g.attributes.position; ig.attributes.uv = g.attributes.uv; ig.setAttribute('aC', new THREE.InstancedBufferAttribute(c, 4)); ig.instanceCount = cuantos;
  const m = new THREE.Mesh(ig, mat); m.frustumCulled = false; m.renderOrder = 6; m.name = 'neblina'; return m;
}

// Llamas: [{x,y,z,s,on}], on 0..1 se cambia en vivo con m.pon(i, on).
export function llamas(lista) {
  const n = lista.length, a = new Float32Array(n * 4), o = new Float32Array(n), g = new THREE.PlaneGeometry(1, 1.5); g.translate(0, 0.6, 0);
  lista.forEach((l, i) => { a.set([l.x, l.y, l.z, l.s], i * 4); o[i] = l.on ?? 1; });
  const ig = new THREE.InstancedBufferGeometry(); ig.index = g.index; ig.attributes.position = g.attributes.position; ig.attributes.uv = g.attributes.uv; ig.setAttribute('aC', new THREE.InstancedBufferAttribute(a, 4)); const on = new THREE.InstancedBufferAttribute(o, 1); ig.setAttribute('aO', on); ig.instanceCount = n;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTiempo },
    vertexShader: `attribute vec4 aC; attribute float aO; varying vec2 vU; varying float vS,vO; void main(){ vU=uv; vS=aC.x*3.+aC.z; vO=aO; vec3 r=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]); r=normalize(r); vec3 p=aC.xyz+(r*position.x+vec3(0,1,0)*position.y*(.4+.6*aO))*aC.w; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `varying vec2 vU; varying float vS,vO; uniform float uTiempo;
float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ vec2 u=vU; float t=uTiempo*1.9+vS; u.x+=(n(vec2(u.x*3.,u.y*2.6-t))-.5)*.5*u.y; float w=.30*(1.-u.y)*smoothstep(0.,.14,u.y)+.02; float d=abs(u.x-.5)/w; float f=smoothstep(1.,.1,d)*smoothstep(1.,.45,u.y+n(vec2(u.x*6.,u.y*4.-t*1.7))*.45); vec3 c=mix(vec3(2.2,.42,.05),vec3(4.2,2.3,.7),smoothstep(.35,.95,f)); gl_FragColor=vec4(c*f*vO,1.);
  #include <colorspace_fragment>
}`,
  });
  const m = new THREE.Mesh(ig, mat); m.frustumCulled = false; m.renderOrder = 7; m.pon = (i, v) => { if (o[i] !== v) { o[i] = v; on.needsUpdate = true; } }; m.name = 'llamas'; return m;
}

// Lámina de rótulos: cada uno se dibuja en un lienzo común y se pega como calcomanía.
export class Laminas {
  constructor(lado = 2048) {
    this.c = document.createElement('canvas'); this.c.width = this.c.height = lado; this.g = this.c.getContext('2d'); this.x = this.y = this.alto = 0; this.L = lado;
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.p = []; this.n = []; this.u = []; this.i = []; this.sitio = new Map();
  }
  hueco(w, h) { if (this.x + w > this.L) { this.x = 0; this.y += this.alto + 4; this.alto = 0; } if (this.y + h > this.L) { console.warn('lámina llena'); return null; } const r = [this.x, this.y]; this.x += w + 4; this.alto = Math.max(this.alto, h); return r; }
  dibuja(id, w, h, f) { if (this.sitio.has(id)) return this.sitio.get(id); const s = this.hueco(w, h); if (!s) return null; const g = this.g; g.save(); g.translate(...s); g.beginPath(); g.rect(0, 0, w, h); g.clip(); f(g, w, h); g.restore(); const uv = [s[0] / this.L, 1 - (s[1] + h) / this.L, (s[0] + w) / this.L, 1 - s[1] / this.L]; this.sitio.set(id, uv); return uv; }
  // Pega el dibujo centrado en x,y,z mirando a giro; suelo=true lo acuesta.
  pega(id, x, y, z, giro, w, h, { suelo = false, rot = 0 } = {}) {
    const uv = this.sitio.get(id); if (!uv) return; const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(suelo ? -P / 2 : 0, giro * P / 2, rot, 'YXZ')), new THREE.Vector3(1, 1, 1)), b = this.p.length / 3, v = new THREE.Vector3();
    for (const [a, c] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { v.set((a - 0.5) * w, (c - 0.5) * h, 0).applyMatrix4(M); this.p.push(v.x, v.y, v.z); v.set(0, 0, 1).transformDirection(M); this.n.push(v.x, v.y, v.z); this.u.push(a ? uv[2] : uv[0], c ? uv[3] : uv[1]); }
    this.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  cierra() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); this.tex.needsUpdate = true;
    const m = new THREE.Mesh(g, conLuz(new THREE.MeshStandardMaterial({ map: this.tex, transparent: true, depthWrite: false, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))); m.name = 'laminas'; m.renderOrder = 1; return m;
  }
}
export { SILO };
