/* La raqueta: medidas reales (68,5 cm, cabeza de 100 pulgadas, 16×19 cuerdas).

   El origen está en la mano y +y va hacia la cabeza; +z es la cara que le
   pega a la pelota. Las cuerdas son tubos tejidos de verdad de cerca; de
   lejos, cuando miden menos que un pixel, un plano con su dibujo. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const DULCE = .435;   // de la mano al centro de las cuerdas
const CY = .437, RX = .122, RY = .162, V = (x, y, z) => new THREE.Vector3(x, y, z);

/* barre una sección (elipse a×b) por una curva plana; el lado `a` queda en el plano de la raqueta */
function barrido(pts, cerrada, seg, a, b, rad = 14) {
  const c = new THREE.CatmullRomCurve3(pts, cerrada, "centripetal"), P = [], U = [], I = [], N = V(0, 0, 1), L = c.getLength();
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = c.getPointAt(t), d = c.getTangentAt(t), s = V().crossVectors(N, d).normalize(), A = a(t, p), B = b(t, p);
    for (let j = 0; j <= rad; j++) { const g = j / rad * Math.PI * 2, e = Math.cos(g), f = Math.sin(g), q = Math.sign(e) * Math.abs(e) ** .8, w = Math.sign(f) * Math.abs(f) ** .8; P.push(p.x + s.x * q * A, p.y + s.y * q * A, w * B); U.push(j / rad, t * L * 4); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const k = i * (rad + 1) + j; I.push(k, k + 1, k + rad + 1, k + 1, k + rad + 2, k + rad + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const lienzo = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };

let geo = null;
function geometrias() {
  if (geo) return geo;
  const elipse = []; for (let i = 0; i < 48; i++) { const a = -Math.PI / 2 + i / 48 * Math.PI * 2; elipse.push(V(Math.cos(a) * RX, CY + Math.sin(a) * RY * (Math.sin(a) < 0 ? 1.03 : 1), 0)); }
  const marco = [barrido(elipse, true, 150, () => .0062, () => .0118)];
  for (const s of [-1, 1]) marco.push(barrido([V(s * .0075, .1, 0), V(s * .0095, .15, 0), V(s * .024, .205, 0), V(s * .053, .262, 0), V(s * .083, .318, 0), V(s * .103, .36, 0)], false, 34, () => .0068, t => .0112));
  marco.push(barrido([V(-.056, .2715, 0), V(0, .2655, 0), V(.056, .2715, 0)], false, 14, () => .005, () => .0095));
  // cuerdas: 16 verticales y 19 horizontales, cada una pasa por arriba y por abajo de las otras
  const nv = 16, nh = 19, xs = [], ys = [], cu = []; for (let i = 0; i < nv; i++) { const u = (i + .5) / nv * 2 - 1; xs.push(Math.sign(u) * (.82 * Math.abs(u) + .15 * u * u) * RX * .97); } for (let i = 0; i < nh; i++) { const u = (i + .5) / nh * 2 - 1; ys.push(Math.sign(u) * (.85 * Math.abs(u) + .1 * u * u) * RY * .98); }
  const tubo = (p, q, eje, otros, k) => { const pts = []; const A = eje ? p.y : p.x, B = eje ? q.y : q.x; pts.push(p); otros.filter(o => (eje ? o + CY : o) > A + .002 && (eje ? o + CY : o) < B - .002).forEach((o, i) => { const c = otros.indexOf(o); pts.push(eje ? V(p.x, o + CY, (c + k) % 2 ? .0007 : -.0007) : V(o, p.y, (c + k) % 2 ? .0007 : -.0007)); }); pts.push(q); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, .00072, 5); };
  xs.forEach((x, i) => { const h = RY * Math.sqrt(1 - (x / RX) ** 2); cu.push(tubo(V(x, CY - h * 1.02, 0), V(x, CY + h, 0), 1, ys, i)); }); ys.forEach((y, i) => { const w = RX * Math.sqrt(Math.max(0, 1 - (y / RY) ** 2)); if (w > .02) cu.push(tubo(V(-w, CY + y, 0), V(w, CY + y, 0), 0, xs, i + 1)); });
  // mango: ocho caras, con el grip y el tope
  const oct = new THREE.CylinderGeometry(.0158, .0165, .2, 8, 24).translate(0, .005, 0), P = oct.attributes.position; for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) * .9); oct.computeVertexNormals();
  const tope = new THREE.CylinderGeometry(.0172, .0196, .016, 24).translate(0, -.1, 0), aro = new THREE.TorusGeometry(.0162, .0022, 8, 28).rotateX(Math.PI / 2).scale(.95, 1, 1).translate(0, .102, 0);
  return geo = { marco: mergeGeometries(marco), cuerdas: mergeGeometries(cu), plano: new THREE.CircleGeometry(1, 56).scale(RX * .98, RY * .98, 1).translate(0, CY, 0), grip: oct, tope, aro, xs, ys };
}

/* `c1` pintura principal, `c2` franjas */
export function creaRaqueta(c1 = 0xd8232a, c2 = 0xf2f4f7) {
  const G = geometrias(), g = new THREE.Group(), css = c => "#" + new THREE.Color(c).getHexString();
  const pint = lienzo(64, 1024, (x, w, h) => {   // u = alrededor del tubo, v = a lo largo
    x.fillStyle = "#101114"; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) for (let i = (y / 4) % 2 * 4; i < w; i += 8) { x.fillStyle = "rgba(255,255,255,.05)"; x.fillRect(i, y, 4, 4); }   // carbono
    x.fillStyle = css(c1); x.fillRect(0, 90, w, 300); x.fillRect(0, 620, w, 260); x.fillStyle = css(c2); x.fillRect(0, 392, w, 12); x.fillRect(0, 604, w, 12); x.fillRect(0, 70, w, 16);
    x.save(); x.translate(w * .25, 240); x.rotate(-Math.PI / 2); x.fillStyle = css(c2); x.font = "900 26px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("PAGINITA PRO", 0, 0); x.translate(0, w * .5); x.fillText("PAGINITA PRO", 0, 0); x.restore();
  }); pint.colorSpace = THREE.SRGBColorSpace;
  const cinta = lienzo(128, 128, (x, w, h) => { x.fillStyle = "#808080"; x.fillRect(0, 0, w, h); for (let k = -2; k < 3; k++) { x.strokeStyle = "#1c1c1c"; x.lineWidth = 9; x.beginPath(); x.moveTo(-10, k * 64 + 80); x.lineTo(w + 10, k * 64 + 16); x.stroke(); } for (let i = 0; i < 300; i++) { x.fillStyle = "rgba(20,20,20,.5)"; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 1.3, 0, 7); x.fill(); } }); cinta.repeat.set(1, 4);
  const pon = (geo, m, s = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = s; o.receiveShadow = true; g.add(o); return o; };
  pon(G.marco, new THREE.MeshPhysicalMaterial({ map: pint, roughness: .38, clearcoat: 1, clearcoatRoughness: .06 }));
  pon(G.grip, new THREE.MeshPhysicalMaterial({ color: 0xe9e9e6, roughness: .82, bumpMap: cinta, bumpScale: 1.4, sheen: .3 }), true).material.flatShading = false;
  pon(G.tope, new THREE.MeshPhysicalMaterial({ color: 0x15161a, roughness: .5 })); pon(G.aro, new THREE.MeshPhysicalMaterial({ color: 0x15161a, roughness: .6 }));
  const mc = new THREE.MeshPhysicalMaterial({ color: 0xf0eee2, roughness: .3, clearcoat: .5 }), cerca = pon(G.cuerdas, mc, false);
  const malla = lienzo(1024, 1024, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = "#fff"; x.lineWidth = 7; x.beginPath(); for (const a of G.xs) { const u = (a / (RX * .98) * .5 + .5) * w; x.moveTo(u, 0); x.lineTo(u, h); } for (const a of G.ys) { const v = (.5 - a / (RY * .98) * .5) * h; x.moveTo(0, v); x.lineTo(w, v); } x.stroke(); });
  const lejos = pon(G.plano, new THREE.MeshStandardMaterial({ color: 0xf0eee2, roughness: .4, alphaMap: null, map: malla, transparent: true, side: THREE.DoubleSide, depthWrite: false }), false);
  const sombra = new THREE.Mesh(G.cuerdas, mc); sombra.castShadow = true; sombra.material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); g.add(sombra);
  const p = new THREE.Vector3(); let temblor = 0;
  g.userData = { alcance(cam) { const d = g.getWorldPosition(p).distanceTo(cam.position) * Math.tan(cam.fov * Math.PI / 360); cerca.visible = d < 1.1; lejos.visible = !cerca.visible; }, golpe() { temblor = 1; }, paso(dt) { temblor = Math.max(0, temblor - dt * 7); const z = 1 + temblor * 3 * Math.sin(temblor * 40); cerca.scale.z = z; } };
  return g;
}

/* la pelota: fieltro con pelusa y la costura que da la vuelta */
export function creaPelota() {
  const W = 1024, H = 512, costura = (x, y, z) => { /* curva de la pelota: distancia aproximada a la línea */ const A = .44, t = Math.atan2(z, x), u = A * Math.sin(2 * t); return Math.abs(y - u) / Math.sqrt(1 + 4 * A * A * Math.cos(2 * t) ** 2 * .6); };
  const col = lienzo(W, H, (c, w, h) => { const im = c.createImageData(w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const f = i / w * Math.PI * 2, g = j / h * Math.PI, y = Math.cos(g), x = Math.sin(g) * Math.cos(f), z = Math.sin(g) * Math.sin(f), s = costura(x, y, z), n = .86 + .14 * Math.random(), k = Math.min(1, Math.max(0, (s - .035) / .03)), q = (j * w + i) * 4; d[q] = (236 * (1 - k) + 205 * k) * n; d[q + 1] = (238 * (1 - k) + 232 * k) * n; d[q + 2] = (226 * (1 - k) + 52 * k) * n; d[q + 3] = 255; } c.putImageData(im, 0, 0); });
  col.colorSpace = THREE.SRGBColorSpace;
  const rel = lienzo(W, H, (c, w, h) => { const im = c.createImageData(w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const f = i / w * Math.PI * 2, g = j / h * Math.PI, y = Math.cos(g), s = costura(Math.sin(g) * Math.cos(f), y, Math.sin(g) * Math.sin(f)), k = Math.min(1, Math.max(0, (s - .03) / .05)), v = 255 * (.25 + .5 * k + .25 * k * Math.random()), q = (j * w + i) * 4; d[q] = d[q + 1] = d[q + 2] = v; d[q + 3] = 255; } c.putImageData(im, 0, 0); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(.033, 40, 28), new THREE.MeshPhysicalMaterial({ map: col, emissive: new THREE.Color(.16, .2, .015), bumpMap: rel, bumpScale: 1.5, roughness: .95, sheen: 1, sheenRoughness: .4, sheenColor: new THREE.Color(.75, .9, .3) })); m.castShadow = true; m.scale.setScalar(1.4);
  // un resplandor suave alrededor, para no perderla de vista contra el público
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), r = x.createRadialGradient(32, 32, 6, 32, 32, 32); r.addColorStop(0, "rgba(20,30,0,.75)"); r.addColorStop(.16, "rgba(20,30,0,.6)"); r.addColorStop(.24, "rgba(235,255,110,.75)"); r.addColorStop(1, "rgba(235,255,110,0)"); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); halo.scale.setScalar(.15); m.add(halo); return m;
}
