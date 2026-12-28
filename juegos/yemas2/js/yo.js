// El jugador de esta pantalla: moverse, mirar, las armas en la mano, la vida.
//
// `pa` es la partida (main.js): le da los sólidos, los zombies que se ven, los
// efectos y el sonido, y recibe lo que este jugador hace. Aquí no se decide
// nada del mundo: comprar y golpear se piden.
import { ARSENAL, LANZABLES, datos } from 'yemas2/arsenal';
import { dispara, lanza } from './tiros.js';
import { mueve, cuerpo, ANDA, Muelle } from './movil.js';

const lim = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, acerca = (a, b, k) => a + (b - a) * (1 - Math.exp(-k));
export const VIDA = 150, PIE = 1.66, BAJO = 1.0;
export const CAIDO = 30;

export class Yo {
  constructor(pa, orden) {
    this.pa = pa; this.orden = orden;
    this.p = { x: 0, y: 0, z: 0 }; this.v = { x: 0, y: 0, z: 0 };
    this.yaw = 0; this.pitch = 0; this.patada = { x: 0, y: 0, vx: 0, vy: 0 }; this.lado = 0;
    // lo que se ve moverse (altura de los ojos, postura, ladeo) va en muelles: nada cambia de golpe
    this.m = { alto: new Muelle(PIE), des: new Muelle(), gacho: new Muelle(), sprint: new Muelle(), lado: new Muelle(), pie: new Muelle() };
    this.puntos = 500; this.bajas = 0; this.cabezas = 0; this.caidas = 0; this.revividos = 0;
    this.renace();
  }
  renace() {
    this.est = 'pie'; this.vida = this.max = VIDA; this.bebidas = new Set(); this.armas = [{ id: 'cascarita', pap: 0, bal: 8, res: 48 }];
    this.sel = 0; this.chaleco = 0; this.vuelo = null; this.duros = 2; this.gallinas = 0; this.alto = PIE; this.sinDano = 9; this.dano = 0; this.fase = ''; this.t = 0; this.apunta = 0; this.sprint = 0;
    this.espera = 0; this.rafaga = 0; this.revive = 0; this.carga = 0; this.salvado = 0; Object.assign(this, cuerpo()); this.balance = this.hundido = 0; for (const m of Object.values(this.m)) m.pon(0); this.m.alto.pon(PIE); this.yA = undefined; this.v.x = this.v.y = this.v.z = 0;
    this.d = datos('cascarita', false);
    if (this.pa.vista) this.saca(true);
  }
  get arma() { return this.armas[this.sel]; }
  tiene(id) { return this.armas.find(a => a.id === id); }
  cupo() { return this.bebidas.has('canasta') ? 3 : 2; }

  // ---- armas ----
  saca(ya) { const a = this.arma; this.d = datos(a.id, a.pap); this.fase = 'saca'; this.t = this.d.sacar * (ya ? .6 : 1); this.t0 = this.t; this.rafaga = 0; this.espera = 0; this.pa.vista.equipa(a.id, { mejorada: a.pap }); }
  cambia(i) {
    if (this.armas.length < 2 || this.fase === 'guarda' || this.ocupada() || this.est !== 'pie') return;
    const n = i === undefined ? (this.sel + 1) % this.armas.length : i; if (n === this.sel || !this.armas[n]) return;
    this.va = n; this.fase = 'guarda'; this.t = this.d.guardar; this.pa.vista.guarda();
  }
  ocupada() { return this.fase === 'lanza' || this.fase === 'bebe' || this.fase === 'golpe'; }
  // Pone un arma nueva en la mano: en un hueco si queda, o en lugar de la actual.
  recibe(id, pap = 0) {
    const d = datos(id, pap), a = { id, pap, bal: d.cargador, res: d.reserva }, ya = this.armas.findIndex(q => q.id === id);
    if (ya >= 0) { this.armas[ya] = a; this.sel = ya; } else if (this.armas.length < this.cupo()) { this.armas.push(a); this.sel = this.armas.length - 1; } else this.armas[this.sel] = a;
    this.saca();
  }
  quita() { const a = this.arma; this.armas.splice(this.sel, 1); if (!this.armas.length) this.armas.push({ id: 'sarten', pap: 0, bal: 1, res: 0 }); this.sel = 0; this.saca(); return a; }
  llena() { for (const a of this.armas) { const d = datos(a.id, a.pap); a.res = d.reserva; } this.duros = LANZABLES.duro.lleva; }
  /** El premio del amanecer: todas las bebidas, sin el tope de cuatro. */
  brinda(ids) { if (this.est === 'fuera') return; for (const id of ids) this.bebidas.add(id); this.max = this.vida = 250; }
  bebe(id, color) { this.bebidas.add(id); if (id === 'dura') { this.max = 250; this.vida = 250; } this.fase = 'bebe'; this.t = 2.4; this.pa.vista.bebe(color); }

  recarga() {
    const a = this.arma, d = this.d; if (this.fase || !(a.res > 0) || a.bal >= d.cargador || d.clase === 'cuerpo') return;
    const vacia = a.bal === 0, k = this.bebidas.has('batida') ? .5 : 1; this.apuntaCorte = true;
    this.rec = d.porCartucho ? { fase: 'inicio', p: 0, vacia, dur: d.inicio * k, faltan: Math.min(d.cargador - a.bal, a.res) } : { fase: 'entera', p: 0, vacia, dur: (vacia ? d.vacia : d.recarga) * k };
    this.fase = 'recarga';
  }
  pasoRecarga(dt) {
    const r = this.rec, a = this.arma, d = this.d, k = this.bebidas.has('batida') ? .5 : 1; r.p += dt / r.dur;
    const mete = n => { const q = Math.min(n, a.res, d.cargador - a.bal); a.bal += q; a.res -= q; };
    if (r.fase === 'entera') { if (!r.hecho && r.p >= .8) { r.hecho = 1; mete(d.cargador); } if (r.p >= 1) this.corta(); return; }
    if (r.p < 1) return;
    if (r.fase === 'inicio') { r.fase = 'cartucho'; r.dur = d.recarga * k; } else if (r.fase === 'cartucho') { mete(1); r.faltan--; if (r.faltan <= 0 || r.para) { r.fase = 'fin'; r.dur = d.fin * k; } } else return this.corta();
    r.p = 0;
  }
  corta() { this.rec = null; if (this.fase === 'recarga') this.fase = ''; }

  gatilla(on, recien, dt) {
    const a = this.arma, d = this.d; this.espera -= dt;
    if (this.fase === 'recarga') { if (recien && a.bal > 0) { if (d.porCartucho) this.rec.para = 1; else if (this.rec.hecho) this.corta(); } return; }
    if (this.fase) return;
    if (d.clase === 'cuerpo') { if (on && this.espera <= 0) this.golpe(); return; }
    if (this.rafaga > 0) { if (this.espera <= 0) this.tiro(--this.rafaga === 0 ? d.pausa : 0); return; }
    const quiere = d.modo === 'auto' ? on : recien || (this.guardado > 0);
    // Un apretón que llega un poco antes de tiempo no se pierde.
    if (recien) this.guardado = .14; else this.guardado -= dt;
    if (!quiere || this.espera > 0) return;
    this.guardado = 0;
    if (a.bal <= 0) { if (recien) this.pa.vista.enSeco(); if (a.res > 0) this.recarga(); return; }
    if (d.modo === 'rafaga') this.rafaga = d.rafaga - 1;
    this.tiro(0);
  }
  tiro(pausa) {
    const a = this.arma, d = this.d; if (a.bal <= 0) { this.rafaga = 0; return; }
    a.bal--; this.espera = Math.max(this.espera, -.02) + (d.cadencia + pausa) * (this.bebidas.has('doble') ? .75 : 1); this.pa.vista.dispara({ ultima: a.bal === 0 });
    const quieto = 1 - .35 * this.apunta, r = d.retroceso * quieto; this.patada.vx += r * 9 * (.8 + Math.random() * .4); this.patada.vy += (Math.random() - .5) * r * 7;
    this.calor = Math.min(1, (this.calor || 0) + .16);
    this.disparos = (this.disparos || 0) + 1; this.pa.alDisparar(d);
    dispara(this.pa, this, d);
    if (a.bal === 0 && a.res > 0 && this.rafaga === 0) this.auto = .35 + d.cadencia * .6;
  }
  golpe() {
    if (this.ocupada() || this.fase === 'guarda') return;
    this.corta(); const S = ARSENAL.sarten; this.fase = 'golpe'; this.t = S.cadencia; this.pega = S.golpe; this.pa.vista.golpea(); this.pa.suena('zas'); this.espera = 0;
  }
  tira(tipo) {
    const c = tipo === 'duro' ? 'duros' : 'gallinas'; if (this[c] <= 0 || this.ocupada() || this.fase === 'guarda') return;
    this.corta(); this[c]--; this.fase = 'lanza'; this.t = LANZABLES[tipo].lanzar; this.lanzando = tipo; this.suelta = this.t * .45; this.pa.vista.lanza(tipo);
  }

  // ---- vida ----
  hiere(n, x, z) {
    if (this.est !== 'pie' || this.salvado > 0 || this.vuelo) return;
    if (this.chaleco > 0) { const c = Math.min(this.chaleco, n); this.chaleco -= c; n -= c; if (this.chaleco <= 0) this.pa.suena('revienta'); if (n <= 0) { this.sinDano = Math.min(this.sinDano, 2); this.pa.alHerir(4, x, z); return; } }
    this.vida -= n; this.sinDano = 0; this.dano = Math.min(1, this.dano + .35 + n / 200); this.pa.alHerir(n, x, z);
    this.patada.vx += .5; this.patada.vy += (Math.random() - .5) * .8;
    if (this.vida <= 0) this.cae();
  }
  cae() {
    this.vida = 0; this.caidas++; this.est = 'caido'; this.t2 = CAIDO; this.corta(); this.fase = ''; this.apunta = 0; this.auxilio = this.pa.solo() && this.bebidas.has('segundo') ? 5 : 0;
    this.perdidas = this.armas; this.selP = this.sel;
    const pist = this.armas.find(a => ARSENAL[a.id].clase === 'pistola'); this.armas = [pist || { id: 'cascarita', pap: 0, bal: 8, res: 24 }]; this.sel = 0; this.saca(true);
    this.puntos = Math.round(this.puntos * .95 / 10) * 10; this.bebidas.clear(); this.max = VIDA; this.pa.alCaer();
  }
  levanta() {
    this.est = 'pie'; this.vida = this.max; this.dano = 0; this.salvado = 3; this.armas = this.perdidas; if (this.armas.length > 2) this.armas.length = 2;
    this.sel = Math.min(this.selP, this.armas.length - 1); this.fase = ''; this.saca(); this.pa.alLevantar();
  }
  // Hombre bala: una parábola por encima de los techos, sin choques ni daño.
  lanzate(a) { const p = this.p, d = Math.hypot(a.x - p.x, a.z - p.z); this.corta(); this.fase = ''; this.vuelo = { de: { ...p }, a, t: 0, dura: 1.5 + d / 60, alto: 9 + d * .12, x: p.x, y: p.y, z: p.z }; }
  vuela(dt) {
    const f = this.vuelo, k = Math.min(1, (f.t += dt / f.dura)); f.x = f.de.x + (f.a.x - f.de.x) * k; f.z = f.de.z + (f.a.z - f.de.z) * k; f.y = f.de.y + (f.a.y - f.de.y) * k + 4 * f.alto * k * (1 - k);
    if (k < 1) return; this.p.x = f.a.x; this.p.y = f.a.y; this.p.z = f.a.z; this.v.x = this.v.y = this.v.z = 0; this.vuelo = null; this.salvado = Math.max(this.salvado, 1.2); this.balance -= 2.6; this.pa.aterriza?.(this.p);
  }
  muere() { this.est = 'fuera'; this.pa.alMorir(); }

  paso(dt, c) {
    const pa = this.pa, p = this.p, v = this.v, on = c.on, caido = this.est === 'caido', quieto = pa.congelado || !!this.vuelo;
    if (this.est === 'fuera') return;
    // Mirar.
    const lento = 1 - this.apunta * (this.d.fov < 30 ? .72 : .4), gx = c.gx * lento, gy = c.gy * lento; c.gx = c.gy = 0;
    this.dyaw = gx; this.dpitch = gy; this.yaw -= gx; this.pitch = lim(this.pitch - gy, -1.5, 1.5);
    const k = this.patada; k.x += k.vx * dt; k.y += k.vy * dt; k.vx += (-k.x * 130 - k.vx * 17) * dt; k.vy += (-k.y * 130 - k.vy * 17) * dt;
    // Moverse (movil.js pone las reglas; aquí solo lo que cambia con el arma y la vida).
    if (this.vuelo) { this.vuela(dt); }
    const patas = this.bebidas.has('patas'), usa = this.fase === 'bebe' ? .7 : 1, mx = this.mx = quieto ? 0 : c.mov.x, my = this.my = quieto ? 0 : c.mov.y;
    const m = mueve(this, dt, { x: mx, y: my, corre: c.corre, correYa: c.pulso('corre'), agacha: on.agacha, agachaYa: c.pulso('agacha'), salta: c.pulso('salta') }, {
      solidos: pa.solidos, caido, quieto, patas,
      puedeCorrer: !(on.fuego && this.fase !== 'recarga') && !this.apunta0 && this.fase !== 'lanza' && this.fase !== 'golpe',
      lento: (this.d.lenta || 1) * (1 - .35 * this.apunta) * usa * (this.sinDano < .25 && !caido ? .78 : 1),
    });
    if (m.salta) { pa.vista.despega(); this.balance -= .2; pa.suena('salta'); }
    if (m.desliza) { pa.suena('desliza'); this.balance -= .35; }
    if (m.trepa) { pa.vista.trepa(this.sube.dura); this.balance -= .3; pa.suena('salta'); }
    if (m.arriba) { this.balance -= .5; pa.suena('cae', .3); }
    if (m.cae > .12) { pa.vista.aterriza(m.cae); this.balance -= .9 * m.cae; pa.suena('cae', m.cae); }
    if (this.vuelo) { p.x = this.vuelo.x; p.y = this.vuelo.y; p.z = this.vuelo.z; this.v.x = this.v.y = this.v.z = 0; this.caida = 0; }
    else if (m.golpe > 0) this.hiere(m.golpe);
    if (m.paso) pa.suena('paso', this.agachado ? .3 : this.corriendo ? 1 : .6);
    if (!this.sube) pa.empuja(p, .36);
    const real = this.real || 0; this.vel = acerca(this.vel || 0, Math.min(real, 12), dt * 12);
    // En el aire la carrera se mantiene, salvo que quiera disparar: al bajar y subir el arma en cada salto se veía un tirón.
    this.sprint = lim(this.m.sprint.paso(this.corriendo && this.desliz <= 0 && !this.sube && (this.suelo ? real > 4 : !on.fuego && !this.apunta0) ? 1 : 0, 17, dt));
    // Vida.
    this.sinDano += dt; this.salvado -= dt; this.dano = Math.max(0, this.dano - dt * (this.sinDano > 3.5 ? .8 : .22)); if (this.vida < this.max * .4 && !caido) this.dano = Math.max(this.dano, .42);
    if (this.est === 'pie' && this.sinDano > 3.5) this.vida = Math.min(this.max, this.vida + dt * 70);
    if (caido) {
      if (this.revive > 0) this.revive -= dt; else this.t2 -= dt;
      if (this.auxilio > 0 && (this.auxilio -= dt) <= 0) this.levanta(); else if (this.t2 <= 0) return this.muere();
    }
    // Armas.
    this.calor = Math.max(0, (this.calor || 0) - dt * 2.2);
    const libre = !quieto && !this.sube, recien = c.pulso('fuego');
    this.apunta0 = !!on.apunta && this.d.clase !== 'cuerpo' && !this.fase && !quieto || (this.fase === 'recarga' && this.d.porCartucho && this.rec.para && on.apunta);
    if (this.apunta0) this.corriendo = false;
    this.apunta = lim(this.apunta + (this.apunta0 ? dt : -dt) / (this.d.apuntar || .2));
    if (this.fase === 'recarga') this.pasoRecarga(dt);
    else if (this.fase) {
      this.t -= dt;
      if (this.fase === 'golpe' && this.pega > 0 && (this.pega -= dt) <= 0) dispara(pa, this, ARSENAL.sarten);
      if (this.fase === 'lanza' && this.suelta > 0 && (this.suelta -= dt) <= 0) lanza(pa, this, this.lanzando);
      if (this.t <= 0) { if (this.fase === 'guarda') { this.sel = this.va; this.fase = ''; this.saca(); } else this.fase = ''; }
    }
    if (!quieto) {
      if (this.auto > 0 && (this.auto -= dt) <= 0) this.recarga();
      if (c.pulso('recarga')) this.recarga(); if (c.pulso('cambia')) this.cambia(); for (let i = 0; i < 3; i++) if (c.pulso('arma' + i)) this.cambia(i);
      if (c.pulso('golpe') && !caido) this.golpe(); if (c.pulso('duro') && !caido) this.tira('duro'); if (c.pulso('gallina') && !caido) this.tira('gallina');
      this.gatilla(!!on.fuego && (!this.corriendo || this.sprint < .3) && libre, recien && libre, dt);
    }
    // Cámara.
    const M = this.m, baja = this.desliz > 0;
    this.alto = M.alto.paso(caido ? .62 : baja ? BAJO - .16 : this.agachado ? BAJO : PIE, caido ? 9 : baja ? 17 : this.agachado ? 15 : 13, dt);
    // Un resorte se lleva las caídas, los saltos y las trepadas.
    this.balance += (-this.hundido * 210 - this.balance * 21) * dt; this.hundido += this.balance * dt;
    this.desS = lim(M.des.paso(baja ? 1 : 0, baja ? 17 : 11, dt)); this.gachoS = lim(M.gacho.paso(this.agachado && !baja ? 1 : 0, 14, dt));
    this.lado = M.lado.paso(caido ? .16 : -lim(this.lat, -1.3, 1.3) * .013 - (baja ? .055 : 0) + (this.sube ? .035 : 0), 12, dt);
    this.pisa(dt);
  }
  // La altura de los pies que ve la cámara. En el suelo cada escalón se absorbe
  // entero y se va soltando; en el aire se sigue tal cual. Lo que cambia de golpe
  // es la velocidad (despegar, caer, trepar): una parte se le pasa al muelle, y la
  // cámara llega a esa velocidad en vez de saltar a ella.
  pisa(dt) {
    const y = this.p.y, m = this.m.pie; if (this.yA === undefined || Math.abs(y - this.yA) > 1 || this.vuelo) { this.yA = y; this.vA = 0; m.pon(0); this.yS = y; return; }
    const d = y - this.yA, va = this.suelo ? 0 : d / Math.max(dt, 1e-4), salto = va - (this.vA || 0); this.yA = y; this.vA = va;
    if (this.suelo && !this.recienCae) m.x -= d; this.recienCae = !this.suelo;
    const pasa = Math.abs(salto) > 1.2 ? salto * (this.suelo ? .62 : .45) : 0;
    // Al despegar, este cuadro ya trae la velocidad nueva; al caer, la vieja: por eso va antes o después.
    if (!this.suelo) m.v = lim(m.v - pasa, -6, 6); m.x = lim(m.x, -.8, .8); this.yS = y + m.paso(0, 15, dt); if (this.suelo) m.v = lim(m.v - pasa, -6, 6); this.dtS = dt;
  }
  // Dispersión de ahora, en radianes.
  abre() { const d = this.d, s = d.dispersion * (this.bebidas.has('patas') ? .85 : 1) * (this.agachado ? .75 : 1) * (1 + Math.min(1, this.vel / 6) * .7 + (this.suelo ? 0 : .8) + this.calor * .8); return s + (d.apuntada * (1 + this.calor * .5) - s) * this.apunta; }
  camara(cam, base) {
    const p = this.p, k = this.patada, f = this.zancada, s1 = this.sprint, B = this.pa.vaiven ?? 1;
    // El vaivén va con los pies: baja al pisar y se carga a un lado y al otro.
    this.am = acerca(this.am || 0, lim(this.vel / ANDA) * (1 - this.apunta * .85) * (this.suelo && this.desliz <= 0 ? 1 : 0) * (this.agachado ? .6 : 1) * B, (this.dtS || .016) * 9);
    const am = this.am, x = Math.cos(f) * (.011 + .013 * s1) * am, y = -Math.cos(f * 2) * (.013 + .017 * s1) * am, c = Math.cos(this.yaw), s = Math.sin(this.yaw);
    // el roce del suelo mientras se desliza: poco y rápido, y se va con la velocidad
    const z = this.desS * lim((this.vel - 2) / 6) * B, t = this.roce = (this.roce || 0) + (this.dtS || .016), r1 = (Math.sin(t * 71) + Math.sin(t * 113 + 1)) * z, r2 = (Math.sin(t * 89 + 2) + Math.sin(t * 131)) * z;
    cam.position.set(p.x + c * x, this.yS + this.alto + this.hundido + y + r1 * .0011, p.z - s * x); cam.rotation.order = 'YXZ';
    cam.rotation.set(this.pitch + k.x + r2 * .0008 - Math.cos(f * 2 - .5) * (.0016 + .0022 * s1) * am + (this.sube ? -.07 * Math.sin(Math.PI * this.sube.t) * B : 0), this.yaw + k.y + r1 * .0006 + Math.cos(f - .3) * (.0014 + .002 * s1) * am, this.lado * (.35 + .65 * B) + Math.cos(f) * (.002 + .0045 * s1) * am);
    const obj = base + this.sprint * 6 + this.desS * 8, q = this.apunta * this.apunta * (3 - 2 * this.apunta), fov = obj + (this.d.fov * base / 68 - obj) * q;
    if (Math.abs(cam.fov - fov) > .02) { cam.fov = this.fovS = fov; cam.updateProjectionMatrix(); }
  }
  paraVista() {
    const a = this.arma, r = this.fase === 'recarga' ? this.rec : null, e = this.eV || (this.eV = {});
    e.ver = this.est !== 'fuera'; e.apunta = this.apunta; e.mov = lim(this.vel / ANDA); e.sprint = this.sprint; e.desliz = this.desS || 0; e.agachado = this.gachoS || 0; e.vAlto = this.m.alto.v; e.roce = this.desS * lim((this.vel - 2) / 6) || 0; e.aire = !this.suelo && !this.sube; e.lado = lim(this.lat, -1.3, 1.3); e.adelante = lim(this.ade, -1.3, 1.6); e.vy = this.v.y; e.fase = this.zancada; e.vaiven = this.pa.vaiven ?? 1; e.dyaw = this.dyaw || 0; e.dpitch = this.dpitch || 0;
    e.balas = a.bal; e.cargador = this.d.cargador; e.gatillo = !!this.pa.control.on.fuego; e.recarga = r && { fase: r.fase, p: r.p, vacia: r.vacia, faltan: r.faltan || 0 }; return e;
  }
}
