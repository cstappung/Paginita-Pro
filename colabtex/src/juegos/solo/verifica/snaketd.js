/* Verificador antitrampas de Snake Club 3D (ver docs/antitrampas.md y
   docs/antitrampas/snaketd.md).

   Seis tablas, `club-snaketd-(isla|locura)-(chico|mediano|grande)`: puntos =
   el puntaje de la partida, tiempo = lo que duró en tiempo de juego. El juego
   manda `{v, m, t, s, u, j, n, r, a, w}`: el modo, el tamaño, la semilla, la
   cuenta, cada jugada con su Δtics, código y origen (`j`, el texto de
   `codifica`), el tic final, los ms de reloj y lo jugado sin pausas en los dos
   relojes. Aquí se vuelve a jugar con el MISMO motor
   (`juegos/club/snaketd/motor.js`):

   - la partida rehecha llega al tic `n` con exactamente esos puntos, y todas
     las jugadas se pueden hacer;
   - la cuenta va en la semilla del azar: la prueba de otra persona no rehace
     la misma partida;
   - ninguna jugada sintética (`x`);
   - el reloj real no puede ir más rápido que el del juego (hay una sola
     velocidad), y los dos relojes tienen que coincidir (`dosRelojes`);
   - la mano: un programa llega a cada fruta por el camino más corto, sin un
     paso de más, fruta tras fruta. El umbral es alto a propósito: el juego es
     nuevo y todavía no hay tablas reales con que afinarlo. */
import M from '../../../../../juegos/club/snaketd/motor.js';
import { rachas, dosRelojes } from './patrones.js';

export const PRUEBA = 1;
export const MAX_PUNTOS = 1000000;
/* Frutas lejanas (a CERCA casillas o más) seguidas por el camino más corto. */
export const RACHA_CAMINO = 25;
const CERCA = 6;
/* Lo más que rinde un segundo de juego, con mucho margen: un festín entero
   más la fruta con puntos dobles no pasa de 60. */
const PUNTOS_SEGUNDO = 120;

const categoriaDe = c => {
  const x = /^club-snaketd-(isla|locura)-(chico|mediano|grande)$/.exec(String(c || ''));
  return x ? { modo: x[1], tam: x[2] } : null;
};
const msDe = n => Math.max(1, n * M.PASO_MS);

export function verifica(dato, prueba, ctx) {
  const cat = categoriaDe(dato && dato.categoria);
  if (!cat) return 'Snake Club 3D no tiene esa tabla.';
  if (!prueba || typeof prueba !== 'object' || Array.isArray(prueba)) return 'La prueba de Snake Club 3D no tiene la forma esperada.';
  if (!M.PRUEBA_VERSIONES.includes(prueba.v)) return 'La prueba es de otra versión de Snake Club 3D (recarga la página).';
  if (prueba.m !== cat.modo || prueba.t !== cat.tam) return 'La prueba es de otro modo o tamaño.';
  const uid = (ctx && ctx.uid) || dato.uid;
  if (typeof prueba.u !== 'string') return 'La prueba no dice de qué cuenta es.';
  if (uid && prueba.u !== uid) return 'La prueba es de una partida de otra cuenta.';
  if (!Number.isSafeInteger(prueba.s) || prueba.s < 0 || prueba.s > 0xFFFFFFFF) return 'La semilla de la partida no es válida.';
  const n = prueba.n;
  if (!Number.isSafeInteger(n) || n < 1 || n > M.MAX_TICS) return 'El final de la partida no es válido.';
  const puntos = Number(dato.puntos);
  if (!Number.isSafeInteger(puntos) || puntos < 1 || puntos > MAX_PUNTOS) return 'El puntaje no es válido.';
  if (Number(dato.tiempo) !== msDe(n)) return 'El tiempo declarado no es el de la partida.';
  const r = Number(prueba.r);
  if (!Number.isFinite(r) || r < msDe(n) * 0.9) return 'La partida duró menos en el reloj que en el juego.';
  const reloj = dosRelojes(prueba.a, prueba.w);
  if (reloj) return reloj;
  const jugadas = M.decodifica(prueba.j);
  if (!jugadas) return 'Las jugadas de la prueba no se pueden leer.';
  if (jugadas.some(j => j[2] === 'x')) return 'La partida trae jugadas que no hizo una mano (eventos sintéticos).';

  const camino = [];
  let t0 = 0, d0 = -1;
  const lejos = E => E.fruta ? Math.abs(E.cuerpo[0].x - E.fruta.x) + Math.abs(E.cuerpo[0].y - E.fruta.y) : -1;
  const res = M.rehace({ modo: cat.modo, tam: cat.tam, semilla: prueba.s, cuenta: prueba.u, v: prueba.v }, jugadas, n, (E, j) => {
    if (j) return;
    if (E.ev.some(x => x.k === 'come' || x.k === 'rival-come')) {
      if (d0 >= CERCA && E.ev.some(x => x.k === 'come')) camino.push(E.tick - t0 === d0);
      t0 = E.tick; d0 = lejos(E);
    }
    if (E.ev.some(x => x.k === 'portal')) d0 = -1;      // por un portal la cuenta de pasos ya no vale
  });
  if (res.error) return res.error;
  if (res.E.tick !== n) return 'La partida rehecha termina antes de lo que dice la prueba.';
  if (res.E.puntos !== puntos) return `La partida rehecha hace ${res.E.puntos} puntos, no ${puntos}.`;
  const { larga } = rachas(camino, x => x);
  if (larga >= RACHA_CAMINO) return `${larga} frutas lejanas seguidas por el camino más corto, sin un solo paso de más: así juega un programa.`;
  return null;
}

export function sospecha(categoria, fila) {
  if (!categoriaDe(categoria) || !fila) return null;
  const p = Number(fila.puntos), t = Number(fila.tiempo);
  if (!Number.isFinite(p) || !Number.isFinite(t)) return null;
  if (p > MAX_PUNTOS) return `${p} puntos: más de lo que la tabla admite.`;
  if (t % M.PASO_MS) return 'El tiempo no es un número entero de pasos.';
  if (p > 1000 && p / (t / 1000) > PUNTOS_SEGUNDO) return `${p} puntos en ${(t / 1000).toFixed(1)} s: el juego no da más de ${PUNTOS_SEGUNDO} por segundo.`;
  return null;
}
