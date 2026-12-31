// Baja y arma los modelos: un archivo por arma con la malla de primera persona
// y, al final, la liviana que llevan los demás jugadores.
import * as THREE from 'three';
const { creaMaterial, creaVidrio, ponDetalle } = await import(new URL('./materiales.js' + new URL(import.meta.url).search, import.meta.url).href);

let base = new URL('./', import.meta.url).href, calidad = 'media', renderer = null, luz = null;
const sello = new URL(import.meta.url).search, pedidos = new Map(), listos = new Map();
export function ajusta(o) { if (o.base) base = o.base.endsWith('/') ? o.base : o.base + '/'; calidad = o.calidad ?? calidad; renderer = o.renderer ?? renderer; luz = o.luz ?? luz; }
const pide = async (r) => { for (let i = 0; ; i++) try { const x = await fetch(`${base}modelos/${r}${sello}`); if (!x.ok) throw Error(`${r}: ${x.status}`); return x; } catch (e) { if (i > 1) throw e; await new Promise((s) => setTimeout(s, 500 << i)); } };
const infla = async (r) => { const b = await r.arrayBuffer(), u = new Uint8Array(b); return u[0] === 0x1f && u[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; };
const imagen = async (r) => createImageBitmap(await (await pide(r)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });

let conDetalle = null;
export const detalleListo = () => (conDetalle ??= imagen('detalle.webp').then((i) => { ponDetalle(i, renderer); i.close?.(); }));

export function lee(b) {
  const v = new DataView(b), n = v.getUint32(0, true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let o = 4 + n;
  info.mallas = info.mallas.map((m) => { const r = malla(m, new Uint8Array(b, o, m.bytes)); o += m.bytes; return r; }); return info;
}
function malla(m, B) {
  const { nv, ni } = m; let o = 0;
  const planos = (k, T, f) => { const a = new T(nv * k); for (let c = 0; c < k; c++) { let s = 0; const lo = o + c * nv, hi = o + (k + c) * nv; for (let i = 0; i < nv; i++) { s = (s + B[lo + i] + (B[hi + i] << 8)) & 65535; a[i * k + c] = f(s, c); } } o += 2 * k * nv; return a; };
  const pos = planos(3, Float32Array, (s, c) => m.lo[c] + (s / 65535) * m.esc[c]), nor = new Int8Array(nv * 4);
  for (let c = 0; c < 3; c++) { let s = 0; for (let i = 0; i < nv; i++) { s = (s + B[o + c * nv + i]) & 255; nor[i * 4 + c] = s; } } o += 3 * nv;
  const uv = m.uv ? planos(2, Uint16Array, (s) => s) : null, hueso = B.slice(o, o + nv), mat = B.slice(o + nv, o + 2 * nv); o += 2 * nv; const hueso2 = m.piel ? B.slice(o, o + nv) : null, peso = m.piel ? B.slice(o + nv, o + 2 * nv) : null; if (m.piel) o += 2 * nv;
  const ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let alto = 0; for (let i = 0; i < ni; i++) { const d = B[o + i] | (B[o + ni + i] << 8) | (B[o + 2 * ni + i] << 16), q = alto - d; ix[i] = q; if (q === alto) alto++; }
  return { nv, ni, pos, nor, uv, hueso, hueso2, peso, mat, ix, mats: m.mats };
}
export function geometria(m, conHuesos) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.nor, 4, true)); g.setAttribute('materia', new THREE.BufferAttribute(m.mat, 1));
  if (m.uv) g.setAttribute('uvA', new THREE.BufferAttribute(m.uv, 2, true));
  if (conHuesos) { const a = new Uint8Array(m.nv * 4), p = new Uint8Array(m.nv * 4); for (let i = 0; i < m.nv; i++) { a[i * 4] = m.hueso[i]; p[i * 4] = m.peso ? m.peso[i] : 255; if (m.peso) { a[i * 4 + 1] = m.hueso2[i]; p[i * 4 + 1] = 255 - m.peso[i]; } } g.setAttribute('skinIndex', new THREE.BufferAttribute(a, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(p, 4, true)); }
  g.setIndex(new THREE.BufferAttribute(m.ix, 1)); g.computeBoundingSphere(); g.userData.compartido = true; return g;
}
export function baja(id) {
  if (!pedidos.has(id)) pedidos.set(id, (async () => {
    const [i, h] = await Promise.all([pide(`${id}.bin`).then(infla).then(lee), imagen(`${id}.webp`), detalleListo()]); const chica = calidad === 'baja' ? await createImageBitmap(h, { resizeWidth: h.width / 2, resizeHeight: h.height / 2, resizeQuality: 'medium' }) : h;
    const t = new THREE.Texture(chica); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = calidad === 'baja' ? 1 : 4; t.needsUpdate = true;
    const M = { ...i, id, horno: t, geo: geometria(i.mallas[0], true), geoMundo: i.mallas[1] && geometria(i.mallas[1], false), geoVidrio: i.vidrio ? geometria(i.mallas[i.vidrio], true) : null, mats: {} }; delete M.mallas; M.nombres = i.mallas[0].mats; M.nombresMundo = i.mallas[1]?.mats; listos.set(id, M); return M;
  })().catch((e) => { pedidos.delete(id); throw e; }));
  return pedidos.get(id);
}
export const listo = (id) => listos.get(id);

// Cómo toma cada mano cada arma (lo calcula colabtex/yemas2-armas3d/poses.py).
let todas = null, pidiendo = null;
export const tomas = (id) => todas?.[id] ?? null;
export const bajaTomas = (lee) => (pidiendo ??= pide('poses.json').then((r) => r.json()).then((J) => { todas = Object.fromEntries(Object.entries(J).map(([k, t]) => [k, lee(t)])); }).catch((e) => { pidiendo = null; throw e; }));
const zBoca = (M) => M.puntos.boca?.[2] ?? -.3;

// La de primera persona: cada hueso es un Object3D del que se puede colgar algo.
export function arma(M, mejorada) {
  const mat = (M.mats[mejorada ? 'm' : 'n'] ??= Object.assign(creaMaterial(M.nombres, { horno: M.horno, mejorada, bocaZ: zBoca(M), cambia: M.cambia }))), hs = {}, L = [];
  for (const h of M.huesos) { const b = new THREE.Bone(); b.name = h.n; const d = h.padre ? M.huesos.find((q) => q.n === h.padre).p : [0, 0, 0]; b.position.set(h.p[0] - d[0], h.p[1] - d[1], h.p[2] - d[2]); b.userData.reposo = b.position.clone(); (h.padre ? hs[h.padre] : { add() {} }).add(b); hs[h.n] = b; L.push(b); }
  const s = new THREE.SkinnedMesh(M.geo, mat); s.frustumCulled = false; s.add(L[0]); s.updateMatrixWorld(true); s.bind(new THREE.Skeleton(L)); const g = new THREE.Group(); g.add(s);
  if (M.geoVidrio) { const v = new THREE.SkinnedMesh(M.geoVidrio, creaVidrio()); v.frustumCulled = false; v.renderOrder = 2; g.add(v); v.bind(s.skeleton, s.bindMatrix); }
  return { grupo: g, malla: s, huesos: hs, puntos: M.puntos, M, mat };
}
// Lo que se ve en el mapa recibe la luz horneada del juego, si la pasó en `prepara`.
function deMapa(mat) { mat.userData.compartido = true; if (!luz) return mat; const mia = mat.onBeforeCompile; mia.clave = 'arma-' + mat.customProgramCacheKey(); return luz(mat, mia) ?? mat; }
export function mundo(M, mejorada) { const mat = (M.mats[mejorada ? 'wm' : 'w'] ??= deMapa(creaMaterial(M.nombresMundo, { mejorada, bocaZ: zBoca(M) }))), g = new THREE.Mesh(M.geoMundo, mat); g.castShadow = true; return g; }

// Un solo hueso del arma como pieza suelta, centrada en el origen.
export function pieza(M, hueso) {
  const k = 'p:' + hueso; if (!M.mats[k]) {
    const n = M.huesos.findIndex((h) => h.n === hueso), G = M.geo, si = G.attributes.skinIndex, ix = G.index, nuevo = new Map(), I = [];
    for (let i = 0; i < ix.count; i += 3) if (si.getX(ix.getX(i)) === n) for (let j = 0; j < 3; j++) { const v = ix.getX(i + j); if (!nuevo.has(v)) nuevo.set(v, nuevo.size); I.push(nuevo.get(v)); }
    const g = new THREE.BufferGeometry(); for (const [a, T] of [['position', Float32Array], ['normal', Int8Array], ['materia', Uint8Array], ['uvA', Uint16Array]]) { const A = G.attributes[a], c = A.itemSize, d = new T(nuevo.size * c); for (const [v, w] of nuevo) for (let j = 0; j < c; j++) d[w * c + j] = A.array[v * c + j]; g.setAttribute(a, new THREE.BufferAttribute(d, c, A.normalized)); }
    g.setIndex(I); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.compartido = true; M.mats[k] = { g, m: deMapa(creaMaterial(M.nombres, { horno: M.horno, bocaZ: zBoca(M) })) };
  }
  const { g, m } = M.mats[k], r = new THREE.Mesh(g, m); r.castShadow = true; g.boundingBox.getCenter(r.position).negate(); return r;
}
