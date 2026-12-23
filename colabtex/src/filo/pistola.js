/* FILO: la pistola y las manos en primera persona, en los trazados con
   `arma: 'pistola'` (Nivel con pistola). main.js la pone en el lugar de
   espada.js. Todo va en coordenadas de la cámara: una pose es el lugar del
   mango, hacia dónde apunta el cañón y hacia dónde cae la culata. Lo que
   recibe los tiros (cajas, cortinas, bidones, marcas) está en tiros.js. */
import * as THREE from 'three';
import { trae, material, luces, entorno, ENCIMA } from './cuerpos.js';
import { ritmo, piso } from './destellos.js';
import * as tiros from './tiros.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), G = Math.PI / 2048, NQ = () => new THREE.Quaternion();
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
const tramo = (x, a, b) => sm((x - a) / (b - a));          // de 0 a 1 entre a y b
const BALAS = 6, CORREDERA = 16, CARGADOR = 17, GATILLO = 18, BOCA = V(0, .0845, -.187), VENTANA = V(.012, .092, -.02), CUADROS_FUEGO = .05;

const _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V();
const mira = (canon, culata, q = NQ()) => { _z.set(...canon).normalize().negate(); _y.set(...culata).negate(); _x.crossVectors(_y, _z).normalize(); _y.crossVectors(_z, _x); return q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
const pose = (p, canon, culata = [0, -1, 0]) => ({ p: V(...p), q: mira(canon, culata) });
const REPOSO = pose([.155, -.190, -.400], [-.070, .060, -1], [.10, -1, 0]);
const CARRERA = pose([.190, -.200, -.350], [-.200, .300, -1], [.22, -1, -.2]);
const APUNTA = pose([.110, -.158, -.440], [-.006, .008, -1]);
const DOS = pose([.070, -.166, -.430], [-.004, .008, -1]);
const VUELO = pose([.185, -.150, -.420], [-.050, .050, -1], [.42, -.9, 0]);
const DESLIZA = pose([.150, -.120, -.420], [-.030, .020, -1], [.95, -.5, 0]);
const RECARGA = pose([.085, -.120, -.330], [-.300, .420, -.85], [.62, -.72, -.45]);
const SACA = pose([.200, -.460, -.180], [.100, -.900, -.55], [.1, -.4, .9]);

/* La mano izquierda: lugar de la muñeca, dedos, dorso y cuánto se cierra. */
const mano = (p, dedos, dorso, c) => ({ p: V(...p), q: (() => { _y.set(...dedos).normalize(); _z.set(...dorso); _x.crossVectors(_y, _z).normalize(); _z.crossVectors(_x, _y); return NQ().setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); })(), c });
const IZQ = {
  corre: mano([-.27, -.275, -.42], [.22, .45, -.86], [-.75, .62, .15], .82), aire: mano([-.36, -.17, -.50], [-.30, .35, -.88], [-.15, .92, .35], .16), muroI: mano([-.33, -.12, -.48], [-.12, .66, -.74], [.92, .30, .14], .05), muroD: mano([-.36, -.30, -.44], [-.2, .45, -.86], [-.5, .8, .3], .3),
  desliza: mano([-.34, -.22, -.45], [-.35, -.15, -.92], [-.10, .98, -.12], .10), impulso: mano([-.34, -.40, -.18], [-.1, .1, -1], [-.7, .7, 0], .9), baja: mano([-.24, -.52, -.26], [.1, .3, -.9], [-.7, .7, .1], .7),
};
/* Respecto de la pistola: sosteniendo el mango y metiendo el cargador. */
const SOSTEN = mano([-.066, -.040, .066], [.30, .10, -.95], [-.92, -.05, -.30], .60);
const BAJO_MANGO = mano([-.020, -.205, .070], [.10, .72, -.68], [-.20, -.62, -.75], .78);

/* El destello del cañón: una estrella irregular con centro blanco. */
function fuego() {
  const g = new THREE.BufferGeometry(), p = [], u = [], i = []; const cara = (a, b, c, d, k) => { const n = p.length / 3; p.push(...a, ...b, ...c, ...d); u.push(0, 0, k, 1, 0, k, 1, 1, k, 0, 1, k); i.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  const r = .115, l = .30; cara([-r, -r, 0], [r, -r, 0], [r, r, 0], [-r, r, 0], 0);
  for (const a of [.3, 1.35, 2.4]) { const c = Math.cos(a) * .055, s = Math.sin(a) * .055; cara([-c, -s, 0], [c, s, 0], [c, s, -l], [-c, -s, -l], 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 3)); g.setIndex(i);
  const uo = { o: { value: 0 }, s: { value: 0 } };
  return new THREE.Mesh(g, Object.assign(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: uo,
    vertexShader: 'attribute vec3 uvk; varying vec3 v; void main() { v = uvk; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); ' + ENCIMA + ' }',
    fragmentShader: `varying vec3 v; uniform float o, s; float az(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + s) * 43758.5453); }
      float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1, 0)), f.x), mix(az(i + vec2(0, 1)), az(i + 1.), f.x), f.y); }
      void main() { float k;
        if (v.z < .5) { vec2 p = v.xy * 2. - 1.; float r = length(p), a = atan(p.y, p.x), pu = .34 + .62 * pow(abs(cos(a * 2.5 + s)), 7.) * (.55 + .6 * ru(vec2(a * 1.6 + 9., 1.))); k = pow(max(0., 1. - r / pu), 1.5) * 1.5 + exp(-r * r * 26.) * 2.2; }
        else { float x = abs(v.x * 2. - 1.), y = v.y, w = mix(.42, .95, sin(min(1., y * 1.7) * 1.57)) * (1. - y * y); k = pow(max(0., 1. - x / max(.02, w)), 1.4) * (1. - y) * (.55 + .9 * ru(vec2(v.x * 5., y * 7.))) * 1.6; }
        gl_FragColor = vec4(mix(vec3(9., 2.6, .5), vec3(13., 9., 5.), min(1., k)) * k * o, 1.); }` }), { userData: uo }));
}

export function crea(ctx) {
  const { camara: cam, escena, caja } = ctx, R = new THREE.Group(); cam.add(R); R.visible = false;
  const ilumina = luces(ctx), T = tiros.crea(ctx); let M = null, mat = null, u = null, H = null, brazos = null, listos = false, tibia = false;
  const F = fuego(); F.geometry.setAttribute('uvk', F.geometry.attributes.uv); F.geometry.deleteAttribute('uv'); F.frustumCulled = false; F.renderOrder = 8; F.visible = false; R.add(F);

  // ---------- cuántas quedan: seis luces sobre la corredera y seis marcas junto a la mira ----------
  const lg = new THREE.PlaneGeometry(.0034, .0052).rotateX(-Math.PI / 2), LUZ = new THREE.InstancedMesh(lg, new THREE.ShaderMaterial({
    vertexShader: 'varying vec3 k; void main() { k = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); ' + ENCIMA + ' }', fragmentShader: 'varying vec3 k; void main() { gl_FragColor = vec4(k, 1.); }' }), BALAS);
  LUZ.frustumCulled = false; LUZ.matrixAutoUpdate = false; for (let i = 0; i < BALAS; i++) { LUZ.setMatrixAt(i, _m.makeTranslation(0, .1016, .030 - i * .0085)); LUZ.setColorAt(i, new THREE.Color(1, 1, 1)); } R.add(LUZ);
  const hud = document.createElement('div'); hud.className = 'balas'; hud.setAttribute('aria-hidden', 'true'); hud.innerHTML = '<i></i>'.repeat(BALAS); caja.appendChild(hud); let hudN = -1, hudR = null;

  // ---------- casquillos y cargadores que caen ----------
  const env = entorno(ctx), NC = 14, cg = new THREE.CylinderGeometry(.0052, .0052, .021, 10), CAS = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 1, roughness: .28, envMap: env, envMapIntensity: 2.4 }), NC);
  const NM = 3, mg = new THREE.BoxGeometry(.021, .105, .036), CAR = new THREE.InstancedMesh(mg, new THREE.MeshStandardMaterial({ color: 0x2a2d33, metalness: .8, roughness: .42, envMap: env, envMapIntensity: 1.8 }), NM);
  const suelto = n => Array.from({ length: n }, () => ({ t: 9, p: V(), v: V(), q: NQ(), w: V(), r: .01 })), cas = suelto(NC), car = suelto(NM); let casN = 0, carN = 0; const LEJOS = new THREE.Matrix4().makeScale(0, 0, 0);
  for (const m of [CAS, CAR]) { m.frustumCulled = false; escena.add(m); for (let i = 0; i < m.count; i++) m.setMatrixAt(i, LEJOS); }
  function caen(L, malla, dt, est) {
    let hay = false; for (let i = 0; i < L.length; i++) {
      const o = L[i]; if (o.t > 2.4) continue; hay = true; o.t += dt; o.v.y -= 11 * dt; o.p.addScaledVector(o.v, dt); const w = o.w.length(); if (w > .01) o.q.premultiply(Q0.setFromAxisAngle(a.copy(o.w).divideScalar(w), w * dt));
      if (o.piso === undefined || o.p.y > o.piso + .4) o.piso = piso(est, o.p.x, o.p.y, o.p.z) ?? -1e9; if (o.p.y < o.piso + o.r && o.v.y < 0) { o.p.y = o.piso + o.r; if (o.v.y < -1.2 && L === cas && o.t < 1.5 && !o.sono) { o.sono = true; ctx.sonido?.evento(['casquillo', o.p.x, o.p.y, o.p.z], est); } o.v.y *= -.36; o.v.x *= .6; o.v.z *= .6; o.w.multiplyScalar(.55); }
      if (o.t > 2.4) malla.setMatrixAt(i, LEJOS); else malla.setMatrixAt(i, _m.compose(o.p, o.q, a.setScalar(1)));
    } malla.visible = hay; if (hay) malla.instanceMatrix.needsUpdate = true;
  }

  // ---------- estado ----------
  let gA = null, aA = 0, reloj = 0, cel = 1, firme = 0, dos = 0, corre = 0, vuela = 0, bajo = 0, muro = 0, imp = 0, muerta = 0, saca = 9, sacaV = 1, atras = 0, atrasV = 0, abierta = false, gat = 0, fuegoT = 9, rec = -1, recS = .9, soltado = false, metido = true, carga = 0, late = 0, racha = 0, calor = 0, lado = 1, luzG = 0; const base2 = new THREE.Color(), dir2 = V();
  const act = { p: SACA.p.clone(), q: SACA.q.clone() }, izq = { p: IZQ.baja.p.clone(), q: IZQ.baja.q.clone(), c: .7 }, B = { p: V(), q: NQ() };
  const P = V(), Q = NQ(), a = V(), b = V(), c = V(), S = new THREE.Matrix4(), W = new THREE.Matrix4(), I = new THREE.Matrix4(), J = new THREE.Matrix4(), E = new THREE.Euler(), Q0 = NQ(), Q1 = NQ();
  const hacia = (o, k) => { if (k > .001) { B.p.lerp(o.p, k); B.q.slerp(o.q, k); } };

  /* Dos juegos de resortes: el del cuerpo (la mirada, los saltos) y el del tiro,
     más duro: patea y vuelve antes del próximo disparo. */
  const res = (n, k, d) => ({ k, d, o: Object.fromEntries(n.map(q => [q, { x: 0, v: 0 }])) }), CU = res(['x', 'y', 'z', 'a', 'b', 'c'], 190, 17), TI = res(['z', 'y', 'a', 'b', 'c'], 620, 31), META = { x: 0, y: 0, a: 0, b: 0, c: 0 };
  const empuja = (n, v) => { CU.o[n].v += v; }, patea = (n, v) => { TI.o[n].v += v; };
  function resortes(r, dt, meta) { for (let q = Math.min(dt, .05); q > 1e-6; q -= 1 / 240) { const h = Math.min(q, 1 / 240); for (const n in r.o) { const o = r.o[n]; o.v += (((meta?.[n] || 0) - o.x) * r.k - o.v * r.d) * h; o.x += o.v * h; } } }

  const listo = Promise.all([T.listo, trae(ctx, 'pistola').then(m => {
    M = m; mat = material(ctx, M, { reflejo: 1.7, enMano: true }); u = mat.userData.u; H = u.uH.value; brazos = new THREE.Mesh(ctx.calidad === 'baja' ? M.lejos : M.cerca, mat); brazos.frustumCulled = false; R.add(brazos); listos = true;
  })]);

  /* ¿Hay a quién dispararle delante? Entonces la toma a dos manos. */
  function hayRival(e) {
    const fx = -Math.sin(e.giro * G), fz = -Math.cos(e.giro * G);
    for (const m of e.malos) { if (!m.vivo || Math.abs(m.y - e.y) > 9) continue; const X = m.x - e.x, Z = m.z - e.z, d = Math.hypot(X, Z); if (d < 24 && X * fx + Z * fz > d * .5 && (m.ve || m.estado !== 'quieto')) return true; } return false;
  }
  function arma(e, w, dt) {
    const v = Math.hypot(e.vx, e.vz), pisa = (e.suelo && !e.desl) || e.muro ? Math.min(1, v / 10.5) : 0, f = ((e.zanc || 0) + (e.pie > 0 ? 1 : 0)) * Math.PI, amp = pisa * (ctx.ajustes.balanceo === false ? .25 : 1), S1 = Math.sin(f), C1 = Math.cos(f), quieta = 1 - .72 * Math.max(firme, dos), o = CU.o, r = TI.o;
    B.p.copy(REPOSO.p); B.q.copy(REPOSO.q); hacia(CARRERA, corre * (1 - firme)); hacia(DOS, dos * (1 - bajo)); hacia(VUELO, vuela * (1 - .5 * dos)); hacia(DESLIZA, bajo); if (firme > .001) { a.copy(APUNTA.p).lerp(DOS.p, dos); if (bajo > .3) a.lerp(DESLIZA.p, bajo * .7); B.p.lerp(a, firme); Q0.copy(APUNTA.q); if (bajo > .1) Q0.slerp(DESLIZA.q, bajo * .75); if (vuela > .1) Q0.slerp(VUELO.q, vuela * .4); B.q.slerp(Q0, firme); }
    // disparando, el cañón mira exactamente al centro: lo que se ve es lo que se le da
    P.copy(B.p); P.x += C1 * .013 * amp * quieta + o.x.x; P.y += -Math.abs(S1) * .017 * amp * (1 - .5 * dos) + o.y.x + Math.sin(reloj * 1.7) * .0025 * (1 - pisa) + r.y.x; P.z += (S1 * .030 * corre + .008 * Math.sin(f * 2)) * amp * quieta + o.z.x + r.z.x;
    P.x += muro > 0 ? -.05 * muro : -.02 * muro; P.y += .02 * Math.abs(muro);
    E.set(o.a.x * quieta + S1 * .055 * corre * amp * quieta + Math.sin(f * 2) * .016 * amp * quieta + r.a.x, o.b.x * quieta + S1 * .035 * amp * quieta + r.b.x, o.c.x + muro * .26 + C1 * .030 * amp * quieta + r.c.x); Q.setFromEuler(E).multiply(B.q);
    if (saca < 1) { saca += w / (.42 * sacaV); const x = sm(saca); P.lerpVectors(SACA.p, a.copy(P), x); Q.slerpQuaternions(SACA.q, Q1.copy(Q), x); P.y += Math.sin(x * Math.PI) * .03; }
    if (rec >= 0) {                            // recarga: ladea la pistola, suelta el vacío, entra el nuevo de un golpe y se cierra
      const g = tramo(rec, 0, .20) * (1 - tramo(rec, .80, 1)), golpe = Math.exp(-Math.pow((rec - .60) * 16, 2)), cierra = Math.exp(-Math.pow((rec - .80) * 18, 2)), fuerte = recS > .5 ? 1 : .8;
      P.lerp(RECARGA.p, g * fuerte); Q.slerp(RECARGA.q, g * fuerte); P.y += golpe * .032 - cierra * .008; P.z += cierra * .014; Q.premultiply(Q0.setFromAxisAngle(a.set(1, .2, 0).normalize(), golpe * .13 - cierra * .06));
    }
    if (muerta > 0) { const s = sm(muerta * 3); P.y -= .30 * s; P.x += .06 * s; Q.premultiply(Q0.setFromAxisAngle(a.set(.6, 0, -1).normalize(), 1.0 * s)); }
    P.x *= cel; act.p.copy(P); act.q.copy(Q);
  }

  // ---------- brazos: antebrazo desde la muñeca hacia un codo fijo (como espada.js) ----------
  const basis = (o, dir, dorso) => { _y.copy(dir).normalize(); _x.crossVectors(_y, dorso).normalize(); _z.crossVectors(_x, _y); return o.makeBasis(_x, _y, _z); };
  function antebrazo(i, muneca, codo, dorso, h) { c.subVectors(codo, muneca); basis(I, a.set(...h.dir), b.set(...h.dorso)); I.transpose(); basis(J, c, dorso); H[i].makeTranslation(muneca.x, muneca.y, muneca.z).multiply(J).multiply(I).multiply(W.makeTranslation(-h.p[0], -h.p[1], -h.p[2])); }
  const cod = V(), mu = V(), dor = V(), ANTE_I = { dir: [0, -1, 0], dorso: [0, 0, 1] }, IP = V(), codo = (m, hombro, o) => o.set(m.x + (hombro * cel - m.x) * .55, m.y * .45 - .50, .06);
  let toma = 0, mete = 0;
  function manos(e, dt) {
    const h = M.huesos; S.makeRotationFromQuaternion(act.q).setPosition(act.p); H[1].copy(S);
    mu.set(...h[0].p).applyMatrix4(S); dor.set(...h[0].dorso).transformDirection(S); codo(act.p, .36, cod); antebrazo(0, mu, cod, dor.clone(), h[0]);
    H[CORREDERA].copy(S).multiply(W.makeTranslation(0, 0, .042 * atras)); { const p = h[GATILLO].p; H[GATILLO].copy(S).multiply(W.makeTranslation(...p)).multiply(J.makeRotationX(-.32 * gat)).multiply(I.makeTranslation(-p[0], -p[1], -p[2])); }
    LUZ.matrix.copy(H[CORREDERA]); LUZ.matrixWorldNeedsUpdate = true;
    // la izquierda: al mango cuando se apunta, al cinturón y al cargador cuando se recarga, y si no a lo suyo
    let I0 = IZQ.corre, rap = 12; if (imp > .3 && rec < 0) { I0 = IZQ.impulso; rap = 24; } else if (e.muro) I0 = e.muro < 0 ? IZQ.muroI : IZQ.muroD; else if (e.desl) I0 = IZQ.desliza; else if (!e.suelo) I0 = IZQ.aire;
    const busca = rec >= 0 && rec < .40, meta = rec >= .30 && rec < .74 ? 1 : 0, quiere = !muerta && rec < 0 && saca >= 1 && !e.muro && !e.desl && (dos > .5 || (firme > .5 && e.suelo)) ? 1 : rec > .82 && dos > .5 ? 1 : 0; if (busca) { I0 = IZQ.baja; rap = recS > .5 ? 16 : 34; }
    const kk = 1 - Math.exp(-dt * rap), v = Math.hypot(e.vx, e.vz), pisa = e.suelo && !e.desl ? Math.min(1, v / 10.5) : 0, f = ((e.zanc || 0) + (e.pie > 0 ? 1 : 0)) * Math.PI;
    izq.p.lerp(a.copy(I0.p).setX(I0.p.x * cel), kk); izq.q.slerp(I0.q, kk); izq.c += (I0.c - izq.c) * kk; toma += (quiere - toma) * (1 - Math.exp(-dt * (quiere ? 20 : 26))); mete = lim(mete + (meta ? 1 : -1) * dt / (recS * (meta ? .24 : .16)), 0, 1);
    P.copy(izq.p); Q.copy(izq.q); let cierra = izq.c; P.y += -Math.cos(f) * .045 * pisa + CU.o.y.x * .8; P.z += Math.cos(f) * (.075 + .055 * corre) * pisa + CU.o.z.x * .6; P.x += CU.o.x.x * .8; if (e.muro < 0) P.z += Math.sin(reloj * 11) * .012;
    const alMango = (o, k, baja = 0) => { if (k < .001) return; IP.copy(o.p); IP.y -= baja; IP.applyMatrix4(S); Q0.copy(act.q).multiply(o.q); P.lerp(IP, k); Q.slerp(Q0, k); cierra += (o.c - cierra) * k; };
    alMango(SOSTEN, sm(toma)); alMango(BAJO_MANGO, sm(mete), .10 * (1 - tramo(rec, .44, .58)));
    const hm = h[3]; W.makeTranslation(-hm.p[0], -hm.p[1], -hm.p[2]); I.makeRotationFromQuaternion(Q).setPosition(P); const MI = H[3].copy(I).multiply(W);
    ANTE_I.p = h[2].p; codo(P, -.36, cod); dor.set(0, 0, 1).applyQuaternion(Q); antebrazo(2, P, cod, dor.clone(), ANTE_I);
    for (let d = 0; d < 4; d++) for (let j = 0; j < 3; j++) {
      const i = 4 + d * 3 + j, p = h[i].p, pul = d === 3; I.makeTranslation(-p[0], -p[1], -p[2]);
      if (pul) J.makeRotationFromEuler(E.set(-cierra * (j ? .55 : .35), cierra * (j ? 0 : .5), cierra * (j ? .55 : .25))); else J.makeRotationX(-cierra * [1.25, 1.45, .85][j] - (1 - cierra) * .05 * d * (j ? 1 : 0));
      J.setPosition(p[0], p[1], p[2]).multiply(I); H[i].multiplyMatrices(H[h[i].padre], J);
    }
    // el cargador: puesto, en la mano izquierda, o ninguno
    if (metido) H[CARGADOR].copy(S); else if (rec >= .30 && rec < .60) { H[CARGADOR].copy(S).multiply(W.makeTranslation(0, -.10 * (1 - tramo(rec, .44, .58)) * .956 - (1 - sm(mete)) * .2, .029 * (1 - tramo(rec, .44, .58)))); } else H[CARGADOR].makeScale(0, 0, 0);
    return MI;
  }

  // ---------- disparo ----------
  const mundo = (p, o) => o.copy(p).applyMatrix4(S).applyMatrix4(R.matrixWorld);
  function sueltaCargador() { soltado = true; metido = false; const o = car[carN++ % NM]; a.set(0, -.10, .035); R.updateMatrixWorld(); mundo(a, o.p); act.q.clone(); o.q.copy(cam.quaternion).multiply(act.q); o.v.set(0, -1.4, 0).applyQuaternion(o.q); o.v.x += velo.x; o.v.z += velo.z; o.w.set(2, 1, -3); o.t = 0; o.r = .02; o.piso = undefined; }
  const velo = V();
  function dispara(est) {
    fuegoT = 0; luzG = 1; F.userData.s.value = Math.random() * 50; F.rotation.z = Math.random() * 6.28; F.scale.setScalar(.85 + Math.random() * .4); atrasV = 26; gat = 1; firme = 1; racha = Math.min(1, racha + .22); calor = Math.min(1, calor + .3); lado = -lado;
    const k = 1 - .25 * dos; patea('z', 2.5 * k); patea('y', .55 * k); patea('a', 5.4 * k); patea('b', (.6 + Math.random() * .8) * lado * k); patea('c', 1.4 * lado * k);
    R.updateMatrixWorld(); mundo(BOCA, b); ctx.mundo.destello?.(b.x, b.y, b.z, [1, .62, .30], 9); T.traza(b, est.traza);
    const o = cas[casN++ % NC]; mundo(VENTANA, o.p); a.set(1.7 + Math.random() * .8, 1.7 + Math.random() * .7, .5 + Math.random() * .5).applyQuaternion(cam.quaternion); o.v.copy(a); o.v.x += est.vx * .9; o.v.z += est.vz * .9; o.q.setFromEuler(E.set(1.5, cam.rotation.y, 0)); o.w.set(Math.random() * 30 - 15, Math.random() * 20, Math.random() * 40 - 20); o.t = 0; o.r = .006; o.piso = undefined; o.sono = false;
  }

  function pintaHud(est) {
    const n = est.cargador, r = est.recargaT > 0; if (n === hudN && r === hudR) return; hudN = n; hudR = r; hud.className = 'balas' + (r ? ' recarga' : '') + (n <= 1 && !r ? ' pocas' : ''); if (r) hud.style.setProperty('--t', recS + 's');
    for (let i = 0; i < BALAS; i++) { hud.children[i].className = i < n ? 'si' : ''; LUZ.setColorAt(i, C3.setRGB(...(i < n ? n <= 2 ? [5, .7, .25] : [1.4, 4.2, .9] : [.03, .035, .03]))); } LUZ.instanceColor.needsUpdate = true;
  }
  const C3 = new THREE.Color(), REF = Math.tan(74 * Math.PI / 360);

  return {
    listo, tiros: T,
    reinicia(est) { firme = dos = corre = vuela = bajo = muro = imp = muerta = atras = atrasV = gat = racha = calor = toma = mete = luzG = 0; fuegoT = 9; rec = -1; metido = true; abierta = false; gA = null; saca = 0; sacaV = 1.2; hudN = -1; for (const r of [CU, TI]) for (const n in r.o) r.o[n].x = r.o[n].v = 0; T.reinicia?.(est); },
    evento(ev, est) {
      const q = ev[0]; T.evento(ev, est);
      if (q === 'tiro') { if (rec >= 0) { rec = -1; metido = true; } dispara(est); abierta = ev[2] === 0; }
      else if (q === 'seco') { gat = 1; patea('a', -.8); patea('z', .2); }
      else if (q === 'recarga') { if (rec < 0 || rec > .4) { rec = 0; soltado = false; } recS = ev[1]; abierta = abierta || est.cargador === 0; }
      else if (q === 'lista') { rec = -1; metido = true; abierta = false; }
      else if (q === 'poder') { firme = 1; empuja('z', -.6); } else if (q === 'cargado') late = 1;
      else if (q === 'impulso') { imp = 1; empuja('z', 1.0); empuja('a', 2.0); empuja('y', -.3); }
      else if (q === 'golpeado' || q === 'cruza') empuja('a', 2);
      else if (q === 'salto' || q === 'saltoMuro' || q === 'ventila') { empuja('y', -.5); empuja('a', -1.2); } else if (q === 'cae') { const g = Math.min(1, ev[1] / 13); empuja('y', -1.4 * g); empuja('a', -2.2 * g); empuja('c', .8 * g); }
      else if (q === 'muro') empuja('c', ev[1] * -2); else if (q === 'desliza') { empuja('y', .4); empuja('c', 1.2); } else if (q === 'trepa') { empuja('y', .9); empuja('a', 1.5); }
      else if (q === 'muere') muerta = .001; else if (q === 'revive') { this.reinicia(est); sacaV = .8; }
    },
    cuadro(est, dt, al) {
      if (!listos || tibia) return; const juega = ctx.estado() === 'juega' || ctx.estado() === 'pausa'; R.visible = juega; hud.classList.toggle('ve', juega); T.cuadro(est, dt, al); if (!juega) { ctx.destellos?.pinta(dt); return; }
      const w = dt * (est.congela > 0 ? .7 : 1) * (est.lento ? .5 : 1), viva = ctx.mira ? ctx.mira() : est; reloj += w; cel = lim(cam.aspect / 1.25, .52, 1); velo.set(est.vx, 0, est.vz);
      if (gA === null) { gA = viva.giro; aA = viva.alza; } let dg = viva.giro - gA; dg = ((dg + 2048) % 4096 + 4096) % 4096 - 2048; gA = viva.giro; const da = viva.alza - aA; aA = viva.alza;
      const q = k => 1 - Math.exp(-dt * k), vg = dt > 1e-4 ? lim(dg * G / dt, -7, 7) : 0, va = dt > 1e-4 ? lim(da * G / dt, -5, 5) : 0, v = Math.hypot(est.vx, est.vz);
      META.x = vg * .007; META.y = -va * .007; META.b = vg * .030; META.a = -va * .030 - (est.suelo || est.muro ? 0 : lim(est.vy * .010, -.10, .08)); META.c = vg * .035; resortes(CU, dt, META); resortes(TI, w, null);
      bajo += ((est.desl ? 1 : 0) - bajo) * q(13); muro += ((est.muro || 0) - muro) * q(10); vuela += ((est.suelo || est.muro || est.desl ? 0 : 1) - vuela) * q(6); imp *= Math.exp(-dt * 7); late *= Math.exp(-dt * 2); racha *= Math.exp(-dt * 1.5); calor *= Math.exp(-dt * .8); if (muerta) muerta = Math.min(1, muerta + dt * 1.6); carga += (est.poder - carga) * q(9);
      const riv = hayRival(est), tira = est.quieta < .55 && est.tiroN > 0; firme += ((tira ? 1 : 0) - firme) * q(tira ? 40 : 5); dos += ((riv ? 1 : 0) - dos) * q(riv ? 9 : 3.5); corre += ((est.suelo && !est.desl && v > 8 && !riv && !tira ? 1 : 0) - corre) * q(4);
      // corredera: sale disparada hacia atrás y un resorte la devuelve; sin balas queda atrás
      { atrasV -= (abierta && atras > .6 ? 0 : 900 * atras * .55 + 30) * w; atras += atrasV * w; if (atras > 1) { atras = 1; atrasV = Math.min(0, atrasV) - 6; } if (atras < 0) { atras = 0; atrasV = 0; } if (abierta && (rec < 0 || rec < .80)) { if (atras > .9 || atrasV <= 0) { atras = Math.max(atras, .92); atrasV = 0; } } } gat *= Math.exp(-w * 16);
      if (rec >= 0) { rec = lim(1 - est.recargaT / recS, rec, 1); if (!soltado && rec > .16) sueltaCargador(); if (rec >= .60) metido = true; if (rec > .80) abierta = false; }
      const ks = Math.tan(cam.fov * Math.PI / 360) / REF * (cam.aspect < 1 ? .80 : 1); R.scale.set(ks, ks, 1);
      arma(est, w, dt); manos(est, dt); pintaHud(est);
      // el fogonazo dura tres cuadros y alumbra las manos
      fuegoT += dt; F.visible = fuegoT < CUADROS_FUEGO; if (F.visible) { F.position.copy(BOCA).applyMatrix4(S); F.quaternion.copy(act.q); F.rotateZ(F.userData.s.value); F.userData.o.value = Math.pow(1 - fuegoT / CUADROS_FUEGO, .7); }
      u.uLc.value[2].copy(base2); if (dir2.lengthSq()) u.uLd.value[2].copy(dir2); ilumina(u, cam.position.x, cam.position.y, cam.position.z, .9, q(7)); base2.copy(u.uLc.value[2]); dir2.copy(u.uLd.value[2]); luzG *= Math.exp(-dt * 34); if (luzG > .02) { a.set(-.15, .45, -.9).transformDirection(cam.matrixWorld); u.uLd.value[2].copy(a); u.uLc.value[2].setRGB(9 * luzG, 5.2 * luzG, 2.2 * luzG); }
      if (calor > .35 && fuegoT > .05) { mundo(BOCA, b); T.hilillo(b, calor, dt); }
      u.uCarga.value = carga; u.uLate.value = late * 2 + (est.poder >= 1 ? .5 + .5 * Math.sin(reloj * 6) : 0); u.uBrillo.value = .35;
      caen(cas, CAS, w, est); caen(car, CAR, w, est);
      ctx.destellos?.pinta(dt * ritmo(est));
    },
    ajusta(o) { T.ajusta?.(o); }, cambia(e) { if (e !== 'juega' && e !== 'pausa') hud.classList.remove('ve'); },
    calidad(k) { if (brazos) brazos.geometry = k === 'baja' ? M.lejos : M.cerca; T.calidad?.(k); },
    calienta(si) { tibia = si; F.visible = si; CAS.visible = CAR.visible = si; if (si) F.userData.o.value = 0; T.calienta(si); if (si && listos) { R.visible = true; ctx.destellos?.pinta(0); } else if (!si) R.visible = false; },
    suelta() { cam.remove(R); hud.remove(); T.suelta(); escena.remove(CAS, CAR); for (const m of [F, LUZ, CAS, CAR]) { m.geometry.dispose(); m.material.dispose(); m.dispose?.(); } mat?.dispose(); },
  };
}
