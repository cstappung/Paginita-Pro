// Los retos: un encargo chico por ronda, de cada huevo por su cuenta. Cumplirlo
// paga puntos y cada tres regala una bebida, así una ronda tranquila también
// tiene algo que perseguir. Puro: ni pantalla ni red, se prueba desde Node.
import { ZONAS, ZONA0, zonaDe, zonasActivas } from './mapa.js';

export const CADA = 3; // retos cumplidos por regalo
const S = (n, a, b) => (n === 1 ? a : b);
// n(ronda): cuántos. cuenta(baja, reto): si esa muerte suma.
export const RETOS = {
  cabeza: { n: r => Math.min(10, 2 + r), t: n => `Revienta ${n} a la cabeza`, cuenta: b => b.como === 'c' },
  sarten: { n: r => Math.min(5, 1 + Math.ceil(r / 3)), t: n => `Mata ${n} ${S(n, 'zombie', 'zombies')} con el sartén`, cuenta: b => b.como === 'm' },
  lejos: { n: r => Math.min(8, 1 + r), t: n => `Mata ${n} a más de 12 metros`, cuenta: b => b.dist > 12 },
  racha: { n: r => Math.min(8, 3 + Math.floor(r / 3)), t: n => `Mata ${n} en 10 segundos`, cuenta: () => true, ventana: 10 },
  ileso: { n: r => Math.min(16, 5 + r), t: n => `Mata ${n} seguidos sin que te toquen`, cuenta: () => true, intacto: true },
  asomado: { n: r => Math.min(6, 2 + Math.floor(r / 2)), t: n => `Mata ${n} antes de que crucen la ventana`, cuenta: b => b.asomado },
  estallido: { n: r => Math.min(5, 1 + Math.floor(r / 4)), t: n => `Mata ${n} con una explosión`, cuenta: b => b.como === 'e' },
  zona: { n: r => Math.min(12, 3 + r), t: (n, z) => `Mata ${n} en ${ZONA0 === 'patio' ? ZONAS[z].nombre.toLowerCase() : ZONAS[z].nombre}`, cuenta: (b, q) => zonaDe(b.x, b.z) === q.zona },
};
export const premio = r => Math.min(1500, 200 + 100 * r);

export class Retos {
  constructor(azar = Math.random) { this.azar = azar; this.actual = null; this.hechos = 0; this.ultimo = ''; this.T = 0; }
  // Empieza la ronda r. Devuelve el reto nuevo, o null si esta va sin reto.
  ronda(r, abiertas, { plaga = false, duros = 0, gallinas = 0 } = {}) {
    this.actual = null; if (r < 2) return null;
    let l = plaga ? ['ileso', 'racha'] : Object.keys(RETOS).filter(k => k !== this.ultimo && (k !== 'estallido' || duros + gallinas > 0) && (k !== 'zona' || abiertas.size > 0) && (r > 2 || !['asomado', 'racha'].includes(k)));
    const id = l[Math.floor(this.azar() * l.length) % l.length], R = RETOS[id], q = { id, r, van: 0, n: R.n(r), paga: premio(r), marcas: [], zona: null };
    if (id === 'zona') { l = [...zonasActivas(abiertas)].filter(z => z !== ZONA0); q.zona = l[Math.floor(this.azar() * l.length) % l.length] || ZONA0; }
    q.texto = R.t(q.n, q.zona); this.ultimo = id; return this.actual = q;
  }
  // Una baja propia: {como, dist, x, z, asomado}. Devuelve el reto si se cumplió con ella.
  baja(b) {
    const q = this.actual; if (!q || q.listo || !RETOS[q.id].cuenta(b, q)) return null;
    if (RETOS[q.id].ventana) { q.marcas.push(this.T); q.marcas = q.marcas.filter(t => this.T - t < RETOS[q.id].ventana); q.van = q.marcas.length; } else q.van++;
    if (q.van < q.n) return null; q.listo = true; this.hechos++; return { ...q, regalo: this.hechos % CADA === 0 };
  }
  herido() { const q = this.actual; if (q && !q.listo && RETOS[q.id].intacto) q.van = 0; }
  paso(dt) { this.T += dt; const q = this.actual, v = q && RETOS[q.id].ventana; if (v && !q.listo && q.marcas.length) { q.marcas = q.marcas.filter(t => this.T - t < v); q.van = q.marcas.length; } }
}
