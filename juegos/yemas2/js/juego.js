// La partida: junta el mundo, el jugador, los zombies, la red y la pantalla.
// Este objeto es el `pa` que reciben yo.js, tiros.js y uso.js.
//
// Quien dirige simula los zombies y el estado común (direccion.js) y los
// publica en su `zb`; los demás los dibujan y le piden cosas con golpes sin
// daño dirigidos a `p:<qué>`. Todo lo que pasa llega como sucesos numerados,
// también a quien dirige: así hay un solo camino para efectos y puntos.
import * as THREE from 'three';
import { Solidos, Caminos } from './fisica.js';
import { CAMPANAS, ID, LIMITES, INICIO, NIDOS, TRAMPAS, PRENSA, CAJAS, JEFE, BEBIDAS, MAQUINAS, MAXBEBIDAS, LENTES, FARO } from './mapa.js';
import { Direccion, MEJORAS, FARO_CERCA } from './direccion.js';
import { estadoVacio, abreEstado } from './estado.js';
import { abreZombi, aire, CLASES, cabezaAve, GARGAJO, PISOTON } from './zombis.js';
import { Retos, CADA } from './retos.js';
import { Horda } from './huevos.js';
import { Jugador, ASIENTOS, huevoFrito } from './jugadores.js';
import { Yo, CAIDO } from './yo.js';
import { Proyectiles, forma, FORMA } from './tiros.js';
import { Efectos } from './efectos.js';
import { Uso } from './uso.js';
import { NOMBRE_MEJORA } from './hud.js';
import { ARSENAL, PORNUM, datos } from './arsenal.js';
import { COMO } from './red.js';

const EST = ['pie', 'agacha', 'desliza', 'caido', 'fuera'];
const YEMA = { podrido: 0x8a7a1c, hinchado: 0x68702a, avestruz: 0xc98a1a, polluelo: 0xb8923a, clueca: 0xe08a10, escupidor: 0x86c81e };
const VOZ = { escupidor: 'hinchado' }; // el que no tiene voz propia usa la de otro
const GRANDES = { avestruz: 'El avestruz', clueca: 'La Clueca' };
// El balneario tiene sus propios bichos: mismas reglas, otro cuerpo, otra sangre y otro nombre.
const MAR = {
  yema: { podrido: 0x6f8f4a, hinchado: 0xb07a3a, avestruz: 0xc98a1a, polluelo: 0xd0713a, clueca: 0xe0902a, escupidor: 0x3a2a5a },
  grandes: { avestruz: 'El Buzo', clueca: 'El Almirante' },
  hitos: {
    avestruz: ['Viene el Buzo', 'córrete cuando baje el ancla', 'rojo', 'plaga'],
    clueca: ['Despertó el Almirante', 'dispárale cuando se asome; salta cuando caiga', 'rojo', 'clueca'],
    cayo: ['Cayó el Almirante', 'queda despertar la sirena del faro', 'yema', 'revienta'],
    amanece: ['Amaneció en Cáscara Brava', 'misión cumplida', 'yema', 'amanece'],
  },
};
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3();
const F = {}, LUZ = {}, GOLPE = {};
const lim = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));

const HITOS = {
  silo: ['El silo está abierto', 'la Prensa ya funciona', 'yema', 'puerta'],
  cancion: ['♪ Las tres gallinitas', 'cantan para ti', 'yema', null],
  forja: ['La caldera está forjando', 'aguanta 45 segundos', 'azul', 'trampa'],
  diapason: ['Los frascos resuenan', 'algo se soltó en el laboratorio', 'azul', 'alma'],
  sol: ['El sol está listo', 'recógelo en la caldera', 'yema', 'gallinita'],
  alborada: ['La Alborada', 'tómala en la mesa de trabajo', 'yema', 'aparece'],
  dial: ['La hora es correcta', 'los nidos tienen hambre de almas', 'azul', 'energia'],
  nido: ['Un nido se llenó', 'hay un huevo de oro', 'yema', 'alma'],
  avestruz: ['Viene el avestruz', 'córrete cuando agache la cabeza', 'rojo', 'plaga'],
  clueca: ['La Clueca despertó', 'dispárale cuando abra las alas', 'rojo', 'clueca'],
  cayo: ['La Clueca cayó', 'despierta al gallo de la veleta', 'yema', 'revienta'],
  amanece: ['Amaneció en El Nidal', 'misión cumplida', 'yema', 'amanece'],
  botella: ['Una botella con un mensaje', '«quedan más: quiébralas todas»', 'azul', 'alma'],
  botellas: ['Los tres mensajes dicen lo mismo', '«las boyas cantan: repítelo en las campanas del muelle»', 'yema', 'aparece'],
  arpon: ['El mar devolvió algo', 'está clavado en la punta del muelle', 'yema', 'puerta'],
  clava: ['El arpón llama a la tormenta', 'cuida el pararrayos hasta que caiga el rayo', 'azul', 'energia'],
  rayo: ['¡Le cayó el rayo!', 'llévalo caliente al banco del astillero', 'yema', null],
  centella: ['La Centella', 'tómala en el banco del astillero', 'yema', 'aparece'],
  lente: ['Una lente del faro', 'en pantalla dice dónde están las que faltan', 'azul', 'alma'],
  lentes: ['Tienes las tres lentes', 'llévalas al faro', 'yema', 'alma'],
  faro: ['El faro se está calentando', 'quédense cerca y aguanten', 'azul', 'energia'],
  prendido: ['El faro alumbra otra vez', 'y algo muy grande lo vio', 'yema', 'energia'],
  pluma: ['La caja sorpresa voló', 'búscala en otra parte', 'azul', 'cacareo'],
};

export class Juego {
  constructor(o) {
    Object.assign(this, o); // mundo muebles armas pintor hud sonido control red calidad escArma camArma lienzo
    this.uid = this.red.yo;
    this.solidos = new Solidos(this.mundo.cajas);
    this.caminos = new Caminos(this.solidos, LIMITES, {});
    this.camara = new THREE.PerspectiveCamera(75, 1, .05, 400);
    this.fx = new Efectos(this.mundo, this.solidos, this.calidad);
    this.mar = ID === 'balneario' ? MAR : null;
    this.horda = new (this.Horda || Horda)(this.mundo, 44, this);
    this.yema = this.mar?.yema || YEMA; this.grandes = this.mar?.grandes || GRANDES;
    this.proyectiles = new Proyectiles(this);
    this.E = estadoVacio();
    this.D = null;
    this.zs = new Map();     // zombies que llegan por la red
    this.lz = [];
    this.ex = new Map();     // heridas y destellos por zombie
    this.jug = new Map();    // los otros huevos
    this.fritos = new Map();
    this.pend = new Map();   // lo pedido a quien dirige
    this.vistas = new Set(); // puertas ya abiertas aquí
    this.nv = 0;             // último suceso aplicado
    this.sinZb = 0;
    this.ronda = 0;
    this.tiempo = 0;
    this.ener = 0;
    this.agonia = 0;
    this.socorro = 0;
    this.congelado = false;
    this.fin = null;
    this.reviviendo = null;
    this.tiro = null;
    this.lanzados = [];
    this.golpeado = 0;
    this.temblor = 0;
    this.finos = { dano: 0, caido: 0, flash: 0 };
    this.previa = { caja: 0, prensa: 0, tr: TRAMPAS.map(() => 0) };
    this.canonFrio = 0; this.garraT = 0;
    if (this.mundo.rayos) this.mundo.rayos.alTrueno = (f) => this.suena('trueno', .35 + f * .4);
    this.toque = 0;

    // Las luces existen desde el principio: agregar una después obliga a
    // recompilar todos los materiales.
    const L = this.linterna = new THREE.SpotLight(0xffeccf, 26, 26, .5, .75, 1.5);
    if (this.calidad === 'alta') {
      L.castShadow = true;
      L.shadow.mapSize.set(1024, 1024);
      L.shadow.camera.near = .3;
      L.shadow.bias = -.0006;
      L.shadow.normalBias = .02;
    }
    this.mundo.escena.add(L, L.target);
    this.solArma = new THREE.DirectionalLight(0xffffff, 1);
    this.cieloArma = new THREE.HemisphereLight(0x9fb4d0, 0x3a2c1c, .5);
    // Un relleno fijo desde atrás de la cámara: sin él, de noche el arma es una mancha negra.
    const relleno = new THREE.DirectionalLight(0xc4d2e8, 2.8);
    relleno.position.set(-.8, 1, 1.5);
    this.escArma.add(this.solArma, this.cieloArma, relleno);
    this.escArma.environmentIntensity = 1.3;

    const orden = Math.max(0, this.red.orden(this.uid));
    this.asiento = orden % ASIENTOS.length;
    this.yo = new Yo(this, orden % INICIO.length);
    [this.yo.p.x, this.yo.p.z] = INICIO[orden % INICIO.length];
    if (this.red.mirando) this.yo.est = 'fuera';
    this.uso = new Uso(this);
    this.retos = new Retos();
    this.marea = this.traeMision?.(this) || null; // «La Ofrenda», en el balneario
  }

  // ---- lo que piden yo, tiros y uso ----
  suena(n, f) { this.sonido.suena(n, f); }
  suenaEn(n, p, k) { this.sonido.suenaEn(n, p, k); }
  // Cada pisada del Almirante se siente en el suelo.
  pisoton(z, lejos) { this.sacude(Math.max(0, .22 - lejos * .01)); this.suenaEn('pisoton', v1.set(z.x, z.y + .2, z.z), .8); }
  sacude(f) { this.temblor = Math.min(1, this.temblor + f); }
  alDisparar(d) { this.golpeado++; this.tiro = { i: Date.now(), n: (this.tiro?.n || 0) + 1, a: ARSENAL[d.id].n, p: d.pap ? 1 : 0 }; }
  alSonarTiro(d) { this.sonido.dispara(d.id, d.pap); }
  solo() { return this.red.local || this.red.presentes().length <= 1; }
  zombis() { return this.D ? this.D.h.l : this.lz; }

  companeros() {
    const l = [];
    for (const [uid, j] of this.jug) if (!this.red.fuera.has(uid) && j.est !== 'fuera') l.push({ uid, nombre: this.red.nombre(uid), x: j.x, y: j.y, z: j.z, est: j.est });
    return l;
  }

  gana(n) {
    if (!n) return;
    if (n > 0 && this.E.fx.doble > 0) n *= 2;
    this.yo.puntos += n;
    this.hud.suma(n);
  }

  deuda() { let d = 0; for (const p of this.pend.values()) d += p.costo; return d; }

  paga(costo, hecho) {
    if (this.yo.puntos - this.deuda() < costo) { this.suena('nopuedo'); return false; }
    if (costo) { this.yo.puntos -= costo; this.hud.suma(-costo); }
    hecho?.();
    return true;
  }

  pide(que, costo = 0, hecho) {
    if (this.yo.puntos - this.deuda() < costo) { this.suena('nopuedo'); return false; }
    const id = this.D ? (this.idp = (this.idp || 0) + 1) : this.red.golpea('p:' + que, 0, 'n', 1);
    this.pend.set(id, { costo, hecho, t: 5 });
    if (this.D) this.D.pide(this.uid, id, que, { ...this.jota(), x: this.yo.p.x, y: this.yo.p.y, z: this.yo.p.z });
    return true;
  }

  pega(z, dano, como, punto, dir) {
    const e = this.extra(z.id), cab = como === 'c', b = this.yo.bebidas;
    if ((como === 'n' || cab) && b.has('doble')) dano *= 1.33;
    if (cab && b.has('gaviota')) dano *= 1.6;
    e.golpe = 1;
    this.horda.golpea?.(z.id, punto, dir, como);
    if (punto) {
      if (!'eobr'.includes(como) && this.lejos(punto) < 34) this.fx.salpica(punto, dir, cab ? 1.4 : 1, this.yema[z.tipo]);
      if (como === 'n' || cab) {
        forma(z, F);
        const c = Math.cos(z.yaw), s = Math.sin(z.yaw), x = punto.x - z.x, y = punto.y - F.y, w = punto.z - z.z;
        e.hoyos[e.ih++ % 2] = [(x * c - w * s) / F.k, y / F.k, (x * s + w * c) / F.k, cab ? .13 : .1];
      }
    }
    // Diez puntos por zombie y por disparo, no por perdigón.
    if (e.pag !== this.golpeado || como === 'm') { e.pag = this.golpeado; this.gana(10); }
    this.hud.marca(cab ? 'c' : '');
    if (cab && !e.sinCasco && (z.tipo === 'podrido' || z.tipo === 'avestruz' && z.pelado)) { e.sinCasco = true; if (z.tipo === 'podrido' && !this.mar && this.horda.conCasco(z.id) && punto) this.fx.saltaCasco(punto, dir); }
    if (this.sonido.raro('acierto', .045)) this.suena(cab ? 'acierto-cabeza' : 'acierto');
    if (this.D) this.D.h.golpea(z.id, dano, como, this.uid);
    else this.red.golpea('z:' + z.id, dano, como);
  }

  extra(id) {
    let e = this.ex.get(id);
    if (!e) this.ex.set(id, e = { hoyos: [], ih: 0, golpe: 0, pag: -1, est: '' });
    return e;
  }

  empuja(p, r) {
    for (const z of this.zombis()) {
      if (z.est === 'muere' || Math.abs(z.y - p.y) > 1.5) continue;
      const m = r + aire(z.tipo) - .4, dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz);
      if (d >= m || d < 1e-4) continue;
      const nx = p.x + dx / d * (m - d), nz = p.z + dz / d * (m - d);
      if (this.solidos.cabe(nx, p.y + .02, nz, r, 1.2, true)) { p.x = nx; p.z = nz; }
    }
  }

  revive(uid) {
    this.red.golpea('u:' + uid, 0, 'n', 1);
    this.yo.revividos++;
    this.suena('reanima');
  }

  pieza(texto) { this.hud.anuncia('Encontraste una pieza', texto, 'azul'); }
  frasco(i) { this.muebles.fra[i].userData.golpe = 0; this.sonido.frasco(i); }
  leeNota(i) {
    this.control.libera();
    this.leyendo = true;
    this.hud.nota(i, () => { this.leyendo = false; if (this.control.activo) this.control.toma(); });
  }

  alLanzar(b) {
    if (this.red.local) return;
    this.lanzados.push([Date.now(), b.que, ...[b.p.x, b.p.y, b.p.z, b.v.x, b.v.y, b.v.z, b.vida].map((n) => Math.round(n * 100) / 100), b.pap ? 1 : 0]);
    if (this.lanzados.length > 4) this.lanzados.shift();
  }

  alHerir(n, x, z) {
    if (Number.isFinite(x)) {
      const y = this.yo.yaw, dx = x - this.yo.p.x, dz = z - this.yo.p.z;
      this.hud.dano(Math.atan2(dx * Math.cos(y) - dz * Math.sin(y), -dx * Math.sin(y) - dz * Math.cos(y)));
    }
    this.finos.dano = 1;
    this.sacude(.35);
    this.suena('mordida');
  }

  alCaer() {
    this.agonia = 0;
    this.suena('caido');
    // Quién te levanta lo dice el panel de caído; aquí se encimaba con lo mismo.
    if (this.solo() && !(this.yo.auxilio > 0)) this.hud.di('Se acabó');
  }

  alLevantar() {
    this.suena('reanima');
    this.hud.di('De pie otra vez');
    this.pide('aparto');
    this.fx.empujon(v1.set(this.yo.p.x, this.yo.p.y + .15, this.yo.p.z));
  }

  alMorir() {
    if (this.red.local) return this.termina();
    this.red.accion('muere', { pts: this.yo.puntos, zk: this.yo.bajas, r: this.ronda });
    this.hud.anuncia('Quedaste fuera', 'vuelves en la próxima ronda', 'rojo');
    this.frie(this.uid, this.yo.p);
  }

  termina() {
    if (this.fin) return;
    this.fin = { ronda: this.ronda, tiempo: this.tiempo, puntos: this.yo.puntos, bajas: this.yo.bajas, cabezas: this.yo.cabezas, caidas: this.yo.caidas, revividos: this.yo.revividos, alba: this.E.paso >= 9, marea: this.E.mq?.f === 5 };
    this.suena('fin');
    this.alFin?.(this.fin);
  }

  frie(uid, p) {
    if (this.fritos.has(uid)) return;
    const g = huevoFrito(), y = this.solidos.suelo(p.x, p.z, .2, p.y + .6);
    g.position.set(p.x, (y > -50 ? y : p.y) + .01, p.z);
    this.mundo.escena.add(g);
    this.fritos.set(uid, g);
  }

  lejos(p) { return v3.copy(this.camara.position).distanceTo(p); }

  // ---- red ----
  alGolpe(de, x) {
    const [id, blanco, dano, como] = x;
    if (typeof blanco !== 'string') return;
    if (blanco === 'u:' + this.uid) { if (this.yo.est === 'caido') this.yo.levanta(); return; }
    if (!this.D) return;
    if (blanco.startsWith('z:')) {
      const z = +blanco.slice(2);
      this.extra(z).golpe = 1;
      this.D.h.golpea(z, Math.min(9e8, +dano || 0), COMO[como] || 'n', de);
    } else if (blanco.startsWith('p:')) {
      const j = this.jug.get(de);
      if (j) this.D.pide(de, id, blanco.slice(2), { uid: de, x: j.x, y: j.y, z: j.z, pie: j.est === 'pie' });
    }
  }

  alEstado(uid, e, nuevo) {
    let j = this.jug.get(uid);
    if (!j) {
      j = { m: new Jugador(this.red.orden(uid) % ASIENTOS.length, this.armas), x: e.x, y: e.y, z: e.z, yaw: e.a, pitch: e.i, est: 'pie', dis: e.s?.n || 0, lan: 0, pose: {} };
      this.mundo.escena.add(j.m.g);
      this.jug.set(uid, j);
    }
    j.e = e;
    const pos = EST[e.e] || 'pie';
    if (pos === 'fuera' && j.est !== 'fuera' && !nuevo) this.frie(uid, j);
    j.est = pos === 'agacha' || pos === 'desliza' ? 'pie' : pos;
    j.postura = pos;
    const id = PORNUM[e.ar] || 'cascarita';
    if (j.arma !== id || j.pap !== !!e.m) { j.arma = id; j.pap = !!e.m; j.m.ponArma(id, j.pap); }
    if (e.s && e.s.n > j.dis) { j.tiros = Math.min(4, nuevo ? 0 : e.s.n - j.dis); j.dis = e.s.n; j.con = e.s; }
    let tope = j.lan;
    for (const l of Array.isArray(e.l) ? e.l : []) {
      if (!(l[0] > j.lan)) continue;
      tope = Math.max(tope, l[0]);
      if (!nuevo) this.proyectiles.ajeno(l[1], new THREE.Vector3(l[2], l[3], l[4]), new THREE.Vector3(l[5], l[6], l[7]), l[8], !!l[9]);
    }
    j.lan = tope;
  }

  alIrse(uid) {
    const j = this.jug.get(uid);
    if (j) { this.mundo.escena.remove(j.m.g); this.jug.delete(uid); }
  }

  publica() {
    const y = this.yo, f = y.fase, est = y.est === 'fuera' ? 4 : y.est === 'caido' ? 3 : y.desliz > 0 ? 2 : y.agachado ? 1 : 0;
    this.red.publica({
      x: y.p.x, y: y.p.y, z: y.p.z, a: y.yaw, i: y.pitch, v: y.vel, la: y.mx, ad: y.my, e: est, ai: y.suelo ? 0 : 1,
      ar: ARSENAL[y.arma.id].n, m: y.arma.pap ? 1 : 0, s: this.tiro || undefined, rc: f === 'recarga' ? 1 : 0, gl: f === 'golpe' ? 1 : 0,
      d: Math.round((1 - y.vida / y.max) * 100) / 100, p: y.puntos, k: y.bajas, c: y.cabezas, cd: y.caidas, re: y.revividos,
      rv: this.reviviendo || undefined, ha: this.hablando ? 1 : 0, l: this.lanzados.filter((l) => Date.now() - l[0] < 2500),
      zb: this.D ? this.D.cierra() : undefined,
    });
  }

  jota() { return { uid: this.uid, pie: this.yo.est === 'pie' }; }

  dirige(dt) {
    const debo = this.red.dirige(!!this.D) && !this.fin;
    if (debo && !this.D) {
      this.D = new Direccion({ solidos: this.solidos, caminos: this.caminos, semilla: this.red.semilla });
      const b = this.red.zb() || this.red.ultimoZb;
      if (b) { this.D.adopta(b); this.nv = Math.max(this.nv, this.D.nev - 1); }
      else if (this.red.ronda > 1) this.D.ronda = this.red.ronda - 1;
      this.E = this.D.E;
      this.zs.clear();
      this.pend.clear();
    } else if (!debo && this.D) { this.D = null; this.pend.clear(); }
    if (this.D) {
      const J = [];
      if (this.yo.est !== 'fuera') J.push({ ...this.jota(), x: this.yo.p.x, y: this.yo.p.y, z: this.yo.p.z });
      for (const j of this.companeros()) J.push({ uid: j.uid, x: j.x, y: j.y, z: j.z, pie: j.est === 'pie' });
      if (J.length) this.D.paso(dt, J);
      this.E = this.D.E;
      this.ronda = this.D.ronda;
      this.sucesos(this.D.ev);
      this.po = this.D.po;
      return;
    }
    const b = this.red.zb();
    if (!b || b === this.ub) { this.mueve(dt); return; }
    this.ub = b;
    this.E = abreEstado(b.e);
    this.ronda = b.r;
    this.po = (b.o || []).map((o) => ({ id: o[0], m: MEJORAS[o[1]], x: o[2], y: o[3], z: o[4], t: o[5] }));
    const hay = new Set();
    for (const a of b.z || []) {
      const n = abreZombi(a), z = this.zs.get(n.id);
      hay.add(n.id);
      if (!z) this.zs.set(n.id, Object.assign(n, { m: { x: n.x, y: n.y, z: n.z, yaw: n.yaw, p: n.p } }));
      else {
        const { x, y, z: w, yaw, p } = z, otro = z.est !== n.est;
        Object.assign(z, n, { x, y, z: w, yaw, p: otro ? n.p : p });
        z.m = { x: n.x, y: n.y, z: n.z, yaw: n.yaw, p: n.p };
        if (Math.hypot(n.x - x, n.z - w) > 3) { z.x = n.x; z.y = n.y; z.z = n.z; }
      }
    }
    for (const id of this.zs.keys()) if (!hay.has(id)) this.zs.delete(id);
    this.lz = [...this.zs.values()];
    if (!this.nv) this.nv = Math.max(0, ...(b.v || []).map((e) => e[0]));
    this.sucesos(b.v || []);
    this.mueve(dt);
  }

  mueve(dt) {
    const k = 1 - Math.exp(-dt * 11);
    for (const z of this.lz) {
      const m = z.m;
      z.x += (m.x - z.x) * k; z.y += (m.y - z.y) * k; z.z += (m.z - z.z) * k; z.p += (m.p - z.p) * k;
      let g = (m.yaw - z.yaw) % (Math.PI * 2);
      if (g > Math.PI) g -= Math.PI * 2; else if (g < -Math.PI) g += Math.PI * 2;
      z.yaw += g * k;
    }
  }

  // ---- lo que va pasando ----
  sucesos(l) {
    for (const e of l) if (e[0] > this.nv) { this.nv = e[0]; this.suceso(e); }
  }

  suceso([, t, ...a]) {
    const yo = this.yo;
    if (t === 'k') {
      const [uid, como, id, x, y, z, c] = a, tipo = CLASES[c] || 'podrido', k = FORMA[tipo].k, cab = como === 'c';
      v1.set(x, y + 1.13 * k, z);
      if (this.lejos(v1) < 40) this.fx.revienta(v1, k, cab, this.yema[tipo]);
      this.horda.muere?.(id, como, x, y, z, this);
      if (como === 'r' && this.lejos(v1) < 40) for (let i = 0; i < 3; i++) this.fx.rayo(v1, v2.set(x + (Math.random() - .5) * 1.4, y + Math.random() * 1.9, z + (Math.random() - .5) * 1.4), 0x7cc4ff, !i, 4);
      this.suenaEn(cab ? 'cabeza' : 'revienta', v1);
      if (uid === this.uid) {
        yo.bajas++;
        if (cab) yo.cabezas++;
        this.gana(tipo === 'avestruz' ? 500 : cab ? 90 : como === 'm' ? 120 : 50);
        this.hud.marca('k');
        const z = this.zombis().find((q) => q.id === id), r = this.retos.baja({ como, x, z: a[5], dist: Math.hypot(x - yo.p.x, a[5] - yo.p.z), asomado: !!z && z.ven != null });
        if (r) this.cumple(r);
      }
      this.ex.delete(id);
    } else if (t === 'q') this.marea?.suceso(a);
    else if (t === 'b') { if (a[0] === this.uid) this.muerden(a[1], a[2], a[3]); }
    else if (t === 's') { // cayó el Almirante: la onda corre por el suelo
      v1.set(a[0], a[1] + .2, a[2]); this.fx.empujon(v1); this.fx.choque(v1); this.suenaEn('explosion', v1); this.sacude(Math.max(0, 1 - this.lejos(v1) * .03));
      const q = Math.hypot(yo.p.x - a[0], yo.p.z - a[2]); if (q < a[3] && yo.p.y - a[1] < PISOTON.alto) this.muerden(PISOTON.danio * (1 - q / a[3] * .5), a[0], a[2]);
    }
    else if (t === 'm') { const c = CAMPANAS[a[0]]; if (c) { this.muebles.secreto?.toca(a[0]); this.suenaEn('camp' + a[0], v1.set(c.x, 2, c.z), 1.2); if (a[1] === 0) setTimeout(() => this.suenaEn('nopuedo', v1.set(c.x, 2, c.z), 1), 260); } }
    else if (t === 'z') { // el rayo en el pararrayos
      const p = new THREE.Vector3(a[0], a[1] + 9, a[2]), q = v2.set(a[0], a[1] + 1.4, a[2]).clone(), l = this.lejos(q); for (let i = 0; i < 3; i++) this.fx.rayo(new THREE.Vector3(a[0] + 4 - i * 3, a[1] + 42, a[2] - 5), p, 0xbfe0ff, true, 16); this.fx.rayo(p, q, 0xbfe0ff, true, 10); this.fx.descarga(q); this.fx.empujon(q); this.finos.flash = Math.max(this.finos.flash || 0, Math.min(1, 14 / Math.max(8, l))); this.sacude(Math.max(0, 1 - l * .02)); this.suena('trueno');
    }
    else if (t === 'w') { v1.set(a[0], a[1], a[2]); this.fx.pompaRompe(v1, a[3]); this.suenaEn('pompa', v1, 1); }
    else if (t === 'g') { this.fx.gargajo(v1.set(a[0], a[1], a[2]), v2.set(a[3], a[4], a[5])); this.suenaEn('ataca', v1, .8); }
    else if (t === 'c') { // el avestruz se estrelló
      v1.set(a[0], a[1] + 1, a[2]);
      this.fx.choque(v1);
      this.suenaEn('puerta', v1);
      this.sacude(Math.max(0, .7 - this.lejos(v1) * .035));
    }
    else if (t === 'x') {
      const [x, y, z, r, d] = a;
      v1.set(x, y + .8, z);
      this.fx.explosion(v1, r, 0x9fd04a, .45);
      this.suenaEn('explosion', v1, .8);
      const q = v1.distanceTo(v2.set(yo.p.x, yo.p.y + .9, yo.p.z));
      if (q < r) { yo.hiere(d * (1 - q / r * .7), x, z); this.sacude(.6); }
    } else if (t === 't') this.suena('tabla');
    else if (t === 'r') this.nuevaRonda(a[0], a[1]);
    else if (t === 'f') this.suena('finronda');
    else if (t === 'p') {
      const m = MEJORAS[a[0]];
      this.hud.anuncia(NOMBRE_MEJORA[m], '', 'yema', 2.4);
      this.suena('mejora');
      if (m === 'despensa') yo.llena();
      if (m === 'bomba') { this.gana(400); this.finos.flash = 1; this.sacude(.8); this.suena('explosion'); }
      if (m === 'tablas') this.gana(200);
    } else if (t === 'a') {
      const n = NIDOS[a[0]];
      this.fx.alma(v1.set(a[1], a[2] + 1, a[3]), v2.set(n.x, .7, n.z));
      this.suenaEn('alma', v1, .6);
    } else if (t === 'd') { if (a[0] === this.uid) { yo.puntos += a[1]; this.hud.suma(a[1]); } }
    else if (t === 'h') this.hito(a[0]);
    else if (t === 'ok' || t === 'no') {
      const p = a[0] === this.uid && this.pend.get(a[1]);
      if (!p) return;
      this.pend.delete(a[1]);
      if (t === 'no') { this.suena('nopuedo'); return; }
      if (p.costo) { yo.puntos = Math.max(0, yo.puntos - p.costo); this.hud.suma(-p.costo); }
      p.hecho?.(a[2]);
    }
  }

  muerden(dano, x, z) {
    const yo = this.yo, vivo = yo.est === 'pie' && !(yo.salvado > 0) && !yo.vuelo;
    yo.hiere(dano, x, z); this.retos.herido();
    if (!vivo) return;
    if (this.mar && dano === GARGAJO.danio) this.finos.tinta = 1;
    // Piel de Erizo: al que muerde le sale caro.
    if (yo.bebidas.has('erizo')) for (const q of this.zombis()) if (q.est !== 'muere' && Math.hypot(q.x - x, q.z - z) < .4 && Math.hypot(q.x - yo.p.x, q.z - yo.p.z) < 4) { this.pega(q, 400 + 60 * this.ronda, 'e', v1.set(q.x, q.y + 1, q.z).clone(), v2.set(q.x - yo.p.x, .3, q.z - yo.p.z).normalize().clone()); break; }
  }

  // Hombre bala.
  dispara(c) {
    v1.set(c.x, 1.6, c.z); this.canonFrio = 20; this.suena('explosion'); this.sacude(.7);
    this.fx.explosion(v1.clone(), 1.6, 0xffc070, .4); this.yo.lanzate(c.a);
  }
  aterriza(p) { this.sacude(.6); this.suena('cae', 1); this.pide('aparto'); this.fx.empujon(v1.set(p.x, p.y + .15, p.z)); }

  // Lo que falta para el amanecer, dicho sin misterio.
  meta(E) {
    if (this.marea) return this.marea.meta(E);
    if (!LENTES.length || this.fin) return null;
    const faltan = LENTES.filter((l, i) => !E.le[i]), n = LENTES.length - faltan.length;
    if (E.paso >= 9) return null;
    if (E.paso === 8) return ['Toca la sirena del faro', 'y amanece'];
    if (E.paso === 7) return ['Derrota al Almirante', 'en la plaza de la rueda'];
    if (E.fa.f === 1) return Math.hypot(this.yo.p.x - FARO.x, this.yo.p.z - FARO.z) < FARO_CERCA ? ['Aguanta junto al faro', `faltan ${Math.ceil(E.fa.t)} s`, 1 - E.fa.t / FARO.dura] : ['Vuelve junto al faro', 'solo se calienta si alguien lo cuida', 1 - E.fa.t / FARO.dura];
    if (!E.luz) return ['Da la luz', 'la palanca está en el astillero'];
    if (faltan.length) return [`Lentes del faro: ${n} de ${LENTES.length}`, 'en ' + faltan[0].donde, n / LENTES.length];
    return ['Enciende el faro', 'la caja está al pie de la torre'];
  }

  nuevaRonda(r, plaga) {
    this.ronda = r;
    this.uso.tablas = 0;
    this.hud.ronda?.(r);
    this.suena(plaga ? 'plaga' : 'ronda');
    if (plaga) this.hud.anuncia(this.mar ? 'Marea de cangrejos' : 'Plaga de polluelos', this.mar ? 'saltan: dispárales en el aire' : 'son chicos, rápidos y muchos', 'rojo');
    if (this.D) this.red.accion('ronda', { r });
    if (!this.red.mirando) this.retos.ronda(r, this.E.ab, { plaga: !!plaga, duros: this.yo.duros, gallinas: this.yo.gallinas });
    for (const g of this.fritos.values()) this.mundo.escena.remove(g);
    this.fritos.clear();
    if (this.yo.est === 'fuera' && !this.red.mirando && r > 1) this.vuelve();
  }

  // Un reto cumplido: puntos al tiro y, cada tres, una bebida que falte.
  cumple(r) {
    const yo = this.yo, falta = yo.bebidas.size >= MAXBEBIDAS ? [] : Object.keys(BEBIDAS).filter((b) => MAQUINAS.some((m) => m.id === b) && !yo.bebidas.has(b) && b !== 'segundo');
    this.gana(r.paga);
    this.suena('mejora');
    if (!r.regalo) { this.hud.anuncia('Reto cumplido', `+${r.paga} puntos`, 'yema', 2.4); return; }
    if (yo.est !== 'pie' || !falta.length) { yo.llena(); this.hud.anuncia('Reto cumplido', 'munición completa', 'yema', 3); return; }
    const b = falta[Math.random() * falta.length | 0];
    yo.bebe(b, BEBIDAS[b].color);
    this.hud.anuncia(`${CADA} retos cumplidos`, `te ganaste ${BEBIDAS[b].nombre}: ${BEBIDAS[b].corto.toLowerCase()}`, 'yema', 4.5);
  }

  vuelve() {
    const y = this.yo, [x, z] = INICIO[this.red.orden(this.uid) % INICIO.length] || INICIO[0];
    y.renace();
    y.p.x = x; y.p.y = 0; y.p.z = z;
    y.yaw = 0; y.pitch = 0;
    y.puntos = Math.max(500, y.puntos);
  }

  hito(h) {
    const [t, s, c, n] = this.mar?.hitos[h] || HITOS[h] || [];
    if (!t) return;
    this.hud.anuncia(t, s, c, h === 'amanece' ? 7 : 4);
    if (n) this.suena(n);
    if (h === 'cancion') this.sonido.cancion();
    if (h === 'cayo') { v1.set(JEFE.x, 2, JEFE.z); this.fx.explosion(v1, 6, 0xffb040); this.sacude(1); }
    if (h === 'amanece') { this.finos.flash = 1; if (this.D) this.red.accion('alba'); if (!this.red.mirando) this.yo.brinda(MAQUINAS.map((m) => m.id)); }
  }

  // Lo que cambia de estado y suena una vez.
  cambios(dt) {
    const E = this.E, a = this.previa;
    for (const id of E.ab) if (!this.vistas.has(id)) {
      this.vistas.add(id);
      this.solidos.abre(id);
      if (this.tiempo > 1) this.suena('puerta');
    }
    if (E.cj.f === 1 || E.cj.f === 2) { // la caja abierta alumbra la sala
      const c = CAJAS[E.cj.s] || CAJAS[0];
      this.brasa = (this.brasa || 0) - dt;
      if (this.brasa <= 0) { this.brasa = .16; this.fx.cajaViva(v1.set(c.x, (c.y || 0) + 1.1, c.z), E.cj.f === 1); }
    }
    if (E.cj.f !== a.caja) { if (E.cj.f === 1) { const c = CAJAS[E.cj.s] || CAJAS[0]; this.suenaEn('caja', v1.set(c.x, 1, c.z)); } a.caja = E.cj.f; }
    if (E.pr.f !== a.prensa) { if (E.pr.f === 1) this.suenaEn('prensa', v1.set(PRENSA.x, 1.4, PRENSA.z)); a.prensa = E.pr.f; }
    TRAMPAS.forEach((t, i) => {
      const va = E.tr[i] > 0;
      if (va && !a.tr[i]) this.suenaEn(t.tipo === 'sillas' ? 'sillas' : 'trampa', v1.set(t.x, 1.4, t.z));
      a.tr[i] = va;
      if (!va || this.yo.est !== 'pie' || t.tipo === 'sillas') return;
      const dx = this.yo.p.x - t.x, dz = this.yo.p.z - t.z, lar = t.giro % 2 ? dz : dx, an = t.giro % 2 ? dx : dz;
      if (Math.abs(lar) < t.ancho / 2 && Math.abs(an) < .45 && (this.toque -= dt) <= 0) { this.toque = .45; this.yo.hiere(45, t.x, t.z); }
    });
    if (E.luz && !this.luzVista) {
      this.luzVista = true;
      if (this.tiempo > 1) { this.suena('energia'); this.hud.anuncia('Volvió la luz', 'las bebidas y las trampas ya funcionan', 'azul'); }
    }
    const meta = E.luz ? 1 : 0;
    if (this.ener !== meta) {
      // La luz de la sala se vuelve a mezclar en cada cambio: en saltos.
      this.sube = Math.min(1, (this.sube || 0) + dt / 1.6);
      const n = Math.round(this.sube * 14) / 14, titila = this.sube < .6 && Math.floor(this.sube * 25) % 3 === 0 ? .15 : n;
      this.ener = this.sube >= 1 ? 1 : titila;
      this.mundo.enciende(this.ener);
    }
    const alba = E.alba || (E.mq?.f === 4 && E.mq.t < 12.5) ? 1 : 0; // en el final, la mañana siguiente
    if (this.mundo.alba !== alba) this.mundo.alba = Math.min(alba, this.mundo.alba + dt / 9);
  }

  voces() {
    const l = this.zombis();
    if (!l.length) return;
    const z = l[Math.random() * l.length | 0], d = Math.hypot(z.x - this.yo.p.x, z.z - this.yo.p.z);
    for (const q of l) {
      const e = this.extra(q.id);
      if (e.est !== q.est) { if (q.est === 'ataca') this.suenaEn('ataca', v1.set(q.x, q.y + 1.2, q.z), .8); if (q.est === 'carga') this.suenaEn(q.tipo, v1.set(q.x, q.y + 1.2, q.z), 1.3); e.est = q.est; }
    }
    if (z.est === 'muere' || d > 26) return;
    const n = z.tipo === 'podrido' ? (z.vel > 3 ? 'corre' : 'podrido') : VOZ[z.tipo] || z.tipo;
    if (this.sonido.raro('voz-' + n, n === 'clueca' ? 5 : .55 + Math.random() * .9)) this.suenaEn(n, v1.set(z.x, z.y + 1.2, z.z));
  }

  // ---- cada cuadro ----
  paso(dt) {
    const { yo, control, hud, E } = this;
    const quieto = this.congelado = !!(this.pausado || (this.leyendo && this.solo()));
    control.paso(dt, yo.apunta);
    if (!quieto && !this.fin) {
      this.tiempo += dt;
      if (!this.red.mirando && yo.est !== 'fuera' && !this.marea?.cine) { if (this.leyendo) control.suelta(); yo.paso(dt, control); }
      this.dirige(dt);
      this.cambios(dt);
      this.agoniza(dt);
      this.retos.paso(dt);
      this.proyectiles.paso(dt);
      this.voces();
      for (const [k, p] of this.pend) if ((p.t -= dt) <= 0) this.pend.delete(k);
      if (this.red.toca(dt) && !this.red.mirando) this.publica();
    } else if (this.fin) { this.mueve(dt); this.proyectiles.paso(dt); }

    const aviso = !this.red.mirando && !this.fin && !quieto && yo.est === 'pie' && !this.marea?.cine ? this.uso.paso(dt, control) : null;
    if (!aviso) this.reviviendo = yo.est === 'pie' ? this.reviviendo : null;
    this.ojo(dt);
    this.pinta(quieto ? 0 : dt);
    this.panel(dt, aviso, E);
    hud.muestra(!this.fin && !this.oculto && !this.marea?.cine);
  }

  agoniza(dt) {
    const yo = this.yo;
    if (yo.est !== 'caido') { this.socorro = 0; return; }
    let ayuda = false;
    for (const j of this.jug.values()) if (j.e?.rv === this.uid) ayuda = true;
    if (ayuda) { yo.revive = .3; this.socorro = Math.min(1, this.socorro + dt / 4); } else this.socorro = Math.max(0, this.socorro - dt);
    if (yo.auxilio > 0 || this.companeros().some((c) => c.est === 'pie')) { this.agonia = 0; return; }
    if ((this.agonia += dt) > 3.6) yo.muere();
  }

  ojo(dt) {
    const c = this.camara, yo = this.yo, w = this.lienzo.clientWidth || 1, h = this.lienzo.clientHeight || 1;
    c.aspect = w / h;
    if (!this.tiempo && !this.red.mirando) { // detrás del menú: el patio, con la cámara a la deriva
      this.deriva = (this.deriva || 0) + dt;
      const k = this.deriva * .09;
      if (this.mar) { c.position.set(7.4 + Math.sin(k) * 1.6, 2.2 + Math.sin(k * 1.7) * .25, 25.6); c.lookAt(-3 + Math.sin(k * .8) * .8, 3.6, 4); } else {
      c.position.set(-4.6 + Math.sin(k) * 1.6, 1.9 + Math.sin(k * 1.7) * .25, 29.5);
      c.lookAt(-6.5 + Math.sin(k * .8) * .8, 2.3, 14); }
      c.fov = c.aspect < 1 ? 78 : 58;
    } else if (yo.est === 'fuera' || this.red.mirando) {
      const l = this.companeros().filter((x) => x.est === 'pie');
      if (this.control.pulso('fuego')) this.sigo = (this.sigo || 0) + 1;
      this.gira = (this.gira || 0) - this.control.gx * .002; // mirar alrededor
      this.control.gx = this.control.gy = 0;
      const p = l.length ? l[(this.sigo || 0) % l.length] : { x: yo.p.x, y: yo.p.y, z: yo.p.z };
      const j = p.uid && this.jug.get(p.uid), a = (j ? j.yaw : this.tiempo * .1) + this.gira;
      v1.set(p.x, p.y + 1.7, p.z);
      v2.set(Math.sin(a), .35, Math.cos(a)).normalize();
      const d = Math.min(3.4, Math.max(.6, this.solidos.rayo(v1, v2, 3.6, GOLPE) - .25));
      c.position.copy(v1).addScaledVector(v2, d);
      c.lookAt(v1);
      c.fov = 70;
    } else yo.camara(c, c.aspect < 1 ? 88 : 75);
    this.marea?.ojo(c);
    if (this.temblor > 0) {
      this.temblor = Math.max(0, this.temblor - dt * 2.2);
      const t = this.temblor * this.temblor * .035;
      c.rotation.x += (Math.random() - .5) * t; c.rotation.y += (Math.random() - .5) * t; c.rotation.z += (Math.random() - .5) * t;
    }
    c.updateProjectionMatrix();
    c.updateMatrixWorld(true);
    this.sonido.oye(c);
  }

  pinta(dt) {
    const { mundo, yo, camara, E } = this;
    this.horda.empieza(dt);
    for (const z of this.zombis()) {
      const e = this.extra(z.id);
      e.golpe = Math.max(0, e.golpe - dt * 6);
      const o = e.o || (e.o = {});
      o.id = o.sem = z.id; o.tipo = z.tipo; o.x = z.x; o.y = z.y; o.z = z.z; o.yaw = z.yaw; o.vel = z.vel; o.est = z.est; o.p = z.p; o.dan = z.dan;
      o.sinPiernas = z.sinPiernas; o.hoyos = e.hoyos; o.golpe = e.golpe; o.abre = z.tipo === 'clueca' && E.cluecaAb > 0;
      o.casco = z.tipo === 'avestruz' ? !z.pelado : z.tipo === 'podrido' ? (e.sinCasco ? false : undefined) : false;
      if (dt > 0 && z.est === 'sale' && z.p < .8 && Math.hypot(z.x - yo.p.x, z.z - yo.p.z) < 24) this.fx.tierra(z.x, z.y, z.z, z.tipo === 'polluelo' ? .5 : z.tipo === 'avestruz' ? 1.6 : 1);
      if (dt > 0 && z.est === 'aturde') { const ave = z.tipo === 'avestruz' && !this.mar, [h, w] = ave ? cabezaAve('aturde', 0) : z.tipo === 'avestruz' ? [2.5, .2] : [1.35, .1]; if (ave || Math.random() < .5) this.fx.estrellas(v1.set(z.x + Math.sin(z.yaw) * w, z.y + h + .45, z.z + Math.cos(z.yaw) * w)); }
      this.horda.pon(o);
    }
    this.horda.termina();
    if (this.ex.size > 120) { const v = new Set(this.zombis().map((z) => z.id)); for (const id of this.ex.keys()) if (!v.has(id)) this.ex.delete(id); }

    const k = 1 - Math.exp(-dt * 13);
    for (const j of this.jug.values()) {
      const e = j.e;
      j.m.g.visible = j.est !== 'fuera';
      if (!j.m.g.visible) continue;
      if (Math.hypot(e.x - j.x, e.z - j.z) > 4) { j.x = e.x; j.y = e.y; j.z = e.z; }
      j.x += (e.x - j.x) * k; j.y += (e.y - j.y) * k; j.z += (e.z - j.z) * k; j.pitch += (e.i - j.pitch) * k;
      let g = (e.a - j.yaw) % (Math.PI * 2);
      if (g > Math.PI) g -= Math.PI * 2; else if (g < -Math.PI) g += Math.PI * 2;
      j.yaw += g * k;
      let tiro = 0;
      j.esp = (j.esp || 0) - dt;
      if (j.tiros > 0 && j.esp <= 0) { j.tiros--; j.esp = .07; tiro = 1; this.tiroAjeno(j); }
      j.rec = e.rc ? (j.rec || 0) + dt / 1.8 : 0;
      const p = j.pose;
      p.x = j.x; p.y = j.y; p.z = j.z; p.yaw = j.yaw + Math.PI; p.pitch = j.pitch; p.vel = e.v; p.lado = e.la; p.adelante = e.ad; p.est = j.postura;
      p.aire = !!e.ai; p.revive = !!e.rv; p.tiro = tiro; p.recarga = j.rec ? j.rec % 1 : 0; p.golpe = e.gl && !j.gl ? 1 : 0; p.dan = e.d || 0; p.habla = e.ha ? .5 + .5 * Math.sin(this.tiempo * 17) : 0;
      j.gl = e.gl; p.arma = j.arma; p.mejorada = j.pap;
      j.m.pon(p, dt);
    }

    this.canonFrio = Math.max(0, this.canonFrio - dt); this.garraT = Math.max(0, this.garraT - dt * .8);
    this.fx.mejoras(this.po || []);
    this.muebles.paso(dt, E);
    mundo.vivo?.paso(dt, E, this);
    this.marea?.paso(dt, E, this);
    mundo.abiertas = E.ab; mundo.paso(dt, camara);
    this.fx.ojo = yo.est === 'pie' ? camara.position : null;
    this.fx.paso(dt, this.lienzo.height);

    // La linterna va pegada al hombro y se cansa cuando hay luz.
    const L = this.linterna, vivo = yo.est !== 'fuera' && !this.red.mirando && !this.marea?.cine;
    // Contra un muro el haz lo quemaba: se cierra según lo que tiene delante.
    v2.set(0, 0, -1).applyQuaternion(camara.quaternion);
    // Los huevos que tiene encima cuentan igual: la cáscara clara se volvía un foco.
    let frente = this.solidos.rayo(camara.position, v2, 4, GOLPE);
    for (const z of this.zombis()) {
      const dx = z.x - camara.position.x, dz = z.z - camara.position.z, q = Math.hypot(dx, dz);
      if (q < 4.4 && z.est !== 'sale' && Math.abs(z.y - yo.p.y) < 1.5 && (dx * v2.x + dz * v2.z) / (q || 1) > .55) frente = Math.min(frente, Math.max(.3, q - .45));
    }
    const cerca = lim(frente / 3.4, .16, 1);
    this.haz = (this.haz ?? 1) + (cerca * cerca - (this.haz ?? 1)) * Math.min(1, dt * 9);
    L.intensity = vivo ? 26 * this.haz * (1 - .55 * this.ener) * (1 - mundo.alba) * (this.marea?.linterna ?? 1) : 0;
    v1.set(.22, -.16, .1).applyQuaternion(camara.quaternion);
    L.position.copy(camara.position).add(v1);
    v1.set(0, -.02, -1).applyQuaternion(camara.quaternion);
    L.target.position.copy(L.position).addScaledVector(v1, 6);
    L.target.updateMatrixWorld();

    // El arma se alumbra como el lugar donde está parada.
    if (vivo) {
      mundo.luz.muestra(yo.p.x, yo.p.y + 1.5, yo.p.z, LUZ);
      const m = Math.max(LUZ.r, LUZ.g, LUZ.b, .001), S = this.solArma, q = 1 - Math.exp(-dt * 8);
      v1.set(LUZ.x || 0, LUZ.y || .5, LUZ.z || 0);
      if (v1.lengthSq() < .01) v1.set(0, 1, 0);
      v1.normalize().applyQuaternion(v4.copy(camara.quaternion).invert());
      S.position.lerp(v1.multiplyScalar(3).add(v2.set(.4, 1, .6)), q);
      S.color.setRGB(LUZ.r / m, LUZ.g / m, LUZ.b / m);
      S.intensity += (lim(m * 3.2, .5, 3.4) - S.intensity) * q;
      this.cieloArma.intensity += (lim(.28 + m * 1.1, .3, 1.3) - this.cieloArma.intensity) * q;
      this.vista.paso(dt, yo.paraVista());
    }

    const f = this.finos, o = this.pintor.fino, d = datos(yo.arma.id, yo.arma.pap);
    f.dano = Math.max(0, f.dano - dt * 1.6);
    f.flash = Math.max(0, f.flash - dt * 1.4);
    f.tinta = Math.max(0, (f.tinta || 0) - dt * .28);
    o.tinta = f.tinta;
    f.caido += ((yo.est === 'caido' ? 1 : 0) - f.caido) * Math.min(1, dt * 4);
    o.dano = lim(Math.max(f.dano * .7, vivo && yo.est === 'pie' ? (1 - yo.vida / yo.max) * 1.05 - .15 : 0));
    o.caido = f.caido;
    o.flash = f.flash;
    o.alba = mundo.alba;
    this.mira = vivo && d.optica && yo.apunta > .95;
    o.mira = this.mira ? 1 : 0;
    this.pintor.cuida(dt);
    this.escArma.environment = mundo.env.texture; // cambia al prender la luz
    this.pintor.pinta(mundo.escena, camara, vivo && !this.mira && !this.oculto ? this.escArma : null, this.camArma, dt);
  }

  tiroAjeno(j) {
    const id = PORNUM[j.con.a] || 'cascarita', dat = datos(id, !!j.con.p);
    j.m.bocaMundo(v1);
    const c = Math.cos(j.pitch);
    v2.set(-Math.sin(j.yaw) * c, Math.sin(j.pitch), -Math.cos(j.yaw) * c);
    this.fx.fogonazo(v1, v2, dat, !!dat.pap);
    this.sonido.dispara(id, !!dat.pap, v1);
    if (dat.proyectil || dat.clase === 'cuerpo') return;
    const d = this.solidos.rayo(v1, v2, 60, GOLPE);
    this.fx.trazo(v1.clone(), v3.copy(v1).addScaledVector(v2, Math.min(60, d)), dat.pap ? 0x9a7bff : 0xffd98a);
  }

  panel(dt, aviso, E) {
    const { yo, camara, hud, control } = this, w = this.lienzo.clientWidth, h = this.lienzo.clientHeight;
    const color = (uid) => ASIENTOS[this.red.orden(uid) % ASIENTOS.length].pinta;
    const marcas = [], otros = [];
    for (const [uid, j] of this.jug) {
      if (this.red.fuera.has(uid)) continue;
      const n = this.red.nombre(uid);
      otros.push({ nombre: n, puntos: j.e.p || 0, est: j.est, color: color(uid) });
      if (j.est === 'fuera') continue;
      v1.set(j.x, j.y + (j.est === 'caido' ? 1.3 : 2.05), j.z).project(camara);
      if (v1.z < 1) marcas.push({ id: uid, nombre: n, x: (v1.x + 1) / 2 * w, y: (1 - v1.y) / 2 * h, ay: j.est === 'caido', op: j.est === 'caido' ? 1 : .75 });
    }
    for (const m of this.marea?.marcas() || []) { v1.set(m.x, m.y, m.z).project(camara); if (v1.z < 1) marcas.push({ id: m.id, nombre: m.nombre, x: (v1.x + 1) / 2 * w, y: (1 - v1.y) / 2 * h, cosa: true, op: .9 }); }
    const ab = Math.tan(yo.abre()) / Math.tan(camara.fov * Math.PI / 360) * h / 2;
    hud.paso(dt, {
      yo, ronda: this.ronda, fx: E.fx, otros, aviso, cruz: ab, apunta: yo.apunta, sinCruz: !!this.mira || yo.est === 'fuera',
      reto: this.retos.actual, meta: this.meta(E), hechos: this.retos.hechos, grande: this.grande(),
      revive: yo.auxilio > 0 ? 1 - yo.auxilio / 8 : this.socorro, queda: lim(yo.t2 / CAIDO), marcas,
    });
    const tabla = !this.fin && control.on.tabla;
    if (tabla !== this.conTabla || tabla) {
      this.conTabla = tabla;
      const mio = { nombre: this.red.nombre(this.uid), color: ASIENTOS[this.asiento].pinta, puntos: yo.puntos, bajas: yo.bajas, cabezas: yo.cabezas, caidas: yo.caidas, revividos: yo.revividos };
      const filas = this.red.mirando ? [] : [mio];
      for (const [uid, j] of this.jug) filas.push({ nombre: this.red.nombre(uid), color: color(uid), puntos: j.e.p || 0, bajas: j.e.k || 0, cabezas: j.e.c || 0, caidas: j.e.cd || 0, revividos: j.e.re || 0 });
      const s = Math.floor(this.tiempo);
      hud.tabla(tabla, filas, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
    }
    this.sonido.paso(dt, { luz: this.ener, jefe: E.paso === 7 || (E.mq?.f === 3 && !this.marea?.cine), ronda: this.ronda });
  }

  // La barra de los que se pelean aparte.
  grande() {
    const g = this.marea?.grande(this.E);
    if (g) return g;
    for (const z of this.zombis()) if (this.grandes[z.tipo] && z.est !== 'muere' && z.est !== 'sale') {
      const abre = z.tipo === 'clueca' ? this.E.cluecaAb > 0 : z.est === 'aturde';
      return { nombre: this.grandes[z.tipo], queda: 1 - z.dan, abre, pista: abre ? 'Ahora, dispárale' : z.est === 'carga' ? 'Va a embestir, córrete' : '' };
    }
    return null;
  }

  // Deja todo listo antes de entrar: los sombreadores se compilan en la carga.
  async calienta(renderer) {
    const L = this.linterna;
    L.intensity = 20;
    this.camara.updateMatrixWorld(true);
    // Se compila para el lienzo intermedio, que es donde se pinta: para la
    // pantalla saldrían otros sombreadores y se pagarían dos veces.
    if (!this.pintor.directo) renderer.setRenderTarget(this.pintor.rt);
    await renderer.compileAsync(this.mundo.escena, this.camara);
    await renderer.compileAsync(this.escArma, this.camArma);
    renderer.setRenderTarget(null);
    this.mundo.reflejo();
  }
}
const v4 = new THREE.Quaternion();
