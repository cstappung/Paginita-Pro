/* Los materiales de los jugadores: de dibujo a película animada.

   La forma sigue estilizada (es la del rockero), pero la luz es la de la
   cancha: piel que deja pasar luz, tela con pelusa, cuero y goma con su
   brillo, pelo con dos reflejos a lo largo de la hebra y ojos con córnea.
   `fisico()` ocupa el lugar de `new MeshToonMaterial()` en el taller del
   rockero (build-tenis.js): recibe los mismos parámetros, y los
   `onBeforeCompile` de PRO HERO (costuras, pliegues, cara pintada) se
   encadenan encima. `viste(R)` recorre el rockero armado, quita las líneas
   de contorno y le da a cada material su categoría. */
import * as THREE from "three";
import { ponOjos } from "./ojos.js";

/* va justo después del color: el tono de piel de PRO HERO estaba pensado para
   un sombreado que lo teñía; con luz neutra quedaba pálido y gris */
export const PIEL_FISICA = "{ float pl = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)); diffuseColor.rgb = max(mix(vec3(pl), diffuseColor.rgb, 1.14), 0.0) * vec3(1.07, 1.0, 0.985); }";

export function fisico(p = {}) {
  const { gradientMap, ...o } = p;
  const m = new THREE.MeshPhysicalMaterial({ roughness: .72, metalness: 0, ...o });
  m.userData.rampa = gradientMap || null;
  return m;
}

/* relieve a partir de una altura en metros, igual que el bumpMap de three
   pero con un valor calculado en el propio shader */
const RELIEVE = /* glsl */`
vec3 tnRelieve(vec3 n, vec3 pos, float h, float tope) {
  vec3 dx = dFdx(pos), dy = dFdy(pos), r1 = cross(dy, n), r2 = cross(n, dx); float dt = dot(dx, r1);
  vec3 g = sign(dt) * (clamp(dFdx(h), -tope, tope) * r1 + clamp(dFdy(h), -tope, tope) * r2);
  return normalize(abs(dt) * n - g);
}
float tnH(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float tnN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(tnH(i), tnH(i + vec3(1,0,0)), f.x), mix(tnH(i + vec3(0,1,0)), tnH(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(tnH(i + vec3(0,0,1)), tnH(i + vec3(1,0,1)), f.x), mix(tnH(i + vec3(0,1,1)), tnH(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
const POS = sh => {
  sh.vertexShader = "varying vec3 vTn;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvTn = position;");
  sh.fragmentShader = "varying vec3 vTn;\n" + sh.fragmentShader.replace("#include <common>", "#include <common>\n" + RELIEVE);
};

/* La piel: la luz entra y vuelve a salir más roja. En la frontera entre luz y
   sombra el rojo llega más lejos que el azul (`w`), y el borde de las sombras
   proyectadas se tiñe igual. El sol va primero en `directionalLights`. */
export const LUZ_PIEL = (() => {
  const ch = THREE.ShaderChunk;
  return [
    ch.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;",
      "float nlw = dot( geometryNormal, directLight.direction ); vec3 w = vec3(0.34, 0.15, 0.1); vec3 nlp = clamp((vec3(nlw) + w) / (1.0 + w), 0.0, 1.0); nlp *= mix(vec3(1.0), nlp, 0.25);\n\tvec3 irradiance = dotNL * directLight.color;")
      .replace(/irradiance( \* BRDF_Lambert\( material\.diffuseColor \);\s*\}\s*void RE_IndirectDiffuse_Physical)/, "nlp * directLight.color$1"),
    ch.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? (getShadow\( directionalShadowMap[^;]*?\)) : 1\.0;/,
      "{ float so = ( directLight.visible && receiveShadow ) ? $1 : 1.0; directLight.color *= pow(vec3(so), vec3(0.62, 1.0, 1.12)); }"),
  ];
})();
if (!LUZ_PIEL[0].includes("nlp * directLight") || !LUZ_PIEL[1].includes("pow(vec3(so)")) console.error("tenis: la luz de la piel no encontró su lugar en three");
const luzPiel = sh => { sh.fragmentShader = sh.fragmentShader.replace("#include <lights_physical_pars_fragment>", LUZ_PIEL[0]).replace("#include <lights_fragment_begin>", LUZ_PIEL[1]); };

const CAPAS = {
  piel(sh) {
    POS(sh); luzPiel(sh);
    sh.fragmentShader = sh.fragmentShader.replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
      roughnessFactor *= 0.9 + 0.22 * tnN(vTn * 46.0);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { float lj = 1.0 - smoothstep(0.0006, 0.0022, length(fwidth(vTn))); normal = tnRelieve(normal, -vViewPosition, (tnN(vTn * 900.0) + 0.6 * tnN(vTn * 420.0)) * 0.00009 * lj, 0.001); }`);
  },
  cara(sh) {
    CAPAS.piel(sh);
    sh.fragmentShader = sh.fragmentShader.replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.3, gLabio);");
  },
  /* tela: pelusa al contraluz (`sheen`) y el hilo, que solo se ve de cerca */
  tela(sh) {
    POS(sh);
    sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { float f = length(fwidth(vTn)), lj = 1.0 - smoothstep(0.0004, 0.0016, f); vec3 q = vTn * 2600.0;
        float h = (sin(q.x + q.z) * sin(q.y) * 0.5 + 0.5) * 0.00016 * lj + tnN(vTn * 60.0) * 0.0007 * (1.0 - smoothstep(0.004, 0.012, f));
        normal = tnRelieve(normal, -vViewPosition, h, 0.0012); }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor *= 0.9 + 0.2 * tnN(vTn * 30.0);");
  },
  cuero(sh) {
    POS(sh);
    sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      { float f = length(fwidth(vTn)), lj = 1.0 - smoothstep(0.0006, 0.002, f); float a = tnN(vTn * 520.0), b = tnN(vTn * 240.0 + 7.0);
        normal = tnRelieve(normal, -vViewPosition, (smoothstep(0.3, 0.7, a) * 0.6 + b) * 0.00022 * lj + tnN(vTn * 38.0) * 0.001 * (1.0 - smoothstep(0.004, 0.012, f)), 0.0014); }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor *= 0.75 + 0.5 * tnN(vTn * 24.0);");
  },
  /* pelo: cada hebra es un cilindro, así que el brillo corre atravesado al
     mechón. Dos reflejos: uno blanco y otro del color del pelo, corrido. `hu.y`
     va a lo largo de la hebra y de ahí sale su dirección en pantalla. */
  pelo(sh) {
    POS(sh);
    sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      float peF = fwidth(vHu.x), peK = 1.0 - smoothstep(0.03, 0.12, peF); vec3 peT;
      { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); vec2 ux = dFdx(vHu), uy = dFdy(vHu); peT = -dx * uy.x + dy * ux.x; float l = length(peT); peT = l > 1e-9 ? peT / l : vec3(0.0, 1.0, 0.0);
        float h = sin(vHu.x * 23.0 + sin(vHu.y * 3.0)) * 0.6 + sin(vHu.x * 46.0 + sin(vHu.y * 4.0)) * 0.4;
        normal = tnRelieve(normal, -vViewPosition, h * 0.0006 * (1.0 - smoothstep(0.01, 0.035, peF)), 0.00035); }`)
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
      { vec3 L = directionalLights[0].direction, V = normalize(vViewPosition), H = normalize(L + V); float lz = dot(reflectedLight.directDiffuse, vec3(1.0)) / max(dot(material.diffuseColor, vec3(1.0)), 0.02) ;
        vec3 T1 = normalize(peT + normal * 0.08), T2 = normalize(peT - normal * 0.12); float a = dot(T1, H), b = dot(T2, H);
        float s1 = pow(sqrt(max(0.0, 1.0 - a * a)), 130.0), s2 = pow(sqrt(max(0.0, 1.0 - b * b)), 28.0), fh = 1.0 - smoothstep(0.012, 0.04, peF), v = 0.8 + fh * (0.3 * sin(vHu.x * 90.0 + sin(vHu.y * 7.0)) + 0.2 * sin(vHu.x * 210.0));
        reflectedLight.directSpecular += (vec3(0.16) * s1 + material.diffuseColor * 0.75 * s2) * v * lz; }
      #endif`);
  },
};
/* valores de cada categoría */
const VAL = {
  piel: { roughness: .64, sheen: .35, sheenRoughness: .45, sheenColor: new THREE.Color(1, .72, .6), specularIntensity: .42 },
  cara: { roughness: .64, sheen: .35, sheenRoughness: .45, sheenColor: new THREE.Color(1, .72, .6), specularIntensity: .4 },
  tela: { roughness: .86, sheen: .55, sheenRoughness: .55, specularIntensity: .5 },
  cuero: { roughness: .44, clearcoat: .25, clearcoatRoughness: .35 },
  pelo: { roughness: .58, specularIntensity: .5 },
  goma: { roughness: .62 },
  metal: { roughness: .24, metalness: 1 },
};
const CUEROS = new Set([3, 4, 10, 14]);   // tipos de tela.js que son cuero

const llave = m => String(m.customProgramCacheKey?.() ?? "");
function vesti(m, cat) {
  const v = VAL[cat]; if (!v) return;
  for (const k in v) v[k].isColor ? m[k].copy(v[k]) : (m[k] = v[k]);
  if (cat === "tela") m.sheenColor.copy(m.color).lerp(new THREE.Color(1, 1, 1), .35);
  const f = CAPAS[cat]; if (!f) return;
  const antes = m.onBeforeCompile, k = llave(m);
  m.onBeforeCompile = (sh, r) => { antes.call(m, sh, r); f(sh); };
  m.customProgramCacheKey = () => "tn|" + cat + "|" + k;
}
const metalDe = new Map();
function metal(m) {   // el metal pintado de PRO HERO inventaba el reflejo; aquí refleja el estadio
  let n = metalDe.get(m); if (n) return n;
  n = new THREE.MeshPhysicalMaterial({ color: m.color, side: m.side, ...VAL.metal }); n.userData.vestido = true; metalDe.set(m, n); return n;
}

export function viste(R) {
  const fuera = [], piel = new Set(), cuero = new Set([R.M.leather, R.M.shoe]), goma = new Set([R.M.sole]);
  R.root.traverse(o => {
    if (!o.isMesh) return;
    let m = o.material; if (m.userData.ol) { fuera.push(o); return; }
    const k = llave(m);
    if (k === "pulido") m = o.material = metal(m);
    if (o.isSkinnedMesh || (o.geometry.attributes.position.count > 60 && !m.transparent)) o.castShadow = true;
    o.receiveShadow = true;
    if (m.userData.vestido || !m.isMeshPhysicalMaterial) return;
    m.userData.vestido = true;
    if (k.includes("facePaint")) vesti(m, "cara");
    else if (k.includes("neckShadow") || k.includes("piel") || piel.has(m)) vesti(m, "piel");
    else if (k.includes("hair")) vesti(m, "pelo");
    else if (k.includes("leg") || k.includes("aura") || k.includes("tat")) m.roughness = .42;
    else if (k.startsWith("metal")) { m.metalness = .8; m.roughness = .3; }
    else if (cuero.has(m)) vesti(m, "cuero");
    else if (goma.has(m)) vesti(m, "goma");
    else vesti(m, k.includes("tela") && CUEROS.has(m.userData.tipoTela) ? "cuero" : "tela");
  });
  for (const o of fuera) o.removeFromParent();
  ponOjos(R, m => { vesti(m, "piel"); return m; });
  const hechos = new Set(); R.root.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.isMeshPhysicalMaterial && !hechos.has(m)) { hechos.add(m); rellena(m); } });
  return R;
}

/* Luz de relleno solo para los jugadores, como la de un fotógrafo: el sol les da
   de atrás o de costado y las caras quedaban grises y sin vida. Es una luz
   cálida que sale desde la cámara; no proyecta sombra ni toca el estadio. */
const RELLENO = "outgoingLight += diffuseColor.rgb * vec3(1.0, 0.91, 0.83) * 0.2 * (0.25 + 0.75 * saturate(dot(normal, normalize(vec3(0.35, 0.45, 0.82)))));\noutgoingLight += vec3(1.0, 0.86, 0.66) * 0.42 * pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);\n#include <opaque_fragment>";
function rellena(m) {
  if (m.userData.relleno) return; m.userData.relleno = true;
  const antes = m.onBeforeCompile, k = llave(m);
  m.onBeforeCompile = (sh, r) => { antes.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", RELLENO); };
  m.customProgramCacheKey = () => k + "|relleno";
}
