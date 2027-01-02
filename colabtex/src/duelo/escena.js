/* Mundos Partidos: los tres lugares. Ronda 1, la feria y el casino, con el
   piso partido; ronda 2, las islas; ronda 3, el espacio. Todo es geometría
   hecha aquí, junta en pocas mallas, con dos tonos y niebla de color. */
import * as THREE from "three";
import { LUCES, globoMat } from "./personajes.js";
import { texturaCartas, texturaRuido, GLSL_RUIDO } from "./dibujos.js";

const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
const azar = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export const LUGARES = {
  feria: { arriba: "#150845", medio: "#3c1380", abajo: "#9c2490", nube: "#e84cb4", nube2: "#7a2498", luna: [.06, .27, -1], lunaR: .15, lunaC: "#fff2c9", niebla: "#6a2290", nd: [16, 60], sombra: "#6a3fa8", cant: .52 },
  islas: { arriba: "#3a1470", medio: "#a63c94", abajo: "#ffb27a", nube: "#ffb48c", nube2: "#c8569a", luna: [-.5, .42, -1], lunaR: .07, lunaC: "#fff6dc", niebla: "#d8688c", nd: [20, 75], sombra: "#8a3f98", cant: .6 },
  espacio: { arriba: "#0a0838", medio: "#2a1478", abajo: "#7a1fa8", nube: "#a82fd0", nube2: "#4a1a9c", luna: [.6, .6, -1], lunaR: .045, lunaC: "#d6f2ff", niebla: "#3a1a86", nd: [26, 95], sombra: "#4a3ab8", cant: .5, estrellas: 1 }
};

/* Junta geometrías con color por vértice: una sola llamada de dibujo. */
class Lote {
  constructor() { this.p = []; this.n = []; this.c = []; this.e = []; }
  pon(g, color, m, brillo = 0) {
    const q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, n = q.attributes.normal, C = new THREE.Color(), v = V(), N = new THREE.Matrix3(); if (m) N.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i); if (m) v.applyMatrix3(N).normalize(); this.n.push(v.x, v.y, v.z); C.set(typeof color === "function" ? color(Math.floor(i / 3), p, i) : color); this.c.push(C.r, C.g, C.b); this.e.push(brillo); }
    return this;
  }
  malla(mat) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute("brillo", new THREE.Float32BufferAttribute(this.e, 1)); return new THREE.Mesh(g, mat); }
}
const M = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1, sy, sz) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(s, sy == null ? s : sy, sz == null ? s : sz));

export class Escena {
  constructor(escena, calidad) {
    this.escena = escena; this.cal = calidad; this.t = 0;
    this.u = { uRuido: { value: texturaRuido() }, uT: { value: 0 }, uNiebla: { value: new THREE.Color() }, uND: { value: new THREE.Vector2(20, 60) }, uLuz: LUCES.uLuz, uSombra: LUCES.uSombra };
    this.mat = new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.DoubleSide, vertexColors: true,
      vertexShader: `attribute float brillo; varying vec3 c; varying vec3 n; varying float d; varying float b; void main(){ vec4 w=modelMatrix*vec4(position,1.); c=color; b=brillo; n=mat3(modelMatrix)*normal; vec4 v=viewMatrix*w; d=-v.z; gl_Position=projectionMatrix*v; }`,
      fragmentShader: `uniform vec3 uNiebla,uLuz,uSombra; uniform vec2 uND; varying vec3 c; varying vec3 n; varying float d; varying float b; void main(){ vec3 N=normalize(n); if(!gl_FrontFacing) N=-N; float l=smoothstep(.0,.04,dot(N,uLuz)); vec3 k=c*mix(uSombra*.5+.06,vec3(.8,.68,.84),l); k=mix(k,c*(.85+b*.8),step(.01,b)); float f=clamp((d-uND.x)/(uND.y-uND.x),0.,1.); k=mix(k,uNiebla,f*.72*(1.-.6*step(.01,b))); gl_FragColor=vec4(k,1.); }`
    });
    this.grupos = {}; this.armaCielo(); this.armaPiso(); this.armaComun(); this.girones = [];
    this.pon("feria");
  }
  /* Cielo de nubes recortadas, luna y reflectores: una sola pasada. */
  armaCielo() {
    const u = this.uc = { uRuido: this.u.uRuido, uT: this.u.uT, a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, n1: { value: new THREE.Color() }, n2: { value: new THREE.Color() }, l: { value: V() }, lr: { value: .15 }, lc: { value: new THREE.Color() }, cant: { value: .5 }, es: { value: 0 }, inv: { value: new THREE.Matrix4() }, cam: { value: V() }, uAg: { value: 0 } };
    const m = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: `varying vec2 p; void main(){ p=position.xy; gl_Position=vec4(position.xy,1.,1.); }`,
      fragmentShader: `${GLSL_RUIDO} uniform float uT,lr,cant,es,uAg; uniform vec3 a,b,c,n1,n2,l,lc,cam; uniform mat4 inv; varying vec2 p;
      void main(){ vec4 q=inv*vec4(p,1.,1.); vec3 d=normalize(q.xyz/q.w-cam); float h=d.y; vec3 k=mix(c,b,smoothstep(-.05,.13,h)); k=mix(k,a,smoothstep(.08,.4,h));
        if(es>.5){ vec2 s=vec2(atan(d.x,-d.z),h)*26.; vec2 i=floor(s), f=fract(s)-.5; float r=texture2D(uRuido,i*.013).a; float tw=.6+.4*sin(uT*3.+r*40.); k+=vec3(.9,.95,1.)*smoothstep(.12*r,.0,length(f+(r-.5)*.5))*step(.72,r)*tw*1.6; }
        vec3 L=normalize(l); float m=acos(clamp(dot(d,L),-1.,1.)); vec3 tx=normalize(cross(L,vec3(0.,1.,0.))); vec2 mu=vec2(dot(d,tx),d.y-L.y)/lr; float disco=smoothstep(lr+.002,lr-.002,m);
        k+=lc*.42*exp(-max(m-lr,0.)*9.); float cr=ruido(mu*.11+.3); vec3 luna=lc*mix(1.12,.84,smoothstep(.5,.53,cr)); luna=mix(luna,lc*vec3(.78,.66,.86),smoothstep(.35,.42,length(mu-vec2(-.35,.3))-.72)); k=mix(k,luna*.98,disco);
        float y=max(h+.12,.02); vec2 w=vec2(d.x/(y+.32)*.34+uT*.004,(h)*1.05); float v=ruido(w*.62)*.68+fino(w*.55+uT*.001)*.32; float e=smoothstep(.62,.0,h)*.1-smoothstep(.3,.7,h)*.06; float z=v+e+uAg;
        float n0=smoothstep(cant-.005,cant+.005,z), n3=smoothstep(cant+.085,cant+.09,z), n4=smoothstep(cant+.17,cant+.175,z);
        k=mix(k,mix(n2,a,.35),n0*.85); k=mix(k,n2,n3*.95); k=mix(k,n1,n4);
        gl_FragColor=vec4(k,1.); }` });
    this.cielo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); this.cielo.frustumCulled = false; this.cielo.renderOrder = -10; this.escena.add(this.cielo);
  }
  armaPiso() {
    const u = this.up = Object.assign({}, this.u, { uLugar: { value: 0 }, uGrieta: { value: 0 }, uSomb: { value: [V(), V()] }, uCr: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 9)) }, uCc: { value: Array.from({ length: 6 }, () => new THREE.Color("#ffb04a")) }, uLuzP: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uLuzC: { value: [new THREE.Color(), new THREE.Color()] }, uAviso: { value: new THREE.Vector4() } });
    const m = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: `varying vec3 w; varying float d; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; vec4 v=viewMatrix*q; d=-v.z; gl_Position=projectionMatrix*v; }`,
      fragmentShader: `${GLSL_RUIDO} uniform float uT,uLugar,uGrieta; uniform vec3 uNiebla,uSombra; uniform vec2 uND; uniform vec3 uSomb[2]; uniform vec4 uCr[6]; uniform vec3 uCc[6]; uniform vec4 uLuzP[2]; uniform vec3 uLuzC[2]; uniform vec4 uAviso; varying vec3 w; varying float d;
      float az(float n){ return fract(sin(n*127.1)*43758.5453); }
      void main(){ vec2 p=w.xz; vec3 k; float aa=fwidth(p.x)+fwidth(p.y)+1e-4;
        float zz=(ruido(vec2(p.y*.045,.3))-.5)*2.2+(fino(vec2(p.y*.1,.7))-.5)*.9; float g=p.x-zz*min(1.,uGrieta*1.2); 
        vec2 q=p/1.9; float ch=(smoothstep(-aa,aa,sin(q.x*3.14159))*2.-1.)*(smoothstep(-aa,aa,sin(q.y*3.14159))*2.-1.)*.5+.5; vec3 azul=mix(vec3(.02,.36,.46),vec3(.98,.86,.68),ch); azul*=.93+.12*step(.5,fino(p*.05)); vec2 jn=abs(fract(q)-.5); azul=mix(azul,vec3(.02,.1,.2),smoothstep(.5-aa*.8,.5,max(jn.x,jn.y))*.35);
        vec2 r=p/2.6; vec2 rf=fract(r)-.5; float rom=abs(rf.x)+abs(rf.y); vec3 rojo=vec3(.36,.01,.055); rojo=mix(rojo,vec3(.5,.025,.08),step(rom,.3)); rojo=mix(rojo,vec3(.95,.55,.12),smoothstep(.022+aa*.4,.022-aa*.1,abs(rom-.3))*.75); rojo=mix(rojo,vec3(.95,.55,.12),smoothstep(.06,.045,length(rf)));
        if(uLugar<1.5) k=mix(rojo,azul,smoothstep(-aa,aa,g)); else { float rr=length(p*vec2(1.,1.)); vec3 v=mix(vec3(.05,.05,.28),vec3(.16,.1,.5),ch); v+=vec3(.3,.7,1.)*smoothstep(.5-aa*1.6,.5,max(jn.x,jn.y))*.8; v+=vec3(1.,.5,.95)*smoothstep(.12,.0,abs(rr-15.2))*1.2; k=v; if(rr>15.4) discard; }
        if(uLugar>.5&&uLugar<1.5){ float bo=max(abs(p.x)-15.5,(abs(p.y+1.5)-7.)) + (celda(p*.06)-.4)*2.4+(ruido(p*.05)-.5)*2.; if(bo>0.) discard; k=mix(k,vec3(1.,.85,.6),smoothstep(-.14,-.02,bo)*.7); }
        k*=uLugar<.5?vec3(.66,.56,.76):vec3(.8,.72,.86); for(int i=0;i<2;i++){ float s=length((p-uSomb[i].xy)*vec2(1.,1.5)); k=mix(k,k*uSombra*.35,smoothstep(.72,.5,s)*uSomb[i].z); }
        float ab=uGrieta*1.05*(uLugar<1.5?1.:0.)*smoothstep(-26.,4.,p.y); float eg=abs(g)-ab*(.55+.5*fino(vec2(p.y*.17,.1)));
        if(uLugar<1.5&&uGrieta>.01){ float dentro=smoothstep(aa,-aa,eg); vec3 fo=mix(vec3(.11,.03,.02),vec3(.02,.05,.17),smoothstep(-.1,.1,g))*(1.-.6*smoothstep(0.,-.5,eg)); k=mix(k,fo,dentro); vec3 lc=g<0.?vec3(1.,.72,.16):vec3(.28,.72,1.); float pul=.75+.25*sin(uT*7.+p.y*.8); float bo=abs(eg); k+=lc*(smoothstep(.07+aa,.02,bo)*1.5+exp(-bo*3.4)*.35)*pul*min(1.,uGrieta*2.); k+=vec3(1.)*smoothstep(.03+aa,.0,bo)*.9*min(1.,uGrieta*2.); }
        for(int i=0;i<6;i++){ vec4 c=uCr[i]; if(c.w<1.){ vec2 v=p-c.xy; float l=length(v); if(l<c.z){ float an=atan(v.y,v.x)/6.28318+.5, n=11.; float ce=an*n+ (fino(v*.09+float(i)*.3)-.5)*1.5; float id=floor(ce), f=abs(fract(ce)-.5-(az(id+float(i)*7.)-.5)*.5)*l*6.28318/n; float larga=c.z*(.5+.5*az(id+3.)); float an2=(.02+.055*(1.-l/larga))*step(l,larga); float li=smoothstep(an2+aa,an2*.2,f)*step(l,larga); float an3=smoothstep(.05+aa,.0,abs(l-c.z*.34-(fino(v*.12)-.5)*.5))*.8; li=max(li,an3); float ca=pow(1.-c.w,1.4); k=mix(k,k*.25,smoothstep(c.z*.42,.0,l)*.6*min(1.,(1.-c.w)*3.)); k=mix(k,mix(vec3(.1,.02,.08),uCc[i]*2.6,ca),li*min(1.,(1.-c.w)*3.)); k+=uCc[i]*exp(-l*1.3)*ca*.8; } } }
        for(int i=0;i<2;i++){ float l=length(p-uLuzP[i].xy); k+=(k*.9+.05)*uLuzC[i]*uLuzP[i].z*(exp(-l*.55)*1.5); }
        if(uAviso.z>0.){ float l=length((p-uAviso.xy)*vec2(1.,1.6)); k+=vec3(1.,.8,.2)*(smoothstep(.09,.0,abs(l-uAviso.w))*2.+step(l,uAviso.w)*.35)*uAviso.z; }
        float f=clamp((d-uND.x)/(uND.y-uND.x),0.,1.); k=mix(k,uNiebla,f*.85); gl_FragColor=vec4(k,1.); }` });
    const g = new THREE.PlaneGeometry(90, 52, 1, 1); g.rotateX(-Math.PI / 2); g.translate(0, 0, -14); this.piso = new THREE.Mesh(g, m); this.piso.renderOrder = -5; this.escena.add(this.piso); this.nCr = 0;
  }
  crater(x, r, color, z = 0) { const i = this.nCr = (this.nCr + 1) % 6; this.up.uCr.value[i].set(x, z, r, 0); this.up.uCc.value[i].set(color); }

  /* Lo que vuela en los tres lugares: papel picado y globos. Se mueve en la tarjeta. */
  armaComun() {
    const n = this.cal > 1 ? 170 : this.cal ? 110 : 60, r = azar(5), g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(.11, .07); g.index = b.index; g.setAttribute("position", b.attributes.position);
    const o = [], c = [], C = new THREE.Color(), cs = ["#ff3b5c", "#ffd23a", "#3ae0ff", "#6bff6b", "#ff7af0", "#fff"]; for (let i = 0; i < n; i++) { o.push(r() * 34 - 17, r() * 14, r() * 18 - 12, r() * 6.28); C.set(cs[i % 6]); c.push(C.r, C.g, C.b); }
    g.setAttribute("o", new THREE.InstancedBufferAttribute(new Float32Array(o), 4)); g.setAttribute("c", new THREE.InstancedBufferAttribute(new Float32Array(c), 3)); g.instanceCount = n;
    const m = new THREE.ShaderMaterial({ uniforms: { uT: this.u.uT, cx: this.ucx = { value: 0 } }, side: THREE.DoubleSide, vertexShader: `attribute vec4 o; attribute vec3 c; uniform float uT,cx; varying vec3 k; void main(){ float t=uT*(.6+fract(o.w)*.5); vec3 p=position; float a=uT*3.+o.w*9., s=sin(a),q=cos(a); p.yz=mat2(q,-s,s,q)*p.yz; float b=uT*2.+o.w*5.; p.xy=mat2(cos(b),-sin(b),sin(b),cos(b))*p.xy; vec3 w=o.xyz; w.y=mod(w.y-t*.9,14.)-.2; w.x+=sin(uT*.8+o.w*3.)*.7; w.x=mod(w.x-cx+17.,34.)-17.+cx; k=c*(.75+.5*abs(q)); gl_Position=projectionMatrix*viewMatrix*vec4(w+p,1.); }`, fragmentShader: `varying vec3 k; void main(){ gl_FragColor=vec4(k,1.); }` });
    this.papel = new THREE.Mesh(g, m); this.papel.frustumCulled = false; this.escena.add(this.papel);
    const es = new THREE.SphereGeometry(.3, 14, 10); es.scale(1, 1.18, 1); this.globos = []; const gc = ["#ff2a3c", "#18b8c8", "#ffb01f", "#3ddc4a", "#8a3cff"]; for (let i = 0; i < 14; i++) { const q = new THREE.Mesh(es, globoMat(gc[i % 5])); q.userData = { x: r() * 26 - 13, y: r() * 12, z: -2.5 - r() * 9, f: r() * 9, v: .35 + r() * .4, s: .8 + r() * .9 }; q.scale.setScalar(q.userData.s); this.escena.add(q); this.globos.push(q); }
  }
  luces(puntos, tam, grupo) {          // ampolletas que titilan
    const g = new THREE.BufferGeometry(), p = [], c = [], f = [], C = new THREE.Color(); puntos.forEach(([x, y, z, k, s], i) => { p.push(x, y, z); C.set(k); c.push(C.r, C.g, C.b); f.push(i * .7, s || 1); });
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.setAttribute("f", new THREE.Float32BufferAttribute(f, 2));
    const m = new THREE.ShaderMaterial({ uniforms: { uT: this.u.uT, h: this.uh || (this.uh = { value: 900 }) }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, vertexShader: `attribute vec2 f; uniform float uT,h; varying vec3 c; void main(){ float t=.62+.38*sin(uT*4.+f.x*2.1); c=color*t; vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=max(2.,${tam.toFixed(2)}*f.y*h/-v.z); }`, fragmentShader: `varying vec3 c; void main(){ float l=length(gl_PointCoord-.5); float a=smoothstep(.2,.14,l)*1.7+smoothstep(.5,.0,l)*.5; gl_FragColor=vec4(c*a*.8+smoothstep(.13,.05,l)*.35,a); }` });
    const q = new THREE.Points(g, m); q.renderOrder = 2; grupo.add(q); return q;
  }
  carpa(L, x, z, r, h, a, b, ry = 0) {
    const n = 12, g = new THREE.ConeGeometry(r * 1.12, h * .62, n * 2, 1, true), w = new THREE.CylinderGeometry(r, r * 1.02, h * .42, n * 2, 1, true);
    L.pon(w, i => Math.floor(i / 4) % 2 ? a : b, M(x, h * .21, z, 0, ry)); L.pon(g, (i, p) => Math.floor(i / 2) % 2 ? a : b, M(x, h * .42 + h * .31, z, 0, ry));
    L.pon(new THREE.CylinderGeometry(r * 1.14, r * 1.12, h * .05, n * 2, 1, true), i => Math.floor(i / 2) % 2 ? "#fff3d0" : "#ffc93a", M(x, h * .42, z, 0, ry));
    L.pon(new THREE.PlaneGeometry(r * .7, h * .36), "#ffdf7a", M(x + Math.sin(ry) * r * 1.03, h * .18, z + Math.cos(ry) * r * 1.03, 0, ry), .35); L.pon(new THREE.CylinderGeometry(.03, .03, h * .2, 5), "#4a2050", M(x, h * 1.12, z)); L.pon(new THREE.ConeGeometry(.12, .5, 3), a, M(x + .22, h * 1.17, z, 0, 0, -Math.PI / 2));
  }
  naipes(lista, grupo, tinte = 1) {       // muchas cartas en una malla
    const p = [], uv = [], ix = [], v = V(); lista.forEach(([m, n], i) => { for (const [x, y] of [[-.36, -.5], [.36, -.5], [.36, .5], [-.36, .5]]) { v.set(x, y, 0).applyMatrix4(m); p.push(v.x, v.y, v.z); uv.push((n + x / .72 + .5) / 4, y + .5); } const b = i * 4; ix.push(b, b + 1, b + 2, b, b + 2, b + 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    const m = new THREE.ShaderMaterial({ uniforms: Object.assign({ t: { value: texturaCartas() }, k: { value: tinte } }, this.u), side: THREE.DoubleSide, vertexShader: `varying vec2 u; varying float d; void main(){ u=uv; vec4 v=modelViewMatrix*vec4(position,1.); d=-v.z; gl_Position=projectionMatrix*v; }`, fragmentShader: `uniform sampler2D t; uniform vec3 uNiebla; uniform vec2 uND; uniform float k; varying vec2 u; varying float d; void main(){ vec3 c=texture2D(t,u).rgb; c*=mix(vec3(.3,.2,.6),vec3(1.),k); float f=clamp((d-uND.x)/(uND.y-uND.x),0.,1.); gl_FragColor=vec4(mix(c,uNiebla,f*.75),1.); }` });
    const q = new THREE.Mesh(g, m); q.frustumCulled = false; grupo.add(q); return q;
  }
  neon(puntos, color, r, grupo, x, y, z, e = 1) {
    const c = new THREE.CatmullRomCurve3(puntos.map(p => V(p[0], p[1], 0)), true, "catmullrom", .08), g = new THREE.TubeGeometry(c, puntos.length * 8, r, 5, true), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.35), fog: false })); m.userData.c = m.material.color.clone(); m.position.set(x, y, z); m.scale.setScalar(e); grupo.add(m); (this.neones || (this.neones = [])).push(m); return m;
  }
  rueda(r, colores) {                     // la ruleta gigante
    const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d"), n = 24; g.translate(256, 256);
    for (let i = 0; i < n; i++) { g.fillStyle = colores[i % colores.length]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 250, i / n * TAU, (i + 1) / n * TAU); g.fill(); g.save(); g.rotate((i + .5) / n * TAU); g.translate(212, 0); g.rotate(Math.PI / 2); g.fillStyle = "#ffe9b8"; g.font = "900 38px Georgia,serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(["7", "6", "12"][i % 3], 0, 0); g.restore(); }
    g.lineWidth = 12; g.strokeStyle = "#ffbe3a"; for (const q of [244, 178, 74]) { g.beginPath(); g.arc(0, 0, q, 0, TAU); g.stroke(); } g.fillStyle = "#6a1030"; g.beginPath(); g.arc(0, 0, 68, 0, TAU); g.fill(); g.fillStyle = "#ffbe3a"; for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.ellipse(34, 0, 32, 9, 0, 0, TAU); g.fill(); g.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.ShaderMaterial({ uniforms: Object.assign({ t: { value: t } }, this.u), side: THREE.DoubleSide, transparent: true, vertexShader: `varying vec2 u; varying float d; void main(){ u=uv; vec4 v=modelViewMatrix*vec4(position,1.); d=-v.z; gl_Position=projectionMatrix*v; }`, fragmentShader: `uniform sampler2D t; uniform vec3 uNiebla; uniform vec2 uND; varying vec2 u; varying float d; void main(){ vec4 c=texture2D(t,u); float f=clamp((d-uND.x)/(uND.y-uND.x),0.,1.); gl_FragColor=vec4(mix(c.rgb*vec3(.82,.72,1.),uNiebla,f*.6),c.a); }` });
    return new THREE.Mesh(new THREE.CircleGeometry(r, 48), m);
  }
  feria() {
    const G = new THREE.Group(), L = new Lote(), r = azar(11), lu = [];
    // ruleta
    const ru = new THREE.Group(); ru.position.set(-9.5, 7.2, -21); ru.add(this.rueda(6.6, ["#b3123a", "#3a1030", "#8a0f3c", "#54143c"])); const LR = new Lote(); LR.pon(new THREE.TorusGeometry(6.75, .26, 8, 48), "#7a1a4a"); LR.pon(new THREE.TorusGeometry(6.95, .1, 6, 48), "#ffbe3a", null, .2); const mr = LR.malla(this.mat); ru.add(mr); const lr = []; for (let i = 0; i < 40; i++) lr.push([Math.cos(i / 40 * TAU) * 6.85, Math.sin(i / 40 * TAU) * 6.85, .3, i % 2 ? "#ffe9a0" : "#ff6ab0"]); this.luces(lr, .5, ru); G.add(ru); this.ruleta = ru;
    L.pon(new THREE.CylinderGeometry(.35, .6, 7, 6), "#4a1448", M(-9.5, 2, -21.8));
    // rueda de la fortuna
    const fe = new THREE.Group(); fe.position.set(10.5, 8.2, -24); const LF = new Lote(), R = 7.2; for (const q of [0, .7]) { LF.pon(new THREE.TorusGeometry(R, .11, 6, 56), "#b43cae", M(0, 0, q)); LF.pon(new THREE.TorusGeometry(R * .62, .07, 5, 40), "#8a2c94", M(0, 0, q)); for (let i = 0; i < 16; i++) LF.pon(new THREE.BoxGeometry(.06, R, .06), "#7a2a8c", M(Math.cos(i / 16 * TAU) * R / 2, Math.sin(i / 16 * TAU) * R / 2, q, 0, 0, i / 16 * TAU + Math.PI / 2)); } LF.pon(new THREE.CylinderGeometry(.6, .6, 1.3, 12), "#ffbe3a", M(0, 0, .35, Math.PI / 2)); fe.add(LF.malla(this.mat)); const lf = []; for (let i = 0; i < 56; i++) lf.push([Math.cos(i / 56 * TAU) * R, Math.sin(i / 56 * TAU) * R, .9, ["#fff0b0", "#ff7ad0", "#7ae8ff"][i % 3]]); for (let i = 0; i < 48; i++) { const q = (i % 6 + 1) / 7 * R, a = Math.floor(i / 6) / 8 * TAU; lf.push([Math.cos(a) * q, Math.sin(a) * q, .9, "#ffb0e6", .7]); } this.luces(lf, .46, fe); G.add(fe); this.noria = fe;
    this.cabinas = []; for (let i = 0; i < 8; i++) { const c = new Lote(), k = ["#ff3b5c", "#ffb01f", "#18b8c8", "#8a3cff"][i % 4]; c.pon(new THREE.SphereGeometry(.62, 10, 6, 0, TAU, Math.PI / 2, Math.PI / 2), k); c.pon(new THREE.ConeGeometry(.75, .45, 10), "#fff0c8", M(0, .7, 0)); c.pon(new THREE.CylinderGeometry(.03, .03, .7, 4), "#fff0c8", M(.5, .3, 0)); c.pon(new THREE.CylinderGeometry(.03, .03, .7, 4), "#fff0c8", M(-.5, .3, 0)); const m = c.malla(this.mat); G.add(m); this.cabinas.push(m); }
    for (const s of [-1, 1]) L.pon(new THREE.BoxGeometry(.4, 10, .4), "#5a1c70", M(10.5 + s * 2.6, 3.6, -24, 0, 0, s * .32));
    // pirámides de naipes y cartas gigantes
    const na = []; const pir = (x, z, filas, a, ry) => { const base = M(x, 0, z, 0, ry), an = a * .44; for (let f = 0; f < filas; f++) { const y = f * a * .93 + a * .46; for (let i = 0; i < filas - f; i++) { const cx = (i - (filas - f - 1) / 2) * an * 2.05; for (const s of [-1, 1]) na.push([base.clone().multiply(M(cx + s * an * .5, y, 0, 0, s * .15, s * .25, a)), [0, 1, 2, 1, 0, 2][(i * 2 + f + (s > 0 ? 1 : 0)) % 6]]); } } };
    pir(-7.2, -11.5, 5, 1.1, .22); pir(-12.8, -10, 5, 1.3, .5); pir(-3.2, -15, 4, 1.1, .05); pir(-17.5, -12, 6, 1.5, .6); na.push([M(-10.4, 2.5, -7.8, -.08, .34, -.05, 5), 1]); na.push([M(-15, 2.1, -6.5, -.06, .6, .08, 4.2), 2]); this.naipes(na, G, .22);
    // carpas
    const rj = "#e5193f", cr = "#fff0d2", az = "#1c6fd0", am = "#ffb52a"; this.carpa(L, 5.6, -11, 2.1, 5, rj, cr, -.25); this.carpa(L, 10.4, -9, 2.6, 6, az, cr, -.45); this.carpa(L, 15, -12, 2.8, 6.6, rj, am, -.5); this.carpa(L, 2, -15, 1.7, 4, am, rj, 0); this.carpa(L, 8, -16, 2.2, 5.4, "#7a2cd0", cr, -.2); this.carpa(L, 19, -8, 2.4, 5.6, az, am, -.7);
    // puestos, dados, fichas
    for (const [x, z, k] of [[3.4, -8, rj], [13, -6.6, am]]) { L.pon(new THREE.BoxGeometry(2, 1, 1), "#4a1a50", M(x, .5, z)); L.pon(new THREE.BoxGeometry(1.9, .9, .1), "#ffdf7a", M(x, 1.45, z - .3), .3); L.pon(new THREE.BoxGeometry(2.3, .12, 1.4), i => Math.floor(i) % 2 ? k : cr, M(x, 2.1, z + .1, .22)); }
    this.dado(L, -5, .55, -6, 1.1, .5); this.dado(L, -7.2, .45, -5, .9, 1.1); this.dado(L, -13, .8, -5.6, 1.6, .3); for (const [x, z, n] of [[-3.6, -7, 5], [-4.5, -7.6, 8], [-9, -5.4, 4], [-15.5, -4.6, 7]]) for (let i = 0; i < n; i++) L.pon(new THREE.CylinderGeometry(.42, .42, .13, 14), j => j < 28 ? (Math.floor(j / 4) % 2 ? "#fff" : ["#d8142f", "#1f66d6", "#0f9a52"][i % 3]) : ["#d8142f", "#1f66d6", "#0f9a52"][i % 3], M(x + Math.sin(i * 9) * .05, .07 + i * .14, z, 0, i));
    for (let i = 0; i < 5; i++) L.pon(new THREE.SphereGeometry(.5, 12, 8), ["#ff2a3c", "#18b8c8", "#ffb01f"][i % 3], M(5 + i * 2.3, .5, -5.4 - (i % 2) * 1.6));
    // postes y guirnaldas
    const po = [[-16, -7], [-8.5, -6], [-2.2, -9], [3.2, -6.5], [9, -6.5], [16, -6]]; for (const [x, z] of po) { L.pon(new THREE.CylinderGeometry(.06, .09, 6.2, 6), "#2c1038", M(x, 3.1, z)); lu.push([x, 6.35, z, "#fff6d8", 3]); }
    const cols = ["#ffe27a", "#ff5a8c", "#6affb0", "#6ad8ff", "#ff9a3a"]; for (let i = 0; i < po.length - 1; i++) for (const d of [0, 1]) { const a = po[i], b = po[i + 1]; for (let j = 0; j <= 18; j++) { const t = j / 18, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; lu.push([x, 6.1 - d * 1.1 - Math.sin(t * Math.PI) * (1.1 + d * .25), z, cols[(j + i + d * 2) % 5], .85]); } } this.luces(lu, .34, G);
    // neones
    const es = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, q = i % 2 ? .42 : 1; es.push([Math.cos(a) * q, Math.sin(a) * q]); } const co = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; co.push([.062 * 16 * Math.sin(a) ** 3, .062 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]); } const ro = [[0, 1.1], [.38, .55], [.75, 0], [.38, -.55], [0, -1.1], [-.38, -.55], [-.75, 0], [-.38, .55]];
    this.neon(es, "#ffd23a", .07, G, .5, 7.2, -10, .85); this.neon(co, "#ff3b8c", .07, G, 7.5, 7.4, -9.5, .9); this.neon(ro, "#ff4a4a", .07, G, -5.5, 7, -9, .85); this.neon(es, "#5ae0ff", .07, G, 13, 7.6, -10, .8); this.neon(ro, "#ff7ae0", .07, G, -13, 7.4, -9, .9);
    for (let i = 0; i < 3; i++) this.neon([[-.5, .8], [.5, .8], [.1, -.8]].flatMap((p, j, a) => j < 2 ? [p, [(p[0] + a[j + 1][0]) / 2, (p[1] + a[j + 1][1]) / 2]] : [p]), "#ffb01f", .07, G, -11.3 + i * 1.2, 5.3, -7.4, .6);
    G.add(L.malla(this.mat)); return G;
  }
  dado(L, x, y, z, s, ry, rx = 0, rz = 0) { const m = M(x, y, z, rx, ry, rz); L.pon(new THREE.BoxGeometry(s, s, s), "#fff6ea", m); const pu = (c, k) => { for (const [a, b] of k) { const q = new THREE.CircleGeometry(s * .095, 10), n = c[0] === "z" ? M(a * s, b * s, s * .503) : c[0] === "x" ? M(s * .503, b * s, a * s, 0, Math.PI / 2) : M(a * s, s * .503, b * s, -Math.PI / 2); L.pon(q, "#2a1030", m.clone().multiply(n)); } }; pu("z", [[-.25, .25], [.25, .25], [0, 0], [-.25, -.25], [.25, -.25]]); pu("x", [[-.22, .22], [.22, -.22], [0, 0]]); pu("y", [[-.22, -.25], [-.22, 0], [-.22, .25], [.22, -.25], [.22, 0], [.22, .25]]); }
  isla(L, x, y, z, r, conCarpa) {
    const a = azar(Math.round(x * 31 + z * 17)), g = new THREE.ConeGeometry(r, r * 1.9, 9, 3); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (Math.sin(p.getX(i) * 9.1 + p.getZ(i) * 7.3 + p.getY(i) * 4.1)) * .11; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } const q = g.toNonIndexed(); q.computeVertexNormals(); L.pon(q, i => ["#9a4a7c", "#8a3c74", "#7a3070"][i % 3], M(x, y - r * .95, z, Math.PI)); L.pon(new THREE.CylinderGeometry(r * 1.02, r * .96, .35, 9), "#3fae8c", M(x, y, z)); if (conCarpa) { const L2 = { pon: (gg, c, m, b) => L.pon(gg, c, M(x, y + .15, z).multiply(m), b) }; this.carpa(L2, 0, 0, r * .55, r * 1.5, a() > .5 ? "#e5193f" : "#1c6fd0", a() > .5 ? "#fff0d2" : "#ffb52a", a() - .5); }
  }
  aerostato(L, x, y, z, s, a, b) { const g = new THREE.SphereGeometry(1, 20, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const k = 1 + p.getY(i) * .42; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, p.getY(i) * 1.25); } g.computeVertexNormals(); L.pon(g, (i, q, v) => { const an = Math.atan2(q.getZ(Math.floor(v / 3) * 3 % q.count), q.getX(Math.floor(v / 3) * 3 % q.count)); return Math.floor((i % 40) / 4) % 2 ? a : b; }, M(x, y, z, 0, 0, 0, s)); L.pon(new THREE.BoxGeometry(.42, .36, .42), "#8a4a2c", M(x, y - s * 1.9, z, 0, .4, 0, s)); for (const d of [-1, 1]) L.pon(new THREE.CylinderGeometry(.012, .012, .7, 4), "#4a2050", M(x + d * .2 * s, y - s * 1.5, z, 0, 0, d * -.1, s)); }
  islas() {
    const G = new THREE.Group(), L = new Lote(), na = []; G.position.y = 0;
    const roca = new THREE.ConeGeometry(15, 13, 14, 3), p = roca.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + Math.sin(p.getX(i) * 1.7 + p.getY(i) * 2.3 + p.getZ(i)) * .1; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * .5 * k); } const q = roca.toNonIndexed(); q.computeVertexNormals(); L.pon(q, i => ["#8a3c74", "#7a3070", "#9a4a7c"][i % 3], M(0, -6.9, -2, Math.PI));
    for (const [x, y, z, r, c] of [[-10, 3.5, -17, 2.4, 1], [9, 5.5, -19, 3, 1], [3, 1, -24, 2.6, 1], [-19, 1, -13, 2.6, 1], [19, 1.5, -14, 3, 1], [-4, 8.5, -30, 3.4, 1], [15, 10, -32, 3.2, 1], [-15, 11, -34, 3, 0]]) this.isla(L, x, y, z, r, c);
    for (const [x, y, z, s, a, b] of [[-6, 8.8, -20, 1.9, "#ff3b4c", "#fff0d2"], [4.6, 10, -24, 2.1, "#e5193f", "#ffb52a"], [12.5, 8, -15, 1.5, "#8a3cff", "#ffd0e8"], [-14, 7.4, -15, 1.4, "#18a8c8", "#fff0d2"], [0, 13, -36, 2.4, "#ff8a1f", "#fff0d2"]]) this.aerostato(L, x, y, z, s, a, b);
    const a = azar(8); for (let i = 0; i < 26; i++) na.push([M(a() * 44 - 22, a() * 14 - 1, -8 - a() * 18, a() * 2, a() * 6, a() * 6, 1 + a() * 1.1), i % 3]); this.flotan = this.naipes(na, G, .75); for (let i = 0; i < 9; i++) this.dado(L, a() * 40 - 20, a() * 12 + 1, -9 - a() * 14, .7 + a() * .8, a() * 6, a() * 6, a() * 6);
    G.add(L.malla(this.mat));
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, vertexShader: `varying vec3 w; varying float d; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; vec4 v=viewMatrix*q; d=-v.z; gl_Position=projectionMatrix*v; }`, fragmentShader: `${GLSL_RUIDO} uniform float uT; uniform vec3 uNiebla; varying vec3 w; varying float d; void main(){ vec2 p=w.xz*.016; float v=ruido(p+vec2(uT*.004,0.))*.7+fino(p*.8-vec2(uT*.003,0.))*.3; vec3 k=mix(vec3(.86,.3,.42),vec3(1.,.52,.38),smoothstep(.44,.45,v)); k=mix(k,vec3(1.,.74,.5),smoothstep(.56,.57,v)); k=mix(k,vec3(1.,.9,.72),smoothstep(.67,.68,v)); k=mix(k,vec3(1.,.66,.46),clamp(d/90.,0.,1.)*.8); gl_FragColor=vec4(k,1.); }` });
    const n = new THREE.Mesh(new THREE.PlaneGeometry(220, 130), m); n.rotation.x = -Math.PI / 2; n.position.set(0, -9, -40); n.renderOrder = -6; G.add(n); return G;
  }
  espacio() {
    const G = new THREE.Group(), L = new Lote(), a = azar(21), na = [];
    const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const g = c.getContext("2d"); g.fillStyle = "#ff9d2a"; g.fillRect(0, 0, 1024, 512); g.fillStyle = "#ffb648"; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(a() * 1024, a() * 512, 20 + a() * 60, 8 + a() * 18, 0, 0, TAU); g.fill(); } g.fillStyle = "#4a1430"; for (const x of [200, 312]) { g.beginPath(); g.ellipse(x, 205, 17, 34, 0, 0, TAU); g.fill(); } g.fillStyle = "#e8193c"; g.beginPath(); g.arc(256, 248, 20, 0, TAU); g.fill(); g.strokeStyle = "#c0122e"; g.lineWidth = 14; g.lineCap = "round"; g.beginPath(); g.moveTo(148, 276); g.quadraticCurveTo(256, 390, 364, 276); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const pm = new THREE.ShaderMaterial({ uniforms: { t: { value: t }, uLuz: this.u.uLuz }, vertexShader: `varying vec2 u; varying vec3 n; varying vec3 v; void main(){ u=uv; n=mat3(modelMatrix)*normal; vec4 w=modelMatrix*vec4(position,1.); v=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, fragmentShader: `uniform sampler2D t; uniform vec3 uLuz; varying vec2 u; varying vec3 n; varying vec3 v; void main(){ vec3 N=normalize(n); float d=smoothstep(-.02,.03,dot(N,uLuz)); vec3 c=texture2D(t,u).rgb*mix(vec3(.34,.16,.5),vec3(1.05),d); float r=1.-max(dot(N,normalize(v)),0.); c+=vec3(1.,.5,.3)*smoothstep(.55,1.,r)*.9; gl_FragColor=vec4(c,1.); }` });
    this.planeta = new THREE.Mesh(new THREE.SphereGeometry(8.5, 40, 26), pm); this.planeta.position.set(11, 7.5, -36); this.planeta.rotation.y = Math.PI + .12 + Math.PI / 2 * 0; G.add(this.planeta);
    const p2 = new THREE.Mesh(new THREE.SphereGeometry(3.2, 26, 18), globoMat("#e0305a")); p2.position.set(-16, 4, -34); G.add(p2); const an = new THREE.Mesh(new THREE.RingGeometry(4, 5.6, 48), new THREE.MeshBasicMaterial({ color: "#ffb03a", side: THREE.DoubleSide, transparent: true, opacity: .85 })); an.position.copy(p2.position); an.rotation.set(1.25, .3, 0); G.add(an);
    const ring = new THREE.Group(); for (let i = 0; i < 44; i++) { const q = i / 44 * TAU; na.push([M(Math.cos(q) * 14, Math.sin(q) * 14, 0, 0, .1, q - Math.PI / 2, 1.7), i % 3]); } this.naipes(na, ring, .8); ring.position.set(0, 4, -17); ring.rotation.x = -.5; G.add(ring); this.anillo = ring;
    for (let i = 0; i < 16; i++) this.dado(L, a() * 44 - 22, a() * 16 - 3, -11 - a() * 18, .7 + a() * 1.3, a() * 6, a() * 6, a() * 6); for (let i = 0; i < 16; i++) { const k = ["#d8142f", "#1f66d6", "#0f9a52"][i % 3]; L.pon(new THREE.CylinderGeometry(.8, .8, .2, 16), j => j < 32 ? (Math.floor(j / 4) % 2 ? "#fff" : k) : k, M(a() * 44 - 22, a() * 15 - 3, -10 - a() * 16, a() * 6, a() * 6, 0)); }
    L.pon(new THREE.CylinderGeometry(15.3, 13.6, .7, 40, 1, true), "#3a2a9c", M(0, -.38, 0)); L.pon(new THREE.ConeGeometry(13.6, 7, 12), i => ["#2a1a7c", "#34208c", "#22166a"][i % 3], M(0, -4.2, 0, Math.PI)); G.add(L.malla(this.mat)); return G;
  }
  pon(n) {
    if (!this.grupos[n]) { this.grupos[n] = this[n](); this.escena.add(this.grupos[n]); } for (const k in this.grupos) this.grupos[k].visible = k === n; this.lugar = n; const L = LUGARES[n], u = this.uc;
    u.a.value.set(L.arriba); u.b.value.set(L.medio); u.c.value.set(L.abajo); u.n1.value.set(L.nube); u.n2.value.set(L.nube2); u.l.value.set(...L.luna); u.lr.value = L.lunaR; u.lc.value.set(L.lunaC); u.cant.value = L.cant; u.es.value = L.estrellas || 0; this.u.uNiebla.value.set(L.niebla); this.u.uND.value.set(...L.nd); LUCES.uSombra.value.set(L.sombra); this.up.uLugar.value = n === "feria" ? 0 : n === "islas" ? 1 : 2; for (const c of this.up.uCr.value) c.w = 9;
  }
  /* Deja todo compilado antes de pelear, para que el cambio de lugar no dé un tirón. */
  prepara() { for (const n of ["islas", "espacio"]) if (!this.grupos[n]) { this.grupos[n] = this[n](); this.grupos[n].visible = false; this.escena.add(this.grupos[n]); } }
  anima(dt, cam, f, grieta) {
    this.t += dt; const t = this.t; this.u.uT.value = t; this.uc.inv.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).invert(); this.uc.cam.value.copy(cam.position); this.ucx.value = cam.position.x;
    this.up.uGrieta.value += (grieta - this.up.uGrieta.value) * (1 - Math.exp(-3 * dt)); for (const c of this.up.uCr.value) if (c.w < 1) c.w += dt / 7;
    f.forEach((q, i) => this.up.uSomb.value[i].set(q.x, 0, Math.max(0, .9 - q.y * .13) * (q.ver === false ? 0 : 1)));
    if (this.ruleta) { this.ruleta.rotation.z = -t * .12; this.noria.rotation.z = t * .09; this.cabinas.forEach((c, i) => { const a = t * .09 + i / 8 * TAU; c.position.set(10.5 + Math.cos(a) * 7.2, 7.5 + Math.sin(a) * 7.2, -23.6); c.rotation.z = Math.sin(t * 1.3 + i) * .08; }); }
    if (this.flotan) this.flotan.position.y = Math.sin(t * .5) * .4; if (this.anillo) { this.anillo.rotation.z = t * .1; this.planeta.rotation.z = Math.sin(t * .4) * .06; }
    if (this.neones) this.neones.forEach((n, i) => { const k = (.75 + .25 * Math.sin(t * 5 + i * 2)) * (Math.sin(t * 31 + i * 17) > -.97 ? 1 : .35); n.material.color.copy(n.userData.c).multiplyScalar(k); });
    this.globos.forEach(g => { const d = g.userData; d.y += d.v * dt; if (d.y > 13) { d.y = -1; } g.position.set(d.x + Math.sin(t * .7 + d.f) * .5, d.y, d.z); g.visible = this.lugar !== "espacio"; });
  }
}
