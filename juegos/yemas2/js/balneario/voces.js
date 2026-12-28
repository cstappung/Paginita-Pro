// Lo que dice la voz de los altavoces y los sonidos propios de «La Ofrenda».
// Las frases salen escritas abajo, con un murmullo de fondo; los sonidos entran
// a la tabla de audio.js, y si algún día hay una grabación con el mismo nombre
// en sonidos/, suena esa.
import { SONES } from '../audio.js';

// La voz dice ser don Anselmo y guía de buena manera, pero no es él: don
// Anselmo se ahogó la primera noche. Cada tanto se le escapa algo («me», «mío»,
// «abajo»), siempre a medias; no explicarlo antes del final.
// [frase, quién]: sin quién, es don Anselmo. '' es la voz sin nombre.
// Cada frase se dice una vez por partida, salvo las de REPITE.
export const FRASES = {
  luz: ['¿Aló? Qué bueno oír pasos. Soy Anselmo, el arponero. Hace frío aquí abajo… aquí arriba, en la cabina. Préndanme el faro y los saco de Cáscara Brava.'],
  caja: ['Alguien la cerró para que nadie la abriera. La clave está pintada por el pueblo, con algas que alumbran: un dibujo, un número.'],
  cajaya: ['Gracias. Treinta años oyéndola desde afuera.'],
  alma: ['Eso, que caigan cerca del agua. La piscina pide dieciséis. No pregunten dieciséis qué.'],
  mitad: ['Van ocho. ¿Se fijaron? Dejaron de gritar.'],
  sube: ['Ahí sube la lente. No miren qué la viene empujando.'],
  mirada: ['Ese no es su reflejo. Los reflejos no pestañean. Dispárenle al ojo antes de que les cuente algo.'],
  trizado: ['Bien. Ya no les va a contar nada.'],
  lentes: ['Las tres. Al faro. Hace tanto que nadie me alumbra.'],
  cayo: ['Pobre capitán. Treinta años cuidando esa puerta, y nunca les pudo decir de qué.'],
  rayo: ['La sirena está muda: él la hizo callar. Para que suene hace falta un rayo. Rompan mis botellas y escuchen las boyas.'],
  sirena: ['Cuando la toquen no hay vuelta atrás. Yo ya no me puedo arrepentir. Ustedes todavía.'],
  cancion1: ['Una. Esa se la cantaban la última noche de verano, para que no llorara en el camino.'],
  cancion2: ['Dos. Falta la que se canta cuando ya no contestan.'],
  guarda: ['No lo quiere soltar. Rómpanle las tres ampollas seguidas o cicatriza.'],
  cicatriza: ['Cicatrizó. Las tres de corrido. No le tengan pena.'],
  arpon: ['Mi arpón. Todavía está tibio. Llévenlo al pararrayos de la playa.'],
  chispa: ['¡Se escapa la corriente! ¡Denle a la toma que chispea!'],
  parte: ['Eso sirve. Al banco del astillero.'],
  centella: ['La Centella. Con eso me van a… nos van a oír.'],
  despierta: ['¿La oyen? No viene por ustedes.'],
  lona: ['El último que quedaba. Lo escondieron debajo de una lona, como si yo no supiera contar.'],
  parte1: ['Llévenlo al mar por los rieles. Quédense cerca. Si golpea desde adentro, no le contesten.'],
  mordido: ['¡Lo están golpeando! ¡Sáquenselos de encima!'],
  grave: ['¡Se quiebra! ¡Todavía no! ¡Todos al carrito!'],
  quebrado: ['Se devolvió solo. A veces no quieren ir. Otra vez.'],
  parada1: ['Cuenten las casas. En cada una hubo una cuna.'],
  parada2: ['Mírenlos bien. No tienen hambre. Nunca tuvieron. Lo que quieren es que ustedes no lleguen.'],
  parada3: ['Ya huele a mar. Por dentro también.'],
  emboscada: ['¡Cangrejos! ¡Rodeen el carrito!'],
  corta: ['Está cruzando un brazo para que no pasen. Esquiven el golpe y denle cuando quede varado.'],
  corta2: ['Otro. Qué porfiada. A ella también la trajeron en ese carrito.'],
  reina: ['La Reina de la Marea. Fue la primera. Era así de chica cuando me la entregaron.'],
  pelea1: ['Cuatro brazos. Fíjense en la franja roja del piso y córranse.'],
  pelea2: ['La luz la ciega. Hay un foco en cada cabina. Cuando abra el ojo, denle.'],
  pelea3: ['Ese fierro se lo clavó mi capitán. Mientras lo tenga puesto, yo no puedo salir. Sáquenselo.'],
  herida: ['Se hundió. Siempre vuelve. No conoce otra parte.'],
  tironea: ['Cedió. Está pidiendo que paren. No le hagan caso.'],
  libre: ['Salió. Ya no la sujeta nada. Ya no me sujeta nada.'],
  pelea4: ['Suelten el carrito. Desde aquí sabe el camino.'],
  orilla: ['Ahí está bien. Y no se den vuelta.'],
  final1: ['Miren cómo lo mira. Treinta años escondiéndomelo.'],
  final2: ['Buenos días, chiquitito.'],
  final3: ['Ella ya puede descansar. Tengo otro.'],
  final4: ['Hola.', ''],
  final5: ['Anselmo se ahogó la primera noche. Me gustó su voz.', ''],
  final6: ['Gracias por abrirme. Nos vemos el próximo verano.', ''],
};
export const REPITE = new Set(['mordido', 'grave', 'quebrado', 'cicatriza', 'chispa', 'herida']);

// Las que no pueden esperar: callan lo que se estuviera diciendo.
export const URGE = new Set(['guarda', 'chispa', 'despierta', 'lona', 'parte1', 'grave', 'quebrado', 'emboscada', 'corta', 'corta2', 'reina', 'pelea1', 'pelea2', 'pelea3', 'pelea4', 'libre', 'orilla', 'final1', 'final2', 'final3', 'final4', 'final5', 'final6']);

/** Cómo suena el murmullo de la próxima frase: segundos y qué tan poco humano va (0 a 1). */
export const VOZ = { dura: 2, raro: 0 };

const R = Math.random, A = (a, b) => a + (b - a) * R();
// Una voz enorme bajo el agua: tres quejidos graves que se deslizan, con su cuerpo y su burbujeo.
function canto(a, s, k, { f = 70, d = 3.4, sube = 1.5, aspera = 0.3 } = {}) {
  const c = a.ctx, t = a.t; for (const [m, g] of [[1, 0.8], [2.01, 0.42], [3.02, 0.2], [4.98, 0.07]]) {
    const o = c.createOscillator(), v = c.createGain(), l = c.createOscillator(), lg = c.createGain(), q = c.createBiquadFilter(); o.type = m > 1 ? 'triangle' : 'sine'; const F = f * m; o.frequency.setValueAtTime(F * 0.8, t); o.frequency.linearRampToValueAtTime(F * sube, t + d * 0.38); o.frequency.linearRampToValueAtTime(F * 0.72, t + d); l.frequency.value = A(4, 6); lg.gain.value = F * 0.018; l.connect(lg).connect(o.frequency);
    q.type = 'lowpass'; q.frequency.setValueAtTime(260, t); q.frequency.linearRampToValueAtTime(1100, t + d * 0.4); q.frequency.linearRampToValueAtTime(240, t + d); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g * k * 0.6, t + d * 0.25); v.gain.setValueAtTime(g * k * 0.6, t + d * 0.55); v.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(q).connect(v).connect(s); o.start(t); l.start(t); o.stop(t + d + 0.1); l.stop(t + d + 0.1);
  } a.ruido({ m: 1, t: 'lowpass', f: [500, 160], d, g: 0.5 * k * aspera * 2, a: d * 0.3 }, s); if (aspera > 0.5) for (let i = 0; i < 26; i++) a.ruido({ t: 'bandpass', f: A(180, 420), q: 5, d: 0.07, g: 0.6 * k, en: d * 0.15 + i * d * 0.022 }, s);
}
const splash = (a, s, k, d = 1.5) => { a.ruido({ t: 'lowpass', f: [3400, 420], d, g: 0.9 * k, a: 0.02 }, s); a.ruido({ m: 1, t: 'lowpass', f: [240, 60], d: d * 0.7, g: 1.4 * k }, s); for (let i = 0; i < 14; i++) a.ruido({ f: A(900, 4200), q: 3, d: A(0.05, 0.16), g: 0.16 * k, en: 0.15 + R() * d * 0.8 }, s); };
const gotitas = (a, s, k, n = 7, f = 700) => { for (let i = 0; i < n; i++) { const q = f * A(0.7, 1.6); a.tono({ f: [q, q * 1.7], d: 0.09, g: 0.12 * k, en: i * A(0.03, 0.07) }, s); } };
Object.assign(SONES, {
  'mq-radio': (a, s, k) => { a.ruido({ f: 1900, q: 1.2, d: 0.1, g: 0.16 * k }, s); a.ruido({ t: 'highpass', f: 2600, d: 0.42, g: 0.05 * k, a: 0.05, en: 0.05 }, s); a.ruido({ f: 1200, q: 5, d: 0.05, g: 0.2 * k, en: 0.02 }, s); },
  // Un murmullo que parece decir la frase: sílabas al azar por el parlante. Mientras más raro, más grave, más lento y con otra voz debajo.
  'mq-voz': (a, s, k) => {
    const { dura, raro } = VOZ, c = a.ctx, f0 = 118 - raro * 46, ab = [[700, 1150], [430, 1900], [300, 2200], [480, 850], [340, 720]], sal = c.createGain(); sal.gain.value = 0.5 * k; const t1 = c.createBiquadFilter(), t2 = c.createBiquadFilter(); t1.type = 'highpass'; t1.frequency.value = 320 - raro * 210; t2.type = 'lowpass'; t2.frequency.value = 2700; sal.connect(t1).connect(t2).connect(s);
    for (let e = 0.12; e < dura;) {
      if (R() < 0.13) { e += A(0.12, 0.3); continue; } const d = A(0.1, 0.2) * (1 + raro * 0.7), v = ab[Math.floor(R() * 5)], caida = 1 - 0.12 * e / dura, f = f0 * caida * A(0.94, 1.1);
      for (const [m, g] of raro > 0.3 ? [[1, 0.5], [0.5, 0.5 * raro], [1.06, 0.3 * raro]] : [[1, 0.5]]) { const o = c.createOscillator(), w = c.createGain(), t = a.t + e; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * m * 1.04, t); o.frequency.linearRampToValueAtTime(f * m * (0.94 - raro * 0.1), t + d); w.gain.setValueAtTime(0.0001, t); w.gain.linearRampToValueAtTime(g, t + d * 0.25); w.gain.linearRampToValueAtTime(0.0001, t + d); o.connect(w); v.forEach((q, i) => { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = q * (1 - raro * 0.16); b.Q.value = 7; w.connect(b); const h = c.createGain(); h.gain.value = i ? 0.5 : 1; b.connect(h).connect(sal); }); o.start(t); o.stop(t + d + 0.02); }
      if (R() < 0.4) a.ruido({ f: A(2200, 3600), q: 2, d: 0.05, g: 0.06 * k, en: e }, s); e += d * A(0.85, 1.15);
    }
  },
  // Tres golpes suaves desde adentro de la cáscara.
  'mq-toc': (a, s, k) => { for (const e of [0, 0.34, 0.68]) { a.tono({ f: [330, 190], d: 0.09, g: 0.5 * k, en: e }, s); a.ruido({ f: 1500, q: 4, d: 0.03, g: 0.4 * k, en: e }, s); } },
  // Todos se callan: un soplo que se va para adentro.
  'mq-calla': (a, s, k) => { a.ruido({ t: 'bandpass', f: [2400, 240], q: 0.8, d: 1.6, g: 0.5 * k, a: 1.3 }, s); a.tono({ f: [58, 41], d: 3, g: 0.7 * k, a: 0.6 }, s); },
  // Lo que hay detrás de la cara tierna.
  'mq-fondo': (a, s, k) => { a.tono({ f: [66, 27], d: 4.2, g: 1.5 * k, a: 0.02 }, s); for (const f of [233, 247, 262, 349, 370]) a.tono({ t: 'sawtooth', f: [f, f * 0.94], d: 3.4, g: 0.07 * k, lp: 900, a: 0.9 }, s); a.ruido({ m: 1, t: 'lowpass', f: [900, 70], d: 2.6, g: 0.9 * k }, s); },
  // El mismo piar, al revés y más grave.
  'mq-oip': (a, s, k) => { for (const [e, f] of [[0, 520], [0.3, 430], [0.62, 300]]) a.tono({ t: 'triangle', f: [f * 1.3, f * 0.8], d: 0.34, g: 0.3 * k, a: 0.24, en: e }, s); },
  'mq-canto': (a, s, k) => canto(a, s, k, { f: 62, d: 5, sube: 1.7, aspera: 0.2 }),
  'mq-ruge': (a, s, k) => canto(a, s, k, { f: 54, d: 2.8, sube: 1.9, aspera: 1 }),
  'mq-gime': (a, s, k) => canto(a, s, k, { f: 104, d: 1.7, sube: 1.35, aspera: 0.6 }),
  'mq-arrulla': (a, s, k) => { canto(a, s, k * 0.8, { f: 98, d: 4.4, sube: 1.26, aspera: 0.08 }); setTimeout(() => canto(a, s, k * 0.6, { f: 147, d: 3.6, sube: 1.12, aspera: 0.05 }), 900); },
  'mq-brota': (a, s, k) => { splash(a, s, k * 1.1, 1.9); canto(a, s, k * 0.35, { f: 88, d: 1.3, aspera: 0.7 }); },
  'mq-azote': (a, s, k) => { a.tono({ f: [95, 28], d: 0.6, g: 1.3 * k }, s); a.ruido({ m: 1, t: 'lowpass', f: [900, 90], d: 0.55, g: 1.6 * k }, s); for (let i = 0; i < 10; i++) a.ruido({ f: A(900, 3200), q: 2, d: 0.05, g: 0.4 * k, en: i * 0.018 }, s); splash(a, s, k * 0.35, 1); },
  'mq-tensa': (a, s, k) => { for (let i = 0; i < 12; i++) a.ruido({ f: 240 + i * 60, q: 9, d: 0.09, g: 0.42 * k, en: i * 0.085 }, s); a.ruido({ t: 'bandpass', f: [200, 900], q: 1.2, d: 1.25, g: 0.4 * k, a: 0.9 }, s); },
  'mq-ampolla': (a, s, k) => { a.ruido({ t: 'lowpass', f: [2600, 260], d: 0.35, g: 1.1 * k }, s); a.tono({ f: [380, 70], d: 0.24, g: 0.6 * k }, s); gotitas(a, s, k * 1.6, 6, 420); },
  'mq-ola': (a, s, k) => { a.ruido({ m: 1, t: 'lowpass', f: [160, 520], d: 3, g: 1.6 * k, a: 1.2 }, s); a.ruido({ t: 'bandpass', f: [500, 1700], q: 0.5, d: 2.8, g: 0.5 * k, a: 1.4 }, s); },
  'mq-moja': (a, s, k) => splash(a, s, k * 0.7, 0.8),
  'mq-escupe': (a, s, k) => { a.ruido({ t: 'lowpass', f: [1500, 220], d: 0.34, g: 1 * k }, s); a.tono({ f: [230, 60], d: 0.3, g: 0.6 * k }, s); },
  'mq-tinta': (a, s, k) => { a.ruido({ t: 'lowpass', f: [1900, 180], d: 0.42, g: 0.9 * k }, s); gotitas(a, s, k, 4, 260); },
  'mq-perilla': (a, s, k) => { for (const e of [0, 0.05]) { a.ruido({ f: 3100, q: 7, d: 0.028, g: 0.6 * k, en: e }, s); a.tono({ f: 620, d: 0.03, g: 0.16 * k, en: e }, s); } },
  'mq-caja': (a, s, k) => { a.ruido({ f: 1500, q: 4, d: 0.06, g: 0.9 * k }, s); a.tono({ f: [140, 70], d: 0.3, g: 0.7 * k, en: 0.12 }, s); a.ruido({ f: [700, 360], q: 8, d: 1.5, g: 0.35 * k, a: 0.4, en: 0.3 }, s); },
  'mq-gota': (a, s, k) => gotitas(a, s, k, 5),
  'mq-sube': (a, s, k) => { splash(a, s, k * 0.7, 2.6); gotitas(a, s, k, 22, 500); },
  'mq-ojo': (a, s, k) => { for (let i = 0; i < 8; i++) a.ruido({ f: A(3000, 7600), q: 9, d: A(0.03, 0.12), g: 0.5 * k, en: i * 0.014 }, s); canto(a, s, k * 0.4, { f: 150, d: 0.7, aspera: 0.8 }); },
  'mq-trizado': (a, s, k) => { for (let i = 0; i < 34; i++) a.ruido({ f: A(2400, 8800), q: 11, d: A(0.04, 0.22), g: 0.45 * k, en: R() * 0.9 }, s); canto(a, s, k * 0.6, { f: 120, d: 1.4, aspera: 0.9 }); },
  'mq-foco': (a, s, k) => { a.ruido({ f: 1100, q: 3, d: 0.07, g: 1.1 * k }, s); a.tono({ t: 'sawtooth', f: [48, 100], d: 1.3, g: 0.3 * k, lp: 640, a: 0.2 }, s); },
  'mq-huevo': (a, s, k) => { for (let i = 0; i < 5; i++) a.ruido({ f: A(2100, 4400), q: 6, d: 0.035, g: 0.6 * k, en: i * 0.022 }, s); a.tono({ f: [900, 620], d: 0.2, g: 0.22 * k, en: 0.05 }, s); a.tono({ f: [820, 540], d: 0.24, g: 0.2 * k, en: 0.22 }, s); },
  'mq-pio': (a, s, k) => { for (const [e, f] of [[0, 1050], [0.16, 1240], [0.36, 1420]]) a.tono({ t: 'triangle', f: [f, f * 1.25], d: 0.15, g: 0.26 * k, a: 0.02, en: e }, s); gotitas(a, s, k * 0.7, 3, 1100); },
  'mq-parada': (a, s, k) => { for (const [e, f] of [[0, 392], [0.11, 494], [0.22, 587], [0.36, 784]]) for (const [m, g] of [[1, 0.34], [2.76, 0.08]]) a.tono({ f: f * m, d: 1.3 / m, g: g * k, en: e }, s); },
  'mq-riel': (a, s, k) => { a.ruido({ f: 760, q: 7, d: 0.07, g: 0.42 * k }, s); a.ruido({ f: 1900, q: 10, d: 0.05, g: 0.2 * k, en: 0.09 }, s); },
  'mq-sirena': (a, s, k) => { for (const [m, g] of [[1, 0.42], [1.005, 0.36], [2, 0.12]]) { const c = a.ctx, t = a.t, o = c.createOscillator(), v = c.createGain(), q = c.createBiquadFilter(); o.type = 'sawtooth'; q.type = 'lowpass'; q.frequency.value = 1300; o.frequency.setValueAtTime(110 * m, t); o.frequency.exponentialRampToValueAtTime(430 * m, t + 2.2); o.frequency.setValueAtTime(430 * m, t + 3.4); o.frequency.exponentialRampToValueAtTime(100 * m, t + 6.4); v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g * k, t + 0.8); v.gain.setValueAtTime(g * k, t + 4); v.gain.exponentialRampToValueAtTime(0.0001, t + 6.5); o.connect(q).connect(v).connect(s); o.start(t); o.stop(t + 6.6); } },
  'mq-arranca': (a, s, k) => { a.ruido({ f: [500, 3000], q: 6, d: 0.7, g: 0.9 * k }, s); a.tono({ t: 'sawtooth', f: [420, 1500], d: 0.5, g: 0.2 * k, lp: 2600 }, s); splash(a, s, k * 0.6, 1); },
});
