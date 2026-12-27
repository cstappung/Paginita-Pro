// Pinta un cuadro: el mundo, encima el arma en la mano, el resplandor de las
// luces y el acabado de película (tono, viñeta, grano, daño).
//
// En «baja» se dibuja directo a la pantalla, sin nada de lo anterior.
import * as THREE from 'three';
import { ID } from './mapa.js';
import { Hueco } from './hueco.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const FINAL = /* glsl */`
precision highp float;
uniform sampler2D tCuadro; uniform vec2 uPx; uniform float uT, uExpo, uDano, uCaido, uAlbaF, uFlash, uGrano, uMira, uAspecto, uTinta;
uniform vec3 uTinte;
varying vec2 vUv;
vec3 ajuste(vec3 v){ vec3 a=v*(v+0.0245786)-0.000090537; vec3 b=v*(0.983729*v+0.4329510)+0.238081; return a/b; }
vec3 aces(vec3 c){
  const mat3 E=mat3(vec3(0.59719,0.07600,0.02840),vec3(0.35458,0.90834,0.13383),vec3(0.04823,0.01566,0.83777));
  const mat3 S=mat3(vec3(1.60475,-0.10208,-0.00327),vec3(-0.53108,1.10813,-0.07276),vec3(-0.07367,-0.00605,1.07602));
  c*=uExpo/0.6; return clamp(S*ajuste(E*c),0.0,1.0);
}
float azar(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){
  vec2 c=vUv-.5; float r2=dot(c,c);
  float ab=(.0012+uDano*.007+uCaido*.004)*r2*4.;
  vec3 k;
  k.r=texture2D(tCuadro,vUv-c*ab).r; k.g=texture2D(tCuadro,vUv).g; k.b=texture2D(tCuadro,vUv+c*ab).b;
  // Un poco de nitidez, que el suavizado se come el grano de los materiales.
  vec3 v=(texture2D(tCuadro,vUv+vec2(uPx.x,0.)).rgb+texture2D(tCuadro,vUv-vec2(uPx.x,0.)).rgb+texture2D(tCuadro,vUv+vec2(0.,uPx.y)).rgb+texture2D(tCuadro,vUv-vec2(0.,uPx.y)).rgb)*.25;
  k=max(vec3(0.),k+clamp(k-v,-.12,.12)*.35);
  k=aces(k);
  // Etalonaje: sombras hacia el azul verdoso, luces hacia el ámbar.
  float l=dot(k,vec3(.2126,.7152,.0722));
  k=mix(k,k*vec3(.90,1.0,1.10),(1.-smoothstep(0.,.45,l))*.55*(1.-uAlbaF));
  k=mix(k,k*vec3(1.05,1.0,.93),smoothstep(.35,.9,l)*.6);
  k=mix(vec3(l),k,mix(1.06,.22,uCaido));
  k*=1.-smoothstep(.12,.62,r2)*(.55+uCaido*.4);
  float borde=smoothstep(.12,.46,r2);
  k=mix(k,vec3(.42,.02,.01)*(.25+l),borde*clamp(uDano,0.,1.)*.85);
  k=mix(k,k*uTinte,borde*.6);
  k=mix(k,vec3(1.),uFlash);
  // La tinta del pulpo: chorros negros que resbalan por la vista.
  if(uTinta>0.){ vec2 q=c*vec2(uAspecto,1.)*3.; float s=0.; q+=.05*vec2(sin(q.y*3.1+1.),sin(q.x*2.7));
    for(int j=0;j<8;j++){ float w=float(j); vec2 p=(vec2(azar(vec2(w,1.7)),azar(vec2(w,4.1)))-.5)*vec2(4.4,2.5),e=q-p; float r=(.16+.34*azar(vec2(w,2.9)))*sqrt(uTinta),a=atan(e.y,e.x),cae=(1.-uTinta)*(.6+1.6*azar(vec2(w,8.3)));
      float m=length(e)-r*(1.+.07*sin(a*3.+w*2.)+.05*sin(a*5.-w)); // la mancha
      float x=abs(e.x-r*.25*sin(w*5.)),y=clamp(-e.y,0.,r+cae); m=min(m,length(vec2(x,-e.y-y))-r*mix(.34,.12,y/(r+cae))); // y el chorro que cae
      s+=smoothstep(.05,-.05,m)+.35*smoothstep(.02,-.16,m); }
    float b=smoothstep(.55,.95,s)*(1.-smoothstep(.95,1.25,s)); k=mix(k,vec3(.0022,.0014,.0048)+vec3(.010,.009,.018)*b,smoothstep(0.,.9,s)*.97); }
  k=mix(k*12.92,1.055*pow(max(k,vec3(1e-5)),vec3(1./2.4))-.055,step(vec3(.0031308),k));
  k+=(azar(gl_FragCoord.xy+fract(uT)*vec2(311.,173.))-.5)*uGrano;
  // Mira telescópica.
  if(uMira>0.){ vec2 m=c*vec2(uAspecto,1.); float d=length(m);
    float cruz=min(abs(m.x),abs(m.y)); float fino=1.-smoothstep(.0006,.0014,cruz);
    float grueso=(1.-smoothstep(.0026,.0034,cruz))*step(.2,max(abs(m.x),abs(m.y)));
    k=mix(k,vec3(.02),max(fino*.85,grueso)*uMira);
    k=mix(k,vec3(.9,.12,.05),(1.-smoothstep(.0016,.0026,d))*uMira);
    k*=1.-smoothstep(.415,.43,d)*uMira; k*=1.-smoothstep(.3,.43,d)*.55*uMira; }
  gl_FragColor=vec4(k,1.);
}`;

export class Pintor {
  constructor(renderer, calidad) {
    this.r = renderer; this.calidad = calidad;
    this.directo = calidad === 'baja';
    this.escala = 1;
    this.fino = { dano: 0, caido: 0, alba: 0, flash: 0, mira: 0, tinta: 0, tinte: new THREE.Color(1, 1, 1) };
    renderer.autoClear = false;
    if (this.directo) return;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: calidad === 'alta' ? 4 : 2, stencilBuffer: false });
    if (ID !== 'nidal') this.hueco = new Hueco(renderer, this.rt, calidad); // sombra de rincones y espejos de agua
    this.brillo = new UnrealBloomPass(new THREE.Vector2(256, 256), calidad === 'alta' ? .42 : .36, .55, .92);
    // Un solo píxel inválido (NaN) se reparte con el desenfoque y deja la pantalla
    // en negro: el filtro de brillos lo descarta antes.
    const alto = this.brillo.materialHighPassFilter;
    const lee = 'texture2D( tDiffuse, vUv )', con = 'limpio( texture2D( tDiffuse, vUv ) )';
    alto.fragmentShader = alto.fragmentShader.replace(lee, con).replace('void main()', 'vec4 limpio(vec4 c){ return c.r+c.g+c.b < 4e4 && c.r+c.g+c.b >= 0. ? c : vec4(0.); }\nvoid main()');
    this.mat = new THREE.ShaderMaterial({
      uniforms: {
        tCuadro: { value: this.rt.texture }, uPx: { value: new THREE.Vector2() }, uT: { value: 0 }, uExpo: { value: ID === 'nidal' ? 1 : 1.32 },
        uDano: { value: 0 }, uCaido: { value: 0 }, uAlbaF: { value: 0 }, uFlash: { value: 0 }, uGrano: { value: .035 },
        uMira: { value: 0 }, uAspecto: { value: 1 }, uTinta: { value: 0 }, uTinte: { value: this.fino.tinte },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: FINAL, depthTest: false, depthWrite: false, toneMapped: false,
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
    this.hoja = new THREE.Mesh(g, this.mat); this.hoja.frustumCulled = false;
    this.cam = new THREE.Camera();
  }

  mide(w, h, dpr) {
    this.w = w; this.h = h; this.dpr = dpr;
    const tope = this.calidad === 'alta' ? 1.5 : this.calidad === 'media' ? 1.15 : 1;
    const px = Math.min(dpr, tope) * this.escala;
    this.r.setPixelRatio(px); this.r.setSize(w, h, false);
    if (this.directo) return;
    const W = Math.max(2, Math.round(w * px)), H = Math.max(2, Math.round(h * px));
    this.rt.setSize(W, H); this.hueco?.mide(W, H); this.brillo.setSize(W, H);
    this.mat.uniforms.uPx.value.set(1 / W, 1 / H); this.mat.uniforms.uAspecto.value = w / h;
  }

  // Si el computador no da, baja la resolución antes que los cuadros.
  cuida(dt) {
    this.sum = (this.sum || 0) + dt; this.n = (this.n || 0) + 1;
    if (this.sum < 2) return;
    const fps = this.n / this.sum; this.sum = this.n = 0;
    let e = this.escala;
    if (fps < 42 && e > .55) e = Math.max(.55, e - .12); else if (fps > 58 && e < 1 && (this.sube = (this.sube || 0) + 1) > 4) { e = Math.min(1, e + .06); this.sube = 0; }
    if (e !== this.escala) { this.escala = e; this.mide(this.w, this.h, this.dpr); }
  }

  pinta(mundo, camara, arma, camaraArma, dt) {
    const r = this.r, f = this.fino;
    if (this.directo) {
      r.setRenderTarget(null); r.clear(); r.render(mundo, camara);
      if (arma) { r.clearDepth(); r.render(arma, camaraArma); }
      return;
    }
    const u = this.mat.uniforms;
    r.setRenderTarget(this.rt); r.clear(); r.render(mundo, camara);
    const calls = r.info.render.calls, tri = r.info.render.triangles;
    this.hueco?.pinta(camara, dt);
    if (arma) { r.setRenderTarget(this.rt); r.clearDepth(); r.render(arma, camaraArma); }
    this.info = { calls: calls + r.info.render.calls, tri: tri + r.info.render.triangles };
    this.brillo.render(r, null, this.rt, dt, false);
    u.uT.value += dt; u.uDano.value = f.dano; u.uCaido.value = f.caido; u.uAlbaF.value = f.alba; u.uFlash.value = f.flash; u.uMira.value = f.mira; u.uTinta.value = f.tinta;
    r.setRenderTarget(null); r.render(this.hoja, this.cam);
  }
}
