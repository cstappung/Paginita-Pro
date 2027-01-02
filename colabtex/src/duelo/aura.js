/* Mundos Partidos: el fuego que rodea a cada uno. Se guarda un mapa de calor
   de la pantalla: cada cuadro el calor sube, se enfría con vetas de ruido y la
   silueta lo vuelve a encender. Después se corta en bandas planas de color.
   El mapa va anclado al mundo (plano z = 0) y cada llama viaja con su dueño:
   `uMov` es cuánto se movió en este cuadro, y el calor viejo se corre casi lo
   mismo. Lo poco que queda atrás es la cola de la llama. Sin eso, al embestir
   el fuego se quedaba solo en el lugar de donde salió. R = luchador 0, G = luchador 1. */
import * as THREE from "three";
import { texturaRuido, GLSL_RUIDO } from "./dibujos.js";
import { MASCARA } from "./personajes.js";

const VS = `varying vec2 p; void main(){ p=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
export class Aura {
  constructor(r) {
    this.r = r; const op = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.masc = new THREE.WebGLRenderTarget(4, 4, op); this.a = new THREE.WebGLRenderTarget(4, 4, op); this.b = new THREE.WebGLRenderTarget(4, 4, op);
    this.u = { uM: { value: null }, uP: { value: null }, uRuido: { value: texturaRuido() }, uInv: { value: new THREE.Matrix4() }, uPrev: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uDt: { value: .016 }, uT: { value: 0 }, uMov: { value: [new THREE.Vector2(), new THREE.Vector2()] }, uCen: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uF: { value: new THREE.Vector2() }, uSube: { value: new THREE.Vector2(3, 3) }, uVP: { value: new THREE.Matrix4() } };
    this.paso = new THREE.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: `${GLSL_RUIDO} uniform sampler2D uM,uP; uniform mat4 uInv,uPrev,uVP; uniform vec3 uCam; uniform float uDt,uT; uniform vec2 uF,uSube,uMov[2]; uniform vec4 uCen[2]; varying vec2 p;
      vec2 de(vec3 w,mat4 m){ vec4 q=m*vec4(w,1.); return q.xy/q.w*.5+.5; }
      /* uCen: x, y del medio del cuerpo, media altura, media anchura de la llama.
         Devuelve de dónde viene el calor de este punto y, en «cut», cuánto se enfría.
         El ruido se mira desde el cuerpo: las lenguas lo acompañan. */
      vec2 llama(int i,vec3 w,float sube,out float cut){ vec2 o=w.xy-uCen[i].xy; float al=uCen[i].z, an=uCen[i].w, k=float(i);
        float n=fino(vec2(o.x*.17+k*.37,o.y*.06-uT*.42)), n2=ruido(vec2(o.x*.21+uT*.05,o.y*.11-uT*.36)+k*.3);
        float lejos=smoothstep(an*.7,an*1.5,abs(o.x))+smoothstep(al*1.3,al*2.6,o.y)+smoothstep(al*.95,al*1.3,-o.y);
        cut=(.5+5.2*pow(n,2.1)+1.2*n2*n2+lejos*7.)*uDt; float junta=clamp(-o.x*(.7+1.2*smoothstep(0.,al*1.4,o.y)),-1.8,1.8);
        return vec2((n-.5)*3.2+junta,sube*(.55+n2*1.1))*uDt+uMov[i]; }
      void main(){ vec4 q=uInv*vec4(p*2.-1.,1.,1.); vec3 d=normalize(q.xyz/q.w-uCam); float s=-uCam.z/min(d.z,-.02); vec3 w=uCam+d*s;
        float c0,c1; vec2 a=de(w-vec3(llama(0,w,uSube.x,c0),0.),uPrev), b=de(w-vec3(llama(1,w,uSube.y,c1),0.),uPrev); float h0=texture2D(uP,a).r, h1=texture2D(uP,b).g;
        if(a.x<0.||a.x>1.||a.y>1.||a.y<0.) h0=0.; if(b.x<0.||b.x>1.||b.y>1.||b.y<0.) h1=0.;
        h0=max(0.,h0-c0); h1=max(0.,h1-c1);
        vec2 m=texture2D(uM,p).rg; vec2 g=m; float az=fino(w.xy*.3-vec2(0.,uT*.5)); for(int i=0;i<10;i++){ float k=float(i)*.62832; vec2 o=vec2(cos(k),sin(k)); g=max(g,texture2D(uM,de(w+vec3(o*.07,0.),uVP)).rg); g=max(g,texture2D(uM,de(w+vec3(o*(.1+az*.1),0.),uVP)).rg*.78); }
        g=min(g,1.); gl_FragColor=vec4(max(h0,g.x*uF.x*(.9+.1*az)),max(h1,g.y*uF.y*(.9+.1*az)),m.r,m.g); }` });
    this.ud = { uH: { value: null }, uRuido: this.u.uRuido, c1: { value: [new THREE.Color(), new THREE.Color()] }, c2: { value: [new THREE.Color(), new THREE.Color()] }, c3: { value: [new THREE.Color(), new THREE.Color()] }, uF: this.u.uF, uPx: { value: new THREE.Vector2() }, uTx: { value: new THREE.Vector2() }, uT: this.u.uT, uInv: this.u.uInv, uCam: this.u.uCam, uCen: this.u.uCen };
    const m = new THREE.ShaderMaterial({ uniforms: this.ud, transparent: true, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: `uniform sampler2D uH; uniform vec3 c1[2],c2[2],c3[2]; uniform vec2 uF,uPx,uTx; varying vec2 p;
      /* Bandas planas: afuera el color oscuro, luego el vivo, y junto al cuerpo casi blanco. «f» chica = llama baja, no transparente. */
      vec4 capa(float h,float borde,vec3 a,vec3 b,vec3 c,float f){ float w=max(fwidth(h)*.8,.01); float fu=smoothstep(.12-w,.12+w,h), de=smoothstep(.34-w,.34+w,h), cl=smoothstep(.6-w,.6+w,h), nu=smoothstep(.84-w,.84+w,h); vec3 k=mix(b,a,de); k=mix(k,mix(a,c,.38),cl); k=mix(k,mix(a,c,.8)*1.05,nu*.75); float e=borde*min(1.,f*1.3); k=mix(k,c*1.25,e); return vec4(k,max(fu*.94,e)); }
      uniform sampler2D uRuido; uniform float uT;
      float lee(vec2 q,int i){ vec4 t=texture2D(uH,q); return i==0?t.r:t.g; }
      float suave(vec2 q,int i){ vec2 o=uTx*.75; return (lee(q,i)*2.+lee(q+vec2(o.x,0.),i)+lee(q-vec2(o.x,0.),i)+lee(q+vec2(0.,o.y),i)+lee(q-vec2(0.,o.y),i))/6.; }
      uniform mat4 uInv; uniform vec3 uCam; uniform vec4 uCen[2];
      vec3 uCamW(vec2 q){ vec4 z=uInv*vec4(q*2.-1.,1.,1.); vec3 d=normalize(z.xyz/z.w-uCam); return uCam+d*(-uCam.z/min(d.z,-.02)); }
      float muerde(vec2 o,float h){ float n=texture2D(uRuido,vec2(o.x*.34,o.y*.1-uT*.62)).g, m=texture2D(uRuido,vec2(o.x*.8+.3,o.y*.2-uT*.95)).g; return (smoothstep(.35,.95,n)*.3+smoothstep(.4,1.,m)*.16)*(1.-smoothstep(.55,.95,h)); }
      void main(){ vec4 h=texture2D(uH,p); vec2 bo=vec2(0.); for(int i=0;i<8;i++){ float k=float(i)*.7854; bo+=texture2D(uH,p+vec2(cos(k),sin(k))*uPx).ba; } bo=smoothstep(.02,.3,bo/8.);
        /* muerde el borde con vetas que suben: lenguas filudas en vez de una nube */
        vec3 w=uCamW(p); float h0=suave(p,0), h1=suave(p,1); h0-=muerde(w.xy-uCen[0].xy,h0); h1-=muerde(w.xy-uCen[1].xy,h1);
        vec4 a=capa(h0,bo.x,c1[0],c2[0],c3[0],uF.x), b=capa(h1,bo.y,c1[1],c2[1],c3[1],uF.y); vec4 z=h0>h1?a:b, y=h0>h1?b:a; vec3 k=mix(y.rgb,z.rgb,z.a); float al=max(z.a,y.a); if(al<.01) discard; gl_FragColor=vec4(k,al); }` });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); this.quad.frustumCulled = false; this.quad.renderOrder = 8;
    this.esc = new THREE.Scene(); this.fs = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.paso); this.fs.frustumCulled = false; this.esc.add(this.fs); this.co = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.prev = new THREE.Matrix4(); this.negro = new THREE.Color(0); this.t = 0;
  }
  tam(w, h) { for (const t of [this.masc, this.a, this.b]) t.setSize(Math.max(8, w | 0), Math.max(8, h | 0)); this.alto = h; }
  colores(i, c, k = 1) { const t = this.tmp || (this.tmp = new THREE.Color()); this.ud.c1.value[i].lerp(t.set(c[0]), k); this.ud.c2.value[i].lerp(t.set(c[1]), k); this.ud.c3.value[i].lerp(t.set(c[2]), k); }
  calcula(escena, cam, dt, f0, f1, s0, s1, lugar) {
    /* lugar: [[x, y, media altura, media anchura, sigue], …]; «sigue» es cuánto de su movimiento copia la llama. */
    lugar.forEach((l, i) => { const c = this.u.uCen.value[i], m = this.u.uMov.value[i]; if (this.ya) m.set((l[0] - c.x) * l[4], (l[1] - c.y) * l[4]); else m.set(0, 0); c.set(l[0], l[1], l[2], l[3]); }); this.ya = true;
    const r = this.r, u = this.u; this.t += dt; const capas = cam.layers.mask, fondo = escena.background; cam.layers.set(MASCARA);
    r.setRenderTarget(this.masc); r.setClearColor(this.negro, 0); r.clear(); r.render(escena, cam); cam.layers.mask = capas;
    const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.uInv.value.copy(vp).invert(); u.uVP.value.copy(vp); u.uPrev.value.copy(this.prev); u.uCam.value.copy(cam.position); u.uDt.value = Math.min(.05, dt); u.uT.value = this.t; u.uF.value.set(f0, f1); u.uSube.value.set(s0, s1); u.uM.value = this.masc.texture; u.uP.value = this.a.texture;
    r.setRenderTarget(this.b); r.render(this.esc, this.co); r.setRenderTarget(null); this.prev.copy(vp); const q = this.a; this.a = this.b; this.b = q; this.ud.uH.value = this.a.texture;
    const esc = this.alto / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z); this.ud.uTx.value.set(1 / this.a.width, 1 / this.a.height); this.ud.uPx.value.set(.028 * esc / this.a.width, .028 * esc / this.a.height);
  }
  limpia() { const r = this.r; for (const t of [this.a, this.b]) { r.setRenderTarget(t); r.setClearColor(this.negro, 0); r.clear(); } r.setRenderTarget(null); }
}
