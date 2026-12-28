// Los efectos grabados (carpeta `sonidos/`). Mientras un archivo no llega o si falla, suena el
// mismo efecto hecho con osciladores en `audio.js` o en `armas/sonidos.js`.
// nombre → [tomas, volumen]. Los primeros (voces, puertas, pasos, disparos) salen de `portadas/sonidos-yemas2.cjs`.
export const MUESTRAS = {
  podrido: [4, 0.5], corre: [5, 0.55], ataca: [2, 0.7], avestruz: [2, 0.8], clueca: [2, 1.3], polluelo: [4, 0.2], cacareo: [3, 0.35],
  revienta: [4, 0.75], cabeza: [1, 0.85], grieta: [3, 0.22], mordida: [1, 0.9], sartenazo: [1, 0.7], explosion: [1, 1.1],
  paso: [7, 0.15], puerta: [1, 0.8], energia: [1, 0.8], comprar: [1, 0.5], martillo: [4, 0.6], tabla: [2, 0.7], trampa: [1, 0.7], prensa: [1, 0.8],
  ambiente: [1, 0.5],
  // los disparos son de ElevenLabs, uno por arma; su volumen está puesto a la misma medida que lo de abajo
  't-pistola': [1, 0.8], 't-magnum': [1, 0.92], 't-batidora': [1, 0.62], 't-merengue': [1, 0.7], 't-omelet': [1, 0.76], 't-benedictina': [1, 0.7], 't-docena': [1, 1.01],
  't-escopeta': [1, 1.24], 't-precision': [1, 1.11], 't-lanzador': [1, 1.45], 't-plasma': [1, 0.67], 't-burbujera': [1, 0.52], 't-centella': [1, 0.98],
  // de aquí para abajo, grabaciones reales (`portadas/sonidos-yemas2-reales.py`): la Alborada, el brillo del arma prensada,
  'd-alborada': [1, 0.67], 'd-prensada': [2, 0.22],
  // manos
  'm-sacar': [2, 0.2], 'm-guardar': [2, 0.51], 'm-roce': [3, 0.24], 'm-seco': [3, 0.91], 'm-peine-fuera': [3, 0.9], 'm-peine-fuera-fusil': [2, 0.8],
  'm-peine-dentro': [3, 0.58], 'm-peine-dentro-fusil': [2, 0.57], 'm-corredera-atras': [2, 1.19], 'm-corredera': [3, 0.64], 'm-cerrojo-atras': [2, 0.47],
  'm-cerrojo': [2, 0.77], 'm-cerrojo-atras-precision': [2, 0.59], 'm-cerrojo-precision': [2, 0.57], 'm-cerrojo-sube': [2, 0.43], 'm-cerrojo-baja': [2, 0.4],
  'm-cartucho': [4, 1.17], 'm-bomba-atras': [3, 0.63], 'm-bomba': [3, 0.54], 'm-abre': [1, 0.89], 'm-cierra': [1, 0.7], 'm-vainas': [2, 0.45], 'm-tambor': [1, 0.73],
  'm-palanca': [1, 0.33], 'm-tapa-abre': [1, 0.46], 'm-tapa': [1, 1], 'm-caja': [1, 0.55], 'm-cinta': [2, 0.89], 'm-capsula-fuera': [1, 0.8],
  'm-capsula-dentro': [1, 0.48], 'm-carga-luz': [1, 0.2], 'm-corazon-fuera': [1, 0.22], 'm-corazon-dentro': [1, 0.42], 'm-corcho': [1, 0.34], 'm-glu': [2, 0.46],
  'm-sopla': [1, 0.31], 'm-chispazo': [1, 0.49], 'm-cuerda': [2, 0.7], 'm-seguro': [2, 2.04], 'm-lanza': [2, 0.36], 'm-trago': [2, 0.76],
  // y el cuerpo, los avisos y el Balneario
  salta: [2, 0.36], cae: [3, 0.58], desliza: [2, 0.57], zas: [2, 0.47], sartenpared: [2, 0.56], acierto: [3, 0.54], 'acierto-cabeza': [2, 0.37], nopuedo: [1, 0.34],
  palanca: [1, 0.56], tomar: [1, 0.53], dial: [2, 0.7], latido: [1, 1.04], rayo: [2, 0.78], trueno: [2, 0.95], pompa: [2, 0.84], pisoton: [1, 0.91], camp0: [1, 0.8],
  camp1: [1, 0.81], camp2: [1, 0.82], camp3: [1, 0.8], ronda: [1, 0.64], finronda: [1, 0.52], fin: [1, 0.78], caja: [1, 0.3], reanima: [1, 0.35], aparece: [1, 0.28],
  alma: [1, 0.21], caido: [1, 0.98], beber: [1, 0.53], mejora: [1, 0.31],
};
// La clase de arma elige la toma de las manos (`m-peine-dentro-fusil`) si la hay; el número es la
// velocidad: un arma pesada suena un poco más grave.
export const MANOS = {
  cascarita: ['', 1.04], codorniz: ['', 1], merengue: ['', 1.03], fotonica: ['', 1.02], burbujera: ['', .98], alborada: ['', .92], volcan: ['', .88], centella: ['', .92],
  batidora: ['-fusil', 1.05], benedictina: ['-fusil', 1.04], omelet: ['-fusil', 1], docena: ['-fusil', .92], revuelta: ['', .95], poche: ['-precision', 1],
};
// qué disparo usa cada arma y a qué velocidad
export const TIRO = {
  cascarita: ['t-pistola', 1], codorniz: ['t-magnum', 1], batidora: ['t-batidora', 1], merengue: ['t-merengue', 1.08], omelet: ['t-omelet', 1], benedictina: ['t-benedictina', 1.06],
  docena: ['t-docena', .94], revuelta: ['t-escopeta', 1], poche: ['t-precision', 1], volcan: ['t-lanzador', 1], fotonica: ['t-plasma', 1], burbujera: ['t-burbujera', 1],
  centella: ['t-centella', 1], alborada: ['d-alborada', 1],
};
// un sonido que presta su grabación a otro, a otra velocidad
const PRESTA = { hinchado: ['podrido', .72] };
// el orden en que bajan (primero lo que suena al salir); lo que es de un solo mapa no baja en el otro
const ORDEN = [/^(t-pistola|m-(peine|corredera|seco|sacar|guardar))/, /^(acierto|paso|salta|cae|desliza|zas|ronda|podrido|cabeza|revienta|m-)/, /^[td]-/, /./];
const DE = { balneario: /^(t-burbujera|t-centella|m-chispazo|trueno|pompa|pisoton|camp\d)$/, nidal: /^(d-alborada|m-corazon-.*|ambiente)$/ };
const V = 3;

export class Muestras {
  constructor(mapa = 'nidal') { this.mapa = mapa; this.b = new Map(); this.ult = new Map(); }
  // Baja y descomprime sin esperar el primer gesto: con un contexto que no suena basta, y así el
  // primer tiro ya es el grabado. Son archivos de 10 KB: de a ocho.
  async baja() {
    const C = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!C || this.va) return; this.va = true; const ctx = new C(1, 1, 44100), otro = DE[this.mapa === 'nidal' ? 'balneario' : 'nidal'];
    const cola = Object.entries(MUESTRAS).filter(([n]) => !otro.test(n)).map((x) => [ORDEN.findIndex((o) => o.test(x[0])), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).flatMap(([n, [t]]) => Array.from({ length: t }, (_, i) => [n, i]));
    const uno = async () => { for (let x; (x = cola.shift());) try {
      const r = await fetch(new URL(`../sonidos/${x[0]}-${x[1] + 1}.mp3?v=${V}`, import.meta.url)); if (!r.ok) continue; const m = await r.arrayBuffer();
      const d = await new Promise((si, no) => ctx.decodeAudioData(m, si, no)); let l = this.b.get(x[0]); if (!l) this.b.set(x[0], l = []); l.push([d, golpe(d)]);
    } catch { /* queda el sonido de respaldo */ } };
    await Promise.all(Array.from({ length: 8 }, uno));
  }
  tiene(n) { return this.b.has(PRESTA[n]?.[0] ?? n); }
  // no repite la última toma si hay otra; devuelve null si aún no llegó
  toca(n, sal, k = 1, vel = 1, baile = .05) {
    if (PRESTA[n]) { vel *= PRESTA[n][1]; n = PRESTA[n][0]; }
    const l = this.b.get(n); if (!l) return null; let i = Math.random() * l.length | 0; if (l.length > 1 && i === this.ult.get(n)) i = (i + 1) % l.length; this.ult.set(n, i);
    const c = sal.context, s = c.createBufferSource(), g = s.vol = c.createGain(); s.buffer = l[i][0]; s.playbackRate.value = vel * (1 + (Math.random() - .5) * 2 * baile); g.gain.value = MUESTRAS[n][1] * k;
    s.connect(g).connect(sal); s.onended = () => g.disconnect(); s.start(0, l[i][1]); return s;
  }
}
// El mp3 trae un silencio al comienzo que algunos navegadores no quitan: un tiro 40 ms tarde se siente.
function golpe(d) { const x = d.getChannelData(0), n = Math.min(x.length, d.sampleRate * .07 | 0); let i = 0; while (i < n && Math.abs(x[i]) < .012) i++; return Math.max(0, i - 40) / d.sampleRate; }
