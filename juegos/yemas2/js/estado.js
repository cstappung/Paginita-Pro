// El estado compartido de la partida: lo mueve el navegador que dirige y
// viaja a los demás dentro de su `zb`. Puro: se prueba desde Node.
import { ID, VENTANAS, TRAMPAS, LENTES } from './mapa.js';
import { misionVacia, cierraMision, abreMision } from './mapas/balneario-mision.js';
export const TABLAS = 6;
export const estadoVacio = () => ({
  ab: new Set(), luz: 0, tb: VENTANAS.map(() => TABLAS),
  cj: { s: 0, f: 0, t: 0, a: null, u: null }, pr: { f: 0, t: 0, a: null, u: null },
  tr: TRAMPAS.map(() => 0), cl: [0, 0, 0], cod: [3, 7, 10, 5], di: [0, 0, 0, 0], ga: [0, 0, 0],
  ni: [0, 0, 0], go: [0, 0, 0], pz: { bocina: 0, diapason: 0, sol: 0 }, mesa: 0, paso: 0,
  // jr: frascos en su orden; tor: segundos de forja del sol; alba: ya amaneció
  jr: 0, tor: 0, alba: 0, cluecaAb: 0, fx: { doble: 0, mata: 0, venta: 0 },
  // Balneario. le: lentes encontradas; fa: el faro (f 0 apagado, 1 calentando, 2 prendido); gr: ronda en que se usó la garra.
  le: LENTES.map(() => 0), fa: { f: 0, t: 0 }, gr: 0,
  // La Centella. b: botellas rotas; o: la canción de las boyas; k: cuántas campanas van bien;
  // a: el arpón (1 subió, 2 lo llevan, 3 en el pararrayos, 4 encendido, 5 lo llevan); t: lo que falta; m: armada.
  mi: { b: [0, 0, 0], o: '0123', k: 0, a: 0, t: 0, m: 0 },
  // «El huevito de la Reina»: cada campo, en mapas/balneario-mision.js.
  mq: ID === 'balneario' ? misionVacia() : null,
});
export const cierraEstado = E => ({ ...E, mq: E.mq && cierraMision(E.mq), mi: { ...E.mi, t: +E.mi.t.toFixed(1) }, fa: { f: E.fa.f, t: +E.fa.t.toFixed(1) }, ab: [...E.ab], tb: E.tb.join(''), tr: E.tr.map(t => Math.ceil(t)), fx: { doble: Math.ceil(E.fx.doble), mata: Math.ceil(E.fx.mata), venta: Math.ceil(E.fx.venta) }, tor: Math.ceil(E.tor), cluecaAb: Math.round((E.cluecaAb || 0) * 10) / 10, cj: { ...E.cj, t: +E.cj.t.toFixed(1) }, pr: { ...E.pr, t: +E.pr.t.toFixed(1) }, ni: E.ni.map(n => +n.toFixed(2)) });
// Lo que llega por la red puede venir incompleto: se completa con el vacío.
export function abreEstado(o) {
  const v = estadoVacio(); if (!o || typeof o !== 'object') return v;
  const tb = typeof o.tb === 'string' && o.tb.length === v.tb.length ? [...o.tb].map(c => Math.min(TABLAS, +c || 0)) : v.tb;
  return { ...v, ...o, ab: new Set(Array.isArray(o.ab) ? o.ab : []), tb, cj: { ...v.cj, ...o.cj }, pr: { ...v.pr, ...o.pr }, fa: { ...v.fa, ...o.fa }, mi: { ...v.mi, ...o.mi }, mq: v.mq && abreMision(o.mq, v.mq), pz: { ...v.pz, ...o.pz }, fx: { ...v.fx, ...o.fx } };
}
