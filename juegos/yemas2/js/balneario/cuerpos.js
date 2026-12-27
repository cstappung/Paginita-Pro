// Los cuerpos esculpidos de los enemigos del Balneario (bichos/, hechos con
// colabtex/yemas3d) y el material que los viste: huesos en una textura, así
// toda una clase va en un solo dibujo.
import * as THREE from 'three';
import { conLuz } from '../luz.js';

const RAIZ = new URL('../../bichos/', import.meta.url);
const lee = (b, d, [nv, ni, esc]) => {
  const g = new THREE.BufferGeometry(), at = (n, A, k, norm) => { const a = new A(b, d.i, nv * k); d.i += a.byteLength; g.setAttribute(n, new THREE.BufferAttribute(a, k, norm)); };
  at('position', Int16Array, 4, true); at('normal', Int8Array, 4, true); at('uv', Uint16Array, 2, true); at('aHueso', Uint8Array, 4, false); at('aPeso', Uint8Array, 4, true);
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, d.i, ni), 1)); d.i += Math.ceil(ni / 2) * 4; g.userData.esc = esc; return g;
};
async function imagen(nombre, lado, srgb, renderer) {
  let im = await createImageBitmap(await (await fetch(new URL(nombre, RAIZ))).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  if (im.width > lado) im = await createImageBitmap(im, { resizeWidth: lado, resizeHeight: lado, resizeQuality: 'medium' });
  const t = new THREE.Texture(im); t.flipY = false; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
  if (renderer) { renderer.initTexture(t); im.close(); } return t;
}
/** Trae un cuerpo: dos mallas (cerca y lejos), sus imágenes y sus huesos. */
export async function traeCuerpo(nombre, { lado = 1024, renderer = null } = {}) {
  const [meta, bin, map, nor, orl] = await Promise.all([fetch(new URL(nombre + '.json', RAIZ)).then(r => r.json()), fetch(new URL(nombre + '.bin', RAIZ)).then(r => r.arrayBuffer()), imagen(nombre + '.webp', lado, true, renderer), imagen(nombre + '_n.webp', lado, false, renderer), imagen(nombre + '_o.webp', lado / 2, false, renderer)]);
  const d = { i: 0 }, mallas = meta.partes.map(p => lee(bin, d, p));
  return { nombre, mallas, map, nor, orl, marcas: meta.marcas, huesos: meta.huesos.map(([n, padre, x, y, z]) => ({ n, padre, p: new THREE.Vector3(x, y, z) })), num: Object.fromEntries(meta.huesos.map((h, i) => [h[0], i])) };
}

// Por enemigo: 3 textos por hueso (matriz 3x4) y al final 7 de datos:
// 0 daño, brillo, disolver, hinchado · 1 tinte rgb + azar · 2-5 hoyos (en la postura de molde) · 6 mojado, golpe, corona, -
export const DATOS = 7;
const LEE = `
uniform highp sampler2D uHuesos; uniform float uNH, uEsc; attribute vec4 aHueso, aPeso;
varying vec3 vMolde; varying vec4 vD0, vD1, vD6; varying vec4 vH0, vH1, vH2, vH3;
vec4 lh(float f, float c) { return texelFetch(uHuesos, ivec2(int(c), int(f)), 0); }
mat4 hueso(float f, float h) { vec4 a = lh(f, h*3.), b = lh(f, h*3.+1.), c = lh(f, h*3.+2.); return mat4(a.x,b.x,c.x,0., a.y,b.y,c.y,0., a.z,b.z,c.z,0., a.w,b.w,c.w,1.); }
`;
const FILA = `
  float fila = float(gl_InstanceID) + uFila0; vec3 molde = position.xyz * uEsc; float peso = aPeso.x + aPeso.y + aPeso.z + aPeso.w;
  mat4 MH = (hueso(fila, aHueso.x) * aPeso.x + hueso(fila, aHueso.y) * aPeso.y + hueso(fila, aHueso.z) * aPeso.z + hueso(fila, aHueso.w) * aPeso.w) / peso;
  float d0c = uNH * 3.; vD0 = lh(fila, d0c); vD1 = lh(fila, d0c+1.); vH0 = lh(fila, d0c+2.); vH1 = lh(fila, d0c+3.); vH2 = lh(fila, d0c+4.); vH3 = lh(fila, d0c+5.); vD6 = lh(fila, d0c+6.); vMolde = molde;
`;
export const RUIDO = `
float h31(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float rui(vec3 x) { vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h31(i), h31(i+vec3(1,0,0)), f.x), mix(h31(i+vec3(0,1,0)), h31(i+vec3(1,1,0)), f.x), f.y), mix(mix(h31(i+vec3(0,0,1)), h31(i+vec3(1,0,1)), f.x), mix(h31(i+vec3(0,1,1)), h31(i+vec3(1,1,1)), f.x), f.y), f.z); }
`;
/** Material de un cuerpo. `u` lleva uHuesos (textura), uNH (cuántos huesos) y uYema (color de la yema). */
export function vesteCuerpo(c, u, baja = false) {
  const m = new THREE.MeshStandardMaterial({ map: c.map, normalMap: baja ? null : c.nor, roughness: 1, metalness: 0, envMapIntensity: 1.6 });
  const uni = { ...u, tDatos: { value: c.nor }, tOrl: { value: c.orl } };
  const extra = s => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = 'uniform float uFila0;' + LEE + s.vertexShader.replace('#include <beginnormal_vertex>', `${FILA}\n vec3 objectNormal = normalize(mat3(MH) * normal.xyz);`)
      .replace('#include <begin_vertex>', 'vec3 transformed = (MH * vec4(molde, 1.)).xyz;').replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalMatrix * objectNormal;');
    s.fragmentShader = `uniform sampler2D tDatos, tOrl; uniform vec3 uYema; uniform float uTie; varying vec3 vMolde; varying vec4 vD0, vD1, vD6, vH0, vH1, vH2, vH3; float hoyoN, orlR; vec3 orl;${RUIDO}
      float hoyo(vec4 h, float n) { if (h.w <= 0.) return 9.; return length(vMolde - h.xyz) / h.w + (n - .5) * .7; }\n` + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        orl = texture2D(tOrl, vMapUv).rgb; float tinte = texture2D(tDatos, vMapUv).b; float ru = rui(vMolde * 34.);
        if (vD0.z > 0.) { float q = rui(vMolde * 11.) * .75 + ru * .25; if (q < vD0.z * 1.05) discard; float bo = smoothstep(.1, 0., q - vD0.z * 1.05); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012, .016, .014), bo); }
        float gr = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(diffuseColor.rgb, vD1.rgb * gr * 2.6, tinte);
        // balazos: borde quebrado y oscuro, y adentro la yema que se escurre
        hoyoN = min(min(hoyo(vH0, ru), hoyo(vH1, ru)), min(hoyo(vH2, ru), hoyo(vH3, ru))); float he = smoothstep(1.5, .95, hoyoN), hi = smoothstep(.85, .6, hoyoN);
        float sucio = smoothstep(.35, 1., vD0.x + (rui(vMolde * 7.) - .5) * .9) * .55; diffuseColor.rgb *= 1. - sucio * .7;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.018, .01, .006), he); diffuseColor.rgb = mix(diffuseColor.rgb, uYema * .75, hi);
        diffuseColor.rgb *= mix(1., .62, vD6.x);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(orl.g, orl.g * .45 + .04, vD6.x * (1. - orl.g * .3)); roughnessFactor = clamp(mix(roughnessFactor, .12, hi), .06, 1.);')
      .replace('#include <aomap_fragment>', `float rincon = orl.r; reflectedLight.indirectDiffuse *= rincon; reflectedLight.indirectSpecular *= rincon * rincon; reflectedLight.directSpecular *= mix(.3, 1., rincon);`)
      .replace('#include <emissivemap_fragment>', `vec3 luzP = pow(diffuseColor.rgb, vec3(1.15)) * orl.b * vD0.y; totalEmissiveRadiance += luzP * 2.6 + uYema * hi * .55 * vD0.y + vec3(.9, .85, .7) * vD6.y * .12;`);
  };
  extra.clave = 'bicho' + (baja ? 0 : 1); conLuz(m, extra); m.userData.uni = uni; return m;
}
/** Sombra de los cuerpos: la misma postura, sin colores. */
export function sombraCuerpo(u) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = 'uniform float uFila0;' + LEE + s.vertexShader.replace('#include <begin_vertex>', `${FILA}\n vec3 transformed = (MH * vec4(molde, 1.)).xyz;`); };
  m.customProgramCacheKey = () => 'bichoS'; return m;
}
