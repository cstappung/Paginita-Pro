/* TRASTIENDA · nivel 3, las piscinas: el agua, que es a la vez el camino y el problema.
   La única salida es una escalera cortada que cuelga sobre la piscina honda. Vacía no
   se alcanza; llena, el agua te sube. Cada piscina tiene un tapón en el fondo: al
   sacarlo, su agua se va por los caños a la honda. Por el camino se bajan las rejas,
   que flotan en el agua de una piscina, y los caños no dan abasto: el agua rebalsa y
   por un rato tapa los bordes de todo el lugar. Mientras dura, el Bañista va a donde quiera.

   Los tapones son los `cajones` del mapa (viajan por la red en `est.caj`), y todo lo
   demás sale de ahí: así cada equipo llega a la misma agua sin contarse nada más. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica();
  else raiz.TrastiendaPiscinas = fabrica();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const HONDURA = [0, 0.8, 2.2]; // por lo que dice `mapa.hondo`: seco, piscina, la honda
  const P = {
    mar: -0.2, rebalsa: 0.07, final: 0.14, // altura del agua sobre el borde: en calma, cuando rebalsa, y cuando ya no baja más
    sube: 0.07, baja: 0.045, vacia: 0.06, llena: 0.11, charco: 0.28, // metros por segundo, y lo que cae en una piscina seca mientras rebalsa
    dura: [13, 1.6], // segundos que rebalsa: el primero, y cuánto más cada uno
    tapon: 2.2, trepa: 3.6, olaTrepa: 3, cuota: 0.3, nada: 1.34, // `cuota`: qué parte de toda el agua llena la honda
  };
  const lim = (v, a, b) => v < a ? a : v > b ? b : v;

  /* ================= EL PLANO ================= */
  /* Tres zonas: la 0, donde se despierta; la 1, detrás de una o dos rejas; y la 2, la sala
     de la honda, detrás de otras. Lo que comunicaba dos zonas y no es reja se tapia. */
  function reparte(r, salas, lados) {
    const toca = salas.map(() => []); lados.forEach(l => { if (l.pasa) { toca[l.a].push([l.b, l]); toca[l.b].push([l.a, l]); } });
    const cabe = l => l.h - l.d >= 3, H = r.uno(salas.filter(q => !q.pasillo && q.w >= 12 && q.h >= 12 && q.w * q.h < 460 && toca[q.i].some(([, l]) => cabe(l)))); if (!H) return null;
    const total = salas.reduce((a, q) => a + q.w * q.h, 0) - H.w * H.h, zona = salas.map(() => 0); zona[H.i] = 2;
    const semilla = r.uno(toca[H.i].filter(([, l]) => cabe(l)))[0], cola = [semilla]; zona[semilla] = 1; let area = 0;
    while (cola.length && area < total * 0.4) { const a = cola.shift(); area += salas[a].w * salas[a].h; for (const [b] of toca[a]) if (!zona[b]) { zona[b] = 1; cola.push(b); } }
    const grupo = (z, de) => { const v = new Set([de]), p = [de]; while (p.length) for (const [b] of toca[p.pop()]) if (zona[b] === z && !v.has(b)) { v.add(b); p.push(b); } return v; };
    // De lo que quedó afuera manda el pedazo más grande; los demás pasan a la zona 1.
    let mayor = null; const vistos = new Set(); salas.forEach(q => { if (zona[q.i] || vistos.has(q.i)) return; const g = grupo(0, q.i); g.forEach(i => vistos.add(i)); const n = [...g].reduce((a, i) => a + salas[i].w * salas[i].h, 0); if (!mayor || n > mayor.n) mayor = { g, n }; });
    if (!mayor) return null; salas.forEach(q => { if (!zona[q.i] && !mayor.g.has(q.i)) zona[q.i] = 1; });
    if (grupo(1, semilla).size !== zona.filter(z => z === 1).length) return null;
    const elige = (a, b) => { const l = r.baraja(lados.filter(l => l.pasa && cabe(l) && (zona[l.a] === a && zona[l.b] === b || zona[l.a] === b && zona[l.b] === a))), m = l => l.eje ? [(l.d + l.h) / 2, l.p] : [l.p, (l.d + l.h) / 2], o = l.length ? [l[0]] : []; const otra = o.length && l.find(q => Math.abs(m(q)[0] - m(o[0])[0]) + Math.abs(m(q)[1] - m(o[0])[1]) > 13); if (otra) o.push(otra); return o; };
    const g1 = elige(0, 1), g2 = elige(1, 2); if (!g1.length || !g2.length) return null;
    for (const l of lados) if (zona[l.a] !== zona[l.b]) { l.pasa = false; }
    for (const l of g1.concat(g2)) { l.pasa = true; l.reja = 1; }
    salas.forEach(q => { q.zona = zona[q.i]; }); return H;
  }
  /* Con el plano hecho: un tapón por piscina, qué piscina sostiene cada reja y cuánta agua hace falta. */
  function termina(H, rejas, pozas, libre, dist) {
    const { CEL, N, distancias, cerca } = H, tapones = [];
    pozas.forEach((p, i) => {
      p.i = i; p.v = p.w * p.h; if (p.honda) return; const cx = (p.x + p.w / 2) * 0.6 + 0.1, cz = (p.z + p.h / 2) * 0.6 + 0.1; let mejor = -1, mv = 1e9;
      for (let j = p.z * 3 + 3; j < (p.z + p.h) * 3 - 3; j++) for (let k = p.x * 3 + 3; k < (p.x + p.w) * 3 - 3; k++) { const c = j * N + k; if (!libre[c] || !(dist[c] >= 0)) continue; const d = Math.hypot((k + 0.5) * CEL - cx, (j + 0.5) * CEL - cz); if (d < mv) { mv = d; mejor = c; } }
      if (mejor >= 0) { const x = (mejor % N + 0.5) * CEL, z = ((mejor / N | 0) + 0.5) * CEL; tapones.push({ x, z, g: 0, t: "desague", fx: x, fz: z, d: dist[mejor], que: "", m: null, poza: i }); }
    });
    if (tapones.length !== pozas.length - 1) return null;
    tapones.sort((a, b) => a.d - b.d); tapones.forEach((t, i) => { const p = pozas[t.poza]; p.tapon = i; p.n = i + 1; });
    const zona = z => pozas.filter(p => !p.honda && p.zona === z); if (zona(0).length < 3 || zona(1).length < 2) return null;
    const usadas = new Set();
    for (const j of rejas) { // la piscina más cercana de este lado, y si hay dos rejas, una distinta para cada una
      const c = cerca(libre, Math.floor(j.x / CEL), Math.floor(j.z / CEL), 5); if (c < 0) return null; const d = distancias(libre, c), l = zona(j.zona).sort((a, b) => d[cel(tapones[a.tapon], CEL, N)] - d[cel(tapones[b.tapon], CEL, N)]);
      const p = l.find(p => !usadas.has(p.i)) || l[0]; usadas.add(p.i); j.poza = p.i; j.n = p.n;
    }
    const total = pozas.reduce((a, p) => a + (p.honda ? 0 : p.v), 0);
    return { tapones, cuota: total * P.cuota };
  }
  const cel = (t, CEL, N) => Math.floor(t.z / CEL) * N + Math.floor(t.x / CEL);

  /* ================= LA PARTIDA ================= */
  function empieza(est) {
    const m = est.mapa; est.agua = P.mar; est.rebalsa = 0; est.lleno = 0; est.nada = 0; est.vacias = 0;
    est.poz = m.pozas.map(p => p.honda ? -HONDURA[2] + 0.2 : P.mar); est.rejas = m.rejas.map(() => ({ v: 0, ab: 0 }));
  }
  const celda = (m, x, z) => Math.floor(z / m.CEL) * m.N + Math.floor(x / m.CEL);
  // Hasta dónde llega el agua en ese punto (−9: no hay)
  function altura(est, x, z) { const m = est.mapa, c = celda(m, x, z), i = m.poza[c]; return i > 0 ? est.poz[i - 1] : est.agua > 0 ? est.agua : -9; }
  const fondo = (est, x, z) => HONDURA[est.mapa.hondo[celda(est.mapa, x, z)] || 0];
  const seca = (est, p) => !p.honda && !est.caj[p.tapon];
  // Se sacó un tapón (tú u otro): cuánto junta la honda, y a rebalsar.
  function saca(est, i, donde) {
    const m = est.mapa, v = m.pozas.reduce((a, p) => a + (seca(est, p) ? p.v : 0), 0), n = m.pozas.filter(p => seca(est, p)).length; est.lleno = Math.min(1, v / m.cuota); est.vacias = n;
    for (let k = 0; k < 2; k++) est.tab[k] = est.lleno >= (k + 1) / 3 - 1e-6 ? 1 : 0; // el tercero, cuando ya no baja más (paso); la tensión, la luz y los sucesos se guían por tercios, como en los otros niveles
    est.rebalsa = Math.max(est.rebalsa, P.dura[0] + P.dura[1] * n);
    if (est.rol !== "sigue") { est.dir.corte = 3.6; est.dir.donde = { x: donde.x, z: donde.z }; }
  }
  function paso(est, DT) {
    const m = est.mapa, antes = est.agua, fin = est.lleno >= 1 && abierta(est, 2); if (fin) est.tab[2] = 1; if (est.rebalsa > 0) est.rebalsa = Math.max(0, est.rebalsa - DT);
    est.agua += lim((fin ? P.final : est.rebalsa > 0 ? P.rebalsa : P.mar) - est.agua, -DT * P.baja, DT * P.sube);
    if (antes <= 0 && est.agua > 0) est.ev.push(["rebalsa"]); else if (antes > 0 && est.agua <= 0) est.ev.push(["escurre"]);
    m.pozas.forEach((p, i) => {
      if (p.honda) { est.poz[i] += lim((fin ? est.agua : -HONDURA[2] + 0.2 + 1.35 * est.lleno) - est.poz[i], -DT, DT * P.llena); if (fin && !est.nada && est.poz[i] > -0.3) { est.nada = 1; est.ev.push(["honda"]); } return; }
      if (!seca(est, p)) { est.poz[i] = est.agua; return; }
      est.poz[i] += lim(-HONDURA[1] + (est.agua > 0 ? P.charco : 0) - est.poz[i], -DT * P.vacia, DT * P.vacia);
    });
    est.rejas.forEach((q, i) => { const p = m.pozas[m.rejas[i].poza]; if (seca(est, p)) q.v = Math.max(q.v, lim((P.mar - est.poz[p.i]) / 0.5, 0, 1)); if (!q.ab && q.v > 0.93) { q.ab = 1; q.v = 1; est.ev.push(["reja", i]); } }); // baja con el agua y queda abajo
  }
  const zonaDe = (est, x, z) => { const m = est.mapa, i = m.deSala[Math.min(m.NT - 1, Math.floor(z / 0.6)) * m.NT + Math.min(m.NT - 1, Math.floor(x / 0.6))]; return i < 0 ? 0 : m.salas[i].zona; };
  // Mientras los caños devuelven agua, ningún tapón cede: hay que esperar a que escurra.
  const cede = est => !(est.rebalsa > 0 || est.agua > 0);
  // ¿Hay por dónde llegar ahí con las rejas como están?
  const abierta = (est, z) => z === 0 || est.rejas.some((q, i) => q.ab && est.mapa.rejas[i].zona === z - 1) && abierta(est, z - 1);
  const llega = (est, x, z) => abierta(est, zonaDe(est, x, z));
  // Lo que cierra el paso: las rejas que siguen arriba, y el hoyo de la honda mientras no haya dónde nadar.
  const tapado = (est, c) => !est.nada && est.mapa.hondo[c] === 2;
  const cajaReja = p => p.eje === 0 ? [p.x - 0.06, p.z - 0.5, p.x + 0.06, p.z + 0.5] : [p.x - 0.5, p.z - 0.06, p.x + 0.5, p.z + 0.06];
  return { P, HONDURA, reparte, termina, empieza, altura, fondo, saca, seca, cede, abierta, paso, zonaDe, llega, tapado, cajaReja };
});
