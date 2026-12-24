/* Los materiales. Todos parten del material estándar de three (así reciben la
   linterna y su sombra) y suman la luz calculada del lugar, el reflejo de los
   tubos y la mugre. */
import * as THREE from "three";

export const COMUN = /* glsl */`
uniform vec4 uSec; uniform vec4 uNegro; uniform vec4 uInq; uniform sampler2D tPlanoD, tPlanoI, tTubos, tMugre, tSondas;
uniform float uN, uG, uK, uMal, uTecho, uAgua, uT; uniform vec3 uOjos, uTubo, uReb; uniform vec2 uTam;
varying vec3 vMun; varying vec3 vNor;
#define TUBO uTubo
#define REB uReb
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
  if (R.y < .03 || p.y > uTecho - .25) return vec3(0.); float t = (uTecho - .02 - p.y) / R.y; if (t > 16.) return vec3(0.); vec2 q = p.xz + R.xz * t;
  float an = rug * rug * t * 1.5 + .015; vec3 o = vec3(0.); vec4 s = secEn(vec3(q.x, 0., q.y));
  vec2 c0 = floor(vec2((q.x - 1.2) / 3., (q.y - .9) / 2.4) + .5);
  for (int k = 0; k < (an > .5 ? 5 : 1); k++) {
    vec2 c = c0 + (k == 0 ? vec2(0.) : k == 1 ? vec2(1., 0.) : k == 2 ? vec2(-1., 0.) : k == 3 ? vec2(0., 1.) : vec2(0., -1.));
    if (c.x < 0. || c.y < 0. || c.x > 31. || c.y > 63.) continue;
    vec2 d = abs(q - vec2(1.2 + c.x * 3., .9 + c.y * 2.4));
    float v = smoothstep(uTam.x + an, uTam.x - min(an, uTam.x), d.x) * smoothstep(uTam.y + an, uTam.y - min(an, uTam.y), d.y); if (v <= 0.) continue;
    o += v * dot(texelFetch(tTubos, ivec2(c), 0), s) * .72 / (.72 + 3.2 * an * an) * TUBO;
  }
  if (dot(o, o) > 0.) for (int i = 1; i < 7; i++) if (hayMuro(mix(p.xz, q, (float(i) - .4) / 6.6))) return vec3(0.);
  return o * uK * 9.5 * exp(-t * .06);
}
vec2 ambBRDF(float r, float nv) { vec4 q = r * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float a = min(q.x * q.x, exp2(-9.28 * nv)) * q.x + q.y; return vec2(-1.04, 1.04) * a + q.zw; }
float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// La mancha que crece en muros y cielo cuando él anda cerca (cercania.js)
float mancha(float m) { return smoothstep(.98 - uMal * .5, 1.12 - uMal * .5, m) * smoothstep(0., .2, uMal); }
// El agua del nivel 3: lo que se come de la luz, y el dibujo que hace en el fondo y en el cielo. Sin agua, uAgua = -9.
float red(vec2 q) { vec2 i = q; float c = 0.; for (int n = 1; n < 4; n++) { float t = uT * (1.2 - .35 * float(n)); i = q + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x)); c += 1. / length(vec2(q.x / (sin(i.x + t) / .0062), q.y / (cos(i.y + t) / .0062))); } c = 1.17 - pow(c / 3., 1.4); return clamp(pow(abs(c), 8.), 0., 3.); }
float caustica(vec3 p) { if (uAgua < -5.) return 1.; float h = uAgua - p.y; vec2 q = mod((p.xz + p.y * vec2(.35, .2)) * 2.6, 6.2831) - 250.; return h > 0. ? .72 + 1.1 * red(q) * smoothstep(0., .25, h) : 1. + (.55 * red(q * .55) - .16) * exp(h * .55); }
vec3 comeAgua(vec3 p) { float h = uAgua - p.y; if (h <= 0.) return vec3(1.); float l = cameraPosition.y > uAgua ? h / max(.3, normalize(cameraPosition - p).y) : distance(cameraPosition, p); return exp(-vec3(.70, .17, .13) * l); }
float pie(vec3 p) { vec2 d = p.xz - uInq.xy; return 1. - uInq.z * .72 * exp(-dot(d, d) * 5.5) * smoothstep(.6, 0., p.y); }
`;
const FIN = /* glsl */`
#include <lights_fragment_end>
{ vec3 Vw = normalize(cameraPosition - vMun), gN = normalize(vNor);
  // De refilo el relieve chispea en vez de brillar: ahí el reflejo usa la cara lisa y se apaga un poco en los muros.
  float ref = smoothstep(.04, .5, abs(dot(gN, Vw))); vec3 Rw = reflect(-Vw, normalize(mix(gN, nMun, .12 + .88 * ref))); float nv = clamp(dot(nMun, Vw), 0., 1.);
  E *= caustica(vMun); reflectedLight.indirectDiffuse += E * oc * diffuseColor.rgb * (1. - metalnessFactor) * RECIPROCAL_PI;
  vec3 f0 = mix(vec3(.04), diffuseColor.rgb, metalnessFactor); vec2 ab = ambBRDF(roughnessFactor, nv);
  vec3 br = E * RECIPROCAL_PI * .55 * REB; br += min(brilloTubos(vMun + nMun * .01, Rw, roughnessFactor), E * mix(26., 1.6, smoothstep(.22, .6, roughnessFactor))); // un rincón oscuro no puede chispear más que la luz que le llega
  reflectedLight.indirectSpecular += br * (f0 * ab.x + ab.y * mix(1., mix(.3, 1., ref), 1. - abs(gN.y))) * oc * espej;
  if (vMun.y < uAgua) { vec3 ca = comeAgua(vMun); reflectedLight.directDiffuse *= ca; reflectedLight.directSpecular *= ca * .15; reflectedLight.indirectSpecular *= ca * .1; reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * ca + (1. - ca) * vec3(.010, .075, .085) * (E + .02); } }
`;

export function crea(ctx) {
  const U = {
    uSec: { value: new THREE.Vector4(1, 1, 1, 1) }, uNegro: { value: new THREE.Vector4(0, 0, 1, 0) }, uInq: { value: new THREE.Vector4(0, 0, 0, 0) }, uK: { value: 1 }, uMal: { value: 0 }, uOjos: { value: new THREE.Vector3(0.0042, 0.0046, 0.0056) },
    tPlanoD: { value: null }, tPlanoI: { value: null }, tMuroD: { value: null }, tMuroI: { value: null }, tSondas: { value: null }, tTubos: { value: null }, uN: { value: 1 }, uG: { value: 1 }, uT: { value: 0 }, uTecho: { value: 2.7 }, uAgua: { value: -9 }, uTubo: { value: new THREE.Vector3(1, .972, .86) }, uReb: { value: new THREE.Vector3(1, .885, .63) }, uTam: { value: new THREE.Vector2(.6, .3) }, uEncima: { value: 1 },
  };
  const carg = new THREE.TextureLoader(), listas = [];
  const tex = (n, color) => { let si; listas.push(new Promise(r => { si = r; })); const t = carg.load(ctx.url("tex/" + n + ".webp"), si, undefined, si); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, ctx.render.capabilities.getMaxAnisotropy()); return t; };
  const X = { papelC: tex("papel_c", 1), papelN: tex("papel_n"), alfC: tex("alfombra_c", 1), alfN: tex("alfombra_n"), cieC: tex("cielo_c", 1), cieN: tex("cielo_n"), hormC: tex("hormigon_c", 1), hormN: tex("hormigon_n"), mugre: tex("mugre"), pintura: tex("pintura"), carton: tex("carton"), madera: tex("madera") };
  U.tMugre = { value: X.mugre };

  // `cuerpo`: deja diffuseColor, rug, nMun, E, oc y espej. Va antes de las luces.
  function hecho(base, { vert = "", decl = "", cuerpo, extra = {}, vertPos = "" }, final) {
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
        .replace("#include <lights_fragment_end>", FIN); if (final) s.fragmentShader = s.fragmentShader.replace("#include <dithering_fragment>", final);
    };
    m.customProgramCacheKey = () => cuerpo + vert + vertPos + (final || "");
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
        if (uTam.y < .2) { t = exp(-pow((vUv.y - .5) / .30, 2.)); on *= 1.5; }
        vec3 c = TUBO * uK * on * (3.6 + 9.5 * t * fin) * pris * (.8 + .4 * muj) + lej * vec3(.9, .88, .78) * pris * .7; gl_FragColor = vec4(c, 1.); }`,
  });
  tuboMat.uniforms = { ...U };

  /* --- nivel 2: hormigón de encofrado, mojado y con óxido --- */
  const HOR = { tHorC: { value: X.hormC }, tHorN: { value: X.hormN } }, DHOR = "uniform sampler2D tHorC, tHorN;\n", VMU = "attribute vec2 aLuz; attribute vec2 aPlano; varying vec2 vLuz; varying vec2 vPlano;\n", PMU = "vLuz = aLuz; vPlano = aPlano;", DMU = "uniform sampler2D tMuroD, tMuroI; varying vec2 vLuz; varying vec2 vPlano;\n";
  const muro2 = () => hecho({}, { vert: VMU, vertPos: PMU, decl: DHOR + DMU, extra: HOR, cuerpo: /* glsl */`
      float cara = floor(vNor.x * 3. + vNor.z * 7. + .5) * .37; vec2 u = vPlano / 2.4 + vec2(cara, 0.); vec4 c = texture2D(tHorC, u); vec3 n = texture2D(tHorN, u).xyz; float alt = vPlano.y;
      vec2 g = vec2(vPlano.x * .25 + cara, alt * .25); vec3 mu = texture2D(tMugre, g).rgb; float mu2 = texture2D(tMugre, g * .37 + .21).r, me = texture2D(tMugre, g * 3.1).b;
      // franja ocre descascarada, a la altura de la mano
      float fr = smoothstep(.98, .985, alt) * smoothstep(1.245, 1.24, alt), pe = smoothstep(.36, .46, me + mu.b * .4 - mu2 * .35); c.rgb = mix(c.rgb, vec3(.50, .31, .07) * (.7 + .6 * me), fr * pe * .8);
      float cho = mu.g * smoothstep(.1, 2.3, alt), hum = clamp(mu.r + mu2 * .8 - .15, 0., 1.), baj = smoothstep(.55, .0, alt - mu.b * .45);
      c.rgb *= mix(vec3(1.), vec3(.40, .37, .33), max(hum * .8, baj * .85)); c.rgb = mix(c.rgb, c.rgb * vec3(1.0, .50, .24), cho * smoothstep(.4, .7, mu2 + mu.b * .3) * .9); c.rgb *= mix(1., .6, cho);
      float ma = mancha(mu.r * .4 + mu2 * .55 + mu.b * .35 + .12 * alt / 2.7); c.rgb *= mix(1., .16, ma * .9); // hollín
      diffuseColor = vec4(c.rgb * .92, 1.); float mj = max(max(hum * .8, baj), cho); rug = mix(n.b, .30, mj * .8);
      vec3 T = normalize(cross(vec3(0., 1., 0.), nMun)); vec2 r = (n.xy * 2. - 1.) * mix(.36, .22, mj); nMun = normalize(nMun + T * r.x + vec3(0., 1., 0.) * r.y);
      E = irrad(texture2D(tMuroD, vLuz), texture2D(tMuroI, vLuz), vMun) * (.6 + .4 * smoothstep(0., .25, alt)) * (.75 + .25 * smoothstep(0., .22, uTecho - alt)) * pie(vMun);` });
  const zocalo2 = () => hecho({}, { vert: "attribute vec2 aLuz; varying vec2 vLuz;\n", vertPos: "vLuz = aLuz;", decl: "uniform sampler2D tMuroD, tMuroI; varying vec2 vLuz;\n",
    cuerpo: /* glsl */`float s = texture2D(tMugre, vMun.xz * .5 + vMun.y).b; diffuseColor = vec4(vec3(.17, .16, .145) * (.6 + .8 * s), 1.); rug = .5 + .25 * s; E = irrad(texture2D(tMuroD, vLuz), texture2D(tMuroI, vLuz), vMun) * .75 * pie(vMun);` });
  const piso2 = () => hecho({}, { decl: DHOR, extra: HOR, cuerpo: /* glsl */`
      vec2 u = vMun.zx / 1.9; float a = texture2D(tMugre, vMun.xz * .083).r, b = texture2D(tMugre, vMun.zx * .19 + .4).r, fi = texture2D(tMugre, vMun.xz * .6).b, gr = texture2D(tMugre, vMun.zx * 2.3).b;
      vec4 c = texture2D(tHorC, u); c.rgb = mix(c.rgb, texture2D(tHorC, vMun.xz / 3.1 + .3).rgb, .5); vec3 n = texture2D(tHorN, u).xyz;
      float moj = smoothstep(.10, .45, a + b * .5 + (fi - .5) * .4), charco = smoothstep(.52, .66, a + b * .5 + (fi - .5) * .16);
      c.rgb *= (.55 + .5 * fi) * (.75 + .5 * gr); c.rgb *= mix(vec3(1.), vec3(.42, .39, .35), moj); c.rgb *= mix(1., .5, charco);
      vec4 D, I; plano(vMun, 0., D, I); diffuseColor = vec4(c.rgb, 1.); rug = mix(mix(n.b, .42, moj), .085, charco);
      vec2 r = (n.xy * 2. - 1.) * mix(.7, .4, moj) * (1. - charco); r += charco * .010 * vec2(sin(vMun.x * 19. + uT * 1.3 + 3. * fi), cos(vMun.z * 17. - uT * 1.1 + 3. * gr)); nMun = normalize(vec3(r.x, 1., -r.y)); espej = mix(.5, 1., moj);
      E = irrad(D, I, vMun) * pie(vMun);` });
  const cielo2 = () => hecho({}, { decl: DHOR, extra: HOR, cuerpo: /* glsl */`
      vec2 u = vMun.xz / 2.4 + .37; vec4 c = texture2D(tHorC, u); vec3 n = texture2D(tHorN, u).xyz; float a = texture2D(tMugre, vMun.xz * .13 + .5).r, b = texture2D(tMugre, vMun.xz * .41).r, fi = texture2D(tMugre, vMun.zx * .5).b;
      c.rgb *= (.6 + .5 * fi) * mix(1., .45, smoothstep(.2, .8, a)); c.rgb = mix(c.rgb, c.rgb * vec3(1.1, .62, .34), smoothstep(.35, .75, b) * .7); c.rgb *= mix(1., .15, mancha(a * .55 + b * .4 + fi * .35) * .9);
      vec4 D, I; plano(vMun, 1., D, I); diffuseColor = vec4(c.rgb * .8, 1.); rug = n.b; vec2 r = (n.xy * 2. - 1.) * .6; nMun = normalize(vec3(r.x, vNor.y > 0. ? 1. : -1., -r.y)); E = irrad(D, I, vMun);` });

  /* --- nivel 3: azulejo. Se dibuja por fórmula: siempre nítido y sin textura --- */
  const AZU = /* glsl */`
    // x: fragüe, y: número al azar de la palmeta; ladeo: cada una quedó puesta apenas torcida
    vec2 azulejo(vec2 p, float l, float w, out vec2 ladeo, out vec2 canto) {
      vec2 q = p / l, id = floor(q), f = fract(q) - .5; vec2 d = (.5 - abs(f)) * l; vec2 fw = fwidth(p) * .75 + 1e-5; float lej = clamp(1.6 - max(fw.x, fw.y) / l * 4., 0., 1.);
      vec2 g = 1. - smoothstep(vec2(w) - fw, vec2(w) + fw, d); float fr = mix(2. * w / l * 1.6, max(g.x, g.y), lej); float a = h12(id + 17.), b = h12(id.yx + 51.); ladeo = (vec2(a, b) - .5) * .028 * lej;
      canto = sign(f) * smoothstep(w * 2.6, w, d) * .55 * lej; return vec2(fr, mix(.5, a, lej)); }\n`;
  const muro3 = () => hecho({}, { vert: VMU, vertPos: PMU, decl: DMU + AZU, cuerpo: /* glsl */`
      float alt = vPlano.y, cara = floor(vNor.x * 3. + vNor.z * 7. + .5) * .37; vec2 la, ca, g = vec2(vPlano.x * .25 + cara, alt * .25); vec3 mu = texture2D(tMugre, g).rgb; float mu2 = texture2D(tMugre, g * .37 + .21).r, me = texture2D(tMugre, g * 3.7).b; vec2 z = azulejo(vPlano, .15, .0022, la, ca); vec2 id = floor(vPlano / .15);
      float banda = step(9., id.y) * step(id.y, 9.) + step(1., id.y) * step(id.y, 1.); float dam = mod(id.x + id.y, 2.);
      vec3 c = vec3(.70, .76, .735) * (.93 + .12 * z.y); c = mix(c, vec3(.055, .20, .27) * (.75 + .5 * z.y), banda); c = mix(c, vec3(.42, .62, .62), step(.965, z.y) * .5 * dam);
      float falta = step(.9965, h12(id + 77.)); c = mix(c, vec3(.36, .33, .28) * (.6 + .7 * me), falta);
      vec3 fra = vec3(.42, .40, .35) * (.55 + .6 * me); c = mix(c, fra, z.x * (1. - falta)); float cho = mu.g * smoothstep(.2, 3., alt), hum = clamp(mu.r + mu2 * .7 - .2, 0., 1.), baj = smoothstep(.5, 0., alt - mu.b * .4);
      c *= mix(vec3(1.), vec3(.55, .56, .42), hum * .55); c *= mix(vec3(1.), vec3(.52, .46, .32), cho * .55); c *= mix(vec3(1.), vec3(.42, .47, .36), baj * .6);
      float ma = mancha(mu.r * .4 + mu2 * .55 + mu.b * .35 + .1 * (1. - alt / 3.9)); c *= mix(vec3(1.), vec3(.12, .15, .12), ma * .85);
      diffuseColor = vec4(c, 1.); rug = mix(.10 + .10 * me + hum * .12 + ma * .3, .8, max(z.x, falta));
      vec3 T = normalize(cross(vec3(0., 1., 0.), nMun)); vec2 r = (la + ca) * (1. - falta) + falta * (vec2(me, mu.b) - .5) * .8; nMun = normalize(nMun + T * r.x + vec3(0., 1., 0.) * r.y);
      E = irrad(texture2D(tMuroD, vLuz), texture2D(tMuroI, vLuz), vMun) * (.7 + .3 * smoothstep(0., .22, alt)) * pie(vMun);` });
  const zocalo3 = () => hecho({}, { vert: "attribute vec2 aLuz; varying vec2 vLuz;\n", vertPos: "vLuz = aLuz;", decl: "uniform sampler2D tMuroD, tMuroI; varying vec2 vLuz;\n",
    cuerpo: /* glsl */`float s = texture2D(tMugre, vMun.xz * .31 + vMun.y).b; diffuseColor = vec4(vec3(.055, .17, .23) * (.7 + .6 * s), 1.); rug = .16 + .2 * s; E = irrad(texture2D(tMuroD, vLuz), texture2D(tMuroI, vLuz), vMun) * .85 * pie(vMun);` });
  const piso3 = () => hecho({}, { decl: AZU, cuerpo: /* glsl */`
      vec2 la, ca; float fondo = step(vMun.y, -.4); vec2 z = azulejo(vMun.xz, fondo > .5 ? .15 : .05, fondo > .5 ? .0022 : .0014, la, ca); float a = texture2D(tMugre, vMun.xz * .083).r, b = texture2D(tMugre, vMun.zx * .19 + .4).r, fi = texture2D(tMugre, vMun.xz * .6).b, me = texture2D(tMugre, vMun.zx * 2.1).b;
      vec3 c = fondo > .5 ? vec3(.52, .74, .74) * (.92 + .14 * z.y) : mix(vec3(.62, .62, .55), vec3(.40, .52, .52), step(.72, z.y)) * (.86 + .2 * z.y); c = mix(c, vec3(.34, .33, .29) * (.6 + .6 * me), z.x);
      float su = smoothstep(.15, .8, a + b * .5); c *= mix(vec3(1.), vec3(.50, .50, .38), su * .7) * (.86 + .28 * fi); float moj = smoothstep(.12, .42, a + b * .6 + (fi - .5) * .5), charco = smoothstep(.5, .62, a + b * .5 + (fi - .5) * .16) * (1. - fondo);
      c *= mix(1., .72, moj) * mix(1., .8, charco); vec4 D, I; plano(vMun, 0., D, I); diffuseColor = vec4(c, 1.); rug = mix(mix(.42, .16, moj), .05, charco); rug = mix(rug, .8, z.x * (1. - charco) * .7);
      vec2 r = (la * .7 + ca) * (1. - charco) + charco * .006 * vec2(sin(vMun.x * 19. + uT * 1.3), cos(vMun.z * 17. - uT)); nMun = normalize(vec3(r.x, 1., r.y)); E = irrad(D, I, vMun) * mix(1., .72, fondo) * pie(vMun);` });
  const poza = () => hecho({}, { decl: AZU, cuerpo: /* glsl */`
      vec2 la, ca, pl = vec2(abs(vNor.x) > .5 ? vMun.z : vMun.x, vMun.y + .8); vec2 z = azulejo(pl, .15, .0022, la, ca); float me = texture2D(tMugre, pl * .9).b, mu = texture2D(tMugre, pl * .3).r, fila = floor((vMun.y + .8) / .15);
      vec3 c = mix(vec3(.50, .72, .73), vec3(.05, .19, .27), step(4., fila)) * (.9 + .18 * z.y); c = mix(c, vec3(.33, .33, .29), z.x); c *= mix(vec3(1.), vec3(.45, .5, .36), smoothstep(.2, .9, mu) * .6);
      float li = smoothstep(.05, .0, abs(vMun.y + .16 + .02 * me)); c *= mix(vec3(1.), vec3(.42, .46, .30), li * .7); // la marca del agua de antes
      vec4 D, I; plano(vMun + vNor * .25, 0., D, I); diffuseColor = vec4(c, 1.); rug = mix(.12 + .1 * me, .8, z.x); vec3 T = normalize(cross(vec3(0., 1., 0.), nMun)); vec2 r = la + ca; nMun = normalize(nMun + T * r.x + vec3(0., 1., 0.) * r.y);
      E = irrad(D, I, vMun) * mix(.38, .62, smoothstep(-.8, 0., vMun.y)) * pie(vMun);` });
  const borde = () => hecho({}, { cuerpo: /* glsl */`
      float s = texture2D(tMugre, vMun.xz * .8).b, m2 = texture2D(tMugre, vMun.zx * .21).r; vec2 q = fract(vMun.xz / .6 + .5) - .5; float ju = smoothstep(.006, .002, (abs(vNor.x) + abs(vNor.z) > .5 ? 1. : min(abs(q.x), abs(q.y))) * .6);
      diffuseColor = vec4(vec3(.66, .67, .62) * (.75 + .4 * s) * mix(1., .6, m2 * .8) * mix(1., .4, ju), 1.); rug = .3 + .25 * s; vec4 D, I; plano(vMun, 0., D, I); E = irrad(D, I, vMun) * mix(.7, 1., vNor.y);` });
  const cielo3 = () => hecho({}, { decl: "uniform sampler2D tPin;\n", extra: { tPin: { value: X.pintura } }, cuerpo: /* glsl */`
      float a = texture2D(tMugre, vMun.xz * .13 + .5).r, b = texture2D(tMugre, vMun.xz * .41).r, fi = texture2D(tMugre, vMun.zx * .5).b, p = texture2D(tPin, vMun.xz * .7).r; vec2 q = abs(fract(vMun.xz / vec2(3., 2.4) + vec2(.1, .125)) - .5); float viga = smoothstep(.488, .492, max(q.x, q.y));
      vec3 c = vec3(.66, .70, .67) * (.8 + .35 * fi) * (.85 + .3 * p); c *= mix(vec3(1.), vec3(.42, .43, .27), smoothstep(.2, .85, a) * .8); c = mix(c, vec3(.12, .14, .10), smoothstep(.55, .85, b * .7 + a * .5) * .7); c *= mix(1., .45, viga); c *= mix(vec3(1.), vec3(.12, .14, .10), mancha(a * .55 + b * .4 + fi * .35) * .85);
      vec4 D, I; plano(vMun, 1., D, I); diffuseColor = vec4(c, 1.); rug = .62; nMun = vec3(0., vNor.y > 0. ? 1. : -1., 0.); E = irrad(D, I, vMun);` });
  const NV = { 2: { muro: muro2, zocalo: zocalo2, piso: piso2, cielo: cielo2 }, 3: { muro: muro3, zocalo: zocalo3, piso: piso3, cielo: cielo3, poza, borde } }, hechos = {};
  // Lo propio de cada nivel: sus superficies (se arman al pedirlas), el color de su luz y el alto de su cielo.
  const LUZ = { 1: [[1, .972, .86], [1, .885, .63], 1, [.6, .3]], 2: [[1, .66, .30], [1, .62, .34], .62, [.55, .055]], 3: [[.84, .97, 1], [.70, .94, .93], 1.12, [.6, .3]] };
  const nivel = (nv, alto) => { const [a, b, k, t] = LUZ[nv]; U.uTubo.value.set(...a); U.uReb.value.set(...b); U.uK.value = k; U.uTam.value.set(...t); U.uTecho.value = alto; U.uAgua.value = -9; if (nv === 1) return { muro, zocalo, piso, cielo }; return hechos[nv] || (hechos[nv] = Object.fromEntries(Object.entries(NV[nv]).map(([n, f]) => [n, f()]))); };
  return { U, X, muro, zocalo, piso, cielo, objeto: objeto(false), enMano: objeto(true), tubo: tuboMat, nivel, hecho, listo: Promise.all(listas) };
}
