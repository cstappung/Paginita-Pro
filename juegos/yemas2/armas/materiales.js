// Los materiales de las armas: un solo programa de sombreado para todas. Cada
// triángulo trae el número de su material y aquí están sus propiedades.
import * as THREE from 'three';

export const CAPAS = ['pavon', 'cepillado', 'fundido', 'nogal', 'cuero', 'tela', 'cascara', 'plastico', 'esmalte', 'rayas', 'moleteado', 'grietas'];
const LADO = 256;

// color, metal, aspereza · gasto: color y aspereza de lo que asoma en los cantos,
// cuánto se gasta y si es metal · capa, tamaño de la baldosa en metros, relieve ·
// cambia: cuánto varían el color y la aspereza · pecas: manchas de huevo · luz.
const m = (color, metal, aspereza, capa, o = {}) => ({ color, metal, aspereza, capa, baldosa: .06, relieve: .5, cambiaColor: .25, cambiaAspereza: .35, gasto: 0xb9b6b0, gastoMetal: 1, gastoAspereza: .3, gastado: .5, pecas: 0, luz: 0, fuerza: 0, ...o });
export const PALETA = {
  pavon: m(0x858c98, 1, .34, 'pavon', { gasto: 0xd2d0ca, gastoAspereza: .24, gastado: .62, relieve: .12, baldosa: .03, cambiaColor: .3 }),
  negro: m(0x4a4d53, .8, .48, 'pavon', { gasto: 0xb4b2ac, gastado: .5, relieve: .3, baldosa: .03 }),
  acero: m(0xa9a8a5, 1, .30, 'cepillado', { gasto: 0xe2e0da, gastoAspereza: .2, gastado: .35, relieve: .10, baldosa: .03, cambiaColor: .14 }),
  cromo: m(0xd6d5d2, 1, .11, 'esmalte', { gasto: 0xe8e6e0, gastado: .1, cambiaAspereza: .5, relieve: .5 }),
  laton: m(0xb98a3c, 1, .27, 'cepillado', { gasto: 0xf0cf83, gastoAspereza: .18, gastado: .5, relieve: .08, baldosa: .03, cambiaColor: .2 }),
  vaina: m(0xc9983f, 1, .24, 'esmalte', { gasto: 0xf0cf83, gastado: .2 }),
  cobre: m(0xb8623a, 1, .28, 'cepillado', { gasto: 0xf0b28c, gastoAspereza: .18, gastado: .5, relieve: .08, baldosa: .03, cambiaColor: .3 }),
  bronce: m(0x6e5230, 1, .42, 'fundido', { gasto: 0xd6a95c, gastoAspereza: .22, gastado: .8, relieve: .35, cambiaColor: .5 }),
  hierro: m(0x3c3a38, .75, .62, 'fundido', { gasto: 0x8d8a86, gastado: .45, relieve: .9, baldosa: .05, cambiaColor: .5 }),
  moleteado: m(0x5a5d64, .95, .42, 'moleteado', { gasto: 0xb5b3ae, gastado: .6, relieve: .8, baldosa: .03 }),
  nogal: m(0x5b3119, 0, .43, 'nogal', { gasto: 0x9a663b, gastoMetal: 0, gastoAspereza: .55, gastado: .5, relieve: .55, baldosa: .10, cambiaColor: 1.1, cambiaAspereza: .5 }),
  cascara: m(0xe9d6b8, 0, .47, 'cascara', { gasto: 0xfaf1e0, gastoMetal: 0, gastoAspereza: .5, gastado: .25, relieve: .22, baldosa: .03, cambiaColor: .3, cambiaAspereza: .2 }),
  codorniz: m(0xded2b4, 0, .38, 'cascara', { gasto: 0xf4ecd8, gastoMetal: 0, gastoAspereza: .5, gastado: .2, relieve: .2, baldosa: .03, cambiaColor: .3, pecas: 1 }),
  crema: m(0xeadfc6, 0, .22, 'esmalte', { gasto: 0x55524d, gastado: .72, gastoAspereza: .45, relieve: .8 }),
  mostaza: m(0xc98a12, 0, .28, 'esmalte', { gasto: 0x6a675f, gastado: .8, gastoAspereza: .42, relieve: .8 }),
  rojo: m(0x9c1f16, 0, .25, 'esmalte', { gasto: 0x5c5953, gastado: .75, gastoAspereza: .42, relieve: .8 }),
  menta: m(0x7fb3a2, 0, .25, 'esmalte', { gasto: 0x5a5852, gastado: .75, gastoAspereza: .42, relieve: .8 }),
  petroleo: m(0x1d4a50, 0, .27, 'esmalte', { gasto: 0x7a776f, gastado: .75, gastoAspereza: .42, relieve: .8 }),
  baquelita: m(0x3a1a10, 0, .34, 'plastico', { gasto: 0x6b3a26, gastoMetal: 0, gastoAspereza: .4, gastado: .5, relieve: .35, cambiaColor: .5 }),
  plastico: m(0x232323, 0, .58, 'plastico', { gasto: 0x4a4948, gastoMetal: 0, gastoAspereza: .4, gastado: .5, relieve: .8, baldosa: .035 }),
  goma: m(0x161616, 0, .8, 'plastico', { gasto: 0x34322f, gastoMetal: 0, gastoAspereza: .8, gastado: .4, relieve: 1, baldosa: .04 }),
  cuero: m(0x4a2c1a, 0, .55, 'cuero', { gasto: 0x9a6b43, gastoMetal: 0, gastoAspereza: .6, gastado: .7, relieve: .7, baldosa: .06, cambiaColor: .5 }),
  guante: m(0x6e4c32, 0, .62, 'cuero', { gasto: 0xa8794e, gastoMetal: 0, gastoAspereza: .7, gastado: .3, relieve: .4, baldosa: .034, cambiaColor: .5 }),
  cuero2: m(0x3a2418, 0, .5, 'cuero', { gasto: 0x7a5236, gastoMetal: 0, gastoAspereza: .55, gastado: .6, relieve: .6, baldosa: .05, cambiaColor: .5 }),
  gamuza: m(0x8a6a44, 0, .92, 'cuero', { gasto: 0x5b4026, gastoMetal: 0, gastoAspereza: .8, gastado: .2, relieve: .45, baldosa: .035, cambiaColor: .5 }),
  tela: m(0x4d4a38, 0, .93, 'tela', { gasto: 0x7a7660, gastoMetal: 0, gastoAspereza: .95, gastado: .4, relieve: .9, baldosa: .03, cambiaColor: .6 }),
  carton: m(0x8a8272, 0, .95, 'fundido', { gasto: 0xb0a794, gastoMetal: 0, gastoAspereza: .95, gastado: .5, relieve: .8, baldosa: .045, cambiaColor: .5 }),
  interior: m(0x070707, .3, .8, 'pavon', { gastado: 0 }),
  clara: m(0xf4f1ea, 0, .3, 'cascara', { gastoMetal: 0, gasto: 0xffffff, gastado: 0, relieve: .1, cambiaColor: .06 }),
  huevo: m(0xe2b58c, 0, .46, 'cascara', { gasto: 0xf2d9bd, gastoMetal: 0, gastoAspereza: .5, gastado: .2, relieve: .3, baldosa: .04, cambiaColor: .3 }),
  yema: m(0xffa91c, 0, .35, 'esmalte', { gastado: 0, luz: 0xff9a12, fuerza: .9 }),
  brasa: m(0xff7a10, 0, .4, 'esmalte', { gastado: 0, luz: 0xff6a08, fuerza: 2.6 }),
  sol: m(0xffc64a, 0, .4, 'esmalte', { gastado: 0, luz: 0xffb02a, fuerza: 4.5 }),
  filamento: m(0xffd9a0, 0, .4, 'esmalte', { gastado: 0, luz: 0xffb560, fuerza: 3.2 }),
  // Del balneario: el jabón que brilla y la chispa azul.
  jabon: m(0x8fd8ff, 0, .14, 'esmalte', { gastado: 0, luz: 0x5f9cff, fuerza: .6 }),
  coral: m(0xd9583f, 0, .24, 'esmalte', { gasto: 0x5c5953, gastado: .7, gastoAspereza: .42, relieve: .8 }),
  chispa: m(0xd6ecff, 0, .3, 'esmalte', { gastado: 0, luz: 0x68b4ff, fuerza: 4.2 }),
};

// Mejorada: el horno. Los metales se vuelven cerámica negra con grietas de yema
// fundida; las cachas y maderas, oro rosado y nácar.
const HORNO = { metal: { color: 0x15120f, metal: .35, aspereza: .3, gasto: 0xffb347, gastoAspereza: .2, grieta: 1 }, claro: { color: 0xe8a878, metal: 1, aspereza: .28, gasto: 0xffdfb0, gastoAspereza: .15, grieta: 0 } };
const SIEMPRE = new Set(['yema', 'brasa', 'sol', 'filamento', 'interior', 'vaina', 'clara', 'jabon', 'chispa']);
export function mejora(nombre) {
  const p = PALETA[nombre]; if (SIEMPRE.has(nombre)) return { ...p, fuerza: p.fuerza * 1.6 };
  const claro = ['cascara', 'codorniz', 'laton', 'cobre', 'nogal', 'cromo', 'crema'].includes(nombre); return { ...p, ...(claro ? HORNO.claro : HORNO.metal), gastoMetal: 1 };
}

export const reloj = { value: 0 };                          // segundos, para lo que late
let detalle = null, vacia = null;
export function ponDetalle(imagen, renderer) {
  const c = document.createElement('canvas'); c.width = imagen.width; c.height = imagen.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(imagen, 0, 0);
  const n = CAPAS.length, d = g.getImageData(0, 0, c.width, c.height).data, a = new Uint8Array(LADO * LADO * n * 4);
  for (let k = 0, o = 0; k < n; k++) for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++, o += 4) { const f = ((k * LADO + y) * c.width + x) * 4; a[o] = d[f]; a[o + 1] = d[f + LADO * 4]; a[o + 2] = d[f + LADO * 8]; a[o + 3] = 255; }
  detalle = new THREE.DataArrayTexture(a, LADO, LADO, n); Object.assign(detalle, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, needsUpdate: true });
  detalle.anisotropy = Math.min(4, renderer?.capabilities?.getMaxAnisotropy?.() ?? 1); UDET.value = detalle;
}
function deUno() { if (vacia) return vacia; vacia = new THREE.DataArrayTexture(new Uint8Array(CAPAS.length * 4).map((_, i) => (i % 4 === 3 ? 255 : 128)), 1, 1, CAPAS.length); vacia.needsUpdate = true; return vacia; }
const UDET = { value: null };

const VERT_CAB = `
attribute float materia; flat varying int vMat; varying vec3 vP0; varying vec3 vN0; varying vec2 vUvA; flat varying mat3 vGiro;
`;
const FRAG_CAB = `
#define NMAT 12
flat varying int vMat; varying vec3 vP0; varying vec3 vN0; varying vec2 vUvA; flat varying mat3 vGiro;
uniform vec4 pA[NMAT], pB[NMAT], pC[NMAT], pD[NMAT], pE[NMAT]; uniform float pG[NMAT]; uniform float tiempo, caliente; uniform mediump sampler2DArray detalle;
#ifdef HORNEADA
uniform sampler2D horno;
#endif
vec3 hPeso; vec3 hNormal; float hAo, hGasto, hMetal, hAsp; vec3 hColor, hLuz;
vec4 tres(vec3 p, float capa, out vec3 inc) {
  vec4 x = texture(detalle, vec3(p.zy, capa)), y = texture(detalle, vec3(p.zx, capa)), z = texture(detalle, vec3(p.xy, capa));
  vec2 a = x.xy * 2. - 1., b = y.xy * 2. - 1., c = z.xy * 2. - 1.;
  inc = hPeso.x * vec3(0., a.y, a.x) + hPeso.y * vec3(b.y, 0., b.x) + hPeso.z * vec3(c.x, c.y, 0.);
  return x * hPeso.x + y * hPeso.y + z * hPeso.z;
}
float solo(vec3 p, float capa) { return hPeso.x > .5 ? texture(detalle, vec3(p.zy, capa)).z : hPeso.y > .5 ? texture(detalle, vec3(p.zx, capa)).z : texture(detalle, vec3(p.xy, capa)).z; }
void materia() {
  vec4 A = pA[vMat], B = pB[vMat], C = pC[vMat], D = pD[vMat], E = pE[vMat]; vec3 n = normalize(vN0);
  hPeso = pow(abs(n), vec3(6.)); hPeso /= hPeso.x + hPeso.y + hPeso.z;
  #ifdef HORNEADA
    vec2 u = vec2(vUvA.x * .5, vUvA.y); vec4 h0 = texture2D(horno, u), h1 = texture2D(horno, u + vec2(.5, 0.)); hAo = h0.r; float filo = h1.r;
  #else
    hAo = 1.; float filo = .12;
  #endif
  vec3 inc; vec4 d = tres(vP0 * C.w, C.z, inc); float grande = solo(vP0 * 7.3 + .37, 0.) - .5, ray = solo(vP0 * 12. + .13, 9.);
  float g = filo * 1.25 + (ray - .34) * .9 + grande * .8 + (d.z - .5) * .5;
  hGasto = smoothstep(1.02 - D.w * .75, 1.22 - D.w * .55, g) * step(.001, D.w);
  float sucio = (1. - hAo) * (.55 + grande);
  vec3 col = A.rgb * max(.08, 1. + D.y * 2. * (d.z - .5) + D.y * grande * .7);
  float pecas = E.a > 0. ? smoothstep(.53, .60, 1. - texture(detalle, vec3(vP0.zy * 14. + vP0.x * 3., 6.)).z) + smoothstep(.55, .62, 1. - texture(detalle, vec3(vP0.zy * 31. + .4, 6.)).z) * .8 : 0.;
  col = mix(col, vec3(.10, .055, .03) * (1. + grande), min(1., pecas) * E.a * .85);
  hAsp = C.x + D.z * .5 * (d.z - .5) + D.z * .55 * (ray - .34) + grande * D.z * .5; hMetal = A.a;
  col = mix(col, B.rgb, hGasto); hAsp = mix(hAsp, C.y + (ray - .3) * .3, hGasto); hMetal = mix(hMetal, B.a, hGasto);
  col = mix(col, vec3(.035, .026, .018), clamp(sucio * .75, 0., .8)); hAsp = mix(hAsp, .85, clamp(sucio, 0., .7)); hMetal *= 1. - clamp(sucio * .6, 0., .6);
  hColor = col; hAsp = clamp(hAsp, .07, 1.); hLuz = E.rgb;
  if (pG[vMat] > 0.) {
    vec3 gi; float gd = tres(vP0 * 13., 11., gi).z, hay = smoothstep(.34, .62, solo(vP0 * 2.7 + .2, 0.) + .06 * sin(tiempo * .7 + vP0.z * 9.)), gr = (1. - smoothstep(.015, .11, gd)) * hay, halo = (1. - smoothstep(.0, .6, gd)) * hay; inc += gi * 1.2;
    float lat = .75 + .25 * sin(tiempo * 2.1 + vP0.z * 14.); hLuz += pG[vMat] * lat * (.55 + .8 * hAo) * (gr * mix(vec3(1.6, .26, .02), vec3(3.2, 1.25, .16), gr) + halo * halo * vec3(.16, .022, .001)); hAsp = mix(hAsp, .5, gr);
  }
  hLuz += caliente * vec3(1.8, .32, .03) * smoothstep(.2, 0., abs(vP0.z - uBocaZ)) * hMetal;
  hNormal = normalize(n - (inc - n * dot(inc, n)) * D.x * (1. - .6 * hGasto));
}
`;

// Un material para una malla que usa los materiales `nombres` (en su orden).
export function creaMaterial(nombres, { horno = null, mejorada = false, bocaZ = -.2, piel = false, cambia = null } = {}) {
  const N = 12, V = () => Array.from({ length: N }, () => new THREE.Vector4()), u = { pA: { value: V() }, pB: { value: V() }, pC: { value: V() }, pD: { value: V() }, pE: { value: V() }, pG: { value: new Array(N).fill(0) }, tiempo: reloj, caliente: { value: 0 }, uBocaZ: { value: bocaZ }, detalle: UDET, horno: { value: horno } }, c = new THREE.Color();
  if (!UDET.value) UDET.value = deUno();
  nombres.forEach((n, i) => {
    const p = { ...(mejorada ? mejora(n) : PALETA[n] || PALETA.negro), ...(cambia?.[n] || {}) }; c.set(p.color); u.pA.value[i].set(c.r, c.g, c.b, p.metal); c.set(p.gasto); u.pB.value[i].set(c.r, c.g, c.b, p.gastoMetal);
    u.pC.value[i].set(p.aspereza, p.gastoAspereza, CAPAS.indexOf(p.capa), 1 / p.baldosa); u.pD.value[i].set(p.relieve * 1.6, p.cambiaColor, p.cambiaAspereza, p.gastado); c.set(p.luz); u.pE.value[i].set(c.r * p.fuerza, c.g * p.fuerza, c.b * p.fuerza, p.pecas); u.pG.value[i] = p.grieta || 0;
  });
  const mat = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 1 }); mat.userData.u = u; if (horno) mat.defines.HORNEADA = '';
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERT_CAB}${horno ? 'attribute vec2 uvA;' : ''}`)
      .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>\nvMat = int(materia + .5); vP0 = position; vN0 = normal; vUvA = ${horno ? 'uvA' : 'vec2(0.)'}; vGiro = normalMatrix;\n#ifdef USE_SKINNING\nvGiro = normalMatrix * mat3(bindMatrixInverse * skinMatrix * bindMatrix);\n#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uBocaZ;\n${FRAG_CAB}`)
      .replace('#include <map_fragment>', 'materia(); diffuseColor.rgb = hColor;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = hAsp;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = hMetal;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(vGiro * hNormal) * (gl_FrontFacing ? 1. : -1.);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += hLuz;')
      .replace('#include <aomap_fragment>', `{ float ao = mix(1., hAo, .92); reflectedLight.indirectDiffuse *= ao; reflectedLight.directDiffuse *= mix(1., ao, .55); float nv = saturate(dot(normal, normalize(vViewPosition))); reflectedLight.indirectSpecular *= saturate(pow(nv + ao, exp2(-16. * roughnessFactor - 1.)) - 1. + ao); reflectedLight.directSpecular *= mix(1., ao, .6); }`);
  };
  mat.customProgramCacheKey = () => 'arma2' + (horno ? 'h' : ''); return mat;
}

// Vidrio: casi invisible de frente, espejo de canto. Los reflejos se suman enteros.
let vidrio = null;
export function creaVidrio() {
  if (vidrio) return vidrio;
  vidrio = new THREE.MeshStandardMaterial({ color: 0xfff2dc, metalness: 0, roughness: .06, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  vidrio.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float canto = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); float tapa = .05 + .30 * canto;
      gl_FragColor = vec4((reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * tapa + reflectedLight.directSpecular + reflectedLight.indirectSpecular * (1. + 3. * canto), tapa);`);
  };
  vidrio.customProgramCacheKey = () => 'vidrio2'; vidrio.userData.compartido = true; return vidrio;
}
