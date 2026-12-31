/* Sonidos de los juegos — sintetizados, no grabados.
 *
 * Tres decisiones, y las tres se explican solas en cuanto se intenta lo
 * contrario:
 *
 * 1. CASI NO HAY ARCHIVOS DE AUDIO. Efectos y música salen de
 *    `juegos/audio/chip.js`, un chip de 8 bits hecho con Web Audio, y las
 *    canciones son texto en `juegos/audio/temas.js`: unas decenas de líneas
 *    frente a los megas que pesaría una carpeta de .mp3 que además habría
 *    que servir, cachear y esperar. Las excepciones son las que un chip no
 *    sabe imitar: los temas grabados del Escondite y de Flip 7 (las entradas de `CANCIONES` con `url`)
 *    y el golpe de madera y la carta deslizada de Flip 7 (`MUESTRAS`). Todas
 *    son CC0 y se cargan solo cuando ese juego se abre.
 *
 * 2. EL `AudioContext` NACE EN EL PRIMER GESTO, no al cargar la página.
 *    Un contexto creado sin que nadie haya tocado nada arranca
 *    `suspended` en todos los navegadores actuales, y el primer sonido se
 *    pierde sin decir nada. Aquí se crea perezosamente, en la primera
 *    llamada — que siempre viene detrás de un clic —, y si aun así llega
 *    suspendido se le pide `resume()`.
 *
 * 3. TODO FALLA EN SILENCIO. Un navegador sin Web Audio, una política que
 *    bloquea el audio o una pestaña en segundo plano no pueden tumbar una
 *    partida: cada función está envuelta y no lanza nunca. Un juego sin
 *    sonido se juega; un juego que revienta al ganar, no.
 *
 * El silencio se recuerda en `localStorage` y no en la nube: es una
 * preferencia de este ordenador y de estos altavoces, no de la cuenta.
 */
"use strict";
import Chip from "../../../juegos/audio/chip.js";
import Temas from "../../../juegos/audio/temas.js";
import { TAPITAS } from "./tapitas-musica.js";

const LLAVE = "jg.sonido";

let ctx = null;
let apagado = leerApagado();

function leerApagado() {
  try { return localStorage.getItem(LLAVE) === "0"; } catch (e) { return false; }
}

export const silenciado = () => apagado;

export function silenciar(v) {
  apagado = !!v;
  try { localStorage.setItem(LLAVE, apagado ? "0" : "1"); } catch (e) {}
  return apagado;
}

/* Un solo contexto para efectos y música: el silencio de los efectos no
   puede apagar la música, así que `motor` pregunta por él y `contexto` no. */
function motor() { return apagado ? null : contexto(); }
function contexto() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  } catch (e) { return null; }
}

/* Los efectos son de consola de 8 bits: onda de pulso, barridos y ruido de
   registro de desplazamiento, del mismo `Chip` que toca la música. Así un
   «gana» suena de la misma familia que el tema que tiene debajo, en vez de
   un pitido de seno pegado encima de otra cosa. */
let bus = null, busFx = null;
/* El volumen de los efectos va aparte del de la música (`jg.volEfectos`,
   0–1): bajar uno no tiene por qué callar el otro. */
let volEfectos = 1;
try { const v = localStorage.getItem("jg.volEfectos"); if (v !== null && Number.isFinite(Number(v))) volEfectos = Math.max(0, Math.min(1, Number(v))); } catch (e) {}
const GANANCIA_FX = 0.9;
export const volumenEfectos = () => volEfectos;
export function configurarEfectos(v) {
  volEfectos = Math.max(0, Math.min(1, Number(v) || 0));
  try { localStorage.setItem("jg.volEfectos", String(volEfectos)); } catch (e) {}
  if (busFx && ctx) busFx.gain.setTargetAtTime(volEfectos * GANANCIA_FX, ctx.currentTime, 0.05);
}
function fx() {
  const a = motor();
  if (!a) return null;
  if (!busFx) { busFx = a.createGain(); busFx.gain.value = volEfectos * GANANCIA_FX; busFx.connect(a.destination); }
  return a;
}
/* Para un juego con su propio motor de efectos (Tetris, `fx.js`): el
   contexto y el bus de efectos, para que el deslizador «Efectos» y el 🔊
   lo gobiernen igual. null si los efectos están callados. */
export function salidaFx() {
  try { const a = fx(); return a ? { ctx: a, destino: busFx } : null; } catch (e) { return null; }
}
const P = (a, t, f, dur, o = {}) => Chip.voz(a, busFx, Object.assign({ t, f, dur, vol: 0.1, onda: "p25", sus: 0.8 }, o));
const N = (a, t, dur, o = {}) => Chip.ruido(a, busFx, Object.assign({ t, dur, vol: 0.12 }, o));
const H = Chip.hz;

/* La mesa de Flip 7 no suena a consola sino a mesa: madera, cartón y una
   campanilla. El chip no sabe hacer un golpe de nudillo — su ruido es de
   registro de desplazamiento y sus ondas no caen de tono lo bastante
   rápido —, así que estos van con nodos de Web Audio a pelo: un seno que
   cae de tono (el cuerpo del tablero), un parcial agudo que muere en
   cuarenta milisegundos (la veta) y un chasquido de ruido filtrado (el
   nudillo). Los tres juntos, y dos veces, son el «toc toc» de pedir. */
let ruidoBlanco = null;
function ruido(a) {
  if (ruidoBlanco && ruidoBlanco.sampleRate === a.sampleRate) return ruidoBlanco;
  const n = Math.floor(a.sampleRate * 0.5), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  let x = 22222;
  for (let i = 0; i < n; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; d[i] = x / 0x3fffffff - 1; }
  return (ruidoBlanco = b);
}
function envol(a, t, pico, dur, ataque = 0.002) {
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(pico, t + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(busFx);
  return g;
}
function seno(a, t, f, f1, dur, vol, tipo = "sine") {
  const o = a.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  if (f1 && f1 !== f) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
  o.connect(envol(a, t, vol, dur));
  o.start(t); o.stop(t + dur + 0.02);
}
function soplo(a, t, dur, vol, { f = 1800, f1 = f, q = 2, tipo = "bandpass", ataque = 0.002 } = {}) {
  const s = a.createBufferSource(), fl = a.createBiquadFilter();
  s.buffer = ruido(a); s.loop = true;   // el ruido dura medio segundo: sin vuelta, un soplo más largo se cortaba antes de tiempo
  fl.type = tipo; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t);
  if (f1 !== f) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
  s.connect(fl); fl.connect(envol(a, t, vol, dur, ataque));
  s.start(t, Math.random() * 0.3); s.stop(t + dur + 0.02);
}
function nudillo(a, t, v = 1) {
  seno(a, t, 250 * v, 150 * v, 0.14, 0.34);
  seno(a, t, 640 * v, 560 * v, 0.045, 0.1, "triangle");
  soplo(a, t, 0.028, 0.22, { f: 2300 * v, q: 1.4 });
}
/* Una campana: fundamental y dos parciales inarmónicos, como una de mano. */
function campana(a, t, f, vol = 0.07, dur = 1.3) {
  seno(a, t, f, 0, dur, vol);
  seno(a, t, f * 2.76, 0, dur * 0.45, vol * 0.45);
  seno(a, t, f * 5.4, 0, dur * 0.2, vol * 0.2);
}

/* Muestras grabadas de la mesa de Flip 7 — de los paquetes «Impact Sounds»
   y «Casino Audio» de Kenney (kenney.nl, CC0), recortadas a mono 16 bits.
   El nudillo sintetizado de arriba sonaba a juguete: un seno que cae es un
   tambor, no un tablero, y la veta de verdad no se deja sintetizar con tres
   nodos. Se piden la primera vez que suena algo de Flip 7 y, mientras no
   han llegado (o si no llegan nunca), suena el sintetizado: el primer toc
   de la partida no se pierde esperando a la red. */
const MUESTRAS = {
  toc: ["juegos/audio/flip7-toc-1.wav", "juegos/audio/flip7-toc-2.wav"],
  carta: ["juegos/audio/flip7-carta-1.wav", "juegos/audio/flip7-carta-2.wav", "juegos/audio/flip7-carta-3.wav"]
};
const bufs = {};
let pidiendo = false;
function cargaMuestras(a) {
  if (pidiendo || typeof fetch !== "function") return;
  pidiendo = true;
  for (const [k, urls] of Object.entries(MUESTRAS)) {
    Promise.all(urls.map(u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.arrayBuffer(); })
      .then(b => new Promise((ok, mal) => a.decodeAudioData(b, ok, mal)))))
      .then(lista => { bufs[k] = lista; })
      .catch(() => {});
  }
}
/* Toca la muestra `i` del grupo `k` (al azar si no se dice) y responde si
   pudo, para que quien llama caiga al sintetizado si no. */
function muestra(a, k, t, { i, vol = 1, vel = 1 } = {}) {
  cargaMuestras(a);
  const lista = bufs[k];
  if (!lista || !lista.length) return false;
  const s = a.createBufferSource(), g = a.createGain();
  s.buffer = lista[Number.isInteger(i) ? i % lista.length : Math.floor(Math.random() * lista.length)];
  s.playbackRate.value = vel;
  g.gain.value = vol;
  s.connect(g); g.connect(busFx);
  s.start(t);
  return true;
}

/* Una tira: muchos efectos grabados en un solo mp3 y un mapa que dice dónde
   empieza cada uno (El Topo, `topo-sonido.js`). Una descarga en vez de
   cincuenta. Se pide con `cargaTira` al abrir el juego; mientras no llega,
   `tocaTira` responde false y quien llama cae al sintetizado. */
const tiras = {};
export function cargaTira(url) {
  try {
    if (tiras[url] !== undefined || typeof fetch !== "function") return;
    const a = contexto();
    if (!a) return;
    tiras[url] = null;
    fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); })
      .then(b => new Promise((ok, mal) => a.decodeAudioData(b, ok, mal)))
      .then(b => { tiras[url] = b; })
      .catch(() => { delete tiras[url]; });
  } catch (e) {}
}
/* Toca un trozo [desde, cuánto]. Con `bucle`, se repite y devuelve
   `{ vol(v), para() }` para subirlo, bajarlo y callarlo; sin él, true. */
export function tocaTira(url, [desde, dura], { vol = 1, vel = 1, pan = 0, en = 0, bucle = false } = {}) {
  try {
    const a = fx(), b = tiras[url];
    if (!a || !b) return false;
    const s = a.createBufferSource(), g = a.createGain(), t = a.currentTime + en;
    s.buffer = b; s.playbackRate.value = vel; g.gain.value = bucle ? 0 : vol;
    let sale = g;
    if (pan && a.createStereoPanner) { sale = a.createStereoPanner(); sale.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(sale); }
    s.connect(g); sale.connect(busFx);
    if (!bucle) { s.start(t, desde, dura); return true; }
    s.loop = true; s.loopStart = desde; s.loopEnd = desde + dura;
    s.start(t, desde + Math.random() * dura);
    g.gain.setTargetAtTime(vol, t, 0.5);
    return {
      vol(v) { try { g.gain.setTargetAtTime(v, a.currentTime, 0.35); } catch (e) {} },
      para() { try { g.gain.setTargetAtTime(0, a.currentTime, 0.12); s.stop(a.currentTime + 0.7); } catch (e) {} }
    };
  } catch (e) { return false; }
}

/* El repertorio. Los nombres dicen qué pasó, no cómo suena: así se
   puede cambiar el timbre de «gana» sin tocar ningún juego. */
const REPERTORIO = {
  clic:     (a, t) => P(a, t, 1568, 0.03, { onda: "p50", vol: 0.05 }),
  carta:    (a, t) => { N(a, t, 0.09, { vol: 0.09, corto: false, tono: 3, tono1: 1.2 });
                        P(a, t + 0.02, 1760, 0.03, { onda: "p12", vol: 0.04 }); },
  /* El timbre de «te toca»: dos notas rápidas hacia arriba, como un
     «¿hola?». Solo suena con la pestaña escondida. */
  turno:    (a, t) => { P(a, t, H(79), 0.06, { onda: "p50", vol: 0.08 });
                        P(a, t + 0.08, H(86), 0.14, { onda: "p50", vol: 0.08, sus: 0.6 }); },
  /* Pool, con la fuerza o el golpe (0–1) en `x`: el taco es un «tac» de
     tiza, el choque de bolas un «clac» de marfil, la banda un golpe sordo
     de goma, y la tronera un «toc» que cae por dentro. */
  plTaco:    (a, t, x = 0.5) => { const v = 0.4 + 0.6 * Math.min(1, x);
                                  seno(a, t, 190, 120, 0.07, 0.28 * v); soplo(a, t, 0.025, 0.22 * v, { f: 3400, q: 1.2 }); },
  plChoque:  (a, t, x = 0.5) => { const v = 0.25 + 0.75 * Math.min(1, x);
                                  seno(a, t, 2300, 1700, 0.05, 0.16 * v, "triangle"); soplo(a, t, 0.02, 0.18 * v, { f: 4200, q: 1.5 }); },
  plBanda:   (a, t, x = 0.5) => { const v = 0.2 + 0.8 * Math.min(1, x);
                                  seno(a, t, 150, 85, 0.09, 0.3 * v); soplo(a, t, 0.03, 0.08 * v, { f: 900, q: 0.9 }); },
  plTronera: (a, t) => { seno(a, t, 210, 95, 0.16, 0.3); soplo(a, t + 0.04, 0.1, 0.08, { f: 700, f1: 260, q: 1 });
                         seno(a, t + 0.17, 620, 520, 0.05, 0.1, "triangle"); },
  /* Dibuja Pro: el roce del lápiz mientras se mueve (muy bajo: suena varias
     veces por segundo), la hoja que se da vuelta y el lápiz que se apoya. */
  trazo:    (a, t, h) => soplo(a, t, 0.09, h === "a" ? 0.03 : 0.016, { f: h === "a" ? 5200 : h === "m" ? 1700 : h === "c" ? 2300 : 3300, f1: h === "a" ? 4200 : 2100, q: h === "a" ? 0.5 : 1.6, ataque: 0.03 }),
  hoja:     (a, t) => { soplo(a, t, 0.22, 0.13, { f: 900, f1: 4200, q: 0.8, ataque: 0.05 }); soplo(a, t + 0.2, 0.09, 0.08, { f: 3000, f1: 1200, q: 1.1 }); },
  ficha:    (a, t) => P(a, t, 440, 0.08, { f1: 990, onda: "p50", vol: 0.08 }),
  entra:    (a, t) => [72, 76, 79, 84].forEach((n, k) => P(a, t + k * 0.045, H(n), 0.05, { onda: "p50", vol: 0.07 })),
  /* La moneda: si y mi, la segunda larga. Dos notas bastan para decir «bien». */
  gana:     (a, t) => { P(a, t, H(83), 0.07, { vol: 0.09 }); P(a, t + 0.07, H(88), 0.22, { vol: 0.09, sus: 0.5 }); },
  pierde:   (a, t) => { P(a, t, 392, 0.1, { f1: 330, onda: "p50", vol: 0.08 });
                        P(a, t + 0.11, 311, 0.2, { f1: 196, onda: "p50", vol: 0.08 }); },
  empate:   (a, t) => { N(a, t, 0.55, { vol: 0.09, tono: 0.7, tono1: 0.25 });
                        P(a, t, 300, 0.4, { f1: 170, onda: "tri", vol: 0.1 }); },
  /* El golpe del 10, 11 o 12: explosión de ruido que cae y un bombo de
     triángulo. Es el único efecto deliberadamente más fuerte que los demás,
     porque marca justo lo que la animación está celebrando. */
  golpe:    (a, t) => { N(a, t, 0.5, { vol: 0.2, tono: 1.1, tono1: 0.18 });
                        P(a, t, 190, 0.32, { f1: 45, onda: "tri", vol: 0.22, sus: 0.6 });
                        P(a, t, 1200, 0.16, { f1: 200, onda: "p12", vol: 0.05 }); },
  /* La reacción en cadena: el orbe que se posa es un «plip» corto, y cada
     onda de la cadena estalla medio tono más aguda que la anterior —
     `k` es el número de onda —, que es lo que hace que una cadena larga
     suene a subida y no a la misma explosión repetida. */
  orbe:     (a, t) => P(a, t, H(76), 0.06, { f1: H(88), onda: "p50", vol: 0.07 }),
  /* Órbita: el lanzamiento es un silbido que sube; cada estrella, una
     campanita que sube con el valor (la nova, un arpegio). */
  lanza:    (a, t) => { soplo(a, t, 0.55, 0.08, { f: 400, f1: 2400, q: 3, tipo: "bandpass", ataque: 0.02 });
                        seno(a, t, 180, 520, 0.4, 0.05); },
  capta:    (a, t, v = 1) => { const k = Math.min(v || 1, 5);
                               if (k >= 5) [0, 4, 7, 12].forEach((d, i) => campana(a, t + i * 0.06, H(84 + d), 0.05, 0.6));
                               else campana(a, t, H(79 + k * 3), 0.05 + k * 0.01, 0.7); },
  /* Debajo del chip va un bombo que se hunde: es lo que da peso, y crece
     con la cadena. Encima, el aire de la explosión. */
  estalla:  (a, t, k = 0) => { const n = Math.min(k || 0, 24), c = Math.min(1, n / 13);
                               seno(a, t, 150 + c * 40, 34, 0.32 + c * 0.22, 0.2 + c * 0.14);
                               soplo(a, t, 0.2 + c * 0.18, 0.1 + c * 0.07, { f: 2600 + n * 120, f1: 220, q: 0.7, tipo: "lowpass" });
                               N(a, t, 0.14, { vol: 0.05, tono: 1.4 + n * 0.05, tono1: 0.4 });
                               P(a, t, H(60 + n), 0.09, { f1: H(72 + n), onda: "p25", vol: 0.06 }); },
  /* La celda que se carga antes de estallar: aire hacia dentro. */
  crCarga:  (a, t) => { soplo(a, t, 0.36, 0.08, { f: 300, f1: 3200, q: 1.6, ataque: 0.26 }); seno(a, t, 90, 330, 0.34, 0.07, "triangle"); },
  /* Los orbes del rival se hacen añicos; cuantos más, más brillo. */
  crRompe:  (a, t, k = 1) => { const n = Math.min(4, k);
                               for (let i = 0; i < n; i++) seno(a, t + i * 0.022, 2300 + Math.random() * 2400, 0, 0.09, 0.022, "triangle");
                               soplo(a, t, 0.07, 0.05, { f: 5200, f1: 3000, q: 1.2 }); },
  /* El remate: 0,62 s de aspiración, un silencio corto y la explosión más
     grande del juego, con un acorde que se queda flotando. */
  crNova:   (a, t) => { soplo(a, t, 0.6, 0.14, { f: 200, f1: 5200, q: 1.1, ataque: 0.5 }); seno(a, t, 60, 520, 0.6, 0.1, "triangle");
                        const b = t + 0.63;
                        seno(a, b, 170, 26, 1.5, 0.5); seno(a, b, 80, 30, 0.9, 0.28, "triangle");
                        soplo(a, b, 1.5, 0.26, { f: 5200, f1: 120, q: 0.6, tipo: "lowpass" }); soplo(a, b, 0.12, 0.16, { f: 3600, q: 0.8 });
                        [60, 67, 72, 76, 79, 84].forEach((n, i) => campana(a, b + 0.12 + i * 0.07, H(n), 0.045, 1.9)); },
  crFuego:  (a, t, k = 0) => { soplo(a, t, 0.32, 0.09, { f: 2800, f1: 500, q: 0.7, tipo: "lowpass" }); seno(a, t, 120, 45, 0.25, 0.12);
                               campana(a, t + 0.03, H([84, 88, 91, 96, 91, 96, 100][k % 7]), 0.035, 0.8); },
  /* Flip 7: dos golpes en la mesa para pedir, el segundo algo más grave
     y más flojo, como los da una mano de verdad. */
  madera:   (a, t) => { if (muestra(a, "toc", t, { i: 0, vol: 0.95, vel: 1.02 + Math.random() * 0.04 })) {
                          muestra(a, "toc", t + 0.12, { i: 1, vol: 0.72, vel: 0.9 + Math.random() * 0.04 }); return; }
                        nudillo(a, t, 1.06); nudillo(a, t + 0.11, 0.92); },
  /* La carta que el crupier desliza por el tapete. Se varía un poco la
     velocidad para que veinte cartas seguidas no suenen a la misma. */
  reparte:  (a, t) => { if (muestra(a, "carta", t, { vol: 0.8, vel: 0.95 + Math.random() * 0.1 })) return;
                        soplo(a, t, 0.16, 0.12, { f: 700, f1: 3600, q: 0.9, ataque: 0.03 });
                        soplo(a, t + 0.17, 0.03, 0.14, { f: 3200, q: 1.2 }); },
  /* Cacho: el cubilete agitado — una docena de dados chocando contra el
     cuero, cada vez más juntos — y el golpe del vaso boca abajo en la mesa. */
  cubilete: (a, t) => { for (let k = 0; k < 12; k++) {
                          const d = k * 0.038 + Math.random() * 0.012;
                          soplo(a, t + d, 0.018, 0.07 + Math.random() * 0.05, { f: 2600 + Math.random() * 2400, q: 3 }); }
                        if (!muestra(a, "toc", t + 0.5, { i: 1, vol: 0.85, vel: 0.8 })) nudillo(a, t + 0.5, 0.8); },
  /* Cacho: alzar un vaso — el cuero que despega y los dados que se asientan. */
  dado:     (a, t) => { soplo(a, t, 0.06, 0.06, { f: 500, f1: 1400, q: 0.8, ataque: 0.01 });
                        [0.05, 0.085, 0.11].forEach((d, k) => soplo(a, t + d, 0.02, 0.1 - k * 0.025, { f: 3400 - k * 400, q: 3 }));
                        if (!muestra(a, "toc", t, { i: 0, vol: 0.5, vel: 1.25 })) nudillo(a, t, 1.3); },
  /* Plantarse: la palma sobre la mesa y una campanilla que sube en arpegio. */
  planta:   (a, t) => { seno(a, t, 120, 55, 0.3, 0.42); soplo(a, t, 0.1, 0.18, { f: 420, q: 0.7, tipo: "lowpass" });
                        [H(84), H(88), H(91), H(96)].forEach((f, k) => campana(a, t + 0.12 + k * 0.07, f, 0.05, 1.1 + k * 0.2)); },
  /* Pasarse: el cartón que se rompe y dos notas que se caen. */
  revienta: (a, t) => { soplo(a, t, 0.22, 0.22, { f: 900, f1: 180, q: 0.8 }); seno(a, t, 180, 60, 0.35, 0.3);
                        P(a, t + 0.12, 392, 0.12, { f1: 330, onda: "p50", vol: 0.07 });
                        P(a, t + 0.25, 311, 0.28, { f1: 185, onda: "p50", vol: 0.07 }); },
  /* Siete distintos: campanas en escalera y la fanfarria del chip encima. */
  flip7:    (a, t) => { [72, 76, 79, 84, 88, 91, 96].forEach((n, k) => campana(a, t + k * 0.075, H(n), 0.06, 1.6));
                        [[84, .55, .12], [88, .68, .12], [91, .81, .5]].forEach(([n, d, l]) => P(a, t + d, H(n), l, { vol: 0.08 }));
                        P(a, t + 0.55, H(48), 0.9, { onda: "tri", vol: 0.13, sus: 0.9 }); },
  /* Congelar: un cristal que se estrecha. */
  hielo:    (a, t) => { [H(96), H(100), H(103)].forEach((f, k) => campana(a, t + k * 0.04, f, 0.04, 0.7));
                        soplo(a, t, 0.4, 0.08, { f: 6000, f1: 2500, q: 3 }); },
  /* Catan: el martillo al construir — dos golpes secos sobre madera con un
     tintineo de clavo —, la cosecha que llega (tres campanitas hacia
     arriba) y el ladrón, un pasito grave que baja. */
  martillo: (a, t) => { if (!muestra(a, "toc", t, { i: 0, vol: 0.6, vel: 1.3 })) nudillo(a, t, 1.35);
                        campana(a, t + 0.012, H(96), 0.025, 0.25);
                        if (!muestra(a, "toc", t + 0.14, { i: 1, vol: 0.5, vel: 1.2 })) nudillo(a, t + 0.14, 1.25); },
  cosecha:  (a, t) => [79, 83, 86, 91].forEach((n, k) => campana(a, t + k * 0.055, H(n), 0.05 - k * 0.006, 0.9)),
  ladron:   (a, t) => { [55, 53, 50].forEach((n, k) => P(a, t + k * 0.13, H(n), 0.12, { onda: "tri", vol: 0.13 }));
                        soplo(a, t, 0.45, 0.07, { f: 380, f1: 140, q: 1.1, tipo: "lowpass" }); },
  /* BT3 (la llave del torneo y el duelo): un soplo de ki que sube y dos notas cuando alguien avanza; el mismo
     soplo bajando cuando quedas fuera; y la coronación del campeón, un arpegio con brillo encima. Suaves:
     suenan sobre la sala, no sobre el juego. */
  kiAvanza: (a, t) => { soplo(a, t, 0.32, 0.07, { f: 500, f1: 3400, q: 1.1, ataque: 0.05 });
                        P(a, t + 0.18, H(84), 0.07, { onda: "p50", vol: 0.06 }); P(a, t + 0.26, H(91), 0.2, { onda: "p50", vol: 0.06, sus: 0.6 }); },
  kiCae:    (a, t) => { soplo(a, t, 0.4, 0.05, { f: 2200, f1: 300, q: 1.1 }); seno(a, t + 0.05, 330, 160, 0.45, 0.08, "triangle"); },
  kiBoom:   (a, t) => { seno(a, t, 140, 38, 0.5, 0.2); soplo(a, t, 0.45, 0.16, { f: 1400, f1: 180, q: 0.7, tipo: "lowpass" });
                        soplo(a, t + 0.02, 0.18, 0.06, { f: 4200, f1: 2000, q: 1.5 }); },
  /* El comienzo de una pelea, al ritmo de la presentación (bt3.js, `presentaPelea`): los dos entran con un
     soplo cada uno (0 y 0,15 s), chocan (0,5 s: golpe grave y estallido) y suena el acorde de «¡A pelear!». */
  kiPelea:  (a, t) => { soplo(a, t, 0.4, 0.06, { f: 300, f1: 2600, q: 1.2, ataque: 0.25 });
                        soplo(a, t + 0.15, 0.35, 0.06, { f: 2600, f1: 400, q: 1.2, ataque: 0.2 });
                        seno(a, t + 0.5, 170, 42, 0.45, 0.22); soplo(a, t + 0.5, 0.35, 0.14, { f: 2400, f1: 300, q: 0.7, tipo: "lowpass" });
                        [[55, 62, 67], [57, 64, 69]].forEach((acorde, k) => acorde.forEach(n =>
                          P(a, t + 0.72 + k * 0.16, H(n), k ? 0.55 : 0.14, { onda: "p25", vol: 0.05, sus: 0.7 })));
                        campana(a, t + 0.88, H(91), 0.03, 0.9); },
  /* El torneo empieza: un gong grave que se abre y un arpegio que sube. */
  kiTorneo: (a, t) => { campana(a, t, H(43), 0.09, 2.2); campana(a, t, H(55), 0.05, 1.8); seno(a, t, 90, 70, 1.2, 0.12);
                        [67, 71, 74, 79, 83].forEach((n, k) => P(a, t + 0.3 + k * 0.07, H(n), 0.08, { onda: "p50", vol: 0.05 })); },
  kiCorona: (a, t) => { soplo(a, t, 0.7, 0.07, { f: 300, f1: 4000, q: 0.9, ataque: 0.2 });
                        [67, 72, 76, 79, 84].forEach((n, k) => P(a, t + 0.35 + k * 0.08, H(n), 0.09, { onda: "p50", vol: 0.065 }));
                        [76, 79, 84].forEach(n => P(a, t + 0.8, H(n), 0.9, { onda: "p25", vol: 0.045, sus: 0.7, vib: 0.015 }));
                        [96, 100, 103, 108].forEach((n, k) => campana(a, t + 0.9 + k * 0.09, H(n), 0.025, 0.6)); },
  /* El casino. El avión despega con un soplo que sube; cobrar es una
     cascada de monedas (más larga cuanto más grande el premio, `v` de 1 a
     5); el choque, una explosión de ruido con un bombo que cae. */
  despega:  (a, t) => { soplo(a, t, 1.1, 0.07, { f: 250, f1: 2600, q: 1.4, ataque: 0.25 });
                        seno(a, t, 90, 240, 1.0, 0.07, "triangle"); },
  hito:     (a, t, v = 1) => { const k = Math.min(Math.max(v || 1, 1), 4);
                               P(a, t, H(76 + k * 2), 0.05, { onda: "p50", vol: 0.05 }); P(a, t + 0.05, H(83 + k * 2), 0.09, { onda: "p50", vol: 0.05, sus: 0.5 }); },
  cobra:    (a, t, v = 1) => { const k = Math.min(Math.max(v || 1, 1), 5);
                               for (let i = 0; i < 3 + k * 2; i++) campana(a, t + i * 0.055, H(84 + ((i * 5) % 12)), 0.035, 0.5);
                               P(a, t, H(76), 0.08, { vol: 0.08 }); P(a, t + 0.08, H(83), 0.1, { vol: 0.08 }); P(a, t + 0.18, H(88), 0.3, { vol: 0.08, sus: 0.5 }); },
  explota:  (a, t) => { soplo(a, t, 0.9, 0.3, { f: 1400, f1: 90, q: 0.6, tipo: "lowpass" });
                        N(a, t, 0.7, { vol: 0.16, tono: 0.9, tono1: 0.12 });
                        seno(a, t, 120, 32, 0.8, 0.32);
                        P(a, t + 0.05, 600, 0.5, { f1: 80, onda: "p12", vol: 0.05 }); },
  /* El pingüino: un «boing» al saltar, un golpe blando en el hielo y el
     chapuzón (ruido que cae y burbujas que suben) cuando no hay hielo. */
  salta:    (a, t) => { P(a, t, H(64), 0.14, { f1: H(79), onda: "p50", vol: 0.06 }); soplo(a, t, 0.18, 0.04, { f: 1200, f1: 2600, q: 2 }); },
  aterriza: (a, t, k = 0) => { seno(a, t, 220, 110, 0.12, 0.16); soplo(a, t, 0.06, 0.08, { f: 4200, q: 1.5 });
                               P(a, t + 0.02, H(79 + Math.min(k || 0, 12)), 0.06, { onda: "p25", vol: 0.04 }); },
  cruje:    (a, t) => { for (let i = 0; i < 5; i++) soplo(a, t + i * 0.035, 0.03, 0.12, { f: 2400 + i * 400, q: 3 }); },
  chapuzon: (a, t) => { soplo(a, t, 0.7, 0.24, { f: 2200, f1: 260, q: 0.7, ataque: 0.01 });
                        seno(a, t, 160, 60, 0.4, 0.2);
                        for (let i = 0; i < 7; i++) seno(a, t + 0.3 + i * 0.07 + Math.random() * 0.03, 500 + Math.random() * 500, 1400 + Math.random() * 700, 0.06, 0.035); },
  /* La ruleta: la rueda que arranca (un soplo grave que sube), la bola que
     rueda (un tic seco, más grave cuanto más lenta: `v` de 0 a 1) y la
     ficha que se apoya en el paño. Plinko: cada clavo es un «ping» cuya
     altura sube con la fila (`k`), y la caída en la casilla suena más
     grande cuanto mayor el multiplicador (`v` de 0 a 4). */
  giro:     (a, t) => { soplo(a, t, 0.9, 0.06, { f: 300, f1: 1300, q: 1.2, ataque: 0.15 }); seno(a, t, 70, 110, 0.8, 0.06, "triangle"); },
  bola:     (a, t, v = 1) => { const k = Math.max(0, Math.min(1, v));
                               soplo(a, t, 0.018, 0.1 + 0.08 * k, { f: 3200 + 2600 * k, q: 4 }); seno(a, t, 1900 + 900 * k, 1500, 0.025, 0.03, "triangle"); },
  /* ONO: la carta que sale de la mano (un roce que sube), la que cae —más
     peso cuanto más dura la carta—, cada una que se roba (sube medio tono
     por carta, y así un +10 se oye crecer) y las de acción. */
  onVuela:  (a, t) => { soplo(a, t, 0.2, 0.07, { f: 700, f1: 3200, q: 0.9, ataque: 0.05 }); },
  onCae:    (a, t, k = 1) => { const f = Math.min(2.4, k || 1);
                               if (!muestra(a, "carta", t, { vol: 0.75 + f * 0.2, vel: 1.08 - f * 0.1 })) soplo(a, t, 0.07, 0.16, { f: 2600, f1: 900, q: 0.8 });
                               seno(a, t, 170 - f * 22, 58, 0.1 + f * 0.05, 0.13 * f); },
  onRoba:   (a, t, i = 0) => { if (!muestra(a, "carta", t, { vol: 0.5, vel: 1.12 + Math.min(12, i || 0) * 0.05 })) soplo(a, t, 0.06, 0.09, { f: 2600 + (i || 0) * 180, q: 1 }); },
  onNo:     (a, t) => { P(a, t, 180, 0.07, { onda: "p50", vol: 0.06 }); P(a, t + 0.08, 150, 0.09, { onda: "p50", vol: 0.06 }); },
  onSalta:  (a, t) => { P(a, t, H(67), 0.08, { f1: H(79), onda: "p50", vol: 0.08 }); P(a, t + 0.12, H(55), 0.16, { f1: H(48), onda: "tri", vol: 0.14 }); },
  onInvierte: (a, t) => { soplo(a, t, 0.5, 0.12, { f: 3200, f1: 380, q: 1.4, ataque: 0.08 }); soplo(a, t + 0.24, 0.45, 0.1, { f: 380, f1: 3200, q: 1.4, ataque: 0.1 });
                          [76, 72, 69, 72, 76].forEach((n, k) => P(a, t + k * 0.07, H(n), 0.06, { onda: "p25", vol: 0.05 })); },
  onMas:    (a, t, n = 2) => { const k = Math.min(10, Math.max(2, n || 2)); seno(a, t, 120, 40, 0.5, 0.2 + k * 0.02); N(a, t, 0.35, { vol: 0.08 + k * 0.012, tono: 1.1, tono1: 0.2 });
                               for (let i = 0; i < Math.min(5, k); i++) P(a, t + 0.05 + i * 0.055, H(58 + i * 3), 0.07, { onda: "p25", vol: 0.055 }); },
  onColor:  (a, t) => [72, 76, 79, 84, 88].forEach((n, k) => campana(a, t + k * 0.05, H(n), 0.045, 0.7)),
  onOno:    (a, t) => { [[79, 0], [74, 0.13], [79, 0.26]].forEach(([n, d], k) => { P(a, t + d, H(n), k === 2 ? 0.3 : 0.1, { onda: "p50", vol: 0.1, sus: 0.7 }); P(a, t + d, H(n - 12), k === 2 ? 0.3 : 0.1, { onda: "tri", vol: 0.12 }); });
                        campana(a, t + 0.26, H(91), 0.05, 1); },
  pone:     (a, t) => { soplo(a, t, 0.03, 0.14, { f: 2600, q: 2.5 }); seno(a, t, 1300, 900, 0.05, 0.05, "triangle"); },
  clavo:    (a, t, k = 0) => P(a, t, H(72 + Math.min(16, k || 0)), 0.035, { onda: "p25", vol: 0.035 }),
  cae:      (a, t, v = 0) => { const k = Math.max(0, Math.min(4, v || 0));
                               seno(a, t, 300 - k * 30, 120, 0.12, 0.1);
                               P(a, t, H(79 + k * 3), 0.06 + k * 0.03, { onda: "p50", vol: 0.05, sus: 0.5 });
                               if (k >= 2) P(a, t + 0.07, H(86 + k * 3), 0.12 + k * 0.04, { onda: "p50", vol: 0.05, sus: 0.5 }); },
  /* Basta: la hoja que se da vuelta, el timbre de goma sobre la mesa, el
     lápiz que tilda, la nota adhesiva y el tic del final (`v`: 0 a 1). */
  baHoja:   (a, t) => { soplo(a, t, 0.3, 0.1, { f: 1100, f1: 4200, q: 0.8, ataque: 0.09 }); soplo(a, t + 0.3, 0.09, 0.09, { f: 2600, f1: 900, q: 0.9 }); },
  baSello:  (a, t) => { seno(a, t, 150, 48, 0.28, 0.34); soplo(a, t, 0.09, 0.2, { f: 700, q: 0.7, tipo: "lowpass" }); soplo(a, t + 0.01, 0.03, 0.09, { f: 3000, q: 1.4 }); },
  baLapiz:  (a, t) => { soplo(a, t, 0.05, 0.05, { f: 3800, f1: 2900, q: 2.4 }); soplo(a, t + 0.06, 0.1, 0.06, { f: 2900, f1: 5200, q: 2.4 }); },
  baPega:   (a, t) => { soplo(a, t, 0.03, 0.12, { f: 1700, q: 1.3 }); seno(a, t, 320, 190, 0.06, 0.09, "triangle"); },
  baTic:    (a, t, v = 0.5) => { soplo(a, t, 0.014, 0.06 + 0.05 * v, { f: 2400 + 1400 * v, q: 5 }); seno(a, t, 1100 + 500 * v, 900, 0.03, 0.025 + 0.02 * v, "triangle"); },
  victoria: (a, t) => {
    [[72, 0, .09], [76, .1, .09], [79, .2, .09], [84, .3, .16], [79, .48, .08], [84, .58, .5]]
      .forEach(([n, d, l]) => { P(a, t + d, H(n), l, { vol: 0.09 }); P(a, t + d, H(n - 12), l, { onda: "p12", vol: 0.04 }); });
    P(a, t + 0.3, H(48), 0.8, { onda: "tri", vol: 0.14, sus: 0.9 });
  },
  derrota:  (a, t) => {
    [[67, 0], [66, .16], [65, .32]].forEach(([n, d]) => P(a, t + d, H(n), 0.14, { onda: "p50", vol: 0.07 }));
    P(a, t + 0.48, H(64), 0.6, { onda: "p50", vol: 0.07, vib: 0.02, sus: 0.8 });
    P(a, t + 0.48, H(40), 0.6, { onda: "tri", vol: 0.14, sus: 0.9 });
  }
};

/* Lo único que exportan los juegos. Nunca lanza: ver la decisión 3. */
export function suena(nombre, x) {
  try {
    const a = motor();
    if (!a) return;
    const f = REPERTORIO[nombre];
    if (f && fx()) f(a, a.currentTime + 0.01, x);
  } catch (e) { /* un sonido que falla no puede tumbar una partida */ }
}


/* La música: un reproductor con repertorio.

   Todo lo que suena está en `CANCIONES`: los temas de chip del cancionero
   compartido (`juegos/audio/temas.js`), que toca un `Chip.Reproductor`
   agendando un poco por delante del reloj de audio — el temporizador solo lo
   despierta, no marca el compás, así que un `setInterval` que llega tarde no
   desafina nada —, y dos grabaciones: Midnight Pulse y «Poker Night» de Zane
   Little (opengameart.org, CC0), que un casino pide un piano de bar de fondo.

   Qué suena lo deciden dos cosas. `eleccion` es la de la persona: "auto" (el
   tema de cada juego, y silencio en el vestíbulo — lo de siempre) o el id de
   una canción, que entonces suena en todas partes. `juego` es dónde se está,
   y `null` significa «esta pantalla trae su propia música» (Circuit Breakers
   y los clubes, en su iframe): ahí se calla aunque haya una elección, porque
   dos músicas a la vez no son una elección de nadie.

   `modo` decide qué pasa al acabar una canción elegida: `repite`, `lista`
   (la siguiente del repertorio) o `mezcla` (una al azar). No hay reloj
   propio para eso: un tema de chip avisa con `vueltas` al dar la vuelta a su
   orden, y una grabación cuando `currentTime` vuelve atrás. Un tema de chip
   dura a veces diez segundos, así que no se cambia antes de `MIN_LISTA`.

   `fin` es dónde acaba la grabación de verdad: «Poker Night» termina en seco
   a los 124 s y trae dos segundos y medio de silencio detrás, que en bucle
   eran un hueco en cada vuelta. `loop` no sabe de puntos de corte, así que se
   salta a mano al inicio desde `timeupdate`. `vol` equilibra cada pista con
   los efectos. */
const TEMAS = { ...Temas.temas, tapitas: TAPITAS };
const POKER = { url: "juegos/audio/flip7-poker-night.mp3", fin: 124.3 };
export const GRUPOS = ["De los juegos", "Intensas", "Electrónicas", "Chill y fiesta", "Aventura", "Pokémon"];
export const CANCIONES = [
  { id: "orbita", nombre: "Deriva orbital", grupo: "De los juegos", desc: "Órbita · espacial, con eco", chip: "orbita", juegos: ["orbita"] },
  { id: "cartas", nombre: "Tres elementos", grupo: "De los juegos", desc: "Cartas · taiko y escala japonesa", chip: "cartas", juegos: ["cartas"] },
  { id: "cuadritos", nombre: "Cuadernillo", grupo: "De los juegos", desc: "Cuadritos · alegre, con swing", chip: "cuadritos", juegos: ["cuadritos"] },
  { id: "reversi", nombre: "Clavecín", grupo: "De los juegos", desc: "Reversi · Re menor, casi barroco", chip: "reversi", juegos: ["reversi", "ajedrez"] },
  { id: "cadena", nombre: "Reacción en cadena", grupo: "De los juegos", desc: "Chain Reaction · arpegios que suben", chip: "cadena", juegos: ["cadena"] },
  { id: "catan", nombre: "Tonada de puerto", grupo: "De los juegos", desc: "Catan · marcha con gaita", chip: "catan", juegos: ["catan"] },
  { id: "minas", nombre: "Campo minado", grupo: "De los juegos", desc: "Buscaminas · staccato nervioso", chip: "minas", juegos: ["minas"] },
  { id: "snake", nombre: "Serpiente funk", grupo: "De los juegos", desc: "Snake · bajo con octavas", chip: "snake", juegos: ["snake"] },
  { id: "bbtan", nombre: "Rebote", grupo: "De los juegos", desc: "BBTAN · arcade saltarín", chip: "bbtan", juegos: ["bbtan"] },
  { id: "sudoku", nombre: "Sudoku Arcade", grupo: "De los juegos", desc: "Sudoku · arcade de cuadrícula en Mi mayor", chip: "sudoku", juegos: ["sudoku"] },
  { id: "atasco", nombre: "Hora punta", grupo: "De los juegos", desc: "Atasco · funk de bocinas en Si bemol", chip: "atasco", juegos: ["atasco"] },
  { id: "metrorush-barrio", nombre: "Barrio Estación", grupo: "De los juegos", desc: "Metro Rush · la primera estación, Sol mayor con swing", chip: "metrorush-barrio", juegos: ["metrorush"] },
  { id: "metrorush-ocaso", nombre: "Ocaso", grupo: "De los juegos", desc: "Metro Rush · pulso cuadrado de 8 bits", chip: "metrorush-ocaso" },
  { id: "metrorush-neon", nombre: "Línea Neón", grupo: "De los juegos", desc: "Metro Rush · synthwave con prisa", chip: "metrorush-neon" },
  { id: "metrorush-fantasma", nombre: "Estación Fantasma", grupo: "De los juegos", desc: "Metro Rush · el millón de puntos, Mi frigio", chip: "metrorush-fantasma" },
  { id: "metrorush-invierno", nombre: "Invierno", grupo: "De los juegos", desc: "Metro Rush · cascabeles en La mayor", chip: "metrorush-invierno" },
  { id: "metrorush-oxido", nombre: "Óxido", grupo: "De los juegos", desc: "Metro Rush · más allá del mapa, 150", chip: "metrorush-oxido" },
  { id: "metrorush-fin", nombre: "Fin de la Línea", grupo: "De los juegos", desc: "Metro Rush · el himno de los diez millones", chip: "metrorush-fin" },
  { id: "metrorush-barrio-2", nombre: "Recreo", grupo: "De los juegos", desc: "Metro Rush · Barrio Estación, Re mayor con palmas", chip: "metrorush-barrio-2" },
  { id: "metrorush-barrio-3", nombre: "Bicicleta", grupo: "De los juegos", desc: "Metro Rush · Barrio Estación, bajo que rebota en Fa", chip: "metrorush-barrio-3" },
  { id: "metrorush-ocaso-2", nombre: "Arrebol", grupo: "De los juegos", desc: "Metro Rush · Ocaso, Mi menor de 8 bits", chip: "metrorush-ocaso-2" },
  { id: "metrorush-ocaso-3", nombre: "Última luz", grupo: "De los juegos", desc: "Metro Rush · Ocaso, La menor con prisa", chip: "metrorush-ocaso-3" },
  { id: "metrorush-neon-2", nombre: "Retrovisor", grupo: "De los juegos", desc: "Metro Rush · Línea Neón, synthwave con bombeo", chip: "metrorush-neon-2" },
  { id: "metrorush-neon-3", nombre: "Autopista", grupo: "De los juegos", desc: "Metro Rush · Línea Neón, 808 y bajo que resbala", chip: "metrorush-neon-3" },
  { id: "metrorush-fantasma-2", nombre: "Andén vacío", grupo: "De los juegos", desc: "Metro Rush · Estación Fantasma, Re menor armónico", chip: "metrorush-fantasma-2" },
  { id: "metrorush-fantasma-3", nombre: "Caja de música", grupo: "De los juegos", desc: "Metro Rush · Estación Fantasma, Do# menor", chip: "metrorush-fantasma-3" },
  { id: "metrorush-invierno-2", nombre: "Trineo", grupo: "De los juegos", desc: "Metro Rush · Invierno, cascabeles en Mi mayor", chip: "metrorush-invierno-2" },
  { id: "metrorush-invierno-3", nombre: "Nevada", grupo: "De los juegos", desc: "Metro Rush · Invierno, la más tranquila", chip: "metrorush-invierno-3" },
  { id: "metrorush-oxido-2", nombre: "Fundición", grupo: "De los juegos", desc: "Metro Rush · Óxido, prensa industrial a 156", chip: "metrorush-oxido-2" },
  { id: "metrorush-oxido-3", nombre: "Chatarra", grupo: "De los juegos", desc: "Metro Rush · Óxido, ritmo roto en Sol menor", chip: "metrorush-oxido-3" },
  { id: "metrorush-fin-2", nombre: "Amanecer", grupo: "De los juegos", desc: "Metro Rush · Fin de la Línea, Do mayor", chip: "metrorush-fin-2" },
  { id: "metrorush-fin-3", nombre: "Última vuelta", grupo: "De los juegos", desc: "Metro Rush · Fin de la Línea, himno con palmas", chip: "metrorush-fin-3" },
  // las tres estaciones nuevas de la Línea 3 (Mercado, Cocheras y Muelle), con su tema propio
  { id: "metrorush-mercado", nombre: "Mercado de Farolillos", grupo: "De los juegos", desc: "Metro Rush · feria nocturna en Re mayor con swing", chip: "metrorush-mercado" },
  { id: "metrorush-cocheras", nombre: "Cocheras", grupo: "De los juegos", desc: "Metro Rush · trenes dormidos, Sol menor a 140", chip: "metrorush-cocheras" },
  { id: "metrorush-muelle", nombre: "Muelle", grupo: "De los juegos", desc: "Metro Rush · lluvia y faro, Mi menor con bombeo", chip: "metrorush-muelle" },
  { id: "metrorush-city-sur", nombre: "Barrio Sur", grupo: "De los juegos", desc: "Metro Rush · Subway City, funk de hip-hop soleado", chip: "metrorush-city-sur" },
  { id: "metrorush-city-muelles", nombre: "Los Muelles", grupo: "De los juegos", desc: "Metro Rush · Subway City, groove industrial del puerto", chip: "metrorush-city-muelles" },
  { id: "metrorush-city-bulevar", nombre: "El Bulevar", grupo: "De los juegos", desc: "Metro Rush · Subway City, synthpop del centro", chip: "metrorush-city-bulevar" },
  { id: "metrorush-city-parque", nombre: "El Parque", grupo: "De los juegos", desc: "Metro Rush · Subway City, juguetón con swing", chip: "metrorush-city-parque" },
  { id: "metrorush-city-bajo", nombre: "Bajo la ciudad", grupo: "De los juegos", desc: "Metro Rush · Subway City, drum'n'bass de túnel", chip: "metrorush-city-bajo" },
  // PRO PACMAN: los tres laberintos y la huida de los fantasmas (las cortinas de una vuelta no van en la lista)
  { id: "propac-neon", nombre: "Laberinto Neón", grupo: "De los juegos", desc: "PRO PACMAN · arcade saltarín en Fa mayor", chip: "propac-neon" },
  { id: "propac-circuito", nombre: "Circuito", grupo: "De los juegos", desc: "PRO PACMAN · La menor a contratiempo, 156", chip: "propac-circuito" },
  { id: "propac-reactor", nombre: "Reactor", grupo: "De los juegos", desc: "PRO PACMAN · alarma en Re menor, 164", chip: "propac-reactor" },
  { id: "propac-poder", nombre: "¡A comer fantasmas!", grupo: "De los juegos", desc: "PRO PACMAN · la huida, arpegio nervioso a 186", chip: "propac-poder" },
  // Snake Club 3D: un tema por modo, a 120 (una semicorchea es un paso de la serpiente)
  { id: "snaketd-isla", nombre: "Isla flotante", grupo: "De los juegos", desc: "Snake Club 3D · calipso de marimba en Sol mayor", chip: "snaketd-isla", juegos: ["snaketd"] },
  { id: "snaketd-locura", nombre: "Locura", grupo: "De los juegos", desc: "Snake Club 3D · La frigio dominante, con prisa", chip: "snaketd-locura" },
  { id: "worms-menu", nombre: "Taller", grupo: "De los juegos", desc: "Circuit Breakers · menú", chip: "worms-menu" },
  { id: "worms-combate", nombre: "Al ataque", grupo: "De los juegos", desc: "Circuit Breakers · combate", chip: "worms-combate" },
  { id: "midnight", nombre: "Midnight Pulse", grupo: "De los juegos", desc: "Escondite · grabación", url: "juegos/audio/escondite-midnight-pulse.mp3", vol: 1, juegos: ["escondite"] },
  { id: "poker", nombre: "Poker Night", grupo: "De los juegos", desc: "Zane Little · Flip 7, Cacho, ONO, Presidente, Spicy y el Casino", url: POKER.url, fin: POKER.fin, vol: 0.65, juegos: ["flip7", "cacho", "uno", "presidente", "spicy", "casino"] },
  { id: "topo", nombre: "La Huerta de Abajo", grupo: "De los juegos", desc: "El Topo · silbido de puntillas, Re menor con swing", url: "juegos/topo/audio/partida.mp3", bucle: 82.75862, vol: 0.62, juegos: ["topo"] },
  { id: "topo-reunion", nombre: "¿Quién fue?", grupo: "De los juegos", desc: "El Topo · la reunión, creada en colaboración con ElevenLabs (Eleven Music)", url: "juegos/topo/audio/reunion.mp3", bucle: 41.37678, vol: 0.6 },
  { id: "topo-peligro", nombre: "¡Se apagan las luciérnagas!", grupo: "De los juegos", desc: "El Topo · a correr, 152", url: "juegos/topo/audio/peligro.mp3", bucle: 25.26315, vol: 0.55 },
  { id: "sobrecarga", nombre: "Sobrecarga", grupo: "Intensas", desc: "Drum'n'bass de consola · 172 · Yemas", chip: "sobrecarga", juegos: ["yemas"] },
  { id: "tormenta", nombre: "Tormenta", grupo: "Intensas", desc: "Combate final · tambores y sierra", chip: "tormenta" },
  { id: "tetris-batalla", nombre: "Batalla de bloques", grupo: "Intensas", desc: "Tetris · La menor a 168, bombo que bombea", chip: "tetris-batalla", juegos: ["tetris"] },
  { id: "neon", nombre: "Neón 84", grupo: "Electrónicas", desc: "Synthwave · Tetris Club en solitario", chip: "neon" },
  { id: "pulso", nombre: "Pulso de datos", grupo: "Electrónicas", desc: "Techno con bombeo · 126", chip: "pulso" },
  { id: "lofi", nombre: "Turno de noche", grupo: "Chill y fiesta", desc: "Lo-fi con 808 · estilo Schedule I · Clue", chip: "lofi", juegos: ["clue"] },
  { id: "tapitas", nombre: "Fiesta en la tribuna", grupo: "Chill y fiesta", desc: "Bronces, bombo y palmas de estadio · PRO TAPAGOL", chip: "tapitas", juegos: ["tapitas"] },
  { id: "cumbia", nombre: "Cumbia de la mesa", grupo: "Chill y fiesta", desc: "Cumbia de 8 bits con güiro · Momazo", chip: "cumbia", juegos: ["memazo"] },
  { id: "laboratorio", nombre: "Laboratorio casero", grupo: "Chill y fiesta", desc: "Hip-hop con 808 · estilo Schedule I", chip: "laboratorio" },
  { id: "reparto", nombre: "Reparto nocturno", grupo: "Electrónicas", desc: "Deep house de furgoneta · estilo Schedule I", chip: "reparto" },
  { id: "bossa", nombre: "Bossa de ascensor", grupo: "Chill y fiesta", desc: "Bossa nova con séptimas", chip: "bossa" },
  { id: "reggae", nombre: "Reggae de bits", grupo: "Chill y fiesta", desc: "One drop con eco de dub", chip: "reggae" },
  { id: "aurora", nombre: "Aurora", grupo: "Chill y fiesta", desc: "Ambiente lento, notas largas", chip: "aurora" },
  { id: "turbo", nombre: "Carrera turbo", grupo: "Intensas", desc: "Eurobeat de octavas · 156", chip: "turbo" },
  { id: "surf", nombre: "Ola de 8 bits", grupo: "Aventura", desc: "Surf con trémolo · 168", chip: "surf" },
  { id: "oeste", nombre: "Duelo al sol", grupo: "Aventura", desc: "Western con silbido y galope", chip: "oeste" },
  { id: "mazmorra", nombre: "Mazmorra", grupo: "Aventura", desc: "Do menor armónica, pasos con eco", chip: "mazmorra" },
  { id: "celta", nombre: "Galope celta", grupo: "Aventura", desc: "Giga en Re mixolidio", chip: "celta" },
  /* Homenajes a Rojo Fuego / Verde Hoja: melodías propias con el timbre de
     la GBA, no transcripciones (ver el porqué en `temas.js`). */
  { id: "pk-pueblo", nombre: "Pueblo de partida", grupo: "Pokémon", desc: "Homenaje · el pueblo donde empieza todo", chip: "pk-pueblo" },
  { id: "pk-ruta", nombre: "Hierba alta", grupo: "Pokémon", desc: "Homenaje · de ruta", chip: "pk-ruta" },
  { id: "pk-centro", nombre: "Centro de curación", grupo: "Pokémon", desc: "Homenaje · el Centro Pokémon", chip: "pk-centro" },
  { id: "pk-bosque", nombre: "Bosque espeso", grupo: "Pokémon", desc: "Homenaje · perdido entre árboles", chip: "pk-bosque" },
  { id: "pk-bici", nombre: "Cuesta abajo en bici", grupo: "Pokémon", desc: "Homenaje · la bici", chip: "pk-bici" },
  { id: "pk-salvaje", nombre: "¡Apareció uno salvaje!", grupo: "Pokémon", desc: "Homenaje · combate salvaje", chip: "pk-salvaje" },
  { id: "pk-entrenador", nombre: "Duelo de entrenadores", grupo: "Pokémon", desc: "Homenaje · combate contra entrenador", chip: "pk-entrenador", juegos: ["pokemon"] },
  { id: "pk-gimnasio", nombre: "Líder de gimnasio", grupo: "Pokémon", desc: "Homenaje · el combate de medalla", chip: "pk-gimnasio" }
].filter(c => c.url || TEMAS[c.chip]);
const POR_ID = Object.fromEntries(CANCIONES.map(c => [c.id, c]));
const POR_JUEGO = {};
for (const c of CANCIONES) for (const j of c.juegos || []) POR_JUEGO[j] = c.id;
export const MODOS_LISTA = { repite: "Repetir", lista: "En orden", mezcla: "Aleatorio" };
const MIN_LISTA = 75;   // segundos antes de pasar a la siguiente en lista/mezcla

/* Un juego puede tener más de un tema y pedir otro según lo que pasa
   (`variarMusica`): «callada» es silencio, para que una cortina suene sola. */
const VARIANTES = { topo: { reunion: "topo-reunion", peligro: "topo-peligro", callada: "" } };
let variante = "";
/* Las canciones con `bucle` (segundos que dura la vuelta) no van por <audio>:
   su `loop` deja un hueco en la costura y un tema con pulso lo delata. Se
   decodifican y las repite Web Audio con `loopStart`/`loopEnd`. El archivo
   trae 0,12 s de más a cada lado (COLCHON), así el relleno que agrega el mp3
   no cae nunca dentro de la vuelta. Al cambiar se cruzan, y `lazoPos`
   recuerda dónde iba cada una: tras una reunión el tema sigue donde estaba. */
const COLCHON = 0.12;
const bucles = {}, lazoPos = {};
let lazo = null;
function sueltaLazo() {
  if (!lazo) return;
  const { id, src, g, reloj, t0, dura, a } = lazo;
  clearInterval(reloj);
  lazoPos[id] = (a.currentTime - t0) % dura;
  try { g.gain.setTargetAtTime(0, a.currentTime, 0.12); src.stop(a.currentTime + 0.8); } catch (_) {}
  lazo = null;
}
function tocaLazo(c) {
  const a = contexto();
  if (!a || (lazo && lazo.id === c.id)) return;
  const b = bucles[c.id];
  if (b === undefined) {
    bucles[c.id] = null;
    fetch(c.url).then(r => { if (!r.ok) throw new Error(c.url); return r.arrayBuffer(); })
      .then(x => new Promise((ok, mal) => a.decodeAudioData(x, ok, mal)))
      .then(x => { bucles[c.id] = x; if (sonando === c.id) sincronizaMusica(); })
      .catch(() => { delete bucles[c.id]; });
    return;
  }
  if (!b) return;
  if (!bus) { bus = a.createGain(); bus.connect(a.destination); }
  bus.gain.value = volumen * GANANCIA;
  const src = a.createBufferSource(), g = a.createGain(), pos = lazoPos[c.id] || 0;
  src.buffer = b; src.loop = true; src.loopStart = COLCHON; src.loopEnd = COLCHON + c.bucle;
  g.gain.value = 0; g.gain.setTargetAtTime(c.vol / GANANCIA, a.currentTime, 0.12);
  src.connect(g); g.connect(bus);
  src.start(a.currentTime, COLCHON + pos);
  lazo = { id: c.id, src, g, a, dura: c.bucle, t0: a.currentTime - pos, reloj: setInterval(() => { if (a.currentTime - inicio >= Math.max(MIN_LISTA, c.bucle)) vuelta(); }, 1000) };
}

const pistas = {};
let juego = "", sonando = "", timer = null, desbloqueado = false, rep = null;
let volumen = 0.3, musicaOn = true, eleccion = "auto", modo = "repite";
let ajuste = { tempo: 1, capas: null };
let inicio = 0, vueltasVistas = 0;
let cedida = false;   // YouTube suena (`youtube.js`): la música de la casa calla
const oyentes = new Set();
try {
  musicaOn = localStorage.getItem("jg.musica") !== "0";
  const guardado = localStorage.getItem("jg.volumen");
  if (guardado !== null && Number.isFinite(Number(guardado))) volumen = Math.max(0, Math.min(1, Number(guardado)));
  const c = localStorage.getItem("jg.cancion");
  if (c && (c === "auto" || POR_ID[c])) eleccion = c;
  const m = localStorage.getItem("jg.modoLista");
  if (m && MODOS_LISTA[m]) modo = m;
} catch (_) {}
const GANANCIA = 0.5;
const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
const avisa = () => { const e = estadoMusica(); for (const f of oyentes) { try { f(e); } catch (_) {} } };

export const musicaActiva = () => musicaOn;
export const volumenMusica = () => volumen;
/** Todo lo que el reproductor de la cabecera necesita para pintarse. */
export function estadoMusica() {
  const c = POR_ID[sonando] || null;
  return { on: musicaOn, volumen, eleccion, modo, juego, cancion: c, sonando: !!(c && musicaOn && !cedida && desbloqueado && !document.hidden),
    propia: juego === null, delJuego: POR_ID[POR_JUEGO[juego]] || null, cedida };
}
/** YouTube toma o devuelve el sonido: mientras `on`, la canción de la casa
    no suena, aunque siga elegida, y vuelve sola al cerrarlo. */
export function cederMusica(on) { if (cedida === !!on) return; cedida = !!on; sincronizaMusica(); }
/** Se avisa con cada cambio: canción, pausa, volumen, modo o sitio. Devuelve cómo dejar de oír. */
export function alCambiarMusica(f) { oyentes.add(f); return () => oyentes.delete(f); }

export function configurarMusica(on, v = volumen) {
  musicaOn = !!on; volumen = Math.max(0, Math.min(1, Number(v) || 0));
  guarda("jg.musica", on ? "1" : "0"); guarda("jg.volumen", String(volumen));
  if (bus && ctx) bus.gain.setTargetAtTime(volumen * GANANCIA, ctx.currentTime, 0.05);
  sincronizaMusica();
}
/** "auto" o el id de una canción del repertorio. */
export function elegirCancion(id) {
  if (id !== "auto" && !POR_ID[id]) return;
  eleccion = id; guarda("jg.cancion", id);
  if (!musicaOn) { musicaOn = true; guarda("jg.musica", "1"); }
  sincronizaMusica();
}
export function modoMusica(m) { if (!MODOS_LISTA[m]) return; modo = m; guarda("jg.modoLista", m); avisa(); }
/** ⏭ / ⏮: recorre el repertorio desde lo que suena; en mezcla, al azar. */
export function siguienteCancion(dir = 1) {
  const ids = CANCIONES.map(c => c.id);
  const desde = ids.indexOf(sonando || POR_JUEGO[juego] || (eleccion !== "auto" ? eleccion : ""));
  let sig;
  if (modo === "mezcla" && dir > 0 && ids.length > 1) {
    do sig = ids[Math.floor(Math.random() * ids.length)]; while (sig === ids[desde]);
  } else sig = ids[((desde < 0 ? (dir > 0 ? -1 : 0) : desde) + dir + ids.length) % ids.length];
  elegirCancion(sig);
}

/* Juegos que traen su propia música dentro del marco. `juegos-main.js` los
   ambienta por su nombre en cada repintado como a todos, y eso pisaba el
   `null` que el marco pidió al montarse: una canción elegida sonaba encima. */
const PROPIAS = new Set(["worms", "hero", "cantapollo", "minigolf"]);
/** `null` = esta pantalla trae su propia música; "" = ninguna en particular. */
export function ambientar(j) {
  const siguiente = j === null || PROPIAS.has(j) ? null : (j || "");
  if (juego !== siguiente) { juego = siguiente; variante = ""; ajuste = { tempo: 1, capas: null }; }
  sincronizaMusica();
}
/** El otro tema del mismo juego («reunion», «peligro»…); "" vuelve al suyo.
    Si la persona eligió una canción, manda la suya. */
export function variarMusica(v) {
  if (variante === (v || "")) return;
  variante = v || "";
  sincronizaMusica();
}
/** Lo que el juego sabe y la música no: lo rápido que va y cuánto falta.
    tempo multiplica el bpm; capas pone a 0 o a 1 cada canal (lead, arp, bajo, bat). */
export function ajustarMusica({ tempo, capas } = {}) {
  if (Number.isFinite(tempo)) ajuste.tempo = Math.max(0.5, Math.min(2, tempo));
  if (capas) ajuste.capas = Object.assign({}, ajuste.capas, capas);
  aplicaAjuste();
}
function aplicaAjuste() {
  /* Una grabación no se acelera nota a nota, pero sí entera: el navegador
     conserva el tono al cambiar `playbackRate`, así que el «date prisa» del
     final de partida también llega a ellas. */
  const p = pistas[sonando];
  if (p) try { p.playbackRate = ajuste.tempo; } catch (_) {}
  if (!rep) return;
  rep.tempo = ajuste.tempo;
  rep.capas = Object.assign({ lead: 1, arp: 1, bajo: 1, bat: 1 }, ajuste.capas || {});
}
export function activarAudio() { const antes = desbloqueado; desbloqueado = true; if (!antes) sincronizaMusica(); }
function detenerMusica(olvida) {
  sueltaLazo();
  for (const p of Object.values(pistas)) p.pause();
  clearInterval(timer); timer = null;
  if (rep) {
    try { if (olvida) rep.destruir(); else rep.detener(); } catch (_) {}
    if (olvida) rep = null;
  }
}
/** La canción que toca ahora: la elegida, o la del juego en automático. */
function queSuena() {
  if (juego === null) return "";
  if (eleccion !== "auto") return eleccion;
  const v = VARIANTES[juego];
  if (v && variante in v) return v[variante];
  return POR_JUEGO[juego] || "";
}
/** Al acabar una vuelta: en lista o mezcla, la siguiente. */
function vuelta() {
  if (eleccion === "auto" || modo === "repite") return;
  const a = contexto(), t = a ? a.currentTime : 0;
  if (t - inicio < MIN_LISTA && !pistas[sonando]) return;
  siguienteCancion(1);
}
function sincronizaMusica(reinicia) {
  const id = queSuena();
  if (id !== sonando || reinicia) {
    detenerMusica(true);
    const p = pistas[id];
    if (p) try { p.currentTime = 0; } catch (_) {}
    sonando = id; inicio = ctx ? ctx.currentTime : 0; vueltasVistas = 0;
  }
  avisa();
  if (!sonando || !musicaOn || cedida || !desbloqueado || document.hidden) { detenerMusica(false); return; }
  const c = POR_ID[sonando];
  if (c.bucle) { try { tocaLazo(c); } catch (_) {} return; }
  if (c.url) {
    try {
      let p = pistas[sonando];
      if (!p) {
        p = pistas[sonando] = new Audio(c.url);
        p.loop = true; p.preload = "none";
        let antes = 0;
        p.addEventListener("timeupdate", () => {
          if (c.fin && p.currentTime >= c.fin) p.currentTime = 0;
          if (p.currentTime + 1 < antes && sonando === c.id) { antes = 0; vuelta(); return; }
          antes = p.currentTime;
        });
      }
      p.volume = Math.min(1, volumen * c.vol);
      aplicaAjuste();
      if (p.paused) p.play().catch(() => {});
      /* Las muestras de la mesa se piden con la música, no con el primer
         toc: así ese primero ya suena a madera. */
      if (c.id === "poker") { const a = motor(); if (a) cargaMuestras(a); }
    } catch (_) {}
    return;
  }
  if (timer) return;
  try {
    const a = contexto();
    if (!a) return;
    if (!bus) { bus = a.createGain(); bus.connect(a.destination); }
    bus.gain.value = volumen * GANANCIA;
    if (!rep) { rep = new Chip.Reproductor(a, bus, TEMAS[c.chip]); inicio = a.currentTime; vueltasVistas = 0; }
    aplicaAjuste();
    rep.tick(0.25);
    timer = setInterval(() => {
      try {
        rep.tick(0.25);
        if (rep.vueltas > vueltasVistas) { vueltasVistas = rep.vueltas; vuelta(); }
      } catch (_) { detenerMusica(true); }
    }, 50);
  } catch (_) { detenerMusica(true); }
}
document.addEventListener("visibilitychange", () => sincronizaMusica());
window.addEventListener("pagehide", () => detenerMusica(false));
window.addEventListener("pageshow", () => sincronizaMusica());
