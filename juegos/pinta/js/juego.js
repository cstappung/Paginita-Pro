/* La Pinta — la pantalla. @controles: tactil raton teclado
   Suelta (`index.html`) es la práctica contra bots, con el árbitro aquí.
   Con `?modo=online` va dentro de la sala: manda el registro (lo trae el
   cartero, src/juegos/pinta.js) y aquí cada uno mueve su mono, avisa a quién
   pintó y publica dónde está. Quien dirige (el primer asiento presente)
   lleva además el reloj de la ronda. */
import * as THREE from '../../hero/vendor/three-0.160.0/three.module.min.js';
import { creaTiti, PANUELOS } from './titi.js?v=pinta-1';
import { pintaMapa } from './escena.js?v=pinta-1';
import { suena, despierta } from './sonido.js?v=pinta-1';
const M = window.PintaMotor, K = window.PintaMapas, $ = id => document.getElementById(id);
const ONLINE = new URLSearchParams(location.search).get('modo') === 'online';
const TINTAS = ['#ff3d81', '#25c26e', '#ff8a1f', '#8b5cf6', '#12b5cb', '#ffd21f'];
const ESPERA = 5, PAUSA = 4, SECA = 1.6, INMUNE = 2.5, MODOS = { mancha: 'Cada pintado ayuda a pintar al resto. Aguanta limpio hasta el final.', lleva: 'Solo uno lleva la pintura: toca a otro para pasársela.' };
const TACTIL = matchMedia('(pointer:coarse)').matches;

const render = new THREE.WebGLRenderer({ canvas: $('lienzo'), antialias: true, powerPreference: 'high-performance' });
render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFSoftShadowMap; render.xr.enabled = true; render.xr.setReferenceSpaceType('local');
const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(80, 1, 0.05, 400), rig = new THREE.Group(); rig.add(cam); escena.add(rig);
function mide() { if (render.xr.isPresenting) return; render.setPixelRatio(Math.min(devicePixelRatio || 1, TACTIL ? 1.5 : 2)); render.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 92 : 78; cam.updateProjectionMatrix(); }
addEventListener('resize', mide); mide();

let mapa = null, mundo = null, pintado3d = null, nodos = null;
let J = new Map(), YO = ONLINE ? '' : 'yo', cfg = null, est = null, mirando = false, sigo = '';
let ronda = -1, fase = 'menu', crono = 0, reloj = 0, tinta = TINTAS[0], cuentaDicha = 0, tiempoAvisado = -1, vivo = {}, soyDir = false, rnd = Math.random, T = 0;
const inmune = new Map(), seco = new Map(), avisado = new Map();

// ---------- entrada ----------
const teclas = new Set(), raton = [false, false], dedo = [false, false, false]; let yaw = 0, pitch = 0, saltar = false, joy = null, mirar = null;
const LIBRE = () => fase !== 'menu' && !$('fin').offsetParent;
addEventListener('keydown', e => { if (e.repeat) return; teclas.add(e.code); if (e.code === 'Space') saltar = true; if (/^(Space|Arrow|Tab)/.test(e.code) && LIBRE()) e.preventDefault(); if (mirando && LIBRE() && /Arrow|Key[AD]|Space/.test(e.code)) otroMono(); });
addEventListener('keyup', e => teclas.delete(e.code)); addEventListener('blur', () => { teclas.clear(); raton[0] = raton[1] = false; });
addEventListener('contextmenu', e => e.preventDefault());
const lienzo = $('lienzo'), preso = () => document.pointerLockElement === lienzo;
function toma() { despierta(); $('entra').hidden = true; if (!TACTIL && lienzo.requestPointerLock) { try { const p = lienzo.requestPointerLock(); p?.catch?.(() => {}); } catch {} } window.focus(); }
lienzo.addEventListener('mousedown', e => { if (TACTIL || !LIBRE()) return; if (mirando) { otroMono(); return; } if (!preso()) { toma(); return; } raton[e.button === 2 ? 1 : 0] = true; });
addEventListener('mouseup', e => { raton[e.button === 2 ? 1 : 0] = false; });
addEventListener('mousemove', e => { if (preso()) gira(e.movementX * 0.0023, e.movementY * 0.0023); });
function gira(x, y) { yaw -= x; pitch = Math.max(-1.45, Math.min(1.45, pitch - y)); }
lienzo.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || !LIBRE()) return; despierta(); if (mirando) return otroMono(); if (e.clientX < innerWidth * 0.42 && !joy) joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; else if (!mirar) mirar = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', e => {
  if (joy?.id === e.pointerId) { joy.dx = Math.max(-1, Math.min(1, (e.clientX - joy.x) / 46)); joy.dy = Math.max(-1, Math.min(1, (e.clientY - joy.y) / 46)); $('palanca').firstElementChild.style.transform = `translate(${joy.dx * 34}px,${joy.dy * 34}px)`; }
  else if (mirar?.id === e.pointerId) { gira((e.clientX - mirar.x) * 0.0062, (e.clientY - mirar.y) * 0.0062); mirar.x = e.clientX; mirar.y = e.clientY; }
});
const suelta = e => { if (joy?.id === e.pointerId) { joy = null; $('palanca').firstElementChild.style.transform = ''; } if (mirar?.id === e.pointerId) mirar = null; };
addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
// Un dedo sobre un botón de mano también gira la vista: así se trepa con un solo pulgar.
['tI', 'tD', 'tS'].forEach((id, i) => { const b = $(id); let x = 0, y = 0;
  b.addEventListener('pointerdown', e => { e.preventDefault(); despierta(); b.setPointerCapture(e.pointerId); dedo[i] = true; b.classList.add('on'); if (i === 2) saltar = true; x = e.clientX; y = e.clientY; });
  b.addEventListener('pointermove', e => { if (dedo[i]) { gira((e.clientX - x) * 0.0062, (e.clientY - y) * 0.0062); x = e.clientX; y = e.clientY; } });
  for (const k of ['pointerup', 'pointercancel']) b.addEventListener(k, () => { dedo[i] = false; b.classList.remove('on'); }); });
if (window.Mando) Mando.configura({ stick: { izq: 'KeyA', der: 'KeyD', arriba: 'KeyW', abajo: 'KeyS' }, botones: { a: 'Space', lb: 'KeyQ', rb: 'KeyE' }, menu: () => !LIBRE(), inicio: '#jugar', zonas: [{ sel: '#ayuda' }],
  pistas: [['stickL', 'correr'], ['stickR', 'mirar'], ['lt', 'mano izquierda'], ['rt', 'mano derecha'], ['a', 'saltar']] });
function entrada(dt) {
  const t = c => teclas.has(c) ? 1 : 0, st = window.Mando?.conectado?.() ? Mando.estado() : null;
  if (st) gira(st.ejes.rx * Math.abs(st.ejes.rx) * 3.4 * dt, st.ejes.ry * Math.abs(st.ejes.ry) * 2.6 * dt);
  const e = { fx: t('KeyD') + t('ArrowRight') - t('KeyA') - t('ArrowLeft') + (joy ? joy.dx : 0), fz: t('KeyW') + t('ArrowUp') - t('KeyS') - t('ArrowDown') - (joy ? joy.dy : 0),
    yaw, pitch, salto: saltar, mano: [raton[0] || dedo[0] || !!t('KeyQ') || !!(st && st.b.lt > 0.3), raton[1] || dedo[1] || !!t('KeyE') || !!(st && st.b.rt > 0.3)] };
  saltar = false; return e;
}

// ---------- realidad virtual ----------
const controles = [render.xr.getController(0), render.xr.getController(1)], palmas = [null, null], VR = { on: false, cab: null, giro: 0, listo: false };
controles.forEach(c => { c.addEventListener('connected', e => { c.userData.f = e.data; }); c.addEventListener('disconnected', () => { c.userData.f = null; }); rig.add(c); });
const letrero = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const t = new THREE.CanvasTexture(c), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.position.set(0, 0.32, -1.5); s.scale.set(0.9, 0.225, 1); s.visible = false; cam.add(s); let antes = '';
  return { s, di(x) { if (x === antes) return; antes = x; const g = c.getContext('2d'); g.clearRect(0, 0, 512, 128); g.font = '900 44px "Trebuchet MS",sans-serif'; g.textAlign = 'center'; g.lineWidth = 9; g.strokeStyle = '#2b2140'; g.fillStyle = '#fff'; x.split('\n').forEach((l, i) => { g.strokeText(l, 256, 48 + i * 52, 500); g.fillText(l, 256, 48 + i * 52, 500); }); t.needsUpdate = true; } }; })();
navigator.xr?.isSessionSupported?.('immersive-vr').then(si => { $('vr').hidden = $('vr2').hidden = !si; }).catch(() => {});
async function entraVR() {
  despierta();
  try {
    const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
    s.addEventListener('end', () => { VR.on = false; VR.cab = null; letrero.s.visible = false; cam.position.set(0, 0, 0); cam.rotation.set(0, 0, 0); mide(); });
    await render.xr.setSession(s); VR.on = true; VR.cab = null; letrero.s.visible = true; $('entra').hidden = true;
    if (!ONLINE && fase === 'menu') empiezaPractica();
  } catch (e) { console.warn('[pinta] VR', e); aviso('No se pudo entrar en VR', '', 2.5); }
}
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YXZ'), EJE = new THREE.Vector3(0, 1, 0);
function pasoVR(j, dt, marco) {
  const pose = marco?.getViewerPose(render.xr.getReferenceSpace()); if (!pose) return [];
  const p = pose.transform.position, o = pose.transform.orientation;
  for (const c of controles) { const f = c.userData.f; if (f?.handedness !== 'right') continue; const x = f.gamepad?.axes?.[2] || 0; if (Math.abs(x) < 0.4) VR.giro = 0; else if (Math.abs(x) > 0.7 && !VR.giro) { VR.giro = 1; yaw -= Math.sign(x) * Math.PI / 6; } }
  // La cabeza de verdad se mueve: el cuerpo la sigue, para que el mundo no se corra bajo los ojos.
  if (VR.cab) { _v.set(p.x - VR.cab[0], p.y - VR.cab[1], p.z - VR.cab[2]).applyAxisAngle(EJE, yaw); M.desplaza(mundo, j, _v.x, 0, _v.z); }
  VR.cab = [p.x, p.y, p.z];
  _q.set(o.x, o.y, o.z, o.w); _e.setFromQuaternion(_q); j.yaw = yaw + _e.y; j.pitch = _e.x;
  const of = [0, 1].map(i => { const l = i ? 1 : -1; return [Math.cos(j.yaw) * l * 0.3, -0.1, -Math.sin(j.yaw) * l * 0.3]; }); palmas[0] = palmas[1] = null;
  for (const c of controles) { const i = c.userData.f?.handedness === 'right' ? 1 : c.userData.f?.handedness === 'left' ? 0 : -1; if (i < 0 || !c.visible) continue; palmas[i] = c; _v.copy(c.position).sub(new THREE.Vector3(p.x, p.y, p.z)).multiplyScalar(1.25).applyAxisAngle(EJE, yaw); of[i] = [_v.x, _v.y + M.C.OJO, _v.z]; }
  const s = M.pasoVR(mundo, j, of, dt, { quieto: quieto(YO), pintado: esPintado(YO) });
  for (const x of s) if (x.e === 'agarra') palmas[x.i]?.userData.f?.gamepad?.hapticActuators?.[0]?.pulse?.(0.5, 45);
  for (let i = 0; i < 2; i++) if (palmas[i]) { j.m[i].q = (j.m[i].q || new THREE.Quaternion()).setFromAxisAngle(EJE, yaw).multiply(palmas[i].quaternion); }
  rig.rotation.y = yaw; _v.set(p.x, p.y, p.z).applyAxisAngle(EJE, yaw); rig.position.set(j.x - _v.x, j.y + M.C.OJO - _v.y, j.z - _v.z);
  return s;
}

// ---------- huellas, gotas y nombres ----------
const manoTx = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; const o = (x, y, a, b, r) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); }; o(32, 41, 14, 13, 0); o(17, 23, 4.5, 11, -0.35); o(27, 16, 4.5, 12, -0.1); o(38, 16, 4.5, 12, 0.12); o(48, 24, 4.5, 11, 0.4); o(14, 42, 9, 4.5, 0.6); o(50, 59, 3, 4, 0); return new THREE.CanvasTexture(c); })();
const huellas = [], planoH = new THREE.PlaneGeometry(0.36, 0.36), matH = new Map(); let nh = 0;
function huella(x, y, z, n) {
  if (!matH.has(tinta)) matH.set(tinta, new THREE.MeshBasicMaterial({ map: manoTx, color: tinta, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
  let o = huellas[nh]; if (!o) { o = huellas[nh] = new THREE.Mesh(planoH, matH.get(tinta)); escena.add(o); } nh = (nh + 1) % 170;
  o.material = matH.get(tinta); o.visible = true; o.position.set(x + n[0] * 0.012, y + n[1] * 0.012, z + n[2] * 0.012); _v.set(n[0], n[1], n[2]); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), _v); o.rotateZ(Math.random() * 6.3);
}
const gotas = Array.from({ length: 70 }, () => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshBasicMaterial({ color: '#fff' })); o.visible = false; escena.add(o); return { o, v: new THREE.Vector3(), t: 0 }; }); let ng = 0;
function salpica(x, y, z, n = 26) { for (let i = 0; i < n; i++) { const g = gotas[ng = (ng + 1) % 70]; g.t = 0.9; g.o.visible = true; g.o.material.color.set(tinta); g.o.position.set(x, y, z); g.v.set(Math.random() - 0.5, Math.random() * 0.9, Math.random() - 0.5).multiplyScalar(9); } }
function rotulo(txt, col) { const c = document.createElement('canvas'); c.width = 256; c.height = 56; const g = c.getContext('2d'); g.font = '800 30px "Trebuchet MS",sans-serif'; g.textAlign = 'center'; g.lineWidth = 7; g.strokeStyle = '#2b2140'; g.strokeText(txt, 128, 38, 246); g.fillStyle = col; g.fillText(txt, 128, 38, 246); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true })); s.scale.set(1.25, 0.273, 1); escena.add(s); return s; }
const sombraM = new THREE.MeshBasicMaterial({ color: '#1d1626', transparent: true, opacity: 0.32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), sombraG = new THREE.CircleGeometry(0.34, 18);

// ---------- los monos ----------
function creaJugador(id, nombre, orden, bot) {
  const propio = id === YO && !mirando, x = { id, nombre, orden, bot, j: M.creaMono(0, 1, 0), v: creaTiti(escena, orden, { propio }), pintado: false, meta: null, ver: propio || !!bot, apoyo: [false, false], rot: propio ? null : rotulo(nombre, '#fff'), som: new THREE.Mesh(sombraG, sombraM) };
  x.som.rotation.x = -Math.PI / 2; escena.add(x.som); x.j.lado = 0; J.set(id, x); return x;
}
function vaciaJugadores() { for (const x of J.values()) { x.v.quita(); escena.remove(x.som); if (x.rot) { escena.remove(x.rot); x.rot.material.map.dispose(); } } J.clear(); }
const esPintado = id => !!J.get(id)?.pintado, quieto = id => fase === 'pausa' || (esPintado(id) && (fase === 'cuenta' || (seco.get(id) || 0) > T));
function cargaMapa(id) { if (mapa?.id === id) return; pintado3d?.quita(); mapa = K.mapa(id); mundo = M.creaMundo(mapa); nodos = null; pintado3d = pintaMapa(escena, mapa); render.shadowMap.autoUpdate = false; render.shadowMap.needsUpdate = true; }

// ---------- rondas ----------
function ponPintados(lista, sucesos) {
  for (const x of J.values()) {
    const p = lista.includes(x.id);
    if (p !== x.pintado && sucesos) {
      if (p) { seco.set(x.id, T + SECA); suena.pintura(lejosDe(x.j)); salpica(x.j.x, x.j.y, x.j.z); if (x.id === YO) { document.body.style.setProperty('--pinta', tinta); fogonazo = 1; aviso(cfg.variante === 'lleva' ? '¡Tú la llevas!' : '¡Te pintaron!', 'Ahora pinta tú a los demás', 2); } else if (x.rot) aviso(cfg.variante === 'lleva' ? x.nombre + ' la lleva' : 'Pintaron a ' + x.nombre, '', 1.6); }
      else { inmune.set(x.id, T + INMUNE); if (x.id === YO) aviso('¡Libre! Corre', '', 1.4); }
      if (x.bot) { x.j.arco = null; x.j.nodo = null; x.j.pausa = 0.3; }
    }
    x.pintado = p; x.v.pinta(p ? tinta : null);
  }
}
let fogonazo = 0;
function iniciaRonda(n) {
  ronda = n; tinta = TINTAS[n % TINTAS.length]; fase = 'cuenta'; crono = ESPERA; cuentaDicha = 0; reloj = cfg.tiempo; tiempoAvisado = -1; seco.clear(); inmune.clear(); avisado.clear(); VR.cab = null;
  for (const o of huellas) o.visible = false; document.body.style.setProperty('--pinta', tinta);
  ponPintados(est.pintados, false);
  const n0 = mapa.salidas.length; let k = 0;
  for (const x of [...J.values()].sort((a, b) => a.orden - b.orden)) {
    const s = mapa.salidas[x.pintado ? 0 : 1 + (k++ * 3 + n * 2) % (n0 - 1)], g = Math.atan2(s[0], s[2]);   // los limpios repartidos; la pintura, al medio
    if (x.id === YO || x.bot) { const l = x.j.lado; x.j = M.creaMono(s[0], s[1], s[2], x.pintado ? 0 : g); x.j.lado = l; x.j.nodo = null; if (x.id === YO) { yaw = x.j.yaw; pitch = 0; } for (let i = 0; i < 2; i++) { const p = M.reposo(x.j, i, 0); [x.j.m[i].x, x.j.m[i].y, x.j.m[i].z] = p; } }
  }
  const mio = J.get(YO);
  aviso(mirando || !mio ? `Ronda ${n + 1} de ${cfg.rondas}` : mio.pintado ? 'Tú llevas la pintura' : '¡Arranca!', mirando || !mio ? '' : mio.pintado ? 'Sales en 5 segundos: mira hacia dónde huyen' : `Ronda ${n + 1} de ${cfg.rondas}: la pintura sale en 5 segundos`, 3);
  tabla();
}
function acabaRonda(antes) { fase = 'pausa'; crono = PAUSA; const l = antes.filter(u => J.has(u)).map(u => J.get(u).nombre); const gano = antes.includes(YO); suena.ronda(gano || mirando); aviso(l.length ? 'Fin de la ronda' : '¡Todos pintados!', l.length ? 'Limpios: ' + l.join(', ') : '', 3.4); }
const limpios = () => [...J.values()].filter(x => !x.pintado && !(est.fuera || []).includes(x.id)).map(x => x.id);
function llegaEstado(nuevo) {                                // el árbitro (registro o práctica) dijo algo
  const primera = !est; est = nuevo; if (!cfg || !mapa) return;
  if (primera || ronda < 0) return iniciaRonda(est.ronda);
  if (est.fin) { if (fase !== 'fin') { acabaRonda(limpios()); fase = 'fin'; if (!ONLINE) setTimeout(muestraFin, 1800); } tabla(); return; }
  if (est.ronda !== ronda) { if (fase !== 'pausa') { if (est.motivoAnterior === 'todos') { for (const x of J.values()) { if (!x.pintado) { suena.pintura(lejosDe(x.j)); salpica(x.j.x, x.j.y, x.j.z); } } ponPintados([...J.keys()], false); } acabaRonda(limpios()); } }
  else if (fase !== 'pausa') ponPintados(est.pintados, true);
  tabla();
}
/* El árbitro de la práctica: las mismas cuentas que `redPinta` en motor.js. */
let ref = null;
const arbitro = {
  nuevo() { const ids = [...J.keys()], o = [...ids]; for (let i = o.length - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; } ref = { o, r: 0, p: [o[0]], pts: Object.fromEntries(ids.map(u => [u, 0])), m: '', fin: false }; },
  est: () => ({ ronda: ref.r, pintados: [...ref.p], puntos: { ...ref.pts }, fuera: [], fin: ref.fin, motivoAnterior: ref.m }),
  pinta(a, b) { if (!ref.p.includes(a) || ref.p.includes(b)) return; if (cfg.variante === 'lleva') { ref.p = [b]; ref.pts[a]++; } else { ref.p.push(b); ref.pts[a] += 2; for (const u of ref.o) if (!ref.p.includes(u)) ref.pts[u]++; if (ref.p.length >= ref.o.length) return this.sigue('todos'); } llegaEstado(this.est()); },
  sigue(m) { if (m === 'tiempo') for (const u of ref.o) if (!ref.p.includes(u)) ref.pts[u] += 3; ref.m = m; if (ref.r + 1 >= cfg.rondas) ref.fin = true; else { ref.r++; ref.p = [ref.o[ref.r % ref.o.length]]; } llegaEstado(this.est()); }
};
function pinto(a, b) {
  if (!ONLINE) return arbitro.pinta(a, b);
  if ((avisado.get(b) || 0) > T) return; avisado.set(b, T + 0.9); manda('pinta', { a: b, r: ronda });
}
function seTocan() {
  if (fase !== 'juego') return;
  for (const a of J.values()) {
    if (!a.pintado || !a.ver || quieto(a.id) || (ONLINE && a.id !== YO)) continue;
    for (const b of J.values()) if (a.pintado && !b.pintado && b.ver && (inmune.get(b.id) || 0) < T && !(est.fuera || []).includes(b.id) && M.toca(a.j, b.j)) { pinto(a.id, b.id); if (cfg.variante === 'lleva') return; }
  }
}

// ---------- la sala ----------
const manda = (tipo, d = {}) => parent !== window && parent.postMessage({ canal: 'pinta-hijo', tipo, ...d }, location.origin);
const num = v => Number.isFinite(+v) ? Math.max(-60, Math.min(60, +v)) : 0, r2 = v => Math.round(v * 100) / 100;
addEventListener('message', e => {
  if (!ONLINE || e.source !== parent || e.origin !== location.origin || e.data?.canal !== 'pinta-padre') return; const d = e.data;
  if (d.tipo === 'config') {
    YO = d.yo; mirando = !!d.mirando; cfg = { variante: d.variante, rondas: d.rondas, tiempo: d.tiempo, mapa: d.mapa }; cargaMapa(d.mapa); vaciaJugadores();
    for (const x of d.jugadores) creaJugador(x.uid, String(x.nombre).slice(0, 24), x.orden, false);
    $('arriba').hidden = $('tabla').hidden = false; $('tactil').hidden = !TACTIL || mirando; $('ayuda').hidden = TACTIL || mirando; $('entra').hidden = mirando || TACTIL && navigator.userActivation?.hasBeenActive; if (mirando) { $('mira').hidden = true; otroMono(); }
    if (est) { const s = est; est = null; llegaEstado(s); }
  } else if (d.tipo === 'marcador') llegaEstado(d.est);
  else if (d.tipo === 'vivo') { vivo = d.v || {}; for (const x of J.values()) { if (x.id === YO) continue; const v = vivo[x.id]; if (!v || !Array.isArray(v.p) || !Array.isArray(v.m)) { x.ver = false; continue; } if (v.r !== ronda) continue; if (!x.ver) { x.salta = true; x.ver = true; } x.meta = v; } }
});
let pub = 0;
function publica(dt) {
  if (!ONLINE || !cfg) return; const pres = [...J.values()].filter(x => !(est?.fuera || []).includes(x.id) && (x.id === YO || vivo[x.id])).sort((a, b) => a.orden - b.orden); soyDir = !mirando && pres[0]?.id === YO;
  const dir = pres[0]; if (!soyDir && dir && vivo[dir.id]?.r === ronda && Number.isFinite(vivo[dir.id].t) && fase === 'juego') reloj += (vivo[dir.id].t - reloj) * 0.2;
  pub += dt; if (mirando || pub < 0.05) return; pub = 0; const j = J.get(YO)?.j; if (!j || fase === 'pausa') return;
  const e = { r: ronda, p: [r2(j.x), r2(j.y), r2(j.z)], y: r2(j.yaw % (Math.PI * 2)), h: r2(j.pitch), m: j.m.flatMap(m => [r2(m.x), r2(m.y), r2(m.z), m.a ? 1 : 0]) }; if (soyDir && fase === 'juego') e.t = r2(reloj); manda('estado', { e });
}
function mueveRemoto(x, dt) {
  const v = x.meta, j = x.j; if (!v) return; const k = x.salta ? 1 : 1 - Math.exp(-dt * 16), ax = j.x, ay = j.y, az = j.z; x.salta = false;
  j.x += (num(v.p[0]) - j.x) * k; j.y += (num(v.p[1]) - j.y) * k; j.z += (num(v.p[2]) - j.z) * k; j.vx = (j.x - ax) / dt; j.vy = (j.y - ay) / dt; j.vz = (j.z - az) / dt;
  const g = num(v.y) - j.yaw; j.yaw += Math.atan2(Math.sin(g), Math.cos(g)) * k; j.pitch += (num(v.h) - j.pitch) * k;
  for (let i = 0; i < 2; i++) { const m = j.m[i], o = i * 4; m.x += (num(v.m[o]) - m.x) * k; m.y += (num(v.m[o + 1]) - m.y) * k; m.z += (num(v.m[o + 2]) - m.z) * k; m.a = !!v.m[o + 3]; }
}

// ---------- lo que se ve encima ----------
let tAviso = 0; function aviso(t, s, d) { const a = $('aviso'); a.textContent = t; if (s) { const x = document.createElement('small'); x.textContent = s; a.append(x); } a.classList.add('ver'); tAviso = d; letrero.di(t + (s ? '\n' + s : '')); }
function filas(ol) { ol.textContent = ''; for (const x of [...J.values()].sort((a, b) => (est.puntos[b.id] || 0) - (est.puntos[a.id] || 0) || a.orden - b.orden)) { const li = document.createElement('li'), n = document.createElement('span'), i = document.createElement('i'), p = document.createElement('b'); i.style.background = x.pintado ? tinta : PANUELOS[x.orden % PANUELOS.length]; n.append(i, x.nombre); p.textContent = est.puntos[x.id] || 0; li.append(n, p); if (x.id === YO) li.className = 'yo'; if ((est.fuera || []).includes(x.id)) li.className += ' fuera'; ol.append(li); } }
const tabla = () => { if (est) filas($('tabla')); };
function muestraFin() { if (!ref?.fin || fase !== 'fin') return; const m = Math.max(...Object.values(est.puntos)), g = [...J.values()].filter(x => est.puntos[x.id] === m); $('finTit').textContent = g.length > 1 ? 'Empate arriba' : g[0].id === YO ? '¡Ganaste!' : 'Ganó ' + g[0].nombre; filas($('finTabla')); $('fin').hidden = false; document.exitPointerLock?.(); if (VR.on) setTimeout(empiezaPractica, 4000); }
const lejosDe = j => { cam.getWorldPosition(_v); return Math.hypot(_v.x - j.x, _v.y - j.y, _v.z - j.z); };
function otroMono() { const l = [...J.keys()]; sigo = l[(l.indexOf(sigo) + 1) % l.length]; }
let latido = 0, textoR = '';
function interfaz(dt) {
  if (tAviso > 0 && (tAviso -= dt) <= 0) $('aviso').classList.remove('ver');
  const s = Math.max(0, Math.ceil(fase === 'cuenta' ? crono : reloj)), t = fase === 'cuenta' ? String(s) : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, yo = J.get(YO), n = limpios().length, e = fase === 'pausa' || fase === 'fin' ? '' : yo && !mirando ? (yo.pintado ? 'Píntalos' : 'Escapa') + (cfg.variante === 'mancha' ? ` · ${n} limpio${n === 1 ? '' : 's'}` : '') : `${n} limpios`;
  if (t + e !== textoR) { textoR = t + e; $('reloj').textContent = t; $('estado').textContent = e; $('estado').style.color = yo?.pintado ? tinta : ''; }
  if (VR.on && tAviso <= 0) letrero.di(t + (e ? '\n' + e : ''));
  // El latido: suena, y también se ve en los bordes para quien juega sin sonido.
  let d = 99; if (yo && !yo.pintado && !mirando && fase === 'juego') for (const x of J.values()) if (x.pintado && x.ver) d = Math.min(d, Math.hypot(x.j.x - yo.j.x, x.j.y - yo.j.y, x.j.z - yo.j.z));
  const k = Math.max(0, 1 - d / 11); latido -= dt; if (k > 0 && latido <= 0) { suena.latido(0.3 + k * 0.7); latido = 1.05 - k * 0.6; }
  fogonazo = Math.max(0, fogonazo - dt * 0.8); $('borde').style.opacity = Math.max(fogonazo, k * (0.35 + 0.35 * Math.max(0, latido))).toFixed(2);
}

// ---------- el cuadro ----------
const rayoSuelo = j => mundo.rayo(j.x, j.y - 0.3, j.z, 0, -1, 0, 9);
function oye(x, suc) { const d = x.id === YO ? 0 : lejosDe(x.j); for (const s of suc) { if (s.e === 'agarra') { suena.palma(d, /zinc|metal|container/.test(mundo.cerca(s.x, s.y, s.z, 0.4).s?.k || '')); if (x.pintado) huella(s.x, s.y, s.z, s.n); } else if (s.e === 'pisa') { suena.pisa(d); if (x.pintado) { const h = rayoSuelo(x.j); if (h && h.l < 0.4) huella(h.x + (s.i ? 0.16 : -0.16), h.y, h.z, h.n); } } else if (s.e === 'lanza' || s.e === 'salta') suena.lanza(d); else if (s.e === 'cae') suena.cae(d, s.f); else if (s.e === 'resbala') suena.resbala(); } }
function paso(dt, marco) {
  T += dt;
  if (fase === 'cuenta') { crono -= dt; const c = Math.ceil(crono); if (c !== cuentaDicha && c <= 3) { cuentaDicha = c; suena.cuenta(c <= 0); } if (crono <= 0) { fase = 'juego'; if (!esPintado(YO) || mirando) aviso('¡Salió la pintura!', '', 1.3); else aviso('¡Ya!', '', 0.9); } }
  else if (fase === 'pausa') { crono -= dt; if (crono <= 0) { iniciaRonda(est.ronda); } }
  else if (fase === 'juego') { reloj -= dt; if (reloj <= 0) { if (!ONLINE) { arbitro.sigue('tiempo'); return; } if (!mirando && tiempoAvisado !== ronda && (soyDir || reloj < -4)) { tiempoAvisado = ronda; manda('tiempo', { r: ronda }); } } }
  const yo = J.get(YO);
  if (yo && !mirando) {
    if (VR.on) { if (marco) oye(yo, pasoVR(yo.j, dt, marco)); }
    else { const e = entrada(dt); e.quieto = quieto(YO); e.pintado = yo.pintado; oye(yo, M.paso(mundo, yo.j, e, dt)); }
  }
  let otros = null;
  for (const x of J.values()) {
    if (x.id === YO) continue;
    if (x.bot) { if (fase === 'fin') continue; otros = [...J.values()].filter(o => o !== x).map(o => ({ x: o.j.x, y: o.j.y, z: o.j.z, pintado: o.pintado })); x.j.pintado = x.pintado; x.j.quieto = quieto(x.id); oye(x, M.pasoBot(mundo, nodos, x.j, otros, dt, cfg.nivel, rnd)); if (!x.pintado && rnd() < dt * 0.05) suena.chilla(lejosDe(x.j)); }
    else { const a = x.j.m.map(m => m.a); mueveRemoto(x, dt); x.j.m.forEach((m, i) => { if (m.a && !a[i]) { const c = mundo.cerca(m.x, m.y, m.z, 0.35); if (c.s) oye(x, [{ e: 'agarra', x: m.x - c.n[0] * c.d, y: m.y - c.n[1] * c.d, z: m.z - c.n[2] * c.d, n: c.n }]); } }); }
  }
  seTocan();
}
let antes = 0, acum = 0;
function cuadro(ahora, marco) {
  const dt = Math.min(0.1, Math.max(0, (ahora - antes) / 1000)); antes = ahora;
  if (fase === 'menu' || !mundo) { if (mapa) { const a = ahora * 0.00006; rig.position.set(Math.sin(a) * 17, 11, Math.cos(a) * 17); cam.rotation.set(-0.42, a, 0, 'YXZ'); } render.render(escena, cam); return; }
  if (VR.on) paso(Math.min(0.034, Math.max(0.004, dt)), marco);
  else { acum = Math.min(0.1, acum + dt); while (acum >= 1 / 60) { acum -= 1 / 60; paso(1 / 60); if (fase === 'menu') break; } }
  const yo = J.get(YO), propio = yo && !mirando;
  for (const x of J.values()) {
    const fuera = (est?.fuera || []).includes(x.id), ver = x.ver && !fuera; x.v.pon(x.j, T + x.orden, ver); x.som.visible = ver;
    if (ver) { const h = rayoSuelo(x.j); x.som.visible = !!h; if (h) { x.som.position.set(x.j.x, h.y + 0.02, x.j.z); const e = Math.max(0.35, 1 - h.l * 0.13); x.som.scale.set(e, e, 1); } }
    if (x.rot) { x.rot.visible = ver && lejosDe(x.j) < 14; x.rot.position.set(x.j.x, x.j.y + 0.85, x.j.z); }
  }
  for (const g of gotas) if (g.t > 0) { g.t -= dt; g.v.y -= 16 * dt; g.o.position.addScaledVector(g.v, dt); g.o.scale.setScalar(Math.max(0.01, g.t)); g.o.visible = g.t > 0; }
  if (propio && !VR.on) { rig.position.set(yo.j.x, yo.j.y + M.C.OJO, yo.j.z); rig.rotation.y = 0; cam.position.set(0, 0, 0); cam.rotation.set(pitch, yaw, 0, 'YXZ'); const d = M.mirada({ yaw, pitch }); $('mira').classList.toggle('alcanza', !!mundo.rayo(yo.j.x, yo.j.y + M.C.OJO, yo.j.z, d[0], d[1], d[2], M.C.ALCANCE)); }
  else if (mirando) { const o = J.get(sigo) || [...J.values()][0]; if (o) { const s = Math.sin(o.j.yaw), c = Math.cos(o.j.yaw), h = mundo.rayo(o.j.x, o.j.y + 0.5, o.j.z, s * 0.91, 0.41, c * 0.91, 3.6), l = h ? Math.max(0.6, h.l - 0.25) : 3.4; rig.position.lerp(_v.set(o.j.x + s * 0.91 * l, o.j.y + 0.5 + 0.41 * l, o.j.z + c * 0.91 * l), Math.min(1, dt * 7)); cam.position.set(0, 0, 0); cam.lookAt(o.j.x, o.j.y + 0.3, o.j.z); } }
  interfaz(dt); publica(dt); render.render(escena, cam);
}
render.setAnimationLoop(cuadro);

// ---------- la práctica ----------
const ops = { mapa: 'cerro', variante: 'mancha', bots: '5', nivel: '1' }; try { Object.assign(ops, JSON.parse(localStorage.getItem('pinta.ops') || '{}')); } catch {}
function pintaOps() { document.querySelectorAll('[data-op]').forEach(f => f.querySelectorAll('button').forEach(b => { const si = b.dataset.v === ops[f.dataset.op]; b.classList.toggle('sel', si); b.setAttribute('aria-pressed', si); })); $('notaModo').textContent = MODOS[ops.variante] || ''; }
const BOTS = ['Copihue', 'Maqui', 'Piure', 'Chirimoya', 'Lúcuma', 'Cochayuyo', 'Pehuén'];
function empiezaPractica() {
  $('menu').hidden = $('fin').hidden = true; cfg = { variante: MODOS[ops.variante] ? ops.variante : 'mancha', rondas: 4, tiempo: 90, nivel: +ops.nivel || 0 }; cargaMapa(ops.mapa); nodos = nodos || M.grafo(mundo); vaciaJugadores(); creaJugador('yo', 'Tú', 0, false);
  for (let i = 0; i < Math.min(7, +ops.bots || 5); i++) creaJugador('b' + i, BOTS[i], i + 1, true);
  $('arriba').hidden = $('tabla').hidden = false; $('tactil').hidden = !TACTIL; $('ayuda').hidden = TACTIL; est = null; ronda = -1; arbitro.nuevo(); llegaEstado(arbitro.est()); if (!VR.on) toma();
}
function menu() { fase = 'menu'; est = null; vaciaJugadores(); $('menu').hidden = false; $('fin').hidden = $('arriba').hidden = $('tabla').hidden = $('tactil').hidden = $('ayuda').hidden = true; cam.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); pintaOps(); }
document.querySelectorAll('[data-op]').forEach(f => f.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ops[f.dataset.op] = b.dataset.v; try { localStorage.setItem('pinta.ops', JSON.stringify(ops)); } catch {} pintaOps(); if (f.dataset.op === 'mapa') cargaMapa(ops.mapa); }));
$('jugar').onclick = $('otra').onclick = empiezaPractica; $('alMenu').onclick = menu; $('tomar').onclick = toma; $('vr').onclick = $('vr2').onclick = entraVR;
document.addEventListener('pointerlockchange', () => { if (!preso()) raton[0] = raton[1] = false; if (!preso() && !TACTIL && !mirando && !VR.on && (fase === 'juego' || fase === 'cuenta')) { $('entraTxt').textContent = ONLINE ? 'La partida sigue. Haz clic para volver.' : 'Haz clic para volver al juego.'; $('entra').hidden = false; } });
if (ONLINE) manda('listo'); else { cargaMapa(K.NOMBRES[ops.mapa] ? ops.mapa : 'cerro'); menu(); }
window.__pinta = { get J() { return J; }, get fase() { return fase; }, get est() { return est; }, get reloj() { return reloj; }, mira(y, p) { yaw = y; pitch = p; }, mano(i, v) { raton[i] = v; }, teclas };
