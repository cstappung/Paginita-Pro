/* PROVISORIO de la Base: el combate de la prueba de Nimbo (un solo tipo de
   enemigo). El hilo de Combate reemplaza este archivo entero.
   Para matar a quien juega: `est.herida = 'bala'`; el motor hace el resto.
   Para el frenazo de un corte: `est.congela = 6` (pasos). */
(function (raiz, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else raiz.FiloCombate = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const ALCANCE = 3.3, BALA = 24, APUNTA = .95;
  const largo = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
  let seno, coseno; try { ({ seno, coseno } = require('./motor-movimiento.js')); } catch (_) { ({ seno, coseno } = self.FiloMovimiento); }
  function inicia(e, T) {
    e.malos = T.malos.map(m => ({ tipo: m.tipo, x: m.x, y: m.y, z: m.z, giro: m.giro, vivo: true, sellado: false, ve: false, ap: 0, t: 0, estado: 'quieto' }));
    e.tajoN = 0; e.poder = 0; limpio(e);
  }
  function limpio(e) { e.balas = []; e.tajo = 0; e.tajoV = 0; e.antT = false; }
  const guarda = e => { for (const m of e.malos) if (!m.vivo) m.sellado = true; };
  function revive(e) { limpio(e); for (const m of e.malos) { if (!m.sellado) m.vivo = true; m.ap = m.t = 0; m.ve = false; } }
  // Ángulo entero hacia (x, z) sin atan2: se busca en la tabla.
  function hacia(x, z) { let a = 0, b = 2048; const d = largo(x, 0, z) || 1, c = -z / d; while (b - a > 1) { const m = a + b >> 1; if (coseno(m) > c) a = m; else b = m; } return x > 0 ? 4096 - a & 4095 : a; }
  function combate(e, en, dt) {
    const fx = -seno(e.giro), fz = -coseno(e.giro); if (e.tajo > 0) e.tajo -= dt;
    if (en.tajo && !e.antT && e.tajo <= .06) { e.tajo = .3; e.tajoN++; e.tajoV = .2; e.ev.push(['tajo', e.tajoN]); } e.antT = en.tajo;
    const corta = (m, i, n) => { m.vivo = false; m.ve = false; e.congela = 6; e.ev.push(['corta', i, n]); };
    if (e.tajoV > 0) {
      e.tajoV -= dt;
      e.malos.forEach((m, i) => { if (!m.vivo) return; const X = m.x - e.x, Z = m.z - e.z, d = largo(X, 0, Z); if (d < ALCANCE && Math.abs(m.y - e.y) < 2.2 && (X * fx + Z * fz) / (d || 1) > .35) corta(m, i, e.tajoN); });
      for (const b of e.balas) if (!b.mia) { const X = b.x - e.x, Y = b.y - e.y - 1.4, Z = b.z - e.z; if (largo(X, Y, Z) < 2.8 && X * fx + Z * fz > -.3) { const m = e.malos[b.de], x = m.x - b.x, y = m.y + 1.3 - b.y, z = m.z - b.z, l = largo(x, y, z); b.vx = x / l * 40; b.vy = y / l * 40; b.vz = z / l * 40; b.mia = true; b.v = 0; e.ev.push(['devuelve', b.x, b.y, b.z]); } }
    }
    e.malos.forEach((m, i) => {
      if (!m.vivo) return; const X = e.x - m.x, Y = e.y - m.y, Z = e.z - m.z, d = largo(X, 0, Z); m.giro = hacia(X, Z); m.ve = d < 30 && d > 5.5 && Math.abs(Y) < 6 && Z > -1;
      if (m.ve) { m.t += dt; if (m.t > APUNTA) { m.t = -.55; const l = largo(X, Y - .2, Z); e.balas.push({ x: m.x + X / l * .8, y: m.y + 1.35, z: m.z + Z / l * .8, vx: X / l * BALA, vy: (Y - .2) / l * BALA, vz: Z / l * BALA, v: 0, de: i, mia: false }); e.ev.push(['dispara', i]); } } else m.t = Math.max(0, m.t - dt);
      m.ap = Math.max(0, m.t / APUNTA);
    });
    for (const b of e.balas) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.v += dt; if (b.v > 3) b.fuera = true;
      if (!b.fuera) for (const q of e.cajas) if (b.x > q[0] && b.x < q[3] && b.y > q[1] && b.y < q[4] && b.z > q[2] && b.z < q[5]) { e.ev.push(['chispa', b.x, b.y, b.z]); b.fuera = true; break; }
      if (b.fuera) continue;
      if (b.mia) e.malos.forEach((m, i) => { if (m.vivo && largo(b.x - m.x, 0, b.z - m.z) < .6) { corta(m, i, 9); b.fuera = true; } });
      else if (e.dash <= 0 && largo(b.x - e.x, 0, b.z - e.z) < .34 && b.y > e.y && b.y < e.y + e.h) { e.herida = 'bala'; b.fuera = true; }
    }
    if (e.balas.some(b => b.fuera)) e.balas = e.balas.filter(b => !b.fuera);
  }
  return { inicia, combate, guarda, revive };
});
