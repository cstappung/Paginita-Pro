/* ============================================================
   PRO GOLFITO — el sonido

   Qué hace: fabrica todos los efectos y la música con WebAudio, sin bajar
   ningún archivo (por eso el juego pesa tan poco). Va después de volumen.js,
   que se mete por debajo y le pone volumen y silencio a todo.
   La música también está escrita aquí: una canción corta por mundo, con
   melodía, segunda voz, bajo, colchón de acordes y batería.
   ============================================================ */
(function (raiz) {
  "use strict";
  let ctx = null,
    fx = null,
    mus = null,
    ruido = null,
    tema = "",
    reloj = 0,
    sig = 0,
    paso = 0;
  const VOLMUS = 0.34;
  let conMusica = true;
  try {
    conMusica = localStorage.getItem("minigolf.musica") !== "0";
  } catch (_) {
    /* sin memoria */
  }

  /* El navegador solo deja sonar después de un toque: se llama en el primer gesto. */
  function abre() {
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      ctx = new A();
      fx = ctx.createGain();
      fx.gain.value = 0.9;
      mus = ctx.createGain();
      mus.gain.value = conMusica ? VOLMUS : 0;
      const comp = ctx.createDynamicsCompressor();
      /* un eco corto y opaco para la música: le da aire de sala */
      const eco = ctx.createDelay(1),
        vuelve = ctx.createGain(),
        opaco = ctx.createBiquadFilter();
      eco.delayTime.value = 0.23;
      vuelve.gain.value = 0.24;
      opaco.type = "lowpass";
      opaco.frequency.value = 1700;
      mus.connect(eco);
      eco.connect(opaco);
      opaco.connect(vuelve);
      vuelve.connect(eco);
      vuelve.connect(comp);
      fx.connect(comp);
      mus.connect(comp);
      /* Tope suave: hasta 0,7 no toca nada; de ahí hacia arriba aplasta, para que diez golpes juntos no chirríen. */
      const tope = ctx.createWaveShaper(),
        curva = new Float32Array(2049);
      for (let i = 0; i < 2049; i++) {
        const v = ((i - 1024) / 1024) * 2,
          a = Math.abs(v);
        curva[i] = a <= 0.7 ? v : Math.sign(v) * (0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28));
      }
      tope.curve = curva;
      const mitad = ctx.createGain();
      mitad.gain.value = 0.5; // la curva cubre de -2 a 2
      comp.connect(mitad);
      mitad.connect(tope);
      tope.connect(ctx.destination);
      ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = ruido.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; // un segundo de ruido blanco
      reloj = setInterval(programa, 90);
    }
    if (ctx.state === "suspended") ctx.resume();
  }
  /* Una nota: frecuencia inicial → final, duración, forma de onda y fuerza. */
  function nota(f, f2, dur, tipo, vol, cuando, bus) {
    if (!ctx) return;
    const t = ctx.currentTime + (cuando || 0),
      o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = tipo || "sine";
    o.frequency.setValueAtTime(f, t);
    if (f2 && f2 !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(bus || fx);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  /* Un soplido de ruido filtrado (agua, viento, golpes secos). */
  function soplo(dur, f, f2, vol, tipo, cuando, bus) {
    if (!ctx) return;
    const t = ctx.currentTime + (cuando || 0),
      s = ctx.createBufferSource(),
      q = ctx.createBiquadFilter(),
      g = ctx.createGain();
    s.buffer = ruido;
    s.loop = true;
    q.type = tipo || "bandpass";
    q.frequency.setValueAtTime(f, t);
    q.frequency.exponentialRampToValueAtTime(f2 || f, t + dur);
    q.Q.value = 0.9;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(q);
    q.connect(g);
    g.connect(bus || fx);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.02);
  }
  const arp = (l, d, dt, tipo, v) => l.forEach((f, i) => nota(f, f, d, tipo, v, i * dt));
  const fuerza = v => Math.max(0.12, Math.min(1, v / 7)); // qué tan fuerte fue el choque, 0..1
  const vario = () => 0.94 + Math.random() * 0.12; // un pelo más agudo o más grave cada vez: así no cansa
  const FX = {
    golpe: v => {
      soplo(0.05, 2600, 900, 0.35 * fuerza(v), "bandpass");
      nota((420 + 60 * v) * vario(), 190, 0.09, "triangle", 0.5 * fuerza(v));
    },
    muro: v => {
      nota(240 + Math.random() * 40, 120, 0.08, "triangle", 0.42 * fuerza(v));
      soplo(0.03, 1500, 700, 0.18 * fuerza(v));
    },
    bola: v => {
      nota(1450 * vario(), 1200, 0.07, "sine", 0.5 * fuerza(v));
      nota(2300, 1900, 0.04, "triangle", 0.25 * fuerza(v));
    },
    bote: v => nota(170, 80, 0.09, "sine", 0.45 * fuerza(v)),
    movil: v => {
      nota(310 * vario(), 150, 0.12, "square", 0.16);
      soplo(0.06, 900, 400, 0.3);
    },
    tope: () => {
      nota(880 * vario(), 1320, 0.16, "square", 0.16);
      nota(1760, 1760, 0.22, "sine", 0.2, 0.03);
    },
    turbo: () => {
      soplo(0.4, 400, 3200, 0.3);
      nota(220, 880, 0.3, "sawtooth", 0.09);
    },
    arena: () => soplo(0.22, 2400, 700, 0.3, "highpass"),
    agua: () => {
      soplo(0.5, 900, 260, 0.6, "lowpass");
      for (let i = 0; i < 5; i++) nota(320 + i * 90, 700 + i * 120, 0.09, "sine", 0.13, 0.1 + i * 0.07);
    },
    lava: () => {
      soplo(0.8, 3000, 500, 0.45, "highpass");
      nota(140, 50, 0.5, "sawtooth", 0.14);
    },
    fuera: () => nota(700, 110, 0.65, "sine", 0.32),
    riel: () => {
      nota(260, 640, 0.32, "sine", 0.3);
      soplo(0.4, 500, 1700, 0.18);
    },
    canon: () => {
      nota(130, 34, 0.55, "sine", 0.95);
      soplo(0.45, 1100, 120, 0.8, "lowpass");
    },
    portal: () => {
      nota(300, 1500, 0.22, "sine", 0.28);
      nota(1500, 420, 0.3, "triangle", 0.16, 0.12);
    },
    sale: () => nota(560, 840, 0.12, "triangle", 0.25),
    salto: () => {
      nota(190, 720, 0.28, "triangle", 0.35);
      soplo(0.5, 800, 2600, 0.32);
    },
    boton: () => arp([392, 523, 784], 0.16, 0.07, "square", 0.12),
    poder: () => arp([659, 880, 1175, 1568], 0.18, 0.05, "square", 0.11),
    usa: () => {
      nota(240, 1250, 0.34, "sawtooth", 0.09);
      arp([784, 1175], 0.22, 0.09, "triangle", 0.2);
    },
    trampa: () => arp([622, 466, 370, 277], 0.22, 0.08, "sawtooth", 0.09),
    pone: () => {
      nota(170, 70, 0.16, "triangle", 0.55);
      soplo(0.12, 1600, 500, 0.25);
    },
    rebotin: () => {
      nota(300, 900, 0.14, "square", 0.12);
      nota(150, 90, 0.1, "triangle", 0.4);
    },
    salva: () => {
      soplo(0.35, 900, 300, 0.4, "lowpass");
      arp([392, 523, 659], 0.2, 0.08, "sine", 0.28);
    },
    labio: () => nota(520, 480, 0.06, "sine", 0.2),
    estrella: () => arp([988, 1319, 1568, 2093], 0.24, 0.055, "triangle", 0.24),
    hoyo: () => {
      nota(360, 150, 0.1, "sine", 0.6);
      for (let i = 0; i < 4; i++) nota(240 - i * 22, 170 - i * 15, 0.05, "triangle", 0.34 - i * 0.07, 0.09 + i * 0.055);
      arp([523, 659, 784, 1047], 0.3, 0.075, "triangle", 0.2);
    },
    uno: () => {
      arp([523, 659, 784, 1047, 1319, 1568, 2093], 0.5, 0.085, "square", 0.1);
      arp([262, 330, 392, 523], 0.8, 0.17, "triangle", 0.24);
      FX.aplauso(1.8);
    },
    aplauso: d => {
      if (ctx)
        for (let i = 0; i < (d || 1.2) * 34; i++)
          soplo(0.03, 1200 + Math.random() * 1500, 900, 0.34 + Math.random() * 0.3, "bandpass", 0.15 + Math.random() * (d || 1.2));
    },
    turno: () => {
      nota(660, 660, 0.12, "triangle", 0.26);
      nota(990, 990, 0.2, "triangle", 0.26, 0.11);
    },
    tic: () => nota(1200, 1200, 0.03, "square", 0.1),
    clic: () => nota(620, 760, 0.05, "triangle", 0.2),
    fin: () => arp([523, 523, 523, 698, 880, 1047], 0.42, 0.12, "triangle", 0.26),
    pena: () => arp([440, 392, 330], 0.3, 0.14, "triangle", 0.18)
  };

  /* ---------- la música ----------
     Cada mundo tiene su canción de 16 compases con forma A-A-B-A: una frase
     que se recuerda (A), otra que contrasta (B) y la vuelta a la primera.
     Las notas son GRADOS de la escala, no frecuencias: 0 es la nota base,
     7 la misma una octava más arriba. En las melodías cada pedacito es una
     corchea: un número toca, «.» deja sonando la anterior y «_» es silencio.
     Los acordes también son grados: 0 = el que nace en la nota base.
     Tambores: b bombo, c caja, h platillo, t tambor grave, «-» nada. */
  const MAYOR = [0, 2, 4, 5, 7, 9, 11],
    MENOR = [0, 2, 3, 5, 7, 8, 10],
    ARMONICA = [0, 2, 3, 5, 7, 8, 11],
    FRIGIA = [0, 1, 3, 5, 7, 8, 10],
    LIDIA = [0, 2, 4, 6, 7, 9, 11];
  const MUS = {
    menu: {
      bpm: 104,
      base: 261.6,
      esc: MAYOR,
      onda: "triangle",
      vol: 0.2,
      tam: "bhchbhch",
      A: "4 . 2 4 7 . 4 .|5 . 4 2 5 . . _|3 . 5 7 9 . 7 5|6 . 4 6 8 . . _",
      acA: [0, 5, 3, 4],
      B: "7 . . 5 3 . 5 .|7 . . 4 2 . 4 .|8 . 7 5 3 . 5 7|6 . 6 8 11 . . _",
      acB: [3, 0, 1, 4]
    },
    jardin: {
      bpm: 108,
      base: 293.7,
      esc: MAYOR,
      onda: "triangle",
      vol: 0.2,
      tam: "bhhhchhh",
      A: "0 2 4 . 5 4 2 .|3 . 5 7 5 . 3 .|2 4 7 . 8 7 4 .|6 . 8 6 4 . . _",
      acA: [0, 3, 0, 4],
      B: "9 . 7 5 7 . 9 .|10 . 7 5 3 . . _|9 . 7 4 7 . 9 .|8 . 6 4 6 . 8 .",
      acB: [5, 3, 0, 4]
    },
    pirata: {
      bpm: 126,
      base: 220,
      esc: MENOR,
      onda: "square",
      vol: 0.06,
      tam: "bhhchh",
      A: "0 . 2 4 . 4|3 . 1 -1 . 1|2 . 0 -2 0 2|1 . 1 4 . _",
      acA: [0, 6, 5, 4],
      B: "6 . 4 2 4 6|8 . 6 3 . 6|7 . 4 2 4 7|6 . 4 1 . _",
      acB: [2, 6, 0, 4],
      C: "5 . 7 9 . 7|6 . 8 10 . 8|9 . 7 4 . 2|1 . 4 6 . _",
      acC: [5, 6, 0, 4]
    },
    volcan: {
      bpm: 96,
      base: 196,
      esc: FRIGIA,
      onda: "sawtooth",
      vol: 0.055,
      tam: "t-tbt-tc",
      A: "0 . _ 0 2 . 0 _|0 . _ 4 3 . 2 _|1 . _ 1 3 . 5 .|4 . 2 . 0 . . _",
      acA: [0, 0, 1, 0],
      B: "5 . 7 . 9 . 7 5|6 . 8 . 10 . 8 6|7 . . 4 2 . 4 .|0 . 2 . 4 . . _",
      acB: [5, 6, 0, 0]
    },
    nieve: {
      bpm: 100,
      base: 349.2,
      esc: MAYOR,
      onda: "sine",
      vol: 0.2,
      tam: "b-h-h-",
      A: "4 . 7 . 9 .|9 . 7 . 5 .|7 . 5 . 3 .|4 . 6 . . _",
      acA: [0, 5, 3, 4],
      B: "10 . 9 . 7 .|9 . 6 . 4 .|8 . 7 . 5 .|6 . 4 . 8 .",
      acB: [3, 2, 1, 4]
    },
    feria: {
      bpm: 138,
      base: 246.9,
      esc: ARMONICA,
      onda: "square",
      vol: 0.055,
      tam: "b-c-c-",
      A: "4 . 5 4 3 4|7 . 4 2 . .|6 . 5 4 3 1|6 . 4 1 . _",
      acA: [0, 0, 4, 4],
      B: "7 . 5 3 5 7|9 . 7 4 . .|8 . 6 4 6 8|7 . 4 0 . _",
      acB: [3, 0, 4, 0],
      C: "5 . 7 9 . 7|10 . 7 5 . 3|9 . 7 4 . 2|6 . 8 6 4 .",
      acC: [5, 3, 0, 4]
    },
    espacio: {
      bpm: 84,
      base: 220,
      esc: LIDIA,
      onda: "sine",
      vol: 0.2,
      tam: "b--h--c-",
      A: "4 . . . 7 . 6 .|8 . . . 5 . . _|9 . . . 7 . 6 .|5 . . . 3 . . _",
      acA: [0, 1, 0, 1],
      B: "7 . . 9 11 . . .|8 . . 6 4 . . .|10 . . 8 5 . . .|8 . . . . . _ _",
      acB: [5, 4, 1, 1]
    }
  };
  /* Pasa la melodía escrita a una lista por compás: [corchea en que parte, grado, cuántas corcheas dura]. */
  const leeFrase = txt =>
    txt.split("|").map(compas => {
      const L = [];
      compas.split(" ").forEach((x, i) => {
        if (x === "." && L.length) L[L.length - 1][2]++;
        else if (x !== "." && x !== "_") L.push([i, +x, 1]);
      });
      return L;
    });
  for (const m of Object.values(MUS)) {
    if (m.C) m.fC = leeFrase(m.C);
    m.N = m.tam.length;
    m.fA = leeFrase(m.A);
    m.fB = leeFrase(m.B);
  }
  /* El colchón: una nota larga que entra y sale despacio, para que nunca quede un hueco de silencio. */
  function colchon(f, dur, vol, cuando) {
    const t = ctx.currentTime + cuando,
      o = ctx.createOscillator(),
      g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + dur * 0.25);
    g.gain.setValueAtTime(vol, t + dur * 0.8);
    g.gain.linearRampToValueAtTime(0, t + dur * 1.15);
    o.connect(g);
    g.connect(mus);
    o.start(t);
    o.stop(t + dur * 1.15 + 0.02);
  }
  const TAMBOR = {
    b: (cu, v) => nota(125, 44, 0.16, "sine", 0.5 * v, cu, mus),
    t: (cu, v) => nota(170, 82, 0.2, "sine", 0.4 * v, cu, mus),
    c: (cu, v) => {
      soplo(0.09, 1900, 1300, 0.2 * v, "bandpass", cu, mus);
      nota(230, 160, 0.06, "triangle", 0.1 * v, cu, mus);
    },
    h: (cu, v) => soplo(0.035, 6500, 6000, 0.07 * v, "highpass", cu, mus)
  };
  /* Toca una corchea de la canción. `n` es la corchea contada desde el principio y `cu` en cuántos segundos suena. */
  function corchea(m, n, d, cu) {
    const N = m.N,
      i = n % N,
      compas = Math.floor(n / N),
      c16 = compas % 16,
      vuelta = Math.floor(compas / 16) % 3,
      parte = Math.floor(c16 / 4);
    const enB = parte === 2,
      enC = !!m.C && vuelta === 1, // las dos canciones más cortas tienen una segunda frase de contraste
      k = c16 % 4,
      raizAc = (enB ? (enC ? m.acC : m.acB) : m.acA)[k],
      mitad = N === 6 ? 3 : 4;
    const hz = g => m.base * Math.pow(2, (m.esc[((g % 7) + 7) % 7] + 12 * Math.floor(g / 7)) / 12);
    const dentroDeOctava = g => (g > 4 ? g - 7 : g); // el acorde se queda en un registro cómodo
    if (i === 0) for (const g of [0, 2, 4]) colchon(hz(dentroDeOctava(raizAc) + g) / 2, d * N, 0.055, cu); // colchón
    /* bajo: la base del acorde y su quinta */
    if (i === 0) nota(hz(dentroDeOctava(raizAc)) / 4, 0, d * mitad * 0.9, "triangle", 0.5, cu, mus);
    else if (i === mitad) nota(hz(dentroDeOctava(raizAc) + 4) / 4, 0, d * (N - mitad) * 0.8, "triangle", 0.42, cu, mus);
    /* acompañamiento punteado, a contratiempo */
    if (i % 2 === 1 || (N === 6 && i % 3 === 2)) nota(hz(dentroDeOctava(raizAc) + [0, 2, 4, 2][i % 4]), 0, d * 1.4, "sine", 0.1, cu, mus);
    /* melodía: la 1.ª vuelta sola, la 2.ª con una segunda voz y la 3.ª descansa en la primera frase para que se eche de menos */
    if (!(vuelta === 2 && parte === 0))
      for (const [ini, g, largo] of (enB ? (enC ? m.fC : m.fB) : m.fA)[k])
        if (ini === i) {
          nota(hz(g), 0, d * largo * 1.05 + 0.08, m.onda, m.vol, cu, mus);
          if (vuelta === 1 || parte === 3) nota(hz(g - 2), 0, d * largo + 0.05, "sine", 0.075, cu, mus);
          if (vuelta === 2 && enB) nota(hz(g + 7), 0, 0.18, "sine", 0.05, cu, mus);
        }
    /* batería, con remate al final de cada 8 compases */
    if (compas % 8 === 7 && i >= mitad) TAMBOR[i % 2 ? "t" : "c"](cu, 0.55 + 0.1 * (i - mitad));
    else if (TAMBOR[m.tam[i]]) TAMBOR[m.tam[i]](cu, i === 0 ? 1 : 0.75);
  }
  /* ---------- lo que suena de fondo ----------
     Tres ruidos que nunca paran y solo cambian de volumen y de color: la bola
     rodando, el viento de los hoyos y el aire de cada mundo. Encima, cada
     tantos segundos, un detalle: un pájaro, una gaviota, una burbuja. */
  let pedido = "",
    cambia = 0,
    capas = null,
    mundoAct = "",
    detalle = 0;
  function capa(tipo, hz, q) {
    const s = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain();
    s.buffer = ruido;
    s.loop = true;
    f.type = tipo;
    f.frequency.value = hz;
    f.Q.value = q;
    g.gain.value = 0;
    s.connect(f);
    f.connect(g);
    g.connect(fx);
    s.start();
    return { f, g };
  }
  /* aire de cada mundo: [filtro, frecuencia, volumen, cada cuántos segundos sube y baja] */
  const AIRE = {
    jardin: ["lowpass", 420, 0.03, 9],
    pirata: ["lowpass", 620, 0.075, 7],
    volcan: ["lowpass", 110, 0.16, 5],
    nieve: ["bandpass", 640, 0.045, 8],
    feria: ["bandpass", 380, 0.03, 6],
    espacio: ["lowpass", 90, 0.11, 12]
  };
  const DETALLE = {
    jardin: () => {
      const f = 2300 + Math.random() * 1400;
      for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) nota(f, f * 1.25, 0.07, "sine", 0.045, i * 0.12);
    },
    pirata: () => {
      nota(1250, 820, 0.22, "triangle", 0.035);
      nota(1200, 760, 0.26, "triangle", 0.03, 0.28);
    },
    volcan: () => nota(90 + Math.random() * 60, 210, 0.13, "sine", 0.12),
    nieve: () => soplo(1.6, 500, 1100, 0.05, "bandpass"),
    feria: () => [1568, 1319, 1760].forEach((f, i) => nota(f, f, 0.3, "sine", 0.022, i * 0.13)),
    espacio: () => nota(880 + Math.random() * 500, 700, 0.5, "sine", 0.025)
  };
  function ambiente() {
    if (!capas) return;
    const a = AIRE[mundoAct],
      t = ctx.currentTime;
    if (!a) return capas.aire.g.gain.setTargetAtTime(0, t, 0.4);
    capas.aire.f.type = a[0];
    capas.aire.f.frequency.setTargetAtTime(a[1], t, 0.3);
    capas.aire.g.gain.setTargetAtTime(a[2] * (0.65 + 0.35 * Math.sin((t * 6.283) / a[3])), t, 0.4);
    if (t > detalle) {
      if (detalle) DETALLE[mundoAct]();
      detalle = t + 5 + Math.random() * 7;
    }
  }
  /* La llama el juego en cada cuadro: velocidad de la bola (0 si no rueda), mundo y si le sopla viento cerca. */
  function fondo(v, mundo, viento) {
    if (!ctx || ctx.state !== "running" || document.hidden) return;
    if (!capas) capas = { bola: capa("bandpass", 500, 0.8), viento: capa("bandpass", 700, 1.4), aire: capa("lowpass", 300, 0.3) };
    const t = ctx.currentTime,
      grave = mundo === "pirata" ? 0.6 : mundo === "nieve" ? 1.5 : 1; // madera más grave, hielo más agudo
    mundoAct = mundo;
    capas.bola.f.frequency.setTargetAtTime((260 + 110 * Math.min(v, 9)) * grave, t, 0.05);
    capas.bola.g.gain.setTargetAtTime(v < 0.15 ? 0 : Math.min(0.095, 0.02 + v * 0.011), t, 0.05);
    capas.viento.f.frequency.setTargetAtTime(620 + 260 * Math.sin(t * 2.1), t, 0.1);
    capas.viento.g.gain.setTargetAtTime(viento ? 0.13 : 0, t, 0.18);
  }
  /* Con la pestaña oculta no hay cuadros que llamen a fondo(): las capas se callan aquí. */
  if (document.addEventListener)
    document.addEventListener("visibilitychange", () => {
      if (!capas || !document.hidden) return;
      mundoAct = "";
      for (const c of Object.values(capas)) {
        c.g.gain.cancelScheduledValues(ctx.currentTime);
        c.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      }
    });
  /* Cada 90 ms deja agendado el próximo cuarto de segundo: así la música no tropieza aunque el juego se atrase. */
  function programa() {
    if (!ctx || ctx.state !== "running" || document.hidden) return;
    ambiente();
    /* cambio de canción: la vieja se apaga en 0,35 s y recién ahí entra la nueva */
    if (pedido !== tema && ctx.currentTime >= cambia) {
      tema = pedido;
      paso = 0;
      sig = 0;
      if (conMusica) mus.gain.setTargetAtTime(VOLMUS, ctx.currentTime, 0.12);
    }
    const m = pedido === tema && MUS[tema];
    if (!m || !conMusica) {
      sig = 0;
      return;
    }
    const d = 60 / m.bpm / 2;
    if (sig < ctx.currentTime) sig = ctx.currentTime + 0.06;
    while (sig < ctx.currentTime + 0.28) {
      corchea(m, paso, d, sig - ctx.currentTime);
      paso++;
      sig += d;
    }
  }
  raiz.MinigolfSonido = {
    abre,
    fondo,
    tema: t => {
      if (t === pedido) return;
      pedido = t;
      if (!ctx) return;
      /* se arrepintió antes del cambio (A → B → A): sigue la misma y solo hay que devolverle el volumen */
      if (t === tema) {
        if (conMusica) mus.gain.setTargetAtTime(VOLMUS, ctx.currentTime, 0.1);
        return;
      }
      cambia = ctx.currentTime + 0.4;
      mus.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    },
    suena: (n, v) => {
      if (ctx && FX[n]) FX[n](v);
    },
    musica: si => {
      if (si != null) {
        conMusica = !!si;
        try {
          localStorage.setItem("minigolf.musica", si ? "1" : "0");
        } catch (_) {
          /* sin memoria */
        }
        if (mus) {
          mus.gain.cancelScheduledValues(ctx.currentTime);
          mus.gain.setValueAtTime(si ? VOLMUS : 0, ctx.currentTime);
        }
      }
      return conMusica;
    }
  };
})(self);
