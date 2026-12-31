// La Reina de la Marea: dónde asoma, cómo se mueve y dónde hay que darle.
// Las reglas (mision.js) dicen en qué lugar está, si tiene el ojo abierto y en
// qué parte de la pelea van; aquí se actúa. La escultura: yemas3d/reina.py.
import * as THREE from 'three';
import { Tropa } from './bichos.js';
import { resorte } from './huesos.js';
import { LUGARES, ESCALA_REINA as ESC, FONDO_REINA as FONDO } from '../mapas/balneario-mision.js';

const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), suave = x => { x = lim(x); return x * x * (3 - 2 * x); }, va = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const HERIDA = [0.30, 2.56, 0.24], OJO = [0, 2.13, 0.62], LEJOS = { x: 24, z: -150, yaw: -0.1 }, P = [0, 0, 0], M = new THREE.Matrix4(), V = new THREE.Vector3();

export class Reina {
  constructor(cuerpo, calidad, grupo, muebles) {
    this.t = new Tropa(cuerpo, 1, 0xffb040, calidad, grupo); this.n = this.t.m.num; this.T = 0; this.sube = 0; this.l = 2; this.yaw = 0; this.x = 0; this.z = -84; this.parp = 0; this.boca = [0, 0]; this.cab = [[0, 0], [0, 0], [0, 0]]; this.gol = 0; this.gola = 0.2; this.grito = 0; this.tos = 0; this.inclina = 0; this.blancos = []; this.ojo = new THREE.Vector3(); this.hueco = new THREE.Vector3(); this.pide = null; this.dolor = 0;
    // El arpón del Almirante: hierro negro, con su cadena rota.
    this.astilla = muebles.suelto(o => {
      o.color('#17161a'); o.cil('metal', 0, 0, 0, 0.055, 1.5, { lados: 10 }); o.color('#2a2628'); o.torno('metal', 0, 1.42, 0, [[0.055, 0], [0.12, 0.03], [0.12, 0.12], [0.055, 0.16], [0.05, 0.3], [0, 0.3]], 12);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; o.cano('metal', [[Math.cos(a) * 0.05, 0.1, Math.sin(a) * 0.05], [Math.cos(a) * 0.2, 0.34, Math.sin(a) * 0.2], [Math.cos(a) * 0.25, 0.5, Math.sin(a) * 0.25]], 0.028, { lados: 6 }); }
      o.color('#8a6a34'); for (const y of [0.62, 0.7, 1.2]) o.aro('metal', 0, y, 0, 0.062, 0.02, { lados: 14 }); o.color('#3a3230'); for (let k = 0; k < 7; k++) o.aro('metal', 0.03 * k, 1.66 + k * 0.012 - k * k * 0.018, 0.02 * (k % 2), 0.045, 0.014, { lados: 10, eje: k % 2 ? 'x' : 'z' }); o.color(null);
    }, grupo); this.astilla.matrixAutoUpdate = false; this.astilla.visible = false; this.suelto = 0;
    this.brasa = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), new THREE.MeshBasicMaterial({ color: 0xff3a10 })); this.brasa.position.y = 0.95; this.astilla.add(this.brasa); this.brasa.userData.r = 1;
  }
  ruge(f = 1) { this.grito = Math.max(this.grito, f); }
  /** Algo le dolió: sacude la cabeza. */
  duele(f = 1) { this.gol = 1; this.cab[0][1] -= 2.2 * f; this.cab[2][1] += (Math.random() - 0.5) * 5 * f; }
  suelta() { if (!this.suelto) this.suelto = 1e-3; }

  /** f: parte de la misión; r: E.mq.re; mira: a quién mira. */
  paso(dt, f, r, mira, fx) {
    this.T += dt; const t = this.t, S = t.S, n = this.n, T = this.T; t.empieza(); this.blancos = [];
    const lejos = f === 1, quiere = f === 1 || f === 3 || f === 4, sitio = lejos ? LEJOS : LUGARES[r.l] || LUGARES[2], cambia = this.sitio !== sitio;
    if (cambia && this.sube < 0.02) { this.sitio = sitio; this.x = sitio.x; this.z = sitio.z; this.yaw = sitio.yaw; } const meta = quiere && this.sitio === sitio && !(this.pide === 0) ? 1 : 0; this.sube = lim(this.sube + (meta > this.sube ? dt / (lejos ? 5 : 1.9) : -dt / (f === 4 ? 3.6 : 1.3))); if (this.sube <= 0) { t.termina(); this.astilla.visible = this.suelto > 0 && this.suelto < 90; this.vuela(dt); return; }
    const k = suave(this.sube), calma = f === 4 || r.fa === 4, abre = f === 3 && r.o > 0, esc = ESC * (lejos ? 2.1 : 1);
    // cara
    const ojo = lejos ? 0.55 : calma ? 0.62 : abre ? 1 : r.fa === 1 ? 0.5 : r.fa === 3 ? 0.35 : 0.02; if ((this.pest = (this.pest || 3) - dt) < 0) this.pest = 2 + Math.random() * 4; const cierra = this.pest < 0.16 && !abre ? 0.1 : 1; this.parp = va(this.parp, ojo * cierra, abre ? 14 : 9, dt);
    this.grito = Math.max(0, this.grito - dt * 0.55); this.tos = Math.max(0, this.tos - dt * 2.2); resorte(this.boca, 0.05 + suave(this.grito * 2) * 0.62 + this.tos * 0.5 + (abre ? 0.3 : 0) + (calma ? 0 : 0.05 * Math.sin(T * 1.3)), 90, 11, dt);
    let gy = 0, gx = 0; if (mira) { gy = Math.atan2(mira.x - this.x, mira.z - this.z) - this.yaw; gy = lim(Math.atan2(Math.sin(gy), Math.cos(gy)), -0.7, 0.7); gx = lim(Math.atan2(5 - mira.y, Math.hypot(mira.x - this.x, mira.z - this.z)), -0.2, 0.35); }
    if (abre) { gx -= 0.35; gy += Math.sin(T * 7) * 0.12; } gx -= suave(this.grito * 2) * 0.3; resorte(this.cab[0], gx, 40, 8, dt); resorte(this.cab[1], gy, 26, 8, dt); resorte(this.cab[2], calma ? 0.12 * Math.sin(T * 0.6) : 0.05 * Math.sin(T * 0.9), 40, 7, dt);
    this.inclina = va(this.inclina, this.reverencia ?? (calma ? 0.16 : 0), 1.6, dt); const [cx, cy, cz] = [this.cab[0][0], this.cab[1][0], this.cab[2][0]], ola = Math.sin(T * 0.7);
    S.raiz(0, 0, 0, 0.03 * ola + this.inclina * 0.7, 0, 0.03 * Math.sin(T * 0.5), esc); S.gira(n.torso, 0.03 * Math.sin(T * 1.1) + this.inclina, cy * 0.15, 0.02 * ola); S.gira(n.cuello, cx * 0.3 + this.inclina * 0.8, cy * 0.35, cz * 0.4); S.gira(n.cabeza, cx * 0.6 + this.inclina * 0.3, cy * 0.5, cz);
    S.gira(n.ojo, lim(cx * 0.4 + 0.1, -0.3, 0.3) + (abre ? Math.sin(T * 23) * 0.05 : 0), lim(gy - cy, -0.45, 0.45), 0); S.gira(n.parA, -1.0 * this.parp); S.gira(n.parB, 0.8 * this.parp); S.gira(n.mand, this.boca[0]);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) S.gira(n[`barba${i}${j}`], -0.1 - this.boca[0] * 0.35 + Math.sin(T * 1.7 - j * 0.9 + i) * (0.09 + this.grito * 0.15), 0, Math.cos(T * 1.2 - j * 0.8 + i * 1.7) * 0.09);
    this.gola = va(this.gola, calma ? 0.05 : Math.max(0.55, suave(this.grito * 2) * 1.2, abre ? 1.1 : 0), 5, dt); const g = this.gola; for (const [s, c] of [[1, 'D'], [-1, 'I']]) for (let j = 0; j < 5; j++) S.gira(n[`gola${c}${j}`], 0, s * (0.75 - g * 0.85) + Math.sin(T * (3 + g * 6) + j * 1.3) * 0.045, s * (2 - j) * (g - 0.6) * 0.12);
    const y = (lejos ? FONDO * 1.6 : FONDO) - (1 - k) * 17 * (lejos ? 2 : 1) + Math.sin(T * 0.8) * 0.18 + (this.alza || 0); this.y = y; const atras = f === 4 ? suave(Math.min(1, (1 - this.sube) * 2.4)) * 13 : 0; /* al final se hunde hacia atrás, sin pasar por delante del bebé */ const i0 = t.fila() * t.ancho * 4, D = t.D; S.escribe(D, i0, this.x, y, this.z - atras, this.yaw); const o = i0 + t.nh * 12; D.fill(0, o, o + 28); this.gol = Math.max(0, this.gol - dt * 5); this.dolor = va(this.dolor, f === 3 && r.fa < 4 ? (1 - r.h) * 0.4 + (r.fa - 1) * 0.12 : 0, 2, dt);
    D[o] = this.dolor; D[o + 1] = (calma ? 1.1 : 1.5) + this.grito * 1.2 + 0.25 * Math.sin(T * 2.2) + (abre ? 0.7 : 0); D[o + 4] = D[o + 5] = D[o + 6] = 0.4; D[o + 24] = 0.8; D[o + 25] = 0.35 + this.gol * 1.5; D[o + 26] = 0; t.muestra(0, false); t.termina();
    // dónde quedaron el ojo y el arpón clavado
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), mundo = (q, v) => { S.punto(n.cabeza, ...q, P); return v.set(this.x + P[0] * c + P[2] * s, y + P[1], this.z - P[0] * s + P[2] * c); }; mundo(OJO, this.ojo); S.punto(n.cuello, 0, 0.60, 0.70, P); this.hueco.set(this.x + P[0] * c + P[2] * s, y + P[1], this.z - P[0] * s + P[2] * c);
    if (f === 3 && r.fa === 2 && k > 0.8 && !cambia) this.blancos.push({ id: abre ? 'o' : 'r', x: this.ojo.x, y: this.ojo.y, z: this.ojo.z, r: 0.3 * ESC, soloRayo: !abre });
    if (!this.suelto) {
      const h = n.cabeza * 12 + i0; M.set(D[h], D[h + 1], D[h + 2], D[h + 3], D[h + 4], D[h + 5], D[h + 6], D[h + 7], D[h + 8], D[h + 9], D[h + 10], D[h + 11], 0, 0, 0, 1); const A = this.clavo ||= new THREE.Matrix4().compose(V.set(...HERIDA).clone().addScaledVector(new THREE.Vector3(0.42, 0.7, 0.55).normalize(), -0.22), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.42, 0.7, 0.55).normalize()), new THREE.Vector3(1.1, 1.0, 1.1));
      this.tira = va(this.tira || 0, f === 3 && r.fa === 3 ? (1 - r.h) * 0.3 : 0, 5, dt); const tie = f === 3 && r.fa === 3 && r.m > 0 ? Math.sin(T * 40) * 0.02 : 0; this.astilla.matrix.copy(M).multiply(A).multiply(M2.makeTranslation(tie, this.tira, 0)); this.astilla.matrixWorldNeedsUpdate = true; this.astilla.visible = true;
      const viva = f === 3 && r.fa === 3 && !(r.m > 0), l = 0.5 + 0.5 * Math.sin(T * 8); this.brasa.visible = f === 3 && r.fa === 3; this.brasa.scale.setScalar(viva ? 1 + l * 0.25 : 0.6); this.brasa.material.color.setRGB(viva ? 3 + l * 3 : 0.5, viva ? 0.8 + l : 0.1, 0.12);
      V.set(0, 0.95, 0).applyMatrix4(this.astilla.matrix); this.punta = this.punta || new THREE.Vector3(); this.punta.copy(V); if (viva) this.blancos.push({ id: 'h', x: V.x, y: V.y, z: V.z, r: 1.05 });
    } else this.vuela(dt, fx);
    // el agua que corre y revienta alrededor
    if (fx && !lejos) { const m = this.sube < 1 ? 60 : 9; if (Math.random() < dt * m) { const a = Math.random() * 6.28, q = 4.2 + Math.random(); fx.humo.pon({ x: this.x + Math.cos(a) * q, y: -2.4, z: this.z + Math.sin(a) * q }, Math.cos(a) * 2, this.sube < 1 ? 7 + Math.random() * 6 : 2, Math.sin(a) * 2, 1.1, 0.4, 1.1, 0xcfe8ee, 0.5, 1, 9); } }
  }
  // El arpón sale volando, da vueltas y queda clavado en la plaza.
  vuela(dt) {
    if (!this.suelto) return; const a = this.astilla; if (this.suelto < 1) { if (!this.de) { this.de = new THREE.Vector3(); this.dq = new THREE.Quaternion(); const e = new THREE.Vector3(); a.matrix.decompose(this.de, this.dq, e); this.ds = e.x; } this.suelto = Math.min(1, this.suelto + dt / 1.5); }
    const k = this.suelto, x = 9.5, z = -58.5, q = Q1.setFromEuler(E1.set(2.75 + (1 - k) * 15, 0.4, 0.2)); V.set(this.de.x + (x - this.de.x) * k, this.de.y + (2.9 - this.de.y) * k + Math.sin(k * 3.14) * 9, this.de.z + (z - this.de.z) * k); a.matrix.compose(V, q.slerp(this.dq, Math.max(0, 1 - k * 5)), V2.setScalar(this.ds + (2.4 - this.ds) * k)); a.matrixWorldNeedsUpdate = true; a.visible = true; this.brasa.visible = false;
    if (k >= 1 && !this.llego) { this.llego = 1; this.alCaer?.(x, z); }
  }
}
const M2 = new THREE.Matrix4(), V2 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), E1 = new THREE.Euler();
