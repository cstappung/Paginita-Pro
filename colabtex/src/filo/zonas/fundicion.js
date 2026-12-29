/* FILO, La Fundición (10.000 a 15.000 m de «Sin fin»): lo que se ve y no viene
   en la ciudad horneada. La nave de alrededor, el lago de metal, las planchas,
   persianas, prensas y llamas que van a compás, la onda del Yunque, las barras
   de la Laminadora y el fogonazo del Fogonero. Aquí no se decide nada: todo sale
   de `est.compas` (motor: juegos/club/filo/zonas/fundicion.motor.js).
   Nada se crea en mitad de una carrera: hay cupos fijos y se esconden. */
import * as THREE from 'three';
import { NIEBLA } from '../materiales.js';
import R from '../../../../juegos/club/filo/zonas/fundicion.motor.js';
import * as rivales from './rivales-fundicion.js';

const { TIEMPO } = R.F, HONDO = 9;               // de la pasarela al metal: el mismo número que en filo3d/fundicion.py
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
const VANO = 16, VANOS = { baja: 9, media: 14, alta: 18 }, CUPO = { nave: 420, cosas: 160, llamas: 260, chispas: 340 };
const ARD = /* glsl */`
vec3 arde(float t){return mix(mix(vec3(.030,.008,.004),vec3(1.15,.09,.012),smoothstep(.12,.5,t)),mix(vec3(3.4,.72,.07),vec3(6.2,2.9,.55),smoothstep(.78,1.,t)),smoothstep(.45,.82,t));}`;

export function crea(ctx, zona) {
  const { camara } = ctx, TRAMOS = zona.tramos, escena = new THREE.Group(), U = ctx.mundo.U, suelta = []; let cal = ctx.calidad, tranquilo = !!ctx.ajustes?.tranquilo;
  ctx.escena.add(escena); const RIV = rivales.crea(ctx, escena, zona);
  const uH = { value: 720 }, uGolpe = { value: 0 }, uTi = { value: 0 }, comun = { ...U, uH, uGolpe, uTi };
  const pinta = (vertexShader, fragmentShader, o = {}) => { const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: comun, vertexShader, fragmentShader: 'precision highp sampler2DArray;out vec4 sale;' + fragmentShader, ...o }); suelta.push(m); return m; };
  const LUZ = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide };
  const malla = (g, m, orden = 0) => { const q = new THREE.Mesh(g, m); q.frustumCulled = false; q.matrixAutoUpdate = false; q.renderOrder = orden; escena.add(q); suelta.push(g, { dispose: () => escena.remove(q) }); return q; };
  /* Copias de una forma: `n` atributos de cuatro números cada una. */
  function copias(geo, cupo, nombres) {
    const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k of ['position', 'normal', 'uv']) if (geo.attributes[k]) g.setAttribute(k, geo.attributes[k]);
    const A = nombres.map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cupo * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }); g.instanceCount = 0; let n = 0;
    return { g, limpia() { n = 0; }, pon(...v) { if (n >= cupo) return; v.forEach((q, i) => A[i].array.set(q, n * 4)); n++; }, sube() { g.instanceCount = n; for (const a of A) { a.clearUpdateRanges?.(); a.addUpdateRange?.(0, n * 4); a.needsUpdate = true; } }, get n() { return n; } };
  }

  // ---------- fierro: nave y piezas que se mueven, un solo programa ----------
  /* a: centro y clase · b: tamaño y brillo · c: tinte y dato · d: giro, borde del que cuelga (±1 en x), seña, familia
     clases: 0 fierro, 1 plancha, 2 persiana, 3 prensa, 4 lámpara, 5 celosía, 6 muro del fondo, 7 alto horno, 8 techo */
  const FIERRO = pinta(/* glsl */`in vec4 a,b,c,d;out vec3 vW,vN,vP,vS,vO;flat out vec4 vC,vD;flat out vec2 vK;
void main(){vec3 p=position*b.xyz,n=normal;if(d.x!=0.){float s=sin(d.x),k=cos(d.x);vec2 o=vec2(b.x*.5*d.y,b.y*.5);vec2 q=p.xy-o;p.xy=vec2(q.x*k-q.y*s,q.x*s+q.y*k)+o;n.xy=vec2(n.x*k-n.y*s,n.x*s+n.y*k);}
 vO=normal;vP=position*b.xyz;vS=b.xyz;vN=n;vW=p+a.xyz;vC=c;vD=d;vK=vec2(a.w,b.w);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, /* glsl */`
in vec3 vW,vN,vP,vS,vO;flat in vec4 vC,vD;flat in vec2 vK;uniform sampler2DArray tPiel,tRel;uniform sampler2D tRuido;uniform float uT,uGolpe,uTi;uniform vec4 uDesP[2];uniform vec3 uDesC[2];
${NIEBLA}${ARD}
void main(){
 vec3 N=normalize(vN),V=cameraPosition-vW;float lej=length(V);V/=lej;int k=int(vK.x+.5);vec3 an=abs(vO);
 vec2 q=k==7?vec2(atan(vP.x,vP.z)*vS.x*.5,vP.y):an.y>.5?vP.xz:an.x>.5?vP.zy:vP.xy;vec2 me=an.y>.5?vS.xz:an.x>.5?vS.zy:vS.xy;
 float capa=k==1?11.:k==2?8.:k==6?8.:k==7?9.:k==5?9.:9.;vec2 u=q/(k==6||k==7?5.:2.2);
 vec3 al=texture(tPiel,vec3(u,capa)).rgb;al*=al;vec4 r=texture(tRel,vec3(u,capa));vec4 ru=texture(tRuido,q*.06+vC.w);
 al*=vC.rgb*mix(.6,1.2,ru.r);vec3 em=vec3(0.);
 if(k==5){vec2 e=an.x>.5||an.z>.5?vec2(vP.y,abs(vS.x)>abs(vS.z)&&an.z>.5?vP.x:vP.z):q;float A=vS.y,L=max(vS.x,vS.z);bool par=A>L;float h=par?(abs(vS.x)>=abs(vP.x)*2.&&an.z>.5?vP.x:vP.z):vP.y,la=par?vP.y:(vS.x>vS.z?vP.x:vP.z),H=(par?L:A)*.5;
  float t=abs(fract(la/(H*2.6))-.5)*2.;float dg=abs(h/H-(t*2.-1.));if(abs(h)<H*.80&&dg>.22&&abs(t-.5)<.46&&an.y<.5)discard;}
 // tangentes por eje: alcanza para el relieve
 vec3 T=an.y>.5?vec3(1.,0.,0.):an.x>.5?vec3(0.,0.,1.):vec3(1.,0.,0.),B=an.y>.5?vec3(0.,0.,1.):vec3(0.,1.,0.);vec2 nx=(r.xy*2.-1.)*1.1;if(k<6||k==8)N=normalize(N+T*nx.x+B*nx.y);
 float franja=0.;vec2 bo=me*.5-abs(q);
 if(k==3&&an.y<.5&&vP.y<-vS.y*.5+.62)franja=1.;if(k==1&&an.y<.5)franja=1.;
 if(franja>.5){float s=step(.5,fract((q.x+q.y)*1.25));al=mix(vec3(.62,.36,.03),vec3(.012),s)*mix(.55,1.1,ru.g);}
 // luz: el metal desde abajo, lámparas frías desde arriba
 float aba=clamp(.5-.5*N.y,0.,1.),alto=clamp((vW.y-cameraPosition.y+12.)/40.,0.,1.);
 vec3 L=vec3(1.25,.36,.075)*(.10+aba*aba*1.0)*mix(1.,.28,alto)*(1.+uGolpe*.5)+vec3(.30,.38,.50)*(.05+.40*max(N.y,0.))*(k<4?1.35:.5);
 L+=vec3(.9,.27,.06)*.11*abs(N.x);if(k>4)L*=.62;
 vec3 H=normalize(V+vec3(.15,.9,.1));float br=pow(max(dot(N,H),0.),mix(60.,8.,r.z));vec3 es=vec3(.55,.68,.85)*br*(1.-r.z)*(k<4?1.1:.25);H=normalize(V+vec3(0.,-1.,.25));es+=vec3(1.6,.42,.08)*pow(max(dot(N,H),0.),14.)*(1.-r.z)*.6;
 for(int i=0;i<2;i++){vec3 l=uDesP[i].xyz-vW;float d=length(l);if(d<uDesP[i].w){float g=1.-d/uDesP[i].w;L+=uDesC[i]*g*g/(1.+d*d*.35)*max(dot(N,l/d),0.);}}
 vec3 o=al*L*mix(.55,1.,r.w)+es*.35;
 if(k==1||k==2){ // el borde dice cuánto le queda: celeste o ámbar parejo; rojo y tiritando justo antes de irse
  float b=smoothstep(.13,.07,min(bo.x,bo.y))*(k==1?step(.5,an.y):1.);vec3 co=vD.w<.5?vec3(.10,1.05,1.9):vec3(1.9,.74,.05);co=mix(co,vec3(2.6,.10,.03)*(.35+.65*step(.5,fract(uTi*9.))),vD.z);em+=co*b*vK.y;if(k==1&&an.y>.5){float g=smoothstep(.06,.02,abs(abs(q.x)-me.x*.28))*step(abs(q.y),me.y*.42);em+=co*g*.22*vK.y;}
  if(k==2){float y=vP.y+vS.y*.5;o*=.75+.25*smoothstep(.0,.1,abs(fract(y*2.2)-.5));}}
 if(k==3){em+=arde(clamp(vK.y,0.,1.))*smoothstep(.55,0.,vP.y+vS.y*.5)*(an.y>.5?.9:.55);em+=vec3(2.6,.12,.03)*step(abs(vP.y+vS.y*.5-.72),.045)*step(an.y,.5)*vD.z;}
 if(k==4){em+=vC.rgb*vK.y;o*=0.;}
 if(k==6){ // muro lejano: naves de máquinas con ventanales y bocas de horno
  vec2 g=q+vec2(vC.w*37.,vS.y*.5);vec2 ce=floor(g/vec2(8.,7.)),l=fract(g/vec2(8.,7.));float h=azar(ce+vC.w*7.),v=step(abs(l.x-.5),.34)*step(abs(l.y-.55),.24);float re=step(.10,fract(l.x*8.))*step(.09,fract(l.y*5.));
  vec3 co=h>.62?vec3(1.1,.30,.045):vec3(.16,.22,.28);em+=co*v*re*step(.60,h)*(.2+h*.7);float col=smoothstep(.055,.03,abs(l.x-.02));o*=1.+col*.8;
  float bq=step(abs(l.x-.5),.22)*step(g.y,9.)*step(3.6,g.y)*step(.45,azar(ce*vec2(1.,0.)+vC.w*3.));em=mix(em,arde(.80+.2*texture(tRuido,g*.09+vec2(0.,-uT*.08)).r+uGolpe*.1)*.9,bq*step(.08,fract(g.x*1.3)));}
 if(k==7){float y=vP.y+vS.y*.5,an_=atan(vP.x,vP.z);o*=1.-.45*smoothstep(.10,.03,abs(fract(y/3.4)-.5));float b=step(abs(y-5.2),.8)*step(.45,fract(an_*2.86));em+=arde(.86+.14*uGolpe)*b;em+=arde(.62+.3*ru.g)*smoothstep(.12,.0,abs(y-11.4))*.6;float s=smoothstep(.05,.02,abs(fract(an_*1.909)-.5))*step(12.,y);em+=arde(.55)*s*.5*step(.5,azar(vec2(floor(an_*1.909),vC.w)));}
 if(k==8){em+=vec3(.55,.70,.92)*1.5*step(abs(fract(q.x/19.)-.5),.018)*step(abs(fract(q.y/16.)-.5),.22);}
 sale=vec4(niebla(o+em,vW),1.);}`, { side: THREE.FrontSide });
  const CAJA = new THREE.BoxGeometry(1, 1, 1), CIL = new THREE.CylinderGeometry(.42, .5, 1, 28, 1, false); suelta.push(CAJA, CIL);
  const nave = copias(CAJA, CUPO.nave, ['a', 'b', 'c', 'd']), tubos = copias(CIL, 24, ['a', 'b', 'c', 'd']), cosas = copias(CAJA, CUPO.cosas, ['a', 'b', 'c', 'd']);
  const mNave = [malla(nave.g, FIERRO), malla(tubos.g, FIERRO)]; malla(cosas.g, FIERRO);

  // ---------- el lago de metal ----------
  const FZ = 34, LAGO = (() => { const g = new THREE.PlaneGeometry(1, 1, 2, FZ); g.attributes.position.setUsage(THREE.DynamicDrawUsage);
    return malla(g, pinta('out vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}', /* glsl */`in vec3 vW;uniform sampler2D tRuido;uniform float uT,uGolpe;${NIEBLA}${ARD}
void main(){vec2 p=vW.xz;float t=uT*.016;vec4 a=texture(tRuido,p*.0072+vec2(t*.5,t)),b=texture(tRuido,p*.019+(a.rg-.5)*.30+vec2(-t*.6,t*1.5)),c=texture(tRuido,p*.060+(b.gb-.5)*.20+vec2(t*.8,t*2.2));float lej=length(vW-cameraPosition);
 // costra oscura partida: por las grietas se ve el metal, y un golpe del compás las enciende
 float costra=smoothstep(.33,.47,b.r*.62+c.r*.38),g1=1.-smoothstep(.0,.055,abs(b.g*.7+c.g*.3-.5)),g2=1.-smoothstep(.0,.035,abs(c.b*.75+a.b*.25-.5));float gr=max(g1,g2*.7);
 float ca=mix(.60+.17*c.g,.13+.13*c.r,costra)+gr*mix(.10,.50,costra)*(.75+uGolpe*.5)+uGolpe*.05;vec3 o=arde(clamp(ca,0.,.97))*vec3(.80,.52,.42);sale=vec4(niebla(o,vW),1.);}`, { side: THREE.DoubleSide }), -3); })();

  // ---------- fuego: llamas del piso, fogonazo y mecheros ----------
  /* a: base y ancho · b: hacia dónde y largo · c: fuerza, semilla, azul (mechero), giro */
  const LLAMA = new THREE.PlaneGeometry(1, 1, 1, 6).translate(0, .5, 0), llamas = copias(LLAMA, CUPO.llamas, ['a', 'b', 'c']); suelta.push(LLAMA);
  malla(llamas.g, pinta(/* glsl */`in vec4 a,b,c;out vec2 vU;flat out vec4 vC;out float vN;void main(){vec3 e=normalize(b.xyz),o=a.xyz+e*b.w*position.y,v=normalize(cameraPosition-o),s=normalize(cross(e,v));float an=a.w*mix(1.,1.+c.w,position.y);o+=s*position.x*an;vU=vec2(position.x+.5,position.y);vC=c;vN=smoothstep(.3,1.6,distance(o,cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(o,1.);}`,
    /* glsl */`in vec2 vU;flat in vec4 vC;in float vN;uniform sampler2D tRuido;uniform float uT;void main(){float y=vU.y,x=(vU.x-.5)*2.;vec4 r=texture(tRuido,vec2(vU.x*.32+vC.y,y*.42-uT*1.55+vC.y*3.)),s=texture(tRuido,vec2(vU.x*.7-vC.y,y*.9-uT*2.6));x+=(r.g-.5)*1.1*y;float f=(1.-abs(x)*mix(1.05,1.5,y))*1.25-y*1.05*(1.25-vC.x*.3)+(r.r-.45)*1.0+(s.b-.5)*.5;f=smoothstep(.02,.75,f)*smoothstep(0.,.07,y+.03)*vC.x;
 vec3 c=mix(vec3(1.5,.16,.02),vec3(5.2,2.1,.42),smoothstep(.25,.95,f))*f;c=mix(c,vec3(.10,.42,1.5)*f*(1.-y),vC.z);sale=vec4(c*vN,1.);}`, LUZ), 5);

  // ---------- la onda del Yunque ----------
  const NO = 5, onda = (() => { const g = new THREE.CylinderGeometry(1, 1, 1, 96, 1, true).translate(0, .5, 0); suelta.push(g); return copias(g, NO, ['a', 'b']); })();
  malla(onda.g, pinta('in vec4 a,b;out vec2 vU;out vec3 vW;flat out vec2 vF;void main(){float s=position.y;vec3 p=vec3(position.x*(a.w-s*.35),s*b.x,position.z*(a.w-s*.35));vW=a.xyz+p;vU=vec2(uv.x*a.w*6.2832,s);vF=b.yz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}'.replace('out vec2 vU;', 'out vec2 vU;'), /* glsl */`in vec2 vU;in vec3 vW;flat in vec2 vF;uniform sampler2D tRuido;uniform float uT;void main(){float r=texture(tRuido,vec2(vU.x*.11,vU.y*.3-uT*.9)).r,y=vU.y;float k=smoothstep(1.,.05,y+r*.45)*vF.x;vec3 c=mix(vec3(1.4,.22,.03),vec3(5.,2.2,.5),smoothstep(.22,.0,y))*k;sale=vec4(c,1.);}`, LUZ), 5);
  // mancha de luz en el piso: bajo la onda, bajo las barras y donde cae una prensa
  const PLANO = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); suelta.push(PLANO); const manchas = copias(PLANO, 40, ['a', 'b', 'c']);
  malla(manchas.g, pinta('in vec4 a,b,c;out vec2 vU;flat out vec4 vC;flat out vec2 vK;void main(){vec2 p=position.xz*b.xy;p=vec2(p.x*b.w+p.y*b.z,-p.x*b.z+p.y*b.w);vU=uv*2.-1.;vC=c;vK=vec2(a.w,b.x/b.y);gl_Position=projectionMatrix*viewMatrix*vec4(a.x+p.x,a.y,a.z+p.y,1.);}', /* glsl */`in vec2 vU;flat in vec4 vC;flat in vec2 vK;uniform float uTi;void main(){float k;if(vK.x<.5)k=pow(max(0.,1.-length(vU)),1.6);else if(vK.x<1.5){vec2 e=1.-abs(vU);e.x*=vK.y;k=smoothstep(.10,.05,min(e.x,e.y))+.10*step(.5,fract((vU.x*vK.y+vU.y)*2.6));}else{float l=length(vU);k=smoothstep(1.,.94,l)*smoothstep(.74,.96,l)+.20*smoothstep(1.,.0,l);}sale=vec4(vC.rgb*k*vC.w,1.);}`, { ...LUZ, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 3);

  // ---------- barras al rojo ----------
  const BARRA = new THREE.CapsuleGeometry(.5, 1, 6, 14).rotateZ(Math.PI / 2); suelta.push(BARRA); const barras = copias(BARRA, 8, ['a', 'b']);
  malla(barras.g, pinta('in vec4 a,b;out vec3 vN,vW;out float vX;void main(){vec3 p=position;float l=sign(p.x)*max(0.,abs(p.x)-.5);p=vec3(sign(p.x)*min(abs(p.x),.5)*(b.x-b.y)+l*b.y,p.y*b.y,p.z*b.y);p=vec3(p.x*b.w+p.z*b.z,p.y,-p.x*b.z+p.z*b.w);vec3 n=vec3(normal.x*b.w+normal.z*b.z,normal.y,-normal.x*b.z+normal.z*b.w);vN=n;vX=position.x*b.x;vW=a.xyz+p;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}', /* glsl */`in vec3 vN,vW;in float vX;uniform sampler2D tRuido;uniform float uT;${NIEBLA}${ARD}void main(){vec3 V=normalize(cameraPosition-vW);float f=max(dot(normalize(vN),V),0.);float r=texture(tRuido,vec2(vX*.13,uT*.35)).r;sale=vec4(arde(clamp(.46+.44*f-.34*smoothstep(.45,.75,r),0.,.93)),1.);}`));

  // ---------- pavesas: suben del metal, siempre alrededor de quien juega ----------
  const PAV = (() => { const n = 520, p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n * 3; i++) p[i] = Math.random() * 30; for (let i = 0; i < n; i++) s[i] = Math.random(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1));
    const q = new THREE.Points(g, pinta('in float s;uniform float uT,uH;out float vK;void main(){vec3 c=cameraPosition,p=position;p.y+=uT*(1.1+2.3*s);p.x+=sin(uT*(.7+s)+s*40.)*.7;p.z+=cos(uT*.6+s*70.)*.6;p=mod(p-c,vec3(30.,20.,30.))+c-vec3(15.,10.,15.);vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;vK=(.5+.5*sin(uT*(5.+9.*s)+s*90.))*smoothstep(15.,9.,d)*smoothstep(.6,2.,d);gl_Position=projectionMatrix*m;gl_PointSize=clamp(uH*(.018+.022*s)/d,1.5,9.);}', 'in float vK;void main(){float d=length(gl_PointCoord-.5)*2.;sale=vec4(vec3(3.2,.85,.12)*max(0.,1.-d)*vK,1.);}', LUZ));
    q.frustumCulled = false; q.renderOrder = 4; escena.add(q); suelta.push(g, { dispose: () => escena.remove(q) }); return q; })();
  // chispas de los golpes: cada una sabe de dónde sale y cuándo
  const NC = CUPO.chispas, CH = { a: new Float32Array(NC * 4).fill(-99), v: new Float32Array(NC * 4) }; let sig = 0;
  const CHI = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NC * 6), 3)); const A = new Float32Array(NC * 8), B = new Float32Array(NC * 8), q = new Float32Array(NC * 2); for (let i = 0; i < NC; i++) q[i * 2 + 1] = 1; g.setAttribute('a', new THREE.BufferAttribute(A, 4)); g.setAttribute('v', new THREE.BufferAttribute(B, 4)); g.setAttribute('q', new THREE.BufferAttribute(q, 1));
    const l = new THREE.LineSegments(g, pinta('in vec4 a,v;in float q;uniform float uT;out float vK;void main(){float t=uT-a.w-q*.035,f=t/v.w;vec3 p=a.xyz+v.xyz*(t-.35*t*t)-vec3(0.,6.5*t*t,0.);vK=(t<0.||f>1.)?0.:(1.-f)*(1.-q*.7);if(vK<=0.)p=vec3(0.,-9999.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', 'in float vK;void main(){sale=vec4(mix(vec3(2.4,.34,.04),vec3(6.,3.2,1.),vK)*vK,1.);}', LUZ)); l.frustumCulled = false; l.renderOrder = 5; escena.add(l); suelta.push(g, { dispose: () => escena.remove(l) }); return { A, B, g, sucio: false }; })();
  function chispa(x, y, z, vx, vy, vz, dura) { const t = U.uT.value + Math.random() * .03; for (const o of [0, 4]) { CHI.A.set([x, y, z, t], sig * 8 + o); CHI.B.set([vx, vy, vz, dura], sig * 8 + o); } sig = (sig + 1) % NC; CHI.sucio = true; }
  function salta(x, y, z, n, f, abre = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * f * abre; chispa(x, y, z, Math.sin(a) * r, (.25 + Math.random()) * f * .8, Math.cos(a) * r, .35 + Math.random() * .55); } }

  // ---------- por dónde va la nave ----------
  /* El centro y la altura de la nave siguen al camino, en el mundo: así no se
     desliza con la cámara. Son tramos rectos de un puesto al siguiente. */
  let P = [], firma = '';
  function eje(z, o) {
    let q = P[0]; for (const p of P) if (p.z >= z - .01) q = p; else break; if (!q) { o[0] = o[1] = 0; return o; }
    const s = lim((q.z - z) / (q.L + 5), P[0] === q && z > q.z ? -9 : 0, 9); o[0] = q.x + (q.sx) * Math.min(1, Math.max(0, s)); o[1] = q.y + q.sy * Math.min(1, Math.max(0, s)); return o;
  }
  const E0 = [0, 0]; let vano = 1e9;
  function armaNave(z) {
    const i0 = Math.round(z / VANO); if (i0 === vano) return; vano = i0; nave.limpia(); tubos.limpia(); const n = VANOS[cal], z4 = [0, 0, 0, 0], F = [.30, .27, .26];
    for (let i = -3; i < n; i++) {
      const k = i0 - i, zz = k * VANO, [x, y] = eje(zz, E0), h = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1;
      for (const s of [-1, 1]) {
        const h2 = Math.abs(Math.sin(k * 7.13 + s * 3.1) * 24634.63) % 1;
        nave.pon([x + s * 43, y + 9, zz, 5], [1.7, 38, 1.7, 0], [...F, h], z4);                                    // columna de celosía
        nave.pon([x + s * 43, y + 17, zz + VANO / 2, 5], [.8, 2.2, VANO, 0], [...F, h2], z4);                      // viga del puente grúa
        nave.pon([x + s * 60, y + 10, zz + VANO / 2, 6], [1, 42, VANO, 0], [.40, .34, .31, Math.floor(h2 * 90) / 9], z4);  // muro del fondo
        nave.pon([x + s * 14, y + 24.5, zz + VANO / 2, 4], [.9, .16, 2.6, 2.6], [.62, .78, 1, 0], z4);             // lámparas en fila
        if ((k + (s > 0 ? 2 : 0)) % 4 === 0) { tubos.pon([x + s * 51, y + 4, zz, 7], [15, 29, 15, 0], [.42, .33, .29, h2], z4); nave.pon([x + s * 51, y + 21, zz, 0], [3, 8, 3, 0], [.4, .32, .28, h], z4); }
      }
      nave.pon([x, y + 26.5, zz, 5], [88, 2.4, .7, 0], [...F, h], z4); nave.pon([x, y + 31, zz + VANO / 2, 8], [124, .6, VANO, 0], [.34, .32, .31, h], z4);
    }
    nave.sube(); tubos.sube();
    const p = LAGO.geometry.attributes.position.array, paso = (n + 3) * VANO / FZ; for (let j = 0; j <= FZ; j++) { const zz = (i0 + 3) * VANO - j * paso, [x, y] = eje(zz, E0); for (let q = 0; q < 3; q++) { const w = (j * 3 + q) * 3; p[w] = x + (q - 1) * 62; p[w + 1] = y - HONDO; p[w + 2] = zz; } } LAGO.geometry.attributes.position.needsUpdate = true;
  }
  function acomoda(e) {
    if (!e?.inf) return; P = e.inf.puestos.filter(p => TRAMOS[p.k]).map(p => { const t = TRAMOS[p.k]; return { x: p.x, y: p.y, z: p.z, L: t.L, sx: t.sale[0], sy: t.sale[1], n: p.n }; }).sort((a, b) => b.z - a.z); const f = P.map(p => p.n).join(); if (f !== firma) { firma = f; vano = 1e9; }
  }

  // ---------- lo que va a compás ----------
  const G = [.72, .74, .78], O = [.50, .44, .40], N4 = [0, 0, 0, 0];
  function dibuja(e) {
    cosas.limpia(); llamas.limpia(); manchas.limpia(); onda.limpia(); barras.limpia(); const q = e.compas; if (!q) { for (const c of [cosas, llamas, manchas, onda, barras]) c.sube(); return; }
    const u = q.u, cz = camara.position.z, cx = camara.position.x;
    for (const c of q.cosas) {
      const b = c.c0, x = (b[0] + b[3]) / 2, y = (b[1] + b[4]) / 2, z = (b[2] + b[5]) / 2, w = b[3] - b[0], h = b[4] - b[1], d = b[5] - b[2]; if (z > cz + 26 || z < cz - 190) continue;
      if (c.tipo === 'placa' || c.tipo === 'persiana') {
        const f = R.desde(u, c.fam ? 2 : 0), puesta = f < 2 + R.F.sobra ? 1 - sm((f - 2 - R.F.sobra + .04) / .3) : sm((f - 3.5) / .4), por = f < 2.2 && f > 1.15 ? 1 : 0, pronto = f > 3 ? sm(f - 3) : 0, cae = f >= 2.2 && f < 3 ? sm((f - 2.2) / .3) : f >= 3.5 ? 1 - puesta : f >= 3 ? 1 : 0;
        const luz = f < 2.2 ? 1 : f > 3 ? .15 + .85 * pronto : .12;
        if (c.tipo === 'placa') {
          const s = c.fam ? 1 : -1; cosas.pon([x, y, z, 1], [w, h, d, luz], c.fam ? [...O, .3] : [...G, .1], [s * cae * 1.62, s, por, c.fam]);
          cosas.pon([x + s * (w / 2 + .12), y - .06, z, 0], [.26, .26, d + .5, 0], [.5, .42, .36, 0], N4); for (const m of [-1, 1]) { cosas.pon([x, y - .30, z + m * (d / 2 + .16), 0], [w + .5, .20, .12, 0], [.42, .36, .32, 0], N4); }
          cosas.pon([x + s * (w / 2 + .12), y + .09, z, 4], [.10, .05, d, luz * 2.2], por ? [1.3, .05, .02, 0] : c.fam ? [1, .42, .04, 0] : [.06, .6, 1, 0], N4);
        } else {                                     // la persiana baja desde su tambor
          const al = h * Math.max(.03, 1 - cae); cosas.pon([x, b[4] - al / 2, z, 2], [w, al, d, luz], c.fam ? [...O, .3] : [...G, .1], [0, 1, por, c.fam]);
          cosas.pon([x, b[4] + .35, z, 0], [.95, .8, d + .5, 0], [.5, .44, .4, 0], N4); for (const m of [-1, 1]) cosas.pon([x, y - .5, z + m * (d / 2 + .14), 0], [.42, h + 1.4, .26, 0], [.46, .40, .36, 0], N4);
        }
      } else if (c.tipo === 'prensa') {
        const s = c.s, f = R.desde(u, c.en), av = f > 2.6 ? (f - 2.6) / 1.4 : 0, by = c.caja[1], bh = c.caja[4] - by, ti = f > 3 ? Math.sin(u * 60) * .02 * (f - 3) : 0;
        cosas.pon([x + ti, by + bh / 2, z, 3], [w, bh, d, s > .9 ? .62 : .30 * (1 - f / 4)], [.62, .56, .50, c.en * .1], [0, 1, av * (.4 + .6 * (Math.sin(u * 19) > 0)), 0]);
        for (const m of [-.3, .3]) cosas.pon([x + w * m, by + bh + 5, z, 0], [.42, 10, .42, 0], [1.25, 1.2, 1.15, 0], N4); cosas.pon([x, b[4] + 5.4, z, 0], [w + 1.2, 1.5, d + .7, 0], [.55, .42, .12, .4], N4);
        for (const m of [-1, 1]) cosas.pon([x + m * (w / 2 + .32), b[4] + .6, z, 0], [.4, h + 9.5, .5, 0], [.46, .40, .36, 0], N4);
        if (c.sube > 2) manchas.pon([x, b[1] + .03, z, 1], [w, d + .3, 0, 1], [2.2, .22 + .3 * (1 - av), .03, .12 + .75 * av * av]);
      } else if (c.tipo === 'soplo') {
        const f = R.desde(u, c.en), va = c.hay ? Math.min(1, (R.F.sopla - f) / .18, .55 + f * 6) : 0, av = f > 2.7 ? (f - 2.7) / 1.3 : 0, cola = !c.hay && f < 1.35 ? 1 - (f - 1) / .35 : 0, nx = Math.max(1, Math.round(w / 1.15)), nz = Math.max(1, Math.round(d / 1.25)), lejos = Math.abs(z - cz) > 60;
        manchas.pon([x, b[1] + .035, z, 1], [w, d, 0, 1], [2.4, .42, .05, .16 + .7 * av + .5 * va]);
        for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
          if (lejos && (i + j) % 2) continue; const X = b[0] + (i + .5) * w / nx + .16 * Math.sin(i * 7 + j * 3), Z = b[2] + (j + .5) * d / nz + .16 * Math.cos(i * 5 + j * 11), se = (i * .37 + j * .61) % 1;
          if (va > 0 || cola > 0) llamas.pon([X, b[1], Z, 1.75], [0, 1, 0, (h + .5) * Math.max(va, cola * .8) * (.82 + .3 * se)], [va > 0 ? 1 : cola * .5, se, 0, -.25]);
          else llamas.pon([X, b[1], Z, .42], [0, 1, 0, .28 + .5 * av], [.35 + .65 * av, se, 1 - av, 0]);
        }
      }
    }
    for (const o of q.ondas) { const k = 1 - o.r / o.R, y = o.y + .03; onda.pon([o.x, y, o.z, o.r], [R.F.ondaAlto + .22, .35 + .65 * Math.min(1, k * 2.2), 0, 0]); manchas.pon([o.x, y, o.z, 2], [o.r * 2.04, o.r * 2.04, 0, 1], [2.6, .62, .08, .25 + .75 * k]); }
    for (const b of q.barras) {
      const alto = b.y + (b.alta ? (R.F.altaDe + R.F.altaA) / 2 : R.F.bajaAlto * .5), g = b.alta ? .36 : .34; barras.pon([b.x, alto, b.z, 0], [R.F.barraW * 2, g, b.dx, b.dz]);
      manchas.pon([b.x, b.y + .04, b.z, 0], [R.F.barraW * 2.7, b.alta ? 3.2 : 2.2, b.dx, b.dz], [2.6, .60, .07, b.alta ? .55 : 1.1]); if (Math.random() < .8) { const l = (Math.random() - .5) * 6; chispa(b.x + b.dz * l, alto, b.z - b.dx * l, b.dx * 5, 1.5 * Math.random(), b.dz * 5, .3 + .3 * Math.random()); }
    }
    for (const m of e.malos || []) if (m.vivo && m.tipo === 'fogonero' && m.estado === 'escupe') {
      const f = u - (tranquilo ? R.F.fogEscupeSuave : R.F.fogEscupe), k = Math.min(1, f / .1) * Math.min(1, Math.max(0, (R.F.fogDura - f) / .2)), y = m.y + 1.1, L = R.F.fogLargo;
      for (let i = 0; i < 9; i++) { const a = (i - 4) * .11, c = Math.cos(a), s = Math.sin(a), dx = m.fx * c - m.fz * s, dz = m.fz * c + m.fx * s; llamas.pon([m.x + m.fx * .5, y - .1 + (i % 3) * .08, m.z + m.fz * .5, .62], [dx, -.12 + .10 * (i % 3), dz, L * (.8 + .2 * ((i * 5) % 3)) * (.35 + .65 * k)], [k * .8, i * .13, 0, 2.6]); }
      manchas.pon([m.x + m.fx * 2.4, m.y + .04, m.z + m.fz * 2.4, 0], [5, 6.4, m.fx, m.fz], [2.6, .7, .09, k]);
    }
    for (const c of [cosas, llamas, manchas, onda, barras]) c.sube();
  }

  // ---------- los cuatro tiempos, bajo la mira ----------
  const PUL = document.createElement('div'); PUL.className = 'compas'; PUL.setAttribute('aria-hidden', 'true'); PUL.innerHTML = '<i></i><i></i><i></i><i></i>'; const CSS = document.createElement('style'); CSS.textContent = '.compas{position:absolute;left:50%;top:calc(50% + 64px);transform:translateX(-50%);display:flex;gap:7px;opacity:0;transition:opacity .3s;pointer-events:none;z-index:2}.compas.va{opacity:.85}.compas i{width:15px;height:4px;border-radius:2px;background:#fff3;box-shadow:0 0 2px #000a;transition:background .22s,transform .22s}.compas i.es{background:#ffb347;transform:scaleY(1.9);transition:none}.compas i:first-child.es{background:#fff1d0}'; PUL.append(CSS); ctx.caja?.append?.(PUL); let luzP = -1;

  let en = false;
  // ---------- lo que se oye ----------
  /* La nave marca el compás desde el fondo y cada máquina suena encima de su
     tiempo; la canción se acomoda a él (`acompasa`). */
  const son = (n, de, est, g = 1, mas) => ctx.sonido?.efecto(n, de ? { de, est, g, ...mas } : { g, eco: .3, ...mas });
  const medio = c => ({ x: (c.c0[0] + c.c0[3]) / 2, y: c.c0[1] + .5, z: (c.c0[2] + c.c0[5]) / 2 });
  /* La cosa más cercana que cumple, hasta 26 m adelante y 8 atrás. */
  function cerca(e, si) { let m = null, d = 1e9; for (const c of e.compas.cosas) { if (!si(c)) continue; const q = medio(c), l = e.z - q.z, D = Math.abs(l) + Math.abs(e.x - q.x) * .5; if (l > -8 && l < 26 && D < d) { d = D; m = q; } } return m; }
  function oye(ev, e) {
    if (!e.compas || !ctx.sonido) return; const t = ev[0], m = e.malos?.[ev[1]], S = m && { x: m.x, y: m.y + 1, z: m.z };
    if (t === 'tiempo') {
      const k = ev[1]; son(['martinete1', 'yunquito1', 'martinete2', 'yunquito2'][k], null, e, k % 2 ? .7 : .85); let q = cerca(e, c => c.tipo === 'prensa' && c.en === k); if (q) son('prensa', q, e, .8, { lejos: 12 });
      q = cerca(e, c => c.tipo === 'soplo' && c.en === k); if (q) son('quemador', q, e, .8, { lejos: 9 }); q = k % 2 ? null : cerca(e, c => (c.tipo === 'placa' || c.tipo === 'persiana') && c.fam === k / 2); if (q) son('placa', q, e, .8, { lejos: 10 });
    } else if (t === 'yunque') son('yunque', { x: ev[2], y: ev[3], z: ev[4] }, e, 1, { lejos: 14 });
    else if (!m?.propio) return;
    else if (t === 'avisa') son('alza', S, e, 1, { lejos: 14 });
    else if (t === 'caldera') son('caldera', S, e, 1.1, { lejos: 16 });
    else if (t === 'llama') son('llama', S, e, 1, { lejos: 12 });
    else if (t === 'barra') son('barra', S, e, 1.1, { lejos: 20 });
    else if (t === 'corta') son('funde', S, e, .9);
  }
  let uS = 0;
  function suena(e, u) {
    if (!ctx.sonido) return; ctx.sonido.lazo('horno', .5, 1); if (ctx.estado?.() !== 'juega') return;
    for (const a of [1.35, 3.35]) if (uS < a && u >= a && u - uS < 1) { const q = cerca(e, c => (c.tipo === 'placa' || c.tipo === 'persiana') && c.fam === (a > 2 ? 1 : 0)); if (q) son('tirita', q, e, .9, { lejos: 9 }); }
    if (Math.floor(u) !== Math.floor(uS) && !e.lento && !e.muerto && e.partio !== false) ctx.sonido.acompasa?.(u); uS = u;
  }

  return {
    listo: RIV.listo,
    ve(si) { escena.visible = si; if (!si) PUL.classList.remove('va'); },
    cuadro(e, dt) {
      en = !!e?.compas; PUL.classList.toggle('va', en && ctx.estado?.() === 'juega'); uH.value = ctx.render.domElement.height; if (!en) return;
      const q = e.compas, u = q.u; uTi.value = (uTi.value + dt) % 1000; uGolpe.value = tranquilo ? 0 : Math.exp(-(u % 4) * TIEMPO * 5) + .35 * Math.exp(-Math.abs((u + 2) % 4) * TIEMPO * 6);
      suena(e, u); RIV.cuadro(e, dt); armaNave(camara.position.z); dibuja(e); const p = Math.floor(u); if (p !== luzP) { luzP = p; for (let i = 0; i < 4; i++) PUL.querySelectorAll('i')[i].classList.toggle('es', i === p); }
      if (CHI.sucio) { for (const k of ['a', 'v']) { const a = CHI.g.attributes[k]; a.array.set(k === 'a' ? CHI.A : CHI.B); a.needsUpdate = true; } CHI.sucio = false; }
    },
    evento(ev, e) {
      RIV.evento(ev, e); oye(ev, e); const t = ev[0]; if (t === 'tramo' || t === 'zona') return acomoda(e); if (!e.compas) return; const m = e.malos?.[ev[1]];
      if (t === 'tiempo') { const k = ev[1]; for (const c of e.compas.cosas) if (c.tipo === 'prensa' && c.en === k && Math.abs((c.c0[2] + c.c0[5]) / 2 - e.z) < 34) { const b = c.c0, z = (b[2] + b[5]) / 2; for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, x = b[0] + Math.random() * (b[3] - b[0]); chispa(x, b[1] + .1, z + s * (b[5] - b[2]) / 2, (Math.random() - .5) * 3, 1 + Math.random() * 2.5, s * (2 + Math.random() * 5), .3 + Math.random() * .4); } if (Math.abs(z - e.z) < 14) ctx.mundo.destello((b[0] + b[3]) / 2, b[1] + .4, z, [1, .45, .12], 5); } }
      else if (t === 'yunque') { salta(ev[2], ev[3] + .1, ev[4], 34, 6, 1.3); ctx.mundo.destello(ev[2], ev[3] + .8, ev[4], [1, .5, .16], 8); }
      else if (t === 'caldera' && m) { ctx.mundo.destello(m.x + m.fx, m.y + 1.2, m.z + m.fz, [1, .5, .14], 6); salta(m.x + m.fx * .6, m.y + 1.1, m.z + m.fz * .6, 10, 3.2); }
      else if (t === 'llama' && m) ctx.mundo.destello(m.x + m.fx * 2, m.y + 1.2, m.z + m.fz * 2, [1, .5, .14], 9);
      else if (t === 'barra' && m) { salta(m.x + m.fx, m.y + (ev[2] ? 1.4 : .4), m.z + m.fz, 18, 5); ctx.mundo.destello(m.x + m.fx * 1.5, m.y + 1, m.z + m.fz * 1.5, [1, .5, .14], 7); }
      else if (t === 'barraFin') salta(ev[1], ev[2], ev[3], 14, 4.5);
    },
    reinicia(e) { RIV.reinicia(); firma = ''; acomoda(e); CHI.A.fill(-99); CHI.sucio = true; },
    calienta(si) { RIV.calienta(si); },
    ajusta(a) { tranquilo = !!a.tranquilo; },
    calidad(c) { cal = c; RIV.calidad(c); vano = 1e9; PAV.geometry.setDrawRange(0, { baja: 140, media: 320, alta: 520 }[c]); },
    suelta() { PUL.remove(); RIV.suelta(); ctx.escena.remove(escena); for (const s of suelta) s.dispose(); },
  };
}
