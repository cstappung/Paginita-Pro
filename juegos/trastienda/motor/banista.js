/* TRASTIENDA · nivel 3, las piscinas: el Bañista.
   Vive del otro lado del agua: solo se ve en el reflejo. No ve ni oye; siente
   las olas (`j.ola`, metros a la redonda). Si dejas de moverte antes de que
   llegue, te pierde y se para debajo de ti, planta con planta, hasta que se
   aburre. Solo va donde hay agua (piscinas.js): vaciar una piscina se la quita,
   pero mientras los caños rebalsan los bordes quedan mojados y va a cualquier parte.

   `q.oido` corre mientras espera debajo de alguien o sacude una silla. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica();
  else raiz.TrastiendaBanista = fabrica();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Por dónde puede ir, y qué piscina es cada una (no se comunican, salvo por los desagües: él aparece en otra).
  function mascara(est, H) {
    const { M } = H, N = M.N, L = est.libreInq, h = est.mapa.hondo, mar = est.agua > 0.02, moja = [...firma(est, H)].map(Number), o = new Uint8Array(N * N), de = new Int16Array(N * N).fill(-1); let n = 0;
    for (let i = 0; i < N * N; i++) o[i] = L[i] && (h[i] ? mar && h[i] === 1 || moja[est.mapa.poza[i] - 1] : mar) ? 1 : 0;
    for (let i = 0; i < N * N; i++) { if (!o[i] || de[i] >= 0) continue; const p = [i]; de[i] = n; let c = 0; while (p.length) { const a = p.pop(); c++; for (const b of [a - 1, a + 1, a - N, a + N]) if (o[b] && de[b] < 0) { de[b] = n; p.push(b); } } void c; n++; }
    est.pisaInq = o; est.charco = de; est.mar = mar; est.moja = firma(est, H); est.inq.campoC = -2; est.inq.meta = -1;
  }
  // Qué piscinas le sirven ahora: si cambia, hay que volver a mirar por dónde puede ir.
  const firma = (est, H) => est.mapa.pozas.map((p, i) => p.honda ? est.nada : est.poz[i] + H.M.HONDO > 0.32 ? 1 : 0).join("");
  const empieza = (est, H) => mascara(est, H);
  // Le vaciaron el agua: si alcanza, se mete en la que tenga al lado; si no, se va por los caños.
  function cambia(est, H) {
    mascara(est, H); const q = est.inq, { CEL, N } = H.M; if (q.est === "atrapa") return; const c = H.M.cerca(est.pisaInq, Math.floor(q.x / CEL), Math.floor(q.z / CEL), 12), x = (c % N + 0.5) * CEL, z = ((c / N | 0) + 0.5) * CEL;
    if (c < 0) { H.retira(est, 14 + est.r() * 8); H.manda(est, 0); const l = est.pisaInq.indexOf(1); if (l >= 0) H.manda(est, l); } else if (H.h2(x - q.x, z - q.z) > 0.4) { q.x = x; q.z = z; }
  }

  function paso(est, H) {
    const { M, DT, h2, lim, pon, camina, K } = H, { CEL, N } = M, q = est.inq, D = est.dir, T = est.tab[0] + est.tab[1] + est.tab[2], tranq = est.op.tranquilo ? 1 : 0, ox = q.x, oz = q.z;
    if (est.agua > 0.02 !== est.mar || est.paso % 12 === 0 && firma(est, H) !== est.moja) cambia(est, H);
    q.t += DT; const vivos = H.activos(est);
    if (q.est === "atrapa") { if (q.t > 2.7) H.retira(est, est.varios ? 24 - T * 4 : 45 - T * 6); return; }
    if (!vivos.length) { q.v = 0; return; }
    let j = vivos[0], dc = 1e9; for (const p of vivos) { const d = h2(p.x - q.x, p.z - q.z); if (d < dc) { dc = d; j = p; } } const cerca = q.cerca = dc * 1.1;
    const agua = (x, z, r) => M.cerca(est.pisaInq, Math.floor(x / CEL), Math.floor(z / CEL), r || 8), charco = (x, z) => { const c = agua(x, z, 4); return c < 0 ? -1 : est.charco[c]; };
    const nado = p => H.cuantaAgua(est, p.x, p.z) > 0.03 && p.dentro < 0;
    // Una celda de agua a tantos metros de un punto, en la misma piscina si se puede.
    const celdaA = (x, z, a, b, suya) => { let otra = -1; for (let n = 0; n < 240; n++) { const g = est.r() * 6.283, d = a + est.r() * (b - a), i = Math.floor((x + Math.sin(g) * d) / CEL), k = Math.floor((z + Math.cos(g) * d) / CEL); if (i < 1 || k < 1 || i >= N - 1 || k >= N - 1) continue; const c = k * N + i; if (!est.pisaInq[c]) continue; if (suya < 0 || est.charco[c] === suya) return c; otra = c; } return otra; };
    const apunta = (x, z, que) => { q.sosp = { x, z, que, t: est.t }; };
    const aflora = p => { const s = charco(p.x, p.z), c = celdaA(p.x, p.z, 7, 15, s); if (c >= 0) H.manda(est, c); return c >= 0; };

    /* --- una bomba que parte lo llama --- */
    if (D.corte > 0) { D.corte -= DT; if (D.corte <= 0 && q.est !== "persigue") { D.calma = 0; q.fuera = false; const c = agua(D.donde.x, D.donde.z, 60); if (c >= 0) { const x = (c % N + 0.5) * CEL, z = ((c / N | 0) + 0.5) * CEL, l = celdaA(x, z, 12, 24, est.charco[c]); if (l >= 0) H.manda(est, l); apunta(x, z, "corte"); pon(q, "investiga"); est.ev.push(["llamado", q.x, q.z]); } } }

    /* --- sentir las olas --- */
    let ola = null, od = 1e9; const suyo = est.charco[agua(q.x, q.z, 6)];
    if (!(q.est === "lejos" && D.calma > 0)) {
      if (est.paso % 6 === 0) for (const p of vivos) { if (!p.ola || !nado(p)) continue; const d = h2(p.x - q.x, p.z - q.z), alc = p.ola * (tranq ? 0.75 : 1) * (est.oleaje > 0 ? 0.35 : 1); if (d < alc && d < od) { ola = p; od = d; } }
      for (const n of est.ruidos) if (n.que === "boya" && h2(n.x - q.x, n.z - q.z) < n.radio * 1.3) { if (q.est !== "persigue" || q.t > 0.8) { apunta(n.x, n.z, "boya"); pon(q, "investiga"); q.duda = 0.3; q.oido = 0; est.ev.push(["oyo", q.x, q.z, cerca]); } }
    }
    const persigue = p => { if (q.est === "persigue") return; pon(q, "persigue"); q.quien = est.jug.indexOf(p); q.pierde = 0; H.animo(p); D.persecuciones++; q.ve = 1; q.oido = 0; est.ev.push(["ve", q.quien, q.x, q.z]); };
    if (ola && q.est !== "persigue" && !(q.oido > 0)) {
      if (est.charco[agua(ola.x, ola.z, 6)] !== suyo && (est.t - (q.salto || -99) > 9)) { q.salto = est.t; aflora(ola); } // por el desagüe, a la piscina donde estás
      if (q.est === "investiga" && od < 9 && q.t > 0.6 && (ola.modo > 1 || od < 4)) persigue(ola);
      else { const nuevo = q.est !== "investiga"; apunta(ola.x + (est.r() - 0.5) * od * 0.2, ola.z + (est.r() - 0.5) * od * 0.2, "ola"); if (nuevo) { pon(q, "investiga"); q.duda = 0.7; est.ev.push(["oyo", q.x, q.z, od]); } }
    }
    for (const p of vivos) p.vistoT += DT;
    const ir = (x, z, v, r) => { const c = agua(x, z, r || 14); return c < 0 || camina(est, c, v); };

    switch (q.est) {
      case "lejos": {
        D.calma -= DT; q.v = 0;
        if (D.calma <= 0) { q.fuera = false; if (aflora(j) || cerca < 40) { pon(q, "ronda"); q.meta = -1; q.vueltas = 0; est.ev.push(["asoma", q.x, q.z]); } else D.calma = 6; }
        break;
      }
      case "ronda": { // de pie en el agua, al otro lado: camina despacio cerca de ti
        if (q.espera > 0) { q.espera -= DT; q.v *= 0.85; const g = Math.atan2(q.x - j.x, q.z - j.z) - q.giro; q.giro += lim(Math.atan2(Math.sin(g), Math.cos(g)), -DT * 1.5, DT * 1.5); }
        else if (q.meta < 0 || camina(est, q.meta, 1.05)) { q.espera = q.meta < 0 ? 0 : 1.5 + est.r() * 2.5; q.meta = celdaA(j.x, j.z, 3, 12, suyo); q.vueltas = (q.vueltas || 0) + 1; }
        if (q.vueltas > 4 || cerca > 30) H.retira(est, 15 - T * 3 + est.r() * 9);
        break;
      }
      case "investiga": {
        if (q.duda > 0) { q.duda -= DT; q.v *= 0.85; } else if (!q.sosp || ir(q.sosp.x, q.sosp.z, 2.4 + T * 0.14) || q.t > 24) { const b = q.sosp && q.sosp.que === "boya"; q.sosp = null; pon(q, "busca"); q.meta = -1; q.vueltas = 0; q.oido = 0; q.lento = b ? 2.5 : 0; }
        break;
      }
      case "persigue": {
        const p = est.jug[q.quien]; if (!p || !p.vivo || p.fuera || p.caido || p.preso) { H.retira(est, 25); break; }
        const d = h2(p.x - q.x, p.z - q.z), moja = nado(p);
        if (p.ola && moja && d < 24 && est.charco[agua(p.x, p.z, 6)] === suyo) { q.pierde = 0; apunta(p.x, p.z, "ola"); } else q.pierde += DT;
        if (p.dentro >= 0 && p.entro > est.t - 0.6 && q.pierde < 1.4) q.sabe = p.dentro + 1; // te sintió subir
        if (p.dentro < 0 && d < K.alcance && (q.pierde < 1.1 || p.modo > 0) && (moja || d < 0.8)) { H.atrapa(est, p, p.tras > 0 && p.trasQ > 0 ? "casillero" : "alcanza"); return; }
        const llego = q.sosp ? ir(q.sosp.x, q.sosp.z, q.t < 0.7 ? 0.2 : (3.9 + T * 0.2 + Math.min(0.4, q.t * 0.03)) * (tranq ? 0.9 : 1)) : true;
        if (q.pierde > 1.1 && (llego || q.pierde > 3)) { est.ev.push(["perdio", q.x, q.z]); q.sosp = null; pon(q, "busca"); q.meta = -1; q.vueltas = 0; q.oido = 0; }
        break;
      }
      case "busca": {
        if (q.oido > 0) { // debajo de alguien, o agarrado a las patas de una silla
          q.oido -= DT; q.v *= 0.7; const p = est.jug[q.bajo];
          if (!p || !p.vivo || p.caido || p.fuera || p.preso) { q.oido = 0; break; }
          if (q.cas >= 0) {
            if (p.dentro !== q.cas) { q.oido = 0; q.cas = -1; break; }
            const u = 3.4 - q.oido; if (Math.floor((u - DT) / 0.8) !== Math.floor(u / 0.8)) est.ev.push(["sacude", q.cas]);
            if (u > 1 && !p.aguanta) { q.oyendo = (q.oyendo || 0) + DT; if (q.oyendo > (tranq ? 1.6 : 0.8)) { q.oido = 0; q.oyendo = 0; H.atrapa(est, p, "suelta"); return; } }
          } else {
            if (p.dentro >= 0 || !nado(p) && est.t - q.llego > 0.3) { q.oido = 0; break; }
            q.x += (p.x - q.x) * 0.06; q.z += (p.z - q.z) * 0.06; q.giro += lim(Math.atan2(Math.sin(p.giro - q.giro), Math.cos(p.giro - q.giro)), -DT * 2, DT * 2);
            if (p.modo > 0) { q.oyendo = (q.oyendo || 0) + DT; if (q.oyendo > (tranq ? 0.7 : 0.4)) { q.oido = 0; q.oyendo = 0; H.atrapa(est, p, "movio"); return; } }
          }
          if (q.oido <= 0) { est.ev.push(["desiste", q.cas, q.bajo]); q.cas = -1; q.oyendo = 0; H.retira(est, 23 - T * 4 + est.r() * 10); }
          break;
        }
        if (q.lento > 0) { q.lento -= DT; q.v *= 0.85; break; }
        // Una silla con alguien arriba: solo si te sintió subir o si ya la conoce.
        const i = vivos.find(p => p.dentro >= 0 && (q.sabe === p.dentro + 1 || est.usos[p.dentro] > 2 && !tranq) && h2(p.x - q.x, p.z - q.z) < 9);
        if (i) { const o = est.mapa.casilleros[i.dentro], c = agua(o.fx, o.fz, 6); if (c >= 0) { if (camina(est, c, 2.2) || h2(o.fx - q.x, o.fz - q.z) < 0.7) { q.oido = 3.4; q.oyendo = 0; q.cas = i.dentro; q.bajo = est.jug.indexOf(i); q.sabe = 0; est.ev.push(["sacude", q.cas]); } break; } q.sabe = 0; }
        const p = vivos.filter(p => nado(p) && !(p.tras > 0) && h2(p.x - q.x, p.z - q.z) < 3.4 && est.charco[agua(p.x, p.z, 4)] === suyo).sort((a, b) => h2(a.x - q.x, a.z - q.z) - h2(b.x - q.x, b.z - q.z))[0];
        if (p) { if (h2(p.x - q.x, p.z - q.z) < 0.5) { if (p.quieto < 0.25) { persigue(p); break; } q.oido = 4.6; q.oyendo = 0; q.cas = -1; q.llego = est.t; q.bajo = est.jug.indexOf(p); est.ev.push(["debajo", q.bajo]); } else { ir(p.x, p.z, 1.35, 4); if (q.v < 0.2) { q.x += (p.x - q.x) * 0.02; q.z += (p.z - q.z) * 0.02; } } break; }
        if (q.espera > 0) { q.espera -= DT; q.v *= 0.85; q.giro += Math.sin(q.t * 2.1) * DT * 1.3; }
        else if (q.meta < 0 || camina(est, q.meta, 1.6 + T * 0.1)) { q.espera = q.meta < 0 ? 0.4 : 0.6 + est.r(); q.vueltas = (q.vueltas || 0) + 1; q.meta = celdaA(q.x, q.z, 2, 7, suyo); }
        if (q.vueltas > 4 + T) { q.sabe = 0; H.retira(est, 23 - T * 4 + est.r() * 10); }
        break;
      }
      default: pon(q, "ronda"); q.meta = -1;
    }
    H.pisa(est, ox, oz);
  }
  return { paso, empieza };
});
