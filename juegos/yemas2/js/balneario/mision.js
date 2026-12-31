// Las reglas de «La Ofrenda», la misión del Balneario. Las mueve
// el navegador que dirige, dentro de Direccion; todo lo que hay que recordar
// vive en E.mq, así otro navegador puede seguir justo donde iba. Puro: las
// pruebas la juegan entera desde Node.
//
// Lo que pasa se avisa con ['q', qué, ...]; lo que se dispara (ampollas, ojos,
// la astilla) llega como «p:blanco:<cuál>:<daño>».
import { LENTES, PARARRAYOS, SIRENA } from '../mapa.js';
import { vidaZombi } from '../zombis.js';
import * as B from '../mapas/balneario-mision.js';

const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), dos = n => Math.round(n * 100) / 100;
export const HUEVO = 'huevo'; // así se llama el huevo cuando lo muerden
// Estados de un tentáculo.
export const T = { sale: 1, mece: 2, avisa: 3, cae: 4, varado: 5, sube: 6, muere: 7 };
export const DURA = { [T.sale]: 1.7, [T.avisa]: 1.35, [T.cae]: 0.24, [T.varado]: 4.6, [T.sube]: 1.1, [T.muere]: 2.2 };
const piso = h => Math.max(0, Math.ceil(h * 3 - 1e-3) - 1) / 3; // el tercio siguiente
export const datosTe = i => (i === 10 ? B.T_ARPON : i >= 20 ? B.T_MUELLE[i - 20] : B.T_PLAZA[i]);

export class Marea {
  constructor(dir, semilla) { this.d = dir; dir.E.mq = B.misionVacia(semilla); dir.E.mi.o = B.canciones(semilla)[0]; this.sem = semilla; this.golpe = 9; this.solo = 0; this.ola = 5; this.tinta = 4; this.brota = 7; this.junta = 0; }
  get m() { return this.d.E.mq; }
  avisa(...e) { this.d.suceso(['q', ...e]); }
  /** Cuánta vida tiene un blanco: `k` huevos de esta ronda, más si juegan varios. */
  vida(k) { return vidaZombi(Math.max(10, this.d.ronda)) * k * (1 + 0.5 * (Math.max(1, this.d.nj || 1) - 1)); }
  /** Mientras corre una escena nadie muerde ni es mordido. */
  escena() { const m = this.m; return m.f === 1 || m.f >= 4 || (m.f === 3 && m.t > 0); }
  /** El huevo entra a la horda como uno más: así lo buscan, lo muerden y brotan cerca. */
  presas(J) {
    const m = this.m; if (!(m.f === 2 && m.t <= 0)) return J; // solo mientras lo empujan
    const p = B.enRuta(m.cz.s); return [...J, { uid: HUEVO, x: p.x, y: 0, z: p.z, pie: true }];
  }
  // Los sucesos que le tocan al huevo no salen a la red como mordidas.
  traga(e) {
    if (e[0] === 'b' && e[1] === HUEVO) { this.huevo(3 + e[2] * 0.02); return true; }
    if (e[0] === 'x' && this.presas([]).length) { const p = B.enRuta(this.m.cz.s); if (Math.hypot(e[1] - p.x, e[3] - p.z) < e[4]) this.huevo(12); }
    return false;
  }
  huevo(n) {
    const c = this.m.cz; if (this.escena()) return; this.golpe = 0; c.h = Math.max(0, c.h - n); this.avisa('mordido', Math.ceil(c.h));
    if (c.h > 0) return; c.h = B.CARRITO.vida * 0.5; c.n = -2; this.vuelve = 1; this.avisa('quebrado'); this.d.barre('bomba'); // se devuelve solo hasta la última parada
  }

  // ── pedidos ── null: no es de la misión
  atiende(uid, c, a, b) {
    const { d, m } = this, E = d.E, i = +a, mi = E.mi;
    switch (c) {
      case 'perilla': if (m.cf.o || !(i >= 0 && i < 3)) return false; m.cf.d[i] = (m.cf.d[i] + 1) % 10; if (m.cf.d.every((x, k) => x === m.cf.c[k])) { m.cf.o = 1; this.avisa('caja'); } return { perilla: i };
      case 'lente': if (!LENTES[i] || E.le[i] || !this.lista(i)) return false; return null;
      case 'parte': if (!(i === 0 || i === 1) || m.pz[i]) return false; m.pz[i] = 1; this.avisa('parte', i); return true;
      case 'campana': return this.campana(i);
      case 'arpon': return mi.a === 1 && m.te.some(t => t.i === 10) ? false : null;
      case 'banco': return m.pz[0] && m.pz[1] ? null : false;
      case 'sirena': if (E.paso !== 8 || m.f || !mi.m || !SIRENA) return false; this.despierta(); return true;
      case 'foco': return this.foco(i);
      case 'entrega': if (m.f !== 3 || m.re.fa !== 4 || m.t > 0 || m.cz.s < B.LARGO - 0.1) return false; this.final(uid); return true;
      case 'blanco': this.blanco(a, Math.min(1e6, +b || 0), uid); return undefined;
    }
    return null;
  }
  /** ¿Ya se puede tomar esa lente? */
  lista(i) { const m = this.m; return i === 0 ? !!m.cf.o : i === 1 ? m.al >= B.ALMAS_PILETA : m.es.f === 2; }
  muerto([, , , , x, y, z]) {
    const { d, m } = this; if (!d.E.luz || d.E.le[1] || m.al >= B.ALMAS_PILETA || y > 1.5 || !B.enPileta(x, z)) return;
    m.al++; this.avisa('alma', x, y, z); if (m.al === B.ALMAS_PILETA / 2) this.callan(3); if (m.al === B.ALMAS_PILETA) this.avisa('sube');
  }
  // Tres canciones. Al que se equivoca le salen cangrejos y empieza esa de nuevo.
  campana(i) {
    const { d, m } = this, mi = d.E.mi; if (!(i >= 0 && i < 4)) return false; const va = mi.b.every(Boolean) && !mi.a && !m.te.length; d.suceso(['m', i, va ? +(+mi.o[mi.k] === i) : 2]); if (!va) return true;
    if (+mi.o[mi.k] !== i) { if (mi.k) this.crias(3, 0, -24); mi.k = 0; return true; }
    if (++mi.k < mi.o.length) return true; mi.k = 0; m.cn++;
    if (m.cn < B.RONDAS_CANCION.length) { mi.o = B.canciones(this.sem)[m.cn]; this.avisa('cancion', m.cn); } else { m.te = [this.te(10)]; this.avisa('guarda'); } return true;
  }
  crias(n, x, z, y = 0) { const h = this.d.h; for (let k = 0; k < n; k++) { const a = k / n * 6.28 + this.d.azar(), p = { x: x + Math.sin(a) * 4, z: z + Math.cos(a) * 4 }, q = h.c.nodo(p.x, y, p.z); if (q >= 0) h.nuevo('polluelo', h.c.X[q], h.c.Y[q], h.c.Z[q], { est: 'sale' }); } }
  te(i) { return { i, e: T.sale, t: DURA[T.sale], a: datosTe(i).yaw, v: [1, 1, 1] }; }

  // ── lo que se dispara ──
  blanco(cual, dano, uid) {
    const { d, m } = this; if (!(dano > 0) || this.escena()) return; const c = cual[0], r = m.re;
    if (c === 'e') { if (m.es.f !== 1 || +cual.slice(1) !== m.es.i) return; m.es.k++; this.avisa('ojo', m.es.i, m.es.k); if (m.es.k >= B.MIRADAS) { m.es = { i: -1, k: B.MIRADAS, t: 0, f: 2 }; this.avisa('trizado'); this.callan(3); } else this.mira(); return; }
    if (c === 'd') { if (d.E.mi.a !== 3 || +cual.slice(1) !== m.dc.i) return; this.avisa('tierra', m.dc.i); m.dc = { i: -1, t: B.SOBRECARGA.cada }; return; }
    if (c === 't') {
      const [q, k] = cual.slice(1).split('.').map(Number), t = m.te.find(t => t.i === q); if (!t || !(t.v[k] > 0) || !this.expuesto(t)) return; this.sana = 0;
      t.v[k] = Math.max(0, t.v[k] - dano / this.vida(q === 10 ? B.VIDAS.arpon : q >= 20 ? B.VIDAS.muelle : B.VIDAS.plaza)); if (t.v[k] > 0) return; this.avisa('ampolla', q, k);
      if (t.v.every(v => v <= 0)) { t.e = T.muere; t.t = DURA[T.muere]; this.avisa('brazo', q); } return;
    }
    if (m.f !== 3) return;
    // Un tercio por vez: por muy buena que sea el arma, hay que encontrarla tres veces.
    if (c === 'o' && r.fa === 2 && r.o > 0) { const p = piso(r.h); r.h = Math.max(p, r.h - dano / this.vida(B.VIDAS.ojo)); if (r.h > p) return; if (!p) this.fase(3); else { this.avisa('herida'); this.hunde(); } }
    if (c === 'r' && r.fa === 2 && !(r.o > 0) && !(this.rayo > 0) && !(r.m > 0)) { this.rayo = B.OJO.cada; r.o = B.OJO.rayo; this.avisa('encandila', uid, 1); } // la Centella también le abre el ojo
    if (c === 'h' && r.fa === 3 && !(r.m > 0)) { const p = piso(r.h); r.h = Math.max(p, r.h - dano / this.vida(B.VIDAS.astilla)); if (r.h > p) return; if (!p) this.fase(4); else { r.m = 6; this.ola = Math.min(this.ola, 1.2); this.avisa('tironea'); } }
  }
  /** Las ampollas solo duelen con el brazo varado; el que guarda el arpón las tiene siempre a la vista. */
  expuesto(t) { return t.i === 10 ? t.e === T.mece || t.e === T.varado : t.e === T.varado; }

  // ── el reloj ──
  paso(dt, J) {
    const { d, m } = this, E = d.E, pie = J.filter(j => j.pie); this.golpe += dt; if (this.rayo > 0) this.rayo -= dt;
    if (E.luz && !E.le[2] && m.es.f < 2) this.espejos(dt, pie);
    if (E.mi.a === 3) this.corriente(dt, pie); else if (m.dc.i >= 0) m.dc = { i: -1, t: B.SOBRECARGA.cada };
    if (m.te.length) this.brazos(dt, pie);
    if (!m.f) return;
    if (m.t > 0 && (m.t = Math.max(0, m.t - dt)) === 0) this.sigue();
    if (this.escena()) { d.h.quedan = 0; d.h.cong = 0.5; return; }
    d.h.cong = 0; if (m.f === 2) this.empuja(dt, pie); else if (m.f === 3) this.reina(dt, pie);
  }
  /** Cuántos enemigos puede haber: aquí no hay rondas, siguen llegando. */
  llueve(tope, dt) {
    const h = this.d.h, n = Math.max(1, Math.min(4, this.d.nj || 1)); h.plaga = false; h.total = 10; this.pausa = (this.pausa || 0) - dt;
    if (this.cayendo && !h.quedan) this.pausa = B.LLEGAN[n - 1] * Math.max(0.7, 1 - Math.max(0, this.d.ronda - 10) * 0.012); // recién llegó uno
    h.quedan = h.vivos() < tope && this.pausa <= 0 ? 1 : 0; this.cayendo = h.quedan; h.sig = Math.min(h.sig, 0.2);
    if ((this.d.caidas > 2) && (this.afloja = (this.afloja || 40) - dt) <= 0) { this.afloja = 40; this.d.caidas = 1; }
  }
  mira() { const e = this.m.es, n = B.ESPEJOS.length; let i = e.i; while (i === e.i) i = Math.floor(this.d.azar() * n); e.i = i; e.t = 3.4 - e.k * 0.28; }
  // El ojo se pasea por los espejos mientras haya alguien en la sala.
  espejos(dt, pie) {
    const e = this.m.es, S = B.SALA_ESPEJOS, hay = pie.some(j => Math.hypot(j.x - S.x, j.z - S.z) < S.r);
    if (!hay) { if (e.f) this.m.es = { i: -1, k: 0, t: 0, f: 0 }; return; } if (!e.f) { e.f = 1; this.avisa('mirada'); this.mira(); return; }
    if ((e.t -= dt) > 0) return; if (e.k) { e.k--; this.avisa('parpadeo'); } this.mira();
  }
  // Mientras se espera el rayo, la corriente se escapa: si nadie la corta a tiempo, golpea y se pierde avance.
  corriente(dt, pie) {
    const c = this.m.dc, S = B.SOBRECARGA, mi = this.d.E.mi, Q = PARARRAYOS; if (this.d.fase !== 'ronda' || !pie.some(j => Math.hypot(j.x - Q.x, j.z - Q.z) < Q.r)) return; if ((c.t -= dt) > 0) return;
    if (c.i < 0) { this.ultima = c.i = (Math.floor(this.d.azar() * (B.TOMAS.length - 1)) + 1 + (this.ultima ?? 0)) % B.TOMAS.length; c.t = S.plazo; this.avisa('chispa', c.i); return; }
    const p = B.TOMAS[c.i]; this.avisa('fuga', c.i); mi.t = Math.min(Q.dura, mi.t + S.castigo); for (const j of pie) if (Math.hypot(j.x - p.x, j.z - p.z) < S.radio || Math.hypot(j.x - Q.x, j.z - Q.z) < S.radio) this.d.suceso(['b', j.uid, S.danio, dos(p.x), dos(p.z)]); this.m.dc = { i: -1, t: S.cada };
  }

  // ── los tentáculos ──
  brazos(dt, pie) {
    const m = this.m; this.sana = (this.sana || 0) + dt;
    for (const t of m.te) {
      const D = datosTe(t.i); if (t.e === T.muere) { t.t -= dt; continue; } if (m.f === 3 && m.t > 0) continue;
      // El del arpón cicatriza si lo dejan tranquilo: hay que romperle las tres seguidas.
      if (t.i === 10 && this.sana > 11 && t.v.some(v => v < 1)) { t.v = [1, 1, 1]; this.sana = 0; this.avisa('cicatriza'); }
      if ((t.t -= dt) > 0) continue;
      if (t.e === T.sale || t.e === T.sube) { t.e = T.mece; t.t = 1.6 + this.d.azar() * 2.2; }
      else if (t.e === T.mece) {
        // Le pega a alguien que alcance; si no hay nadie a mano, cae igual hacia el más cercano: así siempre queda varado y se le puede dar.
        const giro = j => { const q = Math.atan2(j.x - D.x, j.z - D.z) - D.yaw; return lim(Math.atan2(Math.sin(q), Math.cos(q)), -0.7, 0.7); }, d2 = j => Math.hypot(j.x - D.x, j.z - D.z);
        const l = pie.filter(j => d2(j) < B.TENTACULO.tira + 2), j = l[Math.floor(this.d.azar() * l.length)] || pie.reduce((a, b) => (a && d2(a) < d2(b) ? a : b), null); if (!j && t.i < 20) { t.t = 0.6; continue; }
        const otros = m.te.filter(o => o !== t && (o.e === T.avisa || o.e === T.cae)).length; if (otros > 1) { t.t = 0.5; continue; }
        t.a = D.yaw + (j ? giro(j) * (t.i >= 20 ? 0.35 : 1) : 0); t.e = T.avisa; t.t = DURA[T.avisa];
      } else if (t.e === T.avisa) { t.e = T.cae; t.t = DURA[T.cae]; }
      else if (t.e === T.cae) { t.e = T.varado; t.t = DURA[T.varado] * (t.i === 10 ? 0.6 : 1); this.azota(t, D, pie); }
      else if (t.e === T.varado) { t.e = T.sube; t.t = DURA[T.sube]; }
    }
    if (m.te.some(t => t.e === T.muere && t.t <= 0)) {
      for (const t of m.te) if (t.e === T.muere && t.t <= 0 && t.i === 10) { this.d.E.mi.a = 1; this.d.suceso(['h', 'arpon']); }
      m.te = m.te.filter(t => t.e !== T.muere || t.t > 0); if (m.f === 3 && m.re.fa === 1 && !m.te.length) this.fase(2);
    }
  }
  azota(t, D, pie) {
    const s = Math.sin(t.a), c = Math.cos(t.a), Q = B.TENTACULO, da = (x, z, r) => { const dx = x - D.x, dz = z - D.z, l = dx * s + dz * c, w = Math.abs(dx * c - dz * s); return l > 0 && l < Q.tira && w < r; };
    this.avisa('azote', t.i, dos(t.a)); for (const j of pie) if (j.y < 1.6 && da(j.x, j.z, Q.ancho)) this.d.suceso(['b', j.uid, Q.danio, dos(D.x), dos(D.z)]);
    for (const z of [...this.d.h.l]) if (z.est !== 'muere' && z.y < 1.5 && da(z.x, z.z, Q.ancho)) this.d.h.mata(z, '', 'e'); // no mira a quién aplasta
  }

  // ── acto 3: el carrito ──
  despierta() {
    const { d, m } = this, E = d.E; m.f = 1; m.t = B.CINE.despierta; d.fase = 'marea'; d.barre('bomba'); d.h.quedan = 0; d.po = []; m.te = [];
    for (const p of B.PORTONES) if (!E.ab.has(p)) { E.ab.add(p); d.s.abre(p); } this.avisa('despierta');
  }
  /** Se acabó una escena o una pausa: qué viene. */
  sigue() {
    const { d, m } = this; if (m.f === 1) { m.f = 2; m.cz = { s: 0, h: B.CARRITO.vida, k: 0, n: 0 }; d.h.sig = 3; const p = B.enRuta(4); d.suelta('despensa', p.x, 0, p.z + 1.6); this.avisa('parte1'); }
    else if (m.f === 3) { const r = m.re; if (r.fa === 1) m.te = B.T_PLAZA.map((_, i) => ({ ...this.te(i), t: DURA[T.sale] + i * 0.7 })); if (r.fa === 3) m.te = [this.te(1), this.te(2)]; this.tinta = 4; this.ola = 5; d.suelta('despensa', 0, 0, -52); d.h.sig = 2; this.avisa('pelea', r.fa); if (r.fa === 4) this.testigos(); }
    else if (m.f === 4) { m.f = 5; d.E.alba = 1; d.avanza(9); this.avisa('fin'); }
  }
  /** Lo que le impide avanzar: un tentáculo vivo cruzado, un enemigo encima. */
  trabado(p) {
    const m = this.m; if (m.te.some(t => t.i >= 20)) return true;
    return this.d.h.l.some(z => z.est !== 'muere' && z.est !== 'burbuja' && z.est !== 'sale' && z.ven == null && z.y < 1.4 && Math.hypot(z.x - p.x, z.z - p.z) < B.CARRITO.traba);
  }
  /** Nadie lo empuja: el carrito hace solo el último tramo, y los ahogados miran. */
  camina(dt) { const c = this.m.cz, a = c.s; this.d.h.miran = B.enRuta(c.s); c.n = 1; c.s = Math.min(B.LARGO, c.s + B.CARRITO.solo * dt); if (a < B.LARGO && c.s >= B.LARGO) { c.n = 0; this.avisa('orilla'); } }
  /** Dos filas de ahogados a los lados del último tramo. No atacan. */
  testigos() {
    const h = this.d.h; this.d.barre('bomba'); for (const [x, z] of B.TESTIGOS) { const q = h.c.nodo(x, 0, z), t = q >= 0 && h.nuevo('podrido', h.c.X[q], h.c.Y[q], h.c.Z[q], { est: 'mira', p: -1 }); if (t) { t.p = -1; t.yaw = Math.atan2(-x, -1); t.sinPiernas = 0; } }
  }
  /** De golpe todos los ahogados se quedan quietos y miran, y después siguen. */
  callan(seg) { const h = this.d.h; let n = 0; for (const z of h.l) if (z.tipo === 'podrido' && z.est === 'anda' && z.ven == null) { z.est = 'mira'; z.p = seg; n++; } this.avisa('callan', n); }
  empuja(dt, pie) {
    const { d, m } = this, c = m.cz, Q = B.CARRITO, p = B.enRuta(c.s); this.llueve(Math.min(20, 4 + 3 * pie.length + Math.floor(d.ronda / 5)), dt);
    if (this.vuelve) { c.n = -2; c.s = Math.max(B.PARADAS[c.k], c.s - dt * 5); if (c.s <= B.PARADAS[c.k]) { this.vuelve = 0; c.n = 0; } return; }
    const n = pie.filter(j => Math.hypot(j.x - p.x, j.z - p.z) < Q.cerca && j.y < 1.4).length;
    if (n && this.golpe > Q.calma && c.h < Q.vida) c.h = Math.min(Q.vida, c.h + Q.cura * dt);
    if (!n) { c.n = 0; this.solo += dt; if (this.solo > Q.espera && c.s > B.PARADAS[c.k]) { c.n = -2; c.s = Math.max(B.PARADAS[c.k], c.s - Q.atras * dt); } return; } this.solo = 0;
    if (this.trabado(p)) { c.n = -1; return; } c.n = n; const a = c.s, tope = B.PLAZA;
    c.s = Math.min(tope, c.s + Math.min(Q.tope, Q.vel + Q.extra * (n - 1)) * dt);
    for (let k = c.k + 1; k < B.PARADAS.length; k++) if (c.s >= B.PARADAS[k]) { c.k = k; c.h = Math.min(Q.vida, c.h + 30); this.avisa('parada', k); if (k === 2) this.callan(3.2); const q = B.enRuta(c.s + 3); d.suelta('despensa', q.x, 0, q.z); }
    if (!m.em && c.s >= B.EMBOSCADA) { m.em = 1; const q = B.enRuta(c.s); this.avisa('emboscada'); this.crias(5 + 3 * pie.length, q.x, q.z); d.h.avest = 1; }
    B.T_MUELLE.forEach((t, i) => { if (a < t.s && c.s >= t.s && !m.te.length) { m.te = [this.te(20 + i)]; this.avisa('corta', i); } });
    if (d.azar() < dt / 50 && c.s > B.PARADAS[1]) d.h.avest = 1;
    if (c.s >= tope) { m.f = 3; m.re.fa = 1; m.re.l = 2; m.re.h = 1; m.t = B.CINE.reina; c.h = Q.vida; c.n = 0; d.barre('bomba'); this.avisa('reina'); }
  }

  // ── acto 4: la Reina ──
  fase(n) {
    const { d, m } = this, r = m.re; r.fa = n; r.h = 1; r.o = 0; r.fo = [0, 0]; r.ti = []; r.ol = null; r.m = 0; r.l = n === 2 ? 0 : 2; m.te = []; m.t = n === 4 ? B.CINE.suelta : B.CINE.fase; if (n > 2) m.cz.h = B.CARRITO.vida; this.junta = 0; d.barre('bomba'); this.avisa(n === 4 ? 'libre' : 'fase', n);
  }
  hunde() { const r = this.m.re; r.o = 0; r.l = (r.l + 1 + Math.floor(this.d.azar() * 2)) % 3; r.m = 3.2; this.junta = 0; this.avisa('hunde', r.l); }
  foco(i) {
    const m = this.m, r = m.re, F = B.FOCOS[i]; if (!F || m.f !== 3 || r.fa !== 2 || m.t > 0 || r.fo[i] !== 0) return false; r.fo[i] = B.FOCO.dura; this.avisa('foco', i); return true;
  }
  reina(dt, pie) {
    const { d, m } = this, r = m.re, n = pie.length, furia = r.h < 0.45;
    for (let i = 0; i < 2; i++) if (r.fo[i] > 0) { if ((r.fo[i] -= dt) <= 0) r.fo[i] = -B.FOCO.espera; } else if (r.fo[i] < 0) r.fo[i] = Math.min(0, r.fo[i] + dt);
    if (r.fa === 4) { d.h.quedan = 0; this.camina(dt); return; }
    this.llueve(r.fa === 1 ? 5 + n : r.fa === 2 ? 6 + n : 9 + 2 * n, dt);
    if (r.fa === 2) {
      if (r.m > 0) { if ((r.m = Math.max(0, r.m - dt)) === 0) this.avisa('asoma', r.l); }
      else if (r.o > 0) { if ((r.o = Math.max(0, r.o - dt)) === 0) this.hunde(); }
      // La luz del foco tiene que apuntarle un rato antes de que abra el ojo.
      else if (B.FOCOS.some((F, i) => r.fo[i] > 0 && F.sirve.includes(r.l))) { if ((this.junta += dt) > 1.6) { this.junta = 0; r.o = B.OJO.abre; this.avisa('encandila', '', 0); } }
      if (!(r.o > 0) && !(r.m > 0)) this.escupe(dt, pie, furia ? 3 : 4.6, furia ? 4 : 3);
    }
    if (r.fa === 3) {
      if (r.m > 0) r.m = Math.max(0, r.m - dt); // recién tironeado: un respiro antes de poder seguir
      if (m.te.length < 2 && (this.brota -= dt) <= 0) { this.brota = 7; const l = [0, 1, 2, 3].filter(i => !m.te.some(t => t.i === i)); m.te.push(this.te(l[Math.floor(d.azar() * l.length)])); }
      if (r.ol === null) { if ((this.ola -= dt) <= 0) { r.ol = B.OLA.z0; this.mojo = new Set(); this.ola = furia ? 6.5 : B.OLA.cada; this.avisa('ola'); } }
      else {
        const a = r.ol; r.ol += B.OLA.vel * dt; for (const j of pie) if (j.z > a - 0.4 && j.z <= r.ol + 0.4 && j.y < B.OLA.alto && !this.mojo?.has(j.uid) && j.x > -20 && j.x < 22) { (this.mojo ??= new Set()).add(j.uid); d.suceso(['b', j.uid, B.OLA.danio, dos(j.x), dos(a)]); this.avisa('mojado', j.uid); }
        if (r.ol > B.OLA.z1) r.ol = null;
      }
      this.escupe(dt, pie, 6.5, 2);
    }
    r.ti = r.ti.filter(q => { if ((q[2] -= dt) > 0) return true; this.avisa('tinta', q[0], q[1]); for (const j of pie) if (Math.hypot(j.x - q[0], j.z - q[1]) < B.TINTA.r && j.y < 2) d.suceso(['b', j.uid, B.TINTA.danio, q[0], q[1]]); return false; });
  }
  escupe(dt, pie, cada, n) {
    if (!pie.length || (this.tinta -= dt) > 0) return; this.tinta = cada; const r = this.m.re, az = this.d.azar;
    for (let k = 0; k < n; k++) { const j = pie[k % pie.length], g = k < pie.length ? 0.6 : 4.5; r.ti.push([dos(lim(j.x + (az() - 0.5) * 2 * g, -19, 21)), dos(lim(j.z + (az() - 0.5) * 2 * g, -69.5, -47)), B.TINTA.vuela + k * 0.22]); } this.avisa('escupe', n);
  }
  final(uid) { const { d, m } = this; m.f = 4; m.t = B.CINE.final; m.re.ti = []; m.re.ol = null; d.h.quedan = 0; this.avisa('entrega', uid); }
}
