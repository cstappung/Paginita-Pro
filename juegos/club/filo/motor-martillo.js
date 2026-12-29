/* Motor de FILO: la maza («Mazo de Nimbo»). La llama motor-combate.js cuando
   `est.arma` es 'martillo', con las mismas prohibiciones que motor.js.

   La maza no rodea la guardia: la aplasta. A cambio es lenta y el golpe se
   anuncia: hay que lanzarlo ANTES de tener al rival encima.
   - Clic en el piso: barrido ancho a dos manos. Sale a los 0,17 s y barre casi
     media vuelta. Vigías y mastines salen volando y botan como bolos a los que
     tengan detrás. Escudos y ronins en guardia salen despedidos con la guardia
     rota: el segundo golpe los termina.
   - Clic en el aire: martillazo. Cae en picada sobre quien esté cerca de la mira
     y la onda abre el piso; mientras más alto, más ancha. Sin piso abajo no hay
     martillazo: sale el barrido.
   - La cabeza tapa: desde que se levanta la maza hasta que termina de pasar,
     las balas que vienen de frente rebotan en el fierro, y las que pilla el
     barrido vuelven a quien las disparó. Así se avanza contra los vigías. Si el
     golpe le dio a alguien tapa hasta el final; si fue al aire, el descanso
     queda descubierto: ese es el precio de golpear por golpear.
   - Poder, Terremoto: una grieta corre 17 m por el piso y se lleva a todos los
     de la línea, con escudo o sin él. Se corta donde se acaba el piso. */
(function (raiz, f) {
  if (typeof module === 'object' && module.exports) module.exports = f(require('./motor-movimiento.js'));
  else raiz.FiloMartillo = f(raiz.FiloMovimiento);
})(typeof self !== 'undefined' ? self : this, function (mov) {
  'use strict';
  const { seno, coseno, recarga } = mov;
  const M = {
    sale: 0.17, dura: 0.12, vuelve: 0.31, bufer: 0.24, alcance: 3.9, abre: -0.12, alto: 2.5, congela: 11, tira: 1.8, tapa: 0.18, tapaT: 0.22, tapaR: 3,
    bolosL: 6, bolosA: 1.25, bolosV: 11, lanza: 13,
    // martillazo: caída, onda y lo que suma cada metro de altura
    caeV: 25, caeMin: 0.8, caeTope: 16, guia: 8.5, guiaMira: 0.62, guiaV: 17, onda: 3.3, ondaMas: 0.38, ondaTope: 3.2, mata: 0.62, descansa: 0.36,
    // terremoto
    terreAvisa: 0.2, terreV: 44, terreL: 17, terreR: 1.7, terreAlto: 2.4,
  };
  const MAZAZO = -5;
  const abs = Math.abs, min = Math.min, max = Math.max;
  const largo = (x, z) => Math.sqrt(x * x + z * z);

  function limpio(e) { e.maza = 0; e.mazaT = 0; e.mazaY = 0; e.grieta = null; e.terre = 0; }

  /* Cae y sale volando hacia (dx, dz); los que estaban detrás, al suelo. */
  function mata(e, i, dx, dz, u) {
    const v = e.malos[i], x = v.x, y = v.y, z = v.z;
    e.impacto = [dx, dz]; if (!u.corta(e, i, MAZAZO)) return; e.congela = M.congela;
    for (let k = 0; k < e.malos.length; k++) {
      const m = e.malos[k]; if (!m.vivo || m.lanzado || abs(m.y - y) > 1.4) continue;
      const X = m.x - x, Z = m.z - z, a = X * dx + Z * dz, l = abs(X * dz - Z * dx);
      if (a > 0 && a < M.bolosL && l < M.bolosA) u.rompe(e, m, k, 'bolos', dx * M.bolosV, dz * M.bolosV);
    }
  }
  const pega = (e, m, i, dx, dz, u) => {
    m.golpe = e.tajoN; e.tajoDio = true;
    if ((m.tipo === 'escudo' || m.tipo === 'ronin') && m.abierto <= 0) { u.rompe(e, m, i, 'mazazo', dx * M.lanza, dz * M.lanza); e.congela = M.congela; recarga(e); }
    else mata(e, i, dx, dz, u);
  };

  function barrido(e, dt, u) {
    const fx = -seno(e.giro), fz = -coseno(e.giro), k = u.suave(e) ? 1.5 : 1, ojo = e.y + e.h * 0.85;
    const antes = e.tajoP - dt; if (e.tajoP < M.sale || antes >= M.sale + M.dura * k) return;
    if (antes < M.sale) { e.ev.push(['mazo', e.tajoN]); if (e.suelo && e.dash <= 0 && !e.desl) { e.vx += fx * M.tira; e.vz += fz * M.tira; } }
    for (let i = 0; i < e.malos.length; i++) {
      const m = e.malos[i]; if (!m.vivo || m.golpe === e.tajoN) continue;
      const X = m.x - e.x, Z = m.z - e.z, Y = m.y + u.cuerpo(m)[0] - e.y - 1.1, d = largo(X, Z), l = d || 1;
      if (d > M.alcance || abs(Y) > M.alto || d > 0.8 && (X * fx + Z * fz) / d < M.abre) continue;
      if (u.tapado(e, e.x, ojo, e.z, m.x, m.y + u.cuerpo(m)[0], m.z)) continue;
      // sale hacia afuera, pero siempre algo hacia adelante: así sigue a la vista
      const x = X / l + fx * 1.2, z = Z / l + fz * 1.2, q = largo(x, z) || 1;
      pega(e, m, i, x / q, z / q, u);
    }
    for (const b of e.balas) {
      if (b.mia) continue;
      const X = b.x - e.x, Z = b.z - e.z; if (largo(X, Z) > 3.4 || X * fx + Z * fz < -0.3) continue;
      const m = e.malos[b.de]; let x = fx, y = 0, z = fz; b.mia = true; b.v = 0; e.tajoDio = true;
      if (m && m.vivo) { x = m.x - b.x; y = m.y + 1.3 - b.y; z = m.z - b.z; const l = Math.sqrt(x * x + y * y + z * z) || 1; x /= l; y /= l; z /= l; }
      b.vx = x * u.C.vuelve; b.vy = y * u.C.vuelve; b.vz = z * u.C.vuelve; e.ev.push(['devuelve', b.x, b.y, b.z]);
    }
  }

  /* Mientras la maza va delante del cuerpo, las balas de frente rebotan. */
  function tapa(e, u) {
    if (!(e.maza === 2 || e.terre > 0 || e.maza === 3 && (e.tajoDio || e.tajo > M.descansa - M.tapaT) || e.maza === 1 && (e.tajoDio || e.tajoP < M.sale + M.dura + M.tapa * (u.suave(e) ? 2 : 1)))) return;
    const fx = -seno(e.giro), fz = -coseno(e.giro);
    for (const b of e.balas) {
      if (b.mia) continue;
      const X = b.x - e.x, Z = b.z - e.z, d = largo(X, Z); if (d > M.tapaR || d > 0.6 && (X * fx + Z * fz) / d < 0.2) continue;
      const k = e.tajoN % 2 ? 1 : -1; b.mia = true; b.v = 0; b.pierde = true;
      b.vx = (coseno(e.giro) * k + fx * 0.4) * 14; b.vz = (-seno(e.giro) * k + fz * 0.4) * 14; b.vy = 16; e.ev.push(['desvia', b.x, b.y, b.z]);
    }
  }

  /* Piso más alto bajo los pies, hasta `baja` metros. */
  const suelo = (e, x, z, y, baja) => {
    let p = null; for (const q of e.cajas) if (q[4] <= y + 0.15 && q[4] >= y - baja && x > q[0] && x < q[3] && z > q[2] && z < q[5] && (p === null || q[4] > p)) p = q[4];
    return p;
  };
  /* ¿Se puede caer aquí? Si hay un rival cerca de la mira, cae hacia él. */
  function picada(e, u) {
    const fx = -seno(e.giro), fz = -coseno(e.giro), aqui = suelo(e, e.x, e.z, e.y, M.caeTope);
    let vx = e.vx * 0.55, vz = e.vz * 0.55, nota = 1e9, va = false;
    for (const m of e.malos) {
      if (!m.vivo) continue;
      const X = m.x - e.x, Z = m.z - e.z, d = largo(X, Z), alto = e.y - m.y;
      if (d > M.guia || alto < -0.6 || alto > M.caeTope || d > 0.8 && (X * fx + Z * fz) / d < M.guiaMira || d > nota || suelo(e, m.x, m.z, m.y, 0.6) === null) continue;
      if (u.tapado(e, e.x, e.y + e.h * 0.85, e.z, m.x, m.y + 1, m.z)) continue;
      const falta = max(0, d - 1.3), t = max(0.1, max(0.4, alto) / M.caeV), v = min(M.guiaV, falta / t); nota = d; va = true;
      vx = X / (d || 1) * v; vz = Z / (d || 1) * v;
    }
    if (!va && (aqui === null || e.y - aqui < M.caeMin)) return false;
    e.maza = 2; e.mazaT = 0; e.mazaY = e.y; e.mazaX = vx; e.mazaZ = vz; e.tajo = 1; e.tajoP = 0; e.tajoDio = false; e.tajoN++;
    e.lento = 0; e.muro = 0; e.trepa = 0; e.desl = false; e.dash = 0; e.vy = -M.caeV;
    e.ev.push(['picada', e.tajoN]); return true;
  }
  function onda(e, u) {
    const cae = max(0, e.mazaY - e.y), R = M.onda + min(M.ondaTope, cae * M.ondaMas) + (u.suave(e) ? 0.6 : 0);
    e.maza = 3; e.tajo = M.descansa; e.vx *= 0.35; e.vz *= 0.35; e.congela = M.congela;
    e.ev.push(['martillazo', e.x, e.y, e.z, R]);
    for (let i = 0; i < e.malos.length; i++) {
      const m = e.malos[i]; if (!m.vivo) continue;
      const X = m.x - e.x, Z = m.z - e.z, d = largo(X, Z), l = d || 1; if (d > R || abs(m.y - e.y) > 1.9) continue;
      if (u.tapado(e, e.x, e.y + 1, e.z, m.x, m.y + 1, m.z)) continue;
      const x = d > 0.3 ? X / l : -seno(e.giro), z = d > 0.3 ? Z / l : -coseno(e.giro);
      if (d < R * M.mata || m.abierto > 0) { m.golpe = e.tajoN; e.tajoDio = true; if ((m.tipo === 'escudo' || m.tipo === 'ronin') && m.abierto <= 0 && d > 1.9) pega(e, m, i, x, z, u); else mata(e, i, x, z, u); }
      else if (!m.lanzado) { m.golpe = e.tajoN; e.tajoDio = true; u.rompe(e, m, i, 'onda', x * 7, z * 7); }
    }
    for (const b of e.balas) if (!b.mia && largo(b.x - e.x, b.z - e.z) < R) b.fuera = true;
    recarga(e);
  }

  /* Terremoto: levanta la maza un instante y la descarga hacia adelante. */
  function poder(e, en, dt, u) {
    const pide = en.poder && !e.antPoder; e.antPoder = en.poder;
    if (pide && e.poder >= 1 && !e.terre && !e.grieta && suelo(e, e.x, e.z, e.y, 6) !== null) {
      e.poder = 0; e.terre = M.terreAvisa; e.maza = 0; e.tajo = M.terreAvisa + M.descansa; e.tajoP = 9; e.tajoB = 0; e.ev.push(['poder', 'terremoto']);
    }
    if (e.terre > 0) {
      e.terre -= dt; if (!e.suelo) { e.vy = min(e.vy, -18); e.terre = max(e.terre, 0.001); }
      if (e.terre <= 0) { e.terre = 0; const x = -seno(e.giro), z = -coseno(e.giro); e.grieta = { x: e.x, y: e.y, z: e.z, dx: x, dz: z, l: 0, x0: e.x, z0: e.z }; e.congela = M.congela; e.ev.push(['terremoto', e.x, e.y, e.z, x, z]); }
    }
    const g = e.grieta; if (!g) return;
    const a = M.terreV * dt; g.l += a; g.x += g.dx * a; g.z += g.dz * a;
    const p = suelo(e, g.x, g.z, g.y + 0.6, 2.2); if (p === null || g.l > M.terreL) { e.ev.push(['grieta', g.x, g.y, g.z]); e.grieta = null; return; }
    g.y = p;
    for (let i = 0; i < e.malos.length; i++) {
      const m = e.malos[i]; if (!m.vivo || abs(m.y - g.y) > M.terreAlto) continue;
      const X = m.x - g.x0, Z = m.z - g.z0, s = X * g.dx + Z * g.dz, l = X * g.dz - Z * g.dx;
      if (s < -0.5 || s > g.l + 0.8 || abs(l) > M.terreR) continue;
      const q = l < 0 ? -0.45 : 0.45, x = g.dx + g.dz * q, z = g.dz - g.dx * q, L = largo(x, z) || 1; mata(e, i, x / L, z / L, u);
    }
  }

  function arma(e, en, dt, u) {
    poder(e, en, dt, u);
    if (e.tajo > 0 && e.maza !== 2) e.tajo -= dt; if (e.tajoB > 0) e.tajoB -= dt;
    if (en.tajo && !e.antTajo) e.tajoB = M.bufer; e.antTajo = en.tajo;
    if (e.maza !== 1) tapa(e, u);
    if (e.maza === 3 && e.tajo <= 0) e.maza = 0;
    if (e.maza === 2) {                        // en picada: manda la maza
      e.mazaT += dt; e.tajoP = 0;
      if (e.suelo) { onda(e, u); return; }
      if (e.dash > 0 || e.trepa > 0 || e.muro || e.mazaT > 0.75) { e.maza = 0; e.tajo = 0.1; return; }   // el impulso la corta; y nadie cae para siempre
      e.vx = e.mazaX; e.vz = e.mazaZ; e.vy = -M.caeV; return;
    }
    if (e.tajoP < 9) e.tajoP += dt;
    if (e.tajoB > 0 && e.tajo <= 0 && !e.terre) {
      e.tajoB = 0;
      if (!e.suelo && !e.muro && e.dash <= 0 && picada(e, u)) return;
      e.maza = 1; e.tajo = M.sale + M.dura + M.vuelve; e.tajoP = 0; e.tajoDio = false; e.tajoN++; e.ev.push(['tajo', e.tajoN]);
    }
    if (e.maza === 1) { barrido(e, dt, u); tapa(e, u); if (e.tajo <= 0) e.maza = 0; }
  }
  return { M, MAZAZO, limpio, arma };
});
