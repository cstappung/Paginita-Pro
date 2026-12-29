// FILO — robot: recorre un trazado siguiendo su «ruta». Lo usan las pruebas,
// la demostración y quien necesite una carrera completa sin jugarla.
// No es parte del motor: solo produce entradas (enteros), así que aquí sí se
// puede usar Math.atan2.
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.FiloRobot = fabrica();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VUELTA = 4096, RAD = VUELTA / (2 * Math.PI);
  const corto = a => ((a + VUELTA * 1.5) % VUELTA + VUELTA) % VUELTA - VUELTA / 2;

  function crea(trazado) {
    const ruta = trazado.ruta;
    const m = { i: 0, giro: trazado.inicio.giro || 0, alza: 0, desliza: false, salta: 0, impulso: 0, espera: 0, n: 0 };
    const en = { ax: 0, az: -1, giro: 0, alza: 0, salta: false, desliza: false, impulso: false, tajo: false, poder: false, recarga: false };

    // Al revivir retoma la ruta desde el tramo más cercano al punto.
    m.ubica = est => {
      let mejor = 0, d0 = 1e9;
      for (let i = 0; i < ruta.length; i++) {
        const d = Math.abs(ruta[i][0] - est.x) + Math.abs(ruta[i][2] - est.z) + Math.abs(ruta[i][1] - est.y) * 2;
        if (d < d0) { d0 = d; mejor = i; }
      }
      m.i = mejor; m.giro = est.giro; m.desliza = false; m.salta = m.impulso = 0;
    };

    m.lee = est => {
      let p = ruta[Math.min(m.i, ruta.length - 1)];
      const dx = p[0] - est.x, dz = p[2] - est.z, d = Math.hypot(dx, dz);
      const v = Math.hypot(est.vx, est.vz) || 1;
      const pasado = d < 5 && !(est.arma === 'pistola' && p[3] === 'salta' && v < 2) && (dx * est.vx + dz * est.vz) / v < 0.12;
      if (m.i < ruta.length && (d < 0.35 || pasado)) {
        const haz = p[3]; m.i++;
        m.desliza = haz === 'desliza';
        if (haz === 'salta') m.salta = 6;
        if (haz === 'impulso') m.impulso = 3;
        p = ruta[Math.min(m.i, ruta.length - 1)];
      }
      let tx = p[0], tz = p[2];
      en.tajo = false; if (m.espera > 0) m.espera--;
      /* Pelea como se espera de una persona: vuela a quien quedó abierto, se
         desliza contra una guardia de frente y espera el dorado del Ronin. */
      let duelo = false, barre = false; const pistola = est.arma === 'pistola', maza = est.arma === 'martillo';
      if (maza) m.maza(est);
      if (!pistola && !maza) for (const q of est.malos || []) {
        if (!q.vivo) continue;
        const X = q.x - est.x, Z = q.z - est.z, D = Math.hypot(X, Z), Y = Math.abs(q.y - est.y);
        const mira = (-X * Math.sin(m.giro / RAD) - Z * Math.cos(m.giro / RAD)) / (D || 1);
        if (q.abierto > 0) { if (D < 8.5 && Y < 4 && mira > 0.8 && !m.espera && !(est.dash > 0)) { en.tajo = true; m.espera = 14; } continue; }
        const alFrente = -X * q.fx - Z * q.fz > 0;
        if (q.tipo === 'ronin' && Y < 1.2 && D < 9 && alFrente && ['acecha', 'avisa', 'ataca'].includes(q.estado)) {
          if (D < 5) { duelo = true; tx = q.x; tz = q.z; } if (q.estado === 'ataca' && !m.espera) { en.tajo = true; m.espera = 14; } continue;
        }
        if (q.guarda && Y < 0.7 && D < 5 && mira > 0.5 && alFrente && est.suelo) {
          tx = q.x; tz = q.z; duelo = true; barre = true;
          if (!est.desl) { if (q.estado === 'golpe' && q.ap > 0.86 && !m.espera) { en.tajo = true; m.espera = 14; } continue; }
        }
        if (D < 3.1 && Y < 2.4 && !m.espera) { en.tajo = true; m.espera = 34; tx = q.x; tz = q.z; }
      }
      if (!pistola && !maza) for (const b of est.balas || []) if (!duelo && !b.mia && Math.hypot(b.x - est.x, b.z - est.z) < 3 && !m.espera) { en.tajo = true; m.espera = 34; }
      // Pórticos del tren: bajo una viga se desliza, un cable se salta y un
      // brazo se esquiva por el otro lado.
      let agacha = false; const mv = est.trazado && est.trazado.moviles;
      if (mv) for (const c of est.moviles) {
        const falta = est.z - c[5], seg = falta / (mv.v + Math.max(0, -est.vz));
        if (falta < -1.2 || seg > 1.5 || c[0] > est.x + 0.6 || c[3] < est.x - 0.6 || c[4] < est.y + 0.1 || c[1] > est.y + 1.75) continue;
        if (c[6] === 'viga') { if (seg < 0.32) agacha = true; }
        else if (c[6] === 'cable') { if (seg < 0.4 && est.suelo && !m.salta) m.salta = 6; }
        else { tx = c[0] < -2 ? c[3] + 0.9 : c[0] - 0.9; tz = est.z - 5; }
      }
      const quiere = Math.atan2(-(tx - est.x), -(tz - est.z)) * RAD; let meta = quiere, alza = 0;
      const a = pistola && !(p[3] && p[3] !== 'desliza' && d < 3.5 && !est.suelo) && m.salta <= 0 && m.impulso <= 0 && est.cargador > 0 ? m.blanco(est) : null;
      if (a) { meta = Math.atan2(-(a.x - est.x), -(a.z - est.z)) * RAD; alza = Math.atan2(a.y - est.y - (est.h < 1 ? 0.6 : 1.62), Math.hypot(a.x - est.x, a.z - est.z)) * RAD; }
      const falta = corto(meta - m.giro), sube = alza - m.alza, k = a ? 0.2 : 0.12;
      m.giro += Math.max(-26, Math.min(26, falta * k)); m.alza += Math.max(-26, Math.min(26, sube * k));
      // sin balas y con espacio por delante: un impulso las repone
      if (pistola && (!est.cargador || est.cargador < 3 && !a) && est.suelo && est.dashC <= 0 && !p[3] && d > 7 && Math.abs(falta) < 60 && !m.impulso && !m.salta) m.impulso = 3;
      if (a && !a.calla && Math.abs(falta) < 14 && Math.abs(sube) < 14 && !m.espera && est.cargador > 0) { en.tajo = true; m.espera = 24; }
      en.giro = Math.round(m.giro) & (VUELTA - 1); en.alza = Math.round(m.alza);
      en.salta = m.salta > 0; if (m.salta > 0) m.salta--;
      en.impulso = m.impulso > 0; if (m.impulso > 0) m.impulso--;
      en.desliza = m.desliza || agacha || barre; en.ax = 0; en.az = -1;
      if (pistola) {                           // corre hacia la ruta aunque esté mirando a otro lado
        const s = Math.sin(m.giro / RAD), c = Math.cos(m.giro / RAD), l = Math.hypot(tx - est.x, tz - est.z) || 1, x = (tx - est.x) / l, z = (tz - est.z) / l;
        en.ax = Math.round((c * x - s * z) * 8) / 8; en.az = Math.round((s * x + c * z) * 8) / 8;
        /* Frente a algo cerrado, o a un ronin en guardia, espera; así mide también al que llega tarde. */
        if (m.tapado(est) || a && a.espera) en.ax = en.az = 0;
      }
      if (est.reglas && est.reglas.robot) est.reglas.robot(est, en, m);   // lo que sabe hacer quien juega en esa zona de «Sin fin»
      return en;
    };
    /* Con la maza el golpe sale tarde: se lanza cuando el rival va a estar a mano. */
    m.maza = est => {
      if (m.espera || est.tajo > 0) return;
      for (const b of est.balas) if (!b.mia) { const d = Math.hypot(b.x - est.x, b.z - est.z); if (d < 7 && d > 2) { en.tajo = true; m.espera = 30; return; } }
      for (const q of est.malos) {
        if (!q.vivo || Math.abs(q.y - est.y) > 2.2) continue;
        const X = q.x - est.x, Z = q.z - est.z, D = Math.hypot(X, Z) || 1, mira = (-X * Math.sin(m.giro / RAD) - Z * Math.cos(m.giro / RAD)) / D;
        const cierra = ((est.vx - (q.vx || 0)) * X + (est.vz - (q.vz || 0)) * Z) / D;
        if (D - Math.max(0, cierra) * 0.2 < 3.4 && mira > -0.05) { en.tajo = true; m.espera = 30; return; }
      }
    };
    // ---- con pistola: a qué le apunta
    const libre = (est, x, y, z, X, Y, Z) => {
      const o = [x, y, z], D = [X - x, Y - y, Z - z];
      for (const q of est.cajas) { let a = 0, b = 0.985; for (let k = 0; k < 3 && a <= b; k++) { if (Math.abs(D[k]) < 1e-9) { if (o[k] <= q[k] || o[k] >= q[k + 3]) b = -1; continue; } const u = (q[k] - o[k]) / D[k], v = (q[k + 3] - o[k]) / D[k]; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); } if (a < b) return false; }
      return true;
    };
    /* Primero lo que cierra el paso, después el rival más cercano. */
    m.blanco = est => {
      let mejor = null, nota = 1e9; const y0 = est.y + (est.h < 1 ? 0.6 : 1.62), p = ruta[Math.min(m.i, ruta.length - 1)], lx = p[0] - est.x, lz = p[2] - est.z, l = Math.hypot(lx, lz) || 1, tapado = m.tapado(est); let cierra = tapado;   // frente a algo cerrado mira también hacia atrás
      const mira = (x, y, z, lejos, extra, espera) => {
        const X = x - est.x, Z = z - est.z, d = Math.hypot(X, Z), n = d + extra; if (d > lejos || n >= nota || (X * lx + Z * lz) / (d * l || 1) < (cierra ? -2 : extra < 0 ? -0.2 : 0.2) || !libre(est, est.x, y0, est.z, x, y, z)) return;
        nota = n; mejor = { x, y, z, espera: espera && d < 9 && est.suelo, calla: espera };
      };
      for (const b of est.balas) if (!b.mia && Math.hypot(b.x - est.x, b.z - est.z) < 12) mira(b.x, b.y, b.z, 12, -60);
      for (const b of est.blancos) if (b.vivo && b.tipo === 'bidon') { const L = est.malos.filter(q => q.vivo && Math.hypot(q.x - b.x, q.z - b.z) < 5.2 && Math.abs(q.y - b.y) < 2); if (L.length > 1 || L.some(q => q.tipo === 'escudo')) mira(b.x, b.y, b.z, 30, -20); }
      for (const b of est.blancos) if (b.vivo && b.tipo !== 'bidon') mira(b.x, b.y, b.z, m.lejos || 34, -40);
      for (const q of est.malos) if (q.vivo) { const cubre = q.tipo === 'ronin' && !(q.abierto > 0), d = cubre ? 12 : 30, encima = !cubre && Math.abs(q.y - est.y) < 2 && Math.hypot(q.x - est.x, q.z - est.z) < (q.tipo === 'mastin' ? 9 : 5); if (encima) cierra = true; mira(q.x, q.y + (q.tipo === 'mastin' ? 0.45 : 1.2), q.z, d, encima ? -60 : cubre && (q.estado === 'avisa' || q.estado === 'ataca') ? -20 : cubre ? 30 : 0, cubre && q.estado !== 'ataca' && !(q.estado === 'avisa' && q.ap > 0.55)); cierra = tapado; }
      return mejor;
    };
    m.tapado = est => est.suelo && est.partes.some(p => { const c = p.caja; if (p.tipo !== 'cortina') return p.t < p.T * 0.6 && Math.hypot(Math.max(c[0] - est.x, 0, est.x - c[3]), Math.max(c[2] - est.z, 0, est.z - c[5])) < 6 && Math.abs(c[1] + p.va[1] * (p.t < 0 ? 1 : 0) - est.y) < 7; return p.t < 0 && est.x > c[0] - 2.4 && est.x < c[3] + 2.4 && est.z > c[2] - 2.4 && est.z < c[5] + 2.4 && est.y < c[4]; });
    return m;
  }
  return { crea };
});
