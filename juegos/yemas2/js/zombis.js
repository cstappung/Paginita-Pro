// La horda, simulada por un solo navegador (el que dirige). Puro: ni pantalla
// ni red, así las pruebas juegan rondas enteras desde Node.
import { VENTANAS, BROTES, TRAMPAS, zonasActivas, zonaDe } from './mapa.js';
// Distancia mínima entre el centro de un zombie y el de un jugador.
export const aire = tipo => (tipo === 'polluelo' ? 0.7 : 0.6 + RADIO[tipo]);
export const CLASES = ['podrido', 'hinchado', 'avestruz', 'polluelo', 'clueca'];
export const ESTADOS = ['anda', 'ataca', 'rompe', 'sube', 'sale', 'muere'];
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
const VIDA = { hinchado: 1.6, avestruz: 14, polluelo: 0.35, clueca: 1 }, RADIO = { podrido: 0.34, hinchado: 0.42, avestruz: 0.62, polluelo: 0.22, clueca: 1.3 };
const MUERDE = { podrido: 45, hinchado: 45, avestruz: 75, polluelo: 30, clueca: 90 }, ALCANCE = { podrido: 1.15, hinchado: 1.25, avestruz: 1.8, polluelo: 0.95, clueca: 3 };
// Desde el suelo alcanzan los pies de quien está subido a algo (mapa.js no deja
// subirse a nada más alto que esto).
export const ALZA = 1.95;
const TARDA = { podrido: 0.85, hinchado: 0.95, avestruz: 1.1, polluelo: 0.55, clueca: 1.5 };

export class Enjambre {
  // avisa(evento): ['k',uid,como,id,x,y,z] muerte, ['b',uid,dano,x,z] mordida, ['x',x,y,z,r,dano] estallido, ['t',ventana] tabla
  constructor({ solidos, caminos, E, avisa = () => {}, azar = Math.random }) {
    Object.assign(this, { s: solidos, c: caminos, E, avisa, azar }); this.l = []; this.n = 1; this.T = 0; this.quedan = 0; this.ronda = 0; this.sig = 0; this.campo = 0; this.senuelos = []; this.trepa = VENTANAS.map(() => 0); this.cong = 0; this.plaga = false; this.jefe = null;
    this.dist = caminos.dist; this.zonas = zonasActivas(E.ab); this.abiertas = -1;
  }
  vivos() { let n = 0; for (const z of this.l) if (z.est !== 'muere') n++; return n; }
  empieza(ronda, jugadores) {
    this.ronda = ronda; this.plaga = esPlaga(ronda); this.sig = 1.5; this.total = this.quedan = this.plaga ? Math.round((8 + ronda * 0.8) * (1 + (jugadores - 1) * 0.5)) : cuantos(ronda, jugadores);
    this.avest = !this.plaga && ronda >= 12 && (ronda - 12) % 4 === 0 ? 1 + (jugadores > 2 ? 1 : 0) : 0;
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
    if (this.plaga) tipo = 'polluelo'; else if (this.avest > 0 && this.quedan < this.total * 0.6) { tipo = 'avestruz'; this.avest--; } else if (this.ronda >= 8 && this.azar() < 0.05) tipo = 'hinchado';
    if (tipo === 'avestruz' && s.v) { const b = BROTES.filter(b => this.zonas.has(b.zona))[0]; if (b) { this.nuevo(tipo, b.x, 0, b.z, { est: 'sale' }); return true; } }
    if (s.b || this.plaga) { const [x, z] = s.b ? [s.b.x, s.b.z] : [s.v.ix, s.v.iz], n = this.c.nodo(x, 0, z); this.nuevo(tipo, x, n < 0 ? 0 : this.c.Y[n], z, { est: 'sale' }); }
    else { const v = s.v, k = this.azar() * 4 - 2; this.nuevo(tipo, v.ox + v.nz * k, 0, v.oz + v.nx * k, { ven: s.i, yaw: Math.atan2(v.nx, v.nz), carril: (this.l.length % 3 - 1) * 0.55 }); }
    return true;
  }
  mata(z, uid, como = 'n') {
    if (z.est === 'muere') return; z.est = 'muere'; z.p = 0; z.hp = 0; z.sp = 0; this.avisa(['k', uid || '', como, z.id, dos(z.x), dos(z.y), dos(z.z), CLASES.indexOf(z.tipo)]);
    if (z.tipo === 'hinchado') this.avisa(['x', dos(z.x), dos(z.y + 0.6), dos(z.z), 3, 55]);
  }
  // Un golpe de alguien. como: n normal, c cabeza, m cuerpo a cuerpo, e estallido, o onda
  golpea(id, dano, como, uid) {
    const z = this.l.find(z => z.id === id); if (!z || z.est === 'muere' || !(dano > 0)) return 0; z.ult = uid;
    if (z.tipo === 'avestruz' && !z.pelado) { if (como === 'c' || como === 'e') { z.casco = (z.casco ?? 1) - dano / (z.max * 0.35); if (z.casco <= 0) z.pelado = 1; } dano *= como === 'o' ? 1 : 0.35; }
    if (z.tipo === 'clueca' && !this.cluecaAbierta) dano *= 0.15;
    if (this.E.fx.mata > 0 && z.tipo !== 'clueca' && z.tipo !== 'avestruz') dano = Infinity;
    z.hp -= dano; z.dan = lim(1 - z.hp / z.max); z.freno = 0.12;
    if (z.hp <= 0) { this.mata(z, uid, como); return 2; }
    if (como === 'e' && z.tipo === 'podrido' && !z.sinPiernas && z.dan > 0.35 && this.azar() < 0.6) { z.sinPiernas = 1; z.vel = 0.9 + this.azar() * 0.4; }
    return 1;
  }
  paso(dt, J) { // J: [{uid,x,y,z,pie}]
    this.T += dt; const E = this.E, pie = J.filter(j => j.pie); if (E.ab.size !== this.abiertas) { this.abiertas = E.ab.size; this.zonas = zonasActivas(E.ab); this.campo = 0; }
    this.senuelos = this.senuelos.filter(s => (s.t -= dt) > 0); if (this.cong > 0) this.cong -= dt;
    if (this.quedan > 0 && pie.length && this.cong <= 0 && (this.sig -= dt) <= 0) {
      if (this.vivos() < (this.plaga ? 8 + pie.length * 2 : VIVOS_MAX) && this.brota(pie)) { this.quedan--; this.sig = this.plaga ? 0.9 : pausaBrote(this.ronda) * (0.7 + this.azar() * 0.6); } else this.sig = 0.4;
    }
    const metas = this.senuelos.length ? this.senuelos : pie;
    if ((this.campo -= dt) <= 0 && metas.length) { this.campo = 0.28; this.c.inunda(metas, this.dist); }
    for (let i = 0; i < this.trepa.length; i++) if (this.trepa[i] > 0) this.trepa[i] -= dt;
    for (const z of this.l) this.uno(z, dt, metas, pie);
    this.separa(dt); this.aparta(dt, pie); this.trampas();
    this.l = this.l.filter(z => z.est !== 'muere' || z.p < DURA_MUERTO);
  }
  uno(z, dt, metas, pie) {
    if (z.freno > 0) z.freno -= dt;
    if (z.est === 'muere') { z.p += dt; const y = this.s.suelo(z.x, z.z, 0.2, z.y + 0.4); if (z.y > y) z.y = Math.max(y, z.y - dt * 5); return; }
    if (z.est === 'sale') { z.p += dt / (z.tipo === 'polluelo' ? 0.5 : 1.7); if (z.p >= 1) { z.est = 'anda'; z.p = 0; } return; }
    if (z.ven != null) return this.ventana(z, dt, pie);
    let m = null, d = 1e9; for (const j of metas) { const e = Math.hypot(j.x - z.x, j.z - z.z) + Math.abs(j.y - z.y) * 2; if (e < d) { d = e; m = j; } }
    if (z.est === 'ataca') {
      const a = z.p; z.p += dt / TARDA[z.tipo]; if (m) this.gira(z, Math.atan2(m.x - z.x, m.z - z.z), dt * 5);
      if (a < 0.5 && z.p >= 0.5) for (const j of pie) if ((z.tipo === 'clueca' || j === m) && this.alcanza(z, j, 0.4)) this.avisa(['b', j.uid, MUERDE[z.tipo], dos(z.x), dos(z.z)]);
      if (z.p >= 1) { z.est = 'anda'; z.p = 0; } z.sp *= 0.8; return;
    }
    if (!m) { z.sp = 0; return; }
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
    if (z.lejos > 5 || z.y < -9) { z.fuera = 1; if (z.tipo === 'clueca') { z.lejos = 0; z.fuera = 0; z.x = 0; z.z = -4; z.y = 0; } }
  }
  ventana(z, dt, pie) {
    const v = VENTANAS[z.ven], E = this.E, c = z.carril || 0, fx = v.x - v.nx * 0.85 + v.nz * c, fz = v.z - v.nz * 0.85 + v.nx * c, yaw = Math.atan2(v.nx, v.nz);
    if (z.est === 'sube') { z.p += dt / (z.vel > 3.5 ? 0.8 : 1.25); const k = lim(z.p); z.x = z.x0 + (v.ix - z.x0) * k; z.z = z.z0 + (v.iz - z.z0) * k; z.y = Math.sin(k * Math.PI) * 0.8; z.yaw = yaw; if (k >= 1) { z.ven = null; z.est = 'anda'; z.p = 0; z.y = 0; z.sp = z.vel * 0.5; } return; }
    const dx = fx - z.x, dz = fz - z.z, d = Math.hypot(dx, dz);
    if (d > 0.12) { z.est = 'anda'; z.sp = z.vel; const m = Math.min(d, z.vel * dt); z.x += dx / d * m; z.z += dz / d * m; this.gira(z, Math.atan2(dx, dz), dt * 6); return; }
    z.sp = 0; this.gira(z, yaw, dt * 8);
    if (E.tb[z.ven] > 0) {
      z.est = 'rompe'; z.p = (z.p + dt / 1.35) % 1; z.tira = (z.tira ?? 0.9 + this.azar() * 0.5) - dt;
      if (z.tira <= 0) { E.tb[z.ven]--; z.tira = Math.max(0.55, 1.7 - this.ronda * 0.05) * (0.8 + this.azar() * 0.5); this.avisa(['t', z.ven]); }
      if ((z.zarpa = (z.zarpa || 1) - dt) <= 0 && E.tb[z.ven] <= 3) { z.zarpa = 1.3; for (const j of pie) if (Math.hypot(j.x - v.x, j.z - v.z) < 1.25 && j.y < 0.6) { this.avisa(['b', j.uid, 30, dos(z.x), dos(z.z)]); break; } }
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
      for (let k = i + 1; k < l.length; k++) { const b = l[k]; if (b.est !== 'anda' && b.est !== 'ataca' || b.ven != null || Math.abs(a.y - b.y) > 1) continue; const dx = b.x - a.x, dz = b.z - a.z, m = RADIO[a.tipo] + RADIO[b.tipo] + 0.06, d = Math.hypot(dx, dz); if (d >= m) continue;
        const e = Math.min(m - d, dt * 3) / 2, ux = d > 1e-3 ? dx / d : 1, uz = d > 1e-3 ? dz / d : 0; this.empuja(a, -ux * e, -uz * e); this.empuja(b, ux * e, uz * e); } }
  }
  // Nadie se mete dentro de un jugador: se le deja aire para que se vea entero.
  aparta(dt, pie) {
    for (const z of this.l) { if (z.est !== 'anda' && z.est !== 'ataca' || z.ven != null) continue; const m = aire(z.tipo);
      for (const j of pie) { if (Math.abs(j.y - z.y) > 1.2) continue; const dx = z.x - j.x, dz = z.z - j.z, d = Math.hypot(dx, dz); if (d >= m) continue; const e = Math.min(m - d, dt * 3.5), k = d > 1e-3 ? e / d : 0; this.empuja(z, k ? dx * k : e, dz * k); } }
  }
  empuja(z, x, zz) { if (z.tipo === 'clueca') return; if (this.s.cabe(z.x + x, z.y + 0.05, z.z + zz, 0.26, 1.2)) { z.x += x; z.z += zz; } }
  trampas() { this.E.tr.forEach((t, i) => { if (t <= 0) return; const p = TRAMPAS[i], g = p.giro % 2; for (const z of this.l) if (z.est !== 'muere' && z.y < 1.5 && Math.abs(g ? z.z - p.z : z.x - p.x) < p.ancho / 2 + 0.1 && Math.abs(g ? z.x - p.x : z.z - p.z) < 0.6 && z.tipo !== 'clueca') { if (z.tipo === 'avestruz') { z.hp -= z.max * 0.012; if (z.hp > 0) continue; } this.mata(z, '', 't'); } }); }
  // Quita a los que se pidió volver a sacar y los devuelve a la cuenta.
  recicla() { let n = 0; this.l = this.l.filter(z => { if (z.fuera && z.est !== 'muere') { n++; return false; } return true; }); this.quedan += n; }
  cierra() { return this.l.map(z => [z.id, CLASES.indexOf(z.tipo), dos(z.x), dos(z.y), dos(z.z), dos(z.yaw), ESTADOS.indexOf(z.est), dos(z.p), dos(z.dan), (z.sinPiernas ? 1 : 0) | (z.pelado ? 2 : 0), dos(z.sp), z.ven ?? -1, Math.min(9e6, Math.round(z.hp)), dos(z.vel)]); }
  // Otro navegador toma el mando con lo último que vio.
  adopta(l) { this.l = []; for (const a of l || []) { const z = abreZombi(a); z.vy = 0; z.lejos = 0; z.des = 0; z.max = Math.max(z.hp, Math.round(z.hp / Math.max(0.05, 1 - z.dan))); z.carril = 0; if (z.est === 'sube') { z.x0 = z.x; z.z0 = z.z; } this.l.push(z); this.n = Math.max(this.n, z.id + 40); } }
}
export function abreZombi(a) { return { id: a[0], tipo: CLASES[a[1]] || 'podrido', x: a[2], y: a[3], z: a[4], yaw: a[5], est: ESTADOS[a[6]] || 'anda', p: a[7], dan: a[8], sinPiernas: a[9] & 1, pelado: a[9] >> 1 & 1, sp: a[10], ven: a[11] < 0 ? null : a[11], hp: a[12], vel: a[13] }; }
