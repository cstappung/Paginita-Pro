/* FILO — lo que el robot de ../robot.js no sabe: darse vuelta. Lo llama él mismo
   (`reglas.robot`) en cada paso, después de decidir. No es parte del motor: lo usan
   las pruebas y las medidas de La Corona. Entiende en la ruta 'voltea' (salta y
   se da vuelta), 'gira' (ya en el aire) y 'derecho' (vuelve al piso si anda por el techo). */
'use strict';
const Z = require('./corona.motor.js'), DOS = [[0, 5], [22, 27]];
const dist = (e, m) => Math.sqrt((m.x - e.x) ** 2 + (m.z - e.z) ** 2);
module.exports = (e, en, m) => {
  const v = e.cor, T = e.trazado, L = T.ruta; if (!v) return; const q = m.cor || (m.cor = { plan: null, n: 0, i: m.i, volt: false, no: 0 });
  q.n++; if (q.volt !== v.volt) { q.volt = v.volt; m.giro = -m.giro; en.giro = 4096 - en.giro & 4095; m.salta = 0; }
  if (q.no > 0) q.no--;
  let haz = false, ya = false; const mia = r => Math.abs(r[1] - e.y) < 3; for (let k = q.i; k < m.i; k++) if (L[k] && (L[k][3] === 'voltea' && mia(L[k]) || L[k][3] === 'derecho' && v.volt)) haz = true; else if (L[k] && L[k][3] === 'gira') ya = true; q.i = m.i; if (e.muerto) { q.plan = null; return; }
  const cara = v.volt ? 1 : 0, p = Z.tramoDe(e), t = p && T.tramos[p.k], yo = Z.derecho(e, {}); let espera = false;
  // se cambió de cara peleando: vuelve antes de que se acabe el piso
  const sig = L[m.i]; if (e.suelo && !q.plan && q.no <= 0 && sig && Math.abs(sig[1] - e.y) > 5 && Math.abs(sig[2] - e.z) < 24) haz = true;
  q.quieto = Math.abs(e.vx) + Math.abs(e.vz) < 1 && e.suelo && !en.tajo && !(m.espera > 0) ? (q.quieto || 0) + 1 : 0; if (q.quieto > 30 && !q.plan && q.no <= 0) haz = true;   // un altar cierra el paso por esta cara
  if (e.suelo && !q.plan && !haz && q.no <= 0 && en.az) {
    if (t && t.cortinas) Z.cortinas(e, p, t, (c, z) => { const d = yo.z - z; if (c.cara === cara && d > 0 && d < 19) haz = true; return true; });
    // ¿alguien que solo se alcanza desde la otra cara? Un Reflejo que apunta, un gemelo que levanta a su hermano, un Plomo al que hay que caerle
    for (const r of e.malos) {
      if (!r.vivo) continue; const d = dist(e, r), falta = e.z - r.z;
      if ((r.tipo === 'reflejo' || r.tipo === 'gemelo') && r.inv && falta > 3 && falta < 15 && d < 16 && r.estado !== 'cruza') haz = true;
      if (r.tipo === 'plomo' && !r.inv && falta > 8.5 && falta < 17) haz = true;
      if (r.tipo === 'plomo' && r.inv && falta > 3.2 && falta < 6.2 && Math.abs(r.x - e.x) < 3.4) haz = true;
    }
    if (haz && !Z.destino({ ...e, vy: 0 })) haz = false;
  }
  // cayendo sin nada debajo: la vuelta salva (la segunda pulsación, que ya va en el aire)
  if (!q.plan && !e.suelo && !e.muro && e.vy < -5 && v.q > 0 && !e.cajas.some(b => b[4] <= e.y + 0.1 && b[0] - 0.5 < e.x + e.vx * 0.4 && b[3] + 0.5 > e.x + e.vx * 0.4 && b[2] - 0.5 < e.z + e.vz * 0.4 && b[5] + 0.5 > e.z + e.vz * 0.4) && Z.destino(e)) ya = true;
  if ((haz || ya) && !q.plan) { q.plan = haz ? q.n : q.n - 14; q.no = 70; }
  if (q.plan) { const k = q.n - q.plan; en.salta = DOS.some(([a, b]) => k >= a && k < b); if (k > 28) q.plan = null; en.tajo = false; }       // con la maza, un golpe en el aire la clava y ya no da la vuelta
  // la onda se salta
  else for (const o of v.ondas) { if (o.cara !== cara || !e.suelo) continue; const d = Math.sqrt((yo.x - o.x) ** 2 + (yo.z - o.z) ** 2) - o.r; if (d > 0 && d < (o.v + 7) * 0.13 && o.r + d < o.R) en.salta = true; }
};
