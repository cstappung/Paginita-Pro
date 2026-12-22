/* El salón del casino en 3D: seis pedestales en ronda, uno por juego, bajo
   el letrero de bombillas. El de delante es el elegido; se gira con
   flechas, arrastrando o tocando otro pedestal (casino-salon.js). */
import {
  Scene, Color, Fog, Group, InstancedMesh, Matrix4, CylinderGeometry, TorusGeometry, PlaneGeometry, SphereGeometry, CircleGeometry, PointLight, Sprite, SpriteMaterial,
  MeshStandardMaterial, MeshBasicMaterial, MeshPhysicalMaterial, Raycaster, Vector2
} from "three";
import { M, TAU, malla, torno, luces, bokeh, camara, sigue, suave, fovPara, brillo, neon, lienzo, texNube, pilas, telon, mezcla, limita } from "./base.js";
import { pinguino, avion as modeloAvion, ruleta as modeloRuleta } from "./modelos.js";
import { plinkoTablero } from "./plinko.js";
import { Carta, CH } from "./cartas.js";

const RADIO = 5.1, PASO = TAU / 6, ALTO = 0.95;
const REPARTO = {
  avion() {
    const g = new Group(), a = modeloAvion(); a.scale.setScalar(0.62); a.rotation.set(0, -0.42, 0.3); g.add(a);
    const nubes = new Group(); g.add(nubes);
    for (const [x, y, z, r] of [[-0.75, 0.42, 0.25, 1.9], [0.7, 0.36, 0.35, 1.8], [0, 0.5, -0.3, 2.3], [0.05, 0.3, 0.6, 1.7]]) { const n = new Sprite(new SpriteMaterial({ map: texNube(), color: 0xd9b8b4, transparent: true, depthWrite: false, opacity: 0.85 })); n.position.set(x, y, z); n.scale.set(r, r * 0.72, 1); nubes.add(n); }
    g.anima = (dt, t) => { a.position.y = 1.55 + Math.sin(t * 1.4) * 0.09; a.rotation.x = Math.sin(t * 0.9) * 0.1; a.giraHelice(dt, 1); nubes.children.forEach((n, i) => { n.position.x += Math.sin(t * 0.5 + i * 2) * dt * 0.06; }); a.piloto.anima({ mira: [0.6, 0], ojos: (t % 3) < 0.12 ? 0.1 : 1 }); };
    return g;
  },
  pinguino() {
    const g = new Group(), hielo = new MeshPhysicalMaterial({ color: 0x86bdd4, roughness: 0.18, clearcoat: 1, envMapIntensity: 0.8, emissive: 0x0e3c55, emissiveIntensity: 0.7 }), nieve = new MeshStandardMaterial({ color: 0xa9bfcc, roughness: 0.9 });
    malla(torno([[0, -0.12], [0.75, -0.1], [1.12, 0.05], [1.2, 0.2], [1.1, 0.28], [0, 0.3]], 9), hielo, 0, 0.1, 0, g); malla(torno([[1.1, 0.27], [1.02, 0.35], [0, 0.37]], 9), nieve, 0, 0.1, 0, g);
    for (const [x, z, h, r] of [[-0.75, -0.45, 1.15, 0.3], [-0.4, -0.7, 0.8, 0.26], [0.75, -0.5, 0.7, 0.26]]) { const c = malla(new CylinderGeometry(0, r, h, 5), hielo, x, 0.4 + h / 2, z, g); c.rotation.z = x * 0.12; }
    const p = pinguino({ bufanda: 0xd6313f }); p.scale.setScalar(0.92); g.add(p);
    g.anima = (dt, t) => { const u = (t * 0.55) % 1, s = u < 0.4 ? Math.sin(u / 0.4 * Math.PI) : 0; p.position.set(0.05, 0.47 + s * 0.5, 0.15); p.anima({ aletas: s * 0.9 + 0.05, sq: u > 0.4 && u < 0.5 ? (0.5 - u) * 6 : u > 0.94 ? (u - 0.94) * 8 : 0, ojos: (t % 3.3) < 0.12 ? 0.1 : 1, feliz: s > 0.3 }); };
    return g;
  },
  ruleta() {
    const g = new Group(), r = modeloRuleta(); r.scale.setScalar(0.245); r.position.set(0, 0.95, 0); r.rotation.x = 0.62; g.add(r);
    malla(torno([[0.7, 0], [0.62, 0.08], [0.3, 0.2], [0.24, 0.6]], 40), M.laton(), 0, 0, 0, g);
    const b = malla(new SphereGeometry(0.17, 16, 12), new MeshPhysicalMaterial({ color: 0xfffaf0, roughness: 0.1, clearcoat: 1 }), 0, 0.22, 0, r);
    g.anima = (dt, t) => { r.gira.rotation.y = -t * 0.5; b.position.x = Math.cos(-t * 2.1) * 4.75; b.position.z = Math.sin(-t * 2.1) * 4.75; };
    return g;
  },
  blackjack() {
    const g = new Group(); malla(new CylinderGeometry(1.24, 1.24, 0.06, 48), M.fieltro(0x0e5a42), 0, 0.03, 0, g);
    const cs = [[0, -0.34, 0.2, -0.05], [25, 0.38, -0.2, 0.08]].map(([c, x, z, y]) => { const k = new Carta(c); k.scale.setScalar(0.92); k.position.set(x, 0.12 + CH * 0.46 + y, 0.1 - x * 0.35); k.rotation.set(-0.16, 0, z); g.add(k); return k; });
    const p1 = pilas(240), p2 = pilas(35); p1.position.set(-0.5, 0.06, 0.72); p2.position.set(0.62, 0.06, 0.72); p1.scale.setScalar(0.82); p2.scale.setScalar(0.82); g.add(p1, p2);
    g.anima = (dt, t) => cs.forEach((k, i) => { k.vuelta.position.y = Math.sin(t * 1.5 + i) * 0.045; k.vuelta.rotation.y = Math.sin(t * 0.8 + i * 1.4) * 0.12; });
    return g;
  },
  poker() {
    const g = new Group(), cs = [9, 10, 11, 12, 0].map((c, i) => { const k = new Carta(c), a = (i - 2) * 0.27; k.scale.setScalar(0.72); k.position.set(Math.sin(a) * 1.6, 0.12 + Math.cos(a) * 1.6 - 0.62, i * 0.05 - 0.1); k.rotation.z = -a; g.add(k); return k; });
    const m = [0, 1, 2].map(i => { const x = M.luz(neon(["#ff5a6e", "#ffe08a", "#5ad0c0"][i], 1.2)), t = malla(new TorusGeometry(1.12 + i * 0.17, 0.025, 8, 60, Math.PI), x, 0, 0.7, -0.45, g, false); t.receiveShadow = false; x.base = x.color.clone(); return x; });
    malla(new CylinderGeometry(0.6, 0.75, 0.18, 40), M.laton(), 0, 0.09, 0, g);
    g.anima = (dt, t) => { cs.forEach((k, i) => (k.vuelta.position.y = Math.max(0, Math.sin(t * 2.2 - i * 0.55)) * 0.1)); m.forEach((x, i) => x.color.copy(x.base).multiplyScalar(0.7 + 0.5 * Math.max(0, Math.sin(t * 3 - i)))); };
    return g;
  },
  plinko() {
    const g = new Group(), n = 8, tb = plinkoTablero(n, [5.5, 2, 1.1, 1, 0.5, 1, 1.1, 2, 5.5], m => String(m).replace(".", ",")), s = 0.215; tb.scale.setScalar(s); tb.position.set(0, 0.1 - (tb.cy - tb.alto / 2) * s, 0); tb.rotation.x = -0.1; g.add(tb);
    const b = malla(new SphereGeometry(0.27, 18, 14), M.laca(0xe23350), 0, 0, 0.05, tb), cam = [1, -1, -1, 1, 1, 1, -1, 1];
    g.anima = (dt, t) => { const u = (t * 0.32) % 1.25 * 8.6, i = Math.min(8, Math.floor(u)), q = Math.min(1, u - i); let x = 0; for (let k = 0; k < i; k++) x += cam[k] / 2; if (i < 8) x += cam[i] / 2 * q; b.position.x = x; b.position.y = -(Math.min(8, i + (i < 8 ? q * q : 0)) * 0.86) + 0.3 + (i < 8 ? Math.sin(q * Math.PI) * 0.35 : -0.1); b.visible = u < 10; };
    return g;
  }
};
function letrero() {
  const g = new Group(), w = 10.4, h = 2.3, t = lienzo(1536, 340, (c, W, H) => {
    const q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, "#5c1020"); q.addColorStop(1, "#2a0710"); c.fillStyle = q; c.fillRect(0, 0, W, H);
    c.strokeStyle = "#e8b65a"; c.lineWidth = 5; c.strokeRect(46, 46, W - 92, H - 92); c.lineWidth = 2; c.strokeRect(56, 56, W - 112, H - 112);
    c.font = "400 172px Limelight,'IBM Plex Sans',serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = "#ff9a3c"; c.shadowBlur = 30; c.fillStyle = "#ffe3a3"; c.fillText("CASINO PRO", W / 2, H / 2 + 8);
  });
  malla(new PlaneGeometry(w, h), new MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.6 }), 0, 0, 0, g, false);
  const pts = [], nx = 27, ny = 5; for (let i = 0; i <= nx; i++) for (const y of [-1, 1]) pts.push([(i / nx - 0.5) * (w - 0.3), y * (h / 2 - 0.15)]); for (let i = 1; i < ny; i++) for (const x of [-1, 1]) pts.push([x * (w / 2 - 0.15), (i / ny - 0.5) * (h - 0.3)]);
  const b = new InstancedMesh(new SphereGeometry(0.085, 10, 8), new MeshBasicMaterial(), pts.length), m = new Matrix4(), c = new Color(), on = neon("#ffd58a", 1.9), off = new Color(0x6b3a18); pts.forEach(([x, y], i) => b.setMatrixAt(i, m.makeTranslation(x, y, 0.08))); g.add(b);
  const fase = pts.map(([x, y]) => Math.round(Math.atan2(y * 3, x) / TAU * pts.length));
  g.anima = t => { const k = Math.floor(t * 5); fase.forEach((f, i) => b.setColorAt(i, c.copy(((f + k) % 3 + 3) % 3 ? on : off))); b.instanceColor.needsUpdate = true; };
  g.anima(0); return g;
}
/* `orden`: los juegos en el orden de los pedestales. */
export function escenaSalon({ orden, i = 0, cambia = () => {}, reduce = false }) {
  const esc = new Scene(), cam = camara(34, 0, 3, 14); esc.background = new Color(0x12060a); esc.fog = new Fog(0x12060a, 15, 46);
  const f = luces(esc, { foco: [1.5, 10, 12.5], fuerza: 340, ancho: 0.4, relleno: 0.55 }); f.target.position.set(0, 1.2, RADIO - 0.4);
  const tl = telon(60, 24, 0x6d1226, 2.1); tl.position.set(0, 4, -11); esc.add(tl);
  for (const x of [-9, 0, 9]) { const l = new PointLight(0xff8a50, 9, 14, 1.6); l.position.set(x, 1.5, -7.4); esc.add(l); }
  const luzB = bokeh(24, [-15, 15, 0.5, 9, -10, -7], ["#ffb65c", "#ff6a4d", "#ffe0a8", "#6fd6c0", "#c9405c"], 21, [0.5, 1.7]); esc.add(luzB);
  const piso = malla(new CircleGeometry(26, 64), new MeshPhysicalMaterial({ color: 0x14060a, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.35, envMapIntensity: 0.16 }), 0, -ALTO, 0, esc, false); piso.rotation.x = -Math.PI / 2;
  for (const [r, a] of [[RADIO + 1.9, 0.05], [RADIO - 1.9, 0.035]]) { const t = malla(new TorusGeometry(r, a, 8, 120), M.laton(), 0, -ALTO + 0.01, 0, esc, false); t.rotation.x = Math.PI / 2; }
  const let_ = letrero(); let_.position.set(0, 3.15, -7.2); esc.add(let_);
  const ronda = new Group(); esc.add(ronda); const puestos = [];
  orden.forEach((id, k) => {
    const g = new Group(), a = k * PASO; g.position.set(Math.sin(a) * RADIO, 0, Math.cos(a) * RADIO); ronda.add(g);
    malla(torno([[1.5, -ALTO], [1.5, -ALTO + 0.14], [1.32, -ALTO + 0.2], [1.24, -0.24], [1.4, -0.12], [1.42, 0], [0, 0]], 56), M.laca(0x2c0a12, { envMapIntensity: 0.6 }), 0, 0, 0, g);
    const tapa = malla(new CircleGeometry(1.36, 56), M.mate(0x4a1420), 0, 0.006, 0, g, false); tapa.rotation.x = -Math.PI / 2;
    for (const [r, y] of [[1.425, -0.05], [1.51, -ALTO + 0.08]]) { const t = malla(new TorusGeometry(r, 0.035, 8, 64), M.laton(), 0, y, 0, g); t.rotation.x = Math.PI / 2; }
    for (let q = 0; q < 24; q++) { const b = q / 24 * TAU, v = malla(new CylinderGeometry(0.018, 0.018, 0.5, 6), M.laton(), Math.cos(b) * 1.285, -0.5, Math.sin(b) * 1.285, g, false); v.receiveShadow = false; }
    const obra = REPARTO[id](); obra.userData.k = k; g.add(obra); g.obra = obra; g.k = k;
    const h = brillo(0xffb95c, 4.6, 0); h.position.set(0, 1, -0.6); g.add(h); g.halo = h; puestos.push(g);
  });
  let idx = i, giro = -i * PASO, meta = giro, arrastre = false, zoom = 0, zoomA = 0, llega = null, dist = 12;
  const rayo = new Raycaster(), v2 = new Vector2(), n = orden.length;
  const cerca = () => ((Math.round(-meta / PASO) % n) + n) % n;
  const e = {
    escena: esc, camara: cam, flor: 0.3, umbral: 1, expo: 1.08,
    mide(w, h) { const a = w / h; e.estrecho = a < 1.05; dist = 11; let_.scale.setScalar(e.estrecho ? 0.72 : 1); cam.fov = fovPara(dist, e.estrecho ? 2.15 : 4.6, e.estrecho ? 3.7 : 3.35, a); cam.setViewOffset(w, h, 0, h * (e.estrecho ? 0.2 : 0.155), w, h); },
    get idx() { return idx; },
    /* Al más cercano por el lado corto. */
    va(k) { let d = -k * PASO - meta; d -= Math.round(d / TAU) * TAU; meta += d; e.fija(); },
    pasa(s) { meta -= s * PASO; meta = Math.round(meta / PASO) * PASO; e.fija(); },
    fija() { const k = cerca(); if (k !== idx) { idx = k; cambia(k); } },
    arrastra(dx) { arrastre = true; meta += dx * 0.0052; e.fija(); },
    suelta() { arrastre = false; meta = Math.round(meta / PASO) * PASO; e.fija(); },
    /* El pedestal que está en ese punto del lienzo (−1..1), o −1. */
    toca(x, y) { v2.set(x, y); rayo.setFromCamera(v2, cam); const r = rayo.intersectObjects(puestos, true)[0]; let o = r && r.object; while (o && o.k === undefined) o = o.parent; return o ? o.k : -1; },
    /* La cámara se mete en el juego elegido. */
    entra() { zoomA = 1; return new Promise(r => { llega = r; setTimeout(() => { if (llega === r) { llega = null; r(); } }, 620); }); },
    anima(dt, t) {
      giro = sigue(giro, meta, arrastre ? 16 : 6.5, dt); ronda.rotation.y = giro;
      for (const g of puestos) {
        const a = Math.cos(giro + g.k * PASO), k = suave(limita((a - 0.5) * 2)); g.rotation.y = -giro + Math.sin(giro + g.k * PASO) * 0.35;
        const s = 0.86 + 0.24 * k; g.obra.scale.setScalar(s); g.obra.position.y = 0.05 * k * (1 + Math.sin(t * 1.6)); g.halo.material.opacity = 0.16 * k; if (a > -0.35 && g.obra.anima) g.obra.anima(k > 0.5 ? dt : dt * 0.6, t); g.visible = a > -0.8;
      }
      zoom = sigue(zoom, zoomA, 5, dt); const q = e.raton || { sx: 0, sy: 0 };
      cam.position.set(q.sx * 0.7 * (1 - zoom), mezcla(3.1, 2, zoom) - q.sy * 0.35, RADIO + dist * mezcla(1, 0.34, zoom)); cam.lookAt(q.sx * 0.15, mezcla(e.estrecho ? 1.05 : 1.35, 1.1, zoom), RADIO - 1);
      luzB.anima(t); if (!reduce) let_.anima(t);
    }
  };
  return e;
}
export const JUEGOS_SALON = Object.keys(REPARTO);

