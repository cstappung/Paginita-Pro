/* FILO, La Corona: lo que se ve de la zona de los 10.000 m (contrato: ZONAS.md;
   notas: juegos/club/filo/zonas/CORONA.md). Aquí no hay ciudad: todo lo dibuja
   este módulo. `raiz` lleva el mundo derecho y gira media vuelta junto con el
   motor; la cámara lo disimula rodando de vuelta. */
import * as THREE from 'three';
import * as luz from './corona/luz.js';
import * as cielo from './corona/cielo.js';
import * as piezas from './corona/piezas.js';
import * as efectos from './corona/efectos.js';
import * as rivales from './corona/rivales.js';
import * as sonidos from './corona/sonidos.js';

const SOMBRA = { baja: [2048, 512], media: [4096, 768], alta: [6144, 1024] };
const RUEDA = .46;                                 // segundos que tarda la vista en darse vuelta

export function crea(ctx, zona) {
  const { escena, render, camara: cam } = ctx, L = luz.crea(), U = Object.assign(L.U, (({ tRef, uRef, uRes }) => ({ tRef, uRef, uRes }))(ctx.mundo.U)), raiz = new THREE.Group(), suelta = []; raiz.visible = false; escena.add(raiz);
  let cal = ctx.calidad, dentro = false, km = -1, antes = {}, rueda = 0, lado = 1, blanco = 0, plano = 0, fuerza = 1, nueva = false;
  const VE = luz.veta(render); U.tVeta.value = VE.texture; suelta.push(VE);
  const CI = cielo.crea(U, raiz, cal), mat = piezas.material(U, cal), fondo = piezas.soloFondo(); suelta.push(mat, fondo);

  // ---------- los tramos: una malla por diseño; el espejo usa la misma al revés ----------
  const geo = new Map(), T = zona.tramos, de = t => t.espejo ? t.de : t.id, obra = new THREE.Group(); raiz.add(obra);
  const puestos = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.BufferGeometry(), mat); m.visible = false; m.matrixAutoUpdate = true; obra.add(m); puestos.push(m); }
  const listo = (async () => {
    const paso = ctx.mundo.ritmo(); for (const t of T) if (!t.espejo) { const g = await piezas.arma(t, paso); geo.set(t.id, g); suelta.push(g); await new Promise(y => setTimeout(y, 0)); }
    await RI.listo;
  })();

  // ---------- sombra del sol: una sola foto larga de los tramos puestos ----------
  const luzCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), RS = new THREE.WebGLRenderTarget(...SOMBRA[cal], { depthTexture: new THREE.DepthTexture(...SOMBRA[cal], THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), esS = new THREE.Scene(), caja = new THREE.Box3(), q3 = new THREE.Vector3(), M4 = new THREE.Matrix4(); suelta.push(RS); esS.overrideMaterial = fondo; esS.matrixWorldAutoUpdate = false;
  const gS = new THREE.Group(); esS.add(gS); const moldes = puestos.map(() => { const m = new THREE.Mesh(new THREE.BufferGeometry(), fondo); m.matrixAutoUpdate = false; m.frustumCulled = false; gS.add(m); return m; });
  function sombra() {
    const s = U.uSolD.value, fz = new THREE.Vector3(0, 0, -1), z = s.clone(), x = fz.clone().addScaledVector(z, -fz.dot(z)).normalize(), y = new THREE.Vector3().crossVectors(z, x);     // el eje largo de la foto va con el camino
    const R = new THREE.Matrix4().makeBasis(x, y, z), I = R.clone().invert(); caja.makeEmpty(); let hay = false;
    puestos.forEach((m, i) => { moldes[i].visible = m.visible; if (!m.visible) return; hay = true; m.updateMatrix(); moldes[i].geometry = m.geometry; moldes[i].matrixWorld.copy(m.matrix); const b = m.geometry.boundingBox; for (let k = 0; k < 8; k++) caja.expandByPoint(q3.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrix).applyMatrix4(I)); }); if (!hay) return;
    const c = caja.getCenter(q3.clone()).clone(), t = caja.getSize(new THREE.Vector3()); Object.assign(luzCam, { left: -t.x / 2 - .5, right: t.x / 2 + .5, top: t.y / 2 + .5, bottom: -t.y / 2 - .5, near: 0, far: t.z + 2 }); c.z += t.z / 2 + 1; c.applyMatrix4(R);
    luzCam.matrixAutoUpdate = false; luzCam.matrixWorldAutoUpdate = false; luzCam.matrixWorld.copy(R).setPosition(c); luzCam.matrixWorldInverse.copy(luzCam.matrixWorld).invert(); luzCam.updateProjectionMatrix(); U.uSomM.value.multiplyMatrices(luzCam.projectionMatrix, luzCam.matrixWorldInverse);
    const a = render.getRenderTarget(), ac = render.autoClear; render.setRenderTarget(RS); render.autoClear = true; render.render(esS, luzCam); render.setRenderTarget(a); render.autoClear = ac; U.tSom.value = RS.depthTexture; U.uSomK.value = 1;
  }

  // ---------- reflejos para los rivales y la espada ----------
  const esE = new THREE.Scene(); let ENV = null, pmrem = null; const boveda = new THREE.Mesh(CI.boveda.geometry, CI.boveda.material); boveda.scale.setScalar(500); esE.add(boveda);
  function entorno(solo) {   // `solo`: nada más dejarlo hecho
    pmrem ||= new THREE.PMREMGenerator(render); const v = U.uVolt.value.clone(), o = U.uOjoD.value.clone(), ap = U.uApaga.value; U.uVolt.value.set(0, 0, 0); U.uOjoD.value.set(0, 0, 0); U.uApaga.value = 0; const e = pmrem.fromScene(esE, 0, 1, 900, { size: 128 }); U.uVolt.value.copy(v); U.uOjoD.value.copy(o); U.uApaga.value = ap;
    const viejo = ENV; ENV = e; if (!solo) { escena.environment = e.texture; viste(e.texture); } viejo?.dispose();
  }
  /* Los rivales de siempre y las manos nacieron con el reflejo de la ciudad de noche. */
  const suyos = new Map(); function viste(t) { const pon = m => { if (!m || !m.isMeshStandardMaterial || !m.envMap && !suyos.has(m)) return; if (!suyos.has(m)) suyos.set(m, m.envMap); m.envMap = t || suyos.get(m); }; for (const c of ctx.rivales || []) pon(c?.mat); cam.traverse(o => { for (const m of [].concat(o.material || [])) pon(m); }); for (const m of RI.materiales) m.envMap = t || m.envMap; if (!t) suyos.clear(); }

  const EF = efectos.crea(ctx, U, raiz, zona), RI = rivales.crea(ctx, U, escena, zona), SO = sonidos.crea(ctx, U, zona);

  function pone(est) {
    const P = est.inf.puestos; puestos.forEach((m, i) => { const p = P[i]; m.visible = !!p; if (!p) return; const t = T[p.k]; m.geometry = geo.get(de(t)); m.position.set(p.x, p.y, p.z); m.scale.x = t.espejo ? -1 : 1; });
    sombra();
  }
  const volt = est => { const v = est.cor; if (v && v.volt) { raiz.rotation.z = Math.PI; raiz.position.set(v.X, v.Y, 0); U.uVolt.value.set(v.X, v.Y, 1); } else { raiz.rotation.z = 0; raiz.position.set(0, 0, 0); U.uVolt.value.set(0, 0, 0); } raiz.updateMatrixWorld(true); };
  /* El piso que hace de espejo: el que se pisa, en las coordenadas del motor. */
  function espejo(est, dt) {
    let mejor = null, md = 1e9; const px = est.x + est.vx * .4, pz = est.z + est.vz * .4; for (const b of est.cajas) { if (b[4] > est.y + 1.2 || b[3] - b[0] < 3 || b[5] - b[2] < 3) continue; const d = Math.hypot(Math.max(b[0] - px, 0, px - b[3]), Math.max(b[2] - pz, 0, pz - b[5])) + Math.max(0, est.y - b[4]) * .3; if (d < md) { md = d; mejor = b[4]; } }
    if (mejor !== null && Math.abs(mejor - plano) > .02) { fuerza -= dt * 9; if (fuerza <= 0 || dt > .05) { plano = mejor; fuerza = 0; } } else fuerza = Math.min(1, fuerza + dt * 7);
  }
  /* Se dio vuelta: la mirada se endereza en el motor y la imagen rueda. */
  function voltea(est) {
    volt(est); const m = ctx.M?.control, k = m?.mira(); if (k) m.pon(-k.giro, -k.alza); const quieto = ctx.ajustes.inclinacion === false || ctx.ajustes.tranquilo; if (quieto) blanco = 1; else { rueda = 1; lado = est.vx > .5 ? -1 : est.vx < -.5 ? 1 : lado; }
    ctx.M?.cortes?.reinicia?.(est); ctx.destellos?.limpia?.(); RI.voltea(est); fuerza = 0; plano = 1e9; espejo(est, 1);
  }

  let fresco = false; const yo = {
    listo,
    /* Lo pesado de la llegada, hecho desde antes: reflejos, sombra y la malla del primer tramo. */
    async adelanta(paso) { L.hora(0); entorno(true); await paso(true); const m = puestos[0]; m.geometry = geo.get(de(T[zona.entrada])); m.position.set(0, 0, 0); m.visible = true; sombra(); fresco = true; },
    ve(si) {
      dentro = si; raiz.visible = si; RI.ve(si); EF.ve(si); SO.ve(si); const m = ctx.mundo, G = ctx.M?.puerta?.G;
      if (si) { cam.far = 1500; cam.updateProjectionMatrix(); Object.assign(m, { piso: () => plano, fuerza: () => cal === 'baja' ? 0 : fuerza, espejo: e => EF.espejo(e), destello }); if (G) raiz.add(G); km = -1; nueva = true; if (ENV) { escena.environment = ENV.texture; viste(ENV.texture); } }
      else { if (G) escena.add(G); viste(null); rueda = blanco = 0; EF.vela(0); }
    },
    reinicia(est) { if (!est?.inf || est.cor === undefined || !est.cor) return; volt(est); km = -1; rueda = blanco = 0; CI.reinicia(); RI.reinicia(est); EF.reinicia(est); pone(est); plano = 1e9; espejo(est, 1); fuerza = 1; },
    evento(ev, est) {
      if (!dentro) return; const k = ev[0];
      if (k === 'voltea') voltea(est); else if (k === 'tramo') pone(est); else if (k === 'zona') yo.reinicia(est); else if (k === 'revive') { volt(est); rueda = 0; RI.reinicia(est); }
      if (k === 'devuelve' || k === 'chispa') destello(ev[1], ev[2], ev[3], [1, .6, .25], 5);
      EF.evento(ev, est); RI.evento(ev, est); SO.evento(ev, est);
    },
    cuadro(est, dt, a) {
      if (!dentro || !est.cor) return; if (nueva) { nueva = false; yo.reinicia(est); } const m = est.inf.metros - zona.desde; U.uT.value = (U.uT.value + dt) % 3600;
      if (km < 0 || Math.abs(m - km) > 60) { const de = km < 0; km = m; L.hora(m); if (de || m - (antes.s ?? -1e9) > 180) { antes.s = m; sombra(); } if (de && fresco && m < 120) antes.e = m; else if (de || m - (antes.e ?? -1e9) > 420) { antes.e = m; entorno(); } fresco = false; }
      // la vista que rueda: al dar la vuelta la imagen queda como estaba y gira hasta enderezarse
      if (rueda > 0) { rueda = Math.max(0, rueda - dt / RUEDA); const q = rueda, s = q * q * (3 - 2 * q); cam.rotateZ(Math.PI * s * lado); const h = est.h * .5; cam.position.y += (h * 2 - 3.24) * -s; cam.updateMatrixWorld(true); }
      if (blanco > 0) blanco = Math.max(0, blanco - dt * 3.2); EF.vela(blanco * .85);
      const w = U.uVolt.value, c = cam.position; if (w.z > .5) U.uOjoD.value.set(w.x - c.x, w.y - c.y, c.z); else U.uOjoD.value.copy(c);
      U.uApaga.value = est.inf.zn > 0 ? Math.min(-.001, est.inf.sombra) : 0; for (const v of U.uDesC.value) v.multiplyScalar(Math.exp(-dt * 11));
      const p = est.inf.puestos.find(q => q.n === est.inf.n); CI.cuadro(U.uOjoD.value, p ? p.y : 0); U.uMar.value += ((p ? p.y : 0) - 34 - U.uMar.value) * Math.min(1, dt * .5); espejo(est, dt); U.uPlano.value = plano; RI.cuadro(est, dt, a); EF.cuadro(est, dt, a, RI); SO.cuadro(est, dt);
    },
    calidad(c) { cal = c; const d = { baja: 0, media: 1, alta: 2 }[c]; if (mat.defines.CAL !== d) { mat.defines.CAL = d; mat.needsUpdate = true; } RI.calidad(c); },
    calienta(si) { if (!dentro) return; RI.calienta(si); EF.calienta(si); },
    suelta() { CI.suelta(); EF.suelta(); RI.suelta(); for (const c of suelta) c.dispose?.(); ENV?.dispose(); pmrem?.dispose(); escena.remove(raiz); }, partes: { U, raiz, L },
  };
  function destello(x, y, z, c, f) { const i = U.uDesC.value[0].lengthSq() > U.uDesC.value[1].lengthSq() ? 1 : 0; U.uDesP.value[i].set(x, y, z, 7 + f * .4); U.uDesC.value[i].set(c[0] * f, c[1] * f, c[2] * f); }
  return yo;
}
