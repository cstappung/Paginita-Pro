import { finRuleta } from './gloria.mjs';
import { obertura, tempoPortada } from './obertura.mjs';
let portada = false;
const tempo = () => (portada ? tempoPortada : tempos[mapa]);
import { compas, frecuencia, interpretar, tempos, tonica } from './partituras.mjs';
import { efectosDeJuego } from './timbres.mjs';

// El control maestro del Club recibe una única mezcla estéreo.
let ctx,
  salida,
  musical,
  efectos,
  fondo,
  eco,
  ruido,
  reloj,
  relojActivo = false;
let desde = 0,
  mapa = 0,
  pulso = 0,
  proximo = 0,
  intensidad = 0,
  barra,
  restante = 0,
  compresor;
const volumen = [0.75, 0.82],
  limites = new Map(),
  ondas = new Map(),
  bateria = new Map();
const activos = new Map();
const cerca = (x, a, b) => Math.min(b, Math.max(a, x));
const ganancia = (valor = 1) => {
  const n = ctx.createGain();
  n.gain.value = valor;
  return n;
};
function ajustar(n, valor, d = 0.012) {
  const t = ctx.currentTime;
  n.gain.cancelScheduledValues(t);
  n.gain.setTargetAtTime(valor, t, d);
}
export function mezclar(i, n) {
  volumen[i] = Number.isFinite(n) ? cerca(n, 0, 1) : 0;
  if (ctx) ajustar(i ? efectos : musical, volumen[i]);
}
const espectros = {
  koto: [1, 0.48, 0.25, 0.07, 0.15, 0.022, 0.043],
  cuerda: [1, 0.24, 0.36, 0.115, 0.095, 0.04, 0.04],
  flauta: [1, 0.15, 0.065, 0.026, 0.034],
  pulso: [1, 0.31, 0.13, 0.22, 0.088, 0.055, 0.06, 0.045],
  cristal: [1, 0.09, 0.024, 0.17, 0.025, 0.02],
  madera: [1, 0.03, 0.25, 0.03, 0.045],
  cuerdas: [1, 0.31, 0.29, 0.045, 0.051],
  bajo: [1, 0.61, 0.32, 0.12, 0.055],
};
function timbre(tipo) {
  if (!ondas.has(tipo)) {
    const im = new Float32Array([0, ...espectros[tipo]]);
    ondas.set(tipo, ctx.createPeriodicWave(new Float32Array(im.length), im));
  }
  return ondas.get(tipo);
}
function preparar() {
  const Base = window.AudioContext || window.webkitAudioContext;
  if (!Base) return false;
  try {
    ctx = new Base({ latencyHint: 'interactive' });
  } catch {
    return false;
  }
  salida = ganancia();
  musical = ganancia(volumen[0]);
  efectos = ganancia(volumen[1]);
  fondo = ganancia();
  fondo.connect(musical);
  compresor = ctx.createDynamicsCompressor();
  compresor.threshold.value = -12;
  compresor.knee.value = 9;
  compresor.ratio.value = 7;
  compresor.attack.value = 0.003;
  compresor.release.value = 0.145;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'highpass';
  filtro.frequency.value = 34;
  filtro.Q.value = 0.63;
  musical.connect(filtro);
  efectos.connect(filtro);
  filtro.connect(compresor).connect(salida).connect(ctx.destination);
  let semilla = 31337;
  ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const x = ruido.getChannelData(0);
  for (let i = 0; i < x.length; i++) {
    semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0;
    x[i] = semilla / 2147483648 - 1;
  }
  return true;
}
function despertar() {
  if (!ctx && !preparar()) return false;
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {});
  return true;
}
function crearEco() {
  eco?.disconnect();
  eco = ctx.createDelay(0.6);
  eco.delayTime.value = 45 / tempo();
  const filtro = ctx.createBiquadFilter();
  filtro.frequency.value = 2850;
  eco.connect(filtro).connect(ganancia(0.175)).connect(fondo);
}
function limpiar(todo) {
  if (!ctx) return;
  for (const [s, mus] of activos) {
    if (!todo && !mus) continue;
    s.stop(ctx.currentTime + 0.035);
    activos.delete(s);
  }
  eco?.disconnect();
}
export function menuMusical() {
  if (document.hidden) return;
  if (!portada) iniciar(0, true);
  else reactivar();
}
export function iniciar(m = 0, menu = false) {
  if (!despertar()) return;
  detener(true);
  portada = menu;
  limites.clear();
  mapa = m;
  desde = 0;
  pulso = 0;
  restante = 0;
  barra = null;
  intensidad = 0;
  reactivar();
}
export function recuperarSalida() {
  if (ctx && despertar()) ajustar(salida, 1);
}
export function reactivar() {
  if (!despertar()) return;
  ajustar(salida, 1);
  if (relojActivo) return;
  crearEco();
  ajustar(fondo, portada ? 0.8 : [1, 0.85, 0.95][mapa]);
  proximo = ctx.currentTime + 0.016 + restante;
  relojActivo = true;
  reloj = setInterval(programar, 28);
  programar();
}
export function detener(todo = false) {
  if (!ctx) return;
  if (relojActivo) {
    clearInterval(reloj);
    relojActivo = false;
    const paso = 15 / tempo();
    // El programador ha avanzado hasta dos notas aún no oídas.
    while (pulso > 0 && proximo - paso > ctx.currentTime) {
      pulso--;
      proximo -= paso;
    }
    restante = cerca(proximo - ctx.currentTime, 0, paso);
  }
  ajustar(fondo, 0, 0.007);
  if (todo) ajustar(salida, 0, 0.007);
  limpiar(todo);
}
function posicion(nodo, pan) {
  if (!pan || !ctx.createStereoPanner) return nodo;
  const p = ctx.createStereoPanner();
  p.pan.value = cerca(pan, -0.86, 0.86);
  nodo.connect(p);
  return p;
}
function conectar(s, nodo, canal, t, d, v, ataque, pan, repite, sosten = 0) {
  const g = ganancia(0);
  const a = g.gain;
  a.setValueAtTime(0, t);
  a.linearRampToValueAtTime(v, t + Math.min(d * 0.4, ataque));
  if (sosten > 0) a.exponentialRampToValueAtTime(v * sosten, t + d * 0.72);
  a.exponentialRampToValueAtTime(0.00008, t + d);
  a.linearRampToValueAtTime(0, t + d + 0.004);
  nodo.connect(g);
  const out = posicion(g, pan);
  out.connect(canal);
  if (repite) out.connect(eco);
  activos.set(s, canal === fondo);
  s.onended = () => activos.delete(s);
  s.start(t);
  s.stop(t + d + 0.006);
}
function voz(hz, d, v, tipo, t, fin, canal, pan = 0, repite = false, ataque = 0.005, sosten = 0) {
  const o = ctx.createOscillator();
  if (espectros[tipo]) o.setPeriodicWave(timbre(tipo));
  else o.type = tipo;
  o.frequency.setValueAtTime(hz, t);
  if (fin !== hz) o.frequency.exponentialRampToValueAtTime(fin, t + d);
  conectar(o, o, canal, t, d, v, ataque, pan, repite, sosten);
}
function soplo(t, d, hz, fin, v, pan = 0) {
  const s = ctx.createBufferSource(),
    f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 0.87;
  f.frequency.setValueAtTime(hz, t);
  f.frequency.exponentialRampToValueAtTime(fin, t + d);
  s.buffer = ruido;
  s.connect(f);
  conectar(s, f, efectos, t, d, v, 0.006, pan, false, 0.105);
}
// Muestras cortas sintetizadas una sola vez y reutilizadas por cada golpe.
function muestra(tipo) {
  if (bateria.has(tipo)) return bateria.get(tipo);
  const d = {
    bombo: 0.31,
    caja: 0.24,
    aro: 0.17,
    metal: 0.063,
    abierto: 0.24,
    grave: 0.36,
    tambor: 0.24,
    aire: 0.85,
  }[tipo];
  const sr = ctx.sampleRate,
    b = ctx.createBuffer(1, Math.ceil(sr * d), sr);
  const a = b.getChannelData(0),
    x = ruido.getChannelData(0);
  const tau = Math.PI * 2;
  let bajo = 0,
    medio = 0;
  for (let i = 0; i < a.length; i++) {
    const t = i / sr,
      n = x[i];
    bajo += 0.12 * (n - bajo);
    medio += 0.49 * (n - medio);
    const agudo = n - medio;
    let v;
    if (tipo === 'bombo') {
      const f = tau * (55 * t + 2.2 * (1 - Math.exp(-t * 61)));
      v = 0.87 * Math.sin(f) + 0.19 * Math.sin(f * 2) + 0.12 * n * Math.exp(-t * 185);
    } else if (tipo === 'caja' || tipo === 'aro') {
      const aro = tipo === 'aro',
        f = tau * ((aro ? 356 : 186) * t + 0.82 * (1 - Math.exp(-t * 70)));
      v =
        (aro ? 0.65 : 0.42) * Math.sin(f) * Math.exp(-t * 22) +
        (medio - bajo) * (aro ? 0.85 : 1.92) +
        0.36 * agudo;
    } else if (tipo === 'grave' || tipo === 'tambor') {
      const f = tau * ((tipo === 'grave' ? 108 : 174) * t + 0.63 * (1 - Math.exp(-t * 60)));
      v =
        0.69 * Math.sin(f) +
        0.27 * Math.sin(1.57 * f) +
        0.19 * Math.sin(2.23 * f) +
        0.19 * n * Math.exp(-t * 100);
    } else v = agudo + 0.18 * (medio - bajo);
    a[i] = v * Math.min(1, t * 600) * Math.exp((-5.7 * t) / d) * Math.min(1, (d - t) * 200);
  }
  bateria.set(tipo, b);
  return b;
}
function golpe(tipo, t, v, pan) {
  const s = ctx.createBufferSource();
  s.buffer = muestra(tipo);
  const g = ganancia(v);
  s.connect(g);
  posicion(g, pan).connect(fondo);
  activos.set(s, true);
  s.onended = () => activos.delete(s);
  s.start(t);
}
function instrumento(tipo, midi, d, v, pan, t, repite = false, canal = fondo) {
  const hz = frecuencia(midi);
  const at = tipo === 'cuerdas' ? 0.18 : tipo === 'flauta' ? 0.025 : 0.004;
  const sus = {
    bajo: 0.54,
    cuerdas: 0.62,
    flauta: 0.81,
    koto: 0.19,
    cristal: 0.125,
    pulso: 0.61,
    cuerda: 0.43,
    madera: 0.17,
  }[tipo];
  const largo = d + (tipo === 'cuerdas' ? 0.25 : tipo === 'bajo' ? 0.035 : 0.088);
  voz(hz, largo, v, tipo, t, hz, canal, pan, repite, at, sus);
  if (tipo === 'cuerdas' || tipo === 'flauta' || tipo === 'pulso')
    voz(hz * 1.004, largo, v * 0.42, 'triangle', t + 0.008, hz * 1.001, canal, -pan, false, at, sus);
}
function programar() {
  if (!relojActivo || ctx.state !== 'running') return;
  const ahora = ctx.currentTime,
    p = 15 / tempo();
  if (proximo < ahora - 0.015) {
    const saltos = Math.ceil((ahora - proximo) / p);
    proximo += saltos * p;
    pulso += saltos;
  }
  while (proximo < ahora + 0.138) {
    const t = Math.max(proximo, ahora),
      n = Math.floor(pulso / 16);
    if (!portada && barra?.numero !== n) {
      if (intensidad === 2 && barra?.estado !== 2) desde = n;
      barra = compas(mapa, n, intensidad, desde);
    }
    if (volumen[0] > 0 && portada)
      obertura(
        n,
        pulso % 16,
        p,
        (tipo, midi, d, v, pan, repite) => instrumento(tipo, midi, d, v, pan, t, repite),
        (tipo, v, pan) => golpe(tipo, t, v, pan),
      );
    else if (volumen[0] > 0)
      interpretar(
        mapa,
        barra,
        pulso % 16,
        p,
        (tipo, midi, d, v, pan, repite) => instrumento(tipo, midi, d, v, pan, t, repite),
        (tipo, v, pan) => golpe(tipo, t, v, pan),
      );
    proximo += p;
    pulso++;
  }
}
export function musica(j, jefe, amenaza) {
  intensidad = j.t % 18000 >= 16200 || jefe ? 2 : j.monolito || j.racha > 60 || amenaza ? 1 : 0;
}
export function probar(i) {
  if (!despertar() || !volumen[i]) return;
  ajustar(salida, 1);
  if (i) {
    sonido('cristal');
    return;
  }
  const t = ctx.currentTime;
  for (const [k, n] of [0, 7, 12].entries())
    instrumento(
      instrumentosPrueba[mapa],
      tonica(mapa) + 24 + n,
      0.18,
      0.11,
      0.1,
      t + 0.105 * k,
      false,
      musical,
    );
}
const instrumentosPrueba = ['koto', 'flauta', 'pulso'];
export function sonido(evento, h = 0, pan = 0, peso = 1) {
  if (!ctx || !volumen[1]) return;
  const t = ctx.currentTime;
  if (t < (limites.get(evento) || 0)) return;
  const espera = {
    impacto: 0.145,
    ataque: 0.14,
    cristal: 0.11,
    alarma: 0.64,
    baja: 0.12,
    enemigo: 0.26,
    oro: 0.23,
    listo: 1.4,
  };
  limites.set(evento, t + (espera[evento] || 0.07));
  const importante = [
    'herida',
    'bloqueo',
    'alarma',
    'guardian',
    'poder',
    'amenaza',
    'mini',
    'asedio',
  ].includes(evento);
  if (importante && relojActivo) {
    ajustar(fondo, 0.48, 0.009);
    fondo.gain.setTargetAtTime([1, 0.85, 0.95][mapa], t + 0.135, 0.145);
    limites.set('cristal', t + 0.23);
    limites.set('baja', t + 0.14);
    if (evento === 'herida' || evento === 'bloqueo')
      for (const id of ['ataque', 'oro', 'enemigo'])
        limites.set(id, Math.max(limites.get(id) || 0, t + 0.155));
  }
  const tono = (hz, d, v, tipo = 'triangle', inicio = 0, fin = hz, x = pan, sosten = 0.21) =>
    voz(hz, d, v, tipo, t + inicio, fin, efectos, x, false, 0.004, sosten);
  const aire = (inicio, d, hz, fin, v, x = pan) => soplo(t + inicio, d, hz, fin, v, x);
  efectosDeJuego(
    evento,
    h,
    tono,
    aire,
    (tipo, midi, d, v, inicio, x = pan) => instrumento(tipo, midi, d, v, x, t + inicio, false, efectos),
    tonica(mapa),
    peso,
  );
}

// Dos pulsos cada vez más separados, una tentativa de recuperar el tema
// de entrada y un golpe seco. La última nota queda sin resolver.
function requiem(t, base, h, breve) {
  const escala = breve ? 0.51 : 1;
  const nota = (tipo, n, inicio, d, v, pan = 0) =>
    instrumento(tipo, base + n, d * escala, v, pan, t + inicio * escala, false, musical);
  voz(175, 0.56, 0.19, 'bajo', t, 39, efectos);
  soplo(t, 0.37, 2450, 130, 0.14);
  for (const [i, inicio] of [0.07, 0.68, 1.49, 2.04].entries()) {
    const pulso = t + inicio * escala,
      v = [0.13, 0.105, 0.112, 0.075][i];
    voz(116, 0.24, v, 'bajo', pulso, 48, efectos);
    voz(94, 0.18, v * 0.57, 'sine', pulso + 0.135 * escala, 54, efectos);
  }
  nota('cuerdas', 0, 0.03, 2.62, 0.063, -0.24);
  nota('cuerdas', 7, 0.14, 2.35, 0.039, 0.24);
  nota('cuerdas', 15, 0.48, 1.94, 0.046, -0.1);
  const solista = ['pulso', 'cuerda', 'koto', 'madera', 'cristal', 'cuerdas', 'flauta', 'koto'][h];
  for (const [i, n] of [19, 22, 19, 15].entries())
    nota(solista, n, [1.09, 1.48, 1.72, 2.05][i], 0.59, 0.062, i % 2 ? 0.15 : -0.15);
  const golpe = t + 2.73 * escala;
  voz(137, 0.5, 0.16, 'bajo', golpe, 40, efectos);
  soplo(golpe, 0.46, 760, 100, 0.21);
  soplo(golpe + 0.12, 0.7, 3200, 400, 0.054, -0.37);
  nota('cuerdas', -5, 2.73, 2.08, 0.069);
  nota('cuerdas', 7, 2.78, 1.84, 0.046, 0.33);
  nota('flauta', 15, 3.05, 0.52, 0.043, -0.21);
  nota('flauta', 14, 3.61, 0.96, 0.038, -0.12);
  nota('cristal', 26, 3.61, 1.68, 0.035, 0.32);
}

// La primera llamada coincide con la columna de luz. Metales sintéticos
// en quintas, cuerdas abiertas y campanas sobre la tónica de cada isla.
function fanfarria(t, base, breve) {
  const escala = breve ? 0.63 : 1;
  const nota = (tipo, n, inicio, d, v, pan = 0) =>
    instrumento(tipo, base + n, d * escala, v, pan, t + inicio * escala, false, musical);
  soplo(t, 0.29, 230, 4700, 0.12);
  const entrada = t + 0.23 * escala;
  voz(206, 0.61, 0.17, 'bajo', entrada, 48, efectos);
  soplo(entrada, 0.61, 4500, 690, 0.142);
  for (const [i, n] of [0, 7, 16].entries()) nota('cuerdas', n, 0.22, 1.63, 0.063, (i - 1) * 0.36);
  for (const [i, n] of [12, 19, 24, 28, 31, 36].entries()) {
    const pulso = [0.22, 0.46, 0.61, 0.82, 1, 1.29][i];
    nota('cristal', n, pulso, 0.83, 0.078, i % 2 ? 0.43 : -0.43);
    nota('pulso', n - 12, pulso, i === 5 ? 0.72 : 0.26, 0.046, 0);
  }
  nota('bajo', 0, 0.22, 0.54, 0.116);
  nota('bajo', 7, 0.83, 0.38, 0.086);
  nota('bajo', 12, 1.29, 0.78, 0.103);
  nota('cuerdas', 19, 1.19, 0.74, 0.067, 0.12);
  nota('cuerdas', 24, 1.24, 0.72, 0.061, -0.12);
}

// Una cadencia breve con la tónica de la isla. Al saltar la escena se
// cancelan también las notas futuras, sin adelantar el compás de la partida.
export function partituraEscena(tipo, m, rango, h = 0, breve = false) {
  if (!despertar()) return;
  detener(true);
  portada = false;
  mapa = m;
  ajustar(salida, 1);
  const t = ctx.currentTime + 0.022,
    base = tonica(m);
  if (tipo === 'fin') return requiem(t, base, h, breve);
  if (tipo === 'hallazgo') return fanfarria(t, base, breve);
  const tesoro = tipo === 'cofre',
    lira = tipo === 'lira';
  const notas = lira
    ? [7, 12, 16, 19, 24, 28, 31, 36, 31, 40]
    : tesoro
      ? [7, 12, 16, 19, 24, 28, 31, 36]
      : [0, 7, 12, 15, 19, 24, 27, 31];
  const paso = tesoro ? 0.211 : 0.186;
  instrumento('cuerdas', base + 12, tesoro ? 0.82 : 1.35, 0.067, -0.15, t, false, musical);
  instrumento('bajo', base, tesoro ? 0.75 : 1.12, 0.094, 0, t, false, musical);
  notas.forEach((n, i) => {
    const final = i === notas.length - 1;
    instrumento(
      tesoro ? 'cristal' : 'koto',
      base + n + (tesoro && rango >= 3 ? 12 : 0),
      final ? 0.44 : paso * 1.6,
      final ? 0.112 : 0.085,
      i % 2 ? 0.27 : -0.27,
      t + i * paso,
      false,
      musical,
    );
  });
  instrumento('cuerdas', base + 19, 0.84, 0.062, 0.24, t + 0.98, false, musical);
  if (tipo === 'inicio') {
    for (const n of [0, 7, 12])
      instrumento('cuerdas', base + n, 1.9, 0.043, (n - 6) / 12, t + 1.85, false, musical);
    const motivos = [
      [0, 12, 7, 19, 24, 19, 31, 36],
      [12, 10, 7, 3, 0, 7, 19, 24],
      [12, 19, 15, 19, 24, 31, 27, 36],
      [0, 7, 10, 12, 19, 22, 24, 31],
      [0, 3, 12, 15, 7, 19, 24, 36],
      [0, 7, 12, 19, 22, 24, 31, 36],
      [12, 13, 19, 20, 19, 13, 12, 24],
      [24, 19, 15, 12, 19, 24, 31, 36],
    ];
    const timbre = ['pulso', 'cuerda', 'koto', 'madera', 'cristal', 'cuerdas', 'flauta', 'koto'][h];
    motivos[h].forEach((n, i) =>
      instrumento(timbre, base + n, 0.48, 0.09, 0, t + 2.85 + i * 0.18, false, musical),
    );
    voz(185, 1.21, 0.093, 'pulso', t + 2.84, 52, efectos);
    soplo(t + 2.74, 0.39, 280, 3840, 0.16);
  }
  if (tesoro && rango === 4) fanfarria(t + finRuleta, base, breve);
  soplo(t, 0.34, 180, 1800, 0.12);
}
