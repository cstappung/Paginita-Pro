/* PROVISORIO de la Base: el movimiento de la prueba de Nimbo, sin Math.sin.
   El hilo de Movimiento reemplaza este archivo entero (solo muros en ±x). */
(function (raiz, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else raiz.FiloMovimiento = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const DT = 1 / 120;
  const K = Object.freeze({ corre: 10.5, aire: 9.5, acel: 95, acelAire: 34, g: 22, salto: 8.4, desliz: 15.5, deslizMin: 7, roce: 6, muroVel: 12.8, muroT: 1.7, muroG: 2.6, muroSalto: 8.2, muroLado: 7.6, dash: 30, dashT: .15, dashEspera: .7, lento: .22, lentoMax: .9, coyote: .11, buffer: .13, r: .36, alto: 1.75, bajo: .8 });
  // Tabla de seno con sumas y productos: igual en todos los navegadores.
  const TABLA = new Float64Array(4096), PI = 3.141592653589793;
  for (let i = 0; i <= 1024; i++) { const x = i * PI / 2048, q = x * x; let t = x, s = x; for (let k = 1; k < 13; k++) { t = -t * q / ((2 * k) * (2 * k + 1)); s += t; } if (i === 1024) s = 1; TABLA[i] = s; TABLA[2048 - i] = s; if (i) { TABLA[4096 - i] = -s; TABLA[2048 + i] = -s; } }
  TABLA[0] = TABLA[2048] = 0;
  const seno = a => TABLA[a & 4095], coseno = a => TABLA[a + 1024 & 4095];
  const largo = (x, y, z) => Math.sqrt(x * x + y * y + z * z);

  function inicia(e) { Object.assign(e, { vx: 0, vy: 0, vz: 0, h: K.alto, suelo: true, desl: false, muro: 0, nx: 0, nz: 0, muroT: 0, muroUlt: 0, coy: 0, coyM: 0, buf: 0, sepa: 0, dash: 0, dashC: 0, lento: 0, lentoQ: K.lentoMax, dx: 0, dy: 0, dz: 0, antS: false, antI: false }); }
  const toca = (b, x, y, z, h) => x + K.r > b[0] && x - K.r < b[3] && y + h > b[1] && y < b[4] && z + K.r > b[2] && z - K.r < b[5];
  const libre = (e, x, y, z, h) => { for (const b of e.cajas) if (toca(b, x, y, z, h)) return false; return true; };
  function choca(e, dt) {
    let dx = e.vx * dt, dy = e.vy * dt, dz = e.vz * dt, suelo = false; const n = Math.max(1, Math.ceil(largo(dx, dy, dz) / .2)); dx /= n; dy /= n; dz /= n;
    for (let i = 0; i < n; i++) {
      e.x += dx; for (const b of e.cajas) if (toca(b, e.x, e.y, e.z, e.h)) { if (b[4] - e.y < .36 && e.suelo) { e.y = b[4] + 1e-4; continue; } e.x = dx > 0 ? b[0] - K.r - 1e-4 : b[3] + K.r + 1e-4; dx = 0; e.vx = 0; }
      e.z += dz; for (const b of e.cajas) if (toca(b, e.x, e.y, e.z, e.h)) { if (b[4] - e.y < .5) { e.y = b[4] + 1e-4; continue; } e.z = dz > 0 ? b[2] - K.r - 1e-4 : b[5] + K.r + 1e-4; dz = 0; e.vz = 0; }
      e.y += dy; for (const b of e.cajas) if (toca(b, e.x, e.y, e.z, e.h)) { if (dy <= 0) { e.y = b[4] + 1e-4; suelo = true; } else e.y = b[1] - e.h - 1e-4; dy = 0; e.vy = 0; }
    }
    return suelo || e.vy <= 0 && !libre(e, e.x, e.y - .03, e.z, e.h);
  }
  function muroCerca(e) { for (const s of [-1, 1]) for (const b of e.cajas) if (b[5] - b[2] >= 4 && b[4] > e.y + 1.2 && toca(b, e.x + s * .32, e.y + .3, e.z, e.h - .5)) return s; return 0; }
  function lanza(e, en) {
    const p = Math.trunc(e.alza * 3 / 4), cp = coseno(p), s = seno(e.giro), c = coseno(e.giro); let x = -s * cp, y = seno(p), z = -c * cp;
    if (e.suelo && y < 0) y = 0; if (en.ax && !en.az) { x = c * en.ax; z = -s * en.ax; y = 0; }
    e.dash = K.dashT; e.dashC = K.dashEspera; e.dx = x; e.dy = y; e.dz = z; e.muro = 0; e.lento = 0; e.ev.push(['impulso']);
  }
  function escala(e, en) {
    const quiere = en.impulso && !e.antI, suelta = !en.impulso && e.antI; e.antI = en.impulso;
    if (quiere && e.dashC <= 0) { if (e.suelo) lanza(e, en); else { e.lento = 1; e.ev.push(['lento']); } }
    if (e.lento) { e.lentoQ -= DT; if (suelta || e.lentoQ <= 0 || e.suelo) lanza(e, en); else return DT * K.lento; }
    else e.lentoQ = Math.min(K.lentoMax, e.lentoQ + DT * .6);
    return DT;
  }
  function mueve(e, en, dt) {
    const s = seno(e.giro), c = coseno(e.giro); e.dashC -= dt; e.buf -= dt; e.coy -= dt; e.sepa -= dt;
    if (en.salta && !e.antS) e.buf = K.buffer; e.antS = en.salta;
    let wx = c * en.ax + s * en.az, wz = -s * en.ax + c * en.az; const L = largo(wx, 0, wz); if (L > 1) { wx /= L; wz /= L; }
    if (e.dash > 0) { e.dash -= dt; e.vx = e.dx * K.dash; e.vy = e.dy * K.dash; e.vz = e.dz * K.dash; if (e.dash <= 0) { e.vx = e.dx * 13.5; e.vz = e.dz * 13.5; e.vy = e.dy * 8; } }
    else if (e.muro) {
      e.muroT -= dt; const b = muroCerca(e);
      if (b !== e.muro || e.muroT <= 0 || en.az > -.1 && !en.ax) { e.muroUlt = e.coyM = e.muro; e.muro = 0; e.coy = K.coyote * 1.4; }
      else { const d = e.vz > 0 ? 1 : -1; e.vz += (d * K.muroVel - e.vz) * Math.min(1, dt * 8); e.vx = e.muro * 1.5; e.vy = Math.max(-3, e.vy - K.muroG * dt); }
    } else if (e.suelo) {
      const v = largo(e.vx, 0, e.vz);
      if (en.desliza && !e.desl && v > 5) { const k = Math.max(K.desliz, v) / v; e.vx *= k; e.vz *= k; e.desl = true; e.ev.push(['desliza']); }
      if (e.desl) { const w = largo(e.vx, 0, e.vz), k = Math.max(0, w - K.roce * dt) / (w || 1); e.vx = e.vx * k + wx * 6 * dt; e.vz *= k; if ((!en.desliza || w < K.deslizMin) && libre(e, e.x, e.y + .01, e.z, K.alto)) e.desl = false; }
      else { const x = wx * K.corre - e.vx, z = wz * K.corre - e.vz, m = largo(x, 0, z), q = Math.min(m, K.acel * dt) / (m || 1); e.vx += x * q; e.vz += z * q; }
    } else { const v0 = Math.max(K.aire, largo(e.vx, 0, e.vz)); e.vx += wx * K.acelAire * dt; e.vz += wz * K.acelAire * dt; const v = largo(e.vx, 0, e.vz); if (v > v0) { e.vx *= v0 / v; e.vz *= v0 / v; } e.vy -= K.g * dt; }
    if (e.buf > 0) {
      if (e.muro || e.coy > 0 && e.coyM) { const m = e.muro || e.coyM; e.vy = K.muroSalto; e.vx = -m * K.muroLado; e.muroUlt = m; e.muro = e.coyM = 0; e.buf = e.coy = 0; e.sepa = .25; e.ev.push(['saltoMuro']); }
      else if (e.suelo || e.coy > 0) { e.vy = K.salto; e.suelo = false; e.buf = e.coy = 0; e.desl = false; e.ev.push(['salto']); }
    }
    e.h = e.desl || e.suelo && en.desliza ? K.bajo : e.h < K.alto && !libre(e, e.x, e.y + .01, e.z, K.alto) ? K.bajo : K.alto;
    const vy = e.vy, antes = e.suelo; e.suelo = choca(e, dt);
    if (e.suelo) { if (!antes) e.ev.push(['cae', -vy]); if (e.vy < 0) e.vy = 0; e.muro = e.muroUlt = e.coyM = 0; }
    else {
      if (antes && e.vy <= 0) { e.coy = K.coyote; e.coyM = 0; } if (!en.desliza) e.desl = false;
      if (!e.muro && e.dash <= 0 && e.sepa <= 0 && en.az < -.1) { const m = muroCerca(e); if (m && m !== e.muroUlt && Math.abs(e.vz) > 4) { e.muro = m; e.muroT = K.muroT; e.vy = Math.max(e.vy * .35, 1.2); e.ev.push(['muro', m]); } }
    }
    e.nx = -e.muro; e.nz = 0;
  }
  return { K, DT, seno, coseno, inicia, escala, mueve };
});
