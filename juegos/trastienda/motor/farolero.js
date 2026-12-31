/* TRASTIENDA · nivel 2, los túneles: el Farolero.
   Tiene una lámpara enjaulada por cabeza y va a juntar luces. Con la lámpara
   encendida pasea, y solo ve lo que ella alumbra. Si ve una luz ajena apaga la
   suya y va a buscarla a oscuras: **su lámpara apagada es el aviso**. No oye
   casi nada. El vapor le tapa la vista igual que a ti.

   Estados: `ronda`, `investiga` y `busca` llevan la lámpara encendida;
   `acecha` es a oscuras, camino a tu luz; `persigue`, encendida y a toda. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica();
  else raiz.TrastiendaFarolero = fabrica();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const LUZ = 24, CONO = 8; // desde dónde ve una linterna; hasta dónde alumbra la suya

  function paso(est, H) {
    const { M, DT, h2, pon, camina, seVen, K } = H, q = est.inq, D = est.dir, F = H.Fuego, T = F.avance(est), tranq = est.op.tranquilo ? 1 : 0, ox = q.x, oz = q.z;
    q.t += DT; const vivos = H.activos(est);
    if (q.est === "atrapa") { if (q.t > 2.7) H.retira(est, est.varios ? 24 - T * 4 : 45 - T * 6); return; }
    if (!vivos.length) { q.v = 0; return; }
    let j = vivos[0], dc = 1e9; for (const p of vivos) { const d = H.camino(est, p); if (d < dc) { dc = d; j = p; } } const cerca = q.cerca = dc;
    const celda = (x, z, r) => M.cerca(est.libreInq, Math.floor(x / M.CEL), Math.floor(z / M.CEL), r || 6), claro = (x, z) => seVen(est, q.x, q.z, x, z) && !H.tapa(est, q.x, q.z, x, z);
    const frente = (x, z) => ((x - q.x) * -Math.sin(q.giro) + (z - q.z) * -Math.cos(q.giro)) / (h2(x - q.x, z - q.z) || 1);
    const activo = q.est !== "lejos";

    /* --- que le roben el farol de su rincón, o que prendan la caldera, lo llama --- */
    if (D.corte > 0) { D.corte -= DT; if (D.corte <= 0 && q.est !== "persigue") {
      D.calma = 0; q.fuera = false; if (cerca > 38 || cerca < 15) { const c = H.aDistancia(est, j, 22, 34); if (c >= 0) H.manda(est, c); }
      q.sosp = { x: D.donde.x, z: D.donde.z, que: "corte", t: est.t }; pon(q, "investiga"); q.duda = 0.4; est.ev.push(["llamado", q.x, q.z]);
    } }

    /* --- ver --- */
    let luz = null, dl = 1e9, visto = null; q.ciego = 0;
    if (activo && !(q.bobo > 0)) for (const p of vivos) {
      if (p.dentro >= 0) continue; const d = h2(p.x - q.x, p.z - q.z); if (d > LUZ || !claro(p.x, p.z)) continue; const f = frente(p.x, p.z);
      if (p.linterna && d < LUZ * (tranq ? 0.75 : 1) && (f > -0.25 || d < 5) && d < dl) { luz = p; dl = d; }
      if (q.est === "persigue" ? (p.linterna || d < 9.5) && f > -0.3 : q.est !== "acecha" && d < CONO * (tranq ? 0.8 : 1) && f > 0.8 || d < 1.5) if (!visto || d < h2(visto.x - q.x, visto.z - q.z)) visto = p;
    }
    if (visto) { const d = h2(visto.x - q.x, visto.z - q.z); q.ve = Math.min(1, q.ve + DT * (q.est === "persigue" ? 6 : (1.35 - d / CONO) * (visto.agachado ? 0.75 : 1) * (visto.linterna ? 1.6 : 1) * (tranq ? 0.7 : 1.15))); q.ultimo = { x: visto.x, z: visto.z, vx: visto.vx, vz: visto.vz, t: est.t, k: est.jug.indexOf(visto) }; visto.vistoT = 0; } else q.ve = Math.max(0, q.ve - DT * 0.5);
    for (const p of vivos) p.vistoT += DT;

    /* --- las bengalas lo embelesan --- */
    let ben = null; if (activo && q.est !== "lejos") for (const l of est.latas) {
      const queda = K.bengala - (est.t - l.t0); if (l.harto || queda < 1.5 || l.t < 0.5 && !l.fin) continue; const d = h2(l.x - q.x, l.z - q.z);
      if (d < 26 && claro(l.x, l.z) || d < 9) { ben = l; break; }
    }
    if (ben && !(q.est === "investiga" && q.sosp && q.sosp.que === "bengala") && (q.est !== "persigue" || q.t > 0.6)) { q.sosp = { x: ben.x, z: ben.z, que: "bengala", t: est.t }; q.ben = ben; pon(q, "investiga"); q.duda = 0.5; q.ve = 0; q.bobo = 1; est.ev.push(["embobado", ben.x, ben.z]); }

    /* --- un farol en el piso o un mechero encendido también lo llevan (fuego.js) --- */
    if (activo && !(q.bobo > 0) && (q.est === "ronda" || q.est === "busca" && !(q.oido > 0) || q.est === "investiga") && est.paso % 6 === 0) {
      const c = F.tienta(est, q, claro), s = q.sosp; if (c && !(s && s.que === c.que && s.i === c.i) && !(s && s.que === "corte" && c.que === "mechero")) { q.sosp = { ...c, t: est.t }; pon(q, "investiga"); q.duda = 0.6; q.toma = 0; est.ev.push(["tentado", q.x, q.z]); }
    }

    /* --- atrapar --- */
    if (activo && !(q.bobo > 0)) for (const p of vivos) if (p.dentro < 0 && h2(p.x - q.x, p.z - q.z) < (q.est === "persigue" ? K.alcance : 0.9) && seVen(est, q.x, q.z, p.x, p.z)) { H.atrapa(est, p, p.tras > 0 && p.trasQ > 0 ? "casillero" : q.est === "persigue" ? "alcanza" : "roza"); return; }

    const persigue = p => { if (q.est === "persigue") return; pon(q, "persigue"); q.quien = est.jug.indexOf(p); q.pierde = 0; q.luz = 0; H.animo(p); D.persecuciones++; q.ve = 1; q.sosp = null; est.ev.push(["ve", q.quien, q.x, q.z]); };
    const apaga = p => { pon(q, "acecha"); q.sosp = { x: p.x, z: p.z, que: "luz", t: est.t }; est.ev.push(["apaga", q.x, q.z, dl]); };
    const prende = () => { est.ev.push(["prende", q.x, q.z]); };
    // Correr cerca sí lo oye: sus linternas tintinean cuando se da vuelta a mirar.
    if ((q.est === "ronda" || q.est === "busca") && est.paso % 12 === 0) for (const p of vivos) if (p.modo === 3 && p.dentro < 0 && H.camino(est, p) < 9) { q.sosp = { x: p.x, z: p.z, que: "paso", t: est.t }; pon(q, "investiga"); q.duda = 0.6; est.ev.push(["oyo", q.x, q.z, cerca]); }

    switch (q.est) {
      case "lejos": {
        D.calma -= DT; if (q.meta < 0 || camina(est, q.meta, K.ronda)) q.meta = H.lejano(est, 30);
        if (D.calma <= 0) { const c = H.aDistancia(est, j, 17, 30); if (c >= 0) H.manda(est, c); q.fuera = false; pon(q, "ronda"); q.meta = -1; q.vueltas = 0; prende(); }
        break;
      }
      case "ronda": { // pasea alumbrando; se detiene en los cruces y mira a los dos lados
        if (luz) { apaga(luz); break; } if (q.ve > 0.7) { persigue(visto || j); break; }
        if (q.espera > 0) { q.espera -= DT; q.v *= 0.85; q.giro += Math.sin(q.t * 1.9) * DT * 1.3; }
        else if (q.meta < 0 || camina(est, q.meta, 1.4 + T * 0.08)) { q.espera = q.meta < 0 ? 0 : 1 + est.r() * 1.8; q.meta = H.cercaDe(est, j, 4, 17); q.vueltas = (q.vueltas || 0) + 1; }
        if (q.vueltas > 7) H.retira(est, 24 - T * 5 + est.r() * 10);
        break;
      }
      case "acecha": { // a oscuras, derecho hacia donde vio la luz
        if (!q.sosp) q.sosp = { x: q.x, z: q.z, que: "luz", t: est.t }; // en grupo, quien toma el relevo no sabe qué luz seguía el otro
        if (luz) { q.sosp.x = luz.x; q.sosp.z = luz.z; }
        let g = Math.atan2(q.x - q.sosp.x, q.z - q.sosp.z) - q.giro; g = Math.atan2(Math.sin(g), Math.cos(g));
        if (q.t < 1.3) { q.v *= 0.8; q.giro += H.lim(g, -DT * 3, DT * 3); break; } // apagado e inmóvil: tu momento para apagar la tuya
        if (luz && dl < 5.2) { persigue(luz); break; }
        if (camina(est, celda(q.sosp.x, q.sosp.z, 12), 2.5 + T * 0.18) || q.t > 24) { q.sosp = null; pon(q, "busca"); q.meta = -1; q.vueltas = 0; prende(); }
        break;
      }
      case "investiga": {
        const s = q.sosp;
        if (q.bobo > 0) { // junto a la bengala: la mira hasta que se apaga y se guarda la varilla
          const l = q.ben, fin = !l || est.t - l.t0 > K.bengala; q.bobo = 1; if (fin) { q.duda = (q.duda2 = (q.duda2 || 0) + DT); if (q.duda2 > 1.6) { q.duda2 = 0; q.bobo = 0; q.ben = null; H.retira(est, 26 - T * 5 + est.r() * 10); } q.v *= 0.8; break; }
          if (q.duda > 0) { q.duda -= DT; q.v *= 0.8; break; } if (h2(l.x - q.x, l.z - q.z) > 1.25) camina(est, celda(l.x, l.z, 10), 2.1); else { q.v *= 0.7; const g = Math.atan2(q.x - l.x, q.z - l.z) - q.giro; q.giro += H.lim(Math.atan2(Math.sin(g), Math.cos(g)), -DT * 3, DT * 3); } break;
        }
        if (luz) { apaga(luz); break; } if (q.ve > 0.6) { persigue(visto || j); break; }
        if (s && s.fx !== undefined && (!F.sigueAhi(est, s) || q.t > 45)) { q.sosp = null; pon(q, "busca"); q.meta = -1; q.vueltas = 0; break; } // se lo llevaron, o ya se apagó
        if (s && s.fx !== undefined && !(q.duda > 0) && (h2(q.x - s.fx, q.z - s.fz) < 0.9 || camina(est, celda(s.fx, s.fz, 12), 2.1 + T * 0.1))) { // llegó: lo mira un rato y lo toma
          q.toma = (q.toma || 0) + DT; q.v *= 0.7; const g = Math.atan2(q.x - s.x, q.z - s.z) - q.giro; q.giro += H.lim(Math.atan2(Math.sin(g), Math.cos(g)), -DT * 3, DT * 3);
          if (q.toma > F.K.tienta) { q.toma = 0; q.sosp = null; if (F.toma(est, s)) H.retira(est, 26 - T * 4 + est.r() * 8); else { pon(q, "busca"); q.meta = -1; q.vueltas = 0; } } break;
        } else if (s && s.fx !== undefined && !(q.duda > 0)) break;
        if (q.duda > 0) { q.duda -= DT; q.v *= 0.85; if (s) { const g = Math.atan2(q.x - s.x, q.z - s.z) - q.giro; q.giro += H.lim(Math.atan2(Math.sin(g), Math.cos(g)), -DT * 2.6, DT * 2.6); } }
        else if (!s || camina(est, celda(s.x, s.z, 12), s.que === "corte" ? 2.7 : 2.2 + T * 0.12) || q.t > 28) { q.sosp = null; pon(q, "busca"); q.meta = -1; q.vueltas = 0; }
        break;
      }
      case "persigue": if (H.cazar(est, vivos, visto, cerca, T, tranq)) return; if (q.est === "busca") prende(); break;
      case "busca": { // vuelve a prender y revisa; por las rendijas del casillero busca ojos que brillen
        const h = H.buscar(est, vivos, T, tranq); if (h === 1) return; if (h === 2) break;
        if (luz) { if (dl < 5.2) persigue(luz); else apaga(luz); } else if (q.ve > 0.6) persigue(visto || j);
        else if (q.vueltas > 3 + T && !(q.oido > 0)) { q.revisados = []; H.retira(est, 38 - T * 6 + est.r() * 12); }
        break;
      }
      default: pon(q, "ronda"); q.meta = -1;
    }
    H.pisa(est, ox, oz);
  }
  // Cuánto alumbra su cabeza en cada estado: lo leen la pantalla y el sonido.
  const lampara = q => q.fuera && q.est !== "atrapa" ? 0 : q.est === "acecha" ? 0 : q.est === "persigue" || q.est === "atrapa" ? 1.7 : 1;
  return { paso, lampara, CONO, LUZ };
});
