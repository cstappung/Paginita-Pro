/* Mundos Partidos: el acabado. Resplandor, barrido radial, líneas de
   velocidad, teñido de toda la pantalla, destello y los cuadros de impacto
   en tinta (dos colores y rayos negros), como en el video. */
import * as THREE from "three";
import { texturaRuido, GLSL_RUIDO } from "./dibujos.js";
const VS = `varying vec2 p; void main(){ p=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }`;
export class Post {
  constructor(r, cal) {
    this.r = r; const op = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.rt = new THREE.WebGLRenderTarget(4, 4, { ...op, depthBuffer: true, samples: cal > 0 ? 4 : 0 }); this.n = cal > 1 ? 5 : 4; this.baj = []; this.sub = []; for (let i = 0; i < this.n; i++) { this.baj.push(new THREE.WebGLRenderTarget(4, 4, op)); this.sub.push(new THREE.WebGLRenderTarget(4, 4, op)); }
    const mk = (u, f) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: VS, fragmentShader: f });
    this.mB = mk({ t: { value: null }, px: { value: new THREE.Vector2() }, u: { value: 0 } }, `uniform sampler2D t; uniform vec2 px; uniform float u; varying vec2 p; vec3 g(vec2 o){ vec3 c=min(texture2D(t,p+o*px).rgb,vec3(6.)); if(u>.5){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(1.12,2.1,l)*.8; } return c; } void main(){ gl_FragColor=vec4((g(vec2(-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.)))*.25,1.); }`);
    this.mS = mk({ t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() } }, `uniform sampler2D t,b; uniform vec2 px; varying vec2 p; void main(){ vec3 c=vec3(0.); for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ float w=(i==0?2.:1.)*(j==0?2.:1.)/16.; c+=texture2D(t,p+vec2(float(i),float(j))*px).rgb*w; } gl_FragColor=vec4(texture2D(b,p).rgb*.8+c*.72,1.); }`);
    const C = () => ({ value: new THREE.Color() });
    this.u = { t: { value: null }, b: { value: null }, h: { value: null }, uRuido: { value: texturaRuido() }, asp: { value: 1.6 }, uT: { value: 0 }, cen: { value: new THREE.Vector2(.5, .5) }, radial: { value: 0 }, tinte: C(), tinteK: { value: 0 }, flash: { value: 0 }, flashC: C(), lin: { value: 0 }, linC: C(), imp: { value: 0 }, impA: C(), impB: C(), impS: { value: 0 }, vin: { value: .34 }, abe: { value: 0 }, osc: { value: 0 }, bl: { value: .5 } };
    this.mF = mk(this.u, `${GLSL_RUIDO} uniform sampler2D t,b,h; uniform float asp,uT,radial,tinteK,flash,lin,imp,impS,vin,abe,osc,bl; uniform vec2 cen; uniform vec3 tinte,flashC,linC,impA,impB; varying vec2 p;
      float az(float n){ return fract(sin(n*91.7+impS*13.1)*43758.5453); }
      float tinta(float a,float l,float n,float k){ float c=(a/6.28318+.5)*n; float i=floor(c), f=abs(fract(c)-.5); float r=az(i), q=.12+.5*az(i+40.); return step(q*(1.3-l*k),.0)+ (1.-smoothstep(0.,.02,f-(.5*smoothstep(q,q+.9,l)*(.35+r)))); }
      void main(){ vec2 v=(p-cen)*vec2(asp,1.); float l=length(v), an=atan(v.y,v.x); vec3 c=vec3(0.);
        if(radial>.002){ for(int i=0;i<9;i++){ float k=1.-radial*float(i)/8.*.22*smoothstep(.02,.5,l); c+=texture2D(t,cen+(p-cen)*k).rgb; } c/=9.; } else c=texture2D(t,p).rgb;
        if(abe>.001){ vec2 o=(p-.5)*abe*.03; c.r=texture2D(t,p+o).r; c.b=texture2D(t,p-o).b; }
        c=c*(1.-osc*.72); c+=texture2D(b,p).rgb*bl*.5;
        if(tinteK>.002){ float y=dot(c,vec3(.3,.55,.15)); vec3 d=mix(tinte*vec3(.16,.08,.3),tinte*1.25,smoothstep(0.,.5,y)); d=mix(d,vec3(1.25),smoothstep(.55,1.25,y)); c=mix(c,d,tinteK); }
        if(lin>.002){ float q=an/6.28318+.5; float f=fino(vec2(q*1.,floor(uT*18.)*.137)), g=fino(vec2(q*3.,floor(uT*18.)*.31)); float e=smoothstep(.62,.74,f*.6+g*.5)*smoothstep(.34,.85,l); c=mix(c,linC*1.15,e*lin*.85); }
        if(imp>.002){ float y=dot(texture2D(t,p).rgb,vec3(.33)); vec2 m=texture2D(h,p).ba; float s=smoothstep(.3,.6,max(m.x,m.y)); float f=step(.42,y*.9+.14); float ra=(an/6.28318+.5)*96.; float i=floor(ra), q=abs(fract(ra)-.5)*2.; float r0=.1+.42*az(i), an2=smoothstep(r0,r0+.75,l)*(.55+.6*az(i+9.)); float ray=1.-smoothstep(an2-.04,an2+.02,q); float luz=max(f*.0+1.,0.); luz*=1.-ray; luz*=mix(1.,f,.28*step(.18,l)); luz=mix(luz,step(.5,1.-f),s); vec3 k=mix(impB,impA,luz); k=mix(k,mix(vec3(0.),vec3(.95,.02,.08),step(.5,f)),s*step(.5,impS-floor(impS/2.)*2.)); c=mix(c,k,imp); }
        c=mix(c,flashC*1.2,clamp(flash*(1.-imp),0.,.9)); float vi=length((p-.5)*vec2(1.1,1.25)); c*=1.-vin*smoothstep(.36,.92,vi)*(1.-imp); 
        c=max(c,0.); float mx=max(c.r,max(c.g,c.b)); c=mix(c,vec3(min(mx,1.15)),smoothstep(1.,3.2,mx)*.75); c=min(c,1.); c=pow(c,vec3(.93)); float gr=texture2D(uRuido,p*vec2(asp,1.)*3.+fract(uT*7.3)).a; c+=(gr-.5)*.018;
        gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.); }`);
    this.esc = new THREE.Scene(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mB); this.q.frustumCulled = false; this.esc.add(this.q); this.co = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.impT = 0; this.cola = [];
  }
  tam(w, h) { this.rt.setSize(w, h); let a = w, b = h; for (let i = 0; i < this.n; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.baj[i].setSize(a, b); this.sub[i].setSize(a, b); } this.u.asp.value = w / h; }
  pasa(m, destino) { this.q.material = m; this.r.setRenderTarget(destino); this.r.render(this.esc, this.co); }
  /* Cuadros de impacto: [segundos, color claro, color oscuro, tinte de silueta] */
  impacto(lista, cen) { if (this.suave) { this.destello(.35, lista[0][1]); return; } this.cola = lista.map(x => x.slice()); if (cen) this.u.cen.value.copy(cen); this.u.impS.value = Math.floor(this.u.impS.value + 2) % 90 + 1; }
  destello(k, c) { const u = this.u; u.flash.value = Math.max(u.flash.value, this.suave ? k * .3 : k); if (c) u.flashC.value.set(c); }
  tinte(c, k, baja) { const u = this.u; if (k >= u.tinteK.value * .8) { u.tinte.value.set(c); u.tinteK.value = Math.max(u.tinteK.value, this.suave ? k * .6 : k); this.baja = baja || 3.2; } }
  anima(dt) {
    const u = this.u; u.uT.value = (u.uT.value + dt) % 600; u.flash.value *= Math.exp(-9 * dt); if (u.flash.value < .004) u.flash.value = 0; u.tinteK.value *= Math.exp(-(this.baja || 3.2) * dt); if (u.tinteK.value < .004) u.tinteK.value = 0; u.radial.value *= Math.exp(-6.5 * dt); u.abe.value *= Math.exp(-7 * dt);
    if (this.cola.length) { const c = this.cola[0]; u.imp.value = 1; u.impA.value.set(c[1]); u.impB.value.set(c[2]); if (c[3] !== this.ult) { u.impS.value += 1; this.ult = c[3]; } c[0] -= dt; if (c[0] <= 0) this.cola.shift(); } else { u.imp.value = 0; this.ult = null; }
  }
  saca(aura) {
    const B = this.baj, S = this.sub, px = (m, t) => m.uniforms.px.value.set(1 / t.width, 1 / t.height); let o = this.rt;
    for (let i = 0; i < this.n; i++) { this.mB.uniforms.t.value = o.texture; this.mB.uniforms.u.value = i ? 0 : 1; px(this.mB, o); this.pasa(this.mB, B[i]); o = B[i]; }
    let s = B[this.n - 1]; for (let i = this.n - 2; i >= 0; i--) { this.mS.uniforms.t.value = s.texture; this.mS.uniforms.b.value = B[i].texture; px(this.mS, s); this.pasa(this.mS, S[i]); s = S[i]; }
    this.u.t.value = this.rt.texture; this.u.b.value = s.texture; this.u.h.value = aura; this.pasa(this.mF, null);
  }
}
