/* PRO TAPAGOL — el motor: física, formaciones, equipos y reductor.
 *
 * Cada tiro es UNA jugada del registro, `{t:"tiro", uid, i, dx, dy, f, at}`
 * (qué tapa, hacia dónde y con cuánta fuerza), y las dos máquinas simulan
 * la misma cancha a partir de ella. Para que salga igual en las dos:
 * paso fijo, nada de `Math.random`, y solo + − × ÷ y `sqrt`, que IEEE-754
 * define al bit (`sin` o `pow` no: cada navegador redondea a su manera).
 * Por eso la dirección viaja como vector y no como ángulo.
 *
 * Vive fuera de `motor.js` y se deja en `globalThis.TapitasMotor` (como
 * Tulones): así la práctica suelta (`juegos/tapitas/`) carga solo esto y
 * no los reductores de los demás juegos.
 *
 * Unidades: la cancha mide 1200 × 760. El asiento 0 (bando 0) defiende el
 * arco de la izquierda y el asiento 1 (bando 1), el de la derecha. Los
 * cuerpos van en un arreglo: 0–5 las tapas del bando 0, 6–11 las del
 * bando 1 (la primera de cada uno es el arquero, más grande: al dueño le gusta) y 12 la pelota. */

export const TP = {
  L: 1200, W: 760,
  R: 40, RA: 47, RP: 25,         // radio de la tapa, del arquero y de la pelota
  ARCO: 250, FONDO: 134, PALO: 9, // ancho y fondo del arco, radio del palo
  ESQ: 80,                       // las esquinas van cortadas: ahí la pelota se quedaba sin salida
  DT: 1 / 240,
  V: 2400,                       // rapidez con la fuerza al máximo
  FT: 780, FP: 390,              // cuánto frena el pasto a una tapa y a la pelota (u/s²)
  AIRE: 0.35,                    // y un poco más cuanto más rápido va
  MT: 1, MA: 1.5, MP: 0.42,      // masas
  EC: 0.9, EB: 0.74, EP: 0.7,    // rebote entre tapas, en la banda y en el palo
  ROCE: 0.14, ROCEB: 0.2,        // cuánto agarra un canto dentado a otro, y a la banda
  IMAN: 22, IMANV: 1600,         // el margen del pase: a cuánto de rozar, y yendo a menos de esto
  PARA: 2700,                    // llega más rápido que esto y la que recibe no la controla
  FW: 26,                        // cuánto frena el pasto el giro (rad/s²)
  TRAS_GOL: 0.8,                 // segundos que se deja correr la red
  MAX: 240 * 14
};
/* El tiro más suave: con menos, la tapa ni se movía y servía para pasar el turno. */
export const TP_MINIMA = 0.1;
export const TP_GOLES = [2, 3, 5];
export const TP_TURNOS = [15, 25, 40, 0];
/* Tiros, según los goles que se piden: ahí gana quien va arriba, y empatados
   hay gol de oro por 40 más. Con 70 fijos, a 5 goles casi nadie llegaba. */
export const tpLimite = goles => (goles <= 2 ? 70 : goles === 3 ? 90 : 120);
const ORO = 40;
export const TP_FALTAS = 3;       // turnos seguidos sin jugar para perder
export const TP_ALINEA_MS = 45000;
export const TP_FESTEJO_MS = 3600;
/* El hueco entre la que recibió y la pelota al quedar detrás de ella: deja
   apuntar un poco (unos 20° para cada lado), no hacia donde sea. */
export const TP_AIRE = 12;
/* Cerca del máximo tiembla el pulso: la flecha se mueve hasta `TP_PULSO`
   radianes para cada lado y sale hacia donde esté al soltar. Con esto y `PARA`,
   tirar siempre a fondo rinde menos que elegir (medido con miles de tiros:
   el máximo 20, uno medio 24, eligiendo 28). */
export const TP_PULSO = 0.07, TP_FIRME = 0.75;
export const tpPulso = f => (f > TP_FIRME ? TP_PULSO * (f - TP_FIRME) / (1 - TP_FIRME) : 0);

/* Las formaciones, para el bando 0 (el otro las usa en espejo). Primero
   el arquero. Ninguna pisa el círculo central: el saque queda libre. */
/* Todas son un espejo exacto sobre el eje de arco a arco (y = 380): o una tapa
   al centro, o dos a la misma distancia. Lo revisa `tapitas.test.cjs`. */
export const TP_FORMAS = [
  { id: "clasica", n: "Clásica", t: "2-2-1", d: "Equilibrada", p: [[75, 380], [180, 225], [180, 535], [350, 180], [350, 580], [405, 380]] },
  { id: "ataque", n: "Ataque", t: "1-2-2", d: "Todo adelante", p: [[75, 380], [260, 380], [320, 300], [320, 460], [440, 270], [440, 490]] },
  { id: "muralla", n: "Muralla", t: "3-2", d: "Cierra atrás", p: [[75, 380], [225, 130], [185, 380], [225, 630], [420, 290], [420, 470]] },
  { id: "candado", n: "Candado", t: "4-1", d: "Casi no pasa nada", p: [[75, 380], [210, 120], [160, 250], [160, 510], [210, 640], [440, 380]] },
  { id: "equis", n: "Equis", t: "2-1-2", d: "Dueña del medio", p: [[75, 380], [180, 220], [180, 540], [330, 380], [440, 240], [440, 520]] },
  { id: "tridente", n: "Tridente", t: "2-3", d: "Tres en punta", p: [[75, 380], [205, 250], [205, 510], [440, 180], [420, 380], [440, 580]] }
];

/* Los equipos son países, con su bandera en `tapitas-banderas.js`, agrupados
   por continente: `código:nombre:colores`. El primer color es el de la lata
   —lo que distingue a los dos bandos— y el segundo, el de repuesto.
   **El índice viaja en las jugadas**: con salas ya jugadas, uno nuevo va al
   final de la lista entera (otra entrada del mismo continente), no en medio. */
const LATA = {r: "#d5232b", R: "#8a1a34", b: "#1b4ea8", n: "#1a2a63", c: "#5fb0e4", g: "#0f8a4b", y: "#fcd116", o: "#ee6a12", k: "#20242c", w: "#f3f5f7"};
const PAISES = [
  ["América", "cl:Chile:rb,ar:Argentina:cw,br:Brasil:yg,uy:Uruguay:cw,pe:Perú:rw,co:Colombia:yb,ec:Ecuador:yb,py:Paraguay:rb,bo:Bolivia:gy,ve:Venezuela:Ry,mx:México:gw,us:Estados Unidos:bw,ca:Canadá:rw,cr:Costa Rica:bw,pa:Panamá:rb,jm:Jamaica:gy,hn:Honduras:cw,gt:Guatemala:cw,cu:Cuba:bw,do:República Dominicana:br,bs:Bahamas:cy,bb:Barbados:by,bz:Belice:br,ag:Antigua:rk,dm:Dominica:gy,gd:Granada:ry,gy:Guyana:gy,ht:Haití:br,kn:San Cristóbal:gr,lc:Santa Lucía:cy,vc:San Vicente:gy,ni:Nicaragua:cw,sv:El Salvador:bw,sr:Surinam:gr,tt:Trinidad:rk,pr:Puerto Rico:rb,cw:Curazao:by,aw:Aruba:cy,bm:Bermudas:rb,gl:Groenlandia:wr"],
  ["Europa", "es:España:ry,fr:Francia:bw,it:Italia:bw,de:Alemania:kw,pt:Portugal:Rg,gb:Inglaterra:wr,nl:Países Bajos:ob,be:Bélgica:ky,hr:Croacia:rw,ch:Suiza:rw,se:Suecia:yb,dk:Dinamarca:rw,no:Noruega:rn,pl:Polonia:wr,ua:Ucrania:yb,at:Austria:rw,tr:Turquía:rw,gr:Grecia:bw,sct:Escocia:bw,ie:Irlanda:go,ru:Rusia:wb,by:Bielorrusia:rg,rs:Serbia:rb,ro:Rumania:yb,bg:Bulgaria:wg,hu:Hungría:gr,cz:Chequia:br,sk:Eslovaquia:br,si:Eslovenia:wb,ba:Bosnia:by,mk:Macedonia del Norte:ry,me:Montenegro:ry,al:Albania:rk,xk:Kosovo:by,md:Moldavia:yb,ee:Estonia:bk,lv:Letonia:Rw,lt:Lituania:yg,fi:Finlandia:wb,is:Islandia:br,fo:Islas Feroe:wr,lu:Luxemburgo:cr,li:Liechtenstein:br,mc:Mónaco:rw,sm:San Marino:cw,ad:Andorra:yb,va:Vaticano:yw,mt:Malta:wr,cy:Chipre:wo,wls:Gales:gr,nir:Irlanda del Norte:rw,ge:Georgia:wr,am:Armenia:or,az:Azerbaiyán:cg,gi:Gibraltar:wr"],
  ["África", "ma:Marruecos:rg,sn:Senegal:gy,ng:Nigeria:gw,cm:Camerún:gy,gh:Ghana:yg,eg:Egipto:kw,dz:Argelia:gw,tn:Túnez:rw,ci:Costa de Marfil:og,za:Sudáfrica:gy,ao:Angola:rk,bj:Benín:gy,bw:Botsuana:ck,bf:Burkina Faso:gr,bi:Burundi:rg,cv:Cabo Verde:by,cf:Rep. Centroafricana:by,td:Chad:by,km:Comoras:gy,cg:Congo:gy,cd:RD Congo:cr,dj:Yibuti:cg,gq:Guinea Ecuatorial:gr,er:Eritrea:rg,sz:Esuatini:br,et:Etiopía:gy,ga:Gabón:gy,gm:Gambia:rb,gn:Guinea:ry,gw:Guinea-Bisáu:yg,ke:Kenia:kr,ls:Lesoto:bg,lr:Liberia:rb,ly:Libia:kg,mg:Madagascar:rg,mw:Malaui:kr,ml:Malí:gy,mr:Mauritania:gy,mu:Mauricio:rb,mz:Mozambique:gk,na:Namibia:br,ne:Níger:og,rw:Ruanda:cy,st:Santo Tomé:gy,sc:Seychelles:rb,sl:Sierra Leona:gb,so:Somalia:cw,ss:Sudán Sur:kr,sd:Sudán:rk,tz:Tanzania:gk,tg:Togo:gy,ug:Uganda:ky,zm:Zambia:go,zw:Zimbabue:gy,eh:Sahara Occidental:kr"],
  ["Asia", "jp:Japón:bw,kr:Corea del Sur:rw,cn:China:ry,in:India:og,id:Indonesia:rw,ir:Irán:gw,qa:Catar:Rw,vn:Vietnam:ry,th:Tailandia:bw,ph:Filipinas:by,kp:Corea del Norte:rb,af:Afganistán:kg,sa:Arabia Saudí:gw,bh:Baréin:rw,bd:Bangladés:gr,bn:Brunéi:yk,bt:Bután:yo,kh:Camboya:br,kz:Kazajistán:cy,kg:Kirguistán:ry,kw:Kuwait:gk,la:Laos:br,lb:Líbano:rg,my:Malasia:ry,mv:Maldivas:rg,mn:Mongolia:rb,mm:Birmania:yg,np:Nepal:rb,om:Omán:rg,pk:Pakistán:gw,ps:Palestina:kg,sg:Singapur:rw,lk:Sri Lanka:Ry,sy:Siria:gk,tw:Taiwán:rb,tj:Tayikistán:rg,tl:Timor Oriental:ry,tm:Turkmenistán:gr,uz:Uzbekistán:cg,ae:Emiratos Árabes:gr,ye:Yemen:rk,iq:Irak:rk,jo:Jordania:kr,il:Israel:wb,hk:Hong Kong:rw"],
  ["Oceanía", "au:Australia:by,nz:Nueva Zelanda:kw,fj:Fiyi:cr,pg:Papúa Nueva Guinea:kr,ws:Samoa:rb,to:Tonga:rw,vu:Vanuatu:gr,sb:Islas Salomón:bg,ki:Kiribati:rb,nr:Nauru:by,fm:Micronesia:cw,mh:Islas Marshall:bo,pw:Palaos:cy,tv:Tuvalu:cy,ck:Islas Cook:bw,hm:Heard y McDonald:bw"]
];
export const TP_EQUIPOS = PAISES.flatMap(([pais, t]) => t.split(",").map(x => { const [id, n, c] = x.split(":"); return { id, n, a: LATA[c[0]], b: LATA[c[1]], pais }; }));

/* Con qué se viste cada bando. Si las dos latas se parecen, el segundo usa
   su color de repuesto y, si también se parece, blanco o negro. */
const lejos = (x, y) => [1, 3, 5].reduce((n, i) => n + Math.abs(parseInt(x.slice(i, i + 2), 16) - parseInt(y.slice(i, i + 2), 16)), 0) >= 130;
/* `oro`: la lata de bronce, plata u oro (1 a 3) de quien ganó esa Copa con el país. */
const METAL = ["", "#c9773a", "#c3ced6", "#f4b81c"];
export function tpKits(e0, e1, oro) {
  const A = { ...(TP_EQUIPOS[e0] || TP_EQUIPOS[0]), ...(oro ? { a: METAL[Number(oro)] || METAL[3], oro: Number(oro) } : {}) }, B = TP_EQUIPOS[e1] || TP_EQUIPOS[1], a = [B.a, B.b, LATA.w, LATA.k].find(c => lejos(A.a, c));
  return [{ ...A, alt: false }, { ...B, a, alt: a !== B.a, igual: A.id === B.id }];
}

const RAD = i => (i === 12 ? TP.RP : i % 6 === 0 ? TP.RA : TP.R);
const MAS = i => (i === 12 ? TP.MP : i % 6 === 0 ? TP.MA : TP.MT);
export const tpRadio = RAD;

export function tpMesa(f0, f1) {
  const q = [], pon = (x, y) => q.push({ x, y, vx: 0, vy: 0 });
  for (const [x, y] of (TP_FORMAS[f0] || TP_FORMAS[0]).p) pon(x, y);
  for (const [x, y] of (TP_FORMAS[f1] || TP_FORMAS[0]).p) pon(TP.L - x, TP.W - y);
  pon(TP.L / 2, TP.W / 2);
  return { q, gol: -1, tg: 0, con: -1 };
}
/* `con`: la tapa que tiene la pelota pegada después de un pase (-1, nadie).
   `tiro` es lo que hay que recordar mientras corre: ver `recibe`. */
export const tpClona = m => ({ q: m.q.map(b => ({ ...b })), gol: m.gol, tg: m.tg, con: m.con >= 0 ? m.con : -1, tiro: m.tiro ? { ...m.tiro } : null });

/* Cuánto hay que correr un cuerpo de radio `r` para que quede en la cancha.
   Una tapa también cabe adentro del arco; la pelota quieta, no. */
function falta(x, y, r) {
  if (r > TP.RP && (x < r || x > TP.L - r) && y > Y0 + r - 2 && y < Y1 - r + 2) {
    const a = HONDO, b = TP.L - a;
    return [x < a ? a - x : x > b ? b - x : 0, y < Y0 + r ? Y0 + r - y : y > Y1 - r ? Y1 - r - y : 0];
  }
  let fx = x < r ? r - x : x > TP.L - r ? TP.L - r - x : 0, fy = y < r ? r - y : y > TP.W - r ? TP.W - r - y : 0;
  const sx = x < TP.L / 2 ? 1 : -1, sy = y < TP.W / 2 ? 1 : -1;
  const d = r - ((sx > 0 ? x + fx : TP.L - x - fx) + (sy > 0 ? y + fy : TP.W - y - fy) - TP.ESQ) * RAIZ;
  if (d > 0) { fx += sx * d * RAIZ; fy += sy * d * RAIZ; }
  return [fx, fy];
}
/* La pelota pegada va siempre delante de su tapa, y las dos adentro. */
function pega(m, ux, uy) {
  const c = m.q[m.con], P = m.q[12], s = RAD(m.con) + TP.RP + 0.5;
  for (let k = 0; k < 4; k++) {
    P.x = c.x + ux * s; P.y = c.y + uy * s;
    const [ax, ay] = falta(P.x, P.y, TP.RP); c.x += ax; c.y += ay;
    const [bx, by] = falta(c.x, c.y, RAD(m.con)); c.x += bx; c.y += by;
    if (!ax && !ay && !bx && !by) break;
  }
  P.x = c.x + ux * s; P.y = c.y + uy * s; P.vx = P.vy = 0;
}
/* La que recibió rodea la pelota hasta quedar detrás de ella, mirando hacia
   `(dx, dy)`, y aparta a las tapas que estorban. **La pelota no se mueve**: se
   tira desde donde quedó. Si ahí detrás no cabe (la banda), queda en el lugar
   más cercano donde quepa. */
export function tpGira(m, dx, dy) {
  if (!(m.con >= 0)) return m;
  const l = Math.sqrt(dx * dx + dy * dy) || 1, c = m.q[m.con], P = m.q[12], s = RAD(m.con) + TP.RP + TP_AIRE;
  /* De a cinco grados para un lado y para el otro. */
  const C = 0.9961946980917455, Z = 0.08715574274765817;
  let ax = dx / l, ay = dy / l, bx = ax, by = ay, ux = ax, uy = ay;
  for (let k = 0; k < 37; k++) {
    let hay = false;
    for (const [x, y] of [[ax, ay], [bx, by]]) { const [fx, fy] = falta(P.x - x * s, P.y - y * s, RAD(m.con)); if (fx * fx + fy * fy < 0.01) { ux = x; uy = y; hay = true; break; } }
    if (hay) break;
    [ax, ay] = [ax * C - ay * Z, ay * C + ax * Z]; [bx, by] = [bx * C + by * Z, by * C - bx * Z];
  }
  c.x = P.x - ux * s; c.y = P.y - uy * s;
  const fijo = i => i === 12 || i === m.con;
  for (let k = 0; k < 14; k++) {
    let toco = false;
    for (let i = 0; i < 13; i++) for (let j = 0; j < 12; j++) {
      if (i === j || fijo(j) || (!fijo(i) && i > j)) continue;
      const a = m.q[i], b = m.q[j], x = b.x - a.x, y = b.y - a.y, s = RAD(i) + RAD(j) + 0.5, d2 = x * x + y * y;
      if (d2 >= s * s) continue;
      const d = Math.sqrt(d2) || 1, h = (s - d) / d * (fijo(i) ? 1 : 0.5); toco = true;
      b.x += x * h; b.y += y * h; if (!fijo(i)) { a.x -= x * h; a.y -= y * h; const [fx, fy] = falta(a.x, a.y, RAD(i)); a.x += fx; a.y += fy; }
      const [fx, fy] = falta(b.x, b.y, RAD(j)); b.x += fx; b.y += fy;
    }
    if (!toco) break;
  }
  return m;
}

/* `t.p` en 0: este tiro no puede ser pase (el saque, o ya van `TP_PASES`).
   `t.s` en 1: es el saque, y los arcos están cerrados. La mesa parte siempre
   igual y un tiro aprendido de memoria era gol: el dueño pidió que del saque
   no se pueda, ni con toda la fuerza. */
export function tpGolpe(m, t) {
  const b = m.q[t.i];
  m.con = -1; m.tiro = { de: t.i, to: -1, x: 0, y: 0, no: t.p === 0, cierra: t.s === 1 };
  /* La rapidez crece pareja con la fuerza: con la curva cuadrática de antes
     un tiro medio no llegaba y siempre convenía el máximo. */
  const v = TP.V * t.f;
  b.vx = t.dx * v; b.vy = t.dy * v;
}

const TRAGA = 170;
/* Hasta dónde llega el centro de una tapa en la red (hunde un poco la malla).
   Tiene que ser menos que −(RA + 2·RP): si no, una al fondo impide el gol. */
const HONDO = TP.R - TP.FONDO - 6;
const RAIZ = 0.7071067811865476;
const Y0 = TP.W / 2 - TP.ARCO / 2, Y1 = TP.W / 2 + TP.ARCO / 2;
/* Los palos, justo detrás de la línea y por fuera de la boca del arco. */
export const TP_PALOS = [[-TP.PALO, Y0 - TP.PALO], [-TP.PALO, Y1 + TP.PALO], [TP.L + TP.PALO, Y0 - TP.PALO], [TP.L + TP.PALO, Y1 + TP.PALO]];

/* La banda agarra el canto: el que llega de costado sale girando, y el que
   llega girando sale desviado. `(nx, ny)` apunta hacia la cancha y `c` es
   la rapidez con que chocó. Los cuerpos giran como discos (I = m·r²/2). */
function raspa(b, r, nx, ny, c) {
  const tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty - (b.w || 0) * r, tope = TP.ROCEB * (1 + TP.EB) * c;
  let j = -vt / 3; if (j > tope) j = tope; else if (j < -tope) j = -tope;
  b.vx += j * tx; b.vy += j * ty; b.w = (b.w || 0) - 2 * j / r;
}

/* La pelota toca la tapa `i`: ¿es un pase? Tiene que venir de OTRA tuya, sin
   que la haya tocado el rival, y haber viajado `TP_LARGO`. */
function recibe(m, i, v, ev) {
  const T = m.tiro; if (!T || m.gol >= 0) return false;
  if ((i < 6) !== (T.de < 6)) { T.no = true; T.to = i; return false; }
  const P = m.q[12], x = P.x - T.x, y = P.y - T.y, si = !T.no && T.to >= 0 && T.to !== i && x * x + y * y >= TP_LARGO * TP_LARGO;
  T.to = i; T.x = P.x; T.y = P.y;
  if (si && v > TP.PARA) { T.no = true; if (ev) ev("fuerte", i, 12, v); return false; }
  return si;
}

/* El margen del pase: la que pasa rozando a una tuya, sin tocarla y ya
   alejándose, se le pega igual. Solo si va a menos de `TP.IMANV`: un remate
   que pasa cerca de un compañero sigue de largo. */
function alcanza(m, i, x, y) {
  const T = m.tiro, P = m.q[12], c = m.q[i]; if (!T || T.no || m.gol >= 0 || T.to < 0 || T.to === i || (i < 6) !== (T.de < 6)) return false;
  if (P.vx * P.vx + P.vy * P.vy > TP.IMANV * TP.IMANV || (P.vx - c.vx) * x + (P.vy - c.vy) * y < 0) return false;
  const a = P.x - T.x, b = P.y - T.y; return a * a + b * b >= TP_LARGO * TP_LARGO;
}

/* Un paso. Devuelve si algo se sigue moviendo. `ev(k, i, j, v)` avisa de
   los choques («tapa», «pelota», «banda», «palo») y del «gol». */
export function tpPaso(m, ev) {
  const Q = m.q, DT = TP.DT;
  let vivo = false;
  for (let i = 0; i < 13; i++) {
    const b = Q[i];
    /* El giro se gasta aparte: una tapa puede quedar girando en su lugar. */
    if (b.w) { const w = b.w < 0 ? -b.w : b.w, k = w - TP.FW * DT; if (k > 0) { b.w = b.w < 0 ? -k : k; if (k > 1) vivo = true; } else b.w = 0; }
    if (b.vx === 0 && b.vy === 0) continue;
    const r = RAD(i), v = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
    /* La red frena mucho más que el pasto. */
    const enRed = m.gol >= 0 && (b.x < -34 || b.x > TP.L + 34);
    const n = v - ((i === 12 ? TP.FP : TP.FT) + TP.AIRE * v + (enRed ? 2600 : 0)) * DT;
    const traga = i === 12 && !enRed && (b.x < 0 || b.x > TP.L);
    if (n <= 1 && !traga) { b.vx = 0; b.vy = 0; continue; }
    vivo = true;
    if (n > 0) { b.vx = b.vx * (n / v); b.vy = b.vy * (n / v); }
    /* Pasado el centro, la red la termina de tragar: una pelota lenta se
       quedaba sobre la línea, donde ninguna tapa la alcanza, y el partido no
       podía seguir. Si unas tapas trabadas no la dejan pasar entera en un
       segundo, sale de nuevo a la cancha; y si tampoco puede salir, es gol. */
    if (traga) {
      const T = m.tiro, n = T && m.gol < 0 ? (T.tr = (T.tr || 0) + 1) : 0, s = (b.x < 0 ? -1 : 1) * (n > 240 ? -1 : 1);
      if (b.vx * s < TRAGA) b.vx = TRAGA * s;
    }
    b.x += b.vx * DT; b.y += b.vy * DT;
    let golpe = 0;
    if (b.y < r) { b.y = r; if (b.vy < 0) { golpe = -b.vy; b.vy = -b.vy * TP.EB; raspa(b, r, 0, 1, golpe); } }
    else if (b.y > TP.W - r) { b.y = TP.W - r; if (b.vy > 0) { golpe = b.vy; b.vy = -b.vy * TP.EB; raspa(b, r, 0, -1, golpe); } }
    /* Al arco entran la pelota y también las tapas (lo pidió el dueño). Para
       que dos metidas en la red no lo sellen, el arco es tan hondo que una
       tapa al fondo deja que la pelota pase entera, que es cuando vale el gol. Del saque se cierra solo para la pelota. */
    const frente = b.y > Y0 && b.y < Y1, boca = frente && !(i === 12 && m.tiro && m.tiro.cierra);
    if (frente && !boca && ev && (b.x < r || b.x > TP.L - r)) ev("cerrado", i, -1, 0);
    if (!boca) {
      if (b.x < r) { b.x = r; if (b.vx < 0) { const c = -b.vx; golpe = Math.max(golpe, c); b.vx = c * TP.EB; raspa(b, r, 1, 0, c); } }
      else if (b.x > TP.L - r) { b.x = TP.L - r; if (b.vx > 0) { const c = b.vx; golpe = Math.max(golpe, c); b.vx = -c * TP.EB; raspa(b, r, -1, 0, c); } }
      /* Las cuatro esquinas cortadas a 45°. */
      const sx = b.x < TP.L / 2 ? 1 : -1, sy = b.y < TP.W / 2 ? 1 : -1;
      const d = ((sx > 0 ? b.x : TP.L - b.x) + (sy > 0 ? b.y : TP.W - b.y) - TP.ESQ) * RAIZ;
      if (d < r) {
        b.x += sx * (r - d) * RAIZ; b.y += sy * (r - d) * RAIZ;
        const vn = (b.vx * sx + b.vy * sy) * RAIZ;
        if (vn < 0) { golpe = Math.max(golpe, -vn); b.vx -= (1 + TP.EB) * vn * sx * RAIZ; b.vy -= (1 + TP.EB) * vn * sy * RAIZ; raspa(b, r, sx * RAIZ, sy * RAIZ, -vn); }
      }
    } else if (b.x < 0 || b.x > TP.L) {
      /* Adentro del arco: la malla de los lados y la del fondo. */
      if (b.y < Y0 + r) { b.y = Y0 + r; if (b.vy < 0) b.vy = -b.vy * 0.3; }
      else if (b.y > Y1 - r) { b.y = Y1 - r; if (b.vy > 0) b.vy = -b.vy * 0.3; }
      const h = i === 12 ? r - TP.FONDO : HONDO, f = b.x < 0 ? h : TP.L - h;
      if (b.x < f === b.x < 0 && b.x !== f) {
        const c = b.x < 0 ? -b.vx : b.vx; b.x = f;
        if (c > 0) { b.vx = -b.vx * 0.25; if (i < 12 && ev) ev("malla", i, -1, c); }
      }
    }
    if (golpe > 0 && ev) ev("banda", i, -1, golpe);
    if (b.x < r + 20 || b.x > TP.L - r - 20) for (let k = 0; k < 4; k++) {
      const dx = b.x - TP_PALOS[k][0], dy = b.y - TP_PALOS[k][1], s = r + TP.PALO, d2 = dx * dx + dy * dy;
      if (d2 >= s * s || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny;
      b.x += nx * (s - d); b.y += ny * (s - d);
      if (vn < 0) { b.vx -= (1 + TP.EP) * vn * nx; b.vy -= (1 + TP.EP) * vn * ny; if (ev) ev("palo", i, k, -vn); }
    }
  }
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 13; j++) {
    if (j === 12 && m.con >= 0) break;
    const a = Q[i], b = Q[j], dx = b.x - a.x, dy = b.y - a.y, s = RAD(i) + RAD(j);
    const z = j === 12 ? s + TP.IMAN : s;
    if (dx > z || dx < -z || dy > z || dy < -z) continue;
    const d2 = dx * dx + dy * dy;
    if (d2 >= z * z || d2 === 0) continue;
    if (d2 >= s * s) {
      if (!alcanza(m, i, dx, dy)) continue;
      const d = Math.sqrt(d2), M = MAS(i) + TP.MP;
      a.vx = (a.vx * MAS(i) + b.vx * TP.MP) / M; a.vy = (a.vy * MAS(i) + b.vy * TP.MP) / M; a.w = 0; b.w = 0;
      m.tiro.to = i; m.con = i; m.tiro.ux = dx / d; m.tiro.uy = dy / d; pega(m, dx / d, dy / d); vivo = true;
      if (ev) ev("pase", i, 12, 200);
      continue;
    }
    const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ia = 1 / MAS(i), ib = 1 / MAS(j), it = ia + ib, h = s - d;
    a.x -= nx * h * ia / it; a.y -= ny * h * ia / it;
    b.x += nx * h * ib / it; b.y += ny * h * ib / it;
    const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    /* El pase: la pelota se le pega y los dos se deslizan juntos un poco. */
    if (j === 12 && vn < 0 && recibe(m, i, -vn, ev)) {
      const M = MAS(i) + TP.MP;
      a.vx = (a.vx * MAS(i) + b.vx * TP.MP) / M; a.vy = (a.vy * MAS(i) + b.vy * TP.MP) / M; a.w = 0; b.w = 0;
      m.con = i; m.tiro.ux = nx; m.tiro.uy = ny; pega(m, nx, ny); vivo = true;
      if (ev) ev("pase", i, 12, -vn);
      continue;
    }
    if (vn < 0) {
      /* Un toque suave casi no rebota y uno fuerte sí: así no tiritan. */
      const im = -(1 + TP.EC * -vn / (45 - vn)) * vn / it;
      a.vx -= im * ia * nx; a.vy -= im * ia * ny;
      b.vx += im * ib * nx; b.vy += im * ib * ny;
      /* Y el roce entre los dos cantos, que reparte giro y desvía un poco. */
      const ra = RAD(i), rb = RAD(j), tx = -ny, ty = nx, vt = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty - (a.w || 0) * ra - (b.w || 0) * rb, tope = TP.ROCE * im;
      let jt = -vt / (3 * it); if (jt > tope) jt = tope; else if (jt < -tope) jt = -tope;
      a.vx -= jt * ia * tx; a.vy -= jt * ia * ty; b.vx += jt * ib * tx; b.vy += jt * ib * ty;
      a.w = (a.w || 0) - 2 * jt * ia / ra; b.w = (b.w || 0) - 2 * jt * ib / rb;
      vivo = true;
      if (ev) ev(j === 12 ? "pelota" : "tapa", i, j, -vn);
    }
  }
  if (m.con >= 0) {
    /* Pegada: sigue a su tapa, y quien la toca rebota sin llevársela. */
    const c = Q[m.con], P = Q[12], cx = c.x, cy = c.y;
    c.w = 0; pega(m, m.tiro.ux, m.tiro.uy);
    if (c.x !== cx) c.vx = 0; if (c.y !== cy) c.vy = 0;
    for (let i = 0; i < 12; i++) {
      if (i === m.con) continue;
      const b = Q[i], ex = b.x - P.x, ey = b.y - P.y, r = RAD(i) + TP.RP, e2 = ex * ex + ey * ey;
      if (e2 >= r * r || e2 === 0) continue;
      const e = Math.sqrt(e2), nx = ex / e, ny = ey / e, vn = (b.vx - c.vx) * nx + (b.vy - c.vy) * ny;
      b.x += nx * (r - e); b.y += ny * (r - e);
      if (vn < 0) { b.vx -= 1.4 * vn * nx; b.vy -= 1.4 * vn * ny; vivo = true; }
    }
  }
  if (m.gol < 0) {
    const x = Q[12].x;
    if (x < -TP.RP || x > TP.L + TP.RP || (m.tiro && m.tiro.tr > 960)) { m.gol = x < 0 ? 1 : 0; if (ev) ev("gol", m.gol, 0, 0); }
  } else {
    m.tg++;
    if (m.tg * DT >= TP.TRAS_GOL) return false;
    return true;
  }
  return vivo;
}

/* El pase: la pelota sale de una tapa tuya y llega a OTRA tuya sin que la
   toque el rival. Se le queda pegada (`con`), gira hacia el arco y hace el
   tiro siguiente (en pareja, lo tira el compañero), hasta `TP_PASES`
   seguidos. El saque no da pase: desde una mesa que parte siempre igual se
   aprendería la jugada de memoria. */
export const TP_PASES = 2;
/* Lo que tiene que viajar la pelota entre las dos: con menos, era un rebote
   entre tapas pegadas y no un pase. */
export const TP_LARGO = 120;
/* Lo que tarda en girar hacia el arco, en ms. */
export const TP_GIRO = 420;
/* El tiro entero de una vez. Devuelve los pasos y quién tocó la pelota. */
export function tpSimula(m, t) {
  let n = 0, toque = -1, palo = false, bandaP = 0;
  const ev = (k, i) => { if ((k === "pelota" || k === "pase") && m.gol < 0) toque = i; else if (k === "palo" && i === 12) palo = true; else if (k === "banda" && i === 12 && m.gol < 0) bandaP++; };
  tpGolpe(m, t);
  while (tpPaso(m, ev) && ++n < TP.MAX);
  for (const b of m.q) { b.vx = 0; b.vy = 0; b.w = 0; }
  m.tiro = null; const pase = m.con;
  if (pase >= 0) tpGira(m, (pase < 6 ? TP.L : 0) - m.q[12].x, TP.W / 2 - m.q[12].y);
  return { pasos: n, ms: Math.round(n * 1000 * TP.DT) + (pase >= 0 ? TP_GIRO : 0), toque, palo, bandaP, pase };
}

/* ---------- el partido ---------- */
export function tpOpciones(p) {
  const g = Number(p && p.goles), t = Number(p && p.turno);
  return {
    goles: TP_GOLES.includes(g) ? g : 3,
    turno: p && p.turno !== undefined && TP_TURNOS.includes(t) ? t : 25,
    dos: tpDos(p)
  };
}
const dentro = (v, n) => { v = Math.floor(Number(v)); return v >= 0 && v < n ? v : 0; };

/* Los dos bandos: con `cupo` 4 (dos contra dos) quien abrió la sala juega con
   el puesto `pareja` (1 a 3) y los otros dos van juntos. */
export const tpDos = p => Number(p && p.cupo) >= 3;
export function tpBandos(p, uids) {
  const u = uids.filter(Boolean); if (!tpDos(p)) return [u.slice(0, 1), u.slice(1, 2)];
  const k = Math.max(1, Math.min(3, Math.floor(Number(p.pareja)) || 1));
  return [[u[0], u[k]].filter(Boolean), u.slice(0, 4).filter((x, i) => i && i !== k)];
}
/* Quién tira por un bando: en pareja se van turnando los que siguen. */
const activos = (S, eq, b) => eq[b].filter(x => !S.fuera[x]);
const tirador = (S, eq, b) => { const a = activos(S, eq, b); return a.length ? a[S.van[b] % a.length] : ""; };
const gana = (eq, b, dos) => (dos ? "eq:" + (b ? "b" : "a") : eq[b][0] || "");
/* Se va alguien: pierde su bando solo cuando no queda nadie. */
function saca(S, uid, motivo, eq, o) {
  S.fuera = { ...S.fuera, [uid]: true };
  const b = eq[0].includes(uid) ? 0 : 1;
  if (!activos(S, eq, b).length) { S.ganador = gana(eq, 1 - b, o.dos); S.motivo = motivo; }
}

function inicial(p) {
  return {
    listo: [null, null], eligio: [false, false], sale: (Number(p.semilla) || 0) % 2, desde: 0, forma: [0, 0], equipo: [0, 1],
    mesa: tpMesa(0, 0), t: -1, goles: [0, 0], hist: [], datos: [0, 1].map(() => ({ tiros: 0, toques: 0, palos: 0, pases: 0 })), movs: 0, tiros: 0, faltas: {}, fuera: {}, van: [0, 0],
    at: 0, espera: 0, saque: true, pases: 0, ultima: null, ganador: null, motivo: ""
  };
}
function arranca(S, o) {
  S.forma = S.listo.map((x, k) => (S.eligio[k] ? S.forma[k] : x.f)); S.equipo = S.listo.map(x => x.e);
  S.mesa = tpMesa(S.forma[0], S.forma[1]); S.puesta = S.forma; S.t = S.sale; S.espera = 1200;
  if (o.mesa) { S.mesa = tpClona(o.mesa); S.saque = false; S.t = 0; }   // un reto: la jugada ya armada
}
/* La hora límite de lo que se está esperando (0 = sin reloj). */
function plazo(S, o) {
  if (S.ganador !== null || !S.at) return 0;
  if (S.t < 0) return S.listo[0] || S.listo[1] ? S.at + TP_ALINEA_MS : 0;
  return o.turno ? S.at + S.espera + o.turno * 1000 : 0;
}

function aplica(S0, j, eq, o) {
  if (S0.ganador !== null) return S0;
  const b = eq[0].includes(j.uid) ? 0 : eq[1].includes(j.uid) ? 1 : -1;
  if (b < 0 || S0.fuera[j.uid]) return S0;
  const at = Math.max(S0.at, Number(j.at) || 0);
  if (j.t === "abandona") {
    const S = { ...S0 }, suyo = S0.t >= 0 && tirador(S0, eq, S0.t) === j.uid;
    saca(S, j.uid, "abandono", eq, o);
    if (suyo) S.at = at;
    return S;
  }
  if (j.t === "listo") {                       // el equipo lo elige el primero de cada bando
    if (S0.t >= 0 || S0.listo[b] || activos(S0, eq, b)[0] !== j.uid) return S0;
    const S = { ...S0, listo: S0.listo.slice(), at };
    S.listo[b] = { f: dentro(j.f, TP_FORMAS.length), e: dentro(j.e, TP_EQUIPOS.length) };
    S.equipo = S0.equipo.slice(); S.equipo[b] = S.listo[b].e;
    if (S.listo[1 - b]) arranca(S, o);
    return S;
  }
  /* En pareja se reparten la alineación: el jefe elige el país (y lo va
     mostrando con «pais») y su compañero la formación. */
  if (j.t === "pais") {
    if (S0.t >= 0 || S0.listo[b] || activos(S0, eq, b)[0] !== j.uid) return S0;
    const S = { ...S0, equipo: S0.equipo.slice() };
    S.equipo[b] = dentro(j.e, TP_EQUIPOS.length);
    return S;
  }
  if (j.t === "forma") {                       // vale desde el próximo saque
    if (S0.t < 0 && (!o.dos || activos(S0, eq, b)[0] === j.uid)) return S0;
    const S = { ...S0, forma: S0.forma.slice(), eligio: S0.eligio.slice() };
    S.forma[b] = dentro(j.f, TP_FORMAS.length); if (S0.t < 0) S.eligio[b] = true;
    return S;
  }
  if (j.t === "pasa") {                        // se acabó el tiempo: lo puede escribir cualquiera
    const pl = plazo(S0, o);
    if (!pl || Number(j.n) !== S0.movs || !(Number(j.at) >= pl)) return S0;
    if (S0.t < 0) {
      const S = { ...S0, listo: S0.listo.map((x, k) => x || { f: 0, e: k ? 1 : 0 }), at };
      arranca(S, o);
      return S;
    }
    const q = tirador(S0, eq, S0.t), S = { ...S0, faltas: { ...S0.faltas, [q]: (S0.faltas[q] || 0) + 1 }, van: S0.van.slice(), movs: S0.movs + 1, t: 1 - S0.t, pases: 0, at, espera: 0 };
    S.van[S0.t]++;
    if (S0.mesa.con >= 0) { S.mesa = tpClona(S0.mesa); S.mesa.con = -1; }   // la pierde
    S.ultima = { t: "pasa", uid: q, b: S0.t };
    if (S.faltas[q] >= TP_FALTAS) saca(S, q, "ausente", eq, o);
    return S;
  }
  if (j.t !== "tiro" || b !== S0.t || tirador(S0, eq, b) !== j.uid) return S0;
  const i = Number(j.i), dx = Number(j.dx), dy = Number(j.dy), f = Number(j.f);
  const l = Math.sqrt(dx * dx + dy * dy);
  if (!(i >= 0 && i < 6 && Math.floor(i) === i) || !(l > 0.9 && l < 1.1) || !(f >= TP_MINIMA && f <= 1)) return S0;
  if (S0.mesa.con >= 0 && S0.mesa.con !== i + b * 6) return S0;   // tira quien tiene la pelota
  const tiro = { i: i + b * 6, dx: dx / l, dy: dy / l, f, p: !S0.saque && S0.pases < TP_PASES ? 1 : 0, s: S0.saque ? 1 : 0 };
  const antes = S0.mesa, mesa = tpClona(antes), r = tpSimula(mesa, tiro);
  const pase = r.pase;
  const S = { ...S0, mesa, movs: S0.movs + 1, tiros: S0.tiros + 1, t: pase >= 0 ? b : 1 - b, pases: pase >= 0 ? S0.pases + 1 : 0, at, espera: r.ms, faltas: { ...S0.faltas, [j.uid]: 0 }, van: S0.van.slice() };
  S.van[b]++; S.saque = mesa.gol >= 0;
  S.datos = S.datos.map((d, k) => (k === b ? { tiros: d.tiros + 1, toques: d.toques + (r.toque >= 0 ? 1 : 0), palos: d.palos + (r.palo ? 1 : 0), pases: d.pases + (pase >= 0 ? 1 : 0) } : d));
  S.ultima = { t: "tiro", uid: j.uid, b, tiro, antes, tras: mesa, gol: mesa.gol, ms: r.ms, contra: false, pase };
  if (mesa.gol >= 0) {
    const g = mesa.gol;
    S.goles = S.goles.slice(); S.goles[g]++;
    S.ultima.contra = g !== b;
    S.hist = S.hist.concat({ b: g, uid: j.uid, contra: g !== b, i: tiro.i, tiro: S.tiros, banda: r.bandaP, palo: r.palo, pases: S0.pases, lejos: tiro.f, m: S.goles.slice() });
    S.mesa = tpMesa(S.forma[0], S.forma[1]); S.puesta = S.forma;
    S.t = 1 - g;                               // saca quien recibió el gol
    S.espera += TP_FESTEJO_MS;
    if (S.goles[g] >= o.goles) { S.ganador = gana(eq, g, o.dos); S.motivo = "goles"; return S; }
    if (S.tiros > tpLimite(o.goles)) { S.ganador = gana(eq, S.goles[0] > S.goles[1] ? 0 : 1, o.dos); S.motivo = "oro"; return S; }
  }
  if (S.tiros >= tpLimite(o.goles) && S.goles[0] !== S.goles[1]) { S.ganador = gana(eq, S.goles[0] > S.goles[1] ? 0 : 1, o.dos); S.motivo = "reloj"; }
  else if (S.tiros >= tpLimite(o.goles) + ORO) { S.ganador = ""; S.motivo = "empate"; }
  return S;
}

/* Cada tiro se simula una sola vez: caché por prefijo del registro (sin
   ella cada repintado volvería a jugar el partido entero). */
const cache = new Map();
function hash(h, s) { for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; }

/* `jugadas` ya en orden y `uids` por asiento. */
/* `mesa0` es de los retos de la práctica: una jugada ya armada, a un gol. La
   sala no la pasa nunca. */
export function tpReduce(p, jugadas, uids, listos = true, mesa0 = null) {
  const o = mesa0 ? { ...tpOpciones(p), mesa: mesa0, goles: 1 } : tpOpciones(p), eq = tpBandos(p, uids), u = eq.map(x => x[0] || "");
  const base = [p.semilla, o.goles, o.turno, eq.join("/"), mesa0 ? mesa0.q.map(b => b.x + "," + b.y).join() : ""].join("|");
  let S = null, desde = 0;
  if (listos && u[0] && u[1] && (!o.dos || uids.filter(Boolean).length >= 4)) {
    let h = hash(2166136261, base);
    const claves = jugadas.map((x, i) => { h = hash(h, [x.t, x.uid, x.i, x.dx, x.dy, x.f, x.e, x.n, x.at].join()); return base + "#" + i + "#" + h; });
    for (let i = jugadas.length - 1; i >= 0; i--) if (cache.has(claves[i])) { S = cache.get(claves[i]); desde = i + 1; break; }
    if (!S) S = inicial(p);
    for (let i = desde; i < jugadas.length; i++) { S = aplica(S, jugadas[i], eq, o); cache.set(claves[i], S); }
    if (cache.size > 500) { let n = 0; for (const k of cache.keys()) { cache.delete(k); if (++n >= 200) break; } }
  } else S = inicial(p);
  const fin = S.ganador !== null, jugando = listos && !fin, bando = {}, puntos = {};
  eq.forEach((l, k) => l.forEach(x => { bando[x] = k; puntos[x] = S.goles[k]; }));
  /* Quien elige el equipo de cada bando (si se va, le toca al otro). */
  const jefes = eq.map((l, k) => activos(S, eq, k)[0] || l[0] || "");
  const est = {
    fase: !listos ? "espera" : fin ? "fin" : "jugando", etapa: S.t < 0 ? "alinea" : "juego",
    turno: jugando && S.t >= 0 ? tirador(S, eq, S.t) : "", bando, asientos: jefes, dos: o.dos, bandos: eq, fuera: S.fuera,
    sigue: eq.map((l, k) => tirador(S, eq, k)), nombresEq: { a: (TP_EQUIPOS[S.equipo[0]] || {}).n, b: (TP_EQUIPOS[S.equipo[1]] || {}).n }, puntos, goles: S.goles, meta: o.goles, segundos: o.turno,
    mesa: S.mesa, puesta: S.puesta || S.forma, forma: S.forma, equipo: S.equipo, listo: S.listo, hist: S.hist, datos: S.datos, saque: S.saque, pases: S.pases, movs: S.movs, tiros: S.tiros,
    limite: tpLimite(o.goles), oro: S.tiros >= tpLimite(o.goles), faltas: S.faltas, ultima: S.ultima, plazo: jugando ? plazo(S, o) : 0,
    ganador: S.ganador, motivo: S.motivo
  };
  if (jugando && S.t < 0) est.debe = jefes.filter((x, k) => !S.listo[k]);
  return est;
}

globalThis.TapitasMotor = { reduce: tpReduce, bandos: tpBandos };
