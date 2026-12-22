/* Los modelos que se repiten: el pingüino de la casa (crupier, piloto y
   saltador), el avión y la rueda de la ruleta. Todo es geometría armada
   aquí: no hay archivos que bajar. */
import {
  Group, Mesh, InstancedMesh, Matrix4, Shape, ExtrudeGeometry, SphereGeometry, CylinderGeometry, ConeGeometry, TorusGeometry, BoxGeometry,
  OctahedronGeometry, CapsuleGeometry, CircleGeometry, MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, DoubleSide, CatmullRomCurve3, TubeGeometry, Vector3
} from "three";
import { M, TAU, malla, torno, anillo, lienzo, limita, texMadera } from "./base.js";
import { RUEDA, ROJOS } from "../juegos/casino-motor.js";

/* ---------- el pingüino ----------
   Mira hacia +z, con los pies en y = 0 y 1,75 de alto. `anima(o)`:
   aletas 0–1, mira [x, y], ojos (1 abiertos), feliz, triste. */
export function pinguino({ bufanda = 0, corbatin = 0, gafas = false, copa = false, salvavidas = false } = {}) {
  const g = new Group(), cuerpo = new Group(); g.add(cuerpo);
  const negro = new MeshPhysicalMaterial({ color: 0x1b2338, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.5, envMapIntensity: 0.7 });
  const blanco = new MeshStandardMaterial({ color: 0xfdf6ea, roughness: 0.8, envMapIntensity: 0.5 });
  const naranja = new MeshPhysicalMaterial({ color: 0xff8f1f, roughness: 0.4, clearcoat: 0.4, envMapIntensity: 0.6 });
  // el cuerpo, de una pieza hasta la coronilla
  malla(torno([[0, 0.06], [0.34, 0.07], [0.53, 0.2], [0.6, 0.45], [0.57, 0.72], [0.47, 0.96], [0.43, 1.1], [0.44, 1.25], [0.4, 1.44], [0.27, 1.6], [0.1, 1.67], [0, 1.675]], 40), negro, 0, 0, 0, cuerpo);
  const panza = malla(new SphereGeometry(0.5, 32, 24), blanco, 0, 0.5, 0.15, cuerpo); panza.scale.set(0.94, 0.9, 0.98);
  // la máscara de la cara: dos lóbulos
  for (const l of [-1, 1]) { const c = malla(new SphereGeometry(0.235, 24, 18), blanco, l * 0.15, 1.27, 0.25, cuerpo, false); c.scale.set(0.95, 1.05, 0.82); }
  const ojos = [];
  for (const l of [-1, 1]) {
    const o = new Group(); o.position.set(l * 0.155, 1.33, 0.415);
    const pup = malla(new SphereGeometry(0.066, 20, 14), new MeshPhysicalMaterial({ color: 0x0b0d14, roughness: 0.1, clearcoat: 1 }), 0, 0, 0, o, false); pup.scale.set(0.9, 1.15, 0.55);
    malla(new SphereGeometry(0.021, 10, 8), new MeshBasicMaterial({ color: 0xffffff }), 0.02, 0.032, 0.036, o, false);
    cuerpo.add(o); ojos.push(o);
    const m = malla(new CircleGeometry(0.06, 20), new MeshBasicMaterial({ color: 0xff8fa0, transparent: true, opacity: 0.55 }), l * 0.275, 1.2, 0.385, cuerpo, false); m.rotation.y = l * 0.62;
  }
  const pico = malla(new ConeGeometry(0.105, 0.26, 20), naranja, 0, 1.225, 0.53, cuerpo); pico.rotation.x = Math.PI / 2; pico.scale.set(1.15, 1, 0.68);
  const alas = [];
  for (const l of [-1, 1]) {
    const h = new Group(); h.position.set(l * 0.47, 0.98, 0); const a = malla(new SphereGeometry(0.3, 20, 14), negro, l * 0.05, -0.27, 0, h); a.scale.set(0.3, 1.12, 0.62); cuerpo.add(h); alas.push(h);
    const p = malla(new SphereGeometry(0.17, 18, 12), naranja, l * 0.22, 0.055, 0.17, g); p.scale.set(0.95, 0.36, 1.35);
  }
  const cola = malla(new ConeGeometry(0.16, 0.34, 12), negro, 0, 0.22, -0.54, cuerpo); cola.rotation.x = -2.1; cola.scale.z = 0.5;
  if (bufanda) {
    const mb = new MeshStandardMaterial({ color: bufanda, roughness: 0.9 });
    const t = malla(new TorusGeometry(0.43, 0.105, 12, 36), mb, 0, 1.02, 0.02, cuerpo); t.rotation.x = Math.PI / 2; t.scale.set(1, 1.04, 1);
    g.punta = new Group(); g.punta.position.set(-0.28, 0.98, 0.36);
    const p = malla(new BoxGeometry(0.17, 0.5, 0.07), mb, 0, -0.24, 0.04, g.punta); p.geometry.translate(0, 0, 0); cuerpo.add(g.punta);
  }
  if (corbatin) {
    const mc = M.laca(corbatin);
    for (const l of [-1, 1]) { const c = malla(new ConeGeometry(0.13, 0.24, 4), mc, l * 0.13, 1.0, 0.5, cuerpo); c.rotation.z = l * Math.PI / 2; c.scale.z = 0.5; }
    malla(new SphereGeometry(0.06, 14, 10), M.oro(), 0, 1.0, 0.54, cuerpo);
  }
  if (gafas) {
    const cuero = M.mate(0x6b3518), aro = M.laton();
    const gorro = malla(new SphereGeometry(0.455, 28, 16, 0, TAU, 0, Math.PI * 0.46), cuero, 0, 1.27, -0.03, cuerpo); gorro.scale.set(1, 1, 1.03);
    for (const l of [-1, 1]) { const o = malla(new TorusGeometry(0.115, 0.03, 10, 24), aro, l * 0.135, 1.545, 0.31, cuerpo); o.rotation.x = -0.62; const v = malla(new CircleGeometry(0.11, 20), new MeshPhysicalMaterial({ color: 0x8fd8ff, roughness: 0.05, metalness: 0.2, clearcoat: 1 }), l * 0.135, 1.545, 0.312, cuerpo, false); v.rotation.x = -0.62; malla(new SphereGeometry(0.13, 14, 10), cuero, l * 0.42, 1.2, 0, cuerpo).scale.set(0.5, 1.2, 1); }
  }
  if (copa) {
    const n = M.laca(0x120d12, { roughness: 0.6, clearcoat: 0.3 }), c = new Group(); c.position.set(0, 1.6, -0.02); c.rotation.set(-0.06, 0, 0.1);
    malla(new CylinderGeometry(0.42, 0.42, 0.035, 36), n, 0, 0, 0, c); malla(new CylinderGeometry(0.3, 0.27, 0.42, 36), n, 0, 0.22, 0, c); malla(new CylinderGeometry(0.283, 0.279, 0.09, 36), M.laca(0xb3263a), 0, 0.07, 0, c);
    cuerpo.add(c);
  }
  if (salvavidas) {
    g.flota = new Group(); g.flota.visible = false; cuerpo.add(g.flota);
    const t = malla(new TorusGeometry(0.62, 0.17, 14, 40), M.laca(0xfff4e4), 0, 0.62, 0, g.flota); t.rotation.x = Math.PI / 2;
    for (let i = 0; i < 4; i++) { const p = malla(new TorusGeometry(0.62, 0.176, 14, 12, 0.62), M.laca(0xe0342f), 0, 0.62, 0, g.flota); p.rotation.set(Math.PI / 2, 0, i * TAU / 4); }
  }
  g.cuerpo = cuerpo;
  g.anima = ({ aletas = 0, mira = [0, 0], ojos: ab = 1, feliz = false, triste = false, ladea = 0, sq = 0 } = {}) => {
    alas[0].rotation.z = -0.16 - aletas * 1.5; alas[1].rotation.z = 0.16 + aletas * 1.5;
    for (const [i, o] of ojos.entries()) { o.position.x = (i ? 1 : -1) * 0.155 + mira[0] * 0.03; o.position.y = 1.33 + mira[1] * 0.03; o.scale.y = feliz ? 0.35 : triste ? 0.7 : ab; o.rotation.z = triste ? (i ? -0.35 : 0.35) : 0; }
    cuerpo.rotation.z = ladea; cuerpo.scale.set(1 + sq * 0.2, 1 - sq * 0.24, 1 + sq * 0.2);
  };
  g.anima();
  return g;
}

/* ---------- el avión ----------
   Vuela hacia +x. `giraHelice(k)`. El piloto es el pingüino. */
export function avion() {
  const g = new Group(), rojo = M.laca(0xd42a35), crema = M.laca(0xfff0d6), lat = M.laton();
  const t = malla(torno([[0, -2.35], [0.1, -2.33], [0.2, -1.8], [0.38, -0.9], [0.55, 0.1], [0.6, 0.8], [0.56, 1.3], [0.42, 1.55], [0, 1.6]], 40), rojo, 0, 0, 0, g); t.rotation.z = -Math.PI / 2; t.scale.set(1.04, 1, 0.94);
  const f = malla(torno([[0.585, 0.35], [0.617, 0.8], [0.608, 1.02]], 40), crema, 0, 0, 0, g); f.rotation.z = -Math.PI / 2; f.scale.set(1.045, 1, 0.945);
  malla(new TorusGeometry(0.46, 0.06, 12, 36), lat, 1.5, 0, 0, g).rotation.y = Math.PI / 2;
  // las alas: dos planos con puntales de latón
  const ala = (largo, cuerda, mat) => { const s = new Shape(), l = largo, c = cuerda; s.moveTo(-c / 2, -l + 0.4); s.quadraticCurveTo(-c / 2, -l, 0, -l); s.quadraticCurveTo(c / 2, -l, c / 2, -l + 0.4); s.lineTo(c / 2, l - 0.4); s.quadraticCurveTo(c / 2, l, 0, l); s.quadraticCurveTo(-c / 2, l, -c / 2, l - 0.4); s.closePath(); const e = new ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.035, bevelSegments: 3, curveSegments: 14 }); e.rotateX(Math.PI / 2); return new Mesh(e, mat); };
  const baja = ala(2.35, 0.95, rojo), alta = ala(2.75, 1.0, rojo); baja.position.set(0.5, -0.28, 0); alta.position.set(0.66, 0.98, 0);
  for (const a of [baja, alta]) { a.castShadow = a.receiveShadow = true; g.add(a); }
  for (const l of [-1, 1]) {
    for (const [z, r] of [[1.75, 0], [0.42, 0]]) for (const x of [0.3, 0.86]) { const p = malla(new CylinderGeometry(0.03, 0.03, 1.24, 8), lat, x + r, 0.36, l * z, g); p.rotation.z = -0.08; }
    const e = malla(new CircleGeometry(0.34, 32), new MeshStandardMaterial({ color: 0xffd27a, roughness: 0.5, metalness: 0.4 }), 0.66, 1.03, l * 2.0, g, false); e.rotation.x = -Math.PI / 2;
  }
  const est = ala(0.95, 0.52, crema); est.position.set(-2.02, 0.12, 0); est.castShadow = true; g.add(est);
  const s = new Shape(); s.moveTo(-0.42, 0); s.quadraticCurveTo(-0.62, 0.82, -0.12, 0.9); s.quadraticCurveTo(0.2, 0.7, 0.42, 0); s.closePath();
  const der = new Mesh(new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), rojo); der.position.set(-1.98, 0.12, -0.03); der.castShadow = true; g.add(der);
  // el tren
  for (const l of [-1, 1]) { const p = malla(new CylinderGeometry(0.035, 0.035, 0.72, 8), lat, 0.75, -0.66, l * 0.42, g); p.rotation.x = l * -0.35; const r = malla(new TorusGeometry(0.17, 0.08, 12, 24), M.mate(0x1c1518), 0.75, -0.98, l * 0.55, g); void r; malla(new SphereGeometry(0.11, 14, 10), lat, 0.75, -0.98, l * 0.55, g).scale.z = 0.7; }
  // la hélice
  const hel = new Group(); hel.position.set(1.66, 0, 0); g.add(hel);
  const buje = malla(new ConeGeometry(0.16, 0.34, 20), lat, 0.06, 0, 0, hel); buje.rotation.z = -Math.PI / 2;
  const palas = new Group(); hel.add(palas);
  for (let i = 0; i < 2; i++) { const p = malla(new CapsuleGeometry(0.085, 0.86, 6, 12), M.madera(), 0.02, 0, 0, palas); p.geometry.translate(0, 0.52, 0); p.scale.x = 0.35; p.rotation.x = i * Math.PI; }
  const disco = malla(new CircleGeometry(1.06, 40), new MeshBasicMaterial({ color: 0xffe9c4, transparent: true, opacity: 0.13, side: DoubleSide, depthWrite: false }), 0.03, 0, 0, hel, false); disco.rotation.y = Math.PI / 2;
  // la cabina y el piloto
  const cab = malla(new TorusGeometry(0.33, 0.05, 10, 28), M.mate(0x5a2a14), -0.32, 0.5, 0, g); cab.rotation.x = Math.PI / 2; cab.rotation.y = 0.1;
  const vid = malla(new SphereGeometry(0.34, 20, 12, -0.9, 1.8, 0.7, 0.9), new MeshPhysicalMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0.4, roughness: 0.05, side: DoubleSide, clearcoat: 1, depthWrite: false }), -0.16, 0.42, 0, g, false); vid.rotation.y = Math.PI / 2;
  const pil = pinguino({ gafas: true, bufanda: 0xffc247 }); pil.scale.setScalar(0.62); pil.position.set(-0.36, -0.16, 0); pil.rotation.y = Math.PI / 2; g.add(pil);
  g.piloto = pil;
  g.giraHelice = (dt, k = 1) => { palas.rotation.x += dt * (4 + 42 * k); palas.visible = k < 0.8; disco.material.opacity = 0.05 + 0.13 * k; };
  return g;
}

/* ---------- la rueda ----------
   Radio 5. `fija` es el plato de madera; `gira`, lo que rueda (casillas,
   cono y torreta). Los ángulos son los de casino-ruleta-giro.js. */
function texNumeros() {
  return lienzo(4096, 256, (g, w, h) => {
    const c = w / 37;
    RUEDA.forEach((n, i) => {
      const x = i * c, base = n === 0 ? ["#0f8a55", "#0a6a40"] : ROJOS.has(n) ? ["#c9182f", "#9c0f22"] : ["#211a20", "#0f0b0e"], q = g.createLinearGradient(0, 0, 0, h);
      q.addColorStop(0, base[0]); q.addColorStop(1, base[1]); g.fillStyle = q; g.fillRect(x, 0, c + 1, h);
      g.fillStyle = "#fff3dc"; g.font = "700 92px 'IBM Plex Sans',system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.save(); g.translate(x + c / 2, h * 0.54); g.scale(0.92, 1.42); g.fillText(n, 0, 0); g.restore();
    });
    g.fillStyle = "#e8b65a"; for (let i = 0; i < 37; i++) g.fillRect(i * c - 2.5, 0, 5, h);
    g.fillRect(0, 0, w, 7); g.fillRect(0, h - 7, w, 7);
  }, { aniso: 16 });
}
function texCasillas() {
  return lienzo(2048, 128, (g, w, h) => {
    const c = w / 37;
    RUEDA.forEach((n, i) => { g.fillStyle = n === 0 ? "#0d7c4b" : ROJOS.has(n) ? "#ad1528" : "#171216"; g.fillRect(i * c, 0, c + 1, h); });
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#00000000"); q.addColorStop(1, "#000000b0"); g.fillStyle = q; g.fillRect(0, 0, w, h);
  }, { aniso: 8 });
}
export function ruleta() {
  const g = new Group(), fija = new Group(), gira = new Group(); g.add(fija, gira);
  const lat = M.laton(), osc = M.madera({ color: 0x9a7060 });
  const mw = M.madera(); mw.map = texMadera().clone(); mw.map.repeat.set(6, 1); mw.map.needsUpdate = true;
  malla(torno([[4.7, -1.05], [5.35, -1.0], [5.72, -0.55], [5.78, 0.1], [5.66, 0.42], [5.4, 0.52], [5.12, 0.46], [5.0, 0.3]], 128), mw, 0, 0, 0, fija);
  // la pista, y la rampa por donde cae la bola
  malla(torno([[5.0, 0.3], [4.95, 0.16], [4.78, 0.06], [4.55, 0.0], [4.2, -0.16], [3.92, -0.32], [3.9, -0.7]], 128), osc, 0, 0, 0, fija);
  for (const [r, y, a] of [[5.03, 0.34, 0.05], [4.56, 0.015, 0.018], [3.93, -0.3, 0.04]]) { const t = malla(new TorusGeometry(r, a, 10, 128), lat, 0, y, 0, fija); t.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + TAU / 16, d = malla(new OctahedronGeometry(0.13), lat, Math.cos(a) * 4.28, -0.05, Math.sin(a) * 4.28, fija);
    d.scale.set(i % 2 ? 0.75 : 2.1, 0.75, i % 2 ? 2.1 : 0.75); d.rotation.y = -a + Math.PI / 2;
  }
  // lo que gira
  const nums = malla(anillo(3.86, -0.3, 3.24, -0.42), new MeshPhysicalMaterial({ map: texNumeros(), roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15, envMapIntensity: 0.7 }), 0, 0, 0, gira, false);
  const cas = malla(anillo(3.24, -0.6, 2.66, -0.66), new MeshPhysicalMaterial({ map: texCasillas(), roughness: 0.4, clearcoat: 0.6, envMapIntensity: 0.6 }), 0, 0, 0, gira, false); void nums; void cas;
  malla(torno([[3.24, -0.42], [3.24, -0.6]], 128), lat, 0, 0, 0, gira, false).material.side = DoubleSide;
  const tr = new InstancedMesh(new BoxGeometry(0.62, 0.2, 0.035), lat, 37), m = new Matrix4();
  for (let i = 0; i < 37; i++) { const a = i * TAU / 37 - Math.PI / 2; m.makeRotationY(-a); m.setPosition(Math.cos(a) * 2.95, -0.54, Math.sin(a) * 2.95); tr.setMatrixAt(i, m); }
  tr.castShadow = tr.receiveShadow = true; gira.add(tr);
  const mc = M.madera({ color: 0xffd9b8 }); mc.map = texMadera().clone(); mc.map.repeat.set(4, 1); mc.map.needsUpdate = true;
  malla(torno([[2.68, -0.66], [2.66, -0.42], [2.5, -0.36], [1.6, -0.06], [0.9, 0.16], [0.5, 0.3], [0, 0.32]], 128), mc, 0, 0, 0, gira);
  for (const [r, y, a] of [[2.62, -0.4, 0.045], [1.62, -0.045, 0.03], [0.92, 0.17, 0.03]]) { const t = malla(new TorusGeometry(r, a, 10, 96), lat, 0, y, 0, gira); t.rotation.x = Math.PI / 2; }
  malla(torno([[0.52, 0.28], [0.46, 0.42], [0.22, 0.5], [0.16, 0.72], [0.3, 0.86], [0.34, 0.98], [0.2, 1.1], [0.1, 1.16], [0.13, 1.28], [0.11, 1.4], [0, 1.45]], 40), lat, 0, 0, 0, gira);
  for (let i = 0; i < 4; i++) {
    const b = new Group(); b.rotation.y = i * TAU / 4; gira.add(b);
    const c = new CatmullRomCurve3([new Vector3(0.18, 0.9, 0), new Vector3(0.6, 0.98, 0), new Vector3(1.05, 0.78, 0), new Vector3(1.28, 0.66, 0)]);
    malla(new TubeGeometry(c, 18, 0.062, 10), lat, 0, 0, 0, b); malla(new SphereGeometry(0.15, 20, 14), lat, 1.36, 0.64, 0, b);
  }
  g.fija = fija; g.gira = gira;
  return g;
}
/* De la fracción del radio (2D) al radio y la altura de la bola en 3D. */
export function lugarBola(p, br = 0.135) {
  if (p.fase === "pista") { const k = (0.9 - p.r) / 0.035; return [4.8 - 0.12 * k, 0.09 - 0.03 * k + br]; }
  if (p.fase === "reposo") return [2.97, -0.62 + br];
  const b = p.b, s = b * b * (3 - 2 * b), r = 4.68 + (2.97 - 4.68) * s;
  const suelo = r > 4.55 ? 0.05 : r > 3.9 ? 0.0 - (4.55 - r) * 0.49 : r > 3.24 ? -0.32 - (3.9 - r) * 0.15 : -0.62;
  return [r, suelo + br + 0.62 * Math.abs(Math.sin(b * Math.PI * 3.5)) * Math.pow(1 - b, 1.1) * limita(b * 8)];
}
