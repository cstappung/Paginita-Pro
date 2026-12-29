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
  [24,41,55,64,73,83,133,134,162,169,175,182,212,230,270,307,318,346,370,391,394,443,481,486,504,520,526,597,623,684,721,761,774,804,817,846,853,902,958,959,1084,1104,1132,1193,1199,1219,1253,1259,1280,1310,1385,1414,1417,1432,1449,1450,1454,1463,1465,1494,1495,1513,1529,1606,1626,1633,1641,1668,1707,1721,1731,1750,1770,1801,1821,1841,1850,1855,1873,1878],
  [100006,100018,100037,100045,100061,100064,100080,100106,100117,100126,100140,100154,100158,100162,100165,100170,100172,100178,100179,100193,100225,100240,100255,100298,100304,100336,100337,100338,100343,100351,100372,100391,100401,100435,100449,100476,100533,100555,100568,100572,100587,100590,100592,100605,100672,100674,100675,100676,100696,100714,100774,100791,100837,100849,100851,100869,100926,100961,100992,101007,101014,101032,101044,101070,101080,101115,101132,101136,101142,101149,101170,101205,101209,101250,101288,101290,101334,101335,101346,101358],
  [200001,200017,200047,200097,200249,200251,200252,200313,200333,200364,200370,200400,200405,200425,200442,200445,200449,200501,200528,200622,200662,200793,200829,200856,200859,200909,200932,201014,201017,201154,201195,201216,201233,201236,201291,201305,201338,201365,201397,201399,201414,201512,201531,201678,201679,201685,201733,201850,201913,202039,202056,202079,202109,202368,202401,202433,202549,202590,202595,202637,202646,202652,202658,202785,202829,202836,203039,203086,203096,203097,203102,203184,203377,203393,203429,203451,203491,203493,203495,203507],
  [300015,300016,300022,300025,300035,300047,300062,300081,300102,300104,300132,300150,300158,300200,300249,300268,300288,300366,300388,300404,300443,300467,300590,300599,300626,300633,300635,300637,300676,300690,300727,300781,300787,300800,300808,300818,300875,300885,300892,300916,300925,300927,300959,300964,300966,301006,301007,301009,301029,301042,301046,301061,301069,301070,301080,301107,301164,301218,301239,301308,301309,301313,301319,301322,301341,301342,301357,301365,301383,301385,301390,301420,301424,301432,301478,301489,301490,301500,301527,301540],
  [400011,400013,400017,400060,400105,400127,400135,400140,400149,400162,400164,400178,400187,400229,400272,400283,400307,400348,400360,400364,400386,400414,400415,400429,400453,400461,400466,400477,400478,400489,400531,400532,400540,400603,400632,400650,400686,400702,400707,400710,400716,400726,400735,400737,400745,400788,400823,400863,400871,400876,400895,400905,401012,401023,401068,401138,401139,401172,401182,401183,401210,401211,401223,401230,401238,401243,401249,401258,401298,401304,401308,401309,401320,401324,401381,401382,401431,401434,401441,401472]
];
/* El reto `i` (0 a 4) de un día: la mesa ya armada. */
export function tpReto(dia, i) { const l = BANCO[i], n = l.length; return tpJugada(l[(dia * 7 + i * 3) % n]); }
/* Estrellas según en qué intento salió. */
export const tpEstrellas = n => (!n ? 0 : n === 1 ? 3 : n <= 3 ? 2 : 1);
