/* Mundos Partidos: el fuego que rodea a cada uno. Se guarda un mapa de calor
   de la pantalla: cada cuadro el calor sube, se enfría con vetas de ruido y la
   silueta lo vuelve a encender. Después se corta en bandas planas de color.
   El mapa va anclado al mundo (plano z = 0), así que si la cámara se mueve la
   llama se queda atrás, como una estela. R = luchador 0, G = luchador 1. */
import * as THREE from "three";
import { texturaRuido, GLSL_RUIDO } from "./dibujos.js";
import { MASCARA } from "./personajes.js";

const VS = `varying vec2 p; void main(){ p=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
export class Aura {
  constructor(r) {
    this.r = r; const op = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.masc = new THREE.WebGLRenderTarget(4, 4, op); this.a = new THREE.WebGLRenderTarget(4, 4, op); this.b = new THREE.WebGLRenderTarget(4, 4, op);
    this.u = { uM: { value: null }, uP: { value: null }, uRuido: { value: texturaRuido() }, uInv: { value: new THREE.Matrix4() }, uPrev: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uDt: { value: .016 }, uT: { value: 0 }, uF: { value: new THREE.Vector2() }, uSube: { value: new THREE.Vector2(3, 3) }, uVP: { value: new THREE.Matrix4() } };
    this.paso = new THREE.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: `${GLSL_RUIDO} uniform sampler2D uM,uP; uniform mat4 uInv,uPrev,uVP; uniform vec3 uCam; uniform float uDt,uT; uniform vec2 uF,uSube; varying vec2 p;
      vec2 de(vec3 w,mat4 m){ vec4 q=m*vec4(w,1.); return q.xy/q.w*.5+.5; }
      void main(){ vec4 q=uInv*vec4(p*2.-1.,1.,1.); vec3 d=normalize(q.xyz/q.w-uCam); float s=-uCam.z/min(d.z,-.02); vec3 w=uCam+d*s;
        float n=fino(vec2(w.x*.15,w.y*.055-uT*.36)), n2=ruido(vec2(w.x*.16+uT*.05,w.y*.09-uT*.3)); vec2 v=vec2((n-.5)*4.4,1.); 
        vec2 a=de(w-vec3(v.x*uDt,uSube.x*(.6+n2*.9)*uDt,0.),uPrev), b=de(w-vec3(v.x*uDt,uSube.y*(.6+n2*.9)*uDt,0.),uPrev); float h0=texture2D(uP,a).r, h1=texture2D(uP,b).g; 
        if(a.x<0.||a.x>1.||a.y>1.||a.y<0.) h0=0.; if(b.x<0.||b.x>1.||b.y>1.||b.y<0.) h1=0.;
        float cut=(.3+5.6*pow(n,2.3)+1.3*n2*n2)*uDt; h0=max(0.,h0-cut); h1=max(0.,h1-cut);
        vec2 m=texture2D(uM,p).rg; vec2 g=vec2(0.); for(int i=0;i<8;i++){ float k=float(i)*.7854; vec2 o=vec2(cos(k),sin(k)); g=max(g,texture2D(uM,de(w+vec3(o*.075,0.),uVP)).rg); g=max(g,texture2D(uM,de(w+vec3(o*(.13+n*.09),0.),uVP)).rg*.8); }
        g=min(g,1.); gl_FragColor=vec4(max(h0,g.x*uF.x*(.9+.1*n)),max(h1,g.y*uF.y*(.9+.1*n)),m.r,m.g); }` });
    this.ud = { uH: { value: null }, uRuido: this.u.uRuido, c1: { value: [new THREE.Color(), new THREE.Color()] }, c2: { value: [new THREE.Color(), new THREE.Color()] }, c3: { value: [new THREE.Color(), new THREE.Color()] }, uF: this.u.uF, uPx: { value: new THREE.Vector2() } };
    const m = new THREE.ShaderMaterial({ uniforms: this.ud, transparent: true, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: `uniform sampler2D uH; uniform vec3 c1[2],c2[2],c3[2]; uniform vec2 uF,uPx; varying vec2 p;
      vec4 capa(float h,float borde,float m,vec3 a,vec3 b,vec3 c,float f){ float w=.02; float fu=smoothstep(.1,.1+w,h), de=smoothstep(.4,.4+w,h), cl=smoothstep(.7,.74,h); vec3 k=mix(b,a,de); k=mix(k,mix(a,c,.3),cl*.35); k=mix(k,c*1.25,borde*min(1.,f*1.3)); float al=max(fu*(.82+.18*de),borde*min(1.,f*1.3)); return vec4(k,al); }
      void main(){ vec4 h=texture2D(uH,p); vec2 bo=vec2(0.); for(int i=0;i<6;i++){ float k=float(i)*1.0472; bo+=texture2D(uH,p+vec2(cos(k),sin(k))*uPx).ba; } bo=smoothstep(.02,.3,bo/6.);
        vec4 a=capa(h.r,bo.x,h.b,c1[0],c2[0],c3[0],uF.x), b=capa(h.g,bo.y,h.a,c1[1],c2[1],c3[1],uF.y); vec4 z=h.r>h.g?a:b, y=h.r>h.g?b:a; vec3 k=mix(y.rgb,z.rgb,z.a); float al=max(z.a,y.a); if(al<.01) discard; gl_FragColor=vec4(k,al); }` });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); this.quad.frustumCulled = false; this.quad.renderOrder = 8;
    this.esc = new THREE.Scene(); this.fs = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.paso); this.fs.frustumCulled = false; this.esc.add(this.fs); this.co = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.prev = new THREE.Matrix4(); this.negro = new THREE.Color(0); this.t = 0;
  }
  tam(w, h) { for (const t of [this.masc, this.a, this.b]) t.setSize(Math.max(8, w | 0), Math.max(8, h | 0)); this.alto = h; }
  colores(i, c, k = 1) { const t = this.tmp || (this.tmp = new THREE.Color()); this.ud.c1.value[i].lerp(t.set(c[0]), k); this.ud.c2.value[i].lerp(t.set(c[1]), k); this.ud.c3.value[i].lerp(t.set(c[2]), k); }
  calcula(escena, cam, dt, f0, f1, s0, s1) {
    const r = this.r, u = this.u; this.t += dt; const capas = cam.layers.mask, fondo = escena.background; cam.layers.set(MASCARA);
    r.setRenderTarget(this.masc); r.setClearColor(this.negro, 0); r.clear(); r.render(escena, cam); cam.layers.mask = capas;
    const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.uInv.value.copy(vp).invert(); u.uVP.value.copy(vp); u.uPrev.value.copy(this.prev); u.uCam.value.copy(cam.position); u.uDt.value = Math.min(.05, dt); u.uT.value = this.t; u.uF.value.set(f0, f1); u.uSube.value.set(s0, s1); u.uM.value = this.masc.texture; u.uP.value = this.a.texture;
    r.setRenderTarget(this.b); r.render(this.esc, this.co); r.setRenderTarget(null); this.prev.copy(vp); const q = this.a; this.a = this.b; this.b = q; this.ud.uH.value = this.a.texture;
    const esc = this.alto / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z); this.ud.uPx.value.set(.028 * esc / this.a.width, .028 * esc / this.a.height);
  }
  limpia() { const r = this.r; for (const t of [this.a, this.b]) { r.setRenderTarget(t); r.setClearColor(this.negro, 0); r.clear(); } r.setRenderTarget(null); }
}
