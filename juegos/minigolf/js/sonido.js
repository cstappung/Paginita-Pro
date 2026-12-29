/* ============================================================
   MINIGOLF PRO — el sonido

   Qué hace: fabrica todos los efectos y la música con WebAudio, sin bajar
   ningún archivo (por eso el juego pesa tan poco). Va después de volumen.js,
   que se mete por debajo y le pone volumen y silencio a todo.
   La música es una vueltita de cuatro acordes por mundo: bajo, acorde
   punteado y una melodía que se sortea sobre la escala, siempre afinada.
   ============================================================ */
(function (raiz) {
  "use strict";
  let ctx = null, fx = null, mus = null, ruido = null, tema = "", reloj = 0, sig = 0, paso = 0;
  let conMusica = true; try { conMusica = localStorage.getItem("minigolf.musica") !== "0"; } catch (_) { /* sin memoria */ }

  /* El navegador solo deja sonar después de un toque: se llama en el primer gesto. */
  function abre() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      ctx = new A(); fx = ctx.createGain(); fx.gain.value = 0.9; mus = ctx.createGain(); mus.gain.value = conMusica ? 0.34 : 0;
      const comp = ctx.createDynamicsCompressor(); fx.connect(comp); mus.connect(comp); comp.connect(ctx.destination);
      ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;       // un segundo de ruido blanco
      reloj = setInterval(programa, 90);
    }
    if (ctx.state === "suspended") ctx.resume();
  }
  /* Una nota: frecuencia inicial → final, duración, forma de onda y fuerza. */
  function nota(f, f2, dur, tipo, vol, cuando, bus) {
    if (!ctx) return; const t = ctx.currentTime + (cuando || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo || "sine"; o.frequency.setValueAtTime(f, t); if (f2 && f2 !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || fx); o.start(t); o.stop(t + dur + 0.02);
  }
  /* Un soplido de ruido filtrado (agua, viento, golpes secos). */
  function soplo(dur, f, f2, vol, tipo, cuando, bus) {
    if (!ctx) return; const t = ctx.currentTime + (cuando || 0), s = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruido; s.loop = true; q.type = tipo || "bandpass"; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(f2 || f, t + dur); q.Q.value = 0.9;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(q); q.connect(g); g.connect(bus || fx); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  const arp = (l, d, dt, tipo, v) => l.forEach((f, i) => nota(f, f, d, tipo, v, i * dt));
  const fuerza = v => Math.max(0.12, Math.min(1, v / 7));   // qué tan fuerte fue el choque, 0..1
  const FX = {
    golpe: v => { soplo(0.05, 2600, 900, 0.35 * fuerza(v), "bandpass"); nota(420 + 60 * v, 190, 0.09, "triangle", 0.5 * fuerza(v)); },
    muro: v => { nota(240 + Math.random() * 40, 120, 0.08, "triangle", 0.42 * fuerza(v)); soplo(0.03, 1500, 700, 0.18 * fuerza(v)); },
    bola: v => { nota(1450, 1200, 0.07, "sine", 0.5 * fuerza(v)); nota(2300, 1900, 0.04, "triangle", 0.25 * fuerza(v)); },
    bote: v => nota(170, 80, 0.09, "sine", 0.45 * fuerza(v)),
    movil: v => { nota(310, 150, 0.12, "square", 0.16); soplo(0.06, 900, 400, 0.3); },
    tope: () => { nota(880, 1320, 0.16, "square", 0.16); nota(1760, 1760, 0.22, "sine", 0.2, 0.03); },
    turbo: () => { soplo(0.4, 400, 3200, 0.3); nota(220, 880, 0.3, "sawtooth", 0.09); },
    arena: () => soplo(0.22, 2400, 700, 0.3, "highpass"),
    agua: () => { soplo(0.5, 900, 260, 0.6, "lowpass"); for (let i = 0; i < 5; i++) nota(320 + i * 90, 700 + i * 120, 0.09, "sine", 0.13, 0.1 + i * 0.07); },
    lava: () => { soplo(0.8, 3000, 500, 0.45, "highpass"); nota(140, 50, 0.5, "sawtooth", 0.14); },
    fuera: () => nota(700, 110, 0.65, "sine", 0.32),
    riel: () => { nota(260, 640, 0.32, "sine", 0.3); soplo(0.4, 500, 1700, 0.18); },
    canon: () => { nota(130, 34, 0.55, "sine", 0.95); soplo(0.45, 1100, 120, 0.8, "lowpass"); },
    portal: () => { nota(300, 1500, 0.22, "sine", 0.28); nota(1500, 420, 0.3, "triangle", 0.16, 0.12); },
    sale: () => nota(560, 840, 0.12, "triangle", 0.25),
    salto: () => { nota(190, 720, 0.28, "triangle", 0.35); soplo(0.5, 800, 2600, 0.32); },
    boton: () => arp([392, 523, 784], 0.16, 0.07, "square", 0.12),
    labio: () => nota(520, 480, 0.06, "sine", 0.2),
    estrella: () => arp([988, 1319, 1568, 2093], 0.24, 0.055, "triangle", 0.24),
    hoyo: () => { nota(360, 150, 0.1, "sine", 0.6); for (let i = 0; i < 4; i++) nota(240 - i * 22, 170 - i * 15, 0.05, "triangle", 0.34 - i * 0.07, 0.09 + i * 0.055); arp([523, 659, 784, 1047], 0.3, 0.075, "triangle", 0.2); },
    uno: () => { arp([523, 659, 784, 1047, 1319, 1568, 2093], 0.5, 0.085, "square", 0.1); arp([262, 330, 392, 523], 0.8, 0.17, "triangle", 0.24); FX.aplauso(1.8); },
    aplauso: d => { if (ctx) for (let i = 0; i < (d || 1.2) * 34; i++) soplo(0.03, 1200 + Math.random() * 1500, 900, 0.1 + Math.random() * 0.1, "bandpass", 0.15 + Math.random() * (d || 1.2)); },
    turno: () => { nota(660, 660, 0.12, "triangle", 0.26); nota(990, 990, 0.2, "triangle", 0.26, 0.11); },
    tic: () => nota(1200, 1200, 0.03, "square", 0.1),
    clic: () => nota(620, 760, 0.05, "triangle", 0.2),
    fin: () => arp([523, 523, 523, 698, 880, 1047], 0.42, 0.12, "triangle", 0.26),
    pena: () => arp([440, 392, 330], 0.3, 0.14, "triangle", 0.18)
  };

  /* ---------- la música ---------- bpm, nota base, escala (en semitonos) y acordes (grados) */
  const MUS = {
    menu: { bpm: 104, base: 261.6, esc: [0, 2, 4, 7, 9], ac: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], onda: "triangle" },
    jardin: { bpm: 108, base: 293.7, esc: [0, 2, 4, 7, 9], ac: [[0, 4, 7], [5, 9, 12], [9, 12, 16], [7, 11, 14]], onda: "triangle" },
    pirata: { bpm: 126, base: 220, esc: [0, 3, 5, 7, 10], ac: [[0, 3, 7], [-2, 2, 5], [-4, 0, 3], [-5, -1, 2]], onda: "square", tres: true },
    volcan: { bpm: 96, base: 196, esc: [0, 3, 5, 7, 10], ac: [[0, 3, 7], [0, 3, 7], [5, 8, 12], [3, 7, 10]], onda: "sawtooth" },
    nieve: { bpm: 100, base: 349.2, esc: [0, 2, 4, 7, 11], ac: [[0, 4, 7], [4, 7, 11], [5, 9, 12], [7, 11, 14]], onda: "sine" },
    feria: { bpm: 120, base: 246.9, esc: [0, 2, 3, 7, 9], ac: [[0, 3, 7], [5, 8, 12], [-2, 2, 5], [3, 7, 10]], onda: "square" },
    espacio: { bpm: 84, base: 220, esc: [0, 2, 4, 6, 9], ac: [[0, 4, 11], [2, 6, 13], [-3, 4, 7], [-5, 2, 6]], onda: "sine" }
  };
  let mel = 2;
  function programa() {
    if (!ctx || ctx.state !== "running" || document.hidden) return;
    const m = MUS[tema]; if (!m || !conMusica) { sig = 0; return; }
    const d = 60 / m.bpm / 2; if (sig < ctx.currentTime) sig = ctx.currentTime + 0.06;     // corchea
    while (sig < ctx.currentTime + 0.28) {
      const N = m.tres ? 6 : 8, i = paso % N, a = m.ac[Math.floor(paso / N) % 4], cu = sig - ctx.currentTime, hz = s => m.base * Math.pow(2, s / 12);
      if (i === 0 || i === (m.tres ? 3 : 4)) nota(hz(a[0]) / 4, hz(a[0]) / 4, d * 2.4, "triangle", 0.5, cu, mus);                    // bajo
      if (i % 2 === (m.tres ? 0 : 1)) nota(hz(a[paso % 3]) / 1, 0, d * 1.6, "sine", 0.17, cu, mus);                                   // acorde punteado
      if (Math.random() < (i % 2 ? 0.28 : 0.62)) { mel = Math.max(0, Math.min(9, mel + Math.floor(Math.random() * 5) - 2)); nota(hz(m.esc[mel % 5] + 12 * Math.floor(mel / 5)), 0, d * 2.2, m.onda, m.onda === "square" || m.onda === "sawtooth" ? 0.055 : 0.17, cu, mus); }     // melodía
      if (i % 2 === 0) soplo(0.035, 6500, 6000, i === (m.tres ? 3 : 4) ? 0.12 : 0.05, "highpass", cu, mus);                         // platillo
      paso++; sig += d;
    }
  }
  raiz.MinigolfSonido = {
    abre, tema: t => { if (t !== tema) { tema = t; paso = 0; } },
    suena: (n, v) => { if (ctx && FX[n]) FX[n](v); },
    musica: si => { if (si != null) { conMusica = !!si; try { localStorage.setItem("minigolf.musica", si ? "1" : "0"); } catch (_) { /* sin memoria */ } if (mus) mus.gain.value = si ? 0.34 : 0; } return conMusica; }
  };
})(self);
