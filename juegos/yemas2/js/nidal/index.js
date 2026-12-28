// La puerta de entrada a lo que solo tiene El Nidal: lo que mundo.js le pide.
import * as THREE from 'three';
import { crearFotos, uMar, sinAlfa } from '../balneario/fotos.js';
import { PIELES, traje, liso } from './piel.js';
import { levanta as salas } from '../salas.js';
import { lugares } from './lugares.js';
import { Aire } from './aire.js';

export { sinAlfa };
const luz = k => new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), vertexColors: true });

export async function materiales(renderer, calidad, avisa) {
  uMar.uLlueve.value = 0; // ya escampó: quedan los charcos
  const f = await crearFotos(renderer, calidad, avisa, PIELES, traje), hechos = {};
  const propios = {
    laca: () => liso(0xffffff, .16, { envMapIntensity: 1.5 }), bronce: () => liso(0xffffff, .26, { metalness: .95, envMapIntensity: 2.2 }), hoja: () => liso(0xffffff, .55, { side: THREE.DoubleSide }),
    vidrio2: () => sinAlfa(liso(0xffffff, .08, { transparent: true, opacity: .8, envMapIntensity: 2 })), brilloS: () => luz(1.15), brilloN: () => Object.assign(luz(calidad === 'baja' ? 1 : 3.2), { toneMapped: false }), // neón: en baja no hay resplandor, así que va del color puro
    brilloL: () => luz(.6),
    vidrio: () => sinAlfa(liso(0x9fb4b0, .05, { transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2.4 })),
    hielo: () => sinAlfa(liso(0xc4e4f4, .12, { transparent: true, opacity: .66, envMapIntensity: 2 })),
  };
  return { tiene: id => f.tiene(id) || !!propios[id], pide: id => (f.tiene(id) ? f.pide(id) : (hechos[id] ||= Object.assign(propios[id](), { name: id }))) };
}
export function levanta(o, q) { salas(o, q); lugares(o); }
export const ambiente = mundo => new Aire(mundo);
