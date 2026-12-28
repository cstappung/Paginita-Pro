// Los efectos grabados (carpeta `sonidos/`). Son un lujo, no un requisito: se
// bajan después del primer gesto y, mientras un archivo no llega o si falla,
// suena el mismo efecto hecho con osciladores en `audio.js`.
// nombre → [tomas, volumen]. Los archivos salen de `portadas/sonidos-yemas2.cjs`.
// Van en el orden en que se bajan: primero lo que se oye al empezar a disparar.
export const MUESTRAS = {
  't-pistola': [1, 0.85], 't-magnum': [1, 1.12], 't-batidora': [1, 0.61], 't-merengue': [1, 0.5], 't-omelet': [1, 0.95], 't-benedictina': [1, 0.93], 't-docena': [1, 1.05],
  't-escopeta': [1, 1.3], 't-precision': [1, 1.22], 't-lanzador': [1, 1.15], 't-plasma': [1, 0.88], 't-burbujera': [1, 1.05], 't-centella': [1, 1.2],
  'm-peine-fuera': [1, 0.4], 'm-peine-dentro': [1, 0.44], 'm-cerrojo-atras': [1, 0.53], 'm-cerrojo': [1, 0.62], 'm-corredera-atras': [1, 0.45], 'm-corredera': [1, 0.53], 'm-cartucho': [1, 0.42],
  'm-bomba-atras': [1, 0.65], 'm-bomba': [1, 0.65], 'm-abre': [1, 0.88], 'm-cierra': [1, 0.74], 'm-vainas': [1, 0.6], 'm-tambor': [1, 0.45], 'm-palanca': [1, 0.32], 'm-tapa-abre': [1, 0.52], 'm-tapa': [1, 0.7],
  'm-caja': [1, 0.6], 'm-cinta': [1, 0.55], 'm-sacar': [1, 0.28], 'm-capsula-fuera': [1, 0.75], 'm-capsula-dentro': [1, 0.6], 'm-seco': [1, 0.3], 'm-glu': [1, 0.9], 'm-chispazo': [1, 0.9], 'm-cuerda': [1, 0.36],
  podrido: [4, 0.5], corre: [5, 0.55], ataca: [2, 0.7], avestruz: [2, 0.8], clueca: [2, 1.3], polluelo: [4, 0.2], cacareo: [3, 0.35],
  revienta: [4, 0.75], cabeza: [1, 0.85], grieta: [3, 0.22], mordida: [1, 0.9], sartenazo: [1, 0.7], explosion: [1, 1.1],
  paso: [7, 0.15], puerta: [1, 0.8], energia: [1, 0.8], comprar: [1, 0.5], martillo: [4, 0.6], tabla: [2, 0.7], trampa: [1, 0.7], prensa: [1, 0.8],
  ambiente: [1, 0.5],
};
// qué grabación usa cada arma y a qué velocidad. La Alborada no está: se queda
// con su acorde.
export const TIRO = {
  cascarita: ['t-pistola', 1], codorniz: ['t-magnum', 1], batidora: ['t-batidora', 1], merengue: ['t-merengue', 1.08],
  omelet: ['t-omelet', 1], benedictina: ['t-benedictina', 1.06], docena: ['t-docena', .94], revuelta: ['t-escopeta', 1],
  poche: ['t-precision', 1], volcan: ['t-lanzador', 1], fotonica: ['t-plasma', 1], burbujera: ['t-burbujera', 1], centella: ['t-centella', 1],
};
// lo que hacen las manos: gesto de `armas/guiones.js` → [grabación, velocidad, volumen].
// Un gesto que no está aquí (roce, corcho, carga-luz, el corazón de la Alborada…) sigue sintetizado.
export const MANOS = {
  ...Object.fromEntries(Object.keys(MUESTRAS).filter((n) => n.startsWith('m-')).map((n) => [n.slice(2), [n, 1, 1]])),
  guardar: ['m-sacar', .84, 1], 'cerrojo-sube': ['m-palanca', 1.12, .9], 'cerrojo-baja': ['m-palanca', .9, 1], seguro: ['m-palanca', 1.25, 1.6],
};
const V = 2;

export class Muestras {
  constructor(ctx) { this.ctx = ctx; this.b = new Map(); this.ult = new Map(); }
  // de a tres, para no competir con lo que el juego todavía está bajando
  async baja() {
    const cola = Object.entries(MUESTRAS).flatMap(([n, [t]]) => Array.from({ length: t }, (_, i) => [n, i]));
    const uno = async () => { for (let x; (x = cola.shift());) try {
      const r = await fetch(new URL(`../sonidos/${x[0]}-${x[1] + 1}.mp3?v=${V}`, import.meta.url)); if (!r.ok) continue;
      const d = await this.ctx.decodeAudioData(await r.arrayBuffer()); let l = this.b.get(x[0]); if (!l) this.b.set(x[0], l = []); l.push(d);
    } catch { /* queda el sonido de respaldo */ } };
    await Promise.all([uno(), uno(), uno()]);
  }
  tiene(n) { return this.b.has(n); }
  // no repite la última toma si hay otra; devuelve null si aún no llegó
  toca(n, sal, k = 1, vel = 1, baile = .05) {
    const l = this.b.get(n); if (!l) return null; let i = Math.random() * l.length | 0; if (l.length > 1 && i === this.ult.get(n)) i = (i + 1) % l.length; this.ult.set(n, i);
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = l[i]; s.playbackRate.value = vel * (1 + (Math.random() - .5) * 2 * baile); g.gain.value = MUESTRAS[n][1] * k;
    s.connect(g).connect(sal); s.onended = () => g.disconnect(); s.start(); return s;
  }
}
