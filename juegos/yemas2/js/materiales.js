// Los materiales de todo Yemas 2, por nombre: las obras (taller.js) guardan
// solo el nombre y aquí se decide cómo se ve. Uno por nombre, compartido.

import * as THREE from 'three';
import { conLuz, uniLuz } from './luz.js';
import { RECETAS } from './texturas.js';

export const uniObra = { uHora: { value: 0 }, uMojado: { value: 1 } };

// Variación grande en metros del mundo, para que ninguna textura se note
// repetida: manchas, mugre a ras de suelo; y según la clase, charcos en los
// pisos de cemento o revoque caído sobre los ladrillos.
const RUIDO = `uniform float uMojado;
float mvH(vec3 p){ return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5); }
float mvN(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0,1);
 return mix(mix(mix(mvH(i),mvH(i+e.yxx),f.x),mix(mvH(i+e.xyx),mvH(i+e.yyx),f.x),f.y),mix(mix(mvH(i+e.xxy),mvH(i+e.yxy),f.x),mix(mvH(i+e.xyy),mvH(i+e.yyy),f.x),f.y),f.z); }
float mvF(vec3 p){ return mvN(p)*.55+mvN(p*2.1+3.)*.28+mvN(p*4.3+7.)*.17; }
void main() { vec3 mvG = inverseTransformDirection(normalize(vNormal), viewMatrix); float mvA = mvF(vLuzPos*.55), chA = 0., rvA = 0., rvB = 0.;`;
const variado = clase => {
  const f = s => {
    Object.assign(s.uniforms, uniObra);
    s.fragmentShader = s.fragmentShader.replace('void main() {', RUIDO + (clase === 'charco' ? 'chA = smoothstep(.55,.63, mvF(vec3(vLuzPos.xz*.38,2.))) * uMojado * step(.6, mvG.y) * (1. - .85*smoothstep(35.,41., max(abs(vLuzPos.x), abs(vLuzPos.z))));' : clase === 'revoque' ? 'float rvN = mvF(vLuzPos*.62+11.)+.075*(mvN(vLuzPos*8.)-.5)+.035*(mvN(vLuzPos*27.)-.5)-.625+.08*smoothstep(1.5,4.,vLuzPos.y); rvA = smoothstep(0.,.008,rvN); rvB = smoothstep(-.022,0.,rvN)*(1.-rvA);' : ''))
      .replace('#include <map_fragment>', `#include <map_fragment>
        diffuseColor.rgb *= .62 + .72*mvA; diffuseColor.rgb *= mix(vec3(.55,.5,.45), vec3(1.), max(smoothstep(-.05,.7,vLuzPos.y+(mvA-.5)*.9), step(.6,abs(mvG.y))));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30,.28,.235)*(.6+.8*mvN(vLuzPos*3.1))*(.86+.28*mvN(vLuzPos*38.)), rvA); diffuseColor.rgb *= 1.-.6*rvB;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .07, chA); roughnessFactor = mix(roughnessFactor, .92, rvA); diffuseColor.rgb *= mix(1., .5, chA);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, max(chA*.95, rvA*.8)));');
  };
  f.clave = 'v-' + clase; return f;
};

export function crearMateriales(tex, { calidad = 'alta', otros = null } = {}) {
  const hechos = {}, aniso = calidad === 'baja' ? 2 : 8;
  const luz = (color, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), vertexColors: true, toneMapped: true });
  const propios = {
    brillo: () => luz(0xffffff, 3.2), brilloE: () => luz(0xffffff, 3.2), brilloT: () => luz(0xffffff, 3.2),
    vidrio: () => conLuz(new THREE.MeshStandardMaterial({ color: 0x9fb4b0, vertexColors: true, transparent: true, opacity: 0.2, roughness: 0.06, metalness: 0, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2.4 })),
    hielo: () => conLuz(new THREE.MeshStandardMaterial({ color: 0xbfe2f2, vertexColors: true, transparent: true, opacity: 0.72, roughness: 0.18, metalness: 0, envMapIntensity: 1.6 })),
  };
  function pide(id) {
    if (hechos[id]) return hechos[id];
    let m;
    if (otros?.tiene(id)) return (hechos[id] = otros.pide(id));
    if (propios[id]) m = propios[id]();
    else {
      if (!RECETAS[id]) { console.warn('material sin receta', id); id = 'metal'; }
      const t = tex.hornea(id); for (const k of ['map', 'normalMap', 'orm']) t[k].anisotropy = aniso;
      m = conLuz(new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, aoMap: t.orm, roughnessMap: t.orm, metalnessMap: t.orm, roughness: 1, metalness: 1, vertexColors: true }),
        variado(['tierra', 'asfalto', 'hormigon', 'mojado'].includes(id) ? 'charco' : id === 'ladrillo' ? 'revoque' : 'liso'));
    }
    m.name = id; return (hechos[id] = m);
  }
  // Las luces de verdad: E sigue la palanca, T parpadea con la luz horneada.
  const tono = (id, k) => { const m = hechos[id]; if (m) m.color.setScalar(k); };
  return { pide, hechos, enciende(e) { tono('brilloE', 0.02 + 3.2 * e); tono('brilloT', 0.05 + 3.2 * e * uniLuz.uTiembla.value); } };
}
