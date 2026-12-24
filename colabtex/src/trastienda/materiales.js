/* Los materiales. Todos parten del material estándar de three (así reciben la
   linterna y su sombra) y suman la luz calculada del lugar, el reflejo de los
   tubos y la mugre. */
import * as THREE from "three";

export const COMUN = /* glsl */`
uniform vec4 uSec; uniform vec4 uNegro; uniform vec4 uInq; uniform sampler2D tPlanoD, tPlanoI, tTubos, tMugre, tSondas;
uniform float uN, uG, uK, uMal; uniform vec3 uOjos;
varying vec3 vMun; varying vec3 vNor;
const vec3 TUBO = vec3(1.0, .972, .86), REB = vec3(1.0, .885, .63);
vec4 secEn(vec3 p) { float d = distance(p.xz, uNegro.xy); return uSec * (1. - uNegro.w * smoothstep(uNegro.z, uNegro.z * .2, d)); }
vec3 irrad(vec4 D, vec4 I, vec3 p) { vec4 s = secEn(p); return uK * (dot(max(D, 0.), s) * TUBO + dot(max(I, 0.), s) * REB) + uOjos; }
void plano(vec3 p, float capa, out vec4 D, out vec4 I) {
  vec2 q = p.xz / .2 - .5; vec2 f = fract(q); ivec2 b = ivec2(floor(q)); D = I = vec4(0.); float w = 0.; int n = int(uN);
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    ivec2 c = clamp(b + ivec2(i, j), ivec2(0), ivec2(n - 1)); c.y += int(capa) * n; vec4 d = texelFetch(tPlanoD, c, 0);
    float k = (i == 0 ? 1. - f.x : f.x) * (j == 0 ? 1. - f.y : f.y); if (d.r < 0.) continue; k += 1e-4;
    D += d * k; I += texelFetch(tPlanoI, c, 0) * k; w += k;
  }
  if (w > 0.) { D /= w; I /= w; }
}
bool hayMuro(vec2 p) { return texelFetch(tPlanoD, ivec2(clamp(p / .2, vec2(0.), vec2(uN - 1.))), 0).r < 0.; }
vec4 sonda(vec3 p, vec3 n) {
  vec2 q = clamp(p.xz / .6, vec2(.5), vec2(uG - .5)); float c = clamp((p.y - .55) / 1.1, 0., 1.); vec3 m = n * n; vec4 o = vec4(0.);
  vec3 cara = vec3(n.x > 0. ? 1. : 3., n.y > 0. ? 4. : 5., n.z > 0. ? 0. : 2.); vec2 t = vec2(uG * 6., uG * 2.);
  for (int i = 0; i < 3; i++) { float x = (cara[i] * uG + q.x); o += m[i] * mix(texture2D(tSondas, vec2(x, q.y) / t), texture2D(tSondas, vec2(x, q.y + uG) / t), c); }
  return o;
}
vec3 irrSonda(vec3 p, vec3 n) { vec4 s = secEn(p) * sonda(p, n); return uK * (s.x + s.y + s.z + s.w) * mix(TUBO, REB, .62) + uOjos; }
/* Reflejo de los tubos: van en una trama fija, así que basta ver dónde pega el rayo en el cielo. */
vec3 brilloTubos(vec3 p, vec3 R, float rug) {
  if (R.y < .03 || p.y > 2.45) return vec3(0.); float t = (2.68 - p.y) / R.y; if (t > 16.) return vec3(0.); vec2 q = p.xz + R.xz * t;
  float an = rug * rug * t * 1.5 + .015; vec3 o = vec3(0.); vec4 s = secEn(vec3(q.x, 0., q.y));
  vec2 c0 = floor(vec2((q.x - 1.2) / 3., (q.y - .9) / 2.4) + .5);
  for (int k = 0; k < (an > .5 ? 5 : 1); k++) {
    vec2 c = c0 + (k == 0 ? vec2(0.) : k == 1 ? vec2(1., 0.) : k == 2 ? vec2(-1., 0.) : k == 3 ? vec2(0., 1.) : vec2(0., -1.));
    if (c.x < 0. || c.y < 0. || c.x > 31. || c.y > 63.) continue;
    vec2 d = abs(q - vec2(1.2 + c.x * 3., .9 + c.y * 2.4));
    float v = smoothstep(.6 + an, .6 - min(an, .6), d.x) * smoothstep(.3 + an, .3 - min(an, .3), d.y); if (v <= 0.) continue;
    o += v * dot(texelFetch(tTubos, ivec2(c), 0), s) * .72 / (.72 + 3.2 * an * an) * TUBO;
  }
  if (dot(o, o) > 0.) for (int i = 1; i < 7; i++) if (hayMuro(mix(p.xz, q, (float(i) - .4) / 6.6))) return vec3(0.);
  return o * uK * 9.5 * exp(-t * .06);
}
vec2 ambBRDF(float r, float nv) { vec4 q = r * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a = min(q.x * q.x, exp2(-9.28 * nv)) * q.x + q.y; return vec2(-1.04, 1.04) * a + q.zw; }
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// La mancha que crece en muros y cielo cuando él anda cerca (cercania.js)
float mancha(float m) { return smoothstep(.98 - uMal * .5, 1.12 - uMal * .5, m) * smoothstep(0., .2, uMal); }
float pie(vec3 p) { vec2 d = p.xz - uInq.xy; return 1. - uInq.z * .72 * exp(-dot(d, d) * 5.5) * smoothstep(.6, 0., p.y); }
`;
const FIN = /* glsl */`
#include <lights_fragment_end>
{ vec3 Vw = normalize(cameraPosition - vMun), gN = normalize(vNor);
  // De refilo el relieve chispea en vez de brillar: ahí el reflejo usa la cara lisa y se apaga un poco en los muros.
  float ref = smoothstep(.04, .5, abs(dot(gN, Vw))); vec3 Rw = reflect(-Vw, normalize(mix(gN, nMun, .12 + .88 * ref))); float nv = clamp(dot(nMun, Vw), 0., 1.);
  reflectedLight.indirectDiffuse += E * oc * diffuseColor.rgb * (1. - metalnessFactor) * RECIPROCAL_PI;
  vec3 f0 = mix(vec3(.04), diffuseColor.rgb, metalnessFactor); vec2 ab = ambBRDF(roughnessFactor, nv);
  vec3 br = E * RECIPROCAL_PI * .55 * REB; br += min(brilloTubos(vMun + nMun * .01, Rw, roughnessFactor), E * mix(26., 1.6, smoothstep(.22, .6, roughnessFactor))); // un rincón oscuro no puede chispear más que la luz que le llega
  reflectedLight.indirectSpecular += br * (f0 * ab.x + ab.y * mix(1., mix(.3, 1., ref), 1. - abs(gN.y))) * oc * espej; }
`;

export function crea(ctx) {
  const U = {
    uSec: { value: new THREE.Vector4(1, 1, 1, 1) }, uNegro: { value: new THREE.Vector4(0, 0, 1, 0) }, uInq: { value: new THREE.Vector4(0, 0, 0, 0) }, uK: { value: 1 }, uMal: { value: 0 }, uOjos: { value: new THREE.Vector3(0.0042, 0.0046, 0.0056) },
    tPlanoD: { value: null }, tPlanoI: { value: null }, tMuroD: { value: null }, tMuroI: { value: null }, tSondas: { value: null }, tTubos: { value: null }, uN: { value: 1 }, uG: { value: 1 }, uT: { value: 0 }, uEncima: { value: 1 },
  };
  const carg = new THREE.TextureLoader(), listas = [];
  const tex = (n, color) => { let si; listas.push(new Promise(r => { si = r; })); const t = carg.load(ctx.url("tex/" + n + ".webp"), si, undefined, si); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, ctx.render.capabilities.getMaxAnisotropy()); return t; };
  const X = { papelC: tex("papel_c", 1), papelN: tex("papel_n"), alfC: tex("alfombra_c", 1), alfN: tex("alfombra_n"), cieC: tex("cielo_c", 1), cieN: tex("cielo_n"), mugre: tex("mugre"), pintura: tex("pintura"), carton: tex("carton"), madera: tex("madera") };
  U.tMugre = { value: X.mugre };

  // `cuerpo`: deja diffuseColor, rug, nMun, E, oc y espej. Va antes de las luces.
  function hecho(base, { vert = "", decl = "", cuerpo, extra = {}, vertPos = "" }) {
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, ...base });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, extra);
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMun; varying vec3 vNor;\n" + vert)
        .replace("#include <project_vertex>", `#include <project_vertex>
          { vec4 pw = vec4(transformed, 1.); vec3 nw = objectNormal;
          #ifdef USE_INSTANCING
            pw = instanceMatrix * pw; nw = mat3(instanceMatrix) * nw;
          #endif
          vMun = (modelMatrix * pw).xyz; vNor = normalize(mat3(modelMatrix) * nw); }
          ${vertPos}`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\n" + COMUN + decl)
        .replace("#include <map_fragment>", `float rug = .8, met = 0., oc = 1., espej = 1.; vec3 nMun = normalize(vNor), E = vec3(0.);\n${cuerpo}`)
        .replace("#include <roughnessmap_fragment>", "{ vec3 dn = fwidth(nMun); rug = sqrt(min(1., rug * rug + min(.35, 1.2 * dot(dn, dn)))); } float roughnessFactor = clamp(rug, .08, 1.);").replace("#include <metalnessmap_fragment>", "float metalnessFactor = met;")
        .replace("#include <normal_fragment_maps>", "normal = normalize((viewMatrix * vec4(nMun, 0.)).xyz);")
        .replace("#include <lights_fragment_end>", FIN);
    };
    m.customProgramCacheKey = () => cuerpo + vert + vertPos;
    return m;
  }

  const muro = hecho({}, {
    vert: "attribute vec2 aLuz; attribute vec2 aPlano; varying vec2 vLuz; varying vec2 vPlano;\n", vertPos: "vLuz = aLuz; vPlano = aPlano;",
    decl: "uniform sampler2D tPapC, tPapN, tMuroD, tMuroI; varying vec2 vLuz; varying vec2 vPlano;\n", extra: { tPapC: { value: X.papelC }, tPapN: { value: X.papelN } },
    cuerpo: /* glsl */`
      vec2 u = vPlano / 1.2; vec4 c = texture2D(tPapC, u); vec3 n = texture2D(tPapN, u).xyz; vec2 g = vec2(vPlano.x * .25 + floor(vNor.x * 3. + vNor.z * 7. + .5) * .37, vPlano.y * .25);
      vec3 mu = texture2D(tMugre, g).rgb; float mu2 = texture2D(tMugre, g * .37 + .21).r; float alt = vPlano.y;
      float hum = clamp(mu.r * .9 + mu2 * .8 - .1, 0., 1.); float baj = smoothstep(.75, .0, alt - mu.b * .5) ; float cho = mu.g * smoothstep(.2, 2.6, alt);
      c.rgb *= mix(vec3(1.), vec3(.62, .52, .36), hum * .75); c.rgb *= mix(vec3(1.), vec3(.60, .50, .36), cho * .6); c.rgb *= mix(vec3(1.), vec3(.58, .52, .42), baj * .55); c.rgb *= .93 + .14 * mu.b;
      float ma = mancha(mu.r * .4 + mu2 * .55 + mu.b * .35 + .12 * (1. - alt / 2.7)); c.rgb *= mix(vec3(1.), vec3(.20, .17, .12), ma * .85);
      diffuseColor = vec4(c.rgb, 1.); rug = clamp(n.b - hum * .18 - cho * .16 - ma * .3, .3, 1.);
      vec3 T = normalize(cross(vec3(0., 1., 0.), nMun)); vec2 r = (n.xy * 2. - 1.) * (1. + hum * .6); nMun = normalize(nMun + T * r.x + vec3(0., 1., 0.) * r.y);
      E = irrad(texture2D(tMuroD, vLuz), texture2D(tMuroI, vLuz), vMun) * (.62 + .38 * smoothstep(0., .22, alt)) * pie(vMun);` });

  const zocalo = hecho({}, {
    vert: "attribute vec2 aLuz; varying vec2 vLuz;\n", vertPos: "vLuz = aLuz;", decl: "uniform sampler2D tMuroD, tMuroI; varying vec2 vLuz;\n",
    cuerpo: /* glsl */`float s = texture2D(tMugre, vMun.xz * .31 + vMun.y).b; diffuseColor = vec4(vec3(.30, .235, .13) * (.7 + .6 * s), 1.); rug = .42 + .2 * s;
      E = irrad(texture2D(tMuroD, vLuz), texture2D(tMuroI, vLuz), vMun) * (vMun.y > 1. ? 1. : .8) * pie(vMun);` });

  const piso = hecho({}, {
    decl: "uniform sampler2D tAlfC, tAlfN;\n", extra: { tAlfC: { value: X.alfC }, tAlfN: { value: X.alfN } },
    cuerpo: /* glsl */`
      vec2 u = vMun.xz / .9, w = vMun.zx / 1.37 + .3; float a = texture2D(tMugre, vMun.xz * .083).r, b = texture2D(tMugre, vMun.zx * .19 + .4).r, fi = texture2D(tMugre, vMun.xz * .6).b;
      vec4 c = texture2D(tAlfC, u); vec3 n = texture2D(tAlfN, u).xyz; c.rgb = mix(c.rgb, texture2D(tAlfC, w).rgb, .35);
      float moj = smoothstep(.30, .62, a + b * .45 + (fi - .5) * .35), charco = smoothstep(.72, .95, a + b * .4 + (fi - .5) * .2);
      c.rgb *= mix(vec3(1.), vec3(.40, .35, .28), moj * .85); c.rgb *= mix(vec3(1.), vec3(.55), charco); c.rgb *= .84 + .32 * fi;
      vec4 D, I; plano(vMun, 0., D, I); 
      diffuseColor = vec4(c.rgb, 1.); rug = mix(n.b, .44, moj); rug = mix(rug, .17, charco);
      vec2 r = (n.xy * 2. - 1.) * mix(1., .42, moj) * mix(1., .10, charco); nMun = normalize(vec3(r.x, 1., -r.y)); espej = mix(.35, 1., moj);
      E = irrad(D, I, vMun) * pie(vMun);` });

  const cielo = hecho({}, {
    decl: "uniform sampler2D tCieC, tCieN;\n", extra: { tCieC: { value: X.cieC }, tCieN: { value: X.cieN } },
    cuerpo: /* glsl */`
      vec2 id = floor(vMun.xz / .6), u = vMun.xz / 1.2; vec4 c = texture2D(tCieC, u); vec3 n = texture2D(tCieN, u).xyz; vec2 en = fract(vMun.xz / .6);
      float a = texture2D(tMugre, vMun.xz * .13 + .5).r, b = texture2D(tMugre, vMun.xz * .41).r, fi = texture2D(tMugre, vMun.zx * .5).b; float h = h12(id);
      float man = smoothstep(.25, .8, a * (.5 + h)) ; float an = smoothstep(.12, .3, b) * smoothstep(.7, .4, b);
      c.rgb *= .88 + .14 * h; c.rgb *= mix(vec3(1.), vec3(.56, .43, .25), man * .72 + an * .22 * step(.6, h)); c.rgb *= .9 + .2 * fi; c.rgb *= mix(vec3(1.), vec3(.24, .19, .12), mancha(a * .55 + b * .4 + fi * .35) * .8);
      float bor = max(abs(en.x - .5), abs(en.y - .5)); 
      vec4 D, I; plano(vMun, 1., D, I); diffuseColor = vec4(c.rgb * vec3(1., .97, .87), 1.); rug = n.b;
      vec2 r = n.xy * 2. - 1. + (h12(id + 9.) - .5) * .03; nMun = normalize(vec3(r.x, vNor.y > 0. ? 1. : -1., -r.y));
      E = irrad(D, I, vMun); if (h12(id + 31.) < .007 && bor < .475) { diffuseColor.rgb *= .015; E *= .25; }` });

  const PAL = /* glsl */`
    const vec3 PAL[8] = vec3[8](vec3(.40, .385, .30), vec3(.44, .30, .165), vec3(.34, .205, .10), vec3(.74, .73, .67), vec3(.17, .125, .065), vec3(.09, .088, .082), vec3(.56, .55, .52), vec3(.72, .69, .58));
    const vec3 RUM[8] = vec3[8](vec3(.46, 0., 0.), vec3(.9, 0., 1.), vec3(.5, 0., 2.), vec3(.42, 0., 0.), vec3(.95, 0., 1.), vec3(.62, 0., 0.), vec3(.36, 1., 0.), vec3(.88, 0., 1.));\n`;
  const objeto = (encima) => hecho({}, {
    vert: "attribute vec3 aCol; attribute vec3 aTinte; varying vec3 vCol; varying vec3 vTin; varying vec3 vLoc; varying vec3 vNl; varying float vSem;\n" + (encima ? "uniform float uEncima;\n" : ""),
    vertPos: `vCol = aCol; vTin = aTinte; vLoc = position; vNl = normal; vSem = 0.;
      #ifdef USE_INSTANCING
        vSem = fract(instanceMatrix[3].x * 1.37 + instanceMatrix[3].z * 2.11);
      #endif
      ${encima ? "gl_Position.z = (gl_Position.z / gl_Position.w * .04 - .96) * gl_Position.w;" : ""}`,
    decl: PAL + "uniform sampler2D tPin, tCar, tMad; varying vec3 vCol; varying vec3 vTin; varying vec3 vLoc; varying vec3 vNl; varying float vSem;\n",
    extra: { tPin: { value: X.pintura }, tCar: { value: X.carton }, tMad: { value: X.madera } },
    cuerpo: /* glsl */`
      int k = int(vCol.g * 255. / 32.); vec3 w = pow(abs(vNl), vec3(4.)); w /= w.x + w.y + w.z; vec3 q = vLoc * 1.1 + vSem * 7.; vec3 R = RUM[k], d;
      if (R.z > 1.5) d = texture2D(tMad, q.zx * vec2(1.3, .8)).rgb * w.y + texture2D(tMad, q.xy).rgb * w.z + texture2D(tMad, q.zy).rgb * w.x;
      else if (R.z > .5) d = texture2D(tCar, q.xz * 1.6).rgb * w.y + texture2D(tCar, q.xy * 1.6).rgb * w.z + texture2D(tCar, q.zy * 1.6).rgb * w.x;
      else d = texture2D(tPin, q.xz).rgb * w.y + texture2D(tPin, q.xy).rgb * w.z + texture2D(tPin, q.zy).rgb * w.x;
      vec3 c = PAL[k] * (vCol.b * 2.) * (.35 + 1.3 * d.r); if (k == 0 || k == 4) c *= mix(vec3(1.), vTin, 1.); 
      if (k == 0) { // óxido que sube del piso, chorrea del borde y se asoma en las picaduras
        vec2 ug = vec2(vMun.x + vMun.z, vMun.y); vec3 m1 = texture2D(tMugre, ug * .55 + vSem).rgb, m2 = texture2D(tMugre, vec2(ug.x * 1.7, ug.y * .35) + vSem * 3.).rgb;
        float ox = smoothstep(.50, .80, m1.b * .55 + d.g * .25 + smoothstep(.42, .0, vMun.y) * .38 + m2.g * .30); c *= .72 + .4 * m1.b; c = mix(c, vec3(.17, .085, .035) * (.6 + .9 * m2.b), ox * .82); d.g += ox * .7; }
      float pol = smoothstep(.35, .95, nMun.y) * .35; c = mix(c, vec3(.30, .26, .17), pol * .5);
      diffuseColor = vec4(c, 1.); rug = clamp(R.x + (d.g - .5) * .5 + pol * .25, .12, 1.); met = R.y * (1. - pol * .5); oc = vCol.r;
      E = irrSonda(vMun + nMun * .12, nMun) * pie(vMun);` });

  const tuboMat = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `attribute vec2 aSec; varying vec2 vSec; varying vec2 vUv; varying vec3 vMun; varying vec3 vNor; void main() { vUv = uv; vSec = aSec; vNor = vec3(0., -1., 0.); vec4 p = modelMatrix * instanceMatrix * vec4(position, 1.); vMun = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: COMUN + /* glsl */`varying vec2 vSec; varying vec2 vUv; 
      void main() { vec4 s = secEn(vMun); int k = int(vSec.x + .5); float on = vSec.y * (k == 0 ? s.x : k == 1 ? s.y : k == 2 ? s.z : s.w);
        float t = exp(-pow((abs(vUv.y - .5) - .23) / .085, 2.)); float fin = smoothstep(.0, .06, vUv.x) * smoothstep(1., .94, vUv.x);
        vec2 pr = abs(fract(vUv * vec2(96., 46.)) - .5); float pris = mix(.84 + .32 * max(pr.x, pr.y), .95, smoothstep(.2, .6, max(fwidth(vUv.x) * 96., fwidth(vUv.y) * 46.))); float muj = texture2D(tMugre, vUv * .4 + vMun.xz * .3).b;
        vec4 D, I; plano(vMun, 1., D, I); vec3 lej = irrad(D, I, vMun) * .2;
        vec3 c = TUBO * uK * on * (3.6 + 9.5 * t * fin) * pris * (.8 + .4 * muj) + lej * vec3(.9, .88, .78) * pris * .7; gl_FragColor = vec4(c, 1.); }`,
  });
  tuboMat.uniforms = { ...U };
  return { U, X, muro, zocalo, piso, cielo, objeto: objeto(false), enMano: objeto(true), tubo: tuboMat, hecho, listo: Promise.all(listas) };
}
