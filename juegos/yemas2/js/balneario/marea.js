// «La Ofrenda», del lado de la pantalla: junta los objetos
// (prendas.js), los brazos, la Reina y las escenas, cuenta lo que va pasando y
// recibe los disparos. Vive en `pa.marea`. Las reglas están en mision.js: aquí
// no se decide nada, solo se mira E.mq y se avisa con «p:blanco:<cuál>:<daño>».
import * as THREE from 'three';
import { traeCuerpo } from './cuerpos.js';
import { Tropa } from './bichos.js';
import { Brazos } from './tentaculo.js';
import { Reina } from './reina.js';
import { Cabina, Pinturas, CajaFuerte, Piscina, Ojos, Partes, Tomas, rieles, Carrito, Focos, Ola, Tinta, NOMBRE_PARTE, suave } from './prendas.js';
import { planos, encuadra, actuaFinal, LARGA } from './escenas.js';
import { FRASES, REPITE, URGE, VOZ } from './voces.js';
import { LENTES, PILETA, FARO, ARPON } from '../mapas/balneario.js';
import * as B from '../mapas/balneario-mision.js';
import { datosTe } from './mision.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), b = V(), Y = V(0, 1, 0), az = (k = 1) => (Math.random() - 0.5) * 2 * k;

export async function traeMarea(renderer, calidad) {
  const baja = calidad === 'baja', [reina, tentaculo, huevito] = await Promise.all([traeCuerpo('reina', { lado: baja ? 768 : 1536, renderer }), traeCuerpo('tentaculo', { lado: baja ? 512 : 1024, renderer }), traeCuerpo('huevito', { lado: 512, renderer })]);
  return pa => new MareaVista(pa, { reina, tentaculo, huevito }, calidad);
}

export class MareaVista {
  constructor(pa, cuerpos, calidad) {
    this.pa = pa; this.calidad = calidad; const m = pa.muebles, g = this.grupo = new THREE.Group(); g.name = 'marea'; pa.mundo.escena.add(g); this.raiz = g;
    this.pint = new Pinturas(g); this.caja = new CajaFuerte(m); this.pisc = new Piscina(m); this.ojos = new Ojos(g); this.part = new Partes(m, pa.mundo.vivo.secreto.banco); this.tomas = new Tomas(m); rieles(m); this.focos = new Focos(m);
    this.brazos = new Brazos(cuerpos.tentaculo, calidad, g); this.reina = new Reina(cuerpos.reina, calidad, g, m); this.carro = new Carrito(m, cuerpos, Tropa, calidad, g); this.ola = new Ola(g); this.tinta = new Tinta(g); this.cabina = new Cabina(m, g); this.toc = 9;
    this.reina.alCaer = (x, z) => { pa.fx.choque(a.set(x, 0.4, z)); this.suena('mq-azote', a, 1.2); pa.sacude(0.9); }; this.enCara = V(1, 4, -79); this.escenas = planos(this); this.cine = null; this.u = 0; this.dichas = new Set(); this.cola = []; this.tR = 0; this.bl = []; this.dano = new Map(); this.tD = 0; this.t = 0; this.pts = 0; this.linterna = 1;
    const d = document, caja = (id, html) => { const e = d.createElement('div'); e.id = id; e.innerHTML = html; d.querySelector('#hud').after(e); return e; }; this.eR = caja('radio', '<b>Don Anselmo</b><span></span>'); this.eC = caja('cine', '<i></i><i></i><p><strong></strong><span></span></p><em></em>'); this.eC.hidden = true;
  }
  suena(n, p, k = 1) { if (p) this.pa.suenaEn(n, a.set(p.x, p.y ?? 1, p.z).clone(), k); else this.pa.suena(n, k); }
  piso(x, z) { const y = this.pa.solidos.suelo(x, z, 0.1, 1.2); return y > -50 ? y : 0; }
  astilla() { return b.setFromMatrixPosition(this.reina.astilla.matrix); }
  titulo(t, s) { const p = this.eC.querySelector('p'); p.children[0].textContent = t; p.children[1].textContent = s; p.className = ''; void p.offsetWidth; p.className = 'va'; }

  // ── la voz de los altavoces ──
  radio(id) {
    if (!FRASES[id] || (this.dichas.has(id) && !REPITE.has(id))) return; const t = performance.now(); if (REPITE.has(id)) { if (t - (this['r' + id] || -1e9) < 14000) return; this['r' + id] = t; } this.dichas.add(id); if (URGE.has(id)) { this.cola.length = 0; this.tR = Math.min(this.tR, 0.35); } if (this.cola.length > 2) this.cola.shift(); this.cola.push(FRASES[id]);
  }
  pasoRadio(dt) {
    if (this.tR > 0) { if ((this.tR -= dt) <= 0.35) this.eR.classList.remove('va'); return; } const f = this.cola.shift(); if (!f) return; const [que, quien = 'Don Anselmo'] = f, m = this.pa.E.mq; this.eR.firstElementChild.textContent = quien; this.eR.lastElementChild.textContent = que; this.eR.classList.toggle('sola', !quien); this.eR.classList.add('va'); this.tR = 2.1 + que.length * 0.055;
    // La voz se va deformando a medida que avanzan.
    VOZ.raro = !quien ? 1 : m?.f >= 3 ? 0.55 + (m.f >= 4 || m.re.fa >= 3 ? 0.15 : 0) : m?.f ? 0.4 : this.pa.E.paso >= 8 ? 0.22 : 0.05; VOZ.dura = Math.min(6, que.length * 0.05); if (quien) this.pa.suena('mq-radio', 1); this.pa.suena('mq-voz', 0.8);
  }

  // ── lo que va pasando ──
  suceso([q, ...e]) {
    const pa = this.pa, fx = pa.fx, hud = pa.hud, yo = pa.yo, R = this.reina, lejos = p => Math.hypot(p.x - yo.p.x, p.z - yo.p.z), tiembla = (p, f, r = 34) => pa.sacude(Math.max(0, f * (1 - lejos(p) / r))), H = this.carro.H;
    switch (q) {
      case 'caja': this.suena('mq-caja', B.CAJA_FUERTE); this.radio('cajaya'); hud.anuncia('La caja fuerte se abrió', 'adentro hay una lente del faro', 'yema'); break;
      case 'parte': this.suena('tomar'); this.radio('parte'); hud.anuncia('Encontraron ' + NOMBRE_PARTE[e[0]], 'queda en el banco del astillero', 'azul'); break;
      case 'alma': { const c = { x: Math.min(PILETA.x1 - 1, Math.max(PILETA.x0 + 1, e[0])), z: Math.min(PILETA.z1 - 1, Math.max(PILETA.z0 + 1, e[2])) }; fx.alma(a.set(e[0], e[1] + 1, e[2]), b.set(c.x, PILETA.agua, c.z)); this.suena('mq-gota', c, 1); fx.anillo(V(c.x, PILETA.agua + 0.05, c.z), Y, 0x5fe0ff, 0.2, 2.4, 0.8); this.radio('alma'); if ((pa.E.mq?.al || 0) >= 8) this.radio('mitad'); break; }
      case 'sube': this.suena('mq-sube', LENTES[1], 1.3); this.radio('sube'); hud.anuncia('La piscina quedó llena', 'la lente sube del fondo', 'azul'); this.chorro(LENTES[1].x, LENTES[1].z, PILETA.agua, 40, 7); break;
      case 'mirada': this.suena('mq-gime', B.SALA_ESPEJOS, 0.8); this.radio('mirada'); break;
      case 'ojo': { const o = B.ESPEJOS[e[0]]; this.ojos.acierto(e[0]); this.suena('mq-ojo', { ...o, y: 1.5 }, 1); fx.quiebra(V(o.x, 1.55, o.z)); hud.di(`Le diste al ojo: ${e[1]} de ${B.MIRADAS}`, 1.8); break; }
      case 'parpadeo': if (lejos(B.SALA_ESPEJOS) < B.SALA_ESPEJOS.r) hud.di('Parpadeó y se recupera: más rápido', 1.8); break;
      case 'trizado': this.suena('mq-trizado', B.SALA_ESPEJOS, 1.5); for (const o of B.ESPEJOS) fx.quiebra(V(o.x, 1.5, o.z)); this.radio('trizado'); hud.anuncia('Dejó de mirar', 'la lente está en la sala de espejos', 'azul'); tiembla(B.SALA_ESPEJOS, 0.7, 16); break;
      case 'cancion': this.radio('cancion' + e[0]); this.suena('mq-parada'); hud.anuncia(`Canción ${e[0]} de ${B.RONDAS_CANCION.length}`, `la próxima tiene ${B.RONDAS_CANCION[e[0]]} luces`, 'azul'); break;
      case 'guarda': this.brota(B.T_ARPON); this.radio('guarda'); hud.anuncia('Algo tomó el arpón', 'rómpele las tres ampollas, una tras otra', 'rojo'); break;
      case 'cicatriza': this.radio('cicatriza'); this.suena('mq-gime', B.T_ARPON, 0.6); break;
      case 'ampolla': { const p = this.ult?.[`${e[0]}.${e[1]}`] || datosTe(e[0]); this.suena('mq-ampolla', p, 1.2); for (let i = 0; i < 3; i++) fx.revienta(V(p.x + az(0.3), (p.y || 1) + az(0.3), p.z + az(0.3)), 1.3, true, 0xffa020); fx.luz(V(p.x, p.y || 1, p.z), 0xffa030, 40, 0.35, 9); if (yo.est === 'pie') pa.gana(100); break; }
      case 'brazo': { const p = datosTe(e[0]); this.suena('mq-gime', p, 1.3); tiembla(p, 0.5); this.R('duele', 0.6); if (e[0] === 10) this.radio('arpon'); break; }
      case 'azote': { const D = datosTe(e[0]), s = Math.sin(e[1]), c = Math.cos(e[1]); for (let k = 2; k < B.TENTACULO.tira; k += 2.6) { a.set(D.x + s * k, 0.12, D.z + c * k); if (pa.lejos(a) < 45) { fx.tierra(a.x, 0, a.z, 1.5); if (k > 5 && k < 11) fx.choque(a.clone()); } } a.set(D.x + s * 8, 0.3, D.z + c * 8); this.suena('mq-azote', a, 1.5); tiembla(a, 0.95, 26); break; }
      case 'chispa': this.radio('chispa'); this.suena('rayo', B.TOMAS[e[0]], 1.2); break;
      case 'tierra': { const p = B.TOMAS[e[0]]; fx.descarga(V(p.x, p.y + 1.36, p.z)); this.suena('rayo', p, 1); if (yo.est === 'pie') pa.gana(50); break; }
      case 'fuga': { const p = B.TOMAS[e[0]]; fx.explosion(V(p.x, p.y + 1, p.z), 4, 0x6ab8ff, 0.4); this.suena('explosion', p, 3); tiembla(p, 1, 20); hud.anuncia('Se escapó la corriente', 'el pararrayos perdió carga', 'rojo', 2.6); break; }
      case 'despierta': this.radio('despierta'); pa.suena('mq-sirena', 1); this.levanta(); break;
      case 'parte1': this.radio('parte1'); hud.anuncia('Lleva el huevo al mar', 'quédate junto al carrito para empujarlo', 'yema', 5); this.levanta(); break;
      case 'parada': this.radio('parada' + e[0]); this.suena('mq-parada'); fx.anillo(V(H.x, 0.2, H.z), Y, 0x6affc0, 0.5, 6, 0.8); hud.anuncia(['', 'Llegó a la costanera', 'Llegó al muelle', 'Llegó a la plaza de la rueda'][e[0]], 'aquí ya no se devuelve', 'yema'); this.levanta(); if (yo.est === 'pie') pa.gana(300); break;
      case 'emboscada': this.radio('emboscada'); this.suena('plaga'); break;
      case 'corta': this.brota(B.T_MUELLE[e[0]]); this.radio(e[0] ? 'corta2' : 'corta'); hud.anuncia('Un brazo corta el paso', 'rómpele las ampollas cuando quede varado', 'rojo'); break;
      case 'callan': if (e[0]) this.suena('mq-calla'); break;
      case 'mordido': this.carro.golpea(); this.suena('mq-huevo', H, 1); if (e[0] < 32) this.radio('grave'); else if (e[0] < 66) this.radio('mordido'); break;
      case 'quebrado': this.radio('quebrado'); this.suena('mq-trizado', H, 0.8); hud.anuncia('El huevo se trizó', 'el carrito vuelve a la última parada', 'rojo'); pa.finos.flash = 0.7; break;
      case 'reina': this.radio('reina'); this.levanta(); break;
      case 'pelea': this.radio('pelea' + e[0]); if (e[0] === 1) B.T_PLAZA.forEach((t, i) => setTimeout(() => this.brota(t), i * 700)); if (e[0] === 3) { this.brota(B.T_PLAZA[1]); this.brota(B.T_PLAZA[2]); } this.levanta(); break;
      case 'fase': this.R('ruge', 1.2); this.suena('mq-ruge', R.ojo, 1.4); tiembla(R.ojo, 0.9, 60); this.levanta(); if (yo.est === 'pie') pa.gana(500); break;
      case 'foco': this.suena('mq-foco', B.FOCOS[e[0]], 1.2); break;
      case 'encandila': this.suena('mq-gime', R.ojo, 1.3); this.R('ruge', 0.7); hud.di('¡Abrió el ojo! ¡Dispárale!', 2.4); break;
      case 'herida': this.radio('herida'); this.suena('mq-ruge', R.ojo, 1.3); this.R('duele', 1.4); this.reventon(R.ojo); if (yo.est === 'pie') pa.gana(500); break;
      case 'hunde': this.suena('mq-brota', B.LUGARES[e[0]], 0.8); break;
      case 'asoma': this.brota(B.LUGARES[e[0]], 2.6); this.suena('mq-canto', B.LUGARES[e[0]], 1); break;
      case 'escupe': this.suena('mq-escupe', R.ojo, 1.3); R.tos = 1; break;
      case 'tinta': for (let i = 0; i < 16; i++) { const g = Math.random() * 6.28, f = Math.random() * 4; fx.humo.pon({ x: e[0], y: 0.25, z: e[1] }, Math.cos(g) * f, 2 + Math.random() * 3, Math.sin(g) * f, 0.7, 0.35, 0.12, 0x1a0c2a, 0.9, 2, 10); } fx.anillo(V(e[0], 0.12, e[1]), Y, 0x8a4aff, 0.3, B.TINTA.r, 0.4); this.suena('mq-tinta', { x: e[0], y: 0.3, z: e[1] }, 1); break;
      case 'ola': this.R('ruge', 0.8); this.suena('mq-ola', { x: 0, y: 1, z: -66 }, 1.8); hud.di('¡Ola! Salta cuando llegue', 2); break;
      case 'mojado': if (e[0] === pa.uid) { this.suena('mq-moja'); hud.di('Las olas se saltan', 1.6); } break;
      case 'tironea': this.radio('tironea'); this.suena('mq-ruge', R.ojo, 1.4); this.R('duele', 1.6); this.reventon(R.punta || R.ojo); tiembla(R.ojo, 0.8, 60); if (yo.est === 'pie') pa.gana(500); break;
      case 'libre': this.radio('libre'); this.R('duele', 1.6); R.ruge(1.4); R.suelta(); this.suena('mq-arranca', R.ojo, 1.6); this.reventon(R.punta || R.ojo); this.levanta(); if (yo.est === 'pie') pa.gana(1000); break;
      case 'orilla': this.radio('orilla'); this.suena('mq-parada'); hud.anuncia('Entrega el huevo', 'en la orilla, junto al carrito', 'yema', 5); break;
      case 'entrega': this.levanta(); this.quien = e[0]; if (!pa.red.mirando) pa.red.accion('cuenta', { pts: yo.puntos, zk: yo.bajas }); break;
      case 'fin': pa.gana(5000); break;
    }
  }
  R(que, f) { this.reina[que]?.(f); }
  chorro(x, z, y, n, f) { for (let i = 0; i < n; i++) { const g = Math.random() * 6.28, r = Math.random() * 0.9; this.pa.fx.humo.pon({ x: x + Math.cos(g) * r, y, z: z + Math.sin(g) * r }, Math.cos(g) * r * 3, f * (0.5 + Math.random() * 0.8), Math.sin(g) * r * 3, 0.8 + Math.random() * 0.7, 0.25, 0.8, 0xd6eef2, 0.6, 1, 11); } }
  brota(p, k = 1.3) { this.suena('mq-brota', { x: p.x, y: 1, z: p.z }, 1.5); this.chorro(p.x, p.z, -2.2, 60, 10 * k); this.pa.sacude(Math.max(0, 0.7 - Math.hypot(p.x - this.pa.yo.p.x, p.z - this.pa.yo.p.z) * 0.014)); }
  reventon(p) { const fx = this.pa.fx; for (let i = 0; i < 5; i++) fx.revienta(V(p.x + az(0.9), p.y + az(0.9), p.z + 0.6), 2.2, true, 0xffa020); fx.luz(V(p.x, p.y, p.z + 2), 0xffb040, 120, 0.6, 22); fx.anillo(V(p.x, p.y, p.z + 0.8), V(0, 0, 1), 0xffc060, 0.6, 6, 0.6); }
  /** Al empezar cada parte vuelven todos: aquí ya no hay rondas que los traigan de vuelta. */
  levanta() {
    const pa = this.pa, yo = pa.yo; for (const g of pa.fritos.values()) pa.mundo.escena.remove(g); pa.fritos.clear();
    // Aquí no hay rondas que lo traigan de vuelta: la sala tiene que saber que ya no está afuera.
    if (pa.red.mirando) return; if (yo.est === 'caido') yo.levanta(); else if (yo.est === 'fuera') { pa.vuelve(); pa.red.accion('vuelve'); const s = pa.E.mq.f >= 3 ? B.PLAZA : Math.max(0, pa.E.mq.cz.s - 2), p = B.enRuta(s); for (let k = 0; k < 12; k++) { const g = k * 2.4, x = p.x + Math.cos(g) * 1.9, z = p.z + Math.sin(g) * 1.9; if (pa.solidos.cabe(x, 0.05, z, 0.35, 1.7, true)) { yo.p.x = x; yo.p.y = 0; yo.p.z = z; break; } } }
    yo.salvado = Math.max(yo.salvado || 0, 2.5);
  }

  // ── cada cuadro ──
  // Entregado el huevo, la partida termina para todos. A solas basta con
  // mostrar el final; en una sala lo anota quien dirige y, si se fue, cualquiera.
  cierra(dt) {
    const pa = this.pa, a = this.fin ||= { t: 3.2, n: 0 }; if (pa.fin || (a.t -= dt) > 0) return; a.t = 4; a.n++;
    if (pa.red.local) pa.termina(); else if (!pa.red.mirando && (pa.D || a.n > 2)) pa.red.accion('marea');
  }
  paso(dt, E, pa) {
    const m = E.mq, yo = pa.yo; if (!m) return; this.t += dt; const fx = dt > 0 ? pa.fx : null, cam = pa.camara.position, c = m.cz; this.m = m; if (!dt) { if (this.cine) return; }
    this.escena(dt, m); const u = this.u, cual = this.cine;
    // acto 1
    this.pint.paso(dt, m, cam); this.caja.paso(dt, m.cf); const L = pa.mundo.vivo.len, abre = this.caja.a; L[0].visible = !E.le[0] && abre > 0.12; L[0].scale.setScalar(0.62); L[0].position.set(B.CAJA_FUERTE.x, B.CAJA_FUERTE.y + 0.31 + Math.sin(this.t * 1.7) * 0.012, B.CAJA_FUERTE.z + 0.02 + suave(abre * 1.2 - 0.2) * 0.2);
    L[0].rotation.y = Math.sin(this.t * 0.8) * 0.35; L[1].position.y = this.pisc.paso(dt, m.al, LENTES[1].x, LENTES[1].z, E.le[1]) + Math.sin(this.t * 1.6) * 0.04; L[2].visible = !E.le[2] && m.es.f === 2; if (L[2].visible) { this.nace = Math.min(1, (this.nace || 0) + dt / 0.8); L[2].scale.setScalar(suave(this.nace)); }
    const bl = this.ojos.paso(dt, m.es, cam);
    // Mientras la Reina mira, la linterna se apaga: así el ojo se ve solo, y da más susto.
    const oscuro = m.es.f === 1 && Math.hypot(yo.p.x - B.SALA_ESPEJOS.x, yo.p.z - B.SALA_ESPEJOS.z) < B.SALA_ESPEJOS.r + 1; this.linterna = Math.max(0, Math.min(1, this.linterna + (oscuro ? -dt * 1.6 : dt * 1.2))); if (oscuro && this.linterna > 0.05 && Math.random() < 0.4) this.linterna *= 0.5;
    // acto 2
    this.part.paso(dt, m, (x, z) => this.piso(x, z)); bl.push(...this.tomas.paso(dt, E.mi.a === 3 ? m.dc : { i: -1, t: 0 }, pa.fx, (n, p, k) => this.suena(n, p, k)));
    this.brazos.paso(dt, m.te, fx); this.ult ||= {}; for (const q of this.brazos.blancos) this.ult[q.id.slice(1)] = { x: q.x, y: q.y, z: q.z }; bl.push(...this.brazos.blancos); const vj = pa.mundo.vivo.secreto.viejo, g = this.brazos.agarra;
    if (g) { vj.visible = true; vj.position.set(g.x, g.y, g.z); vj.rotation.set(1.2, g.yaw + this.t * 0.3, 0.4); this.suelto = 0; } else if (E.mi.a === 1) { this.suelto = Math.min(1, (this.suelto ?? 1) + dt / 0.9); const k = this.suelto; vj.position.x = ARPON.x; vj.position.z = ARPON.z; if (k < 1) vj.position.y = 0.9 + (1 - k) * (1 - k) * 9; vj.rotation.set(-0.14, 0, (1 - k) * 5); }
    // actos 3 y 4
    if (m.f === 5) this.cierra(dt);
    const final = m.f >= 4, plaza = m.f === 3; if (m.f === 1 && u > 9 && cual) { if (!this.carro.dest) { this.suena('desliza'); this.radio('lona'); } this.carro.destapa(); } if (final) actuaFinal(this, u, dt); this.carro.paso(dt, c, m.f, fx);
    if (m.f === 2 || (plaza && m.re.fa === 4)) { const s = this.carro.s; if (Math.floor(s / 1.24) !== this.tr) { this.tr = Math.floor(s / 1.24); if (c.n > 0) this.suena('mq-riel', this.carro.H, 0.9); } }
    let mira = plaza || final ? { x: yo.p.x, y: yo.p.y + 1.5, z: yo.p.z } : null; if (final) mira = { ...this.carro.H }; else if (cual === 'fase4' && u > 3) mira = { x: this.carro.x, y: 1, z: this.carro.z }; this.reina.paso(dt, m.f, m.re, mira, fx); bl.push(...this.reina.blancos);
    if (m.f === 1 && cual) { if (u > 4.4 && !this.canto1) { this.canto1 = 1; this.reina.ruge(1.3); pa.suena('mq-canto', 1.3); } if (u > 7.35 && !this.porton) { this.porton = 1; this.chorro(0, 27.4, 0.2, 90, 8); pa.fx.choque(V(0, 1.4, 27)); pa.suena('explosion', 0.8); pa.sacude(0.7); } }
    if (plaza && cual === 'reina') { if (u > 0.5 && !this.r1) { this.r1 = 1; this.brota(B.LUGARES[2], 3); } if (u > 4.1 && !this.r2) { this.r2 = 1; this.reina.ruge(1.7); pa.suena('mq-ruge', 1.5); pa.sacude(1); } }
    // Desde que suena la sirena el cielo se pone rojo; y el huevo, cada tanto, golpea.
    pa.mundo.mal = Math.max(0, Math.min(1, (pa.mundo.mal || 0) + (m.f >= 1 && m.f < 5 && !(final && u > 19) ? dt / 14 : -dt / 5))); if ((m.f === 2 || plaza) && !cual && (this.toc -= dt) <= 0) { this.toc = 8 + Math.random() * 9; this.suena('mq-toc', this.carro.H, 1.1); this.carro.toc = 1; }
    this.cabina.paso(dt, final && u > 18.6 && u < 23, pa.fx);
    this.focos.paso(dt, plaza ? m.re.fo : [0, 0], plaza ? this.reina.ojo : null, fx); this.ola.paso(dt, plaza ? m.re.ol : null, fx); this.tinta.paso(dt, plaza ? m.re.ti : [], this.reina.sube > 0.3 ? this.reina.ojo : null, fx);
    if (this.reina.sube > 0.5 && this.reina.sube < 1 && !lej(this.reina.x, this.reina.z, yo.p, 60)) pa.sacude(dt * 1.2);
    this.bl = bl; this.pasoRadio(dt); this.historia(E, m, yo); if ((this.tD -= dt) <= 0 && this.dano.size) { this.tD = 0.15; for (const [id, d] of this.dano) this.manda(`blanco:${id}:${Math.round(d)}`); this.dano.clear(); }
  }
  /** Frases que dependen de en qué van, no de un suceso. */
  historia(E, m, yo) {
    if (pa0(this.pa)) return; const cerca = (p, r) => Math.hypot(p.x - yo.p.x, p.z - yo.p.z) < r; if (E.luz && this.pa.tiempo > 1) this.radio('luz'); if (E.luz && !m.cf.o && cerca(B.CAJA_FUERTE, 4) && yo.p.y > 3) this.radio('caja'); if (E.luz && m.f === 0 && E.le.every(Boolean)) this.radio('lentes'); if (E.paso === 8 && !m.f) { this.radio('cayo'); this.radio(E.mi.m ? 'sirena' : 'rayo'); } if (E.mi.m) this.radio('centella');
  }
  // Empieza, corre y corta las escenas. Quien mira la partida también las ve.
  escena(dt, m) {
    const k = m.f === 1 ? 'despierta' : m.f >= 4 ? 'final' : m.f === 3 && m.t > 0 ? (m.re.fa === 1 ? 'reina' : 'fase' + m.re.fa) : null, tot = k === 'despierta' ? B.CINE.despierta : k === 'final' ? B.CINE.final : k === 'reina' ? B.CINE.reina : k === 'fase4' ? B.CINE.suelta : B.CINE.fase;
    if (k !== this.llave) { this.llave = k; this.salta = false; this.u = k ? Math.max(0, tot - m.t) : 0; this.pa.control?.pulso?.('usa'); } else if (k) { this.u += dt; const v = tot - m.t; if (k !== 'final' || m.f === 4) if (Math.abs(v - this.u) > 0.5) this.u = v; }
    if (k && k !== 'final' && this.u > 1 && !this.salta && this.pa.control && this.pa.control.pulso('salta')) this.salta = true; // solo la mira quien quiere
    const va2 = k && !this.salta && this.u < LARGA[k] ? k : null; if (va2 !== this.cine) { this.cine = va2; this.eC.hidden = !va2; this.eC.querySelector('p').className = ''; this.eC.querySelector('em').textContent = va2 && va2 !== 'final' ? (document.body.classList.contains('toca') ? 'Toca saltar para seguir' : 'Espacio para seguir') : ''; document.body.classList.toggle('encine', !!va2); if (va2) this.pa.control?.suelta?.(); }
  }
  /** La cámara, si hay una escena corriendo. */
  ojo(c) { if (!this.cine) return false; encuadra(c, this.escenas[this.cine], this.u); return true; }

  // ── los disparos ──
  manda(que) { const pa = this.pa; if (pa.D) pa.D.pide(pa.uid, 0, que, { ...pa.jota(), x: pa.yo.p.x, y: pa.yo.p.y, z: pa.yo.p.z }); else pa.red.golpea('p:' + que, 0, 'n', 1); }
  hiere(q, dano, p, dir) {
    const pa = this.pa, uno = q.id[0] === 'e' || q.id[0] === 'd' || q.id === 'r'; if (uno) { if (this.t - (this['u' + q.id] || -9) < 0.45) return; this['u' + q.id] = this.t; this.manda(`blanco:${q.id}:1`); } else this.dano.set(q.id, (this.dano.get(q.id) || 0) + (Number.isFinite(dano) && dano < 1e5 ? dano : 4000));
    pa.hud.marca('c'); if (dir) pa.fx.salpica(p, dir, 1.5, 0xffa020); if (this.t - this.pts > 0.12) { this.pts = this.t; pa.gana(10); if (pa.sonido.raro('mq-da', 0.07)) this.suena('mq-ampolla', p, 0.35); }
  }
  toca(q, o, d) { a.set(q.x - o.x, q.y - o.y, q.z - o.z); const t = a.dot(d), h = q.r * q.r - (a.lengthSq() - t * t); return h < 0 || t < 0 ? Infinity : Math.max(0, t - Math.sqrt(h)); }
  /** Una bala que recorre hasta `hasta`. Devuelve dónde dio, o Infinity. */
  tira(o, d, hasta, dano) { let m = null, t = hasta; for (const q of this.bl) { if (q.soloRayo) continue; const v = this.toca(q, o, d); if (v < t) { t = v; m = q; } } if (!m) return Infinity; this.hiere(m, dano, a.copy(o).addScaledVector(d, t).clone(), d); return t; }
  /** Algo que vuela: ¿choca con un blanco en este tramo? */
  roza(p, d, l, rayo) { let t = Infinity; for (const q of this.bl) if (!q.soloRayo || rayo) t = Math.min(t, this.toca(q, p, d)); return t < l ? t : Infinity; }
  estalla(p, radio, dano) { for (const q of this.bl) { if (q.soloRayo) continue; const l = Math.max(0, Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) - q.r); if (l <= radio) this.hiere(q, (Number.isFinite(dano) ? dano : 4000) * (1 - 0.65 * l / radio), V(q.x, q.y, q.z), null); } }
  centella(p, radio, color) { for (const q of this.bl) if (Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) - q.r <= radio) { const v = V(q.x, q.y, q.z); this.pa.fx.rayo(p.clone(), v, color, true, 9); this.hiere(q, 6500, v, null); } }
  mazazo(o, eje, alcance, dano) { for (const q of this.bl) { if (q.soloRayo) continue; a.set(q.x - o.x, q.y - o.y, q.z - o.z); const l = a.length() - q.r; if (l > alcance + 0.3 || a.normalize().dot(eje) < 0.6) continue; this.hiere(q, dano, V(q.x, q.y, q.z), eje); return true; } return false; }

  // ── lo que dice la pantalla ──
  meta(E) {
    const m = E.mq, o = B.objetivo(E); if (!o || this.pa.fin || this.cine) return null; if (m.f || !E.luz || E.fa.f === 1) { if (E.fa.f === 1 && !m.f && Math.hypot(this.pa.yo.p.x - FARO.x, this.pa.yo.p.z - FARO.z) > 13) return [o[0], 'Vuelve: solo se calienta si alguien lo cuida', o[2]]; return o; }
    const pistas = []; if (!E.le.every(Boolean)) { if (!E.le[0]) pistas.push(m.cf.o ? 'La caja fuerte del hotel está abierta' : 'Hotel, pieza 2: la caja fuerte. Busca dibujos que brillan'); if (!E.le[1]) pistas.push(m.al >= B.ALMAS_PILETA ? 'La lente subió en la piscina de las termas' : `Piscina de las termas: ${m.al} de ${B.ALMAS_PILETA} almas`); if (!E.le[2]) pistas.push(m.es.f === 2 ? 'La lente quedó en la sala de espejos' : 'Casa del Terror: algo mira desde los espejos'); }
    if (o[1]) { if (!E.mi.m && E.mi.a !== 3 && (E.mi.a || E.mi.b.every(Boolean)) && !m.pz.every(Boolean)) pistas.push(`Aparte: faltan piezas para el banco, ${m.pz.filter(Boolean).length} de 2`); pistas.push(o[1]); } return [o[0], pistas[Math.floor(this.t / 7) % pistas.length] || '', o[2]];
  }
  grande(E) {
    const m = E.mq; if (!m || this.cine) return null; if (m.f === 2) return { nombre: 'El huevo', queda: m.cz.h / 100, abre: m.cz.n > 0, pista: m.te.length ? 'Rompe las ampollas del brazo' : m.cz.n === -1 ? 'Sácaselos de encima' : m.cz.n === -2 ? 'Se devuelve' : m.cz.n > 0 ? 'Avanza' : 'Párate en el círculo' };
    if (m.f !== 3 || m.re.fa === 4) return null; const r = m.re, viva = r.fa === 1 ? m.te.reduce((s, t) => s + t.v.reduce((x, y) => x + y, 0), 0) / 12 : r.h, tot = (3 - r.fa + (r.fa === 1 && !m.te.length ? 1 : viva)) / 3;
    return { nombre: 'La Reina de la Marea', queda: tot, abre: r.o > 0 || (r.fa === 3 && !(r.m > 0)), pista: r.fa === 1 ? 'Rompe las ampollas de los brazos varados' : r.fa === 2 ? (r.o > 0 ? 'Al ojo, ahora' : 'Enciéndele un foco') : 'Dispárale al arpón' };
  }
  /** Rótulos sobre el mundo: el huevo cuando está lejos, los focos cuando sirven. */
  marcas() {
    const m = this.m, yo = this.pa.yo, l = []; if (!m || this.cine) return l; const pon = (id, n, x, y, z) => { const d = Math.hypot(x - yo.p.x, z - yo.p.z); if (d > 6) l.push({ id: '_' + id, nombre: `${n} · ${Math.round(d)} m`, x, y, z }); };
    if (m.f === 2 || (m.f === 3 && m.re.fa === 4)) pon('huevito', 'Huevo', this.carro.x, 2.5, this.carro.z); if (m.f === 3 && m.re.fa === 2 && !(m.re.o > 0) && !(m.re.m > 0)) B.FOCOS.forEach((F, i) => { if (m.re.fo[i] === 0 && F.sirve.includes(m.re.l)) pon('foco' + i, 'Foco', F.x, 2.4, F.z); }); return l;
  }
}
const lej = (x, z, p, r) => Math.hypot(x - p.x, z - p.z) > r, pa0 = pa => pa.oculto || pa.fin;
