/* Verificador antitrampas de PRO TENIS (ver docs/antitrampas.md y docs/antitrampas/tenis.md).

   Tres tablas: `club-tenis-copa` y `club-tenis-dobles` (la Copa 1 contra 1 y 2 contra 2: 100 por rival vencido más la diferencia de puntos, tope 50 por rival) y
   `club-tenis-peloteo` (golpes seguidos, tres vidas). La prueba es `{v, u, p:[{s, g}]}`: la versión del motor, la cuenta y,
   por partido, la semilla y los golpes que hizo la persona. Aquí se vuelven a jugar con el MISMO motor
   (`juegos/club/tenis/motor.js`): el rival, la física y el marcador salen de ahí, así que solo cuenta lo que de verdad se
   consigue con esos golpes. */
import M from '../../../../../juegos/club/tenis/motor.js';

export const PRUEBA = 1;
export const MAX_COPA = 15000, MAX_PELOTEO = 10000;
const MAX_PARTIDOS = 100, MAX_GOLPES = 4000;
/* Un golpe «perfecto» es a ±35 ms del momento justo. Con el celular, el ratón o el teclado, una persona acierta mucho
   menos de la mitad; un programa casi todos. */
export const PERFECTOS_MIN = 40, PERFECTOS_PARTE = .85;

const decodifica = g => {
  if (!Array.isArray(g) || g.length > MAX_GOLPES) return null;
  let t = 0; const r = [];
  for (const x of g) {
    if (!Array.isArray(x) || x.length !== 5 || !x.every(Number.isInteger)) return null;
    const [d, v, e, l, a] = x; t += d;
    if (d < 0 || v < 0 || v > 100 || e < -100 || e > 100 || l < -100 || l > 100 || a < 0 || a > 6) return null;
    r.push({ t, j: 0, v: v / 100, e: e / 100, l: l / 100, a });
  }
  return r;
};

export function verifica(dato, prueba, ctx) {
  const c = /^club-tenis-(copa|dobles|peloteo)$/.exec(String(dato && dato.categoria || ''));
  if (!c) return 'PRO TENIS no tiene esa tabla.';
  if (!prueba || typeof prueba !== 'object' || Array.isArray(prueba)) return 'La prueba de PRO TENIS no tiene la forma esperada.';
  if (prueba.v !== M.VERSION) return 'La prueba es de otra versión de PRO TENIS (recarga la página).';
  const uid = (ctx && ctx.uid) || dato.uid;
  if (typeof prueba.u !== 'string') return 'La prueba no dice de qué cuenta es.';
  if (uid && prueba.u !== uid) return 'La prueba es de una partida de otra cuenta.';
  const copa = c[1] !== 'peloteo', dobles = c[1] === 'dobles', P = prueba.p;
  if (!Array.isArray(P) || !P.length || P.length > (copa ? MAX_PARTIDOS : 1)) return 'La prueba no trae los partidos.';
  const puntos = Number(dato.puntos);
  if (!Number.isSafeInteger(puntos) || puntos < 1 || puntos > (copa ? MAX_COPA : MAX_PELOTEO)) return 'El puntaje no es válido.';

  let total = 0, ticks = 0, golpes = 0, perfectos = 0;
  for (let n = 0; n < P.length; n++) {
    const p = P[n], g = p && decodifica(p.g);
    if (!g || !Number.isSafeInteger(p.s)) return 'Los golpes de la prueba no se pueden leer.';
    const r = M.rival(n), semilla = M.mezcla(p.s, prueba.u);
    const op = copa ? { semilla, piso: r.piso, ia: [null, r.ia], juegos: r.juegos, saca: n % 2, dobles } : { semilla, piso: 'dura', ia: [null, 1], modo: 'peloteo' };
    const e = M.rejuega(op, g);
    if (e.fase !== 'fin') return 'La partida rehecha no llega al final.';
    ticks += e.t; golpes += e.est[0].puntos === undefined ? 0 : g.length; perfectos += e.est[0].perfectos;
    if (!copa) { total = e.total; break; }
    if (e.gano === 0) total += 100 + Math.max(0, Math.min(50, e.est[0].puntos - e.est[1].puntos));
    else if (n !== P.length - 1) return 'Hay partidos después de una derrota.';
  }
  if (total !== puntos) return `La partida rehecha hace ${total} puntos, no ${puntos}.`;
  if (Number(dato.tiempo) < ticks * 1000 / M.HZ * .9) return 'La partida duró menos en el reloj que en el juego.';
  if (perfectos >= PERFECTOS_MIN && perfectos > golpes * PERFECTOS_PARTE) return `${perfectos} golpes perfectos de ${golpes}: así juega un programa.`;
  return null;
}

export function sospecha(categoria, fila) {
  const c = /^club-tenis-(copa|dobles|peloteo)$/.exec(String(categoria || ''));
  if (!c || !fila) return null;
  const p = Number(fila.puntos), t = Number(fila.tiempo);
  if (!Number.isFinite(p) || !Number.isFinite(t)) return null;
  if (p > (c[1] !== 'peloteo' ? MAX_COPA : MAX_PELOTEO)) return `${p} puntos: más de lo que la tabla admite.`;
  if (c[1] === 'peloteo' && t < p * 500) return `${p} golpes en ${(t / 1000).toFixed(0)} s: la pelota no va tan rápido.`;
  return null;
}
