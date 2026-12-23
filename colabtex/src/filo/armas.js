/* FILO: qué arma se ve. Un nivel usa una sola; «Sin fin» trae las tres listas
   desde la carga y cambia la que está en la mano (`est.arma`) sin crear nada. */
import * as espada from './espada.js';
import * as pistola from './pistola.js';
import * as martillo from './martillo.js';

const TODAS = { katana: espada, martillo, pistola };
export function crea(ctx) {
  const T = ctx.trazado; if (!T.tramos) return TODAS[T.arma || 'katana'].crea(ctx);
  const A = Object.fromEntries(Object.entries(TODAS).map(([k, m]) => [k, m.crea(ctx)])); let mano = 'katana'; const cada = f => { for (const k in A) f(A[k], k); };
  return {
    listo: Promise.all(Object.values(A).map(a => a.listo)), get manos() { return A[mano].manos; }, get mano() { return mano; }, A,
    reinicia(e) { mano = e.arma || 'katana'; cada((a, k) => { a.reinicia?.(e); if (k !== mano) a.esconde?.(); }); },
    evento(ev, e) { if (ev[0] === 'arma') { A[mano].esconde?.(); mano = ev[1]; ctx.golpe = 0; A[mano].reinicia?.(e); return; } A[mano].evento?.(ev, e); },
    /* Los portones se ven venir antes de tener la pistola y siguen ahí después. */
    cuadro(e, dt, a) { if (mano !== 'pistola') A.pistola.tiros.cuadro(e, dt); A[mano].cuadro?.(e, dt, a); },
    calidad(c) { cada(a => a.calidad?.(c)); }, ajusta(q) { cada(a => a.ajusta?.(q)); }, cambia(q) { cada(a => a.cambia?.(q)); }, nivel(t) { cada(a => a.nivel?.(t)); },
    calienta(si) { cada(a => a.calienta?.(si)); }, suelta() { cada(a => a.suelta?.()); },
  };
}
