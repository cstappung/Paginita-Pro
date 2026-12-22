/* Las piezas del modo Navidad. Cada una arma su escena en el taller `k` y
   dice su tamaño en píxeles (al doble de lo que mide en la página). */
import { THREE } from "../taller.js";
import { enFoto } from "./estudio.js";

const ROJO = "#c4182a", ORO = "#e9b44c", CREMA = "#fff4dc", CALIDA = "#ffc766", NIEVE = "#f6faff";
const O_BOLA = { r: .16, b: 1, me: .12 }, O_ORO = { r: .24, me: .45, b: .8 }, O_NIEVE = { r: .92, b: 0 }, O_TELA = { r: .82, b: 0 };
const rad = THREE.MathUtils.degToRad;

/* ---- Follaje: miles de agujas iguales en una sola malla ---- */
function agujas(k, lista, largo, grueso) {
  const g = new THREE.ConeGeometry(grueso, largo, 4); g.translate(0, largo / 2, 0);
  const m = new THREE.InstancedMesh(g, k.m("#fff", { r: .7, b: .1 }), lista.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), arriba = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  lista.forEach(([p, d, s, col], i) => { q.setFromUnitVectors(arriba, d.clone().normalize()); M.compose(p, q, new THREE.Vector3(1, s, 1)); m.setMatrixAt(i, M); m.setColorAt(i, c.set(col)); });
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
}
const VERDES = ["#0f4527", "#17603a", "#1f7446", "#2c8a55", "#3f9f68", "#195c40"];
/* Una rama a lo largo de una curva: puntos → agujas que salen hacia todos
   lados, inclinadas hacia la punta. `nev`: cuántas traen escarcha. */
function rama(k, curva, o = {}) {
  const az = k.azar(o.s || 3), n = o.n || 1500, lista = [], X = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i < n; i++) {
    const t = (i + az()) / n, p = curva.getPointAt(Math.min(1, t)), T = curva.getTangentAt(Math.min(1, t)), N = new THREE.Vector3(0, 0, 1), B = new THREE.Vector3().crossVectors(T, N), a = az() * 6.283;
    const d = N.multiplyScalar(Math.cos(a)).add(B.multiplyScalar(Math.sin(a))).add(T.multiplyScalar((az() - .25) * 1.5)); d.y -= .15;
    lista.push([p, d, (.65 + az() * .6) * (o.punta ? Math.min(1, (1 - t) * 4 + .3) : 1), az() < (o.nev ?? .06) ? "#dfeee9" : VERDES[az() * VERDES.length | 0]]);
  }
  return agujas(k, lista, o.l || .3, o.g || .016);
}
const curva = pts => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));

function bola(k, r, c, pos, o = {}) {
  return k.p(k.g(k.esf(r, c, [0, 0, 0], 1, { ...O_BOLA, ...o }), k.cil(r * .24, r * .27, r * .26, ORO, [0, r * 1.06, 0], [0, 0, 0], O_ORO), k.toro(r * .13, r * .035, ORO, [0, r * 1.28, 0], [0, 0, 0], O_ORO)), pos);
}
/* Un moño de cinta: dos orejas, el nudo y dos colas, con canto dorado. */
function mono(k, s, pos, rot = [0, 0, 0], c = ROJO) {
  const cinta = (pts, an, col, z = 0) => {   // cinta plana que sigue una curva en el plano xy
    const cv = curva(pts), n = 40, P = [], I = [], w = [-an, an];
    for (let i = 0; i <= n; i++) { const p = cv.getPoint(i / n); w.forEach(q => P.push(p.x, p.y + q * .16, p.z + q + z)); }
    for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return k.malla(g, col, { r: .5, b: .35, lados: 1 });
  };
  const oreja = q => k.g(
    k.trazo("M0 0C-14-34-62-46-78-22-86-8-82 14-70 22-44 34-12 16 0 0Z", 16, c, [q * .42, .06, 0], [0, q > 0 ? 180 : 0, 0], { bis: 8, r: .5, b: .35, s: .0095 }),
    k.trazo("M0 0C-14-20-44-28-56-14-60-4-58 8-50 12-32 18-10 10 0 0Z", 10, "#7d0d1a", [q * .4, .05, .13], [0, q > 0 ? 180 : 0, 0], { bis: 3, r: .7, s: .0085 }));
  const cola = q => k.trazo("M0 0C-10 30-26 56-34 92L-16 84-4 98C2 60 14 34 14 4Z", 6, c, [q * .22, -.5, -.05], [0, q > 0 ? 180 : 0, q * 6], { bis: 4, r: .5, b: .35, s: .0088 });
  return k.p(k.g(oreja(-1), oreja(1), cola(-1), cola(1), k.esf(.17, c, [0, .03, .12], [1, 1.08, .8], { r: .45, b: .4 }), k.toro(.15, .02, ORO, [0, .03, .16], [0, 90, 0], O_ORO)), pos, rot, s);
}

/* ---- Abetos nevados: pisos de falda ondulada, con la nieve encima ---- */
function falda(r, h, lobulos, cae, fase, borde = .13) {
  const nr = 7, na = lobulos * 8, P = [], I = [];
  for (let i = 0; i <= nr; i++) for (let j = 0; j < na; j++) {
    const u = i / nr, a = j / na * 6.2832, on = Math.cos(a * lobulos + fase), R = r * u * (1 + borde * on * u), y = h * Math.pow(1 - u, 1.25) - cae * u * u * (.5 + .5 * on);
    P.push(Math.cos(a) * R, y, Math.sin(a) * R);
  }
  for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = i * na + j, b = i * na + (j + 1) % na; I.push(a, b, a + na, b, b + na, a + na); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function abeto(k, s, pos, o = {}) {
  const n = o.pisos || 5, c = o.c || "#1d5a41", g = k.g(k.cil(.11, .16, .6, "#5b3a26", [0, .2, 0], [0, 0, 0], O_TELA));
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), r = 1.02 - u * .72, h = .82 - u * .16, y = .38 + i * (2.35 / n), f = i * 1.7 + (o.f || 0), L = 11 - i;
    g.add(k.malla(falda(r, h, L, .16, f), c, { r: .85, b: 0, lados: 1 }, [0, y, 0]));
    if (o.nieve !== 0) g.add(k.malla(falda(r * .9, h * .96, L, .1, f, .24), NIEVE, { ...O_NIEVE, lados: 1 }, [0, y + .07, 0]));
  }
  return k.p(g, pos, [0, o.g || 0, 0], s);
}
/* El árbol grande, con luces en espiral, bolas y estrella. */
function arbolNavidad(k, s, pos, o = {}) {
  const g = k.g(k.cil(.16, .2, .7, "#5b3a26", [0, .2, 0], [0, 0, 0], O_TELA)), n = 7, az = k.azar(9), H = 3.5;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), r = 1.35 - u * 1.02, h = .86 - u * .2, y = .42 + i * (H / n), f = i * 1.3, L = 14 - i;
    g.add(k.malla(falda(r, h, L, .17, f), i % 2 ? "#1c6a43" : "#17593a", { r: .8, b: .05, lados: 1 }, [0, y, 0]), k.malla(falda(r * .8, h * .93, L, .07, f, .3), NIEVE, { ...O_NIEVE, lados: 1 }, [0, y + .06, 0]));
    const m = Math.max(4, Math.round(12 * r / 1.3));
    for (let j = 0; j < m; j++) { const a = (j + (i % 2) * .5) / m * 6.283, col = [ROJO, ORO, "#f7e6c4", "#2c6fa8"][(i * 2 + j) % 4]; g.add(k.esf(.085 - u * .025, col, [Math.cos(a) * r * .97, y - .1, Math.sin(a) * r * .97], 1, O_BOLA)); }
  }
  for (let i = 0; i < 96; i++) { const u = i / 95, a = u * 6.283 * 7, r = (1.3 - u * 1.18) * .93, y = .52 + u * H * .98; g.add(k.esf(.036, CALIDA, [Math.cos(a) * r, y, Math.sin(a) * r], 1, { e: o.noche ? 3.2 : 1.3, ec: "#ffb545", sinSombra: 1 })); }
  g.add(k.trazo("M0-50 14.7-20.2 47.6-15.5 23.8 7.7 29.4 40.5 0 25-29.4 40.5-23.8 7.7-47.6-15.5-14.7-20.2Z", 14, "#ffd257", [0, H + 1.02, 0], [0, -12, 0], { bis: 6, r: .25, me: .2, b: 1, s: .0068, e: o.noche ? .9 : .25, ec: "#ffb52e" }));
  return k.p(g, pos, [0, o.g || 0, 0], s);
}
const regalo = (k, w, h, c, cinta, pos, ry = 0) => k.p(k.g(k.caja(w, h, w, c, [0, h / 2, 0], [0, 0, 0], { rd: .04, r: .55 }), k.caja(w * 1.06, h * .2, w * 1.06, c, [0, h * .93, 0], [0, 0, 0], { rd: .04, r: .55 }), k.caja(w * .17, h * 1.05, w * 1.08, cinta, [0, h * .52, 0], [0, 0, 0], { rd: .02, ...O_ORO, me: .15 }), k.caja(w * 1.08, h * 1.05, w * .17, cinta, [0, h * .52, 0], [0, 0, 0], { rd: .02, ...O_ORO, me: .15 }), [-1, 1].map(q => k.toro(w * .15, w * .045, cinta, [q * w * .15, h * 1.14, 0], [0, 25 * q, q * 30], { ...O_ORO, me: .15 })), k.esf(w * .07, cinta, [0, h * 1.08, 0])), pos, [0, ry, 0]);
function munecoNieve(k, s, pos, ry = 0) {
  return k.p(k.g(k.esf(.62, NIEVE, [0, .5, 0], [1, .92, 1], O_NIEVE), k.esf(.45, NIEVE, [0, 1.28, 0], [1, .95, 1], O_NIEVE), k.esf(.33, NIEVE, [0, 1.92, 0], 1, O_NIEVE),
    [-1, 1].map(q => k.esf(.042, "#1c1b22", [q * .12, 2, .29], 1, { r: .2, b: 1 })), k.cil(.004, .055, .34, "#f0862e", [0, 1.91, .46], [90, 0, 0], { r: .6 }),
    [-.13, -.07, 0, .07, .13].map(x => k.esf(.022, "#1c1b22", [x, 1.8 + x * x * 2.2, .31])), [1.44, 1.24, 1.04].map((y, i) => k.esf(.045, "#1c1b22", [0, y, .43 - i * -.03 + (i === 2 ? .02 : 0)], 1, { r: .2, b: 1 })),
    k.toro(.3, .085, ROJO, [0, 1.6, 0], [90, 0, 0], O_TELA), k.caps(.08, .42, ROJO, [.2, 1.32, .4], [-8, 0, 12], O_TELA),
    k.cil(.4, .4, .05, "#23222b", [0, 2.18, 0], [0, 0, -6], O_TELA), k.cil(.25, .27, .42, "#23222b", [.02, 2.4, 0], [0, 0, -6], O_TELA), k.cil(.276, .28, .09, ROJO, [.01, 2.25, 0], [0, 0, -6], O_TELA),
    [-1, 1].map(q => k.g(k.tubo([[q * .4, 1.36, 0], [q * .72, 1.62, .05], [q * .98, 1.72, .08]], .03, "#5b3a26", [0, 0, 0], [0, 0, 0], O_TELA), k.tubo([[q * .78, 1.64, .05], [q * .86, 1.86, .06]], .02, "#5b3a26", [0, 0, 0], [0, 0, 0], O_TELA)))), pos, [0, ry, 0], s);
}
/* Un techo a dos aguas con un manto grueso de nieve que cuelga del alero. */
function techo(k, w, h, d, y, o = {}) {
  const a = Math.atan2(h, w / 2), L = Math.hypot(w / 2, h) + .32, g = new THREE.Group(), az = k.azar(o.s || 5);
  for (const q of [-1, 1]) {
    const cx = q * (w / 4 + .06), cy = y + h / 2 - .02;
    g.add(k.caja(L, .1, d + .5, o.c || "#7a3b2a", [cx, cy, 0], [0, 0, -q * a * 57.2958], { rd: .03 }));
    g.add(k.caja(L * .985, .24, d + .6, NIEVE, [cx + q * Math.sin(a) * .13, cy + Math.cos(a) * .15, 0], [0, 0, -q * a * 57.2958], { rd: .115, ...O_NIEVE }));
    for (let i = 0; i < 7; i++) { const z = (i / 6 - .5) * (d + .35), r = .1 + az() * .08; g.add(k.esf(r, NIEVE, [q * (w / 2 + .15), y - .14 - az() * .03, z], [1, 1.1 + az() * .7, 1.35], O_NIEVE)); }
  }
  g.add(k.caps(.15, d + .3, NIEVE, [0, y + h + .16, 0], [90, 0, 0], O_NIEVE)); return g;
}
const ventana = (k, w, h, pos, ry, noche) => k.p(k.g(k.caja(w + .14, h + .14, .08, "#f3e6cf", [0, 0, 0], [0, 0, 0], { rd: .03 }), k.caja(w, h, .05, "#ffb84a", [0, 0, .04], [0, 0, 0], { rd: .02, e: noche ? .95 : .3, ec: "#ff8a1c" }), k.caja(.045, h, .04, "#f3e6cf", [0, 0, .08]), k.caja(w, .045, .04, "#f3e6cf", [0, 0, .08]), k.caps(.05, w, NIEVE, [0, -h / 2 - .06, .09], [0, 0, 90], O_NIEVE)), pos, [0, ry, 0]);
function corona(k, r, pos, rot = [0, 0, 0]) {
  const P = Array.from({ length: 24 }, (_, i) => new THREE.Vector3(Math.cos(i / 24 * 6.283) * r, Math.sin(i / 24 * 6.283) * r, 0));
  return k.p(k.g(rama(k, new THREE.CatmullRomCurve3(P, true), { n: 900, l: r * .42, g: r * .03, s: 5 }), Array.from({ length: 9 }, (_, i) => k.esf(r * .11, i % 3 ? ROJO : ORO, [Math.cos(i * .698 + .3) * r, Math.sin(i * .698 + .3) * r, r * .28], 1, O_BOLA)), mono(k, r * .72, [0, -r * .95, r * .35])), pos, rot);
}
/* Una cabaña de troncos. */
function cabana(k, s, pos, ry, noche) {
  const w = 3, d = 2.5, h = 1.5, g = new THREE.Group(), T = ["#8a5230", "#97603a", "#7d4728"];
  for (let i = 0; i < 7; i++) { const y = .13 + i * .215; g.add(k.caps(.125, w + .25, T[i % 3], [0, y, d / 2], [0, 0, 90], O_TELA), k.caps(.125, w + .25, T[(i + 1) % 3], [0, y, -d / 2], [0, 0, 90], O_TELA), k.caps(.125, d + .25, T[(i + 1) % 3], [w / 2, y + .06, 0], [90, 0, 0], O_TELA), k.caps(.125, d + .25, T[i % 3], [-w / 2, y + .06, 0], [90, 0, 0], O_TELA)); }
  g.add(k.caja(w - .1, h, d - .1, "#6b3f25", [0, h / 2, 0]));
  for (let i = 0; i < 6; i++) g.add(k.caps(.115, Math.max(.05, w * (1 - (i + .6) / 6.6)), T[i % 3], [0, h + .12 + i * .2, d / 2 - .02], [0, 0, 90], O_TELA));
  g.add(techo(k, w + .35, 1.42, d, h + .02, { s: 4 }));
  g.add(k.caja(.72, 1.12, .1, "#a12a2a", [-.05, .58, d / 2 + .12], [0, 0, 0], { rd: .05 }), k.esf(.045, ORO, [.2, .56, d / 2 + .2], 1, O_ORO), corona(k, .2, [-.05, .8, d / 2 + .2]));
  g.add(ventana(k, .5, .5, [-.98, .84, d / 2 + .13], 0, noche), ventana(k, .5, .5, [.92, .84, d / 2 + .13], 0, noche), ventana(k, .34, .34, [0, h + .5, d / 2 + .1], 0, noche), ventana(k, .7, .5, [w / 2 + .13, .86, 0], 90, noche));
  g.add(k.caja(.46, 1.2, .46, "#8d8f9a", [.85, h + 1.12, -.45], [0, 0, 0], { rd: .05, r: .9 }), k.caja(.58, .16, .58, NIEVE, [.85, h + 1.76, -.45], [0, 0, 0], { rd: .07, ...O_NIEVE }));
  /* Luces de colores por el alero del frente. */
  for (const q of [-1, 1]) for (let i = 0; i < 8; i++) { const u = (i + .5) / 8; g.add(k.esf(.055, [ROJO, "#ffd257", "#3fae6a", "#4aa8e0"][i % 4], [q * (w / 2 + .32) * u, h + 1.36 - u * 1.42, d / 2 + .34], [1, 1.35, 1], { e: noche ? 1.8 : .5, b: 1, r: .2, sinSombra: 1 })); }
  if (noche) g.add(k.punto("#ff9d3c", 5, [0, .8, d / 2 + 1.1], 6));
  return k.p(g, pos, [0, ry, 0], s);
}
function casita(k, s, pos, ry, c, noche, o = {}) {
  const w = o.w || 1.5, h = o.h || 1.1, d = 1.4;
  return k.p(k.g(k.caja(w, h, d, c, [0, h / 2, 0], [0, 0, 0], { rd: .05, r: .8 }), k.trazo(`M0 0L${w * 50} ${w * 44}L${-w * 50} ${w * 44}Z`, d * 92, c, [0, h + w * .2, 0], [0, 0, 0], { bis: 2, r: .8, s: .01 }), techo(k, w + .1, w * .46, d, h, { s: 3, c: "#6d4536" }), ventana(k, .28, .34, [-w * .24, h * .56, d / 2 + .03], 0, noche), ventana(k, .28, .34, [w * .24, h * .56, d / 2 + .03], 0, noche), k.caja(.26, .5, .06, "#7a3b2a", [0, .26, d / 2 + .02]), o.torre ? k.g(k.caja(.6, 2.1, .6, c, [0, 1.05, .5], [0, 0, 0], { rd: .04 }), k.cil(.01, .52, 1, "#4e6b7a", [0, 2.6, .5], [0, 45, 0], { n: 4 }), k.cil(.01, .42, .7, NIEVE, [0, 2.86, .5], [0, 45, 0], { n: 4, ...O_NIEVE }), ventana(k, .2, .3, [0, 1.6, .82], 0, noche)) : null), pos, [0, ry, 0], s);
}
/* Suelo de nieve: una malla con lomas; `f(x, z)` da la altura. */
function suelo(k, f, x0, x1, z0, z1, nx, nz, c = NIEVE) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const m = k.malla(g, c, { ...O_NIEVE, lados: 1 }); return m;
}

/* ---- El valle: el fondo fijo de la página ----
   Lo del medio queda detrás de los textos: por eso es nieve lisa y bosque
   lejano. Lo que se mira está a los lados. */
function valle(k, noche) {
  const alt = (x, z) => .5 * Math.sin(x * .16 + 1) * Math.cos(z * .13) + .22 * Math.sin(x * .45 + z * .3) + Math.max(0, -z - 6) * .1 + .035 * (Math.abs(x) - 4) * (Math.abs(x) > 4 ? 1 : 0);
  k.escena.fog = new THREE.Fog(noche ? "#16283f" : "#d8e8f4", 26, noche ? 96 : 104);
  k.pon(suelo(k, alt, -70, 70, -62, 14, 180, 110, noche ? "#93a5c4" : NIEVE));
  /* La cordillera. */
  const az = k.azar(21);
  for (let i = 0; i < 15; i++) {
    const x = -62 + i * 8.9 + az() * 4, h = 8 + az() * 8, r = 9 + az() * 5, g = new THREE.ConeGeometry(r, h, 40, 14), p = g.attributes.position, C = [], cN = new THREE.Color(noche ? "#c3d5ee" : "#fbfdff"), cR = new THREE.Color(noche ? "#41597c" : "#9db8cf"), t = new THREE.Color();
    for (let j = 0; j < p.count; j++) { const X = p.getX(j), Y = p.getY(j), Z = p.getZ(j), a = Math.atan2(Z, X), d = 1 + .16 * Math.sin(a * 5 + i * 2) + .1 * Math.sin(a * 11 + Y * .8) + .05 * Math.sin(Y * 2.6 + a * 7); p.setX(j, X * d); p.setZ(j, Z * d); t.copy(cR).lerp(cN, Math.min(1, Math.max(0, (Y / h + .5) * 1.7 - .25 + .35 * Math.sin(a * 9 + i)))); C.push(t.r, t.g, t.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
    const m = k.malla(g, "#fff", { r: .95, b: 0 }, [x, h / 2 + 3.2, -58 - az() * 8]); m.material.vertexColors = true; m.castShadow = false; k.pon(m);
  }
  const V = noche ? ["#1b4a45", "#173f3f", "#20534a"] : ["#2b6b50", "#245f49", "#35795b"];
  const pon = (x, z, s, o = {}) => k.pon(abeto(k, s, [x, alt(x, z) - .1, z], { g: az() * 360, f: az() * 6, c: V[az() * 3 | 0], ...o }));
  for (let i = 0; i < 46; i++) { const x = -46 + i * 2.05 + az() * 1.5; pon(x, -36 - az() * 9, 1.5 + az() * .9, { pisos: 4 }); }
  for (let i = 0; i < 16; i++) { const q = i % 2 ? 1 : -1; pon(q * (11 + az() * 17), -14 - az() * 13, 1.35 + az() * .7); }
  /* El pueblo, al fondo a la izquierda y a la derecha del centro. */
  const C = noche ? ["#6d5b6e", "#54627f", "#7a5a55", "#4f6a70"] : ["#e9c9a0", "#cf8f7a", "#9fc0cf", "#ecd9b4"];
  [[-9.5, -24, 1.35, 14], [-6.6, -27, 1.25, -10], [-12.6, -26, 1.3, 24], [7.4, -25, 1.3, -16], [10.4, -27, 1.35, 8], [13.6, -25, 1.25, -24]].forEach(([x, z, s, r], i) => k.pon(casita(k, s, [x, alt(x, z) - .1, z], r, C[i % 4], noche)));
  k.pon(casita(k, 1.6, [-3.9, alt(-3.9, -29) - .1, -29], 6, C[3], noche, { torre: 1, w: 1.7 }));
  /* Los lados: la cabaña con sus abetos y el árbol grande. */
  k.pon(cabana(k, 1.02, [-9.7, alt(-9.7, -3) - .06, -3], 26, noche));
  pon(-12.4, -6.4, 2.3); pon(-8.3, -8.6, 1.75); pon(-12.2, -.4, 1.5); pon(-10.6, 1.4, .8); pon(-7.2, -.6, .62, { pisos: 4 });
  k.pon(arbolNavidad(k, 1.24, [9.75, alt(9.75, -2.4) - .06, -2.4], { noche, g: 20 }));
  pon(12.6, -6.4, 2.2); pon(12.1, -.6, 1.35); pon(7.6, -8.8, 1.5);
  k.pon(munecoNieve(k, .74, [7.7, alt(7.7, .1) - .04, .1], 10));
  [[.62, .5, ROJO, ORO, 8.75, .5, 20], [.48, .62, "#f3e6cf", ROJO, 9.5, .9, -12], [.7, .42, "#1f6b45", ORO, 10.4, .7, 30], [.44, .44, "#2c6fa8", CREMA, 11.05, .5, 8]].forEach(([w, h, c, t, x, z, r]) => k.pon(k.p(regalo(k, w, h, c, t, [0, 0, 0], r), [x, alt(x, z) - .03, z])));
  if (noche) { k.pon(k.punto("#ff9d3c", 13, [9.4, 2.6, 1.4], 11), k.punto("#ff9d3c", 9, [-6.4, 4, -22], 9), k.punto("#ff9d3c", 9, [-10.8, 4, -22.4], 9), k.punto("#ff9d3c", 9, [9.6, 4, -22.6], 9)); k.neon = .3; }
  if (!noche) k.brillo = 1.12;
  k.cam = { p: [0, 4.6, 19], a: [0, 3.5, -8], fov: 25 };
  k.luz = noche ? { dir: [9, 13, 4], color: "#b9cdf2", f: .5, cupula: .34, cielo: "#6f8dbd", radio: 1.6, amb: .05, alcance: 25, hacia: [0, 0, -9], mapa: 2048 } : { dir: [-9, 11, 8], color: "#fff0dc", f: 1.55, cupula: 1.25, cielo: "#cfe3ff", radio: 1.8, amb: .3, alcance: 25, hacia: [0, 0, -9], mapa: 2048 };
}

/* ---- La guirnalda de la cabecera ----
   Un tramo de 8 unidades = 480 px de página que se repite sin costura: por
   eso todo va tres veces y la cámara no tiene perspectiva. */
const P = 8, comba = x => -.34 * Math.abs(Math.sin(x / P * 2 * Math.PI)) ;
const FOQUITOS = Array.from({ length: 16 }, (_, i) => { const x = -P / 2 + (i + .5) * P / 16; return [x, comba(x) + [.13, -.17, .03, -.1][i % 4], .34]; });
function guirnalda(k) {
  const pts = []; for (let i = 0; i <= 96; i++) { const x = -P * 1.5 + i / 96 * P * 3; pts.push([x, comba(x), 0]); }
  /* El mismo azar en los tres tramos. */
  const c = curva(Array.from({ length: 65 }, (_, i) => { const x = -P / 2 + i / 64 * P; return [x, comba(x), 0]; }));
  for (const q of [-1, 0, 1]) {
    const g = k.g(rama(k, c, { n: 5200, l: .34, g: .014, s: 11, nev: .05 }));
    const az = k.azar(4);
    for (let i = 0; i < 12; i++) { const x = -P / 2 + (i + .5) * P / 12, col = [ROJO, ORO, "#8f1020", CREMA][i % 4]; if (Math.abs(x) < .4) continue; g.add(k.esf(.1 + az() * .055, col, [x, comba(x) - .1 - az() * .13, .24], 1, O_BOLA)); }
    for (let i = 0; i < 9; i++) { const x = -P / 2 + (i + .28) * P / 9, y = comba(x) + .1 - az() * .1; [[0, 0], [.07, .03], [.03, -.06]].forEach(([a, b]) => g.add(k.esf(.042, "#d8202f", [x + a, y + b, .29], 1, { r: .2, b: 1 }))); }
    FOQUITOS.forEach(p => g.add(k.esf(.05, "#ffe2a0", p, [1, 1.3, 1], { e: .85, ec: "#ff9a24", sinSombra: 1 })));
    g.add(mono(k, .56, [0, .05, .42]), mono(k, .56, [P / 2, .05, .42]));
    g.position.x = q * P; k.pon(g);
  }
  k.orto = P; k.cam = { p: [0, -.28, 20], a: [0, -.28, 0] };
  k.luz = { dir: [-3, 7, 8], color: "#fff0da", f: 2.2, cupula: 1.2, cielo: "#dfe9ff", radio: 1.4, amb: .5, alcance: 6.5, normal: .012 };
}
/* Solo el resplandor de la mitad de los foquitos: dos capas que se turnan. */
const destello = par => (k, W, H) => {
  k.orto = P; k.cam = { p: [0, -.28, 20], a: [0, -.28, 0] };
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  FOQUITOS.forEach((p, i) => { if (i % 2 !== par) return; for (const d of [-P, 0, P]) { const [a, b] = enFoto(k, W, H, [p[0] + d, p[1], p[2]]), g = x.createRadialGradient(a, b, 0, a, b, 44); g.addColorStop(0, "rgba(255,246,214,1)"); g.addColorStop(.12, "rgba(255,224,150,.85)"); g.addColorStop(.35, "rgba(255,186,84,.32)"); g.addColorStop(1, "rgba(255,160,50,0)"); x.fillStyle = g; x.fillRect(a - 44, b - 44, 88, 88); } });
  return c;
};

/* ---- El trineo ---- */
function reno(k, pos, fase, guia) {
  const c = "#9a6236", c2 = "#7c4a27", pata = (x, z, a, b) => k.p(k.g(k.caps(.075, .34, c, [0, -.2, 0], [0, 0, 0], O_TELA), k.p(k.g(k.caps(.055, .36, c2, [0, -.2, 0], [0, 0, 0], O_TELA), k.esf(.07, "#33241c", [0, -.42, 0], [1.1, .8, 1])), [0, -.4, 0], [0, 0, b])), [x, -.14, z], [0, 0, a]);
  const cuerno = q => k.p(k.g(k.tubo([[0, 0, 0], [-.1, .26, q * .1], [-.02, .52, q * .2], [.12, .7, q * .24]], .028, "#e8d3ae", [0, 0, 0], [0, 0, 0], O_TELA), k.tubo([[-.09, .24, q * .1], [.12, .4, q * .15]], .022, "#e8d3ae", [0, 0, 0], [0, 0, 0], O_TELA), k.tubo([[-.03, .48, q * .18], [-.2, .66, q * .2]], .022, "#e8d3ae", [0, 0, 0], [0, 0, 0], O_TELA)), [.78, .98, q * .07]);
  return k.p(k.g(k.caps(.29, .72, c, [0, 0, 0], [0, 0, 90], { s: [1, 1, .9], ...O_TELA }), k.esf(.2, "#ead7bb", [.36, -.1, 0], [1, .9, .95], O_TELA), k.caps(.15, .42, c, [.55, .4, 0], [0, 0, -38], O_TELA), k.esf(.2, c, [.82, .78, 0], [1.05, 1, .9], O_TELA), k.caps(.115, .18, "#b98254", [1.04, .7, 0], [0, 0, 78], O_TELA),
    k.esf(guia ? .1 : .06, guia ? "#ff2d2d" : "#2a1c18", [1.22, .73, 0], 1, guia ? { e: .55, ec: "#ff1d1d", b: 1 } : { b: 1, r: .2 }), [-1, 1].map(q => k.g(k.esf(.03, "#17131f", [.93, .85, q * .15], 1, { r: .1, b: 1 }), k.esf(.07, c2, [.7, .93, q * .2], [.6, 1.3, .5], O_TELA, [q * 35, 0, 20]), cuerno(q))),
    k.esf(.1, "#f3e6cf", [-.7, .13, 0], [1, 1.2, 1], O_TELA), k.toro(.31, .035, ROJO, [.2, 0, 0], [0, 90, 0], O_TELA), k.toro(.2, .035, ROJO, [.5, .28, 0], [0, 90, 38], O_TELA), k.esf(.055, ORO, [.56, .08, 0], 1, O_ORO),
    pata(.4, .13, 62 + fase, -78), pata(.42, -.13, 34 + fase, -58), pata(-.42, .13, -48 - fase, -26), pata(-.4, -.13, -28 - fase, -30)), pos, [0, 0, 5]);
}
function trineo(k) {
  k.pon(reno(k, [4.55, .62, 0], 4, true), reno(k, [2.35, .42, 0], -8), reno(k, [.2, .2, 0], 6));
  for (const z of [.3, -.3]) k.pon(k.tubo([[-2.3, .1, z], [-1, .02, z], [.2, .22, z], [2.4, .44, z], [4.7, .66, z]], .022, "#7d1420", [0, 0, 0], [0, 0, 0], O_TELA));
  const caja = "M-150-40C-160-10-150 40-110 52L60 52C96 50 112 18 116-24 118-44 134-52 140-40 146-28 134-22 130-30C112-26 96-20 70-4 30 10-40 4-70-14-96-30-110-70-150-40Z";
  k.pon(k.trazo(caja, 96, "#c01a2b", [-3.55, .05, 0], [0, 0, 0], { bis: 7, r: .3, b: 1, s: .0098 }), k.trazo(caja, 104, ORO, [-3.55, .02, 0], [0, 0, 0], { bis: 1, ...O_ORO, s: [.0101, .0024, .0098] }));
  for (const z of [.46, -.46]) k.pon(k.tubo([[-5.1, -.72, z], [-4.2, -.84, z], [-2.6, -.84, z], [-1.7, -.72, z], [-1.42, -.36, z], [-1.62, -.16, z]], .045, ORO, [0, 0, 0], [0, 0, 0], O_ORO), k.cil(.03, .03, .42, ORO, [-4.3, -.62, z], [0, 0, 0], O_ORO), k.cil(.03, .03, .42, ORO, [-2.8, -.62, z], [0, 0, 0], O_ORO));
  /* El saco y los regalos. */
  k.pon(k.torno([[0, -.7], [.62, -.62], [.78, -.1], [.6, .42], [.26, .66], [.3, .8]], "#7b4a2a", [-4.35, .78, 0], [0, 0, 10], O_TELA), k.toro(.27, .05, ORO, [-4.47, 1.42, 0], [80, 0, 10], O_ORO), k.p(regalo(k, .46, .4, "#1f6b45", ORO, [0, 0, 0], 20), [-4.75, 1.36, .1], [0, 0, 18]), k.p(regalo(k, .36, .46, "#f3e6cf", ROJO, [0, 0, 0], -14), [-4.3, 1.42, -.1], [0, 0, -10]));
  /* Papá Noel saludando. */
  k.pon(k.esf(.55, ROJO, [-3.05, .72, 0], [1, 1.08, .95], O_TELA), k.toro(.54, .06, "#1d1a22", [-3.05, .56, 0], [90, 0, 0], O_TELA), k.esf(.3, "#f2b98f", [-3, 1.46, 0], 1, { r: .6 }), k.esf(.3, "#fff", [-2.93, 1.27, 0], [.95, 1.05, 1.02], O_NIEVE), k.esf(.2, "#fff", [-2.8, 1.12, 0], [.8, 1.2, .9], O_NIEVE), k.esf(.065, "#e79a7c", [-2.7, 1.47, 0]), [-1, 1].map(q => k.esf(.034, "#17131f", [-2.76, 1.57, q * .12], 1, { b: 1, r: .1 })), k.toro(.275, .085, "#fff", [-3.04, 1.65, 0], [90, 12, 0], O_NIEVE), k.torno([[.29, 0], [.25, .2], [.13, .46], [.02, .6]], ROJO, [-3.05, 1.66, 0], [0, 0, 22], O_TELA), k.esf(.1, "#fff", [-3.32, 2.2, 0], 1, O_NIEVE),
    k.caps(.13, .46, ROJO, [-2.62, 1.18, .42], [0, 0, -48], O_TELA), k.toro(.12, .05, "#fff", [-2.4, 1.38, .42], [0, 90, 42], O_NIEVE), k.esf(.13, "#1f6b45", [-2.3, 1.48, .42], 1, O_TELA));
  k.cam = { p: [.05, 1.2, 30], a: [.05, .66, 0], fov: 7.3 };
  k.luz = { dir: [-3, 9, 9], color: "#fff0da", f: 2.2, cupula: 1.3, cielo: "#dfe9ff", radio: 1.5, amb: .45, alcance: 7 };
}

/* ---- El ramo de la esquina del banner ---- */
function ramo(k) {
  const R = [[205, 2.9], [232, 2.2], [178, 2.5], [262, 2.5], [150, 1.7], [292, 1.7], [218, 3.3], [246, 2.8]];
  R.forEach(([a, l], i) => { const x = Math.cos(rad(a)), y = Math.sin(rad(a)); k.pon(rama(k, curva([[0, 0, 0], [x * l * .5, y * l * .5 + .12, .1], [x * l, y * l, -.05 * i]]), { n: 900, l: .46, g: .022, s: 20 + i, punta: 1, nev: .1 }), k.tubo([[0, 0, 0], [x * l * .9, y * l * .9, 0]], .035, "#4c3220", [0, 0, -.02], [0, 0, 0], O_TELA)); });
  k.pon(bola(k, .46, ROJO, [-1.15, -1.1, .5]), bola(k, .36, ORO, [-.3, -1.55, .55]), bola(k, .32, CREMA, [-1.75, -.35, .5]), bola(k, .26, "#8f1020", [-1.75, -1.75, .3]));
  [[-.75, -.55], [-.58, -.68], [-.72, -.76], [-2.3, -1.05], [-2.16, -1.18], [-.75, -2.25], [-.6, -2.36]].forEach(([x, y]) => k.pon(k.esf(.13, "#d8202f", [x, y, .62], 1, { r: .2, b: 1 })));
  k.pon(mono(k, 1.3, [-.1, -.05, .75], [0, 0, -38]));
  k.cam = { p: [-1.02, -1.02, 20], a: [-1.02, -1.02, 0], fov: 12.6 };
  k.luz = { dir: [-4, 7, 9], color: "#fff0da", f: 2.2, cupula: 1.2, cielo: "#dfe9ff", radio: 1.4, amb: .5, alcance: 5, normal: .015 };
}
/* ---- El gorro que llevan los círculos de las secciones ---- */
function gorro(k) {
  k.pon(k.tubo([[-1.05, 0, .25], [-.5, -.13, .62], [.1, -.17, .74], [.7, -.12, .55], [1.08, 0, .2]], .27, "#fff", [0, 0, 0], [0, 0, 0], O_NIEVE), k.torno([[1.03, 0], [.98, .5], [.72, 1.05], [.42, 1.45], [.1, 1.62], [0, 1.64]], ROJO, [0, -.02, 0], [0, 0, -6], O_TELA), k.tubo([[.05, 1.35, 0], [.55, 1.52, .1], [1, 1.2, .2], [1.2, .78, .3]], .26, ROJO, [0, 0, 0], [0, 0, 0], O_TELA), k.esf(.33, "#fff", [1.25, .58, .36], 1, O_NIEVE));
  const az = k.azar(2); for (let i = 0; i < 60; i++) { const u = i / 59, x = -1.05 + u * 2.13; k.pon(k.esf(.13 + az() * .05, "#fff", [x, -.17 * Math.sin(u * 3.14) + (az() - .5) * .3, .25 + .52 * Math.sin(u * 3.14) + az() * .2], 1, O_NIEVE)); }
  k.cam = { p: [.12, 1.1, 16], a: [.12, .62, 0], fov: 11 };
  k.luz = { dir: [-4, 7, 7], color: "#fff0da", f: 2, cupula: 1.3, cielo: "#dfe9ff", radio: 1.4, amb: .45, alcance: 3 };
}
/* ---- La nieve que se junta sobre las tarjetas ----
   Un cordón de bultos que se afina en las puntas y chorrea un poco por
   delante. 1 unidad = 40 px de página. */
const nieve = (ancho, s) => k => {
  const az = k.azar(s), n = Math.round(ancho * 7), L = ancho / 2 - .35;
  for (let i = 0; i <= n; i++) {
    const u = i / n * 2 - 1, f = Math.pow(1 - Math.pow(Math.abs(u), 2.6), .6), x = u * L, onda = .5 + .3 * Math.sin(u * 4.1 * ancho / 5 + s) + .2 * Math.sin(u * 9.3 + s * 2);
    const r = (.08 + .14 * onda) * f + .03, baja = (.09 + .11 * Math.pow(.5 + .5 * Math.sin(u * 6.3 * ancho / 4.6 + s * 1.7), 2) + .03 * Math.sin(u * 23 + s)) * f;
    k.pon(k.esf(r, NIEVE, [x, .02 + r * .35, 0], [1.5, 1, 1.5], O_NIEVE), k.esf(.1 * f + .03, NIEVE, [x, .02 - baja * .5, .12], [1.5, 1 + baja * 3.4, 1], O_NIEVE));
  }
  for (const [u, l] of [[-.52, .2], [.13, .27], [.61, .17]]) for (let j = 0; j < 6; j++) k.pon(k.esf(.085 - j * .009, NIEVE, [(u + .07 * Math.sin(s * 3)) * L, -.08 - l * j / 5, .15], [1.1, 1.3, 1], O_NIEVE));
  k.brillo = 1.16; k.orto = ancho; k.cam = { p: [0, .06, 20], a: [0, .04, 0] };
  k.luz = { dir: [-3, 8, 5], color: "#fffaf2", f: 1.5, cupula: 1.6, cielo: "#cfe2fb", radio: 1.4, amb: .5, alcance: ancho * .6, normal: .01 };
};
/* ---- La casita de la franja de la tienda ---- */
function tienda(k) {
  const n = false; k.pon(k.esf(2.75, NIEVE, [0, -.68, .1], [1.1, .28, .8], O_NIEVE));
  k.pon(k.caja(2.5, 1.7, 1.7, "#8c2430", [0, .85, 0], [0, 0, 0], { rd: .06, r: .7 }), k.trazo("M0 0L128 112L-128 112Z", 150, "#8c2430", [0, 2.2, 0], [0, 0, 0], { bis: 2, r: .7, s: .01 }), techo(k, 2.75, 1.2, 1.7, 1.68, { s: 4, c: "#5d2a22" }));
  k.pon(ventana(k, .92, .74, [-.55, .92, .9], 0, n), k.caja(.62, 1.12, .1, "#1f5c40", [.7, .58, .88], [0, 0, 0], { rd: .05 }), k.esf(.045, ORO, [.5, .58, .96], 1, O_ORO), corona(k, .17, [.7, .82, .97]), corona(k, .3, [0, 2.16, .94]));
  for (let i = 0; i < 8; i++) k.pon(k.caja(.29, .05, .52, i % 2 ? "#fff6e6" : ROJO, [-1.03 + i * .294, 1.5, 1.1], [28, 0, 0], { rd: .02, r: .7 }), k.cil(.145, .145, .05, i % 2 ? "#fff6e6" : ROJO, [-1.03 + i * .294, 1.37, 1.34], [90, 0, 0], { r: .7 }));
  k.pon(abeto(k, .95, [-2.25, 0, -.35], { f: 1 }), abeto(k, .66, [-1.95, 0, .75], { f: 2, pisos: 4 }), abeto(k, .82, [2.05, 0, -.6], { f: 4 }), munecoNieve(k, .5, [1.95, .02, .8], -12));
  k.pon(regalo(k, .42, .36, "#1f6b45", ORO, [-.95, .04, 1.35], 18), regalo(k, .34, .44, "#f3e6cf", ROJO, [-.45, .04, 1.5], -14), regalo(k, .3, .26, "#2c6fa8", CREMA, [-1.35, .03, 1.6], 30));
  k.pon(k.punto("#ff9d3c", 1.6, [-.5, .9, 1.7], 4));
  k.cam = { p: [2.6, 3.1, 15], a: [0, 1.32, 0], fov: 18.6 };
  k.luz = { dir: [-5, 9, 6], color: "#ffeeda", f: 1.9, cupula: 1.2, cielo: "#cfe0ff", radio: 1.5, amb: .36, alcance: 5 };
}
/* El regalo que se toca y hace pasar a Papá Noel. */
function sorpresa(k) {
  k.pon(regalo(k, 1.5, 1.2, ROJO, ORO, [0, 0, 0], 28)); k.cam = { p: [0, 2.6, 10], a: [0, .74, 0], fov: 13.4 };
  k.luz = { dir: [-4, 7, 6], color: "#fff0da", f: 2.1, cupula: 1.3, cielo: "#dfe9ff", radio: 1.4, amb: .45, alcance: 3 };
}
/* ---- La nieve que cae: baldosas que se repiten en los dos sentidos ---- */
const copos = (n, r0, r1, suave, s) => (k, W, H) => {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), az = k.azar(s);
  for (let i = 0; i < n; i++) {
    const a = az() * W, b = az() * H, r = r0 + az() * (r1 - r0), o = .55 + az() * .45;
    for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) { const g = x.createRadialGradient(a + dx, b + dy, 0, a + dx, b + dy, r); g.addColorStop(0, `rgba(255,255,255,${o})`); g.addColorStop(suave, `rgba(255,255,255,${o * .8})`); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.beginPath(); x.arc(a + dx, b + dy, r, 0, 6.283); x.fill(); }
  }
  return c;
};

/* id: [función, ancho, alto, pasadas, calidad]; `plano` = se pinta, no se fotografía. */
export const PIEZAS = {
  "valle-dia": [k => valle(k, false), 2000, 760, 28, .8],
  "valle-noche": [k => valle(k, true), 2000, 760, 28, .8],
  guirnalda: [guirnalda, 960, 176, 40, .88],
  "guirnalda-a": [destello(0), 960, 176, 0, .8],
  "guirnalda-b": [destello(1), 960, 176, 0, .8],
  trineo: [trineo, 720, 220, 40, .88],
  ramo: [ramo, 340, 340, 40, .88],
  gorro: [gorro, 112, 96, 48, .9],
  "nieve-1": [nieve(4.6, 1), 368, 72, 40, .88],
  "nieve-2": [nieve(4.6, 2.6), 368, 72, 40, .88],
  "nieve-3": [nieve(4.6, 4.4), 368, 72, 40, .88],
  "nieve-ancha": [nieve(10, 3.1), 800, 72, 40, .88],
  tienda: [tienda, 520, 400, 40, .88],
  regalo: [sorpresa, 128, 128, 48, .9],
  "copos-lejos": [copos(46, 1.4, 2.6, .4, 3), 600, 600, 0, .8],
  "copos-cerca": [copos(16, 3, 6, .25, 8), 700, 700, 0, .8]
};
