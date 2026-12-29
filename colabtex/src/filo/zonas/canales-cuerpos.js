/* FILO, Los Canales: los tres rivales, sus poses y lo que queda de ellos.
   Los modelos salen de filo3d/combate/canales.py; las reglas, de canales.motor.js. */
import * as THREE from 'three';
import { trae, material, luces, Pose, HUESOS } from '../cuerpos.js';
import { ritmo, piso } from '../destellos.js';
import { PLANOS } from '../cortes.js';

const G = Math.PI / 2048, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
const CLASES = ['buzo', 'libelula', 'raya'], OJO = { buzo: [4.2, 2.2, .55], libelula: [.5, 3.8, 4.6], raya: [5, .9, .12] }, MEDIO = { buzo: 1.2, libelula: 0, raya: .3 };
const NULA = new THREE.Matrix4().makeScale(0, 0, 0);

export function crea(ctx, grupo, agua, FX, salpica) {
  const T = ctx.trazado, ilumina = luces(ctx), D = () => ctx.destellos; let L = [], restos = [], sig = 0, reloj = 0, de = null, tibio = false;
  const e = new THREE.Euler(0, 0, 0, 'YXZ'), q0 = new THREE.Quaternion(), a = V(), b = V(), c = V(), n = V(), M4 = new THREE.Matrix4();
  const gira = (P, h, x, y = 0, z = 0) => P.g[P.n[h]].setFromEuler(e.set(x, y, z));
  const chorros = Array.from({ length: 4 }, FX.chorro);

  const listo = Promise.all(CLASES.map(t => trae(ctx, t))).then(ms => {
    de = Object.fromEntries(CLASES.map((t, i) => [t, ms[i]]));
    L = T.malos.map((m, i) => {
      if (!CLASES.includes(m.tipo)) return null;
      const M = de[m.tipo], mat = material(ctx, M, { reflejo: 1.8 }), malla = new THREE.Mesh(M.cerca, mat), u = mat.userData.u; malla.visible = false; malla.rotation.order = 'YXZ'; malla.frustumCulled = false; grupo.add(malla); u.uOjo.value.setRGB(...OJO[m.tipo]); u.uAro.value.setRGB(.25, 1.9, 2.1);
      return { M, mat, malla, u, P: new Pose(M.huesos), i, tipo: m.tipo, visto: false, alza: 0, apu: 0, vuelco: 0, susto: 0, tiro: 0, fase: i * 1.7, x: 0, y: 0, z: 0, g: 0, caja: 0, vx: 0, vz: 0, dobla: 0, chorro: 0 };
    });
    restos = Array.from({ length: 5 }, () => ({ t: 9e9, i: -1, m: [1, -1].map(s => ({ s, mats: Object.fromEntries(CLASES.map(t => [t, material(ctx, de[t], { doble: true, reflejo: 1.8 })])), malla: null, p: V(), v: V(), w: V(), q: new THREE.Quaternion(), cm: V(), fuera: true })) }));
    for (const R of restos) for (const h of R.m) { h.malla = new THREE.Mesh(de.buzo.cerca, h.mats.buzo); h.malla.matrixAutoUpdate = false; h.malla.frustumCulled = false; h.malla.visible = false; grupo.add(h.malla); }
  });

  // ---------- poses ----------
  function buzo(k, m, est, w) {
    const P = k.P, s = m.estado, listoTira = s === 'asoma' || s === 'apunta' || s === 'espera' || s === 'tira', t = reloj; P.quieta();
    k.apu += ((listoTira ? 1 : 0) - k.apu) * (1 - Math.exp(-w * 9)); k.caja += ((s === 'vendido' ? 1 : 0) - k.caja) * (1 - Math.exp(-w * 9)); const ap = k.apu, ca = k.caja, vue = s === 'arrancado' ? 1 : 0, tira = s === 'tira' ? 1 : 0;
    const alto = Math.atan2(est.y + 1 - (m.y + 1.4), Math.hypot(est.x - m.x, est.z - m.z)); k.alza += (lim(alto, -.8, .8) - k.alza) * (1 - Math.exp(-w * 10)); k.tiro *= Math.exp(-w * 7);
    const ola = Math.sin(t * 2.3 + k.i) * .04;
    P.d[P.n.cadera].y = -.42 * ca; gira(P, 'cadera', -.10 * ap + .5 * ca, -.25 * ap, ola); gira(P, 'torso', .12 * tira + .35 * ca + .05 * Math.sin(t * 1.9) - .25 * k.tiro, -.15 * ap + .3 * ca * Math.sin(t * 2.6), ola);
    gira(P, 'casco', -k.alza * .5 * ap + .35 * ca, .4 * ap + .35 * ca * Math.sin(t * 2.6 + 1), .25 * ca * Math.sin(t * 3.1));
    const ag = vue * Math.sin(t * 17);
    gira(P, 'hombroD', (1.42 + k.alza + .35 * k.tiro) * ap + 1.9 * vue + .5 * ca, .38 * ap, .12 + .1 * ca + ag * .5); gira(P, 'codoD', .12 * ap + .3 * vue + .5 * ca, 0, -.05);
    gira(P, 'hombroI', (.95 + .35 * Math.sin(t * 9) * tira) * ap + 2.2 * vue + .6 * ca, -.45 * ap, -.14 - ag * .6); gira(P, 'codoI', (.75 + .5 * Math.sin(t * 9 + 1) * tira) * ap + .4 * vue + .5 * ca, 0, .05);
    for (const [l, d] of [['D', 1], ['I', -1]]) { gira(P, 'muslo' + l, .18 * ap * (d > 0 ? -1 : 1.4) + 1.15 * ca + vue * (.6 + .7 * d * Math.sin(t * 15)), 0, .06 * d); gira(P, 'rodilla' + l, -.25 * ap - 1.95 * ca - vue * .8, 0, 0); }
    P.todo(); P.vuelca(k.u); if (!(s === 'asoma' || s === 'apunta')) k.u.uH.value[P.n.dardo].copy(NULA);
    k.u.uCarga.value = s === 'apunta' ? m.ap : s === 'asoma' ? .1 : 0; k.u.uLate.value = m.ap > .75 ? .5 + .5 * Math.sin(t * 40) : 0;
    if (vue) { const f = lim(m.t / .62, 0, 1); k.malla.rotation.x = -f * Math.PI * 2; k.malla.position.y += .9 * Math.sin(f * Math.PI); }
  }
  function libelula(k, m, est, w) {
    const P = k.P, t = reloj, presa = m.estado === 'presa' ? 1 : 0; P.quieta(); const vl = 62;
    for (const [n, f, amp] of [['alaA', 0, .62], ['alaB', 2.1, .56]]) for (const [l, d] of [['D', 1], ['I', -1]]) gira(P, n + l, .10 * Math.cos(t * vl + f), presa * .5 * d, d * (.16 + amp * Math.sin(t * vl + f + k.i)));
    gira(P, 'cuerpo', .10 + .12 * Math.sin(t * 1.7 + k.i) - .28 * m.ap - presa * .5, 0, presa * .4 * Math.sin(t * 31) + lim(-k.vl * .12, -.4, .4)); const cu = .10 * Math.sin(t * 2.4 + k.i);
    for (let i = 1; i < 4; i++) gira(P, 'cola' + i, .12 + cu * i * .6 + .42 * m.ap + presa * .3 * Math.sin(t * 27 + i), .12 * Math.sin(t * 1.9 - i * .8), 0);
    const h = Math.atan2(m.y - est.y - .8, Math.hypot(est.x - m.x, est.z - m.z) + .01); gira(P, 'cabeza', -.45 * h, .2 * Math.sin(t * 1.3 + k.i), 0); gira(P, 'foco', lim(Math.PI / 2 - h, -.2, 1.5) * .9, 0, 0);
    P.todo(); P.vuelca(k.u); k.u.uCarga.value = m.ap; k.u.uLate.value = m.ap > .55 ? .5 + .5 * Math.sin(t * 46) : 0;
  }
  function raya(k, m, est, w) {
    const P = k.P, t = reloj, vol = m.estado === 'volcada' ? 1 : 0, car = m.estado === 'carga' ? sm(m.ap) : 0; k.vuelco += (vol - k.vuelco) * (1 - Math.exp(-w * (vol ? 13 : 8))); const v = k.vuelco; P.quieta(); k.fase += w * (3.2 + 3 * Math.hypot(m.vx, m.vz) / 2.6); const f = k.fase;
    P.d[P.n.cuerpo].y = .035 * Math.sin(f * .5) - .10 * car; const tem = v * .5 * Math.sin(t * 21);
    for (const [l, d] of [['D', 1], ['I', -1]]) { gira(P, 'ala' + l, 0, 0, d * (.16 * Math.sin(f) * (1 - v) + .62 * car + tem * .5 - .3 * v)); gira(P, 'punta' + l, 0, 0, d * (.24 * Math.sin(f - .9) * (1 - v) + .55 * car + tem * .8 - .35 * v)); }
    gira(P, 'cuerpo', .20 * car, 0, 0); for (let i = 1; i < 4; i++) gira(P, 'cola' + i, .06 + .50 * car + .22 * v, .20 * Math.sin(f * .7 - i * .9) * (1 - car), 0);
    P.todo(); P.vuelca(k.u); k.malla.rotation.z = Math.PI * v * (k.i % 2 ? 1 : -1); k.malla.position.y += .50 * v + .5 * Math.sin(Math.PI * v) * vol; k.u.uCarga.value = m.estado === 'carga' ? m.ap : 0; k.u.uLate.value = car > .7 ? .5 + .5 * Math.sin(t * 44) : 0;
  }
  const POSA = { buzo, libelula, raya };

  // ---------- por cuadro ----------
  function cuadro(est, dt) {
    if (!de || tibio) return; const w = dt * ritmo(est), cam = ctx.camara.position, d0 = D(), tope0 = Math.tan(ctx.camara.fov * Math.PI / 360); reloj += w; let nc = 0;
    est.malos.forEach((m, i) => {
      const k = L[i]; if (!k) return; const d = Math.hypot(m.x - cam.x, m.y - cam.y, m.z - cam.z), ver = k.malla.visible = !!(m.vivo && d < 80 && m.estado !== 'hondo'); if (!ver) { k.visto = false; k.chorro = 0; return; }
      if (!k.visto) { k.visto = true; k.g = m.giro * G; k.apu = k.vuelco = k.caja = k.susto = k.tiro = 0; k.x = m.x; k.z = m.z; k.vl = 0; }
      const kk = v => 1 - Math.exp(-w * v), des = m.giro * G - k.g; k.g += Math.atan2(Math.sin(des), Math.cos(des)) * kk(16); const lat = w > 1e-5 ? ((m.x - k.x) * Math.cos(k.g) - (m.z - k.z) * Math.sin(k.g)) / w : 0; k.vl += (lim(lat, -4, 4) - k.vl) * kk(6); k.x = m.x; k.z = m.z; k.susto *= Math.exp(-w * 8);
      k.malla.position.set(m.x, m.y, m.z); k.malla.rotation.set(0, k.g, 0); const u = k.u; ilumina(u, m.x, m.y + MEDIO[k.tipo], m.z, 1, 1); u.uAlerta.value = est.culpable === i && est.muerto ? 1.6 : m.ap > 0 ? .25 + .75 * m.ap : m.ve ? .12 : 0; u.uLejos.value = sm((d - 4) / 9) + .4 * sm((d - 13) / 11);
      k.malla.geometry = d < (ctx.calidad === 'alta' ? 16 : 9) ? k.M.cerca : k.M.lejos; POSA[k.tipo](k, m, est, w);
      if (k.susto > .02) k.malla.position.x += Math.sin(reloj * 90) * .05 * k.susto;
      if (k.tipo === 'buzo' && m.estado !== 'vendido' && m.estado !== 'arrancado') { const h = m.y + .25 - agua; if (h > 0 && nc < 4) { chorros[nc++].pon(m.x, agua, m.z, h, m.estado === 'vuelve' ? .5 : 1); if (Math.random() < dt * 22) FX.salta(m.x, m.y + .15, m.z, 2, 2.2, 2.6, .05); k.chorro -= dt; if (k.chorro <= 0) { k.chorro = .5; salpica(m.x, m.z, .55); } } }
      if (d < 45 && (k.tipo !== 'buzo' || m.y > -.2)) { const s = piso(est, m.x, m.y, m.z); if (s !== null) d0.sombra(m.x, s, m.z, k.tipo === 'raya' ? 1.15 : k.tipo === 'libelula' ? .7 : .75); }
      avisos(k, m, d, est, d0, tope0);
    });
    for (; nc < 4; nc++) chorros[nc].fuera();
    trozos(est, w, dt);
  }
  /* Los mismos signos de siempre: aro que se cierra = viene el ataque; dorado = ahora. */
  function avisos(k, m, d, est, d0, tope0) {
    const tope = .6 * d * tope0, X = m.x, Y = m.y + MEDIO[k.tipo], Z = m.z;
    if (m.abierto > 0) { if (d > 2 && d < 22) { const e1 = lim(m.abierto / .5, 0, 1), R = (k.tipo === 'raya' ? .7 : .55) * Math.max(1, d / 8) * (1 + .12 * Math.sin(reloj * 14)); d0.brillo(X, Y + .15, Z, R, 2.6 * e1, 1.7 * e1, .5 * e1, -1); d0.brillo(X, Y + .15, Z, .13 * Math.max(1, d / 7), 3 * e1, 2 * e1, .7 * e1, 1.6); } return; }
    if (m.ap <= 0) return; const e1 = m.ap, R = Math.min(tope, (1.25 - .85 * sm(e1)) * Math.max(1, d / 14)); d0.brillo(X, k.tipo === 'buzo' ? m.y + 1.7 : Y, Z, R, 3.2 * e1 + .8, .4 * e1 + .1, .12 * e1, -1);
    if (k.tipo === 'buzo') { boca(k, a); b.set(est.x - a.x, est.y + 1 - a.y, est.z - a.z); const l = b.length(), fin = Math.max(.5, l - 2); b.divideScalar(l); const f = .3 + 2.2 * e1 * e1; d0.hilo(a.x, a.y, a.z, a.x + b.x * fin, a.y + b.y * fin, a.z + b.z * fin, .012, 1.7 * f, .45 * f, .05 * f); if (e1 > .72) { const z = (e1 - .72) / .28; d0.brillo(a.x, a.y, a.z, (.25 + .5 * z) * Math.max(1, d / 14), 6 * z, 3 * z, .8 * z, 1.4); } }
    if (k.tipo === 'libelula') { foco(k, a); d0.brillo(a.x, a.y, a.z, (.15 + .5 * e1) * Math.max(1, d / 12), 1.2 * e1, 4.6 * e1, 5.4 * e1, 1.2); }
  }
  const boca = (k, o) => o.set(0, -.62, 0).applyMatrix4(k.P.w[k.P.n.codoD]).applyMatrix4(k.malla.matrixWorld), foco = (k, o) => o.set(0, -.12, 0).applyMatrix4(k.P.w[k.P.n.foco]).applyMatrix4(k.malla.matrixWorld);

  // ---------- lo que queda: dos mitades al rojo que caen y, si llegan al agua, se hunden ----------
  function parte(est, i, tajo) {
    const k = L[i], m = est.malos[i]; if (!k || !de) return; const R = restos[sig]; sig = (sig + 1) % restos.length; R.t = 0; R.i = i; const cam = ctx.camara, fr = cam.getWorldDirection(V()), der = V(-fr.z, 0, fr.x).normalize(), arr = V().crossVectors(der, fr), entero = tajo === -5, pl = tajo > 0 ? PLANOS[ctx.tajoK || 0] : [i % 2 ? .4 : -.35, 1];
    k.malla.updateMatrixWorld(); n.copy(der).multiplyScalar(pl[0]).addScaledVector(arr, pl[1]).normalize(); if (k.tipo === 'raya') n.set(der.x, .1, der.z).normalize(); const inv = M4.copy(k.malla.matrixWorld).invert(), nl = n.clone().transformDirection(inv), pt = V(m.x, m.y + MEDIO[k.tipo], m.z), pl0 = pt.clone().applyMatrix4(inv), im = est.impacto || [fr.x, fr.z];
    for (const h of R.m) {
      h.fuera = entero && h.s < 0; h.malla.visible = !h.fuera; if (h.fuera) continue; const mat = h.mats[k.tipo], u = mat.userData.u; h.malla.material = mat; h.malla.geometry = k.M[ctx.calidad === 'baja' ? 'lejos' : 'cerca']; h.u = u; for (let j = 0; j < HUESOS; j++) u.uH.value[j].copy(k.u.uH.value[j]);
      if (entero) u.uCorte.value.set(0, 0, 0, 1); else u.uCorte.value.set(nl.x * h.s, nl.y * h.s, nl.z * h.s, nl.dot(pl0) * h.s); u.uCalor.value = entero ? 0 : 1; u.uAlerta.value = u.uCarga.value = u.uLejos.value = 0; u.uVer.value = 1; u.uBrillo.value = 1; u.uOjo.value.setRGB(...OJO[k.tipo]);
      h.cm.copy(pl0).addScaledVector(nl, entero ? 0 : -h.s * .25); h.q.setFromRotationMatrix(k.malla.matrixWorld); h.p.copy(h.cm).applyMatrix4(k.malla.matrixWorld); h.r = k.tipo === 'raya' ? .18 : .24;
      if (entero) { const f = 13; h.v.set((im[0] ?? im.dx ?? fr.x) * f, 6, (im[1] ?? im.dz ?? fr.z) * f); h.w.set(h.v.z, 2, -h.v.x).multiplyScalar(.5); }
      else { h.v.copy(n).multiplyScalar(-h.s * 2.4).addScaledVector(fr, h.s < 0 ? 4.6 : 2.6); h.v.y += k.tipo === 'libelula' ? 1.5 : 1.8; h.w.crossVectors(n, fr).multiplyScalar(h.s < 0 ? 4.2 : -2.8).addScaledVector(fr, h.s * 2.4); }
      ilumina(u, m.x, m.y + 1, m.z);
    }
    k.malla.visible = false; ctx.herida = tajo > 0 ? { x: pt.x, y: pt.y, z: pt.z } : null; D().chispas(pt.x, pt.y, pt.z, 50, { dir: { x: fr.x * .6, y: .4, z: fr.z * .6 }, abre: 1.4, v: 9, piso: m.y, reparte: .3 }); D().chispas(pt.x, pt.y, pt.z, 18, { v: 5, tono: 1, piso: m.y, reparte: .3 }); R.luz = .12; R.pt = pt; if (k.tipo === 'buzo') FX.salta(pt.x, pt.y, pt.z, 14, 2.5, 3.5, .05);
  }
  const k0 = R => L[R.i]?.tipo === 'libelula';
  function trozos(est, w, dt) {
    const o = ctx.camara.position;
    for (const R of restos) {
      if (R.i < 0) continue; R.t += w; if (R.luz > 0) { const f = R.luz / .12; R.luz -= dt; D().brillo(R.pt.x, R.pt.y, R.pt.z, .25 + .3 * f, 2.2 * f, 1.2 * f, .5 * f, 1.2); } let hay = false;
      for (const h of R.m) {
        if (h.fuera) continue; h.v.y -= 14 * w; h.p.addScaledVector(h.v, w); const l = h.w.length(); if (l > 1e-3) { q0.setFromAxisAngle(a.copy(h.w).divideScalar(l), Math.min(l, 12) * w); h.q.premultiply(q0).normalize(); }
        const s = piso(est, h.p.x, h.p.y + .3, h.p.z); if (s !== null && h.p.y - h.r < s) { h.p.y = s + h.r; if (h.v.y < -2) { D().chispas(h.p.x, s, h.p.z, 5, { v: 3, piso: s }); h.v.y *= -.28; } else h.v.y = 0; const f = Math.exp(-w * 5); h.v.x *= f; h.v.z *= f; h.w.multiplyScalar(f); }
        else if (h.p.y < agua) { if (h.v.y < -1.5) { salpica(h.p.x, h.p.z, .9); FX.salta(h.p.x, agua, h.p.z, 14, 1.8, 5, .07); } h.v.multiplyScalar(Math.exp(-w * 6)); h.v.y = Math.max(h.v.y, -1.1); if (h.p.y < agua - 1.2) h.fuera = true; }
        const d = h.p.distanceTo(o), u = h.u; u.uCalor.value = u.uCorte.value.lengthSq() > 1.5 || R.t > 6 ? 0 : Math.exp(-R.t * 1.1); u.uBrillo.value = (k0(R) ? .35 : 1) * Math.max(0, 1 - R.t * 1.4) * (Math.sin(R.t * 90) > -.3 ? 1 : .25); u.uVer.value = d < 1.2 && R.t > .05 ? Math.max(0, u.uVer.value - dt * 7) : u.uVer.value; if (u.uVer.value <= 0 || R.t > 14 || d > 60) h.fuera = true; h.malla.visible = !h.fuera; if (h.fuera) continue; hay = true;
        h.malla.matrix.makeRotationFromQuaternion(h.q).setPosition(a.copy(h.cm).applyQuaternion(h.q).negate().add(h.p)); h.malla.matrixWorldNeedsUpdate = true; if (s !== null) D().sombra(h.p.x, s, h.p.z, .5);
      }
      if (!hay) R.i = -1;
    }
  }
  return {
    listo, cuadro, boca: (i, o) => L[i] && L[i].visto ? boca(L[i], o) : null, foco: (i, o) => L[i] && L[i].visto ? foco(L[i], o) : null,
    evento(ev, est) {
      const [k, i] = ev, c0 = L[i]; if (k === 'corta') parte(est, i, ev[2]); else if (k === 'llega' && c0) c0.visto = false; else if (k === 'lanza' && c0) c0.tiro = 1; else if ((k === 'tapa' || k === 'descoloca' || k === 'cayo' || k === 'arranca') && c0) c0.susto = 1;
      if (k === 'tapa' && c0) { const m = est.malos[i]; D().chispas(m.x + m.fx * .4, m.y + MEDIO[c0.tipo] + .2, m.z + m.fz * .4, 26, { dir: { x: m.fx, y: .6, z: m.fz }, abre: 1.4, v: 8, tono: 1, piso: m.y }); }
      if (k === 'cayo' && c0) { const m = est.malos[i]; D().chispas(m.x, m.y + .1, m.z, 24, { v: 6, piso: m.y, abre: 1.6, dir: { x: 0, y: .7, z: 0 } }); FX.salta(m.x, m.y + .1, m.z, 24, 3.4, 2.6, .05); }
    },
    reinicia() { for (const k of L) if (k) k.visto = false; for (const R of restos) { R.i = -1; for (const h of R.m) { h.fuera = true; h.malla.visible = false; } } },
    calienta(si) {
      tibio = si; if (!de) return; const v = new Set(), o = ctx.camara.position, d = ctx.camara.getWorldDirection(V());
      for (const k of L) if (k) { const va = si && !v.has(k.tipo); k.malla.visible = va; if (!va) continue; v.add(k.tipo); k.malla.position.copy(o).addScaledVector(d, 4 + v.size); k.malla.geometry = v.size % 2 ? k.M.cerca : k.M.lejos; k.P.quieta(); k.P.todo(); k.P.vuelca(k.u); ilumina(k.u, o.x, o.y, o.z); }
      restos.slice(0, 3).forEach((R, j) => { const h = R.m[0], t = CLASES[j]; h.malla.visible = si; if (!si) return; const u = h.mats[t].userData.u; h.malla.material = h.mats[t]; h.malla.geometry = de[t].cerca; u.uCorte.value.set(0, 1, 0, 1); u.uCalor.value = 1; h.malla.matrix.makeTranslation(o.x + d.x * 6, o.y - 1, o.z + d.z * 6); h.malla.matrixWorldNeedsUpdate = true; });
    },
    suelta() { for (const k of L) if (k) k.mat.dispose(); for (const R of restos) for (const h of R.m) for (const t in h.mats) h.mats[t].dispose(); },
  };
}
