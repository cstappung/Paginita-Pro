/* TRASTIENDA · nivel 5, la fiesta: el Animador.
   Tiene un globo por cabeza y lo único que quiere es público. No te persigue: se
   te pone delante. **Si lo miras, el globo se infla** (`q.ve`, 0..1), y cuando no
   le cabe más, corre. No mirarlo lo desinfla: escapar es no darse vuelta.

   Puedes cerrar los ojos cuando quieras (`j.aguanta`, también fuera de los
   escondites) y saber dónde está por lo que tararea. Si nadie le hace caso, se
   aburre (`q.aburre`) y se va.

   Estados: `acecha` busca tus ojos; `persigue` corre con lo que le quede de aire. */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./fila.js"));
  else raiz.TrastiendaAnimador = fabrica(raiz.TrastiendaFila);
})(typeof self !== "undefined" ? self : this, function (Fila) {
  "use strict";
  const PAUSA = 0.8;

  // Quién lo está mirando, y desde cuán cerca: hay que tener su cabeza en la pantalla.
  function publico(est, H) {
    const { h2 } = H, q = est.inq; let mejor = null, md = 99;
    for (const p of H.activos(est)) {
      if (p.dentro >= 0 || p.tras > 0 || p.aguanta) continue; const d = h2(p.x - q.x, p.z - q.z); if (d > 22 || d > md || !H.loMira(est, p, q.x, q.z, 0.76)) continue;
      if (Math.abs(p.alza - Math.atan(0.45 / d)) > 0.55) continue; // mirando al piso no se le ve la cara
      if (d > 2.2 && !(p.linterna && d < 16 && H.loMira(est, p, q.x, q.z, 0.9))) { if (est.t - (q.claroT || -9) > 0.15) { q.claroT = est.t; q.claro = H.claridad(est, q.x, q.z); } if (q.claro < 0.1) continue; }
      mejor = p; md = d;
    }
    return mejor;
  }

  function paso(est, H) {
    const { M, DT, h2, lim, pon, camina, seVen } = H, q = est.inq, D = est.dir, T = est.tab[0] + est.tab[1] + est.tab[2], tranq = est.op.tranquilo ? 1 : 0, ox = q.x, oz = q.z;
    q.t += DT; const vivos = H.activos(est);
    if (q.est === "atrapa") { if (q.t > 2.7) { q.ve = 0; H.retira(est, est.varios ? 24 - T * 4 : 45 - T * 6); } return; }
    if (!vivos.length) { q.v = 0; return; }
    let j = vivos[0], dc = 1e9; for (const p of vivos) { const d = H.camino(est, p); if (d < dc) { dc = d; j = p; } } const cerca = q.cerca = dc, activo = q.est !== "lejos";
    for (const p of vivos) p.vistoT += DT; q.ciego = 0;

    // Con la fila en marcha es otro: va detrás de ella y la revisa (fila.js).
    if (est.fila && (est.fila.modo === "marcha" || est.fila.modo === "sale") && q.est !== "persigue") {
      if (H.senuelo(est, q, !q.fuera)) q.ve = Math.max(0, q.ve - DT * 0.3); else if (Fila.vigila(est, H)) Fila.duda(est, H, q.fuera ? null : publico(est, H));
      H.pisa(est, ox, oz); return;
    }
    if (q.est === "desfila" || q.est === "revista") H.retira(est, 14);

    /* --- un corte de luz lo llama --- */
    if (D.corte > 0) { D.corte -= DT; if (D.corte <= 0 && q.est !== "persigue") {
      D.calma = 0; q.fuera = false; if (cerca > 34 || cerca < 13) { const c = H.aDistancia(est, j, 18, 30); if (c >= 0) H.manda(est, c); }
      q.ve = 0; q.sosp = { x: D.donde.x, z: D.donde.z, que: "corte", t: est.t }; pon(q, "investiga"); q.duda = 0.4; est.ev.push(["llamado", q.x, q.z]);
    } }
    if (H.senuelo(est, q, activo)) { q.ve = Math.max(0, q.ve - DT * 0.3); H.pisa(est, ox, oz); return; } // tiene su aplauso

    /* --- el globo --- */
    const mira = activo ? publico(est, H) : null, antes = q.ve || 0;
    if (mira) {
      const d = h2(mira.x - q.x, mira.z - q.z); q.ve = Math.min(1, antes + DT * (q.est === "persigue" ? 0.55 : (0.42 + 0.6 * Math.max(0, 1 - d / 14)) * (1 + T * 0.15)) * (tranq ? 0.68 : 1));
      q.aburre = Math.min(q.aburre || 0, 3); mira.vistoT = 0; if (!q.saluda) { q.saluda = 1; est.ev.push(["visto", q.x, q.z, cerca]); }
      if (Math.floor(antes * 5) !== Math.floor(q.ve * 5)) est.ev.push(["infla", q.x, q.z, Math.floor(q.ve * 5)]);
    } else q.ve = Math.max(0, antes - DT * (q.est === "persigue" ? 0.15 - T * 0.012 : 0.06));

    const ve = p => p.dentro < 0 && h2(p.x - q.x, p.z - q.z) < 16 && seVen(est, q.x, q.z, p.x, p.z), aqui = vivos.find(ve), va = p => { pon2("acecha"); q.quien = est.jug.indexOf(p); q.pierde = 0; q.sosp = null; q.meta = -1; q.aburre = 0; q.saluda = 0; };
    function pon2(e) { const v = q.ve; pon(q, e); q.ve = v; }
    const revisa = p => { pon2("busca"); q.vueltas = 0; q.revisados = []; q.meta = -1; if (p && p.dentro >= 0) { const o = est.mapa.casilleros[p.dentro]; q.meta = M.cerca(est.libreInq, Math.floor(o.fx / M.CEL), Math.floor(o.fz / M.CEL), 4); } };
    const gira = (x, z, v) => { const g = Math.atan2(q.x - x, q.z - z) - q.giro; q.giro += lim(Math.atan2(Math.sin(g), Math.cos(g)), -DT * v, DT * v); };
    if (q.ve >= 1 && q.est !== "persigue" && mira) { pon2("persigue"); q.quien = est.jug.indexOf(mira); q.pierde = 0; q.oido = 0; H.animo(mira); D.persecuciones++; est.ev.push(["ve", q.quien, q.x, q.z]); }

    switch (q.est) {
      case "lejos": {
        D.calma -= DT; if (q.meta < 0 || camina(est, q.meta, 1.15)) q.meta = H.lejano(est, 30);
        if (D.calma <= 0) { const c = H.aDistancia(est, j, 15, 27); if (c >= 0) H.manda(est, c); q.fuera = false; q.ve = 0; pon(q, "ronda"); q.meta = -1; q.vueltas = 0; }
        break;
      }
      case "ronda": { // de salón en salón, tarareando
        if (aqui) { va(aqui); break; }
        if (q.espera > 0) { q.espera -= DT; q.v *= 0.85; } else if (q.meta < 0 || camina(est, q.meta, 1.7 + T * 0.1)) { q.espera = q.meta < 0 ? 0 : 0.8 + est.r() * 1.6; q.meta = H.cercaDe(est, j, 3, 13); q.vueltas = (q.vueltas || 0) + 1; }
        if (q.vueltas > 7) H.retira(est, 20 - T * 4 + est.r() * 9);
        break;
      }
      case "acecha": { // se te planta delante; con los ojos cerrados, se acerca a ver si es verdad
        const p = est.jug[q.quien]; if (!p || !p.vivo || p.fuera || p.caido || p.preso) { pon2("ronda"); q.meta = -1; q.vueltas = 3; break; }
        const d = h2(p.x - q.x, p.z - q.z), s = p.dentro < 0 && seVen(est, q.x, q.z, p.x, p.z); if (s) q.pierde = 0; else q.pierde += DT;
        if (p.dentro >= 0) { revisa(q.pierde < 1.2 ? p : null); break; }
        if (!mira && d < 9) q.aburre = (q.aburre || 0) + DT; if (q.aburre > (14 + T * 2) * (tranq ? 0.75 : 1)) { est.ev.push(["aburrido", q.x, q.z]); H.retira(est, 14 - T * 2 + est.r() * 7); break; }
        if (q.pierde > 8) { revisa(null); break; }
        if (est.paso % 18 === 0 || q.meta < 0) { // un sitio donde se le vea bien
          const lejos = p.aguanta ? 1.35 : 2.7; q.meta = -1; for (const a of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3]) { const g = p.giro + a, x = p.x - Math.sin(g) * lejos, z = p.z - Math.cos(g) * lejos, c = H.celda(x, z); if (est.libreInq[c] && seVen(est, p.x, p.z, x, z)) { q.meta = c; break; } }
          if (q.meta < 0) q.meta = p.distC;
        }
        if (h2((q.meta % M.N + 0.5) * M.CEL - q.x, ((q.meta / M.N | 0) + 0.5) * M.CEL - q.z) < 0.35 || d < 1.1) { q.v *= 0.7; gira(p.x, p.z, 6); }
        else { const llega = camina(est, q.meta, (2.6 + T * 0.2) * (tranq ? 0.88 : 1)); if (llega || d < 4) gira(p.x, p.z, 9); }
        break;
      }
      case "persigue": {
        const p = est.jug[q.quien]; if (!p || !p.vivo || p.fuera || p.caido || p.preso) { q.ve = 0; H.retira(est, 25); break; }
        const s = p.dentro < 0 && seVen(est, q.x, q.z, p.x, p.z); if (s) q.pierde = 0; else q.pierde += DT;
        if (p.dentro >= 0) { revisa(q.pierde < 1.2 ? p : null); break; }
        if (q.t < PAUSA) { q.v = 0; q.ve = 1; gira(p.x, p.z, 8); break; }
        if (s && h2(p.x - q.x, p.z - q.z) < H.K.alcance) { H.atrapa(est, p, p.tras > 0 && p.trasQ > 0 ? "casillero" : "alcanza"); return; }
        camina(est, p.distC, (2.6 + 2.8 * q.ve + T * 0.12) * (tranq ? 0.9 : 1));
        if (q.ve < 0.14 || q.pierde > 6) { est.ev.push(["perdio", q.x, q.z]); H.retira(est, 24 - T * 5 + est.r() * 9); } // se quedó sin aire
        break;
      }
      case "investiga": {
        if (aqui && q.t > 1) { va(aqui); break; } const s = q.sosp; if (q.duda > 0) { q.duda -= DT; q.v *= 0.85; }
        else if (!s || camina(est, M.cerca(est.libreInq, Math.floor(s.x / M.CEL), Math.floor(s.z / M.CEL), 12), 2.6 + T * 0.1) || q.t > 28) { q.sosp = null; revisa(null); }
        break;
      }
      case "busca": { // levanta los manteles
        const h = H.buscar(est, vivos, T, tranq); if (h === 1) return; if (h === 2) break;
        if (aqui && !(q.oido > 0)) va(aqui); else if (q.vueltas > 3 + T && !(q.oido > 0)) { q.revisados = []; H.retira(est, 30 - T * 5 + est.r() * 12); }
        break;
      }
      default: pon2("ronda"); q.meta = -1;
    }
    H.pisa(est, ox, oz);
  }
  return { paso, publico };
});
