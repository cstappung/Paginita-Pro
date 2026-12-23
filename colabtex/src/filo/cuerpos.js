/* FILO, combate: carga los modelos horneados y su material (Combate).
   Un modelo es una sola malla de piezas rígidas: cada vértice dice a qué hueso
   pertenece y el sombreador lo mueve. El mismo sombreador sabe cortar: con
   `uCorte` descarta un lado del plano y pinta la tapa al rojo. Así un rival
   entero, sus dos trozos y el brazo comparten programa y nada se compila en
   mitad de una carrera. Los modelos salen de colabtex/filo3d/combate/. */
import * as THREE from 'three';

export const HUESOS = 20, LUCES = 3;
/* Lo que va en la mano se dibuja siempre delante: así no se mete en un muro. */
export const ENCIMA = 'gl_Position.z = gl_Position.z * .1 - gl_Position.w * .9;';
const memoria = new Map();                    // los modelos sobreviven al cambio de nivel

const imagen = (ctx, ruta, color) => new Promise((ok, mal) => {
  const i = new Image(); i.onload = () => {
    const t = new THREE.Texture(i); t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; ok(t);
  }; i.onerror = () => mal(new Error('No se pudo bajar ' + ruta)); i.src = ctx.url(ruta);
});

/* Un nivel de detalle: vértices de 20 bytes (posición, uv, normal, huesos) e índice. */
function geometria(buf, o0, d, s) {
  const n = d['nv' + s], ni = d['ni' + s], lo = d['lo' + s], hi = d['hi' + s], q = new DataView(buf, o0), p = new Float32Array(n * 3), g = new THREE.BufferGeometry();
  const uv = new Uint16Array(n * 2), no = new Int8Array(n * 4), h = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const o = i * 20;
    for (let k = 0; k < 3; k++) { p[i * 3 + k] = lo[k] + (hi[k] - lo[k]) * q.getUint16(o + k * 2, true) / 65535; no[i * 4 + k] = q.getInt8(o + 12 + k); }
    uv[i * 2] = q.getUint16(o + 8, true); uv[i * 2 + 1] = q.getUint16(o + 10, true);
    for (let k = 0; k < 4; k++) h[i * 4 + k] = q.getUint8(o + 16 + k);
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(no, 4, true));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true)); g.setAttribute('hueso', new THREE.BufferAttribute(h, 4));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, o0 + n * 20, ni), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.6);
  return [g, o0 + n * 20 + (ni + ni % 2) * 2];
}
const infla = b => new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();

/* → { nombre, lejos, cerca (geometrías), color, orm, relieve, huesos } */
export function trae(ctx, nombre) {
  if (!memoria.has(nombre)) {
    const r = 'combate/' + nombre, chica = ctx.calidad === 'baja', f = (chica ? 'combate/m/' : 'combate/') + nombre, baja = (u, k) => fetch(ctx.url(u)).then(q => { if (!q.ok) throw new Error('No se pudo bajar ' + u); return q[k](); });
    memoria.set(nombre, Promise.all([baja(r + '.json', 'json'), baja(f + '.bin', 'blob').then(infla), imagen(ctx, f + '_color.webp', true), imagen(ctx, f + '_orm.webp'), imagen(ctx, f + '_relieve.webp')])
      .then(([d, b, color, orm, relieve]) => {
        if (chica) { const g = geometria(b, 0, d, 'l')[0]; return { nombre, cerca: g, lejos: g, color, orm, relieve, huesos: d.huesos }; }      // al celular solo le llega la malla liviana
        const [cerca, o] = geometria(b, 0, d, ''), lejos = d.nvl ? geometria(b, o, d, 'l')[0] : cerca;
        return { nombre, cerca, lejos, color, orm, relieve, huesos: d.huesos };
      }).catch(e => { memoria.delete(nombre); throw e; }));
  }
  return memoria.get(nombre);
}

/* Reflejos de reserva, por si el nivel aún no trae los suyos. */
let propio = null;
export function entorno(ctx) {
  if (ctx.escena.environment) return ctx.escena.environment;
  if (!propio) {
    const e = new THREE.Scene(), caja = new THREE.BoxGeometry(1, 1, 1), pon = (c, k, x, y, z, a, b, d) => { const m = new THREE.Mesh(caja, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.scale.set(a, b, d); e.add(m); };
    pon(0x2a2140, .5, 0, 0, 0, 60, 60, 60); pon(0x0b0c12, 1, 0, -6, 0, 50, 1, 50); pon(0xff3d86, 14, -14, 3, -6, .5, 9, 14); pon(0x39d0ff, 12, 15, 5, 4, .5, 12, 5); pon(0xffa040, 9, 6, 1, 17, 12, 1, .5); pon(0xffffff, 7, 0, 16, -14, 12, .6, 1);
    const g = new THREE.PMREMGenerator(ctx.render); propio = g.fromScene(e, .02).texture; g.dispose();
  }
  return propio;
}

const CABEZA_V = n => `attribute vec4 hueso; uniform mat4 uH[${n}]; varying vec3 vLoc, vOjoLoc; varying float vBri;\n`;
const CABEZA_F = `uniform vec4 uCorte; uniform float uCalor, uLejos, uVer, uAlerta, uCarga, uLate, uBrillo, uReloj; uniform vec3 uLd[${LUCES}], uLc[${LUCES}], uOjo, uAro; varying vec3 vLoc, vOjoLoc; varying float vBri;
float azar3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }\n`;

/* `doble`: el de los trozos, que se ven por dentro. */
export function material(ctx, M, { doble = false, reflejo = 2.2, enMano = false } = {}) {
  const nH = Math.max(HUESOS, M.huesos.length), u = { uH: { value: Array.from({ length: nH }, () => new THREE.Matrix4()) }, uCorte: { value: new THREE.Vector4(0, 0, 0, 1) }, uCalor: { value: 0 }, uLejos: { value: 0 }, uVer: { value: 1 }, uAlerta: { value: 0 }, uCarga: { value: 0 }, uLate: { value: 0 }, uBrillo: { value: 1 }, uReloj: { value: 0 },
    uLd: { value: Array.from({ length: LUCES }, () => new THREE.Vector3(0, 1, 0)) }, uLc: { value: Array.from({ length: LUCES }, () => new THREE.Color(0, 0, 0)) }, uOjo: { value: new THREE.Color(5, .32, .10) }, uAro: { value: new THREE.Color(1.5, 1.7, 2.0) } };
  const m = new THREE.MeshStandardMaterial({ map: M.color, normalMap: M.relieve, aoMap: M.orm, roughnessMap: M.orm, metalnessMap: M.orm, roughness: 1, metalness: 1, envMap: entorno(ctx), envMapIntensity: reflejo, side: doble ? THREE.DoubleSide : THREE.FrontSide });
  m.userData.u = u; m.customProgramCacheKey = () => 'filo-cuerpo' + doble + enMano + nH;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = CABEZA_V(nH) + s.vertexShader
      .replace('#include <beginnormal_vertex>', 'mat4 mH = uH[int(hueso.x + .5)] * (hueso.z / 255.) + uH[int(hueso.y + .5)] * (1. - hueso.z / 255.); vec3 objectNormal = mat3(mH) * normal.xyz;')
      .replace('#include <begin_vertex>', 'vec3 transformed = (mH * vec4(position, 1.)).xyz; vLoc = transformed; vBri = hueso.w; vOjoLoc = (cameraPosition - modelMatrix[3].xyz) * mat3(modelMatrix);')
      .replace('#include <project_vertex>', '#include <project_vertex>\n' + (enMano ? ENCIMA : ''));
    s.fragmentShader = CABEZA_F + s.fragmentShader
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat alCorte = uCorte.w - dot(vLoc, uCorte.xyz); if (alCorte < 0. || (uVer < 1. && azar3(vec3(gl_FragCoord.xy, 1.)) > uVer)) discard;')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        ${enMano ? `// de cerca: la tela negra se aclara para que se lea la forma, y la lluvia la deja mojada a manchas
        float moja = smoothstep(.42, .60, .5 + .25 * sin(vMapUv.x * 61. + 3. * sin(vMapUv.y * 37.)) + .25 * sin(vMapUv.y * 83. + 2. * sin(vMapUv.x * 47.)));
        diffuseColor.rgb = pow(diffuseColor.rgb, vec3(.86)) * mix(1.25, .92, moja); roughnessFactor *= mix(1., .50, moja);
        // gotas de lluvia: perlas que aparecen, resbalan un poco y se van
        vec2 gq = vMapUv * 190.; vec2 gi = floor(gq); float ga = azar3(vec3(gi, 1.)), gb = azar3(vec3(gi, 2.)), gc = fract(uReloj * (.05 + .16 * gb) + ga * 7.); vec2 gf = fract(gq) - .5 - vec2(gb - .5, ga * 2.3 - 1.7) * .4; float gr = (.12 + .20 * gb) * smoothstep(0., .08, gc) * smoothstep(1., .7, gc);
        float gota = step(.50, ga) * smoothstep(gr, gr * .75, length(gf)); roughnessFactor = mix(roughnessFactor, .06, gota); diffuseColor.rgb *= 1. - .35 * gota;` : ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${enMano ? 'if (gota > 0.) normal = normalize(normal + tbn * vec3(gf / max(gr, .02), 0.) * .85 * gota);' : ''}`)
      .replace('#include <emissivemap_fragment>', `
        int br = int(vBri + .5);
        if (br == 1) totalEmissiveRadiance += uAro * uBrillo;
        else if (br == 2) totalEmissiveRadiance += uOjo * uBrillo * (.8 + 1.4 * uAlerta);
        else if (br >= 3) { float lleno = clamp(uCarga * 4. - float(br - 3), 0., 1.); totalEmissiveRadiance += mix(vec3(.05, .035, .02), vec3(2.6, 1.25, .28) * (1. + uLate), lleno); }`)
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
        for (int i = 0; i < ${LUCES}; i++) { IncidentLight L; L.direction = normalize((viewMatrix * vec4(uLd[i], 0.)).xyz); L.color = uLc[i]; L.visible = true; RE_Direct(L, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); }`)
      .replace('#include <opaque_fragment>', `
        float canto = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.);
        outgoingLight += canto * (vec3(.10, .12, .17) * uBrillo + uAlerta * vec3(1.9, .10, .05)${enMano ? ' + vec3(.03, .05, .09)' : ''});   // separa la silueta del fondo; roja si va a atacar
        // de lejos el cuerpo se pierde contra los letreros: un contorno de luz fría que crece con la distancia
        outgoingLight += uLejos * uBrillo * (pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), mix(2.4, 1., min(1., uLejos))) * vec3(.62, .95, 1.35) * 1.5 + diffuseColor.rgb * vec3(.34, .50, .70) * min(1., uLejos));
        ${doble ? `
        outgoingLight += vec3(6., 1.5, .25) * exp(-alCorte * 95.) * uCalor;
        if (!gl_FrontFacing) {                // tapa: se pinta donde la mirada cruza el plano, así parece maciza
          vec3 rayo = vLoc - vOjoLoc; vec3 p = vOjoLoc + rayo * ((uCorte.w - dot(vOjoLoc, uCorte.xyz)) / dot(rayo, uCorte.xyz));
          vec3 e1 = normalize(cross(uCorte.xyz, vec3(.31, .2, .93))), e2 = cross(uCorte.xyz, e1); vec2 q = vec2(dot(p, e1), dot(p, e2)) * 34.;
          vec2 c = floor(q), f = fract(q) - .5; float a = azar3(vec3(c, 1.)), r = length(f + .16 * vec2(a - .5, fract(a * 7.) - .5));
          float cable = smoothstep(.40, .34, r) * step(.35, a), alma = smoothstep(.17, .12, r) * step(.35, a);
          vec3 t = mix(vec3(.012, .012, .014), mix(vec3(.05, .012, .01), vec3(.02, .035, .05), fract(a * 5.)), cable); t = mix(t, vec3(.55, .28, .10), alma);
          outgoingLight = t * .35 + vec3(5., 1.05, .13) * uCalor * (.35 + .65 * alma + .4 * azar3(vec3(floor(q * 3.), 2.)));
        }` : ''}
        #include <opaque_fragment>`);
  };
  return m;
}

/* Luces de neón cercanas: las tres que más llegan a un punto. `luces` es la
   lista que trae el nivel; sin ella queda un reparto de estudio. */
const FIJAS = [[.5, .6, .6, 1.0, .25, .52], [-.8, .35, -.2, .16, .62, .95], [0, 1, .15, .22, .24, .34]];
export function luces(ctx) {
  let L = ctx.mundo && ctx.mundo.luces || null; const d = new THREE.Vector3();
  return function (u, x, y, z, k = 1, suave = 1) {
    const D = u.uLd.value, Q = u.uLc.value;
    L = ctx.mundo && ctx.mundo.luces || null;
    if (!L || !L.length) { for (let i = 0; i < LUCES; i++) { const f = FIJAS[i]; D[i].set(f[0], f[1], f[2]).normalize(); Q[i].setRGB(f[3], f[4], f[5]).multiplyScalar(k * 2.2); } return; }
    const mej = [null, null, null], fz = [0, 0, 0];
    for (const l of L) {
      const p = l.p, a = p[0] - x, b = p[1] - y, c = p[2] - z, q = a * a + b * b + c * c; if (q > 700) continue;
      const w = (l.pot || 10) / (q + 4) * (l.c[0] + l.c[1] + l.c[2]);
      for (let i = 0; i < LUCES; i++) if (w > fz[i]) { for (let j = LUCES - 1; j > i; j--) { fz[j] = fz[j - 1]; mej[j] = mej[j - 1]; } fz[i] = w; mej[i] = l; break; }
    }
    for (let i = 0; i < LUCES; i++) {
      const l = mej[i]; if (!l) { Q[i].lerp(NEGRO, suave); continue; }
      d.set(l.p[0] - x, l.p[1] - y, l.p[2] - z); const w = Math.min(3.2, (l.pot || 10) / (d.lengthSq() + 4) * 1.1) * k; d.normalize();
      D[i].lerp(d, suave).normalize(); C1.setRGB(l.c[0] * w, l.c[1] * w, l.c[2] * w); Q[i].lerp(C1, suave);
    }
  };
}
const NEGRO = new THREE.Color(0, 0, 0), C1 = new THREE.Color();

/* Un esqueleto: pone los giros de cada hueso y saca las matrices. */
export class Pose {
  constructor(huesos) {
    this.h = huesos; this.g = huesos.map(() => new THREE.Quaternion()); this.d = huesos.map(() => new THREE.Vector3());
    this.w = huesos.map(() => new THREE.Matrix4()); this.n = {}; huesos.forEach((q, i) => { this.n[q.n] = i; }); this._q = new THREE.Matrix4(); this._v = new THREE.Vector3();
    this.rel = huesos.map(q => { const p = q.padre >= 0 ? huesos[q.padre].p : [0, 0, 0]; return new THREE.Vector3(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]); });
  }
  quieta() { for (const q of this.g) q.identity(); for (const d of this.d) d.set(0, 0, 0); }
  /* Mundo del hueso i (con su padre ya resuelto). */
  resuelve(i) {
    const m = this.w[i], p = this.h[i].padre; m.makeRotationFromQuaternion(this.g[i]); m.setPosition(this._v.copy(this.rel[i]).add(this.d[i])); if (p >= 0) m.premultiply(this.w[p]); return m;
  }
  todo() { for (let i = 0; i < this.h.length; i++) this.resuelve(i); }
  /* A los uniformes: matriz del hueso por la inversa de su reposo (solo traslado). */
  vuelca(u) { const H = u.uH.value; for (let i = 0; i < this.h.length; i++) { const p = this.h[i].p; H[i].copy(this.w[i]).multiply(this._q.makeTranslation(-p[0], -p[1], -p[2])); } }
}

/* ---- huesos puestos a mano (patas y brazos que alcanzan un punto) ---- */
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _d = new THREE.Vector3(), _c = new THREE.Vector3();
/* Pone el hueso i en `pos` con su largo (−y en reposo) hacia `dir` y su frente (−z) lo más cerca de `frente`. */
export function apunta(P, i, pos, dir, frente) {
  _y.copy(dir).normalize().negate(); _x.crossVectors(frente, _y); if (_x.lengthSq() < 1e-8) _x.set(1, 0, 0); _x.normalize(); _z.crossVectors(_x, _y);
  return P.w[i].makeBasis(_x, _y, _z).setPosition(pos);
}
/* Dos huesos hasta `meta`, doblando hacia `polo`. Devuelve el codo en `codo`. */
export function alcanza(P, i, j, raiz, meta, la, lb, polo, codo, frente = polo) {
  _d.subVectors(meta, raiz); const L = Math.min(_d.length(), (la + lb) * .999), l = Math.max(L, Math.abs(la - lb) + .01); _d.normalize();
  const a = (la * la - lb * lb + l * l) / (2 * l), h = Math.sqrt(Math.max(0, la * la - a * a));
  _c.copy(polo).addScaledVector(_d, -polo.dot(_d)).normalize(); codo.copy(raiz).addScaledVector(_d, a).addScaledVector(_c, h);
  const fin = _d.multiplyScalar(l).add(raiz).clone(); apunta(P, i, raiz, codo.clone().sub(raiz), frente); apunta(P, j, codo, fin.clone().sub(codo), frente); return fin;
}
