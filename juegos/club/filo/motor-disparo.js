/* Motor de FILO: la pistola de los trazados con `arma: 'pistola'`, y lo que se
   mueve a tiros. Puro y repetible, con las mismas prohibiciones que motor.js.
   `motor-combate.js` llama a `arma` en vez de a su espada; los rivales y sus
   balas siguen siendo los de allá.

   inicia(est)            carrera nueva
   limpio(est)            al nacer y al revivir
   guarda(est)            punto de control
   arma(est, en, dt, u)   un paso; `en.tajo` es el gatillo y `en.poder` la
                          ráfaga. `u` trae lo común: { C, corta, tapado, … }

   Seis balas. El impulso recarga casi al instante, y tumbar a un rival
   devuelve el impulso: disparar y moverse es una sola cosa. La bala llega en el
   acto, parte de los ojos y rompe las balas ajenas que encuentra en el camino.

   trazado.blancos  [{ tipo, x, y, z, r }]        a lo que se le dispara
     tipo: 'cerradura' (caja eléctrica), 'gancho' (sostiene algo), 'bidon'
   trazado.partes   [{ con: [blancos], tipo, caja, va: [dx,dy,dz], T }]
     una caja que se corre `va` metros en T segundos cuando cayeron todos los
     blancos de `con`. tipo: 'cortina', 'letrero' o 'carga'. Sus cajas van al
     final de est.cajas y no están en trazado.cajas: la Ciudad no las dibuja. */
(function (raiz, f) {
  if (typeof module === 'object' && module.exports) module.exports = f(require('./motor-movimiento.js'));
  else raiz.FiloDisparo = f(raiz.FiloMovimiento);
})(typeof self !== 'undefined' ? self : this, function (mov) {
  'use strict';
  const { seno, coseno } = mov;
  const P = {
    saltaT: 0.7, saltaH: 2.2,                       // emboscada: cuánto demora en caer del techo y cuánto brinca
    balas: 6, cadencia: 0.17, bufer: 0.14, alcance: 44,
    recarga: 0.9, alImpulso: 0.3, sola: 1.6,         // sola: sin disparar este rato, se recarga sola
    ojo: 1.62, ojoBajo: 0.6,                         // los mismos de camara.js: la bala sale de donde se mira
    ayuda: 0.07, abre: 0.012,                        // cuánto perdona: fijo y por metro
    contra: 0.42,                                    // a qué distancia rompe una bala ajena
    congela: 3, congelaExplota: 7,
    grietas: 3, grietaV: 1.6, abierto: 1.2, dorado: 0.36,
    explota: 5.6, mecha: 0.12,
    rafagaT: 0.075, rafagaN: 6, rafagaL: 38, rafagaC: 0.5,
  };
  const BALA = -3, EXPLOTA = -4;
  const min = Math.min, max = Math.max, abs = Math.abs, largo = (x, y, z) => Math.sqrt(x * x + y * y + z * z);

  const LEJOS = 900;

  // ---------- partida ----------
  function inicia(e) {
    const T = e.trazado;
    e.blancos = (T.blancos || []).map(b => ({ tipo: b.tipo, x: b.x, y: b.y, z: b.z, r: b.r || 0.4, vivo: true, sellado: false, mecha: 0 }));
    e.partes = (T.partes || []).map(p => ({ tipo: p.tipo, con: p.con, va: p.va, T: p.T, c0: p.caja.slice(0, 6), caja: p.caja.slice(), t: -1, sellada: false }));
    e.cajas = T.cajas.concat(e.partes.map(p => p.caja));
    e.tiroN = 0; e.impacto = null; e.traza = null;
    /* Emboscadas: hasta que quien juega se acerca a `a` metros, el rival espera
       fuera del mapa; después salta desde `de` (un techo) y cae en su lugar. */
    e.saltos = [];
    T.malos.forEach((m, i) => { if (!m.salta) return; e.saltos.push({ i, x: m.x, y: m.y, z: m.z, de: m.salta.de, a: m.salta.a, t: -1 }); e.malos[i].x0 = m.x + LEJOS; });
  }
  function saltos(e, dt) {
    for (const s of e.saltos) {
      const m = e.malos[s.i]; if (!m.vivo || m.lanzado || s.t >= P.saltaT) continue;
      if (s.t < 0) { if (largo(e.x - s.x, 0, e.z - s.z) > s.a || abs(e.y - s.y) > 4) continue; s.t = 0; e.ev.push(['despierta', s.i]); }
      s.t = min(P.saltaT, s.t + dt); const q = s.t / P.saltaT, d = s.de;
      m.x = d[0] + (s.x - d[0]) * q; m.z = d[2] + (s.z - d[2]) * q; m.y = q >= 1 ? s.y : d[1] + (s.y - d[1]) * q * q + 4 * P.saltaH * q * (1 - q);
      m.ap = 0; m.guarda = false; m.t = -0.1;   // en el aire no ataca
    }
  }
  function limpio(e) {
    e.cargador = P.balas; e.recargaT = 0; e.tiroC = 0; e.tiroB = 0; e.quieta = 0; e.antTiro = e.antRafaga = e.antRecarga = e.reloj > 0; e.rafaga = []; e.rafagaC = 0;
    for (const b of e.blancos) if (!b.sellado) { b.vivo = true; b.mecha = 0; }
    for (const p of e.partes) { p.t = p.sellada ? p.T : -1; coloca(p); }
    for (const s of e.saltos) if (!e.malos[s.i].sellado) s.t = -1;
  }
  function guarda(e) {
    for (const b of e.blancos) if (!b.vivo) b.sellado = true;
    for (const p of e.partes) if (p.t >= 0) p.sellada = true;
  }

  /* «Sin fin» muda las puertas de lugar: `m` dice cuáles blancos y partes van
     juntos. Sin lugar quedan guardados: ni reciben tiros ni se mueven. */
  function muda(e, m, l) {
    const T = e.trazado;
    for (const k of m.blancos) { const b = e.blancos[k], o = T.blancos[k]; b.vivo = !!l; b.sellado = !l; b.mecha = 0; if (l) { b.x = o.x + l.x; b.y = o.y + l.y; b.z = o.z + l.z; } }
    for (const k of m.partes) {
      const p = e.partes[k], c = T.partes[k].caja; p.sellada = !l; p.t = l ? -1 : p.T;
      if (l) for (let i = 0; i < 6; i++) p.c0[i] = c[i] + (i % 3 === 0 ? l.x : i % 3 === 1 ? l.y : l.z);
      coloca(p);
    }
  }

  // ---------- lo que se mueve ----------
  /* Lo que cuelga cae cada vez más rápido; la cortina sube pareja y frena. */
  const curva = (tipo, s) => tipo === 'cortina' ? s * (2 - s) : s * s;
  function coloca(p) {
    const s = p.t < 0 ? 0 : curva(p.tipo, min(1, p.t / p.T));
    for (let k = 0; k < 6; k++) p.caja[k] = p.c0[k] + p.va[k % 3] * s;
  }
  function partes(e, dt) {
    for (let i = 0; i < e.partes.length; i++) {
      const p = e.partes[i];
      if (p.t < 0) { if (!p.con.every(k => !e.blancos[k].vivo)) continue; p.t = 0; e.ev.push(['mueve', i, p.T, p.tipo]); }
      if (p.t >= p.T) continue;
      p.t = min(p.T, p.t + dt); coloca(p); const c = p.caja;
      if (p.tipo === 'carga' && e.x > c[0] - 0.3 && e.x < c[3] + 0.3 && e.z > c[2] - 0.3 && e.z < c[5] + 0.3 && e.y < c[4] - 0.6 && e.y + e.h > c[1]) e.herida = 'aplasta';
      if (p.t >= p.T) e.ev.push(['encaja', i, (c[0] + c[3]) / 2, p.tipo === 'cortina' ? c[1] : p.tipo === 'letrero' ? c[4] : c[1], (c[2] + c[5]) / 2, p.tipo]);
    }
  }
  function explota(e, k, u) {
    const b = e.blancos[k]; e.ev.push(['explota', b.x, b.y, b.z]);
    e.blancos.forEach(q => { if (q.vivo && q.tipo === 'bidon' && largo(q.x - b.x, q.y - b.y, q.z - b.z) < P.explota) { q.vivo = false; q.mecha = P.mecha; } });
    for (let i = 0; i < e.malos.length; i++) {
      const m = e.malos[i], Y = m.y + 1 - b.y; if (!m.vivo || largo(m.x - b.x, 0, m.z - b.z) > P.explota || abs(Y) > 4) continue;
      if (u.tapado(e, b.x, b.y + 0.6, b.z, m.x, m.y + 1.1, m.z)) continue;
      const X = m.x - b.x, Z = m.z - b.z, l = largo(X, 0.5, Z) || 1;
      e.impacto = { x: m.x, y: m.y + 0.9, z: m.z, dx: X / l, dy: 0.5 / l, dz: Z / l, cabeza: false }; u.corta(e, i, EXPLOTA);
    }
    e.congela = P.congelaExplota;
  }
  function blanco(e, k, u) {
    const b = e.blancos[k]; b.vivo = false; e.ev.push(['blanco', k, b.x, b.y, b.z]);
    if (b.tipo === 'bidon') explota(e, k, u);
  }

  // ---------- el tiro ----------
  /* Primera pared del rayo: distancia y hacia dónde mira su cara. */
  function pared(e, x, y, z, dx, dy, dz) {
    let D = P.alcance, n = null;
    for (const q of e.cajas) {
      let a = 0, b = D, eje = -1;
      for (let k = 0; k < 3 && a <= b; k++) {
        const o = k === 0 ? x : k === 1 ? y : z, d = k === 0 ? dx : k === 1 ? dy : dz;
        if (abs(d) < 1e-9) { if (o <= q[k] || o >= q[k + 3]) b = -1; continue; }
        const u = (q[k] - o) / d, v = (q[k + 3] - o) / d, m = min(u, v); if (m > a) { a = m; eje = k; } b = min(b, max(u, v));
      }
      if (eje >= 0 && a <= b && a < D) { D = a; n = [0, 0, 0]; n[eje] = (eje === 0 ? dx : eje === 1 ? dy : dz) > 0 ? -1 : 1; }
    }
    return { D, n };
  }
  /* Distancia del rayo a un segmento vertical: [distancia, avance, altura]. */
  function roza(x, y, z, dx, dy, dz, X, Y, Z, alto) {
    const wx = x - X, wy = y - Y, wz = z - Z, q = 1 - dy * dy, a = dx * wx + dy * wy + dz * wz;
    let s = q > 1e-6 ? (wy - dy * a) / q : 0; s = max(0, min(alto, s));
    const t = dx * (X - x) + dy * (Y + s - y) + dz * (Z - z); if (t <= 0) return null;
    return [largo(x + dx * t - X, y + dy * t - Y - s, z + dz * t - Z), t, Y + s];
  }
  const TALLA = { mastin: [0.35, 0.25, 0.42] };      // de dónde a dónde va el cuerpo, y su radio
  const HUMANO = [0.2, 1.42, 0.3];
  /* A qué le da. Lo que toca de lleno gana a lo que solo roza, y entre iguales
     gana lo más cercano: así la ayuda nunca le roba el tiro a otro. */
  function apunta(e, x, y, z, dx, dy, dz, D, u) {
    const k = u.suave(e) ? 2.2 : 1; let mejor = null;
    const mira = (que, i, r, R, tope) => {
      if (!r || r[1] > D + tope) return; const d = r[0], t = r[1]; if (d > R + (P.ayuda + P.abre * t) * k) return;
      const lleno = d <= R, nota = lleno ? t : 1000 + d / t;
      if (mejor && mejor.nota <= nota) return;
      mejor = { que, i, t, h: r[2], nota };
    };
    for (let i = 0; i < e.blancos.length; i++) { const b = e.blancos[i]; if (b.vivo) mira('blanco', i, roza(x, y, z, dx, dy, dz, b.x, b.y, b.z, 0), b.r, b.r + 0.2); }
    for (let i = 0; i < e.malos.length; i++) {
      const m = e.malos[i]; if (!m.vivo) continue; const q = m.propio && m.propio.talla || TALLA[m.tipo] || HUMANO, r = roza(x, y, z, dx, dy, dz, m.x, m.y + q[0], m.z, q[1]);
      if (r && r[1] > D && u.tapado(e, x, y, z, m.x, r[2], m.z)) continue;
      mira('malo', i, r, q[2], 0.5);
    }
    return mejor;
  }
  function dispara(e, u, dx, dy, dz, traspasa) {
    const y = e.y + (e.h < 1 ? P.ojoBajo : P.ojo), x = e.x, z = e.z, w = pared(e, x, y, z, dx, dy, dz);
    const q = apunta(e, x, y, z, dx, dy, dz, w.D, u); let D = q ? q.t : w.D;
    e.tiroN++; e.ev.push(['tiro', e.tiroN, e.cargador]);
    // bala contra bala: rompe la que venía y sigue de largo
    for (const b of e.balas) {
      if (b.mia) continue; const r = roza(x, y, z, dx, dy, dz, b.x, b.y, b.z, 0);
      if (r && r[1] < D + 0.5 && r[0] < P.contra + P.abre * r[1]) { b.rota = true; e.ev.push(['choca', b.x, b.y, b.z]); }
    }
    if (e.balas.some(b => b.rota)) e.balas = e.balas.filter(b => !b.rota);
    const px = x + dx * D, py = y + dy * D, pz = z + dz * D; e.traza = [x, y, z, px, py, pz];
    if (!q) { if (w.n) e.ev.push(['pega', px, py, pz, w.n[0], w.n[1], w.n[2]]); return; }
    if (q.que === 'blanco') { blanco(e, q.i, u); return; }
    const m = e.malos[q.i], X = x - m.x, Z = z - m.z, d = largo(X, 0, Z);
    e.traza[3] = m.x; e.traza[4] = q.h; e.traza[5] = m.z;
    e.impacto = { x: m.x, y: q.h, z: m.z, dx, dy, dz, cabeza: m.tipo !== 'mastin' && q.h > m.y + 1.45 };
    if (!traspasa && tapa(e, m, q.i, X, Z, d, u)) return;
    u.corta(e, q.i, BALA); e.congela = P.congela;
  }
  /* El escudo aguanta dos tiros de frente y el tercero lo abre; por debajo no
     tapa. El ronin desvía las balas, menos cuando su aro está dorado o ya se
     lanzó: ahí el tiro lo descoloca y el siguiente lo tumba. */
  function tapa(e, m, i, X, Z, d, u) {
    if (m.abierto > 0) return false;
    const da = (X * m.fx + Z * m.fz) / (d || 1), px = m.x + X / (d || 1) * 0.55, pz = m.z + Z / (d || 1) * 0.55, y = e.impacto.y;
    if (m.tipo === 'escudo') {
      if (e.desl || e.y > m.y + u.C.escAlto + 1.5 || !u.deFrente(m, X, Z, d)) return false;
      if (!(e.t - m.grietaT < P.grietaV)) m.grieta = 0; m.grieta = (m.grieta | 0) + 1; m.grietaT = e.t;
      if (m.grieta < P.grietas) { e.ev.push(['rebota', i, px, y, pz]); return true; }
      m.grieta = 0; m.abierto = P.abierto; e.ev.push(['abre', i, px, y, pz]); return true;
    }
    if (m.tipo !== 'ronin' || !u.enGuardia(m) || da < u.C.ronFrente) return false;
    const T = (m.otra ? u.C.ronOtra : u.C.ronAvisa) * (u.suave(e) ? 1.5 : 1);
    if (m.estado === 'ataca' || m.estado === 'avisa' && T - m.t < P.dorado * (u.suave(e) ? 1.6 : 1)) { m.abierto = P.abierto; m.ap = 0; e.ev.push(['abre', i, px, y, pz]); return true; }
    e.ev.push(['rebota', i, px, y, pz]); return true;
  }

  // ---------- ráfaga: el poder de la pistola ----------
  /* Marca a todos los que se ven delante y les dispara uno por uno. No gasta
     balas y ninguna guardia la tapa. */
  function rafaga(e, en, dt, u) {
    const pide = en.poder && !e.antRafaga; e.antRafaga = en.poder;
    if (pide && e.poder >= 1 && !e.rafaga.length) {
      const cp = coseno(e.alza), fx = -seno(e.giro) * cp, fy = seno(e.alza), fz = -coseno(e.giro) * cp, y = e.y + P.ojo, L = [];
      for (let i = 0; i < e.malos.length; i++) {
        const m = e.malos[i]; if (!m.vivo) continue; const h = m.propio ? m.propio.cuerpo[0] : m.tipo === 'mastin' ? 0.45 : 1.2, X = m.x - e.x, Y = m.y + h - y, Z = m.z - e.z, d = largo(X, Y, Z) || 1;
        if (d > P.rafagaL || (X * fx + Y * fy + Z * fz) / d < P.rafagaC || u.tapado(e, e.x, y, e.z, m.x, m.y + h, m.z)) continue;
        L.push([d, i]);
      }
      if (L.length) { L.sort((a, b) => a[0] - b[0] || a[1] - b[1]); e.rafaga = L.slice(0, P.rafagaN).map(q => q[1]); e.rafagaC = 0.06; e.poder = 0; e.ev.push(['poder', 'rafaga']); }
    }
    if (!e.rafaga.length || (e.rafagaC -= dt) > 0) return;
    const i = e.rafaga.shift(), m = e.malos[i]; e.rafagaC = P.rafagaT; if (!m.vivo) return;
    const y = e.y + (e.h < 1 ? P.ojoBajo : P.ojo), X = m.x - e.x, Y = m.y + (m.propio ? m.propio.cuerpo[0] : m.tipo === 'mastin' ? 0.45 : 1.2) - y, Z = m.z - e.z, d = largo(X, Y, Z) || 1;
    const carga = e.poder; dispara(e, u, X / d, Y / d, Z / d, true); e.poder = carga;      // lo que tumba la ráfaga no la vuelve a cargar
    e.congela = 2;
  }

  // ---------- un paso ----------
  function recarga(e, s) { e.recargaT = s; e.ev.push(['recarga', s]); }
  function arma(e, en, dt, u) {
    for (let k = 0; k < e.blancos.length; k++) { const b = e.blancos[k]; if (b.mecha > 0 && (b.mecha -= dt) <= 0) { e.ev.push(['blanco', k, b.x, b.y, b.z]); explota(e, k, u); } }
    if (e.tiroC > 0) e.tiroC -= dt;
    if (e.tiroB > 0) e.tiroB -= dt;
    e.quieta += dt;
    // el impulso pasa el cargador; a medio recargar, lo apura
    if (e.cargador < P.balas && e.ev.some(q => q[0] === 'impulso')) { if (!(e.recargaT > 0 && e.recargaT <= P.alImpulso)) recarga(e, P.alImpulso); }
    if (e.recargaT > 0) { e.recargaT -= dt; if (e.recargaT <= 0) { e.recargaT = 0; e.cargador = P.balas; e.ev.push(['lista']); } }
    else if (e.cargador < P.balas && (e.cargador === 0 ? e.quieta > 0.12 : e.quieta > P.sola)) recarga(e, P.recarga);
    if (en.recarga && !e.antRecarga && e.cargador < P.balas && !(e.recargaT > 0)) recarga(e, P.recarga);   // R: cuando uno quiera, sin esperar
    e.antRecarga = en.recarga;
    if (en.tajo && !e.antTiro) { e.tiroB = P.bufer; if (e.cargador === 0 && e.tiroC <= 0 && e.recargaT > P.bufer) e.ev.push(['seco']); } e.antTiro = en.tajo;
    rafaga(e, en, dt, u);
    if (e.tiroB > 0 && e.tiroC <= 0 && e.cargador > 0 && !e.rafaga.length) {
      e.tiroB = 0; e.tiroC = P.cadencia; e.quieta = 0; e.cargador--; e.recargaT = 0;       // disparar corta la recarga
      const cp = coseno(e.alza); dispara(e, u, -seno(e.giro) * cp, seno(e.alza), -coseno(e.giro) * cp, false);
    }
    partes(e, dt); saltos(e, dt);
  }
  return { P, inicia, limpio, guarda, arma, muda };
});
