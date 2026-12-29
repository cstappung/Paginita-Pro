/* PRO TAPITAS — los retos del día: cinco jugadas por resolver, las mismas
 * para todos. De cada una se guarda solo una semilla: la mesa sale de jugarla
 * con el motor (solo + − × ÷ y raíz, así que en cada equipo da lo mismo). */
import { TP, tpMesa, tpClona, tpSimula } from "./tapitas-motor.js";
import { tpApunta } from "./tapitas-bot.js";

/* Azar con semilla (mulberry32). */
export function tpSemilla(s) {
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/* El día local, en números corridos. */
export const tpDia = (f = new Date()) => Math.floor(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / 864e5);

const M = 160;
/* `va` recibe goles directos, goles por banda y goles tras un pase (partes de 0 a 1). */
export const TP_RETOS = [
  { n: "Al arco", d: "Haz el gol de un tiro.", va: (g, b) => g >= 0.1 && g - b >= 0.06 },
  { n: "Puntería", d: "Hay poco espacio: apunta bien.", va: g => g >= 0.03 && g <= 0.08 },
  { n: "Por la banda", d: "Directo no se puede: usa la banda.", va: (g, b) => b >= 0.012 && b === g },
  { n: "Pase y gol", d: "Pásala a otra tapa tuya y remata.", pase: true, va: (g, b, p) => g === 0 && p >= 0.02 },
  { n: "El difícil", d: "Hay solución, y es una sola.", va: g => g > 0 && g <= 0.013 }
];
function mide(mesa, r, conPase) {
  let g = 0, b = 0, p = 0, n = 0;
  for (let k = 0; k < M; k++) {
    const m = tpClona(mesa), s = tpSimula(m, tpApunta(mesa, 0, r, 1, 0.35));
    if (m.gol === 0) { g++; if (s.bandaP) b++; }
    else if (conPase && s.pase >= 0 && n < 5) { n++; for (let q = 0; q < 24; q++) { const c = tpClona(m); tpSimula(c, tpApunta(m, 0, r, 1, 0.3)); if (c.gol === 0) p++; } }
  }
  return [g / M, b / M, p / 120];
}
/* La jugada de una semilla: un partido corto entre robots, parado a la mitad. */
export function tpJugada(n) {
  const r = tpSemilla(n), m = tpMesa(Math.floor(r() * 6), Math.floor(r() * 6));
  let b = r() < 0.5 ? 0 : 1;
  for (let k = 4 + Math.floor(r() * 6); k > 0 && m.gol < 0; k--) { const t = tpApunta(m, b, r, 0.8); tpSimula(m, { ...t, i: t.i + b * 6 }); b = 1 - b; }
  for (const q of m.q) { q.x = Math.round(q.x * 10) / 10; q.y = Math.round(q.y * 10) / 10; }
  return m;
}
/* ¿Sirve para el reto `i`? Lo usan la prueba y `BANCO` (se arma aparte: medir
   en el teléfono tardaba segundos). Si cambia la física, se vuelve a armar. */
export function tpSirve(n, i) {
  const m = tpJugada(n), P = m.q[12];
  return m.gol < 0 && P.x > TP.L * 0.3 && P.x < TP.L * 0.9 && TP_RETOS[i].va(...mide(m, tpSemilla(n + 1), TP_RETOS[i].pase));
}
export const BANCO = [
  [5,104,147,321,363,428,548,549,615,718,785,789,835,960,985,1149,1183,1446,1460,1497,1511,1524,1663,1682,1705,1742,1772,1795,1904,2086,2105,2129,2219,2256,2271,2326,2345,2408,2598,2622],
  [100001,100002,100003,100016,100021,100044,100065,100078,100087,100096,100098,100122,100130,100140,100163,100169,100176,100177,100185,100191,100193,100195,100245,100294,100314,100332,100336,100345,100382,100393,100406,100409,100421,100427,100494,100504,100510,100552,100593,100622],
  [200030,200057,200066,200101,200103,200174,200183,200194,200210,200222,200265,200300,200376,200420,200441,200442,200461,200494,200586,200593,200659,200687,200707,200730,200758,200768,200819,200903,200946,201032,201109,201118,201152,201196,201214,201242,201282,201309,201316,201334],
  [300059,300259,300348,300901,300940,300967,301130,301208,301221,301345,301418,301565,301631,301862,301876,301910,301951,302034,302055,302291,302887,303150,303230,303278,303497,303571,303693,303694,303898,303938,303948,304008,304301,304337,304656,304712,304785,305113,305132,305230],
  [400001,400009,400013,400026,400029,400032,400057,400072,400082,400085,400090,400108,400111,400112,400114,400117,400122,400124,400125,400128,400131,400135,400148,400154,400157,400160,400180,400182,400187,400193,400201,400209,400236,400253,400267,400268,400293,400295,400302,400306]
];
/* El reto `i` (0 a 4) de un día: la mesa ya armada. */
export function tpReto(dia, i) { const l = BANCO[i], n = l.length; return tpJugada(l[(dia * 7 + i * 3) % n]); }
/* Estrellas según en qué intento salió. */
export const tpEstrellas = n => (!n ? 0 : n === 1 ? 3 : n <= 3 ? 2 : 1);
