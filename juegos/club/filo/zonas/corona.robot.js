/* FILO — el robot de ../robot.js, que además sabe darse vuelta: para las pruebas
   y las medidas de La Corona. No es parte del motor. Entiende en la ruta
   'voltea' (salta y se da vuelta), 'gira' (se da vuelta, ya en el aire) y
   'derecho' (vuelve al piso, si anda por el techo).
   `lee(est)` después de cada paso necesita ver est.ev del paso anterior. */
'use strict';
const R = require('../robot.js');
module.exports.crea = (trazado, motor) => {
  const r = R.crea(trazado), lee = r.lee, ubica = r.ubica; let plan = [], n = 0;
  const C = motor.C;
  r.ubica = e => { plan = []; ubica(e); };
  r.lee = e => {
    n++; for (const q of e.ev) if (q[0] === 'voltea') r.giro = -r.giro;
    const i = r.i, en = lee(e), T = trazado.ruta; let hazlo = '';
    for (let k = i; k < r.i; k++) if (T[k][3] === 'voltea' || T[k][3] === 'gira') hazlo = T[k][3]; else if (T[k][3] === 'derecho' && e.cor.volt) hazlo = 'voltea';
    if (hazlo === 'voltea') plan = [[n, n + 5], [n + 22, n + 27]]; else if (hazlo === 'gira') plan = [[n + 8, n + 13]];
    // cortina de luz que viene por esta cara: a la otra
    const p = motor.tramoDe(e), t = p && trazado.tramos ? trazado.tramos[p.k] : null; let sube = false;
    if (t && t.cortinas && !plan.length && e.suelo) motor.cortinas(e, p, t, (c, z) => { const a = motor.derecho(e, {}), d = a.z - z; if (c.cara === (e.cor.volt ? 1 : 0) && d > 0 && d < 19) sube = true; return true; });
    if (sube) plan = [[n, n + 5], [n + 20, n + 25]];
    if (plan.length) { en.salta = plan.some(([a, b]) => n >= a && n < b); if (n > plan[plan.length - 1][1]) plan = []; }
    r.pelea && r.pelea(e, en, n, plan);
    return en;
  };
  return r;
};
