/* Verificador antitrampas de FILO (ver docs/antitrampas.md y
   docs/antitrampas/filo.md).

   Una tabla por nivel, `club-filo-<nivel>`: puntos = 1 fijo, y compite el
   tiempo. El juego manda `{v, l, o, u, n, j, k, r, a, w}`: versión del motor,
   nivel, opciones, cuenta, pasos hasta la meta, la grabación de la entrada
   (`repeticion.js`), el sello y los relojes. Aquí se vuelve a correr con el
   MISMO motor y el MISMO trazado:

   - la carrera rehecha tiene que llegar a la meta justo en el paso `n`;
   - el tiempo declarado es `n` pasos de 1/120 s, ni un milisegundo menos;
   - la grabación termina ahí: una tecla de más o de menos no pasa;
   - el sello es de esta cuenta;
   - el reloj real no va más rápido que el juego, y los dos relojes coinciden
     (`dosRelojes`): jugar en cámara lenta con una extensión se nota.

   «Sin fin» (`club-filo-sinfin`) compite por metros: `puntos` = los metros de
   la carrera rehecha con la misma semilla (`o.semilla`), al paso `n`. No hace
   falta que termine ahí: los metros solo suben, y una carrera que no cabe en
   su prueba (`R.MAX_SINFIN`, dos horas) manda solo la parte que cabe. Una hora
   de carrera se rehace de a poco (`rehaceSuave`) para no pegar la página. */
import M from '../../../../../juegos/club/filo/motor.js';
import R from '../../../../../juegos/club/filo/repeticion.js';
import { TRAZADOS } from './filo-trazados.js';
import { nivelDeCategoriaFilo } from '../filo-niveles.js';
import { dosRelojes } from './patrones.js';

export const PRUEBA = 1;
/* Nadie avanza más rápido que esto, en m/s, ni encadenando impulsos. */
const VEL_MAX = 30;
/* Los poderes que hoy existen; `tranquilo` nunca entra en una tabla. */
export const PODERES = ['', 'estocada'];

/* Lo menos que puede durar un nivel: la recta de la salida a la meta. */
export function minimoFilo(id) {
  const t = TRAZADOS[id];
  if (!t || !t.meta) return 1;
  const cerca = (v, a, b) => Math.max(Math.min(a, b) - v, 0, v - Math.max(a, b));
  const i = t.inicio, m = t.meta, x = cerca(i.x, m.x0, m.x1), y = cerca(i.y, m.y0, m.y1), z = cerca(i.z, m.z0, m.z1);
  return Math.max(1, Math.floor(Math.sqrt(x * x + y * y + z * z) / VEL_MAX * 1000));
}

export async function verifica(dato, prueba, ctx) {
  const nivel = nivelDeCategoriaFilo(dato && dato.categoria), trazado = nivel && TRAZADOS[nivel.id];
  if (!trazado) return 'FILO no tiene esa tabla.';
  if (!prueba || typeof prueba !== 'object' || Array.isArray(prueba)) return 'La prueba de FILO no tiene la forma esperada.';
  if (prueba.v !== M.VERSION) return 'La prueba es de otra versión de FILO (recarga la página).';
  if (prueba.l !== nivel.id) return 'La prueba es de otro nivel.';
  const sinfin = !!nivel.infinito, metros = Number(dato.puntos);
  if (sinfin && !(Number.isSafeInteger(metros) && metros > 0)) return 'Los metros no son válidos.';
  if (!sinfin && metros !== 1) return 'El puntaje de FILO es siempre 1: compite el tiempo.';
  const o = prueba.o;
  if (!o || typeof o !== 'object' || (sinfin ? Object.keys(o).join() !== 'semilla' || !Number.isSafeInteger(o.semilla) || o.semilla < 1 || o.semilla >= 0x7fffffff : Object.keys(o).some(k => k !== 'poder') || !PODERES.includes(o.poder || ''))) return 'Las opciones de la carrera no son válidas para la tabla.';
  const uid = (ctx && ctx.uid) || dato.uid;
  if (typeof prueba.u !== 'string') return 'La prueba no dice de qué cuenta es.';
  if (uid && prueba.u !== uid) return 'La prueba es de una carrera de otra cuenta.';
  const n = prueba.n;
  if (!Number.isSafeInteger(n) || n < 1 || n > (sinfin ? R.MAX_SINFIN : R.MAX_PASOS)) return 'El final de la carrera no es válido.';
  if (Number(dato.tiempo) !== R.msDe(n)) return 'El tiempo declarado no es el de la carrera.';
  if (typeof prueba.j !== 'string') return 'La prueba no trae la grabación.';
  if (prueba.k !== R.sello(prueba.u, prueba.l, n, prueba.j)) return 'El sello de la carrera no es el de esta cuenta.';
  const r = Number(prueba.r);
  if (!Number.isFinite(r) || r < R.msDe(n) * 0.9) return 'La carrera duró menos en el reloj que en el juego.';
  if (prueba.a === undefined || prueba.w === undefined) return 'La prueba no trae los relojes.';
  const reloj = dosRelojes(prueba.a, prueba.w);
  if (reloj) return reloj;
  if (Number(prueba.a) < R.msDe(n) * 0.9) return 'El juego corrió más rápido que el reloj.';
  if (sinfin) {
    const v = await R.rehaceSuave(M, M.infinito.trazado(trazado), { semilla: o.semilla }, prueba.j, n);
    if (v.error) return v.error;
    if (v.fin && v.fin !== n) return 'La carrera rehecha se queda sin vidas antes.';
    const real = Math.floor(v.est.inf.metros);
    return real === metros ? null : `La carrera rehecha llega a ${real} m, no a ${metros}.`;
  }
  const res = R.rehace(M, trazado, { poder: o.poder || '' }, prueba.j, n);
  if (res.error) return res.error;
  if (!res.fin) return 'La carrera rehecha no llega a la meta.';
  if (res.fin !== n) return `La carrera rehecha llega a la meta en ${R.msDe(res.fin)} ms, no en ${R.msDe(n)}.`;
  return null;
}

export function sospecha(categoria, fila) {
  const nivel = nivelDeCategoriaFilo(categoria);
  if (!nivel || !fila) return null;
  const p = Number(fila.puntos), t = Number(fila.tiempo);
  if (!Number.isFinite(p) || !Number.isFinite(t)) return null;
  if (nivel.infinito) return Number.isSafeInteger(p) && p > 0 && p <= VEL_MAX * t / 1000 + 5 ? null : 'Más metros de los que alcanza a correr nadie en ese tiempo.';
  if (p !== 1) return 'En FILO los puntos son siempre 1.';
  if (t < minimoFilo(nivel.id)) return `${(t / 1000).toFixed(2)} s: ni en línea recta se llega tan rápido.`;
  if (R.msDe(Math.round(t * R.PASOS_SEG / 1000)) !== t) return 'El tiempo no es un número entero de pasos.';
  return null;
}
