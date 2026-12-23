/* FILO, combate: la espada y los brazos en primera persona (Combate).
   Todo va en coordenadas de la cámara. Una pose de la espada se escribe como
   lugar de la mano, hacia dónde va la hoja y hacia dónde mira el filo; los
   antebrazos salen solos hacia unos codos fijos. */
import * as THREE from 'three';
import { trae, material, luces, entorno, LUCES, ENCIMA } from './cuerpos.js';
import { ritmo } from './destellos.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), G = Math.PI / 2048;
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
const LARGO = .88, BASE = -.095;                // de la hoja, y dónde empieza

/* Un giro desde «hacia dónde va −z» y «hacia dónde va −y». */
const _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V();
const mira = (hoja, filo, q = new THREE.Quaternion()) => { _z.set(...hoja).normalize().negate(); _y.set(...filo).negate(); _x.crossVectors(_y, _z).normalize(); _y.crossVectors(_z, _x); return q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
const pose = (p, hoja, filo) => ({ p: V(...p), q: mira(hoja, filo) });
const REPOSO = pose([.235, -.245, -.44], [.03, .64, -.74], [-.26, -.60, -.58]);
/* Los tres tajos: preparación, medio y final. El medio y el sentido del barrido
   definen el plano, que es el mismo con que cortes.js parte al rival. */
const TAJOS = [
  [pose([.30, .03, -.32], [.62, .74, -.25], [-.62, -.10, -.77]), pose([.10, -.14, -.52], [-.09, .13, -1], [-.80, -.60, 0]), pose([-.25, -.27, -.40], [-.80, -.52, -.30], [-.25, -.35, .90])],
  [pose([-.22, -.17, -.34], [-.93, -.12, -.34], [.30, .05, -.95]), pose([.04, -.17, -.53], [-.03, .16, -1], [.98, .20, 0]), pose([.34, -.07, -.38], [.92, .26, -.28], [.30, .10, .95])],
  [pose([.09, .04, -.32], [.10, .86, .50], [.02, .45, -.89]), pose([.13, -.17, -.50], [-.13, .19, -1], [-.10, -1, -.18]), pose([.03, -.38, -.44], [-.05, -.80, -.60], [-.05, -.60, .80])],
];
const ESTOCADA = pose([.13, -.19, -.54], [-.13, .20, -1], [-.45, -.89, 0]);
/* La hoja pasa por el centro a los 0,03 s: junto con el corte (CRUCE, en
   cortes.js). Después frena dentro del cuerpo mientras dura la pausa. */
const T0 = .008, T1 = .11, T2 = .42, TC = .034, GIRO = 25 * Math.PI / 180;

/* La mano izquierda: lugar, dedos, dorso y cuánto se cierra (0–1). */
const mano = (p, dedos, dorso, c) => ({ p: V(...p), q: (() => { const q = new THREE.Quaternion(); _y.set(...dedos).normalize(); _z.set(...dorso); _x.crossVectors(_y, _z).normalize(); _z.crossVectors(_x, _y); return q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); })(), c });
const IZQ = {
  corre: mano([-.27, -.36, -.36], [.22, .45, -.86], [-.75, .62, .15], .82), aire: mano([-.40, -.24, -.46], [-.30, .35, -.88], [-.15, .92, .35], .16), muroI: mano([-.36, -.17, -.44], [-.12, .66, -.74], [.92, .30, .14], .05), muroD: mano([-.36, -.30, -.44], [-.2, .45, -.86], [-.5, .8, .3], .3),
  desliza: mano([-.38, -.30, -.40], [-.35, -.15, -.92], [-.10, .98, -.12], .10), impulso: mano([-.34, -.40, -.18], [-.1, .1, -1], [-.7, .7, 0], .9), baja: mano([-.32, -.62, -.30], [.1, .3, -.9], [-.7, .7, .1], .7),
};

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
  const m = new THREE.MeshStandardMaterial({ color: 0xc9d0d8, metalness: 1, roughness: .16, envMap: entorno(ctx), envMapIntensity: 2.6 }); u.uG = { value: grabado() }; u.uP = { value: 0 }; u.uT = { value: 0 }; u.uGolpe = { value: 0 };
  m.customProgramCacheKey = () => 'filo-hoja'; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = 'varying vec2 vH; varying float vCara;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = uv; vCara = position.x;').replace('#include <project_vertex>', '#include <project_vertex>\n' + ENCIMA);
    s.fragmentShader = `varying vec2 vH; varying float vCara; uniform sampler2D uG; uniform float uP, uT, uGolpe; uniform vec3 uLd[${LUCES}], uLc[${LUCES}];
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
        totalEmissiveRadiance += vec3(.42, .75, 1.35) * uP * (bor * (.55 + ray2) + le * 2.4 + .05 * ray2) + vec3(1., .55, .25) * uGolpe * bor * 1.6;`)
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
        for (int i = 0; i < ${LUCES}; i++) { IncidentLight L; L.direction = normalize((viewMatrix * vec4(uLd[i], 0.)).xyz); L.color = uLc[i]; L.visible = true; RE_Direct(L, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); }`);
  }; return m;
}

export function crea(ctx) {
  const { camara: cam, escena } = ctx, R = new THREE.Group(); cam.add(R); R.visible = false;
  const ilumina = luces(ctx); let M = null, mat = null, u = null, brazos = null, H = null;
  const gH = hoja(), uH = { uLd: null, uLc: null }; let mH = null, HOJA = null;
  // estado de la animación
  let tajo = -1, t = 9, desde = { p: V(), q: new THREE.Quaternion() }, est0 = 9, reb = 0, rebL = 1, golpe = 0, cae = 0, muerta = 0, lx = 0, ly = 0, gA = null, aA = 0, bajo = 0, muro = 0, imp = 0, aire = 0, reloj = 0, carga = 0, late = 0, cel = 0, listos = false, tibia = false;   // tibia: mientras se calienta la tarjeta, todo a la vista
  const act = { p: REPOSO.p.clone(), q: REPOSO.q.clone() }, izq = { p: IZQ.baja.p.clone(), q: IZQ.baja.q.clone(), c: .7 };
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
    M = m; mat = material(ctx, M, { reflejo: 1.7, enMano: true }); u = mat.userData.u; H = u.uH.value; brazos = new THREE.Mesh(M.cerca, mat); brazos.frustumCulled = false; R.add(brazos);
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

  function espada(e, w, dt, viva) {
    // reposo con vida: balanceo al correr, retraso de la mirada, salto, muro, deslizarse
    const v = Math.hypot(e.vx, e.vz), pisa = (e.suelo && !e.desl) || e.muro ? Math.min(1, v / 10.5) : 0, f = ((e.zanc || 0) + (e.pie > 0 ? 1 : 0)) * Math.PI, bal = ctx.ajustes.balanceo === false ? .25 : 1;
    P.copy(REPOSO.p); P.x += Math.cos(f) * .014 * pisa * bal + lx * .5; P.y += -Math.abs(Math.sin(f)) * .014 * pisa * bal + ly * .5 + Math.sin(reloj * 1.7) * .0022 * (1 - pisa) - cae * .05 + aire * .022; P.z += .012 * Math.sin(f * 2) * pisa * bal + .05 * imp;
    P.x += -.05 * bajo + (muro > 0 ? -.06 * muro : -.02 * muro); P.y += .035 * bajo + .02 * Math.abs(muro);
    E.set(lim(ly * 1.6, -.25, .25) + aire * .12 - cae * .22 + .20 * imp + Math.sin(f * 2) * .018 * pisa * bal, lim(lx * 1.9, -.35, .35) + .10 * Math.sin(f) * .3 * pisa, .30 * bajo + muro * .16 + lx * .8); Q.setFromEuler(E).multiply(REPOSO.q);
    if (tajo >= 0) {
      t += w; const k = tajo % 3; if (t < T1) { barrido(k, t, act.p, act.q); }
      else { const C = TAJOS[k][2], q = lim((t - T1) / (T2 - T1), 0, 1), s = sm(Math.max(0, q - .10) / .90), pasa = Math.sin(Math.min(1, q * 2.2) * Math.PI) * .03; act.p.copy(C.p); act.q.copy(C.q); if (her) dirige(act.p, act.q, 1); act.p.lerp(P, s); act.q.slerp(Q, s); act.p.addScaledVector(a.set(k === 1 ? 1 : k ? 0 : -1, k === 1 ? .2 : -.8, .2), pasa); if (q >= 1) tajo = -1; }
    } else if (est0 < .5) { est0 += w; const s = est0 < .04 ? sm(est0 / .04) : est0 < .27 ? 1 : 1 - sm((est0 - .27) / .23); act.p.lerpVectors(P, ESTOCADA.p, s); act.q.slerpQuaternions(Q, ESTOCADA.q, s); act.p.x += Math.sin(reloj * 90) * .002 * s; }
    else { act.p.copy(P); act.q.copy(Q); }
    if (reb > .01) { reb *= Math.exp(-dt * 9); Q.setFromAxisAngle(a.set(.6, rebL * .8, 0).normalize(), reb * .75 + Math.sin(reloj * 85) * .05 * reb); act.q.premultiply(Q); act.p.z += reb * .10; act.p.y += reb * .05; }
    if (muerta > 0) { const s = sm(muerta * 3); act.p.y -= .30 * s; act.p.x += .08 * s; Q.setFromAxisAngle(a.set(.3, 0, -1).normalize(), 1.0 * s); act.q.premultiply(Q); }
    act.p.x *= cel;
  }

  // ---------- brazos: antebrazo desde la muñeca hacia un codo fijo ----------
  const basis = (o, dir, dorso) => { _y.copy(dir).normalize(); _x.crossVectors(_y, dorso).normalize(); _z.crossVectors(_x, _y); return o.makeBasis(_x, _y, _z); };
  function antebrazo(i, muneca, codo, dorso, h) {
    c.subVectors(codo, muneca); basis(I, a.set(...h.dir), b.set(...h.dorso)); I.transpose(); basis(J, c, dorso);
    H[i].makeTranslation(muneca.x, muneca.y, muneca.z).multiply(J).multiply(I).multiply(W.makeTranslation(-h.p[0], -h.p[1], -h.p[2]));
  }
  /* El codo queda abajo y atrás de la mano, tirando al hombro: así la manga nunca muestra su borde. */
  const codo = (m, hombro, o) => o.set(m.x + (hombro * cel - m.x) * .55, m.y * .45 - .50, .06), ANTE_I = { dir: [0, -1, 0], dorso: [0, 0, 1] }, mu = V(), dor = V();
  function manos(e, dt) {
    const h = M.huesos; S.makeRotationFromQuaternion(act.q).setPosition(act.p); H[1].copy(S); HOJA.matrix.copy(S);
    mu.set(...h[0].p).applyMatrix4(S); dor.set(...h[0].dorso).transformDirection(S); codo(act.p, .36, b); antebrazo(0, mu, b, dor.clone(), h[0]);
    // la izquierda elige su pose
    const dos = tajo >= 0 && tajo % 3 === 2 && t > T0 * .3 && t < .30; let I0 = IZQ.corre, rap = 12;
    if (est0 < .3 || imp > .3) { I0 = IZQ.impulso; rap = 24; } else if (e.muro) I0 = e.muro < 0 ? IZQ.muroI : IZQ.muroD; else if (e.desl) I0 = IZQ.desliza; else if (!e.suelo) I0 = IZQ.aire; else if (tajo >= 0) I0 = IZQ.baja;
    const k = 1 - Math.exp(-dt * rap), v = Math.hypot(e.vx, e.vz), pisa = e.suelo && !e.desl ? Math.min(1, v / 10.5) : 0, f = ((e.zanc || 0) + (e.pie > 0 ? 1 : 0)) * Math.PI;
    izq.p.lerp(a.copy(I0.p).setX(I0.p.x * cel), k); izq.q.slerp(I0.q, k); izq.c += (I0.c - izq.c) * k;
    P.copy(izq.p); Q.copy(izq.q); let cierra = izq.c; P.y += -Math.cos(f) * .045 * pisa - cae * .04 + ly * .4; P.z += Math.cos(f) * .075 * pisa; P.x += lx * .4; if (e.muro < 0) { P.z += Math.sin(reloj * 11) * .012; P.y += Math.sin(reloj * 17) * .006; } if (e.desl) P.y += Math.sin(reloj * 23) * .004;
    if (dos) { cierra = 1; P.set(-.012, -.012, .145).applyMatrix4(S); a.set(.62, -.75, -.22).transformDirection(S); b.set(-.72, -.65, 0).transformDirection(S); Q.copy(mano([0, 0, 0], a.toArray(), b.toArray(), 1).q); P.addScaledVector(a, -.085).addScaledVector(b, .030); }
    const im = 3, hm = h[im]; W.makeTranslation(-hm.p[0], -hm.p[1], -hm.p[2]); S.makeRotationFromQuaternion(Q).setPosition(P); H[im].copy(S).multiply(W);
    ANTE_I.p = h[2].p; codo(P, -.36, b); dor.set(0, 0, 1).applyQuaternion(Q); antebrazo(2, P, b, dor.clone(), ANTE_I);
    for (let d = 0; d < 5; d++) for (let j = 0; j < 3; j++) {
      const i = 4 + d * 3 + j, p = h[i].p, pul = d === 4; I.makeTranslation(-p[0], -p[1], -p[2]);
      if (pul) J.makeRotationFromEuler(E.set(-cierra * (j ? .55 : .35), cierra * (j ? 0 : .5), cierra * (j ? .55 : .25))); else J.makeRotationX(-cierra * [1.25, 1.45, .85][j] - (1 - cierra) * .05 * d * (j ? 1 : 0));
      J.setPosition(p[0], p[1], p[2]).multiply(I); H[i].multiplyMatrices(H[h[i].padre], J);
    }
  }

  function estela(e) {
    let o = 0; const k = tajo % 3, fin = Math.min(t, T1 + .02);
    if (tajo >= 0 && t > T0) o = t < T1 ? 1 : Math.exp(-(t - T1) * 17); const pasa = est0 < .4 ? 0 : o; ESTELA.visible = pasa > .02; if (!ESTELA.visible) return;
    const cola = .10, ini = Math.max(T0, fin - cola); eu.o.value = pasa * 1.5; eu.s.value = tajo; eu.k.value.setRGB(.80, .93, 1.15).lerp(CAL, golpe * .6);
    for (let j = 0; j < NE; j++) { const s = fin + (ini - fin) * j / (NE - 1); barrido(k, s, P, Q); P.x *= cel; punta(P, Q, BASE - .10, a); ep.setXYZ(j * 2, a.x, a.y, a.z); punta(P, Q, BASE - LARGO * 1.12, a); ep.setXYZ(j * 2 + 1, a.x, a.y, a.z); } ep.needsUpdate = true;
  }
  const CAL = new THREE.Color(1.5, .8, .35), REF = Math.tan(74 * Math.PI / 360);

  return {
    listo,
    reinicia() { tajo = -1; t = 9; est0 = 9; reb = golpe = cae = muerta = lx = ly = imp = muro = bajo = aire = 0; gA = null; },
    evento(ev, est) {
      const k = ev[0];
      if (k === 'tajo') { desde.p.copy(act.p); desde.p.x /= cel || 1; desde.q.copy(act.q); tajo = (ev[1] - 1) % 3; t = 0; est0 = 9; golpe = 0; her = null; }
      else if (k === 'corta') { golpe = 1; if (ev[2] > 0) { her = ctx.herida; busca(); } } else if (k === 'bloquea') { reb = 1; rebL = tajo % 3 === 1 ? -1 : 1; if (tajo >= 0 && t < T1) t = T1; golpe = .7; }
      else if (k === 'devuelve') { if (!her) { her = { x: ev[1], y: ev[2], z: ev[3] }; busca(); } golpe = .8; reb = .22; rebL = tajo % 3 === 1 ? -1 : 1; } else if (k === 'desvia') reb = .4;
      else if (k === 'poder') { est0 = 0; tajo = -1; } else if (k === 'cargado') late = 1; else if (k === 'impulso') imp = 1; else if (k === 'cae') cae = Math.min(1, ev[1] / 13); else if (k === 'muere') muerta = .001; else if (k === 'revive') { this.reinicia(); her = null; }
    },
    cuadro(est, dt, al) {
      if (!listos || tibia) return; const juega = ctx.estado() === 'juega' || ctx.estado() === 'pausa'; R.visible = juega; if (!juega) { ctx.destellos?.pinta(dt); return; }
      const w = dt * (est.congela > 0 ? (tajo >= 0 && t > TC && t < T1 ? .3 : 1) * (est.lento ? .5 : 1) : ritmo(est)), viva = ctx.mira ? ctx.mira() : est; reloj += w; cel = lim(cam.aspect / 1.25, .52, 1);
      if (gA === null) { gA = viva.giro; aA = viva.alza; } let dg = viva.giro - gA; dg = ((dg + 2048) % 4096 + 4096) % 4096 - 2048; gA = viva.giro; const da = viva.alza - aA; aA = viva.alza;
      const q = k => 1 - Math.exp(-dt * k); lx = lim(lx + dg * G * .10, -.07, .07) * Math.exp(-dt * 9); ly = lim(ly - da * G * .10, -.06, .06) * Math.exp(-dt * 9);
      bajo += ((est.desl ? 1 : 0) - bajo) * q(13); muro += ((est.muro || 0) - muro) * q(10); aire += ((est.suelo || est.muro ? 0 : lim(-est.vy * .12, -1, 1)) - aire) * q(8); imp *= Math.exp(-dt * 7); cae *= Math.exp(-dt * 10); golpe *= Math.exp(-w * 7); late *= Math.exp(-dt * 2); if (muerta) muerta = Math.min(1, muerta + dt * 1.6); carga += (est.poder - carga) * q(9);
      const k = Math.tan(cam.fov * Math.PI / 360) / REF * (cam.aspect < 1 ? .80 : 1); R.scale.set(k, k, 1);         // que abrir la vista no estire los brazos
      if (tajo >= 0 && t < T1) busca(); espada(est, w, dt, viva); manos(est, dt); estela(est);
      ilumina(u, cam.position.x, cam.position.y, cam.position.z, .9, q(7)); u.uCarga.value = carga; u.uLate.value = late * 2 + (est.poder >= 1 ? .5 + .5 * Math.sin(reloj * 6) : 0); u.uBrillo.value = .35;
      uH.uP.value += ((est.poder >= 1 || est0 < .4 ? 1 + late : 0) - uH.uP.value) * q(8); uH.uT.value = reloj; uH.uGolpe.value = golpe;
      if (est0 < .30 && ctx.destellos) {          // la Estocada: rayas de luz que convergen en la punta
        const e = Math.sin(Math.min(1, est0 / .30) * Math.PI); for (let i = 0; i < 9; i++) { const g = i * 2.4 + .4, r = .10 + .05 * (i % 3), l = (i * .37 + reloj * 5) % 1; a.set(Math.cos(g) * r, Math.sin(g) * r - .04, -1.5 - l).applyMatrix4(cam.matrixWorld); b.set(Math.cos(g) * r * 2.6, Math.sin(g) * r * 2.6 - .04, -.55 - l).applyMatrix4(cam.matrixWorld); ctx.destellos.hilo(b.x, b.y, b.z, a.x, a.y, a.z, .0035, 1.6 * e, 3.4 * e, 6 * e); }
      }
      ctx.destellos?.pinta(dt * ritmo(est));
    },
    calidad(c) { if (brazos) brazos.geometry = c === 'baja' ? M.lejos : M.cerca; },
    calienta(si) { tibia = si; ESTELA.visible = si; if (si && listos) { R.visible = true; ctx.destellos?.pinta(0); } else if (!si) R.visible = false; },
    suelta() { cam.remove(R); gH.dispose(); eg.dispose(); ESTELA.material.dispose(); mat?.dispose(); mH?.dispose(); uH.uG?.value.dispose(); },
  };
}
