// Lo que pasa entre apretar el gatillo y que un huevo se quiebre: rayos,
// perdigones, proyectiles, la onda de la Alborada, el sartén y lo que se
// lanza. Todo corre en el marco de quien dispara; el director solo recibe
// «le di tanto a tal zombi».
import * as THREE from 'three';
import { LANZABLES, datos } from 'yemas2/arsenal';
import { ID, VELETA, PIEZAS, BOTELLAS, CAMPANAS } from './mapa.js';
import { cabezaAve } from './zombis.js';

/** Tamaño de cada clase: k estatura, a ancho. Lo usa también huevos.js. */
// El balneario tiene otros cuerpos (bichos/): radio y alto del cuerpo, y dónde empieza la cabeza.
export const FORMA_MAR = {
  podrido: { k: 1.13, a: .92, y: 1.16 }, hinchado: { k: 1.16, a: 1.6, y: 1.12 }, avestruz: { k: 1.75, a: 1.02, y: 1.72 },
  polluelo: { k: .56, a: 1.5, y: .36 }, clueca: { k: 3.1, a: 1.5, y: 2.3 }, escupidor: { k: 1.12, a: 1, y: 1.2 },
};
export const FORMA = {
  podrido: { k: 1.13, a: 1 }, hinchado: { k: 1.16, a: 1.42 }, avestruz: { k: 1.5, a: 1.12, y: 1.8 },
  polluelo: { k: .6, a: 1.1 }, clueca: { k: 2.6, a: 1.25 }, escupidor: { k: 1.12, a: .86 },
};
const suave = (t) => t * t * (3 - 2 * t);
const V = () => new THREE.Vector3();
const o = V(), d = V(), eje = V(), lado = V(), alto = V(), fin = V(), boca = V(), tmp = V(), n = V();
const choque = { caja: null, t: 0, nx: 0, ny: 0, nz: 0 };

/** Centro de la cáscara y sus radios. */
export function forma(z, sal = {}) {
  const T = ID === 'balneario' ? FORMA_MAR : FORMA, f = T[z.tipo] || T.podrido, k = f.k;
  let y = z.y + (z.sinPiernas ? .72 * k : f.y || 1.13 * k);
  if (z.est === 'sale') y -= (1 - suave(Math.min(1, z.p || 0))) * 1.75 * k;
  sal.y = y; sal.r = .4 * k * f.a; sal.h = .57 * k; sal.k = k; return sal;
}
const F = {}, yoDe = (pa) => tmp2.set(pa.yo.p.x, pa.yo.p.y, pa.yo.p.z), tmp2 = new THREE.Vector3();
/** Distancia a la que el rayo toca al zombi, o Infinity; deja en F.cab si fue cabeza. */
export function toca(z, o, d, max) {
  forma(z, F);
  const dx = z.x - o.x, dz = z.z - o.z, dy = F.y - o.y, a = dx * d.x + dy * d.y + dz * d.z, R = F.h * 1.9;
  if (z.tipo !== 'avestruz' && (a < -R || a > max + R || dx * dx + dy * dy + dz * dz - a * a > R * R)) return Infinity;
  const ir = 1 / F.r, ih = 1 / F.h;
  const ox = -dx * ir, oy = -dy * ih, oz = -dz * ir, vx = d.x * ir, vy = d.y * ih, vz = d.z * ir;
  const A = vx * vx + vy * vy + vz * vz, B = ox * vx + oy * vy + oz * vz, C = ox * ox + oy * oy + oz * oz - 1, D = B * B - A * C;
  let t = Infinity; F.cab = false;
  if (D >= 0) { const s = (-B - Math.sqrt(D)) / A; if (s > 0 && s < max) { t = s; F.cab = (oy + vy * s) > .3; } }
  if (z.tipo === 'avestruz' && ID !== 'balneario') { // la cabeza va lejos del cuerpo
    const [h, w] = cabezaAve(z.est, z.p || 0), x = z.x + Math.sin(z.yaw) * w - o.x, y = z.y + h - o.y, q = z.z + Math.cos(z.yaw) * w - o.z, m = x * d.x + y * d.y + q * d.z, e = x * x + y * y + q * q - m * m;
    if (m > 0 && e < .1) { const s = m - Math.sqrt(.1 - e); if (s < Math.min(t, max)) { t = s; F.cab = true; } else F.cab = false; } else F.cab = false;
  }
  if (!z.sinPiernas) { // las piernas, como un poste corto
    const r = .22 * F.k, a2 = d.x * d.x + d.z * d.z, b2 = -(dx * d.x + dz * d.z), c2 = dx * dx + dz * dz - r * r, d2 = b2 * b2 - a2 * c2;
    if (d2 >= 0 && a2 > 1e-6) { const s = (-b2 - Math.sqrt(d2)) / a2, y = o.y + d.y * s; if (s > 0 && s < Math.min(t, max) && y > z.y - .05 && y < F.y) { t = s; F.cab = false; } }
  }
  return t;
}

function mirada(pa) { pa.camara.getWorldPosition(o); pa.camara.getWorldDirection(eje); lado.setFromMatrixColumn(pa.camara.matrixWorld, 0); alto.setFromMatrixColumn(pa.camara.matrixWorld, 1); }
/** La boca del arma en el mundo: la escena del arma cuelga de la cámara. */
export function bocaMundo(pa, sal) { sal.set(.18, -.16, -.7); try { pa.vista.boca(sal); } catch { /* arma sin boca */ } return sal.applyMatrix4(pa.camara.matrixWorld); }

/** Un rayo por el mundo: da a zombis (hasta `pasa`) y termina en la pared. */
function rayo(pa, yo, dat, primero) {
  const max = dat.alcance || 80, pared = pa.solidos.rayo(o, d, max, choque), cj = choque.caja, hay = pared < max - 1e-4;
  const nx = choque.nx, ny = choque.ny, nz = choque.nz;
  const dados = []; for (const z of pa.zombis()) { if (z.est === 'muere') continue; const t = toca(z, o, d, pared); if (t < pared) dados.push([t, z, F.cab]); }
  dados.sort((a, b) => a[0] - b[0]);
  const pasa = dat.atraviesa || 1; let hasta = pared;
  if (dat.radio) { // bala que explota: no atraviesa
    hasta = dados.length ? dados[0][0] : pared;
    if (dados.length) pa.pega(dados[0][1], dat.danio * (dados[0][2] ? dat.cabeza : 1), dados[0][2] ? 'c' : 'n', fin.copy(o).addScaledVector(d, hasta), d);
    if (hay || dados.length) explota(pa, yo, tmp.copy(o).addScaledVector(d, hasta - .05), dat.radio, dat.danio * .5, dat.pap ? 0xb06bff : 0xffa030, .35);
  } else {
    for (let i = 0; i < dados.length && i < pasa; i++) {
      const [t, z, cab] = dados[i]; fin.copy(o).addScaledVector(d, t);
      pa.pega(z, dat.danio * (cab ? dat.cabeza : 1) * Math.pow(.8, i), cab ? 'c' : 'n', fin, d);
      if (i === pasa - 1) hasta = t;
    }
  }
  const q = pa.marea ? pa.marea.tira(o, d, hasta, dat.danio) : Infinity; if (q < hasta) hasta = q;
  fin.copy(o).addScaledVector(d, hasta);
  if (hasta === pared && hay) { n.set(nx, ny, nz); pa.fx.impacto(fin, n, cj?.mat || '', d); }
  if (primero || Math.random() < .5) pa.fx.trazo(boca, fin, dat.pap ? 0xc58bff : 0xffd9a0);
  // la bocina de la recepción se baja de un tiro
  const b = PIEZAS?.bocina, c = b && pa.E && pa.E.pz.bocina === 0;
  if (BOTELLAS.length && pa.E) secretos(pa, hasta);
  if (c) { tmp.set(b.x - o.x, b.y - o.y, b.z - o.z); const a = tmp.dot(d); if (a > 0 && a < hasta + .8 && tmp.lengthSq() - a * a < .16) pa.pide('bocina'); }
}

// Las botellas con mensaje y las campanas del balneario también oyen los balazos.
function secretos(pa, hasta) {
  const da = (x, y, z, r) => { tmp.set(x - o.x, y - o.y, z - o.z); const a = tmp.dot(d); return a > 0 && a < hasta + .3 && tmp.lengthSq() - a * a < r * r; };
  BOTELLAS.forEach((b, i) => { if (!pa.E.mi.b[i] && da(b.x, b.y + .14, b.z, .17)) pa.pide('botella:' + i, 0, () => { pa.fx.quiebra(new THREE.Vector3(b.x, b.y + .15, b.z)); pa.suenaEn('grieta', new THREE.Vector3(b.x, b.y, b.z), 3); }); });
  CAMPANAS.forEach((c, i) => { if ((pa.tiempo - (c.t || -9)) > .4 && da(c.x + (c.x > 0 ? -.42 : .42), 1.95, c.z, .22)) { c.t = pa.tiempo; pa.pide('campana:' + i); } });
}

/** Un disparo completo del arma `dat` (o del sartén). */
export function dispara(pa, yo, dat) {
  mirada(pa);
  if (dat.clase === 'cuerpo') return golpe(pa, dat);
  bocaMundo(pa, boca);
  const pap = !!dat.pap; pa.fx.fogonazo(boca, eje, dat, pap, pa.haz ?? 1); pa.alSonarTiro(dat);
  if (dat.modo === 'onda' || dat.clase === 'onda' || dat.proyectil === 'onda') return onda(pa, yo, dat);
  const abre = yo.abre();
  if (dat.proyectil) {
    d.copy(eje); desvia(abre);
    // sale de la boca pero viaja hacia donde se apunta
    const lejos = pa.solidos.rayo(o, d, 90, choque); fin.copy(o).addScaledVector(d, Math.max(4, lejos));
    const p = o.clone().lerp(boca, .8), v = fin.clone().sub(p).normalize().multiplyScalar(dat.velocidad);
    pa.proyectiles.nuevo({ que: dat.proyectil, p, v, dat, yo, vida: 4, pap });
    return;
  }
  const k = dat.perdigones || 1;
  for (let i = 0; i < k; i++) { d.copy(eje); desvia(abre); rayo(pa, yo, dat, i < 3); }
}
function desvia(a) { if (a <= 0) return; const r = a * Math.sqrt(Math.random()), t = Math.random() * 6.283; d.addScaledVector(lado, Math.cos(t) * r).addScaledVector(alto, Math.sin(t) * r).normalize(); }

function golpe(pa, dat) {
  let mejor = null, m = Infinity;
  for (const z of pa.zombis()) {
    if (z.est === 'muere') continue; forma(z, F);
    tmp.set(z.x - o.x, F.y - o.y, z.z - o.z); const l = tmp.length() - F.r; if (l > dat.alcance) continue;
    tmp.normalize(); const c = tmp.dot(eje); if (c < .72 && l > .3) continue;
    if (!pa.solidos.ve(o.x, o.y, o.z, z.x, F.y, z.z)) continue;
    if (l - c < m) { m = l - c; mejor = z; }
  }
  if (mejor) { forma(mejor, F); fin.set(mejor.x, F.y + F.h * .3, mejor.z).addScaledVector(eje, -F.r); pa.pega(mejor, dat.danio, 'm', fin, eje); pa.suena('sartenazo'); return; }
  if (pa.marea?.mazazo(o, eje, dat.alcance, dat.danio)) { pa.suena('sartenazo'); return; }
  const t = pa.solidos.rayo(o, eje, dat.alcance, choque);
  if (t < dat.alcance - 1e-4) { fin.copy(o).addScaledVector(eje, t); n.set(choque.nx, choque.ny, choque.nz); pa.fx.impacto(fin, n, choque.caja?.mat || '', eje, true); pa.suena('sartenpared'); }
}

/** La Alborada: un cono de sonido que barre todo lo que tiene delante. */
function onda(pa, yo, dat) {
  pa.fx.onda(boca, eje, dat.alcance);
  for (const z of pa.zombis()) {
    if (z.est === 'muere') continue; forma(z, F); tmp.set(z.x - o.x, F.y - o.y, z.z - o.z); const l = tmp.length();
    if (l > dat.alcance + F.r) continue; tmp.multiplyScalar(1 / l); if (tmp.dot(eje) < Math.cos(dat.cono || .5) && l > 1.6) continue;
    if (!pa.solidos.ve(o.x, o.y, o.z, z.x, F.y, z.z)) continue;
    fin.set(z.x, F.y, z.z); const dm = z.tipo === 'clueca' ? 4000 : Number.isFinite(dat.danio) ? dat.danio : 9e8;
    pa.pega(z, dm, 'o', fin, tmp);
  }
  if (pa.E?.paso === 8 && VELETA) { tmp.set(VELETA.x - o.x, VELETA.y - o.y, VELETA.z - o.z); const l = tmp.length(); if (l < 45 && tmp.dot(eje) / l > .985) pa.pide('veleta'); }
}

/** Explosión: pierde fuerza con la distancia y también le duele a quien la hizo. */
export function explota(pa, yo, p, radio, danio, color = 0xffa030, propio = 1) {
  pa.fx.explosion(p, radio, color); pa.suenaEn('explosion', p, radio);
  for (const z of pa.zombis()) {
    if (z.est === 'muere') continue; forma(z, F); const dx = z.x - p.x, dy = F.y - p.y, dz = z.z - p.z, l = Math.max(0, Math.hypot(dx, dy, dz) - F.r);
    if (l > radio) continue; if (l > 1.2 && !pa.solidos.ve(p.x, p.y + .1, p.z, z.x, F.y, z.z)) continue;
    n.set(dx, dy + .5, dz).normalize(); const q = new THREE.Vector3(z.x - n.x * F.r, F.y, z.z - n.z * F.r);
    pa.pega(z, danio * (1 - .65 * l / radio), 'e', q, n);
  }
  pa.marea?.estalla(p, radio, danio);
  const l = Math.hypot(yo.p.x - p.x, yo.p.y + .9 - p.y, yo.p.z - p.z);
  if (propio && l < radio * .7) yo.hiere(Math.min(75, 75 * propio * (1 - l / radio)), p.x, p.z);
  pa.sacude(Math.max(0, 1 - l / (radio * 3)) * .9);
}

/** Los enemigos a menos de `radio` de p que se ven desde ahí, del más cercano al más lejano. */
function cerca(pa, p, radio, sin = null) {
  const l = []; for (const z of pa.zombis()) { if (z.est === 'muere' || sin?.has(z.id)) continue; forma(z, F); const h = Math.max(0, Math.hypot(z.x - p.x, F.y - p.y, z.z - p.z) - F.r); if (h <= radio && (h < .8 || pa.solidos.ve(p.x, p.y + .1, p.z, z.x, F.y, z.z))) l.push([h, z, F.y]); }
  return l.sort((a, b) => a[0] - b[0]);
}
/** La burbuja llegó: encierra a los que tenga cerca. */
function encierra(pa, b) {
  pa.fx.pompaRompe(b.p, b.dat.radio || 2, !!b.pap); pa.suenaEn('pompa', b.p, 1); if (b.mudo) return;
  for (const [, z, y] of cerca(pa, b.p, b.dat.radio).slice(0, b.dat.encierra)) pa.pega(z, b.dat.danio, 'b', new THREE.Vector3(z.x, y, z.z), n.set(z.x - b.p.x, 0, z.z - b.p.z).normalize());
}
// El Almirante aguanta el rayo; los demás no.
const deRayo = (z, dat) => (z.tipo === 'clueca' ? 5200 : z.tipo === 'avestruz' ? Math.max(6000, (z.hp || 0) * .55) : Number.isFinite(dat.danio) ? dat.danio : 9e8);
/** El rayo salta de uno en uno, siempre al más cercano que no haya tocado. */
function cadena(pa, b, tope, radio) {
  const ya = new Set(), p = b.p.clone(), q = new THREE.Vector3(), color = b.pap ? 0xc58bff : 0x7cc4ff; let l;
  if (!b.mudo) pa.marea?.centella(p, b.fijo ? 1 : 1.6, color);
  for (let i = 0; i < tope && (l = cerca(pa, p, i ? b.dat.salto || 6 : radio, ya)[0]); i++) {
    const [, z, y] = l; ya.add(z.id); q.set(z.x, y, z.z); pa.fx.rayo(p, q, color, i < 4); if (!b.mudo) pa.pega(z, deRayo(z, b.dat), 'r', q.clone(), n.subVectors(q, p).normalize()); p.copy(q);
  }
  return ya.size;
}

/** Suelta lo que el jugador lleva en la mano. */
export function lanza(pa, yo, tipo) {
  mirada(pa); const L = LANZABLES[tipo], p = o.clone().addScaledVector(eje, .4).addScaledVector(lado, -.12);
  const fuerza = tipo === 'duro' ? 14 : 9.5, v = eje.clone().multiplyScalar(fuerza); v.y += 2.6; v.x += yo.v.x * .5; v.z += yo.v.z * .5;
  pa.proyectiles.nuevo({ que: tipo, p, v, dat: L, yo, vida: L.mecha, rebota: true });
}

/** Lo que vuela: cohetes, plasma, huevos duros y gallinas de cuerda. */
export class Proyectiles {
  constructor(pa) { this.pa = pa; this.l = []; }
  nuevo(b) {
    b.g = this.pa.fx.proyectil(b.que, b.pap); b.g.position.copy(b.p); b.t = 0; this.l.push(b); this.pa.alLanzar?.(b);
  }
  /** Copia de lo que lanzó otro jugador: se ve igual pero no hace daño. */
  ajeno(que, p, v, vida, pap) { const b = { que, p, v, dat: LANZABLES[que] || (que === 'arpon' ? datos('centella', pap) : { radio: 3, danio: 0 }), vida, pap, mudo: true, rebota: !!LANZABLES[que] }; b.g = this.pa.fx.proyectil(que, pap); b.g.position.copy(p); b.t = 0; this.l.push(b); }
  paso(dt) {
    const pa = this.pa;
    for (let i = this.l.length - 1; i >= 0; i--) {
      const b = this.l[i]; b.t += dt; let muere = b.t >= b.vida;
      if (b.fijo) { // el arpón clavado: descarga a quien se acerque
        if ((b.cae -= dt) <= 0) { b.cae = .5; if (cadena(pa, b, 3, b.dat.radio)) pa.suenaEn('rayo', b.p, .7); }
        pa.fx.clavado(b, dt);
      } else if (b.rebota) {
        b.v.y -= 15 * dt; let q = dt;
        for (let k = 0; k < 3 && q > 0; k++) {
          const l = b.v.length(); if (l < .02) break; d.copy(b.v).multiplyScalar(1 / l);
          const t = pa.solidos.rayo(b.p, d, l * q + .07, choque);
          if (t >= l * q + .069) { b.p.addScaledVector(b.v, q); break; }
          const u = Math.max(0, t - .07) / l; b.p.addScaledVector(b.v, u); q -= u;
          n.set(choque.nx, choque.ny, choque.nz); const vn = b.v.dot(n); b.v.addScaledVector(n, -vn * (b.que === 'gallina' ? 1.2 : 1.45)); b.v.multiplyScalar(b.que === 'gallina' ? .5 : .72);
          if (-vn > 1.5) pa.suenaEn(b.que === 'gallina' ? 'cloc' : 'toc', b.p, 1);
        }
        if (b.que === 'gallina') {
          if (!b.quieta && b.t > .5 && b.v.length() < .6) { b.quieta = true; if (!b.mudo) pa.pide(`senuelo:${b.p.x.toFixed(1)},${b.p.y.toFixed(1)},${b.p.z.toFixed(1)}:${Math.max(1, b.vida - b.t).toFixed(1)}`); }
          b.g.rotation.set(0, b.g.rotation.y + dt * 3, Math.sin(b.t * 22) * .16); b.g.position.copy(b.p); b.g.position.y += b.quieta ? Math.abs(Math.sin(b.t * 11)) * .07 : 0;
          if (b.t - (b.son || 0) > .55) { b.son = b.t; pa.suenaEn('cacareo', b.p, 1); }
        } else { b.g.position.copy(b.p); b.g.rotation.x += b.v.length() * dt * 2; b.g.rotation.z += dt * 4; pa.fx.chispa(b.p, .5); }
      } else {
        const l = b.v.length(), paso = l * dt; d.copy(b.v).multiplyScalar(1 / l);
        let t = pa.solidos.rayo(b.p, d, paso, choque), dio = t < paso - 1e-5;
        if (!b.mudo) for (const z of pa.zombis()) { if (z.est === 'muere') continue; const u = toca(z, b.p, d, t); if (u < t) { t = u; dio = true; b.toco = 1; } else if (b.que === 'burbuja' && Math.hypot(z.x - b.p.x, F.y - b.p.y, z.z - b.p.z) < F.r + .42) { t = Math.min(t, .04); dio = true; } }
        if (pa.marea) { const u = pa.marea.roza(b.p, d, t, b.que === 'arpon'); if (u < t) { t = u; dio = true; b.toco = 1; } }
        if (b.que === 'burbuja') b.v.multiplyScalar(1 - dt * .7);
        b.p.addScaledVector(d, dio ? Math.max(0, t - .04) : paso); b.g.position.copy(b.p); b.g.lookAt(tmp.copy(b.p).add(d)); pa.fx.estela(b);
        if (dio) muere = true;
      }
      if (!muere) continue;
      if (b.que === 'arpon' && !b.fijo) {
        if (b.pap) { pa.fx.rayo(tmp.set(b.p.x + 1.5, b.p.y + 16, b.p.z - 1), b.p, 0xc58bff, true, 14); pa.sacude(Math.max(0, .6 - b.p.distanceTo(yoDe(pa)) * .02)); }
        const k = cadena(pa, b, b.dat.cadena || 6, b.dat.radio); pa.fx.descarga(b.p, b.pap); pa.suenaEn('rayo', b.p, 1);
        if (!b.toco && b.t < b.vida) { b.fijo = true; b.cae = .5; b.t = 0; b.vida = b.pap ? 5 : 3.4; void k; continue; }
      }
      pa.fx.quita(b.g); this.l.splice(i, 1);
      if (b.que === 'burbuja') { encierra(pa, b); continue; } if (b.que === 'arpon') continue;
      const color = b.que === 'plasma' ? 0x39ffd0 : b.pap ? 0xb06bff : 0xffa030;
      if (b.mudo) { pa.fx.explosion(b.p, b.dat.radio, color); pa.suenaEn('explosion', b.p, b.dat.radio); }
      else explota(pa, b.yo, b.p, b.dat.radio, b.dat.danio, color, b.que === 'plasma' ? .4 : 1);
    }
  }
  /** Copias para la red: lo lanzado hace poco. */
  fuera() { for (const b of this.l) this.pa.fx.quita(b.g); this.l.length = 0; }
}
