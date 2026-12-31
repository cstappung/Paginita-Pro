/* El lugar: arma la geometría desde el plano y la viste. No decide nada. */
import { baja } from "./baja.js";
import * as THREE from "three";
import M from "../../../juegos/trastienda/motor/mapa.js";
import Motor from "../../../juegos/trastienda/motor/motor.js";
import { chica, forma } from "./hojas.js";
import * as Agua from "./agua.js";
import * as Vapor from "./vapor.js";
import * as Fuego from "./fuego.js";
import * as Pozas from "./piscinas.js";
import * as Adornos from "./adornos.js";
import * as Fila from "./fila.js";
import * as Hotel from "./hotel.js";
import * as Fondo from "./fondo/mundo.js";
import * as Umbral from "./nieve/umbral.js";

const { CEL, N, GIROS, azar } = M, TROZO = 8, ZOC = 0.095, SAL = 0.014;

export function lee(buf, j, piel) { // .bin de esculpe.py / muebles.py
  const V = j.v, f = new Float32Array(buf, 0, V * 3), n = new Int8Array(buf, V * 12, V * 3), c = new Uint8Array(buf, V * 15, V * 3);
  let o = V * 18; const r = { p: f, n, c };
  if (piel) { r.i = new Uint8Array(buf, o, V * 4); r.w = new Uint8Array(buf, o + V * 4, V * 4); o += V * 8; }
  o += (4 - o % 4) % 4; r.t = new Uint32Array(buf, o, j.t * 3); return r;
}

// `alto`: las del hotel y la fiesta van aparte (piezas_alto) y se bajan recién al jugar uno de esos niveles.
export async function bajaPiezas(ctx, o = {}, archivo = "piezas") {
  const [b, j] = await Promise.all([baja(ctx.url(`mod/${archivo}.bin`), "arrayBuffer"), baja(ctx.url(`mod/${archivo}.json`), "json")]);
  const d = lee(b, j);
  for (const [k, [v0, vn, t0, tn]] of Object.entries(j.piezas)) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(d.p.slice(v0 * 3, (v0 + vn) * 3), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(d.n.slice(v0 * 3, (v0 + vn) * 3), 3, true));
    g.setAttribute("aCol", new THREE.BufferAttribute(d.c.slice(v0 * 3, (v0 + vn) * 3), 3, true));
    g.setIndex(new THREE.BufferAttribute(d.t.slice(t0 * 3, (t0 + tn) * 3), 1)); o[k] = g;
  }
  return o;
}

export function crea(ctx, mapa, luz, mat, piezas) {
  const NV = mapa.nivel || 1, ALTO = mapa.ALTO, T2 = NV === 2, T3 = NV === 3, T4 = NV === 4, T5 = NV === 5, abajo = mapa.sala ? [null, null, 2, 3, 4, 5, 6, 6, 8].map(n => n && mat.nivel(n, ALTO)) : null, FIERRO = T2 || T3, HON = NV > 5, sup = mat.nivel(NV, ALTO), hondo = mapa.hondo; // cada nivel, sus superficies; en la antesala, cada nicho las de su puerta
  const G = new THREE.Group(), U = mat.U, r = azar(mapa.semilla + 5), s = mapa.s; ctx.escena.add(G);
  U.tPlanoD.value = luz.planoD; U.tPlanoI.value = luz.planoI; U.tMuroD.value = luz.muroD; U.tMuroI.value = luz.muroI; U.tSondas.value = luz.sondas; U.uN.value = N; U.uG.value = luz.G;
  // El tablero de tubos que lee el reflejo
  { const a = new Uint8Array(32 * 64 * 4); for (const t of mapa.tubos) if (t.vive) a[(Math.round((t.z - 0.9) / 2.4) * 32 + Math.round((t.x - 1.2) / 3)) * 4 + t.sec] = 255; const t = new THREE.DataTexture(a, 32, 64); t.needsUpdate = true; U.tTubos.value = t; }

  /* --- muros, zócalos, piso y cielo, en trozos de 8 m para no dibujar lo que no se ve --- */
  const trozos = new Map(), en = (que, x, z) => { const zo = abajo ? mapa.zona(x, z) : 0, k = que + zo + "," + Math.floor(x / TROZO) + "," + Math.floor(z / TROZO); let t = trozos.get(k); if (!t) trozos.set(k, t = { que, zo, p: [], n: [], l: [], a: [], i: [] }); return t; };
  const cuadro = (t, P, n, L, A) => { const b = t.p.length / 3; for (const p of P) t.p.push(...p); for (let i = 0; i < 4; i++) t.n.push(...n); if (L) for (const l of L) t.l.push(...l); if (A) for (const a of A) t.a.push(...a); t.i.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  const W = luz.hoja.W, H = luz.hoja.H, vac = (x, z) => x >= 0 && z >= 0 && x < N && z < N && s[z * N + x] !== 1;
  const NOR = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]];
  for (const t of luz.hoja.lista) {
    const g = t.g, n = NOR[g], p0 = (t.a + (g < 2 ? 1 : 0)) * CEL, y0 = t.tipo === 3 ? M.DINTEL : 0, y1 = t.tipo === 2 ? M.DINTEL : ALTO, inv = g === 0 || g === 3 ? 1 : -1;
    // Cortar en pedazos de hasta 8 m
    for (let b = 0; b < t.n;) {
      const c0 = t.b0 + b, corte = Math.min(t.n - b, 40 - (c0 % 40)), b0 = c0 * CEL, b1 = (c0 + corte) * CEL;
      const P = (b, y, d) => g % 2 ? [p0 + n[0] * d, y, b] : [b, y, p0 + n[2] * d];
      const L = (b, y) => [(t.u + (b / CEL - t.b0)) / W, (t.v + y / ALTO * 12) / H];
      const orden = (a, c) => inv > 0 ? [a, c] : [c, a];
      const [e, f] = orden(b0, b1), zx = g % 2 ? p0 + n[0] * 0.1 : (b0 + b1) / 2, zz = g % 2 ? (b0 + b1) / 2 : p0 + n[2] * 0.1;
      const ee = g === 3 ? f : e, ff = g === 3 ? e : f, [i, d] = g === 0 ? [b0, b1] : g === 1 ? [b1, b0] : g === 2 ? [b1, b0] : [b0, b1]; void ee; void ff;
      const A = (b, y) => [(g === 0 || g === 3 ? b : -b), y];
      cuadro(en("muro", zx, zz), [P(i, y0, 0), P(d, y0, 0), P(d, y1, 0), P(i, y1, 0)], n, [L(i, y0), L(d, y0), L(d, y1), L(i, y1)], [A(i, y0), A(d, y0), A(d, y1), A(i, y1)]);
      if (t.tipo !== 3) { // zócalo: frente y canto de arriba; en esquina hacia afuera sale lo que mide de grueso
        const af = q => { const x = g % 2 ? t.a : q, z = g % 2 ? q : t.a; return vac(x, z); };
        const m0 = b === 0 && af(t.b0 - 1) ? SAL : 0, m1 = b + corte === t.n && af(t.b0 + t.n) ? SAL : 0, i2 = i === b0 ? i - m0 : i + m1, d2 = d === b0 ? d - m0 : d + m1, z = en("zocalo", zx, zz);
        cuadro(z, [P(i2, 0, SAL), P(d2, 0, SAL), P(d2, ZOC - 0.012, SAL), P(i2, ZOC - 0.012, SAL)], n, [L(i, 0.1), L(d, 0.1), L(d, 0.15), L(i, 0.15)]);
        const m = 0.6; cuadro(z, [P(i2, ZOC - 0.012, SAL), P(d2, ZOC - 0.012, SAL), P(d2, ZOC, 0), P(i2, ZOC, 0)], [n[0] * m, 0.8, n[2] * m], [L(i, 0.12), L(d, 0.12), L(d, 0.15), L(i, 0.15)]);
      }
      if (t.tipo !== 2) { const z = en("zocalo", zx, zz); cuadro(z, [P(i, ALTO - 0.022, 0.018), P(d, ALTO - 0.022, 0.018), P(d, ALTO, 0.018), P(i, ALTO, 0.018)], n, [L(i, 2.6), L(d, 2.6), L(d, 2.65), L(i, 2.65)]); cuadro(z, [P(i, ALTO - 0.022, 0), P(d, ALTO - 0.022, 0), P(d, ALTO - 0.022, 0.018), P(i, ALTO - 0.022, 0.018)], [0, -1, 0], [L(i, 2.6), L(d, 2.6), L(d, 2.6), L(i, 2.6)]); }
      b += corte;
    }
  }
  // Piso y cielo: un cuadro por trozo (los muros tapan lo demás); el cielo baja en los vanos.
  if (abajo) { const q = mapa.salas[0], x0 = q.x * 0.6, z0 = q.z * 0.6 + CEL; for (const [a, b, c, d] of [[x0, x0 + q.w * 0.6 + CEL, z0, z0 + q.h * 0.6], ...mapa.nichos.map(n => [n.x0, n.x1, n.z0, n.z1])]) { cuadro(en("piso", (a + b) / 2, (c + d) / 2), [[a, 0, d], [b, 0, d], [b, 0, c], [a, 0, c]], [0, 1, 0]); cuadro(en("cielo", (a + b) / 2, (c + d) / 2), [[a, ALTO, c], [b, ALTO, c], [b, ALTO, d], [a, ALTO, d]], [0, -1, 0]); } }
  else for (let z = 0; z < N; z += 40) for (let x = 0; x < N; x += 40) {
    const x0 = x * CEL, z0 = z * CEL, x1 = Math.min(N, x + 40) * CEL, z1 = Math.min(N, z + 40) * CEL;
    if (!T3) cuadro(en("piso", x0 + 1, z0 + 1), [[x0, 0, z1], [x1, 0, z1], [x1, 0, z0], [x0, 0, z0]], [0, 1, 0]);
    cuadro(en("cielo", x0 + 1, z0 + 1), [[x0, ALTO, z0], [x1, ALTO, z0], [x1, ALTO, z1], [x0, ALTO, z1]], [0, -1, 0]);
  }
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (s[z * N + x] === 2) { const a = x * CEL, b = z * CEL; cuadro(en("cielo", a, b), [[a, M.DINTEL, b], [a + CEL, M.DINTEL, b], [a + CEL, M.DINTEL, b + CEL], [a, M.DINTEL, b + CEL]], [0, -1, 0]); }
  // Piscinas: el piso se arma por franjas, porque tiene hoyos; cada hoyo, con sus paredes y su borde de piedra.
  if (T3) {
    const ho = (x, z) => x >= 0 && z >= 0 && x < N && z < N && s[z * N + x] !== 1 ? hondo[z * N + x] : 0, BO = 0.17, BA = 0.018;
    for (let z = 0; z < N; z++) for (let x = 0; x < N;) { const v = ho(x, z); let e = x + 1; while (e < N && ho(e, z) === v && e % 40) e++; const a = x * CEL, b = e * CEL, c = z * CEL, d = c + CEL, y = -M.HONDURA[v]; cuadro(en("piso", a, c), [[a, y, d], [b, y, d], [b, y, c], [a, y, c]], [0, 1, 0]); x = e; }
    for (let g = 0; g < 4; g++) { const n = NOR[g], dx = n[0], dz = n[2]; for (let a = 0; a < N; a++) for (let b = 0; b < N;) { // la cara mira hacia adentro del agua
      const q = k => { const x = g % 2 ? a : k, z = g % 2 ? k : a; return ho(x, z) && !ho(x - dx, z - dz); }; if (!q(b)) { b++; continue; } let e = b + 1; while (e < N && q(e) && e % 40) e++;
      const H = M.HONDURA[g % 2 ? ho(a, b) : ho(b, a)], p = (a + (g < 2 ? 0 : 1)) * CEL, b0 = b * CEL, b1 = e * CEL, P = (k, y, d) => g % 2 ? [p + dx * d, y, k] : [k, y, p + dz * d], [i, d] = g === 0 || g === 3 ? [b0, b1] : [b1, b0], cx = P((b0 + b1) / 2, 0, 0), libre = (() => { const m = b + e >> 1, x = (g % 2 ? a : m) - dx, z = (g % 2 ? m : a) - dz; return vac(x, z); })();
      cuadro(en("poza", cx[0], cx[2]), [P(i, -H, 0), P(d, -H, 0), P(d, 0, 0), P(i, 0, 0)], n);
      if (libre) { const s0 = i < d ? -1 : 1, i2 = i + s0 * BO * 0, d2 = d - s0 * BO * 0, z = en("borde", cx[0], cx[2]), m = 0.7; cuadro(z, [P(i2, BA, 0), P(d2, BA, 0), P(d2, BA, -BO), P(i2, BA, -BO)], [0, 1, 0]); cuadro(z, [P(i2, -0.03, 0.022), P(d2, -0.03, 0.022), P(d2, 0.004, 0.022), P(i2, 0.004, 0.022)], n); cuadro(z, [P(i2, 0.004, 0.022), P(d2, 0.004, 0.022), P(d2, BA, 0), P(i2, BA, 0)], [dx * m, m, dz * m]); cuadro(z, [P(d2, 0, -BO), P(i2, 0, -BO), P(i2, BA, -BO), P(d2, BA, -BO)], [-dx, 0, -dz]); }
      b = e;
    } }
  }
  const arma = t => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(t.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(t.n, 3)); if (t.l.length) g.setAttribute("aLuz", new THREE.Float32BufferAttribute(t.l, 2)); if (t.a.length) g.setAttribute("aPlano", new THREE.Float32BufferAttribute(t.a, 2)); g.setIndex(t.i); return g; };
  for (const t of trozos.values()) { const q = new THREE.Mesh(arma(t), (t.zo > 1 ? abajo[t.zo] : sup)[t.que]); q.castShadow = t.que === "muro"; q.receiveShadow = true; q.matrixAutoUpdate = false; G.add(q); }

  /* --- piezas repetidas --- */
  const lotes = {}, m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), u3 = new THREE.Vector3();
  const pon = (n, x, y, z, ry = 0, tinte = [1, 1, 1], esc = 1, rx = 0, rz = 0) => { (lotes[n] || (lotes[n] = [])).push([m4.compose(v3.set(x, y, z), q4.setFromEuler(e3.set(rx, ry, rz, "YXZ")), Array.isArray(esc) ? u3.set(...esc) : u3.set(esc, esc, esc)).clone(), tinte]); return lotes[n].length - 1; };
  const VERDE = [[1, 1, 1], [0.78, 0.9, 0.78], [1.15, 1.02, 0.8], [0.8, 0.84, 0.95]];
  // Tinte de las telas y los cueros, por mueble: cuatro de cada uno, y a cada mueble le toca siempre el mismo.
  const TINTES = Adornos.TINTES[NV] || {}, tinteDe = q => { const l = TINTES[q.t]; return l && l[Math.floor((q.v === undefined ? (q.k || 0) * 0.31 % 1 : q.v) * 3.99)]; };
  const TAPA = { maleta: ["maletaTapa", 0.185, -0.195], regalo: ["regaloTapa", 0.33, 0] }[mapa.cajones[0] && mapa.cajones[0].m && mapa.cajones[0].m.t];
  const fondo = HON ? Fondo.crea({ ctx, mapa, luz, mat, G, pon, piezas, r, NV, NOR }) : null; // los niveles 6 y 8 traen lo suyo en fondo/
  for (const q of mapa.muebles) {
    if (q.t === "meson") continue; // la recepción: hotel.js
    if (fondo && fondo.suyo(q)) continue;
    const ry = q.g * Math.PI / 2, v = q.v || 0; let n = q.t; if (T2 && n === "tablero") n = "valvula"; if (n === "herramienta") { pon("herramientaTapa", q.x - Math.sin(ry) * 0.135, 0.212, q.z - Math.cos(ry) * 0.135, ry, [1.5, 0.34, 0.22]); lotes.herramientaTapa[lotes.herramientaTapa.length - 1][2] = q; } if (n === "archivador" && v > 0.6) n = "archivadorAbierto"; if (n === "mesa" && !T5) continue; if (TAPA && (n === "maleta" || n === "regalo")) { pon(TAPA[0], q.x + Math.sin(ry) * TAPA[2], TAPA[1], q.z + Math.cos(ry) * TAPA[2], ry, tinteDe(q)); lotes[TAPA[0]][lotes[TAPA[0]].length - 1][2] = q; }
    pon(n, q.x, 0, q.z, ry + (q.gira || (n === "silla" ? v * 0.5 - 0.25 : 0)), tinteDe(q) || (n === "silla" ? (v > 0.5 ? [1.5, 0.9, 0.5] : [0.8, 1, 0.75]) : n === "herramienta" ? [1.5, 0.34, 0.22] : n === "caldera" ? [0.78, 0.86, 0.80] : VERDE[n === "casillero" ? 0 : Math.floor(v * 3.99)])); lotes[n][lotes[n].length - 1][2] = q;
  }
  mapa.puertas.forEach(p => pon(FIERRO ? "marcoMetal" : "marco", p.x, 0, p.z, p.eje === 0 ? Math.PI / 2 : 0, T3 ? [1.5, 1.9, 1.95] : [1, 1, 1]));
  for (const t of mapa.tubos) pon(T2 ? "lampara" : T4 ? "plafon" : "tubo", t.x, ALTO, t.z);
  if (!T3) for (const q of mapa.niveles || [mapa.salida]) pon(T4 ? "ascensor" : "salida", q.x, 0, q.z, q.g * Math.PI / 2);
  if (mapa.sala) { // lo que se cuela de abajo: caños en el nicho de los túneles, una boya en el de las piscinas, globos en el de la fiesta
    const [, b, c] = mapa.nichos, T = [[0.95, 0.62, 0.42], [0.62, 0.72, 0.62], [0.75, 0.70, 0.62]];
    [[b.x0 + 0.34, b.z0 + 0.36, 0], [b.x0 + 0.34, b.z0 + 0.74, 1], [b.x1 - 0.34, b.z0 + 0.36, 2]].forEach(([x, z, k]) => { pon("canio", x, 0, z, 0, T[k], [1, 1, ALTO], -Math.PI / 2); pon("brida", x, 0.5 + k * 0.7, z, 0, T[k], 1, Math.PI / 2); });
    pon("boya", c.x1 - 0.5, 0, c.z0 + 0.62, 0.5, [9, 2.4, 0.9]); pon("escalerilla", c.x0 + 0.24, 0.55, c.z0 + 0.95, Math.PI / 2); Adornos.racimo(mat, G, mapa.nichos[4], ALTO);
  }
  // Caños gruesos a lo largo de los túneles; escalerillas y desagües en las piscinas
  if (T2) for (const t of luz.hoja.lista) {
    if (t.tipo !== 1 || t.n < 11 || r() < 0.35) continue; const n = NOR[t.g], p = (t.a + (t.g < 2 ? 1 : 0)) * CEL, l = t.n * CEL - 0.1, b0 = t.b0 * CEL + 0.05, ry = t.g % 2 ? 0 : Math.PI / 2, y = 2.18 + r() * 0.12, d = 0.15, X = (b, d) => t.g % 2 ? [p + n[0] * d, b] : [b, p + n[2] * d], T = [[0.75, 0.70, 0.62], [0.95, 0.62, 0.42], [0.62, 0.72, 0.62]][r.ent(0, 2)];
    { const [x, z] = X(b0, d); pon("canio", x, y, z, ry, T, [1, 1, l]); } for (let k = 0.5; k < l - 0.2; k += 1.8) { const [x, z] = X(b0 + k, d); pon(r() < 0.5 ? "brida" : "soporte", x, y, z, ry, T); }
    if (r() < 0.7) { const y2 = y - 0.24, [x, z] = X(b0, 0.09); pon("canioChico", x, y2, z, ry, T, [1, 1, l]); }
  }
  if (T2) mapa.vapor.forEach(v => { pon("canioChico", v.bx - v.dx * 0.02, 0, v.bz - v.dz * 0.02, 0, [0.95, 0.55, 0.38], [1.3, 1.3, 1.16], -Math.PI / 2); pon("brida", v.bx - v.dx * 0.02, 0.45, v.bz - v.dz * 0.02, 0, [0.9, 0.6, 0.45], 0.6, Math.PI / 2); });
  if (T3) {
    mapa.pozas.forEach(p => { const g = r.ent(0, 3), dx = GIROS[g][0], dz = GIROS[g][1]; for (let k = 0; k < 30; k++) { const x = Math.floor((p.x + r() * p.w) * 3), z = Math.floor((p.z + r() * p.h) * 3); let i = x, j = z; const h = (a, b) => a >= 0 && b >= 0 && a < N && b < N && hondo[b * N + a]; if (!h(i, j)) continue; while (h(i - dx, j - dz)) { i -= dx; j -= dz; } let bien = true; for (let e = -2; e < 3; e++) { const a = i + dz * e, b = j + dx * e; if (!h(a, b) || h(a - dx, b - dz) || !vac(a - dx, b - dz) || !vac(a - dx * 2, b - dz * 2)) bien = false; } if (!bien) continue; pon("escalerilla", (i + 0.5) * CEL - dx * CEL * 0.5, 0, (j + 0.5) * CEL - dz * CEL * 0.5, Math.atan2(dx, dz)); break; } });
    mapa.cajones.forEach(o => pon("desague", o.x, -M.HONDO + 0.012, o.z, 0));
  }
  const pozas = T3 ? Pozas.crea({ ctx, mapa, mat, G, pon }) : null; // rejas, números, tapones y la escalera
  // Enchufes a 30 cm y rejillas en el cielo
  for (let k = 0; k < (T2 ? 30 : T3 ? 0 : T4 || HON ? 50 : 130); k++) { const t = r.uno(luz.hoja.lista); if (t.tipo !== 1 || t.n < 6) continue; const b = (t.b0 + 2 + r() * (t.n - 4)) * CEL, p = (t.a + (t.g < 2 ? 1 : 0)) * CEL, x = t.g % 2 ? p : b, z = t.g % 2 ? b : p; if (mapa.muebles.some(q => Math.abs(q.x - x) < q.hx + 0.2 && Math.abs(q.z - z) < q.hz + 0.2)) continue; pon("enchufe", x, 0.3, z, t.g * Math.PI / 2, [1, 1, 1], 1, 0, r() < 0.06 ? 0.5 : 0); }
  for (let k = 0; k < (T2 || T4 || NV === 8 ? 0 : 46); k++) { const x = r.ent(0, 15) * 3 + 2.7 + 0.0, z = r.ent(0, 19) * 2.4 + 2.1, i = Math.floor(x / CEL), j = Math.floor(z / CEL); let bien = true; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (!vac(i + a, j + b) || s[(j + b) * N + i + a]) bien = false; if (bien) pon("rejilla", x, ALTO, z, r.ent(0, 3) * Math.PI / 2); }
  // Ductos: rectos, codos, abrazaderas y la cinta de color que dice cuál es cuál
  const CINTA = [[1.35, 0.16, 0.10], [1.9, 1.9, 1.75], [0.16, 0.36, 0.95]];
  const adornos = NV > 3 && !HON ? Adornos.crea({ ctx, mapa, luz, mat, G, pon, r, NV }) : null; // cuadros, números de pieza, globos, el letrero
  if (T5) adornos.guirnaldas(); else mapa.ductos.forEach((d, k) => {
    if (T3) { const [a, b] = d, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = Math.min(0.72, l) / l; d = [[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], ...d.slice(1)]; } // que no tapen la escotilla
    const y = ALTO - (T2 ? 0.13 : 0.075), GR = T2 ? 2.7 : T3 ? 2 : 1; // en los túneles y las piscinas los ductos son caños: más gruesos
    for (let i = 1; i < d.length; i++) {
      const [ax, az] = d[i - 1], [bx, bz] = d[i], l = Math.abs(bx - ax) + Math.abs(bz - az); if (l < 0.01) continue;
      const g = Math.atan2(bx - ax, bz - az); pon("ducto", ax, y, az, g, [1, 1, 1], [GR, GR, l]);
      if (i < d.length - 1) pon("codo", bx, y, bz, 0, [1, 1, 1], GR);
      for (let a = 0.7; a < l - 0.3; a += 1.6) pon("abrazadera", ax + (bx - ax) * a / l, y, az + (bz - az) * a / l, g);
      for (let a = 0.35; a < l - 0.15; a += 2.4) pon("anillo", ax + (bx - ax) * a / l, y, az + (bz - az) * a / l, g, CINTA[k], [GR, GR, 1.5]);
    }
    if (T2) return; if (T3) { const [x, z] = d[d.length - 1]; pon("ducto", x, y, z, 0, [1, 1, 1], [2, 2, 0.42], Math.PI / 2); pon("anillo", x, y - 0.3, z, 0, CINTA[k], [2, 2, 2], Math.PI / 2); return; } const t = mapa.tableros[k]; if (T4) { pon("ducto", t.x - GIROS[t.g][0] * 0.17, 1.9, t.z - GIROS[t.g][1] * 0.17, 0, [1, 1, 1], [1, 1, ALTO - 1.975], -Math.PI / 2); return; } pon("anillo", t.x - GIROS[t.g][0] * 0.02, 2.2, t.z - GIROS[t.g][1] * 0.02, 0, CINTA[k], [1.5, 1.5, 1.5], Math.PI / 2);
  });
  if (!piezas.anillo) { const g = new THREE.CylinderGeometry(0.0155, 0.0155, 0.075, 12, 1, true).rotateX(Math.PI / 2).toNonIndexed(), n = g.attributes.position.count; g.setAttribute("aCol", new THREE.BufferAttribute(new Uint8Array(n * 3).map((_, i) => [255, 5, 150][i % 3]), 3, true)); piezas.anillo = g; }
  // De cada pieza se dibujan solo las que están a una distancia en que se notan.
  const mallas = {}, LEJOS = { enchufe: 11, abrazadera: 13, codo: 16, anillo: 24, ducto: 40, rejilla: 22, tubo: 24, silla: 30, lampara: 26, soporte: 18, brida: 24, desague: 26, escalerilla: 26, herramientaTapa: 24, maletaTapa: 26, regaloTapa: 28, plafon: 28, cuadro: 24, chapaNumero: 16, banderin: 30, cordel: 17, ...Fondo.LEJOS }; let ux = 1e9, uz = 1e9;
  const elige = p => { if ((p.x - ux) ** 2 + (p.z - uz) ** 2 < 1.5) return; ux = p.x; uz = p.z; for (const q of Object.values(mallas)) { const { l, at, R, r0 } = q.userData; let k = 0; for (const [m, c, , no] of l) { if (no) continue; const e = m.elements, lar = e[10] > 1.5 || e[8] > 1.5 || e[10] < -1.5 || e[8] < -1.5 ? 50 : R; if ((e[12] - ux) ** 2 + (e[14] - uz) ** 2 > lar * lar || r0 && (e[12] - ux) ** 2 + (e[14] - uz) ** 2 <= r0) continue; q.setMatrixAt(k, m); at.array.set(c, k * 3); k++; } q.count = k; q.instanceMatrix.needsUpdate = true; at.needsUpdate = true; } };
  const lote = (n, l, material, sombra) => {
    const g = piezas[n].clone(), q = new THREE.InstancedMesh(g, material, l.length), t = new Float32Array(l.length * 3);
    const at = new THREE.InstancedBufferAttribute(t, 3); g.setAttribute("aTinte", at); q.userData = { l, at, R: LEJOS[n] || 34, r0: (Fondo.DESDE[n] || 0) ** 2 };
    q.castShadow = sombra; q.receiveShadow = true; q.frustumCulled = false; G.add(q); mallas[n] = q; return q;
  };
  const SIN = new Set(["enchufe", "tubo", "rejilla", "ducto", "codo", "abrazadera", "anillo", "lampara", "canioChico", "soporte", "desague", "plafon", "cuadro", "chapaNumero", "banderin", "cordel", ...Fondo.SINSOMBRA]), TELAS = new Set(["regaloTapa", "caballito", "mantelHueco", "mantelFrente", "mesa", "cama", "biombo"]);
  for (const [n, l] of Object.entries(lotes)) lote(n, l, TELAS.has(n) ? mat.tela : mat.objeto, !SIN.has(n));

  /* --- lo que se mueve --- */
  const ROJO = [2.0, 0.30, 0.16];
  const suelta = (n, tinte = [1, 1, 1]) => { const g = piezas[n].clone(), c = g.attributes.position.count, t = new Float32Array(c * 3); for (let i = 0; i < c; i++) t.set(tinte, i * 3); g.setAttribute("aTinte", new THREE.BufferAttribute(t, 3)); const q = new THREE.Mesh(g, TELAS.has(n) ? mat.tela : mat.objeto); q.castShadow = q.receiveShadow = true; G.add(q); return q; };
  const hojas = mapa.puertas.map(p => { const q = suelta(FIERRO ? "hojaMetal" : "hoja", T2 ? [0.62, 0.70, 0.62] : T3 ? [1.3, 2.0, 2.1] : [1, 1, 1]); if (p.eje === 0) { q.position.set(p.x, 0, p.z + 0.4925 * p.bis); q.userData.g = p.bis > 0 ? Math.PI / 2 : -Math.PI / 2; } else { q.position.set(p.x - 0.4925 * p.bis, 0, p.z); q.userData.g = p.bis > 0 ? 0 : Math.PI; } return q; });
  const relojes = T4 ? Adornos.relojes(mapa, suelta) : null, tortas = T5 ? Adornos.tortas(mapa, G, suelta, tinteDe) : null; // los "tableros" de estos niveles
  const palancas = T4 ? relojes.cuerdas : T5 ? [] : mapa.tableros.map(t => { if (T2) { const q = suelta("volante", ROJO); q.position.set(t.x + GIROS[t.g][0] * 0.352, 1.35, t.z + GIROS[t.g][1] * 0.352); q.rotation.order = "YXZ"; q.rotation.y = t.g * Math.PI / 2; return q; } const q = suelta("palanca"); q.castShadow = false; q.position.set(t.x + GIROS[t.g][0] * 0.075, 1.35, t.z + GIROS[t.g][1] * 0.075); q.rotation.order = "YXZ"; q.rotation.y = t.g * Math.PI / 2; return q; });
  const hotel = T4 ? Hotel.crea({ ctx, mapa, mat, G, suelta }) : null;
  const cuelga = (sal, n, tinte) => { const q = suelta(n, tinte), d = GIROS[sal.g], l = [d[1], -d[0]]; q.position.set(sal.x - l[0] * 0.5 + d[0] * 0.02, 0, sal.z - l[1] * 0.5 + d[1] * 0.02); q.rotation.y = sal.g * Math.PI / 2; return q; };
  const sal = mapa.salida, ascensor = T4 ? Adornos.ascensor(sal, suelta, G) : null, hojaS = T4 || T3 ? new THREE.Group() : cuelga(sal, T2 ? "compuerta" : "hojaSalida", mapa.sala ? [1.25, 1.0, 0.62] : [0.62, 0.8, 0.66]), hojasN = mapa.sala ? [hojaS, cuelga(mapa.niveles[1], "compuerta", [0.62, 0.70, 0.62]), cuelga(mapa.niveles[2], "hojaSalida", [0.75, 1.6, 1.7]), cuelga(mapa.niveles[3], "hoja", [0.62, 0.30, 0.22]), cuelga(mapa.niveles[4], "hojaSalida", [1.9, 0.55, 0.6]), cuelga(mapa.niveles[5], "hojaSalida", [1.35, 1.75, 1.5]), cuelga(mapa.niveles[6], "compuerta", [1.9, 2.3, 2.9]), cuelga(mapa.niveles[7], "compuerta", [1.5, 0.22, 0.16])] : [];

  /* --- luces chicas: pilotos y el letrero --- */
  const emis = (geo, x, y, z, ry, color) => { const q = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color })); q.position.set(x, y, z); q.rotation.y = ry; G.add(q); return q; };
  const D = GIROS[sal.g], Lx = D[1], Lz = -D[0], luzP = new THREE.SphereGeometry(0.014, 10, 8), g0 = sal.g * Math.PI / 2;
  const pilotos = mapa.sala || T3 || HON ? [] : [0, 1, 2].map(i => emis(luzP, sal.x + Lx * 0.78 + D[0] * (T4 ? 0.028 : 0.056), (T4 ? 1.305 : 1.38) - i * 0.075, sal.z + Lz * 0.78 + D[1] * (T4 ? 0.028 : 0.056), g0, 0xff0000));
  const luzTab = NV > 1 ? [] : mapa.tableros.map(t => emis(luzP, t.x + GIROS[t.g][0] * 0.07 + GIROS[t.g][1] * 0.17, 1.62, t.z + GIROS[t.g][1] * 0.07 - GIROS[t.g][0] * 0.17, 0, 0xff0000));
  const letra = document.createElement("canvas"); letra.width = 256; letra.height = 116; { const c = letra.getContext("2d"); c.fillStyle = "#021a0a"; c.fillRect(0, 0, 256, 116); c.fillStyle = "#c8ffd8"; c.font = "800 70px Arial, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SALIDA", 128, 62, 230); }
  const tl = new THREE.CanvasTexture(letra); tl.colorSpace = THREE.SRGBColorSpace;
  const letrero = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.19), new THREE.MeshBasicMaterial({ map: tl })); letrero.position.set(sal.x + D[0] * (T4 ? 0.02 : 0.067), T4 ? 2.64 : 2.37, sal.z + D[1] * 0.067); letrero.rotation.y = g0; if (!mapa.sala && !T3) G.add(letrero);
  // Sobre cada puerta de la antesala, su letrero: verde si se puede abrir, rojo si todavía no.
  const telas = [], letreros = (mapa.niveles || []).map((p, i) => { const l = document.createElement("canvas"); l.width = 768; l.height = 224; const t = new THREE.CanvasTexture(l); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; telas.push(t); const q = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.379), new THREE.MeshBasicMaterial({ map: t })); q.position.set(p.x, 2.43, p.z + 0.069); G.add(q); return { q, l, t, i, va: -1 }; });
  const escribeLetrero = (o, abierta) => { if (o.va === abierta) return; o.va = abierta; const c = o.l.getContext("2d"), n = o.i + 1; c.fillStyle = abierta ? "#02200d" : "#1c0403"; c.fillRect(0, 0, 768, 224); c.fillStyle = c.strokeStyle = abierta ? "#c8ffd8" : "#ff9a86"; c.lineWidth = 7; c.strokeRect(9, 9, 750, 206); c.textBaseline = "middle"; c.textAlign = "center"; c.font = "800 168px Arial, sans-serif"; c.fillText(n, 92, 122); c.fillRect(172, 34, 6, 156); c.textAlign = "left"; c.font = "800 78px Arial, sans-serif"; c.fillText(["OFICINAS", "TÚNELES", "PISCINAS", "HOTEL", "FIESTA", "HOSPITAL", "CUMBRE", "SÚPER"][o.i], 206, abierta ? 118 : 84, 530); if (!abierta) { c.font = "700 46px Arial, sans-serif"; c.fillText("CERRADA", 208, 158, 530); } o.t.needsUpdate = true; o.q.material.color.setRGB(...(abierta ? [0.55, 1.15, 0.7] : [0.95, 0.3, 0.24])); };
  const verde = new THREE.PointLight(0x35ff7a, 0, 16, 1.7); verde.position.set(sal.x + D[0] * 0.55, 2.25, sal.z + D[1] * 0.55); if (!T3) G.add(verde);

  /* --- tubos --- */
  { const g = (T4 ? new THREE.CircleGeometry(0.262, 32) : new THREE.PlaneGeometry(T2 ? 1.12 : 1.156, T2 ? 0.105 : 0.556)).rotateX(Math.PI / 2), q = new THREE.InstancedMesh(g, mat.tubo, mapa.tubos.length), a = new Float32Array(mapa.tubos.length * 2); mapa.tubos.forEach((t, i) => { q.setMatrixAt(i, m4.makeTranslation(t.x, ALTO - (T2 ? 0.069 : T4 ? 0.086 : 0.004), t.z)); a[i * 2] = t.sec; a[i * 2 + 1] = t.vive ? 1 : 0; }); g.setAttribute("aSec", new THREE.InstancedBufferAttribute(a, 2)); q.frustumCulled = false; G.add(q); }

  /* --- papeles, pilas, cintas --- */
  const col0 = [1.9, 0.5, 0.34], TIRA = T2 ? ["bengala", ROJO] : T3 ? ["boya", [9, 2.4, 0.9]] : T4 ? ["espejo", [1, 1, 1]] : T5 ? ["aplausos", [5, 4, 1]] : NV === 8 ? Fondo.CARNE : ["lata", col0], VER = "varying vec2 vU;\n", tapa = "gl_Position.z = (gl_Position.z / gl_Position.w * .04 - .96) * gl_Position.w;", REPOSA = T5 ? 0.092 : T4 ? 0.010 : 0.014;
  // El papel deja pasar un poco de luz: por eso la cara de atrás no es negra
  const matHoja = (n, mano) => { const t = new THREE.CanvasTexture(chica(n, mapa, mano ? 768 : 512)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; telas.push(t); return mat.hecho({ side: THREE.DoubleSide }, { vert: VER, vertPos: "vU = uv;" + (mano ? tapa : ""), decl: "uniform sampler2D tHoja; varying vec2 vU;\n", extra: { tHoja: { value: t } }, cuerpo: "vec4 h = texture2D(tHoja, vU); if (h.a < .5) discard; diffuseColor = vec4(h.rgb * .92, 1.); rug = .82; " + (mano ? "E = irrSonda(cameraPosition, nMun);" : "vec4 D, I; plano(vMun, 0., D, I); E = irrad(D, I, vMun);") }); };
  const hojaMalla = (n, mano) => { const q = new THREE.Mesh(forma(THREE, n), matHoja(n, mano)); q.receiveShadow = !mano; return q; };
  const sueltos = mapa.sueltos.map(o => { let q; if (o.t === "nota" || o.t === "plano") { q = hojaMalla(o.n); G.add(q); q.position.set(o.x, 0.004, o.z); q.rotation.y = o.g; } else if (o.t === "lata") { q = suelta(TIRA[0], TIRA[1]); if (T2 || T4 || T5 || HON) { q.position.set(o.x, REPOSA, o.z); q.rotation.y = o.g; } else if (T3) { q.userData.boya = 1; q.position.set(o.x, 0, o.z); q.rotation.y = o.g; } else { q.position.set(o.x, 0.034, o.z); q.rotation.set(Math.PI / 2, 0, o.g, "XYZ"); } } else { q = suelta("pila"); q.position.set(o.x, 0.019, o.z); q.rotation.set(-Math.PI / 2, 0, o.g); } q.userData.alto = q.position.y; return q; });
  const fusibles = T2 || T4 ? palancas : T5 ? tortas.velas : mapa.tableros.map(t => { const q = suelta("fusible"); q.castShadow = false; q.position.set(t.x + GIROS[t.g][1] * -0.185 + GIROS[t.g][0] * 0.089, 1.335, t.z - GIROS[t.g][0] * -0.185 + GIROS[t.g][1] * 0.089); q.rotation.y = t.g * Math.PI / 2; return q; });
  // El teléfono de disco: base, dial, horquilla y auricular. Suena: el auricular tiembla. Contestado: queda descolgado al lado.
  const fono = mapa.fono ? (() => {
    const g = new THREE.Group(), p = (geo, x, y, z, rx = 0, k = 5, c = 0.30) => { const h = geo.toNonIndexed(), n = h.attributes.position.count; h.rotateX(rx); h.setAttribute("aCol", new THREE.BufferAttribute(new Uint8Array(n * 3).map((_, i) => [235, k * 32 + 5, c * 255][i % 3]), 3, true)); h.setAttribute("aTinte", new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); const q = new THREE.Mesh(h, mat.objeto); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; return q; };
    const B = new THREE.CylinderGeometry(0.075, 0.125, 0.075, 4, 1).rotateY(Math.PI / 4).scale(1.05, 1, 1); g.add(p(B, 0, 0.038, 0), p(new THREE.CylinderGeometry(0.052, 0.056, 0.014, 24), 0, 0.066, 0.052, 0.62, 5, 0.5), p(new THREE.CylinderGeometry(0.020, 0.020, 0.018, 16), 0, 0.072, 0.056, 0.62, 5, 0.9), p(new THREE.BoxGeometry(0.022, 0.03, 0.05), -0.05, 0.088, -0.03), p(new THREE.BoxGeometry(0.022, 0.03, 0.05), 0.05, 0.088, -0.03));
    const a = new THREE.Group(), T1 = new THREE.CylinderGeometry(0.029, 0.034, 0.034, 16); a.add(p(new THREE.CapsuleGeometry(0.0145, 0.15, 4, 10).rotateZ(Math.PI / 2), 0, 0.022, 0), p(T1, -0.092, 0.002, 0), p(T1, 0.092, 0.002, 0)); a.position.set(0, 0.112, -0.03); g.add(a); g.userData.a = a;
    g.position.set(mapa.fono.x, mapa.fono.y, mapa.fono.z); g.rotation.y = mapa.fono.g * Math.PI / 2; G.add(g); return g;
  })() : null;
  // «sillas»: cuando nadie las mira, giran hacia quien está cerca. Solo se ven así aquí; no estorban distinto.
  const sillas = (lotes.silla || []).map(l => ({ l, q: l[2], g: null })); let turno = 0;
  const giraSillas = (est, p, cam) => {
    const s2 = sillas[turno++ % (sillas.length || 1)]; if (!s2) return; const { l, q } = s2, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz); if (d > 16 || d < 0.7) return;
    const e = cam.matrixWorld.elements; if (d < 14 && (-(q.x - p.x) * e[8] - (q.z - p.z) * e[10]) / d > 0.35 && M.ve(s, p.x, p.z, q.x, q.z)) return; // la estás viendo
    l[0].compose(v3.set(q.x, 0, q.z), q4.setFromEuler(e3.set(0, Math.atan2(dx, dz), 0, "YXZ")), u3.set(1, 1, 1)); ux = 1e9;
  };
  // Casilleros y archivadores se dibujan enteros y de a muchos; el que se abre se cambia por su versión con partes que se mueven
  const abiertos = [], cajas = [], latas = [];
  const temblor = []; const REF = T4 ? "ropero" : T5 ? "mantel" : "casillero", tinteRef = [2.6, 3.4, 6]; const armaCas = i => { const o = mapa.casilleros[i], ry = o.g * Math.PI / 2, g = new THREE.Group(), tin = T5 ? tinteDe(mapa.muebles.find(m => m.t === REF && m.k === i)) || tinteRef : undefined, c = suelta(REF + "Hueco", tin), a = suelta(T5 ? "mantelFrente" : REF + "HojaI", tin), b = T5 ? null : suelta(REF + "HojaD"); if (T5) { a.position.set(0, 0.74, 0.37); g.add(c, a); } else { a.position.set(-0.392, 0, 0.278); b.position.set(0.392, 0, 0.278); g.add(c, a, b); } g.position.set(o.x, 0, o.z); g.rotation.y = ry; G.add(g); g.visible = false; return { g, a, b }; };
  const armaCaj = i => { const o = mapa.cajones[i]; if (TAPA) { const p = new THREE.Group(), a = suelta(TAPA[0], tinteDe(o.m)), ry = o.m.g * Math.PI / 2; p.position.set(o.x + Math.sin(ry) * TAPA[2], TAPA[1], o.z + Math.cos(ry) * TAPA[2]); p.rotation.y = ry; p.add(a); G.add(p); return { g: p, a, v: 0 }; } if (NV > 1) { const p = new THREE.Group(), a = suelta(T2 ? "herramientaTapa" : "desagueTapa", T2 ? [1.5, 0.34, 0.22] : [1, 1, 1]), ry = T2 ? o.m.g * Math.PI / 2 : 0; p.position.set(o.x - (T2 ? Math.sin(ry) * 0.135 : 0), T2 ? 0.212 : -M.HONDO + 0.014, o.z - (T2 ? Math.cos(ry) * 0.135 : 0.285)); p.rotation.y = ry; p.add(a); G.add(p); return { g: p, a, v: 0 }; } const g = new THREE.Group(), t = VERDE[Math.floor((o.m.v || 0) * 3.99)], c = suelta("archivadorHueco", t), a = suelta("cajon", t); g.add(c, a); g.position.set(o.x, 0, o.z); g.rotation.y = o.g * Math.PI / 2; G.add(g); return { g, a, v: 0 }; };
  const oculta = (n, q, si) => { const m = lotes[n].find(l => l[2] === q); if (m && !!m[3] !== si) { m[3] = si; ux = 1e9; } };
  const gCinta = new THREE.PlaneGeometry(0.30, 0.036), matCinta = mat.hecho({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, { cuerpo: "float a = texture2D(tMugre, vMun.xy * 1.7 + vMun.z).b; diffuseColor = vec4(vec3(.66, .10, .05) * (.7 + .5 * a), 1.); rug = .38; E = irrSonda(vMun + nMun * .15, nMun);" });
  let marcas = 0;

  /* --- lo propio de cada nivel --- */
  const agua = T3 ? Agua.crea(ctx, mapa, mat, G) : null, vapor = T2 ? Vapor.crea(ctx, mapa, mat, G) : null;
  // Las bengalas: hasta tres con luz a la vez. Las luces existen siempre (en cero) para no recompilar en plena partida.
  const fuegos = T2 ? [0, 1, 2, 3].map(() => { const l = new THREE.PointLight(0xff3a1c, 0, 15, 1.5); G.add(l); return l; }) : [], chispa = T2 ? fuegos.map(() => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: Vapor.bola(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0x000000 })); G.add(q); return q; }) : [];
  const bengalas = (est, T) => {
    const v = est.latas.filter(l => est.t - l.t0 < Motor.K.bengala).slice(-3), libres = fuegos.slice(v.length); let luzB = 0;
    fuegos.forEach((f, i) => { const l = v[i], s = chispa[i]; if (!l) { s.visible = false; return; } f.color.setHex(0xff3a1c); f.distance = 15; const u = est.t - l.t0, k = Math.min(1, u * 4) * Math.min(1, (Motor.K.bengala - u) / 2.5), t = 0.82 + 0.18 * Math.sin(T * 37 + i) * Math.sin(T * 23.7); f.position.set(l.x, l.y + 0.22, l.z); f.intensity = 26 * k * t; s.visible = true; s.position.set(l.x, l.y + 0.03, l.z); s.scale.setScalar(0.5 + 0.12 * t); s.material.color.setRGB(26 * k * t, 5.5 * k * t, 2.2 * k * t); luzB += k; }); ctx.bengala = luzB; return libres;
  };
  const fila = T5 ? Fila.crea(ctx, mapa, mat, G) : null; // los invitados
  const llama = T2 ? Fuego.crea(ctx, mapa, mat, G, suelta) : null; // el farol y todo lo que arde
  let sacu = null; const sacudida = (est, T, dt) => { // el Bañista remece la silla donde estás
    const q = est.inq, i = q.oido > 0 && q.cas >= 0 ? q.cas : -1; if (i >= 0) { const m = lotes.silla_alta.find(l => l[2].k === i) || lotes.silla_alta[i]; if (!m) return; sacu = m; const o = m[2]; m[0].compose(v3.set(o.x + Math.sin(T * 27) * 0.015, 0, o.z + Math.cos(T * 23) * 0.015), q4.setFromEuler(e3.set(Math.sin(T * 25) * 0.022, o.g * Math.PI / 2, Math.sin(T * 21) * 0.022, "YXZ")), u3.set(1, 1, 1)); ux = 1e9; }
    else if (sacu) { const o = sacu[2]; sacu[0].compose(v3.set(o.x, 0, o.z), q4.setFromEuler(e3.set(0, o.g * Math.PI / 2, 0, "YXZ")), u3.set(1, 1, 1)); sacu = null; ux = 1e9; } void dt;
  };
  const umbral = mapa.sala ? Umbral.crea(G, mapa.niveles[6]) : null; // la nieve que se cuela por la séptima puerta
  const col = new THREE.Color(); if (fondo) fondo.monta({ suelta, letrero, mallas });
  return {
    hojaMalla, grupo: G, agua, vapor, fila, hotel, fondo, get sup() { return sup; }, marcasHechas: () => marcas,
    // Ajusta lo que se mueve al estado de la partida
    tiembla(i, f) { temblor[i] = f; }, // alguien golpea ese casillero
    cuadro(est, T, dt, p, cam) {
      if (est.sillas && cam) for (let i = 0; i < 3; i++) giraSillas(est, p, cam);
      if (fono) { const a = fono.userData.a, s2 = est.fono > 0 && est.fono % 4 > 2.1 ? 1 : 0; const descolgado = est.descolgado; a.rotation.set(0, descolgado ? 0.5 : 0, s2 * Math.sin(T * 90) * 0.05); a.position.set(descolgado ? 0.17 : 0, descolgado ? 0.016 : 0.112 + s2 * Math.abs(Math.sin(T * 70)) * 0.004, descolgado ? 0.03 : -0.03); }
      elige(p);
      hojas.forEach((q, i) => { const v = est.puertas[i].v; q.rotation.y = q.userData.g + v * v * (3 - 2 * v) * 1.62; });
      if (relojes) relojes.cuadro(est, T); if (hotel) hotel.cuadro(est, T, dt); if (tortas) tortas.cuadro(est, T, dt); if (fila && cam) fila.cuadro(est, T, dt, cam, ctx.vo || 0); if (ascensor) ascensor(est, dt); if (T2) palancas.forEach((q, i) => { q.rotation.z = -est.baja[i] * 7.5; }); else if (!T4) palancas.forEach((q, i) => { const b = est.baja[i], v = b < 0.12 ? b : Math.min(1, 0.05 + b * b * 0.95); q.rotation.x = -1.0 + v * 2.0; });
      const n = est.tab[0] + est.tab[1] + est.tab[2], pul = 0.6 + 0.4 * Math.sin(T * 3);
      pilotos.forEach((q, i) => q.material.color.copy(i < n ? col.setRGB(0.1, 2.4, 0.5) : col.setRGB(2.6 * pul, 0.06, 0.03)));
      luzTab.forEach((q, i) => q.material.color.copy(est.tab[i] ? col.setRGB(0.02, 0.02, 0.02) : col.setRGB(2.4, 0.08, 0.03)));
      const v = est.fila ? est.abre ? 1 : 0.12 : n === 3 || HON && est.abre ? 1 : 0; if (fondo) fondo.cuadro(est, T, dt, p, cam); verde.intensity += (v * 5.5 - verde.intensity) * Math.min(1, dt * 2); const e = 0.03 + verde.intensity * 0.5; letrero.material.color.setRGB(e * 0.5, e, e * 0.6);
      if (mapa.sala) { const h = Motor.hastaDe(est); umbral.cuadro(T, h > 6); letreros.forEach((o, i) => escribeLetrero(o, i < h ? 1 : 0)); hojasN.forEach((q, i) => { q.rotation.y = est.elige === i + 1 ? Math.min(1.25, (q.userData.t = (q.userData.t || 0) + dt) * 1.5) : (q.userData.t = 0); }); }
      else hojaS.rotation.y = g0 + (est.abre ? Math.min(1.25, (hojaS.userData.t = (hojaS.userData.t || 0) + dt) * 1.1) : 0);
      sueltos.forEach((q, i) => { q.visible = !!est.sueltos[i]; });
      fusibles.forEach((q, i) => { q.visible = !!est.fus[i]; }); if (agua) agua.cuadro(est, T, dt, p, cam, sueltos); if (vapor) vapor.cuadro(est, T, dt, cam); if (T2) llama.cuadro(est, T, dt, cam || ctx.camara, bengalas(est, T));
      if (T3) { sacudida(est, T, dt); pozas.cuadro(est, T, dt, cam); }
      if (!T3) mapa.casilleros.forEach((o, i) => { const v = Motor.hojaCas(est, i), te = temblor[i] = temblor[i] > 0.01 ? temblor[i] * Math.exp(-dt * 4.5) : 0, hay = v > 0.001 || te > 0 || T5 && est.jug[ctx.vo || 0].dentro === i || est.jug.some(p => p.tras > 0 && p.trasI === i); if (!hay && !abiertos[i]) return; const q = abiertos[i] || (abiertos[i] = armaCas(i)); if (q.g.visible !== hay) { q.g.visible = hay; oculta(REF, mapa.muebles.find(m => m.t === REF && m.k === i), hay); elige(p); } if (T5) { q.a.scale.y = est.jug[ctx.vo || 0].dentro === i ? 0.76 : 1; q.a.rotation.x = -v * 1.45 - Math.abs(Math.sin(T * 26)) * te * 0.12; q.g.position.set(o.x + Math.sin(T * 61) * 0.006 * te, 0, o.z); return; } q.a.rotation.y = -Math.max(0, v * 1.12 - 0.12) * 1.75; q.b.rotation.y = v * 1.92; const z = Math.abs(Math.sin(T * 26)) * te; q.a.rotation.y -= z * 0.075; q.b.rotation.y += Math.abs(Math.sin(T * 26 + 0.7)) * te * 0.06; q.g.position.set(o.x + Math.sin(T * 61) * 0.006 * te, 0, o.z + Math.sin(T * 53) * 0.006 * te); });
      const reg = []; for (const p of est.jug) if (p.haz > 0 && p.hazQ === "registra" && p.mira) reg[p.mira.i] = p.haz;
      mapa.cajones.forEach((o, i) => { const h = reg[i]; if (!T3 && est.caj[i] && h === undefined && !cajas[i]) return; let q = cajas[i]; if (!q) { q = cajas[i] = armaCaj(i); if (TAPA) oculta(TAPA[0], o.m, true); else if (T2) oculta("herramientaTapa", o.m, true); else if (!T3) oculta("archivador", o.m, true); elige(p); } let m = est.caj[i] ? 0 : 0.33; if (h !== undefined) { const u = Math.max(0, Math.min(1, (h - 0.12) / 0.36)); m = 0.33 * u * u * (3 - 2 * u); } q.v += (m - q.v) * (1 - Math.exp(-dt * (h !== undefined ? 22 : 9))); if (T5) { q.a.position.set(0, q.v * 0.55, -q.v * 1.15); q.a.rotation.x = -q.v * 2.9; } else if (NV > 1) { if (T2 || T4) q.a.rotation.x = -q.v * 5.4; else q.a.position.x = -q.v * 1.75; } else q.a.position.z = q.v; });
      est.latas.forEach((l, i) => { let q = latas[i]; if (!q) { q = latas[i] = suelta(TIRA[0], TIRA[1]); q.userData.g = i * 1.7; } q.visible = true; q.position.set(l.x, l.y, l.z); if (T3) { if (l.fin || l.n) q.position.y = Math.max(0.1 - Motor.Piscinas.fondo(est, l.x, l.z), Motor.alturaAgua(est, l.x, l.z) + 0.03 + Math.sin(T * 1.9 + i) * 0.012); q.rotation.set(Math.sin(T * 1.3 + i) * 0.25, q.userData.g, Math.cos(T * 1.1 + i) * 0.25); return; } if ((T2 || T4 || T5 || HON) && l.y < 0.05) { const u = est.t - l.t0, suena = T5 && u < Motor.K.bengala && l.fin ? Math.abs(Math.sin(T * 24)) * 0.012 : 0; q.position.y = REPOSA + suena; q.rotation.set(0, q.userData.g, suena * 6); return; } const w = Math.hypot(l.vx, l.vz); if (l.y > 0.05) { q.rotation.set(q.rotation.x + dt * 13, q.userData.g, q.rotation.z + dt * 7); } else { q.userData.r = (q.userData.r || 0) + w * dt / 0.033; q.rotation.set(Math.PI / 2, 0, w > 0.05 ? Math.atan2(l.vx, l.vz) + Math.PI / 2 : q.rotation.z); } }); for (let i = est.latas.length; i < latas.length; i++) latas[i].visible = false;
      while (marcas < est.marcas.length) { const o = est.marcas[marcas++], d = GIROS[o.g]; for (const a of [0.72, -0.78]) { const q = new THREE.Mesh(gCinta, matCinta); q.position.set(o.x + d[0] * 0.004, o.y, o.z + d[1] * 0.004); q.rotation.set(0, o.g * Math.PI / 2, a + (marcas % 5) * 0.03, "YXZ"); q.receiveShadow = true; G.add(q); } }
    },
    suelta() { if (agua) agua.suelta(); if (llama) llama.suelta(); if (pozas) pozas.suelta(); if (adornos) adornos.suelta(); if (fila) fila.suelta(); if (hotel) hotel.suelta(); if (fondo) fondo.suelta(); telas.forEach(t => t.dispose()); ctx.escena.remove(G); G.traverse(o => { if (o.geometry && !Object.values(piezas).includes(o.geometry)) o.geometry.dispose(); }); luz.suelta(); },
  };
}
