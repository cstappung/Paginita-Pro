/* FILO, Los Canales: el agua. Un solo plano a la altura `agua` de la zona: ahí
   está también el espejo de la escena (mundo.js), así que refleja la ciudad de
   verdad. En «baja» no hay espejo: se reflejan a mano los letreros cercanos.
   También la crecida: el muro de agua que en esta zona hace de Apagón. */
import * as THREE from 'three';
import { NIEBLA } from '../materiales.js';

const N = 8;                       // ondas vivas a la vez (salpicones)
const RUIDO = `uniform sampler2D tRuido;uniform float uT;
float ru(vec2 p){return textureLod(tRuido,p,0.).r;}`;

export function crea(ctx, alto) {
  const U = ctx.mundo.U, G = new THREE.Group(), cosas = [], onda = Array.from({ length: N }, () => new THREE.Vector4(0, 0, -99, 0)); let sig = 0, t = 0;
  const u = { ...U, uOnda: { value: onda }, uAgua: { value: alto }, uTe: { value: 0 } };
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, vertexShader: `out vec3 vW;uniform float uAgua;void main(){vW=vec3(position.x+cameraPosition.x,uAgua,position.z+cameraPosition.z);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
    fragmentShader: `in vec3 vW;out vec4 sale;uniform sampler2D tRef,tLetrero;uniform float uRef,uPlano,uTe;uniform vec2 uRes;uniform int uCal;uniform vec3 uLc[5],uLu[5],uLv[5],uLk[5];uniform vec4 uLe[5],uDesP[2],uOnda[${N}];uniform vec3 uDesC[2];
${RUIDO}${NIEBLA}
vec2 pend(vec2 p){ // hacia dónde se inclina el agua: dos capas de ruido que corren en contra
 vec2 a=p*.021+vec2(.004,.011)*uT,b=p*.067-vec2(.017,.006)*uT;float e=.012;
 vec2 g=vec2(ru(a+vec2(e,0.))-ru(a-vec2(e,0.)),ru(a+vec2(0.,e))-ru(a-vec2(0.,e)))*1.1;
 g+=vec2(ru(b+vec2(e,0.))-ru(b-vec2(e,0.)),ru(b+vec2(0.,e))-ru(b-vec2(0.,e)))*.7;return g;}
vec2 gota(vec2 p){vec2 c=floor(p);float h=azar(c),t=fract(uT*1.3+h),e=floor(uT*1.3+h);vec2 a=vec2(azar(c+e*7.1),azar(c-e*3.7));vec2 d=fract(p)-.3-.4*a;float l=length(d),x=l-t*.42;return d/(l+.01)*sin(x*60.)*exp(-x*x*380.)*(1.-t);}
void main(){
 vec3 v=vW-cameraPosition;float l=length(v);vec3 d=v/l;float cerca=smoothstep(70.,6.,l);
 vec2 g=pend(vW.xz)*mix(.25,1.,cerca);if(uCal>0&&l<26.)g+=(gota(vW.xz*1.5)+gota(vW.xz*2.3+7.))*.16*smoothstep(26.,5.,l);
 float esp=0.;for(int i=0;i<${N};i++){vec2 q=vW.xz-uOnda[i].xy;float e=uTe-uOnda[i].z;if(e>2.4)continue;float r=length(q),x=r-e*(3.6+uOnda[i].w);float k=exp(-x*x*3.)*(1.-e/2.4)*uOnda[i].w;g+=q/(r+.1)*sin(x*7.)*k*.35;esp+=k*exp(-x*x*9.)*.5+uOnda[i].w*exp(-r*r*.7)*smoothstep(.9,0.,e);}
 vec3 n=normalize(vec3(-g.x,1.,-g.y));float nv=max(dot(-d,n),.02),F=.03+.97*pow(1.-nv,4.2);
 vec3 R=reflect(d,n);R.y=abs(R.y);vec3 re=colorNiebla(R)*1.25;
 if(uRef>.001&&abs(vW.y-uPlano)<.3){vec2 su=gl_FragCoord.xy/uRes;su.y=1.-su.y;vec2 dz=(viewMatrix*vec4(n-vec3(0.,1.,0.),0.)).xy;vec3 q=textureLod(tRef,clamp(su+vec2(dz.x*.16,-dz.y*.40),.002,.998),.6).rgb;re=mix(re,q,uRef);}
 else for(int i=0;i<5;i++){vec3 k=cross(uLu[i],uLv[i]);float den=dot(R,k),w=dot(uLc[i]-vW,k)/(abs(den)<.001?.001:den);if(w<.1||w>60.)continue;vec3 h=vW+R*w-uLc[i];vec2 e=vec2(dot(h,uLu[i])/dot(uLu[i],uLu[i]),dot(h,uLv[i])/dot(uLv[i],uLv[i]));vec2 b=smoothstep(vec2(1.5),vec2(.4),abs(e));vec2 cu=clamp(e*.5+.5,.01,.99);vec3 c=textureLod(tLetrero,mix(uLe[i].xy,uLe[i].zw,cu),3.).rgb;re=mix(re,c*c*uLk[i]*4.,b.x*b.y);}
 // el cuerpo del agua: turbia, verde azul, con vetas de espuma que muestran la corriente
 float ve=ru(vW.xz*vec2(.05,.012)+vec2(0.,uT*.012)),ve2=ru(vW.xz*vec2(.16,.05)+vec2(.3,uT*.03));float veta=smoothstep(.60,.72,ve*.55+ve2*.5)*smoothstep(60.,8.,l);
 vec3 c=vec3(.004,.018,.021)+vec3(.006,.040,.042)*pow(max(0.,g.y*2.+.3),2.)*cerca;c+=vec3(.05,.13,.13)*veta*.16;c+=vec3(.42,.62,.62)*min(esp,1.2);
 for(int i=0;i<2;i++){vec3 q=uDesP[i].xyz-vW;float e=length(q);if(e<uDesP[i].w*2.)c+=uDesC[i]*(1.-e/(uDesP[i].w*2.))*.05;}
 vec3 o=mix(c,min(re,vec3(7.))*1.15,F)+re*.05;sale=vec4(niebla(o,vW),1.);}` });
  const ge = new THREE.PlaneGeometry(1000, 1000, 5, 5).rotateX(-Math.PI / 2), agua = new THREE.Mesh(ge, m); agua.frustumCulled = false; agua.renderOrder = -1; G.add(agua); cosas.push(ge, m);

  // ---------- la crecida ----------
  const uc = { uT: U.uT, tRuido: U.tRuido, uApaga: { value: 0 }, uZ: { value: 0 }, uAlto: { value: 0 }, uK: { value: 0 } };
  const mc = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, uniforms: uc, vertexShader: `${RUIDO}uniform float uZ,uAlto;out vec3 vW;out vec2 vP;void main(){vP=uv;float x=position.x,h=uv.y;float a=ru(vec2(x*.013,uT*.05)),b=ru(vec2(x*.05+.4,uT*.21));
    float al=uAlto*(.72+.5*a+.16*b);vec3 p=vec3(x+cameraPosition.x,-5.+(al+5.)*h,uZ+3.2*(1.-h)*(1.-h)-2.6*pow(h,5.)*(.7+.6*b)+1.6*(a-.5));vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `${RUIDO}${NIEBLA}in vec3 vW;in vec2 vP;out vec4 sale;uniform float uK;void main(){float y=vP.y;float f1=ru(vec2(vW.x*.09,vW.y*.05-uT*.55)),f2=ru(vec2(vW.x*.31+.3,vW.y*.16-uT*1.1)),f3=ru(vec2(vW.x*.02,uT*.13+vW.y*.02));
    float es=smoothstep(.52,.80,f1*.55+f2*.35+y*.42+f3*.12);vec3 c=mix(vec3(.004,.022,.026),vec3(.02,.17,.17),y*y*.8+f1*.18);c+=vec3(.02,.24,.22)*smoothstep(.55,.95,y)*(1.-es);c=mix(c,vec3(.50,.66,.66)*(.45+.65*f2),es);
    float a=smoothstep(1.,.93,y+f2*.09-.03);if(a<.02)discard;sale=vec4(niebla(c,vW)*(1.+uK*.4),a);}` });
  const gc = new THREE.PlaneGeometry(240, 1, 160, 14), cre = new THREE.Mesh(gc, mc); cre.frustumCulled = false; cre.renderOrder = 6; cosas.push(gc, mc); G.add(cre);
  return {
    G,
    salpica(x, z, f = 1) { onda[sig].set(x, z, t, f); sig = (sig + 1) % N; },
    cuadro(est, dt, cam) {
      t += dt; if (t > 900) { t -= 900; for (const o of onda) o.z -= 900; } u.uTe.value = t; const s = est.inf && est.inf.n > 0 ? est.inf.sombra : 99, d = s - cam.position.z; cre.visible = s < 90 && d < 70 && est.inf.n > 0; uc.uZ.value = s; uc.uAlto.value = 4.2 + 3.4 * Math.max(0, Math.min(1, 1 - (d - 6) / 34)); uc.uK.value = Math.max(0, 1 - d / 20);
    },
    muestra(si) { cre.visible = si; }, suelta() { for (const c of cosas) c.dispose(); },
  };
}
