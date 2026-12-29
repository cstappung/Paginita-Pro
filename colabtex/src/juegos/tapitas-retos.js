/* PRO TAPAGOL — los retos del día: cinco jugadas por resolver, las mismas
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

/* `uno`: es de un solo tiro; un pase cuenta como intento fallado.
   `falta` mira el gol y dice qué parte de la consigna no se cumplió.
   `va` recibe goles directos, goles por banda y goles tras un pase (partes de 0 a 1),
   los tiros que son pase, y cuántos pasos de medio grado perdona el mejor tiro. */
export const TP_RETOS = [
  { n: "Al arco", d: "Haz el gol de un tiro.", uno: true, va: g => g >= 0.1 },
  { n: "Puntería", d: "Hay poco espacio: un solo tiro.", uno: true, va: g => g >= 0.035 && g <= 0.075 },
  { n: "Por la banda", d: "Que la pelota rebote en la banda.", uno: true, falta: h => (h.banda ? "" : "Faltó la banda"), va: (g, b, p, np, w) => b >= 0.015 && b <= 0.045 && g - b <= 0.002 && w >= 4 },
  { n: "Pase y gol", d: "Pásala a otra tapa tuya y remata.", falta: h => (h.pases ? "" : "Faltó el pase"), pase: true, va: (g, b, p, np) => g <= 0.025 && p >= 0.035 && np >= 0.05 },
  { n: "El difícil", d: "Un tiro y muy pocas soluciones.", uno: true, va: (g, b, p, np, w) => g >= 0.007 && g <= 0.016 && w >= 3 }
];
/* Cuántos pasos de medio grado, para un lado y otro, sigue siendo gol. */
function perdona(mesa, t) {
  let w = 1;
  for (const s of [0.0087265, -0.0087265]) { let { dx, dy } = t; for (let k = 0; k < 6; k++) { const x = dx - dy * s, y = dy + dx * s, l = Math.sqrt(x * x + y * y), m = tpClona(mesa); dx = x / l; dy = y / l; tpSimula(m, { ...t, dx, dy }); if (m.gol !== 0) break; w++; } }
  return w;
}
function mide(mesa, r, conPase, M) {
  let g = 0, b = 0, p = 0, n = 0, np = 0, w = 0;
  for (let k = 0; k < M; k++) {
    const m = tpClona(mesa), t = tpApunta(mesa, 0, r, 1, 0.35), s = tpSimula(m, t);
    if (s.pase >= 0) np++;
    if (m.gol === 0) { g++; if (s.bandaP) b++; if (w < 4 && g < 20) w = Math.max(w, perdona(mesa, t)); }
    else if (conPase && s.pase >= 0 && n < M / 30) { n++; for (let q = 0; q < 24; q++) { const c = tpClona(m); tpSimula(c, tpApunta(m, 0, r, 1, 0.3)); if (c.gol === 0) p++; } }
  }
  return [g / M, b / M, n ? p / (n * 24) : 0, np / M, w];
}
/* La jugada de una semilla: un partido corto entre robots, parado a la mitad. */
export function tpJugada(n) {
  const r = tpSemilla(n), m = tpMesa(Math.floor(r() * 6), Math.floor(r() * 6));
  let b = r() < 0.5 ? 0 : 1;
  for (let k = 4 + Math.floor(r() * 6); k > 0 && m.gol < 0; k--) { const t = tpApunta(m, b, r, 0.8); tpSimula(m, { ...t, i: t.i + b * 6, p: 0 }); b = 1 - b; }
  for (const q of m.q) { q.x = Math.round(q.x * 10) / 10; q.y = Math.round(q.y * 10) / 10; }
  return m;
}
/* ¿Sirve para el reto `i`? Lo usan la prueba y `BANCO` (se arma aparte: medir
   en el teléfono tardaba minutos). Mide 1500 tiros: con 160 se colaban mesas
   sin solución y «El difícil» salía más fácil que «Puntería». Si cambia la
   física, se vuelve a armar. */
export function tpSirve(n, i) {
  const m = tpJugada(n), P = m.q[12], R = TP_RETOS[i], r = tpSemilla(n + 1);
  if (m.gol >= 0 || P.x < TP.L * 0.3 || P.x > TP.L * 0.9) return false;
  /* Dos pasadas cortas botan casi todas antes de medir en serio. */
  const [g, , , np] = mide(m, r, false, 150);
  if (i === 0 ? g < 0.06 : i === 3 ? g > 0.04 || np < 0.03 : g > [0, 0.12, 0.08, 0, 0.05][i] || i < 3 && !g) return false;
  if (i) { const [h, b] = mide(m, r, false, 450); if (i === 3 ? h > 0.035 : !h || h > [0, 0.1, 0.065, 0, 0.028][i] || i === 1 && h < 0.02 || i === 2 && h - b > 0.005) return false; }
  return R.va(...mide(m, r, R.pase, 1500));
}
export const BANCO = [
  [102,297,396,439,455,547,710,718,757,1149,1198,1414,1488,1558,1663,1670,1683,1740,1759,1851,1993,2065,2070,2086,2247,2338,2626,2639,2653,2685,2730,2742,2776,2857,2889,3050,3068,3182,3199,3281,3515,3592,3598,3728,3733,3774,3864,4017,4019,4063,4071,4105,4261,4375,4377,4537,4549,4736,4749,4992,5046,5067,5121,5123,5128,5151,5198,5227,5246,5318,5365,5376,5389,5395,5703,5817,5956,5969,6048,6161,6314,6342,6537,6591,6598,6688,6772,6874,6879,6970,7093,7456,7508,7648,7707,7712,7749,7764,8156,8171,8241,8256,8298,8399,8403,8479,8508,8569,8803,8885,8930,8963,8972,9156,9177,9178,9269,9301,9334,9387],
  [100026,100036,100040,100043,100072,100078,100098,100128,100133,100177,100193,100195,100262,100297,100330,100343,100363,100386,100393,100422,100434,100440,100480,100495,100506,100510,100554,100586,100587,100604,100630,100658,100667,100669,100681,100692,100756,100774,100780,100793,100800,100803,100805,100809,100815,100826,100838,100867,100891,100964,100999,101001,101084,101124,101211,101248,101268,101298,101310,101343,101365,101386,101390,101395,101427,101434,101448,101454,101573,101581,101638,101645,101716,101724,101751,101763,101803,101804,101833,101862,101878,101898,101917,101933,101946,101953,101960,101969,102002,102045,102081,102094,102119,102122,102129,102139,102175,102186,102193,102195,102197,102201,102248,102257,102266,102281,102299,102305,102312,102361,102383,102384,102409,102410,102412,102446,102493,102516,102523,102539],
  [200038,200210,200221,200300,200516,200583,200586,200588,200735,200746,200829,200850,200883,200961,200964,201002,201210,201283,201330,201456,201514,201519,201698,201706,201722,201786,201802,201821,201849,201873,201927,201995,202030,202043,202072,202130,202144,202165,202221,202260,202307,202371,202387,202405,202410,202509,202548,202601,202691,202806,202853,202944,202954,203002,203033,203160,203162,203321,203347,203628,203636,203707,203723,203774,203795,203903,203918,204018,204101,204151,204243,204301,204324,204450,204524,204531,204544,204553,204603,204636,204641,204712,204752,204795,204898,204986,205108,205154,205199,205205,205829,205896,205931,205939,205957,206033,206054,206308,206310,206367,206394,206556,206581,206583,206718,206846,206874,206898,206922,206937,207018,207044,207063,207132,207207,207231,207278,207369,207461,207500],
  [300066,300496,301425,303168,303574,303905,307356,307657,308024,308280,310266,311332,311361,311878,312580,312826,312862,313705,315075,315404,316648,319021,319073,320463,321788,322043,322631,325022,325111,326062,328110,329214,330231,330288,330974,331273,350379,350765,350923,352845,355093,357133,357566,358364,358713,361311,362414,363868,364819,365171,365183,367391,369079,369116,371287,372990,377410,380034],
  [400009,400018,400038,400046,400050,400053,400057,400070,400081,400088,400090,400091,400093,400104,400114,400116,400117,400135,400146,400147,400148,400152,400155,400174,400181,400213,400217,400221,400242,400245,400256,400258,400281,400295,400306,400307,400357,400361,400373,400374,400394,400397,400409,400424,400425,400431,400434,400437,400442,400457,400459,400463,400473,400477,400478,400488,400498,400538,400549,400563,400565,400571,400576,400593,400600,400606,400621,400625,400627,400633,400638,400642,400649,400684,400691,400705,400715,400718,400724,400726,400727,400740,400783,400803,400808,400813,400845,400850,400867,400882,400900,400932,400946,400949,400974,400985,401017,401019,401020,401025,401039,401048,401066,401082,401097,401114,401123,401149,401156,401178,401189,401195,401207,401220,401230,401232,401241,401246,401248,401274]
];
/* El reto `i` (0 a 4) de un día: la mesa ya armada. */
export function tpReto(dia, i) { const l = BANCO[i], n = l.length; return tpJugada(l[(dia * 7 + i * 3) % n]); }
/* Estrellas según en qué intento salió. */
export const tpEstrellas = n => (!n ? 0 : n === 1 ? 3 : n <= 3 ? 2 : 1);
