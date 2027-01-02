/* Tenis: las reglas y la física. Sin DOM, sin reloj y sin azar del sistema.

   Lo usan la pantalla, las pruebas de Node, el verificador de récords y el
   modo online, y todos tienen que llegar al mismo resultado bit a bit. Por eso
   aquí solo hay + - * / y Math.sqrt (que el estándar obliga a redondear igual
   en todos los navegadores): nada de sin, cos, pow, exp ni hypot.

   Medidas en metros y segundos. x = ancho, y = alto, z = largo; el jugador 0
   está en z > 0 (el lado de la cámara) y el 1 en z < 0. Un tick = 1/60 s.

   Cómo se juega (como en Wii Sports): el jugador corre solo; la persona pone
   el MOMENTO del golpe. Pegarle antes la cruza, pegarle tarde la manda al otro
   lado; la fuerza del movimiento es la velocidad, y hacia arriba o abajo es el
   efecto. Un golpe es `{t:tick, j:equipo, v:0..1, e:-1..1, l:-1..1, a:ticks}`:
   fuerza, efecto, costado (para el saque) y atraso del mando.

   `j` es siempre el EQUIPO (0 o 1). En `e.j` están los cuerpos: dos en 1 contra 1 y cuatro en 2 contra 2, y el
   equipo del cuerpo `k` es `k & 1`. En dobles, como en Wii Sports, un solo control mueve a los dos: el golpe lo da el
   que tiene la pelota (`e.atiende[equipo]`). En los sucesos, `j` es el equipo y `k` el cuerpo. */
(function (raiz, fabrica) {
  const M = fabrica();
  if (typeof module === "object" && module.exports) module.exports = M; else raiz.TenisMotor = M;
})(typeof self !== "undefined" ? self : globalThis, function () {
  "use strict";
  const VERSION = 1, HZ = 60, DT = 1 / HZ, SUB = 4, H = DT / SUB;
  const LARGO = 11.885, ANCHO = 4.115, ANCHO_D = 5.485, SAQUE = 6.4, RADIO = .033, G = 9.81, ARRASTRE = .0178, EMPUJE = .0125;
  const SUBE = 5, CIMA = .51, ALTO_SAQUE = 2.89;     // el lanzamiento: cuánto sube, cuándo llega arriba y a qué altura
  const ADEL = .075;                 // lo que tarda la raqueta desde el gesto hasta la pelota
  const TEMPRANO = -.34, TARDE = .2;  // ventana del golpe alrededor del momento justo (s)
  /* rebote: cuánto sube, cuánto corre, cuánto pesa el efecto */
  const PISOS = {
    dura: { sube: .755, corre: .74, ef: 1 },
    arcilla: { sube: .815, corre: .645, ef: 1.25 },
    pasto: { sube: .66, corre: .815, ef: .8 },
  };
  const abs = Math.abs, sqrt = Math.sqrt, min = Math.min, max = Math.max;
  const lim = (x, a, b) => x < a ? a : x > b ? b : x, mez = (a, b, k) => a + (b - a) * k;
  const redAlto = x => .914 + .0311 * min(abs(x), 5.03);

  /* azar propio, guardado en el estado */
  function azar(e) { let a = (e.s = (e.s + 0x6D2B79F5) | 0), t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  const campana = e => azar(e) + azar(e) + azar(e) - 1.5;   // -1,5..1,5, cargado al centro

  /* ---------- pelota ---------- */
  /* b = {x,y,z, vx,vy,vz, ef (1 liftado, -1 cortado), ld (efecto de costado)} */
  function vuela(b, h) {
    const v = sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz), k = ARRASTRE * v, hv = sqrt(b.vx * b.vx + b.vz * b.vz) || 1e-9;
    const em = EMPUJE * v, ux = b.vx / hv, uz = b.vz / hv;
    // Magnus: el efecto liftado empuja hacia abajo de la trayectoria; el cortado la sostiene
    const ax = -k * b.vx + em * (b.ef * b.vy * ux - b.ld * b.vz), ay = -G - k * b.vy - em * b.ef * hv, az = -k * b.vz + em * (b.ef * b.vy * uz + b.ld * b.vx);
    b.x += b.vx * h + ax * h * h * .5; b.y += b.vy * h + ay * h * h * .5; b.z += b.vz * h + az * h * h * .5;
    b.vx += ax * h; b.vy += ay * h; b.vz += az * h;
  }
  function rebota(b, piso) {
    const P = PISOS[piso], ef = b.ef * P.ef, hv = sqrt(b.vx * b.vx + b.vz * b.vz) || 1e-9;
    b.y = RADIO; b.vy = -b.vy * P.sube * (1 + .1 * max(0, ef) - .22 * max(0, -ef));
    const q = lim(P.corre + .13 * ef, .4, .96); b.vx *= q; b.vz *= q;
    b.vx += b.ld * b.vz * .06; b.ef *= .55; b.ld *= .3;
    if (hv < .4) { b.vx *= .8; b.vz *= .8; }
  }
  const copiaB = b => ({ x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, ef: b.ef, ld: b.ld });

  /* tiro desde p hasta caer en (tx,tz), con velocidad horizontal `vh` y efectos. Busca la subida que cae justo ahí; si
     no pasa la red con `aire` de margen, baja la velocidad y prueba de nuevo */
  function apunta(p, tx, tz, vh, ef, ld, aire) {
    const dx = tx - p.x, dz = tz - p.z, D = sqrt(dx * dx + dz * dz) || 1e-6, ux = dx / D, uz = dz / D;
    let sol = null;
    for (let i = 0; i < 14; i++) {
      let lo = -14, hi = 16;
      for (let k = 0; k < 18; k++) {
        const vy = (lo + hi) * .5, b = { x: p.x, y: p.y, z: p.z, vx: ux * vh, vy, vz: uz * vh, ef, ld: 0 }; let n = 0, r = null;
        while (b.y > RADIO && n++ < 400) { const z0 = b.z; vuela(b, .0125); if (r === null && (z0 > 0) !== (b.z > 0)) r = b.y; }
        const d = (b.x - p.x) * ux + (b.z - p.z) * uz; sol = { vx: ux * vh, vy, vz: uz * vh, red: r === null ? 9 : r };
        if (d < D) lo = vy; else hi = vy;
      }
      const xr = p.x + dx * (p.z / (p.z - tz)); if (sol.red >= redAlto(xr) + aire) break;
      vh *= .93;
    }
    // el efecto de costado curva el tiro: se apunta al lado contrario para que caiga donde se pidió
    if (ld) { const t = { x: p.x, y: p.y, z: p.z, vx: sol.vx, vy: sol.vy, vz: sol.vz, ef, ld }; let n = 0; while (t.y > RADIO && n++ < 400) vuela(t, .0125);
      const ex = (t.x - tx) / D; sol.vx -= ex * abs(sol.vz); }
    return { x: p.x, y: p.y, z: p.z, vx: sol.vx, vy: sol.vy, vz: sol.vz, ef, ld };
  }

  /* ---------- partida ---------- */
  const lado = j => j ? -1 : 1;
  function jugador(k, d) { return { x: 0, z: lado(k & 1) * 12.4, vx: 0, vz: 0, vel: d?.vel ?? 6.1, ia: d?.ia ?? null, ult: -999, mano: 1, red: 0, rol: 0, cita: null, gesto: null, ag: null }; }
  /* op = {semilla, piso, juegos (para ganar), ia:[n|null, n|null] (0..1), modo:"partido"|"peloteo", saca, dobles} */
  function crea(op = {}) {
    const ia = op.ia || [null, .4];
    const dobles = !!op.dobles && op.modo !== "peloteo";
    const e = {
      dobles, atiende: [0, 1], sacaK: 0,
      ver: VERSION, t: 0, s: (op.semilla | 0) || 1, piso: PISOS[op.piso] ? op.piso : "dura", modo: op.modo || "partido", aJuegos: lim(op.juegos | 0 || 2, 1, 6),
      j: (dobles ? [0, 1, 2, 3] : [0, 1]).map(k => { const q = ia[k & 1]; return jugador(k, { ia: q, vel: q == null ? 4.5 : 4.1 + 1.5 * q }); }),
      b: null, fase: "espera", tf: 0, saca: op.saca ? 1 : 0, primero: op.saca ? 1 : 0, intento: 1, pts: [0, 0], jue: [0, 0], tb: false, gano: null,
      ult: null, botes: 0, golpes: 0, mejor: 0, total: 0, vidas: 3, saqueVivo: false, rozo: false, aire: null, ganador: null, porque: "", ev: [],
      est: [0, 1].map(() => ({ aces: 0, dobles: 0, ganadores: 0, errores: 0, rapido: 0, perfectos: 0, puntos: 0 })),
    };
    prepara(e); return e;
  }
  const copia = e => ({ ...e, atiende: e.atiende.slice(), j: e.j.map(p => ({ ...p, cita: p.cita && { ...p.cita }, gesto: p.gesto && { ...p.gesto }, ag: p.ag && { ...p.ag } })), b: e.b && { ...e.b }, aire: e.aire && { ...e.aire }, pts: e.pts.slice(), jue: e.jue.slice(), est: e.est.map(x => ({ ...x })), ev: [] });

  const quienSaca = e => { if (!e.tb) return e.saca; const n = e.pts[0] + e.pts[1]; return ((n + 1) >> 1) % 2 ? 1 - e.saca : e.saca; };
  /* de qué lado se saca: derecha (1) con puntos pares */
  const ladoSaque = e => (e.pts[0] + e.pts[1]) % 2 ? -1 : 1;
  function prepara(e) {
    const q = e.sacador = quienSaca(e), k = ladoSaque(e);
    e.fase = "saque"; e.tf = e.t; e.b = null; e.botes = 0; e.golpes = 0; e.saqueVivo = false; e.rozo = false; e.aire = null; e.ult = null;
    // en dobles los compañeros se turnan para sacar cada dos juegos, y cada uno recibe en su cuadro
    const sk = e.sacaK = q + (e.dobles ? 2 * (((e.jue[0] + e.jue[1]) >> 1) % 2) : 0), rk = (1 - q) + (e.dobles && k < 0 ? 2 : 0);
    e.atiende[q] = sk; e.atiende[1 - q] = rk;
    for (let i = 0; i < e.j.length; i++) {
      const p = e.j[i], eq = i & 1, f = lado(eq); p.cita = null; p.gesto = null; p.ag = null; p.red = 0; p.vx = p.vz = 0; p.ve = 0; p.rol = 0;
      if (i === sk) { p.x = f * k * (e.dobles ? 1.4 : .55); p.z = f * (LARGO + .12); }
      else if (i === rk) { p.x = f * k * 3.3; p.z = f * (LARGO + 1.0); }
      else { p.rol = 1; p.x = -f * k * 2.5; p.z = f * (eq === q ? 3.2 : 5.6); }   // el compañero espera adelante
    }
    if (e.modo === "peloteo") { e.fase = "lanza"; e.j[0].x = .4; e.j[0].z = 12.4; e.j[1].x = -.4; e.j[1].z = -11.6; }
    if (e.j[sk].ia != null) e.j[sk].ag = { t: e.t + 75 + (azar(e) * 40 | 0), saque: 1 };
  }

  /* ---------- a dónde correr ---------- */
  /* Recorre la trayectoria que viene y elige dónde pegarle: a una altura cómoda, sin correr de más y, si se puede, de
     derecha. Devuelve la cita {t, x,y,z (pelota), px,pz (jugador), mano (1 derecha, -1 revés), tipo, falta (cuánto no llega)} */
  function cita(e, j) {
    const b = copiaB(e.b), p = e.j[j], f = lado(j & 1), T0 = e.t; let bot = e.botes, mejor = null, mc = 1e9;
    const cerca = abs(p.z) < 7.2;
    for (let n = 1; n < 260; n++) {
      for (let k = 0; k < SUB; k++) { vuela(b, H); if (b.y <= RADIO && b.vy < 0) { if (++bot >= 2) { n = 999; break; } rebota(b, e.piso); } }
      if (n >= 999) break;
      const zf = b.z * f; if (zf < .5 || zf > 17) continue;
      if (b.y < .28 || b.y > 2.75) continue;
      if (!bot && (!cerca && b.y < 1.9 || zf > 8.5 || !e.golpes)) continue;   // de volea solo cerca de la red; el saque siempre se deja botar
      const tp = n * DT, alto = b.y > 1.75;
      for (const m of [1, -1]) {
        const al = alto ? .28 : .78, px = b.x - f * m * al, pz = b.z + f * (alto ? .15 : .42), dx = px - p.x, dz = pz - p.z, d = sqrt(dx * dx + dz * dz);
        const llega = p.vel * max(0, tp - .2) + .05, falta = max(0, d - llega);
        const c = falta * 30 + d * .55 + abs(b.y - (alto ? 2.35 : 1.0)) * (alto ? 1.5 : 2.2) + (m < 0 ? .75 : 0) + (b.vy > 0 && !alto ? .25 : 0) + tp * .35 + max(0, zf - 14.2) * .9 + (bot ? 0 : .3);
        if (c < mc) { mc = c; mejor = { costo: c, t: T0 + n, x: b.x, y: b.y, z: b.z, px, pz, mano: m, tipo: alto ? "remate" : !bot ? "volea" : m > 0 ? "drive" : "reves", falta }; }
      }
    }
    return mejor;
  }

  /* ---------- pegarle ---------- */
  /* Un punto entre dos que le achuntan no puede durar para siempre: desde el quinto golpe la pelota va más rápido y el
     mismo atraso desvía más. Sin esto, dos personas con ±0,1 s de error pelotearon una hora sin un solo punto. */
  const largo = e => max(0, e.golpes - 4);
  /* `dura`: a una pelota que llega rápido hay que achuntarle mejor; es lo que hace difíciles a los rivales de más arriba.
     d = adelanto (-) o atraso (+) en segundos respecto del momento justo */
  function pega(e, j, g, d, c) {
    const p = e.j[j], f = lado(j & 1), b = e.b, v = lim(g.v, 0, 1), ef0 = lim(g.e, -1, 1), rv = sqrt(b.vx * b.vx + b.vz * b.vz), dura = 1 + lim((rv - 11) / 9, 0, 1) * .75, u = lim((d < 0 ? d / .2 : d / .155) * (p.ia == null ? dura * (1 + (e.modo === "peloteo" ? .05 : .085) * largo(e)) : 1), -1.55, 1.55), au = abs(u);
    const estira = lim(c.falta / .9, 0, 1), perfecto = abs(d) < .035 && estira < .2;
    let ef = ef0 * .8 + (c.tipo === "drive" || c.tipo === "reves" ? .25 * v : 0), vh, hondo, aire = .22, globo = false, dejada = false;
    if (c.tipo === "remate") { vh = 27 + 17 * v; hondo = 8.6 + 1.6 * v; ef = .1; aire = .12; }
    else if (v < .42 && ef0 > .55) { globo = true; vh = 10.8; hondo = 10.2; ef = .35; }
    else if (v < .4 && ef0 < -.5) { dejada = true; vh = 9.5; hondo = 2.6 + v * 2; ef = -.9; aire = .28; }
    else { vh = 14.5 + 16.5 * v + (perfecto ? 2.5 : 0); hondo = 6.8 + 3.1 * v + (ef0 < 0 ? -.3 : .2); if (ef < 0) vh *= .86; if (c.tipo === "volea") { vh = 14 + 15 * v; hondo = 7.4 + 1.6 * v; } }
    if (!globo && !dejada) vh *= 1 + min(.3, .015 * largo(e));
    vh *= 1 - .3 * estira; if (estira > .4) { aire = .7; ef *= .4; }
    // dirección: de derecha, antes = cruzado (hacia su izquierda); de revés, al revés
    const de = c.mano * u, abre = globo || dejada ? 2.3 : e.dobles ? 4.2 : 3.45;
    let tx = de * abre; if (au > 1.12) tx += (de < 0 ? -1 : 1) * (au - 1.12) * 2.6;
    // pegarle fuerte y a destiempo cuesta control
    const mal = max(0, au - .7) * v; hondo += mal * (azar(e) < .55 ? 4.4 : -1.5) + campana(e) * .25 * (1 + au);
    tx += campana(e) * (.12 + .3 * estira); if (mal > .28 && azar(e) < .3) aire = -.5;
    const ld = lim(de * -.25, -.4, .4);
    e.b = apunta({ x: b.x, y: max(b.y, .12), z: b.z }, f * tx, -f * hondo, vh, lim(ef, -1, 1), ld, aire);
    const kmh = sqrt(e.b.vx * e.b.vx + e.b.vy * e.b.vy + e.b.vz * e.b.vz) * 3.6;
    golpeado(e, j, { tipo: globo ? "globo" : dejada ? "dejada" : c.tipo, mano: c.mano, v, d, kmh, perfecto, ef });
  }
  function golpeado(e, k, o) {
    const j = k & 1; e.ult = j; e.botes = 0; e.golpes++; e.total += e.modo === "peloteo" ? (j === 0 ? 1 : 0) : 0; if (e.golpes > e.mejor) e.mejor = e.golpes; e.rozo = false;
    for (let i = 0; i < e.j.length; i++) { const q = e.j[i]; q.cita = null; q.gesto = null; q.ag = null; if ((i & 1) !== j) q.ve = e.t + (q.ia == null ? 7 : 12 - (6 * q.ia | 0)); }
    const p = e.j[k]; p.ult = e.t; p.mano = o.mano; if (o.perfecto) e.est[j].perfectos++;
    p.red = abs(p.z) < 7 ? 1 : 0;
    e.ev.push({ t: "golpe", j, k, ...o, x: e.b.x, y: e.b.y, z: e.b.z });
  }
  function saca(e, g, d) {   // d: respecto del punto justo de la pelota lanzada
    const j = e.sacador, f = lado(j), k = ladoSaque(e), ad = abs(d), p = e.j[e.sacaK], perfecto = ad < .03, q = lim(1 - ad / .2, 0, 1), seg = e.intento === 2;
    const v = lim(g.v, .15, 1), vh = (seg ? 24 : 27) + (seg ? 15 : 22) * v * (.35 + .65 * q) + (perfecto ? 4 : 0), ab = lim(g.l, -1, 1);
    // cuadro de saque contrario: x de 0 a ANCHO del lado cruzado; ab<0 = a su izquierda
    const cen = -f * k * (ANCHO * .5), tx = lim(cen + f * ab * 1.55, -3.85, 3.85); let tz = -f * (5.45 - .25 * (1 - q));
    let err = max(0, ad - .085) * (seg ? 7 : 15) * (.5 + v); if (azar(e) < .5) err *= -.35;
    const abajo = azar(e) < .5 && ad > .13 && !seg;
    e.b = apunta({ x: e.b.x, y: e.b.y, z: e.b.z }, tx + campana(e) * .25 * (1 + ad * 6), tz - f * err, vh, seg ? .55 : .2, lim(ab * f * .25, -.3, .3), abajo ? -.6 : .09);
    const kmh = sqrt(e.b.vx * e.b.vx + e.b.vy * e.b.vy + e.b.vz * e.b.vz) * 3.6; if (kmh > e.est[j].rapido) e.est[j].rapido = kmh;
    e.fase = "juego"; e.tf = e.t; e.saqueVivo = true; golpeado(e, e.sacaK, { tipo: "saque", mano: 1, v, d, kmh, perfecto, ef: 0 }); p.red = 0;
  }

  /* un gesto de la persona (o de la máquina) del equipo j. Devuelve true si sirvió de algo */
  function gesto(e, j, g) {
    const ts = e.t - lim(g.a | 0, 0, 6), k = e.fase === "saque" || e.fase === "lanzada" ? e.sacaK : e.atiende[j], p = e.j[k];
    if (e.fase === "saque" && j === e.sacador) {
      if (e.t - e.tf < 20) return false;
      const f = lado(j); e.fase = "lanzada"; e.tf = e.t; e.b = { x: p.x + f * .22, y: 1.62, z: p.z - f * .28, vx: 0, vy: SUBE, vz: -f * .25, ef: 0, ld: 0 }; e.ev.push({ t: "lanza", j, k }); return true;
    }
    if (e.fase === "lanzada" && j === e.sacador) {
      if (e.t - e.tf < 10) return false;
      // como en Wii Sports: el saque bueno es arriba del todo
      const d = (ts - e.tf) * DT + ADEL - CIMA; if (d < -.3) { e.ev.push({ t: "aire", j, k }); return true; }
      p.gesto = { v: g.v, e: g.e, l: g.l, t: e.t + Math.round(ADEL * HZ), d }; e.ev.push({ t: "gesto", j, k, saque: 1 }); return true;
    }
    if (e.fase !== "juego" || e.ult === j || e.t < (p.libre || 0)) return false;
    const c = p.cita; e.ev.push({ t: "gesto", j, k });
    if (!c) { p.libre = e.t + 26; return false; }
    const d = (ts - c.t) * DT + ADEL;
    if (d < TEMPRANO || d > TARDE) { p.libre = e.t + 26; e.ev.push({ t: "aire", j, k, pronto: d < 0 }); return false; }
    if (p.gesto) return false;
    p.gesto = { v: g.v, e: g.e, l: g.l, d, t: max(c.t, e.t + Math.round(ADEL * HZ)) }; return true;
  }

  /* ---------- la máquina ---------- */
  function pienso(e, j) {   // planea su golpe cuando ya sabe dónde va a pegarle
    const eq = j & 1, p = e.j[j], c = p.cita, n = p.ia, f = lado(eq); if (!c || p.ag) return;
    // en dobles se apunta lejos del rival que está más atrás
    let o = e.j[1 - eq]; if (e.dobles && abs(e.j[3 - eq].z) > abs(o.z)) o = e.j[3 - eq]; const enRed = e.dobles ? e.j[1 - eq].red || e.j[3 - eq].red : o.red;
    const pel = e.modo === "peloteo", dif = pel ? .9 : n;
    let u = pel ? campana(e) * .35 : (azar(e) < .25 + .7 * n ? (o.x * f > 0 ? -1 : 1) : (azar(e) < .5 ? -1 : 1)) * (.3 + .25 * n + .55 * n * azar(e));
    const vb = sqrt(e.b.vx * e.b.vx + e.b.vz * e.b.vz), dx = c.px - p.x, dz = c.pz - p.z, apuro = sqrt(dx * dx + dz * dz) / (max(6, c.t - e.t) * DT * p.vel);
    if (!pel) u += campana(e) * (.07 + .48 * (1 - dif)) * (.6 + .7 * lim(apuro, 0, 1.2) + .9 * max(0, vb - 15) / 15 + (.15 - .1 * n) * largo(e));   // una pelota rápida, lejos o en un punto largo cuesta más
    const d = lim((u * c.mano) * (u * c.mano < 0 ? .2 : .155), -.32, .19);
    let v = pel ? .2 + min(.6, e.golpes * .012) + .1 * azar(e) : .22 + .68 * n + .22 * azar(e), ef = azar(e) < .2 + .1 * n ? -.6 * azar(e) : .6 * azar(e);
    if (!pel && n > .3 && enRed && azar(e) < .3) { v = .3; ef = .8; } else if (!pel && n > .45 && abs(o.z) > 12.6 && azar(e) < .09) { v = .25; ef = -.8; }
    if (!pel && azar(e) < .11 * (1 - n) * (1 - n)) { p.ag = { t: 1e9 }; return; }   // los principiantes a veces ni le pegan
    p.ag = { t: c.t + Math.round((d - ADEL) * HZ), v: lim(v, .1, 1), e: ef, l: 0 };
  }

  /* ---------- puntaje ---------- */
  function punto(e, j, porque) {
    if (e.ganador != null) return;
    const ot = 1 - j; e.ganador = j; e.porque = porque; e.fase = "punto"; e.tf = e.t; const E = e.est[j]; E.puntos++;
    const ace = e.golpes === 1 && e.ult === j && porque !== "red" && porque !== "fuera"; if (ace) E.aces++;
    if (porque === "doble falta") e.est[ot].dobles++; else if (porque === "fuera" || porque === "red") e.est[ot].errores++; else if (!ace) E.ganadores++;
    if (e.modo === "peloteo") { if (j === 1) e.vidas--; e.ev.push({ t: "punto", j, porque, golpes: e.golpes }); if (e.vidas <= 0) { e.gano = 1; e.fase = "fin"; e.ev.push({ t: "fin", j: 1 }); } return; }
    e.pts[j]++; let juego = false; const a = e.pts[j], b = e.pts[ot], N = e.tb ? 7 : 4;
    if (a >= N && a - b >= 2) juego = true;
    e.ev.push({ t: "punto", j, porque, ace, golpes: e.golpes, juego });
    if (!juego) return;
    e.jue[j]++; const eraTb = e.tb; e.pts[0] = e.pts[1] = 0; e.tb = false; e.saca = 1 - e.saca; e.ev.push({ t: "juego", j });
    if (e.jue[j] >= e.aJuegos || eraTb) { e.gano = j; e.fase = "fin"; e.ev.push({ t: "fin", j }); return; }
    if (e.jue[0] === e.aJuegos - 1 && e.jue[1] === e.aJuegos - 1 && e.aJuegos > 1) { e.tb = true; e.ev.push({ t: "tiebreak" }); }
  }
  function falta(e, porque) {
    if (e.rozo && porque === "let") { e.fase = "falta"; e.tf = e.t; e.ev.push({ t: "let" }); return; }
    if (e.intento === 2) { e.intento = 1; punto(e, 1 - e.sacador, "doble falta"); return; }
    e.intento = 2; e.fase = "falta"; e.tf = e.t; e.ev.push({ t: "falta", porque });
  }
  const PUNTOS = ["0", "15", "30", "40"];
  function marcador(e) {
    if (e.tb) return e.pts.map(String);
    const [a, b] = e.pts; if (a >= 3 && b >= 3) return a === b ? ["40", "40"] : a > b ? ["V", "40"] : ["40", "V"];
    return [PUNTOS[a] || "40", PUNTOS[b] || "40"];
  }
  /* quién tiene punto de juego o de partido: {j, tipo} o null */
  function clave(e) {
    if (e.modo !== "partido" || e.gano != null) return null;
    for (const j of [e.sacador, 1 - e.sacador]) { const a = e.pts[j] + 1, b = e.pts[1 - j]; if (a >= (e.tb ? 7 : 4) && a - b >= 2) return { j, tipo: e.tb || e.jue[j] + 1 >= e.aJuegos ? "partido" : j === e.sacador ? "juego" : "quiebre" }; }
    return null;
  }

  /* ---------- pelota contra el piso y la red ---------- */
  function dentro(e, x, z) {   // ¿cayó bien, para el que la pegó?
    const f = lado(e.ult), R = RADIO; if (z * f > 0) return false;
    if (e.saqueVivo && e.golpes === 1) { const k = ladoSaque(e), xx = -x * f * k; return abs(z) <= SAQUE + R && xx >= -R && xx <= ANCHO + R; }
    return abs(x) <= (e.dobles ? ANCHO_D : ANCHO) + R && abs(z) <= LARGO + R;
  }
  function pelota(e) {
    const b = e.b;
    for (let k = 0; k < SUB; k++) {
      const z0 = b.z, y0 = b.y, x0 = b.x; vuela(b, H);
      if ((z0 > 0) !== (b.z > 0) && abs(b.x) < (e.dobles ? 6.4 : 5.3)) {
        const q = z0 / (z0 - b.z), y = y0 + (b.y - y0) * q, x = x0 + (b.x - x0) * q, h = redAlto(x), s = z0 > 0 ? 1 : -1;
        if (y < h - .035) { b.z = s * .06; b.vz = -b.vz * .07; b.vx *= .15; b.vy *= .25; b.ef = b.ld = 0; e.ev.push({ t: "red", x, y }); e.tocoRed = e.t; }
        else if (y < h + RADIO + .004) { b.y = h + RADIO + .01; b.vz *= .42; b.vx *= .6; b.vy = 1.15 + .3 * azar(e); b.ef = 0; b.ld = 0; e.rozo = true; e.ev.push({ t: "faja", x, y: h }); for (const p of e.j) { p.cita = null; p.ag = null; p.gesto = null; } }
      }
      if (b.y <= RADIO && b.vy < 0) {
        const bien = e.ult != null && dentro(e, b.x, b.z), vy = -b.vy; rebota(b, e.piso); if (b.vy < .5) b.vy = 0;
        if (e.fase === "juego" && vy > .3) {
          e.botes++; const ev = { t: "bote", x: b.x, z: b.z, bien, n: e.botes, v: vy }; e.ev.push(ev);
          if (e.botes === 1) {
            if (!bien) { const r = (b.z * lado(e.ult) > 0) ? "red" : "fuera"; if (e.saqueVivo && e.golpes === 1) falta(e, r); else punto(e, 1 - e.ult, r); return; }
            e.marca = { x: b.x, z: b.z, t: e.t };
            if (e.saqueVivo && e.golpes === 1 && e.rozo) { falta(e, "let"); return; }
            if (e.saqueVivo && e.golpes === 1) e.intento = 1;
          } else if (e.botes >= 2) { punto(e, e.ult, "ganador"); return; }
        } else if (vy > .3) e.ev.push({ t: "bote", x: b.x, z: b.z, n: 9, v: vy });
      }
      if (abs(b.z) > 18.2) { b.z = b.z > 0 ? 18.2 : -18.2; b.vz *= -.3; b.vx *= .6; }
      if (abs(b.x) > 9.2) { b.x = b.x > 0 ? 9.2 : -9.2; b.vx *= -.3; }
    }
  }

  function corre(e, k) {
    const j = k & 1, p = e.j[k], f = lado(j); let tx, tz, prisa = 1;
    if (e.fase === "juego" || e.fase === "lanza") {
      if (e.ult === 1 - j && p.cita) { tx = p.cita.px; tz = p.cita.pz; }
      else if (e.golpes === 1 && e.ult !== j && e.saqueVivo) { tx = p.x; tz = p.z; }   // nadie se mueve antes de que bote el saque
      else if (e.dobles) {
        // la pareja se reparte la cancha: uno adelante y otro atrás, cada uno en su mitad
        const s = e.j[k ^ 2], mio = p.x === s.x ? (k < 2 ? 1 : -1) : p.x > s.x ? 1 : -1, bx = e.b ? e.b.x : 0;
        tx = lim(mio * 2.2 + bx * .22, -4.4, 4.4); tz = f * (p.rol ? 3.4 : 12.3); prisa = .6;
      } else if (e.ult === j || !p.cita) {   // vuelve al centro del ángulo, o se queda en la red
        const o = e.j[1 - j]; tx = lim(-o.x * .12 + (e.b && e.ult === j ? e.b.x * .12 : 0), -1.2, 1.2); tz = f * (p.red ? 3.3 : 12.35); prisa = e.ult === j ? .68 : .55;
        if (e.fase === "lanza") { tx = p.x; tz = p.z; }
      } else { tx = p.x; tz = p.z; }
    } else { p.vx *= .88; p.vz *= .88; p.x += p.vx * DT; p.z += p.vz * DT; return; }
    const dx = tx - p.x, dz = tz - p.z, d = sqrt(dx * dx + dz * dz), vm = min(p.vel * prisa, sqrt(2 * 13 * d)); let qx = 0, qz = 0; if (d > .02) { qx = dx / d * vm; qz = dz / d * vm; }
    const ax = qx - p.vx, az = qz - p.vz, a = sqrt(ax * ax + az * az), m = 24 * DT, q = a > m ? m / a : 1; p.vx += ax * q; p.vz += az * q;
    p.x = lim(p.x + p.vx * DT, -8.4, 8.4); p.z += p.vz * DT; if (p.z * f < 1) p.z = f; if (p.z * f > 17) p.z = f * 17;
  }

  /* un tick. gs = [golpes de este tick] */
  function paso(e, gs) {
    e.ev = []; if (e.fase === "fin") { e.t++; if (e.b) pelota(e); return e; }
    if (gs) for (const g of gs) if (g && (g.j === 0 || g.j === 1) && e.j[g.j].ia == null) gesto(e, g.j, g);
    for (let k = 0; k < e.j.length; k++) { const j = k & 1, p = e.j[k]; if (p.ia == null || !p.ag || e.t < p.ag.t) continue;
      if (e.fase === "saque" && p.ag.saque === 1) { gesto(e, j, { v: .5, e: 0, l: 0 }); p.ag = { t: e.tf + Math.round((CIMA - ADEL + campana(e) * .14 * (1 - p.ia)) * HZ), saque: 2, v: .3 + .7 * p.ia, e: 0, l: campana(e) * .9 }; }
      else if (e.fase === "lanzada" && p.ag.saque === 2) { const a = p.ag; p.ag = null; gesto(e, j, a); }
      else if (e.fase === "juego" && !p.ag.saque) { const a = p.ag; p.ag = { t: 1e9 }; gesto(e, j, a); } }
    if (e.fase === "lanza" && e.t - e.tf > 70) {   // peloteo: la máquina la pone en juego con la mano
      const p = e.j[1]; e.fase = "juego"; e.ult = 1; e.b = apunta({ x: p.x + .5, y: 1, z: p.z }, campana(e) * 1.2, 8.2, 15.5, .2, 0, .5); e.saqueVivo = false; golpeado(e, 1, { tipo: "drive", mano: 1, v: .3, d: 0, kmh: 56, perfecto: false, ef: .2 });
    }
    if (e.fase === "saque" && e.t - e.tf > HZ * 14) { e.tf = e.t - 30; gesto(e, e.sacador, { v: .4, e: 0, l: 0 }); e.obliga = e.t; }   // nadie puede congelar el partido
    if (e.fase === "lanzada") {
      const p = e.j[e.sacaK]; vuela(e.b, DT);
      if (e.obliga && e.t - e.obliga === 51) p.gesto = { v: .4, e: 0, l: 0, t: e.t, d: .05 };
      if (p.gesto && e.t >= p.gesto.t) { const g = p.gesto; p.gesto = null; e.obliga = 0; saca(e, g, g.d); }
      else if (e.b.y < 1.3) { e.fase = "saque"; e.tf = e.t; e.b = null; p.gesto = null; e.ev.push({ t: "ataja", j: e.sacador, k: e.sacaK }); if (p.ia != null) p.ag = { t: e.t + 50, saque: 1 }; }
    } else if (e.b) pelota(e);
    if (e.fase === "juego") {
      const j = 1 - e.ult, par = e.dobles ? [j, j + 2] : [j];
      if (!par.some(k => e.j[k].cita) && e.t >= (e.j[j].ve || 0) && e.b.z * lado(j) <= 30) {
        // el saque es del que recibe; después, del que llegue más cómodo
        let mk = -1, c = null; for (const k of e.saqueVivo && e.golpes === 1 ? [e.atiende[j]] : par) { const q = cita(e, k); if (q && (!c || q.costo < c.costo)) { c = q; mk = k; } }
        if (c) { e.atiende[j] = mk; const p = e.j[mk]; p.cita = c; if (p.ia != null) pienso(e, mk); e.ev.push({ t: "va", j, k: mk }); }
      }
      const k = e.atiende[j], p = e.j[k], g = p.gesto, c = p.cita;
      if (g && c && e.t >= g.t) {
        const dx = p.x - c.px, dz = p.z - c.pz, falta = max(0, sqrt(dx * dx + dz * dz) - .25); p.gesto = null;
        if (falta > 1.15 || e.botes >= 2) { e.ev.push({ t: "aire", j, k, lejos: 1 }); p.libre = e.t + 30; } else pega(e, k, g, g.d, { ...c, falta });
      }
    }
    for (let k = 0; k < e.j.length; k++) corre(e, k);
    if (!e.dobles) for (const p of e.j) p.rol = p.red;
    if (e.fase === "falta" && e.t - e.tf > 60) { const i = e.intento; prepara(e); e.intento = i; }
    else if (e.fase === "punto" && e.t - e.tf > 150) { e.ganador = null; e.intento = 1; prepara(e); }
    e.t++; return e;
  }
  /* rejuega un registro completo: lo usan el verificador y las pruebas */
  function rejuega(op, gs, tope = HZ * 60 * 40) {
    const e = crea(op); let i = 0; gs = gs.slice().sort((a, b) => a.t - b.t);
    while (e.fase !== "fin" && e.t < tope) { const q = []; while (i < gs.length && gs[i].t <= e.t) q.push(gs[i++]); paso(e, q); }
    return e;
  }
  /* la semilla de un partido es la del sorteo mezclada con la cuenta: una prueba copiada de otro no rehace la misma partida */
  const mezcla = (s, u) => { let h = s | 0; for (let i = 0; i < String(u).length; i++) h = Math.imul(h ^ String(u).charCodeAt(i), 16777619); return h || 1; };
  /* los rivales de la Copa: cada uno más difícil que el anterior; después del último siguen subiendo de a poco */
  const COPA = [["Nico Novato", .04, "dura"], ["Pía Pelotazo", .09, "arcilla"], ["Tata Topspin", .14, "pasto"], ["Rita Revés", .19, "dura"], ["Maxi Martillo", .24, "arcilla"], ["Luna Liftada", .3, "pasto"], ["Gato Garra", .37, "dura"], ["Vera Voleas", .45, "arcilla"], ["El Muro", .55, "pasto"], ["Doña Dominga", .68, "dura"]];
  const rival = n => { const c = COPA[min(n, COPA.length - 1)]; return { nombre: n < COPA.length ? c[0] : "La Máquina " + (n - COPA.length + 2), ia: n < COPA.length ? c[1] : min(1, .74 + .04 * (n - COPA.length)), piso: c[2], juegos: n < 3 ? 1 : 2, vuelta: n }; };

  return { VERSION, HZ, DT, CIMA, ALTO_SAQUE, ANCHO_D, LARGO, ANCHO, SAQUE, RADIO, ADEL, PISOS, COPA, rival, mezcla, crea, copia, paso, rejuega, marcador, clave, redAlto, vuela, rebota, apunta, lado, ladoSaque, TEMPRANO, TARDE };
});
