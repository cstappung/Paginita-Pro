// Entrada de las armas de Yemas 2 (el trato con el juego está en ../ARMAS.md).
import * as THREE from 'three';
const sello = new URL(import.meta.url).search, trae = (r) => import(new URL(r + sello, import.meta.url).href);
const [modelos, manos, { crearVista }, { crearSonidos }] = await Promise.all(['./modelos.js', './manos.js', './vista.js', './sonidos.js'].map(trae));

export const VERSION = 1;
// Lo que se necesita para empezar: manos, texturas comunes y con qué se nace.
export async function prepara({ renderer, calidad, base, luz } = {}) {
  modelos.ajusta({ renderer, calidad, luz, base: base ?? new URL('./', import.meta.url).href });
  await Promise.all([modelos.bajaTomas(manos.leeTomas), modelos.baja('manos'), carga(['cascarita', 'sarten'])]);
  carga(['duro', 'botella', 'gallina']); // livianos: llegan mientras se juega
}
export async function carga(ids) { await Promise.all(ids.map((i) => modelos.baja(i).catch((e) => console.warn('arma', i, e.message)))); }
export { crearVista, crearSonidos };

export function modeloMundo(id, { mejorada = false } = {}) {
  const g = new THREE.Group(); g.userData.boca = new THREE.Vector3(0, .06, -.2); g.userData.manoIzq = new THREE.Vector3(0, 0, -.12);
  const pon = (M) => { g.add(modelos.mundo(M, mejorada)); if (M.puntos.boca) g.userData.boca.fromArray(M.puntos.boca); if (M.puntos.apoyo) g.userData.manoIzq.fromArray(M.puntos.apoyo); }, M = modelos.listo(id);
  g.userData.lista = M ? (pon(M), Promise.resolve(g)) : modelos.baja(id).then((m) => { pon(m); return g; }, () => g); return g;
}

// Las tres piezas que se juntan en el mapa salen del mismo modelo del arma.
const PIEZAS = { bocina: ['bocina', [-Math.PI / 2, 0, 0], 1.5], diapason: ['diapason', [Math.PI / 2, 0, 0], 2], sol: ['corazon', [0, 0, 0], 2] };
export function piezaAlborada(cual) {
  const g = new THREE.Group(), P = PIEZAS[cual]; if (!P) return g; g.rotation.set(...P[1]); g.scale.setScalar(P[2]); const fuera = new THREE.Group(); fuera.add(g);
  const pon = (M) => { g.add(modelos.pieza(M, P[0])); return fuera; }, M = modelos.listo('alborada'); fuera.userData.lista = M ? Promise.resolve(pon(M)) : modelos.baja('alborada').then(pon, () => fuera); return fuera;
}
