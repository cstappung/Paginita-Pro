// Lo que dice don Anselmo por los altavoces y los sonidos propios de «El
// huevito de la Reina». Las frases salen escritas abajo; los sonidos entran a
// la tabla de audio.js, y si algún día hay una grabación con el mismo nombre
// en sonidos/, suena esa.
import { SONES } from '../audio.js';

// Cada frase se dice una vez por partida, salvo las que llevan ↻.
export const FRASES = {
  luz: ['¿Aló, se escucha? Bendita sea la corriente. Aquí Anselmo, el arponero. Si quieren salir vivos de Cáscara Brava, primero arreglen el faro.'],
  caja: ['Esa caja la cerré yo. La clave la pinté con algas de las que alumbran: un dibujo, un número. Búsquenlos por el pueblo.'],
  cajaya: ['¡Se abrió! Treinta años y todavía gira.'],
  alma: ['Eso, háganlos caer cerca de la piscina. El agua se cobra dieciséis y después devuelve lo que tiene en el fondo.'],
  mitad: ['Va la mitad. Miren las luces del borde.'],
  sube: ['Ahí sube la lente. Mójense nomás.'],
  mirada: ['Eso no es un reflejo: es ella, mirándolos por los espejos. ¡Denle al ojo antes de que parpadee!'],
  trizado: ['Ya no los quiere mirar más. La lente es de ustedes.'],
  lentes: ['Tres de tres. Al faro, y agárrense.'],
  cayo: ['Pobre Almirante. Antes de ser cangrejo era mi capitán.'],
  rayo: ['La sirena está muerta. Para despertarla hace falta un rayo, y yo sé dónde guardar uno: rompan mis botellas y escuchen las boyas.'],
  sirena: ['Cuando toquen la sirena no va a haber vuelta atrás. Compren, carguen y respiren.'],
  cancion1: ['Una. Ahora viene más larga, no me fallen.'],
  cancion2: ['Dos. La última es la que le gusta a ella.'],
  guarda: ['¡Cuidado, eso no es una soga! Rómpanle las tres ampollas seguidas, que si lo dejan tranquilo cicatriza.'],
  cicatriza: ['Cicatrizó. Tienen que ser las tres de corrido.'],
  arpon: ['Mi arpón… Llévenlo al pararrayos de la playa.'],
  chispa: ['¡Se escapa la corriente! Denle a la toma que chispea antes de que reviente.'],
  parte: ['Buena pieza. Va al banco del astillero.'],
  centella: ['La Centella. Con eso sí que nos va a oír.'],
  despierta: ['Ahí viene. Treinta años lleva buscando lo que le robamos.'],
  lona: ['Un huevito. Nada más que eso. Y mi capitán le clavó un arpón cuando vino a pedirlo.'],
  parte1: ['Empújenlo por los rieles hasta el muelle. Quédense cerca y no dejen que se le trepen.'],
  mordido: ['¡Lo están mordiendo! ¡Sáquenselos de encima!'],
  grave: ['¡Se nos quiebra! ¡Todos al carrito!'],
  quebrado: ['Se devolvió solo, del susto. Respiren, que todavía late. Otra vez.'],
  parada1: ['Pasaron la plaza. Se está calmando, ¿lo oyen?'],
  parada2: ['Ya huele a sal. Falta el muelle.'],
  parada3: ['La punta del muelle. Un poco más.'],
  emboscada: ['¡Cangrejos! ¡Rodeen el carrito!'],
  corta: ['¡Un brazo cruzado en el muelle! Esquiven el golpe y denle cuando quede varado.'],
  corta2: ['¡Otro! No sabe que se lo estamos llevando.'],
  reina: ['La Reina de la Marea. No la miren como a un monstruo: es una mamá con un arpón en la frente.'],
  pelea1: ['Cuatro brazos. Fíjense en la franja roja del piso y córranse.'],
  pelea2: ['La luz la encandila. Hay un foco en cada cabina: préndanlo, y cuando abra el ojo, ¡denle!'],
  pelea3: ['¡Ahora se ve el arpón! Aflójenlo. Salten las olas y no dejen solo al huevito.'],
  herida: ['Se hundió. Va a salir por otro lado.'],
  tironea: ['¡Cedió! Otra vez, antes de que se arrepienta.'],
  susto: ['¡El huevito! Si lo muerden, ella aprieta más.'],
  libre: ['Salió… Miren. Ya no está enojada.'],
  pelea4: ['Llévenselo. El último tramo es de ustedes.'],
  orilla: ['Ahora sí. Entréguenselo.'],
  final1: ['Mírenla. Treinta años con el nido incompleto.'],
  final2: ['Buenos días, chiquitito.'],
  final3: ['La marea baja. Y yo me voy con ella. Gracias, cabros.'],
};
export const REPITE = new Set(['mordido', 'grave', 'quebrado', 'cicatriza', 'chispa', 'herida', 'susto']);

// Las que no pueden esperar: callan lo que se estuviera diciendo.
export const URGE = new Set(['guarda', 'chispa', 'despierta', 'lona', 'parte1', 'grave', 'quebrado', 'emboscada', 'corta', 'corta2', 'reina', 'pelea1', 'pelea2', 'pelea3', 'pelea4', 'libre', 'orilla', 'final1', 'final2', 'final3']);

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
