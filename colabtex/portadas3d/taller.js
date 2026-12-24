/* El taller de los adornos de Navidad: un estudio de fotos en three.js para
   figuras de arcilla. Lo usa solo `navidad/render.cjs`, en el Chromium de quien
   construye; el sitio publica las fotos (juegos/navidad/*.webp), nunca este
   código. (Las portadas de los juegos ya no salen de aquí: ver `portadas/`.)

   La luz: cada foto promedia muchas pasadas. En cada una se mueven la luz
   principal (sombra blanda) y una luz de cúpula desde un punto al azar del
   cielo (oclusión en los rincones), y la cámara medio píxel (bordes suaves). */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { materialCel, entinta } from "./tinta.js";
import tipo from "./lilita-one.json";   // Lilita One, licencia OFL

const V = THREE.Vector3;
const fuente = new Font(tipo);
export { THREE };

/* `q` es la finura de las curvas: 1 para la foto, menos para el video (cada cuadro cuesta). */
export function taller(q = 1) {
  const n = v => Math.max(8, Math.round(v * q));
  const escena = new THREE.Scene();
  const k = { THREE, escena, esperas: [], cam: { p: [0, 5, 12], a: [0, 1, 0], fov: 30 }, luz: { dir: [-5, 9, 6], color: "#fff1dd", f: 2.3, cupula: 1.5, cielo: "#dfe9ff", radio: 1.5, amb: .42 }, brillo: 1 };
  /* Material. `r` aspereza, `me` metal, `b` barniz, `e` luz propia, `t` textura, `o` opacidad. */
  k.m = (color, o = {}) => {
    if (color && color.isMaterial) return color;
    const m = materialCel(color, o); m.userData.e = o.e || 0; m.userData.fondo = !!o.fondo; m.userData.letra = o.letra || 0; m.userData.solido = (o.o ?? 1) >= .85;
    if (o.e) { m.emissive = new THREE.Color(o.ec || color); m.emissiveIntensity = o.e; }
    if (o.t) { m.map = o.t; if (o.e) { m.emissiveMap = o.t; m.emissive = new THREE.Color("#fff"); } }
    if (o.o != null) { m.transparent = true; m.opacity = o.o; m.depthWrite = o.o > .6; }
    return m;
  };
  /* Coloca: [x,y,z], [rx,ry,rz] en grados, escala. */
  k.p = (o, pos = [0, 0, 0], rot = [0, 0, 0], s = 1) => {
    o.position.set(...pos); o.rotation.set(...rot.map(THREE.MathUtils.degToRad));
    Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); return o;
  };
  k.g = (...h) => { const g = new THREE.Group(); g.add(...h.flat(9).filter(Boolean)); return g; };
  k.pon = (...h) => { escena.add(...h.flat(9).filter(Boolean)); };
  const malla = (geo, color, o, pos, rot, s) => {
    const x = new THREE.Mesh(geo, Array.isArray(color) ? color : k.m(color, o)); x.castShadow = !(o && (o.sinSombra || o.o != null)); x.receiveShadow = true;
    return k.p(x, pos, rot, s);
  };
  k.malla = malla;
  k.caja = (w, h, d, c, pos, rot, o = {}) => malla(new RoundedBoxGeometry(w, h, d, q < 1 ? 2 : 5, Math.min(o.rd ?? .12, w / 2.01, h / 2.01, d / 2.01)), c, o, pos, rot, o.s);
  k.esf = (r, c, pos, s, o = {}, rot) => malla(new THREE.SphereGeometry(r, n(r < .2 ? 24 : 48), n(r < .2 ? 16 : 32)), c, o, pos, rot, s);
  k.cil = (r1, r2, h, c, pos, rot, o = {}) => malla(new THREE.CylinderGeometry(r1, r2, h, o.n || n(56), 1, !!o.abierto), c, o, pos, rot, o.s);
  k.toro = (R, r, c, pos, rot, o = {}) => malla(new THREE.TorusGeometry(R, r, n(20), n(72), o.arco ?? Math.PI * 2), c, o, pos, rot, o.s);
  k.caps = (r, l, c, pos, rot, o = {}) => malla(new THREE.CapsuleGeometry(r, l, n(12), n(28)), c, o, pos, rot, o.s);
  /* Ficha: cilindro bajo con el canto redondeado. */
  k.disco = (r, h, c, pos, rot, o = {}) => {
    const b = Math.min(o.rd ?? h * .4, h / 2), pts = [new THREE.Vector2(0, -h / 2)];
    for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI / 2; pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, -h / 2 + b + Math.sin(a) * b)); }
    for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b)); }
    pts.push(new THREE.Vector2(0, h / 2));
    return malla(new THREE.LatheGeometry(pts, n(64)), c, o, pos, rot, o.s);
  };
  k.torno = (perfil, c, pos, rot, o = {}) => malla(new THREE.LatheGeometry(o.recto ? perfil.map(q => new THREE.Vector2(...q)) : new THREE.SplineCurve(perfil.map(q => new THREE.Vector2(...q))).getPoints(n(60)), n(64)), c, { lados: 1, ...o }, pos, rot, o.s);
  k.tubo = (pts, r, c, pos, rot, o = {}) => {
    const cv = new THREE.CatmullRomCurve3(pts.map(q => new V(...q)), !!o.cierra, "catmullrom", o.tension ?? .5);
    const g = [malla(new THREE.TubeGeometry(cv, n(o.seg || 120), r, n(16), !!o.cierra), c, o)];
    if (!o.cierra) for (const q of [pts[0], pts[pts.length - 1]]) g.push(k.esf(r, c, q, 1, o));
    return k.p(k.g(g), pos, rot, o.s);
  };
  /* Extruye un trazo SVG (y hacia abajo, como en SVG), centrado. */
  k.trazo = (d, fondo, c, pos, rot, o = {}) => {
    const ps = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap(q => SVGLoader.createShapes(q));
    const geo = new THREE.ExtrudeGeometry(ps, { depth: fondo, bevelEnabled: true, bevelSize: o.bis ?? .06, bevelThickness: o.bis ?? .06, bevelSegments: q < 1 ? 2 : 5, curveSegments: n(24) });
    geo.scale(1, -1, 1); geo.computeVertexNormals(); geo.center();
    const x = malla(geo, c, { ...o, lados: 1 }, pos, rot, o.s); return x;
  };
  k.txt = (t, tam, fondo, c, pos, rot, o = {}) => {
    /* Letra chica y oscura: sin contorno, sin sombra y con menos bisel, o la tinta tapa los huecos. */
    const letra = tam < .75, osc = letra && !(c && c.isMaterial) && new THREE.Color(c).getHSL({}).l < .3, bis = osc ? tam * .012 : o.bis ?? tam * .035;
    const geo = new TextGeometry(t, { font: fuente, size: tam, depth: fondo, curveSegments: n(10), bevelEnabled: true, bevelSize: bis, bevelThickness: bis, bevelSegments: q < 1 ? 2 : 4 }); geo.center();
    return malla(geo, c, { letra: osc ? 2 : letra ? 1 : 0, ...(osc ? { sinSombra: 1 } : {}), ...o }, pos, rot, o.s);
  };
  /* Textura pintada en un lienzo: f(ctx, w, h). */
  k.tex = (w, h, f) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  k.img = url => { const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const i = new Image(); k.esperas.push(new Promise((r, j) => { i.onload = () => { t.image = i; t.needsUpdate = true; r(); }; i.onerror = () => j(new Error("no carga " + url)); })); i.src = url; return t; };
  /* Carta o placa con esquinas redondas y cara pintada: `cara` es una textura
     y `dorso` un color. De pie, mirando a +z. */
  k.placa = (w, h, d, rd, cara, dorso, pos, rot, o = {}) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + rd, y); s.lineTo(x + w - rd, y); s.quadraticCurveTo(x + w, y, x + w, y + rd); s.lineTo(x + w, y + h - rd); s.quadraticCurveTo(x + w, y + h, x + w - rd, y + h); s.lineTo(x + rd, y + h); s.quadraticCurveTo(x, y + h, x, y + h - rd); s.lineTo(x, y + rd); s.quadraticCurveTo(x, y, x + rd, y);
    const cuerpo = malla(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 12 }), dorso, o, [0, 0, -d / 2]);
    const g2 = new THREE.ShapeGeometry(s, 12), uv = g2.attributes.uv, q = g2.attributes.position;
    for (let i = 0; i < q.count; i++) uv.setXY(i, (q.getX(i) - x) / w, (q.getY(i) - y) / h);
    const f = malla(g2, "#fff", { r: .75, b: 0, ...o, t: cara }, [0, 0, d / 2 + .004]); f.castShadow = false;
    return k.p(k.g(cuerpo, f), pos, rot, o.s);
  };
  /* Resplandor dibujado: discos de luz uno dentro de otro, siempre de cara a la cámara. */
  k.halo = (tam, color, pos, f = .8, atras = 0) => {
    const t = k.tex(256, 256, (c, w) => { [[.98, .13], [.68, .2], [.4, .35], [.2, .6]].forEach(([r, a]) => { c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.arc(w / 2, w / 2, r * w / 2, 0, 7); c.fill(); }); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color, blending: THREE.AdditiveBlending, transparent: true, opacity: f, depthWrite: false, toneMapped: false })); s.position.set(...pos); s.scale.setScalar(tam);
    /* `atras`: detrás de todo menos del fondo, para que el suelo no lo corte. */
    if (atras) { s.material.transparent = false; s.material.depthTest = false; s.renderOrder = -1; } return s;
  };
  k.punto = (color, f, pos, dist = 0) => { const l = new THREE.PointLight(color, f, dist, 1.6); l.position.set(...pos); return l; };
  /* El fondo de estudio: suelo que sube en curva. */
  k.fondo = (c, o = {}) => {
    const z = o.z ?? -9, R = o.R ?? 6, pts = [[60, 0]];
    for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI / 2; pts.push([z - Math.sin(a) * R, R - Math.cos(a) * R]); }
    pts.push([z - R, 90]);
    const pos = [], idx = [];
    pts.forEach(([zz, y]) => { pos.push(-120, y, zz, 120, y, zz); });
    for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const x = new THREE.Mesh(g, k.m(c, { r: .85, b: 0, lados: 1, fondo: 1, ...o })); x.receiveShadow = true; x.position.y = o.y ?? 0; x.renderOrder = -2; escena.add(x);
    escena.background = new THREE.Color(c); return x;
  };
  /* Cielo pintado en degradado (sin sombra), para las escenas al aire libre. */
  k.cielo = (...cs) => { escena.background = k.tex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); cs.forEach((q, i) => g.addColorStop(i / (cs.length - 1), q)); c.fillStyle = g; c.fillRect(0, 0, w, h); }); };
  k.azar = (s = 1) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  return k;
}

/* Tiempo de las animaciones: t va de 0 a 1 y el final empalma con el principio. */
export const T = {
  /* De 0 a 1 entre a y b, suave en las puntas. */
  rampa: (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); },
  recta: (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))),
  /* Sube y vuelve: 0 en a y en b, 1 al medio (un salto). */
  arco: (t, a, b) => { const x = (t - a) / (b - a); return x <= 0 || x >= 1 ? 0 : 4 * x * (1 - x); },
  /* Llega con rebote elástico. */
  resorte: (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x >= 1 ? 1 : x <= 0 ? 0 : 1 - Math.pow(2, -9 * x) * Math.cos(x * 11); },
  cae: (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x; },
  onda: (t, n = 1, f = 0) => Math.sin((t * n + f) * Math.PI * 2),
  mezcla: (a, b, x) => a + (b - a) * x
};

let ren;
/* Prepara el estudio para una escena y devuelve cuadro(t): un lienzo con el
   dibujo entintado. Se dibuja a `fino` veces el tamaño y se achica: así los
   cortes de color y las líneas salen con el borde limpio. */
export async function estudio(k, W, H, fino, corre = [0, 0], zoom = 1) {
  await Promise.all(k.esperas);
  if (!ren) {
    ren = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
    ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFShadowMap; ren.toneMapping = THREE.NoToneMapping;
  }
  const GW = W * fino, GH = H * fino; ren.setPixelRatio(1); ren.setSize(GW, GH, false);
  const e = k.escena, L = k.luz, pinta = entinta(ren, GW, GH);
  const cam = new THREE.PerspectiveCamera(k.cam.fov / zoom, W / H, .1, 400), hacia = new V();
  const alcance = L.alcance ?? 9, sol = new THREE.DirectionalLight(L.color, 1); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, near: .5, far: 80 }); sol.shadow.bias = -.0008; sol.shadow.normalBias = .035; sol.shadow.radius = 1.5; e.add(sol, sol.target);
  const base = new V(...L.dir), c2 = document.createElement("canvas"); c2.width = W; c2.height = H; const x2 = c2.getContext("2d");
  const chico = document.createElement("canvas"); chico.width = W >> 2; chico.height = H >> 2; const xc = chico.getContext("2d");
  return (t = 0) => {
    k.anima && k.anima(t);
    hacia.set(...k.cam.a); cam.position.set(...k.cam.p); cam.fov = k.cam.fov / zoom; cam.lookAt(hacia); if (k.cam.rol) cam.rotateZ(k.cam.rol * Math.PI / 180);
    cam.setViewOffset(W, H, corre[0] * W, corre[1] * H, W, H); cam.updateMatrixWorld();
    sol.target.position.copy(hacia); sol.position.copy(base).add(hacia); pinta(e, cam);
    x2.imageSmoothingQuality = "high"; x2.drawImage(ren.domElement, 0, 0, W, H);
    /* Resplandor del neón: lo muy claro o muy vivo se derrama alrededor. */
    if (k.neon) { xc.filter = `contrast(2.2) brightness(.62) blur(${(W / 160).toFixed(1)}px) saturate(1.5)`; xc.globalCompositeOperation = "copy"; xc.drawImage(c2, 0, 0, chico.width, chico.height); x2.globalCompositeOperation = "lighter"; x2.globalAlpha = k.neon * .6; x2.drawImage(chico, 0, 0, W, H); x2.globalAlpha = 1; x2.globalCompositeOperation = "source-over"; }
    return c2;
  };
}
