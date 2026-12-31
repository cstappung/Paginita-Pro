/* Sonidos de La Pinta, todos sintetizados. Pasan por `destination`, que
   volumen.js ya envuelve con el silencio y el volumen del sitio. */
let ctx = null, ruido = null;
export function despierta() {
  try {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ctx.state === 'suspended') ctx.resume();
  } catch { ctx = null; }
}
function sopla(f, dur, vol, q = 1, tipo = 'bandpass', a = 0, f2 = 0) {
  if (!ctx || ctx.state !== 'running' || vol < 0.004) return;
  const t = ctx.currentTime + a, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = ruido; b.type = tipo; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur); b.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); s.connect(b).connect(g).connect(ctx.destination); s.start(t, Math.random() * 0.5); s.stop(t + dur);
}
function tono(f, dur, vol, tipo = 'sine', a = 0, f2 = 0) {
  if (!ctx || ctx.state !== 'running' || vol < 0.004) return;
  const t = ctx.currentTime + a, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
// `d`: a qué distancia pasa; lejos se oye menos.
const lejos = d => 1 / (1 + d * d * 0.03);
export const suena = {
  palma: (d, zinc) => { const v = lejos(d); sopla(zinc ? 1700 : 700, 0.09, 0.5 * v, 1.2); tono(zinc ? 210 : 120, 0.12, 0.3 * v, zinc ? 'triangle' : 'sine', 0, zinc ? 160 : 60); },
  pisa: d => sopla(420, 0.05, 0.12 * lejos(d), 1.5),
  lanza: d => sopla(500, 0.2, 0.16 * lejos(d), 0.8, 'bandpass', 0, 1800),
  cae: (d, f) => { tono(95, 0.16, Math.min(0.4, f * 0.04) * lejos(d), 'sine', 0, 45); sopla(300, 0.1, Math.min(0.3, f * 0.03) * lejos(d)); },
  resbala: () => sopla(1500, 0.35, 0.18, 3, 'bandpass', 0, 350),
  pintura: d => { const v = 0.45 + 0.55 * lejos(d); sopla(900, 0.3, 0.6 * v, 0.7, 'lowpass', 0, 200); tono(330, 0.18, 0.3 * v, 'sine', 0.02, 90); tono(520, 0.14, 0.18 * v, 'sine', 0.13, 180); },
  chilla: d => { const v = 0.12 * lejos(d); tono(900, 0.09, v, 'triangle', 0, 1500); tono(1300, 0.12, v, 'triangle', 0.1, 850); },
  latido: k => { tono(62, 0.13, 0.5 * k, 'sine', 0, 42); tono(56, 0.13, 0.36 * k, 'sine', 0.17, 38); },
  cuenta: ya => tono(ya ? 780 : 520, ya ? 0.3 : 0.1, 0.16, 'triangle'),
  ronda: gano => (gano ? [392, 494, 587, 784] : [440, 370, 311]).forEach((f, i) => tono(f, 0.22, 0.16, 'triangle', i * 0.12)),
};
