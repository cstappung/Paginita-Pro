/* Las mesas de cartas en 3D: el blackjack (con el pingüino de crupier) y
   el video póker. Los naipes son los de casino-naipes.js. Las reglas y el
   orden en que sale cada carta los llevan casino-blackjack.js y
   casino-poker.js; esto reparte, da vuelta y mueve fichas. */
import {
  Scene, Color, Fog, Group, Mesh, Shape, ShapeGeometry, PlaneGeometry, BoxGeometry, TorusGeometry, SphereGeometry, MeshStandardMaterial,
  MeshBasicMaterial, MeshDepthMaterial, DoubleSide, Vector3, AdditiveBlending, ExtrudeGeometry
} from "three";
import { M, TAU, malla, luces, bokeh, camara, sigue, suave, sale, mezcla, fovPara, monedas, brillo, neon, lienzo, pilas, telon, texFieltro, texBrillo, Lluvia } from "./base.js";
import { pinguino } from "./modelos.js";
import { ANCHO, ALTO, pintaNaipe, pintaDorso } from "../juegos/casino-naipes.js";

/* El papel no refleja toda la luz: a blanco puro, el resplandor se comía el dibujo. */
const BLANCO = 0xd2cdc4, blanco = new Color(BLANCO);
export const CW = 1.4, CH = CW * ALTO / ANCHO;
let geoC = null; const tex = {};
function geoCarta() {
  if (geoC) return geoC;
  const s = new Shape(), w = CW / 2, h = CH / 2, r = 0.1;
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -Math.PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, Math.PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
  const g = new ShapeGeometry(s, 5), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / CW + 0.5, p.getY(i) / CH + 0.5);
  return (geoC = g);
}
function texCarta(c) {
  if (tex[c]) return tex[c];
  const t = lienzo(ANCHO, ALTO, g => (c === "dorso" ? pintaDorso(g) : pintaNaipe(g, c)), { aniso: 12 }); t.compartida = true; return (tex[c] = t);
}
const matCarta = t => new MeshStandardMaterial({ map: t, color: BLANCO, roughness: 0.6, envMapIntensity: 0.3 });
/* Un naipe: `giro` 0 = de cara, π = de dorso. */
export class Carta extends Group {
  constructor(c) {
    super(); this.vuelta = new Group(); this.add(this.vuelta);
    this.cara = new Mesh(geoCarta().clone(), matCarta(texCarta(c == null ? "dorso" : c))); this.dorso = new Mesh(geoCarta().clone(), matCarta(texCarta("dorso"))); this.dorso.rotation.y = Math.PI; this.cara.position.z = 0.006; this.dorso.position.z = -0.006;
    for (const m of [this.cara, this.dorso]) { m.castShadow = m.receiveShadow = true; m.customDepthMaterial = new MeshDepthMaterial({ side: DoubleSide, depthPacking: 3201 }); this.vuelta.add(m); }
    this.giro = c == null ? Math.PI : 0; this.giroA = this.giro; this.c = c; this.v = null;
  }
  pon(c) { this.c = c; this.cara.material.map = texCarta(c); this.cara.material.needsUpdate = true; }
}
const _a = new Vector3();

/* ---------- blackjack ---------- */
function texPano() {
  return lienzo(2048, 1280, (g, w, h) => {
    g.fillStyle = "#0e5a42"; g.fillRect(0, 0, w, h); const p = g.createPattern(texFieltro().image, "repeat"); g.globalAlpha = 0.3; g.globalCompositeOperation = "multiply"; g.fillStyle = p; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    const cx = w / 2, cy = -h * 0.342; g.strokeStyle = "#e8b65a"; g.lineWidth = 5; for (const r of [980, 1100]) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); } g.lineWidth = 2; for (const r of [966, 1114]) { g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); }
    const arco = (t, r, f, col, esp) => { g.font = f; g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; const an = [...t].map(c => g.measureText(c).width + esp), tot = an.reduce((a, b) => a + b, 0); let a = Math.PI / 2 + tot / r / 2; [...t].forEach((c, i) => { a -= an[i] / r / 2; g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a - Math.PI / 2); g.fillText(c, 0, 0); g.restore(); a -= an[i] / r / 2; }); };
    arco("BLACKJACK PAGA 3 A 2", 1040, "400 64px Limelight,'IBM Plex Sans',serif", "#f4d08a", 7);
    g.strokeStyle = "#e8b65a55"; g.lineWidth = 3; for (const l of [-1, 1]) for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + l * (0.62 + i * 0.022); g.beginPath(); g.moveTo(cx + Math.cos(a) * 700, cy + Math.sin(a) * 700); g.lineTo(cx + Math.cos(a) * (940 - i * 14), cy + Math.sin(a) * (940 - i * 14)); g.stroke(); }
  }, { aniso: 8 });
}
export function escenaBlackjack({ reduce = false }) {
  const esc = new Scene(), cam = camara(34, 0, 9, 9); esc.background = new Color(0x14070c); esc.fog = new Fog(0x14070c, 20, 40);
  const f = luces(esc, { foco: [2, 13, 5], fuerza: 330, ancho: 0.62, relleno: 0.5 }); f.target.position.set(0, 0, -0.4);
  const tl = telon(60, 26, 0x5e0f20, 2.1); tl.position.set(0, 2, -13); esc.add(tl); const lb = bokeh(18, [-14, 14, -1, 9, -11, -8], ["#ffb65c", "#ff6a4d", "#ffe0a8", "#6fd6c0"], 31, [0.5, 1.5]); esc.add(lb);
  // la mesa: una media luna con su borde acolchado
  const s = new Shape(); s.moveTo(-9.4, 4.4); s.lineTo(9.4, 4.4); s.quadraticCurveTo(9.2, -1.6, 4.6, -4.5); s.quadraticCurveTo(0, -6.6, -4.6, -4.5); s.quadraticCurveTo(-9.2, -1.6, -9.4, 4.4);
  const gp = new ShapeGeometry(s, 24), pp = gp.attributes.position, uv = gp.attributes.uv; for (let i = 0; i < pp.count; i++) uv.setXY(i, pp.getX(i) / 19 + 0.5, (pp.getY(i) + 6.4) / 11.875);
  const pano = malla(gp, new MeshStandardMaterial({ map: texPano(), roughness: 0.95, envMapIntensity: 0.25 }), 0, 0, 0, esc, false); pano.rotation.x = -Math.PI / 2;
  const cto = new ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: true, bevelSize: 0.62, bevelThickness: 0.3, bevelSegments: 8, curveSegments: 40 }), borde = malla(cto, M.madera({ map: null, color: 0x4a1d10 }), 0, -1.06, 0, esc); borde.rotation.x = -Math.PI / 2;
  // el crupier, el zapato, el descarte y la bandeja de fichas
  const cru = pinguino({ corbatin: 0xb3263a, copa: true }); cru.scale.setScalar(2.35); cru.position.set(0, -1.75, -6.0); esc.add(cru);
  const zap = new Group(); zap.position.set(5.6, 0, -2.5); zap.rotation.y = -0.45; esc.add(zap); malla(new BoxGeometry(1.75, 0.95, 2.5), M.laca(0x1a1216), 0, 0.48, 0, zap); malla(new BoxGeometry(1.8, 0.06, 2.55), M.laton(), 0, 0.97, 0, zap); const bz = malla(new PlaneGeometry(1.45, 0.7), matCarta(texCarta("dorso")), 0, 0.42, 1.26, zap, false); bz.rotation.x = -0.3;
  const des = new Group(); des.position.set(-5.7, 0.02, -2.3); des.rotation.y = 0.45; esc.add(des); for (let i = 0; i < 9; i++) { const c = new Carta(null); c.vuelta.rotation.set(-Math.PI / 2, 0, 0); c.position.y = 0.02 + i * 0.025; c.rotation.y = Math.sin(i * 9) * 0.05; des.add(c); }
  const ban = new Group(); ban.position.set(0, 0.02, -3.85); esc.add(ban); malla(new BoxGeometry(5, 0.14, 0.95), M.laca(0x1a1216), 0, 0.05, 0, ban); [100, 25, 10, 5, 1].forEach((v, i) => { const p = pilas(v * 7 > 500 ? 499 : v * 7); p.position.set((i - 2) * 0.95, 0.12, 0); ban.add(p); });

  const oro = monedas(90, 0.14, { g: -12, piso: 0.1 }); esc.add(oro);
  const LADO = () => (e.angosto ? 1.55 : 2.15);
  const lugar = { crupier: (j, n) => [(j - (n - 1) / 2) * (n > 4 ? 0.95 : 1.5), 0.03 + j * 0.02, -1.95], mano: (i, m, j, n) => { const x = m === 1 ? 0 : (i ? 1 : -1) * LADO(); return [x + (j - (n - 1) / 2) * (m > 1 ? 0.56 : n > 3 ? 0.7 : 0.95), 0.03 + j * 0.02, 1.55 - j * 0.06]; } };
  let crup = [], manos = [], fichas = [], yendose = [], animo = 0, animoT = 0, reparte = 0, activaI = -1;
  const foco = malla(new PlaneGeometry(2, 2), new MeshBasicMaterial({ map: texBrillo(), color: neon("#ffcf6b", 1), transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }), 0, 0.02, 1.55, esc, false); foco.rotation.x = -Math.PI / 2; foco.scale.set(2.9, 2.3, 1);
  const nueva = (c, abierta) => { const k = new Carta(c); k.de = [5.4, 0.6, -1.6]; k.position.set(...k.de); k.t = 0; k.dur = reduce ? 0.18 : 0.44; k.giro = Math.PI; k.giroA = abierta ? 0 : Math.PI; k.vuelta.rotation.x = -Math.PI / 2; esc.add(k); reparte = 0.45; return k; };
  const acomoda = () => { crup.forEach((k, j) => (k.a = lugar.crupier(j, crup.length))); manos.forEach((m, i) => m.forEach((k, j) => (k.a = lugar.mano(i, manos.length, j, m.length)))); };
  const e = {
    escena: esc, camara: cam, flor: 0.3, umbral: 1, expo: 1.05,
    mide(w, h) { const a = w / h; e.angosto = a < 1.1; cam.fov = fovPara(12.4, e.angosto ? 3.5 : 5.6, 3.75, a); acomoda(); },
    limpia() { for (const k of [...crup, ...manos.flat()]) { k.de = k.position.toArray(); k.a = [-5.7, 0.5, -2.3]; k.t = 0; k.dur = 0.34; k.giroA = Math.PI; k.adios = true; yendose.push(k); } for (const g of fichas) { g.a = [0, 0.1, g.gano ? 6.5 : -3.9]; g.adios = true; } crup = []; manos = []; activaI = -1; },
    nManos(n) { while (manos.length < n) manos.push([]); },
    crupier(c) { const k = nueva(c, c != null); crup.push(k); acomoda(); },
    mano(i, c) { e.nManos(i + 1); manos[i].push(nueva(c, true)); acomoda(); },
    destapa(c) { const k = crup[1]; k.pon(c); k.giroA = 0; k.salta = 1; },
    separa() { const [a, b] = manos[0]; manos = [[a], [b]]; for (const k of [a, b]) { k.de = k.position.toArray(); k.t = 0; k.dur = 0.4; } acomoda(); },
    /* Las fichas de la mano i: aparecen (o se agrega otra pila al doblar). */
    apuesta(i, monto, n) {
      const x = n === 1 ? 0 : (i ? 1 : -1) * LADO(), mias = fichas.filter(g => !g.adios && g.i === i), hay = mias.reduce((a, g) => a + g.monto, 0);
      mias.forEach((g, j) => { g.a = [x + j * 0.8, 0.02, 3.25]; });
      if (hay >= monto) return;
      const g = pilas(monto - hay); g.scale.setScalar(0.92); g.i = i; g.monto = monto - hay; g.position.set(x, 2.4, 7); g.a = [x + mias.length * 0.8, 0.02, 3.25]; fichas.push(g); esc.add(g);
    },
    activa(i) { activaI = i; },
    fin(neto, pagos) {
      animo = neto > 0 ? -1 : neto < 0 ? 1 : 0; animoT = 2.4;
      pagos.forEach((p, i) => {
        const mias = fichas.filter(g => !g.adios && g.i === i), hay = mias.reduce((a, g) => a + g.monto, 0);
        if (!(p > 0)) { for (const g of mias) { g.a = [g.position.x * 0.3, 0.1, -3.9]; g.adios = true; } return; }
        for (const g of mias) g.gano = true;
        if (p <= hay || !mias.length) return;
        const q = pilas(p - hay); q.scale.setScalar(0.92); q.i = i; q.monto = p - hay; q.gano = true; q.position.set(0, 0.3, -3.6); q.a = [mias[mias.length - 1].a[0] + 0.85, 0.02, 3.25]; fichas.push(q); esc.add(q);
      });
      if (neto > 0) oro.lanza(0, 0.6, 2.2, reduce ? 10 : Math.min(80, 16 + Math.round(neto / 6)), { v: 3.2, sube: 7, vida: 1.9 });
    },
    ancla(que, i = 0) { return que === "crupier" ? _a.set(0, 0.1, -0.52).clone() : _a.set(manos.length > 1 ? (i ? 1 : -1) * LADO() : 0, 0.1, 2.68).clone(); },
    anima(dt, t) {
      for (const k of [...crup, ...manos.flat(), ...yendose]) {
        k.t += dt; const q = sale(k.t / k.dur);
        if (k.t < k.dur) { k.position.set(mezcla(k.de[0], k.a[0], q), mezcla(k.de[1], k.a[1], q) + Math.sin(q * Math.PI) * 0.7, mezcla(k.de[2], k.a[2], q)); k.rotation.y = (1 - q) * 2.4; k.giro = mezcla(Math.PI, k.giroA, suave((k.t / k.dur - 0.35) / 0.65)); if (k.adios) k.giro = mezcla(0, Math.PI, q); }
        else { if (!k.asentada) { k.asentada = true; k.position.set(...k.a); } for (const [c, i] of [["x", 0], ["y", 1], ["z", 2]]) k.position[c] = sigue(k.position[c], k.a[i], 12, dt); k.rotation.y = sigue(k.rotation.y, 0, 14, dt); k.giro = sigue(k.giro, k.giroA, 9, dt); k.salta = Math.max(0, (k.salta || 0) - dt * 2); k.position.y += Math.sin(Math.min(1, k.salta) * Math.PI) * 0.9 * dt * 10; }
        k.vuelta.rotation.set(-Math.PI / 2 + 0.1, 0, 0); k.vuelta.rotateY(k.giro); k.vuelta.position.y = 0.09 + Math.abs(Math.sin(k.giro)) * 0.62;
      }
      for (const k of yendose.filter(k => k.t > k.dur)) { esc.remove(k); k.cara.geometry.dispose(); k.dorso.geometry.dispose(); } yendose = yendose.filter(k => k.t <= k.dur);
      for (const g of fichas) { g.position.x = sigue(g.position.x, g.a[0], 7, dt); g.position.z = sigue(g.position.z, g.a[2], 7, dt); g.position.y = sigue(g.position.y, g.a[1], 9, dt); if (g.adios && Math.abs(g.position.z - g.a[2]) < 0.08) { esc.remove(g); g.muerta = true; } } fichas = fichas.filter(g => !g.muerta);
      const doble = manos.length > 1 && activaI >= 0; foco.position.x = sigue(foco.position.x, doble ? (activaI ? 1 : -1) * LADO() : 0, 9, dt); foco.material.opacity = sigue(foco.material.opacity, doble ? 0.6 + 0.12 * Math.sin(t * 5) : 0, 7, dt);
      reparte = Math.max(0, reparte - dt); animoT = Math.max(0, animoT - dt); const a = animoT ? animo : 0;
      cru.anima({ aletas: reparte ? 0.3 + 0.35 * Math.sin(reparte * 7) : a > 0 ? 0.35 + 0.3 * Math.sin(t * 11) : 0.05 + 0.02 * Math.sin(t * 2), mira: [reparte ? 0.6 : Math.sin(t * 0.5) * 0.4, -0.7], ojos: (t % 3.9) < 0.12 ? 0.1 : 1, feliz: a > 0, triste: a < 0, ladea: Math.sin(t * (a > 0 ? 8 : 1)) * (a > 0 ? 0.05 : 0.015) }); cru.rotation.y = sigue(cru.rotation.y, reparte ? 0.18 : 0, 6, dt);
      lb.anima(t); oro.anima(dt);
      const q = e.raton || { sx: 0, sy: 0 }; cam.position.set(q.sx * 0.7, 8.7 - q.sy * 0.4, 9.1); cam.lookAt(q.sx * 0.1, 0.15, -0.35);
    }
  };
  return e;
}

/* ---------- video póker ---------- */
export function escenaPoker({ reduce = false }) {
  const esc = new Scene(), cam = camara(34, 0, 0, 14); esc.background = new Color(0x14070c);
  const f = luces(esc, { foco: [2.5, 7, 13], fuerza: 470, ancho: 0.6, relleno: 0.5 }); f.target.position.set(0, -1.2, 0);
  const tl = telon(50, 26, 0x6d1226, 1.9); tl.position.z = -5; esc.add(tl);
  // el abanico de neón
  const ab = new Group(); ab.position.set(0, -1.9, -2.6); esc.add(ab); const tubos = [];
  for (let i = 0; i < 5; i++) { const m = M.luz(neon(["#ff5a6e", "#ffb347", "#ffe08a", "#5ad0c0", "#ff5a6e"][i], 1.3)), t = malla(new TorusGeometry(3.6 + i * 0.62, 0.055, 10, 80, Math.PI), m, 0, 0, 0, ab, false); t.receiveShadow = false; tubos.push(m); }
  for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI, b = malla(new BoxGeometry(2.9, 0.05, 0.05), M.laton({ envMapIntensity: 0.6, roughness: 0.6 }), Math.cos(a) * 4.85, Math.sin(a) * 4.85, -0.1, ab, false); b.rotation.z = a; }
  // la consola
  const con = new Group(); con.position.set(0, -2.95, 0); esc.add(con); malla(new BoxGeometry(26, 0.5, 3), M.madera({ color: 0x7a3a26 }), 0, -0.25, 0, con); malla(new BoxGeometry(26, 0.09, 0.09), M.laton(), 0, 0.0, 1.52, con); malla(new BoxGeometry(26, 2.6, 2.6), M.laca(0x2a0e16), 0, -1.7, 0, con);
  const luzS = [], cartas = [];
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 1.66, k = new Carta(null); k.position.set(x, -1.72, 0.45); k.scale.setScalar(1.1); k.giro = k.giroA = Math.PI; k.sube = 0; k.gana = 0; k.apaga = 0; esc.add(k); cartas.push(k);
    const b = malla(new SphereGeometry(0.11, 18, 12), M.luz(new Color(0x5a2a18)), x, 0.05, 1.3, con, false); luzS.push(b); k.halo = brillo(0xffc75a, 3.6, 0); k.halo.position.set(x, -1.7, 0.1); esc.add(k.halo);
    malla(new BoxGeometry(1.5, 0.06, 0.5), M.laton(), x, 0.03, 0.45, con);
  }
  const oro = monedas(120, 0.14, { g: -11 }), chispa = new Lluvia(new SphereGeometry(0.05, 6, 5), M.luz(neon("#ffd98a", 2)), 80, { g: -4 }); esc.add(oro, chispa);
  let fiesta = 0; const apagado = new Color(0x5a2a18), prendido = neon("#ffc94f", 2.2);
  const e = {
    escena: esc, camara: cam, flor: 0.26, umbral: 1, expo: 1.05,
    mide(w, h) { const a = w / h; cam.fov = fovPara(14, 4.5, a < 1.1 ? 3.6 : 3.55, a); cam.setViewOffset(w, h, 0, h * 0.07, w, h); },
    tapa(i) { cartas[i].giroA = Math.PI; }, 
    voltea(i, c) { const k = cartas[i]; k.pon(c); k.giroA = 0; k.brinca = 1; },
    guarda(i, si) { cartas[i].g = si; },
    resultado(gana) { cartas.forEach((k, i) => { k.ga = gana ? (gana[i] ? 1 : 0) : 0; k.ap = gana && !gana[i] ? 1 : 0; }); },
    fiesta(nivel) { fiesta = 0.6 + nivel * 0.7; oro.lanza(0, 1.6, 1.5, reduce ? 12 : 16 + nivel * 20, { v: 4.5, sube: 5, vida: 2 }); chispa.lanza(0, 0.4, 1, 12 + nivel * 12, { v: 7, sube: 3, vida: 1 }); },
    /* El rectángulo de la carta i en la pantalla, para el botón. */
    rect(i, pr) { const x = (i - 2) * 1.66, w = CW * 0.56, h = CH * 0.57, a = pr(_a.set(x - w, -1.72 + h, 0.45)), b = pr(_a.set(x + w, -1.72 - h, 0.45)); return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y }; },
    anima(dt, t) {
      fiesta = Math.max(0, fiesta - dt);
      cartas.forEach((k, i) => {
        k.giro = sigue(k.giro, k.giroA, 11, dt); k.sube = sigue(k.sube, k.g ? 1 : 0, 11, dt); k.gana = sigue(k.gana, k.ga || 0, 6, dt); k.apaga = sigue(k.apaga, k.ap || 0, 6, dt); k.brinca = Math.max(0, (k.brinca || 0) - dt * 3.2);
        k.position.y = -1.72 + k.sube * 0.3 + Math.sin(k.brinca * Math.PI) * 0.22 + k.gana * Math.abs(Math.sin(t * 4 + i * 0.5)) * 0.14; k.position.z = 0.45 + k.sube * 0.35 + Math.abs(Math.sin(k.giro)) * 0.7;
        k.rotation.set(-0.07, 0, Math.sin(t * 0.8 + i) * 0.006); k.vuelta.rotation.y = k.giro; k.halo.position.y = k.position.y; k.halo.material.opacity = Math.max(k.sube * 0.38, k.gana * (0.5 + 0.2 * Math.sin(t * 6)));
        const b = 1 - 0.62 * k.apaga; k.cara.material.color.copy(blanco).multiplyScalar(b); luzS[i].material.color.copy(apagado).lerp(prendido, Math.max(k.sube, k.gana));
      });
      tubos.forEach((m, i) => { if (!m.base) m.base = m.color.clone(); const q = fiesta ? 0.45 + 0.75 * (Math.sin(t * 16 - i * 1.2) > 0 ? 1 : 0) : 0.72 + 0.2 * Math.sin(t * 1.4 - i * 0.8); m.color.copy(m.base).multiplyScalar(q); });
      oro.anima(dt); chispa.anima(dt);
      const q = e.raton || { sx: 0, sy: 0 }; cam.position.set(q.sx * 0.5, 0.35 - q.sy * 0.25, 14); cam.lookAt(q.sx * 0.06, 0.05, 0);
    }
  };
  return e;
}
