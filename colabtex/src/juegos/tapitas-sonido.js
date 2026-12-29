/* PRO TAPAGOL — la lata, el pasto y la tribuna, sintetizados: ni un solo
 * archivo de audio. `salida()` devuelve `{ctx, destino}` o null si está en
 * silencio: en la sala es `salidaFx` (la gobiernan el 🔊 y «Efectos») y en
 * la práctica, el contexto propio que envuelve `volumen.js`.
 *
 * Todo pasa por una mezcla propia: un eco corto de gimnasio y un compresor,
 * para que un gol con palo, bocina y griterío a la vez no sature.
 * La tribuna son sierras desafinadas por dos filtros de vocal («aaa»,
 * «ooo»): es lo que hace que suene a gente y no a viento. */
export function crearSonidoTapitas(salida) {
  let gan = 1, M = null, cama = null, vela = 0, usado = false;
  const azar = (a, b) => a + Math.random() * (b - a);

  function mezcla(s) {
    if (M && M.ctx === s.ctx && M.destino === s.destino) return M;
    const c = s.ctx, comp = c.createDynamicsCompressor(), seco = c.createGain(), eco = c.createConvolver(), n = c.sampleRate;
    comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = 0.002; comp.release.value = 0.16;
    const ir = c.createBuffer(2, Math.round(n * 1.1), n);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < d.length; i++) { y += (Math.random() * 2 - 1 - y) * 0.45; d[i] = y * Math.pow(1 - i / d.length, 3.4) * (i < n * 0.012 ? 0 : 1); } }
    eco.buffer = ir;
    const ruido = c.createBuffer(1, n * 3, n), r = ruido.getChannelData(0);
    for (let i = 0; i < r.length; i++) r[i] = Math.random() * 2 - 1;
    const manda = c.createGain(); manda.gain.value = 0.32;
    comp.knee.value = 8; seco.connect(comp); manda.connect(eco); eco.connect(comp); comp.connect(s.destino);
    return (M = { ctx: c, destino: s.destino, seco, manda, ruido });
  }
  /* Una salida con su lugar en el estéreo y su parte de eco. */
  const lugar = (s, pan = 0, eco = 1) => {
    const g = s.ctx.createGain(); let f = g; g.gain.value = gan;
    if (pan && s.ctx.createStereoPanner) { f = s.ctx.createStereoPanner(); f.pan.value = pan; g.connect(f); }
    f.connect(s.seco); if (eco) { const e = s.ctx.createGain(); e.gain.value = eco; f.connect(e); e.connect(s.manda); }
    return g;
  };
  const env = (s, out, t, v, d, a = 0.002) => {
    const g = s.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(d, a + 0.01));
    g.connect(out); return g;
  };
  const tono = (s, out, t, f, f1, d, v, tipo = "sine", a = 0.002) => {
    const o = s.ctx.createOscillator();
    o.type = tipo; o.frequency.setValueAtTime(f, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d);
    o.connect(env(s, out, t, v, d, a)); o.start(t); o.stop(t + d + 0.02); return o;
  };
  const soplo = (s, out, t, d, v, f, q = 1, f1 = 0, a = 0.002) => {
    const b = s.ctx.createBufferSource(), l = s.ctx.createBiquadFilter();
    b.buffer = s.ruido; b.loop = true; l.type = "bandpass"; l.Q.value = q;
    l.frequency.setValueAtTime(f, t); if (f1) l.frequency.exponentialRampToValueAtTime(f1, t + d);
    b.connect(l); l.connect(env(s, out, t, v, d, a)); b.start(t, Math.random() * 2); b.stop(t + d + 0.02);
  };
  /* Un metal: parciales que no son armónicos y se apagan a distinto ritmo.
     Un poco distinto cada vez, o veinte choques suenan a máquina. */
  const lata = (s, out, t, f, v, d) => { const k = azar(0.95, 1.06); for (const [m, a, l] of [[1, 1, 1], [1.62, 0.6, 0.7], [2.41, 0.45, 0.5], [3.87, 0.28, 0.3], [5.3, 0.16, 0.2]]) tono(s, out, t, f * k * m, 0, d * l, v * a); };
  const VOCAL = { a: [780, 1250], o: [470, 860], u: [340, 720] };
  /* `voces` gargantas entre las notas `fs`, que van de tono 1 a tono `cae`. */
  const coro = (s, t, d, v, fs, cae, vocal, voces = 14, a = 0.12) => {
    const suma = s.ctx.createGain(); suma.gain.value = 1;
    for (const [k, f] of VOCAL[vocal].entries()) { const l = s.ctx.createBiquadFilter(); l.type = "bandpass"; l.frequency.value = f; l.Q.value = 3.2; suma.connect(l); l.connect(env(s, lugar(s, k ? 0.35 : -0.35, 1.6), t, v * (k ? 0.7 : 1), d, a)); }
    for (let i = 0; i < voces; i++) {
      const o = s.ctx.createOscillator(), e = t + azar(0, a), f = fs[i % fs.length] * azar(0.955, 1.045), g = s.ctx.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(f * 0.9, e); o.frequency.linearRampToValueAtTime(f, e + 0.12); o.frequency.linearRampToValueAtTime(f * cae, t + d);
      g.gain.value = 1.5 / Math.sqrt(voces); o.connect(g); g.connect(suma); o.start(e); o.stop(t + d + 0.05);
    }
  };
  const aplausos = (s, t, d, v, n) => { const o = [lugar(s, -0.6, 0.6), lugar(s, 0, 0.6), lugar(s, 0.6, 0.6)]; for (let i = 0; i < n; i++) { const e = Math.pow(Math.random(), 1.25) * d; soplo(s, o[i % 3], t + e, 0.028, v * azar(0.4, 1) * (1 - e / d * 0.7), azar(900, 2300), 1.6); } };
  /* El pito lleva bolita: dos tonos juntos que tiemblan treinta veces por segundo. */
  const pitazo = (s, t, d, v = 0.055) => {
    const out = lugar(s, 0, 1.4), g = env(s, out, t, v, d + 0.05, 0.008), tr = s.ctx.createOscillator(), p = s.ctx.createGain();
    g.gain.cancelScheduledValues(t + 0.02); g.gain.setValueAtTime(v, t + 0.02); g.gain.setValueAtTime(v, t + d * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.05);
    tr.frequency.value = 31; p.gain.value = 95; tr.connect(p); tr.start(t); tr.stop(t + d + 0.06);
    for (const f of [2720, 2985]) { const o = s.ctx.createOscillator(); o.type = "triangle"; o.frequency.value = f; p.connect(o.frequency); o.connect(g); o.start(t); o.stop(t + d + 0.06); }
    soplo(s, out, t, d, v * 0.5, 3100, 2);
  };
  /* Un bronce: dos sierras desafinadas que se abren con el golpe de aire. */
  const bronce = (s, t, f, d, v) => {
    const l = s.ctx.createBiquadFilter(), g = env(s, lugar(s, 0, 0.9), t, v, d + 0.12, 0.018);
    g.gain.cancelScheduledValues(t + 0.03); g.gain.setValueAtTime(v, t + 0.03); g.gain.setValueAtTime(v * 0.75, t + d * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.12);
    l.type = "lowpass"; l.Q.value = 1.2; l.frequency.setValueAtTime(500, t); l.frequency.linearRampToValueAtTime(2900, t + 0.06); l.frequency.linearRampToValueAtTime(1500, t + d); l.connect(g);
    for (const k of [0.996, 1.004]) { const o = s.ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f * k; o.connect(l); o.start(t); o.stop(t + d + 0.15); }
  };
  const bombo = (s, t, v) => { const o = lugar(s, 0, 0.7); tono(s, o, t, 125, 46, 0.32, v); soplo(s, o, t, 0.03, v * 0.35, 420, 0.8); };

  const FX = {
    /* La uña contra la lata: chasquido, tintineo y el aire del tiro. */
    tiro: (s, t, x, p) => { const o = lugar(s, p, 0.5); soplo(s, o, t, 0.022, 0.22 + 0.24 * x, 3400, 1); lata(s, o, t, 1380, 0.03 + 0.05 * x, 0.13); tono(s, o, t, 230, 95, 0.1, 0.12 + 0.24 * x); if (x > 0.35) soplo(s, o, t + 0.01, 0.2 + 0.15 * x, 0.1 * x, 1500, 0.8, 380, 0.02); },
    tapa: (s, t, x, p) => { const o = lugar(s, p, 0.8); lata(s, o, t, 1720, 0.025 + 0.095 * x, 0.12 + 0.2 * x); soplo(s, o, t, 0.014, 0.06 + 0.2 * x, 5600, 1.2); tono(s, o, t, 300, 160, 0.05, 0.14 * x); },
    pelota: (s, t, x, p) => { const o = lugar(s, p, 0.7), k = azar(0.94, 1.07); tono(s, o, t, 390 * k, 135, 0.13, 0.1 + 0.32 * x); tono(s, o, t, 820 * k, 420, 0.04, 0.03 + 0.09 * x, "triangle"); soplo(s, o, t, 0.02, 0.05 + 0.16 * x, 1900, 0.9); },
    banda: (s, t, x, p) => { const o = lugar(s, p, 0.8); tono(s, o, t, 195, 88, 0.12, 0.07 + 0.26 * x); tono(s, o, t, 510, 340, 0.045, 0.02 + 0.07 * x, "triangle"); soplo(s, o, t, 0.028, 0.04 + 0.1 * x, 900, 0.8); },
    /* El palo resuena largo, y la gente se agarra la cabeza. */
    palo: (s, t, x, p) => { const o = lugar(s, p, 1.8); for (const [k, v, d] of [[1, 0.17, 0.9], [2.76, 0.09, 0.5], [5.4, 0.05, 0.25], [8.9, 0.02, 0.12]]) tono(s, o, t, 545 * k, 0, d, v * (0.45 + 0.55 * x)); soplo(s, o, t, 0.02, 0.2 * x, 2600, 1); if (x > 0.25) coro(s, t + 0.12, 1, 0.13, [175, 220, 262, 330], 0.78, "u"); },
    casi: (s, t, x) => { coro(s, t, 1.05, 0.1 + 0.06 * x, [165, 208, 247, 311], 0.72, "u"); aplausos(s, t + 0.7, 1, 0.09, 22); },
    pase: (s, t) => { const o = lugar(s, 0, 0.7); [659, 880, 1319].forEach((f, i) => { tono(s, o, t + i * 0.075, f, 0, 0.24, 0.085, "triangle"); tono(s, o, t + i * 0.075, f * 2, 0, 0.1, 0.02); }); },
    elige: (s, t, x, p) => { const o = lugar(s, p, 0.3); lata(s, o, t, 1500, 0.02, 0.05); tono(s, o, t, 660, 880, 0.06, 0.07, "triangle"); },
    tensa: (s, t, x) => { const o = lugar(s, 0, 0.1); tono(s, o, t, 190 + 330 * x, 170 + 300 * x, 0.03, 0.035 + 0.035 * x, "triangle"); soplo(s, o, t, 0.008, 0.03, 2400, 2); },
    listo: (s, t) => { bombo(s, t, 0.3); [523, 659, 784].forEach((f, k) => bronce(s, t + 0.03 + k * 0.075, f, k === 2 ? 0.28 : 0.07, 0.055)); },
    turno: (s, t) => { const o = lugar(s, 0, 0.9); [[784, 0], [1175, 0.1]].forEach(([f, d]) => { tono(s, o, t + d, f, 0, 0.32, 0.075, "triangle"); tono(s, o, t + d, f * 2, 0, 0.16, 0.022); }); },
    tic: (s, t, x) => { const o = lugar(s, 0, 0.3); tono(s, o, t, 1150 + 500 * x, 900, 0.045, 0.1, "triangle"); tono(s, o, t, 150, 80, 0.09, 0.2); },
    pito: (s, t) => { pitazo(s, t, 0.09); pitazo(s, t + 0.15, 0.36); },
    red: (s, t, x, p) => { const o = lugar(s, p, 0.7); soplo(s, o, t, 0.34, 0.3, 2900, 0.7, 700, 0.012); soplo(s, o, t + 0.09, 0.26, 0.14, 4600, 1.2, 1700, 0.02); tono(s, o, t, 130, 58, 0.2, 0.26); },
    /* El gol propio: la malla, el estallido, la corneta y la hinchada. */
    gol: (s, t, x, p) => {
      FX.red(s, t, x, p);
      soplo(s, lugar(s, -0.4, 1), t + 0.06, 2.7, 0.24, 620, 0.6, 980, 0.18); soplo(s, lugar(s, 0.4, 1), t + 0.1, 2.4, 0.13, 1700, 0.7, 1150, 0.22);
      coro(s, t + 0.05, 2.5, 0.3, [196, 247, 294, 370, 440], 0.94, "a", 22, 0.16); coro(s, t + 0.2, 2.3, 0.2, [131, 165, 220], 0.96, "o", 12, 0.2);
      [[392, 0, 0.1], [523, 0.13, 0.1], [659, 0.26, 0.1], [784, 0.39, 0.3], [659, 0.75, 0.1], [784, 0.88, 0.55]].forEach(([f, e, d]) => { bronce(s, t + 0.22 + e, f, d, 0.075); bronce(s, t + 0.22 + e, f / 2, d, 0.045); });
      for (const e of [0.22, 0.61, 1.1, 1.36, 1.49, 1.75]) bombo(s, t + e, 0.36);
      aplausos(s, t + 0.5, 2.6, 0.17, 120);
    },
    /* El del rival: la malla igual, y a la tribuna se le cae la voz. */
    uy: (s, t, x, p) => { FX.red(s, t, x, p); coro(s, t + 0.06, 1.7, 0.24, [147, 185, 220, 294], 0.6, "o", 16, 0.1); soplo(s, lugar(s, 0, 1), t + 0.05, 1.6, 0.12, 900, 0.7, 320, 0.1); [[392, 0], [370, 0.24], [349, 0.48]].forEach(([f, e], k) => bronce(s, t + 0.35 + e, f / 2, k === 2 ? 0.6 : 0.16, 0.055)); },
    gana: (s, t) => { pitazo(s, t, 0.16); pitazo(s, t + 0.26, 0.16); pitazo(s, t + 0.52, 0.7);
      [[523, 0, 0.13], [523, 0.17, 0.08], [523, 0.29, 0.08], [698, 0.42, 0.3], [659, 0.79, 0.12], [698, 0.95, 0.12], [784, 1.12, 0.2], [1047, 1.4, 0.95]].forEach(([f, e, d]) => { bronce(s, t + 1.05 + e, f, d, 0.075); bronce(s, t + 1.05 + e, f * 0.75, d, 0.04); bronce(s, t + 1.05 + e, f / 2, d, 0.045); });
      for (const e of [0, 0.42, 0.79, 1.12, 1.4]) bombo(s, t + 1.05 + e, 0.36); coro(s, t + 1.1, 3, 0.24, [196, 247, 294, 392], 0.98, "a", 20, 0.3); aplausos(s, t + 1.1, 3.4, 0.17, 170); },
    pierde: (s, t) => { pitazo(s, t, 0.16); pitazo(s, t + 0.26, 0.16); pitazo(s, t + 0.52, 0.7); [[392, 0, 0.26], [349, 0.33, 0.26], [330, 0.66, 0.26], [262, 1, 0.9]].forEach(([f, e, d]) => bronce(s, t + 1.1 + e, f / 2, d, 0.06)); aplausos(s, t + 1.2, 2.2, 0.09, 60); }
  };

  /* El murmullo del estadio. Vive mientras haya sonido y la página se vea:
     cada medio segundo se pregunta, porque el 🔊 no avisa. */
  function pideCama() {
    if (cama || (typeof document !== "undefined" && document.hidden)) return;
    const s0 = salida && salida(); if (!s0) return;
    const s = mezcla(s0), c = s.ctx, g = c.createGain(), l = c.createBiquadFilter(), b = c.createBufferSource(), b2 = c.createBufferSource(), l2 = c.createBiquadFilter(), o = c.createOscillator(), og = c.createGain();
    g.gain.value = 0.0001; g.connect(s.seco); g.gain.setTargetAtTime(0.03, c.currentTime, 0.9);
    l.type = "bandpass"; l.frequency.value = 430; l.Q.value = 0.6; l2.type = "bandpass"; l2.frequency.value = 1050; l2.Q.value = 1.1;
    b.buffer = b2.buffer = s.ruido; b.loop = b2.loop = true; b2.playbackRate.value = 0.71; b.connect(l); b2.connect(l2); l.connect(g); l2.connect(g);
    o.frequency.value = 0.17; og.gain.value = 130; o.connect(og); og.connect(l.frequency); og.connect(l2.frequency);
    b.start(); b2.start(); o.start();
    cama = { g, l2, c, corta() { try { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0.0001, c.currentTime, 0.12); for (const n of [b, b2, o]) n.stop(c.currentTime + 0.6); } catch (e) { /* ya */ } } };
  }
  function cuida() {
    let hay = false; try { hay = !document.hidden && !!(salida && salida()); } catch (e) { /* nada */ }
    if (!hay && cama) { cama.corta(); cama = null; } else if (hay && usado) try { pideCama(); } catch (e) { /* nada */ }
  }
  /* Cuánto se sube cada uno, medido contra la música: un golpe seco de
     treinta milésimas necesita mucho más pico que un grito para oírse igual. */
  const SUBE = { tiro: 4.5, tapa: 4.6, pelota: 5, banda: 4.6, palo: 2.6, casi: 2, elige: 6, pase: 2.2, tensa: 5, listo: 2, turno: 1.5, tic: 3.2, pito: 1.7, gol: 1.2, uy: 2, gana: 1.1, pierde: 1.8 };
  /** `x` 0–1 de intensidad y `pan` −1–1 (de qué lado de la cancha fue). */
  const suena = (nombre, x = 0.6, pan = 0) => {
    try {
      const s = salida && salida(); if (!s || !FX[nombre]) return;
      gan = SUBE[nombre] || 1;
      FX[nombre](mezcla(s), s.ctx.currentTime + 0.001, Math.max(0, Math.min(1, x)), Math.max(-1, Math.min(1, pan)) * 0.65);
      if (!usado) { usado = true; pideCama(); vela = setInterval(cuida, 500); }
    } catch (e) { /* sin audio se juega igual */ }
  };
  /** Cuánto peligro hay: la tribuna sube antes de que se sepa si fue gol. */
  suena.peligro = x => { if (cama) try { cama.g.gain.setTargetAtTime(0.03 + 0.13 * x * x, cama.c.currentTime, x ? 0.09 : 0.5); cama.l2.frequency.setTargetAtTime(1050 + 500 * x, cama.c.currentTime, 0.15); } catch (e) { /* nada */ } };
  suena.calla = () => { clearInterval(vela); if (cama) cama.corta(); cama = null; usado = false; };
  return suena;
}
