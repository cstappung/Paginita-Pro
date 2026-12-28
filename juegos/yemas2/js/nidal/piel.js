// Los materiales de El Nidal: las mismas fotos del balneario (mapas/tex) con
// otro traje. Cada clase dice cómo se tiñe, qué relieve se le suma, dónde junta
// agua y cuánto espeja. Dónde moja la lluvia lo dice la rejilla de la luz (cuánto
// cielo se ve): bajo techo queda seco, salvo las clases que llevan su propia agua.
import * as THREE from 'three';
import { conLuz } from '../luz.js';
import { uTiempo } from '../ambiente.js';
import { anota, uMar, PREVIO } from '../balneario/fotos.js';

// e: metros que cubre la foto. f: de qué foto sale. Los ids sin «n_» reemplazan a
// las texturas pintadas que usan los muebles, para que todo tenga el mismo grano.
export const PIELES = {
  n_adoquin: { e: 2.6, f: 'f_adoquin', clase: 'calle' }, n_barro: { e: 4.5, f: 'f_barro', clase: 'barro' }, n_campo: { e: 6, f: 'f_pasto', clase: 'campo' }, n_ruta: { e: 4, f: 'f_asfalto', clase: 'calle' },
  n_ladrillo: { e: 2, f: 'f_ladrillo', clase: 'revoque' }, n_tabla: { e: 2.4, f: 'f_madera', clase: 'tabla' }, n_papel: { e: 3, f: 'f_yeso', clase: 'papel' }, n_damero: { e: 3, f: 'f_marmol', clase: 'damero' },
  n_azulejo: { e: 1.6, f: 'f_azulejo', clase: 'azulejo' }, n_blanco: { e: 1.6, f: 'f_azulejo', clase: 'azulejo' }, n_mojado: { e: 3.2, f: 'f_placa', clase: 'mojado' }, n_hexa: { e: 3, f: 'f_marmol', clase: 'hexa' },
  n_escarcha: { e: 3, f: 'f_placa', clase: 'escarcha' }, n_panel: { e: 2, f: 'f_metal', clase: 'panel', metal: .25 }, n_encofrado: { e: 3, f: 'f_encofrado', clase: 'muro' }, n_revoque: { e: 3, f: 'f_revoque', clase: 'muro' }, n_yeso: { e: 3, f: 'f_yeso', clase: 'muro' },
  n_marmol: { e: 1.4, f: 'f_marmol', clase: 'losa' }, n_nieve: { e: 1.6, f: 'f_nieve', clase: 'nieve' }, n_rombo: { e: 1.2, f: 'f_rombo', clase: 'fierro', metal: .7 }, n_acero: { e: 1.6, f: 'f_acero', clase: 'acero', metal: .9 }, n_felpa: { e: 1.2, f: 'f_tela', clase: 'felpa' },
  madera: { e: 1.6, f: 'f_tablon', clase: 'palo' }, metal: { e: 1.4, f: 'f_metal', clase: 'fierro', metal: .7 }, pintura: { e: 1.4, f: 'f_metal', clase: 'pinta', metal: 0 }, oxido: { e: 1.4, f: 'f_metal', clase: 'oxido', metal: .35 }, chapa: { e: 1.4, f: 'f_metal', clase: 'chapa', metal: .45 }, rejilla: { e: 1.2, f: 'f_rombo', clase: 'fierro', metal: .7 },
  hormigon: { e: 3, f: 'f_hormigon', clase: 'muro' }, yeso: { e: 3, f: 'f_yeso', clase: 'muro' },
};
anota(PIELES);

const FUNCIONES = `
vec3 relieve(vec3 N,float h){ vec3 P=-vViewPosition,sx=dFdx(P),sy=dFdy(P),a=cross(sy,N),b=cross(N,sx); float d=dot(sx,a); vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b); return normalize(abs(d)*N-g); }
float ban(float a,float b,float x){ return smoothstep(a,b,x); }
void main() {`;
// previo: charcos (cha) y espejo (esp). uv: cómo se lee la foto (mU). tinta: color.
// h: relieve en metros. pulido: aspereza. mugre: muro que se ensucia abajo.
const CLASES = {
  calle: { previo: 'float hoyo = mvF(vec3(vLuzPos.xz*.30,2.))+.05*(mvN(vLuzPos*8.)-.5); cha = arr*moj*ban(.50,.60,hoyo); esp = arr*max(cha*.95, moj*.26);', moja: '.30', tinta: 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.052,.040,.026)*(.6+.8*mvN(vLuzPos*4.)), .8*ban(.52,.70,mvF(vec3(vLuzPos.xz*.42,21.)))*(1.-cha));' },
  barro: { previo: 'float hoyo = mvF(vec3(vLuzPos.xz*.34,7.))+.06*(mvN(vLuzPos*6.)-.5); cha = arr*moj*ban(.55,.62,hoyo); esp = arr*max(cha*.95, moj*.10);', moja: '.35', tinta: `{ float hu=0.; vec2 q=vLuzPos.xz; if(q.x>15.&&q.y<-19.){ float r=length(q-vec2(26.,-29.)); hu=ban(.26,.10,abs(r-5.6))+ban(.26,.10,abs(r-7.3)); } hu*=.5+.5*sin(atan(q.y+29.,q.x-26.)*150.)*.5; diffuseColor.rgb*=1.-.35*hu; }` },
  campo: { previo: 'cha = arr*moj*ban(.62,.68,mvF(vec3(vLuzPos.xz*.2,3.))); esp = arr*cha*.8;', moja: '.35' },
  revoque: { mugre: 1, moja: '.18', antes: 'float rv = mvF(vLuzPos*.62+11.)+.075*(mvN(vLuzPos*8.)-.5)+.03*(mvN(vLuzPos*27.)-.5)-.60+.07*ban(1.5,4.,vLuzPos.y), rA = ban(0.,.010,rv);',
    tinta: 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.27,.235,.185)*(.62+.66*mvN(vLuzPos*2.6))*(.9+.2*mvN(vLuzPos*34.)), rA); diffuseColor.rgb *= 1.-.55*ban(-.03,0.,rv)*(1.-rA);', h: '.018*rA+.002*mvN(vLuzPos*30.)*rA', liso: 'rA*.85', aspero: '.9*rA' },
  // Tablones parados, encalados hace años: la cal se descascara y asoma la madera.
  tabla: { mugre: 1, moja: '.2', antes: `float tU=(abs(mvG.x)>.5?vLuzPos.z:vLuzPos.x)/.235, tI=floor(tU), tF=fract(tU), tA=mvH(vec3(tI,3.,abs(mvG.x)>.5?1.:2.)), tJ=min(tF,1.-tF); vec2 tQ=vec2((abs(mvG.x)>.5?vLuzPos.y:vLuzPos.y)/2.4+tA*7., (tF+tI*.37)*.10+tA*3.);
     float cal=ban(.40,.56,mvF(vec3(tI*3.7,vLuzPos.y*.9,tA*9.))+.22*(mvN(vec3(tU*9.,vLuzPos.y*1.7,2.))-.5)-.10*ban(1.2,.0,vLuzPos.y));`, uv: 'tQ',
    tinta: 'diffuseColor.rgb = mix(vec3(.30,.185,.105), vec3(.86,.84,.74)*vColor, cal)*(sampledDiffuseColor.g*1.9)*(.78+.44*tA)*(.70+.56*mvA); diffuseColor.rgb *= ban(0.,.05,tJ)*.9+.1;', h: '.010*ban(.0,.07,tJ)+.0016*cal', quieta: 1 },
  papel: { mugre: 1, moja: '.2', tinta: `{ vec2 p=abs(mvG.x)>.5?vLuzPos.zy:vLuzPos.xy; if(p.y>1.0){ vec2 c=vec2(p.x/.52,p.y/.60); c.y+=.5*mod(floor(c.x),2.); vec2 m=(fract(c)-.5)*vec2(.52,.60); float k=length(m*vec2(1.28,1.-.55*m.y*2.)); float hue=ban(.004,0.,abs(k-.115)-.004)+ban(.004,0.,k-.072), an=atan(m.x,m.y), pet=ban(.006,0.,abs(k-.165-.022*cos(an*8.))-.0035);
     float raya=ban(.006,0.,abs(m.x)-.0025)*step(.19,abs(m.y))+ban(.006,0.,abs(abs(m.x)-.24)-.002); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.44,.16)*(.6+.6*mvA)*(.8+.4*mvN(vLuzPos*40.)),clamp(hue+pet+raya*.8,0.,1.)*(.55+.45*ban(.3,.5,mvN(vLuzPos*3.))));
     float roto=ban(.655,.668,mvF(vLuzPos*.8+5.)+.05*(mvN(vLuzPos*14.)-.5)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.175,.125)*(.6+.7*mvN(vLuzPos*5.)),roto); } }` },
  damero: { previo: 'esp = arr*(.30+.10*mvA);', uv: 'vMapUv+floor(vLuzPos.xz/.62)*.31', antes: 'vec2 dQ=vLuzPos.xz/.62,dI=floor(dQ),dF=fract(dQ); float dK=mod(dI.x+dI.y,2.),dA=gH(dI),dJ=min(min(dF.x,1.-dF.x),min(dF.y,1.-dF.y)); float gasto=ban(.45,.70,mvF(vec3(vLuzPos.xz*.7,4.)));',
    tinta: 'diffuseColor.rgb *= mix(vec3(1.18,1.08,.88), vec3(.075,.135,.105), dK)*(.82+.32*dA); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.20,.16,.11), gasto*.42); diffuseColor.rgb *= .35+.65*ban(.004,.012,dJ); esp *= 1.-gasto*.75;', h: '.003*ban(.0,.014,dJ)+.0035*(dA-.5)*step(.86,gH(dI+4.))*(dF.x-.5)', pulido: 'mix(.16,.62,gasto)' },
  hexa: { previo: 'esp = arr*(.24+.12*mvA);', antes: `vec2 hP=vLuzPos.xz/.115; const vec2 hS=vec2(1.,1.7320508); vec4 hC=floor(vec4(hP,hP-vec2(.5,1.))/hS.xyxy)+.5; vec4 hH=vec4(hP-hC.xy*hS,hP-(hC.zw+.5)*hS); vec4 hR=dot(hH.xy,hH.xy)<dot(hH.zw,hH.zw)?vec4(hH.xy,hC.xy):vec4(hH.zw,hC.zw+.5); vec2 hA=abs(hR.xy); float hB=.5-max(dot(hA,hS*.5),hA.x), hI=gH(hR.zw), gasto=ban(.42,.72,mvF(vec3(vLuzPos.xz*.6,9.)));
     vec2 hG=vec2(hR.z,hR.w*2.); float flor=step(mod(hG.x*2.+3.*mod(hG.y,2.),12.),.9)*step(mod(hG.y,6.),.9);`,
    tinta: 'diffuseColor.rgb = mix(vColor*vec3(.62,.66,.62)*(.80+.30*hI)*(.8+.4*diffuseColor.g), vec3(.045,.085,.075), max(flor, step(.988,hI))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.19,.17,.11), gasto*.5); diffuseColor.rgb *= .32+.68*ban(.02,.07,hB); esp *= 1.-gasto*.7;', h: '.0022*ban(.0,.10,hB)', pulido: 'mix(.14,.55,gasto)', quieta: 1 },
  // Azulejo de muro (y de piletas): con dos alturas de color, faltantes y chorreos.
  azulejo: { mugre: 1, moja: '.2', previo: 'esp = arr*.2;', antes: 'vec2 zI=floor(vMapUv*12.); float zA=gH(zI+floor(vLuzPos.y)*7.), zF=step(.972,gH(zI*1.7+3.));',
    tinta: 'diffuseColor.rgb *= .86+.26*zA; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.21,.18,.14)*(.5+mvN(vLuzPos*22.)), zF); { float ch=ban(.62,.95,mvN(vec3((abs(mvG.x)>.5?vLuzPos.z:vLuzPos.x)*1.3,vLuzPos.y*.12,1.))*1.15)*ban(8.,2.,vLuzPos.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24,.13,.055), ch*.42*(.4+.6*mvN(vLuzPos*vec3(9.,.8,9.)))); }', h: '-.006*zF', pulido: 'mix(.13,.9,zF)' },
  // Piso de cemento con agua propia: la que gotea de las cañerías.
  mojado: { previo: 'cha = arr*max(ban(.525,.60, mvF(vec3(vLuzPos.xz*.26,4.))+.05*(mvN(vLuzPos*9.)-.5)), moj*ban(.42,.52,mvF(vec3(vLuzPos.xz*.4,2.)))); esp = arr*max(cha*.95,.16);', tinta: 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.10,.075,.045), .6*ban(.52,.72,mvF(vec3(vLuzPos.xz*.5,31.)))*(1.-cha)); diffuseColor.rgb *= .78;', pulido: 'mix(.34,.72,mvA)' },
  escarcha: { antes: 'float nV=ban(.47,.60,mvF(vec3(vLuzPos.xz*.42,6.))+.10*(mvN(vLuzPos*7.)-.5)+.06*(mvN(vLuzPos*23.)-.5)); vec4 gV=vec4(0.); float gR=abs(mvF(vec3(vLuzPos.xz*1.1,3.))-.5);', previo: 'esp = arr*.52;', tinta: 'diffuseColor.rgb = mix(diffuseColor.rgb*vec3(.42,.62,.78)+vec3(.03,.075,.11), vec3(.70,.80,.90)*(.82+.26*mvN(vLuzPos*17.)), nV); diffuseColor.rgb += vec3(.16,.24,.30)*ban(.012,.0,gR)*(1.-nV); esp *= 1.-nV;', h: '.022*nV+.003*nV*mvN(vLuzPos*26.)', pulido: 'mix(.07,.85,nV)', liso: '(1.-nV)*.8', quieta: 1 },
  // Panel de cámara frigorífica: planchas con remaches y escarcha que sube y baja.
  panel: { antes: 'float pX=(abs(mvG.x)>.5?vLuzPos.z:abs(mvG.z)>.5?vLuzPos.x:vLuzPos.x)/1.2, pF=fract(pX), pJ=min(pF,1.-pF), pY=abs(mvG.y)>.5?vLuzPos.z:vLuzPos.y; vec2 pR=vec2(pJ*1.2-.045,(fract(pY/.3)-.5)*.3); float re=ban(.013,.008,length(pR)), alt=abs(mvG.y)>.5?.35:max(ban(1.25,.0,vLuzPos.y),ban(2.6,4.,vLuzPos.y)); float hi=ban(.50,.72,alt*.55+mvF(vLuzPos*vec3(1.1,.6,1.1))*.62+.12*(mvN(vLuzPos*19.)-.5));',
    tinta: 'diffuseColor.rgb *= .78+.22*mvN(vec3(floor(pX),1.,2.)); diffuseColor.rgb *= .25+.75*ban(.0,.012,pJ); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.74,.84,.93)*(.8+.3*mvN(vLuzPos*28.)), hi*.92);', h: '.004*ban(.0,.02,pJ)+.004*re+.012*hi+.003*hi*mvN(vLuzPos*33.)', pulido: 'mix(.30,.9,hi)' },
  losa: { previo: 'esp = arr*.2;', tinta: 'diffuseColor.rgb *= 1.25;', pulido: '.2' }, muro: { mugre: 1, moja: '.3' }, nieve: { quieta: 1 },
  fierro: { previo: 'esp = arr*.08;', tinta: '{ float ox=ban(.56,.74,mvF(vLuzPos*2.3+3.)+.16*(mvN(vLuzPos*21.)-.5)); diffuseColor.rgb = mix(diffuseColor.rgb*1.15, vec3(.115,.062,.036)*(.6+.8*mvN(vLuzPos*31.)), ox*.8); metalnessFactor *= 1.-ox*.85; roughnessFactor = mix(roughnessFactor,.92,ox); }' },
  oxido: { tinta: '{ float n=mvF(vLuzPos*2.7+9.)+.2*(mvN(vLuzPos*26.)-.5); diffuseColor.rgb = mix(vColor*vec3(.34,.30,.27), vec3(.17,.082,.042)*(.55+.9*mvN(vLuzPos*33.)), ban(.36,.60,n))*(.40+1.7*sampledDiffuseColor.g); roughnessFactor = .88; metalnessFactor *= 1.-ban(.36,.6,n); }' },
  // Plancha acanalada galvanizada: ondas de verdad y óxido que baja desde los traslapos.
  chapa: { antes: 'float cU = abs(mvG.y)>.6 ? vLuzPos.x : (vMapUv.x*1.4), cO = .5+.5*cos(cU*6.2832/.105), cT = fract(vLuzPos.y/1.8), cX = ban(.50,.70,mvN(vec3(cU*5.,vLuzPos.y*.7,3.))*.55+mvF(vLuzPos*vec3(.9,.35,.9))*.62+.30*ban(.65,1.,cT)-.06);',
    tinta: 'diffuseColor.rgb *= 1.35*(.66+.42*cO); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.155,.078,.042)*(.55+.8*mvN(vLuzPos*27.))*(.7+.4*cO), cX*.85); diffuseColor.rgb *= 1.-.5*ban(.012,.0,abs(cT-.985)); metalnessFactor *= 1.-cX; roughnessFactor = mix(.42,.9,cX);', h: '.013*cO' },
  acero: { tinta: 'diffuseColor.rgb *= 1.35;' },
  // Pintura sobre fierro o madera: saltada en los cantos y a ras de suelo.
  pinta: { tinta: '{ float n=mvF(vLuzPos*3.1+5.)+.20*(mvN(vLuzPos*24.)-.5)+.05*ban(.5,.0,vLuzPos.y), sa=ban(.735,.755,n), or=ban(.70,.735,n)*(1.-sa); diffuseColor.rgb *= 1.72; diffuseColor.rgb *= 1.-.28*or; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.15,.078,.040)*(.6+.8*mvN(vLuzPos*38.)), sa); roughnessFactor = mix(roughnessFactor*.72,.9,sa); }' },
  palo: { tinta: 'diffuseColor.rgb *= 1.75;' },
  felpa: { tinta: 'diffuseColor.rgb *= 1.35;' },
};

export function traje(clase) {
  const c = CLASES[clase] || {};
  const f = s => {
    Object.assign(s.uniforms, uMar, { uT: uTiempo });
    s.fragmentShader = s.fragmentShader.replace('void main() {', PREVIO.replace('void main() {', FUNCIONES) + (c.previo || '') + (c.antes || ''))
      .replace('#include <map_fragment>', `vec2 mU = ${c.uv || 'vMapUv'}; vec4 sampledDiffuseColor = texture2D(map, mU); diffuseColor *= sampledDiffuseColor;
        ${c.quieta ? '' : `{ vec3 otra = texture2D(map, mU*.31+.37).rgb; diffuseColor.rgb *= mix(1., .55+dot(otra,vec3(.33))*1.6, .3); } diffuseColor.rgb *= .72 + .54*mvA;`}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = roughness * texture2D(normalMap, mU).b; ${c.pulido ? `roughnessFactor = ${c.pulido};` : ''} ${c.aspero ? `roughnessFactor = max(roughnessFactor, ${c.aspero});` : ''}`)
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor = metalness;
        ${c.tinta || ''}
        ${c.mugre ? `{ vec2 lU=abs(mvG.x)>.5?vLuzPos.zy:vLuzPos.xy; float ch=mvN(vec3(lU.x*2.6,lU.y*.22,3.))*mvN(vec3(lU.x*9.,lU.y*.5,8.)); if(abs(mvG.y)<.5) diffuseColor.rgb *= mix(vec3(.46,.42,.35), vec3(1.), ban(-.15,.8,vLuzPos.y+(mvA-.5)*1.2)); diffuseColor.rgb *= 1.-.5*ban(.30,.62,ch)*(.5+.5*moj); }` : ''}
        diffuseColor.rgb *= 1. - arr*moj*${c.moja || '.3'}; diffuseColor.rgb *= 1. - cha*.5; roughnessFactor = mix(roughnessFactor, roughnessFactor*.45+.03, moj*arr); roughnessFactor = mix(roughnessFactor, .045, cha);`)
      .replace('#include <normal_fragment_maps>', `{ vec3 mN = vec3(texture2D(normalMap, mU).xy*2.-1., 0.); mN.xy *= normalScale*(1.-cha*.97)${c.liso ? `*(1.-${c.liso})` : ''}; mN.z = sqrt(max(.05, 1.-dot(mN.xy,mN.xy))); normal = normalize(tbn*mN); ${c.h ? `normal = relieve(normal, (${c.h})*(1.-cha));` : ''} }`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n  gl_FragColor.a = 1. - clamp(esp,0.,1.)*uEspejo;');
  };
  f.clave = 'nidal-' + clase; return f;
}

export const liso = (color, r, mas, extra) => conLuz(new THREE.MeshStandardMaterial({ color, vertexColors: true, roughness: r, metalness: 0, ...mas }), extra);
