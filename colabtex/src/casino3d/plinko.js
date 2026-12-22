/* El plinko en 3D: un tablero déco de pie, con clavos de latón y una bola
   de luz. Cada clavo que toca la bola se enciende y cada casilla que la
   recibe se hunde. El camino lo dice casino-plinko-bola.js. */
import { Scene, Color, SphereGeometry, CylinderGeometry, BoxGeometry, InstancedMesh, Matrix4, MeshStandardMaterial, MeshPhysicalMaterial, PointLight, TorusGeometry, Group } from "three";
import { M, malla, luces, bokeh, camara, sigue, limita, fovPara, monedas, brillo, neon, lienzo, Lluvia, azar, telon } from "./base.js";
import { pinguino } from "./modelos.js";
import { creaBola, avanzaBola, FILA, R_CLAVO, R_BOLA, yCasilla, xCasilla } from "../juegos/casino-plinko-bola.js";

const MAX = 8, COLA = 14;
export const colorCasilla = (c, n) => { const t = Math.pow(Math.abs(c - n / 2) / (n / 2), 0.8), a = [255, 206, 92], b = [235, 40, 74]; return `rgb(${a.map((x, k) => Math.round(x + (b[k] - x) * t)).join(",")})`; };
function texTablero() {
  return lienzo(1024, 1024, (g, w, h) => {
    const q = g.createRadialGradient(w / 2, h * 0.06, 20, w / 2, h * 0.1, h);
    q.addColorStop(0, "#1c5a5c"); q.addColorStop(0.4, "#0d3440"); q.addColorStop(1, "#0a1722"); g.fillStyle = q; g.fillRect(0, 0, w, h);
    // el sol déco: rayos de latón desde la boca
    g.save(); g.translate(w / 2, h * 0.02);
    for (let i = 0; i <= 28; i++) {
      const a = Math.PI * (i / 28), l = h * 1.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - 0.014) * l, Math.sin(a - 0.014) * l); g.lineTo(Math.cos(a + 0.014) * l, Math.sin(a + 0.014) * l); g.closePath();
      g.fillStyle = i % 2 ? "#e8b65a12" : "#e8b65a22"; g.fill();
    }
    g.strokeStyle = "#e8b65a3a"; for (let r = 110; r < 1200; r += 120) { g.lineWidth = r % 240 < 120 ? 5 : 2; g.beginPath(); g.arc(0, 0, r, 0, Math.PI); g.stroke(); }
    g.restore();
    const r = azar(3); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.03})`; g.fillRect(r() * w, r() * h, 2, 2); }
  });
}
/* `alta`: casillas altas con el número de pie, para que en un teléfono se
   lean las trece o diecisiete de los tableros grandes. */
export function plinkoTablero(n, tabla, textoMult, alta = false) {
  const g = new Group(), ex = alta ? 1.3 : 0, alto = yCasilla(n) + 3.0 + ex, ancho = n + 3.2, lat = M.laton(), cy = -(yCasilla(n) / 2 - 0.75) - ex / 2;
  malla(new BoxGeometry(ancho, alto, 0.3), new MeshPhysicalMaterial({ map: texTablero(), roughness: 0.75, clearcoat: 0.12, clearcoatRoughness: 0.6, envMapIntensity: 0.35 }), 0, cy, -0.42, g, false);
  for (const l of [-1, 1]) { malla(new BoxGeometry(0.34, alto + 0.5, 0.95), M.madera(), l * (ancho / 2 + 0.12), cy, -0.12, g); malla(new CylinderGeometry(0.07, 0.07, alto + 0.5, 12), lat, l * (ancho / 2 - 0.08), cy, 0.3, g); malla(new SphereGeometry(0.24, 20, 14), lat, l * (ancho / 2 + 0.12), cy + alto / 2 + 0.4, 0, g); }
  malla(new BoxGeometry(ancho + 0.6, 0.34, 0.95), M.madera(), 0, cy + alto / 2 + 0.12, -0.12, g); malla(new BoxGeometry(ancho + 0.6, 0.34, 1.2), M.madera(), 0, cy - alto / 2 - 0.1, 0, g);
  // la boca
  const boca = malla(new TorusGeometry(0.42, 0.09, 14, 40), lat, 0, FILA * 1.35, 0, g); boca.rotation.x = Math.PI / 2 - 0.25;
  const total = n * (n + 5) / 2, cl = new InstancedMesh(new CylinderGeometry(R_CLAVO * 0.75, R_CLAVO * 1.05, 0.5, 16), new MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.22, envMapIntensity: 1.3 }), total), cab = new InstancedMesh(new SphereGeometry(R_CLAVO * 1.12, 16, 12), new MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.16, envMapIntensity: 1.5 }), total);
  const m = new Matrix4(), rot = new Matrix4().makeRotationX(Math.PI / 2), base = new Color(0xe9bb6c), id = [];
  let k = 0;
  for (let i = 0; i < n; i++) { id.push(k); for (let j = 0; j < i + 3; j++) { const x = j - (i + 2) / 2, y = -i * FILA; m.makeTranslation(x, y, 0).multiply(rot); cl.setMatrixAt(k, m); m.makeTranslation(x, y, 0.25); cab.setMatrixAt(k, m); cl.setColorAt(k, base); cab.setColorAt(k, base); k++; } }
  cl.castShadow = true; g.add(cl, cab);
  // las casillas
  const cas = [];
  for (let c = 0; c <= n; c++) {
    const col = colorCasilla(c, n), t = textoMult(tabla[c]);
    const cara = lienzo(192, alta ? 432 : 160, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, col); q.addColorStop(1, col); x.fillStyle = q; x.fillRect(0, 0, w, h); x.fillStyle = "#ffffff38"; x.fillRect(0, 0, w, 12); x.fillStyle = "#00000030"; x.fillRect(0, h - 18, w, 18); x.fillStyle = "#26070d"; x.textAlign = "center"; x.textBaseline = "middle"; let f = alta ? 164 : 92; do { x.font = `900 ${f}px 'IBM Plex Sans',system-ui,sans-serif`; f -= 4; } while (x.measureText(t).width > (alta ? h - 60 : w - 18)); x.translate(w / 2, h / 2 + 2); if (alta) x.rotate(-Math.PI / 2); x.fillText(t, 0, 0); }, { aniso: 8 });
    const mat = new MeshStandardMaterial({ map: cara, emissiveMap: cara, emissive: 0xffffff, emissiveIntensity: 0.42, roughness: 0.4 }), lado = new MeshStandardMaterial({ color: col, roughness: 0.4, emissive: col, emissiveIntensity: 0.25 });
    const b = malla(new BoxGeometry(0.9, 0.76 + ex, 0.62), [lado, lado, lado, lado, mat, lado], xCasilla(c, n), -yCasilla(n) - 0.42 - ex / 2, 0.02, g); b.userData = { y: b.position.y, g: 0, mat, lado }; cas.push(b);
  }
  g.clavos = { cl, cab, id, base }; g.casillas = cas; g.alto = alto; g.ancho = ancho; g.cy = cy; g.alta = alta;
  return g;
}

export function escenaPlinko({ n, tabla, textoMult, suena, cae, reduce }) {
  const esc = new Scene(), cam = camara(36, 0, 0, 20); esc.background = new Color(0x160a12);
  let tab = null, prende = new Map();
  luces(esc, { foco: [6, 5, 20], fuerza: 2300, ancho: 0.8, relleno: 0.9, lejos: 60 });
  const tl = telon(80, 50, 0x6d1226, 2.2); tl.position.set(0, -6, -7); esc.add(tl);
  const amigo = pinguino({ corbatin: 0xe8b65a, copa: true }); amigo.scale.setScalar(3.1); esc.add(amigo); let alegre = 0;
  const luzB = bokeh(16, [-24, 24, -14, 8, -6, -4], ["#ffb65c", "#ff6a7d", "#ffe0a8", "#5ad0c0", "#c9405c"], 23, [0.8, 2.6]); esc.add(luzB);
  const chispa = new Lluvia(new SphereGeometry(0.05, 8, 6), M.luz(neon("#ffd98a", 1.8)), 120, { g: -9 }), oro = monedas(80, 0.17, { g: -12 }); esc.add(chispa, oro);
  const bolas = [], libres = [];
  for (let i = 0; i < MAX; i++) {
    const g = new Group(); malla(new SphereGeometry(R_BOLA, 28, 20), new MeshPhysicalMaterial({ color: 0xff5d86, emissive: 0xff2460, emissiveIntensity: 1.5, roughness: 0.12, clearcoat: 1 }), 0, 0, 0, g); g.add(brillo(0xff5a8c, 1.5, 0.75));
    const cola = []; for (let j = 0; j < COLA; j++) { const s = brillo(0xff4f7e, 0.62 * (1 - j / COLA) + 0.1, 0); esc.add(s); cola.push(s); }
    g.visible = false; g.cola = cola; esc.add(g); libres.push(g);
  }
  const luz = new PointLight(0xff5a86, 0, 7, 1.7); esc.add(luz);
  const blanco = new Color(0xfff0c8).multiplyScalar(2.4), tmp = new Color();
  let aspecto = 1.4, anchoPx = 900, golpeCam = 0, ultimoClavo = 0;
  const estrecho = () => aspecto < 1.05 && anchoPx / (n + 2) < 30;
  function arma(nn, t2) {
    if (tab) { esc.remove(tab); tab.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const q of [].concat(o.material || [])) { if (q.map && !q.map.compartida) q.map.dispose(); q.dispose(); } }); }
    n = nn; tabla = t2; tab = plinkoTablero(n, tabla, textoMult, estrecho()); esc.add(tab); prende = new Map(); encuadra();
  }
  function encuadra() { const mh = tab.alto / 2 + 0.75, mw = aspecto < 1.05 ? n / 2 + 0.8 : tab.ancho / 2 + 0.6; e.D = 26; amigo.visible = aspecto > 1.45; amigo.position.set(-(tab.ancho / 2 + 3.4), tab.cy - tab.alto / 2 - 0.2, 0.5); cam.fov = fovPara(26, mw, mh, aspecto); cam.updateProjectionMatrix(); }
  const e = {
    escena: esc, camara: cam, flor: 0.45, expo: 1.05,
    mide(w, h) { aspecto = w / h; anchoPx = w; if (tab.alta !== estrecho()) arma(n, tabla); else encuadra(); },
    anima(dt, t) {
      for (let i = bolas.length - 1; i >= 0; i--) {
        const b = bolas[i], fin = avanzaBola(b, dt, p => { prende.set(tab.clavos.id[p.i] + p.j, 1); const q = performance.now(); if (q - ultimoClavo > 35) { ultimoClavo = q; suena("clavo", Math.round(p.i * 16 / n)); } });
        b.g.position.set(b.x, -b.y, 0.06 + Math.sin(b.y * 5) * 0.03); b.g.children[0].rotation.z = -b.x * 4;
        b.hist.unshift([b.x, -b.y]); b.hist.length = Math.min(b.hist.length, COLA);
        b.g.cola.forEach((s, j) => { const h = b.hist[j]; if (h) s.position.set(h[0], h[1], 0); s.material.opacity = h ? 0.42 * (1 - j / COLA) : 0; });
        if (fin) {
          bolas.splice(i, 1); b.g.visible = false; for (const s of b.g.cola) s.material.opacity = 0; libres.push(b.g);
          const c = tab.casillas[b.res.casilla], u = c.userData; u.g = 1; golpeCam = Math.min(1, golpeCam + (b.res.mult >= 10 ? 1 : 0.2));
          if (b.res.pago > b.p) { chispa.lanza(c.position.x, c.userData.y + 0.5, 0.4, reduce ? 6 : 18, { v: 2.4, sube: 5, vida: 0.9 }); if (b.res.mult >= 1.5) alegre = 1.6; if (b.res.mult >= 3) oro.lanza(c.position.x, c.position.y + 0.5, 0.5, Math.min(70, 8 + Math.round(b.res.mult * 3)), { v: 3, sube: 8, vida: 1.8, dir: [0, 0, 1.5] }); }
          cae(b);
        }
      }
      if (bolas.length) { const b = bolas[bolas.length - 1]; luz.position.set(b.x, -b.y, 0.9); }
      luz.intensity = sigue(luz.intensity, bolas.length ? 9 : 0, 10, dt);
      if (prende.size) {
        const { cl, cab, base } = tab.clavos;
        for (const [k, v] of prende) { const q = v - dt * 2.4; tmp.copy(base).lerp(blanco, Math.max(0, q)); cl.setColorAt(k, tmp); cab.setColorAt(k, tmp); if (q <= 0) prende.delete(k); else prende.set(k, q); }
        cl.instanceColor.needsUpdate = cab.instanceColor.needsUpdate = true;
      }
      for (const c of tab.casillas) { const u = c.userData; if (u.g > 0) { u.g = Math.max(0, u.g - dt * 2); const k = u.g; c.position.y = u.y - Math.sin((1 - k) * Math.PI) * 0.3; c.position.z = 0.02 + Math.sin((1 - k) * Math.PI) * 0.2; u.mat.emissiveIntensity = 0.42 + k * 1.5; u.lado.emissiveIntensity = 0.25 + k; } }
      chispa.anima(dt); oro.anima(dt); luzB.anima(t);
      golpeCam = Math.max(0, golpeCam - dt * 1.8); alegre = Math.max(0, alegre - dt);
      if (amigo.visible) { const b = bolas[0], hx = b ? limita((b.x - amigo.position.x) / 8, 0, 1) : 0.5; amigo.rotation.y = 0.5; amigo.anima({ aletas: alegre ? 0.6 + 0.4 * Math.sin(t * 14) : 0.04, mira: [hx, b ? limita((-b.y - amigo.position.y - 4) / 6, -1, 1) : 0], ojos: (t % 3.3) < 0.12 ? 0.1 : 1, feliz: alegre > 0, ladea: Math.sin(t * (alegre ? 9 : 1.2)) * (alegre ? 0.08 : 0.02) }); }
      const q = e.raton || { sx: 0, sy: 0 }, a = reduce ? 0 : Math.sin(t * 0.25) * 0.05 + q.sx * 0.16, el = 0.05 - q.sy * 0.07, D = e.D * (1 - 0.02 * golpeCam);
      cam.position.set(Math.sin(a) * D, tab.cy + 0.15 + Math.sin(el) * D, Math.cos(a) * D); cam.lookAt(Math.sin(t * 40) * 0.05 * golpeCam, tab.cy + 0.15, 0);
    },
    cambia(nn, t2) { arma(nn, t2); },
    suelta(b) { const g = libres.pop(); if (!g) { cae(b); return; } Object.assign(b, creaBola(b.res.camino, n)); b.g = g; b.hist = []; g.visible = true; g.position.set(b.x, -b.y, 0); bolas.push(b); },
    get cayendo() { return bolas.length; }
  };
  arma(n, tabla);
  return e;
}
