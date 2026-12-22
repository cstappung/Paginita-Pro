/* El estudio de los adornos de Navidad: la luz de `taller.js` (muchas pasadas
   con la luz y la cúpula moviéndose), pero el fondo sale transparente, porque
   aquí se fotografían piezas que se posan sobre la página. Con `k.orto` la
   cámara no tiene perspectiva: la guirnalda se repite de lado a lado y con
   perspectiva sus puntas no empalman. */
import { THREE } from "../taller.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
const V = THREE.Vector3;
let ren, env;

export function camara(k, W, H) {
  const c = k.orto ? new THREE.OrthographicCamera(-k.orto / 2, k.orto / 2, k.orto * H / W / 2, -k.orto * H / W / 2, .1, 400) : new THREE.PerspectiveCamera(k.cam.fov, W / H, .1, 400);
  c.position.set(...k.cam.p); c.lookAt(new V(...k.cam.a)); c.updateMatrixWorld(); c.updateProjectionMatrix(); return c;
}
/* Dónde cae en la foto (en píxeles) un punto del mundo. */
export const enFoto = (k, W, H, p) => { const v = new V(...p).project(camara(k, W, H)); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };

export function foto(k, W, H, pasadas) {
  if (!ren) {
    ren = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
    ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFShadowMap; ren.toneMapping = THREE.NeutralToneMapping; ren.setClearColor(0, 0);
    env = new THREE.PMREMGenerator(ren).fromScene(new RoomEnvironment(), .04).texture;
  }
  ren.setPixelRatio(1); ren.setSize(W, H, false); ren.toneMappingExposure = k.brillo;
  const e = k.escena, L = k.luz, cam = camara(k, W, H), hacia = new V(...(L.hacia || k.cam.a)), al = L.alcance ?? 9;
  e.environment = env; e.environmentIntensity = L.amb;
  const luz = (c, f) => { const l = new THREE.DirectionalLight(c, f), n = L.mapa || 1024; l.castShadow = true; l.shadow.mapSize.set(n, n); Object.assign(l.shadow.camera, { left: -al, right: al, top: al, bottom: -al, near: .5, far: 120 }); l.shadow.bias = -.0008; l.shadow.normalBias = L.normal ?? .03; l.shadow.radius = 3; e.add(l, l.target); l.target.position.copy(hacia); return l; };
  const A = luz(L.color, L.f), B = luz(L.cielo, L.cupula), base = new V(...L.dir), gl = ren.getContext(), px = new Uint8Array(W * H * 4), suma = new Float32Array(W * H * 4), az = k.azar(7);
  for (let i = 0; i < pasadas; i++) {
    A.position.copy(base).add(new V(az() - .5, az() - .5, az() - .5).multiplyScalar(L.radio * 2)).add(hacia);
    const y = .15 + .85 * (i + .5) / pasadas, phi = i * 2.399963, r = Math.sqrt(1 - y * y);
    B.position.set(Math.cos(phi) * r, y, Math.sin(phi) * r).multiplyScalar(40).add(hacia);
    cam.setViewOffset(W, H, az() - .5, az() - .5, W, H);
    ren.render(e, cam); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
    for (let j = 0; j < px.length; j++) suma[j] += px[j];
  }
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), s = x.createImageData(W, H);
  /* Viene de abajo arriba y con el color ya multiplicado por la transparencia. */
  for (let f = 0; f < H; f++) for (let q = 0; q < W; q++) {
    const o = ((H - 1 - f) * W + q) * 4, d = (f * W + q) * 4, a = suma[o + 3] / pasadas; if (a < .5) continue;
    for (let m = 0; m < 3; m++) s.data[d + m] = Math.min(255, suma[o + m] / pasadas * 255 / a);
    s.data[d + 3] = a;
  }
  x.putImageData(s, 0, 0);
  if (k.neon) {
    const ch = document.createElement("canvas"); ch.width = W >> 2; ch.height = H >> 2; const xc = ch.getContext("2d");
    xc.filter = `contrast(2.4) brightness(.6) blur(${(W / 260).toFixed(1)}px) saturate(1.6)`; xc.drawImage(c, 0, 0, ch.width, ch.height);
    x.globalCompositeOperation = "lighter"; x.globalAlpha = k.neon; x.imageSmoothingQuality = "high"; x.drawImage(ch, 0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
  }
  return c;
}
