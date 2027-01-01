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
  [3,55,59,64,73,83,106,153,169,175,182,212,230,237,270,315,341,346,370,443,486,504,526,597,604,615,648,716,761,762,768,774,804,846,853,902,957,958,959,984,1020,1022,1040,1096,1132,1193,1219,1259,1280,1310,1379,1385,1390,1410,1414,1417,1432,1442,1454,1463,1465,1494,1495,1516,1529,1536,1540,1558,1602,1626,1633,1668,1710,1715,1731,1855,1860,1873,1944,1953],
  [100011,100018,100031,100045,100061,100064,100076,100080,100102,100106,100126,100140,100153,100154,100158,100162,100165,100172,100178,100185,100236,100240,100252,100255,100280,100298,100304,100309,100343,100351,100369,100392,100429,100436,100449,100476,100487,100503,100511,100524,100533,100545,100560,100568,100572,100587,100590,100603,100605,100637,100674,100676,100683,100709,100714,100727,100734,100778,100779,100783,100791,100793,100825,100837,100849,100865,100869,100904,100926,100943,100953,100961,101032,101035,101044,101070,101080,101106,101107,101115],
  [200001,200047,200097,200249,200291,200313,200333,200400,200405,200425,200445,200449,200457,200501,200528,200648,200829,200859,200890,200909,200932,201017,201112,201154,201195,201216,201218,201233,201236,201290,201305,201307,201338,201365,201414,201512,201531,201679,201685,201816,201850,201863,201913,202009,202056,202079,202175,202182,202203,202368,202401,202427,202433,202452,202467,202595,202598,202637,202785,202803,202829,202836,202924,203039,203086,203096,203102,203168,203184,203284,203393,203418,203451,203466,203491,203493,203546,203623,203633,203700],
  [300015,300022,300025,300035,300040,300047,300054,300091,300099,300108,300116,300128,300150,300158,300175,300192,300200,300223,300249,300366,300388,300429,300443,300444,300489,300515,300549,300590,300599,300607,300626,300633,300635,300637,300669,300676,300690,300713,300727,300731,300739,300781,300797,300799,300800,300808,300817,300818,300875,300885,300892,300910,300913,300916,300927,300940,300966,300970,300983,301006,301009,301037,301038,301042,301051,301052,301061,301069,301070,301080,301107,301115,301130,301185,301187,301196,301206,301218,301239,301271],
  [400013,400017,400034,400048,400060,400080,400105,400140,400164,400178,400187,400229,400307,400348,400360,400386,400410,400415,400429,400453,400460,400466,400477,400478,400489,400531,400540,400545,400563,400569,400632,400667,400691,400707,400710,400725,400737,400745,400788,400823,400863,400865,400876,400895,400899,400905,400917,400975,401004,401012,401023,401031,401034,401036,401079,401129,401139,401146,401153,401172,401195,401199,401210,401211,401223,401230,401238,401256,401258,401280,401304,401308,401309,401320,401324,401381,401382,401431,401434,401472]
];
/* El reto `i` (0 a 4) de un día: la mesa ya armada. */
export function tpReto(dia, i) { const l = BANCO[i], n = l.length; return tpJugada(l[(dia * 7 + i * 3) % n]); }
/* Estrellas según en qué intento salió. */
export const tpEstrellas = n => (!n ? 0 : n === 1 ? 3 : n <= 3 ? 2 : 1);
