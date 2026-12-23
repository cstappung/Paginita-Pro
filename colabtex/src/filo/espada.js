/* FILO, combate: la espada y los brazos en primera persona (Combate).
   Todo va en coordenadas de la cámara. Una pose de la espada se escribe como
   lugar de la mano, hacia dónde va la hoja y hacia dónde mira el filo; los
   antebrazos salen solos hacia unos codos fijos. */
import * as THREE from 'three';
import { trae, material, luces, entorno, LUCES, ENCIMA } from './cuerpos.js';
import { ritmo } from './destellos.js';
import { crea as creaManos, pose as puesta, orienta, DER, IZQ } from './manos.js';
import { crea as creaTacto } from './tacto.js';
import { crea as creaPiernas } from './piernas.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), G = Math.PI / 2048;
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
const LARGO = .88, BASE = -.095;                // de la hoja, y dónde empieza

/* Un giro desde «hacia dónde va −z» y «hacia dónde va −y». */
const _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V();
const mira = (hoja, filo, q = new THREE.Quaternion()) => { _z.set(...hoja).normalize().negate(); _y.set(...filo).negate(); _x.crossVectors(_y, _z).normalize(); _y.crossVectors(_z, _x); return q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
const pose = (p, hoja, filo) => ({ p: V(...p), q: mira(hoja, filo) });
/* Cómo la lleva según lo que pasa: suelta, corriendo a fondo, en guardia con un
   rival cerca (a dos manos), en el aire, en un muro y arrastrando la punta. */
const REPOSO = pose([.105, -.140, -.51], [.40, .70, -.60], [.12, -.66, -.74]);
const CARRERA = pose([.145, -.150, -.48], [.54, .70, -.46], [.24, -.64, -.73]);
const GUARDIA = pose([.095, -.165, -.51], [.28, .68, -.68], [.10, -.72, -.69]);
const VUELO = pose([.150, -.100, -.50], [.65, .62, -.44], [.23, -.70, -.67]);
const ARRASTRE = pose([.210, -.160, -.48], [.75, -.26, -.60], [-.45, .45, -.77]);          // la hoja sale al costado, con la punta en el piso
const MURO_D = pose([.100, -.155, -.52], [.24, .56, -.79], [.38, -.72, -.58]);          // la punta raspa el muro de la derecha
const CHOQUE = pose([.140, -.150, -.47], [-.72, .34, -.60], [.52, -.28, -.80]);
const VUELTA = pose([.205, -.292, -.44], [.02, .55, -.80], [-.20, -.70, -.55]);          // donde hace el molinete: baja, que no se vea la muñeca
/* Desenvainar: de la cintura izquierda, cruzando, hasta el hombro derecho. */
const SACA = [pose([-.11, -.36, -.24], [-.82, -.23, .53], [-.11, .96, .26]), pose([.04, -.20, -.46], [-.76, .06, -.64], [.04, 1, .05]), pose([.33, -.04, -.41], [.75, .48, -.46], [-.14, .79, .60])];
/* Los tajos: preparación, medio y final. El medio y el sentido del barrido
   definen el plano, que es el mismo con que cortes.js parte al rival y elige
   cuál toca (`cual`). El 2, de arriba abajo, es el remate de un duelo. */
const TAJOS = [
  [pose([.30, .02, -.32], [.61, .79, -.11], [-.35, .14, -.93]), pose([.05, -.17, -.47], [-.09, .13, -.99], [-.80, -.60, 0]), pose([-.25, -.22, -.45], [-.84, -.42, -.35], [-.54, .59, .60])],
  [pose([-.18, -.17, -.30], [-.90, .25, -.36], [.42, .25, -.87]), pose([.09, -.12, -.51], [-.03, .16, -.99], [.98, .20, 0]), pose([.34, -.06, -.39], [.94, .19, -.30], [-.08, .93, .36])],
  [pose([.09, .04, -.32], [.10, .86, .50], [.03, .50, -.87]), pose([.08, -.20, -.50], [-.13, .19, -.97], [-.10, -.98, -.17]), pose([.03, -.27, -.53], [-.14, .20, -.97], [.11, -.95, -.28])],
  [pose([-.15, -.36, -.38], [-.60, -.34, -.72], [-.04, .90, -.42]), pose([.05, -.13, -.51], [-.04, .15, -.99], [.63, .77, .09]), pose([.31, .03, -.38], [.85, .48, -.21], [-.41, .87, .29])],
  [pose([.34, -.36, -.35], [.74, -.28, -.61], [-.36, .62, -.70]), pose([.06, -.16, -.49], [-.08, .14, -.99], [-.71, .69, .15]), pose([-.22, 0, -.41], [-.84, .48, -.26], [.42, .87, .25])],
];
const ESTOCADA = pose([.130, -.215, -.57], [-.02, .46, -.89], [-.25, -.85, -.46]);
/* La hoja pasa por el centro a los 0,03 s: junto con el corte (CRUCE, en
   cortes.js). Después frena dentro del cuerpo mientras dura la pausa. */
const T0 = .008, T1 = .11, T2 = .42, TC = .034, GIRO = 25 * Math.PI / 180;

export const POSES = { MURO_D, REPOSO, CARRERA, GUARDIA, VUELO, ARRASTRE, CHOQUE, ESTOCADA, VUELTA, SACA, TAJOS };
/* La izquierda, cuando suelta el mango: muñeca, dedos, dorso y gesto (manos.js). */
const SUELTA = {
  libre: puesta([-.20, -.215, -.43], [.30, .62, -.72], [-.72, .60, .22], 'relajada'), aire: puesta([-.30, -.150, -.47], [-.34, .42, -.84], [-.25, .86, .42], 'tensa'), saca: puesta([-.20, -.42, -.24], [.30, .10, -.95], [-.90, .30, .1], 'puno'),
  palma: puesta([-.060, -.120, -.50], [.10, .80, -.60], [.06, .62, .78], 'palma'), baja: puesta([-.24, -.52, -.28], [.1, .3, -.9], [-.7, .7, .1], 'relajada'),
};
export const TOMA_D = .004, TOMA_I = .148, ROL_D = .10, ROL_I = -.10;           // dónde va cada mano en el mango y cuánto gira a su alrededor

/* La hoja: arista, lomo y punta de verdad, con caras planas que cortan la luz. */
function hoja() {
  const n = 56, p = [], u = [], sec = t => {
    const w = 1 - .22 * t, z = BASE - LARGO * t, c = .050 * t * t, k = t > .945 ? (t - .945) / .055 : 0, q = k * k * (3 - 2 * k) * .55 + k * .45;
    const filo = c - .0150 * w + q * .0262 * w, lomo = c + .0125 * w, ar = c + .0030 * w + q * .0085 * w, gr = .0034 * w * (1 - .75 * k);
    return { f: [0, filo, z], a: [gr, ar, z], l: [gr * .72, lomo - .0016, z], L: [0, lomo, z] };
  };
  const cara = (a, b, c, d, t0, t1, v0, v1) => { p.push(...a, ...b, ...c, ...a, ...c, ...d); u.push(t0, v0, t1, v0, t1, v1, t0, v0, t1, v1, t0, v1); }, es = q => [-q[0], q[1], q[2]];
  for (let i = 0; i < n; i++) {
    const g = x => x < .8 ? x : .8 + (x - .8) , t0 = g(i / n), t1 = g((i + 1) / n), A = sec(t0), B = sec(t1);
    cara(A.f, B.f, B.a, A.a, t0, t1, 0, .62); cara(A.a, B.a, B.l, A.l, t0, t1, .62, .95); cara(A.l, B.l, B.L, A.L, t0, t1, .95, 1);
    cara(B.f, A.f, es(A.a), es(B.a), t1, t0, 0, .62); cara(es(B.a), es(A.a), es(A.l), es(B.l), t1, t0, .62, .95); cara(es(B.l), es(A.l), A.L, B.L, t1, t0, .95, 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.computeVertexNormals(); return g;
}
/* Grabado junto a la guarda, en el lomo plano. */
function grabado() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 64); x.fillStyle = '#fff'; x.font = '700 50px system-ui, sans-serif'; x.textBaseline = 'middle'; x.letterSpacing = '14px'; x.fillText('NUNCA PARES', 26, 35);
  x.fillRect(560, 31, 380, 3); x.beginPath(); x.moveTo(940, 32); x.lineTo(962, 14); x.lineTo(958, 30); x.lineTo(990, 30); x.lineTo(966, 52); x.lineTo(970, 34); x.fill();
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function acero(ctx, u) {
  const m = new THREE.MeshStandardMaterial({ color: 0xc9d0d8, metalness: 1, roughness: .16, envMap: entorno(ctx), envMapIntensity: 2.6 }); u.uG = { value: grabado() }; u.uP = { value: 0 }; u.uT = { value: 0 }; u.uGolpe = { value: 0 }; u.uLuz = { value: -1 };
  m.customProgramCacheKey = () => 'filo-hoja'; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = 'varying vec2 vH; varying float vCara;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = uv; vCara = position.x;').replace('#include <project_vertex>', '#include <project_vertex>\n' + ENCIMA);
    s.fragmentShader = `varying vec2 vH; varying float vCara; uniform sampler2D uG; uniform float uP, uT, uGolpe, uLuz; uniform vec3 uLd[${LUCES}], uLc[${LUCES}];
      float az(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1, 0)), f.x), mix(az(i + vec2(0, 1)), az(i + 1.), f.x), f.y); }\n` + s.fragmentShader
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        // temple: una línea ondulada, más clara y mate hacia el filo; grano fino a lo largo
        float ola = .30 + .055 * sin(vH.x * 74.) + .05 * ru(vec2(vH.x * 60., 3.)) + .03 * ru(vec2(vH.x * 190., 7.)), te = smoothstep(ola + .05, ola - .03, vH.y), nie = exp(-pow((vH.y - ola) * 26., 2.));
        float gra = ru(vec2(vH.x * 46., vH.y * 34.)) * .6 + ru(vec2(vH.x * 130., vH.y * 90.)) * .4, ray = step(.965, ru(vec2(vH.x * 700. + vH.y * 40., vH.y * 5.)));
        roughnessFactor = mix(.10 + .07 * gra, .34, te) + nie * .10 + ray * .12; diffuseColor.rgb *= mix(.80 + .16 * gra, 1.18, te) + nie * .25;
        float le = 0.; if (vH.y > .62 && vH.y < .95 && gl_FrontFacing) { vec2 g = vec2(vH.x / .52, (vH.y - .62) / .33); if (g.x < 1.) le = texture2D(uG, vec2(g.x, vCara > 0. ? g.y : 1. - g.y)).r; } diffuseColor.rgb *= 1. - le * .75; roughnessFactor += le * .3;
        // chispas del agua de lluvia que resbala`)
      .replace('#include <emissivemap_fragment>', `
        float ray2 = pow(ru(vec2(vH.x * 26. - uT * 7., uT * 3.)), 5.) * 3.; float bor = smoothstep(.16, 0., vH.y);
        totalEmissiveRadiance += vec3(.42, .75, 1.35) * uP * (bor * (.55 + ray2) + le * 2.4 + .05 * ray2) + vec3(1., .55, .25) * uGolpe * bor * 1.6 + vec3(.9, 1.05, 1.3) * exp(-pow((vH.x - uLuz) * 11., 2.)) * step(-.5, uLuz) * (.5 + 1.6 * bor);      // un destello que recorre la hoja`)
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
        for (int i = 0; i < ${LUCES}; i++) { IncidentLight L; L.direction = normalize((viewMatrix * vec4(uLd[i], 0.)).xyz); L.color = uLc[i]; L.visible = true; RE_Direct(L, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); }`);
  }; return m;
}

export function crea(ctx) {
  const { camara: cam, escena } = ctx, R = new THREE.Group(); cam.add(R); R.visible = false;
  const ilumina = luces(ctx); let M = null, mat = null, u = null, brazos = null, H = null;
  const gH = hoja(), uH = { uLd: null, uLc: null }; let mH = null, HOJA = null;
  // estado de la animación
  let tajo = -1, k = 0, t = 9, desde = { p: V(), q: new THREE.Quaternion() }, est0 = 9, saca = 9, sacaV = 1, cruce = 9, gira = 9, giraN = 0, pide = 0, cerca = 0, corre = 0, vuela = 0, raspa = 0, luzH = 9, reb = 0, rebL = 1, golpe = 0, cae = 0, muerta = 0, gA = null, aA = 0, bajo = 0, muro = 0, imp = 0, aire = 0, reloj = 0, carga = 0, late = 0, palma = 0, alista = 0, cel = 0, listos = false, tibia = false;   // tibia: mientras se calienta la tarjeta, todo a la vista
  const act = { p: REPOSO.p.clone(), q: REPOSO.q.clone() }, izq = { p: SUELTA.baja.p.clone(), q: SUELTA.baja.q.clone() }; let MA = null, tacto = null, PIE = null, dD = null, dI = null, ESPADA = 0;
  const P = V(), Q = new THREE.Quaternion(), a = V(), b = V(), c = V(), S = new THREE.Matrix4(), W = new THREE.Matrix4(), I = new THREE.Matrix4(), J = new THREE.Matrix4(), E = new THREE.Euler();

  // ---------- estela: se calcula de la curva del tajo, no de los cuadros ----------
  const NE = 40, eg = new THREE.BufferGeometry(), ep = new THREE.BufferAttribute(new Float32Array(NE * 2 * 3), 3); ep.setUsage(THREE.DynamicDrawUsage);
  { const k = [], i = []; for (let j = 0; j < NE; j++) { k.push(j / (NE - 1), 0, j / (NE - 1), 1); if (j < NE - 1) i.push(j * 2, j * 2 + 1, j * 2 + 3, j * 2, j * 2 + 3, j * 2 + 2); } eg.setAttribute('position', ep); eg.setAttribute('uv', new THREE.Float32BufferAttribute(k, 2)); eg.setIndex(i); }
  const eu = { o: { value: 0 }, s: { value: 0 }, k: { value: new THREE.Color(1, 1, 1) } };
  const ESTELA = new THREE.Mesh(eg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: eu,
    vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); ' + ENCIMA + ' }',
    fragmentShader: `varying vec2 u; uniform float o, s; uniform vec3 k; float az(float x) { return fract(sin(x * 91.7 + s) * 4375.5); }
      void main() { float x = u.x, y = u.y, cola = pow(1. - x, 1.35) * smoothstep(0., .05, x);          // x: antigüedad; y: de la guarda a la punta
        float f = floor(y * 46.), h = mix(az(f), az(f + 1.), fract(y * 46.)); float hebra = .35 + .65 * h * h;
        float dentro = pow(smoothstep(.0, .90, y), 1.8) * smoothstep(1., .93, y) * .55 * hebra, canto = exp(-pow((y - .90) * 24., 2.)) * (1. - x * .6) * 1.25 + exp(-pow((y - .90) * 7., 2.)) * .16;
        canto *= smoothstep(1., .55, x + (h - .5) * .5); gl_FragColor = vec4(k * (dentro + canto) * cola * o, 1.); }` }));
  ESTELA.frustumCulled = false; ESTELA.renderOrder = 5; ESTELA.visible = false; R.add(ESTELA);

  const listo = trae(ctx, 'brazos').then(m => {
    M = m; mat = material(ctx, M, { reflejo: 1.7, enMano: true }); u = mat.userData.u; H = u.uH.value; MA = creaManos(M, H); tacto = creaTacto(ctx, MA, R); PIE = creaPiernas(M, H); dD = MA.dedos(DER, 'agarre'); dI = MA.dedos(IZQ, 'relajada'); ESPADA = M.huesos.findIndex(h => h.n === 'espada'); brazos = new THREE.Mesh(M.cerca, mat); brazos.frustumCulled = false; R.add(brazos);
    uH.uLd = u.uLd; uH.uLc = u.uLc; mH = acero(ctx, uH); HOJA = new THREE.Mesh(gH, mH); HOJA.frustumCulled = false; HOJA.matrixAutoUpdate = false; R.add(HOJA); listos = true;
  });

  // ---------- curva de un tajo ----------
  /* Pose en el instante s; entre preparación y final pasa por el medio. */
  function barrido(k, s, p, q) { crudo(k, s, p, q); if (her) dirige(p, q, Math.min(1, s / T0)); }
  /* Gira la espada, alrededor de los ojos, hacia la herida (hasta 25°). */
  const ROT = new THREE.Quaternion(), NADA = new THREE.Quaternion(), GQ = new THREE.Quaternion(), FR = V(0, 0, -1); let her = null;
  function dirige(p, q, k) { GQ.slerpQuaternions(NADA, ROT, k); p.applyQuaternion(GQ); q.premultiply(GQ); }
  function busca() { if (!her) return; a.set(her.x, her.y, her.z); cam.worldToLocal(a); a.x /= R.scale.x; a.y /= R.scale.y; if (a.z > -.15) a.z = -.15; ROT.setFromUnitVectors(FR, a.normalize()); const g = FR.angleTo(a); if (g > GIRO) ROT.slerpQuaternions(NADA, ROT.clone(), GIRO / g); }
  function crudo(k, s, p, q) {
    const [A, B, C] = TAJOS[k];
    if (s <= T0) { const e = sm(s / T0); p.lerpVectors(desde.p, A.p, e); q.slerpQuaternions(desde.q, A.q, e); return; }
    const e = 1 - Math.pow(1 - lim((s - T0) / (T1 - T0), 0, 1), 2.6), x = (1 - e) * (1 - e), y = 2 * e * (1 - e), z = e * e;
    // Bézier que pasa por el medio (control = 2B − (A+C)/2)
    a.copy(B.p).multiplyScalar(2).addScaledVector(A.p, -.5).addScaledVector(C.p, -.5); p.set(0, 0, 0).addScaledVector(A.p, x).addScaledVector(a, y).addScaledVector(C.p, z);
    if (e < .5) q.slerpQuaternions(A.q, B.q, e * 2); else q.slerpQuaternions(B.q, C.q, e * 2 - 1);
  }
  const punta = (p, q, r, o) => { const e = lim((-r + BASE) / LARGO, 0, 1.2); return o.set(0, .050 * e * e, r).applyQuaternion(q).add(p); };

  /* Resortes: el arma pesa. La mirada, los saltos y los golpes la empujan y
     vuelve pasándose un poco. x, y, z mueven la mano; a, b, c la giran. */
  const RS = Object.fromEntries(['x', 'y', 'z', 'a', 'b', 'c'].map(n => [n, { x: 0, v: 0 }])), empuja = (n, v) => { RS[n].v += v; };
  function resortes(dt, meta) {
    for (let q = Math.min(dt, .05); q > 1e-6; q -= 1 / 240) { const h = Math.min(q, 1 / 240); for (const n in RS) { const o = RS[n]; o.v += (((meta[n] || 0) - o.x) * 190 - o.v * 17) * h; o.x += o.v * h; } }
  }
  const META = { x: 0, y: 0, a: 0, b: 0, c: 0 }, B = { p: V(), q: new THREE.Quaternion() }, hacia = (o, k) => { if (k > .001) { B.p.lerp(o.p, k); B.q.slerp(o.q, k); } }, EJE = V(1, 0, 0);
  /* ¿Hay con quién pelear cerca y adelante? Entonces toma la espada a dos manos. */
  function hayRival(e) {
    const fx = -Math.sin(e.giro * G), fz = -Math.cos(e.giro * G);
    for (const m of e.malos) { if (!m.vivo || Math.abs(m.y - e.y) > 3) continue; const X = m.x - e.x, Z = m.z - e.z, d = Math.hypot(X, Z); if (d < (m.tipo === 'ronin' ? 13 : 8) && X * fx + Z * fz > d * .3 && (m.ve || m.estado !== 'quieto')) return true; } return false;
  }
  function espada(e, w, dt) {
    const v = Math.hypot(e.vx, e.vz), pisa = (e.suelo && !e.desl) || e.muro ? Math.min(1, v / 10.5) : 0, f = ((e.zanc || 0) + (e.pie > 0 ? 1 : 0)) * Math.PI, bal = ctx.ajustes.balanceo === false ? .25 : 1, amp = pisa * bal, S1 = Math.sin(f), C1 = Math.cos(f);
    // la pose de base, mezclando lo que está pasando
    B.p.copy(REPOSO.p); B.q.copy(REPOSO.q); hacia(CARRERA, corre * (1 - cerca)); hacia(VUELO, vuela * (1 - cerca * .7)); hacia(GUARDIA, cerca * (1 - bajo)); hacia(ARRASTRE, bajo); hacia(MURO_D, Math.max(0, muro) * (1 - cerca * .5));
    const suelta = 1 - .55 * cerca;
    P.copy(B.p); P.x += C1 * .016 * amp * suelta + RS.x.x; P.y += -Math.abs(S1) * .020 * amp + RS.y.x + Math.sin(reloj * 1.7) * .003 * (1 - pisa); P.z += (S1 * .045 * corre * suelta + .010 * Math.sin(f * 2)) * amp + RS.z.x;
    P.x += muro > 0 ? 0 : -.02 * muro; P.y += .02 * Math.abs(muro);
    E.set(RS.a.x + S1 * .085 * corre * amp * suelta + Math.sin(f * 2) * .020 * amp + Math.sin(reloj * 1.3) * .010 * (1 - pisa), RS.b.x + S1 * .045 * amp * suelta, RS.c.x + Math.min(0, muro) * .20 + C1 * .035 * amp * suelta); Q.setFromEuler(E).multiply(B.q);
    if (muro > .3 && e.muro > 0 && tajo < 0) {  // que la punta quede justo en el plano del muro, mire donde mire
      punta(P, Q, BASE - LARGO, a); a.x *= R.scale.x; a.y *= R.scale.y; cam.localToWorld(a); const s = (a.x - e.x) * e.nx + (a.z - e.z) * e.nz + .37; Q.premultiply(Q0.setFromAxisAngle(b.set(0, 1, 0), -lim(s, -.5, .45) * sm((muro - .3) / .6)));
    }
    if (cruce < .62 && tajo < 0) {             // espadas trabadas: aguanta temblando, empuja y queda arriba, lista para rematar
      cruce += w; const s = cruce < .03 ? cruce / .03 : 1, A = TAJOS[2][0], g = sm((cruce - .16) / .14), fin = 1 - sm((cruce - .46) / .16), tr = Math.exp(-cruce * 14);
      a.copy(CHOQUE.p).lerp(A.p, g * .85); Q0.slerpQuaternions(CHOQUE.q, A.q, g * .85); a.z -= .05 * Math.sin(Math.min(1, cruce / .16) * Math.PI); a.x += Math.sin(reloj * 97) * .006 * tr; a.y += Math.sin(reloj * 131) * .005 * tr;
      P.lerp(a, s * fin); Q.slerp(Q0, s * fin);
    }
    if (alista > .01 && tajo < 0) {            // volando hacia un rival: la espada atrás, lista
      const A = TAJOS[0][0]; P.lerp(a.copy(A.p).setZ(A.p.z - .06), alista * .9); Q.slerp(A.q, alista * .8); P.x += Math.sin(reloj * 77) * .003 * alista;
    }
    if (saca < 1) {                            // desenvaina
      saca += w / (.50 * sacaV); const x = lim(saca, 0, 1), g = 1 - Math.pow(1 - lim(x / .62, 0, 1), 2.4), y = sm((x - .60) / .40);
      if (g < .5) { a.lerpVectors(SACA[0].p, SACA[1].p, g * 2); Q0.slerpQuaternions(SACA[0].q, SACA[1].q, g * 2); } else { a.lerpVectors(SACA[1].p, SACA[2].p, g * 2 - 1); Q0.slerpQuaternions(SACA[1].q, SACA[2].q, g * 2 - 1); }
      P.lerpVectors(a, b.copy(P), y); Q.slerpQuaternions(Q0, Q1.copy(Q), y);
    }
    if (gira < 1 && tajo < 0) {                // después de cortar: un molinete o una sacudida seca
      gira += w / .42; const x = lim(gira, 0, 1), y = Math.sin(x * Math.PI);
      if (giraN % 2) { P.lerp(VUELTA.p, sm(Math.min(x, 1 - x) * 4)); Q.multiply(Q0.setFromAxisAngle(EJE, -Math.PI * 2 * sm(x))); }
      else { const g = x < .38 ? sm(x / .38) : 1 - sm((x - .38) / .62); P.x += .10 * g; P.y -= .05 * g; Q.premultiply(Q0.setFromAxisAngle(a.set(.55, .15, -.82).normalize(), 1.25 * g)); }
      P.y -= .01 * y;
    }
    if (tajo >= 0) {
      t += w; if (t < T1) { barrido(k, t, act.p, act.q); }
      else { const C = TAJOS[k][2], q = lim((t - T1) / (T2 - T1), 0, 1), s = sm(Math.max(0, q - .10) / .90), pasa = Math.sin(Math.min(1, q * 2.2) * Math.PI) * .035, D = SIGUE[k]; act.p.copy(C.p); act.q.copy(C.q); if (her) dirige(act.p, act.q, 1); act.p.lerp(P, s); act.q.slerp(Q, s); act.p.addScaledVector(D, pasa); if (q >= 1) tajo = -1; }
    } else if (est0 < .5) { est0 += w; const s = est0 < .04 ? sm(est0 / .04) : est0 < .27 ? 1 : 1 - sm((est0 - .27) / .23); act.p.lerpVectors(P, ESTOCADA.p, s); act.q.slerpQuaternions(Q, ESTOCADA.q, s); act.p.x += Math.sin(reloj * 90) * .002 * s; }
    else { act.p.copy(P); act.q.copy(Q); }
    if (reb > .01) { reb *= Math.exp(-dt * 9); Q.setFromAxisAngle(a.set(.6, rebL * .8, 0).normalize(), reb * .75 + Math.sin(reloj * 85) * .05 * reb); act.q.premultiply(Q); act.p.z += reb * .10; act.p.y += reb * .05; }
    if (muerta > 0) { const s = sm(muerta * 3); act.p.y -= .30 * s; act.p.x += .08 * s; Q.setFromAxisAngle(a.set(.3, 0, -1).normalize(), 1.0 * s); act.q.premultiply(Q); }
    act.p.x *= cel;
  }
  /* Hacia dónde sigue la mano cuando el tajo ya pasó. */
  const SIGUE = [V(-1, -.8, .2), V(1, .2, .2), V(0, -.8, .2), V(.8, .8, .2), V(-.8, .8, .2)], Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion();

  // ---------- las manos: la derecha siempre en el mango; la izquierda también, salvo que tenga algo que tocar ----------
  let toma = 0, suelta = 'baja', sueltaK = 0, repasa = 3; const PD = V(), QD = new THREE.Quaternion(), PM = V(), QM = new THREE.Quaternion(), REP = [0, 0, 0, 0, 0];
  function manos(e, dt, v) {
    S.makeRotationFromQuaternion(act.q).setPosition(act.p); H[ESPADA].copy(S); HOJA.matrix.copy(S);
    MA.enMango(DER, S, TOMA_D, ROL_D, PD, QD, cel, dt); MA.pon(DER, PD, QD, dD, cel);
    // ¿qué hace la izquierda?
    const toca = tacto.cuadro(e, dt, cam, R.scale, cel, v, { ocupada: palma > .1 || (tajo >= 0 && t < .30) || cruce < .5 || saca < .7 || muerta > 0 || alista > .3 }); let quiere = null, rap = 12;
    if (muerta) quiere = 'aire'; else if (palma > .1) { quiere = 'palma'; rap = 46; } else if (saca < .62) { quiere = 'saca'; rap = 30; } else if (est0 < .3) { quiere = 'libre'; rap = 26; } else if (gira < .92 && giraN % 2 && tajo < 0) { quiere = 'libre'; rap = 20; } else if (vuela > .75 && e.vy < -7.5 && tajo < 0 && est0 > .5 && !(cerca > .5)) quiere = 'aire';
    if (quiere) suelta = quiere; const I0 = SUELTA[suelta], kk = 1 - Math.exp(-dt * rap);
    izq.p.lerp(a.copy(I0.p).setX(I0.p.x * cel), kk); izq.q.slerp(I0.q, kk); toma += ((quiere ? 0 : 1) - toma) * (1 - Math.exp(-dt * (quiere ? 16 : 13)));
    MA.enMango(IZQ, S, TOMA_I, ROL_I, PM, QM, cel, dt); const g = sm(toma); P.copy(izq.p); P.x += RS.x.x * .8; P.y += RS.y.x * .8 + (suelta === 'aire' ? Math.sin(reloj * 9) * .006 : 0); Q.copy(izq.q); P.lerp(PM, g); Q.slerp(QM, g); P.y -= Math.sin(g * Math.PI) * .03; P.x -= Math.sin(g * Math.PI) * .03;
    // de a ratos afloja y vuelve a cerrar los dedos, uno tras otro
    repasa -= dt; if (repasa < 0) repasa = 3.5 + Math.random() * 4; const u0 = repasa < .7 ? 1 - repasa / .7 : -1; for (let i = 0; i < 5; i++) REP[i] = u0 < 0 ? 0 : Math.max(0, Math.sin(lim((u0 - i * .10) / .55, 0, 1) * Math.PI)) * .42;
    const kd = 1 - Math.exp(-dt * (quiere ? 18 : 22)); MA.hacia(dI, IZQ, g > .72 ? 'agarre' : I0.gesto, toca.k > .3 ? 0 : kd); if (g > .95 && u0 >= 0) MA.hacia(dI, IZQ, 'relajada', kd, REP);
    if (toca.k > .002) { const f = sm(toca.k); P.lerp(toca.p, f); Q.slerp(toca.q, f); MA.hacia(dI, IZQ, toca.gesto, f * (1 - Math.exp(-dt * 26))); }
    MA.pon(IZQ, P, Q, dI, cel, toca.k > .5 ? .9 : .55);
  }

  function estela(est) {
    let o = 0; const fin = Math.min(t, T1 + .02);
    if (tajo >= 0 && t > T0) o = t < T1 ? 1 : Math.exp(-(t - T1) * 17); const pasa = est0 < .4 ? 0 : o; ESTELA.visible = pasa > .02; if (!ESTELA.visible) return;
    const cola = .10, ini = Math.max(T0, fin - cola); eu.o.value = pasa * 1.5; eu.s.value = est.tajoN || 0; eu.k.value.setRGB(.80, .93, 1.15).lerp(CAL, golpe * .6);
    for (let j = 0; j < NE; j++) { const s = fin + (ini - fin) * j / (NE - 1); barrido(k, s, P, Q); P.x *= cel; punta(P, Q, BASE - .10, a); ep.setXYZ(j * 2, a.x, a.y, a.z); punta(P, Q, BASE - LARGO * 1.12, a); ep.setXYZ(j * 2 + 1, a.x, a.y, a.z); } ep.needsUpdate = true;
  }
  /* Deslizándose, la punta va rozando el piso: chispas hacia atrás. */
  function arrastra(e, dt) {
    if (e.muro > 0 && muro > .7 && tajo < 0 && ctx.destellos) {       // corriendo por el muro de la derecha, la punta lo raspa
      punta(act.p, act.q, BASE - LARGO, a); R.localToWorld(a); raspa += dt * 70; const n = Math.min(5, raspa | 0); raspa -= n; const s = (a.x - e.x) * e.nx + (a.z - e.z) * e.nz + .36; a.x -= e.nx * s; a.z -= e.nz * s; if (n) ctx.destellos.chispas(a.x, a.y, a.z, n, { dir: { x: e.nx * .5 - e.vx * .03, y: .1, z: e.nz * .5 - e.vz * .03 }, abre: .7, v: 5, piso: e.y, reparte: .03 }); ctx.destellos.brillo(a.x, a.y, a.z, .07 + .04 * Math.random(), 3.2, 1.7, .6, .8); return;
    }
    if (bajo < .6 || tajo >= 0 || !e.suelo || !ctx.destellos) { raspa = 0; return; }
    punta(act.p, act.q, BASE - LARGO, a); R.localToWorld(a); raspa += dt * 90; const n = Math.min(6, raspa | 0); raspa -= n; if (!n) return;
    // la hoja se dibuja cerca de los ojos: el punto del piso está en la misma línea de la mirada
    b.copy(a).sub(cam.position); const h = e.y + .02 - cam.position.y; if (b.y > -.05) return; const l = Math.min(6, h / b.y); a.copy(cam.position).addScaledVector(b, l); c.set(e.vx, 0, e.vz).normalize();
    ctx.destellos.chispas(a.x + e.vx * .02, e.y + .03, a.z + e.vz * .02, n, { dir: { x: c.x * .55, y: .42, z: c.z * .55 }, abre: .8, v: 7, piso: e.y, reparte: .05 }); ctx.destellos.brillo(a.x, e.y + .04, a.z, .10 + .05 * Math.random(), 3.2, 1.7, .6, .8);
  }
  const CAL = new THREE.Color(1.5, .8, .35), REF = Math.tan(74 * Math.PI / 360);

  return {
    listo, get manos() { return MA; },
    reinicia() { tajo = -1; t = 9; est0 = cruce = gira = luzH = 9; pide = reb = golpe = muerta = imp = muro = bajo = cerca = corre = vuela = toma = palma = alista = 0; suelta = 'baja'; tacto?.reinicia(); PIE?.reinicia(); gA = null; saca = 0; sacaV = 1.25; for (const n in RS) RS[n].x = RS[n].v = 0; },
    evento(ev, est) {
      tacto?.evento(ev, est); PIE?.evento(ev); const q = ev[0], lado = k === 1 || k === 3 ? -1 : 1;
      if (q === 'tajo') { desde.p.copy(act.p); desde.p.x /= cel || 1; desde.q.copy(act.q); k = ctx.tajoK || 0; tajo = 1; t = 0; est0 = cruce = gira = saca = 9; golpe = pide = 0; her = null; }
      else if (q === 'corta') { golpe = 1; pide = .001; if (ev[2] > 0) { her = ctx.herida; busca(); } }
      else if (q === 'cruza') { cruce = 0; tajo = -1; golpe = 1; reb = .25; rebL = lado; gira = 9; empuja('z', 1.1); empuja('y', .5); empuja('a', 2.2); }
      else if (q === 'rompe') { if (ev[2] !== 'bolos') { palma = ev[2] === 'embate' ? 1 : 0; empuja('z', 1.3); empuja('a', -1.6); empuja('y', -.5); gira = 9; } }
      else if (q === 'vuela') { imp = 1; gira = saca = 9; pide = 0; empuja('z', 1.4); empuja('a', 2.0); }
      else if (q === 'bloquea' || q === 'para') { reb = q === 'para' ? .75 : 1; rebL = lado; if (tajo >= 0 && t < T1) t = T1; golpe = .7; empuja('z', .8); }
      else if (q === 'devuelve') { if (!her) { her = { x: ev[1], y: ev[2], z: ev[3] }; busca(); } golpe = .8; reb = .22; rebL = lado; } else if (q === 'desvia') reb = .4;
      else if (q === 'poder') { est0 = 0; tajo = -1; gira = 9; } else if (q === 'cargado') late = 1; else if (q === 'impulso') { imp = 1; empuja('z', 1.0); empuja('a', 2.4); empuja('y', -.3); }
      else if (q === 'salto' || q === 'saltoMuro' || q === 'ventila') { empuja('y', -.55); empuja('a', -1.4); } else if (q === 'cae') { const g = Math.min(1, ev[1] / 13); empuja('y', -1.5 * g); empuja('a', -2.6 * g); empuja('c', .8 * g); }
      else if (q === 'muro') empuja('c', ev[1] * -2); else if (q === 'desliza') { empuja('y', .4); empuja('c', 1.2); } else if (q === 'trepa') { empuja('y', .9); empuja('a', 1.5); }
      else if (q === 'muere') muerta = .001; else if (q === 'revive') { this.reinicia(); sacaV = .8; her = null; }
    },
    cuadro(est, dt, al) {
      if (!listos || tibia) return; const juega = ctx.estado() === 'juega' || ctx.estado() === 'pausa'; R.visible = juega; if (!juega) { ctx.destellos?.pinta(dt); return; }
      const w = dt * (est.congela > 0 ? (tajo >= 0 && t > TC && t < T1 ? .3 : 1) * (est.lento ? .5 : 1) : ritmo(est)), viva = ctx.mira ? ctx.mira() : est; reloj += w; cel = lim(cam.aspect / 1.25, .52, 1);
      if (gA === null) { gA = viva.giro; aA = viva.alza; } let dg = viva.giro - gA; dg = ((dg + 2048) % 4096 + 4096) % 4096 - 2048; gA = viva.giro; const da = viva.alza - aA; aA = viva.alza;
      const q = k => 1 - Math.exp(-dt * k), vg = dt > 1e-4 ? lim(dg * G / dt, -7, 7) : 0, va = dt > 1e-4 ? lim(da * G / dt, -5, 5) : 0, v = Math.hypot(est.vx, est.vz);
      META.x = vg * .0085; META.y = -va * .008; META.b = vg * .035; META.a = -va * .035 - (est.suelo || est.muro ? 0 : lim(est.vy * .012, -.12, .10)); META.c = vg * .030; resortes(dt, META);
      bajo += ((est.desl ? 1 : 0) - bajo) * q(13); muro += ((est.muro || 0) - muro) * q(10); vuela += ((est.suelo || est.muro || est.desl ? 0 : 1) - vuela) * q(6); imp *= Math.exp(-dt * 7); palma = Math.max(0, palma - w / .26); alista += ((est.vuelo >= 0 ? 1 : 0) - alista) * q(est.vuelo >= 0 ? 34 : 14); golpe *= Math.exp(-w * 7); late *= Math.exp(-dt * 2); if (muerta) muerta = Math.min(1, muerta + dt * 1.6); carga += (est.poder - carga) * q(9);
      const riv = hayRival(est); cerca += ((riv ? 1 : 0) - cerca) * q(riv ? 9 : 4); corre += ((est.suelo && !est.desl && v > 8 && !riv && tajo < 0 ? 1 : 0) - corre) * q(corre > .5 ? 7 : 3.2); luzH += w;
      // tras un corte, si no queda nadie encima, limpia la hoja con un giro
      if (pide) { pide += w; if (pide > .24 && (tajo < 0 || t > .30)) { pide = 0; if (!riv && !est.desl && !est.muro && gira >= 1 && !muerta) { giraN++; gira = 0; tajo = -1; luzH = 0; ctx.sonido?.evento(['giro'], est); } } }
      const ks = Math.tan(cam.fov * Math.PI / 360) / REF * (cam.aspect < 1 ? .80 : 1); R.scale.set(ks, ks, 1);         // que abrir la vista no estire los brazos
      if (tajo >= 0 && t < T1) busca(); espada(est, w, dt); manos(est, dt, v); PIE.cuadro(est, dt, w, R.scale, brazos); estela(est); arrastra(est, dt);
      ilumina(u, cam.position.x, cam.position.y, cam.position.z, .9, q(7)); u.uCarga.value = carga; u.uLate.value = late * 2 + (est.poder >= 1 ? .5 + .5 * Math.sin(reloj * 6) : 0); u.uBrillo.value = .35; u.uReloj.value = reloj;
      uH.uP.value += ((est.poder >= 1 || est0 < .4 ? 1 + late : 0) - uH.uP.value) * q(8); uH.uT.value = reloj; uH.uGolpe.value = golpe; uH.uLuz.value = saca < 1 ? saca * 1.5 - .2 : luzH < .5 ? luzH * 3 - .1 : -1;
      if ((est0 < .30 || alista > .1) && ctx.destellos) {          // la Estocada: rayas de luz que convergen en la punta
        const e = Math.max(Math.sin(Math.min(1, est0 / .30) * Math.PI), alista * .55); for (let i = 0; i < 9; i++) { const g = i * 2.4 + .4, r = .10 + .05 * (i % 3), l = (i * .37 + reloj * 5) % 1; a.set(Math.cos(g) * r, Math.sin(g) * r - .04, -1.5 - l).applyMatrix4(cam.matrixWorld); b.set(Math.cos(g) * r * 2.6, Math.sin(g) * r * 2.6 - .04, -.55 - l).applyMatrix4(cam.matrixWorld); ctx.destellos.hilo(b.x, b.y, b.z, a.x, a.y, a.z, .0035, 1.6 * e, 3.4 * e, 6 * e); }
      }
      ctx.destellos?.pinta(dt * ritmo(est));
    },
    calidad(c) { if (brazos) brazos.geometry = c === 'baja' ? M.lejos : M.cerca; },
    esconde() { R.visible = false; },
    calienta(si) { tibia = si; ESTELA.visible = si; tacto?.calienta(si); if (si && listos) { R.visible = true; ctx.destellos?.pinta(0); } else if (!si) R.visible = false; },
    suelta() { tacto?.suelta(); cam.remove(R); gH.dispose(); eg.dispose(); ESTELA.material.dispose(); mat?.dispose(); mH?.dispose(); uH.uG?.value.dispose(); },
  };
}
