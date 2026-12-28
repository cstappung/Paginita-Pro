// La misión secreta del balneario: botellas con mensaje, las campanas del muelle
// que copian a las boyas, el arpón que sube del fondo, el pararrayos de la playa
// y el banco donde se arma la Centella. No decide nada: mira E.mi (estado.js).
import * as THREE from 'three';
import { BOTELLAS, CAMPANAS, ARPON, PARARRAYOS, BANCO, MAR } from '../mapas/balneario.js';

const P = Math.PI, suave = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), lim = (x) => Math.max(0, Math.min(1, x));
/** Compás de las boyas: una canción de luces y un silencio. Devuelve cuál alumbra, o -1. */
export const NOTA_BOYA = .75, SILENCIO_BOYA = 2.2;
export function boyaPrendida(t, orden) { const c = t % (orden.length * NOTA_BOYA + SILENCIO_BOYA), i = Math.floor(c / NOTA_BOYA); return i < orden.length && c - i * NOTA_BOYA < .5 ? +orden[i] : -1; }

export class Secreto {
  constructor(muebles) {
    this.b = muebles; this.t = 0; const S = (...a) => muebles.suelto(...a), T = THREE;
    const luz = (color, f) => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(f) });
    this.bot = BOTELLAS.map((q, i) => { // vidrio verde, corcho y un papel enrollado adentro
      const g = S(o => { o.color('#2f7a4a'); o.torno('laca', 0, 0, 0, [[0, 0], [.055, .004], [.06, .02], [.06, .15], [.045, .19], [.02, .22], [.018, .27], [.024, .275], [.024, .29], [0, .29]], 20); o.color('#b98a5a'); o.cil('madera', 0, .29, 0, .015, .03, { lados: 10 }); o.color('#f0e4c0'); o.caja('carton', 0, .055, .046, .06, .09, .03, .008); o.color('#c8452e'); o.caja('goma', 0, .095, .062, .064, .012, .004, .001); o.color(null); }, undefined, q.x, q.y, q.z, i * 1.3);
      g.rotation.z = q.cae || 0; const l = new T.Mesh(new T.SphereGeometry(.012, 8, 6), luz('#a8ffd0', 5)); l.position.set(0, .2, .05); g.add(l); return { g, l };
    });
    this.camp = CAMPANAS.map((c) => {
      const s = c.x > 0 ? -1 : 1, g = S(o => { o.color('#6a5238'); o.caja('f_tablon', 0, 0, 0, .16, 2.35, .16, .01); o.caja('f_tablon', s * .26, 2.18, 0, .62, .12, .12, .01); o.cano('metal', [[0, 1.75, 0], [s * .18, 2.05, 0], [s * .4, 2.16, 0]], .018, { recto: true }); o.color(c.color); o.aro('laca', 0, 1.5, 0, .115, .035, { lados: 20 }); o.aro('laca', 0, 1.2, 0, .115, .035, { lados: 20 }); o.color(null); }, undefined, c.x, 0, c.z);
      const m = S(o => { o.color('#c79a3a'); o.torno('metal', 0, -.36, 0, [[.17, 0], [.18, .02], [.135, .09], [.11, .20], [.085, .28], [0, .31]], 26); o.color('#5a4a30'); o.cil('metal', 0, -.08, 0, .015, .1, { lados: 8 }); o.esfera('metal', 0, -.36, 0, .035, { lados: 10 }); o.color('#e8dcc0'); o.cil('madera', 0, -.72, 0, .009, .36, { lados: 6 }); o.color(c.color); o.esfera('laca', 0, -.74, 0, .035, { lados: 10 }); o.color(null); }, g, s * .42, 2.14, 0);
      return { m, golpe: 9 };
    });
    this.boya = CAMPANAS.map((c) => {
      const g = S(o => { o.color(c.color); o.torno('laca', 0, -.5, 0, [[0, 0], [.55, .1], [.75, .45], [.7, .7], [.32, .95], [.3, 1.05]], 26); for (let k = 0; k < 3; k++) { const a = k * P / 1.5 + .3; o.cano('metal', [[Math.cos(a) * .3, .5, Math.sin(a) * .3], [Math.cos(a) * .13, 3.7, Math.sin(a) * .13]], .035, { recto: true }); } for (const y of [1.2, 2, 2.8]) o.aro('metal', 0, y, 0, .29 - y * .045, .02, { lados: 18 }); o.caja('laca', 0, 2.05, .2, .42, .5, .03, .01); o.cil('metal', 0, 3.68, 0, .26, .06, { lados: 18 }); o.cil('metal', 0, 4.18, 0, .24, .05, { r2: .06, lados: 18 }); o.color('#f3ead2'); o.aro('laca', 0, .02, 0, .73, .06, { lados: 30 }); o.color('#4a4a4a'); for (let k = 0; k < 4; k++) { const a = k * P / 2; o.cano('metal', [[Math.cos(a) * .22, 3.7, Math.sin(a) * .22], [Math.cos(a) * .22, 4.2, Math.sin(a) * .22]], .02, { recto: true }); } o.color(null); }, undefined, c.boya[0], MAR, c.boya[1]);
      const mat = luz(c.luz, 0), l = new T.Mesh(new T.SphereGeometry(.2, 16, 12), mat); l.position.y = 3.94; g.add(l); const halo = new T.Sprite(new T.SpriteMaterial({ map: brillo(), color: c.luz, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 })); halo.scale.setScalar(4.6); halo.position.y = 3.94; g.add(halo); g.scale.set(1.2, 1.42, 1.2); l.scale.set(1.3, 1.1, 1.3); halo.scale.set(5, 4.2, 1); return { g, mat, halo, c: new T.Color(c.luz), f: 0 };
    });
    // el arpón viejo, clavado en la punta del muelle
    const arpon = (o, vivo) => { o.color(vivo ? '#cfe4ff' : '#7a5a44'); o.cil('metal', 0, -.9, 0, .022, 1.9, { lados: 10 }); o.color(vivo ? '#e8f2ff' : '#8a7460'); o.cil('metal', 0, .98, 0, .05, .34, { r2: .003, lados: 10 }); for (let k = 0; k < 3; k++) { const a = k * P * 2 / 3; o.cano('metal', [[Math.cos(a) * .04, 1.1, Math.sin(a) * .04], [Math.cos(a) * .13, .9, Math.sin(a) * .13]], .012, { recto: true }); } o.color('#b8623a'); for (let k = 0; k < 9; k++) o.aro('metal', 0, .5 + k * .035, 0, .034, .012, { lados: 14 }); if (!vivo) { o.color('#3f6a3a'); for (let k = 0; k < 7; k++) { const a = k * 2.3; o.cano('f_felpa', [[Math.cos(a) * .03, .3 + k * .06, Math.sin(a) * .03], [Math.cos(a) * .08, .1 + k * .05, Math.sin(a) * .08], [Math.cos(a + .4) * .07, -.2 + k * .04, Math.sin(a + .4) * .07]], .012, { lados: 5 }); } } o.color(null); };
    this.viejo = S(o => arpon(o, false), undefined, ARPON.x, 0, ARPON.z); this.viejo.rotation.x = -.14; this.viejo.visible = false;
    // el pararrayos: mástil de cobre con aisladores, cadena a tierra y un zócalo donde calza el arpón
    const Q = PARARRAYOS; S(o => {
      o.color('#a39a88'); o.torno('f_hormigon', 0, -.1, 0, [[0, 0], [.95, 0], [.9, .4], [.6, .5], [.5, .52], [0, .52]], 20); o.color('#b8623a'); o.cil('metal', 0, .4, 0, .075, 8.2, { r2: .035, lados: 12 }); o.cil('metal', 0, 8.6, 0, .035, .7, { r2: .003, lados: 8 }); for (let k = 0; k < 4; k++) { const a = k * P / 2 + .4; o.cano('metal', [[0, 8.3, 0], [Math.cos(a) * .3, 8.6, Math.sin(a) * .3], [Math.cos(a) * .36, 8.95, Math.sin(a) * .36]], .014, { recto: true }); }
      o.color('#efe6d2'); for (const y of [1.9, 3.6, 5.4, 7.2]) for (let k = 0; k < 3; k++) o.cil('laca', 0, y + k * .09, 0, .17 - k * .02, .05, { lados: 18 }); o.color('#3a3a3c'); for (const a of [.6, 2.7, 4.8]) o.cano('metal', [[0, 5.2, 0], [Math.cos(a) * 2.3, 0, Math.sin(a) * 2.3]], .015, { recto: true, lados: 5 }); for (const a of [.6, 2.7, 4.8]) o.caja('f_roca', Math.cos(a) * 2.3, -.05, Math.sin(a) * 2.3, .36, .3, .36, .04);
      o.color('#c79a3a'); o.aro('metal', .32, 1.0, 0, .07, .025, { lados: 16 }); o.aro('metal', .32, 1.45, 0, .07, .025, { lados: 16 }); for (const y of [1.0, 1.45]) o.caja('metal', .17, y - .03, 0, .24, .06, .08, .01); o.color('#c8452e'); o.caja('laca', 0, 1.28, .11, .34, .26, .03, .01); o.color('#f3e2b0'); o.cano('brillo', [[.04, 1.5, .135], [-.05, 1.41, .135], [.03, 1.41, .135], [-.05, 1.31, .135]], .012, { recto: true, lados: 5 }); o.color(null);
    }, undefined, Q.x, Q.y, Q.z);
    this.puesto = S(o => arpon(o, true), undefined, Q.x + .32, Q.y + 1.15, Q.z); this.puesto.visible = false; this.ascua = new T.Mesh(new T.CylinderGeometry(.045, .045, .34, 12), luz('#8ecbff', 5)); this.ascua.position.y = .64; this.puesto.add(this.ascua);
    // el banco del astillero
    const B = BANCO; this.banco = S(o => {
      o.color('#7a5a3a'); o.caja('f_tablon', 0, .82, 0, 2.5, .1, .95, .015); for (const x of [-1.1, 1.1]) for (const z of [-.36, .36]) o.caja('f_tablon', x, 0, z, .13, .82, .13, .01); o.caja('f_tablon', 0, .22, 0, 2.3, .05, .8, .01); o.color('#5c4228'); o.caja('f_tablon', 0, .92, -.44, 2.5, .95, .05, .01);
      o.color('#4a5a66'); o.caja('metal', -.95, .92, .24, .24, .16, .3, .02); o.caja('metal', -.95, 1.02, .42, .26, .12, .07, .01); o.cil('metal', -.95, 1.0, .5, .014, .16, { eje: 'z', lados: 8 }); o.color('#c79a3a'); for (let k = 0; k < 4; k++) o.aro('metal', .95, .95 + k * .035, .2, .13, .02, { lados: 20 }); // tornillo de banco y rollo de cobre
      o.color('#c8452e'); for (let k = 0; k < 5; k++) { o.caja('laca', -.6 + k * .2, 1.32, -.4, .035, .2, .03, .006); o.color(k % 2 ? '#3a5a8a' : '#d8a83a'); } o.color('#8d9298'); for (let k = 0; k < 5; k++) o.cano('metal', [[-.6 + k * .2, 1.52, -.4], [-.6 + k * .2, 1.66, -.4]], .012, { recto: true, lados: 6 });
      o.color('#efe6d2'); for (let k = 0; k < 3; k++) o.cil('laca', .62, .92 + k * .07, -.2, .075, .045, { lados: 16 }); o.color('#6a5238'); for (const x of [-.34, .34]) { o.caja('f_tablon', x, .92, .02, .07, .2, .3, .01); } o.color(null);
    }, undefined, B.x, 0, B.z, B.giro); this.enBanco = new T.Group(); this.enBanco.position.set(0, 1.24, .02); this.banco.add(this.enBanco);
  }
  /** Sonó la campana i. */
  toca(i) { const c = this.camp[i]; if (c) c.golpe = 0; }
  paso(dt, E, pa) {
    this.t += dt; const m = E.mi, busca = m.b.every(Boolean) && !m.a && !E.mq?.te.length, k = busca ? boyaPrendida(this.t, m.o) : -1, fx = pa.fx;
    this.bot.forEach((b, i) => { b.g.visible = !m.b[i]; b.l.material.color.setRGB(.66, 1, .8).multiplyScalar(this.t * .37 % 1 < .06 ? 6 : .4); });
    this.camp.forEach((c) => { const g = c.golpe += dt; c.m.rotation.x = Math.sin(g * 9) * .7 * Math.exp(-g * 1.5) + Math.sin(this.t * .9) * .03; });
    this.boya.forEach((b, i) => { b.f = suave(b.f, k === i ? 1 : m.a ? .25 : 0, k === i ? 22 : 9, dt); b.mat.color.copy(b.c).multiplyScalar(.12 + b.f * 7); b.halo.material.opacity = b.f * .55; const f = i * 1.9; b.g.position.y = MAR + .1 + Math.sin(this.t * 1.1 + f) * .16; b.g.rotation.x = Math.sin(this.t * .9 + f) * .07; b.g.rotation.z = Math.cos(this.t * .77 + f) * .06; });
    if (m.a >= 1 && !this.salio) { this.salio = 1; this.alto = m.a === 1 ? -4 : .9; } this.viejo.visible = m.a === 1; if (this.salio && this.alto < .9) this.alto = Math.min(.9, this.alto + dt * 5.5); this.viejo.position.y = (this.alto ?? .9) + .02 * Math.sin(this.t * 2);
    if (m.a === 1 && fx && this.alto > -.2 && Math.random() < dt * 5) { const y = this.alto + Math.random() * 1.1; fx.rayo(new THREE.Vector3(ARPON.x, y, ARPON.z), new THREE.Vector3(ARPON.x + (Math.random() - .5) * .5, y + (Math.random() - .3) * .5, ARPON.z + (Math.random() - .5) * .5), 0x9fd4ff, false); }
    this.puesto.visible = m.a === 3 || m.a === 4; this.ascua.visible = m.a === 4 || (m.a === 3 && Math.sin(this.t * 31) > .2);
    const Q = PARARRAYOS;
    if (m.a === 3 || m.a === 4) { const f = m.a === 4 ? .5 : 1 + 3 * lim(1 - m.t / Q.dura); if (Math.random() < dt * f * 3 && fx) { const y = Q.y + .8 + Math.random() * 7.6, a = Math.random() * 6.28; fx.rayo(new THREE.Vector3(Q.x, y, Q.z), new THREE.Vector3(Q.x + Math.cos(a) * 1.1, y - .4 - Math.random(), Q.z + Math.sin(a) * 1.1), 0x7cc4ff, Math.random() < .4, 5); if (Math.random() < .3) pa.suenaEn?.('rayo', new THREE.Vector3(Q.x, Q.y + 1.5, Q.z), .35); } }
    this.b.cuelga(this.enBanco, m.m ? 'centella' : null); if (m.m) { this.enBanco.position.y = 1.36 + Math.sin(this.t * 1.6) * .03; if (fx && Math.random() < dt * 2.5) { const v = this.banco.localToWorld(new THREE.Vector3((Math.random() - .5) * .8, 1.45, .05)); fx.rayo(v, v.clone().add(new THREE.Vector3((Math.random() - .5) * .5, .3, (Math.random() - .5) * .3)), 0x7cc4ff, false, 4); } }
  }
}
let tex = null;
function brillo() { if (tex) return tex; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(.25, 'rgba(255,255,255,.35)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); return tex = new THREE.CanvasTexture(c); }
