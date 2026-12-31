/* FILO: la maza y los brazos en primera persona. Mismo oficio que espada.js
   (léase primero): todo en coordenadas de la cámara, y cada pose es el lugar de
   la mano derecha, hacia dónde va la CABEZA y hacia dónde mira la cara que pega.
   Las dos manos van siempre en el mango, separadas: es lo que la hace ver
   pesada. La izquierda solo lo suelta para apoyarse (tacto.js) o tras el embate.
   Las cuentas del golpe son de motor-martillo.js; aquí se sigue `est.tajoP`. */
import * as THREE from 'three';
import motorMazo from '../../../juegos/club/filo/motor-martillo.js';
import { trae, material, luces, ENCIMA } from './cuerpos.js';
import { ritmo, piso } from './destellos.js';
import { crea as creaManos, pose as puesta, DER, IZQ } from './manos.js';
import { crea as creaTacto } from './tacto.js';
import { crea as creaPiernas } from './piernas.js';
import { crea as creaImpacto } from './impacto.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), G = Math.PI / 2048, K = motorMazo.M;
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
const _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V();
const mira = (hoja, filo, q = new THREE.Quaternion()) => { _z.set(...hoja).normalize().negate(); _y.set(...filo).negate(); _x.crossVectors(_y, _z).normalize(); _y.crossVectors(_z, _x); return q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); };
const pose = (p, hoja, filo) => ({ p: V(...p), q: mira(hoja, filo) });

const REPOSO = pose([.150, -.205, -.50], [.42, .56, -.71], [-.72, .20, -.66]);
const CARRERA = pose([.190, -.235, -.46], [.60, .62, -.50], [-.55, .20, -.81]);
const GUARDIA = pose([.190, -.150, -.46], [.66, .52, -.54], [-.52, .12, -.85]);
const VUELO = pose([.120, -.090, -.46], [.52, .80, -.30], [-.30, -.10, -.95]);
const ARRASTRE = pose([.230, -.190, -.44], [.84, -.10, -.53], [-.50, .12, -.86]);
const MURO_D = pose([.080, -.215, -.50], [.10, .62, -.78], [-.80, .20, -.56]);
const TOMAS = [pose([.10, -.62, -.30], [.30, -.75, -.59], [-.8, 0, -.6]), pose([.24, -.10, -.42], [.62, .66, -.42], [-.5, .1, -.86])];   // la recoge desde abajo y la sube al hombro
/* Barridos: atrás, medio y final. Uno va de derecha a izquierda y el otro vuelve. */
const GOLPES = [
  [pose([.330, -.060, -.30], [.90, .38, .22], [-.10, .10, -.99]), pose([.050, -.215, -.52], [.02, .10, -.99], [-.99, -.10, 0]), pose([-.235, -.225, -.42], [-.93, -.12, -.34], [-.32, .10, .94])],
  [pose([-.160, -.120, -.36], [-.88, .40, -.02], [.05, .10, -.99]), pose([.090, -.200, -.54], [-.04, .10, -.99], [.99, -.10, 0]), pose([.340, -.170, -.40], [.93, .02, -.36], [.34, .10, .93])],
];
const ALTO = pose([.090, .090, -.33], [.10, .80, .59], [.04, .56, -.83]);             // sobre la cabeza, con los codos arriba
const ABAJO = pose([.110, -.450, -.58], [-.13, -.06, -.99], [-.05, -.99, .06]);        // en el piso, adelante: el mango queda tendido y los brazos, bajo la vista
const SUELTA = { aire: puesta([-.30, -.150, -.47], [-.34, .42, -.84], [-.25, .86, .42], 'tensa'), palma: puesta([-.060, -.120, -.50], [.10, .80, -.60], [.06, .62, .78], 'palma'), baja: puesta([-.24, -.52, -.28], [.1, .3, -.9], [-.7, .7, .1], 'relajada') };
export const TOMA_D = -.010, TOMA_I = .235, ROL_D = .10, ROL_I = -.10;
export const POSES = { REPOSO, CARRERA, GUARDIA, VUELO, ARRASTRE, MURO_D, GOLPES, ALTO, ABAJO };
const CABEZA = -.675, ATRAS = .125, FIN = K.sale + K.dura, VUELVE = FIN + K.vuelve;

export function crea(ctx) {
  const { camara: cam } = ctx, R = new THREE.Group(); cam.add(R); R.visible = false; const ilumina = luces(ctx), IM = creaImpacto(ctx);
  let M = null, mat = null, u = null, brazos = null, H = null, MA = null, tacto = null, PIE = null, dD = null, dI = null, MAZA = 0, listos = false, tibia = false;
  const act = { p: REPOSO.p.clone(), q: REPOSO.q.clone() }, izq = { p: SUELTA.baja.p.clone(), q: SUELTA.baja.q.clone() }, desde = { p: V(), q: new THREE.Quaternion() }, B = { p: V(), q: new THREE.Quaternion() };
  const P = V(), Q = new THREE.Quaternion(), Q0 = new THREE.Quaternion(), a = V(), b = V(), c = V(), S = new THREE.Matrix4(), E = new THREE.Euler();
  // modo: 0 suelta, 1 barrido, 2 en picada, 3 enterrada tras el martillazo, 4 levantando para el Terremoto
  let modo = 0, t = 9, k = 0, saca = 9, cerca = 0, corre = 0, vuela = 0, bajo = 0, muro = 0, imp = 0, golpe = 0, dio = 0, muerta = 0, palma = 0, cel = 1, reloj = 0, late = 0, carga = 0, gA = null, aA = 0, toma = 1, suelta = 'baja', tiembla = 0;

  // ---------- estela de la cabeza ----------
  const NE = 34, eg = new THREE.BufferGeometry(), ep = new THREE.BufferAttribute(new Float32Array(NE * 6), 3); ep.setUsage(THREE.DynamicDrawUsage);
  { const v = [], i = []; for (let j = 0; j < NE; j++) { v.push(j / (NE - 1), 0, j / (NE - 1), 1); if (j < NE - 1) i.push(j * 2, j * 2 + 1, j * 2 + 3, j * 2, j * 2 + 3, j * 2 + 2); } eg.setAttribute('position', ep); eg.setAttribute('uv', new THREE.Float32BufferAttribute(v, 2)); eg.setIndex(i); }
  const eu = { o: { value: 0 }, s: { value: 0 } }, ESTELA = new THREE.Mesh(eg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: eu, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); ' + ENCIMA + ' }',
    fragmentShader: `varying vec2 u; uniform float o, s; float az(float x) { return fract(sin(x * 91.7 + s) * 4375.5); }
      void main() { float cola = pow(1. - u.x, 1.7) * smoothstep(0., .10, u.x), y = u.y * 2. - 1., f = floor(u.y * 18.), h = mix(az(f), az(f + 1.), fract(u.y * 18.)); // aire empujado: ancho y tenue, con dos hilos donde van las celdas
        float aire = (1. - y * y) * .16 * (.5 + h), q = (abs(y) - .55) * 16., hilo = exp(-q * q) * .8; gl_FragColor = vec4((vec3(.75, .85, 1.) * aire + vec3(1.7, .75, .18) * hilo) * cola * o, 1.); }` })); ESTELA.frustumCulled = false; ESTELA.renderOrder = 5; ESTELA.visible = false; R.add(ESTELA);

  const listo = trae(ctx, 'martillo').then(m => {
    M = m; mat = material(ctx, M, { reflejo: 1.6, enMano: true }); u = mat.userData.u; H = u.uH.value; MA = creaManos(M, H); tacto = creaTacto(ctx, MA, R); PIE = creaPiernas(M, H); dD = MA.dedos(DER, 'agarre'); dI = MA.dedos(IZQ, 'agarre'); MAZA = M.huesos.findIndex(h => h.n === 'maza');
    brazos = new THREE.Mesh(ctx.calidad === 'baja' ? M.lejos : M.cerca, mat); brazos.frustumCulled = false; R.add(brazos); listos = true;
  });

  /* Resortes blandos: pesa el triple que la espada y se nota al mirar rápido. */
  const RS = Object.fromEntries(['x', 'y', 'z', 'a', 'b', 'c'].map(n => [n, { x: 0, v: 0 }])), empuja = (n, v) => { RS[n].v += v; }, META = { x: 0, y: 0, a: 0, b: 0, c: 0 };
  function resortes(dt) { for (let q = Math.min(dt, .05); q > 1e-6; q -= 1 / 240) { const h = Math.min(q, 1 / 240); for (const n in RS) { const o = RS[n]; o.v += (((META[n] || 0) - o.x) * 95 - o.v * 11) * h; o.x += o.v * h; } } }
  const BAJA = .075; let baja = 0;
  const bajada = s => { const x = s * s; act.p.lerp(ABAJO.p, x); act.q.slerp(ABAJO.q, x); };
  const hacia = (o, f) => { if (f > .001) { B.p.lerp(o.p, f); B.q.slerp(o.q, f); } };
  function hayRival(e) { const fx = -Math.sin(e.giro * G), fz = -Math.cos(e.giro * G); for (const m of e.malos) { if (!m.vivo || Math.abs(m.y - e.y) > 3) continue; const X = m.x - e.x, Z = m.z - e.z, d = Math.hypot(X, Z); if (d < 12 && X * fx + Z * fz > d * .3) return true; } return false; }

  /* El barrido entero: se lleva atrás frenando y sale con todo el cuerpo. */
  function barrido(k, s, p, q) {
    const [A, C, D] = GOLPES[k]; if (s < ATRAS) { const e = sm(s / ATRAS); p.lerpVectors(desde.p, A.p, e); q.slerpQuaternions(desde.q, A.q, e); return; }
    const x = lim((s - ATRAS) / (FIN - ATRAS), 0, 1), e = x < .32 ? .5 * Math.pow(x / .32, 1.6) : 1 - .5 * Math.pow(1 - (x - .32) / .68, 2.2), i = (1 - e) * (1 - e), j = 2 * e * (1 - e), l = e * e;
    a.copy(C.p).multiplyScalar(2).addScaledVector(A.p, -.5).addScaledVector(D.p, -.5); p.set(0, 0, 0).addScaledVector(A.p, i).addScaledVector(a, j).addScaledVector(D.p, l);
    if (e < .5) q.slerpQuaternions(A.q, C.q, e * 2); else q.slerpQuaternions(C.q, D.q, e * 2 - 1);
  }
  function maza(e, w) {
    const v = Math.hypot(e.vx, e.vz), pisa = (e.suelo && !e.desl) || e.muro ? Math.min(1, v / 10.5) : 0, f = ((e.zanc || 0) + (e.pie > 0 ? 1 : 0)) * Math.PI, amp = pisa * (ctx.ajustes.balanceo === false ? .25 : 1), S1 = Math.sin(f), C1 = Math.cos(f), s2 = 1 - .5 * cerca;
    B.p.copy(REPOSO.p); B.q.copy(REPOSO.q); hacia(CARRERA, corre * (1 - cerca)); hacia(VUELO, vuela); hacia(GUARDIA, cerca * (1 - bajo)); hacia(ARRASTRE, bajo); hacia(MURO_D, Math.abs(muro) * (1 - cerca * .5));
    // al correr sube y baja con todo su peso, medio paso atrasada
    const at = Math.sin(f - .7); P.copy(B.p); P.x += C1 * .022 * amp * s2 + RS.x.x; P.y += -Math.abs(at) * .034 * amp + .012 * amp + RS.y.x + Math.sin(reloj * 1.5) * .004 * (1 - pisa); P.z += S1 * .030 * corre * s2 * amp + RS.z.x;
    E.set(RS.a.x - Math.abs(at) * .10 * amp + S1 * .05 * corre * amp + Math.sin(reloj * 1.2) * .012 * (1 - pisa), RS.b.x + S1 * .05 * amp * s2, RS.c.x + C1 * .045 * amp * s2); Q.setFromEuler(E).multiply(B.q);
    if (saca < 1) { saca += w / .55; const x = lim(saca, 0, 1), g = sm(x / .6), y = sm((x - .55) / .45); a.lerpVectors(TOMAS[0].p, TOMAS[1].p, g); Q0.slerpQuaternions(TOMAS[0].q, TOMAS[1].q, g); P.lerpVectors(a, b.copy(P), y); Q0.slerp(Q, y); Q.copy(Q0); }
    if (modo === 1) {
      if (t < FIN) barrido(k, t, act.p, act.q);
      else {                                   // la inercia se la lleva un poco más y recién ahí la frena y la trae de vuelta
        const D = GOLPES[k][2], q = lim((t - FIN) / (VUELVE - FIN), 0, 1), pasa = Math.sin(Math.min(1, q * 2.4) * Math.PI), s = sm((q - .22) / .78), l = k ? 1 : -1;
        act.p.copy(D.p); act.p.x += l * .035 * pasa; act.p.y -= .020 * pasa; act.q.copy(D.q); Q0.setFromAxisAngle(a.set(0, 1, 0), -l * .22 * pasa); act.q.premultiply(Q0); act.p.lerp(P, s); act.q.slerp(Q, s); if (q >= 1) modo = 0;
      }
    } else if (modo === 2 || modo === 4) { const s = 1 - Math.exp(-t * 17); act.p.lerpVectors(desde.p, ALTO.p, s); act.q.slerpQuaternions(desde.q, ALTO.q, s); act.p.x += Math.sin(reloj * 83) * .004 * s; act.p.y += Math.sin(reloj * 71) * .003 * s;
      /* Empieza a bajar antes de tocar el piso: el golpe suena cuando la cabeza llega. */
      const y0 = modo === 2 ? piso(e, e.x, e.y, e.z) : null, falta = modo === 4 ? Math.max(0, e.terre || 0) : y0 === null || e.vy > -5 ? 1 : (e.y - y0) / -e.vy; baja = lim(1 - falta / BAJA, 0, 1); bajada(baja); }
    else if (modo === 3) {
      const s = Math.min(1, baja + t / .025), r = sm((t - .26) / .34), h = Math.exp(-Math.max(0, t - .055) * 16) * Math.sin(Math.max(0, t - .055) * 55);
      act.p.copy(ALTO.p); act.q.copy(ALTO.q); bajada(s); act.p.y += h * .035; act.p.x += Math.sin(reloj * 110) * .008 * tiembla; act.p.lerp(P, r); act.q.slerp(Q, r); if (r >= 1) modo = 0;
    } else { act.p.copy(P); act.q.copy(Q); }
    if (dio > .01) { dio *= Math.exp(-w * 13); act.p.x -= (k ? 1 : -1) * dio * .05; act.p.z += dio * .03; Q0.setFromAxisAngle(a.set(.3, k ? -1 : 1, .2).normalize(), dio * .22 + Math.sin(reloj * 120) * .03 * dio); act.q.premultiply(Q0); }   // el golpe la frena en las manos
    if (muerta > 0) { muerta += w; const s = sm(muerta * 3); act.p.y -= .34 * s; Q0.setFromAxisAngle(a.set(.3, 0, -1).normalize(), .9 * s); act.q.premultiply(Q0); }
    act.p.x *= cel;
  }
  const PD = V(), QD = new THREE.Quaternion(), PM = V(), QM = new THREE.Quaternion();
  function manos(e, dt, v) {
    S.makeRotationFromQuaternion(act.q).setPosition(act.p); H[MAZA].copy(S); MA.enMango(DER, S, TOMA_D, ROL_D, PD, QD, cel, dt); MA.pon(DER, PD, QD, dD, cel, .75);
    const toca = tacto.cuadro(e, dt, cam, R.scale, cel, v, { ocupada: palma > .1 || modo > 0 || saca < .8 || muerta > 0 }); let quiere = null;
    if (muerta) quiere = 'aire'; else if (palma > .1) quiere = 'palma'; if (quiere) suelta = quiere; const I0 = SUELTA[suelta], kk = 1 - Math.exp(-dt * (quiere === 'palma' ? 46 : 14)); izq.p.lerp(a.copy(I0.p).setX(I0.p.x * cel), kk); izq.q.slerp(I0.q, kk); toma += ((quiere ? 0 : 1) - toma) * (1 - Math.exp(-dt * (quiere ? 18 : 12)));
    // al preparar el golpe la izquierda corre por el mango hacia la derecha y vuelve al salir: así se maneja un mazo de verdad
    const z = TOMA_I - .055 * (modo === 1 ? Math.sin(lim(t / FIN, 0, 1) * Math.PI) : modo === 2 || modo === 4 ? .6 : 0);
    MA.enMango(IZQ, S, z, ROL_I, PM, QM, cel, dt); const g = sm(toma); P.copy(izq.p).lerp(PM, g); Q.copy(izq.q).slerp(QM, g); const kd = 1 - Math.exp(-dt * 20); MA.hacia(dI, IZQ, g > .72 ? 'agarre' : I0.gesto, toca.k > .3 ? 0 : kd);
    if (toca.k > .002) { const f = sm(toca.k); P.lerp(toca.p, f); Q.slerp(toca.q, f); MA.hacia(dI, IZQ, toca.gesto, f * (1 - Math.exp(-dt * 26))); } MA.pon(IZQ, P, Q, dI, cel, toca.k > .5 ? .9 : .70);
  }
  const cabeza = (p, q, r, o) => o.set(0, 0, r).applyQuaternion(q).add(p);
  function estela() {
    let o = 0, fin = 0; if (modo === 1 && t > ATRAS + .02) { fin = Math.min(t, FIN); o = t < FIN ? 1 : Math.exp(-(t - FIN) * 15); } ESTELA.visible = o > .02 && ctx.ajustes.estela !== false; if (!ESTELA.visible) return; eu.o.value = o * 1.25; eu.s.value = k + 1;
    for (let j = 0; j < NE; j++) { barrido(k, Math.max(ATRAS, fin - .075 * j / (NE - 1)), P, Q); P.x *= cel; cabeza(P, Q, CABEZA + .10, a); ep.setXYZ(j * 2, a.x, a.y, a.z); cabeza(P, Q, CABEZA - .12, a); ep.setXYZ(j * 2 + 1, a.x, a.y, a.z); } ep.needsUpdate = true;
  }
  const REF = Math.tan(74 * Math.PI / 360), copia = () => { desde.p.copy(act.p); desde.p.x /= cel || 1; desde.q.copy(act.q); };
  const chispa = (x, y, z, n, dx, dz, piso) => ctx.destellos?.chispas(x, y, z, n, { dir: { x: dx, y: .5, z: dz }, abre: 1, v: 9, piso, reparte: .25 });

  return {
    listo, get manos() { return MA; },
    reinicia() { modo = 0; t = 9; muerta = golpe = dio = imp = bajo = muro = cerca = corre = vuela = palma = tiembla = 0; toma = 1; suelta = 'baja'; gA = null; saca = 0; for (const n in RS) RS[n].x = RS[n].v = 0; tacto?.reinicia(); PIE?.reinicia(); IM.reinicia(); carga = 0; },
    /* La toma en plena carrera («Sin fin»). */
    toma() { modo = 0; t = 9; saca = 0; muerta = 0; },
    evento(ev, est) {
      tacto?.evento(ev, est); PIE?.evento(ev); const q = ev[0];
      if (q === 'tajo') { copia(); k = est.tajoN % 2 ? 0 : 1; modo = 1; t = 0; saca = 9; ctx.tajoK = k ? 1 : 0; }
      else if (q === 'mazo') { empuja('z', -.5); }
      else if (q === 'picada') { copia(); modo = 2; t = 0; saca = 9; }
      else if (q === 'martillazo') { modo = 3; t = 0; tiembla = 1; IM.onda(ev[1] - Math.sin(est.giro * G) * .9, ev[2], ev[3] - Math.cos(est.giro * G) * .9, ev[4]); chispa(ev[1] - Math.sin(est.giro * G), ev[2] + .1, ev[3] - Math.cos(est.giro * G), 40, 0, 0, ev[2]); }
      else if (q === 'terremoto') { modo = 3; t = 0; tiembla = 1; IM.terremoto(ev[1], ev[2], ev[3], ev[4], ev[5]); chispa(ev[1] + ev[4], ev[2] + .1, ev[3] + ev[5], 40, ev[4] * .6, ev[5] * .6, ev[2]); }
      else if (q === 'poder') { copia(); modo = 4; t = 0; saca = 9; }
      else if (q === 'corta') { golpe = 1; if (modo === 1) dio = 1; }
      else if (q === 'rompe') { if (ev[2] === 'mazazo') { golpe = 1; dio = 1; chispa(ev[3], ev[4] + .2, ev[5], 34, 0, 0, est.y); } else if (ev[2] === 'embate' || ev[2] === 'barrida') { palma = ev[2] === 'embate' ? 1 : 0; empuja('z', 1.1); empuja('a', -1.2); } }
      else if (q === 'devuelve') { golpe = .8; dio = .4; } else if (q === 'desvia') { golpe = Math.max(golpe, .5); empuja('z', .5); } else if (q === 'bloquea') { golpe = .6; empuja('z', .9); }
      else if (q === 'cargado') late = 1; else if (q === 'impulso') { imp = 1; empuja('z', 1.1); empuja('a', 1.8); empuja('y', -.5); }
      else if (q === 'salto' || q === 'saltoMuro' || q === 'ventila') { empuja('y', -.8); empuja('a', -1.6); } else if (q === 'cae') { const g = Math.min(1, ev[1] / 13); empuja('y', -2.2 * g); empuja('a', -3.0 * g); empuja('c', .8 * g); }
      else if (q === 'muro') empuja('c', ev[1] * -2); else if (q === 'desliza') { empuja('y', .5); empuja('c', 1.0); } else if (q === 'trepa') { empuja('y', 1.0); empuja('a', 1.5); }
      else if (q === 'zona') { IM.reinicia(); if (modo === 2 || modo === 4) { modo = 0; t = 9; } }   // la zona nueva corta la caída con la maza
      else if (q === 'muere') muerta = .001; else if (q === 'revive') { const c0 = IM; this.reinicia(); c0.reinicia(); }
    },
    cuadro(est, dt) {
      if (!listos || tibia) return; const juega = ctx.estado() === 'juega' || ctx.estado() === 'pausa'; R.visible = juega; if (!juega) { ctx.destellos?.pinta(dt); return; }
      const w = dt * (est.congela > 0 ? (modo === 3 ? .8 : .22) : ritmo(est)), viva = ctx.mira ? ctx.mira() : est; reloj += dt; cel = lim(cam.aspect / 1.25, .52, 1); if (t < 9) t += w; if (modo === 1 && est.tajoP < 1 && est.congela <= 0) t = Math.max(t, est.tajoP);
      if (gA === null) { gA = viva.giro; aA = viva.alza; } let dg = viva.giro - gA; dg = ((dg + 2048) % 4096 + 4096) % 4096 - 2048; gA = viva.giro; const da = viva.alza - aA; aA = viva.alza;
      const q = k => 1 - Math.exp(-dt * k), vg = dt > 1e-4 ? lim(dg * G / dt, -7, 7) : 0, va = dt > 1e-4 ? lim(da * G / dt, -5, 5) : 0, v = Math.hypot(est.vx, est.vz);
      META.x = vg * .016; META.y = -va * .013; META.b = vg * .060; META.a = -va * .055 - (est.suelo || est.muro ? 0 : lim(est.vy * .014, -.16, .12)); META.c = vg * .045; resortes(dt);
      bajo += ((est.desl ? 1 : 0) - bajo) * q(11); muro += ((est.muro || 0) - muro) * q(9); vuela += ((est.suelo || est.muro || est.desl ? 0 : 1) - vuela) * q(5); imp *= Math.exp(-dt * 7); palma = Math.max(0, palma - w / .26); late *= Math.exp(-dt * 3); golpe *= Math.exp(-dt * 8); tiembla *= Math.exp(-dt * 9); carga += ((est.poder || 0) - carga) * q(6);
      const riv = hayRival(est); cerca += ((riv ? 1 : 0) - cerca) * q(riv ? 8 : 4); corre += ((est.suelo && !est.desl && v > 8 && !riv && !modo ? 1 : 0) - corre) * q(corre > .5 ? 7 : 3);
      const ks = Math.tan(cam.fov * Math.PI / 360) / REF * (cam.aspect < 1 ? .80 : 1); R.scale.set(ks, ks, 1); maza(est, w); manos(est, dt, v); PIE.cuadro(est, dt, w, R.scale, brazos); estela();
      ilumina(u, cam.position.x, cam.position.y, cam.position.z, .9, q(7)); u.uCarga.value = Math.max(carga, golpe * .9, modo === 2 || modo === 4 ? 1 : 0); u.uLate.value = late * 2 + golpe * 1.5 + (est.poder >= 1 ? .5 + .5 * Math.sin(reloj * 6) : 0); u.uBrillo.value = .35; u.uReloj.value = reloj;
      ctx.golpe = Math.max(ctx.golpe || 0, 0); if (modo === 3 && t < .02) ctx.golpe = 1; else if (tiembla > .01 || golpe > .01) ctx.golpe = Math.max(tiembla * .8, golpe * .30); else ctx.golpe = 0;
      IM.cuadro(est, dt * (est.lento ? .3 : 1)); ctx.destellos?.pinta(dt * ritmo(est));
    },
    calidad(c) { if (brazos) brazos.geometry = c === 'baja' ? M.lejos : M.cerca; },
    esconde() { R.visible = false; ESTELA.visible = false; },
    calienta(si) { tibia = si; ESTELA.visible = si; IM.calienta(si); tacto?.calienta(si); if (si && listos) { R.visible = true; ctx.destellos?.pinta(0); } else if (!si) R.visible = false; },
    suelta() { tacto?.suelta(); IM.suelta(); cam.remove(R); eg.dispose(); ESTELA.material.dispose(); mat?.dispose(); },
  };
}
