/* FILO, La Corona: la hora del día y la luz. Todo en la zona se ilumina con las
   mismas cuatro cosas: cielo, sol (o luna), mar de nubes y tiras de luz.
   El sombreador piensa en el mundo DERECHO: `der()` deshace la media vuelta que
   da el motor (corona.motor.js), así al darse vuelta la luz no cambia de lado. */
import * as THREE from 'three';

const C = (r, g, b) => new THREE.Color(r, g, b), f = v => ({ value: v });
/* cen, hor: cielo arriba y en el horizonte; nub, som: nube al sol y en sombra;
   sol: [rumbo, alto] en grados (0 = de frente); luz: color del sol; est:
   estrellas; ciu: la ciudad que brilla bajo las nubes; tira: fuerza de las
   tiras de luz; aur: aurora. Cada hora dura 2.500 m y después vuelve a empezar. */
const HORAS = [
  { n: 'noche', cen: C(.006, .011, .044), hor: C(.040, .062, .165), nub: C(.15, .185, .33), som: C(.016, .022, .064), sol: [-38, 34], luz: C(.52, .62, .95), est: 1, ciu: 1, tira: 1, aur: 0 },
  { n: 'alba', cen: C(.026, .038, .150), hor: C(.44, .175, .235), nub: C(.52, .27, .36), som: C(.060, .055, .165), sol: [-24, 7], luz: C(1.35, .62, .50), est: .45, ciu: .45, tira: .8, aur: 0 },
  { n: 'amanecer', cen: C(.050, .115, .36), hor: C(.66, .36, .20), nub: C(.90, .52, .32), som: C(.13, .115, .26), sol: [-30, 17], luz: C(2.5, 1.45, .80), est: 0, ciu: .1, tira: .55, aur: 0 },
  { n: 'dia', cen: C(.035, .125, .44), hor: C(.30, .46, .68), nub: C(.80, .82, .85), som: C(.17, .245, .42), sol: [-46, 42], luz: C(2.3, 2.1, 1.75), est: 0, ciu: 0, tira: .4, aur: 0 },
  { n: 'ocaso', cen: C(.040, .046, .20), hor: C(.66, .215, .130), nub: C(.74, .31, .24), som: C(.105, .070, .19), sol: [28, 9], luz: C(2.1, .85, .42), est: .2, ciu: .25, tira: .75, aur: 0 },
  { n: 'aurora', cen: C(.008, .018, .050), hor: C(.045, .10, .17), nub: C(.12, .24, .28), som: C(.016, .030, .065), sol: [34, 40], luz: C(.40, .62, .78), est: 1, ciu: .8, tira: 1, aur: 1 },
];
const LARGO = 2500, G = Math.PI / 180;

export const crea = () => {
  const U = {
    uVolt: f(new THREE.Vector3()), uOjoD: f(new THREE.Vector3()), uT: f(0), uCen: f(C(0, 0, 0)), uHor: f(C(0, 0, 0)), uNub: f(C(0, 0, 0)), uSom: f(C(0, 0, 0)), uSolD: f(new THREE.Vector3(0, 1, 0)), uLuz: f(C(0, 0, 0)),
    uEst: f(0), uCiu: f(0), uTira: f(1), uAur: f(0), uApaga: f(0), uMar: f(-34),
    tVeta: f(null), tRef: f(null), uRef: f(0), uPlano: f(0), uRes: f(new THREE.Vector2(1, 1)), tSom: f(null), uSomM: f(new THREE.Matrix4()), uSomK: f(0), uFino: f(1),
    uDesP: f([new THREE.Vector4(0, -999, 0, 1), new THREE.Vector4(0, -999, 0, 1)]), uDesC: f([new THREE.Vector3(), new THREE.Vector3()]),
  };
  /* m: metros dentro de la zona. */
  const hora = m => {
    let q = m / LARGO; if (q >= 6) q = 1 + (q - 1) % 5; const i = Math.floor(q) % 6, a = HORAS[i], b = HORAS[(i + 1) % 6] || HORAS[0]; let k = q - Math.floor(q); k = Math.max(0, Math.min(1, (k - .25) / .75)); k = k * k * (3 - 2 * k);
    for (const [u, n] of [['uCen', 'cen'], ['uHor', 'hor'], ['uNub', 'nub'], ['uSom', 'som'], ['uLuz', 'luz']]) U[u].value.lerpColors(a[n], b[n], k);
    for (const [u, n] of [['uEst', 'est'], ['uCiu', 'ciu'], ['uTira', 'tira'], ['uAur', 'aur']]) U[u].value = a[n] + (b[n] - a[n]) * k;
    const r = (a.sol[0] + (b.sol[0] - a.sol[0]) * k) * G, h = (a.sol[1] + (b.sol[1] - a.sol[1]) * k) * G; U.uSolD.value.set(Math.sin(r) * Math.cos(h), Math.sin(h), -Math.cos(r) * Math.cos(h));
  };
  hora(0); return { U, hora };
};

/* Lo común de todos los sombreadores. */
export const GLSL = /* glsl */`
uniform vec3 uVolt,uCen,uHor,uNub,uSom,uSolD,uLuz;uniform float uT,uEst,uCiu,uTira,uAur,uApaga,uMar;
vec3 der(vec3 w){return uVolt.z>.5?vec3(uVolt.xy-w.xy,w.z):w;}
#define uOjoD der(cameraPosition)
vec3 derN(vec3 n){return uVolt.z>.5?vec3(-n.xy,n.z):n;}
float azar(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
/* El cielo visto en la dirección d (derecha); ru lo desenfoca. Lo usan la
   bóveda, los reflejos y la niebla: por eso todo calza. */
vec3 cielo(vec3 d,float ru){
 float s=max(dot(d,uSolD),0.),h=d.y;vec3 c=mix(uHor,uCen,pow(clamp(h*1.15+ru*.12,0.,1.),.62));
 c+=uLuz*(pow(s,5.)*.055+pow(s,28.)*.16)*smoothstep(-.25,.1,h);
 vec3 n=mix(uSom,uNub,.42+.38*s*s);c=mix(c,mix(n,uHor,.35*smoothstep(-.35,.02,h)),smoothstep(.015+ru*.35,-.05-ru*.35,h));
 float p=mix(5200.,9.,pow(ru,.45));c+=uLuz*pow(s,p)*min(26.,.55+p*.02)*smoothstep(-.12,.0,h);return c;}
/* El Apagón visto de lejos: una muralla de noche que sube de las nubes en
   z=uApaga. La misma cuenta para cielo, nubes y agujas: con una propia en cada
   uno quedaba un hueco negro recortado contra el cielo encendido. */
vec3 noche(vec3 c,vec3 d,float l){
 if(uApaga>=0.||d.z<=.002)return c;float t=max(uApaga-uOjoD.z,.5)/d.z;vec3 p=uOjoD+d*t;
 float v=exp(-t*t*.0000075),o=sin(p.x*.021+uT*.25)*16.+sin(p.x*.057-uT*.4)*7.;
 float k=v*smoothstep(0.,26.,l-t)*(1.-smoothstep(40.,250.,p.y+o));
 return c*(1.-.97*k)+vec3(.9,.10,.04)*v*.035*exp(-abs(p.y+o*.5+22.)*.09)*smoothstep(0.,26.,l-t);}
vec3 bruma(vec3 c,vec3 p){vec3 d=p-uOjoD;float l=length(d);d/=l;float k=l*mix(.0019,.0052,smoothstep(12.,-40.,p.y));vec3 q=cielo(vec3(d.x,max(d.y*.5,-.02)+.02,d.z),.45);c=mix(q,c,exp(-k*k));
 if(uApaga<0.){float e=p.z-uApaga+sin(p.x*.6+p.y*1.7)*1.6;c*=1.-smoothstep(-1.,5.,e)*.985;c+=vec3(.9,.10,.04)*exp(-abs(e+1.)*1.5)*.5;}return c;}
`;

/* Mármol: una baldosa que se repite sin costura, hecha una vez al cargar.
   r: vetas grandes, g: nubes de tono, b: vetas finas, a: grano y alturas. */
export function veta(render) {
  const N = 1024, R = new THREE.WebGLRenderTarget(N, N, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, depthBuffer: false, anisotropy: 8 });
  const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, vertexShader: 'in vec3 position;out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;in vec2 u;out vec4 o;
  vec2 h(vec2 p,float P){p=mod(p,P);vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)+P*.013);q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy)*2.-1.;}
  float r(vec2 p,float P){vec2 i=floor(p),f=p-i,w=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(dot(h(i,P),f),dot(h(i+vec2(1,0),P),f-vec2(1,0)),w.x),mix(dot(h(i+vec2(0,1),P),f-vec2(0,1)),dot(h(i+1.,P),f-1.),w.x),w.y);}
  float fb(vec2 p,float P){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*r(p,P);p*=2.;P*=2.;a*=.5;}return s;}
  void main(){vec2 p=u*4.;vec2 q=vec2(fb(p,4.),fb(p+7.,4.));float n=fb(p+q*2.2,4.),n2=fb(p*2.+q*3.+3.,8.),n3=fb(p*4.+11.,16.);
   float v=pow(1.-min(1.,abs(n)*3.4),7.)*smoothstep(-.25,.35,n2+.15),v2=pow(1.-min(1.,abs(n2)*3.),9.)*smoothstep(-.1,.3,n3+.1);o=vec4(v,n2+.5,v2,fb(p*8.,32.)+.5);}` });
  const g = new THREE.PlaneGeometry(2, 2), e = new THREE.Scene(), q = new THREE.Mesh(g, m); q.frustumCulled = false; e.add(q); const a = render.getRenderTarget(); render.setRenderTarget(R); render.render(e, new THREE.Camera()); render.setRenderTarget(a); g.dispose(); m.dispose(); return R;
}
