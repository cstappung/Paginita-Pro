// La puerta de entrada al segundo mapa: lo que mundo.js y main.js le piden.
import * as THREE from 'three';
import { conLuz } from '../luz.js';
import { uTiempo } from '../ambiente.js';
import { crearFotos, uMar, GLSL_ONDAS, sinAlfa } from './fotos.js';
import { levanta as lugares } from './lugares.js';
import { suelo, pueblo, cielo, mar, lluvia, Rayos } from './temporal.js';

export { Letreros } from './letreros.js';
export { sinAlfa, uMar };
export { Vivo } from './vivo.js';

const liso = (color, r, mas) => conLuz(new THREE.MeshStandardMaterial({ color, vertexColors: true, roughness: r, metalness: 0, ...mas }));
const luz = k => new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), vertexColors: true });
const agua = () => { // la piscina y la fuente: quieta, turquesa y con gotas
  const f = s => { s.uniforms.uT = uTiempo; s.uniforms.uEspejo = uMar.uEspejo; s.fragmentShader = s.fragmentShader.replace('void main() {', `uniform float uT,uEspejo; ${GLSL_ONDAS}\nvoid main() {`).replace('#include <normal_fragment_maps>', 'vec2 on=vec2(sin(vLuzPos.x*2.1+uT*1.1)+sin(vLuzPos.z*3.3-uT*1.6),cos(vLuzPos.z*2.4+uT*.9)+cos(vLuzPos.x*3.7+uT*1.4))*.02+gota(vLuzPos.xz,uT*.7,1.1)*.12; normal=normalize(normal+(viewMatrix*vec4(on.x,0.,on.y,0.)).xyz);'); }; f.clave = 'agua';
  const m = conLuz(new THREE.MeshStandardMaterial({ color: 0x3aa8a4, vertexColors: true, transparent: true, opacity: .62, roughness: .04, metalness: 0, depthWrite: false }), f); return m;
};
const pantalla = () => new THREE.ShaderMaterial({ uniforms: { uT: uTiempo }, vertexShader: 'varying vec3 vP; varying vec2 vQ; void main(){ vP=position; vQ=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 vP; varying vec2 vQ; uniform float uT; float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
void main(){ float id=floor(vP.x/1.3+.5)+floor(vP.z*.7)*7.; vec2 q=vec2(fract(vP.x/1.3+.5)*1.3-.65,vP.y-1.36); q=floor(q*56.)/56.; float t=uT*(.5+.5*h(vec2(id,1.))),k=mod(id,3.); vec3 c=vec3(.01,.012,.03);
 if(k<1.){ float y=fract(q.y*3.+t*.4),x=fract(q.x*5.); c+=step(.6,h(vec2(floor(q.x*5.),floor(q.y*3.+t*.4)+id)))*step(.15,y)*step(.15,x)*mix(vec3(.1,.9,1.),vec3(1.,.2,.7),h(vec2(floor(q.x*5.),id))); }
 else if(k<2.){ float r=length(q+vec2(sin(t)*.12,cos(t*1.3)*.1)); c+=vec3(1.,.75,.1)*step(r,.075)*step(.35,abs(atan(q.y,q.x+sin(t)*.12)))+vec3(.2,.4,1.)*step(.42,fract(q.x*7.))*step(fract(q.y*7.),.12)+vec3(1.)*step(.985,h(q+floor(t*3.)*.01)); }
 else { float z=.08/max(.02,.2-q.y); c+=vec3(1.,.2,.6)*(step(.9,fract(q.x*z*8.))+step(.85,fract(z*1.4+t*2.)))*step(q.y,.05)*.8+vec3(1.,.6,.1)*step(length(q-vec2(0.,.1)),.08); }
 c*=.75+.25*sin(vP.y*900.); gl_FragColor=vec4(c*1.7+.02,1.);\n#include <colorspace_fragment>\n}` });

export async function materiales(renderer, calidad, avisa) {
  const f = await crearFotos(renderer, calidad, avisa), hechos = {};
  const propios = {
    laca: () => liso(0xffffff, .16, { envMapIntensity: 1.5 }), hielo2: () => liso(0xffffff, .22, { envMapIntensity: 1.6 }), hoja: () => liso(0xffffff, .5, { side: THREE.DoubleSide }), pinturaD: () => liso(0xffffff, .5, { side: THREE.DoubleSide }),
    vidrio2: () => liso(0xffffff, .08, { transparent: true, opacity: .8, envMapIntensity: 2 }), espejo: () => liso(0xffffff, .03, { metalness: 1, envMapIntensity: 3 }), soga: () => liso(0xffffff, .95), agua, pantalla, brilloS: () => luz(1.15), brilloL: () => luz(.85),
    vidrio: () => sinAlfa(liso(0x9fb4b0, .05, { transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2.4 })),
  };
  return { tiene: id => f.tiene(id) || !!propios[id], pide: id => (f.tiene(id) ? f.pide(id) : (hechos[id] ||= Object.assign(propios[id](), { name: id }))) };
}
export function levanta(o, q) { lugares(o, q); suelo(o); pueblo(o, q.detalle); }

// Lo que no es sólido: devuelve lo que hay que mover cada cuadro.
export function ambiente(mundo) {
  const e = mundo.escena, c = cielo(), m = mar(mundo.calidad), l = lluvia(mundo.calidad), r = new Rayos(e, c); e.add(c, m, l); mundo.rayos = r;
  return { cielo: c, paso(dt, camara) { c.position.copy(camara.position); const calma = mundo.alba > .3; r.paso(dt, calma); uMar.uLlueve.value = Math.max(0, 1 - mundo.alba * 1.4); l.visible = uMar.uLlueve.value > .02 && camara.position.y > -20; } }; // en la cabina del final no llueve
}
