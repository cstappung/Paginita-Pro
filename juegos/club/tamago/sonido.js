/* Los sonidos y la música de PRO TAMAGO GAME, todos fabricados con WebAudio
   (no se descarga ningún archivo).

   Qué hace: cada efecto es una receta de osciladores y ruido; la música es
   una canción de 32 compases que se va programando un poco por adelantado.
   Por qué así: pesa cero, suena al instante en el teléfono y el volumen
   común del sitio (volumen.js) la controla sola.

   `TamagoSonido.crea(ctx)` recibe cualquier AudioContext, también uno
   «offline»: así se pueden grabar los efectos para revisarlos. */
(function (root) {
  'use strict';

  function crea(ctx) {
    // Un limitador al final: aunque suenen diez cosas a la vez, no se rompe el sonido.
    const limite = ctx.createDynamicsCompressor();
    limite.threshold.value = -12; limite.ratio.value = 20; limite.attack.value = 0.002; limite.release.value = 0.2;
    const final = ctx.createGain(); final.gain.value = 1.1 / 2;
    const suave = ctx.createWaveShaper();                          // redondea las crestas en vez de cortarlas
    // Recta (sin distorsión) hasta 0,7; solo lo que pase de ahí se redondea y nunca llega a 0,93.
    suave.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = (i / 1024 - 1) * 2, a = Math.abs(x); return a <= 0.7 ? x : Math.sign(x) * (0.7 + 0.23 * Math.tanh((a - 0.7) / 0.23)); });
    suave.oversample = '2x';
    limite.connect(final); final.connect(suave); suave.connect(ctx.destination);
    const fx = ctx.createGain(); fx.gain.value = 3.2; fx.connect(limite);   // los efectos
    // La música pasa por `agacha` (para bajarla un momento cuando pasa algo grande) y por `mus`.
    const agacha = ctx.createGain(); agacha.connect(limite);
    const VOL_MUSICA = 2.5;
    let mus = ctx.createGain(); mus.gain.value = VOL_MUSICA; mus.connect(agacha);
    // Reverberación: se «graba» una sala pequeña como ruido que se apaga, y lo que entra rebota en ella.
    const sala = ctx.createConvolver(), cola = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 0.9), ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const x = cola.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 3); }
    sala.buffer = cola;
    const eco = ctx.createGain(); eco.gain.value = 0.11; eco.connect(sala); sala.connect(limite);
    agacha.connect(eco);
    // Baja la música a `nivel` durante `dura` segundos y la devuelve.
    function baja(nivel, dura) {
      const t = ctx.currentTime;
      agacha.gain.cancelScheduledValues(t); agacha.gain.setTargetAtTime(nivel, t, 0.03); agacha.gain.setTargetAtTime(1, t + dura, 0.25);
    }

    // Ruido blanco de un segundo, que se reutiliza para cáscaras, golpes y percusión.
    const ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    // Un poco de azar en tono y volumen: el mismo efecto nunca suena idéntico.
    const vario = c => 1 + (Math.random() - 0.5) * c;

    /* Una nota: de f0 a f1 Hz, entra rápido y se apaga sola. */
    function nota(f0, f1, cuando, dura, vol, tipo, bus) {
      const t = ctx.currentTime + Math.max(0, cuando);
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tipo || 'sine';
      o.frequency.setValueAtTime(f0, t);
      if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dura);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.008);        // ataque de 8 ms, sin «clic»
      g.gain.exponentialRampToValueAtTime(0.0001, t + dura);      // cae hasta callarse
      o.connect(g); g.connect(bus || fx);
      o.start(t); o.stop(t + dura + 0.02);
    }
    /* Un trozo de ruido filtrado (crujidos y percusión). */
    function chasquido(frec, q, cuando, dura, vol, bus) {
      const t = ctx.currentTime + Math.max(0, cuando);
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = ruido;
      f.type = 'bandpass'; f.frequency.value = frec; f.Q.value = q;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
      s.connect(f); f.connect(g); g.connect(bus || fx);
      s.start(t, Math.random() * 0.5); s.stop(t + dura + 0.02);
    }

    /* Un «pío»: tono agudo que se desliza, con un temblor rápido (vibrato) como un pollito. */
    function pio(f0, f1, cuando, dura) {
      const t = ctx.currentTime + cuando, o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(), g = ctx.createGain();
      const techo = Math.min(1, 4200 / Math.max(f0, f1));          // en combos altos no se vuelve un silbido
      f0 *= techo; f1 *= techo;
      o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dura);
      v.frequency.value = 34; vg.gain.value = f0 * 0.045; v.connect(vg); vg.connect(o.frequency);   // el temblor
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.15, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
      o.connect(g); g.connect(fx); g.connect(eco); o.start(t); v.start(t); o.stop(t + dura + 0.02); v.stop(t + dura + 0.02);
    }
    /* Un «pop»: sube rapidísimo y se corta, como un corcho. */
    function pop(f, t) { nota(f, f * 2.6, 0, 0.07, 0.24 + t * 0.012); }

    // Escala pentatónica de do: cualquier combinación de estas notas suena bien.
    const PENTA = [0, 2, 4, 7, 9];
    const hz = (base, i) => base * Math.pow(2, Math.floor(i / 5) + PENTA[((i % 5) + 5) % 5] / 12);

    let ultimoGolpe = -1, ultimaJunta = -1;

    const efectos = {
      // Soltar un huevo: un «plup» que baja; el más grande, más grave.
      soltar(t) { const v = vario(0.09); nota((620 - t * 45) * v, (260 - t * 15) * v, 0, 0.13, 0.36 * vario(0.3)); nota((1240 - t * 70) * v, (700 - t * 40) * v, 0, 0.06, 0.09, 'triangle'); },
      // Apuntar contra un borde: un tic muy bajito.
      tic() { nota(1400, 1200, 0, 0.025, 0.04, 'triangle'); },
      // Choque: un «toc» de cáscara; más grave cuanto mayor el huevo.
      golpe(t, fuerza) {
        if (ctx.currentTime - ultimoGolpe < 0.045) return;        // sin metralleta
        ultimoGolpe = ctx.currentTime;
        const v = Math.min(1, fuerza / 800), k = vario(0.14);
        nota((440 - t * 28) * k, (170 - t * 8) * k, 0, 0.08, 0.2 + v * 0.3);
        nota((1150 - t * 45) * k, (760 - t * 30) * k, 0, 0.045, 0.08 + v * 0.14, 'triangle');   // el «toc» que sí sale por un altavoz chico
        chasquido((2600 - t * 160) * k, 3, 0, 0.035, 0.18 + v * 0.24);
      },
      /* Fusión: cruje la cáscara y pía el que nace. Sube con el combo y baja con
         el tamaño, siempre dentro de la escala de la música. */
      junta(t, combo) {
        const muchos = ctx.currentTime - ultimaJunta < 0.04;      // varias a la vez: solo un toque corto
        ultimaJunta = ctx.currentTime;
        const k = vario(0.25);
        chasquido(3400 * k, 1.2, 0, 0.09, muchos ? 0.1 : 0.3);
        if (muchos) return;
        chasquido(1700 * k, 2, 0.03, 0.08, 0.22);
        nota((150 - t * 5) * k, 55, 0, 0.16, 0.16 + t * 0.012);     // un «pum» grave que se siente, más fuerte cuanto mayor
        const f = hz(523.25, Math.min(combo - 1, 3) - Math.floor(t / 2)) * vario(0.05);
        pop(f * 0.5 * (1 - t * 0.02), t);                         // un «pop» hueco, más gordo cuanto mayor el huevo
        const forma = Math.floor(Math.random() * 4);              // cuatro píos distintos
        if (forma === 0) { pio(f * 4, f * 5.4, 0.05, 0.09); pio(f * 5, f * 4, 0.16, 0.12); }        // «pí-o»
        else if (forma === 1) { pio(f * 4.5, f * 5.6, 0.05, 0.06); pio(f * 4.5, f * 5.6, 0.13, 0.06); } // «pi-pi»
        else if (forma === 2) pio(f * 3.8, f * 5.8, 0.06, 0.18);                                   // «piiií»
        else { pio(f * 5.4, f * 4.2, 0.05, 0.08); pio(f * 4.2, f * 5.8, 0.14, 0.11); }              // «pío-pí»
        nota(hz(261.63, t), hz(261.63, t), 0.02, 0.4, 0.15);      // campanita propia de cada huevo
        if (t >= 5) baja(0.45, 0.5);                              // con los grandes la música les abre paso
        if (t >= 7) { nota(220, 82, 0, 0.5, 0.3, 'triangle'); nota(440, 165, 0, 0.4, 0.14, 'triangle'); chasquido(320, 0.8, 0, 0.4, 0.35); } // los grandes retumban
      },
      combo(n) { for (let i = 0; i < Math.min(n, 6); i++) nota(hz(1046.5, i + Math.min(n, 7)), hz(1046.5, i + Math.min(n, 7)), 0.18 + i * 0.05, 0.1, 0.07); },
      // Un huevo que nunca habías logrado: campanas que suben.
      nuevo() { baja(0.35, 0.9); [0, 3, 5, 8].forEach((i, k) => { const f = hz(659.25, i); nota(f, f, 0.2 + k * 0.1, 0.4, 0.12); nota(f * 2, f * 2, 0.2 + k * 0.1, 0.15, 0.04); }); },
      // Dos huevos de oro: la fiesta grande.
      oro() { baja(0.2, 1.6); for (let i = 0; i < 16; i++) { const f = hz(523.25, i); nota(f, f, i * 0.055, 0.35, 0.1, 'triangle'); } chasquido(5000, 0.7, 0, 0.9, 0.2); nota(131, 131, 0, 1.2, 0.2, 'triangle'); },
      carga() { [0, 2, 4, 5].forEach((i, k) => nota(hz(784, i), hz(784, i), k * 0.07, 0.18, 0.11, 'square')); },
      sacudir() { for (let i = 0; i < 9; i++) chasquido(500 + Math.random() * 900, 1.5, i * 0.05, 0.07, 0.3); nota(180, 90, 0, 0.45, 0.25, 'triangle'); },
      // La alarma; en el último segundo (`ya`) sube de tono.
      peligro(ya) { const k = ya ? 1.26 : 1; baja(0.55, 0.4); nota(880 * k, 880 * k, 0, 0.1, 0.22, 'square'); nota(660 * k, 660 * k, 0.12, 0.1, 0.18, 'square'); },
      // El puntaje final subiendo: un tic cada vez más agudo, y un «tin» al llegar.
      cuenta(k) { nota(500 + k * 900, 500 + k * 900, 0, 0.035, 0.07, 'triangle'); },
      tin() { nota(1568, 1568, 0, 0.5, 0.16); nota(3136, 3136, 0, 0.18, 0.06); },
      confeti() { for (let i = 0; i < 14; i++) chasquido(2500 + Math.random() * 5000, 2, i * 0.035 + Math.random() * 0.03, 0.04, 0.2); },
      vacio() { nota(220, 180, 0, 0.07, 0.14, 'square'); nota(180, 150, 0.09, 0.09, 0.12, 'square'); },   // «no queda»
      cancela() { nota(600, 300, 0, 0.12, 0.14, 'triangle'); },
      salvado() { [2, 4, 7].forEach((i, k) => nota(hz(523.25, i), hz(523.25, i), k * 0.07, 0.2, 0.1, 'triangle')); },
      boton() { nota(760 * vario(0.05), 980, 0, 0.06, 0.09, 'triangle'); },
      fin() { [7, 5, 3, 1, -3].forEach((i, k) => nota(hz(392, i), hz(392, i) * 0.97, k * 0.16, 0.34, 0.2, 'triangle')); nota(hz(196, 0), hz(196, 0) * 0.98, 0.8, 0.6, 0.18, 'triangle'); },
      cierre() { [-5, 0, 4].forEach(s => { const f = 261.63 * Math.pow(2, s / 12); nota(f, f, 1.1, 1.6, 0.06, 'sine'); }); },
      record() { [0, 2, 4, 5, 7, 9, 10].forEach((i, k) => nota(hz(523.25, i), hz(523.25, i), k * 0.085, 0.3, 0.15, 'triangle')); [0, 2, 4].forEach(i => nota(hz(261.63, i), hz(261.63, i), 0.6, 0.9, 0.08)); }
    };

    /* ---------- La música ----------
       «Vals del gallinero», en do: 32 compases de 3/4 (seis corcheas cada uno)
       en tres partes, A A' B A, con acordes de verdad (do, la menor, fa, sol),
       bajo, acompañamiento, escobillas y una voz alta en la parte B.
       Las notas van en semitonos sobre el do; null es silencio. */
    const N = null;
    const ACORDES = { C: [0, 4, 7], Am: [-3, 0, 4], F: [-7, -3, 0], G: [-5, -1, 2], Dm: [-10, -7, -3], Em: [-8, -5, -1] };
    const A1 = ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'G'];
    const A2 = ['C', 'Em', 'F', 'C', 'Dm', 'F', 'G', 'C'];
    const B = ['F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'G'];
    const A3 = ['C', 'Am', 'F', 'G', 'C', 'F', 'G', 'C'];
    const C = ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'G'];
    const ARMONIA = [...A1, ...A2, ...B, ...C, ...A3];
    const MEL_A1 = [12,N,16,19,N,16, 21,N,19,16,N,N, 17,N,21,24,N,21, 19,N,N,14,N,N, 12,N,16,19,N,24, 21,N,19,16,N,19, 17,N,14,17,N,21, 19,N,N,N,N,N];
    const MEL_A2 = [12,N,16,19,N,16, 19,N,16,11,N,N, 17,N,21,19,N,17, 16,N,N,12,N,N, 14,N,17,21,N,17, 17,N,21,24,N,21, 19,N,23,26,N,23, 24,N,N,N,N,N];
    const MEL_B = [21,21,N,24,N,21, 19,19,N,23,N,19, 16,N,19,23,N,19, 21,N,N,16,N,N, 17,N,21,24,N,26, 23,N,19,14,N,19, 24,N,19,16,N,12, 14,N,N,11,N,N];
    const MEL_A3 = [12,N,16,19,N,16, 21,N,19,16,N,N, 17,N,21,24,N,21, 19,N,23,26,N,N, 24,N,19,16,N,19, 21,N,24,21,N,17, 19,N,17,14,N,11, 12,N,N,N,N,N];
    const MEL_C = [24,N,N,21,N,N, 21,N,17,21,24,N, 19,N,N,16,N,19, 23,N,N,19,N,N, 24,N,23,21,N,16, 17,N,21,24,N,21, 14,N,17,21,N,26, 23,N,N,19,N,14];
    const MELODIA = [...MEL_A1, ...MEL_A2, ...MEL_B, ...MEL_C, ...MEL_A3];
    let capa = 0;                                                  // cuánto se ha avanzado en la partida (suma instrumentos)
    const semi = (base, s) => base * Math.pow(2, s / 12);
    let reloj = null, paso = 0, proximo = 0, apuro = 0;
    const DUR = 0.235;                                             // duración de cada corchea

    function programa(hasta) {
      // Si el navegador se atrasó (pestaña dormida), no se tocan de golpe las notas vencidas.
      if (proximo < ctx.currentTime) proximo = ctx.currentTime + 0.05;
      while (proximo < hasta) {
        const i = paso % MELODIA.length, compas = Math.floor(i / 6), en6 = i % 6, cuando = proximo - ctx.currentTime;
        // Tres arreglos que se turnan: marimba, cajita de música y una vuelta en fa (más grave y ondulante).
        const arreglo = Math.floor(paso / MELODIA.length) % 3, tono = arreglo === 2 ? -7 : 0;
        const ac = ACORDES[ARMONIA[compas]].map(s => s + tono), m = MELODIA[i] === null ? null : MELODIA[i] + tono;
        const parteB = compas >= 16 && compas < 24;
        const v = vario(0.3);                                      // cada nota, un pelín más fuerte o suave
        if (m !== null && !(arreglo === 2 && compas < 8)) {
          const f = semi(261.63, m);
          if (arreglo === 1) {                                     // cajita de música: una octava arriba, brillante
            nota(f * 2, f * 2, cuando, 0.5, 0.06 * v, 'sine', mus);
            nota(f * 6, f * 6, cuando, 0.07, 0.012, 'sine', mus);
          } else {                                                 // marimba: fundamental + armónico corto
            nota(f, f, cuando, 0.36, 0.1 * v, 'sine', mus);
            nota(f * 4, f * 4, cuando, 0.05, 0.022, 'sine', mus);
            if (arreglo === 2) nota(f * 2, f * 2, cuando, 0.6, 0.03, 'triangle', mus);   // una flauta suave encima
          }
          if (parteB) nota(f * 2, f * 2, cuando + 0.01, 0.2, 0.025, 'triangle', mus); // voz alta en la parte B
        }
        if (arreglo !== 0 && en6 % 2 === 1 && compas >= 24) { const f = semi(523.25, ac[(en6 >> 1) % ac.length]); nota(f, f, cuando, 0.14, 0.016, 'triangle', mus); }  // arpegio
        if (capa >= 1) chasquido(6000, 1.2, cuando, 0.025, en6 % 3 === 0 ? 0.03 : 0.015, mus);             // maraca, cuando ya hay huevos grandes
        if (capa >= 2 && en6 === 3) { const f = semi(130.81, ac[2]); nota(f, f, cuando, 0.3, 0.07, 'triangle', mus); }   // bajo que camina
        if (en6 === 0) {                                           // bajo en el primer tiempo (audible en un teléfono)
          const f = semi(130.81, ac[0]);
          nota(f, f, cuando, 0.6, 0.11, 'triangle', mus); nota(f * 2, f * 2, cuando, 0.3, 0.05, 'sine', mus);
        } else if (arreglo === 2) {                                // en fa: arpegio que sube y baja en vez del «pa-pa»
          const f = semi(261.63, ac[[0, 1, 2, 1, 2, 1][en6] % ac.length]); nota(f, f, cuando, 0.26, 0.034, 'sine', mus);
        } else if (en6 === 2 || en6 === 4) {                       // «pa-pa» del vals
          for (const s of ac.slice(1)) { const f = semi(261.63, s); nota(f, f, cuando, 0.17, 0.032, 'triangle', mus); }
          chasquido(7000, 0.9, cuando, 0.06, 0.03, mus);           // escobilla
        }
        if (compas >= 8 && en6 % 2 === 1) chasquido(9000, 1.5, cuando, 0.03, 0.014, mus);
        if (apuro && en6 % 2 === 0) nota(semi(65.4, ac[0]) * 2, semi(65.4, ac[0]) * 2, cuando, 0.18, 0.09, 'square', mus); // latido cuando hay peligro
        paso++; proximo += DUR * (apuro ? 0.86 : 1);               // con peligro, además se acelera
      }
    }
    const musica = {
      empieza() {
        if (reloj) return;
        // Un canal nuevo cada vez: lo que quedó programado en el anterior no vuelve a sonar.
        mus = ctx.createGain(); mus.gain.value = VOL_MUSICA; mus.connect(agacha);
        proximo = ctx.currentTime + 0.1;
        programa(ctx.currentTime + 0.5);
        reloj = setInterval(() => programa(ctx.currentTime + 0.5), 120);  // siempre medio segundo por delante
      },
      para() {
        if (!reloj) return;
        clearInterval(reloj); reloj = null;
        const viejo = mus;
        viejo.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.04);  // calla también lo que ya estaba programado
        setTimeout(() => viejo.disconnect(), 1500);
      },
      capa(n) { capa = n; },
      apura(v) { apuro = v ? 1 : 0; },
      graba(segundos) { proximo = 0; programa(segundos); },         // para renderizar offline
      activa: () => !!reloj, largo: MELODIA.length * DUR
    };

    return { ctx, efectos, musica };
  }

  root.TamagoSonido = { crea };
})(typeof self !== 'undefined' ? self : this);
