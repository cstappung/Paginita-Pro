// Entrada de las armas de Yemas 2 (el trato con el juego está en ../ARMAS.md).
import * as THREE from 'three';
const sello = new URL(import.meta.url).search, trae = (r) => import(new URL(r + sello, import.meta.url).href);
const [modelos, manos, { crearVista }] = await Promise.all(['./modelos.js', './manos.js', './vista.js'].map(trae));

export const VERSION = 1;
// Lo que se necesita para empezar: manos, texturas comunes y con qué se nace.
export async function prepara({ renderer, calidad, base } = {}) {
  modelos.ajusta({ renderer, calidad, base: base ?? new URL('./', import.meta.url).href });
  await Promise.all([modelos.bajaTomas(manos.leeTomas), modelos.baja('manos'), carga(['cascarita', 'sarten'])]);
}
export async function carga(ids) { await Promise.all(ids.map((i) => modelos.baja(i).catch((e) => console.warn('arma', i, e.message)))); }
export { crearVista };

export function modeloMundo(id, { mejorada = false } = {}) {
  const g = new THREE.Group(); g.userData.boca = new THREE.Vector3(0, .06, -.2); g.userData.manoIzq = new THREE.Vector3(0, 0, -.12);
  const pon = (M) => { g.add(modelos.mundo(M, mejorada)); if (M.puntos.boca) g.userData.boca.fromArray(M.puntos.boca); if (M.puntos.apoyo) g.userData.manoIzq.fromArray(M.puntos.apoyo); }, M = modelos.listo(id);
  if (M) pon(M); else modelos.baja(id).then(pon, () => {}); return g;
}
