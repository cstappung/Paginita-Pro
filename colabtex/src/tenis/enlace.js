/* El enlace entre el celular y el PC: una conexión directa (WebRTC), sin que nada del juego pase por la base.

   Para encontrarse usan un buzón de un solo uso con cuatro cartas: el celular deja un pedido (`p`), el PC
   contesta con su oferta (`o`), el celular con su respuesta (`r`), y de ahí en adelante se hablan solos. Cada
   carta lleva el número del pedido: si el celular se va y vuelve, pide de nuevo y lo viejo no se confunde.
   El buzón lo pone quien llama: la página con Firebase, las pruebas con uno de mentira. */
export const ICE = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }];
const espera = (pc, ms) => new Promise(si => { if (pc.iceGatheringState === "complete") return si(); const t = setTimeout(si, ms); pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") { clearTimeout(t); si(); } }); });
/* dos canales: uno que no reenvía (la postura, 30 veces por segundo) y uno seguro (los golpes) */
const canales = pc => [pc.createDataChannel("m", { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 }), pc.createDataChannel("g", { negotiated: true, id: 2 })];

export function ladoPC({ buzon, alDato, alEstado = () => {}, RTC = globalThis.RTCPeerConnection }) {
  let pc = null, ch = [], ped = "", muerto = false, vivo = false, ng = -1; const cierra = () => { try { pc?.close(); } catch {} pc = null; ch = []; if (vivo) { vivo = false; alEstado("fuera"); } };
  const off = buzon.escucha(async c => {
    if (muerto || !c) return;
    if (c.p && c.p !== ped) { ped = c.p; cierra(); alEstado("uniendo"); const mio = pc = new RTC({ iceServers: ICE }); ch = canales(mio); for (const d of ch) { d.onmessage = e => { let x; try { x = JSON.parse(e.data); } catch { return; } if (pc === mio && x && typeof x === "object") alDato(x); }; d.onopen = () => { if (pc === mio && !vivo) { vivo = true; alEstado("listo"); } }; }
      mio.onconnectionstatechange = () => { if (pc === mio && /failed|closed|disconnected/.test(mio.connectionState)) { if (mio.connectionState === "disconnected") setTimeout(() => { if (pc === mio && mio.connectionState !== "connected") cierra(); }, 4000); else { cierra(); alEstado("fallo"); } } };
      await mio.setLocalDescription(await mio.createOffer()); await espera(mio, 1500); if (pc === mio) buzon.pon({ o: { p: ped, s: mio.localDescription.sdp } }); }
    else if (c.r && c.r.p === ped && pc && pc.signalingState === "have-local-offer") { try { await pc.setRemoteDescription({ type: "answer", sdp: c.r.s }); } catch { cierra(); alEstado("fallo"); } }
    if (c.g && c.g.p === ped && c.g.n !== ng) { ng = c.g.n; if (!vivo) { vivo = true; alEstado("listo"); } alDato({ ...c.g, lento: true }); }   // sin conexión directa: los golpes por el buzón
  });
  return { envia(x) { const d = ch[1]; if (d?.readyState === "open") d.send(JSON.stringify(x)); }, get vivo() { return vivo; }, cierra() { muerto = true; off?.(); cierra(); buzon.borra?.(); } };
}
export function ladoCelular({ buzon, alDato = () => {}, alEstado = () => {}, RTC = globalThis.RTCPeerConnection, azar = () => (Math.random().toString(36).slice(2) + "0000").slice(0, 10) }) {
  let pc = null, ch = [], ped = "", dada = "", vivo = false, lento = false, reloj = 0, n = 0;
  function pide() { try { pc?.close(); } catch {} pc = null; ch = []; vivo = false; ped = azar(); dada = ""; alEstado("uniendo"); buzon.pon({ p: ped }); clearTimeout(reloj); reloj = setTimeout(() => { if (!vivo) { lento = dada === ped; alEstado(lento ? "lento" : "sin-respuesta"); } }, 11000); }
  const off = buzon.escucha(async c => {
    if (!c) { alEstado("cerrado"); return; }
    if (c.o && c.o.p === ped && dada !== ped) { dada = ped; const mio = pc = new RTC({ iceServers: ICE }); ch = canales(mio); ch[1].onmessage = e => { try { alDato(JSON.parse(e.data)); } catch {} }; ch[1].onopen = () => { if (pc === mio) { vivo = true; lento = false; clearTimeout(reloj); alEstado("listo"); } };
      mio.onconnectionstatechange = () => { if (pc === mio && /failed|closed/.test(mio.connectionState) && vivo) pide(); };
      try { await mio.setRemoteDescription({ type: "offer", sdp: c.o.s }); await mio.setLocalDescription(await mio.createAnswer()); await espera(mio, 1500); if (pc === mio) buzon.pon({ r: { p: ped, s: mio.localDescription.sdp } }); } catch { alEstado("fallo"); } }
  });
  pide();
  return { pide, postura(x) { const d = ch[0]; if (d?.readyState === "open" && d.bufferedAmount < 2000) d.send(JSON.stringify(x)); }, seguro(x) { const d = ch[1]; if (d?.readyState === "open") { d.send(JSON.stringify(x)); return true; } if (lento && x.y === "golpe") { buzon.pon({ g: { p: ped, n: ++n, y: "golpe", v: x.v, e: x.e, l: x.l, a: 6 } }); return true; } return false; }, get vivo() { return vivo; }, cierra() { off?.(); try { pc?.close(); } catch {} } };
}
