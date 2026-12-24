// Visor de trabajo: window.V tiene todo lo que usa mira.cjs para sacar fotos.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1; document.body.append(r.domElement);
const e = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1, .01, 20);
// un ambiente de cocina en penumbra: ventana fría, lámpara cálida y brasas abajo
function ambiente(tipo) {
  const s = new THREE.Scene(), L = (c, f, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(f), side: 2 })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.BoxGeometry(12, 6, 12), new THREE.MeshBasicMaterial({ color: tipo === 'dia' ? 0x59606a : 0x2a2d34, side: 1 }))); const k = tipo === 'dia' ? 1 : .8;
  L(0xbcd4ff, 5 * k, 2.6, 2.2, [-5, 1.5, -2]); L(0xc8d8ff, 1.2 * k, 5, 1.6, [-5, .2, 3]); L(0xffe2b8, 1.6 * k, 4, 1.4, [5, .8, -1.5]); L(0xffd9a0, 9 * k, 1.4, 1.4, [1.5, 2.9, 1]); L(0xffd9a0, 5 * k, 3, .3, [3, 2.6, -4]); L(0xffffff, 3 * k, .4, 3, [5, .5, 1]); L(0xff7a2a, 1.3 * k, 3, 1, [2, -2.8, -3]); L(0x8a7a66, .5, 9, 9, [0, -2.95, 0]); return new THREE.PMREMGenerator(r).fromScene(s, .03).texture;
}
const sol = new THREE.DirectionalLight(0xffe6c4, 1.6); sol.position.set(-.6, 1.5, .7); e.add(sol); const comp = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })); comp.addPass(new RenderPass(e, cam)); comp.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), .35, .5, 1)); comp.addPass(new OutputPass());
const tam = () => { r.setSize(innerWidth, innerHeight); comp.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', tam); tam();
const V = window.V = { THREE, r, escena: e, cam, comp, ambiente, sol, tam, info: () => ({ tri: r.info.render.triangles, dib: r.info.render.calls }), pinta() { r.info.autoReset = false; r.info.reset(); e.updateMatrixWorld(); comp.render(); } };
e.environment = ambiente('noche'); e.background = new THREE.Color(0x23252b); V.modelos = await import('/juegos/yemas2/armas/modelos.js'); V.mats = await import('/juegos/yemas2/armas/materiales.js');
V.lado = async (id, { mejorada = false, giro = -90, alza = 0, cerca = 1, centro = null, mundo = false, pose = null } = {}) => {
  if (V.g) e.remove(V.g); const M = await V.modelos.baja(id), a = mundo ? null : V.modelos.arma(M, mejorada), o = mundo ? V.modelos.mundo(M, mejorada) : a.grupo; V.g = new THREE.Group(); V.g.add(o); e.add(V.g); V.a = a; pose && a && pose(a);
  const b = new THREE.Box3().setFromBufferAttribute((mundo ? M.geoMundo : M.geo).attributes.position), c = centro ? new THREE.Vector3(...centro) : b.getCenter(new THREE.Vector3()), t = b.getSize(new THREE.Vector3()), h = giro * Math.PI / 180, v0 = 0, an = Math.abs(t.z * Math.sin(h)) + Math.abs(t.x * Math.cos(h)), pr = Math.abs(t.z * Math.cos(h)) + Math.abs(t.x * Math.sin(h)), l = Math.max(an, t.y * cam.aspect), d = ((l / 2 / cam.aspect / Math.tan(cam.fov * Math.PI / 360)) * 1.12 + pr / 2) / cerca, v = alza * Math.PI / 180;
  cam.position.set(c.x + d * Math.sin(-h) * Math.cos(v), c.y + d * Math.sin(v), c.z + d * Math.cos(h) * Math.cos(v)); cam.lookAt(c); V.pinta(); return V.info();
};
V.listo = true;
