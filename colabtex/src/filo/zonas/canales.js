/* FILO, zona 5.000–10.000 m: Los Canales en pantalla (contrato: juegos/club/filo/ZONAS.md;
   notas: CANALES.md). Aquí se juntan el agua (canales-agua.js), los rivales
   (canales-cuerpos.js) y lo que brilla o salpica (canales-efectos.js); lo propio de
   este archivo son las argollas, las barcas, el arpón y la cuerda en la mano. */
import * as THREE from 'three';
import * as motor from '../../../../juegos/club/filo/zonas/canales.motor.js';
import { trae, material, luces } from '../cuerpos.js';
import * as agua from './canales-agua.js';
import * as cuerpos from './canales-cuerpos.js';
import * as efectos from './canales-efectos.js';

const { G: K, apunta } = motor.default || motor;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), lim = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); }, NULA = new THREE.Matrix4().makeScale(0, 0, 0), UNO = new THREE.Matrix4();
const ARGOLLAS = 9, BARCAS = 7, ARPONES = 3, PEGA = .075;       // PEGA: lo que tarda el garfio en llegar

export function crea(ctx, zona) {
  const H2O = zona.agua, G = new THREE.Group(), A = agua.crea(ctx, H2O), FX = efectos.crea(ctx, G), ilumina = luces(ctx), C = cuerpos.crea(ctx, G, H2O, FX, A.salpica); G.add(A.G); G.visible = false; ctx.escena.add(G);
  const D = () => ctx.destellos, a = V(), b = V(), dir = V(), mano = FX.soga(), sogas = Array.from({ length: ARPONES }, FX.soga), marcas = [FX.marca(), FX.marca(), FX.marca()], ondas = [FX.onda(), FX.onda(), FX.onda()];
  let aros = [], botes = [], dardos = [], garfio = null, listos = false, tibio = false, reloj = 0, tuve = { k: 0, x: 0, y: 0, z: 0 }, cual = null, rayo = null; const voces = []; const veces = {}, mats = [];
  const una = (M, hueso, o) => { const m = material(ctx, M, o), q = new THREE.Mesh(M.cerca, m), u = m.userData.u; q.frustumCulled = false; q.visible = false; G.add(q); mats.push(m); M.huesos.forEach((h, i) => u.uH.value[i].copy(!hueso || h.n === hueso ? UNO : NULA)); return { q, u, M }; };
  const listo = Promise.all([C.listo, trae(ctx, 'aparejo'), trae(ctx, 'barca')]).then(([, ap, ba]) => {
    aros = Array.from({ length: ARGOLLAS }, () => una(ap, 'argolla')); dardos = Array.from({ length: ARPONES }, () => una(ap, 'arpon')); garfio = una(ap, 'garfio'); botes = Array.from({ length: BARCAS }, () => ({ ...una(ba, null, { reflejo: 1.6 }), mece: Math.random() * 6 }));
    for (const o of dardos) o.u.uOjo.value.setRGB(6, 1.2, .2); garfio.u.uAro.value.setRGB(.4, 2.4, 2.6); listos = true;
  });
  /* Los avisos de lo nuevo salen las primeras veces y después se callan. */
  const enseña = (k, x, seg, n = 2) => { if ((veces[k] = (veces[k] || 0) + 1) <= n) ctx.pista?.(x, seg); };
  const suena = (n, o) => ctx.sonido?.efecto?.(n, o);

  // ---------- argollas ----------
  function argollas(est, c, w) {
    const e = !est.suelo && !est.muro && !c.en ? apunta(est) : null, va = c.en || e; cual = va; let n = 0; const o = ctx.camara.position;
    for (const r of c.argollas) {
      const d = Math.hypot(r.x - o.x, r.y - o.y, r.z - o.z); if (d > 75 || n >= ARGOLLAS) continue; const p = aros[n++], si = va === r, col = c.en === r;
      p.q.visible = true; p.q.position.set(r.x, r.y, r.z); r.mueve = (r.mueve || 0) + ((col ? 1 : 0) - (r.mueve || 0)) * (1 - Math.exp(-w * 8)); a.set(est.x - r.x, 0, est.z - r.z); p.q.rotation.set(r.mueve * lim(-a.z * .08, -.7, .7) + .05 * Math.sin(reloj * 1.3 + r.z), 0, r.mueve * lim(a.x * .08, -.7, .7) + .04 * Math.sin(reloj * 1.7 + r.x)); p.q.geometry = d < 14 ? p.M.cerca : p.M.lejos;
      const f = si ? 2.4 + .8 * Math.sin(reloj * 16) : 1; p.u.uAro.value.setRGB((si ? 1.5 : .18) * f, 1.5 * f, (si ? .55 : 1.7) * f); p.u.uLejos.value = .5; ilumina(p.u, r.x, r.y, r.z, 1, 1);
      // de lejos se reconoce por la forma: un aro que respira; el dorado, como siempre, quiere decir «ahora»
      const R = .62 * Math.max(1, d / 13) * (1 + .06 * Math.sin(reloj * 4)); if (!col && d > 3) D().brillo(r.x, r.y, r.z, si ? R * (1.25 + .15 * Math.sin(reloj * 16)) : R, si ? 3 : .10, si ? 2.1 : .75, si ? .5 : .85, -1);
      if (d < 30 && !si && !col) D().brillo(r.x, r.y, r.z, .5, .02, .25, .28, 1.4);
    }
    for (; n < ARGOLLAS; n++) aros[n].q.visible = false;
    if (e && !est.muerto) { if (e.malo === undefined) enseña('gancho', q => `${q.salta} otra vez: te cuelgas`, .5, 260); else { const m = est.malos[e.malo]; D().brillo(m.x, m.y, m.z, .8 * Math.max(1, Math.hypot(m.x - o.x, m.z - o.z) / 13) * (1 + .1 * Math.sin(reloj * 16)), 3, 2.1, .5, -1); enseña('tiron', q => `${q.salta} otra vez: la enganchas`, .5, 200); } }
  }
  // ---------- la cuerda en la mano ----------
  function cuerda(est, c, w) {
    const cam = ctx.camara; if (c.en) { tuve.k = 1; tuve.x = c.en.x; tuve.y = c.en.y - (c.en.malo === undefined ? .44 : 0); tuve.z = c.en.z; } else tuve.k = Math.max(0, tuve.k - w * 11);
    ctx.cuelga = c.en && !est.muerto ? a.set(tuve.x, tuve.y, tuve.z) : null; if (tuve.k <= 0 || est.muerto) { mano.fuera(); garfio.q.visible = false; return; }
    const m = ctx.palma || b.set(-.24, -.10, -.55); b.copy(m).applyMatrix4(cam.matrixWorld); const k = c.en ? sm(c.t / PEGA) : tuve.k * tuve.k, x = b.x + (tuve.x - b.x) * k, y = b.y + (tuve.y - b.y) * k, z = b.z + (tuve.z - b.z) * k;
    dir.set(x - b.x, y - b.y, z - b.z); const l = dir.length(); dir.divideScalar(l || 1); if (!c.en && l < 1.6) { mano.fuera(); garfio.q.visible = false; return; }
    mano.pon(b.x - dir.x * .26, b.y - dir.y * .26, b.z - dir.z * .26, x, y, z, c.en ? .02 + .5 * (1 - k) : .9 * (1 - k) + .2, c.en ? .22 * Math.exp(-c.t * 7) : .5); garfio.q.visible = true; garfio.q.position.set(x, y, z).addScaledVector(dir, -.06); garfio.q.lookAt(x - dir.x, y - dir.y, z - dir.z); ilumina(garfio.u, x, y, z, 1, 1);
  }
  // ---------- barcas ----------
  function barcas(est, c, w) {
    let n = 0; const o = ctx.camara.position;
    for (const r of c.barcas) {
      const d = Math.hypot(r.x - o.x, r.z - o.z); if (d > 80 || n >= BARCAS) continue; const p = botes[n++], h = lim(r.hunde / K.hondo, 0, 1), t = lim(r.pisada / K.aguanta, 0, 1), f = Math.sin(reloj * 1.1 + r.z);
      p.q.visible = true; p.q.position.set(r.x, r.y + (r.pisada ? 0 : .02 * f), r.z); p.q.scale.set(r.w / 3.6, 1, r.d / 5.6); p.q.rotation.set(.012 * f + h * .16, r.giro || 0, .014 * Math.sin(reloj * .9 + r.x) - h * .10); p.q.geometry = d < 20 ? p.M.cerca : p.M.lejos;
      const par = r.pisada ? .55 + .45 * Math.sin(reloj * 34) : 1; p.u.uOjo.value.setRGB(r.pisada ? 5.5 * par : .12, r.pisada ? .7 * par * (1 - t) + .1 : 1.7, r.pisada ? .1 : 1.8); const v = 1 - .85 * sm(h * 1.6); p.u.uAro.value.setRGB(2.6 * v, 1.35 * v, .5 * v); ilumina(p.u, r.x, r.y - .8, r.z, 1, 1); p.u.uLejos.value = .15;
      if (r.pisada > K.aguanta && h > .01 && h < .98) { if (Math.random() < w * 40) FX.salta(r.x + (Math.random() - .5) * r.w, H2O + .1, r.z + (Math.random() - .5) * r.d, 3, 1.1, 2.8, .06); if ((r.ola = (r.ola || 0) - w) <= 0) { r.ola = .35; A.salpica(r.x, r.z, .8); } }
    }
    for (; n < BARCAS; n++) botes[n].q.visible = false;
  }
  // ---------- arpones, rayos y ondas ----------
  function ataques(est, c, w) {
    for (let i = 0; i < ARPONES; i++) {
      const r = c.arpones[i], T = !r && c.tira && i === c.arpones.length ? c.tira : null, p = dardos[i], s = sogas[i]; p.q.visible = !!r || !!T; if (!r && !T) { s.fuera(); continue; }
      if (T) { const k = ctx.camara; a.set(.16, -.42, -.55).applyMatrix4(k.matrixWorld); dir.set(-(est.malos[T.de].x - est.x), .1, -(est.malos[T.de].z - est.z)).normalize(); } else { a.set(r.x, r.y, r.z); dir.set(r.vx, r.vy, r.vz).normalize(); }
      p.q.position.copy(a); p.q.lookAt(a.x - dir.x, a.y - dir.y, a.z - dir.z); ilumina(p.u, a.x, a.y, a.z, 1, 1); p.u.uLejos.value = .6; if (T) a.addScaledVector(dir, -.85); else { D().hilo(a.x - dir.x * 1.6, a.y - dir.y * 1.6, a.z - dir.z * 1.6, a.x, a.y, a.z, .03, 3, .9, .15); a.addScaledVector(dir, -.85); }
      if (C.boca(r ? r.de : T.de, b)) s.pon(b.x, b.y, b.z, a.x, a.y, a.z, T ? .04 : .25 + .02 * Math.hypot(a.x - b.x, a.z - b.z), T ? .10 + .05 * Math.sin(reloj * 30) : .35); else s.fuera();
    }
    for (let i = 0; i < 3; i++) { const r = c.rayos[i], q = est.op.tranquilo ? 1.45 : 1; if (r && !r.cayo) marcas[i].pon(r, K.libR, lim(r.t / (K.libAvisa * q), 0, 1)); else marcas[i].fuera(); if (r && r.fijo && !r.cayo && C.foco(r.de, a)) D().hilo(a.x, a.y, a.z, r.x, r.y, r.z, .012, .4, 1.6, 1.8); }
    for (let i = 0; i < 3; i++) { const r = c.ondas[i]; if (r) ondas[i].pon(r.x, r.y, r.z, r.r, sm((K.rayLejos - r.r) / 1.4)); else ondas[i].fuera(); }
    if (rayo) { rayo.t -= w; const f = Math.max(0, rayo.t / .22), z = rayo; for (let i = 0; i < 3; i++) { let x0 = z.ax, y0 = z.ay, z0 = z.az; for (let j = 1; j <= 11; j++) { const t = j / 11, s = (j < 11 ? .7 : 0) * (i ? 1.7 : .7), h = v => { const q = Math.sin(v * 91.7 + Math.floor(rayo.t * 60) * 7.3) * 4375.8; return q - Math.floor(q) - .5; }, x1 = z.ax + (z.x - z.ax) * t + h(i * 9 + j) * s, y1 = z.ay + (z.y - z.ay) * t, z1 = z.az + (z.z - z.az) * t + h(i * 13 + j + 40) * s; D().hilo(x0, y0, z0, x1, y1, z1, i ? .03 : .10, 3 * f, 9 * f, 11 * f); x0 = x1; y0 = y1; z0 = z1; } } D().brillo(z.x, z.y + .1, z.z, 1.4 * f + .3, 2 * f, 6 * f, 7 * f, 1.6); if (rayo.t <= 0) rayo = null; }
  }

  /* El canal se oye siempre; el aleteo, según lo cerca que esté la libélula. */
  function ambiente(est) {
    const S = ctx.sonido; if (!S?.lazo) return; S.lazo('canal', .55, 1); let d = 99; for (const m of est.malos) if (m.vivo && m.tipo === 'libelula') d = Math.min(d, Math.hypot(m.x - est.x, m.y - est.y, m.z - est.z)); S.lazo('vuelo', d < 26 ? .8 * (1 - d / 26) ** 1.5 : 0, 1);
  }

  return {
    listo,
    cuadro(est, dt) {
      A.cuadro(est, dt, ctx.camara); ambiente(est); const c = est.can; if (!listos || !c || tibio) return; const w = dt * (est.lento ? .22 : 1) * (est.congela > 0 ? .08 : 1); reloj = (reloj + w) % 3600;
      argollas(est, c, w); cuerda(est, c, w); barcas(est, c, w); C.cuadro(est, dt); ataques(est, c, w); FX.cuadro(w);
    },
    evento(ev, est) {
      if (!listos) return; const [k, x, y, z, i] = ev, m = est.malos[x]; C.evento(ev, est); if (voces[x] && (k === 'corta' || k === 'arranca' || k === 'descoloca')) { ctx.sonido?.calma?.(voces[x]); voces[x] = null; }
      if (k === 'agua' || k === 'barca') { const f = k === 'agua' ? 1.6 : .7; A.salpica(x, z, f); FX.salta(x, H2O + .05, z, k === 'agua' ? 46 : 18, k === 'agua' ? 3 : 2.4, k === 'agua' ? 7 : 3, .08); suena(k === 'agua' ? 'zambullida' : 'barca', { g: 1 }); if (k === 'barca') enseña('barca', 'Se hunde: sigue saltando', 1.6); }
      else if (k === 'engancha') { D().chispas(x, y, z, 26, { v: 6, tono: 1, piso: y - 6 }); suena('engancha' + (1 + (Math.random() * 2 | 0))); }
      else if (k === 'suelta') suena('suelta');
      else if (k === 'asoma' && m) { A.salpica(m.x, m.z, 1.5); FX.salta(m.x, H2O + .1, m.z, 40, 2.6, 8, .08); suena('asoma', { de: m, est }); }
      else if (k === 'lanza' && m) { suena('lanza', { de: m, est }); if (C.boca(x, a)) D().brillo(a.x, a.y, a.z, .9, 6, 3, .8, 1.4); }
      else if (k === 'arpon') { suena('arpon'); ctx.pista?.('¡Golpea! Cortas la cuerda y sale volando hacia ti', 1.6); }
      else if (k === 'arranca' && m) { A.salpica(m.x, m.z, 1.4); FX.salta(m.x, m.y, m.z, 36, 3, 6, .07); suena('arranca', { de: m, est }); ctx.dice?.('Al agua no'); }
      else if (k === 'cayo' && m) { suena('cayo', { de: m, est }); enseña('buzo', 'Quedó tirado: remátalo', 1.6); }
      else if (k === 'avisa' && m && ['buzo', 'libelula', 'raya'].includes(m.tipo)) { voces[x] = suena({ buzo: 'arma_arpon', libelula: 'carga', raya: 'infla' }[m.tipo], { de: m, est, g: 1.25, lejos: 16, mueve: true }); if (m.tipo === 'raya') enseña('raya', q => `Salta con ${q.salta} cuando llegue la onda`, 1.8, 3); else if (m.tipo === 'libelula') enseña('rayo', 'Sal del círculo antes de que caiga', 1.6); }
      else if (k === 'fija') suena('fija', { de: { x, y, z }, est });
      else if (k === 'rayo') { if (!C.foco(i, a)) a.set(x, y + 5, z); rayo = { ax: a.x, ay: a.y, az: a.z, x, y, z, t: .22 }; ctx.mundo.destello(x, y + .6, z, [.3, .95, 1], 14); D().chispas(x, y + .1, z, 40, { v: 9, tono: 1, piso: y, dir: { x: 0, y: .8, z: 0 }, abre: 1.6 }); if (y <= H2O + .1) A.salpica(x, z, 1.4); suena('rayo', { de: { x, y, z }, est }); }
      else if (k === 'onda' && m) { ctx.mundo.destello(m.x, m.y + .5, m.z, [.2, .9, 1], 8); FX.salta(m.x, m.y + .1, m.z, 22, 4, 2.4, .05); suena('onda', { de: m, est }); }
      else if (k === 'revive') { tuve.k = 0; rayo = null; }
    },
    reinicia() { tuve.k = 0; rayo = null; ctx.cuelga = null; FX.limpia(); C.reinicia(); },
    ve(si) { G.visible = si; if (!si) ctx.cuelga = null; },
    calienta(si) { tibio = si; if (!listos) return; const o = ctx.camara.position, d = ctx.camara.getWorldDirection(V()); C.calienta(si); FX.muestra(si); A.muestra(si); for (const p of [aros[0], dardos[0], garfio, botes[0]]) { p.q.visible = si; p.q.position.copy(o).addScaledVector(d, 7); p.q.scale.set(1, 1, 1); } if (!si) FX.limpia(); },
    calidad() {},
    suelta() { ctx.escena.remove(G); A.suelta(); FX.suelta(); C.suelta(); for (const m of mats) m.dispose(); ctx.cuelga = null; },
  };
}
