// La horda, simulada por un solo navegador (el que dirige). Puro: ni pantalla
// ni red, así las pruebas juegan rondas enteras desde Node.
import { ID, VENTANAS, BROTES, TRAMPAS, JEFE, zonasActivas, zonaDe } from './mapa.js';
// Distancia mínima entre el centro de un zombie y el de un jugador.
/** Quién salió con casco: lo decide el número, así todos los navegadores ven lo mismo. */
export const conCasco = id => { const s = Math.sin((id + 1) * 91.7 + 12 * 47.3) * 9137.1; return s - Math.floor(s) < 0.22; };
export const aire = tipo => (tipo === 'polluelo' ? 0.7 : tipo === 'avestruz' ? 2.3 : 0.7 + RADIO[tipo]);
// Viajan por número: lo nuevo va al final.
export const CLASES = ['podrido', 'hinchado', 'avestruz', 'polluelo', 'clueca', 'escupidor'];
// carga: avisa que viene lo malo (el avestruz agacha la cabeza, el hinchado se
// infla); embiste: corre derecho; aturde: chocó y está vendido; escupe: a distancia.
// trepa: sube desde el mar hasta el vano; salta: se tira encima (solo en el balneario).
export const ESTADOS = ['anda', 'ataca', 'rompe', 'sube', 'sale', 'muere', 'carga', 'embiste', 'aturde', 'escupe', 'trepa', 'salta', 'burbuja', 'mira'];
export const VIVOS_MAX = 24, DURA_MUERTO = 2.6;
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), dos = n => Math.round(n * 100) / 100;
// Vida, cantidad y paso de cada ronda.
export const vidaZombi = r => Math.round(r < 10 ? 50 + 100 * r : 950 * 1.1 ** (Math.min(r, 90) - 9));
const SOLO = [6, 8, 13, 18, 22, 25, 27, 28, 29, 31];
export function cuantos(r, n = 1) {
  const b = r <= 10 ? SOLO[r - 1] : 31 + (r - 10) * 1.6 + (r - 10) ** 2 * 0.07;
  return Math.round(b * (1 + (n - 1) * lim(0.15 + r * 0.07, 0, 0.7)));
}
export const pausaBrote = r => Math.max(0.12, 2 * 0.93 ** (r - 1));
export function pasoZombi(r, azar) { // m/s
  if (azar < lim(1.05 - r * 0.19)) return 1 + azar * 0.7;
  if (azar < lim(1.75 - r * 0.15)) return 2.5 + azar * 0.6;
  return Math.min(5.7, 4 + azar * 0.7 + r * 0.045);
}
export const esPlaga = r => r >= 5 && r % 6 === 5;
export const esAvestruz = r => r >= 8 && r % 4 === 0;
// Los que corren antes de tiempo: sin ellos las primeras rondas no asustaban a nadie.
const CORREN = { 2: 1, 3: 3, 4: 5 };
const VIDA = { hinchado: 1.6, avestruz: 9, polluelo: 0.35, clueca: 1, escupidor: 0.75 }, RADIO = { podrido: 0.34, hinchado: 0.46, avestruz: 0.62, polluelo: 0.22, clueca: 1.3, escupidor: 0.3 };
const MUERDE = { podrido: 45, hinchado: 45, avestruz: 60, polluelo: 20, clueca: 90, escupidor: 35 }, ALCANCE = { podrido: 1.28, hinchado: 1.35, avestruz: 2.75, polluelo: 0.95, clueca: 3, escupidor: 1.25 };
// Dónde lleva la cabeza el avestruz: [alto, adelante], en metros. Lo usan el
// dibujo (huevos.js) y los tiros (tiros.js), para que se le dé donde se ve.
export function cabezaAve(est, p, baile = 0) {
  const q = lim(p), s = x => x * x * (3 - 2 * x);
  if (est === 'carga') { const k = s(lim(q * 2.2)); return [2.72 - 1.32 * k, 0.5 + 0.72 * k]; }
  if (est === 'embiste') return [1.36, 1.3];
  if (est === 'aturde') return [2.05 + Math.sin(baile * 3.1) * 0.14, 0.62 + Math.cos(baile * 3.1) * 0.2];
  if (est === 'ataca') { const k = q < 0.35 ? -0.35 * s(q / 0.35) : q < 0.52 ? -0.35 + 1.35 * s((q - 0.35) / 0.17) : 1 - s((q - 0.52) / 0.48); return [2.72 - 1.1 * k, 0.5 + 0.95 * k]; }
  return [2.72 + Math.sin(baile * 2) * 0.05, 0.5 + Math.sin(baile * 2 + 1) * 0.09];
}
// Entre todos no muerden al mismo huevo más seguido que esto: rodeado se cae en
// un segundo largo, no en un parpadeo.
export const GRACIA = 0.35;
// Los saltos del balneario: a qué distancia, cuánto duran y qué tan rápido van.
export const SALTO = { polluelo: { min: 1.6, max: 4.2, dura: 0.55, vel: 7.4, cada: 2.6 }, podrido: { min: 2.1, max: 3.9, dura: 0.7, vel: 6.4, cada: 5 }, clueca: { min: 5.5, max: 15, dura: 1.25, vel: 0, cada: 8.5 } };
export const PISOTON = { radio: 6.5, danio: 60, alto: 0.35 }; // la onda del jefe al caer: saltando no toca
// Encerrado por la Burbujera: cuánto dura, a cuánto sube (m/s) y qué tan lejos golpea al reventar.
export const BURBUJA = { dura: 2.7, sube: 1.05, radio: 2.6, toca: 0.95 };
const CABE = new Set(['podrido', 'polluelo', 'hinchado', 'escupidor']);
export const GARGAJO = { vel: 11, g: 9, danio: 25, radio: 1.25 }; // lo que tira el escupidor
// Desde el suelo alcanzan los pies de quien está subido a algo (mapa.js no deja
// subirse a nada más alto que esto).
export const ALZA = 1.95;
const TARDA = { podrido: 0.85, hinchado: 0.95, avestruz: 1.1, polluelo: 0.55, clueca: 1.5, escupidor: 0.85 };

export class Enjambre {
  // avisa(evento): ['k',uid,como,id,x,y,z] muerte, ['b',uid,dano,x,z] mordida, ['x',x,y,z,r,dano] estallido, ['t',ventana] tabla,
  // ['g',x,y,z,vx,vy,vz] escupitajo, ['c',x,y,z] choque del avestruz
  constructor({ solidos, caminos, E, avisa = () => {}, azar = Math.random }) {
    Object.assign(this, { s: solidos, c: caminos, E, avisa, azar }); this.l = []; this.n = 1; this.T = 0; this.quedan = 0; this.ronda = 0; this.sig = 0; this.campo = 0; this.senuelos = []; this.trepa = VENTANAS.map(() => 0); this.cong = 0; this.plaga = false; this.jefe = null; this.gargajos = []; this.mord = new Map(); this.corren = 0;
    this.dist = caminos.dist; this.zonas = zonasActivas(E.ab); this.abiertas = -1;
  }
  vivos() { let n = 0; for (const z of this.l) if (z.est !== 'muere') n++; return n; }
  empieza(ronda, jugadores) {
    this.ronda = ronda; this.plaga = esPlaga(ronda); this.sig = 1.5; this.total = this.quedan = this.plaga ? Math.round((4 + ronda * 0.8) * (1 + (jugadores - 1) * 0.5)) : cuantos(ronda, jugadores);
    this.avest = esAvestruz(ronda) ? 1 + (jugadores > 2 ? 1 : 0) : 0; this.corren = CORREN[ronda] || 0;
  }
  nuevo(tipo, x, y, z, o = {}) {
    const a = this.azar(), v = { id: this.n++, tipo, x, y, z, yaw: a * 6.28, est: 'anda', p: 0, dan: 0, sp: 0, vy: 0, vel: tipo === 'polluelo' ? 5 + a : tipo === 'avestruz' ? 3.4 : tipo === 'clueca' ? 2.6 : pasoZombi(this.ronda, a) * (tipo === 'hinchado' ? 0.75 : 1), des: this.azar() * 2 - 1, lejos: 0, ult: null, ...o };
    v.max = v.hp = o.hp || Math.round(vidaZombi(this.ronda) * (VIDA[tipo] || 1)); this.l.push(v); return v;
  }
  // Entre los cuatro sitios más cercanos a alguien que siga en pie.
  sitio(J) {
    const l = []; if (!J.length) return null;
    VENTANAS.forEach((v, i) => { if (this.zonas.has(v.zona)) l.push({ v, i, x: v.ix, z: v.iz }); });
    BROTES.forEach(b => { if (this.zonas.has(b.zona)) l.push({ b, x: b.x, z: b.z }); });
    const j = J[Math.floor(this.azar() * J.length)];
    for (const s of l) s.d = Math.hypot(s.x - j.x, s.z - j.z) + (s.b ? 5 : 0) + (zonaDe(j.x, j.z) === (s.v || s.b).zona ? 0 : 8) + (this.usado === s.x * 100 + s.z ? 6 : 0);
    l.sort((a, b) => a.d - b.d); const s = l[Math.floor(this.azar() * Math.min(4, l.length))]; if (s) this.usado = s.x * 100 + s.z; return s;
  }
  brota(J) {
    const s = this.sitio(J); if (!s) return false; let tipo = 'podrido';
    if (this.plaga) tipo = 'polluelo'; else if (this.avest > 0 && this.quedan < this.total * 0.6) { tipo = 'avestruz'; this.avest--; } else if (this.ronda >= 6 && this.azar() < 0.07) tipo = 'hinchado'; else if (this.ronda >= 7 && this.azar() < 0.11 && this.l.filter(z => z.tipo === 'escupidor' && z.est !== 'muere').length < 1 + J.length) tipo = 'escupidor';
    const o = {}; if (tipo === 'podrido' && this.corren > 0 && this.quedan < this.total * 0.75) { this.corren--; o.vel = 4 + this.azar() * 0.5; }
    if (tipo === 'avestruz' && s.v) { const b = BROTES.filter(b => this.zonas.has(b.zona))[0]; if (b) { this.nuevo(tipo, b.x, b.y || 0, b.z, { est: 'sale' }); this.avisa(['h', 'avestruz']); return true; } } else if (tipo === 'avestruz') this.avisa(['h', 'avestruz']);
    if (s.b || this.plaga) { const [x, z] = s.b ? [s.b.x, s.b.z] : [s.v.ix, s.v.iz], y = s.b ? s.b.y || 0 : s.v.b, n = this.c.nodo(x, y, z); this.nuevo(tipo, x, n < 0 ? y : this.c.Y[n], z, { est: 'sale', ...o }); }
    else { const v = s.v, carril = (this.l.length % 3 - 1) * 0.55, k = v.hondo ? carril : this.azar() * 4 - 2; this.nuevo(tipo, v.ox + v.nz * k, v.b - v.hondo, v.oz + v.nx * k, { ven: s.i, yaw: Math.atan2(v.nx, v.nz), carril, ...(v.hondo ? { est: 'trepa' } : {}), ...o }); }
    return true;
  }
  mata(z, uid, como = 'n') {
    if (z.est === 'muere') return; z.est = 'muere'; z.p = 0; z.hp = 0; z.sp = 0; this.avisa(['k', uid || '', como, z.id, dos(z.x), dos(z.y), dos(z.z), CLASES.indexOf(z.tipo)]);
    if (z.tipo !== 'hinchado') return; this.avisa(['x', dos(z.x), dos(z.y + 0.6), dos(z.z), 3, 55]);
    // Se lleva a los que tenga pegados: reventarlo en medio del montón paga.
    for (const q of [...this.l]) if (q !== z && q.est !== 'muere' && q.tipo !== 'clueca' && Math.hypot(q.x - z.x, q.y - z.y, q.z - z.z) < 3) this.golpea(q.id, vidaZombi(this.ronda), 'e', uid);
  }
  // Nadie muerde a quien acaban de morder.
  muerde(uid, dano, x, z) { if (this.T - (this.mord.get(uid) ?? -9) < GRACIA) return; this.mord.set(uid, this.T); this.avisa(['b', uid, dano, dos(x), dos(z)]); }
  // Un golpe de alguien. como: n normal, c cabeza, m cuerpo a cuerpo, e estallido, o onda, b burbuja, r rayo
  golpea(id, dano, como, uid) {
    const z = this.l.find(z => z.id === id); if (!z || z.est === 'muere' || !(dano > 0)) return 0; z.ult = uid;
    if (z.est === 'burbuja') { if (como === 'b') return 0; this.pincha(z, uid, como); return 2; } // cualquier golpe la revienta
    if (como === 'b' && CABE.has(z.tipo)) { z.est = 'burbuja'; z.p = 0; z.sp = 0; z.vy = 0; z.ven = null; return 1; }
    if (z.tipo === 'avestruz' && !z.pelado) { if (como === 'c' || como === 'e') { z.casco = (z.casco ?? 1) - dano / (z.max * 0.35); if (z.casco <= 0) z.pelado = 1; } dano *= como === 'o' || como === 'r' || z.est === 'aturde' ? 1 : 0.35; }
    if (como === 'c' && z.tipo === 'podrido' && this.ronda >= 4 && !z.pelado && conCasco(z.id)) { z.pelado = 1; dano *= 0.35; } // el casco se lleva el primer tiro a la cabeza
    if (z.est === 'aturde') dano *= 2;
    if (z.tipo === 'clueca' && !this.cluecaAbierta) dano *= 0.15;
    if (this.E.fx.mata > 0 && z.tipo !== 'clueca' && z.tipo !== 'avestruz') dano = Infinity;
    z.hp -= dano; z.dan = lim(1 - z.hp / z.max); z.freno = 0.12;
    if (z.hp <= 0) { this.mata(z, uid, como); return 2; }
    if ((como === 'r' || como === 'b') && ['anda', 'ataca', 'carga'].includes(z.est) && z.ven == null && z.tipo !== 'clueca') { z.est = 'aturde'; z.p = z.tipo === 'avestruz' ? 0.35 : 0; z.sp = 0; }
    if (como === 'e' && z.tipo === 'podrido' && !z.sinPiernas && z.dan > 0.35 && this.azar() < 0.6) { z.sinPiernas = 1; z.vel = 0.9 + this.azar() * 0.4; }
    return 1;
  }
  // Revienta la burbuja: muere el de adentro y la salpicada golpea (y revienta) a los vecinos.
  pincha(z, uid, como = 'b') {
    const { x, y, z: w } = z, B = BURBUJA; z.est = 'anda'; this.mata(z, uid, como === 'r' ? 'r' : 'b'); this.avisa(['w', dos(x), dos(y + 0.9), dos(w), B.radio]);
    for (const q of [...this.l]) if (q !== z && q.est !== 'muere' && Math.hypot(q.x - x, (q.y - y) * 0.7, q.z - w) < B.radio) this.golpea(q.id, vidaZombi(this.ronda) * 0.75, 'e', uid);
  }
  paso(dt, J) { // J: [{uid,x,y,z,pie}]
    this.T += dt; const E = this.E, pie = J.filter(j => j.pie); if (E.ab.size !== this.abiertas) { this.abiertas = E.ab.size; this.zonas = zonasActivas(E.ab); this.campo = 0; }
    this.senuelos = this.senuelos.filter(s => (s.t -= dt) > 0); if (this.cong > 0) this.cong -= dt;
    if (this.quedan > 0 && pie.length && this.cong <= 0 && (this.sig -= dt) <= 0) {
      if (this.vivos() < (this.plaga ? (this.ronda < 8 ? 5 : 8) + pie.length * 2 : VIVOS_MAX) && this.brota(pie)) { this.quedan--; this.sig = this.plaga ? (this.ronda < 8 ? 1.3 : 0.9) : pausaBrote(this.ronda) * (0.7 + this.azar() * 0.6); } else this.sig = 0.4;
    }
    const metas = this.senuelos.length ? this.senuelos : pie;
    if ((this.campo -= dt) <= 0 && metas.length) { this.campo = 0.28; this.c.inunda(metas, this.dist); }
    for (let i = 0; i < this.trepa.length; i++) if (this.trepa[i] > 0) this.trepa[i] -= dt;
    // Con la ronda ya ganada, los rezagados se apuran: nadie quiere salir a buscarlos.
    if (this.ronda < 6 && !this.quedan && this.vivos() < 3) for (const z of this.l) if (z.tipo === 'podrido' && !z.sinPiernas) z.vel = Math.max(z.vel, 3.2);
    for (const z of this.l) this.uno(z, dt, metas, pie);
    this.vuelan(dt, pie);
    this.separa(dt); this.aparta(dt, pie); this.trampas();
    this.l = this.l.filter(z => z.est !== 'muere' || z.p < DURA_MUERTO);
  }
  uno(z, dt, metas, pie) {
    if (z.freno > 0) z.freno -= dt;
    if (z.est === 'muere') { z.p += dt; const y = this.s.suelo(z.x, z.z, 0.2, z.y + 0.4); if (z.y > y) z.y = Math.max(y, z.y - dt * 5); return; }
    if (z.est === 'sale') { z.p += dt / (z.tipo === 'polluelo' ? 0.5 : 1.7); if (z.p >= 1) { z.est = 'anda'; z.p = 0; } return; }
    // Quieto, mirando: unos segundos (p) o para siempre (p < 0).
    if (z.est === 'mira') { z.sp = 0; let m = z.p < 0 ? this.miran : null, d = 1e9; if (!m) for (const j of pie) { const e = Math.hypot(j.x - z.x, j.z - z.z); if (e < d) { d = e; m = j; } } if (m) this.gira(z, Math.atan2(m.x - z.x, m.z - z.z), dt * 1.6); if (z.p > 0 && (z.p -= dt) <= 0) { z.est = 'anda'; z.p = 0; } return; }
    if (z.est === 'burbuja') {
      z.p += dt / BURBUJA.dura; if (z.p < 0.72 && this.s.ve(z.x, z.y + 1, z.z, z.x, z.y + 2.15, z.z)) z.y += BURBUJA.sube * dt * (0.4 + z.p);
      if (z.p >= 1 || pie.some(j => Math.hypot(j.x - z.x, j.z - z.z) < BURBUJA.toca && Math.abs(j.y - z.y) < 1.3)) this.pincha(z, z.ult || ''); return;
    }
    if (z.ven != null) return this.ventana(z, dt, pie);
    if (z.cd > 0) z.cd -= dt;
    let m = null, d = 1e9; for (const j of metas) { const e = Math.hypot(j.x - z.x, j.z - z.z) + Math.abs(j.y - z.y) * 2 - (j.uid === 'huevo' && z.id % 3 ? 7 : 0); // dos de cada tres prefieren el huevo
      if (e < d) { d = e; m = j; } }
    if (this.especial(z, dt, m, d, pie)) return;
    if (z.est === 'ataca') {
      const a = z.p; z.p += dt / TARDA[z.tipo]; if (m) this.gira(z, Math.atan2(m.x - z.x, m.z - z.z), dt * 5);
      if (a < 0.5 && z.p >= 0.5) for (const j of pie) if ((z.tipo === 'clueca' || j === m) && this.alcanza(z, j, 0.4)) { if (z.tipo === 'clueca') this.avisa(['b', j.uid, MUERDE.clueca, dos(z.x), dos(z.z)]); else this.muerde(j.uid, MUERDE[z.tipo], z.x, z.z); }
      if (z.p >= 1) { z.est = 'anda'; z.p = 0; } z.sp *= 0.8; return;
    }
    if (!m) { z.sp = 0; return; }
    if (z.fila && d < 2.6) { this.gira(z, Math.atan2(m.x - z.x, m.z - z.z), dt * 5); z.sp *= 0.8; return; }
    if (this.alcanza(z, m)) { if (m.uid) { z.est = 'ataca'; z.p = 0; } z.sp = 0; return; }
    // Cerca y a la vista va derecho; si no, por el campo de distancias.
    let tx = m.x, tz = m.z; const n = this.c.nodo(z.x, z.y, z.z), lleg = n >= 0 && this.dist[n] < 1e8;
    if (!(d < 5 && Math.abs(m.y - z.y) < 0.5 && this.derecho(z, m)) && n >= 0) {
      let b = this.c.sigue(n, this.dist); if (b >= 0) { const b2 = this.c.sigue(b, this.dist); if (b2 >= 0 && Math.abs(this.c.Y[b2] - z.y) < 0.6) b = b2; const o = d > 6 ? z.des * 0.16 : 0; tx = this.c.X[b] + o; tz = this.c.Z[b] - o; }
    }
    const vmax = z.vel * (z.freno > 0 && z.tipo === 'podrido' ? 0.35 : 1) * (this.lento || 1), dx = tx - z.x, dz = tz - z.z, h = Math.hypot(dx, dz) || 1; z.sp += (vmax - z.sp) * Math.min(1, dt * 5); this.gira(z, Math.atan2(dx, dz), dt * 7);
    const v = { x: dx / h * z.sp, y: z.vy, z: dz / h * z.sp }, ax = z.x, az = z.z, q = this.s.mueve(z, v, dt, { r: Math.min(0.32, RADIO[z.tipo]), alto: z.sinPiernas ? 0.7 : 1.4, escalon: 0.55, jugador: false, enSuelo: z.vy <= 0 && z.piso !== false }); z.vy = q.suelo ? 0 : v.y; z.piso = q.suelo;
    // Atascado o demasiado lejos: vuelve a salir por otro lado.
    if (Math.hypot(z.x - ax, z.z - az) < z.sp * dt * 0.2 || !lleg) z.lejos += dt; else if (d < 34) z.lejos = Math.max(0, z.lejos - dt * 2); else z.lejos += dt * 0.4;
    if (z.lejos > 5 || z.y < -9) { z.fuera = 1; if (z.tipo === 'clueca') { z.lejos = 0; z.fuera = 0; z.x = JEFE.x; z.z = JEFE.z; z.y = JEFE.y; } }
  }
  // Lo que cada uno hace distinto. Devuelve true si ya se ocupó de él en este paso.
  especial(z, dt, m, d, pie) {
    const mira = k => { if (m) this.gira(z, Math.atan2(m.x - z.x, m.z - z.z), dt * k); };
    if (z.est === 'carga') {
      z.sp = 0; if (z.p < 0.75) mira(7);
      if (z.tipo === 'hinchado') { if ((z.p += dt / 0.95) >= 1) this.mata(z, '', 'n'); return true; }
      if ((z.p += dt / 1.05) >= 1) { z.est = 'embiste'; z.p = 0; z.toco = new Set(); z.queda = lim(d + 4.5, 7, 17); z.ex = Math.sin(z.yaw); z.ez = Math.cos(z.yaw); } return true;
    }
    if (z.est === 'embiste') {
      if (z.ex === undefined) { z.est = 'anda'; return false; } // lo tomó otro navegador a media carrera
      z.sp = Math.min(10.5, z.sp + dt * 40); z.p = (z.p + dt) % 1; const ax = z.x, az = z.z, v = { x: z.ex * z.sp, y: z.vy, z: z.ez * z.sp }, q = this.s.mueve(z, v, dt, { r: 0.5, alto: 1.6, escalon: 0.55, jugador: false, enSuelo: true }); z.vy = q.suelo ? 0 : v.y;
      const a = Math.hypot(z.x - ax, z.z - az); z.queda -= a;
      for (const j of pie) if (!z.toco.has(j.uid) && Math.abs(j.y - z.y) < ALZA && Math.hypot(j.x - z.x, j.z - z.z) < 1.35) { z.toco.add(j.uid); this.avisa(['b', j.uid, MUERDE.avestruz, dos(z.x), dos(z.z)]); }
      for (const q2 of [...this.l]) if (q2 !== z && q2.est !== 'muere' && q2.ven == null && q2.tipo !== 'clueca' && q2.tipo !== 'avestruz' && Math.hypot(q2.x - z.x, q2.z - z.z) < 0.95 && Math.abs(q2.y - z.y) < 1) this.mata(q2, '', 'e');
      if (z.est === 'muere') return true;
      if (a < z.sp * dt * 0.35) { z.est = 'aturde'; z.p = 0; z.sp = 0; z.cd = 3.5; this.avisa(['c', dos(z.x + z.ex * 0.6), dos(z.y), dos(z.z + z.ez * 0.6)]); } else if (z.queda <= 0) { z.est = 'anda'; z.p = 0; z.sp = 1; z.cd = 4.5; } return true;
    }
    if (z.est === 'aturde') { z.sp = 0; if ((z.p += dt / (z.tipo === 'avestruz' ? 2.8 : 1.9)) >= 1) { z.est = 'anda'; z.p = 0; } return true; }
    if (z.est === 'escupe') {
      const a = z.p; z.sp = 0; z.p += dt / 1.15; if (z.p < 0.45) mira(8); if (m && z.p < 0.5) z.blanco = [m.x, m.y + 1.1, m.z];
      if (a < 0.62 && z.p >= 0.62 && z.blanco) this.escupe(z, z.blanco); if (z.p >= 1) { z.est = 'anda'; z.p = 0; z.cd = 2.4 + this.azar(); } return true;
    }
    if (z.est === 'salta') return this.vuela(z, dt, m, pie);
    if (z.est !== 'anda' || !m || !m.uid) return false;
    if (ID === 'balneario' && this.quiereSaltar(z, m, d)) return true;
    if (z.tipo === 'hinchado' && this.alcanza(z, m, 0.7)) { z.est = 'carga'; z.p = 0; return true; }
    if (z.tipo === 'avestruz' && !(z.cd > 0) && d > 3.6 && d < 15 && Math.abs(m.y - z.y) < 0.5 && this.derecho(z, m)) { z.est = 'carga'; z.p = 0; return true; }
    // Escupe tres veces de lejos y después se acerca como los demás: así nadie
    // tiene que ir a buscar al último de la ronda.
    if (z.tipo === 'escupidor' && (z.salivas || 0) < 3 && d > 4 && d < 15 && this.s.ve(z.x, z.y + 1.5, z.z, m.x, m.y + 1.2, m.z)) {
      if (!(z.cd > 0)) { z.est = 'escupe'; z.p = 0; z.salivas = (z.salivas || 0) + 1; return true; } if (d < 11) { z.sp = 0; mira(5); return true; }
    }
    return false;
  }
  // Se abalanza. El cangrejo salta siempre que puede; el ahogado, solo si viene corriendo.
  quiereSaltar(z, m, d) {
    const S = SALTO[z.tipo]; if (!S || z.cd > 0 || z.sinPiernas || z.fila || d < S.min || d > S.max || (z.tipo === 'podrido' && z.vel < 3.4) || Math.abs(m.y - z.y) > 0.5 || !this.derecho(z, m)) return false;
    if (z.tipo === 'podrido' && this.azar() > 0.3) { z.cd = 1.5; return false; } // no todos, ni siempre
    const a = Math.atan2(m.x - z.x, m.z - z.z); z.est = 'salta'; z.p = 0; z.ex = Math.sin(a); z.ez = Math.cos(a); z.toco = new Set(); z.va = z.tipo === 'clueca' ? Math.max(0, d - 2.2) / (S.dura * 0.6) : S.vel; return true;
  }
  vuela(z, dt, m, pie) {
    const S = SALTO[z.tipo], a = z.p; if (!S || z.ex === undefined) { z.est = 'anda'; return false; } z.p += dt / S.dura; this.gira(z, Math.atan2(z.ex, z.ez), dt * 12); const aire = z.p > 0.28 && z.p < 0.88; z.sp = aire ? z.va : 0;
    if (aire) { const v = { x: z.ex * z.va, y: 0, z: z.ez * z.va }; this.s.mueve(z, v, dt, { r: Math.min(0.5, RADIO[z.tipo]), alto: 1.4, escalon: 0.55, jugador: false, enSuelo: true }); }
    if (z.tipo === 'clueca') { if (a < 0.88 && z.p >= 0.88) { this.avisa(['s', dos(z.x), dos(z.y), dos(z.z), PISOTON.radio]); this.piso = true; } }
    else if (aire) for (const j of pie) if (!z.toco.has(j.uid) && Math.abs(j.y - z.y) < 1.2 && Math.hypot(j.x - z.x, j.z - z.z) < 0.95 + RADIO[z.tipo] * 0.6) { z.toco.add(j.uid); this.muerde(j.uid, MUERDE[z.tipo], z.x, z.z); }
    // El que se tiró y no agarró a nadie queda en el suelo un momento.
    if (z.p >= 1) { z.cd = S.cada * (0.8 + this.azar() * 0.4); const erro = z.tipo === 'podrido' && !z.toco.size; z.est = erro ? 'aturde' : 'anda'; z.p = erro ? 0.35 : 0; z.sp = 0; } return true;
  }
  escupe(z, [x, y, w]) {
    const ox = z.x + Math.sin(z.yaw) * 0.5, oy = z.y + 1.35, oz = z.z + Math.cos(z.yaw) * 0.5, dx = x - ox, dz = w - oz, h = Math.hypot(dx, dz) || 1, t = Math.max(0.25, h / GARGAJO.vel), v = [dx / t, (y - oy) / t + GARGAJO.g * t / 2, dz / t];
    this.gargajos.push({ x: ox, y: oy, z: oz, vx: v[0], vy: v[1], vz: v[2], t: 3 }); this.avisa(['g', dos(ox), dos(oy), dos(oz), ...v.map(dos)]);
  }
  // Los escupitajos en el aire: revientan en lo primero que tocan y salpican alrededor.
  vuelan(dt, pie) {
    this.gargajos = this.gargajos.filter(g => {
      const x = g.x, y = g.y, z = g.z; g.vy -= GARGAJO.g * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt; const da = pie.some(j => Math.hypot(j.x - g.x, j.z - g.z) < 0.55 && g.y > j.y && g.y < j.y + 1.8);
      if (!da && (g.t -= dt) > 0 && g.y > -0.5 && this.s.ve(x, y, z, g.x, g.y, g.z)) return true;
      for (const j of pie) if (Math.hypot(j.x - x, j.z - z) < GARGAJO.radio && y > j.y - 0.6 && y < j.y + 2.4) this.muerde(j.uid, GARGAJO.danio, x, z); return false;
    });
  }
  ventana(z, dt, pie) {
    const v = VENTANAS[z.ven], E = this.E, c = z.carril || 0, fx = v.x - v.nx * 0.85 + v.nz * c, fz = v.z - v.nz * 0.85 + v.nx * c, yaw = Math.atan2(v.nx, v.nz);
    if (z.est === 'trepa') { z.p += dt / (z.vel > 3.5 ? 1.2 : 2.1); const k = lim(z.p), q = lim((k - 0.62) / 0.38); z.yaw = yaw; z.sp = 0; z.y = v.b - v.hondo * (1 - lim(k / 0.86)); z.x = v.ox + v.nz * c + (fx - v.ox - v.nz * c) * q; z.z = v.oz + v.nx * c + (fz - v.oz - v.nx * c) * q; if (k >= 1) { z.est = 'anda'; z.p = 0; z.y = v.b; } return; }
    if (z.est === 'sube') { z.p += dt / (z.vel > 3.5 ? 0.8 : 1.25); const k = lim(z.p); z.x = z.x0 + (v.ix - z.x0) * k; z.z = z.z0 + (v.iz - z.z0) * k; z.y = v.b + Math.sin(k * Math.PI) * 0.8; z.yaw = yaw; if (k >= 1) { z.ven = null; z.est = 'anda'; z.p = 0; z.y = v.b; z.sp = z.vel * 0.5; } return; }
    const dx = fx - z.x, dz = fz - z.z, d = Math.hypot(dx, dz);
    if (d > 0.12) { z.est = 'anda'; z.sp = z.vel; const m = Math.min(d, z.vel * dt); z.x += dx / d * m; z.z += dz / d * m; this.gira(z, Math.atan2(dx, dz), dt * 6); return; }
    z.sp = 0; this.gira(z, yaw, dt * 8);
    if (E.tb[z.ven] > 0) {
      z.est = 'rompe'; z.p = (z.p + dt / 1.35) % 1; z.tira = (z.tira ?? 0.9 + this.azar() * 0.5) - dt;
      if (z.tira <= 0) { E.tb[z.ven]--; z.tira = Math.max(0.55, 1.7 - this.ronda * 0.05) * (0.8 + this.azar() * 0.5); this.avisa(['t', z.ven]); }
      if ((z.zarpa = (z.zarpa || 1) - dt) <= 0 && E.tb[z.ven] <= 3) { z.zarpa = 1.3; for (const j of pie) if (Math.hypot(j.x - v.x, j.z - v.z) < 1.25 && j.y < v.b + 0.6) { this.muerde(j.uid, 30, z.x, z.z); break; } }
    } else if (this.trepa[z.ven] <= 0) { this.trepa[z.ven] = 0.75; z.est = 'sube'; z.p = 0; z.x0 = z.x; z.z0 = z.z; } else z.est = 'anda';
  }
  // ¿Lo tiene a mano? Con la distancia por el suelo y la altura aparte: juntas,
  // bastaba subirse a un cajón o parar en la escalera para ser intocable.
  alcanza(z, j, mas = 0) {
    const dy = j.y - z.y, h = Math.hypot(j.x - z.x, j.z - z.z); if (dy > ALZA || dy < -1.5 || h > ALCANCE[z.tipo] + mas + (Math.abs(dy) > 0.45 ? 0.5 : 0)) return false;
    return this.s.ve(z.x, z.y + 1.25, z.z, j.x, j.y + 0.95, j.z) || this.s.ve(z.x, z.y + 1.25, z.z, j.x, j.y + 0.3, j.z);
  }
  // Camino derecho para el cuerpo entero, no solo para la mirada: por el puro
  // centro se quedaban rozando las esquinas.
  derecho(z, m) {
    const dx = m.x - z.x, dz = m.z - z.z, d = Math.hypot(dx, dz) || 1, a = dz / d * 0.3, b = -dx / d * 0.3;
    for (const s of [1, -1]) if (!this.s.ve(z.x + a * s, z.y + 0.6, z.z + b * s, m.x + a * s, m.y + 0.6, m.z + b * s)) return false;
    return true;
  }
  gira(z, a, k) { let d = a - z.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); z.yaw += d * Math.min(1, k); }
  separa(dt) {
    const l = this.l; for (let i = 0; i < l.length; i++) { const a = l[i]; if (a.est !== 'anda' && a.est !== 'ataca' || a.ven != null) continue;
      for (let k = i + 1; k < l.length; k++) { const b = l[k]; if (b.est !== 'anda' && b.est !== 'ataca' || b.ven != null || Math.abs(a.y - b.y) > 1) continue; const dx = b.x - a.x, dz = b.z - a.z, m = RADIO[a.tipo] + RADIO[b.tipo] + (a.tipo === 'polluelo' ? 0.06 : 0.2), d = Math.hypot(dx, dz); if (d >= m) continue;
        const e = Math.min(m - d, dt * 3) / 2, ux = d > 1e-3 ? dx / d : 1, uz = d > 1e-3 ? dz / d : 0; this.empuja(a, -ux * e, -uz * e); this.empuja(b, ux * e, uz * e); } }
  }
  // Nadie se mete dentro de un jugador: se le deja aire para que se vea entero.
  // Y muerden de a tres: el resto espera su turno un paso más atrás (`fila`).
  aparta(dt, pie) {
    for (const z of this.l) z.fila = 0;
    for (const j of pie) this.l.filter(z => (z.tipo === 'podrido' || z.tipo === 'escupidor') && (z.est === 'anda' || z.est === 'ataca') && z.ven == null && Math.abs(j.y - z.y) < 1.2 && Math.hypot(z.x - j.x, z.z - j.z) < 2.6)
      .sort((a, b) => (b.est === 'ataca') - (a.est === 'ataca') || Math.hypot(a.x - j.x, a.z - j.z) - Math.hypot(b.x - j.x, b.z - j.z)).forEach((z, i) => { if (i > 2 && z.est === 'anda') z.fila = 1; });
    for (const z of this.l) { if (z.est !== 'anda' && z.est !== 'ataca' || z.ven != null) continue; const m = aire(z.tipo) + (z.fila ? 0.75 : 0);
      for (const j of pie) { if (Math.abs(j.y - z.y) > 1.2) continue; const dx = z.x - j.x, dz = z.z - j.z, d = Math.hypot(dx, dz); if (d >= m) continue; const e = Math.min(m - d, dt * 3.5), k = d > 1e-3 ? e / d : 0; this.empuja(z, k ? dx * k : e, dz * k); } }
  }
  // El que se levanta bota a los que tenía encima: sin aire, volvía a caer al tiro.
  aparto(x, y, zz, radio = 5) {
    for (const z of this.l) {
      if (z.ven != null || !['anda', 'ataca', 'carga', 'escupe'].includes(z.est) || z.tipo === 'clueca' || Math.abs(z.y - y) > 2) continue; const dx = z.x - x, dz = z.z - zz, d = Math.hypot(dx, dz) || 1e-3; if (d > radio) continue;
      for (let i = 0; i < 10 && d + i * 0.25 < 3.2; i++) this.empuja(z, dx / d * 0.25, dz / d * 0.25); z.est = 'aturde'; z.p = 0; z.sp = 0;
    }
  }
  empuja(z, x, zz) { if (z.tipo === 'clueca') return; if (this.s.cabe(z.x + x, z.y + 0.05, z.z + zz, 0.26, 1.2)) { z.x += x; z.z += zz; } }
  trampas() { this.E.tr.forEach((t, i) => { if (t <= 0) return; const p = TRAMPAS[i], g = p.giro % 2; if (p.tipo === 'sillas') return this.barrenSillas(p); for (const z of this.l) if (z.est !== 'muere' && z.y < 1.5 && Math.abs(g ? z.z - p.z : z.x - p.x) < p.ancho / 2 + 0.1 && Math.abs(g ? z.x - p.x : z.z - p.z) < 0.6 && z.tipo !== 'clueca') { if (z.tipo === 'avestruz') { z.hp -= z.max * 0.012; if (z.hp > 0) continue; } this.mata(z, '', 't'); } }); }
  // Las sillas voladoras: al que esté dentro del ruedo le toca una tarde o temprano.
  barrenSillas(p) { for (const z of this.l) { if (z.est === 'muere' || z.tipo === 'clueca' || z.ven != null || z.y > 1.5) continue; const d = Math.hypot(z.x - p.x, z.z - p.z); if (d > p.r || d < 1.8 || this.azar() > 0.09) continue; if (z.tipo === 'avestruz') { z.hp -= z.max * 0.03; if (z.hp > 0) continue; } this.mata(z, '', 't'); } }
  // Quita a los que se pidió volver a sacar y los devuelve a la cuenta.
  recicla() { let n = 0; this.l = this.l.filter(z => { if (z.fuera && z.est !== 'muere') { n++; return false; } return true; }); this.quedan += n; }
  cierra() { return this.l.map(z => [z.id, CLASES.indexOf(z.tipo), dos(z.x), dos(z.y), dos(z.z), dos(z.yaw), ESTADOS.indexOf(z.est), dos(z.p), dos(z.dan), (z.sinPiernas ? 1 : 0) | (z.pelado ? 2 : 0), dos(z.sp), z.ven ?? -1, Math.min(9e6, Math.round(z.hp)), dos(z.vel)]); }
  // Otro navegador toma el mando con lo último que vio.
  adopta(l) { this.l = []; for (const a of l || []) { const z = abreZombi(a); z.vy = 0; z.lejos = 0; z.des = 0; z.max = Math.max(z.hp, Math.round(z.hp / Math.max(0.05, 1 - z.dan))); z.carril = 0; if (z.est === 'sube') { z.x0 = z.x; z.z0 = z.z; } z.cd = 2; this.l.push(z); this.n = Math.max(this.n, z.id + 40); } }
}
export function abreZombi(a) { return { id: a[0], tipo: CLASES[a[1]] || 'podrido', x: a[2], y: a[3], z: a[4], yaw: a[5], est: ESTADOS[a[6]] || 'anda', p: a[7], dan: a[8], sinPiernas: a[9] & 1, pelado: a[9] >> 1 & 1, sp: a[10], ven: a[11] < 0 ? null : a[11], hp: a[12], vel: a[13] }; }
