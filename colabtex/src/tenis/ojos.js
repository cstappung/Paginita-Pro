/* Los ojos de verdad: dos esferas con córnea, párpados que son casquetes de
   piel apenas más grandes que el ojo, pestañas y cejas con volumen.

   Van en el espacio de la cara (`R.face`) y los mueve la misma expresión que
   calcula PRO HERO cuadro a cuadro (`R.faceU`: párpados, mirada, cejas), así
   que pestañear, enojarse o sonreír funciona igual que allá. */
import * as THREE from "three";

const V = (x, y, z) => new THREE.Vector3(x, y, z), lim = (x, a, b) => Math.max(a, Math.min(b, x)), mez = (a, b, k) => a + (b - a) * k;
const ESF = new THREE.SphereGeometry(1, 40, 30), TAPA = new THREE.SphereGeometry(1, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2);
const RIBETE = new THREE.TorusGeometry(1, .052, 8, 40, Math.PI).rotateX(Math.PI / 2);   // el canto del párpado, solo por delante

/* el globo: blanco con sombra hacia los bordes, iris con estrías y luz en el lado contrario, pupila y córnea */
function globo(U, lado) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .25, clearcoat: 1, clearcoatRoughness: .04, specularIntensity: .4 });
  const iris = lado > 0 && U.uIrisS.value.x === 7 ? U.uIris2 : U.uIris;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uI: iris, uI2: U.uIris2, uE: U.uIrisS, uTt: U.uT });
    sh.vertexShader = "varying vec3 vO;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvO = position;");
    sh.fragmentShader = `varying vec3 vO; uniform vec3 uI, uI2; uniform vec4 uE; uniform float uTt; vec3 oEm;
      float cz(vec2 p) { p.x = abs(p.x); if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - 0.35355; vec2 a = p - vec2(0.0, 1.0), b = p - 0.5 * max(p.x + p.y, 0.0); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
    ` + sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      { vec3 o = normalize(vO); float r = acos(clamp(o.z, -1.0, 1.0)) / 0.72, an = atan(o.y, o.x), aa = fwidth(r) * 0.8 + 0.004; int st = int(uE.x + 0.5); oEm = vec3(0.0);
        vec3 bl = mix(vec3(0.93, 0.92, 0.91), vec3(0.86, 0.62, 0.6), smoothstep(1.5, 2.3, r)), c = uI;
        if (st == 4) c = mix(uI, uI2, smoothstep(0.4, -0.6, o.y / 0.6)); if (st == 6) c = mix(c, uI2 * 1.3, smoothstep(0.12, 0.05, abs(r - 0.68)));
        if (st >= 9) { float w = 0.5 + 0.5 * sin(an * 3.0 + r * 9.0 - uTt * 4.0); c = mix(uI, uI2, w); oEm = c * (0.5 + 0.6 * w) * (1.0 - smoothstep(0.85, 1.0, r)); }
        float es = 0.82 + 0.18 * sin(an * 34.0 + sin(r * 9.0) * 1.5) * smoothstep(0.35, 0.6, r);
        vec3 ir = c * es * mix(0.75, 2.1, smoothstep(0.35, -0.55, o.y / 0.6)) + c * 0.12;
        ir = mix(ir, uI * 0.22, smoothstep(0.78, 1.0, r));
        float pu = r - 0.44; vec2 q = o.xy / 0.6; if (st == 2 || st == 12) pu = cz(q / 0.62 + vec2(0.0, 0.5)) * 0.5; if (st == 5) pu = (length(q / vec2(0.14, 0.8)) - 1.0) * 0.14; if (st == 3) pu = r - 0.56 * (0.42 + 0.58 * pow(abs(cos(2.5 * atan(o.x, o.y))), 2.5)); if (st == 8) { ir = mix(vec3(0.95), c, smoothstep(0.1, 1.0, r)); pu = 1.0; }
        ir = mix(ir, vec3(0.008), 1.0 - smoothstep(-aa, aa, pu));
        diffuseColor.rgb = mix(ir, bl, smoothstep(1.0 - aa * 1.5, 1.0 + aa * 1.5, r));
        float d1 = length(o.xy - vec2(0.2, 0.26)) - 0.115, d2 = length(o.xy - vec2(-0.19, -0.2)) - 0.05;   // el brillo que da vida a la mirada
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), (1.0 - smoothstep(-0.02, 0.02, d1)) * 0.95 + (1.0 - smoothstep(-0.02, 0.02, d2)) * 0.55); oEm += vec3(0.5) * (1.0 - smoothstep(-0.02, 0.02, d1)); }`)
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += oEm;");
  };
  m.customProgramCacheKey = () => "tn|ojo"; m.userData.vestido = true; return m;
}

/* la ceja: un tubo que se afina en la cola, apoyado en la frente */
function ceja(R, s, e, r, F) {
  const hs = R.hsrc, n = 14, pts = [], largo = (F.browLen ?? 1), arco = .0035 + .006 * F.browArch * (1 - (F.browStraight ?? 0)), y0 = e.y + r * 1.34 - (F.browDrop ?? 0) * .6;
  for (let i = 0; i <= n; i++) { const t = i / n, x = e.x + mez(-.95, 1.12 * largo, t) * r, y = y0 + arco * Math.sin(Math.PI * Math.pow(t, 1.35)) - .003 * t * t; pts.push(V(s * x, y, hs.frontZ(s * Math.min(x, .088), y) + .0012)); }
  const curva = new THREE.CatmullRomCurve3(pts), seg = 26, rad = 10, P = [], I = [], gr = (R.fem ? .0031 : .0047) * F.browThick;
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, c = curva.getPoint(t), d = curva.getTangent(t), up = V(0, 1, 0).addScaledVector(d, -d.y).normalize(), fr = V().crossVectors(d, up).multiplyScalar(s > 0 ? 1 : 1).normalize(); if (fr.z < 0) fr.negate();
    const w = gr * Math.pow(Math.min(1, t / .1 + .12), .5) * mez(1, .28, Math.max(0, (t - .45) / .55) ** 1.4) * (i === seg ? .05 : 1) * (i === 0 ? .3 : 1), tajo = F.browSlit && Math.abs(t - .66) < .03 ? .12 : 1;
    for (let j = 0; j < rad; j++) { const a = j / rad * Math.PI * 2; P.push(...c.clone().addScaledVector(up, Math.cos(a) * w * tajo).addScaledVector(fr, Math.sin(a) * w * .62 * tajo).toArray()); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * rad + j, b = i * rad + (j + 1) % rad; s > 0 ? I.push(a, b, a + rad, b, b + rad, a + rad) : I.push(a, a + rad, b, b, a + rad, b + rad); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const c = V(s * e.x, y0, pts[n >> 1].z); g.translate(-c.x, -c.y, -c.z); g.computeVertexNormals(); return { g, c };
}

/* pestañas: conitos curvos en el canto del párpado de arriba */
function pestanas(n, L) {
  const P = [], I = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), a = mez(.62 * Math.PI, .04 * Math.PI, t), l = L * mez(.45, 1, t), b = V(Math.cos(a), 0, Math.sin(a)), d = b.clone().multiplyScalar(.8).add(V(.28 * t, 0, 0)), la = V(-b.z, 0, b.x), k0 = P.length / 3;
    for (let q = 0; q <= 4; q++) { const u = q / 4, c = b.clone().multiplyScalar(1.02).addScaledVector(d, l * u).add(V(0, l * .75 * u * u, 0)), w = .045 * (1 - u) + .003; P.push(...c.clone().addScaledVector(la, w).toArray(), ...c.clone().addScaledVector(la, -w).toArray()); }
    for (let q = 0; q < 4; q++) { const a0 = k0 + q * 2; I.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

export function ponOjos(R, piel) {
  const U = R.faceU, F = R.F, e = R.hsrc.eye, r = e.hw * 1.02, fem = R.fem, alto = fem ? 1.14 : 1.1, sk = new THREE.Color(R.cfg.skin);
  const mk = F.makeup ?? (fem ? .6 : F.shadow ? .5 : 0), tapa = piel(new THREE.MeshPhysicalMaterial({ color: sk.clone().lerp(new THREE.Color(F.shadow ?? 0xc07a90), lim(mk * .5, 0, .75)).multiplyScalar(.94), side: THREE.DoubleSide })), abajo = piel(new THREE.MeshPhysicalMaterial({ color: sk.clone().multiplyScalar(.97), side: THREE.DoubleSide }));
  const linea = new THREE.MeshPhysicalMaterial({ color: fem ? 0x0d070a : sk.clone().multiplyScalar(.28), roughness: .6 }), pest = new THREE.MeshPhysicalMaterial({ color: 0x080506, roughness: .7, side: THREE.DoubleSide });
  const pelo = new THREE.MeshPhysicalMaterial({ color: U.uBrowC.value, roughness: .72, sheen: .5, sheenRoughness: .5 });
  R.ojos = [-1, 1].map(s => {
    const G = new THREE.Group(), x = s * e.x, z = R.hsrc.frontZ(x, e.y); G.position.set(x, e.y + r * .1, z - r * .5); G.scale.set(r, r * alto, r); G.rotation.y = s * .2; R.face.add(G);
    const pon = (geo, m, par = G) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
    const bola = pon(ESF, globo(U, s)), sup = new THREE.Group(), inf = new THREE.Group(); G.add(sup, inf);
    pon(TAPA, tapa, sup).scale.setScalar(1.075); const a = pon(TAPA, abajo, inf); a.scale.set(1.06, -1.06, 1.06);
    const l = pon(RIBETE, linea, sup); l.scale.set(1.05, fem ? 1.1 : .7, 1.05); const l2 = pon(RIBETE, abajo, inf); l2.scale.setScalar(1.035);
    if (fem) { const p = pon(pestanas(9, .3 * (F.lashLen ?? 1)), pest, sup); if (s < 0) p.scale.x = -1; p.castShadow = false; }
    const c = ceja(R, s, e, r, F), cj = pon(c.g, pelo, R.face); cj.position.copy(c.c);
    return { s, G, bola, sup, inf, ceja: cj, y0: c.c.y };
  });
  R.actOjos = () => {
    const q = U.uLid.value, gz = U.uGaze.value, br = U.uBrow.value, al = Math.max(0, U.uBoca.value.w);
    for (const o of R.ojos) {
      const i = o.s < 0 ? 0 : 1, ce = lim(i ? q.y : q.x, -.35, 1), en = i ? q.w : q.z, mx = i ? gz.z : gz.x, my = i ? gz.w : gz.y, ra = i ? br.y : br.x, ang = i ? br.w : br.z;
      const sube = mez(fem ? .74 : .66, -.16, Math.max(0, ce)) + Math.max(0, -ce) * .5;   // el canto de arriba: tapa el borde del iris, nunca lo deja redondo y fijo
      o.sup.rotation.set(-sube, 0, o.s * (-.1 - .22 * ang) * (1 - Math.max(0, ce)), "ZXY");
      o.inf.rotation.set(mez(.8 - .22 * al - .25 * en, .17, Math.max(0, ce)), 0, o.s * .08, "ZXY");
      o.bola.rotation.set(-my / e.hw * 1.3, mx / e.hw * 1.15 - o.s * .16, 0, "YXZ");
      o.ceja.position.y = o.y0 + ra * 1.1 - Math.max(0, ang) * .005; o.ceja.rotation.z = o.s * (ang * .3 + .02);
    }
  };
  R.actOjos();
}
