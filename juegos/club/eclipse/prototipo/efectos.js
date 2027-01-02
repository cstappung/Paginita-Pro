// EFECTOS propios del prototipo (sintetizados, sin archivos).
// POR QUÉ: el motor grande pone la música y los efectos "grandes"; aquí van las
// recompensas y golpes, que necesitan variar (nunca dos veces igual) y oírse claro.
'use strict';
const FX = (() => {
  let ctx = null, salida = null, ruido = null, vol = 0.8, cadena = 0, ultimaGema = 0;
  const limite = {};                                           // cuándo puede volver a sonar cada cosa
  function listo() {                                           // crea el audio la primera vez
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return false;
      ctx = new A(); salida = ctx.createGain(); salida.gain.value = vol;
      const freno = ctx.createDynamicsCompressor();            // evita que se sature cuando suena mucho
      salida.connect(freno).connect(ctx.destination);
      ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = ruido.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return vol > 0;
  }
  // Una nota que va de f1 a f2 en "dur" segundos.
  function nota(f1, f2, dur, v, tipo = 'triangle', cuando = 0) {
    const t = ctx.currentTime + cuando, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(salida); o.start(t); o.stop(t + dur + 0.02);
  }
  // Un soplido de ruido filtrado: explosiones, cortes, chispazos.
  function soplo(f1, f2, dur, v, cuando = 0) {
    const t = ctx.currentTime + cuando, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; f.type = 'bandpass'; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(salida); s.start(t); s.stop(t + dur + 0.02);
  }
  const azar = (f) => f * (0.92 + Math.random() * 0.16);       // ±8 % de tono
  const ESCALA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];     // las gemas seguidas suben por esta escala
  const RECETAS = {
    gema() {
      const ahora = ctx.currentTime;
      cadena = ahora - ultimaGema < 0.5 ? (cadena + 1) % ESCALA.length : 0; ultimaGema = ahora;
      const f = 620 * 2 ** (ESCALA[cadena] / 12);
      nota(f, f, 0.09, 0.22, 'sine'); nota(f * 2, f * 2, 0.07, 0.08, 'sine', 0.02);
    },
    golpe() {                                                  // tres variantes: no cansa tanto
      const v = Math.floor(Math.random() * 3);
      soplo(azar([1900, 1400, 2500][v]), 500, 0.05, 0.15); nota(azar([240, 190, 300][v]), 120, 0.05, 0.08, v ? 'triangle' : 'square');
    },
    critico() { soplo(azar(3200), 700, 0.09, 0.34); nota(azar(520), 160, 0.11, 0.2, 'square'); },
    muerte(grande) { nota(azar(grande ? 260 : 420), 90, grande ? 0.16 : 0.09, grande ? 0.3 : 0.18); soplo(azar(900), 200, 0.08, 0.16); },
    jefeMuerto() { soplo(2600, 90, 0.9, 0.6); nota(330, 45, 0.9, 0.5, 'sawtooth'); for (let i = 0; i < 4; i++) nota(392 * 2 ** ([0, 4, 7, 12][i] / 12), 392 * 2 ** ([0, 4, 7, 12][i] / 12), 0.35, 0.2, 'square', 0.35 + i * 0.09); },
    bomba() { soplo(3000, 60, 0.7, 0.7); nota(300, 35, 0.6, 0.45, 'sawtooth'); },
    iman() { nota(300, 1500, 0.45, 0.25, 'sawtooth'); nota(450, 2200, 0.45, 0.14, 'sine', 0.05); },
    comer() { nota(330, 520, 0.1, 0.3); nota(520, 780, 0.14, 0.3, 'triangle', 0.11); },
    elegir() { nota(660, 660, 0.08, 0.25, 'square'); nota(990, 990, 0.16, 0.2, 'square', 0.07); },
    cofre() { [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => { const f = 523 * 2 ** (n / 12); nota(f, f, 0.3, 0.2, 'square', i * 0.07); }); },
    latido() { nota(220, 110, 0.14, 0.4, 'sine'); nota(200, 100, 0.14, 0.3, 'sine', 0.17); },
    estallido() { soplo(700, 150, 0.22, 0.3); nota(210, 70, 0.2, 0.25, 'square'); },
    // Un sonido para cada arma secundaria.
    bobinas() { soplo(2500, 2000, 0.04, 0.1); }, campo() { nota(azar(190), 300, 0.1, 0.1, 'sawtooth'); },
    chispas() { nota(azar(900), 1500, 0.07, 0.09, 'square'); }, tormenta() { soplo(4500, 300, 0.25, 0.3); },
    disco() { soplo(500, 1800, 0.22, 0.16); },
    torre() { nota(110, 440, 0.3, 0.16, 'sawtooth'); soplo(2400, 900, 0.2, 0.12); },
    enjambre() { soplo(5000, 400, 0.3, 0.24); nota(1200, 300, 0.2, 0.12, 'square'); },
    volcan() { soplo(900, 80, 0.4, 0.4); nota(180, 50, 0.35, 0.3, 'sawtooth'); },
    aviso() { nota(880, 880, 0.1, 0.22, 'square'); nota(880, 880, 0.1, 0.22, 'square', 0.16); }, minas() { nota(200, 320, 0.08, 0.14, 'square'); },
  };
  const ESPERA = { gema: 0.05, golpe: 0.14, critico: 0.14, muerte: 0.11, latido: 0.9, campo: 0.5, chispas: 0.5, volcan: 0.8, enjambre: 0.8, torre: 0.9 };
  return {
    toca(nombre, extra) {                                      // pide un sonido (con límite para no amontonar)
      if (!listo() || !RECETAS[nombre]) return;
      if (ctx.currentTime < (limite[nombre] || 0)) return;
      limite[nombre] = ctx.currentTime + (ESPERA[nombre] || 0.12);
      RECETAS[nombre](extra);
    },
    volumen(v) { vol = v; if (salida) salida.gain.value = v; },
  };
})();
