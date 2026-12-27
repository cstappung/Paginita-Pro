// Lo que decide el navegador que dirige: rondas, compras compartidas, caja,
// prensa, trampas, mejoras caídas y la misión secreta. Puro, sin pantalla ni
// red: las pruebas juegan la partida entera desde Node.
//
// Los demás piden cosas con un golpe de daño 0 a «p:<qué>:<cuál>» y reciben la
// respuesta como suceso ['ok'|'no', uid, idPedido, dato]. El que pide paga al
// recibir el «ok», nunca antes.
import { ID, VENTANAS, CAJAS, NIDOS, JEFE, FARO, GARRA, LENTES, PARARRAYOS, TRAMPAS, NIVELES, zonasActivas } from './mapa.js';
import { Enjambre, esPlaga, vidaZombi, CLASES } from './zombis.js';
import { TABLAS, estadoVacio, cierraEstado, abreEstado } from './estado.js';
import { ARSENAL } from './arsenal.js';

export const MEJORAS = ['despensa', 'mata', 'doble', 'bomba', 'tablas', 'venta'];
export const DURA_SUCESO = 2.5, GIRA_CAJA = 3.4, OFRECE_CAJA = 10, SE_VA = 3, PRENSA_TARDA = 4, PRENSA_ESPERA = 18;
export const TRAMPA_DURA = 25, TRAMPA_ENFRIA = 45, ALMAS = 18, FORJA = 45, ENTRE_RONDAS = 9, ENTRE_PRIMERAS = 6;
// La caja no da lo que cuelga de la pared más barato ni la Alborada, que se arma.
export const DE_CAJA = { batidora: 3, merengue: 3, omelet: 3, benedictina: 3, revuelta: 3, docena: 3, poche: 3, codorniz: 2, volcan: 2, fotonica: 1, gallina: 2 };
export const deCaja = () => (ID === 'balneario' ? { ...DE_CAJA, burbujera: 2 } : DE_CAJA); // la Centella nunca sale: se gana
const BORDE = 14;
export const FARO_CERCA = 15; // metros

/** El orden en que alumbran las cuatro boyas. Nunca 0123: sería adivinarlo. */
export function cancion(semilla) { let s = (semilla * 48271 + 11) % 2147483647; const l = [0, 1, 2, 3]; do for (let i = 3; i > 0; i--) { s = s * 48271 % 2147483647; const k = s % (i + 1); [l[i], l[k]] = [l[k], l[i]]; } while (l.join('') === '0123'); return l.join(''); }

export class Direccion {
  constructor({ solidos, caminos, azar = Math.random, semilla = 1 }) {
    this.s = solidos; this.azar = azar; this.E = estadoVacio(); this.E.cod = codigo(semilla); this.E.mi.o = cancion(semilla);
    this.h = new Enjambre({ solidos, caminos, E: this.E, azar, avisa: e => this.suceso(e) });
    this.T = 0; this.ev = []; this.nev = 1; this.po = []; this.npo = 1; this.ronda = 0; this.fase = 'pausa'; this.t = 5; this.usos = 0; this.caidas = 0; this.vistos = new Map(); this.guardado = 0;
  }
  suceso(e) {
    this.ev.push([this.nev++, ...e]); this.ev.at(-1).T = this.T;
    if (e[0] === 'k') this.muerto(e);
  }
  // ── pedidos ──
  // Un pedido repetido (la misma marca del mismo jugador) no se atiende dos veces.
  pide(uid, id, que, j) {
    const [c, a, b] = String(que).split(':'), r = this.atiende(uid, c, a, b, j || {});
    if (r === undefined) return; this.suceso([r === false ? 'no' : 'ok', uid, id, r === true || r === false ? c : r]);
  }
  atiende(uid, c, a, b, j) {
    const E = this.E, i = +a;
    switch (c) {
      case 'puerta': if (E.ab.has(a) || a === 'silo') return false; E.ab.add(a); this.s.abre(a); return true;
      case 'luz': if (E.luz) return false; E.luz = 1; this.avanza(1); return true;
      case 'aparto': this.h.aparto(j.x, j.y, j.z); return undefined;
      case 'tabla': if (!(E.tb[i] < TABLAS)) return false; E.tb[i]++; return true;
      case 'caja': return this.abreCaja(uid, a);
      case 'toma': if (E.cj.f !== 2 || E.cj.u !== uid) return false; { const w = E.cj.a; E.cj = { ...E.cj, f: 0, t: 0, a: null, u: null }; return { toma: w }; }
      case 'prensa': { const n = +b || 1; if ((ID === 'nidal' && (!E.luz || !E.ab.has('silo'))) || E.pr.f || !ARSENAL[a] || !ARSENAL[a].mejorada || !(n >= 1 && n <= NIVELES)) return false; E.pr = { f: 1, t: PRENSA_TARDA, a, u: uid, n }; return true; }
      case 'saca': if (E.pr.f !== 2 || E.pr.u !== uid) return false; { const w = E.pr.a, n = E.pr.n || 1; E.pr = { f: 0, t: 0, a: null, u: null }; return { saca: w, n }; }
      case 'trampa': if (!E.luz || E.tr[i] !== 0) return false; E.tr[i] = TRAMPA_DURA; return true;
      // El faro del balneario: tres lentes, aguantar mientras calienta, el Almirante y la sirena.
      case 'lente': if (E.le[i] !== 0) return false; E.le[i] = 1; this.avanza(2); this.suceso(['h', E.le.every(Boolean) ? 'lentes' : 'lente']); return true;
      case 'faro': if (!LENTES.length || !E.luz || E.fa.f || !E.le.every(Boolean)) return false; E.fa = { f: 1, t: FARO.dura }; this.avanza(3); this.suceso(['h', 'faro']); return true;
      case 'sirena': if (ID !== 'balneario' || E.paso !== 8) return false; this.amanece(); return true;
      // La Centella, misión secreta: botellas, campanas, arpón, pararrayos y banco.
      case 'botella': if (!PARARRAYOS || E.mi.b[i] !== 0) return false; E.mi.b[i] = 1; this.suceso(['h', E.mi.b.every(Boolean) ? 'botellas' : 'botella']); return true;
      case 'campana': return this.campana(i);
      case 'arpon': if (E.mi.a !== 1 && E.mi.a !== 4) return false; E.mi.a++; return true;
      case 'clava': if (E.mi.a !== 2 || this.fase === 'jefe') return false; E.mi.a = 3; E.mi.t = PARARRAYOS.dura; this.suceso(['h', 'clava']); return true;
      case 'banco': if (E.mi.a !== 5 || E.mi.m) return false; E.mi.m = 1; this.suceso(['h', 'centella']); return true;
      case 'garra': { if (!GARRA || !E.luz || E.gr === this.ronda) return false; E.gr = this.ronda; const l = MEJORAS.filter(m => m !== 'venta' || this.ronda >= 5), g = GARRA.giro; this.suelta(l[Math.floor(this.azar() * l.length)], GARRA.x + [0, 1, 0, -1][g] * 2.6, GARRA.y || 0, GARRA.z + [1, 0, -1, 0][g] * 2.6); this.caidas--; return true; }
      case 'calor': if (!E.luz || E.cl[i] !== 0) return false; E.cl[i] = 1; if (E.cl.every(Boolean)) { E.ab.add('silo'); this.s.abre('silo'); this.avanza(2); this.suceso(['h', 'silo']); } return true;
      case 'gallinita': if (E.ga[i] !== 0) return false; E.ga[i] = 1; if (E.ga.every(Boolean)) this.suceso(['h', 'cancion']); return true;
      case 'senuelo': { const [x, y, z] = String(a).split(',').map(Number); if (![x, y, z].every(Number.isFinite)) return false; this.h.senuelos.push({ x, y, z, t: Math.min(8, +b || 7) }); this.h.campo = 0; return undefined; }
      // Alborada: tres piezas
      case 'bocina': if (E.pz.bocina !== 0) return false; E.pz.bocina = 1; return true;
      case 'frasco': return this.frasco(i);
      case 'forja': if (!E.luz || E.pz.sol !== 0) return false; E.pz.sol = 1; E.tor = FORJA; this.suceso(['h', 'forja']); return true;
      case 'pieza': { const q = { bocina: 1, diapason: 1, sol: 2 }[a]; if (!q || E.pz[a] !== q) return false; E.pz[a] = q + 1; return { pieza: a }; }
      case 'mesa': if (E.mesa || E.pz.bocina !== 2 || E.pz.diapason !== 2 || E.pz.sol !== 3) return false; E.mesa = 1; this.avanza(3); this.suceso(['h', 'alborada']); this.diales(); return true;
      // El amanecer
      case 'dial': if (E.paso >= 5 || !E.luz || !(i >= 0 && i < 4)) return false; E.di[i] = (E.di[i] + 1) % 12; this.diales(); return true;
      case 'oro': if (E.go[i] !== 1) return false; E.go[i] = 2; if (E.go.every(g => g === 2)) this.avanza(6); return { oro: i };
      case 'incubar': if (E.paso !== 6) return false; this.avanza(7); this.jefe(); return true;
      case 'veleta': if (E.paso !== 8) return false; this.amanece(); return true;
    }
    return false;
  }
  // Se miran al girar uno y al armar la Alborada: quien los dejó listos antes no tiene que repetirlos.
  diales() { const E = this.E; if (E.mesa && E.paso < 5 && E.di.every((d, k) => d === E.cod[k])) { this.avanza(5); this.suceso(['h', 'dial']); } }
  // Las campanas suenan siempre; solo cuentan cuando las boyas ya están cantando.
  campana(i) {
    const m = this.E.mi; if (!PARARRAYOS || !(i >= 0 && i < 4)) return false; const va = m.b.every(Boolean) && !m.a; this.suceso(['m', i, va ? +(+m.o[m.k] === i) : 2]);
    if (va) { m.k = +m.o[m.k] === i ? m.k + 1 : +m.o[0] === i ? 1 : 0; if (m.k === 4) { m.a = 1; m.k = 0; this.suceso(['h', 'arpon']); } } return true;
  }
  // El pararrayos llama al rayo solo mientras alguien lo cuida.
  tormenta(dt, J) {
    const m = this.E.mi, Q = PARARRAYOS; if (this.fase !== 'ronda' || !J.some(j => j.pie && Math.hypot(j.x - Q.x, j.z - Q.z) < Q.r)) return;
    this.h.sig -= dt * 0.8; if (this.h.quedan < 5) { this.h.quedan++; this.h.total++; } if ((m.t -= dt) > 0) return;
    m.t = 0; m.a = 4; this.suceso(['z', Q.x, Q.y, Q.z]); for (const z of [...this.h.l]) if (z.est !== 'muere' && z.tipo !== 'clueca' && Math.hypot(z.x - Q.x, z.z - Q.z) < Q.mata) this.h.mata(z, '', 'r'); this.suceso(['h', 'rayo']);
  }
  avanza(p) { if (p > this.E.paso) this.E.paso = p; }
  // De izquierda a derecha: del que menos líquido tiene al que más (salas.js › frasco).
  frasco(i) { const E = this.E; if (E.pz.diapason !== 0 || !(i >= 0 && i < 3)) return true; if (i === E.jr) { if (++E.jr >= 3) { E.pz.diapason = 1; this.suceso(['h', 'diapason']); } } else E.jr = i === 0 ? 1 : 0; return true; }
  abreCaja(uid, tiene) {
    const E = this.E, cj = E.cj; if (cj.f) return false; const ya = new Set(String(tiene || '').split(','));
    this.usos++; const l = Object.entries(deCaja()).filter(([k]) => !ya.has(k)), tot = l.reduce((s, e) => s + e[1], 0); let q = this.azar() * tot, a = l[0]?.[0] || 'omelet';
    for (const [k, p] of l) if ((q -= p) <= 0) { a = k; break; }
    if (!(E.fx.venta > 0) && this.usos > 3 && this.azar() < Math.min(0.5, 0.12 * (this.usos - 3))) a = 'pluma';
    E.cj = { ...cj, f: 1, t: GIRA_CAJA, a, u: uid }; return true;
  }
  // ── mejoras caídas ──
  muerto([, uid, como, id, x, y, z, tipo]) {
    const E = this.E;
    if (E.paso === 5) NIDOS.forEach((n, i) => { if (E.ni[i] < 1 && Math.hypot(n.x - x, n.z - z) < 7) { E.ni[i] = Math.min(1, E.ni[i] + 1 / ALMAS); this.suceso(['a', i, x, y, z]); if (E.ni[i] > 0.999) { E.ni[i] = 1; E.go[i] = 1; this.suceso(['h', 'nido']); } } });
    if (this.fase === 'jefe' && this.h.jefe && id === this.h.jefe.id) return this.cae();
    if (CLASES[tipo] === 'avestruz' && como !== 'bomba') return this.suelta(E.fx.doble > 0 ? 'despensa' : ['despensa', 'mata', 'doble'][Math.floor(this.azar() * 3)], x, y, z);
    if (como === 't' || como === 'bomba' || this.fase === 'jefe') return;
    if (esPlaga(this.ronda)) { if (!this.h.quedan && !this.h.vivos()) this.suelta('despensa', x, y, z); return; }
    if (this.caidas < 4 && this.azar() < 0.032) { const m = this.azar() < 0.2 ? 'despensa' : MEJORAS[Math.floor(this.azar() * MEJORAS.length)]; this.suelta(m === 'venta' && this.ronda < 5 ? 'doble' : m, x, y, z); }
  }
  suelta(m, x, y, z) { if (!m) return; this.caidas++; this.po.push({ id: this.npo++, m, x, y, z, t: 26 }); }
  aplica(m, uid) {
    const E = this.E; this.suceso(['p', MEJORAS.indexOf(m), uid]);
    if (m === 'mata' || m === 'doble' || m === 'venta') E.fx[m] = 30;
    if (m === 'tablas') E.tb.fill(TABLAS);
    if (m === 'bomba') this.barre('bomba');
  }
  barre(como) { for (const z of this.h.l) if (z.est !== 'muere' && z.tipo !== 'clueca') this.h.mata(z, '', como); }
  // ── La Clueca ──
  jefe() {
    this.guardado = this.h.quedan + this.h.vivos(); this.barre('bomba'); this.h.quedan = 0; this.fase = 'jefe'; this.t = 0; this.cria = 4;
    const n = Math.max(1, this.nj || 1), hp = Math.round(vidaZombi(Math.max(10, this.ronda)) * 22 * (1 + (n - 1) * 0.6));
    this.h.jefe = this.h.nuevo('clueca', JEFE.x, JEFE.y, JEFE.z, { est: 'sale', hp }); this.suceso(['h', 'clueca']);
  }
  cae() { this.h.jefe = null; this.barre('bomba'); this.avanza(8); this.fase = 'ronda'; this.h.quedan = Math.max(4, this.guardado); this.h.sig = 14; this.suelta('despensa', JEFE.x, JEFE.y, JEFE.z + 0.4); this.suceso(['h', 'cayo']); }
  amanece() { const E = this.E; this.avanza(9); E.alba = 1; this.barre('bomba'); this.h.quedan = 0; this.fase = 'pausa'; this.t = 25; this.suceso(['h', 'amanece']); }
  // ── el reloj ── J: [{uid,x,y,z,pie}]
  paso(dt, J) {
    const E = this.E; this.T += dt; this.nj = J.length; this.h.cluecaAbierta = E.cluecaAb > 0;
    this.h.paso(dt, J); this.h.recicla();
    for (const k in E.fx) if (E.fx[k] > 0) E.fx[k] = Math.max(0, E.fx[k] - dt);
    for (let i = 0; i < TRAMPAS.length; i++) if (E.tr[i] > 0) { E.tr[i] -= dt; if (E.tr[i] <= 0) E.tr[i] = -TRAMPA_ENFRIA; } else if (E.tr[i] < 0) E.tr[i] = Math.min(0, E.tr[i] + dt);
    if (E.tor > 0 && (E.tor -= dt) <= 0) { E.tor = 0; E.pz.sol = 2; this.suceso(['h', 'sol']); }
    this.caja(dt); this.prensa(dt); if (E.fa.f === 1) this.calienta(dt, J); if (E.mi.a === 3) this.tormenta(dt, J);
    this.po = this.po.filter(p => { p.t -= dt; const j = J.find(j => j.pie && Math.hypot(j.x - p.x, j.z - p.z) < 1.15 && Math.abs(j.y - p.y) < 1.4); if (j) this.aplica(p.m, j.uid); return !j && p.t > 0; });
    if (this.fase === 'pausa') { if ((this.t -= dt) <= 0) this.nueva(J.length); }
    else if (this.fase === 'ronda') { if (!this.h.quedan && !this.h.vivos()) { this.fase = 'pausa'; this.t = this.ronda < 4 ? ENTRE_PRIMERAS : ENTRE_RONDAS; this.suceso(['f', this.ronda]); } }
    else this.peleaJefe(dt, J);
    this.ev = this.ev.filter(e => this.T - e.T < DURA_SUCESO).slice(-60);
  }
  nueva(n) { this.ronda++; this.caidas = 0; this.fase = 'ronda'; this.h.empieza(this.ronda, Math.max(1, n)); this.suceso(['r', this.ronda, esPlaga(this.ronda) ? 1 : 0]); }
  // La lámpara del faro calienta solo si alguien la cuida; mientras, vienen más.
  calienta(dt, J) {
    const E = this.E; if (this.fase !== 'ronda') return; if (!J.some(j => j.pie && Math.hypot(j.x - FARO.x, j.z - FARO.z) < FARO_CERCA)) return;
    this.h.sig -= dt * 0.8; if (this.h.quedan < 6) { this.h.quedan++; this.h.total++; }
    if ((E.fa.t -= dt) > 0) return; E.fa = { f: 2, t: 0 }; if (!E.ab.has('puente')) { E.ab.add('puente'); this.s.abre('puente'); } this.avanza(7); this.suceso(['h', 'prendido']); this.jefe();
  }
  caja(dt) {
    const cj = this.E.cj; if (!cj.f) return; if ((cj.t -= dt) > 0) return;
    if (cj.f === 1) { if (cj.a === 'pluma') { cj.f = 3; cj.t = SE_VA; this.suceso(['h', 'pluma']); this.suceso(['d', cj.u, 950]); } else { cj.f = 2; cj.t = OFRECE_CAJA; } }
    else if (cj.f === 3) { let s = cj.s; const z = zonasActivas(this.E.ab); while (s === cj.s) s = Math.floor(this.azar() * CAJAS.length); this.E.cj = { s, f: 0, t: 0, a: null, u: null }; this.usos = 0; void z; }
    else this.E.cj = { ...cj, f: 0, t: 0, a: null, u: null };
  }
  prensa(dt) { const p = this.E.pr; if (!p.f || (p.t -= dt) > 0) return; if (p.f === 1) { p.f = 2; p.t = PRENSA_ESPERA; } else this.E.pr = { f: 0, t: 0, a: null, u: null }; }
  peleaJefe(dt, J) {
    const E = this.E, z = this.h.jefe; if (!z) { if (E.paso < 8) this.jefe(); return; }
    // Tras cada pisotón se le ve el pecho pelado unos segundos: ahí duele.
    if (z.est === 'ataca' || z.est === 'salta') this.piso = true; else if (this.piso) { this.piso = false; E.cluecaAb = 3.5; }
    if (!(E.cluecaAb > 0) && (this.sinAbrir = (this.sinAbrir || 0) + dt) > 11) { this.sinAbrir = 0; E.cluecaAb = 3.5; }
    if (E.cluecaAb > 0) { this.sinAbrir = 0; E.cluecaAb = Math.max(0, E.cluecaAb - dt); }
    if ((this.cria -= dt) <= 0) { const pie = J.filter(j => j.pie), furia = z.dan > 0.5; this.cria = furia ? 2.2 : 3.6; if (pie.length && this.h.vivos() < BORDE) { if (this.azar() < 0.55) for (let k = 0; k < (furia ? 3 : 2); k++) this.h.nuevo('polluelo', z.x + this.azar() * 2 - 1, 0, z.z + this.azar() * 2 - 1, { est: 'sale' }); else this.h.brota(pie); } }
  }
  // ── red ──
  cierra() { return { r: this.ronda, f: this.fase, t: +this.t.toFixed(1), q: this.h.quedan, z: this.h.cierra(), e: cierraEstado(this.E), v: this.ev.map(e => [...e]), n: this.nev, o: this.po.map(p => [p.id, MEJORAS.indexOf(p.m), +p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1), Math.ceil(p.t)]), u: this.usos, g: this.guardado }; }
  adopta(b) {
    if (!b) return; const E = abreEstado(b.e); for (const k of Object.keys(this.E)) delete this.E[k]; Object.assign(this.E, E); for (const p of E.ab) this.s.abre(p);
    this.ronda = b.r || 0; this.fase = b.f || 'pausa'; this.t = b.t || 5; this.nev = (b.n || 1) + 50; this.usos = b.u || 0; this.guardado = b.g || 0; this.h.ronda = this.ronda; this.h.plaga = esPlaga(this.ronda); this.h.adopta(b.z); this.h.quedan = b.q || 0; this.h.total = Math.max(1, this.h.quedan);
    this.po = (b.o || []).map(o => ({ id: o[0], m: MEJORAS[o[1]], x: o[2], y: o[3], z: o[4], t: o[5] })); this.npo = 1 + Math.max(0, ...this.po.map(p => p.id)); this.h.jefe = this.h.l.find(z => z.tipo === 'clueca' && z.est !== 'muere') || null;
  }
}
// El código de los cuatro relojes sale de la semilla de la sala; nunca 12.
export function codigo(semilla) { let s = (Math.abs(Math.floor(semilla)) % 2147483646) + 1; return [0, 1, 2, 3].map(() => { for (let k = 0; k < 3; k++) s = s * 16807 % 2147483647; return 1 + s % 11; }); }
export { VENTANAS };
