/* Mundos Partidos: El Crupier y El Payaso. Malla propia, dibujo de animé
   (dos tonos, contorno) y huesos planos: cada hueso recibe su matriz final
   directa, sin jerarquía, así un brazo se puede estirar sin deformar la mano. */
import * as THREE from "three";
import { Taller, mezcla2 } from "./mallas.js";
import { poseDe, IX, N } from "./poses.js";
import { texturaCartas, carta } from "./dibujos.js";

const H = ["cadera", "torso", "pecho", "cuello", "cabeza", "brazoI", "anteI", "manoI", "dedosI", "brazoD", "anteD", "manoD", "dedosD", "musloI", "canillaI", "pieI", "musloD", "canillaD", "pieD"];
const h = Object.fromEntries(H.map((k, i) => [k, i]));
const rad = Math.PI / 180, TAU = Math.PI * 2;

/* ---------- medidas ---------- */
const MED = {
  crupier: { cadera: .9, torso: 1.02, pecho: 1.24, cuello: 1.47, cabeza: 1.55, hx: .245, hy: 1.4, bz: .29, an: .27, mx: .1, my: .88, mu: .41, ca: .4, suela: .07 },
  payaso: { cadera: 1.08, torso: 1.22, pecho: 1.48, cuello: 1.7, cabeza: 1.84, hx: .2, hy: 1.62, bz: .44, an: .42, mx: .1, my: 1.06, mu: .5, ca: .48, suela: .08 }
};
function reposo(m) {
  const r = {}; r.cadera = [0, m.cadera, 0]; r.torso = [0, m.torso, 0]; r.pecho = [0, m.pecho, 0]; r.cuello = [0, m.cuello, 0]; r.cabeza = [0, m.cabeza, 0];
  for (const [l, s] of [["I", 1], ["D", -1]]) {
    r["brazo" + l] = [s * m.hx, m.hy, 0]; r["ante" + l] = [s * m.hx, m.hy - m.bz, 0]; r["mano" + l] = [s * m.hx, m.hy - m.bz - m.an, 0]; r["dedos" + l] = [s * m.hx, m.hy - m.bz - m.an - .1, 0];
    r["muslo" + l] = [s * m.mx, m.my, 0]; r["canilla" + l] = [s * m.mx, m.my - m.mu, 0]; r["pie" + l] = [s * m.mx, m.my - m.mu - m.ca, 0];
  } return r;
}
const limbo = (arriba, abajo, y, an = .07) => p => mezcla2(p.y, y + an, y - an, arriba, abajo);

function mallaCrupier(m) {
  const t = new Taller(), R = reposo(m);
  const saco = "#8e1230", saco2 = "#5c0a22", negro = "#1b1830", piel = "#ffc894", piel2 = "#f0ae78", blanco = "#fffaf0", oro = "#ffc93c", pelo = "#2a1a22";
  const pt = p => p.y > m.torso + .06 ? mezcla2(p.y, m.pecho + .06, m.pecho - .1, h.pecho, h.torso) : mezcla2(p.y, m.torso + .06, m.torso - .12, h.torso, h.cadera);
  const tr = [{ y: 1.495, rx: .075, rz: .075 }, { y: 1.47, rx: .14, rz: .095 }, { y: 1.42, rx: .245, rz: .125 }, { y: 1.33, rx: .262, rz: .148 }, { y: 1.2, rx: .235, rz: .15 }, { y: 1.06, rx: .195, rz: .132 }, { y: .94, rx: .205, rz: .14 }, { y: .82, rx: .235, rz: .16 }, { y: .74, rx: .25, rz: .172 }].map(a => ({ p: [0, a.y, 0], rx: a.rx, rz: a.rz }));
  let S; t.tubo(tr, { color: saco, pesos: pt, ropa: 1, nu: 24, fn: f => S = f });
  t.tubo([{ p: [0, .76, 0], rx: .24, rz: .162 }, { p: [0, .8, 0], rx: .1, rz: .07 }], { color: "#3a0616", hueso: h.cadera, nu: 24, nv: 2, ropa: 1, voltea: true });
  const Q = new THREE.Vector3();
  const parche = (c, d, op) => t.superficie((u, v, P) => { const w = c(u, v); S(w[0], w[1], P); S(w[0], w[1], Q); const k = 1 + d; P.x *= k; P.z = P.z * k + d * .35; }, Object.assign({ u0: -1, u1: 1, nu: 8, nv: 6, pesos: pt, voltea: true }, op));
  parche((u, v) => [u * .6 * (1 - v) + .0 * v, .055 + v * .37], .018, { color: blanco });                       // camisa
  for (const s of [-1, 1]) parche((u, v) => { const b = .62 * (1 - v) * s, an = (.42 * Math.sin(Math.min(1, v * 1.25 + .12) * Math.PI) + .03) * s; return [b + an * (u * .5 + .5), .06 + v * .38]; }, .034, { color: saco2, ropa: 1, voltea: s > 0 });   // solapas
  for (const y of [.47, .57, .67, .77]) { S(0, y, Q); t.elipsoide([0, Q.y, Q.z * 1.03], [.021, .021, .014], { color: oro, pesos: () => pt(Q), nu: 8, nv: 6, brillo: 1 }); const q = Q.clone(); t.w.length && pt(q); }
  parche((u, v) => [.62 + u * .17, .3 + v * .05], .04, { color: oro, brillo: 1, nu: 4, nv: 2 });              // placa
  for (const s of [-1, 1]) parche((u, v) => [s * .85 + u * .32, .74 + v * .018 + u * s * .008], .03, { color: saco2, ropa: 1, nu: 5, nv: 1 });
  // corbatín
  for (const s of [-1, 1]) t.tubo([{ p: [s * .078, 1.492, .128], rx: .004, rz: .02 }, { p: [s * .078, 1.478, .128], rx: .012, rz: .022 }, { p: [s * .078, 1.45, .13], rx: .03, rz: .024 }, { p: [s * .078, 1.42, .135], rx: .012, rz: .022 }, { p: [s * .078, 1.405, .135], rx: .004, rz: .02 }], { color: "#15131f", hueso: h.pecho, nu: 8 });
  for (const s of [-1, 1]) t.superficie((u, v, P) => { const k = v; P.set(s * (.015 + k * .075), 1.447 + (u) * (.014 + k * .032), .14 + .012 * (1 - u * u)); }, { u0: -1, u1: 1, nu: 4, nv: 3, color: "#15131f", hueso: h.pecho, voltea: s > 0 });
  t.elipsoide([0, 1.447, .15], [.02, .022, .016], { color: "#2b2740", hueso: h.pecho, nu: 8, nv: 6 });
  t.tubo([{ p: [0, 1.6, 0], rx: .068 }, { p: [0, 1.44, 0], rx: .07 }], { color: piel2, hueso: h.cuello, nv: 3 });
  // piernas
  for (const [l, s] of [["I", 1], ["D", -1]]) {
    const x = s * m.mx, k = m.my - m.mu, a = k - m.ca;
    t.tubo([{ p: [x, m.my + .07, 0], rx: .03, rz: .04 }, { p: [x, m.my + .05, 0], rx: .09, rz: .1 }, { p: [x, m.my - .05, 0], rx: .108, rz: .118 }, { p: [x, m.my - .24, 0], rx: .094, rz: .104 }, { p: [x, k, 0], rx: .08, rz: .088 }, { p: [x, k - .2, 0], rx: .078, rz: .086 }, { p: [x, a + .02, 0], rx: .084, rz: .094 }, { p: [x, a - .01, 0], rx: .06, rz: .07 }], { color: negro, pesos: limbo(h["muslo" + l], h["canilla" + l], k, .07), ropa: 1, nv: 20 });
    t.caja([x, a - .005, .06], [.066, .062, .15], { color: "#120f1d", hueso: h["pie" + l], filo: .6, brillo: 1 });
  }
  // brazos
  for (const [l, s] of [["I", 1], ["D", -1]]) {
    const x = s * m.hx, k = m.hy - m.bz, a = k - m.an;
    t.tubo([{ p: [x, m.hy + .092, 0], rx: .012 }, { p: [x, m.hy + .078, 0], rx: .055 }, { p: [x, m.hy + .03, 0], rx: .088 }, { p: [x, m.hy - .06, 0], rx: .086 }, { p: [x, k, 0], rx: .072 }, { p: [x, k - .13, 0], rx: .074 }, { p: [x, a + .03, 0], rx: .07 }, { p: [x, a + .02, 0], rx: .04 }], { color: saco, pesos: limbo(h["brazo" + l], h["ante" + l], k, .06), ropa: 1, nv: 20, nu: 14 });
    t.tubo([{ p: [x, a + .05, 0], rx: .06 }, { p: [x, a + .045, 0], rx: .078 }, { p: [x, a + .005, 0], rx: .076 }, { p: [x, a, 0], rx: .05 }], { color: blanco, hueso: h["ante" + l], nv: 6, nu: 14 });
    mano(t, x, a, s, h["mano" + l], h["dedos" + l], piel, piel2, 1);
  }
  // cabeza
  const c = [0, 1.7, .012], r = [.168, .2, .176];
  t.elipsoide(c, r, { color: piel, hueso: h.cabeza, nu: 24, nv: 16 });
  for (const s of [-1, 1]) { t.elipsoide([s * .168, 1.685, -.005], [.032, .048, .024], { color: piel2, hueso: h.cabeza, nu: 10, nv: 8 }); }
  t.elipsoide([0, 1.665, .192], [.02, .024, .026], { color: piel2, hueso: h.cabeza, nu: 10, nv: 8 });
  t.superficie((u, v, P) => { const d = Math.cos(u), fin = (1.62 - d * .68 - Math.max(0, d) * .05) / Math.PI, q = v * fin * Math.PI, s = Math.sin(q), k = 1.065; P.set(r[0] * k * s * Math.sin(u), c[1] + .006 + r[1] * k * Math.cos(q), c[2] - .008 + r[2] * k * s * Math.cos(u)); }, { nu: 28, nv: 10, color: pelo, hueso: h.cabeza, voltea: true, brillo: .6 });
  // visera: banda y ala
  t.superficie((u, v, P) => { P.set((r[0] + .016) * Math.sin(u), 1.806 - v * .034 - Math.cos(u) * -.006, c[2] + (r[2] + .014) * Math.cos(u)); }, { nu: 28, nv: 2, color: "#0c7a4d", hueso: h.cabeza, voltea: true });
  t.superficie((u, v, P) => { const a = u, e = .012 + v * .085 * Math.pow(Math.max(0, Math.cos(a)), .7); P.set((r[0] + e) * Math.sin(a), 1.792 - v * v * .012 + Math.cos(a) * .006, c[2] + (r[2] + e) * Math.cos(a)); }, { u0: -1.35, u1: 1.35, nu: 20, nv: 4, color: "#25d189", hueso: h.cabeza, voltea: true, brillo: 1 });
  t.superficie((u, v, P) => { const a = u, e = .012 + v * .085 * Math.pow(Math.max(0, Math.cos(a)), .7); P.set((r[0] + e) * Math.sin(a), 1.786 - v * v * .012 + Math.cos(a) * .006, c[2] + (r[2] + e) * Math.cos(a)); }, { u0: -1.35, u1: 1.35, nu: 20, nv: 4, color: "#0c7a4d", hueso: h.cabeza });
  return { g: t.geometria(), cara: { c, r: r.map(x => x * 1.012), lx: 1.02, v0: .33, v1: .84 } };
}
function mano(t, x, a, s, M, D, c1, c2, e) {      // puño que se abre: los dedos giran con su hueso
  t.elipsoide([x, a - .05, .006], [.052 * e, .062 * e, .056 * e], { color: c1, hueso: M, nu: 12, nv: 8 });
  for (let i = 0; i < 4; i++) { const z = -.036 + i * .025; t.tubo([{ p: [x, a - .075, z], rx: .008 }, { p: [x, a - .085, z], rx: .017 }, { p: [x, a - .12, z], rx: .0165 }, { p: [x, a - .15 - (i % 3 ? .01 : 0), z], rx: .014 }, { p: [x, a - .163 - (i % 3 ? .01 : 0), z], rx: .003 }], { color: c1, hueso: D, nu: 7, nv: 8 }); }
  t.tubo([{ p: [x - s * .01, a - .02, .05], rx: .008 }, { p: [x - s * .012, a - .03, .056], rx: .019 }, { p: [x - s * .016, a - .07, .07], rx: .017 }, { p: [x - s * .02, a - .1, .072], rx: .004 }], { color: c2, hueso: M, nu: 7, nv: 6 });
}

function mallaPayaso(m) {
  const t = new Taller(), crema = "#fff0cf", azul = "#12a8b8", rojo = "#e8193c", hueso = "#e9e2d8", hueso2 = "#b9b0b4", oro = "#ffcf2e", naranja = "#ff9d1f";
  const pt = p => p.y > m.torso + .07 ? mezcla2(p.y, m.pecho + .08, m.pecho - .12, h.pecho, h.torso) : mezcla2(p.y, m.torso + .07, m.torso - .13, h.torso, h.cadera);
  const tr = [[1.72, .05, .05], [1.69, .1, .08], [1.64, .2, .11], [1.54, .212, .128], [1.4, .175, .12], [1.25, .145, .11], [1.14, .165, .122], [1.03, .19, .135], [.96, .17, .12], [.93, .05, .04]].map(a => ({ p: [0, a[0], 0], rx: a[1], rz: a[2] }));
  let S;
  for (const s of [0, 1]) t.tubo(tr, { color: s ? azul : rojo, otro: crema, raya: u => u / TAU * 20 + .25, pesos: pt, ropa: 1, nu: 14, nv: 26, u0: s ? 0 : Math.PI, u1: s ? Math.PI : TAU, fn: f => S = f });
  const Q = new THREE.Vector3();
  for (const v of [.27, .44, .6]) { S(0, v, Q); const q = Q.clone(); t.superficie((u, w, P) => { const th = w * Math.PI, o = 1 + .16 * Math.sin(u * 5) * Math.sin(th * 4); P.set(q.x + .038 * o * Math.sin(th) * Math.sin(u), q.y + .038 * o * Math.cos(th), q.z + .012 + .032 * o * Math.sin(th) * Math.cos(u)); }, { nu: 14, nv: 8, color: oro, pesos: () => pt(q), voltea: true }); }
  // gorguera de dos capas
  for (const [y, r, d] of [[1.715, .245, .05], [1.745, .19, .035]]) for (const c of [0, 1]) t.superficie((u, v, P) => { const q = .05 + v * (r - .05), o = Math.sin(u * 11 + d * 90) * d * v; P.set(q * Math.sin(u), y - v * v * .05 + o - c * .012, q * .82 * Math.cos(u)); }, { nu: 66, nv: 3, color: c ? hueso2 : "#fffaf0", hueso: h.pecho, voltea: !c });
  t.tubo([{ p: [0, 1.9, 0], rx: .05 }, { p: [0, 1.86, 0], rx: .03 }, { p: [0, 1.8, 0], rx: .032 }, { p: [0, 1.72, 0], rx: .055 }], { color: "#3a3440", hueso: h.cuello, nv: 8, nu: 10 });
  // lazo rojo
  for (const s of [-1, 1]) { t.superficie((u, v, P) => { const a = v * TAU, R0 = .045, q = .011; const cx = s * (.05 + Math.cos(a) * R0), cy = 1.855 + Math.sin(a) * R0 * .62; P.set(cx + Math.cos(u) * q * Math.cos(a) * s, cy + Math.cos(u) * q * Math.sin(a), .045 + Math.sin(u) * q); }, { nu: 6, nv: 16, color: rojo, hueso: h.cuello, voltea: s < 0 });
    t.tubo([{ p: [s * .006, 1.855, .045], rx: .01 }, { p: [s * .03, 1.79, .07], rx: .009 }, { p: [s * .045, 1.74, .1], rx: .006 }], { color: rojo, hueso: h.cuello, nu: 6, nv: 6 }); }
  t.elipsoide([0, 1.855, .05], [.02, .02, .018], { color: "#b00d2c", hueso: h.cuello, nu: 8, nv: 6 });
  for (const [l, s] of [["I", 1], ["D", -1]]) {
    const x = s * m.mx, k = m.my - m.mu, a = k - m.ca, c = s > 0 ? azul : rojo;
    t.tubo([{ p: [x, m.my + .08, 0], rx: .03 }, { p: [x, m.my + .05, 0], rx: .085 }, { p: [x, m.my - .05, 0], rx: .105 }, { p: [x, m.my - .3, 0], rx: .09 }, { p: [x, k, 0], rx: .084 }, { p: [x, k - .2, 0], rx: .09 }, { p: [x, a + .1, 0], rx: .112 }, { p: [x, a + .065, 0], rx: .07 }], { color: c, otro: crema, raya: u => u / TAU * 10 + .25, pesos: limbo(h["muslo" + l], h["canilla" + l], k, .08), ropa: 1, nv: 24, nu: 20 });
    t.superficie((u, v, P) => { const q = .07 + v * .068, o = Math.sin(u * 8) * .016 * v; P.set(x + q * Math.sin(u), a + .085 - v * .04 + o, q * Math.cos(u)); }, { nu: 40, nv: 2, color: "#fffaf0", hueso: h["canilla" + l], voltea: true });
    t.elipsoide([x, a + .03, 0], [.05, .07, .055], { color: naranja, hueso: h["pie" + l], nu: 10, nv: 8 });
    t.elipsoide([x, a - .005, .1], [.095, .075, .155], { color: naranja, hueso: h["pie" + l], nu: 16, nv: 10, brillo: 1 });
    t.elipsoide([x, a + .075, .15], [.04, .036, .04], { color: oro, hueso: h["pie" + l], nu: 10, nv: 8 });
  }
  for (const [l, s] of [["I", 1], ["D", -1]]) {
    const x = s * m.hx, k = m.hy - m.bz, a = k - m.an, c = s > 0 ? azul : rojo;
    t.tubo([{ p: [x, m.hy + .078, 0], rx: .01 }, { p: [x, m.hy + .066, 0], rx: .05 }, { p: [x, m.hy + .02, 0], rx: .078 }, { p: [x, m.hy - .1, 0], rx: .07 }, { p: [x, k, 0], rx: .064 }, { p: [x, k - .2, 0], rx: .074 }, { p: [x, a + .07, 0], rx: .092 }, { p: [x, a + .03, 0], rx: .055 }], { color: c, otro: crema, raya: (u, v, P) => (m.hy - P.y) * 8.2 + .6, pesos: limbo(h["brazo" + l], h["ante" + l], k, .07), ropa: 1, nv: 30, nu: 14 });
    t.superficie((u, v, P) => { const q = .045 + v * .058, o = Math.sin(u * 7) * .014 * v; P.set(x + q * Math.sin(u), a + .045 - v * .03 + o, q * Math.cos(u)); }, { nu: 36, nv: 2, color: "#fffaf0", hueso: h["ante" + l], voltea: true });
    // manos de hueso
    t.tubo([{ p: [x, a + .04, 0], rx: .024 }, { p: [x, a - .01, 0], rx: .028 }, { p: [x, a - .06, 0], rx: .034, rz: .05 }, { p: [x, a - .1, 0], rx: .024, rz: .05 }, { p: [x, a - .115, 0], rx: .006, rz: .02 }], { color: hueso, hueso: h["mano" + l], nu: 10, nv: 10 });
    for (let i = 0; i < 4; i++) { const z = -.045 + i * .03, o = (i - 1.5) * .018; t.tubo([{ p: [x, a - .09, z], rx: .006 }, { p: [x, a - .1, z], rx: .0155 }, { p: [x + s * .014, a - .165, z + o], rx: .0115 }, { p: [x + s * .008, a - .18, z + o], rx: .0145 }, { p: [x - s * .006, a - .245, z + o * 1.5], rx: .009 }, { p: [x - s * .02, a - .285, z + o * 1.6], rx: .002 }], { color: hueso, hueso: h["dedos" + l], nu: 7, nv: 12 }); }
    t.tubo([{ p: [x, a - .03, .03], rx: .007 }, { p: [x, a - .04, .04], rx: .015 }, { p: [x - s * .01, a - .1, .085], rx: .012 }, { p: [x - s * .02, a - .16, .098], rx: .003 }], { color: hueso2, hueso: h["mano" + l], nu: 7, nv: 8 });
  }
  const c = [0, 2.1, .01], r = [.225, .262, .225];
  t.superficie((u, v, P) => { const q = v * Math.PI, s = Math.sin(q), k = 1 - Math.pow(v, 5) * .12; P.set(c[0] + r[0] * k * s * Math.sin(u), c[1] + r[1] * Math.cos(q), c[2] + r[2] * k * s * Math.cos(u)); }, { nu: 28, nv: 20, color: "#ffb52b", hueso: h.cabeza, voltea: true, brillo: 1.5 });
  t.elipsoide([0, 1.84, .01], [.035, .028, .035], { color: "#e88a10", hueso: h.cabeza, nu: 10, nv: 6 });
  t.elipsoide([0, 2.085, .245], [.042, .042, .038], { color: "#ff1e38", hueso: h.cabeza, nu: 12, nv: 10, brillo: 1.5 });
  return { g: t.geometria(), cara: { c, r: r.map(x => x * 1.01), lx: 1.12, v0: .26, v1: .86 } };
}

/* ---------- caras ---------- cinco expresiones en una tira */
const CW = 256;
function caras(id) {
  const cv = document.createElement("canvas"); cv.width = CW * 5; cv.height = CW; const g = cv.getContext("2d"); g.lineCap = g.lineJoin = "round";
  const linea = (c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); f(); g.stroke(); }, relleno = (c, f) => { g.fillStyle = c; g.beginPath(); f(); g.fill(); };
  for (let n = 0; n < 5; n++) {
    g.save(); g.translate(n * CW, 0); g.beginPath(); g.rect(2, 0, CW - 4, CW); g.clip();
    if (id === "crupier") {
      const nar = "#2a1a22", ex = 52, ey = 98;
      for (const s of [-1, 1]) {
        g.save(); g.translate(128 + s * ex, ey); g.scale(s, 1);
        if (n === 3) { linea(nar, 9, () => { g.moveTo(-20, -12); g.lineTo(14, 2); g.lineTo(-20, 14); }); linea(nar, 11, () => { g.moveTo(-26, -30); g.lineTo(24, -18); }); }
        else {
          const e = n === 2 ? 21 : n === 0 ? 17 : 15;
          relleno("#fff", () => g.ellipse(0, 0, 23, e, 0, 0, TAU)); relleno(nar, () => g.ellipse(-4, n === 2 ? 1 : 2, n === 2 ? 8 : 11, n === 2 ? 9 : 13, 0, 0, TAU)); relleno("#fff", () => g.arc(-7, -3, 3.6, 0, TAU));
          if (n !== 0) { relleno("#ffc894", () => { g.moveTo(-34, -30); g.lineTo(34, -30); g.lineTo(30, -12); g.lineTo(-26, -1); g.closePath(); }); linea(nar, 6, () => { g.moveTo(-26, -1); g.lineTo(26, -11); }); } else linea(nar, 5, () => { g.arc(0, 2, 23, Math.PI * 1.1, Math.PI * 1.9); });
          linea(nar, n === 0 ? 9 : 12, () => { if (n === 0) { g.moveTo(-24, -30); g.quadraticCurveTo(0, -38, 26, -28); } else { g.moveTo(-28, -14); g.lineTo(28, n === 4 ? -36 : -31); } });
        } g.restore();
      }
      const by = 176;
      if (n === 0) linea("#8a2f34", 7, () => { g.moveTo(92, by + 8); g.quadraticCurveTo(128, by + 36, 164, by + 8); });
      if (n === 1) linea("#8a2f34", 7, () => { g.moveTo(100, by + 20); g.quadraticCurveTo(128, by + 10, 156, by + 20); });
      if (n === 2) { relleno("#5a0f1c", () => { g.moveTo(90, by + 4); g.quadraticCurveTo(128, by - 6, 166, by + 4); g.quadraticCurveTo(168, by + 62, 128, by + 64); g.quadraticCurveTo(88, by + 62, 90, by + 4); }); relleno("#fff", () => { g.moveTo(96, by + 4); g.quadraticCurveTo(128, by - 4, 160, by + 4); g.lineTo(157, by + 17); g.quadraticCurveTo(128, by + 10, 99, by + 17); }); relleno("#e85a62", () => g.ellipse(128, by + 50, 22, 10, 0, 0, TAU)); }
      if (n === 3) { relleno("#5a0f1c", () => g.ellipse(128, by + 24, 26, 18, 0, 0, TAU)); relleno("#fff", () => g.rect(108, by + 12, 40, 9)); }
      if (n === 4) { linea("#8a2f34", 7, () => { g.moveTo(98, by + 18); g.quadraticCurveTo(136, by + 30, 166, by + 2); }); }
      relleno(nar, () => { g.moveTo(128, 158); g.quadraticCurveTo(104, 142, 72, 170); g.quadraticCurveTo(100, 184, 128, 172); g.quadraticCurveTo(156, 184, 184, 170); g.quadraticCurveTo(152, 142, 128, 158); });
    } else {
      const nar = "#1a0d16", malo = n !== 0;
      for (const s of [-1, 1]) {
        g.save(); g.translate(128 + s * 48, 78); g.scale(s, 1);
        if (n === 0) { relleno(nar, () => g.ellipse(0, 0, 14, 27, 0, 0, TAU)); relleno("#fff", () => g.ellipse(-4, -11, 5, 9, 0, 0, TAU)); linea(nar, 6, () => { g.moveTo(-18, -40); g.quadraticCurveTo(0, -56, 20, -42); }); relleno("rgba(255,70,60,.5)", () => g.ellipse(32, 46, 18, 14, 0, 0, TAU)); }
        else if (n === 3) { linea(nar, 11, () => { g.moveTo(-18, -18); g.lineTo(18, 18); g.moveTo(18, -18); g.lineTo(-18, 18); }); }
        else {
          relleno("#fffbe8", () => { g.moveTo(-26, 12); g.quadraticCurveTo(-4, 30, 30, 8); g.lineTo(34, -26); g.lineTo(-26, 0); g.closePath(); });
          relleno(n === 4 ? "#ff1030" : nar, () => g.arc(2, 4, n === 2 ? 7 : 10, 0, TAU)); relleno(nar, () => g.arc(2, 4, n === 4 ? 4 : 0.1, 0, TAU));
          relleno(nar, () => { g.moveTo(-32, 4); g.lineTo(40, -32); g.lineTo(46, -48); g.lineTo(-30, -16); g.closePath(); }); linea(nar, 4, () => { g.moveTo(-26, 12); g.quadraticCurveTo(-4, 30, 30, 8); });
          linea("#e01030", 6, () => { g.moveTo(8, 26); g.lineTo(12, 50); });
        } g.restore();
      }
      if (n === 0) { linea("#e01030", 11, () => { g.moveTo(50, 138); g.quadraticCurveTo(128, 232, 206, 138); }); for (const x of [50, 206]) relleno("#e01030", () => g.arc(x, 136, 11, 0, TAU)); }
      else if (n === 3) { linea("#e01030", 10, () => { g.moveTo(66, 190); g.lineTo(92, 168); g.lineTo(118, 192); g.lineTo(144, 168); g.lineTo(170, 192); g.lineTo(194, 170); }); }
      else {
        const ab = n === 2 ? 66 : 34, y0 = 132;
        const boca = () => { g.moveTo(40, y0 - 4); g.quadraticCurveTo(128, y0 + 34, 216, y0 - 4); g.quadraticCurveTo(206, y0 + 34 + ab, 128, y0 + 42 + ab); g.quadraticCurveTo(50, y0 + 34 + ab, 40, y0 - 4); };
        relleno(n === 2 ? "#4a0618" : "#fffbe8", boca); g.save(); g.beginPath(); boca(); g.clip();
        if (n === 2) { g.fillStyle = "#fffbe8"; for (let i = 0; i < 9; i++) { const x = 38 + i * 20, q = (x + 10 - 128) / 88, yt = y0 + 15 - 19 * q * q; g.beginPath(); g.moveTo(x, yt - 12); g.lineTo(x + 20, yt - 12); g.lineTo(x + 10, yt + 22); g.fill(); g.beginPath(); g.moveTo(x, yt + 92); g.lineTo(x + 20, yt + 92); g.lineTo(x + 10, yt + 58 - q * q * 16); g.fill(); } }
        else { linea(nar, 4, () => { for (let i = 0; i < 9; i++) { const x = 52 + i * 19; g.moveTo(x, y0 - 6); g.lineTo(x + (x - 128) * -.06, y0 + 92); } g.moveTo(40, y0 + 12); g.quadraticCurveTo(128, y0 + 58, 216, y0 + 12); }); }
        g.restore(); linea("#e01030", 9, boca);
      }
    } g.restore();
  }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
function mallaCara(d) {
  const t = new Taller(), n = 14;
  t.superficie((u, v, P) => { const q = (d.v0 + (d.v1 - d.v0) * v) * Math.PI, s = Math.sin(q); P.set(d.c[0] + d.r[0] * s * Math.sin(u), d.c[1] + d.r[1] * Math.cos(q), d.c[2] + d.r[2] * s * Math.cos(u)); }, { u0: -d.lx, u1: d.lx, nu: n, nv: n, color: "#fff", hueso: h.cabeza, voltea: true });
  return t.geometria();
}

/* ---------- sombreadores ---------- */
const COMUN = {
  uLuz: { value: new THREE.Vector3(-.35, .7, .62).normalize() }, uSombra: { value: new THREE.Color("#6a3fa8") }, uLuzC: { value: new THREE.Color("#fff3e0") }
};
export const LUCES = COMUN;
const PARES = `#include <common>
#include <skinning_pars_vertex>
`;
const PIEL = `vec3 transformed=position; vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
`;
function materiales(id, tex) {
  const u = Object.assign({}, COMUN, {
    uForma: { value: 0 }, uEner: { value: 0 }, uDest: { value: 0 }, uAura: { value: new THREE.Color("#ffd23a") }, uAura2: { value: new THREE.Color("#0c9a55") }, uFilo: { value: 0 }, uCara: { value: 1 }, uMapa: { value: tex }, uGrosor: { value: .0042 }, uAspecto: { value: 1.6 },
    uModo: { value: id === "payaso" ? 1 : 0 }, uVer: { value: 1 }, uMasc: { value: new THREE.Vector3(id === "crupier" ? 1 : 0, 0, 0) }, uTinta: { value: new THREE.Color("#2a0a1e") }, uGolpe: { value: 0 }
  });
  const forma = `
    vec3 forma(vec3 c, float ropa){ if(ropa<.5) return c; float l=dot(c,vec3(.3,.6,.1));
      if(uModo<.5) return mix(c, mix(vec3(.93,.84,.62),vec3(1.,.985,.9),smoothstep(.0,.12,l)), uForma);
      vec3 d = l>.55 ? vec3(.055,.03,.11) : c*1.15+vec3(.05,0.,.02); return mix(c,d,uForma); }`;
  const cuerpo = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: true,
    vertexShader: `${PARES}
      attribute vec3 aA; attribute vec3 aB; attribute vec3 aR; varying vec3 vA; varying vec3 vB; varying vec3 vR; varying vec3 vN; varying vec3 vV;
      void main(){ vA=aA; vB=aB; vR=aR; ${PIEL}
        vec4 w=vec4(transformed,1.); vN=objectNormal; vV=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uLuz,uSombra,uLuzC,uAura; uniform float uForma,uEner,uDest,uModo,uVer,uFilo; varying vec3 vA; varying vec3 vB; varying vec3 vR; varying vec3 vN; varying vec3 vV; ${forma}
      void main(){ if(uVer<.5) discard; vec3 n=normalize(vN), v=normalize(vV); if(!gl_FrontFacing) n=-n;
        float f=abs(fract(vR.x)-.5), w=fwidth(vR.x)*.75+1e-4; float s=smoothstep(.25-w,.25+w,f); vec3 b=mix(forma(vA,vR.y),forma(vB,vR.y),vR.y>.5?s:0.);
        float d=dot(n,uLuz), t=smoothstep(.02,.075,d), t2=smoothstep(.62,.66,d);
        vec3 c=b*mix(uSombra*1.05+b*.25, uLuzC, t); c+=b*t2*.13;
        vec3 hv=normalize(uLuz+v); float e=pow(max(dot(n,hv),0.),48.); c+=vR.z*smoothstep(.42,.5,e)*vec3(.85);
        float r=pow(1.-max(dot(n,v),0.),2.6); c+=mix(vec3(.28,.12,.42)*smoothstep(.35,.6,r)*.8, uAura*smoothstep(.22,.5,r)*1.5, uFilo);
        float l=dot(c,vec3(.33)); c=mix(c, uAura*.55+vec3(1.15,1.1,1.)*(.45+l*.9), uEner); c=mix(c,vec3(2.2),uDest);
        gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
 }`
  });
  const tinta = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: true, side: THREE.BackSide,
    vertexShader: `${PARES}
      uniform float uGrosor,uAspecto,uFilo; 
      void main(){ ${PIEL} vec4 p=projectionMatrix*viewMatrix*vec4(transformed,1.); vec2 n=(projectionMatrix*viewMatrix*vec4(objectNormal,0.)).xy; n/=max(length(n),1e-4); float g=uGrosor*(1.+uFilo*.35)*clamp(p.w,.0,9.); g=max(g,.0016*p.w); p.xy+=n*vec2(g/uAspecto,g); gl_Position=p; }`,
    fragmentShader: `uniform vec3 uTinta,uAura; uniform float uFilo,uVer,uEner; void main(){ if(uVer<.5) discard; gl_FragColor=vec4(mix(uTinta,uAura*1.7+.25,clamp(uFilo*.92+uEner,0.,1.)),1.);
#include <colorspace_fragment>
 }`
  });
  const cara = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: `${PARES}
      uniform float uCara; varying vec2 vU; varying vec3 vN; void main(){ vU=vec2((uv.x*.98+.01+uCara)/5.,1.-uv.y); ${PIEL} vN=objectNormal; gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }`,
    fragmentShader: `uniform sampler2D uMapa; uniform vec3 uLuz,uSombra,uAura; uniform float uEner,uDest,uVer; varying vec2 vU; varying vec3 vN; void main(){ if(uVer<.5) discard; vec4 t=texture2D(uMapa,vU); if(t.a<.02) discard; t.rgb/=max(t.a,.01); float d=smoothstep(.02,.075,dot(normalize(vN),uLuz)); vec3 c=t.rgb*mix(uSombra*.9+.25,vec3(1.),d); c=mix(c,uAura*.4+c*.5,uEner*.6); c=mix(c,vec3(2.2),uDest); gl_FragColor=vec4(c,t.a*(1.-uDest));
#include <colorspace_fragment>
 }`
  });
  const masc = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false,
    vertexShader: `${PARES}
      void main(){ ${PIEL} gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }`,
    fragmentShader: `uniform vec3 uMasc; uniform float uVer; void main(){ if(uVer<.5) discard; gl_FragColor=vec4(uMasc,1.); }`
  });
  return { u, cuerpo, tinta, cara, masc };
}

/* ---------- el personaje en escena ---------- */
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), UNO = new THREE.Vector3(1, 1, 1), esc = new THREE.Vector3();
const giro = (q, rx, ry, rz) => { q.setFromAxisAngle(X, rx * rad); if (ry) q.multiply(q2.setFromAxisAngle(Y, ry * rad)); if (rz) q.multiply(q2.setFromAxisAngle(Z, rz * rad)); return q; };
const angular = new Set(["rot", "yaw", "rol"].map(k => IX[k]));
export const AURAS = {
  crupier: [["#ffd21f", "#0fa35a", "#fff6b0"], ["#ffe23a", "#f08a12", "#fffbd6"]],
  payaso: [["#5fe6ff", "#1763e6", "#e6fbff"], ["#ff7a1c", "#e0124e", "#ffe9a8"]]
};
export const MASCARA = 2, CAPA_LUCHA = 1;

export class Personaje {
  constructor(id, lado, op = {}) {
    this.id = id; this.lado = lado; this.m = MED[id]; this.grupo = new THREE.Group();
    const d = id === "payaso" ? mallaPayaso(this.m) : mallaCrupier(this.m), tex = caras(id); this.mat = materiales(id, tex); this.u = this.mat.u;
    this.u.uMasc.value.set(lado ? 0 : 1, lado ? 1 : 0, 0);
    const R = reposo(this.m); this.rep = H.map(k => new THREE.Vector3(...R[k]));
    this.huesos = H.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b; });
    const inv = this.rep.map(p => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z));
    this.esq = new THREE.Skeleton(this.huesos, inv);
    const I = new THREE.Matrix4(), malla = (g, m, orden, capa) => { const s = new THREE.SkinnedMesh(g, m); s.bindMode = "detached"; s.bind(this.esq, I); s.frustumCulled = false; s.renderOrder = orden; if (capa) s.layers.set(capa); this.grupo.add(s); return s; };
    this.cuerpo = malla(d.g, this.mat.cuerpo, 20); this.tinta = malla(d.g, this.mat.tinta, 20.5); const gc = mallaCara(d.cara); this.cara = malla(gc, this.mat.cara, 21); this.masc = malla(d.g, this.mat.masc, 1, MASCARA);
    this.pos = H.map(() => new THREE.Vector3()); this.rotH = H.map(() => new THREE.Quaternion());
    this.act = null; this.aire = 0; this.extra = id === "crupier" ? this.abanico() : this.ramo(); this.forma = 0; this.ener = 0; this.filo = 0; this.dest = 0; this.carta = null;
    this.fantasmas = []; this.sig = 0; this.nF = op.fantasmas == null ? 4 : op.fantasmas; this.creaFantasmas(d.g);
  }
  /* Estelas: copias quietas del cuerpo que se apagan. */
  creaFantasmas(g) {
    for (let i = 0; i < this.nF; i++) {
      const hs = H.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; }), e = new THREE.Skeleton(hs, this.esq.boneInverses), u = { uC: { value: new THREE.Color() }, uA: { value: 0 } };
      const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `${PARES}
        varying vec3 vN; varying vec3 vV; void main(){ ${PIEL} vN=objectNormal; vV=cameraPosition-transformed; gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }`, fragmentShader: `uniform vec3 uC; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float r=1.-abs(dot(normalize(vN),normalize(vV))); gl_FragColor=vec4(uC*(.18+r*1.1)*uA,1.); }` });
      const s = new THREE.SkinnedMesh(g, m); s.bindMode = "detached"; s.bind(e, new THREE.Matrix4()); s.frustumCulled = false; s.visible = false; s.renderOrder = 12; this.grupo.add(s); this.fantasmas.push({ s, hs, u, t: 9 });
    }
  }
  estela(color, fza = 1) {
    if (!this.nF) return; const f = this.fantasmas[this.sig = (this.sig + 1) % this.nF]; f.hs.forEach((b, i) => b.matrixWorld.copy(this.huesos[i].matrixWorld)); f.s.visible = true; f.t = 0; f.fza = fza; f.u.uC.value.set(color || AURAS[this.id][this.forma > .5 ? 1 : 0][0]);
  }
  abanico() {                       // alas de naipes de la Mano Dorada
    const g = new THREE.Group(), tex = texturaCartas(); this.alas = [];
    for (let i = 0; i < 14; i++) { const c = carta(tex, [1, 2, 0][i % 3], .36, 1.5); c.renderOrder = 15 + (i < 7 ? i : 13 - i) * .1; g.add(c); this.alas.push(c); }
    g.visible = false; this.grupo.add(g); return g;
  }
  ramo() {                          // globos amarrados a la espalda de la Función Final
    const g = new THREE.Group(), es = new THREE.SphereGeometry(.17, 14, 10), cs = ["#ff2a3c", "#1a1530", "#ffb01f", "#14b8c8", "#1a1530", "#ff2a3c", "#ffb01f", "#1a1530", "#ff5a1c", "#14b8c8"]; this.globos = [];
    for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(es, globoMat(cs[i])); m.renderOrder = 15 + i * .1; const a = i * 2.4, r = .28 + (i % 4) * .14; m.userData = { o: new THREE.Vector3(Math.cos(a) * r, .55 + (i % 3) * .24 + Math.sin(a) * .2, -.25 - (i % 2) * .2), p: new THREE.Vector3(), v: new THREE.Vector3() }; g.add(m); this.globos.push(m); }
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(60), 3)); this.hilos = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: "#ffd9a0", transparent: true, opacity: .7 })); this.hilos.frustumCulled = false; this.hilos.renderOrder = 14.9; g.add(this.hilos); g.visible = false; this.grupo.add(g); return g;
  }
  muestra(v) { this.u.uVer.value = v ? 1 : 0; this.visto = v; }
  /* f: luchador (con x, y ya suavizados); dt en segundos */
  pinta(f, o, est, cfg, PODERES, reloj, dt, x, y, quieta) {
    const { p, v } = poseDe(f, o, est, cfg, PODERES, reloj), mira = f.mira, m = this.m; let c = this.act;
    if (!c) { c = this.act = new Float32Array(N); for (let i = 0; i < N; i++) c[i] = p[i]; this.mira = mira; }
    const k = quieta ? 0 : 1 - Math.exp(-v * dt);
    for (let i = 0; i < N; i++) { let d = p[i] - c[i]; if (angular.has(i)) { d = ((d + 180) % 360 + 360) % 360 - 180; } c[i] += d * k; }
    this.aire += ((y > .05 ? 1 : 0) - this.aire) * (1 - Math.exp(-22 * dt)); this.u.uCara.value = f.vida < 1 ? 3 : p.car;
    this.arma(c, mira, x, y); this.pose = p;
    for (const g of this.fantasmas) if (g.s.visible) { g.t += dt; const a = 1 - g.t / .26; if (a <= 0) g.s.visible = false; g.u.uA.value = Math.max(0, a * a * .9 * g.fza); }
    // despertado
    const des = f.desp ? 1 : 0; this.forma += (des - this.forma) * (1 - Math.exp(-7 * dt)); this.u.uForma.value = this.forma;
    this.dest *= Math.exp(-16 * dt); this.u.uDest.value = this.dest; this.u.uEner.value = this.ener; this.u.uFilo.value = this.filo;
    const A = AURAS[this.id][des]; this.u.uAura.value.set(A[2]); 
    this.extra.visible = this.forma > .05 && this.visto !== false; if (this.extra.visible) this.adorna(reloj, dt);
  }
  arma(c, mira, x, y) {
    const g = k => c[IX[k]], m = this.m, P = this.pos, Q = this.rotH, s = mira;            // s = +1: el brazo izquierdo va adelante
    const A = s > 0 ? "I" : "D", T = s > 0 ? "D" : "I", la = s > 0 ? 1 : -1;
    // raíz: gira hacia el rival y se inclina entera
    const raiz = this.raiz || (this.raiz = new THREE.Quaternion()); raiz.setFromAxisAngle(Y, s * (90 + g("yaw")) * rad); raiz.multiply(q3.setFromAxisAngle(X, g("rot") * rad)); if (g("rol")) raiz.multiply(q3.setFromAxisAngle(Z, g("rol") * rad));
    const pla = g("pla") * (1 - this.aire), larga = (p1, s1, p2, s2) => m.mu * Math.cos(s1 * rad) * Math.cos(p1 * rad) + m.ca * Math.cos(s2 * rad) * Math.cos(p2 * rad);
    const baja = Math.max(larga(g("pa0"), g("pa1"), g("pa2"), g("pa3")), larga(g("pt0"), g("pt1"), g("pt2"), g("pt3"))) + m.suela + m.cadera - m.my;
    const alto = (baja) * pla + (g("hip") || .9) * m.cadera / .9 * (1 - pla) + g("py");
    P[0].set(x + g("px") * s, y + alto, 0); Q[0].copy(raiz).multiply(giro(q1, g("inc") * .25, g("gir") * -s * -.25 * 1, 0));
    const tw = g("gir") * s, lad = g("lad") * s;
    const abs = (i, rx, ry, rz) => Q[i].copy(raiz).multiply(giro(q1, rx, ry, rz)), cuelga = (i, pa, off) => { v1.copy(off).applyQuaternion(Q[pa]); P[i].copy(P[pa]).add(v1); }, D = (i, pa) => v2.copy(this.rep[i]).sub(this.rep[pa]);
    abs(1, g("inc") * .55, tw * .5, lad * .5); cuelga(1, 0, D(1, 0)); abs(2, g("inc"), tw, lad); cuelga(2, 1, D(2, 1));
    abs(3, g("inc") * .7 + g("cab") * .4, tw * .4, lad * .5); cuelga(3, 2, D(3, 2)); abs(4, g("inc") * .4 + g("cab"), tw * .2 + g("cay") * s, lad * .3 + (this.id === "payaso" ? Math.sin(performance.now() * .003) * 4 : 0)); cuelga(4, 3, D(4, 3));
    const brazo = (l, a, e, d, sg) => {
      const i = h["brazo" + l]; cuelga(i, 2, D(i, 2)); Q[i].copy(raiz).multiply(giro(q1, -g(a + "0"), 0, g(a + "1") * sg)); cuelgaL(i + 1, i, m.bz * e); Q[i + 1].copy(raiz).multiply(giro(q1, -g(a + "2"), 0, g(a + "3") * sg)); cuelgaL(i + 2, i + 1, m.an * e); Q[i + 2].copy(Q[i + 1]);
      cuelga(i + 3, i + 2, D(i + 3, i + 2)); const cu = (1 - g(d)) * (this.id === "payaso" ? 88 : 104); Q[i + 3].copy(Q[i + 2]).multiply(q3.setFromAxisAngle(Z, -cu * sg * rad)); this.est = this.est || {}; this.est[i] = this.est[i + 1] = e; };
    const cuelgaL = (i, pa, L) => { v1.set(0, -L, 0).applyQuaternion(Q[pa]); P[i].copy(P[pa]).add(v1); };
    brazo(A, "ba", g("ea"), "da", la); brazo(T, "bt", g("et"), "dt", -la);
    const pierna = (l, a, fo, sg) => { const i = h["muslo" + l]; cuelga(i, 0, D(i, 0)); Q[i].copy(raiz).multiply(giro(q1, -g(a + "0"), 0, g(a + "1") * sg)); cuelgaL(i + 1, i, m.mu); Q[i + 1].copy(raiz).multiply(giro(q1, -g(a + "2"), 0, g(a + "3") * sg)); cuelgaL(i + 2, i + 1, m.ca); Q[i + 2].copy(raiz).multiply(giro(q1, -g(a + "2") * g(fo) + (1 - g(fo)) * Math.max(0, -g(a + "2") - 30) * .9, sg * 14, 0)); };
    pierna(A, "pa", "fa", la); pierna(T, "pt", "ft", -la);
    for (let i = 0; i < H.length; i++) { const e = this.est[i]; esc.copy(UNO); if (e && e !== 1) { esc.set(1 / Math.sqrt(e) * .5 + .5, e, 1 / Math.sqrt(e) * .5 + .5); } this.huesos[i].matrixWorld.compose(P[i], Q[i], esc); }
  }
  hueso(n) { return this.pos[h[n]]; }
  manos(mira) { const a = this.pos[h[mira > 0 ? "dedosI" : "dedosD"]], t = this.pos[h[mira > 0 ? "dedosD" : "dedosI"]]; return { a, t }; }
  adorna(reloj, dt) {
    const k = this.forma, P = this.pos[2], Q = this.rotH[2];
    if (this.alas) { this.alas.forEach((c, i) => { const l = i < 7 ? -1 : 1, j = i < 7 ? 6 - i : i - 7, a = (26 + j * 19 + Math.sin(reloj * 4 + j * .5) * 3) * k * rad; v1.set(l * (Math.sin(a) * .62 + .1), Math.cos(a) * .5 + .12, -.2 - j * .012).applyQuaternion(Q); c.position.copy(P).add(v1); c.quaternion.copy(Q).multiply(q1.setFromAxisAngle(Z, -l * a)); c.scale.setScalar(Math.max(.01, k * (1 + (3 - Math.abs(j - 3)) * .05))); }); }
    else {
      const a = this.hilos.geometry.attributes.position; this.globos.forEach((g, i) => {
        const d = g.userData; v1.copy(d.o).applyQuaternion(Q).add(P); v1.y += Math.sin(reloj * 2 + i) * .05; if (!d.ya) { d.p.copy(v1); d.ya = 1; }
        v2.copy(v1).sub(d.p).multiplyScalar(90); d.v.addScaledVector(v2, dt).multiplyScalar(Math.exp(-7 * dt)); d.p.addScaledVector(d.v, dt); if (d.p.distanceTo(v1) > 2.5) d.p.copy(v1); g.position.copy(d.p); g.scale.setScalar(Math.max(.01, k)); a.setXYZ(i * 2, d.p.x, d.p.y - .18, d.p.z); a.setXYZ(i * 2 + 1, P.x, P.y, P.z - .1);
      }); a.needsUpdate = true;
    }
  }
}
export function globoMat(c) {
  return new THREE.ShaderMaterial({ transparent: true, uniforms: { c: { value: new THREE.Color(c) }, uLuz: COMUN.uLuz, e: { value: 0 } }, vertexShader: `varying vec3 n; varying vec3 v; void main(){ vec4 w=modelMatrix*vec4(position,1.); n=mat3(modelMatrix)*normal; v=cameraPosition-w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 c,uLuz; uniform float e; varying vec3 n; varying vec3 v; void main(){ vec3 N=normalize(n),V=normalize(v); float d=dot(N,uLuz), r=1.-max(dot(N,V),0.); vec3 k=c*mix(vec3(.5,.34,.72),vec3(1.1),smoothstep(0.,.06,d)); k=mix(k,c*.18,smoothstep(.72,.78,r)); k+=smoothstep(.86,.9,dot(reflect(-uLuz,N),V))*.95; gl_FragColor=vec4(k*(1.+e)+c*e,1.); }` });
}
