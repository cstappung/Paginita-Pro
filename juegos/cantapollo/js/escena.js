/* ¡Canta, Pollo! — la pieza de interrogatorios: decorado, luces, cámara y
   partículas. No sabe de reglas ni de golpes: eso es de gags.js. */
import * as THREE from "three";
import { V, goma, bola, acota, mezcla, Resorte } from "./cuerpo.js";

export const caja = (() => {
  /* Cajas con los cantos redondos, que a la luz de la lámpara se notan. */
  const mem = {};
  return (x, y, z, mat, r = .05) => {
    const k = [x, y, z, r].join();
    if (!mem[k]) {
      const s = new THREE.Shape(), a = x / 2 - r, b = y / 2 - r;
      s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
      const e = mem[k] = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, z - 2 * r * .8), bevelEnabled: true, bevelThickness: r * .8, bevelSize: r * .5, bevelOffset: -r * .5, bevelSegments: 3, curveSegments: 5 });
      e.translate(0, 0, -Math.max(.001, z - 2 * r * .8) / 2);
    }
    const m = new THREE.Mesh(mem[k], mat); m.castShadow = m.receiveShadow = true; return m;
  };
})();
export const cil = (r1, r2, h, mat, n = 24, abierto = false) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n, 1, abierto), mat); m.castShadow = m.receiveShadow = true; return m; };
export const esf = (r, mat, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(bola, mat); m.scale.set(r * sx, r * sy, r * sz); m.castShadow = true; return m; };
export const en = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };
export const grupo = (...l) => { const g = new THREE.Group(); l.length && g.add(...l); return g; };
export function lienzo(w, h, f, o = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (o.rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.rep); }
  return t;
}

const PI2 = Math.PI / 2;
/* ---------- partículas ---------- */
class Monton {
  constructor(geo, mat, max, o = {}) {
    this.m = new THREE.InstancedMesh(geo, mat, max); this.m.frustumCulled = false; this.m.castShadow = !!o.sombra; this.max = max; this.l = []; this.o = o;
    this.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.m.count = 0;
    if (o.color) this.m.setColorAt(0, new THREE.Color(1, 1, 1));
  }
  saca(p) { if (this.l.length >= this.max) this.l.shift(); this.l.push(Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6, wx: 0, wy: 0, wz: 0, e: 1, t: 0, vida: 1.4, g: 9, roce: 0, piso: 0, crece: 0 }, p)); }
  paso(dt) {
    const O = Monton.O, C = Monton.C; let n = 0;
    this.l = this.l.filter(p => (p.t += dt) < p.vida);
    for (const p of this.l) {
      const k = Math.exp(-p.roce * dt); p.vx *= k; p.vy = p.vy * k - p.g * dt; p.vz *= k;
      if (p.vaiven) p.x += Math.sin(p.t * 5 + p.rx) * p.vaiven * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < p.piso + .03 && p.vy < 0) { p.y = p.piso + .03; p.vy *= -(p.bota || 0); p.vx *= .6; p.vz *= .6; p.wx *= .4; p.wy *= .4; p.wz *= .4; }
      p.rx += p.wx * dt; p.ry += p.wy * dt; p.rz += p.wz * dt;
      const f = p.t / p.vida, e = p.e * (1 + p.crece * p.t) * Math.min(1, p.t * 18 + .2) * (f > .75 ? (1 - f) * 4 : 1);
      O.position.set(p.x, p.y, p.z); O.rotation.set(p.rx, p.ry, p.rz); O.scale.setScalar(Math.max(.0001, e)); O.updateMatrix();
      this.m.setMatrixAt(n, O.matrix);
      if (this.o.color) this.m.setColorAt(n, C.set(p.c || 0xffffff));
      n++;
    }
    this.m.count = n; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true;
  }
}
Monton.O = new THREE.Object3D(); Monton.C = new THREE.Color();

function geoPluma() {
  const g = new THREE.PlaneGeometry(.12, .34, 3, 7), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .17, w = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(y * .96), 2.4))) * (1 - .25 * y); const x = p.getX(i) * w; p.setXYZ(i, x, p.getY(i), Math.abs(x) * .5 + y * y * .05); }
  g.computeVertexNormals(); return g;
}
function geoEstrella() {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? .065 : .15; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelSize: .012, bevelThickness: .015, bevelSegments: 2 });
}

/* ---------- el mundo ---------- */
export function crearEscena(canvas, { liviano = false } = {}) {
  const ren = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: false });
  ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.toneMapping = THREE.NoToneMapping;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(0x14111f);
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 60);

  const hemi = new THREE.HemisphereLight(0xbfd4ff, 0x6a4a5c, 1.15); sc.add(hemi);
  const llave = new THREE.SpotLight(0xffe2ad, 72, 14, .78, .55, 1.6); llave.position.set(0, 5.2, .9); llave.castShadow = true;
  llave.shadow.mapSize.setScalar(liviano ? 1024 : 2048); llave.shadow.bias = -.0006; llave.shadow.normalBias = .03; llave.shadow.radius = 5; llave.shadow.camera.near = 1; llave.shadow.camera.far = 9;
  sc.add(llave, llave.target); llave.target.position.set(0, .6, .2);
  const frente = new THREE.DirectionalLight(0xffd9c2, 1.25); frente.position.set(2.5, 4, 7); sc.add(frente);
  const contra = new THREE.DirectionalLight(0x6fb3ff, 1.5); contra.position.set(-4, 5, -5); sc.add(contra);
  const contra2 = new THREE.DirectionalLight(0xff7ab8, .8); contra2.position.set(5, 2.4, -4); sc.add(contra2);

  /* paredes y piso */
  const pieza = grupo(); sc.add(pieza);
  const tPiso = lienzo(512, 512, (g, w) => {
    const n = 4, a = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      g.fillStyle = (i + j) % 2 ? "#e9d9b8" : "#a8443c"; g.fillRect(i * a, j * a, a, a);
      g.strokeStyle = "rgba(40,15,20,.35)"; g.lineWidth = 3; g.strokeRect(i * a, j * a, a, a);
    }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? "40,20,20" : "255,240,210"},${Math.random() * .07})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * w, Math.random() * 14, 0, 7); g.fill(); }
  }, { rep: [2.4, 4] });
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(12, 20), new THREE.MeshStandardMaterial({ map: tPiso, roughness: .5 })); piso.rotation.x = -Math.PI / 2; piso.position.z = 6.4; piso.receiveShadow = true; pieza.add(piso);
  const tPared = lienzo(1024, 512, (g, w, h) => {
    g.fillStyle = "#2f8f8b"; g.fillRect(0, 0, w, h);
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "rgba(10,30,60,.45)"); d.addColorStop(.6, "rgba(10,30,60,0)"); g.fillStyle = d; g.fillRect(0, 0, w, h);
    g.fillStyle = "#e2b04a"; g.fillRect(0, h * .72, w, h); g.fillStyle = "#c98e2f"; g.fillRect(0, h * .72, w, 7); g.fillStyle = "#f6dd9a"; g.fillRect(0, h * .705, w, 9);
    g.fillStyle = "#6b2d2a"; g.fillRect(0, h * .945, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${Math.random() < .6 ? "10,30,40" : "255,255,255"},${Math.random() * .06})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, Math.random() * 50, Math.random() * 22, Math.random() * 3, 0, 7); g.fill(); }
    g.strokeStyle = "rgba(15,40,45,.5)"; g.lineWidth = 3; for (const [x, y] of [[130, 20], [820, 30]]) { g.beginPath(); g.moveTo(x, y); let a = x, b = y; for (let i = 0; i < 8; i++) { a += Math.random() * 30 - 12; b += 14 + Math.random() * 12; g.lineTo(a, b); } g.stroke(); }
  });
  const mPared = new THREE.MeshStandardMaterial({ map: tPared, roughness: .85 });
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.6), mPared); fondo.position.set(0, 2.8, -3.2); fondo.receiveShadow = true; pieza.add(fondo);
  const izq = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.6), mPared); izq.rotation.y = Math.PI / 2; izq.position.set(-5.5, 2.8, 1.3); izq.receiveShadow = true; pieza.add(izq);
  const der = izq.clone(); der.rotation.y = -Math.PI / 2; der.position.x = 5.5; pieza.add(der);

  const techo = new THREE.Mesh(new THREE.PlaneGeometry(12, 20), new THREE.MeshStandardMaterial({ color: 0x236468, roughness: .95 })); techo.rotation.x = PI2; techo.position.set(0, 5.55, 1.4); pieza.add(techo);
  for (const x of [-3.6, 0, 3.6]) pieza.add(en(caja(.3, .3, 9, goma(0x5a3220)), x, 5.42, 1.2));
  const mad = goma(0x8a5230, { roughness: .7 }), madO = goma(0x5a3220, { roughness: .7 }), met = new THREE.MeshStandardMaterial({ color: 0x8d99a8, roughness: .35, metalness: .55 }), metO = new THREE.MeshStandardMaterial({ color: 0x39404d, roughness: .5, metalness: .4 });

  /* espejo falso con mirones */
  const espejo = grupo(caja(3.3, 1.75, .16, metO), en(new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.45), new THREE.MeshStandardMaterial({ color: 0x16283d, roughness: .08, metalness: .3, emissive: 0x0d2134, emissiveIntensity: .9 })), 0, 0, .09));
  const mirones = [-.85, .05, .9].map((x, i) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.24 + i * .02, .5, 6, 14), new THREE.MeshBasicMaterial({ color: 0x24425f })); m.position.set(x, -.42 - (i % 2) * .08, .1); m.scale.z = .02; espejo.add(m); const o = [-.08, .08].map(d => { const e = new THREE.Mesh(bola, new THREE.MeshBasicMaterial({ color: 0xcfeaff })); e.scale.set(.035, .045, .005); e.position.set(x + d, .1 - (i % 2) * .08, .115); espejo.add(e); return e; }); return { m, o, y: m.position.y, x }; });
  const brillo = new THREE.Mesh(new THREE.PlaneGeometry(.35, 1.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .07 })); brillo.rotation.z = -.5; brillo.position.set(.5, 0, .12); espejo.add(brillo);
  en(espejo, 0, 3.0, -3.12); pieza.add(espejo);

  /* panel de pistas con hilos rojos */
  const tPanel = lienzo(512, 400, (g, w, h) => {
    g.fillStyle = "#c08a53"; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < .5 ? "rgba(90,50,20,.25)" : "rgba(255,220,170,.2)"; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    const P = [[80, 90, "🐔"], [250, 70, "👣"], [420, 110, "❓"], [110, 280, "🥚"], [290, 250, "🌽"], [430, 300, "🐓"]];
    g.strokeStyle = "#d8232f"; g.lineWidth = 4; g.beginPath(); for (const [a, b] of [[0, 1], [1, 2], [0, 4], [4, 5], [3, 4], [2, 4]]) { g.moveTo(P[a][0], P[a][1]); g.lineTo(P[b][0], P[b][1]); } g.stroke();
    for (const [x, y, e] of P) { g.save(); g.translate(x, y); g.rotate(Math.sin(x) * .16); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(-42, -46, 92, 104); g.fillStyle = "#fbf7ea"; g.fillRect(-46, -52, 92, 104); g.fillStyle = "#bcd6da"; g.fillRect(-38, -44, 76, 70); g.font = "50px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(e, 0, -8); g.fillStyle = "#d8232f"; g.beginPath(); g.arc(0, -48, 8, 0, 7); g.fill(); g.restore(); }
  });
  const panel = grupo(caja(2.1, 1.66, .1, mad), en(new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.5), new THREE.MeshStandardMaterial({ map: tPanel, roughness: .9 })), 0, 0, .06)); en(panel, -3.6, 2.95, -3.1); pieza.add(panel);

  /* afiche */
  const tAf = lienzo(300, 400, (g, w, h) => {
    g.fillStyle = "#f0dfb4"; g.fillRect(0, 0, w, h); g.fillStyle = "#5b2a1a"; g.textAlign = "center"; g.font = "900 50px 'Baloo 2',sans-serif"; g.fillText("SE BUSCA", w / 2, 62); g.font = "150px sans-serif"; g.fillText("🐔", w / 2, 235);
    g.font = "800 30px 'Baloo 2',sans-serif"; g.fillText("Por chamullero", w / 2, 300); g.font = "900 38px 'Baloo 2',sans-serif"; g.fillText("$ 3 LUCAS", w / 2, 352); g.strokeStyle = "#5b2a1a"; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24);
  });
  const afiche = en(new THREE.Mesh(new THREE.PlaneGeometry(.95, 1.27), new THREE.MeshStandardMaterial({ map: tAf, roughness: .9 })), 2.35, 3.05, -3.17, 0, 0, -.06); pieza.add(afiche);

  /* reloj */
  const reloj = grupo(); { const a = cil(.42, .42, .1, goma(0xd8433a), 32); a.rotation.x = Math.PI / 2; const c = cil(.35, .35, .12, goma(0xfffaf0), 32); c.rotation.x = Math.PI / 2; reloj.add(a, c); for (let i = 0; i < 12; i++) { const q = i / 12 * Math.PI * 2, m = caja(.03, .07, .02, metO, .008); m.position.set(Math.sin(q) * .28, Math.cos(q) * .28, .07); m.rotation.z = -q; reloj.add(m); } }
  const aguja = grupo(en(caja(.035, .27, .02, goma(0x22202c), .01), 0, .11, .08)), aguja2 = grupo(en(caja(.05, .18, .02, goma(0x22202c), .01), 0, .07, .075)); aguja2.rotation.z = -1.9; reloj.add(aguja, aguja2, en(esf(.04, goma(0xd8433a)), 0, 0, .09)); en(reloj, 3.75, 3.55, -3.12); pieza.add(reloj);

  /* ventana con la ciudad y la cordillera, en la pared derecha */
  const tCiudad = lienzo(512, 400, (g, w, h) => {
    const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, "#2b2a63"); c.addColorStop(.45, "#b0527e"); c.addColorStop(.75, "#ffb36b"); g.fillStyle = c; g.fillRect(0, 0, w, h);
    const m = (col, y, a, s) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, y - Math.abs(Math.sin(x * s + a) * 60 + Math.sin(x * s * 2.7 + a) * 26)); g.lineTo(w, h); g.fill(); };
    m("#f3e4ef", 250, 1, .012); m("#7d6b9e", 268, 1, .012); m("#54497a", 292, 3, .018);
    for (let x = 0; x < w; x += 34) { const b = 60 + Math.abs(Math.sin(x * 7)) * 90; g.fillStyle = "#231f3d"; g.fillRect(x, h - b, 30, b); for (let y = h - b + 8; y < h; y += 14) for (let q = x + 5; q < x + 26; q += 9) if (Math.random() < .55) { g.fillStyle = "#ffd977"; g.fillRect(q, y, 5, 7); } }
    g.fillStyle = "#231f3d"; g.fillRect(330, 150, 22, 250); g.beginPath(); g.moveTo(330, 150); g.lineTo(341, 110); g.lineTo(352, 150); g.fill();
  });
  const vent = grupo(en(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ map: tCiudad })), 0, 0, 0)); const mv = goma(0xf2e6d0);
  vent.add(en(caja(2.65, .16, .16, mv), 0, .95, .04), en(caja(2.65, .16, .2, mv), 0, -.95, .06), en(caja(.16, 2.0, .16, mv), -1.27, 0, .04), en(caja(.16, 2.0, .16, mv), 1.27, 0, .04), en(caja(.09, 1.8, .1, mv), 0, 0, .03), en(caja(2.4, .09, .1, mv), 0, .1, .03));
  for (let i = -2; i <= 2; i++) vent.add(en(cil(.03, .03, 1.85, metO, 10), i * .48, 0, .1)); en(vent, 5.42, 3.0, .3, 0, -Math.PI / 2, 0); pieza.add(vent);

  /* puerta, en la pared izquierda */
  const puerta = grupo(), hoja = grupo(); { const v = goma(0x35586b); hoja.add(en(caja(1.35, 2.7, .12, v), .675, 1.35, 0), en(caja(.95, .7, .05, goma(0x24414f)), .675, .75, .06), en(new THREE.Mesh(new THREE.PlaneGeometry(.7, .55), new THREE.MeshBasicMaterial({ color: 0xffe6ad })), .675, 2.0, .066), en(esf(.08, goma(0xe8b53a)), 1.2, 1.3, .12)); for (let i = 0; i < 3; i++) hoja.add(en(cil(.018, .018, .56, metO, 8), .47 + i * .2, 2.0, .08)); en(hoja, -.675, 0, 0); puerta.add(en(new THREE.Mesh(new THREE.PlaneGeometry(1.35, 2.7), new THREE.MeshBasicMaterial({ color: 0x0c0a14 })), 0, 1.35, -.05), hoja, en(caja(1.75, .2, .22, madO), 0, 2.8, 0), en(caja(.2, 2.8, .22, madO), -.78, 1.4, 0), en(caja(.2, 2.8, .22, madO), .78, 1.4, 0)); en(puerta, -5.42, 0, .2, 0, Math.PI / 2, 0); pieza.add(puerta); }

  /* muebles del fondo */
  const kardex = grupo(caja(1.0, 1.75, .8, goma(0x6d8f86))); for (let i = 0; i < 3; i++) kardex.add(en(caja(.88, .5, .05, goma(0x7fa69b)), 0, .55 - i * .55, .41), en(caja(.3, .06, .06, metO, .02), 0, .6 - i * .55, .45)); en(kardex, 4.4, .88, -2.6, 0, -.12, 0); pieza.add(kardex);
  const helecho = grupo(cil(.24, .17, .34, goma(0xd9773a))); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, h = esf(.09, goma(i % 2 ? 0x3f9d4e : 0x58bb5e), .7, 4.2, .35); h.position.set(Math.cos(a) * .2, .42, Math.sin(a) * .2); h.rotation.set(Math.sin(a) * .75, 0, -Math.cos(a) * .75); helecho.add(h); } en(helecho, 4.35, 1.95, -2.6); pieza.add(helecho);
  const agua = grupo(en(caja(.52, 1.05, .5, goma(0xf1efe8)), 0, .53, 0), en(cil(.23, .23, .55, new THREE.MeshStandardMaterial({ color: 0x79c8f0, transparent: true, opacity: .75, roughness: .1 })), 0, 1.42, 0), en(esf(.23, new THREE.MeshStandardMaterial({ color: 0x79c8f0, transparent: true, opacity: .75, roughness: .1 }), 1, .5, 1), 0, 1.7, 0), en(caja(.08, .1, .1, goma(0xe0463c), .02), -.1, .85, .28), en(caja(.08, .1, .1, goma(0x3c7be0), .02), .1, .85, .28)); en(agua, -4.55, 0, -2.55, 0, .3, 0); pieza.add(agua);
  const radi = grupo(); for (let i = 0; i < 8; i++) radi.add(en(caja(.13, .8, .16, goma(0xe8ddc7), .05), i * .17, 0, 0)); en(radi, 1.5, .5, -3.0); pieza.add(radi);

  /* la alfombra y la silla */
  const alfombra = new THREE.Mesh(new THREE.CircleGeometry(1.75, 48), new THREE.MeshStandardMaterial({ roughness: .95, map: lienzo(256, 256, (g, w) => { for (const [r, c] of [[128, "#5a2350"], [116, "#f2b33d"], [106, "#5a2350"], [72, "#e2574c"], [62, "#5a2350"]]) { g.fillStyle = c; g.beginPath(); g.arc(128, 128, r, 0, 7); g.fill(); } }) })); alfombra.rotation.x = -Math.PI / 2; alfombra.position.y = .012; alfombra.receiveShadow = true; pieza.add(alfombra);
  function hazSilla() {
    const s = grupo(), r = goma(0xc9553d, { roughness: .55 });
    s.add(en(caja(.95, .12, .85, r, .05), 0, .46, 0), en(caja(.95, .62, .1, r, .05), 0, 1.02, -.44, -.08, 0, 0));
    for (const [x, z] of [[-.4, .34], [.4, .34], [-.4, -.38], [.4, -.38]]) s.add(en(cil(.038, .03, .46, met, 12), x, .23, z));
    s.add(en(cil(.035, .035, .5, met, 10), -.4, .72, -.42), en(cil(.035, .035, .5, met, 10), .4, .72, -.42)); return s;
  }
  const silla = grupo(hazSilla()); sc.add(silla);

  /* mesita con las cosas de los detectives */
  const mesa = grupo(en(caja(1.35, .1, .8, mad), 0, .92, 0)); for (const [x, z] of [[-.58, .3], [.58, .3], [-.58, -.3], [.58, -.3]]) mesa.add(en(cil(.05, .035, .9, madO, 10), x, .45, z));
  const taza = () => { const t = grupo(cil(.1, .08, .16, goma(0xfaf5ea), 20), en(cil(.085, .085, .01, goma(0x5a2f18), 20), 0, .078, 0)); const a = new THREE.Mesh(new THREE.TorusGeometry(.055, .018, 8, 16), goma(0xfaf5ea)); a.position.x = .11; t.add(a); return t; };
  mesa.add(en(taza(), -.42, 1.05, .1), en(caja(.42, .05, .3, goma(0xf4ead0), .01), .05, 1.0, .08, 0, .2, 0), en(caja(.42, .03, .3, goma(0xe9b64a), .01), .1, 1.04, .06, 0, -.1, 0)); en(mesa, -2.95, 0, -1.5, 0, .35, 0); sc.add(mesa);
  const telefono = grupo(caja(.36, .14, .28, goma(0xd8232f), .05), en(caja(.5, .08, .1, goma(0xb51824), .04), 0, .14, 0)); en(telefono, .48, 1.05, .05); mesa.add(telefono);

  /* la lámpara */
  const lampara = grupo(), pant = new THREE.Mesh(new THREE.CylinderGeometry(.16, .72, .5, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x2f7d5b, roughness: .35, side: THREE.DoubleSide, emissive: 0x3a2a10, emissiveIntensity: .5 }));
  lampara.add(en(cil(.015, .015, 1.7, metO, 6), 0, -.85, 0), en(pant, 0, -1.85, 0), en(cil(.16, .16, .1, metO, 20), 0, -1.58, 0), en(new THREE.Mesh(bola, new THREE.MeshBasicMaterial({ color: 0xfff3c9 })), 0, -1.98, 0)); lampara.children[3].scale.setScalar(.17);
  const haz = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3.2, 40, 1, true), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { f: { value: 1 } },
    vertexShader: "varying vec2 u;varying vec3 n;varying vec3 e;void main(){u=uv;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);e=-m.xyz;gl_Position=projectionMatrix*m;}",
    fragmentShader: "varying vec2 u;varying vec3 n;varying vec3 e;uniform float f;void main(){float a=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(1.,.85,.55,pow(u.y,1.6)*a*a*.17*f);}"
  })); haz.position.y = -3.6; lampara.add(haz); lampara.position.set(0, 6.05, .1); sc.add(lampara);
  const cuerda = new Resorte(2, 22, 1.1); cuerda.v[1] = .5;

  /* partículas */
  const luz = c => new THREE.MeshBasicMaterial({ color: c });
  const P = {
    pluma: new Monton(geoPluma(), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8 }), 160, { color: true }),
    estrella: new Monton(geoEstrella(), new THREE.MeshBasicMaterial(), 60, { color: true }),
    humo: new Monton(new THREE.IcosahedronGeometry(.2, 2), new THREE.MeshStandardMaterial({ roughness: 1, transparent: true, opacity: .6 }), 130, { color: true }),
    gota: new Monton(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshStandardMaterial({ roughness: .2 }), 220, { color: true }),
    trozo: new Monton(new THREE.DodecahedronGeometry(.12, 0), new THREE.MeshStandardMaterial({ roughness: .9, flatShading: true }), 140, { color: true, sombra: true }),
    papel: new Monton(new THREE.PlaneGeometry(.1, .15), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 260, { color: true })
  };
  for (const k in P) sc.add(P[k].m);
  const az = (a, b) => a + Math.random() * (b - a);
  const E = {
    THREE, ren, sc, cam, pieza, P, silla, lampara, lampY: 6.05, puerta, hoja, mesa, telefono, vent, espejo, mirones, taza, hazSilla, haz, llave, hemi, frente, contra, contra2, met, metO, mad, madO, cuerda, fondo, izq, der, aguja, luz,
    plumas(p, n = 14, f = 1, c) { for (let i = 0; i < n; i++) P.pluma.saca({ x: p.x + az(-.2, .2), y: p.y + az(-.2, .2), z: p.z + az(-.1, .25), vx: az(-3, 3) * f, vy: az(1, 5) * f, vz: az(-1, 3) * f, g: 1.6, roce: 1.7, wx: az(-6, 6), wy: az(-6, 6), wz: az(-6, 6), vida: az(1.8, 3.6), vaiven: .8, c: c || [0xffd84a, 0xffe989, 0xffc52b, 0xffffff][i % 4], e: az(.7, 1.2) }); },
    estrellas(p, n = 8, f = 1) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + az(0, .4); P.estrella.saca({ x: p.x, y: p.y, z: p.z + .3, vx: Math.cos(a) * 4.2 * f, vy: Math.sin(a) * 4.2 * f, vz: az(0, 1.5), g: 3, roce: 2.5, rx: 0, ry: 0, wx: 0, wy: 0, wz: az(-9, 9), vida: az(.5, .9), c: [0xffe14a, 0xffffff, 0xff9d2e][i % 3], e: az(.8, 1.5) }); } },
    humo(p, n = 10, f = 1, c = 0xf3ece2, o = {}) { for (let i = 0; i < n; i++) P.humo.saca(Object.assign({ x: p.x + az(-.2, .2) * f, y: p.y + az(-.1, .2) * f, z: p.z + az(-.2, .2) * f, vx: az(-2, 2) * f, vy: az(.2, 1.8) * f, vz: az(-1.4, 1.4) * f, g: -.4, roce: 2.6, wx: 1, wy: 1, wz: 0, vida: az(.4, .85), crece: .8, c, e: az(.45, 1.0) * Math.sqrt(f) }, o)); },
    gotas(p, n = 14, f = 1, c = 0x8fd6ff, o = {}) { for (let i = 0; i < n; i++) P.gota.saca(Object.assign({ x: p.x, y: p.y, z: p.z, vx: az(-2.6, 2.6) * f, vy: az(.5, 4) * f, vz: az(-.6, 3) * f, g: 10, vida: az(.6, 1.3), c: Array.isArray(c) ? c[i % c.length] : c, e: az(.6, 1.7) }, o)); },
    trozos(p, n = 20, f = 1, c = [0xb5573d, 0xd98a5f, 0x2f8f8b, 0xe8ddc7], o = {}) { for (let i = 0; i < n; i++) P.trozo.saca(Object.assign({ x: p.x + az(-.6, .6), y: p.y + az(-.8, .8), z: p.z + az(-.1, .1), vx: az(-3, 3) * f, vy: az(0, 5) * f, vz: az(-1, 5) * f, g: 13, bota: .35, wx: az(-9, 9), wy: az(-9, 9), wz: az(-9, 9), vida: az(1.6, 3), c: c[i % c.length], e: az(.5, 1.8) }, o)); },
    papeles(n = 60, x = 0) { for (let i = 0; i < n; i++) P.papel.saca({ x: x + az(-3.6, 3.6), y: az(4, 7), z: az(-1.6, 2.6), vx: 0, vy: az(-1, 0), vz: 0, g: 1.4, roce: 1.2, wx: az(-6, 6), wy: az(-6, 6), wz: az(-6, 6), vida: az(3, 6), vaiven: 1.3, c: [0xff4d6d, 0xffd23f, 0x3ec1d3, 0x7bd66a, 0xb86bff][i % 5] }); }
  };

  /* ---------- cámara ----------
     Un plano es {p:[x,y,z], m:[x,y,z], f}. En vertical se aleja sola hasta que
     quepan `ancho` metros. `golpe(f)` sacude; `plano(p, seg)` viaja. */
  const PLANO = E.PLANO = {
    base: { p: [0, 2.45, 8.6], m: [0, 1.42, 0], f: 31, a: 6.6 }, pollo: { p: [.35, 1.95, 4.7], m: [0, 1.62, 0], f: 30, a: 2.6 }, cara: { p: [.2, 2.05, 3.1], m: [0, 1.95, .1], f: 32, a: 1.5 },
    alto: { p: [2.2, 5.6, 6.2], m: [0, .9, 0], f: 34, a: 5 }, bajo: { p: [-1.1, .7, 5.6], m: [0, 1.7, 0], f: 38, a: 4 }, lado: { p: [5, 2.2, 5], m: [0, 1.5, 0], f: 32, a: 4.6 }
  };
  const C = { p: V(0, 2.45, 8.6), m: V(0, 1.42, 0), f: 31, a: 6.6, vive: 1 }, D = { p: V(0, 2.45, 8.6), m: V(0, 1.42, 0), f: 31, a: 6.6 };
  let v = 3.2, sac = 0, sacT = 0, giro = 0; const aspecto = () => cam.aspect;
  E.plano = (pl, vel = 3.2) => { const q = typeof pl === "string" ? PLANO[pl] : pl; D.p.set(...q.p); D.m.set(...q.m); D.f = q.f || 31; D.a = q.a || 5; v = vel; if (vel >= 99) { C.p.copy(D.p); C.m.copy(D.m); C.f = D.f; C.a = D.a; } };
  E.golpe = f => { sac = Math.max(sac, f); };
  E.ladea = g => { giro = g; };
  /* La libreta tapa un pedazo del lienzo. `ventana` dice qué rectángulo se ve de
     verdad (desde la esquina de arriba a la izquierda): el encuadre se calcula
     para ese y el resto del lienzo es solo lo que sobra hacia los lados. */
  const Q = { W: 1, H: 1, w: 1, h: 1 };
  E.mide = (W, H, dpr, w = W, h = H) => { ren.setPixelRatio(dpr); ren.setSize(W, H, false); Q.W = W; Q.H = H; E.ventana(w, h); };
  E.ventana = (w, h) => { Q.w = w; Q.h = h; cam.aspect = w / h; cam.updateProjectionMatrix(); };
  let gir = 0, tt = 0;
  E.pasoCamara = dt => {
    const k = 1 - Math.exp(-v * dt); C.p.lerp(D.p, k); C.m.lerp(D.m, k); C.f += (D.f - C.f) * k; C.a += (D.a - C.a) * k; gir += (giro - gir) * Math.min(1, dt * 6);
    tt += dt; sac *= Math.exp(-dt * 5.5); sacT += dt * 47;
    const d = C.p.clone().sub(C.m), l = d.length(), asp = aspecto() || 1, tan = Math.tan(C.f * Math.PI / 360), falta = Math.max(1, C.a * acota(.44 + asp * .56, .77, 1) / (2 * l * tan * asp));
    cam.fov = C.f; cam.position.copy(C.m).addScaledVector(d, Math.min(falta, 2.4));
    if (falta > 2.4) cam.fov = 2 * Math.atan(C.a / (2 * l * 2.4 * asp)) * 180 / Math.PI;
    cam.position.x += Math.sin(tt * .5) * .06 + Math.sin(sacT) * sac * .16; cam.position.y += Math.sin(tt * .37) * .04 + Math.cos(sacT * 1.3) * sac * .16;
    cam.lookAt(C.m); cam.rotateZ(gir + Math.sin(sacT * .9) * sac * .03);
    if (Q.w < Q.W || Q.h < Q.H) cam.setViewOffset(Q.w, Q.h, 0, 0, Q.W, Q.H); else if (cam.view) cam.clearViewOffset();
    cam.updateProjectionMatrix();
  };
  E.paso = dt => {
    cuerda.paso(dt); lampara.rotation.x = cuerda.x[0]; lampara.rotation.z = cuerda.x[1];
    llave.position.set(Math.sin(cuerda.x[1]) * 2, 5.2, .9 - Math.sin(cuerda.x[0]) * 2); llave.target.position.set(Math.sin(cuerda.x[1]) * 4.6, .6, .2 - Math.sin(cuerda.x[0]) * 4.6);
    for (const q in P) P[q].paso(dt);
    mirones.forEach((q, i) => { const y = q.y + Math.sin(tt * 1.4 + i * 2) * .03 + (E.fiesta ? Math.abs(Math.sin(tt * 9 + i)) * .16 : 0); q.m.position.y = y; q.o.forEach(e => { e.position.y = y + .52; e.scale.y = Math.sin(tt * .9 + i * 3) > .985 ? .006 : .045; }); });
    E.pasoCamara(dt);
  };
  E.pinta = () => ren.render(sc, cam);
  /* De un punto del mundo a la pantalla, en fracciones. */
  E.aPantalla = p => { const q = p.clone().project(cam); return { x: q.x * .5 + .5, y: -q.y * .5 + .5, z: q.z }; };
  E.bota = () => { ren.dispose(); ren.forceContextLoss?.(); };
  return E;
}
