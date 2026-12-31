/* ¡Canta, Pollo! — los sonidos, todos sintetizados (no hay archivos que bajar).

   `CantaPolloSonido.suena(nombre, o)` toca un efecto; `musica(sí)` prende el
   bajo de sala de interrogatorio que va por debajo. El volumen y el silencio
   de la página los pone volumen.js, que se mete entre este contexto y el
   parlante: por eso va cargado antes. Un nombre que no exista no suena y no
   rompe nada. */
(() => {
  "use strict";
  let C = null, sal = null, mus = null, blanco = null, conMusica = true, bucle = null, pulso = 0, proximo = 0, baja = 0;
  const az = (a, b) => a + Math.random() * (b - a), uno = l => l[Math.floor(Math.random() * l.length)];
  const nota = n => 440 * Math.pow(2, (n - 69) / 12);
  try { conMusica = localStorage.getItem("cantapollo.musica") !== "0"; } catch (_) { /* sin almacenamiento */ }

  function abre() {
    if (C) return C;
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
    C = new A();
    const comp = C.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .003; comp.release.value = .18;
    sal = C.createGain(); sal.gain.value = 1.35; sal.connect(comp); comp.connect(C.destination);
    mus = C.createGain(); mus.gain.value = .5; mus.connect(comp);
    blanco = C.createBuffer(1, C.sampleRate * 2, C.sampleRate);
    const d = blanco.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return C;
  }
  const despierta = () => { if (abre() && C.state === "suspended") C.resume().catch(() => {}); };
  addEventListener("pointerdown", despierta, true); addEventListener("keydown", despierta, true);

  /* ---------- ladrillos ---------- */
  function sobre(g, t, d, v, a = .005, cola = .6) {
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(a, d * .5));
    g.gain.setValueAtTime(v, t + Math.max(a, d * (1 - cola))); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  }
  /* un tono que va de f0 a f1; `vib` [hz, profundidad] lo hace temblar */
  function tono(t, f0, f1, d, v = .3, tipo = "sine", o = {}) {
    const s = C.createOscillator(), g = C.createGain(); s.type = tipo;
    s.frequency.setValueAtTime(Math.max(20, f0), t); s.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d * (o.llega || 1));
    if (o.vib) { const l = C.createOscillator(), h = C.createGain(); l.frequency.value = o.vib[0]; h.gain.value = o.vib[1]; l.connect(h); h.connect(s.frequency); l.start(t); l.stop(t + d + .05); }
    sobre(g, t, d, v, o.a, o.cola ?? .6); let x = s;
    if (o.lp) { const f = C.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.q || .7; s.connect(f); x = f; }
    x.connect(g); g.connect(o.sal || sal); s.start(t); s.stop(t + d + .05); return s;
  }
  function ruido(t, d, f0, f1, v = .3, o = {}) {
    const s = C.createBufferSource(), f = C.createBiquadFilter(), g = C.createGain(); s.buffer = blanco; s.loop = true;
    f.type = o.tipo || "bandpass"; f.Q.value = o.q ?? 1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d);
    sobre(g, t, d, v, o.a ?? .003, o.cola ?? .9); s.connect(f); f.connect(g); g.connect(o.sal || sal); s.start(t, Math.random()); s.stop(t + d + .05);
  }
  /* una sílaba cantada: sierra por tres formantes */
  const VOCAL = { a: [820, 1250, 2700], e: [480, 1950, 2600], i: [300, 2300, 3000], o: [500, 880, 2500], u: [330, 760, 2300] };
  function silaba(t, f0, f1, d, v, vo = "a", o = {}) {
    const s = C.createOscillator(), g = C.createGain(), F = VOCAL[vo], F2 = VOCAL[o.a2 || vo], e = o.escala || 1.18; s.type = o.tipo || "sawtooth";
    s.frequency.setValueAtTime(f0, t); s.frequency.linearRampToValueAtTime(f1, t + d);
    if (o.vib) { const l = C.createOscillator(), h = C.createGain(); l.frequency.value = o.vib[0]; h.gain.value = o.vib[1]; l.connect(h); h.connect(s.frequency); l.start(t); l.stop(t + d + .05); }
    F.forEach((x, i) => { const b = C.createBiquadFilter(), h = C.createGain(); b.type = "bandpass"; b.Q.value = 7 + i * 2; b.frequency.setValueAtTime(x * e, t); b.frequency.linearRampToValueAtTime(F2[i] * e, t + d); h.gain.value = [1.6, 1.0, .45][i]; s.connect(b); b.connect(h); h.connect(g); });
    sobre(g, t, d, v, o.at || .012, o.cola ?? .35); g.connect(o.sal || sal); s.start(t); s.stop(t + d + .05);
  }
  /* parloteo: n sílabas al azar alrededor de una nota */
  function parla(t, n, f, v = .5, o = {}) {
    let x = t; for (let i = 0; i < n; i++) { const d = az(.07, .13) * (o.lento || 1), q = f * az(.86, 1.2) * (1 + (o.sube || 0) * i / n); silaba(x, q, q * az(.88, 1.12), d * 1.1, v, uno(["a", "e", "i", "o", "u"]), Object.assign({ a2: uno(["a", "e", "o"]) }, o)); if (Math.random() < .4) ruido(x, .025, az(2500, 5000), 3000, v * .25, { q: 2 }); x += d; } return x - t;
  }
  const golpe = (t, v = .8, f = 160) => { tono(t, f, 38, .2, v, "sine", { cola: .95 }); ruido(t, .07, 1400, 300, v * .55, { tipo: "lowpass" }); };
  const chas = (t, v = .7) => { ruido(t, .1, 3800, 900, v, { q: .6 }); ruido(t + .008, .05, 6500, 2500, v * .6, { q: .8 }); tono(t, 320, 90, .07, v * .5, "triangle"); };
  const camp = (t, f, d, v = .25, sale) => { for (const [m, a] of [[1, 1], [2.76, .5], [5.4, .22]]) tono(t, f * m, f * m, d / Math.sqrt(m), v * a, "sine", { cola: .98, sal: sale }); };
  const tecla = (t, n, v = .3, d = .5, sale) => { tono(t, nota(n), nota(n), d, v, "triangle", { cola: .96, sal: sale }); tono(t, nota(n) * 2, nota(n) * 2, d * .6, v * .35, "sine", { cola: .96, sal: sale }); };
  const bronce = (t, f, d, v = .22, f1) => { tono(t, f, f1 || f, d, v, "sawtooth", { lp: 1500, a: .03, cola: .25, vib: [6, f * .012] }); tono(t, f * 1.005, (f1 || f) * 1.005, d, v * .7, "sawtooth", { lp: 1100, a: .03, cola: .25 }); };
  const vidrio = (t, v = .5) => { for (let i = 0; i < 22; i++) tono(t + az(0, .5) * az(0, 1), az(1800, 7000), az(1800, 7000), az(.05, .28), v * az(.06, .2), "sine", { cola: .97 }); ruido(t, .3, 6000, 3000, v * .6, { tipo: "highpass" }); };
  const agua = (t, d, v = .3) => { ruido(t, d, 700, 500, v, { q: .5, cola: .3, a: .2 }); for (let x = 0; x < d; x += .06) { const f = az(300, 1100); tono(t + x, f, f * 1.7, .07, v * .3, "sine"); } };
  /* pedos: el chiste más viejo del mundo merece un buen algoritmo */
  function pedo(t, d, f, v, o = {}) { const s = C.createOscillator(), g = C.createGain(), h = C.createGain(), l = C.createOscillator(), b = C.createBiquadFilter(); s.type = "sawtooth"; l.type = "square"; const n = 7; for (let i = 0; i <= n; i++) { const x = t + d * i / n; s.frequency.linearRampToValueAtTime(f * az(.75, 1.25) * (1 + (o.sube || 0) * i / n), x + .001); l.frequency.linearRampToValueAtTime(az(18, 46) * (o.rapido || 1), x + .001); } h.gain.value = .5; l.connect(h.gain); b.type = "lowpass"; b.frequency.value = o.lp || 900; b.Q.value = 4; sobre(g, t, d, v, .01, .3); s.connect(h); h.connect(b); b.connect(g); g.connect(sal); s.start(t); l.start(t); s.stop(t + d + .05); l.stop(t + d + .05); ruido(t, d, 500, 300, v * .3, { q: .7, cola: .4 }); }
  const bocina = (t, d, f = 330, v = .28) => { for (const m of [1, 1.26, 1.5]) tono(t, f * m, f * m, d, v, "sawtooth", { lp: 2200, a: .02, cola: .15 }); };
  const motor = (t, d, f0, f1, v = .35) => { tono(t, f0, f1, d, v, "sawtooth", { lp: 420, vib: [24, f0 * .16], cola: .4, a: .1 }); ruido(t, d, 260, 420, v * .6, { q: .6, cola: .4, a: .1 }); };
  const bombo = (t, v = .7, s) => { tono(t, 130, 42, .18, v, "sine", { cola: .95, sal: s }); };
  const guiro = (t, v = .16, s) => { for (let i = 0; i < 4; i++) ruido(t + i * .022, .018, 5200, 5200, v, { q: 3, sal: s }); };
  const caja = (t, v = .3, s) => { ruido(t, .12, 2400, 1500, v, { q: .5, sal: s }); tono(t, 210, 150, .08, v * .6, "triangle", { sal: s }); };
  const bajo = (t, n, d, v = .4, s) => tono(t, nota(n), nota(n) * .995, d, v, "triangle", { lp: 700, cola: .7, sal: s });
  const chasq = (t, v = .2, s) => { ruido(t, .035, 2600, 1700, v, { q: 3, sal: s }); };

  /* ---------- los efectos ---------- */
  const F = {
    saca: t => { ruido(t, .16, 500, 3500, .3, { q: 2 }); tono(t + .1, 500, 900, .09, .15, "triangle"); },
    cachetada: (t, o) => { chas(t, 1.3 * (o.f || 1)); golpe(t, .6 * (o.f || 1), 200); },
    pescado: (t, o) => { chas(t, .8); tono(t, 260, 70, .22, .5, "sine", { vib: [38, 60] }); ruido(t + .02, .2, 900, 300, .5, { q: 1.5 }); },
    grito: (t, o) => { const v = .55 * (o.f || 1); silaba(t, 420, 980, .22, v, "a", { a2: "i" }); silaba(t + .2, 980, 620, .5, v, "a", { vib: [13, 70] }); },
    portazo: t => { golpe(t, 1, 120); ruido(t, .35, 700, 120, .6, { tipo: "lowpass" }); tono(t + .05, 90, 60, .3, .3, "triangle", { vib: [26, 14] }); },
    lanza: t => { ruido(t, .28, 400, 2600, 1.2, { q: 2.5 }); },
    vuela: t => { tono(t, 380, 760, .9, .16, "triangle", { vib: [17, 90] }); ruido(t, .9, 900, 2000, .22, { q: 3 }); },
    carcajada: (t, o) => { const f = az(330, 430); for (let i = 0; i < 8; i++) silaba(t + i * .125, f * (1.25 - i * .045), f * (1.05 - i * .045), .1, .42 * (o.f || 1), i % 3 ? "a" : "e"); },
    pop: (t, o) => { tono(t, 300, 1100, .07, .4 * (o.f || 1), "sine"); ruido(t, .02, 3000, 2000, .2); },
    pio: t => { for (let i = 0; i < 3; i++) tono(t + i * .11, 2300, 3300, .07, .13, "sine"); },
    helice: t => { for (let i = 0; i < 26; i++) ruido(t + i * .045, .04, 380 + i * 24, 300 + i * 20, .32, { q: 1.4 }); tono(t, 90, 320, 1.2, .2, "sawtooth", { lp: 800 }); },
    techo: t => { golpe(t, .9, 200); ruido(t, .5, 2200, 200, .7, { tipo: "lowpass" }); for (let i = 0; i < 8; i++) ruido(t + az(.1, .7), .05, az(600, 2000), 400, .25); },
    caida: t => { golpe(t, .85, 140); ruido(t, .16, 600, 140, .5, { tipo: "lowpass" }); tono(t + .07, 200, 120, .12, .2, "triangle"); },
    crema: t => { ruido(t, .22, 1400, 260, .7, { q: 1.2 }); tono(t, 240, 90, .16, .4, "sine", { vib: [30, 50] }); },
    lame: t => { for (let i = 0; i < 3; i++) { tono(t + i * .16, 320, 760, .11, .25, "sine"); ruido(t + i * .16, .08, 1200, 2400, .15, { q: 4 }); } },
    silbido: t => tono(t, 1900, 420, .55, .26, "sine", { cola: .15 }),
    pianito: t => { [72, 76, 79, 84, 79, 76, 72, 76].forEach((n, i) => tecla(t + i * .11, n, .2, .25)); },
    pianazo: t => { golpe(t, 1, 150); for (const n of [28, 34, 41, 47, 53, 54, 61, 66, 72, 73]) tecla(t + az(0, .03), n, .22, 1.9); ruido(t, .7, 1500, 160, .7, { tipo: "lowpass" }); for (let i = 0; i < 9; i++) tecla(t + .25 + i * az(.05, .1), Math.round(az(60, 96)), .08, .3); },
    boing: (t, o) => { tono(t, 150, 420, .55, .4 * (o.f || 1), "triangle", { vib: [21, 130], cola: .8 }); },
    tecla: (t, o) => { tecla(t, 72 + (o.n || 0), .35, .4); },
    motorMicro: t => { motor(t, 1.7, 48, 105, .5); },
    bocina: t => { bocina(t, .32); bocina(t + .4, .75); },
    choque: t => { golpe(t, 1, 180); vidrio(t, .7); ruido(t, .5, 2600, 200, .8, { tipo: "lowpass" }); },
    bocinaLejos: t => { bocina(t, .22, 300, .09); bocina(t + .3, .4, 300, .07); },
    papel: t => { for (let i = 0; i < 7; i++) ruido(t + i * .06, .06, az(2500, 6500), az(2000, 5000), .16, { q: .8 }); },
    retumba: t => { tono(t, 42, 34, 3.4, .55, "sawtooth", { lp: 130, vib: [9, 9], a: .4, cola: .3 }); ruido(t, 3.4, 130, 90, .8, { tipo: "lowpass", a: .4, cola: .3 }); for (let i = 0; i < 16; i++) tono(t + .3 + i * .19, az(1500, 2600), az(1500, 2600), .05, .05, "sine"); },
    sorbo: t => { ruido(t, .3, 900, 3400, .3, { q: 5 }); tono(t + .28, 380, 200, .06, .2, "sine"); },
    silencio: t => { camp(t, 880, 1.2, .08); },
    cadena: t => { for (let i = 0; i < 5; i++) camp(t + i * .05, az(1500, 2400), .1, .1); tono(t + .22, 150, 90, .12, .5, "square", { lp: 600 }); },
    glup: t => { tono(t, 200, 520, .09, .45, "sine"); tono(t + .1, 420, 140, .12, .4, "sine"); },
    caneria: t => { for (let i = 0; i < 7; i++) { golpe(t + i * .13, .3, 260 - i * 14); camp(t + i * .13, az(210, 420), .22, .12); } silaba(t + .2, 500, 620, .7, .12, "a", { vib: [9, 60] }); },
    chorro: t => agua(t, 1.1, .5),
    splash: t => { ruido(t, .5, 2600, 400, .8, { q: .5 }); tono(t, 180, 60, .2, .5); agua(t + .1, .6, .25); },
    cuac: t => { for (let i = 0; i < 2; i++) silaba(t + i * .19, 330, 270, .14, .55, "a", { a2: "e", escala: 1.35 }); },
    tia: t => { silaba(t, 380, 560, .16, .55, "i"); silaba(t + .16, 560, 640, .13, .55, "i"); silaba(t + .29, 640, 720, .1, .55, "o"); silaba(t + .4, 760, 700, .8, .6, "o", { vib: [7, 26] }); },
    estira: t => { tono(t, 130, 520, 1.0, .3, "sawtooth", { lp: 1300, vib: [31, 26], cola: .2 }); ruido(t, 1, 400, 1700, .2, { q: 6 }); },
    beso: (t, o) => { ruido(t, .09, 1300, 3600, .5 * (o.f || 1), { q: 5 }); tono(t + .05, 800, 1700, .06, .3 * (o.f || 1), "sine"); },
    tripas: t => { for (let i = 0; i < 6; i++) tono(t + i * .1, az(70, 130), az(60, 180), .13, .4, "sawtooth", { lp: 380, vib: [az(14, 30), 30] }); },
    peito: (t, o) => pedo(t, .42, 330, .3 * (o.f || 1), { sube: .9, rapido: 1.6, lp: 1700 }),
    peazo: t => { pedo(t, 1.35, 88, .55, { sube: -.2 }); pedo(t + .1, 1.2, 132, .3, {}); golpe(t, .6, 110); },
    carga: t => { ruido(t, .05, 1800, 900, .5); tono(t, 420, 260, .05, .3, "square", { lp: 1500 }); ruido(t + .14, .05, 1400, 700, .6); tono(t + .14, 280, 180, .06, .35, "square", { lp: 1200 }); },
    canon: t => { golpe(t, .7, 230); ruido(t, .13, 1600, 260, .6, { tipo: "lowpass" }); tono(t, 500, 130, .1, .3, "triangle"); },
    eructo: t => { silaba(t, 120, 84, .95, .9, "o", { a2: "a", vib: [29, 34], escala: .85 }); pedo(t, .8, 95, .25, {}); },
    cinta: t => { ruido(t, .35, 2200, 5200, .8, { q: 3 }); for (let i = 0; i < 9; i++) ruido(t + i * .035, .02, 3400, 3000, .3, { q: 2 }); },
    rasga: t => { ruido(t, .38, 900, 6800, .9, { q: 1.2, a: .02 }); chas(t + .3, .7); },
    chillido: t => { silaba(t, 900, 1500, .3, .6, "i"); silaba(t + .28, 1500, 1150, .9, .6, "a", { vib: [15, 120] }); },
    vidrio: t => vidrio(t, .8),
    mecha: t => { ruido(t, .8, 5200, 7200, .25, { q: 1, cola: .2 }); for (let i = 0; i < 9; i++) ruido(t + az(0, .8), .02, 6000, 4000, .3); },
    despega: t => { ruido(t, 1, 500, 5200, .9, { q: .7, cola: .4 }); tono(t, 240, 2400, .9, .22, "sawtooth", { lp: 3000 }); },
    espacio: t => { [60, 67, 72, 76].forEach((n, i) => tono(t + i * .22, nota(n), nota(n), 1.5 - i * .2, .09, "sine", { a: .3, vib: [4, 3], cola: .5 })); tono(t + .1, 1900, 1900, .06, .06); tono(t + .9, 1500, 1500, .06, .06); },
    explota: t => { golpe(t, 1.1, 110); ruido(t, 1.1, 2400, 60, 1.1, { tipo: "lowpass" }); for (let i = 0; i < 10; i++) ruido(t + az(.1, .9), .04, az(1500, 6000), 1500, .25); },
    tos: t => { for (let i = 0; i < 2; i++) { ruido(t + i * .22, .1, 1300, 700, .5, { q: 1 }); silaba(t + i * .22, 260, 190, .09, .35, "o"); } },
    sollozo: (t, o) => { for (let i = 0; i < 4; i++) silaba(t + i * .24, 560 - i * 30, 420 - i * 30, .16, .32 * (o.f || 1), "u", { a2: "o", vib: [12, 26] }); },
    llanto: t => { for (let i = 0; i < 3; i++) silaba(t + i * .85, 760, 520, .8, .6, "u", { a2: "a", vib: [8, 60] }); },
    agua: t => agua(t, 2.2, .32),
    desague: t => { for (let i = 0; i < 12; i++) tono(t + i * .07, 420 - i * 22, 700 - i * 40, .08, .22, "sine"); ruido(t, .9, 700, 220, .4, { q: 2 }); },
    silbidito: t => { [76, 79, 83, 81, 79].forEach((n, i) => tono(t + i * .13, nota(n), nota(n), .12, .16, "sine", { vib: [7, 14] })); },
    agonia: t => { silaba(t, 520, 340, .55, .5, "a", { vib: [9, 40] }); silaba(t + .55, 420, 190, .6, .4, "o", { a2: "u", vib: [6, 30] }); },
    angel: t => { [72, 76, 79, 84, 88, 91].forEach((n, i) => camp(t + i * .07, nota(n), 1.1, .07)); for (const n of [60, 64, 67]) silaba(t + .1, nota(n + 12), nota(n + 12), 1.5, .08, "a", { at: .3, vib: [5, 5] }); },
    succion: t => { ruido(t, .4, 600, 4200, .5, { q: 4, cola: .1 }); tono(t, 180, 900, .36, .25, "sine", { cola: .05 }); tono(t + .37, 700, 200, .06, .4); },
    sirena: t => tono(t, 640, 900, 1.3, .16, "square", { lp: 1600, vib: [3, 170], cola: .3 }),
    objecion: t => { bronce(t, 392, .16); bronce(t + .02, 494, .16); bronce(t + .18, 523, .65); bronce(t + .2, 659, .65); golpe(t + .18, .7); },
    cinta2: t => { for (let i = 0; i < 9; i++) silaba(t + i * .1, 430, 430, .07, .35, "e"); },
    cintaLenta: t => { silaba(t, 420, 90, 1.3, .5, "a", { a2: "o" }); tono(t, 600, 70, 1.3, .14, "sawtooth", { lp: 900 }); },
    alarma: t => { for (let i = 0; i < 6; i++) tono(t + i * .19, i % 2 ? 620 : 830, i % 2 ? 620 : 830, .17, .22, "square", { lp: 2400, cola: .15 }); },
    timbre: t => { for (let i = 0; i < 10; i++) camp(t + i * .05, 1500, .09, .16); },
    trombon: t => { bronce(t, 293, .3); bronce(t + .33, 277, .3); bronce(t + .66, 261, .3); bronce(t + .99, 246, 1.0, .24, 225); },
    balde: t => { camp(t, 310, 1.1, .5); golpe(t, .7, 230); agua(t + .05, .5, .35); },
    fuerza: t => { silaba(t, 260, 420, .75, .45, "i", { vib: [24, 26] }); tono(t, 90, 170, .7, .2, "sawtooth", { lp: 500 }); },
    pista: t => { [79, 84, 88, 91].forEach((n, i) => camp(t + i * .08, nota(n), .6, .2)); },
    redoble: t => { for (let i = 0; i < 26; i++) ruido(t + i * .033, .04, 1900, 1200, .12 + i * .012, { q: .7 }); },
    golpeseco: (t, o) => { golpe(t, .9 * (o.f || 1), 150); caja(t, .4 * (o.f || 1)); },
    bocinazo: t => { tono(t, 150, 142, .85, .4, "square", { lp: 900, cola: .15 }); tono(t, 158, 150, .85, .35, "sawtooth", { lp: 1100, cola: .15 }); },
    grillo: t => { for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) tono(t + k * .6 + i * .035, 4300, 4300, .025, .1, "sine"); },
    ronquido: t => { tono(t, 80, 110, .6, .4, "sawtooth", { lp: 420, vib: [27, 26] }); ruido(t, .6, 260, 500, .35, { q: 2, cola: .4 }); tono(t + .8, 900, 420, .5, .12, "sine"); },
    chamullo: t => { silaba(t, 260, 330, .13, .8, "a"); silaba(t + .13, 330, 420, .15, .85, "u"); silaba(t + .28, 440, 300, .5, .95, "o", { vib: [7, 14] }); ruido(t, .7, 1800, 1500, .1, { q: 3 }); tono(t + .7, 2400, 2700, .25, .05, "sine"); },
    habla: (t, o) => parla(t, o.n || 9, [150, 210, 118][(o.d || 0) % 3], .5, { sube: .25, escala: 1.02 }),
    pollo: t => { parla(t, 8, 420, .42); },
    gallito: t => { const d = parla(t, 5, 430, .42); silaba(t + d, 460, 1050, .12, .5, "o", { a2: "i" }); parla(t + d + .14, 4, 480, .4, { vib: [16, 30] }); },
    tiritona: t => { for (let i = 0; i < 22; i++) ruido(t + i * .075, .02, 3600, 3000, .3, { q: 4 }); silaba(t, 400, 380, 1.5, .2, "u", { vib: [15, 40] }); },
    loco: t => { for (let i = 0; i < 9; i++) { const n = [72, 79, 74, 84, 76, 67, 86, 72, 90][i]; tono(t + i * .13, nota(n), nota(n) * 1.3, .1, .2, "triangle", { vib: [22, 50] }); } for (let i = 0; i < 2; i++) { silaba(t + 1.3 + i * .5, 720, 720, .16, .5, "u"); silaba(t + 1.5 + i * .5, 560, 560, .2, .5, "u"); } },
    suspenso: t => { [38, 39, 38, 39].forEach((n, i) => bronce(t + i * .42, nota(n + 12), .3, .2)); tono(t, 52, 50, 1.8, .4, "sawtooth", { lp: 200, a: .3 }); },
    interruptor: t => { ruido(t, .02, 2500, 1500, .7); tono(t, 700, 300, .03, .3, "square"); tono(t + .02, 100, 100, .7, .08, "sawtooth", { lp: 500 }); },
    nudillos: t => { for (let i = 0; i < 5; i++) ruido(t + i * .07 + az(0, .02), .018, 1700, 900, 1.6, { q: 1.6 }); },
    gong: t => { for (const m of [1, 1.48, 2.09, 2.6, 3.4]) tono(t, 98 * m, 96 * m, 2.4 / Math.sqrt(m), .26 / m, "sine", { cola: .98 }); golpe(t, .7, 100); },
    jaula: t => { golpe(t, .9, 170); for (let i = 0; i < 7; i++) camp(t + az(0, .08), az(420, 1500), .9, .12); },
    victoria: t => { [[67, 0, .13], [67, .14, .13], [67, .28, .13], [72, .42, .3], [76, .42, .3], [70, .75, .25], [74, .75, .25], [72, 1.02, .6], [76, 1.02, .6], [79, 1.02, .6]].forEach(([n, x, d]) => bronce(t + x, nota(n), d, .15)); },
    zafa: t => { bajo(t, 40, .3, .5); [[64, 0], [67, .14], [70, .28], [71, .42], [74, .56]].forEach(([n, x]) => bronce(t + x, nota(n), .16, .15)); bronce(t + .72, nota(76), .6, .2); caja(t + .72, .4); },
    cumbia: t => {
      const p = .27, ac = [[57, 60, 64], [57, 60, 64], [55, 59, 62], [55, 59, 62]], me = [76, 0, 76, 74, 72, 0, 74, 76, 74, 0, 74, 72, 71, 0, 67, 0];
      for (let i = 0; i < 16; i++) { const x = t + i * p, a = ac[Math.floor(i / 4)]; if (i % 2 === 0) { bombo(x, .6); bajo(x, a[(i / 2) % 2 ? 2 : 0] - 24, .24, .5); } else for (const n of a) tono(x, nota(n + 12), nota(n + 12), .1, .08, "sawtooth", { lp: 1900 }); guiro(x, .14); if (i % 2) guiro(x + p / 2, .09); if (me[i]) { tono(x, nota(me[i]), nota(me[i]), .24, .13, "square", { lp: 2300, vib: [6, 7] }); silaba(x, nota(me[i] - 7), nota(me[i] - 7), .22, .22, uno(["o", "a", "i"]), { vib: [7, 9] }); } if (i % 4 === 2) caja(x, .2); }
    },
    funk: t => {
      const p = .14, b = [40, 0, 0, 40, 0, 52, 0, 50, 0, 47, 0, 45, 47, 0, 40, 0];
      for (let v = 0; v < 2; v++) for (let i = 0; i < 16; i++) { const x = t + (v * 16 + i) * p; if (i % 4 === 0) bombo(x, .65); if (i % 8 === 4) caja(x, .4); ruido(x, .03, 8000, 7000, i % 2 ? .05 : .09, { tipo: "highpass" }); if (b[i]) bajo(x, b[i] - 0, .16, .5); if (i === 6 || i === 14 || i === 11) for (const n of [64, 67, 71, 74]) tono(x, nota(n), nota(n), .07, .06, "sawtooth", { lp: 2600 }); }
    },
    /* los de la pantalla */
    clic: t => tono(t, 620, 880, .05, .14, "triangle"),
    carta: t => ruido(t, .08, 2200, 4200, .6, { q: 1.5 }),
    turno: t => { camp(t, 880, .4, .16); camp(t + .12, 1174, .5, .16); },
    tictac: t => { ruido(t, .02, 3000, 2600, 1.6, { q: 5 }); },
    aguja: t => tono(t, 200, 190, .06, .08, "square", { lp: 700 }),
    bien: t => { [76, 80, 83].forEach((n, i) => tecla(t + i * .07, n, .2, .3)); },
    mal: t => { tono(t, 240, 150, .25, .2, "sawtooth", { lp: 900 }); }
  };

  function suena(n, o) {
    const f = F[n]; if (!f || !abre() || C.state !== "running") return;
    if (["cumbia", "funk", "victoria", "gong", "espacio"].includes(n)) agacha(n === "cumbia" || n === "funk" ? 4.6 : 2);
    try { f(C.currentTime + .01, o || {}); } catch (e) { console.warn("[cantapollo] sonido", n, e); }
  }
  function agacha(s) { if (!mus) return; baja = C.currentTime + s; mus.gain.cancelScheduledValues(C.currentTime); mus.gain.setTargetAtTime(.0001, C.currentTime, .08); mus.gain.setTargetAtTime(.5, baja, .4); }

  /* ---------- la música: contrabajo, chasquidos y una sordina, en re menor ---------- */
  const PASEO = [38, 41, 45, 44, 43, 41, 40, 37, 38, 45, 50, 48, 46, 45, 43, 40], FRASE = { 5: 62, 6: 65, 7: 64, 13: 69, 14: 68, 15: 65 };
  let tenso = 0;
  function sigue() {
    if (!C || C.state !== "running") return;
    if (proximo < C.currentTime) proximo = C.currentTime + .05;
    while (proximo < C.currentTime + .4) {
      const p = .46 - tenso * .1, i = pulso % 16, vuelta = Math.floor(pulso / 16) % 4;
      bajo(proximo, PASEO[i], p * .95, .5, mus); if (i % 2) chasq(proximo, .22, mus); ruido(proximo, .05, 6500, 6500, .05, { q: 1, sal: mus }); if (i % 2) ruido(proximo + p * .66, .03, 7000, 7000, .035, { q: 1, sal: mus });
      if (vuelta % 2 && FRASE[i]) tono(proximo + (i % 2 ? 0 : p * .33), nota(FRASE[i] + 12), nota(FRASE[i] + 12), p * .8, .07, "sawtooth", { lp: 1200, vib: [6, 6], sal: mus });
      if (vuelta === 2 && (i === 3 || i === 11)) for (const n of [62, 65, 69, 71]) tecla(proximo + p * .6, n, .06, .5, mus);
      proximo += p; pulso++;
    }
  }
  function musica(si) { clearInterval(bucle); bucle = null; if (si && conMusica) { abre(); bucle = setInterval(sigue, 120); } }
  let quiere = false;
  window.CantaPolloSonido = {
    suena, despierta, NOMBRES: Object.keys(F),
    musica: si => { quiere = si; musica(si); }, tension: x => { tenso = Math.max(0, Math.min(1, x)); },
    get conMusica() { return conMusica; },
    ponMusica(si) { conMusica = !!si; try { localStorage.setItem("cantapollo.musica", si ? "1" : "0"); } catch (_) { /* da lo mismo */ } musica(quiere); }
  };
  document.addEventListener("visibilitychange", () => { if (!C) return; if (document.hidden) C.suspend().catch(() => {}); else C.resume().catch(() => {}); });
})();
