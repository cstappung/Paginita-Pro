/* FILO, combate: lo que toca la mano izquierda (Combate). Mira las cajas del
   nivel alrededor de Centella y dice dónde apoyar la palma: el muro por el que
   corre, una pared que pasa cerca, el borde al que trepa y el piso cuando se
   desliza. Solo lee `est`; deja en `ctx.contacto` qué toca y con cuánta fuerza. */
import * as THREE from 'three';
import { orienta, IZQ } from './manos.js';
import { ENCIMA } from './cuerpos.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); }, G = Math.PI / 2048;

/* La primera cara vertical que cruza una línea horizontal desde (x, y, z). */
export function pared(cajas, x, y, z, dx, dz, max, sale) {
  let mejor = max, hay = false;
  for (const b of cajas) {
    if (y < b[1] + .05 || y > b[4] - .05) continue; let t0 = 0, t1 = mejor, ex = 0; if (x > b[0] && x < b[3] && z > b[2] && z < b[5]) continue;
    for (const [o, d, lo, hi, q] of [[x, dx, b[0], b[3], 1], [z, dz, b[2], b[5], 2]]) { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) t1 = -1; continue; } let m = (lo - o) / d, n = (hi - o) / d; if (m > n) [m, n] = [n, m]; if (m > t0) { t0 = m; ex = q; } if (n < t1) t1 = n; }
    if (!ex || t0 > t1 || t0 >= mejor) continue; mejor = t0; hay = true; sale.nx = ex === 1 ? -Math.sign(dx) : 0; sale.nz = ex === 2 ? -Math.sign(dz) : 0; sale.d = t0; sale.b = b;
  }
  return hay;
}

export function crea(ctx, MA, grupo) {
  const o = { k: 0, p: V(), q: new THREE.Quaternion(), gesto: 'palma', tipo: '' }, C = V(), N = V(), F = V(), T = V(), inv = new THREE.Quaternion(), cara = { nx: 0, nz: 0, d: 9, b: null }, meta = V(), giro = new THREE.Quaternion(), borde = { t: 9, y: 0, f: V(), T: .36 };
  // la sombra de la palma sobre lo que toca: sin ella la mano parece flotar
  const sg = new THREE.PlaneGeometry(.30, .34), so = { o: { value: 0 } }, SOM = new THREE.Mesh(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: so,
    vertexShader: 'varying vec2 u; void main() { u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); ' + ENCIMA + ' }',
    fragmentShader: 'varying vec2 u; uniform float o; void main() { float d = length(u * vec2(1.05, 1.)); if (d >= 1.) discard; float k = 1. - d; gl_FragColor = vec4(0., 0., 0., o * k * k * (3. - 2. * k)); }' })); SOM.frustumCulled = false; SOM.renderOrder = 2; SOM.visible = false; grupo.add(SOM);
  let fase = 0, gotas = 0, usa = 0; ctx.contacto = { tipo: '', fuerza: 0 };
  const salpica = (n, dir, v, piso, lleva) => { gotas += n; const k = Math.min(5, gotas | 0); gotas -= k; if (k && ctx.destellos) ctx.destellos.chispas(C.x, C.y, C.z, k, { dir, abre: .9, v, tono: 3, reparte: .07, piso, lleva }); };
  return {
    calienta(si) { SOM.visible = si; }, suelta() { grupo.remove(SOM); sg.dispose(); SOM.material.dispose(); },
    reinicia() { o.k = 0; borde.t = 9; usa = 0; },
    evento(ev, e) {
      if (ev[0] === 'trepa') { const v = Math.hypot(e.tvx, e.tvz) || 1; borde.t = 0; borde.T = .36; borde.f.set(e.tvx / v, 0, e.tvz / v); borde.y = e.trepY; }
      else if (ev[0] === 'cae' && ev[1] > 9.5 && !e.desl) { const v = Math.hypot(e.vx, e.vz); if (v > 2) { borde.t = 0; borde.T = .30; borde.f.set(e.vx / v, 0, e.vz / v); borde.y = e.y; } }      // una caída fuerte: apoya la mano en el piso
    },
    /* En una pantalla angosta (`cel`) la palma va más adelante, o quedaría fuera de la vista.
       `esc`: la escala de los brazos (compensa el ángulo de la vista). */
    cuadro(e, dt, cam, esc, cel, vel, { ocupada }) {
      const gi = cam.rotation.y, fx = -Math.sin(gi), fz = -Math.cos(gi), lx = -Math.cos(gi), lz = Math.sin(gi), ox = cam.position.x, oy = cam.position.y, oz = cam.position.z; const lejos0 = cel < .8 ? .34 : 0; let quiere = 0, tipo = '', gesto = 'palma', rap = 16, roce = 0; borde.t += dt;
      if (ctx.cuelga) {                        // colgada de una cuerda (zonas): la mano la agarra, con el brazo tirante hacia donde cuelga
        T.copy(ctx.cuelga).sub(cam.position).normalize(); T.y = Math.max(T.y, 1.1); T.normalize(); tipo = 'cuerda'; gesto = 'agarre'; quiere = 1; rap = 40; N.set(lx, 0, lz).addScaledVector(T, -(lx * T.x + lz * T.z)).normalize(); F.crossVectors(T, N); if (F.x * fx + F.z * fz < 0) F.negate(); F.addScaledVector(T, .75); C.set(ox + fx * .50 + lx * .17 + T.x * .16, oy + .02 + T.y * .16, oz + fz * .50 + lz * .17 + T.z * .16);
      } else if (borde.t < borde.T && !ocupada) {     // el borde al que trepa (o el piso, si cae fuerte): se apoya y empuja mientras el cuerpo pasa. Va sobre la línea de la mirada, para que se vea aunque el borde esté bajo
        const h = oy - borde.y, l = Math.max(.52, h / .56) * (1 - .35 * borde.t / borde.T), q = Math.min(1, .62 / Math.hypot(l, h)); tipo = 'borde'; gesto = 'borde'; quiere = 1; rap = 34; N.set(0, 1, 0); F.copy(borde.f); C.set(ox + (borde.f.x * l + lx * .26 * l) * q, oy - h * q, oz + (borde.f.z * l + lz * .26 * l) * q); roce = 1;
      } else if (e.muro < 0 && !ocupada) {     // corriendo por el muro: la mano se planta adelante, resbala hacia atrás y se vuelve a plantar
        const s = Math.sign(e.vx * e.nz - e.vz * e.nx) || 1, tx = e.nz * s, tz = -e.nx * s; fase = (fase + dt * lim(vel / 10.5, .5, 1.3) * 1.75) % 1; const ap = fase < .72, u = ap ? fase / .72 : (fase - .72) / .28, ade = lejos0 + (ap ? .60 - .22 * u : .38 + .22 * sm(u)), alza = ap ? 0 : Math.sin(u * Math.PI) * .055;
        tipo = 'muro'; quiere = 1; rap = 18; N.set(e.nx, 0, e.nz); const d = plano(e, ox, oz); C.set(ox + tx * ade - e.nx * (d - alza), oy - .13 + .05 * (ap ? 1 - u : u), oz + tz * ade - e.nz * (d - alza)); F.set(tx * .62, .80, tz * .62); roce = ap ? 1 : 0;
      } else if (e.desl && !ocupada) {         // deslizándose: la palma roza el agua del piso
        tipo = 'piso'; gesto = 'roza'; quiere = 1; rap = 11; N.set(0, 1, 0); F.set(fx * .9 + lx * .45, .10, fz * .9 + lz * .45); C.set(ox + fx * .74 + lx * .54, oy - .40 + Math.sin(e.t * 31) * .004, oz + fz * .74 + lz * .54); roce = 1;
      } else if (!ocupada && !e.muro) {        // una pared que pasa cerca: a la izquierda, o al frente si se la lleva por delante
        const alto = oy - .16, lejos = e.suelo ? .80 : 1.05, L = e.cerca || [];
        if (vel > 1.5 && pared(L, ox, alto, oz, lx, lz, lejos, cara)) {
          const tx = -cara.nz, tz = cara.nx, s = tx * fx + tz * fz < 0 ? -1 : 1, ade = .42 + lejos0, X = ox + lx * cara.d + tx * s * ade, Z = oz + lz * cara.d + tz * s * ade, b = cara.b, sigue = cara.nx ? Z > b[2] && Z < b[5] : X > b[0] && X < b[3];
          if (sigue && cara.nx * lx + cara.nz * lz < -.55) { tipo = 'pared'; gesto = 'roza'; quiere = sm((lejos - cara.d) / (e.suelo ? .18 : .30)); rap = 11; N.set(cara.nx, 0, cara.nz); C.set(X, alto + .02 + Math.sin(e.t * 7) * .012, Z); F.set(tx * s * .8, .62, tz * s * .8); roce = e.suelo && cara.d < .66 ? .6 : 0; }
        }
        if (!tipo && pared(L, ox, alto, oz, fx, fz, 1.0, cara) && cara.nx * fx + cara.nz * fz < -.6) { tipo = 'frente'; quiere = sm((1.0 - cara.d) / .22); rap = 15; roce = 1; N.set(cara.nx, 0, cara.nz); C.set(ox + fx * cara.d + lx * .17, alto + .03, oz + fz * cara.d + lz * .17); if (cara.nx) C.x = ox + fx * cara.d; else C.z = oz + fz * cara.d; F.set(lx * -.12, 1, lz * -.12); }
      }
      if (tipo) {                              // del mundo a la cámara, y de la palma a la muñeca
        inv.copy(cam.quaternion).invert(); N.applyQuaternion(inv); F.applyQuaternion(inv); T.copy(C); cam.worldToLocal(T); T.x /= esc.x; T.y /= esc.y; { const l = T.length(); if (l > .70) T.multiplyScalar(.70 / l); } if (tipo === 'cuerda') (ctx.palma = ctx.palma || V()).copy(T).multiply(esc); orienta(F.addScaledVector(N, -F.dot(N)), N, giro); SOM.position.copy(T).addScaledVector(N, -.004); SOM.quaternion.copy(giro); MA.apoya(IZQ, T, giro, meta); MA.alcance(IZQ, meta, cel, .60);
        const kp = o.k < .05 ? 1 : 1 - Math.exp(-dt * (tipo === o.tipo ? 45 : 20)); o.p.lerp(meta, kp); o.q.slerp(giro, kp); o.gesto = gesto; o.tipo = tipo;
      }
      o.k += (quiere - o.k) * (1 - Math.exp(-dt * (quiere ? rap : 10))); if (o.k < .002) o.k = 0;
      so.o.value = tipo ? .80 * lim(o.k * 1.6 - .6, 0, 1) * (roce ? 1 : .55) : 0; SOM.visible = so.o.value > .01 && o.tipo !== 'cuerda';
      const fuerza = roce * (o.k > .8 ? 1 : 0); usa += (fuerza - usa) * (1 - Math.exp(-dt * 20)); ctx.contacto.tipo = usa > .05 ? o.tipo : ''; ctx.contacto.fuerza = usa;
      if (fuerza && vel > 3 && tipo) { if (tipo === 'piso') { C.set(ox + (C.x - ox) * 1.4, e.y + .03, oz + (C.z - oz) * 1.4); salpica(dt * 80, { x: e.vx / vel * .5, y: .55, z: e.vz / vel * .5 }, 4.5, e.y); } else if (tipo === 'muro' || tipo === 'pared') salpica(dt * (tipo === 'muro' ? 60 : 26), { x: (cara0(e, tipo).nx) * .45 - e.vx / vel * .1, y: .25, z: (cara0(e, tipo).nz) * .45 - e.vz / vel * .1 }, 2.2, e.y, e); }
      return o;
    },
  };
  function cara0(e, tipo) { return tipo === 'muro' ? e : cara; }
  /* Distancia de los ojos al muro por el que corre. */
  function plano(e, x, z) { if (pared(e.cerca || [], x, e.y + 1.2, z, -e.nx, -e.nz, 1.2, cara)) return cara.d; return .36; }
}
