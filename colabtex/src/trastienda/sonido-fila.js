/* La música del trencito (nivel 5): una cajita de música que sale de la fila.
   Es la mejor pista del nivel: por ella se encuentra la fila, y cuando se corta
   hay que quedarse quieto. Se hace aquí, nota por nota, porque tiene que poder
   ir más lenta y cortarse en cualquier compás. */
const T = 0.46, SOL = 67, NOTAS = [[0, .75], [0, .25], [2, 1], [0, 1], [5, 1], [4, 2], [0, .75], [0, .25], [2, 1], [0, 1], [7, 1], [5, 2], [0, .75], [0, .25], [12, 1], [9, 1], [5, 1], [4, 1], [2, 1.6], [10, .75], [10, .25], [9, 1], [5, 1], [7, 1], [5, 2.6]]; // cumpleaños feliz, algo desafinado
export function crea(ac, sale, gan) {
  let i = 0, prox = 0, mus = 1, freno = 0;
  const uno = (f, t, v, d, tipo = "sine") => { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(sale); o.start(t); o.stop(t + d + .02); };
  const nota = (n, t, k) => { const f = 440 * Math.pow(2, (SOL + 12 + n - 69 + Math.sin(i * 2.7) * .10 - k * 1.6) / 12); uno(f, t, .34, 1.5); uno(f * 2.756, t, .09, .5); uno(f * 5.4, t, .035, .18); if (i % 3 === 0) uno(f / 4, t, .11, 1.1, "triangle"); };
  const coro = (n, t, d) => { const g = ac.createGain(), l = ac.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = 520; l.Q.value = 2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.075, t + .12); g.gain.setValueAtTime(.075, t + Math.max(.13, d - .1)); g.gain.linearRampToValueAtTime(0, t + d + .1); l.connect(g); g.connect(sale); for (const [k, de] of [[-12, -9], [-12, 11], [-24, 4], [-5, 17]]) { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = 440 * Math.pow(2, (SOL + n + k - 69) / 12); o.detune.value = de * 2.2; o.connect(l); o.start(t); o.stop(t + d + .15); } };
  return {
    // `m`: 0 callada, 1 suena, 2 se va quedando sin cuerda. Se piden las notas con apenas un cuarto de segundo de adelanto.
    cuadro(m, cantan) {
      const t = ac.currentTime; if (m !== mus) { if (m && !mus) { prox = t + .05; if (i > 18) i = 0; } if (m === 2) freno = 0; mus = m; } if (!m) return; if (prox < t - .5) prox = t + .05;
      while (prox < t + .14) { const [n, d] = NOTAS[i]; if (m === 2) freno = Math.min(1, freno + .34); else freno = 0; nota(n, prox, freno); if (cantan) coro(n, prox, d * T * .9); prox += d * T * (1 + freno * 1.1); i = (i + 1) % NOTAS.length; }
    },
    // Un globo que revienta: el estampido y el aire que se va
    revienta() { const t = ac.currentTime, b = ac.createBuffer(1, ac.sampleRate * .22 | 0, ac.sampleRate), d = b.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * Math.exp(-k / d.length * 9); const s = ac.createBufferSource(), g = gan(1.5, sale); s.buffer = b; s.connect(g); s.start(t); uno(140, t, .8, .12, "triangle"); },
  };
}
