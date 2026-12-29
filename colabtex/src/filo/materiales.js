/* Materiales de Nimbo (Ciudad). Un solo programa por grupo de la malla:
     pared()   muros, pisos y calcos: arreglo de texturas + luz calculada + agua
     cuarto()  ventanas con una pieza adentro (se ve el fondo al moverse)
     letra()   letreros, pantallas y tubos de neón
     torre()   edificios de alrededor, repetidos, con ventanas por fórmula
   Todos comparten U: cambiar un valor ahí lo cambia en toda la ciudad. */
import * as THREE from 'three';
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), f = v => ({ value: v });
/* El orden es el número de capa: el mismo CAPAS de filo3d/texturas.py. */
export const CAPAS = ['techo', 'loseta', 'hormigon', 'tabla', 'revoque', 'ladrillo', 'pintado', 'mosaico', 'chapa', 'plancha', 'acero', 'rombo', 'madera', 'lona'];
const METAL = [0, 0, 0, 0, 0, 0, 0, 0, .12, .2, .7, .7, 0, 0];

export const crea = () => ({
  uTren: f(0), uFarol: f(new THREE.Vector4()), uPaso: f(0), uCada: f(0), uCual: f(0), uLargo: f(0), // el tren: ver mundo.js
  uT: f(0), tPiel: f(null), tRel: f(null), tRuido: f(null), tCuartos: f(null), tLetrero: f(null), tCalco: f(null),
  uSeco: f(0), uAire: f(new THREE.Vector4()), // una zona bajo techo: sin lluvia, y el color de su aire (a: cuánto)
  uApaga: f(0), tRef: f(null), uRef: f(0), uPlano: f(0), uRes: f(new THREE.Vector2(1, 1)), uCal: f(2), uMetal: f(METAL),
  // dos destellos vivos (chispas, balas, tajo): posición + alcance, color
  uDesP: f([new THREE.Vector4(0, -99, 0, 1), new THREE.Vector4(0, -99, 0, 1)]), uDesC: f([v3(), v3()]),
  // La Penumbra (zonas/apagon.js): noche sin ciudad encendida, focos de los Búhos (lugar + fuerza; rumbo x, z y cuánto apunta) y el destello de quien juega
  uNoche: f(0), uFoco: f([0, 1, 2].map(() => new THREE.Vector4(0, -99, 0, 0))), uFocoD: f([0, 1, 2].map(() => new THREE.Vector4(0, -1, 0, 0))), uFlash: f(new THREE.Vector4(0, -99, 0, 1)), uFlashK: f(0),
  // los letreros cercanos, para que el agua los refleje en «baja»: centro, eje ancho, eje alto, celda, color
  uLc: f(Array.from({ length: 5 }, () => v3(0, -999, 0))), uLu: f(Array.from({ length: 5 }, () => v3(1))), uLv: f(Array.from({ length: 5 }, () => v3(0, 1))), uLe: f(Array.from({ length: 5 }, () => new THREE.Vector4())), uLk: f(Array.from({ length: 5 }, () => v3())),
});

/* `uApaga` (z, negativo; 0 = no hay): el Apagón de «Sin fin». Lo que queda de
   ese lado se queda a oscuras, con un último parpadeo en el borde; y cuando está encima,
   baja la luz de todo (`mundo.js` hace lo mismo con el cielo). */
export const NIEBLA = /* glsl */`
uniform float uApaga,uNoche;uniform vec4 uAire;
vec3 colorNiebla(vec3 d){if(uAire.a>0.)return uAire.rgb*mix(mix(.30,.07,smoothstep(0.,.55,d.y)),1.,smoothstep(.06,-.45,d.y));float h=clamp(d.y*1.6+.38,0.,1.);if(uNoche>.5)return mix(vec3(.010,.014,.024),mix(vec3(.028,.042,.080),vec3(.012,.018,.044),h),smoothstep(-.35,.10,d.y));return mix(vec3(.145,.068,.085),mix(vec3(.088,.058,.122),vec3(.040,.040,.085),h),smoothstep(-.35,.10,d.y));}
vec3 niebla(vec3 c,vec3 w){vec3 d=w-cameraPosition;float l=length(d);float k=l*(.0052+.0030*smoothstep(4.,-40.,w.y));vec3 r=mix(colorNiebla(d/l),c,exp(-k*k)*.94+.06*exp(-l*.02));if(uApaga<0.){float e=w.z-uApaga+sin(w.x*.6+w.y*1.7)*1.6,f=fract(sin(floor(w.y*.7)*12.9+floor(w.x*.4)*78.2+floor(uApaga*3.))*437.5);r*=1.+step(.72,f)*smoothstep(-9.,-1.,e)*1.4;r=mix(r,colorNiebla(d/l)*.10,smoothstep(-1.5,1.,e)*(.985-.35*step(.93,f)*smoothstep(7.,0.,e)));r*=mix(.5,1.,smoothstep(3.,26.,uApaga-cameraPosition.z));}return r;}
float azar(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
`;
/* anillos de gotas sobre un charco: devuelve la inclinación del agua */
const GOTA = /* glsl */`
vec2 gota(vec2 p){vec2 c=floor(p);float h=azar(c),t=fract(uT*1.5+h),e=floor(uT*1.5+h);vec2 a=vec2(azar(c+e*7.1),azar(c-e*3.7));vec2 d=fract(p)-.3-.4*a;float l=length(d),x=l-t*.42;return d/(l+.01)*sin(x*66.)*exp(-x*x*420.)*(1.-t);}
`;

const V_PARED = /* glsl */`
uniform float uPaso,uCada,uCual;flat out int vBl;
in vec2 uv1;in vec4 tinte;in vec4 tangente;
out vec3 vW,vN,vTn;out vec2 vU,vL;out vec3 vTi;flat out int vC;
void main(){vW=position;vW.z+=uPaso-float(gl_InstanceID)*uCada;vBl=uCada>0.?gl_InstanceID+int(uCual):0;vN=normal;vTn=tangente.xyz;vU=uv*ESCALA;vL=uv1;vTi=tinte.rgb*(255./127.);vC=int(tinte.a*255.+.5);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
/* La cuadra que se repite junto al tren cambia en cada vuelta: otros letreros, rojo por verde (también en la luz ya
   calculada; la blanca no se nota), otro color de muro y otra gente en las ventanas. En los demás tramos vBl es 0. */
const CUADRA = /* glsl */`int vuelta(int k){return ((vBl%k)+k)%k;}
vec3 cruza(vec3 c){return vuelta(2)==1?vec3(c.g,c.r,max(0.,c.b-.38*max(0.,c.g-c.r))):c;} // sin ese azul de menos el verde pasa a magenta, que es un color de los pórticos`;
const F_PARED = /* glsl */`
precision highp sampler2DArray;
in vec3 vW,vN,vTn;in vec2 vU,vL;in vec3 vTi;flat in int vC,vBl;out vec4 sale;
${CUADRA}
uniform sampler2DArray tPiel,tRel;uniform sampler2D tRuido,tLuz,tDir,tRef,tCalco,tLetrero;uniform samplerCube tCubo;
uniform float uT,uRef,uPlano,uSeco,uMetal[14];uniform vec2 uRes;uniform int uCal;uniform vec4 uDesP[2];uniform vec3 uDesC[2];
uniform vec3 uLc[5],uLu[5],uLv[5],uLk[5];uniform vec4 uLe[5];uniform vec4 uFarol;uniform float uTren;
#ifdef FILA
uniform sampler2D tFila;uniform float uFila,uFlashK;uniform vec4 uFoco[3],uFocoD[3],uFlash;
#endif
${NIEBLA}${GOTA}
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r,a2=a*a,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),.02),d=nh*nh*(a2-1.)+1.,k=a*.5;return a2/(3.1416*d*d)*nl/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k));}
void main(){
 // un cable pegado a los ojos tapa media pantalla: se deshace al acercarse
 if(vC==13&&vTi.g<.16&&distance(vW,cameraPosition)<1.6+1.8*fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5))discard;
 vec3 Ng=normalize(vN),T=normalize(vTn),B=cross(Ng,T),V=normalize(cameraPosition-vW);float lej=length(cameraPosition-vW);
#ifdef CALCO
 vec4 ca=texture(tCalco,vU);if(ca.a<.03)discard;vec3 c=ca.rgb*ca.rgb;c*=vTi;vec4 r=vec4(.5,.5,.62,.6);float metal=0.;
#else
 vec3 q=vec3(vU,float(vC));vec3 c=texture(tPiel,q).rgb;c*=c;vec4 r=texture(tRel,q);float metal=uMetal[vC];
 float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sat=(mx-mn)/max(mx,.001);vec3 ti=vTi*vTi;ti=mix(ti,vec3(dot(ti,vec3(.3,.6,.1))),.22);c*=mix(ti,vec3(1.),smoothstep(.45,.75,sat));
#endif
 float arriba=smoothstep(.55,.9,Ng.y),pie=step(abs(Ng.y),.5);
 vec2 mu=mix(vW.xz,vec2(dot(vW,vec3(-Ng.z,0.,Ng.x)),vW.y),pie);
 vec4 m1=texture(tRuido,mu*.061),m2=texture(tRuido,mu*vec2(.17,.11)+.37);
 c*=mix(.78,1.14,m1.r)*mix(1.,mix(.74,1.06,m2.g),pie*.7);
 vec2 nx=(r.xy*2.-1.)*1.15;float ru=r.z;
 // --- agua: charcos donde el piso es bajo, película en lo demás, hilos que corren por los muros
 float ch=arriba*smoothstep(.43,.55,texture(tRuido,vW.xz*.043+.13).b*.86+(.62-r.w)*.55+m2.b*.12)*(1.-uSeco);
 float agua=arriba*step(vTi.r+vTi.g+vTi.b,.02);if(agua>.5){c=vec3(.018,.026,.030);ch=1.;}
 float hilo=0.;
#ifndef CALCO
 if(uCal>0&&pie>.5&&lej<22.&&uSeco<.5){vec2 g=vec2(mu.x*1.9,mu.y*.42+uT*.33*(.6+azar(vec2(floor(mu.x*1.9*16.),3.))));vec4 h=texture(tRuido,g);hilo=smoothstep(.56,.78,h.g)*smoothstep(22.,9.,lej);nx+=vec2(h.g-.5,h.b-.5)*hilo*.5;}
#endif
 float moja=max(arriba*.62,pie*(.22+.4*smoothstep(.5,.8,m1.g)+hilo*.4))*(1.-.62*uSeco);
 c*=mix(1.,.50,moja*(1.-metal)*smoothstep(.1,.5,ru));ru=mix(ru,ru*mix(.42,.28,arriba),moja);
 nx*=1.-.45*arriba*moja;nx=mix(nx,vec2(0.),ch);if(agua>.5)nx=(texture(tRuido,vW.xz*.23+vec2(uT*.05,uT*.02)).rb-texture(tRuido,vW.xz*.31-vec2(uT*.03,uT*.06)).br)*.22;ru=mix(ru,.035,ch);c*=mix(1.,.55,ch);
 vec2 on=vec2(0.);
#ifndef FILA
 if(arriba>.5&&lej<18.&&uSeco<.5){on=(gota(vW.xz*2.7)+gota(vW.zx*3.9+7.3))*smoothstep(18.,8.,lej);nx+=on*mix(.10,.55,ch);}
#endif
 vec3 N=normalize(Ng+T*nx.x+B*nx.y);
 if(!(dot(N,N)>.5))N=abs(Ng.y)>.5?Ng:vec3(0.,1.,0.); // la malla del celular trae esquinas sin orientación: un NaN aquí mancha de negro media pantalla
 ru=clamp(ru,.03,1.);
 if(vBl!=0&&abs(vN.y)<.4){int v=vuelta(5);vec3 t=v==1?vec3(.95,.86,.70):v==2?vec3(.52,.68,.72):v==3?vec3(.80,.55,.48):v==4?vec3(.62,.62,.74):vec3(0.);if(v>0)c=mix(c,vec3(dot(c,vec3(.4,.45,.15)))*t*1.35,.8);}
 // --- luz calculada: cuánta llega (tLuz) y desde dónde (tDir)
 vec3 L=texture(tLuz,vL).rgb;L=cruza(L*L*L*8.);
#ifdef FILA
 if(uFila>.001){vec3 lf=texture(tFila,vL).rgb;L+=lf*lf*lf*8.*uFila;}
#endif
 vec3 D=texture(tDir,vL).rgb*2.-1.;float dl=min(length(D),.96);vec3 dn=D/max(length(D),.001);
 float lu=dot(L,vec3(.3,.6,.1)),ao=clamp(.45+r.w*.9,0.,1.);
 vec3 dif=L*clamp((.5+.5*dot(N,D))/max(.5+.5*dot(Ng,D),.3),.25,2.4)*ao;
 vec3 F0=mix(vec3(.04),c,metal);c*=1.-metal;float nv=max(dot(N,V),0.);
 vec4 a_=vec4(-1.,-.0275,-.572,.022)*ru+vec4(1.,.0425,1.04,-.04);float a4=min(a_.x*a_.x,exp2(-9.28*nv))*a_.x+a_.y;vec2 ab=vec2(-1.04,1.04)*a4+a_.zw;vec3 Fe=F0*ab.x+ab.y;
 vec3 esp=vec3(0.);
 if(dl>.08){float g=ggx(N,V,dn,max(ru,.16));esp+=min(L*dl*3.1416/max(dot(Ng,dn),.18)*g*(F0+(1.-F0)*pow(1.-nv,5.)),vec3(6.));}
 vec3 R=reflect(-V,N);R.y=mix(R.y,abs(R.y),arriba);
 vec3 am=textureLod(tCubo,vec3(-R.x,R.yz),ru*6.).rgb*clamp(.22+lu*2.4,0.,1.);
 if(uCal==0&&arriba>.5)am=textureLod(tCubo,vec3(-R.x,R.yz),max(ru*6.,3.2)).rgb*clamp(lu*1.2,0.,.38);
 if(uRef>.001&&arriba>.5&&abs(vW.y-uPlano)<.04){vec2 su=gl_FragCoord.xy/uRes;vec2 dz=(viewMatrix*vec4(N-Ng,0.)).xy;su.y=1.-su.y;vec3 es=textureLod(tRef,su+vec2(dz.x,-dz.y)*.16,ru*7.).rgb;float mx=max(es.r,max(es.g,es.b));es*=1.-.5*smoothstep(.35,1.6,mx)*smoothstep(.55,.85,min(es.r,min(es.g,es.b))/max(mx,.01)); /* los blancos se reflejan a la mitad: si no, tapan a los rivales */ am=mix(am,es,uRef);}
 else if(uCal==0&&arriba>.5){ // sin espejo: se busca a mano qué letrero cercano cae en el reflejo
  for(int i=0;i<5;i++){vec3 n=cross(uLu[i],uLv[i]);float den=dot(R,n);float t=dot(uLc[i]-vW,n)/(abs(den)<.001?.001:den);if(t<.1||t>40.)continue;vec3 h=vW+R*t-uLc[i];vec2 e=vec2(dot(h,uLu[i])/dot(uLu[i],uLu[i]),dot(h,uLv[i])/dot(uLv[i],uLv[i]));float s=.03+ru*1.1*t/max(length(uLu[i]),.6);vec2 b=smoothstep(vec2(1.+s),vec2(1.-s*.5),abs(e));if(b.x*b.y<=0.)continue;vec2 cu=clamp(e*.5+.5,.01,.99);if(den>0.)cu.x=1.-cu.x;vec3 k=textureLod(tLetrero,mix(uLe[i].xy,uLe[i].zw,cu),2.+ru*6.).rgb;am=mix(am,k*k*uLk[i]*4.,b.x*b.y);}}
 esp+=am*Fe*mix(1.+arriba*.4,2.3,ch);
 for(int i=0;i<2;i++){vec3 l=uDesP[i].xyz-vW;float d=length(l);if(d<uDesP[i].w){l/=d;float k=1.-d/uDesP[i].w;k*=k/(1.+d*d*.35);float nl=max(dot(N,l),0.);dif+=uDesC[i]*k*nl;esp+=uDesC[i]*k*ggx(N,V,l,max(ru,.12))*(F0+.05);}}
#ifdef FILA
 dif+=vec3(.085,.122,.205)*(.62+.38*N.y)*ao;esp+=vec3(.10,.14,.24)*Fe*(.35+.65*arriba)*.5; // luna repartida: a oscuras también se tiene que ver el piso
 /* El mismo abanico y el mismo círculo con que el motor decide si te ven: se dibujan con su borde. */
 for(int i=0;i<3;i++){if(uFoco[i].w<.01)continue;vec3 l=uFoco[i].xyz-vW;vec2 e=-l.xz;float d=length(e);if(d>27.)continue;float co=dot(e/max(d,.01),uFocoD[i].xy);float k=smoothstep(.9805,.9835,co)*smoothstep(27.,19.,d)*smoothstep(4.5,1.5,abs(l.y+1.-min(d*.10,1.8)))*uFoco[i].w;if(k<.004)continue;l/=max(length(l),.01);vec3 q=mix(vec3(1.,.70,.36),vec3(1.,.22,.08),uFocoD[i].z)*k*(1.5/(1.+d*.05));dif+=q*(.42+.58*max(dot(N,l),0.));esp+=q*ggx(N,V,l,max(ru,.22))*(F0+.04)*1.4;}
 if(uFlashK>.004){vec3 l=uFlash.xyz+vec3(0.,.7,0.)-vW;float d=length(vec3(l.x,l.y*.6,l.z));float k=smoothstep(uFlash.w,uFlash.w*.86,d)*uFlashK*(1.-.55*d/uFlash.w);l/=max(length(l),.01);vec3 q=vec3(.80,.92,1.15)*k;dif+=q*(.40+.60*max(dot(N,l),0.))*4.2;esp+=q*ggx(N,V,l,max(ru,.25))*(F0+.04);}
#endif
 // sobre el tren: los postes de la vía pasan y su luz barre el techo. uFarol: x izquierda, x derecha, alto, corrimiento
 if(uTren>.5)for(int i=0;i<2;i++){float dz=mod(vW.z-uFarol.w+20.,20.)-10.;vec3 l=vec3((i==0?uFarol.x:uFarol.y)-vW.x,uFarol.z-vW.y,-dz);float d2=dot(l,l);l/=sqrt(d2);vec3 k=vec3(.80,.88,1.)*40./(3.+d2)*(.25+.75*l.y)*smoothstep(10.,6.,abs(dz));dif+=k*max(dot(N,l),0.);esp+=k*ggx(N,V,l,max(ru,.10))*(F0+.05)*2.;}
 vec3 o=c*dif+esp;
#ifdef CALCO
 sale=vec4(niebla(o,vW),ca.a);
#else
 sale=vec4(niebla(o,vW),1.);
#endif
}`;

const F_CUARTO = /* glsl */`
in vec3 vW,vN,vTn;in vec2 vU,vL;in vec3 vTi;flat in int vC,vBl;out vec4 sale;
${CUADRA}
uniform sampler2D tCuartos,tRuido;uniform samplerCube tCubo;uniform float uT;uniform int uCal;
${NIEBLA}
void main(){
 vec3 N=normalize(vN),T=normalize(vTn),d=normalize(vW-cameraPosition);float lej=length(vW-cameraPosition);vec3 ti=vTi*(127./85.);
 vec2 ce=mod(floor(vU*4.-.0001)+vec2(vuelta(4),vuelta(3)),4.),l=fract(vU*4.-.0001);
 // rayo dentro de la pieza: caja de lado 2 y un fondo de hondo 1; la foto se tomó desde un fondo más atrás
 vec3 r=vec3(dot(d,T)*1.35,d.y*1.45,max(-dot(d,N),.02)*.62);r+=vec3(lessThan(abs(r),vec3(1e-4)))*2e-4;vec3 p=vec3(l*2.-1.,0.);
 vec3 t3=(vec3(sign(r.xy),1.)-p)/r;float t=min(t3.x,min(t3.y,t3.z));vec3 h=p+r*t;vec2 q=clamp(h.xy/(1.+h.z),-.985,.985)*.5+.5;
 vec3 im=textureGrad(tCuartos,(ce+q)/4.,dFdx(vU)*.6,dFdy(vU)*.6).rgb;im*=im;im*=2.1;
 // cortina o persiana, según la ventana
 float s=azar(floor(vW.xz*1.3)+floor(vW.y*1.7)*7.),b=ti.y;vec2 pc=l+r.xy/r.z*.03;
 if(b>.55&&b<.82){float an=.10+.30*ti.z,bo=min(pc.x,1.-pc.x);vec3 te=mix(vec3(.60,.26,.12),mix(vec3(.55,.50,.42),vec3(.12,.20,.38),step(.66,ti.z)),step(.33,ti.z));float pl=.62+.38*sin(pc.x*92.+sin(pc.y*5.+s*9.)*1.2);if(bo<an)im=te*pl*(.20+.30*pc.y)*smoothstep(0.,.03,an-bo+.012);}
 else if(b>=.82){float al=.25+.6*ti.z;if(pc.y>1.-al){float y=fract(pc.y*17.);im=mix(im*.12,vec3(.50,.44,.36)*(.35+.65*y)*.42,smoothstep(.0,.12,y));}}
 // alguien que se mueve detrás de la cortina
 if(ti.x>.4&&azar(floor(vW.zx*1.1)+floor(vW.y*1.7)*3.)>.62){float cu=sin(uT*.23+s*40.)*.55;vec2 w=(l+r.xy/r.z*.22-vec2(.5+cu*.5,0.))*vec2(1.5,1.35);w.x+=.012*sin(uT*2.2+s*9.);float g=min(length((w-vec2(0.,.80))*vec2(1.,.82))-.085,max(length((w-vec2(0.,.36))*vec2(1.25,.55))-.215,-w.y-.2));im*=mix(.13,1.,smoothstep(-.01,.035,g));}
 float tele=step(.93,s)*(.55+.45*sin(uT*7.+sin(uT*2.3)*5.));im=mix(im,im*vec3(.45,.8,1.6)*(.5+tele),step(.93,s));
 im*=ti.x;
 // vidrio: gotas que bajan y el reflejo de la calle
 vec2 g=vec2(dot(vW,T),vW.y);vec3 n=N;
 if(lej<14.){vec4 k=texture(tRuido,g*vec2(1.7,1.2)+vec2(0.,uT*.03)),k2=texture(tRuido,g*vec2(2.6,.7)+vec2(.3,uT*.21));vec2 e=(k.aa*.8+k2.ga*.25)*smoothstep(14.,5.,lej);n=normalize(N+T*(k.a-.2)*.5*e.x+vec3(0.,1.,0.)*(k.g-.5)*.22);im*=1.+(k.a-.12)*.7*e.x;}
 float fr=.045+.955*pow(1.-max(dot(-d,n),0.),5.);vec3 R=reflect(d,n);vec3 am=textureLod(tCubo,vec3(-R.x,R.yz),.8).rgb;
 sale=vec4(niebla(im*(1.-fr)+am*min(fr*1.5,.85)+vec3(.0025,.003,.005),vW),1.);
}`;

const F_LETRA = /* glsl */`
in vec3 vW,vN,vTn;in vec2 vU,vL;in vec3 vTi;flat in int vC,vBl;out vec4 sale;
${CUADRA}
uniform sampler2D tLetrero;uniform float uT;
${NIEBLA}
void main(){
 vec3 ti=vTi*(127./40.);vec2 w=vU;
 if(vC==1||vC==2){float a=dot(vW,normalize(vTn))*(vC==1?1.:-1.)-uT*5.,b=abs(w.y-.5)*2.,g=a*1.15+b*.32,an=max(fwidth(g),.02);float s=fract(g),o=smoothstep(.0,an,s)*smoothstep(.42+an,.42,s)*(.25+.75*smoothstep(.35,.0,abs(fract((a-uT*4.)*.11)-.5)));sale=vec4(niebla(ti*(.05+o*2.6),vW),1.);return;}float pant=step(.6867,w.y);vec2 gg=w*vec2(560.,700.);float lej=clamp(1.-max(fwidth(gg.x),fwidth(gg.y))*1.7,0.,1.)*pant;
 // letreros verticales: once columnas parejas en el atlas. Se toma otra palabra y se tiñe del color que ya tiene la luz del muro
 int cv=vuelta(11);float col=w.y>.3816&&w.y<.6855&&vC==0&&cv>0?floor(w.x/.0889):-1.;
 float salto=step(.987,azar(vec2(floor(uT*9.),4.)));w.x+=pant*salto*(azar(vec2(floor(w.y*110.),floor(uT*9.)))-.5)*.012;
 vec3 im=texture(tLetrero,mix(w,(floor(gg)+.5)/vec2(560.,700.),lej*.6)).rgb;im*=im;if(col>=0.){vec3 k=texture(tLetrero,vec2(mod(col+float(cv*3),11.)*.0889+fract(w.x/.0889)*.0889,w.y)).rgb;k*=k;float a=max(k.r,max(k.g,k.b)),b=min(k.r,min(k.g,k.b));vec3 t=col==0.||col==9.?vec3(1.,.07,.03):col==2.||col==6.?vec3(.05,1.,.30):vec3(.8,.9,1.);im=mix(cruza(t)*a,vec3(a),b/max(a,.001));}if(vC==3&&(max(im.r,max(im.g,im.b))<.03||length(vW-cameraPosition)<.8+2.4*fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)))discard;vec2 q=fract(gg)-.5;float pun=smoothstep(.62,.28,length(q));
 float bar=1.+.35*pant*smoothstep(.05,.0,abs(fract(w.y*6.-uT*.23)-.5));im*=mix(1.,pun*1.65+.05,lej)*bar;
 // de vez en cuando un tubo falla
 float par=1.-(1.-pant)*step(.88,vL.x)*step(.74,azar(vec2(floor(uT*13.),vL.x*91.)))*.75*step(dot(ti,vec3(1.)),3.6);
 vec3 V=normalize(cameraPosition-vW);im*=mix(1.,.55+.45*abs(dot(V,normalize(vN))),pant);
 vec3 mu=vec3(0.);if(uNoche>0.&&pant>0.&&dot(ti,vec3(1.))<.5){vec2 m=abs(fract(vU*vec2(12.,18.))-.5);float j=smoothstep(.5,.47,max(m.x,m.y));mu=(im*vec3(.034,.044,.066)+vec3(.006,.009,.016)+vec3(.11,.15,.24)*pow(1.-abs(dot(V,normalize(vN))),3.))*(.45+.55*j);} // pantalla sin corriente: vidrio y luna
 sale=vec4(niebla(im*ti*mix(4.6,1.75,pant)*par+mu,vW),1.);
}`;

/* torres: cada caja decide sus ventanas por ruido; las cercanas muestran la pieza */
const V_TORRE = /* glsl */`
in vec4 iA;in vec4 iB;out vec3 vW,vN;out vec3 vP;flat out vec4 vA,vB;uniform float uPaso,uLargo;
void main(){vec3 p=position*iB.xyz,a=iA.xyz;p.y-=iB.y*.5;vB=iB;if(iB.w>1.)vB.w-=1.;else if(uLargo>0.){float o=cameraPosition.z-uLargo*.74;a.z=mod(a.z+uPaso-o,uLargo)+o;}vW=p+a;vN=normal;vP=p;vA=iA;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
const F_TORRE = /* glsl */`
precision highp sampler2DArray;
in vec3 vW,vN,vP;flat in vec4 vA,vB;out vec4 sale;
uniform sampler2DArray tPiel,tRel;uniform sampler2D tCuartos,tRuido;uniform samplerCube tCielo;uniform float uT;uniform int uCal;
${NIEBLA}
void main(){
 vec3 N=normalize(vN),d=normalize(vW-cameraPosition);float lej=length(vW-cameraPosition),s1=vA.w,s2=vB.w;vec3 c,luz;vec3 em=vec3(0.);
 vec3 T=abs(N.x)>.5?vec3(0.,0.,-sign(N.x)):vec3(sign(N.z),0.,0.);float an=dot(vP,T)+(abs(N.x)>.5?vB.z:vB.x)*.5,W=abs(N.x)>.5?vB.z:vB.x,al=-vP.y;
 float cap=s1<.28?2.:s1<.5?4.:s1<.66?6.:s1<.82?7.:s1<.92?5.:3.;vec3 tin=cap==4.?mix(vec3(.36,.52,.52),vec3(.62,.40,.28),step(.5,s2)):cap==6.?mix(vec3(.40,.44,.56),vec3(.58,.52,.40),s2):cap==7.?mix(vec3(.10,.26,.30),vec3(.34,.14,.12),step(.5,s2)):vec3(1.);
 if(N.y>.5){c=texture(tPiel,vec3(vW.xz*.25,0.)).rgb;c*=c*.6;sale=vec4(niebla(c*vec3(.10,.08,.14)+textureLod(tCielo,reflect(d,N)*vec3(-1.,1.,1.),3.).rgb*.05,vW),1.);return;}
 c=texture(tPiel,vec3(vec2(an,vW.y)*.3,cap)).rgb;c*=c*tin*tin*mix(.55,1.1,texture(tRuido,vec2(an,vW.y)*.05).r);
 float pw=2.3+floor(s2*4.)*.45,ph=3.05,nw=max(1.,floor((W-1.2)/pw)),m=(W-nw*pw)*.5;vec2 g=vec2((an-m)/pw,(al-1.3)/ph),i=floor(g),l=fract(g);l.y=1.-l.y;float vid=step(.72,s2);
 vec2 me=vec2(mix(.29,.46,vid),mix(.24,.40,vid));vec2 q=abs(l-vec2(.5,.52));bool den=g.x>0.&&g.x<nw&&g.y>0.;
 vec2 fw=max(fwidth(g),vec2(1e-4));vec2 k2=smoothstep(me+fw,me-fw,q);float ven=den?k2.x*k2.y:0.;
 float h=azar(i+vec2(s1*911.,s2*577.)+N.xz*17.),h2=azar(i.yx+vec2(s2*311.,s1*77.)),zo=azar(floor(i/vec2(3.,4.))+s1*53.);float on=step(h,.05+zo*zo*(.16+.42*s2)+vid*step(.90,azar(vec2(i.y,s1*99.)))*.7);
 vec3 tono=mix(vec3(1.,.56,.24),vec3(.42,.78,1.),step(.74,h2+vid*.3));tono=mix(tono,vec3(1.,.12,.5),step(.985,h2));
 // relieve barato: marco, alféizar, losa y climas
 vec2 b=q-me;float marco=smoothstep(.06,.02,max(b.x*pw,b.y*ph))*(1.-ven);c=mix(c,vec3(.035,.035,.04),marco*float(den)*step(lej,90.));
 float losa=smoothstep(.10,.06,abs(l.y-.02)*ph)*step(0.,g.y);c*=mix(1.,1.5,losa*(1.-vid));c*=1.-.45*smoothstep(.5,.0,(l.y-.02)*ph)*step(lej,120.)*(1.-vid);
 if(uNoche>.5)on=0.;vec2 cl=(l-vec2(.5+.12*sign(h2-.5),.13))*vec2(pw,ph);if(den&&vid<.5&&h2>.45&&lej<140.){vec2 e=abs(cl)-vec2(.42,.27);if(max(e.x,e.y)<0.){c=vec3(.26,.25,.23)*(.6+.8*smoothstep(-.27,.27,cl.y));if(length(cl-vec2(-.10,0.))<.21)c*=.25;}else if(cl.y<0.&&max(e.x,-cl.y-.62)<0.)c*=.55;}
 if(ven>.001){vec3 pz;if(lej<70.&&uCal>0){vec2 w=clamp((l-vec2(.5,.52))/me*.5+.5,0.,1.);vec3 r=vec3(dot(d,T)*1.2,d.y*1.3,max(-dot(d,N),.03)*.62)+2e-4;vec3 p=vec3(w*2.-1.,0.);vec3 t3=(vec3(sign(r.xy),1.)-p)/r;float t=min(t3.x,min(t3.y,t3.z));vec3 hh=p+r*t;vec2 u=clamp(hh.xy/(1.+hh.z),-.98,.98)*.5+.5;float nc=floor(h2*16.);pz=textureLod(tCuartos,(vec2(mod(nc,4.),floor(nc/4.))+u)/4.,clamp(log2(lej*.10),0.,6.)).rgb;pz*=pz;pz=mix(vec3(dot(pz,vec3(.33))),pz,.6)*tono*4.2;}else pz=tono*.85*(.55+.45*l.y);
  float in_=.25+pow(h2,3.)*1.7;vec3 R=reflect(d,N);vec3 vi=textureLod(tCielo,vec3(-R.x,R.yz),1.).rgb*(.10+.7*pow(1.-abs(dot(d,N)),4.));em=pz*on*in_+vi;c=mix(c,vec3(.004,.005,.007),ven);em*=ven;}
 // luz de la calle desde abajo, cielo violeta desde arriba y franjas de color en algunas
 float up=clamp((vW.y+40.)/90.,0.,1.);luz=mix(vec3(.40,.19,.12),vec3(.10,.085,.17),sqrt(up))*(.75+.25*N.z);
 vec3 acc=s2<.2?vec3(1.,.07,.42):s2<.4?vec3(.06,.7,1.):s2<.55?vec3(1.,.42,.10):s2<.65?vec3(.35,.12,1.):vec3(0.);if(uNoche>.5){acc=vec3(0.);luz=mix(vec3(.030,.036,.052),vec3(.050,.070,.125),sqrt(up))*(.6+.9*max(dot(N,normalize(vec3(-.36,.62,-.70))),0.));}
 if(s1>.55){float e=min(an,W-an);luz+=acc*exp(-e*.55)*.55*smoothstep(26.,0.,al);em+=acc*4.*smoothstep(.11,.05,abs(e-.22))*step(.4,al)*step(al,24.)*(1.-ven);}
 if(s1<.2){luz+=acc*exp(-al*.35)*1.1;em+=acc*4.*smoothstep(.10,.05,abs(al-.5));}
 sale=vec4(niebla(c*luz+em,vW),1.);
}`;

const base = (U, extra, vertexShader, fragmentShader, o = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...extra }, vertexShader, fragmentShader, ...o });
const fila = S => S.tFila ? { FILA: 1 } : {}; // solo la ciudad de La Penumbra trae `tFila`
const vp = e => V_PARED.replace('ESCALA', e);
export const pared = (U, S) => base(U, S, vp('32.'), F_PARED, { defines: fila(S) });            // uv en 1/1024 de baldosa, guardado como Int16 normalizado
export const calco = (U, S) => base(U, S, vp('2.'), F_PARED, { defines: { CALCO: 1, ...fila(S) }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
export const cuarto = (U, S) => base(U, S, vp('2.'), F_CUARTO);
export const letra = (U, S) => base(U, S, vp('2.'), F_LETRA, { side: THREE.DoubleSide });
export const torre = (U, S) => base(U, S, V_TORRE, F_TORRE);

/* Junta las texturas en dos arreglos, dibujándolas en la tarjeta. El color va
   como raíz cuadrada (8 bits alcanzan para lo oscuro); el relieve sale de un
   mosaico gris 2×2: normal x, normal y, rugosidad, cavidad. */
export function junta(render, colores, relieves, lado) {
  const n = colores.length, op = { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: false, depthBuffer: false, anisotropy: Math.min(8, render.capabilities.getMaxAnisotropy()) };
  const A = new THREE.WebGLArrayRenderTarget(lado, lado, n, op), B = new THREE.WebGLArrayRenderTarget(lado, lado, n, op);
  const vs = 'out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', g = new THREE.PlaneGeometry(2, 2), esc = new THREE.Scene(), cam = new THREE.Camera();
  const mc = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, uniforms: { t: f(null) }, vertexShader: 'in vec3 position;' + vs, fragmentShader: 'precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;void main(){o=vec4(pow(texture(t,u).rgb,vec3(1.1)),1.);}' });
  const mr = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, uniforms: { t: f(null) }, vertexShader: 'in vec3 position;' + vs, fragmentShader: 'precision highp float;in vec2 u;out vec4 o;uniform sampler2D t;void main(){vec2 k=1./vec2(textureSize(t,0)),v=clamp(u*.5,k*.5,.5-k*.5);o=vec4(texture(t,v+vec2(0.,.5)).r,texture(t,v+.5).r,texture(t,v).r,texture(t,v+vec2(.5,0.)).r);}' });
  const q = new THREE.Mesh(g, mc); q.frustumCulled = false; esc.add(q); const antes = render.getRenderTarget(), au = render.autoClear; render.autoClear = false;
  for (const [R, L, m] of [[A, colores, mc], [B, relieves, mr]]) { q.material = m; L.forEach((t, i) => { m.uniforms.t.value = t; R.texture.generateMipmaps = i === n - 1; render.setRenderTarget(R, i); render.render(esc, cam); t.dispose(); }); }
  render.setRenderTarget(antes); render.autoClear = au; g.dispose(); mc.dispose(); mr.dispose();
  return { piel: A.texture, relieve: B.texture, suelta() { A.dispose(); B.dispose(); } };
}
