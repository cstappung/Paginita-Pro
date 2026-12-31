// Cómo se mueve cada enemigo del Balneario. Nada está grabado: cada cuadro se
// arma con pasos plantados, resortes y lo que diga su estado (zombis.js).
// Cada función recibe (S postura, e memoria propia, z enemigo, t segundos, dt, mira [x,y,z] propio).
import { P, lim, suave, mez, meseta, pisa, resorte, cuelga, qGira, qEuler } from './huesos.js';
const sen = Math.sin, cos = Math.cos, H3 = [0, 0, 0], G3 = [0, 0, 0];
const res = (e, k, meta, dur, fre, dt, ini = meta) => resorte(e.r[k] || (e.r[k] = [ini, 0]), meta, dur, fre, dt);
const D = [1, -1], N = ['D', 'I'];
const ojos = (S, e, l, mira, t, dt, tope = .5) => { // miran a quien persiguen, con saltitos
  if ((e.tOjo = (e.tOjo || 0) - dt) < 0) { e.tOjo = .3 + e.az(40 + (t * 7 | 0)) * 1.6; e.ox = (e.az(41 + (t * 5 | 0)) - .5) * .34; e.oy = (e.az(43 + (t * 5 | 0)) - .5) * .2; }
  for (const i of l) { S.lugar(i); const x = mira[0] - S.p[i * 3], y = mira[1] - S.p[i * 3 + 1], w = mira[2] - S.p[i * 3 + 2]; const k = S.m.padre[i], q = S.q; H3[0] = x; H3[1] = y; H3[2] = w; const c = [-q[k * 4], -q[k * 4 + 1], -q[k * 4 + 2], q[k * 4 + 3]]; qGira(H3, c, 0, x, y, w);
    const a = lim(Math.atan2(H3[0], Math.max(.05, H3[2])), -tope, tope), b = lim(-Math.atan2(H3[1], Math.hypot(H3[0], H3[2])), -tope * .8, tope * .8); S.gira(i, b + (e.oy || 0), a + (e.ox || 0), 0); }
};
// Un hueso que cuelga del padre con peso.
const pende = (S, e, z, i, fin, dt, peso, freno) => {
  S.lugar(i); const m = S.m.p, k = S.m.padre[i], c = cos(z.yaw), s = sen(z.yaw), l = Math.hypot(fin[0], fin[1], fin[2]); qGira(H3, S.q, k * 4, fin[0] / l, fin[1] / l, fin[2] / l); const x = S.p[i * 3], y = S.p[i * 3 + 1], w = S.p[i * 3 + 2], t = e.col[i] || (e.col[i] = {});
  const d = cuelga(t, z.x + x * c + w * s, z.y + y, z.z - x * s + w * c, H3[0] * c + H3[2] * s, H3[1], -H3[0] * s + H3[2] * c, l, dt, peso, freno), dx = d[0] * c - d[2] * s, dz = d[0] * s + d[2] * c; void m; S.s[i] = S.s[k]; S.apuntaD(i, dx, d[1], dz, fin);
};

// Cuerpo de dos piernas: cadera, piernas y lo que el estado les pida.
function piernas(S, e, z, dt, c, o) {
  const F = pisa(e, z, dt, c), L = c.largo; let y = o.y; if (!o.cuelgan) for (const f of F) if (f.s < 0) { const h = Math.hypot(f.x, f.z); y = Math.min(y, f.y + c.tobillo + Math.sqrt(Math.max(.02, L * L * .985 - Math.min(h, L * .8) ** 2)) - o.cad); }
  e.cy = res(e, 'cy', y, 260, 24, dt); S.raiz(o.x || 0, e.cy, o.z || 0, o.rx || 0, o.ry || 0, o.rz || 0, o.s || 1); return F;
}
function ponPies(S, F, idx, tob, dt, e, u = [0, .05, 1], pie = 1) {
  idx.forEach(([a, b, c], k) => { const f = F[k], vu = f.s >= 0; S.alcanza(a, b, c, f.x, f.y + tob, f.z, u); S.suelto(c, vu ? (f.s < .5 ? mez(0, .75, sen(f.s * P)) : mez(0, -.35, sen(f.s * P))) * pie : 0, f.ry || 0, 0); });
}

// ---------------------------------------------------------------- AHOGADO
export function ahogado(S, e, z, t, dt, mira) {
  const n = S.m.num, az = e.az, v = e.vel, corre = suave((v - 2.2) / 2), est = z.est, p = z.p || 0, T = t + az(2) * 30, bajo = z.sinPiernas, estilo = az(3) * 4 | 0, f = (e.fase || 0) * P * 2;
  let rx = .10 + corre * .36 + .04 * sen(T * 1.3), rz = sen(f) * mez(.13, .06, corre) + .03 * sen(T * .9), ry = sen(f + .6) * mez(.16, .22, corre), y = -.035 - corre * .05 + sen(f * 2 + .5) * mez(.012, .03, corre), x = sen(f) * mez(.045, .02, corre), zz = 0, boca = .10 + .07 * sen(T * 1.7) + corre * .22 + .12 * Math.max(0, sen(T * 5.2)) * corre, cab = [.03 * sen(T * 1.1), sen(T * .63) * .12, .06 * sen(T * .8)], cuelgan = false, tapa = 1;
  // manos: lugar propio de cada una
  const M = D.map((s, i) => {
    const al = .16 * sen(T * 1.2 + i * 1.9), r = i ? 1 : -1, b = sen(f + (i ? P : 0));
    if (estilo === 1 && i === 0) return [s * .50, .52 + b * .03, .12 + b * .22, s * .3];       // arrastra un brazo
    if (estilo === 2) return [s * (.42 + .1 * al), mez(1.52, 1.25, corre) + al * .7, .42 + .14 * b]; // brazos en alto
    if (estilo === 3) return [s * .52, .80 + .10 * b * r, .22 + .30 * b];                            // péndulo
    return [s * (.26 + .08 * al), mez(1.18, 1.05, corre) + al * .5 + corre * .18 * b, .62 + .10 * b * (1 + corre * 1.6)];
  });
  if (corre > .4 && estilo !== 2) D.forEach((s, i) => { const b = sen(f + (i ? P : 0)); M[i] = [s * .40, 1.02 + .30 * b, .34 + .36 * b]; });
  let dobla = [[.8, -.5, -.6], [-.8, -.5, -.6]];
  if (est === 'ataca') { // se arma hacia atrás, abre y cae encima con garras y mordisco
    const a = suave(p / .4), g = suave((p - .4) / .13), q = suave((p - .66) / .34); rx = mez(mez(mez(rx, -.42, a), .62, g), .12, q); zz = mez(mez(0, -.10, a), .30, g) * (1 - q); boca = mez(mez(.2, 1.0, a), .02, suave((p - .47) / .06)) + q * .15; ry = (az(9) > .5 ? 1 : -1) * mez(mez(0, .35, a), -.25, g) * (1 - q);
    D.forEach((s, i) => { const d = i ? .05 : 0, A = suave((p - d) / .36), G = suave((p - .38 - d) / .14); M[i] = [mez(s * .52, s * .10, G), mez(mez(1.1, 1.72, A), .98, G) , mez(mez(.4, .12, A), .86, G)].map((w, k) => mez(w, [s * .3, 1.1, .5][k], q)); });
  } else if (est === 'rompe') { // a combos contra las tablas, y cada tanto un cabezazo
    const w = p * P * 2, c = sen(w * .5) ** 8; rx = .16 + .10 * sen(w * 2) + c * .4; zz = .04 + c * .08; boca = .35 + c * .5; D.forEach((s, i) => { const q = sen(w * 2 + i * P); M[i] = [s * (.20 + .06 * q), 1.34 + q * .30, .54 + (q > 0 ? -.18 * q : .16 * -q)]; });
  } else if (est === 'sale') { // las manos primero; después se arranca de la tierra
    const k = suave((p - .12) / .7); y = -1.62 * (1 - k); cuelgan = p < .86; rx = mez(-.25, .5, suave(p / .5)) * (1 - suave((p - .7) / .3)) + .05; rz = sen(T * 11) * .10 * (1 - k); ry = sen(T * 7) * .2 * (1 - k); boca = .55 + .3 * sen(T * 9); D.forEach((s, i) => { const u = suave((p - i * .07) / .16), q = suave((p - .78) / .22); M[i] = [s * mez(.34, .3, q), mez(mez(-.25, .42 + .06 * sen(T * 10 + i * 2) * (1 - k), u) - (u > .9 ? .32 * suave((p - .25) / .3) : 0), 1.1, q), mez(.46, .6, q)]; });
  } else if (est === 'sube') { // se dobla sobre el alféizar y cae para adentro
    const q = sen(lim(p) * P); rx = .2 + q * 1.05; y = -.10 * q; boca = .5; cuelgan = p < .9; D.forEach((s, i) => { M[i] = [s * .34, mez(1.25, .35, suave(p * 1.3)), mez(.62, .5, p)]; });
  } else if (est === 'trepa') { // mano sobre mano por el muro
    const k = suave((p - .62) / .38), w = p * 26; rx = mez(-.10, .9 * sen(k * P), k > 0 ? 1 : 0) - .05; rz = sen(w) * .13 * (1 - k); y = sen(w * 2) * .03; cuelgan = true; boca = .3 + .3 * k; D.forEach((s, i) => { const q = sen(w + i * P); M[i] = [s * .30, mez(1.62 + q * .34, .62, k), mez(.44, .60, k)]; });
  } else if (est === 'salta') { // se agacha, vuela con la boca abierta y se estampa
    const a = meseta(p, 0, .2, .26, .34), u = suave((p - .26) / .12), q = suave((p - .86) / .14); y = -.24 * a - .20 * q * 1 + sen(lim((p - .28) / .6) * P) * .42; rx = mez(.35 * a, 1.28, u); boca = mez(.2, 1.05, u) * (1 - q * .4); cuelgan = u > .3; cab[0] = -.55 * u; D.forEach((s, i) => { M[i] = [s * mez(.5, .20, u), mez(mez(.8, .55, a), 1.30, u), mez(mez(.2, -.45, a), .98, u)]; });
  } else if (est === 'burbuja') { // patalea en el aire y golpea la película
    cuelgan = true; boca = .55 + .35 * sen(T * 7); rx = .1 + .1 * sen(T * 5); rz = .12 * sen(T * 4); cab = [.25 * sen(T * 6), .5 * sen(T * 3.1), .2 * cos(T * 5)]; D.forEach((s, i) => { const q = sen(T * 9 + i * P); M[i] = [s * (.42 + .1 * q), 1.25 + .35 * q, .45 + .2 * cos(T * 8 + i * 2)]; });
  } else if (est === 'aturde') {
    if (e.antes === 'salta') { // de guata en el suelo: se empuja con los brazos
      const q = suave((p - .5) / .5); rx = mez(1.42, .15, q) + .05 * sen(T * 9) * (1 - q); y = mez(-.44, -.05, q); boca = .35 + .3 * sen(T * 6); cuelgan = q < .4; D.forEach((s, i) => { M[i] = [s * .42, mez(.06, .9, suave((q - .4) / .6)), mez(.95 - q * .4, .5, q)]; });
    } else { rx = -.20 + .18 * sen(T * 4.1); rz = .24 * sen(T * 3.3); cab = [.2 * sen(T * 5), .4 * sen(T * 3.7), .3 * cos(T * 4.4)]; boca = .45 + .2 * sen(T * 5); D.forEach((s, i) => { M[i] = [s * .56, .85 + .2 * sen(T * 4 + i), .10 + .2 * cos(T * 3 + i * 2)]; }); }
  }
  if (est === 'mira') { rx = .02 + .015 * sen(T * .7); rz = .02 * sen(T * .5); y = 0; boca = .03; cab = [-.10, .05 * sen(T * .4), .16 * (az(7) - .5)]; D.forEach((s, i) => { M[i] = [s * .44, .66, .04]; }); } // brazos caídos: solo mira
  if (bajo) { // a la rastra
    const q = est === 'ataca' ? sen(lim(p) * P) : 0; rx = 1.18 - q * .35 + .05 * sen(f); rz = sen(f) * .16; ry = sen(f) * .2; y = -.42 + q * .10; boca = .3 + .2 * sen(T * 3) + q * .6; cuelgan = true; cab[0] = -.55; const F2 = (e.fase || 0); D.forEach((s, i) => { const u = (F2 + i * .5) % 1, g = u < .4 ? suave(u / .4) : 1 - (u - .4) / .6; M[i] = est === 'ataca' ? [s * .2, .4 + .3 * q, .9 + .25 * q] : [s * .42, .05 + (u < .4 ? sen(u / .4 * P) * .22 : 0), mez(.42, 1.02, g)]; });
  }
  // el golpe recibido lo tuerce entero, con rebote
  const gx = res(e, 'gx', 0, 120, 9, dt), gz = res(e, 'gz', 0, 120, 9, dt), gy = res(e, 'gy', 0, 90, 8, dt); rx = res(e, 'rx', rx, 170, 20, dt) + gx; rz = res(e, 'rz', rz, 150, 17, dt) + gz; ry = res(e, 'ry', ry, 140, 18, dt) + gy;
  const F = piernas(S, e, z, dt, { pies: [{ x: .17, z: .01, f: 0 }, { x: -.17, z: .01, f: .5 }], ciclo: mez(.95, 2.3, corre), aire: mez(.42, .6, corre), alto: mez(.09, .2, corre), corre, largo: .56, tobillo: .085, suelo: e.suelo }, { x, y, z: zz, rx: rx * .45, ry: ry * .5, rz: rz * .7, cad: .60, cuelgan: cuelgan || bajo, s: e.talla });
  S.gira(n.base, rx * .55, -ry * .9, rz * .5);
  S.gira(n.tapa, -res(e, 'boca', boca, 330, 15, dt) + res(e, 'tx', 0, 160, 10, dt) + cab[0] * .3, res(e, 'ty', 0, 140, 9, dt) + cab[1] * .35, cab[2] * .4 + res(e, 'tz', 0, 150, 9, dt), tapa);
  ojos(S, e, [n.ojoD, n.ojoI], mira, t, dt, .42);
  const ab = e.r.boca[0]; S.gira(n.lengua, -.12 - ab * .25 + .05 * sen(T * 3), .12 * sen(T * 2.1), 0); S.gira(n.lengua2, .1 + ab * .5 + .16 * sen(T * 4.2), .22 * sen(T * 2.7 + 1), 0);
  D.forEach((s, i) => { const a = n['brazo' + N[i]], b = n['codo' + N[i]], c = n['mano' + N[i]], m = M[i], h = [0, 1, 2].map(k => res(e, 'm' + i + k, m[k], 150, 15, dt)); if (!cuelgan && !bajo && h[1] < .3) h[1] = .3; S.alcanza(a, b, c, h[0], h[1], h[2], dobla[i]); const q = est === 'ataca' ? (p < .42 ? -.7 : .6) : corre * .3; S.gira(c, 0, 0, 0); S.gira(n['dedos' + N[i]], (est === 'rompe' ? 1.1 : .25) + q * .8 + .22 * sen(T * 2.3 + i * 2), 0, 0); });
  if (bajo) { for (const s of N) for (const q of ['muslo', 'pierna', 'pie']) S.gira(n[q + s], 0, 0, 0, .001); }
  else if (cuelgan) D.forEach((s, i) => { const w = est === 'trepa' ? sen(p * 26 + i * P) * .5 : est === 'salta' ? (i ? .5 : .1) : .15 * sen(T * 8 + i * 2); const r = rx * .45; S.suelto(n['muslo' + N[i]], est === 'sube' ? -.9 * sen(lim(p * 1.5 - i * .4) * P) : est === 'trepa' ? -.45 - w : r + w, 0, s * .06); S.gira(n['pierna' + N[i]], est === 'trepa' ? .9 + w : est === 'sube' ? 1.1 * sen(lim(p * 1.5 - i * .4) * P) : .35 + .3 * Math.abs(w), 0, 0); S.gira(n['pie' + N[i]], .4, 0, 0); });
  else ponPies(S, F, [[n.musloD, n.piernaD, n.pieD], [n.musloI, n.piernaI, n.pieI]], .085, dt, e);
  pende(S, e, z, n.algaD, [.10, -.42, .02], dt, .5, 4); pende(S, e, z, n.algaI, [-.10, -.42, .02], dt, .5, 4); pende(S, e, z, n.algaT, [0, -.42, -.10], dt, .5, 4); pende(S, e, z, n.boya, [.05, -.25, .04], dt, 1.4, 1.6);
}

// ---------------------------------------------------------------- CANGREJO
const PATAS = [0, 1, 2];
export function cangrejo(S, e, z, t, dt, mira) {
  const n = S.m.num, az = e.az, v = e.vel, T = t + az(2) * 20, est = z.est, p = z.p || 0, corre = lim(v / 4), lado = az(4) > .5 ? 1 : -1; let y = -.02 + .02 * sen(T * 3), rx = 0, rz = 0, cuelgan = false, abre = .25 + .2 * sen(T * 2.2);
  // corre de lado, como corresponde, y se endereza para atacar
  const dv = res(e, 'dv', est === 'anda' && v > 1.5 && e.lejos > 2.2 ? lado * 1.05 : 0, 60, 12, dt, 0); let G = D.map((s, i) => [s * (.36 + .03 * sen(T * 2 + i)), .33 + .05 * sen(T * 2.6 + i * 2), .34]);
  if (est === 'ataca') { const a = suave(p / .4), g = suave((p - .4) / .14), q = suave((p - .7) / .3); rx = mez(mez(0, -.45, a), .3, g) * (1 - q); y += .08 * a * (1 - g); abre = mez(1, 0, suave((p - .46) / .08)); G = D.map(s => [s * mez(mez(.3, .42, a), .10, g), mez(mez(.34, .66, a), .22, g), mez(mez(.34, .22, a), .58, g)]); }
  else if (est === 'salta') { const u = suave((p - .24) / .14), q = suave((p - .84) / .16); y = -.10 * meseta(p, 0, .15, .22, .3) + sen(lim((p - .28) / .6) * P) * .62; rx = mez(-.35, .25, suave((p - .3) / .5)) * u * (1 - q); cuelgan = u > .3 && q < .7; abre = 1; G = D.map(s => [s * .40, .50, .46]); }
  else if (est === 'sale') { y = -.55 * (1 - suave(p * 1.15)); rz = sen(T * 24) * .16 * (1 - p); G = D.map((s, i) => [s * .3, .3 + .2 * sen(T * 14 + i * 3), .3]); }
  else if (est === 'burbuja') { cuelgan = true; abre = .5 + .5 * sen(T * 11); G = D.map((s, i) => [s * (.38 + .05 * sen(T * 9 + i)), .36 + .16 * sen(T * 8 + i * 3), .36]); }
  else if (est === 'aturde') { rz = .3 * sen(T * 9); rx = .2 * cos(T * 7); } else if (est === 'rompe') { G = D.map((s, i) => [s * .16, .40 + .10 * sen(p * 25 + i * P), .44]); abre = .5 + .5 * sen(p * 25); } else if (est === 'trepa' || est === 'sube') { rx = est === 'trepa' ? -1.25 * (1 - suave((p - .7) / .3)) : .3; cuelgan = true; }
  const F = pisa(e, z, dt, { pies: PATAS.flatMap(k => D.map((s, i) => ({ x: s * (.52 + .04 * (k === 1)), z: [.20, -.08, -.34][k], f: ((k + i) % 2) * .5 + k * .04 }))), ciclo: mez(.32, .85, corre), aire: .5, alto: .08, yaw: z.yaw + dv, corre: 0 });
  rx = res(e, 'rx', rx + corre * .06, 260, 20, dt) + res(e, 'gx', 0, 160, 9, dt); rz = res(e, 'rz', rz, 220, 16, dt) + res(e, 'gz', 0, 160, 9, dt); y = res(e, 'cy', y + .012 * sen((e.fase || 0) * P * 4), 400, 26, dt); S.raiz(0, y, 0, rx, dv, rz, e.talla);
  S.gira(n.concha, .06 * sen(T * 4) + res(e, 'tx', 0, 200, 9, dt), 0, .05 * sen(T * 3.1) + res(e, 'tz', 0, 200, 9, dt));
  D.forEach((s, i) => { const k = N[i]; S.gira(n['ojo' + k], .16 * sen(T * 2.7 + i * 2) + .1, s * .12 + .2 * sen(T * 1.4 + i), .14 * sen(T * 3.3 + i)); const g = G[i], h = [0, 1, 2].map(j => res(e, 'g' + i + j, g[j], 240, 17, dt)), c = cos(dv), w = sen(dv); S.alcanza(n['brazo' + k], n['codo' + k], n['pinza' + k], h[0] * c + h[2] * w, h[1], h[2] * c - h[0] * w, [s, .7, 0]); S.suelto(n['pinza' + k], .1 * sen(T * 2 + i) - (est === 'ataca' ? .3 : 0), dv + s * .1, 0); S.gira(n['dedo' + k], -res(e, 'ab' + i, abre, 300, 14, dt) * .85, 0, 0); });
  PATAS.forEach(k => D.forEach((s, i) => { const f = F[k * 2 + i], q = N[i] + k, a = n['pata' + q], b = n['cani' + q], c = n['pie' + q]; if (cuelgan) { const m = S.m.p, w = .1 * sen(T * 22 + k * 2 + i * 3); S.alcanza(a, b, c, s * (.50 + w * .4), y + .22 + w, m[c * 3 + 2] * 1.1, [s * .4, 1, 0]); S.gira(c, 0, 0, s * .4); return; } const X = f.x, Z = f.z, L = Math.hypot(X, Z) || 1; S.alcanza(a, b, c, X - X / L * .06, f.y + .165, Z - Z / L * .06, [X / L * .5, 1, Z / L * .5], [s * .5, 1, 0]); S.apuntaD(c, X / L * .07, -.16, Z / L * .07, [s * .07, -.16, 0]); }));
}

// ---------------------------------------------------------------- ERIZO
export function erizo(S, e, z, t, dt, mira) {
  const n = S.m.num, az = e.az, v = e.vel, T = t + az(2) * 20, est = z.est, p = z.p || 0, corre = suave((v - 1.6) / 2), f = (e.fase || 0) * P * 2; let inf = .5 + .5 * sen(T * 2.1), k = 1 + inf * .025, y = -.03, rx = .05 + corre * .14, rz = sen(f) * .17, boca = .12 + .1 * sen(T * 1.6), al = .35 * sen(T * 5), temb = 0, cuelgan = false;
  if (est === 'carga') { const g = suave(p), pu = Math.abs(sen(p * p * 22)); k = 1 + g * .42 + pu * .05 * g; temb = g; y += g * .34; rx = -.12 * g; rz = sen(T * 46) * .035 * g; boca = .5 * g; al = sen(T * 34) * .7; cuelgan = p > .55; }
  else if (est === 'ataca') { const a = suave(p / .4), g = suave((p - .4) / .14), q = suave((p - .7) / .3); rx = mez(mez(rx, -.3, a), .5, g) * (1 - q); boca = mez(.7 * a + .1, 0, suave((p - .46) / .06)); k += .08 * a * (1 - g); }
  else if (est === 'burbuja') { cuelgan = true; k = 1.06 + .04 * sen(T * 6); boca = .5 + .4 * sen(T * 7); al = sen(T * 20); }
  else if (est === 'rompe') { rx = .1 + .3 * Math.max(0, sen(p * P * 4)); boca = .4; } else if (est === 'sale') { y = -1.65 * (1 - suave(p)); rz = sen(T * 12) * .12 * (1 - p); boca = .5; cuelgan = p < .85; al = sen(T * 16) * .8; } else if (est === 'aturde') { rz = .3 * sen(T * 3.6); rx = -.12; al = .6; } else if (est === 'sube' || est === 'trepa') { cuelgan = true; rx = est === 'sube' ? .7 * sen(lim(p) * P) : -.15; al = sen(T * 12) * .7; k *= .9; }
  rx = res(e, 'rx', rx, 120, 13, dt) + res(e, 'gx', 0, 90, 6, dt); rz = res(e, 'rz', rz, 110, 11, dt) + res(e, 'gz', 0, 90, 6, dt); k = res(e, 'k', k, 420, 16, dt, 1);
  const F = piernas(S, e, z, dt, { pies: [{ x: .27, z: .02, f: 0 }, { x: -.27, z: .02, f: .5 }], ciclo: mez(.8, 1.7, corre), aire: .46, alto: .12, corre, largo: .54, tobillo: .09, suelo: e.suelo }, { x: sen(f) * .06, y, rx: rx * .4, ry: sen(f) * .14, rz: rz * .5, cad: .62, cuelgan });
  S.gira(n.cuerpo, rx * .6 + .02 * sen(f * 2), 0, rz * .5, k); e.hincha = temb;
  S.gira(n.quijada, res(e, 'boca', boca, 300, 15, dt) * .55, 0, 0); ojos(S, e, [n.ojoD, n.ojoI], mira, t, dt, .4);
  const w = res(e, 'al', al, 200, 9, dt); D.forEach((s, i) => { S.gira(n['aleta' + N[i]], .15, s * (.2 + w * .4), s * (w * .8 + .1)); S.gira(n['punta' + N[i]], 0, s * w * .5, s * (w * .7)); });
  S.gira(n.cola, 0, .45 * sen(T * 5.5) + rz, 0); S.gira(n.dorsal, .12 * sen(T * 3) - temb * .3, 0, 0); S.gira(n.arpon, .02 * sen(f * 2) + e.r.gx[0] * .5, 0, .03 * sen(f));
  if (cuelgan) D.forEach((s, i) => { const q = sen(T * 13 + i * P) * .5; S.gira(n['muslo' + N[i]], -.4 + q, 0, s * .1); S.gira(n['pierna' + N[i]], .7 - q * .5, 0, 0); S.gira(n['pie' + N[i]], .3, 0, 0); }); else ponPies(S, F, [[n.musloD, n.piernaD, n.pieD], [n.musloI, n.piernaI, n.pieI]], .09, dt, e);
}

// ---------------------------------------------------------------- PULPO
const CAD = new Float64Array(18);
export function pulpo(S, e, z, t, dt, mira) {
  const n = S.m.num, az = e.az, v = e.vel, T = t + az(2) * 20, est = z.est, p = z.p || 0, corre = lim(v / 3.5); let y = .03 * sen(T * 1.7) - corre * .06, rx = corre * .3, rz = .05 * sen(T * 1.2), m = 1 + .035 * sen(T * 2.4), mx = .10 * sen(T * 1.5) - corre * .35, sif = 0, sale = 0, flota = 0;
  if (est === 'escupe') { const a = suave(p / .52), g = suave((p - .58) / .08), q = suave((p - .74) / .26); m = mez(mez(1, 1.24, a) + .015 * sen(T * 40) * a, .74, g); m = mez(m, 1, q); rx = mez(mez(0, -.34, a), .34, g) * (1 - q); y += .12 * a * (1 - g); sif = mez(mez(0, -.25, a), .55, g) * (1 - q); sale = g * (1 - q); mx = -.35 * a * (1 - g) + .4 * g * (1 - q); }
  else if (est === 'ataca') { const a = suave(p / .42), g = suave((p - .42) / .12), q = suave((p - .68) / .32); rx = mez(mez(0, -.28, a), .36, g) * (1 - q); m = 1 + .08 * a * (1 - g); }
  else if (est === 'muere') { const k = suave(p / .6); y = -.70 * k + .05 * sen(p * 14) * Math.exp(-p * 3); m = 1 + .25 * sen(lim(p / .18) * P) - .55 * k; mx = .5 * k; rx = -.35 * k; rz += .5 * k * (az(5) > .5 ? 1 : -1); }
  else if (est === 'burbuja') { flota = 1; m = 1.05 + .08 * sen(T * 6); mx = .3 * sen(T * 3); }
  else if (est === 'sale') { y = -1.5 * (1 - suave(p)); m = .8 + .2 * p; } else if (est === 'aturde') { rz = .3 * sen(T * 3.8); mx = .4 * sen(T * 3); } else if (est === 'trepa' || est === 'sube') { flota = 1; rx = est === 'sube' ? .6 * sen(lim(p) * P) : -.2; }
  rx = res(e, 'rx', rx, 130, 13, dt) + res(e, 'gx', 0, 90, 6, dt); rz = res(e, 'rz', rz, 100, 10, dt) + res(e, 'gz', 0, 90, 6, dt); y = res(e, 'cy', y, 150, 14, dt); S.raiz(0, y, 0, rx * .5, .1 * sen(T), rz * .6, e.talla);
  S.gira(n.cabeza, rx * .5, .1 * sen(T * .9), rz * .5); S.gira(n.manto, res(e, 'mx', mx, 70, 6, dt) + e.r.gx[0] * .7, .1 * sen(T * 1.3), res(e, 'mz', -rz * 1.4 + e.r.gz[0], 60, 6, dt), res(e, 'm', m, 300, 14, dt, 1)); ojos(S, e, [n.ojoD, n.ojoI], mira, t, dt, .3); S.gira(n.sifon, res(e, 'sif', sif, 260, 14, dt) - .1, .08 * sen(T * 2), 0, 1 + sale * .25);
  const F = pisa(e, z, dt, { pies: [...Array(8)].map((_, i) => { const a = (22.5 + 45 * i) * P / 180; return { x: sen(a) * .88, z: cos(a) * .88, f: [0, .5, .25, .75, .1, .6, .35, .85][i] }; }), ciclo: mez(.5, 1.15, corre), aire: .42, alto: .22 });
  for (let i = 0; i < 8; i++) {
    const a = (22.5 + 45 * i) * P / 180, d = [sen(a), cos(a)], f = F[i], h = [0, 1, 2, 3, 4].map(k => n[`t${i}${k}`]); let X = f.x, Y = f.y + .03, Z = f.z, ar = .30, on = .05;
    if ((i === 0 || i === 7) && est === 'ataca') { const A = suave(p / .42), g = suave((p - .42) / .12), q = suave((p - .68) / .32), s = d[0] > 0 ? 1 : -1; X = mez(mez(mez(X, s * .75, A), s * .06, g), f.x, q); Y = mez(mez(mez(Y, 1.75, A), .72, g), f.y, q); Z = mez(mez(mez(Z, -.1, A), 1.35, g), f.z, q); ar = .45; }
    else if (est === 'sale' && p < .8) { const q = suave((p - .5) / .3); X = d[0] * (.62 + .1 * sen(T * 6 + i)); Z = d[1] * (.62 + .1 * cos(T * 6 + i)); Y = mez(.45 + .35 * sen(T * 7 + i * 1.7), .03, q); ar = .4; } else if (flota || est === 'aturde' && i % 2) { X = d[0] * .7; Z = d[1] * .7; Y = .45 + .3 * sen(T * 5 + i * 1.9); on = .1; } else if (est === 'escupe' && (i === 1 || i === 6)) { const q = meseta(p, .05, .3, .7, .95); Y = mez(Y, .95 + .1 * sen(T * 9 + i), q); X = mez(X, d[0] * .8, q); }
    // curva del nacimiento a la punta, ondulando; los huesos la siguen
    S.lugar(h[0]); const x0 = S.p[h[0] * 3], y0 = S.p[h[0] * 3 + 1], z0 = S.p[h[0] * 3 + 2], lx = -d[1], lz = d[0]; let L = 0; for (let k = 0; k < 4; k++) L += S.largo(h[k], h[k + 1]); L += .2;
    const dist = Math.hypot(X - x0, Y - y0, Z - z0), sob = Math.max(0, L - dist) * .55 + ar * .12;
    for (let k = 0; k < 6; k++) { const u = k / 5, w = sen(u * P), o = sen(T * 3.1 + i * 1.3 - u * 4.6) * on * u * (1 + corre) + sen(T * 1.3 + i) * sob * w * .45; CAD[k * 3] = mez(x0, X, u) + d[0] * w * .10 + lx * o * -1; CAD[k * 3 + 1] = mez(y0, Y, u) + w * sob * .75 * (1 - u * .4) - (est === 'sale' ? 0 : sen(u * P * 2) * .02); CAD[k * 3 + 2] = mez(z0, Z, u) + d[1] * w * .10 + lz * o * -1; if (k && CAD[k * 3 + 1] < .03 && est !== 'sale') CAD[k * 3 + 1] = .03; }
    for (let k = 0; k < 5; k++) { const q = h[k], pr = k < 4 ? h[k + 1] : -1; if (k) S.lugar(q); else S.lugar(q); const tx = CAD[k * 3 + 3] - S.p[q * 3], ty = CAD[k * 3 + 4] - S.p[q * 3 + 1], tz = CAD[k * 3 + 5] - S.p[q * 3 + 2]; S.s[q] = S.s[S.m.padre[q]]; if (pr >= 0) { const mp = S.m.p; H3[0] = mp[pr * 3] - mp[q * 3]; H3[1] = mp[pr * 3 + 1] - mp[q * 3 + 1]; H3[2] = mp[pr * 3 + 2] - mp[q * 3 + 2]; } S.dirige(q, tx, ty, tz, H3[0], H3[1], H3[2], lx, 0, lz); }
  }
}

// ---------------------------------------------------------------- BUZO
export function buzo(S, e, z, t, dt, mira) {
  const n = S.m.num, v = e.vel, T = t + e.az(2) * 20, est = z.est, p = z.p || 0, corre = suave((v - 3.6) / 4), f = (e.fase || 0) * P * 2; let rx = .10 + corre * .25, ry = sen(f) * .14, rz = sen(f) * .10, y = -.05 + Math.abs(cos(f)) * -.03, zz = 0, cx = 0, cy = .08 * sen(T * .8), cuelgan = false;
  // el ancla: lugar de la mano y hacia dónde apunta la caña [x,y,z]
  let M = [.74, .98 + .05 * sen(f), .22 + .14 * sen(f)], A = [.12, -.42, 1], I = [-.80, 1.02, .12 - .22 * sen(f)];
  if (est === 'ataca') { const a = suave(p / .42), g = suave((p - .42) / .1), q = suave((p - .7) / .3); rx = mez(mez(rx, -.34, a), .62, g) * (1 - q * .8); ry = mez(mez(0, -.45, a), .3, g) * (1 - q); y -= .16 * g * (1 - q); M = [mez(mez(.74, .62, a), .16, g), mez(mez(.98, 2.72, a), .86, g), mez(mez(.2, -.30, a), 1.0, g)].map((w, k) => mez(w, [.74, 1, .25][k], q)); A = [0, mez(mez(-.4, 1.1, a), -.75, g), mez(mez(1, -.8, a), 1, g)]; I = [mez(-.7, -.25, a), mez(1.1, 2.3, a) - 1.3 * g, .3 + .5 * g]; cx = -.2 * a + .3 * g; }
  else if (est === 'carga') { const a = suave(p / .35); rx = mez(.1, .42, a) + .03 * sen(T * 22) * a; y -= .14 * a; ry = -.28 * a; M = [.80, mez(1, 1.25, a), mez(.2, -.35, a)]; A = [.1, .25 * a - .1, 1]; I = [-.62, 1.0, .5 * a]; cx = .25 * a; zz = -.12 * a + .1 * Math.max(0, sen(T * 9)) * a; }
  else if (est === 'embiste') { rx = .62; M = [.55, 1.35, .85]; A = [-.12, .08, 1]; I = [-.62, 1.2, .72]; cx = -.3; y -= .08; }
  else if (est === 'muere') { const k = suave(p / .4), c = suave((p - .5) / .45), b = Math.exp(-Math.max(0, p - .95) * 5) * Math.abs(sen(Math.max(0, p - .95) * 14)) * .12; y = -.46 * k - .20 * c + b; rx = .2 * k + 4.0 * c * (1 - b); zz = .55 * c; cx = -.4 * c; M = [.74, mez(.8, .45, c), mez(.3, .5, c)]; I = [-.7, mez(.9, .4, c), mez(.3, .8, c)]; cuelgan = c > .05; }
  else if (est === 'aturde') { const q = suave((p - .75) / .25), k = suave(p * 9) * (1 - q); y -= .42 * k; rx = .30 * k + .08 * sen(T * 3); rz = .16 * sen(T * 2.6) * k; cx = .3 * sen(T * 3.4) * k; cy = .5 * sen(T * 2.7) * k; M = [.72, mez(1, .62, k), .48]; A = [.1, -.9, .8]; I = [-.42, mez(1, 1.9, k), .4]; }
  else if (est === 'sale') { y = -2.3 * (1 - suave(p)); cuelgan = p < .85; rx = .3 * (1 - p); M = [.7, mez(.9, 1, p), .4]; A = [.1, 1.2 * (1 - p) - .3, 1]; I = [-.6, .5 + 1.2 * (1 - p), .5]; } else if (est === 'sube' || est === 'trepa') { cuelgan = true; rx = .5 * sen(lim(p) * P); }
  rx = res(e, 'rx', rx, 90, 13, dt) + res(e, 'gx', 0, 80, 10, dt) * .4; ry = res(e, 'ry', ry, 90, 13, dt); rz = res(e, 'rz', rz, 80, 12, dt) + res(e, 'gz', 0, 80, 10, dt) * .4;
  const F = piernas(S, e, z, dt, { pies: [{ x: .28, z: .02, f: 0 }, { x: -.28, z: .02, f: .5 }], ciclo: mez(1.25, 3.1, corre), aire: mez(.4, .55, corre), alto: mez(.14, .26, corre), corre, largo: .79, tobillo: .15, suelo: e.suelo }, { x: sen(f) * .07, y, z: zz, rx: rx * .3, ry: ry * .3, rz: rz * .5, cad: .92, cuelgan });
  S.gira(n.torso, rx * .7, ry * .8, rz * .6); const hx = res(e, 'cx', cx - rx * .5, 90, 9, dt) + res(e, 'tx', 0, 150, 8, dt), hz = res(e, 'cz', -rz * .8, 80, 8, dt) + res(e, 'tz', 0, 150, 8, dt), tieso = e.pelado ? 1 : .35;
  S.gira(n.casco, hx * .35, cy * .5, hz * .4, e.pelado && !e.sue.casco ? .001 : 1); S.gira(n.cabeza, hx * tieso, cy * tieso * 1.4 + (e.pelado ? .12 * sen(T * 9) : 0), hz * tieso); 
  const m = [0, 1, 2].map(k => res(e, 'm' + k, M[k], 190, 19, dt)), i = [0, 1, 2].map(k => res(e, 'i' + k, I[k], 120, 14, dt)), a = [0, 1, 2].map(k => res(e, 'a' + k, A[k], 150, 13, dt));
  S.alcanza(n.brazoD, n.codoD, n.manoD, m[0], m[1], m[2], [.8, -.35, -.6]); S.gira(n.manoD); S.gira(n.dedosD, .25); S.lugar(n.ancla); S.s[n.ancla] = 1; S.dirige(n.ancla, a[0], a[1], a[2], 0, 0, 1, 1, 0, 0, 1, 0, 0);
  S.alcanza(n.brazoI, n.codoI, n.manoI, i[0], i[1], i[2], [-.8, -.35, -.6]); S.gira(n.manoI); S.gira(n.dedosI, .15 + .2 * sen(T * 2));
  if (cuelgan) D.forEach((s, k) => { S.gira(n['muslo' + N[k]], -.2 + .3 * sen(T * 5 + k * P)); S.gira(n['pierna' + N[k]], .5); S.gira(n['pie' + N[k]], .1); }); else ponPies(S, F, [[n.musloD, n.piernaD, n.pieD], [n.musloI, n.piernaI, n.pieI]], .15, dt, e, [0, .05, 1], .6);
  pende(S, e, z, n.farol, [0, -.24, .05], dt, 1.2, 1.4); S.gira(n.mang1, .06 * sen(T * 2) + rx * .3, .1 * sen(T * 1.3), 0); pende(S, e, z, n.mang2, [.08, -.5, -.10], dt, .8, 3); pende(S, e, z, n.mang3, [.02, -.45, -.01], dt, .8, 3);
}

// ---------------------------------------------------------------- ALMIRANTE
export function almirante(S, e, z, t, dt, mira) {
  const n = S.m.num, v = e.vel, T = t, est = z.est, p = z.p || 0, f = (e.fase || 0) * P * 2, ab = res(e, 'abre', z.abre ? 1 : 0, 70, 9, dt, 0), corre = lim(v / 3); let y = .06 * sen(T * 1.1) + .05 * sen(f * 2), rx = .03 * sen(T * .9) + corre * .05, rz = .04 * sen(f), cuelgan = false, gr = .15 + .15 * sen(T * 1.4), brama = ab;
  let G = [[1.25, 1.75 + .12 * sen(T * 1.3), 2.0 + .1 * sen(f)], [-1.45, 1.85 + .12 * sen(T * 1.3 + 2), 1.75 - .1 * sen(f)]];
  if (z.abre) { G = [[1.9, 2.7 + .1 * sen(T * 7), 1.5], [-1.9, 2.8 + .1 * sen(T * 7 + 1), 1.4]]; rx -= .16; gr = .7 + .3 * sen(T * 8); y += .2; }
  if (est === 'ataca') { const a = suave(p / .42), g = suave((p - .42) / .1), q = suave((p - .7) / .3); rx = mez(mez(rx, -.22, a), .2, g) * (1 - q); y += (.2 * a - .4 * g) * (1 - q); gr = 1 - g; G = [[mez(mez(1.5, 1.5, a), .45, g), mez(mez(1.8, 3.9, a), .55, g), mez(mez(1.8, 1.2, a), 2.9, g)], [mez(-1.5, -1.9, a), 2.2, 1.6 + .4 * g]].map((w, i) => w.map((k, j) => mez(k, [[1.25, 1.75, 2], [-1.45, 1.85, 1.75]][i][j], q))); }
  else if (est === 'salta') { const a = meseta(p, 0, .18, .24, .32), u = lim((p - .28) / .6), q = p > .88 ? sen((p - .88) / .12 * P) : 0; y = -.62 * a + sen(u * P) * 3.0 - .6 * q; rx = -.2 * a + sen(u * P * 2) * -.22; cuelgan = u > .04 && u < .97; gr = 1; G = [[2.0, 2.6, 1.3], [-2.0, 2.6, 1.3]]; }
  else if (est === 'muere') { const k = suave((p - .5) / .7), w = (1 - k) * lim(p * 4); y = -1.15 * k + .2 * sen(p * 30) * w * .4; rx = -.25 * w + .22 * k; rz = .10 * sen(p * 38) * w + .12 * k; gr = w; brama = w; G = [[mez(1.9, 1.7, k), mez(3, .55, k), mez(1.2, 2.2, k)], [mez(-1.9, -1.8, k), mez(3, .5, k), mez(1.2, 2.0, k)]]; }
  else if (est === 'sale') { y = -4.4 * (1 - suave(p)); rz = .1 * sen(T * 14) * (1 - p); cuelgan = p < .8; G = [[1.6, 3.4 + .4 * sen(T * 6), 1.4], [-1.6, 3.4 + .4 * sen(T * 6 + 2), 1.4]]; gr = .5 + .5 * sen(T * 9); }
  y = res(e, 'cy', y, est === 'salta' ? 900 : 90, est === 'salta' ? 60 : 12, dt); rx = res(e, 'rx', rx, 90, 10, dt) + res(e, 'gx', 0, 60, 7, dt) * .25; rz = res(e, 'rz', rz, 80, 10, dt) + res(e, 'gz', 0, 60, 7, dt) * .25; S.raiz(0, y, 0, rx, .04 * sen(f), rz);
  S.gira(n.concha, .035 * sen(T * 1.1 + 1) - rx * .6 + ab * -.06, .03 * sen(T * .7), .04 * sen(f + 1)); S.gira(n.mastil, .05 * sen(T * 1.9), 0, .08 * sen(T * 1.3) + rz * -1.5); S.gira(n.gorro, .03 * sen(T * 1.6) + e.r.gx[0] * .4, 0, .03 * sen(T * 1.2 + 1)); S.gira(n.placaD, 0, ab * 1.15, ab * -.25); S.gira(n.placaI, 0, -ab * 1.15, ab * .25); S.gira(n.nucleo, 0, 0, 0, 1 + ab * .1 + (.04 + ab * .05) * sen(T * (3 + ab * 7)));
  D.forEach((s, i) => { const k = N[i]; S.gira(n['tallo' + k], .10 * sen(T * 1.3 + i * 2) + brama * -.2, .08 * sen(T * 1.7 + i), s * (.06 + .06 * sen(T * 1.1 + i) + brama * .16)); }); ojos(S, e, [n.ojoD, n.ojoI], mira, t, dt, .55);
  D.forEach((s, i) => {
    const k = N[i], g = G[i], h = [0, 1, 2].map(j => res(e, 'g' + i + j, g[j], est === 'ataca' ? 150 : 60, est === 'ataca' ? 17 : 11, dt)), c = e.r['cy'][0]; S.gira(n['mand' + k], .2 * sen(T * 5 + i) * (.4 + brama), s * (.2 + .25 * brama + .15 * sen(T * 4.1)), 0); S.alcanza(n['hombro' + k], n['codo' + k], n['pinza' + k], h[0], h[1] + c * .7, h[2], [s, .7, -.2]); S.suelto(n['pinza' + k], rx + (est === 'ataca' && i === 0 ? mez(-.9, .5, suave((p - .42) / .1)) * (1 - suave((p - .7) / .3)) : -.15 * brama), s * -.1 + .08 * sen(T * .9 + i), 0); S.gira(n['dedo' + k], -res(e, 'gr' + i, gr, 200, 12, dt) * .75);
    for (let q = 0; q < 3; q++) { const w = sen(T * 2.1 + q * 1.1 + i * 2), r = brama * (.5 + .2 * q); S.gira(n[`barba${k}${q}`], -.14 * w - .1 - r * .8 + .4 * sen(T * 9 + q) * brama * .3, s * (.10 + r * .5), s * (.14 * w + r * .7)); S.gira(n[`barbb${k}${q}`], .25 * sen(T * 2.1 + q * 1.1 + i * 2 - 1) - r * .5, 0, s * .22 * sen(T * 1.8 + q)); }
  });
  const F = pisa(e, z, dt, { pies: PATAS.flatMap(q => D.map((s, i) => ({ x: s * (2.5 + .1 * (q === 1)), z: [.95, -.23, -1.45][q], f: ((q + i) % 2) * .5 + q * .05 }))), ciclo: 1.7, aire: .42, alto: .5 }); if (e.piso) e.pisada = 1;
  PATAS.forEach(q => D.forEach((s, i) => { const u = F[q * 2 + i], k = N[i] + q, a = n['pata' + k], b = n['cani' + k], c = n['pie' + k]; let X = u.x, Y = u.y, Z = u.z; if (cuelgan) { X = s * 2.05; Y = y + .1 + .2 * sen(T * 9 + q * 2 + i); Z = [.9, -.2, -1.3][q]; } const L = Math.hypot(X, Z) || 1; S.alcanza(a, b, c, X - X / L * .20, Y + .86, Z - Z / L * .20, [X / L * .5, 1, Z / L * .5], [s * .5, 1, 0]); S.apuntaD(c, X / L * .20, -.86, Z / L * .20, [s * .20, -.86, 0]); }));
}
export const ANIMOS = { podrido: ahogado, polluelo: cangrejo, hinchado: erizo, escupidor: pulpo, avestruz: buzo, clueca: almirante };
void G3; void qEuler;
