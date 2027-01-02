/* Mundos Partidos: todo lo que suena se fabrica aquí, sin archivos. Golpes =
   aire + cuero + un bajo que cae; los poderes, ruido filtrado que sube y baja;
   la música, una banda de feria con guitarras que cambia con el lugar.
   El volumen y el silencio los pone ../audio/volumen.js por debajo. */
const A = (n, a = .5) => n + (Math.random() - .5) * a, N = m => 440 * Math.pow(2, (m - 69) / 12);

/* Cada tema: acordes por compás (raíz, 'm' menor, 'M' mayor, '5' quinta) y una
   voz de dieciséis por compás. Números = nota MIDI, 0 = silencio, -1 = sigue. */
const S = t => t.trim().split(/\s+/).map(x => x === "." ? 0 : x === "-" ? -1 : +x);
const TEMAS = {
  feria: { bpm: 158, voz: "square", brillo: 2600, ac: [[38, "m"], [38, "m"], [34, "M"], [33, "M"], [38, "m"], [41, "M"], [43, "m"], [33, "M"]], bajo: "galope",
    mel: [S("74 - 73 74 77 - 74 - 69 - 74 - 77 76 74 73"), S("74 - - - 81 - 80 81 82 - 81 - 77 - 74 -"), S("77 - 76 77 82 - 77 - 74 - 77 - 82 81 79 77"), S("76 - - - 73 - 76 - 79 - 76 - 73 - 69 -"), S("74 - 73 74 77 - 74 - 81 - 77 - 86 - 81 -"), S("84 - 82 81 77 - 81 - 84 - 81 - 77 - 72 -"), S("79 - 78 79 82 - 79 - 86 - 82 - 79 - 74 -"), S("76 - 79 - 81 - 82 - 81 79 76 73 69 - - -")] },
  islas: { bpm: 164, voz: "sawtooth", brillo: 2100, ac: [[40, "m"], [36, "M"], [43, "M"], [38, "M"], [40, "m"], [36, "M"], [38, "M"], [35, "M"]], bajo: "octava",
    mel: [S("76 - - 79 - - 83 - 81 - 79 - 78 - 79 -"), S("76 - - 72 - - 76 - 79 - - - 78 - 76 -"), S("74 - - 79 - - 83 - 86 - 83 - 81 - 79 -"), S("78 - - 81 - - 78 - 74 - - - 74 76 78 -"), S("79 - - 83 - - 88 - 86 - 83 - 81 - 83 -"), S("84 - - 83 - - 79 - 76 - - - 79 - 81 -"), S("81 - 78 - 81 - 86 - 85 - 86 - 81 - 78 -"), S("83 - - - 81 - 79 - 78 - 75 - 71 - - -")] },
  espacio: { bpm: 170, voz: "square", brillo: 3000, ac: [[36, "m"], [36, "m"], [32, "M"], [34, "M"], [36, "m"], [39, "M"], [41, "m"], [31, "M"]], bajo: "motor",
    mel: [S("72 75 79 75 84 79 75 79 72 75 79 75 86 84 79 75"), S("72 75 79 75 84 79 75 79 87 - 86 - 84 - 79 -"), S("68 72 75 72 80 75 72 75 68 72 75 80 84 80 75 72"), S("70 74 77 74 82 77 74 77 86 - 84 - 82 - 77 -"), S("72 75 79 84 87 84 79 75 72 75 79 84 91 87 84 79"), S("75 79 82 79 87 82 79 82 91 - 89 - 87 - 82 -"), S("77 80 84 80 89 84 80 84 77 80 84 89 92 89 84 80"), S("71 74 79 74 83 79 74 79 86 83 79 74 71 - - -")] }
};

export class Sonido {
  constructor() { this.ctx = null; this.musVol = .4; this.cuida = {}; this.con = {}; this.tema = null; this.ten = 0; }
  /* Solo después de un toque o una tecla: antes el navegador no deja sonar. */
  prende() {
    if (this.ctx) { if (this.ctx.state === "suspended" && !this.dormido) this.ctx.resume().catch(() => {}); return; }
    const K = window.AudioContext || window.webkitAudioContext; if (!K) return; try { this.arma(new K()); } catch (_) { this.ctx = null; return; }
    if (this.espera) { const t = this.espera; this.espera = null; this.musica(t); }
  }
  arma(c) {
    this.ctx = c; const g = v => { const n = c.createGain(); n.gain.value = v; return n; };
    const co = c.createDynamicsCompressor(); co.threshold.value = -16; co.ratio.value = 5; co.attack.value = .003; co.release.value = .16; this.sal = g(.85); this.sal.connect(co); this.fx = g(1); this.fx.connect(this.sal); this.mus = g(this.musVol); this.mus.connect(this.sal);
    const L = c.sampleRate, r = this.rui = c.createBuffer(1, L * 2, L), d = r.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const e = c.createBuffer(2, L * 1.5, L); for (let k = 0; k < 2; k++) { const q = e.getChannelData(k); let y = 0; for (let i = 0; i < q.length; i++) { y += ((Math.random() * 2 - 1) - y) * .45; q[i] = y * Math.pow(1 - i / q.length, 3.2); } } this.eco = c.createConvolver(); this.eco.buffer = e; const ev = g(.55); this.eco.connect(ev); ev.connect(this.sal);
    const cu = k => { const a = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; a[i] = Math.tanh(x * k); } const w = c.createWaveShaper(); w.curve = a; return w; };
    { const q = g(.5), t = cu(2); co.connect(q); q.connect(t); t.connect(c.destination); } // tope suave: muchos golpes juntos pasaban de 1 y raspaban
    this.muele = cu(5); this.muele.connect(this.fx); const gu = this.gui = cu(14), gf = c.createBiquadFilter(), gp = c.createBiquadFilter(); gf.type = "lowpass"; gf.frequency.value = 3400; gp.type = "peaking"; gp.frequency.value = 900; gp.gain.value = 5; gp.Q.value = .8; const gv = g(.15); gu.connect(gp); gp.connect(gf); gf.connect(gv); gv.connect(this.mus);
  }
  pan(lado, a) { const c = this.ctx; if (!lado || !c.createStereoPanner) return a; const p = c.createStereoPanner(); p.pan.value = Math.max(-.7, Math.min(.7, lado * .7)); p.connect(a); return p; }
  env(g, t, v, at, d) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + at); g.gain.exponentialRampToValueAtTime(.0001, t + at + d); }
  /* soplo de ruido: de f0 a f1 */
  R(o) { const c = this.ctx, t = c.currentTime + (o.en || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), d = o.d || .2, at = o.at || .004; s.buffer = this.rui; s.loop = true; s.playbackRate.value = o.vel || 1; f.type = o.tipo || "bandpass"; f.Q.value = o.q || .8; f.frequency.setValueAtTime(o.f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1 || o.f0), t + at + d); this.env(g, t, o.v || .5, at, d); s.connect(f); f.connect(g); const S = this.pan(o.lado, o.duro ? this.muele : this.fx); g.connect(S); if (o.eco) { const e = c.createGain(); e.gain.value = o.eco; g.connect(e); e.connect(this.eco); } s.start(t, Math.random()); s.stop(t + at + d + .05); }
  /* tono que resbala de f0 a f1 */
  T(o) { const c = this.ctx, t = c.currentTime + (o.en || 0), s = c.createOscillator(), g = c.createGain(), d = o.d || .2, at = o.at || .003; s.type = o.tipo || "sine"; s.frequency.setValueAtTime(o.f0, t); s.frequency.exponentialRampToValueAtTime(Math.max(18, o.f1 || o.f0), t + (o.baja || at + d)); if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib; lg.gain.value = o.f0 * (o.vibA || .04); l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + at + d + .05); } this.env(g, t, o.v || .5, at, d); s.connect(g); const S = this.pan(o.lado, o.duro ? this.muele : this.fx); g.connect(S); if (o.eco) { const e = c.createGain(); e.gain.value = o.eco; g.connect(e); e.connect(this.eco); } s.start(t); s.stop(t + at + d + .05); }
  /* una garganta: diente de sierra por tres formantes */
  voz(o) {
    const c = this.ctx, t = c.currentTime + (o.en || 0), d = o.d || .4, s = c.createOscillator(), m = c.createGain(), n = c.createBufferSource(), ng = c.createGain(), pa = o.quien === "payaso", b = (o.f || (pa ? 205 : 138)) * A(1, .06); s.type = "sawtooth"; s.frequency.setValueAtTime(b * (o.de || .85), t); s.frequency.linearRampToValueAtTime(b * (o.al || 1.35), t + d * .35); s.frequency.linearRampToValueAtTime(b * (o.fin || 1), t + d);
    const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = pa ? 13 : 8; lg.gain.value = b * (pa ? .05 : .025); l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + d + .1); n.buffer = this.rui; n.loop = true; ng.gain.value = .35; n.connect(ng); this.env(m, t, (o.v || .5), .03, d); const S = this.pan(o.lado, this.fx), e = c.createGain(); e.gain.value = .3; m.connect(S); m.connect(e); e.connect(this.eco);
    const F = o.v2 || (pa ? [[820, 7, 1], [1350, 9, .75], [3100, 9, .5]] : [[700, 6, 1], [1120, 8, .8], [2600, 9, .4]]), w = c.createWaveShaper(); w.curve = this.muele.curve; w.connect(m); for (const [f, q, v] of F) { const x = c.createBiquadFilter(), g = c.createGain(); x.type = "bandpass"; x.frequency.setValueAtTime(f * .8, t); x.frequency.linearRampToValueAtTime(f * 1.08, t + d * .3); x.Q.value = q; g.gain.value = v * .9; s.connect(x); ng.connect(x); x.connect(g); g.connect(w); } s.start(t); s.stop(t + d + .1); n.start(t, Math.random()); n.stop(t + d + .1);
  }
  toca(n, o = {}) {
    const c = this.ctx; if (!c || c.state !== "running" && !this.fuera) return; const t = c.currentTime; if (this.cuida[n] > t - .028) return; this.cuida[n] = t;
    const l = o.lado || 0, k = (o.tono || 1) * A(1, .06), v = o.vol == null ? 1 : o.vol, R = p => this.R({ lado: l, ...p, v: (p.v || .5) * v, f0: p.f0 * k, f1: (p.f1 || p.f0) * k }), T = p => this.T({ lado: l, ...p, v: (p.v || .5) * v, f0: p.f0 * k, f1: (p.f1 || p.f0) * k });
    switch (n) {
      case "aire": R({ f0: 900, f1: 2600, d: .09, at: .03, v: .26, q: 1.4 }); break;
      case "aireG": R({ f0: 420, f1: 1500, d: .2, at: .05, v: .42, q: 1.2 }); break;
      case "golpeC": T({ f0: 260, f1: 90, d: .07, v: .5, duro: 1 }); R({ f0: 1900, d: .05, v: .32 }); break;
      case "golpe": T({ f0: 230, f1: 58, d: .16, v: 1, duro: 1 }); R({ f0: 1400, f1: 500, d: .08, v: .55, duro: 1 }); R({ f0: 4200, d: .03, v: .3, tipo: "highpass" }); break;
      case "golpeF": T({ f0: 190, f1: 36, d: .34, v: 1, duro: 1 }); R({ f0: 1700, f1: 240, d: .2, v: .85, duro: 1, eco: .35 }); R({ f0: 5200, d: .05, v: .45, tipo: "highpass" }); T({ f0: 74, f1: 34, d: .5, v: .55 }); break;
      case "golpeX": T({ f0: 230, f1: 28, d: .7, v: 1.1, duro: 1 }); R({ f0: 2600, f1: 130, d: .5, v: 1, duro: 1, eco: .6 }); R({ f0: 6000, f1: 2500, d: .12, v: .5, tipo: "highpass" }); T({ f0: 60, f1: 28, d: 1, v: .7 }); R({ f0: 300, f1: 60, d: 1.1, v: .4, tipo: "lowpass", eco: .5, en: .05 }); break;
      case "boom": T({ f0: 150, f1: 34, d: .42, v: .9, duro: 1 }); R({ f0: 1100, f1: 160, d: .34, v: .7, eco: .4 }); break;
      case "trueno": R({ f0: 3200, f1: 300, d: .22, v: .4, q: .5, eco: .5 }); for (let i = 0; i < 4; i++) R({ f0: A(2600, 2200), d: .03, en: .04 + i * .05 * Math.random(), v: .35, q: 2 }); break;
      case "quejido": this.voz({ quien: o.quien, d: .2, v: .34 * v, al: 1.15, fin: .7, lado: l }); break;
      case "grito": this.voz({ quien: o.quien, d: o.largo ? 1.5 : .7, v: .55 * v, de: .7, al: o.largo ? 1.55 : 1.4, fin: o.largo ? 1.7 : 1.3, lado: l }); break;
      case "risa": for (let i = 0; i < 9; i++) this.voz({ quien: "payaso", en: i * .145, d: .1, f: 290 - i * 11 + (i % 2) * 26, v: .5, de: 1.15, al: 1.1, fin: .8 }); break;
      case "bloqueo": T({ f0: 620, f1: 380, d: .07, v: .35, tipo: "triangle" }); R({ f0: 2400, f1: 1200, d: .07, v: .4, q: 2 }); T({ f0: 120, f1: 70, d: .1, v: .5 }); break;
      case "vidrio": for (let i = 0; i < 9; i++) T({ f0: A(3600, 3600), d: A(.3, .3), en: i * .018, v: .16, tipo: "triangle", eco: .5 }); R({ f0: 5200, f1: 2600, d: .3, v: .6, tipo: "highpass", eco: .4 }); break;
      case "embiste": R({ f0: 300, f1: 3800, d: .28, at: .05, v: .7, q: .9, eco: .25 }); T({ f0: 110, f1: 420, d: .22, v: .35, tipo: "sawtooth" }); T({ f0: 90, f1: 40, d: .25, v: .6 }); break;
      case "dash": R({ f0: 700, f1: 2600, d: .12, at: .02, v: .4 }); break;
      case "salto": R({ f0: 500, f1: 1300, d: .13, at: .02, v: .3 }); break;
      case "tele": T({ f0: 2400, f1: 420, d: .07, v: .3, tipo: "square" }); T({ f0: 420, f1: 3200, d: .08, en: .05, v: .22, tipo: "square" }); R({ f0: 6000, d: .05, v: .3, tipo: "highpass", eco: .4 }); break;
      case "prende": R({ f0: 180, f1: 1500, d: .5, at: .05, v: .8, tipo: "lowpass", eco: .3 }); T({ f0: 70, f1: 190, d: .45, v: .5, tipo: "sawtooth" }); break;
      case "carta": R({ f0: 3600, f1: 6200, d: .05, v: .4, q: 2 }); T({ f0: 1300, f1: 2300, d: .07, v: .16, tipo: "triangle" }); break;
      case "globito": T({ f0: 260, f1: 620, d: .12, v: .36, baja: .09 }); R({ f0: 1200, d: .05, v: .15 }); break;
      case "plop": T({ f0: 900, f1: 180, d: .05, v: .4 }); R({ f0: 2600, d: .045, v: .5 }); break;
      case "choque": T({ f0: 130, f1: 38, d: .4, v: .9, duro: 1 }); R({ f0: 900, f1: 180, d: .4, v: .7, eco: .5 }); break;
      case "caida": T({ f0: 110, f1: 46, d: .16, v: .7 }); R({ f0: 500, f1: 180, d: .16, v: .4, tipo: "lowpass" }); break;
      case "crater": T({ f0: 120, f1: 24, d: .9, v: 1, duro: 1 }); R({ f0: 1300, f1: 90, d: .9, v: .9, eco: .6, tipo: "lowpass" }); for (let i = 0; i < 7; i++) R({ f0: A(700, 700), d: .05, en: .12 + i * .07 * Math.random() * 2, v: .24, q: 2 }); break;
      case "explosion": T({ f0: 150, f1: 20, d: 1.7, v: 1.2, duro: 1 }); R({ f0: 3600, f1: 60, d: 1.9, v: 1.1, eco: .9, tipo: "lowpass", duro: 1 }); R({ f0: 240, f1: 50, d: 2.4, v: .6, en: .15, tipo: "lowpass" }); for (let i = 0; i < 9; i++) R({ f0: A(900, 1000), d: .06, en: .3 + Math.random() * .9, v: .2, q: 2 }); break;
      case "grieta": for (let i = 0; i < 12; i++) R({ f0: A(1500, 2200), d: .05, en: i * .035, v: .6, q: 1.6, duro: 1 }); T({ f0: 70, f1: 24, d: 1.3, v: 1, duro: 1 }); R({ f0: 420, f1: 70, d: 1.3, v: .8, tipo: "lowpass", eco: .6 }); break;
      case "rayoPre": T({ f0: 90, f1: 760, d: .6, at: .05, v: .4, tipo: "sawtooth", vib: 24, vibA: .05 }); T({ f0: 400, f1: 2600, d: .6, at: .1, v: .16, eco: .5 }); R({ f0: 400, f1: 4200, d: .6, at: .2, v: .36, q: 2 }); break;
      case "definPre": case "despPre": T({ f0: 55, f1: 420, d: 1, at: .1, v: .6, tipo: "sawtooth", vib: 18, vibA: .06 }); R({ f0: 160, f1: 5200, d: 1, at: .3, v: .6, q: 1.2, eco: .4 }); for (let i = 0; i < 6; i++) T({ f0: 520 * Math.pow(1.19, i), d: .2, en: i * .09, v: .16, tipo: "square", eco: .6 }); break;
      case "rayo": T({ f0: 340, f1: 52, d: .7, v: 1, duro: 1 }); R({ f0: 5200, f1: 700, d: .7, v: .9, eco: .5, duro: 1 }); break;
      case "finrayo": R({ f0: 1800, f1: 160, d: .5, v: .5, eco: .4 }); break;
      case "aviso": for (let i = 0; i < 3; i++) T({ f0: 880, d: .05, en: i * .09, v: .25, tipo: "square" }); break;
      case "naipes": for (let i = 0; i < 16; i++) R({ f0: A(3400, 2600), d: .028, en: i * .019, v: .45, q: 2.2 }); T({ f0: 140, f1: 44, d: .3, v: .8, duro: 1 }); break;
      case "globazo": T({ f0: 1100, f1: 60, d: .18, v: 1, duro: 1 }); R({ f0: 3200, f1: 400, d: .32, v: 1, duro: 1, eco: .5 }); T({ f0: 90, f1: 30, d: .5, v: .8 }); break;
      case "giro": for (let i = 0; i < 11; i++) R({ f0: 1100, f1: 1900, d: .035, en: i * .055, v: .34, q: 3 }); R({ f0: 300, f1: 1600, d: .7, at: .1, v: .4 }); break;
      case "rafaga": for (let i = 0; i < 6; i++) T({ f0: 330 * Math.pow(1.122, i), d: .09, en: i * .05, v: .2, tipo: "square", eco: .4 }); break;
      case "duelo": T({ f0: 60, f1: 300, d: 1.4, v: .7, tipo: "sawtooth", duro: 1 }); R({ f0: 200, f1: 6000, d: 1.4, at: .1, v: .6, eco: .5 }); break;
      case "despierta": T({ f0: 200, f1: 30, d: 1.2, v: 1.1, duro: 1 }); R({ f0: 6000, f1: 200, d: 1.3, v: 1, eco: .9, duro: 1 }); [0, 3, 7, 12, 15, 19].forEach((i, j) => T({ f0: 294 * Math.pow(2, i / 12), d: .9, en: .05 + j * .05, v: .16, tipo: "sawtooth", eco: .8 })); break;
      case "chasquido": R({ f0: 2600, d: .03, v: 1, q: 1.5, eco: 1 }); T({ f0: 1800, f1: 900, d: .03, v: .6, eco: .8 }); break;
      case "ko": [0, 7, 12].forEach(i => T({ f0: 73 * Math.pow(2, i / 12), d: 2.2, v: .4, tipo: "sawtooth", duro: 1, eco: .5 })); T({ f0: 520, d: 2.4, v: .3, eco: .8 }); T({ f0: 781, d: 1.8, v: .2, eco: .8 }); break;
      case "campana": case "gong": for (const [f, d, q] of [[1, 2, .5], [1.48, 1.5, .3], [2.13, 1, .24], [2.77, .7, .18]]) T({ f0: (n === "gong" ? 196 : 620) * f, d, v: q, eco: .6 }); R({ f0: 2600, d: .05, v: .5 }); if (n === "gong") T({ f0: 100, f1: 50, d: .5, v: .8 }); break;
      case "victoria": [[62, 0], [66, .12], [69, .24], [74, .36], [69, .5], [74, .62], [78, .78]].forEach(([m, e]) => { T({ f0: N(m), d: .3, en: e, v: .22, tipo: "square", eco: .5 }); T({ f0: N(m - 12), d: .3, en: e, v: .2, tipo: "sawtooth" }); }); break;
      case "serie": R({ f0: 300, f1: 5200, d: .3, at: .08, v: .7, q: 1, eco: .4 }); [0, 7, 12].forEach((i, j) => T({ f0: 392 * Math.pow(2, i / 12), d: .16, en: j * .045, v: .2, tipo: "square", eco: .5 })); this.voz({ quien: o.quien, d: .3, v: .4, al: 1.3, fin: 1.1, lado: l }); break;
      case "remata": [0, 1, 6, 13].forEach(i => T({ f0: 73 * Math.pow(2, i / 12), d: 2, v: .34, tipo: "sawtooth", duro: 1, eco: .6 })); for (let i = 0; i < 4; i++) { T({ f0: 74, f1: 40, d: .16, en: .5 + i * .55, v: .9 }); T({ f0: 66, f1: 38, d: .14, en: .66 + i * .55, v: .7 }); } break;
      case "fatal": T({ f0: 50, f1: 300, d: 1.3, at: .2, v: .7, tipo: "sawtooth", duro: 1 }); R({ f0: 180, f1: 4200, d: 1.3, at: .3, v: .6, eco: .8 }); [0, 3, 6, 9].forEach((i, j) => T({ f0: 147 * Math.pow(2, i / 12), d: 1.2, en: .1 + j * .09, v: .18, tipo: "square", eco: .8 })); break;
      case "ficha": R({ f0: 1800, f1: 4200, d: .5, at: .04, v: .5, q: 3 }); for (let i = 0; i < 9; i++) T({ f0: 1500 + (i % 2) * 500, d: .03, en: i * .045, v: .13, tipo: "triangle" }); break;
      case "dados": for (let i = 0; i < 9; i++) R({ f0: A(2400, 1400), d: .028, en: i * .055 * (1 + i * .04), v: .5, q: 3 }); T({ f0: 1700, f1: 300, d: .7, v: .18, tipo: "triangle" }); break;
      case "dadocae": T({ f0: 150, f1: 34, d: .5, v: 1, duro: 1 }); R({ f0: 1900, f1: 300, d: .2, v: .8, duro: 1, eco: .4 }); T({ f0: 1046, d: .3, en: .08, v: .2, tipo: "square", eco: .6 }); T({ f0: 1568, d: .4, en: .16, v: .18, tipo: "square", eco: .6 }); break;
      case "caja": T({ f0: 300, f1: 180, d: .1, v: .6 }); R({ f0: 900, d: .07, v: .5 }); [659, 784, 880, 784, 659, 988].forEach((f, i) => T({ f0: f, d: .09, en: .1 + i * .085, v: .14, tipo: "triangle", eco: .3 })); break;
      case "resorte": T({ f0: 130, f1: 620, d: .45, v: .7, tipo: "sawtooth", vib: 26, vibA: .22, eco: .3 }); T({ f0: 1100, f1: 70, d: .16, v: .9, duro: 1 }); R({ f0: 2600, f1: 500, d: .25, v: .8, eco: .5 }); for (let i = 0; i < 4; i++) this.voz({ quien: "payaso", en: .12 + i * .12, d: .09, f: 330 - i * 14, v: .4, de: 1.15, al: 1.1, fin: .8 }); break;
      case "bocina": for (const e of [0, .17]) { T({ f0: 370, f1: 360, d: .11, en: e, v: .36, tipo: "sawtooth" }); T({ f0: 466, f1: 455, d: .11, en: e, v: .3, tipo: "square" }); } T({ f0: 70, f1: 190, d: .9, v: .4, tipo: "sawtooth" }); break;
      case "bocina2": T({ f0: 330, f1: 120, d: .34, v: .4, tipo: "sawtooth" }); T({ f0: 300, f1: 400, d: .1, en: .36, v: .2, tipo: "sawtooth" }); break;
      case "muro": T({ f0: 110, f1: 30, d: .45, v: 1, duro: 1 }); R({ f0: 1500, f1: 160, d: .24, v: .8, eco: .5 }); R({ f0: 3800, d: .04, v: .5, q: 2 }); break;
      case "encierra": T({ f0: 1400, f1: 40, d: .5, v: .9, duro: 1 }); R({ f0: 6000, f1: 300, d: .8, v: .9, eco: .9 }); for (let i = 0; i < 12; i++) R({ f0: A(3600, 2400), d: .025, en: i * .022, v: .4, q: 2.4 }); break;
      case "siete": [0, 4, 7, 12].forEach((i, j) => T({ f0: 784 * Math.pow(2, i / 12), d: .35, en: j * .07, v: .16, tipo: "triangle", eco: .8 })); break;
      case "tajo": R({ f0: 7200, f1: 1800, d: .4, v: .9, tipo: "highpass", eco: 1 }); T({ f0: 3200, f1: 2400, d: 1.1, v: .22, tipo: "triangle", eco: 1 }); T({ f0: 4700, f1: 4100, d: .8, v: .14, eco: 1 }); break;
      case "monedas": for (let i = 0; i < 20; i++) T({ f0: A(3000, 1600), d: .14, en: .15 + i * .05 + Math.random() * .04, v: .12, tipo: "triangle", eco: .5 }); break;
      case "sopla": R({ f0: 500, f1: 2400, d: .34, at: .06, v: .7, q: 1.2 }); T({ f0: 170, f1: 420, d: .36, at: .05, v: .4, tipo: "sawtooth", vib: 34, vibA: .08 }); break;
      case "nudo": T({ f0: 700, f1: 1500, d: .16, v: .3, tipo: "sawtooth", vib: 40, vibA: .15 }); T({ f0: 1400, f1: 800, d: .12, en: .18, v: .3, tipo: "sawtooth", vib: 44, vibA: .15 }); break;
      case "sube": T({ f0: 260, f1: 980, d: 1.7, at: .1, v: .2, tipo: "triangle", vib: 6, vibA: .05, eco: .6 }); break;
      case "vitoreo": R({ f0: 900, f1: 1300, d: 2, at: .3, v: .4, q: .7, eco: .7 }); for (let i = 0; i < 14; i++) R({ f0: A(1700, 900), d: .03, en: .2 + i * .09 * Math.random() * 1.6, v: .34, q: 1.4 }); break;
      case "elige": T({ f0: 660, f1: 990, d: .06, v: .2, tipo: "square" }); break;
      case "pasa": T({ f0: 440, d: .03, v: .12, tipo: "square" }); break;
      case "acepta": T({ f0: 523, d: .07, v: .22, tipo: "square" }); T({ f0: 1046, d: .2, en: .06, v: .2, tipo: "square", eco: .4 }); R({ f0: 300, f1: 3200, d: .25, v: .35 }); break;
      case "numero": T({ f0: 98, f1: 49, d: .5, v: .8, duro: 1 }); R({ f0: 900, f1: 200, d: .3, v: .4, eco: .5 }); break;
    }
  }
  /* Lo sostenido (cargar, el rayo): suena mientras lo pidan cada cuadro. */
  sigue(n, vol, quien) {
    const c = this.ctx; if (!c || c.state !== "running" && !this.fuera) return; let s = this.con[n];
    if (!s) { const ca = n.startsWith("carga"), g = c.createGain(), o = c.createOscillator(), o2 = c.createOscillator(), r = c.createBufferSource(), f = c.createBiquadFilter(), rg = c.createGain(); g.gain.value = 0; o.type = "sawtooth"; o2.type = "square"; const b = ca ? (n === "carga1" ? 92 : 78) : 58; o.frequency.value = b; o2.frequency.value = b * 1.506; r.buffer = this.rui; r.loop = true; f.type = "bandpass"; f.frequency.value = ca ? 900 : 1900; f.Q.value = .6; rg.gain.value = ca ? .5 : .9; const og = c.createGain(); og.gain.value = .22; const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = ca ? 17 : 31; lg.gain.value = ca ? 260 : 900; l.connect(lg); lg.connect(f.frequency); o.connect(og); o2.connect(og); og.connect(g); r.connect(f); f.connect(rg); rg.connect(g); g.connect(this.fx); [o, o2, r, l].forEach(x => x.start()); s = this.con[n] = { g, o, v: 0, b }; }
    s.pide = vol; s.o.frequency.setTargetAtTime(s.b * (1 + vol * .25), c.currentTime, .4);
  }
  cuadro() { const c = this.ctx; if (!c) return; for (const n in this.con) { const s = this.con[n], v = s.pide || 0; if (Math.abs(v - s.v) > .01) { s.g.gain.setTargetAtTime(v * .55, c.currentTime, v > s.v ? .04 : .09); s.v = v; } s.pide = 0; } }
  duerme(v) { this.dormido = v; const c = this.ctx; if (!c) return; if (v) c.suspend().catch(() => {}); else c.resume().catch(() => {}); }

  /* ---------- la banda ---------- */
  volMusica(v) { this.musVol = v; if (this.mus) this.mus.gain.setTargetAtTime(v, this.ctx.currentTime, .05); }
  musica(n) { if (!this.ctx) { this.espera = n; return; } if (this.tema === n) return; this.tema = n; clearInterval(this.rel); if (!n) return; this.pa = 0; this.prox = this.ctx.currentTime + .08; this.rel = setInterval(() => this.compone(), 45); }
  compone(hasta) { const c = this.ctx, Q = TEMAS[this.tema]; if (!Q || c.state !== "running" && !hasta) return; if (this.prox < c.currentTime - .4) this.prox = c.currentTime + .05; const d = 60 / Q.bpm / 4; while (this.prox < (hasta || c.currentTime + .16)) { this.pasoM(Q, this.pa, this.prox, d); this.pa++; this.prox += d; } }
  nota(f, t, d, v, tipo, dest, fr) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.setValueAtTime(v * .8, t + Math.max(.01, d - .03)); g.gain.linearRampToValueAtTime(.0001, t + d); if (fr) { const b = c.createBiquadFilter(); b.type = "lowpass"; b.frequency.setValueAtTime(fr * 1.6, t); b.frequency.exponentialRampToValueAtTime(fr * .6, t + d); o.connect(b); b.connect(g); } else o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + .02); }
  caja(t, v, f, d, tipo) { const c = this.ctx, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.rui; s.loop = true; b.type = tipo; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(this.mus); s.start(t, Math.random()); s.stop(t + d + .02); }
  bombo(t, v) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .1); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .2); o.connect(g); g.connect(this.mus); o.start(t); o.stop(t + .22); }
  pasoM(Q, p, t, d) {
    const q = p % 16, co = Math.floor(p / 16), a = Q.ac[co % 8], vu = Math.floor(co / 8), M = Q.mel[co % 8], intro = co < 2, r = a[0], ter = a[1] === "m" ? 3 : 4;
    // batería
    if (q % 8 === 0 || q === 6 && co % 2 || q === 10 || this.ten > .5 && q % 4 === 2) this.bombo(t, .85); if (q === 4 || q === 12 || co % 4 === 3 && q >= 14) { this.caja(t, .42, 1900, .15, "bandpass"); this.caja(t, .2, 5200, .1, "highpass"); this.nota(190, t, .05, .18, "triangle", this.mus); } if (q % 2 === 0) this.caja(t, q % 4 === 2 ? .15 : .09, 8200, q % 4 === 2 ? .09 : .03, "highpass"); if (q === 0 && co % 4 === 0) this.caja(t, .24, 5600, .8, "highpass");
    // bajo
    const gal = Q.bajo === "galope" ? q % 4 !== 1 : Q.bajo === "octava" ? q % 2 === 0 : true; if (gal) this.nota(N(r + (Q.bajo === "octava" && q % 4 === 2 ? 12 : Q.bajo === "motor" && q % 8 === 7 ? 12 : 0)), t, d * .85, .3, "sawtooth", this.mus, 520);
    // guitarras: palma tapada y acordes abiertos
    const ab = q === 0 || q === 6 || q === 12, n = ab ? (q === 0 ? 5 : q === 6 ? 5 : 3.5) : 0; if (ab) for (const i of [12, 19, 24]) this.nota(N(r + i), t, d * n * .92, .16, "sawtooth", this.gui); else if (q % 2 === 0 || q % 4 === 3) this.nota(N(r + 12), t, d * .5, .2, "sawtooth", this.gui);
    // acordeón de feria: contratiempos
    if (!intro && q % 4 === 2) for (const i of [24, 24 + ter, 31]) this.nota(N(r + i), t, d * .9, .034, "square", this.mus, 2400);
    // la voz
    const m = M[q]; if (!intro && m > 0) { let L = 1; while (q + L < 16 && M[q + L] === -1) L++; const sube = vu % 3 === 2 ? 12 : 0; this.nota(N(m + sube), t, d * L * .94, .085, Q.voz, this.mus, Q.brillo); this.nota(N(m + sube) * 1.006, t, d * L * .94, .06, Q.voz, this.mus, Q.brillo); if (vu % 2) this.nota(N(m + sube - (a[1] === "m" ? 5 : 4)), t, d * L * .9, .035, "triangle", this.mus); if (L > 1) this.nota(N(m + sube), t + d * 3, d * .8, .02, Q.voz, this.mus, 1600); }
  }
}
export const TEMAS_MUSICA = Object.keys(TEMAS);
