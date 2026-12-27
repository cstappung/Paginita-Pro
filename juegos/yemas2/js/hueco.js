// Lo que se saca de la profundidad del cuadro ya pintado: la sombra de los
// rincones y lo que se refleja en el piso mojado. Los materiales dejan en el
// alfa cuánto espejo es cada punto (1 = nada); ver balneario/fotos.js.
import * as THREE from 'three';

const VERT = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const COMUN = `precision highp float; varying vec2 vUv; uniform sampler2D tProf; uniform mat4 uInv, uPV, uProy; uniform vec3 uOjo; uniform vec2 uPx; uniform float uT;
float prof(vec2 u){ return texture2D(tProf,u).r; }
vec3 lugar(vec2 u,float d){ vec4 p=uInv*vec4(vec3(u,d)*2.-1.,1.); return p.xyz/p.w; }
float azar(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }`;
const SOMBRA = `${COMUN}
void main(){ float d=prof(vUv); if(d>.99995){ gl_FragColor=vec4(1.); return; } vec3 p=lugar(vUv,d); float L=length(p-uOjo); if(L>45.){ gl_FragColor=vec4(1.); return; }
 vec2 e=uPx; vec3 a=lugar(vUv+vec2(e.x,0.),prof(vUv+vec2(e.x,0.)))-p,a2=p-lugar(vUv-vec2(e.x,0.),prof(vUv-vec2(e.x,0.))),b=lugar(vUv+vec2(0.,e.y),prof(vUv+vec2(0.,e.y)))-p,b2=p-lugar(vUv-vec2(0.,e.y),prof(vUv-vec2(0.,e.y)));
 vec3 N=normalize(cross(dot(a,a)<dot(a2,a2)?a:a2,dot(b,b)<dot(b2,b2)?b:b2)); float g=azar(gl_FragCoord.xy)*6.283,s=0.; float R=.75;
 for(int k=0;k<MUESTRAS;k++){ float f=(float(k)+.5)/float(MUESTRAS),t=g+float(k)*2.399; float z=1.-f; vec3 h=vec3(cos(t)*sqrt(1.-z*z),sin(t)*sqrt(1.-z*z),z); vec3 T=normalize(abs(N.y)<.9?cross(N,vec3(0,1,0)):cross(N,vec3(1,0,0))),B=cross(N,T); vec3 q=p+(T*h.x+B*h.y+N*h.z)*R*mix(.12,1.,f*f+.1)+N*.02*(1.+L*.15);
  vec4 c=uPV*vec4(q,1.); vec2 u=c.xy/c.w*.5+.5; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) continue; vec3 r=lugar(u,prof(u)); float dq=length(q-uOjo)-length(r-uOjo); s+=step(.015+L*.002,dq)*smoothstep(R*1.6,R*.4,dq); }
 gl_FragColor=vec4(mix(1.-s/float(MUESTRAS),1.,smoothstep(25.,45.,L))); }`;
const MEZCLA = `${COMUN} uniform sampler2D tCuadro,tSombra; uniform float uRayo;
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(azar(i),azar(i+vec2(1,0)),f.x),mix(azar(i+vec2(0,1)),azar(i+vec2(1,1)),f.x),f.y); }
void main(){ float d=prof(vUv); vec4 c=texture2D(tCuadro,vUv); float ao=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) ao+=texture2D(tSombra,vUv+vec2(float(x),float(y))*uPx*2.2).r; ao=ao/9.; ao=mix(1.,ao*ao,.72);
 float m=clamp(1.-c.a,0.,1.); vec3 R=vec3(0.); float k=0.;
 if(m>.02&&d<.99995){ vec3 p=lugar(vUv,d),V=normalize(p-uOjo); float L=length(p-uOjo); vec2 w=(vec2(n2(p.xz*5.+uT*1.3),n2(p.xz*5.+9.-uT*1.1))-.5)*.030+(vec2(n2(p.xz*17.),n2(p.xz*17.+5.))-.5)*.012; vec3 N=normalize(vec3(w.x,1.,w.y)),D=reflect(V,N); float F=.06+.94*pow(1.-max(dot(-V,N),0.),4.);
  float paso=.16+L*.03,j=azar(gl_FragCoord.xy+uT); vec3 q=p+vec3(0.,.03,0.); float t=paso*(.4+j); vec2 u; bool da=false; for(int i=0;i<PASOS;i++){ q=p+D*t; vec4 e=uPV*vec4(q,1.); if(e.w<=0.) break; u=e.xy/e.w*.5+.5; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.) break; float dd=prof(u); if(dd>=.99995){ t+=paso; paso*=1.16; continue; } float dif=length(q-uOjo)-length(lugar(u,dd)-uOjo); if(dif>0.&&dif<paso*2.2+.25){ da=true; break; } t+=paso; paso*=1.16; }
  if(da){ float a=t-paso,b=t; for(int i=0;i<5;i++){ float h=(a+b)*.5; vec4 e=uPV*vec4(p+D*h,1.); vec2 z=e.xy/e.w*.5+.5; if(length(p+D*h-uOjo)>length(lugar(z,prof(z))-uOjo)){ b=h; u=z; } else a=h; } vec2 bo=smoothstep(vec2(0.),vec2(.12),u)*smoothstep(vec2(1.),vec2(.88),u); R=min(texture2D(tCuadro,u).rgb,vec3(9.)); k=bo.x*bo.y; }
  k*=m*min(1.,F*1.9+.16); }
 gl_FragColor=vec4(R*k, ao*(1.-k*.75)); }`;

export class Hueco {
  constructor(renderer, rt, calidad) {
    this.r = renderer; this.rt = rt; const t = rt.depthTexture = new THREE.DepthTexture(4, 4); t.type = THREE.UnsignedIntType; t.minFilter = t.magFilter = THREE.NearestFilter;
    this.sombra = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, format: THREE.RedFormat, type: THREE.UnsignedByteType });
    const u = this.u = { tProf: { value: t }, uInv: { value: new THREE.Matrix4() }, uPV: { value: new THREE.Matrix4() }, uProy: { value: new THREE.Matrix4() }, uOjo: { value: new THREE.Vector3() }, uPx: { value: new THREE.Vector2() }, uT: { value: 0 }, tCuadro: { value: rt.texture }, tSombra: { value: this.sombra.texture } };
    const alta = calidad === 'alta', mat = (f, mas) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false, defines: { MUESTRAS: alta ? 14 : 8, PASOS: alta ? 26 : 16 }, ...mas });
    this.mS = mat(SOMBRA); this.mM = mat(MEZCLA, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
    this.hoja = new THREE.Mesh(g, this.mS); this.hoja.frustumCulled = false; this.cam = new THREE.Camera();
  }
  mide(W, H) { this.sombra.setSize(W >> 1, H >> 1); this.u.uPx.value.set(1 / W, 1 / H); }
  // Se pinta encima del mismo cuadro, multiplicando: así el arma, que va después, no pierde el suavizado.
  pinta(camara, dt) {
    const u = this.u; u.uPV.value.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); u.uInv.value.copy(u.uPV.value).invert(); u.uOjo.value.setFromMatrixPosition(camara.matrixWorld); u.uT.value += dt;
    this.hoja.material = this.mS; this.r.setRenderTarget(this.sombra); this.r.render(this.hoja, this.cam); this.hoja.material = this.mM; this.r.setRenderTarget(this.rt); this.r.render(this.hoja, this.cam);
  }
}
