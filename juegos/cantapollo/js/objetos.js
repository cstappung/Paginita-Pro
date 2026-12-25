/* ¡Canta, Pollo! — la utilería: todo lo que se le tira, se le pone o se le
   cae encima al pollo, y la ropa de los demás personajes. */
import * as THREE from "three";
import { Cuerpo, V, goma, bola } from "./cuerpo.js";
import { caja, cil, esf, en, grupo, lienzo } from "./escena.js";

const plano = (w, h, map, o = {}) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial(Object.assign({ map, transparent: true, roughness: .8, side: THREE.DoubleSide }, o)));
const toro = (r, t, mat, arco = 6.2832) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 12, 36, arco), mat); m.castShadow = true; return m; };
const tubo = (pts, r, mat, n = 40) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), n, r, 10), mat); m.castShadow = true; return m; };
const brillante = (color, o) => goma(color, Object.assign({ roughness: .25 }, o));
const ojo = (r = .06) => grupo(esf(r, brillante(0xffffff)), en(esf(r * .55, brillante(0x15121a)), 0, 0, r * .62));
export function texto(t, w, h, o = {}) {
  return plano(w, h, lienzo(o.px || 512, Math.round((o.px || 512) * h / w), (g, a, b) => {
    if (o.fondo) { g.fillStyle = o.fondo; g.fillRect(0, 0, a, b); }
    if (o.borde) { g.strokeStyle = o.borde; g.lineWidth = b * .06; g.strokeRect(b * .05, b * .05, a - b * .1, b - b * .1); }
    g.fillStyle = o.color || "#2b1d18"; g.textAlign = "center"; g.textBaseline = "middle";
    const l = t.split("\n"); let s = b / l.length * .74; g.font = `900 ${s}px 'Baloo 2',sans-serif`;
    const an = Math.max(...l.map(x => g.measureText(x).width)); if (an > a * .88) { s *= a * .88 / an; g.font = `900 ${s}px 'Baloo 2',sans-serif`; }
    l.forEach((x, i) => g.fillText(x, a / 2, b * (i + .54) / l.length));
  }), o.mat);
}

/* ---------- lo que pega ---------- */
export function pez() {
  const g = grupo(), a = brillante(0x7fa6bd), b = brillante(0xdfeaf0), c = goma(0x4f7d97);
  g.add(en(esf(1, a, .17, .26, .62), 0, 0, 0), en(esf(1, b, .155, .19, .56), 0, -.07, .02));
  const cola = grupo(en(esf(1, c, .035, .2, .13), 0, .13, -.12, .6, 0, 0), en(esf(1, c, .035, .2, .13), 0, -.13, -.12, -.6, 0, 0)); cola.position.z = -.6; g.add(cola); g.cola = cola;
  g.add(en(esf(1, c, .03, .16, .2), 0, .25, -.05, -.3, 0, 0), en(esf(1, c, .16, .02, .1), .16, -.1, .15, 0, 0, -.5), en(esf(1, c, .16, .02, .1), -.16, -.1, .15, 0, 0, .5));
  for (const s of [1, -1]) g.add(en(ojo(.085), s * .13, .07, .4, 0, s * 1.2, 0));
  g.add(en(toro(.07, .025, goma(0xf0a0a0)), 0, -.03, .61)); return g;   // el pez apunta a +z; se agarra de la cola
}
export function chancla(col = 0xff4f8b) {
  const g = grupo(), s = new THREE.Shape(); s.moveTo(-.13, -.42); s.bezierCurveTo(-.16, -.1, -.24, .15, -.2, .33); s.bezierCurveTo(-.14, .52, .16, .52, .2, .3); s.bezierCurveTo(.22, .1, .14, -.1, .14, -.42); s.bezierCurveTo(.12, -.55, -.12, -.55, -.13, -.42);
  const ex = (d, m) => { const e = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 3, curveSegments: 16 }); e.rotateX(-Math.PI / 2); const o = new THREE.Mesh(e, m); o.castShadow = true; return o; };
  g.add(ex(.06, goma(0xfff3df)), en(ex(.03, goma(col)), 0, .075, 0), tubo([[0, .11, -.3], [-.12, .24, -.12], [-.19, .1, .1]], .028, goma(0x2b2540)), tubo([[0, .11, -.3], [.12, .24, -.12], [.19, .1, .1]], .028, goma(0x2b2540)));
  const f = en(esf(.07, goma(0xffe14a)), 0, .2, -.27); g.add(f); for (let i = 0; i < 6; i++) g.add(en(esf(.05, goma(0xffffff)), Math.cos(i * 1.05) * .09, .2, -.27 + Math.sin(i * 1.05) * .09)); return g;
}
export function plumero() { const g = grupo(cil(.03, .03, .6, goma(0x6a3b22), 10)); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .06 + (i % 5) * .03; g.add(en(esf(1, goma([0xff6fae, 0xb86bff, 0xff9ccb][i % 3]), .05, .2, .05), Math.cos(a) * r, .42 + (i % 4) * .05, Math.sin(a) * r, Math.sin(a) * .8, 0, -Math.cos(a) * .8)); } return g; }
export function pastel(r = .42) {
  const g = grupo(cil(r, r * .86, .12, goma(0xd99a4e), 30), en(esf(1, goma(0xfffaf0), r * .92, .17, r * .92), 0, .08, 0));
  for (let i = 0; i < 9; i++) g.add(en(esf(.09, goma(0xffffff)), Math.cos(i * .7) * r * .82, .12, Math.sin(i * .7) * r * .82)); g.add(en(esf(.075, brillante(0xe3203a)), 0, .29, 0)); return g;
}
export function torta() { const g = grupo(); let y = 0; for (const [r, c] of [[1.2, 0xffc2dc], [.92, 0xfff3d6], [.64, 0xffa3c7], [.36, 0xfff3d6]]) { g.add(en(cil(r, r, .44, goma(c), 40), 0, y + .22, 0), en(toro(r, .07, goma(0xffffff)), 0, y + .44, 0, Math.PI / 2)); for (let i = 0; i < Math.round(r * 12); i++) g.add(en(esf(.055, brillante(0xe3203a)), Math.cos(i / (r * 12) * 6.28) * r, y + .5, Math.sin(i / (r * 12) * 6.28) * r)); y += .44; } const n = grupo(en(caja(.13, .3, .1, goma(0x1d1d28)), -.1, .15, 0), en(esf(.08, goma(0xf2c39b)), -.1, .36, 0), en(cil(.02, .15, .3, goma(0xffffff)), .1, .15, 0), en(esf(.08, goma(0xf2c39b)), .1, .36, 0)); n.position.y = y; g.add(n); return g; }
/* Un manchón de crema (o de palta, o de mayo) pegado a la goma. */
export function manchon(col = 0xfffaf0, r = .3, n = 9) { const g = grupo(), m = goma(col, { roughness: .35 }); g.add(esf(r * .62, m, 1.25, 1, .38)); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + Math.random() * .4, d = r * (.55 + Math.random() * .45); g.add(en(esf(r * (.16 + Math.random() * .2), m, 1, 1, .5), Math.cos(a) * d * 1.2, Math.sin(a) * d - (Math.sin(a) < 0 ? r * .15 : 0), -.02)); } return g; }
export function piano() {
  const g = grupo(), n = brillante(0x1c1a26, { roughness: .16 }), s = new THREE.Shape(); s.moveTo(-1.1, -.9); s.lineTo(1.1, -.9); s.lineTo(1.1, .1); s.bezierCurveTo(1.1, .8, .3, .5, .1, 1.2); s.bezierCurveTo(-.1, 1.7, -1.1, 1.6, -1.1, .9); s.closePath();
  const ex = (d, e = 0) => { const q = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .03 + e, bevelThickness: .03, bevelSegments: 3, curveSegments: 20 }); q.rotateX(-Math.PI / 2); const o = new THREE.Mesh(q, n); o.castShadow = true; return o; };
  g.add(ex(.36)); const tapa = grupo(ex(.04, .02)); tapa.children[0].position.x = 1.1; tapa.position.set(-1.1, .42, 0); tapa.rotation.z = .7; g.add(tapa); g.tapa = tapa;
  const t = grupo(caja(2.05, .08, .42, goma(0xf7f1e3), .02)); for (let i = 0; i < 14; i++) { t.add(en(caja(.006, .02, .4, goma(0x8a8494), .002), -.98 + i * .15, .05, 0)); if (![2, 6, 9, 13].includes(i)) t.add(en(caja(.075, .06, .24, n, .01), -.9 + i * .15, .07, -.08)); } en(t, 0, .3, 1.05); g.add(t); g.teclas = t;
  for (const [x, z] of [[-.9, .75], [.9, .75], [-.6, -1.2]]) g.add(en(cil(.09, .05, .9, n, 14), x, -.45, z)); return g;   // mira hacia +z: ahí se sienta el pianista
}
export function dientesPiano() { const g = grupo(); for (let i = 0; i < 7; i++) { g.add(en(caja(.045, .1, .03, goma(0xffffff, { roughness: .2 }), .01), (i - 3) * .05, 0, -.002 * (i - 3) * (i - 3))); if (i < 6 && i !== 2) g.add(en(caja(.022, .055, .034, goma(0x15121a), .006), (i - 2.5) * .05, .025, .006)); } return g; }
export function micro() {
  const g = grupo(), bl = goma(0xf6f3ea, { roughness: .35 }), ve = goma(0x23a566, { roughness: .35 }), vi = new THREE.MeshStandardMaterial({ color: 0x1c3245, roughness: .08, emissive: 0x16324a, emissiveIntensity: .7 }), ne = goma(0x20202a);
  g.add(en(caja(6.2, 1.5, 2.1, bl, .16), 0, 1.35, 0), en(caja(6.24, .95, 2.14, ve, .14), 0, .98, 0), en(caja(6.1, .2, 1.9, bl, .08), 0, 2.15, 0));
  for (const s of [1, -1]) { for (let i = 0; i < 6; i++) g.add(en(caja(.74, .62, .04, vi, .06), -2.2 + i * .92, 1.76, s * 1.06)); for (const x of [-2, 2]) g.add(en(cil(.42, .42, .3, ne, 26), x, .42, s * .95, Math.PI / 2), en(cil(.2, .2, .32, goma(0xb9bcc6), 18), x, .42, s * .95, Math.PI / 2)); }
  g.add(en(caja(.05, .95, 1.8, vi, .06), 3.1, 1.66, 0)); for (const s of [.7, -.7]) g.add(en(esf(.14, new THREE.MeshBasicMaterial({ color: 0xfff4bf })), 3.12, .78, s)); g.add(en(caja(.12, .24, 2.0, ne, .05), 3.12, .4, 0));
  const l = texto("518 · PA'L CENTRO", 1.7, .28, { color: "#ffd23f", fondo: "#14141c", mat: { transparent: false } }); en(l, 3.16, 2.2, 0, 0, Math.PI / 2, 0); g.add(l); const l2 = texto("NO FÍO, NO LLEVO, NO PARO", 2.6, .3, { color: "#ffffff" }); en(l2, -.2, .86, 1.09); g.add(l2);
  const ch = new Cuerpo({ tipo: "persona", ropa: "frac", col: ["#e9b083", "#6fb1e8"], esc: .62 }); ch.raiz.position.set(2.45, .75, .35); ch.raiz.rotation.y = Math.PI / 2; ch.cara("picaro"); ch.pose({ L: [.1, 1.3, 0, 0], R: [.1, 1.3, 0, 0] }); g.add(ch.raiz); g.chofer = ch;
  return g;   // avanza hacia +x
}
export function guater() {
  const g = grupo(), b = brillante(0xffffff, { roughness: .12 }), p = []; for (const [r, y] of [[.001, .1], [.3, .1], [.24, .22], [.3, .42], [.58, .62], [.66, .74], [.62, .79], [.5, .76], [.4, .6], [.001, .5]]) p.push(new THREE.Vector2(r, y));
  const t = new THREE.Mesh(new THREE.LatheGeometry(p, 40), b); t.castShadow = t.receiveShadow = true; t.scale.z = 1.15; g.add(t);
  const ag = new THREE.Mesh(new THREE.CircleGeometry(.52, 30), new THREE.MeshStandardMaterial({ color: 0x5cc7ff, roughness: .1, map: lienzo(128, 128, (c, w) => { c.fillStyle = "#8fdcff"; c.fillRect(0, 0, w, w); c.strokeStyle = "#fff"; c.lineWidth = 6; for (let q = 0; q < 3; q++) { c.beginPath(); for (let a = 0; a < 9; a += .2) c.lineTo(64 + Math.cos(a + q * 2.1) * a * 7, 64 + Math.sin(a + q * 2.1) * a * 7); c.stroke(); } }) })); ag.rotation.x = -Math.PI / 2; ag.position.y = .7; g.add(ag); g.agua = ag;
  g.add(en(toro(.57, .065, goma(0xe8b9a0)), 0, .82, 0, Math.PI / 2)); g.add(en(caja(1.05, .8, .36, b, .08), 0, 1.25, -.82), en(caja(1.12, .1, .42, b, .04), 0, 1.68, -.82));
  const cad = grupo(en(cil(.012, .012, 1.3, goma(0xb9bcc6), 6), 0, -.65, 0), en(esf(.08, goma(0xd9773a), 1, 1.6, 1), 0, -1.35, 0)); en(cad, .5, 2.9, -.7); g.add(cad); g.cadena = cad; return g;
}
export function canieria() { const g = grupo(), m = new THREE.MeshStandardMaterial({ color: 0x6fae7a, roughness: .35, metalness: .3 }); g.add(en(cil(.34, .34, 1.4, m, 28), 0, .5, 0), en(cil(.43, .43, .22, m, 28), 0, -.2, 0)); return g; }
export function olla() { const g = grupo(), m = new THREE.MeshStandardMaterial({ color: 0x9aa3b0, roughness: .3, metalness: .5 }); g.add(cil(.46, .4, .56, m, 32), en(toro(.46, .035, m), 0, .28, 0, Math.PI / 2), en(toro(.1, .03, m), .52, .1, 0), en(toro(.1, .03, m), -.52, .1, 0), en(cil(.43, .43, .02, goma(0x7b3a22), 30), 0, .23, 0)); for (let i = 0; i < 26; i++) g.add(en(esf(.05, goma(i % 3 ? 0xa04a2b : 0xe8d27a), 1.4, .8, .9), Math.cos(i * 2.4) * .08 * (i % 5), .25, Math.sin(i * 2.4) * .08 * (i % 5), 0, i)); return g; }
export function cuchara() { const m = goma(0xb98450); return grupo(cil(.02, .025, .6, m, 8), en(esf(.1, m, 1, .35, 1.3), 0, .34, 0, Math.PI / 2)); }
export function completo(n = 1) {
  const g = grupo(), pan = goma(0xe0a45a), cap = (r, l, m) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 22), m); c.castShadow = true; return c; };
  g.add(en(cap(.27, 1.25, pan), .2, 0, 0, Math.PI / 2), en(cap(.27, 1.25, pan), -.2, 0, 0, Math.PI / 2), en(cap(.3, 1.0, pan), 0, -.14, 0, Math.PI / 2)); g.vienesa = en(cap(.17, 1.75, brillante(0xc9452f)), 0, .2, 0, Math.PI / 2); g.add(g.vienesa);
  for (let i = 0; i < 13; i++) { const z = -.8 + i * .13; g.add(en(esf(.1, goma(0x9ccf4a), 1.5, .8, 1), .08 * (i % 2 ? 1 : -1), .33, z), en(caja(.09, .08, .09, goma(0xe33b2e), .02), .2 * (i % 2 ? -1 : 1), .33, z + .04, i, i, 0)); }
  g.add(tubo([...Array(12)].map((_, i) => [(i % 2 ? .12 : -.12), .43, -.85 + i * .155]), .045, goma(0xfffbe8), 90)); if (n !== 1) g.scale.setScalar(n); return g;
}
export function volador() { const g = grupo(cil(.17, .17, .85, goma(0xe3263a), 22)); for (const y of [-.25, 0, .25]) g.add(en(cil(.175, .175, .08, goma(0xffd23f), 22), 0, y, 0)); g.add(en(cil(.001, .2, .32, goma(0x3c7be0), 22), 0, .58, 0), en(cil(.02, .02, 1.7, goma(0xb98450), 8), .19, -.5, 0), tubo([[0, -.42, 0], [.05, -.55, .02], [-.03, -.66, 0], [.03, -.76, .03]], .014, goma(0xf4ead0))); return g; }
export function casete() { const g = grupo(caja(.52, .34, .08, goma(0x2b2836), .03), en(caja(.44, .15, .02, goma(0xffd23f), .01), 0, .06, .045)); for (const s of [-.11, .11]) g.add(en(toro(.045, .015, goma(0xffffff)), s, -.03, .05)); return g; }
export function huevo(r = .3) { const g = grupo(), m = goma(0xfff6e6, { roughness: .4 }), h = arriba => { const e = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 14, 0, 6.2832, arriba ? 0 : Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xfff6e6, roughness: .4, side: THREE.DoubleSide })); e.scale.y = arriba ? 1.42 : 1.05; e.castShadow = true; return e; }; g.tapa = grupo(h(true)); g.add(h(false), g.tapa); g.m = m; return g; }
export function papelito(t, col) { return texto(t, .8, .5, { fondo: "#fffbea", borde: col || "#2b1d18", color: col || "#2b1d18", px: 320, mat: { transparent: false } }); }
export function manoGigante() {
  const g = grupo(), m = goma(0xffc9a3), man = goma(0xffffff), c = (a, b, r) => { const v = V(...b).sub(V(...a)), k = new THREE.Mesh(new THREE.CapsuleGeometry(r, v.length(), 8, 20), m); k.position.copy(V(...a)).addScaledVector(v, .5); k.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize()); k.castShadow = true; return k; };
  g.add(esf(.62, m, 1, .95, .8)); for (const [x, y] of [[-.38, -.2], [-.12, -.28], [.14, -.26]]) g.add(c([x, y, .2], [x, y - .32, .42], .17), c([x, y - .34, .4], [x, y - .1, .62], .16));
  const d = grupo(c([0, 0, 0], [0, -.42, .3], .17), c([0, -.44, .32], [0, -.2, .78], .15)); d.position.set(.42, -.18, .1); g.add(d); g.dedo = d; g.add(c([.5, .1, .2], [.36, -.32, .66], .17));
  g.add(en(cil(.52, .6, 1.0, man, 30), 0, 1.1, -.05), en(toro(.56, .1, goma(0xffd977)), 0, .66, -.03, Math.PI / 2), en(cil(.62, .8, 4, man, 30), 0, 3.4, -.05)); return g;
}
export function patito(r = .2) { const a = goma(0xffd23f); return grupo(esf(r, a, 1.15, .8, 1.35), en(esf(r * .62, a), 0, r * .95, r * .55), en(esf(r * .28, goma(0xff8a1f), 1.1, .5, 1.2), 0, r * .9, r * 1.2), en(esf(r * .1, goma(0x15121a)), r * .28, r * 1.12, r * 1.05), en(esf(r * .1, goma(0x15121a)), -r * .28, r * 1.12, r * 1.05), en(esf(r * .35, a, .8, .6, 1.1), 0, r * .25, -r * 1.3)); }
export function flotador() { const g = grupo(en(toro(.62, .2, goma(0xffd23f)), 0, 0, 0, Math.PI / 2)), p = patito(.26); p.children.slice(1, 5).forEach(o => { g.add(o); o.position.z += .55; o.position.y += .12; }); return g; }
export function pollito() { const a = goma(0xffe14a), g = grupo(esf(.1, a), en(esf(.075, a), 0, .12, .03), en(esf(.03, goma(0xff8a1f), .8, .6, 1.4), 0, .11, .11)); for (const s of [1, -1]) g.add(en(esf(.014, goma(0x15121a)), s * .035, .14, .09), en(esf(.05, a, .4, .7, 1), s * .09, .01, -.01)); return g; }
export function megafono() { const m = goma(0xf4f0e6), r = goma(0xe3263a); return grupo(en(cil(.3, .09, .5, m, 26, true), 0, 0, .25, Math.PI / 2), en(toro(.3, .03, r), 0, 0, .5), en(cil(.09, .1, .2, r, 20), 0, 0, -.08, Math.PI / 2), en(caja(.06, .2, .08, r, .02), 0, -.15, .05)); }
export function microfono() { return grupo(cil(.045, .035, .34, goma(0x2b2836), 16), en(esf(.085, new THREE.MeshStandardMaterial({ color: 0xc9ced8, roughness: .3, metalness: .6 })), 0, .22, 0)); }
export function bolaDisco() { return grupo(new THREE.Mesh(new THREE.IcosahedronGeometry(.42, 3), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .12, metalness: .75, flatShading: true, emissive: 0x7a5cff, emissiveIntensity: .35 })), en(cil(.012, .012, 2.4, goma(0x222230), 6), 0, 1.6, 0)); }
export function jaula() { const g = grupo(), m = new THREE.MeshStandardMaterial({ color: 0x4a5160, roughness: .4, metalness: .5 }); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; g.add(en(cil(.035, .035, 2.7, m, 10), Math.cos(a) * .98, 1.35, Math.sin(a) * .98)); } for (const y of [.05, 1.5, 2.7]) g.add(en(toro(.98, .05, m), 0, y, 0, Math.PI / 2)); g.add(en(new THREE.Mesh(new THREE.ConeGeometry(1.05, .5, 32), m), 0, 2.95, 0), en(toro(.12, .03, m), 0, 3.28, 0)); return g; }
export function lentes(ancho = .37, r = .14) { const n = goma(0x121018, { roughness: .12 }), g = grupo(); for (const s of [1, -1]) g.add(en(caja(r * 2.1, r * 1.6, .05, n, .04), s * ancho / 2, 0, 0, 0, s * .16, s * -.06)); g.add(en(caja(ancho, .035, .04, n, .01), 0, r * .45, 0)); return g; }
export function aureola() { const m = toro(.32, .035, new THREE.MeshBasicMaterial({ color: 0xffe98a })); m.rotation.x = Math.PI / 2 - .15; return grupo(m); }
export function balde() { const m = new THREE.MeshStandardMaterial({ color: 0x9aa3b0, roughness: .3, metalness: .5, side: THREE.DoubleSide }); return grupo(cil(.36, .48, .72, m, 30, true), en(cil(.36, .36, .02, m, 30), 0, .36, 0), en(toro(.48, .025, m), 0, -.36, 0, Math.PI / 2)); }
export function maletin() { const m = goma(0x6a3b22); return grupo(caja(.62, .42, .16, m, .05), en(toro(.1, .022, goma(0x3f2114), Math.PI), 0, .21, 0), en(caja(.08, .06, .03, goma(0xe8b53a), .01), -.17, .08, .09), en(caja(.08, .06, .03, goma(0xe8b53a), .01), .17, .08, .09)); }
export function curita(w = .26) { const g = grupo(caja(w, w * .34, .02, goma(0xf0b98a), .02), en(caja(w * .3, w * .3, .02, goma(0xfbe3cc), .01), 0, 0, .008)); return g; }
export function chichon(r = .13) { return grupo(esf(r, goma(0xff7d6b, { roughness: .35 }), 1, 1.25, 1), en(curita(r * 1.7), 0, r * .5, r * .82, -.35, 0, .5), en(curita(r * 1.7), 0, r * .5, r * .84, -.35, 0, -.9)); }
export function beso(r = .2) { return plano(r, r, lienzo(128, 128, (g, w) => { g.fillStyle = "#e3164f"; g.translate(64, 66); g.beginPath(); g.moveTo(-54, -2); g.bezierCurveTo(-34, -30, -16, -40, 0, -24); g.bezierCurveTo(16, -40, 34, -30, 54, -2); g.bezierCurveTo(30, -10, 14, -6, 0, -6); g.bezierCurveTo(-14, -6, -30, -10, -54, -2); g.fill(); g.beginPath(); g.moveTo(-54, 2); g.bezierCurveTo(-20, 4, 20, 4, 54, 2); g.bezierCurveTo(34, 44, -34, 44, -54, 2); g.fill(); g.globalCompositeOperation = "destination-out"; g.lineWidth = 2.5; for (let i = -44; i < 48; i += 9) { g.beginPath(); g.moveTo(i, -40); g.lineTo(i * .9, 44); g.stroke(); } }), { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }); }
export function estampilla(tipo) {
  return plano(tipo === "pelado" ? .78 : .7, tipo === "pelado" ? .78 : .7, lienzo(256, 256, (g, w) => {
    if (tipo === "pelado") { g.fillStyle = "#ffb7a6"; g.beginPath(); for (let a = 0; a < 6.4; a += .16) { const r = 112 - (Math.round(a / .16) % 2) * 14; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r * .86); } g.fill(); g.fillStyle = "#e3263a"; g.translate(128, 122); g.beginPath(); g.moveTo(0, 56); g.bezierCurveTo(-92, -8, -46, -72, 0, -28); g.bezierCurveTo(46, -72, 92, -8, 0, 56); g.fill(); g.rotate(-.12); g.fillStyle = "#ffe9a8"; g.fillRect(-74, -16, 148, 36); g.fillStyle = "#3a1a14"; g.font = "900 30px 'Baloo 2',sans-serif"; g.textAlign = "center"; g.fillText("MAMÁ", 0, 13); }
    if (tipo === "rueda") { g.strokeStyle = "rgba(25,22,30,.85)"; g.lineWidth = 15; for (let y = 10; y < 256; y += 30) { g.beginPath(); g.moveTo(70, y); g.lineTo(128, y + 20); g.lineTo(186, y); g.stroke(); } }
  }), { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
}
export function luna() { const g = grupo(esf(2.6, goma(0xe9e4d2, { roughness: 1 }))); for (let i = 0; i < 16; i++) { const v = V(Math.sin(i * 7.1), Math.cos(i * 3.3), .4 + Math.abs(Math.sin(i * 1.9))).normalize(), c = esf(.3 + (i % 3) * .16, goma(0xcfc8b2, { roughness: 1 }), 1, 1, .12); c.position.copy(v).multiplyScalar(2.56); c.lookAt(v.multiplyScalar(9)); g.add(c); } const asta = grupo(en(cil(.02, .02, 1, goma(0xffffff), 8), 0, .5, 0)); asta.add(en(plano(.62, .4, lienzo(150, 100, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 150, 50); c.fillStyle = "#d52b1e"; c.fillRect(0, 50, 150, 50); c.fillStyle = "#0039a6"; c.fillRect(0, 0, 50, 50); c.fillStyle = "#fff"; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 7 : 17; c.lineTo(25 + Math.cos(a) * r, 25 + Math.sin(a) * r); } c.fill(); })), .33, .82, 0)); asta.position.set(-.5, 2.5, .6); asta.rotation.z = .15; g.add(asta); return g; }
export function hoyo(forma = "pollo") {
  /* Un agujero en la pared: el hueco con luz de noche y el borde de ladrillos. */
  const g = grupo(), P = forma === "pollo" ? [[0, 1.05], [.3, 1.0], [.5, .7], [.52, .3], [1.05, .42], [1.3, .15], [1.0, -.08], [.62, -.1], [.66, -.6], [.42, -.95], [.5, -1.35], [.12, -1.4], [0, -1.02]] : [[0, 1.45], [.7, 1.4], [1.2, 1.25], [1.32, .4], [1.25, -.5], [1.32, -1.4], [0, -1.4]];
  const pts = [...P, ...P.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y], i) => [x + Math.sin(i * 9) * .05, y + Math.cos(i * 5) * .05]);
  const s = new THREE.Shape(); pts.forEach((p, i) => s[i ? "lineTo" : "moveTo"](...p)); s.closePath();
  g.add(new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: 0x241f45 })));
  const L = [goma(0xb5573d), goma(0xc96b4b), goma(0x96432f)]; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / .26)); for (let k = 0; k < n; k++) { const t = (k + .5) / n; g.add(en(caja(.26, .14, .16, L[(i + k) % 3], .025), p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, .05, 0, 0, Math.sin(i * 3 + k) * .4)); } });
  return g;
}

/* ---------- personajes ---------- */
export function sombrero(i, color) {
  const g = grupo();
  if (i % 4 === 0) { const f = goma(0x5b4332), p = [[.001, .3], [.17, .31], [.26, .27], [.3, .05], [.31, 0], [.47, .03], [.49, .06], [.46, .08], [.3, .04]].map(q => new THREE.Vector2(...q)); const l = new THREE.Mesh(new THREE.LatheGeometry(p, 36), new THREE.MeshStandardMaterial({ color: 0x6b4e38, roughness: .8, side: THREE.DoubleSide })); l.castShadow = true; l.scale.set(1.02, 1.15, 1.04); g.add(l, en(cil(.345, .355, .08, goma(color)), 0, .08, 0)); g.f = f; }
  if (i % 4 === 1) { const m = goma(0x2f3f6b); g.add(en(esf(.44, m, 1.1, .5, 1.12), 0, .06, -.02, 0, 0, .1), en(cil(.4, .42, .1, goma(0x22304f), 32), 0, 0, 0), en(esf(.05, goma(0xffd23f)), .02, .27, 0)); const v = en(esf(.32, goma(0x15121a, { roughness: .2 }), 1, .1, .7), 0, -.03, .34, .18, 0, 0); g.add(v); }
  if (i % 4 === 2) { g.add(en(esf(.45, goma(0xe3563a), 1, .82, 1.03), 0, -.02, 0), en(toro(.43, .075, goma(0xfff3df)), 0, -.03, 0, Math.PI / 2), en(esf(.13, goma(0xfff3df)), 0, .42, 0)); }
  if (i % 4 === 3) { g.add(en(cil(.33, .36, .5, goma(0x26222f), 32), 0, .22, 0), en(cil(.56, .56, .05, goma(0x26222f), 36), 0, 0, 0), en(cil(.365, .37, .09, goma(color), 32), 0, .07, 0)); }
  return g;
}
export function bigote(i) {
  const m = goma([0x3a2318, 0x15121a, 0xd9772e, 0xe8e2d6][i % 4], { roughness: .9 }), g = grupo();
  if (i % 4 === 1) { g.add(lentes(.34, .13)); g.children[0].position.y = .2; return g; }
  for (const s of [1, -1]) { g.add(en(esf(.1, m, 1.25, .62, .6), s * .08, 0, 0, 0, 0, s * -.25), en(esf(.065, m, 1.5, .55, .6), s * .2, i % 4 === 2 ? -.06 : .0, -.02, 0, 0, s * (i % 4 === 2 ? -.8 : .45))); if (i % 4 === 0) g.add(en(esf(.035, m, 1.4, .7, .7), s * .29, .05, -.03, 0, 0, s * .9)); } return g;
}
export function detective(color, i) {
  const c = new Cuerpo({ tipo: "persona", ropa: "abrigo", col: [color, ["#d6b27c", "#8c9bb3", "#a9b87c", "#c7a0a8"][i % 4], ["#d8232f", "#ffd23f", "#2f6fe0", "#7a2fd0"][i % 4]], ceja: [0x3a2318, 0x15121a, 0xd9772e, 0xe8e2d6][i % 4] });
  c.gorro = c.pega(sombrero(i, color), "cabeza", 0, 2.17, -.02); c.gorro.rotation.x = -.06; c.bigote = c.pega(bigote(i), "cabeza", 0, 1.77, i % 4 === 1 ? .46 : .43); return c;
}
export function pollo() { return new Cuerpo({ tipo: "pollo", ropa: "pollo", col: ["#ffcf2e", "#ff8a1f"], ceja: 0x6b3a12 }); }
export function mama() {
  const c = new Cuerpo({ tipo: "persona", ropa: "bata", col: ["#f0b48c", "#ff8fb0", "#38b6a8"], esc: 1.12, ceja: 0x3a2318 }), pelo = goma(0x4a2a1e, { roughness: .9 }), ru = goma(0xff6fae);
  c.pega(esf(.45, pelo, 1.02, .72, 1), "cabeza", 0, 2.1, -.07); for (const [x, y, z] of [[0, 2.38, .2], [.22, 2.34, .1], [-.22, 2.34, .1], [0, 2.46, -.08], [.26, 2.36, -.16], [-.26, 2.36, -.16], [.4, 2.14, -.05], [-.4, 2.14, -.05]]) { const r = grupo(en(cil(.085, .085, .24, ru, 16), 0, 0, 0, 0, 0, Math.PI / 2), en(cil(.06, .06, .26, pelo, 12), 0, 0, 0, 0, 0, Math.PI / 2)); c.pega(r, "cabeza", x, y, z); } return c;
}
export function tia() {
  const c = new Cuerpo({ tipo: "persona", ropa: "leopardo", col: ["#f3bd97", "#e8b060", "#d8234f"], esc: 1.14, ceja: 0x7a2f16 }), pelo = goma(0xc4502a, { roughness: .9 });
  for (const [x, y, z, r] of [[0, 2.3, -.05, .42], [.3, 2.2, -.05, .28], [-.3, 2.2, -.05, .28], [.38, 1.98, -.1, .22], [-.38, 1.98, -.1, .22], [0, 2.52, -.02, .27], [0, 2.1, -.3, .36], [.15, 2.42, .16, .18], [-.12, 2.4, .18, .18]]) c.pega(esf(r, pelo), "cabeza", x, y, z);
  for (const s of [1, -1]) { c.pega(en(toro(.15, .02, goma(0x2f8fd8)), 0, 0, 0), "cabeza", s * .17, 1.93, .5); c.pega(esf(.06, brillante(0xffd23f)), "cabeza", s * .42, 1.72, .06); c.pega(esf(.08, goma(0xff8f8f), 1, .8, .4), "cabeza", s * .28, 1.77, .35); } c.pega(esf(.1, goma(0xe3164f), 1.35, .55, .5), "cabeza", 0, 1.69, .43); for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3; c.pega(esf(.055, brillante(0xffffff)), "torso", Math.sin(a) * .36, 1.42 - Math.cos(a) * .08, Math.cos(a) * .36); } return c;
}
export function paloma() {
  const c = new Cuerpo({ tipo: "pollo", ropa: "paloma", col: ["#a9b3c4", "#ff7a8a"], esc: .6, ceja: 0x3b4252, pico: 0x4a4f5e, cresta: 0xa9b3c4 }); c.colgantes.forEach(q => { q.p.visible = false; }); c.papada.forEach(q => { q.visible = false; });
  c.pega(lentes(.4, .15), "cabeza", 0, 2.06, .56); c.pega(maletin(), "manoR", -1.2, 1.0, .05); return c;
}
export function pianista() { const c = new Cuerpo({ tipo: "persona", ropa: "frac", col: ["#f2c39b", "#1d1b28"], esc: .72, ceja: 0xe8e2d6 }), p = goma(0xe8e2d6, { roughness: .95 }); for (const [x, y, z, r] of [[.33, 2.1, -.08, .24], [-.33, 2.1, -.08, .24], [0, 2.16, -.24, .32], [.42, 1.92, -.1, .18], [-.42, 1.92, -.1, .18]]) c.pega(esf(r, p), "cabeza", x, y, z); return c; }
export function alma() { const c = pollo(); c.malla.material = c.mat; c.raiz.traverse(o => { if (!o.isMesh || !o.material) return; o.castShadow = false; o.material = o.material.clone ? o.material : o.material; o.material.transparent = true; o.material.opacity = .55; o.material.depthWrite = o !== c.malla ? false : true; }); c.mat.userData.u.A.value.set("#dff3ff"); c.pega(aureola(), "cabeza", 0, 2.72, 0); for (const s of [1, -1]) c.pega(en(esf(.4, goma(0xffffff, { transparent: true, opacity: .75 }), .35, 1.1, .22), 0, 0, 0, 0, 0, s * -.7), "torso", s * .62, 1.55, -.35); return c; }
