/* Los cinco monstruos en pantalla (uno por nivel: el Inquilino, el Farolero, el
   Bañista, el Botones y el Animador). Comparten huesos y poses, calculadas desde el estado de la partida
   (nunca con reloj propio: todos ven lo mismo); cambian la piel y las manías. */
import { baja } from "./baja.js";
import * as THREE from "three";
import { lee } from "./mundo.js";
import M from "../../../juegos/trastienda/motor/mapa.js";
import Piscinas from "../../../juegos/trastienda/motor/piscinas.js";
import Farolero from "../../../juegos/trastienda/motor/farolero.js";
import { CAPA } from "./agua.js";
import { bola } from "./vapor.js";
import * as Bestias from "./fondo/bestias.js";
const PARTES = /* glsl */`
      int k = int(vCol.g * 255. / 48.); vec3 w = pow(abs(vNl), vec3(4.)); w /= w.x + w.y + w.z; vec3 q = vLoc * 1.9;
      vec3 f = texture2D(tMugre, q.zy).rgb * w.x + texture2D(tMugre, q.xy + .3).rgb * w.z + texture2D(tMugre, q.xz + .6).rgb * w.y, f2 = texture2D(tMugre, q.zy * 4.7).rgb * w.x + texture2D(tMugre, q.xy * 4.7 + .3).rgb * w.z + texture2D(tMugre, q.xz * 4.7 + .6).rgb * w.y;`, CIERRE = /* glsl */`
      diffuseColor = vec4(c * (.6 + .8 * vCol.b) * mix(.2, 1., smoothstep(.1, .75, vCol.r)), 1.); oc = vCol.r;
      vec3 dx = dFdx(vMun), dy = dFdy(vMun), r1 = cross(dy, nMun), r2 = cross(nMun, dx); float de = dot(dx, r1); nMun = normalize(abs(de) * nMun - sign(de) * .0022 * (dFdx(gx) * r1 + dFdy(gx) * r2)); E = irrSonda(vMun + nMun * .1, nMun);`;
const lim = (v, a, b) => (v < a ? a : v > b ? b : v), mz = (a, b, t) => a + (b - a) * t;

const VERT = { vert: "attribute vec3 aCol; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n", vertPos: "vCol = aCol; vLoc = position; vNl = normal;" };
// Cada piel: la del Inquilino es el papel del muro; las otras dos van por partes (vCol.g dice cuál).
const PIELES = {
  inquilino: mat => mat.hecho({}, {
    ...VERT,
    decl: "uniform sampler2D tPapC, tPapN; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n", extra: { tPapC: { value: mat.X.papelC }, tPapN: { value: mat.X.papelN } },
    cuerpo: /* glsl */`
      vec3 w = pow(abs(vNl), vec3(5.)); w /= w.x + w.y + w.z; vec2 a = vLoc.zy / 1.2, b = vLoc.xy / 1.2, e = vLoc.xz / 1.2;
      vec3 c = texture2D(tPapC, a).rgb * w.x + texture2D(tPapC, b).rgb * w.z + texture2D(tPapC, e).rgb * w.y;
      vec3 f = texture2D(tMugre, a * 5.).rgb * w.x + texture2D(tMugre, b * 5. + .3).rgb * w.z + texture2D(tMugre, e * 5. + .6).rgb * w.y, f2 = texture2D(tMugre, a * 14.).rgb * w.x + texture2D(tMugre, b * 14. + .3).rgb * w.z + texture2D(tMugre, e * 14. + .6).rgb * w.y; float pa = smoothstep(.36, .62, vCol.g + (f.b - .5) * .55 + (f2.b - .5) * .35);
      float bor = pa * (1. - pa) * 4.; vec3 pulpa = mix(vec3(.052, .030, .021), vec3(.13, .075, .045), f.b) * (.7 + .6 * f2.b);
      c = c * mix(vec3(.62, .54, .42), vec3(.95), vCol.b) * (.72 + .5 * f.b); c = mix(c, c * vec3(.5, .4, .3), smoothstep(.2, .8, f.r + f.g * .5));
      c = mix(pulpa, c, pa) * (1. - bor * .45); diffuseColor = vec4(c * mix(.12, 1., smoothstep(.12, .75, vCol.r)), 1.); rug = mix(.44 + .2 * f2.b, .78, pa); float di = smoothstep(.9, .98, vCol.b); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.44, .36, .22) * (.55 + .6 * f.b), di); rug = mix(rug, .36, di); oc = vCol.r * mix(.8, 1., pa);
      float gx = (f.b + f2.b * .6) * (1. - di); vec3 bump = vec3(dFdx(gx), dFdy(gx), 0.); vec3 dx = dFdx(vMun), dy = dFdy(vMun); vec3 r1 = cross(dy, nMun), r2 = cross(nMun, dx); float de = dot(dx, r1);
      nMun = normalize(abs(de) * nMun - sign(de) * .0042 * (bump.x * r1 + bump.y * r2)); E = irrSonda(vMun + nMun * .1, nMun);`,
  }),
  // Impermeable aceitado, carne pálida, botas de goma, vidrio encendido, fierro con óxido y dientes viejos
  farolero: (mat, uLam) => mat.hecho({}, {
    ...VERT, decl: "uniform float uLam; varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n", extra: { uLam },
    cuerpo: PARTES + /* glsl */`
      vec3 c; float gx = f2.b;
      if (k == 0) { float plie = f.b * .6 + f2.b * .4; c = mix(vec3(.105, .088, .036), vec3(.032, .028, .016), smoothstep(.35, .7, f.r + f.g * .4)) * (.6 + .8 * plie); c = mix(c, vec3(.10, .062, .032) * (.6 + .7 * f2.b), smoothstep(1.1, .2, vLoc.y + f.b * .6) * .75); rug = .20 + .34 * f2.b; gx = plie; }
      else if (k == 1) { c = mix(vec3(.36, .25, .185), vec3(.20, .085, .062), smoothstep(.3, .75, f.b * .7 + f2.r * .5)) * (.65 + .6 * f2.b); c = mix(c, vec3(.13, .10, .11), smoothstep(.55, .9, f.r) * .5); rug = .34 + .2 * f2.b; }
      else if (k == 2) { c = vec3(.020, .019, .017) * (.6 + f.b); c = mix(c, vec3(.085, .058, .032), smoothstep(.45, .1, vLoc.y + f2.b * .3) * .7); rug = .30 + .25 * f2.b; }
      else if (k == 3) { c = vec3(1., .66, .30) * (.8 + .2 * f2.b); rug = .12; }
      else if (k == 4) { float ox = smoothstep(.42, .66, f.b * .6 + f2.b * .5); c = mix(vec3(.26, .25, .22), vec3(.16, .062, .022), ox) * (.6 + .6 * f2.b); met = mix(.75, .05, ox); rug = mix(.34, .80, ox); }
      else { c = vec3(.60, .49, .28) * (.5 + .7 * f2.b); rug = .28; }` + CIERRE + /* glsl */`
      if (k == 3) { E = vec3(9.) * uLam + E; oc = 1.; } else if (k == 1 || k == 5) E += vec3(1., .55, .2) * uLam * .7 * smoothstep(2.15, 2.4, vLoc.y);`,
  }),
  // Piel de ahogado, traje a rayas, gorro de goma, antiparras negras y dientes de azulejo
  banista: mat => mat.hecho({}, {
    ...VERT, decl: "varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n",
    cuerpo: PARTES + /* glsl */`
      vec3 c; float gx = f2.b;
      if (k == 0) { float ve = smoothstep(.46, .50, f2.g + (f.b - .5) * .3) * smoothstep(.56, .50, f2.g + (f.b - .5) * .3); c = mix(vec3(.56, .59, .54), vec3(.36, .40, .40), smoothstep(.3, .7, f.b)) * (.75 + .4 * f2.b); c = mix(c, vec3(.25, .27, .36), ve * .5); c = mix(c, vec3(.42, .24, .25), smoothstep(.6, .85, f.r) * .35); rug = .16 + .22 * f2.b; }
      else if (k == 1) { float ra = smoothstep(.42, .5, abs(fract(vLoc.y * 9.) - .5) * 2. * .5 + .22); c = mix(vec3(.020, .030, .070), vec3(.48, .46, .40), ra) * (.6 + .6 * f2.b); rug = .38; }
      else if (k == 2) { c = vec3(.62, .085, .055) * (.65 + .5 * f2.b); c = mix(c, vec3(.55, .50, .42), smoothstep(.62, .85, f.b + f2.r * .3) * .5); rug = .22; }
      else if (k == 3) { c = vec3(.006, .009, .010); rug = .07; } else if (k == 4) { c = vec3(.030, .032, .034); rug = .32; }
      else { c = vec3(.86, .90, .88) * (.6 + .5 * f2.b); rug = .12; }` + CIERRE + " E *= 1.5;",
  }, "#include <dithering_fragment>\ngl_FragColor.a = 2.;"), // esa opacidad de más es la seña que lee el agua (agua.js)
  // Uniforme de lana roja, cara de saco, pantalón negro, bronce, charol y guantes blancos
  botones: mat => mat.hecho({}, {
    ...VERT, decl: "varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n",
    cuerpo: PARTES + /* glsl */`
      vec3 c; float gx = f2.b;
      if (k == 0) { c = mix(vec3(.235, .020, .026), vec3(.105, .012, .016), smoothstep(.35, .75, f.r + f.g * .4)) * (.7 + .6 * f2.b); rug = .82; }
      else if (k == 1) { float tr = .5 + .5 * sin(vLoc.x * 900.) * sin(vLoc.y * 900.); c = mix(vec3(.40, .30, .185), vec3(.21, .135, .075), smoothstep(.3, .75, f.b * .7 + f2.r * .5)) * (.72 + .4 * f2.b) * (.86 + .2 * tr); gx = f2.b * .6 + tr * .25; rug = .9; }
      else if (k == 2) { c = vec3(.022, .021, .026) * (.6 + f.b); rug = .78; }
      else if (k == 3) { float ox = smoothstep(.50, .72, f.b * .6 + f2.b * .5); c = mix(vec3(.62, .40, .13), vec3(.13, .095, .04), ox) * (.7 + .5 * f2.b); met = mix(.85, .2, ox); rug = mix(.26, .7, ox); }
      else if (k == 4) { c = vec3(.012, .011, .011); rug = .10 + .12 * f2.b; }
      else { c = vec3(.62, .58, .49) * (.62 + .5 * f2.b); c = mix(c, vec3(.20, .13, .08), smoothstep(.55, .8, f.r + f2.r * .3) * .7); rug = .75; }` + CIERRE,
  }),
  // Traje a rayas de fiesta, guantes de goma, zapatones, pompones, cinta de raso y golas de papel
  animador: mat => mat.hecho({}, {
    ...VERT, decl: "varying vec3 vCol; varying vec3 vLoc; varying vec3 vNl;\n",
    cuerpo: PARTES + /* glsl */`
      vec3 c; float gx = f2.b;
      if (k == 0) { float br = smoothstep(.235, .245, abs(vLoc.x)) * step(.9, vLoc.y), ra = mix(vLoc.x * 13., vLoc.y * 9., br), li = smoothstep(.0, .04, abs(fract(ra) - .5) - .23); c = mix(vec3(.50, .43, .30), vLoc.x < 0. ? vec3(.36, .030, .045) : vec3(.035, .20, .27), li) * (.7 + .6 * f2.b); c = mix(c, vec3(.13, .085, .05), smoothstep(.55, .9, f.r) * .7); rug = .62; }
      else if (k == 1) { c = mix(vec3(.66, .60, .50), vec3(.36, .27, .20), smoothstep(.45, .8, f.b)) * (.7 + .4 * f2.b); rug = .40; }
      else if (k == 2) { c = vec3(.40, .20, .030) * (.6 + .7 * f.b); c = mix(c, vec3(.05, .035, .02), smoothstep(.55, .8, f.r + f2.r * .3) * .8); rug = .30; }
      else if (k == 3) { c = vec3(.62, .42, .06) * (.55 + .8 * f2.b); rug = .95; }
      else if (k == 4) { c = vec3(.52, .035, .06) * (.7 + .5 * f2.b); rug = .30; }
      else { c = vec3(.70, .64, .52) * (.7 + .5 * f2.b); c = mix(c, vec3(.32, .20, .11), smoothstep(.5, .85, f.r) * .6); rug = .85; }` + CIERRE,
  }),
};
Object.assign(PIELES, Bestias.pieles({ VERT, PARTES, CIERRE })); // los de los niveles 6 y 8, en fondo/
// La cabeza del Animador: un globo con la cara pintada. Al inflarse, la pintura se estira y se aclara.
function cabezaGlobo(mat, uAire) {
  const perfil = Array.from({ length: 29 }, (_, i) => { const u = i / 28 * Math.PI, y = -Math.cos(u); return new THREE.Vector2(Math.max(0.0001, Math.sin(u) * 0.165 * (y < 0 ? 1 - 0.30 * y * y : 1)), (y + 1) * 0.195); }), g = new THREE.LatheGeometry(perfil, 36);
  const m = new THREE.Mesh(g, mat.hecho({}, { vert: "varying vec3 vLoc;\n", vertPos: "vLoc = position;", decl: "uniform float uAire; varying vec3 vLoc;\n", extra: { uAire }, cuerpo: /* glsl */`
      vec3 V = normalize(cameraPosition - vMun); float bor = 1. - clamp(dot(nMun, V), 0., 1.), pol = texture2D(tMugre, vLoc.xy * 2.1 + vLoc.z).b, aj = texture2D(tMugre, vLoc.xy * 9.).b;
      vec3 c = mix(vec3(.60, .30, .045), vec3(.80, .52, .17), uAire) * (.72 + .45 * pol);
      vec2 f = vec2(atan(vLoc.x, -vLoc.z) * .165, vLoc.y - .195); f.y += (aj - .5) * .004; vec2 a = vec2(abs(f.x), f.y); float cara = step(vLoc.z, 0.);
      float ojo = 1. - smoothstep(.96, 1.04, length((a - vec2(.060, .050)) / vec2(.021, .043))), luz = 1. - smoothstep(.9, 1.1, length((a - vec2(.055, .070)) / vec2(.006, .009)));
      float ceja = 1. - smoothstep(.0032, .0048, abs(a.y - .118 + (a.x - .060) * (a.x - .060) * 9.) + step(.030, abs(a.x - .060)));
      float r = length(f - vec2(0., .035)), boca = (1. - smoothstep(.0085, .0105, abs(r - .118) - .006 * smoothstep(.11, .0, abs(f.x)))) * step(f.y, -.012), fin = 1. - smoothstep(.013, .016, length(a - vec2(.112, -.010)));
      float moco = 1. - smoothstep(.023, .026, length(f - vec2(0., .000))), cach = (1. - smoothstep(.022, .034, length(a - vec2(.108, .004)))) * .6;
      c = mix(c, vec3(.62, .10, .08), cach * cara); c = mix(c, vec3(.42, .012, .018), max(max(boca, fin), moco) * cara * mix(1., .82, uAire)); c = mix(c, vec3(.010, .008, .008), max(ojo, ceja) * cara * mix(1., .9, uAire)); c = mix(c, vec3(.8), luz * ojo * cara);
      diffuseColor = vec4(c * mix(1., .62, bor * bor), 1.); rug = mix(.30, .09, uAire) + .10 * pol; E = irrSonda(vMun + nMun * .1, nMun) * .85 + irrSonda(vMun, -nMun) * .4 * (.3 + bor) * (.4 + uAire);` }));
  m.castShadow = true; m.frustumCulled = false; m.position.set(0, 0.092, 0); return m;
}

export async function crea(ctx, mat, piezas) {
  const uLam = { value: 0 }, uAire = { value: 0 }, NOMBRES = [null, "inquilino", "farolero", "banista", "botones", "animador", Bestias.NOMBRES[6], "", Bestias.NOMBRES[8]], hechos = {}, fondo = Bestias.crea(ctx, mat, piezas);
  const nace = async nv => {
    const nom = NOMBRES[nv], [buf, j] = await Promise.all([baja(ctx.url(`mod/${nom}.bin`), "arrayBuffer"), baja(ctx.url(`mod/${nom}.json`), "json")]);
    const d = lee(buf, j, true), g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(d.p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(d.n, 3, true)); g.setAttribute("aCol", new THREE.BufferAttribute(d.c, 3, true));
    g.setAttribute("skinIndex", new THREE.BufferAttribute(d.i, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(d.w, 4, true)); g.setIndex(new THREE.BufferAttribute(d.t, 1));
    const H = {}, L = [], abs = j.huesos.map(h => h[2]);
    j.huesos.forEach(([n, p, c]) => { const b = new THREE.Bone(); b.name = n; const q = p >= 0 ? abs[p] : [0, 0, 0]; b.position.set(c[0] - q[0], c[1] - q[1], c[2] - q[2]); if (p >= 0) L[p].add(b); L.push(b); H[n] = b; });
    const malla = new THREE.SkinnedMesh(g, PIELES[nom](mat, uLam)); malla.add(L[0]); malla.bind(new THREE.Skeleton(L)); malla.castShadow = malla.receiveShadow = true; malla.frustumCulled = false; malla.visible = false; ctx.escena.add(malla); let globo = null; if (nv === 5) H.cabeza.add(globo = cabezaGlobo(mat, uAire)); return { malla, H, globo };
  };
  let malla, H, globo = null, nv = 1;
  // La lámpara del Farolero: un foco que sale de la jaula, su resplandor y el halo. Solo están en la escena en su nivel.
  const foco = new THREE.SpotLight(0xffa24a, 0, 26, 0.86, 0.75, 1.45), meta = new THREE.Object3D(), cerca = new THREE.PointLight(0xff9a40, 0, 9, 1.6), halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: bola(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0 })), luces = new THREE.Group();
  foco.target = meta; luces.add(foco, meta, cerca, halo); ctx.lampara = null; let lam = 0;
  const s = { fase: 0, lean: 0, corre: 0, anda: 0, agacha: 0, alza: 0, ladea: 0, cab: 0, giro: 0, tic: 0, ticT: 2, asoma: 0, tx: 0, toma: 0 }, sua = (k, v, dt, t) => { s[k] += (v - s[k]) * (1 - Math.exp(-dt / t)); };
  const v1 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), mt = new THREE.Matrix4(), ARR = new THREE.Vector3(0, 1, 0), EJE = new THREE.Vector3(0, 0, 1), GIR = new THREE.Quaternion().setFromAxisAngle(ARR, Math.PI);
  const L1 = 0.571, L2 = 0.62;

  ctx.congela = (G, C, k, quien, boca) => { const e = malla.scale.x; if (quien !== undefined && e === 1 && quien) malla.scale.setScalar(1.36); fondo.congela(malla, G, C, boca); malla.scale.setScalar(e); };
  return {
    fondo, get malla() { return malla; }, get H() { return H; },
    // Trae al de este nivel (se descarga la primera vez que se juega) y guarda a los demás.
    async pon(n) {
      if (n === 7) { if (malla) malla.visible = false; nv = 7; fondo.esconde(); ctx.escena.remove(luces); ctx.lampara = null; return; } // los pájaros los lleva nieve/mundo.js
      const c = await (hechos[n] || (hechos[n] = nace(n).catch(e => { delete hechos[n]; throw e; }))); if (malla) malla.visible = false; ({ malla, H, globo } = c); nv = n; fondo.esconde(); s.primera = 1;
      if (nv === 2) ctx.escena.add(luces); else ctx.escena.remove(luces); ctx.lampara = nv === 2 ? { p: new THREE.Vector3(0, -50, 0), d: new THREE.Vector3(0, 0, -1), i: 0 } : null; lam = 0; uLam.value = 0;
    },
    cuadro(est, a, dt, T, ojos) {
      if (nv === 7) return;
      const q = est.inq, ve = ctx.muestraInq !== undefined ? ctx.muestraInq : !q.fuera || q.est === "atrapa"; malla.visible = ve; if (nv === 2 && !ve) { lam = 0; foco.intensity = cerca.intensity = 0; halo.visible = false; ctx.lampara.i = 0; } if (!ve) { s.primera = 1; if (nv === 6) fondo.esconde(); return; }
      const x = mz(q.xa === undefined ? q.x : q.xa, q.x, a), z = mz(q.za === undefined ? q.z : q.za, q.z, a);
      if (nv === 8) { fondo.rastrea(est, malla, H, x, z, dt, T, ojos, s.primera); s.primera = 0; return; }
      // El Botones no se mece ni respira: quieto es un muñeco, con la pose en que lo pillaste.
      if (nv === 4 && !s.primera && q.est !== "atrapa" && q.est !== "persigue" && !((q.anda || 0) > 0.02) && ctx.muestraInq === undefined) { malla.position.set(x, 0, z); return; }
      if (nv === 4 && s.primera) { s.giro = q.giro; s.alza = 0; }
      const mov = q.anda || 0, caza = q.est === "persigue", atr = q.est === "atrapa";
      s.fase += mov * dt / (caza ? 1.35 : 0.92) * Math.PI;
      sua("anda", lim(mov / 1.0, 0, 1), dt, 0.15); sua("corre", caza && q.t > 0.5 ? 1 : 0, dt, 0.25); sua("alza", atr ? 1 : caza ? (nv === 6 ? 0 : q.t < 0.7 ? 0.2 : nv === 2 ? 0.7 : 0.88) : nv === 3 && q.oido > 0 && q.cas >= 0 ? 0.95 : nv === 4 && q.est === "acecha" ? 0.85 * lim((6.5 - (q.cerca || 9)) / 4.5, 0, 1) : 0, dt, atr ? 0.09 : 0.3);
      // Bajo un dintel se dobla
      let bajo = 0; const S = est.mapa.s, N = M.N; for (let i = -4; i <= 4; i++) for (let k = -4; k <= 4; k += 2) { const c = (Math.floor(z / 0.2) + i) * N + Math.floor(x / 0.2) + k; if (S[c] === 2) bajo = 1; }
      sua("toma", atr ? 1 : 0, dt, 0.12); sua("agacha", Math.max(bajo, nv === 2 ? 0.42 : 0), dt, 0.2); // en los túneles el techo le queda bajo
      sua("asoma", q.est === "asoma" ? 1 : 0, dt, 0.4);
      let gd = q.giro - s.giro; gd = Math.atan2(Math.sin(gd), Math.cos(gd)); s.giro += gd * (1 - Math.exp(-dt / 0.09));
      if ((s.ticT -= dt) < 0) { s.ticT = 0.8 + (est.paso * 7919 % 100) / 28; s.tic = ((est.paso * 104729 % 200) / 100 - 1) * 0.35; }
      s.tx += (s.tic - s.tx) * (1 - Math.exp(-dt / 0.05));
      const f = s.fase, sn = Math.sin(f), A = mz(0.36, 0.72, s.corre) * s.anda, res = Math.sin(T * 1.7) * 0.5 + 0.5;
      // piernas: cadera adelante y rodilla que se dobla al pasar
      const doble = (nv === 4 ? 0.07 : 0.20) + s.agacha * 0.62 + s.corre * 0.42 + s.alza * 0.22 + s.toma * 0.42, px = -doble * 0.45;   // cuánto se encorva
      const ab = 0.17 + s.agacha * 0.34 + s.corre * 0.2 + s.alza * 0.12;
      const pata = (o, l) => { const c = Math.sin(f + o), v = Math.cos(f + o); const mu = c * A + ab, ro = -(ab * 1.9 + Math.max(0, v) * mz(0.62, 1.25, s.corre) * s.anda); H["muslo" + l].rotation.set(mu - px, 0, (l === "I" ? 1 : -1) * 0.02); H["pierna" + l].rotation.x = ro; H["pie" + l].rotation.x = -(mu + ro) - Math.max(0, v) * 0.45 * s.anda * Math.max(0, -c + 0.3); return Math.cos(mu) * L1 + Math.cos(mu + ro) * L2 + 0.085; };
      const h = Math.max(pata(0, "I"), pata(Math.PI, "D"));
      const p = H.pelvis; p.position.set(Math.sin(f) * 0.022 * s.anda, h + 0.0, 0.03 + doble * 0.10); p.rotation.set(px, Math.sin(f) * 0.09 * s.anda, Math.sin(f) * 0.05 * s.anda);
      H.lumbar.rotation.set(-doble * 0.55 - res * 0.015, Math.sin(f + 0.4) * -0.08 * s.anda, 0.05 + s.asoma * 0.18); H.pecho.rotation.set(-doble * 0.45 + res * 0.02, Math.sin(f + 0.7) * -0.1 * s.anda, -0.03 + s.asoma * 0.16);
      H.cuello.rotation.set(doble * 0.5 - 0.12, 0, 0.12 + s.tx * 0.3);
      // la cabeza busca a quien tiene cerca
      let hx = 0, hy = 0; if (ojos) { const ang = Math.atan2(x - ojos.x, z - ojos.z) - s.giro; hy = lim(Math.atan2(Math.sin(ang), Math.cos(ang)), -1, 1) * (nv === 2 && q.est !== "persigue" && !atr ? 0 : nv === 6 ? 0.9 : q.est === "busca" || q.est === "ronda" ? 0.15 : 0.75); hx = lim(Math.atan2(ojos.y - 2.0, Math.hypot(ojos.x - x, ojos.z - z)), -0.7, 0.4); }
      H.cabeza.rotation.set(doble * 0.62 + hx * 0.7, hy, 0.2 * Math.sin(T * 0.6) + s.tx + s.asoma * 0.35);
      if (nv === 2 && !atr) { H.cabeza.rotation.y += Math.sin(T * 0.9) * 0.22 * (caza ? 0.2 : 1); H.cabeza.rotation.x -= 0.06; } // barre con la luz
      if (globo) { const v = atr ? 1 : lim(q.ve || 0, 0, 1); s.aire = (s.aire || 0) + (v - (s.aire || 0)) * (1 - Math.exp(-dt / 0.18)); uAire.value = s.aire; const k = 0.78 + 0.88 * s.aire, t = s.aire > 0.7 ? Math.sin(T * 41) * 0.012 * (s.aire - 0.7) : 0; globo.scale.set(k * (1 + t), k * (0.92 + 0.08 * s.aire - t), k * (1 + t)); globo.rotation.set(Math.sin(T * 1.9) * 0.06 - mov * 0.05, 0, Math.sin(T * 1.3) * 0.09 * (1.3 - s.aire)); } // se bambolea sobre el nudo
      for (const [l, sg, o] of [["I", 1, Math.PI], ["D", -1, 0]]) {
        const b = Math.sin(f + o) * mz(0.22, 0.35, s.corre) * s.anda, al = s.alza;
        H["brazo" + l].rotation.set(mz(0.12 + doble * 0.95 + b, 1.75 + doble * 0.85 + b * 0.5, al), 0, sg * mz(0.06, atr ? -0.22 : -0.06, al) + sg * 0.03 * res);
        H["ante" + l].rotation.set(mz(0.16 + Math.max(0, b) * 0.6, atr ? 0.35 : 0.55, al), 0, sg * mz(0, -0.05, al)); H["mano" + l].rotation.set(mz(0.12, atr ? -0.1 : -0.45, al), 0, sg * mz(0, 0.1, al));
        for (let k = 0; k < 5; k++) { const c = mz(0.22 + 0.10 * Math.sin(T * 1.3 + k * 1.7 + sg), atr ? 0.75 : 0.12 + 0.12 * Math.sin(T * 9 + k * 2), al), ap = (k - 1.5) * 0.09 * (1 + al); H["dedo" + k + l].rotation.set(k < 4 ? ap : 0, 0, -sg * c * (k < 4 ? 1 : 0.4)); H["punta" + k + l].rotation.set(0, 0, -sg * c * 1.2); }
      }
      s.sep = atr ? s.sep || 0 : 0;
      if (s.asoma > 0.05) { H.brazoI.rotation.x += s.asoma * 0.5; H.anteI.rotation.x += s.asoma * 0.9; }
      malla.position.set(x, 0, z); if (nv === 3) { // de pie al otro lado del agua; solo al atraparte sale de ella
        malla.layers.set(atr ? 0 : CAPA); const ag = Math.max(-0.75, Piscinas.altura(est, x, z)); malla.position.y = !atr ? ag : mz(ag - 1.9, Math.max(-Piscinas.fondo(est, x, z), ag - 0.62), lim(q.t / 0.28, 0, 1)); }
      if (nv === 6) { malla.position.set(x, 0, z); malla.rotation.y = s.giro; fondo.empuja(est, malla, H, x, z, s.giro, dt, T, atr); }
      s.primera = 0; if (atr && ojos) { const l = Math.hypot(x - ojos.x, z - ojos.z) || 1; malla.position.x += (x - ojos.x) / l * s.sep; malla.position.z += (z - ojos.z) / l * s.sep; } malla.rotation.y = s.giro; malla.receiveShadow = !atr;
      // De cerca la cara te sigue, sin importar cómo esté doblado el cuerpo
      // Encandilado: se encoge, da vuelta la cara y se la tapa con los brazos
      const lz = q.ciego > 0 ? 1 : 0; s.luz = (s.luz || 0) + (lz - (s.luz || 0)) * (1 - Math.exp(-dt / (lz ? 0.07 : 0.3))); if (s.luz > 0.01) { const w = s.luz, tb = Math.sin(T * 31) * 0.05 * w; H.brazoI.rotation.x = mz(H.brazoI.rotation.x, 1.85 + tb, w); H.brazoD.rotation.x = mz(H.brazoD.rotation.x, 1.65 - tb, w); H.anteI.rotation.x = mz(H.anteI.rotation.x, 1.55, w); H.anteD.rotation.x = mz(H.anteD.rotation.x, 1.75, w); H.brazoI.rotation.z += 0.28 * w; H.brazoD.rotation.z -= 0.28 * w; }
      const mi = Math.max(s.toma, caza ? s.corre * 0.85 : 0) * (1 - s.luz * 0.9); if (mi > 0.02 && ojos) { malla.updateMatrixWorld(true); H.cabeza.getWorldPosition(v1); mt.lookAt(ojos, v1, ARR); q1.setFromRotationMatrix(mt).multiply(GIR); H.cuello.getWorldQuaternion(q2).invert(); q1.premultiply(q2).multiply(q3.setFromAxisAngle(EJE, s.tx * 0.5 + 0.12 * Math.sin(T * 23) * s.toma)); H.cabeza.quaternion.slerp(q1, mi); }
      // Al atraparte se queda a la distancia en que la cara cabe entera; en un celular de pie, un poco más atrás.
      if (atr && ojos) { this.cara(v1); s.sep = lim(s.sep + (mz(0.80, 0.60, lim((ctx.camara.aspect - 0.5) / 0.7, 0, 1)) - 0.14 * lim(q.t / 1.6, 0, 1) - Math.hypot(v1.x - ojos.x, v1.z - ojos.z)) * (1 - Math.exp(-dt / 0.06)), 0, 0.75); }
    },
    // La lámpara, cuando la cabeza ya está en su sitio
    luz(est, dt, T, cam, des) {
      if (nv !== 2 || !malla.visible) return; malla.updateMatrixWorld(true); const q = est.inq; let v = Farolero.lampara({ ...q, fuera: false }); const L = ctx.lampara;
      if (des && v > 0) v *= q.est === "persigue" ? 0.86 + 0.14 * Math.sin(T * 47) * Math.sin(T * 31.3) : 0.95 + 0.05 * Math.sin(T * 11); lam += (v - lam) * (1 - Math.exp(-dt / (v > lam ? 0.16 : 0.045))); uLam.value = lam;
      H.cabeza.localToWorld(L.p.set(0, 0.19, -0.06)); H.cabeza.localToWorld(L.d.set(0, 0.13, -1.1)).sub(L.p); L.d.y = Math.min(L.d.y, 0) - 0.22; L.d.normalize(); L.i = lam;
      foco.position.copy(L.p).addScaledVector(L.d, 0.16); meta.position.copy(L.p).addScaledVector(L.d, 6); foco.intensity = 15 * lam * (q.est === "atrapa" ? 0.3 : 1); cerca.position.copy(L.p).addScaledVector(L.d, 0.35); cerca.intensity = (q.est === "atrapa" ? 0.35 : 0.8) * lam;
      v1.copy(cam.position).sub(L.p); const l = v1.length() || 1, fr = Math.max(0, v1.dot(L.d) / l), b = lam * (0.10 + 0.9 * Math.pow(fr, 3)) * (q.est === "atrapa" ? 0.12 : 1); halo.visible = b > 0.003; halo.position.copy(L.p).addScaledVector(v1, 0.2 / l); halo.scale.setScalar(0.5 + 0.45 * fr); halo.material.color.setRGB(1.5 * b, 0.8 * b, 0.27 * b);
    },
    // Dónde queda la cara, para el abrazo final
    cara(v) { return nv === 7 ? ctx.caraAve(v) : globo ? globo.localToWorld(v.set(0, 0.195, -0.13)) : H.cabeza.localToWorld(nv === 8 ? v.set(0, -0.10, -0.20) : v.set(0, nv === 4 ? 0.12 : 0.075, -0.13)); },
    suelta() { if (!malla) return; ctx.escena.remove(malla); malla.geometry.dispose(); },
  };
}
