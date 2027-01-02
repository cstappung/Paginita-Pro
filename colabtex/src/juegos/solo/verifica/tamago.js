/* Verificador antitrampas de PRO TAMAGO GAME (docs/antitrampas/tamago.md).

   Qué hace: vuelve a jugar la partida con el MISMO motor (la semilla, la
   cuenta y cada jugada con su paso) y comprueba que salgan los mismos
   puntos y el mismo tiempo.
   Por qué así: el puntaje que manda el navegador se puede inventar desde la
   consola; una partida que al rehacerla da otra cosa, no.

   El motor avisa cada `TROZO` pasos para dejar respirar a la página: una
   partida de diez minutos son 36 000 pasos.

   El límite honesto: un programa que juegue con eventos de verdad saca una
   prueba válida. */
import M from '../../../../../juegos/club/tamago/motor.js';
import { dosRelojes } from './patrones.js';

export const PRUEBA = 1;

const CAT = 'club-tamago-puntos';
const MAX_PUNTOS = 1000000;
const MAX_PASOS = 60 * 60 * 60 * 3;                    // tres horas de juego
const TROZO = 900;                                     // 15 s de juego por tramo

export async function verifica(dato, prueba, ctx) {
  if (!dato || dato.categoria !== CAT) return 'PRO TAMAGO GAME no tiene esa tabla.';
  if (!prueba || typeof prueba !== 'object' || Array.isArray(prueba)) return 'La prueba no tiene la forma esperada.';
  if (prueba.v !== 1) return 'La prueba es de otra versión del juego (recarga la página).';
  const uid = (ctx && ctx.uid) || dato.uid;
  if (typeof prueba.u !== 'string') return 'La prueba no dice de qué cuenta es.';
  if (uid && prueba.u !== uid) return 'La prueba es de una partida de otra cuenta.';
  if (!Number.isSafeInteger(prueba.s) || prueba.s < 0 || prueba.s > 0xFFFFFFFF) return 'La semilla de la partida no es válida.';
  if (!Number.isSafeInteger(prueba.n) || prueba.n < 1 || prueba.n > MAX_PASOS) return 'La duración de la partida no es válida.';
  const puntos = Number(dato.puntos), tiempo = Number(dato.tiempo);
  if (!Number.isSafeInteger(puntos) || puntos < 1 || puntos > MAX_PUNTOS) return 'El puntaje no es válido.';
  const reloj = dosRelojes(prueba.a, prueba.w);
  if (reloj) return reloj;
  // El motor no puede haber ido más rápido que el reloj (con 2 s de holgura).
  if (prueba.n * 1000 / M.HZ > prueba.a + 2000) return 'La partida avanzó más rápido que el reloj.';
  const jugadas = M.decodifica(prueba.j);
  if (!jugadas || !jugadas.length) return 'Las jugadas de la prueba no se pueden leer.';
  const g = M.rehacer(prueba.s, prueba.u, jugadas, prueba.n, TROZO);
  let r = g.next();
  while (!r.done) { await new Promise(ok => setTimeout(ok)); r = g.next(); }
  const { E, error } = r.value;
  if (error) return error;
  if (E.paso !== prueba.n) return 'La partida rehecha termina antes de lo que dice la prueba.';
  if (!!prueba.fin !== E.fin) return 'La partida rehecha no termina como dice la prueba.';
  if (E.puntos !== puntos) return `La partida rehecha suma ${E.puntos} puntos, no ${puntos}.`;
  if (tiempo !== Math.max(1, Math.round(E.paso * 1000 / M.HZ))) return 'El tiempo declarado no es el de la partida.';
  return null;
}

export function sospecha(categoria, fila) {
  if (categoria !== CAT || !fila) return null;
  const p = Number(fila.puntos), t = Number(fila.tiempo);
  if (!Number.isFinite(p) || !Number.isFinite(t)) return null;
  if (p > MAX_PUNTOS) return `${p} puntos: más de lo que la tabla admite.`;
  // Ni fabricando huevos sin parar se juntan más de 300 puntos por segundo de juego.
  if (p > 2000 + t * 0.3) return `${p} puntos en ${(t / 1000).toFixed(0)} s: demasiado rápido para el nido.`;
  return null;
}
