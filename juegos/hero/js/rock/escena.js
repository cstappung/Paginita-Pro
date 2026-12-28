// Batalla de Rock — la escena 3D (el escenario, los rockeros, el público, el editor y las cajas).
//
// Es el paquete del dueño («BATALLA DE ROCK», un solo index.html con Three.js) vuelto módulo: el mismo
// código, sin el panel del director ni la grabación, con el catálogo aparte (./catalogo.js) y una API
// (`rock`, al final) con la que PRO HERO lo usa de dos maneras:
// - **el editor** («Tu rockero», en el menú del juego): el rockero se arma con lo que tienes, y las cajas
//   se compran con las monedas de verdad (las abre la página, colabtex/src/juegos/hero.js);
// - **el fondo de una canción**: `enVivo` + `pulso` cada cuadro. Con rival es la batalla (tu rockero a la
//   izquierda, el de tu rival a la derecha, el ánimo sale de los puntajes); sin rival, tocas solo al centro.
// Three.js 0.160.0 está en juegos/hero/vendor/, importado por ruta relativa (sus addons también, retocados):
// así el mismo archivo corre en la página y en un worker, donde no hay mapa de módulos. Solo se baja si se usa.
//
// **De fondo corre en un worker** (./trabajador.js, empaquetado en juegos/hero/rock-trabajador.js) con un
// OffscreenCanvas: el 3D no le quita tiempo al hilo del juego. Ahí no hay DOM: `EN_TRABAJADOR` apaga la capa
// del editor, `$` devuelve un objeto que no hace nada, los lienzos son OffscreenCanvas y el tamaño, la
// densidad de píxeles y la visibilidad llegan por mensaje (`TAM`).
import * as THREE from '../../vendor/three-0.160.0/three.module.min.js';
import { EffectComposer } from '../../vendor/three-0.160.0/addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../../vendor/three-0.160.0/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../../vendor/three-0.160.0/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from '../../vendor/three-0.160.0/addons/postprocessing/ShaderPass.js';
import { OutputPass } from '../../vendor/three-0.160.0/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from '../../vendor/three-0.160.0/addons/utils/BufferGeometryUtils.js';
import {
  ROCKERS, ED_CAT, PAL, defaultLook, randomLook, normalizeLook, getP, setP, ED_FIELDS, legDefaults, sanitizeLook,
  INV_CATS, invItem, invVar, invVarL, invId, claveMini, claveMiniId, limpiaMinisViejas, iniciales, lookPosible, PRECIO_CAJA, REEMBOLSO, esNada, rutaInv, catDeRuta, poolDe,
} from './catalogo.js';
import { creaEscenario } from './escenario.js';
import { creaPublico } from './publico.js';
import { fundeCuerpo, coseHombros, pesoCadera } from './cuerpo.js';
import { telaShader, telaU } from './tela.js';
import { creaMano } from './mano.js';
import { aplica, gestoCantante } from './movimientos.js';
import { toque, altura, viaje, pisada, reparteManos, ORDEN_PLATOS } from './baterista.js';
import { zapato, hebilla, oreja, herrajes, mastil, clavijas, filete, reparto, CUERDA_Y } from './objetos.js';


/* =====================================================================
   UTILIDADES
   ===================================================================== */
const EN_TRABAJADOR = typeof document === 'undefined';
/* en el worker no hay DOM: lo del editor apunta a un objeto que acepta todo y no hace nada */
const NADA = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : NADA), set: () => true, apply: () => NADA });
const $ = s => (EN_TRABAJADOR ? NADA : document.querySelector(s));
const nuevoLienzo = (w = 1, h = 1) => { const c = EN_TRABAJADOR ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* tamaño del lienzo en px CSS, densidad y visibilidad (en el worker los manda la página) */
const TAM = { w: 0, h: 0, dpr: 1, oculto: false };
/* un video (js/video/): cuadros de tamaño fijo pedidos uno por uno (`rock.cuadro`), a calidad completa y sin bucle.
   {abre, sube}: cuánto más ancho mira cada plano y cuánto sube el rockero en el cuadro (fracción del alto). Sin los
   títulos de la escena: taparían la canción o la cara, y la autopista ya muestra los suyos */
let VIDEO = null;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, l, dt) => lerp(a, b, 1 - Math.exp(-l * dt));
const smooth = t => t * t * (3 - 2 * t);
const easeIO = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(Date.now() & 0xffff);
const rr = (a, b) => a + (b - a) * R();
const pick = a => a[Math.floor(R() * a.length)];
const wpick = obj => { let s = 0; for (const k in obj) s += Math.max(0, obj[k]); let r = R() * s; for (const k in obj) { r -= Math.max(0, obj[k]); if (r <= 0) return k; } return Object.keys(obj)[0]; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shade = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const gauss = (x, m, s) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));

/* =====================================================================
   CONFIGURACIÓN — edita aquí para crear variantes
   ===================================================================== */
const SY = 1.8;           // altura del piso del escenario
const BPM = 140, BEAT = 60 / BPM, S16 = BEAT / 4, BAR = BEAT * 4;
/* ---------- modelo base: dos cuerpos (hombre / mujer). Todo lo demás es personalizable ---------- */
const BASE_BUILD = {
  m: { sw: 0.214, chest: 0.2, waist: 0.14, hip: 0.16, arm: 1.0, bust: 0, height: 1.0, neck: 0, shX: 0.9, shY: 0 },
  f: { sw: 0.176, chest: 0.136, waist: 0.104, hip: 0.168, arm: 1.0, bust: 1, height: 0.96, neck: -0.005, shX: 0.86, shY: 0.066 },   // shX/shY: articulación del hombro (en la mujer más adentro y más baja: hombro caído, sin escalón)
};
const BASE_FACE = {
  m: { eyeSize: 1.42, eyeGap: 0.95, nose: 1.05, noseW: 1, lips: 1.12, mouthW: 1.08, jaw: 1, chin: 1, cheek: 0.7, browThick: 1, browArch: 0.25, browRidge: 1 },
  f: { eyeSize: 1.42, eyeGap: 0.95, nose: 0.62, noseW: 0.9, lips: 1.12, mouthW: 0.94, jaw: 0.25, chin: 0.55, cheek: 1, browThick: 0.85, browArch: 0.7, browRidge: 0.35 },
};

const BAND = {
  singer: { name: 'Max', ui: '#ffd23a', body: 'm', skin: 0xe9b98f, face: { eyes: 0x2a4a7a, brow: 0x9a7a3a, jaw: 1.05 },
    hair: { style: 'long', color: 0xe8c86a, color2: 0xf6e3a0 }, beard: { type: 'stubble', color: 0xc8a050 },
    top: { type: 'leather', color: 0x7a1030 }, bottom: { type: 'leatherPants', color: 0x1c1a28 }, belt: 0xd9a63a, shoes: { type: 'boot', color: 0x1c1a24 },
    acc: { gloves: 0x111111, wrist: 0x222222 }, build: { sw: 0.236, chest: 0.206, waist: 0.136, hip: 0.158 } },
  // Nova: la cola alta vuela con la batería (los mechones tienen física)
  drummer: { name: 'Nova', ui: '#3ae0ff', body: 'f', skin: 0xc68a5e, face: { eyeShape: 'gata', eyes: 0x3a9ae8, brow: 0x2a1a10, mkStyle: 'delineado', shadow: 0x2ac8c8, lipColor: 0xb0505a },
    hair: { style: 'ponytail', color: 0x2ab8e8, color2: 0x8af0ff, accent: 0xff4a9a, ribbon: 0xff4a9a },
    top: { type: 'crop', color: 0x1a1828, accent: 0xff4a9a }, bottom: { type: 'shortsF', color: 0x3c3a5a }, belt: 0xff4a9a, legwear: { type: 'red', color: 0x15131f, color2: 0xff4a9a },
    shoes: { type: 'hightops', color: 0xff4a9a }, gloves: { type: 'mitones', color: 0x1a1828 }, bracelets: { type: 'puas', color: 0xc9ccd6 } },
  // Bruno pasó de la batería al bajo: acompaña cuando tocas sin rival (con rival el lado derecho es suyo)
  bajo: { name: 'Bruno', ui: '#ffb03a', body: 'm', skin: 0xe2ad84, face: { eyes: 0x3a2a18, brow: 0x3a2412, nose: 1.15, jaw: 1.15 },
    hair: { style: 'long', color: 0x6a2e1a, color2: 0xa8502a }, beard: { type: 'full', color: 0x5a2a16 },
    top: { type: 'tank', color: 0x2a2438 }, bottom: { type: 'jeansRips', color: 0x34507a }, belt: 0x3a2a1a, shoes: { type: 'boot', color: 0x2a1c18 },
    bracelets: { type: 'cuero', color: 0x3a2418 }, gloves: { type: 'none', color: 0x161616 }, guitar: { type: 'explorer', body: 0xf0a030, guard: 0x1a1420, head: 0xf0a030, knob: 0xf6f1df }, build: { sw: 0.24, chest: 0.21, waist: 0.15, hip: 0.165 } },
};

/* ---------- la capa del editor: su CSS y su HTML (los del paquete, sin el panel del director) ---------- */
if (!EN_TRABAJADOR) {
if (!document.querySelector('link[data-rock-fuentes]')) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.rockFuentes = '';
  l.href = 'https://fonts.googleapis.com/css2?family=Bangers&family=Rubik:wght@500;700;900&display=swap'; document.head.append(l);
}
var ROCK_CSS = `#editor{position:fixed;top:0;right:0;bottom:0;width:min(420px,100vw);background:linear-gradient(180deg,rgba(28,16,48,.96),rgba(10,6,20,.96) 40%);border-left:3px solid #000;display:flex;flex-direction:column;z-index:40;font-size:13px;transition:transform .3s;font-family:Rubik,system-ui,sans-serif;color:#fff;box-sizing:border-box}
#editor.off{transform:translateX(105%);pointer-events:none}
#editor .ttl{font-family:Bangers,Impact,sans-serif;font-size:28px;letter-spacing:1px;color:#ffd23a;text-shadow:2px 2px 0 #000;flex:1}
#edHead{display:flex;align-items:center;gap:8px;padding:12px 14px 8px}
#edCoins{display:flex;align-items:center;gap:6px;background:linear-gradient(#3a2a10,#22180a);border:2px solid #000;border-radius:999px;padding:4px 12px;font-size:15px;font-weight:900;color:#ffd23a;box-shadow:0 2px 0 #000}
#edName{display:block;width:calc(100% - 28px);margin:0 14px;background:#221838;border:2px solid #000;border-radius:9px;color:#fff;font:inherit;font-weight:900;font-size:15px;padding:7px 9px}
#edTabs{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;padding:10px 14px 8px;border-bottom:2px solid rgba(0,0,0,.6)}
#edPane{flex:1;overflow:auto;padding:2px 14px 14px;scrollbar-width:thin}
#editor button,#edViews button{border:2px solid #000;border-radius:9px;padding:6px 8px;font:inherit;font-weight:900;background:#2b2140;color:#fff;cursor:pointer;box-shadow:0 3px 0 #000}
#editor button:active,#edViews button:active{transform:translateY(2px);box-shadow:0 1px 0 #000}
#editor button:disabled{opacity:.4;cursor:default}
#edTabs button{display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 2px 4px;font-size:10.5px;line-height:1.1;border-radius:11px}
#edTabs button i{font-style:normal;font-size:19px;line-height:1.1}
#edTabs button.vende{background:linear-gradient(#2d6a2a,#1d4a1a)}
#edTabs button.vende.on{background:linear-gradient(#9dff6f,#5ad83a);color:#10200a}
#edTabs button.on,#edViews button.on,#editor .chip.on{background:#ffd23a;color:#1a1020}
#editor .eg{margin:12px 0 4px}
#editor .eg>b{display:flex;justify-content:space-between;align-items:baseline;color:#c9b8ec;font-size:11px;letter-spacing:.6px;text-transform:uppercase;margin-bottom:6px}
#editor .eg>b small{font-size:11px;letter-spacing:0;text-transform:none;color:#8a7cab;font-weight:700}
#editor .tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
#editor .tile{position:relative;min-height:48px;padding:8px 5px 7px;border-radius:12px;background:linear-gradient(#33284c,#231a3a);font-size:12px;font-weight:800;line-height:1.15;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;text-align:center}
#editor .tile.on{background:linear-gradient(#ffe36a,#ffc21a);color:#1a1020}
#editor .tile.on::after{content:'✓';position:absolute;top:2px;right:6px;font-size:12px}
#editor .tile.lock{background:#140f1e;color:#7d6f99;border-style:dashed;box-shadow:none}
#editor .tile.lock::before{content:'🔒';font-size:13px;opacity:.85}
#editor .tile.leg{background:linear-gradient(100deg,#3a1660,#8a2a9a,#d0641a,#3a1660);background-size:300% 100%;animation:legS 3s linear infinite;color:#ffe9a8;text-shadow:0 0 6px #ff9a3a}
#editor .tile.leg .st{color:#ffd23a;font-size:10px;letter-spacing:.5px}
#editor .tile.leg.on{background:linear-gradient(100deg,#ffd23a,#fff4b0,#ff9a2a,#ffd23a);background-size:300% 100%;color:#1a1020;text-shadow:none}
#editor .tile.leg.on .st{color:#b0401a}
#editor .tile.leg.lock{animation:none;background:#1c1226;color:#a88a5a;text-shadow:none}
#editor .tile .nv{position:absolute;left:5px;top:3px;font-size:10px;color:#9dff6f}
#editor .tile .mini{display:block;width:100%;aspect-ratio:1;border-radius:9px;border:2px solid #000;background:#1a1428;object-fit:cover}
#editor .tile.foto{justify-content:flex-start;padding:5px 5px 7px}
#editor .tile.lock .mini{filter:brightness(.82)}
#editor .tile.lock.foto::before{position:absolute;top:8px;right:8px;z-index:1}
#editor .tile.foto.on::after{top:8px;right:9px;background:#ffd23a;border-radius:50%;width:18px;height:18px;line-height:18px;border:2px solid #000}
#editor div.tile{cursor:default;border:2px solid #000;box-shadow:0 2px 0 #000;color:#fff}
#editor div.tile:not(.tuya) .mini{filter:brightness(.85)}
#editor div.tile.tuya::after{content:'✓';position:absolute;top:8px;right:9px;background:#9dff6f;color:#10200a;border-radius:50%;width:18px;height:18px;line-height:18px;border:2px solid #000;font-size:11px}
#editor .pcat{margin:10px 0 5px;font-weight:900;color:#ffd23a;font-size:12px}
#editor .vfoto{position:relative;overflow:hidden}
#editor .vfoto .mini{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#editor .vfoto .mini:not([src]){display:none}
#editor .mchip{width:22px;height:22px;border-radius:6px;border:2px solid #000;vertical-align:-6px;margin-right:5px;object-fit:cover;background:#1a1428}
#editor .tile.on .nv{color:#1d6a1a}
#editor .legend{display:flex;flex-wrap:wrap;gap:4px 12px;color:#a99bc8;font-size:11px;margin:10px 0 2px}
#editor .legend b{color:#ffd23a}
#editor .chips{display:flex;flex-wrap:wrap;gap:5px}
#editor .chip{border-radius:999px;padding:5px 11px;font-weight:700;box-shadow:0 2px 0 #000}
#editor .sws{display:flex;flex-wrap:wrap;gap:6px}
#editor .sw{width:26px;height:26px;padding:0;border-radius:50%;box-shadow:0 2px 0 #000}
#editor .sw.on{outline:3px solid #ffd23a;outline-offset:2px}
#editor .sw.pick{position:relative;overflow:hidden;display:inline-block;border:2px solid #000;background:conic-gradient(#f33,#fd3,#3f6,#3df,#46f,#e4f,#f33);cursor:pointer}
#editor .sw.pick input{position:absolute;inset:-6px;opacity:0;cursor:pointer}
#editor .ehint{color:#a99bc8;font-size:11.5px;line-height:1.4;margin:6px 0}
#editor .tatl{display:flex;align-items:center;gap:8px;background:#221838;border:2px solid #000;border-radius:9px;padding:5px 8px;margin:5px 0;font-weight:700}
#editor .tatl i{width:16px;height:16px;border-radius:50%;border:2px solid #000;flex:none}
#editor .tatl span{flex:1}
#editor .chip.leg{background:linear-gradient(100deg,#3a1660,#8a2a9a,#d0641a,#3a1660);background-size:300% 100%;animation:legS 3s linear infinite;color:#ffe9a8;text-shadow:0 0 6px #ff9a3a}
#editor .chip.leg::before{content:'★ ';color:#ffd23a}
#editor .chip.leg.on{background:linear-gradient(100deg,#ffd23a,#fff4b0,#ff9a2a,#ffd23a);background-size:300% 100%;color:#1a1020;text-shadow:none}
#editor .chip.leg.on::before{color:#b0401a}
@keyframes legS{to{background-position:-300% 0}}
@media (prefers-reduced-motion:reduce){#editor .chip.leg,#editor .tile.leg{animation:none}}
#editor .add{width:100%;margin-top:12px;background:linear-gradient(#ff5a3a,#d4231a)}
#edFoot{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;padding:10px 14px 14px;border-top:2px solid #000;background:rgba(0,0,0,.25)}
#edFoot .gold,#editor .gold{background:linear-gradient(#5ad83a,#2d8a1a)}
#edFoot .hot{background:linear-gradient(#ff5a3a,#d4231a)}
#edFoot .wide{grid-column:1/4}
#edViews{position:fixed;left:14px;bottom:14px;display:flex;flex-wrap:wrap;gap:6px;z-index:7;font-size:13px}
#edViews.off{display:none}
#edToast{position:fixed;left:50%;top:18px;transform:translateX(-50%);background:#ffd23a;color:#1a1020;border:3px solid #000;border-radius:12px;padding:8px 16px;font-weight:900;z-index:9;opacity:0;transition:opacity .3s;pointer-events:none}
#edToast.on{opacity:1}
#editor .chip.lock{opacity:.6;background:#1a1428;color:#9a8cb8;box-shadow:0 2px 0 #000}
#editor .chip.lock::after{content:' 🔒';font-size:10px}
#editor .chip.leg.lock{animation:none;background:#2a1838;color:#c9a86a;text-shadow:none}
#editor .coins{margin:12px 0 4px;background:linear-gradient(#3a2a10,#22180a);border:2px solid #000;border-radius:12px;padding:9px 12px;font-size:17px;font-weight:900;color:#ffd23a;box-shadow:0 3px 0 #000}
#editor .boxc{display:flex;gap:12px;align-items:center;margin:12px 0 0;background:#221838;border:2px solid #000;border-radius:12px;padding:10px 12px}
#editor .boxi{font-size:40px;line-height:1}
#editor .boxc b{display:block;font-size:15px;color:#fff;margin-bottom:2px}
#editor .boxc span{color:#a99bc8;font-size:12px;line-height:1.4}
#editor .colr{display:grid;grid-template-columns:1fr 70px 70px;align-items:center;gap:8px;margin:6px 0;font-weight:700}
#editor .colr i{height:8px;background:#221838;border:2px solid #000;border-radius:99px;overflow:hidden}
#editor .colr u{display:block;height:100%;background:linear-gradient(90deg,#ff9a2a,#ffd23a)}
#editor .colr em{font-style:normal;color:#c9b8ec;font-size:12px;text-align:right}
#editor.busy #edPane,#editor.busy #edFoot,#editor.busy #edTabs{pointer-events:none;opacity:.5}
.coin{display:inline-block;width:1em;height:1em;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff6b0,#ffc21a 50%,#b8700c);border:2px solid #000;vertical-align:-.18em;box-sizing:border-box}
.dot{display:inline-block;width:12px;height:12px;border-radius:50%;border:2px solid #000;margin-right:5px;vertical-align:-2px}
#boxUI{position:fixed;left:calc((100vw - min(400px,100vw)) / 2);bottom:60px;transform:translate(-50%,24px);opacity:0;pointer-events:none;transition:opacity .35s,transform .35s;z-index:8;background:rgba(12,8,22,.94);border:3px solid #000;border-radius:16px;padding:12px 16px 14px;text-align:center;min-width:270px;box-shadow:0 5px 0 #000;font-size:13px;color:#fff}
#boxUI.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#boxUI.leg{border-color:#ffd23a;box-shadow:0 0 0 3px #000,0 0 26px #ffb02a}
#boxUI .rar{font-family:Bangers,Impact,sans-serif;font-size:24px;letter-spacing:1px;text-shadow:2px 2px 0 #000}
#boxUI .nm{font-size:19px;font-weight:900;margin:2px 0 4px}
#boxUI .bfoto{display:block;width:96px;height:96px;margin:0 auto 6px;border-radius:12px;border:3px solid #000;object-fit:cover;background:#1a1428}
#boxUI .bfoto:not([src]){display:none}
#boxUI .sub{color:#c9b8ec;margin-bottom:11px}
#boxUI .bt{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
#boxUI button{border:2px solid #000;border-radius:9px;padding:7px 10px;font:inherit;font-weight:900;background:#2b2140;color:#fff;cursor:pointer;box-shadow:0 3px 0 #000}
#boxUI button:active{transform:translateY(2px);box-shadow:0 1px 0 #000}
#boxUI button:disabled{opacity:.4;cursor:default}
#boxUI button.hot{background:linear-gradient(#ff5a3a,#d4231a)}
@media (max-width:700px){#boxUI{left:50%;bottom:calc(56vh + 54px)}}
@media (max-width:700px){#editor{top:auto;height:56vh;width:100vw;border-left:0;border-top:3px solid #000}#edViews{left:8px;bottom:calc(56vh + 8px)}#editor .ttl{font-size:20px}#edHead{padding:6px 14px 4px}#edTabs button i{font-size:16px}}

.rock-capa,.rock-capa *{box-sizing:border-box}
.rock-capa{font-family:Rubik,system-ui,sans-serif;color:#fff}
#edViews{z-index:39}#edToast{z-index:42}#boxUI{z-index:41}
canvas.rock-lienzo{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none}
#editor .sws .sw.venta{opacity:.45;position:relative}
#editor .sws .sw.venta::after{content:'🏪';position:absolute;right:-6px;bottom:-6px;font-size:12px}
#editor .sell{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:8px 0;background:linear-gradient(#1f3a1c,#152a12);border:2px solid #000;border-radius:12px;padding:8px 10px;font-weight:700;font-size:12px;box-shadow:0 3px 0 #000}
#editor .sell span{flex:1 1 100%;font-size:13px}
#editor .sell input,#editor .vrow input{width:96px;background:#120c20;color:#fff;border:2px solid #000;border-radius:8px;padding:4px 6px;font:inherit}
#editor input:focus{outline:2px solid #ffd23a}
#editor .como{background:#1d1530;border:2px solid #000;border-radius:12px;padding:10px 12px;margin:10px 0;line-height:1.45;color:#d9cdf5;font-size:12px}
#editor .como ol{margin:6px 0 0;padding-left:18px}
#editor .vrow{display:grid;grid-template-columns:42px 1fr;gap:4px 10px;align-items:center;background:#221838;border:2px solid #000;border-radius:12px;padding:8px 10px;margin:7px 0}
#editor .vrow.leg{border-color:#ffb02a;box-shadow:0 0 10px rgba(255,176,42,.35)}
#editor .vfoto{width:42px;height:42px;border-radius:10px;border:2px solid #000;display:grid;place-items:center;font-size:20px;grid-row:1/3}
#editor .vtx b{display:block;font-size:13.5px}
#editor .vtx small{color:#a99bc8;font-size:11px}
#editor .vact{display:flex;gap:6px;align-items:center;justify-content:flex-end}
#editor .vact em{font-style:normal;color:#9dff6f;font-weight:900;font-size:12px;flex:1}
#editor .vact .gold{padding:6px 12px}`;
document.head.append(Object.assign(document.createElement('style'), { textContent: ROCK_CSS }));
var CAPA = document.createElement('div');
CAPA.className = 'rock-capa';
CAPA.innerHTML = `<div id="editor" class="off">
  <div id="edHead"><div class="ttl">TU ROCKERO</div><div id="edCoins" title="Tus monedas"><i class="coin"></i><b>0</b></div></div>
  <input id="edName" maxlength="24" placeholder="Nombre del rockero" aria-label="Nombre" translate="no">
  <div id="edTabs"></div>
  <div id="edPane"></div>
  <div id="edFoot">
    <button id="edRand">🎲 Aleatorio</button><button id="edVender" class="gold">🏪 Vender</button><button id="edSave" class="hot">💾 Guardar</button>
    <button id="edClose" class="wide">✕ Cerrar</button>
  </div>
</div>
<div id="edViews" class="off"></div>
<div id="edToast"></div>
<div id="boxUI" role="dialog" aria-live="polite"></div>`;
document.body.append(CAPA);
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* =====================================================================
   INVENTARIO — lo manda la página (colabtex/src/juegos/hero.js): las monedas de verdad, lo inicial y lo que
   sacaste de las cajas. La escena no decide nada que valga dinero: abrir una caja es pedírsela a la página,
   que la compra y la deriva con la hora del servidor (rock-datos.js).
   ===================================================================== */
const BOX_PRICE = PRECIO_CAJA;
const invBg = c => { const cs = Object.values(c || {}).map(cssC); if (!cs.length) return 'radial-gradient(circle at 35% 30%,#fff,#c9b8ec 45%,#5a3a9a)'; return cs.length < 2 ? cs[0] : `conic-gradient(${cs.map((x, i) => `${x} ${i / cs.length * 100}% ${(i + 1) / cs.length * 100}%`).join(',')})`; };
/* own: [{b, k, t, c, leg, copia?, venta?}] — lo inicial (sin copia) y lo tuyo; last: los últimos premios */
let INV = { coins: 0, parada: false, own: iniciales().map(v => ({ ...v })), opened: 0, last: [] };
/* para ponerse solo cuenta lo que no está a la venta (lo que está en el mercado no se usa) */
const invHas = (b, k, t) => esNada(t) || INV.own.some(v => v.b === b && v.k === k && v.t === t && !v.venta);
const invVariants = (b, k, t) => INV.own.filter(v => v.b === b && v.k === k && v.t === t && !v.venta);
const invTodas = (b, k, t) => INV.own.filter(v => v.b === b && v.k === k && v.t === t);
/* aleatorio del editor: solo piezas del inventario (con sus colores) */
function invClamp(L) {
  for (const k in INV_CATS) {
    if (k === 'tatDesign') { L.tattoos = (L.tattoos || []).filter(t => invHas(L.body, k, t.design)); continue; }
    const ruta = rutaInv(k), par = getP(L, ruta.split('.').slice(0, -1).join('.')), t = getP(L, ruta);
    if (!par || !t) continue;
    const vs = esNada(t) ? [] : invVariants(L.body, k, t), all = INV.own.filter(v => v.b === L.body && v.k === k && !v.venta);
    const v = vs.length ? pick(vs) : esNada(t) ? null : pick(all);
    if (v) { setP(L, ruta, v.t); Object.assign(par, v.c); legDefaults(L, ruta); }
    else if (!esNada(t)) { const nada = ED_CAT[L.body][k].find(o => esNada(o[0])); setP(L, ruta, nada ? nada[0] : getP(defaultLook(L.body), ruta)); }
  }
  return L;
}

/* presets de cara → parámetros numéricos (los números sueltos en cfg.face siguen mandando) */
const FACE_PRE = {
  faceShape: {
    ovalF: { faceW: 0.93 }, corazonF: { faceW: 0.95, jaw: 0.06, chin: 0.38, cheek: 1.35 }, redondaF: { faceW: 1.0, jaw: 0.58, chin: 0.45, cheek: 1.25, faceLong: 0.965 }, fina: { faceW: 0.87, jaw: 0.18, chin: 0.72, faceLong: 1.035 }, suave: { faceW: 0.97, jaw: 0.78, chin: 0.62, cheek: 0.85 },
    cuadrada: { jaw: 1.1, chin: 1.1, faceW: 0.97 }, ovalM: { jaw: 0.7, chin: 0.9, faceW: 0.96 }, alargada: { jaw: 0.95, chin: 1.15, faceW: 0.91, faceLong: 1.045 }, redondaM: { jaw: 0.52, chin: 0.85, faceW: 1.05, cheek: 1.05, faceLong: 0.965 }, angulosa: { jaw: 1.15, chin: 1.3, cheek: 1.35, faceW: 0.95, browRidge: 1.6 },
  },
  eyeShape: {
    grandes: {}, almendra: { eyeSize: 1.06, eyeOpen: 0.82, lowLid: 0.78, tilt: 1.5, irisK: 0.96 }, gata: { eyeSize: 1.1, eyeOpen: 0.74, lowLid: 0.7, tilt: 3, liner: 1.6, irisK: 0.92 }, redondos: { eyeSize: 1.08, eyeOpen: 1.16, lowLid: 1.25, tilt: -0.6, irisK: 0.9 },
    normales: {}, rasgados: { eyeOpen: 0.7, lowLid: 0.72, tilt: 1.3 }, intensos: { eyeOpen: 0.8, tilt: -0.6, irisK: 0.86, browDrop: 0.004 }, abiertos: { eyeSize: 1.12, eyeOpen: 1.1, lowLid: 1.1 }, cansados: { eyeOpen: 0.64, tilt: -1.4, lowLid: 0.9 },
  },
  browStyle: {
    arqueadas: { browThick: 0.85, browArch: 0.95 }, finas: { browThick: 0.52, browArch: 0.75, browLen: 0.95 }, rectasF: { browThick: 0.8, browArch: 0.08, browStraight: 0.5 }, corte: { browThick: 0.85, browArch: 0.7, browSlit: 1 },
    gruesas: { browThick: 1.3, browArch: 0.25, browStraight: 0.4 }, rectasM: { browThick: 1.05, browArch: 0.0, browStraight: 0.85 }, pobladas: { browThick: 1.5, browArch: 0.3, browBushy: 1, browStraight: 0.5 }, cicatriz: { browThick: 1.15, browArch: 0.25, browSlit: 1, scar: 1 },
  },
  mkStyle: {
    ningunoF: { makeup: 0, liner: 0.4 }, natural: { makeup: 0.6 }, ahumado: { makeup: 1.3 }, gotico: { makeup: 1.4, mkGoth: 1, liner: 1.3 }, glam: { makeup: 1.2, glitter: 1, liner: 1.5, lashLen: 1.5 }, estrellaMk: { makeup: 0.4, star: 1 }, cristales: { makeup: 0.7, legMk: 3, liner: 1.4 }, aurora: { makeup: 0, legMk: 4, liner: 1.3, lashLen: 1.3 },
    grietas: { legMk: 5, makeup: 0 }, mariposaMk: { makeup: 0.3, legMk: 6, liner: 1.4, lashLen: 1.4 },
    ninguno: {}, delineado: { guyliner: 1, lineW: 0.78 }, corpse: { corpse: 1, lineW: 0.78 }, guerra: { warpaint: 1 }, ojeras: { bags: 1 }, calaNeon: { lineW: 0.78, legMk: 1, makeup: 0 }, runas: { legMk: 2, makeup: 0 },
  },
};
const IRIS_I = { clasico: 0, brillo: 1, corazon: 2, estrella: 3, degradado: 4, felino: 5, anillo: 6, hetero: 7, fantasma: 8, rayo: 9, eclipse: 10, galaxia: 11, latido: 12, vortice: 13, prisma: 14 };
function faceParams(body, face = {}) {
  const pre = {}; for (const k of ['faceShape', 'eyeShape', 'browStyle', 'mkStyle']) Object.assign(pre, FACE_PRE[k][face[k]] || {});
  const F = { ...BASE_FACE[body], ...pre, ...face };
  if (face.mkColor !== undefined && face.shadow === undefined) F.shadow = face.mkColor;
  F.irisStyle = IRIS_I[face.eyeStyle] ?? 0;
  return F;
}
const ATTACKS = {
  shock:  { name: '¡DESCARGA!',    color: '#6fd8ff', bolt: [1.4, 2.6, 6.0] },
  fire:   { name: '¡LLAMARADA!',   color: '#ff8a2a', bolt: [6.0, 2.2, 0.5] },
  broken: { name: '¡CUERDA ROTA!', color: '#ffd23a', bolt: [5.0, 4.2, 0.8] },
  lefty:  { name: '¡GIRO ZURDO!',  color: '#9dff4a', bolt: [1.4, 5.0, 1.0] },
  amp:    { name: '¡AMP FRITO!',   color: '#e08cff', bolt: [4.0, 1.4, 6.0] },
};
const SONG_SECTIONS = [['intro', 5], ['verse', 8], ['pre', 4], ['chorus', 8], ['verse', 8], ['chorus', 8], ['solo', 8], ['break', 4], ['chorus', 8], ['outro', 2]];
const SECTION_I = { intro: 0.55, verse: 0.62, pre: 0.78, chorus: 1, solo: 1, break: 0.88, outro: 1 };
const ATTACK_BARS = [9, 16, 20, 24, 30, 36, 41, 45, 50, 55, 59];
const KO_BAR = 61;

/* =====================================================================
   RENDER + POSTPROCESO
   ===================================================================== */
const canvas = EN_TRABAJADOR ? globalThis.ROCK_LIENZO : document.createElement('canvas');
if (!EN_TRABAJADOR) canvas.className = 'rock-lienzo';
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(2, 2, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x0b1b20, 38, 130);
const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.05, 500); camera.layers.enable(1);   // 1 = FINO
camera.position.set(0, 6, 16);

const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new ShaderPass({
  uniforms: { tDiffuse: { value: null } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); bvec4 bad = bvec4(c.r != c.r, c.g != c.g, c.b != c.b, c.a != c.a); gl_FragColor = any(bad) ? vec4(0.0, 0.0, 0.0, 1.0) : clamp(c, 0.0, 64.0); }`,
}));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.5, 1.1);
composer.addPass(bloom);
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: 0.42 }, uSat: { value: 1.06 }, uCon: { value: 1.03 }, uGrain: { value: 0.02 }, uPx: { value: new THREE.Vector2(0, 0) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  // de fondo se pinta a media resolución y sin antialias: los bordes finos se veían en escalera. `uPx` (el tamaño de un
  // píxel; 0 lo apaga) enciende un FXAA corto aquí mismo, que ya lee la imagen
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime,uVig,uSat,uCon,uGrain; uniform vec2 uPx; varying vec2 vUv;
    float lu(vec3 c){ float l=dot(c,vec3(0.3,0.59,0.11)); return l/(1.0+l); }
    vec3 suave(vec3 m){
      vec3 a=texture2D(tDiffuse,vUv+vec2(-0.5,-0.5)*uPx).rgb,b=texture2D(tDiffuse,vUv+vec2(0.5,-0.5)*uPx).rgb,c=texture2D(tDiffuse,vUv+vec2(-0.5,0.5)*uPx).rgb,d=texture2D(tDiffuse,vUv+vec2(0.5,0.5)*uPx).rgb;
      float la=lu(a),lb=lu(b),lc=lu(c),ld=lu(d),lm=lu(m),mi=min(lm,min(min(la,lb),min(lc,ld))),ma=max(lm,max(max(la,lb),max(lc,ld)));
      if(ma-mi<max(0.02,ma*0.09)) return m;
      vec2 g=vec2(-((la+lb)-(lc+ld)),(la+lc)-(lb+ld)); g=clamp(g/(min(abs(g.x),abs(g.y))+max((la+lb+lc+ld)*0.03,0.005)),-6.0,6.0)*uPx;
      vec3 r1=0.5*(texture2D(tDiffuse,vUv-g*0.1667).rgb+texture2D(tDiffuse,vUv+g*0.1667).rgb), r2=0.5*r1+0.25*(texture2D(tDiffuse,vUv-g*0.5).rgb+texture2D(tDiffuse,vUv+g*0.5).rgb);
      float l2=lu(r2); return l2<mi||l2>ma?r1:r2; }
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec4 c=texture2D(tDiffuse,vUv); vec3 col=uPx.x>0.0?suave(c.rgb):c.rgb;
      float l=dot(col,vec3(0.2126,0.7152,0.0722)); col=mix(vec3(l),col,uSat); col=max((col-0.18)*uCon+0.18,0.0); col+=vec3(0.011,0.006,0.02)*(1.0-smoothstep(0.0,0.35,l)); col*=mix(vec3(1.0),vec3(1.04,0.99,1.0),smoothstep(0.4,1.2,l));
      vec2 d=vUv-0.5; col*=1.0-uVig*dot(d,d)*2.4;
      col+=(h(vUv*913.0+fract(uTime)*37.0)-0.5)*uGrain*(0.25+l);
      gl_FragColor=vec4(col,c.a); }`,
});
composer.addPass(grade);
composer.addPass(new OutputPass());

/* títulos y barras de cine, encima de la escena y dentro del lienzo WebGL (para que salgan en la grabación). Cada texto
   se dibuja **una vez** en su propia textura (`letrero`) y después solo se mueve, gira y crece como un rectángulo. Antes
   se redibujaba y se subía el lienzo entero en cada cuadro mientras hubiera un título: era el tirón de los textos.
   La cámara va en píxeles, con el origen arriba a la izquierda como en un lienzo 2D. */
const OV = { W: 2, H: 2, n: 0, m: [], tx: new Map(), g: nuevoLienzo().getContext('2d') };
const ovScene = new THREE.Scene(), ovCam = new THREE.OrthographicCamera(0, 1, 0, -1, -1, 1), OV_G = new THREE.PlaneGeometry(1, 1);
const ovBarras = [0, 1].map(() => { const m = new THREE.Mesh(OV_G, new THREE.MeshBasicMaterial({ color: 0x000000, depthTest: false, toneMapped: false })); m.visible = false; ovScene.add(m); return m; });
function letrero(text, size, fill) {
  const px = Math.max(4, Math.round(size)), k = px + '|' + fill + '|' + text; let t = OV.tx.get(k);
  if (t) { OV.tx.delete(k); OV.tx.set(k, t); return t; }   // al final de la fila: se sueltan los que llevan más sin usarse
  const font = `${px}px Bangers, Impact, sans-serif`; OV.g.font = font;
  const c = nuevoLienzo(Math.ceil(OV.g.measureText(text).width + px * 0.5), Math.ceil(px * 1.7)), g = c.getContext('2d');
  g.translate(c.width / 2, c.height / 2); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = px * 0.16; g.strokeStyle = '#000'; g.strokeText(text, px * 0.06, px * 0.07); g.strokeText(text, 0, 0); g.fillStyle = fill; g.fillText(text, 0, 0);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.userData = { w: c.width, h: c.height };
  OV.tx.set(k, t);
  if (OV.tx.size > 16) { const [k0, t0] = OV.tx.entries().next().value; OV.tx.delete(k0); t0.dispose(); }
  return t;
}

/* ---------- materiales toon + contorno ---------- */
const GRAD = (() => { const d = new Uint8Array([62, 128, 196, 255]); const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; })();
const GRAD_SOFT = (() => { const n = 64, d = new Uint8Array(n); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; d[i] = Math.round(98 + 157 * smooth(clamp((u - 0.24) / 0.56, 0, 1))); } const t = new THREE.DataTexture(d, n, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; })();   // sombreado suave para la piel de la cara
/* la ropa y el pelo de los rockeros: tres tonos con los bordes difuminados (los cuatro escalones duros quedan para el escenario) */
const GRAD_ROPA = (() => { const n = 64, d = new Uint8Array(n); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; d[i] = Math.round(66 + 88 * smooth(clamp((u - 0.3) / 0.22, 0, 1)) + 101 * smooth(clamp((u - 0.56) / 0.3, 0, 1))); } const t = new THREE.DataTexture(d, n, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; })();
const _tc = new Map();
function toon(color, o = {}) {
  // las texturas entran a la clave por su uuid: JSON.stringify llama a su toJSON antes que al reemplazo, y
  // eso las pasaba a base64 (toDataURL) en cada material; en el worker ni siquiera se puede
  const k = color + '|' + JSON.stringify(Object.fromEntries(Object.entries(o).map(([key, v]) => [key, v && v.isTexture ? v.uuid : v])));
  const rim = CONTORNO && o.gradientMap !== GRAD_SOFT, kk = rim ? k + '|rim' : k;
  if (_tc.has(kk)) return _tc.get(kk);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: rim ? GRAD_ROPA : GRAD, ...o }); _tc.set(kk, m);
  if (rim) { m.onBeforeCompile = rimShader; m.customProgramCacheKey = () => 'rim'; }
  else if (o.gradientMap === GRAD_SOFT) { m.onBeforeCompile = pielShader; m.customProgramCacheKey = () => 'piel'; }
  return m;
}
/* Luz de contorno: el borde de la ropa, el pelo y la guitarra se aclara donde la superficie se pone de canto a
   la cámara, en un escalón (como el resto del sombreado). Despega al rockero del fondo, que es claro y cargado.
   `CONTORNO` vale mientras se construye un rockero: el escenario usa los mismos `toon()` y en un piso plano
   visto de lejos el borde sería todo el piso. */
let CONTORNO = false;
/* el borde de color: los focos de atrás (los dos colores del show) recortan al rockero, uno por cada lado. No son
   luces de verdad: va en el material, así cuesta casi nada y no le aplana el frente. `uBoI`, cuánto (en el editor y
   las fotos de las piezas, poco) */
const BORDE = { uBo1: { value: new THREE.Color(0xff2a8a) }, uBo2: { value: new THREE.Color(0x2ad8ff) }, uBoI: { value: 0.3 } };
const BORDE_GLSL = k => `{ vec3 bn = normalize(normal); float bk = 1.0 - clamp(dot(bn, normalize(vViewPosition)), 0.0, 1.0);
    float bl = smoothstep(0.62, 0.97, bk) * (1.0 - 0.45 * dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))) * (0.6 + 0.4 * clamp(bn.y + 0.5, 0.0, 1.0));
    totalEmissiveRadiance += (uBo1 * smoothstep(0.12, 0.6, -bn.x) + uBo2 * smoothstep(0.12, 0.6, bn.x)) * bl * uBoI * ${k.toFixed(2)}; }`;
/* el brillo de la ropa: una mancha suave donde le pega el foco de adelante. Sin esto el cuero y lo negro eran una silueta plana */
const LUSTRE_GLSL = `{ vec3 ln = normalize(normal), lh = normalize(normalize((viewMatrix * vec4(-0.4, 0.62, 0.72, 0.0)).xyz) + normalize(vViewPosition)); float lk = pow(max(dot(ln, lh), 0.0), 22.0);
    diffuseColor.rgb = (diffuseColor.rgb + vec3(0.002, 0.0019, 0.0024)) * max(1.0, 0.028 / (dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)) + 0.002)); float lo = 1.0 - smoothstep(0.02, 0.35, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)));
    totalEmissiveRadiance += (diffuseColor.rgb * 0.5 + vec3(0.1, 0.095, 0.12)) * smoothstep(0.25, 0.85, lk) * (0.16 + 0.7 * lo); }`;
const PIEL_GLSL = `{ float pl = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)); diffuseColor.rgb = mix(vec3(pl), diffuseColor.rgb, 0.84) * vec3(1.03, 0.985, 1.05); }`;
const RIM_GLSL = `#include <emissivemap_fragment>
  { float rimK = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
    rimK = smoothstep(0.62, 0.74, rimK) * (0.55 + 0.45 * clamp(normalize(normal).y * 1.5 + 0.6, 0.0, 1.0));
    diffuseColor.rgb = diffuseColor.rgb * (1.0 + 0.35 * rimK) + vec3(0.05, 0.05, 0.07) * rimK; }
  ` + BORDE_GLSL(1) + LUSTRE_GLSL;
/* la sombra no es gris: en la piel tira a rojizo (la luz que la atraviesa) y en la ropa a violeta (el ambiente) */
const TONOS = { piel: 'mix(vec3(0.5, 0.27, 0.3), vec3(1.0), smoothstep(0.36, 0.95, g)) * mix(0.92, 1.0, g)', ropa: 'mix(vec3(0.24, 0.17, 0.34), vec3(1.0), smoothstep(0.26, 1.0, g))', pelo: 'mix(vec3(0.34, 0.25, 0.34), vec3(1.0), smoothstep(0.26, 1.0, g))' };
function tono(sh, cual, borde = true) {
  if (borde) { Object.assign(sh.uniforms, BORDE); sh.fragmentShader = 'uniform vec3 uBo1, uBo2; uniform float uBoI;\n' + sh.fragmentShader; }
  sh.fragmentShader = sh.fragmentShader.replace('#include <gradientmap_pars_fragment>', `uniform sampler2D gradientMap;
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) { float g = texture2D(gradientMap, vec2(dot(normal, lightDirection) * 0.5 + 0.5, 0.0)).r; return ${TONOS[cual]}; }`);
}
/* metal pulido: no hay reflejo de verdad, así que se inventa el entorno (piso oscuro, horizonte y dos focos) según hacia dónde mira cada punto */
const _mtC = new Map();
function pulido(color) {
  if (_mtC.has(color)) return _mtC.get(color);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: GRAD_SOFT, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    tono(sh, 'ropa');
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { vec3 mn = normalize(normal), mr = reflect(-normalize(vViewPosition), mn); float my = mr.y;
    float mb = mix(0.2, 0.5, smoothstep(-0.7, -0.05, my)); mb = mix(mb, 1.25, smoothstep(-0.04, 0.1, my)); mb = mix(mb, 0.62, smoothstep(0.25, 0.75, my));
    float mf = pow(max(dot(mr, normalize(vec3(-0.45, 0.55, 0.7))), 0.0), 24.0) + 0.6 * pow(max(dot(mr, normalize(vec3(0.7, 0.35, 0.6))), 0.0), 40.0);
    totalEmissiveRadiance += diffuseColor.rgb * mb * 0.16 + (diffuseColor.rgb * 0.5 + 0.3) * mf * 0.6; diffuseColor.rgb *= mb * 0.8; }` + BORDE_GLSL(1));
  };
  m.customProgramCacheKey = () => 'pulido'; _mtC.set(color, m); return m;
}
function rimShader(sh) { tono(sh, 'ropa'); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', RIM_GLSL); }
function pielShader(sh) { tono(sh, 'piel'); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + PIEL_GLSL + BORDE_GLSL(0.7)); }
/* Pelo: liso (no facetado), con la franja de brillo del anime —una banda clara donde el mechón mira hacia arriba
   y adelante, que da la vuelta a la cabeza— y un tono más oscuro hacia las puntas de abajo. */
const _hmC = new Map();
function hairMat(color, o = {}, banda = 1) {
  const k = color + '|' + (o.map ? o.map.uuid : '') + (CONTORNO ? 'r' : '') + banda; if (_hmC.has(k)) return _hmC.get(k);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: GRAD_ROPA, ...o }), rim = CONTORNO;
  m.onBeforeCompile = sh => {
    if (rim) tono(sh, 'pelo');
    sh.vertexShader = 'attribute vec2 hu;\nvarying vec2 vHu;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHu = hu;');
    sh.fragmentShader = 'varying vec2 vHu;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', (rim ? RIM_GLSL : '#include <emissivemap_fragment>') + `
  { float hf = fwidth(vHu.x), hk = 1.0 - smoothstep(0.05, 0.11, hf), hq = 1.0 - smoothstep(0.02, 0.046, hf);   // se apagan de lejos y donde se juntan (si no, titilaban)
    float hw1 = sin(vHu.x * 30.0 + sin(vHu.y * 5.0) * 1.2), hw2 = sin(vHu.x * 71.0 + 1.7 + sin(vHu.y * 3.0));
    diffuseColor.rgb *= 1.0 - 0.22 * hk * smoothstep(0.7, 0.97, hw1) - 0.09 * hq * smoothstep(0.8, 0.98, hw2) + 0.12 * hk * smoothstep(0.75, 0.98, -hw1); }
  { vec3 hn = normalize(normal); float hb = dot(hn, normalize(vec3(0.0, 0.78, 0.62)));
    float band = smoothstep(0.80, 0.85, hb) * (1.0 - smoothstep(0.925, 0.965, hb));
    diffuseColor.rgb = diffuseColor.rgb * (1.0 + ${(0.45 * banda).toFixed(2)} * band) + vec3(${(0.08 * banda).toFixed(3)}) * band;
    diffuseColor.rgb *= 0.86 + 0.14 * smoothstep(-0.55, 0.1, hn.y); }`);
  };
  m.customProgramCacheKey = () => 'hair' + (rim ? 'r' : '') + banda;
  _hmC.set(k, m); return m;
}
const _oc = new Map();
function outlineMat(th, perVertex = false, clip = false) {
  const k = th.toFixed(4) + (perVertex ? 'w' : '') + (clip ? 'c' : '') + (CONTORNO ? 'r' : ''); if (_oc.has(k)) return _oc.get(k);
  const m = new THREE.MeshBasicMaterial({ color: CONTORNO ? 0x2e161a : 0x0a0710, side: THREE.BackSide }); m.userData.ol = true;
  m.onBeforeCompile = s => { s.vertexShader = (perVertex ? 'attribute float olw;\n' : '') + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * ' + th.toFixed(5) + (perVertex ? ' * olw' : '') + ';'); if (clip) clipShader(s); };
  m.customProgramCacheKey = () => 'outline' + k; _oc.set(k, m); return m;
}
/* recorte suave de la ropa: el atributo clp (distancia con signo al borde de la prenda) se interpola y se descarta lo negativo → bordes limpios en vez de escalones de triángulos */
function clipShader(s) {
  s.vertexShader = 'attribute float clp;\nvarying float vClp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvClp = clp;');
  s.fragmentShader = 'varying float vClp;\n' + s.fragmentShader.replace('void main() {', 'void main() {\n  if (vClp < 0.0) discard;');
}
const _clipC = new Map();
function clipMat(base) {
  if (base.userData.legArgs) { const [k, a, b, o] = base.userData.legArgs; return legMat(k, a, b, { ...o, clip: true }); }   // legendarios: misma animación con recorte
  if (_clipC.has(base)) return _clipC.get(base);
  const m = base.clone(), prev = base.onBeforeCompile, pk = base.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => { prev.call(m, s, r); clipShader(s); }; m.customProgramCacheKey = () => 'clip|' + pk; _clipC.set(base, m); return m;
}
/* =====================================================================
   LEGENDARIOS: materiales con brillo propio y animación (el brillo pasa el umbral del bloom)
   ===================================================================== */
const LEG_T = { value: 0 };   // reloj compartido por todos los materiales legendarios
const LEG_K = { lava: 0, galaxy: 1, holo: 2, glitter: 3, neon: 4, electric: 5, chrome: 6, fire: 7, crystal: 8, armor: 9 };   // armor = cromo en placas
const LEG_NOISE = /* glsl */`
float lh1(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float lnz(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(lh1(i), lh1(i + vec3(1.0, 0.0, 0.0)), f.x), mix(lh1(i + vec3(0.0, 1.0, 0.0)), lh1(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(lh1(i + vec3(0.0, 0.0, 1.0)), lh1(i + vec3(1.0, 0.0, 1.0)), f.x), mix(lh1(i + vec3(0.0, 1.0, 1.0)), lh1(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
float lfbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * lnz(p); p = p * 2.03 + 0.17; a *= 0.5; } return s; }
float lcell(vec3 p) {   // distancia al borde entre celdas: grietas y facetas
  vec3 i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 g = vec3(float(x), float(y), float(z)), o = vec3(lh1(i + g), lh1(i + g + 17.3), lh1(i + g + 41.7));
    float d = length(g + o - f); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return d2 - d1; }
vec3 lhue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
float lspark(vec3 p) {   // destellos: algunas celdas tienen una chispa que parpadea
  vec3 i = floor(p), f = fract(p) - 0.5; float r = lh1(i), tw = pow(max(0.0, sin(uLT * (1.5 + r * 4.0) + r * 60.0)), 16.0);
  vec3 o = (vec3(lh1(i + 3.1), lh1(i + 5.7), lh1(i + 9.3)) - 0.5) * 0.5;
  return tw * smoothstep(0.22, 0.0, length(f - o)) * step(0.45, r); }
`;
const LEG_GLSL = 'uniform float uLT, uLS, uLK; uniform vec3 uLA, uLB; varying vec3 vLp;\n' + LEG_NOISE + /* glsl */`
void legApply(inout vec3 base, inout vec3 em, vec3 n, vec3 v) {
  vec3 p = vLp * uLS; float fr = 1.0 - abs(dot(n, v));
#ifdef USE_MAP
  float ml = 0.55 + 0.65 * dot(base, vec3(0.333));
#else
  float ml = 1.0;
#endif
  vec3 b = uLA;
#if LK == 0   // lava: roca oscura con grietas incandescentes que laten
  float cd = lcell(p + vec3(0.0, -uLT * 0.12, 0.0)), an = 0.035 + 0.1 * lnz(p * 0.55 + 4.0);
  float cr = 1.0 - smoothstep(0.0, an, cd), nucleo = 1.0 - smoothstep(0.0, an * 0.38, cd);
  float pu = 0.6 + 0.4 * sin(uLT * 2.6 + lfbm(p * 0.6) * 7.0);
  float roca = lfbm(p * 2.5);
  b = uLA * (0.5 + 0.75 * roca) * (0.45 + 0.55 * smoothstep(an, an * 3.2, cd));   // la piedra se oscurece junto a la grieta
  b += uLA * 0.9 * smoothstep(0.62, 0.8, roca) * smoothstep(an * 2.0, an * 4.0, cd);   // aristas claras
  b = mix(b, uLB, cr * 0.6);
  em = mix(uLB, vec3(1.0, 0.93, 0.62), nucleo * 0.85) * cr * (1.5 + 1.5 * nucleo) * pu
     + uLB * 0.3 * smoothstep(0.5, 0.8, lfbm(p * 0.9 + uLT * 0.2)) * (1.0 - cr) + uLB * pow(fr, 3.0) * 0.25;
#elif LK == 1   // galaxia: nebulosa que fluye + estrellas que titilan
  float nb = lfbm(p * 0.9 + vec3(uLT * 0.05, uLT * 0.03, -uLT * 0.04));
  vec3 nc = mix(uLA, uLB, smoothstep(0.3, 0.75, lfbm(p * 0.6 - uLT * 0.03)));
  b = mix(vec3(0.03, 0.015, 0.07), nc, smoothstep(0.35, 0.8, nb));
  em = nc * smoothstep(0.5, 0.85, nb) * 0.9 + vec3(1.0, 0.95, 1.0) * (lspark(p * 7.0) * 3.5 + lspark(p * 13.0 + 7.0) * 2.0) + nc * pow(fr, 3.0) * 0.6;
#elif LK == 2   // holográfico: arcoíris que cambia con el ángulo + barrido de brillo
  float h = fract(dot(p, vec3(0.13, 0.21, 0.07)) + fr * 0.55 + uLT * 0.12);
  vec3 rb = lhue(h);
  b = mix(uLA, rb * 0.85 + 0.15, 0.7);
  float sw = smoothstep(0.93, 1.0, sin(dot(p, vec3(0.3, 0.5, 0.15)) * 2.0 - uLT * 2.4));
  em = rb * (0.25 + 1.6 * pow(fr, 2.0)) + vec3(1.0) * (sw * 1.6 + lspark(p * 9.0) * 2.5);
#elif LK == 3   // brillantina: chispas densas que destellan
  b = uLA * (0.85 + 0.3 * fr);
  em = (uLB * 0.6 + 0.4) * (lspark(vLp * 70.0) * 3.5 + lspark(vLp * 110.0 + 3.3) * 2.5) + uLB * pow(fr, 2.5) * 0.5 + uLA * 0.15;
#elif LK == 4   // neón: líneas que corren
  float s = fract((vLp.y + abs(vLp.x) * 0.6) * uLS - uLT * 0.6);
  float ln = smoothstep(0.12, 0.0, abs(s - 0.5) - 0.06);
  vec3 nc = mix(uLA, uLB, 0.5 + 0.5 * sin(vLp.y * uLS * 0.5 - uLT * 1.5));
  b = mix(uLA * 0.3, nc, ln);
  em = nc * (ln * 2.6 + 0.35 + pow(fr, 2.0) * 0.8);
#elif LK == 5   // eléctrico: venas de rayo que saltan
  float j = floor(uLT * 9.0);
  float ln = 1.0 - smoothstep(0.0, 0.018, abs(lfbm(p * 1.4 + vec3(j * 0.31, j * 0.17, 0.0)) - 0.5));
  float fl = 0.6 + 0.4 * step(0.4, lh1(vec3(j)));
  b = mix(uLA * 0.55, uLB, ln * 0.5);
  em = uLB * (ln * 3.2 * fl + 0.06 + pow(fr, 3.0) * 0.5);
#elif LK == 6 || LK == 9   // cromado / dorado: un entorno falso reflejado (cielo claro arriba, horizonte oscuro, suelo cálido) + barrido de brillo
  vec3 rf = reflect(-v, n);
  float hz = rf.y + 0.3 + 0.12 * sin(dot(p, vec3(0.9, 0.3, 0.6)) * 1.5);   // +0,3: lo que mira de frente a la cámara refleja cielo bajo, no el horizonte oscuro
  vec3 env = hz > 0.0 ? mix(vec3(0.62, 0.7, 0.86), vec3(1.25), smoothstep(0.02, 0.75, hz)) : mix(vec3(0.03, 0.03, 0.05), vec3(0.42, 0.36, 0.32), smoothstep(0.04, 0.8, -hz));
  float esp = pow(max(0.0, dot(rf, normalize(vec3(0.35, 0.8, 0.5)))), 48.0);
  float sw = 1.0 - smoothstep(0.0, 0.025, abs(fract(dot(p, vec3(0.08, 0.12, 0.04)) - uLT * 0.3) - 0.5));   // barrido fino
  b = uLA * 0.25;   // el reflejo va casi todo en el brillo propio: las luces del escenario no lo aplanan
  em = uLA * env * 0.95 + vec3(1.0) * esp * 1.3 + uLB * sw * 1.6 + uLA * pow(fr, 3.0) * 0.45 + vec3(1.0) * lspark(p * 6.0) * 2.0;
#if LK == 9   // armadura: placas con su junta oscura y un filo de luz, y remaches
  float py = vLp.y * 9.0, jn = abs(fract(py) - 0.5), junta = 1.0 - smoothstep(0.0, 0.035, 0.5 - jn);
  float filo = smoothstep(0.38, 0.46, jn) * (1.0 - smoothstep(0.46, 0.5, jn));
  vec2 rc = vec2(fract(atan(vLp.x, vLp.z) * 2.2) - 0.5, fract(py) - 0.2);
  float rem = 1.0 - smoothstep(0.03, 0.05, length(rc * vec2(1.0, 0.55)));
  em = em * (1.0 - 0.8 * junta) + uLB * filo * 0.5 + vec3(0.9) * rem * 0.5; b *= 1.0 - 0.6 * junta;
#endif
#elif LK == 7   // fuego: llamas que suben
  vec3 q = vec3(p.x, p.y - uLT * 1.1, p.z);
  float f = lfbm(q * 1.4) + 0.35 * (lnz(vec3(p.x * 3.2, p.y * 1.3 - uLT * 2.6, p.z * 3.2)) - 0.5);
  float it = smoothstep(0.36, 0.78, f), punta = smoothstep(0.62, 0.9, f);
  b = mix(uLA * 0.32, uLA, it); b = mix(b, uLB, punta * 0.8);
  em = (mix(uLA * 0.75, uLB, punta) * (0.22 + 1.05 * it + 0.7 * punta) + uLB * pow(fr, 2.5) * 0.35) * (0.88 + 0.12 * sin(uLT * 13.0 + p.y * 3.0));
#elif LK == 8   // cristal: facetas con borde de luz y destellos
  float e = 1.0 - smoothstep(0.0, 0.07, lcell(p));
  b = mix(uLA * 0.75, vec3(1.0), 0.1 + 0.4 * fr) * (0.75 + 0.45 * lnz(p * 1.5));
  em = uLA * (0.12 + 0.9 * pow(fr, 2.0)) + uLB * e * (0.5 + 0.4 * sin(uLT * 2.0 + p.y)) + vec3(1.0) * lspark(p * 5.0) * 3.0;
#endif
  base = b * ml;
}
`;
const _legC = new Map();
/* material legendario: efecto (kind), color principal a, color de brillo b; o = { scale, k, clip, map, flat, side, alphaTest, mat } */
function legMat(kind, a, b, o = {}) {
  const key = kind + '|' + a + '|' + b + '|' + JSON.stringify(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v && v.isTexture ? v.uuid : v])));
  if (_legC.has(key)) return _legC.get(key);
  const m = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: GRAD, side: o.side ?? THREE.DoubleSide, flatShading: !!o.flat, map: o.map ?? null, alphaTest: o.alphaTest ?? 0, ...(o.mat || {}) });
  const U = { uLT: LEG_T, uLA: { value: new THREE.Color(a) }, uLB: { value: new THREE.Color(b) }, uLS: { value: o.scale ?? 8 }, uLK: { value: o.k ?? 1 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vLp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp = position;');
    sh.fragmentShader = '#define LK ' + LEG_K[kind] + '\n' + LEG_GLSL + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 lem = vec3(0.0); legApply(diffuseColor.rgb, lem, normalize(normal), normalize(vViewPosition)); totalEmissiveRadiance += lem * uLK; }');
    if (o.clip) clipShader(sh);
  };
  m.customProgramCacheKey = () => 'leg' + kind + (o.clip ? 'c' : '') + (o.map ? 'm' : '') + (o.flat ? 'f' : '') + (o.alphaTest ? 'a' : '');
  m.userData.legArgs = [kind, a, b, o];
  _legC.set(key, m); return m;
}
/* aura legendaria: contorno de luz pegado a la silueta (copia inflada del objeto vista por detrás, como el contorno negro)
   que brilla junto al borde y se apaga hacia fuera; desde los bordes de arriba suben lenguas de fuego */
const _auraC = new Map();
function auraMat(a, b, bolt) {
  const k = a + '|' + b + '|' + !!bolt; if (_auraC.has(k)) return _auraC.get(k);
  const m = new THREE.MeshToonMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const U = { uLT: LEG_T, uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(b) }, uBolt: { value: bolt ? 1 : 0 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'uniform float uLT; varying vec3 vLp;\n' + LEG_NOISE + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vLp = position; vec3 nn = normalize(normal); float up = max(0.0, nn.y);
      float fl = lfbm(vec3(position.x * 16.0, position.y * 10.0 - uLT * 2.4, position.z * 16.0));
      transformed += nn * (0.014 + 0.05 * up * fl * fl) + vec3(0.0, 0.09 * up * fl * fl * fl, 0.0);`);
    sh.fragmentShader = 'uniform float uLT, uBolt; uniform vec3 uA, uB; varying vec3 vLp;\n' + LEG_NOISE + sh.fragmentShader.replace('#include <opaque_fragment>', `
      float dv = abs(dot(normalize(vNormal), normalize(vViewPosition)));
      float fl = lfbm(vec3(vLp.x * 22.0, vLp.y * 14.0 - uLT * 3.2, vLp.z * 22.0));
      float al = smoothstep(0.0, 0.3, dv) * (1.0 - 0.85 * smoothstep(0.45, 0.9, dv)) * (0.6 + 1.6 * smoothstep(0.35, 0.72, fl));
      if (uBolt > 0.5) al *= 0.55 + 0.9 * step(0.6, fract(sin(floor(uLT * 14.0) * 12.9898) * 43758.5));
      gl_FragColor = vec4(mix(uB, uA, smoothstep(0.15, 0.7, dv)) * al * 1.2, 1.0);`);
  };
  m.customProgramCacheKey = () => 'aura';
  _auraC.set(k, m); return m;
}
const geoCache = {};
const G = (key, fn) => geoCache[key] || (geoCache[key] = fn());
/* `LIVIANO`: mientras se arma un rockero de más (salas de 3 a 8), sin contornos ni sombra: cada contorno es otra
   malla con la misma geometría, y un rockero completo son ~170 mallas y ~150 mil triángulos */
let LIVIANO = false;
/* detalles de milímetros (trastes, tornillos, hilos, eslabones): van en su propia capa, y las calidades bajas no la
   dibujan. A un tercio de la resolución no ocupan ni un pixel, pero sus triángulos se pagan igual */
const FINO = 1;
function mesh(parent, geo, mat, { pos, rot, scale, outline = 0.01, shadow = false, receive = false, fino = false } = {}) {
  if (LIVIANO) { outline = 0; shadow = false; }
  if (CONTORNO) outline *= 0.5;   // en los rockeros, la línea fina
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (scale !== undefined) (typeof scale === 'number') ? m.scale.setScalar(scale) : m.scale.set(...scale);
  m.castShadow = shadow; m.receiveShadow = receive; parent.add(m);
  if (outline > 0) { const avg = (Math.abs(m.scale.x) + Math.abs(m.scale.y) + Math.abs(m.scale.z)) / 3; m.add(new THREE.Mesh(geo, outlineMat(outline / avg))); }
  if (fino) m.traverse(o => o.layers.set(FINO));
  return m;
}
/* agrupa piezas pequeñas del mismo material en una sola malla (menos draw calls) */
class Batch {
  constructor() { this.g = new Map(); }
  add(mat, geo, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1], outline = 0) {
    const gg = geo.index ? geo.toNonIndexed() : geo.clone(); gg.clearGroups();
    for (const a of Object.keys(gg.attributes)) if (!['position', 'normal', 'uv'].includes(a)) gg.deleteAttribute(a);
    if (!gg.attributes.uv) gg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(gg.attributes.position.count * 2), 2));
    if (!gg.attributes.normal) gg.computeVertexNormals();
    gg.applyMatrix4(new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V(...scl)));
    const k = mat.uuid + '|' + outline; if (!this.g.has(k)) this.g.set(k, { mat, outline, list: [] }); this.g.get(k).list.push(gg);
  }
  build(parent, shadow = false, fino = false) { for (const { mat, outline, list } of this.g.values()) mesh(parent, mergeGeometries(list), mat, { outline, shadow: typeof shadow === 'function' ? shadow(mat) : shadow, fino: typeof fino === 'function' ? fino(mat) : fino }); }
}

/* ---------- geometrías orgánicas ---------- */
function latheGeo(prof, segs = 16) { return new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0004), y)), segs); }
function limbGeo(len, prof, flat = 0.9, k = 1) {
  const P = [[0.0004, 0], ...prof.map(([t, r]) => [r * k, t * len]), [0.0004, len]];
  const g = latheGeo(P, 14); g.scale(1, 1, flat); return g;
}
function taperTube(pts, r0, r1, segs = 18, radial = 7, flat = 1) {
  const curve = new THREE.CatmullRomCurve3(pts);
  const P = [], T = [];
  for (let i = 0; i <= segs; i++) { const t = i / segs; P.push(curve.getPointAt(t)); T.push(curve.getTangentAt(t).normalize()); }
  // marcos estables (transporte paralelo por proyección), sin los saltos de Frenet en curvas rectas
  const ref = Math.abs(T[0].z) < 0.9 ? V(0, 0, 1) : V(0, 1, 0);
  let N = V().crossVectors(T[0], ref).normalize();
  const pos = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    if (i > 0) { N.addScaledVector(T[i], -N.dot(T[i])); if (N.lengthSq() < 1e-12) N.crossVectors(T[i], ref); N.normalize(); }
    const B = V().crossVectors(T[i], N);
    const r = lerp(r0, r1, t) * (t > 0.85 ? lerp(1, 0.25, (t - 0.85) / 0.15) : 1);
    for (let j = 0; j < radial; j++) { const a = j / radial * Math.PI * 2, cx = Math.cos(a) * r, cy = Math.sin(a) * r * flat; pos.push(P[i].x + N.x * cx + B.x * cy, P[i].y + N.y * cx + B.y * cy, P[i].z + N.z * cx + B.z * cy); }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) { const a = i * radial + j, b = i * radial + (j + 1) % radial, c = a + radial, d = b + radial; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* mechón plano (cinta gruesa de sección hexagonal): el ancho va tangente a la cabeza; punta afilada o cortada en recto */
function ribbonGeo(pts, w0, w1, th, { tip = 'point', segs = 12, ctr = V(0, 0, -0.01), nrm = null, comba = 0 } = {}) {   // `comba`: radio de la cabeza que abraza (0 = plano): plano y ancho, los bordes quedaban en el aire
  const curve = new THREE.CatmullRomCurve3(pts), pos = [], idx = [], SEC = [[1, 0], [0.55, 1], [-0.55, 1], [-1, 0], [-0.55, -1], [0.55, -1]], n = SEC.length, hu = [], HU = [0, 0.33, 0.67, 1, 0.67, 0.33];
  const N = V(), W = V();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, P = curve.getPointAt(t), T = curve.getTangentAt(t).normalize();
    if (nrm) N.copy(nrm); else N.subVectors(P, ctr);
    N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-10) N.set(1, 0, 0).addScaledVector(T, -T.x); N.normalize(); W.crossVectors(T, N);
    let w = lerp(w0, w1, t), h = th * lerp(1, 0.7, t);
    if (tip === 'round' && t > 0.8) { const k = (t - 0.8) / 0.2; w *= Math.sqrt(Math.max(0.02, 1 - k * k)); h *= lerp(1, 0.5, k); }
    if (tip === 'point' && t > 0.62) { const k = (t - 0.62) / 0.38; w *= lerp(1, 0.06, k * k * (3 - 2 * k)); h *= lerp(1, 0.3, k); }
    if (t < 0.08) { const k = t / 0.08; w *= lerp(0.7, 1, k); }
    for (let j = 0; j < n; j++) { const [a, b] = SEC[j], n0 = b * h - (comba ? comba - Math.sqrt(Math.max(0, comba * comba - a * a * w * w)) : 0); pos.push(P.x + W.x * a * w + N.x * n0, P.y + W.y * a * w + N.y * n0, P.z + W.z * a * w + N.z * n0); hu.push(HU[j] * lerp(w0, w1, t) / 0.02, t); }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); }
  // tapas
  const e0 = pos.length / 3; const P0 = curve.getPointAt(0), P1 = curve.getPointAt(1); pos.push(P0.x, P0.y, P0.z, P1.x, P1.y, P1.z); hu.push(0, 0, 0, 1);
  for (let j = 0; j < n; j++) { idx.push(e0, j, (j + 1) % n); const L = segs * n; idx.push(e0 + 1, L + (j + 1) % n, L + j); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('hu', new THREE.Float32BufferAttribute(hu, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* ---------- texturas pintadas ---------- */
const RT = rng(99);
function canvasTex(w, h, draw, { repeat, srgb = true } = {}) {
  const c = nuevoLienzo(w, h); draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t;
}
function speckle(g, w, h, n, cols, rmax = 2, alpha = 0.35) { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(RT() * cols.length)]; g.globalAlpha = 0.1 + RT() * alpha; g.beginPath(); g.arc(RT() * w, RT() * h, 0.5 + RT() * rmax, 0, 7); g.fill(); } g.globalAlpha = 1; }
function woodTex(cols, rows, rep) {
  return canvasTex(512, 512, (g, w, h) => {
    const ph = h / rows;
    for (let i = 0; i < rows; i++) {
      g.fillStyle = cols[i % cols.length]; g.fillRect(0, i * ph, w, ph);
      for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(30,35,8,${0.06 + RT() * 0.14})`; g.lineWidth = 1 + RT() * 2; const y = i * ph + RT() * ph; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.015 + k) * 2.5); g.stroke(); }
      g.fillStyle = 'rgba(15,18,4,.85)'; g.fillRect(0, i * ph, w, 3); const jx = RT() * w; g.fillRect(jx, i * ph, 3, ph);
      g.fillStyle = 'rgba(25,25,15,.9)'; for (const nx of [jx - 9, jx + 12]) for (const ny of [0.28, 0.72]) { g.beginPath(); g.arc(nx, i * ph + ph * ny, 2.4, 0, 7); g.fill(); }
    }
    speckle(g, w, h, 900, ['#20240a', '#e8e6a0'], 2.2, 0.2);
  }, { repeat: rep });
}
function stoneTex(base, cols, rep) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const rows = 6;
    for (let r = 0; r < rows; r++) { let x = -RT() * 30; const rh = h / rows; while (x < w) { const sw = 30 + RT() * 40; g.fillStyle = cols[Math.floor(RT() * cols.length)]; const pad = 3 + RT() * 2; g.beginPath(); g.roundRect(x + pad, r * rh + pad, sw - pad * 2, rh - pad * 2, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + pad + 2, r * rh + pad + 2, sw - pad * 2 - 4, 4); x += sw; } }
    speckle(g, w, h, 1200, ['#000', '#fff'], 1.5, 0.15);
  }, { repeat: rep });
}
const _stripe = {};
const stripeTex = (a, b, n = 8, rep = [1, 3]) => _stripe[a + b + n + rep] || (_stripe[a + b + n + rep] = canvasTex(32, 64, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(0, i * h / n, w, h / n); } }, { repeat: rep }));
const TX = {};
function makeTextures() {
  TX.wood = woodTex(['#93a043', '#a9b350', '#86933a', '#9daa48'], 8, [2, 1]);
  TX.woodDark = woodTex(['#6b5a2e', '#5e4f27', '#77663a'], 4, [1, 1]);
  TX.stone = stoneTex('#2a332c', ['#6f7b6c', '#5d6a5f', '#7d8877', '#55614f'], [1, 1]);
  TX.wall = stoneTex('#262d28', ['#5f6b5c', '#53604f', '#6c7766'], [4, 1]);
  TX.patio = stoneTex('#2c2f27', ['#4b4d3f', '#55574a', '#45473a', '#5c5a4a'], [7, 6]);
  TX.brick = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#2b1712'; g.fillRect(0, 0, w, h); for (let r = 0; r < h / 16; r++) for (let x = (r % 2) * -21; x < w; x += 42) { g.fillStyle = ['#7a3b2a', '#6b3224', '#844430', '#5e2c20'][Math.floor(RT() * 4)]; g.fillRect(x + 2, r * 16 + 2, 38, 12); } speckle(g, w, h, 500, ['#000', '#c97'], 1.2, 0.2); }, { repeat: [10, 1] });
  TX.hedge = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#16301a'; g.fillRect(0, 0, w, h); speckle(g, w, h, 2200, ['#2c5a2a', '#1f4420', '#3b7034', '#0c1f0e'], 5, 0.8); }, { repeat: [10, 1] });
  TX.grass = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#1c3319'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.strokeStyle = ['#2b4a22', '#173015', '#33552a', '#22401c'][i % 4]; g.lineWidth = 1.2; const x = RT() * w, y = RT() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + RT() * 3 - 1.5, y - 4 - RT() * 5); g.stroke(); } }, { repeat: [40, 40] });
  TX.banner = canvasTex(1024, 300, (g, w, h) => {
    g.fillStyle = '#ddd3a8'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, ['#b8ab7c', '#f3ebc8', '#a89a6a'], 1.6, 0.4);
    g.strokeStyle = 'rgba(110,90,50,.12)'; g.lineWidth = 1; for (let x = 0; x < w; x += 5) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 5) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.lineWidth = 5; g.strokeStyle = '#13220e';
    for (let i = 0; i < 12; i++) { const bx = 10 + i * 88 + RT() * 20, bw = 46 + RT() * 40, bh = 60 + RT() * 100, by = 150 - bh; g.fillStyle = i % 3 ? '#62c43a' : '#8be04c'; g.fillRect(bx, by, bw, bh); g.strokeRect(bx, by, bw, bh); g.fillStyle = '#13220e'; for (let wy = by + 10; wy < 140; wy += 20) for (let wx = bx + 8; wx < bx + bw - 10; wx += 16) g.fillRect(wx, wy, 7, 9); }
    const burst = (cx, cy, r, col) => { g.beginPath(); for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, r2 = k % 2 ? r * 0.5 : r; g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); } g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 4; g.strokeStyle = '#111'; g.stroke(); };
    burst(170, 120, 70, '#4db3ff'); burst(830, 110, 64, '#4db3ff'); burst(520, 80, 50, '#ffe14a');
    for (let x = 0; x < w; x += 26) { g.fillStyle = x % 52 ? '#ff9b2a' : '#ffd23a'; g.beginPath(); g.moveTo(x, h); g.quadraticCurveTo(x + 6, h - 40 - RT() * 30, x + 13, h - 70 - RT() * 30); g.quadraticCurveTo(x + 20, h - 30, x + 26, h); g.fill(); g.strokeStyle = '#3a1a05'; g.lineWidth = 2; g.stroke(); }
    g.save(); g.translate(w / 2, 200); g.rotate(-0.04); g.font = '150px Bangers, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 22; g.strokeStyle = '#120a18'; g.strokeText('PATIO BASH', 0, 0); g.fillStyle = '#b04ce0'; g.fillText('PATIO BASH', 0, 0); g.lineWidth = 5; g.strokeStyle = '#f2a8ff'; g.strokeText('PATIO BASH', -3, -4); g.restore();
    g.fillStyle = '#7d34b0'; for (let i = 0; i < 14; i++) { const x = 160 + RT() * 700; g.fillRect(x, 250, 5, 15 + RT() * 30); g.beginPath(); g.arc(x + 2.5, 265 + RT() * 25, 4, 0, 7); g.fill(); }
  });
  TX.drumHead = canvasTex(256, 256, (g) => {
    g.fillStyle = '#efe6c8'; g.fillRect(0, 0, 256, 256);
    const st = (r1, r2, n, col, lw) => { g.beginPath(); for (let k = 0; k <= n * 2; k++) { const a = k / (n * 2) * Math.PI * 2, r = k % 2 ? r2 : r1; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.strokeStyle = col; g.lineWidth = lw; g.stroke(); };
    g.fillStyle = '#ffb04a'; g.beginPath(); g.arc(128, 128, 60, 0, 7); g.fill(); st(118, 50, 16, '#d0201a', 7); st(90, 30, 12, '#ff7a1a', 5); st(46, 16, 10, '#d0201a', 4);
    g.lineWidth = 10; g.strokeStyle = '#222'; g.beginPath(); g.arc(128, 128, 123, 0, 7); g.stroke();
  });
  TX.grill = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#1c1c1f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2c2c30'; for (let i = 0; i < w; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
  TX.lantern = canvasTex(128, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#c41a0c'); gr.addColorStop(0.5, '#ff5a24'); gr.addColorStop(1, '#c41a0c'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffb04a'; g.lineWidth = 3; for (let y = 6; y < h; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeStyle = 'rgba(120,10,0,.6)'; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } });
  TX.bark = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#3e2e1c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.strokeStyle = ['#2a1e11', '#56412a', '#4a3822'][i % 3]; g.lineWidth = 2 + RT() * 4; const x = RT() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10, h * 0.3, x - 10, h * 0.6, x + 4, h); g.stroke(); } }, { repeat: [2, 3] });
  TX.leaf = canvasTex(128, 512, (g, w, h) => { g.lineCap = 'round'; for (let y = 20; y < h - 10; y += 9) { const L = (1 - y / h) * 0.2 + Math.sin(y / h * Math.PI) * 0.8; g.lineWidth = 7; g.strokeStyle = y % 18 ? '#3f7d2e' : '#2f6223'; g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 - 58 * L, y + 34 * L); g.stroke(); g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 + 58 * L, y + 34 * L); g.stroke(); } g.lineWidth = 6; g.strokeStyle = '#5b8a32'; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); });
  TX.flame = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,230,140,.9)'); gr.addColorStop(0.6, 'rgba(255,120,30,.35)'); gr.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  TX.glow = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  TX.smoke = canvasTex(128, 128, (g) => { for (let i = 0; i < 26; i++) { const x = 64 + rr(-26, 26), y = 64 + rr(-26, 26), r = rr(18, 40); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); } });
  TX.moon = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, 'rgba(220,235,220,.25)'); gr.addColorStop(1, 'rgba(220,235,220,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#cfd8c4'; g.beginPath(); g.arc(128, 128, 78, 0, 7); g.fill(); for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(120,135,115,.45)'; g.beginPath(); g.arc(85 + RT() * 90, 85 + RT() * 90, 4 + RT() * 14, 0, 7); g.fill(); } });
  TX.plaid = canvasTex(64, 64, (g) => { g.fillStyle = '#b3242a'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 20, 64, 10); g.fillRect(20, 0, 10, 64); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 48, 64, 4); g.fillRect(48, 0, 4, 64); g.fillStyle = 'rgba(255,220,80,.7)'; g.fillRect(0, 40, 64, 2); g.fillRect(40, 0, 2, 64); }, { repeat: [2, 3] });
  TX.denim = canvasTex(64, 64, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.strokeStyle = 'rgba(0,0,30,.12)'; for (let i = -64; i < 64; i += 3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); } speckle(g, 64, 64, 120, ['#fff', '#99a'], 1, 0.3); }, { repeat: [3, 4] });
  TX.skull = canvasTex(64, 128, (g) => { g.fillStyle = '#d8262b'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#f2f2f2'; g.beginPath(); g.arc(32, 50, 16, 0, 7); g.fill(); g.fillRect(24, 58, 16, 12); g.fillStyle = '#d8262b'; g.beginPath(); g.arc(26, 50, 5, 0, 7); g.arc(38, 50, 5, 0, 7); g.fill(); g.fillRect(27, 64, 3, 6); g.fillRect(34, 64, 3, 6); g.strokeStyle = '#f2f2f2'; g.lineWidth = 5; g.beginPath(); g.moveTo(12, 78); g.lineTo(52, 98); g.moveTo(52, 78); g.lineTo(12, 98); g.stroke(); });
  TX.can = canvasTex(64, 64, (g) => { g.fillStyle = '#e8e2d2'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#c2201a'; g.fillRect(0, 14, 64, 36); g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif'; g.fillText('LATA', 14, 37); });
  TX.rope = canvasTex(64, 16, (g) => { g.fillStyle = '#b8902e'; g.fillRect(0, 0, 64, 16); g.strokeStyle = '#6b4e12'; g.lineWidth = 3; for (let x = -16; x < 80; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 10, 16); g.stroke(); } }, { repeat: [60, 1] });
  TX.chain = canvasTex(64, 64, (g) => { g.strokeStyle = '#8a9590'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 32); g.lineTo(32, 0); g.lineTo(64, 32); g.lineTo(32, 64); g.closePath(); g.stroke(); }, { repeat: [40, 4] });
  TX.house = canvasTex(256, 128, (g) => { g.fillStyle = '#1a2433'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 6; i++) { const x = 16 + i * 40, y = 30 + (i % 2) * 40; g.fillStyle = RT() < 0.55 ? '#ffcf6a' : '#0d131c'; g.fillRect(x, y, 22, 26); g.strokeStyle = '#0a0d12'; g.lineWidth = 3; g.strokeRect(x, y, 22, 26); g.beginPath(); g.moveTo(x + 11, y); g.lineTo(x + 11, y + 26); g.stroke(); } });
  TX.sky = canvasTex(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#02040a'); gr.addColorStop(0.55, '#0a1a26'); gr.addColorStop(1, '#173a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  TX.hairStreak = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const x = RT() * w; g.strokeStyle = RT() < 0.5 ? `rgba(0,0,0,${0.08 + RT() * 0.16})` : `rgba(255,255,255,${0.2 + RT() * 0.3})`; g.lineWidth = 1 + RT() * 2.5; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + RT() * 10 - 5, h * 0.3, x + RT() * 10 - 5, h * 0.7, x + RT() * 8 - 4, h); g.stroke(); } }, { repeat: [1, 1] });
  TX.hairStreak.wrapS = TX.hairStreak.wrapT = THREE.RepeatWrapping;
  TX.skullTee = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#d8262b'; g.fillRect(0, 0, w, h); const cx = 256, cy = 92; g.fillStyle = '#f2f2f2'; g.beginPath(); g.arc(cx, cy, 20, 0, 7); g.fill(); g.fillRect(cx - 10, cy + 8, 20, 14); g.fillStyle = '#d8262b'; g.beginPath(); g.arc(cx - 7, cy, 6, 0, 7); g.arc(cx + 7, cy, 6, 0, 7); g.fill(); g.fillRect(cx - 5, cy + 15, 3, 7); g.fillRect(cx + 2, cy + 15, 3, 7); g.strokeStyle = '#f2f2f2'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 26, cy + 30); g.lineTo(cx + 26, cy + 52); g.moveTo(cx + 26, cy + 30); g.lineTo(cx - 26, cy + 52); g.stroke(); });
  TX.ampLogo = canvasTex(128, 40, (g) => { g.font = '34px Bangers, Impact'; g.fillStyle = '#e8e2c8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THUNDER', 64, 22); });
}
function beamMat(color, strength) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uI: { value: strength } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY=uv.y; vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uI; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float f=pow(abs(dot(normalize(vN),normalize(vV))),1.4); gl_FragColor=vec4(uColor*uI*pow(max(vY,0.0),1.7)*f,1.0); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
}

/* =====================================================================
   ESCENARIO "PATIO BASH" — el festival, en ./escenario.js; aquí, el pie de micrófono (lo usa el cantante)
   ===================================================================== */
const S = { cans: [], lanterns: [], cones: [], lights: {}, amps: [] };
function catenary(a, b, sag, n = 30) { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; const p = a.clone().lerp(b, t); p.y -= sag * 4 * t * (1 - t); pts.push(p); } return pts; }
function orientSeg(obj, a, b) { obj.position.copy(a); const d = V().subVectors(b, a); const L = d.length(); if (L > 1e-6) obj.quaternion.setFromUnitVectors(UP, d.divideScalar(L)); }

let ESC = null;
function buildStage() {
  ESC = creaEscenario({ scene, S, SY, V, toon, mesh, G, canvasTex, TX, R, rr, catenary });
  // pie de micro (en un grupo: el editor lo oculta)
  const micSet = S.micSet = new THREE.Group(); scene.add(micSet);
  const mb = V(0.05, SY, 1.85), mt = V(0.0, SY + 1.8, 1.5);   // a la altura de la boca del cantante de pie
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const leg = new THREE.Group(); micSet.add(leg); mesh(leg, G('mleg', () => new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6).translate(0, 0.15, 0)), toon(0x222222), { outline: 0 }); orientSeg(leg, V(mb.x + Math.cos(a) * 0.25, SY + 0.01, mb.z + Math.sin(a) * 0.25), V(mb.x, SY + 0.12, mb.z)); }
  const pole = new THREE.Group(); micSet.add(pole); mesh(pole, new THREE.CylinderGeometry(0.014, 0.016, mb.distanceTo(mt), 8).translate(0, mb.distanceTo(mt) / 2, 0), toon(0x5a6a8a), { outline: 0.006 }); orientSeg(pole, mb, mt);
  const mic = new THREE.Group(); mic.position.copy(mt); micSet.add(mic); mic.lookAt(V(0, SY + 1.93, 1.2));
  mesh(mic, new THREE.CylinderGeometry(0.022, 0.03, 0.14, 10).rotateX(Math.PI / 2), toon(0x1a1a1a), { pos: [0, 0, 0.04], outline: 0.006 });
  mesh(mic, new THREE.SphereGeometry(0.038, 12, 10), toon(0x9a9aa2), { pos: [0, 0, 0.13], outline: 0.006 });
  mesh(micSet, taperTube([mb.clone().add(V(0, 0.4, 0)), V(0.3, SY + 0.05, 1.9), V(0.9, SY + 0.02, 2.1), V(1.8, SY + 0.02, 2.4)], 0.01, 0.01, 20, 5), toon(0x111111), { outline: 0 });
  S.micGrip = new THREE.Object3D(); scene.add(S.micGrip);
  mic.updateMatrixWorld(true); S.micGrip.position.copy(mic.localToWorld(V(0, 0, 0.035))); S.micGrip.updateMatrixWorld();
  { const eje = V(0, 0, 1).transformDirection(mic.matrixWorld); S.micArriba = UP.clone().addScaledVector(eje, -eje.y).normalize(); S.micFuera = V(-1, 0, 0).addScaledVector(eje, eje.x).normalize(); }

}

/* =====================================================================
   GUITARRAS
   ===================================================================== */
const shapeFrom = (fn) => { const s = new THREE.Shape(); fn(s); return s; };
const starShape = (cx, cy, Ro, Ri, a0 = Math.PI / 2, n = 5) => shapeFrom(s => { for (let k = 0; k < n * 2; k++) { const a = a0 + k * Math.PI / n, r = k % 2 ? Ri : Ro; k ? s.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : s.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } s.closePath(); });
const heartShape = k => shapeFrom(s => { s.moveTo(0, -k); s.bezierCurveTo(-k * 0.2, -k * 0.6, -k * 1.1, -k * 0.3, -k, k * 0.3); s.bezierCurveTo(-k * 0.95, k * 0.85, -k * 0.25, k * 0.95, 0, k * 0.45); s.bezierCurveTo(k * 0.25, k * 0.95, k * 0.95, k * 0.85, k, k * 0.3); s.bezierCurveTo(k * 1.1, -k * 0.3, k * 0.2, -k * 0.6, 0, -k); });
/* cuerpo en corazón (lóbulos hacia el mástil, punta hacia atrás) */
const heartBody = (k, x0) => shapeFrom(s => { for (let i = 0; i <= 72; i++) { const t = i / 72 * Math.PI * 2, xp = 16 * Math.sin(t) ** 3, yp = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t), X = 0.0155 * k * yp + x0, Y = 0.0115 * k * xp; i ? s.lineTo(X, Y) : s.moveTo(X, Y); } });
/* luna creciente: círculo (c1, R1) menos otro círculo (c2, R2) */
function crescentShape(c1x, c1y, R1, c2x, c2y, R2) {
  const dx = c2x - c1x, dy = c2y - c1y, d = Math.hypot(dx, dy), a = (R1 * R1 - R2 * R2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, R1 * R1 - a * a));
  const mx = c1x + a * dx / d, my = c1y + a * dy / d, A = [mx - h * dy / d, my + h * dx / d], B = [mx + h * dy / d, my - h * dx / d];
  return shapeFrom(s => { s.absarc(c1x, c1y, R1, Math.atan2(B[1] - c1y, B[0] - c1x), Math.atan2(A[1] - c1y, A[0] - c1x), true); s.absarc(c2x, c2y, R2, Math.atan2(A[1] - c2y, A[0] - c2x), Math.atan2(B[1] - c2y, B[0] - c2x), false); });
}
const boltShape = h => shapeFrom(s => { [[0.1, 0.5], [-0.25, 0.02], [0.02, 0.02], [-0.12, -0.5], [0.28, 0.08], [0.0, 0.08], [0.18, 0.5]].forEach(([x, y], i) => i ? s.lineTo(x * h, y * h) : s.moveTo(x * h, y * h)); s.closePath(); });
const GTYPES = {
  offset: {
    shape: () => shapeFrom(s => { s.moveTo(-0.25, 0); s.bezierCurveTo(-0.26, 0.13, -0.16, 0.18, -0.05, 0.165); s.bezierCurveTo(0.05, 0.155, 0.12, 0.2, 0.22, 0.15); s.bezierCurveTo(0.2, 0.09, 0.15, 0.05, 0.12, 0.04); s.lineTo(0.12, -0.04); s.bezierCurveTo(0.16, -0.06, 0.2, -0.09, 0.19, -0.12); s.bezierCurveTo(0.1, -0.19, 0.02, -0.17, -0.06, -0.17); s.bezierCurveTo(-0.17, -0.18, -0.26, -0.12, -0.25, 0); }),
    guard: () => shapeFrom(s => { s.moveTo(0.12, 0.035); s.bezierCurveTo(0.06, 0.07, -0.04, 0.06, -0.09, 0.045); s.bezierCurveTo(-0.16, 0.02, -0.22, -0.06, -0.17, -0.12); s.bezierCurveTo(-0.1, -0.16, 0.02, -0.15, 0.09, -0.11); s.bezierCurveTo(0.14, -0.08, 0.13, -0.05, 0.12, -0.035); s.closePath(); }),
    head: () => shapeFrom(s => { s.moveTo(0, -0.03); s.lineTo(0.07, -0.048); s.lineTo(0.2, -0.03); s.lineTo(0.25, 0.035); s.lineTo(0.18, 0.055); s.lineTo(0.05, 0.048); s.lineTo(0, 0.03); s.closePath(); }),
    tuners: [0.05, 0.075, 0.1, 0.125, 0.15, 0.175].map(x => [x, 0.05, 1]),
    pickups: [['single', -0.065], ['single', 0.03]], bridge: -0.13, trem: true, knobs: [[-0.13, -0.1], [-0.075, -0.125], [-0.185, -0.065]], sw: [0.05, 0.11],
    tailBtn: [-0.26, 0], hornBtn: [0.21, 0.145], tip: [0.25, 0.035],
  },
  vee: {
    shape: () => shapeFrom(s => { s.moveTo(0.15, 0.045); s.lineTo(-0.34, 0.215); s.quadraticCurveTo(-0.43, 0.245, -0.44, 0.17); s.lineTo(-0.17, 0.035); s.quadraticCurveTo(-0.15, 0, -0.17, -0.035); s.lineTo(-0.44, -0.17); s.quadraticCurveTo(-0.43, -0.245, -0.34, -0.215); s.lineTo(0.15, -0.045); s.quadraticCurveTo(0.17, 0, 0.15, 0.045); }),
    guard: () => shapeFrom(s => { s.moveTo(0.14, 0.04); s.lineTo(-0.05, 0.085); s.lineTo(-0.15, 0.06); s.lineTo(-0.15, -0.06); s.lineTo(-0.05, -0.085); s.lineTo(0.14, -0.04); s.closePath(); }),
    head: () => shapeFrom(s => { s.moveTo(0, -0.03); s.lineTo(0.17, -0.065); s.lineTo(0.22, 0); s.lineTo(0.17, 0.065); s.lineTo(0, 0.03); s.closePath(); }),
    tuners: [[0.05, -0.04, -1], [0.095, -0.05, -1], [0.14, -0.06, -1], [0.05, 0.04, 1], [0.095, 0.05, 1], [0.14, 0.06, 1]],
    pickups: [['hum', -0.045], ['hum', 0.055]], bridge: -0.1, tail: -0.135, knobs: [[-0.2, -0.115], [-0.27, -0.14], [-0.235, -0.17]], sw: [-0.2, 0.13],
    tailBtn: [-0.42, -0.2], hornBtn: [0.13, 0.055], tip: [0.22, 0],
  },
  sg: {
    shape: () => shapeFrom(s => { s.moveTo(0.1, 0.045); s.bezierCurveTo(0.14, 0.06, 0.2, 0.1, 0.215, 0.16); s.bezierCurveTo(0.16, 0.15, 0.1, 0.13, 0.05, 0.14); s.bezierCurveTo(-0.05, 0.17, -0.2, 0.18, -0.25, 0.1); s.bezierCurveTo(-0.29, 0.05, -0.29, -0.05, -0.25, -0.1); s.bezierCurveTo(-0.2, -0.18, -0.05, -0.17, 0.04, -0.14); s.bezierCurveTo(0.09, -0.13, 0.14, -0.14, 0.185, -0.155); s.bezierCurveTo(0.16, -0.1, 0.13, -0.06, 0.1, -0.045); s.closePath(); }),
    guard: () => shapeFrom(s => { s.moveTo(0.1, -0.04); s.lineTo(0.0, -0.045); s.bezierCurveTo(-0.08, -0.06, -0.12, -0.1, -0.17, -0.13); s.bezierCurveTo(-0.1, -0.15, 0.0, -0.14, 0.06, -0.12); s.bezierCurveTo(0.1, -0.1, 0.11, -0.06, 0.1, -0.04); s.closePath(); }),
    head: () => shapeFrom(s => { s.moveTo(0, -0.03); s.lineTo(0.17, -0.05); s.quadraticCurveTo(0.205, -0.052, 0.2, -0.02); s.quadraticCurveTo(0.185, 0, 0.2, 0.02); s.quadraticCurveTo(0.205, 0.052, 0.17, 0.05); s.lineTo(0, 0.03); s.closePath(); }),
    tuners: [[0.06, -0.04, -1], [0.105, -0.045, -1], [0.15, -0.05, -1], [0.06, 0.04, 1], [0.105, 0.045, 1], [0.15, 0.05, 1]],
    pickups: [['hum', -0.045], ['hum', 0.055]], bridge: -0.1, tail: -0.145, knobs: [[-0.15, -0.085], [-0.205, -0.055], [-0.135, -0.13], [-0.195, -0.105]], sw: [0.13, 0.1],
    tailBtn: [-0.28, 0], hornBtn: [0.21, 0.155], tip: [0.2, 0],
  },
};
GTYPES.explorer = {
  shape: () => shapeFrom(s => { s.moveTo(0.12, 0.045); s.lineTo(0.27, 0.13); s.quadraticCurveTo(0.275, 0.16, 0.245, 0.165); s.lineTo(-0.02, 0.13); s.lineTo(-0.2, 0.155); s.quadraticCurveTo(-0.37, 0.16, -0.38, 0.03); s.lineTo(-0.3, -0.125); s.quadraticCurveTo(-0.27, -0.15, -0.2, -0.14); s.lineTo(-0.08, -0.13); s.lineTo(0.06, -0.068); s.lineTo(0.12, -0.045); s.closePath(); }),
  guard: () => shapeFrom(s => { s.moveTo(0.11, 0.04); s.lineTo(0.2, 0.1); s.lineTo(0.0, 0.1); s.lineTo(-0.16, 0.12); s.lineTo(-0.13, 0.03); s.lineTo(-0.05, -0.05); s.lineTo(0.05, -0.055); s.lineTo(0.11, -0.04); s.closePath(); }),
  head: () => shapeFrom(s => { s.moveTo(0, -0.03); s.lineTo(0.2, -0.062); s.quadraticCurveTo(0.245, -0.07, 0.25, -0.035); s.lineTo(0.2, 0.045); s.lineTo(0, 0.03); s.closePath(); }),
  tuners: [0.045, 0.075, 0.105, 0.135, 0.165, 0.195].map(x => [x, 0.035 + x * 0.05, 1]),
  pickups: [['hum', -0.045], ['hum', 0.055]], bridge: -0.1, tail: -0.145, knobs: [[-0.17, -0.085], [-0.22, -0.06], [-0.27, -0.035]], sw: [0.09, 0.105],
  tailBtn: [-0.375, 0.03], hornBtn: [0.25, 0.15], tip: [0.25, -0.035],
};
GTYPES.heart = {
  shape: () => heartBody(1, 0.035), guard: () => heartBody(0.62, 0.062), head: GTYPES.offset.head, tuners: GTYPES.offset.tuners,
  pickups: [['hum', -0.03], ['hum', 0.055]], bridge: -0.09, tail: -0.125, knobs: [[-0.09, -0.06], [-0.05, -0.095], [0.0, -0.125]], sw: [0.07, 0.125],
  tailBtn: [-0.225, 0], hornBtn: [0.19, 0.12], tip: [0.25, 0.035],
};
GTYPES.star = {
  shape: () => starShape(-0.03, 0, 0.255, 0.13, Math.PI), guard: () => starShape(-0.03, 0, 0.12, 0.07, Math.PI), head: GTYPES.vee.head, tuners: GTYPES.vee.tuners,
  pickups: [['hum', -0.04], ['hum', 0.045]], bridge: -0.095, tail: -0.13, knobs: [[-0.07, -0.13], [-0.085, -0.17]], sw: [-0.075, 0.15],
  tailBtn: [-0.28, 0], hornBtn: [0.16, 0.135], tip: [0.22, 0],
};
/* guitarras legendarias: cuerpo con forma propia + material animado [efecto, color de brillo, escala del patrón] */
GTYPES.hacha = {   // hacha de doble filo
  shape: () => shapeFrom(s => { s.moveTo(0.13, 0.04); s.lineTo(0.0, 0.055); s.lineTo(0.08, 0.2); s.quadraticCurveTo(-0.12, 0.33, -0.32, 0.2); s.lineTo(-0.2, 0.06); s.quadraticCurveTo(-0.24, 0, -0.2, -0.06); s.lineTo(-0.32, -0.2); s.quadraticCurveTo(-0.12, -0.33, 0.08, -0.2); s.lineTo(0.0, -0.055); s.lineTo(0.13, -0.04); s.closePath(); }),
  guard: null, head: GTYPES.explorer.head, tuners: GTYPES.explorer.tuners,
  pickups: [['hum', -0.045], ['hum', 0.055]], bridge: -0.1, tail: -0.135, knobs: [[-0.16, -0.15], [-0.1, -0.17], [-0.22, -0.14]], sw: [-0.1, 0.2],
  tailBtn: [-0.22, 0], hornBtn: [0.07, 0.19], tip: [0.25, -0.035], leg: ['lava', 0xff5a10, 7],
};
GTYPES.rayoG = {   // rayo en zigzag
  shape: () => shapeFrom(s => { [[0.14, 0.045], [0.05, 0.08], [0.2, 0.19], [-0.06, 0.12], [-0.02, 0.15], [-0.3, 0.17], [-0.2, 0.06], [-0.26, 0.0], [-0.16, -0.06], [-0.36, -0.2], [-0.04, -0.11], [-0.08, -0.15], [0.12, -0.12], [0.05, -0.08], [0.14, -0.045]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); }),
  guard: null, head: GTYPES.vee.head, tuners: GTYPES.vee.tuners,
  pickups: [['hum', -0.045], ['hum', 0.055]], bridge: -0.1, tail: -0.135, knobs: [[-0.13, 0.1], [-0.19, 0.125], [-0.1, 0.13]], sw: [0.06, -0.1],
  tailBtn: [-0.26, 0], hornBtn: [0.18, 0.18], tip: [0.22, 0], leg: ['electric', 0x6ad8ff, 7],
};
GTYPES.mariposa = {   // alas de mariposa
  shape: () => shapeFrom(s => {
    s.moveTo(0.13, 0.04); s.bezierCurveTo(0.17, 0.15, 0.1, 0.28, -0.02, 0.265); s.bezierCurveTo(-0.12, 0.25, -0.15, 0.14, -0.1, 0.075);
    s.bezierCurveTo(-0.2, 0.17, -0.34, 0.15, -0.33, 0.07); s.bezierCurveTo(-0.32, 0.03, -0.27, 0.015, -0.255, 0); s.bezierCurveTo(-0.27, -0.015, -0.32, -0.03, -0.33, -0.07);
    s.bezierCurveTo(-0.34, -0.15, -0.2, -0.17, -0.1, -0.075); s.bezierCurveTo(-0.15, -0.14, -0.12, -0.25, -0.02, -0.265); s.bezierCurveTo(0.1, -0.28, 0.17, -0.15, 0.13, -0.04); s.closePath();
  }),
  guard: null, head: GTYPES.offset.head, tuners: GTYPES.offset.tuners,
  pickups: [['hum', -0.045], ['hum', 0.055]], bridge: -0.1, tail: -0.135, knobs: [[-0.24, -0.08], [-0.27, -0.1], [-0.21, -0.11]], sw: [0.02, 0.17],
  tailBtn: [-0.255, 0], hornBtn: [0.0, 0.25], tip: [0.25, 0.035], leg: ['holo', 0xffffff, 6],
};
GTYPES.luna = {   // luna creciente
  shape: () => crescentShape(-0.08, 0, 0.22, -0.32, 0.06, 0.17), guard: null, head: GTYPES.vee.head, tuners: GTYPES.vee.tuners,
  pickups: [['hum', -0.045], ['hum', 0.055]], bridge: -0.1, tail: -0.135, knobs: [[-0.1, -0.15], [-0.04, -0.17], [-0.15, -0.12]], sw: [-0.02, 0.17],
  tailBtn: [-0.25, -0.09], hornBtn: [-0.19, 0.17], tip: [0.22, 0], leg: ['galaxy', 0x2ad8ff, 7],
};
GTYPES.llamaG = {   // cuerpo de llamas con lenguas hacia arriba y abajo
  shape: () => shapeFrom(s => { const P = [[0.06, 0.075], [0.11, 0.19], [0.0, 0.12], [-0.04, 0.24], [-0.11, 0.13], [-0.2, 0.22], [-0.21, 0.1], [-0.3, 0.12], [-0.28, 0.03], [-0.33, -0.03], [-0.28, -0.09], [-0.33, -0.19], [-0.2, -0.13], [-0.17, -0.24], [-0.08, -0.14], [0.02, -0.2], [0.05, -0.08], [0.13, -0.04]];
    s.moveTo(0.13, 0.04); s.splineThru(P.map(([x, y]) => new THREE.Vector2(x, y))); s.closePath(); }),
  guard: null, head: GTYPES.explorer.head, tuners: GTYPES.explorer.tuners,
  pickups: [['hum', -0.045], ['hum', 0.055]], bridge: -0.1, tail: -0.135, knobs: [[-0.2, -0.1], [-0.15, -0.115], [-0.24, -0.06]], sw: [-0.07, 0.1],
  tailBtn: [-0.3, 0], hornBtn: [-0.04, 0.2], tip: [0.25, -0.035], leg: ['fire', 0xffd040, 7],
};
GTYPES.gema = {   // gema tallada: contorno de facetas rectas
  shape: () => shapeFrom(s => { [[0.13, 0.04], [0.05, 0.16], [-0.12, 0.22], [-0.3, 0.1], [-0.35, 0], [-0.3, -0.1], [-0.12, -0.22], [0.05, -0.16], [0.13, -0.04]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); }),
  guard: null, head: GTYPES.vee.head, tuners: GTYPES.vee.tuners,
  pickups: [['hum', -0.045], ['hum', 0.055]], bridge: -0.1, tail: -0.135, knobs: [[-0.2, -0.12], [-0.25, -0.07], [-0.15, -0.15]], sw: [-0.06, 0.13],
  tailBtn: [-0.35, 0], hornBtn: [-0.12, 0.2], tip: [0.22, 0], leg: ['crystal', 0xffffff, 6],
};
/* Synyster (común): el contorno está calcado de la foto del modelo (enderezada, en las unidades del resto: el
   final del diapasón en 0.13 y las cuerdas en y = 0). Sin golpeador, dos humbuckers y Floyd Rose; las rayas
   van en el segundo color (`guard`, ver `RAYAS_Y`) y la pintura es metálica (`metalMat`, `T.metal`). */
const SYN_C = [[.146, -.028], [.210, -.030], [.203, -.035], [.188, -.046], [.173, -.058], [.158, -.071], [.150, -.081], [.147, -.089], [.152, -.100], [.166, -.114], [.185, -.125], [.213, -.133], [.227, -.141], [.228, -.149], [.228, -.157], [.225, -.164], [.216, -.172], [.200, -.182], [.180, -.186], [.155, -.186], [.127, -.180], [.097, -.166], [.069, -.159], [.043, -.156], [.014, -.161], [-.019, -.173], [-.061, -.191], [-.110, -.216], [-.142, -.230], [-.154, -.234], [-.168, -.237], [-.183, -.240], [-.198, -.241], [-.213, -.241], [-.231, -.238], [-.250, -.231], [-.268, -.220], [-.283, -.205], [-.295, -.183], [-.304, -.156], [-.309, -.128], [-.309, -.102], [-.307, -.075], [-.304, -.048], [-.299, -.026], [-.293, -.009], [-.287, .008], [-.281, .024], [-.272, .045], [-.259, .071], [-.240, .099], [-.217, .129], [-.196, .150], [-.178, .164], [-.161, .173], [-.144, .180], [-.125, .183], [-.106, .184], [-.089, .184], [-.075, .181], [-.057, .175], [-.034, .165], [-.010, .153], [.014, .140], [.041, .129], [.071, .122], [.096, .118], [.117, .118], [.141, .120], [.168, .126], [.194, .131], [.219, .138], [.234, .143], [.239, .147], [.265, .157], [.312, .174], [.337, .182], [.340, .181], [.340, .170], [.337, .151], [.326, .131], [.308, .112], [.287, .095], [.264, .081], [.245, .066], [.231, .050], [.218, .038], [.206, .032], [.200, .028], [.146, .028]];
GTYPES.synyster = {
  shape: () => shapeFrom(s => SYN_C.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y))),
  guard: null,
  // clavijero Schecter 3+3: una punta arriba, otra abajo y una muesca entre las dos
  head: () => shapeFrom(s => { [[0, -0.03], [0.15, -0.05], [0.218, -0.064], [0.204, -0.03], [0.19, -0.008], [0.206, 0.012], [0.225, 0.052], [0.16, 0.052], [0.03, 0.034], [0, 0.03]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); }),
  tuners: GTYPES.sg.tuners,
  pickups: [['hum', -0.008], ['hum', 0.08]], bridge: -0.1, trem: true, knobs: [[-0.182, -0.145], [-0.114, -0.121], [-0.048, -0.102]], sw: [-0.21, -0.075],
  tailBtn: [-0.305, -0.02], hornBtn: [0.32, 0.165], tip: [0.225, 0.052], rayas: true, metal: true,
};
/* las rayas, donde están en la foto: paralelas al mástil, en grupos (alto de cada una RAYA_ALTO) */
const RAYAS_Y = [0.175, 0.157, 0.145, 0.105, 0.079, 0.066, 0.037, 0.019, -0.007, -0.033, -0.047, -0.085, -0.12, -0.142, -0.184], RAYA_ALTO = 0.006;
/* alphaMap de las rayas (blanco = raya): una tira vertical que cubre y de RAYAS_Y0 a RAYAS_Y1; las UV de la cara
   del cuerpo son las coordenadas de la forma, así que repeat/offset la ponen en su sitio */
const RAYAS_Y0 = -0.26, RAYAS_Y1 = 0.21;
let _rayasT = null;
function rayasTex() {
  if (_rayasT) return _rayasT;
  const H = RAYAS_Y1 - RAYAS_Y0, t = canvasTex(4, 1024, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff';
    for (const y of RAYAS_Y) g.fillRect(0, (RAYAS_Y1 - y - RAYA_ALTO / 2) / H * h, w, RAYA_ALTO / H * h);
  }, { srgb: false });
  t.repeat.set(1, 1 / H); t.offset.set(0, -RAYAS_Y0 / H);
  return (_rayasT = t);
}
/* pintura metálica (no es legendaria: no brilla para el bloom): al inclinarla cambia de tono hacia `uMB` (como una
   pintura de dos fases), un reflejo sigue a la cámara, una franja de luz recorre el cuerpo despacio y unas pocas
   escamas titilan. Los colores salen del color de la pieza (`metalTonos`), así el negro se ve plateado. */
const _metC = new Map();
function metalTonos(c) {
  const hsl = {}; new THREE.Color(c).getHSL(hsl);
  return [new THREE.Color().setHSL(hsl.h, hsl.s * 0.8, Math.max(0.5, hsl.l)), new THREE.Color().setHSL((hsl.h + 0.14) % 1, Math.max(hsl.s, 0.35) * (hsl.s < 0.05 ? 0.4 : 1), Math.max(0.42, hsl.l))];
}
function metalMat(color, o = {}) {
  const key = color + '|' + JSON.stringify(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v && v.isTexture ? v.uuid : v])));
  if (_metC.has(key)) return _metC.get(key);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: GRAD, ...o }), [ma, mb] = metalTonos(color);
  const U = { uLT: LEG_T, uMA: { value: ma }, uMB: { value: mb } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vMp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMp = position;');
    sh.fragmentShader = 'uniform float uLT; uniform vec3 uMA, uMB; varying vec3 vMp;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 nn = normalize(normal), vv = normalize(vViewPosition);
        float fr = pow(1.0 - abs(dot(nn, vv)), 1.6);
        float sp = pow(max(dot(reflect(-vv, nn), normalize(vec3(0.35, 0.55, 0.75))), 0.0), 10.0);
        float ph = fract(vMp.x * 1.3 + vMp.y * 0.7 - uLT * 0.16);
        float fx = smoothstep(0.0, 0.07, ph) * (1.0 - smoothstep(0.07, 0.2, ph));
        float hs = fract(sin(dot(floor(vMp.xy * 240.0), vec2(12.9898, 78.233))) * 43758.5453);
        float tw = step(0.988, hs) * max(0.0, sin(uLT * 5.0 + hs * 80.0));
        diffuseColor.rgb = mix(diffuseColor.rgb, uMB * 0.55, 0.5 * fr);
        totalEmissiveRadiance += uMA * (0.06 + 0.45 * sp + 0.22 * fx) + uMB * 0.28 * fr + vec3(0.55) * tw; }`);
  };
  m.customProgramCacheKey = () => 'metal' + (o.alphaMap ? 'a' : '');
  _metC.set(key, m); return m;
}
/* el brillo de un legendario sale de su variante (el segundo color: el golpeador de la guitarra, el acento del
   torso, el segundo color del pantalón o las medias) si es lo bastante claro para brillar; si no, el de fábrica.
   Antes era siempre el de fábrica y todas las variantes se veían iguales. */
const vivo = (x, def) => { if (!Number.isInteger(x)) return def; const r = (x >> 16) & 255, g = (x >> 8) & 255, b = x & 255; return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 >= 0.3 ? x : def; };
/* laca de guitarra: un degradé hacia el borde y el reflejo de los focos, que corre por la tapa cuando la guitarra se inclina */
const _lcC = new Map();
function laca(color) {
  if (_lcC.has(color)) return _lcC.get(color);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: GRAD_ROPA });
  m.onBeforeCompile = sh => {
    tono(sh, 'ropa');
    sh.vertexShader = 'varying vec3 vMp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMp = position;');
    sh.fragmentShader = 'varying vec3 vMp;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  diffuseColor.rgb *= mix(1.12, 0.5, smoothstep(0.09, 0.27, length((vMp.xy - vec2(-0.06, 0.0)) * vec2(0.85, 1.25))));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { vec3 mn = normalize(normal), mr = reflect(-normalize(vViewPosition), mn); float d = mr.y * 0.9 - mr.x * 0.55 + vMp.x * 0.9 + vMp.y * 1.5;
    float f = smoothstep(0.1, 0.16, d) * (1.0 - smoothstep(0.24, 0.3, d)) + 0.6 * smoothstep(0.34, 0.37, d) * (1.0 - smoothstep(0.39, 0.42, d));
    float fr = pow(1.0 - clamp(dot(mn, normalize(vViewPosition)), 0.0, 1.0), 3.0);
    totalEmissiveRadiance += (diffuseColor.rgb * 0.45 + 0.045) * f + (diffuseColor.rgb * 0.4 + 0.06) * fr; }` + BORDE_GLSL(1));
  };
  m.customProgramCacheKey = () => 'laca'; _lcC.set(color, m); return m;
}
const GLOW_G = { hacha: [0xff5a10, 0xffd040], rayoG: [0x4ab8ff, 0xffffff], mariposa: [0xff6ad8, 0x9ae8ff], luna: [0x8a5aff, 0x2ad8ff], llamaG: [0xff6a10, 0xffd040], gema: [0x6ad8ff, 0xffffff] };   // [borde, punta] del aura
const fretX = f => 0.9 - 0.9 * (1 - Math.pow(2, -f / 12));
function makeGuitar(c) {
  const T = GTYPES[c.type]; const g = new THREE.Group(); const B = new Batch();
  const metal = pulido(0xd2d5de), dark = toon(0x121212), cream = toon(0xf1e9d2), pearl = toon(0xf6f2e6), rose = toon(0x2b170d), neckM = toon(0xc8935a), knobM = toon(c.knob ?? 0xf6f1df);
  const body = new THREE.ExtrudeGeometry(T.shape(), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.013, bevelSize: 0.012, bevelSegments: 4, curveSegments: 20 }); body.translate(0, 0, -0.025);
  const LG = T.leg, bodyM = LG ? legMat(LG[0], c.body, vivo(c.guard, LG[1]), { scale: LG[2], side: THREE.FrontSide }) : T.metal ? metalMat(c.body) : laca(c.body);
  mesh(g, body, bodyM, { outline: 0.007, shadow: true });
  if (LG) {   // aura legendaria: el mismo contorno de luz que los peinados, pegado a la silueta del cuerpo
    const [ga, gb] = GLOW_G[c.type] ?? [LG[1], 0xffffff], au = new THREE.Mesh(body, auraMat(vivo(c.guard, ga), gb, LG[0] === 'electric'));
    au.renderOrder = 6; au.frustumCulled = false; g.add(au);
  }
  // el aura azul del Star Power (en vivo): la misma luz pegada a la silueta, apagada hasta que se activa
  const spAura = new THREE.Group(); spAura.visible = false; g.add(spAura);
  const spA = new THREE.Mesh(body, auraMat(0x2a8aff, 0xc8f0ff, true)); spA.renderOrder = 6; spA.frustumCulled = false; spA.scale.setScalar(1.12); spAura.add(spA);
  const spG = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.glow, color: new THREE.Color(0x3aa8ff).multiplyScalar(2.2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0.9 })); spG.scale.set(1.4, 1.05, 1); spG.position.set(0.05, 0, 0.05); spAura.add(spG);
  if (T.guard) {   // golpeador de tres capas: la de abajo asoma como una línea en el borde
    const gc = new THREE.Color(c.guard ?? 0xf2f2f2), claro = gc.getHSL({}).l > 0.5, capa = (o, z, col) => B.add(toon(col), new THREE.ExtrudeGeometry(T.guard(), { depth: 0.0012, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0009, bevelOffset: o, bevelSegments: 1, curveSegments: 12 }), [0, 0, z]);
    capa(0.0022, 0.0372, claro ? 0x1a1a1e : 0xece6d8); capa(0, 0.0384, gc.getHex());
    const pg = T.guard().getSpacedPoints(9), cen = pg.reduce((q, p) => q.add(p), new THREE.Vector2()).multiplyScalar(1 / pg.length); for (const p of pg.slice(1)) { const q = p.clone().lerp(cen, 0.007 / Math.max(0.01, p.distanceTo(cen))); if (Math.abs(q.y) > 0.032 || q.x < T.bridge - 0.03) B.add(metal, new THREE.SphereGeometry(0.0021, 6, 3), [q.x, q.y, 0.0402], [0, 0, 0], [1, 1, 0.5]); }
  }
  if (!LG && !T.rayas) B.add(cream, filete(T.shape()));
  if (T.rayas) mesh(g, new THREE.ShapeGeometry(T.shape(), 28), metalMat(c.guard ?? 0xd8dbe2, { alphaMap: rayasTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), { pos: [0, 0, 0.0385], outline: 0 });   // sobre la cara del cuerpo (0.038), bajo las pastillas
  B.add(neckM, new THREE.BoxGeometry(0.8, 0.054, 0.022), [0.5, 0, 0.016]);
  B.add(neckM, new THREE.CylinderGeometry(0.027, 0.027, 0.8, 12, 1, false, Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), [0.5, 0, 0.007], [0, 0, 0], [1, 1, 0.65]);
  B.add(rose, new THREE.BoxGeometry(0.77, 0.057, 0.007), [0.515, 0, 0.0295], [0, 0, 0], [1, 0.97, 1], 0.003);
  const HM = { metal, traste: toon(0x6e717a), negro: dark, crema: cream, perla: pearl, marco: c.guard === 0xf2f2f2 ? cream : dark, carrete: dark, oscuro: dark, perilla: knobM, perillaTapa: metal };
  const marca = LG || T.rayas ? 'rombo' : T.guard && ['offset', 'heart'].includes(c.type) ? 'punto' : 'bloque';
  for (const H of [G('herrajes' + c.type, () => herrajes(T, fretX)), G('mastil' + marca, () => mastil(fretX, marca))]) for (const k in H) B.add(HM[k], H[k], [0, 0, 0], [0, 0, 0], [1, 1, 1], k === 'marco' ? 0.0015 : 0);
  // clavijero
  const hs = new THREE.Group(); hs.position.set(0.9, 0, 0.014); hs.rotation.y = 0.17; g.add(hs);
  const hb = new Batch();
  mesh(hs, new THREE.ExtrudeGeometry(T.head(), { depth: 0.017, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1 }).translate(0, 0, -0.0085), LG && c.head === undefined ? bodyM : T.metal ? metalMat(c.head ?? c.body) : laca(c.head ?? c.body), { outline: 0.006 });
  { const K = G('clavijas' + c.type, () => clavijas(T)); for (const k in K) hb.add(HM[k], K[k], [0, 0, 0], [0, 0, 0], [1, 1, 1], k === 'metal' ? 0.0015 : 0); }
  hb.add(pearl, new THREE.ShapeGeometry(starShape(0.108, 0, 0.0105, 0.0045)), [0, 0, 0.0119]);   // la marca: una estrella de nácar
  hb.build(hs, false, true);
  const tip = new THREE.Object3D(); tip.position.set(T.tip[0], T.tip[1], 0); hs.add(tip);
  B.build(g, m => m === neckM, m => m === HM.traste || m === pearl);   // la sombra la dan el cuerpo y el mástil: la de tornillos y trastes no se ve y se paga
  // cuerdas
  const sp = []; for (let i = 0; i < 6; i++) { const y = CUERDA_Y(i); sp.push(T.bridge, y, 0.0575, 0.9, y * 0.75, 0.037); if (T.tail !== undefined) sp.push(T.tail, y, 0.051, T.bridge, y, 0.0575); }
  hs.updateMatrix(); for (const [i, k] of reparto(T)) { const [x, y] = T.tuners[k], p = V(x, y * 0.7, 0.0215).applyMatrix4(hs.matrix); sp.push(0.9, CUERDA_Y(i) * 0.75, 0.037, p.x, p.y, p.z); }   // de la cejuela a su clavija
  const sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const strings = new THREE.LineSegments(sgeo, new THREE.LineBasicMaterial({ color: LG ? new THREE.Color(LG[1]).multiplyScalar(2.2) : 0x8e9098 })); g.add(strings);   // las legendarias tienen cuerdas que brillan
  const strum = new THREE.Object3D(); strum.position.set(-0.01, 0, 0.09); g.add(strum);
  const fret = new THREE.Object3D(); fret.position.set(fretX(5), -0.045, 0.0); g.add(fret);
  return { g, strum, fret, tip, T, strings, spAura };
}

/* =====================================================================
   PERSONAJES — cuerpo base con esqueleto + piezas personalizables
   ===================================================================== */
const _a = V(), _b = V(), _c = V(), _d = V(), _v2 = V(), _v3 = V(), _vc = V(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
const DOWN = V(0, -1, 0), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion();
/* de la mano en reposo (dedos abajo, palma hacia el muslo, pulgar adelante) al marco usado por las poses (dedos +y, palma +z) */
const _hh = V(), _hv = V(), _hd1 = V(), _hd2 = V(), _hq = new THREE.Quaternion(), _hq2 = new THREE.Quaternion(), _hq3 = new THREE.Quaternion(), _hqY = new THREE.Quaternion(), _hmI = new THREE.Matrix4();
const _q4 = new THREE.Quaternion(), _q5 = new THREE.Quaternion(), _hf = V(), _hp = V(), _hc = V(), _hm = new THREE.Matrix4();
/* marco de mano: dedos hacia f, palma mirando hacia p (espacio del personaje) → cuaternión del hueso de la mano */
const HAND_BT = [1, -1].map(s => new THREE.Matrix4().makeBasis(V(0, -1, 0), V(-s, 0, 0), V(0, 0, -s)).transpose());
function handFrame(f, p, i, out) {
  f.normalize(); p.addScaledVector(f, -p.dot(f)).normalize(); _hc.crossVectors(f, p);
  return out.setFromRotationMatrix(_hm.makeBasis(f, p, _hc).multiply(HAND_BT[i]));
}
/* manos sobre la guitarra (espacio de la guitarra): mano del mástil rodea el mástil desde abajo; la de la púa cae sobre las cuerdas */
/* mano del mástil: la muñeca queda debajo y algo detrás del mástil, la palma mira hacia arriba y atrás (hacia el dorso
   del mástil) y los nudillos asoman justo bajo el borde del diapasón; desde ahí los dedos se arquean y caen con la
   punta sobre las cuerdas (antes la palma apuntaba hacia afuera y los nudillos flotaban 5 cm delante del diapasón) */
const HAND_G = [{ f: V(0.05, 0.55, 0.83), p: V(0, 0.83, -0.55) }, { f: V(0.3, -1, 0.05), p: V(0, 0.1, -1) }];
const FRET_W = V(0, -0.104, -0.016);   // muñeca de la mano del mástil respecto del traste (espacio de la guitarra)
const PALO = 0.75, PALO_L = 0.33;   // la baqueta del baterista: ángulo con los dedos y largo de la mano a la punta
const HAND_C = [1, -1].map(s => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(0, 0, -s, 0, 0, -1, 0, 0, -s, 0, 0, 0, 0, 0, 0, 1)));
function ik2(a, t, l1, l2, pole, outE, outT) {
  _v2.subVectors(t, a); let d = _v2.length(); _v2.divideScalar(d || 1);
  d = clamp(d, Math.abs(l1 - l2) + 0.001, l1 + l2 - 0.002);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d); const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  _v3.subVectors(pole, a); _v3.addScaledVector(_v2, -_v3.dot(_v2)); if (_v3.lengthSq() < 1e-8) _v3.set(0, 0, 1); _v3.normalize();
  outE.copy(a).addScaledVector(_v2, x).addScaledVector(_v3, h); outT.copy(a).addScaledVector(_v2, d);
}
const HAND_POSES = {
  grip: [[1.15, 1.25], [1.2, 1.3], [1.25, 1.3], [1.3, 1.3], [0.5, 0.4]],
  // pisando: los dedos se arquean sobre el diapasón (falange media muy doblada, punta apenas) y el pulgar va por detrás del mástil
  traste: [[0.58, 1.33, 0.4], [0.6, 1.32, 0.4], [0.62, 1.32, 0.4], [0.68, 1.12, 0.4], [2, 0.45, 0.25]],

  // púa entre índice y pulgar; medio, anular y meñique sueltos en abanico (cerrados como un puño se leía como un guante)
  pick: [[1, 1.15, 0.75], [0.42, 0.6, 0.3], [0.52, 0.6, 0.3], [0.62, 0.6, 0.3], [0.13, 1.38, 0.8]],
  // puño: el pulgar cruza por fuera, sobre el índice y el medio
  fist: [[1.45, 1.75], [1.5, 1.75], [1.55, 1.75], [1.6, 1.75], [0.42, 1, 0.95]],
  // la mano abierta y firme, dedos juntos: aplaudir, saludar
  palma: [[0.08, 0.12, 0.05], [0.05, 0.1, 0.05], [0.07, 0.12, 0.05], [0.12, 0.14, 0.05], [0.12, 0.2, 0.15]],
  medio: [[0.6, 0.8, 0.4], [0.65, 0.85, 0.4], [0.7, 0.9, 0.4], [0.8, 0.95, 0.4], [0.12, 0.4, 0.3]],   // a medio cerrar: «ven»
  tapeo: [[0.75, 0.75, 0.4], [0.5, 0.9, 0.5], [0.95, 0.9, 0.5], [1.1, 0.9, 0.5], [0.3, 0.9, 0.5]],
  open: [[0.15, 0.1], [0.1, 0.05], [0.12, 0.08], [0.2, 0.1], [0.1, 0.1]],
  point: [[0.05, 0.0], [1.5, 1.75], [1.55, 1.75], [1.6, 1.75], [0.2, 1.15, 0.95]],
  horns: [[0.05, 0.0], [1.5, 1.75], [1.55, 1.75], [0.05, 0.0], [0.2, 1.15, 0.95]],
};
const POSE0 = { rootX: 0, rootY: 0, rootZ: 0, rootYaw: 0, hipX: 0, hipZ: 0, hipDrop: 0.04, pelvis: 0, bodyYaw: 0, bodyRoll: 0, lean: 0.08, torsoYaw: 0, torsoRoll: 0, headPitch: 0, headYaw: 0, headRoll: 0,
  gx: 0, gy: 0, gz: 0, gpx: 0, gpy: 0, gpz: 0, stance: 0, fwdL: 0, fwdR: 0, liftL: 0, liftR: 0, mouth: 0, brow: 0, lid: 0.36, shake: 0, kneel: 0, ovS: 0, ovF: 0, lookCam: 0, lookOpp: 0, sneer: 0, handS: 'pick', handF: 'grip', tapL: 0, tapR: 0, suelto: 0,
  // piernas: corrimiento de lado y giro del pie de cada una; `rod` = las dos rodillas en el suelo, `sienta` = sobre los talones; `pegado` = los pies giran con el cuerpo
  xL: 0, xR: 0, pitL: 0, pitR: 0, rod: 0, sienta: 0, pegado: 0,
  // manos libres (ver movimientos.js); `ori` = [hacia dónde van los dedos, hacia dónde mira la palma] en el torso; sin él la mano sigue al antebrazo; `rapida` = la mano sigue el gesto sin suavizar; `tapeo` = la de la púa va al mástil; `traste` = dónde pisa
  manoS: null, manoF: null, codoS: null, codoF: null, girS: 0, girF: 0, oriS: null, oriF: null, rapida: 0, tapeo: 0, traste: null, golpetea: 0,
  // la cara: alegre (1 sonrisa, -1 pena), redonda (labios juntos: «oh», «uh»), guino (cierra un ojo), ancha (labios estirados: «i», «e»). mouth, brow, lid y sneer van arriba
  alegre: 0, redonda: 0, guino: 0, ancha: 0 };
/* cuán rápido sigue la cara a lo que se le pide (1/s): la boca casi al tiro, la sonrisa y las cejas de a poco */
const CARA_V = { mouth: 20, brow: 9, lid: 13, sneer: 8, alegre: 7, redonda: 14, guino: 16, ancha: 14 };
/* Inercia: el cuerpo no va clavado a la pose que piden las capas; cada parte la persigue como un resorte, con su
   propio peso: la cadera llega primero, el torso después, la cabeza y el mástil al final y se pasan un poco. Es lo
   que encadena un gesto con otro (sin esto cada movimiento empezaba y terminaba en seco). [rigidez rad/s, amortiguación] */
const RESORTE = { hipX: [22, 0.85], hipZ: [22, 0.85], hipDrop: [26, 0.8], bodyRoll: [19, 0.75], bodyYaw: [15, 0.8], lean: [18, 0.68], torsoYaw: [15, 0.7], torsoRoll: [16, 0.66], headPitch: [16, 0.54], headYaw: [11, 0.75], headRoll: [13, 0.55], gx: [15, 0.7], gy: [15, 0.65], gz: [15, 0.58], gpx: [16, 0.8], gpy: [16, 0.8], gpz: [16, 0.8], stance: [14, 0.9], mouth: [26, 0.9], brow: [16, 0.9], lid: [22, 0.9] };
const RES_K = Object.keys(RESORTE);
/* de pie: la cadera a esta altura deja las rodillas apenas dobladas (con 0 quedaba en sentadilla: la pierna mide 0,97
   y de la cadera al tobillo había 0,83). `LEG_MAX`: lo más que se estira una pierna antes de que la cadera baje sola */
const PARADO = -0.072, LEG_MAX = 0.955;
/* El reloj de la coreografía (`mt`) corre al tempo de la canción: a 220 pulsos por minuto todo iba 1,6 veces más
   rápido (el vaivén, el salto, el giro). `RITMO.r` = segundos de coreografía por segundo real; el vaivén va a
   medio tiempo (`d` = 2) o a un cuarto cuando el pulso pasa de ~165 por minuto, y los movimientos se estiran. */
const RITMO = { r: 1, d: 1, prev: 0 };

const B_HIPS = 0, B_SPINE = 1, B_CHEST = 2, B_NECK = 3, B_HEAD = 4, B_JAW = 5, B_UA = [6, 8], B_FA = [7, 9], B_TH = [10, 12], B_SH = [11, 13], B_FTW = [14, 31], B_HAND = [15, 32], B_MED = [48, 49];   // torsión del antebrazo + mano + 5 dedos × 3 falanges por lado
const L_UP = 0.33, L_FO = 0.31, L_TH = 0.5, L_SH = 0.47;
/* cabeceo: baja acelerando hasta el golpe (en el pulso) y sube suave; ph = fase 0..1 */
const _golA = { q: new THREE.Quaternion(), w: V(), s: V(), p: V() }, _golB = { q: new THREE.Quaternion(), w: V(), s: V(), p: V() };
const nodCurve = (ph, a = 0.6) => ph < a ? 1 - smooth(ph / a) : ((ph - a) / (1 - a)) ** 2;
const wrapA = a => { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; };
const g2 = (x, y, cx, cy, sx, sy) => Math.exp(-((x - cx) ** 2) / (2 * sx * sx) - ((y - cy) ** 2) / (2 * sy * sy));

/* interpolación Catmull-Rom de filas de perfil [y, ...valores] */
function crRows(K, step) {
  const out = [], m = K.length;
  for (let i = 0; i < m - 1; i++) {
    const P0 = K[Math.max(0, i - 1)], P1 = K[i], P2 = K[i + 1], P3 = K[Math.min(m - 1, i + 2)];
    const n = Math.max(1, Math.round(Math.abs(P2[0] - P1[0]) / (typeof step === 'function' ? step(P1[0]) : step)));
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push(P1.map((_, c) => 0.5 * (2 * P1[c] + (-P0[c] + P2[c]) * t + (2 * P0[c] - 5 * P1[c] + 4 * P2[c] - P3[c]) * t2 + (-P0[c] + 3 * P1[c] - 3 * P2[c] + P3[c]) * t3))); }
  }
  out.push(K[m - 1].slice()); return out;
}
/* n muestras entre a y b con densidad variable (más vértices donde importa: cara, boca) */
function warpList(n, a, b, dens) {
  const M = 3000, cdf = [0]; let acc = 0;
  for (let i = 1; i <= M; i++) { acc += dens(a + (b - a) * (i - 0.5) / M); cdf.push(acc); }
  const out = []; let k = 0;
  for (let i = 0; i < n; i++) { const target = acc * i / (n - 1); while (k < M - 1 && cdf[k + 1] < target) k++; const f = (target - cdf[k]) / Math.max(1e-9, cdf[k + 1] - cdf[k]); out.push(a + (b - a) * (k + clamp(f, 0, 1)) / M); }
  return out;
}
/* constructor de mallas con pesos de esqueleto */
class GeoB {
  constructor() { this.P = []; this.UV = []; this.SI = []; this.SW = []; this.C = []; this.I = []; this.M = []; this.n = 0; this.seams = []; }
  vert(x, y, z, u, v, W, meta, col) {
    this.P.push(x, y, z); this.UV.push(u, v);
    W = W.filter(w => w[1] > 1e-4).sort((p, q) => q[1] - p[1]).slice(0, 4); let s = 0; for (const w of W) s += w[1];
    for (let k = 0; k < 4; k++) { this.SI.push(W[k] ? W[k][0] : 0); this.SW.push(W[k] ? W[k][1] / s : 0); }
    if (col) this.C.push(col.r, col.g, col.b);
    this.M.push(meta); return this.n++;
  }
  grid(rows, cols, fn) {
    const base = this.n;
    for (let i = 0; i < rows; i++) for (let j = 0; j <= cols; j++) fn(i, j);
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols; j++) { const a = base + i * (cols + 1) + j, b = a + 1, c = a + cols + 1, d = c + 1; this.I.push(a, b, c, b, d, c); }
    this.seams.push([base, rows, cols]);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.UV, 2));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.SI, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.SW, 4));
    if (this.C.length) g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3));
    if (this.M[0]?.part !== undefined) g.setAttribute('parte', new THREE.Float32BufferAttribute(this.M.map(m => m.part), 1));   // qué parte del cuerpo es (la tela dibuja costuras y pliegues según eso)
    g.setIndex(this.I); g.computeVertexNormals();
    const N = g.attributes.normal;
    for (const [base, rows, cols] of this.seams) for (let i = 0; i < rows; i++) { const a = base + i * (cols + 1), b = a + cols; const x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b); const l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
    return { geo: g, meta: this.M };
  }
}
/* "cáscara": copia una región de la malla base, inflada hacia fuera. Así se hacen ropa, pelo y barbas
   que se deforman exactamente igual que el cuerpo. any=true conserva triángulos con algún vértice válido */
function shellGeo(src, pred, inflate = 0.005, any = false, clip = null) {
  const g = src.geo, P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, C = g.attributes.color, OW = g.attributes.olw, I = g.index.array;
  const ok = new Uint8Array(P.count); for (let i = 0; i < P.count; i++) ok[i] = pred(src.meta[i]) ? 1 : 0;
  const map = new Int32Array(P.count).fill(-1); const inf = typeof inflate === 'function' ? inflate : () => inflate;
  const pos = [], nor = [], uv = [], si = [], sw = [], col = [], ow = [], cl = [], idx = [], meta = []; let n = 0;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2];
    if (any ? !(ok[a] || ok[b] || ok[c]) : !(ok[a] && ok[b] && ok[c])) continue;
    for (const v of [a, b, c]) {
      if (map[v] < 0) {
        map[v] = n++; const k = inf(src.meta[v]);
        pos.push(P.getX(v) + N.getX(v) * k, P.getY(v) + N.getY(v) * k, P.getZ(v) + N.getZ(v) * k); nor.push(N.getX(v), N.getY(v), N.getZ(v));
        uv.push(UV.getX(v), UV.getY(v)); si.push(SI.getX(v), SI.getY(v), SI.getZ(v), SI.getW(v)); sw.push(SW.getX(v), SW.getY(v), SW.getZ(v), SW.getW(v));
        if (C) col.push(C.getX(v), C.getY(v), C.getZ(v)); if (OW) ow.push(OW.getX(v)); if (clip) cl.push(clip(src.meta[v])); meta.push(src.meta[v]);
      }
      idx.push(map[v]);
    }
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  o.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); o.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); o.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  if (C) o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  if (g.attributes.parte) o.setAttribute('parte', new THREE.Float32BufferAttribute(meta.flatMap(m => [m.part, m.cose || 0]), 2));   // y qué tan cerca está de la costura del hombro
  if (OW) o.setAttribute('olw', new THREE.Float32BufferAttribute(ow, 1));
  if (clip) o.setAttribute('clp', new THREE.Float32BufferAttribute(cl, 1));
  o.setIndex(idx); return { geo: o, meta };
}

/* ---------- cuerpo base (una sola malla continua: torso + brazos + piernas) ---------- */
function torsoW(y, x, nkL = 0) {   // el hombro lo reparte después coseHombros
  const h = 1 - smooth(clamp((y + 0.02) / 0.12, 0, 1)), c = smooth(clamp((y - 0.24) / 0.14, 0, 1));
  const nk = smooth(clamp((y - 0.575) / 0.05, 0, 1)) * (1 - smooth(clamp((Math.abs(x) - 0.06) / 0.07, 0, 1))), hd = smooth(clamp((y - 0.66 - nkL) / 0.05, 0, 1));
  let W = [[B_HIPS, h], [B_SPINE, (1 - h) * (1 - c)], [B_CHEST, c * (1 - nk)], [B_NECK, nk * (1 - hd)], [B_HEAD, nk * hd]];
  if (y < 0.01) { const c2 = pesoCadera(x, y + 0.08); W = W.map(([i, w]) => [i, w * c2.cadera]); W.push([B_TH[0], c2.muslo[0]], [B_TH[1], c2.muslo[1]]); }   // la misma cuenta que las piernas: van juntas en la junta
  return W;
}
/* busto femenino: una sola curva que baja larga desde la clavícula y se cierra corta abajo (de perfil, una gota y no
   media pelota), con el punto más lleno un poco por debajo del medio y hacia afuera. `suma` une los dos lados sin
   una raya al centro. */
const BUST = { x: 0.064, y: 0.424, ro: 0.082, ri: 0.07, ru: 0.13, rl: 0.062, h: 0.061 };
function bustZ(x, y) {
  const lado = s => {
    const dx = x - s * BUST.x, dy = y - BUST.y, u = dx / (dx * s > 0 ? BUST.ro : BUST.ri), v = dy / (dy > 0 ? BUST.ru : BUST.rl), d = u * u + v * v;
    if (d >= 1) return 0;
    const q = 1 - d; return dy > 0 ? q * q * (1 + 0.9 * d) : lerp(q * q * (1 + 0.9 * d), Math.pow(q, 0.8), smooth(clamp(-v * 1.5, 0, 1)) * 0.75);
  };
  const a = lado(-1), b = lado(1); return Math.pow(a ** 3 + b ** 3, 1 / 3);
}
// sombra pintada del busto (en reposo, espacio del cuerpo): pliegue bajo cada pecho y, en la piel, el escote
const BUST_GLSL = `varying vec3 vRest; uniform float uSp, uBust;
float bustSh(float cl) {
  if (vRest.z < 0.0 || uBust <= 0.0) return 0.0;
  float x = vRest.x, y = vRest.y - uSp, sh = 0.0;
  for (int i = 0; i < 2; i++) {
    float s = i == 0 ? -1.0 : 1.0, dx = x - s * ${BUST.x}, dy = y - ${BUST.y};
    float d = length(vec2(dx / (dx * s > 0.0 ? ${BUST.ro} : ${BUST.ri}), dy / (dy > 0.0 ? ${BUST.ru} : ${BUST.rl})));
    sh = max(sh, smoothstep(0.78, 0.97, d) * (1.0 - smoothstep(1.0, 1.24, d)) * (1.0 - smoothstep(-0.035, 0.0, dy)) * (1.0 - smoothstep(0.05, 0.1, dx * s)));   // el pliegue se apaga hacia el costado: expuesto parecía una mancha
  }
  float x1 = x / 0.009, x2 = x / 0.026, c = (0.3 * exp(-x1 * x1) + 0.24 * exp(-x2 * x2)) * smoothstep(0.37, 0.41, y) * (1.0 - smoothstep(0.505, 0.545, y));
  sh *= mix(1.0, smoothstep(0.052, 0.066, vRest.z), smoothstep(0.065, 0.085, abs(x)));   // el brazo en reposo cae dentro de la elipse: sin esto le salía una mancha
  return clamp(max(sh * 0.6, cl * c), 0.0, 1.0) * uBust;
}
`;
/* la luz del torso se calcula sobre un pecho liso (`vPla`: la normal del torso como cilindro, ya con la pose): con el
   sombreado en dos tonos, un foco de lado o el rayo del Star Power dejaban una mancha redonda en cada pecho */
function bustShade(sh, U, cl, col) {
  Object.assign(sh.uniforms, U);
  sh.vertexShader = 'varying vec3 vRest, vPla;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vRest = position; vPla = vec3(position.x * 0.8, 0.0, max(position.z, 0.0) + 0.05);
#ifdef USE_SKINNING
  vPla = (skinMatrix * vec4(vPla, 0.0)).xyz;
#endif
vPla = normalMatrix * vPla;`);
  sh.fragmentShader = 'varying vec3 vPla;\n' + BUST_GLSL + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  diffuseColor.rgb *= mix(vec3(1.0), vec3(${col.join(', ')}), bustSh(${cl.toFixed(1)}));`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { float pk = smoothstep(0.3, 0.37, vRest.y - uSp) * (1.0 - smoothstep(0.52, 0.58, vRest.y - uSp)) * smoothstep(0.0, 0.03, vRest.z) * (1.0 - smoothstep(0.13, 0.17, abs(vRest.x))) * clamp(uBust, 0.0, 1.0);
    normal = normalize(mix(normal, normalize(vPla), 0.45 * pk)); }`);
}
const _bsC = new Map();
function bustMat(base, sp, bust) {   // ropa: copia del material con el pliegue bajo el busto
  const k = base.uuid + sp + '|' + bust; if (_bsC.has(k)) return _bsC.get(k);
  const m = base.clone(), prev = base.onBeforeCompile, U = { uSp: { value: sp }, uBust: { value: bust } };
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); bustShade(sh, U, 0, [0.9, 0.88, 0.92]); };
  const pk = base.customProgramCacheKey(); m.customProgramCacheKey = () => pk + '|bust';
  _bsC.set(k, m); return m;
}
/* cómo cae una prenda sobre el busto: la tela va de un lado al otro sin meterse al medio y abajo baja derecho en vez de
   pegarse al pliegue. `k` = 1 suelta (polera, chaqueta), 0,4–0,5 elástica (musculosa, top) */
function caeTela(sg, src, ySp, k) {
  const P = sg.geo.attributes.position, N = sg.geo.attributes.normal, mov = new Float32Array(P.count), B = BUST, yb = B.y - 0.012;
  for (let v = 0; v < P.count; v++) {
    const m = sg.meta[v]; if (m.part !== 0 || m.cose) continue;   // junto al hombro manda la costura: movida, la tela se daba vuelta con el brazo en alto
    const x = P.getX(v), y = P.getY(v) - ySp, z = P.getZ(v), ax = Math.abs(x); if (z < 0.02 || y < 0.2 || y > 0.55 || ax > 0.15) continue;
    const inf = z - src.frenteZ(Math.min(ax, m.w * 0.96), y);
    const puente = yy => src.frenteZ(Math.min(Math.max(ax, B.x), m.w * 0.96), yy) - (ax < B.x ? 0.01 * (1 - (ax / B.x) ** 2) * (2 - k) : 0);   // de un lado al otro, apenas hundida al medio
    let zt = Math.max(z, puente(y) + inf);
    if (y < yb) { const q = clamp((y - 0.2) / (yb - 0.2), 0, 1), lat = 1 - smooth(clamp((ax - B.x) / 0.07, 0, 1)); zt = Math.max(zt, lerp(z, lerp(src.frenteZ(Math.min(ax, m.w * 0.96), 0.2), puente(yb), q ** 1.4) + inf, lat * k)); }   // y abajo cuelga
    const d = (zt - z) * (0.4 + 0.6 * k); if (d > 1e-5) { P.setZ(v, z + d); mov[v] = 1; }
  }
  const O = sg.geo.attributes.olw; if (O) for (let v = 0; v < P.count; v++) { const y = P.getY(v) - ySp; if (sg.meta[v].part === 0 && P.getZ(v) > 0.02 && y > 0.28 && y < 0.5) O.setX(v, O.getX(v) * lerp(-0.4, 1, smooth(clamp((Math.abs(P.getX(v)) - 0.05) / 0.05, 0, 1)))); }   // en el pliegue del medio la línea asomaba como una mancha
  const V0 = N.array.slice(); sg.geo.computeVertexNormals();
  for (let v = 0; v < P.count; v++) { const y = P.getY(v) - ySp, dentro = sg.meta[v].part === 0 && !sg.meta[v].cose && P.getZ(v) > 0.02 && Math.abs(P.getX(v)) < 0.14 && y > 0.17 && y < 0.54; if (!dentro) N.setXYZ(v, V0[v * 3], V0[v * 3 + 1], V0[v * 3 + 2]); }
  return sg;
}
const _telC = new Map();
function telaMat(base, tipo, ySp, c2 = 0xffffff, clip = false, tablas = 0) {   // la prenda con su tela (tela.js), encadenada a lo que ya traiga el material
  const k = base.uuid + tipo + ySp + c2 + '|' + tablas; if (_telC.has(k)) return _telC.get(k);
  const m = base.clone(), prev = base.onBeforeCompile, U = telaU(tipo, new THREE.Color(c2), ySp, tablas), pk = base.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); telaShader(sh, U, clip); }; m.customProgramCacheKey = () => 'tela' + (clip ? 'c|' : '|') + pk;
  _telC.set(k, m); return m;
}
function buildBodySrc(fem, b, hipRest) {
  const GB = new GeoB(), ySp = hipRest + 0.06, { sw, chest, waist, hip } = b, bust = b.bust ?? 1, nkL = b.neck ?? 0;
  const K = fem ? [
    [-0.175, 0.02, 1, 1, 0], [-0.16, hip * 0.62, 0.8, 0.8, 0], [-0.12, hip * 1.0, 0.6, 0.72, 0], [-0.06, hip * 1.14, 0.58, 0.74, 0], [0.02, hip * 1.04, 0.6, 0.66, 0],
    [0.1, waist * 1.07, 0.7, 0.56, 0.01], [0.17, waist, 0.74, 0.55, 0.016], [0.25, waist * 1.08, 0.74, 0.62, 0.01], [0.33, chest * 0.93, 0.67, 0.68, 0.001], [0.4, chest * 0.98, 0.6, 0.67, -0.005],   // de perfil: la espalda entra en la cintura y sale en los omóplatos
    // hombro → trapecio → cuello: una sola pendiente diagonal (el ancho baja parejo con la altura y el trapecio trepa al cuello);
    // con un hombro plano a y≈0.584 y el cuello recto encima, de frente se veía un escalón donde termina el pelo.
    [0.46, chest, 0.58, 0.58, -0.003], [0.51, sw * 0.85, 0.5, 0.52, 0], [0.544, sw * 0.87, 0.47, 0.56, -0.002], [0.571, sw * 0.85, 0.45, 0.54, -0.003], [0.587, sw * 0.79, 0.44, 0.54, -0.004], [0.599, sw * 0.68, 0.46, 0.52, -0.005],
    [0.609, sw * 0.57, 0.53, 0.6, -0.006], [0.618, sw * 0.45, 0.64, 0.72, -0.007], [0.625, 0.064, 0.76, 0.86, -0.008], [0.633, 0.049, 0.88, 0.98, -0.0095], [0.644, 0.0385, 0.95, 1, -0.0105], [0.662 + nkL / 2, 0.0345, 0.95, 1, -0.0105], [0.69 + nkL, 0.034, 0.95, 1.05, -0.0085], [0.72 + nkL, 0.0365, 0.95, 1.05, -0.006], [0.76 + nkL, 0.037, 1, 1, -0.003], [0.785 + nkL, 0.03, 1, 1, -0.002], [0.795 + nkL, 0.002, 1, 1, -0.002]]
    : [
    [-0.175, 0.02, 1, 1, 0], [-0.16, hip * 0.6, 0.8, 0.8, 0], [-0.12, hip * 0.96, 0.62, 0.68, 0], [-0.06, hip * 1.08, 0.6, 0.7, 0], [0.02, hip * 1.03, 0.6, 0.64, 0],
    [0.1, waist * 1.02, 0.7, 0.58, 0.004], [0.18, waist, 0.74, 0.58, 0.006], [0.27, waist * 1.14, 0.7, 0.6, 0.004], [0.35, chest * 0.95, 0.65, 0.62, 0.002], [0.42, chest, 0.62, 0.63, 0.002],
    [0.47, sw * 0.9, 0.58, 0.6, 0.001], [0.512, sw * 0.95, 0.5, 0.52, 0], [0.54, sw * 0.93, 0.44, 0.49, -0.003], [0.558, sw * 0.82, 0.43, 0.5, -0.005], [0.573, sw * 0.65, 0.47, 0.55, -0.007], [0.586, sw * 0.47, 0.56, 0.64, -0.008],
    [0.597, sw * 0.33, 0.74, 0.82, -0.008], [0.608, 0.058, 0.93, 0.98, -0.008], [0.628 + nkL / 2, 0.051, 0.95, 1, -0.009], [0.657 + nkL / 2, 0.05, 0.95, 1, -0.01], [0.7 + nkL, 0.051, 0.95, 1.05, -0.012], [0.74 + nkL, 0.054, 0.92, 1.05, -0.014], [0.765 + nkL, 0.035, 1, 1, -0.015], [0.775 + nkL, 0.002, 1, 1, -0.015]];
  const rows = crRows(K, fem ? (y => y > 0.48 ? 0.0055 : 0.011) : (y => y > 0.42 ? 0.0075 : 0.014)).map(r => { r[1] = Math.max(r[1], 0.0005); return r; });
  const pw0 = 2 / 2.3;
  const pwY = y => fem ? lerp(pw0, 1.0, smooth(clamp((y - 0.47) / 0.05, 0, 1)) * (1 - smooth(clamp((y - 0.585) / 0.02, 0, 1)))) : pw0;   // mujer: la sección del hombro más redonda (con 0.87 quedaba una arista cuadrada que sobresalía del brazo)
  const feat = (x, y, ca) => {
    let z = 0;
    if (ca > 0 && fem) z += BUST.h * bust * bustZ(x, y);
    else if (ca > 0) for (const s of [-1, 1]) z += 0.024 * Math.exp(-((x - s * 0.074) ** 2) / 0.0042 - ((y - 0.435) ** 2) / (y > 0.435 ? 0.0045 : 0.0017)) - 0.006 * Math.exp(-(x * x) / 0.0004 - ((y - 0.43) ** 2) / 0.004);
    else {
      for (const s of [-1, 1]) z -= (fem ? 0.034 : 0.024) * Math.exp(-((x - s * 0.074) ** 2) / 0.0048 - ((y + 0.068) ** 2) / (y > -0.068 ? 0.0065 : 0.003)) + 0.007 * Math.exp(-((x - s * sw * 0.48) ** 2) / 0.0022 - ((y - 0.43) ** 2) / 0.006);   // glúteos y omóplatos
      z += (fem ? 0.009 : 0.011) * Math.exp(-(x * x) / 0.00035) * smooth(clamp((y - 0.02) / 0.1, 0, 1)) * (1 - smooth(clamp((y - 0.46) / 0.08, 0, 1)));   // el surco de la columna
    }
    if (ca > 0 && y < 0.36 && y > -0.02) {   // vientre: la línea del medio, el borde de las costillas y el ombligo
      const k = smooth(clamp((y + 0.02) / 0.06, 0, 1)) * (1 - smooth(clamp((y - 0.3) / 0.06, 0, 1)));
      z -= k * ((fem ? 0.0022 : 0.0035) * Math.exp(-(x * x) / 0.00016) + (fem ? 0.002 : 0.0035) * Math.exp(-((Math.abs(x) - 0.066 - 0.1 * (0.2 - y)) ** 2) / 0.00025));
      if (!fem) for (const yy of [0.17, 0.235, 0.295]) z -= 0.0022 * k * Math.exp(-((y - yy) ** 2) / 0.00008) * (1 - smooth(clamp((Math.abs(x) - 0.045) / 0.03, 0, 1)));
      z -= 0.007 * Math.exp(-(x * x) / 0.00006 - ((y - 0.115) ** 2) / 0.00009);
    }
    if (ca > 0) {   // clavículas (una cresta suave del esternón al hombro) y el hueco entre las dos
      const ax = Math.abs(x), yc = (fem ? 0.586 : 0.546) + (fem ? 0.012 : 0.016) * ax / 0.18, k = smooth(clamp((ax - 0.018) / 0.02, 0, 1)) * (1 - smooth(clamp((ax - sw * 0.62) / 0.05, 0, 1)));
      z += (fem ? 0.015 : 0.016) * k * Math.exp(-((y - yc) ** 2) / (2 * 0.0055 ** 2)) - 0.005 * Math.exp(-(x * x) / 0.0003 - ((y - yc - 0.004) ** 2) / 0.00012);
      const c = clamp((y - yc) / 0.095, 0, 1), en = smooth(clamp((y - yc + 0.004) / 0.02, 0, 1)) * (1 - smooth(clamp((y - yc - 0.085) / 0.03, 0, 1)));   // el cuello: los dos músculos que bajan de la oreja al esternón, y la nuez
      z += en * ((fem ? 0.0026 : 0.0048) * Math.exp(-((ax - lerp(0.011, fem ? 0.031 : 0.044, c)) ** 2) / 0.00005) + (fem ? 0 : 0.0052 * Math.exp(-(x * x) / 0.00009 - ((y - 0.655 - nkL / 2) ** 2) / 0.00016)));
    }
    return z;
  };
  const NT = fem ? 80 : 64;
  GB.grid(rows.length, NT, (i, j) => {
    const [y, w, kf, kb, zo] = rows[i]; const a = Math.PI + j / NT * Math.PI * 2, sa = Math.sin(a), ca = Math.cos(a);
    const pw = pwY(y), x = w * Math.sign(sa) * Math.pow(Math.abs(sa), pw);
    const z = w * (ca > 0 ? kf : kb) * Math.sign(ca) * Math.pow(Math.abs(ca), pw) + feat(x, y, ca) * Math.min(1, w / 0.08) + zo;
    GB.vert(x, ySp + y, z, j / NT, (y + 0.2) / 0.95, torsoW(y, x, nkL), { part: 0, s: y, a: wrapA(a), x, w });
  });
  const torsoAt = y => { let i = 0; while (i < rows.length - 2 && rows[i + 1][0] < y) i++; const A = rows[i], B2 = rows[i + 1], t = clamp((y - A[0]) / (B2[0] - A[0] || 1), 0, 1); return A.map((v, k) => lerp(v, B2[k], t)); };
  const frontZ = y => { const [, w, kf, , zo] = torsoAt(y); return w * kf + feat(0, y, 1) + zo; };
  const backZ = y => { const [, w, , kb, zo] = torsoAt(y); return w * kb - feat(0, y, -1) - zo; };
  // brazos: el tubo sigue sin cortes por la muñeca hasta la palma (que se aplana); los dedos son tubos con 3 falanges
  const cH = fem ? 0.024 : 0.05, armK = [[cH, fem ? 0.006 : 0.003], [cH * 0.9, fem ? 0.018 : 0.03], [cH * 0.7, fem ? 0.026 : 0.047], [cH * 0.4, fem ? 0.033 : 0.055], [0, fem ? 0.038 : 0.059], /* mujer: cúpula más cónica, sigue la pendiente del trapecio (redonda salía como un lóbulo aparte con muesca) */ [-0.06, fem ? 0.042 : 0.06], [-0.12, fem ? 0.042 : 0.056], [-0.2, fem ? 0.039 : 0.05], [-0.27, fem ? 0.0345 : 0.0435], [-0.31, fem ? 0.0325 : 0.0405], [-0.35, fem ? 0.0352 : 0.0435], [-0.41, fem ? 0.0392 : 0.05], [-0.48, fem ? 0.0355 : 0.0455], [-0.56, fem ? 0.029 : 0.037], [-0.615, fem ? 0.0275 : 0.0315], [-0.645, fem ? 0.0275 : 0.03], [-0.675, fem ? 0.0335 : 0.035], [-0.71, fem ? 0.0355 : 0.037], [-0.733, fem ? 0.0345 : 0.036], [-0.746, 0.03], [-0.754, 0.018], [-0.758, 0.003]];
  const aRows = crRows(armK.slice().reverse(), 0.01), ak = b.arm ?? 1, fk = fem ? 0.88 : 0.93;
  const hs = fk, hand = [], NB = 30;
  // deltoides (afuera), bíceps (adelante), tríceps (atrás), la masa del antebrazo (afuera, bajo el codo) y la punta del codo
  const radBrazo = (side, s, r0, sa, ca) => {
    const af = Math.max(0, side * sa), mus = (fem ? 0.45 : 1) * (0.05 * gauss(s, -0.06, 0.05) * af + 0.12 * gauss(s, -0.19, 0.05) * Math.max(0, ca) + 0.09 * gauss(s, -0.14, 0.055) * Math.max(0, -ca) + 0.1 * gauss(s, -0.4, 0.05) * af) + 0.09 * gauss(s, -0.335, 0.016) * Math.max(0, -ca) ** 3;
    return Math.max(0.0005, r0 * fk * (1 + mus + (ak - 1) * (gauss(s, -0.1, 0.09) + 0.7 * gauss(s, -0.43, 0.06))));
  };
  for (let i = 0; i < 2; i++) {
    const side = i === 0 ? 1 : -1, Sx = side * sw * (b.shX ?? 0.95), Sy = ySp + 0.5 + (b.shY ?? 0);
    const mano = creaMano(side, hs, fem);
    GB.grid(aRows.length, NB, (r, j) => {
      const [s0, r0] = aRows[r]; const s = s0 < -0.62 ? -0.62 + (s0 + 0.62) * hs : s0;
      const a = Math.PI + j / NB * Math.PI * 2, sa = Math.sin(a), ca = Math.cos(a);
      const rad = radBrazo(side, s, r0, sa, ca);
      // la palma la da mano.js: el tubo llega redondo a la muñeca y ahí toma su forma
      const k = smooth(clamp((-0.6 - s0) / 0.05, 0, 1)), fx = 1 - 0.12 * gauss(s0, -0.635, 0.016), cz = clamp((s0 + 0.758) / 0.012, 0.02, 1), nud = 0.003 * gauss(s0, -0.612, 0.008) * gauss(ca * rad / fk, -0.02, 0.009) * Math.max(0, side * sa);   // el hueso de la muñeca
      const [mx, mz] = k > 0 ? mano.borde(s + L_UP + L_FO, side * sa, ca) : [0, 0];
      const x = Sx + side * 0.004 * gauss(s, -0.01, 0.05) + lerp(sa * rad * fx, side * mx * cz, k) + side * nud, z = 0.006 * gauss(s, -0.14, 0.05) + lerp(ca * rad * 0.92, mz * cz, k);
      const u = 1 - (fem ? 0.58 : 0.85) * smooth(clamp((s + 0.125) / 0.175, 0, 1)), f = smooth(clamp((-0.29 - s) / 0.08, 0, 1)), h = smooth(clamp((-0.622 - s0) / 0.04, 0, 1)), tw = clamp((-0.36 - s0) / 0.25, 0, 1);
      GB.vert(x, Sy + s, z, j / NB, s, [[B_CHEST, 1 - u], [B_UA[i], u * (1 - f)], [B_FA[i], u * f * (1 - h) * (1 - tw)], [B_FTW[i], u * f * (1 - h) * tw], [B_HAND[i], h]], { part: 1 + i, s, a: wrapA(a) });
    });
    // dedos (índice, medio, anular, meñique) + pulgar. Posiciones de reposo: mano colgando, palma hacia el muslo
    const W = V(Sx, Sy - L_UP - L_FO, 0), fingers = [];
    const deLado = p => V(p[0] * side, p[1], p[2]), tips = [];
    mano.D.forEach((F, k) => {
      const base = deLado(F.base).add(W), dir = deLado(F.dir), bi = B_HAND[i] + 1 + k * 3, filas = mano.filas(k), [a1, a2, a3] = F.L;
      fingers.push([0, a1, a1 + a2].map(d => base.clone().addScaledVector(dir, d)));
      const nb = deLado(F.dorso); tips.push({ p: base.clone().addScaledVector(dir, F.tot - a3 * 0.36).addScaledVector(nb, F.r * 0.6), d: dir, n: nb, r: F.r, l: a3 });
      GB.grid(filas.length, 12, (q, j) => {
        const d = filas[q], p = mano.punto(k, d, j / 12 * Math.PI * 2 * side), t = clamp(d / F.tot, 0, 1);
        GB.vert(p[0] * side + W.x, p[1] + W.y, p[2], j / 12, t, [[bi, 1]], { part: 5 + i, s: -0.75, k, t, a: 0 });
      });
    });
    hand.push({ wrist: W, fingers, tips, mano });
  }
  // piernas
  const legK = [[0.11, 0.003], [0.1, 0.035], [0.085, 0.06], [0.05, 0.083], [0, 0.096], [-0.08, 0.095], [-0.2, 0.088], [-0.32, 0.076], [-0.43, 0.062], [-0.5, 0.055], [-0.57, 0.058], [-0.65, 0.065], [-0.75, 0.056], [-0.85, 0.043], [-0.93, 0.035], [-0.965, 0.034], [-0.982, 0.026], [-0.992, 0.003]];
  const lRows = crRows(legK.slice().reverse(), 0.016);
  // el muslo adelante (cuádriceps), la pantorrilla atrás y más arriba por afuera, la rótula; de frente, el muslo curva apenas hacia afuera
  const piernaX = s => 0.006 * gauss(s, -0.2, 0.1) - 0.004 * gauss(s, -0.5, 0.06) + 0.004 * gauss(s, -0.64, 0.07);
  const piernaZ = (s, ca) => 0.012 * gauss(s, -0.2, 0.11) - 0.022 * gauss(s, -0.63, 0.065) * (ca < 0 ? 1 : 0.35) + 0.007 * gauss(s, -0.5, 0.022) * Math.max(0, ca) - 0.004 * gauss(s, -0.55, 0.02) * Math.max(0, ca);
  for (let i = 0; i < 2; i++) {
    const side = i === 0 ? 1 : -1, Jx = side * hip * 0.56, Jy = hipRest - 0.02;
    GB.grid(lRows.length, 24, (r, j) => {
      const [s, r0] = lRows[r]; const rad = Math.max(0.0005, r0 * (fem ? lerp(1.0, 0.92, smooth(clamp((-s - 0.25) / 0.35, 0, 1))) : 1));
      const a = Math.PI + j / 24 * Math.PI * 2;
      const x = Jx + Math.sin(a) * rad + side * piernaX(s), z = piernaZ(s, Math.cos(a)) + Math.cos(a) * rad * 0.97;
      const c2 = pesoCadera(x, s), f = smooth(clamp((-0.46 - s) / 0.08, 0, 1));
      GB.vert(x, Jy + s, z, j / 24, s, [[B_HIPS, c2.cadera], [B_TH[1 - i], c2.muslo[1 - i]], [B_TH[i], c2.muslo[i] * (1 - f)], [B_SH[i], c2.muslo[i] * f]], { part: 3 + i, s, a: wrapA(a) });
    });
  }
  const out = GB.build();
  {   // una sola piel: caderas y hombros (cuerpo.js)
    const enTabla = (R, s) => { let i = 0; while (i < R.length - 2 && R[i + 1][0] < s) i++; const t = clamp((s - R[i][0]) / (R[i + 1][0] - R[i][0] || 1), 0, 1); return lerp(R[i][1], R[i + 1][1], t); };
    const C = { ySp, torsoAt, pwY, sw, feat: (x, y, dz) => feat(x, y, dz) * Math.min(1, torsoAt(clamp(y, -0.17, 0.74))[1] / 0.08), kHombro: fem ? 0.042 : 0.05, sigue: [0.085, 0.1], pecho: B_CHEST, huesos: i => ({ medio: B_MED[i], brazo: B_UA[i] }),
      pierna: i => ({ x: (i ? -1 : 1) * hip * 0.56, y: hipRest - 0.02, s0: -0.98, s1: 0.1, z: s => piernaZ(s, 0), rad: s => enTabla(lRows, s) * (fem ? lerp(1, 0.92, smooth(clamp((-s - 0.25) / 0.35, 0, 1))) : 1) }),
      brazo: i => ({ x: (i ? -1 : 1) * sw * (b.shX ?? 0.95), y: ySp + 0.5 + (b.shY ?? 0), s0: -0.6, s1: cH, kz: 0.92, dx: s => (i ? -1 : 1) * 0.004 * gauss(s, -0.01, 0.05), z: s => 0.006 * gauss(s, -0.14, 0.05), rad: (s, a) => radBrazo(i ? -1 : 1, s, enTabla(aRows, s), Math.sin(a), Math.cos(a)) }) };
    out.radioCadera = fundeCuerpo(out.geo, out.meta, C).radioCadera;
    const K2 = coseHombros(out.geo, out.meta, C); out.meta = K2.meta; out.costura = K2.costura;
  }
  {   // una sola piel: la palma y los dedos (mano.js)
    const P = out.geo.attributes.position, N = out.geo.attributes.normal, SI = out.geo.attributes.skinIndex, SW = out.geo.attributes.skinWeight;
    out.meta.forEach((m, v) => {
      if (!(m.part === 1 || m.part === 2 || m.part >= 5)) return;
      const i = m.part >= 5 ? m.part - 5 : m.part - 1, H = hand[i], lado = i ? -1 : 1, y = P.getY(v) - H.wrist.y; if (m.part < 3 && y > -0.004) return;
      const k = m.part >= 5 ? 1 : smooth(clamp((-0.004 - y) / 0.012, 0, 1)), x0 = (P.getX(v) - H.wrist.x) * lado, z0 = P.getZ(v), q = H.mano.funde(x0, y, z0, m.part >= 5 ? m.k : -1);
      P.setXYZ(v, H.wrist.x + lerp(x0, q.p[0], k) * lado, H.wrist.y + lerp(y, q.p[1], k), lerp(z0, q.p[2], k)); m.costura = q.costura * k;
      const nv = V(lerp(N.getX(v), q.n[0] * lado, k), lerp(N.getY(v), q.n[1], k), lerp(N.getZ(v), q.n[2], k)).normalize(); N.setXYZ(v, nv.x, nv.y, nv.z);
      if (y > -0.02 && m.part < 3) return;   // hasta ahí la muñeca reparte entre antebrazo y mano
      const L = [[B_HAND[i], q.w.mano], ...q.w.dedos.map(([d, f, w]) => [B_HAND[i] + 1 + d * 3 + f, w])].filter(w => w[1] > 1e-3).sort((a, b) => b[1] - a[1]).slice(0, 4), tot = L.reduce((a, w) => a + w[1], 0) || 1;
      for (let c = 0; c < 4; c++) { SI.setComponent(v, c, L[c]?.[0] ?? 0); SW.setComponent(v, c, (L[c]?.[1] ?? 0) / tot); }
    });
  }
  // grosor del contorno por vértice: más fino en manos y dedos
  const junta = (m, v) => { const y = out.geo.attributes.position.getY(v) - ySp, x = Math.abs(out.geo.attributes.position.getX(v)); return m.part === 0 ? smooth(clamp((y + 0.1) / 0.05, 0, 1)) : m.part === 3 || m.part === 4 ? lerp(1, smooth(clamp((x - hip * 0.5) / 0.05, 0, 1)), smooth(clamp((m.s + 0.2) / 0.08, 0, 1))) : 1; };   // donde se juntan dos tubos el contorno dibujaba la costura: ahí el grosor es negativo (la línea queda adentro)
  out.geo.setAttribute('olw', new THREE.Float32BufferAttribute(out.meta.map((m, v) => lerp(1, -0.4, m.cose || 0) * junta(m, v) * (m.part >= 5 ? lerp(0.3, -0.3, m.costura || 0) : (m.part === 1 || m.part === 2) ? lerp(1, lerp(0.36, -0.3, m.costura || 0), smooth(clamp((-0.58 - m.s) / 0.08, 0, 1))) : 1)), 1));
  // punto de la superficie del torso a la altura y y el ángulo a (misma forma que la malla)
  const surfAt = (y, a) => { const [, w, kf, kb, zo] = torsoAt(y), pw = pwY(y), sa = Math.sin(a), ca = Math.cos(a), x = w * Math.sign(sa) * Math.pow(Math.abs(sa), pw); return [x, w * (ca > 0 ? kf : kb) * Math.sign(ca) * Math.pow(Math.abs(ca), pw) + feat(x, y, ca) * Math.min(1, w / 0.08) + zo]; };
  const frenteZ = (x, y) => { const [, w, kf, , zo] = torsoAt(y), q = Math.min(1, (Math.abs(x) / w) ** (1 / pwY(y))); return w * kf * Math.pow(Math.sqrt(1 - q * q), pwY(y)) + feat(x, y, 1) * Math.min(1, w / 0.08) + zo; };   // el frente del torso en (x, y)
  return { ...out, torsoAt, frontZ, backZ, surfAt, frenteZ, hand };
}

/* los cuerpos ya armados (los últimos): coser los hombros cuesta, y las fotos de las piezas usan siempre el mismo. Nadie los cambia */
const _cuerpos = new Map();
function cuerpoDe(fem, b, hipRest) {
  const k = JSON.stringify([fem, b, hipRest]); let c = _cuerpos.get(k); if (c) return c;
  if (_cuerpos.size >= 6) _cuerpos.delete(_cuerpos.keys().next().value);
  _cuerpos.set(k, c = buildBodySrc(fem, b, hipRest)); return c;
}

/* ---------- cabeza esculpida (nariz, labios, pómulos, mandíbula móvil) ---------- */
const FACE_UV = { X: 0.085, Y0: -0.135, Y1: 0.075 };   // zona de la cara que cubre la textura pintada
const HAIRLINE = [[0, 0.62], [0.5, 0.55], [0.9, 0.4], [1.18, 0.12], [1.36, -0.12], [1.48, 0.18], [1.8, 0.1], [2.2, -0.32], [Math.PI, -0.58]];
const HAIRLINE_F = [[0, 0.6], [0.5, 0.55], [0.9, 0.42], [1.25, 0.22], [1.55, 0.12], [1.85, -0.02], [2.2, -0.3], [2.65, -0.5], [Math.PI, -0.56]];   // el pelo recogido: pasa por encima de la oreja y baja a la nuca, sin patilla
const HAIRLINE_RAPADO = [[0, 0.62], [0.5, 0.55], [0.9, 0.4], [1.3, 0.16], [1.75, -0.04], [2.2, -0.32], [Math.PI, -0.58]];   // sin la patilla: en el rapado el quiebre junto a la oreja salía en escalera
function hairlineAt(ph, tbl = HAIRLINE) { for (let i = 0; i < tbl.length - 1; i++) if (ph <= tbl[i + 1][0]) { const t = (ph - tbl[i][0]) / (tbl[i + 1][0] - tbl[i][0]); return lerp(tbl[i][1], tbl[i + 1][1], smooth(t)); } return tbl[tbl.length - 1][1]; }
/* interpolación Catmull-Rom de una tabla [[x, y], ...] (x creciente) */
function crTab(T, x) {
  if (x <= T[0][0]) return T[0][1]; const m = T.length; if (x >= T[m - 1][0]) return T[m - 1][1];
  let i = 0; while (T[i + 1][0] < x) i++;
  const P0 = T[Math.max(0, i - 1)][1], P1 = T[i][1], P2 = T[i + 1][1], P3 = T[Math.min(m - 1, i + 2)][1], t = (x - T[i][0]) / (T[i + 1][0] - T[i][0]);
  return 0.5 * (2 * P1 + (-P0 + P2) * t + (2 * P0 - 5 * P1 + 4 * P2 - P3) * t * t + (-P0 + 3 * P1 - 3 * P2 + P3) * t * t * t);
}
/* contorno de la cara bajo los pómulos (t = 0 a la altura de los ojos, 1 = punta del mentón): mujer en "V" estilizada, hombre más cuadrado */
const JAW_F = [[0, 1], [0.14, 0.998], [0.28, 0.972], [0.42, 0.91], [0.56, 0.805], [0.7, 0.655], [0.82, 0.5], [0.91, 0.365], [0.97, 0.225], [1, 0]];   // las mejillas llenas hasta la boca y de ahí una curva al mentón (en línea recta desde el pómulo la cara era un triángulo)
const JAW_M = [[0, 1], [0.14, 0.995], [0.28, 0.96], [0.42, 0.9], [0.56, 0.82], [0.7, 0.715], [0.82, 0.585], [0.91, 0.43], [0.97, 0.235], [1, 0]];   // menos caja: el ángulo de la mandíbula baja en diagonal al mentón
const CHIN_F = [[0, 1], [0.25, 0.99], [0.5, 0.955], [0.7, 0.9], [0.85, 0.83], [0.94, 0.68], [1, 0]];   // profundidad del frente (mentón adelantado)
const CHIN_M = [[0, 1], [0.25, 0.99], [0.5, 0.94], [0.7, 0.86], [0.85, 0.76], [0.94, 0.58], [1, 0]];
function buildHeadSrc(fem, F, look, off) {
  const GB = new GeoB(), R0 = 0.13, lowK = (fem ? 0.9 : 0.99) * (F.faceLong ?? 1), wK = (fem ? 0.8 : 0.8) * (F.faceW ?? 1);
  const mw = 0.027 * F.mouthW, vm = fem ? -0.0645 : -0.064, eyeX = (fem ? 0.048 : 0.044) * F.eyeGap, eyeY = fem ? 0.007 : 0.011, er = 0.0215 * F.eyeSize;
  const nl = F.nose, nwd = F.noseW, tY = (fem ? -0.032 : -0.033) - 0.004 * nl;
  const jk = clamp((F.jaw - 0.25) / 0.75, -0.2, 1.3);
  const upK = 1.07, Yof = ny => ny * R0 * (ny < 0 ? 1.12 * lowK : upK);
  const base = (nx, ny, nz) => {
    const Y = Yof(ny), rr = Math.sqrt(Math.max(1e-8, 1 - ny * ny)), ux = nx / rr, uz = nz / rr;
    // anchura y profundidad del contorno a esta altura
    const ra = Math.pow(rr, 0.86); let W = R0 * wK * ra * (1 + 0.02 * Math.max(ny, 0)), D = R0 * Math.pow(rr, 0.94);   // el cráneo redondo arriba (con la elipse justa la cabeza era un huevo)
    if (ny < 0) {
      const t = -ny; W = R0 * wK * lerp(crTab(JAW_F, t), crTab(JAW_M, t), jk) * (1 + 0.035 * (F.cheek - 0.7) * gauss(t, 0.2, 0.1));
      D = R0 * lerp(crTab(CHIN_F, t), crTab(CHIN_M, t), jk) * (1 + 0.05 * (F.chin - 0.8) * gauss(t, 0.85, 0.08));
    }
    // sección: frente más plano (superelipse) y nuca redonda
    let X, Z;
    if (uz > 0) { const e = fem ? 0.86 : 0.8; X = Math.sign(ux) * Math.pow(Math.abs(ux), e) * W; Z = Math.pow(uz, e) * D; }
    else { X = ux * lerp(W, R0 * wK * (ny > 0 ? ra : rr), smooth(clamp(-uz / 0.6, 0, 1))); Z = uz * R0 * (ny > 0 ? Math.pow(rr, 0.86) : rr) * 1.07 * (1 - 0.32 * smooth(clamp((-0.2 - ny) / 0.8, 0, 1))); }   // nuca redonda
    const ax = Math.abs(nx), sx = Math.sign(nx);
    if (nz > -0.2) X -= sx * 0.0025 * Math.exp(-((ax - 0.85) ** 2 + (ny - 0.32) ** 2) / 0.06);   // sienes
    // la mandíbula sube desde el mentón hacia la oreja (de perfil el borde de abajo era una caja recta hasta el cuello)
    const sube = ny < 0 ? 0.034 * smooth(clamp((0.075 - Z) / 0.13, 0, 1)) * smooth(clamp((-ny - 0.35) / 0.6, 0, 1)) : 0;
    return [X, Y + sube, Z];
  };
  const front = (X, Y, sock) => {
    const ax = Math.abs(X); let d = 0;
    d += 0.004 * F.browRidge * g2(ax, Y, 0.035, 0.05, 0.03, 0.01);
    if (sock) d -= 0.0032 * g2(ax, Y, eyeX, eyeY + 0.004, 0.02, 0.014);
    d += 0.003 * F.cheek * g2(ax, Y, 0.062, -0.028, 0.02, 0.016);   // pómulo
    const along = clamp((0.03 - Y) / (0.03 - tY), 0, 1), wY = smooth(clamp((0.042 - Y) / 0.014, 0, 1)) * smooth(clamp((Y - (tY - 0.012)) / 0.006, 0, 1));
    d += wY * (0.003 + 0.013 * along * along * nl) * Math.exp(-(X * X) / (2 * (0.005 + 0.0035 * along * nwd) ** 2));
    d += (fem ? 0.0092 : 0.0082) * nl * g2(X, Y, 0, tY + (fem ? 0.0005 : 0.0015), 0.009 * nwd, fem ? 0.0078 : 0.0095);   // la punta, redonda (de perfil era una espina)
    d -= 0.0022 * g2(X, Y, 0, 0.026, 0.012, 0.008);   // la raíz de la nariz se hunde entre los ojos
    d += 0.0068 * g2(ax, Y, 0.0108 * nwd, tY - 0.004, 0.006, 0.0055);
    d -= 0.004 * g2(X, Y, 0, tY - 0.012, 0.011, 0.003);
    const cw = smooth(clamp((mw - ax) / 0.006, 0, 1));
    d += 0.0026 * F.lips * g2(X, Y, 0, vm + 0.0045, mw * 0.75, 0.0035) * cw + 0.0048 * F.lips * g2(X, Y, 0, vm - 0.006, mw * 0.65, 0.0045) * cw;
    d -= 0.0028 * g2(X, Y, 0, vm - 0.018, 0.015, 0.004);
    d -= 0.0011 * g2(X, Y, 0, vm + 0.0145, 0.0028, 0.005) - 0.0007 * g2(ax, Y, 0.0052, vm + 0.0135, 0.0018, 0.005);   // el surco bajo la nariz
    d += 0.005 * F.chin * g2(X, Y, 0, vm - 0.05, 0.016, 0.012);
    d -= 0.0018 * g2(ax, Y, 0.034, vm + 0.012, 0.006, 0.014);   // surco nasolabial suave
    return d;
  };
  const fmask = nz => smooth(clamp((nz - 0.25) / 0.35, 0, 1));
  const thM = Math.acos(clamp(vm / (R0 * 1.12 * lowK), -1, 1));
  const th = warpList(116, 0.003, Math.PI - 0.003, t => 1 + 2.4 * Math.exp(-((t - 1.75) ** 2) / (2 * 0.34 * 0.34))).filter(t => Math.abs(t - thM) > 0.008);
  // filas del interior de la boca: [desfase, apertura, color] (1 labio, 2 dientes, 3 interior, 5 lengua, 4 labio)
  const band = [[-0.0065, 0, 1], [-0.0042, 0, 2], [-0.0018, 0.14, 2], [-0.0002, 0.18, 3], [0.0016, 0.62, 3], [0.0034, 0.82, 5], [0.005, 0.94, 3], [0.0066, 1, 4]];
  const rowsT = th.map(t => ({ t, b: null })).concat(band.map(([dd, w, k]) => ({ t: thM + dd, b: [w, k] }))).sort((p, q) => q.t - p.t);
  const cols = 96, phis = warpList(cols + 1, 0, 1, u => { const fa = wrapA(Math.PI + u * Math.PI * 2); return 1 + 2.2 * Math.exp(-(fa * fa) / (2 * 0.6 * 0.6)); });
  const C = h => new THREE.Color(h);
  const cSkin = C(look.skin), cLip = C(F.lipColor ?? 0xb0505a), cTeeth = C(0xf1ebe2), cDark = C(0x2a070c), cTongue = C(0x9a3a45);
  const lipC = cSkin.clone().lerp(cLip, fem ? 1 : 0.66);
  // atributos de la cara pintada: fuv = proyección frontal (X,Y) → textura; ffw = cuánto es "cara"; fovr = color forzado (dientes / interior de la boca)
  const FUV = [], FOVR = [], FFW = [];
  GB.grid(rowsT.length, cols, (r, j) => {
    const T = rowsT[r], θ = T.t, u = phis[j], φ = Math.PI + u * Math.PI * 2;
    const nx = Math.sin(θ) * Math.sin(φ), ny = Math.cos(θ), nz = Math.sin(θ) * Math.cos(φ);
    let [X, Y, Z] = base(nx, ny, nz); const fm = fmask(nz); Z += fm * front(X, Y, true);
    const ax = Math.abs(X);
    const mo = smooth(clamp((mw + 0.002 - ax) / 0.007, 0, 1)) * fm;
    const ramp = smooth(clamp((vm + 0.006 - Y) / 0.03, 0, 1)), bw = T.b ? T.b[0] : (θ > thM ? 1 : 0);
    const jm = smooth(clamp((nz + 0.15) / 0.55, 0, 1)) * (ny > -0.93 ? 1 : 0.5);
    const ov = Math.pow(Math.max(0, 1 - (ax / (mw * 1.02)) ** 2), 0.6);   // apertura ovalada: las comisuras quedan juntas
    const jw = jm * lerp(ramp, bw, mo * ov);
    FUV.push((X + FACE_UV.X) / (2 * FACE_UV.X), (Y - FACE_UV.Y0) / (FACE_UV.Y1 - FACE_UV.Y0));
    FFW.push(smooth(clamp((nz - 0.02) / 0.3, 0, 1)));
    if (T.b) { const k = T.b[1], c = k === 2 ? cTeeth : k === 3 ? cDark : k === 5 ? cTongue : lipC; FOVR.push(c.r, c.g, c.b, mo); } else FOVR.push(0, 0, 0, 0);
    GB.vert(X + off.x, Y + off.y, Z + off.z, u * 4, 1 - θ / Math.PI, [[B_HEAD, 1 - jw], [B_JAW, jw]], { nx, ny, nz, X, Y, Z, ph: Math.abs(wrapA(φ)), jw });
  });
  const out = GB.build();
  out.geo.setAttribute('fuv', new THREE.Float32BufferAttribute(FUV, 2));
  out.geo.setAttribute('ffw', new THREE.Float32BufferAttribute(FFW, 1));
  out.geo.setAttribute('fovr', new THREE.Float32BufferAttribute(FOVR, 4));
  // contorno: fino en el frente de la cara (evita que asome en los pliegues de labios y nariz), normal en la silueta
  out.geo.setAttribute('olw', new THREE.Float32BufferAttribute(out.meta.map(m => lerp(1, 0.12, smooth(clamp((m.nz - 0.5) / 0.3, 0, 1)))), 1));
  const lf = 0.7 + 0.3 * F.lips;
  // contorno inferior de la mandíbula (vista frontal) para la sombra sobre el cuello
  const jaw = new Array(13).fill(0); for (const m of out.meta) if (m.nz > 0.05) { const b = Math.round(Math.abs(m.X) / 0.01); if (b < 13) jaw[b] = Math.min(jaw[b], m.Y); }
  for (let b = 1; b < 13; b++) if (jaw[b] === 0) jaw[b] = jaw[b - 1];
  // Z de la superficie frontal en (X, Y): sirve para pegar el flequillo y accesorios a la cara
  const frontZ = (X, Y) => {
    const ny = clamp(Y >= 0 ? Y / (R0 * upK) : Y / (R0 * 1.12 * lowK), -0.999, 0.999), rr = Math.sqrt(1 - ny * ny);
    const W = base(rr, ny, 0)[0], ux = Math.min(0.999, Math.pow(Math.min(1, Math.abs(X) / W), 1 / 0.8)), uz = Math.sqrt(1 - ux * ux);
    const p = base(Math.sign(X) * ux * rr, ny, uz * rr); return p[2] + fmask(uz * rr) * front(X, Y, true);
  };
  const contour = Y => { const ny = Y >= 0 ? Y / (R0 * upK) : Y / (R0 * 1.12 * lowK); const n = clamp(ny, -0.999, 0.999); return base(Math.sqrt(1 - n * n), n, 0)[0]; };   // media anchura de la cara a la altura Y
  return { ...out, eye: { x: eyeX, y: eyeY, hw: er }, mw, vm, tY, nwd, lf, jaw, contour, frontZ, craneo: base };
}

/* ---------- cara pintada: textura estática (piel, labios, rubor, maquillaje) + ojos y cejas animados en el shader ---------- */
const beardLine = (hs, ax) => (ax < 0.032 ? lerp(hs.tY - 0.008, hs.vm + 0.012, smooth(ax / 0.032)) : lerp(hs.vm + 0.012, 0.006, smooth((ax - 0.032) / 0.055)));
function paintFaceTex(fem, F, look, hs) {
  const S = 1024, cv = nuevoLienzo(S, S); const g = cv.getContext('2d');
  const { X: FX, Y0, Y1 } = FACE_UV, kx = S / (2 * FX), ky = S / (Y1 - Y0);
  const px = x => (x + FX) * kx, py = y => (Y1 - y) * ky;
  const C3 = c => c.isColor ? c : new THREE.Color(c);
  const col = (c, a = 1) => { const k = C3(c).clone().convertLinearToSRGB(); return 'rgba(' + Math.round(k.r * 255) + ',' + Math.round(k.g * 255) + ',' + Math.round(k.b * 255) + ',' + a + ')'; };
  const mixC = (a, b, k) => new THREE.Color(a).lerp(new THREE.Color(b), k), WHITE = 0xffffff;
  const shadeSk = k => mixC(look.skin, 0x6a1e18, k);   // sombra cálida de la piel
  const blob = (x, y, rx, ry, c, a, rot = 0) => { g.save(); g.translate(px(x), py(y)); g.rotate(rot); g.scale(rx * kx, ry * ky); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, col(c, a)); gr.addColorStop(1, col(c, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  g.fillStyle = col(look.skin); g.fillRect(0, 0, S, S);
  // pinceladas sutiles (aspecto pintado a mano)
  const rnd = rng(look.skin & 0xffff);
  for (let i = 0; i < 1400; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,242,228,0.035)' : 'rgba(130,55,35,0.028)'; g.beginPath(); g.ellipse(rnd() * S, rnd() * S, 8 + rnd() * 26, 3 + rnd() * 7, rnd() * 3, 0, 7); g.fill(); }
  const E = hs.eye, hw = E.hw, s2 = [-1, 1], hU = hw * (fem ? 0.74 : 0.56) * (F.eyeOpen ?? 1), hL = hw * (fem ? 0.38 : 0.33) * (F.lowLid ?? 1);
  const mk = F.makeup ?? (fem ? 0.6 : F.shadow ? 0.5 : 0), sc = F.shadow ?? 0xc07a90, dk = mixC(sc, 0x1a0820, 0.45);
  for (const s of s2) {
    blob(s * (E.x + 0.003), E.y + hw * 1.0, hw * 1.4, 0.009, shadeSk(0.5), 0.14);                 // cuenca bajo la ceja
    if (mk > 0) {   // maquillaje: sombra en degradado (también cubre el párpado al cerrar el ojo), V exterior oscura, luces
      blob(s * (E.x + hw * 0.1), E.y + hU * 0.45, hw * 1.3, hU * 1.25, sc, 0.5 * mk);
      blob(s * (E.x + hw * 0.25), E.y + hU * 0.5, hw * 1.0, hU * 0.8, sc, 0.3 * mk);
      blob(s * (E.x + hw * 0.85), E.y + hU * 0.55, hw * 0.65, hU * 0.95, dk, 0.5 * mk, s * 0.5);
      blob(s * (E.x + hw * 0.95), E.y + hU * 0.65, hw * 0.35, hU * 0.4, dk, 0.3 * mk, s * 0.6);   // ahumado hacia la cola del delineado
      blob(s * (E.x + hw * 0.2), E.y + hU * 1.45, hw * 1.25, hU * 0.45, sc, 0.2 * mk);
      blob(s * (E.x + hw * 0.55), E.y - hL * 1.25, hw * 0.65, hL * 0.35, dk, 0.32 * mk);
      blob(s * (E.x - hw * 1.0), E.y + hU * 0.05, hw * 0.18, hU * 0.25, WHITE, 0.5 * mk);
      blob(s * (E.x - hw * 0.1), E.y + hU * 0.85, hw * 0.35, hU * 0.25, WHITE, 0.16 * mk);
      blob(s * (E.x + hw * 0.3), E.y + hU + 0.011, hw * 0.9, 0.0025, WHITE, 0.14 * mk);
      blob(s * 0.05, -0.012, 0.016, 0.004, WHITE, 0.12 * mk, -s * 0.3);
    }
    blob(s * E.x, E.y - hw * 0.6, hw * 0.9, 0.0035, 0xd08080, fem ? 0.16 : 0.1);                // bajo el ojo
    blob(s * 0.052, -0.026, 0.026, 0.012, 0xff5f86, fem ? 0.28 + 0.1 * mk : 0.08, -s * 0.25);    // rubor
  }
  // estilos de maquillaje del editor
  const INKC = 0x120a14;
  if (F.guyliner) for (const s of s2) { blob(s * (E.x + hw * 0.1), E.y + hU * 0.2, hw * 1.35, hU * 1.1, INKC, 0.38); blob(s * (E.x + hw * 0.2), E.y - hL * 0.9, hw * 1.05, hL * 0.75, INKC, 0.55); }
  if (F.bags) for (const s of s2) { blob(s * (E.x + hw * 0.1), E.y - hL * 1.7, hw * 1.05, hL * 0.95, 0x5a2050, 0.32); blob(s * (E.x + hw * 0.1), E.y - hL * 1.3, hw * 0.9, hL * 0.5, 0x3a1030, 0.25); }
  if (F.mkGoth) for (const s of s2) {   // delineado inferior corrido y lágrimas de rímel
    blob(s * (E.x + hw * 0.1), E.y - hL * 0.9, hw * 1.15, hL * 0.75, INKC, 0.65);
    g.strokeStyle = col(INKC, 0.8); g.lineCap = 'round';
    for (const [k, L] of [[0.15, 1], [0.6, 0.7]]) { g.lineWidth = 5 - k * 3; g.beginPath(); g.moveTo(px(s * (E.x + hw * k)), py(E.y - hL * 1.1)); g.quadraticCurveTo(px(s * (E.x + hw * k + 0.002)), py(E.y - hL * 2.4), px(s * (E.x + hw * k - 0.001)), py(E.y - hL * (2.4 + 2.2 * L))); g.stroke(); }
  }
  if (F.glitter) for (let i = 0; i < 320; i++) { const s = rnd() < 0.5 ? -1 : 1, x = s * (E.x + (rnd() - 0.35) * hw * 2.3), y = E.y + hU * (0.35 + rnd() * 1.3); g.fillStyle = rnd() < 0.55 ? 'rgba(255,255,255,0.9)' : col(mixC(sc, WHITE, 0.4), 0.95); g.beginPath(); g.arc(px(x), py(y), 1 + rnd() * 2.4, 0, 7); g.fill(); }
  if (F.star) {   // estrella pintada alrededor del ojo izquierdo
    const cx = px(E.x + hw * 0.1), cy = py(E.y + hU * 0.25), Ro = hw * 2.3 * kx, Ri = hw * 1.0 * kx;
    g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? Ri : Ro; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.05); } g.closePath();
    g.fillStyle = col(sc, 0.9); g.fill(); g.lineWidth = 5; g.strokeStyle = col(INKC, 0.85); g.stroke();
  }
  if (F.warpaint) {   // franja sobre los ojos + tres rayas en cada mejilla
    const yT = E.y + hU * 1.25, yB = E.y - hL * 1.7;
    g.fillStyle = col(sc, 0.93); g.beginPath();
    for (let k = 0; k <= 12; k++) { const x = lerp(-0.095, 0.095, k / 12); g.lineTo(px(x), py(yT + (k % 2 ? 0.003 : -0.002) - 0.006 * Math.exp(-(x * x) / 0.0006))); }
    for (let k = 12; k >= 0; k--) { const x = lerp(-0.095, 0.095, k / 12); g.lineTo(px(x), py(yB + (k % 2 ? -0.003 : 0.002) + 0.01 * Math.exp(-(x * x) / 0.0002))); }
    g.closePath(); g.fill();
    g.strokeStyle = col(sc, 0.93); g.lineCap = 'round'; g.lineWidth = 0.0045 * kx;
    for (const s of s2) for (let k = 0; k < 3; k++) { const x0 = s * (E.x - hw * 0.4 + k * hw * 0.55); g.beginPath(); g.moveTo(px(x0), py(yB - 0.004)); g.lineTo(px(x0 + s * 0.004), py(yB - 0.022 + k * 0.003)); g.stroke(); }
  }
  // nariz: lado en sombra, ala, punta con brillo, sombra inferior y fosas
  const tY = hs.tY, nw = hs.nwd;
  g.save(); g.filter = 'blur(5px)'; g.fillStyle = col(shadeSk(0.7), fem ? 0.46 : 0.6);   // cuña de sombra del lado oscuro de la nariz
  g.beginPath(); g.moveTo(px(-0.0035), py(E.y + 0.004)); g.lineTo(px(-0.0062 * nw), py(tY + 0.012)); g.lineTo(px(-0.0098 * nw), py(tY - 0.001)); g.lineTo(px(-0.0045 * nw), py(tY - 0.006)); g.lineTo(px(-0.0022), py(tY + 0.006)); g.closePath(); g.fill(); g.restore();
  blob(-0.0085 * nw, tY - 0.0015, 0.0046, 0.0055, shadeSk(0.75), 0.36);
  blob(0.0075 * nw, tY - 0.002, 0.004, 0.005, shadeSk(0.6), 0.14);
  blob(0, tY + 0.001, 0.0085, 0.0065, 0xff7a7a, fem ? 0.15 : 0.1);
  blob(0.0022, tY + 0.0035, 0.0032, 0.0042, WHITE, 0.2);
  blob(0.0012, (E.y + tY) / 2 + 0.004, 0.0022, (E.y - tY) * 0.42, WHITE, 0.16);   // luz del puente de la nariz
  g.strokeStyle = col(shadeSk(0.9), 0.5); g.lineWidth = 3; g.lineCap = 'round';   // trazo bajo la punta de la nariz
  g.beginPath(); g.moveTo(px(-0.0078 * nw), py(tY - 0.0055)); g.quadraticCurveTo(px(-0.003), py(tY - 0.0105), px(0.0035), py(tY - 0.0085)); g.stroke();
  blob(0, tY - 0.0098, 0.0092, 0.0026, shadeSk(0.85), 0.36);
  for (const s of s2) { g.fillStyle = col(shadeSk(0.95), 0.5); g.beginPath(); g.ellipse(px(s * 0.0052 * nw), py(tY - 0.0074), 0.0019 * kx, 0.0008 * ky, -s * 0.45, 0, 7); g.fill(); }
  // modelado pintado: sombra suave por dentro del contorno de la cara (más en el lado de la sombra) y bajo los pómulos
  for (let Y = 0.0; Y > -0.128; Y -= 0.004) {
    const W = hs.contour(Y), k = smooth(clamp(-Y / 0.04, 0, 1));
    const orilla = smooth(clamp((FX - 0.011 - (W - 0.006)) / 0.014, 0, 1));   // cerca del borde de la textura se apaga: su última columna se repite hasta la oreja y salían rayas
    for (const s of s2) blob(s * (W - 0.006), Y, 0.011, 0.007, shadeSk(0.7), (s < 0 ? 0.13 : 0.07) * k * orilla * (fem ? 1 : 1.5));
  }
  for (const s of s2) blob(s * 0.06, -0.05, 0.012, 0.016, shadeSk(0.6), s < 0 ? 0.1 : 0.05);
  blob(0, -0.118, 0.016, 0.006, 0xffffff, 0.08);   // luz en el mentón
  const vm = hs.vm, mw = hs.mw, lf = hs.lf;
  blob(0, (tY + vm) / 2 - 0.002, 0.0032, 0.008, shadeSk(0.45), 0.12);   // surco del labio superior
  // sombra de barba: sigue la forma de la barba (sin cortes rectos), borde difuso y vellos finos
  const bt = BEARD_LEG[look.beard?.type] ? 'full' : look.beard?.type, stub = bt === 'stubble' ? 0.2 : (bt === 'full' || bt === 'goatee') ? 0.2 : bt === 'mustache' ? 0.08 : 0;
  if (stub) {
    const bc = look.beard?.color ?? look.hair?.color ?? 0x2a1a10, top = x => beardLine(hs, Math.abs(x)) + 0.004;
    /* la sombra se apaga hacia el borde de la textura (|x| = FACE_UV.X): más allá la cara repite la última columna,
       y con la sombra entera hasta el borde salían rayas estiradas en la mejilla */
    const sombra = g.createLinearGradient(px(-FACE_UV.X), 0, px(FACE_UV.X), 0);
    for (const [u, a] of [[0, 0], [0.16, 1], [0.84, 1], [1, 0]]) sombra.addColorStop(u, col(bc, stub * a));
    const tresDias = bt === 'stubble';
    if (tresDias) {   // tres días: sombra suave que sigue la mandíbula y se carga en bigote y mentón (el relleno entero se leía como una máscara o como piel sucia)
      for (let Y = -0.04; Y > -0.13; Y -= 0.006) {
        const xw = Math.min(hs.contour(Y) - 0.014, 0.056), k = smooth(clamp((-Y - 0.035) / 0.05, 0, 1));   // el borde queda antes de FACE_UV.X
        for (const s of s2) { blob(s * xw, Y, 0.018, 0.012, bc, 0.1 * k); blob(s * xw * 0.5, Y, 0.022, 0.012, bc, 0.07 * smooth(clamp((-Y - 0.085) / 0.03, 0, 1))); }
      }
      blob(0, (tY + vm) / 2 - 0.001, mw * 1.3, 0.007, bc, 0.18); blob(0, vm - 0.04, 0.03, 0.022, bc, 0.14); blob(0, vm - 0.019, 0.008, 0.005, bc, 0.12);
    } else {
      g.save(); g.filter = 'blur(18px)'; g.beginPath();
      for (let k = 0; k <= 48; k++) { const x = lerp(-0.1, 0.1, k / 48); g.lineTo(px(x), py(top(x) - 0.004)); }
      g.lineTo(px(0.1), py(-0.17)); g.lineTo(px(-0.1), py(-0.17)); g.closePath(); g.fillStyle = sombra; g.fill(); g.restore();
    }
    g.strokeStyle = col(bc, Math.min(0.6, stub * 1.6)); g.lineWidth = 1.1; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i < (bt === 'stubble' ? 5200 : 2600); i++) {
      const x = (rnd() - 0.5) * 0.19, y = -0.16 + rnd() * 0.17; if (y > top(x) - 0.003 || Math.abs(x) > 0.058 + rnd() * 0.02) continue;
      if (tresDias && y > -0.04 - rnd() * 0.02 && !(Math.abs(x) < mw * 1.3 && y > vm + 0.002)) continue;   // mejillas limpias
      const a = Math.PI / 2 + Math.sign(x) * (0.2 + rnd() * 0.5), L = 2 + rnd() * 3;
      g.moveTo(px(x), py(y)); g.lineTo(px(x) + Math.cos(a) * L * Math.sign(x || 1), py(y) + Math.sin(a) * L);
    }
    g.stroke();
  }
  // labios: arco de cupido marcado, labio superior más oscuro, inferior carnoso con brillo
  const uh = (fem ? 0.0088 : 0.0072) * lf, lh = (fem ? 0.0118 : 0.0098) * lf, pk = 0.0066 * Math.min(1.2, mw / 0.025);
  const lipC = mixC(look.skin, F.lipColor ?? 0xb0505a, fem ? 1 : 0.66);
  const up = lipC.clone().multiplyScalar(0.8), upHi = lipC.clone().multiplyScalar(0.95), lo = lipC.clone().lerp(new THREE.Color(WHITE), 0.07), loDk = lipC.clone().multiplyScalar(0.7);
  blob(0, vm - lh - 0.0034, mw * 0.62, 0.0028, shadeSk(0.6), 0.22);   // sombra bajo el labio inferior
  g.beginPath(); g.moveTo(px(-mw), py(vm + 0.0005));
  g.bezierCurveTo(px(-mw * 0.72), py(vm + uh * 0.38), px(-pk * 1.55), py(vm + uh * 0.97), px(-pk), py(vm + uh));
  g.quadraticCurveTo(px(-pk * 0.45), py(vm + uh * 0.98), px(0), py(vm + uh * 0.74));
  g.quadraticCurveTo(px(pk * 0.45), py(vm + uh * 0.98), px(pk), py(vm + uh));
  g.bezierCurveTo(px(pk * 1.55), py(vm + uh * 0.97), px(mw * 0.72), py(vm + uh * 0.38), px(mw), py(vm + 0.0005));
  g.bezierCurveTo(px(mw * 0.5), py(vm - 0.0002), px(0.006), py(vm - 0.0004), px(0), py(vm - 0.0011));
  g.bezierCurveTo(px(-0.006), py(vm - 0.0004), px(-mw * 0.5), py(vm - 0.0002), px(-mw), py(vm + 0.0005)); g.closePath();
  let gr = g.createLinearGradient(0, py(vm + uh), 0, py(vm)); gr.addColorStop(0, col(upHi)); gr.addColorStop(1, col(up)); g.fillStyle = gr; g.fill();
  if (mk > 0) { g.strokeStyle = col(lipC.clone().multiplyScalar(0.55), 0.5 * Math.min(1, mk)); g.lineWidth = 2.2; g.stroke(); }   // perfilador
  g.beginPath(); g.moveTo(px(-mw * 0.95), py(vm + 0.0003));
  g.bezierCurveTo(px(-mw * 0.5), py(vm - 0.0005), px(-0.006), py(vm - 0.0007), px(0), py(vm - 0.0011));
  g.bezierCurveTo(px(0.006), py(vm - 0.0007), px(mw * 0.5), py(vm - 0.0005), px(mw * 0.95), py(vm + 0.0003));
  g.bezierCurveTo(px(mw * 0.85), py(vm - lh * 0.72), px(mw * 0.5), py(vm - lh * 1.06), px(0), py(vm - lh));
  g.bezierCurveTo(px(-mw * 0.5), py(vm - lh * 1.06), px(-mw * 0.85), py(vm - lh * 0.72), px(-mw * 0.95), py(vm + 0.0003)); g.closePath();
  gr = g.createLinearGradient(0, py(vm), 0, py(vm - lh)); gr.addColorStop(0, col(loDk)); gr.addColorStop(0.4, col(lo)); gr.addColorStop(1, col(lipC.clone().multiplyScalar(0.86))); g.fillStyle = gr; g.fill();
  if (mk > 0) { g.strokeStyle = col(lipC.clone().multiplyScalar(0.55), 0.45 * Math.min(1, mk)); g.lineWidth = 2.2; g.stroke(); }
  if (fem) {
    blob(0.0045, vm - lh * 0.46, mw * 0.33, lh * 0.17, WHITE, 0.75, -0.08); blob(-0.0065, vm - lh * 0.52, mw * 0.11, lh * 0.08, WHITE, 0.5);
    blob(pk * 0.95, vm + uh * 0.6, 0.0024, 0.0011, WHITE, 0.45); blob(-pk * 1.1, vm + uh * 0.55, 0.0016, 0.0008, WHITE, 0.3);
  }
  // boca entreabierta: hueco oscuro con el borde de los dientes
  const gap = fem ? 0.0009 : 0.0005, gw = mw * (fem ? 0.55 : 0.75);
  g.beginPath(); g.moveTo(px(-gw), py(vm - 0.0002)); g.quadraticCurveTo(px(0), py(vm + gap), px(gw), py(vm - 0.0002)); g.quadraticCurveTo(px(0), py(vm - gap * 1.2 - 0.0004), px(-gw), py(vm - 0.0002)); g.closePath();
  g.fillStyle = '#2a070b'; g.fill();
  g.strokeStyle = col(loDk.clone().multiplyScalar(0.5)); g.lineWidth = 2.5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(px(-mw), py(vm + 0.0006)); g.bezierCurveTo(px(-mw * 0.5), py(vm - 0.0004), px(mw * 0.5), py(vm - 0.0004), px(mw), py(vm + 0.0006)); g.stroke();
  for (const s of s2) blob(s * mw * 1.02, vm + 0.0007, 0.0024, 0.0016, shadeSk(0.9), 0.55);
  if (F.corpse) {   // corpse paint: base blanca, ojos negros con picos y boca negra con colmillos hacia el mentón
    g.save(); g.translate(px(0), py(-0.03)); g.scale(0.086 * kx, 0.104 * ky); const wg = g.createRadialGradient(0, 0, 0, 0, 0, 1); wg.addColorStop(0, 'rgba(244,242,238,0.93)'); wg.addColorStop(0.8, 'rgba(244,242,238,0.93)'); wg.addColorStop(1, 'rgba(244,242,238,0)'); g.fillStyle = wg; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();   // óvalo blanco que se funde antes del nacimiento del pelo
    blob(0, E.y - 0.03, 0.06, 0.05, 0x8a8a90, 0.12);
    g.fillStyle = col(INKC, 0.96);
    for (const s of s2) {
      const P = [[-1.2, 0.3], [-0.6, 1.6], [-0.25, 3.2], [0.15, 1.9], [0.75, 3.4], [1.0, 1.7], [1.55, 0.5], [1.15, -1.6], [0.55, -1.2], [0.2, -3.6], [-0.2, -1.4], [-0.9, -0.9]];
      g.beginPath(); P.forEach(([u, v], i) => { const x = px(s * (E.x + u * hw)), y = py(E.y + (v > 0 ? v * hU * 0.75 : v * hL * 1.1)); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill();
    }
    blob(0, tY - 0.003, 0.009, 0.007, INKC, 0.9);
    const Mw = mw * 1.2; g.beginPath(); g.moveTo(px(-Mw), py(vm + uh * 1.3)); g.lineTo(px(Mw), py(vm + uh * 1.3));
    for (const [u, dy] of [[1, -0.012], [0.75, -0.04], [0.5, -0.016], [0.22, -0.05], [0, -0.018], [-0.22, -0.05], [-0.5, -0.016], [-0.75, -0.04], [-1, -0.012]]) g.lineTo(px(u * Mw), py(vm + dy));
    g.closePath(); g.fill();
  }
  if (F.scar) {   // cicatriz que cruza la ceja y baja por la mejilla
    const x0 = E.x + hw * 0.2, a = [x0 + 0.006, E.y + hU + 0.026], b = [x0 - 0.008, E.y - hL - 0.024];
    g.strokeStyle = col(mixC(look.skin, 0xffd0c8, 0.55), 0.95); g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(px(a[0]), py(a[1])); g.lineTo(px(b[0]), py(b[1])); g.stroke();
    g.strokeStyle = col(shadeSk(0.8), 0.6); g.lineWidth = 2.5;
    for (let k = 1; k < 6; k++) { const t2 = k / 6, x = lerp(a[0], b[0], t2), y = lerp(a[1], b[1], t2); g.beginPath(); g.moveTo(px(x - 0.0035), py(y - 0.0012)); g.lineTo(px(x + 0.0035), py(y + 0.0012)); g.stroke(); }
  }
  for (const tt of look.tattoos || []) if (tt.spot === 'mejilla' && TAT_DRAW[tt.design]) {   // tatuaje pequeño bajo el ojo
    const sz = 0.021 * kx; g.save(); g.translate(px(-(E.x + hw * 0.35)) - sz / 2, py(E.y - hL - 0.017) - sz / 2); g.scale(sz / 256, sz / 256); TAT_DRAW[tt.design](g, cssC(tt.color ?? 0x1a1420)); g.restore();
  }
  // maquillaje legendario: dibujo en la cara + máscara de brillo para el shader (r = zona que brilla, g = fase, b = variación)
  let glowTex = null;
  if (F.legMk) {
    const gc = nuevoLienzo(512, 512); const q = gc.getContext('2d'); q.fillStyle = '#000'; q.fillRect(0, 0, 512, 512);
    const qx = x => px(x) / 2, qy = y => py(y) / 2, hi = col(mixC(sc, WHITE, 0.55));
    const line = (pts, wC, wQ, cc = hi) => { for (const [ctx, X, Y, w, st] of [[g, px, py, wC, cc], [q, qx, qy, wQ, '#f00']]) { ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = w; ctx.strokeStyle = st; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke(); } };
    const ell = (cx, cy, rx, ry, wC, wQ) => { for (const [ctx, X, Y, k, w, st] of [[g, px, py, 1, wC, hi], [q, qx, qy, 0.5, wQ, '#f00']]) { ctx.lineWidth = w; ctx.strokeStyle = st; ctx.beginPath(); ctx.ellipse(X(cx), Y(cy), rx * kx * k, ry * ky * k, 0, 0, 7); ctx.stroke(); } };
    if (F.legMk === 1) {   // calavera neón: cuencas oscuras + contorno de hueso que brilla
      g.save(); g.filter = 'blur(5px)'; g.fillStyle = col(INKC, 0.94);   // cuencas sólidas con borde difuso
      for (const s of s2) { g.beginPath(); g.ellipse(px(s * (E.x + hw * 0.1)), py(E.y + (hU - hL) * 0.3), hw * 1.7 * kx, (hU + hL) * 1.45 * ky, 0, 0, 7); g.fill(); }
      g.beginPath(); g.moveTo(px(-0.0075), py(tY + 0.004)); g.lineTo(px(0), py(tY - 0.0095)); g.lineTo(px(0.0075), py(tY + 0.004)); g.closePath(); g.fill(); g.restore();
      for (const s of s2) ell(s * (E.x + hw * 0.1), E.y + (hU - hL) * 0.3, hw * 1.85, (hU + hL) * 1.6, 3.5, 2.6);
      line([[-0.0075, tY + 0.004], [0, tY - 0.0095], [0.0075, tY + 0.004], [-0.0075, tY + 0.004]], 3, 2.2);
      line([[-mw * 1.3, vm + 0.0005], [mw * 1.3, vm + 0.0005]], 3, 2.2);
      for (let k = -3; k <= 3; k++) line([[k * mw * 0.36, vm + 0.0085], [k * mw * 0.36, vm - 0.0095]], 2.6, 2);
      for (const s of s2) line([[s * 0.08, E.y - 0.026], [s * 0.062, tY - 0.004], [s * 0.034, tY - 0.013]], 3, 2.2);
      line([[0.012, E.y + hU + 0.028], [0.02, E.y + hU + 0.042], [0.012, E.y + hU + 0.052], [0.024, E.y + hU + 0.072]], 2.6, 2);
    }
    if (F.legMk === 2) {   // runas de fuego: tres runas en la frente, una línea que cruza el ojo izquierdo y marcas en las mejillas
      const cc = col(mixC(sc, 0x2a0800, 0.35), 0.95);
      const RN = [[[0, -1, 0, 1], [0, 0.15, -0.7, 0.9], [0, 0.15, 0.7, 0.9]], [[-0.4, -1, -0.4, 1], [-0.4, 0.6, 0.5, 0], [0.5, 0, -0.4, -0.6]], [[0, 1, 0.6, 0.3], [0.6, 0.3, 0, -0.3], [0, -0.3, -0.6, 0.3], [-0.6, 0.3, 0, 1], [0, -0.3, 0.6, -1], [0, -0.3, -0.6, -1]]];
      RN.forEach((sg, i) => { const cx = (i - 1) * 0.03, cy = E.y + hU + 0.034, k = 0.0115; for (const [a, b, c2, d] of sg) line([[cx + a * k, cy + b * k], [cx + c2 * k, cy + d * k]], 6, 4, cc); });
      const x0 = -(E.x + hw * 0.12);
      line([[x0 + 0.002, E.y + hU + 0.02], [x0, E.y + hU + 0.004]], 6, 4, cc); line([[x0 - 0.001, E.y - hL - 0.004], [x0 - 0.003, E.y - hL - 0.03]], 6, 4, cc);
      for (const s of s2) for (let k = 0; k < 2; k++) { const xx = s * (E.x + hw * 1.45 + k * 0.009), yy = E.y + 0.002; line([[xx, yy + 0.008], [xx + s * 0.008, yy], [xx, yy - 0.008]], 5.5, 3.6, cc); }   // marcas en las sienes (la barba tapa las mejillas)
    }
    if (F.legMk === 3) {   // lágrimas de cristal: gemas bajo los ojos y una lágrima que cae
      const gem = (x, y, k, ph) => {
        const w = 0.0034 * k, h = 0.0052 * k;
        for (const [ctx, X, Y, isQ] of [[g, px, py, 0], [q, qx, qy, 1]]) {
          ctx.beginPath(); ctx.moveTo(X(x), Y(y + h)); ctx.lineTo(X(x + w), Y(y)); ctx.lineTo(X(x), Y(y - h)); ctx.lineTo(X(x - w), Y(y)); ctx.closePath();
          if (isQ) { ctx.fillStyle = `rgb(255,${Math.round(ph * 255)},${Math.round(rnd() * 255)})`; ctx.fill(); }
          else { ctx.fillStyle = col(mixC(sc, WHITE, 0.45)); ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = col(mixC(sc, 0x1a1030, 0.6)); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(X(x - w * 0.3), Y(y + h * 0.3), 1.6, 0, 7); ctx.fill(); }
        }
      };
      for (const s of s2) { [-0.25, 0.2, 0.62].forEach((u, i) => gem(s * (E.x + u * hw), E.y - hL - 0.0058 - i * 0.0006, 0.8 + 0.1 * i, rnd())); gem(s * (E.x + hw * 1.3), E.y + hU * 0.2, 1.1, rnd()); }
      [[0.45, 0.016, 1.15], [0.5, 0.028, 0.9], [0.53, 0.038, 0.7]].forEach(([u, dy, k]) => gem(-(E.x + hw * u), E.y - hL - dy, k, rnd()));
    }
    if (F.legMk === 4) {   // aurora: sombra en forma de ala que brilla y cambia de color + destellos
      const PA = [[-0.95, 0.2], [-0.6, 1.25], [0.2, 1.75], [1.2, 1.95], [2.3, 2.1], [1.55, 1.05], [1.15, 0.2], [0.6, -0.9], [-0.3, -1.0]];
      for (const s of s2) for (const [ctx, X, Y, isQ] of [[g, px, py, 0], [q, qx, qy, 1]]) {
        ctx.save(); ctx.filter = isQ ? 'blur(3px)' : 'blur(6px)'; ctx.beginPath();
        PA.forEach(([u, v], i) => { const x = X(s * (E.x + u * hw)), y = Y(E.y + (v > 0 ? v * hU : v * hL)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
        ctx.fillStyle = isQ ? '#f00' : col(sc, 0.35); ctx.fill(); ctx.restore();
      }
      q.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 70; i++) { const s = rnd() < 0.5 ? -1 : 1, x = s * (E.x + (rnd() * 3 - 0.8) * hw), y = E.y + (rnd() * 2.4 - 0.3) * hU; q.fillStyle = `rgb(0,255,${Math.round(rnd() * 255)})`; q.beginPath(); q.arc(qx(x), qy(y), 1.1 + rnd(), 0, 7); q.fill(); }
      q.globalCompositeOperation = 'source-over';
    }
    if (F.legMk === 5) {   // grietas de lava: fisuras quebradas que bajan desde los ojos y suben por la frente
      const cc = col(mixC(sc, 0x1a0500, 0.45), 0.95), crack = (x, y, dx, dy, n, w) => { const pts = [[x, y]]; for (let k = 0; k < n; k++) { x += dx + (rnd() - 0.5) * 0.006; y += dy + (rnd() - 0.5) * 0.004; pts.push([x, y]); } line(pts, w, w * 0.7, cc); return pts; };
      for (const s of s2) { const a = crack(s * (E.x + hw * 1.15), E.y + 0.002, s * 0.007, 0.007, 4, 9); crack(...a[2], s * 0.002, 0.009, 2, 6); crack(...a[1], s * 0.006, -0.006, 2, 6); crack(s * (E.x + hw * 0.2), E.y - hL - 0.004, s * 0.002, -0.008, 2, 7); }
      const f = crack(0.002, E.y + hU + 0.016, 0.001, 0.011, 4, 9); crack(...f[2], 0.009, 0.006, 3, 6); crack(...f[1], -0.009, 0.005, 3, 6);
    }
    if (F.legMk === 6) {   // alas de mariposa: dos alas desde el rabillo de cada ojo (g = fase de cada ala) + destellos
      for (const s of s2) {
        const ox = s * (E.x + hw * 0.95), oy = E.y + 0.002;
        const wing = (ctx, X, Y, up) => { ctx.beginPath(); ctx.moveTo(X(ox), Y(oy)); if (up) ctx.bezierCurveTo(X(ox + s * 0.01), Y(oy + 0.032), X(ox + s * 0.042), Y(oy + 0.036), X(ox + s * 0.036), Y(oy + 0.008)); else ctx.bezierCurveTo(X(ox + s * 0.024), Y(oy - 0.002), X(ox + s * 0.028), Y(oy - 0.026), X(ox + s * 0.008), Y(oy - 0.02)); ctx.closePath(); };
        for (const up of [true, false]) {
          wing(g, px, py, up); g.fillStyle = col(sc, 0.5); g.fill(); g.lineWidth = 2.6; g.strokeStyle = col(mixC(sc, 0x1a1030, 0.6)); g.stroke();
          wing(q, qx, qy, up); q.fillStyle = up ? 'rgb(255,40,0)' : 'rgb(255,170,0)'; q.fill();
        }
      }
      q.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) { const s = rnd() < 0.5 ? -1 : 1, x = s * (E.x + hw * (1.1 + rnd() * 2.2)), y = E.y + (rnd() * 2.6 - 0.8) * hU; q.fillStyle = 'rgb(0,0,' + Math.round(80 + rnd() * 175) + ')'; q.beginPath(); q.arc(qx(x), qy(y), 1 + rnd(), 0, 7); q.fill(); }
      q.globalCompositeOperation = 'source-over';
    }
    for (const s of s2) { q.fillStyle = '#000'; q.beginPath(); q.ellipse(qx(s * E.x), qy(E.y + (hU - hL) / 2), hw * kx * 0.51, (hU + hL) / 2 * ky * 0.5, 0, 0, 7); q.fill(); }   // el ojo abierto no brilla
    glowTex = new THREE.CanvasTexture(gc);
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.userData.glow = glowTex; return tex;
}
const BLACK_TEX = (() => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })();
const FACE_GLSL = /* glsl */`
varying vec2 vFuv; varying vec4 vOvr; varying float vFw;
uniform sampler2D uFaceTex; uniform vec3 uSkin, uIris, uLash, uBrowC, uSclera;
uniform vec4 uEyeA, uEyeB, uLid, uGaze, uBrow, uBrowS, uFace;
uniform vec3 uIris2; uniform vec4 uIrisS, uBrowT, uBoca;
float gInc = 0.0, gAl = 0.0;   // de este ojo: el párpado inclinado por la ceja (enojo + / pena -) y el ojo que sonríe
uniform float uT; uniform sampler2D uGlowTex; uniform vec4 uGlowS; uniform vec3 uGlowA;
vec3 fEm;   // brillo propio (ojos y maquillaje legendarios)
float fh2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float fn2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(fh2(i), fh2(i + vec2(1.0, 0.0)), f.x), mix(fh2(i + vec2(0.0, 1.0)), fh2(i + vec2(1.0, 1.0)), f.x), f.y); }
vec3 fhue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
float aas(float e, float x, float w) { return smoothstep(e - w, e + w, x); }
float fdot2(vec2 v) { return dot(v, v); }
float fsdHeart(vec2 p) { p.x = abs(p.x); if (p.y + p.x > 1.0) return sqrt(fdot2(p - vec2(0.25, 0.75))) - 0.35355; return sqrt(min(fdot2(p - vec2(0.0, 1.0)), fdot2(p - 0.5 * max(p.x + p.y, 0.0)))) * sign(p.x - p.y); }
// línea base entre lagrimal (más bajo) y rabillo (más alto)
float baseC(float qn) { return mix(-0.14 * uEyeA.w, uEyeB.y, qn * 0.5 + 0.5); }
float lidL0(float qn) { float e = max(0.0, 1.0 - qn * qn); return mix(baseC(qn) - uEyeB.x * pow(e, 0.85) * (1.0 + 0.2 * qn), baseC(qn) + uEyeA.w * 0.5 * pow(e, 0.7), gAl); }   // al sonreír sube la mejilla y el párpado de abajo; cerrado y contento, el ojo es un arco hacia arriba
float lidU(float qn, float close) {
  float e = max(0.0, 1.0 - qn * qn);
  float u0 = baseC(qn) + uEyeA.w * pow(e, 0.62) * (1.0 - 0.1 * qn);
  u0 -= uEyeA.w * pow(e, 0.4) * (max(gInc, 0.0) * 0.5 * (0.62 - 0.38 * qn) + max(-gInc, 0.0) * 0.42 * (0.5 + 0.5 * qn));   // el enojo baja el párpado del lado de la nariz; la pena, el de afuera
  return mix(max(u0, lidL0(qn)), lidL0(qn) - 0.0002, close);
}
float lidL(float qn, float squint) { return mix(lidL0(qn), mix(lidL0(qn), lidU(qn, 0.0), 0.35), squint); }
float strokeD(vec2 p, vec2 a, vec2 dir, float L, out float h) { vec2 pa = p - a; h = clamp(dot(pa, dir) / L, 0.0, 1.0); return length(pa - dir * L * h); }
vec3 faceEye(vec3 col, vec2 P, float s, float close, float squint, vec2 gz, float raise, float angry, float aa) {
  float hw = uEyeA.z, hU = uEyeA.w, lk = uFace.w;
  gInc = angry; gAl = uBoca.w * (0.22 + 0.78 * smoothstep(0.3, 0.95, close));
  float q = (P.x - s * uEyeA.x) * s, y = P.y - uEyeA.y, qn = q / hw, qc = clamp(qn, -1.0, 1.0);
  float yU = lidU(qc, close), yU0 = lidU(qc, 0.0), yLo = lidL(qc, squint);
  float inX = 1.0 - aas(1.0, abs(qn), aa / hw);
  float inside = aas(yLo, y, aa) * (1.0 - aas(yU, y, aa)) * inX;
  // globo: sombra bajo el párpado y lagrimal rosado
  float shd = smoothstep(0.0, hU * 0.7, yU - y);
  vec3 ec = uSclera * mix(0.6, 1.0, shd);
  ec = mix(ec, vec3(0.92, 0.58, 0.58), smoothstep(-0.75, -0.97, qn) * 0.85);
  // iris con estrías, aro oscuro, pupila y brillos. Estilos: 0 clásico, 1 brillo anime, 2 pupila corazón, 3 pupila estrella, 4 degradado, 5 felino, 6 anillo, 7 heterocromía, 8 fantasma
  float rI = uEyeB.z; vec2 ic = vec2(gz.x * s, gz.y + hU * 0.1), dI = vec2(q, y) - ic; float d = length(dI);
  int sty = int(uIrisS.x + 0.5);
  vec3 IC = (sty == 7 && s > 0.0) ? uIris2 : uIris;
  vec3 ir = mix(IC * 0.3, IC * 1.6 + 0.04, smoothstep(rI * 0.45, -rI * 0.95, dI.y));
  if (sty == 4) ir = mix(uIris2 * 1.5 + 0.05, IC * 0.45, smoothstep(-rI * 0.85, rI * 0.7, dI.y));
  if (sty == 1) ir += IC * 0.9 * smoothstep(rI * 0.95, rI * 0.5, d) * smoothstep(-rI * 0.1, -rI * 0.75, dI.y);
  ir *= 0.86 + 0.14 * sin(atan(dI.y, dI.x) * 13.0 + d * 1700.0);
  ir = mix(ir, IC * 0.2, smoothstep(rI * 0.72, rI, d));
  if (sty == 6) ir = mix(ir, uIris2 * 1.6 + 0.12, 1.0 - aas(rI * 0.075, abs(d - rI * 0.6), aa));
  // legendarios (animados): 9 rayo, 10 eclipse, 11 galaxia, 12 corazón latiente
  vec3 iem = vec3(0.0); float bt = pow(max(0.0, sin(uT * 7.0)), 8.0) + 0.55 * pow(max(0.0, sin(uT * 7.0 - 0.9)), 8.0);   // latido doble
  if (sty >= 9) {
    float an = atan(dI.y, dI.x), r = d / rI;
    if (sty == 9) {   // rayos que saltan desde la pupila
      float j = floor(uT * 11.0 + s * 2.0), bo = 0.0;
      for (int k = 0; k < 5; k++) {
        float fk = float(k), ak = fk * 1.2566 + fh2(vec2(j, fk)) * 1.3, zig = (fn2(vec2(r * 7.0, j * 1.7 + fk * 5.0)) - 0.5) * 1.6 * r;
        float da = abs(mod(an - ak - zig + 3.14159, 6.28318) - 3.14159);
        bo = max(bo, (1.0 - smoothstep(0.0, 0.07, da * r)) * smoothstep(0.22, 0.4, r) * step(fh2(vec2(j * 1.3 + 2.0, fk)), 0.8));
      }
      ir = mix(IC * 0.22 + IC * 0.4 * smoothstep(0.55, 0.2, r), vec3(0.85, 0.95, 1.0), bo);
      iem = IC * (bo * 2.8 + 0.9 * smoothstep(0.5, 0.25, r) * (0.75 + 0.25 * sin(uT * 23.0)));
    } else if (sty == 10) {   // disco negro con una corona de fuego que gira
      float cr = 0.58 + 0.13 * fn2(vec2(an * 2.2 + uT * 1.4, uT * 0.6)) + 0.05 * sin(an * 9.0 - uT * 4.5);
      float ring = smoothstep(cr + 0.32, cr + 0.02, r) * smoothstep(cr - 0.04, cr + 0.02, r);
      vec3 cc = mix(uIris2 * 1.2, IC, smoothstep(cr, cr + 0.3, r));
      ir = mix(vec3(0.012, 0.008, 0.01), cc, ring);
      iem = cc * ring * 2.6 + uIris2 * (1.0 - smoothstep(0.0, 0.05, abs(r - cr + 0.02))) * 1.8;
    } else if (sty == 11) {   // nebulosa en espiral + estrellas que titilan
      float sw = an + r * 4.5 - uT * 0.7, nb = 0.5 + 0.5 * sin(sw * 3.0) * (0.55 + 0.45 * fn2(vec2(r * 6.0, an * 2.0 + uT * 0.3)));
      vec3 nc = mix(IC, uIris2, nb);
      ir = mix(vec3(0.03, 0.012, 0.08), nc, (0.3 + 0.7 * nb) * smoothstep(1.05, 0.25, r));
      vec2 sg = vec2((an + 3.14159) * 2.6 - uT * 0.45, r * 6.0), gi = floor(sg), gf = fract(sg) - 0.5;
      float sr = fh2(gi + s * 13.0), stw = smoothstep(0.2, 0.0, length(gf)) * step(0.5, sr) * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uT * (2.0 + sr * 4.0) + sr * 30.0), 3.0));
      ir += vec3(stw) + vec3(1.0) * smoothstep(0.2, 0.0, r);
      iem = nc * nb * 0.8 + vec3(stw) * 2.4 + vec3(1.0, 0.95, 1.0) * smoothstep(0.24, 0.0, r) * 1.8;
    } else if (sty == 12) {   // brillo que late + tres destellos que orbitan
      iem = IC * (0.25 + 0.5 * bt) * smoothstep(0.3, 1.0, r);
      for (int k = 0; k < 3; k++) {
        float a2 = uT * 1.6 + float(k) * 2.0944 + s; vec2 q2 = abs(dI - vec2(cos(a2), sin(a2)) * rI * 0.8);
        float gl = max(0.0, 1.0 - (q2.x * q2.y) / (rI * rI * 0.0016) - length(q2) / (rI * 0.22));
        ir += vec3(gl); iem += vec3(1.0) * gl * 2.0;
      }
    }
  }
  if (sty == 13) {   // vórtice: espiral de dos colores que gira y late
    float an = atan(dI.y, dI.x), r = d / rI, sp = sin(an * 2.0 + r * 15.0 - uT * 5.0), band = smoothstep(-0.25, 0.55, sp);
    vec3 cc = mix(IC, uIris2, 0.5 + 0.5 * sin(r * 5.0 - uT * 2.2));
    ir = mix(vec3(0.02, 0.01, 0.04), cc, band * smoothstep(1.05, 0.3, r));
    iem = cc * band * (1.0 + 0.7 * sin(uT * 4.0)) * smoothstep(1.0, 0.25, r);
  } else if (sty == 14) {   // prisma: facetas de caleidoscopio con arcoíris que gira y destellos
    float an = atan(dI.y, dI.x), r = d / rI, sg = 6.28318 / 6.0, a2 = abs(mod(an + uT * 0.35, sg) - sg * 0.5) / sg;
    float fc = fract(r * 2.6 + a2 * 1.4), facet = step(0.5, fc), edge = 1.0 - smoothstep(0.0, 0.06, min(fc, 1.0 - fc));
    vec3 cc = mix(mix(IC, uIris2, facet), fhue(an / 6.28318 + r * 0.6 - uT * 0.12), 0.4);
    ir = cc * (0.6 + 0.4 * facet) + vec3(edge * 0.35);
    iem = cc * (0.5 + 0.6 * facet) * smoothstep(1.0, 0.35, r) + vec3(1.0) * edge * 0.6 + vec3(1.0) * pow(max(0.0, sin(uT * 2.6 + an * 3.0)), 24.0) * smoothstep(0.3, 0.9, r) * 2.2;
  }
  float pd = d - rI * (sty == 6 ? 0.3 : sty == 9 ? 0.24 : 0.4); vec3 pc = vec3(0.015, 0.01, 0.02);
  if (sty == 2 || sty == 12) { float hk = rI * 0.62 * (sty == 12 ? 0.85 + 0.25 * bt : 1.0); pd = fsdHeart(dI / hk + vec2(0.0, 0.5)) * hk; pc = sty == 12 ? uIris2 * 1.3 + 0.12 : vec3(0.07, 0.0, 0.03); }
  if (sty == 10 || sty == 11) pd = 1.0;
  if (sty == 3) { float an = atan(dI.x, dI.y); pd = d - rI * 0.52 * (0.42 + 0.58 * pow(abs(cos(2.5 * an)), 2.5)); pc = uIris2 * 1.3 + 0.2; }
  if (sty == 5) pd = (length(dI / vec2(rI * 0.14, rI * 0.82)) - 1.0) * rI * 0.14;
  if (sty == 8) { ir = mix(vec3(0.96, 0.97, 1.0), IC * 0.7 + 0.35, smoothstep(rI * 0.1, rI, d)); pd = 1.0; }
  ir = mix(ir, pc, 1.0 - aas(0.0, pd, aa));
  if (sty == 12) iem += pc * (1.0 - aas(0.0, pd, aa)) * (0.7 + 2.4 * bt);
  ir *= mix(0.42, 1.0, shd);
  ec = mix(ec, ir, 1.0 - aas(rI, d, aa));
  fEm += iem * (1.0 - aas(rI, d, aa)) * inside * mix(0.55, 1.0, shd);
  ec = mix(ec, vec3(1.0), 1.0 - aas(rI * 0.21, length((dI - vec2(0.3 * rI * s, 0.34 * rI)) * vec2(1.0, 0.85)), aa));
  ec = mix(ec, vec3(1.0), (1.0 - aas(rI * 0.085, length(dI - vec2(-0.32 * rI * s, -0.42 * rI)), aa)) * 0.85);
  if (sty == 1) ec = mix(ec, vec3(1.0), (1.0 - aas(rI * 0.065, length(dI - vec2(0.05 * rI * s, -0.62 * rI)), aa)) * 0.8);
  col = mix(col, ec, inside);
  // pliegue del párpado
  float cy = mix(yU0, yU, 0.35) + 0.0048;
  col = mix(col, col * vec3(0.7, 0.58, 0.58), (1.0 - aas(0.00042, abs(y - cy), aa)) * smoothstep(1.0, 0.45, abs(qn - 0.2)) * 0.75);
  // delineado superior que engorda hacia fuera y termina en rabillo
  float tl = lk * mix(0.0008, 0.0025, smoothstep(-0.9, 0.95, qn)), dd = y - yU;
  float liner = aas(-0.3 * tl, dd, aa) * (1.0 - aas(tl, dd, aa)) * (1.0 - aas(1.02, abs(qn), aa / hw));
  float wl = 0.62 * hw * uEyeB.w, tipX = hw + wl, tipY = baseC(1.0) + wl * 0.62;
  float a0 = 0.66 * hw, yTop0 = lidU(0.66, close) + lk * 0.0022;
  float wu = mix(yTop0, tipY, clamp((q - a0) / max(1e-5, tipX - a0), 0.0, 1.0));
  float wlo = q < hw ? lidU(qc, close) : mix(baseC(1.0), tipY, (q - hw) / max(1e-5, wl));
  float wing = aas(wlo, y, aa) * (1.0 - aas(wu, y, aa)) * aas(a0, q, aa) * (1.0 - aas(tipX, q, aa)) * step(0.001, uEyeB.w);
  col = mix(col, uLash, max(liner, wing));
  // pestañas: curvas (dos tramos), más largas hacia fuera; dos más saliendo del rabillo
  if (lk > 0.8) {
    float LL = uBrowS.w, best = 1.0;
    for (int i = 0; i < 9; i++) {
      float fi = float(i) / 8.0, qi = mix(-0.25, 0.97, fi), tli = mix(0.001, 0.003, smoothstep(-0.9, 0.95, qi));
      vec2 a = vec2(qi * hw, lidU(qi, close) + tli * 0.55);
      float an = mix(0.25, 1.05, fi) + close * 1.6;                       // ángulo desde la vertical, hacia fuera
      vec2 d1 = vec2(sin(an), cos(an)), d2 = vec2(sin(an + 0.55), cos(an + 0.55));
      float L = (0.0022 + 0.0042 * fi) * LL, h1, h2;
      float s1 = strokeD(vec2(q, y), a, d1, L * 0.55, h1), s2 = strokeD(vec2(q, y), a + d1 * L * 0.55, d2, L * 0.5, h2);
      best = min(best, min(s1 - mix(0.0009, 0.00055, h1), s2 - mix(0.00055, 0.00006, h2)));
    }
    if (uEyeB.w > 0.0) for (int i = 0; i < 2; i++) {
      float fi = float(i); vec2 a = vec2(hw * (1.0 + 0.35 * uEyeB.w * (0.4 + 0.5 * fi)), baseC(1.0) + 0.0018 + fi * 0.0012 * uEyeB.w);
      float an = 1.15 + 0.2 * fi + close * 0.8, L = (0.004 + 0.0012 * fi) * LL, h1, h2;
      vec2 d1 = vec2(sin(an), cos(an)), d2 = vec2(sin(an + 0.5), cos(an + 0.5));
      float s1 = strokeD(vec2(q, y), a, d1, L * 0.55, h1), s2 = strokeD(vec2(q, y), a + d1 * L * 0.55, d2, L * 0.5, h2);
      best = min(best, min(s1 - mix(0.00085, 0.0005, h1), s2 - mix(0.0005, 0.00006, h2)));
    }
    col = mix(col, uLash, 1.0 - aas(0.0, best, aa));
    for (int i = 0; i < 4; i++) {
      float qi = 0.3 + 0.2 * float(i); vec2 a = vec2(qi * hw, lidL(qi, squint));
      float h, sd = strokeD(vec2(q, y), a, normalize(vec2(0.35 + 0.25 * float(i), -1.0)), (0.0014 + 0.0005 * float(i)) * LL * 0.7, h);
      col = mix(col, uLash, (1.0 - aas(mix(0.00045, 0.00006, h), sd, aa)) * (1.0 - close));
    }
  }
  // línea inferior
  float dl = yLo - y, lw = 0.00028 + 0.00035 * smoothstep(-0.3, 1.0, qn);
  col = mix(col, mix(uLash, col, 0.3), aas(-0.0001, dl, aa) * (1.0 - aas(lw, dl, aa)) * smoothstep(-0.6, 0.2, qn) * inX * (1.0 - close));
  // ceja: cabeza redondeada, arco alto, cola afilada, con textura de pelo
  float bq0 = -1.05 * hw, bq1 = 1.32 * hw * uBrowT.w, t = (q - bq0) / (bq1 - bq0), tc = clamp(t, 0.0, 1.0);
  float by = baseC(0.0) + hU + uBrowS.x + raise;
  float yc = by + uBrowS.z * sin(3.14159 * pow(tc, 1.7)) - 0.0012 * tc - angry * (1.0 - tc) * (angry > 0.0 ? 0.0095 : 0.0085) + angry * (angry > 0.0 ? 0.003 : 0.0045) * tc;
  float T = uBrowS.y * mix(0.6, 1.0, sqrt(clamp(tc / 0.14, 0.0, 1.0))) * mix(1.0, mix(0.16, 0.62, uBrowT.x), smoothstep(0.5, 1.0, tc));
  float rough = uBrowT.z * 0.0011 * (sin(q * 5200.0) * 0.6 + sin(q * 2900.0 + 1.3) * 0.4);   // ceja poblada: borde irregular
  float yl = yc - T * 0.42 - rough * 0.6, yh = yc + T * 0.58 + rough;
  float rnd0 = (y - yc) / max(T, 1e-5) * 2.0;   // cabeza de la ceja redondeada
  float ends = aas(0.0, t - 0.05 * rnd0 * rnd0, 0.015) * (1.0 - aas(1.0, t, 0.02));
  ends *= 1.0 - uBrowT.y * (1.0 - aas(0.028, abs(t - 0.64), 0.01));   // corte en la ceja
  float bm = aas(yl, y, aa * 1.3) * (1.0 - aas(yh, y, aa * 1.3)) * ends;
  float hairs = 0.84 + 0.16 * sin((q * (1.0 - tc * 0.6) + (y - yl) * (0.9 - tc * 0.6)) * 3600.0);
  col = mix(col, uBrowC * hairs, bm * mix(0.78, 1.0, smoothstep(0.0, 0.22, t)));
  return col;
}
vec3 facePaint() {
  fEm = vec3(0.0);
  vec2 P = vec2(mix(-uFace.x, uFace.x, vFuv.x), mix(uFace.y, uFace.z, vFuv.y));
  vec3 col = mix(uSkin, texture2D(uFaceTex, clamp(vFuv, 0.0, 1.0)).rgb, vFw);
  float aa = max(fwidth(P.x), fwidth(P.y)) * 0.75;
  if (uGlowS.x > 0.5 && vFw > 0.01) {   // maquillaje legendario: máscara pintada (r = zona, g/b = fase y destellos), animada aquí
    vec4 gm = texture2D(uGlowTex, clamp(vFuv, 0.0, 1.0)); int md = int(uGlowS.x + 0.5); vec3 ge = vec3(0.0);
    if (md == 1) { float pu = 0.6 + 0.4 * sin(uT * 3.2); col = mix(col, uGlowA * 0.55 + 0.45, gm.r * 0.9); ge = uGlowA * gm.r * (1.0 + 1.8 * pu); }
    else if (md == 2) { float w = 0.5 + 0.5 * sin(uT * 3.0 - vFuv.y * 16.0 + vFuv.x * 5.0), fl = 0.8 + 0.2 * fn2(vec2(uT * 9.0, vFuv.x * 30.0)); col = mix(col, mix(uGlowA, vec3(1.0, 0.85, 0.4), 0.25 * w), gm.r * 0.95); ge = uGlowA * gm.r * (1.3 + 2.8 * w) * fl; }
    else if (md == 3) { float tw = pow(max(0.0, sin(uT * 2.4 + gm.g * 40.0)), 12.0); col = mix(col, mix(uGlowA, vec3(1.0), 0.5 + 0.3 * gm.b), gm.r); ge = uGlowA * gm.r * (0.8 + 0.4 * sin(uT * 2.0 + gm.g * 9.0)) + vec3(1.0) * gm.r * tw * 3.5; }
    else if (md == 5) { float fl = 0.5 + 0.5 * sin(uT * 2.2 - vFuv.y * 22.0 + vFuv.x * 4.0); col = mix(col, mix(uGlowA, vec3(1.0, 0.9, 0.5), 0.4 * fl), gm.r); ge = uGlowA * gm.r * (1.1 + 2.6 * fl) * (0.85 + 0.15 * fn2(vec2(uT * 7.0, vFuv.x * 40.0))); }
    else if (md == 6) { float fl = 0.5 + 0.5 * sin(uT * 3.6 + gm.g * 6.28); vec3 ac = mix(uGlowA, fhue(gm.g * 0.5 + uT * 0.06), 0.35); col = mix(col, ac, gm.r * (0.5 + 0.3 * fl)); ge = ac * gm.r * (0.5 + 1.5 * fl) + vec3(1.0) * gm.b * pow(max(0.0, sin(uT * 3.0 + gm.b * 60.0)), 10.0) * 3.0; }
    else { vec3 ac = mix(uGlowA, fhue(vFuv.x * 1.3 + vFuv.y * 0.9 - uT * 0.1), 0.65); col = mix(col, ac, gm.r * 0.72); ge = ac * gm.r * (0.8 + 0.5 * sin(uT * 1.8 + vFuv.x * 12.0)) + vec3(1.0) * gm.g * pow(max(0.0, sin(uT * 3.0 + gm.b * 60.0)), 10.0) * 3.0; }
    fEm += ge * vFw;
  }
  if (vFw > 0.01) {
    vec3 e0 = fEm;
    vec3 c2 = faceEye(col, P, -1.0, uLid.x, uLid.z, uGaze.xy, uBrow.x, uBrow.z, aa);
    c2 = faceEye(c2, P, 1.0, uLid.y, uLid.w, uGaze.zw, uBrow.y, uBrow.w, aa);
    col = mix(col, c2, vFw); fEm = e0 + (fEm - e0) * vFw;
  }
  return mix(col, vOvr.rgb, vOvr.a * uBoca.z);   // cerrada no se ven los dientes (asomaba una raya blanca)
}`;
function faceMaterial(fem, F, look, hs) {
  const E = hs.eye, hw = E.hw, C = c => new THREE.Color(c), ft = paintFaceTex(fem, F, look, hs);
  const U = {
    uFaceTex: { value: ft }, uSkin: { value: C(look.skin) },
    uIris: { value: C(F.eyes ?? 0x3a2a18) }, uLash: { value: C(F.lash ?? (fem ? 0x1a0a14 : F.brow !== undefined ? shade(F.brow, 0.75) : shade(look.hair?.color ?? 0x2a1a10, 0.35))) },
    uBrowC: { value: C(F.brow ?? shade(look.hair?.color ?? 0x2a1a10, 0.7)) }, uSclera: { value: C(0xe6e0d8) },
    uEyeA: { value: new THREE.Vector4(E.x, E.y, hw, hw * (fem ? 0.74 : 0.56) * (F.eyeOpen ?? 1)) },
    uEyeB: { value: new THREE.Vector4(hw * (fem ? 0.38 : 0.33) * (F.lowLid ?? 1), (fem ? 0.0028 : 0.0012) + 0.001 * (F.tilt ?? 0), hw * (fem ? 0.6 : 0.5) * (F.irisK ?? 1), F.liner ?? (fem ? 1 : 0)) },
    uLid: { value: new THREE.Vector4(0.2, 0.2, 0, 0) }, uGaze: { value: new THREE.Vector4(0, 0, 0, 0) }, uBrow: { value: new THREE.Vector4(0, 0, 0, 0) },
    uBrowS: { value: new THREE.Vector4((fem ? 0.0165 : 0.0115) - (F.browDrop ?? 0), (fem ? 0.0078 : 0.0085) * F.browThick, (fem ? 0.0042 : 0.0022) * (0.4 + F.browArch) / 1.1, F.lashLen ?? 1) },
    uFace: { value: new THREE.Vector4(FACE_UV.X, FACE_UV.Y0, FACE_UV.Y1, F.lineW ?? (fem ? 1 : 0.8)) },
    uIris2: { value: C(F.eyes2 ?? 0xe8b020) }, uIrisS: { value: new THREE.Vector4(F.irisStyle ?? 0, 0, 0, 0) },
    uBrowT: { value: new THREE.Vector4(F.browStraight ?? 0, F.browSlit ?? 0, F.browBushy ?? 0, F.browLen ?? 1) },
    uBoca: { value: new THREE.Vector4(0, 0, 0, 0) }, uBocaG: { value: new THREE.Vector4(0, 0, 0, 0) }, uBocaP: { value: new THREE.Vector4(hs.mw, hs.vm, look.beard?.type && look.beard.type !== 'none' && look.beard.type !== 'stubble' ? 0.45 : 1, 0) },
    uT: { value: 0 }, uGlowTex: { value: ft.userData.glow ?? BLACK_TEX }, uGlowS: { value: new THREE.Vector4(F.legMk ?? 0, 0, 0, 0) }, uGlowA: { value: C(F.shadow ?? 0x3affe0) },
  };
  const m = new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: GRAD_SOFT });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U); pielShader(sh);
    sh.vertexShader = 'attribute vec2 fuv; attribute vec4 fovr; attribute float ffw;\nvarying vec2 vFuv; varying vec4 vOvr; varying float vFw; uniform vec4 uFace, uBocaG, uBocaP;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vFuv = fuv; vOvr = fovr; vFw = ffw;
/* los gestos: uBocaG = (cuánto sube la comisura izquierda, la derecha, cuánto se abre hacia los lados, cuánto se juntan los labios) */
{ vec2 bp = vec2(mix(-uFace.x, uFace.x, fuv.x), mix(uFace.y, uFace.z, fuv.y)); float bl = bp.x < 0.0 ? -1.0 : 1.0, bx = abs(bp.x), bm = uBocaP.x, by = bp.y - uBocaP.y, bk = ffw * uBocaP.z;
  float com = exp(-(bx - bm) * (bx - bm) / 0.00026 - by * by / 0.0003), lab = (1.0 - smoothstep(bm, bm + 0.016, bx)) * exp(-by * by / 0.00036), sb = bl > 0.0 ? uBocaG.x : uBocaG.y;
  float mej = exp(-(bx - 0.056) * (bx - 0.056) / 0.0005 - (bp.y + 0.032) * (bp.y + 0.032) / 0.0004);
  transformed.y += bk * (com * sb + mej * max(sb, 0.0) * 0.55);
  transformed.x += bk * bl * (com * uBocaG.z - lab * bx * uBocaG.w);
  transformed.z += bk * (mej * max(sb, 0.0) * 0.6 - com * max(uBocaG.z, 0.0) * 0.5 + lab * uBocaG.w * 0.016); }`);
    sh.fragmentShader = FACE_GLSL + '\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= facePaint();').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += fEm;');
  };
  m.customProgramCacheKey = () => 'facePaint';
  return { mat: m, U };
}

/* piel del cuerpo con la sombra que la cabeza proyecta sobre el cuello (sigue el contorno de la mandíbula y se mueve con la cabeza) */
function neckShadowMaterial(skin, hs) {
  const U = { uFaceInv: { value: new THREE.Matrix4() }, uJaw: { value: hs.jaw.slice() }, uNeckSh: { value: new THREE.Color().setRGB(0.74, 0.55, 0.52) }, uSp: { value: 0 }, uBust: { value: 0 } };
  const m = new THREE.MeshToonMaterial({ color: skin, gradientMap: GRAD_SOFT });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U); pielShader(sh);
    sh.vertexShader = 'attribute float parte; varying vec3 vWPos, vPie;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvPie = vec3(uv, parte); vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = `varying vec3 vWPos, vPie; uniform mat4 uFaceInv; uniform float uJaw[13]; uniform vec3 uNeckSh;
float jawAt(float ax) { float f = clamp(ax / 0.01, 0.0, 11.999); int i = int(f); return mix(uJaw[i], uJaw[i + 1], fract(f)); }
` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  vec3 fp = (uFaceInv * vec4(vWPos, 1.0)).xyz; float ax = abs(fp.x), jy = jawAt(ax) + 0.004, dep = mix(0.034, 0.028, clamp(ax / 0.08, 0.0, 1.0));
  float nsh = (1.0 - smoothstep(jy - 0.002, jy, fp.y)) * smoothstep(jy - dep - 0.008, jy - dep + 0.002, fp.y) * smoothstep(-0.07, -0.02, fp.z) * (1.0 - smoothstep(0.075, 0.1, ax));
  diffuseColor.rgb *= mix(vec3(1.0), uNeckSh, nsh);
  { float pp = vPie.z, ps = vPie.y, ca = cos((vPie.x * 2.0 - 1.0) * 3.14159265), ro = 0.0;   // donde la piel es más delgada se ve más rosada: codos, rodillas, nudillos y yemas
    #define TG(x, m, w) exp(-0.5 * (x - m) * (x - m) / (w * w))
    if (pp > 0.5 && pp < 2.5) ro = 0.75 * TG(ps, -0.335, 0.026) * smoothstep(0.1, 0.9, -ca) + 0.6 * TG(ps, -0.725, 0.014) + 0.12 * TG(ps, -0.33, 0.03);
    else if (pp > 2.5 && pp < 4.5) ro = 0.6 * TG(ps, -0.5, 0.034) * smoothstep(0.2, 1.0, ca);
    else if (pp > 4.5) ro = 0.4 * TG(ps, 0.45, 0.04) + 0.35 * TG(ps, 0.76, 0.035) + 0.5 * smoothstep(0.86, 1.0, ps);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(1.0, 0.82, 0.78), ro); }`);
    bustShade(sh, {}, 1, [0.93, 0.84, 0.8]);
  };
  m.customProgramCacheKey = () => 'neckShadow';
  return { mat: m, U };
}

/* ---------- texturas de ropa por color (en caché) ---------- */
const _texC = {};
const cssC = c => typeof c === 'string' ? c : '#' + new THREE.Color(c).getHexString();
const cTex = (k, fn) => _texC[k] || (_texC[k] = fn());
const plaidTex = (c, rep = [2, 3]) => cTex('plaid' + c + rep, () => canvasTex(64, 64, g => { g.fillStyle = cssC(c); g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 20, 64, 10); g.fillRect(20, 0, 10, 64); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 48, 64, 4); g.fillRect(48, 0, 4, 64); g.fillStyle = 'rgba(255,220,80,.7)'; g.fillRect(0, 40, 64, 2); g.fillRect(40, 0, 2, 64); }, { repeat: rep }));
const sideStripeTex = (c, c2) => cTex('ss' + c + c2, () => canvasTex(64, 16, g => { g.fillStyle = cssC(c); g.fillRect(0, 0, 64, 16); g.fillStyle = cssC(c2); for (const x of [16, 48]) g.fillRect(x - 2.5, 0, 5, 16); }, { repeat: [1, 1] }));
const kneeSockTex = (c, c2) => cTex('ks' + c + c2, () => canvasTex(16, 64, g => { g.fillStyle = cssC(c); g.fillRect(0, 0, 16, 64); g.fillStyle = cssC(c2); g.fillRect(0, 33, 16, 4); g.fillRect(0, 40, 16, 4); }, { repeat: [1, 1] }));
const fishnetTex = () => cTex('net', () => canvasTex(64, 64, g => { g.strokeStyle = '#fff'; g.lineWidth = 8; for (const d of [-64, 0, 64]) { g.beginPath(); g.moveTo(d, 0); g.lineTo(d + 64, 64); g.stroke(); g.beginPath(); g.moveTo(d + 64, 0); g.lineTo(d, 64); g.stroke(); } }, { repeat: [14, 20] }));
/* corsé: ballenas verticales y cordones cruzados en el centro delantero (u = 0.5) */
const corsetTex = c => cTex('corset' + c, () => canvasTex(512, 256, g => {
  g.fillStyle = cssC(c); g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 3; for (let k = 0; k < 16; k++) { if (k === 8) continue; const x = k * 32; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.fillStyle = '#120c12'; g.fillRect(244, 0, 24, 256);
  g.strokeStyle = '#f2ece6'; g.lineWidth = 4; for (let y = 6; y < 256; y += 22) { g.beginPath(); g.moveTo(240, y); g.lineTo(272, y + 18); g.moveTo(272, y); g.lineTo(240, y + 18); g.stroke(); }
  g.fillStyle = '#d0d0d8'; for (let y = 6; y < 256; y += 22) for (const x of [238, 274]) { g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); }
}));
const SKIRTS = { skirt: { HL: 0.315, flare: 0.075, pleat: 0.045 }, skirtPlaid: { HL: 0.3, flare: 0.07, pleat: 0.04, plaid: true }, mini: { HL: 0.225, flare: 0.006, pleat: 0 }, faldaGalaxia: { HL: 0.3, flare: 0.085, pleat: 0.04, leg: ['galaxy', 0x2ad8ff, 8] }, faldaFuego: { HL: 0.3, flare: 0.08, pleat: 0.045, leg: ['fire', 0xffd040, 8] } };
/* legendarios: zapato base + efecto + color de brillo; barba [efecto, brillo, escala]; peinado: mechones base, efecto, aura y su caja [centro, radios] */
const SHOE_LEG = { botasInfierno: ['boot', 'lava', 0xff5a10], botasCromo: ['boot', 'chrome', 0xffffff], cristal: ['platform', 'crystal', 0xffffff], botasHolo: ['tallboots', 'holo', 0xffffff], zapasNeon: ['sneaker', 'neon', 0x3affd0], botasFuego: ['tallboots', 'fire', 0xffd040] };
const BEARD_LEG = { barbaFuego: ['fire', 0xffd040, 34], escarcha: ['crystal', 0xffffff, 40], barbaRayo: ['electric', 0x9ae8ff, 34] };
const LEG_HAIR = {
  furia: { base: 'furia', fx: 'chrome', sc: 30, k: 1.3, aura: 'spark', box: [0, 0.14, -0.03, 0.25, 0.36, 0.25] },
  trueno: { base: 'mohawk', fx: 'electric', sc: 26, aura: 'bolt', box: [0, 0.14, -0.05, 0.19, 0.38, 0.3] },
  galaxiaH: { base: 'longF', fx: 'galaxy', sc: 16, aura: 'star', box: [0, -0.1, -0.06, 0.26, 0.5, 0.26], shell: false, n: 90 },   // melenas grandes: solo nube de partículas (la cáscara se veía como burbuja)
  neonTw: { base: 'pigtails', fx: 'neon', sc: 24, aura: 'heart', box: [0, -0.08, -0.03, 0.36, 0.48, 0.24], shell: false, n: 80 },
  llamarada: { base: 'spiky', fx: 'fire', sc: 26, aura: 'spark', box: [0, 0.14, -0.03, 0.22, 0.34, 0.24] },
  fenixH: { base: 'ponytail', fx: 'fire', sc: 22, aura: 'spark', box: [0, 0.0, -0.1, 0.24, 0.42, 0.3], shell: false, n: 70 },
};
const SHOE_KIND = { boot: 'boot', chelsea: 'boot', sneaker: 'sneaker', hightops: 'sneaker', platform: 'platform', tallboots: 'platform' };
/* ---------- catálogo de ropa (regiones del cuerpo base) ---------- */
const inT = (m, y0, y1) => m.part === 0 && m.s >= y0 && m.s <= y1;
const inA = (m, s0, s1) => (m.part === 1 || m.part === 2) && m.s <= s0 && m.s >= s1;
const CALZA = m => inT(m, -0.2, 0.04) || inL(m, 0.12, -0.17);
const inL = (m, s0, s1) => (m.part === 3 || m.part === 4) && m.s <= s0 && m.s >= s1;
/* cuello redondo de polera: baja adelante y sube en la nuca (era un corte recto, como un cuello de tortuga) */
const cuello = m => Math.max(Math.abs(m.x) - 0.078, lerp(0.6, 0.562, clamp(0.5 + Math.cos(m.a) * 1.5, 0, 1)) + 5 * m.x * m.x - m.s);
const TOPS = {
  /* musculosa: escote bajo al centro (más adelante que atrás) que sube hasta pasar el hombro, y sisas que se abren
     del tirante a la axila. Los tirantes eran dos tiras verticales: trepaban por el cuello y dejaban un cuadrado en la nuca */
  tank: c => [{ clip: m => {
    if (m.part !== 0) return -1;
    const f = clamp(0.5 + Math.cos(m.a) * 1.5, 0, 1), ax = Math.abs(m.x);
    const smx = (a, b, k) => 0.5 * (a + b + Math.hypot(a - b, k)), v = 0.4 - m.s;   // máximo suave: sin él las esquinas del tirante salían en escalones
    const escote = smx(ax - 0.082, lerp(0.55, 0.474, f) + 4 * ax * ax - m.s, 0.03);   // tapa por fuera del escote o por debajo
    const sisa = 0.14 + 1.05 * (v + Math.hypot(v, 0.045)) - ax;
    return Math.min(escote, sisa, m.s + 0.03);
  }, inf: 0.006, color: c.color, tela: 'algodon', cae: 0.5 }],
  tee: c => [{ clip: m => m.part === 0 ? (m.s >= -0.07 ? Math.min(cuello(m), 0.05) : -1) : inA(m, 0.09, -0.16) ? 0.05 : -1, inf: m => m.part === 0 ? 0.008 : 0.008 + 0.007 * clamp(-m.s / 0.15, 0, 1), color: c.color, tela: 'algodon', cae: 1 }],   // la manga se abre apenas (era un globo)
  longsleeve: c => [{ clip: m => m.part === 0 ? (m.s >= -0.07 ? Math.min(cuello(m), 0.05) : -1) : inA(m, 0.09, -0.6) ? 0.05 : -1, inf: 0.009, color: c.color, tela: 'mangaLarga', cae: 1 }],
  jacket: c => [{ pred: m => inT(m, -0.09, 0.64) || inA(m, 0.09, -0.58), inf: m => m.part === 0 ? 0.012 : 0.012 + 0.01 * clamp((-m.s - 0.4) / 0.18, 0, 1), color: c.color, tela: 'sastre', cae: 1 }],
  crop: c => [{ clip: m => {   // top corto: cintura al aire, escote corazón y tirantes
    if (m.part !== 0) return -1;
    const f = clamp(0.5 + Math.cos(m.a) * 1.5, 0, 1), ax = Math.abs(m.x);
    const top = lerp(0.53, 0.496, f) + f * 0.006 * Math.exp(-((ax - 0.08) ** 2) / 0.0028) - f * 0.026 * Math.exp(-(m.x * m.x) / 0.0034);
    const smx = (a, b, k) => 0.5 * (a + b + Math.hypot(a - b, k)), v = 0.46 - m.s;   // máximo suave: redondea la esquina entre el tirante y el escote; v+ suave: la esquina exterior de la sisa
    const sisa = 0.106 + 1.05 * (v + Math.hypot(v, 0.03)) - ax, arriba = smx(ax - 0.088, top - m.s, 0.04);   // el tirante pasa por mitad del trapecio (pegado al cuello dejaba el cuello como una columna recta entre dos tiras)
    return Math.min(-smx(-arriba, -sisa, 0.016), m.s - 0.265);   // tirantes como los de la musculosa (la franja fina salía en zigzag)
  }, inf: 0.006, color: c.color, tela: 'peto', cae: 0.4 }],
  corset: c => [{ clip: m => {   // corsé: de la cadera al busto, hombros al aire
    if (m.part !== 0) return -1;
    const f = clamp(0.5 + Math.cos(m.a) * 1.5, 0, 1), ax = Math.abs(m.x);
    const top = lerp(0.52, 0.484, f) + f * 0.016 * Math.exp(-((ax - 0.07) ** 2) / 0.0012) - f * 0.024 * Math.exp(-(m.x * m.x) / 0.0005);
    return Math.min(top - m.s, m.s + 0.01);
  }, inf: 0.008, color: 0xffffff, map: corsetTex(c.color ?? 0x7a1020), tela: 'corset', cae: 0.4 }],
  /* chaqueta de cuero abierta: la abertura va recta hasta el pecho y se cierra en V bajo el cuello; las solapas son
     una franja de la propia chaqueta, doblada hacia afuera (eran dos cajas rígidas cruzadas sobre la polera) */
  leather: c => {
    const boca = () => 0.42, claro = new THREE.Color(c.color ?? 0x1d1d24).lerp(new THREE.Color(0xb8b8c4), 0.2).getHex();   // el mismo ángulo hasta el cuello: como el torso se angosta, la abertura sube en V
    return [
      { clip: m => m.part === 0 ? Math.min(m.s + 0.1, 0.602 - m.s, (Math.abs(m.a) - boca(m.s)) * 0.11) : m.part <= 2 ? Math.min(0.09 - m.s, m.s + 0.6) : -1, inf: m => m.part === 0 ? 0.011 : 0.009, color: c.color, tela: 'cuero', cae: 1 },
      { pred: m => inT(m, -0.05, 0.596) && Math.abs(m.a) < 0.85, inf: 0.006, color: 0xffffff, map: TX.skullTee, tela: 'algodon', cae: 1 },
      { clip: m => { if (m.part !== 0) return -1; const b = boca(m.s), an = 0.04 + 0.3 * clamp((m.s - 0.2) / 0.3, 0, 1) - 0.34 * clamp((m.s - 0.52) / 0.09, 0, 1), a = Math.abs(m.a); return Math.min((a - b + 0.03) * 0.11, (b + an - a) * 0.11, 0.596 - m.s, m.s - 0.19); }, inf: 0.016, color: claro, tela: 'solapa', cae: 1 },
    ];
  },
  // legendarios (leg = [efecto, color, brillo, escala])
  infernal: c => { const P = TOPS.leather(c); P[0].leg = ['lava', c.color ?? 0x1a0c08, vivo(c.accent, 0xff5a10), 9]; P[2].leg = ['lava', c.color ?? 0x1a0c08, 0xff5a10, 12]; return P; },
  /* armadura: peto más grueso en el pecho, hombreras y brazales (el relieve sale de inflar la cáscara) */
  cromo: c => [{ pred: m => inT(m, -0.07, 0.62) || inA(m, 0.09, -0.6), inf: m => m.part === 0 ? 0.011 + 0.013 * smooth(clamp((m.s - 0.29) / 0.06, 0, 1)) * (1 - smooth(clamp((m.s - 0.57) / 0.04, 0, 1))) : 0.01 + 0.014 * smooth(clamp((m.s + 0.17) / 0.07, 0, 1)) + 0.011 * smooth(clamp((-0.36 - m.s) / 0.04, 0, 1)), color: c.color, leg: ['armor', c.color ?? 0x8a92a6, vivo(c.accent, 0xffffff), 5] }],
  diamante: c => { const P = TOPS.corset({ color: 0xffffff }); P[0].leg = ['glitter', c.color ?? 0xc8c0f0, vivo(c.accent, 0xffffff), 1]; return P; },
  holoTop: c => { const P = TOPS.crop(c); P[0].leg = ['holo', c.color ?? 0xe8e0ff, vivo(c.accent, 0xffffff), 5]; return P; },
  neonTank: c => { const P = TOPS.tank(c); P[0].leg = ['neon', c.color ?? 0x0c0a16, vivo(c.accent, 0x3affd0), 5]; return P; },
  chaquetaNeon: c => { const P = TOPS.jacket(c); P[0].leg = ['neon', c.color ?? 0x14101e, c.accent ?? 0xff3a9a, 5]; return P; },
};
const BOTTOMS = {
  jeans: c => [{ pred: m => inT(m, -0.2, 0.075) || inL(m, 0.12, -0.955), inf: m => m.part === 0 ? 0.012 : 0.016 + 0.015 * clamp((-m.s - 0.55) / 0.4, 0, 1), color: c.color ?? 0x4a5f86, tela: 'jean' }],
  jeansRips: c => BOTTOMS.jeans(c),
  plaid: c => [{ pred: m => inT(m, -0.2, 0.075) || inL(m, 0.12, -0.955), inf: m => m.part === 0 ? 0.013 : 0.014 + 0.008 * clamp((-m.s - 0.55) / 0.4, 0, 1), color: 0xffffff, tela: 'tartan', c2: c.color ?? 0xb3242a }],
  pitillo: c => [{ pred: m => inT(m, -0.2, 0.08) || inL(m, 0.12, -0.955), inf: m => m.part === 0 ? 0.008 : 0.006, color: c.color ?? 0x161616, tela: 'elastica', c2: c.color2 ?? 0xff4a9a }],
  shortsF: c => [{ pred: m => inT(m, -0.2, 0.12) || inL(m, 0.12, -0.1), inf: m => m.part === 0 ? 0.008 : 0.009, color: c.color ?? 0x5a7ab0, tela: 'short' }],
  leatherPants: c => [{ pred: m => inT(m, -0.2, 0.075) || inL(m, 0.12, -0.955), inf: m => m.part === 0 ? 0.01 : 0.009, color: shade(c.color ?? 0x1a1a1e, 0.5), tela: 'cueroPant' }],
  shorts: c => [{ pred: m => inT(m, -0.2, 0.075) || inL(m, 0.12, -0.3), inf: m => m.part === 0 ? 0.014 : 0.016 + 0.02 * clamp(-m.s / 0.3, 0, 1), color: c.color, tela: 'algodon' }],
  skirt: c => [{ pred: CALZA, inf: 0.006, color: shade(c.color ?? 0x161616, 0.4), tela: 'media' }],   // bajo toda falda va una calza corta: hay cámaras bajas
  skirtPlaid: c => BOTTOMS.skirt(c), mini: c => BOTTOMS.skirt(c),
  magma: c => [{ ...BOTTOMS.jeans(c)[0], map: null, leg: ['lava', c.color ?? 0x1c0f0a, vivo(c.color2, 0xff6a1a), 8] }],
  tormenta: c => [{ ...BOTTOMS.leatherPants(c)[0], leg: ['electric', c.color ?? 0x10142a, vivo(c.color2, 0x6ad8ff), 6] }],
  pitilloHolo: c => [{ ...BOTTOMS.pitillo(c)[0], map: null, leg: ['holo', c.color ?? 0xe0d8ff, vivo(c.color2, 0xffffff), 6] }],
  faldaGalaxia: c => [{ pred: CALZA, inf: 0.006, color: 0x111111, leg: ['galaxy', c.color ?? 0x6a2ab8, vivo(c.color2, 0x2ad8ff), 8] }],
  faldaFuego: c => [{ pred: CALZA, inf: 0.006, color: 0x111111, leg: ['fire', c.color ?? 0x2a0805, vivo(c.color2, 0xffd040), 8] }],
  jeansGalaxia: c => [{ ...BOTTOMS.jeans(c)[0], map: null, leg: ['galaxy', c.color ?? 0x1a1050, vivo(c.color2, 0x3ad8ff), 8] }],
};
const LEGWEAR = {
  stockings: c => [{ pred: m => inL(m, -0.16, -0.985), inf: 0.003, color: 0xffffff, map: stripeTex(c.a ?? cssC(c.color ?? 0x62e83c), c.b ?? cssC(c.color2 ?? 0x111111), 8, [1, 4]) }],
  red: c => [{ pred: m => inT(m, -0.2, 0.05) || inL(m, 0.12, -0.985), inf: 0.0025, color: c.color ?? 0x111111, map: fishnetTex(), sheer: true }],
  calcetas: c => [{ pred: m => inL(m, -0.5, -0.985), inf: 0.004, color: 0xffffff, map: kneeSockTex(c.color ?? 0xffffff, c.color2 ?? 0x111111) }],
  tights: c => [{ pred: m => inT(m, -0.2, 0.05) || inL(m, 0.12, -0.985), inf: 0.003, color: c.color ?? 0x161616 }],
  socks: c => [{ pred: m => inL(m, -0.84, -0.985), inf: 0.004, color: c.color ?? 0xffffff }],
  brillantina: c => [{ ...LEGWEAR.tights(c)[0], leg: ['glitter', c.color ?? 0x2a1640, vivo(c.color2, 0xffc8f0), 1] }],
  redNeon: c => [{ ...LEGWEAR.red(c)[0], leg: ['neon', c.color ?? 0xff3a9a, vivo(c.color2, 0x3ad8ff), 5] }],
  mediasRayo: c => [{ ...LEGWEAR.tights(c)[0], leg: ['electric', c.color ?? 0x10142a, vivo(c.color2, 0x6ad8ff), 4] }],
};

/* ---------- tatuajes: diseños dibujados en un lienzo de 256 px (tinta + color de relleno) ---------- */
const TINK = '#1a1018';
const inkP = (g, p, fill, lw = 9) => { if (fill) { g.fillStyle = fill; g.fill(p); } g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = lw; g.strokeStyle = TINK; g.stroke(p); };
const TAT_DRAW = {
  calavera: (g, c) => {
    const p = new Path2D(); p.arc(128, 104, 72, Math.PI * 0.85, Math.PI * 0.15); p.lineTo(176, 168); p.lineTo(168, 206); p.lineTo(88, 206); p.lineTo(80, 168); p.closePath(); inkP(g, p, c);
    g.fillStyle = TINK; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 30, 118, 21, 24, s * 0.2, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(128, 140); g.lineTo(117, 163); g.lineTo(139, 163); g.closePath(); g.fill();
    g.lineWidth = 6; g.strokeStyle = TINK; for (const x of [106, 120, 136, 150]) { g.beginPath(); g.moveTo(x, 182); g.lineTo(x, 206); g.stroke(); }
    g.beginPath(); g.moveTo(92, 182); g.lineTo(164, 182); g.stroke();
  },
  llamas: (g, c) => {
    const flame = (x, w, h, col) => { const p = new Path2D(); p.moveTo(x - w, 240); p.bezierCurveTo(x - w * 1.3, 240 - h * 0.45, x - w * 0.1, 240 - h * 0.6, x + w * 0.15, 240 - h); p.bezierCurveTo(x + w * 0.2, 240 - h * 0.6, x + w * 1.3, 240 - h * 0.5, x + w, 240); p.closePath(); inkP(g, p, col, 7); };
    flame(80, 46, 150, c); flame(176, 46, 170, c); flame(128, 58, 225, c);
    flame(128, 28, 110, '#ffd23a'); flame(84, 20, 70, '#ffd23a'); flame(172, 20, 80, '#ffd23a');
  },
  tribal: (g, c) => {
    const blade = P => { const p = new Path2D(); p.moveTo(...P[0]); p.bezierCurveTo(...P[1], ...P[2], ...P[3]); p.bezierCurveTo(...P[4], ...P[5], ...P[0]); inkP(g, p, c, 3); };
    blade([[128, 18], [206, 70], [192, 156], [128, 238], [152, 150], [162, 82]]);
    blade([[128, 18], [50, 70], [64, 156], [128, 238], [104, 150], [94, 82]]);
    blade([[22, 120], [76, 84], [112, 108], [128, 132], [98, 124], [66, 112]]);
    blade([[234, 120], [180, 84], [144, 108], [128, 132], [158, 124], [190, 112]]);
  },
  serpiente: (g, c) => {
    const p = new Path2D(); p.moveTo(70, 238); p.bezierCurveTo(210, 200, 36, 146, 150, 112); p.bezierCurveTo(212, 92, 172, 54, 124, 54);
    g.lineCap = 'round'; g.lineWidth = 34; g.strokeStyle = TINK; g.stroke(p); g.lineWidth = 22; g.strokeStyle = c; g.stroke(p);
    g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.4)'; g.setLineDash([5, 10]); g.stroke(p); g.setLineDash([]);
    const h = new Path2D(); h.ellipse(106, 52, 27, 18, -0.2, 0, 7); inkP(g, h, c, 7);
    g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(98, 45, 5.5, 0, 7); g.fill(); g.fillStyle = TINK; g.fillRect(97, 41, 2.5, 8);
    g.strokeStyle = '#d8262b'; g.lineWidth = 4; g.beginPath(); g.moveTo(80, 58); g.lineTo(60, 64); g.lineTo(50, 58); g.moveTo(60, 64); g.lineTo(52, 72); g.stroke();
  },
  estrellas: (g, c) => {
    for (const [x, y, r] of [[128, 96, 64], [60, 196, 34], [196, 188, 28]]) { const p = new Path2D(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? r * 0.45 : r; k ? p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : p.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); inkP(g, p, c, 7); }
  },
  corazon: (g, c) => {
    const p = new Path2D(); p.moveTo(128, 222); p.bezierCurveTo(40, 160, 20, 100, 56, 64); p.bezierCurveTo(88, 34, 122, 52, 128, 82); p.bezierCurveTo(134, 52, 168, 34, 200, 64); p.bezierCurveTo(236, 100, 216, 160, 128, 222); p.closePath(); inkP(g, p, c);
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(80, 90, 12, 22, -0.6, 0, 7); g.fill();
    const b = new Path2D(); b.moveTo(22, 122); b.lineTo(234, 122); b.lineTo(220, 142); b.lineTo(234, 162); b.lineTo(22, 162); b.lineTo(36, 142); b.closePath(); inkP(g, b, '#f4ecd8', 6);
    g.fillStyle = TINK; g.font = '34px Bangers, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ROCK', 128, 144);
  },
  rosa: (g, c) => {
    const leaf = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); const p = new Path2D(); p.moveTo(0, 0); p.quadraticCurveTo(30, -26, 70, 0); p.quadraticCurveTo(30, 26, 0, 0); inkP(g, p, '#3a9a3a', 6); g.restore(); };
    g.lineWidth = 9; g.strokeStyle = TINK; g.beginPath(); g.moveTo(128, 150); g.quadraticCurveTo(118, 200, 132, 242); g.stroke();
    leaf(126, 186, 0.45); leaf(130, 200, Math.PI - 0.5);
    const o = new Path2D(); o.arc(128, 100, 64, 0, 7); inkP(g, o, c);
    g.lineWidth = 6; g.strokeStyle = TINK; for (const [r, a0, a1] of [[46, 3.6, 6.9], [32, 0.4, 3.9], [19, 3.0, 6.3], [8, 0, 5]]) { g.beginPath(); g.arc(128, 100, r, a0, a1); g.stroke(); }
  },
  murcielago: (g, c) => {
    const p = new Path2D(); p.moveTo(116, 96); p.lineTo(120, 72); p.lineTo(128, 88); p.lineTo(136, 72); p.lineTo(140, 96);
    p.quadraticCurveTo(190, 66, 246, 86); p.quadraticCurveTo(222, 108, 228, 142); p.quadraticCurveTo(202, 124, 188, 152); p.quadraticCurveTo(170, 132, 150, 160); p.quadraticCurveTo(140, 172, 128, 190);
    p.quadraticCurveTo(116, 172, 106, 160); p.quadraticCurveTo(86, 132, 68, 152); p.quadraticCurveTo(54, 124, 28, 142); p.quadraticCurveTo(34, 108, 10, 86); p.quadraticCurveTo(66, 66, 116, 96); p.closePath(); inkP(g, p, c, 7);
    g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 8, 108, 4, 0, 7); g.fill(); }
  },
  golondrina: (g, c) => {
    const w2 = new Path2D(); w2.moveTo(118, 118); w2.quadraticCurveTo(90, 172, 38, 204); w2.quadraticCurveTo(100, 184, 142, 132); w2.closePath(); inkP(g, w2, c, 7);
    const body = new Path2D(); body.moveTo(58, 108); body.quadraticCurveTo(90, 84, 130, 110); body.quadraticCurveTo(172, 132, 216, 198); body.lineTo(186, 170); body.lineTo(196, 216); body.quadraticCurveTo(150, 162, 100, 148); body.quadraticCurveTo(64, 138, 58, 108); body.closePath(); inkP(g, body, c, 7);
    const belly = new Path2D(); belly.moveTo(74, 128); belly.quadraticCurveTo(110, 152, 152, 154); belly.quadraticCurveTo(110, 132, 90, 120); belly.closePath(); inkP(g, belly, '#f4ecd8', 4);
    const wing = new Path2D(); wing.moveTo(118, 116); wing.quadraticCurveTo(150, 38, 238, 28); wing.quadraticCurveTo(190, 80, 168, 132); wing.closePath(); inkP(g, wing, c, 7);
    g.fillStyle = '#d8262b'; g.beginPath(); g.arc(72, 114, 8, 0, 7); g.fill(); g.fillStyle = TINK; g.beginPath(); g.arc(78, 104, 4, 0, 7); g.fill();
    g.beginPath(); g.moveTo(60, 104); g.lineTo(40, 110); g.lineTo(60, 114); g.fill();
  },
  // legendarios: el relleno de color brilla y late (ver tatMat)
  dragon: (g, c) => {   // dragón enroscado con púas en el lomo y llamarada
    const B = [[40, 230], [230, 220], [230, 120], [130, 128], [40, 136], [40, 60], [150, 52]];
    const cub = (P0, P1, P2, P3, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * P0[k] + 3 * u * u * t * P1[k] + 3 * u * t * t * P2[k] + t * t * t * P3[k]); };
    const at = t => t < 0.5 ? cub(B[0], B[1], B[2], B[3], t * 2) : cub(B[3], B[4], B[5], B[6], t * 2 - 1);
    for (let k = 1; k < 14; k++) {
      const t = k / 14, p = at(t), q = at(t + 0.01), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, w = 20 - t * 8;
      const sp = new Path2D(); sp.moveTo(p[0] - dx / L * 9, p[1] - dy / L * 9); sp.lineTo(p[0] + dy / L * w * 1.5, p[1] - dx / L * w * 1.5); sp.lineTo(p[0] + dx / L * 9, p[1] + dy / L * 9); sp.closePath(); inkP(g, sp, '#ffd23a', 5);
    }
    const body = new Path2D(); body.moveTo(...B[0]); body.bezierCurveTo(...B[1], ...B[2], ...B[3]); body.bezierCurveTo(...B[4], ...B[5], ...B[6]);
    g.lineCap = 'round'; g.lineWidth = 38; g.strokeStyle = TINK; g.stroke(body); g.lineWidth = 26; g.strokeStyle = c; g.stroke(body);
    g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.45)'; g.setLineDash([4, 9]); g.stroke(body); g.setLineDash([]);
    const h = new Path2D(); h.moveTo(140, 36); h.lineTo(196, 40); h.lineTo(214, 56); h.lineTo(188, 62); h.lineTo(204, 74); h.lineTo(150, 74); h.closePath(); inkP(g, h, c, 7);
    const horn = new Path2D(); horn.moveTo(150, 40); horn.quadraticCurveTo(140, 10, 112, 8); horn.quadraticCurveTo(136, 22, 140, 44); inkP(g, horn, '#f4ecd8', 5);
    g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(172, 50, 5, 0, 7); g.fill(); g.fillStyle = TINK; g.fillRect(171, 46, 2.5, 8);
    const fl = new Path2D(); fl.moveTo(206, 62); fl.quadraticCurveTo(236, 50, 252, 66); fl.quadraticCurveTo(236, 70, 248, 84); fl.quadraticCurveTo(228, 80, 206, 70); fl.closePath(); inkP(g, fl, '#ff8a2a', 5);
  },
  fenix: (g, c) => {   // fénix con alas de fuego abiertas y cola de llamas
    const feather = (x0, y0, ang, len, w, col) => { g.save(); g.translate(x0, y0); g.rotate(ang); const p = new Path2D(); p.moveTo(0, 0); p.bezierCurveTo(w, -len * 0.3, w * 0.6, -len * 0.75, 0, -len); p.bezierCurveTo(-w * 0.2, -len * 0.7, -w * 0.9, -len * 0.35, 0, 0); inkP(g, p, col, 5); g.restore(); };
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) feather(128 + s * 14, 120, s * (0.55 + k * 0.28), 92 - k * 9, 26, k % 2 ? '#ffd23a' : c);
    for (let k = -2; k <= 2; k++) feather(128, 150, Math.PI + k * 0.28, 86 - Math.abs(k) * 10, 20, k % 2 ? c : '#ffd23a');
    const b = new Path2D(); b.ellipse(128, 128, 22, 34, 0, 0, 7); inkP(g, b, c, 7);
    const hd = new Path2D(); hd.arc(128, 86, 15, 0, 7); inkP(g, hd, c, 7);
    const bk = new Path2D(); bk.moveTo(122, 92); bk.lineTo(128, 108); bk.lineTo(134, 92); bk.closePath(); inkP(g, bk, '#ffd23a', 4);
    for (const s of [-1, 1]) feather(128 + s * 4, 74, s * 0.4, 30, 9, '#ffd23a');
    g.fillStyle = TINK; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 6, 84, 2.6, 0, 7); g.fill(); }
  },
  mariposaT: (g, c) => {   // mariposa con alas grandes y manchas claras
    const wing = (s, up) => { const p = new Path2D(); if (up) { p.moveTo(128, 120); p.bezierCurveTo(128 + s * 40, 30, 128 + s * 120, 20, 128 + s * 112, 80); p.bezierCurveTo(128 + s * 108, 112, 128 + s * 60, 124, 128, 124); } else { p.moveTo(128, 128); p.bezierCurveTo(128 + s * 90, 126, 128 + s * 100, 190, 128 + s * 66, 214); p.bezierCurveTo(128 + s * 40, 230, 128 + s * 14, 190, 128, 132); } p.closePath(); inkP(g, p, c, 7); };
    for (const s of [-1, 1]) { wing(s, true); wing(s, false); }
    for (const s of [-1, 1]) for (const [dx, y, r] of [[50, 70, 13], [76, 92, 7], [58, 176, 10]]) { const p = new Path2D(); p.arc(128 + s * dx, y, r, 0, 7); inkP(g, p, 'rgba(255,255,255,.9)', 4); }
    const bd = new Path2D(); bd.ellipse(128, 132, 9, 48, 0, 0, 7); inkP(g, bd, '#2a1a3a', 6);
    g.lineWidth = 5; g.strokeStyle = TINK; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128, 90); g.quadraticCurveTo(128 + s * 10, 52, 128 + s * 30, 44); g.stroke(); g.fillStyle = TINK; g.beginPath(); g.arc(128 + s * 30, 44, 5, 0, 7); g.fill(); }
  },
  lunaT: (g, c) => {   // luna creciente con estrellas en el hueco
    const t = nuevoLienzo(256, 256); const q = t.getContext('2d');
    q.fillStyle = TINK; q.beginPath(); q.arc(116, 128, 94, 0, 7); q.fill(); q.fillStyle = c; q.beginPath(); q.arc(116, 128, 86, 0, 7); q.fill();
    q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(160, 100, 74, 0, 7); q.fill();
    q.globalCompositeOperation = 'source-atop'; q.lineWidth = 9; q.strokeStyle = TINK; q.beginPath(); q.arc(160, 100, 78, 0, 7); q.stroke();
    q.fillStyle = 'rgba(255,255,255,.45)'; q.beginPath(); q.ellipse(56, 150, 9, 30, 0.3, 0, 7); q.fill();
    g.drawImage(t, 0, 0);
    for (const [x, y, r] of [[186, 92, 26], [214, 160, 15], [160, 136, 10]]) { const p = new Path2D(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q2 = k % 2 ? r * 0.45 : r; k ? p.lineTo(x + Math.cos(a) * q2, y + Math.sin(a) * q2) : p.moveTo(x + Math.cos(a) * q2, y + Math.sin(a) * q2); } p.closePath(); inkP(g, p, '#ffd23a', 5); }
  },
};
TAT_DRAW.calaveraFuego = (g, c) => {   // calavera de hueso envuelta en llamas (las llamas brillan)
  g.save(); g.translate(0, 8); TAT_DRAW.llamas(g, c); g.restore();
  g.save(); g.translate(128, 126); g.scale(0.72, 0.72); g.translate(-128, -128); TAT_DRAW.calavera(g, '#f4ecd8'); g.restore();
};
TAT_DRAW.rosaNeon = (g, c) => {   // rosa con destellos alrededor
  TAT_DRAW.rosa(g, c);
  for (const [x, y, r] of [[42, 46, 16], [214, 58, 12], [206, 170, 14], [50, 168, 10]]) { const p = new Path2D(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = k % 2 ? r * 0.3 : r; k ? p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : p.moveTo(x + q, y); } p.closePath(); inkP(g, p, c, 4); }
};
const TAT_LEG = new Set(['dragon', 'fenix', 'mariposaT', 'lunaT', 'calaveraFuego', 'rosaNeon']);
const tatTex = (d, c) => cTex('tat' + d + c, () => canvasTex(256, 256, g => TAT_DRAW[d](g, cssC(c))));
const _tatM = {};
const tatMat = (d, c) => _tatM[d + c] || (_tatM[d + c] = (() => {
  const m = new THREE.MeshToonMaterial({ map: tatTex(d, c), gradientMap: GRAD_SOFT, transparent: true, alphaTest: 0.03, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  if (TAT_LEG.has(d)) {   // legendario: el color brilla con una onda que recorre el dibujo
    m.onBeforeCompile = sh => { sh.uniforms.uLT = LEG_T; sh.fragmentShader = 'uniform float uLT;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec4 tc = texture2D(map, vMapUv); float w = 0.5 + 0.5 * sin(uLT * 3.0 - vMapUv.y * 9.0); totalEmissiveRadiance += tc.rgb * tc.a * (0.6 + 2.2 * w); }'); };
    m.customProgramCacheKey = () => 'tatLeg';
  }
  return m;
})());
/* zonas del cuerpo: parte de la malla base, altura s, ángulo a (0 = adelante, + = izquierda del personaje), radio del dibujo */
const TAT_SPOT = {
  brazoI: { part: 1, s: -0.15, a: 1.35, R: 0.066 }, brazoD: { part: 2, s: -0.15, a: -1.35, R: 0.066 },
  antebrazoI: { part: 1, s: -0.47, a: 0.8, R: 0.046 }, antebrazoD: { part: 2, s: -0.47, a: -0.8, R: 0.046 },
  pecho: { part: 0, s: 0.43, a: 0.5, R: 0.07 }, espalda: { part: 0, s: 0.38, a: Math.PI, R: 0.11 }, cuello: { part: 0, s: 0.676, a: 1.35, R: 0.028 },
  manoI: { part: 1, s: -0.685, a: 1.57, R: 0.028 }, manoD: { part: 2, s: -0.685, a: -1.57, R: 0.028 },
  clavicula: { part: 0, s: 0.525, a: 0.45, R: 0.04 }, musloI: { part: 3, s: -0.3, a: 1.1, R: 0.065 }, musloD: { part: 4, s: -0.3, a: -1.1, R: 0.065 },
};
/* calcomanía: cáscara de la piel alrededor del punto elegido, con UV proyectadas en el plano tangente (arriba = hacia la cabeza) */
function tatCenter(src, S) {
  const P = src.geo.attributes.position, N = src.geo.attributes.normal; let best = 0, bd = 1e9;
  src.meta.forEach((m, i) => { if (m.part !== S.part) return; const d = (m.s - S.s) ** 2 + (wrapA(m.a - S.a) * 0.06) ** 2; if (d < bd) { bd = d; best = i; } });
  return { c: V().fromBufferAttribute(P, best), n: V().fromBufferAttribute(N, best).normalize() };
}
function decalGeo(src, S) {
  const P = src.geo.attributes.position, N = src.geo.attributes.normal, { c, n } = tatCenter(src, S);
  const e2 = V(0, 1, 0).addScaledVector(n, -n.y).normalize(), e1 = V().crossVectors(e2, n), R = S.R, inside = new Set(), pp = V(), nn = V();
  for (let i = 0; i < P.count; i++) { if (src.meta[i].part !== S.part) continue; pp.fromBufferAttribute(P, i); nn.fromBufferAttribute(N, i); if (pp.distanceTo(c) < R * 1.15 && nn.dot(n) > 0.15) inside.add(src.meta[i]); }
  const g = shellGeo(src, m => inside.has(m), 0.0016).geo, Q = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < Q.count; i++) { pp.fromBufferAttribute(Q, i).sub(c); uv.setXY(i, 0.5 + pp.dot(e1) / (2 * R), 0.5 + pp.dot(e2) / (2 * R)); }
  return g;
}

/* el hueso ayudante del hombro: está donde el brazo y gira la mitad que él (cuerpo.js). Se acomoda solo cada vez que se
   calculan las matrices, así que nadie tiene que acordarse de moverlo */
class HuesoMedio extends THREE.Bone {
  constructor(brazo) { super(); this.brazo = brazo; this.position.copy(brazo.position); }
  updateMatrix() { if (this.brazo) this.quaternion.identity().slerp(this.brazo.quaternion, 0.5); super.updateMatrix(); }
}
const M_CUERO = () => toon(0x18141a, { side: THREE.DoubleSide });
class Rocker {
  constructor(cfg, kind = 'guitar') {
    const antes = CONTORNO; CONTORNO = true;
    try { this.arma(cfg, kind); } finally { CONTORNO = antes; }
  }
  arma(cfg, kind) {
    cfg = normalizeLook(cfg); this.cfg = cfg; this.kind = kind; this.seed = R() * 10;
    const fem = this.fem = cfg.body === 'f';
    const b = this.b = { ...BASE_BUILD[cfg.body], ...(cfg.build || {}) };
    const F = this.F = faceParams(cfg.body, cfg.face || {});
    const acc = cfg.acc || {}, hairCfg = cfg.hair || { style: 'bald', color: 0x222222 };
    const root = this.root = new THREE.Group(); this.base = V(); this.baseYaw = 0; this.side = 0;
    this.Lup = L_UP; this.Lfo = L_FO; this.Lth = L_TH; this.Lsh = L_SH;
    const shoeLeg = SHOE_LEG[cfg.shoes?.type], shoeT = shoeLeg ? shoeLeg[0] : cfg.shoes?.type || 'boot', shoeK = SHOE_KIND[shoeT] || 'boot';
    this.ankleH = shoeK === 'platform' ? 0.165 : 0.09;
    this.hipRest = 0.97 + (this.ankleH - 0.09);
    const sw = b.sw, hip = b.hip, waist = b.waist, chest = b.chest;

    /* ---------- esqueleto ---------- */
    const bone = (par, x, y, z) => { const o = new THREE.Bone(); o.position.set(x, y, z); if (par) par.add(o); return o; };
    const hips = bone(null, 0, this.hipRest, 0); root.add(hips);
    const spine = bone(hips, 0, 0.06, 0), chestB = bone(spine, 0, 0.3, 0), neck = bone(chestB, 0, 0.29, 0), head = bone(neck, 0, 0.09 + (b.neck ?? 0), 0.01), jaw = bone(head, 0, 0.117, -0.028);
    const ua = [], fa = [], th = [], sh = [];
    for (const s of [1, -1]) { const u = bone(chestB, s * sw * (b.shX ?? 0.95), 0.2 + (b.shY ?? 0), 0); ua.push(u); fa.push(bone(u, 0, -L_UP, 0)); const t = bone(hips, s * hip * 0.56, -0.02, 0); th.push(t); sh.push(bone(t, 0, -L_TH, 0)); }
    // manos: hueso de muñeca + 3 falanges por dedo (posiciones de reposo sacadas de la malla base)
    const src = this.src = cuerpoDe(fem, b, this.hipRest);
    const handB = [], fingB = [], twB = [];
    for (let i = 0; i < 2; i++) {
      const H = src.hand[i], tw = bone(fa[i], 0, -L_FO, 0), hb = bone(tw, 0, 0, 0); twB.push(tw); handB.push(hb); const fl = [];
      for (const J of H.fingers) { let par = hb, prev = H.wrist; const ch = []; for (const p of J) { const o = bone(par, p.x - prev.x, p.y - prev.y, p.z - prev.z); ch.push(o); par = o; prev = p; } fl.push(ch); }
      fingB.push(fl);
    }
    Object.assign(this, { hips, spine, chest: chestB, neck, head, jaw, ua, fa, th, sh, handB, fingB, twB });
    this.body = hips;
    const torso = this.torso = new THREE.Group(); torso.position.y = -0.3; chestB.add(torso);   // espacio "torso" clásico (hombros en y=0.5)
    const face = this.face = new THREE.Group(); face.position.y = 0.135; head.add(face);
    root.updateMatrixWorld(true);
    this.skel = new THREE.Skeleton([hips, spine, chestB, neck, head, jaw, ua[0], fa[0], ua[1], fa[1], th[0], sh[0], th[1], sh[1], ...[0, 1].flatMap(i => [twB[i], handB[i], ...fingB[i].flat()]), ...ua.map(u => { const m = new HuesoMedio(u); chestB.add(m); m.updateMatrixWorld(true); return m; })]); this._I = new THREE.Matrix4();
    const faceBind = face.getWorldPosition(V());

    this.auraQ = [];   // auras legendarias: se crean al final, cuando todos los huesos están enlazados
    const M = this.M = {
      skin: toon(cfg.skin, { gradientMap: GRAD_SOFT }), skinD: toon(shade(cfg.skin, 0.8), { gradientMap: GRAD_SOFT }), hair: hairMat(new THREE.Color(hairCfg.color).lerp(new THREE.Color(hairCfg.color2 ?? hairCfg.color), 0.5).getHex(), {}, 0), hairS: hairMat(hairCfg.color), hair2: hairMat(hairCfg.color2 || hairCfg.color),
      white: toon(0xf8f5ee), iris: toon(F.eyes || 0x3a2a18), pupil: new THREE.MeshBasicMaterial({ color: 0x050505 }), spec: new THREE.MeshBasicMaterial({ color: 0xffffff }),
      brow: toon(F.brow ?? shade(hairCfg.color, 0.6)), metal: pulido(0xc9ccd6), gold: pulido(0xd9a63a), leather: toon(0x18141a),
      shoe: shoeLeg ? legMat(shoeLeg[1], cfg.shoes.color ?? 0x1a1a1a, shoeLeg[2], { scale: 16, side: THREE.FrontSide }) : toon(cfg.shoes?.color ?? 0x1a1a1a), sole: shoeLeg?.[1] === 'crystal' ? legMat('crystal', 0x9ad8ff, 0xffffff, { scale: 24, side: THREE.FrontSide }) : toon(shoeK === 'platform' ? 0x241a2e : shoeK === 'sneaker' ? 0xf2efe6 : 0x2a2a2a),
    };

    /* ---------- cuerpo + ropa (cáscaras de la malla base) ---------- */
    const pieces = [];
    const add = list => { if (list) pieces.push(...list); };
    add(TOPS[cfg.top?.type]?.(cfg.top)); add(BOTTOMS[cfg.bottom?.type]?.(cfg.bottom || {})); if (cfg.legwear) add(LEGWEAR[cfg.legwear.type]?.(cfg.legwear));
    const shC = cfg.shoes?.color ?? 0x1a1a1a, isLeg = m => m.part === 3 || m.part === 4, shL = shoeLeg ? [shoeLeg[1], shC, shoeLeg[2], 16] : null;
    // caña de la bota: sigue a la tibia (articula en el tobillo)
    if (shoeT === 'boot' || shoeT === 'chelsea') pieces.push({ pred: m => inL(m, -0.8, -0.995), inf: m => 0.014 + 0.006 * smooth(clamp((-m.s - 0.8) / 0.12, 0, 1)), color: shC, leg: shL });
    const cana = (y0, y1, g) => {   // ojeteras y lengüeta de la caña, y su borde acolchado
      const inf = m => 0.014 + 0.006 * smooth(clamp((-m.s - 0.8) / 0.12, 0, 1)), aa = m => Math.abs(m.a);
      pieces.push({ clip: m => isLeg(m) ? Math.min((aa(m) - 0.24) * 0.055, (0.78 - aa(m)) * 0.055, y0 - 0.012 - m.s, m.s - y1) : -1, inf: m => inf(m) + 0.0034, color: shC, leg: shL });
      pieces.push({ clip: m => isLeg(m) ? Math.min((0.3 - aa(m)) * 0.055, y0 + 0.004 - m.s, m.s - y1) : -1, inf: m => inf(m) + 0.0012, color: shade(shC, 0.6) });
      pieces.push({ clip: m => isLeg(m) ? g - Math.abs(m.s - y0 + g) : -1, inf: m => inf(m) + 0.0045, color: shoeT === 'hightops' ? 0xf2efe6 : shade(shC, 0.75) });
    };
    const larga = ['jeans', 'jeansRips', 'plaid', 'magma', 'jeansGalaxia'].includes(cfg.bottom?.type);   // el pantalón largo tapa la caña
    if (shoeT === 'boot' && !larga) cana(-0.805, -0.99, 0.0085);
    if (shoeT === 'chelsea' && !larga) pieces.push({ pred: m => inL(m, -0.83, -0.99) && Math.abs(Math.sin(m.a)) > 0.78, inf: m => 0.0168 + 0.006 * smooth(clamp((-m.s - 0.8) / 0.12, 0, 1)), color: shade(shC, 0.4) });   // elástico lateral
    if (shoeT === 'tallboots') {   // botas hasta la rodilla con tres correas
      const tInf = m => 0.011 + 0.008 * smooth(clamp((m.s + 0.5) / 0.08, 0, 1)) + 0.004 * smooth(clamp((-m.s - 0.85) / 0.1, 0, 1));
      pieces.push({ pred: m => inL(m, -0.42, -0.995), inf: tInf, color: shC, leg: shL });
      for (const y of [-0.58, -0.7, -0.82]) pieces.push({ clip: m => isLeg(m) ? 0.011 - Math.abs(m.s - y) : -1, inf: m => tInf(m) + 0.0045, color: shade(shC, 0.45), leg: shoeLeg ? ['chrome', 0xc8ccd8, 0xffffff, 10] : null });
    }
    if (shoeT === 'hightops') {   // zapatillas de caña alta con borde acolchado
      pieces.push({ pred: m => inL(m, -0.82, -0.995), inf: m => 0.014 + 0.006 * smooth(clamp((-m.s - 0.8) / 0.12, 0, 1)), color: shC });
      if (!larga) cana(-0.825, -0.99, 0.01);
    }
    // guantes (cada cuerpo tiene los suyos)
    const glT = cfg.gloves?.type && cfg.gloves.type !== 'none' ? cfg.gloves.type : null, glC = cfg.gloves?.color ?? 0x161616, isArm = m => m.part === 1 || m.part === 2;
    if (glT === 'sinDedos' || glT === 'tachas') pieces.push({ pred: m => (isArm(m) && m.s < -0.618) || (m.part >= 5 && m.t < 0.42), inf: 0.0028, color: glC });
    if (glT === 'completos') pieces.push({ pred: m => (isArm(m) && m.s < -0.6) || m.part >= 5, inf: 0.0028, color: glC });
    if (glT === 'mitones') { pieces.push({ pred: m => (isArm(m) && m.s < -0.628) || (m.part >= 5 && m.t < 0.35), inf: 0.0026, color: glC }); pieces.push({ pred: m => inA(m, -0.6, -0.638), inf: m => 0.009 + 0.0035 * Math.cos(m.a * 11), color: cfg.gloves.color2 ?? shade(glC, 3), sheer: true }); }   // volado de encaje
    if (glT === 'red') pieces.push({ pred: m => (isArm(m) && m.s < -0.42) || m.part >= 5, inf: 0.0022, color: glC, map: fishnetTex(), sheer: true });
    if (glT === 'largos') pieces.push({ pred: m => (isArm(m) && m.s < -0.22) || m.part >= 5, inf: 0.003, color: glC });
    const fullG = m => (isArm(m) && m.s < -0.6) || m.part >= 5;   // guantes legendarios
    if (glT === 'tesla') pieces.push({ pred: fullG, inf: 0.0028, color: glC, leg: ['electric', glC, 0x6ad8ff, 30] });
    if (glT === 'garrasMagma') pieces.push({ pred: fullG, inf: 0.0028, color: glC, leg: ['lava', glC, 0xff5a10, 34] });
    if (glT === 'guanteHolo') pieces.push({ pred: m => (isArm(m) && m.s < -0.22) || m.part >= 5, inf: 0.003, color: glC, leg: ['holo', glC, 0xffffff, 10] });
    if (glT === 'estelares') { pieces.push({ pred: m => (isArm(m) && m.s < -0.628) || (m.part >= 5 && m.t < 0.35), inf: 0.0026, color: glC, leg: ['galaxy', glC, 0x2ad8ff, 22] }); pieces.push({ pred: m => inA(m, -0.6, -0.638), inf: m => 0.009 + 0.0035 * Math.cos(m.a * 11), color: glC, sheer: true, leg: ['neon', 0xff7ac8, 0x4ad8ff, 30] }); }
    if (glT === 'cosmicos') pieces.push({ pred: fullG, inf: 0.0028, color: glC, leg: ['galaxy', glC, 0x3ad8ff, 26] });
    if (glT === 'guantesCristal') pieces.push({ pred: m => (isArm(m) && m.s < -0.22) || m.part >= 5, inf: 0.003, color: glC, leg: ['crystal', glC, 0xffffff, 12] });
    if (acc.warmers) pieces.push({ pred: m => inA(m, -0.36, -0.625), inf: 0.006, color: 0xffffff, map: stripeTex(acc.warmers[0], acc.warmers[1], 8, [1, 6]) });
    // prendas con recorte suave (clip): la cáscara incluye una franja de más y el shader corta el borde exacto; la piel solo se quita bien adentro
    if (SKIRTS[cfg.bottom?.type] || (cfg.belt && cfg.bottom?.type !== 'shorts')) for (const p of pieces.filter(q => q.cae)) {   // con falda o cinturón, lo de arriba va por dentro: asomaba bajo el cinturón
      if (p.clip) { const f = p.clip; p.clip = m => m.part === 0 ? Math.min(f(m), m.s - 0.05) : f(m); } else { const f = p.pred; p.pred = m => f(m) && (m.part !== 0 || m.s > 0.035); }
    }
    const covered = m => pieces.some(p => !p.sheer && (p.clip ? p.clip(m) > 0.03 : p.pred(m)));   // las piezas transparentes (red, encaje) no quitan la piel
    const ySp = this.hipRest + 0.06;
    for (const p of pieces) {
      const o = { side: THREE.DoubleSide }; if (p.map) o.map = p.map; if (p.sheer) o.alphaTest = 0.35;
      const mat = p.leg ? legMat(p.leg[0], p.leg[1] ?? p.color, p.leg[2], { scale: p.leg[3] ?? 8, map: p.map, alphaTest: p.sheer ? 0.35 : 0 }) : toon(p.color, o);
      const bm = x => fem && !p.leg ? bustMat(x, this.hipRest + 0.06, b.bust ?? 1) : x;
      const tl = (x, c) => p.tela && !p.leg ? telaMat(x, p.tela, ySp, p.c2 ?? 0xffffff, c) : x, cae = fem && p.cae ? g => caeTela(g, src, ySp, p.cae) : x => x;
      if (p.clip) this.skin(cae(shellGeo(src, m => p.clip(m) > -0.045, p.inf, false, p.clip)).geo, tl(bm(clipMat(mat)), true), 0.007);
      else this.skin(cae(shellGeo(src, p.pred, p.inf)).geo, tl(bm(mat), false), p.sheer ? 0 : 0.007);
    }

    /* ---------- cabeza ---------- */
    const hs = this.hsrc = buildHeadSrc(fem, F, cfg, faceBind);
    const nsm = neckShadowMaterial(cfg.skin, hs); this.neckU = nsm.U; nsm.U.uSp.value = this.hipRest + 0.06; nsm.U.uBust.value = fem ? (b.bust ?? 1) : 0;
    this.skin(shellGeo(src, m => !covered(m), 0, true).geo, nsm.mat, 0.009);
    const fm = faceMaterial(fem, F, cfg, hs); this.faceU = fm.U; this.gaze = [V(), V()];
    this.skin(hs.geo, fm.mat, 0.008);
    for (const tt of cfg.tattoos || []) { const S = TAT_SPOT[tt.spot]; if (S && TAT_DRAW[tt.design]) this.skin(decalGeo(src, S), tatMat(tt.design, tt.color ?? 0x1a1420), 0); }
    // marcadores de cada zona de tatuaje (la cámara del editor apunta ahí)
    this.tatMk = {};
    for (const [k, S] of Object.entries(TAT_SPOT)) {
      const i = S.part - 1, bn = S.part === 0 ? (S.s > 0.6 ? neck : chestB) : S.part <= 2 ? (S.s > -0.33 ? ua[i] : S.s > -0.62 ? fa[i] : handB[i]) : th[S.part - 3];
      const mk = new THREE.Object3D(); mk.position.copy(bn.worldToLocal(tatCenter(src, S).c)); bn.add(mk); this.tatMk[k] = mk;
    }
    // barba (cáscaras de la cara: se mueven con la mandíbula)
    const bt0 = cfg.beard?.type, BL = BEARD_LEG[bt0], bt = BL ? 'full' : bt0, bM = BL ? legMat(BL[0], cfg.beard.color ?? 0xff4a10, BL[1], { scale: BL[2], map: TX.hairStreak, mat: { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 } }) : toon(shade(cfg.beard?.color ?? hairCfg.color, 1.35), { map: TX.hairStreak, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });   // un poco más claro: se ven las hebras; desplazada hacia la cámara para que el borde fino no parpadee
    // clip = distancia (m) al borde de la zona de vello; el grosor se afina hacia el borde para que se funda con la piel
    const beard = (clip, base, ol) => this.skin(shellGeo(hs, m => clip(m) > -0.006, m => base(m) * (0.45 + 0.55 * smooth(clamp(clip(m) / 0.007, 0, 1))), false, clip).geo, clipMat(bM), ol);
    const mustacheC = m => {   // más grueso al centro, se afina y cae en las comisuras
      const ax = Math.abs(m.X) / hs.mw, lo = hs.vm + 0.004 - 0.007 * smooth(clamp((ax - 0.65) / 0.45, 0, 1)), hi = hs.tY - 0.008 - 0.007 * ax * ax;
      return Math.min((m.nz - 0.4) * 0.05, hs.mw + 0.005 - Math.abs(m.X), m.Y - lo, hi - m.Y);
    };
    if (bt === 'goatee') { beard(m => Math.min((m.nz - 0.35) * 0.05, 0.0085 + 0.019 * smooth(clamp((hs.vm - 0.022 - m.Y) / 0.02, 0, 1)) - 0.008 * smooth(clamp((hs.vm - 0.055 - m.Y) / 0.035, 0, 1)) - Math.abs(m.X), (hs.vm - 0.009) - m.Y, m.Y + 0.14), m => 0.004 + 0.007 * smooth(clamp((hs.vm - 0.02 - m.Y) / 0.04, 0, 1)), 0.004); beard(mustacheC, () => 0.0035, 0.003); }
    if (bt === 'mustache') beard(mustacheC, () => 0.004, 0.003);
    if (bt === 'full') {   // barba completa: borde superior diagonal y dentado (pelo), hueco ovalado para la boca, más volumen en el mentón
      const mouthE = m => (Math.hypot(m.X / hs.mw, (m.Y - hs.vm + 0.001) / 0.0088) - 1) * 0.009;
      beard(m => Math.min((m.nz + 0.15) * 0.05, beardLine(hs, Math.abs(m.X)) + 0.0016 * Math.sin(Math.abs(m.X) * 950) - m.Y, (m.ny + 0.92) * 0.05, mouthE(m)), m => 0.005 + 0.011 * smooth(clamp((-0.05 - m.Y) / 0.07, 0, 1)), 0.005);
    }
    if (bt0 === 'barbaFuego') this.auraQ.push({ kind: BL[0], cols: [cfg.beard.color ?? 0xff4a10], a: cfg.beard.color ?? 0xff4a10, b: 0xffd040 });   // chispas que suben de la barba
    if (bt0 === 'escarcha') {   // dos trenzas de hielo con anillos de luz (en el hueso de la mandíbula: punto de la cara + (0, 0.018, 0.028))
      const iceM = legMat('crystal', cfg.beard.color ?? 0x8ad0ff, 0xffffff, { scale: 60, side: THREE.FrontSide }), ringM = legMat('neon', 0x6ad8ff, 0xffffff, { scale: 90 }), z0 = hs.frontZ(0.016, -0.11);
      for (const s of [-1, 1]) for (let k = 0; k < 6; k++) {
        const x = s * 0.016, y = -0.13 - k * 0.017, z = z0 - 0.004 - k * 0.003;
        mesh(this.jaw, G('braid', () => new THREE.SphereGeometry(0.0105, 10, 8).scale(1, 1.3, 0.85)), iceM, { pos: [x + s * 0.002 * (k % 2 ? 1 : -1), y + 0.018, z + 0.028], rot: [0, 0, k % 2 ? 0.35 : -0.35], outline: 0.0015 });
        if (k === 2 || k === 5) mesh(this.jaw, G('bring', () => new THREE.TorusGeometry(0.0105, 0.0028, 6, 16).rotateX(Math.PI / 2)), ringM, { pos: [x, y + 0.012, z + 0.028], outline: 0 });
      }
    }
    // orejas (los ojos y las cejas van pintados en el shader de la cara)
    for (const s of [-1, 1]) {
      const ex = s * (hs.contour(-0.002) + 0.003);   // sobre la cabeza que tenga: a distancia fija quedaban flotando en las caras finas
      mesh(face, G('oreja' + s, () => { const g = oreja(); if (s < 0) { g.scale(-1, 1, 1); const ix = g.index.array; for (let q = 0; q < ix.length; q += 3) { const t = ix[q]; ix[q] = ix[q + 1]; ix[q + 1] = t; } g.computeVertexNormals(); } return g; }), M.skin, { pos: [ex - s * 0.0055, -0.002, -0.012], rot: [0.12, s * -0.26, 0], outline: 0.0035 });
      const er = cfg.earrings?.type, eM = toon(cfg.earrings?.color ?? 0xc9ccd6), lob = [ex + s * 0.003, -0.031, -0.004], dang = () => mesh(face, G('echain', () => new THREE.CylinderGeometry(0.0009, 0.0009, 0.016, 4)), eM, { pos: [ex + s * 0.004, -0.039, -0.004], outline: 0 });
      if (er === 'argolla' && s < 0) mesh(face, G('ering', () => new THREE.TorusGeometry(0.011, 0.0025, 6, 14)), eM, { pos: lob, rot: [0, Math.PI / 2, 0], outline: 0 });
      if (er === 'arete') mesh(face, G('estud', () => new THREE.IcosahedronGeometry(0.0045, 0)), eM, { pos: [ex + s * 0.004, -0.027, -0.002], outline: 0.001 });
      if (er === 'cruz' && s < 0) { mesh(face, G('ering2', () => new THREE.TorusGeometry(0.006, 0.0015, 5, 10)), eM, { pos: lob, rot: [0, Math.PI / 2, 0], outline: 0 }); mesh(face, G('cross', () => mergeGeometries([new THREE.BoxGeometry(0.0035, 0.026, 0.0035), new THREE.BoxGeometry(0.0035, 0.0035, 0.015).translate(0, 0.004, 0)])), eM, { pos: [lob[0], -0.051, lob[2]], outline: 0.0012 }); }
      if (er === 'aros') mesh(face, G('hoopF', () => new THREE.TorusGeometry(0.021, 0.0018, 6, 28)), eM, { pos: [ex + s * 0.005, -0.051, -0.004], rot: [0, Math.PI / 2, 0], outline: 0.001 });
      if (er === 'estrellas') { dang(); mesh(face, G('estar', () => new THREE.ExtrudeGeometry(starShape(0, 0, 0.011, 0.0048), { depth: 0.002, bevelEnabled: false }).translate(0, 0, -0.001).rotateY(Math.PI / 2)), eM, { pos: [ex + s * 0.005, -0.056, -0.004], outline: 0.001 }); }
      const eL = (k, b2, sc = 160) => legMat(k, cfg.earrings?.color ?? 0xffffff, b2, { scale: sc, side: THREE.FrontSide });   // aros legendarios
      if (er === 'gemaSangre') { mesh(face, G('egem', () => new THREE.OctahedronGeometry(0.0072, 0).scale(1, 1.25, 0.75)), eL('crystal', 0xffd0d8), { pos: [ex + s * 0.005, -0.03, -0.002], outline: 0.001 }); mesh(face, G('egemS', () => new THREE.TorusGeometry(0.0078, 0.0012, 5, 14)), eL('chrome', 0xffffff, 300), { pos: [ex + s * 0.0045, -0.03, -0.002], rot: [0, Math.PI / 2, 0], outline: 0 }); }
      if (er === 'rayoArete' && s < 0) { mesh(face, G('ering2', () => new THREE.TorusGeometry(0.006, 0.0015, 5, 10)), eL('chrome', 0xffffff, 300), { pos: lob, rot: [0, Math.PI / 2, 0], outline: 0 }); mesh(face, G('ebolt', () => new THREE.ExtrudeGeometry(boltShape(0.034), { depth: 0.003, bevelEnabled: false }).translate(0, 0, -0.0015).rotateY(Math.PI / 2)), eL('electric', 0xffffff, 200), { pos: [lob[0] + s * 0.001, -0.054, lob[2]], outline: 0.001 }); }
      if (er === 'fugaces') { dang(); mesh(face, G('estarL', () => new THREE.ExtrudeGeometry(starShape(0, 0, 0.014, 0.006), { depth: 0.003, bevelEnabled: false }).translate(0, 0, -0.0015).rotateY(Math.PI / 2)), eL('glitter', 0xffffff), { pos: [ex + s * 0.005, -0.06, -0.004], outline: 0.001 }); mesh(face, G('estarS', () => new THREE.ExtrudeGeometry(starShape(0, 0, 0.007, 0.003), { depth: 0.002, bevelEnabled: false }).translate(0, 0, -0.001).rotateY(Math.PI / 2)), eL('glitter', 0xffffff), { pos: [ex + s * 0.006, -0.078, -0.012], outline: 0.001 }); }
      if (er === 'gotasDiamante') { mesh(face, G('echainL', () => new THREE.CylinderGeometry(0.0009, 0.0009, 0.028, 4)), eL('chrome', 0xffffff, 300), { pos: [ex + s * 0.004, -0.045, -0.004], outline: 0 }); mesh(face, G('dropL', () => new THREE.OctahedronGeometry(0.0085, 1).translate(0, -0.004, 0).scale(1, 1.9, 1)), eL('crystal', 0xffffff, 200), { pos: [ex + s * 0.005, -0.066, -0.004], outline: 0.001 }); }
      if (er === 'cruzFuego') { mesh(face, G('ering2', () => new THREE.TorusGeometry(0.006, 0.0015, 5, 10)), eL('chrome', 0xffffff, 300), { pos: lob, rot: [0, Math.PI / 2, 0], outline: 0 }); mesh(face, G('crossL', () => mergeGeometries([new THREE.BoxGeometry(0.0042, 0.03, 0.0042), new THREE.BoxGeometry(0.0042, 0.0042, 0.018).translate(0, 0.005, 0)])), legMat('fire', cfg.earrings?.color ?? 0x1a0805, 0xffe060, { scale: 200, side: THREE.FrontSide }), { pos: [lob[0], -0.054, lob[2]], outline: 0.0012 }); }
      if (er === 'corazonesNeon') { dang(); mesh(face, G('eheartN', () => new THREE.ExtrudeGeometry(heartShape(0.012), { depth: 0.003, bevelEnabled: false }).translate(0, 0, -0.0015).rotateY(Math.PI / 2)), eL('neon', 0xffffff, 200), { pos: [ex + s * 0.005, -0.058, -0.004], outline: 0.001 }); }
      if (er === 'gotas') { dang(); mesh(face, G('drop', () => new THREE.SphereGeometry(0.006, 10, 8).translate(0, -0.004, 0).scale(1, 1.6, 1)), eM, { pos: [ex + s * 0.005, -0.048, -0.004], outline: 0.001 }); }
    }

    /* ---------- peinado: mechones planos y facetados (estilo pintado) sobre un casquete que sigue el cráneo ---------- */
    const hair = this.hair = new THREE.Group(); face.add(hair); this.tails = [];
    const HL = LEG_HAIR[hairCfg.style], st = HL ? HL.base : hairCfg.style;   // los legendarios usan mechones de otro estilo (o propios) con material animado
    const capInf = (extra = 0) => m => 0.0045 + 0.004 * Math.max(0, m.ny) ** 1.5 + extra;
    const cap = (mat, extra = 0, tbl) => { const cl = m => m.ny - hairlineAt(m.ph, tbl); this.skin(shellGeo(hs, m => cl(m) > -0.06, capInf(extra), false, cl).geo, clipMat(mat), 0.008); };   // borde recortado suave (sin escalones)
    let HA = hairMat(hairCfg.color), HB = hairMat(hairCfg.color2 || hairCfg.color), HC = hairMat(shade(hairCfg.color, 0.8));
    if (HL) {
      const c1 = hairCfg.color, c2 = hairCfg.color2 ?? c1, o = { scale: HL.sc, k: HL.k ?? 1, flat: true, side: THREE.FrontSide };
      HA = legMat(HL.fx, c1, c2, o); HB = legMat(HL.fx, c2, c1, o); HC = legMat(HL.fx, shade(c1, 0.7), c2, o);
      M.hair = legMat(HL.fx, c1, c2, { scale: HL.sc, k: HL.k ?? 1, map: TX.hairStreak, side: THREE.FrontSide });
    }
    const HM = [HA, HB, HA, HC];
    /* la capa de encima va toda en un tono intermedio, el mismo del casquete: los mechones se cruzan entre sí, y con dos
       colores cada cruce se veía como un parche oscuro de borde dentado en la coronilla */
    const HX = HL ? HA : hairMat(new THREE.Color(hairCfg.color).lerp(new THREE.Color(hairCfg.color2 ?? hairCfg.color), 0.5).getHex());
    const lock = (par, pts, w0, w1, mat, o = {}) => mesh(par, ribbonGeo(pts, w0, w1, o.th ?? 0.0095, { comba: 0.12, ...o }), mat, { outline: o.ol ?? 0.0042 });
    // mechón articulado: n huesos a lo largo de la curva; cada vértice se reparte entre los dos huesos más cercanos
    this.chains = [];
    const lockC = (par, pts, w0, w1, mat, o = {}) => {
      const n = o.n ?? 4, segs = o.segs ?? 14, geo = ribbonGeo(pts, w0, w1, o.th ?? 0.0095, { comba: 0.12, ...o, segs }), curve = new THREE.CatmullRomCurve3(pts), J = [];
      for (let k = 0; k <= n; k++) J.push(curve.getPointAt(k / n));
      const cnt = geo.attributes.position.count, si = new Uint16Array(cnt * 4), sw = new Float32Array(cnt * 4);
      for (let v = 0; v < cnt; v++) {
        const t = v < (segs + 1) * 6 ? Math.floor(v / 6) / segs : v === cnt - 2 ? 0 : 1, f = t * n;
        const lo = clamp(Math.floor(f - 0.5), 0, n - 1), hi = Math.min(lo + 1, n - 1), fr = hi === lo ? 0 : clamp(f - 0.5 - lo, 0, 1);
        si[v * 4] = lo; sw[v * 4] = 1 - fr; si[v * 4 + 1] = hi; sw[v * 4 + 1] = fr;
      }
      geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
      const bones = []; for (let k = 0; k < n; k++) { const b = new THREE.Bone(); b.position.copy(k ? J[k].clone().sub(J[k - 1]) : J[0]); (k ? bones[k - 1] : par).add(b); bones.push(b); }
      const m = new THREE.SkinnedMesh(geo, mat), ol = LIVIANO ? null : new THREE.SkinnedMesh(geo, outlineMat((o.ol ?? 0.0042) * 0.5)); m.frustumCulled = false; par.add(m); if (ol) { ol.frustumCulled = false; par.add(ol); }
      this.chains.push({ par, bones, J, meshes: ol ? [m, ol] : [m], stiff: o.stiff ?? 10, W: J.map(() => V()), P: null, Pp: null });
    };
    /* punto sobre el cráneo de verdad, `o` metros por fuera. Los mechones se apoyan aquí: calculados sobre un huevo
       aparte, la coronilla asomaba por encima del pelo */
    const sobre = (d, o) => { const l = Math.hypot(d.x, d.y, d.z) || 1, [x, y, z] = hs.craneo(d.x / l, clamp(d.y / l, -0.9995, 0.9995), d.z / l), n = V(x / 0.0104, y / 0.0186, z / 0.0172).normalize(); return V(x, y, z).addScaledVector(n, o); };
    const dirP = (a, e) => { const y = Math.sin(e), c = Math.cos(e); return V(Math.sin(a) * c, y, Math.cos(a) * c - 0.16 * Math.max(0, y) ** 3); };   // a = azimut (0 delante, + hacia la izquierda del personaje), e = elevación; el remolino queda un poco atrás de la coronilla
    const sp = (a, e, k = 1) => sobre(dirP(a, e), 0.013 + (k - 1) * 0.13);
    const R2 = rng(Math.floor(this.seed * 1000));
    const rv = (a, b) => lerp(a, b, R2());
    /* LÁMINAS: el pelo peinado es una sola superficie con las hebras en relieve, no decenas de cintas cruzadas. `f(u, v)`
       da el punto de afuera (u a lo ancho, v de la raíz a la punta); la cara de adentro va `gr` más abajo. `cs`: sus
       cadenas de huesos, repartidas en u; lo que queda por encima de su primera articulación va fijo a la cabeza */
    this.mantos = []; const hFijo = this.hFijo = new THREE.Bone(); hair.add(hFijo);
    const LX = HL ? legMat(HL.fx, hairCfg.color, hairCfg.color2 ?? hairCfg.color, { scale: HL.sc, k: HL.k ?? 1, side: THREE.FrontSide }) : HX;
    const LB = HL ? legMat(HL.fx, hairCfg.color2 ?? hairCfg.color, hairCfg.color, { scale: HL.sc, k: HL.k ?? 1, side: THREE.FrontSide }) : HB;
    const cadena = (par, J, stiff, lado = 0) => { const bones = []; for (let k = 0; k < J.length - 1; k++) { const q = new THREE.Bone(); q.position.copy(k ? J[k].clone().sub(J[k - 1]) : J[0]); (k ? bones[k - 1] : par).add(q); bones.push(q); } const c = { par, bones, J, meshes: [], stiff, lado, W: J.map(() => V()), P: null, Pp: null }; this.chains.push(c); return c; };
    const lamina = (par, f, NU, NV, mat, { gr = 0.007, cierra = false, ancho = 6.5, cs = null, ol = 0.004, vs = null } = {}) => {
      const pos = [], hu = [], uv = [], idx = [], W = NU + 1, H = NV + 1, vv = i => vs ? vs[i] : i / NV, T = [];
      for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) { const p = f(cierra && j === NU ? 0 : j / NU, vv(i)); pos.push(p.x, p.y, p.z); hu.push(j / NU * ancho, vv(i)); uv.push(j / NU * 4, 1 - vv(i)); }
      const cara = [], g0 = new THREE.BufferGeometry(); for (let i = 0; i < NV; i++) for (let j = 0; j < NU; j++) { const a = i * W + j, b2 = a + 1, c = a + W, d = c + 1; cara.push(a, c, b2, b2, c, d); }
      g0.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g0.setIndex(cara); g0.computeVertexNormals();
      const N = g0.attributes.normal, n = W * H, nor = []; if (cierra) for (let i = 0; i < H; i++) { const a = i * W, b2 = a + NU, q = V(N.getX(a) + N.getX(b2), N.getY(a) + N.getY(b2), N.getZ(a) + N.getZ(b2)).normalize(); N.setXYZ(a, q.x, q.y, q.z); N.setXYZ(b2, q.x, q.y, q.z); }
      for (let q = 0; q < n; q++) nor.push(N.getX(q), N.getY(q), N.getZ(q));
      for (let q = 0; q < n; q++) { const v = vv(Math.floor(q / W)), k = gr * (v > 0.85 ? lerp(1, 0.35, (v - 0.85) / 0.15) : 1); pos.push(pos[q * 3] - N.getX(q) * k, pos[q * 3 + 1] - N.getY(q) * k, pos[q * 3 + 2] - N.getZ(q) * k); nor.push(-N.getX(q), -N.getY(q), -N.getZ(q)); hu.push(hu[q * 2], hu[q * 2 + 1]); uv.push(uv[q * 2], uv[q * 2 + 1]); }
      idx.push(...cara); for (let q = 0; q < cara.length; q += 3) idx.push(cara[q] + n, cara[q + 2] + n, cara[q + 1] + n);
      const canto = (a, b2) => idx.push(a, a + n, b2, b2, a + n, b2 + n);
      for (let j = 0; j < NU; j++) { canto(NV * W + j, NV * W + j + 1); canto(j + 1, j); }
      if (!cierra) for (let i = 0; i < NV; i++) { canto(i * W, (i + 1) * W); canto((i + 1) * W + NU, i * W + NU); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('hu', new THREE.Float32BufferAttribute(hu, 2)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g0.dispose();
      if (!cs) return mesh(par, g, mat, { outline: ol });
      // pesos: entre las dos cadenas vecinas (en u) y las dos falanges vecinas (en largo)
      const si = new Uint16Array(n * 8), sw = new Float32Array(n * 8), CN = cs.length;
      for (let q = 0; q < n; q++) {
        const u = (q % W) / NU, fu = clamp(u * CN - 0.5, 0, CN - 1), c0 = Math.min(Math.floor(fu), Math.max(0, CN - 2)), kc = CN > 1 ? fu - c0 : 0, p = V(pos[q * 3], pos[q * 3 + 1], pos[q * 3 + 2]), L = [];
        [[c0, 1 - kc], [c0 + 1, kc]].forEach(([c, w]) => {
          if (w < 1e-3 || !cs[c]) return; const J = cs[c].J, m = J.length - 1; let mejor = 1e9, t = 0;
          for (let k = 0; k < m; k++) { const ab = V().subVectors(J[k + 1], J[k]), l2 = ab.lengthSq(), x = clamp(V().subVectors(p, J[k]).dot(ab) / l2, k ? 0 : -3, 1), d = V().copy(J[k]).addScaledVector(ab, x).distanceToSquared(p); if (d < mejor) { mejor = d; t = k + x; } }
          if (t < 0.5) { const e = smooth(clamp(t / 0.5, 0, 1)); L.push([999, w * (1 - e)], [c << 4, w * e]); }
          else { const x = t - 0.5, lo = Math.min(m - 1, Math.floor(x)), hi = Math.min(m - 1, lo + 1), fr = x - lo; L.push([(c << 4) | lo, w * (hi === lo ? 1 : 1 - fr)]); if (hi !== lo) L.push([(c << 4) | hi, w * fr]); }
        });
        let k = 0; for (const [b2, w] of L) if (w > 1e-4) { for (const o of [q, q + n]) { si[o * 4 + k] = b2; sw[o * 4 + k] = w; } k++; }
        for (; k < 4; k++) for (const o of [q, q + n]) si[o * 4 + k] = 999;
      }
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
      const m = new THREE.SkinnedMesh(g, mat), o2 = LIVIANO || !ol ? null : new THREE.SkinnedMesh(g, outlineMat(ol * 0.5)); m.castShadow = !LIVIANO; for (const x of [m, o2]) if (x) { x.frustumCulled = false; par.add(x); }
      this.mantos.push({ cs, meshes: o2 ? [m, o2] : [m] }); return m;
    };
    // hebra número n de `ns`: `p` va de -1 a 1 dentro de ella; la cresta le da volumen y cada una tiene su alto y su largo
    const hebra = (u, ns, k0 = 0) => { const x = clamp(u, 0, 0.99999) * ns, w = x + 0.16 * Math.sin(x * 2.1 + k0) * Math.sin(Math.PI * clamp(x / ns, 0, 1)), n = clamp(Math.floor(w), 0, ns - 1), p = clamp((w - n) * 2 - 1, -1, 1), r = Math.sin((n + 1) * 12.9898 + k0 * 78.233) * 43758.5453, az = r - Math.floor(r); return { p, az, alto: Math.sqrt(1 - 0.92 * p * p) - 0.55 + 0.5 * az }; };
    /* la melena: del remolino, por encima del cráneo hasta la altura de los ojos, y de ahí cuelga. a0–a1: qué trozo de la
       vuelta; `zF`: a qué profundidad llega al pasar los hombros (atrás de la espalda o delante del pecho) */
    const melena = ({ a0, a1, L, ns, zF = null, xk = 1, vol = 0.019, puntas = 0.07, stiff = 13, nc = 1, mat = LX, nh = 5, lado = 0, k0 = 0, meta = 0, eIni = 1.5, relieve = 0.0068, extra = 0 }) => {
      const camino = (a, v, h) => {
        const Lh = L * (1 - puntas * (h ? 0.7 * h.p * h.p + 0.6 * h.az : 0.3)), alto = sobre(dirP(a, 0), vol).y, arco = 0.21, s0 = v * (arco + Lh), re = h ? relieve * h.alto * smooth(clamp(v / 0.3, 0, 1)) : 0;
        if (s0 < arco) { const t = s0 / arco; return sobre(dirP(a, lerp(eIni, 0, t)), vol * lerp(0.82, 1, smooth(clamp(t * 1.6, 0, 1))) + re + extra); }
        const S = sobre(dirP(a, 0), vol + re + extra), y = s0 - arco, q = smooth(clamp(y / 0.23, 0, 1)), r = clamp((y - 0.2) / Math.max(0.05, Lh - 0.2), 0, 1), r0 = clamp(y / Lh, 0, 1);
        const x = S.x * lerp(1, xk, q) * (1 - 0.14 * r * r) * (1 - meta * smooth(clamp((r0 - 0.45) / 0.55, 0, 1))), z = (zF === null ? S.z * (1 - meta * smooth(clamp((r0 - 0.45) / 0.55, 0, 1))) : lerp(S.z, zF(a), q));
        return V(x + Math.sign(S.x) * 0.006 * Math.sin(Math.PI * q), alto - y, z + (Lh > 0.25 ? 0.011 * Math.sin(y * 15 + 0.6) * smooth(clamp((y - 0.08) / 0.15, 0, 1)) * Math.sign(z) : 0));
      };
      const cs = []; for (let c = 0; c < nc; c++) { const a = lerp(a0, a1, (c + 0.5) / nc), J = []; for (let k = 0; k <= nh; k++) J.push(camino(a, lerp(0.19 / (0.21 + L), 0.97, k / nh), null)); cs.push(cadena(hair, J, stiff, lado)); }
      lamina(hair, (u, v) => camino(lerp(a0, a1, u), v, hebra(u, ns, k0)), ns * 6, Math.round(12 + L * 34), mat, { cs, ancho: Math.abs(a1 - a0) * 6.5 });
    };
    /* flequillo: una lámina que baja del remolino a la frente; cada hebra termina en arco. `barre`: hacia qué lado se peina;
       `abre`: se corta al medio y cae a los costados */
    const flequillo = ({ A = 0.92, y = 0.046, ns = 7, barre = 0.12, abre = 0, vol = 0.0225, k0 = 3, sube = 0 }) => {
      const eF = Math.asin(clamp(y / 0.139, -1, 1));
      const f = (u, v) => {
        const h = hebra(u, ns, k0), c = u * 2 - 1, m = Math.abs(c), eFin = eF + 0.13 * h.p * h.p + 0.07 * h.az - 0.16 * m ** 3 + abre * 0.55 * (1 - m) ** 1.5 + sube * (0.5 - 0.5 * c), k = smooth(v);
        const a = c * lerp(0.55, A, Math.sqrt(v)) + barre * v * v + abre * 0.3 * Math.sign(c) * v * v * (1 - m * 0.5);
        return sobre(dirP(a, lerp(1.25, eFin, v)), lerp(0.012, vol, smooth(clamp(v / 0.3, 0, 1))) * lerp(1, 0.62, smooth(clamp((v - 0.55) / 0.45, 0, 1))) + 0.0034 * h.alto * k);
      };
      lamina(hair, f, ns * 7, 16, LX, { ancho: A * 13, ol: 0.0032, gr: 0.006 });
    };
    // mechones finos que enmarcan la cara, delante de la oreja
    const marco = (L, o = {}) => { for (const s of [-1, 1]) for (let k = 0; k < (o.n ?? 2); k++) {
      const a = 0.98 + k * 0.17, y = -L + k * 0.022, x = S => V(S.x, S.y, S.z);
      lockC(hair, [x(sobre(dirP(s * (a - 0.12), 0.95), 0.017)), x(sobre(dirP(s * a, 0.5), 0.0225)), x(sobre(dirP(s * (a + 0.06), 0.05), 0.024)), V(s * (0.117 + 0.006 * k), y * 0.55, 0.066 - k * 0.022), V(s * (0.104 + 0.006 * k), y, 0.07 - k * 0.024)], 0.021, 0.016, k ? LB : LX, { n: 3, stiff: 17, th: 0.006, comba: 0.05, ol: 0.0034 });
    } };
    /* pelo recogido: cada hebra va del nacimiento del pelo (`borde(u)`, una dirección) al elástico, pegada al cráneo */
    const recogido = (borde, nudo, ns, k0, cierra) => {
      const N = nudo.clone().normalize(), f = (u, v) => {
        const h = hebra(u, ns, k0), A = borde(u).normalize(), t = v * 0.965, an = Math.acos(clamp(A.dot(N), -1, 1)), sn = Math.sin(an) || 1, d = an < 0.02 ? A : A.multiplyScalar(Math.sin((1 - t) * an) / sn).addScaledVector(N, Math.sin(t * an) / sn);
        return sobre(d, 0.0035 + 0.0125 * smooth(clamp(v / 0.4, 0, 1)) + 0.0024 * h.alto * smooth(clamp(v / 0.25, 0, 1)) * (1 - 0.5 * v));
      };
      lamina(hair, f, ns * 6, 18, LX, { cierra, ancho: Math.round(ns * 0.62) * Math.PI / 5, ol: 0.0036, gr: 0.005 });
    };
    const nace = ph => { const y = Math.min(0.97, hairlineAt(Math.abs(wrapA(ph)), HAIRLINE_F) + 0.02), c = Math.sqrt(1 - y * y); return V(Math.sin(ph) * c, y, Math.cos(ph) * c); };   // el nacimiento del pelo en esa dirección
    /* una cola: un huso de hebras con las puntas sueltas. `J`: por dónde cae, en el espacio de `par` */
    const cola = (par, J, r, { ns = 9, stiff = 9, k0 = 0, mat = LX, nh = 6, lado = 0 } = {}) => {
      const cv = new THREE.CatmullRomCurve3(J), pts = []; for (let k = 0; k <= nh; k++) pts.push(cv.getPointAt(lerp(0.04, 0.98, k / nh))); const cs = [cadena(par, pts, stiff, lado)], M = 24, FR = []; let n0 = V(1, 0, 0);
      for (let k = 0; k <= M; k++) { const T = cv.getTangentAt(k / M).normalize(); n0 = n0.clone().addScaledVector(T, -n0.dot(T)).normalize(); FR.push([n0, V().crossVectors(T, n0)]); }
      lamina(par, (u, v) => {
        const h = hebra(u, ns, k0), t = v * (1 - 0.13 * h.p * h.p - 0.1 * h.az), i = Math.min(M - 1, Math.floor(t * M)), fr = t * M - i, a = u * Math.PI * 2, P = cv.getPointAt(t), X = FR[i][0].clone().lerp(FR[i + 1][0], fr), Y = FR[i][1].clone().lerp(FR[i + 1][1], fr);
        const R0 = r * (0.42 + 0.58 * smooth(clamp(t / 0.22, 0, 1))) * (1 - 0.82 * smooth(clamp((t - 0.42) / 0.58, 0, 1))) + 0.11 * r * h.alto * smooth(clamp(t / 0.15, 0, 1));
        return P.addScaledVector(X, Math.cos(a) * R0).addScaledVector(Y, Math.sin(a) * R0 * 0.8);
      }, ns * 6, 26, mat, { cierra: true, cs, ancho: Math.round(r * 2 * Math.PI / 0.02 * 4.77) / 4.7746, gr: 0.004 });
    };
    // pelo corto: una lámina con las hebras en relieve, del remolino al nacimiento del pelo
    const corto = vol => { const ns = 26; lamina(hair, (u, v) => { const h = hebra(u, ns, 9), a = u * Math.PI * 2 + Math.PI, y = hairlineAt(Math.abs(wrapA(a)), HAIRLINE_F), eF = Math.asin(clamp(y + 0.015, -0.95, 0.95)) + 0.05 * h.p * h.p - 0.03 * h.az;
      return sobre(dirP(a, lerp(1.5, eF, v)), vol * lerp(1, 0.3, smooth(clamp((v - 0.35) / 0.65, 0, 1))) + 0.0038 * h.alto * smooth(clamp(v / 0.25, 0, 1)) * (1 - 0.5 * v)); }, ns * 6, 16, LX, { cierra: true, ancho: Math.round(6.5 * Math.PI * 2 * 0.62 * 4.77) / 4.7746, gr: 0.004, ol: 0.0032 }); };
    if (st === 'long') {   // raya al medio: dos cortinas que bajan por las sienes y la melena atrás
      cap(M.hair);
      melena({ a0: 1.42, a1: Math.PI * 2 - 1.42, L: 0.44, ns: 13, nc: 6, zF: () => -0.158, xk: 0.98, lado: -1, k0: 1 });
      for (const s of [-1, 1]) {
        const ns = 6, L = 0.36, camino = (u, v, h) => {   // u: de la frente a la coronilla
          const Lh = L * (1 - (h ? 0.08 * h.p * h.p + 0.1 * h.az : 0.05)) * lerp(0.86, 1, u), arco = 0.2, s0 = v * (arco + Lh), re = h ? 0.004 * h.alto * smooth(clamp(v / 0.25, 0, 1)) : 0, a = s * lerp(0.98, 1.62, u);
          const R = V(s * 0.03, lerp(0.8, 1, u), lerp(0.62, -0.2, u)).normalize(), D = dirP(a, 0), t = clamp(s0 / arco, 0, 1);
          if (s0 < arco) return sobre(R.lerp(D, 1 - (1 - t) ** 1.15).normalize(), 0.0225 * lerp(0.7, 1, smooth(clamp(t * 2, 0, 1))) + re);
          const S = sobre(D, 0.0225 + re), y = s0 - arco, q = smooth(clamp(y / 0.23, 0, 1)); return V(S.x * lerp(1, 0.96, q), S.y - y, lerp(S.z, lerp(0.1, 0.055, u), q));
        }, cs = [0.25, 0.75].map(u => { const J = []; for (let k = 0; k <= 4; k++) J.push(camino(u, lerp(0.34, 0.97, k / 4), null)); return cadena(hair, J, 15, 1); });
        lamina(hair, (u, v) => camino(s > 0 ? u : 1 - u, v, hebra(s > 0 ? u : 1 - u, ns, 2 + s)), ns * 6, 26, LX, { cs: s > 0 ? cs : cs.reverse(), ancho: 5 });
      }
    } else if (st === 'longF') {
      cap(M.hair);
      melena({ a0: 1.36, a1: Math.PI * 2 - 1.36, L: 0.5, ns: 13, nc: 6, zF: () => -0.158, xk: 0.98, lado: -1, k0: 1 });
      for (const s of [-1, 1]) melena({ a0: s > 0 ? 0.8 : -1.6, a1: s > 0 ? 1.6 : -0.8, L: 0.38, ns: 4, nc: 2, zF: a => lerp(0.105, 0.05, (Math.abs(a) - 0.8) / 0.8), xk: 0.94, vol: 0.021, lado: 1, puntas: 0.16, stiff: 15, nh: 4, k0: 5 + s });
      flequillo({}); marco(0.15, { n: 1 });
    } else if (st === 'bob') {
      cap(M.hair);
      melena({ a0: 0.86, a1: Math.PI * 2 - 0.86, L: 0.165, ns: 17, nc: 8, nh: 2, vol: 0.022, puntas: 0.05, stiff: 20, k0: 2, meta: 0.13 });
      flequillo({ barre: 0.06, ns: 8, k0: 6 });
    } else if (st === 'pigtails' || st === 'odango') {
      cap(M.hair, 0, HAIRLINE_F);
      const mono = st === 'odango', nudoD = s => mono ? V(s * 0.62, 0.86, -0.2) : V(s * 0.86, 0.5, -0.3);
      for (const s of [-1, 1]) {   // cada mitad: del borde (nacimiento del pelo y raya al medio) a su elástico
        const borde = u => { const q = s > 0 ? u : 1 - u; if (q < 0.55) return nace(s * lerp(0.02, Math.PI - 0.02, q / 0.55)); const t = lerp(Math.PI + 0.62, 0.7, (q - 0.55) / 0.45); return V(s * 0.012, Math.sin(t), Math.cos(t)); };
        recogido(borde, nudoD(s), 15, 4 + s, true);
      }
      flequillo(mono ? { abre: 0.5, ns: 8, y: 0.036, A: 0.95, barre: 0 } : { ns: 7 }); marco(mono ? 0.12 : 0.16);
      for (const s of [-1, 1]) {
        const p0 = sobre(nudoD(s), 0.012), pt = new THREE.Group(); hair.add(pt); this.tails.push(pt);
        if (mono) {   // moños: el pelo enrollado en espiral, un aro de color y dos mechones sueltos
          const c = sobre(nudoD(s), 0.05), Nn = c.clone().sub(p0).normalize(); pt.position.copy(p0); pt.quaternion.setFromUnitVectors(UP, Nn); pt.userData = { s: 0, k: 0, fijo: true };
          lamina(pt, (u, v) => { const el = lerp(-1.25, 1.5, v), a = u * Math.PI * 2 + v * 2.6, h = hebra(u, 7, 2), r = (0.05 + 0.0045 * h.alto) * (1 - 0.18 * Math.exp(-((v - 1) ** 2) / 0.006)); return V(Math.cos(a) * Math.cos(el) * r, 0.04 + Math.sin(el) * r * 0.86, -Math.sin(a) * Math.cos(el) * r); }, 49, 20, LX, { cierra: true, gr: 0.004, ancho: 7.54, ol: 0.004 });
          mesh(pt, G('bunRing', () => new THREE.TorusGeometry(0.031, 0.0068, 8, 28).rotateX(Math.PI / 2)), toon(hairCfg.accent ?? 0xff4a9a), { pos: [0, 0.0, 0], outline: 0.003 });
        } else {
          pt.position.copy(p0); pt.userData = { s, k: 0.3 };
          mesh(pt, G('ligaP', () => new THREE.TorusGeometry(0.021, 0.0085, 10, 24)), HL ? legMat('glitter', 0xffffff, hairCfg.color2 ?? 0xffffff, { side: THREE.FrontSide }) : toon(hairCfg.accent ?? 0xff9a1a), { pos: [s * 0.007, 0.004, -0.003], rot: [0, s * 1.25, 0], outline: 0.004 });
          cola(pt, [V(-s * 0.004, 0, 0), V(s * 0.035, 0.012, -0.018), V(s * 0.066, -0.05, -0.028), V(s * 0.082, -0.18, -0.022), V(s * 0.086, -0.33, -0.004), V(s * 0.078, -0.47, 0.012)], 0.042, { k0: s + 3, lado: 0 });
          for (const r2 of [-0.25, 0.25]) mesh(pt, taperTube([V(s * 0.01, 0, 0.016), V(s * 0.03, -0.05, 0.036), V(s * (0.036 + r2 * 0.1), -0.13, 0.044), V(s * (0.034 + r2 * 0.15), -0.21, 0.036)], 0.006, 0.004, 10, 5, 0.3), HL ? legMat('neon', hairCfg.color2 ?? 0x3ad8ff, hairCfg.color, { scale: 60 }) : toon(hairCfg.ribbon ?? 0x42d64a), { outline: 0.0015 });
        }
      }
    } else if (st === 'ponytail') {
      cap(M.hair, 0, HAIRLINE_F);
      const nd = V(0, 0.62, -0.8), p0 = sobre(nd, 0.012);
      recogido(u => nace(u * Math.PI * 2), nd, 26, 2, true);
      flequillo({ barre: 0.3, ns: 6, sube: 0.35, A: 0.85, k0: 8 }); marco(0.15);
      const pt = new THREE.Group(); pt.position.copy(p0); hair.add(pt);
      mesh(pt, G('ligaC', () => new THREE.TorusGeometry(0.022, 0.009, 10, 26)), toon(hairCfg.accent ?? 0x222222), { pos: [0, 0.005, -0.007], rot: [0.66, 0, 0], outline: 0.003 });
      cola(pt, [V(0, 0, 0), V(0, 0.034, -0.042), V(0, 0.012, -0.094), V(0, -0.1, -0.122), V(0, -0.27, -0.112), V(0, -0.45, -0.075)], 0.05, { ns: 11, k0: 5, lado: -1 });
      this.tails.push(pt);
    } else if (st === 'mohawk') {
      { const cl = m => m.ny - hairlineAt(m.ph, HAIRLINE_RAPADO); this.skin(shellGeo(hs, m => cl(m) > -0.06, 0.0025, false, cl).geo, clipMat(M.skinD), 0.006); }
      const XL = hairCfg.style === 'trueno', nB = XL ? 11 : 9;   // la cresta de trueno es más alta y ancha
      for (let i = 0; i < nB; i++) {   // cresta de cuchillas facetadas
        const t2 = lerp(0.62, -1.5, i / (nB - 1)), len = XL ? 0.17 + Math.sin(i / (nB - 1) * Math.PI) * 0.2 : 0.13 + Math.sin(i / 8 * Math.PI) * 0.12;
        const bse = sobre(V(0, Math.cos(t2), Math.sin(t2)), 0), dir = V(0, Math.cos(t2 - 0.4), Math.sin(t2 - 0.4));
        lock(hair, [bse.clone().addScaledVector(dir, -0.02), bse.clone().addScaledVector(dir, len * 0.45), bse.clone().addScaledVector(dir, len)], XL ? 0.075 : 0.06, XL ? 0.045 : 0.04, HM[i % 4], { nrm: V(1, 0, 0), th: XL ? 0.022 : 0.018, comba: 0 });
      }
    } else if (st === 'spiky') {
      cap(M.hair, 0, HAIRLINE_F); corto(0.014);
      const pua = (a, e, largo, w, arriba, mat) => { const b0 = sobre(dirP(a, e), 0.002), n = sobre(dirP(a, e), 0.05).sub(b0).normalize(), d = n.clone().add(V(0, arriba, -0.12)).normalize(), p = k => b0.clone().addScaledVector(n, largo * 0.35 * k).addScaledVector(d, largo * 0.75 * k * k);
        lock(hair, [p(0), p(0.4), p(0.75), p(1)], w, w * 0.8, mat, { nrm: V().crossVectors(d, V(d.z, 0, -d.x).normalize()).normalize(), th: 0.019, ol: 0.0034, comba: 0 }); };
      [[1.3, 5, 0.13, 0.034, 0.3], [0.98, 9, 0.125, 0.034, 0.45], [0.66, 12, 0.1, 0.031, 0.4], [0.3, 13, 0.075, 0.026, 0.25]].forEach(([e, n, largo, w, up], q) => { for (let i = 0; i < n; i++) { const a = (i + 0.5 * (q % 2)) / n * Math.PI * 2 + rv(-0.09, 0.09); if (Math.cos(a) > 0.35 && e < 0.6) continue; pua(a, e + rv(-0.05, 0.05), largo * rv(0.88, 1.14), w, Math.cos(a) > 0.6 ? up + 0.35 : up, (i + q) % 4 === 3 ? HB : HX); } });
    } else if (st === 'furia') {   // pelo de energía: puntas gruesas que se levantan hacia arriba y atrás + dos mechones sobre la frente
      cap(M.hair, 0.004);
      const spike = (bse, d, len, w, mat) => { const tA = V(d.z, 0, -d.x); if (tA.lengthSq() < 1e-6) tA.set(1, 0, 0); tA.normalize(); lock(hair, [bse.clone().addScaledVector(d, -0.015), bse.clone().addScaledVector(d, len * 0.5), bse.clone().addScaledVector(d, len)], w, w * 0.6, mat, { nrm: V().crossVectors(tA, d).normalize(), th: 0.016 }); };
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * Math.PI * 2 + rv(-0.08, 0.08), el = i % 3 === 0 ? rv(1.05, 1.35) : rv(0.45, 1.0), bse = sp(a, el, 0.96), rad = bse.clone().normalize(), front = Math.cos(a) > 0.5;
        const d = front ? rad.clone().multiplyScalar(0.35).add(V(0, 1, 0.05)).normalize() : rad.clone().multiplyScalar(0.55).add(V(0, 1, -0.32)).normalize();
        spike(bse, d, (front ? 0.13 : 0.18) + rv(0, 0.12) * (el > 1 ? 1.4 : 1), front ? 0.055 : 0.07, HM[i % 4]);
      }
      for (const s of [-1, 1]) spike(sp(s * 0.2, 1.05, 0.98), V(s * 0.25, -0.75, 0.62).normalize(), 0.14, 0.04, HB);
    } else if (st === 'short') {
      cap(M.hair, 0, HAIRLINE_F);
      corto(0.0155);
      lamina(hair, (u, v) => {   // el tupé: nace en la frente, se levanta y cae hacia atrás y hacia un lado
        const h = hebra(u, 9, 4), c = u * 2 - 1, m = Math.abs(c), alto = 0.034 * (1 - 0.55 * m ** 2.2), a = c * lerp(0.86, 0.62, v) + 0.34 * v * v, e = lerp(0.6 - 0.1 * m, 1.36, v ** 1.15) + 0.05 * h.az * v;
        return sobre(dirP(a, e), 0.004 + alto * Math.sin(Math.PI * Math.min(1, 0.06 + 0.86 * v ** 0.62)) + 0.0052 * h.alto * Math.sin(Math.PI * clamp(v * 0.9 + 0.08, 0, 1)));
      }, 63, 16, LX, { ancho: 9, gr: 0.006, ol: 0.0032 });
    }
    if (HL) this.auraQ.push({ kind: HL.fx, cols: [hairCfg.color, hairCfg.color2 ?? hairCfg.color, shade(hairCfg.color, 0.7)], a: hairCfg.color, b: hairCfg.color2 ?? hairCfg.color, bolt: HL.aura === 'bolt' });   // aura del peinado legendario
    if (acc.sweatband) mesh(face, G('sband', () => new THREE.TorusGeometry(0.128, 0.016, 8, 30).scale(0.93, 1, 1.04).rotateX(Math.PI / 2 - 0.3)), toon(0xffffff), { pos: [0, 0.078, -0.008], outline: 0.004 });

    /* ---------- accesorios rígidos (atados a huesos) ---------- */
    const ring = (y, extra, r, mat, par, yl, tilt = 0) => { const [, w, kf, kb] = src.torsoAt(y); const pts = []; for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, sa = Math.sin(a), ca = Math.cos(a); pts.push(V((w + extra) * sa, yl + sa * tilt, ((ca > 0 ? w * kf : w * kb) + extra) * ca)); } return mesh(par, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 56, r, 6, true), mat, { outline: 0.003 }); };
    const SK = SKIRTS[cfg.bottom?.type], skirt = !!SK, pantsInf = skirt ? 0.028 : 0.016, bY = skirt ? 0.07 : 0.06;   // con falda, el cinturón marca dónde empieza
    /* cinturón: una banda propia que se apoya en la cadera (o en la falda), con los cantos redondeados, y no una cáscara:
       inflada por las normales salía como un plato donde la cadera se abre. `yEn(a)` la altura en cada ángulo */
    const banda = (yEn, medio, sobre, mat) => {
      const GB = new GeoB(), PF = [[-1, -0.006], [-1, 0.0035], [-0.8, 0.0058], [0, 0.0064], [0.8, 0.0058], [1, 0.0035], [1, -0.012]], NC = 72, R0 = [], RA = [];
      for (let j = 0; j <= NC; j++) { const a = (j / NC * 2 - 1) * Math.PI, [p, c, q] = [-1, 0, 1].map(q => src.radioCadera(yEn(a) + q * medio, a)); R0.push((p + q) / 4 + c / 2 + sobre); RA.push((q - p) / 2); }   // RA: cuánto se inclina la banda (sigue a la cintura: derecha quedaba un hueco arriba)
      const cin = (a, o, y = 0) => { const q = (wrapA(a) / Math.PI + 1) / 2 * NC, j = Math.min(NC - 1, Math.floor(q)), rd = lerp(R0[j], R0[j + 1], q - j) + o; return V(Math.sin(a) * rd, yEn(a) + 0.06 + y, Math.cos(a) * rd); };   // en el espacio de la cadera
      GB.grid(PF.length, NC, (r, j) => { const a = (j / NC * 2 - 1) * Math.PI, q = PF[r], rd = R0[j] + RA[j] * q[0] * 0.85 + q[1], x = Math.sin(a) * rd, z = Math.cos(a) * rd, y = yEn(a) + q[0] * medio; GB.vert(x, ySp + y, z, j / NC, r / (PF.length - 1), torsoW(y, x), { t: 0, part: 0 }); });
      this.skin(GB.build().geo, mat, 0.004);
      return { cin };
    };
    if (cfg.belt && cfg.bottom?.type !== 'shorts') {
      const { cin } = banda(() => bY, 0.0165, skirt ? 0.0125 : 0.0165, toon(cfg.belt, { side: THREE.DoubleSide }));
      const belM = toon(cfg.belt, { side: THREE.DoubleSide }), bb = new Batch(), belO = new THREE.Color(cfg.belt).lerp(new THREE.Color(0x0a0808), 0.55).getHex();
      const gira = (geo, a, o, y = 0, mat = M.metal, ol = 0) => { const p = cin(a, o, y), n = cin(a, o + 0.01, y).sub(p).normalize(); bb.add(mat, geo, p.toArray(), [0, Math.atan2(n.x, n.z), 0], [1, 1, 1], ol); };
      gira(hebilla(0.05, 0.044, 0.0036), 0, 0.0105, 0, M.metal, 0.0016);
      for (let k = 0; k < 4; k++) gira(new THREE.CylinderGeometry(0.0021, 0.0021, 0.001, 8).rotateX(Math.PI / 2), 0.33 + k * 0.13, 0.0066, 0, toon(belO));   // los agujeros
      gira(new THREE.BoxGeometry(0.008, 0.038, 0.004), 0.265, 0.0078, 0, belM, 0.0016);   // la trabilla del cinturón
      if (!skirt) for (const a of [-0.62, 0.72, -1.9, 1.9, Math.PI]) gira(new THREE.BoxGeometry(0.0105, 0.05, 0.0035), a, 0.0072, -0.001, toon(cfg.bottom?.type === 'plaid' ? shade(cfg.bottom.color ?? 0xb3242a, 0.7) : cfg.bottom?.color ?? 0x4a5f86), 0.0016);   // las presillas del pantalón
      bb.build(hips);
    }
    if (acc.bulletBelt) {   // cartuchera cruzada: la banda, y en cada pasador una bala con su casquillo, su reborde y la punta de cobre
      const yB = a => -0.028 + 0.045 * Math.sin(a), { cin } = banda(yB, 0.014, 0.021, M.leather), bb = new Batch();
      const cas = new THREE.LatheGeometry([[0, -0.021], [0.0072, -0.021], [0.0072, -0.0185], [0.0058, -0.0175], [0.0066, -0.016], [0.0066, 0.009], [0.0052, 0.013]].map(q => new THREE.Vector2(...q)), 7), pun = new THREE.LatheGeometry([[0.0052, 0.013], [0.0048, 0.018], [0.0032, 0.0245], [0, 0.0285]].map(q => new THREE.Vector2(...q)), 7), cobre = pulido(0xc07a4a);
      for (let i = 0; i < 38; i++) { const a = (i / 38 * 2 - 1) * Math.PI, p = cin(a, 0.0105), n = cin(a, 0.02).sub(p), rt = [0, Math.atan2(n.x, n.z), 0.32 * Math.cos(a)]; bb.add(M.gold, cas, p.toArray(), rt); bb.add(cobre, pun, p.toArray(), rt); bb.add(M.leather, new THREE.BoxGeometry(0.0155, 0.012, 0.0155), cin(a, 0.0085).toArray(), [0, rt[1], 0]); }
      bb.build(hips);
    }
    if (acc.chain) {   // cadena del pantalón: eslabones de verdad, dos vueltas y un mosquetón en cada punta
      const bb = new Batch(), es = new THREE.TorusGeometry(0.0062, 0.0017, 4, 9).scale(1, 1.45, 1), rC = (a, y, o) => { const rd = src.radioCadera(y, a) + o; return V(Math.sin(a) * rd, y + 0.06, Math.cos(a) * rd); };
      for (const hondo of [0.085, 0.13]) {
        const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12, a = lerp(-0.62, -2.35, u); pts.push(rC(a, 0.03 - hondo * Math.sin(Math.PI * u) ** 0.8, 0.026)); }
        const cv = new THREE.CatmullRomCurve3(pts), L = cv.getLength(), n = Math.round(L / 0.0135);
        for (let k = 0; k <= n; k++) { const p = cv.getPointAt(k / n), t = cv.getTangentAt(k / n), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, t).multiply(new THREE.Quaternion().setFromAxisAngle(UP, k % 2 ? 0.75 : -0.75))); bb.add(M.metal, es, p.toArray(), [q.x, q.y, q.z]); }
      }
      for (const a of [-0.62, -2.35]) bb.add(M.metal, new THREE.TorusGeometry(0.0095, 0.0023, 6, 14).scale(1, 1.3, 1), rC(a, 0.036, 0.026).toArray(), [0, a, 0]);
      bb.build(hips, false, true);
    }
    if (SK) {
      // tiro alto: ajustada desde la cintura (s=0.085) hasta la cadera, luego se abre en tablas hasta el ruedo
      const NP = SK.pleat ? 22 : 0, GB = new GeoB(), NR = 18, NC = NP ? NP * 8 : 72, S0 = 0.075, HL = SK.HL, ang = [], ancho = [];
      for (let j = 0; j <= NC; j++) { ang.push((j / NC * 2 - 1) * Math.PI); ancho.push(0); }
      GB.grid(NR + 1, NC, (r, j) => {
        const t = r / NR, sS = S0 - HL * t, a = ang[j], f = smooth(clamp((t - 0.24) / 0.5, 0, 1)) * (0.45 + 0.55 * t), q = (j / NC * NP) % 1;
        // se apoya en lo más ancho que va encontrando (nunca se mete bajo la cadera) y las tablas se abren desde la costura
        ancho[j] = Math.max(NP ? ancho[j] : ancho[j] * 0.988, src.radioCadera(Math.max(sS, -0.12), a) + 0.0055 + 0.0145 * smooth(clamp(t / 0.24, 0, 1)));
        const tabla = NP ? (q < 0.8 ? q / 0.8 : (1 - q) / 0.2) - 0.5 : 0.35 * Math.sin(a * 5 + 1) * t, rad = ancho[j] + SK.flare * f + tabla * (NP ? 0.026 * f + 0.003 * smooth(clamp((t - 0.12) / 0.1, 0, 1)) : 0.012), x = Math.sin(a) * rad, z = Math.cos(a) * rad;
        const wt = 0.8 * smooth(clamp((-0.04 - sS) / 0.24, 0, 1)), pl = smooth(clamp(0.5 + x / 0.16, 0, 1)), W = new Map();
        for (const [bi, bw] of torsoW(sS, x)) W.set(bi, (W.get(bi) || 0) + bw * (1 - wt));
        W.set(B_TH[0], (W.get(B_TH[0]) || 0) + wt * pl); W.set(B_TH[1], (W.get(B_TH[1]) || 0) + wt * (1 - pl));
        GB.vert(x, this.hipRest + 0.06 + sS, z, j / NC, t, [...W], { t, part: 0 });
      });
      const telaF = m => telaMat(m, 'falda', ySp, 0xffffff, false, NP);
      const sk = this.skin(GB.build().geo, SK.leg ? legMat(SK.leg[0], cfg.bottom.color ?? 0x6a2ab8, vivo(cfg.bottom.color2, SK.leg[1]), { scale: SK.leg[2] }) : SK.plaid ? telaF(toon(0xffffff, { side: THREE.DoubleSide, map: plaidTex(cfg.bottom.color ?? 0xb3242a, [8, 2]) })) : telaF(toon(cfg.bottom.color ?? 0x161616, { side: THREE.DoubleSide })), 0.008); sk.castShadow = true;
    }
    if (cfg.bottom?.rips || cfg.bottom?.type === 'jeansRips') for (const i of [0, 1]) mesh(th[i], G('rip', () => new THREE.SphereGeometry(0.03, 10, 8).scale(1, 0.6, 0.35)), M.skin, { pos: [i ? -0.01 : 0.01, -0.43, 0.074], outline: 0.003 });
    if (cfg.legwear?.type === 'stockings') for (const i of [0, 1]) mesh(th[i], G('ruffle', () => new THREE.TorusGeometry(0.09, 0.012, 6, 24).rotateX(Math.PI / 2)), toon(cfg.legwear.ruffle ?? cfg.legwear.color ?? 0x8af06a), { pos: [0, -0.165, 0.004], scale: [0.95, 1, 0.95], outline: 0.003 });
    const tt = cfg.top?.type;
    const topY = x => { for (let y = 0.66; y > 0.45; y -= 0.003) if (src.torsoAt(y)[1] >= x) return y; return 0.5; };   // la altura del hombro a esa distancia del centro
    if (tt === 'leather' || tt === 'infernal') {
      const lz = y => src.frontZ(y) + 0.017, lapM = tt === 'infernal' ? legMat('lava', cfg.top.color ?? 0x1a0c08, 0xff5a10, { scale: 12 }) : null;
      mesh(torso, G('lcollar' + sw, () => new THREE.CylinderGeometry(0.085, 0.13, 0.1, 18, 1, true, Math.PI * 0.35, Math.PI * 1.3)), lapM ?? toon(shade(cfg.top.color, 1.3), { side: THREE.DoubleSide }), { pos: [0, 0.62, -0.01], outline: 0.004 });
      if (acc.studs) for (const s of [-1, 1]) for (let k = 0; k < 4; k++) for (const dz of [-0.022, 0.022]) {   // dos filas de tachas sobre el hombro, paradas en la superficie de verdad
        const X = s * (sw * 0.52 + k * 0.026), P = src.geo.attributes.position, N = src.geo.attributes.normal; let bi = 0, bd = 9;
        src.meta.forEach((m, i) => { if (m.part > 2 || N.getY(i) < 0.2) return; const d = Math.hypot(P.getX(i) - X, P.getZ(i) - dz) - P.getY(i) * 0.2; if (d < bd) { bd = d; bi = i; } });
        const n = V().fromBufferAttribute(N, bi), p = V().fromBufferAttribute(P, bi).addScaledVector(n, 0.0115); p.y -= ySp;
        const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, n)); mesh(torso, G('tacha', () => new THREE.LatheGeometry([[0.0078, 0], [0.0072, 0.0022], [0.0048, 0.006], [0, 0.017]].map(q => new THREE.Vector2(...q)), 10)), M.metal, { pos: p.toArray(), rot: [e.x, e.y, e.z], outline: 0 });
      }
    }
    if (tt === 'cromo') {   // hombreras cromadas con púas (siguen la mitad del brazo: enteras, con el brazo en alto quedaban en la axila)
      const pM = legMat('chrome', cfg.top.color ?? 0x8a92a6, 0xffffff, { scale: 12 }), spM = legMat('chrome', 0xd8dce6, 0x9ae8ff, { scale: 30, side: THREE.FrontSide });
      for (let i = 0; i < 2; i++) {
        const s = i ? -1 : 1, pg = new THREE.Group(); pg.position.set(s * 0.02, 0.024, 0); pg.rotation.z = -s * 0.5; pg.scale.setScalar(1.08); this.skel.bones[B_MED[i]].add(pg);
        mesh(pg, G('pauld', () => new THREE.SphereGeometry(0.085, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.62, 1.08)), pM, { outline: 0.004 });
        mesh(pg, G('pauld2', () => new THREE.SphereGeometry(0.07, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 0.62, 1.08)), pM, { pos: [s * 0.012, -0.03, 0], outline: 0.003 });
        for (let k = 0; k < 3; k++) mesh(pg, G('pspike', () => new THREE.ConeGeometry(0.012, 0.05, 6)), spM, { pos: [0, 0.05, (k - 1) * 0.04], rot: [(k - 1) * 0.35, 0, 0], outline: 0.002 });
      }
    }
    if ((tt === 'jacket' || tt === 'chaquetaNeon') && cfg.top.accent) {
      const accM = tt === 'chaquetaNeon' ? legMat('neon', cfg.top.accent, 0xffffff, { scale: 30, side: THREE.DoubleSide }) : toon(cfg.top.accent, { side: THREE.DoubleSide });
      // cuello bebé: banda pegada a los hombros; adelante baja en dos solapas redondas con una muesca al centro
      const yTop = fem ? 0.638 : 0.628, cEdge = a => { const fr = Math.max(0, Math.cos(a)); const A = Math.abs(a); return (fem ? 0.606 : 0.582) - 0.064 * fr * (0.4 + 0.6 * smooth(clamp(A / 0.34, 0, 1))) * (1 - smooth(clamp((A - 0.45) / 1.0, 0, 1))); };
      const cc = m => m.part === 0 ? Math.min(m.s - cEdge(m.a), yTop - m.s) : -1;
      this.skin(shellGeo(src, m => cc(m) > -0.03, m => 0.019 + 0.004 * smooth(clamp(1 - (m.s - cEdge(m.a)) / 0.03, 0, 1)), false, cc).geo, clipMat(accM), 0.004);
      const bowM = toon(cfg.top.bow ?? 0x1a1030, { side: THREE.DoubleSide }), bz = src.frontZ(0.53) + 0.024;   // la rosa del cuello: dos orejas, el nudo y dos colas
      mesh(torso, G('rosa', () => {
        const oreja2 = s => { const L = [], n = 14; for (let k = 0; k <= n; k++) { const t = k / n, a = t * Math.PI * 2, r = Math.sin(a / 2); for (const q of [-1, 1]) L.push(s * (0.006 + 0.03 * r * (1 - 0.15 * Math.cos(a))), 0.004 * Math.sin(a) + q * (0.005 + 0.0105 * r), 0.007 * Math.sin(a) * 1.4 + 0.002); } return L; };
        const cola = s => { const L = [], n = 8; for (let k = 0; k <= n; k++) { const t = k / n; for (const q of [-1, 1]) L.push(s * (0.003 + 0.02 * t) + q * (0.004 + 0.005 * t), -0.004 - 0.052 * t - (k === n ? q * s * 0.006 : 0), 0.002 + 0.006 * Math.sin(t * 3)); } return L; };
        return mergeGeometries([oreja2(1), oreja2(-1), cola(1), cola(-1)].map(p => { const g = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); for (let k = 0; k < p.length / 6 - 1; k++) { const a = k * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix); g.computeVertexNormals(); return g; }));
      }), bowM, { pos: [0, 0.532, bz], rot: [-0.18, 0, 0], outline: 0.003 });
      mesh(torso, G('knot', () => new THREE.SphereGeometry(0.0085, 12, 9).scale(1, 1.15, 0.8)), bowM, { pos: [0, 0.532, bz + 0.004], outline: 0.003 });
      for (let k = 0; k < 3; k++) { const y = 0.3 - k * 0.09; mesh(torso, G('button', () => latheGeo([[0, 0.0012], [0.0045, 0.0012], [0.006, 0.0032], [0.0082, 0.0026], [0.0086, 0], [0.008, -0.003]], 18).rotateX(Math.PI / 2)), toon(cfg.top.buttons ?? 0xff7ac8), { pos: [0, y, src.frontZ(y) + 0.015], outline: 0.002 }); }
      const sEnd = Math.min(...src.meta.filter(m => m.part === 1 && m.s >= -0.607 && m.s <= -0.56).map(m => m.s));
      const cuffI = m => { const u = smooth(clamp((-m.s - 0.49) / (-0.49 - sEnd), 0, 1)); return 0.024 + 0.017 * u + 0.004 * u * Math.cos(m.a * 9); };   // se abre poco y ondula (volado)
      this.skin(shellGeo(src, m => inA(m, -0.49, sEnd), cuffI).geo, accM, 0.004);
      this.skin(shellGeo(src, m => inA(m, -0.53, sEnd), m => cuffI(m) - 0.006).geo, toon(shade(cfg.top.accent, 0.82), { side: THREE.DoubleSide }), 0);   // cara interior
      // borde enrollado: tubo que recorre el último anillo de la campana, con los mismos pesos de piel
      const P = src.geo.attributes.position, N = src.geo.attributes.normal, SI = src.geo.attributes.skinIndex, SW = src.geo.attributes.skinWeight;
      for (const part of [1, 2]) {
        const ring = []; src.meta.forEach((m, i) => { if (m.part === part && m.s === sEnd && !ring.some(r => Math.abs(src.meta[r].a - m.a) < 1e-4)) ring.push(i); });
        ring.sort((a, b) => src.meta[a].a - src.meta[b].a);
        const pos = [], si = [], sw = [], idx = [], RS = 6, n = ring.length;
        for (const i of ring) {
          const k = cuffI(src.meta[i]) - 0.002, c = V(P.getX(i), P.getY(i), P.getZ(i)).addScaledVector(V(N.getX(i), N.getY(i), N.getZ(i)), k), nn = V(N.getX(i), 0, N.getZ(i)).normalize();
          for (let j = 0; j < RS; j++) { const t = j / RS * Math.PI * 2; pos.push(c.x + nn.x * Math.cos(t) * 0.0055, c.y + Math.sin(t) * 0.0055, c.z + nn.z * Math.cos(t) * 0.0055); si.push(SI.getX(i), SI.getY(i), SI.getZ(i), SI.getW(i)); sw.push(SW.getX(i), SW.getY(i), SW.getZ(i), SW.getW(i)); }
        }
        for (let a = 0; a < n; a++) for (let j = 0; j < RS; j++) { const b = (a + 1) % n, A = a * RS + j, B = a * RS + (j + 1) % RS, C = b * RS + j, D = b * RS + (j + 1) % RS; idx.push(A, C, B, B, C, D); }
        const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); rg.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); rg.setIndex(idx); rg.computeVertexNormals();
        this.skin(rg, accM, 0.003);
      }
    }
    /* collares: cadenas que siguen la superficie (alta detrás del cuello, caen adelante) o bandas ajustadas al cuello */
    const nk = cfg.necklace?.type && cfg.necklace.type !== 'none' ? cfg.necklace.type : null, nkM = nk === 'perlas' ? toon(cfg.necklace.color ?? 0xc9ccd6) : pulido(cfg.necklace?.color ?? 0xc9ccd6);
    const sobreT = ['tee', 'longsleeve'].includes(tt) ? 0.0145 : 0.007;   // la cadena va por fuera de la polera
    const yAtR = (a, r) => { let lo = 0.5, hi = 0.66; for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (Math.hypot(...src.surfAt(mid, a)) > r) lo = mid; else hi = mid; } return (lo + hi) / 2; };
    const chainPts = front => {   // adelante baja sin abrirse hacia los hombros: mantiene la x del cuello y busca la superficie del pecho a esa x
      const pw = 2 / 2.3, cy = a => lerp(yAtR(a, 0.088), front, Math.max(0, Math.cos(a)) ** 1.6), pts = [];
      const chainAt = a => {
        const yb = yAtR(a, 0.088), y = cy(a), xb = src.surfAt(yb, a)[0];
        if (Math.cos(a) <= 0) return [xb, y, src.surfAt(y, a)[1]];
        const w = src.torsoAt(y)[1], sa = Math.sign(xb) * Math.min(1, (Math.abs(xb) / w) ** (1 / pw)), [x, z] = src.surfAt(y, Math.asin(sa));
        return [x, y, z];
      };
      for (let k = 0; k < 48; k++) { const [x, y, z] = chainAt(k / 48 * Math.PI * 2), L = Math.hypot(x, z) || 1; pts.push(V(x / L * (L + sobreT), y, z / L * (L + sobreT))); }
      for (let it = 0; it < 3; it++) { const C = pts.map(p => p.clone()); pts.forEach((p, k) => { const m = C[(k + 47) % 48].clone().add(C[(k + 1) % 48]).multiplyScalar(0.5), z = p.z; p.lerp(m, 0.5); p.z = z > 0 ? Math.max(p.z, z - 0.001) : p.z; }); }   // sin quiebres
      return { pts, py: cy(0) };
    };
    const neckAt = (y, a, out) => { const [x, z] = src.surfAt(y, a), L = Math.hypot(x, z) || 1; return V(x / L * (L + out), y - 0.59, z / L * (L + out)); };   // en el espacio del hueso del cuello
    if (nk === 'colmillo' || nk === 'placas' || nk === 'corazon') {
      const { pts, py } = chainPts(nk === 'corazon' ? 0.53 : 0.515), fz = y => src.frontZ(y) + sobreT + 0.004;
      mesh(torso, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 140, nk === 'placas' ? 0.0019 : 0.0026, 5, true), nkM, { outline: 0.0012 });
      mesh(torso, G('loop', () => new THREE.TorusGeometry(0.0055, 0.0016, 5, 12)), nkM, { pos: [0, py - 0.006, fz(py)], outline: 0 });
      if (nk === 'colmillo') mesh(torso, G('pend2', () => new THREE.ConeGeometry(0.011, 0.034, 4).rotateY(Math.PI / 4).scale(1, 1, 0.35)), toon(cfg.necklace.pendant ?? 0xf0e6cc), { pos: [0, py - 0.024, fz(py - 0.024)], rot: [-0.12, 0, Math.PI], outline: 0.0018 });
      if (nk === 'placas') for (const k of [0, 1]) mesh(torso, G('tag', () => new THREE.BoxGeometry(0.02, 0.033, 0.0025)), toon(cfg.necklace.pendant ?? 0xd2d5de), { pos: [k * 0.009 - 0.004, py - 0.025 - k * 0.006, fz(py - 0.025) + 0.002 + k * 0.002], rot: [-0.1, 0, k * 0.3 - 0.12], outline: 0.0015 });
      if (nk === 'corazon') mesh(torso, G('hpend', () => new THREE.ExtrudeGeometry(heartShape(0.016), { depth: 0.004, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2 })), toon(cfg.necklace.pendant ?? 0xff4a9a), { pos: [0, py - 0.026, fz(py - 0.026)], rot: [-0.12, 0, 0], outline: 0.0015 });
    }
    if (nk === 'perlas') { const curve = new THREE.CatmullRomCurve3(chainPts(0.545).pts, true), bb = new Batch(), pg = new THREE.SphereGeometry(0.0062, 8, 6), n = Math.floor(curve.getLength() / 0.0126); for (let k = 0; k < n; k++) { const q = curve.getPointAt(k / n); bb.add(nkM, pg, [q.x, q.y, q.z]); } bb.build(torso); }
    if (['colmilloFuego', 'amuleto', 'corazonCristal', 'lunaCollar', 'calaveraCr', 'mariposaCollar'].includes(nk)) {   // legendarios: cadena con brillo + dije animado
      const { pts, py } = chainPts(nk === 'corazonCristal' || nk === 'lunaCollar' || nk === 'mariposaCollar' ? 0.53 : 0.515), fz = y => src.frontZ(y) + sobreT + 0.007, nC = cfg.necklace.color ?? 0xff6a1a;
      const chM = nk === 'colmilloFuego' ? legMat('chrome', 0x2a2a30, 0xff8a3a, { scale: 60 }) : nk === 'amuleto' ? legMat('chrome', 0xc9ccd6, 0x9ae8ff, { scale: 60 }) : nk === 'corazonCristal' || nk === 'mariposaCollar' ? legMat('glitter', 0xf0d8ff, 0xffffff) : nk === 'calaveraCr' ? legMat('chrome', 0x9aa0b0, 0xffffff, { scale: 60 }) : legMat('chrome', 0xd9a63a, 0xfff2a0, { scale: 60 });
      mesh(torso, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 140, 0.0027, 5, true), chM, { outline: 0.0012 });
      mesh(torso, G('loop', () => new THREE.TorusGeometry(0.0055, 0.0016, 5, 12)), chM, { pos: [0, py - 0.006, fz(py)], outline: 0 });
      const y1 = py - 0.03, pend = (geo, mat, o = {}) => mesh(torso, geo, mat, { pos: [0, y1, fz(y1) + 0.002], rot: [-0.12, 0, 0], outline: 0.0015, ...o });
      if (nk === 'colmilloFuego') { const fM = legMat('fire', nC, 0xffe060, { scale: 70 }); pend(G('dfang', () => new THREE.ConeGeometry(0.014, 0.05, 5).scale(1, 1, 0.45)), fM, { rot: [-0.12, 0, Math.PI], pos: [0, y1 - 0.008, fz(y1 - 0.008)] }); for (const s of [-1, 1]) mesh(torso, G('dfang2', () => new THREE.ConeGeometry(0.008, 0.026, 5).scale(1, 1, 0.45)), fM, { pos: [s * 0.022, py - 0.016, fz(py - 0.016)], rot: [-0.12, 0, Math.PI + s * 0.35], outline: 0.0012 }); }
      if (nk === 'amuleto') { pend(G('amu', () => new THREE.CylinderGeometry(0.024, 0.024, 0.006, 24).rotateX(Math.PI / 2)), legMat('electric', 0x10184a, nC, { scale: 70 })); pend(G('amuR', () => new THREE.TorusGeometry(0.024, 0.0025, 6, 28)), chM, { outline: 0.001 }); pend(G('amuB', () => new THREE.ExtrudeGeometry(boltShape(0.03), { depth: 0.002, bevelEnabled: false })), new THREE.MeshBasicMaterial({ color: new THREE.Color(nC).multiplyScalar(2.4) }), { pos: [0, y1, fz(y1) + 0.006], outline: 0 }); }
      if (nk === 'calaveraCr') {   // calavera cromada con ojos que brillan
        pend(G('skullP', () => new THREE.SphereGeometry(0.016, 14, 10).scale(1, 1.05, 0.7)), chM);
        mesh(torso, G('skullJ', () => new THREE.BoxGeometry(0.017, 0.01, 0.009)), chM, { pos: [0, y1 - 0.016, fz(y1 - 0.016) + 0.002], outline: 0.0012 });
        const eyeM = new THREE.MeshBasicMaterial({ color: new THREE.Color(nC).multiplyScalar(2.6) });
        for (const sx of [-1, 1]) mesh(torso, G('skullE', () => new THREE.SphereGeometry(0.0042, 8, 6)), eyeM, { pos: [sx * 0.0058, y1 + 0.001, fz(y1) + 0.0105], outline: 0 });
      }
      if (nk === 'mariposaCollar') {   // mariposa holográfica: dos pares de alas y cuerpo
        const W1 = new THREE.ExtrudeGeometry(shapeFrom(q => { q.moveTo(0, 0); q.bezierCurveTo(0.008, 0.022, 0.032, 0.028, 0.03, 0.007); q.bezierCurveTo(0.028, -0.003, 0.013, -0.002, 0.004, -0.001); q.bezierCurveTo(0.022, -0.006, 0.023, -0.026, 0.008, -0.021); q.bezierCurveTo(0.003, -0.016, 0.001, -0.008, 0, 0); }), { depth: 0.003, bevelEnabled: false }).translate(0, 0, -0.0015);
        pend(G('bflyW', () => mergeGeometries([W1, W1.clone().scale(-1, 1, 1)])), legMat('holo', nC, 0xffffff, { scale: 90, side: THREE.DoubleSide }));
        mesh(torso, G('bflyB', () => new THREE.CapsuleGeometry(0.003, 0.02, 3, 6)), toon(0x1a1030), { pos: [0, y1 - 0.002, fz(y1) + 0.004], outline: 0.001 });
      }
      if (nk === 'corazonCristal') pend(G('hpendL', () => new THREE.ExtrudeGeometry(heartShape(0.024), { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }).translate(0, 0, -0.003)), legMat('crystal', nC, 0xffffff, { scale: 90 }));
      if (nk === 'lunaCollar') { pend(G('moonP', () => new THREE.ExtrudeGeometry(crescentShape(0, 0, 0.026, -0.014, 0.008, 0.021), { depth: 0.005, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 1 }).translate(0, 0, -0.0025)), legMat('galaxy', nC, 0x2ad8ff, { scale: 90 })); for (const [x, y, r] of [[0.03, 0.014, 0.008], [-0.026, -0.012, 0.006]]) mesh(torso, G('mstar' + r, () => new THREE.ExtrudeGeometry(starShape(0, 0, r, r * 0.42), { depth: 0.002, bevelEnabled: false })), legMat('glitter', 0xffd23a, 0xffffff), { pos: [x, y1 + y, fz(y1 + y) + 0.003], outline: 0.001 }); }
    }
    if (nk === 'pinchos' || nk === 'choker' || nk === 'chokerTachas') {   // banda pegada al cuello (se deforma con él) + piezas rígidas en el hueso del cuello
      const y0 = fem ? 0.655 + (b.neck ?? 0) * 0.5 : 0.652, hw = nk === 'pinchos' ? 0.015 : 0.0105, yA = a => y0 - (fem ? 0.006 : 0) * Math.cos(a), bc = m => m.part === 0 ? hw - Math.abs(m.s - yA(m.a)) : -1;   // mujer: la banda baja un poco por delante, como un collar real
      this.skin(shellGeo(src, m => bc(m) > -0.03, 0.006, false, bc).geo, clipMat(toon(nk === 'choker' ? cfg.necklace.color ?? 0x161616 : 0x161214, { side: THREE.DoubleSide })), 0.003);
      const bb = new Batch();
      if (nk === 'pinchos') for (let k = 0; k < 11; k++) { const a = (k / 10 - 0.5) * 3.4, q = neckAt(yA(a), a, 0.006); bb.add(nkM, new THREE.ConeGeometry(0.0055, 0.016, 6), [q.x, q.y, q.z], [Math.cos(a) * Math.PI / 2, 0, -Math.sin(a) * Math.PI / 2]); }
      if (nk === 'chokerTachas') for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2.8; if (Math.abs(a) < 0.2) continue; const q = neckAt(yA(a), a, 0.0062); bb.add(nkM, new THREE.SphereGeometry(0.0036, 6, 4), [q.x, q.y, q.z]); }
      bb.build(this.neck);
      const pf = neckAt(yA(0), 0, 0.0075);
      mesh(this.neck, G('oring', () => new THREE.TorusGeometry(0.0075, 0.0017, 5, 14)), nk === 'choker' ? M.metal : nkM, { pos: [pf.x, pf.y - 0.007, neckAt(yA(0) - 0.007, 0, 0.0075).z], outline: 0 });
      if (nk === 'choker') mesh(this.neck, G('hcharm', () => new THREE.ExtrudeGeometry(heartShape(0.008), { depth: 0.003, bevelEnabled: false })), toon(cfg.necklace.pendant ?? 0xff4a9a), { pos: [pf.x, pf.y - 0.02, neckAt(yA(0) - 0.02, 0, 0.0075).z], outline: 0.001 });   // el cuello fino se ensancha abajo: el dije va sobre la piel de su propia altura
    }
    /* pulseras (no se ven bajo los puños de la chaqueta) */
    const brT = cfg.bracelets?.type && cfg.bracelets.type !== 'none' && !((tt === 'jacket' || tt === 'chaquetaNeon') && cfg.top.accent) ? cfg.bracelets.type : null, brC = cfg.bracelets?.color ?? 0x161616, brM = ['cadena', 'aros', 'puas'].includes(brT) ? pulido(brC) : toon(brC);
    if (brT) for (const i of [0, 1]) {
      const bb = new Batch(), Y = -0.275, sd = i ? -1 : 1, ring = (n, r, fn) => { for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; fn(a, Math.sin(a) * r, Math.cos(a) * r, k); } };
      const spike = (a, x, z, mat, geo) => bb.add(mat, geo, [x, Y, z], [Math.cos(a) * Math.PI / 2, 0, -Math.sin(a) * Math.PI / 2]);
      if (brT === 'tachas' || brT === 'cuero') mesh(fa[i], G('munequera' + brT, () => { const q = brT === 'cuero' ? 0.035 : 0.025; return latheGeo([[0.0385, -q], [0.043, -q], [0.0462, -q + 0.0022], [0.0467, -q + 0.006], [0.0445, -q + 0.0075], [0.0443, 0], [0.0438, q - 0.0075], [0.0458, q - 0.006], [0.0452, q - 0.0022], [0.042, q], [0.0385, q]], 28).translate(0, Y, 0); }), brM, { outline: 0.004 });
      if (brT === 'tachas') for (const [dy, d0] of [[-0.0085, 0], [0.0085, 0.5]]) for (let k = 0; k < 12; k++) { const a = (k + d0) / 12 * Math.PI * 2; bb.add(M.metal, new THREE.LatheGeometry([[0.0052, 0], [0.0046, 0.0016], [0.0034, 0.0034], [0, 0.0072]].map(q => new THREE.Vector2(...q)), 8), [Math.sin(a) * 0.0438, Y + dy, Math.cos(a) * 0.0438], [Math.cos(a) * Math.PI / 2, 0, -Math.sin(a) * Math.PI / 2]); }
      if (brT === 'cuero') for (const dy of [-0.0155, 0.0155]) {   // dos correas con su hebilla
        bb.add(toon(shade(brC, 0.55)), latheGeo([[0.044, -0.0075], [0.0468, -0.0068], [0.0474, 0], [0.0468, 0.0068], [0.044, 0.0075]], 28), [0, Y + dy, 0]);
        bb.add(M.metal, hebilla(0.017, 0.019, 0.0017).rotateY(Math.PI / 2 * sd), [sd * 0.0495, Y + dy, 0]);
        for (let k = 1; k < 4; k++) { const a = sd * Math.PI / 2 + k * 0.32; bb.add(M.metal, new THREE.SphereGeometry(0.0016, 6, 4), [Math.sin(a) * 0.0474, Y + dy, Math.cos(a) * 0.0474]); }
      }
      if (brT === 'cadena') ring(20, 0.045, (a, x, z, k) => bb.add(brM, new THREE.TorusGeometry(0.0066, 0.0019, 6, 12).scale(1, 1.4, 1).rotateZ(Math.PI / 2).rotateX(k % 2 ? 0.8 : -0.8), [x, Y, z], [0, a, 0]));
      if (brT === 'aros') for (let k = 0; k < 3; k++) bb.add(k === 1 ? M.gold : brM, new THREE.TorusGeometry(0.0475, 0.0032, 5, 22).rotateX(Math.PI / 2 + (k - 1) * 0.12), [0, Y + 0.01 - k * 0.012, 0]);
      if (brT === 'perlas') ring(16, 0.047, (a, x, z) => bb.add(brM, new THREE.SphereGeometry(0.0058, 8, 6), [x, Y, z]));
      if (brT === 'puas') { mesh(fa[i], G('wristP', () => new THREE.CylinderGeometry(0.044, 0.045, 0.024, 14).translate(0, Y, 0)), toon(0x161214), { outline: 0.003 }); ring(8, 0.046, (a, x, z) => spike(a, x, z, brM, new THREE.ConeGeometry(0.0045, 0.016, 5))); }
      if (brT === 'magmaBr') { mesh(fa[i], G('wristM', () => new THREE.CylinderGeometry(0.045, 0.047, 0.075, 16).translate(0, Y, 0)), legMat('lava', brC, 0xff5a10, { scale: 50 }), { outline: 0.004 }); ring(8, 0.048, (a, x, z) => spike(a, x, z, legMat('chrome', 0x3a3a44, 0xff8a3a, { scale: 80 }), new THREE.ConeGeometry(0.006, 0.016, 5))); }
      if (brT === 'teslaBr') { mesh(fa[i], G('wristT', () => new THREE.CylinderGeometry(0.044, 0.045, 0.06, 14).translate(0, Y, 0)), legMat('electric', 0x10184a, brC, { scale: 80 }), { outline: 0.003 }); for (let k = 0; k < 4; k++) bb.add(legMat('chrome', 0x9aa0b0, 0xffffff, { scale: 80 }), new THREE.TorusGeometry(0.047, 0.0035, 6, 22).rotateX(Math.PI / 2), [0, Y + 0.024 - k * 0.016, 0]); }
      if (brT === 'diamanteBr') for (let k = 0; k < 3; k++) bb.add(legMat(k === 1 ? 'crystal' : 'glitter', brC, 0xffffff, { scale: 90 }), new THREE.TorusGeometry(0.0475, 0.0042, 6, 24).rotateX(Math.PI / 2 + (k - 1) * 0.12), [0, Y + 0.012 - k * 0.013, 0]);
      if (brT === 'galaxiaBr') { mesh(fa[i], G('wristG', () => new THREE.CylinderGeometry(0.045, 0.047, 0.07, 16).translate(0, Y, 0)), legMat('galaxy', brC, 0x3ad8ff, { scale: 50 }), { outline: 0.004 }); for (const dy of [-0.034, 0.034]) bb.add(legMat('chrome', 0xc9ccd6, 0xffffff, { scale: 80 }), new THREE.TorusGeometry(0.0475, 0.0032, 6, 22).rotateX(Math.PI / 2), [0, Y + dy, 0]); }
      if (brT === 'fuegoBr') for (let k = 0; k < 3; k++) bb.add(legMat('fire', brC, 0xffe060, { scale: 60 }), new THREE.TorusGeometry(0.047, 0.0045, 8, 26).rotateX(Math.PI / 2 + (k - 1) * 0.15), [0, Y + 0.012 - k * 0.012, 0]);
      if (brT === 'luzBr') for (let k = 0; k < 2; k++) bb.add(legMat('neon', brC, 0x4ad8ff, { scale: 60 }), new THREE.TorusGeometry(0.047, 0.005, 8, 26).rotateX(Math.PI / 2), [0, Y + 0.008 - k * 0.016, 0]);
      bb.build(fa[i]);
    }

    /* ---------- manos y pies ---------- */
    if (!['completos', 'largos', 'tesla', 'garrasMagma', 'guanteHolo'].includes(glT)) {   // uñas: óvalo plano sobre la última falange
      const nM = toon(cfg.nails ?? new THREE.Color(cfg.skin).lerp(new THREE.Color(0xffd2c8), 0.5).getHex(), { gradientMap: GRAD_SOFT }), pos = [], idx = [], SI = [], SW = [];
      for (let i = 0; i < 2; i++) for (let k = 0; k < 5; k++) {   // las diez en una sola malla: cada una sigue a su última falange
        const H = src.hand[i], u = H.mano.una(k), b0 = pos.length / 3, sd = i ? -1 : 1; for (let q = 0; q < u.pos.length; q += 3) { pos.push(H.wrist.x + u.pos[q] * sd, H.wrist.y + u.pos[q + 1], u.pos[q + 2]); SI.push(B_HAND[i] + 3 + k * 3, 0, 0, 0); SW.push(1, 0, 0, 0); }
        for (let q = 0; q < u.idx.length; q += 3) idx.push(b0 + u.idx[q], b0 + u.idx[q + (i ? 2 : 1)], b0 + u.idx[q + (i ? 1 : 2)]);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); g.setIndex(idx); g.computeVertexNormals();
      this.skin(g, nM, 0.0006);
    }
    if (glT === 'tachas') for (let i = 0; i < 2; i++) { const sd = i ? -1 : 1; for (let k = 0; k < 4; k++) mesh(fingB[i][k][0], G('kstud', () => new THREE.ConeGeometry(0.0042, 0.009, 6)), M.metal, { pos: [sd * 0.0168, -0.001, 0], rot: [0, 0, -sd * Math.PI / 2], outline: 0.0015 }); }
    if (glT === 'garrasMagma') {   // garras de metal en la punta de cada dedo
      const cM = legMat('chrome', 0x3a3a44, 0xff8a3a, { scale: 60, side: THREE.FrontSide }), _m = new THREE.Matrix4();
      for (let i = 0; i < 2; i++) src.hand[i].tips.forEach((T, k) => {
        const g = new THREE.ConeGeometry(1, 1, 6).translate(0, 0.5, 0); g.scale(T.r * 0.7, 0.022, T.r * 0.55).applyMatrix4(_m.makeBasis(V().crossVectors(T.d, T.n), T.d, T.n));
        const J = src.hand[i].fingers[k][2]; mesh(fingB[i][k][2], g, cM, { pos: [T.p.x - J.x, T.p.y - J.y, T.p.z - J.z], outline: 0.0015 });
      });
    }
    if (glT === 'tesla') for (let i = 0; i < 2; i++) { const sd = i ? -1 : 1; for (let k = 0; k < 4; k++) mesh(fingB[i][k][0], G('tstud', () => new THREE.SphereGeometry(0.0045, 8, 6)), legMat('neon', 0x6ad8ff, 0xffffff, { scale: 80 }), { pos: [sd * 0.0148, -0.001, 0], outline: 0.001 }); }
    this.arms = [0, 1].map(i => ({ hand: { g: handB[i], fingers: fingB[i] }, elbow: V(), wrist: V(), side: i === 0 ? 1 : -1 }));
    this.tgt = [new THREE.Object3D(), new THREE.Object3D()];
    const weltM = shoeLeg ? new THREE.MeshBasicMaterial({ color: new THREE.Color(({ lava: 0xff6a1a, chrome: 0x9ae8ff, crystal: 0xbfe8ff })[shoeLeg[1]] ?? 0xff9ae8).multiplyScalar(2.2) }) : null;   // vivo de la suela que brilla
    this.legs = [0, 1].map(i => {
      const side = i === 0 ? 1 : -1;
      const foot = new THREE.Group(); foot.rotation.order = 'YXZ'; root.add(foot);   // primero hacia dónde apunta, después la punta arriba o abajo
      const claroZ = new THREE.Color(shC).lerp(new THREE.Color(0xd8d0c8), 0.38).getHex(), viraM = weltM ?? toon(cfg.shoes?.trim ?? (shoeK === 'boot' ? 0x6b4a2c : shoeK === 'sneaker' ? (shoeT === 'sneaker' ? shC : 0xd8262b) : 0x42d64a));
      const ZM = {   // el zapato por materiales: [material, contorno]
        cuero: [M.shoe, 0.006], forro: [toon(shade(shC, 0.55), { side: THREE.DoubleSide }), 0], suela: [M.sole, 0.006], vira: [viraM, 0], goma: [M.sole, 0.002], metal: [M.metal, 0],
        cordon: [toon(cfg.shoes?.laces ?? (shoeK === 'boot' ? 0xb08a5a : 0xf6f2e8)), 0.0016], hilo: [toon(claroZ), 0], correa: [shoeLeg ? M.shoe : toon(shade(shC, 0.72)), 0.003],
      };
      const pz = G('zapato' + shoeT + i, () => zapato(shoeK, shoeT, side));
      for (const k in pz) mesh(foot, pz[k], ZM[k][0], { outline: ZM[k][1], shadow: k === 'cuero', fino: k === 'metal' || k === 'hilo' || k === 'cordon' });
      // punto de reposo de la superficie de la pierna → espacio del hueso de la tibia
      const legPt = (s0, a, out) => { let bi = 0, bd = 1e9; src.meta.forEach((m, k) => { if (m.part !== 3 + i) return; const d = (m.s - s0) ** 2 + (wrapA(m.a - a) * 0.05) ** 2; if (d < bd) { bd = d; bi = k; } }); const P = src.geo.attributes.position, N = src.geo.attributes.normal; return sh[i].worldToLocal(V().fromBufferAttribute(P, bi).addScaledVector(V().fromBufferAttribute(N, bi), out)); };
      if (shoeT === 'chelsea' && !larga) mesh(sh[i], G('ptab', () => new THREE.BoxGeometry(0.024, 0.04, 0.005)), toon(shade(shC, 0.6)), { pos: legPt(-0.8, Math.PI, 0.02).toArray(), outline: 0.002 });
      if (shoeT === 'hightops') mesh(sh[i], G('hstar', () => new THREE.ExtrudeGeometry(starShape(0, 0, 0.022, 0.009), { depth: 0.003, bevelEnabled: false }).rotateY(Math.PI / 2)), toon(new THREE.Color(cfg.ui || '#ffffff').getHex()), { pos: legPt(-0.91, side * Math.PI / 2, 0.018).toArray(), rot: [0, side > 0 ? 0 : Math.PI, 0], outline: 0.0015 });
      if (shoeT === 'tallboots') for (const y of [-0.58, -0.7, -0.82]) mesh(sh[i], G('tbuck', () => hebilla(0.026, 0.03, 0.0026).rotateY(Math.PI / 2)), M.metal, { pos: legPt(y, side * Math.PI / 2, 0.0245).toArray(), rot: [0, side > 0 ? 0 : Math.PI, 0], outline: 0.0012 });
      if ((shoeT === 'boot' || shoeT === 'hightops') && !larga) {   // los cordones siguen por la caña
        const F = shoeT === 'boot' ? [-0.955, -0.92, -0.885, -0.85, -0.82] : [-0.955, -0.93, -0.9, -0.87], ex = shoeT === 'boot' ? 0.0225 : 0.021, bb = new Batch(), an = 0.42, r = shoeT === 'boot' ? 0.0032 : 0.0036;
        const at = (y, a, o) => legPt(y, a, ex + o), hilo = pts => bb.add(ZM.cordon[0], new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 7, r, 5));
        F.forEach((y, k) => {
          for (const q of [-1, 1]) bb.add(M.metal, new THREE.SphereGeometry(0.0042, 7, 5), at(y, q * an, 0.0015).toArray());
          if (k < F.length - 1) for (const q of [-1, 1]) { const y2 = F[k + 1], A = at(y, q * an, 0.002), C = at(y2, -q * an, 0.002), m = A.clone().lerp(C, 0.5); m.z = at((y + y2) / 2, 0, 0.004 + (q > 0 ? 0.0035 : 0)).z; hilo([A, m, C]); }
        });
        const c = at(F[F.length - 1], 0, 0.007); bb.add(ZM.cordon[0], new THREE.SphereGeometry(r * 1.8, 8, 6), c.toArray());
        for (const q of [-1, 1]) { hilo([at(F[F.length - 1], q * an, 0.002), c]); hilo([c, c.clone().add(V(q * 0.02, 0.008, 0.006)), c.clone().add(V(q * 0.034, -0.006, 0.008)), c.clone().add(V(q * 0.02, -0.01, 0.01)), c]); hilo([c, c.clone().add(V(q * 0.012, -0.014, 0.01)), c.clone().add(V(q * 0.017, -0.04, 0.009))]); }
        bb.build(sh[i], false, true);
      }
      if (cfg.shoes?.type === 'botasCromo') for (let k = 0; k < 2; k++) mesh(foot, G('hspike', () => new THREE.ConeGeometry(0.009, 0.03, 6)), M.shoe, { pos: [0, -0.035 + k * 0.026, -0.085], rot: [-Math.PI / 2, 0, 0], outline: 0.002 });
      if (cfg.shoes?.type === 'botasInfierno' && i === 0) this.auraQ.push({ kind: 'lava', cols: [shC], a: 0xff5a10, b: 0xffd040 });   // brasas en los tobillos
      const ft = V(side * 0.21, this.ankleH, side > 0 ? 0.08 : -0.05);
      return { foot, knee: V(), ankle: V(), ft, cur: ft.clone(), yaw: side * 0.28, side, pitch: 0, w: null, paso: null };
    });
    this.poleMk = [new THREE.Object3D(), new THREE.Object3D()]; this.poleMk[0].position.set(sw + 0.3, -0.55, 0.05); this.poleMk[1].position.set(-sw - 0.35, 0.55, 0.22); torso.add(...this.poleMk);   // codo de la púa alto y atrás: el antebrazo pasa por encima del borde de la guitarra
    /* el cantante: los codos abajo y afuera (con el polo de la púa, el brazo del micrófono quedaba estirado
       adelante, a la altura del hombro). El puño en alto del guitarrista lleva el codo afuera y adelante, más
       bajo que la mano (con el de la púa salía un ala de pollo: el brazo de lado y el antebrazo de pie) */
    if (kind === 'singer') { this.poleMk[0].position.set(sw + 0.5, 0.05, -0.3); this.poleMk[1].position.set(-sw - 0.4, -0.25, -0.12); }
    if (kind === 'drummer') this.poleMk.forEach((o, i) => o.position.set((i ? -1 : 1) * (sw + 0.32), -0.2, -0.1));   // codos afuera, bajos y algo atrás, como quien toca sentado
    this.poleRest = this.poleMk.map(o => o.position.clone());
    this.poleAlto = V(-sw - 0.5, 0.35, 0.55);

    /* ---------- extras según el papel ---------- */
    if (kind === 'guitar') {
      const gt = this.gtr = makeGuitar(cfg.guitar);
      const vx = ({ vee: 0.06, explorer: 0.04, hacha: 0.05, rayoG: 0.05, mariposa: 0.03, luna: 0.02 })[cfg.guitar.type] ?? 0;
      this.gBase = { x: -0.09 + vx, y: 0.08, z: src.frontZ(0.08) + 0.1 + (SK ? 0.01 : 0), rx: -0.1, ry: -0.38, rz: 0.42 };
      gt.g.position.set(this.gBase.x, this.gBase.y, this.gBase.z); gt.g.rotation.set(this.gBase.rx, this.gBase.ry, this.gBase.rz); gt.g.scale.setScalar(0.9); torso.add(gt.g); gt.g.updateMatrix();
      const tb = V(gt.T.tailBtn[0], gt.T.tailBtn[1], -0.02).applyMatrix4(gt.g.matrix), hb = V(gt.T.hornBtn[0], gt.T.hornBtn[1], -0.02).applyMatrix4(gt.g.matrix);
      const ti = ['leather', 'jacket', 'infernal', 'cromo'].includes(tt) ? 0.02 : 0.01;
      const conCuello = fem && (cfg.top.type === 'jacket' || cfg.top.type === 'chaquetaNeon') && cfg.top.accent;   // la correa pasa por encima del cuello bebé (si no, lo atraviesa)
      this.armaCorrea(src, [hb, tb], sw, waist, ti, conCuello, topY, gt.g, SK);
      mesh(this.arms[1].hand.g, G('plectrum', () => new THREE.CylinderGeometry(0.0125, 0.0125, 0.0014, 3).rotateX(Math.PI / 2)), toon(new THREE.Color(cfg.ui || '#ffffff').getHex()), { pos: [0.061, -0.0715, 0.0295], rot: [0, 0, Math.PI / 2], outline: 0.001 });
      this.ovS = new THREE.Object3D(); this.ovF = new THREE.Object3D(); torso.add(this.ovS, this.ovF);
    } else if (kind === 'singer') {
      torso.add(this.tgt[0]); this.tgt[0].position.set(0.35, 0.55, 0.4); torso.add(this.tgt[1]);
    } else if (kind === 'drummer') {
      root.add(this.tgt[0], this.tgt[1]);
      /* la baqueta cruza el puño en diagonal (PALO radianes entre los dedos y ella) y asoma por detrás de la mano */
      this.palos = this.arms.map(A => mesh(A.hand.g, G('stick', () => new THREE.CylinderGeometry(0.007, 0.011, PALO_L + 0.09, 6).translate(0, PALO_L / 2 - 0.045, 0)), toon(0xe9cf9a), { pos: [-A.side * 0.027, -0.062, 0.012], rot: [Math.PI - PALO, 0, 0], outline: 0.004 })); for (const q of this.palos) q.userData.r0 = q.rotation.x;
      this.hipRest = 0.62; this.handPtr = [0, 0, 0]; this.pega = [];
      this.golpe = [0, 1].map(() => ({ q: new THREE.Quaternion(), w: V(), s: V(), p: V(), giro: 0, cae: 0, d: null, dg: 0, dc: 0, an: null }));
      for (const L of this.legs) { L.ft.set(L.side * 0.33, this.ankleH, 0.44); L.cur.copy(L.ft); }
    }
    head.scale.setScalar(fem ? 0.9 : 0.9);   // cabeza ≈ 1/7 de la altura (con 0.86 se leía como cabeza de alfiler sobre un cuello largo)
    root.scale.setScalar(b.height ?? 1);
    root.updateMatrixWorld(true);
    /* todos los mechones en UN solo esqueleto (índices desplazados): 1 subida de huesos a la GPU por personaje en vez de una por mechón */
    if (this.chains.length) {
      this.perfil = []; for (let y = -0.12; y < 0.76; y += 0.03) { const [, w, f, b, zo] = src.torsoAt(y); this.perfil.push([w + 0.012, w * f + zo + 0.024, w * b - zo + 0.02]); }
      const all = []; for (const c of this.chains) { const off = c.off = all.length; all.push(...c.bones); if (!c.meshes.length) continue; const si = c.meshes[0].geometry.attributes.skinIndex; if (off) { for (let i = 0; i < si.array.length; i++) si.array[i] += off; si.needsUpdate = true; } }
      if (this.mantos.length) { const fijo = all.length; all.push(this.hFijo); for (const m of this.mantos) { const si = m.meshes[0].geometry.attributes.skinIndex; for (let i = 0; i < si.array.length; i++) { const q = si.array[i]; si.array[i] = q === 999 ? fijo : m.cs[q >> 4].off + (q & 15); } si.needsUpdate = true; } }
      this.chainSk = new THREE.Skeleton(all); for (const c of this.chains) for (const m of c.meshes) m.bind(this.chainSk);
      for (const q of this.mantos) for (const m of q.meshes) m.bind(this.chainSk);
    }
    for (const q of this.auraQ) {   // aura: copia inflada de cada malla del objeto legendario (mismo esqueleto)
      const list = []; root.traverse(o => { const L = o.isMesh && !o.material?.userData?.ol && o.material?.userData?.legArgs; if (L && L[0] === q.kind && q.cols.includes(L[1])) list.push(o); });
      const mat = auraMat(q.a, q.b, q.bolt);
      for (const S of list) {
        const A = S.isSkinnedMesh ? new THREE.SkinnedMesh(S.geometry, mat) : new THREE.Mesh(S.geometry, mat);
        A.position.copy(S.position); A.quaternion.copy(S.quaternion); A.scale.copy(S.scale); A.frustumCulled = false; A.renderOrder = 6; S.parent.add(A);
        if (S.isSkinnedMesh) A.bind(S.skeleton, S.bindMatrix);
      }
    }
    this.p = { ...POSE0 }; this.moves = []; this.hs = { hw: 0, hv: 0, hz: 0, hzv: 0, tw: 0, tv: 0, tz: 0, tzv: 0, y: 0, yv: 0 };
    this.st = { strumT: -9, strumDir: 1, strumAmp: 0.07, fret: 5, fx: fretX(5), I: 0.5, conf: 0, blinkAt: 2, blinkT: -9, mouthS: 0, riffPtr: 0, sustainEnd: 0, bend: -9 };
  }
  /* la correa: una banda plana acostada sobre el cuerpo (por el pecho, el hombro y la espalda en diagonal hasta la
     cadera). Va con los mismos pesos que la piel, y en los dos tramos sueltos pasa de seguir al cuerpo a seguir a la
     guitarra. Rígida y con puntos a ojo, de perfil flotaba a varios centímetros de la espalda */
  armaCorrea(src, [hb, tb], sw, waist, ti, conCuello, topY, gg, falda) {
    const fem = this.fem, P = [], N = [], A = [], ySp = this.hipRest + 0.06, pon = (x, y, z, n, k) => { P.push(V(x, y, z)); N.push(n); A.push(k); };
    const xh = sw * (fem ? 0.6 : 0.66), o0 = ti + 0.0045 + (fem ? 0.001 : 0.004), G = 0.003;
    const cae = this.cfg.top?.type && !['crop', 'corset', 'tank'].includes(this.cfg.top.type) ? 0.007 : 0;
    const enFrente = (x, y) => src.frenteZ(x, y), enEspalda = (x, y) => { const [, w] = src.torsoAt(y), a = Math.PI - Math.asin(clamp(x / Math.max(w, Math.abs(x) + 1e-4), -0.98, 0.98)); return src.surfAt(y, a)[1]; };
    const sale = (f, x, y, s, o) => { const e = 0.006, z = f(x, y), n = V(-(f(x + e, y) - f(x - e, y)) / (2 * e) * s, -(f(x, y + e) - f(x, y - e)) / (2 * e) * s, s).normalize(); n.y *= 0.6; n.normalize(); pon(x + n.x * o, y + n.y * o, z + n.z * o, n, 0); };
    const y1 = fem ? 0.575 : 0.53, alto = topY(xh);
    pon(hb.x, hb.y, hb.z, V(0.25, 0, 1).normalize(), 1);
    for (const y of [0.4, 0.45, 0.5, y1]) sale(enFrente, lerp(sw * 0.44, xh, smooth((y - 0.4) / (y1 - 0.4))), y, 1, o0 + (conCuello && y > 0.5 ? 0.02 : 0) + (y < 0.46 ? 0.004 : 0));
    const zA = P[P.length - 1].z; pon(xh, alto + o0 + (conCuello ? 0.016 : 0), lerp(zA, 0, 0.8), V(0.15, 1, 0.15).normalize(), 0);
    for (const y of [y1 - 0.005, 0.5, 0.43, 0.36, 0.29, 0.22, 0.155, 0.1]) { const u = (y1 - y) / (y1 - 0.1); sale(enEspalda, lerp(xh * 0.96, -waist * (falda ? 0.86 : 0.9), Math.pow(u, 1.12)), y, -1, o0 + cae * smooth(clamp((0.4 - y) / 0.15, 0, 1)) + (y < 0.13 ? 0.01 : 0)); }
    { const y = 0.05, rd = src.radioCadera(y, -1.75) + 0.03; pon(Math.sin(-1.75) * rd, y, Math.cos(-1.75) * rd, V(-1, 0, -0.1).normalize(), 0.25); }
    pon(tb.x, tb.y, tb.z, V(-0.5, 0, 0.85).normalize(), 1);
    // la banda: sección plana con los cantos redondeados
    const cv = new THREE.CatmullRomCurve3(P, false, 'centripetal'), n = 72, pos = [], idx = [], si = [], sw2 = [], SEC = [[1, 0], [0.86, 1], [-0.86, 1], [-1, 0], [-0.86, -1], [0.86, -1]], w0 = 0.0235, m = P.length - 1, W = V();
    for (let i = 0; i <= n; i++) {
      const t = i / n, f = t * m, k = Math.min(m - 1, Math.floor(f)), fr = f - k, p = cv.getPoint(t), T = cv.getTangent(t), nn = N[k].clone().lerp(N[k + 1], fr); nn.addScaledVector(T, -nn.dot(T)).normalize(); W.crossVectors(T, nn);
      const g = lerp(A[k], A[k + 1], smooth(fr)), w = w0 * (g > 0.8 ? lerp(1, 0.6, (g - 0.8) / 0.2) : 1), pc = torsoW(clamp(p.y, -0.1, 0.62), p.x).filter(q => q[0] !== undefined).sort((a, b2) => b2[1] - a[1]).slice(0, 3), tot = pc.reduce((a, q) => a + q[1], 0) || 1;
      for (const [a, b2] of SEC) { pos.push(p.x + W.x * a * w + nn.x * b2 * G, p.y + W.y * a * w + nn.y * b2 * G, p.z + W.z * a * w + nn.z * b2 * G); for (let q = 0; q < 3; q++) { si.push(pc[q] ? pc[q][0] : 0); sw2.push(pc[q] ? pc[q][1] / tot * (1 - g) : 0); } si.push(this.skel.bones.length); sw2.push(g); }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const a = i * 6 + j, b2 = i * 6 + (j + 1) % 6, c = a + 6, d = b2 + 6; idx.push(a, b2, c, b2, d, c); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw2, 4)); geo.setIndex(idx); geo.computeVertexNormals();
    geo.translate(0, ySp, 0);
    // el mismo esqueleto del cuerpo más la guitarra
    this.root.updateMatrixWorld(true); const sk = new THREE.Skeleton([...this.skel.bones, gg], [...this.skel.boneInverses, gg.matrixWorld.clone().invert()]);
    this.correa = new THREE.Group(); this.root.add(this.correa); this.correaSk = sk;
    const cu = new THREE.SkinnedMesh(geo, M_CUERO()), ol = LIVIANO ? null : new THREE.SkinnedMesh(geo, outlineMat(0.0015)); cu.castShadow = !LIVIANO;
    for (const x of [cu, ol]) if (x) { x.frustumCulled = false; this.correa.add(x); x.bind(sk, this._I); }
  }
  skin(geo, mat, outline = 0.008) {
    const m = new THREE.SkinnedMesh(geo, mat); m.frustumCulled = false; m.castShadow = !LIVIANO; this.root.add(m); m.bind(this.skel, this._I);
    outline *= 0.48;
    if (outline > 0 && !LIVIANO) { const o = new THREE.SkinnedMesh(geo, outlineMat(outline, !!geo.attributes.olw, !!geo.attributes.clp)); o.frustumCulled = false; this.root.add(o); o.bind(this.skel, this._I); }
    return m;
  }
  /* física de mechones: la raíz sigue a la cabeza; cada articulación tiene inercia, algo de gravedad y vuelve a su forma (memoria);
     no entran en la cabeza. Los huesos se orientan hacia las partículas */
  /* saca un punto del pelo de adentro del torso (tabla `perfil`: ancho, pecho y espalda a cada altura): el de atrás sale
     por la espalda y los mechones del frente por el pecho. Lo que pasó por encima del hombro se deja */
  fueraTorso(P, lado) {
    const T = this.perfil, q = _hv.copy(P).applyMatrix4(_hmI), k = (q.y + 0.12) / 0.03; if (k < 0 || k >= T.length - 1) return;
    const i = k | 0, t = k - i, A = T[i], B = T[i + 1], x = q.x / lerp(A[0], B[0], t); if (Math.abs(x) >= 1) return;
    const c = Math.sqrt(1 - x * x), f = lerp(A[1], B[1], t) * c, b = -lerp(A[2], B[2], t) * c; if (q.z >= f || q.z <= b) return;
    q.z = lado > 0 || (!lado && f - q.z < q.z - b) ? f : b; P.copy(q).applyMatrix4(this.torso.matrixWorld);
  }
  simHair(dt) {
    if (!this.chains?.length || dt <= 0) return;
    const h = Math.min(dt, 1 / 30), dmp = Math.pow(0.8, h * 60), head = this.face.getWorldPosition(_hh), R = 0.118 * this.root.scale.x * this.head.scale.x;
    this.torso.updateWorldMatrix(true, false); _hmI.copy(this.torso.matrixWorld).invert();
    // la cabeza sin su inclinación (solo hacia dónde mira): por ahí cuelga el pelo largo cuando la agacha o la echa atrás
    this.hair.getWorldQuaternion(_hq3); _hd1.set(1, 0, 0).applyQuaternion(_hq3); _hqY.setFromAxisAngle(UP, Math.atan2(-_hd1.z, _hd1.x));
    for (const c of this.chains) {
      const n = c.bones.length, W = c.W, P0 = c.P;
      c.par.updateWorldMatrix(true, false);
      for (let k = 0; k <= n; k++) W[k].copy(c.J[k]).applyMatrix4(c.par.matrixWorld);
      if (n > 2) {   // el largo cuelga: cada tramo sigue menos a la cabeza y más a su peso
        _hd2.copy(W[0]);
        for (let k = 1; k <= n; k++) {
          _hd1.subVectors(W[k], _hd2); _hd2.copy(W[k]); const L = _hd1.length(), libre = W[k].distanceTo(head) >= R; _hv.subVectors(c.J[k], c.J[k - 1]).applyQuaternion(_hqY).setLength(L);
          _hd1.lerp(_hv, 0.85 * Math.min(1, k / (n - 1))).setLength(L); W[k].copy(W[k - 1]).add(_hd1);
          if (libre) { _hv.subVectors(W[k], head); const d = _hv.length(); if (d < R) W[k].copy(head).addScaledVector(_hv, R / (d || 1)); }
          this.fueraTorso(W[k], c.lado);
        }
      }
      if (!P0 || P0[0].distanceToSquared(W[0]) > 0.09) { c.P = W.map(v => v.clone()); c.Pp = W.map(v => v.clone()); }
      const P = c.P, Pp = c.Pp; P[0].copy(W[0]); Pp[0].copy(W[0]);
      for (let k = 1; k <= n; k++) {
        _hv.subVectors(P[k], Pp[k]).multiplyScalar(dmp); Pp[k].copy(P[k]); P[k].add(_hv); P[k].y -= 1.2 * h * h;
        P[k].lerp(W[k], Math.min(1, c.stiff * h * (1 - 0.45 * (k - 1) / n)));
      }
      for (let it = 0; it < 2; it++) for (let k = 1; k <= n; k++) {
        const L = W[k].distanceTo(W[k - 1]); _hv.subVectors(P[k], P[k - 1]); P[k].copy(P[k - 1]).addScaledVector(_hv, L / (_hv.length() || 1));
        _hv.subVectors(P[k], head); const d = _hv.length(); if (d < R && W[k].distanceTo(head) >= R) P[k].copy(head).addScaledVector(_hv, R / (d || 1));
        this.fueraTorso(P[k], c.lado);
      }
      c.par.getWorldQuaternion(_hq); _hq2.copy(_hq);
      for (let k = 0; k < n; k++) {
        _hd1.subVectors(c.J[k + 1], c.J[k]).applyQuaternion(_hq).normalize(); _hd2.subVectors(P[k + 1], P[k]).normalize();
        _hq3.setFromUnitVectors(_hd1, _hd2).multiply(_hq);
        c.bones[k].quaternion.copy(_hq2).invert().multiply(_hq3); _hq2.copy(_hq3);
      }
    }
  }
  dispose() { this.chainSk?.dispose(); this.correaSk?.dispose(); this.root.traverse(o => { if (o.geometry && !Object.values(geoCache).includes(o.geometry)) o.geometry.dispose(); }); this.faceU?.uFaceTex.value.userData.glow?.dispose(); this.faceU?.uFaceTex.value.dispose(); this.root.removeFromParent(); }
  /* dedos: flexión en las 3 falanges (hacia la palma), separación al abrir; el pulgar se opone y se dobla.
     Van hacia la pose pedida en ~0,1 s (antes saltaban de golpe: de la púa al puño en un cuadro) */
  setHand(i, pose, extra = 0) {
    const T = HAND_POSES[pose], F = this.arms[i].hand.fingers, s = this.arms[i].side;
    // tercer valor opcional: dedos = flexión de la última falange (por defecto 0,75·b); pulgar = giro hacia la palma (por defecto 0,5·a)
    const T3 = (f, n) => f[2] ?? (n < 4 ? f[1] * 0.75 : f[0] * 0.5);
    const H = (this.dedos ||= [null, null])[i] ||= T.map((f, n) => [f[0], f[1], T3(f, n)]), k = 1 - Math.exp(-18 * (this._dt || 0));
    for (let f = 0; f < 5; f++) for (let j = 0; j < 3; j++) H[f][j] += ((j < 2 ? T[f][j] : T3(T[f], f)) - H[f][j]) * k;
    for (let k = 0; k < 4; k++) {
      const [a, b, c] = H[k], sp = -(1.5 - k) * 0.07 * (1 - clamp(a, 0, 1));
      F[k][0].rotation.set(sp, 0, -s * (a + extra)); F[k][1].rotation.z = -s * (b + extra * 0.5); F[k][2].rotation.z = -s * c;
    }
    const [a, b, c] = H[4]; F[4][0].rotation.set(c, 0, -s * a * 0.55); F[4][1].rotation.z = -s * b * 0.6; F[4][2].rotation.z = -s * b * 0.7;
  }
  place(x, y, z, yaw) { this.base.set(x, y, z); this.baseYaw = yaw; this.root.position.set(x, y, z); this.root.rotation.y = yaw; for (const L of this.legs) { L.cur.copy(L.ft); L.w = null; L.paso = null; } this.res = null; const s = this.st; if (s) s.px = s.pz = s.pyaw = s.lx = s.lz = s.lyaw = 0; }
  /* los movimientos duran en segundos reales lo que duraban a 140 pulsos por minuto (se estiran con el tempo),
     y el giro y el salto tienen un mínimo: una vuelta entera en 0,6 s era un trompo */
  addMove(type, t0, dur, data = {}) {
    const k = clamp(RITMO.r, 1, 3), ya = RITMO.prev; if (type === 'spin') dur = Math.max(dur, 1.0); else if (type === 'jump' || type === 'legKick') dur = Math.max(dur, 0.68); else if (type === 'tijera' || type === 'talones') dur = Math.max(dur, 0.76);
    this.moves.push({ type, t0: t0 > ya && t0 - ya < 30 ? ya + (t0 - ya) * k : t0, dur: dur * k, ...data });
  }
  clearMoves() { this.moves.length = 0; }
  /* corta lo que está haciendo sin que se note: cada movimiento se apaga en un tercio de segundo en vez de desaparecer */
  cortaMoves(mt) { this.moves = this.moves.filter(m => mt >= m.t0); for (const m of this.moves) m.corta ??= mt; }
  /* la canción de la escena saltó `d` segundos (vuelve al principio): lo que estaba haciendo sigue donde iba */
  correMoves(d) { for (const m of this.moves) { m.t0 += d; if (m.corta !== undefined) m.corta += d; } }
  has(type, t) { return this.moves.some(m => m.type === type && m.corta === undefined && t >= m.t0 && t < m.t0 + m.dur); }
  busyUntil() { let e = 0; for (const m of this.moves) if (!m.react && m.corta === undefined) e = Math.max(e, m.t0 + m.dur); return e; }
  strum(t, amp, dir) { const s = this.st; s.strumT = t; s.strumDir = dir ?? -s.strumDir; s.strumAmp = amp; s.rasg = Math.min(1, amp / 0.06); s.dens = (s.dens ?? 0) + 1.6; }

  /* ---------- capas de animación ---------- */
  update(t, mt, dt, K) {
    if (!this.root.visible) return;
    const p = this.p; Object.assign(p, POSE0); this._dt = dt; if (K.gb === undefined) { K.gb = K.beat; K.gbp = K.bp; }
    if (this.kind === 'guitar') this.animGuitar(t, mt, dt, K);
    else if (this.kind === 'singer') this.animSinger(t, mt, dt, K);
    else this.animDrummer(t, mt, dt, K);
    this.applyMoves(t, mt, K);
    this.canta(dt);
    this.inercia(dt);
    this.applyPose(t, dt, K);
    this.simHair(dt);
  }
  /* la boca sigue la voz de la canción (CANTO). Va después de los movimientos y les gana mientras canta: un grito o una
     sonrisa de otro gesto tapaba las sílabas. En los huecos largos vuelve lo que estaba haciendo */
  canta(dt) {
    const p = this.p, st = this.st, w = !CANTO.hay || CANTO.quien !== this || st.quieto ? 0 : CANTO.vo;
    st.canta = w; if (w <= 0.001) return;
    const f = CANTO.fu, guitarra = this.kind === 'guitar';
    p.mouth = lerp(p.mouth, Math.pow(CANTO.ab, 0.8) * (0.88 + 0.12 * f), w); p.redonda = lerp(p.redonda, CANTO.re, w); p.ancha = CANTO.an * w;
    p.alegre = lerp(p.alegre, 0.1 * clamp(p.alegre, -1, 1), w); p.sneer *= 1 - 0.8 * w;
    // las notas largas se cantan con toda la cara: cejas arriba, ojos que se cierran y la cabeza hacia atrás
    p.brow = lerp(p.brow, 0.3 * f - 0.12, 0.7 * w); p.lid = lerp(p.lid, 0.34 + 0.5 * f, 0.8 * w);
    if (guitarra && !p.rod && !p.sienta) p.headPitch = lerp(p.headPitch, Math.min(p.headPitch * 0.4, 0.12) - 0.16 * f, w);
  }
  animGuitar(t, mt, dt, K) {
    const p = this.p, st = this.st, c = st.conf, I = st.I;
    // en el editor (`quieto`) no toca ni se mece: lo están vistiendo y moverse molestaba; solo respira
    if (st.quieto) { Object.assign(p, { hipDrop: PARADO, lean: 0.05 + 0.006 * Math.sin(t * 1.7), headPitch: 0.03 + 0.012 * Math.sin(t * 1.7 - 0.6), stance: 0.0, brow: this.fem ? -0.06 : 0.06, lid: this.fem ? 0.3 : 0.36, sneer: 0.1, alegre: 0.42 }); st.sustainEnd = 0; st.bend = -9; st.riffPtr = 0; return; }
    const dip = nodCurve(K.gbp, 0.62) * 0.85, aire = Math.sin(t * 2.1 + this.seed);
    // en un tramo sin notas de la canción (`descanso`, en vivo) no toca: la mano de la púa baja y se mueve menos
    const rest = !!st.descanso;
    // al entrar o salir de un descanso el cuerpo se calma o se anima de a poco (antes saltaba en un cuadro)
    st.restK = damp(st.restK ?? 0, rest ? 1 : 0, 3, dt);
    const fu = st.fuego || 0;   // la racha: con el escenario encendido se mueve más
    const energy = clamp(I * (0.8 + 0.35 * c) * (1 + 0.3 * fu), 0.2, 1.4) * lerp(1, 0.45, st.restK);
    // contento, levanta el puño al público al pulso; si no, la mano cuelga junto a la cadera
    if (rest) { p.ovS = 0.9; p.handS = c > 0.2 ? 'fist' : 'suelta'; st.sustainEnd = 0; if (c > 0.2) p.mouth = Math.max(p.mouth, 0.4 * Math.exp(-K.gbp * 4)); }
    /* El vaivén. Tres maneras de llevar el pulso, que cambian cada cuatro compases y se mezclan de a poco (con una
       sola, repetía el mismo gesto toda la canción y casi no se movía): 0 rebota con las rodillas en cada pulso,
       1 pasa el peso de una pierna a la otra y marca el pulso con el pie libre, 2 va a medio tiempo, con las
       piernas abiertas y un cabeceo hondo cada dos pulsos. */
    const frase = Math.floor(K.gb / 16), est = Math.floor(Math.abs(Math.sin(frase * 12.9898 + this.seed * 78.233)) * 43758.5453) % 3;
    const GR = st.gr ||= [0.6, 0.4, 0]; for (let i = 0; i < 3; i++) GR[i] = damp(GR[i], i === est ? 1 : 0, 2.2, dt);
    const E = energy, lado = Math.sin(K.gb * Math.PI * 0.5 + this.seed);   // el peso: de un lado al otro cada dos pulsos
    const medio = nodCurve((((K.gb % 2) + 2) % 2) / 2, 0.55);
    const reb = GR[0] + 0.4 * GR[1] + 0.25 * GR[2], bal = (0.3 * GR[0] + GR[1] + 0.45 * GR[2]) * E;
    p.hipDrop = PARADO + (0.06 * dip * reb + 0.055 * medio * GR[2]) * E + 0.04 * Math.max(0, -c) + 0.02 * fu;
    p.hipX = 0.05 * lado * bal;
    p.bodyRoll = 0.055 * lado * bal;      // la cadera sube del lado que carga el peso…
    p.torsoRoll = -0.095 * lado * bal;    // …y los hombros compensan: la línea del cuerpo hace una S
    p.headRoll = 0.04 * lado * bal;
    p.lean = 0.07 - 0.012 * aire + (0.1 * dip * reb + 0.17 * medio * GR[2]) * E + 0.18 * Math.max(0, -c);
    p.headPitch = 0.03 + (0.34 * dip * (GR[0] + 0.55 * GR[1]) + 0.6 * medio * GR[2]) * E - 0.12 * Math.max(0, c);
    p.bodyYaw = Math.sin(K.gb * Math.PI * 0.25 + this.seed) * 0.13;
    p.torsoYaw = Math.sin(K.gb * Math.PI * 0.125 + this.seed * 1.7) * 0.09;
    p.headYaw = Math.sin(t * 0.7 + this.seed * 2) * 0.12;
    p.stance = 0.02 + 0.07 * Math.max(0, c) + 0.04 * fu + 0.06 * GR[2];
    // el pie libre marca el pulso: el talón queda en el suelo y la punta sube entre pulso y pulso
    { const tap = Math.pow(Math.max(0, Math.sin(K.gbp * Math.PI)), 2) * Math.min(1, bal * 1.4) * (1 - st.restK * 0.5), k = smooth(clamp((Math.abs(lado) - 0.2) / 0.4, 0, 1)); if (lado > 0) p.tapR = tap * k; else p.tapL = tap * k; }
    // el mástil sube y baja con el cuerpo
    p.gz += (0.03 - 0.075 * dip * reb - 0.06 * medio * GR[2]) * E + 0.035 * lado * bal; p.gy += 0.045 * lado * bal;
    p.brow = c > 0 ? 0.35 * c : 0.5 * c;
    p.lid = c > 0.2 ? 0.44 : 0.34;
    p.sneer = Math.max(0, c) * 0.35;
    const mv = smooth(clamp((dip - 0.45) / 0.4, 0, 1)); p.mouth = (0.4 * energy * smooth(clamp((I - 0.8) / 0.15, 0, 1)) + 0.3 * fu) * mv + Math.max(0, c - 0.3) * 0.15;
    /* el ánimo de la cara cambia cada ocho pulsos (con una sola expresión parecía una máscara): sonríe, la mueca de
       rockero, concentrado, y un «uh» que marca el pulso. Si le va mal, se le nota */
    { const n = Math.floor(K.gb / 8), h = Math.abs(Math.sin(n * 78.233 + this.seed * 12.9898)) * 43758.5453, q = Math.floor((h - Math.floor(h)) * 5), bien = clamp(1 + c * 1.6, 0, 1);
      if (c < -0.25) { p.alegre = -0.8 * clamp(-c * 1.4, 0, 1); }
      else if (q < 2) { p.alegre = (0.62 + 0.3 * Math.max(0, c)) * bien; p.brow -= 0.12; if (q === 1) p.mouth = Math.max(p.mouth, 0.2); }
      else if (q === 2) { p.sneer += 0.6 * bien; p.brow += 0.38; p.lid += 0.06; p.alegre = 0.12; }
      else if (q === 3) { p.brow += 0.22; p.lid += 0.1; p.alegre = 0.08; p.redonda = 0.25; }
      else { p.redonda = 0.75 * bien; p.mouth = Math.max(p.mouth, 0.1 + 0.22 * Math.exp(-K.gbp * 4)); p.brow -= 0.2; } }
    p.stance += 0.04 * fu; p.headRoll += Math.sin(K.gb * Math.PI * 0.5 + this.seed) * 0.06 * fu;
    /* lo que toca se le nota en el cuerpo: cada golpe de púa lleva el hombro (`rasg`), un acorde lo hace hundirse
       un instante (`acento`), una nota sostenida lo echa atrás con el mástil arriba y los ojos cerrados (`sus`), y
       en un pasaje rápido se queda mirando el mástil, concentrado (`dens` = notas por segundo) */
    st.acento = (st.acento ?? 0) * Math.exp(-7 * dt); st.rasg = (st.rasg ?? 0) * Math.exp(-11 * dt); st.dens = (st.dens ?? 0) * Math.exp(-1.6 * dt);
    p.hipDrop += 0.035 * st.acento; p.lean += 0.06 * st.acento; p.headPitch += 0.16 * st.acento; p.gz -= 0.05 * st.acento;
    p.torsoYaw += 0.05 * st.rasg * st.strumDir; p.bodyRoll += 0.012 * st.rasg * st.strumDir;
    const sost = !rest && st.sustainEnd > 0 && mt < st.sustainEnd;
    st.sus = damp(st.sus ?? 0, sost ? 1 : 0, sost ? 7 : 4, dt);
    if (st.sus > 0.01) { const s = st.sus; p.gz += 0.2 * s; p.gx += 0.05 * s; p.lean -= 0.17 * s; p.headPitch -= 0.32 * s; p.hipZ += 0.03 * s; p.lid = lerp(p.lid, 0.92, s * 0.85); p.mouth = Math.max(p.mouth, 0.32 * s); p.brow += 0.25 * s; p.stance += 0.03 * s; }
    const foco = smooth(clamp((st.dens - 5.5) / 4, 0, 1)) * (1 - st.sus) * (1 - st.restK);
    if (foco > 0.01) { p.headPitch += 0.26 * foco; p.headYaw = lerp(p.headYaw, 0.34, foco); p.brow -= 0.3 * foco; p.lid = lerp(p.lid, 0.5, foco); p.lean += 0.05 * foco; }
    /* se pasea: cada ocho compases elige otro sitio cerca de su puesto (`vagar`, en metros) y va caminando; los
       pies dan los pasos solos (ver `applyPose`) */
    const tramo = Math.floor(K.gb / 32);
    if (tramo !== st.tramo) { const a = st.tramo === undefined ? 0 : this.vagar ?? 0.3; st.tramo = tramo; st.lx = rr(-a, a); st.lz = rr(-a * 0.4, a * 0.45); st.lyaw = rr(-0.2, 0.2) * Math.min(1, a * 4); }
    { const vm = 0.5 * dt * (1 + 0.6 * fu), ir = (x, tg) => x + clamp((tg - x) * 2.2 * dt, -vm, vm); st.px = ir(st.px || 0, st.lx || 0); st.pz = ir(st.pz || 0, st.lz || 0); st.pyaw = damp(st.pyaw || 0, st.lyaw || 0, 1.2, dt); }
    p.rootX += st.px; p.rootZ += st.pz; p.rootYaw += st.pyaw;
    /* en vivo: rasguea cada nota que se toca de verdad (`golpes`, de PRO HERO). Con muchas seguidas, golpes más
       cortos y alternados (como púa alterna), en vez de un rasgueo entero por nota */
    if (st.real) {
      for (const g of st.golpes.splice(0)) {
        if (rest) continue;
        const gap = t - st.ultGolpe; st.ultGolpe = t;
        const amp = (g.a ? 0.085 : g.d > 0.3 ? 0.06 : 0.045) * clamp(gap / 0.2, 0.3, 1);
        const fumble = c < -0.35 && R() < (-c - 0.3) * 0.35;
        if (!fumble && !this.has('repair', mt)) this.strum(t, amp);
        if (g.a) st.acento = Math.max(st.acento, clamp(gap / 0.25, 0.4, 1));
        st.fret = [3, 5, 7, 10, 12, 14][clamp(g.l | 0, 0, 5)];
        st.sustainEnd = g.d > 0.3 ? mt + g.d : 0;
        st.bend = -9;
      }
      return;
    }
    // riff: las mismas notas que tocaría la canción → púa y mano izquierda sincronizadas
    const notes = K.notes; let i = st.riffPtr;
    if (i > 0 && notes[i - 1] && notes[i - 1].t > mt) i = 0;
    while (i < notes.length && notes[i].t <= mt) {
      const n = notes[i++];
      if (rest || mt - n.t > 0.25) continue;
      const fumble = c < -0.35 && R() < (-c - 0.3) * 0.35;
      if (!fumble && !this.has('repair', mt)) { this.strum(t, n.kind === 'm' ? 0.035 : n.kind === 's' ? 0.028 : 0.085); if (n.kind === 'p') st.acento = Math.max(st.acento, 0.8); }
      st.fret = n.kind === 's' ? clamp(n.m - 52, 3, 21) : ((n.m - 40) % 12 + 12) % 12 + (n.m >= 50 ? 7 : 3);
      st.sustainEnd = n.kind === 'p' && n.d > BEAT * 0.9 ? mt + n.d : 0;
      st.bend = n.kind === 's' && n.d > BEAT * 0.9 ? mt : -9;
    }
    st.riffPtr = i;
  }
  inercia(dt) {
    const p = this.p, Z = this.res; if (!Z) { this.res = {}; for (const k of RES_K) this.res[k] = [p[k], 0]; return; }
    const n = Math.max(1, Math.ceil(dt * 90)), h = dt / n; if (!(h > 0)) { for (const k of RES_K) p[k] = Z[k][0]; return; }
    for (const k of RES_K) { const [w, z] = RESORTE[k], q = Z[k], tg = p[k]; for (let i = 0; i < n; i++) { q[1] += ((tg - q[0]) * w * w - 2 * z * w * q[1]) * h; q[0] += q[1] * h; } p[k] = q[0]; }
    // dos gestos a la vez (mástil arriba + espalda atrás) sumaban hasta doblarle el cuello: topes
    p.headPitch = Math.max(p.headPitch, -0.62); p.lean = clamp(p.lean, -0.5, 0.75); if (p.lean + p.headPitch < -0.85) p.headPitch = -0.85 - p.lean;
  }
  animSinger(t, mt, dt, K) {
    const p = this.p, st = this.st, I = st.I + 0.5 * FUEGO.f, dip = nodCurve(K.gbp, 0.62) * 0.85;   // con el escenario encendido, la banda también se suelta
    const lado = Math.sin(K.gb * Math.PI * 0.5);
    p.hipDrop = PARADO + 0.055 * dip * (0.4 + I); p.bodyYaw = Math.sin(K.gb * Math.PI * 0.25) * 0.12; p.hipX = 0.035 * lado; p.bodyRoll = 0.05 * lado; p.torsoRoll = -0.07 * lado;
    { const tap = Math.pow(Math.max(0, Math.sin(K.gbp * Math.PI)), 2) * smooth(clamp((Math.abs(lado) - 0.2) / 0.4, 0, 1)); if (lado > 0) p.tapR = tap; else p.tapL = tap; }
    // con la voz de la canción analizada canta cuando canta de verdad (`canta` le mueve la boca); si no, la coreografía
    const deVeras = CANTO.hay && CANTO.quien === this, sing = deVeras ? (CANTO.vo > 0.4 && !K.ko ? 1 : 0) : K.vocal ? 1 : 0;
    const belt = deVeras ? (st.belt = damp(st.belt || 0, CANTO.fu, 7, dt)) : sing * Math.max(0, Math.sin(t * 0.7));
    st.mouthS = damp(st.mouthS, sing ? clamp(0.25 + 0.75 * Math.abs(Math.sin(t * 9.3 + Math.sin(t * 2.1) * 3)), 0, 1) : 0.05, 14, dt);
    p.mouth = st.mouthS; p.lean = -0.05 - 0.14 * belt + 0.05 * dip;
    p.headPitch = -0.22 * belt + 0.16 * dip * (0.3 + I); p.headYaw = Math.sin(t * 0.6) * 0.1 + (K.lookTo || 0); p.headRoll = Math.sin(t * 0.8) * 0.08;
    p.brow = 0.25 * belt - 0.1; p.lid = 0.3 + 0.4 * belt; { const v = 0.5 + 0.5 * Math.sin(t * 3.7 + 1.3 * Math.sin(t * 1.9)); p.redonda = sing * smooth(clamp((v - 0.55) / 0.35, 0, 1)) * (1 - belt * 0.7); p.alegre = sing ? 0.45 * (1 - v) : 0.5; }   // las vocales: unas abiertas y otras redondas
    /* sin voz deja el micro quieto y sigue a la banda: cabecea más hondo y mira a los guitarristas; en un tramo
       fuerte rebota en las puntas de los pies (poco: la mano no suelta el micrófono) */
    st.calla = damp(st.calla ?? 0, sing || K.ko ? 0 : 1, 4, dt); const ca = st.calla;
    p.headPitch += 0.3 * dip * ca; p.lean += 0.08 * dip * ca; p.headYaw += 0.4 * ca * Math.sin(K.gb * Math.PI / 8); p.stance += 0.04 + 0.05 * clamp(I, 0, 1);
    { const b = clamp((I - 0.85) * 5, 0, 1) * Math.abs(Math.sin(K.gb * Math.PI)); p.rootY += 0.045 * b; p.hipDrop -= 0.012 * b; }
    if (belt > 0.3) { p.fwdL += 0.1 * belt; p.hipDrop += 0.05 * belt; }
    const G = gestoCantante(p, { gb: K.gb, gbp: K.gbp, canta: !!sing, I, final: K.ko });
    this.tgt[0].position.lerp(_v2.fromArray(G.pos), 1 - Math.exp(-(G.nombre === st.gesto ? 14 : 7) * dt)); if (this.tgt[0].position.distanceTo(_v2) < 0.12) st.gesto = G.nombre;
    this.handL = G.pose; p.oriF = G.ori || null;
  }
  /* La muñeca y el giro de la mano para que la punta de la baqueta quede en (x, y, z) con esos ángulos: `giro` hacia
     adentro, `cae` = la punta más abajo que la mano. La palma mira abajo, con el pulgar algo arriba. Deja en `out`
     la muñeca (w), la dirección de la baqueta (s) y hacia dónde mira la palma (p) */
  baqueta(h, x, y, z, giro, cae, out) {
    const sd = h ? -1 : 1, cc = Math.cos(cae), sc = Math.sin(cae), gx = -sd * Math.sin(giro), gz = Math.cos(giro);
    out.s.set(gx * cc, -sc, gz * cc); out.p.set(-gx * sc, -cc, -gz * sc);
    _hh.crossVectors(out.p, out.s).multiplyScalar(sd); out.p.multiplyScalar(Math.cos(0.5)).addScaledVector(_hh, Math.sin(0.5));
    this.manoPalo(h, out);
    out.w.set(x, y, z).addScaledVector(out.s, -PALO_L).sub(_hv.copy(this.palos[h].position).applyQuaternion(out.q)); return out;
  }
  /* el giro de la mano que lleva la baqueta hacia `s` con la palma hacia `p` */
  manoPalo(h, o) { _hh.crossVectors(o.p, o.s).multiplyScalar(h ? -1 : 1); handFrame(_hd1.copy(o.s).multiplyScalar(Math.cos(PALO)).addScaledVector(_hh, -Math.sin(PALO)), _hd2.copy(o.p), h, o.q); }
  /* El baterista. Lo que manda es la PUNTA de la baqueta: en cada golpe cae justo sobre el parche o el platillo
     (`toque`) y de ahí salen la muñeca, la mano y el codo. Antes se apuntaba la muñeca y la baqueta seguía al
     antebrazo: atravesaba los toms, pasaba lejos de los platillos y quedaba de pie delante de la cara. */
  animDrummer(t, mt, dt, K) {
    const p = this.p, st = this.st, I = st.I + 0.6 * FUEGO.f, dip = nodCurve(K.gbp, 0.62) * 0.85, vel = Math.max(0.2, RITMO.r / RITMO.d);
    mt /= RITMO.d;   // en una canción muy rápida toca a medio tiempo, como el vaivén de los demás
    p.hipDrop = 0.012 * dip * I; p.bodyYaw = Math.sin(t * 0.7) * 0.04; p.lean = 0.13 + 0.05 * dip * (0.4 + I); p.torsoRoll = Math.sin(K.gb * Math.PI) * 0.03;
    p.headPitch = 0.02 + 0.36 * dip * (0.3 + I); p.headRoll = 0.09 * Math.sin(K.gb * Math.PI / 2) * I; p.bodyRoll = 0.025 * Math.sin(K.gb * Math.PI / 2); p.headYaw = Math.sin(t * 0.5) * 0.22; p.mouth = I > 0.9 ? 0.4 : 0.08; p.lid = 0.35; p.alegre = 0.35;
    this.pega.length = 0;
    const salto = st.mtB === undefined || mt < st.mtB || mt - st.mtB > 0.4; st.mtB = mt;
    const busca = h => { const L = K.hands[h]; let i = this.handPtr[h]; if (i > 0 && L[i - 1] && L[i - 1].t > mt) i = 0; const i0 = i; while (i < L.length && L[i].t <= mt) i++; if (!salto && i > i0 && L[i - 1].d) this.pega.push(L[i - 1].d); this.handPtr[h] = i; return [L[i - 1], L[i]]; };
    st.fin = damp(st.fin ?? 0, K.ko ? 1 : 0, 3, dt); const f = smooth(clamp(st.fin, 0, 1));
    for (let h = 0; h < 2; h++) {
      const [prev, next] = busca(h), G = this.golpe[h], sd = h ? -1 : 1, casa = h ? 'snare' : 'hat';
      const a = Math.min(9, prev ? (mt - prev.t) / vel : 9), b = Math.min(9, next ? (next.t - mt) / vel : 9), gap = a + b;
      const A = toque(prev ? prev.d : next ? next.d : casa, h), B = toque(next ? next.d : prev ? prev.d : casa, h), q = viaje(a, b), plato = next && next.d.startsWith('crash');
      const fz = (0.62 + 0.3 * I) * (plato ? 1.25 : next && next.d === 'hat' ? 0.7 : 1.1), al = altura(a, b, fz), am = altura(Math.min(gap, a + 0.02), Math.max(0, b - 0.02), fz);   // la muñeca va un poco antes que la punta: latiguea
      const lejos = Math.hypot(B.x - A.x, B.y - A.y, B.z - A.z), arco = Math.sin(Math.PI * q) * lejos;
      // con tres pulsos o más de espera sube la mano al costado y hace girar la baqueta
      const gira = prev && next && next.t - prev.t > 2.5 * BEAT && !K.ko ? smooth(clamp((a - 0.12) / 0.22, 0, 1)) * smooth(clamp((b - 0.18) / 0.22, 0, 1)) : 0;
      const giro = lerp(A.giro, B.giro, q), cae = lerp(A.cae, B.cae, q) - 0.95 * al - 0.25 * arco;
      const W = this.baqueta(h, A.x, A.y, A.z, A.giro, A.cae, _golA).w, W2 = this.baqueta(h, B.x, B.y, B.z, B.giro, B.cae, _golB).w;
      _v2.lerpVectors(W, W2, q); _v2.y += (plato ? 0.13 : 0.21) * am + 0.2 * arco; _v2.z -= 0.05 * am + 0.3 * Math.sin(Math.PI * q) * Math.abs(B.y - A.y); _v2.x += sd * 0.03 * am;
      if (gira > 0) _v2.lerp(_c.set(sd * 0.42, 1.24, 0.3), gira);
      G.giro = lerp(giro, 0.1, gira); G.cae = lerp(cae, -0.9, gira);
      /* la canción de la escena volvió atrás o cambió el tempo: lo que falta por recorrer se apaga en un instante,
         así la mano viaja y los golpes de después siguen cayendo donde deben (un tope de velocidad los dejaba cortos) */
      if (salto && G.an) { (G.dw ||= V()).subVectors(G.an, _v2); G.dg = G.ang - G.giro; G.dc = G.anc - G.cae; }
      if (G.dw) { const k = Math.exp(-11 * dt); _v2.add(G.dw); G.giro += G.dg; G.cae += G.dc; G.dw.multiplyScalar(k); G.dg *= k; G.dc *= k; }
      (G.an ||= V()).copy(_v2); G.ang = G.giro; G.anc = G.cae;
      this.baqueta(h, 0, 0, 0, G.giro, G.cae, G); G.w.copy(_v2);
      // el cuerpo acompaña: gira hacia el tambor que viene y el hombro sube con la mano
      const px = lerp(A.x, B.x, q); p.torsoYaw += 0.16 * px; p.torsoRoll += -sd * 0.05 * al; p.headYaw += 0.22 * px;
      if (plato) { const k = q * al; p.lean -= 0.1 * k; p.headPitch -= 0.16 * k; p.torsoYaw += 0.1 * sd * k; }
      this.palos[h].rotation.x = this.palos[h].userData.r0 - (gira > 0 ? smooth(clamp((a - 0.2) / Math.max(0.2, gap - 0.45), 0, 1)) * Math.PI * 2 * (gap > 1.5 ? 2 : 1) : 0);
      /* el final: de brazos en alto, choca las baquetas sobre la cabeza con el pulso */
      if (f > 0.005) {
        const ab = Math.abs(Math.sin(K.beat * Math.PI));
        G.w.lerp(_c.set(sd * (0.25 + 0.07 * ab), 1.52 - 0.04 * ab, 0.2), f);
        G.s.lerp(_c.set(-sd * lerp(0.95, 0.25, ab), 0.78, 0.1), f).normalize(); G.p.lerp(_c.set(-sd * 0.5, -0.2, 0.85), f); G.p.addScaledVector(G.s, -G.p.dot(G.s)).normalize(); this.manoPalo(h, G);
      }
      this.tgt[h].position.copy(G.w);
    }
    // los pies: el derecho pisa el bombo con sus golpes y el izquierdo marca el pulso en el charles
    { const n = busca(2)[1], k = n ? pisada((n.t - mt) / vel) : 0; p.pitR = 0.32 * k; p.liftR = 0.035 * k; const m = pisada((1 - K.gbp) * 0.43); p.pitL = -0.2 * m; }
    if (f > 0.005) { p.headPitch = lerp(p.headPitch, -0.2, f); p.lean = lerp(p.lean, -0.06, f); p.mouth = Math.max(p.mouth, 0.8 * f); p.brow = 0.4 * f; p.alegre = lerp(p.alegre, 0.9, f); p.torsoYaw *= 1 - f; }
  }
  applyMoves(t, mt, K) {
    const p = this.p;
    this.moves = this.moves.filter(m => mt < m.t0 + m.dur + 0.4 && !(mt > m.corta + 1));
    aplica(p, this.moves, mt, { t, gb: K.gb, gbp: K.gbp, hacia: this.side === 0 ? 1 : -1, ritmo: RITMO.r });
    if (p.golpetea > 0.3 && Math.floor(t / 0.075) !== this.lastR) { this.lastR = Math.floor(t / 0.075); this.strum(t, 0.03); }   // prueba la cuerda recién cambiada
  }
  applyPose(t, dt, K) {
    const p = this.p, st = this.st, r = this.root;
    const sh = p.shake;
    const n1 = sh ? (Math.sin(t * 61) + Math.sin(t * 37.3)) * 0.5 * sh : 0, n2 = sh ? (Math.sin(t * 53.7) + Math.sin(t * 29.1)) * 0.5 * sh : 0;
    r.position.set(this.base.x + p.rootX + n1 * 0.02, this.base.y + p.rootY, this.base.z + p.rootZ);
    r.rotation.y = this.baseYaw + p.rootYaw;
    const kneel = p.kneel;
    /* Los pies van plantados en el suelo, en coordenadas del mundo: cuando el cuerpo se corre, gira o se pasea,
       no resbalan con él (antes eran hijos de la raíz y patinaban). El que queda lejos de su sitio da un paso
       —de a uno, primero el más lejano—; en el aire, de rodillas o con la pierna levantada siguen a su sitio. */
    {
      const yawW = r.rotation.y, cy = Math.cos(yawW), sy = Math.sin(yawW), sc = r.scale.x || 1;
      const rod = p.rod, libre = this.kind === 'drummer' || kneel > 0.05 || rod > 0.05 || p.rootY > 0.02 || p.suelto > 0;
      const D = this.legs.map(L => {
        const s = L.side, lift = s > 0 ? p.liftL : p.liftR;
        let tx2 = L.ft.x + s * (p.stance + (s > 0 ? p.xL : p.xR)), tz2 = L.ft.z + (s > 0 ? p.fwdL : p.fwdR), ty2 = this.ankleH + lift;
        // una rodilla: el pie de adelante bajo su rodilla, el de atrás en punta; las dos: las canillas tendidas hacia atrás
        if (kneel > 0) { if (s > 0) tz2 += 0.36 * kneel; else { tz2 -= 0.4 * kneel; ty2 = lerp(ty2, this.ankleH + 0.05, kneel); } }
        if (rod > 0) { tx2 = lerp(tx2, s * (0.17 + p.stance), rod); tz2 = lerp(tz2, -0.43, rod); ty2 = lerp(ty2, 0.085, rod); }
        if (this.fem) tx2 *= 0.85;
        const wx = r.position.x + (tx2 * cy + tz2 * sy) * sc, wz = r.position.z + (tz2 * cy - tx2 * sy) * sc, wyaw = yawW + s * 0.28 * (1 - kneel * 0.5);
        const W = L.w ||= { x: wx, z: wz, yaw: wyaw };
        return { L, lift, ty2, wx, wz, wyaw, W, lejos: Math.hypot(wx - W.x, wz - W.z) };
      });
      D.forEach((d, i) => {
        const { L, W, wx, wz, wyaw, lejos } = d, otro = D[1 - i];
        let alza = 0, punta = 0;
        if (libre || d.lift > 0.02 || lejos > 0.9) {
          const k = lejos > 0.9 || p.pegado ? 1 : 1 - Math.exp(-(p.suelto ? 26 : 14) * dt);
          W.x += (wx - W.x) * k; W.z += (wz - W.z) * k; W.yaw += wrapA(wyaw - W.yaw) * k; L.paso = null;
          punta = Math.min(0.7, d.lift * 2.4) * (1 - kneel) * (1 - rod) + (L.side > 0 ? p.pitL : p.pitR);   // el pie que se levanta apunta hacia abajo
        } else if (L.paso) {
          const P = L.paso, u = clamp((t - P.t0) / P.dur, 0, 1), e = smooth(u);
          W.x = lerp(P.x0, wx, e); W.z = lerp(P.z0, wz, e); W.yaw = P.yaw0 + wrapA(wyaw - P.yaw0) * e;
          alza = Math.sin(Math.PI * u) * P.h; punta = Math.sin(Math.PI * 2 * u) * 0.32;   // despega con la punta, cae de talón
          if (u >= 1) { L.paso = null; this.ultPaso = t; }
        } else if ((lejos > 0.11 || Math.abs(wrapA(wyaw - W.yaw)) > 0.4) && !otro.L.paso && lejos >= otro.lejos - 0.02 && t - (this.ultPaso ?? -9) > 0.03)
          L.paso = { t0: t, dur: clamp(0.25 - lejos * 0.18, 0.13, 0.23), x0: W.x, z0: W.z, yaw0: W.yaw, h: clamp(0.035 + lejos * 0.22, 0.045, 0.1) };
        const dx = (W.x - r.position.x) / sc, dz = (W.z - r.position.z) / sc;
        L.cur.set(dx * cy - dz * sy, d.ty2 + alza, dx * sy + dz * cy);
        L.yaw = wrapA(W.yaw - yawW); L.pitch = punta - 0.34 * (L.side > 0 ? p.tapL : p.tapR);
      });
    }
    // la cadera no sube más de lo que dan las piernas: con un pie plantado lejos baja sola (una estocada)
    let hipY = this.hipRest - p.hipDrop - kneel * 0.47;
    if (p.rod > 0) hipY = lerp(hipY, lerp(0.585, 0.36, p.sienta) - 0.2 * Math.max(0, p.hipDrop - PARADO), p.rod);
    if (this.kind !== 'drummer') for (const L of this.legs) { const dx = L.cur.x - (p.hipX + L.side * this.b.hip * 0.56), dz = L.cur.z - p.hipZ - kneel * 0.05; hipY = Math.min(hipY, L.cur.y + 0.02 + Math.sqrt(Math.max(0.09, LEG_MAX * LEG_MAX - dx * dx - dz * dz))); }
    // columna repartida en cadera / columna / pecho / cuello / cabeza
    this.hips.position.set(p.hipX, hipY, p.hipZ + kneel * 0.05 - 0.26 * p.sienta * p.rod);
    this.hips.rotation.set(p.pelvis, p.bodyYaw + n2 * 0.08, p.bodyRoll + n1 * 0.06);
    const ty = p.torsoYaw + n1 * 0.1, tr = p.torsoRoll + n2 * 0.1;
    this.spine.rotation.set(p.lean * 0.6, ty * 0.5, tr * 0.6);
    this.chest.rotation.set(p.lean * 0.4, ty * 0.5, tr * 0.4);
    const hp = p.headPitch + n2 * 0.15, hy = p.headYaw, hr = p.headRoll + n1 * 0.12;
    this.neck.rotation.set(hp * 0.35, hy * 0.4, hr * 0.35);
    this.head.rotation.set(hp * 0.65, hy * 0.6, hr * 0.65);
    // cara
    if (t >= st.blinkAt) { st.blinkT = t; st.blinkAt = t + (R() < 0.16 ? 0.24 : rr(1.8, 5)); }
    // el pestañeo baja rápido y sube más lento (era un cuadro abierto y otro cerrado); a veces son dos seguidos
    const bq = t - st.blinkT, blink = bq < 0.06 ? smooth(clamp(bq / 0.06, 0, 1)) : 1 - smooth(clamp((bq - 0.09) / 0.12, 0, 1));
    { const Cr = st.cara ||= Object.fromEntries(Object.keys(CARA_V).map(k => [k, p[k]])); for (const k in CARA_V) p[k] = Cr[k] = dt > 0 ? damp(Cr[k], p[k], CARA_V[k] * (1 + 2 * (st.canta || 0)), dt) : Cr[k]; }
    const al = clamp(p.alegre, -1, 1), rd = clamp(p.redonda, 0, 1), lid = lerp(p.lid, 1, blink), gu = clamp(p.guino, 0, 1), sn = clamp(p.sneer, 0, 1), ld = this.side ? 0 : 1;
    const U = this.faceU, cl = clamp((lid - 0.2) / 0.8, -0.35, 1), sq = clamp(Math.max(0, p.brow) * 0.35 + p.sneer * 0.15, 0, 0.6);
    U.uT.value = t; U.uLid.value.set(cl, lerp(cl, 1, gu), sq, Math.max(sq * (1 - p.sneer * 0.6), gu * 0.5));
    const raise = Math.max(0, -p.brow) * 0.005 + p.mouth * 0.002 + Math.max(0, al) * 0.0016 + rd * 0.002, ang = clamp(p.brow, -1, 1);
    U.uBrow.value.set(raise, raise + p.sneer * 0.0035 * (this.side ? -1 : 1) - gu * 0.003, ang, ang - p.sneer * 0.4);
    // la boca: sonrisa o pena en las comisuras, la mueca levanta una sola, y «redonda» las junta
    const sm = al > 0 ? 0.0078 * al : 0.0062 * al, mw = clamp(p.mouth, 0, 1), an = 0.0062 * Math.max(0, al, p.ancha) * (1 - rd) - 0.0016 * Math.max(0, -al) - 0.0022 * mw * (1 - Math.max(0, al));
    U.uBocaG.value.set(sm + 0.0058 * sn * ld + 0.003 * gu, sm + 0.0058 * sn * (1 - ld), an + 0.0015 * sn, 0.34 * rd); U.uBoca.value.set(0, 0, smooth(clamp((mw - 0.07) / 0.1, 0, 1)), Math.max(0, al, gu * 0.9));
    const mo = clamp(p.mouth, 0, 1);
    this.jaw.rotation.set(mo * 0.27, 0, p.sneer * 0.025 * (this.side ? -1 : 1));
    // mirada (los iris se desplazan dentro del ojo pintado)
    let look = null;
    if (p.lookOpp > 0.3 && this.opp) look = this.opp.face.getWorldPosition(_c);
    else if (p.lookCam > 0.3 || (this.kind !== 'drummer' && st.conf > 0.3 && Math.sin(t * 0.37 + this.seed) > 0.6)) look = camera.position;
    const E = this.hsrc.eye;
    if (look) { this.face.updateWorldMatrix(true, false); _b.copy(look); this.face.worldToLocal(_b); }
    for (let i = 0; i < 2; i++) {
      let yaw = Math.sin(t * 0.45 + this.seed) * 0.15, pitch = -0.05;
      if (look) { const dx = _b.x - (i ? E.x : -E.x), dy = _b.y - E.y; yaw = clamp(Math.atan2(dx, _b.z), -0.6, 0.6); pitch = clamp(Math.atan2(dy, Math.hypot(dx, _b.z)), -0.45, 0.45); }
      const gz = this.gaze[i]; gz.x = damp(gz.x, yaw * E.hw * 0.7, 12, dt); gz.y = damp(gz.y, pitch * E.hw * 0.55, 12, dt);
    }
    U.uGaze.value.set(this.gaze[0].x, this.gaze[0].y, this.gaze[1].x, this.gaze[1].y);
    // pelo con inercia
    const hs = this.hs, h = Math.min(dt, 1 / 30);
    const tx = p.headPitch + p.lean, tz = p.headRoll + p.torsoRoll + p.bodyRoll + p.headYaw * 0.3, vy = p.rootY - p.hipDrop - p.kneel * 0.42;
    const spr = (x, v, tg, k, d) => { hs[v] += ((tg - hs[x]) * k - hs[v] * d) * h; hs[x] += hs[v] * h; };
    spr('hw', 'hv', tx, 140, 10); spr('hz', 'hzv', tz, 110, 9);    // pelo pegado a la cabeza
    spr('tw', 'tv', tx, 50, 4.5); spr('tz', 'tzv', tz, 40, 4);     // mechones largos y coletas: más lentos, se pasan y vuelven
    spr('y', 'yv', vy, 70, 5.5);                                    // rebote al saltar o al bajar la cadera
    this.hair.rotation.x = clamp(hs.hw - tx, -0.7, 0.7) * 0.07; this.hair.rotation.z = clamp(hs.hz - tz, -0.6, 0.6) * 0.07;   // apenas: el pelo pegado al cráneo no gira (con más, la cabeza lo atravesaba); se mueven las puntas
    const fl = clamp((hs.y - vy) * 5, -0.45, 0.45);
    for (const q of this.tails) {
      const s = q.userData.s ?? 0, k = q.userData.k ?? 1, ph = t * 1.9 + this.seed + s;
      // con el cuerpo inclinado las coletas cuelgan derechas hacia el suelo (antes quedaban tiesas, de lado)
      q.rotation.x = (clamp(hs.tw - tx, -0.9, 0.9) * 1.5 - clamp(hs.tw - 0.1, -0.35, 1.3) * 0.75 + Math.sin(ph * 0.8) * 0.03) * k;
      q.rotation.z = (clamp(hs.tz - tz, -0.8, 0.8) * 1.7 + s * fl + Math.sin(ph) * 0.045) * k;
    }
    // guitarra y manos
    if (this.kind === 'guitar') {
      const gb = this.gBase, gt = this.gtr;
      gt.g.rotation.set(gb.rx + p.gx, gb.ry + p.gy, gb.rz + p.gz); gt.g.position.set(gb.x + p.gpx, gb.y + p.gpy, gb.z + p.gpz);
      const ds = t - st.strumT; let sy;
      if (ds < 0.06) sy = st.strumDir * st.strumAmp * (1 - 2 * smooth(ds / 0.06)); else sy = -st.strumDir * st.strumAmp * Math.exp(-(ds - 0.06) * 7);
      gt.strum.position.set(-0.01, sy, 0.108);
      st.tap = damp(st.tap ?? 0, p.tapeo, 9, dt);   // tapping: la mano de la púa golpea las cuerdas arriba en el mástil
      if (st.tap > 0.002) { _v2.set(fretX(17 + 2 * Math.sin(K.gb * Math.PI)), 0.075, 0.075 + 0.022 * Math.abs(Math.sin(t * 21))); gt.strum.position.lerp(_v2, smooth(clamp(st.tap, 0, 1))); }
      /* la mano del mástil se desliza de un traste a otro: con tope de velocidad (de golpe parecía que saltaba) */
      { const va = fretX((p.traste ?? st.fret) - 0.45), n = damp(st.fx, va, 16, dt); st.fx += clamp(n - st.fx, -2.2 * dt, 2.2 * dt); }
      let fy = FRET_W.y;
      if (st.sustainEnd && K.mt < st.sustainEnd) fy += Math.sin(t * 34) * 0.006;
      if (K.mt - st.bend < BEAT * 2) fy += smooth(clamp((K.mt - st.bend) / 0.2, 0, 1)) * 0.018;
      gt.fret.position.set(st.fx + FRET_W.x, fy, FRET_W.z);
      /* las manos que sueltan la guitarra (el puño en alto, señalar, colgando) entran y salen suaves, y su
         destino también se mueve suave: cambiar de 'suelta' a 'fist' ya no teletransporta la mano */
      const kS = 1 - Math.exp(-(p.rapida ? 45 : 14) * dt), tope = (p.rapida ? 8 : 4.5) * dt;
      const va = o => { const d = o.position.distanceTo(_v2); o.position.lerp(_v2, Math.min(kS, d > 1e-4 ? tope / d : 1)); };   // con tope de velocidad: de un gesto a otro la mano viaja, no aparece
      const peso = (x, q) => (x ?? 0) + clamp(damp(x ?? 0, q, 12, dt) - (x ?? 0), -4.2 * dt, 4.2 * dt);
      st.ovS = peso(st.ovS, p.ovS); st.ovF = peso(st.ovF, p.ovF);
      if (st.ovS > 0.002) {
        if (p.manoS) _v2.fromArray(p.manoS);
        else if (p.handS === 'suelta') _v2.set(-0.34, -0.14, 0.06);
        /* el puño en alto: casi estirado, un poco adelante y afuera; en cada pulso golpea hacia arriba (el brazo
           se estira del todo) y entre pulsos baja un poco doblando el codo */
        else if (p.handS === 'fist') { const pump = Math.exp(-K.gbp * 5); _v2.set(-0.34, 0.99 + 0.1 * pump, 0.25 + 0.03 * pump); }
        else _v2.set(-0.25, 0.05, 0.18);
        if (p.ovS > 0.01 || p.manoS) { if (st.ovS < 0.05) this.ovS.position.copy(_v2); else va(this.ovS); }   // al volver a la guitarra se queda donde estaba el gesto
      }
      if (st.ovF > 0.002 && (p.ovF > 0.01 || p.manoF)) { if (p.manoF) _v2.fromArray(p.manoF); else _v2.set(0.3, 0.05, 0.16); if (st.ovF < 0.05) this.ovF.position.copy(_v2); else va(this.ovF); }
      // los codos: el de la mano libre va donde pide el gesto; el del mástil cuelga (hacia el costado quedaba en alto, delante de la cara)
      const kC = 1 - Math.exp(-10 * dt), cS = st.codoS ||= this.poleRest[1].clone(), cF = st.codoF ||= this.poleRest[0].clone();
      if (p.ovS > 0.05 && p.codoS) _v2.fromArray(p.codoS); else _v2.copy(p.ovS > 0.05 && p.handS === 'fist' ? this.poleAlto : this.poleRest[1]); cS.lerp(_v2, kC);
      if (p.ovF > 0.05 && p.codoF) _v2.fromArray(p.codoF); else _v2.copy(this.poleRest[0]); cF.lerp(_v2, kC);
      this.poleMk[1].position.copy(cS); this.poleMk[0].position.copy(cF);
      p.ovS = st.ovS; p.ovF = st.ovF;
      this.orienta(dt);
      if (p.ovS > 0.4 && p.handS !== 'pick') st.hS = p.handS; if (p.ovF > 0.4 && p.handF !== 'grip') st.hF = p.handF;
      this.setHand(1, p.ovS > 0.4 ? (st.hS === 'suelta' ? 'open' : st.hS || 'pick') : p.tapeo > 0.5 ? 'tapeo' : 'pick');
      this.setHand(0, p.ovF > 0.4 ? st.hF || 'open' : 'traste', p.ovF > 0.4 ? 0 : Math.sin(t * 9) * 0.05);
    } else if (this.kind === 'singer') {
      this.setHand(0, this.handL || 'fist'); this.setHand(1, 'grip'); this.orienta(dt);
      /* la mano del micrófono: el puño rodea el mango (sus nudillos a lo largo del micro), con la muñeca abajo y
         hacia afuera: el antebrazo sube desde el codo, que cuelga. El blanco es la muñeca, no el mango */
      this.root.updateMatrixWorld(true);
      _v3.copy(S.micGrip.position).addScaledVector(S.micFuera, 0.035).addScaledVector(S.micArriba, -0.07);
      this.tgt[1].position.copy(this.torso.worldToLocal(_v3));
    } else { this.setHand(0, 'grip'); this.setHand(1, 'grip'); }
    this.dtSolve = this.st.quieto || K === MINI.K ? 0 : dt; this.solve(kneel);
  }
  /* hacia dónde miran las manos libres (`oriS` / `oriF`): entra y sale de a poco, y de un gesto a otro gira sin saltar */
  orienta(dt) {
    const p = this.p, st = this.st;
    for (let i = 0; i < 2; i++) {
      const o = i ? p.oriS : p.oriF, O = (st.ori ||= [null, null])[i] ||= { w: 0, f: V(0, 1, 0), p: V(0, 0, 1) }, k = O.w < 0.02 ? 1 : 1 - Math.exp(-(p.rapida ? 30 : 12) * dt);
      O.w = damp(O.w, o ? 1 : 0, 10, dt); if (o) { O.f.lerp(_v2.fromArray(o[0]).normalize(), k); O.p.lerp(_v2.fromArray(o[1]).normalize(), k); }
    }
  }
  /* orienta un hueso (que en reposo apunta hacia abajo) de "from" a "to" (espacio del personaje) */
  aim(bone, from, to) {
    _d.subVectors(to, from).normalize();
    bone.parent.getWorldQuaternion(_qa); this.root.getWorldQuaternion(_qb); _qa.premultiply(_qb.invert()).invert();
    _d.applyQuaternion(_qa); bone.quaternion.setFromUnitVectors(DOWN, _d); bone.updateMatrixWorld(true);
  }
  /* el codo no da la vuelta de golpe: cuando la mano pasa cerca de la línea del hombro a su polo, la solución
     salta de un lado al otro. Se limita cuánto gira alrededor de la línea hombro–muñeca (`dtSolve` 0 = sin límite: fotos y editor) */
  giraCodo(A, sh) {
    _d.subVectors(A.wrist, sh).normalize(); _v2.subVectors(A.elbow, sh); const al = _v2.dot(_d); _v2.addScaledVector(_d, -al);
    const rad = _v2.length(), antes = A.lado; if (rad < 1e-4) return; _v2.divideScalar(rad);
    if (antes && this.dtSolve > 0) {
      const q = _c.copy(antes).addScaledVector(_d, -antes.dot(_d)), l = q.length();
      if (l > 0.2) { q.divideScalar(l); const ang = Math.acos(clamp(q.dot(_v2), -1, 1)), max = 11 * this.dtSolve;
        if (ang > max) { const s = Math.sign(_vc.crossVectors(q, _v2).dot(_d)) || 1; _v2.copy(q).applyAxisAngle(_d, s * max); A.elbow.copy(sh).addScaledVector(_d, al).addScaledVector(_v2, rad); } }
    }
    (A.lado ||= V()).copy(_v2);
  }
  solve(kneel = 0) {
    const r = this.root; r.updateMatrixWorld(true);
    const p = this.p;
    for (let i = 0; i < 2; i++) {
      const A = this.arms[i];
      this.ua[i].getWorldPosition(_a); r.worldToLocal(_a);
      let tg = this.tgt[i];
      if (this.kind === 'guitar') tg = i === 0 ? this.gtr.fret : this.gtr.strum;
      tg.getWorldPosition(_b);
      if (this.kind === 'guitar') { const w = i === 0 ? p.ovF : p.ovS; if (w > 0) { (i === 0 ? this.ovF : this.ovS).getWorldPosition(_c); _b.lerp(_c, smooth(clamp(w, 0, 1))); } }
      r.worldToLocal(_b);
      this.poleMk[i].getWorldPosition(_c); r.worldToLocal(_c);
      ik2(_a, _b, L_UP, L_FO, _c, A.elbow, A.wrist);
      this.giraCodo(A, _a);
      const sh = _a.clone();
      this.aim(this.ua[i], sh, A.elbow); this.aim(this.fa[i], A.elbow, A.wrist);
      _d.subVectors(A.wrist, A.elbow).normalize();
      // orientación deseada de la mano (espacio del personaje): sigue al antebrazo, o se coloca respecto a la guitarra
      _qa.setFromUnitVectors(UP, _d).multiply(_q2.setFromAxisAngle(UP, A.side * (0.6 + (i ? p.girS : p.girF)))).multiply(HAND_C[i]);
      if (this.kind === 'drummer') _qa.copy(this.golpe[i].q);   // la mano va donde la baqueta la necesita
      const O = this.st.ori?.[i];
      if (O && O.w > 0.01) { this.torso.getWorldQuaternion(_q4); r.getWorldQuaternion(_q5); _q4.premultiply(_q5.invert()); handFrame(_hf.copy(O.f).applyQuaternion(_q4), _hp.copy(O.p).applyQuaternion(_q4), i, _q5); _qa.slerp(_q5, smooth(clamp(O.w, 0, 1))); }
      if (this.kind === 'guitar') {
        const w = smooth(clamp(1 - (i === 0 ? p.ovF : p.ovS), 0, 1));
        if (w > 0) {
          this.gtr.g.getWorldQuaternion(_q4); r.getWorldQuaternion(_q5); _q4.premultiply(_q5.invert());
          const Hg = HAND_G[i]; handFrame(_hf.copy(Hg.f).applyQuaternion(_q4), _hp.copy(Hg.p).applyQuaternion(_q4), i, _q5);
          _qa.slerp(_q5, w);
        }
      }
      if (this.kind === 'singer' && i === 1) {   // el puño alrededor del mango (dedos que suben y se cierran por encima)
        r.getWorldQuaternion(_q5).invert();
        handFrame(_hf.copy(S.micArriba).applyQuaternion(_q5), _hp.copy(S.micFuera).negate().applyQuaternion(_q5), i, _q4);
        _qa.copy(_q4);
      }
      // el giro de muñeca se reparte: 65% en el antebrazo (hueso de torsión), el resto en la muñeca
      this.fa[i].getWorldQuaternion(_qb); r.getWorldQuaternion(_q3); _qb.premultiply(_q3.invert());
      _q2.copy(_qb).invert().multiply(_qa);
      const tw = wrapA(2 * Math.atan2(_q2.y, _q2.w));
      this.twB[i].quaternion.setFromAxisAngle(UP, tw * 0.65); _qb.multiply(this.twB[i].quaternion);
      this.handB[i].quaternion.copy(_qb.invert().multiply(_qa)); this.twB[i].updateMatrixWorld(true);
    }
    for (let i = 0; i < 2; i++) {
      const Lg = this.legs[i];
      this.th[i].getWorldPosition(_a); r.worldToLocal(_a);
      _c.set(_a.x * 1.8, _a.y * 0.5 + (this.kind === 'drummer' ? 0.6 : 0) - kneel * 0.3 - p.rod * 0.4, 1.2);
      ik2(_a, Lg.cur, L_TH, L_SH, _c, Lg.knee, Lg.ankle);
      const hp = _a.clone();
      this.aim(this.th[i], hp, Lg.knee); this.aim(this.sh[i], Lg.knee, Lg.ankle);
      Lg.foot.position.copy(Lg.ankle); Lg.foot.rotation.set((Lg.side < 0 ? 0.95 * smooth(kneel) : 0) + 1.75 * p.rod + (Lg.pitch || 0), Lg.yaw * (1 - 0.8 * p.rod), 0);
    }
    this.face.updateWorldMatrix(true, false); this.neckU.uFaceInv.value.copy(this.face.matrixWorld).invert();
  }
}

/* =====================================================================
   EFECTOS: partículas, rayos, pirotecnia, confeti, humo
   ===================================================================== */
class Particles {
  constructor(n = 2500) {
    this.n = n; this.i = 0; this.alive = 0; this.colDirty = false;
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(n * 3); this.col = new Float32Array(n * 3); this.size = new Float32Array(n); this.alpha = new Float32Array(n);
    this.vel = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n); this.grav = new Float32Array(n); this.drag = new Float32Array(n); this.s0 = new Float32Array(n);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1)); g.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1));
    this.u = { uScale: { value: 400 }, uMap: { value: TX.glow } };
    this.mesh = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float size; attribute float alpha; varying vec3 vC; varying float vA; uniform float uScale;
        void main(){ vC=color; vA=alpha; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=size*uScale/max(0.1,-mv.z); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform sampler2D uMap; varying vec3 vC; varying float vA; void main(){ vec4 t=texture2D(uMap,gl_PointCoord); gl_FragColor=vec4(vC*t.a*vA,1.0); }`,
      vertexColors: true,
    }));
    this.mesh.frustumCulled = false; scene.add(this.mesh);
  }
  emit(p, count, o = {}) {
    const col = new THREE.Color(o.color ?? 0xffc060).multiplyScalar(o.bright ?? 2.5);
    const col2 = o.color2 !== undefined ? new THREE.Color(o.color2).multiplyScalar(o.bright ?? 2.5) : col;
    for (let k = 0; k < count; k++) {
      const i = this.i; this.i = (this.i + 1) % this.n;
      const sp0 = o.speed ?? 3, j = o.jitter ?? 0.02;
      const dir = V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize().multiplyScalar(sp0 * rr(0.4, 1));
      if (o.dir) dir.add(o.dir.clone().multiplyScalar(rr(0.6, 1.2)));
      this.pos.set([p.x + rr(-j, j), p.y + rr(-j, j), p.z + rr(-j, j)], i * 3);
      this.vel.set([dir.x, dir.y, dir.z], i * 3);
      const c2 = R() < 0.5 ? col2 : col;
      this.col.set([c2.r, c2.g, c2.b], i * 3);
      this.alive = 1; this.colDirty = true; this.life[i] = this.max[i] = rr(0.6, 1) * (o.life ?? 0.8); this.grav[i] = o.grav ?? -6; this.drag[i] = o.drag ?? 1.5; this.s0[i] = (o.size ?? 0.05) * rr(0.6, 1.2);
    }
  }
  update(dt) {
    if (!this.alive) return;   // nada vivo: ni cálculo ni subida a la GPU
    const P = this.pos, Vv = this.vel; let n = 0;
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) { this.alpha[i] = 0; continue; }
      n++; this.life[i] -= dt; const k = Math.exp(-this.drag[i] * dt);
      Vv[i * 3] *= k; Vv[i * 3 + 1] = Vv[i * 3 + 1] * k + this.grav[i] * dt; Vv[i * 3 + 2] *= k;
      P[i * 3] += Vv[i * 3] * dt; P[i * 3 + 1] += Vv[i * 3 + 1] * dt; P[i * 3 + 2] += Vv[i * 3 + 2] * dt;
      if (P[i * 3 + 1] < 0.02) { P[i * 3 + 1] = 0.02; Vv[i * 3 + 1] *= -0.3; }
      const f = this.life[i] / this.max[i]; this.alpha[i] = Math.min(1, f * 2); this.size[i] = this.s0[i] * (0.4 + 0.6 * f);
    }
    const A = this.mesh.geometry.attributes; A.position.needsUpdate = A.size.needsUpdate = A.alpha.needsUpdate = true;
    if (this.colDirty) { A.color.needsUpdate = true; this.colDirty = false; }
    this.alive = n;   // la última pasada deja todo en alfa 0 antes de apagarse
  }
}
class Bolt {
  constructor() {
    this.N = 34; this.active = false;
    const mk = (w, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((this.N + 1) * 2 * 3), 3)); const idx = []; for (let i = 0; i < this.N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.visible = false; scene.add(m); return { m, w }; };
    this.core = mk(0.018, new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 6, 6), toneMapped: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    this.glow = mk(0.09, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.55 }));
    this.pts = Array.from({ length: this.N + 1 }, () => V());
  }
  fire(fromFn, toFn, dur, rgb) { this.fromFn = fromFn; this.toFn = toFn; this.t0 = clock.t; this.dur = dur; this.active = true; this.glow.m.material.color.setRGB(...rgb); this.core.m.material.color.setRGB(rgb[0] * 0.6 + 3, rgb[1] * 0.6 + 3, rgb[2] * 0.6 + 3); this.regen = 0; }
  update(dt) {
    if (!this.active) return;
    const u = (clock.t - this.t0) / this.dur; if (u > 1) { this.active = false; this.core.m.visible = this.glow.m.visible = false; return; }
    const A = this.fromFn(), B = this.toFn(); const grow = clamp(u * 5, 0, 1);
    this.regen -= dt;
    if (this.regen <= 0) {
      this.regen = 0.045; const amp = A.distanceTo(B) * 0.08;
      for (let i = 0; i <= this.N; i++) { const s = i / this.N * grow; this.pts[i].lerpVectors(A, B, s); const k = Math.sin(Math.PI * (i / this.N)) * amp; this.pts[i].add(V(rr(-k, k), rr(-k, k) + Math.sin(Math.PI * s) * amp * 1.5, rr(-k, k))); }
    }
    const fade = u > 0.75 ? 1 - (u - 0.75) / 0.25 : 1;
    const tan = V(), view = V(), side = V();
    for (const L of [this.core, this.glow]) {
      const pa = L.m.geometry.attributes.position; L.m.visible = true; L.m.material.opacity = (L === this.glow ? 0.55 : 1) * fade * (0.7 + 0.3 * Math.sin(clock.t * 60));
      for (let i = 0; i <= this.N; i++) { const P = this.pts[i], Q = this.pts[Math.min(this.N, i + 1)], O = this.pts[Math.max(0, i - 1)]; tan.subVectors(Q, O).normalize(); view.subVectors(camera.position, P).normalize(); side.crossVectors(tan, view).normalize().multiplyScalar(L.w * (1 - 0.5 * i / this.N)); pa.setXYZ(i * 2, P.x + side.x, P.y + side.y, P.z + side.z); pa.setXYZ(i * 2 + 1, P.x - side.x, P.y - side.y, P.z - side.z); }
      pa.needsUpdate = true;
    }
  }
}
class Pyro {
  constructor(x) {
    this.x = x; this.t0 = -9; this.dur = 0; this.spr = [];
    for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.flame, color: 0xffffff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); s.position.set(x, SY, 2.85); s.visible = false; scene.add(s); this.spr.push({ s, ph: i / 18 }); }
  }
  fire(dur = 1.2) { this.t0 = clock.t; this.dur = dur; }
  update(t) {
    const age = t - this.t0, on = age < this.dur ? 1 : Math.max(0, 1 - (age - this.dur) / 0.4);
    for (const f of this.spr) {
      f.s.visible = on > 0; if (on <= 0) continue;   // apagadas no se dibujan (eran 72 dibujos en cada cuadro)
      const a = ((t * 2.6 + f.ph) % 1); f.s.position.set(this.x + Math.sin(f.ph * 40 + t * 9) * 0.12 * a, SY + 0.2 + a * 3.2, 2.85 + Math.cos(f.ph * 31) * 0.1 * a);
      f.s.scale.setScalar((0.55 + a * 1.1) * (1 - a * 0.35)); f.s.material.opacity = (1 - a) * on;
      f.s.material.color.setRGB(1.6, lerp(1.4, 0.45, a), lerp(0.8, 0.1, a));
    }
    return on;
  }
}
class Confetti {
  constructor(n = 500) {
    this.n = n; this.on = false; this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.06, 0.1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), n); this.m.frustumCulled = false; this.m.visible = false; scene.add(this.m);
    const cols = [0xff3b6b, 0xffd23a, 0x5dff5a, 0x4db3ff, 0xc07bff, 0xffffff]; const c = new THREE.Color();
    this.p = Array.from({ length: n }, (_, i) => { this.m.setColorAt(i, c.setHex(cols[i % cols.length]).multiplyScalar(1.4)); return { p: V(), v: V(), r: V(), w: V() }; });
    this.d = new THREE.Object3D();
  }
  burst() { this.on = true; this.m.visible = true; for (const q of this.p) { q.p.set(rr(-7, 7), rr(SY + 5, SY + 9), rr(-2, 8)); q.v.set(rr(-0.4, 0.4), rr(-1.6, -0.8), rr(-0.4, 0.4)); q.r.set(R() * 6, R() * 6, R() * 6); q.w.set(rr(-6, 6), rr(-6, 6), rr(-6, 6)); } }
  update(dt, t) {
    if (!this.on) return;
    this.p.forEach((q, i) => { q.p.addScaledVector(q.v, dt); q.p.x += Math.sin(t * 2 + i) * 0.004; if (q.p.y < 0.05) q.p.y = 0.05; q.r.addScaledVector(q.w, dt); this.d.position.copy(q.p); this.d.rotation.set(q.r.x, q.r.y, q.r.z); this.d.updateMatrix(); this.m.setMatrixAt(i, this.d.matrix); });
    this.m.instanceMatrix.needsUpdate = true;
  }
  stop() { this.on = false; this.m.visible = false; }
}
class Smoke {
  constructor(n = 40) { this.s = []; for (let i = 0; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.smoke, color: 0x8899aa, transparent: true, depthWrite: false, opacity: 0 })); sp.visible = false; scene.add(sp); this.s.push({ sp, life: 0, max: 1, v: V() }); } this.i = 0; }
  puff(p, o = {}) { const q = this.s[this.i++ % this.s.length]; q.sp.position.copy(p); q.sp.visible = true; q.life = q.max = o.life ?? 3; q.v.set(rr(-0.2, 0.2), o.rise ?? 0.6, rr(-0.2, 0.2)); q.size = o.size ?? 1.2; q.op = o.op ?? 0.35; q.sp.material.color.set(o.color ?? 0x8899aa); }
  update(dt) { for (const q of this.s) { if (q.life <= 0) { q.sp.visible = false; continue; } q.life -= dt; const f = q.life / q.max; q.sp.position.addScaledVector(q.v, dt); q.sp.scale.setScalar(q.size * (1.6 - f)); q.sp.material.opacity = q.op * Math.min(1, f * 2) * Math.min(1, (1 - f) * 6); } }
}
/* la neblina: jirones grandes que miran a la cámara, en un solo dibujo. Se desvanecen cerca del piso y de la pantalla
   (como sprites sueltos se cortaban contra el piso con un borde recto) */
let HAZE = null;
const HAZE_C = new THREE.Color(0x9ab0c0);
function buildHaze() {
  const n = 20, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), a = new Float32Array(n * 4), b = new Float32Array(n * 2);
  g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  for (let i = 0; i < n; i++) { a.set([rr(-9, 9), rr(SY + 0.5, SY + 3.4), rr(-3, 6), rr(4, 7.5)], i * 4); b.set([rr(-0.16, 0.16), rr(0.05, 0.1)], i * 2); }
  g.setAttribute('aP', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('aV', new THREE.InstancedBufferAttribute(b, 2)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: TX.smoke }, uC: { value: HAZE_C }, uOp: { value: 1 }, uX: { value: 0 }, uTb: LEG_T }, transparent: true, depthWrite: false, fog: false,
    vertexShader: `attribute vec4 aP; attribute vec2 aV; varying vec2 vUv; varying vec3 vW; varying float vO; uniform float uX, uTb;
      void main(){ vUv = uv; vec3 c = aP.xyz; c.x = mod(c.x + aV.x * uX + 10.0, 20.0) - 10.0; c.y += sin(uTb * 0.2 + aV.x * 30.0) * 0.2; vO = aV.y * smoothstep(10.0, 7.5, abs(c.x));
        vec4 mv = viewMatrix * vec4(c, 1.0); vO *= smoothstep(1.2, 4.0, -mv.z); mv.xy += position.xy * aP.w; vW = (inverse(viewMatrix) * mv).xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uC; uniform float uOp; varying vec2 vUv; varying vec3 vW; varying float vO;
      void main(){ float k = smoothstep(${SY.toFixed(1)}, ${(SY + 1.1).toFixed(1)}, vW.y) * smoothstep(-4.5, -3.0, vW.z); gl_FragColor = vec4(uC, texture2D(uMap, vUv).a * vO * uOp * k); }`,
  });
  HAZE = new THREE.Mesh(g, m); HAZE.frustumCulled = false; HAZE.renderOrder = 4; scene.add(HAZE);
}

/* láseres desde la viga de atrás: salen con el escenario encendido (FUEGO nivel 2) y barren el patio al pulso.
   Cada uno es un haz fino con el material de los focos (aditivo, se apaga hacia la punta) */
class Lasers {
  constructor(n = 8) {
    this.g = new THREE.Group(); this.g.visible = false; scene.add(this.g); this.l = [];
    const L = 30, geo = new THREE.CylinderGeometry(0.012, 0.07, L, 6, 1, true); geo.translate(0, -L / 2, 0); geo.rotateX(-Math.PI / 2);
    for (let j = 0; j < n; j++) {
      const m = new THREE.Mesh(geo, beamMat(0x53e7ff, 0)); m.position.set(lerp(-5.6, 5.6, j / (n - 1)), SY + 5.2, -3.55); m.frustumCulled = false; m.renderOrder = 5;
      this.g.add(m); this.l.push(m);
    }
    this.mira = V(); this.c = new THREE.Color();
  }
  /* `k` 0–1 cuánto se ven; `beat` el pulso; `patron` cambia cada pocos compases; `col(j)` el color de cada uno */
  update(t, k, beat, patron, brillo, col) {
    this.g.visible = k > 0.01; if (!this.g.visible) return;
    const n = this.l.length, ph = beat * Math.PI / 4;
    this.l.forEach((m, j) => {
      const c = j - (n - 1) / 2;
      let x, y;
      if (patron === 0) { x = c * 2.6 * Math.sin(ph); y = 1.2 + Math.abs(Math.cos(ph)) * 1.5; }           // abanico que abre y cierra
      else if (patron === 1) { x = Math.sin(ph + j * 0.35) * 9; y = 0.8 + j % 2 * 1.4; }                 // barrido en ola
      else { x = (j % 2 ? 1 : -1) * Math.sin(ph * 1.5) * 8 + c * 0.6; y = 1 + Math.abs(Math.sin(ph + j)) * 2; }   // se cruzan
      m.lookAt(this.mira.set(x, y, 15 + Math.sin(t * 0.4 + j) * 2));
      const u = m.material.uniforms; u.uI.value = k * brillo * 0.9; u.uColor.value.copy(col(j));
    });
  }
}

/* encendedores y celulares en alto entre el público (FUEGO desde el nivel 1), al compás. Un punto de luz por
   persona elegida, solo de los que se pintan (`crowd.cuantos`) */
class Celulares {
  constructor(crowd) {
    this.q = [];
    crowd.p.forEach((P, i) => { if (R() < 0.42) this.q.push({ i, x: P.x + (R() < 0.5 ? -1 : 1) * 0.17 * P.s, y: 2.02 * P.s, z: P.z + 0.06, ph: R() * 6 }); });
    const n = this.q.length, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    this.q.forEach((q, k) => { pos.set([q.x, q.y, q.z], k * 3); const enc = R() < 0.5; col.set(enc ? [1.6, 0.95, 0.35] : [0.75, 0.95, 1.6], k * 3); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.3, map: TX.glow, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.pts.frustumCulled = false; this.pts.visible = false; scene.add(this.pts);
  }
  update(t, k, cuantos, beat) {
    this.pts.visible = k > 0.01; if (!this.pts.visible) return;
    this.pts.material.opacity = k * (0.75 + 0.25 * Math.exp(-((((beat % 1) + 1) % 1)) * 4));
    const P = this.pts.geometry.attributes.position; let n = 0;
    for (const q of this.q) { if (q.i >= cuantos) break; P.setX(n, q.x + Math.sin(t * 1.6 + q.ph) * 0.09); P.setY(n, q.y + Math.sin(t * 2.3 + q.ph) * 0.03); P.setZ(n, q.z); n++; }
    this.pts.geometry.setDrawRange(0, n); P.needsUpdate = true;
  }
}

/* =====================================================================
   TIEMPO MUSICAL (solo para sincronizar la animación — no hay audio)
   ===================================================================== */
function guitarBar(name, b, r, solo) {
  switch (name) {
    case 'intro': if (b === 0) return [[0, 40, 16, 'p']]; if (b === 1) return [[0, 40, 8, 'p'], [8, 43, 4, 'p'], [12, 45, 4, 'p']]; if (b === 2) return [[0, 40, 8, 'p'], [8, 38, 8, 'p']]; return [40, 40, 43, 40, 40, 45, 43, 47].map((m, i) => [i * 2, m, 2, i % 2 ? 'm' : 'p']);
    case 'verse': { const A = [[0, 40, 1, 'm'], [1, 40, 1, 'm'], [2, 40, 1, 'm'], [3, 43, 1, 'p'], [4, 40, 1, 'm'], [5, 40, 1, 'm'], [6, 45, 2, 'p'], [8, 40, 1, 'm'], [9, 40, 1, 'm'], [10, 40, 1, 'm'], [11, 47, 1, 'p'], [12, 48, 2, 'p'], [14, 47, 2, 'p']]; const B = [[0, 40, 1, 'm'], [1, 40, 1, 'm'], [2, 40, 1, 'm'], [3, 43, 1, 'p'], [4, 40, 1, 'm'], [5, 40, 1, 'm'], [6, 45, 2, 'p'], [8, 40, 1, 'm'], [9, 40, 1, 'm'], [10, 43, 2, 'p'], [12, 45, 2, 'p'], [14, 43, 1, 'p'], [15, 45, 1, 'p']]; return b % 2 ? B : A; }
    case 'pre': { const roots = [48, 50, 47]; if (b < 3) return [0, 2, 4, 6, 8, 10, 12, 14].map(s => [s, roots[b], 2, s % 4 ? 'm' : 'p']); return [[0, 47, 4, 'p'], [4, 48, 4, 'p'], [8, 50, 4, 'p'], [12, 52, 4, 'p']]; }
    case 'chorus': { const prog = [48, 50, 40, 40, 43, 50, 48, 47]; const m = prog[b % 8], n = prog[(b + 1) % 8]; return [[0, m, 3, 'p'], [3, m, 3, 'p'], [6, m, 2, 'p'], [8, m, 6, 'p'], [14, n, 2, 'p']]; }
    case 'solo': { const sc = [64, 67, 69, 71, 74, 76, 79]; const rhs = [[0, 2, 4, 6, 8, 10, 12, 14], [0, 1, 2, 3, 4, 6, 8, 9, 10, 11, 12, 14], [0, 2, 3, 4, 6, 8, 10, 11, 12], [0, 3, 6, 8, 10, 12]]; const rh = rhs[(b * 7 + 3) % 4]; if (b === 7) return [[0, 76, 2, 's'], [2, 74, 2, 's'], [4, 71, 2, 's'], [6, 69, 2, 's'], [8, 76, 8, 's']]; return rh.map((s, i) => { const len = (rh[i + 1] ?? 16) - s; solo.idx = clamp(solo.idx + (r() < 0.6 ? (b % 2 ? -1 : 1) : (r() < 0.5 ? 1 : -1)) * (r() < 0.25 ? 2 : 1), 0, sc.length - 1); return [s, sc[solo.idx], len, 's']; }); }
    case 'break': { const end = b % 2 ? 46 : 38; return [[0, 40, 3, 'p'], [3, 40, 1, 'm'], [4, 40, 1, 'm'], [6, 41, 2, 'p'], [8, 40, 1, 'm'], [10, 40, 1, 'm'], [12, end, 4, 'p']]; }
    case 'outro': return b === 0 ? [[0, 40, 2, 'p'], [2, 40, 2, 'p'], [4, 40, 2, 'p'], [6, 43, 2, 'p'], [8, 45, 2, 'p'], [10, 47, 2, 'p'], [12, 40, 4, 'p']] : [[0, 40, 16, 'p']];
  }
  return [];
}
function drumBar(name, b, nb) {
  let H = []; const add = (steps, k) => steps.forEach(s => H.push([s, k])); const E = [0, 2, 4, 6, 8, 10, 12, 14];
  switch (name) {
    case 'intro': if (b < 3) { add([0], 'crash'); add([0], 'kick'); if (b === 2) { add([8, 12], 'tom1'); add([10, 13], 'tom2'); add([14], 'snare'); add([15], 'ftom'); } return H; } add([0, 8, 10], 'kick'); add([4, 12], 'snare'); add(E, 'hat'); if (b === 3) add([0], 'crash'); break;
    case 'verse': add([0, 3, 8, 10], 'kick'); add([4, 12], 'snare'); add(E, 'hat'); if (b === 0 || b === 4) add([0], 'crash'); break;
    case 'pre': add(E, 'kick'); add([4, 12], 'snare'); add([0, 4, 8, 12], 'hat'); if (b === 0) add([0], 'crash'); break;
    case 'chorus': add([0, 6, 8, 14], 'kick'); add([4, 12], 'snare'); add(E, 'ride'); if (b % 2 === 0) add([0], 'crash'); break;
    case 'solo': add([0, 2, 8, 10, 11], 'kick'); add([4, 12], 'snare'); add(E, 'hat'); if (b % 4 === 0) add([0], 'crash'); break;
    case 'break': add([0, 3, 4, 8, 10], 'kick'); add([8], 'snare'); add([0], 'crash'); add([4, 12], 'hat'); return H;
    case 'outro': if (b === 0) { add([0, 2, 4, 6, 8, 10], 'kick'); add([0, 4, 8], 'snare'); add([0], 'crash'); add([12], 'tom1'); add([13], 'tom2'); add([14], 'snare'); add([15], 'ftom'); } else { add([0], 'kick'); add([0], 'crash'); } return H;
  }
  if (b === nb - 1) { H = H.filter(([s, k]) => s < 8 || k === 'kick'); add([8, 9, 10, 11], 'snare'); add([12, 14], 'tom1'); add([13], 'tom2'); add([15], 'ftom'); }   // los remates van de izquierda a derecha en cada mano: no se cruzan
  return H;
}
function buildSong() {
  const sections = [], notes = [], drums = []; let bar = 0; const r = rng(77), solo = { idx: 2 };
  for (const [name, nb] of SONG_SECTIONS) {
    sections.push({ name, bar0: bar, t0: bar * BAR, t1: (bar + nb) * BAR });
    for (let b = 0; b < nb; b++) { const T0 = (bar + b) * BAR; for (const [s, m, len, kind] of guitarBar(name, b, r, solo)) notes.push({ t: T0 + s * S16, m, d: len * S16, kind }); for (const [s, k] of drumBar(name, b, nb)) drums.push({ t: T0 + s * S16, k }); }
    bar += nb;
  }
  notes.sort((a, b) => a.t - b.t); drums.sort((a, b) => a.t - b.t);
  const hands = reparteManos(drums);
  return { sections, notes, drums, hands, len: bar * BAR };
}


/* En el worker no hay hojas de estilo: Bangers (los títulos y los carteles pintados) se registra a mano con
   la misma hoja de Google Fonts que usa la página. Si no llega, los carteles salen en Impact. */
async function cargaFuentes() {
  const css = await (await fetch('https://fonts.googleapis.com/css2?family=Bangers&display=swap')).text();
  const caras = [];
  for (const m of css.matchAll(/@font-face\s*{([^}]*)}/g)) {
    const src = /url\(([^)]+)\)/.exec(m[1]), rango = /unicode-range:\s*([^;]+);/.exec(m[1]);
    if (!src) continue;
    const f = new FontFace('Bangers', `url(${src[1]})`, rango ? { unicodeRange: rango[1].trim() } : {});
    self.fonts.add(f); caras.push(f.load());
  }
  await Promise.allSettled(caras);
}
/* =====================================================================
   INICIO DE ESCENA
   ===================================================================== */
const clock = { t: 0, run: true };
if (EN_TRABAJADOR) { if (!globalThis.ROCK_FOTOGRAFO) await Promise.race([cargaFuentes(), sleep(2500)]).catch(() => {}); }
else await Promise.race([   // primero la hoja de estilos: antes de que llegue, `fonts.load` contesta al tiro que no hay nada que cargar
  new Promise(ok => { const l = document.querySelector('link[data-rock-fuentes]'); if (!l || l.sheet) ok(); else l.onload = l.onerror = ok; }).then(() => document.fonts.load('80px Bangers')), sleep(2500)]).catch(() => {});
makeTextures(); buildStage(); buildHaze();
const crowd = creaPublico({ scene, camera, canvasTex, TX, PAL, R, rr, pick, outlineMat, GRAD, luz: { uC1: ESC.LED.uC1, uC2: ESC.LED.uC2, uKick: ESC.LED.uKick, uBeat: ESC.LED.uBeat, uF: ESC.LED.uF } }), parts = new Particles(), bolt = new Bolt(), cielo = new Bolt(), smoke = new Smoke(), confetti = new Confetti();
const pyros = [-5.6, -2.0, 2.0, 5.6].map(x => new Pyro(x));
/* cada rockero se arma la primera vez que sale a escena (y se rehace si su configuración cambia) */
const rockers = {};
/* los de más en una sala de 3 a 8 (`EXTRAS`, claves 'x_<uid>') se arman livianos: sin contornos ni sombra */
const LIVIANOS = new Set();
let EXTRAS = [];
function ensureRocker(k) {
  if (!ROCKERS[k]) k = 'violeta';
  if (!rockers[k]) {
    LIVIANO = LIVIANOS.has(k);
    try { rockers[k] = new Rocker(ROCKERS[k], 'guitar'); } finally { LIVIANO = false; }
    rockers[k].root.visible = false; scene.add(rockers[k].root);
  }
  return rockers[k];
}
/* pone (o cambia) la configuración de un rockero con clave propia: 'yo', 'u_<uid>'… */
function setRocker(k, cfg) {
  const s = JSON.stringify(cfg);
  if (ROCKERS[k] && JSON.stringify(ROCKERS[k]) === s) return k;
  ROCKERS[k] = JSON.parse(s);
  if (rockers[k]) { rockers[k].dispose(); delete rockers[k]; }
  return k;
}
/* el cantante se arma la primera vez que sale (en el modo de un jugador no sale nunca, y armarlo eran ~150 mallas y sus
   materiales en la pantalla de carga); lo mismo el rival: `PR()` no se llama con un solo jugador */
let singer = null;
const elCantante = () => { if (!singer) { singer = new Rocker(BAND.singer, 'singer'); singer.place(0, SY, 1.15, 0); scene.add(singer.root); } return singer; };
const drummer = new Rocker(BAND.drummer, 'drummer'); drummer.place(0, SY + 0.3, -2.85, 0); scene.add(drummer.root);
/* el bajista del modo de un jugador: liviano (sin contornos ni sombra) y solo si el equipo va holgado (`ponCalidad`) */
let bajista = null;
const BAJO_SITIO = [3.7, -1.25, -0.22];
const conBajo = () => !!bajista && SOLO() && !ED.open && CAL.nivel <= 1;
function traeBajista() {
  if (bajista) return; LIVIANO = true;
  try { bajista = new Rocker(BAND.bajo, 'guitar'); } finally { LIVIANO = false; }
  bajista.side = 1; bajista.vagar = 0.4; scene.add(bajista.root); bajista.root.visible = false;
}
const SONG = buildSong();
const OPT = { L: 'violeta', Rr: 'rex', win: 'rand', cam: 'auto', titles: true, bars: true, loop: true, fixed: false };
const PL = () => ensureRocker(OPT.L), PR = () => ensureRocker(OPT.Rr);
let fxLight = 0;
const lasers = new Lasers(), celus = new Celulares(crowd);

/* =====================================================================
   LA MÚSICA DE VERDAD — PRO HERO analiza la canción al cargarla (`rock.musica`, de ritmo.js: energía de graves,
   medios y agudos, sus golpes y la fuerza del tramo, a 60 cuadros por segundo) y en cada pulso dice en qué
   segundo va (`seg`). Con eso los focos laten con el bombo de la canción y no con el de la coreografía, los tramos
   suaves bajan la luz y los fuertes la suben. Sin análisis (o antes del segundo 0) se usa el bombo inventado.
   ===================================================================== */
const MUS = { d: null, ts: 0, tsAt: 0, ult: -1, hay: false, g: 0, m: 0, a: 0, f: 0.6, gg: 0, gm: 0, ga: 0 };
/* sin canción analizada (el editor, la demostración), la pantalla y las luces siguen la coreografía */
const MUS_FALSA = (k, i) => ({ g: 0.25 + 0.6 * k, m: 0.35 + 0.3 * i, a: 0.3 + 0.35 * i });
const ahoraS = () => performance.now() / 1000;
function oyeMusica(ed) {
  const D = MUS.d; MUS.hay = false;
  if (!D || ed || !VIVO.on) return;
  const t = MUS.ts + Math.min(0.12, Math.max(0, ahoraS() - MUS.tsAt)), i = Math.floor(t * D.fps);
  if (i < 0 || i >= D.n) { MUS.ult = i; return; }
  // los golpes son de un cuadro (60 por segundo) y la escena corre a 15–30: se toma el más fuerte desde la última vez
  let a = MUS.ult + 1; if (a > i || i - a > 30) a = i;   // volvió atrás o saltó más de medio segundo: solo este
  let gg = 0, gm = 0, ga = 0;
  for (let k = a; k <= i; k++) { if (D.gg[k] > gg) gg = D.gg[k]; if (D.gm[k] > gm) gm = D.gm[k]; if (D.ga[k] > ga) ga = D.ga[k]; }
  MUS.ult = i; MUS.hay = true;
  MUS.g = D.g[i] / 255; MUS.m = D.m[i] / 255; MUS.a = D.a[i] / 255; MUS.f = D.f[i] / 255;
  MUS.gg = gg / 255; MUS.gm = gm / 255; MUS.ga = ga / 255;
}

/* =====================================================================
   CANTO — la boca sigue a quien canta en la canción (canto.js: la letra del chart y la voz). En una batalla canta el
   cantante; si no está en el escenario (solo, o una sala de más de dos), canta tu rockero. Se mira ADELANTO segundos
   más allá de lo que suena: la cara tarda eso en llegar, y una boca atrasada se nota mucho más que una adelantada
   ===================================================================== */
const CANTO = { d: null, ult: -1, hay: false, quien: null, ab: 0, re: 0, an: 0, vo: 0, fu: 0 }, ADELANTO = 0.08;
function oyeCanto(ed) {
  const D = CANTO.d; CANTO.hay = false; CANTO.vo = 0;
  if (!D || ed || !VIVO.on) return;
  CANTO.hay = true; CANTO.quien = SOLO() || EXTRAS.length ? PL() : elCantante();
  const x = (MUS.ts + ADELANTO + Math.min(0.12, Math.max(0, ahoraS() - MUS.tsAt))) * D.fps, i = Math.floor(x), u = x - i;
  if (i < 0 || i >= D.n - 1 || battle.ko) { CANTO.ult = i; return; }
  for (const k of ['ab', 're', 'an', 'vo', 'fu']) CANTO[k] = lerp(D[k][i], D[k][i + 1], u) / 255;
  // una «m» cierra los labios cuatro cuadros: a 15 o 30 por segundo se la saltaba. Si hubo un cierre desde la última vez, cuenta
  const a = i - CANTO.ult > 0 && i - CANTO.ult < 8 ? CANTO.ult + 1 : i; let c = 255;
  for (let k = a; k <= i; k++) if (D.ab[k] < c) c = D.ab[k];
  if (c < 46) CANTO.ab = Math.min(CANTO.ab, c / 255);
  CANTO.ult = i;
}

/* =====================================================================
   FUEGO — cuánto arde el escenario (0–1), de cómo vas: el ritmo de estrellas y la racha (`fuegoDe` en
   ritmo.js, uno por jugador en `pulso({fuego})`; el escenario sigue al que más arde). Sube despacio y baja
   rápido. Por niveles se suma: 1 encendedores y celulares en el público, los focos dejan de seguir a los
   rockeros y barren el patio con colores; 2 láseres y fuentes de chispas; 3 estrobo, llamaradas con el
   bombo y la cámara tiembla; 4 fuegos artificiales. Cada nivel nuevo se celebra (título de un jugador,
   pirotecnia, humo, confeti) y el rockero se mueve más (`st.fuego`).
   ===================================================================== */
const FUEGO = { f: 0, nivel: 0, paleta: 0, estrobo: 0, estroboT: 0, pyroT: 0, artT: 0, pyroI: 0 };
const NIVEL_F = [0.3, 0.55, 0.78, 0.94];
const NIVEL_TXT = [null, ['¡SE PRENDE!', '#ffd23a'], ['¡QUÉ FUEGO!', '#ff9a2a'], ['¡EN LLAMAS!', '#ff4a2a'], ['¡MODO LEYENDA!', '#53e7ff']];
const PALETAS = [[0xff2a8a, 0x2ad8ff], [0xff3a1a, 0xffb020], [0x7a3aff, 0x2affd0], [0x2a7aff, 0xfff2e0], [0x3aff6a, 0xd03aff], [0xff2a2a, 0xffffff]].map(p => p.map(c => new THREE.Color(c)));
const colorPaleta = j => PALETAS[FUEGO.paleta % PALETAS.length][j % 2];
function fuegoReset() { Object.assign(FUEGO, { f: 0, nivel: 0, paleta: 0, estrobo: 0, estroboT: 0, pyroT: 0, artT: 0 }); for (const r of Object.values(rockers)) r.st.fuego = 0; }
function fuegosArtificiales(n = 1) {
  for (let k = 0; k < n; k++) {
    const p = V(rr(-15, 15), rr(12, 19), rr(-17, -8)), c = colorPaleta(Math.floor(R() * 2)).getHex();
    parts.emit(p, 90, { color: c, color2: 0xffffff, speed: 6.5, life: 1.8, size: 0.55, grav: -2.2, drag: 1.1, bright: 3.2 });
    parts.emit(p, 20, { color: 0xffffff, speed: 1.5, life: 0.5, size: 0.9, grav: 0, bright: 3 });
  }
}
function subeNivel(n) {
  if (battle.ko) return;
  const mt = battle.mt();
  crowd.cheer = Math.max(crowd.cheer, 0.6 + 0.2 * n); FUEGO.estrobo = 1;
  if (n >= 2) for (const p of pyros) p.fire(0.9); else { pyros[1].fire(0.8); pyros[2].fire(0.8); }
  if (n >= 3) for (const x of [-5.6, -2, 2, 5.6]) smoke.puff(V(x, SY + 0.35, 2.85), { size: 1.6, life: 2.4, op: 0.5, color: 0xdde6f0, rise: 2.4 });
  if (n >= 4) { confetti.burst(); fuegosArtificiales(3); }
  if (!SOLO()) return;
  titles.call(...NIVEL_TXT[n]);
  const L = PL();
  if (!L.moves.some(m => m.react && mt < m.t0 + m.dur)) { if (n >= 3) { L.addMove('jump', mt, BEAT * 1.2, { react: true }); L.addMove('guitarRaise', mt + BEAT * 1.2, BAR, { react: true }); } else L.addMove('guitarRaise', mt, BAR, { react: true }); }
  director.event('target', 0, 1.6);
}
/* cada cuadro: el fuego del escenario, sus niveles y lo que pasa con la música */
function fuegoPaso(dt, sec, bar) {
  const meta = VIVO.on && !battle.ko ? Math.max(0, ...(VIVO.fuegos || [0])) : battle.ko ? FUEGO.f : 0;
  FUEGO.f = damp(FUEGO.f, meta, meta > FUEGO.f ? 0.7 : 2.2, dt);
  enEscena().forEach((r, i) => { r.st.fuego = damp(r.st.fuego || 0, VIVO.on ? (VIVO.fuegos?.[i] ?? 0) : 0, 1.2, dt); });
  const F = FUEGO.f;
  let n = 0; while (n < 4 && F >= NIVEL_F[n] - (n < FUEGO.nivel ? 0.07 : 0)) n++;   // baja 0,07 más abajo (que no parpadee)
  if (n > FUEGO.nivel) subeNivel(n);
  FUEGO.nivel = n;
  FUEGO.estrobo = Math.max(0, FUEGO.estrobo - dt * 9);
  if (!VIVO.on || dt <= 0) return;
  const t = clock.t, golpe = MUS.hay ? MUS.gg : kickPulse > 0.99 ? 1 : 0, fuerte = MUS.hay ? MUS.f > 0.5 : SECTION_I[sec.name] > 0.9;
  // 2: fuentes de chispas en los bordes del escenario
  if ((F > 0.55 || sec.name === 'solo') && R() < (sec.name === 'solo' ? 0.5 : (F - 0.45) * 1.4)) for (const x of [-6.6, 6.6]) parts.emit(V(x, SY + 0.3, 2.7), 2, { color: 0xffd080, color2: 0xffffff, speed: 1.2, dir: V(0, 5.5 + 2 * F, 0.3), life: 1.4, size: 0.045, grav: -7, drag: 0.4 });
  // 3: estrobo y llamaradas con los bombos fuertes de un tramo fuerte; la cámara tiembla
  if (n >= 3 && golpe > 0.8 && fuerte) {
    if (t - FUEGO.estroboT > 0.35) { FUEGO.estroboT = t; FUEGO.estrobo = Math.max(FUEGO.estrobo, 0.55 + 0.45 * (n - 3)); director.shake = Math.max(director.shake, 0.18); }
    if (t - FUEGO.pyroT > (n >= 4 ? 1.3 : 2.4)) { FUEGO.pyroT = t; const par = FUEGO.pyroI++ % 2 ? [0, 3] : [1, 2]; for (const k of par) pyros[k].fire(0.45); }
  }
  // 4: fuegos artificiales en el cielo, con los golpes
  if (n >= 4 && (golpe > 0.6 || (MUS.hay && MUS.ga > 0.8)) && t - FUEGO.artT > 1.1 + R()) { FUEGO.artT = t; fuegosArtificiales(1); }
}

/* =====================================================================
   EN VIVO — PRO HERO maneja la escena: el pulso sale de la canción que suena (sus tiempos del chart),
   el ánimo de cómo tocas y la batalla, de los puntajes de verdad. `VIVO.solo`: un solo rockero, sin rival
   (el modo de un jugador); si no, batalla contra el rival.
   ===================================================================== */
/* `solo`: un jugador (sin rival); `solista`: la canción está en un solo; `humor`: cómo está el público (-1 a 1) */
const VIVO = { on: false, solo: false, mt: 0, raw: -1, ko: null, animoT: 0, fin: null, humor: 0.3, solista: false, soloBar0: -1 };
/* la coreografía es una canción de 63 compases: tras la entrada se repite del compás 5 al 59 */
const LOOP_A = 5 * BAR, LOOP_B = 59 * BAR;
const vivoMt = raw => raw < LOOP_B ? Math.max(0, raw) : LOOP_A + (raw - LOOP_A) % (LOOP_B - LOOP_A);
const SOLO = () => VIVO.on && VIVO.solo;
/* los demás jugadores de una sala de 3 a 8 (en vivo y con rival) */
const EX = () => (VIVO.on && !VIVO.solo ? EXTRAS.map(ensureRocker) : []);
/* lo que tocan juntos en escena (sin rival, el de la derecha no sale) */
const enEscena = () => SOLO() ? [PL()] : [PL(), PR(), ...EX()];
/* el rockero del jugador `q`: 0 tú, 1 el rival, 2… los demás de la sala */
const rockerDe = q => (q === 0 ? PL() : q === 1 ? PR() : EX()[q - 2] || null);
const claveDe = q => (q === 0 ? OPT.L : q === 1 ? OPT.Rr : EXTRAS[q - 2] || OPT.L);
/* dónde se para cada uno con 3 a 8: [x, z, giro] por jugador (tú, el rival, los demás). Delante cuatro; atrás,
   entre ellos (la cámara está alta: se les ve por encima de los de adelante) */
const ATRAS = { 1: [0], 2: [-3, 3], 3: [-3, 0, 3], 4: [-6, -3, 3, 6] };
function puestosSala(n) {
  if (n === 3) return [[-3.4, 0.72, 0.3], [3.4, 0.72, -0.3], [0, 0.95, 0]];
  const P = [[-4.5, 0.8, 0.25], [4.5, 0.8, -0.25], [-1.5, 0.95, 0.08], [1.5, 0.95, -0.08]];
  for (const x of ATRAS[n - 4] || []) P.push([x, -1.15, -x * 0.05]);
  return P;
}

/* =====================================================================
   GUION DE LA BATALLA
   ===================================================================== */
const battle = {
  start() {
    this.t0 = clock.t; this.winner = OPT.win === 'rand' ? (R() < 0.5 ? 0 : 1) : +OPT.win;
    this.mom = 0; this.momT = 0; this.seqs = []; this.ko = false; this.lastBar = -1; this.ei = 0; this.visPtr = 0;
    for (const k in rockers) rockers[k].root.visible = false;
    const L = PL(), Rk = SOLO() ? null : PR(), ex = EX(); L.root.visible = true; if (Rk) Rk.root.visible = true;
    if (SOLO()) L.place(0, SY, 0.95, 0);
    else if (!ex.length) { L.place(-3.4, SY, 0.72, 0.3); Rk.place(3.4, SY, 0.72, -0.3); }
    else puestosSala(2 + ex.length).forEach(([x, z, yaw], i) => { const r = rockerDe(i); r.root.visible = true; r.place(x, SY, z, yaw); r.side = x < 0 ? 0 : 1; r.opp = null; });
    L.side = 0; L.opp = Rk; if (Rk) { Rk.side = 1; Rk.opp = L; }
    // cuánto se pasea cada uno por el escenario (metros): en una sala de más están hombro con hombro
    for (const r of [L, Rk, ...ex]) if (r) r.vagar = ex.length ? 0.12 : 0.45;
    // con más de dos, el cantante deja el centro libre
    const canta = !SOLO() && !ex.length; if (canta) elCantante();
    S.micSet.visible = canta; if (singer) singer.root.visible = canta; drummer.root.visible = true;
    for (const r of [L, Rk, singer, drummer, ...ex]) if (r) { r.clearMoves(); r.st.riffPtr = 0; r.st.conf = 0; r.st.descanso = false; r.st.real = false; r.st.golpes = []; r.st.ultGolpe = -9; if (r.handPtr) r.handPtr = [0, 0, 0]; if (r.gtr) r.gtr.spAura.visible = false; }
    if (bajista) { bajista.root.visible = conBajo(); if (SOLO()) { bajista.place(BAJO_SITIO[0], SY, BAJO_SITIO[1], BAJO_SITIO[2]); bajista.clearMoves(); Object.assign(bajista.st, { riffPtr: 0, conf: 0.35, descanso: false }); } }
    // ataques: al principio domina el que acabará perdiendo, luego remontada (en vivo los dispara la partida)
    const events = []; const n = ATTACK_BARS.length; let last = '';
    if (!VIVO.on) ATTACK_BARS.forEach((bar, i) => {
      const prog = i / (n - 1); const pW = prog < 0.35 ? 0.3 : prog < 0.7 ? 0.5 : 0.82;
      const from = i === n - 1 ? this.winner : (R() < pW ? this.winner : 1 - this.winner);
      let kind; do kind = pick(Object.keys(ATTACKS)); while (kind === last); last = kind;
      events.push({ t: bar * BAR - BEAT * 0.1, from, kind });
    });
    this.events = events;
    confetti.stop(); director.reset();
    if (SOLO()) titles.solo(OPT.L); else if (ex.length) titles.call(`¡${2 + ex.length} EN EL ESCENARIO!`, '#ffd23a'); else titles.vs(OPT.L, OPT.Rr);
  },
  mt() { return VIVO.on ? VIVO.mt : clock.t - this.t0; },
  /* la canción volvió atrás (repetición del bucle o el retroceso tras la pausa): los punteros, de cero */
  rewound(d) {
    this.lastBar = -1; this.visPtr = 0;
    for (const r of [...enEscena(), singer, drummer, bajista]) if (r) { r.st.riffPtr = 0; if (r.handPtr) r.handPtr = [0, 0, 0]; r.correMoves(d); }
    this.seqs = [];
  },
  attack(from, kind) {
    if (SOLO() || this.ko) return;
    const mt = this.mt(); const A = from === 0 ? PL() : PR(), T = from === 0 ? PR() : PL();
    this.seqs.push({ from, kind, t0: mt, A, T, stage: 0 });
    A.addMove('charge', mt, 1.25, { react: true });
    director.event('attacker', from, 0.7);
  },
  /* una frase de Star Power completa (la barra se carga): en batalla es un ataque al rival; solo, el rockero
     levanta la guitarra y le manda un rayo al cielo */
  carga(from) {
    if (this.ko) return;
    // en un mano a mano es un ataque al rival; solo o en una sala de más, un rayo al cielo
    if (!SOLO() && !EXTRAS.length) { this.attack(from, pick(Object.keys(ATTACKS))); return; }
    const A = SOLO() ? PL() : rockerDe(from); if (!A) return;
    const mt = this.mt(), tip = () => A.gtr.tip.getWorldPosition(V());
    A.addMove('charge', mt, 1.1, { react: true });
    const alto = tip().add(V(rr(-1.5, 1.5), 6, rr(-1, 0.5)));
    bolt.fire(tip, () => alto, 0.8, ATTACKS.shock.bolt);
    parts.emit(tip(), 40, { color: 0x6fd8ff, color2: 0xffffff, speed: 2.5, life: 0.7, size: 0.05 });
    fxLight = Math.max(fxLight, 0.7); S.lights.fx.position.copy(tip()); S.lights.fx.color.set('#6fd8ff');
    crowd.cheer = Math.max(crowd.cheer, 0.5);
    director.event('target', SOLO() ? 0 : from, 1.2);
  },
  /* el Star Power activado: cae un rayo del cielo sobre la guitarra y se prende de azul mientras dure */
  poder(from, on) {
    if (from && SOLO()) return;
    const A = rockerDe(from); if (!A) return;
    A.gtr.spAura.visible = !!on;
    if (!A.gtr.strings.userData.c0) A.gtr.strings.userData.c0 = A.gtr.strings.material.color.clone();
    A.gtr.strings.material.color.copy(on ? new THREE.Color(0x6ad8ff).multiplyScalar(2.5) : A.gtr.strings.userData.c0);
    if (!on || this.ko) return;
    const mt = this.mt(), g = () => A.gtr.g.localToWorld(V(0, 0, 0.05));
    const top = g().add(V(rr(-0.6, 0.6), 7, rr(-0.5, 0.5)));
    cielo.fire(() => top, g, 0.9, [1.0, 2.2, 7.0]);
    parts.emit(g(), 90, { color: 0x53e7ff, color2: 0xffffff, speed: 4, life: 1, size: 0.07 });
    fxLight = 1; S.lights.fx.position.copy(g()); S.lights.fx.color.set('#53e7ff'); director.shake = 0.5;
    A.addMove('jump', mt, BEAT * 1.2, { react: true }); A.addMove('guitarRaise', mt + BEAT * 1.2, BAR, { react: true });
    crowd.cheer = Math.max(crowd.cheer, 1);
    if (SOLO()) for (const p of pyros) p.fire(1.2);
    titles.call('¡STAR POWER!', '#53e7ff');
    director.event(SOLO() || EXTRAS.length ? 'target' : 'attacker', from, 1.5);
  },
  /* un jugador solo: el público y el rockero celebran (Star Power, rachas) */
  hype(kind, text, color) {
    if (this.ko) return;
    const mt = this.mt(), L = PL();
    if (kind === 'sp') { L.addMove('tijera', mt, DUR_MOV.tijera, { react: true }); L.addMove('guitarRaise', mt + DUR_MOV.tijera, BAR, { react: true }); for (const p of pyros) p.fire(1.2); fxLight = 1; S.lights.fx.position.copy(L.gtr.g.localToWorld(V(0, 0, 0.05))); S.lights.fx.color.set(color || '#6fd8ff'); }
    else if (kind === 'racha') { const m = pick(['spin', 'legKick', 'molinete', 'tijera', 'talones', 'metralleta', 'cuernos', 'pato'].filter(q => q !== L.st.ultRacha)); L.st.ultRacha = m; L.addMove(m, mt, DUR_MOV[m], { react: true, dir: 1 }); pyros[R() < 0.5 ? 1 : 2].fire(1); }
    else if (kind === 'falla') { L.addMove(R() < 0.5 ? 'struggle' : 'lookGuitar', mt, BAR, { react: true }); return; }
    else if (kind === 'solo') { L.addMove('deslizada', mt, BAR * 1.5, { react: true }); for (const p of pyros) p.fire(1.6); confetti.burst(); }
    crowd.cheer = Math.max(crowd.cheer, kind === 'sp' ? 1 : 0.7);
    if (text) titles.call(text, color || '#ffd23a');
    director.event('target', 0, 1.2);
  },
  update(dt) {
    const mt = this.mt();
    if (!this.events) return;   // el bucle corrió antes del primer start (al montar)
    while (this.ei < this.events.length && this.events[this.ei].t <= mt) { const e = this.events[this.ei++]; if (!this.ko) this.attack(e.from, e.kind); }
    for (const s of this.seqs) {
      const u = mt - s.t0;
      if (s.stage === 0) { s.A.gtr.tip.getWorldPosition(_a); if (Math.floor(u * 30) !== s.k) { s.k = Math.floor(u * 30); parts.emit(_a, 3, { color: ATTACKS[s.kind].color, speed: 1.2, life: 0.4, size: 0.06, grav: 0 }); } }
      if (s.stage === 0 && u > 0.55) {
        s.stage = 1; const K = ATTACKS[s.kind];
        const toAmp = s.kind === 'amp'; const ampObj = S.amps[s.T.side === 0 ? 0 : 1];
        bolt.fire(() => s.A.gtr.tip.getWorldPosition(V()), () => toAmp ? ampObj.localToWorld(V(0, 0.9, 0.3)) : s.T.gtr.g.localToWorld(V(0, 0, 0.05)), 0.85, K.bolt);
        director.event('faceoff', s.from, 0.9); director.shake = 0.6;
      }
      if (s.stage === 1 && u > 0.7) {
        s.stage = 2; const K = ATTACKS[s.kind]; const T = s.T; const impact = T.gtr.g.localToWorld(V(0, 0, 0.05));
        parts.emit(impact, 70, { color: K.color, color2: 0xffffff, speed: 4, life: 0.9, size: 0.07 });
        if (!VIVO.on) this.momT = clamp(this.momT + (s.from === 0 ? 1 : -1) * 0.24, -0.85, 0.85);
        crowd.cheer = 0.8; titles.call(K.name, K.color);
        S.lights.fx.position.copy(impact); S.lights.fx.color.set(K.color); fxLight = 1;
        switch (s.kind) {
          case 'shock': T.addMove('shock', mt, 1.7, { react: true }); s.zap = mt + 1.6; break;
          case 'fire': { const py = pyros.reduce((a, b) => Math.abs(b.x - T.base.x) < Math.abs(a.x - T.base.x) ? b : a); py.fire(1.3); T.addMove('stagger', mt, 1.6, { react: true }); smoke.puff(V(T.base.x, SY + 1, 2), { size: 2, life: 3, op: 0.25, color: 0x554433 }); break; }
          case 'broken': T.addMove('stagger', mt, 0.9, { react: true }); T.addMove('repair', mt + 0.7, 2.6, { react: true }); parts.emit(impact, 40, { color: 0xffffff, speed: 2, life: 0.6, size: 0.04 }); break;
          case 'lefty': T.addMove('spin', mt, 0.8, { react: true, dir: T.side ? 1 : -1 }); T.addMove('dizzy', mt + 0.7, 2.2, { react: true }); break;
          case 'amp': { const ap = S.amps[T.side].localToWorld(V(0, 1.0, 0.3)); parts.emit(ap, 90, { color: 0xffd060, color2: K.color, speed: 4.5, life: 1.2, size: 0.07 }); for (let k = 0; k < 6; k++) smoke.puff(ap.clone().add(V(rr(-0.3, 0.3), rr(0, 0.5), 0)), { size: 1.4, life: 4, op: 0.45, color: 0x333338, rise: 0.5 }); s.ampT = mt + 3.5; s.ampPos = ap; T.addMove('stagger', mt, 1.3, { react: true }); T.addMove('lookGuitar', mt + 1.2, 1.2, { react: true }); break; }
        }
      }
      if (s.stage === 2 && u > 1.35) { s.stage = 3; director.event('target', 1 - s.from, 1.5); }
      if (s.zap && mt < s.zap) { const tp = s.T.gtr.g.localToWorld(V(rr(-0.2, 0.2), rr(-0.3, 0.6), 0.1)); parts.emit(tp, 2, { color: 0x6fd8ff, speed: 2.5, life: 0.25, size: 0.05, grav: 0 }); fxLight = Math.max(fxLight, 0.4 + 0.4 * R()); }
      if (s.ampT && mt < s.ampT && R() < 0.15) { parts.emit(s.ampPos, 6, { color: 0xffc060, speed: 2, life: 0.5, size: 0.05 }); smoke.puff(s.ampPos.clone().add(V(rr(-0.3, 0.3), 0.2, 0)), { size: 1.2, life: 3, op: 0.35, color: 0x2a2a2e }); }
    }
    this.seqs = this.seqs.filter(s => mt - s.t0 < 4);
    for (const r of enEscena()) { const m = r.moves.find(q => q.type === 'deslizada' && mt >= q.t0 && mt < q.t0 + q.dur * 0.42); if (m) for (const L of r.legs) parts.emit(r.root.localToWorld(V(L.side * 0.2, 0.05, 0.02)), 2, { color: 0xffc060, color2: 0xffffff, speed: 1.4, dir: V(0, 0.9, -1.2), life: 0.5, size: 0.04, grav: -5 }); }
    this.mom = damp(this.mom, this.momT, 1.2, dt);
    const L = PL(), Rk = SOLO() ? null : PR();
    L.st.conf = this.mom; if (Rk) Rk.st.conf = -this.mom;
    // en una sala de más: cada uno según su puesto en la tabla
    if (VIVO.confs && !SOLO()) enEscena().forEach((r, i) => { r.st.conf = damp(r.st.conf, VIVO.confs[i] ?? 0, 1.2, dt); });
    // KO (en vivo, cuando PRO HERO lo pide al terminar la canción)
    const koT = KO_BAR * BAR;
    if (!this.ko && (VIVO.on ? VIVO.ko !== null : mt >= koT)) {
      this.ko = true;
      if (VIVO.on) this.winner = VIVO.ko;
      if (SOLO()) {
        L.cortaMoves(mt); L.addMove('jump', mt, 0.55, { react: true }); L.addMove('victory', mt + 0.4, 999, { react: true });
        for (const p of pyros) p.fire(2.2); confetti.burst(); crowd.cheer = 1.4; titles.fin(VIVO.fin || '¡OVACIÓN!', OPT.L);
        director.event('winner', 0, 6);
        return;
      }
      this.momT = this.winner === 0 ? 1 : this.winner === 1 ? -1 : 0;
      const W = rockerDe(this.winner) || L;
      for (const Lo of enEscena()) if (Lo !== W) { Lo.cortaMoves(mt); Lo.addMove('stagger', mt, 0.9, { react: true }); Lo.addMove('defeat', mt + 0.7, 999, { react: true }); }
      W.cortaMoves(mt); W.addMove('jump', mt, 0.55, { react: true }); W.addMove('victory', mt + 0.4, 999, { react: true });
      for (const p of pyros) p.fire(2.2); confetti.burst(); crowd.cheer = 1.4; titles.ko(claveDe(this.winner));
      director.event('winner', this.winner, 6);
    }
    if (this.ko && !VIVO.on && mt > koT + 12 && OPT.loop) this.start();
  },
  /* coreografía: cada guitarrista elige un movimiento según la sección, cómo va y cómo toca */
  onBar(bar, sec, mt) {
    const libre = r => r.busyUntil() <= mt + 0.05 && !r.moves.some(m => m.react && m.corta === undefined && mt < m.t0 + m.dur);
    // no repite ninguno de los tres últimos (con el azar solo salía dos y tres veces el mismo seguido)
    const elige = (r, op) => { const u = r.st.ult ||= []; for (const k of u) if (k !== 'none' && op[k]) op[k] *= 0.08; const k = wpick(op); if (k !== 'none') { u.unshift(k); u.length = Math.min(u.length, 3); } return k; };
    const hace = (r, k, d = 0) => { if (k !== 'none') r.addMove(k, mt + d, DUR_MOV[k], { dir: k === 'complice' ? (r === bajista ? -1 : 1) : R() < 0.5 ? -1 : 1, amp: SOLO() ? 0.5 : 0.32 }); };
    // los dos a la vez: con el bajista, el paso de lado o el cabeceo cómplice
    const duo = conBajo() && !this.ko && bar % 4 === 0 && sec.name !== 'solo' && libre(PL()) && libre(bajista) && !PL().st.descanso && R() < 0.42;
    if (duo) { const k = elige(PL(), { vaiven: 1.4, complice: 1, headbang: 0.6 }); for (const r of [PL(), bajista]) r.addMove(k, mt, DUR_MOV[k], { dir: k === 'complice' ? (r === bajista ? -1 : 1) : 1 }); return; }
    for (const r of conBajo() ? [...enEscena(), bajista] : enEscena()) {
      if (this.ko || !libre(r)) continue;
      const c = r.st.conf, I = SECTION_I[sec.name], fu = r.st.fuego || 0, bajo = r === bajista, apretados = !SOLO() && EXTRAS.length > 0;
      if (r.st.descanso) {   // sin notas: anima al público, pero no toca
        hace(r, elige(r, { none: 0.5, palmas: 1.5, oleada: 0.9, cuernos: 0.8, oreja: 0.8, senala: 0.7, stomp: 0.4, headbang: 0.3, lookGuitar: c < 0 ? 0.6 : 0.1, taunt: SOLO() ? 0 : 0.4, ven: SOLO() || apretados ? 0 : 0.6 }));
        continue;
      }
      const secStart = bar === sec.bar0, salto = () => elige(r, { jump: 1, tijera: 0.6 + 0.8 * fu, talones: 0.8 });
      // en llamas: un salto cada cuatro compases (y a veces un giro o una patada al caer)
      if (fu > 0.78 && bar % 4 === 0) { hace(r, salto()); if (R() < 0.35 + 0.3 * fu) hace(r, R() < 0.5 && !apretados ? 'spin' : 'legKick', BEAT * 2); continue; }
      if (secStart && (sec.name === 'chorus' || sec.name === 'outro')) { hace(r, c > -0.1 ? salto() : 'stomp'); if (c > 0.15 && R() < 0.5 && !apretados) hace(r, 'spin', BEAT * 2); continue; }
      if (sec.name === 'solo' && !bajo) {
        const lead = c >= 0, i = bar - sec.bar0;
        if ((i === 7 || (fu > 0.6 && i % 4 === 3)) && lead) { hace(r, 'kneel'); continue; }
        hace(r, elige(r, { deslizada: lead && i > 1 ? 0.7 + fu : 0, tapeo: 0.9 + 0.8 * clamp((r.st.dens - 5) / 4, 0, 1), leanBack: lead ? 1.6 : 0.5, melena: 0.4, headbang: 0.7, guitarRaise: (lead ? 0.9 : 0.2) * (1 + fu), metralleta: lead ? 0.6 : 0, struggle: lead ? 0 : 1.2, lookGuitar: lead ? 0.15 : 0.8 }));
        continue;
      }
      // con el escenario encendido (`fu`, su racha) se queda menos quieto y se luce más
      const bien = c > -0.1 ? 1 : 0.15, mucho = c > 0.2 ? 1 : 0.2;
      hace(r, elige(r, { none: (bajo ? 1.6 : 1) * (1 - 0.75 * fu), headbang: 1 * I * (1 + 0.5 * fu), melena: 0.5 * I * (1 + 0.8 * fu), stomp: 0.6, vaiven: 0.8, guitarRaise: 0.5 * bien * (1 + 1.5 * fu), molinete: bajo ? 0 : 0.7 * bien * I * (1 + fu), metralleta: 0.45 * bien * I * (1 + fu),
        legKick: 0.6 * bien * I * (1 + 1.2 * fu), corre: apretados ? 0 : 0.4 * mucho * I * (1 + fu), pato: apretados ? 0 : 0.4 * mucho * (1 + fu), spin: apretados ? 0 : (sec.name === 'chorus' ? 0.25 : 0.05) * mucho + 0.35 * fu * fu, jump: 0.4 * fu, tijera: 0.35 * fu, talones: 0.35 * fu,
        cuernos: bajo ? 0 : 0.15 * mucho, taunt: SOLO() ? 0 : 0.6 * mucho, point: SOLO() || apretados ? 0 : 0.4 * mucho, ven: SOLO() || apretados ? 0 : 0.35 * mucho, struggle: c < -0.2 ? 1.4 : 0, lookGuitar: c < -0.2 ? 0.6 : 0.05 }));
    }
  },
};
/* cuánto dura cada movimiento, en segundos de la coreografía */
const DUR_MOV = { headbang: BAR * 2, melena: BAR * 2, stomp: BAR, vaiven: BAR * 2, complice: BAR * 2, guitarRaise: BAR, leanBack: BAR * 2, molinete: BAR, metralleta: BAR, tapeo: BAR * 1.5, lookGuitar: BAR, struggle: BAR * 2, legKick: BEAT * 1.8, corre: BAR, pato: BAR, spin: BEAT * 2, jump: BEAT * 1.5, tijera: BEAT * 1.8, talones: BEAT * 1.7, kneel: BAR, deslizada: BAR * 2,
  palmas: BAR * 2, oleada: BAR * 2, cuernos: BAR, oreja: BAR, senala: BAR, taunt: BAR * 2, point: BEAT * 2.5, ven: BAR };

/* =====================================================================
   DIRECTOR DE CÁMARA
   ===================================================================== */
const headPos = rk => rk.face.getWorldPosition(V());
const SIDEOF = i => rockerDe(i) || PL();
const SHOTS = {
  establish: u => { const k = smooth(clamp(u / 9, 0, 1)); return { p: V(lerp(-9, 0, k), lerp(11, 4.6, k), lerp(32, 14.5, k)), l: V(0, SY + lerp(3.2, 1.9, k), 0), f: 46, hh: 0.2 }; },
  wide: (u, r) => ({ p: V(r.s * 2.5 + Math.sin(u * 0.08) * 1.5, 5.4 - u * 0.04, 16 - u * 0.3), l: V(0, SY + 2.15, 0), f: 50, hh: 0.4 }),
  crowdLow: (u, r) => ({ p: V(r.s * 3 - r.s * u * 0.3, 1.55, 9.5), l: V(0, SY + 1.5, 0), f: 46, hh: 1 }),
  duo: (u, r) => ({ p: V(-1.2 * r.s + u * 0.12 * r.s, SY + 0.75, 6.4 - u * 0.08), l: V(0, SY + 1.45, 0), f: 50, hh: 0.6 }),
  close: (u, r) => { const R2 = SIDEOF(r.who); const h = headPos(R2); const s = SIDEOF(r.who).side === 0 ? 1 : -1; return { p: V(h.x + s * (1.05 - u * 0.05), SY + 0.62, h.z + 2.0 - u * 0.06), l: V(h.x + s * 0.05, h.y - 0.35, h.z), f: 40, hh: 0.8 }; },
  hero: (u, r) => { const R2 = SIDEOF(r.who); const h = headPos(R2), b = R2.root.position; const s = SIDEOF(r.who).side === 0 ? 1 : -1; return { p: V(b.x + s * 0.95, SY + 0.72, b.z + 1.9 - u * 0.04), l: V(h.x - s * 0.08, h.y - 0.22, h.z), f: 50, hh: 0.7, roll: s * 0.05 }; },
  over: (u, r) => { const b = SIDEOF(r.who).root.position; const s = SIDEOF(r.who).side === 0 ? 1 : -1; return { p: V(b.x - s * 1.4, SY + 2.5, b.z - 2.3 + u * 0.08), l: V(b.x + s * 2.2, SY + 0.4, b.z + 9), f: 58, hh: 0.6 }; },
  guitar: (u, r) => { const R2 = SIDEOF(r.who); const g = R2.gtr.g.localToWorld(V(0.28, 0, 0)); const f = R2.root.localToWorld(V(0, 0, 1)).sub(R2.root.position); return { p: g.clone().addScaledVector(f, 0.85 - u * 0.03).add(V(0, 0.2, 0)), l: R2.gtr.g.localToWorld(V(0.3 + Math.sin(u * 0.4) * 0.15, 0, 0)), f: 34, hh: 0.5 }; },
  singer: u => { const h = headPos(elCantante()); return { p: V(0.95 - u * 0.05, SY + 0.5, h.z + 1.9), l: V(h.x, h.y - 0.2, h.z), f: 46, hh: 0.7 }; },
  drums: u => { const h = headPos(drummer); return { p: V(-1.7 + u * 0.08, SY + 1.9, -0.6), l: V(h.x, h.y - 0.45, h.z), f: 50, hh: 0.5 }; },
  faceoff: u => ({ p: V(Math.sin(u * 0.3) * 0.4, SY + 0.95, 4.3 - u * 0.12), l: V(0, SY + 1.35, 0.6), f: 60, hh: 0.5 }),
  side: (u, r) => { const s = r.who === 0 ? -1 : 1; return { p: V(s * 7.6, SY + 1.45, 1.4 + u * 0.05), l: V(0, SY + 1.3, 0.7), f: 40, hh: 0.5 }; },
  crane: u => { const a = u * 0.11 + 0.5; return { p: V(Math.sin(a) * 13, 5 + Math.sin(u * 0.2) * 1.5, Math.cos(a) * 13 + 1), l: V(0, SY + 1.2, -0.5), f: 42, hh: 0.2 }; },
  track: (u, r) => { const k = clamp(u / 7, 0, 1); return { p: V(lerp(-6, 6, k) * r.s, SY + 1.2, 4.3), l: V(lerp(-4, 4, k) * r.s, SY + 1.3, 0.5), f: 45, hh: 0.4 }; },
};
/* planos nuevos: el foso de los fotógrafos (a ras del borde, corre de lado), la grúa que vuela sobre el público hasta
   el escenario y el contraluz (desde atrás, el rockero en silueta contra la gente) */
Object.assign(SHOTS, {
  foso: (u, r) => { const b = SIDEOF(r.who).root.position; return { p: V(b.x + r.s * (1.5 - u * 0.22), SY + 0.66, 3.55), l: V(b.x, SY + 1.2, b.z), f: 48, hh: 0.9, roll: r.s * 0.05 }; },
  // el ganador de la batalla, más abajo en el cuadro: arriba va su nombre
  gana: (u, r) => { const R2 = SIDEOF(r.who), h = headPos(R2), b = R2.root.position; return { p: V(b.x + r.s * 0.5, SY + 0.8, b.z + 3.1 - u * 0.05), l: V(h.x, SY + 2.35, h.z), f: 50, hh: 0.6, roll: r.s * 0.03 }; },
  vuelo: (u, r) => { const k = smooth(clamp(u / 6.5, 0, 1)); return { p: V(r.s * lerp(5, 0.6, k), lerp(3.1, SY + 1.9, k) + Math.sin(k * Math.PI) * 1.5, lerp(18.5, 6.6, k)), l: V(0, SY + lerp(1.8, 1.25, k), 0), f: 48, hh: 0.3, roll: r.s * 0.06 * Math.sin(k * Math.PI) }; },
  contraluz: (u, r) => { const b = SIDEOF(r.who).root.position; return { p: V(b.x + r.s * (1.0 - u * 0.06), SY + 0.55, b.z - 2.5), l: V(b.x - r.s * 0.1, SY + 1.5, b.z + 3), f: 54, hh: 0.6 }; },
});
const SHOT_SETS = {
  intro: ['vuelo', 'wide', 'crane', 'crowdLow', 'track', 'singer', 'drums'],
  verse: ['foso', 'contraluz', 'duo', 'close', 'close', 'singer', 'drums', 'guitar', 'over', 'wide', 'crowdLow', 'side', 'track'],
  pre: ['foso', 'close', 'hero', 'guitar', 'drums', 'side', 'crowdLow'],
  chorus: ['vuelo', 'foso', 'contraluz', 'close', 'hero', 'singer', 'wide', 'crowdLow', 'faceoff', 'over', 'crane', 'guitar'],
  solo: ['foso', 'contraluz', 'hero', 'close', 'guitar', 'faceoff', 'hero', 'side', 'over'],
  break: ['drums', 'side', 'crowdLow', 'hero', 'guitar'],
  outro: ['vuelo', 'hero', 'close', 'crane', 'wide'],
};
/* de un jugador: cuánto se corre cada plano (fracción del ancho) y los que no sirven (el cantante no está,
   el travelling y el de la guitarra no dejan al rockero en su sitio) */
const SOLO_CORRE = { establish: 0.3, wide: 0.3, crowdLow: 0.3, crane: 0.3, side: 0.28, duo: 0.27, over: 0.25, drums: 0.24, close: 0.22, hero: 0.22, foso: 0.25, vuelo: 0.27, contraluz: 0.24 };
const SOLO_FUERA = ['singer', 'faceoff', 'track', 'guitar'];
const director = {
  name: 'establish', t0: 0, r: { s: 1, who: 0 }, nextBar: 0, until: 0, shake: 0,
  reset() { this.cut('establish', { s: 1, who: 0 }); this.until = clock.t + 9; this.nextBar = 3; },
  cut(n, r) { this.name = n; this.t0 = clock.t; this.r = r; },
  event(kind, who, dur) {
    if (OPT.cam !== 'auto') return;
    if (SOLO()) who = 0;
    if (kind === 'attacker') this.cut('close', { s: 1, who });
    else if (kind === 'faceoff') this.cut(R() < 0.6 ? 'faceoff' : 'side', { s: 1, who });
    else if (kind === 'target') this.cut(R() < 0.5 ? 'close' : 'hero', { s: 1, who });
    else if (kind === 'winner') this.cut(SOLO() ? 'hero' : 'gana', { s: 1, who });
    this.until = clock.t + dur;
  },
  onBar(bar, sec) {
    if (OPT.cam !== 'auto') return;
    if (clock.t < this.until || bar < this.nextBar) return;
    let set = SHOT_SETS[sec.name] || SHOT_SETS.verse; if (SOLO()) set = set.filter(n => !SOLO_FUERA.includes(n));
    let n; do n = pick(set); while (n === this.name && set.length > 1);
    const lead = battle.mom > 0 ? 0 : 1, nEx = EXTRAS.length && !SOLO() ? EXTRAS.length : 0;
    const who = SOLO() ? 0 : nEx && R() < 0.4 ? 2 + Math.floor(R() * nEx) : R() < 0.6 + Math.abs(battle.mom) * 0.3 ? lead : 1 - lead;
    if (battle.ko) n = pick(['hero', 'close', 'crane', 'wide', 'crowdLow']);
    this.cut(n, { s: R() < 0.5 ? 1 : -1, who: battle.ko ? battle.winner : who });
    // con el escenario encendido, cortes más seguidos
    this.nextBar = bar + (FUEGO.f > 0.55 || SECTION_I[sec.name] > 0.9 ? 1 + (R() < 0.5 - 0.4 * FUEGO.f ? 1 : 0) : 2);
  },
  update(t, dt) {
    let name = this.name, r = this.r;
    if (OPT.cam !== 'auto') { const [n, w] = OPT.cam.split(':'); name = n; r = { s: 1, who: +(w || 0) }; if (this.fixedName !== OPT.cam) { this.fixedName = OPT.cam; this.t0 = t; } }
    const s = SHOTS[name](t - this.t0, r);
    this.shake = Math.max(0, this.shake - dt * 2);
    const hh = (s.hh ?? 0.5) * 0.025;
    s.p.x += (Math.sin(t * 1.3) + Math.sin(t * 2.9) * 0.5) * hh + (R() - 0.5) * this.shake * 0.1;
    s.p.y += (Math.sin(t * 1.7 + 1) + Math.sin(t * 3.3) * 0.4) * hh + (R() - 0.5) * this.shake * 0.1;
    camera.position.copy(s.p); camera.lookAt(s.l); if (s.roll) camera.rotateZ(s.roll);
    const fov = VIDEO ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(s.f) / 2) * VIDEO.abre)) : s.f;
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    /* de un jugador la autopista ocupa el centro de la pantalla: el cuadro se corre para que el rockero
       (lo que mira cada plano) quede en el tercio izquierdo, a la vista */
    if (VIDEO) camera.setViewOffset(VPW, VPH, 0, Math.round(VPH * VIDEO.sube), VPW, VPH);   // vertical: la autopista va abajo
    else if (SOLO() && VPW) camera.setViewOffset(VPW, VPH, Math.round(VPW * (SOLO_CORRE[name] ?? 0.27)), 0, VPW, VPH);
    else if (camera.view?.enabled && !ED.open) camera.clearViewOffset();
    parts.u.uScale.value = (VPH * renderer.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  },
};

/* =====================================================================
   TÍTULOS (dibujados en el lienzo → salen en la grabación)
   ===================================================================== */
const titles = {
  cur: null,
  vs(a, b) { this.cur = { type: 'vs', t0: clock.t, a: ROCKERS[a], b: ROCKERS[b] }; },
  call(text, color) { this.cur = { type: 'call', t0: clock.t, text, color }; },
  ko(w) { this.cur = { type: 'ko', t0: clock.t, w: ROCKERS[w] }; },
  solo(a) { this.cur = { type: 'solo', t0: clock.t, a: ROCKERS[a] }; },
  fin(text, w) { this.cur = { type: 'fin', t0: clock.t, text, w: ROCKERS[w] }; },
};
let barsK = 0;
/* pone un texto en este cuadro: el próximo rectángulo libre con su letrero */
function comic(g, text, x, y, size, fill, rot = 0, sc = 1, alpha = 1) {
  if (alpha <= 0.003 || sc <= 0.003 || !text) return;
  const t = letrero(text, size, fill); let m = OV.m[OV.n++];
  if (!m) { m = new THREE.Mesh(OV_G, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = OV.n; OV.m.push(m); ovScene.add(m); }
  m.visible = true; m.material.map = t; m.material.opacity = Math.min(1, alpha);
  m.position.set(x, -y, 0); m.rotation.z = -rot; m.scale.set(t.userData.w * sc, t.userData.h * sc, 1);
}
/* arma los títulos de este cuadro; devuelve si hay algo que mostrar */
function drawOverlay(dt) {
  const { W, H } = OV;
  barsK = damp(barsK, OPT.bars && !ED.open ? 1 : 0, 5, dt || 0.016);
  const T = titles.cur, bOn = barsK > 0.002, bh = H * 0.11 * barsK;
  ovBarras.forEach((m, i) => { m.visible = bOn; m.position.set(W / 2, -(i ? H - bh / 2 : bh / 2), 0); m.scale.set(W, Math.max(bh, 1e-3), 1); });
  OV.n = 0;
  if (T && OPT.titles && !ED.open && !VIDEO) overlayTitle(OV.g, W, H, T);
  for (let i = OV.n; i < OV.m.length; i++) OV.m[i].visible = false;
  return bOn || OV.n > 0;
}
/* de fondo, el centro de la pantalla es de la autopista: los títulos van en el hueco libre (solo, a la derecha del
   todo; en la batalla de dos, entre las dos autopistas). `cabe` parte el texto en dos líneas si así queda más
   grande y lo achica hasta que entre. */
function cabe(g, text, x, y, ancho, size, fill, rot, sc = 1, alpha = 1) {
  g.font = `${size}px Bangers, Impact, sans-serif`;
  const P = text.split(' ');
  let L = [text], m = g.measureText(text).width;
  for (let i = 1; i < P.length; i++) { const d = [P.slice(0, i).join(' '), P.slice(i).join(' ')], k = Math.max(...d.map(q => g.measureText(q).width)); if (m > ancho && k < m) { m = k; L = d; } }
  const s = size * Math.min(1, ancho / m), paso = s * 0.98;
  L.forEach((q, i) => comic(g, q, x, y + (i - (L.length - 1) / 2) * paso, s, fill, rot, sc, alpha));
  return L.length * paso;
}
const zonaTitulo = (W, H) => !fondo() || W / H < 1.4 ? null : SOLO() ? { x: W * 0.845, a: W * 0.26 } : EXTRAS.length ? null : { x: W * 0.5, a: W * 0.165 };
function tituloEnZona(g, W, H, T, Z) {
  const age = clock.t - T.t0, U = H / 1080, entra = k => smooth(clamp((age - k) / 0.45, 0, 1)), golpe = k => { const q = age - k; return q < 0 ? 0 : q < 0.18 ? lerp(2.2, 1, q / 0.18) : 1; };
  const dura = { vs: 5, solo: 5, fin: 9, call: 1.8, ko: 11 }[T.type]; if (!(age <= dura)) { titles.cur = null; return; }
  const sale = T.type === 'fin' ? clamp((9 - age) / 2, 0, 1) : T.type === 'ko' ? 1 : clamp((dura - age) / 0.45, 0, 1), der = SOLO() ? 1 : 0;
  if (T.type === 'vs') {
    cabe(g, T.a.name.toUpperCase(), Z.x - (1 - entra(0)) * W * 0.3, H * 0.2, Z.a, 84 * U, T.a.ui, -0.06, 1, entra(0) * sale);
    if (age > 0.7) comic(g, 'VS', Z.x, H * 0.35, 120 * U, '#ffd23a', -0.1, golpe(0.7), sale);
    cabe(g, T.b.name.toUpperCase(), Z.x + (1 - entra(0.25)) * W * 0.3, H * 0.5, Z.a, 84 * U, T.b.ui, -0.06, 1, entra(0.25) * sale);
  } else if (T.type === 'solo') {
    comic(g, 'EN EL ESCENARIO', Z.x, H * 0.13, 40 * U, '#ffffff', -0.05, 1, clamp(age - 0.6, 0, 1) * sale);
    cabe(g, T.a.name.toUpperCase(), Z.x + (1 - entra(0)) * W * 0.4, H * 0.27, Z.a, 130 * U, T.a.ui, -0.06, 1, sale);
  } else if (T.type === 'call') cabe(g, T.text, Z.x, H * (der ? 0.26 : 0.24), Z.a, 130 * U, T.color, -0.07, golpe(0) + age * 0.04, sale);
  else if (T.type === 'fin') {
    const h = cabe(g, T.text, Z.x, H * 0.25, Z.a, 150 * U, '#ffd23a', -0.07, golpe(0), sale);
    if (age > 1) cabe(g, T.w.name.toUpperCase(), Z.x, H * 0.25 + h / 2 + 90 * U, Z.a, 90 * U, T.w.ui, -0.05, entra(1), sale);
  } else if (T.type === 'ko') {
    if (age < 3.5) cabe(g, '¡K.O.!', Z.x, H * 0.24, Z.a, 200 * U, '#ffd23a', -0.08, golpe(0), clamp((3.5 - age) * 2, 0, 1));
    if (age > 3) { comic(g, '¡GANA', Z.x, H * 0.14, 64 * U, '#ffffff', -0.05, entra(3)); cabe(g, T.w.name.toUpperCase() + '!', Z.x, H * 0.28, Z.a, 120 * U, T.w.ui, -0.05, entra(3)); }
  }
}
function overlayTitle(g, W, H, T) {
  const Z = zonaTitulo(W, H); if (Z) return tituloEnZona(g, W, H, T, Z);
  const age = clock.t - T.t0, U = H / 1080;
  if (T.type === 'vs') {
    if (age > 5) { titles.cur = null; return; }
    const out = age > 4.4 ? smooth((age - 4.4) / 0.6) : 0, inA = smooth(clamp(age / 0.5, 0, 1)), inB = smooth(clamp((age - 0.25) / 0.5, 0, 1));
    const vsS = age < 0.7 ? 0 : 1 + 2.5 * Math.max(0, 1 - (age - 0.7) / 0.18);
    comic(g, T.a.name.toUpperCase(), lerp(-W * 0.3, W * 0.27, inA) - out * W * 0.5, H * 0.48, 120 * U, T.a.ui, -0.06);
    comic(g, T.b.name.toUpperCase(), lerp(W * 1.3, W * 0.73, inB) + out * W * 0.5, H * 0.6, 120 * U, T.b.ui, -0.06);
    if (vsS > 0) comic(g, 'VS', W / 2, H * 0.54, 190 * U, '#ffd23a', -0.1, vsS, 1 - out);
    comic(g, 'BATALLA EN EL PATIO', W / 2, H * 0.2, 54 * U, '#ffffff', 0, 1, clamp(age - 1, 0, 1) * (1 - out));
  } else if (T.type === 'solo') {
    if (age > 5) { titles.cur = null; return; }
    const out = age > 4.4 ? smooth((age - 4.4) / 0.6) : 0, inA = smooth(clamp(age / 0.5, 0, 1));
    comic(g, T.a.name.toUpperCase(), lerp(-W * 0.3, W / 2, inA) - out * W * 0.6, H * 0.5, 130 * U, T.a.ui, -0.06);
    comic(g, 'EN EL ESCENARIO', W / 2, H * 0.22, 54 * U, '#ffffff', 0, 1, clamp(age - 0.6, 0, 1) * (1 - out));
  } else if (T.type === 'fin') {
    if (age > 9) { titles.cur = null; return; }
    const sc = age < 0.2 ? lerp(3, 1, age / 0.2) : 1;
    comic(g, T.text, W / 2, H * 0.36, 170 * U, '#ffd23a', -0.07, sc, age > 7 ? 1 - (age - 7) / 2 : 1);
    if (age > 1) { const k = smooth(clamp((age - 1) / 0.5, 0, 1)); comic(g, T.w.name.toUpperCase(), W / 2, H * 0.52, 110 * U, T.w.ui, -0.05, k, age > 7 ? 1 - (age - 7) / 2 : 1); }
  } else if (T.type === 'call') {
    if (age > 1.8) { titles.cur = null; return; }
    const sc = age < 0.15 ? lerp(2.4, 1, age / 0.15) : 1 + (age - 0.15) * 0.06, a = age > 1.4 ? 1 - (age - 1.4) / 0.4 : 1;
    comic(g, T.text, W / 2, H * 0.27, 130 * U, T.color, -0.07, sc, a);
  } else if (T.type === 'ko') {
    if (age > 11) { titles.cur = null; return; }
    const sc = age < 0.2 ? lerp(3, 1, age / 0.2) : 1;
    if (age < 3.5) comic(g, '¡K.O.!', W / 2, H * 0.42, 260 * U, '#ffd23a', -0.08, sc, age > 3 ? 1 - (age - 3) * 2 : 1);
    if (age > 3) { const k = smooth(clamp((age - 3) / 0.5, 0, 1)); comic(g, '¡GANA', W / 2, H * 0.3, 90 * U, '#ffffff', -0.05, k); comic(g, T.w.name.toUpperCase() + '!', W / 2, H * 0.44, 150 * U, T.w.ui, -0.05, k); }
  }
}


let VPW = 0, VPH = 0;

/* =====================================================================
   EDITOR DE PERSONAJES — vista previa en el escenario + panel con catálogo por cuerpo
   ===================================================================== */
const ED = { open: false, L: null, key: null, rk: null, tab: 'cuerpo', view: 'cuerpo', yaw: 0.35, zoom: 1, mt0: 0, tm: 0, snap: true, drag: null, cp: V(), cl: V(), tat: { design: null, spot: null, color: 0x1a1420 } };
const ED_POS = V(0, SY, 1.2);
const ED_TABS = [['cuerpo', 'Cuerpo', '🧍'], ['cara', 'Cara', '🙂'], ['pelo', 'Pelo', '💇'], ['ropa', 'Ropa', '👕'], ['guitarra', 'Guitarra', '🎸'], ['acc', 'Joyas', '💍'], ['tat', 'Tatuajes', '🖋️'], ['cajas', 'Cajas', '📦'], ['vender', 'Vender', '🏪']];
const ED_VIEWS = [['cuerpo', 'Cuerpo'], ['cara', 'Cara'], ['manos', 'Manos'], ['pies', 'Pies']];
/* encuadres: punto que se sigue (en vivo, sobre el hueso), distancia, altura, campo de visión y giro inicial */
const ED_FOCUS = {
  cuerpo: rk => ({ l: rk.root.position.clone().add(V(0, 0.92, 0)), d: 3.9, h: 0.25, fov: 36, yaw: 0.35 }),
  cara: rk => ({ l: rk.face.localToWorld(V(0, -0.025, 0.05)), d: 0.85, h: 0.02, fov: 30, yaw: 0.25 }),
  ojos: rk => ({ l: rk.face.localToWorld(V(0, 0.012, 0.09)), d: 0.5, h: 0.0, fov: 28, yaw: 0.15 }),
  pelo: rk => ({ l: rk.face.localToWorld(V(0, -0.07, -0.01)), d: 1.4, h: 0.12, fov: 32, yaw: 0.6 }),
  torso: rk => ({ l: rk.torso.localToWorld(V(0, 0.36, 0.05)), d: 1.7, h: 0.08, fov: 32, yaw: 0.3 }),
  piernas: rk => ({ l: rk.root.position.clone().add(V(0, 0.55, 0.03)), d: 2.3, h: 0.1, fov: 34, yaw: 0.35 }),
  pies: rk => ({ l: rk.root.position.clone().add(V(0, 0.07, 0.06)), d: 1.5, h: 0.32, fov: 34, yaw: 0.5 }),
  manos: rk => ({ l: rk.handB[0].getWorldPosition(V()).add(rk.handB[1].getWorldPosition(V())).multiplyScalar(0.5), d: 1.0, h: 0.1, fov: 32, yaw: 0.2 }),
  guitarra: rk => ({ l: rk.gtr.g.localToWorld(V(0.2, 0, 0)), d: 1.6, h: 0.1, fov: 34, yaw: 0.15 }),
  caja: () => boxFocus(),
  cuello: rk => ({ l: rk.neck.localToWorld(V(0, 0.01, 0.03)), d: 0.7, h: 0.03, fov: 30, yaw: 0.25 }),
  oreja: rk => { const lg = ['long', 'longF'].includes(rk.cfg.hair?.style); return { l: rk.face.localToWorld(V(lg ? -0.07 : -0.1, -0.045, lg ? 0.03 : 0)), d: lg ? 0.8 : 0.65, h: 0.0, fov: 30, yaw: lg ? -0.55 : -1.25 }; },   // con melena se mira más de frente (el pelo tapa el costado)
  muneca: rk => ({ l: rk.fa[1].localToWorld(V(0, -0.275, 0)), d: 0.95, h: 0.12, fov: 30, yaw: 0.25 }),
};
const TAB_FOCUS = { cuerpo: 'cuerpo', cara: 'cara', pelo: 'pelo', ropa: 'cuerpo', guitarra: 'guitarra', acc: 'cuello', cajas: 'cuerpo', vender: 'cuerpo' };
/* qué parte enfocar según el control que se toca */
const pathFocus = p => p === 'face.faceShape' || p.startsWith('face.mk') || p === 'face.lipColor' || p.startsWith('beard') ? 'cara' : p.startsWith('face.') ? 'ojos'
  : p.startsWith('hair') ? 'pelo' : p.startsWith('top') ? 'torso' : p.startsWith('bottom') || p === 'belt' || p.startsWith('legwear') ? 'piernas' : p.startsWith('shoes') ? 'pies'
  : p.startsWith('gloves') ? 'manos' : p.startsWith('guitar') ? 'guitarra' : p.startsWith('necklace') ? 'cuello' : p.startsWith('earrings') ? 'oreja' : p.startsWith('bracelets') ? 'muneca' : 'cuerpo';
function edFocus(key, yaw) { if (ED.view === key && yaw === undefined) return; ED.view = key; ED.zoom = 1; ED.yaw = yaw ?? focusYaw(key); }
const focusYaw = key => ED.rk ? (ED_FOCUS[key] || ED_FOCUS.cuerpo)(ED.rk).yaw : 0.35;
/* al elegir zona de tatuaje la cámara gira hacia ella: [vista, giro] */
const TAT_VIEW = { brazoI: ['cuerpo', 1.25], antebrazoI: ['cuerpo', 1.25], manoI: ['manos', 1.3], musloI: ['cuerpo', 1.1], brazoD: ['cuerpo', -1.25], antebrazoD: ['cuerpo', -1.25], manoD: ['manos', -0.9], musloD: ['cuerpo', -1.1], espalda: ['cuerpo', Math.PI], cuello: ['cara', 1.1], mejilla: ['cara', -0.35], pecho: ['cuerpo', 0.2], clavicula: ['cuerpo', 0.3] };
function edViewOffset(W, H) {
  if (!ED.open) { camera.clearViewOffset(); return; }
  if (W > 700) camera.setViewOffset(W, H, Math.round(Math.min(400, W) / 2), 0, W, H);
  else camera.setViewOffset(W, H, 0, Math.round(H * 0.26), W, H);
}
function edRebuild() {
  const old = ED.rk;
  const cfg = JSON.parse(JSON.stringify(ED.L));
  if (ED.tab === 'tat' && ED.tat.spot === 'mejilla' && cfg.tattoos.length < 5 && !cfg.tattoos.some(t => t.spot === 'mejilla')) cfg.tattoos.push({ design: ED.tat.design, spot: 'mejilla', color: ED.tat.color });   // vista previa bajo el ojo
  try { ED.rk = new Rocker(cfg, 'guitar'); } catch (err) { console.error(err); return; }
  scene.add(ED.rk.root); ED.rk.place(ED_POS.x, ED_POS.y, ED_POS.z, 0); ED.rk.st.I = 0.55; ED.rk.st.quieto = true;
  if (old) old.dispose();
  ED.prev = null; edTatPreview();
}
function edChanged(render = true) { clearTimeout(ED.tm); ED.tm = setTimeout(edRebuild, 80); if (render) edRender(); }
function edSet(p, v) {
  setP(ED.L, p, v); if (p === 'guitar.body') delete ED.L.guitar.head;
  const f = ED_FIELDS.find(x => x[0] === p);
  if (f && ED_CAT[ED.L.body][f[1]].find(o => o[0] === v)?.[2]) { legDefaults(ED.L, p); edToast('★ ¡Legendario!'); }
  const k = catDeRuta(p);
  if (k && INV_CATS[k].cols.length) { const vs = invVariants(ED.L.body, k, v); if (vs.length) Object.assign(ED.L[k], vs.at(-1).c); }   // se pone con los colores de tu última variante
  edChanged();
}
let toastT = 0;
function edToast(msg) { const t = $('#edToast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1800); }
/* cambiar de cuerpo: todo lo propio de un cuerpo vuelve al catálogo del otro; se conservan colores, piel y nombre */
function edSwitchBody(g) {
  const o = ED.L, L = defaultLook(g), C = ED_CAT[g];
  if (o.name !== defaultLook(o.body).name) L.name = o.name;
  Object.assign(L, { skin: o.skin, ui: o.ui, belt: o.belt });
  Object.assign(L.face, { eyes: o.face.eyes, eyes2: o.face.eyes2, brow: o.face.brow });
  Object.assign(L.hair, { color: o.hair.color, color2: o.hair.color2 });
  L.top.color = o.top.color; L.bottom.color = o.bottom.color; L.shoes.color = o.shoes.color; L.guitar.body = o.guitar.body;
  if (L.beard) L.beard.color = shade(o.hair.color, 0.85);
  const has = (list, v) => list.some(d => d[0] === v);
  L.tattoos = o.tattoos.map(t => ({ ...t, design: has(C.tatDesign, t.design) ? t.design : C.tatDesign[0][0], spot: has(C.tatSpot, t.spot) ? t.spot : C.tatSpot[0][0] }));
  ED.L = L; edChanged();
}
function edRender() {
  const L = ED.L, g = L.body, C = ED_CAT[g], f = g === 'f';
  $('#edTabs').innerHTML = ED_TABS.map(([k, n, ic]) => `<button class="${ED.tab === k ? 'on' : ''}${k === 'vender' ? ' vende' : ''}" data-tab="${k}"><i aria-hidden="true">${ic}</i>${n}</button>`).join('');
  $('#edCoins b').textContent = Math.max(0, INV.coins).toLocaleString('es');
  $('#edViews').innerHTML = ED_VIEWS.map(([k, n]) => `<button class="${ED.view === k ? 'on' : ''}" data-view="${k}">${n}</button>`).join('') + '<button data-rot="-1" aria-label="Girar a la izquierda">⟲</button><button data-rot="1" aria-label="Girar a la derecha">⟳</button>';
  if (document.activeElement !== $('#edName')) $('#edName').value = L.name;
  const locked = (path, v, attr) => { const k = attr === 'tp' ? (path === 'design' ? 'tatDesign' : null) : catDeRuta(path); return !!k && !invHas(g, k, v); };
  /* las listas de piezas van en baldosas (con candado si no la tienes, ★ si es legendaria y ×N variantes tuyas); las cortas, en fichas */
  const nVar = (path, v, attr) => { const k = attr === 'p' && catDeRuta(path); return k && INV_CATS[k].cols.length ? invVariants(g, k, v).length : 0; };
  const chips = (label, path, list, attr = 'p', cur = getP(L, path)) => {
    if (list.length <= 2 || attr === 'tp' && path === 'spot') return `<div class="eg"><b>${label}</b><div class="chips">${list.map(([v, n, lg]) => `<button class="chip${lg ? ' leg' : ''}${cur === v ? ' on' : ''}${cur !== v && locked(path, v, attr) ? ' lock' : ''}" data-${attr}="${path}" data-v="${v}">${n}</button>`).join('')}</div></div>`;
    const k = attr === 'tp' ? (path === 'design' ? 'tatDesign' : null) : catDeRuta(path), todos = list.filter(o => !esNada(o[0]));
    const cuenta = k ? `<small>${todos.filter(o => invHas(g, k, o[0])).length}/${todos.length} tuyas</small>` : '';
    // con foto de la pieza (la última variante tuya o, si no la tienes, sus colores de muestra)
    const foto = v => { if (!k || esNada(v)) return ''; const vs = invVariants(g, k, v); return miniImg(vs.length ? vs.at(-1) : muestra(g, k, v)); };
    return `<div class="eg"><b>${label}${cuenta}</b><div class="tiles">${list.map(([v, n, lg]) => { const nv = nVar(path, v, attr); return `<button class="tile${lg ? ' leg' : ''}${cur === v ? ' on' : ''}${cur !== v && locked(path, v, attr) ? ' lock' : ''}${k && !esNada(v) ? ' foto' : ''}" data-${attr}="${path}" data-v="${v}">${foto(v)}${nv > 1 ? `<span class="nv">×${nv}</span>` : ''}${lg ? '<span class="st">★ LEGENDARIO</span>' : ''}<span>${n}</span></button>`; }).join('')}</div></div>`;
  };
  /* colores de una pieza del inventario: cada variante ganada en las cajas (las tuyas se pueden vender en el mercado) */
  const vars = k => {
    const t = getP(L, rutaInv(k)); if (!t || esNada(t)) return '';
    const vs = invTodas(g, k, t), cur = invId(invVarL(L, k));
    let h = `<div class="eg"><b>Tus variantes (${vs.length})</b>` + (vs.length ? `<div class="sws">${vs.map((v, i) => `<button class="sw${invId(v) === cur && !v.venta ? ' on' : ''}${v.venta ? ' venta' : ''}" style="background:${invBg(v.c)}" data-var="${k}" data-i="${i}" aria-label="Variante ${i + 1}${v.venta ? ' (a la venta)' : ''}" title="${v.venta ? 'A la venta en el mercado' : v.copia ? 'De una caja' : 'Inicial'}"></button>`).join('')}</div>` : note('Esta pieza no está en tu inventario: sale en las cajas.')) + '</div>';
    const mia = vs.find(v => invId(v) === cur && v.copia && !v.venta);
    if (mia) h += `<div class="sell"><span>🏪 <b>¿La vendes?</b> Ponle precio y queda en el Mercado de Juegos</span><input type="number" min="1" max="100000" step="1" value="${mia.leg ? 1500 : 400}" aria-label="Precio" data-precio="${esc(mia.copia)}"><button class="gold" data-vende="${esc(mia.copia)}">🏪 Vender</button></div>`;
    else if (vs.some(v => invId(v) === cur && !v.copia)) h += note('Esta variante es inicial: la tiene todo el mundo y no se vende.');
    if (vs.some(v => v.venta)) h += note('🏪 = a la venta en el mercado: no se puede usar hasta que la retires (en el Mercado de Juegos). <button class="chip" data-mercado="1">Ir al mercado</button>');
    return h;
  };
  const colors = (label, path, pal, attr = 'p', cur = getP(L, path)) => `<div class="eg"><b>${label}</b><div class="sws">${pal.map(c => `<button class="sw${cur === c ? ' on' : ''}" style="background:${cssC(c)}" data-${attr}="${path}" data-c="${c}" title="${cssC(c)}"></button>`).join('')}<label class="sw pick" title="Otro color"><input type="color" data-${attr}="${path}" value="${cssC(cur ?? 0)}"></label></div></div>`;
  const note = t => `<div class="ehint">${t}</div>`;
  let h = '';
  if (ED.tab === 'vender') {
    const mias = INV.own.filter(v => v.copia).sort((a, b) => !!a.venta - !!b.venta || b.leg - a.leg);
    h = `<div class="como"><b>🏪 Vender una pieza</b><ol><li>Elige la pieza y ponle un precio en monedas.</li><li>Toca <b>Vender</b>: queda publicada en el <b>Mercado</b> de Juegos (filtro «Batalla de Rock»).</li><li>Cuando alguien la compra, las monedas son tuyas. Mientras esté a la venta no la puedes usar; si cambias de idea, la retiras en el Mercado.</li></ol></div>`;
    h += mias.length ? mias.map(v => {
      const C2 = INV_CATS[v.k], nom = invItem(v.b, v.k, v.t)?.[1] ?? v.t;
      const act = v.venta ? `<em>✓ En el mercado</em><button class="chip" data-mercado="1">Ver</button>`
        : `<input type="number" min="1" max="100000" step="1" value="${v.leg ? 1500 : 400}" aria-label="Precio de ${esc(nom)}" data-precio="${esc(v.copia)}"><button class="gold" data-vende="${esc(v.copia)}">Vender</button>`;
      return `<div class="vrow${v.leg ? ' leg' : ''}"><span class="vfoto" style="background:${invBg(v.c)}">${C2.ic}${miniImg(v)}</span><div class="vtx"><b>${v.leg ? '★ ' : ''}${esc(nom)}</b><small>${C2.n} · ${v.b === 'f' ? 'rockera' : 'rockero'}</small></div><div class="vact">${act}</div></div>`;
    }).join('') : note('Aún no tienes piezas para vender: lo inicial es de todos y no se vende. Abre <b>📦 Cajas</b> y lo que te salga lo puedes vender aquí.') + '<button class="add" data-tab2="cajas">📦 Ir a las cajas</button>';
    h += '<button class="add gold" data-mercado="1">🏪 Abrir el Mercado</button>';
  } else if (ED.tab === 'cuerpo') {
    h = chips('Cuerpo', 'body', [['m', '♂ Hombre'], ['f', '♀ Mujer']]) + note('Cada cuerpo tiene su propio catálogo: al cambiarlo, la ropa, el peinado y los accesorios pasan a los de ese cuerpo.')
      + colors('Piel', 'skin', PAL.skin) + colors('Color del nombre', 'ui', PAL.ui)
      + `<div class="eg"><b>Partir desde</b><div class="chips">${['violeta', 'rex', 'kid'].map(k => `<button class="chip" data-base="${k}">${ROCKERS[k].name}</button>`).join('')}<button class="chip" data-blank="1">✚ En blanco</button></div></div>`
      + note('Tu rockero toca de fondo en PRO HERO (actívalo en Ajustes) y en las salas se enfrenta al de tu rival.');
  } else if (ED.tab === 'cara') {
    h = chips('Forma de la cara', 'face.faceShape', C.faceShape) + chips('Forma de los ojos', 'face.eyeShape', C.eyeShape) + chips('Tipo de ojo', 'face.eyeStyle', C.eyeStyle) + colors('Color de ojos', 'face.eyes', PAL.eyes);
    if (['degradado', 'estrella', 'anillo', 'hetero', 'eclipse', 'galaxia', 'latido', 'vortice', 'prisma'].includes(L.face.eyeStyle)) h += colors(L.face.eyeStyle === 'hetero' ? 'Color del otro ojo' : 'Segundo color del ojo', 'face.eyes2', PAL.eyes);
    h += chips('Cejas', 'face.browStyle', C.browStyle) + colors('Color de cejas', 'face.brow', PAL.brow) + chips(f ? 'Maquillaje' : 'Pintura', 'face.mkStyle', C.mkStyle);
    if (['natural', 'ahumado', 'gotico', 'glam', 'estrellaMk', 'guerra', 'calaNeon', 'runas', 'cristales', 'aurora', 'grietas', 'mariposaMk'].includes(L.face.mkStyle)) h += colors(['calaNeon', 'runas', 'cristales', 'aurora', 'grietas', 'mariposaMk'].includes(L.face.mkStyle) ? 'Color del brillo' : L.face.mkStyle === 'guerra' ? 'Color de la pintura' : L.face.mkStyle === 'estrellaMk' ? 'Color de la estrella' : 'Color de la sombra', 'face.mkColor', PAL.mk);
    h += f ? colors('Labios', 'face.lipColor', PAL.lips) : chips('Barba', 'beard.type', C.beard) + (L.beard.type !== 'none' ? colors('Color de barba', 'beard.color', PAL.brow.concat(PAL.hair.slice(4, 10))) : '');
  } else if (ED.tab === 'pelo') {
    h = chips('Peinado', 'hair.style', C.hair) + (L.hair.style !== 'bald' ? colors('Color principal', 'hair.color', PAL.hair) + colors('Reflejos', 'hair.color2', PAL.hair) : note('Rapado: sin mechones, solo la cabeza.'));
    if (['pigtails', 'ponytail', 'odango'].includes(L.hair.style)) h += colors(L.hair.style === 'ponytail' ? 'Color de la liga' : 'Adornos', 'hair.accent', PAL.cloth);
    if (L.hair.style === 'pigtails') h += colors('Cintas', 'hair.ribbon', PAL.cloth);
  } else if (ED.tab === 'ropa') {
    h = chips('Torso', 'top.type', C.top) + vars('top');
    h += chips(f ? 'Faldas y pantalones' : 'Pantalones', 'bottom.type', C.bottom) + vars('bottom');
    h += colors('Cinturón', 'belt', PAL.cloth);
    if (f) h += chips('Medias', 'legwear.type', C.legwear) + vars('legwear');
    h += chips('Botas y zapatos', 'shoes.type', C.shoes) + vars('shoes') + chips('Guantes', 'gloves.type', C.gloves) + vars('gloves');
  } else if (ED.tab === 'guitarra') {
    h = chips('Modelo', 'guitar.type', C.guitar) + vars('guitar');
  } else if (ED.tab === 'acc') {
    for (const [k, lab] of [['necklace', 'Collar'], ['earrings', 'Aros'], ['bracelets', 'Pulseras']]) { h += chips(lab, k + '.type', C[k]) + vars(k); }
    if ((L.top.type === 'jacket' || L.top.type === 'chaquetaNeon') && L.bracelets.type !== 'none') h += note('Los puños de la chaqueta tapan las pulseras.');
    if (['long', 'longF'].includes(L.hair.style) && L.earrings.type !== 'none') h += note('Con el pelo largo los aros quedan casi tapados.');
  } else if (ED.tab === 'tat') {
    const T = ED.tat, nm = (list, v) => (list.find(o => o[0] === v) || [v, v])[1];
    if (!C.tatDesign.some(o => o[0] === T.design)) T.design = C.tatDesign[0][0];
    if (!C.tatSpot.some(o => o[0] === T.spot)) T.spot = C.tatSpot[0][0];
    h = `<div class="eg"><b>Tus tatuajes (${L.tattoos.length}/5)</b>` + (L.tattoos.length ? L.tattoos.map((t, i) => `<div class="tatl"><i style="background:${cssC(t.color)}"></i><span>${nm(C.tatDesign, t.design)} · ${nm(C.tatSpot, t.spot)}</span><button class="chip" data-tatdel="${i}" aria-label="Quitar">✕</button></div>`).join('') : note('Aún no tiene tatuajes. Elige diseño, lugar y color, y agrégalo.')) + '</div>';
    h += chips('Diseño', 'design', C.tatDesign, 'tp', T.design) + chips('Dónde', 'spot', C.tatSpot, 'tp', T.spot) + colors('Color', 'color', PAL.ink, 'tp', T.color);
    h += `<button class="add" data-tatadd="1" ${L.tattoos.length >= 5 ? 'disabled' : ''}>➕ Agregar tatuaje</button>` + note('La ropa tapa los tatuajes que quedan debajo.');
  } else if (ED.tab === 'cajas') {
    h = `<div class="coins"><i class="coin"></i> <b>${Math.max(0, INV.coins).toLocaleString('es')}</b> monedas</div>`
      + `<div class="boxc"><div class="boxi">📦</div><div><b>Caja de ${f ? 'rockera' : 'rockero'}</b><span>Una prenda, guitarra o accesorio de ${f ? 'mujer' : 'hombre'} con colores al azar, o un peinado, pupilas, ${f ? 'maquillaje' : 'pintura, barba'} o diseño de tatuaje.<br>★ Legendario: 1 de cada 10.</span></div></div>`
      + `<button class="add" data-box="1" ${INV.coins < BOX_PRICE || BOX.on || BOX.pidiendo || INV.parada ? 'disabled' : ''}>📦 Abrir caja · ${BOX_PRICE} <i class="coin"></i></button>`
      + (INV.parada ? note('Tu cuenta tiene una compra sin fondos: hasta que ganes lo que falta, no puedes gastar.') : INV.coins < BOX_PRICE ? note(`Te faltan ${(BOX_PRICE - Math.max(0, INV.coins)).toLocaleString('es')} monedas: juega, consigue logros o reclama la recompensa diaria.`) : '');
    h += `<div class="eg"><b>Tu colección (${f ? 'mujer' : 'hombre'})</b>` + Object.keys(INV_CATS).filter(k => C[k]?.length).map(k => {
      const all = C[k].filter(o => !esNada(o[0])), own = all.filter(o => invHas(g, k, o[0])).length, lg = all.filter(o => o[2]), ol = lg.filter(o => invHas(g, k, o[0])).length;
      return `<div class="colr"><span>${INV_CATS[k].ic} ${INV_CATS[k].n}</span><i><u style="width:${own / all.length * 100}%"></u></i><em>${own}/${all.length} · ★${ol}/${lg.length}</em></div>`;
    }).join('') + '</div>';
    // todo lo que puede traer una caja de este cuerpo, con su foto (✓ = ya la tienes)
    const pool = poolDe(Date.now()).filter(p => p.b === g);
    h += `<div class="eg"><b>Lo que puede salir<small>${pool.length} piezas · ★ 1 de cada 10 cajas</small></b>` + Object.keys(INV_CATS).map(k => {
      const de = pool.filter(p => p.k === k); if (!de.length) return '';
      return `<div class="pcat">${INV_CATS[k].ic} ${INV_CATS[k].n}</div><div class="tiles">` + de.map(p => { const nom = invItem(g, k, p.t)?.[1] ?? p.t, mia = invHas(g, k, p.t);
        return `<div class="tile foto${p.leg ? ' leg' : ''}${mia ? ' tuya' : ''}" title="${esc(nom)}${mia ? ' (ya la tienes)' : ''}">${miniImg(muestra(g, k, p.t))}${p.leg ? '<span class="st">★ LEGENDARIO</span>' : ''}<span>${esc(nom)}</span></div>`; }).join('') + '</div>';
    }).join('') + '</div>';
    const last = (INV.last || []).map((v, i) => [v, i]).filter(([v]) => v.b === g);
    if (last.length) h += '<div class="eg"><b>Últimos premios</b><div class="chips">' + last.map(([v, i]) => `<button class="chip${v.leg ? ' leg' : ''}" data-lasti="${i}" title="Equipar">${miniImg(v, 'mchip')}${esc(invItem(v.b, v.k, v.t)?.[1] ?? v.t)}</button>`).join('') + '</div></div>';
    h += note(`Cajas abiertas: ${INV.opened}. Si sale una pieza repetida con los mismos colores, te devuelve monedas (${REEMBOLSO.comun}, o ${REEMBOLSO.leg} si es legendaria). Lo que sacas es tuyo: lo puedes vender en el mercado.`);
  }
  if (['ropa', 'guitarra', 'acc'].includes(ED.tab)) h = `<div class="legend"><span>🔒 sale en las <b>📦 Cajas</b>, con sus colores</span><span><b>★</b> legendario: brilla y se anima</span><span><b style="color:#9dff6f">×2</b> variantes tuyas</span></div>` + h;
  else if (['cara', 'pelo', 'tat'].includes(ED.tab)) h = `<div class="legend"><span>🔒 sale en las <b>📦 Cajas</b> (el color lo eliges tú)</span><span><b>★</b> legendario: brilla y se anima</span></div>` + h;
  $('#edPane').innerHTML = h;
}
function edFocusSpot(spot) { const v = TAT_VIEW[spot]; if (!v) return; ED.focus = spot; if (spot === 'mejilla') edFocus('cara', v[1]); else { ED.view = 'tat'; ED.zoom = 1; ED.yaw = v[1]; } }
/* vista previa del tatuaje elegido: calcomanía que late + aro punteado donde va a quedar */
function edTatPreview() {
  const rk = ED.rk; if (ED.prev) { for (const m of ED.prev) { m.removeFromParent(); m.geometry.dispose(); } ED.prev = null; }
  if (!rk || !ED.open || ED.tab !== 'tat' || ED.L.tattoos.length >= 5 || ED.L.tattoos.some(t => t.spot === ED.tat.spot && t.design === ED.tat.design && t.color === ED.tat.color)) return;
  const S = TAT_SPOT[ED.tat.spot]; if (!S || !TAT_DRAW[ED.tat.design]) return;   // bajo el ojo se pinta en la cara (ver edRebuild)
  const geo = decalGeo(rk.src, S), off = { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 };
  ED.prevMat ??= new THREE.MeshToonMaterial({ ...off, gradientMap: GRAD_SOFT });
  ED.ringMat ??= new THREE.MeshBasicMaterial({ ...off, polygonOffsetFactor: -4, polygonOffsetUnits: -8, toneMapped: false, map: cTex('tatRing', () => canvasTex(256, 256, g => { g.strokeStyle = '#ffd23a'; g.lineWidth = 9; g.setLineDash([20, 13]); g.beginPath(); g.arc(128, 128, 116, 0, 7); g.stroke(); })) });
  ED.prevMat.map = tatTex(ED.tat.design, ED.tat.color); ED.prevMat.needsUpdate = true;
  ED.prev = [rk.skin(geo, ED.prevMat, 0), rk.skin(geo, ED.ringMat, 0)];
}
$('#edTabs').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const was = ED.tab; ED.tab = b.dataset.tab; edRender(); $('#edPane').scrollTop = 0;
  if (ED.tab === 'tat') edFocusSpot(ED.tat.spot); else edFocus(TAB_FOCUS[ED.tab], focusYaw(TAB_FOCUS[ED.tab]));
  if ((was === 'tat') !== (ED.tab === 'tat') && ED.tat.spot === 'mejilla') edChanged(false); else edTatPreview();
};
$('#edViews').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.rot) ED.yaw += +b.dataset.rot * 0.6; else edFocus(b.dataset.view, focusYaw(b.dataset.view)); edRender(); };
$('#edPane').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.classList.contains('lock')) { edToast('🔒 Aún no la tienes: ábrela en las cajas'); return; }
  if (d.var) { const v = invTodas(ED.L.body, d.var, getP(ED.L, rutaInv(d.var)))[+d.i]; if (v?.venta) { edToast('🏪 Está a la venta: retírala en el mercado para usarla'); return; } if (v) { Object.assign(ED.L[d.var], v.c); edFocus(pathFocus(d.var + '.type')); edChanged(); } return; }
  if (d.box) { boxStart(); return; }
  if (d.tab2) { $(`#edTabs [data-tab="${d.tab2}"]`)?.click(); return; }
  if (d.mercado) { CB.mercado?.(); return; }
  if (d.vende) { edSell(d.vende, b); return; }
  if (d.lasti !== undefined) { const v = INV.last[+d.lasti]; if (v) invEquip(v); return; }
  if (d.base) { const k = d.base, n = ED.L.name; ED.L = lookPosible(sanitizeLook(ROCKERS[k]), INV.own.filter(v => v.copia && !v.venta)); ED.L.name = n; edChanged(); return; }
  if (d.blank) { const n = ED.L.name; ED.L = defaultLook(ED.L.body); ED.L.name = n; edChanged(); return; }
  if (d.tatdel !== undefined) { ED.L.tattoos.splice(+d.tatdel, 1); edChanged(); return; }
  if (d.tatadd) { if (!invHas(ED.L.body, 'tatDesign', ED.tat.design)) { edToast('🔒 Ese diseño aún no lo tienes: sale en las cajas'); return; } if (ED.L.tattoos.length < 5) { ED.L.tattoos.push({ design: ED.tat.design, spot: ED.tat.spot, color: ED.tat.color }); edFocusSpot(ED.tat.spot); edChanged(); } return; }
  if (d.tp) { const wasCheek = ED.tat.spot === 'mejilla'; ED.tat[d.tp] = d.tp === 'color' ? +d.c : d.v; if (d.tp === 'design') { const it = ED_CAT[ED.L.body].tatDesign.find(o => o[0] === d.v); if (it?.[2]) { ED.tat.color = it[2].color; edToast('★ ¡Tatuaje legendario!'); } } if (d.tp === 'spot') edFocusSpot(d.v); edRender(); if (wasCheek || ED.tat.spot === 'mejilla') edChanged(false); else edTatPreview(); return; }
  const p = d.p; if (!p) return;
  if (p === 'body') { if (d.v !== ED.L.body) edSwitchBody(d.v); return; }
  edFocus(pathFocus(p));
  edSet(p, d.v !== undefined ? d.v : p === 'ui' ? d.c : +d.c);
};
$('#edPane').onchange = e => {
  const i = e.target; if (i.type !== 'color') return;
  if (!i.dataset.p && !i.dataset.tp) return;
  if (i.dataset.tp) { ED.tat.color = parseInt(i.value.slice(1), 16); edRender(); if (ED.tat.spot === 'mejilla') edChanged(false); else edTatPreview(); return; }
  edSet(i.dataset.p, i.dataset.p === 'ui' ? i.value : parseInt(i.value.slice(1), 16));
};
$('#edName').oninput = e => { ED.L.name = e.target.value; };
$('#edVender').onclick = () => $('#edTabs [data-tab="vender"]')?.click();
$('#edRand').onclick = () => { const n = ED.L.name; ED.L = invClamp(randomLook(ED.L.body, R)); ED.L.name = n; edChanged(); };
function invEquip(v) {
  if (ED.L.body !== v.b || !invHas(v.b, v.k, v.t)) return;
  if (v.k === 'tatDesign') { ED.tat.design = v.t; ED.tab = 'tat'; edFocusSpot(ED.tat.spot); edRender(); edTatPreview(); return; }
  const ruta = rutaInv(v.k), par = getP(ED.L, ruta.split('.').slice(0, -1).join('.')); if (!par) return;
  setP(ED.L, ruta, v.t); Object.assign(par, v.c); if (!INV_CATS[v.k].cols.length) legDefaults(ED.L, ruta);
  edFocus(pathFocus(ruta)); edChanged();
}
/* guardar: la página lo escribe en la base (rockLook/<uid>) y lo vuelve a comprobar contra tu inventario */
async function edSave() {
  if (ED.saving) return;
  ED.L.name = ($('#edName').value || '').trim().slice(0, 24) || (ED.L.body === 'f' ? 'Rockera sin nombre' : 'Rockero sin nombre');
  const look = JSON.parse(JSON.stringify(ED.L));
  ED.saving = true; $('#edSave').disabled = true;
  try { await CB.guarda?.(look); ED.saved = JSON.stringify(look); edToast('¡Guardado!'); }
  catch (err) { edToast(err?.message || 'No se pudo guardar'); }
  finally { ED.saving = false; $('#edSave').disabled = false; }
}
$('#edSave').onclick = edSave;
/* vender la variante elegida: la página publica la oferta (el mercado de Juegos la muestra) */
async function edSell(copia, btn) {
  const inp = [...document.querySelectorAll('#edPane [data-precio]')].find(x => x.dataset.precio === copia), p = Math.round(+(inp?.value || 0));
  if (!(p >= 1 && p <= 100000)) { edToast('El precio va de 1 a 100.000 monedas'); return; }
  if (!confirm(`¿Poner esta pieza a la venta por ${p.toLocaleString('es')} monedas? Mientras esté en el mercado no la puedes usar.`)) return;
  btn.disabled = true;
  try { await CB.vende?.(copia, p); edToast('🏪 ¡A la venta en el mercado!'); }
  catch (err) { edToast(err?.message || 'No se pudo vender'); btn.disabled = false; }
}
function edOpen(look) {
  ED.open = true; ED.key = null;
  ED.L = look ? sanitizeLook(look) : defaultLook('f');
  ED.saved = JSON.stringify(ED.L);
  Object.assign(ED, { tab: 'cuerpo', view: 'cuerpo', yaw: 0.35, zoom: 1, mt0: 0, snap: true, prev: null });
  for (const k in rockers) rockers[k].root.visible = false; if (bajista) bajista.root.visible = false; if (singer) singer.root.visible = false; drummer.root.visible = S.micSet.visible = false;
  // la cámara del editor queda donde empieza el público: alguien justo delante tapaba al rockero
  for (const m of crowd.all) m.visible = false;
  titles.cur = null; confetti.stop();
  $('#editor').classList.remove('off'); $('#edViews').classList.remove('off');
  edRebuild(); edRender(); layout();
}
function edClose() {
  if (ED.open && ED.saved !== JSON.stringify(ED.L) && !confirm('Tienes cambios sin guardar. ¿Salir igual?')) return;
  edShut(); CB.cerrar?.();
}
function edShut() {
  boxClose(true); clearTimeout(ED.tm); ED.open = false; if (ED.rk) { ED.rk.dispose(); ED.rk = null; }
  $('#editor').classList.add('off'); $('#edViews').classList.add('off'); $('#boxUI').className = '';
  elCantante().root.visible = drummer.root.visible = S.micSet.visible = true; for (const m of crowd.all) m.visible = true; layout();
}
$('#edClose').onclick = edClose;
/* cámara del editor: órbita alrededor del personaje (arrastrar para girar, rueda para acercar) */
function edCamera(dt) {
  const rk = ED.rk; if (!rk) return;
  const mk = ED.view === 'tat' && rk.tatMk?.[ED.focus];
  const F = mk ? { l: mk.getWorldPosition(V()), d: 0.9, h: 0.06, fov: 32 } : (ED_FOCUS[ED.view] || ED_FOCUS.cuerpo)(rk);
  // el punto se sigue suavizado (no salta con el cabeceo) y la cámara orbita alrededor de ese mismo punto: siempre queda centrado
  const k = ED.snap ? 1 : 1 - Math.exp(-6 * Math.max(dt, 0.016));
  if (ED.snap) { ED.cl.copy(F.l); ED.cd = F.d * ED.zoom; ED.ch = F.h * ED.zoom; ED.cyaw = ED.yaw; }
  ED.snap = false;
  ED.cl.lerp(F.l, k); ED.cd = lerp(ED.cd, F.d * ED.zoom, k); ED.ch = lerp(ED.ch, F.h * ED.zoom, k); ED.cyaw = lerp(ED.cyaw, ED.yaw, Math.min(1, k * 1.6));
  camera.position.set(ED.cl.x + Math.sin(ED.cyaw) * ED.cd, ED.cl.y + ED.ch, ED.cl.z + Math.cos(ED.cyaw) * ED.cd); camera.lookAt(ED.cl);
  if (BOX.shake > 0.001) camera.position.add(V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).multiplyScalar(BOX.shake * 0.035));   // sacudón al caer / reventar la caja
  const fv = lerp(camera.fov, F.fov, k); if (Math.abs(fv - camera.fov) > 1e-3) { camera.fov = fv; camera.updateProjectionMatrix(); }
  parts.u.uScale.value = (VPH * renderer.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  if (ED.prevMat) ED.prevMat.opacity = 0.6 + 0.3 * Math.sin(clock.t * 5);
}
canvas.addEventListener('pointerdown', e => { if (BOX.on && !BOX.open && BOX.t > 0.95) BOX.skip = BOX.t; if (!ED.open) return; ED.drag = { x: e.clientX, yaw: ED.yaw }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (ED.drag) ED.yaw = ED.drag.yaw - (e.clientX - ED.drag.x) * 0.012; });
canvas.addEventListener('pointerup', () => { ED.drag = null; });
canvas.addEventListener('pointercancel', () => { ED.drag = null; });

/* =====================================================================
   MINIATURAS — cada pieza de las cajas fotografiada de verdad (los emojis no decían nada): un rockero de
   prueba con el cuerpo por defecto y esa pieza puesta, enfocado en ella (o la guitarra sola, o el dibujo del
   tatuaje). Se pintan en una esquina del lienzo, dentro del cuadro y antes de la escena (que las tapa), y se
   copian a un canvas 2D. Las saca un **worker fotógrafo** (rock-trabajador.js en modo fotógrafo, con su propio
   OffscreenCanvas): hechas aquí trababan la página, porque cada una arma un rockero entero (~40 ms) y leer la
   foto obliga a esperar a la tarjeta gráfica. La página solo pone la URL en las <img>. Sin WebGL en un worker
   (Safari < 17) se hacen aquí, de a una cada pocos cuadros. Quedan guardadas en este navegador (localStorage,
   `claveMini`), donde también las lee el salón de Juegos.
   ===================================================================== */
/* cuánto se acerca la cámara a cada categoría (las pupilas, casi encima) */
const MINI_ZOOM = { eyeStyle: 0.62, mkStyle: 0.75, beard: 0.85, earrings: 0.85 };
const MINI = { px: 192, mapa: new Map(), cola: [], escena: null, cam: null, K: null, turno: 0 };
/* la pieza `t` de la categoría `k` con sus colores de muestra: los de fábrica si es legendaria, si no los del
   rockero por defecto */
function muestra(b, k, t) {
  const it = invItem(b, k, t), D = defaultLook(b), c = {};
  for (const f of INV_CATS[k].cols) { const v = it?.[2]?.[f] ?? D[k]?.[f]; if (v != null) c[f] = v; }
  return { b, k, t, c, leg: !!it?.[2] };
}
const miniId = v => invId(v);
/* la URL de la miniatura de `v` (ya hecha) o '' (y queda pedida) */
function miniUrl(v) {
  const id = miniId(v), m = MINI.mapa.get(id);
  if (m) return m.url;
  let url = '';
  try { url = localStorage.getItem(claveMini(v)) || ''; } catch {}
  if (url) { MINI.mapa.set(id, { url, canvas: null }); return url; }
  if (!FOTOGRAFO.vuelo.has(id) && !MINI.cola.some(x => miniId(x) === id)) MINI.cola.push(v);
  miniManda();
  return '';
}
/* el worker fotógrafo: hasta 2 fotos en camino; primero el premio de la caja, después las que están en pantalla */
const FOTOGRAFO = { w: null, listo: false, falla: EN_TRABAJADOR, vuelo: new Map(), ocioso: 0 };
function miniManda() {
  if (FOTOGRAFO.falla || !MINI.cola.length) return;
  if (!FOTOGRAFO.w) return fotografoArranca();
  clearTimeout(FOTOGRAFO.ocioso);
  if (!FOTOGRAFO.listo) return;
  const caja = BOX.on && BOX.res ? miniId(BOX.res.v) : '';
  while (FOTOGRAFO.vuelo.size < 2 && MINI.cola.length) {
    const vistas = new Set([...CAPA.querySelectorAll('img[data-mini]:not([src])')].map(im => im.dataset.mini));
    let i = MINI.cola.findIndex(x => miniId(x) === caja);
    if (i < 0) i = MINI.cola.findIndex(x => vistas.has(miniId(x)));
    const [v] = MINI.cola.splice(Math.max(0, i), 1), id = miniId(v);
    if (MINI.mapa.has(id)) continue;
    FOTOGRAFO.vuelo.set(id, v);
    FOTOGRAFO.w.postMessage({ t: 'foto', id, v });
  }
}
function fotografoArranca() {
  limpiaMinisViejas();
  try {
    if (typeof OffscreenCanvas === 'undefined' || typeof Worker === 'undefined') throw new Error('sin OffscreenCanvas');
    // el paquete del worker lleva la misma versión que este módulo (?v=hero-N del mapa de módulos)
    const w = FOTOGRAFO.w = new Worker(new URL('../../rock-trabajador.js' + new URL(import.meta.url).search, import.meta.url), { type: 'module' });
    w.onmessage = e => {
      const d = e.data || {};
      if (d.t === 'listo') { FOTOGRAFO.listo = true; miniManda(); }
      else if (d.t === 'error') fotografoFalla(d.m);
      else if (d.t === 'foto') miniLlega(d.id, d.blob);
    };
    w.onerror = e => { e.preventDefault?.(); fotografoFalla(e.message || 'error'); };
    w.postMessage({ t: 'fotografo' });
  } catch (err) { fotografoFalla(err?.message || err); }
}
/* sin worker: las pendientes vuelven a la cola y se hacen en la página (`miniProcesa`) */
function fotografoFalla(m) {
  console.warn('[rock] las miniaturas van en la página:', m);
  FOTOGRAFO.falla = true; FOTOGRAFO.w?.terminate(); FOTOGRAFO.w = null;
  MINI.cola.unshift(...FOTOGRAFO.vuelo.values()); FOTOGRAFO.vuelo.clear();
}
function miniLlega(id, blob) {
  if (!FOTOGRAFO.vuelo.delete(id)) return;
  const m = { url: blob ? URL.createObjectURL(blob) : '', canvas: null };
  MINI.mapa.set(id, m);
  miniManda();
  // sin nada más que hacer, el worker se apaga (suelta su WebGL); si hace falta otra vez, se vuelve a armar
  if (!MINI.cola.length && !FOTOGRAFO.vuelo.size) { clearTimeout(FOTOGRAFO.ocioso); FOTOGRAFO.ocioso = setTimeout(() => { if (MINI.cola.length || FOTOGRAFO.vuelo.size) return; FOTOGRAFO.w?.terminate(); Object.assign(FOTOGRAFO, { w: null, listo: false }); }, 20000); }
  if (!blob) return;
  for (const im of CAPA.querySelectorAll('img[data-mini]')) if (im.dataset.mini === id) im.src = m.url;
  if (BOX.on && BOX.res && miniId(BOX.res.v) === id && BOX.parts) createImageBitmap(blob).then(bm => { m.canvas = bm; miniCarta(id); }, () => {});
  // al localStorage como data URL (lo lee el salón, y la próxima vez no se vuelve a sacar)
  const rd = new FileReader();
  rd.onload = () => { try { localStorage.setItem(claveMiniId(id), rd.result); } catch {} };
  rd.readAsDataURL(blob);
}
/* la carta del premio, repintada con su foto */
function miniCarta(id) {
  if (!(BOX.on && BOX.res && miniId(BOX.res.v) === id && BOX.parts)) return;
  const P = BOX.parts; P.card.material.map?.dispose(); P.card.material.map = boxCardTex(BOX.res); P.card.material.needsUpdate = true;
}
const miniImg = (v, cls = 'mini') => { const u = miniUrl(v); return `<img class="${cls}" data-mini="${esc(miniId(v))}" alt=""${u ? ` src="${u}"` : ''}>`; };
function miniEscena() {
  if (MINI.escena) return MINI.escena;
  const s = MINI.escena = new THREE.Scene();
  s.add(new THREE.HemisphereLight(0xfff4ee, 0x3a2a55, 2.1));
  const d = new THREE.DirectionalLight(0xffffff, 2.6); d.position.set(1.5, 3, 4); s.add(d);
  const r = new THREE.DirectionalLight(0x9a7aff, 1.2); r.position.set(-3, 1, -2); s.add(r);
  MINI.cam = new THREE.PerspectiveCamera(30, 1, 0.01, 60); MINI.cam.layers.enable(FINO);
  MINI.K = { mt: 9, beat: 0, bp: 0, notes: SONG.notes, hands: SONG.hands, vocal: false, lookTo: 0 };
  return s;
}
/* fotografía `v`: devuelve un canvas de MINI.px (pintar solo dentro de un cuadro: la escena tapa la esquina) */
function miniHaz(v) {
  const px = MINI.px, out = nuevoLienzo(px, px), g = out.getContext('2d');
  if (v.k === 'tatDesign') {   // el dibujo, sobre piel
    const it = invItem(v.b, 'tatDesign', v.t), col = it?.[2]?.color ?? 0x1a1420;
    const fondo = g.createRadialGradient(px / 2, px / 2, 4, px / 2, px / 2, px * 0.7); fondo.addColorStop(0, '#f6d6bc'); fondo.addColorStop(1, '#c8946e');
    g.fillStyle = fondo; g.fillRect(0, 0, px, px); g.drawImage(tatTex(v.t, col).image, px * 0.08, px * 0.08, px * 0.84, px * 0.84);
    return out;
  }
  const S = miniEscena(), cam = MINI.cam;
  let obj, rk = null;
  if (v.k === 'guitar') {
    obj = new THREE.Group(); const gt = makeGuitar({ type: v.t, ...v.c }); gt.g.rotation.z = 0.78; obj.add(gt.g);   // en diagonal: lo más larga que cabe
    // el encuadre, solo con lo que se ve (`setFromObject` cuenta también el aura escondida del Star Power), y apretado: salía diminuta
    const caja = new THREE.Box3(); obj.updateMatrixWorld(true);
    obj.traverseVisible(o => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); caja.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); });
    const c = caja.getCenter(V()), r = caja.getSize(V()).length() * 0.5;
    cam.fov = 30; cam.position.copy(c).add(V(0.15, 0.1, 1).normalize().multiplyScalar(r / Math.tan(THREE.MathUtils.degToRad(15)) * 0.86)); cam.lookAt(c);
  } else {
    const L = defaultLook(v.b), ruta = rutaInv(v.k), par = getP(L, ruta.split('.').slice(0, -1).join('.'));
    if (!par) return null;
    setP(L, ruta, v.t); Object.assign(par, v.c);
    if (!INV_CATS[v.k].cols.length) legDefaults(L, ruta);
    LIVIANO = false;
    rk = new Rocker(L, 'guitar'); obj = rk.root; rk.place(0, 0, 0, 0); rk.st.quieto = true; rk.st.I = 0.5;
    rk.gtr.g.visible = false;   // la guitarra tapaba la ropa
    S.add(obj);
    for (let i = 0; i < 8; i++) rk.update(i * 0.05, 9, 0.05, MINI.K);
    obj.updateMatrixWorld(true);
    const F = (ED_FOCUS[pathFocus(ruta)] || ED_FOCUS.cuerpo)(rk), d = F.d * (MINI_ZOOM[v.k] ?? 1.05);
    cam.fov = F.fov; cam.position.set(F.l.x + Math.sin(F.yaw) * d, F.l.y + F.h, F.l.z + Math.cos(F.yaw) * d); cam.lookAt(F.l);
  }
  if (!obj.parent) S.add(obj);
  cam.aspect = 1; cam.updateProjectionMatrix();
  // en una esquina del lienzo (abajo a la izquierda en GL), con su fondo
  const pr = renderer.getPixelRatio(), w = px / pr, H = renderer.domElement.height;
  const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
  renderer.setRenderTarget(null);
  renderer.setScissorTest(true); renderer.setScissor(0, 0, w, w); renderer.setViewport(0, 0, w, w);
  renderer.setClearColor(v.leg ? 0x4a2a14 : 0x2a2044, 1); renderer.clear();
  const bo = BORDE.uBoI.value; BORDE.uBoI.value = 0.14; renderer.render(S, cam); BORDE.uBoI.value = bo;   // el borde de color, apenas: aquí importa el color de la pieza
  g.drawImage(renderer.domElement, 0, H - px, px, px, 0, 0, px, px);
  renderer.setScissorTest(false); renderer.setClearColor(cc, ca);
  const sz = renderer.getSize(new THREE.Vector2()); renderer.setViewport(0, 0, sz.x, sz.y);
  S.remove(obj);
  if (rk) rk.dispose();
  else obj.traverse(o => { if (o.geometry && !Object.values(geoCache).includes(o.geometry)) o.geometry.dispose(); });
  return out;
}
/* sin worker fotógrafo: dentro del cuadro, antes de pintar la escena, una miniatura cada 3 cuadros */
function miniProcesa() {
  if (++MINI.turno % 3) return;
  while (MINI.cola.length) {
    const v = MINI.cola.shift(), id = miniId(v);
    if (MINI.mapa.has(id)) continue;
    let c = null;
    try { c = miniHaz(v); } catch (err) { console.warn('[rock] miniatura', id, err); }
    if (!c) { MINI.mapa.set(id, { url: '', canvas: null }); continue; }
    const url = c.toDataURL('image/webp', 0.86);
    MINI.mapa.set(id, { url, canvas: c });
    try { localStorage.setItem(claveMini(v), url); } catch {}
    for (const im of CAPA.querySelectorAll('img[data-mini]')) if (im.dataset.mini === id) im.src = url;
    miniCarta(id);
    break;
  }
}

/* =====================================================================
   CAJA DE PREMIO — cae al escenario, tiembla con luz escapando por las rendijas (dorada si es legendario),
   revientan las solapas, sale un haz de luz y sube girando la carta del premio
   ===================================================================== */
const BOX = { on: false, t: 0, res: null, parts: null, open: false, shown: false, skip: null, shake: 0, closeT: -1, camY: 0, landed: false };
const BOX_POS = ED_POS.clone().add(V(0.85, 0, 0.8)), BW = 0.5, BH = 0.38, BD = 0.5;
const boxFocus = () => ({ l: BOX_POS.clone().add(V(-0.12, 0.45 + BOX.camY, 0)), d: 3.3, h: 0.75 - BOX.camY, fov: 34, yaw: -0.38 });
function boxBuild() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.position.copy(BOX_POS); g.rotation.y = -0.3;
  const card = toon(0xc8925a), tape = toon(0xe8cf96), inner = toon(0x5a3818, { side: THREE.BackSide }), hide = new THREE.MeshBasicMaterial({ visible: false });
  mesh(body, new THREE.BoxGeometry(BW, BH, BD).translate(0, BH / 2, 0), [card, card, hide, card, card, card], { outline: 0.012 });
  mesh(body, new THREE.BoxGeometry(BW - 0.012, BH - 0.006, BD - 0.012).translate(0, BH / 2, 0), [inner, inner, hide, inner, inner, inner], { outline: 0 });   // cartón por dentro
  for (const z of [1, -1]) mesh(body, new THREE.BoxGeometry(0.11, 0.15, 0.004), tape, { pos: [0, BH - 0.075, z * (BD / 2 + 0.002)], outline: 0 });
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.165), new THREE.MeshToonMaterial({ gradientMap: GRAD, transparent: true, map: canvasTex(400, 165, (c, w, h) => {
    c.fillStyle = '#f4e6c8'; c.beginPath(); c.roundRect(5, 5, w - 10, h - 10, 14); c.fill(); c.lineWidth = 6; c.strokeStyle = '#1a1020'; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#d4231a'; c.font = '66px Bangers, Impact, sans-serif'; c.fillText('⚡ROCK BOX⚡', w / 2, h * 0.43);
    c.font = '900 21px Rubik, system-ui, sans-serif'; c.fillStyle = '#1a1020'; c.fillText('FRÁGIL · ESTE LADO ARRIBA ↑', w / 2, h * 0.8);
  }) }));
  lab.position.set(0, 0.125, BD / 2 + 0.003); body.add(lab);
  // solapas con bisagra en el borde superior: [geometría, pivote, eje, sentido de apertura, cinta]
  const flaps = [];
  const fl = (geo, pos, axis, sgn, tp) => {
    const pv = new THREE.Group(); pv.position.set(...pos); body.add(pv); mesh(pv, geo, card, { outline: 0.008 });
    if (tp) mesh(pv, new THREE.BoxGeometry(0.11, 0.004, BD / 2 - 0.004).translate(0, 0.014, tp * BD / 4), tape, { outline: 0 });
    flaps.push({ pv, axis, sgn });
  };
  fl(new THREE.BoxGeometry(BW * 0.46, 0.01, BD * 0.96).translate(-BW * 0.23, 0.005, 0), [BW / 2, BH, 0], 'z', -1);
  fl(new THREE.BoxGeometry(BW * 0.46, 0.01, BD * 0.96).translate(BW * 0.23, 0.005, 0), [-BW / 2, BH, 0], 'z', 1);
  fl(new THREE.BoxGeometry(BW, 0.012, BD / 2).translate(0, 0.006, -BD / 4), [0, BH + 0.01, BD / 2], 'x', 1, -1);
  fl(new THREE.BoxGeometry(BW, 0.012, BD / 2).translate(0, 0.006, BD / 4), [0, BH + 0.01, -BD / 2], 'x', -1, 1);
  // luz que se escapa por las rendijas
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false };
  const leakM = new THREE.MeshBasicMaterial({ ...add, opacity: 0 });
  for (const [w, d, x, z] of [[BW * 0.98, 0.018, 0, 0], [BW, 0.012, 0, BD / 2], [BW, 0.012, 0, -BD / 2], [0.012, BD, BW / 2, 0], [0.012, BD, -BW / 2, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.022, d), leakM); m.position.set(x, BH + 0.012, z); body.add(m); }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ ...add, map: TX.glow, opacity: 0 })); glow.position.set(0, BH + 0.06, 0); body.add(glow);
  // rayos que se cuelan por las rendijas mientras tiembla
  const rayM = new THREE.MeshBasicMaterial({ ...add, side: THREE.DoubleSide, opacity: 0, map: cTex('boxRay', () => canvasTex(16, 128, (c, w, h) => { const gr = c.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); const sg = c.createLinearGradient(0, 0, w, 0); sg.addColorStop(0, 'rgba(0,0,0,1)'); sg.addColorStop(0.5, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = sg; c.fillRect(0, 0, w, h); })) });
  const rays = [];
  for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.05 + (i % 3) * 0.025, 1).translate(0, 0.5, 0), rayM); r.position.set(i < 5 ? (i - 2) * 0.1 : 0, BH + 0.012, i < 5 ? 0 : (i - 7) * 0.12); r.rotation.set(0, i * 1.1, ((i * 7) % 5 - 2) * 0.22); r.userData.ph = i * 1.7; body.add(r); rays.push(r); }
  // haz de luz al abrir
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.2, 2.8, 32, 1, true).translate(0, 1.4, 0), new THREE.ShaderMaterial({
    ...add, side: THREE.DoubleSide,
    uniforms: { uC: { value: new THREE.Color() }, uA: { value: 0 }, uT: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN, vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uC; uniform float uA, uT; varying vec2 vUv; varying vec3 vN, vV;
      void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float st = 0.65 + 0.35 * sin(vUv.x * 50.0 + uT * 4.0) * sin(vUv.x * 23.0 - uT * 2.0);
        float a = f * f * (1.0 - vUv.y) * (1.0 - vUv.y) * st * uA; gl_FragColor = vec4(uC * 1.6, clamp(a, 0.0, 1.0)); }`,
  })); beam.position.y = BH * 0.7; beam.scale.y = 0.001; g.add(beam);
  // carta del premio + halo detrás
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ ...add, map: TX.glow, opacity: 0 })); halo.scale.setScalar(1.5); g.add(halo);
  const cardM = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.58), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false }));
  cardM.renderOrder = 8; cardM.visible = false; g.add(cardM);
  return { g, body, flaps, leakM, glow, rayM, rays, beam, halo, card: cardM, gtr: null };
}
function boxCardTex(res) {
  const v = res.v, leg = v.leg, it = invItem(v.b, v.k, v.t), C = INV_CATS[v.k];
  return canvasTex(360, 500, (g, w, h) => {
    const rect = (x, y, W, H, r) => { g.beginPath(); g.roundRect(x, y, W, H, r); };
    const fr = g.createLinearGradient(0, 0, w, h); (leg ? ['#fff4b0', '#ffb02a', '#ff6a1a', '#ffd23a'] : ['#8ad8ff', '#c07bff', '#4a7aff', '#8ad8ff']).forEach((c, i, a) => fr.addColorStop(i / (a.length - 1), c));
    rect(6, 6, w - 12, h - 12, 34); g.fillStyle = fr; g.fill(); g.lineWidth = 8; g.strokeStyle = '#000'; g.stroke();
    g.save(); rect(26, 26, w - 52, h - 52, 22); g.clip();
    const bg = g.createRadialGradient(w / 2, 200, 10, w / 2, 200, 320); bg.addColorStop(0, leg ? '#8a4a10' : '#2e2e7a'); bg.addColorStop(1, leg ? '#2a0c18' : '#120a26'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.2; g.fillStyle = leg ? '#ffd23a' : '#8ad8ff'; for (let i = 0; i < 16; i++) { const a0 = i / 16 * Math.PI * 2; g.beginPath(); g.moveTo(w / 2, 200); g.arc(w / 2, 200, 420, a0, a0 + Math.PI / 30); g.fill(); }
    g.globalAlpha = 1; g.restore(); rect(26, 26, w - 52, h - 52, 22); g.lineWidth = 5; g.strokeStyle = '#000'; g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const tag = leg ? '★ LEGENDARIO ★' : res.dup ? 'REPETIDO' : '¡NUEVO!';
    g.font = '40px Bangers, Impact, sans-serif'; g.lineWidth = 7; g.strokeStyle = '#000'; g.fillStyle = leg ? '#ffd23a' : '#8ad8ff'; g.strokeText(tag, w / 2, 66); g.fillText(tag, w / 2, 66);
    const foto = MINI.mapa.get(miniId(v))?.canvas;
    if (foto) { g.save(); rect(w / 2 - 92, 108, 184, 184, 22); g.clip(); g.drawImage(foto, w / 2 - 92, 108, 184, 184); g.restore(); rect(w / 2 - 92, 108, 184, 184, 22); g.lineWidth = 5; g.strokeStyle = '#000'; g.stroke(); }
    else { g.font = '128px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'; g.fillText(C.ic, w / 2, 200); }
    const cs = foto ? [] : Object.values(v.c); cs.forEach((c, i) => { g.beginPath(); g.arc(w / 2 + (i - (cs.length - 1) / 2) * 46, 314, 17, 0, 7); g.fillStyle = cssC(c); g.fill(); g.lineWidth = 4; g.strokeStyle = '#000'; g.stroke(); });
    g.font = '900 31px Rubik, system-ui, sans-serif'; const lines = []; let ln = '';
    for (const wd of (it?.[1] ?? v.t).split(' ')) { const tr = ln ? ln + ' ' + wd : wd; if (ln && g.measureText(tr).width > w - 80) { lines.push(ln); ln = wd; } else ln = tr; } lines.push(ln);
    lines.forEach((l, i) => { const y = 378 + i * 36; g.lineWidth = 7; g.strokeStyle = '#000'; g.strokeText(l, w / 2, y); g.fillStyle = '#fff'; g.fillText(l, w / 2, y); });
    g.font = '700 19px Rubik, system-ui, sans-serif'; g.fillStyle = '#c9b8ec'; g.fillText(C.n.toUpperCase(), w / 2, h - 52);
  });
}
/* la caja la compra la página (monedas de verdad) y dice qué trajo: {v, dup, refund} */
async function boxStart() {
  if (BOX.on || BOX.pidiendo || !ED.open) return;
  if (INV.parada || INV.coins < BOX_PRICE) { edToast('No te alcanzan las monedas'); return; }
  BOX.pidiendo = true; $('#editor').classList.add('busy'); edToast('📦 Comprando la caja…');
  let res = null;
  try { res = await CB.abreCaja?.(ED.L.body); }
  catch (err) { edToast(err?.message || 'No se pudo abrir la caja'); }
  finally { BOX.pidiendo = false; $('#editor').classList.remove('busy'); }
  if (!res || !ED.open) { if (ED.open) edRender(); return; }
  const P = BOX.parts ??= boxBuild();
  Object.assign(BOX, { on: true, t: 0, res, open: false, shown: false, skip: null, shake: 0, closeT: -1, camY: 0, landed: false });
  P.g.scale.setScalar(1); P.beam.scale.y = 0.001; P.beam.material.uniforms.uA.value = 0; P.card.visible = false; P.halo.material.opacity = 0;
  P.card.material.map?.dispose(); P.card.material.map = boxCardTex(res); P.card.material.needsUpdate = true;
  // la foto del premio: primera en la cola (o, si estaba guardada, se carga y la carta se repinta)
  { const id = miniId(res.v), m = MINI.mapa.get(id);
    if (!m) { const i = MINI.cola.findIndex(x => miniId(x) === id); if (i > 0) MINI.cola.unshift(...MINI.cola.splice(i, 1)); miniUrl(res.v); }
    else if (!m.canvas && m.url) { const im = new Image(); im.onload = () => { m.canvas = im; if (BOX.on && BOX.res === res) { P.card.material.map?.dispose(); P.card.material.map = boxCardTex(res); P.card.material.needsUpdate = true; } }; im.src = m.url; } }
  if (P.gtr) P.gtr.removeFromParent(); P.gtr = null;
  if (res.v.k === 'guitar') { const w = new THREE.Group(), gt = makeGuitar({ type: res.v.t, ...res.v.c }); gt.g.position.x = -0.42; w.add(gt.g); w.visible = false; P.g.add(w); P.gtr = w; }   // la guitarra sale de verdad de la caja
  scene.add(P.g);
  ED.view = 'caja'; ED.zoom = 1; ED.yaw = -0.4;
  $('#editor').classList.add('busy'); $('#edViews').classList.add('off'); $('#boxUI').className = '';
  edRender(); edToast('📦 Toca la pantalla para abrirla ya');
}
function boxUpdate(dt) {
  const B = BOX; if (!B.on) return;
  const P = B.parts, leg = B.res.v.leg, col = leg ? 0xffc23a : 0x7ad8ff, T_LAND = 0.45, T_SHAKE = 0.95, T_OPEN = B.skip ?? 2.5;
  B.t += dt; const t = B.t, at = (x, y, z) => P.g.localToWorld(V(x, y, z));
  let y = 0, sy = 1, rx = 0, rz = 0, lid = 0, leak = 0;
  if (t < T_LAND) { const k = t / T_LAND; y = 2.6 * (1 - k * k); sy = 1.08; }   // cae
  else if (t < T_SHAKE && !B.open) {   // golpe contra el piso: se aplasta y rebota
    const u = (t - T_LAND) / (T_SHAKE - T_LAND); sy = 1 - 0.26 * Math.exp(-5 * u) * Math.cos(u * 15); y = 0.09 * Math.max(0, Math.sin(u * Math.PI * 1.3)) * (1 - u);
    if (!B.landed) { B.landed = true; B.shake = 0.6; for (let i = 0; i < 6; i++) smoke.puff(at(rr(-0.35, 0.35), 0.05, rr(-0.35, 0.35)), { life: 1.2, rise: 0.25, size: 0.5, op: 0.35, color: 0xb8a890 }); }
  } else if (!B.open) {   // tiembla cada vez más; la luz se escapa por las rendijas
    const s = clamp((t - T_SHAKE) / Math.max(0.01, T_OPEN - T_SHAKE), 0, 1), a = (0.025 + 0.085 * s * s) * (leg ? 1.35 : 1);
    rz = a * Math.sin(t * 41); rx = a * 0.6 * Math.sin(t * 33 + 1); y = Math.max(0, Math.sin(t * 11)) * 0.045 * s * s; sy = 1 + 0.04 * Math.sin(t * 22) * s;
    lid = 0.16 * s * Math.abs(Math.sin(t * 17)); leak = 0.3 + 0.9 * s; B.shake = Math.max(B.shake, 0.08 * s);
    if (R() < s * (leg ? 0.8 : 0.35)) parts.emit(at(rr(-0.2, 0.2), BH + 0.03, rr(-0.2, 0.2)), 1, { color: col, color2: 0xffffff, speed: 0.6, dir: V(0, 1.6, 0), life: 0.7, size: 0.035, grav: -1, drag: 1 });
  }
  if (t >= T_OPEN && !B.open) {   // ¡revienta!
    B.open = true; B.tOpen = t; B.shake = leg ? 1.1 : 0.7; const c = at(0, BH + 0.1, 0);
    parts.emit(c, leg ? 170 : 90, { color: col, color2: 0xffffff, speed: 2.6, dir: V(0, 2.8, 0), life: 1.3, size: 0.05, grav: -3, drag: 1.2 });
    if (leg) { parts.emit(c, 70, { color: 0xff7a2a, color2: 0xffd23a, speed: 1.4, dir: V(0, 4.5, 0), life: 1.6, size: 0.06, grav: -2, drag: 0.8 }); confetti.burst(); }
    for (let i = 0; i < 4; i++) smoke.puff(c.clone().add(V(rr(-0.2, 0.2), 0, rr(-0.2, 0.2))), { life: 1.4, rise: 0.6, size: 0.7, op: 0.3, color: leg ? 0xffd8a0 : 0xc8d8ff });
  }
  if (B.open) {
    const o = t - B.tOpen;
    lid = 2.35 * (1 - Math.exp(-o * 7) * Math.cos(o * 13)); leak = Math.max(0, 1 - o * 2);
    const bk = clamp(o * 2.2, 0, 1); P.beam.scale.y = Math.max(0.001, 1 - Math.pow(1 - bk, 3)); P.beam.material.uniforms.uA.value = (leg ? 1.25 : 0.9) * (1 - 0.35 * clamp(o - 0.6, 0, 1));
    const k = clamp((o - 0.12) / 1.0, 0, 1), e = 1 + 2.70158 * Math.pow(k - 1, 3) + 1.70158 * Math.pow(k - 1, 2);   // sube y se pasa un poquito
    const C = P.card, cy = BH * 0.4 + e * 1.05 + (k >= 1 ? Math.sin(t * 2.2) * 0.025 : 0);
    C.visible = true; C.position.set(0, cy, 0); C.scale.setScalar(Math.max(0.01, 0.25 + 0.75 * e));
    C.quaternion.copy(P.g.quaternion).invert().multiply(camera.quaternion); C.rotateY((1 - k) * Math.PI * 4);   // gira y queda de frente a la cámara
    P.halo.position.set(0, cy, -0.04); P.halo.material.opacity = (leg ? 0.95 : 0.6) * k; P.halo.material.color.set(col); P.halo.scale.setScalar((leg ? 1.9 : 1.4) * (1 + 0.05 * Math.sin(t * 5)));
    if (P.gtr) { const gk = clamp((o - 0.3) / 1.0, 0, 1), ge = 1 - Math.pow(1 - gk, 3); P.gtr.visible = gk > 0; P.gtr.position.set(0.05, BH * 0.5 + ge * 0.62, 0.28); P.gtr.rotation.set(0, t * 1.4, 0.55); P.gtr.scale.setScalar(0.2 + 0.5 * ge); }
    B.camY = 0.3 * e;
    if (R() < 0.35) parts.emit(at(rr(-0.15, 0.15), BH, rr(-0.15, 0.15)), 1, { color: col, color2: 0xffffff, speed: 0.3, dir: V(0, 1.4, 0), life: 1.2, size: 0.03, grav: 0.3, drag: 0.5 });
    if (o > 1.25 && !B.shown) { B.shown = true; boxReveal(); }
  }
  for (const f of P.flaps) f.pv.rotation[f.axis] = f.sgn * lid * (f.axis === 'z' ? 0.9 : 1);
  P.body.position.y = y; P.body.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)); P.body.rotation.set(rx, 0, rz);
  P.leakM.opacity = leak; P.leakM.color.set(col); P.rayM.opacity = leak * 0.85; P.rayM.color.set(col);
  for (const r of P.rays) r.scale.y = Math.max(0.001, leak * (0.35 + 0.3 * Math.abs(Math.sin(t * 9 + r.userData.ph)))); P.glow.material.opacity = leak * 0.9; P.glow.material.color.set(col); P.glow.scale.setScalar(0.5 + 0.6 * leak + 0.05 * Math.sin(t * 30));
  P.beam.material.uniforms.uT.value = t; P.beam.material.uniforms.uC.value.set(col);
  B.shake = Math.max(0, B.shake - dt * 2.5);
  if (B.closeT >= 0) { B.closeT += dt; const c = clamp(B.closeT / 0.35, 0, 1); P.g.scale.setScalar(Math.max(0.001, 1 - c * c)); if (c >= 1) boxEnd(); }
}
function boxReveal() {
  const { v, dup, refund } = BOX.res, it = invItem(v.b, v.k, v.t), C = INV_CATS[v.k], ui = $('#boxUI');
  ui.className = 'on' + (v.leg ? ' leg' : '');
  ui.innerHTML = `${miniImg(v, 'bfoto')}<div class="rar" style="color:${v.leg ? '#ffd23a' : '#8ad8ff'}">${v.leg ? '★ ¡LEGENDARIO! ★' : dup ? 'Repetido' : '¡Nuevo!'}</div><div class="nm">${it?.[1] ?? v.t}</div>`
    + `<div class="sub">${C.ic} ${C.n} · <i class="dot" style="background:${invBg(v.c)}"></i>${dup ? `ya la tenías así: +${refund} <i class="coin"></i>` : 'nueva en tu inventario'}</div>`
    + `<div class="bt"><button class="hot" data-act="equip">Equipar</button>${!dup && BOX.res.c ? '<button data-act="vende">🏪 Vender</button>' : ''}<button data-act="again" ${INV.coins < BOX_PRICE || INV.parada ? 'disabled' : ''}>Abrir otra · ${BOX_PRICE} <i class="coin"></i></button><button data-act="close">Listo</button></div>`;
}
function boxClose(instant) { if (!BOX.on) return; $('#boxUI').className = ''; if (instant) boxEnd(); else if (BOX.closeT < 0) BOX.closeT = 0; }
function boxEnd() {
  const P = BOX.parts; BOX.on = false; BOX.closeT = -1; BOX.shake = 0; P.g.removeFromParent(); P.g.scale.setScalar(1); confetti.stop();
  $('#editor').classList.remove('busy'); $('#edViews').classList.remove('off');
  if (ED.view === 'caja') edFocus('cuerpo', focusYaw('cuerpo'));
  if (ED.open) edRender();
}
$('#boxUI').onclick = e => {
  const b = e.target.closest('button'); if (!b || !BOX.on) return; const a = b.dataset.act;
  if (a === 'equip') { const v = BOX.res.v; boxClose(); invEquip(v); edToast('¡Equipado!'); }
  else if (a === 'vende') { boxClose(); ED.tab = 'vender'; edRender(); $('#edPane').scrollTop = 0; }
  else if (a === 'again') { boxClose(true); boxStart(); }
  else boxClose();
};
canvas.addEventListener('wheel', e => { if (!ED.open) return; e.preventDefault(); ED.zoom = clamp(ED.zoom * Math.exp(e.deltaY * 0.001), 0.45, 1.8); }, { passive: false });


/* =====================================================================
   BUCLE
   ===================================================================== */
let last = performance.now() / 1000, kickPulse = 0, crashPulse = 0, bulbT = 0, msaaCheck = 0, msaaRoto = false;
const _lead = new THREE.Color(), _warm = new THREE.Color(), _cc = new THREE.Color(), _lm = V(), _lm2 = V();
function step(dt) {
  clock.t += dt; const t = clock.t; LEG_T.value = t;
  const ed = ED.open;
  if (ed) { ED.mt0 += dt; if (ED.mt0 > 12) { ED.mt0 -= 12; if (ED.rk) ED.rk.st.riffPtr = 0; } }   // en el editor se repite un tramo de la estrofa
  const mt = ed ? 9 + ED.mt0 : battle.mt();
  const beat = mt / BEAT, bp = ((beat % 1) + 1) % 1;
  if (dt > 0) { const dm = mt - RITMO.prev; if (dm > 0 && dm < 1) RITMO.r += (clamp(dm / dt, 0.3, 4) - RITMO.r) * Math.min(1, dt * 1.5); }
  RITMO.prev = mt; if (ed) RITMO.r = 1;
  if (RITMO.d < 4 && RITMO.r > 1.18 * RITMO.d) RITMO.d *= 2; else if (RITMO.d > 1 && RITMO.r < 0.52 * RITMO.d) RITMO.d /= 2;
  const gb = (beat + 0.045 * RITMO.r / BEAT) / RITMO.d, gbp = ((gb % 1) + 1) % 1;
  let sec = SONG.sections.find(s => mt >= s.t0 && mt < s.t1) || SONG.sections[SONG.sections.length - 1];
  // en vivo, un solo del chart es un solo de la coreografía (planos de héroe, rodillas al suelo), dure lo que dure
  if (VIVO.on && VIVO.solista) { if (VIVO.soloBar0 < 0) VIVO.soloBar0 = Math.floor(mt / BAR); sec = { name: 'solo', bar0: VIVO.soloBar0, t0: VIVO.soloBar0 * BAR, t1: Infinity }; }
  else VIVO.soloBar0 = -1;
  const secI = battle.ko ? 0.9 : SECTION_I[sec.name];
  const bar = Math.floor(mt / BAR);
  if (!ed && bar !== battle.lastBar && dt > 0) {
    battle.lastBar = bar; battle.onBar(bar, sec, mt); director.onBar(bar, sec); ESC.compas(bar, sec.name, VIVO.on && VIVO.solista);
    // los colores cambian como en un show: cada 4 compases, cada 2 con el escenario en llamas, cada uno en leyenda
    if (bar % (FUEGO.nivel >= 4 ? 1 : FUEGO.nivel >= 3 ? 2 : 4) === 0) FUEGO.paleta++;
  }
  oyeMusica(ed); oyeCanto(ed);
  const K = { mt, beat, bp, gb, gbp, notes: SONG.notes, hands: SONG.hands, vocal: !ed && !battle.ko && ['verse', 'pre', 'chorus', 'outro', 'break'].includes(sec.name) && (beat % 8) < 6.5, ko: !ed && battle.ko, lookTo: battle.ko ? (battle.winner === 0 ? -0.5 : 0.5) : 0 };
  if (dt > 0 && !ed) battle.update(dt);
  const D = SONG.drums; if (battle.visPtr > 0 && D[battle.visPtr - 1].t > mt) battle.visPtr = 0;
  // las luces, si hay análisis, laten con la canción de verdad; si no, con la batería de la coreografía
  while (battle.visPtr < D.length && D[battle.visPtr].t <= mt) { const e = D[battle.visPtr++]; if (e.k === 'kick' && !MUS.hay) kickPulse = 1; if (e.k === 'crash' && !MUS.hay) crashPulse = 1; }
  if (MUS.hay) {
    if (MUS.gg > 0.3) kickPulse = Math.max(kickPulse, Math.min(1, MUS.gg * 1.15));
    if (MUS.ga > 0.75 && MUS.f > 0.45) crashPulse = Math.max(crashPulse, (MUS.ga - 0.6) * 1.6);
  }
  if (battle.ko) kickPulse = Math.max(kickPulse, Math.exp(-bp * 6) * 0.8);
  kickPulse = Math.max(0, kickPulse - dt * 7); crashPulse = Math.max(0, crashPulse - dt * 2.2); fxLight = Math.max(0, fxLight - dt * 2.5);
  S.kick.scale.setScalar(1 + kickPulse * 0.02);
  const act = ed ? (ED.rk ? [ED.rk] : []) : SOLO() ? [PL(), drummer, ...(conBajo() ? [bajista] : [])] : [PL(), PR(), elCantante(), drummer, ...EX()];
  for (const r of act) r.st.I = damp(r.st.I, ed ? 0.62 : MUS.hay ? lerp(0.55, 1, MUS.f) : secI, 2, dt);
  if (!ed) fuegoPaso(dt, sec, bar);
  const F = ed ? 0 : FUEGO.f;
  if (dt > 0) for (const r of act) r.update(t, mt, dt, K);
  // los platillos se mecen cuando la baqueta los toca (no antes): un resorte que se apaga solo
  if (dt > 0) {
    for (const k of drummer.pega) { const c = S.cym[ORDEN_PLATOS.indexOf(k)]; if (c) c.userData.v = (c.userData.v || 0) + (k === 'hat' ? 0.7 : k === 'ride' ? 1 : 3.2); }
    for (const c of S.cym) { const u = c.userData, h = Math.min(dt, 1 / 30); u.v = (u.v || 0) + (-150 * (c.rotation.x - u.r0) - 3.2 * (u.v || 0)) * h; c.rotation.x += u.v * h; }
  }
  // pirotecnia en momentos clave
  if (dt > 0 && sec.name === 'chorus' && mt - sec.t0 < dt * 1.5) for (const p of pyros) p.fire(1.1);
  if (ed && sec.name === 'solo' && dt > 0 && R() < 0.5) for (const x of [-6.6, 6.6]) parts.emit(V(x, SY + 0.3, 2.7), 2, { color: 0xffd080, speed: 1.2, dir: V(0, 5.5, 0.3), life: 1.4, size: 0.045, grav: -7, drag: 0.4 });
  let pyroOn = 0; for (const p of pyros) pyroOn = Math.max(pyroOn, p.update(t));
  const tramo = MUS.hay ? 0.55 + 0.45 * MUS.f : secI;
  crowd.update(t, K, clamp(0.4 + tramo * 0.5 + crashPulse * 0.2 + (VIVO.on ? VIVO.hype * 0.3 : 0) + F * 0.35, 0, 1.5), SOLO() ? 0 : battle.mom, VIVO.on ? clamp(VIVO.humor + F * 0.4, -1, 1) : 0.7, F);
  celus.update(t, ed ? 0 : smooth(clamp((F - 0.24) / 0.2, 0, 1)), crowd.cuantos, beat);
  // el Star Power encendido: chispas azules que saltan de la guitarra
  if (VIVO.on && dt > 0) for (const r of enEscena()) if (r.gtr.spAura.visible && R() < 0.7) parts.emit(r.gtr.g.localToWorld(V(rr(-0.2, 0.25), rr(-0.15, 0.15), 0.05)), 1, { color: 0x53e7ff, color2: 0xffffff, speed: 0.8, dir: V(0, 1.2, 0), life: 0.6, size: 0.035, grav: -1 });
  parts.update(dt); bolt.update(dt); cielo.update(dt); smoke.update(dt); confetti.update(dt, t);
  // luces: tintadas hacia quien lleva ventaja; con el escenario encendido (`kc`) los focos dejan de seguir a los
  // rockeros, barren el patio y toman los colores de la paleta (cambia por compases, `FUEGO.paleta`)
  const flash = Math.max(crashPulse, fxLight * 0.8, FUEGO.estrobo * 0.8);
  const vivo = MUS.hay ? 0.5 + 0.65 * MUS.f : 0.85 + 0.15 * secI;   // un tramo suave de la canción, más tenue
  const kc = ed ? 0 : smooth(clamp((F - 0.22) / 0.3, 0, 1));
  _lead.set(battle.mom >= 0 || SOLO() ? ROCKERS[OPT.L].ui : ROCKERS[OPT.Rr].ui); _warm.set(0xffe4ec).lerp(_lead, Math.min(0.55, Math.abs(battle.mom) * 0.6));
  BORDE.uBo1.value.copy(ESC.LED.uC1.value); BORDE.uBo2.value.copy(ESC.LED.uC2.value); BORDE.uBoI.value = ed ? 0.35 : (0.75 + 0.55 * kickPulse + 0.5 * flash) * (0.8 + 0.4 * F);
  HAZE_C.set(0x8a86b0).lerp(ESC.LED.uC1.value, 0.22 + 0.2 * kc);
  HAZE.material.uniforms.uX.value += dt * (1 + F); HAZE.material.uniforms.uOp.value = 1 + 0.5 * F + 0.3 * kickPulse * F;
  S.cans.forEach((c, j) => {
    const tg = ed && ED.rk ? ED.rk.root.position : SOLO() || c.tgt === 'p1' ? PL().root.position : c.tgt === 'p2' ? PR().root.position : elCantante().root.position;
    _lm.set(tg.x + Math.sin(t * 0.7 + c.g.position.x) * 0.4, tg.y + 1.1, tg.z + Math.cos(t * 0.6 + c.g.position.x) * 0.3);
    if (kc > 0) { const sp = t * (0.45 + 0.8 * F) + j * 1.9; _lm2.set(Math.sin(sp) * 8, SY + 0.4 + Math.abs(Math.sin(sp * 0.7 + j)) * 2.2, 7 + Math.cos(sp * 0.8) * 5); _lm.lerp(_lm2, kc * (j % 3 === 1 ? 0.55 : 0.85)); }
    c.g.lookAt(_lm);
    c.beam.material.uniforms.uI.value = c.base * (0.85 * vivo + 0.6 * kickPulse + 0.8 * flash) * (1 + 0.9 * F);
    _cc.copy(_warm).lerp(j % 2 ? ESC.LED.uC2.value : ESC.LED.uC1.value, 0.55 + 0.45 * kc);
    c.beam.material.uniforms.uColor.value.copy(_cc); c.glow.material.color.copy(_cc); c.glow.material.opacity = (0.3 + 0.3 * kickPulse) * (0.8 + 0.2 * vivo); c.lens.color.copy(_cc).multiplyScalar(0.9 + 0.8 * kickPulse).addScalar(0.12);
  });
  lasers.update(t, ed ? 0 : smooth(clamp((F - 0.5) / 0.15, 0, 1)), beat, Math.floor(bar / 4) % 3, (0.6 + 0.5 * (MUS.hay ? MUS.a : 0.6) + 0.6 * kickPulse) * (1 + FUEGO.estrobo), j => colorPaleta(j + 1));
  S.lights.spotL.target.position.copy(ed && ED.rk ? ED.rk.root.position : PL().root.position).add(V(0, 1, 0)); S.lights.spotR.target.position.copy(ed && ED.rk ? ED.rk.root.position : SOLO() ? PL().root.position : PR().root.position).add(V(0, 1, 0));
  const spot = (0.75 + 0.25 * vivo) * (1 + 0.35 * F);
  S.lights.spotL.intensity = (0.8 + 0.8 * kickPulse + 1.4 * flash + Math.max(0, battle.mom) * 0.6) * spot; S.lights.spotR.intensity = (0.8 + 0.8 * kickPulse + 1.4 * flash + Math.max(0, -battle.mom) * 0.6) * spot;
  S.lights.spotL.color.copy(ESC.LED.uC1.value); S.lights.spotR.color.copy(ESC.LED.uC2.value);
  S.lights.key.intensity = (ed ? 2.1 : 1.75 * (0.85 + 0.15 * vivo)) + 0.5 * flash + 2.2 * FUEGO.estrobo;
  if (ed) { S.lights.spotL.intensity = S.lights.spotR.intensity = 0.5; }
  S.lights.fx.intensity = fxLight * 8;
  ESC.paso(dt, { t, beat, kick: kickPulse, flash, F, mus: MUS.hay ? MUS : MUS_FALSA(kickPulse, secI), ed, c1: colorPaleta(0), c2: colorPaleta(1), vivo, estrobo: FUEGO.estrobo, poder: !ed && VIVO.on && enEscena().some(r => r.gtr.spAura.visible) });
  bloom.strength = ed ? 0.3 : 0.42 + 0.3 * flash + 0.1 * kickPulse + pyroOn * 0.15 + 0.2 * F;
  grade.uniforms.uSat.value = 1.06 + 0.1 * F; grade.uniforms.uVig.value = 0.36 - 0.1 * F;
  for (const l of S.lanterns) l.pivot.rotation.set(Math.sin(t * 0.9 + l.ph) * 0.06, 0, Math.sin(t * 0.7 + l.ph) * 0.08 + kickPulse * 0.02 * F);
  for (const cg of S.cones) cg.position.z = cg.userData.z + kickPulse * 0.045 + (MUS.hay ? MUS.g * 0.025 : 0);
  /* guirnaldas: la secuencia corre más rápido con el fuego, laten con los agudos y, encendidas, destellan con el bombo */
  bulbT += dt;
  if (bulbT > 0.22 / (1 + 2 * F)) {
    bulbT = 0; const B = S.bulbs, st = Math.floor(t * 4 * (1 + 2 * F)), luz = (MUS.hay ? 0.55 + 0.6 * MUS.a : 1) * (1 + 0.5 * F) + kickPulse * 0.8 * F;
    for (let i = 0; i < B.n; i++) { const k = B.BC[i % B.BC.length]; const on = (F > 0.55 ? ((i + st) % 4 === 0 ? 1.4 : 0.45) : (i + st) % 7 !== 0 ? 1 : 0.25) * luz; B.mesh.setColorAt(i, _cc.setRGB(k[0] * on, k[1] * on, k[2] * on)); }
    B.mesh.instanceColor.needsUpdate = true;
  }
  if (ed) { boxUpdate(dt); edCamera(dt); } else director.update(t, dt); if (!MUS.hay && kickPulse > 0.95 && secI > 0.9) director.shake = Math.max(director.shake, 0.2);
  grade.uniforms.uTime.value = t;
}
function render(dt) {
  if (!VPW) return;
  ESC.pinta(renderer);
  composer.render();
  if (msaaCheck < 3 && composer.renderTarget1.samples && ++msaaCheck === 3) {
    const gl = renderer.getContext(), px = new Uint8Array(4);
    gl.readPixels(Math.floor(gl.drawingBufferWidth / 2), Math.floor(gl.drawingBufferHeight / 2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    if (px[0] + px[1] + px[2] === 0) { msaaRoto = true; for (const t of [composer.renderTarget1, composer.renderTarget2]) { t.samples = 0; t.dispose(); } composer.render(); }
  }
  if (drawOverlay(dt)) { renderer.autoClear = false; renderer.render(ovScene, ovCam); renderer.autoClear = true; }
}

/* =====================================================================
   LA ESCENA DENTRO DE PRO HERO — un solo lienzo y una sola escena por documento: se monta donde haga falta
   (detrás de la autopista o en la pantalla del editor) y el bucle corre solo mientras está montada y visible.
   ===================================================================== */
function layout() {
  if (!EN_TRABAJADOR && !VIDEO) Object.assign(TAM, { w: canvas.clientWidth || innerWidth, h: canvas.clientHeight || innerHeight, dpr: devicePixelRatio || 1 });
  const W = TAM.w, H = TAM.h;
  // de fondo (con la autopista encima) se pinta a la escala del nivel de calidad: el juego necesita la GPU
  const pr = VIDEO ? 1 : fondo() ? NIVELES[CAL.nivel].escala : Math.min(TAM.dpr, ED.open ? 1.75 : 1.25);
  if (W < 2 || H < 2) return;
  VPW = W; VPH = H;
  renderer.setPixelRatio(pr); renderer.setSize(W, H, false); composer.setPixelRatio(pr); composer.setSize(W, H);
  if (fondo() && !VIDEO && CAL.nivel < 3) grade.uniforms.uPx.value.set(1 / (W * pr), 1 / (H * pr)); else grade.uniforms.uPx.value.set(0, 0);
  camera.aspect = W / H; camera.updateProjectionMatrix(); edViewOffset(W, H);
  OV.W = Math.round(W * pr); OV.H = Math.round(H * pr); ovCam.right = OV.W; ovCam.bottom = -OV.H; ovCam.updateProjectionMatrix();
}
if (!EN_TRABAJADOR) {
  addEventListener('resize', () => { if (montada) layout(); });
  new ResizeObserver(() => { if (montada) layout(); }).observe(canvas);
}

/* =====================================================================
   CALIDAD DEL FONDO — detrás de la autopista la escena compite con el juego por la GPU y el hilo principal.
   Medida (sin GPU): ~940 dibujos y ~775 mil triángulos por cuadro, más la pasada de sombras, el bloom y el
   antialias 4× a resolución completa; a 60 cuadros por segundo eso dejaba PRO HERO injugable. De fondo:
   - se pinta a una fracción de los píxeles CSS (`escala`) y sin antialias (el navegador lo estira: es fondo);
   - con un tope de cuadros por segundo (`fps`): la coreografía va al pulso de la canción, no al cuadro;
   - las sombras se rehacen cada `sombra` cuadros pintados, el bloom se apaga en los niveles bajos y del
     público solo bailan las primeras filas (`publico`).
   Un regulador mira el intervalo real entre cuadros (el del juego entero): si el juego baja de ~48 por
   segundo, baja un nivel; si con el último sigue por debajo de ~36, deja el fondo quieto 3 s (la prueba de
   culpa) y solo si así el juego se recupera avisa (`alDemasiado`) y PRO HERO lo apaga. Arranca en el 1 (el bloom era lo más caro) y, si el juego va holgado un buen rato, sube; con
   alto rendimiento arranca en el 2 y no sube de ahí.
   ===================================================================== */
const NIVELES = [
  { escala: 0.6, fps: 30, bloom: true, sombra: 3, publico: 160 },
  { escala: 0.5, fps: 30, bloom: false, sombra: 4, publico: 120 },
  { escala: 0.42, fps: 24, bloom: false, sombra: 4, publico: 90 },
  { escala: 0.34, fps: 15, bloom: false, sombra: 6, publico: 60 },
];
/* `externo`: el intervalo entre cuadros lo mide el juego y llega con cada pulso (en el worker, su propio
   requestAnimationFrame no dice nada de cómo va el hilo del juego) */
const CAL = { nivel: 0, min: 0, ema: 1 / 60, malo: 0, bueno: 0, acum: 0, cuadros: 0, peor: 0, largos: 0, prueba: 0, inocente: false, alDemasiado: null, externo: false, fallas: [0, 0, 0, 0] };
const fondo = () => VIVO.on && !ED.open;
function ponCalidad() {
  const f = fondo() && !VIDEO, N = NIVELES[CAL.nivel];
  bloom.enabled = !f || N.bloom;
  f && CAL.nivel > 1 ? camera.layers.disable(FINO) : camera.layers.enable(FINO);
  if (bajista) bajista.root.visible = conBajo();
  crowd.ponCuantos(f ? Math.max(40, N.publico - 8 * (VIVO.solo ? 0 : EXTRAS.length)) : crowd.n);   // con más rockeros, menos público
  renderer.shadowMap.autoUpdate = !f;
  renderer.shadowMap.needsUpdate = true;
  const sm = f ? 0 : msaaRoto ? 0 : 4;
  for (const t of [composer.renderTarget1, composer.renderTarget2]) if (t.samples !== sm) { t.samples = sm; t.dispose(); }
  layout();
}
function regula(real) {
  /* un cuadro de más de 250 ms suele ser la pestaña escondida o una pausa del navegador: no cuenta. Pero si el
     juego va tan lento que todos sus cuadros pasan de eso, no contarlos dejaba el fondo arriba para siempre (y
     era el fondo el que lo ahogaba): tres seguidos cuentan como 250 ms */
  if (real > 0.25) { if (++CAL.largos < 3) return; real = 0.25; } else CAL.largos = 0;
  CAL.ema += (real - CAL.ema) * 0.05;
  /* la prueba de culpa: con el fondo quieto 3 s, si el juego se recupera la culpa era nuestra y se apaga; si
     no, el juego va lento por otra cosa (el equipo, la pista) y el fondo sigue al mínimo sin volver a probar */
  if (CAL.prueba) {
    CAL.prueba -= real;
    if (CAL.prueba <= 0) { CAL.prueba = 0; if (CAL.ema < 1 / 45) CAL.alDemasiado?.(); else CAL.inocente = true; }
    return;
  }
  if (CAL.ema > 1 / 48) { CAL.malo += real; CAL.bueno = 0; } else if (CAL.ema < 1 / 57) { CAL.bueno += real; CAL.malo = 0; } else CAL.malo = CAL.bueno = 0;
  if (CAL.malo > 1.5) {
    CAL.malo = 0;
    if (CAL.nivel < NIVELES.length - 1) { CAL.fallas[CAL.nivel]++; CAL.nivel++; ponCalidad(); }
    else if (CAL.ema > 1 / 36 && !CAL.inocente && ++CAL.peor >= 3) { CAL.peor = 0; CAL.prueba = 3; CAL.ema = 1 / 40; }
  }
  /* cada nivel que ya no aguantó se vuelve a probar más tarde (12 s, 36, 108) y a la tercera no se prueba más: subir y
     volver a bajar cada 14 s era un tirón a cada rato en los equipos justos */
  const f = CAL.fallas[CAL.nivel - 1] || 0;
  if (CAL.nivel > CAL.min && f < 3 && CAL.bueno > 12 * 3 ** f) { CAL.bueno = 0; CAL.nivel--; ponCalidad(); }
}

let montada = false, raf = 0, CB = {};
/* en el worker, un temporizador: su requestAnimationFrame no siempre corre (en Chromium sin pantalla nunca
   volvió a llamar) y de fondo la escena tiene su propio tope de cuadros, no hace falta ir con la pantalla */
const pideCuadro = !EN_TRABAJADOR && typeof requestAnimationFrame === 'function' ? requestAnimationFrame : f => setTimeout(f, 16);
const sueltaCuadro = !EN_TRABAJADOR && typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : clearTimeout;
function frame() {
  raf = 0;
  if (!montada) return;
  raf = pideCuadro(frame);
  const now = performance.now() / 1000, real = now - last; last = now;
  if (ESTRENO.n) return;   // se está preparando: un cuadro aquí obligaba a compilar todo de golpe
  if (EN_TRABAJADOR ? TAM.oculto : document.hidden) return;
  if (fondo()) {
    if (!CAL.externo) regula(real);
    if (CAL.prueba) return;   // la prueba de culpa: el fondo se queda quieto
    const N = NIVELES[CAL.nivel], paso = 1 / N.fps;
    CAL.acum += real;
    if (CAL.acum < paso * 0.9) return;
    let dt = Math.min(0.1, CAL.acum); CAL.acum = Math.min(paso, CAL.acum - paso);
    if (CAL.acum < 0) CAL.acum = 0;
    if (!clock.run) dt = 0;
    if (++CAL.cuadros % N.sombra === 0) renderer.shadowMap.needsUpdate = true;
    step(dt); render(dt);
    return;
  }
  let dt = Math.min(0.05, real);
  if (!clock.run) dt = 0;
  if (ED.open && MINI.cola.length && FOTOGRAFO.falla) miniProcesa();   // antes de la escena: ella tapa la esquina donde se fotografían
  step(dt); render(dt);
}
const arranca = () => { last = performance.now() / 1000; if (!raf) raf = pideCuadro(frame); };

/* EL ESTRENO — shaders, texturas y sombras se preparan en la pantalla de carga (o antes, `rock.prepara`) y no en la
   canción. Dos cosas que importan:
   - three arma cada shader según **a dónde se dibuja** (el color de salida es otro en la pantalla que en la textura del
     postproceso). Se compila con el destino de verdad puesto; sin eso se compilaba todo dos veces: una que no se usaba
     nunca y otra de a uno, con el escenario detenido.
   - compilar no basta: lo que está escondido hasta que pasa algo (los rayos, el aura azul, el confeti, los láseres, el
     fuego) se **dibuja** una vez, porque la primera vez que se dibuja también se paga. Un efecto nuevo va en `ocultos`. */
const ESTRENO = { n: 0, vez: 0 };
const lookDe = yo => { if (yo?.look) return sanitizeLook(yo.look); const L = defaultLook('m'); if (yo?.nombre) L.name = String(yo.nombre).slice(0, 24); return L; };
async function compila() {
  renderer.setRenderTarget(composer.renderTarget1);
  let p; try { p = renderer.compileAsync(scene, camera); } finally { renderer.setRenderTarget(null); }
  await Promise.race([p, sleep(15000)]);
}
async function estrena() {
  ESTRENO.n++;
  try {
    await compila();
    if (!VIVO.on || !VPW) return;
    step(1 / 30);
    const ocultos = [bolt.core.m, bolt.glow.m, cielo.core.m, cielo.glow.m, confetti.m, lasers.g, celus.pts, smoke.s[0].sp, ...pyros.map(p => p.spr[0].s), ...enEscena().map(r => r.gtr.spAura)].filter(o => !o.visible), lejos = [];
    for (const o of ocultos) { o.visible = true; o.traverse(m => { if (m.frustumCulled) { m.frustumCulled = false; lejos.push(m); } }); }
    if (!CAL.min) bloom.enabled = true;   // el nivel 0 lo usa: si no, subir de nivel daba un tirón
    renderer.shadowMap.needsUpdate = true; render(1 / 30);
    for (const o of ocultos) o.visible = false; for (const m of lejos) m.frustumCulled = true;
    bloom.enabled = !fondo() || NIVELES[CAL.nivel].bloom;
    await sleep(0);
    renderer.shadowMap.needsUpdate = true; step(1 / 30); render(1 / 30);
  } catch (err) { console.warn('[rock] estreno', err); } finally { ESTRENO.n--; last = performance.now() / 1000; }
}

export const rock = {
  canvas,
  /* pone el lienzo en `host` (en el worker no hay host: el lienzo ya está en la página) */
  monta(host) {
    if (host) host.append(canvas);
    montada = true; layout(); arranca();
  },
  desmonta() {
    if (ED.open) edShut();
    montada = false; if (raf) sueltaCuadro(raf); raf = 0;
    if (!EN_TRABAJADOR) canvas.remove();
    VIVO.on = false; VIDEO = null;
  },
  /* en el worker: el tamaño del lienzo en la página y si la pestaña está escondida */
  tam(w, h, dpr) { Object.assign(TAM, { w: Math.max(2, w | 0), h: Math.max(2, h | 0), dpr: dpr || 1 }); if (montada) layout(); },
  oculto(on) { TAM.oculto = !!on; },
  /* el inventario de verdad, de la página: {coins, parada, own, opened, last} */
  inventario(inv) {
    INV = { coins: inv.coins | 0, parada: !!inv.parada, own: [...iniciales().map(v => ({ ...v })), ...(inv.own || [])], opened: inv.opened | 0, last: inv.last || [] };
    if (ED.open && !BOX.on) edRender();
  },
  /* fotos de piezas fuera del juego (el salón de Juegos, con juegos/hero/rock-visor.html en un iframe escondido):
     [{id, url}], y quedan en localStorage como las del editor */
  miniaturas(lista) {
    if (!montada) { renderer.setPixelRatio(1); renderer.setSize(MINI.px + 16, MINI.px + 16, false); }
    return (Array.isArray(lista) ? lista : []).slice(0, 40).map(v => {
      const id = miniId(v);
      let m = MINI.mapa.get(id);
      if (!m?.url) {
        let c = null;
        try { c = miniHaz(v); } catch (err) { console.warn('[rock] miniatura', id, err); }
        m = { url: c ? c.toDataURL('image/webp', 0.86) : '', canvas: c };
        MINI.mapa.set(id, m);
        if (m.url) try { localStorage.setItem(claveMini(v), m.url); } catch {}
      }
      return { id, url: m.url };
    });
  },
  /* el worker fotógrafo: la miniatura de `v` en webp (un Blob), o null */
  async foto(v) {
    if (!montada) { renderer.setPixelRatio(1); renderer.setSize(MINI.px + 16, MINI.px + 16, false); }
    const c = miniHaz(v);
    return c ? c.convertToBlob({ type: 'image/webp', quality: 0.86 }) : null;
  },
  /* el editor: `look` es tu rockero guardado (o null); `cb` = {guarda(look), abreCaja(b), vende(c, p), mercado(), cerrar()} */
  editor(look, cb) {
    CB = cb || {}; VIVO.on = false; VIVO.alto = false;
    // la escena se prepara como en el paquete (con la batalla de demostración): sin eso el editor salía a oscuras
    if (battle.t0 === undefined) battle.start();
    ponCalidad();
    edOpen(look ? lookPosible(sanitizeLook(look), INV.own.filter(v => v.copia && !v.venta)) : null);
  },
  cierraEditor() { if (ED.open) edShut(); },
  /* por adelantado, mientras se elige la canción: lo mismo que `enVivo` con tu rockero solo, sin mostrarlo. Al elegirla,
     casi todo está hecho. Si `enVivo` llega antes de que termine, manda él (`ESTRENO.vez`). */
  async prepara({ yo, alto = false } = {}) {
    if (VIVO.on || ED.open || montada) return;
    const vez = ESTRENO.vez + 1;
    try { await this.enVivo({ yo, alto }); } finally { if (ESTRENO.vez === vez && !montada) VIVO.on = false; }
  },
  /* una canción: `yo` y (en batalla) `rival` son rockeros {look, nombre}; sin rival, toca solo */
  async enVivo({ yo, rival = null, otros = [], alto = false, alDemasiado = null }) {
    if (ED.open) edShut();
    ESTRENO.vez++;
    OPT.L = setRocker('yo', lookDe(yo));
    VIVO.solo = !rival;
    if (rival) {
      const k = 'u_' + String(rival.uid || 'rival').replace(/[^\w-]/g, '').slice(0, 40);
      let R2 = rival.look ? sanitizeLook(rival.look) : null;
      if (!R2) { const base = ['violeta', 'rex', 'kid'][[...String(rival.uid || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % 3]; R2 = sanitizeLook(ROCKERS[base]); R2.name = String(rival.nombre || R2.name).slice(0, 24); }
      OPT.Rr = setRocker(k, R2);
    }
    // los demás de una sala de 3 a 8, livianos (sin contornos ni sombra)
    const deFabrica = o => { const base = ['violeta', 'rex', 'kid'][[...String(o.uid || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % 3], X = sanitizeLook(ROCKERS[base]); X.name = String(o.nombre || X.name).slice(0, 24); return X; };
    EXTRAS = (rival ? otros || [] : []).slice(0, 6).map((o, i) => {
      const k = 'x_' + (String(o.uid || '').replace(/[^\w-]/g, '').slice(0, 40) || 'p' + i);
      LIVIANOS.add(k);
      return setRocker(k, o.look ? sanitizeLook(o.look) : deFabrica(o));
    });
    Object.assign(VIVO, { on: true, mt: 0, raw: -1, ko: null, fin: null, hype: 0, alto: !!alto, fuegos: null });
    MUS.d = null; MUS.ult = -1; CANTO.d = null; CANTO.ult = -1; fuegoReset();
    OPT.bars = false; OPT.cam = 'auto';
    // con varios rockeros de más se empieza un nivel más abajo (el regulador sube si sobra)
    Object.assign(CAL, { nivel: VIDEO ? 0 : Math.min(NIVELES.length - 1, (alto ? 2 : 1) + (EXTRAS.length >= 2 ? 1 : 0)), min: alto ? 2 : 0, ema: 1 / 60, malo: 0, bueno: 0, acum: 0, peor: 0, prueba: 0, inocente: false, alDemasiado, externo: false });
    if (VIVO.solo && !alto) traeBajista();
    battle.start(); ponCalidad();
    { const n = k => ({ nombre: ROCKERS[k].name, color: ROCKERS[k].ui }); ESC.nombres(rival ? [n(OPT.L), n(OPT.Rr)] : [n(OPT.L), n(OPT.L)]); ESC.logo(7); }
    await estrena();
  },
  /* un video: la escena a `w`×`h`, sin bucle ni regulador; cada cuadro se pide con `cuadro`. Termina con `desmonta` */
  async video({ yo, w, h, abre = 1, sube = 0 }) {
    if (ED.open) edShut();
    if (raf) sueltaCuadro(raf); raf = 0;
    VIDEO = { abre, sube }; Object.assign(TAM, { w, h, dpr: 1 });
    montada = true; layout();
    await this.enVivo({ yo });
  },
  /* avanza `dt` segundos y, si `pinta`, dibuja: el lienzo vale hasta que se vuelve a ceder el hilo */
  cuadro(dt, pinta = true) {
    step(dt); if (pinta) render(dt);
    return canvas;
  },
  /* el nivel de calidad del fondo (0 el mejor), por si alguien quiere mirarlo */
  get nivel() { return CAL.nivel; },
  _nivel(n) { CAL.nivel = Math.max(0, Math.min(NIVELES.length - 1, n)); ponCalidad(); },
  /* cada cuadro de la canción: `beats` (pulsos del chart desde el compás 0), `animo` (-1…1: cómo vas, o
     cómo va la batalla a tu favor) y `hype` (0…1, el combo) */
  pulso({ beats, animo = 0, humor = null, hype = 0, dtJuego = 0, toca = null, solo = false, confs = null, golpes = null, seg = null, fuego = null }) {
    if (!VIVO.on) return;
    // el segundo de la canción que suena (para la música analizada) y cuánto arde cada jugador (0–1)
    if (Number.isFinite(seg)) { MUS.ts = seg; MUS.tsAt = ahoraS(); }
    if (Array.isArray(fuego)) VIVO.fuegos = fuego.slice(0, 8).map(f => clamp(+f || 0, 0, 1));
    // las notas tocadas de verdad desde el pulso anterior: [quién, carril, acorde, duración en centésimas]
    if (Array.isArray(golpes)) for (const [q, l, a, d] of golpes.slice(0, 64)) {
      const r = (q === 0 || !VIVO.solo) && rockerDe(q | 0);
      if (r) { r.st.real = true; (r.st.golpes ||= []).push({ l, a: !!a, d: (+d || 0) / 100 }); }
    }
    VIVO.humor = clamp(humor ?? animo, -1, 1); VIVO.solista = !!solo;
    VIVO.confs = Array.isArray(confs) && EXTRAS.length ? confs.map(c => clamp(+c || 0, -1, 1)) : null;
    if (toca) toca.forEach((v, q) => { const r = (q === 0 || !VIVO.solo) && rockerDe(q); if (r) r.st.descanso = v === false; });
    if (dtJuego > 0) { CAL.externo = true; regula(dtJuego); }
    const raw = Math.max(0, beats) * BEAT, mt = vivoMt(raw);
    if (mt < VIVO.mt - 0.05) battle.rewound(mt - VIVO.mt);
    VIVO.raw = raw; VIVO.mt = mt; VIVO.hype = clamp(hype, 0, 1);
    battle.momT = clamp(animo, -0.85, 0.85);
  },
  /* la canción analizada (`analizaMusica` de ritmo.js): {fps, n, g, m, a, gg, gm, ga, f}, bytes por cuadro */
  musica(d) {
    const ok = d && d.fps > 0 && d.n > 0 && ['g', 'm', 'a', 'gg', 'gm', 'ga', 'f'].every(k => d[k] && d[k].length >= d.n);
    MUS.d = ok ? d : null; MUS.ult = -1;
  },
  /* la boca de quien canta (`armaCanto` de canto.js): {fps, n, ab, re, an, vo, fu}, bytes por cuadro, o null */
  canto(d) {
    const ok = d && d.fps > 0 && d.n > 1 && ['ab', 're', 'an', 'vo', 'fu'].every(k => d[k] && d[k].length >= d.n);
    CANTO.d = ok ? d : null; CANTO.ult = -1;
  },
  /* Star Power de `quien` (0 tú, 1 el rival, 2… los demás de la sala): una frase completa (`carga`) y el poder activado o no */
  carga(quien) { if (VIVO.on) battle.carga(Math.max(0, quien | 0)); },
  poder(quien, on) { if (VIVO.on) battle.poder(Math.max(0, quien | 0), on); },
  /* en batalla: un ataque de `quien` (0 tú, 1 el rival); solo: 'sp' | 'racha' | 'falla' | 'solo' con su texto */
  ataque(quien) { if (VIVO.on && !VIVO.solo) battle.attack(quien ? 1 : 0, pick(Object.keys(ATTACKS))); },
  hype(kind, text, color) { if (VIVO.on && VIVO.solo) battle.hype(kind, text, color); },
  /* fin de la canción: en batalla el ganador (0 tú, 1 el rival, 2… otro de la sala); solo, el título */
  fin(ganador = 0, texto = '') { if (!VIVO.on) return; VIVO.fin = texto || null; VIVO.ko = rockerDe(ganador | 0) ? ganador | 0 : 0; },
};
globalThis.__rock = { rock, Rocker, makeGuitar, miniEscena, CAL, TAM, CANTO, MINI, FOTOGRAFO, get montada() { return montada; }, get raf() { return raf; }, battle, director, ED, BOX, VIVO, MUS, FUEGO, ROCKERS, rockers, scene, camera, renderer, composer, NIVELES, HAND_POSES, banda: () => [elCantante(), drummer], bajista: () => bajista, step, render };
$('#loading')?.remove();
