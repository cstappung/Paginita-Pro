/* Motor de FILO: La Penumbra, la zona de «Sin fin» de los 15.000 a los 20.000 m.
   Un barrio sin luz. Aquí se aprende a decidir CUÁNDO alumbrar:
   - La Sombra es humo mientras está a oscuras: la hoja la atraviesa. La luz la
     vuelve de carne y la encandila; ahí se corta.
   - El Búho solo ve lo que está alumbrado. A oscuras se le pasa por el lado.
   - El Farsante es uno solo a oscuras; con luz se parte en tres. Solo el de
     verdad hace sombra en el piso.
   Así la misma luz que mata a uno despierta a los otros dos.

   De dónde sale la luz, sin ningún botón nuevo:
   - los faroles (`faroles` del tramo): fijos. La Sombra no entra en ellos;
   - el destello: el impulso, el choque de espadas, el disparo y el martillazo
     alumbran un momento alrededor de quien juega;
   - el foco del Búho: también vuelve de carne a las sombras que barre;
   - el tablero: de un golpe enciende toda la cuadra y hace retroceder al Apagón.
   Puro y repetible, con las mismas prohibiciones que motor.js. Contrato: ZONAS.md.
   Todo lo suyo vive en `e.pen`. `U` trae las piezas comunes de motor-combate.js. */
(function (raiz, f) {
  if (typeof module === 'object' && module.exports) module.exports = f(require('../motor-movimiento.js'), require('../motor-combate.js').UTIL);
  else raiz.FiloPenumbra = f(raiz.FiloMovimiento, raiz.FiloCombate.UTIL);
})(typeof self !== 'undefined' ? self : this, function (mov, U) {
  'use strict';
  const { seno, coseno } = mov;
  const P = {
    // destello: [radio, segundos] según qué lo hizo
    alImpulso: [7.5, 0.7], alChoque: [6, 0.45], alTiro: [7, 0.3], alMazo: [6.5, 0.6], alPoder: [12, 1.1],
    // sombra
    sVe: 26, sV: 11, sAcel: 34, sGira: 7, sSalta: 6, sAvisa: 0.52, sG: 20, sVmax: 17, sToca: 0.62, sDescansa: 0.65, sCiega: 1.5, sMargen: 0.7, sOtra: 0.9,
    // búho
    bVe: 32, bFoco: 27, bAbre: 0.982, bBarre: 0.16, bAmplio: 620, bGira: 4.6, bApunta: 0.85, bGatillo: 0.25, bBala: 30, bRecarga: 0.75, bFijo: 1.1, bCerca: 5.5, bRango: 3, bAvisa: 0.66, bPega: 2.1, bDescansa: 0.9, bBaja: 0.28,
    // farsante
    fVe: 24, fV: 7.2, fAcel: 26, fRonda: 4.6, fAvisa: 0.58, fTajo: 0.17, fLanza: 4.2, fPega: 2.5, fDescansa: 0.85, fEsquiva: 2.5, fOtra: 1.3, fLado: 2.9, fParte: 0.32, fJunta: 0.7, fVendido: 0.3,
    // tablero
    tabla: 2.7, empuja: 26, ciegaTablero: 2.2,
  };
  const round = Math.round, abs = Math.abs, min = Math.min, max = Math.max, largo = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
  // ---------- la luz ----------
  /* des, desT, desR: lo que queda del destello, lo que duraba y su radio. tu: te ven.
     prendidos: tramos (por su número) con la cuadra ya encendida. */
  function inicia(e) { e.pen = { faroles: [], tableros: [], prendidos: {}, des: 0, desR: 0, desT: 1, tu: false, tuT: 0, azar: 7 + (e.inf ? e.inf.semilla : 1) % 1000003 }; }
  const sale = e => { e.pen = null; };
  /* Uno más desde el cuarto tramo y nunca más de siete: si se acaban los cuerpos de la zona entran vigías, que aquí no pintan nada. */
  const quiere = (e, p, n) => min(n + (p.zn > 2 ? 1 : 0), e.arma === 'pistola' ? 4 : 7);
  function pone(e, p, t) {
    const d = t.datos || {}, q = e.pen;
    for (const l of d.farol || []) q.faroles.push({ x: p.x + l.x, y: p.y + l.y, z: p.z + l.z, r: l.r, n: p.n, k: p.k, fila: l.fila });
    for (const l of d.tablero || []) q.tableros.push({ x: p.x + l.x, y: p.y + l.y, z: p.z + l.z, n: p.n, lado: l.x > 0 ? 1 : -1 });
  }
  function quita(e, p) { const q = e.pen; q.faroles = q.faroles.filter(l => l.n !== p.n); q.tableros = q.tableros.filter(l => l.n !== p.n); delete q.prendidos[p.n]; }
  const prendido = (e, l) => !l.fila || !!e.pen.prendidos[l.n];
  /* ¿Hay un farol encendido alumbrando (x, y, z)? `m` agranda la mancha. */
  function farol(e, x, y, z, m) {
    for (const l of e.pen.faroles) {
      if (!prendido(e, l) || y < l.y - 1.2 || y > l.y + 4 || e.inf && l.z > e.inf.sombra) continue;
      const X = x - l.x, Z = z - l.z, r = l.r + (m || 0); if (X * X + Z * Z < r * r) return true;
    }
    return false;
  }
  const destello = (e, x, y, z) => e.pen.des > 0 && largo(x - e.x, (y - e.y) * 0.6, z - e.z) < e.pen.desR;
  function foco(e, x, y, z, salvo) {
    for (const m of e.malos) {
      if (m.tipo !== 'buho' || !m.vivo || m === salvo || m.abierto > 0) continue;
      const X = x - m.x, Z = z - m.z, d = largo(X, 0, Z); if (d > P.bFoco || d < 0.5 || abs(y - m.y) > 6) continue;
      if ((X * m.fx + Z * m.fz) / d > P.bAbre) return true;
    }
    return false;
  }
  const alumbra = (e, x, y, z, salvo) => destello(e, x, y, z) || farol(e, x, y, z) || foco(e, x, y, z, salvo);
  function brilla(e, q) { const p = e.pen; if (p.des > 0 && p.desR > q[0] && p.des > q[1]) return; p.des = q[1]; p.desT = q[1]; p.desR = q[0]; e.ev.push(['destello', q[0], q[1]]); }

  const LUZ = { impulso: P.alImpulso, cruza: P.alChoque, para: P.alChoque, devuelve: P.alChoque, tiro: P.alTiro, martillazo: P.alMazo, terremoto: P.alPoder, poder: P.alPoder };
  /* Si te ven: lo sabe antes de que nadie se mueva. */
  function antes(e, en, dt) {
    const p = e.pen; if (p.des > 0) p.des -= dt;
    const era = p.tu; p.tu = p.des > 0 || farol(e, e.x, e.y, e.z) || foco(e, e.x, e.y, e.z); p.tuT = p.tu === era ? p.tuT + dt : 0;
  }
  /* Lo que alumbró este paso, los tableros y los cortes a las copias. */
  function despues(e) {
    for (let i = 0, n = e.ev.length; i < n; i++) { const q = LUZ[e.ev[i][0]]; if (q) brilla(e, q); }
    tableros(e, U); copias(e, U);
  }
  function revive(e) { e.pen.des = 0; e.pen.tu = false; e.pen.tuT = 0; }
  function tableros(e, u) {
    const p = e.pen, golpe = e.arma !== 'pistola' && e.tajoP < 0.32 && e.tajo > 0 || e.estoca > 0 || e.maza === 3;
    for (const t of p.tableros) {
      if (p.prendidos[t.n]) continue; const X = t.x - e.x, Z = t.z - e.z, Y = t.y - e.y, d = largo(X, 0, Z);
      let si = golpe && d < P.tabla && abs(Y) < 2.6;
      if (!si && e.arma === 'pistola' && e.traza && e.ev.some(q => q[0] === 'tiro')) si = roza(e.traza, t.x, t.y, t.z) < 0.55;
      if (!si) continue;
      p.prendidos[t.n] = true; e.tajoDio = true; e.congela = max(e.congela, 6); if (e.inf) e.inf.sombra += P.empuja;
      e.ev.push(['tablero', t.n, t.x, t.y, t.z]);
      for (let i = 0; i < e.malos.length; i++) { const m = e.malos[i]; if (m.vivo && m.tipo === 'sombra' && farol(e, m.x, m.y, m.z)) encandila(e, m, i, P.ciegaTablero, u); }
    }
  }
  /* Distancia de un punto a la línea del tiro. */
  function roza(t, x, y, z) {
    const X = t[3] - t[0], Y = t[4] - t[1], Z = t[5] - t[2], L = X * X + Y * Y + Z * Z || 1, k = max(0, min(1, ((x - t[0]) * X + (y - t[1]) * Y + (z - t[2]) * Z) / L));
    return largo(t[0] + X * k - x, t[1] + Y * k - y, t[2] + Z * k - z);
  }

  // ---------- quién se deja tocar ----------
  /* Los tres contestan a `tapa` (ZONAS.md): true = ese golpe no lo mata. */
  const FUERTE = { explota: 1, maza: 1, estocada: 1, vuelo: 1, bala: 1 };        // esto no se esquiva ni se para
  function atraviesa(e, m, i, como) {
    if (m.abierto > 0 || m.luz) return false;
    // en pleno salto se la puede parar: las hojas chocan, saltan chispas y esa luz la deja de carne
    if (m.estado === 'salta' && como === 'tajo' && e.limpio) {
      const X = e.x - m.x, Z = e.z - m.z, d = largo(X, 0, Z) || 1; m.tapaT = 0.2; e.tajoDio = true; e.congela = U.C.congelaCruza; m.vx = -X / d * 3; m.vz = -Z / d * 3; m.vy = min(m.vy, 0);
      encandila(e, m, i, P.sCiega, U); e.ev.push(['cruza', i, m.x + X * 0.5, m.y + 1, m.z + Z * 0.5, 0]); return true;
    }
    if (como !== 'cadena' && como !== 'cuerpo') { if (m.tapaT <= 0) e.ev.push(['atraviesa', i, m.x, m.y + 1, m.z]); m.tapaT = 0.2; }   // con `tapaT` no suena a metal: pasó por humo
    return true;
  }
  /* Choca las hojas en el momento justo: lo deja abierto. */
  function cruza(e, m, i, X, Z, d) {
    const ux = X / d, uz = Z / d, v = -(e.vx * ux + e.vz * uz), f = max(-4, min(4.5, (2.5 - d) * 5));
    m.golpe = e.tajoN; m.ap = 0; m.t = 0; m.vx = -ux * f; m.vz = -uz * f; m.estado = 'abierto'; m.abierto = U.C.ronAbre * (U.suave(e) ? 1.4 : 1);
    e.tajoDio = true; e.cierra = 0; e.congela = U.C.congelaCruza; e.tajo = min(e.tajo, 0.1); U.recarga(e); if (v > 0) { e.vx += ux * v * 0.7; e.vz += uz * v * 0.7; }
    e.ev.push(['cruza', i, m.x + ux * d * 0.5, m.y + 1.4, m.z + uz * d * 0.5, 0]);
  }
  function paraBuho(e, m, i, como) {
    if (como === 'cuerpo' || como === 'cadena' || FUERTE[como] || m.abierto > 0 || m.lanzado) return false;
    const X = e.x - m.x, Z = e.z - m.z, d = largo(X, 0, Z) || 1;
    if (!m.guarda || (X * m.fx + Z * m.fz) / d < 0.3 || e.desl || e.dash > 0 || e.y > m.y + 0.7) return false;
    if (como === 'tiro') { m.tapaT = 0.2; e.ev.push(['rebota', i, m.x + m.fx * 0.4, m.y + 1.5, m.z + m.fz * 0.4]); return true; }
    if (m.golpe === e.tajoN) return true;
    if (e.limpio && m.estado === 'golpe' && avisaB(e, U) - m.t < P.bBaja * (U.suave(e) ? 1.6 : 1)) { m.tapaT = 0.2; cruza(e, m, i, X, Z, d); return true; }
    if (!U.suave(e)) { e.cierra = U.C.ronCierra; e.limpio = false; }
    const v = -(e.vx * X + e.vz * Z) / d; if (v > 2) { e.choqueX = e.vx + X / d * (v + 2.5); e.choqueZ = e.vz + Z / d * (v + 2.5); e.choqueT = 0.1; }
    m.tapaT = 0.2; e.ev.push(['para', i, m.x + X * 0.5, m.y + 1.4, m.z + Z * 0.5]);
    if (m.estado !== 'golpe') { m.estado = 'golpe'; m.t = 0; e.ev.push(['avisa', i, 'buho']); }
    return true;
  }
  function esquivaF(e, m, i, como) {
    if (como === 'cuerpo' || como === 'cadena' || FUERTE[como] || m.abierto > 0 || m.lanzado) return false;
    const X = e.x - m.x, Z = e.z - m.z, d = largo(X, 0, Z) || 1;
    if (m.golpe === e.tajoN && como === 'tajo') return true;      // el tajo que esquivó no lo alcanza al otro lado
    if (m.estado === 'ataca' || m.estado === 'recupera' || m.estado === 'avisa' && m.t > P.fVendido * avisaF(e, U) || (X * m.fx + Z * m.fz) / d < 0.1 || m.esq > 0) return false;
    if (!U.suave(e)) e.cierra = 0.25; m.tapaT = 0.2; esquiva(e, m, i, X / d, Z / d, U); return true;
  }

  // ---------- la Sombra ----------
  function encandila(e, m, i, t, u) {
    if (m.abierto <= 0) e.ev.push(['encandila', i]);
    m.abierto = max(m.abierto, t * (u.suave(e) ? 1.4 : 1)); m.estado = 'abierto'; m.ap = 0; m.t = 0;
  }
  function sombra(e, m, i, dt, X, Y, Z, d, u) {
    const l = d || 1, ux = X / l, uz = Z / l; m.luz = alumbra(e, m.x, m.y + 0.9, m.z);
    m.ve = m.mira && d < P.sVe && abs(Y) < 5;
    if (m.luz && m.estado !== 'salta') { if (m.abierto <= 0) encandila(e, m, i, P.sCiega, u); m.abierto = max(m.abierto, 0.3); }
    if (m.abierto > 0) {
      m.abierto -= dt; m.ap = 0; m.estado = 'abierto'; m.t = 0; u.frena(m, 7, dt);
      const p = u.pisoEn(e, m.x, m.z, m.y, 20, 0); if (p === null || m.y > p + 0.02) { m.vy -= P.sG * dt; m.y += m.vy * dt; if (p !== null && m.y <= p) { m.y = p; m.vy = 0; } else if (m.y < m.y0 - 14) { m.vivo = m.ve = false; e.ev.push(['despena', i]); return; } } else u.anda(e, m, dt);
      if (m.abierto <= 0) { m.estado = 'acecha'; m.t = -P.sOtra; } return; }
    if (m.estado === 'quieto') { if (m.ve) { m.estado = 'acecha'; e.ev.push(['despierta', i]); } return; }
    if (m.estado === 'acecha') {
      if (m.t < 0) m.t = min(0, m.t + dt);
      u.gira(m, ux, uz, P.sGira * dt);
      const lejos = d > 2.4, tope = m.ve ? P.sV * (u.suave(e) ? 0.75 : 1) : 0; let x = lejos ? ux : -ux * 0.4, z = lejos ? uz : -uz * 0.4;
      // a la luz de un farol no entra: la rodea y espera al borde
      const a = 0.35;
      if (farol(e, m.x + x * a, m.y, m.z + z * a, P.sMargen)) { x = -uz * m.lado; z = ux * m.lado; if (farol(e, m.x + x * a, m.y, m.z + z * a, P.sMargen)) { x = -ux * 0.6; z = -uz * 0.6; } }
      const q = min(1, P.sAcel / P.sV * dt * 1.6); m.vx += (x * tope - m.vx) * q; m.vz += (z * tope - m.vz) * q; const x0 = m.x, z0 = m.z; u.anda(e, m, dt);
      if (abs(m.x - x0) + abs(m.z - z0) < 0.2 * dt && tope) m.lado = -m.lado;
      if (m.ve && m.t >= 0 && d < P.sSalta && abs(Y) < 1.8 && !farol(e, e.x, e.y, e.z) && u.turno(e, m)) { m.estado = 'agazapa'; m.t = 0; e.ev.push(['avisa', i, 'sombra']); }
      return;
    }
    if (m.estado === 'agazapa') {
      const T = P.sAvisa * (u.suave(e) ? 1.6 : 1); u.gira(m, ux, uz, P.sGira * 1.6 * dt); u.frena(m, 9, dt); u.anda(e, m, dt);
      m.t += dt; m.ap = min(1, m.t / T); if (m.t < T) return;
      const t = max(0.28, min(0.5, d / 16)), x = X + e.vx * t * 0.7, z = Z + e.vz * t * 0.7, L = largo(x, 0, z) || 1, V = min(P.sVmax, L / t);
      m.vx = x / L * V; m.vz = z / L * V; m.fx = x / L; m.fz = z / L; m.giro = U.hacia(m.fx, m.fz); m.vy = max(2.6, min(8, (Y + 0.3) / t + P.sG * t * 0.5));
      m.estado = 'salta'; m.ap = 0; m.t = 0; e.ev.push(['salta', i]); return;
    }
    if (m.estado === 'salta') {
      m.t += dt; m.vy -= P.sG * dt; const x = m.x + m.vx * dt, z = m.z + m.vz * dt;
      if (u.choca(e, x, m.y, z, 0.35)) m.vx = m.vz = 0; else { m.x = x; m.z = z; }
      const y = m.y + m.vy * dt, p = m.vy < 0 ? u.pisoEn(e, m.x, m.z, m.y, m.y - y + 0.001, 0) : null;
      if (p !== null && y <= p) { m.y = p; m.vy = 0; m.estado = 'recupera'; m.t = 0; } else m.y = y;
      if (m.y < m.y0 - 14) { m.vivo = m.ve = false; e.ev.push(['despena', i]); return; }
      // saltó hacia la luz: cae hecha de carne y sin fuerza
      if (m.luz) { m.vx *= 0.35; m.vz *= 0.35; if (p !== null && y <= p) encandila(e, m, i, P.sCiega, u); else m.abierto = 0; return; }
      const cy = m.y + 0.8, py = max(e.y + 0.25, min(e.y + e.h - 0.25, cy));
      if (e.dash <= 0 && largo(e.x - m.x, py - cy, e.z - m.z) < P.sToca) u.hiere(e, i, 'sombra');
      return;
    }
    m.t += dt; u.frena(m, 5, dt); u.anda(e, m, dt); if (m.t > 0.25) u.gira(m, ux, uz, P.sGira * dt); if (m.t > P.sDescansa) { m.estado = 'acecha'; m.t = 0; }
  }

  // ---------- el Búho ----------
  const avisaB = (e, u) => P.bAvisa * (u.suave(e) ? 1.6 : 1);
  function buho(e, m, i, dt, X, Y, Z, d, u) {
    const l = d || 1, ux = X / l, uz = Z / l, alLado = Y > -1.6 && Y < 1.7, da = m.fx * ux + m.fz * uz;
    if (m.abierto > 0) { m.abierto -= dt; m.ap = 0; m.estado = 'abierto'; m.t = 0; m.guarda = false; m.fijo = 0; u.frena(m, 5, dt); u.anda(e, m, dt); if (alLado && d < 1 && e.dash <= 0 && !e.desl) u.topa(e, X, Z, d); return; }
    if (alLado && d < 0.62 && e.dash <= 0 && !e.desl) u.topa(e, X, Z, d);
    /* Solo ve lo alumbrado. Si te apagas, sigue mirando un momento donde estabas. */
    const ve = m.mira && d < P.bVe && abs(Y) < 9 && e.pen.tu; m.ve = ve;
    if (ve) { if (m.fijo <= 0) e.ev.push(['despierta', i]); m.fijo = P.bFijo; m.vx0 = ux; m.vz0 = uz; } else if (m.fijo > 0) m.fijo -= dt;
    if (m.estado !== 'golpe') m.guarda = ve && !m.novato && alLado && d < P.bCerca && da > 0.6;
    if (m.estado === 'golpe') {
      const T = avisaB(e, u); u.gira(m, ux, uz, 5 * dt); m.t += dt; m.ap = min(1, m.t / T);
      if (m.t > T - 0.14 && d > 1.7) { m.vx = ux * 9; m.vz = uz * 9; u.anda(e, m, dt); }
      if (m.t < T) return;
      if (d < P.bPega && alLado && da > 0.3 && e.dash <= 0 && !e.desl && e.vx * ux + e.vz * uz < 6) {
        const mira = (X * seno(e.giro) + Z * coseno(e.giro)) / l > 0;
        if (e.tajoP < 0.28 * (u.suave(e) ? 1.6 : 1) && e.limpio && mira && e.arma === 'katana') { cruza(e, m, i, X, Z, l); return; }
        u.hiere(e, i, 'buho');
      }
      m.estado = 'recarga'; m.t = -P.bDescansa; m.ap = 0; m.guarda = false; m.vx = m.vz = 0; e.ev.push(['golpea', i]); return;
    }
    if (m.fijo > 0) u.gira(m, m.vx0, m.vz0, P.bGira * dt);
    else { // barre: el foco va y viene, siempre igual, para poder contarlo
      m.barre += P.bBarre * dt; if (m.barre >= 1) m.barre -= 1; const s = m.barre < 0.5 ? m.barre * 4 - 1 : 3 - m.barre * 4, a = m.g0 + Math.round(P.bAmplio * s * (1.5 - 0.5 * s * s)) & 4095;
      u.gira(m, -seno(a), -coseno(a), 2.2 * dt);
    }
    if (m.t < 0) { m.t = min(0, m.t + dt); m.estado = 'recarga'; return; }
    if (ve && alLado && d < P.bRango && da > 0.6 && u.turno(e, m)) { m.estado = 'golpe'; m.t = 0; e.ev.push(['avisa', i, 'buho']); return; }
    const T = P.bApunta * (u.suave(e) ? 1.4 : 1) * (m.calma || 1), v = largo(e.vx, 0, e.vz);
    const puede = ve && da > 0.96 && d > 4.5 && d < m.alcance && (v < 4 || (e.vx * X + e.vz * Z) / (v * l) < 0.35);
    if (m.t === 0) { m.estado = m.fijo > 0 ? 'mira' : 'quieto'; if (!puede || !u.turno(e, m)) return; m.estado = 'apunta'; m.t = dt; e.ev.push(['avisa', i, 'vigia']); }
    if (!puede) { m.t = max(0, m.t - dt * 3); m.ap = m.t / T; return; }
    const antes = m.t; m.t += dt; m.ap = min(1, m.t / T);
    if (antes < T - P.bGatillo && m.t >= T - P.bGatillo) e.ev.push(['gatillo', i]);
    if (m.t < T) return;
    m.t = -P.bRecarga; m.ap = 0; m.estado = 'recarga';
    const V = P.bBala * (u.suave(e) ? 0.75 : 1), t = u.suave(e) ? 0 : d / V * 0.6, y = m.y + 1.4, x0 = m.x + ux * 0.8, z0 = m.z + uz * 0.8;
    const x = e.x + e.vx * t - x0, yy = e.y + min(1.15, e.h * 0.66) - y, z = e.z + e.vz * t - z0, L = largo(x, yy, z) || 1;
    e.balas.push({ x: x0, y, z: z0, x0, y0: y, z0, vx: x / L * V, vy: yy / L * V, vz: z / L * V, v: 0, de: i, mia: false, fuera: false }); e.ev.push(['dispara', i]);
  }

  // ---------- el Farsante ----------
  const avisaF = (e, u) => P.fAvisa * (u.suave(e) ? 1.5 : 1);
  const dado = (e, n) => { const p = e.pen; p.azar = p.azar * 16807 % 2147483647; return p.azar % n; };
  function esquiva(e, m, i, ux, uz, u) {
    for (const s of [m.lado, -m.lado]) for (const q of [1, 0.6]) {
      const x = m.x - uz * s * P.fEsquiva * q - ux * 0.8 * q, z = m.z + ux * s * P.fEsquiva * q - uz * 0.8 * q;
      if (u.choca(e, x, m.y, z, 0.4) || u.pisoEn(e, x, z, m.y, 0.1, 0.2) === null) continue;
      e.ev.push(['esquiva', i, m.x, m.y, m.z, x, z]); m.x = x; m.z = z; m.lado = -s; m.esq = P.fOtra; m.vx = m.vz = 0;
      if (m.estado === 'acecha') m.pronto = true; return;
    }
    m.esq = P.fOtra;
  }
  /* Las copias: con luz se abren a los lados, a oscuras se vuelven a juntar.
     `m.sitio` dice en cuál de los tres lugares va el de verdad. */
  function parte(e, m, i, dt, ux, uz, d, u) {
    const luz = alumbra(e, m.x, m.y + 1, m.z) || e.pen.tu && d < 9; m.luzT = luz ? max(0, m.luzT) + dt : min(0, m.luzT) - dt;
    if (luz && !m.copias.length && m.estado === 'acecha' && m.luzT > 0.05) {
      m.sitio = dado(e, 3) - 1; m.abre = 0; for (let s = -1; s < 2; s++) if (s !== m.sitio) m.copias.push({ s, x: m.x, y: m.y, z: m.z, fx: m.fx, fz: m.fz, vivo: true });
      e.ev.push(['parte', i]); m.cx = m.x; m.cz = m.z;
    }
    if (!m.copias.length) return;
    if (!luz && m.luzT < -P.fJunta && m.estado !== 'ataca') { m.abre -= dt / P.fParte; if (m.abre <= 0) { m.copias = []; e.ev.push(['junta', i]); return; } } else m.abre = min(1, m.abre + dt / P.fParte);
    for (const c of m.copias) {
      if (!c.vivo) continue; const k = (c.s - m.sitio) * P.fLado * m.abre * m.abre * (3 - 2 * m.abre), x = m.x + uz * k, z = m.z - ux * k, q = min(1, 14 * dt);
      c.x += (x - c.x) * q; c.z += (z - c.z) * q; c.y = m.y; const X = e.x - c.x, Z = e.z - c.z, L = largo(X, 0, Z) || 1; c.fx = X / L; c.fz = Z / L;
      c.pisa = u.pisoEn(e, c.x, c.z, m.y, 0.3, 0) !== null && !u.choca(e, c.x, c.y, c.z, 0.2);
    }
  }
  /* Un corte o un tiro a una copia la deshace y cuesta el turno. */
  function copias(e, u) {
    const fx = -seno(e.giro), fz = -coseno(e.giro), hoja = e.arma !== 'pistola' && e.tajoP < 0.1, tiro = e.arma === 'pistola' && e.traza && e.ev.some(q => q[0] === 'tiro');
    if (!hoja && !tiro) return; if (e.ev.some(q => q[0] === 'corta')) return;
    for (let i = 0; i < e.malos.length; i++) {
      const m = e.malos[i]; if (m.tipo !== 'farsante' || !m.vivo || !m.copias.length) continue;
      for (let k = 0; k < m.copias.length; k++) {
        const c = m.copias[k]; if (!c.vivo || !c.pisa) continue; const X = c.x - e.x, Z = c.z - e.z, d = largo(X, 0, Z);
        if (hoja ? d > u.C.alcance || d > 0.7 && (X * fx + Z * fz) / d < u.C.abre || abs(c.y - e.y) > 2 : roza(e.traza, c.x, c.y + 1.1, c.z) > 0.6) continue;
        c.vivo = false; e.ev.push(['copia', i, k, c.x, c.y, c.z]);
        if (hoja && !e.tajoDio && !u.suave(e)) { e.cierra = 0.3; e.limpio = false; }
        break;
      }
    }
  }
  function farsante(e, m, i, dt, X, Y, Z, d, u) {
    const l = d || 1, ux = X / l, uz = Z / l, alLado = Y > -1.4 && Y < 1.25, da = m.fx * ux + m.fz * uz, k = u.suave(e) ? 1.5 : 1;
    m.ve = m.mira && d < P.fVe && abs(Y) < 5; if (m.esq > 0) m.esq -= dt;
    if (alLado && d < 0.7 && e.dash <= 0 && !e.desl) u.topa(e, X, Z, d);
    if (m.abierto > 0) { if (m.copias.length) { m.copias = []; e.ev.push(['junta', i]); } m.abierto -= dt; m.estado = 'abierto'; m.ap = 0; u.frena(m, 5, dt); u.anda(e, m, dt); if (m.abierto <= 0) m.estado = 'acecha'; return; }
    if (m.estado === 'quieto') { if (m.ve && d < m.alcance) { m.estado = 'acecha'; m.t = 0; e.ev.push(['despierta', i]); } return; }
    parte(e, m, i, dt, ux, uz, d, u);
    if (m.estado === 'acecha') {
      m.ap = 0; if (!m.ve) { u.frena(m, 6, dt); u.anda(e, m, dt); return; }
      u.gira(m, ux, uz, 7 * dt); m.t += dt;
      // ronda de costado, a un paso de su alcance; y entra
      const viene = max(0, -(e.vx * ux + e.vz * uz)), R = P.fRonda + viene * 0.45, a = d > R + 1.5 ? 1 : d < R - 1.4 ? -0.6 : 0, c = a > 0.5 ? 0.25 : 0.75, V = P.fV / (k > 1 ? 1.3 : 1), q = min(1, P.fAcel / P.fV * dt);
      m.vx += ((ux * a - uz * m.lado * c) * V - m.vx) * q; m.vz += ((uz * a + ux * m.lado * c) * V - m.vz) * q; const x0 = m.x, z0 = m.z; u.anda(e, m, dt);
      if (abs(m.x - x0) + abs(m.z - z0) < 0.3 * dt) m.lado = -m.lado;
      if (alLado && d < R + 0.6 && (m.pronto || m.t > 0.45) && (e.suelo || d < 3) && da > 0.8 && (!m.copias.length || m.abre >= 1) && u.turno(e, m)) { m.estado = 'avisa'; m.t = 0; m.pronto = false; e.ev.push(['avisa', i, 'farsante']); }
      return;
    }
    if (m.estado === 'avisa') {
      const T = avisaF(e, u); u.gira(m, ux, uz, 7 * dt); u.frena(m, 8, dt); u.anda(e, m, dt); m.t += dt; m.ap = min(1, m.t / T);
      if (!m.ve || d > 13) { m.estado = 'acecha'; m.ap = m.t = 0; return; } if (m.t < T) return;
      const x = X + e.vx * P.fTajo * 0.8, z = Z + e.vz * P.fTajo * 0.8, L = largo(x, 0, z) || 1, v = max(0, min(P.fLanza, L - 1.7)) / P.fTajo;
      m.vx = x / L * v; m.vz = z / L * v; m.estado = 'ataca'; m.t = 0; e.ev.push(['arremete', i]); return;
    }
    if (m.estado === 'ataca') {
      u.gira(m, ux, uz, 3 * dt); u.anda(e, m, dt); m.t += dt; if (m.t < P.fTajo) return; m.vx *= 0.3; m.vz *= 0.3; m.ap = 0; m.t = 0;
      if (alLado && d < P.fPega && da > 0.3 && e.vx * ux + e.vz * uz < 6 && !e.desl && e.dash <= 0) {
        const mira = (X * seno(e.giro) + Z * coseno(e.giro)) / l > 0;
        if (e.arma === 'katana' && e.tajoP < 0.28 * k && e.limpio && mira) { cruza(e, m, i, X, Z, l); return; }
        u.hiere(e, i, 'farsante');
      }
      m.estado = 'recupera'; e.ev.push(['golpea', i]); return;
    }
    m.t += dt; u.frena(m, 6, dt); u.anda(e, m, dt); if (m.t > 0.35) u.gira(m, ux, uz, 3 * dt); if (m.t > P.fDescansa * k) { m.estado = 'acecha'; m.t = 0; m.lado = -m.lado; }
  }
  /* Lo propio de cada cuerpo al nacer (además de lo de `comb.nace`). */
  function nace(m, i) { m.luz = false; m.fijo = 0; m.barre = (i * 0.37) % 1; m.vx0 = m.fx; m.vz0 = m.fz; m.copias = []; m.sitio = 0; m.abre = 0; m.luzT = 0; m.esq = 0; m.pronto = false; }

  // ---------- cómo se usa: el robot de los tests ----------
  /* Impulso para encandilar a la sombra que tiene delante; con el martillo y la
     pistola, el primer golpe alumbra y el segundo mata. */
  /* Con pistola: a quien se prepara para atacar se le dispara antes que a nadie, sin seguir corriendo hacia él. */
  function apunta(e, en, m) {
    let q = null, D = 11;
    for (const o of e.malos) {
      const pide = o.tipo === 'farsante' ? o.estado === 'avisa' || o.estado === 'ataca' : o.tipo === 'sombra' && (o.estado === 'agazapa' || o.estado === 'salta');
      if (!o.vivo || !pide || !o.ve || o.abierto > 0 || abs(o.y - e.y) > 1.5) continue; const d = largo(o.x - e.x, 0, o.z - e.z); if (d < D) { D = d; q = o; }
    }
    if (!q || !e.suelo) return;
    const X = q.x - e.x, Z = q.z - e.z, s = seno(m.giro), c = coseno(m.giro), da = (-X * s - Z * c) / (D || 1), lado = -X * c + Z * s;
    if (da < 0.998) m.giro = (m.giro + (lado > 0 ? 1 : -1) * min(60, 4 + 90 * (1 - da)) + 4096) % 4096; m.alza += (-round(0.4 / max(1, D) * 652) - m.alza) * 0.3;
    en.giro = round(m.giro) & 4095; en.alza = round(m.alza); en.ax = en.az = 0; en.salta = false; en.tajo = da > 0.99 && !m.espera && e.cargador > 0; if (en.tajo) m.espera = 22;
    if (q.estado === 'ataca' && e.dashC <= 0 && hayPiso(e, -s, -c)) en.impulso = true;
  }
  function robot(e, en, m) {
    if (e.arma === 'pistola') { apunta(e, en, m); return; }
    if (e.arma === 'martillo' && !e.suelo && U.pisoEn(e, e.x, e.z, e.y, 3, 0) === null) en.tajo = false;      // un mazazo hacia el vacío es una caída
    let humo = false, abierta = null, cerca = 8;
    for (const q of e.malos) {
      if (!q.vivo || q.tipo !== 'sombra' || abs(q.y - e.y) > 2) continue;
      const X = q.x - e.x, Z = q.z - e.z, d = largo(X, 0, Z), da = (-X * seno(m.giro) - Z * coseno(m.giro)) / (d || 1);
      if (q.abierto > 0) { if (d < cerca && da > -0.2) { cerca = d; abierta = [X, Z, d, da]; } continue; }
      if (q.estado === 'salta' && d < 2.6 && da > 0.4 && e.arma === 'katana') { if (!m.espera) { en.tajo = true; m.espera = 14; } return; }
      if (d < 4 && !q.luz) humo = true;
      if (d < 6.5 && d > 1.6 && da > 0.7 && e.suelo && e.dashC <= 0 && hayPiso(e, -seno(m.giro), -coseno(m.giro))) { en.impulso = true; en.tajo = false; return; }
    }
    if (abierta && e.arma === 'katana' && (e.suelo || U.pisoEn(e, e.x, e.z, e.y, 4, 0) !== null)) {       // se da vuelta hacia la que encandiló y vuela a cortarla
      const [X, Z, d, da] = abierta, lado = -X * coseno(m.giro) + Z * seno(m.giro); if (da < 0.985) m.giro = (m.giro + (lado > 0 ? 1 : -1) * min(48, 12 + 60 * (1 - da)) + 4096) % 4096; en.giro = round(m.giro) & 4095;
      if (e.suelo && U.pisoEn(e, e.x - seno(m.giro) * 1.4 + e.vx * 0.12, e.z - coseno(m.giro) * 1.4 + e.vz * 0.12, e.y + 0.6, 2, 0) === null) en.az = en.ax = 0;      // en la orilla no camina mientras gira
      en.tajo = (da > 0.93 && e.dash <= 0 || d < 2.8 && da > 0.6) && !m.espera; if (en.tajo) m.espera = 12;
    } else if (humo && e.arma === 'katana' && !e.malos.some(q => q.vivo && q.tipo !== 'sombra' && largo(q.x - e.x, 0, q.z - e.z) < 3.2) && !e.balas.length) en.tajo = false;      // al humo no se le pega
  }
  const hayPiso = (e, fx, fz) => { for (let k = 1; k < 5; k++) if (U.pisoEn(e, e.x + fx * k * 1.6, e.z + fz * k * 1.6, e.y + 1.4, 2, 0) === null) return false; return true; };

  const rivales = {
    sombra: { cuerpo: [0.95, 0.65], talla: [0.3, 1.5, 0.36], nace, hace: sombra, tapa: atraviesa },
    buho: { cuerpo: [1.2, 0.6], talla: [0.2, 1.85, 0.34], nace, hace: buho, tapa: paraBuho },
    farsante: { cuerpo: [1.1, 0.6], talla: [0.2, 1.6, 0.32], nace, hace: farsante, tapa: esquivaF },
  };
  return { P, rivales, quiere, inicia, sale, pone, quita, antes, despues, revive, robot, alumbra, farol, prendido };
});
