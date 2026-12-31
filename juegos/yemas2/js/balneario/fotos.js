// Los materiales del balneario: fotos de verdad (ver mapas/tex/ORIGEN.md) con
// lluvia encima. Dónde moja lo dice la misma rejilla de la luz (cuánto cielo se
// ve), así bajo techo queda seco sin tener que marcar nada.
import * as THREE from 'three';
import { conLuz, uniLuz } from '../luz.js';
import { RECETAS } from '../texturas.js';
import { uTiempo } from '../ambiente.js';

// e: metros que cubre la foto. f: de qué foto sale. clase: qué le hace el sombreador.
export const FOTOS = {
  f_adoquin: { e: 2.4, clase: 'piso' }, f_vereda: { e: 3, clase: 'piso' }, f_asfalto: { e: 4, clase: 'piso' }, f_losa: { e: 3, clase: 'piso' }, f_loseta: { e: 2.4, clase: 'piso' },
  f_hormigon: { e: 4, clase: 'piso' }, f_roca: { e: 5, clase: 'roca' }, f_arena: { e: 5, clase: 'arena' }, f_tablon: { e: 2.4, clase: 'piso' }, f_marmol: { e: 3, clase: 'lustre' },
  f_parquet: { e: 3, clase: 'lustre' }, f_piso: { e: 1.6, f: 'f_azulejo', clase: 'lustre' }, f_azulejo: { e: 1.6, clase: 'lustre' }, f_alfombra: { e: 2, clase: 'arcade' }, f_felpa: { e: 2, f: 'f_alfombra', clase: 'felpa' },
  f_yeso: { e: 3, clase: 'muro' }, f_madera: { e: 2.4, clase: 'muro' }, f_ladrillo: { e: 2, clase: 'muro' }, f_papel: { e: 3, f: 'f_yeso', clase: 'papel' }, f_neon: { e: 3, f: 'f_yeso', clase: 'muro' },
  f_muroazul: { e: 1.6, f: 'f_azulejo', clase: 'muro' }, f_tabique: { e: 2.4, f: 'f_madera', clase: 'muro' }, f_cielo: { e: 2.4, clase: 'muro' },
  f_metal: { e: 2, clase: 'fierro' }, f_rombo: { e: 1.2, clase: 'fierro' }, f_tela: { e: 1, clase: 'muro' },
};
export const anota = tabla => { for (const [id, q] of Object.entries(tabla)) RECETAS[id] = { ...RECETAS[id], escala: q.e, foto: q.f || id }; };
anota(FOTOS);
RECETAS.f_chapa = RECETAS.chapa;

export const uMar = { uRayo: uniLuz.uRayo, uEspejo: { value: 1 }, uLlueve: { value: 1 } };

// Ondas de las gotas sobre el agua: cada baldosa suelta una gota a su tiempo.
export const GLSL_ONDAS = `
float gH(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec2 gota(vec2 p,float t,float s){ vec2 q=p*s,i=floor(q),f=fract(q); vec2 n=vec2(0.); for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)),c=i+g; float a=gH(c),k=t*(.9+.5*a)+a*17.; float e=fract(k); float b=floor(k);
  vec2 o=g+vec2(gH(c+b*.37),gH(c-b*.61+9.))-f; float d=length(o),r=e*1.15; n+=o/max(d,.001)*sin((d-r)*34.)*smoothstep(.16,.0,abs(d-r))*(1.-e)*(1.-e); } return n; }`;

export const PREVIO = `
uniform float uT, uEspejo, uLlueve;
float mvH(vec3 p){ return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5); }
float mvN(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0,1);
 return mix(mix(mix(mvH(i),mvH(i+e.yxx),f.x),mix(mvH(i+e.xyx),mvH(i+e.yyx),f.x),f.y),mix(mix(mvH(i+e.xxy),mvH(i+e.yxy),f.x),mix(mvH(i+e.xyy),mvH(i+e.yyy),f.x),f.y),f.z); }
float mvF(vec3 p){ return mvN(p)*.55+mvN(p*2.1+3.)*.28+mvN(p*4.3+7.)*.17; }
${GLSL_ONDAS}
void main() {
  vec3 mvG = inverseTransformDirection(normalize(vNormal), viewMatrix); float mvA = mvF(vLuzPos*.5);
  vec3 fU = (vLuzPos + mvG*.5 - uLuzMin)/uLuzTam, fQ = max(abs(fU-.5)-.5, 0.);
  float cie = dot(fQ,fQ) > 0. ? 1. : texture(uLuzDir, fU).w, arr = smoothstep(.5,.9,mvG.y), moj = smoothstep(.12,.55,cie), cha = 0., esp = 0., lej = length(vLuzPos - cameraPosition);
`;
// Lo propio de cada clase: cuánto charco junta, qué tan espejo queda y su dibujo.
const CLASE = {
  piso: 'cha = arr*moj*smoothstep(.49,.60, mvF(vec3(vLuzPos.xz*.33,2.))+.05*(mvN(vLuzPos*9.)-.5)); esp = arr*max(cha*.95, moj*.34);',
  roca: 'cha = arr*moj*smoothstep(.58,.66, mvF(vec3(vLuzPos.xz*.5,5.))); esp = arr*max(cha*.9, moj*.25);',
  arena: 'cha = arr*moj*smoothstep(.60,.70, mvF(vec3(vLuzPos.xz*.22,8.))); esp = arr*max(cha*.8, moj*.06);',
  lustre: 'esp = arr*(.22+.16*mvA)*(1.-moj*.2); cha = arr*moj*smoothstep(.52,.6, mvF(vec3(vLuzPos.xz*.33,2.)));',
  arcade: '', felpa: '', muro: '', papel: '', fierro: 'esp = arr*(.1+.4*moj);',
};
const TINTA = {
  papel: `{ vec2 pU = abs(mvG.x) > .5 ? vLuzPos.zy : vLuzPos.xy; float al=pU.y-floor((pU.y+.01)/4.2)*4.2, raya=smoothstep(.0,.02,abs(fract(pU.x/.42)-.5)-.26); vec2 m=vec2(fract(pU.x/.42)-.5, fract(pU.y/.52+.5*floor(pU.x/.42))-.5); float r=length(m*vec2(1.5,1.)), an=atan(m.x,m.y); float flor=smoothstep(.02,0.,r-.17-.07*cos(an*5.))*smoothstep(0.,.02,r-.05)+smoothstep(.012,0.,abs(m.x+.05*sin(m.y*13.))-.012)*step(.2,abs(m.y));
    float arriba=step(1.06,al); vec3 fondo=diffuse; diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.80,.86,.82),vec3(1.12,1.08,.98),raya)*mix(vec3(1.),vec3(1.5,1.32,.92),flor*(1.-raya*.6)), arriba); }`,
  arcade: `{ vec2 p=vLuzPos.xz*1.15; vec3 luzc=vec3(0.); if (vLuzPos.x>17.8 && vLuzPos.y<1.) { diffuseColor.rgb*=vec3(.10,.085,.16); for(int k=0;k<2;k++){ vec2 q=p*(k==0?1.:1.7)+float(k)*7.3,i=floor(q),f=fract(q)-.5; float a=gH(i+float(k)*13.),t=a*6.283; f=mat2(cos(t),sin(t),-sin(t),cos(t))*f; float d=a<.3?abs(length(f)-.2)-.025:a<.6?abs(f.y-.07*sin(f.x*22.))-.028+step(.3,abs(f.x)):a<.85?abs(max(abs(f.x)*1.7+f.y,-f.y*1.6)-.17)-.022:1.; vec3 c=a<.2?vec3(1.,.12,.5):a<.45?vec3(.1,.8,.95):a<.7?vec3(1.,.72,.1):vec3(.45,.95,.3); luzc+=c*smoothstep(.02,.0,d); } diffuseColor.rgb+=luzc*.30*(.6+.5*mvA); } }`,
};

function traje(clase, brilla) {
  const f = s => {
    Object.assign(s.uniforms, uMar, { uT: uTiempo });
    s.fragmentShader = s.fragmentShader.replace('void main() {', PREVIO + (CLASE[clase] || ''))
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 otra = texture2D(map, vMapUv*.31+.37).rgb; float lu = dot(otra, vec3(.33)); diffuseColor.rgb *= mix(1., .55+lu*1.6, ${clase === 'papel' || clase === 'lustre' ? '.12' : '.35'}); }
        diffuseColor.rgb *= .70 + .56*mvA;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${TINTA[clase] || ''}
        ${clase === 'muro' || clase === 'papel' ? `{ float baja = vLuzPos.y < -.2 ? vLuzPos.y+1.6 : vLuzPos.y > 4.2 && cie < .05 ? vLuzPos.y-4.2 : vLuzPos.y; vec2 lU=abs(mvG.x)>.5?vLuzPos.zy:vLuzPos.xy; float ch=mvN(vec3(lU.x*2.6,lU.y*.22,3.))*mvN(vec3(lU.x*9.,lU.y*.5,8.)); diffuseColor.rgb *= mix(vec3(.50,.47,.40), vec3(1.), smoothstep(-.15,.75,baja+(mvA-.5)*1.1)); diffuseColor.rgb *= 1.-.55*smoothstep(.30,.62,ch)*(.5+.5*moj); }` : ''}
        diffuseColor.rgb *= 1. - moj*${clase === 'arena' ? '.42' : clase === 'fierro' ? '.15' : '.34'}; diffuseColor.rgb *= 1. - cha*.5;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = roughness * texture2D(normalMap, vNormalMapUv).b; roughnessFactor = mix(roughnessFactor, roughnessFactor*.42+.03, moj*${clase === 'arena' ? '.5' : '1.'}); roughnessFactor = mix(roughnessFactor, .05, cha);`)
      .replace('#include <normal_fragment_maps>', `{ vec3 mN = vec3(texture2D(normalMap, vNormalMapUv).xy*2.-1., 0.); mN.xy *= normalScale*(1.-cha*.97); mN.z = sqrt(max(.05, 1.-dot(mN.xy,mN.xy))); normal = normalize(tbn*mN);
        if (cha*uLlueve > .02 && lej < 22.) { vec2 on = (gota(vLuzPos.xz,uT,2.2)+gota(vLuzPos.xz+3.7,uT*1.1,3.4))*.16*cha*uLlueve*smoothstep(22.,8.,lej); normal = normalize(normal + (viewMatrix*vec4(on.x,0.,on.y,0.)).xyz); } }`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n  gl_FragColor.a = 1. - esp*uEspejo;');
  };
  f.clave = 'foto-' + clase; return f;
}

// La luz del balneario suma los relámpagos: entran por donde se ve cielo.
// El Nidal trae su propia tabla y su propio traje (nidal/piel.js).
export async function crearFotos(renderer, calidad, avisa = () => {}, tabla = FOTOS, viste = traje) {
  const lado = calidad === 'baja' ? 512 : 1024, base = new URL('../../mapas/tex/', import.meta.url), tex = {};
  uMar.uEspejo.value = calidad === 'baja' ? 0 : 1;
  const ids = [...new Set(Object.entries(tabla).map(([id, q]) => q.f || id))]; let n = 0;
  const trae = async (nombre, srgb) => {
    const b = await (await fetch(new URL(nombre, base))).blob(), o = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
    let im = await createImageBitmap(b, o); if (im.width > lado) im = await createImageBitmap(im, { resizeWidth: lado, resizeHeight: lado, resizeQuality: 'medium' });
    const t = new THREE.Texture(im); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = calidad === 'baja' ? 2 : 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; renderer.initTexture(t); im.close(); return t;
  };
  await Promise.all(ids.map(async id => { const [c, r] = await Promise.all([trae(id + '.webp', true), trae(id + '_n.webp', false)]); tex[id] = [c, r]; avisa(++n / ids.length); }));
  const hechos = {};
  return {
    tiene: id => !!tabla[id],
    pide(id) {
      if (hechos[id]) return hechos[id]; const q = tabla[id], [map, normalMap] = tex[q.f || id];
      const m = conLuz(new THREE.MeshStandardMaterial({ map, normalMap, vertexColors: true, roughness: 1, metalness: q.metal ?? (q.clase === 'fierro' ? .75 : 0) }), viste(q.clase)); m.name = id; return (hechos[id] = m);
    },
  };
}
// Lo que se mezcla sin tocar el alfa, que ahí va guardado qué tan espejo es el piso.
export function sinAlfa(m) {
  const suma = m.blending === THREE.AdditiveBlending; m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = suma ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; return m;
}
