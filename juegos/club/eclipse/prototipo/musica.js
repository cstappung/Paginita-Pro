// MÚSICA DE LA PARTIDA: una pieza por mapa (la compone componer.py).
// QUÉ HACE: repite en bucle la pieza del escenario y, encima, una capa de tambores que sube cuando hay peligro.
// POR QUÉ ASÍ: las dos capas arrancan juntas y duran lo mismo, así que subir o bajar la tensión nunca desafina.
'use strict';
const MUSICA = (() => {
  const NOMBRES = ['santuario', 'jardin', 'ceniza'];
  const ruta = (n) => (globalThis.MUSICA_DATOS || {})[n] || `sonidos/${n}.mp3`;  // en el HTML único van adentro
  let ctx = null, total = null, capa = null, fuentes = [], mapa = -1, vol = 0.4, turno = 0, peligro = null;
  const listos = {};                                                              // audios ya descomprimidos
  const cargar = (n) => (listos[n] ||= fetch(ruta(n)).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)));
  function despierta() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
      ctx = new A(); total = ctx.createGain(); capa = ctx.createGain(); capa.gain.value = 0;
      total.gain.value = vol; capa.connect(total); total.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  }
  function parar() {                                                              // baja en medio segundo y se detiene
    turno++; peligro = null;                                                      // si no, los tambores no volvían
    for (const f of fuentes) { try { f.salida.gain.setTargetAtTime(0, ctx.currentTime, 0.12); f.stop(ctx.currentTime + 0.6); } catch { /* ya paró */ } }
    fuentes = []; mapa = -1;
  }
  async function pon(m) {
    if (!despierta() || m === mapa) return;
    parar(); mapa = m; const yo = turno; capa.gain.value = 0;
    const dos = await Promise.all([cargar(NOMBRES[m] + '-base'), cargar(NOMBRES[m] + '-fuerte')]).catch(() => null);
    if (!dos || yo !== turno) return;                                             // cambiaron de mapa mientras cargaba
    const cuando = ctx.currentTime + 0.05;
    fuentes = dos.map((buf, i) => {
      const f = ctx.createBufferSource(); f.buffer = buf; f.loop = true;
      f.loopStart = 0.12; f.loopEnd = buf.duration - 0.12;                        // salta el colchón de los extremos
      f.salida = ctx.createGain(); f.salida.gain.setValueAtTime(0, ctx.currentTime); f.salida.gain.linearRampToValueAtTime(1, cuando + 1);
      f.connect(f.salida); f.salida.connect(i ? capa : total); f.start(cuando, 0.12); return f;
    });
  }
  return {
    pon, parar,
    intensa(si) { if (ctx && si !== peligro) { peligro = si; capa.gain.setTargetAtTime(si ? 1 : 0, ctx.currentTime, si ? 0.4 : 1.5); } },
    pausa() { ctx?.suspend().catch(() => {}); },
    sigue() { ctx?.resume().catch(() => {}); },
    volumen(v) { vol = v; if (total) total.gain.setTargetAtTime(v, ctx.currentTime, 0.05); },
    agacha() { if (!total) return; total.gain.setTargetAtTime(vol * 0.4, ctx.currentTime, 0.03); total.gain.setTargetAtTime(vol, ctx.currentTime + 0.5, 0.3); },
    estado() { return { mapa, capas: fuentes.length, vol, peligro, ctx: ctx?.state }; },
  };
})();
window.MUSICA = MUSICA;
