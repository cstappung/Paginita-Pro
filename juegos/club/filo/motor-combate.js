/* Motor de FILO: la espada, los cuatro rivales, las balas y el poder.
   Puro y repetible, con las mismas prohibiciones que motor.js. Corre después
   del movimiento en cada paso, con el dt ya frenado. No mata: deja
   `est.herida` y motor.js decide.

   La pelea en una línea: rompe la guardia, remata y salta al siguiente.
   - De frente y a pie, casi todos tapan el corte. La guardia se rompe con el
     cuerpo (deslizarse, impulso, caerle encima: `rompe` lo manda volando hacia
     adelante), chocando su golpe (`cruza`) o devolviendo la bala. Cortar
     deslizándose, en el aire o por el lado la salta.
   - Quien queda `abierto` se remata desde lejos: el clic vuela hasta él (`vuela`).
   - Cada caída descoloca a los que están cerca y a la vista (`descoloca`):
     quedan abiertos un momento, y así se encadena al grupo. El Ronin no se
     asusta: a él hay que ganarle el duelo.

   Vigía   dispara de lejos; de cerca se cubre con el fusil y da un culatazo.
   Escudo  tapa el frente; se vence deslizándose, por el lado o desde arriba.
   Mastín  persigue, se agazapa y salta; se vence cortándolo en el salto.
   Ronin   viene con espada y tapa de frente; se vence cortando justo cuando él
           ataca: las espadas chocan (`cruza`) y queda abierto. También al
           esquivarlo (impulso, deslizarse), por detrás o desde arriba.
   Todo ataque avisa antes (`avisa`, y `m.ap` sube de 0 a 1).

   Machacar el clic no puede ganar: el filo corta 0,10 s, devuelve la bala solo
   si el clic fue justo antes, y un tajo al aire cierra la devolución un rato. */
(function (raiz, f) {
  if (typeof module === 'object' && module.exports) module.exports = f(require('./motor-movimiento.js'), require('./motor-disparo.js'), require('./motor-martillo.js'));
  else raiz.FiloCombate = f(raiz.FiloMovimiento, raiz.FiloDisparo, raiz.FiloMartillo);
})(typeof self !== 'undefined' ? self : this, function (mov, disparo, martillo) {
  'use strict';
  const { seno, coseno, recarga } = mov;
  const C = {
    // espada
    alcance: 3.3, tajoT: 0.3, tajoVe: 0.1, bufer: 0.15, abre: 0.35, alto: 2.3, congela: 8, congelaBala: 4,
    // devolver balas: hasta 0,12 s después del clic vuelve; hasta 0,20 s solo se desvía
    devuelve: 2.8, devT: 0.12, desvT: 0.2, cierra: 0.25,
    // turnos: nadie ataca a la vez que otros dos, ni recién llegada
    turno: 0.25, aLaVez: 2, gracia: 0.8,
    // guardia rota, vuelo al que quedó abierto y cadena
    roto: 1.5, rotoRonin: 1, rompeR: 1.3, rompeV: 5, rompeSube: 5.2, lanzaG: 15, lanzaV: 12.5, pisa: 9.5, bolos: 1.1,
    vuelo: 10, vueloV: 36, vueloMira: 0.72, vueloAlto: 5, vueloSale: 12.5, vueloBorde: 3.5, cadena: 10, cadenaT: 1.6,
    // vigía y balas
    guaR: 6.5, guaV: 2.4, guaFrente: 0.25, guaAlto: 0.7, guaTope: 1.5,
    cerca: 5.5, lejos: 30, apunta: 0.95, gatillo: 0.25, adelanta: 0.6, recarga: 0.55, bala: 24, vuelve: 40, balaVida: 3, ladoV: 2.4,
    culRango: 3, culAvisa: 0.66, culBaja: 0.28, culPega: 2.1, culPaso: 0.14, culDescansa: 0.9, choca: 0.62,
    // escudo
    escFrente: 0.42, escGira: 2.2, escRango: 3.2, escAvisa: 0.45, escPega: 2.7, escDescansa: 0.8, escEmpuja: 9, escAturde: 0.16, escAbre: 0.8, escSigue: 7.5, escLado: 9, escAlto: 1.25,
    // mastín
    masVe: 24, masV: 11.5, masAcel: 30, masGira: 5, masSalta: 6.5, masAvisa: 0.4, masG: 20, masVmax: 17, masDescansa: 0.75, masToca: 0.62,
    // ronin
    ronVe: 26, ronV: 6.4, ronPaso: 2.2, ronAcel: 24, ronGira: 6.5, ronAvisa: 0.5, ronBaja: 0.12, ronTajo: 0.16, ronCruza: 0.28, ronTope: 1.8, ronCerca: 2.4, ronLanza: 3, ronPega: 2.6, ronFrente: 0.2,
    ronAbre: 1.1, ronDescansa: 0.8, ronCierra: 0.34, ronAlto: 1.25, ronOtra: 0.36, congelaCruza: 10,
    // poder
    carga: 0.25, estocadaV: 52, estocadaT: 0.25, estocadaR: 1.5, estocadaMira: 14,
  };
  /* Altura del centro del cuerpo y radio con que recibe una bala devuelta. */
  const CUERPO = { vigia: [1.1, 0.6], escudo: [1.1, 0.7], mastin: [0.45, 0.75], ronin: [1.1, 0.6] };
  const cuerpo = m => m.propio ? m.propio.cuerpo : CUERPO[m.tipo] || CUERPO.vigia;
  const abs = Math.abs, min = Math.min, max = Math.max;
  const largo = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
  const suave = e => !!(e.op && e.op.tranquilo);

  // ---------- partida ----------
  function inicia(e, T) {
    e.malos = T.malos.map(m => ({ tipo: m.tipo, x0: m.x, y0: m.y, z0: m.z, g0: m.giro || 0, alcance: m.alcance || C.lejos, duelo: m.duelo || 1, novato: !!m.novato, propio: m.propio || null, calma: T.calma || 1, vivo: true, sellado: false }));
    e.arma = T.arma || 'katana'; e.tajoN = 0; e.poder = 0; e.poderG = 0; if (e.arma === 'pistola' || T.tramos) disparo.inicia(e);
    e.malos.forEach((m, i) => nace(m, i)); limpio(e);
  }
  function nace(m, i) {
    m.vivo = true; m.x = m.x0; m.y = m.y0; m.z = m.z0; m.vx = m.vy = m.vz = 0;
    m.giro = m.g0; m.fx = -seno(m.g0); m.fz = -coseno(m.g0);
    m.ve = false; m.mira = false; m.ap = 0; m.estado = 'quieto'; m.golpe = -1;
    m.t = 0; m.abierto = 0; m.lado = i % 2 ? 1 : -1; m.quedan = m.duelo; m.guarda = false; m.lanzado = false; m.roce = 0; m.ataca = false; m.tapaT = 0; if (m.propio && m.propio.nace) m.propio.nace(m, i);
  }
  function limpio(e) { e.balas = []; e.tajo = 0; e.tajoV = 0; e.tajoB = 0; e.antTajo = e.antPoder = e.reloj > 0; e.estoca = 0; e.vuelo = -1; e.choqueC = e.choqueT = 0; e.tajoP = 9; e.cierra = 0; e.limpio = true; e.turno = C.gracia; e.culpable = -1; martillo.limpio(e); if (e.arma === 'pistola') disparo.limpio(e); }
  function guarda(e) { for (const m of e.malos) if (!m.vivo) m.sellado = true; e.poderG = e.poder; if (e.arma === 'pistola') disparo.guarda(e); }
  function revive(e) { limpio(e); e.poder = e.poderG; e.malos.forEach((m, i) => { if (!m.sellado) nace(m, i); }); }

  // ---------- geometría ----------
  /* Ángulo entero hacia (x, z) sin atan2: se busca en la tabla. */
  function hacia(x, z) {
    let a = 0, b = 2048; const c = -z / (largo(x, 0, z) || 1);
    while (b - a > 1) { const m = a + b >> 1; if (coseno(m) > c) a = m; else b = m; }
    return x > 0 ? 4096 - a & 4095 : a;
  }
  /* ¿Hay una caja entre los dos puntos? */
  function tapado(e, x, y, z, X, Y, Z) {
    const dx = X - x, dy = Y - y, dz = Z - z;
    for (const q of e.cajas) {
      let a = 0, b = 1;
      for (let k = 0; k < 3 && a <= b; k++) {
        const o = k === 0 ? x : k === 1 ? y : z, d = k === 0 ? dx : k === 1 ? dy : dz;
        if (abs(d) < 1e-9) { if (o <= q[k] || o >= q[k + 3]) b = -1; continue; }
        const u = (q[k] - o) / d, v = (q[k + 3] - o) / d;
        a = max(a, min(u, v)); b = min(b, max(u, v));
      }
      if (a < b) return true;
    }
    return false;
  }
  /* Gira el frente hacia (ux, uz) sin pasar de w·dt. */
  function gira(m, ux, uz, paso) {
    const cruz = m.fx * uz - m.fz * ux, punto = m.fx * ux + m.fz * uz;
    let s = punto < 0 ? (cruz < 0 ? -1 : 1) : cruz; s = max(-paso, min(paso, s));
    const x = m.fx - m.fz * s, z = m.fz + m.fx * s, l = largo(x, 0, z) || 1;
    m.fx = x / l; m.fz = z / l; m.giro = hacia(m.fx, m.fz);
  }
  /* Altura del piso bajo (x, z), entre y−baja e y+0,15; o null. */
  function pisoEn(e, x, z, y, baja, r) {
    let p = null;
    for (const q of e.cajas) if (q[4] <= y + 0.15 && q[4] >= y - baja && x > q[0] + r && x < q[3] - r && z > q[2] + r && z < q[5] - r && (p === null || q[4] > p)) p = q[4];
    return p;
  }
  const choca = (e, x, y, z, r) => e.cajas.some(q => x + r > q[0] && x - r < q[3] && y + 0.8 > q[1] && y + 0.2 < q[4] && z + r > q[2] && z - r < q[5]);

  // ---------- caídas de los rivales ----------
  /* n: 1, 2, 3… el tajo que lo cortó; −1 una bala devuelta; −2 la Estocada; −3 y
     −4 la pistola; −5 la maza (`e.impacto` dice hacia dónde sale volando). */
  const BALA = -1, ESTOCADA = -2;
  function corta(e, i, n) {
    const m = e.malos[i];
    if (m.propio && aguanta(e, m, i, COMO[n] || (e.llego ? 'vuelo' : 'tajo'))) { if (n > 0) m.golpe = e.tajoN; e.tajoDio = true; return false; }
    m.vivo = false; m.ve = false; m.ap = 0; e.congela = n === BALA ? C.congelaBala : C.congela;
    if (n === e.tajoN) e.tajoDio = true;
    e.ev.push(['corta', i, n]); recarga(e);
    m.lanzado = false; encadena(e, i);
    if (n !== ESTOCADA && e.poder < 1) { e.poder = min(1, e.poder + C.carga); if (e.poder >= 1) e.ev.push(['cargado']); }
    return true;
  }
  /* Los rivales de una zona (`propio`: su ficha en zonas/<id>.motor.js) deciden
     si esto los toca. `como`: tajo, vuelo, estocada, maza, tiro, explota, bala,
     gancho (Los Canales), cuerpo (deslizarse, impulso, pisotón) o cadena (el susto de ver caer a otro). */
  const COMO = { '-1': 'bala', '-2': 'estocada', '-3': 'tiro', '-4': 'explota', '-5': 'maza', '-6': 'gancho' };
  function aguanta(e, m, i, como) {
    if (!m.propio.tapa || !m.propio.tapa(e, m, i, como, UTIL)) return false;
    if (como !== 'cadena' && m.tapaT <= 0) { m.tapaT = 0.2; e.ev.push(['tapa', i, como]); }
    return true;
  }
  /* Cae uno y los que lo ven caer pierden la guardia un momento. */
  function encadena(e, i) {
    const v = e.malos[i], ojo = e.y + e.h * 0.85;
    for (let k = 0; k < e.malos.length; k++) {
      const m = e.malos[k]; if (!m.vivo || m.tipo === 'ronin' || m.estado === 'salta' || m.lanzado || m.propio && (m.propio.firme || aguanta(e, m, k, 'cadena'))) continue;
      if (min(largo(m.x - v.x, 0, m.z - v.z), largo(m.x - e.x, 0, m.z - e.z)) > C.cadena || abs(m.y - e.y) > C.vueloAlto || tapado(e, e.x, ojo, e.z, m.x, m.y + cuerpo(m)[0], m.z)) continue;
      descoloca(e, m, k);
    }
  }
  function descoloca(e, m, k) {
    if (m.abierto <= 0) e.ev.push(['descoloca', k]);
    m.abierto = max(m.abierto, C.cadenaT * (suave(e) ? 1.4 : 1)); m.estado = 'abierto'; m.ap = 0; m.t = 0; m.guarda = false;
  }
  /* El cuerpo rompe la guardia y manda al rival volando hacia adelante, para
     que siga delante de la espada. `como`: barrida, embate, pisoton, bolos. */
  function rompe(e, m, i, como, vx, vz) {
    if (m.propio && (m.propio.firme || aguanta(e, m, i, 'cuerpo'))) return;
    const k = m.tipo === 'ronin' ? 0.55 : m.tipo === 'escudo' ? 0.75 : 1, v = largo(vx, 0, vz) || 1, q = min(C.lanzaV, v) * k / v;
    m.vx = vx * q; m.vz = vz * q; m.vy = C.rompeSube * k; m.lanzado = true; m.estado = 'lanzado'; m.ap = 0; m.t = 0; m.guarda = false; m.roce = 0.5;
    m.abierto = (m.tipo === 'ronin' ? C.rotoRonin : C.roto) * (suave(e) ? 1.4 : 1);
    e.congela = max(e.congela, 5); e.ev.push(['rompe', i, como, m.x, m.y + 1, m.z]);
  }
  function contacto(e, dt) {
    const v = largo(e.vx, 0, e.vz);
    for (let i = 0; i < e.malos.length; i++) {
      const m = e.malos[i]; if (m.roce > 0) m.roce -= dt; if (!m.vivo || m.lanzado || m.roce > 0 || e.estoca > 0 || e.vuelo >= 0 || m.tipo === 'mastin' || m.propio && m.propio.firme) continue;
      const X = m.x - e.x, Z = m.z - e.z, Y = e.y - m.y, d = largo(X, 0, Z); if (d > C.rompeR) continue;
      if (!e.suelo && e.dash <= 0 && e.vy < -2 && d < 0.95 && Y > 0.8 && Y < 2.2) { rompe(e, m, i, 'pisoton', e.vx, e.vz); e.vy = C.pisa; recarga(e); continue; }
      if (m.tipo === 'escudo' && !e.desl && deFrente(m, -X, -Z, d)) continue;   // solo por debajo
      if ((e.desl || e.dash > 0) && abs(Y) < 1.5 && v > C.rompeV && (X * e.vx + Z * e.vz) / v > -0.2) rompe(e, m, i, e.dash > 0 ? 'embate' : 'barrida', e.vx, e.vz);
    }
  }
  /* Vuela por el aire: choca con muros, bota a otros y puede caer al vacío. */
  function lanzado(e, m, i, dt) {
    m.abierto = max(0.25, m.abierto - dt); m.vy -= C.lanzaG * dt;
    const x = m.x + m.vx * dt, z = m.z + m.vz * dt;
    if (choca(e, x, m.y, z, 0.35)) m.vx = m.vz = 0; else { m.x = x; m.z = z; }
    const y = m.y + m.vy * dt, p = m.vy < 0 ? pisoEn(e, m.x, m.z, m.y, m.y - y + 0.001, 0) : null;
    if (p !== null && y <= p) { m.y = p; m.vy = 0; m.lanzado = false; m.estado = 'abierto'; m.abierto = max(m.abierto, 0.7); } else m.y = y;
    if (m.y < m.y0 - 12) { m.vivo = m.ve = m.lanzado = false; e.ev.push(['despena', i]); recarga(e); return; }
    for (let k = 0; k < e.malos.length; k++) {
      const q = e.malos[k]; if (q === m || !q.vivo || q.lanzado || q.roce > 0 || largo(q.x - m.x, 0, q.z - m.z) > C.bolos || abs(q.y - m.y) > 1.3) continue;
      rompe(e, q, k, 'bolos', m.vx * 0.7, m.vz * 0.7);
    }
  }
  /* A quién vuela el clic: el abierto más cerca de la mira. */
  function busca(e, fx, fz, ojo) {
    let mejor = -1, nota = -9;
    for (let i = 0; i < e.malos.length; i++) {
      const m = e.malos[i]; if (!m.vivo || m.abierto <= 0) continue;
      const X = m.x - e.x, Z = m.z - e.z, d = largo(X, 0, Z), c = d > 0.7 ? (X * fx + Z * fz) / d : 1;
      if (d > C.vuelo || c < C.vueloMira || abs(m.y - e.y) > C.vueloAlto || c - d * 0.02 < nota) continue;
      if (tapado(e, e.x, ojo, e.z, m.x, m.y + cuerpo(m)[0], m.z)) continue;
      if (d > C.alcance - 0.4 && pisoEn(e, m.x, m.z, m.y, 4, 0) === null) continue;   // nadie vuela detrás de quien cae al vacío
      nota = c - d * 0.02; mejor = i;
    }
    return mejor;
  }
  function vuela(e, i) {
    e.vuelo = i; e.vueloT = 0.34; e.salvo = max(e.salvo || 0, 0.6); e.lento = 0; e.muro = 0; e.trepa = 0; e.desl = false; e.congela = 0; e.ev.push(['vuela', i]); sigue(e);
  }
  function sigue(e) {
    const m = e.malos[e.vuelo], X = m.x - e.x, Y = m.y + 0.15 - e.y, Z = m.z - e.z, d = largo(X, Y, Z) || 1;
    e.dx = X / d; e.dy = e.suelo && Y < 0.3 ? 0 : Y / d; e.dz = Z / d; e.dash = 0.05; e.dashV = C.vueloV;
  }
  function vuelo(e, dt) {
    if (e.vuelo < 0) return; const m = e.malos[e.vuelo], d = largo(m.x - e.x, 0, m.z - e.z); e.vueloT -= dt;
    const llega = m.vivo && d < 2.2 && abs(m.y - e.y) < 2;
    if (llega || !m.vivo || e.vueloT <= 0) {
      const i = e.vuelo, l = largo(e.dx, 0, e.dz) || 1; e.vuelo = -1; e.dash = 0; e.dashV = 0;
      const x = e.dx / l, z = e.dz / l, hay = q => pisoEn(e, e.x + x * q, e.z + z * q, e.y + 1, 5, 0) !== null;
      const sale = hay(2.5) && hay(4) && (e.suelo || hay(6) && hay(8)) ? C.vueloSale : C.vueloBorde;   // junto al borde llega frenando: el impulso no saca del techo
      e.vx = x * sale; e.vz = z * sale; e.vy = e.suelo ? 0 : sale < 9 ? 1 : max(2.5, min(4, e.vy));
      if (llega) { e.tajo = C.tajoT * 0.6; e.tajoP = 0; e.tajoDio = true; e.limpio = true; e.cierra = 0; e.tajoN++; e.ev.push(['tajo', e.tajoN]); e.llego = true; corta(e, i, e.tajoN); e.llego = false; }
    } else sigue(e);
  }

  const deFrente = (m, X, Z, d) => m.abierto <= 0 && (X * m.fx + Z * m.fz) / (d || 1) > C.escFrente;
  /* La espada o el cuerpo dan contra el escudo. A quien viene corriendo lo
     desvía hacia un lado sin quitarle el vuelo: el castigo es no haberlo
     cortado, no quedar rebotando. A quien está casi quieto, lo empuja. */
  function rebota(e, m, i, X, Z, d) {
    const k = d || 1, x = X / k, z = Z / k, v = -(e.vx * x + e.vz * z);
    e.choqueX = x * C.escEmpuja; e.choqueZ = z * C.escEmpuja;
    if (v > 6) {
      let s = e.vx * z - e.vz * x < 0 ? -1 : 1; const hay = q => pisoEn(e, m.x - z * q * 1.5, m.z + x * q * 1.5, e.y, 1.2, 0) !== null && !choca(e, m.x - z * q * 1.3, m.y, m.z + x * q * 1.3, 0.36);
      if (!hay(s)) s = hay(-s) ? -s : 0;
      if (s) { const a = d > 1.6 ? C.escSigue : 3; e.choqueX = -x * a - z * s * C.escLado; e.choqueZ = -z * a + x * s * C.escLado; } else m.abierto = 0.3;
    }
    e.choqueT = C.escAturde; e.vx = e.choqueX; e.vz = e.choqueZ; if (!e.suelo) e.vy = max(e.vy, 2);
    e.dash = 0; e.desl = false;
    if (e.choqueC <= 0) e.ev.push(['bloquea', i, m.x + m.fx * 0.55, m.y + 1.35, m.z + m.fz * 0.55]);
    e.choqueC = 0.25;                          // empujar sin parar es un solo golpe
  }

  // ---------- espada ----------
  function espada(e, en, dt) {
    const fx = -seno(e.giro), fz = -coseno(e.giro);
    if (e.tajo > 0) e.tajo -= dt;
    if (e.tajoB > 0) e.tajoB -= dt;
    if (en.tajo && !e.antTajo) e.tajoB = C.bufer; e.antTajo = en.tajo;
    if (e.cierra > 0) e.cierra -= dt;
    if (e.tajoP < 9) {
      const antes = e.tajoP; e.tajoP += dt;
      if (antes < C.desvT && e.tajoP >= C.desvT && !e.tajoDio) e.cierra = C.cierra;
    }
    if (e.vuelo >= 0) return;
    if (e.tajoB > 0 && e.tajo <= 0.12 && e.estoca <= 0) {   // el clic vuela al que está abierto, si no hay nadie a mano
      const i = busca(e, fx, fz, e.y + e.h * 0.85);
      if (i >= 0 && largo(e.malos[i].x - e.x, 0, e.malos[i].z - e.z) > C.alcance - 0.4) { e.tajoB = 0; e.tajo = 0; vuela(e, i); return; }
    }
    if (e.tajoB > 0 && e.tajo <= 0 && e.estoca <= 0) { e.tajoB = 0; e.tajo = C.tajoT; e.tajoP = 0; e.tajoDio = false; e.limpio = e.cierra <= 0; e.tajoN++; e.ev.push(['tajo', e.tajoN]); }
    const ojo = e.y + e.h * 0.85;
    if (e.tajoP < C.tajoVe * (suave(e) ? 1.5 : 1)) for (let i = 0; i < e.malos.length; i++) {
      const m = e.malos[i]; if (!m.vivo) continue;
      const X = m.x - e.x, Z = m.z - e.z, Y = m.y + cuerpo(m)[0] - e.y - 1.1, d = largo(X, 0, Z);
      if (d > C.alcance || abs(Y) > C.alto || (d > 0.7 && (X * fx + Z * fz) / d < C.abre)) continue;
      if (tapado(e, e.x, ojo, e.z, m.x, m.y + cuerpo(m)[0], m.z)) continue;
      if (m.tipo === 'escudo' && !e.desl && e.y < m.y + C.escAlto && deFrente(m, -X, -Z, d)) {
        if (m.golpe !== e.tajoN) { m.golpe = e.tajoN; e.tajoDio = true; rebota(e, m, i, -X, -Z, d); }
        continue;
      }
      if (m.propio && m.golpe === e.tajoN) continue;
      if (m.tipo === 'vigia' && (m.golpe === e.tajoN || tapaVigia(e, m, i, -X, -Z, d))) continue;
      if (m.tipo === 'ronin' && (m.golpe === e.tajoN || tapaRonin(e, m, i, -X, -Z, d))) continue;   // el tajo que chocó no es el que remata
      corta(e, i, e.tajoN);
    }
    const justo = C.devT * (suave(e) ? 1.6 : 1), tarde = C.desvT * (suave(e) ? 1.4 : 1);
    if (e.cierra > 0 || e.tajoP >= tarde) return;
    for (const b of e.balas) {
      if (b.mia) continue;
      const X = b.x - e.x, Y = b.y - ojo, Z = b.z - e.z;
      if (largo(X, Y, Z) > C.devuelve || X * fx + Z * fz < -0.3) continue;
      b.mia = true; b.v = 0; e.tajoDio = true;
      if (e.tajoP >= justo) {                  // un poco antes de tiempo: se salva, pero la bala se pierde hacia arriba
        const k = e.tajoN % 2 ? 1 : -1; b.vx = (coseno(e.giro) * k + fx * 0.4) * 14; b.vz = (-seno(e.giro) * k + fz * 0.4) * 14; b.vy = 16; b.pierde = true;
        e.ev.push(['desvia', b.x, b.y, b.z]); continue;
      }
      /* Vuelve a quien disparó o, si ya cayó, hacia donde se mira. */
      const m = e.malos[b.de]; let x = fx, y = 0, z = fz;
      if (m.vivo) { x = m.x - b.x; y = m.y + 1.3 - b.y; z = m.z - b.z; const l = largo(x, y, z) || 1; x /= l; y /= l; z /= l; }
      b.vx = x * C.vuelve; b.vy = y * C.vuelve; b.vz = z * C.vuelve;
      e.ev.push(['devuelve', b.x, b.y, b.z]);
    }
  }

  // ---------- poder: Estocada ----------
  /* Un tirón largo que atraviesa a todos los que haya en línea. Si hay un rival
     cerca de la mira, apunta a él. */
  function poder(e, en, dt) {
    const pide = en.poder && !e.antPoder; e.antPoder = en.poder;
    if (pide && e.poder >= 1 && e.estoca <= 0) {
      const cp = coseno(e.alza); let x = -seno(e.giro) * cp, y = seno(e.alza), z = -coseno(e.giro) * cp, mejor = 0.93;
      const ox = x, oy = y, oz = z, ojo = e.y + 1.1;
      for (const m of e.malos) {
        if (!m.vivo) continue;
        const X = m.x - e.x, Y = m.y + cuerpo(m)[0] - ojo, Z = m.z - e.z, d = largo(X, Y, Z) || 1, c = (X * ox + Y * oy + Z * oz) / d;
        if (d < C.estocadaMira && c > mejor && !tapado(e, e.x, ojo, e.z, m.x, m.y + cuerpo(m)[0], m.z)) { mejor = c; x = X / d; y = Y / d; z = Z / d; }
      }
      if (e.suelo && y < 0) { const l = largo(x, 0, z) || 1; x /= l; z /= l; y = 0; }
      e.poder = 0; e.lento = 0; e.muro = 0; e.trepa = 0; e.desl = false;
      e.dx = x; e.dy = y; e.dz = z; e.dash = e.estoca = C.estocadaT; e.dashV = C.estocadaV;
      e.ev.push(['poder', 'estocada']);
    }
    if (e.estoca <= 0) return;
    e.estoca -= dt; if (e.dash <= 0) e.estoca = 0;   // un muro o un salto la terminan
    for (let i = 0; i < e.malos.length; i++) {
      const m = e.malos[i];
      if (m.vivo && largo(m.x - e.x, 0, m.z - e.z) < C.estocadaR && abs(m.y + cuerpo(m)[0] - e.y - 0.9) < 1.7) corta(e, i, ESTOCADA);
    }
  }

  // ---------- rivales ----------
  /* Un ataque nuevo pide turno: así dos vigías no disparan en el mismo instante
     y nunca hay tres avisos a la vez. */
  const ATACA = { apunta: 1, golpe: 1, agazapa: 1, salta: 1, avisa: 1, ataca: 1 };
  function turno(e, m) {
    if (e.turno > 0) return false;
    let n = 0;
    for (const q of e.malos) if (q !== m && q.vivo && (q.ataca || ATACA[q.estado])) { if (q.tipo === 'ronin') return false; n++; }   // un duelo es de a dos: los demás esperan
    if (n >= (e.aLaVez || C.aLaVez)) return false;   // `aLaVez`: «Sin fin» lo sube muy lejos
    e.turno = C.turno; return true;
  }
  const hiere = (e, i, con) => { e.herida = con; e.culpable = i; };
  /* El cuerpo de un rival no se atraviesa: quita la velocidad que va hacia él. */
  function topa(e, X, Z, d) {
    const l = d || 1, v = (e.vx * X + e.vz * Z) / l; if (v < 0) { e.vx -= X / l * (v - 2); e.vz -= Z / l * (v - 2); }
  }

  function vigia(e, m, i, dt, X, Y, Z, d) {
    const l = d || 1, alLado = Y > -1.6 && Y < 1.7;
    if (m.abierto > 0) { aturde(e, m, dt); if (alLado && d < 1 && e.dash <= 0 && !e.desl) topa(e, X, Z, d); return; }
    gira(m, X / l, Z / l, 7 * dt);
    /* De cerca se cubre y avanza: de frente y a pie, el corte rebota y no se pasa. */
    m.guarda = m.mira && !m.novato && alLado && d < C.guaR && !(m.t < 0 && m.vendido);
    if (m.guarda && d < C.guaTope && Y < C.guaAlto && e.dash <= 0 && !e.desl && (m.fx * X + m.fz * Z) / l > 0.6) { const v = (e.vx * X + e.vz * Z) / l; if (v < 0) { e.vx -= X / l * v; e.vz -= Z / l * v; } }
    if (m.guarda && m.t >= 0 && m.estado !== 'golpe' && d > 2.2) { m.vx = X / l * C.guaV; m.vz = Z / l * C.guaV; anda(e, m, dt); }
    if (alLado && d < C.choca && e.dash <= 0 && !e.desl) topa(e, X, Z, d);
    // de cerca no dispara: da un culatazo
    if (m.estado === 'golpe') {
      const T = avisaCul(e); m.t += dt; m.ap = min(1, m.t / T);
      if (m.t > T - C.culPaso && d > 1.7) { m.vx = X / l * 9; m.vz = Z / l * 9; anda(e, m, dt); }
      if (m.t >= T) {
        const mira = (X * seno(e.giro) + Z * coseno(e.giro)) / l > 0;
        if (d < C.culPega && alLado && e.dash <= 0 && !e.desl && e.vx * X / l + e.vz * Z / l < 6) {
          if (e.tajoP < C.ronCruza * (suave(e) ? 1.6 : 1) && e.limpio && mira) { cruza(e, m, i, X, Z, d); return; }
          hiere(e, i, 'culatazo');
        }
        m.estado = 'recarga'; m.t = -C.culDescansa; m.vendido = true; m.ap = 0; e.ev.push(['golpea', i]);
      }
      return;
    }
    if (m.mira && alLado && d < C.culRango && m.t >= 0 && turno(e, m)) { m.estado = 'golpe'; m.t = 0; e.ev.push(['avisa', i, 'culatazo']); return; }
    const v = largo(e.vx, 0, e.vz);
    /* No dispara por la espalda a quien ya pasó corriendo. */
    m.ve = m.mira && d < m.alcance && d > C.cerca && abs(Y) < 9 && (v < 4 || (e.vx * X + e.vz * Z) / (v * l) < 0.35);
    const calma = m.calma || 1, T = C.apunta * (suave(e) ? 1.4 : 1) * calma;   // `calma`: los niveles que enseñan y los primeros tramos de «Sin fin»
    if (m.t < 0) {                             // recién disparó: se corre a un lado mientras recarga
      m.t = min(0, m.t + dt); m.estado = 'recarga';
      m.vx = -Z / l * m.lado * C.ladoV; m.vz = X / l * m.lado * C.ladoV; anda(e, m, dt); return;
    }
    if (m.t === 0) { m.estado = 'quieto'; if (!m.ve || !turno(e, m)) return; m.estado = 'apunta'; m.t = dt; e.ev.push(['avisa', i, 'vigia']); }
    if (!m.ve) { m.t = max(0, m.t - dt * 3); m.ap = m.t / T; return; }
    const antes = m.t; m.t += dt; m.ap = min(1, m.t / T);
    if (antes < T - C.gatillo && m.t >= T - C.gatillo) e.ev.push(['gatillo', i]);
    if (m.t < T) return;
    m.t = -C.recarga; m.vendido = false; m.ap = 0; m.estado = 'recarga'; m.lado = -m.lado;
    /* Apunta un poco adelante de quien corre, sin llegar a adivinar. */
    const V = C.bala * (suave(e) ? 0.75 : 1) / (calma > 1 ? 1 + (calma - 1) * 0.5 : 1), t = suave(e) ? 0 : d / V * C.adelanta, y = m.y + 1.35, x0 = m.x + X / l * 0.8, z0 = m.z + Z / l * 0.8;
    const x = e.x + e.vx * t - x0, yy = e.y + min(1.15, e.h * 0.66) - y, z = e.z + e.vz * t - z0, L = largo(x, yy, z) || 1;
    e.balas.push({ x: x0, y, z: z0, x0, y0: y, z0, vx: x / L * V, vy: yy / L * V, vz: z / L * V, v: 0, de: i, mia: false, fuera: false });
    e.ev.push(['dispara', i]);
  }

  const avisaCul = e => C.culAvisa * (suave(e) ? 1.6 : 1);
  function aturde(e, m, dt) { m.abierto -= dt; m.ap = 0; m.estado = 'abierto'; m.t = 0; m.guarda = false; frena(m, 5, dt); anda(e, m, dt); }
  function tapaVigia(e, m, i, X, Z, d) {
    if (!m.guarda || e.desl || e.dash > 0 || e.y > m.y + C.guaAlto || (X * m.fx + Z * m.fz) / (d || 1) < C.guaFrente) return false;
    m.golpe = e.tajoN; e.tajoDio = true;
    if (e.limpio && m.estado === 'golpe' && avisaCul(e) - m.t < C.culBaja * (suave(e) ? 1.6 : 1)) { cruza(e, m, i, X, Z, d); return true; }
    detiene(e, m, i, X, Z, d);
    if (m.estado !== 'golpe') { m.estado = 'golpe'; m.t = 0; e.turno = C.turno; e.ev.push(['avisa', i, 'culatazo']); }   // y contesta
    return true;
  }
  /* El corte rebota en su arma: quien machaca queda un momento sin choque. */
  function detiene(e, m, i, X, Z, d) {
    if (!suave(e)) { e.cierra = C.ronCierra; e.limpio = false; }
    const l = d || 1, ux = X / l, uz = Z / l, v = -(e.vx * ux + e.vz * uz);
    if (v > 2) { e.choqueX = e.vx + ux * (v + 2.5); e.choqueZ = e.vz + uz * (v + 2.5); e.choqueT = 0.1; }
    e.ev.push(['para', i, m.x + ux * l * 0.5, m.y + 1.4, m.z + uz * l * 0.5]);
  }

  function escudo(e, m, i, dt, X, Y, Z, d) {
    const l = d || 1, alLado = Y > -1.6 && Y < C.escAlto, frente = deFrente(m, X, Z, d);
    m.ve = m.mira && d < C.lejos;
    if (m.abierto > 0) { m.abierto -= dt; m.ap = 0; m.estado = 'abierto'; m.t = 0; if (alLado && d < C.choca && e.dash <= 0 && !e.desl) topa(e, X, Z, d); return; }
    if (m.ve && m.estado !== 'golpe') gira(m, X / l, Z / l, C.escGira * (suave(e) ? 0.6 : 1) * dt);
    /* El escudo es sólido, salvo por debajo. */
    if (frente && alLado && !e.desl && e.estoca <= 0 && d < 0.95) rebota(e, m, i, X, Z, d);
    const T = C.escAvisa * (suave(e) ? 1.5 : 1);
    if (m.estado === 'golpe') {
      m.t += dt; m.ap = min(1, m.t / T);
      if (m.t >= T) {
        if (d < C.escPega && frente && alLado && !e.desl && e.dash <= 0) hiere(e, i, 'escudo');
        m.estado = 'recarga'; m.t = -C.escDescansa; m.ap = 0; e.ev.push(['golpea', i]);
      }
    } else if (m.t < 0) { m.t = min(0, m.t + dt); m.estado = 'recarga'; }
    else if (m.ve && d < C.escRango && frente && alLado && !e.desl && turno(e, m)) { m.estado = 'golpe'; m.t = 0; e.ev.push(['avisa', i, 'escudo']); }
    else m.estado = 'quieto';
  }

  function mastin(e, m, i, dt, X, Y, Z, d) {
    const l = d || 1, ux = X / l, uz = Z / l;
    if (m.abierto > 0) { aturde(e, m, dt); if (m.abierto <= 0) m.estado = 'corre'; return; }
    m.ve = m.mira && d < C.masVe && abs(Y) < 4;
    if (m.estado === 'quieto') { if (m.ve) { m.estado = 'corre'; e.ev.push(['despierta', i]); } return; }
    if (m.estado === 'corre') {
      gira(m, ux, uz, C.masGira * dt);
      const tope = m.ve ? C.masV * (suave(e) ? 0.75 : 1) : 0, v = largo(m.vx, 0, m.vz), q = v < tope ? min(tope, v + C.masAcel * dt) : max(tope, v - C.masAcel * dt);
      m.vx = m.fx * q; m.vz = m.fz * q; anda(e, m, dt);
      if (m.ve && d < C.masSalta && abs(Y) < 1.8 && m.fx * ux + m.fz * uz > 0.85 && turno(e, m)) { m.estado = 'agazapa'; m.t = 0; e.ev.push(['avisa', i, 'mastin']); }
      return;
    }
    if (m.estado === 'agazapa') {
      const T = C.masAvisa * (suave(e) ? 1.6 : 1);
      gira(m, ux, uz, C.masGira * 1.6 * dt); m.vx -= m.vx * min(1, 9 * dt); m.vz -= m.vz * min(1, 9 * dt); anda(e, m, dt);
      m.t += dt; m.ap = min(1, m.t / T); if (m.t < T) return;
      /* Cae donde vas a estar, no donde estás. */
      const t = max(0.28, min(0.5, d / 16)), x = X + e.vx * t * 0.7, z = Z + e.vz * t * 0.7, L = largo(x, 0, z) || 1, V = min(C.masVmax, L / t);
      m.vx = x / L * V; m.vz = z / L * V; m.fx = x / L; m.fz = z / L; m.giro = hacia(m.fx, m.fz);
      m.vy = max(3, min(8.5, (Y + 0.35) / t + C.masG * t * 0.5));
      m.estado = 'salta'; m.ap = 0; m.t = 0; e.ev.push(['salta', i]); return;
    }
    if (m.estado === 'salta') {
      m.t += dt; m.vy -= C.masG * dt;
      const x = m.x + m.vx * dt, z = m.z + m.vz * dt;
      if (choca(e, x, m.y, z, 0.35)) m.vx = m.vz = 0; else { m.x = x; m.z = z; }
      const y = m.y + m.vy * dt, p = m.vy < 0 ? pisoEn(e, m.x, m.z, m.y, m.y - y + 0.001, 0) : null;
      if (p !== null && y <= p) { m.y = p; m.vy = 0; m.estado = 'recupera'; m.t = 0; } else m.y = y;
      if (m.y < m.y0 - 14) { m.vivo = false; m.ve = false; e.ev.push(['despena', i]); return; }
      /* Contra el punto más cercano del cuerpo; deslizándose pasa por encima. */
      const cy = m.y + 0.45, py = max(e.y + 0.25, min(e.y + e.h - 0.25, cy));
      if (e.dash <= 0 && largo(e.x - m.x, py - cy, e.z - m.z) < C.masToca) hiere(e, i, 'mastin');
      return;
    }
    // recupera: patina y se da vuelta
    m.t += dt; m.vx -= m.vx * min(1, 5 * dt); m.vz -= m.vz * min(1, 5 * dt); anda(e, m, dt);
    if (m.t > 0.25) gira(m, ux, uz, C.masGira * dt);
    if (m.t > C.masDescansa) { m.estado = 'corre'; m.t = 0; }
  }
  // ---------- ronin ----------
  /* Las espadas chocan: quien juega cortó justo cuando él atacaba. Con `duelo`
     de 2, vuelve a atacar enseguida por el otro lado antes de quedar abierto. */
  function cruza(e, m, i, X, Z, d) {
    const l = d || 1, ux = X / l, uz = Z / l; m.quedan--; m.golpe = e.tajoN; m.ap = 0; m.t = 0;
    e.tajoDio = true; e.cierra = 0; e.congela = C.congelaCruza; e.tajo = min(e.tajo, 0.1); recarga(e);
    const v = -(e.vx * ux + e.vz * uz); if (v > 0) { e.vx += ux * v * 0.7; e.vz += uz * v * 0.7; }   // el choque frena, no detiene
    const f = max(-4, min(m.quedan > 0 ? 2.5 : 4.5, (2.5 - l) * 5)); m.vx = -ux * f; m.vz = -uz * f;
    // retrocede, pero nunca más allá de donde alcanza el remate
    e.ev.push(['cruza', i, m.x + ux * l * 0.5, m.y + 1.4, m.z + uz * l * 0.5, max(0, m.quedan)]);
    if (m.quedan > 0) { m.estado = 'avisa'; m.otra = true; m.lado = -m.lado; e.ev.push(['avisa', i, 'ronin']); } else { m.estado = 'abierto'; m.abierto = C.ronAbre * (suave(e) ? 1.4 : 1); }
  }
  const avisaRonin = (e, m) => (m.otra ? C.ronOtra : C.ronAvisa) * (suave(e) ? 1.5 : 1);
  const enGuardia = m => m.estado === 'acecha' || m.estado === 'avisa' || m.estado === 'ataca';
  /* ¿Tapa este corte? Solo de frente y en guardia. Si ya está soltando su
     ataque, no lo tapa: chocan. Machacar cierra el choque un momento. */
  function tapaRonin(e, m, i, X, Z, d) {
    if (!enGuardia(m) || (X * m.fx + Z * m.fz) / (d || 1) < C.ronFrente || e.y > m.y + C.ronAlto) return false;
    m.golpe = e.tajoN; e.tajoDio = true;
    if (e.limpio && (m.estado === 'ataca' || m.estado === 'avisa' && avisaRonin(e, m) - m.t < C.ronBaja * (suave(e) ? 2 : 1))) { cruza(e, m, i, X, Z, d); return true; }
    detiene(e, m, i, X, Z, d);
    if (m.estado === 'acecha' && turno(e, m)) { m.estado = 'avisa'; m.otra = false; m.t = 0; m.lado = -m.lado; e.ev.push(['avisa', i, 'ronin']); }
    return true;
  }
  function frena(m, k, dt) { m.vx -= m.vx * min(1, k * dt); m.vz -= m.vz * min(1, k * dt); }
  function ronin(e, m, i, dt, X, Y, Z, d) {
    const l = d || 1, ux = X / l, uz = Z / l, alLado = Y > -1.4 && Y < C.ronAlto, da = m.fx * ux + m.fz * uz;
    m.ve = m.mira && d < C.ronVe && abs(Y) < 5;
    /* Sus espadas se interponen: de frente y en guardia no se pasa corriendo
       por encima; por el lado, con impulso, saltando o deslizándose, sí. */
    if (alLado && e.dash <= 0 && !e.desl) {
      const v = e.vx * ux + e.vz * uz;
      if (d < C.choca + 0.1) topa(e, X, Z, d); else if (d < C.ronTope && enGuardia(m) && da > 0.6 && v < 0) { e.vx -= ux * v; e.vz -= uz * v; }
    }
    if (m.abierto > 0) {
      m.abierto -= dt; m.estado = 'abierto'; m.ap = 0; frena(m, 5, dt); anda(e, m, dt);
      if (m.abierto <= 0) { m.estado = 'acecha'; m.quedan = suave(e) ? 1 : m.duelo; } return;
    }
    if (m.estado === 'quieto') { if (m.ve && d < m.alcance) { m.estado = 'acecha'; e.ev.push(['despierta', i]); } return; }
    if (m.estado === 'acecha') {
      const T = C.ronAvisa * (suave(e) ? 1.5 : 1), viene = max(0, -(e.vx * ux + e.vz * uz)), R = C.ronCerca + C.ronLanza * 0.6 + viene * T;
      m.ap = 0; if (!m.ve) { frena(m, 6, dt); anda(e, m, dt); return; }
      gira(m, ux, uz, C.ronGira * dt);
      /* Trota para acercarse y, a distancia de duelo, avanza en guardia. */
      const meta = d < 2 ? -1.2 : da < 0.5 ? 0 : d > R + 2 ? C.ronV * (suave(e) ? 0.75 : 1) : C.ronPaso, q = m.vx * m.fx + m.vz * m.fz, v = q < meta ? min(meta, q + C.ronAcel * dt) : max(meta, q - C.ronAcel * dt);
      m.vx = m.fx * v; m.vz = m.fz * v; anda(e, m, dt);
      /* Si vienes por el aire espera a que pises: el aviso se lee con los pies en el suelo. */
      if (alLado && d < R && (e.suelo || d < 3) && da > 0.75 && turno(e, m)) { m.estado = 'avisa'; m.otra = false; m.t = 0; m.lado = -m.lado; if (m.quedan <= 0 || suave(e)) m.quedan = suave(e) ? 1 : m.duelo; e.ev.push(['avisa', i, 'ronin']); }
      return;
    }
    if (m.estado === 'avisa') {
      const T = avisaRonin(e, m); gira(m, ux, uz, C.ronGira * dt); frena(m, 7, dt); anda(e, m, dt);
      m.t += dt; m.ap = min(1, m.t / T);
      if (!m.ve || d > 13) { m.estado = 'acecha'; m.ap = 0; return; }
      if (m.t < T) return;
      /* Se lanza hasta quedar a un paso de donde va a estar quien juega. */
      const x = X + e.vx * C.ronTajo * 0.8, z = Z + e.vz * C.ronTajo * 0.8, L = largo(x, 0, z) || 1, v = max(0, min(C.ronLanza, L - 1.9)) / C.ronTajo;
      m.vx = x / L * v; m.vz = z / L * v; m.estado = 'ataca'; m.t = 0; e.ev.push(['arremete', i]); return;
    }
    if (m.estado === 'ataca') {
      gira(m, ux, uz, 3 * dt); anda(e, m, dt); m.t += dt; if (m.t < C.ronTajo) return;
      m.vx *= 0.3; m.vz *= 0.3; m.ap = 0; m.t = 0; m.otra = false;
      /* A quien ya pasó corriendo por su lado no lo alcanza por la espalda. */
      if (alLado && d < C.ronPega && da > 0.3 && e.vx * ux + e.vz * uz < 6 && !e.desl && e.dash <= 0) {
        const mira = (X * seno(e.giro) + Z * coseno(e.giro)) / l > 0;
        if (e.tajoP < C.ronCruza * (suave(e) ? 1.6 : 1) && e.limpio && mira) { cruza(e, m, i, X, Z, d); return; }
        hiere(e, i, 'ronin');
      }
      m.estado = 'recupera'; e.ev.push(['golpea', i]); return;
    }
    // recupera: el tajo pasó de largo y queda vendido
    m.t += dt; frena(m, 6, dt); anda(e, m, dt); if (m.t > 0.35) gira(m, ux, uz, C.ronGira * 0.5 * dt);
    if (m.t > C.ronDescansa * (suave(e) ? 1.4 : 1)) { m.estado = 'acecha'; m.t = 0; }
  }
  /* Camina por su plataforma: se detiene en el borde y contra las cosas. */
  function anda(e, m, dt) {
    const x = m.x + m.vx * dt, z = m.z + m.vz * dt;
    const pasa = (a, b) => !choca(e, a, m.y, b, 0.4) && pisoEn(e, a, b, m.y, 0.1, 0) !== null;
    if (pasa(x, z)) { m.x = x; m.z = z; } else if (pasa(x, m.z)) { m.x = x; m.vz = 0; } else if (pasa(m.x, z)) { m.z = z; m.vx = 0; } else m.vx = m.vz = 0;
  }

  const HACE = { vigia, escudo, mastin, ronin };
  function rivales(e, dt) {
    if (e.choqueC > 0) e.choqueC -= dt;
    if (e.choqueT > 0) { e.choqueT -= dt; e.vx = e.choqueX; e.vz = e.choqueZ; } // el rebote manda sobre las teclas
    if (e.turno > 0) e.turno -= dt;
    for (let i = 0; i < e.malos.length; i++) {
      const m = e.malos[i]; if (!m.vivo) continue;
      const X = e.x - m.x, Y = e.y - m.y, Z = e.z - m.z, d = largo(X, 0, Z);
      if (d > 45) { m.ve = m.mira = false; m.ap = 0; continue; }
      // La línea de vista es lo caro: se mira cada diez pasos, por turnos.
      if ((e.pasos + i * 3) % 10 === 0) m.mira = !tapado(e, m.x, m.y + 1.35, m.z, e.x, e.y + e.h * 0.8, e.z);
      if (m.lanzado) { lanzado(e, m, i, dt); continue; }
      if (m.tapaT > 0) m.tapaT -= dt;
      if (m.propio) m.propio.hace(e, m, i, dt, X, Y, Z, d, UTIL); else (HACE[m.tipo] || vigia)(e, m, i, dt, X, Y, Z, d);
    }
  }

  // ---------- balas ----------
  function balas(e, dt) {
    let sobra = false;
    for (const b of e.balas) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.v += dt;
      if (b.v > C.balaVida) b.fuera = true;
      else for (const q of e.cajas) if (b.x > q[0] && b.x < q[3] && b.y > q[1] && b.y < q[4] && b.z > q[2] && b.z < q[5]) { e.ev.push(['chispa', b.x, b.y, b.z]); b.fuera = true; break; }
      if (!b.fuera && b.pierde) { if (b.v > 0.6) b.fuera = true; } else if (!b.fuera && b.mia) {
        for (let i = 0; i < e.malos.length && !b.fuera; i++) {
          const m = e.malos[i]; if (!m.vivo) continue;
          const [h, r] = cuerpo(m), X = b.x - m.x, Z = b.z - m.z; if (largo(X, 0, Z) > r || abs(b.y - m.y - h) > h) continue;
          b.fuera = true;
          if ((m.tipo === 'escudo' || m.tipo === 'ronin' && enGuardia(m)) && -(b.vx * m.fx + b.vz * m.fz) > 0) { m.abierto = C.escAbre; e.ev.push(['abre', i, b.x, b.y, b.z]); } else corta(e, i, BALA);
        }
      } else if (!b.fuera && e.dash <= 0 && largo(b.x - e.x, 0, b.z - e.z) < 0.34 && b.y > e.y && b.y < e.y + e.h) { hiere(e, b.de, 'bala'); e.tiro = [b.x0, b.y0, b.z0]; b.fuera = true; }
      sobra = sobra || b.fuera;
    }
    if (sobra) e.balas = e.balas.filter(b => !b.fuera);
  }

  /* Para otras armas. (X, Z) van del rival a quien juega: ¿tapa ahora lo que le
     llega de frente?, ¿está en el instante en que su golpe se puede chocar? */
  const tapaFrente = (e, m, X, Z, d) => m.abierto <= 0 && (m.tipo === 'escudo' ? deFrente(m, X, Z, d) : (m.tipo === 'ronin' ? enGuardia(m) : m.tipo === 'vigia' && !!m.guarda) && (X * m.fx + Z * m.fz) / (d || 1) > C.guaFrente);
  const dorado = (e, m) => m.estado === 'ataca' || m.estado === 'avisa' && avisaRonin(e, m) - m.t < 0.22 * (suave(e) ? 1.5 : 1) || m.tipo === 'vigia' && m.estado === 'golpe' && avisaCul(e) - m.t < 0.22 * (suave(e) ? 1.5 : 1);
  /* El arma la dice el trazado (`arma`): la pistola vive en motor-disparo.js y
     usa estas piezas comunes. */
  const COMUN = { C, corta, tapado, cuerpo, deFrente, enGuardia, suave, rompe, vuela, busca, tapaFrente, dorado };
  /* Todo lo anterior más lo que mueve a un rival: para las zonas. */
  const UTIL = { ...COMUN, seno, coseno, largo, recarga, gira, hacia, anda, frena, aturde, turno, hiere, topa, pisoEn, choca, descoloca, nace, vigia };
  Object.assign(UTIL, { corta, tapado, rompe });
  function combate(e, en, dt) {
    if (e.arma === 'katana') poder(e, en, dt); vuelo(e, dt); contacto(e, dt);
    if (e.arma === 'pistola') disparo.arma(e, en, dt, COMUN); else if (e.arma === 'martillo') martillo.arma(e, en, dt, COMUN); else espada(e, en, dt);
    rivales(e, dt); balas(e, dt);
  }
  /* Cambió el arma en plena carrera («Sin fin»): la nueva parte de cero. */
  function toma(e) {
    e.tajo = e.tajoV = e.tajoB = e.estoca = e.cierra = 0; e.vuelo = -1; e.tajoP = 9; e.limpio = true; e.antTajo = e.antPoder = true;
    martillo.limpio(e); if (e.arma === 'pistola') { disparo.limpio(e); e.antTiro = e.antRafaga = true; }
  }
  return { C, inicia, combate, guarda, revive, toma, nace, muda: disparo.muda, UTIL };
});
