/* El casino en 3D (three.js) — lo común: el lienzo, el bucle, la calidad
   que se ajusta sola, los materiales y las partículas.

   Se empaqueta aparte (`npm run build:casino` → juegos/casino/casino3d.js,
   ESM) y casino.js lo importa al entrar a #casino, así que el resto de
   Juegos no carga three.js. Aquí no se decide nada: qué salió, cuánto paga
   y cuándo se cobra es de casino-motor.js y de cada juego; estas escenas
   solo lo cuentan. Sin WebGL, si el contexto se pierde o si el equipo no
   da abasto, los juegos vuelven a su lienzo 2D (casino.js, `graficos`).

   Un solo `Mundo` (un contexto WebGL) para toda la visita: cada escena se
   monta en él con `pon` y se bota al salir. Dibuja solo si se ve. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Vector2, Vector3, Matrix4, Quaternion, Euler, Object3D, Group,
  Mesh, InstancedMesh, Sprite, SphereGeometry, PlaneGeometry, CylinderGeometry, LatheGeometry,
  BufferGeometry, Float32BufferAttribute,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, SpriteMaterial, CanvasTexture, RepeatWrapping,
  AdditiveBlending, BackSide, DoubleSide, SRGBColorSpace, ACESFilmicToneMapping, PCFShadowMap, HalfFloatType, WebGLRenderTarget,
  PMREMGenerator, DirectionalLight, HemisphereLight, SpotLight, DynamicDrawUsage
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

export const TAU = Math.PI * 2;
export const limita = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const mezcla = (a, b, k) => a + (b - a) * k;
export const suave = x => { x = limita(x); return x * x * (3 - 2 * x); };
export const sale = x => 1 - Math.pow(1 - limita(x), 3);
export const rebota = x => { x = limita(x); const c = 1.70158 * 1.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
/* Se acerca a `b` sin depender de cuántos cuadros por segundo haya. */
export const sigue = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
/* Un azar con semilla: el decorado sale igual en cada visita. */
export const azar = s => () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };

/* ---------- texturas pintadas ---------- */
export function lienzo(w, h, pinta, { color = true, repite = null, aniso = 4 } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  pinta(c.getContext("2d"), w, h);
  const t = new CanvasTexture(c);
  if (color) t.colorSpace = SRGBColorSpace;
  if (repite) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(repite[0], repite[1]); }
  t.anisotropy = aniso;
  return t;
}
const unaVez = f => { let v = null; const g = () => { if (!v) { v = f(); v.compartida = true; } return v; }; g.suelta = () => { if (v) v.dispose(); v = null; }; deUnaVez.push(g); return g; };
const deUnaVez = [];
export const texBrillo = unaVez(() => lienzo(128, 128, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  r.addColorStop(0, "#ffffffff"); r.addColorStop(0.18, "#ffffffb0"); r.addColorStop(0.45, "#ffffff30"); r.addColorStop(1, "#ffffff00");
  g.fillStyle = r; g.fillRect(0, 0, w, w);
}));
export const texBokeh = unaVez(() => lienzo(64, 64, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  r.addColorStop(0, "#ffffff70"); r.addColorStop(0.78, "#ffffff90"); r.addColorStop(0.9, "#ffffffc0"); r.addColorStop(1, "#ffffff00");
  g.fillStyle = r; g.fillRect(0, 0, w, w);
}));
export const texNube = unaVez(() => lienzo(256, 256, (g, w) => {
  const r = azar(41);
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU, d = Math.pow(r(), 0.7) * 74, x = w / 2 + Math.cos(a) * d * 1.15, y = w / 2 + Math.sin(a) * d * 0.62, s = 22 + r() * 34;
    const q = g.createRadialGradient(x, y, 0, x, y, s);
    q.addColorStop(0, "#ffffff3c"); q.addColorStop(1, "#ffffff00");
    g.fillStyle = q; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
  }
}));
/* Fieltro: el color va en el material; esto es solo la hebra. */
export const texFieltro = unaVez(() => lienzo(512, 512, (g, w, h) => {
  g.fillStyle = "#e4e4e4"; g.fillRect(0, 0, w, h);
  const r = azar(7);
  for (let i = 0; i < 26000; i++) {
    const v = 190 + (r() * 65 | 0); g.strokeStyle = `rgba(${v},${v},${v},.35)`;
    const x = r() * w, y = r() * h, a = r() * TAU; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); g.stroke();
  }
}, { repite: [3, 3] }));
export const texMadera = unaVez(() => lienzo(1024, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "#7a3d1c"); gr.addColorStop(0.5, "#5d2a12"); gr.addColorStop(1, "#6e3417");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = azar(19);
  for (let i = 0; i < 150; i++) {
    const y0 = r() * h, a = 1 + r() * 5, f = 1 + (r() * 3 | 0), p = r() * TAU, osc = r() > 0.4;
    g.strokeStyle = osc ? `rgba(32,10,3,${0.08 + r() * 0.24})` : `rgba(214,130,70,${0.05 + r() * 0.14})`;
    g.lineWidth = 0.6 + r() * 2.2; g.beginPath();
    for (let x = 0; x <= w; x += 16) { const y = y0 + Math.sin(x / w * TAU * f + p) * a; x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
  }
}, { repite: [1, 1] }));

/* ---------- materiales ---------- */
export const M = {
  laton: (o = {}) => new MeshStandardMaterial(Object.assign({ color: 0xe0a84e, metalness: 1, roughness: 0.24, envMapIntensity: 1.25 }, o)),
  oro: (o = {}) => new MeshStandardMaterial(Object.assign({ color: 0xffc24a, metalness: 1, roughness: 0.2, envMapIntensity: 1.4 }, o)),
  madera: (o = {}) => new MeshPhysicalMaterial(Object.assign({ map: texMadera(), color: 0xffffff, roughness: 0.42, metalness: 0, clearcoat: 0.9, clearcoatRoughness: 0.18, envMapIntensity: 0.8 }, o)),
  fieltro: (color, o = {}) => new MeshStandardMaterial(Object.assign({ color, map: texFieltro(), roughness: 0.96, metalness: 0, envMapIntensity: 0.25 }, o)),
  laca: (color, o = {}) => new MeshPhysicalMaterial(Object.assign({ color, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.9 }, o)),
  mate: (color, o = {}) => new MeshStandardMaterial(Object.assign({ color, roughness: 0.85, metalness: 0, envMapIntensity: 0.4 }, o)),
  luz: (color, o = {}) => new MeshBasicMaterial(Object.assign({ color }, o))
};
/* Un color más brillante que el blanco de la pantalla: lo que florece. */
export const neon = (hex, k = 2) => new Color(hex).multiplyScalar(k);
export function brillo(color, tam, opacidad = 1, o = {}) {
  const s = new Sprite(new SpriteMaterial(Object.assign({ map: texBrillo(), color, transparent: true, opacity: opacidad, blending: AdditiveBlending, depthWrite: false }, o)));
  s.scale.setScalar(tam); return s;
}
export const malla = (geo, mat, x = 0, y = 0, z = 0, padre = null, sombra = true) => {
  const m = new Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sombra; m.receiveShadow = true;
  if (padre) padre.add(m); return m;
};
export const torno = (pts, seg = 96) => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), seg);
/* Un anillo entre (r0, y0) afuera y (r1, y1) adentro, con u en el sentido
   horario visto desde arriba (0 en −z) y v = 1 en el borde de afuera: un
   texto pintado derecho en la textura se lee derecho desde el centro. */
export function anillo(r0, y0, r1, y1, seg = 148) {
  const p = [], u = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const a = i / seg * TAU - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    p.push(c * r0, y0, s * r0, c * r1, y1, s * r1); u.push(i / seg, 1, i / seg, 0);
    if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(p, 3)); g.setAttribute("uv", new Float32BufferAttribute(u, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
export function bota(obj) {
  obj.traverse(o => {
    if (o.geometry && o.geometry.type !== "SpriteGeometry" && !o.isSprite) o.geometry.dispose();
    for (const m of [].concat(o.material || [])) { for (const k of ["map", "emissiveMap", "bumpMap", "alphaMap"]) if (m[k] && !m[k].compartida) m[k].dispose(); m.dispose(); }
    if (o.isInstancedMesh) o.dispose();
    if (o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; }
  });
}

/* ---------- partículas ----------
   Todas las monedas (o chispas, o esquirlas) de una escena son una sola
   malla repetida: lanzar cuarenta no cuesta cuarenta dibujos. */
const _m = new Matrix4(), _q = new Quaternion(), _e = new Euler(), _v = new Vector3(), _s = new Vector3();
export class Lluvia extends InstancedMesh {
  constructor(geo, mat, n = 80, { g = -14, piso = null } = {}) {
    super(geo, mat, n);
    this.instanceMatrix.setUsage(DynamicDrawUsage); this.frustumCulled = false; this.castShadow = false;
    this.p = []; this.n = n; this.g = g; this.piso = piso; this.count = 0;
  }
  lanza(x, y, z, k, { v = 6, sube = 5, vida = 1.6, tam = 1, abre = 1, dir = null, color = null } = {}) {
    for (let i = 0; i < k; i++) {
      if (this.p.length >= this.n) this.p.shift();
      const a = Math.random() * TAU, q = v * (0.35 + Math.random() * 0.65) * abre;
      this.p.push({ x, y, z, vx: Math.cos(a) * q + (dir ? dir[0] : 0), vy: sube * (0.6 + Math.random() * 0.7) + (dir ? dir[1] : 0), vz: Math.sin(a) * q + (dir ? dir[2] : 0),
        t: 0, vida: vida * (0.7 + Math.random() * 0.6), s: tam * (0.7 + Math.random() * 0.6), a: Math.random() * 6, b: Math.random() * 6, w: 4 + Math.random() * 12, c: color ? color[i % color.length] : null });
    }
  }
  anima(dt) {
    if (!this.p.length) { this.count = 0; return; }
    this.p = this.p.filter(o => (o.t += dt) < o.vida);
    let i = 0;
    for (const o of this.p) {
      o.vy += this.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt;
      if (this.piso !== null && o.y < this.piso && o.vy < 0) { o.y = this.piso; o.vy *= -0.42; o.vx *= 0.7; o.vz *= 0.7; o.w *= 0.6; }
      const k = Math.min(1, (o.vida - o.t) * 4) * o.s;
      _e.set(o.a + o.t * o.w, o.b, o.t * o.w * 0.6); _m.compose(_v.set(o.x, o.y, o.z), _q.setFromEuler(_e), _s.setScalar(Math.max(0.0001, k)));
      this.setMatrixAt(i, _m); if (o.c) this.setColorAt(i, o.c); i++;
    }
    this.count = i; this.instanceMatrix.needsUpdate = true; if (this.instanceColor) this.instanceColor.needsUpdate = true;
  }
}
export function monedas(n = 90, tam = 0.2, o = {}) {
  const g = new CylinderGeometry(tam, tam, tam * 0.26, 18);
  return new Lluvia(g, M.oro({ metalness: 0.55, roughness: 0.35, emissive: 0xa8640e, emissiveIntensity: 0.75 }), n, o);
}
/* Humo, fuego y brillos: sprites que nacen, crecen y se apagan. */
export class Humo extends Group {
  constructor(n = 40, tex = texNube()) { super(); this.l = []; this.libres = []; for (let i = 0; i < n; i++) { const s = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; this.add(s); this.libres.push(s); } }
  suelta(x, y, z, { color = 0xffffff, tam = 1, crece = 2, vida = 1, v = [0, 0, 0], op = 0.6, suma = false } = {}) {
    const s = this.libres.pop(); if (!s) return;
    s.visible = true; s.position.set(x, y, z); s.material.color.set(color); s.material.blending = suma ? AdditiveBlending : 1; s.material.rotation = Math.random() * 6;
    this.l.push({ s, t: 0, vida, tam, crece, v, op }); s.scale.setScalar(tam);
  }
  anima(dt, dx = 0, dy = 0) {
    this.l = this.l.filter(o => {
      o.t += dt; const k = o.t / o.vida;
      if (k >= 1) { o.s.visible = false; o.s.material.opacity = 0; this.libres.push(o.s); return false; }
      o.s.position.x += (o.v[0] + dx) * dt; o.s.position.y += (o.v[1] + dy) * dt; o.s.position.z += o.v[2] * dt;
      o.s.scale.setScalar(o.tam * (1 + (o.crece - 1) * sale(k))); o.s.material.opacity = o.op * (k < 0.12 ? k / 0.12 : Math.pow(1 - k, 1.3));
      return true;
    });
  }
}

/* Lo que reflejan los metales: un salón oscuro con lámparas cálidas. */
function ambiente(ren) {
  const e = new Scene(), pm = new PMREMGenerator(ren);
  e.add(new Mesh(new SphereGeometry(20, 24, 16), new MeshBasicMaterial({ color: 0x1b0d12, side: BackSide })));
  const p = (w, h, x, y, z, c, k) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  p(9, 5, 0, 13, 3, 0xffe2b0, 7); p(4, 9, -13, 5, 4, 0xffb877, 4); p(4, 9, 13, 5, 2, 0xffd9b0, 4);
  p(14, 2.4, 0, 4, -14, 0xff8d6a, 2.4); p(10, 1.4, 4, 2, 14, 0x9fc4ff, 2.6); p(30, 30, 0, -12, 0, 0x2a120c, 1);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; p(1.1, 1.1, Math.cos(a) * 11, 8, Math.sin(a) * 11, 0xfff1d0, 14); }
  const t = pm.fromScene(e, 0.035); pm.dispose(); bota(e);
  return t;
}

/* ---------- el mundo ---------- */
export const NIVELES = ["ligera", "media", "alta"];
export class Mundo {
  /* calidad: "auto" | "alta" | "media" | "ligera"; `alFallar(motivo)` si
     el contexto se pierde o el equipo no da ni en ligera. */
  constructor({ calidad = "auto", reduce = false, alFallar = () => {} } = {}) {
    this.canvas = document.createElement("canvas"); this.canvas.className = "jg-cs-3d"; this.canvas.setAttribute("aria-hidden", "true");
    this.ren = new WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: "high-performance" });
    this.ren.toneMapping = ACESFilmicToneMapping; this.ren.outputColorSpace = SRGBColorSpace;
    this.ren.shadowMap.type = PCFShadowMap;
    this.auto = calidad === "auto"; this.reduce = reduce; this.alFallar = alFallar;
    const movil = matchMedia("(pointer:coarse)").matches || innerWidth < 700;
    this.nivel = this.auto ? (movil ? 1 : 2) : Math.max(0, NIVELES.indexOf(calidad));
    this.env = ambiente(this.ren);
    this.esc = null; this.w = this.h = 0; this.visible = true; this.t = 0; this.prev = 0; this.muestras = []; this.lentos = 0; this.vivo = true;
    this.raton = { x: 0, y: 0, sx: 0, sy: 0 };
    this.canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); if (this.vivo) this.alFallar("contexto"); });
    this.obs = new ResizeObserver(() => this.mide());
    this.ver = new IntersectionObserver(l => { this.visible = l[l.length - 1].isIntersecting; });
    this.ver.observe(this.canvas);
    this.alMover = e => { const r = this.canvas.getBoundingClientRect(); if (r.width) { this.raton.x = limita((e.clientX - r.left) / r.width * 2 - 1, -1, 1); this.raton.y = limita((e.clientY - r.top) / r.height * 2 - 1, -1, 1); } };
    if (!movil && !reduce) addEventListener("pointermove", this.alMover, { passive: true });
    this.bucle = this.bucle.bind(this); this.raf = requestAnimationFrame(this.bucle);
  }
  /* `e` = {escena, camara, anima(dt, t), mide?(w, h), flor?: fuerza del
     brillo, expo?}. El lienzo pasa a vivir dentro de `host`. */
  pon(e, host) {
    this.quita();
    this.esc = e; e.escena.environment = this.env.texture;
    host.prepend(this.canvas); this.host = host; this.obs.observe(host);
    this.w = this.h = 0; this.aplica(); this.mide(); this.muestras = []; this.lentos = 0; this.calienta = 30;
    this.pinta(0.016);
    return e;
  }
  quita() {
    if (this.host) this.obs.unobserve(this.host);
    if (this.esc) { if (this.esc.adios) this.esc.adios(); bota(this.esc.escena); }
    this.esc = null; this.host = null; this.soltarFlor(); this.canvas.remove();
  }
  soltarFlor() { if (this.comp) { for (const p of this.comp.passes) if (p.dispose) p.dispose(); this.comp.dispose(); this.comp = null; } }
  aplica() {
    const n = this.nivel, e = this.esc;
    this.ren.shadowMap.enabled = n >= 1;
    this.dpr = Math.min(devicePixelRatio || 1, n === 2 ? 2 : n === 1 ? 1.5 : 1);
    this.ren.toneMappingExposure = e.expo || 1;
    this.soltarFlor();
    e.escena.traverse(o => { for (const m of [].concat(o.material || [])) m.needsUpdate = true; });
    if (n === 2 && e.flor !== 0) {
      const rt = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 });
      this.comp = new EffectComposer(this.ren, rt);
      this.comp.addPass(new RenderPass(e.escena, e.camara));
      this.comp.addPass(this.florP = new UnrealBloomPass(new Vector2(4, 4), e.flor || 0.42, 0.7, e.umbral || 1));
      this.comp.addPass(new OutputPass());
    }
    if (e.nivel) e.nivel(n);
    this.w = 0;
  }
  mide() {
    if (!this.host || !this.esc) return;
    const r = this.host.getBoundingClientRect(), w = Math.max(200, Math.round(r.width)), h = Math.max(160, Math.round(r.height));
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    const px = w * h * this.dpr * this.dpr, tope = 2.6e6, d = px > tope ? this.dpr * Math.sqrt(tope / px) : this.dpr;
    this.ren.setPixelRatio(d); this.ren.setSize(w, h, false);
    if (this.comp) { this.comp.setPixelRatio(d); this.comp.setSize(w, h); this.florP.setSize(w * d / 2, h * d / 2); }
    const c = this.esc.camara; c.aspect = w / h;
    if (this.esc.mide) this.esc.mide(w, h);
    c.updateProjectionMatrix();
    this.pendiente = true;
  }
  pinta(dt) {
    const e = this.esc; if (!e) return;
    this.t += dt; const q = this.raton; q.sx = sigue(q.sx, q.x, 3, dt); q.sy = sigue(q.sy, q.y, 3, dt);
    e.anima(dt, this.t);
    if (this.comp) this.comp.render(dt); else this.ren.render(e.escena, e.camara);
    if (e.despues) e.despues();
  }
  bucle(ahora) {
    if (!this.vivo) return;
    this.raf = requestAnimationFrame(this.bucle);
    const real = ahora - this.prev; this.prev = ahora;
    if (!this.esc || document.hidden) { this.calienta = 10; return; }
    /* Fuera de la vista (el paño queda debajo de la rueda en el celular) no
       se dibuja, pero el juego sigue: si no, la bola no terminaba de caer. */
    if (!this.visible && !this.pendiente) { this.calienta = 10; const dt = Math.min(0.06, real / 1000); this.t += dt; this.esc.anima(dt, this.t); return; }
    this.pendiente = false;
    this.pinta(Math.min(0.06, Math.max(0.001, real / 1000)));
    if (this.auto) this.vigila(real);
  }
  /* Baja un escalón si de verdad va lento: la mediana de un segundo y
     medio, no un tirón suelto (compilar, otra pestaña). */
  vigila(ms) {
    if (this.calienta > 0) { this.calienta--; return; }
    if (ms > 400) return;
    this.muestras.push(ms); if (this.muestras.length < 60 && this.muestras.reduce((a, b) => a + b, 0) < 4000) return;
    const med = this.muestras.sort((a, b) => a - b)[this.muestras.length >> 1]; this.muestras = [];
    if (med < 27) { this.lentos = 0; return; }
    if (++this.lentos < 2) return;
    this.lentos = 0;
    if (this.nivel > 0) { this.nivel--; this.aplica(); this.mide(); this.calienta = 30; }
    else if (med > 70) { this.auto = false; this.alFallar("lento"); }
  }
  /* Dónde cae un punto del mundo en la pantalla (px dentro del host). */
  proyecta(v) { const p = _v.copy(v).project(this.esc.camara); return { x: (p.x + 1) / 2 * this.w, y: (1 - p.y) / 2 * this.h, z: p.z }; }
  fin() {
    if (!this.vivo) return;
    this.vivo = false; cancelAnimationFrame(this.raf); this.quita(); this.obs.disconnect(); this.ver.disconnect(); removeEventListener("pointermove", this.alMover);
    this.env.dispose(); for (const g of deUnaVez) g.suelta();
    this.ren.dispose(); this.ren.forceContextLoss();
  }
}
/* El fov que deja entrar medio ancho `mw` y medio alto `mh` a distancia `d`. */
export const fovPara = (d, mw, mh, aspecto) => Math.atan(Math.max(mh / d, mw / (d * aspecto))) * 2 * 180 / Math.PI;

export function camara(fov = 40, x = 0, y = 5, z = 10) { const c = new PerspectiveCamera(fov, 1.6, 0.1, 400); c.position.set(x, y, z); return c; }
/* Luz de mesa: un foco cálido con sombra, un relleno frío y el cielo. */
export function luces(esc, { foco = [3, 12, 5], fuerza = 420, color = 0xffe3b8, relleno = 0.55, ancho = 0.62, mapa = 1024, cerca = 2, lejos = 40 } = {}) {
  const s = new SpotLight(color, fuerza, 0, ancho, 0.7, 2); s.position.set(...foco); s.castShadow = true;
  s.shadow.mapSize.set(mapa, mapa); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.02; s.shadow.radius = 4; s.shadow.camera.near = cerca; s.shadow.camera.far = lejos;
  esc.add(s, s.target);
  esc.add(new HemisphereLight(0xffdcc0, 0x2a0e14, relleno));
  const b = new DirectionalLight(0x9db8ff, 0.5); b.position.set(-6, 5, -8); esc.add(b);
  return s;
}
/* Luces desenfocadas de un salón al fondo. */
export function bokeh(n, caja, colores, semilla = 5, tam = [0.5, 1.6]) {
  const g = new Group(), r = azar(semilla);
  for (let i = 0; i < n; i++) {
    const s = new Sprite(new SpriteMaterial({ map: texBokeh(), color: colores[i % colores.length], transparent: true, opacity: 0.12 + r() * 0.3, blending: AdditiveBlending, depthWrite: false }));
    s.position.set(mezcla(caja[0], caja[1], r()), mezcla(caja[2], caja[3], r()), mezcla(caja[4], caja[5], r())); s.scale.setScalar(mezcla(tam[0], tam[1], r()));
    s.userData = { o: s.material.opacity, f: r() * 6, v: 0.4 + r() }; g.add(s);
  }
  g.anima = t => { for (const s of g.children) s.material.opacity = s.userData.o * (0.7 + 0.3 * Math.sin(t * s.userData.v + s.userData.f)); };
  return g;
}
/* Una pila de fichas (o varias, si el monto no cabe en una). */
const COLOR_FICHA = { 1: ["#e9dfca", "#7b6a52"], 5: ["#c8283c", "#fff3dc"], 10: ["#2459b8", "#fff3dc"], 25: ["#14805a", "#fff3dc"], 100: ["#1b1518", "#e8b65a"], 500: ["#6b2fa0", "#ffd98a"] };
const matsFicha = {};
function matFicha(v) {
  if (matsFicha[v]) return matsFicha[v];
  const [a, b] = COLOR_FICHA[v];
  const cara = lienzo(256, 256, (g, w) => {
    const c = w / 2; g.fillStyle = a; g.fillRect(0, 0, w, w);
    g.fillStyle = b; for (let i = 0; i < 8; i++) { g.save(); g.translate(c, c); g.rotate(i * TAU / 8); g.fillRect(-15, -c, 30, 34); g.restore(); }
    g.strokeStyle = b; g.lineWidth = 4; g.beginPath(); g.arc(c, c, 82, 0, TAU); g.stroke(); g.setLineDash([5, 9]); g.beginPath(); g.arc(c, c, 72, 0, TAU); g.stroke();
    g.fillStyle = b; g.font = "900 " + (v >= 100 ? 58 : 72) + "px 'IBM Plex Sans',system-ui,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(v, c, c + 4);
  });
  const lado = lienzo(256, 16, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 9, 0, 14, h); });
  cara.compartida = lado.compartida = true;
  const o = { roughness: 0.5, metalness: 0, envMapIntensity: 0.6 };
  return (matsFicha[v] = [cara, lado].reverse().map(map => ({ map, ...o })));
}
export const GEO_FICHA = () => new CylinderGeometry(0.36, 0.36, 0.085, 36);
export function ficha(v) {
  const [l, c] = matFicha(v), m = new Mesh(GEO_FICHA(), [new MeshStandardMaterial(l), new MeshStandardMaterial(c), new MeshStandardMaterial(c)]);
  m.castShadow = m.receiveShadow = true; return m;
}
export function pilas(monto) {
  const g = new Group(), l = []; let q = Math.round(monto);
  for (const v of [500, 100, 25, 10, 5, 1]) while (q >= v && l.length < 24) { l.push(v); q -= v; }
  const porPila = 8, n = Math.ceil(l.length / porPila);
  l.forEach((v, i) => { const m = ficha(v), p = Math.floor(i / porPila), j = i % porPila; m.position.set((p - (n - 1) / 2) * 0.78 + Math.sin(i * 7) * 0.02, 0.045 + j * 0.088, Math.cos(i * 5) * 0.02); m.rotation.y = i * 1.3; g.add(m); });
  return g;
}
/* Un telón de terciopelo: pliegues de verdad, para que la luz los marque. */
export function telon(w, h, color = 0x7a1428, pliegue = 1.5) {
  const g = new PlaneGeometry(w, h, Math.round(w / pliegue * 14), 1), p = g.attributes.position, r = azar(9), f = Array.from({ length: 8 }, () => r() * TAU);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, (Math.sin(x / pliegue * TAU) * 0.5 + Math.sin(x / pliegue * 2.7 + f[0]) * 0.22) * pliegue * 0.5); }
  g.computeVertexNormals();
  const m = new Mesh(g, new MeshPhysicalMaterial({ color, roughness: 0.85, sheen: 1, sheenColor: new Color(0xff8a7a), sheenRoughness: 0.4, envMapIntensity: 0.35, side: DoubleSide })); m.receiveShadow = true;
  return m;
}
export { Vector3, Group, Object3D };
