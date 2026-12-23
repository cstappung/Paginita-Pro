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
    const en = { ax: 0, az: -1, giro: 0, alza: 0, salta: false, desliza: false, impulso: false, tajo: false, poder: false };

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
      const pasado = d < 5 && (dx * est.vx + dz * est.vz) / v < 0.12;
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
      let duelo = false, barre = false;
      for (const q of est.malos || []) {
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
      for (const b of est.balas || []) if (!duelo && !b.mia && Math.hypot(b.x - est.x, b.z - est.z) < 3 && !m.espera) { en.tajo = true; m.espera = 34; }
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
      const quiere = Math.atan2(-(tx - est.x), -(tz - est.z)) * RAD, falta = corto(quiere - m.giro);
      m.giro += Math.max(-26, Math.min(26, falta * 0.12));
      en.giro = Math.round(m.giro) & (VUELTA - 1); en.alza = 0;
      en.salta = m.salta > 0; if (m.salta > 0) m.salta--;
      en.impulso = m.impulso > 0; if (m.impulso > 0) m.impulso--;
      en.desliza = m.desliza || agacha || barre; en.ax = 0; en.az = -1;
      return en;
    };
    return m;
  }
  return { crea };
});
