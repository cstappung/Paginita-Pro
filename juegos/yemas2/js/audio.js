import { Muestras, TIRO, MANOS } from './muestras.js';
// Todo lo que suena. Lo normal es que suene lo grabado (`muestras.js`); el mismo efecto hecho
// con osciladores y ruido está aquí de respaldo, para cuando el archivo no llega. `volumen.js` envuelve el destino, así que el volumen y el
// silencio de la página mandan también aquí.
const R = Math.random, A = (a, b) => a + (b - a) * R();
const nota = n => 440 * 2 ** ((n - 69) / 12);

export class Audio {
  constructor(mapa) { this.ctx = null; this.vivas = 0; this.lento = new Map(); this.mar = mapa === 'balneario'; this.mue = new Muestras(mapa); }
  prepara() { return this.lista ||= this.mue.baja(); }
  // un navegador solo deja sonar después de un gesto
  arranca(armas) {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const c = this.ctx = new C({ latencyHint: 'interactive' });
    const cmp = this.sal = c.createDynamicsCompressor(); cmp.threshold.value = -14; cmp.ratio.value = 5; cmp.attack.value = .003; cmp.release.value = .18; cmp.connect(c.destination);
    const bus = g => { const n = c.createGain(); n.gain.value = g; n.connect(cmp); return n; };
    this.fx = bus(.9); this.amb = bus(.5); this.mus = bus(.55); this.arm = bus(.8);
    // la sala: una cola de ruido que se apaga
    const L = c.sampleRate * 1.7 | 0, ir = c.createBuffer(2, L, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < L; i++) { y += (A(-1, 1) - y) * (.55 - .4 * i / L); d[i] = y * (1 - i / L) ** 3.2; } }
    this.eco = c.createConvolver(); this.eco.buffer = ir; const ge = c.createGain(); ge.gain.value = .5; this.eco.connect(ge).connect(cmp);
    const s1 = c.createGain(); s1.gain.value = .22; this.fx.connect(s1).connect(this.eco); const s2 = c.createGain(); s2.gain.value = .1; this.arm.connect(s2).connect(this.eco); this.cola = c.createGain(); this.cola.gain.value = .1; this.cola.connect(this.eco); /* los tiros vienen secos: llevan el doble de eco que las manos */ const s3 = c.createGain(); s3.gain.value = .5; this.mus.connect(s3).connect(this.eco);
    const N = c.sampleRate * 2, b = this.blanco = c.createBuffer(1, N, c.sampleRate), m = this.marron = c.createBuffer(1, N, c.sampleRate);
    const x = b.getChannelData(0), z = m.getChannelData(0); let q = 0; for (let i = 0; i < N; i++) { x[i] = A(-1, 1); q = (q + .02 * x[i]) / 1.02; z[i] = q * 3.5; }
    try { this.armas = armas?.crearSonidos?.(c, this.arm); } catch (e) { console.warn('sonido de armas', e); }
    this.ambiente();
    this.prepara().then(() => this.aire());
  }
  // el aire grabado entra de a poco sobre el viento de siempre, que baja
  aire() {
    if (this.mar || !this.mue.tiene('ambiente') || this.air) return; const g = this.air = this.ctx.createGain(); g.gain.value = 0; g.connect(this.amb); g.gain.setTargetAtTime(1, this.t, 2);
    const s = this.mue.toca('ambiente', g, 1, 1, 0); s.loop = true; this.viento?.gain.setTargetAtTime(.35, this.t, 2);
  }
  get t() { return this.ctx.currentTime; }
  oye(cam) {
    const l = this.ctx?.listener; if (!l) return; const e = cam.matrixWorld.elements;
    if (l.positionX) { const t = this.t + .02; l.positionX.linearRampToValueAtTime(e[12], t); l.positionY.linearRampToValueAtTime(e[13], t); l.positionZ.linearRampToValueAtTime(e[14], t);
      l.forwardX.linearRampToValueAtTime(-e[8], t); l.forwardY.linearRampToValueAtTime(-e[9], t); l.forwardZ.linearRampToValueAtTime(-e[10], t); l.upX.value = e[4]; l.upY.value = e[5]; l.upZ.value = e[6]; }
    else { l.setPosition(e[12], e[13], e[14]); l.setOrientation(-e[8], -e[9], -e[10], e[4], e[5], e[6]); }
  }
  lugar(p, ref = 2.2, k = 1.35) { const n = this.ctx.createPanner(); n.panningModel = 'equalpower'; n.distanceModel = 'exponential'; n.refDistance = ref; n.rolloffFactor = k; n.positionX ? (n.positionX.value = p.x, n.positionY.value = p.y, n.positionZ.value = p.z) : n.setPosition(p.x, p.y, p.z); n.connect(this.fx); return n; }
  // un tono con caída; f puede ser [desde, hasta]
  tono(o, sal) {
    const c = this.ctx, t = this.t + (o.en || 0), n = c.createOscillator(), g = c.createGain(), [f0, f1] = Array.isArray(o.f) ? o.f : [o.f, o.f];
    n.type = o.t || 'sine'; n.frequency.setValueAtTime(f0, t); if (f1 !== f0) n.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + (o.baja || o.d));
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.g, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + o.d);
    let u = n; if (o.lp) { const q = c.createBiquadFilter(); q.type = o.lt || 'lowpass'; q.frequency.value = o.lp; q.Q.value = o.q || .7; n.connect(q); u = q; }
    u.connect(g).connect(sal || this.fx); n.start(t); n.stop(t + o.d + .03); return n;
  }
  ruido(o, sal) {
    const c = this.ctx, t = this.t + (o.en || 0), n = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(), [f0, f1] = Array.isArray(o.f) ? o.f : [o.f, o.f];
    n.buffer = o.m ? this.marron : this.blanco; n.loop = true; q.type = o.t || 'bandpass'; q.Q.value = o.q ?? .9; q.frequency.setValueAtTime(f0, t); if (f1 !== f0) q.frequency.exponentialRampToValueAtTime(f1, t + o.d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.g, t + (o.a || .003)); g.gain.exponentialRampToValueAtTime(.0001, t + o.d);
    n.connect(q).connect(g).connect(sal || this.fx); n.start(t, R() * 1.5); n.stop(t + o.d + .03); return n;
  }
  suena(n, f = 1) { if (!this.ctx) return; const k = typeof f === 'number' ? f : 1; if (!this.mue.toca(n, this.fx, k)) S[n]?.(this, this.fx, k); }
  // desde un punto del mapa; k multiplica el volumen. Las explosiones mandan su
  // radio (hasta 6): una grabación ya viene llena y a ese volumen se satura, de ahí el tope
  suenaEn(n, p, k = 1) {
    if (!this.ctx || !p || this.vivas > 26) return; const u = S[n]; if (!u) return;
    const l = this.lugar(p, n === 'explosion' ? 9 : 2.4); this.vivas++; const m = this.mue.toca(n, l, Math.min(k, 1.6)); if (!m) u(this, l, k); setTimeout(() => { this.vivas--; l.disconnect(); }, Math.max(2600, m ? m.buffer.duration * 1100 : 0));
  }
  // no más de una vez cada `cada` segundos
  raro(n, cada) { const t = performance.now(), v = this.lento.get(n) || 0; if (t - v < cada * 1000) return false; this.lento.set(n, t); return true; }
  dispara(id, pap, p) {
    if (!this.armas) return; let d; if (p) { d = this.lugar(p, 5, 1.1); d.disconnect(); d.connect(this.arm); setTimeout(() => d.disconnect(), 3000); }
    const t = TIRO[id], s = t && this.mue.toca(t[0], d || this.arm, 1, t[1] * (pap ? .95 : 1), .025);
    if (s) {
      if (!p && t[0][0] === 't') s.vol.connect(this.cola);
      // el tiro nuevo tapa la cola del anterior: en ráfaga, diez colas juntas eran puro barro
      if (!p) { const v = this.tiro; if (v) v.vol.gain.setTargetAtTime(v.vol.gain.value * .3, this.t, .045); this.tiro = s; }
      if (pap) this.mue.toca('d-prensada', d || this.arm); return;
    }
    try { this.armas.dispara(id, { mejorada: !!pap, destino: d }); } catch { /* un sonido no corta el juego */ }
  }
  mano(n, id) {
    if (!this.ctx) return; const [clase, vel] = MANOS[id] || ['', 1], m = 'm-' + n; if (this.mue.toca(this.mue.tiene(m + clase) ? m + clase : m, this.arm, 1, vel, .03)) return;
    try { this.armas?.suena(n, { id }); } catch { /* igual */ }
  }

  ambiente() {
    const c = this.ctx; this.viento = c.createGain(); this.viento.connect(this.amb); const lz = (b, f, q, g) => { const n = c.createBufferSource(), k = c.createBiquadFilter(), v = c.createGain(); n.buffer = b; n.loop = true; k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q; v.gain.value = g; n.connect(k).connect(v).connect(this.viento); n.start(); return [k, v]; };
    const [vf, vg] = lz(this.marron, 320, .8, .5); lz(this.marron, 90, .6, .5);
    const lfo = (f, k, a) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = k; o.connect(g).connect(a); o.start(); };
    lfo(.07, 140, vf.frequency); lfo(.11, .22, vg.gain);
    if (this.mar) { // lluvia pareja y olas que vienen y se van
      const [, l1] = lz(this.blanco, 5200, .35, .10), [l2f, l2] = lz(this.blanco, 1500, .5, .07), [o1f, o1] = lz(this.blanco, 620, .5, .09), [, o2] = lz(this.marron, 180, .5, .5);
      lfo(.05, .03, l1.gain); lfo(.083, .02, l2.gain); lfo(.031, 300, l2f.frequency); lfo(.115, .075, o1.gain); lfo(.115, 260, o1f.frequency); lfo(.071, .3, o2.gain);
    }
    // el zumbido de la granja: nace cuando vuelve la luz
    const z = this.zum = c.createGain(); z.gain.value = 0; z.connect(this.amb); for (const [f, g] of [[50, .16], [100, .1], [200, .03]]) { const o = c.createOscillator(), v = c.createGain(); o.frequency.value = f; v.gain.value = g; o.connect(v).connect(z); o.start(); }
    this.sig = 6;
  }
  paso(dt, { luz, jefe, ronda }) {
    if (!this.ctx) return; this.zum.gain.setTargetAtTime(luz ? 1 : 0, this.t, 1.5);
    if ((this.sig -= dt) < 0) { this.sig = A(9, 22); const p = [A(-1, 1) * 18, 3, A(-1, 1) * 18], l = this.ctx.createStereoPanner(); l.pan.value = A(-.9, .9); l.connect(this.amb); setTimeout(() => l.disconnect(), 5000);
      const q = R(); if (this.mar) {
        if (q < .3) { for (const f of [87, 131]) this.tono({ t: 'sawtooth', f: [f * .97, f], d: 3.4, g: .1, a: .7, lp: 420 }, l); } // la bocina de un barco, lejos
        else if (q < .6) { for (let i = 0; i < 3; i++) campana(this, l, 494, .05, 2.4, i * A(.7, 1.1)); } // una boya
        else for (let i = 0; i < 4; i++) this.tono({ t: 'sawtooth', f: [A(240, 330), A(180, 230)], d: .34, g: .05, a: .08, lp: 1100, lt: 'bandpass', q: 6, en: i * .42 }, l); // fierro que cruje
      } else if (q < .35) { this.tono({ f: [410, 360], d: .4, g: .1, a: .06 }, l); this.tono({ f: [430, 340], d: .8, g: .12, a: .08, en: .6 }, l); } // búho
      else if (q < .7) { for (let i = 0; i < 5; i++) this.ruido({ f: A(500, 900), q: 14, d: .09, g: .2, en: i * .07 + R() * .03 }, l); } // madera que cruje
      else this.tono({ t: 'triangle', f: [A(60, 80), 48], d: 3, g: .2, a: 1 }, l); }
    if (jefe && !this.sec) this.secuencia(); if (!jefe && this.sec) { clearInterval(this.sec); this.sec = 0; }
  }
  // el pulso del jefe: tambor, bajo y un coro que sube medio tono cada vuelta
  secuencia() {
    let i = 0, t = this.t + .1; const paso = .19;
    this.sec = setInterval(() => { while (t < this.t + .35) { const en = t - this.t, k = i % 16, v = (i >> 5) % 4;
      if (k % 4 === 0) this.tono({ f: [120, 40], d: .28, g: .8, en }, this.mus); if (k === 4 || k === 12) this.ruido({ f: 1700, d: .16, g: .32, en }, this.mus);
      if ('1001001010010010'[k] === '1') this.tono({ t: 'sawtooth', f: nota(33 + [0, 1, 0, 3][v]), d: .2, g: .36, lp: 520, en }, this.mus);
      if (k === 0) for (const n of [57, 60, 64]) this.tono({ t: 'sawtooth', f: nota(n + [0, 1, 0, 3][v]), d: 2.8, g: .06, a: .7, lp: 900, en }, this.mus);
      i++; t += paso; } }, 90);
  }
  // el coro de las tres gallinitas, compuesto para este mapa
  cancion() {
    if (!this.ctx || this.canta > this.t) return; const p = .21, M = [69, 0, 72, 76, 0, 74, 72, 0, 71, 0, 74, 77, 0, 76, 74, 0, 72, 0, 76, 79, 0, 77, 76, 0, 74, 72, 71, 72, 69, 0, 0, 0], B = [45, 43, 48, 41, 45, 43, 41, 40];
    const V = 5; this.canta = this.t + M.length * V * p;
    for (let v = 0; v < V; v++) M.forEach((n, i) => { const en = (v * M.length + i) * p;
      if (n) { this.tono({ t: 'triangle', f: nota(n + 12), d: .5, g: .16, en }, this.mus); if (v) this.tono({ t: 'square', f: nota(n), d: .19, g: .05, lp: 1900, en }, this.mus); if (v > 2) this.tono({ t: 'sawtooth', f: nota(n - 5), d: .24, g: .05, lp: 1500, en }, this.mus); }
      if (v) { if (i % 2 === 0) this.tono({ t: 'sawtooth', f: nota(B[i >> 2] - (i % 4 ? 0 : 12)), d: .2, g: .2, lp: 420, en }, this.mus); if (i % 4 === 0) this.tono({ f: [130, 45], d: .2, g: .6, en }, this.mus); if (i % 4 === 2) this.ruido({ f: 5200, d: .06, g: .16, en }, this.mus); if (i % 8 === 4) this.ruido({ f: 1500, d: .15, g: .26, en }, this.mus); } });
  }
  frasco(i) { if (!this.ctx) return; const f = nota([67, 71, 76][i]); for (const [k, g] of [[1, .4], [2.76, .16], [5.4, .07]]) this.tono({ f: f * k, d: 2.4 / k ** .5, g }, this.fx); }
}

const campana = (a, s, f, g, d, en = 0) => { for (const [k, v] of [[1, 1], [2.01, .45], [2.99, .3], [4.2, .16]]) a.tono({ f: f * k, d: d / k ** .6, g: g * v, en }, s); };
const cruje = (a, s, k, n = 4) => { for (let i = 0; i < n; i++) a.ruido({ f: A(1600, 4600), q: 3, d: A(.02, .06), g: .5 * k, en: i * A(.008, .03) }, s); };
// garganta: sierra con dos resonancias que se mueven, más aire húmedo
function garganta(a, s, { f, d, g, abre = 1, aire = .3 }) {
  const c = a.ctx, t = a.t, o = c.createOscillator(), v = c.createGain(), tr = c.createOscillator(), tg = c.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f * A(.9, 1.1), t); o.frequency.linearRampToValueAtTime(f * A(1.05, 1.35) * abre, t + d * .4); o.frequency.linearRampToValueAtTime(f * .72, t + d);
  tr.frequency.value = A(17, 31); tg.gain.value = f * .16; tr.connect(tg).connect(o.frequency); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(g, t + d * .2); v.gain.linearRampToValueAtTime(.0001, t + d);
  for (const [w, q, k] of [[f * 5 * abre, 5, 1], [f * 11, 7, .6]]) { const b = c.createBiquadFilter(), h = c.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(w * .7, t); b.frequency.linearRampToValueAtTime(w * 1.25, t + d * .45); b.frequency.linearRampToValueAtTime(w * .6, t + d); h.gain.value = k * 2.4; o.connect(b).connect(h).connect(v); }
  v.connect(s); o.start(t); tr.start(t); o.stop(t + d + .05); tr.stop(t + d + .05); a.ruido({ f: [f * 9, f * 5], q: 1.4, d, g: g * aire, a: d * .25 }, s);
}
const S = {
  paso: (a, s, k) => { a.ruido({ f: A(170, 260), q: 1.2, d: .07, g: .3 * k }, s); a.ruido({ f: A(1400, 2600), d: .035, g: .05 * k }, s); },
  salta: (a, s) => a.ruido({ f: [300, 700], d: .13, g: .13 }, s), cae: (a, s, k) => { a.tono({ f: [120, 55], d: .15, g: .4 * k }, s); a.ruido({ f: 240, d: .1, g: .4 * k }, s); },
  desliza: (a, s) => a.ruido({ f: [900, 380], q: .7, d: .6, g: .26, a: .04 }, s), zas: (a, s) => a.ruido({ f: [700, 2100], q: 1.6, d: .17, g: .26, a: .05 }, s),
  sacar: (a, s) => { a.ruido({ f: 2400, d: .04, g: .14 }, s); a.ruido({ f: 1300, d: .06, g: .15, en: .09 }, s); }, seco: (a, s) => a.ruido({ f: 3200, q: 4, d: .03, g: .4 }, s),
  beber: (a, s) => { for (let i = 0; i < 4; i++) a.tono({ f: [230 + i * 24, 480 + i * 30], d: .13, g: .22, en: .35 + i * .28 }, s); },
  sartenazo: (a, s) => { campana(a, s, 410, .3, .7); a.tono({ f: [150, 60], d: .13, g: .6 }, s); cruje(a, s, .7); }, sartenpared: (a, s) => campana(a, s, 520, .16, .4),
  explosion: (a, s, k) => { a.ruido({ m: 1, t: 'lowpass', f: [2600, 90], d: 1.1, g: 2.2 * k, q: .3 }, s); a.tono({ f: [110, 28], d: .8, g: 1 * k }, s); a.ruido({ f: 3000, d: .07, g: .7 * k }, s); },
  ...Object.fromEntries([62, 66, 69, 74].map((n, i) => ['camp' + i, (a, s, k) => { campana(a, s, nota(n), .5 * k, 3.2); a.ruido({ f: 2600, q: 2, d: .03, g: .3 * k }, s); }])),
  pisoton: (a, s, k) => { a.tono({ f: [84, 26], d: .55, g: 1.3 * k }, s); a.ruido({ m: 1, t: 'lowpass', f: [900, 80], d: .5, g: 1.6 * k }, s); cruje(a, s, .5 * k, 5); },
  // el organillo de las sillas voladoras: un vals que se apura
  sillas: (a, s, k) => { let t = .5, p = .34; const M = [76, 79, 84, 83, 79, 76, 77, 81, 86, 84, 81, 77, 74, 77, 83, 81, 77, 74, 76, 79, 84, 88, 84, 79], B = [48, 53, 55, 48]; for (let v = 0; v < 3; v++) M.forEach((n, i) => { const b = B[i / 6 | 0]; a.tono({ t: 'square', f: nota(n), d: p * .9, g: .10 * k, lp: 2600, en: t }, s); a.tono({ t: 'triangle', f: nota(n + 12), d: p * .8, g: .10 * k, en: t }, s); if (i % 3 === 0) a.tono({ t: 'triangle', f: nota(b), d: p, g: .34 * k, en: t }, s); else for (const x of [4, 7]) a.tono({ t: 'square', f: nota(b + 12 + x), d: p * .5, g: .05 * k, lp: 1500, en: t }, s); t += p; p = Math.max(.22, p * .99); }); },
  pompa: (a, s, k) => { a.tono({ f: [420, 1300], d: .07, g: .5 * k }, s); a.ruido({ f: 3600, q: 1.5, d: .05, g: .5 * k }, s); for (let i = 0; i < 5; i++) a.tono({ f: [A(900, 1700), A(1700, 2800)], d: .05, g: .1 * k, en: .04 + i * .035 }, s); },
  rayo: (a, s, k) => { for (let i = 0; i < 9; i++) a.ruido({ f: A(2200, 7000), q: 1.6, d: A(.02, .07), g: .9 * k, en: i * A(.012, .035) }, s); a.tono({ t: 'sawtooth', f: [130, 92], d: .42, g: .34 * k, lp: 2400 }, s); a.ruido({ t: 'lowpass', f: [1800, 120], d: .7, g: .8 * k, en: .03 }, s); },
  trueno: (a, s, k) => { a.ruido({ f: A(2000, 4200), q: .8, d: .12, g: .7 * k }, s); for (let i = 0; i < 6; i++) a.ruido({ m: 1, t: 'lowpass', f: [A(240, 620), 60], d: A(.7, 1.8), g: A(.7, 1.5) * k, en: i * A(.12, .42), a: .05 }, s); a.tono({ f: [62, 30], d: 2.6, g: .7 * k, a: .05 }, s); },
  cloc: (a, s, k) => { a.tono({ f: [900, 620], d: .05, g: .3 * k }, s); a.ruido({ f: 2600, q: 3, d: .03, g: .2 * k }, s); }, toc: (a, s, k) => a.tono({ f: [520, 300], d: .06, g: .3 * k }, s),
  cacareo: (a, s, k) => { [0, .16, .3].forEach((en, i) => a.tono({ t: 'sawtooth', f: i === 2 ? [520, 860] : [560, 420], d: i === 2 ? .34 : .1, g: .2 * k, lp: 1500, lt: 'bandpass', q: 3, en }, s)); },
  comprar: (a, s) => { campana(a, s, 1568, .16, .5); campana(a, s, 2093, .16, .8, .08); a.ruido({ f: 3400, d: .05, g: .16 }, s); }, nopuedo: (a, s) => { a.tono({ t: 'square', f: 150, d: .1, g: .13, lp: 600 }, s); a.tono({ t: 'square', f: 118, d: .16, g: .13, lp: 600, en: .11 }, s); },
  martillo: (a, s, k) => { a.tono({ f: [330, 180], d: .07, g: .5 * k }, s); a.ruido({ f: 1900, q: 2, d: .05, g: .5 * k }, s); }, tabla: (a, s, k) => { cruje(a, s, k, 7); a.ruido({ f: 420, q: 2, d: .2, g: .8 * k }, s); },
  palanca: (a, s) => { a.ruido({ f: 900, q: 3, d: .09, g: .5 }, s); a.tono({ f: [190, 70], d: .24, g: .6, en: .1 }, s); }, energia: (a, s) => { a.tono({ t: 'sawtooth', f: [38, 118], d: 3.2, baja: 2.4, g: .3, a: .5, lp: 700 }, s); for (let i = 0; i < 6; i++) a.ruido({ f: 4200, d: .05, g: .3, en: .2 + R() * 1.4 }, s); campana(a, s, 196, .2, 3, 1.6); },
  tomar: (a, s) => { a.ruido({ f: 1500, d: .05, g: .2 }, s); a.tono({ f: [420, 640], d: .12, g: .2 }, s); }, dial: (a, s) => { a.ruido({ f: 2700, q: 5, d: .03, g: .5 }, s); a.tono({ f: 800, d: .06, g: .12 }, s); },
  gallinita: (a, s) => { a.suena('cacareo'); a.suena('aparece'); }, puerta: (a, s, k) => { a.ruido({ f: [240, 700], q: 5, d: .9, g: .7 * k, a: .1 }, s); a.tono({ f: [90, 45], d: .5, g: .7 * k, en: .75 }, s); },
  caja: (a, s) => { [60, 64, 67, 72, 69, 74, 71, 76, 72, 79, 77, 81, 84].forEach((n, i) => a.tono({ t: 'triangle', f: nota(n), d: .45, g: .17, en: i * (.13 + i * .011) }, s)); },
  prensa: (a, s) => { for (let i = 0; i < 9; i++) { a.tono({ f: [95, 50], d: .2, g: .6, en: i * .42 }, s); a.ruido({ f: 700, d: .2, g: .25, en: i * .42 + .2 }, s); } campana(a, s, 660, .22, 1.6, 3.9); },
  trampa: (a, s, k) => { for (let i = 0; i < 9; i++) a.ruido({ f: A(1800, 5200), q: 2, d: A(.03, .1), g: .5 * k, en: i * .06 }, s); a.tono({ t: 'sawtooth', f: 100, d: .6, g: .2 * k, lp: 1800 }, s); },
  mejora: (a, s) => { [72, 76, 79, 84].forEach((n, i) => campana(a, s, nota(n), .13, .9, i * .07)); }, aparece: (a, s, k) => { a.tono({ f: [300, 1200], d: .5, g: .16 * k }, s); campana(a, s, 1046, .12 * k, 1.2, .3); },
  alma: (a, s) => a.tono({ f: [280, 920], d: .6, g: .14, a: .15 }, s), mordida: (a, s) => { a.tono({ f: [170, 60], d: .2, g: .9 }, s); cruje(a, s, .9, 5); }, grieta: (a, s, k) => cruje(a, s, .28 * k, 2), cabeza: (a, s, k) => { a.tono({ f: [760, 240], d: .06, g: .36 * k }, s); cruje(a, s, .5 * k, 3); },
  revienta: (a, s, k) => { cruje(a, s, .7 * k, 7); a.ruido({ f: [900, 260], q: 1.1, d: .24, g: .7 * k }, s); a.tono({ f: [230, 70], d: .15, g: .5 * k }, s); },
  podrido: (a, s, k) => garganta(a, s, { f: A(68, 104), d: A(.8, 1.7), g: .3 * k, aire: .4 }), corre: (a, s, k) => garganta(a, s, { f: A(115, 165), d: A(.45, .8), g: .36 * k, abre: 1.3, aire: .6 }), ataca: (a, s, k) => garganta(a, s, { f: A(150, 200), d: .4, g: .42 * k, abre: 1.5, aire: .7 }),
  hinchado: (a, s, k) => { garganta(a, s, { f: 50, d: 1.4, g: .4 * k }); for (let i = 0; i < 4; i++) a.tono({ f: [90, 210], d: .1, g: .3 * k, en: A(0, 1.1) }, s); }, avestruz: (a, s, k) => garganta(a, s, { f: 42, d: 1.7, g: .55 * k, abre: .9 }),
  polluelo: (a, s, k) => { for (let i = 0; i < 3; i++) a.tono({ t: 'sawtooth', f: [A(1500, 1900), A(900, 1200)], d: .1, g: .11 * k, lp: 2600, lt: 'bandpass', q: 2, en: i * .12 }, s); }, clueca: (a, s, k) => { garganta(a, s, { f: 60, d: 2.2, g: .9 * k, abre: 2.2, aire: .8 }); a.tono({ f: [80, 34], d: 1.6, g: .7 * k }, s); },
  ronda: a => { const s = a.mus; a.tono({ f: [55, 52], d: 5, g: .5, a: .05 }, s); [57, 60, 64, 63].forEach((n, i) => campana(a, s, nota(n - 12), .24, 4.2, i * .62)); for (const n of [33, 40, 45]) a.tono({ t: 'sawtooth', f: nota(n), d: 5.2, g: .1, a: 2.2, lp: 460 }, s); },
  finronda: a => { const s = a.mus; [69, 67, 64, 60, 57].forEach((n, i) => { campana(a, s, nota(n - 12), .16, 3, i * .44); a.tono({ t: 'sawtooth', f: nota(n - 24), d: 2.6, g: .06, a: .5, lp: 700, en: i * .44 }, s); }); },
  plaga: a => { a.suena('ronda'); for (let i = 0; i < 16; i++) a.tono({ t: 'sawtooth', f: [A(1200, 2300), A(800, 1100)], d: .16, g: .05, lp: 2500, lt: 'bandpass', en: 1 + R() * 3 }, a.mus); },
  // cada bala que acierta: seco y corto, porque suena veinte veces por segundo
  acierto: (a, s, k) => a.ruido({ f: 1900, q: 2.5, d: .03, g: .16 * k }, s), 'acierto-cabeza': (a, s, k) => { a.ruido({ f: 2600, q: 3, d: .03, g: .2 * k }, s); a.tono({ f: 1500, d: .09, g: .07 * k }, s); },
  caido: a => { a.tono({ f: [220, 55], d: 1.6, g: .5, lp: 900 }, a.fx); cruje(a, a.fx, .9, 9); }, reanima: a => { [60, 67, 72].forEach((n, i) => campana(a, a.fx, nota(n), .2, 1.2, i * .1)); }, latido: (a, s) => { a.tono({ f: [70, 42], d: .13, g: .7 }, s); a.tono({ f: [62, 38], d: .15, g: .5, en: .2 }, s); },
  fin: a => { const s = a.mus; [64, 63, 60, 57, 52, 45].forEach((n, i) => { campana(a, s, nota(n - 12), .22, 4, i * .7); a.tono({ t: 'sawtooth', f: nota(n - 24), d: 3, g: .08, a: .5, lp: 520, en: i * .7 }, s); }); },
  amanece: a => { const s = a.mus;[[57, 61, 64], [62, 66, 69], [64, 68, 71], [69, 73, 76]].forEach((ac, i) => ac.forEach(n => { for (const x of [0, 12]) a.tono({ t: x ? 'triangle' : 'sawtooth', f: nota(n - 12 + x), d: 3.4, g: .09, a: .8, lp: 1600, en: i * 1.6 }, s); })); [81, 85, 88, 93].forEach((n, i) => campana(a, s, nota(n), .09, 3, 6 + i * .2)); },
};
export const SONIDOS = Object.keys(S);
export { S as SONES }; // cada mapa puede sumar los suyos (balneario/voces.js)
