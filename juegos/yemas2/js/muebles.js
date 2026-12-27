// Lo que se mueve o cambia de estado: puertas, tablas, máquinas, caja sorpresa,
// palanca, relojes, frascos, nidos... No decide nada: cada cuadro mira el
// estado compartido (juego.js) y se acerca a él. Así quien entra tarde ve lo mismo.

import * as THREE from 'three';
import { ID, PUERTAS, VENTANAS, PARED, BEBIDAS, MAQUINAS, CAJAS, PRENSA, LUZ, MESA, TRAMPAS, CALENTADORES, NIDOS, PIEZAS, FRASCOS, RELOJES, DIALES, GALLINITAS, NOTAS, VELETA } from './mapa.js';
import { deCaja } from './direccion.js';
let RULETA = null;
import { Obra } from './taller.js';
import { maquina, cajaSorpresa, prensa, mesa, calentador, palanca, nido, huevo, dado } from './cosas.js';
import { veleta, reloj, frasco } from './salas.js';
import { llamas } from './ambiente.js';

const P = Math.PI, hex = n => '#' + n.toString(16).padStart(6, '0');
const suave = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), tope = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), curva = x => x * x * (3 - 2 * x);
export const TABLAS = 6;

export class Muebles {
  constructor(mundo, armas) { this.m = mundo; this.armas = armas; this.t = 0; this.raiz = new THREE.Group(); this.raiz.name = 'muebles'; mundo.escena.add(this.raiz); }

  // Un objeto suelto: dibujar(o) lo arma en su origen y queda en su propio grupo.
  suelto(dibujar, padre = this.raiz, x = 0, y = 0, z = 0, giro = 0, mats = null) {
    const o = new Obra(), g = new THREE.Group(); dibujar(o); g.position.set(x, y, z); g.rotation.y = giro * P / 2; g.userData.giro = g.rotation.y;
    for (const p of o.cierra()) { const id = mats?.[p.mat] || p.mat, m = new THREE.Mesh(p.geo, this.m.mat.pide(id)), claro = /^brillo|vidrio|hielo/.test(id); m.castShadow = m.receiveShadow = !claro; if (/vidrio|hielo/.test(id)) m.renderOrder = 3; g.add(m); }
    padre.add(g); return g;
  }

  arma() {
    RULETA = Object.keys(deCaja()); const S = (...a) => this.suelto(...a), T = THREE;
    this.puertas(); this.ventanas();
    this.maq = MAQUINAS.map(q => S(o => maquina(o, hex(BEBIDAS[q.id].color)), undefined, q.x, q.y || 0, q.z, q.giro, BEBIDAS[q.id].sinLuz ? { brilloE: 'brillo' } : null));
    // Caja sorpresa: un cajón, su tapa y un haz que se ve desde lejos.
    this.caja = S(o => cajaSorpresa(o, false)); this.tapa = S(o => cajaSorpresa(o, true), this.caja, 0, 0.62, -0.44); this.sitioCaja = -1;
    const haz = this.haz = new T.Mesh(new T.CylinderGeometry(0.5, 0.75, 34, 20, 1, true).translate(0, 17, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uF: { value: 1 } }, vertexShader: 'varying float h; varying vec3 n, v; void main(){ h=position.y/34.; n=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }', fragmentShader: 'varying float h; varying vec3 n, v; uniform float uF; void main(){ float b=pow(abs(dot(n,v)),2.2); gl_FragColor=vec4(vec3(1.,.72,.25)*b*pow(1.-h,3.4)*.1*uF,1.); }' })); haz.renderOrder = 5; this.caja.add(haz);
    this.vacias = CAJAS.map((c, i) => S(o => { const R = dado(90 + i); for (let k = 0; k < 4; k++) { o.color(['#5b4330', '#6b4d34'][k % 2]); o.caja('madera', 0, 0.12, -0.3 + k * 0.2, 1.8, 0.03, 0.15, 0.006); } for (const x of [-0.7, 0, 0.7]) o.caja('madera', x, 0, 0, 0.1, 0.12, 0.8, 0.006); for (let k = 0; k < 26; k++) { o.en(-0.8 + R() * 1.6, 0.16 + R() * 0.1, -0.3 + R() * 0.6, R() * 6, R() * 0.6 - 0.3).color('#b89a54'); o.caja('paja', 0, 0, 0, 0.012, 0.012, 0.3 + R() * 0.2, 0.002); o.fuera(); } o.color(null); }, undefined, c.x, c.y || 0, c.z, c.giro));
    this.muestra = new Map(); this.colgador = new T.Group(); this.caja.add(this.colgador);
    // Prensa
    this.balneario = ID === 'balneario'; this.pre = S(prensa, undefined, PRENSA.x, 0, PRENSA.z, PRENSA.giro); this.embolo = S(o => { o.color('#5b5f5a'); o.caja('metal', 0, 0, 0.1, 1.24, 0.22, 0.6, 0.03); o.color('#c9a24f'); o.cil('metal', 0, 0.22, 0.1, 0.09, 0.8, { lados: 20 }); o.color('#c23f24'); o.caja('pintura', 0, 0.04, 0.41, 1.1, 0.1, 0.015, 0.004); o.color(null); }, this.pre, 0, 1.2, 0); this.enPrensa = new T.Group(); this.enPrensa.position.set(0, 0.68, 0.12); this.pre.add(this.enPrensa);
    if (MESA) { this.mesa = S(mesa, undefined, MESA.x, 0, MESA.z, MESA.giro); this.enMesa = new T.Group(); this.enMesa.position.set(0, 1.0, 0); this.mesa.add(this.enMesa); }
    // Palanca de la luz y las de las trampas
    this.pal = S(palanca, undefined, LUZ.x, 0, LUZ.z, LUZ.giro); const mango = (o, w, h) => { o.color('#b7793b'); for (const s of [-1, 1]) o.caja('metal', s * w, 0, 0, 0.022, h, 0.05, 0.004); o.color('#1d1b19'); o.caja('goma', 0, h - 0.05, 0, w * 2 + 0.08, 0.05, 0.05, 0.01); o.color('#8a2b1d'); o.cil('pintura', 0, h - 0.03, 0.02, 0.028, 0.26, { eje: 'z', lados: 14 }); o.color(null); };
    this.mango = S(o => mango(o, 0.18, 0.52), this.pal, 0, 1.02, 0.09); this.mango.rotation.x = 2.3;
    this.trampas = TRAMPAS.map(t => {
      const p = t.palanca, b = S(() => {}, undefined, p.x, 1.1, p.z, p.giro), h = S(o => mango(o, 0.06, 0.26), b, 0, -0.08, 0.13); h.rotation.x = 2.0;
      const n = 9, geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 14 * 6), 3)); const l = new T.LineSegments(geo, new T.LineBasicMaterial({ color: new T.Color(2.2, 4.2, 9), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); l.frustumCulled = false; l.position.set(t.x, 0, t.z); l.rotation.y = t.giro * P / 2; l.visible = false; this.raiz.add(l); return { t, h, l, n };
    });
    this.cal = CALENTADORES.map(c => S(calentador, undefined, c.x, 0, c.z, c.giro)); this.fuegos = llamas(CALENTADORES.map(c => ({ x: c.x + Math.sin(c.giro * P / 2) * 0.3, y: 0.42, z: c.z + Math.cos(c.giro * P / 2) * 0.3, s: 0.42, on: 0 }))); this.raiz.add(this.fuegos);
    this.relojes(); this.secretos();
    if (VELETA) { this.veleta = S(veleta, undefined, VELETA.x, VELETA.y, VELETA.z); this.veleta.traverse(o => { o.frustumCulled = false; }); }
    this.paredes();
  }

  // ---- puertas ----
  puertas() {
    this.pta = new Map();
    for (const p of PUERTAS) {
      const g = new THREE.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = p.giro * P / 2; this.raiz.add(g); const w = p.ancho, h = p.alto, partes = [];
      if (p.tipo === 'porton') partes.push(this.suelto(o => { o.color('#7f8d88'); o.caja('chapa', 0, 0.03, 0, w - 0.02, h - 0.05, 0.05, 0.004); o.color('#4a5450'); for (const y of [0.03, h * 0.5, h - 0.2]) o.caja('pintura', 0, y, 0, w - 0.02, 0.13, 0.1, 0.01); o.color('#d3a52b'); o.caja('pintura', 0, 0.2, 0, w - 0.04, 0.16, 0.075, 0.004); o.color('#232323'); for (let k = -4; k <= 4; k++) for (const s of [-1, 1]) { o.en(k * w / 9, 0.28, s * 0.039, 0, 0, 0.7); o.caja('goma', 0, -0.08, 0, 0.09, 0.16, 0.002, 0.001); o.fuera(); } o.color('#a9a294'); for (const s of [-1, 1]) o.cano('metal', [[-0.2, 1.05, s * 0.05], [-0.2, 1.05, s * 0.12], [0.2, 1.05, s * 0.12], [0.2, 1.05, s * 0.05]], 0.016, { recto: true }); o.color(null); }, g));
      else if (p.tipo === 'silo') for (const s of [-1, 1]) partes.push(this.suelto(o => { o.color('#7a6a55'); o.caja('oxido', 0, 0.02, 0, w / 2, h, 0.09, 0.01); o.color('#4d4a44'); for (const y of [0.25, 1.25, 2.3]) o.caja('metal', 0, y, -0.06, w / 2, 0.12, 0.05, 0.008); o.cil('metal', -s * 0.32, 1.3, -0.1, 0.12, 0.04, { eje: 'z', lados: 20 }); o.color(null); }, g, s * w / 4, 0, -0.26));
      else { // un cerro de trastos: tres capas que salen volando una tras otra
        const R = dado(700 + Math.round(p.x * 7 + p.z * 13));
        for (let c = 0; c < 3; c++) partes.push(this.suelto(o => {
          const y0 = c * h / 3, ps = Math.round(w * 1.4);
          for (let k = 0; k < ps; k++) { const a = 0.5 + R() * 0.28, x = -w / 2 + (k + 0.5) * w / ps; o.en(x, y0, (R() - 0.5) * 0.2, R() * 0.7 - 0.35, 0, R() * 0.12 - 0.06).color(['#6b4c33', '#7a5a3c', '#54402e'][k % 3]); const al = Math.min(a, h / 3 + 0.05), an = Math.min(0.9, w / ps); if (R() < 0.3) { o.color('#59645d'); o.cil('oxido', 0, 0, 0, an * 0.46, al, { lados: 20 }); } else { o.caja('madera', 0, 0, 0, an * 0.96, al, 0.42, 0.008); o.color('#463222'); for (const s of [-1, 1]) { o.caja('madera', s * an * 0.4, 0, 0.22, 0.07, al, 0.025, 0.004); o.caja('madera', s * an * 0.4, 0, -0.22, 0.07, al, 0.025, 0.004); } } o.fuera(); }
          for (const s of [-1, 1]) { o.en((R() - 0.5) * 0.4, y0 + h / 6, s * 0.33, 0, 0, R() * 0.9 - 0.45).color('#7d6044'); o.caja('madera', 0, -0.08, 0, w * (0.78 + R() * 0.2), 0.17, 0.035, 0.006); o.fuera(); } o.color(null);
        }, g));
      }
      this.pta.set(p.id, { p, g, partes, k: 0 });
    }
  }
  pasoPuertas(dt, ab) {
    for (const [id, d] of this.pta) {
      const q = ab.has(id) ? 1 : 0; if (d.k === q && d.hecha) continue; d.k = tope(d.k + (q ? dt / 1.5 : -dt * 4)); d.hecha = d.k === q; const k = d.k;
      d.partes.forEach((g, i) => {
        if (d.p.tipo === 'porton') { g.position.y = curva(k) * (d.p.alto - 0.04); g.position.x = k > 0 && k < 1 ? Math.sin(this.t * 60) * 0.006 : 0; g.visible = k < 1; }
        else if (d.p.tipo === 'silo') g.position.x = (i ? 1 : -1) * (d.p.ancho / 4 + curva(k) * d.p.ancho / 2);
        else { const a = tope(k * 2.2 - (2 - i) * 0.5), s = curva(a); g.position.set(a > 0 && a < 0.35 ? Math.sin(this.t * 70 + i) * 0.03 : 0, s * s * 3.4, 0); g.rotation.z = s * (i - 1 || 0.6) * 0.8; g.scale.setScalar(Math.max(0.001, 1 - tope(a * 2 - 1))); g.visible = a < 1; }
      });
    }
  }

  // ---- ventanas: seis tablas cada una, todas en una sola malla ----
  ventanas() {
    this.vent = VENTANAS.map((v, i) => ({ ...v, i })); const o = new Obra(); o.color('#8a6a4a'); o.caja('madera', 0, -0.1, 0, 2.16, 0.2, 0.045, 0.006); o.color('#77736a'); for (const s of [-1, 1]) for (const y of [-0.04, 0.05]) o.cil('metal', s * 1.0, y, 0.022, 0.014, 0.008, { eje: 'z', lados: 8 }); o.color(null);
    const R = dado(55), ps = o.cierra(), N = this.vent.length * TABLAS; this.tab = ps.map(p => { const m = new THREE.InstancedMesh(p.geo, this.m.mat.pide(p.mat), N); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.raiz.add(m); return m; });
    this.tablas = []; for (const v of this.vent) for (let k = 0; k < TABLAS; k++) this.tablas.push({ v, k, y: v.y + 0.17 + [0, 3, 1, 4, 2, 5][k] * 0.275, rz: (R() - 0.5) * 0.24, dx: (R() - 0.5) * 0.1, s: 1, vis: 1, w: 0.85 + R() * 0.3 });
    this.tablasSucias = true;
  }
  pasoVentanas(dt, tb) {
    const M = this._M ||= new THREE.Matrix4(), q = this._q ||= new THREE.Quaternion(), e = this._e ||= new THREE.Euler(0, 0, 0, 'YXZ'), p = this._p ||= new THREE.Vector3(), z = this._z ||= new THREE.Vector3(); let toca = this.tablasSucias;
    this.tablas.forEach((t, i) => {
      const puesta = t.k < (tb[t.v.i] ?? TABLAS) ? 1 : 0, antes = t.s; if (antes === puesta && !this.tablasSucias) return; toca = true;
      t.sube = puesta; t.s = tope(antes + (puesta ? dt / 0.55 : -dt / 0.8)); const s = t.s, a = t.v.giro * P / 2, f = 1 - s;
      // Al clavarse llega flotando desde adentro; al arrancarla cae girando.
      let y = t.y, d = 0.275 + (t.k > 2 ? 0.03 : 0), rx = 0, rz = t.rz; if (puesta) { const c = curva(s); y = t.y * c + (t.v.y - 0.8) * (1 - c); d += (1 - c) * 0.9; rx = (1 - c) * 1.5; rz += (1 - c) * 1.1; } else { d += f * 0.7; y = Math.max(t.v.y - 0.85, t.y - f * f * 2.6); rx = Math.min(P / 2, f * 4); rz += f * 0.8; }
      p.set(t.v.x + Math.sin(a) * d + Math.cos(a) * t.dx, y, t.v.z + Math.cos(a) * d - Math.sin(a) * t.dx); e.set(rx, a, rz); q.setFromEuler(e); z.set(t.w > 1 ? 1 : 0.98, t.w, 1).multiplyScalar(!puesta && s === 0 ? 0 : 1); M.compose(p, q, z); for (const m of this.tab) m.setMatrixAt(i, M);
    });
    if (toca) { for (const m of this.tab) m.instanceMatrix.needsUpdate = true; this.tablasSucias = false; }
  }

  // ---- relojes y diales del código ----
  relojes() {
    const aguja = (l, w, c) => o => { o.color(c); o.caja('goma', 0, -0.04, 0, w, l + 0.04, 0.006, 0.001); o.cil('metal', 0, 0, 0, 0.02, 0.014, { eje: 'z', lados: 12 }); o.color(null); };
    this.rel = RELOJES.map(r => { const g = this.suelto(reloj, undefined, r.x, r.y, r.z, r.giro); return { g, h: this.suelto(aguja(0.15, 0.024, '#17120d'), g, 0, 0, 0.118), m: this.suelto(aguja(0.25, 0.014, '#17120d'), g, 0, 0, 0.126) }; });
    this.dia = DIALES.map(d => {
      const g = this.suelto(() => {}, undefined, d.x, 0, d.z, d.giro), i = this.suelto(o => { o.color('#2a211a'); for (let k = 0; k < 12; k++) { const a = k / 12 * P * 2; o.en(Math.sin(a) * 0.2, Math.cos(a) * 0.2, 0, 0, 0, -a); o.caja('goma', 0, -0.02, 0, k % 3 ? 0.008 : 0.02, 0.04, 0.003, 0.001); o.fuera(); } o.color('#c23f24'); o.cil('pintura', 0, -0.255, 0.04, 0.035, 0.03, { eje: 'z', lados: 18 }); o.color(null); }, g, 0, 1.12, -0.05); i.rotation.x = -0.5; for (const c of i.children) c.position.set(0, 0.06, 0.045);
      const n = this.suelto(aguja(0.17, 0.02, '#a3271a'), i, 0, 0.06, 0.056), l = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), new THREE.MeshBasicMaterial({ color: 0x221008 })); l.position.set(0.28, 0.27, 0.05); i.add(l); return { n, l };
    });
  }

  // ---- frascos, gallinitas, notas, nidos ----
  secretos() {
    const S = (...a) => this.suelto(...a);
    this.fra = FRASCOS.map((f, k) => { const g = S(o => frasco(o, k), undefined, f.x, f.y, f.z); g.userData.golpe = 9; return g; });
    this.gal = GALLINITAS.map((g, i) => S(o => { // loza pintada, del porte de una mano
      o.color('#efe6d2'); o.torno('azulejo', 0, 0, 0, [[0.07, 0], [0.075, 0.015], [0.05, 0.03], [0.09, 0.07], [0.1, 0.11], [0.075, 0.16], [0, 0.17]], 24); o.esfera('azulejo', 0, 0.19, 0.06, 0.045, { lados: 18 }); o.en(0, 0.13, -0.1, 0, -0.7); o.esfera('azulejo', 0, 0, 0, 0.05, { ry: 0.08, rz: 0.03 }); o.fuera();
      o.color('#c4281c'); for (let k = 0; k < 3; k++) o.esfera('azulejo', 0, 0.235 - Math.abs(k - 1) * 0.008, 0.035 + k * 0.022, 0.014); o.esfera('azulejo', 0, 0.165, 0.1, 0.012, { ry: 0.02 }); o.color('#e09a22'); o.cil('azulejo', 0, 0.19, 0.1, 0.014, 0.03, { r2: 0.001, eje: 'z', lados: 8 }); o.color('#161310'); for (const s of [-1, 1]) o.esfera('azulejo', s * 0.036, 0.2, 0.08, 0.008); o.color(['#2e6cb0', '#3e8a4a', '#b8572a'][i]); for (const s of [-1, 1]) o.esfera('azulejo', s * 0.085, 0.11, -0.01, 0.045, { ry: 0.035, rz: 0.06 }); o.color(null);
    }, undefined, g.x, g.y, g.z, [2.6, 0.4, 0.3][i]));
    this.not = NOTAS.map((n, i) => S(o => { o.en(0, 0.004, 0, 0.5 + i * 1.3).color('#e6dabb'); o.caja('carton', 0, 0, 0, 0.2, 0.004, 0.28, 0.001); o.color('#4a3f33'); for (let k = 0; k < 8; k++) o.caja('goma', k % 3 ? 0 : -0.015, 0.0042, -0.1 + k * 0.026, k % 3 ? 0.15 : 0.12, 0.0006, 0.004, 0.0002); o.fuera().color(null); }, undefined, n.x, n.y, n.z));
    // El nido junta almas: el huevo del centro se va poniendo de oro.
    this.nid = NIDOS.map((n, i) => { const g = S(o => nido(o, dado(30 + i)), undefined, n.x, 0, n.z), mat = new THREE.MeshStandardMaterial({ color: 0xd8c39a, roughness: 0.35, metalness: 0, emissive: 0xffa020, emissiveIntensity: 0 }), h = new THREE.Mesh(this.geoHuevo(0.24), mat); h.position.y = 0.34; h.rotation.set(0.12, 0, 0.1); h.castShadow = true; g.add(h); return { g, h, mat }; });
    this.pie = {}; if (PIEZAS) for (const id of ['bocina', 'diapason', 'sol']) { const p = PIEZAS[id], g = new THREE.Group(); let m = null; try { m = this.armas.piezaAlborada(id); } catch (e) { console.warn(e); } if (m) g.add(m); g.position.set(p.x, p.y, p.z); this.raiz.add(g); this.pie[id] = g; }
  }
  geoHuevo(r, n = 32) { const g = new THREE.SphereGeometry(r, n, n * 0.75 | 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / r, k = y > 0 ? 1 - 0.2 * y * y : 1; p.setXYZ(i, p.getX(i) * k, y * r * (y > 0 ? 1.38 : 1.12), p.getZ(i) * k); } g.computeVertexNormals(); return g; }

  // ---- armas en la pared: el modelo colgado sobre su silueta en tiza ----
  modelo(id, mejorada = false) { const k = id + (mejorada ? '+' : ''); let g = this.muestra.get(k); if (!g) { g = new THREE.Group(); try { const m = this.armas.modeloMundo(id, { mejorada }), centra = () => { m.position.set(0, 0, 0); m.position.sub(new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3())); g.add(m); }; if (m.userData.lista) m.userData.lista.then(centra); else centra(); } catch (e) { console.warn('sin modelo', id, e); } this.muestra.set(k, g); } return g; }
  paredes() {
    const L = this.laminas; this.par = PARED.map(p => {
      const g = new THREE.Group(); g.position.set(p.x, (p.y || 0) + 1.45, p.z); g.rotation.y = p.giro * P / 2; this.raiz.add(g); let m; try { m = this.armas.modeloMundo(p.id); } catch { /* aún no existe */ } if (!m) { m = new THREE.Group(); for (const k of [-0.13, 0, 0.13]) { const h = new THREE.Mesh(this.geoHuevo(0.06, 20), this.m.mat.pide('cascara')); h.position.z = k; m.add(h); } }
      const b = new THREE.Box3().setFromObject(m), c = b.getCenter(new THREE.Vector3()), w = new THREE.Group(); m.position.sub(c); w.add(m); w.rotation.y = -P / 2; w.position.z = 0.07; g.add(w); L?.tiza(this.m.renderer, p, w, b); return g;
    });
  }

  // Pone en `sitio` el arma `id` (o ninguna).
  cuelga(sitio, id, mejorada) { const k = id ? id + (mejorada ? '+' : '') : ''; if (sitio.userData.k === k) return; sitio.userData.k = k; sitio.clear(); if (id) { const g = new THREE.Group(); g.add(this.modelo(id, mejorada)); g.rotation.y = -P / 2; sitio.add(g); } }

  // E es el estado compartido; ver juego.js.
  paso(dt, E) {
    this.t += dt; const t = this.t; this.pasoPuertas(dt, E.ab); this.pasoVentanas(dt, E.tb);
    // caja sorpresa: f 0 cerrada, 1 girando, 2 ofreciendo, 3 yéndose
    const c = E.cj, si = CAJAS[c.s]; if (this.sitioCaja !== c.s) { this.sitioCaja = c.s; this.caja.position.set(si.x, si.y || 0, si.z); this.caja.rotation.y = si.giro * P / 2; this.vacias.forEach((v, i) => { v.visible = i !== c.s; }); }
    this.tapa.rotation.x = suave(this.tapa.rotation.x, c.f ? -1.9 : 0, 7, dt); this.haz.material.uniforms.uF.value = 0.75 + 0.25 * Math.sin(t * 2.1);
    const vuela = c.f === 3 ? tope(c.t / 3) : 0; this.caja.position.y = (si.y || 0) + vuela * vuela * 7; this.caja.rotation.z = c.f === 3 ? Math.sin(t * 22) * 0.05 * (1 + vuela) : 0; this.caja.scale.setScalar(1 - tope(vuela * 3 - 2) * 0.98);
    // Mientras gira pasan todas, cada vez más lento, y la última es la que toca.
    const va = tope(1 - c.t / 3.4), cual = Math.floor((1 - (1 - va) ** 2.4) * 22), fija = c.f === 2 || cual >= 21; this.cuelga(this.colgador, c.f === 1 ? (fija ? (c.a === 'pluma' ? 'gallina' : c.a) : RULETA[(cual * 5 + c.s * 3) % RULETA.length]) : c.f === 2 ? c.a : null);
    this.colgador.position.y = c.f === 1 ? 0.5 + curva(tope(va * 1.5)) * 0.85 : 1.35 - (c.f === 2 ? tope(1 - c.t / 10) ** 2 * 0.65 : 0); this.colgador.position.z = 0.22; this.colgador.scale.setScalar(1.55 * (c.f === 1 ? 0.92 + 0.08 * Math.abs(Math.sin(cual * 1.7)) : 1)); this.colgador.rotation.y = c.f === 2 ? Math.sin(t * 1.3) * 0.22 : 0;
    if (c.f === 1 || c.f === 2) this.haz.material.uniforms.uF.value = 3.2 + Math.sin(t * 9) * 0.5;
    // prensa: f 0 libre, 1 trabajando, 2 lista
    const pr = E.pr; this.cuelga(this.enPrensa, pr.f ? pr.a : null, pr.f === 2 && (pr.n || true)); this.embolo.position.y = suave(this.embolo.position.y, pr.f === 1 ? 0.86 + 0.3 * Math.abs(Math.sin(pr.t * 3.2)) : 1.24, 14, dt); this.enPrensa.position.z = pr.f === 2 ? 0.34 : 0.12; this.enPrensa.position.y = pr.f === 2 ? 0.82 + Math.sin(t * 2) * 0.02 : 0.66;
    this.mango.rotation.x = suave(this.mango.rotation.x, E.luz ? 0 : 2.3, 9, dt);
    this.trampas.forEach((q, i) => { const on = E.tr[i] > 0; q.h.rotation.x = suave(q.h.rotation.x, on ? 0.4 : 2, 9, dt); q.l.visible = on && !!q.t.ancho; if (q.l.visible) this.arcos(q); });
    E.cl.forEach((v, i) => this.fuegos.pon(i, v ? 1 : 0));
    this.rel.forEach((r, i) => { const h = E.cod[i]; r.h.rotation.z = -h / 12 * P * 2; r.m.rotation.z = suave(r.m.rotation.z, E.luz ? 0 : -(i * 1.7 + 0.8), 1.5, dt); });
    this.dia.forEach((d, i) => { const q = -E.di[i] / 12 * P * 2; let x = q - d.n.rotation.z; x -= Math.round(x / (P * 2)) * P * 2; d.n.rotation.z += x * (1 - Math.exp(-12 * dt)); d.l.material.color.set(E.paso >= 5 ? 0x4dff5a : E.luz ? 0xff5a1a : 0x221008); });
    this.fra.forEach(f => { const g = f.userData.golpe += dt; f.rotation.z = g < 1.2 ? Math.sin(g * 46) * 0.05 * Math.exp(-g * 4) : 0; });
    this.gal.forEach((g, i) => { const s = E.ga[i]; g.rotation.y = g.userData.giro + (s ? Math.sin(t * 3 + i) * 0.35 : 0); g.position.y = GALLINITAS[i].y + (s ? Math.abs(Math.sin(t * 6 + i)) * 0.02 : 0); });
    this.nid.forEach((n, i) => { const k = E.ni[i]; n.g.visible = E.paso >= 5; n.h.visible = E.go[i] < 2; n.mat.emissiveIntensity = k * (0.5 + 0.18 * Math.sin(t * 3 + i)) + (E.go[i] === 1 ? 0.5 : 0); n.mat.metalness = k * 0.85; n.mat.color.setRGB(0.68 + 0.3 * k, 0.54 + 0.06 * k, 0.33 - 0.22 * k); n.h.scale.setScalar(0.85 + 0.3 * k); });
    // piezas de la Alborada
    if (!this.veleta) return;
    const pz = E.pz, B = this.pie.bocina; B.visible = pz.bocina < 2; if (pz.bocina === 1) B.position.y = Math.max(0.18, B.position.y - dt * 5); else if (!pz.bocina) B.position.y = PIEZAS.bocina.y; this.pie.diapason.visible = pz.diapason === 1; this.pie.sol.visible = pz.sol === 1 || pz.sol === 2; for (const id of ['diapason', 'sol']) this.pie[id].rotation.y = t * 0.8;
    this.cuelga(this.enMesa, E.mesa === 1 ? 'alborada' : null); this.enMesa.position.y = 1.12 + Math.sin(t * 1.6) * 0.03;
    this.veleta.rotation.y = E.paso >= 9 ? suave(this.veleta.rotation.y, 2.2, 1, dt) : Math.sin(t * 0.31) * 0.9 + Math.sin(t * 0.83) * 0.35;
  }

  arcos({ t, l, n }) {
    const a = l.geometry.attributes.position, A = a.array; let k = 0; const w = t.ancho / 2; for (let i = 0; i < n; i++) { let y = 0.35 + i * 0.26, x = -w, z = 0; for (let j = 0; j < 14; j++) { const f = (j + 1) / 14, s = Math.sin(f * P); A[k++] = x; A[k++] = y; A[k++] = z; x = -w + f * t.ancho; y = 0.35 + i * 0.26 + (Math.random() - 0.5) * 0.34 * s; z = (Math.random() - 0.5) * 0.3 * s; A[k++] = x; A[k++] = y; A[k++] = z; } } a.needsUpdate = true;
  }
}

export { estadoVacio } from './estado.js';
