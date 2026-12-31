/* FILO: todo lo que se oye (Sonido). Se crea una sola vez y sobrevive al cambio
   de nivel; el contrato está en juegos/club/filo/CLAUDE.md y las recetas de los
   archivos, en juegos/club/filo/audio/fuente/.

   La música son tres capas que suenan siempre a la vez y en fase: `base`
   (siempre), `bateria` (al correr) y `furia` (a toda velocidad o cortando).
   Aquí solo se les mueve el volumen y el filtro. En una canción con `turno`
   (una grabación completa) `base` es su parte tranquila y se calla al correr.
   Los efectos vienen en una sola tira (efectos.mp3) que se corta al cargar. */
import TIRA from '../../../juegos/club/filo/audio/efectos.json';
import PISTOLA from '../../../juegos/club/filo/audio/pistola.json';
import MARTILLO from '../../../juegos/club/filo/audio/martillo.json';
import CANCIONES from '../../../juegos/club/filo/audio/canciones.json';
import AMBIENTES from '../../../juegos/club/filo/audio/ambientes.json';

const CAPAS = ['base', 'bateria', 'furia'];
const COLCHON = .12;                 // s de lazo repetido a cada lado del mp3
const DE_NIVEL = { techos1: 'katana-boom-bap', techos2: 'katana-galope', techos3: 'katana-aldea', techos4: 'katana-polvora' };
/* En «Sin fin» cada arma trae su canción. */
const DE_ARMA = { katana: 'katana-boom-bap', martillo: 'katana-galope', pistola: 'katana-polvora' };
const DE_METAL = new Set(['ducto', 'caja', 'clima', 'ventilador', 'metal', 'reja']);
const VOCES = 30;
const LEJOS = 26, AVISO = 3.2;       // el peligro se oye a 30 m: pierde la mitad a 26 m, no a 9
const LENTO = .68;                   // a qué velocidad suenan los efectos con el tiempo lento
const GIRO = 2 * Math.PI / 4096;
const acota = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const suave = (v, a, b) => { v = acota((v - a) / (b - a)); return v * v * (3 - 2 * v); };

export function crea({ ajustes = {}, url, contexto = null, azar = Math.random }) {
  let A = null, N = null;                        // contexto y nodos fijos
  let vol = ajustes.volumen ?? 1, volMus = ajustes.musica ?? 1, mudo = false, calidad = 'alta';
  let estado = 'carga', efectos = null, ambientes = null;
  let pistola = false, maza = false, infinito = false; const tiras = {};   // qué arma lleva en la mano; las tiras de efectos que solo bajan algunos niveles
  let guardada = null, corte = 0;                  // «Sin fin»: la canción que viene, ya decodificada, y el último apagón que sonó
  let cancion = '', pistas = null, sonando = null; // pedida; { nombre, capas }; { fuentes, ganancias }
  let calor = 0, fuego = false, ardido = 0, corriendo = 0, cubierto = 0, techo = 0, cuenta = 0;
  let lento = false, muerto = false, trueno = 0, sirena = 0;
  const vivas = new Set(), avisos = new Map(), silbo = new WeakMap(), ultimo = {};

  // ---------- carga ----------
  /* Se decodifica en un contexto sin parlante: así se puede hacer al cargar,
     antes del primer toque, y todo queda a 44 100 en cualquier equipo. */
  const Mudo = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  const deco = Mudo ? new Mudo(1, 1, 44100) : null;
  let bajando = 0;
  async function baja(nombre) { bajando++; try { return await trae(nombre); } finally { bajando--; } }
  async function trae(nombre) {
    const r = await fetch(url('audio/' + nombre + '.mp3')); if (!r.ok) throw new Error(nombre + ' ' + r.status);
    const b = await r.arrayBuffer();
    return new Promise((si, no) => { const p = deco.decodeAudioData(b, si, no); if (p && p.catch) p.catch(no); });
  }
  function corta(buf, tira = TIRA) {
    const x = buf.getChannelData(0), sr = buf.sampleRate;
    // la marca del comienzo dice cuánto atraso le puso el formato
    let k = 0; for (let i = 0; i < sr * .25; i++) if (Math.abs(x[i]) > Math.abs(x[k])) k = i;
    const corre = k / sr - .1, r = {};
    for (const [n, [t, d]] of Object.entries(tira)) {
      const i = Math.max(0, Math.round((t + corre) * sr)), b = deco.createBuffer(1, Math.max(1, Math.round(d * sr)), sr);
      b.getChannelData(0).set(x.subarray(i, i + b.length)); r[n] = b;
    }
    return r;
  }
  /* Nunca falla: si el audio no llega, se juega en silencio. */
  const calla = e => { console.warn('FILO sin sonido:', e && e.message || e); return null; };
  const listo = !deco ? Promise.resolve() : Promise.all([
    baja('efectos').then(b => { efectos = corta(b); if (A) lazos(); }).catch(calla),
    Promise.all(Object.keys(AMBIENTES).map(n => baja(n).then(b => [n, b]))).then(l => { ambientes = Object.fromEntries(l); if (A) lazos(); }).catch(calla)
  ]).then(() => {});
  /* Los sonidos de la pistola y de la maza solo los baja un nivel que las usa. */
  const pideTira = (n, T) => { if (deco) tiras[n] ||= Promise.all([listo, baja(n)]).then(([, b]) => { efectos = { ...efectos, ...corta(b, T) }; }).catch(e => { tiras[n] = null; calla(e); }); };
  /* «Sin fin»: lo que suena distinto en una zona (`audio` de su ficha, ZONAS.md). */
  let ficha = null; const lazosZ = new Set();
  const cancionDe = a => ficha?.cancion && CANCIONES[ficha.cancion] ? ficha.cancion : DE_ARMA[a];
  const capasDe = n => guardada && guardada.n === n ? guardada.p : Promise.all(CAPAS.map(c => baja(n + '-' + c)));
  /* La canción del arma que viene se baja antes, para que entre justo al cruzar el arco. */
  function anticipa(n) { if (!deco || !n || n === cancion || guardada?.n === n) return; const p = capasDe(n); p.catch(() => { if (guardada?.p === p) guardada = null; }); guardada = { n, p }; }
  function pideCancion(n) {
    if (n === cancion || !deco) return; cancion = n;
    capasDe(n).then(l => { if (guardada?.n === n) guardada = null; if (cancion !== n) return; pistas = { nombre: n, capas: l }; if (A) tocaCancion(); }).catch(e => { if (cancion === n) cancion = ''; calla(e); });
  }

  // ---------- nodos fijos ----------
  const gana = (v, a) => { const g = A.createGain(); g.gain.value = v; if (a) g.connect(a); return g; };
  const pasa = (tipo, hz, q, a) => { const f = A.createBiquadFilter(); f.type = tipo; f.frequency.value = hz; f.Q.value = q; f.connect(a); return f; };
  /* Lleva un mando a un valor. Se llama en cada cuadro: si no cambió, no se repite. */
  const lleva = (p, v, t = .08) => { if (p.meta !== undefined && Math.abs(p.meta - v) <= Math.abs(v) * .004) return; p.meta = v; p.setTargetAtTime(v, A.currentTime, t); };
  function abre() {
    if (A) return;
    const C = globalThis.AudioContext || globalThis.webkitAudioContext;
    try { A = contexto || new C({ latencyHint: 'interactive' }); } catch (e) { calla(e); return; }
    N = {};
    // techo blando: recto hasta 0,6 y de ahí se dobla; no agrega espera como un compresor
    const tope = A.createWaveShaper(), c = new Float32Array(2049);
    for (let i = 0; i < c.length; i++) { const v = i / 1024 - 1, m = Math.abs(v) * 2; c[i] = Math.sign(v) * (m < .6 ? m : .6 + .38 * Math.tanh((m - .6) / .38)); }
    tope.curve = c; tope.connect(A.destination);
    N.todo = gana(0, gana(.5, tope));            // la curva cubre hasta ±2
    N.fx = gana(1, N.todo);
    N.agacha = gana(1, N.todo);                  // la música se agacha con cada golpe
    N.mus = gana(0, N.agacha); N.musF = pasa('lowpass', 20000, .5, N.mus);
    N.amb = gana(.9, N.todo); N.ambF = pasa('lowpass', 20000, .4, N.amb);
    // calle estrecha entre torres: rebote corto y cola oscura
    const n = Math.round(A.sampleRate * 1.5), ir = A.createBuffer(2, n, A.sampleRate);
    for (let k = 0; k < 2; k++) {
      const d = ir.getChannelData(k); let y = 0;
      for (let i = 0; i < n; i++) { const t = i / A.sampleRate; y += (azar() * 2 - 1 - y) * (.62 * Math.exp(-t * 2.2) + .06); d[i] = y * Math.exp(-t * 4.6) * (t < .014 ? 0 : 1); }
      for (const [t, g] of k ? [[.047, .8], [.121, .5], [.233, .3]] : [[.031, .8], [.098, .55], [.187, .35]]) d[Math.round(t * A.sampleRate)] += g * 3;
    }
    N.sala = A.createConvolver(); N.sala.buffer = ir; N.salaG = gana(calidad === 'baja' ? 0 : .8, N.todo); N.sala.connect(N.salaG);
    // viento: ruido que sube y se aclara con la velocidad
    const r = A.createBuffer(2, A.sampleRate * 3, A.sampleRate);
    for (let k = 0; k < 2; k++) { const d = r.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = azar() * 2 - 1; }
    N.ruido = r; N.vG = gana(0, N.ambF); N.vF = pasa('bandpass', 340, .6, N.vG); N.sG = gana(0, N.ambF); N.sF = pasa('bandpass', 700, 1.1, N.sG);
    N.viento = fuente(r, N.vF, true); N.viento.connect(N.sF); N.viento.start();
    lazos();
    trueno = A.currentTime + 9 + azar() * 14; sirena = A.currentTime + 24 + azar() * 40;
    if (pistas) tocaCancion();
    ponVolumen(.4);
  }
  function fuente(b, a, lazo, rate = 1) { const s = A.createBufferSource(); s.buffer = b; s.loop = !!lazo; s.playbackRate.value = rate; s.connect(a); return s; }
  /* Los lazos corren siempre y solo se les mueve el volumen. Cada uno entra
     cuando su archivo llegó, en el orden que sea. */
  function lazos() {
    N.lazos ||= {};
    if (ambientes) for (const n in ambientes) if (!N.lazos[n]) {
      const g = gana(0, N.ambF), s = fuente(ambientes[n], g, true);
      s.loopStart = COLCHON; s.loopEnd = COLCHON + AMBIENTES[n]; s.start(0, COLCHON + azar() * AMBIENTES[n]); N.lazos[n] = g;
    }
    if (efectos) for (const n of ['roce', 'zumba', 'hondo', 'rasca', 'frota']) if (!N.lazos[n]) { const g = gana(0, N.fx), s = fuente(efectos[n], g, true); s.start(); N.lazos[n] = g; N[n] = s; }
  }
  /* `otra`: la misma canción, desde el comienzo. */
  function tocaCancion(otra) {
    if (!pistas || sonando?.nombre === pistas.nombre && !otra) return;
    const t = A.currentTime + .06, capas = otra ? sonando.s.map(s => s.buffer) : pistas.capas;
    if (sonando) { const v = sonando, c = otra ? .03 : .25; for (const g of v.g) g.gain.setTargetAtTime(0, t, c); v.s.forEach(s => s.stop(t + c * 6.4)); }
    const C = CANCIONES[pistas.nombre], s = [], g = [];
    capas.forEach((b, i) => {
      const G = gana(0, N.musF), S = fuente(b, G, true); S.loopStart = COLCHON; S.loopEnd = COLCHON + (C.capas ? C.capas[i] : C.bucle);
      S.start(t, COLCHON); s.push(S); g.push(G);
    });
    sonando = { nombre: pistas.nombre, C, s, g, t, v: [-1, -1, -1] };
    pistas = { nombre: pistas.nombre, capas: [] };   // la memoria queda solo en las fuentes
  }
  /* Los efectos con nota están en re; aquí se llevan al tono de la canción. */
  const nota = () => sonando?.C.nota || 1, metal = () => sonando?.C.metal || 1;

  // ---------- efectos ----------
  /* Dónde está un punto del mundo para quien oye: lado, fuerza y brillo. `lejos`
     = metros a los que pierde la mitad. Lo que viene de atrás llega sin agudos. */
  function sitio(de, est, lejos = 9) {
    const x = de.x - est.x, y = (de.y ?? est.y) + 1.2 - est.y - 1.6, z = de.z - est.z, d = Math.sqrt(x * x + y * y + z * z), a = est.giro * GIRO, c = Math.cos(a), s = Math.sin(a);
    const atras = d < 1 ? 0 : acota((x * s + z * c) / d);
    return { d, pan: d < .3 ? 0 : acota((x * c - z * s) / d * .85 * acota(d / 2), -1, 1), g: 1 / (1 + Math.pow(d / lejos, 1.5)), corte: 19000 / (1 + d / 16) * (1 - .82 * atras) };
  }
  /* Toca un efecto. `de` = punto del mundo {x,y,z}. Devuelve la fuente, para
     poder cortarla o moverla. */
  function toca(n, { g = 1, pan = 0, tono = 1, eco = .12, de = null, est = null, lejos = 9, cuando = 0, fijo = false, mueve = false } = {}) {
    if (!A || !efectos || !efectos[n] || vivas.size >= VOCES) return null;
    let corte = 0;
    if (de && est) {
      const q = sitio(de, est, lejos); pan = q.pan; g *= q.g; corte = q.corte; eco += acota(q.d / 60, 0, .3);
      if (g < .02) return null;
    }
    const G = gana(g), s = A.createBufferSource(); let u = G; s.buffer = efectos[n];
    if (corte && (corte < 15000 || mueve)) { s.F = pasa('lowpass', corte, .5, G); s.connect(s.F); } else s.connect(G);
    if ((pan || mueve) && A.createStereoPanner) { const p = A.createStereoPanner(); p.pan.value = acota(pan, -1, 1); G.connect(p); u = s.P = p; }
    u.connect(N.fx); if (eco > .01 && calidad !== 'baja') { const e = gana(eco, N.sala); u.connect(e); }
    s.base = fijo ? 0 : tono; s.playbackRate.value = tono * (lento && !fijo ? LENTO : 1);
    s.n = n; vivas.add(s); s.onended = () => { vivas.delete(s); u.disconnect(); for (const [i, v] of avisos) if (v === s) avisos.delete(i); }; s.start(cuando ? A.currentTime + cuando : 0);
    s.G = G; return s;
  }
  const calma = (s, t = .02) => { if (!s) return; try { s.G.gain.setTargetAtTime(0, A.currentTime, t); s.stop(A.currentTime + t * 6); } catch (_) {} };
  /* Una de varias tomas, nunca la misma dos veces seguidas. `varia` además cambia
     apenas la altura y la fuerza; `toma` no, para las que llevan nota. */
  function toma(n, cuantas, o) { let k = 1 + Math.floor(azar() * (cuantas - 1)); if (k >= (ultimo[n] || cuantas)) k++; ultimo[n] = k; return toca(n + k, o); }
  const varia = (n, cuantas, o = {}) => toma(n, cuantas, { ...o, g: (o.g ?? 1) * (.88 + azar() * .24), tono: (o.tono ?? 1) * (.95 + azar() * .1) });
  /* Tras un corte, un golpe de taiko y shamisen en la próxima corchea de la
     canción: el combate toca con la banda. Los cortes seguidos suben de nota. */
  /* Lleva la canción al tiempo `u` (de 0 a 4) del compás de una zona que late: salta
     al punto más cercano que calce, sin cambiarle la velocidad ni el tono. */
  function acompasa(u) {
    if (!A || !sonando || lento || muerto || A.currentTime < sonando.t + 1.5) return;
    const S = sonando, C = S.C, b = 60 / C.bpm, L = b * 4, t = A.currentTime + .03, pos = t - S.t, falta = (((u * b + .03 - pos) % L) + 1.5 * L) % L - L / 2;
    if (Math.abs(falta) < .06 || t < (S.salto || 0)) return;
    const va = pos + falta < 0 ? pos + falta + L : pos + falta, viejas = S.s, antes = S.g;
    S.g = antes.map((g, i) => { const G = gana(0, N.musF), v = S.v[i] < 0 ? 0 : S.v[i]; G.gain.setValueAtTime(0, t); G.gain.setTargetAtTime(v, t, .012); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .012); return G; });
    S.s = viejas.map((s, i) => { const q = fuente(s.buffer, S.g[i], true), l = C.capas ? C.capas[i] : C.bucle; q.loopStart = COLCHON; q.loopEnd = COLCHON + l; q.start(t, COLCHON + va % l); s.stop(t + .1); return q; });
    S.t = t - va; S.salto = t + 2;
  }
  const ponArma = a => { pistola = a === 'pistola'; maza = a === 'martillo'; };
  let racha = 0, ultCorte = -9;
  function remata() {
    const c = sonando?.C; if (!c || !efectos) return; const t = A.currentTime, paso = 30 / c.bpm;
    racha = t - ultCorte < 3.2 ? Math.min(3, racha + 1) : 0; ultCorte = t;
    let falta = paso - (t - sonando.t) % paso; if (falta < .05) falta += paso;
    toca('remate' + (racha + 1), { cuando: falta, tono: nota(), fijo: true, g: .9 + .1 * racha, eco: .2 });
  }
  function agacha(cuanto, largo = .1) { const p = N.agacha.gain, t = A.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(1 - cuanto, t, .006); p.setTargetAtTime(1, t + largo, .12); }

  // ---------- tiempo lento y muerte ----------
  /* La música nunca cambia de velocidad ni de tono: se apaga por fuera, como si
     se oyera bajo el agua. Frenarla como una cinta sonaba a juego de fichas. */
  function velocidad(v, t) { for (const s of vivas) if (s.base) lleva(s.playbackRate, s.base * v, t); }
  function ponLento(si) {
    if (si === lento) return; lento = si; if (muerto) return;
    velocidad(si ? LENTO : 1, si ? .12 : .05);
    lleva(N.musF.frequency, si ? 300 : 20000, si ? .1 : .07); lleva(N.ambF.frequency, si ? 380 : 20000, si ? .1 : .07);
  }
  function ponMuerto(si) {
    if (si === muerto) return; muerto = si; lento = false;
    velocidad(si ? .8 : 1, .05);
    lleva(N.musF.frequency, si ? 220 : 20000, si ? .035 : .06); lleva(N.ambF.frequency, si ? 300 : 20000, .05);
  }

  // ---------- sucesos ----------
  const enMalo = (est, i) => est.malos?.[i] || null, deEspada = (est, i) => est.malos?.[i]?.tipo === 'ronin', deFusil = (est, i) => est.malos?.[i]?.tipo === 'vigia';
  let vuelo = null, descuadre = -9, estallo = -9, volteo = -9, cambio = []; const piezas = new Map();
  /* La propia espada sale de la vaina: al partir y al volver, una sola vez aunque coincidan. */
  let sacada = -9;
  const saca = (g, cuando = 0) => { if (!A || A.currentTime - sacada < .6) return; sacada = A.currentTime; toca(pistola ? 'cierra' : maza ? 'empuna' : 'desenvaina', { cuando, g, pan: .12, eco: .15 }); };
  let contacto = null, apoyada = false, cortando = -9;   // la mano izquierda: { tipo, fuerza } (tacto.js)
  const sueltaCambio = () => { for (const v of cambio) calma(v, .02); cambio = []; };
  const S = {
    pie(est, lado) {
      const v = Math.sqrt(est.vx * est.vx + est.vz * est.vz), o = { g: .78 + .6 * acota(v / 14), pan: (lado || 0) * .13, eco: .07 };
      if (est.muro) varia('pared', 4, { ...o, pan: est.muro * .3 }); else if (DE_METAL.has(est.piso?.papel)) varia('metal', 4, o); else varia('paso', 6, o);
    },
    salto() { varia('salto', 2, { eco: .1 }); },
    saltoMuro(est) { varia('saltoMuro', 2, { eco: .2 }); calor += .1; },
    muro(est, lado) { varia('pared', 4, { g: 2.1, pan: (lado || 0) * .35, eco: .15 }); calor += .06; },
    trepa() { toca('trepa', { eco: .1 }); },
    ventila() { toca('ventila', { eco: .2 }); calor += .1; },
    cae(est, v = 5) { v = Math.abs(v); if (v < 2) return; if (v > 11) { toca('cae2', { g: acota(v / 17, .7, 1.15), eco: .2 }); agacha(.25); } else toca('cae1', { g: 1.6 * acota(v / 8.5, .45, 1), eco: .1 }); if (DE_METAL.has(est.piso?.papel)) varia('metal', 4, { g: acota(v / 9, .6, 1.4) }); },
    desliza() { toca('desliza', { eco: .1 }); },
    impulso() { ponLento(false); toca('impulso', { eco: .28, tono: .97 + azar() * .06 }); agacha(.35, .06); calor += .08; },
    lento() { ponLento(true); toca('lento', { fijo: true, eco: .12 }); },
    tajo(est, n = 0) { cortando = A.currentTime; calma(vuelo, .03); vuelo = null; if (maza) { varia('vaiven', 3, { pan: [-.2, .2][(n | 0) % 2], eco: .2 }); return; } toca('tajo' + (1 + (n | 0) % 3), { pan: [-.22, .22, 0][(n | 0) % 3], tono: .96 + azar() * .08, eco: .16 }); },
    /* n: −1 = lo mató su propia bala (lejos y con estallido), −2 = la Estocada (más grave), −3 = una bala, −4 = una explosión. */
    corta(est, i, n = 0) {
      const m = enMalo(est, i); calma(avisos.get(i)); avisos.delete(i); calma(vuelo, .015); vuelo = null;
      const d = m ? Math.hypot(m.x - est.x, m.z - est.z) : 0;
      const o = d > 5 ? { de: m, est, g: 1.5, eco: .3 } : { pan: .06, eco: .26 };
      // la bala tarda en llegar: 40 ms después el golpe se oye aparte del disparo
      if (n === -3) varia('abate', 2, { ...o, g: 1.5, lejos: LEJOS, cuando: .04 });
      else if (n === -4) {                      // el bidón ya suena por ellos: de los que tumba juntos cae uno
        if (A.currentTime - volteo > .15) varia('abate', 2, { ...o, g: .8, tono: .85, cuando: .16 });
        volteo = A.currentTime; calor += .08; return;
      }
      else if (n === -5) { varia('mazazo', 3, { ...o, eco: .35 }); agacha(.6, .12); remata(); calor += .36; return; }
      else if (n === -1) { varia('corta', 3, { ...o, g: (o.g || 1) * .75, tono: 1.05 }); varia('chispa', 3, { ...o, tono: .7 }); }
      else varia('corta', 3, n === -2 ? { ...o, tono: .74, eco: .4 } : o);
      agacha(.5, .09); remata(); calor += n === -3 ? .24 : .34;
    },
    devuelve(est, x, y, z) { toma('devuelve', 3, { de: { x, y: y - 1.2, z }, est, g: 1.15, eco: .4, tono: metal() }); agacha(.4, .07); calor += .28; },
    bloquea(est, i, x, y, z) { toca('bloquea', { de: { x, y: y - 1.2, z }, est, g: 1.15, eco: .3 }); agacha(.35); },
    avisa(est, i, tipo) {
      if (est.malos[i]?.propio && !ficha?.suena?.['avisa.' + tipo]) return;           // los de una zona avisan con lo suyo
      calma(avisos.get(i)); const m = enMalo(est, i), n = { vigia: 'avisaVigia', escudo: 'avisaEscudo', culatazo: 'avisaEscudo', mastin: 'avisaMastin', ronin: 'avisaRonin' }[tipo] || ficha?.suena?.['avisa.' + tipo] || 'avisaVigia';
      const s = toca(n, { de: m, est, g: AVISO, lejos: LEJOS, mueve: true }); if (s) { avisos.set(i, s); agacha(.35, .3); }
      // la cola de una bala devuelta no puede tapar el aviso que viene
      for (const v of vivas) if (v.n.startsWith('devuelve')) v.G.gain.setTargetAtTime(v.G.gain.value * .3, A.currentTime + .03, .06);
    },
    gatillo(est, i) { toca('gatillo', { de: enMalo(est, i), est, g: 1.5, eco: .05, lejos: LEJOS }); agacha(.4, .14); },
    despierta(est, i) { if (deEspada(est, i)) toca('desenvaina', { de: enMalo(est, i), est, g: 2.6, tono: .86, eco: .25, lejos: LEJOS }); else toca('despierta', { de: enMalo(est, i), est, g: 1.3, eco: .2 }); },
    golpea(est, i) { calma(avisos.get(i)); avisos.delete(i); if (deEspada(est, i)) toca('tajo3', { de: enMalo(est, i), est, g: 1.5, tono: .8, eco: .2 }); else toca('golpea', { de: enMalo(est, i), est, g: 1.3, eco: .15 }); },
    abre(est, i, x, y, z) { toca('abre', { de: { x, y: y - 1.2, z }, est, g: 1.3, eco: .35 }); agacha(.35); calor += .2; },
    despena(est, i) { calma(avisos.get(i)); avisos.delete(i); toca('despena', { de: enMalo(est, i), est, g: 1.5, eco: .4 }); calor += .2; },
    /* Desviada a destiempo: se salva, pero el metal suena apagado y no limpio como al devolver. */
    desvia(est, x, y, z) { varia('chispa', 3, { de: { x, y: y - 1.2, z }, est, g: 1.5, eco: .2 }); toca('bloquea', { de: { x, y: y - 1.2, z }, est, g: .5, tono: 1.15 }); agacha(.2, .06); calor += .08; },
    // --- el rival con espada ---
    /* Parte su tajo: el silbido dice «ahora», así que calla el aviso y agacha la música. */
    arremete(est, i) { calma(avisos.get(i), .01); avisos.delete(i); toca('arremete', { de: enMalo(est, i), est, g: 2, eco: .08, lejos: LEJOS }); agacha(.45, .12); },
    /* Las espadas se encuentran. quedan = 0: quedó abierto, suena entero y la banda responde. */
    cruza(est, i, x, y, z, quedan = 0) {
      calma(avisos.get(i)); avisos.delete(i); const abierto = !quedan;
      const o = { de: { x, y: y - 1.2, z }, est, g: abierto ? 1.5 : 1.15, eco: abierto ? .5 : .25 };
      if (deFusil(est, i)) varia('fusil', 2, o); else toma('cruza', 3, { ...o, tono: metal() * (abierto ? 1 : 1.06) });
      agacha(abierto ? .6 : .45, abierto ? .16 : .08); if (abierto) remata(); calor += .3;
    },
    para(est, i, x, y, z) { varia(deFusil(est, i) ? 'fusil' : 'para', 2, { de: { x, y: y - 1.2, z }, est, g: deFusil(est, i) ? .75 : 1.2, eco: .15 }); agacha(.2, .05); calor += .06; },
    // --- el cuerpo ---
    rompe(est, i, como, x, y, z) {
      calma(avisos.get(i)); avisos.delete(i); const bolos = como === 'bolos' || como === 'onda', de = { x, y: y - 1.2, z };
      if (como === 'mazazo') varia('mazazo', 3, { de, est, g: .9, tono: 1.12, eco: .25 }); else varia('rompe', 3, { de, est, g: bolos ? .8 : 1.35, tono: { pisoton: .85, barrida: 1.08, bolos: 1.15 }[como] || 1, eco: .2 }); if (como === 'barrida') toca('cae1', { g: .7 });
      agacha(bolos ? .25 : .45, .09); calor += bolos ? .12 : .25;
    },
    vuela() { calma(vuelo); vuelo = toca('vuela', { g: 1.1, eco: .1 }); },
    /* Pueden ser tres a la vez: suena uno. */
    descoloca(est, i) { if (A.currentTime - descuadre < .12) return; descuadre = A.currentTime; toca('descoloca', { de: enMalo(est, i), est, g: 1.9, cuando: .08, lejos: 14, eco: .15 }); },
    // --- la maza ---
    mazo() { agacha(.12, .05); },                 // el vaivén ya viene sonando desde el tajo
    picada() { calma(vuelo); vuelo = toca('picada', { g: 1.1, eco: .1 }); },
    martillazo(est, x, y, z, R = 4) { calma(vuelo, .01); vuelo = null; varia('martillazo', 2, { g: acota(.75 + R * .06, .8, 1.15), eco: .4 }); agacha(.7, .2); calor += .15; },
    terremoto() { toca('grieta', { eco: .45 }); agacha(.8, .5); calor += .3; },
    grieta() {},                                  // ya se oyó correr
    // --- «Sin fin» ---
    arma(est, a) { ponArma(a); toca('arco', { eco: .3, g: 1.1 }); sacada = -9; saca(1, .1); pideCancion(cancionDe(a)); },
    brasa() { toca('brasa', { eco: .3, tono: nota() }); },
    vida() { toca('vida', { eco: .45, tono: nota() }); agacha(.6, .6); },
    tramo(est) { corte = 0; const g = est.inf, q = g.armas[Math.floor((g.n + 2) / 3)]; if (q) anticipa(cancionDe(q)); },
    zona(est) { ponMuerto(false); ponLento(false); corte = 0; toca('fin', { eco: .5, fijo: true, tono: nota(), g: .8 }); pideCancion(cancionDe(est.arma)); },
    tapa(est, i, como) { toca('bloquea', { de: enMalo(est, i), est, g: .9, tono: 1.1, eco: .2 }); agacha(.2, .06); },   // un rival de zona paró el golpe
    llega() {}, va() {},                          // los rivales que entran y salen de lejos no suenan
    // --- la pistola ---
    tiro(est, n, quedan) { sueltaCambio(); varia('tiro', 4, { g: .8, pan: .06, eco: .26 }); if (quedan === 0) toca('carro', { cuando: .045, g: 1.3, pan: .1 }); agacha(.35, .05); calor += .03; },
    seco() { toca('seco', { g: 1.4, pan: .1, eco: .06 }); },
    /* Disparar o empezar otra recarga corta la que iba: si no, el carro suena después del tiro. */
    recarga(est, s = .9) {
      sueltaCambio(); const o = { g: 1.8, pan: .1, eco: .06 };
      cambio = [toca('sacaCargador', o), toca('meteCargador', { ...o, cuando: s * .45 }), toca('cierra', { ...o, cuando: Math.max(0, s * .9 - .06) })];
    },
    lista() { toca('pasa', { g: 1.2, pan: .1 }); },
    rebota(est, i, x, y, z) { varia('rebota', 2, { de: { x, y: y - 1.2, z }, est, g: 1.3, eco: .3, lejos: 14 }); },
    choca(est, x, y, z) { toca('choca', { de: { x, y: y - 1.2, z }, est, g: 1.4, eco: .35, lejos: 14 }); agacha(.3, .06); calor += .15; },
    pega(est, x, y, z) { varia('pega', 2, { de: { x, y: y - 1.2, z }, est, g: 1.1, eco: .2 }); },
    blanco(est, k, x, y, z) { toca('blanco', { de: { x, y: y - 1.2, z }, est, g: 1.7, cuando: .03, eco: .3, lejos: LEJOS, tono: nota() }); agacha(.4, .12); calor += .1; },
    mueve(est, p, s = 2, tipo = 'cortina') {
      calma(piezas.get(p)); const v = toca({ cortina: 'cortina', letrero: 'cede', carga: 'suelta' }[tipo] || 'cortina', { g: 1.1, eco: .3 }); if (!v) return;
      piezas.set(p, v); try { v.stop(A.currentTime + s / (lento ? LENTO : 1) + .4); } catch (_) {}
    },
    encaja(est, p, x, y, z, tipo = 'cortina') {
      calma(piezas.get(p), .03); piezas.delete(p); const n = { cortina: 'topeCortina', letrero: 'topeLetrero', carga: 'topeCarga' }[tipo] || 'topeCortina';
      toca(n, { de: { x, y: y - 1.2, z }, est, g: 1.4, eco: tipo === 'cortina' ? .25 : .5, lejos: 40 }); agacha(tipo === 'carga' ? .7 : .4, tipo === 'carga' ? .3 : .12);
    },
    /* Dos bidones casi juntos no suman el doble: el segundo suena detrás del primero. */
    explota(est, x, y, z) { const otra = A.currentTime - estallo < .5; estallo = A.currentTime; toca('explota', { de: { x, y: y - 1.2, z }, est, g: otra ? .75 : 1.35, tono: otra ? 1.1 : 1, eco: .4, lejos: 40 }); agacha(.7, .3); calor += .2; },
    giro() { if (!pistola && !maza) toca('giro', { pan: .2, eco: .12 }); },
    desenvaina() { saca(.8); },
    salta(est, i) { calma(avisos.get(i)); avisos.delete(i); toca('saltaMastin', { de: enMalo(est, i), est, g: 1.4, eco: .15 }); },
    dispara(est, i) { avisos.delete(i); varia('dispara', 2, { de: enMalo(est, i), est, g: 1.5, eco: .3, lejos: LEJOS }); },
    chispa(est, x, y, z) { varia('chispa', 3, { de: { x, y: y - 1.2, z }, est, g: 1.1, eco: .25 }); },
    cargado() { toca('cargado', { eco: .3, tono: nota() }); },
    poder(est, cual) { if (cual === 'terremoto') toca('picada', { g: 1.2, tono: .8, eco: .2 }); else if (cual === 'rafaga') toca('rafaga', { eco: .3, tono: nota() }); else toca('poder', { eco: .4, tono: metal() }); agacha(.7, .22); calor += .4; },
    muere(est, causa) { for (const s of avisos.values()) calma(s); avisos.clear(); for (const s of [...vivas]) calma(s, .03); toca(causa === 'caida' ? 'muereCaida' : 'muere', { fijo: true, eco: .3, g: 1.5 }); if (causa === 'ronin') toca('tajo1', { fijo: true, tono: .75, g: 1.2 }); ponMuerto(true); },
    revive() { ponMuerto(false); ponLento(false); toca('revive', { fijo: true, eco: .15 }); saca(.5, .12); },
    punto() { toca('punto', { eco: .35, tono: nota() }); },
    fin() { ponLento(false); toca('fin', { eco: .5, fijo: true, tono: nota() }); agacha(.85, 1.4); }
  };

  // ---------- volumen ----------
  const activa = () => estado !== 'carga';
  function ponVolumen(t = .05) { if (!A) return; lleva(N.todo.gain, mudo ? 0 : .85 * Math.pow(acota(vol), 1.5), t); lleva(N.mus.gain, .72 * Math.pow(acota(volMus), 1.5), t); }
  function capa(i, v, t) { if (!sonando || Math.abs(sonando.v[i] - v) < .01) return; sonando.v[i] = v; lleva(sonando.g[i].gain, v, t); }

  /* En el menú basta un toque en cualquier parte para que empiece a llover. */
  const doc = globalThis.document;
  const sigue = () => { if (A && A.state !== 'running' && A.state !== 'closed' && !contexto && !doc?.hidden) A.resume?.().catch(() => {}); };
  const toque = () => { if (!contexto) { abre(); sigue(); } };
  if (doc && !contexto) {
    for (const e of ['pointerdown', 'keydown', 'touchend']) doc.addEventListener(e, toque, { capture: true, passive: true });
    doc.addEventListener('visibilitychange', () => { if (!A) return; if (doc.hidden) A.suspend?.().catch(() => {}); else sigue(); });
  }

  return {
    listo,
    /* Falta bajar algo (el video con sonido se detiene a esperarlo). */
    bajando: () => bajando > 0,
    despierta() { abre(); sigue(); },
    nivel(trazado) {
      infinito = !!trazado.tramos; ponArma(trazado.arma || 'katana'); if (pistola || infinito) pideTira('pistola', PISTOLA); if (maza || infinito) pideTira('martillo', MARTILLO); guardada = null;
      pideCancion(CANCIONES[trazado.cancion] ? trazado.cancion : infinito ? DE_ARMA[trazado.arma || 'katana'] : DE_NIVEL[trazado.id] || DE_NIVEL.techos1);
    },
    cambia(e) {
      const antes = estado; estado = e; if (!A) return;
      if (e === 'juega' && (antes === 'portada' || antes === 'fin') && sonando) tocaCancion(true);   // la carrera parte con la canción
      if (e === 'juega' && antes !== 'pausa') saca(.8);
      if (e !== 'juega') { ponLento(false); ponMuerto(false); for (const s of avisos.values()) calma(s); avisos.clear(); }
      lleva(N.musF.frequency, e === 'pausa' ? 480 : e === 'portada' || e === 'carga' ? 1500 : 20000, .15);
    },
    reinicia(est) {
      corte = 0; if (infinito && est?.arma) { ponArma(est.arma); pideCancion(cancionDe(est.arma)); }
      calor = 0; ardido = 0; corriendo = 0; if (!A) return;
      for (const s of [...vivas]) calma(s, .015); avisos.clear(); piezas.clear(); cambio = []; vuelo = null; ponMuerto(false); ponLento(false);
      if (estado === 'juega') { toca('revive', { fijo: true, eco: .15 }); saca(.5, .12); }
    },
    /* La zona que empieza (o la que viene, con `solo`: nada más baja lo suyo). */
    zona(z, solo) { const a = z?.audio || null; if (a?.efectos) pideTira(a.archivo, a.efectos); if (solo) return; if (ficha) for (const n of lazosZ) if (N?.lazos[n]) lleva(N.lazos[n].gain, 0, .3); ficha = a; },
    /* Para los módulos de zona: un efecto suelto (mismas opciones que `toca`) y
       un lazo de su tira, al que solo se le mueve el volumen y la velocidad. */
    efecto(n, o) { return A ? toca(n, o) : null; }, calma, acompasa,
    lazo(n, v, rate = 1, t = .06) { if (!A || !efectos?.[n]) return; if (!N.lazos[n]) { if (v <= 0) return; const g = gana(0, N.fx), s = fuente(efectos[n], g, true); s.start(); N.lazos[n] = g; N[n] = s; lazosZ.add(n); } lleva(N.lazos[n].gain, estado === 'juega' ? v : 0, t); lleva(N[n].playbackRate, rate * (lento ? .5 : 1), t); },
    evento(ev, est) {
      if (!A) return; const m = ficha?.suena && est.malos?.[ev[1]], q = m && ev[0] !== 'avisa' && ficha.suena[ev[0] + '.' + m.tipo];       // un rival de zona que dispara o golpea con lo suyo: [efecto, cuántos hay, volumen]
      if (q) { calma(avisos.get(ev[1])); avisos.delete(ev[1]); varia(q[0], q[1], { de: m, est, g: q[2], eco: .3, lejos: LEJOS }); agacha(.4, .1); return; }
      if (S[ev[0]]) S[ev[0]](est, ev[1], ev[2], ev[3], ev[4], ev[5], ev[6]);
    },
    /* Un sonido del menú: 'pasa', 'elige', 'medalla'. */
    toca(n) { if (A) toca(n, { fijo: true, eco: .1, tono: nota() }); },
    cuadro(est, dt) {
      if (!A || !est) return;
      const t = A.currentTime, juega = estado === 'juega', vx = est.vx || 0, vz = est.vz || 0, vy = est.vy || 0;
      const v = juega && !est.muerto ? Math.sqrt(vx * vx + vz * vz) : 0, cae = juega && vy < -6 ? -vy - 6 : 0;
      // música: la batería entra al correr y la furia se gana
      if (juega) {
        corriendo = v > 4 ? Math.min(1, corriendo + dt * 5) : Math.max(0, corriendo - dt * .4);
        calor = acota(calor + dt * (v > 11 ? .12 * acota((v - 10) / 6) : 0) - dt * (v > 6 ? .31 : .36) * (1 + ardido / 8), 0, 1.1);
      } else { corriendo = 0; calor = 0; }
      // entra y sale con holgura: la música respira con el combate en vez de titilar
      fuego = juega && (fuego ? calor > .28 : calor > .5 && ardido < .8);
      // encadenando muertes no se apagaría nunca: cuanto más dura, antes se cansa y más tarda en volver
      ardido = fuego ? Math.min(12, ardido + dt) : Math.max(0, ardido - dt * 2);
      if (juega && est.lento !== undefined && !est.lento && lento) ponLento(false);
      const q = estado === 'pausa' ? .5 : estado === 'fin' ? .8 : estado === 'portada' ? .75 : activa() ? 1 : .4;
      const b = juega ? suave(corriendo, .1, .6) : 0, f = fuego ? 1 : 0, turno = sonando?.C.turno;
      capa(0, turno ? q * Math.sqrt(1 - b * b) : q, turno && juega ? .09 : .2); capa(1, turno ? b * (.66 + .34 * f) : b, juega ? (f || b < 1 ? .09 : .4) : .3); capa(2, f, f ? .12 : .5);
      // el aviso sigue a quien ataca aunque una gire o se acerque
      for (const [i, s] of avisos) { const m = enMalo(est, i); if (!m || !s.F) continue; const q = sitio(m, est, LEJOS); lleva(s.G.gain, AVISO * q.g, .04); lleva(s.F.frequency, q.corte, .04); if (s.P) lleva(s.P.pan, q.pan, .04); }
      // viento
      const w = Math.min(1.3, v / 15), k = lento ? .5 : 1;
      lleva(N.vG.gain, (.035 + .3 * w * w + .02 * Math.min(12, cae)) * k, .09); lleva(N.vF.frequency, 260 + 520 * w + 40 * cae, .1);
      lleva(N.sG.gain, (.09 * w * w * w + .008 * Math.min(12, cae)) * k, .1); lleva(N.sF.frequency, 600 + 700 * w, .12);
      // lluvia, y techo encima
      if (!(cuenta++ % 10) && est.cajas) { techo = 0; for (const b of est.cajas) if (b[1] > est.y + 1.7 && b[1] < est.y + 16 && est.x > b[0] && est.x < b[3] && est.z > b[2] && est.z < b[5]) { techo = 1; break; } }
      cubierto += (techo - cubierto) * Math.min(1, dt * 7);
      lleva(N.amb.gain, juega ? .5 : estado === 'pausa' ? .4 : .9, .3);
      const L = N.lazos;
      {
        if (L.lluvia) lleva(L.lluvia.gain, .34 * (1 - .62 * cubierto) * (ficha?.lluvia ?? 1)); if (L.techo) lleva(L.techo.gain, .21 * cubierto * (ficha?.lluvia ?? 1)); if (L.ciudad) lleva(L.ciudad.gain, .75 * (ficha?.calle ?? 1));
        if (L.hondo) lleva(L.hondo.gain, lento ? .55 : 0, lento ? .16 : .06);
        if (L.roce) { const d = juega && est.desl && est.suelo !== false && !est.muerto; lleva(L.roce.gain, d ? .24 + .34 * acota(v / 16) : 0, d ? .03 : .05); lleva(N.roce.playbackRate, (.7 + .4 * acota(v / 16)) * (lento ? .5 : 1)); }
        // la punta de la espada: en el piso al deslizarse, y en el muro de la derecha (no mientras corta)
        if (L.rasca) { const p = juega && !pistola && !est.muerto, d = p && est.desl && est.suelo !== false, m = p && est.muro > 0 && t - cortando > .35; lleva(L.rasca.gain, d ? .1 + .16 * acota(v / 16) : m ? .11 + .2 * acota(v / 16) : 0, d || m ? .06 : .04); lleva(N.rasca.playbackRate, (.8 + .3 * acota(v / 16)) * (lento ? .5 : 1)); }
        // la mano: una palmada blanda cada vez que se planta, y el guante que resbala mientras apoya
        const c = juega && !est.muerto ? contacto?.() : null, f = c?.tipo ? c.fuerza : 0;
        if (f > .5 && !apoyada) { apoyada = true; const o = { g: { borde: 2, frente: 1.6, piso: 1 }[c.tipo] || 1.3, pan: c.tipo === 'borde' || c.tipo === 'frente' ? -.1 : -.35, eco: .08, tono: .94 + azar() * .12 }; varia('palma', 2, o); } else if (f < .25) apoyada = false;
        if (L.frota) { const g = { muro: .7, pared: .6, piso: .3 }[c?.tipo] || 0; lleva(L.frota.gain, g * f * acota(v / 10), .03); lleva(N.frota.playbackRate, (.75 + .4 * acota(v / 16)) * (lento ? .5 : 1)); }
        if (L.zumba) { const m = juega && est.muro && !est.muerto; lleva(L.zumba.gain, m ? .45 : 0, m ? .03 : .06); lleva(N.zumba.playbackRate, lento ? .5 : .94 + .1 * acota(v / 17)); }
      }
      // balas que pasan rozando
      if (juega && est.balas) for (const b of est.balas) {
        if (b.mia) continue; const x = b.x - est.x, y = b.y - est.y - 1.3, z = b.z - est.z, c = -(x * b.vx + y * b.vy + z * b.vz) / (b.vx * b.vx + b.vy * b.vy + b.vz * b.vz || 1);
        if (c < 0 || c > .17 || t - (silbo.get(b) ?? -9) < .7) continue;
        const p = { x: b.x + b.vx * c, y: b.y + b.vy * c - 1.2, z: b.z + b.vz * c }, d = Math.hypot(p.x - est.x, p.z - est.z);
        if (d < 2.6) { silbo.set(b, t); toca('bala', { de: p, est, g: 1.1, tono: .92 + azar() * .16 }); }
      }
      // el Apagón: las cuadras se van cortando detrás, más seguido y más cerca mientras te alcanza
      if (juega && est.inf && est.inf.n > 0 && !est.muerto) {
        const d = est.inf.sombra - est.z; if (d < 34 && t - corte > .34 + d * .03) { corte = t; varia('apaga', 2, { de: { x: est.x + (azar() - .5) * 8, y: est.y, z: est.inf.sombra }, est, g: 1.5, eco: .35, lejos: 16 }); }
      }
      // la tormenta y la ciudad, a su aire
      if (t > trueno) { trueno = t + 22 + azar() * 38; toca(azar() < .6 ? 'trueno1' : 'trueno2', { g: .7 + azar() * .4, pan: azar() * 1.2 - .6, tono: .85 + azar() * .25, eco: .35 }); }
      if (t > sirena) { sirena = t + 45 + azar() * 60; toca('sirena', { g: .55, pan: azar() * 1.6 - .8, tono: .92 + azar() * .16, eco: .3 }); }
    },
    /* De dónde leer qué toca la mano izquierda. */
    mano(f) { contacto = f; },
    ajusta(a) { vol = a.volumen ?? vol; volMus = a.musica ?? volMus; ponVolumen(); },
    volumen(v) { vol = v; ponVolumen(); },
    silencio(b) { mudo = !!b; ponVolumen(); },
    calidad(c) { calidad = c; if (A) lleva(N.salaG.gain, c === 'baja' ? 0 : .8); },
    /* Para pruebas y ajustes. */
    sucesos: () => Object.keys(S),
    mira: () => ({ estado, calor, corriendo, lento, muerto, cubierto, voces: vivas.size, cancion: sonando?.nombre || '', fase: sonando ? (A.currentTime - sonando.t) * sonando.C.bpm / 60 % 4 : null, capas: sonando?.v, lazos: Object.fromEntries(Object.entries(N?.lazos || {}).map(([n, g]) => [n, g.gain.value])), contexto: A?.state })
  };
}
