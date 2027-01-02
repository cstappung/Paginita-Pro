/* Todo el sonido sale de aquí: nada que descargar. El golpe es un chasquido de
   aire más el tono de las cuerdas; el público, cientos de palmas sueltas sobre
   un murmullo. Pasa por `destination`, que volumen.js ya gobierna. */
export function creaSonido() {
  let C = null, sal, rev, mur, murG, voz = true, mudo = false, ruido, palmas; const A = Math.random;
  function abre() {
    if (C) { if (C.state === "suspended") C.resume(); return; } const X = window.AudioContext || window.webkitAudioContext; if (!X) return; C = new X(); const f = C.sampleRate;
    const comp = C.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 5; sal = C.createGain(); sal.gain.value = mudo ? 0 : .9; const tope = C.createWaveShaper(); { const N = 2048, cu = new Float32Array(N); for (let i = 0; i < N; i++) { const x = i / (N - 1) * 2 - 1, m = Math.abs(x); cu[i] = m < .7 ? x : Math.sign(x) * (.7 + .25 * Math.tanh((m - .7) / .25)); } tope.curve = cu; }   // lo flojo pasa igual; los picos se redondean en vez de romperse
    sal.connect(comp).connect(tope).connect(C.destination);
    ruido = C.createBuffer(1, f * 2, f); { const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = A() * 2 - 1; }
    // el eco del estadio
    const ir = C.createBuffer(2, f * 1.9, f); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) { const t = i / f; d[i] = (A() * 2 - 1) * Math.exp(-t * 3.4) * (t < .035 ? .12 : 1); } } const cv = C.createConvolver(); cv.buffer = ir; rev = C.createGain(); rev.gain.value = .3; const lp = C.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3200; rev.connect(lp).connect(cv).connect(sal);
    // murmullo: voces lejanas, que son ruido con formantes que se mueven
    murG = C.createGain(); murG.gain.value = .03; murG.connect(sal); for (const [fr, q, g] of [[280, 1.2, 1], [620, 2, .55], [1250, 2.5, .2]]) { const s = C.createBufferSource(); s.buffer = ruido; s.loop = true; s.playbackRate.value = .6 + A() * .3; const b = C.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = fr; b.Q.value = q; const v = C.createGain(); v.gain.value = g; const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = .13 + A() * .3; lg.gain.value = g * .4; l.connect(lg).connect(v.gain); l.start(); s.connect(b).connect(v).connect(murG); s.start(); }
    // un aplauso de 4 s, hecho de palmas sueltas
    palmas = C.createBuffer(2, f * 4, f); for (let c = 0; c < 2; c++) { const d = palmas.getChannelData(c); for (let n = 0; n < 1500; n++) { const t0 = (A() * 3.9 * f) | 0, am = .05 + .25 * A() ** 3, fr = 700 + A() * 1500, de = 130 + A() * 190; let y1 = 0, y2 = 0; const w = 2 * Math.PI * fr / f, r = .93, L = (.03 * f) | 0; for (let i = 0; i < L && t0 + i < d.length; i++) { const x = (A() * 2 - 1) * Math.exp(-i / f * de), y = x + 2 * r * Math.cos(w) * y1 - r * r * y2; y2 = y1; y1 = y; d[t0 + i] += y * am; } } let max = 0; for (let i = 0; i < d.length; i++) max = Math.max(max, Math.abs(d[i])); for (let i = 0; i < d.length; i++) d[i] *= .7 / (max || 1); }   // sin esto los aplausos saturaban
  }
  const pan = x => { if (!C.createStereoPanner) return sal; const p = C.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, x)); p.connect(sal); p.connect(rev); return p; };
  function soplo(t, tipo, fr, q, g, dur, a = pan(0), fin) { const s = C.createBufferSource(), b = C.createBiquadFilter(), v = C.createGain(); s.buffer = ruido; b.type = tipo; b.frequency.setValueAtTime(fr, t); if (fin) b.frequency.exponentialRampToValueAtTime(fin, t + dur); b.Q.value = q; v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b).connect(v).connect(a); s.start(t, A()); s.stop(t + dur + .02); }
  function tono(t, fr, fin, g, dur, a, tipo = "sine") { const o = C.createOscillator(), v = C.createGain(); o.type = tipo; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(fin, t + dur); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(v).connect(a); o.start(t); o.stop(t + dur + .02); }
  const S = {
    abre, get listo() { return !!C; }, mudo(v) { mudo = v; if (C) sal.gain.setTargetAtTime(v ? 0 : .9, C.currentTime, .03); if (v) try { speechSynthesis.cancel(); } catch {} }, voz(v) { voz = v; },
    // el «¡toc!» de la raqueta: un chasquido de 4 ms, el tono de las cuerdas que cae, y el golpe sordo del marco
    golpe(x, z, v, perfecto) { if (!C) return; const t = C.currentTime, k = z > 0 ? 1 : .55, a = pan(x / 7), g = (.4 + .6 * v) * k, f = 520 + 140 * v + A() * 40;
      soplo(t, "highpass", 2600, .7, g * 1.1, .012, a); soplo(t, "bandpass", 1500 + 800 * v, 1.6, g * 1.3, .035, a); soplo(t, "lowpass", 420, .7, g * .9, .06, a);
      tono(t, f * 1.5, f, g * .6, .075, a, "sine"); tono(t, f * 2.76, f * 2.5, g * .2, .05, a); tono(t, 190, 95, g * .5, .07, a, "triangle");
      if (perfecto) { tono(t + .01, 1320, 1320, .1, .38, a); tono(t + .05, 1760, 1760, .075, .4, a); tono(t + .09, 2640, 2640, .045, .45, a); } },
    // el bote: un «pop» hueco que cae de tono; la arcilla suena más arrastrada y el pasto, apagado
    bote(x, z, v, piso) { if (!C) return; const t = C.currentTime, a = pan(x / 7), g = Math.min(1, v / 8) * (z > 0 ? .6 : .34), f = piso === "pasto" ? 240 : piso === "arcilla" ? 300 : 360;
      tono(t, f, f * .36, g, .065, a); tono(t, f * 2.3, f * 1.7, g * .18, .03, a); soplo(t, "bandpass", piso === "arcilla" ? 850 : piso === "pasto" ? 600 : 2100, .9, g * (piso === "arcilla" ? .9 : .45), piso === "arcilla" ? .11 : .025, a); },
    // el silbido del brazo al cortar el aire, más fuerte mientras más fuerte el golpe
    silbido(v, z = 1) { if (!C) return; const t = C.currentTime, s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = ruido; b.type = "bandpass"; b.Q.value = 2.2;
      b.frequency.setValueAtTime(350, t); b.frequency.exponentialRampToValueAtTime(900 + 1600 * v, t + .09); b.frequency.exponentialRampToValueAtTime(420, t + .2);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime((.1 + .3 * v) * (z > 0 ? 1 : .4), t + .075); g.gain.exponentialRampToValueAtTime(.0001, t + .22); s.connect(b).connect(g).connect(sal); s.start(t, A()); s.stop(t + .25); },
    red(x) { if (!C) return; const t = C.currentTime, a = pan(x / 7); soplo(t, "bandpass", 480, 1, .5, .16, a, 200); tono(t, 110, 60, .35, .16, a); },
    aire(z) { if (!C) return; soplo(C.currentTime, "bandpass", 500, 1.4, z > 0 ? .3 : .1, .17, pan(0), 1700); },
    paso(x, z) { if (!C) return; const t = C.currentTime, f = 1700 + A() * 1200, a = pan(x / 7); tono(t, f, f * 1.25, z > 0 ? .028 : .01, .07, a, "sawtooth"); },
    aplauso(k) { if (!C) return; const t = C.currentTime, s = C.createBufferSource(), v = C.createGain(); s.buffer = palmas; s.playbackRate.value = .95 + A() * .1; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(1.7 * k, t + .25); v.gain.linearRampToValueAtTime(.0001, t + 1.2 + 2.6 * k); s.connect(v); v.connect(sal); v.connect(rev); s.start(t); s.stop(t + 3.95); murG.gain.cancelScheduledValues(t); murG.gain.setTargetAtTime(.1 + .25 * k, t, .12); murG.gain.setTargetAtTime(.03, t + .8 + k, .8); },
    // «¡eeeh!»: un grupo de voces que sube de tono, encima de las palmas en los grandes puntos
    bravo(k = 1) { if (!C) return; const t = C.currentTime; for (let i = 0; i < 16; i++) { const o = C.createOscillator(), v = C.createGain(), b = C.createBiquadFilter(), f = 180 + A() * 260, t0 = t + A() * .25; o.type = "sawtooth"; o.frequency.setValueAtTime(f, t0); o.frequency.linearRampToValueAtTime(f * (1.25 + A() * .15), t0 + .22); o.frequency.linearRampToValueAtTime(f * 1.05, t0 + 1.1); b.type = "bandpass"; b.frequency.setValueAtTime(700 + A() * 300, t0); b.frequency.linearRampToValueAtTime(1500 + A() * 500, t0 + .3); b.Q.value = 3; v.gain.setValueAtTime(0, t0); v.gain.linearRampToValueAtTime(.028 * k, t0 + .14); v.gain.linearRampToValueAtTime(0, t0 + .8 + A() * .7); o.connect(b).connect(v); v.connect(rev); v.connect(sal); o.start(t0); o.stop(t0 + 1.7); } },
    // los botones del menú
    clic() { if (!C) return; const t = C.currentTime; tono(t, 720, 900, .09, .06, sal, "triangle"); tono(t + .035, 1080, 1080, .06, .07, sal); },
    uuh() { if (!C) return; const t = C.currentTime; for (let i = 0; i < 9; i++) { const o = C.createOscillator(), v = C.createGain(), b = C.createBiquadFilter(), f = 130 + A() * 190; o.type = "sawtooth"; o.frequency.setValueAtTime(f * 1.12, t); o.frequency.linearRampToValueAtTime(f * .8, t + .9); b.type = "bandpass"; b.frequency.value = 430; b.Q.value = 2; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.13, t + .12 + A() * .1); v.gain.linearRampToValueAtTime(0, t + .9); o.connect(b).connect(v); v.connect(rev); v.connect(sal); o.start(t); o.stop(t + 1); } },
    toque(f = 660) { if (!C) return; tono(C.currentTime, f, f, .12, .12, sal, "triangle"); }, calma(k) { if (C) murG.gain.setTargetAtTime(k ? .012 : .03, C.currentTime, .4); },
    fanfarria(gana) { if (!C) return; const t = C.currentTime; (gana ? [523, 659, 784, 1047] : [440, 392, 330]).forEach((f, i) => { tono(t + i * .13, f, f, .15, i > 2 ? .9 : .28, sal, "triangle"); tono(t + i * .13, f / 2, f / 2, .1, .4, sal); }); },
    di(txt) { if (mudo || !voz || !window.speechSynthesis) return; try { const u = new SpeechSynthesisUtterance(txt), l = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)); if (!l.length) return; u.voice = l.find(v => /natural|google|premium/i.test(v.name)) || l[0]; u.lang = u.voice.lang; u.rate = 1; u.pitch = .9; u.volume = .8 * (window.VolumenJuego?.valor?.() ?? 1); speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} },
  };
  return S;
}
