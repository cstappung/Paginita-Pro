/* «Tu año en Paginita» en 3D (three.js). Se empaqueta aparte
   (`npm run build:anio` → juegos/anio/anio3d.js, ESM) y tu-anio-vista.js lo
   importa al abrir #anio, así que el resto de Juegos no carga three.js.

   La idea: cada partida del año es un cubito del color de su juego, y esos
   mismos cubitos arman todas las escenas. Aquí no se calcula ningún dato:
   la vista manda el nombre de la escena y sus números.

   Un «mundo» es un lienzo, un enjambre (enjambre.js) y un reloj que pone la
   vista (`paso`): sin él nada se mueve, y así la pausa es de verdad y se
   puede filmar cuadro a cuadro. Las figuras son de formas.js. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Vector2, Vector3, Raycaster, Mesh, Group, PlaneGeometry, ShapeGeometry, Shape, CylinderGeometry,
  InstancedMesh, Matrix4, Quaternion, Euler, BufferGeometry, BufferAttribute, MeshStandardMaterial, MeshBasicMaterial, ShadowMaterial, ShaderMaterial,
  DirectionalLight, HemisphereLight, PMREMGenerator, SRGBColorSpace, NeutralToneMapping, PCFShadowMap, CanvasTexture, VideoTexture, DoubleSide
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Enjambre } from "./enjambre.js";
import { deImagen, copa, gema, planeta, monton, torres, marco, junta, podio, libre, rgb, mezclaRgb, azar } from "./formas.js";

const TAU = Math.PI * 2;
const limita = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sigue = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
const suave = x => { x = limita(x); return x * x * (3 - 2 * x); };
const rebote = x => { x = limita(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

/* ---------- de letras e imágenes a cubos ---------- */
function pinta(w, h, f) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true }); f(g); return g.getImageData(0, 0, w, h).data;
}
/* `txt` puede traer varios renglones («20\n26», para la portada del celular). */
function letras(txt, m, o = {}) {
  const L = txt.split("\n"), w = Math.max(400, 190 * Math.max(...L.map(x => x.length)) + 80), h = 60 + 190 * L.length;
  const px = pinta(w, h, g => { g.font = "220px Bungee, 'Lilita One', sans-serif"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = "#fff"; L.forEach((x, i) => g.fillText(x, w / 2, 190 * (i + 1) + 5)); });
  return deImagen(px, w, h, m, Object.assign({ ancho: 11, alto: 6.4 }, o));
}
function emoji(txt, m, o = {}) {
  const px = pinta(320, 320, g => { g.font = "230px 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 160, 172); });
  return deImagen(px, 320, 320, m, Object.assign({ ancho: 9, alto: 9, capas: 3, propio: true }, o));
}
const carga = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

/* ---------- el fondo: color plano de estudio que cambia en un círculo ---------- */
const FONDO = {
  uniforms: { a: { value: new Color() }, b: { value: new Color() }, k: { value: 1 }, centro: { value: new Vector2(0.5, 0.5) }, asp: { value: 1 }, pulso: { value: 0 }, t: { value: 0 }, noche: { value: 0 }, luz: { value: new Color(0) } },
  vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy * 2.0, 1.0, 1.0); }",
  fragmentShader: `varying vec2 v; uniform vec3 a, b; uniform float k, asp, pulso, t, noche; uniform vec2 centro; uniform vec3 luz;
    float azar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec2 d = (v - centro) * vec2(asp, 1.0); float r = length(d), R = length(vec2(asp, 1.0)) * 1.05;
      vec3 c = mix(a, b, step(r, k * R));
      /* aros apenas más claros que se abren con cada pulso */
      float aro = smoothstep(0.0, 0.02, fract(r * 3.0 - t * 0.22) - 0.5);
      c *= 1.0 + (0.035 + 0.05 * pulso) * aro * (1.0 - smoothstep(0.2, 1.1, r));
      c *= 1.0 + 0.16 * (1.0 - smoothstep(0.0, 0.75, r)) - 0.20 * smoothstep(0.55, 1.5, r) - noche * 0.25 * smoothstep(0.1, 0.9, r);
      c += luz * exp(-r * r * 5.0) * (0.85 + 0.15 * pulso) * k;
      gl_FragColor = vec4(c + (azar(gl_FragCoord.xy) - 0.5) / 200.0, 1.0);
    }`
};

/* Una tarjeta de juego: la portada con esquinas redondas y su canto. */
function geoTarjeta(w, h, r) {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  const g = new ShapeGeometry(s, 6), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

/* ---------- las escenas ----------
   Cada una da sus fases: {en: pulsos desde que empieza, forma, estilo,
   metal, brillo, giro: [desde, vaivén, vueltas/s], az, el (la cámara), aire}. */
const ORO = rgb("#ffc32b"), PLATA = rgb("#dfe6f2"), BRONCE = rgb("#d9813f");
const ESCENAS = {
  portada: (m, d) => [{ forma: letras(d.alto ? String(d.anio).replace(/^(..)/, "$1\n") : String(d.anio), m, d.alto ? { capas: 3, orden: "y", ancho: 8, alto: 10 } : { capas: 3 }), estilo: { dur: 1.1, escalon: 1.1, orden: "x", ease: "golpe", modo: "olas", arco: 3 }, giro: [-0.1, 0.32], el: 0.16, aire: 1.12 }],
  partidas: (m, d) => [
    { forma: monton(m), estilo: { dur: 0.95, escalon: Math.max(1, 7 * d.T - 1.15), orden: "indice", caida: 13 }, giro: [0.3, 0, 0.05], el: 0.3, aire: 1.15, nombre: "lluvia" },
    { en: 8, forma: letras(d.texto, m, { capas: 2 }), estilo: { dur: 0.85, escalon: 0.35, orden: "x", ease: "golpe", modo: "salta", arco: 3.5, explota: 3 }, giro: [0, 0.26], el: 0.14, aire: 1.08, nombre: "numero" }],
  adivina: m => [{ forma: letras("?", m, { capas: 3, alto: 8, ancho: 7 }), estilo: { dur: 0.9, escalon: 0.4, orden: "y", modo: "salta", explota: 2 }, giro: [0, 0.75], el: 0.12, aire: 1.1 }],
  favorito: (m, d) => {
    const W = 8.4, H = 6.3, cy = 4.6;
    return [
      { forma: d.imagen ? deImagen(pinta(320, 240, g => g.drawImage(d.imagen, 0, 0, 320, 240)), 320, 240, m, { ancho: W, capas: 1, propio: true, orden: "y" }) : emoji(d.icono, m), sube: cy - H / 2, estilo: { dur: 0.75, escalon: 0.7, orden: "centro", modo: "pulso", explota: 7, arco: 3 }, giro: [0, 0.2], el: 0.06, aire: 1.16, nombre: "mosaico" },
      { en: 6, forma: marco(m, W, H, cy, rgb("#fff6e6")), estilo: { dur: 0.7, escalon: 0.3, orden: "centro", modo: "pulso", explota: 3, arco: 1.5, ease: "golpe" }, giro: [0, 0.26], el: 0.06, aire: 1.06, tarjeta: { W, H, cy }, nombre: "tarjeta" }];
  },
  torres: (m, d) => [{ forma: torres(m, d.cuantos), estilo: { dur: 0.55, escalon: 5 * d.T, orden: "y", modo: "torres", caida: 9 }, giro: [-0.12, 0.22], el: 0.24, aire: 1.12 }],
  variedad: (m, d) => [{ forma: planeta(m, 2.9), estilo: { dur: 1, escalon: 0.5, orden: "y", explota: 2 }, giro: [0, 0, 0.09], el: 0.2, aire: 1, anillo: d.fotos, cabe: [d.fotos.length > 5 ? 14.6 : 12.4, 8.6] }],
  victorias: (m, d) => [{ forma: copa(m, d.tasa / 100, ORO, rgb("#8f1238")), estilo: { dur: 0.8, escalon: 1.5, orden: "y", modo: "salta", ease: "golpe" }, giro: [0, 0, 0.11], el: 0.2, metal: 0.3, aire: 1.12 }],
  rival: (m, d) => {
    const a = Math.floor(m / 2), n = x => ({ capas: 3, alto: 5, ancho: 4.6, color: rgb(x) });
    const pie = (k, c) => podio(k, [[0, 5, 1.1, 2.6]], mezclaRgb(rgb(c), [0, 0, 0], 0.35));
    const lado = (txt, c, k) => { const u = Math.floor(k * 0.62); return junta([[letras(String(txt), u, n(c)), 0, 1.1], [pie(k - u, c)]]); };
    return [{ forma: junta([[lado(d.yo, d.cYo, a), -3.1], [lado(d.el, d.cEl, m - a), 3.1]]), estilo: { dur: 0.7, escalon: 0.9, orden: "x", caida: 11, modo: "salta" }, giro: [0, 0.2], el: 0.12, aire: 1.12 }];
  },
  marca: (m, d) => {
    const c = d.puesto === 1 ? ORO : d.puesto === 2 ? PLATA : d.puesto === 3 ? BRONCE : rgb(d.color), u = Math.floor(m * 0.56);
    const pie = podio(m - u, [[0, 4.6, 2.6, 2.6], [-4.1, 3.6, 1.7, 2.6], [4.1, 3.6, 1, 2.6]], rgb("#5a4bd1"));
    return [{ forma: junta([[letras(String(d.puesto), u, { capas: 3, alto: 6.4, ancho: 5 + String(d.puesto).length, color: c }), 0, 2.6], [pie]]), estilo: { dur: 0.8, escalon: 1, orden: "y", modo: "salta", caida: 12 }, giro: [0, 0.34], el: 0.12, metal: 0.3, aire: 1.1 }];
  },
  logros: m => [{ forma: gema(m, ["#ffffff", "#ffd1ec", "#ff5fb0", "#ff9ccf", "#e0308c", "#ffb8dd"].map(rgb)), estilo: { dur: 0.9, escalon: 0.6, orden: "centro", explota: 5, ease: "golpe", modo: "salta" }, giro: [0, 0, 0.13], el: 0.28, metal: 0.25, aire: 1.18 }],
  monedas: m => {
    const px = pinta(400, 400, g => { g.fillStyle = "#ffb81c"; g.beginPath(); g.arc(200, 200, 190, 0, 7); g.fill(); g.fillStyle = "#e8890c"; g.beginPath(); g.arc(200, 200, 150, 0, 7); g.fill(); g.fillStyle = "#ffe27a"; g.font = "230px Bungee, 'Lilita One', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("P", 206, 212); });
    return [{ forma: deImagen(px, 400, 400, m, { ancho: 7.6, capas: 2, propio: true, suelto: ORO }), sube: 1.1, estilo: { dur: 0.8, escalon: 0.5, orden: "centro", explota: 3, modo: "salta" }, giro: [0, 0, 0.2], el: 0.12, metal: 0.35, monedas: true, aire: 1.16 }];
  },
  constancia: m => [{ forma: emoji("🔥", m, { ancho: 9, alto: 10, capas: 4 }), estilo: { dur: 0.8, escalon: 0.9, orden: "y", modo: "llama" }, giro: [0, 0.4], el: 0.08, brillo: 0.4, aire: 1.12 }],
  personalidad: (m, d) => [
    { forma: libre(m, { lado: 0.3, ancho: 9, alto: 10 }), estilo: { dur: 0.8, escalon: 0.3, modo: "vortice", ritmo: 1 }, giro: [0, 0], el: 0.3, aire: 1, nombre: "remolino" },
    { en: 8, forma: emoji(d.icono, m), sube: 0.4, estilo: { dur: 0.7, escalon: 0.25, orden: "centro", explota: 8, ease: "golpe", modo: "salta" }, giro: [0, 0.42], el: 0.1, aire: 1.12, nombre: "revela" }],
  final: (m, d) => [{ forma: libre(m, { lado: 0.21, ancho: 17, alto: 11, c: colores(m, ["#ff4b33", "#ffc928", "#36d6ff", "#ff5fa2", "#8ee04e", "#ffffff"]) }), estilo: { dur: 0.9, escalon: 0.3, modo: "fuegos", compas: d.T * 8 }, giro: [0, 0], el: 0.06, brillo: 0.45, aire: 1, llena: true }]
};
/* Cada ráfaga de los fuegos es de un color (11 ráfagas, como en el enjambre). */
function colores(m, lista) { const L = lista.map(rgb), c = new Float32Array(m * 3); for (let i = 0; i < m; i++) c.set(i % 5 === 0 ? [1, 1, 0.85] : L[(i % 11) % L.length], i * 3); return c; }

export function creaMundo(lienzo, { movil = false, quieto = false } = {}) {
  const pintor = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: "high-performance" });
  pintor.outputColorSpace = SRGBColorSpace; pintor.toneMapping = NeutralToneMapping; pintor.toneMappingExposure = 1.05;
  pintor.shadowMap.enabled = true; pintor.shadowMap.type = PCFShadowMap; pintor.autoClear = false;
  const escena = new Scene(), camara = new PerspectiveCamera(28, 1, 0.5, 200), TOPE = movil ? 1700 : 2800;
  const pm = new PMREMGenerator(pintor); escena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; escena.environmentIntensity = 0.5; pm.dispose();

  const matFondo = new ShaderMaterial(Object.assign({ depthTest: false, depthWrite: false, toneMapped: false }, FONDO));
  const fondo = new Mesh(new PlaneGeometry(1, 1), matFondo); fondo.frustumCulled = false; fondo.renderOrder = -10; escena.add(fondo);
  const U = matFondo.uniforms;

  const sol = new DirectionalLight(0xffffff, 2.9), cielo = new HemisphereLight(0xffffff, 0x7a6a90, 0.6);
  sol.position.set(-9, 15, 8); sol.castShadow = true; sol.shadow.mapSize.setScalar(movil ? 1024 : 2048); sol.shadow.radius = 5; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 14, bottom: -8, near: 1, far: 46 }); escena.add(sol, sol.target, cielo);
  const matSuelo = new ShadowMaterial({ opacity: 0.3 }), suelo = new Mesh(new PlaneGeometry(120, 120), matSuelo); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; escena.add(suelo);

  const uBrillo = { value: 0 };
  const mat = new MeshStandardMaterial({ roughness: 0.36, metalness: 0 });
  mat.onBeforeCompile = s => { s.uniforms.uBrillo = uBrillo; s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uBrillo;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * uBrillo;"); };
  const enj = new Enjambre(new RoundedBoxGeometry(1, 1, 1, movil ? 1 : 2, 0.13), mat, TOPE);
  escena.add(enj.malla);

  /* la lluvia de monedas, el anillo de portadas y la tarjeta del favorito */
  const nMon = movil ? 40 : 70, matMon = new MeshStandardMaterial({ color: 0xffb21a, metalness: 0.75, roughness: 0.28 });
  const monedas = new InstancedMesh(new CylinderGeometry(0.42, 0.42, 0.1, 26), matMon, nMon); monedas.castShadow = true; monedas.frustumCulled = false; monedas.visible = false; escena.add(monedas);
  const azM = Float32Array.from({ length: nMon * 4 }, azar(9)), m4 = new Matrix4(), q4 = new Quaternion(), e4 = new Euler(), v3 = new Vector3(), s3 = new Vector3();
  let kMon = 0, anillo = null, tarjeta = null, viejas = [];
  const texturas = new Map();
  function textura(img, w = 512, h = 384) {
    if (!texturas.has(img)) { const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(img, 0, 0, w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; texturas.set(img, t); }
    return texturas.get(img);
  }
  const foto = (geo, tex) => { const M = new Mesh(geo, new MeshBasicMaterial({ map: tex, toneMapped: false, side: DoubleSide })); M.castShadow = true; return M; };

  let W = 1, H = 1, dpr = 1, fases = [], iF = -1, tEsc = 0, desfase = 0, T = 60 / 118, reloj = 0, region = { x0: -0.9, x1: 0.9, y0: -0.8, y1: 0.8 }, seca = true;
  let cam = { d: 30, cy: 4, az: 0, el: 0.15, sx: 0, sy: 0 }, meta = Object.assign({}, cam), punt = { x: 0, y: 0, vx: 0, vivo: 0, px: 0, py: 0 }, rayo = new Raycaster(), lento = 0, cuadros = 0, nivel = 0, soltado = false;

  function tam(w, h) {
    W = Math.max(1, w); H = Math.max(1, h); dpr = Math.min(window.devicePixelRatio || 1, movil ? 1.8 : 2) * [1, 0.72, 0.55][nivel];
    pintor.setPixelRatio(dpr); pintor.setSize(W, H, false); camara.aspect = W / H; U.asp.value = W / H;
  }
  /* La cámara encuadra la figura en la región libre de texto (en NDC). */
  function encuadra() {
    const F = fases[iF]; if (!F) return;
    const f = F.forma, w = F.cabe ? F.cabe[0] : f.ancho, h = F.cabe ? F.cabe[1] : f.alto + (F.sube || 0), tan = Math.tan(camara.fov * Math.PI / 360);
    const rw = Math.max(0.2, (region.x1 - region.x0) / 2), rh = Math.max(0.2, (region.y1 - region.y0) / 2), aire = F.aire || 1.1;
    const alto = h * Math.cos(F.el) + Math.min(f.fondo, 9) * Math.sin(F.el);
    const dw = w * aire / 2 / (tan * camara.aspect * rw), dh = alto * aire / 2 / (tan * rh);
    meta = { d: (F.llena ? Math.min(dw, dh) : Math.max(dw, dh)) + Math.min(f.fondo, 6) / 2, cy: h / 2, az: F.az || 0, el: F.el, sx: (region.x0 + region.x1) / 2, sy: (region.y0 + region.y1) / 2 };
  }
  function entraFase(k) {
    iF = k; const F = fases[k];
    if (F.sube && !F.subida) { F.subida = true; for (let i = 0; i < F.forma.figura; i++) F.forma.p[i * 3 + 1] += F.sube; }
    enj.va(F.forma, F.estilo); if (quieto) enj.yaEsta();
    F.t0 = tEsc;
    if (F.tarjeta && F.img) {
      const g = tarjeta = new Group(), tq = F.tarjeta, cara = foto(geoTarjeta(tq.W, tq.H, 0.25), textura(F.img, 1024, 768)); cara.position.z = 0.1; g.add(cara); g.userData = { cara, t: tEsc, cy: tq.cy }; g.position.y = tq.cy; escena.add(g);
      if (F.video && !quieto) { const v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.src = F.video; v.oncanplay = () => { if (tarjeta !== g || g.userData.v) return; const t = g.userData.v = new VideoTexture(v); t.colorSpace = SRGBColorSpace; cara.material.map = t; }; v.play().catch(() => {}); g.userData.video = v; }
    }
    if (F.anillo) ponAnillo(F.anillo);
    encuadra();
  }
  function ponAnillo(fotos) {
    const n = fotos.length, g = anillo = new Group(); g.userData = { t: tEsc, aros: [] };
    const aros = n > 30 ? 3 : n > 12 ? 2 : 1, por = Math.ceil(n / aros), grande = n > 5;
    for (let a = 0; a < aros; a++) {
      const L = fotos.slice(a * por, (a + 1) * por), aro = new Group(), R = (grande ? 6 : 5) + a * 0.35, ancho = Math.min(2.3, TAU * R / Math.max(7, L.length) * 0.86), geo = geoTarjeta(ancho, ancho * 0.75, 0.13);
      L.forEach((im, i) => { if (!im) return; const M = foto(geo, textura(im, 320, 240)), w = i / L.length * TAU; M.position.set(Math.sin(w) * R, 0, Math.cos(w) * R); M.rotation.y = w; aro.add(M); });
      aro.position.y = 3.7; aro.rotation.z = [0.2, -0.24, 0.02][a]; aro.rotation.x = [0.1, 0.12, -0.1][a] * (aros > 1 ? 1.6 : 1); aro.userData.v = [0.42, -0.34, 0.28][a];
      const eje = new Group(); eje.add(aro); g.add(eje); g.userData.aros.push(aro);
    }
    escena.add(g);
  }
  function retira() { for (const g of [anillo, tarjeta]) if (g) { g.userData.sale = reloj; viejas.push(g); } anillo = tarjeta = null; }
  function bota(g) {
    escena.remove(g); if (g.userData.video) { g.userData.video.pause(); g.userData.video.removeAttribute("src"); } if (g.userData.v) g.userData.v.dispose();
    g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  }

  const mundo = {
    tope: TOPE,
    tam(w, h) { tam(w, h); encuadra(); if (quieto) seca = true; },
    region(r) { region = r; encuadra(); if (seca) { cam = Object.assign({}, meta); } },
    /* `partes` = [[color, cuántos cubos], …] en el orden de los juegos. */
    piezas(partes) {
      const m = Math.min(TOPE, partes.reduce((t, x) => t + x[1], 0)), b = new Float32Array(m * 3); let o = 0;
      for (const [c, n] of partes) { const q = rgb(c); for (let i = 0; i < n && o < m; i++, o++) b.set(q, o * 3); }
      enj.piezas(m, b); enj.color = true;
    },
    /* `d`: los números de la escena; `fondo`: su color; `T`: lo que dura un pulso. */
    async escena(nombre, d = {}, { fondo: hex = "#111", noche = 0, luz = "#000000", espera = 0, vigente = () => true } = {}) {
      const dd = Object.assign({ T, alto: W < H }, d); let fotos = null;
      if (d.foto) dd.imagen = await carga(d.foto);
      if (d.fotos) fotos = (await Promise.all(d.fotos.map(carga))).filter(Boolean);
      if (!vigente() || soltado) return false;
      if (fotos) dd.fotos = fotos;
      const L = ESCENAS[nombre](enj.m, dd);
      for (const F of L) if (F.tarjeta) { F.img = dd.imagen; F.video = d.video; }
      retira(); fases = L; tEsc = 0; desfase = espera;
      U.a.value.copy(U.b.value); U.b.value.set(hex).convertLinearToSRGB(); U.k.value = quieto || seca ? 1 : 0; U.noche.value = noche; U.luz.value.set(luz).convertLinearToSRGB();
      matSuelo.color.set(hex).multiplyScalar(0.12); matSuelo.opacity = noche ? 0.55 : 0.42;
      entraFase(0); if (seca) { cam = Object.assign({}, meta); seca = false; }
      return true;
    },
    /* Un paso del cuento: `dt` en segundos, `pulso` 0–1 (cada golpe de la música). */
    paso(dt, pulso = 0, dtReal = dt) {
      if (soltado) return { llegan: 0, fase: "" };
      reloj += dt; tEsc += dt; if (quieto) pulso = 0;
      const sig = fases[iF + 1]; let nueva = "";
      if (sig && tEsc >= sig.en * T + desfase) { entraFase(iF + 1); nueva = sig.nombre || ""; }
      const F = fases[iF];
      U.k.value = Math.min(1, U.k.value + dt * 1.9); U.pulso.value = pulso; U.t.value = reloj;
      if (F) {
        const [g0, vaiven, vueltas = 0] = F.giro, t = tEsc - F.t0;
        enj.giro = quieto ? g0 + vaiven * 0.6 : g0 + Math.sin(t * 0.8) * vaiven * suave(t / 1.2) + t * vueltas * TAU;
        mat.metalness = sigue(mat.metalness, F.metal || 0, 5, dt); mat.roughness = 0.36 - mat.metalness * 0.14; uBrillo.value = sigue(uBrillo.value, F.brillo || 0, 5, dt);
      }
      /* el dedo o el ratón: empuja los cubos y ladea apenas la cámara */
      punt.vivo = Math.max(0, punt.vivo - dtReal); punt.px = sigue(punt.px, punt.x, 4, dtReal); punt.py = sigue(punt.py, punt.y, 4, dtReal);
      if (punt.vivo > 0) { rayo.setFromCamera(new Vector2(punt.x, punt.y), camara); enj.empuja(rayo.ray, 95); } else enj.rayo = null;
      const llegan = enj.paso(dt, reloj, pulso, quieto);
      /* cámara */
      const kc = quieto ? 1e3 : 3.2;
      for (const k of ["d", "cy", "az", "el", "sx", "sy"]) cam[k] = sigue(cam[k], meta[k], kc, dt);
      const az = cam.az + (quieto ? 0 : punt.px * 0.16 + Math.sin(reloj * 0.31) * 0.035), el = Math.max(0.02, cam.el - (quieto ? 0 : punt.py * 0.07)), D = cam.d * (1 - pulso * 0.008);
      camara.position.set(Math.sin(az) * Math.cos(el) * D, cam.cy + Math.sin(el) * D, Math.cos(az) * Math.cos(el) * D); camara.lookAt(0, cam.cy, 0);
      camara.near = Math.max(0.5, D - 26); camara.far = D + 60; camara.updateProjectionMatrix(); camara.projectionMatrix.elements[8] = -cam.sx; camara.projectionMatrix.elements[9] = -cam.sy; camara.projectionMatrixInverse.copy(camara.projectionMatrix).invert();
      U.centro.value.set(cam.sx / 2 + 0.5, cam.sy / 2 + 0.5);
      /* las monedas que caen */
      kMon = sigue(kMon, F && F.monedas ? 1 : 0, F && F.monedas ? 2 : 9, dt); monedas.visible = kMon > 0.02 && !quieto;
      if (monedas.visible) { for (let i = 0; i < nMon; i++) { const a = azM[i * 4], b = azM[i * 4 + 1], c = azM[i * 4 + 2], v = (reloj * (0.24 + b * 0.2) + c) % 1; v3.set((a - 0.5) * 17, 15 - v * 17, (b - 0.62) * 9); e4.set(reloj * (2 + a * 4), a * 6, reloj * (1.5 + c * 3)); m4.compose(v3, q4.setFromEuler(e4), s3.setScalar((0.75 + c * 0.6) * kMon)); monedas.setMatrixAt(i, m4); } monedas.instanceMatrix.needsUpdate = true; }
      if (anillo) for (const a of anillo.userData.aros) { a.children.forEach((c, i) => { const k = rebote((tEsc - anillo.userData.t - 0.35 - i * 0.045) / 0.6); c.scale.setScalar(quieto ? 1 : Math.max(0.001, k)); }); a.rotation.order = "ZXY"; a.rotation.y = reloj * a.userData.v; for (const c of a.children) c.rotation.y = -a.rotation.y; }
      if (tarjeta) { const k = quieto ? 1 : rebote((tEsc - tarjeta.userData.t) / 0.7); tarjeta.scale.setScalar(Math.max(0.001, k)); tarjeta.rotation.y = enj.giro + (1 - k) * 2.6; tarjeta.position.z = 0.25; }
      viejas = viejas.filter(g => { const k = 1 - (reloj - g.userData.sale) / 0.35; if (k <= 0 || quieto) { bota(g); return false; } g.scale.setScalar(k * k + 0.001); g.rotation.y += dt * 5; return true; });
      return { llegan, fase: nueva };
    },
    dibuja() { if (soltado) return; pintor.clear(); pintor.render(escena, camara); },
    /* Dónde queda en la pantalla (px) el tope de cada torre. */
    torres() {
      const F = fases[iF], t = F && F.forma.torres; if (!t) return null;
      const c = Math.cos(enj.giro), s = Math.sin(enj.giro), y = i => Math.min(1, (tEsc - F.t0) / (F.estilo.escalon + F.estilo.dur));
      return t.x.map((x, i) => { v3.set(x * c, t.y[i], -x * s).project(camara); const X = (v3.x + 1) / 2 * W, Y = (1 - v3.y) / 2 * H; v3.set(x * c, 0, -x * s).project(camara); return { x: X, y: Y, xp: (v3.x + 1) / 2 * W, yp: (1 - v3.y) / 2 * H, k: y(i) }; });
    },
    puntero(x, y) { punt.x = x / W * 2 - 1; punt.y = 1 - y / H * 2; punt.vivo = 0.12; },
    /* Si el equipo no da: primero menos resolución, después sin sombras. */
    mide(ms) {
      if (++cuadros < 30) return; lento = lento * 0.96 + ms * 0.04;
      if (cuadros > 70 && lento > 27 && nivel < 2) { nivel++; cuadros = 0; lento = 0; if (nivel === 2) { pintor.shadowMap.enabled = false; sol.castShadow = false; mat.needsUpdate = matSuelo.needsUpdate = true; suelo.visible = false; } tam(W, H); }
    },
    /* Una foto fija para la imagen de compartir: letras o un emoji en
       cubos sobre un color plano, sin tocar lo que se está viendo (se
       dibuja y se repone en la misma tarea). */
    retrato({ texto, icono, fondo: hex, w, h, partes, el = 0.16, giro = -0.32, capas = 3, aire = 1.08 }) {
      const e2 = new Enjambre(enj.malla.geometry, mat, TOPE), ver = [fondo, enj.malla, monedas, anillo, tarjeta, ...viejas].filter(Boolean).map(o => [o, o.visible]), guarda = { W, H, nivel, met: mat.metalness, br: uBrillo.value, sc: matSuelo.color.clone(), so: matSuelo.opacity, a: camara.aspect, bg: escena.background };
      try {
        ver.forEach(([o]) => { o.visible = false; }); mat.metalness = 0; uBrillo.value = 0;
        const m = TOPE, b = new Float32Array(m * 3); let o = 0; const tot = partes.reduce((t, x) => t + x[1], 0) || 1;
        for (const [c, n] of partes) { const q = rgb(c); for (let i = 0, N = Math.ceil(n * m / tot); i < N && o < m; i++, o++) b.set(q, o * 3); }
        const f = texto ? letras(texto, m, { capas }) : emoji(icono, m);
        e2.piezas(m, b); e2.va(f, {}); e2.yaEsta(); e2.giro = giro; e2.paso(0, 0, 0, true); e2.malla.count = f.figura; escena.add(e2.malla);
        escena.background = new Color(hex); matSuelo.color.set(hex).multiplyScalar(0.12); matSuelo.opacity = 0.42;
        pintor.setPixelRatio(1); pintor.setSize(w, h, false); camara.aspect = w / h;
        const tan = Math.tan(camara.fov * Math.PI / 360), D = Math.max(f.ancho * aire / 2 / tan / camara.aspect, f.alto * aire / 2 / tan) + 2;
        camara.position.set(0, f.alto / 2 + Math.sin(el) * D, Math.cos(el) * D); camara.lookAt(0, f.alto / 2, 0); camara.near = 0.5; camara.far = D + 60; camara.updateProjectionMatrix();
        pintor.clear(); pintor.render(escena, camara);
        const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(lienzo, 0, 0, w, h); return c;
      } finally {
        escena.remove(e2.malla); e2.malla.dispose(); escena.background = guarda.bg; ver.forEach(([o, v]) => { o.visible = v; });
        mat.metalness = guarda.met; uBrillo.value = guarda.br; matSuelo.color.copy(guarda.sc); matSuelo.opacity = guarda.so; tam(guarda.W, guarda.H); mundo.paso(0, 0); mundo.dibuja();
      }
    },
    suelta() {
      soltado = true; [anillo, tarjeta, ...viejas].filter(Boolean).forEach(bota); texturas.forEach(t => t.dispose());
      escena.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); if (escena.environment) escena.environment.dispose();
      pintor.dispose(); if (pintor.forceContextLoss) pintor.forceContextLoss();
    }
  };
  tam(lienzo.clientWidth || 300, lienzo.clientHeight || 300);
  return mundo;
}
