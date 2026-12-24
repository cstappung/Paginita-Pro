// Las texturas del mapa se hornean en la tarjeta gráfica al cargar: nada que
// bajar. Cada material es una función GLSL que da color, alto, aspereza y
// metal en un azulejo que se repite sin costura; de ahí salen el color (sRGB),
// el relieve y el mapa ORM (r: hueco, g: aspereza, b: metal).

import * as THREE from 'three';

const COMUN = /* glsl */`
precision highp float;
varying vec2 vUv; uniform int uPase; uniform sampler2D uAlto; uniform vec2 uPx; uniform float uRel;
float azar(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 azar2(vec2 p){ return vec2(azar(p+.17),azar(p+7.31)); }
float ruido(vec2 u,float per){ vec2 p=u*per,i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  #define E(a) azar(mod(i+a,per)+per*.37)
  return mix(mix(E(vec2(0,0)),E(vec2(1,0)),f.x),mix(E(vec2(0,1)),E(vec2(1,1)),f.x),f.y); }
float ruido2(vec2 u,vec2 per){ vec2 p=u*per,i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  #define F(a) azar(mod(i+a,per)+per.yx*.37)
  return mix(mix(F(vec2(0,0)),F(vec2(1,0)),f.x),mix(F(vec2(0,1)),F(vec2(1,1)),f.x),f.y); }
float fbm(vec2 u,float per){ float s=0.,a=.5; for(int k=0;k<6;k++){ s+=a*ruido(u,per); u+=.137; per*=2.; a*=.5; } return s; }
float fbm3(vec2 u,float per){ float s=0.,a=.55; for(int k=0;k<3;k++){ s+=a*ruido(u,per); per*=2.; a*=.5; } return s; }
// x: al borde más cercano, y: distancia al centro, zw: id
vec4 vor(vec2 u,float per){ vec2 p=u*per,i=floor(p),f=fract(p); float a=9.,b=9.; vec2 id=vec2(0);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),c=mod(i+g,per); float d=length(g+azar2(c)-f); if(d<a){b=a;a=d;id=c;}else if(d<b)b=d; }
  return vec4(b-a,a,id); }
float grieta(vec2 u,float per,float an){ vec2 w=u+.03*vec2(fbm3(u,per*2.),fbm3(u+.5,per*2.)); return 1.-smoothstep(0.,an,vor(fract(w),per).x); }
float sm(float a,float b,float x){ return smoothstep(a,b,x); }
`;
const FIN = /* glsl */`
void main(){
  if(uPase==2){ float a=texture2D(uAlto,vUv+vec2(uPx.x,0)).r-texture2D(uAlto,vUv-vec2(uPx.x,0)).r, b=texture2D(uAlto,vUv+vec2(0,uPx.y)).r-texture2D(uAlto,vUv-vec2(0,uPx.y)).r;
    gl_FragColor=vec4(normalize(vec3(-a*uRel,-b*uRel,1.))*.5+.5,1.); return; }
  if(uPase==3){ vec4 q=texture2D(uAlto,vUv); float s=0.; for(int k=0;k<12;k++){ float t=float(k)*2.399; s+=texture2D(uAlto,vUv+vec2(cos(t),sin(t))*uPx*(3.+float(k)*2.)).r; }
    gl_FragColor=vec4(clamp(1.-(s/12.-q.r)*2.2,.25,1.),q.g,q.b,1.); return; }
  vec3 c=vec3(.5); float a=.5,r=.8,m=0.; mat(vUv,c,a,r,m);
  if(uPase==0) gl_FragColor=vec4(a,clamp(r,.03,1.),clamp(m,0.,1.),1.); else gl_FragColor=vec4(max(c,0.),1.);
}`;

// escala: metros que cubre el azulejo; rel: cuánto pesa el relieve.
export const RECETAS = {
  ladrillo: { escala: 2, rel: 5, glsl: `
    vec2 g=u*vec2(8.,24.); float f=floor(g.y); g.x+=mod(f,2.)*.5; vec2 id=vec2(mod(floor(g.x),8.),f), q=fract(g);
    float w=.035*(fbm3(u,24.)-.5); vec2 e=min(q,1.-q)*vec2(.25,.0833); float b=sm(.004,.011,min(e.x,e.y)+w*.12);
    float z=azar(id), n=fbm(u,16.), g2=fbm(u+.3,64.);
    vec3 lad=mix(vec3(.23,.085,.055),vec3(.36,.15,.09),z); lad=mix(lad,vec3(.12,.06,.05),sm(.8,.95,azar(id+3.))); lad*=.65+.7*n;
    vec3 mor=vec3(.27,.25,.22)*(.6+.6*g2); c=mix(mor,lad,b);
    float rev=sm(.52,.6,fbm(u+.61,3.)+.08*(g2-.5)); vec3 yes=vec3(.42,.40,.35)*(.7+.5*n); c=mix(c,yes,rev);
    a=mix(b*(.5+.18*z+.25*(g2-.5)),.95+.1*(g2-.5),rev); r=.86-.1*b+.1*g2;` },
  chapa: { escala: 2.4, rel: 9, glsl: `
    float o=.5+.5*cos(u.x*6.28318*24.), n=fbm(u,5.), s=fbm3(u*vec2(1.,1.),40.), ch=ruido2(u,vec2(46.,3.))*.6+ruido2(u,vec2(90.,5.))*.4;
    float ox=sm(.50,.64,n*.62+ch*.42+.05*s); float j=sm(.988,.994,fract(u.y*2.))+sm(.012,.0,fract(u.y*2.));
    vec3 pin=mix(vec3(.20,.27,.25),vec3(.30,.36,.32),fbm3(u+.2,7.)); vec3 oxi=mix(vec3(.16,.065,.03),vec3(.34,.15,.06),fbm(u+.7,22.));
    c=mix(pin,oxi,ox); c*=.72+.4*o; c*=1.-.6*j; vec2 t=fract(vec2(u.x*12.,u.y*2.))-vec2(.5,.04); float to=sm(.10,.06,length(t*vec2(.2,1.2)*5.)); c=mix(c,vec3(.13),to*.6);
    a=o*.62+.05*s-.05*ox+to*.2; r=mix(.46,.92,ox)+.08*s; m=mix(.55,.1,ox);` },
  yeso: { escala: 3, rel: 4, glsl: `
    float n=fbm(u,4.), d=fbm(u+.4,24.), pel=sm(.57,.60,fbm(u+.13,5.)+.05*(d-.5)), g=grieta(u,5.,.02)*sm(.4,.6,fbm3(u,3.));
    vec3 p=mix(vec3(.50,.49,.41),vec3(.60,.58,.50),n)*(.8+.35*d); p*=1.-.35*sm(.5,.8,ruido2(u,vec2(40.,2.))*ruido2(u+.3,vec2(17.,3.))*1.7);
    vec3 b=vec3(.33,.30,.26)*(.6+.8*fbm(u+.8,40.)); c=mix(p,b,pel)*(1.-.7*g);
    a=.7+.06*d-.28*pel-.3*g; r=mix(.72,.95,pel);` },
  azulejo: { escala: 1.2, rel: 6, glsl: `
    vec2 g=u*8., id=floor(g), q=fract(g), e=min(q,1.-q); float b=sm(.022,.05,min(e.x,e.y)), z=azar(id), n=fbm(u,6.);
    float falta=step(.965,azar(id+9.)); float gr=grieta(u,7.,.012)*step(.72,azar(floor(id/2.)+4.));
    vec3 t=mix(vec3(.52,.56,.52),vec3(.62,.64,.58),z)*(.88+.2*n); t=mix(t,vec3(.38,.33,.2),sm(.55,.8,n)*.35);
    vec3 j=vec3(.12,.11,.09)*(.6+.8*fbm3(u,60.)); c=mix(j,t,b); c=mix(c,vec3(.3,.27,.23)*(.5+.8*fbm(u,50.)),falta*b); c*=1.-.6*gr;
    a=mix(.2,.75+.05*z,b)-falta*.45*b-.1*gr+.012*fbm3(u+z,14.); r=mix(.9,.16+.2*sm(.4,.8,n),b*(1.-falta));` },
  panel: { escala: 2.4, rel: 4, glsl: `
    float x=fract(u.x*2.), ju=sm(.012,.004,min(x,1.-x)), ra=.5+.5*cos(u.x*6.28318*40.), n=fbm(u,5.), s=fbm(u+.2,40.);
    float es=sm(.5,.75,ruido2(u,vec2(30.,2.))*.6+n*.5), ox=sm(.62,.7,n*.6+.4*fbm(u+.5,18.));
    c=mix(vec3(.50,.54,.55),vec3(.58,.62,.62),s); c=mix(c,vec3(.32,.30,.25),es*.5); c=mix(c,vec3(.25,.11,.05),ox); c*=1.-.8*ju;
    a=.6+ra*.05-.4*ju+.03*s; r=.42+.35*es+.3*ox; m=.12;` },
  hormigon: { escala: 3, rel: 4, glsl: `
    float n=fbm(u,4.), d=fbm(u+.7,40.), por=sm(.12,.05,vor(u,60.).y)*step(.6,ruido(u,20.)), g=grieta(u,3.,.012);
    vec2 q=fract(u*2.), e=min(q,1.-q); float j=sm(.006,.0015,min(e.x,e.y)); vec2 t=abs(q-.5)-vec2(.32); float ag=sm(.02,.014,length(t));
    c=mix(vec3(.24,.235,.22),vec3(.40,.39,.36),n)*(.75+.5*d); c*=1.-.45*sm(.45,.8,ruido2(u,vec2(36.,2.))*n*1.9); c*=1.-.6*j-.5*g-.4*por-.6*ag;
    a=.7+.1*d+.08*n-.3*j-.25*g-.25*por-.5*ag; r=.82+.12*d-.15*n;` },
  rejilla: { escala: 0.8, rel: 7, glsl: `
    vec2 g=u*8.; float k=mod(floor(g.x)+floor(g.y),2.); vec2 q=fract(g)-.5; q=k>.5?q:vec2(q.y,-q.x); q=mat2(.707,-.707,.707,.707)*q;
    float d=1.-sm(.05,.1,length(q*vec2(.32,1.6))); float n=fbm(u,6.), ox=sm(.52,.68,n);
    c=mix(vec3(.16,.165,.17),vec3(.23,.11,.05),ox)*(.7+.6*fbm(u,30.)); c+=.12*d*(1.-ox); a=.3+.5*d+.05*n; r=mix(.45,.85,ox)-.12*d; m=mix(.85,.3,ox);` },
  metal: { escala: 1.6, rel: 2.5, glsl: `
    float n=fbm(u,5.), d=fbm(u+.3,48.), ra=ruido2(u,vec2(6.,180.)), ox=sm(.56,.66,n+.1*(d-.5)), pic=sm(.6,.63,fbm(u+.9,14.));
    c=mix(vec3(.15,.155,.16),vec3(.22,.22,.22),d); c=mix(c,vec3(.34,.34,.35),pic*.7); c=mix(c,mix(vec3(.13,.05,.025),vec3(.30,.13,.05),d),ox);
    a=.6-.07*pic+.05*ox*d+.02*ra; r=mix(.42,.9,ox)+.12*(ra-.5); m=mix(.85,.15,ox);` },
  pintura: { escala: 1.6, rel: 2.5, glsl: `
    float n=fbm(u,5.), d=fbm(u+.3,60.), pic=sm(.63,.645,fbm(u+.9,11.)+.03*(d-.5)), ox=pic*sm(.35,.6,fbm3(u,9.)); float su=sm(.4,.85,n);
    c=vec3(.86)*(.86+.2*d)*(1.-.35*su); c=mix(c,mix(vec3(.4),vec3(.36,.15,.06),ox),pic); a=.7-.16*pic+.01*d; r=.34+.3*su+.3*pic; m=pic*(1.-ox)*.8;` },
  oxido: { escala: 1.4, rel: 4, glsl: `
    float n=fbm(u,5.), d=fbm(u+.4,34.); c=mix(vec3(.11,.045,.025),vec3(.40,.18,.07),n*.6+d*.45); c=mix(c,vec3(.10,.09,.085),sm(.55,.7,fbm(u+.6,8.))*.7);
    a=.5+.35*d; r=.9-.15*n; m=.18;` },
  madera: { escala: 1.6, rel: 5, glsl: `
    float t=floor(u.x*10.), x=fract(u.x*10.), z=azar(vec2(t,2.)); float ju=sm(.05,.015,min(x,1.-x)); vec2 v=vec2(u.x,u.y+z);
    float w=ruido2(v,vec2(30.,3.)), ve=ruido2(v+w*.03,vec2(120.,4.))*.6+ruide(v,w); float nu=sm(.16,.05,length((vec2(x-.5,fract(v.y*2.+z*3.)-.5))*vec2(.5,1.4)))*step(.5,azar(vec2(t,5.)));
    c=mix(vec3(.13,.085,.05),vec3(.31,.215,.13),ve*.7+z*.3); c=mix(c,vec3(.23,.215,.19),.45*fbm(u,4.)); c*=1.-.5*nu; c*=1.-.85*ju; a=.7*(1.-ju)+.12*ve+.05*z; r=.82+.1*ve;`,
    antes: 'float ruide(vec2 v,float w){ return .4*(.5+.5*sin((v.x*60.+w*9.)*6.28318*.25)); }' },
  arpillera: { escala: 0.5, rel: 4, glsl: `
    vec2 g=u*48.; float k=mod(floor(g.x)+floor(g.y),2.); vec2 q=fract(g); float h=k>.5?sin(q.x*3.1416):sin(q.y*3.1416); float n=fbm(u,6.);
    c=mix(vec3(.30,.225,.13),vec3(.46,.36,.22),n)*(.45+.65*h)*(.8+.4*azar(floor(g))); a=h*.6+.2*n; r=.96;` },
  carton: { escala: 1.2, rel: 2, glsl: `
    float n=fbm(u,5.), d=fbm(u,60.), l=.5+.5*sin(u.y*6.28318*70.); c=mix(vec3(.30,.215,.13),vec3(.42,.31,.19),n)*(.85+.25*d)*(.97+.05*l); c*=1.-.4*sm(.55,.75,fbm(u+.4,4.)); a=.5+.06*l+.1*d; r=.92;` },
  goma: { escala: 1, rel: 3, glsl: `float d=fbm(u,40.), n=fbm(u,6.); c=mix(vec3(.028),vec3(.075,.07,.062),n*.6+d*.4); a=.5+.2*d; r=.8+.1*d;` },
  tierra: { escala: 5, rel: 7, glsl: `
    float n=fbm(u,4.), d=fbm(u+.3,50.); vec4 v=vor(u,38.); float p=sm(.42,.2,v.y)*step(.62,azar(v.zw)); float hue=.5+.5*sin((u.x*2.+.1*n)*6.28318); 
    c=mix(vec3(.075,.052,.034),vec3(.17,.125,.082),n*.7+d*.4); c=mix(c,vec3(.22,.20,.17)*(.6+.6*azar(v.zw+2.)),p); float ch=sm(.44,.36,n); c*=1.-.45*ch;
    a=.45*n+.25*d+.35*p-.1*ch; r=mix(.95,.12,ch*.95); a=mix(a,.16,ch*.9);` },
  asfalto: { escala: 5, rel: 5, glsl: `
    float n=fbm(u,4.), d=fbm(u+.3,90.); vec4 v=vor(u,120.); float g=grieta(u,4.,.022)*sm(.38,.55,fbm3(u+.4,3.)), pi=sm(.5,.15,v.y);
    c=mix(vec3(.045,.045,.047),vec3(.095,.092,.088),n*.6+.4*d)+.05*pi*azar(v.zw); c=mix(c,vec3(.15,.12,.085),sm(.55,.75,fbm(u+.8,5.))*.6); c*=1.-.75*g;
    float ch=sm(.45,.37,fbm(u+.17,3.)); c*=1.-.5*ch; a=.6+.2*pi*azar(v.zw)+.1*d-.6*g; a=mix(a,.42,ch*.92); r=mix(.88,.05,ch);` },
  paja: { escala: 2.5, rel: 6, antes: `
    vec4 hebras(vec2 u,float per,float s){ vec2 p=u*per,i=floor(p),f=fract(p); vec4 m=vec4(0); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),c=mod(i+g,per)+s; float t=azar(c)*6.283; vec2 d=g+azar2(c+3.)-f, e=vec2(cos(t),sin(t));
      float l=abs(dot(d,vec2(-e.y,e.x))+.12*dot(d,e)*dot(d,e)*(azar(c+5.)-.5)), w=1.-smoothstep(.02,.055,l); w*=smoothstep(.95,.75,abs(dot(d,e))); float z=azar(c+8.); if(w*(.4+.6*z)>m.x) m=vec4(w*(.4+.6*z),z,w,0.); } return m; }`, glsl: `
    float n=fbm(u,4.), d=fbm(u,50.); c=mix(vec3(.10,.085,.07),vec3(.19,.165,.135),n*.6+d*.4); a=.2*d; r=.9; float cu=sm(.40,.56,fbm(u+.2,3.));
    for(int k=0;k<4;k++){ vec4 q=hebras(u,14.+float(k)*5.,float(k)*31.); float w=q.z*step(1.-cu*.95-.12,q.y+.2*float(k)*.2); vec3 h=mix(vec3(.27,.19,.075),vec3(.62,.49,.23),q.y)*(.6+.5*d); c=mix(c*(1.-.2*w),h,w); a=mix(a,.35+.13*float(k)+.1*q.y,w); r=mix(r,.72,w); }` },
  baldosa: { escala: 2.4, rel: 4, glsl: `
    vec2 g=u*8., id=floor(g), q=fract(g), e=min(q,1.-q); float b=sm(.008,.022,min(e.x,e.y)), k=mod(id.x+id.y,2.), z=azar(id), n=fbm(u,4.), d=fbm(u+.2,50.), ro=step(.93,azar(id+2.)), g2=grieta(u,8.,.02)*ro;
    vec3 t=mix(vec3(.44,.42,.34),vec3(.10,.17,.145),k)*(.8+.3*z)*(.8+.35*d); float su=sm(.42,.7,n); t=mix(t,vec3(.15,.125,.095),su*.6); c=mix(vec3(.06),t,b); c*=1.-.7*g2;
    a=.4+.35*b+.03*z-.25*g2+.02*d; r=mix(.95,.24+.5*su+.1*d,b);` },
  mojado: { escala: 4, rel: 4, glsl: `
    float n=fbm(u,4.), d=fbm(u+.7,50.), g=grieta(u,4.,.012); vec2 q=fract(u*2.), e=min(q,1.-q); float j=sm(.006,.002,min(e.x,e.y));
    c=mix(vec3(.13,.13,.12),vec3(.27,.265,.245),n)*(.75+.5*d); c=mix(c,vec3(.20,.15,.08),sm(.58,.75,fbm(u+.35,5.))*.5); c*=1.-.6*max(j,g);
    float ch=sm(.50,.42,fbm(u+.23,3.)); c*=1.-.45*ch; a=.6+.16*d-.3*max(j,g); a=mix(a,.5,ch*.96); r=mix(.6+.25*d,.035,ch);` },
  escarcha: { escala: 3, rel: 4, glsl: `
    float n=fbm(u,4.), d=fbm(u+.7,50.); vec4 v=vor(u+.02*fbm3(u,9.),16.); vec2 q=fract(u*2.), e=min(q,1.-q); float j=sm(.007,.002,min(e.x,e.y));
    c=mix(vec3(.17,.19,.20),vec3(.28,.31,.32),n)*(.75+.5*d); float h=sm(.42,.62,fbm(u+.4,3.)+.18*(1.-sm(0.,.25,v.x))*d); c=mix(c,vec3(.62,.72,.78)*(.75+.4*d),h*.85); c*=1.-.5*j*(1.-h);
    a=.5+.1*d+.14*h-.2*j+.06*h*sm(0.,.3,v.x); r=mix(.38,.62,h)-.2*sm(.35,.2,n);` },
  cascara: { escala: 1, rel: 1.6, glsl: `
    vec4 v=vor(u,90.); float p=sm(.28,.08,v.y)*step(.35,azar(v.zw)), n=fbm(u,5.), d=fbm(u+.2,70.); float pe=sm(.70,.78,fbm(u+.55,18.));
    c=vec3(.93)*(.9+.12*n)*(.95+.08*d); c=mix(c,c*vec3(.72,.52,.38),pe*.55); a=.7-.25*p+.1*d+.1*n; r=.5+.14*d+.1*p;` },
};

export function crearTexturas(renderer, lado = 1024) {
  const escena = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; escena.add(quad);
  const ani = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const alto = new THREE.WebGLRenderTarget(lado, lado, { type: THREE.HalfFloatType, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false });
  const hechas = {};
  const rt = (srgb) => {
    const r = new THREE.WebGLRenderTarget(lado, lado, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, anisotropy: ani });
    if (srgb) r.texture.colorSpace = THREE.SRGBColorSpace;
    return r;
  };
  function hornea(id) {
    if (hechas[id]) return hechas[id];
    const R = RECETAS[id];
    const mat = new THREE.ShaderMaterial({
      uniforms: { uPase: { value: 0 }, uAlto: { value: null }, uPx: { value: new THREE.Vector2(1 / lado, 1 / lado) }, uRel: { value: R.rel * lado / 1024 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `${COMUN}${R.antes || ''}\nvoid mat(vec2 u,out vec3 c,out float a,out float r,out float m){ c=vec3(.5); a=.5; r=.8; m=0.; ${R.glsl} }\n${FIN}`,
      depthTest: false, depthWrite: false, toneMapped: false,
    });
    quad.material = mat;
    const antes = renderer.getRenderTarget();
    const pinta = (pase, destino) => { mat.uniforms.uPase.value = pase; renderer.setRenderTarget(destino); renderer.render(escena, cam); };
    const color = rt(true), normal = rt(false), orm = rt(false);
    pinta(0, alto); mat.uniforms.uAlto.value = alto.texture;
    pinta(2, normal); pinta(3, orm); mat.uniforms.uAlto.value = null; pinta(1, color);
    renderer.setRenderTarget(antes); mat.dispose();
    return (hechas[id] = { map: color.texture, normalMap: normal.texture, orm: orm.texture, escala: R.escala });
  }
  return { hornea, hechas };
}
