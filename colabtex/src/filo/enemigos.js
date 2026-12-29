/* FILO, combate: los rivales en pantalla, sus avisos y las balas (Combate).
   Solo lee `est`. Cada rival es un dibujo; las poses se calculan aquí a partir
   de su estado en el motor, sin animaciones guardadas. */
import * as THREE from 'three';
import { trae, material, luces, Pose, apunta, alcanza } from './cuerpos.js';
import * as destellos from './destellos.js';
import * as ronin from './ronin.js';

const G = Math.PI / 2048, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const suave = (a, b, k) => a + (b - a) * k, lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
const LEJOS = { alta: 11, media: 5.5, baja: 0 };

export function crea(ctx) {
  const { escena, trazado: T } = ctx, D = ctx.destellos = destellos.crea(ctx), ilumina = luces(ctx), tipos = [...new Set(T.malos.filter(m => !m.propio).map(m => m.tipo))];   // los de una zona los dibuja su módulo (zonas/<id>.js)
  let L = [], lejos = LEJOS[ctx.calidad] ?? 8, reloj = 0, muerte = 0, delata = null, choque = null, listos = false, tibio = false;
  const p = V(), q = V(), r = V(), codo = V(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4();

  const listo = Promise.all(tipos.map(t => trae(ctx, t))).then(ms => {
    const de = Object.fromEntries(tipos.map((t, i) => [t, ms[i]]));
    L = T.malos.map((m, i) => {
      if (m.propio) return null;
      const M = de[m.tipo], mat = material(ctx, M), malla = new THREE.Mesh(M.cerca, mat); malla.frustumCulled = true; malla.rotation.order = 'YXZ'; malla.visible = false; escena.add(malla);
      return { M, malla, mat, u: mat.userData.u, P: new Pose(M.huesos), i, tipo: m.tipo, apu: 0, ap: 0, susto: 0, culata: 0, paso: i * 1.7, x: m.x, z: m.z, v: 0, vl: 0, alza: 0, abre: 0, golpe: 0, est: '', t: 0, salto: 0, agacha: 0, boca: 0, ve: 0, visto: false, va: 1, cub: 0, vuelco: 0, ron: m.tipo === 'ronin' ? ronin.memoria() : null };
    }); listos = true; ctx.rivales = L;
  });

  // ---------- Vigía y Escudo ----------
  const tiembla = c => c.susto * Math.sin(reloj * 83 + c.i);
  const FRENTE = V(0, 0, -1), PIE = V(), QC = new THREE.Quaternion();
  /* Fusil del Vigía: cruzado delante del pecho (se cubre), echado atrás para el
     culatazo y caído cuando le rompieron la guardia. */
  const fusil = (x, y, z, a, b, c) => ({ p: V(x, y, z), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(a, b, c, 'YXZ')) });
  const CUBRE = fusil(.07, 1.36, -.44, .30, 1.30, .12), CARGA = fusil(.27, 1.50, -.06, .55, 2.35, .30), PEGA = fusil(.06, 1.38, -.62, .10, 2.75, .10), CAIDO = fusil(.40, .98, .02, -.95, -.55, .50);
  function humano(q0, m, dt, est) {
    const P = q0.P, n = P.n, h = P.h, esc = q0.tipo === 'escudo', alto = h[n.cadera].p[1], f = h[n.musloD].p[0], E1 = esc ? 1.05 : 1;
    const respira = Math.sin(reloj * 1.9 + q0.i * 2.1), anda = lim(Math.abs(q0.v) / 2.2, 0, 1), fase = q0.paso;
    const aim = sm(q0.apu), carga = m.estado === 'golpe' ? m.ap : 0, tiro = q0.golpe, cub = esc ? 0 : q0.cub, roto = sm(q0.abre), vu = q0.vuelco, guardia = Math.max(esc ? 1 : aim, cub);
    const baja = .035 + .05 * guardia + .045 * (m.estado === 'golpe' ? m.ap : 0) + .02 * anda + .07 * roto * (1 - vu), giroT = (esc ? .12 : .30) * guardia * (1 - roto) - .35 * roto - (esc ? 0 : .35 * sm(carga * 1.4)), incl = .05 + .07 * guardia + .10 * carga - .16 * q0.susto - tiro * .06 - .34 * roto + (esc ? 0 : q0.culata * .22);
    P.quieta();
    // cadera y torso
    P.w[n.cadera].makeRotationFromEuler(E.set(incl * .25, giroT * .4, 0)).setPosition(Math.sin(fase) * .02 * anda, alto - baja + Math.abs(Math.cos(fase)) * .025 * anda + respira * .003, .02 + tiro * .015);
    P.g[n.torso].setFromEuler(E.set(-incl, giroT * .6, Math.sin(fase) * .03 * anda)); P.resuelve(n.torso);
    // la cabeza busca a quien corre
    P.g[n.cabeza].setFromEuler(E.set(lim(q0.alza + incl - .25 * roto, -.7, .7), -giroT * .95 + .16 * roto * Math.sin(reloj * 9 + q0.i), aim * .10 + .02 * respira + .20 * roto)); P.resuelve(n.cabeza);
    // piernas
    for (const s of [1, -1]) {
      const l = s > 0 ? 'D' : 'I', mu = n['muslo' + l], pi = n['pierna' + l], pe = n['pie' + l], c = Math.sin(fase + (s > 0 ? 0 : Math.PI)), al = Math.max(0, Math.cos(fase + (s > 0 ? 0 : Math.PI)));
      p.set(h[mu].p[0], h[mu].p[1] - alto, h[mu].p[2]).applyMatrix4(P.w[n.cadera]);
      const ty = h[pe].p[1] + al * .10 * anda; q.set(s * (f + .035 + .03 * guardia) + c * .17 * anda * q0.vl, ty, (s > 0 ? .13 : -.12) * (.5 + .7 * guardia) + c * .20 * anda * (1 - Math.abs(q0.vl)) + (s > 0 ? .10 : .16) * roto);
      if (vu > .01) { q.y += (s > 0 ? .34 : .16) * vu + .07 * vu * Math.sin(reloj * 17 + s); q.z -= (s > 0 ? .42 : .22) * vu; }     // volando: las piernas quedan adelante
      const la = h[mu].p[1] - h[pi].p[1], lb = h[pi].p[1] - h[pe].p[1]; const fin = alcanza(P, mu, pi, p, q, la, lb, r.set(s * .22, 0, -1), codo);
      apunta(P, pe, fin, V(0, -1, 0), PIE.set(s * .16, 0, -1));
    }
    // lo que llevan en las manos
    const co = n.cosa, c0 = h[co].p;
    if (esc) {
      const ab = sm(q0.abre), pega = m.estado === 'golpe' ? -.14 * sm(m.ap * 1.6) + .0 : 0, z = c0[2] - pega - tiro * .42 + ab * .10;
      M4.makeRotationFromEuler(E.set(-.03 + carga * .10 - tiro * .05 + q0.susto * .22, ab * 1.15 + q0.susto * .1 * Math.sin(reloj * 60), ab * .25)).setPosition(c0[0] - ab * .62, c0[1] - baja * .8 + respira * .006 + carga * .03, z); P.w[co].copy(M4);
    } else {
      // del reposo (cruzado, cañón abajo) al hombro
      const k = aim, cul = q0.culata; E.set(suave(-.55, lim(q0.alza, -.9, .9), k) + tiro * .10 + cul * .9, suave(.55, 0, k) - cul * .5, suave(-.25, 0, k)); Q.setFromEuler(E);
      q.set(suave(.02, .135, k), suave(1.13, 1.455, k) - baja + respira * .005 + cul * .05, suave(-.27, -.40, k) + tiro * .085 + (m.estado === 'golpe' ? .10 * m.ap : 0) - cul * .30);
      const lleva = (A, k) => { if (k > .001) { Q.slerp(A.q, k); q.lerp(p.copy(A.p).setY(A.p.y - baja), k); } };
      lleva(CUBRE, sm(cub)); if (m.estado === 'golpe') lleva(CARGA, sm(carga * 1.5)); lleva(PEGA, sm(cul * 1.3)); lleva(CAIDO, roto); q.x += tiembla(q0) * .012; P.w[co].makeRotationFromQuaternion(Q).setPosition(q);
    }
    for (const s of [1, -1]) {
      const l = s > 0 ? 'D' : 'I', br = n['brazo' + l], an = n['ante' + l], ma = n['mano' + l], t = h[n.torso].p;
      p.set(h[br].p[0] - t[0], h[br].p[1] - t[1], h[br].p[2] - t[2]).applyMatrix4(P.w[n.torso]);
      if (esc) q.set(s * .19, -.02, .115); else if (s > 0) q.set(.012, -.055, .175); else q.set(-.012, -.075, -.155);
      q.applyMatrix4(P.w[co]); if (s < 0 && roto > .01 && !esc) q.lerp(r.set(-.52 - .10 * vu, 1.12 + .34 * vu + .05 * Math.sin(reloj * 13), -.10), roto);    // suelta el fusil: manotea
      r.set(s * (esc ? .9 : s > 0 ? .8 : .45), -.8, .25);
      const la = h[br].p[1] - h[an].p[1], lb = h[an].p[1] - h[ma].p[1], fin = alcanza(P, br, an, p, q, la, lb, r, codo, FRENTE);
      apunta(P, ma, fin, q.clone().sub(codo), FRENTE);
    }
    P.vuelca(q0.u);
  }

  // ---------- Mastín ----------
  const ATRAS = V(0, 0, 1);
  function mastin(q0, m, dt) {
    const P = q0.P, n = P.n, h = P.h, corre = lim(q0.v / 9, 0, 1), f = q0.paso, ag = sm(Math.max(q0.agacha, q0.abre * .8)), sa = sm(q0.salto), tiembla = ag * Math.sin(reloj * 55) * .006;
    const y = h[0].p[1] - .20 * ag + corre * (.05 * Math.sin(f * 2 + .6)) - .03 * corre + .02 * sa, cab = lim(q0.alza, -.5, .6) - .45 * q0.abre + .14 * q0.abre * Math.sin(reloj * 11);
    const pit = -.16 * ag + corre * .13 * Math.sin(f) * (1 - sa) + sa * lim(m.vy * .05, -.35, .4);
    P.quieta(); P.w[0].makeRotationFromEuler(E.set(pit, 0, corre * .03 * Math.sin(f * .5))).setPosition(tiembla, y + Math.sin(reloj * 2.3 + q0.i) * .005, h[0].p[2] + ag * .10);
    P.g[n.anca].setFromEuler(E.set(-corre * .26 * Math.sin(f + .7) * (1 - sa) + .22 * ag - .10 * sa, 0, 0)); P.g[n.cuello].setFromEuler(E.set(-pit * .7 - .25 * ag + .20 * corre + .15 * sa, 0, 0)); P.g[n.cabeza].setFromEuler(E.set(cab - .05 + .22 * ag - .20 * corre, 0, .10 * Math.sin(reloj * 1.3 + q0.i) * (1 - corre) * (1 - ag))); P.g[n.boca].setFromEuler(E.set(-.08 - .55 * q0.boca, 0, 0)); P.g[n.cola].setFromEuler(E.set(.5 * ag - .5 * corre - .3 * sa, .3 * Math.sin(reloj * 3 + f), 0));
    for (const k of ['anca', 'cuello', 'cabeza', 'boca', 'cola']) P.resuelve(n[k]);
    for (const s of [1, -1]) {
      const l = s > 0 ? 'D' : 'I', des = s > 0 ? 0 : .55;
      for (const atras of [false, true]) {
        const [a, b, c] = (atras ? ['muslo', 'rodilla', 'corva'] : ['hombro', 'codo', 'mano']).map(k => n[k + l]), pad = atras ? n.anca : 0, H = h[a].p, B = h[b].p, C = h[c].p, W = h[pad].p;
        p.set(H[0] - W[0], H[1] - W[1], H[2] - W[2]).applyMatrix4(P.w[pad]);
        const u = f + des + (atras ? Math.PI * .92 : 0), ad = Math.sin(u), sube = Math.max(0, Math.cos(u));   // galope: las traseras empujan cuando las delanteras vuelven
        const x = C[0] + s * (.03 * ag + .02), zz = C[2] - ad * .34 * corre + (atras ? -.06 : .04) * ag, yy = C[1] + sube * .20 * corre;
        q.set(x, yy, zz); if (sa > 0) { r.set(p.x + s * .02, p.y + (atras ? -.20 : -.02), p.z + (atras ? .42 : -.42)); q.lerp(r, sa); }
        const la = Math.hypot(H[1] - B[1], H[2] - B[2]), lb = Math.hypot(B[1] - C[1], B[2] - C[2]);
        const fin = alcanza(P, a, b, p, q, la, lb, atras ? FRENTE : ATRAS, codo, FRENTE);
        // el reposo del modelo ya viene doblado: se descuenta ese ángulo
        descuenta(P.w[a], H, B); descuenta(P.w[b], B, C);
        const doblada = corre * sube * .9 + sa * (atras ? .9 : -.3);
        if (atras) { const d = h[n['pata' + l]].p, pt = n['pata' + l]; M4.makeRotationX(doblada * .7); P.w[c].copy(M4).setPosition(fin); q.set(d[0] - C[0], d[1] - C[1], d[2] - C[2]).applyMatrix4(P.w[c]); P.w[pt].makeRotationX(doblada * 1.1).setPosition(q); }
        else P.w[c].makeRotationX(-doblada * .8 + sa * .4).setPosition(fin);
      }
    }
    P.vuelca(q0.u);
  }
  /* `apunta` supone el hueso colgando recto (−y); si en el modelo va inclinado
     en el plano y-z, se le quita ese giro. */
  function descuenta(w, a, b) { const dy = b[1] - a[1], dz = b[2] - a[2], ang = Math.atan2(dz, -dy); w.multiply(M5.makeRotationX(ang)); }

  // ---------- por cuadro ----------
  function cuadro(est, dt, a) {
    if (!listos || tibio) return; const w = dt * destellos.ritmo(est); reloj += w; const cam = ctx.camara.position;
    const X = est.xa + (est.x - est.xa) * a, Y = est.ya + (est.y - est.ya) * a, Z = est.za + (est.z - est.za) * a;
    if (muerte > 0) muerte -= dt;
    est.malos.forEach((m, i) => {
      const c = L[i]; if (!c) return; const dx = m.x - cam.x, dz = m.z - cam.z, d = Math.hypot(dx, m.y - cam.y, dz);
      const ver = c.malla.visible = !!(m.vivo && d < 95); if (!ver) { c.x = m.x; c.z = m.z; c.visto = false; return; }
      if (!c.visto) { c.visto = true; c.apu = c.agacha = c.salto = c.golpe = c.abre = c.susto = c.culata = c.cub = c.vuelco = 0; c.v = 0; c.y = m.y; c.g = m.giro * G; if (c.ron) c.ron = ronin.memoria(); }
      const k = v => 1 - Math.exp(-w * v), vx = w > 1e-5 ? (m.x - c.x) / w : 0, vz = w > 1e-5 ? (m.z - c.z) / w : 0;
      // el motor va a 120 pasos: se suaviza la posición para pantallas rápidas
      const fx = m.fx, fz = m.fz; let v = Math.hypot(m.vx, m.vz); const ron = c.tipo === 'ronin'; if (c.tipo !== 'mastin' && !ron) v = m.estado === 'recarga' || (m.guarda && m.abierto <= 0) ? v : 0;
      c.v += (v - c.v) * k(12); const lat = v > .1 ? (m.vx * -fz + m.vz * fx) / v : 0; c.vl += (lat - c.vl) * k(10); c.paso += c.v * w * (c.tipo === 'mastin' ? 1.55 : ron ? 2.3 + 1.6 * (1 - lim(c.v / 5, 0, 1)) : 4.6) * (c.tipo !== 'mastin' && !ron && lat < 0 ? -1 : 1); if (ron && v > .3) c.va += (Math.sign(m.vx * fx + m.vz * fz) - c.va) * k(9); c.x = m.x; c.z = m.z;
      const des = m.giro * G - c.g; c.g += Math.atan2(Math.sin(des), Math.cos(des)) * k(22);
      c.cub += ((m.guarda && m.estado !== 'apunta' ? 1 : 0) - c.cub) * k(m.guarda ? 15 : 7); c.vuelco += ((m.lanzado ? 1 : 0) - c.vuelco) * k(m.lanzado ? 16 : 7);
      c.malla.position.set(m.x, m.y, m.z); c.malla.rotation.y = c.g; { const g = c.vuelco * (c.tipo === 'mastin' ? .5 : 1.05); c.malla.rotation.x = g; c.malla.position.y += .25 * c.vuelco; c.malla.position.x += Math.sin(c.g) * -.55 * Math.sin(g); c.malla.position.z += Math.cos(c.g) * -.55 * Math.sin(g); }        // cae de espaldas, girando por la cintura
      c.malla.rotation.z = m.inv ? Math.PI : 0; if (m.inv) c.malla.position.y += m.inv;       // en La Corona hay quien cuelga del techo (`inv` = lo que mide)
      c.malla.updateMatrixWorld();
      const plano = Math.max(.5, Math.hypot(X - m.x, Z - m.z)), sube = Math.atan2(Y + .95 - m.y - 1.45, plano); c.alza += (lim(m.inv ? -sube : sube, -.9, .9) - c.alza) * k(14);
      c.apu += ((m.ve && (m.estado === 'apunta' || m.t < 0) ? 1 : m.ve ? .55 : 0) - c.apu) * k(m.estado === 'apunta' ? 11 : 6);
      c.abre += ((m.abierto > 0 ? 1 : 0) - c.abre) * k(m.abierto > 0 ? 22 : 9); c.agacha += ((m.estado === 'agazapa' ? 1 : m.estado === 'recupera' ? .55 : 0) - c.agacha) * k(16); c.salto += ((m.estado === 'salta' ? 1 : 0) - c.salto) * k(20); c.boca += ((m.estado === 'agazapa' || m.estado === 'salta' ? 1 : m.estado === 'corre' ? .3 : 0) - c.boca) * k(14);
      c.golpe *= Math.exp(-w * 9); c.susto *= Math.exp(-w * 8); c.culata *= Math.exp(-w * 7);
      const u = c.u; u.uAlerta.value = muerte > 0 && est.culpable === i ? 1.6 : m.ap > 0 ? .25 + .75 * m.ap : m.ve ? .12 : 0; u.uBrillo.value = 1; u.uLejos.value = sm((d - 4) / 9) + .4 * sm((d - 13) / 11);
      ilumina(u, m.x, m.y + 1.2, m.z, 1, 1);
      c.malla.geometry = lejos && d < lejos ? c.M.cerca : c.M.lejos;
      if (ron) { ronin.posa(c, m, w, reloj); ronin.rastro(c, m, D, w); } else (c.tipo === 'mastin' ? mastin : humano)(c, m, w, est);
      const sue = m.estado === 'salta' || m.lanzado ? destellos.piso(est, m.x, m.y, m.z) : m.y; if (sue !== null && d < 45 && !m.inv) D.sombra(m.x, sue, m.z, c.tipo === 'escudo' ? .85 : .72);
      avisos(c, m, d, X, Y, Z, est);
    });
    for (const b of est.balas) bala(b);
    if (choque) { const e = Math.max(0, choque[3] / .10), d = Math.hypot(choque[0] - cam.x, choque[1] - cam.y, choque[2] - cam.z); D.brillo(choque[0], choque[1], choque[2], Math.min(.30, d * .13) * (.5 + .5 * e), 3.4 * e, 2.5 * e, 1.5 * e, 2.4); choque[3] -= dt; if (choque[3] <= 0) choque = null; }
    // qué te mató: la línea desde donde vino el disparo
    if (muerte > 0 && delata) { const e = Math.min(1, muerte * 5); D.hilo(delata[0], delata[1], delata[2], delata[3], delata[4], delata[5], .012, 7 * e, .5 * e, .2 * e); D.brillo(delata[0], delata[1], delata[2], .8, 6 * e, .6 * e, .2 * e, 1); }
  }

  /* Los avisos se leen por forma: al Vigía se le cierra un aro sobre el ojo
     mientras apunta y la mira se afina; justo antes, destella el cañón. */
  function avisos(c, m, d, X, Y, Z, est) {
    /* La guardia se lee como una línea fría y fija; quien quedó abierto, como un
       aro dorado que se va achicando: el dorado siempre quiere decir «ahora». */
    if (c.cub > .3 && m.guarda && m.abierto <= 0) { const e = (c.cub - .3) / .7 * (m.estado === 'golpe' ? .35 : 1) * (1 + 2 * c.susto), M = M4.multiplyMatrices(c.malla.matrixWorld, c.P.w[c.P.n.cosa]); p.set(0, .03, .30).applyMatrix4(M); q.set(0, .03, -.72).applyMatrix4(M); D.hilo(p.x, p.y, p.z, q.x, q.y, q.z, .014, .5 * e, 1.5 * e, 2.9 * e); D.hilo(p.x, p.y, p.z, q.x, q.y, q.z, .09, .04 * e, .14 * e, .30 * e); }
    if (m.abierto > 0) {
      if (d > 2 && d < 12 && est.arma !== 'pistola') {
        const h = c.tipo === 'mastin' ? .5 : 1.15, g = ctx.mira ? ctx.mira().giro * G : est.giro * G, co = ((m.x - X) * -Math.sin(g) + (m.z - Z) * -Math.cos(g)) / (Math.hypot(m.x - X, m.z - Z) || 1), e = lim(m.abierto / .5, 0, 1) * (co > .72 && d < 10.5 ? 1 : .35), R = (.40 + .10 * Math.sin(reloj * 14) + .26 * lim(m.abierto / 1.6, 0, 1)) * Math.max(1, d / 7);
        D.brillo(m.x, m.y + h, m.z, R, 2.8 * e, 1.75 * e, .5 * e, -1); D.brillo(m.x, m.y + h, m.z, .13 * Math.max(1, d / 7), 3 * e, 2 * e, .7 * e, 1.6);
      } return;
    }
    if (m.ap <= 0) return; const tope = .6 * d * Math.tan(ctx.camara.fov * Math.PI / 360);       // de cerca el aro no llena la pantalla: eso es morir
    if (c.tipo === 'vigia' && m.estado === 'apunta') {
      p.set(0, 0, 0).setFromMatrixPosition(M4.multiplyMatrices(c.malla.matrixWorld, c.P.w[c.P.n.cabeza])); const ojo = p.y + (m.inv ? -.165 : .165), e = m.ap, R = (.24 + .72 * (1 - sm(e)) * (1 - .3 * e)) * Math.max(1, d / 16), k = .5 + 2.2 * e;
      D.brillo(p.x, ojo, p.z, Math.min(R, tope), 2.6 * k, .22 * k, .08 * k, -1);
      const b = boca(c); q.set(X, Y + 1.05, Z); r.subVectors(q, b); const L0 = r.length(), fin = Math.max(.5, L0 - 1.7); r.divideScalar(L0);       // la línea muere antes de llegar a los ojos
      const f = .35 + 2.6 * e * e; if (m.ve) D.hilo(b.x, b.y, b.z, b.x + r.x * fin, b.y + r.y * fin, b.z + r.z * fin, .010 * (1 - .6 * e) + .002, 1.6 * f, .10 * f, .04 * f);
      const T0 = .95, falta = (1 - e) * T0; if (falta < .25) { const z = 1 - falta / .25; D.brillo(b.x, b.y, b.z, (.25 + .55 * z) * Math.max(1, d / 14), 7 * z, 2.4 * z, .8 * z, 1.4); }
    } else if (c.tipo === 'ronin' || c.tipo === 'vigia') {
      /* Un aro que se cierra sobre él y se pone dorado cuando hay que cortar. */
      const e = m.ap, ya = ronin.senal(m, est.op?.tranquilo), k = 1 + .8 * e; if (m.estado === 'avisa' || m.estado === 'golpe') D.brillo(m.x + m.fx * .4, m.y + 1.3, m.z + m.fz * .4, Math.min(tope * .9, (c.ron ? 1.7 - 1.0 * sm(e) : 1.05 - .50 * sm(e)) * Math.max(1, d / 12)), (1.3 + ya * 1.5) * k * .6, (.13 + ya * 1.0) * k * .6, (.05 + ya * .3) * k * .6, -1);
      if (c.ron) ronin.enHoja(c, .30 + .5 * ya, p); else p.set(0, .02, .28).applyMatrix4(c.P.w[c.P.n.cosa]).applyMatrix4(c.malla.matrixWorld); if (ya > 0) D.brillo(p.x, p.y, p.z, (.10 + .22 * ya) * Math.max(1, d / 7), 3.6 * ya, 2.6 * ya, 1.4 * ya, 2.2);
    } else {
      const alto = c.tipo === 'mastin' ? .62 : 1.45, dl = c.tipo === 'mastin' ? .55 : .7, e = m.ap; D.brillo(m.x + m.fx * dl, m.y + alto, m.z + m.fz * dl, Math.min(tope, (1.25 - .85 * sm(e)) * (c.tipo === 'mastin' ? .75 : 1)), 3.5 * e + .8, .35 * e + .1, .12 * e, -1);
    }
  }
  const _b = V(); const boca = c => _b.set(0, .012, -.76).applyMatrix4(c.P.w[c.P.n.cosa]).applyMatrix4(c.malla.matrixWorld);
  function bala(b) {
    if (b.pierde) {           // desviada: gira apagándose, no vuelve
      const g = reloj * 42 + b.x0, s = .30; r.set(Math.cos(g), Math.sin(g) * .8, Math.sin(g * .7)).multiplyScalar(s); D.hilo(b.x - r.x, b.y - r.y, b.z - r.z, b.x + r.x, b.y + r.y, b.z + r.z, .034, 5.5, 3.4, 1.1); D.brillo(b.x, b.y, b.z, .26, 1.7, 1.0, .3, .6); return;
    }
    const v = Math.hypot(b.vx, b.vy, b.vz) || 1, l = Math.min(b.mia ? 2.2 : 1.35, .25 + b.v * v), x = b.vx / v, y = b.vy / v, z = b.vz / v, k = b.mia ? [3.2, 6.5, 11] : [12, 2.4, .6];
    D.hilo(b.x - x * l, b.y - y * l, b.z - z * l, b.x + x * .18, b.y + y * .18, b.z + z * .18, b.mia ? .035 : .045, ...k); D.brillo(b.x, b.y, b.z, b.mia ? .30 : .34, k[0] * .35, k[1] * .35, k[2] * .35, .3);
  }

  return {
    listo,
    reinicia() { for (const c of L) if (c) c.visto = false; muerte = 0; choque = null; D.limpia(); },
    evento(ev, est) {
      if (ev[0] === 'llega') { const c = L[ev[1]]; if (c) c.visto = false; return; }          // en «Sin fin» un puesto vuelve con otro rival en otra parte
      const [k, i, x, y, z] = ev, c = L[i];
      if (k === 'dispara' && c) { c.golpe = 1; const b = boca(c); D.brillo(b.x, b.y, b.z, 1.1, 9, 4, 1.4, 1.2); D.chispas(b.x, b.y, b.z, 9, { dir: { x: est.malos[i].fx, y: 0, z: est.malos[i].fz }, abre: .7, v: 9, piso: est.malos[i].y }); }
      else if (k === 'cruza' && c) {
        c.susto = 1; const f = { x: -est.malos[i].fz, y: .55, z: est.malos[i].fx }, o = { v: 10, piso: est.malos[i].y, reparte: .16 };
        D.chispas(x, y, z, 48, { ...o, dir: f, abre: 1.0 }); D.chispas(x, y, z, 48, { ...o, dir: { x: -f.x, y: .55, z: -f.z }, abre: 1.0 }); D.chispas(x, y, z, 26, { ...o, v: 5, tono: 1 }); choque = [x, y, z, .10];
      } else if (k === 'para' && c) { if (c.ron) c.ron.tapa = 1; else c.susto = .8; D.chispas(x, y, z, 26, { dir: { x: est.malos[i].fx, y: .5, z: est.malos[i].fz }, abre: 1.4, v: 7, piso: est.malos[i].y }); choque = [x, y, z, .07]; }
      else if (k === 'rompe' && c) { c.susto = 1; D.chispas(ev[3], ev[4], ev[5], x === 'bolos' ? 16 : 40, { dir: { x: est.malos[i].fx, y: .7, z: est.malos[i].fz }, abre: 1.6, v: 8, piso: est.malos[i].y, reparte: .3 }); choque = [ev[3], ev[4], ev[5], .09]; }
      else if (k === 'descoloca' && c) c.susto = 1;
      else if (k === 'rebota' && c) { if (c.ron) { c.ron.tapa = 1; choque = [x, y, z, .06]; } c.susto = Math.max(c.susto || 0, .6); D.chispas(x, y, z, 24, { dir: { x: est.malos[i].fx, y: .4, z: est.malos[i].fz }, abre: 1.5, v: 9, piso: est.malos[i].y, reparte: .06 }); D.brillo(x, y, z, .35, 7, 4.5, 2.2, 1.2); }
      else if (k === 'golpea' && c) { c.golpe = 1; c.culata = 1; }
      else if ((k === 'bloquea' || k === 'abre') && c) { c.susto = 1; D.chispas(x, y, z, k === 'abre' ? 46 : 30, { dir: { x: est.malos[i].fx, y: .3, z: est.malos[i].fz }, abre: 1.5, v: 7, piso: est.malos[i].y, reparte: .25 }); }
      else if (k === 'chispa') D.chispas(i, x, y, 14, { v: 5, piso: x - 3 });
      else if (k === 'devuelve' || k === 'desvia') D.chispas(i, x, y, k === 'devuelve' ? 34 : 18, { v: 8, tono: 1, piso: est.y });
      else if (k === 'muere') { muerte = .32; delata = ev[1] === 'bala' && est.tiro ? [...est.tiro, est.x, est.y + 1, est.z] : null; }
      else if (k === 'revive') { muerte = 0; for (const q0 of L) if (q0) q0.visto = false; }
    },
    cuadro, calidad(q) { lejos = LEJOS[q] ?? 8; },
    /* Un rival de cada tipo delante de la cámara, y un poco de cada destello. */
    calienta(si) {
      tibio = si;
      if (!si) { for (const c of L) if (c) c.malla.visible = false; return; }
      const v = new Set(), d = ctx.camara.getWorldDirection(V()), o = ctx.camara.position;
      for (const c of L) if (c && !v.has(c.tipo)) { v.add(c.tipo); c.malla.visible = true; c.malla.position.copy(o).addScaledVector(d, 4 + v.size); c.malla.position.y = o.y - 1.2; c.malla.geometry = v.size % 2 ? c.M.cerca : c.M.lejos; c.P.quieta(); c.P.todo(); c.P.vuelca(c.u); ilumina(c.u, o.x, o.y, o.z); }
      const x = o.x + d.x * 3, y = o.y, z = o.z + d.z * 3; D.hilo(x, y, z, x + .2, y, z, .01, .1, .1, .1); D.brillo(x, y, z, .2, .1, .1, .1); D.sombra(x, y - 1, z, .5);
    },
    suelta() { for (const c of L) if (c) { escena.remove(c.malla); c.mat.dispose(); } D.suelta(); },
  };
}
