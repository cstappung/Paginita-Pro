// La horda del Balneario: seis cuerpos esculpidos que se mueven con huesos.
// Misma API que la Horda del Nidal (huevos.js): empieza, pon, termina, más
// golpea (dónde y desde dónde le dieron) y muere (de qué).
import * as THREE from 'three';
import { conCasco } from '../zombis.js';
import { traeCuerpo, vesteCuerpo, sombraCuerpo, DATOS } from './cuerpos.js';
import { molde, Pose, Trapo, alMolde, vuelaPedazo, qEuler, qMul, qGira, qLleva, lim, suave, mez } from './huesos.js';
import { ANIMOS } from './animos.js';
import { Pompas } from './pompas.js';

// tope: cuántos a la vez. duro: huesos donde se marcan los balazos, con su huevo {c, r}. caen: lo que se suelta al reventar.
const CLASE = {
  podrido: { cuerpo: 'ahogado', tope: 30, hoyo: .062, duro: [['tapa', [0, 1.16, 0], [.41, .63, .41]], ['base', [0, 1.16, 0], [.41, .63, .41]]], yema: 0xb9c21c, radio: 1.1 },
  polluelo: { cuerpo: 'cangrejo', tope: 20, hoyo: .042, duro: [['concha', [0, .37, -.045], [.25, .34, .25]]], yema: 0xffa22a, radio: .6 },
  hinchado: { cuerpo: 'erizo', tope: 8, hoyo: .075, duro: [['cuerpo', [0, 1.12, 0], [.69, .64, .69]]], yema: 0xffb52a, radio: 1.3 },
  escupidor: { cuerpo: 'pulpo', tope: 8, hoyo: .055, duro: [['manto', [0, 1.42, -.14], [.36, .45, .36]], ['cabeza', [0, 1.03, .02], [.28, .2, .26]]], yema: 0x7a4aff, radio: 1.3 },
  avestruz: { cuerpo: 'buzo', tope: 4, hoyo: .07, duro: [['torso', [0, 1.45, 0], [.57, .67, .57]], ['casco', [0, 2.36, .03], [.37, .37, .37]]], yema: 0xffb52a, radio: 2 },
  clueca: { cuerpo: 'almirante', tope: 2, hoyo: .17, duro: [['concha', [0, 2.72, -.78], [1.1, 1.36, 1.1]], ['raiz', [0, 1.95, .3], [1.1, .65, .95]]], yema: 0xffa82a, radio: 5 },
};
const TELAS = [[.62, .10, .08], [.08, .16, .40], [.70, .44, .06], [.10, .34, .20], [.06, .42, .46], [.36, .12, .36]].map(c => c.map(v => v * 1.5));
const GORRAS = ['marinero', 'capitan', 'bano', 'mascara'], EN_BASE = { pato: 1, chaleco: 1 }, CG = { balde: [0, 1.74, 0], marinero: [.06, 1.8, 0], capitan: [0, 1.8, 0], bano: [0, 1.68, 0], mascara: [0, 1.6, .2] };
// Centro de cada pedazo que puede salir volando.
const CENTRO = { tapa: [0, 1.5, 0], brazoD: [.55, .8, 0], brazoI: [-.55, .8, 0], musloI: [-.19, .35, 0], musloD: [.19, .35, 0], casco: [0, 2.36, .03], ancla: [.95, .92, .7], concha: [0, .45, -.05] };
const v = new THREE.Vector3(), Q0 = [0, 0, 0, 1], H = [0, 0, 0];

/** Trae los cuerpos y devuelve la clase lista para el juego. */
export async function traeHorda(renderer, calidad, avisa = () => {}) {
  const nombres = [...Object.values(CLASE).map(c => c.cuerpo), 'gorros'], l = {}; let n = 0;
  await Promise.all(nombres.map(async q => { l[q] = await traeCuerpo(q, { lado: calidad === 'baja' ? 512 : 1024, renderer }); avisa(++n / nombres.length); }));
  return class extends HordaMar { constructor(mundo, max, juego) { super(mundo, juego, l, calidad); } };
}

// Una fila de datos por enemigo, y dos mallas (cerca y lejos) que leen esas filas.
export class Tropa { // también la usan los tentáculos y la Reina
  constructor(c, tope, yema, calidad, grupo) {
    this.c = c; this.m = c.molde || (c.molde = molde(c.huesos)); this.S = new Pose(this.m); this.tope = tope; this.nh = this.m.n; this.ancho = this.nh * 3 + DATOS; this.D = new Float32Array(this.ancho * tope * 4); this.n = 0;
    this.tex = new THREE.DataTexture(this.D, this.ancho, tope, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true; const baja = calidad === 'baja';
    this.mallas = c.mallas.map((g, i) => {
      g = g.clone(); g.userData.esc = c.mallas[i].userData.esc; g.setAttribute('aFila', new THREE.InstancedBufferAttribute(new Float32Array(tope), 1).setUsage(THREE.DynamicDrawUsage)); const u = { uHuesos: { value: this.tex }, uNH: { value: this.nh }, uEsc: { value: g.userData.esc }, uYema: { value: new THREE.Color(yema) } };
      const q = new THREE.InstancedMesh(g, vesteCuerpo(c, u, baja), tope), I = new THREE.Matrix4(); for (let k = 0; k < tope; k++) q.setMatrixAt(k, I); q.customDepthMaterial = sombraCuerpo(u); q.frustumCulled = false; q.castShadow = calidad === 'alta'; q.count = 0; q.name = c.nombre + i; grupo.add(q); return q;
    });
  }
  fila() { return this.n < this.tope ? this.n++ : -1; }
  muestra(f, lejos) { const q = this.mallas[lejos ? 1 : 0]; q.geometry.attributes.aFila.array[q.count++] = f; }
  empieza() { this.n = 0; for (const q of this.mallas) q.count = 0; }
  termina() { if (this.n) this.tex.needsUpdate = true; for (const q of this.mallas) { q.visible = q.count > 0; q.geometry.attributes.aFila.needsUpdate = true; } }
}

export class HordaMar {
  constructor(mundo, juego, cuerpos, calidad) {
    this.juego = juego; this.calidad = calidad; this.grupo = new THREE.Group(); this.vivos = new Map(); this.T = 0; this.dt = 0; this.tropas = {}; this.volando = [];
    for (const t in CLASE) this.tropas[t] = new Tropa(cuerpos[CLASE[t].cuerpo], CLASE[t].tope, CLASE[t].yema, calidad, this.grupo);
    this.gorros = {}; const g = cuerpos.gorros; // un dibujo por gorro: la misma malla, solo sus triángulos
    g.huesos.slice(1).forEach(({ n }, i) => { const mallas = g.mallas.map(q => { const s = q.clone(), ix = q.index.array, h = q.attributes.aHueso, l = []; for (let k = 0; k < ix.length; k += 3) if (h.getX(ix[k]) === i + 1) l.push(ix[k], ix[k + 1], ix[k + 2]); s.setIndex(l); s.userData.esc = q.userData.esc; return s; }); this.gorros[n] = new Tropa({ ...g, mallas }, 8, 0xffffff, calidad, this.grupo); this.gorros[n].h = i + 1; });
    this.todas = [...Object.values(this.tropas), ...Object.values(this.gorros)]; this.conCasco = conCasco; this.pompas = new Pompas(this.grupo); mundo?.escena?.add(this.grupo);
    this.piso = juego?.solidos ? (x, z, y) => juego.solidos.suelo(x, z, .08, y) : null;
  }
  empieza(dt) { this.dt = Math.min(dt, .05); this.T += this.dt; for (const t of this.todas) t.empieza(); this.pompas.empieza(); }

  memoria(z) {
    let e = this.vivos.get(z.id);
    if (!e || e.tipo !== z.tipo) { const sem = z.sem || 0; e = { tipo: z.tipo, r: {}, col: {}, sue: {}, hoyos: [], ih: 0, vel: 0, fase: 0, antes: '', est: '', imp: null, az: i => { const s = Math.sin((sem + 1) * 91.7 + i * 47.3) * 9137.1; return s - Math.floor(s); }, suelo: this.piso, flash: 0 }; for (const k of ['gx', 'gz', 'gy', 'tx', 'ty', 'tz', 'boca']) e.r[k] = [0, 0]; e.talla = z.tipo === 'podrido' ? .93 + e.az(6) * .14 : z.tipo === 'polluelo' ? .9 + e.az(6) * .25 : 1; e.fase = e.az(1); this.vivos.set(z.id, e); }
    return e;
  }

  // El golpe tuerce el cuerpo hacia donde iba la bala y deja su hoyo.
  golpea(id, punto, dir, como) {
    const e = this.vivos.get(id), c = CLASE[e?.tipo]; if (!e || !e.z) return; const z = e.z, k = como === 'e' || como === 'o' || como === 'r' ? 2.4 : como === 'm' ? 2 : 1, peso = { avestruz: .5, clueca: .35, polluelo: 1.5 }[e.tipo] || 1; let x = 0, w = 0;
    if (dir) { x = dir.x * Math.cos(z.yaw) - dir.z * Math.sin(z.yaw); w = dir.x * Math.sin(z.yaw) + dir.z * Math.cos(z.yaw); }
    const f = 2.6 * k * peso; e.r.gx[1] = lim(e.r.gx[1] + w * f, -7, 7); e.r.gz[1] = lim(e.r.gz[1] - x * f, -7, 7); e.flash = 1; e.imp = { x, z: w, k, como };
    if (como === 'c') { e.r.tx[1] += w * 7; e.r.tz[1] -= x * 7; e.r.ty[1] += (e.az(this.T * 60 | 0) - .5) * 9; e.r.boca[1] += 7; } else e.r.boca[1] += 2.5;
    if (!punto || 'eobr'.includes(como) || e.fila === undefined) return; e.r.gy[1] += ((punto.x - z.x) * Math.cos(z.yaw) - (punto.z - z.z) * Math.sin(z.yaw)) * -w * 5;
    const t = this.tropas[e.tipo]; let mejor = null, dm = 9; for (const [n, C, R] of c.duro) { const m = alMolde(e.copia, 0, t.m.num[n], punto.x, punto.y, punto.z), q = [0, 1, 2].map(i => (m[i] - C[i]) / R[i]), l = Math.hypot(...q) || 1; if (Math.abs(l - 1) < dm) { dm = Math.abs(l - 1); mejor = C.map((v0, i) => v0 + q[i] / l * R[i] * .985); } }
    if (mejor && dm < .8) { e.hoyos[e.ih++ % 4] = [...mejor, c.hoyo * (como === 'c' ? 1.35 : 1) * (.85 + .3 * e.az(e.ih + 60))]; }
  }
  muere(id, como) { const e = this.vivos.get(id); if (e) { e.como = como; if (!e.imp) e.imp = { x: 0, z: 0, k: 1, como }; } }

  suelta(S, e, nombre, vx, vy, vz, giro = 9) { // un pedazo se desprende con su impulso
    const i = S.m.num[nombre]; if (i === undefined) return; const m = S.m.p, c = CENTRO[nombre] || [m[i * 3], m[i * 3 + 1], m[i * 3 + 2]], p = S.punto(i, ...c, [0, 0, 0]), r = k => e.az(70 + k + i) - .5;
    e.sue[nombre] = { i, c, p: [...p], v: [vx + r(1) * 1.6, vy + r(2), vz + r(3) * 1.6], q: Array.from(S.q.slice(i * 4, i * 4 + 4)), w: [r(4) * giro * 2, r(5) * giro, r(6) * giro * 2], s: S.s[i], t: 0 };
  }
  pegaPedazo(S, t) { // recoloca el hueso y todo lo que cuelga de él
    const { m, p, q } = S, i = t.i, pi = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], inv = [-q[i * 4], -q[i * 4 + 1], -q[i * 4 + 2], q[i * 4 + 3]], dq = [0, 0, 0, 1], s = S.s[i] || 1; qMul(dq, 0, t.q, 0, inv, 0);
    qGira(H, t.q, 0, (m.p[i * 3] - t.c[0]) * s, (m.p[i * 3 + 1] - t.c[1]) * s, (m.p[i * 3 + 2] - t.c[2]) * s); const b = [t.p[0] + H[0], t.p[1] + H[1], t.p[2] + H[2]], hijo = new Uint8Array(m.n); hijo[i] = 1;
    for (let k = i; k < m.n; k++) { if (k !== i && !(m.padre[k] >= 0 && hijo[m.padre[k]])) continue; hijo[k] = 1; qGira(H, dq, 0, p[k * 3] - pi[0], p[k * 3 + 1] - pi[1], p[k * 3 + 2] - pi[2]); for (let j = 0; j < 3; j++) p[k * 3 + j] = b[j] + H[j]; qMul(q, k * 4, dq, 0, Array.from(q.slice(k * 4, k * 4 + 4)), 0); }
  }

  voltea(S, h, [rx, ry, rz]) { // gira la pose entera alrededor de su centro
    const { m, p, q } = S, R = [0, 0, 0, 1], H2 = [0, 0, 0]; qEuler(R, 0, rx, ry, rz); for (let i = 0; i < m.n; i++) { qGira(H2, R, 0, p[i * 3], p[i * 3 + 1] - h, p[i * 3 + 2]); p[i * 3] = H2[0]; p[i * 3 + 1] = H2[1] + h; p[i * 3 + 2] = H2[2]; qMul(q, i * 4, R, 0, Array.from(q.slice(i * 4, i * 4 + 4)), 0); }
  }
  // Al morir el ahogado queda en manos de la gravedad.
  trapo(S, e) {
    const n = S.m.num, B = n.base, pt = (i, x, y, z, r) => [...S.punto(i, x, y, z, [0, 0, 0]), r], en = (i, r) => [S.p[i * 3], S.p[i * 3 + 1], S.p[i * 3 + 2], r], l = [pt(B, 0, .55, 0, .03), pt(B, 0, 1.78, 0, .03), pt(B, .41, 1.1, 0, .03), pt(B, -.41, 1.1, 0, .03), pt(B, 0, 1.1, .41, .03), pt(B, 0, 1.1, -.41, .03), pt(B, .37, 1.02, .02, .06), pt(B, -.37, 1.02, .02, .06), pt(B, .17, .60, 0, .06), pt(B, -.17, .60, 0, .06)], ps = [];
    for (let i = 0; i < 6; i++) for (let k = i + 1; k < 6; k++) ps.push([i, k]); for (let i = 6; i < 10; i++) for (const k of [0, 1, 2, 3, 4, 5]) ps.push([i, k]);
    [['codoD', 'manoD', 6], ['codoI', 'manoI', 7], ['piernaD', 'pieD', 8], ['piernaI', 'pieI', 9]].forEach(([a, b, h]) => { const k = l.length; l.push(en(n[a], .05), en(n[b], .06)); ps.push([h, k], [k, k + 1]); if (h > 7) ps.push([h, k + 1, .55]); });
    const t = e.trapo = new Trapo(l, ps), g = e.imp || { x: 0, z: 0, k: 1 }, f = (g.como === 'm' ? 5.5 : g.como === 'e' || g.como === 'o' ? 6.5 : 2.4) * (.8 + .5 * e.az(33)), libre = this.libre(e, g); for (let i = 0; i < t.n; i++) { const alto = lim(t.x[i * 3 + 1] / 1.6); t.empuja(i, g.x * f * (.3 + alto) * libre + (e.az(80 + i) - .5) * .8, (g.k > 1.5 ? 2.6 : .5) + (e.az(90 + i) - .5) * .5, (g.z * f * (.3 + alto) + e.vel * .7) * libre); }
  }
  libre(e, g) { // cuánto lugar hay para salir volando: que no atraviese el muro
    const s = this.juego?.solidos, l = Math.hypot(g.x, g.z); if (!s || l < .1) return 1; const c = Math.cos(e.z.yaw), q = Math.sin(e.z.yaw); try { return lim((s.rayo({ x: e.z.x, y: e.z.y + 1, z: e.z.z }, v.set((g.x * c + g.z * q) / l, 1e-4, (g.z * c - g.x * q) / l), 3) - .5) / 2.2); } catch { return 1; }
  }
  desdeTrapo(S, e) {
    const x = e.trapo.x, n = S.m.num, d = (a, b) => [x[a * 3] - x[b * 3], x[a * 3 + 1] - x[b * 3 + 1], x[a * 3 + 2] - x[b * 3 + 2]], q = [0, 0, 0, 1], k = e.talla; qLleva(q, 0, d(1, 0), d(2, 3), [0, 1, 0], [1, 0, 0]); let cx = 0, cy = 0, cz = 0; for (let i = 0; i < 6; i++) { cx += x[i * 3] / 6; cy += x[i * 3 + 1] / 6; cz += x[i * 3 + 2] / 6; }
    qGira(H, q, 0, 0, (.62 - 6.73 / 6) * k, 0); S.s[0] = k; for (let j = 0; j < 4; j++) S.q[j] = q[j]; S.p[0] = cx + H[0]; S.p[1] = cy + H[1]; S.p[2] = cz + H[2]; S.gira(n.base);
    const f = [0, 0, 0], r = [0, 0, 0]; qGira(f, q, 0, 0, 0, 1); qGira(r, q, 0, 1, 0, 0);
    const L = (a, b, c, i, u, u0) => { S.apunta(a, b, x[i * 3], x[i * 3 + 1], x[i * 3 + 2], u, u0); S.apunta(b, c, x[i * 3 + 3], x[i * 3 + 4], x[i * 3 + 5], u, u0); S.gira(c); };
    const ab = Math.max(0, .5 + .35 * Math.sin(this.T * 7)) * Math.exp(-e.tm * 1.2) + .28; S.gira(n.tapa, -ab, 0, 0); S.gira(n.ojoD); S.gira(n.ojoI); S.gira(n.lengua, .2); S.gira(n.lengua2, .5); for (const h of ['algaD', 'algaI', 'algaT', 'boya']) S.gira(n[h]);
    L(n.brazoD, n.codoD, n.manoD, 10, [r[0], r[1], r[2]].map((w, j) => w * .8 - f[j] * .6), [.8, 0, -.6]); S.gira(n.dedosD, .4); L(n.brazoI, n.codoI, n.manoI, 12, [r[0], r[1], r[2]].map((w, j) => -w * .8 - f[j] * .6), [-.8, 0, -.6]); S.gira(n.dedosI, .4); L(n.musloD, n.piernaD, n.pieD, 14, f, [0, 0, 1]); L(n.musloI, n.piernaI, n.pieI, 16, f, [0, 0, 1]);
    if (e.sinPiernas) for (const h of ['musloD', 'piernaD', 'pieD', 'musloI', 'piernaI', 'pieI']) S.s[n[h]] = .001;
  }
  // Primer cuadro del que murió: qué se le suelta según de qué murió.
  revienta(S, e) {
    const g = e.imp || { x: 0, z: 0, k: 1 }, como = e.como || g.como || 'n', f = como === 'e' || como === 't' ? 1.6 : 1, s = (n, fx, fy, fz, w) => this.suelta(S, e, n, fx * f + g.x * 2.4, fy * f, fz * f + g.z * 2.4, w); e.tm = 0; e.reventado = 1;
    if (e.tipo === 'podrido') { this.trapo(S, e); if (como === 'c') s('tapa', 0, 4.6, 0, 11); else if (como === 'e' || como === 't') { s('tapa', 0, 5, 0, 10); s('brazoD', 2.4, 3.4, 0, 14); s('brazoI', -2.4, 3.2, 0, 14); if (!e.sinPiernas) s('musloI', -1.5, 2.4, 0, 14); } }
    else if (e.tipo === 'hinchado') { for (const [n, x, y, z] of [['quijada', 0, 3.4, 4], ['cola', 0, 4, -4], ['dorsal', 0, 6.5, -1], ['aletaD', 5, 3.6, 0], ['aletaI', -5, 3.6, 0], ['ojoD', 2, 5.5, 3], ['ojoI', -2, 5.5, 3], ['arpon', 2, 6, -2], ['musloD', 1.6, 2.6, 0], ['musloI', -1.6, 2.6, 0]]) s(n, x, y, z, 12); }
    else if (e.tipo === 'polluelo') { s('raiz', 0, 3.2, 0, 13); if (como === 'c') s('concha', 0, 5, 0, 12); } else if (e.tipo === 'avestruz') { if (!e.pelado) s('casco', 0, 3.6, .6, 5); s('ancla', 1.2, 1.4, .8, 3); }
  }

  pon(z) {
    const t = this.tropas[z.tipo] || this.tropas.podrido, c = CLASE[z.tipo] || CLASE.podrido, e = this.memoria(z), dt = this.dt, cam = this.juego?.camara; e.visto = this.T; e.z = e.z || {}; Object.assign(e.z, { x: z.x, y: z.y, z: z.z, yaw: z.yaw }); e.sinPiernas = z.sinPiernas;
    if (z.est !== e.est) { e.antes = e.est; e.est = z.est; } e.vel += ((z.est === 'anda' || z.est === 'embiste' ? z.vel || 0 : 0) - e.vel) * Math.min(1, dt * 8); e.flash = Math.max(0, e.flash - dt * 7);
    if (z.tipo === 'avestruz') { if (z.casco === false && !e.pelado) { e.pelado = 1; e.salta = e.est !== 'muere'; } }
    let mx = 0, my = 1.5, mz = 4, lejos = false, fuera = false;
    if (cam) { const dx = cam.position.x - z.x, dy = cam.position.y - z.y, dz = cam.position.z - z.z, k = Math.cos(z.yaw), s = Math.sin(z.yaw), d = Math.hypot(dx, dz); mx = dx * k - dz * s; my = dy; mz = dx * s + dz * k; e.lejos = d; lejos = d > (this.calidad === 'alta' ? 15 : 9) * Math.sqrt(c.radio); cam.getWorldDirection(v); fuera = d > 3 + c.radio && -(dx * v.x + dz * v.z) / d < -.1; }
    if (this.calidad === 'baja') lejos = z.tipo !== 'clueca';
    const f = t.fila(); if (f < 0) return; const S = t.S, i0 = f * t.ancho * 4, D = t.D, p = z.p || 0, muerto = z.est === 'muere';
    if (muerto && z.tipo === 'podrido' && e.trapo) { e.tm += dt; e.trapo.paso(dt, 0); this.desdeTrapo(S, e); }
    else { ANIMOS[z.tipo](S, e, muerto && (z.tipo === 'podrido' || z.tipo === 'hinchado' || z.tipo === 'polluelo') ? { ...z, est: 'anda', vel: 0 } : z, this.T, dt, [mx, my, mz]); if (muerto) { if (!e.reventado) this.revienta(S, e); if (z.tipo === 'hinchado') { S.s[S.m.num.cuerpo] = .001; } if (z.tipo === 'polluelo') this.encoge(S, p); } }
    if (e.salta) { e.salta = 0; this.suelta(S, e, 'casco', 1.4, 4.2, .8, 6); }
    for (const n in e.sue) { const q = e.sue[n]; vuelaPedazo(q, dt, 0, n === 'raiz' ? .2 : n === 'casco' ? .3 : .13); this.pegaPedazo(S, q); if ((q.t += dt) > 4 && !muerto) delete e.sue[n]; }
    if (z.est === 'burbuja') { // gira despacio dentro de su burbuja
      const a = this.T * (.7 + e.az(50) * .5) * (e.az(51) > .5 ? 1 : -1), k = Math.min(1, p * 5), A = [.5 * Math.sin(a) * k, a * k * .8, .8 * Math.sin(a * .7 + 1) * k], h = c.radio > 1.2 ? 1.1 : c.radio < .8 ? .3 : .95; this.voltea(S, h, A);
      const s = 1 + .12 * Math.sin(Math.min(1, p * 6) * 9) * Math.exp(-p * 9) + (p > .88 ? .06 * Math.sin(p * 160) : 0); this.pompas.pon(z.x, z.y + h, z.z, { polluelo: .62, hinchado: 1.3, escupidor: 1.22 }[z.tipo] * s || 1.12 * s);
    }
    if (muerto && e.como === 'r' && p < .75) { e.flash = Math.random() < .5 ? .9 : .1; if (e.trapo) for (let i = 0; i < e.trapo.n; i++) e.trapo.empuja(i, (Math.random() - .5) * .9, Math.random() * .35, (Math.random() - .5) * .9); }
    S.escribe(D, i0, z.x, z.y, z.z, z.yaw); const o = i0 + t.nh * 12, dis = muerto ? suave((p - 1.75) / .8) : 0, cl = TELAS[e.az(11) * TELAS.length | 0]; if (muerto) for (let i = 0; i < t.nh; i++) D[i0 + i * 12 + 7] -= dis * .12;
    D[o] = Math.max(z.dan || 0, muerto ? .7 : 0); D[o + 1] = (muerto ? Math.max(.05, 1 - p / 1.3) : 1 + (e.hincha || 0) * 4 + (z.abre ? 1.4 : 0) + (z.est === 'carga' && z.tipo === 'avestruz' ? 2.2 : 0)) * (z.brillo || 1); D[o + 2] = dis; D[o + 3] = 0; D[o + 4] = cl[0]; D[o + 5] = cl[1]; D[o + 6] = cl[2]; D[o + 7] = e.az(8);
    for (let k = 0; k < 4; k++) { const h = e.hoyos[k]; for (let j = 0; j < 4; j++) D[o + 8 + k * 4 + j] = h ? h[j] : 0; } D[o + 24] = .55; D[o + 25] = e.flash; D[o + 26] = 0; D[o + 27] = 0;
    e.fila = f; e.copia = (e.copia && e.copia.length === t.nh * 12 ? e.copia : new Float32Array(t.nh * 12)); e.copia.set(D.subarray(i0, i0 + t.nh * 12));
    if (e.pisada) { e.pisada = 0; if (e.lejos < 22) this.juego?.pisoton?.(z, e.lejos); }
    if (fuera) return; t.muestra(f, lejos);
    if (z.tipo === 'podrido') { const balde = z.casco ?? conCasco(z.id); if (e.balde && !balde && e.balde !== 2) { e.balde = 2; this.botaBalde(e, t, z); } else if (balde) e.balde = 1; const a = e.az(30), g = e.balde === 1 && balde ? 'balde' : e.balde ? null : a < .44 ? GORRAS[a / .11 | 0] : null, b = e.az(31), h = b < .1 ? 'pato' : b < .24 ? 'chaleco' : null; for (const n of [g, h]) if (n) this.viste(n, e.copia, t.m.num[EN_BASE[n] ? 'base' : 'tapa'], lejos, dis, D, o); }
  }
  viste(n, M, hueso, lejos, dis, D, o) { const g = this.gorros[n], f = g?.fila() ?? -1; if (f < 0) return; const i = f * g.ancho * 4; g.D.set(M.subarray(hueso * 12, hueso * 12 + 12), i + g.h * 12); const q = i + g.nh * 12; g.D.fill(0, q, q + DATOS * 4); g.D[q + 1] = 1; g.D[q + 2] = dis; g.D[q + 24] = .5; if (D) { g.D[q] = D[o] * .5; g.D[q + 25] = D[o + 25]; } g.muestra(f, lejos); }
  botaBalde(e, t, z) { const g = e.imp || { x: 0, z: 1 }, h = t.m.num.tapa * 12, M = e.copia, c = CG.balde, k = Math.cos(z.yaw), s = Math.sin(z.yaw), x = g.x * k + g.z * s, w = g.z * k - g.x * s, p = [0, 1, 2].map(i => M[h + i * 4] * c[0] + M[h + i * 4 + 1] * c[1] + M[h + i * 4 + 2] * c[2] + M[h + i * 4 + 3]); this.volando.push({ n: 'balde', c, p, v: [x * 3.4, 4.4, w * 3.4], q: [0, Math.sin(z.yaw / 2), 0, Math.cos(z.yaw / 2)], w: [6 * w + 2, 3, -6 * x], t: 0, y: z.y }); }
  // Patas al aire y encogidas, como corresponde a un cangrejo muerto.
  encoge(S, p) { const k = suave(p / .5), n = S.m.num; for (const s of ['D', 'I']) for (let i = 0; i < 3; i++) { const g = s === 'D' ? 1 : -1; S.gira(n[`pata${s}${i}`], 0, 0, g * k * .5); S.gira(n[`cani${s}${i}`], 0, 0, g * -k * 1.3); S.gira(n[`pie${s}${i}`], 0, 0, g * -k * .9); } }

  termina() {
    this.volando = this.volando.filter(b => { b.t += this.dt; vuelaPedazo(b, this.dt, b.y, .16); if (b.t > 5) return false; const [x, y, z, w] = b.q, r = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], M = new Float32Array(12); for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) M[i * 4 + j] = r[i * 3 + j]; M[i * 4 + 3] = b.p[i] - r[i * 3] * b.c[0] - r[i * 3 + 1] * b.c[1] - r[i * 3 + 2] * b.c[2]; } this.viste(b.n, M, 0, false, suave((b.t - 4) / .9)); return true; });
    for (const t of this.todas) t.termina(); this.pompas.termina(); if ((this.barre = (this.barre || 0) + 1) % 120 === 0) this.olvida();
  }
  olvida() { for (const [i, e] of this.vivos) if (this.T - e.visto > 2) this.vivos.delete(i); }
}
void mez; void Q0;
