/* FILO, La Corona: sus cuatro rivales en pantalla. Los modelos salen de
   colabtex/filo3d/combate/corona.py; aquí se posan según su estado en el motor.
   Van en las coordenadas del motor: uno que cuelga (`m.inv`) se dibuja girado
   media vuelta alrededor de su cintura. Los cortes de Reflejo y Gemelo los hace
   cortes.js, con su propia reserva; Plomo y Satélite se rompen a su manera. */
import * as THREE from 'three';
import { trae, material, luces, Pose, apunta, alcanza } from '../../cuerpos.js';
import * as cortes from '../../cortes.js';
import * as destellos from '../../destellos.js';
import reglas from '../../../../../juegos/club/filo/zonas/corona.motor.js';

const TIPOS = ['reflejo', 'gemelo', 'plomo', 'satelite'], G = Math.PI / 2048, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); }, mez = (a, b, k) => a + (b - a) * k;
const LEJOS = { alta: 13, media: 7, baja: 0 }, FRENTE = V(0, 0, -1), ABAJO = V(0, -1, 0);
const lugar = (x, y, z, a, b, c) => ({ p: V(x, y, z), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(a, b, c, 'YXZ')) });
/* La lanza del Reflejo: en reposo, al hombro, y soltada cuando lo sorprenden. */
const LANZA = { quieta: lugar(.30, 1.12, -.10, 1.25, .12, 0), suelta: lugar(.46, 1.05, .10, -.7, -.9, .7) };
/* El bastón de los gemelos (vertical): apoyado, en alto, contra el piso, cruzado sobre la cabeza. */
const BASTON = { quieto: lugar(.40, 1.02, -.16, 0, 0, -.06), alto: lugar(.10, 1.98, -.10, -.75, 0, .25), piso: lugar(.04, .98, -.72, .42, 0, .04), llama: lugar(0, 2.08, -.16, 0, 0, 1.57), suelta: lugar(.52, .98, .16, .5, .3, -.6) };

export function crea(ctx, U, escena, zona) {
  const T = ctx.trazado, D = () => ctx.destellos, ilumina = luces(ctx), G0 = new THREE.Group(); G0.visible = false; escena.add(G0);
  let L = [], reloj = 0, tibio = false, lejos = LEJOS[ctx.calidad] ?? 8, listos = false; const mats = [];
  const p = V(), q = V(), r = V(), codo = V(), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), PIE = V(), QA = new THREE.Quaternion();
  // cortes.js mira `ctx.trazado` y `ctx.rivales`: se le muestran los de aquí
  const falso = { ...T, malos: [{ tipo: 'reflejo' }, { tipo: 'gemelo' }] }, vista = new Proxy(ctx, { get: (o, k) => k === 'trazado' ? falso : k === 'rivales' ? L : o[k], set: (o, k, v) => (o[k] = v, true) }), CO = cortes.crea(vista);

  const listo = Promise.all([...TIPOS.map(t => trae(ctx, t)), CO.listo]).then(ms => {
    const de = Object.fromEntries(TIPOS.map((t, i) => [t, ms[i]]));
    L = T.malos.map((m, i) => {
      if (m.zona !== zona.id) return null; const M = de[m.tipo], mat = material(ctx, M, { reflejo: 1.15 }), malla = new THREE.Mesh(M.cerca, mat); malla.frustumCulled = false; malla.rotation.order = 'YXZ'; malla.visible = false; G0.add(malla); mats.push(mat); const u = mat.userData.u;
      if (m.tipo === 'gemelo') { u.uAro.value.setRGB(.5, 1.7, 2.4); u.uOjo.value.setRGB(5, 1.1, .25); } else if (m.tipo === 'plomo') { u.uAro.value.setRGB(1.0, .55, 2.8); u.uOjo.value.setRGB(5, 1.7, .35); } else if (m.tipo === 'satelite') { u.uAro.value.setRGB(2.2, 1.5, .7); u.uOjo.value.setRGB(4.5, 1.6, .5); } else { u.uAro.value.setRGB(1.6, 1.9, 2.4); u.uOjo.value.setRGB(5, .5, .3); }
      return { M, malla, mat, u, P: new Pose(M.huesos), i, tipo: m.tipo, cae: -1, visto: false };
    }); listos = true;
  });
  const nuevo = (c, m) => { Object.assign(c, { visto: true, inv: m.inv ? 1 : 0, g: m.giro * G, x: m.x, z: m.z, v: 0, paso: c.i * 1.7, apu: 0, roto: 0, golpe: 0, susto: 0, llama: 0, alza: 0, y: 0, hunde: 0, giro: c.i, va: 0, cae: -1 }); c.u.uVer.value = 1; c.u.uCorte.value.set(0, 0, 0, 1); };

  // ---------- los de dos piernas ----------
  function humano(c, m) {
    const P = c.P, n = P.n, h = P.h, lanza = c.tipo === 'reflejo', alto = h[n.cadera].p[1], f = h[n.musloD].p[0], respira = Math.sin(reloj * 1.8 + c.i * 2.1), aim = sm(c.apu), roto = sm(c.roto), ap = m.estado === 'golpe' ? m.ap : 0, alza = sm(ap * 1.9) * (1 - sm((ap - .86) / .14)), baja = Math.max(sm((ap - .86) / .14), c.golpe), ll = sm(c.llama), vuela = c.vuela || 0;
    const hondo = .03 + .06 * aim + .10 * baja + .05 * roto - .03 * alza - .02 * ll, giroT = (lanza ? .42 * aim : -.30 * alza + .22 * baja) - .4 * roto, incl = .03 + .05 * aim + .42 * baja - .12 * alza - .34 * roto - .10 * ll - .15 * c.susto;
    P.quieta(); P.w[n.cadera].makeRotationFromEuler(E.set(-incl * .3, giroT * .4, 0)).setPosition(.03 * roto * Math.sin(reloj * 9), alto - hondo + respira * .004 + .20 * vuela, .02 + .06 * baja);
    P.g[n.torso].setFromEuler(E.set(-incl, giroT * .6, .02 * respira)); P.resuelve(n.torso);
    P.g[n.cabeza].setFromEuler(E.set(lim(c.alza + incl - .25 * roto + .35 * ll, -.8, .8), -giroT * .95 + .18 * roto * Math.sin(reloj * 9), .10 * aim + .22 * roto + .03 * Math.sin(reloj * .7 + c.i))); P.resuelve(n.cabeza);
    for (const s of [1, -1]) {
      const l = s > 0 ? 'D' : 'I', mu = n['muslo' + l], pi = n['pierna' + l], pe = n['pie' + l]; p.set(h[mu].p[0], h[mu].p[1] - alto, h[mu].p[2]).applyMatrix4(P.w[n.cadera]);
      q.set(s * (f + .03 + .05 * aim + .06 * baja), h[pe].p[1] + vuela * (s > 0 ? .55 : .30), (s > 0 ? .14 : -.14) * (.4 + .8 * Math.max(aim, baja, alza)) + (s > 0 ? .10 : .20) * roto + vuela * (s > 0 ? -.25 : .15));
      const la = h[mu].p[1] - h[pi].p[1], lb = h[pi].p[1] - h[pe].p[1], fin = alcanza(P, mu, pi, p, q, la, lb, r.set(s * .22, 0, -1), codo); apunta(P, pe, fin, ABAJO, PIE.set(s * .18, 0, -1));
    }
    const co = n.cosa; let A = lanza ? LANZA.quieta : BASTON.quieto; q.copy(A.p); QA.copy(A.q); const lleva = (B, k) => { if (k > .001) { QA.slerp(B.q, k); q.lerp(B.p, k); } };
    if (lanza) { if (aim > .001) { Q.setFromEuler(E.set(lim(c.alza, -1.1, 1.1) + c.golpe * .16, 0, 0)); QA.slerp(Q, aim); q.lerp(p.set(.135, 1.50 - hondo, -.42 + c.golpe * .12), aim); } lleva(LANZA.suelta, roto); }
    else { lleva(BASTON.alto, alza); lleva(BASTON.piso, baja); lleva(BASTON.llama, ll); lleva(BASTON.suelta, roto); if (ll > .1) q.y += .03 * Math.sin(reloj * 14); }
    q.y += respira * .005; P.w[co].makeRotationFromQuaternion(QA).setPosition(q);
    for (const s of [1, -1]) {
      const l = s > 0 ? 'D' : 'I', br = n['brazo' + l], an = n['ante' + l], ma = n['mano' + l], t = h[n.torso].p; p.set(h[br].p[0] - t[0], h[br].p[1] - t[1], h[br].p[2] - t[2]).applyMatrix4(P.w[n.torso]);
      let suelta = s < 0 ? Math.max(roto, lanza ? 1 - aim : 1 - Math.max(alza, baja, ll)) : 0; if (lanza) s > 0 ? q.set(.012, -.055, .175) : q.set(-.012, -.075, -.155); else q.set(0, s * (ll > .5 ? -.30 : .22), 0); q.applyMatrix4(P.w[co]);
      if (suelta > .01) q.lerp(r.set(-.36 - .20 * roto, .92 + .30 * roto + .04 * Math.sin(reloj * 12) * roto, -.10 - .06 * respira * (1 - roto)), suelta);
      r.set(s * .85, -.7, .3); const la = h[br].p[1] - h[an].p[1], lb = h[an].p[1] - h[ma].p[1], fin = alcanza(P, br, an, p, q, la, lb, r, codo, FRENTE); apunta(P, ma, fin, q.clone().sub(codo), FRENTE);
    }
    P.vuelca(c.u);
  }

  // ---------- la campana ----------
  function plomo(c, m) {
    const P = c.P, n = P.n, h = P.h, ap = m.estado === 'golpe' ? m.ap : 0, sube = sm(ap * 1.35) * .52 - c.golpe * .46, muere = c.cae >= 0 ? sm(c.cae / .16) : 0, y = h[0].p[1] + sube * (1 - muere) + Math.abs(Math.sin(c.paso)) * .05 * c.va + Math.sin(reloj * 1.4 + c.i) * .012 - muere * .62;
    P.quieta(); P.w[0].makeRotationFromEuler(E.set(.03 * Math.sin(c.paso) * c.va + .02 * Math.sin(reloj * 40) * ap, 0, .05 * Math.cos(c.paso) * c.va + c.susto * .10 * Math.sin(reloj * 34))).setPosition(0, y, 0); if (muere) P.w[0].scale(p.set(1 + .28 * muere, 1 - .45 * muere, 1 + .28 * muere));
    P.g[n.nucleo].setFromEuler(E.set(0, reloj * 1.3, 0)); P.d[n.nucleo].y = .05 * Math.sin(reloj * 3.1); P.resuelve(n.nucleo); P.g[n.badajo].setFromEuler(E.set(.25 * Math.sin(c.paso + .6) * c.va + c.susto * .5 * Math.sin(reloj * 20), 0, .12 * Math.sin(reloj * 1.7))); P.resuelve(n.badajo);
    for (let k = 0; k < 4; k++) {
      const mu = n['muslo' + k], pi = n['pierna' + k], pe = n['pie' + k], a = Math.PI / 4 + k * Math.PI / 2, fa = c.paso + (k % 2 ? Math.PI : 0), s = Math.sin(fa) * .16 * c.va, al = Math.max(0, Math.cos(fa)) * .14 * c.va; p.set(h[mu].p[0], h[mu].p[1] - h[0].p[1], h[mu].p[2]).applyMatrix4(P.w[0]);
      const ab = 1.18 + .16 * ap + .25 * muere; q.set(h[pe].p[0] * ab, h[pe].p[1] + al, h[pe].p[2] * ab - s); const fin = alcanza(P, mu, pi, p, q, h[mu].p[1] - h[pi].p[1], h[pi].p[1] - h[pe].p[1], r.set(Math.sin(a), .1, Math.cos(a)), codo); apunta(P, pe, fin, ABAJO, PIE.set(Math.sin(a), 0, Math.cos(a)));
    }
    P.vuelca(c.u);
  }

  // ---------- el ojo con aros ----------
  function satelite(c, m) {
    const P = c.P, n = P.n, ap = sm(m.ap), k = c.cae >= 0 ? c.cae : -1; P.quieta(); P.w[n.ojo].makeRotationFromEuler(E.set(c.alza, 0, .12 * Math.sin(reloj * .9 + c.i))).setPosition(0, .6 + .05 * Math.sin(reloj * 1.6 + c.i), 0); if (k > 0) P.w[n.ojo].scale(p.setScalar(Math.max(.01, 1 - k * 2.2)));
    for (let i = 0; i < 3; i++) { const w = P.w[n['aro' + i]], t = c.giro * (1.1 - i * .28) * (i % 2 ? -1 : 1), a = mez(Math.sin(t * .6 + i * 2) * 1.2, Math.PI / 2 + c.alza, ap), b = mez(t, 0, ap), z = mez(Math.cos(t * .45 + i) * .9, 0, ap); w.makeRotationFromEuler(E.set(a, b, z)); if (ap > .01) w.multiply(M4.makeRotationY(c.giro * 2 * (i % 2 ? -1 : 1))); const s = (1 - ap * (.10 + i * .10)) * (k > 0 ? 1 + k * (1.6 + i) : 1); w.scale(p.setScalar(s)).setPosition(0, .6, 0); if (k > 0) w.setPosition((i - 1) * k * 1.6, .6 - k * k * 5 * (.4 + .3 * i), (i % 2 ? 1 : -1) * k); }
    P.vuelca(c.u);
  }
  const POSA = { reflejo: humano, gemelo: humano, plomo, satelite };

  const boca = c => q.set(0, .012, -.76).applyMatrix4(M4.multiplyMatrices(c.malla.matrixWorld, c.P.w[c.P.n.cosa]));
  function avisos(c, m, d, X, Y, Z, est) {
    const B = D(); if (!B) return; const tope = .6 * d * Math.tan(ctx.camara.fov * Math.PI / 360), cy = m.y + reglas.talla(m) * .5;
    if (c.tipo === 'reflejo' && m.abierto > 0 || c.tipo === 'gemelo' && m.levanta > 0 && !m.inv) {            // oro: ahora
      if (d > 1.6 && d < 18) { const e = lim((m.abierto || 1) / .35, 0, 1), R = Math.min(tope, (.44 + .08 * Math.sin(reloj * 14) + .32 * lim(m.abierto || .5, 0, 1)) * Math.max(1, d / 8)); B.brillo(m.x, cy + .1, m.z, R, 2.8 * e, 1.75 * e, .5 * e, -1); B.brillo(m.x, cy + .1, m.z, .14 * Math.max(1, d / 7), 3 * e, 2 * e, .7 * e, 1.6); } return;
    }
    if (c.tipo === 'plomo' && !m.inv && d < 26) { const y = m.y + 2.05, e = .7 + .3 * Math.sin(reloj * 4); B.brillo(m.x, y, m.z, .55 * Math.max(1, d / 12), 2.4 * e, 1.3 * e, .3 * e, .8); }
    if (m.ap <= 0) return;
    if (c.tipo === 'reflejo') {
      const e = m.ap, k = .5 + 2.2 * e, s = m.inv ? -1 : 1, oy = cy + .72 * s, R = (.28 + .85 * (1 - sm(e))) * Math.max(1, d / 14); B.brillo(m.x, oy, m.z, Math.min(R, tope), 2.6 * k, .22 * k, .10 * k, -1); boca(c); p.copy(q); r.set(X - p.x, Y + 1.05 - p.y, Z - p.z); const l = r.length() || 1, fin = Math.max(.5, l - 1.7), f = .35 + 2.6 * e * e; r.divideScalar(l);
      if (m.ve) B.hilo(p.x, p.y, p.z, p.x + r.x * fin, p.y + r.y * fin, p.z + r.z * fin, .012 * (1 - .6 * e) + .002, 1.6 * f, .16 * f, .06 * f); if (e > .74) { const z = (e - .74) / .26; B.brillo(p.x, p.y, p.z, (.25 + .6 * z) * Math.max(1, d / 14), 7 * z, 2.8 * z, 1.0 * z, 1.4); }
    } else if (c.tipo === 'satelite') { const e = m.ap; B.brillo(m.x, m.y + .6, m.z, Math.min(tope, 1.7 - 1.2 * sm(e)) * Math.max(1, d / 18), 2.2 + 3 * e, .5 + e, .15, -1); B.brillo(m.x + m.fx * .5, m.y + .6, m.z + m.fz * .5, .2 + .5 * e, 4 * e, 2 * e, .7 * e, 1.8); }
    else if (c.tipo === 'gemelo') { const e = m.ap; B.brillo(m.x + m.fx * .5, cy + .2, m.z + m.fz * .5, Math.min(tope, 1.25 - .8 * sm(e)) * Math.max(1, d / 14), 3.2 * e + .8, .4 * e + .1, .12 * e, -1); }
  }

  function cuadro(est, dt, a) {
    if (!listos || tibio) return; const w = dt * destellos.ritmo(est); reloj += w; const velo = .12 + .88 * U.uEst.value, cam = ctx.camara.position, X = mez(est.xa, est.x, a), Y = mez(est.ya, est.y, a), Z = mez(est.za, est.z, a), k = v => 1 - Math.exp(-w * v);
    est.malos.forEach((m, i) => {
      const c = L[i]; if (!c) return; const d = Math.hypot(m.x - cam.x, m.y - cam.y, m.z - cam.z);
      if (c.cae >= 0) { c.cae += w; const fin = c.tipo === 'plomo' ? 1.5 : .9; c.u.uVer.value = lim((fin - c.cae) / .6, 0, 1); c.u.uBrillo.value = Math.exp(-c.cae * 5) * 3; POSA[c.tipo](c, m); if (c.cae > fin) { c.cae = -1; c.malla.visible = false; c.visto = false; } if (!m.vivo) return; c.visto = false; c.cae = -1; }
      const ver = c.malla.visible = !!(m.vivo && d < 110); if (!ver) { c.visto = false; return; } if (!c.visto) nuevo(c, m);
      const v = m.estado === 'corre' ? Math.hypot(m.vx, m.vz) : 0; c.v += (v - c.v) * k(8); c.va = lim(c.v / 1.6, 0, 1); c.paso += c.v * w * 3.1; c.giro += w * (1.2 + 5 * m.ap); const des = m.giro * G - c.g; c.g += Math.atan2(Math.sin(des), Math.cos(des)) * k(18);
      const meta = m.inv ? 1 : 0; c.inv += lim(meta - c.inv, -w / .42, w / .42); c.vuela = m.cruza > 0 ? Math.sin(Math.PI * lim(1 - m.cruza / .42, 0, 1)) : 0;
      const lado = m.inv ? -1 : 1, plano = Math.max(.5, Math.hypot(X - m.x, Z - m.z)), sube = Math.atan2((Y + 1 - (m.y + (c.tipo === 'satelite' ? .6 : 1.1))), plano) * lado; c.alza += (lim(sube, -1.2, 1.2) - c.alza) * k(12);
      c.apu += ((m.ve && c.tipo === 'reflejo' && m.inv ? (m.estado === 'apunta' || m.t < 0 ? 1 : .5) : 0) - c.apu) * k(10); c.roto += ((m.abierto > 0 ? 1 : 0) - c.roto) * k(m.abierto > 0 ? 20 : 8); c.llama += ((m.levanta > 0 && !(m.abierto > 0) ? 1 : 0) - c.llama) * k(10); c.golpe *= Math.exp(-w * (c.tipo === 'reflejo' ? 9 : 3.4)); c.susto *= Math.exp(-w * 7);
      const h = reglas.talla(m) * .5, z = Math.PI * sm(c.inv); c.malla.rotation.set(0, c.g, z); p.set(0, -h, 0).applyEuler(c.malla.rotation); c.malla.position.set(m.x + p.x, m.y + h + p.y, m.z + p.z); c.malla.updateMatrixWorld();
      const u = c.u; u.uAlerta.value = m.ap > 0 ? .25 + .75 * m.ap : m.ve ? .10 : 0; u.uBrillo.value = 1; u.uLejos.value = sm((d - 6) / 12) * .8 * velo; ilumina(u, m.x, m.y + 1.2, m.z, 1, 1); { const s = U.uSolD.value, l = U.uLuz.value, V0 = U.uVolt.value.z > .5 ? -1 : 1; r.set(s.x * V0, s.y * V0, s.z); r.applyQuaternion(QA.copy(c.malla.quaternion).invert()); u.uLd.value[0].copy(r); u.uLc.value[0].copy(l).multiplyScalar(.55); u.uLc.value[1].setRGB(0, 0, 0); u.uLc.value[2].setRGB(0, 0, 0); }
      c.malla.geometry = lejos && d < lejos ? c.M.cerca : c.M.lejos; POSA[c.tipo](c, m);
      if (!m.inv && d < 45 && D()) { const s = c.tipo === 'satelite' ? destellos.piso(est, m.x, m.y, m.z) : m.y; if (s !== null) D().sombra(m.x, s, m.z, c.tipo === 'plomo' ? 1.5 : .72); }
      avisos(c, m, d, X, Y, Z, est);
    });
    for (const c of ctx.rivales || []) if (c && c.malla.visible) c.u.uLejos.value *= velo;       // de día el brillo que los separa de la noche los borraría
    CO.cuadro(est, dt, a);
  }
  const chispas = (x, y, z, n, o) => D()?.chispas(x, y, z, n, o);
  return {
    listo, materiales: mats, cuadro, ve(si) { G0.visible = si; if (!si) CO.reinicia(); },
    voltea(est) { for (const c of L) if (c) { const m = est.malos[c.i]; c.inv = 1 - (c.inv || 0); c.g = m.giro * G; if (c.cae >= 0) { c.cae = -1; c.malla.visible = false; } } CO.reinicia(est); },
    reinicia() { for (const c of L) if (c) { c.visto = false; c.cae = -1; c.malla.visible = false; } CO.reinicia(); },
    evento(ev, est) {
      const [k, i, x, y, z] = ev, c = L[i], m = est.malos[i]; if (!c || k === 'llega' || c.tipo === 'reflejo' || c.tipo === 'gemelo') CO.evento(ev, est);
      if (k === 'llega' && c) c.visto = false; else if (!c || !m) return;
      else if (k === 'dispara') { c.golpe = 1; if (c.tipo === 'reflejo') { boca(c); D()?.brillo(q.x, q.y, q.z, 1.2, 9, 4.5, 1.8, 1.2); chispas(q.x, q.y, q.z, 9, { dir: { x: m.fx, y: 0, z: m.fz }, abre: .7, v: 9 }); } }
      else if (k === 'golpea') { c.golpe = 1; chispas(m.x + m.fx * (c.tipo === 'gemelo' ? .7 : 0), m.y + .1, m.z + m.fz * (c.tipo === 'gemelo' ? .7 : 0), 40, { dir: { x: 0, y: .8, z: 0 }, abre: 2.2, v: 7, piso: m.y, reparte: c.tipo === 'plomo' ? 1.6 : .4 }); }
      else if (k === 'bloquea' || k === 'rebota') { c.susto = 1; chispas(x, y, z, 26, { dir: { x: m.fx, y: .3, z: m.fz }, abre: 1.5, v: 8, piso: m.y }); }
      else if (k === 'sorprende') { c.susto = 1; } else if (k === 'refleja') chispas(m.x, m.y + .2, m.z, 18, { v: 5, tono: 1, piso: m.y });
      else if (k === 'levanta') chispas(m.x, m.y + 1.6, m.z, 30, { v: 6, tono: 1 });
      else if (k === 'corta' && (c.tipo === 'plomo' || c.tipo === 'satelite')) { c.cae = .001; c.malla.visible = true; const h = c.tipo === 'plomo' ? 1.9 : .6; ctx.mundo.destello(m.x, m.y + h, m.z, [1, .7, .3], 9); chispas(m.x, m.y + h, m.z, 70, { dir: { x: 0, y: .8, z: 0 }, abre: 2.4, v: 11, piso: m.y - (c.tipo === 'satelite' ? 3 : 0), reparte: .5 }); chispas(m.x, m.y + h, m.z, 30, { v: 7, tono: 1, piso: m.y, reparte: .5 }); }
    },
    calidad(q0) { lejos = LEJOS[q0] ?? 8; CO.calidad(q0); },
    calienta(si) {
      tibio = si; CO.calienta(si); const ya = new Set(), d = ctx.camara.getWorldDirection(V()), o = ctx.camara.position;
      for (const c of L) if (c) { c.malla.visible = si && !ya.has(c.tipo); if (!c.malla.visible) continue; ya.add(c.tipo); c.malla.position.copy(o).addScaledVector(d, 4 + ya.size); c.malla.position.y -= 1.2; c.malla.geometry = ya.size % 2 ? c.M.cerca : c.M.lejos; c.P.quieta(); c.P.todo(); c.P.vuelca(c.u); }
    },
    suelta() { CO.suelta(); for (const m of mats) m.dispose(); escena.remove(G0); },
  };
}
