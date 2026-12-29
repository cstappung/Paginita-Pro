/* FILO, La Fundición: cómo se mueven sus tres máquinas. Solo lee `est`: la pose
   sale del compás (`est.compas.u`) y del estado del motor, sin animaciones
   guardadas. Los modelos los hace filo3d/combate/maquinas.py. */
import * as THREE from 'three';
import { trae, material, luces, Pose, HUESOS } from '../cuerpos.js';
import { ritmo, piso } from '../destellos.js';

const lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); }, entre = (x, a, b) => lim((x - a) / (b - a), 0, 1);
const E = new THREE.Euler(0, 0, 0, 'YXZ'), M = new THREE.Matrix4();
const gira = (P, n, x, y, z) => P.g[P.n[n]].setFromEuler(E.set(x, y, z));
/* Un golpe que rebota: 1 al pegar y se apaga temblando. */
const rebote = (t, f = 9, a = 5) => t < 0 ? 0 : Math.exp(-t * a) * Math.cos(t * f);

function fogonero(c, m, w, est, reloj) {
  const P = c.P, u = est.compas ? est.compas.u : 0, va = !!m.activo, k = v => 1 - Math.exp(-w * v), abierto = va && (m.estado === 'abre' || m.estado === 'escupe') ? 1 : 0;
  c.puerta = (c.puerta || 0) + (abierto - (c.puerta || 0)) * k(abierto ? 34 : 15); c.calor = (c.calor || 0) + ((va ? m.estado === 'abre' || m.estado === 'escupe' ? 1 : .22 + .5 * entre(u, .8, 2) : .16) - (c.calor || 0)) * k(m.estado === 'abre' ? 26 : 7);
  c.anda = (c.anda || 0) + (Math.hypot(m.vx, m.vz) / 2 - (c.anda || 0)) * k(10); c.pasoF = (c.pasoF || 0) + Math.hypot(m.vx, m.vz) * w * 3.1;
  const an = lim(c.anda, 0, 1), f = c.pasoF, esc = m.estado === 'escupe' ? 1 : 0, infla = m.estado === 'abre' ? entre(u, 2, 2.35) : 0, tiembla = (va ? .3 + c.calor : .1) * .006, late = rebote(u % 1 * .594, 16, 7);
  c.echa = (c.echa || 0) + (esc - (c.echa || 0)) * k(esc ? 30 : 6);
  P.quieta(); P.d[P.n.cuerpo].set(Math.sin(reloj * 71) * tiembla + Math.sin(f) * .035 * an, Math.abs(Math.cos(f)) * .045 * an - .03 * infla - .05 * c.echa + late * .008 - .05 * c.susto, .10 * infla - .16 * c.echa + .10 * c.susto);
  gira(P, 'cuerpo', .10 * infla - .20 * c.echa + .10 * c.susto, 0, Math.sin(f) * .05 * an + Math.sin(reloj * 60) * .03 * c.susto);
  const s = c.puerta * 2.15 + (1 - c.puerta) * .05 * Math.max(0, Math.sin(reloj * 40)) * entre(u, 1.2, 2) * (va ? 1 : 0); gira(P, 'puertaD', 0, -s, 0); gira(P, 'puertaI', 0, s, 0);
  gira(P, 'ceja', lim(c.alza, -.4, .4) * .5 - .22 * infla, 0, 0); gira(P, 'tiro', -.05 * c.echa, 0, 0); P.d[P.n.tiro].y = .02 * late;
  for (const [l, q, d] of [['D', 1, 0], ['I', -1, Math.PI]]) {
    const a = Math.sin(f + d) * .42 * an, b = Math.max(0, Math.cos(f + d)) * .55 * an;
    gira(P, 'muslo' + l, a + .16 * infla + .12 * c.echa + b * .5 - .06, 0, q * .03); gira(P, 'pierna' + l, -b - .22 * infla - .1 * c.echa + .04, 0, 0); gira(P, 'pie' + l, -a + b * .5 + .06, 0, 0);
    gira(P, 'brazo' + l, .16 - a * .5 - .55 * infla + .5 * c.echa, 0, q * (.12 + .55 * c.puerta)); gira(P, 'ante' + l, .55 + .25 * infla, 0, q * -.25 * c.puerta);
  }
  P.todo(); P.vuelca(c.u); c.u.uCarga.value = c.calor; c.u.uLate.value = c.puerta * (.9 + .5 * Math.sin(reloj * 23)) + c.echa * 1.4;
}

function yunque(c, m, w, est, reloj) {
  const P = c.P, u = est.compas ? est.compas.u : 0, va = !!m.activo, k = v => 1 - Math.exp(-w * v), aire = m.estado === 'salto';
  const sube = va ? aire ? 1 : sm(entre(u, 1.2, 2.9)) : 0, cae = va && !aire ? rebote(u * .594, 15, 6) : 0, agacha = va && !aire ? entre(u, 2.35, 3.05) : 0, pega = va && u < .5 ? 1 - u * 2 : 0;
  c.masa = (c.masa || 0) + (sube - (c.masa || 0)) * k(aire && u > 3.75 || pega > .4 ? 60 : 18); c.vivoK = (c.vivoK || 0) + ((va ? 1 : .35) - (c.vivoK || 0)) * k(6);
  const s = aire ? (u - 3.1) / .9 : 0, estira = Math.sin(Math.PI * s);
  P.quieta(); P.d[P.n.cuerpo].set(0, .06 + .10 * estira - .17 * agacha - .15 * cae * pega - .06 * c.susto + (va ? 0 : -.10), 0); gira(P, 'cuerpo', aire ? .16 * Math.cos(Math.PI * s) : .03 * cae, 0, Math.sin(reloj * 47) * .02 * c.susto);
  P.d[P.n.masa].y = .16 * c.masa + .09 * agacha - (aire ? 0 : .03 * cae * pega) - (va ? .06 : .02); P.d[P.n.nucleo].y = .015 * Math.sin(reloj * 6) + .03 * cae;
  for (const [l, sx] of [['D', 1], ['I', -1]]) for (const [q, sz] of [['a', -1], ['b', 1]]) {
    const n = 'pata' + l + q, ab = .16 * agacha + .22 * pega * Math.max(0, cae) - .38 * estira; gira(P, n, -sz * ab * .55, 0, sx * ab); gira(P, 'cana' + l + q, sz * (ab * .7 + .30 * estira), 0, -sx * (ab * 1.0 + .34 * estira));
  }
  gira(P, 'ojo', -lim(c.alza, -.25, .35) * .4, 0, 0);
  P.todo(); P.vuelca(c.u); c.u.uCarga.value = .5 * c.vivoK + .02; c.u.uLate.value = va ? .25 + .25 * Math.sin(reloj * 9) + .9 * pega : -.35;
}

function laminadora(c, m, w, est, reloj) {
  const P = c.P, va = !!m.activo, k = v => 1 - Math.exp(-w * v), ap = va ? m.ap : 0, lanza = va && m.estado === 'lanza' ? 1 : 0;
  c.alto = (c.alto || 0) + ((va && m.alta ? 1 : 0) - (c.alto || 0)) * k(9); c.rueda = (c.rueda || 0) + w * (va ? 5 + 16 * ap + 26 * lanza : .8); c.tira = (c.tira || 0) + (lanza - (c.tira || 0)) * k(lanza ? 40 : 7);
  P.quieta(); const t = (.002 + .006 * ap + .012 * c.tira) * (va ? 1 : .3); P.d[P.n.marco].set(Math.sin(reloj * 77) * t, Math.abs(Math.sin(reloj * 53)) * t, .05 * c.tira + .04 * c.susto); gira(P, 'marco', -.025 * c.tira + .05 * c.susto, 0, 0);
  P.d[P.n.boca].y = .98 * c.alto; gira(P, 'rodA', -c.rueda, 0, 0); gira(P, 'rodB', c.rueda, 0, 0); P.d[P.n.rodA].y = .02 + .035 * c.tira; P.d[P.n.rodB].y = -.02 - .035 * c.tira; gira(P, 'volante', -c.rueda * .6, 0, 0); gira(P, 'ojo', lim(-c.alza, -.3, .3) * .5, 0, 0);
  P.todo(); P.vuelca(c.u); c.u.uCarga.value = va ? .28 + .72 * sm(ap * 1.25) + c.tira * .4 : .18; c.u.uLate.value = 1.3 * c.tira + .4 * ap * Math.sin(reloj * 31);
}

export const POSA = { fogonero, yunque, laminadora };
/* Lo que se dibuja encima para leerlos de lejos. El dorado, como en todo FILO,
   quiere decir «ahora»: lo lleva el Fogonero mientras tiene la caldera abierta. */
export function avisa(c, m, d, D, est, reloj) {
  if (!m.activo || !est.compas) return; const u = est.compas.u, e = lim(1.2 - d / 26, .25, 1);
  if (c.tipo === 'yunque') {                 // el núcleo: una seña quieta que mira hacia arriba
    const y = m.y + 1.42 + .06 * Math.sin(reloj * 5), R = .30 + .05 * Math.sin(reloj * 5); D.brillo(m.x, y, m.z, R * Math.max(1, d / 9), 2.6 * e, 1.3 * e, .35 * e, -1);
    if (m.estado === 'salto') D.sombra(m.x1 ?? m.x, m.y0, m.z1 ?? m.z, 1.5);
  } else if (c.tipo === 'fogonero') {
    if (m.abierto > 0 && d < 16) { const R = (.46 + .10 * Math.sin(reloj * 14) + .3 * lim(m.abierto / .7, 0, 1)) * Math.max(1, d / 7); D.brillo(m.x + m.fx * .3, m.y + 1.12, m.z + m.fz * .3, R, 2.8, 1.75, .5, -1); }
    const g = m.estado === 'abre' ? 1 : entre(u, 1, 2) * .5; if (g > 0) D.brillo(m.x + m.fx * .55, m.y + 1.12, m.z + m.fz * .55, (.35 + .55 * g) * Math.max(1, d / 14), 3.4 * g, 1.35 * g, .28 * g, .8);
  } else if (c.tipo === 'laminadora') {
    const y = m.y + .42 + .98 * (c.alto || 0), g = .25 + .75 * sm(m.ap); for (const s of [-.45, 0, .45]) D.brillo(m.x + m.fz * s + m.fx * .4, y, m.z - m.fx * s + m.fz * .4, .34 * Math.max(1, d / 16), 3 * g, 1.1 * g, .22 * g, .7);
  }
}

const G = Math.PI / 2048, LEJOS = { alta: 12, media: 6, baja: 0 }, ALTO = { fogonero: 1.05, yunque: .75, laminadora: 1.05 };
/* Los cuerpos: uno por puesto del trazado, y los restos de los que caen. Un
   fierro no se corta parejo como un vigía: se parte en dos al rojo y cae; con la
   maza sale entero, dando botes. */
export function crea(ctx, padre, zona) {
  const D = ctx.destellos, T = ctx.trazado, ilumina = luces(ctx), tipos = (zona.cuerpos || []).map(c => c[0]), L = []; let lejos = LEJOS[ctx.calidad] ?? 6, reloj = 0, tibio = false, sig = 0, M = {}, restos = [];
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), n = V(), Q = new THREE.Quaternion(), inv = new THREE.Matrix4();
  const listo = Promise.all(tipos.map(t => trae(ctx, t))).then(ms => {
    M = Object.fromEntries(tipos.map((t, i) => [t, ms[i]]));
    T.malos.forEach((m, i) => { if (m.zona !== zona.id || !M[m.tipo]) return; const mat = material(ctx, M[m.tipo]), malla = new THREE.Mesh(M[m.tipo].cerca, mat); malla.visible = false; malla.rotation.order = 'YXZ'; padre.add(malla); L[i] = { i, tipo: m.tipo, M: M[m.tipo], malla, mat, u: mat.userData.u, P: new Pose(M[m.tipo].huesos), susto: 0, alza: 0, g: 0, visto: false }; });
    restos = Array.from({ length: 4 }, () => ({ t: 9e9, p: [1, -1].map(s => { const mats = Object.fromEntries(tipos.map(t => [t, material(ctx, M[t], { doble: true })])), malla = new THREE.Mesh(M[tipos[0]].cerca, mats[tipos[0]]); malla.visible = false; malla.frustumCulled = false; malla.matrixAutoUpdate = false; padre.add(malla); return { s, mats, malla, c: V(), x: V(), v: V(), w: V(), q: new THREE.Quaternion(), R: .4, u: null }; }) }));
  });

  function parte(est, i, tajo) {
    const c = L[i], m = est.malos[i]; if (!c) return; const r = restos[sig]; sig = (sig + 1) % restos.length; r.t = 0; r.piso = piso(est, m.x, m.y + .3, m.z); r.tipo = c.tipo; r.entero = tajo === -5;
    const f = ctx.camara.getWorldDirection(a).clone(), alto = ALTO[c.tipo], W = c.malla.matrixWorld, sale = r.entero && est.impacto ? V(est.impacto[0], 0, est.impacto[1]) : V(f.x, 0, f.z).normalize();
    n.set(.35 * f.z, 1, -.35 * f.x); if (tajo > 0) n.set(-f.z * (tajo % 2 ? .75 : -.75), .8, f.x * (tajo % 2 ? .75 : -.75)); n.normalize(); inv.copy(W).invert(); const nl = n.clone().transformDirection(inv), w = nl.y * alto;
    for (const h of r.p) {
      h.fuera = r.entero && h.s < 0; h.malla.visible = !h.fuera; if (h.fuera) continue; const mat = h.mats[c.tipo]; h.u = mat.userData.u; h.malla.material = mat; h.malla.geometry = c.M[ctx.calidad === 'baja' ? 'lejos' : 'cerca'];
      for (let k = 0; k < HUESOS; k++) h.u.uH.value[k].copy(c.u.uH.value[k]); if (r.entero) h.u.uCorte.value.set(0, 0, 0, 1); else h.u.uCorte.value.set(nl.x * h.s, nl.y * h.s, nl.z * h.s, w * h.s); h.u.uCalor.value = r.entero ? 0 : 1; h.u.uCarga.value = 1; h.u.uLate.value = 1; h.u.uBrillo.value = 1; h.u.uVer.value = 1; h.u.uLejos.value = 0; ilumina(h.u, m.x, m.y + 1, m.z);
      h.c.set(0, r.entero ? alto * .8 : h.s > 0 ? alto * .5 : alto * 1.35, 0); h.R = r.entero ? .62 : h.s > 0 ? alto * .5 : .42; h.x.copy(h.c).applyMatrix4(W); h.q.setFromRotationMatrix(W);
      const k = r.entero ? 9.5 : h.s > 0 ? 1.4 : 4.6; h.v.set(sale.x * k, r.entero ? 4.4 : h.s > 0 ? .6 : 4.2, sale.z * k).addScaledVector(n, h.s > 0 ? 0 : 1.2); h.w.set(sale.z, 0, -sale.x).multiplyScalar(r.entero ? 6 : h.s > 0 ? .7 : 4.5); h.w.y = (i % 2 ? 1 : -1) * (h.s > 0 ? .3 : 2);
    }
    c.malla.visible = false; const Y = m.y + alto; ctx.herida = tajo > 0 ? { x: m.x, y: Y, z: m.z } : null;
    D.chispas(m.x, Y, m.z, 60, { dir: { x: sale.x * .5, y: .7, z: sale.z * .5 }, abre: 1.8, v: 9, piso: m.y, reparte: .5 }); D.chispas(m.x, Y, m.z, 24, { v: 5, tono: 2, piso: m.y, reparte: .5 }); r.x = m.x; r.y = Y; r.z = m.z; ctx.mundo.destello(m.x, Y + .3, m.z, [1, .5, .14], 9);
  }
  function caen(w, est) {
    const o = ctx.camara.position;
    for (const r of restos) {
      if (r.t > 12) { if (r.t < 9e8) { for (const h of r.p) h.malla.visible = false; r.t = 9e9; } continue; } r.t += w; if (r.t < .14) { const e = 1 - r.t / .14; D.brillo(r.x, r.y, r.z, .5 + .9 * (1 - e), 6 * e, 2.4 * e, .6 * e, 1.4); }
      for (const h of r.p) {
        if (h.fuera) continue; h.v.y -= 15 * w; h.x.addScaledVector(h.v, w); const l = h.w.length(); if (l > .01) { Q.setFromAxisAngle(a.copy(h.w).divideScalar(l), l * w); h.q.premultiply(Q).normalize(); }
        const s = piso(est, h.x.x, h.x.y + .2, h.x.z), b = (s ?? -1e9) + h.R; if (h.x.y < b) { h.x.y = b; if (h.v.y < -2.5) { h.v.y *= -.24; D.chispas(h.x.x, s + .1, h.x.z, 12, { v: 5, piso: s, reparte: .5 }); } else h.v.y = 0; const k = Math.exp(-w * 7); h.v.x *= k; h.v.z *= k; h.w.multiplyScalar(Math.exp(-w * 6)); }
        const cal = r.entero ? 0 : Math.exp(-r.t * .7); h.u.uCalor.value = cal; h.u.uLate.value = .9 - 1.4 * Math.min(1, r.t); h.u.uCarga.value = Math.max(.02, 1 - r.t * .5); h.u.uBrillo.value = Math.max(0, 1 - r.t); const d = h.x.distanceTo(o); if (d < 1.4 && r.t > .05) h.u.uVer.value = Math.max(0, h.u.uVer.value - w * 8); if (h.x.y < est.y - 30) { h.malla.visible = false; continue; }
        h.malla.matrix.makeRotationFromQuaternion(h.q).setPosition(a.copy(h.c).applyQuaternion(h.q).negate().add(h.x)); h.malla.matrixWorldNeedsUpdate = true; h.malla.visible = h.u.uVer.value > 0; if (s !== null && d < 40) D.sombra(h.x.x, s, h.x.z, .8);
      }
    }
  }
  return {
    listo, L,
    cuadro(est, dt) {
      if (tibio) return; const w = dt * ritmo(est), o = ctx.camara.position; reloj += w;
      for (const c of L) {
        if (!c) continue; const m = est.malos[c.i], d = Math.hypot(m.x - o.x, m.y - o.y, m.z - o.z); if (!(c.malla.visible = !!(m.vivo && d < 95))) { c.visto = false; continue; }
        const k = v => 1 - Math.exp(-w * v); if (!c.visto) { c.visto = true; c.g = m.giro * G; c.susto = 0; for (const q of ['puerta', 'calor', 'anda', 'echa', 'masa', 'alto', 'tira']) c[q] = 0; }
        const des = m.giro * G - c.g; c.g += Math.atan2(Math.sin(des), Math.cos(des)) * k(24); c.susto *= Math.exp(-w * 8); c.alza += (lim(Math.atan2(est.y + 1 - m.y - 1.2, Math.max(.5, Math.hypot(est.x - m.x, est.z - m.z))), -.9, .9) - c.alza) * k(12);
        c.malla.position.set(m.x, m.y, m.z); c.malla.rotation.y = c.g; c.malla.geometry = lejos && d < lejos ? c.M.cerca : c.M.lejos; c.u.uAlerta.value = 0; c.u.uBrillo.value = 1; c.u.uLejos.value = .5 * sm((d - 6) / 14); ilumina(c.u, m.x, m.y + 1.2, m.z, 1, 1);
        POSA[c.tipo](c, m, w, est, reloj); if (d < 50 && m.estado !== 'salto') D.sombra(m.x, m.y0 ?? m.y, m.z, c.tipo === 'fogonero' ? 1 : 1.5); avisa(c, m, d, D, est, reloj);
      }
      caen(w, est);
    },
    evento(ev, est) {
      const c = L[ev[1]]; if (ev[0] === 'revive') { for (const q of L) if (q) q.visto = false; return; } if (!c) return; const m = est.malos[ev[1]];
      if (ev[0] === 'llega') c.visto = false;
      else if (ev[0] === 'corta') parte(est, ev[1], ev[2]);
      else if (ev[0] === 'tapa') { c.susto = 1; const x = est.x - m.x, z = est.z - m.z, l = Math.hypot(x, z) || 1; D.chispas(m.x + x / l * .7, m.y + ALTO[c.tipo], m.z + z / l * .7, 34, { dir: { x: x / l, y: .5, z: z / l }, abre: 1.5, v: 8, piso: m.y, reparte: .2 }); D.brillo(m.x + x / l * .7, m.y + ALTO[c.tipo], m.z + z / l * .7, .3, 6, 4, 2, 1.6); }
    },
    reinicia() { for (const c of L) if (c) c.visto = false; for (const r of restos) { r.t = 9e9; for (const h of r.p) h.malla.visible = false; } },
    calidad(q) { lejos = LEJOS[q] ?? 6; },
    calienta(si) {
      tibio = si; const o = ctx.camara.position, d = ctx.camara.getWorldDirection(V()), v = new Set(); for (const c of L) if (c) { c.malla.visible = si && !v.has(c.tipo); if (!c.malla.visible) continue; v.add(c.tipo); c.malla.position.copy(o).addScaledVector(d, 6 + v.size); c.P.quieta(); c.P.todo(); c.P.vuelca(c.u); }
      restos.forEach((r, i) => r.p.forEach((h, j) => { h.malla.visible = si && i === 0; if (h.malla.visible) { const t = tipos[j]; h.malla.material = h.mats[t]; h.malla.geometry = M[t].cerca; h.mats[t].userData.u.uCorte.value.set(0, 1, 0, 1); h.malla.matrix.makeTranslation(o.x + d.x * 8, o.y - 1, o.z + d.z * 8); h.malla.matrixWorldNeedsUpdate = true; } }));
    },
    suelta() { for (const c of L) if (c) c.mat.dispose(); for (const r of restos) for (const h of r.p) for (const k in h.mats) h.mats[k].dispose(); },
  };
}
