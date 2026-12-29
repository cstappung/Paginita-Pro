/* Motor de FILO: La Fundición (10.000 a 15.000 m de «Sin fin»). Todo late a un
   compás de cuatro tiempos y lo que se aprende es CUÁNDO, no por dónde:

     tiempo 1   golpe grande: sueltan las planchas claras y aparecen las oscuras;
                el Yunque cae y manda una onda por el piso
     tiempo 2   la Laminadora lanza una barra al rojo: baja (se salta) o alta
                (se pasa deslizándose), una y una
     tiempo 3   cambian las planchas otra vez; el Fogonero abre la caldera
     tiempo 4   el Fogonero escupe la llama y se cierra

   El reloj es el del mundo (`e.compas.t`): el tiempo lento también lo frena, y al
   revivir vuelve al primer tiempo, así cada tramo se puede aprender.
   Puro y repetible, con las prohibiciones de motor.js. */
(function (raiz, f) {
  if (typeof module === 'object' && module.exports) module.exports = f();
  else raiz.FiloFundicion = f();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const TIEMPO = 0.594;                       // segundos: el mismo pulso de «Katana Boom Bap»
  const F = {
    TIEMPO, COMPAS: TIEMPO * 4,
    // planchas y persianas: dos familias que se turnan cada dos tiempos
    adelanta: 0.14, sobra: 0.2,               // en tiempos: aparecen un poco antes y se van un poco después
    // prensas: caen en su tiempo, aprietan uno y suben
    cae: 0.2, aprieta: 1, sube: 0.7,
    // llamas del piso y de los muros
    sopla: 1,
    // Fogonero
    fogVe: 26, fogAbre: 2, fogEscupe: 3.15, fogEscupeSuave: 3.55, fogDura: 0.6, fogLargo: 4.7, fogAncho: 0.8, fogGira: 2.4, fogV: 2, fogCerca: 2.4, fogTope: 0.95,
    // Yunque
    yunVe: 22, ondaV: 11, ondaR: 12, ondaAlto: 0.42, ondaAncho: 0.35, yunTope: 1.2, yunSalta: 3.1, yunPaso: 2.8, yunCerca: 2.6, yunAlto: 1.1, yunSobre: 0.55,
    // Laminadora
    lamVe: 34, lamCerca: 7, lamLanza: 1, barraV: 15, barraL: 36, barraW: 3.3, bajaAlto: 0.55, altaDe: 1.05, altaA: 1.85, barraGrosor: 0.22, lamBoca: 0.55,
  };
  const LEJOS = -9000;
  const min = Math.min, max = Math.max, abs = Math.abs, floor = Math.floor;
  const largo = (x, z) => Math.sqrt(x * x + z * z);

  // ---------- el compás ----------
  const nuevo = () => ({ t: 0, u: 0, n: 0, cosas: [], ondas: [], barras: [] });
  function inicia(e) { e.compas = nuevo(); }
  function sale(e) { e.compas = null; }
  /* ¿Pasó por el tiempo `a` en este paso? */
  const toca = (q, a) => q.antes > q.u ? a > q.antes || a <= q.u : q.antes < a && a <= q.u || a === 0 && q.pasos === 1;
  /* Fase desde el tiempo `en`, de 0 a 4. */
  const desde = (u, en) => { const f = u - en; return f < 0 ? f + 4 : f; };

  /* ¿Está puesta la familia `fam` en el tiempo u? */
  function puesta(fam, u) { const f = desde(u, fam ? 2 : 0); return f < 2 + F.sobra || f > 4 - F.adelanta; }
  /* Cuánto bajó una prensa: 0 arriba, 1 abajo. */
  function bajada(en, u) {
    const f = desde(u, en); if (f > 4 - F.cae) { const s = (f - 4 + F.cae) / F.cae; return s * s; }
    if (f < F.aprieta) return 1; if (f < F.aprieta + F.sube) { const s = (f - F.aprieta) / F.sube; return 1 - s * s * (3 - 2 * s); } return 0;
  }

  // ---------- lo que se mueve en cada tramo ----------
  function pone(e, p, t) {
    for (const c of (t.datos && t.datos.compas) || []) {
      const q = c.caja, b = [q[0] + p.x, q[1] + p.y, q[2] + p.z, q[3] + p.x, q[4] + p.y, q[5] + p.z];
      e.compas.cosas.push({ ...c, n: p.n, c0: b, caja: [...b, c.m || { papel: c.tipo }], hay: true, s: 0 });
    }
    coloca(e);
  }
  function quita(e, p) { if (e.compas) e.compas.cosas = e.compas.cosas.filter(c => c.n !== p.n); }
  function junta(e) { for (const c of e.compas.cosas) if (c.tipo !== 'soplo') e.cajas.push(c.caja); }
  /* ¿La prensa ya alcanzó a quien juega? Entonces deja de ser un muro para esa
     persona: si lo fuera, el motor la sacaría por arriba, parada en su techo. */
  const bajo = (e, c) => { const b = c.c0, y = c.sube * (1 - c.s), r = 0.3; return c.s > 0 && e.x > b[0] - r && e.x < b[3] + r && e.z > b[2] - r && e.z < b[5] + r && e.y < b[4] + y - 0.6 && e.y + e.h > b[1] + y; };
  function coloca(e) {
    const u = e.compas.u;
    for (const c of e.compas.cosas) {
      if (c.tipo === 'soplo') { c.hay = desde(u, c.en) < F.sopla; continue; }
      if (c.tipo === 'prensa') { c.s = bajada(c.en, u); const y = bajo(e, c) ? LEJOS : c.sube * (1 - c.s); c.caja[1] = c.c0[1] + y; c.caja[4] = c.c0[4] + y; continue; }
      c.hay = puesta(c.fam, u); c.caja[1] = c.hay ? c.c0[1] : LEJOS; c.caja[4] = c.hay ? c.c0[4] : LEJOS + 1;
    }
  }
  /* Quien está dentro: la prensa que cae y las llamas. */
  function hiere(e) {
    const r = 0.3;
    for (const c of e.compas.cosas) {
      if (c.tipo === 'prensa') { if (bajo(e, c)) e.herida = 'prensa'; continue; }
      const b = c.caja; if (e.x < b[0] - r || e.x > b[3] + r || e.z < b[2] - r || e.z > b[5] + r) continue;
      if (c.tipo === 'soplo') { if (c.hay && e.dash <= 0 && e.y < b[4] && e.y + e.h > b[1]) e.herida = 'fuego'; }
    }
  }

  /* Va antes del movimiento: lo que se pisa en este paso ya está en su lugar. */
  function antes(e, en, dt) {
    const q = e.compas; q.antes = q.u; q.pasos = (q.pasos || 0) + 1; q.t += dt;
    const n = floor(q.t / F.COMPAS); q.u = q.t / TIEMPO - n * 4; if (q.u >= 4) q.u = 0; q.n = n;
    for (let k = 0; k < 4; k++) if (toca(q, k)) e.ev.push(['tiempo', k, n]);
    coloca(e);
  }
  function despues(e, en, dt) { hiere(e); ondas(e, dt); barras(e, dt); }

  // ---------- la onda del Yunque y las barras ----------
  function ondas(e, dt) {
    const L = e.compas.ondas; let sobra = false;
    for (const o of L) {
      const r0 = o.r; o.r += F.ondaV * dt; const d = largo(e.x - o.x, e.z - o.z);
      if (d > r0 - F.ondaAncho && d < o.r + F.ondaAncho && e.y > o.y - 0.6 && e.y < o.y + F.ondaAlto && e.dash <= 0) { e.herida = 'onda'; e.culpable = o.de; }
      if (o.r > o.R) o.fuera = sobra = true;
    }
    if (sobra) e.compas.ondas = L.filter(o => !o.fuera);
  }
  const dentro = (e, x, y, z) => { for (const q of e.cajas) if (x > q[0] && x < q[3] && y > q[1] && y < q[4] && z > q[2] && z < q[5]) return true; return false; };
  function barras(e, dt) {
    const L = e.compas.barras; let sobra = false;
    for (const b of L) {
      const p = F.barraV * dt; b.x += b.dx * p; b.z += b.dz * p; b.l += p;
      const X = e.x - b.x, Z = e.z - b.z, a = X * b.dx + Z * b.dz, l = X * b.dz - Z * b.dx;
      if (abs(a) < F.barraGrosor + p && abs(l) < F.barraW && e.dash <= 0 && (b.alta ? e.y + e.h > b.y + F.altaDe && e.y < b.y + F.altaA : e.y < b.y + F.bajaAlto && e.y + e.h > b.y)) { e.herida = 'barra'; e.culpable = b.de; }
      if (b.l > F.barraL || dentro(e, b.x, b.y + (b.alta ? 1.4 : 0.3), b.z)) { b.fuera = sobra = true; e.ev.push(['barraFin', b.x, b.y + (b.alta ? 1.4 : 0.3), b.z]); }
    }
    if (sobra) e.compas.barras = L.filter(b => !b.fuera);
  }

  // ---------- rivales ----------
  /* Parten siempre al comenzar un compás: nadie ataca sin haber avisado entero. */
  function despierta(e, m, i, ve) {
    m.ve = ve; const q = e.compas;
    if (!ve) { if (!m.activo) return false; if (toca(q, 0)) m.activo = false; return m.activo; }
    if (!m.activo && toca(q, 0)) { m.activo = true; e.ev.push(['despierta', i]); }
    return !!m.activo;
  }
  const nace = m => { m.activo = false; m.alta = false; m.vueltas = 0; m.x1 = m.x; m.z1 = m.z; };

  /* Fogonero: una caldera que camina. Cerrado no le entra nada; en el tiempo 3
     abre la puerta (abierto: la espada vuela hacia él) y en el 4 escupe. */
  function fogonero(e, m, i, dt, X, Y, Z, d, U) {
    const q = e.compas, u = q.u, l = d || 1, escupe = U.suave(e) ? F.fogEscupeSuave : F.fogEscupe;
    const va = despierta(e, m, i, m.mira && d < F.fogVe && abs(Y) < 6);
    if (abs(Y) < 1.6 && d < F.fogTope && e.dash <= 0) U.topa(e, X, Z, d);
    m.ataca = va && u >= F.fogAbre && u <= escupe + F.fogDura;
    if (!va) { m.estado = 'quieto'; m.abierto = 0; m.ap = 0; m.vx = m.vz = 0; return; }
    if (u < F.fogAbre) {
      if (m.abierto > 0) m.abierto = 0;
      m.estado = 'anda'; m.ap = max(0, u - 1) * 0.35; U.gira(m, X / l, Z / l, F.fogGira * dt);
      const v = d > F.fogCerca && u < 1.6 ? F.fogV : 0; m.vx = m.fx * v; m.vz = m.fz * v; U.anda(e, m, dt); return;
    }
    m.vx = m.vz = 0;
    if (u < escupe) {
      if (m.estado !== 'abre') { m.estado = 'abre'; e.ev.push(['caldera', i]); }
      m.abierto = (escupe - u) * TIEMPO; m.ap = 0.35 + 0.65 * (u - F.fogAbre) / (escupe - F.fogAbre); U.gira(m, X / l, Z / l, 0.7 * dt); return;
    }
    if (m.estado === 'abre') { m.estado = 'escupe'; m.abierto = 0; m.ap = 1; e.ev.push(['llama', i]); }
    if (m.estado === 'escupe') {
      if (u > escupe + F.fogDura) { m.estado = 'cierra'; m.ap = 0; return; }
      if (d < F.fogLargo && abs(Y) < 1.7 && e.dash <= 0 && (d < 0.8 || (X * m.fx + Z * m.fz) / l > F.fogAncho) && m.mira) { e.herida = 'llama'; e.culpable = i; }
    }
  }

  /* Yunque: una prensa que salta. Cae en el tiempo 1 y manda una onda a ras de
     piso; el núcleo lo lleva arriba y solo se alcanza desde el aire. */
  function yunque(e, m, i, dt, X, Y, Z, d, U) {
    const q = e.compas, u = q.u, l = d || 1, va = despierta(e, m, i, m.mira && d < F.yunVe && abs(Y) < 6);
    m.abierto = 0;
    if (Y < F.yunSobre && Y > -1.2 && d < F.yunTope && e.dash <= 0) U.topa(e, X, Z, d);
    m.ataca = va && u >= F.yunSalta;
    if (!va) { m.estado = 'quieto'; m.ap = 0; m.y = m.y0; return; }
    if (u < F.yunSalta) {
      if (m.estado === 'salto') {
        m.x = m.x1; m.z = m.z1; m.y = m.y0; m.estado = 'golpe'; e.compas.ondas.push({ x: m.x, y: m.y0, z: m.z, r: 0.9, R: F.ondaR, de: i }); e.ev.push(['yunque', i, m.x, m.y0, m.z]);
      } else if (m.estado !== 'golpe') m.estado = 'golpe';
      U.gira(m, X / l, Z / l, 2.6 * dt); m.ap = max(0, u - 1.4) / (F.yunSalta - 1.4) * 0.6; return;
    }
    if (m.estado !== 'salto') {              // decide dónde va a caer: ni al vacío ni encima de quien juega
      m.estado = 'salto'; m.x2 = m.x; m.z2 = m.z; let p = min(F.yunPaso, max(0, d - F.yunCerca)); m.x1 = m.x; m.z1 = m.z;
      const x = m.x + X / l * p, z = m.z + Z / l * p, cabe = (a, b) => U.pisoEn(e, a, b, m.y0, 0.1, 0) !== null && !U.choca(e, a, m.y0, b, 0.7);
      if (p > 0.3 && cabe(x + 0.7, z) && cabe(x - 0.7, z) && cabe(x, z + 0.7) && cabe(x, z - 0.7)) { m.x1 = x; m.z1 = z; }
      e.ev.push(['avisa', i, 'yunque']);
    }
    const s = (u - F.yunSalta) / (4 - F.yunSalta), w = s * s * (3 - 2 * s); m.x = m.x2 + (m.x1 - m.x2) * w; m.z = m.z2 + (m.z1 - m.z2) * w; m.y = m.y0 + 4 * F.yunAlto * s * (1 - s); m.ap = 0.6 + 0.4 * s;
  }

  /* Laminadora: no se mueve. En el tiempo 2 lanza una barra de lado a lado; los
     rodillos dicen desde antes si sale baja o alta. */
  function laminadora(e, m, i, dt, X, Y, Z, d, U) {
    const q = e.compas, u = q.u, frente = X * m.fx + Z * m.fz, va = despierta(e, m, i, m.mira && d < F.lamVe && abs(Y) < 5 && frente > 0);
    m.abierto = 0;
    if (abs(Y) < 1.6 && d < 1.1 && e.dash <= 0) U.topa(e, X, Z, d);
    if (!va) { m.estado = 'quieto'; m.ap = 0; return; }
    if (toca(q, 0)) m.alta = (q.n + i) % 2 === 1;
    if (toca(q, 1.8)) m.alta = !m.alta;      // ya muestra la que viene
    if (toca(q, F.lamLanza)) {
      if (frente > F.lamCerca) e.compas.barras.push({ x: m.x + m.fx * 1.1, y: m.y, z: m.z + m.fz * 1.1, dx: m.fx, dz: m.fz, alta: m.alta, l: 0, de: i });
      if (frente > F.lamCerca) e.ev.push(['barra', i, m.alta]);
    }
    m.estado = desde(u, F.lamLanza) < 0.6 ? 'lanza' : 'carga'; m.ap = m.estado === 'lanza' ? 0 : desde(u, F.lamLanza) / 4;
  }

  const RIVALES = {
    fogonero: { cuerpo: [1.1, 0.75], talla: [0.1, 1.85, 0.72], firme: true, nace, hace: fogonero, tapa: (e, m, i, como) => como !== 'estocada' && m.abierto <= 0 || como === 'cuerpo' || como === 'cadena' },
    yunque: { cuerpo: [1.0, 0.95], talla: [0, 1.7, 0.95], firme: true, nace, hace: yunque, tapa: (e, m, i, como) => como === 'estocada' ? false : como === 'maza' ? !(e.maza >= 2 || !e.suelo || e.grieta) : como === 'cuerpo' || como === 'cadena' || como === 'bala' || e.suelo || e.y < m.y0 + F.yunSobre },
    laminadora: { cuerpo: [1.1, 0.95], talla: [0, 2.1, 1], firme: true, nace, hace: laminadora, tapa: (e, m, i, como) => como === 'cuerpo' || como === 'cadena' || (como === 'tiro' || como === 'bala') && m.activo && abs(e.compas.u - F.lamLanza) > F.lamBoca },
  };

  /* Al revivir el compás vuelve a su primer tiempo. */
  function antesRevive(e) { const q = e.compas; q.t = q.u = q.antes = q.pasos = q.n = 0; q.ondas = []; q.barras = []; coloca(e); }
  function entra(e) { e.compas.barras = []; }

  // ---------- cómo lo juega el robot de los tests ----------
  /* Mira lo que late más adelante y entra solo si al llegar va a poder pasar. */
  const libre = (c, u) => {
    u -= floor(u / 4) * 4;
    if (c.tipo === 'soplo') { const f = desde(u, c.en); return f > F.sopla + 0.05 && f < 3.9; }
    if (c.tipo === 'prensa') return c.c0[1] > c.pie + 0.9 || bajada(c.en, u) < 0.12;
    return puesta(c.fam, u);
  };
  function robot(e, en, m) {
    const q = e.compas; if (!q) return; const v = largo(e.vx, e.vz), vc = max(v, 9.5), arranca = v < 6 ? 0.2 : 0, T = TIEMPO;
    let alto = false, atras = false, corre = false, calla = false; const encima = q.cosas.some(c => c.tipo === 'placa' && c.hay && e.x > c.c0[0] && e.x < c.c0[3] && e.z > c.c0[2] && e.z < c.c0[5]);
    for (const c of q.cosas) {
      if (encima && c.tipo === 'placa') continue;
      const b = c.c0;
      if (c.hacia === 'z') {                  // llamas de un muro: se espera antes de saltar a él
        const a = b[0] - e.x - 0.5, s = b[3] - e.x + 0.5, w = 11.6; if (e.suelo && a > 7 && a < 20.5 && abs(e.z - b[2]) < 7 && !(libre(c, q.u + (a / w + arranca) / T) && libre(c, q.u + (s / w + arranca) / T)) && a > 7.4) alto = true; continue;
      }
      const a = e.z - b[5] - 0.5, s = e.z - b[2] + 0.5; if (s < 0 || a > 7.5) continue; if (c.pie === undefined) c.pie = e.y;
      if (c.tipo !== 'placa' && c.tipo !== 'persiana' && (e.x < b[0] - 0.5 || e.x > b[3] + 0.5)) continue;
      if (c.tipo === 'prensa' && b[1] > e.y + 0.9 && a < 2.5) en.desliza = true;
      if (a < 0.2 || !e.suelo && c.tipo !== 'soplo') continue;
      const ta = a / vc + arranca, tb = s / vc + arranca, ok = c.tipo === 'persiana' ? libre(c, q.u + (ta + 0.1) / T) && libre(c, q.u + (ta + 0.9) / T) : libre(c, q.u + ta / T) && libre(c, q.u + (ta + tb) / 2 / T) && libre(c, q.u + tb / T);
      if (!ok && a < (e.desl ? 7 : v > 5 ? 3 : 2)) alto = true;
    }
    for (const b of q.barras) { const X = e.x - b.x, Z = e.z - b.z, a = X * b.dx + Z * b.dz; if (a > -1 && a < 6) { if (b.alta) en.desliza = true; else if (a > 0 && a < 3.6 && e.suelo) en.salta = !m.anteS; } }
    for (const o of q.ondas) { const d = largo(e.x - o.x, e.z - o.z) - o.r; if (d > 0 && d < 2.6 && o.r < o.R - 1 && e.suelo) en.salta = !m.anteS; }
    for (const r of e.malos) {
      if (!r.vivo || !r.propio || !r.activo) continue; const X = r.x - e.x, Z = r.z - e.z, D = largo(X, Z), ve = D < 9 && abs(r.y0 - e.y) < 4;
      if (r.tipo === 'fogonero' && Z < 0 && D < 16 && abs(r.y0 - e.y) < 4) {
        const lejos = e.arma === 'pistola', alcanza = r.abierto > (lejos ? 0.05 : (D - 3) / 10 + 0.06);
        if (alcanza) { if (!lejos && D < 9) corre = true; if (e.arma === 'martillo' && D < 9) en.tajo = D < 3.4 && !m.anteT; }
        else { if (D < 8.4 && (r.abierto > 0 || D < 7)) alto = true; if (D < F.fogLargo + 0.6) atras = true; if (D < 12) calla = true; if (q.u > 2 && D < 9) en.impulso = false; }
      }
      if (r.tipo === 'yunque' && ve && D < 4.2 && Z < 1) { if (e.suelo && r.estado === 'golpe' && D > 1.2 && q.u > 0.35 && q.u < 2.7) en.salta = !m.anteS; en.tajo = !e.suelo && e.y > r.y0 + F.yunSobre + 0.1 && D < 3 && !m.anteT; if (e.suelo) en.tajo = false; }
    }
    if (corre) alto = false; else if (calla) en.tajo = false;
    if (alto && e.suelo) { en.ax = 0; en.az = atras || v > 2 ? 1 : 0; en.salta = false; if (m.salta >= 0 && m.i > 0) m.salta = 0; m.quieto = true; } else if (m.quieto && e.suelo) m.quieto = false;
    m.anteS = en.salta; m.anteT = en.tajo;
  }

  return { F, inicia, sale, pone, quita, junta, entra, antesRevive, antes, despues, robot, rivales: RIVALES, puesta, bajada, desde };
});
