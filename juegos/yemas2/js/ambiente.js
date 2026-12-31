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
float h3(vec3 p){ p=fract(p*.3183099+vec3(.71,.113,.419)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float s=0.,a=.5; for(int k=0;k<5;k++){ s+=a*n(p); p=mat2(.8,.6,-.6,.8)*p*2.07+3.1; a*=.5; } return s; }
// Una capa de estrellas repartida pareja por toda la esfera.
vec3 estrellas(vec3 d,float N,float raras,float r){ vec3 q=d*N,i=floor(q),f=fract(q)-.5-(vec3(h3(i+3.),h3(i+5.),h3(i+9.))-.5)*.5; float k=h3(i); if(k<raras) return vec3(0.);
  float t=.75+.25*sin(uTiempo*(1.5+4.*h3(i+1.))+k*90.),v=smoothstep(r,0.,length(f))*(.35+.65*h3(i+7.))*t; return v*mix(vec3(1.,.78,.58),vec3(.66,.8,1.),h3(i+2.)); }
// Cerros en el horizonte: alto de la cresta para un rumbo, con dientes de bosque.
float cresta(vec2 r,float k,float s,float bosque){ float a=fb(r*k+s)*.8+.2*n(r*k*3.7+s); float t=atan(r.x,r.y)*bosque,c=floor(t),pi=abs(fract(t)-.5)*2.; return a+(1.-pi)*(.35+.65*h(vec2(c,s)))*.13; }
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.),noche=1.-uAlba; vec2 ru=normalize(d.xz+1e-5);
  float ciudad=pow(max(dot(ru,normalize(vec2(.55,.84))),0.),6.);
  vec3 c=mix(vec3(.060,.082,.108),vec3(.008,.015,.038),pow(y,.40)); c+=vec3(.105,.056,.022)*ciudad*exp(-y*7.);
  vec3 sol=normalize(vec3(-.3,.13,-1.)); float ds=max(dot(d,sol),0.);
  vec3 al=mix(vec3(1.2,.55,.26),vec3(.13,.24,.47),pow(y,.40)); al=mix(al,vec3(.62,.30,.36),.45*exp(-pow((y-.2)*6.,2.))); al+=vec3(1.6,.75,.28)*pow(ds,9.)+vec3(6.,3.6,1.6)*smoothstep(.9988,.9993,ds); c=mix(c,al,uAlba);
  // Vía Láctea y tres tamaños de estrellas.
  vec3 pl=normalize(vec3(.62,.38,.69)); float ba=dot(d,pl),vl=exp(-ba*ba*22.); vec2 qb=vec2(dot(d,normalize(cross(pl,vec3(0,1,0)))),ba)*3.;
  float po=fb(qb*2.2+7.),ve=smoothstep(.05,.3,y)*noche; c+=vl*(.35+po)*vec3(.030,.036,.056)*ve; c-=vl*smoothstep(.5,.75,fb(qb*3.1+1.7))*c*.45*ve;
  float m=dot(d,uLuna),cerca=smoothstep(.93,.6,m); vec3 es=estrellas(d,150.,.965-.05*vl,.30)*.5+estrellas(d,82.,.982,.24)*1.1+estrellas(d,40.,.992,.15)*2.6;
  // Una fugaz cada tanto.
  float tf=uTiempo*.07,nf=floor(tf),ff=fract(tf)*9.; if(ff<1.){ vec3 a=normalize(vec3(h(vec2(nf,1.))-.5,.35+.4*h(vec2(nf,2.)),h(vec2(nf,3.))-.5)),di=normalize(cross(a,vec3(h(vec2(nf,4.))-.5,1.,.3))); float al2=dot(d-a,di)-ff*.5+.25,an=length((d-a)-di*dot(d-a,di)); es+=vec3(1.2,1.3,1.5)*smoothstep(.0016,.0,an)*smoothstep(-.16,0.,al2)*step(al2,0.)*(1.-ff); }
  // Nubes: la densidad mirando hacia la luna dice qué bordes brillan.
  vec2 q=d.xz/(y+.13),vi=uTiempo*vec2(.008,.004),hl=uLuna.xz-d.xz; float nu=fb(q*.95+vi),nl=fb(q*.95+vi+normalize(hl+1e-4)*.22); float cu=smoothstep(.47,.80,nu),fino=smoothstep(.36,.62,fb(q*2.3-vi*1.7+9.))*.22;
  c+=es*ve*(1.-min(1.,cu*1.3+fino))*(.25+.75*cerca);
  // La luna, con sus mares y su contorno redondo.
  vec3 ex=normalize(cross(vec3(0,1,0),uLuna)),ey=cross(uLuna,ex); vec2 lu=vec2(dot(d,ex),dot(d,ey))/.047; float rl=length(lu),dis=smoothstep(1.,.965,rl)*step(0.,m);
  float zl=sqrt(max(0.,1.-rl*rl)),mar=fb(lu*1.35+4.3),cr=0.; for(int k=0;k<7;k++){ float kk=float(k); vec2 ce=(vec2(h(vec2(kk,11.)),h(vec2(kk,12.)))-.5)*1.4; float rr=.06+.13*h(vec2(kk,13.)),dd=length(lu-ce)/rr; cr+=smoothstep(1.25,1.,dd)*smoothstep(.72,1.,dd)*.16-smoothstep(.95,.3,dd)*.08; }
  vec3 luna=vec3(1.55,1.48,1.30)*(.80-.42*smoothstep(.42,.66,mar)+cr)*(.55+.45*zl); c=mix(c,luna,dis*noche);
  c+=(vec3(.20,.235,.30)*pow(max(m,0.),220.)+vec3(.085,.105,.145)*pow(max(m,0.),38.)+vec3(.022,.030,.048)*pow(max(m,0.),5.))*noche*(1.-dis);
  float borde=clamp((nu-nl)*3.2+.35,0.,1.),lz=pow(max(m,0.),5.);
  vec3 cn=vec3(.013,.018,.028)+vec3(.05,.062,.085)*borde*(.35+lz)+vec3(.30,.33,.38)*pow(max(m,0.),24.)*(.4+borde)+vec3(.05,.026,.012)*ciudad*exp(-y*5.);
  vec3 cd=mix(vec3(.42,.24,.30),vec3(1.5,.72,.36),clamp(borde*.8+pow(ds,3.)*.6,0.,1.)); cn=mix(cn,cd,uAlba); float ho=smoothstep(.02,.16,y); c=mix(c,cn,clamp(cu*.88+fino,0.,.94)*ho);
  // Tres filas de cerros, cada una más oscura que la de atrás, y bruma en las faldas.
  float e=d.y/max(length(d.xz),1e-3); vec3 fr=mix(vec3(.058,.076,.100),vec3(.95,.50,.34),uAlba);
  float a1=.09+.15*cresta(ru,1.7,3.,0.),a2=.050+.125*cresta(ru,2.6,17.,64.),a3=.015+.115*cresta(ru,4.1,31.,37.);
  c=mix(c,mix(vec3(.024,.033,.047),vec3(.46,.29,.32),uAlba),smoothstep(.0035,-.001,e-a1)); c=mix(c,fr,.55*smoothstep(a1,a1*.25,e)*step(e,a1));
  c=mix(c,mix(vec3(.0085,.0125,.019),vec3(.20,.13,.16),uAlba),smoothstep(.0025,-.0005,e-a2)); c=mix(c,fr*.62,.5*smoothstep(a2,a2*.2,e)*step(e,a2));
  // Ventanas prendidas de otras granjas, en las faldas.
  { float t=atan(ru.x,ru.y)*46.,cc=floor(t); if(h(vec2(cc,71.))>.86){ vec2 pv=vec2(fract(t)-.5,(e-a2*(.45+.3*h(vec2(cc,72.))))*46.); c+=vec3(1.1,.62,.24)*noche*(smoothstep(.10,.03,length(pv))+.10*smoothstep(.5,0.,length(pv)))*step(a3,e); } }
  c=mix(c,mix(vec3(.0035,.0052,.0080),vec3(.060,.045,.055),uAlba),smoothstep(.002,-.0005,e-a3));
  gl_FragColor=vec4(max(c,vec3(0.)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), mat); m.frustumCulled = false; m.renderOrder = -10; m.name = 'cielo'; return m;
}

// Una bandada que da vueltas sobre el silo; con el sol se levanta más alto.
export function bandada(cuantos = 16) {
  const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(cuantos * 4), R = dado(41);
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .34, .09, 0, 0, 0, 0, -.3, -.09, 0, 0, .09, 0, .1, .72, 0, -.06, .07, 0, -.13, -.09, 0, .1, -.72, 0, -.06, -.07, 0, -.13], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 7, 9, 8]);
  for (let i = 0; i < cuantos; i++) a.set([R() * P * 2, 9 + R() * 17, 15 + R() * 8, .7 + R() * .6], i * 4); g.setAttribute('aV', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = cuantos;
  const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uTiempo, uAlba: uniLuz.uAlba },
    vertexShader: `attribute vec4 aV; uniform float uTiempo,uAlba; varying float vL; void main(){ float t=uTiempo*(.16+.05*aV.w)+aV.x*3.; vec3 c=vec3(${SILO.x.toFixed(1)}+cos(t)*aV.y,aV.z+sin(uTiempo*.31+aV.x)*1.6+uAlba*7.,${SILO.z.toFixed(1)}+sin(t)*aV.y); float r=-t; float al=sin(uTiempo*(6.+aV.w*2.)+aV.x*9.)*smoothstep(-.35,.35,sin(uTiempo*.5+aV.x*5.));
  vec3 p=position*1.15; p.y+=abs(position.x)*(al*.75+.18); float s=sin(r),k=cos(r); p.xy=mat2(cos(.32),sin(.32),-sin(.32),cos(.32))*p.xy; vL=length(c-cameraPosition); gl_Position=projectionMatrix*viewMatrix*vec4(c+vec3(p.x*k+p.z*s,p.y,-p.x*s+p.z*k),1.); }`,
    fragmentShader: `uniform float uAlba; varying float vL; void main(){ gl_FragColor=vec4(mix(vec3(.004,.005,.008),vec3(.03,.02,.025),uAlba),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.name = 'bandada'; return m;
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
void main(){ float f=abs(dot(vN/max(length(vN),1e-4),vV/max(length(vV),1e-4))); f=pow(max(f,1e-4),2.2); float c=smoothstep(0.,.05,vA)*pow(max(1.-vA,0.),1.5); float d=length(vV);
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
  hueco(w, h, id) { if (this.x + w > this.L) { this.x = 0; this.y += this.alto + 4; this.alto = 0; } if (this.y + h > this.L) { console.warn('lámina llena', id); return null; } const r = [this.x, this.y]; this.x += w + 4; this.alto = Math.max(this.alto, h); return r; }
  dibuja(id, w, h, f) { if (this.sitio.has(id)) return this.sitio.get(id); const s = this.hueco(w, h, id); if (!s) return null; const g = this.g; g.save(); g.translate(...s); g.beginPath(); g.rect(0, 0, w, h); g.clip(); f(g, w, h); g.restore(); const uv = [s[0] / this.L, 1 - (s[1] + h) / this.L, (s[0] + w) / this.L, 1 - s[1] / this.L]; this.sitio.set(id, uv); return uv; }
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
