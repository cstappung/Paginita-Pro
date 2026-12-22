/* El giro de la ruleta — dónde están la rueda y la bola a cada hora. Puro:
   lo dibujan la rueda en 3D (casino3d/ruleta.js) y la de lienzo
   (casino-ruleta.js), y lo comprueba tests/casino.test.cjs.

   Rueda y bola son funciones del reloj, no de lo que avanzó cada cuadro:
   con la página trabada (un cuadro cada medio segundo) la rueda avanzaba
   a pasos de 50 ms como mucho mientras la bola, contada con el reloj,
   llegaba sola a su casilla. La rueda gira en sentido horario (`giroEn`:
   el impulso del crupier se apaga solo) y la bola al revés por la pista.
   Sale en cuanto se toca «Girar» (`arranca`); cuando el servidor da el
   número (`lanza`) se calcula cuánto más rueda por la pista para que, al
   frenar, caer y rebotar, quede justo en esa casilla. En la pista nunca
   cambia de sentido ni salta: lo único que se elige es cuánto dura.

   Los ángulos van en sentido horario vistos desde arriba, con 0 a la
   derecha; `r` es la fracción del radio de la rueda. */
import { RUEDA } from "./casino-motor.js";

const DOS_PI = 2 * Math.PI, modulo = (x, m) => ((x % m) + m) % m;
export const SEG = DOS_PI / 37;
const W_REPOSO = 0.3, W_IMPULSO = 1.8, FRENO = 3000;   // rad/s, rad/s, ms
const W_BOLA = 15, W_CAE = 3.2;
export const PISTA_MIN = 2600, CAIDA = 1500;
// el centro de la casilla i, en el marco de la rueda
export const casilla = i => (i + 0.5) * SEG - Math.PI / 2;

export function crearGiro(t0 = 0) {
  let g0 = 0, imp = 0, bola = null;
  const giroEn = t => g0 + W_REPOSO * (t - t0) / 1000 + imp * FRENO / 1000 * (1 - Math.exp(-(t - t0) / FRENO));
  const velGiro = t => W_REPOSO + imp * Math.exp(-(t - t0) / FRENO);
  /* Lo que la bola recorre en la pista (rad, hacia atrás) hasta la
     fracción s de un tramo de `tp` ms: frena de W_BOLA a W_CAE. */
  const recorrido = (tp, s) => tp / 1000 * (W_CAE * s + (W_BOLA - W_CAE) * (1 - Math.pow(1 - s, 3)) / 3);
  /* Dónde está la bola a la hora t: {ang, r, fase, b (0→1 al caer)}. */
  function posicion(t) {
    if (!bola) return null;
    if (bola.modo === "reposo") return { ang: giroEn(t) + casilla(bola.idx), r: 0.62, fase: "reposo" };
    if (bola.modo === "sale") return { ang: bola.th0 - W_BOLA * (t - bola.t0) / 1000, r: 0.9, fase: "pista" };
    const T = t - bola.t0;
    if (T < bola.tp) {
      const s = T / bola.tp;
      return { ang: bola.th0 - recorrido(bola.tp, s), r: 0.9 - 0.035 * s * s, fase: "pista", s };
    }
    const q = Math.min(1, (T - bola.tp) / CAIDA), d = CAIDA / 1000, x = q * d;
    const b = Math.min(1, q / 0.8), suave = b * b * (3 - 2 * b);
    const phi = bola.phi1 + bola.v1 * x - bola.v1 * x * x / (2 * d) + 0.1 * Math.sin(b * Math.PI * 7) * (1 - b) * (1 - b);
    return { ang: giroEn(t) + phi, r: 0.865 + (0.62 - 0.865) * suave + 0.07 * Math.abs(Math.sin(b * Math.PI * 3.5)) * Math.pow(1 - b, 1.4), rebote: Math.floor(b * 3.5), b, fase: "cae" };
  }
  function arranca(t) {
    const p = posicion(t);
    g0 = modulo(giroEn(t), DOS_PI); t0 = t; imp = W_IMPULSO - W_REPOSO;
    bola = { modo: "sale", t0: t, th0: p ? p.ang : -Math.PI / 2 };
  }
  /* Que caiga en el número n. Desde la pista, a la hora t: dura `tp` en
     la pista y CAIDA en caer, y al final del todo su ángulo en la rueda
     es `phi1 + v1·CAIDA/2` (frena parejo hasta quedar quieta en ella).
     Ese final baja con tp, así que se busca el primer tp que lo deja en
     la casilla. Sin número (null), cae donde la lleve el tramo más corto.
     Devuelve la hora a la que queda quieta. */
  function lanza(n, t) {
    if (!bola || bola.modo !== "sale") arranca(t);
    const th0 = posicion(t).ang, d = CAIDA / 1000;
    const plan = tp => { const v1 = -W_CAE - velGiro(t + tp), phi1 = th0 - recorrido(tp, 1) - giroEn(t + tp); return { tp, v1, phi1, fin: phi1 + v1 * d / 2 }; };
    const f0 = plan(PISTA_MIN).fin;
    const idx = n == null ? Math.floor(modulo(f0 + Math.PI / 2, DOS_PI) / SEG) % 37 : Math.max(0, RUEDA.indexOf(n));
    const meta = f0 - modulo(f0 - casilla(idx), DOS_PI);
    let a = PISTA_MIN, b = PISTA_MIN + 1000;
    while (plan(b).fin > meta) b += 1000;
    for (let i = 0; i < 48; i++) { const m = (a + b) / 2; if (plan(m).fin > meta) a = m; else b = m; }
    const p = plan(b);
    bola = { modo: "frena", t0: t, th0, tp: p.tp, v1: p.v1, phi1: p.phi1, idx };
    return t + p.tp + CAIDA;
  }
  return {
    giroEn, velGiro, posicion, arranca, lanza,
    /* Quieta en su casilla: al terminar de caer. */
    queda() { if (bola && bola.modo === "frena") bola = { modo: "reposo", idx: bola.idx }; },
    /* Antes del primer giro, la bola espera en el último número que salió.
       Después queda donde cayó: la lectura que trae esa tirada puede
       llegar más tarde y traer la anterior como última. */
    reposa(n) { if (!bola || bola.inicial) bola = { modo: "reposo", idx: Math.max(0, RUEDA.indexOf(n)), inicial: true }; },
    get modo() { return bola ? bola.modo : ""; },
    get idx() { return bola ? bola.idx : -1; }
  };
}
