/* La voz de un compañero, como sale por la radio del traje: banda angosta,
   comprimida, un poco saturada, con estática que crece con la distancia y el
   chasquido de abrir y cerrar. Se arma sobre cualquier contexto de audio, así
   que también corre sin conexión (tests y muestras). */
const CURVA = (() => { const n = 1025, c = new Float32Array(n), k = 2.6, s = 0.12; for (let i = 0; i < n; i++) { const x = i / 512 - 1; c[i] = (Math.tanh(k * x + s) - Math.tanh(s)) / Math.tanh(k); } return c; })();
export const ADELANTO = 0.06; // la voz va este rato detrás de quien escucha si alguien habla: así abrir no se come la primera sílaba
let estatica = new WeakMap();
function ruido(ac) {
  let b = estatica.get(ac); if (b) return b; const n = ac.sampleRate * 2; b = ac.createBuffer(1, n, ac.sampleRate); const o = b.getChannelData(0); let s = 4711;
  for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; o[i] = (s / 2147483647) * 2 - 1; } estatica.set(ac, b); return b;
}
const filtro = (ac, t, f, q = 0.707, g = 0) => { const n = ac.createBiquadFilter(); n.type = t; n.frequency.value = f; n.Q.value = q; n.gain.value = g; return n; };
const gan = (ac, v) => { const g = ac.createGain(); g.gain.value = v; return g; };

export function radio(ac, fuente) {
  const espera = ac.createDelay(0.2); espera.delayTime.value = ADELANTO;
  const comp = ac.createDynamicsCompressor(); comp.threshold.value = -28; comp.knee.value = 10; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.12;
  const sat = ac.createWaveShaper(); sat.curve = CURVA; sat.oversample = "2x";
  const llave = gan(ac, 0), sale = gan(ac, 1), est = gan(ac, 0), lazo = ac.createBufferSource(); lazo.buffer = ruido(ac); lazo.loop = true;
  let n = fuente; for (const m of [espera, filtro(ac, "highpass", 380), filtro(ac, "highpass", 380), comp, sat, filtro(ac, "peaking", 1700, 0.9, 5), filtro(ac, "lowpass", 3100), filtro(ac, "lowpass", 3100), llave, sale]) { n.connect(m); n = m; }
  lazo.connect(filtro(ac, "bandpass", 1900, 0.6)).connect(est); est.connect(sale); lazo.start();
  let abierta = false, fija = false;
  return {
    sale, get abierta() { return abierta; },
    // Abre o cierra. `r`: estática de fondo mientras habla.
    abre(si, r = 0.01, t = ac.currentTime) {
      if (si === abierta) return; abierta = si; const g = est.gain; if (!fija) llave.gain.cancelScheduledValues(t); g.cancelScheduledValues(t);
      if (si) { if (!fija) llave.gain.setTargetAtTime(0.38, t + 0.02, 0.008); g.setValueAtTime(0.0001, t); g.linearRampToValueAtTime(0.055, t + 0.008); g.setTargetAtTime(r, t + 0.03, 0.02); }
      else { if (!fija) llave.gain.setTargetAtTime(0, t, 0.012); g.setValueAtTime(r, t); g.linearRampToValueAtTime(0.09, t + 0.012); g.setTargetAtTime(0, t + 0.09, 0.022); }
    },
    // En un equipo muy lento nadie alcanza a abrir a tiempo: la voz queda pasando siempre y solo la estática va y viene.
    deja(si, t = ac.currentTime) { if (si === fija) return; fija = si; llave.gain.setTargetAtTime(si || abierta ? 0.38 : 0, t, 0.02); },
    fondo(r, t = ac.currentTime) { if (abierta) est.gain.setTargetAtTime(r, t + 0.1, 0.15); },
    suelta() { try { lazo.stop(); } catch (_) { /* ya paró */ } fuente.disconnect(espera); sale.disconnect(); },
  };
}

// El clic de tu propia radio al apretar o soltar el botón.
export function clic(ac, a, si) {
  const s = ac.createBufferSource(), g = gan(ac, 0), t = ac.currentTime; s.buffer = ruido(ac); s.connect(filtro(ac, "bandpass", si ? 2300 : 1500, 0.8)).connect(g).connect(a);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045, t + 0.006); g.gain.setTargetAtTime(0, t + 0.03, si ? 0.012 : 0.028); s.start(t, Math.random()); s.stop(t + 0.3);
}
