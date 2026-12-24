/* El sonido de «Tu año en Paginita»: la canción (juegos/audio/tu-anio.mp3)
   como metrónomo de toda la historia, y los efectos encima.

   La canción va a 118 pulsos por minuto desde el segundo 0, en compases de
   cuatro; los 16 primeros son la entrada suave y en el 16 entra todo. La
   vista cambia de escena en el primer pulso de un compás y pide `salta(16)`
   para que ese golpe caiga justo cuando se descubre algo. Si se cambia la
   canción hay que volver a medir T, y buscar su propio GOLPE.

   Los efectos se sintetizan (nada que descargar) y van en la escala de la
   canción: re sostenido menor pentatónica. */
export const T = 60 / 118, COMPAS = 4 * T, GOLPE = 16;
const ESCALA = [311.13, 369.99, 415.3, 466.16, 554.37, 622.25, 739.99, 830.61, 932.33, 1108.73, 1244.51];

export function creaSonido(ruta, alPedir) {
  const audio = new Audio(ruta);
  audio.loop = true; audio.preload = "auto";
  let vol = 0.7, mudo = false, ac = null, sal = null, ruido = null, ultimo = 0, paso = 0, propio = 0;
  const nivel = () => { audio.volume = vol; audio.muted = mudo; if (sal) sal.gain.value = mudo ? 0 : vol * 0.8; };
  function abre() {
    if (ac) { if (ac.state === "suspended") ac.resume().catch(() => {}); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; ac = new C();
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
      sal = ac.createGain(); sal.connect(comp); comp.connect(ac.destination);
      ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      nivel();
    } catch (_) { ac = null; }
  }
  const va = () => ac && !mudo && vol > 0 && ac.state !== "closed";
  function tono(f, t, dur, g, { tipo = "sine", a = f, pan = 0 } = {}) {
    const o = ac.createOscillator(), v = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (a !== f) o.frequency.exponentialRampToValueAtTime(a, t + dur);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.004); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(v); let u = v; if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; v.connect(p); u = p; } u.connect(sal); o.start(t); o.stop(t + dur + 0.02);
  }
  function soplo(t, dur, f0, f1, g, { sube = 0.35, q = 0.9 } = {}) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = ruido; s.loop = true; b.type = "bandpass"; b.Q.value = q;
    b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + dur * sube); v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(b); b.connect(v); v.connect(sal); s.start(t); s.stop(t + dur + 0.02);
  }
  const S = {
    audio,
    pon(v, m) { vol = v; mudo = m; nivel(); },
    abre,
    suena() { abre(); const p = audio.play(); if (p && p.catch) p.catch(() => {}); },
    calla() { audio.pause(); },
    /* Lleva la canción al principio de un compás (si no está ya ahí). */
    salta(c) { const t = c * COMPAS; if (Math.abs(audio.currentTime - t) > 0.14) { try { audio.currentTime = t; } catch (_) {} } },
    /* En qué punto de la música se está. `dt` mueve un reloj propio cuando
       la canción no suena (bloqueada o sin cargar). */
    pulso(dt) {
      let t = audio.currentTime;
      if (audio.paused || !t) { propio += dt; t = propio; } else propio = t;
      const p = t / T, f = p - Math.floor(p);
      return { golpe: Math.exp(-f * 4.5), alPulso: (1 - f) * T, compas: Math.floor(t / COMPAS), alCompas: COMPAS - t % COMPAS };
    },
    /* Cubos que llegan a su sitio: unas pocas notas, nunca una por cubo. */
    clac(n, sube = false) {
      if (!va() || !n) return; const t = ac.currentTime; if (t - ultimo < 0.055) return; ultimo = t;
      paso = sube ? paso + 1 : Math.floor(Math.random() * ESCALA.length);
      const f = ESCALA[paso % ESCALA.length] * (sube ? 1 : 2), g = Math.min(0.13, 0.04 + n * 0.004), pan = Math.random() * 1.2 - 0.6;
      tono(f, t, 0.16, g, { pan }); tono(f * 3.9, t, 0.05, g * 0.45, { pan });
    },
    soplo() { if (va()) soplo(ac.currentTime, 0.5, 300, 3200, 0.22); },
    golpe(k = 1) {
      if (!va()) return; const t = ac.currentTime;
      tono(150, t, 0.55, 0.75 * k, { a: 38 }); soplo(t, 0.5, 5200, 500, 0.28 * k, { sube: 0.01, q: 0.4 });
      [0, 3, 5, 8].forEach((n, i) => tono(ESCALA[n], t + i * 0.012, 1.3, 0.075 * k, { tipo: "triangle", pan: (i - 1.5) * 0.4 }));
    },
    sube(dur) { if (!va()) return; const t = ac.currentTime; soplo(t, dur, 250, 6500, 0.2, { sube: 0.95, q: 1.6 }); for (let i = 0; i < 14; i++) { const u = 1 - Math.pow(1 - i / 14, 1.7); tono(ESCALA[Math.min(10, Math.floor(i * 0.8))], t + u * dur, 0.12, 0.03 + i * 0.004, { tipo: "triangle" }); } },
    bien() { if (va()) [0, 2, 4, 7, 9].forEach((n, i) => tono(ESCALA[n] * 2, ac.currentTime + i * 0.07, 0.5, 0.13, { tipo: "triangle" })); },
    toca() { if (va()) tono(ESCALA[5], ac.currentTime, 0.18, 0.16, { tipo: "triangle" }); },
    chispa() { if (!va()) return; const t = ac.currentTime; soplo(t, 0.6, 2600, 900, 0.09, { sube: 0.02, q: 0.6 }); tono(90, t, 0.3, 0.2, { a: 45 }); },
    suelta() { audio.pause(); audio.src = ""; if (ac) ac.close().catch(() => {}); ac = null; }
  };
  return S;
}
