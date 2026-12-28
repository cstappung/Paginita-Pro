// El temporal: cielo cargado con relámpagos, mar picado, lluvia y el pueblo a oscuras alrededor.
import * as THREE from 'three';
import { uniLuz } from '../luz.js';
import { uTiempo } from '../ambiente.js';
import { dado } from '../cosas.js';
import { uMar, GLSL_ONDAS, sinAlfa } from './fotos.js';

const P = Math.PI, NIVEL = -2.7;
const RUIDO = `float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float s=0.,a=.5; for(int k=0;k<5;k++){ s+=a*n(p); p=mat2(.8,.6,-.6,.8)*p*2.07+3.1; a*=.5; } return s; }`;
const FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

export function cielo() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(300, 40, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: uTiempo, uAlba: uniLuz.uAlba, uMal: uniLuz.uMal, uRayo: uMar.uRayo, uDonde: { value: new THREE.Vector3(0, .3, -1) } },
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uT,uAlba,uMal,uRayo; uniform vec3 uDonde; ${RUIDO}
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec2 q=d.xz/(y+.16)*.8, v=uT*vec2(.014,.009);
  float w=fb(q*.7+v*.5), a=fb(q*1.1+v+w*1.3), b=fb(q*2.6-v*1.6+a*1.7), nu=a*.65+b*.35, borde=clamp((nu-fb((q+vec2(.22,-.3))*1.1+v+w*1.3))*2.6+.45,0.,1.);
  vec3 c=mix(vec3(.020,.030,.044),vec3(.085,.110,.135),smoothstep(.28,.72,nu)*(.35+.65*borde));
  float luna=pow(max(dot(d,normalize(vec3(.42,.62,-.5))),0.),14.); c+=vec3(.16,.19,.23)*luna*smoothstep(.75,.35,nu)*1.3+vec3(.05,.06,.07)*luna;
  c=mix(c,vec3(.050,.068,.082),exp(-y*6.)); c+=vec3(.11,.055,.022)*exp(-y*5.)*pow(max(dot(normalize(d.xz+1e-5),normalize(vec2(.35,.94))),0.),2.);
  float r=pow(max(dot(d,normalize(uDonde)),0.),5.); c+=uRayo*(vec3(.55,.68,1.)*(.10+1.5*r*borde+.8*r*smoothstep(.4,.7,nu)));
  vec3 sol=normalize(vec3(-.10,.24,-1.)); float ds=max(dot(d,sol),0.); c=mix(c,mix(vec3(.010,.004,.007),vec3(.120,.013,.011),smoothstep(.36,.70,nu)*(.12+.88*borde))+vec3(.085,.010,.006)*exp(-y*6.),uMal*.95); // el cielo rojo de la sirena
  // La mañana siguiente: el sol sale negro, con su corona.
  float an=atan(d.y-sol.y,d.x-sol.x), dis=acos(clamp(ds,-1.,1.)); vec3 al=mix(vec3(.42,.19,.15),vec3(.055,.060,.10),pow(y,.40))+vec3(.55,.25,.15)*pow(ds,14.)+vec3(3.4,2.0,1.2)*exp(-max(dis-.085,0.)*(34.+16.*sin(an*7.+uT*.2)+9.*sin(an*13.))); al=mix(al,mix(vec3(.13,.08,.11),vec3(.62,.28,.17),borde),smoothstep(.5,.75,nu)*.75*smoothstep(.0,.2,y)*(1.-smoothstep(.30,.14,dis))); al*=smoothstep(.080,.088,dis); c=mix(c,al,uAlba);
  gl_FragColor=vec4(c,1.); ${FIN} }`,
  })); m.frustumCulled = false; m.renderOrder = -10; m.name = 'cielo'; return m;
}

// ---- la tierra de alrededor ----
const TIERRA = [[-260, 50, 260, 260, 0, .6], [46, -26, 260, 260, 0, .8], [-260, 0, -50, 260, 0, .5], [-260, -30, -56, 0, -1.65, .16], [-260, -60, -56, -30, 0, .5], [-56, -70, -20, -60, 0, .7]];
const DENTRO = [[-50, 0, 46, 50, -.6], [18, -26, 46, 0, -.6], [-56, -60, -20, -30, -.6], [-56, -30, -9, 0, -2.3], [-56, -30.3, -49.9, .3, -2.3], [22, -58, 46, -26, -1.2]];
export function alto(x, z) {
  let h = -9; const f = (q, y, p) => { const dx = Math.max(q[0] - x, x - q[2], 0), dz = Math.max(q[1] - z, z - q[3], 0), d = Math.hypot(dx, dz); h = Math.max(h, y - d * p); };
  for (const q of TIERRA) f(q, q[4], q[5]); for (const q of DENTRO) { if (x > q[0] && x < q[2] && z > q[1] && z < q[3]) return q[4]; }
  const lejos = Math.max(0, Math.max(z - 78, x - 74, -84 - x, 0)); if (h > -1) h += Math.min(26, lejos * .34) * (.7 + .3 * Math.sin(x * .06) * Math.cos(z * .05)) + .1 * Math.sin(x * .7) * Math.sin(z * .6); return h;
}
export function suelo(o) {
  const paso = 2.5, X0 = -190, X1 = 190, Z0 = -110, Z1 = 190, nx = (X1 - X0) / paso, nz = (Z1 - Z0) / paso, H = new Float32Array((nx + 1) * (nz + 1)); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) H[j * (nx + 1) + i] = alto(X0 + i * paso, Z0 + j * paso);
  const p = [], n = [], c = [], I = [], V = new Int32Array(H.length).fill(-1); const v = (i, j) => { const k = j * (nx + 1) + i; if (V[k] >= 0) return V[k]; const h = H[k], a = (i < nx ? H[k + 1] : h) - (i ? H[k - 1] : h), b = (j < nz ? H[k + nx + 1] : h) - (j ? H[k - nx - 1] : h), l = Math.hypot(a, 2 * paso, b); V[k] = p.length / 3; p.push(X0 + i * paso, h, Z0 + j * paso); n.push(-a / l, 2 * paso / l, -b / l); const arena = h < -.6, t = arena ? [.42, .36, .26] : h > 3 ? [.07, .095, .055] : [.16, .165, .12]; c.push(...t); return V[k]; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = X0 + (i + .5) * paso, z = Z0 + (j + .5) * paso; if (H[j * (nx + 1) + i] < -6 && H[(j + 1) * (nx + 1) + i + 1] < -6) continue; if (DENTRO.some(q => x - 1.3 > q[0] && x + 1.3 < q[2] && z - 1.3 > q[1] && z + 1.3 < q[3])) continue; I.push(v(i, j), v(i, j + 1), v(i + 1, j), v(i + 1, j), v(i, j + 1), v(i + 1, j + 1)); }
  o.zona = 'fuera'; o.mete('f_arena', p, n, I, { tintes: c });
  o.color('#8c8a88'); for (const [x, z, w, d] of [[0, 58, 200, 8], [56, 10, 8, 104]]) o.caja('f_asfalto', x, -.1, z, w, .13, d, .02); o.color('#c8c2b2'); for (let x = -90; x < 90; x += 5) o.caja('pintura', x, .035, 58, 2.2, .004, .14, .001); for (let z = -36; z < 56; z += 5) o.caja('pintura', 56, .035, z, .14, .004, 2.2, .001); o.color(null);
}
const edificio = (o, x, z, w, d, h, g, R, tono) => { o.en(x, alto(x, z) - .4, z, g); o.color(tono); o.caja('f_yeso', 0, 0, 0, w, h, d, .05); o.color('#3a3834'); if (R() < .55) o.caja('chapa', 0, h, 0, w + .5, .3, d + .5, .05); else o.torno('chapa', 0, h, 0, [[Math.hypot(w, d) * .53, 0], [.2, h * .2 + 1], [0, h * .2 + 1]], 4);
  const nx = Math.max(2, Math.round(w / 2.6)), ny = Math.max(1, Math.round(h / 3)); for (const s of [-1, 1]) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const luz = R() < .24; o.color(luz ? ['#ffb765', '#ffd59a', '#9fc8ff'][R() * 3 | 0] : '#0a0d10'); o.en((i + .5) / nx * w - w / 2, (j + .32) * h / ny, s * (d / 2 + .02), s < 0 ? P : 0); o.caja(luz ? 'brilloL' : 'laca', 0, 0, 0, 1.0, 1.25, .03, .001); o.fuera(); } o.fuera().color(null); };
export function pueblo(o, detalle) {
  const R = dado(808), T = ['#7a6a5a', '#5f6a6a', '#8a6a58', '#6a6f5c', '#84786a']; o.zona = 'fuera';
  for (let x = -84; x < 96; x += 12 + R() * 7) edificio(o, x, 68 + R() * 5, 8 + R() * 5, 7 + R() * 4, 4 + R() * 8, (R() - .5) * .12, R, T[R() * 5 | 0]); for (let z = -30; z < 60; z += 11 + R() * 6) edificio(o, 68 + R() * 5, z, 8 + R() * 4, 7 + R() * 3, 4 + R() * 7, P / 2, R, T[R() * 5 | 0]); for (let z = 6; z < 60; z += 13 + R() * 6) edificio(o, -68 - R() * 8, z, 9, 8, 4 + R() * 5, P / 2, R, T[R() * 5 | 0]);
  for (let k = 0; k < 46 * detalle; k++) { const a = R() * P * 1.55 - .32, r = 96 + R() * 74, x = Math.cos(a) * r, z = Math.sin(a) * r + 14; if (alto(x, z) > 1) edificio(o, x, z, 6 + R() * 5, 6 + R() * 4, 3 + R() * 4, R() * 3, R, T[R() * 5 | 0]); }
  o.color('#24393c'); for (let x = -70; x <= 84; x += 22) { o.cil('pintura', x, 0, 53.4, .08, 6, { r2: .05, lados: 8 }); o.cano('pintura', [[x, 6, 53.4], [x, 6.5, 54.2], [x, 6.4, 55.2]], .04); o.color('#ffb067'); o.caja('brillo', x, 6.3, 55.2, .3, .06, .7, .02); o.color('#24393c'); }
  for (let z = -20; z <= 40; z += 20) { o.cil('pintura', 51.4, 0, z, .08, 6, { r2: .05, lados: 8 }); o.color('#ffb067'); o.caja('brillo', 52.6, 6.3, z, .7, .06, .3, .02); o.color('#24393c'); } o.color(null);
}

// ---- mar ----
function costa() { // a cuántos metros está la tierra: de ahí salen la espuma y el color del fondo
  const N = 128, X0 = -150, Z0 = -190, L = 300, D = new Float32Array(N * N).fill(1e4), px = L / N; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (alto(X0 + (i + .5) * px, Z0 + (j + .5) * px) > NIVEL) D[j * N + i] = 0;
  const pasa = (i, j, q) => { for (const [a, b, c] of q) { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < N && y < N) D[j * N + i] = Math.min(D[j * N + i], D[y * N + x] + c * px); } }; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) pasa(i, j, [[-1, 0, 1], [0, -1, 1], [-1, -1, 1.414], [1, -1, 1.414]]); for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) pasa(i, j, [[1, 0, 1], [0, 1, 1], [1, 1, 1.414], [-1, 1, 1.414]]);
  const t = new THREE.DataTexture(Uint8Array.from(D, v => Math.min(255, v * 5)), N, N, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export function mar(calidad) {
  const n = calidad === 'baja' ? 90 : 170, g = new THREE.PlaneGeometry(300, 240, n, n); g.rotateX(-P / 2); g.translate(0, NIVEL, -75);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...uniLuz, ...uMar, uT: uTiempo, uCosta: { value: costa() }, fogColor: { value: new THREE.Color() }, fogDensity: { value: .01 } }, fog: true,
    vertexShader: `varying vec3 vW; varying float vO,vF; uniform float uT; uniform sampler2D uCosta;
float ola(vec2 p){ return .5*sin(dot(p,vec2(.05,.21))+uT*.9)+.3*sin(dot(p,vec2(-.17,.19))*1.4+uT*1.25)+.16*sin(dot(p,vec2(.42,.31))+uT*1.9)+.08*sin(dot(p,vec2(-.61,.83))+uT*2.7); }
void main(){ vec3 p=position; float c=texture2D(uCosta,(p.xz-vec2(-150.,-190.))/300.).r*51.; float k=.10+.62*smoothstep(2.,46.,c); vO=ola(p.xz); p.y+=vO*k; vW=p; vec4 v=viewMatrix*vec4(p,1.); vF=-v.z; gl_Position=projectionMatrix*v; }`,
    fragmentShader: `precision highp sampler3D; varying vec3 vW; varying float vO,vF; uniform float uT,uAlba,uRayo,uEspejo,uBrillo; uniform sampler2D uCosta; uniform sampler3D uLuz; uniform vec3 uLuzMin,uLuzTam,fogColor; ${RUIDO} ${GLSL_ONDAS}
vec2 rel(vec2 p){ vec2 e=vec2(.12,0.); float a=fb(p*.55+uT*vec2(.22,.31))+.5*fb(p*1.3-uT*vec2(.35,.2)); return vec2(fb((p+e)*.55+uT*vec2(.22,.31))+.5*fb((p+e)*1.3-uT*vec2(.35,.2))-a, fb((p+e.yx)*.55+uT*vec2(.22,.31))+.5*fb((p+e.yx)*1.3-uT*vec2(.35,.2))-a)/.12; }
void main(){ float c=texture2D(uCosta,(vW.xz-vec2(-150.,-190.))/300.).r*51.; vec2 r=rel(vW.xz); if(vF<26.) r+=gota(vW.xz,uT,1.6)*.22*smoothstep(26.,6.,vF); vec3 N=normalize(vec3(-r.x*.62,1.,-r.y*.62)), V=normalize(cameraPosition-vW), R=reflect(-V,N);
  float F=.03+.97*pow(1.-max(dot(N,V),0.),5.); vec3 fondo=mix(vec3(.020,.062,.066),vec3(.006,.020,.027),smoothstep(0.,14.,c)); vec3 u=(vec3(vW.x,-1.7,vW.z)-uLuzMin)/uLuzTam; vec3 L=max(abs(u.x-.5),abs(u.z-.5))<.5?texture(uLuz,u).rgb*uBrillo:vec3(.18,.25,.38)*uBrillo;
  vec3 ci=mix(vec3(.050,.066,.082),vec3(.030,.040,.054),clamp(R.y,0.,1.))+uRayo*vec3(.35,.45,.68)*.5; ci=mix(ci,mix(vec3(1.1,.5,.26),vec3(.2,.26,.46),pow(clamp(R.y,0.,1.),.5)),uAlba);
  vec3 q=fondo*(.35+L*1.6+uRayo*2.)+vec3(.5,.24,.1)*uAlba*.12+ci*F+L*pow(max(R.y,0.),3.)*.05;
  float e=smoothstep(.52,.80,fb(vW.xz*.42+uT*vec2(.06,.12))+.22*max(vO,0.)-.16*smoothstep(6.,40.,c)); float orilla=smoothstep(3.4,.2,c+1.3*sin(uT*.7+c*.8+fb(vW.xz*.3)*5.))*smoothstep(.3,.62,fb(vW.xz*1.4+uT*.15)); float es=clamp(e*.75+orilla,0.,1.)*(.55+.45*n(vW.xz*6.)); q=mix(q,vec3(.42,.47,.48)*(.22+L*.9+uRayo*1.6+uAlba*.7),es*.8);
  q=mix(fogColor,q,exp(-vF*vF*.00011)); gl_FragColor=vec4(q,1.-uEspejo*.62*(1.-es)); ${FIN} }`,
  })); m.frustumCulled = false; m.name = 'mar'; return m;
}

// ---- lluvia: cae solo donde la rejilla de luz dice que se ve el cielo ----
export function lluvia(calidad) {
  const n = { alta: 4200, media: 2400, baja: 900 }[calidad], g = new THREE.InstancedBufferGeometry(), R = dado(66), s = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) s[i] = R();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
  const mat = sinAlfa(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...uniLuz, uT: uTiempo, uRayo: uMar.uRayo, uCae: uMar.uLlueve },
    vertexShader: `precision highp sampler3D; attribute vec4 aS; varying vec3 vC; varying vec2 vU; uniform float uT,uRayo,uCae,uBrillo,uAlba; uniform sampler3D uLuz,uLuzDir; uniform vec3 uLuzMin,uLuzTam;
void main(){ vec3 caja=vec3(26.,13.,26.), vel=vec3(-2.2,-(15.+aS.w*5.),1.1); vec3 b=aS.xyz*caja+vel*uT; vec3 p=mod(b-cameraPosition,caja)-caja*vec3(.5,.42,.5)+cameraPosition;
 vec3 u=(p-uLuzMin)/uLuzTam, q=max(abs(u-.5)-.5,0.); float cie=dot(q,q)>0.?1.:texture(uLuzDir,u).w; vec3 L=dot(q,q)>0.?vec3(.12,.17,.26):texture(uLuz,u).rgb; vec3 a=normalize(vel), l=normalize(cross(a,cameraPosition-p)); float d=length(p-cameraPosition); float w=.0045*max(1.,d*.34); vU=vec2(position.x,position.y);
 vec3 f=p+l*position.x*w-a*position.y*(.34+.3*aS.w); vC=(L*uBrillo*.17+vec3(.036,.044,.056)+uRayo*.5+vec3(.3,.16,.08)*uAlba)*smoothstep(.25,.6,cie)*smoothstep(.35,1.4,d)*(1.-smoothstep(8.,13.,d))*uCae; gl_Position=dot(vC,vec3(1.))<.004?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(f,1.); }`,
    fragmentShader: `varying vec3 vC; varying vec2 vU; void main(){ gl_FragColor=vec4(vC*(1.-abs(vU.x))*smoothstep(0.,.3,vU.y)*smoothstep(1.,.5,vU.y)*.62,1.); }`,
  })); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 8; m.name = 'lluvia'; return m;
}

// ---- relámpagos ----
export class Rayos {
  constructor(escena, cielo) {
    this.cielo = cielo; this.falta = 5; this.t = 9; this.fuerza = 0; this.trueno = -1; this.alTrueno = null;
    this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(60 * 12), 3)); const i = []; for (let k = 0; k < 60; k++) i.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4 + 1, k * 4 + 3, k * 4 + 2); this.geo.setIndex(i);
    this.m = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 6.5, 9), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); this.m.frustumCulled = false; this.m.visible = false; escena.add(this.m);
  }
  cae() {
    const a = -P / 2 + (Math.random() - .5) * 3.4, r = 120 + Math.random() * 70, x = Math.cos(a) * r, z = Math.sin(a) * r - 20, A = this.geo.attributes.position.array; let k = 0; this.cielo.material.uniforms.uDonde.value.set(x, 55, z);
    const rama = (p, d, n, w) => { let q = p.slice(); for (let i = 0; i < n && k < 60; i++) { const s = [q[0] + d[0] + (Math.random() - .5) * 9, q[1] + d[1] * (.7 + Math.random() * .6), q[2] + (Math.random() - .5) * 6], e = w * (1 - i / n * .6), tx = Math.cos(a + P / 2) * e, tz = Math.sin(a + P / 2) * e; A.set([q[0] - tx, q[1], q[2] - tz, q[0] + tx, q[1], q[2] + tz, s[0] - tx, s[1], s[2] - tz, s[0] + tx, s[1], s[2] + tz], k * 12); k++; if (w > .2 && Math.random() < .28) rama(s, [(Math.random() - .5) * 13, d[1] * .8, 0], 5, w * .4); q = s; } }; rama([x, 92, z], [0, -7.4, 0], 13, .42);
    this.geo.setDrawRange(0, k * 6); this.geo.attributes.position.needsUpdate = true; this.t = 0; this.fuerza = .6 + Math.random() * .6; this.trueno = 1 + Math.random() * 2; this.visible = Math.random() < .7;
  }
  paso(dt, calma) {
    this.t += dt; if ((this.falta -= dt) <= 0) { this.falta = 7 + Math.random() * 15; if (!calma) this.cae(); } const t = this.t, f = t < .07 ? t / .07 : t < .14 ? 1 - (t - .07) * 9 : t < .22 ? .9 : Math.exp(-(t - .22) * 5);
    uMar.uRayo.value = t < 2 ? f * this.fuerza : 0; this.m.visible = this.visible && t < .26; if (this.trueno > 0 && (this.trueno -= dt) <= 0) this.alTrueno?.(this.fuerza);
  }
}
