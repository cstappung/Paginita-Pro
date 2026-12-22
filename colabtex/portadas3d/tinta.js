/* La tinta: hace que las figuras 3D del taller parezcan un dibujo animado en
   2D. Dos partes:
   - `materialCel`: color plano en dos tonos con corte seco, sombra teñida,
     un brillo recortado en lo barnizado y un filo de luz;
   - `entinta`: el contorno. Se dibuja aparte qué figura hay en cada punto,
     hacia dónde mira y a qué distancia; donde eso cambia va una línea, gruesa
     en las siluetas y fina en las aristas, según el porte de la figura (el
     brillo de un ojo no lleva contorno). */
import * as THREE from "three";

const CEL = /* glsl */`
  vec3 base = diffuseColor.rgb, cel = base, n = normalize(normal), ojo = normalize(vViewPosition);
  float curvo = smoothstep(.0004, .003, length(fwidth(vNormal)) / max(1., length(vViewPosition)) * 10.);
  #if NUM_DIR_LIGHTS > 0
    vec3 sol = directionalLights[0].direction, tinte = mix(vec3(1.), directionalLights[0].color, .55);
    float nl = dot(n, sol), luz = max(uLlano, smoothstep(-.015, .025, nl - .04)) * smoothstep(.4, .6, getShadowMask());
    vec3 sombra = base * mix(vec3(.40, .36, .62), vec3(.5), .15);
    cel = mix(sombra, base * tinte * 1.04, luz);
    float br = smoothstep(uBrillo - .006, uBrillo + .006, dot(n, normalize(sol + ojo))) * luz * step(uBrillo, .9995) * curvo;
    cel += br * mix(vec3(.55), base, .35);
    float filo = smoothstep(.66, .7, 1. - dot(n, ojo)) * step(.1, nl) * luz * curvo * uFilo;
    cel += filo * (base * .4 + .06);
  #endif
  #if NUM_POINT_LIGHTS > 0
    for (int i = 0; i < NUM_POINT_LIGHTS; i++) {
      vec3 d = pointLights[i].position + vViewPosition; float l = length(d), f = max(0., dot(n, d / l)) / (1. + l * l) * 2.;
      f *= max(max(pointLights[i].color.r, pointLights[i].color.g), pointLights[i].color.b) * .2;
      cel += (base * .8 + .04) * normalize(pointLights[i].color + .0001) * (smoothstep(.17, .2, f) * .5 + smoothstep(.55, .6, f) * .6);
    }
  #endif
  float propia = max(max(totalEmissiveRadiance.r, totalEmissiveRadiance.g), totalEmissiveRadiance.b);
  vec3 outgoingLight = mix(cel, base * 1.04, clamp(propia * 1.1, 0., .9)) + totalEmissiveRadiance * .1 + max(0., propia - 1.) * .25;
`;

/* `o` son las opciones de `k.m`: r aspereza, b barniz, e luz propia… */
export function materialCel(color, o = {}) {
  const m = new THREE.MeshToonMaterial({ color, side: o.lados ? THREE.DoubleSide : THREE.FrontSide });
  const pulido = (o.b ?? .25) >= .5 || (o.me ?? 0) > .2 || (o.r ?? .5) <= .3;
  const u = { uBrillo: { value: pulido && !o.letra ? .972 : 2 }, uFilo: { value: o.fondo || o.letra ? 0 : (o.r ?? .5) > .7 ? .5 : 1 }, uLlano: { value: o.fondo ? 1 : 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader
      .replace("void main() {", "#include <shadowmask_pars_fragment>\nuniform float uBrillo, uFilo, uLlano;\nvoid main() {")
      .replace(/#include <lights_toon_fragment>[\s\S]*?vec3 outgoingLight = [^;]*;/, CEL);
  };
  m.customProgramCacheKey = () => "cel";
  return m;
}

/* Lo que ve el lápiz: (figura + grosor, normal x, normal y, distancia). */
const planos = new Map();
const plano = (id, grosor, lados) => {
  let m = planos.get(id);
  if (!m) planos.set(id, m = new THREE.ShaderMaterial({
    uniforms: { q: { value: 0 } }, side: THREE.DoubleSide,
    vertexShader: "varying vec3 n; varying float d; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; d = -p.z; gl_Position = projectionMatrix * p; }",
    fragmentShader: "uniform float q; varying vec3 n; varying float d; void main(){ vec3 m = normalize(n) * (gl_FrontFacing ? 1. : -1.); gl_FragColor = vec4(q, m.xy, d); }"
  }));
  m.uniforms.q.value = id + Math.min(.98, grosor); return m;
};

const PASE = /* glsl */`
  uniform sampler2D color, guia; uniform vec2 px; uniform float gmax; varying vec2 v;
  float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); vec4 h = fract(sin(vec4(dot(i, vec2(127.1,311.7)), dot(i+vec2(1,0), vec2(127.1,311.7)), dot(i+vec2(0,1), vec2(127.1,311.7)), dot(i+1., vec2(127.1,311.7)))) * 43758.5453); return mix(mix(h.x,h.y,f.x), mix(h.z,h.w,f.x), f.y); }
  vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
  void main(){
    vec3 c = texture2D(color, v).rgb; vec4 a = texture2D(guia, v); float ia = floor(a.x), wa = fract(a.x), t = 0.;
    vec3 na = vec3(a.yz, sqrt(max(0., 1. - dot(a.yz, a.yz)))); float pulso = .8 + .4 * ruido(v / px / (gmax * 16.));
    for (int r = 1; r <= 4; r++) for (int k = 0; k < 12; k++) {
      float R = float(r) / 4. * gmax * .5, g = (float(k) + .5 * mod(float(r), 2.)) * .5235988;
      vec4 b = texture2D(guia, v + vec2(cos(g), sin(g)) * R * px); float ib = floor(b.x), w = min(wa, fract(b.x)), f = 0.;
      float salto = abs(a.w - b.w) / min(a.w, b.w);
      if (ia != ib) f = mix(.55, 1., smoothstep(.01, .06, salto));
      else if (ia > 1.5 && wa > .35) { vec3 nb = vec3(b.yz, sqrt(max(0., 1. - dot(b.yz, b.yz)))); f = max(.5 * smoothstep(.72, .5, dot(na, nb)), .75 * smoothstep(.05, .08, salto * min(na.z, nb.z) * 1.6)); }
      float ancho = w * f * pulso * gmax * .5; t = max(t, step(.12, w * f) * smoothstep(ancho + .8, ancho - .8, R));
    }
    vec3 tinta = mix(vec3(.018, .010, .035), c * .13, .55);
    c = mix(c, tinta, t * .96);
    float M = max(c.r, max(c.g, c.b)); if (M > 1.) c = mix(c / M, vec3(1.), min(.75, (M - 1.) * .5));
    float l = dot(c, vec3(.2126, .7152, .0722)); c = max(vec3(0.), mix(vec3(l), c, 1.08));
    gl_FragColor = vec4(srgb(min(c, 1.)), 1.);
  }`;

let antes = [];
/* Devuelve pinta(escena, cam): el dibujo ya entintado en el lienzo de `ren`. */
export function entinta(ren, W, H) {
  antes.forEach(x => x.dispose());   // los lienzos de la escena anterior: sin esto la memoria crece
  const op = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const A = new THREE.WebGLRenderTarget(W, H, { ...op, type: THREE.HalfFloatType });
  const B = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.FloatType });
  antes = [A, B];
  /* La línea más gruesa: unos 4 px en una foto de 480 de alto. */
  const gmax = H / 480 * 4.4;
  const pase = new THREE.ShaderMaterial({ uniforms: { color: { value: A.texture }, guia: { value: B.texture }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, gmax: { value: gmax } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: PASE, depthTest: false });
  const hoja = new THREE.Scene(); hoja.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pase)); const plana = new THREE.OrthographicCamera();
  const c = new THREE.Vector3(), s = new THREE.Vector3(), t = new THREE.Vector3(), nada = new THREE.Color(0);
  let ids = 2; const numero = new WeakMap();
  /* El grosor de 0 a 1: el lado mediano de la figura, visto desde la cámara. */
  const grosor = (x, cam) => {
    const m0 = Array.isArray(x.material) ? x.material[0] : x.material; if (m0.userData.fondo) return .98; if (m0.userData.letra > 1) return 0;
    const g = x.geometry; if (!g.boundingBox) g.computeBoundingBox();
    g.boundingBox.getSize(t).multiply(x.getWorldScale(s)); const [, b] = [Math.abs(t.x), Math.abs(t.y), Math.abs(t.z)].sort((p, q) => p - q);
    g.boundingBox.getCenter(c).applyMatrix4(x.matrixWorld); const d = Math.max(1, c.distanceTo(cam.position));
    const alto = b / d / (2 * Math.tan(cam.fov * Math.PI / 360)) * 480, luz = m0.userData.e || 0;
    return Math.min(m0.userData.letra ? .34 : 1, alto / 34) * (1 - THREE.MathUtils.smoothstep(luz, .6, 1));
  };
  return (escena, cam) => {
    ren.setRenderTarget(A); ren.render(escena, cam);
    const fondo = escena.background, amb = escena.environment, vuelve = [];
    escena.traverseVisible(x => {
      if (x.isSprite || (x.isMesh && (Array.isArray(x.material) ? x.material : [x.material]).some(m => m.isMeshBasicMaterial || (m.transparent && !m.userData.solido)))) { vuelve.push([x, x.material]); x.layers.disable(0); return; }
      if (!x.isMesh) return;
      /* `userData.figura`: varias mallas que son una sola para el lápiz. */
      const f = x.userData.figura || x; if (!numero.has(f)) numero.set(f, !Array.isArray(x.material) && x.material.userData.fondo ? 1 : (ids = ids % 60000 + 2));
      const p = plano(numero.get(f), grosor(x, cam)); vuelve.push([x, x.material]); x.material = Array.isArray(x.material) ? x.material.map(() => p) : p;
    });
    escena.background = null; const sm = ren.shadowMap.autoUpdate; ren.shadowMap.autoUpdate = false;
    ren.setRenderTarget(B); ren.setClearColor(nada, 1); ren.clear(); ren.render(escena, cam);
    ren.shadowMap.autoUpdate = sm; escena.background = fondo; escena.environment = amb;
    for (const [x, m] of vuelve) { x.material = m; x.layers.enable(0); }
    ren.setRenderTarget(null); ren.render(hoja, plana);
  };
}
