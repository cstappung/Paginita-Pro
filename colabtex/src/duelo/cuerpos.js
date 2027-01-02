/* Mundos Partidos: los cuerpos. Todo sale de fórmulas: cada prenda es una
   superficie con huesos. Medidas en metros, de pie, mirando hacia +z.
   En `aR.y` va de qué está hecha cada cosa: 0 piel y detalles, 1 tela (se
   arruga y cambia al despertar), 2 pelo (se vuelve oro). */
import * as THREE from "three";
import { Taller, mezcla2 } from "./mallas.js";

const TRAMOS = { cola: 3, cinta: 4 };
export const H = ["cadera", "torso", "pecho", "cuello", "cabeza", "brazoI", "anteI", "manoI", "dedosI", "brazoD", "anteD", "manoD", "dedosD", "musloI", "canillaI", "pieI", "musloD", "canillaD", "pieD",
  "puntaI", "puntaD", "pelo", "colaI0", "colaI1", "colaI2", "colaD0", "colaD1", "colaD2", "cintaI0", "cintaI1", "cintaI2", "cintaI3", "cintaD0", "cintaD1", "cintaD2", "cintaD3"];
export const h = Object.fromEntries(H.map((k, i) => [k, i]));
const TAU = Math.PI * 2, { sin, cos, max, min, pow, abs, PI } = Math;

export const MED = {
  crupier: { cadera: .92, torso: 1.03, pecho: 1.24, cuello: 1.47, cabeza: 1.55, hx: .262, hy: 1.405, bz: .295, an: .275, mx: .104, my: .9, mu: .42, ca: .41, suela: .07,
    cola: { de: "cadera", x: .1, y: .84, z: -.165, L: .15 }, cinta: { de: "cabeza", x: .025, y: 1.8, z: -.195, L: .15 } },
  payaso: { cadera: 1.08, torso: 1.22, pecho: 1.48, cuello: 1.7, cabeza: 1.84, hx: .225, hy: 1.625, bz: .44, an: .42, mx: .105, my: 1.06, mu: .5, ca: .48, suela: .08,
    cola: { de: "cadera", x: .12, y: 1.02, z: -.13, L: .17 }, cinta: { de: "cuello", x: .03, y: 1.85, z: -.06, L: .15 } }
};
/* Las cosas que cuelgan y se mueven solas: dos faldones y dos cintas. */
export const CADENAS = m => [["colaI", 1, m.cola, 3], ["colaD", -1, m.cola, 3], ["cintaI", 1, m.cinta, 4], ["cintaD", -1, m.cinta, 4]].map(([k, s, d, n]) => ({ k, i0: h[k + 0], n, L: d.L, de: h[d.de], x: s * d.x, y: d.y, z: d.z, s, cinta: k.startsWith("cinta") }));
export function reposo(m) {
  const r = {}; r.cadera = [0, m.cadera, 0]; r.torso = [0, m.torso, 0]; r.pecho = [0, m.pecho, 0]; r.cuello = [0, m.cuello, 0]; r.cabeza = [0, m.cabeza, 0]; r.pelo = [0, m.cabeza + .2, 0];
  for (const [l, s] of [["I", 1], ["D", -1]]) {
    const a = m.hy - m.bz - m.an; r["brazo" + l] = [s * m.hx, m.hy, 0]; r["ante" + l] = [s * m.hx, m.hy - m.bz, 0]; r["mano" + l] = [s * m.hx, a, 0]; r["dedos" + l] = [s * m.hx, a - .1, 0]; r["punta" + l] = [s * m.hx, a - .1 - (m.bz > .4 ? .075 : .042), 0];
    r["muslo" + l] = [s * m.mx, m.my, 0]; r["canilla" + l] = [s * m.mx, m.my - m.mu, 0]; r["pie" + l] = [s * m.mx, m.my - m.mu - m.ca, 0];
  }
  for (const c of CADENAS(m)) for (let i = 0; i < c.n; i++) r[c.k + i] = [c.x, c.y - i * c.L, c.z];
  return r;
}
const limbo = (arriba, abajo, y, an = .07) => p => mezcla2(p.y, y + an, y - an, arriba, abajo);
/* pesos de lo que cuelga: pasa de un hueso al siguiente a lo largo */
const cuelga = (k, n, y0, L) => p => { const t = max(0, min(n - .001, (y0 - p.y) / L)), i = min(n - 1, Math.floor(t)), f = t - i, a = h[k + i], b = h[k + min(n - 1, i + 1)]; const w = f * f * (3 - 2 * f); return [[a, 1 - w * .9], [b, w * .9]]; };
const anillos = l => l.map(a => ({ p: [a[3] || 0, a[0], a[4] || 0], rx: a[1], rz: a[2] == null ? a[1] : a[2] }));

/* ---------- El Crupier ---------- */
/* La cabeza: un huevo con mentón y mejillas. La cara dibujada usa la misma fórmula. */
function craneo(c, r, k = 1) {
  return (u, v, P) => { const q = v * PI, s = sin(q), y = cos(q), b = max(0, -y), fr = max(0, cos(u)), men = pow(b, 1.5); P.set(c[0] + r[0] * k * s * sin(u) * (1 - .36 * men) * (1 + .05 * sin(q * 2) * (y < 0 ? -1 : 0)), c[1] + r[1] * k * (y - .1 * b * b * (fr - .35)), c[2] + r[2] * k * s * cos(u) * (1 - .26 * men * (1 - fr)) + .014 * fr * b); };
}
function manoFirme(t, x, a, s, l, c1, c2) {
  const M = h["mano" + l], D = h["dedos" + l], F = h["punta" + l];
  t.superficie((u, v, P) => { const q = v * PI, k = .36, po = (z, e) => Math.sign(z) * pow(abs(z), e); P.set(x + .036 * po(sin(q), .7) * po(sin(u), .8), a - .052 + .06 * po(cos(q), .7), .004 + .058 * po(sin(q), .7) * po(cos(u), .8)); }, { nu: 16, nv: 10, color: c1, hueso: M, voltea: true });
  const y = a - .1;
  for (let i = 0; i < 4; i++) { const z = -.041 + i * .0275, g = [.0145, .0165, .0168, .0155][i], L = [.04, .046, .05, .045][i];
    t.tubo([{ p: [x, y + .022, z], rx: g * .6 }, { p: [x, y + .01, z], rx: g }, { p: [x, y - .02, z], rx: g * .98 }, { p: [x, y - .042, z], rx: g }, { p: [x, y - .042 - L * .55, z], rx: g * .9 }, { p: [x, y - .042 - L, z], rx: g * .6 }, { p: [x, y - .046 - L, z], rx: .002 }], { color: c1, pesos: p => mezcla2(p.y, y - .034, y - .05, D, F), nu: 9, nv: 14 }); }
  t.guia([{ p: [x - s * .006, a - .012, .04], r: .012 }, { p: [x - s * .012, a - .035, .062], r: .021 }, { p: [x - s * .022, a - .075, .072], r: .0185 }, { p: [x - s * .032, a - .11, .066], r: .014 }, { p: [x - s * .036, a - .122, .063], r: .002 }], { color: c2, hueso: M, nu: 9, ref: [1, 0, 0] });
}
export function mallaCrupier(m) {
  const t = new Taller(), saco = "#a01234", saco2 = "#4e0820", raso = "#d42a4c", negro = "#1d1a36", piel = "#ffc894", piel2 = "#f2b07c", blanco = "#fffaf0", oro = "#ffc93c", pelo = "#2c1a2a", verde = "#12b06e";
  const pt = p => p.y > m.torso + .06 ? mezcla2(p.y, m.pecho + .06, m.pecho - .1, h.pecho, h.torso) : mezcla2(p.y, m.torso + .06, m.torso - .12, h.torso, h.cadera);
  let S; const Q = new THREE.Vector3();
  /* chaqueta entallada: hombros anchos, cintura angosta */
  t.tubo(anillos([[1.5, .07, .07], [1.478, .13, .092], [1.44, .232, .122], [1.385, .276, .146], [1.3, .274, .166, 0, .006], [1.2, .242, .158, 0, .006], [1.08, .198, .134], [.97, .19, .136], [.88, .222, .168], [.815, .248, .2]]), { color: saco, pesos: pt, ropa: 1, nu: 36, nv: 34, fn: f => S = f });
  t.tubo([{ p: [0, .825, 0], rx: .235, rz: .19 }, { p: [0, .86, 0], rx: .09, rz: .07 }], { color: "#2c0412", hueso: h.cadera, nu: 24, nv: 2, ropa: 1, voltea: true });
  const parche = (c, d, op) => t.superficie((u, v, P) => { const w = c(u, v); S(w[0], w[1], P); const k = 1 + d; P.x *= k; P.z = P.z * k + d * .35; }, Object.assign({ u0: -1, u1: 1, nu: 10, nv: 10, pesos: pt, voltea: true }, op));
  parche((u, v) => [u * .62 * (1 - v), .05 + v * .4], .016, { color: blanco, nv: 12 });
  for (const s of [-1, 1]) {
    parche((u, v) => { const b = .64 * (1 - v) * s, an = (.46 * sin(min(1, v * 1.25 + .12) * PI) + .03) * s; return [b + an * (u * .5 + .5), .055 + v * .41]; }, .034, { color: saco2, ropa: 1, voltea: s > 0, nv: 14 });       // solapa
    parche((u, v) => { const b = .64 * (1 - v) * s, an = (.46 * sin(min(1, v * 1.25 + .12) * PI) + .03) * s; return [b + an * (.93 + u * .07), .055 + v * .41]; }, .042, { color: oro, voltea: s > 0, nv: 14, nu: 2, brillo: 1 }); // ribete
    parche((u, v) => [s * .95 + u * .3, .76 + v * .022 + u * s * .012], .03, { color: saco2, ropa: 1, nu: 6, nv: 2 }); parche((u, v) => [s * .95 + u * .3, .755 + v * .006 + u * s * .012], .036, { color: oro, nu: 6, nv: 1, brillo: 1 });
    /* hombrera con flecos dorados */
    t.superficie((u, v, P) => { const q = v * PI * .5, r = .105 + .004 * sin(u * 14); P.set(s * (m.hx - .012) + r * sin(q) * sin(u), m.hy + .05 + .05 * cos(q), r * 1.02 * sin(q) * cos(u)); }, { nu: 24, nv: 6, color: saco2, hueso: h["brazo" + (s > 0 ? "I" : "D")], voltea: true, ropa: 1 });
    t.superficie((u, v, P) => { const r = .107 + .006 * v; P.set(s * (m.hx - .012) + r * sin(u), m.hy + .052 - v * (.026 + .008 * sin(u * 22)), r * 1.02 * cos(u)); }, { nu: 88, nv: 1, color: oro, hueso: h["brazo" + (s > 0 ? "I" : "D")], voltea: true, brillo: 1 });
  }
  for (const y of [.5, .585, .67]) { S(0, y, Q); const q = Q.clone(); for (const s of [-1, 1]) t.elipsoide([s * .042, q.y, q.z * 1.03], [.017, .017, .012], { color: oro, pesos: () => pt(q), nu: 10, nv: 6, brillo: 1 }); }
  parche((u, v) => [.66 + u * .19, .34 + v * .045], .04, { color: oro, brillo: 1, nu: 4, nv: 2 }); parche((u, v) => [.66 + u * .13, .355 + v * .012], .046, { color: saco2, nu: 4, nv: 1 });
  parche((u, v) => [-.66 + u * .17 * (1 - v * .4), .3 - v * .035 * (1 - .6 * abs(u)) + .03], .042, { color: "#25d189", nu: 6, nv: 2, voltea: false });                                                                          // pañuelo
  t.guia([0, .2, .4, .6, .8, 1].map(k => { S(-.15 - k * .75, .6 + sin(k * PI) * .055, Q); return { p: [Q.x * 1.05, Q.y, Q.z * 1.05 + .008], r: .0065 }; }), { color: oro, pesos: p => pt(p), nu: 6, nv: 20, brillo: 1 });             // leontina
  /* faldones: dos paños detrás, con ribete y forro */
  for (const [l, s] of [["I", 1], ["D", -1]]) for (const cara of [0, 1, 2]) {
    const y0 = m.cola.y, al = .5, pe = cuelga("cola" + l, 3, y0, m.cola.L);
    t.superficie((u, v, P) => { const k = (u + 1) / 2, a = PI - s * (.06 + k * 1.12), an = 1 + v * .22, r = .232 * an, y = y0 + .05 - v * al * (1 - k * .32) - .0; P.set(r * sin(a), y, .165 * an * cos(a) - .012 - v * .03 + (cara === 1 ? .007 : 0)); if (cara === 2) { P.z -= .004; } }, { u0: cara === 2 ? (s > 0 ? -1 : -1) : -1, u1: 1, v0: cara === 2 ? .93 : 0, nu: 10, nv: cara === 2 ? 1 : 12, color: cara === 1 ? "#ff9a1f" : cara === 2 ? oro : saco, ropa: cara === 2 ? 0 : 1, brillo: cara === 2 ? 1 : 0, pesos: pe, voltea: (s > 0) === (cara === 1) });
  }
  /* corbatín y cuello */
  for (const s of [-1, 1]) {
    t.superficie((u, v, P) => { const k = v; P.set(s * (.008 + k * .09), 1.452 + u * (.012 + k * .034) + k * .004, .146 + .018 * (1 - u * u) * (1 - k * .3)); }, { u0: -1, u1: 1, nu: 6, nv: 5, color: "#1a1626", hueso: h.pecho, voltea: s > 0, brillo: .6 });
    t.superficie((u, v, P) => { const k = v; P.set(s * (.008 + k * .09), 1.452 + u * (.012 + k * .034) + k * .004, .14); }, { u0: -1, u1: 1, nu: 2, nv: 3, color: "#1a1626", hueso: h.pecho, voltea: s < 0 });
    t.superficie((u, v, P) => { P.set(s * (.012 + v * .07), 1.487 - v * .012 - u * .03 * (1 - v * .3), .09 + .03 * (1 - v) + u * .02); }, { u0: 0, u1: 1, nu: 2, nv: 4, color: blanco, hueso: h.pecho, voltea: s < 0 });
  }
  t.elipsoide([0, 1.452, .163], [.02, .024, .016], { color: "#39304e", hueso: h.pecho, nu: 10, nv: 6, brillo: 1 });
  t.tubo([{ p: [0, 1.62, .004], rx: .066 }, { p: [0, 1.54, 0], rx: .068 }, { p: [0, 1.46, 0], rx: .085 }], { color: piel2, hueso: h.cuello, nv: 6, nu: 18 }); t.tubo([{ p: [0, 1.505, 0], rx: .084, rz: .086 }, { p: [0, 1.462, 0], rx: .1, rz: .096 }], { color: blanco, hueso: h.pecho, nv: 2, nu: 20 });
  /* piernas: raya de raso al costado, zapatos de dos colores */
  for (const [l, s] of [["I", 1], ["D", -1]]) {
    const x = s * m.mx, k = m.my - m.mu, a = k - m.ca, pe = limbo(h["muslo" + l], h["canilla" + l], k, .075);
    let F; t.tubo(anillos([[m.my + .075, .03, .04, x], [m.my + .04, .085, .095, x], [m.my - .04, .112, .124, x], [m.my - .18, .11, .122, x], [m.my - .33, .088, .098, x], [k, .08, .09, x, .006], [k - .09, .084, .094, x, -.006], [k - .2, .084, .096, x, -.01], [k - .32, .078, .09, x], [a + .03, .09, .108, x, .008], [a + .0, .07, .09, x, .008]]), { color: negro, pesos: pe, ropa: 1, nv: 30, nu: 22, fn: f => F = f });
    t.superficie((u, v, P) => { F(s * PI / 2 + u * .16, .06 + v * .86, P); P.x += s * .004; }, { u0: -1, u1: 1, nu: 2, nv: 26, color: raso, pesos: pe, ropa: 1, voltea: true, brillo: .5 });
    t.superficie((u, v, P) => { F(u * .03, .1 + v * .8, P); P.z += .004; }, { u0: -1, u1: 1, nu: 1, nv: 24, color: "#0d0b1c", pesos: pe, ropa: 1, voltea: true });                                                                     // quiebre
    const pi = h["pie" + l]; t.caja([x, a - .002, -.022], [.064, .066, .078], { color: "#171226", hueso: pi, filo: .6, brillo: 1 }); t.caja([x, a - .012, .075], [.07, .054, .145], { color: blanco, hueso: pi, filo: .62, brillo: 1 }); t.caja([x, a - .014, .158], [.0695, .05, .068], { color: "#171226", hueso: pi, filo: .62, brillo: 1 }); t.caja([x, a - .058, .05], [.076, .014, .176], { color: "#0a0814", hueso: pi, filo: .5 });
  }
  /* brazos: liga dorada, puño con gemelos */
  for (const [l, s] of [["I", 1], ["D", -1]]) {
    const x = s * m.hx, k = m.hy - m.bz, a = k - m.an, pe = limbo(h["brazo" + l], h["ante" + l], k, .065), an = h["ante" + l];
    t.tubo(anillos([[m.hy + .1, .012, .012, x], [m.hy + .086, .06, .06, x], [m.hy + .03, .096, .1, x], [m.hy - .07, .098, .1, x], [m.hy - .18, .084, .086, x], [k, .07, .074, x], [k - .06, .078, .08, x], [k - .13, .082, .084, x], [a + .07, .072, .074, x], [a + .03, .076, .078, x], [a + .022, .05, .05, x]]), { color: saco, pesos: pe, ropa: 1, nv: 30, nu: 20 });
    for (const y of [m.hy - .135, m.hy - .165]) t.tubo([{ p: [x, y + .012, 0], rx: .088 }, { p: [x, y + .008, 0], rx: .0955 }, { p: [x, y - .006, 0], rx: .0945 }, { p: [x, y - .01, 0], rx: .086 }], { color: oro, hueso: h["brazo" + l], nv: 5, nu: 18, brillo: 1 });
    t.tubo([{ p: [x, a + .1, 0], rx: .072 }, { p: [x, a + .094, 0], rx: .083 }, { p: [x, a + .03, 0], rx: .086 }, { p: [x, a + .026, 0], rx: .06 }], { color: saco2, hueso: an, nv: 6, nu: 18, ropa: 1 }); t.tubo([{ p: [x, a + .034, 0], rx: .08 }, { p: [x, a + .03, 0], rx: .0885 }, { p: [x, a + .024, 0], rx: .0885 }, { p: [x, a + .02, 0], rx: .06 }], { color: oro, hueso: an, nv: 4, nu: 18, brillo: 1 });
    t.tubo([{ p: [x, a + .05, 0], rx: .06 }, { p: [x, a + .022, 0], rx: .074 }, { p: [x, a - .012, 0], rx: .071 }, { p: [x, a - .016, 0], rx: .045 }], { color: blanco, hueso: an, nv: 6, nu: 16 });
    for (const z of [.02, -.012]) t.elipsoide([x + s * .083, a + .065, z], [.009, .011, .011], { color: oro, hueso: an, nu: 8, nv: 6, brillo: 1 });
    manoFirme(t, x, a, s, l, piel, piel2);
  }
  /* cabeza */
  const c = [0, 1.7, .012], r = [.16, .195, .172], cab = craneo(c, r), C = h.cabeza;
  t.superficie(cab, { nu: 36, nv: 26, color: piel, hueso: C, voltea: true });
  for (const s of [-1, 1]) { t.elipsoide([s * .164, 1.69, -.012], [.024, .046, .032], { color: piel, hueso: C, nu: 12, nv: 10 }); t.elipsoide([s * .181, 1.69, -.004], [.01, .028, .018], { color: "#e0935e", hueso: C, nu: 10, nv: 8 }); }
  t.guia([{ p: [0, 1.735, .165], r: .004 }, { p: [0, 1.715, .185], r: .014 }, { p: [0, 1.682, .214], r: .019 }, { p: [0, 1.668, .2], r: .02 }, { p: [0, 1.662, .17], r: .008 }], { color: piel2, hueso: C, nu: 10, nv: 14, ref: [1, 0, 0] });
  /* bigote de verdad, con las puntas hacia arriba */
  for (const s of [-1, 1]) t.guia([{ p: [s * .002, 1.648, .187], r: .006, a: .8 }, { p: [s * .024, 1.646, .19], r: .0165, a: .75 }, { p: [s * .055, 1.634, .174], r: .014, a: .75 }, { p: [s * .085, 1.638, .15], r: .009, a: .8 }, { p: [s * .1, 1.66, .138], r: .0045 }, { p: [s * .098, 1.676, .14], r: .0006 }], { color: pelo, hueso: C, nu: 9, nv: 20, ropa: 2, voltea: s > 0 });
  /* pelo peinado hacia atrás con mechones; al despertar se para y se vuelve oro */
  t.superficie((u, v, P) => { const d = cos(u), fin = (1.66 - d * .74 - max(0, d) * .05) / PI, q = v * fin * PI, s = sin(q), k = 1.075 + .022 * abs(sin(u * 9 + 1.57)) * s; P.set(r[0] * k * s * sin(u), c[1] + .008 + r[1] * k * cos(q), c[2] - .012 + r[2] * k * s * cos(u)); }, { nu: 72, nv: 14, color: pelo, hueso: C, voltea: true, brillo: .7, ropa: 2 });
  for (const s of [-1, 1]) t.superficie((u, v, P) => { const y = 1.735 - v * .075, an = .03 * (1 - v * .7); cab(s * (1.32 + u * an * 3), .5, P); const z0 = P.z; P.set(s * (.166 - v * .006), y, .03 + z0 * .1 + u * an * .5); }, { u0: -1, u1: 1, nu: 4, nv: 5, color: pelo, hueso: C, voltea: s > 0, ropa: 2 });
  const mech = [[0, .09, 1.875, .155, .13, 1.0], [-.055, .085, 1.868, .125, .12, .9], [.055, .085, 1.868, .125, .12, .92], [-.1, .03, 1.85, .11, .1, .8], [.1, .03, 1.85, .11, .1, .8], [0, .0, 1.895, .15, .13, .95], [-.07, -.05, 1.872, .13, .11, .85], [.07, -.05, 1.872, .13, .11, .85], [0, -.1, 1.855, .13, .12, .8]];
  for (const [x, z, y, L, g] of mech) t.guia([{ p: [x * .8, y - .045, z + .035], r: g * .22 }, { p: [x, y - .005, z + .01], r: g * .34, a: .75 }, { p: [x * 1.12, y + L * .28, z - L * .32], r: g * .25, a: .7 }, { p: [x * 1.25, y + L * .4, z - L * .78], r: g * .1, a: .7 }, { p: [x * 1.3, y + L * .5, z - L * 1.02], r: .001 }], { color: pelo, hueso: h.pelo, nu: 8, nv: 14, ropa: 2, ref: [1, 0, 0], brillo: .5 });
  /* visera de crupier: cinta, ala translúcida de dos tonos y dos puntas largas que vuelan */
  const vi = (u, e, y, P) => P.set((r[0] + e) * 1.02 * sin(u), y, c[2] - .004 + (r[2] + e) * cos(u));
  t.superficie((u, v, P) => vi(u, .019 + .004 * sin(v * PI), 1.812 - v * .04 + cos(u) * .006, P), { nu: 36, nv: 3, color: "#0c7a4d", hueso: C, voltea: true }); t.superficie((u, v, P) => vi(u, .0245, 1.806 - v * .006 + cos(u) * .006, P), { nu: 36, nv: 1, color: oro, hueso: C, voltea: true, brillo: 1 });
  for (const q of [0, 1]) t.superficie((u, v, P) => { const e = .018 + v * .115 * pow(max(0, cos(u * .98)), .62); vi(u, e, 1.793 - v * v * .03 + cos(u) * .008 - q * .007, P); }, { u0: -1.45, u1: 1.45, nu: 30, nv: 6, color: q ? "#0c7a4d" : "#2be39a", hueso: C, voltea: !q, brillo: q ? 0 : 1 });
  t.elipsoide([0, 1.797, c[2] + r[2] + .024], [.02, .024, .012], { color: oro, hueso: C, nu: 12, nv: 8, brillo: 1 });
  for (const [l, s] of [["I", 1], ["D", -1]]) cintaLarga(t, "cinta" + l, m.cinta, s, .028, "#1ed68c", "#0c7a4d");
  t.elipsoide([0, 1.8, -.198], [.03, .024, .018], { color: "#0c7a4d", hueso: C, nu: 10, nv: 8 });
  return { g: t.geometria(), cara: { fn: craneo(c, r, 1.012), lx: 1.05, v0: .3, v1: .85 } };
}
function cintaLarga(t, k, d, s, an, c1, c2, punta = true) {
  const L = d.L * 4, pe = cuelga(k, 4, d.y, d.L); for (const q of [0, 1]) t.superficie((u, v, P) => { const w = an * (.6 + v * .7); P.set(s * d.x + u * w, d.y + .01 - v * L - (punta && v > .96 ? -abs(u) * .03 : 0), d.z - .006 + q * .004); }, { u0: -1, u1: 1, nu: 2, nv: 18, color: q ? c2 : c1, ropa: 0, pesos: pe, voltea: !!q });
}

/* ---------- El Payaso ---------- */
export function mallaPayaso(m) {
  const t = new Taller(), crema = "#fff0cf", azul = "#12a8b8", rojo = "#e8193c", hueso = "#f0e8da", hueso2 = "#c3b6b4", oro = "#ffcf2e", naranja = "#ff9d1f", blanco = "#fffaf0";
  const pt = p => p.y > m.torso + .07 ? mezcla2(p.y, m.pecho + .08, m.pecho - .12, h.pecho, h.torso) : mezcla2(p.y, m.torso + .07, m.torso - .13, h.torso, h.cadera);
  const tr = anillos([[1.735, .05, .05], [1.705, .11, .085], [1.66, .212, .118], [1.58, .236, .138], [1.47, .206, .14], [1.34, .162, .122], [1.22, .142, .112], [1.12, .166, .128], [1.02, .205, .15], [.955, .19, .138], [.92, .05, .04]]); let S; const Q = new THREE.Vector3();
  for (const s of [0, 1]) t.tubo(tr, { color: s ? azul : rojo, otro: crema, raya: u => u / TAU * 20 + .25, pesos: pt, ropa: 1, nu: 22, nv: 40, u0: s ? 0 : PI, u1: s ? PI : TAU, fn: f => S = f });
  /* costura del medio, rombos cosidos y pompones */
  for (const u0 of [0, PI]) t.superficie((u, v, P) => { S(u0 + u * .035, .14 + v * .74, P); P.x *= 1.02; P.z *= 1.03; }, { u0: -1, u1: 1, nu: 1, nv: 30, color: oro, pesos: pt, voltea: true });
  for (const [u, v, c] of [[.62, .3, oro], [-.7, .62, azul], [.75, .66, rojo]]) t.superficie((a, b, P) => { const x = (b * 2 - 1), k = (1 - abs(x)) * a; S(u + k * .3, v + x * .085, P); P.multiplyScalar(1); P.x *= 1.03; P.z *= 1.04; }, { u0: -1, u1: 1, nu: 4, nv: 8, color: c, pesos: pt, ropa: 1, voltea: true });
  const pompon = (q, r, c, pe, n = 1) => t.superficie((u, w, P) => { const th = w * PI, o = 1 + .17 * sin(u * 6 + w * 3) * sin(th * 5); P.set(q.x + r * o * sin(th) * sin(u), q.y + r * o * cos(th), q.z + r * .88 * o * sin(th) * cos(u)); }, { nu: 24, nv: 14, color: c, pesos: pe, voltea: true });
  for (const v of [.25, .41, .57]) { S(0, v, Q); const q = Q.clone(); q.z += .018; pompon(q, .044, oro, () => pt(q)); }
  /* cinturón con hebilla redonda */
  t.tubo([{ p: [0, 1.17, 0], rx: .14, rz: .11 }, { p: [0, 1.165, 0], rx: .162, rz: .13 }, { p: [0, 1.125, 0], rx: .176, rz: .138 }, { p: [0, 1.12, 0], rx: .15, rz: .12 }], { color: "#3a1030", pesos: pt, nu: 28, nv: 6, brillo: .6 }); t.elipsoide([0, 1.147, .138], [.042, .042, .016], { color: oro, pesos: () => pt({ y: 1.147 }), nu: 16, nv: 8, brillo: 1 }); t.elipsoide([0, 1.147, .15], [.022, .022, .01], { color: rojo, pesos: () => pt({ y: 1.147 }), nu: 12, nv: 8, brillo: 1 });
  /* gorguera: tres capas de pliegues con el borde pintado */
  for (const [y, r, d, c] of [[1.7, .3, .062, rojo], [1.73, .245, .05, azul], [1.765, .18, .034, rojo]]) for (const q of [0, 1, 2]) t.superficie((u, v, P) => { const k = .05 + v * (r - .05), o = sin(u * 12 + d * 90) * d * v * v; P.set(k * sin(u), y - v * v * .07 + o - (q === 1 ? .012 : 0) + (q === 2 ? .002 : 0), k * .84 * cos(u)); }, { nu: 96, nv: q === 2 ? 1 : 4, v0: q === 2 ? .9 : 0, color: q === 1 ? "#c9b8c8" : q === 2 ? c : blanco, hueso: h.pecho, voltea: q !== 1 });
  t.tubo([{ p: [0, 1.9, 0], rx: .05 }, { p: [0, 1.87, 0], rx: .03 }, { p: [0, 1.8, 0], rx: .034 }, { p: [0, 1.72, 0], rx: .06 }], { color: "#3a3048", hueso: h.cuello, nv: 10, nu: 12 });
  /* lazo del globo: adelante el moño, atrás dos cintas largas */
  for (const s of [-1, 1]) { t.guia([0, .17, .34, .5, .66, .83, 1].map(k => { const a = k * TAU; return { p: [s * (.052 - cos(a) * .05), 1.858 + sin(a) * .034, .052], r: .0125 }; }), { nu: 8, nv: 26, color: rojo, hueso: h.cuello, voltea: s > 0 }); t.guia([{ p: [s * .006, 1.855, .05], r: .012 }, { p: [s * .034, 1.79, .085], r: .012, a: .5 }, { p: [s * .055, 1.72, .15], r: .014, a: .4 }, { p: [s * .065, 1.69, .17], r: .002 }], { color: rojo, hueso: h.cuello, nu: 7, nv: 12, voltea: s < 0 }); cintaLarga(t, "cinta" + (s > 0 ? "I" : "D"), m.cinta, s, .026, "#ff2c4c", "#a80c2c"); }
  t.elipsoide([0, 1.857, .058], [.022, .022, .02], { color: "#b00d2c", hueso: h.cuello, nu: 10, nv: 8, brillo: 1 });
  /* faldón de arlequín: dos puntas con cascabel */
  for (const [l, s] of [["I", 1], ["D", -1]]) for (const cara of [0, 1]) { const y0 = m.cola.y, pe = cuelga("cola" + l, 3, y0, m.cola.L), c = s > 0 ? azul : rojo; t.superficie((u, v, P) => { const k = (u + 1) / 2, a = PI - s * (.05 + k * 1.25), pico = 1 - abs(k * 2 - 1), y = y0 + .05 - v * (.2 + pico * .36), an = 1 + v * .3; P.set(.19 * an * sin(a), y, .142 * an * cos(a) - .01 - v * .02 + cara * .006); }, { u0: -1, u1: 1, nu: 12, nv: 12, color: cara ? "#ffd23a" : c, otro: cara ? "#ffd23a" : crema, raya: u => u * 1.5 + .25, ropa: 1, pesos: pe, voltea: (s > 0) === !!cara }); if (cara) { const a = PI - s * (.05 + .625), P = [.19 * 1.3 * sin(a), y0 + .05 - .57, .142 * 1.3 * cos(a) - .03]; t.elipsoide(P, [.03, .03, .03], { color: oro, hueso: h["cola" + l + 2], nu: 12, nv: 10, brillo: 1.4 }); } }
  for (const [l, s] of [["I", 1], ["D", -1]]) {
    const x = s * m.mx, k = m.my - m.mu, a = k - m.ca, c = s > 0 ? azul : rojo, pi = h["pie" + l];
    t.tubo(anillos([[m.my + .08, .03, .03, x], [m.my + .055, .095, .1, x], [m.my - .05, .12, .126, x], [m.my - .2, .116, .124, x], [m.my - .36, .09, .096, x], [k, .082, .09, x, .006], [k - .1, .092, .098, x], [k - .24, .108, .112, x], [a + .12, .13, .132, x], [a + .085, .125, .126, x], [a + .065, .07, .07, x]]), { color: c, otro: crema, raya: u => u / TAU * 12 + .25, pesos: limbo(h["muslo" + l], h["canilla" + l], k, .085), ropa: 1, nv: 36, nu: 30 });
    for (const q of [0, 1]) t.superficie((u, v, P) => { const e = .07 + v * .09, o = sin(u * 9) * .022 * v; P.set(x + e * sin(u), a + .095 - v * .045 + o - q * .006, e * cos(u)); }, { nu: 54, nv: 3, color: q ? "#c9b8c8" : blanco, hueso: h["canilla" + l], voltea: !q });
    /* zapatones con suela, puntera y cordones */
    t.elipsoide([x, a + .03, -.01], [.056, .075, .066], { color: naranja, hueso: pi, nu: 14, nv: 10 }); t.superficie((u, v, P) => { const q = v * PI, z = cos(q), an = .07 + .034 * max(0, z) + .0 * u; P.set(x + an * sin(q) * sin(u) * (1 + .1 * z), max(a - .058, a - .01 + (.062 + .022 * max(0, z)) * sin(q) * cos(u)), .11 + .2 * z); }, { nu: 24, nv: 18, color: naranja, hueso: pi, voltea: false, brillo: 1 });
    t.superficie((u, v, P) => { const q = v * PI * .42, z = cos(q), an = .07 + .034 * z; P.set(x + an * 1.02 * sin(q) * sin(u) * (1 + .1 * z), max(a - .058, a - .01 + (.062 + .022 * z) * 1.03 * sin(q) * cos(u)), .112 + .203 * z); }, { nu: 22, nv: 8, color: rojo, hueso: pi, voltea: false, brillo: 1.3 });
    t.superficie((u, v, P) => { const q = v * PI, z = cos(q), an = (.078 + .036 * max(0, z)) * sin(q); P.set(x + an * sin(u), a - .066 + .012 * cos(u), .11 + .21 * z); }, { nu: 18, nv: 14, color: "#fff4dc", hueso: pi, voltea: false });
    for (const z of [.03, .07, .11]) t.guia([-1, 0, 1].map(q => ({ p: [x + q * .03, a + .062 - z * .1 - abs(q) * .012, z + q * .01], r: .006 })), { color: blanco, hueso: pi, nu: 6, nv: 6 }); pompon(new THREE.Vector3(x, a + .095, .235), .03, oro, () => [[pi, 1]]);
  }
  for (const [l, s] of [["I", 1], ["D", -1]]) {
    const x = s * m.hx, k = m.hy - m.bz, a = k - m.an, c = s > 0 ? azul : rojo, an = h["ante" + l], M = h["mano" + l], D = h["dedos" + l], F = h["punta" + l];
    t.tubo(anillos([[m.hy + .1, .01, .01, x], [m.hy + .085, .07, .07, x], [m.hy + .02, .11, .112, x], [m.hy - .08, .098, .1, x], [m.hy - .2, .072, .074, x], [k, .062, .066, x], [k - .12, .07, .072, x], [k - .25, .086, .088, x], [a + .08, .108, .11, x], [a + .05, .104, .106, x], [a + .035, .06, .06, x]]), { color: c, otro: crema, raya: (u, v, P) => (m.hy - P.y) * 8.6 + .6, pesos: limbo(h["brazo" + l], an, k, .075), ropa: 1, nv: 44, nu: 20 });
    for (const q of [0, 1]) t.superficie((u, v, P) => { const e = .045 + v * .085, o = sin(u * 8) * .02 * v; P.set(x + e * sin(u), a + .05 - v * .035 + o - q * .006, e * cos(u)); }, { nu: 48, nv: 3, color: q ? "#c9b8c8" : blanco, hueso: an, voltea: !q });
    /* antebrazo y manos de hueso: dos varillas, nudillos y garras de tres falanges */
    for (const z of [-.016, .018]) t.guia([{ p: [x, a + .05, z * 1.3], r: .014 }, { p: [x, a + .0, z], r: .0115 }, { p: [x, a - .04, z * 1.1], r: .016 }], { color: hueso2, hueso: M, nu: 8, nv: 8, ref: [1, 0, 0] }); t.elipsoide([x, a - .035, 0], [.028, .022, .042], { color: hueso, hueso: M, nu: 12, nv: 8 });
    const y = a - .1; for (let i = 0; i < 4; i++) { const z = -.054 + i * .036, o = (i - 1.5) * .024, L = [.9, 1.06, 1.1, .98][i];
      t.guia([{ p: [x, a - .03, z * .4], r: .012 }, { p: [x, a - .065, z * .8], r: .0095 }, { p: [x, y, z], r: .0185 }], { color: hueso2, hueso: M, nu: 8, nv: 8, ref: [1, 0, 0] });
      t.guia([{ p: [x, y + .004, z], r: .0175 }, { p: [x + s * .006, y - .035 * L, z + o * .5], r: .0105 }, { p: [x + s * .008, y - .075 * L, z + o], r: .0165 }, { p: [x + s * .004, y - .11 * L, z + o * 1.2], r: .0095 }, { p: [x, y - .14 * L, z + o * 1.4], r: .0145 }, { p: [x - s * .012, y - .19 * L, z + o * 1.5], r: .0085 }, { p: [x - s * .03, y - .235 * L, z + o * 1.5], r: .0008 }], { color: hueso, pesos: p => mezcla2(p.y, y - .066, y - .084, D, F), nu: 9, nv: 24, ref: [1, 0, 0] }); }
    t.guia([{ p: [x, a - .03, .03], r: .014 }, { p: [x - s * .006, a - .06, .066], r: .011 }, { p: [x - s * .012, a - .095, .09], r: .0155 }, { p: [x - s * .02, a - .14, .102], r: .009 }, { p: [x - s * .032, a - .185, .104], r: .0008 }], { color: hueso2, hueso: M, nu: 8, nv: 16, ref: [1, 0, 0] });
  }
  /* la cabeza es un globo: gota, nudo y costuras */
  const c = [0, 2.1, .01], r = [.226, .262, .226], glob = k => (u, v, P) => { const q = v * PI, s = sin(q), e = (1 - pow(v, 4) * .16) * k; P.set(c[0] + r[0] * e * s * sin(u), c[1] + r[1] * k * cos(q), c[2] + r[2] * e * s * cos(u)); };
  t.superficie(glob(1), { nu: 44, nv: 34, color: "#ffb52b", hueso: h.cabeza, voltea: true, brillo: 1.5 }); t.superficie((u, v, P) => { const e = .018 + v * .03 + .006 * sin(u * 7) * v; P.set(e * sin(u), 1.848 - v * .03, .01 + e * cos(u)); }, { nu: 28, nv: 3, color: "#e88a10", hueso: h.cabeza, voltea: true });
  t.elipsoide([0, 2.085, .252], [.046, .045, .042], { color: "#ff1e38", hueso: h.cabeza, nu: 18, nv: 14, brillo: 1.5 });
  /* mechones de payaso a los lados: le dan silueta sin tapar el globo */
  for (const s of [-1, 1]) [[.235, 2.1, -.01, .062], [.27, 2.16, -.045, .055], [.262, 2.045, -.045, .056], [.31, 2.1, -.07, .05], [.225, 2.2, -.05, .046], [.222, 2.0, -.03, .042], [.245, 2.11, -.12, .058]].forEach(([x, y, z, g], i) => t.superficie((u, w, P) => { const th = w * PI, o = 1 + .1 * sin(u * 5 + i) * sin(th * 4 + i); P.set(s * x + g * o * sin(th) * sin(u), y + g * o * cos(th), z + g * o * sin(th) * cos(u)); }, { nu: 18, nv: 12, color: i % 3 ? "#e0143a" : "#ff2c50", hueso: h.cabeza, ropa: 2, voltea: true }));
  return { g: t.geometria(), cara: { fn: glob(1.01), lx: 1.14, v0: .24, v1: .87 } };
}
