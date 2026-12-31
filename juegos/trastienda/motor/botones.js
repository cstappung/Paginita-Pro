/* TRASTIENDA · nivel 4, el hotel: el Botones.
   Le cosieron dos botones donde iban los ojos, y no soporta que lo vean andar:
   **solo se mueve cuando nadie lo mira**. Mirarlo es tenerlo delante, con luz
   (de un tubo, de tu linterna, o a dos pasos) y sin que esté dando la hora.

   Llega por la espalda y, antes de tomarte, **toca su campanilla** y espera un
   segundo y tanto: es tu turno para darte vuelta. Si lo miras lo suficiente
   (`q.harto`) se va en cuanto le quitas los ojos de encima.

   Estados: `ronda` busca huéspedes; `acecha` va a tu espalda; `persigue` es
   desde la campanilla hasta que te alcanza; `investiga`, el timbre del mesón, sus cosas o un espejo;
   `libre`: le mostraste su retrato y te lleva al ascensor (`guia`, hotel.js). */
(function (raiz, fabrica) {
  if (typeof module === "object" && module.exports) module.exports = fabrica(require("./hotel.js"));
  else raiz.TrastiendaBotones = fabrica(raiz.TrastiendaHotel);
})(typeof self !== "undefined" ? self : this, function (Hotel) {
  "use strict";
  const AVISO = 1.1, AQUI = 2.3; // lo que espera después de la primera campanilla (cada una apura la siguiente); a qué distancia la toca

  /* ¿Alguien lo está viendo? El margen es ancho a propósito: si se asoma una
     manga por el borde de la pantalla, ya no se mueve. */
  function mirado(est, H) {
    const { h2 } = H, q = est.inq; if (est.negro > 0) return false;
    for (const p of H.activos(est)) {
      if (p.dentro >= 0 || p.tras > 0) continue; const d = h2(p.x - q.x, p.z - q.z);
      if (d > 1.2 && !H.loMira(est, p, q.x, q.z, 0.5)) continue; if (d <= 1.2 && !H.loMira(est, p, q.x, q.z, 0.15)) continue;
      if (p.alza + 0.62 < Math.atan(-1.6 / d) || p.alza - 0.62 > Math.atan(0.8 / d)) continue; // mira al piso o al cielo
      if (d < 2.5) return true;
      if (p.linterna && d < 18 && H.loMira(est, p, q.x, q.z, 0.88)) return true;
      if (est.t - (q.claroT || -9) > 0.15) { q.claroT = est.t; q.claro = H.claridad(est, q.x, q.z); } if (q.claro > 0.1) return true;
    }
    return false;
  }
  const paciencia = (est, T) => (5 + T * 2.5) * (est.op.tranquilo ? 0.7 : 1);

  function paso(est, H) {
    if (est.hotel.libre) return Hotel.guia(est, H);
    const { M, DT, h2, lim, pon, camina, seVen } = H, q = est.inq, D = est.dir, T = est.tab[0] + est.tab[1] + est.tab[2], tranq = est.op.tranquilo ? 1 : 0, ox = q.x, oz = q.z;
    q.t += DT; const vivos = H.activos(est);
    if (q.est === "atrapa") { if (q.t > 2.7) H.retira(est, est.varios ? 24 - T * 4 : 36 - T * 6); return; }
    if (!vivos.length) { q.v = 0; return; }
    let j = vivos[0], dc = 1e9; for (const p of vivos) { const d = H.camino(est, p); if (d < dc) { dc = d; j = p; } } const cerca = q.cerca = dc, activo = q.est !== "lejos";
    for (const p of vivos) p.vistoT += DT; q.ciego = 0;

    /* --- lo miran: ni un dedo --- */
    if (activo && mirado(est, H)) {
      if (!(q.fijo > 0) && est.t - (q.vistoT || -99) > 7 && cerca < 16) est.ev.push(["visto", q.x, q.z, cerca]);
      q.vistoT = est.t; q.fijo = 0.22; if (!vivos.some(p => p.haz > 0 && Hotel.DURA[p.hazQ || p.mira && p.mira.q])) q.harto = (q.harto || 0) + DT; // que lo miren de cerca o le muestren algo lo distrae
      if (q.est === "persigue") { pon(q, "acecha"); q.tregua = 2.5 - T * 0.5; } else if (q.oido > 0) q.oido = 0;
      if (q.harto > paciencia(est, T) && !q.irse) { q.irse = 1; est.ev.push(["cede", q.x, q.z]); }
    }
    if (activo && q.fijo > 0) { q.fijo -= DT; q.v = 0; q.anda = 0; if (D.corte > 0.5) D.corte -= DT; return; } // un parpadeo de gracia
    if (activo && q.irse) { q.irse = 0; q.harto = 0; q.bobo = 0; H.retira(est, 14 - T * 2 + est.r() * 7); return; } // dejas de mirar, y ya no está

    /* --- el timbre, o sus maletas abiertas, lo llaman --- */
    if (D.corte > 0) { D.corte -= DT; if (D.corte <= 0 && q.est !== "persigue") {
      D.calma = 0; q.fuera = false; if (cerca > 36 || cerca < 14) { const c = H.aDistancia(est, j, 20, 32); if (c >= 0) H.manda(est, c); }
      q.sosp = { x: D.donde.x, z: D.donde.z, que: "corte", t: est.t }; pon(q, "investiga"); q.duda = 0.4; est.ev.push(["llamado", q.x, q.z]);
    } }
    if (H.senuelo(est, q, activo)) { H.pisa(est, ox, oz); return; } // se está mirando en un espejo

    const ve = p => p.dentro < 0 && h2(p.x - q.x, p.z - q.z) < 17 && seVen(est, q.x, q.z, p.x, p.z), aqui = vivos.find(ve), va = p => { pon(q, "acecha"); q.quien = est.jug.indexOf(p); q.pierde = 0; q.sosp = null; q.meta = -1; q.tregua = Math.max(q.tregua || 0, 1.5); };
    q.tregua = Math.max(0, (q.tregua || 0) - DT);
    const lee = p => { q.ultimo = { x: p.x, z: p.z, vx: p.vx, vz: p.vz, t: est.t, k: est.jug.indexOf(p) }; q.pierde = 0; };
    const revisa = p => { pon(q, "busca"); q.vueltas = 0; q.revisados = []; q.meta = -1; if (p && p.dentro >= 0) { const o = est.mapa.casilleros[p.dentro]; q.meta = M.cerca(est.libreInq, Math.floor(o.fx / M.CEL), Math.floor(o.fz / M.CEL), 4); } };
    const sinLuz = est.negro > 0 || est.apagon > 0;

    switch (q.est) {
      case "lejos": {
        D.calma -= DT * (vivos.some(p => p.cua >= 0) ? 2.2 : 1); if (q.meta < 0 || // con un retrato en la mano, vuelve antes
          camina(est, q.meta, 1.15)) q.meta = H.lejano(est, 30);
        if (D.calma <= 0) { const c = H.aDistancia(est, j, 15, 28); if (c >= 0) H.manda(est, c); q.fuera = false; q.harto = 0; q.irse = 0; q.fijo = 0; q.toques = 0; pon(q, "ronda"); q.meta = -1; q.vueltas = 0; }
        break;
      }
      case "ronda": {
        if (aqui) { va(aqui); break; }
        if (est.paso % 12 === 0) { const p = vivos.find(p => p.modo === 3 && p.dentro < 0 && H.camino(est, p) < 15); if (p) { va(p); est.ev.push(["oyo", q.x, q.z, cerca]); break; } }
        if (q.espera > 0) { q.espera -= DT; q.v *= 0.85; }
        else if (q.meta < 0 || camina(est, q.meta, 1.9 + T * 0.1)) { q.espera = q.meta < 0 ? 0 : 0.6 + est.r() * 1.6; q.meta = H.cercaDe(est, j, 3, 14); q.vueltas = (q.vueltas || 0) + 1; }
        if (q.vueltas > 7) H.retira(est, 22 - T * 4 + est.r() * 10);
        break;
      }
      case "acecha": {
        const p = est.jug[q.quien]; if (!p || !p.vivo || p.fuera || p.caido || p.preso) { pon(q, "ronda"); q.meta = -1; q.vueltas = 3; break; }
        const d = h2(p.x - q.x, p.z - q.z), s = p.dentro < 0 && seVen(est, q.x, q.z, p.x, p.z); if (s) lee(p); else q.pierde += DT;
        if (p.dentro >= 0) { revisa(q.pierde < 1.2 ? p : null); break; }
        if (q.pierde > 6 && H.camino(est, p) > 8 || q.pierde > 14) { est.ev.push(["perdio", q.x, q.z]); revisa(null); break; }
        const junto = q.tregua > 0 ? 2.4 : 1.7;
        if (s && d < junto) { q.v *= 0.6; const g = Math.atan2(q.x - p.x, q.z - p.z) - q.giro; q.giro += lim(Math.atan2(Math.sin(g), Math.cos(g)), -DT * 8, DT * 8); }
        else camina(est, p.distC, (sinLuz ? 3.9 : 3.0) * (tranq ? 0.88 : 1) + T * 0.2);
        if (s && d < AQUI && q.tregua <= 0 && !est.negro && !(p.haz > 0.85)) { pon(q, "persigue"); q.pierde = 0; q.toques = (q.toques || 0) + 1; H.animo(p); D.persecuciones++; est.ev.push(["ve", q.quien, q.x, q.z]); }
        break;
      }
      case "persigue": { // sonó la campanilla
        const p = est.jug[q.quien]; if (!p || !p.vivo || p.fuera || p.caido || p.preso) { H.retira(est, 25); break; }
        const d = h2(p.x - q.x, p.z - q.z), s = p.dentro < 0 && seVen(est, q.x, q.z, p.x, p.z); if (s) lee(p); else q.pierde += DT;
        if (p.dentro >= 0) { revisa(q.pierde < 1.2 ? p : null); break; }
        const g = Math.atan2(q.x - p.x, q.z - p.z) - q.giro; if (q.t < Math.max(0.75, AVISO - (q.toques - 1) * 0.10 - T * 0.07) + tranq * 0.6) { q.v = 0; q.giro += lim(Math.atan2(Math.sin(g), Math.cos(g)), -DT * 6, DT * 6); break; }
        if (d < H.K.alcance && s && !est.negro) { H.atrapa(est, p, p.tras > 0 && p.trasQ > 0 ? "casillero" : "espalda"); return; }
        camina(est, p.distC, (4.9 + T * 0.15) * (tranq ? 0.9 : 1));
        if (q.pierde > 3 || q.t > 11) { est.ev.push(["perdio", q.x, q.z]); pon(q, "acecha"); q.tregua = 4; }
        break;
      }
      case "investiga": {
        if (aqui && q.t > 1) { va(aqui); break; } const s = q.sosp; if (q.duda > 0) { q.duda -= DT; q.v *= 0.85; }
        else if (!s || camina(est, M.cerca(est.libreInq, Math.floor(s.x / M.CEL), Math.floor(s.z / M.CEL), 12), 2.7 + T * 0.1) || q.t > 28) { q.sosp = null; revisa(null); }
        break;
      }
      case "busca": { // revisa los roperos: por la rendija, dos botones
        const h = H.buscar(est, vivos, T, tranq); if (h === 1) return; if (h === 2) break;
        if (aqui && !(q.oido > 0)) va(aqui); else if (q.vueltas > 3 + T && !(q.oido > 0)) { q.revisados = []; H.retira(est, 32 - T * 5 + est.r() * 12); }
        break;
      }
      default: pon(q, "ronda"); q.meta = -1;
    }
    H.pisa(est, ox, oz);
  }
  return { paso, mirado, AVISO };
});
