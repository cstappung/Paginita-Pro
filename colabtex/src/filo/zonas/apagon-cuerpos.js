/* FILO, La Penumbra: cómo se ven y se mueven la Sombra, el Búho y el Farsante.
   Solo lee `est`; las poses salen del estado del motor, como en enemigos.js.
   Lo que hay que poder leer de un vistazo, porque de eso depende jugar bien:
   - la Sombra a oscuras es humo negro con dos ojos blancos; con luz, tela y
     máscara, y el aro dorado de «ahora»;
   - el Búho alumbra justo la porción de piso donde el motor te ve (`uFoco`);
   - de los tres Farsantes, solo el de verdad tiene sombra en el piso. */
import * as THREE from 'three';
import { trae, material, Pose, apunta, alcanza } from '../cuerpos.js';
import * as destellos from '../destellos.js';
import reglas from '../../../../juegos/club/filo/zonas/apagon.motor.js';

const G = Math.PI / 2048, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TIPOS = ['sombra', 'buho', 'farsante'];
const suave = (a, b, k) => a + (b - a) * k, lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
const LEJOS = { alta: 11, media: 6, baja: 0 }, FRENTE = V(0, 0, -1), LUNA = V(-.36, .62, -.70).normalize();
export const AMBAR = [1, .60, .24];

/* La Sombra a oscuras: la misma malla, pero el contorno se deshace en jirones. */
const humoMat = nH => new THREE.ShaderMaterial({ transparent: true, depthWrite: true, side: THREE.DoubleSide,
  uniforms: { uH: { value: Array.from({ length: nH }, () => new THREE.Matrix4()) }, uT: { value: 0 }, uK: { value: 1 }, uAp: { value: 0 }, uL: { value: 0 } },
  vertexShader: `attribute vec4 hueso; uniform mat4 uH[${nH}]; uniform float uT, uK; varying vec3 vN, vP, vL; varying float vB;
    void main() { mat4 m = uH[int(hueso.x + .5)] * (hueso.z / 255.) + uH[int(hueso.y + .5)] * (1. - hueso.z / 255.); vec3 p = (m * vec4(position, 1.)).xyz, n = normalize(mat3(m) * normal.xyz);
      float a = sin(p.y * 9. - uT * 5. + p.x * 6.) + sin(p.y * 17. - uT * 8.3 + p.z * 11.); float baja = smoothstep(1.3, .1, p.y); if (hueso.w < .5) p += n * a * (.006 + .050 * baja); p.x += sin(p.y * 6. - uT * 4.) * .05 * baja;
      vB = hueso.w; vL = p; vec4 w = modelViewMatrix * vec4(p, 1.); vP = w.xyz; vN = normalMatrix * n; gl_Position = projectionMatrix * w; }`,
  fragmentShader: `uniform float uT, uK, uAp, uL; varying vec3 vN, vP, vL; varying float vB;
    float az(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
    float ru(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(az(i), az(i + vec3(1., 0., 0.)), f.x), mix(az(i + vec3(0., 1., 0.)), az(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(az(i + vec3(0., 0., 1.)), az(i + vec3(1., 0., 1.)), f.x), mix(az(i + vec3(0., 1., 1.)), az(i + vec3(1.)), f.x), f.y), f.z); }
    void main() { if (vB > 1.5) { gl_FragColor = vec4(mix(vec3(2.6, 3.4, 4.2), vec3(5.2, 1.5, .8), uAp) * uK, 1.); return; }
      float borde = 1. - abs(dot(normalize(vN), normalize(vP))); vec3 q = vL * vec3(7., 4., 7.) - vec3(0., uT * 2.2, 0.); float n = ru(q) * .65 + ru(q * 2.3) * .35, baja = smoothstep(1.25, .15, vL.y);
      float a = uK * smoothstep(borde * .55 + baja * .55 - .06, borde * .55 + baja * .55 + .16, n + .28); if (a < .04) discard;
      vec3 c = vec3(.0025, .003, .006) + vec3(.05, .08, .17) * pow(borde, 4.) * (.6 + n) * (1. + uL * 1.6) + vec3(.9, .05, .02) * uAp * pow(borde, 4.5); gl_FragColor = vec4(c, a); }` });

/* La luz del foco en el aire: un abanico de aire claro que muere a lo lejos. */
const conoMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uC: { value: V(1, .7, .35) }, uK: { value: 0 }, uT: { value: 0 }, uDen: { value: 0 } },
  vertexShader: 'varying vec3 vW, vN; varying float vU; void main() { vU = uv.y; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec3 uC; uniform float uK, uT, uDen; varying vec3 vW, vN; varying float vU;
    void main() { vec3 v = normalize(cameraPosition - vW); float f = pow(abs(dot(v, normalize(vN))), 1.6), l = vU; float po = .8 + .2 * sin(vW.x * 1.7 + uT * .6) * sin(vW.z * 1.3 - uT * .5 + vW.y * 2.);
      float k = uK * f * po * (.30 * exp(-l * 3.2) + .05 * (1. - l)) * smoothstep(1., .75, l) * smoothstep(1.2, 7., length(cameraPosition - vW)); gl_FragColor = vec4(uC * k * mix(1., .10, uDen), 1.); }` });

export function crea(ctx, luz, zona) {
  const { escena, trazado: T } = ctx, cosas = [];
  let L = [], lejos = LEJOS[ctx.calidad] ?? 8, reloj = 0, tibio = false, listos = false, focos = [], X = 0, Y = 0, Z = 0;
  const p = V(), q = V(), r = V(), codo = V(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), M4 = new THREE.Matrix4(), PIE = V();
  
  // el abanico: ancho según el coseno del motor
  const AB = Math.acos(reglas.P.bAbre), LAR = reglas.P.bFoco, conoG = new THREE.CylinderGeometry(LAR * Math.tan(AB), .13, LAR, 28, 1, true); conoG.translate(0, LAR / 2, 0).rotateX(-Math.PI / 2); cosas.push(conoG);
  // lo que se dibuja en el piso bajo los farsantes
  const plano = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), lienzos = {}; cosas.push(plano);
  const lienzo = (n, w, h, haz) => { if (lienzos[n]) return lienzos[n]; const k = document.createElement('canvas'); k.width = w; k.height = h; haz(k.getContext('2d')); const t = lienzos[n] = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cosas.push(t); return t; };
  const mancha = () => lienzo('mancha', 128, 128, g => { const q = g.createRadialGradient(64, 64, 4, 64, 64, 63); q.addColorStop(0, 'rgba(255,196,118,1)'); q.addColorStop(.55, 'rgba(255,172,84,.62)'); q.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
  const figura = () => lienzo('figura', 160, 256, g => { // los pies arriba, la cabeza abajo (hacia quien juega)
    g.filter = 'blur(2px)'; g.fillStyle = g.strokeStyle = '#000'; g.lineCap = g.lineJoin = 'round'; const t = (a, ...q) => { g.lineWidth = a; g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    t(15, [66, 8], [70, 60], [78, 104]); t(15, [96, 8], [90, 60], [82, 104]); t(34, [80, 104], [80, 158]); t(12, [66, 158], [36, 140], [24, 112]); t(12, [94, 158], [124, 140], [136, 112]); t(5, [24, 112], [10, 70]); t(5, [136, 112], [150, 70]);
    g.beginPath(); g.arc(80, 186, 17, 0, 7); g.fill(); t(13, [72, 196], [52, 222], [34, 214]); t(13, [88, 196], [108, 222], [126, 214]); g.beginPath(); g.arc(32, 212, 7, 0, 7); g.arc(128, 212, 7, 0, 7); g.fill(); });
  const suelo = (map, blending, w, h, orden) => { const mt = new THREE.MeshBasicMaterial({ map, blending, transparent: true, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), o = new THREE.Mesh(plano, mt); o.scale.set(w, 1, h); o.visible = false; o.renderOrder = orden; cosas.push(mt); return o; };
  const listo = Promise.all(TIPOS.map(t => trae(ctx, t))).then(ms => {
    const de = Object.fromEntries(TIPOS.map((t, i) => [t, ms[i]]));
    T.malos.forEach((m, i) => {
      if (!de[m.tipo]) return; const M = de[m.tipo], mat = material(ctx, M, { reflejo: 1.5 }), malla = new THREE.Mesh(M.cerca, mat); malla.rotation.order = 'YXZ'; malla.visible = false; escena.add(malla); cosas.push(mat);
      const c = { i, tipo: m.tipo, M, mat, u: mat.userData.u, malla, P: new Pose(M.huesos), x: m.x, z: m.z, y: m.y, g: 0, v: 0, vl: 0, paso: i * 1.7, alza: 0, apu: 0, cub: 0, abre: 0, golpe: 0, susto: 0, aga: 0, sal: 0, carne: 0, foco: 0, at: 0, visto: false, vx: 0, vz: 0, lad: 1 };
      c.u.uAro.value.setRGB(.0, .0, .0);
      if (m.tipo === 'sombra') { c.u.uOjo.value.setRGB(1.6, 2.2, 3.0); const h = c.hm = humoMat(c.u.uH.value.length); c.humo = new THREE.Mesh(M.lejos, h); c.humo.rotation.order = 'YXZ'; c.humo.visible = false; c.humo.renderOrder = 3; escena.add(c.humo); cosas.push(h); h.uniforms.uH.value = c.u.uH.value; }
      if (m.tipo === 'buho') { c.u.uOjo.value.setRGB(7, 4.2, 1.7); const h = c.cm = conoMat(); c.cono = new THREE.Mesh(conoG, h); c.cono.rotation.order = 'YXZ'; c.cono.visible = false; c.cono.renderOrder = 5; escena.add(c.cono); cosas.push(h); }
      if (m.tipo === 'farsante') { c.u.uOjo.value.setRGB(3.6, .5, 1.5); c.dos = [0, 1].map(() => { const k = new THREE.Mesh(M.lejos, mat); k.rotation.order = 'YXZ'; k.visible = false; escena.add(k); return { malla: k, y: null }; }); c.larga = suelo(figura(), THREE.NormalBlending, 1.9, 3.1, 4); c.larga.rotation.y = .15; const u0 = suelo(mancha(), THREE.AdditiveBlending, 3.6, 3.6, 3); c.charco = [u0, u0.clone(), u0.clone()]; escena.add(c.larga, ...c.charco); }
      L[i] = c;
    }); listos = true;
  });

  // ---------- piernas y brazos comunes ----------
  function piernas(c, { baja, ancho = .06, zanc = .12, abre = 0 }) {
    const P = c.P, n = P.n, h = P.h, alto = h[n.cadera].p[1], anda = lim(c.v / 3, 0, 1), am = .16 + .20 * lim(c.v / 7, 0, 1);
    for (const s of [1, -1]) {
      const l = s > 0 ? 'D' : 'I', mu = n['muslo' + l], pi = n['pierna' + l], pe = n['pie' + l], g = c.paso + (s > 0 ? 0 : Math.PI), ven = Math.max(0, Math.cos(g)), sn = Math.sin(g);
      p.set(h[mu].p[0], h[mu].p[1] - alto, h[mu].p[2]).applyMatrix4(P.w[n.cadera]);
      q.set(s * (h[mu].p[0] * s + ancho) + sn * am * anda * c.vl, h[pe].p[1] + ven * .13 * anda, s * zanc * (1 - .7 * anda) + sn * am * anda * -c.ad + (s > 0 ? .16 : .06) * abre);
      const la = h[mu].p[1] - h[pi].p[1], lb = h[pi].p[1] - h[pe].p[1], fin = alcanza(P, mu, pi, p, q, la, lb, r.set(s * .24, 0, -1), codo); apunta(P, pe, fin, r.set(0, -1, -ven * anda * .4), PIE.set(s * .2, 0, -1));
      c['m' + l] = Math.atan2(p.z - codo.z, p.y - codo.y);
    }
  }
  function brazo(c, s, meta, polo) {
    const P = c.P, n = P.n, h = P.h, l = s > 0 ? 'D' : 'I', br = n['brazo' + l], an = n['ante' + l], ma = n['mano' + l], pa = h[br].padre, t = h[pa].p, la = h[br].p[1] - h[an].p[1], lb = h[an].p[1] - h[ma].p[1];
    p.set(h[br].p[0] - t[0], h[br].p[1] - t[1], h[br].p[2] - t[2]).applyMatrix4(P.w[pa]); const m = meta.clone(), fin = alcanza(P, br, an, p, m, la, lb, polo, codo, FRENTE); return apunta(P, ma, fin, m.sub(codo), FRENTE), fin;
  }

  // ---------- la Sombra: flota, y la tela va atrasada ----------
  function posaSombra(c, m, w) {
    const P = c.P, n = P.n, h = P.h, on = Math.sin(reloj * 2.6 + c.i * 1.9), ag = sm(c.aga), sa = sm(c.sal), ab = sm(c.abre), vel = lim(c.v / 9, 0, 1), t = ab * Math.sin(reloj * 47 + c.i) * .02;
    P.quieta(); P.w[n.pecho].makeRotationFromEuler(E.set(-(.10 + .42 * vel * (1 - ag) + .34 * ag + .75 * sa) + .55 * ab, .10 * on, .05 * on + t)).setPosition(t, h[n.pecho].p[1] + .06 * on * (1 - ab) - .34 * ag + .05 * sa - .16 * ab, .10 * ab);
    P.g[n.cabeza].setFromEuler(E.set(lim(c.alza, -.7, .7) + .10 + .38 * vel * (1 - ag) + .30 * ag + .55 * sa - .75 * ab, .35 * ab, .16 * Math.sin(reloj * 1.7 + c.i) + .3 * ab)); P.resuelve(n.cabeza);
    const tira = .15 + 1.0 * vel + .75 * sa + .1 * ag; for (const [k, f] of [['manto1', .32], ['manto2', .42], ['manto3', .52]]) { P.g[n[k]].setFromEuler(E.set(-(tira * f) + .14 * Math.sin(reloj * 5.2 - f * 9 + c.i) + .25 * ab * f, .10 * Math.sin(reloj * 3.1 - f * 7 + c.i), .12 * Math.sin(reloj * 4.1 - f * 8 + c.i * 2))); P.resuelve(n[k]); }
    for (const s of [1, -1]) {   // brazos: colgando atrás, abiertos para saltar, estirados en el aire, tapándose los ojos con la luz
      const B = [s * (.42 + .1 * vel), .86, .10 + .38 * vel], A = [s * .50, 1.34, -.50], S = [s * .24, 1.36, -.92], O = [s * .13, 1.62 + t, -.34]; q.set(...B); q.lerp(r.set(...A), ag); q.lerp(r.set(...S), sa); q.lerp(r.set(...O), ab); q.y += .04 * Math.sin(reloj * 2.2 + s + c.i);
      brazo(c, s, q.clone(), r.set(s * .8, -.5 + .5 * sa, .5));
    }
    P.vuelca(c.u);
  }

  // ---------- el Búho ----------
  const arma = (x, y, z, a, b, c) => ({ p: V(x, y, z), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(a, b, c, 'YXZ')) });
  const PORTA = arma(.05, 1.18, -.30, -.50, .85, -.30), HOMBRO = arma(.14, 1.55, -.42, 0, 0, 0), CRUZA = arma(.05, 1.46, -.46, .30, 1.30, .12), CARGA = arma(.28, 1.62, -.04, .55, 2.35, .30), CAIDO = arma(.40, 1.02, .02, -.95, -.55, .50);
  function posaBuho(c, m, w) {
    const P = c.P, n = P.n, h = P.h, alto = h[n.cadera].p[1], res = Math.sin(reloj * 1.6 + c.i * 2), aim = sm(c.apu), ro = sm(c.abre), cub = sm(c.cub), car = m.estado === 'golpe' ? sm(m.ap * 1.4) : 0;
    const baja = .05 + .06 * aim + .06 * cub + .10 * ro, inc = .04 + .10 * aim + .12 * car - .32 * ro + .25 * c.golpe * (m.estado === 'recarga' && m.t < -.6 ? 1 : 0), giro = .30 * Math.max(aim, cub) * (1 - ro) - .4 * car - .35 * ro;
    P.quieta(); P.w[n.cadera].makeRotationFromEuler(E.set(inc * .25, giro * .4, 0)).setPosition(0, alto - baja + res * .004, .02); P.g[n.torso].setFromEuler(E.set(-inc, giro * .6, 0)); P.resuelve(n.torso);
    // la cabeza-lámpara manda: siempre apunta donde alumbra
    P.g[n.cabeza].setFromEuler(E.set(lim(c.alza * aim + inc - .05 * (1 - aim), -.6, .6) + .5 * ro, -giro, .05 * res + .5 * ro + .03 * Math.sin(reloj * 23) * aim)); P.resuelve(n.cabeza);
    piernas(c, { baja, ancho: .05 + .03 * aim, zanc: .12, abre: ro });
    q.copy(PORTA.p); Q.copy(PORTA.q); const a = (A, k) => { if (k > .001) { Q.slerp(A.q, k); q.lerp(A.p, k); } };
    HOMBRO.q.setFromEuler(E.set(lim(c.alza, -.9, .9), 0, 0)); a(HOMBRO, aim); a(CRUZA, cub); a(CARGA, car); a(CAIDO, ro); q.y -= baja; q.z += .10 * c.golpe * aim; P.w[n.cosa].makeRotationFromQuaternion(Q).setPosition(q);
    for (const s of [1, -1]) { q.set(s * .012, s > 0 ? -.055 : -.075, s > 0 ? .175 : -.155).applyMatrix4(P.w[n.cosa]); if (s < 0 && ro > .01) q.lerp(r.set(-.34, 1.92, -.22), ro); brazo(c, s, q.clone(), r.set(s * (s > 0 ? .8 : .45), -.8, .25)); }
    P.vuelca(c.u);
  }

  // ---------- el Farsante: baila, y las dos hojas nunca están quietas ----------
  const MANOS = { baile: [[.40, 1.12, -.26], [-.36, 1.30, -.34]], corre: [[.44, .98, .22], [-.44, 1.02, .22]], alza: [[.52, 1.74, -.06], [-.50, 1.70, -.02]], tajo: [[-.14, .98, -.62], [.12, 1.10, -.58]], roto: [[.60, 1.40, .10], [-.62, 1.24, .06]] };
  const HOJA = { baile: [[.1, .6, -1], [-.1, .7, -1]], corre: [[.3, -.2, 1], [-.3, -.2, 1]], alza: [[.3, 1, .3], [-.3, 1, .3]], tajo: [[-.7, -.2, -.7], [.7, -.1, -.7]], roto: [[1, .3, 0], [-1, .1, 0]] };
  function posaFarsante(c, m, w) {
    const P = c.P, n = P.n, h = P.h, alto = h[n.cadera].p[1], f = reloj * 5.2 + c.i * 2, on = Math.sin(f), salta = Math.abs(Math.cos(f * .5)), ro = sm(c.abre), corre = sm((c.v - 3) / 4) * (1 - ro), av = sm(c.aga), at = sm(c.at);
    const baja = .05 + .05 * salta * (1 - corre) + .10 * av + .16 * at + .10 * ro, inc = .06 + .22 * corre + .10 * av * -1 + .50 * at - .34 * ro, giro = .22 * on * (1 - av) * (1 - at) + .4 * av - .5 * at;
    P.quieta(); P.w[n.cadera].makeRotationFromEuler(E.set(-inc * .35, giro * .6, .08 * on * (1 - at))).setPosition(.05 * on * (1 - corre), alto - baja, 0); P.g[n.torso].setFromEuler(E.set(-inc * .75, giro * .6, -.12 * on * (1 - at))); P.resuelve(n.torso);
    P.g[n.cabeza].setFromEuler(E.set(lim(c.alza + inc, -.7, .7), -giro * 1.1, .34 * Math.sin(f * .5) * (1 - at) + .4 * ro)); P.resuelve(n.cabeza); piernas(c, { baja, ancho: .06 + .06 * (1 - corre), zanc: .10 + .22 * at + .10 * av, abre: ro });
    for (const s of [1, -1]) {
      const k = s > 0 ? 0 : 1, H = o => HOJA[o][k], M = o => MANOS[o][k]; q.set(...M('baile')); const d = V(...H('baile')).normalize(); q.x += .05 * Math.sin(f + s); q.y += .07 * Math.cos(f + s * 1.3);
      for (const [o, z] of [['corre', corre], ['alza', av], ['tajo', at], ['roto', ro]]) { q.lerp(r.set(...M(o)), z); d.lerp(r.set(...H(o)).normalize(), z); } q.y -= baja;
      const fin = brazo(c, s, q.clone(), r.set(s * .9, -.7 + .9 * av, .35)); d.normalize(); const co = n[s > 0 ? 'cosa' : 'otra']; q.copy(d).negate(); r.set(0, 1, .2).cross(q).normalize(); const y = q.clone().cross(r); P.w[co].makeBasis(r.clone(), y, q).setPosition(fin.addScaledVector(d, .05).add(p.set(0, -.05, 0)));
    }
    const vi = lim(c.v / 6, 0, 1), o2 = Math.sin(reloj * 9 + c.i); for (const [k, s, x] of [['faldaD', 1, c.mD], ['faldaI', -1, c.mI]]) { P.g[n[k]].setFromEuler(E.set(Math.max(0, x - .1) * .8, 0, s * (.10 + .08 * vi * o2))); P.resuelve(n[k]); } P.g[n.faldaT].setFromEuler(E.set(-.10 - vi * (.35 + .06 * o2), 0, .05 * o2)); P.resuelve(n.faldaT); P.vuelca(c.u);
  }

  // ---------- la luz que le llega a cada uno ----------
  function ilumina(c, x, y, z, est) {
    const D = c.u.uLd.value, C = c.u.uLc.value, w = est.pen; D[0].copy(LUNA); C[0].setRGB(.52, .66, 1).multiplyScalar(.85); C[1].setRGB(0, 0, 0); C[2].setRGB(0, 0, 0);
    let mejor = 0; for (const l of w.faroles) { if (!reglas.prendido(est, l)) continue; const a = l.x - x, b = l.z - z, d = Math.hypot(a, b); if (d > l.r * 1.5 || Math.abs(y - l.y) > 5) continue; const k = 2.6 * sm((l.r * 1.4 - d) / (l.r * .6)); if (k > mejor) { mejor = k; D[1].set(a, l.y + 3.9 - y, b).normalize(); C[1].setRGB(...AMBAR).multiplyScalar(k); } }
    const des = w.des > 0 ? lim(w.des / w.desT, 0, 1) : 0; if (des > 0) { const a = X - x, b = Z - z, d = Math.hypot(a, b); if (d < w.desR * 1.5) { D[2].set(a, Y + 1.4 - y, b).normalize(); C[2].setRGB(.85, .95, 1.15).multiplyScalar(2.1 * des * sm((w.desR * 1.4 - d) / w.desR)); } }
    for (const f of focos) { if (f.c === c) continue; const a = x - f.x, b = z - f.z, d = Math.hypot(a, b) || 1; if (d > LAR || (a * f.fx + b * f.fz) / d < reglas.P.bAbre) continue; const k = 2.4 * f.k * (1 - d / LAR); if (k > C[2].r) { D[2].set(-a, f.y - y, -b).normalize(); C[2].setRGB(...AMBAR).multiplyScalar(k); } }
  }

  function cuadro(est, dt, a) {
    if (!listos || tibio) return; const w = dt * destellos.ritmo(est), cam = ctx.camara.position, D = ctx.destellos; reloj += w;
    X = suave(est.xa, est.x, a); Y = suave(est.ya, est.y, a); Z = suave(est.za, est.z, a); focos = [];
    if (est.pen) for (const c of L) if (c && c.tipo === 'buho' && c.foco > .02 && c.visto) focos.push({ c, x: c.lx, y: c.ly, z: c.lz, fx: -Math.sin(c.g), fz: -Math.cos(c.g), k: c.foco, ap: c.apu });
    for (const c of L) {
      if (!c) continue; const m = est.malos[c.i], d = Math.hypot(m.x - cam.x, m.y - cam.y, m.z - cam.z), ver = !!(m.vivo && est.pen && d < 95);
      if (!ver) { c.malla.visible = false; if (c.humo) c.humo.visible = false; if (c.cono) c.cono.visible = false; if (c.dos) for (const k of c.dos) k.malla.visible = false; c.visto = false; c.foco = 0; continue; }
      if (!c.visto) { c.visto = true; c.x = m.x; c.z = m.z; c.y = m.y; c.g = m.giro * G; c.v = c.apu = c.cub = c.abre = c.golpe = c.aga = c.sal = c.at = c.carne = 0; c.foco = 1; }
      const k = v => 1 - Math.exp(-w * v), v = Math.hypot(m.vx, m.vz), roto = m.abierto > 0, ad = v > .2 ? (m.vx * m.fx + m.vz * m.fz) / v : 1, la = v > .2 ? (m.vx * -m.fz + m.vz * m.fx) / v : 0;
      c.v += (v - c.v) * k(11); c.ad = (c.ad ?? 1) + (ad - (c.ad ?? 1)) * k(10); c.vl += (la - c.vl) * k(10); c.paso += c.v * w * 2.6; const dg = m.giro * G - c.g; c.g += Math.atan2(Math.sin(dg), Math.cos(dg)) * k(20);
      const plano = Math.max(.6, Math.hypot(X - m.x, Z - m.z)); c.alza += (lim(Math.atan2(Y + 1 - m.y - 1.6, plano), -.9, .9) - c.alza) * k(12);
      c.abre += ((roto ? 1 : 0) - c.abre) * k(roto ? 20 : 8); c.apu += ((m.estado === 'apunta' ? 1 : m.ve ? .45 : 0) - c.apu) * k(9); c.cub += ((m.guarda && m.estado !== 'apunta' ? 1 : 0) - c.cub) * k(14);
      c.aga += ((m.estado === 'agazapa' || m.estado === 'avisa' ? 1 : 0) - c.aga) * k(14); c.sal += ((m.estado === 'salta' ? 1 : 0) - c.sal) * k(18); c.at += ((m.estado === 'ataca' || m.estado === 'recupera' && m.t < .22 ? 1 : 0) - c.at) * k(26); c.golpe *= Math.exp(-w * 8); c.susto *= Math.exp(-w * 7);
      const fx = m.x, fz = m.z, alt = (c.tipo === 'sombra' ? .10 : 0); c.malla.position.set(fx, m.y + alt, fz); c.malla.rotation.y = c.g; c.malla.geometry = lejos && d < lejos ? c.M.cerca : c.M.lejos; c.malla.visible = true;
      (c.tipo === 'sombra' ? posaSombra : c.tipo === 'buho' ? posaBuho : posaFarsante)(c, m, w); c.malla.updateMatrixWorld();
      const u = c.u; ilumina(c, m.x, m.y + 1.2, m.z, est); u.uAlerta.value = m.ap > 0 ? .25 + .75 * m.ap : 0; u.uLejos.value = .55 * sm((d - 5) / 12); u.uReloj.value = reloj;
      if (c.tipo === 'sombra') verSombra(c, m, d, w, k, D); else if (c.tipo === 'buho') verBuho(c, m, d, w, k, D, est); else verFarsante(c, m, d, w, D, est);
      avisos(c, m, d, D, est);
    }
    for (const b of est.balas) if (est.pen && !b.mia) luz.bala?.(b);
  }

  function verSombra(c, m, d, w, k, D) {
    c.carne += ((m.luz || m.abierto > 0 ? 1 : 0) - c.carne) * k(m.luz ? 24 : 5); const e = c.carne, h = c.humo; c.u.uVer.value = e > .97 ? 1 : e; c.malla.visible = e > .03; h.visible = e < .97;
    if (h.visible) { h.position.copy(c.malla.position); h.rotation.y = c.g; h.geometry = c.malla.geometry; const U = c.hm.uniforms; U.uT.value = reloj + c.i * 7; U.uK.value = 1 - e; U.uAp.value = m.ap; U.uL.value = sm((d - 7) / 16) * 1.3; }
    if (w > 0 && e < .6 && d < 40) { c.bota = (c.bota || 0) + w * (5 + c.v * 2.2); while (c.bota > 1) { c.bota--; luz.humo(m.x + (Math.random() - .5) * .5, m.y + .2 + Math.random() * .9, m.z + (Math.random() - .5) * .5, m.vx * .15, .25, m.vz * .15, .34, .75); } }
    if (m.abierto > 0 && w > 0 && Math.random() < w * 26) luz.humo(m.x + (Math.random() - .5) * .4, m.y + .4 + Math.random() * 1.3, m.z + (Math.random() - .5) * .4, 0, 1.1, 0, .16, .6);
    if (e > .5) sombraDe(m, D, .62); const s = Math.max(1, d / 9); // los ojos se ven siempre
    p.set(0, .19, -.16).applyMatrix4(c.P.w[c.P.n.cabeza]).applyMatrix4(c.malla.matrixWorld); if (e < .6) D.brillo(p.x, p.y, p.z, .12 * s, .30 + 1.5 * m.ap, .46 + .1 * m.ap, .72 - .4 * m.ap, .5);
  }
  function verBuho(c, m, d, w, k, D, est) {
    const roto = m.abierto > 0, parp = m.estado === 'apunta' && m.t > reglas.P.bApunta - .28 ? .55 + .45 * Math.sin(reloj * 70) : 1; c.foco += ((roto ? 0 : 1) - c.foco) * k(roto ? 30 : 6); const f = c.foco * parp;
    p.set(0, .16, -.16).applyMatrix4(c.P.w[c.P.n.cabeza]).applyMatrix4(c.malla.matrixWorld); c.lx = p.x; c.ly = p.y; c.lz = p.z; c.u.uBrillo.value = .1 + f;
    const o = c.cono, a = c.apu * (m.estado === 'apunta' ? 1 : .35); o.visible = f > .02; o.position.copy(p); o.rotation.set(-.055 + c.alza * .5 * c.apu, c.g, 0); c.cm.uniforms.uK.value = f * (1 + .5 * a); c.cm.uniforms.uT.value = reloj; c.cm.uniforms.uDen.value = c.den || 0; c.cm.uniforms.uC.value.set(1, .66 - .46 * a, .30 - .24 * a);
    const X1 = X - p.x, Z1 = Z - p.z, l = Math.hypot(X1, Z1) || 1, da = Math.max(0, (X1 * -Math.sin(c.g) + Z1 * -Math.cos(c.g)) / l); c.den = sm((da - reglas.P.bAbre + .03) / .03); D.brillo(p.x, p.y, p.z, (.22 + .9 * Math.pow(da, 14)) * Math.max(1, d / 16) * (.4 + .6 * f), 2.6 * f, (1.7 - 1.2 * a) * f, (.75 - .55 * a) * f, .9);
    sombraDe(m, D, .7);
  }
  function verFarsante(c, m, d, w, D, est) {
    sombraDe(m, D, .85, 1); piso(c, m);
    c.dos.forEach((o, j) => { const q0 = m.copias[j], si = o.malla.visible = !!(q0 && q0.vivo && q0.pisa); if (!si) return; o.malla.position.set(q0.x, q0.y, q0.z); o.malla.rotation.y = Math.atan2(-q0.fx, -q0.fz); o.malla.geometry = c.malla.geometry; });
  }
  const sombraDe = (m, D, r, n = 0) => { const s = m.estado === 'salta' ? destellos.piso(ctx.est || { cajas: ctx.trazado.cajas }, m.x, m.y, m.z) : m.y; if (s !== null) for (let i = 0; i <= n; i++) D.sombra(m.x, s, m.z, r - .15 * i); };
  /* La luz que los delata cae bajo los tres; la figura recortada en ella, solo bajo el verdadero.
     La luna está al fondo: la sombra cae hacia quien juega y se ve siempre. */
  function piso(c, m) {
    const ver = m.copias.length > 0 && m.abierto <= 0, f = ver ? sm(m.abre) : 0, uno = (o, x, y, z, si) => { o.visible = si && f > .02; if (o.visible) o.position.set(x, y + .03, z); };
    c.larga.material.opacity = .94 * f; c.charco[0].material.opacity = .62 * f; uno(c.larga, m.x + .22, m.y + .01, m.z + 1.42, ver); uno(c.charco[0], m.x, m.y, m.z, ver);
    for (const j of [0, 1]) { const q0 = m.copias[j]; uno(c.charco[j + 1], q0 ? q0.x : 0, q0 ? q0.y : 0, q0 ? q0.z : 0, !!(ver && q0 && q0.vivo && q0.pisa)); }
  }

  /* Los mismos signos de siempre: aro dorado = córtalo ahora; aro rojo que se cierra = viene. */
  function avisos(c, m, d, D, est) {
    if (m.abierto > 0) {
      if (d < 2 || d > 13 || est.arma === 'pistola') return; const g = ctx.mira ? ctx.mira().giro * G : est.giro * G, co = ((m.x - X) * -Math.sin(g) + (m.z - Z) * -Math.cos(g)) / (Math.hypot(m.x - X, m.z - Z) || 1), e = lim(m.abierto / .5, 0, 1) * (co > .72 && d < 10.5 ? 1 : .35), R = (.40 + .10 * Math.sin(reloj * 14) + .26 * lim(m.abierto / 1.6, 0, 1)) * Math.max(1, d / 7);
      D.brillo(m.x, m.y + 1.15, m.z, R, 2.8 * e, 1.75 * e, .5 * e, -1); D.brillo(m.x, m.y + 1.15, m.z, .13 * Math.max(1, d / 7), 3 * e, 2 * e, .7 * e, 1.6); return;
    }
    if (c.cub > .3 && m.guarda && m.estado !== 'golpe') { const e = c.cub * (1 + 2 * c.susto), M = M4.multiplyMatrices(c.malla.matrixWorld, c.P.w[c.P.n.cosa]); p.set(0, .03, .30).applyMatrix4(M); q.set(0, .03, -.72).applyMatrix4(M); D.hilo(p.x, p.y, p.z, q.x, q.y, q.z, .014, .5 * e, 1.5 * e, 2.9 * e); }
    if (m.ap <= 0) return; const e = m.ap, tope = .6 * d * Math.tan(ctx.camara.fov * Math.PI / 360);
    if (m.estado === 'apunta') {
      const b = r.set(0, .012, -.80).applyMatrix4(c.P.w[c.P.n.cosa]).applyMatrix4(c.malla.matrixWorld), k = .5 + 2.2 * e; D.brillo(c.lx, c.ly, c.lz, Math.min((.28 + .80 * (1 - sm(e))) * Math.max(1, d / 16), tope), 2.6 * k, .22 * k, .08 * k, -1);
      q.set(X, Y + 1.05, Z).sub(b); const l = q.length(), f = .35 + 2.6 * e * e, n = Math.max(.5, l - 1.7) / l; if (m.ve) D.hilo(b.x, b.y, b.z, b.x + q.x * n, b.y + q.y * n, b.z + q.z * n, .010 * (1 - .6 * e) + .002, 1.6 * f, .10 * f, .04 * f); if (e > .74) { const z = (e - .74) / .26; D.brillo(b.x, b.y, b.z, (.25 + .55 * z) * Math.max(1, d / 14), 7 * z, 2.4 * z, .8 * z, 1.4); } return;
    }
    const falta = m.t * (1 / Math.max(.02, e) - 1), ya = c.tipo === 'sombra' ? 0 : lim(((c.tipo === 'buho' ? .30 : .24) - falta) / .10, 0, 1), k = .6 * (1 + .8 * e), aro = (x, z) => D.brillo(x + m.fx * .4, m.y + 1.2, z + m.fz * .4, Math.min(tope * .62, (1.15 - .65 * sm(e)) * Math.max(1, d / 12)), (1.5 + ya * 1.4) * k, (.14 + ya) * k, (.05 + ya * .3) * k, -1);
    aro(m.x, m.z); if (c.dos) for (const o of c.dos) if (o.malla.visible) aro(o.malla.position.x, o.malla.position.z);
  }

  return {
    listo, cuadro, get focos() { return focos; }, get L() { return L; }, calidad(q) { lejos = LEJOS[q] ?? 8; }, reinicia() { for (const c of L) if (c) c.visto = false; },
    evento(ev, est) {
      const [k, i, x, y, z] = ev, D = ctx.destellos, c = L[i]; if (!est.pen) return;
      if (k === 'llega' || k === 'revive' || k === 'zona') { if (c) c.visto = false; if (k !== 'llega') for (const o of L) if (o) o.visto = false; }
      else if (k === 'atraviesa' && c) { for (let j = 0; j < 14; j++) luz.humo(x + (Math.random() - .5) * .6, y + (Math.random() - .5) * 1.1, z + (Math.random() - .5) * .6, (Math.random() - .5) * 3, Math.random() * 1.4, (Math.random() - .5) * 3, .30, .6); }
      else if (k === 'encandila' && c) { c.susto = 1; const m = est.malos[i]; D.chispas(m.x, m.y + 1.4, m.z, 16, { v: 4, tono: 1, piso: m.y }); }
      else if (k === 'esquiva' && c) { for (let j = 0; j < 10; j++) luz.humo(x + (Math.random() - .5) * .5, y + .3 + Math.random() * 1.4, z + (Math.random() - .5) * .5, 0, .5, 0, .26, .45); D.hilo(x, y + 1.1, z, ev[5], y + 1.1, ev[6], .10, 1.2, .2, .6); }
      else if (k === 'copia') { for (let j = 0; j < 16; j++) luz.humo(ev[3] + (Math.random() - .5) * .5, ev[4] + .2 + Math.random() * 1.6, ev[5] + (Math.random() - .5) * .5, (Math.random() - .5) * 2, .6, (Math.random() - .5) * 2, .28, .7); D.chispas(ev[3], ev[4] + 1.2, ev[5], 12, { v: 5, tono: 1, piso: ev[4] }); }
      else if ((k === 'parte' || k === 'junta') && c) { const m = est.malos[i]; for (let j = 0; j < 8; j++) luz.humo(m.x + (Math.random() - .5) * .6, m.y + .3 + Math.random() * 1.4, m.z + (Math.random() - .5) * .6, 0, .4, 0, .24, .5); }
      else if (k === 'dispara' && c) { c.golpe = 1; const b = r.set(0, .012, -.80).applyMatrix4(c.P.w[c.P.n.cosa]).applyMatrix4(c.malla.matrixWorld); D.brillo(b.x, b.y, b.z, 1.1, 9, 4, 1.4, 1.2); D.chispas(b.x, b.y, b.z, 9, { dir: { x: est.malos[i].fx, y: 0, z: est.malos[i].fz }, abre: .7, v: 9, piso: est.malos[i].y }); }
      else if ((k === 'para' || k === 'cruza' || k === 'rebota' || k === 'rompe') && c) { c.susto = 1; const n = k === 'rompe' ? 3 : 2; D.chispas(ev[n], ev[n + 1], ev[n + 2], k === 'cruza' ? 60 : 30, { dir: { x: est.malos[i].fx, y: .5, z: est.malos[i].fz }, abre: 1.6, v: 8, piso: est.malos[i].y, reparte: .15 }); D.brillo(ev[n], ev[n + 1], ev[n + 2], .3, 6, 4.4, 2.6, 2); }
      else if (k === 'golpea' && c) c.golpe = 1;
      else if (k === 'corta' && c && c.tipo === 'sombra') { const m = est.malos[i]; for (let j = 0; j < 22; j++) luz.humo(m.x + (Math.random() - .5) * .6, m.y + Math.random() * 1.7, m.z + (Math.random() - .5) * .6, (Math.random() - .5) * 2.4, 1 + Math.random() * 1.6, (Math.random() - .5) * 2.4, .34, 1); }
    },
    calienta(si) {
      tibio = si; const v = new Set(), d = ctx.camara.getWorldDirection(V()), o = ctx.camara.position;
      for (const c of L) { if (!c) continue; const ver = si && !v.has(c.tipo); for (const m of [c.malla, c.humo, c.cono, ...(c.dos || []).map(e => e.malla), c.larga, ...(c.charco || [])]) if (m) { m.visible = ver; if (ver) { m.position.copy(o).addScaledVector(d, 5 + v.size); m.position.y -= 1.2; } } if (ver) { v.add(c.tipo); c.P.quieta(); c.P.todo(); c.P.vuelca(c.u); } }
    },
    suelta() { for (const c of L) if (c) for (const m of [c.malla, c.humo, c.cono, ...(c.dos || []).map(e => e.malla), c.larga, ...(c.charco || [])]) if (m) escena.remove(m); for (const c of cosas) c.dispose(); },
  };
}
