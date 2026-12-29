/* FILO, combate: los trozos de un rival cortado (Combate).
   Cada mitad es la misma malla con un plano de corte en el sombreador, en la
   pose exacta que tenía. Luego cae como cuerpo rígido: unos cuantos puntos del
   esqueleto chocan contra el piso, así ni se hunde ni queda de pie. Hay una
   reserva fija de mitades; la más vieja se reusa. */
import * as THREE from 'three';
import { trae, material, luces, HUESOS } from './cuerpos.js';
import { ritmo, piso } from './destellos.js';

/* Lo que tarda la hoja en llegar al centro: hasta entonces el cuerpo sigue entero. */
const CRUCE = .030;
const PARES = { alta: 6, media: 5, baja: 3 }, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), G = Math.PI / 2048;
/* El plano de cada tajo en la pantalla (derecha, arriba). espada.js barre la
   hoja por este mismo plano. */
export const PLANOS = [[-.60, .80], [-.20, .98], [.995, .10], [-.78, .62], [.70, .71]];
/* Qué tajo toca: se turnan cuatro; deslizándose, el que va parejo al piso; y a
   quien quedó abierto en un duelo, el de arriba abajo a dos manos. */
const TURNO = [0, 3, 1, 4];
function cual(est, n) {
  if (est.desl) return 1;
  for (const m of est.malos) if (m.tipo === 'ronin' && (m.estado === 'abierto' || est.ev.some(v => v[0] === 'corta' && est.malos[v[1]] === m)) && Math.hypot(m.x - est.x, m.z - est.z) < 4) return 2;
  return TURNO[(n - 1) % 4];
}
/* Puntos del cuerpo que chocan: [hueso, x, y, z desde su pivote, radio]. */
const PUNTAS = {
  humano: [['cabeza', 0, .30, 0, .05], ['cabeza', 0, .16, .12, .05], ['cabeza', 0, .16, -.12, .05], ['torso', .16, .40, 0, .12], ['torso', -.16, .40, 0, .12], ['torso', 0, .25, .2, .06], ['torso', 0, .3, -.13, .05], ['anteD', 0, -.05, 0, .05], ['anteI', 0, -.05, 0, .05], ['manoD', 0, -.05, 0, .04], ['manoI', 0, -.05, 0, .04], ['cadera', .12, 0, .06, .08], ['cadera', -.12, 0, -.06, .08], ['piernaD', 0, 0, 0, .06], ['piernaI', 0, 0, 0, .06], ['pieD', 0, -.06, -.16, .02], ['pieD', 0, -.06, .1, .02], ['pieI', 0, -.06, -.16, .02], ['pieI', 0, -.06, .1, .02], ['cosa', 0, 0, -.72, .02], ['cosa', 0, 0, .40, .03]],
  mastin: [['cabeza', 0, 0, -.28, .03], ['cabeza', 0, .16, .06, .02], ['cuello', .16, .05, -.08, .03], ['cuello', -.16, .05, -.08, .03], ['pecho', 0, .10, 0, .09], ['pecho', .1, -.1, -.05, .07], ['pecho', -.1, -.1, -.05, .07], ['anca', .1, .05, .1, .07], ['anca', -.1, .05, .1, .07], ['codoD', 0, 0, 0, .04], ['codoI', 0, 0, 0, .04], ['manoD', 0, -.1, -.1, .02], ['manoI', 0, -.1, -.1, .02], ['rodillaD', 0, 0, 0, .04], ['rodillaI', 0, 0, 0, .04], ['pataD', 0, -.03, -.1, .02], ['pataI', 0, -.03, -.1, .02], ['cola', 0, .2, .35, .01]],
};

export function crea(ctx) {
  const { escena, trazado: T } = ctx, tipos = [...new Set(T.malos.filter(m => !m.propio).map(m => m.tipo))], ilumina = luces(ctx), D = () => ctx.destellos;
  const azar = k => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
  const ojos = V(); let pares = [], de = null, sig = 0, tibio = false, usa = PARES[ctx.calidad] || 5;
  const a = V(), b = V(), c = V(), n = V(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion();

  const listo = Promise.all(tipos.map(t => trae(ctx, t))).then(ms => {
    de = Object.fromEntries(tipos.map((t, i) => [t, ms[i]]));
    // Una pareja por ranura y tipo compartiría texturas; los materiales se crean ahora, uno por mitad y tipo.
    pares = Array.from({ length: PARES.alta }, () => ({ i: -1, t: 9e9, mitades: [1, -1].map(s => ({ s, mats: Object.fromEntries(tipos.map(t => [t, material(ctx, de[t], { doble: true })])), malla: null, p: V(), v: V(), w: V(), q: new THREE.Quaternion(), cm: V(), pts: Array.from({ length: 24 }, () => ({ r: V(), R: 0 })), np: 0, k: 1, quieta: 0, suelo: 0 })) }));
    for (const P of pares) for (const h of P.mitades) { h.malla = new THREE.Mesh(de[tipos[0]].cerca, h.mats[tipos[0]]); h.malla.visible = false; h.malla.matrixAutoUpdate = false; h.malla.frustumCulled = false; escena.add(h.malla); }
  });

  /* El mazo no corta: el cuerpo sale entero, con brazos y piernas quedándose
     atrás. `sueltos` guarda cómo gira cada extremidad alrededor de su raíz. */
  const LARGAS = { humano: [["brazoD", "anteD", "manoD", "cosa"], ["brazoI", "anteI", "manoI"], ["musloD", "piernaD", "pieD"], ["musloI", "piernaI", "pieI"], ["cabeza"]], mastin: [["hombroD", "codoD", "manoD"], ["hombroI", "codoI", "manoI"], ["musloD", "rodillaD", "corvaD", "pataD"], ["musloI", "rodillaI", "corvaI", "pataI"], ["cola"]] };
  const _e = V(), _f = V(), M5 = new THREE.Matrix4(), M6 = new THREE.Matrix4(), GI = new THREE.Quaternion(), CERO = new THREE.Quaternion();
  const gira = (L, k, sale) => { GI.slerpQuaternions(CERO, L.q, k); M5.makeTranslation(L.o.x, L.o.y, L.o.z).multiply(M6.makeRotationFromQuaternion(GI)).multiply(M6.makeTranslation(-L.o.x, -L.o.y, -L.o.z)); for (const x of L.b) sale(x, M5); };
  function vuela(est, i) {
    const R = ctx.rivales && ctx.rivales[i], m = est.malos[i]; if (!de || !R) return;
    const P = pares[sig]; sig = (sig + 1) % usa; P.i = i; P.t = 0; P.espera = 0; P.entero = true;
    const im = est.impacto || [0, -1], perro = m.tipo === "mastin", [h, otra] = P.mitades, mat = h.mats[m.tipo], u = mat.userData.u, n = R.P.n; otra.malla.visible = false; otra.ver = 0; otra.fuera = true; otra.quieta = 9;
    h.mat = mat; h.tipo = m.tipo; h.M = R.M; h.malla.material = mat; h.malla.geometry = R.M[ctx.calidad === "baja" ? "lejos" : "cerca"];
    u.uCorte.value.set(0, 0, 0, 1); u.uCalor.value = 0; u.uAlerta.value = 0; u.uVer.value = 1; u.uLejos.value = 0; u.uBrillo.value = 1; h.ver = 1; h.fuera = false;
    // hacia dónde vuela, en los ejes del cuerpo: las puntas apuntan al revés
    const inv = M4.copy(R.malla.matrixWorld).invert(), va = _f.set(im[0], .25, im[1]).normalize().transformDirection(inv).clone(), W = R.P.w.map(w => w.clone());
    h.base = Array.from({ length: HUESOS }, (_, k) => R.u.uH.value[k].clone());
    h.sueltos = LARGAS[perro ? "mastin" : "humano"].map((l, k) => {
      const b0 = l.filter(x => n[x] !== undefined && !(x === "cosa" && m.tipo === "escudo")).map(x => n[x]); if (!b0.length) return null;
      const o = V().setFromMatrixPosition(R.P.w[b0[0]]), fin = b0.length > 1 ? V().setFromMatrixPosition(R.P.w[n[l[2]]]) : V(o.x, o.y + (perro ? 0 : .2), o.z + (perro ? .3 : 0)), lado = k % 2 ? -1 : 1, solo = b0.length === 1;
      const desde = fin.sub(o).normalize(), hacia = solo ? V().copy(desde).addScaledVector(va, -.35) : V().copy(va).multiplyScalar(-.85).add(_e.set(lado * (.22 + .3 * azar(i + k)), k < 2 ? .25 * azar(i * 3 + k) : -.5, .1 * lado));
      return { b: b0, o, q: new THREE.Quaternion().setFromUnitVectors(desde, hacia.normalize()) };
    }).filter(Boolean);
    for (const L of h.sueltos) gira(L, .85, (x, M) => W[x].premultiply(M));
    h.np = 0; h.cm.set(0, 0, 0); let peso = 0;
    for (const [hu, x, y, z, r] of PUNTAS[perro ? "mastin" : "humano"]) { if (n[hu] === undefined) continue; c.set(x, y, z).applyMatrix4(W[n[hu]]); if (hu === "cosa" && m.tipo === "escudo") c.set(x, z < 0 ? .58 : -.58, 0).applyMatrix4(W[n[hu]]); const o = h.pts[h.np++], g = r + .02; o.r.copy(c); o.R = r; h.cm.addScaledVector(c, g); peso += g; }
    h.cm.divideScalar(peso); let I = .02; for (let k = 0; k < h.np; k++) { h.pts[k].r.sub(h.cm); I += h.pts[k].r.lengthSq(); } h.k = Math.max(.05, I / h.np * .55);
    h.q.copy(R.malla.quaternion); h.p.copy(h.cm).applyMatrix4(R.malla.matrixWorld);
    const f = perro ? 1.15 : m.tipo === "escudo" ? .8 : 1, v = 13.5 * f + Math.max(0, est.vx * im[0] + est.vz * im[1]) * .35; h.v.set(im[0] * v, est.maza === 2 || est.terre > 0 ? 7.5 : 4.6, im[1] * v);
    // da vueltas de espaldas, con un poco de tirabuzón
    h.w.set(im[1], 0, -im[0]).multiplyScalar(5 + 3 * azar(i)); h.w.y = (azar(i + 5) - .5) * 5; h.quieta = 0; h.suelo = piso(est, m.x, m.y, m.z); h.bajo = m.y; h.choca = 0;
    for (let k = 0; k < HUESOS; k++) u.uH.value[k].copy(h.base[k]); ilumina(u, m.x, m.y + 1, m.z); h.malla.visible = true; pone(h); R.malla.visible = false;
    const X = m.x - im[0] * .3, Y = m.y + (perro ? .6 : 1.2), Z = m.z - im[1] * .3; ctx.herida = null; P.salta = null; P.pt = V(X, Y, Z); P.luz = .12;
    D().chispas(X, Y, Z, 46, { dir: { x: im[0], y: .35, z: im[1] }, abre: 1.7, v: 11, piso: m.y, reparte: .3 }); D().chispas(X, Y, Z, 16, { v: 5, tono: 1, piso: m.y, reparte: .3 });
  }
  /* Contra un muro el cuerpo rebota poco y cae. */
  function muro(h, est) {
    for (const q of est.cajas) {
      const dx = Math.min(h.p.x - q[0], q[3] - h.p.x) + .32, dz = Math.min(h.p.z - q[2], q[5] - h.p.z) + .32; if (dx <= 0 || dz <= 0 || h.p.y < q[1] || h.p.y > q[4] - .05) continue;
      const v = Math.hypot(h.v.x, h.v.z); if (dx < dz) { const s = h.p.x < (q[0] + q[3]) / 2 ? -1 : 1; h.p.x += s * dx; if (h.v.x * s < 0) h.v.x *= -.22; } else { const s = h.p.z < (q[2] + q[5]) / 2 ? -1 : 1; h.p.z += s * dz; if (h.v.z * s < 0) h.v.z *= -.22; }
      if (v > 4 && !h.choca) { h.choca = 1; h.w.multiplyScalar(-.4); D().chispas(h.p.x, h.p.y, h.p.z, 30, { v: 6, piso: h.p.y - 1.5, reparte: .5 }); if (ctx.golpea) ctx.golpea(h.p, v); }
      return;
    }
  }

  function parte(est, i, tajo) {
    if (tajo === -5) return vuela(est, i);
    const R = ctx.rivales && ctx.rivales[i], m = est.malos[i]; if (!de || !R) return;
    const P = pares[sig]; sig = (sig + 1) % usa; P.i = i; P.t = 0; P.espera = tajo > 0 ? CRUCE : 0; P.entero = false;
    // plano en el mundo: el del tajo, visto desde los ojos
    const cam = ctx.camara, fr = cam.getWorldDirection(a).clone(), der = V(-fr.z, 0, fr.x).normalize(), arr = V().crossVectors(der, fr).normalize();
    const pl = PLANOS[ctx.tajoK || 0], est0 = tajo === -2, bala = tajo === -1 || tajo <= -3, tiro = tajo === -3 ? est.impacto : null, bum = tajo === -4 ? explosion(est, m) : null, giro = bala ? (i % 2 ? .5 : -.45) : 0;
    n.copy(der).multiplyScalar(pl[0]).addScaledVector(arr, pl[1]); if (bala || est0) n.copy(der).multiplyScalar(giro || .12).addScaledVector(arr, 1); n.normalize();
    if (tiro) fr.set(tiro.dx, tiro.dy * .5, tiro.dz).normalize(); else if (bum) fr.copy(bum);          // sale para donde iba la bala, o lejos del bidón
    const alto = tiro && m.tipo !== 'mastin' ? Math.max(.75, Math.min(1.56, tiro.y - m.y)) : m.tipo === 'mastin' ? .62 : 1.18, tope = m.tipo === 'mastin' ? .12 : .30;
    b.set(m.x, m.y + alto, m.z); let d = b.clone().sub(cam.position).addScaledVector(arr, .10).dot(n);   // cuánto se aleja el plano del centro del cuerpo
    const q = .07 + (tope - .07) * Math.abs(n.y); d = Math.max(-q, Math.min(q, bala ? tiro ? 0 : .05 : d));      // un corte de pie no puede pasar por fuera del pecho
    const punto = b.clone().addScaledVector(n, -d), inv = M4.copy(R.malla.matrixWorld).invert(), nl = n.clone().transformDirection(inv), pt = punto.clone().applyMatrix4(inv);
    const empuja = est0 ? 7 : bum ? 7.5 : tiro ? 5.2 : bala ? 3.5 : 3.2, corre = Math.hypot(est.vx, est.vz) * (est0 ? .1 : .28);
    for (const h of P.mitades) {
      const mat = h.mats[m.tipo], u = mat.userData.u; h.mat = mat; h.tipo = m.tipo; h.M = R.M; h.malla.material = mat; h.malla.geometry = R.M[ctx.calidad === 'baja' ? 'lejos' : 'cerca'];
      for (let k = 0; k < HUESOS; k++) u.uH.value[k].copy(R.u.uH.value[k]);
      u.uCorte.value.set(nl.x * h.s, nl.y * h.s, nl.z * h.s, nl.dot(pt) * h.s); u.uCalor.value = tajo > 0 ? 0 : 1; u.uAlerta.value = 0; u.uVer.value = 1; u.uLejos.value = 0; h.ver = 1; h.fuera = false; u.uBrillo.value = 1;
      // puntos que quedaron de este lado (h.s = 1: el lado de abajo del plano, porque se descarta lo de arriba)
      h.np = 0; h.cm.set(0, 0, 0); let peso = 0;
      for (const [hu, x, y, z, r] of PUNTAS[m.tipo === 'mastin' ? 'mastin' : 'humano']) {
        c.set(x, y, z).applyMatrix4(R.P.w[R.P.n[hu]]); if (hu === 'cosa' && m.tipo === 'escudo') c.set(x, z < 0 ? .58 : -.58, 0).applyMatrix4(R.P.w[R.P.n[hu]]);
        if ((c.dot(nl) - nl.dot(pt)) * h.s > .02 || h.np >= 23) continue; const o = h.pts[h.np++]; o.r.copy(c); o.R = r; const g = r + .02; h.cm.addScaledVector(c, g); peso += g;
      }
      { const o = h.pts[h.np++]; o.r.copy(pt).addScaledVector(nl, -h.s * .06); o.R = .06; h.cm.addScaledVector(o.r, .12); peso += .12; }
      h.cm.divideScalar(peso); let I = .02; for (let k = 0; k < h.np; k++) { h.pts[k].r.sub(h.cm); I += h.pts[k].r.lengthSq(); } h.k = Math.max(.05, I / h.np * .55);
      h.q.copy(R.malla.quaternion); h.p.copy(h.cm).applyMatrix4(R.malla.matrixWorld);
      h.v.copy(n).multiplyScalar(-h.s * (h.s < 0 ? 3.1 : 1.3)).addScaledVector(fr, empuja * (h.s < 0 ? 1 : .55)); h.v.x += est.vx / 10 * corre + (m.vx || 0) * .5; h.v.z += est.vz / 10 * corre + (m.vz || 0) * .5; h.v.y = Math.max(h.v.y, h.s < 0 ? 1.7 : .2); if (m.estado === 'salta') h.v.y += 1;
      // gira alrededor del canto del corte, cada mitad para su lado
      h.w.crossVectors(n, fr).multiplyScalar(h.s < 0 ? 3.6 : -2.2).addScaledVector(fr, (ctx.tajoK === 1 || ctx.tajoK === 3 ? 1 : -1) * (h.s < 0 ? 2.2 : 1.1)); h.quieta = 0; h.suelo = piso(est, m.x, m.y, m.z); h.bajo = m.y;
      ilumina(u, m.x, m.y + 1, m.z); h.malla.visible = true; pone(h);
    }
    R.malla.visible = false;
    const F = V().crossVectors(n, fr).normalize().multiplyScalar(ctx.tajoK === 1 || ctx.tajoK === 3 ? -1 : 1), y = m.y;
    ctx.herida = { x: punto.x, y: punto.y, z: punto.z };          // espada.js barre la hoja por aquí
    P.salta = () => { D().chispas(punto.x, punto.y, punto.z, 52, { dir: { x: F.x + fr.x * .4, y: F.y + .15, z: F.z + fr.z * .4 }, abre: 1.1, v: 8.5, piso: y, reparte: .3 }); D().chispas(punto.x, punto.y, punto.z, 18, { v: 4, tono: 1, piso: y, reparte: .3 }); P.luz = .12; P.salta = null; };
    P.luz = 0; P.pt = punto; if (!P.espera) P.salta();
  }
  /* Desde el bidón que lo voló hacia él, y para arriba. */
  function explosion(est, m) {
    let d = 9e9, o = null; for (const v of est.ev) if (v[0] === 'explota') { const q = Math.hypot(v[1] - m.x, v[3] - m.z); if (q < d) { d = q; o = v; } }
    return o && V(m.x - o[1], .55 * Math.max(d, .5), m.z - o[3]).normalize();
  }
  function pone(h) { h.malla.matrix.makeRotationFromQuaternion(h.q).setPosition(a.copy(h.cm).applyQuaternion(h.q).negate().add(h.p)); h.malla.matrixWorldNeedsUpdate = true; }

  /* Cuerpo rígido con inercia pareja; choca por puntos contra el piso. */
  function cae(h, dt, est) {
    const N = Math.max(1, Math.min(6, Math.ceil(dt / .006))), e = dt / N;
    for (let s = 0; s < N; s++) {
      h.v.y -= 14 * e; h.v.multiplyScalar(1 - .15 * e); h.w.multiplyScalar(1 - .5 * e); h.p.addScaledVector(h.v, e);
      const w = h.w.length(); if (w > 14) h.w.multiplyScalar(14 / w); if (w > 1e-4) { Q.setFromAxisAngle(a.copy(h.w).divideScalar(w), Math.min(w, 14) * e); h.q.premultiply(Q).normalize(); }
      if (h.suelo === null) { h.bajo = h.p.y - .5; continue; } let hondo = 0, toca = 0, bajo = 9e9;
      for (let k = 0; k < h.np; k++) {
        const o = h.pts[k]; b.copy(o.r).applyQuaternion(h.q); const y = h.p.y + b.y - o.R - h.suelo; bajo = Math.min(bajo, y + h.suelo); if (y > 0) continue; hondo = Math.max(hondo, -y); toca++;
        c.crossVectors(h.w, b).add(h.v); if (c.y < 0) {
          const rx = -b.z, rz = b.x, j = -(1 + (c.y < -1.4 ? .22 : 0)) * c.y / (1 + (rx * rx + rz * rz) / h.k); h.v.y += j; h.w.x += rx * j / h.k; h.w.z += rz * j / h.k;
          // roce: frena el punto que toca
          const f = Math.hypot(c.x, c.z); if (f > .01) { const q = Math.min(f, .55 * j + 2 * e) / f * .5, fx = -c.x * q, fz = -c.z * q; h.v.x += fx; h.v.z += fz; h.w.x += b.y * fz / h.k; h.w.y += (b.z * fx - b.x * fz) / h.k; h.w.z += -b.y * fx / h.k; }
        }
      }
      h.bajo = bajo; if (hondo) h.p.y += hondo * .6;
      if (toca > 1) { const q = Math.exp(-e * 3.2); h.w.multiplyScalar(q); }
      if (toca > 2 && h.v.lengthSq() < .03 && h.w.lengthSq() < .06) h.quieta += e; else h.quieta = 0;
    }
  }

  return {
    listo,
    reinicia() { esconde(() => true); },
    evento(ev, est) { if (ev[0] === 'tajo') ctx.tajoK = cual(est, ev[1]); else if (ev[0] === 'corta') parte(est, ev[1], ev[2]); else if (ev[0] === 'revive') esconde(P => P.i >= 0 && est.malos[P.i].vivo); },
    cuadro(est, dt) {
      if (tibio) return;
      const w = dt * (est.congela > 0 ? Math.max(.4, ritmo(est)) : ritmo(est)), o = ctx.camara.position, f = ctx.camara.getWorldDirection(ojos), fina = ctx.calidad === 'alta' ? 6.5 : 3.5;
      for (const P of pares) {
        if (P.i < 0) continue; if (P.espera > 0) { P.espera -= dt; continue; } if (P.salta) P.salta(); P.t += w;
        if (P.luz > 0 && D()) { const e = P.luz / .12; P.luz -= dt; D().brillo(P.pt.x, P.pt.y, P.pt.z, Math.min(.22 + .25 * e, .14 * Math.hypot(P.pt.x - o.x, P.pt.y - o.y, P.pt.z - o.z)), 2.0 * e, 1.0 * e, .4 * e, 1.2); }
        for (const h of P.mitades) {
          if (P.entero && h !== P.mitades[0]) continue;
          if (h.quieta < .25 && P.t < 7) {
            h.suelo = piso(est, h.p.x, h.bajo - .18, h.p.z);         // solo cuenta como piso lo que está debajo del trozo
            cae(h, w, est); if (P.entero) { muro(h, est); if (P.t < 1.2) { const H = h.mat.userData.u.uH.value, k = .85 * (1 - Math.exp(-P.t * 11)) + .1 * Math.sin(P.t * 13) * Math.exp(-P.t * 2.5); for (const L of h.sueltos) gira(L, k, (x, M) => H[x].multiplyMatrices(M, h.base[x])); } } pone(h);
          }
           h.mat.userData.u.uBrillo.value = Math.max(0, 1 - P.t * 1.3) * (P.t < .7 && Math.sin(P.t * 90) > -.3 ? 1 : .25);
          const d = Math.hypot(h.p.x - o.x, h.p.y - o.y, h.p.z - o.z); if (d < 1.25 && P.t > .05) h.fuera = true; h.mat.userData.u.uCalor.value = P.entero ? 0 : Math.exp(-P.t * 1.1) * Math.min(1, Math.max(.12, (d - .7) / 2.4));       // si llega a la cara se deshace, y no vuelve
          if (d > fina) h.malla.geometry = h.M.lejos;       // un trozo que quedó atrás no necesita la malla fina
          if (h.fuera) h.ver = Math.max(0, h.ver - dt * 7); h.mat.userData.u.uVer.value = h.ver; h.malla.visible = !!(P.t < 40 && d < 60 && h.p.y > est.y - 30 && h.ver > 0) && (h.p.x - o.x) * f.x + (h.p.y - o.y) * f.y + (h.p.z - o.z) * f.z > -1.6;   // al encadenar quedan muchos atrás
          if (h.malla.visible && h.suelo !== null && D()) D().sombra(h.p.x, h.suelo, h.p.z, .62);
        }
      }
    },
    calidad(q) { usa = PARES[q] || 5; if (sig >= usa) sig = 0; pares.forEach((P, i) => { if (i >= usa) { P.i = -1; for (const h of P.mitades) h.malla.visible = false; } }); },
    calienta(si) {
      tibio = si;
      if (!si) { for (const P of pares) if (P.i < 0) for (const h of P.mitades) h.malla.visible = false; return; }
      const d = ctx.camara.getWorldDirection(V()), o = ctx.camara.position; tipos.forEach((t, k) => { const h = pares[k % pares.length].mitades[0], u = h.mats[t].userData.u; h.malla.material = h.mats[t]; h.malla.geometry = de[t].cerca; u.uCorte.value.set(0, 1, 0, 1.1); u.uCalor.value = 1; h.malla.matrix.makeTranslation(o.x + d.x * 6, o.y - 1, o.z + d.z * 6); h.malla.matrixWorldNeedsUpdate = true; h.malla.visible = true; });
    },
    suelta() { for (const P of pares) for (const h of P.mitades) { escena.remove(h.malla); for (const k in h.mats) h.mats[k].dispose(); } },
  };
  function esconde(si) { for (const P of pares) if (si(P)) { P.i = -1; P.t = 9e9; for (const h of P.mitades) h.malla.visible = false; } }
}
