// Los efectos grabados (carpeta `sonidos/`). Son un lujo, no un requisito: se
// bajan después del primer gesto y, mientras un archivo no llega o si falla,
// suena el mismo efecto hecho con osciladores en `audio.js`.
// nombre → [tomas, volumen]. Los archivos salen de `portadas/sonidos-yemas2.cjs`.
export const MUESTRAS = {
  podrido: [4, 0.5], corre: [5, 0.55], ataca: [2, 0.7], avestruz: [2, 0.8], clueca: [2, 1.3], polluelo: [4, 0.2], cacareo: [3, 0.35],
  revienta: [4, 0.75], cabeza: [1, 0.85], grieta: [3, 0.22], mordida: [1, 0.9], sartenazo: [1, 0.7], explosion: [1, 1.1],
  paso: [7, 0.15], puerta: [1, 0.8], energia: [1, 0.8], comprar: [1, 0.5], martillo: [4, 0.6], tabla: [2, 0.7], trampa: [1, 0.7], prensa: [1, 0.8],
  ambiente: [1, 0.5],
  't-pistola': [1, 0.7], 't-magnum': [1, 0.95], 't-subfusil': [1, 0.55], 't-fusil': [1, 0.65], 't-escopeta': [1, 0.95],
  't-precision': [1, 1], 't-lanzador': [1, 0.9], 't-plasma': [1, 0.6],
};
// qué grabación usa cada arma y a qué velocidad: dos armas parecidas comparten
// disparo y se distinguen por el tono. La Alborada se queda con su acorde.
export const TIRO = {
  cascarita: ['t-pistola', 1], codorniz: ['t-magnum', 1], batidora: ['t-subfusil', .94], merengue: ['t-subfusil', 1.14],
  omelet: ['t-fusil', 1], benedictina: ['t-fusil', 1.12], docena: ['t-fusil', .84], revuelta: ['t-escopeta', 1],
  poche: ['t-precision', 1], volcan: ['t-lanzador', 1], fotonica: ['t-plasma', 1],
};
const V = 1;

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
