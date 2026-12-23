/* Los pórticos que vienen de frente sobre el tren (est.moviles): cerchas de
   acero oxidado con lo que hiere colgado entre medio. Qué hacer se lee de lejos
   por la forma, el tubo de neón y las flechas del letrero de arriba: viga ámbar
   = deslizarse, cable celeste = saltar, brazo magenta = correrse.
   Lo que hiere se dibuja del porte exacto de su caja (trazado.moviles).
   Una malla por tipo, copiada: tres dibujos. Un nivel sin `moviles` no crea nada. */
import * as THREE from 'three';
import { NIEBLA } from './materiales.js';

const NEON = { viga: [1, .40, .045], cable: [.05, .62, 1], brazo: [1, .045, .26] };
const PINTA = { viga: [[.80, .40, .03], [.018, .018, .02]], cable: [[.62, .66, .68], [.02, .13, .30]], brazo: [[.66, .64, .62], [.46, .015, .06]] };
const FLECHA = { viga: [0, -1], cable: [0, 1], brazo: [1, 0] };
const MASTIL = 5.3, LADO = .56, PIE = -6, TECHO = 5.9, CERCHA = .8;   // el marco va por fuera del tren
export const ACERO = 0, FRANJA = 1, LUZ = 2, NEGRO = 3, PLANCHA = 4, PINTURA = 5, PANTALLA = 6;   // las dos últimas las usa tiros.js

/* ---------- piezas: todo termina en una sola malla ---------- */
export function taller() {
  const pos = [], nor = [], tan = [], cara = [], clase = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const vertice = (p, n, t, u, v, a, b, k) => { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); tan.push(t.x, t.y, t.z); cara.push(u, v, a, b); clase.push(k); };
  const plano = (c, n, u, a, b, k) => {        // c: centro; a y b: medio ancho y medio alto
    const v = n.clone().cross(u), q = (s, t) => vertice(c.clone().addScaledVector(u, s * a).addScaledVector(v, t * b), n, u, s * a, t * b, a, b, k);
    q(-1, -1); q(1, -1); q(1, 1); q(-1, -1); q(1, 1); q(-1, 1);
  };
  const bloque = (c, X, Y, Z, a, b, h, k) => { // el largo de la pieza va por Y, para que el óxido chorree a lo largo
    plano(c.clone().addScaledVector(Z, h), Z, X, a, b, k); plano(c.clone().addScaledVector(Z, -h), Z.clone().negate(), X.clone().negate(), a, b, k);
    plano(c.clone().addScaledVector(X, a), X, Z.clone().negate(), h, b, k); plano(c.clone().addScaledVector(X, -a), X.clone().negate(), Z, h, b, k);
    plano(c.clone().addScaledVector(Y, b), Y, X, a, h, k); plano(c.clone().addScaledVector(Y, -b), Y.clone().negate(), X.clone().negate(), a, h, k);
  };
  return {
    caja: (x0, y0, z0, x1, y1, z1, k = ACERO) => bloque(V((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1), (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2, k),
    barra(p, q, ancho, hondo = ancho, k = ACERO) {
      const a = V(...p), b = V(...q), Y = b.clone().sub(a), l = Y.length(); Y.normalize();
      const X = (Math.abs(Y.z) > .8 ? V(1, 0, 0) : V(0, 0, 1)).cross(Y).normalize(), Z = X.clone().cross(Y);
      bloque(a.add(b).multiplyScalar(.5), X, Y, Z, ancho / 2, l / 2, hondo / 2, k);
    },
    tubo(p, q, r, k = LUZ, fase = 0, G = 8) {
      const a = V(...p), b = V(...q), Y = b.clone().sub(a), l = Y.length() / 2; Y.normalize();
      const X = (Math.abs(Y.z) > .8 ? V(1, 0, 0) : V(0, 0, 1)).cross(Y).normalize(), Z = X.clone().cross(Y);
      const n = i => X.clone().multiplyScalar(Math.cos(i / G * 6.28319)).addScaledVector(Z, Math.sin(i / G * 6.28319));
      for (let i = 0; i < G; i++) {
        const u = n(i), v = n(i + 1), P = (o, m, y) => vertice(o.clone().addScaledVector(m, r), m, Y, y, k === LUZ ? fase : 0, l, 0, k);
        P(a, v, -l); P(a, u, -l); P(b, u, l); P(a, v, -l); P(b, u, l); P(b, v, l);
      }
    },
    datos: () => ({ pos, nor, tan, cara, clase }), plano: (c, n, u, a, b, k) => plano(V(...c), V(...n), V(...u), a, b, k),
    malla() {
      const g = new THREE.InstancedBufferGeometry(), at = (n, d, c) => g.setAttribute(n, new THREE.Float32BufferAttribute(d, c));
      at('position', pos, 3); at('normal', nor, 3); at('tangente', tan, 3); at('cara', cara, 4); at('clase', clase, 1); return g;
    },
  };
}

/* z = 0 es la cara de atrás de la caja y `h` la que ve quien viene corriendo */
function portico(tipo, [x0, y0, x1, y1], h) {
  const T = taller(), m = h / 2, za = m - LADO / 2, zb = m + LADO / 2, tubos = [];
  const neon = (p, q, r = .042) => { T.tubo(p, q, r); tubos.push([p, q]); };
  const placa = (x, y, w, z) => T.caja(x - w, y - w, z - .012, x + w, y + w, z + .012, PLANCHA);

  // mástiles: cuatro perfiles, travesaños, diagonales y placas remachadas
  for (const s of [-1, 1]) {
    const a = s * MASTIL, b = s * (MASTIL + LADO), pasos = 11, p = (TECHO - PIE) / pasos;
    for (const x of [a, b]) for (const z of [za, zb]) T.barra([x, PIE, z], [x, TECHO, z], .1);
    for (let i = 0; i < pasos; i++) {
      const y = PIE + i * p, d = i % 2, u = y + (d ? p : 0), v = y + (d ? 0 : p);
      T.barra([a, u, zb], [b, v, zb], .055, .03); T.barra([a, u, za], [b, v, za], .055, .03); T.barra([a, u, za], [a, v, zb], .03, .055);
      T.barra([a, y, zb], [b, y, zb], .06, .04); T.barra([a, y, za], [a, y, zb], .04, .06);
      if (y > -2) placa(d ? b : a, y, .11, zb + .035);
    }
  }
  // cercha de arriba
  const yb = TECHO - CERCHA, W = MASTIL, n = 10, w = 2 * W / n;
  for (const y of [yb, TECHO]) for (const z of [za, zb]) T.barra([-W - LADO, y, z], [W + LADO, y, z], .1);
  for (let i = 0; i < n; i++) {
    const a = -W + i * w, d = i % 2;
    for (const z of [za, zb]) T.barra([a, d ? TECHO : yb, z], [a + w, d ? yb : TECHO, z], .06, .035);
    T.barra([a, yb, za], [a, yb, zb], .05); T.barra([a, TECHO, d ? za : zb], [a + w, TECHO, d ? zb : za], .05, .03);
    placa(a, d ? TECHO : yb, .13, zb + .035);
  }
  for (const s of [-1, 1]) T.barra([s * W, yb - 1, m], [s * (W - 1), yb, m], .08);   // escuadras

  // letrero de la vía: tres flechas que se encienden una tras otra
  const [fx, fy] = FLECHA[tipo], zl = zb + .16, yl = TECHO - .42;
  T.caja(-1.5, yl - .5, zb + .05, 1.5, yl + .5, zl, NEGRO);
  T.caja(-1.58, yl + .5, zb + .02, 1.58, yl + .56, zl + .16); T.caja(-1.56, yl - .55, zb + .04, 1.56, yl - .5, zl + .03);
  const flecha = (cx, cy, k, r, z, fase) => {
    const px = cx + fx * k * .5, py = cy + fy * k * .5;
    for (const s of [-1, 1]) T.tubo([px, py, z], [px - fx * k + fy * s * k, py - fy * k + fx * s * k, z], r, LUZ, fase);
  };
  for (let i = 0; i < 3; i++) flecha((i - 1) * .92, yl, .3, .038, zl + .03, fx ? i + 1 : 1);

  if (tipo === 'viga') {
    // viga doble T: alas, alma pintada con franjas y atiesadores
    const L = MASTIL;
    T.caja(-L, y0, 0, L, y0 + .07, h); T.caja(-L, y1 - .07, 0, L, y1, h); T.caja(-L, y0 + .07, .05, L, y1 - .07, h - .1, FRANJA);
    for (let x = -4.2; x <= 4.21; x += 1.4) T.caja(x - .025, y0 + .07, h - .1, x + .025, y1 - .07, h - .01);
    neon([x0, y0 + .035, h + .03], [x1, y0 + .035, h + .03], .05); neon([x0, y1 - .035, h + .03], [x1, y1 - .035, h + .03], .03);
    for (const x of [-3.5, 3.5]) for (const z of [.1, h - .1]) T.barra([x, y1, z], [x, yb, z], .045);
  } else if (tipo === 'brazo') {
    // compuerta: marco de perfiles, plancha remachada, franjas en el canto que hay que esquivar
    const L = -MASTIL, f = .62;
    T.caja(L, y0 + .1, .1, x1 - .1, y1 - .1, h - .12, PLANCHA); T.caja(x1 - f, y0 + .1, h - .12, x1 - .1, y1 - .1, h - .06, FRANJA);
    T.caja(L, y0, 0, x1, y0 + .1, h); T.caja(L, y1 - .1, 0, x1, y1, h); T.caja(x1 - .1, y0 + .1, 0, x1, y1 - .1, h);
    for (const x of [-4.2, -2.95, -1.7]) T.caja(x - .04, y0 + .1, h - .12, x + .04, y1 - .1, h - .02);
    neon([x1 - .05, y0 + .02, h + .03], [x1 - .05, y1 - .02, h + .03], .05);
    neon([x0, y1 - .05, h + .03], [x1 - .06, y1 - .05, h + .03], .032); neon([x0, y0 + .05, h + .03], [x1 - .06, y0 + .05, h + .03], .032);
    for (let i = 0; i < 3; i++) flecha(-3.55 + i * 1.25, (y0 + y1) / 2, .42, .042, h - .05, i + 1);
    for (const x of [-3.6, -.5]) for (const z of [.1, h - .1]) T.barra([x, y1, z], [x, yb, z], .05);
  } else {
    // cañería de la vía a la altura de las rodillas, con abrazaderas y un tubo de luz encima
    const y = (y0 + y1) / 2, r = (y1 - y0) / 2 - .05;
    T.tubo([-MASTIL, y - .03, m], [MASTIL, y - .03, m], r, FRANJA);
    for (let x = -4.2; x <= 4.21; x += 1.2) T.caja(x - .05, y0, m - r - .03, x + .05, y1 - .02, m + r + .03);
    neon([x0, y1 - .045, h - .02], [x1, y1 - .045, h - .02], .045); neon([x0, y0 + .03, h - .03], [x1, y0 + .03, h - .03], .025);
  }
  return { malla: T.malla(), tubos };
}

const VERT = /* glsl */`
in vec3 tangente;in vec4 cara;in float clase,iz;
out vec3 vW,vL,vN,vT;out vec4 vC;flat out int vK;flat out float vS,vH;uniform vec2 uNace;
void main(){vH=clamp((iz-uNace.x)/uNace.y,0.,1.);vL=position;vW=position+vec3(0.,0.,iz);vN=normal;vT=tangente;vC=cara;vK=int(clase+.5);vS=fract(dot(floor(position-tangente*cara.x-cross(normal,tangente)*cara.y),vec3(.317,.713,.519)));gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
/* `luz`: las luces propias de cada lugar. Aquí, el foco del tren y los postes de la vía. */
const LUZ_TREN = /* glsl */`
 {vec3 l=normalize(vec3(.12,.22,1.));vec3 k=vec3(1.,.90,.76)*.62*smoothstep(75.,8.,lej);dif+=k*max(dot(N,l),0.);esp+=k*ggx(N,V,l,max(ru,.2))*(F0+.04)*2.;}
 for(int i=0;i<2;i++){float dz=mod(vW.z-uFarol.w+20.,20.)-10.;vec3 l=vec3((i==0?uFarol.x:uFarol.y)-vW.x,uFarol.z+.7-vW.y,-dz);float d2=dot(l,l);l/=sqrt(d2);vec3 k=vec3(.80,.88,1.)*44./(4.+d2)*smoothstep(10.,6.,abs(dz));dif+=k*max(dot(N,l),0.);esp+=k*ggx(N,V,l,max(ru,.12))*(F0+.04)*2.;}`;
export const fragmento = luz => /* glsl */`
precision highp sampler2DArray;
in vec3 vW,vL,vN,vT;in vec4 vC;flat in int vK;flat in float vS,vH;out vec4 sale;
uniform sampler2DArray tPiel,tRel;uniform sampler2D tRuido;uniform float uT;uniform vec4 uFarol,uDesP[2];uniform float uVivo;uniform sampler2D tLetrero;uniform vec4 uPan;uniform vec3 uDesC[2],uNeon,uPa,uPb,uA[3],uB[3];
${NIEBLA}
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r,a2=a*a,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),.02),d=nh*nh*(a2-1.)+1.,k=a*.5;return a2/(3.1416*d*d)*nl/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k));}
void main(){
 vec3 Ng=normalize(vN),V=normalize(cameraPosition-vW);float lej=length(cameraPosition-vW);
 if(vH<1.&&azar(gl_FragCoord.xy)>vH*vH*(3.-2.*vH))discard; // recién nacido: aparece de a poco, y mientras tanto no hiere
 if(vK==2){ // gas encendido: el centro casi blanco, el borde del color puro; las flechas corren
  float c=pow(max(dot(Ng,V),0.),2.2),k=vC.y<.5?1.:.45+.75*smoothstep(.0,.25,1.-abs(fract(uT*1.1-vC.y*.25)-.5)*2.-.35);
  k*=mix(.35,1.,smoothstep(0.,.07,vC.z-abs(vC.x)));sale=vec4(niebla(mix(uNeon,vec3(1.),c*.16)*(2.6+2.8*c)*k*uVivo,vW),1.);return;}
 if(vK==6){vec2 w=uPan.xy+(vC.xy/(2.*vC.zw)+.5)*uPan.zw,g=vC.xy*9.;float ce=clamp(1.-max(fwidth(g.x),fwidth(g.y))*1.7,0.,1.),fa=step(.965,azar(vec2(floor(uT*8.),2.)))*uVivo;w.x+=fa*(azar(vec2(floor(w.y*160.),floor(uT*8.)))-.5)*.02;
  vec3 im=texture(tLetrero,mix(w,uPan.xy+((floor(g)+.5)/9./(2.*vC.zw)+.5)*uPan.zw,ce*.6)).rgb;im*=im;im*=mix(1.,smoothstep(.62,.28,length(fract(g)-.5))*1.65+.05,ce)*(1.+.35*smoothstep(.06,0.,abs(fract(vC.y*.11-uT*.23)-.5)))*(.55+.45*abs(dot(V,Ng)));sale=vec4(niebla(im*1.7*(1.-.35*fa),vW),1.);return;} // pantalla de puntos
 vec3 T=normalize(vT),B=cross(Ng,T);bool pinta=vK==1,cano=pinta&&vC.w==0.;vec2 q=vC.xy;
 // --- piel: plancha en lo ancho, acero oscuro en los perfiles; el óxido come desde los cantos
 float an=min(vC.z,vC.w),capa=vK==4||pinta?8.:10.;vec2 uv=q*.42+vS*7.;vec3 c=texture(tPiel,vec3(uv,capa)).rgb;c*=c;vec4 r=texture(tRel,vec3(uv,capa));
 vec4 m1=texture(tRuido,q*.31+vS*3.),m2=texture(tRuido,q*vec2(1.3,.55)+vS*5.);
 float canto=cano?1.:min(vC.z-abs(q.x),vC.w-abs(q.y)),ox=smoothstep(.50,.80,m1.r*.55+m2.g*.55+(pinta||vK==4?.22*exp(-canto*26.):.06)-.02);
 float metal=.55,ru=mix(r.z,.5,.4);vec2 nx=(r.xy*2.-1.)*1.2;
 if(vK==0)c=mix(c*1.5,vec3(.085,.09,.10),.35);else if(vK==4)c*=vec3(.26,.30,.35);
 if(pinta){ // franjas a 45 grados, con la pintura saltada
  float g=cano?q.x*1.15:(q.x+q.y)*1.55,w=fwidth(g),s=mix(smoothstep(-w,w,abs(fract(g)-.5)-.25),.5,smoothstep(.35,.9,w));
  float falta=smoothstep(.60,.68,m2.b*.6+m1.g*.5+.12*exp(-canto*22.));c=mix(mix(uPb,uPa,s)*(.55+.6*m1.b),c*.35,falta);metal=.55*falta;ru=mix(.34,.6,falta);}
 if(vK==5){float falta=smoothstep(.60,.68,m2.b*.6+m1.g*.5+.12*exp(-canto*22.));c=mix(uPa*(.6+.55*m1.b),c*.35,falta);metal=.5*falta;ru=mix(.36,.62,falta);}
 if(vK==3){c=vec3(.012);metal=0.;ru=.3;ox*=.1;}
 c=mix(c,mix(vec3(.15,.045,.013),vec3(.05,.018,.009),m2.r),ox*.85);metal*=1.-ox;ru=mix(ru,.85,ox);nx+=(m2.rg-.5)*ox*.7;
 // --- remaches por los bordes largos de las planchas
 float ao=1.;if(!cano&&an>.09&&vK!=3&&lej<26.){bool alto=vC.w>vC.z;vec2 e=alto?q.yx:q;float M=alto?vC.z:vC.w,ce=an<.16?.15:.2;vec2 d=vec2(mod(e.x+ce*.5,ce)-ce*.5,(M-abs(e.y)-.045)*-sign(e.y));float l=length(d)/.021,k=smoothstep(26.,14.,lej);
  ao=1.-.6*k*smoothstep(1.9,1.,l);if(l<1.){vec2 b=d/.021*l*k;nx+=alto?b.yx:b;ao=1.;c=mix(c,c*1.35,k);}}
 // --- lluvia: película que afina el brillo e hilos que bajan
 float hi=smoothstep(.55,.8,texture(tRuido,vec2(dot(vL,vec3(1.,0.,1.))*1.7,vL.y*.35+uT*.3)).g)*(1.-abs(Ng.y));ru=clamp(ru*mix(.62,.35,hi),.12,1.);nx+=vec2(hi*.12,0.);
 vec3 N=normalize(Ng+T*nx.x+B*nx.y);
 // --- luz: resplandor de la ciudad por abajo, nubes por arriba, foco del tren de frente, postes y el propio neón
 float nv=max(dot(N,V),0.);vec3 F0=mix(vec3(.04),c,metal),al=c*(1.-metal),R=reflect(-V,N),Fr=F0+(1.-F0)*pow(1.-nv,5.)*(1.-ru*.7);
 vec3 dif=mix(vec3(.19,.095,.075),vec3(.10,.095,.19),N.y*.5+.5)*1.5,esp=colorNiebla(R)*(1.6+2.2*smoothstep(.1,-.15,abs(R.y)-.12))*Fr*1.4;
 ${luz}
 for(int i=0;i<3;i++){vec3 e=uB[i]-uA[i];float ll=dot(e,e);if(ll<.01)continue;vec3 h=uA[i]+e*clamp(dot(vL-uA[i],e)/ll,0.,1.)+vec3(0.,0.,.07)-vL;float d=length(h);h/=d;vec3 k=uNeon*.62/(.10+d*1.6+d*d*1.4);dif+=k*clamp(dot(N,h)*.7+.3,0.,1.);
  vec3 g=uA[i]-vL;float t=clamp((dot(g,R)*dot(R,e)-dot(g,e))/max(ll-dot(R,e)*dot(R,e),.001),0.,1.);g+=e*t;float gd=length(g);esp+=k*ggx(N,V,g/gd,max(ru,.2))*(F0+.05)*1.6;}
 for(int i=0;i<2;i++){vec3 l=uDesP[i].xyz-vW;float d=length(l);if(d<uDesP[i].w){l/=d;float k=1.-d/uDesP[i].w;dif+=uDesC[i]*k*k/(1.+d*d*.35)*max(dot(N,l),0.);}}
 sale=vec4(niebla((al*dif+metal*c*dif*.35)*ao+esp*mix(.6,1.,ao)*(vK==3?.22:1.),vW),1.); // el letrero casi no brilla: si no, los postes borran las flechas
}`;

export function crea({ escena, trazado, mundo }) {
  const M = trazado.moviles; if (!M) return {};
  const tope = M.tipos.length * (Math.ceil((M.hasta - M.desde) / M.cada) + 1), U = mundo.U, G = {}, v = c => new THREE.Vector3(...c), nada = [0, 0, 0];
  for (const q of M.tipos) if (!G[q.tipo]) {
    const { malla, tubos } = portico(q.tipo, q.caja, q.hondo), iz = new THREE.InstancedBufferAttribute(new Float32Array(tope), 1).setUsage(THREE.DynamicDrawUsage);
    malla.setAttribute('iz', iz); malla.instanceCount = 0;
    const usa = {}; for (const k of ['tPiel', 'tRel', 'tRuido', 'uT', 'uFarol', 'uDesP', 'uDesC']) usa[k] = U[k];
    const A = [0, 1, 2].map(i => v(tubos[i] ? tubos[i][0] : nada)), B = [0, 1, 2].map(i => v(tubos[i] ? tubos[i][1] : nada));
    const material = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: fragmento(LUZ_TREN), uniforms: { ...usa, tLetrero: U.tLetrero, uPan: { value: new THREE.Vector4() }, uVivo: { value: 1 }, uNace: { value: new THREE.Vector2(M.desde, M.nace || .001) }, uNeon: { value: v(NEON[q.tipo]) }, uPa: { value: v(PINTA[q.tipo][0]) }, uPb: { value: v(PINTA[q.tipo][1]) }, uA: { value: A }, uB: { value: B } } });
    const t = new THREE.Mesh(malla, material); t.frustumCulled = false; t.matrixAutoUpdate = false; escena.add(t); G[q.tipo] = { t, malla, material, iz };
  }

  return {
    cuadro(est, dt, a) {
      for (const k in G) G[k].malla.instanceCount = 0;
      const atras = (est.movilD || 0) * (1 - a);
      for (const c of est.moviles) { const g = G[c[6]]; g.iz.array[g.malla.instanceCount++] = c[2] - atras; }
      for (const k in G) { G[k].iz.needsUpdate = true; G[k].t.visible = G[k].malla.instanceCount > 0; }
    },
    suelta() { for (const k in G) { escena.remove(G[k].t); G[k].malla.dispose(); G[k].material.dispose(); } },
  };
}
