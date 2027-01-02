/* Snake Club 3D — la pantalla.
   Todo lo que decide una partida está en motor.js (tics de 125 ms, siempre la
   misma velocidad); aquí se recogen las jugadas, se suena y se manda dibujar
   a mundo.js. Una jugada se aplica justo antes del tic siguiente y se anota
   como [Δtics, código, origen]: verifica/snaketd.js la rehace con el mismo
   motor, así que nada de lo que pasa aquí puede tocar el estado `E`.

   Dos cámaras (C): desde arriba, donde las flechas son las direcciones del
   mapa, y detrás de la cabeza, donde izquierda y derecha giran respecto de la
   serpiente y ▲ salta. El motor siempre recibe direcciones del mapa. */
import { crearMundo, PIELES } from './mundo.js?v=snaketd-2';

const M = window.SnakeTDMotor, Club = window.Club;
const $ = id => document.getElementById(id), raiz = document.documentElement;
const clamp = (n, a, b) => n < a ? a : n > b ? b : n;
const num = n => Number(n).toLocaleString('es-CL');
// `?repite=1`: la página la abrió la pestaña «Videos» del panel (juegos/club/CLAUDE.md, «Repeticiones»).
const REPITE = /[?&]repite=1(&|$)/.test(location.search);

/* ---------- Guardado ---------- */
const CUENTA = Club && Club.storageKey ? Club.storageKey('').replace(/^\.cuenta\./, '') : 'local';
const clave = k => Club && Club.storageKey ? Club.storageKey(k) : k + '.cuenta.local';
const lee = k => { try { return JSON.parse(localStorage.getItem(clave(k)) || 'null'); } catch { return null; } };
const guarda = (k, v) => { try { localStorage.setItem(clave(k), JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
const p0 = lee('snaketd.progreso') || {};
const prog = {
  mejor: p0.mejor && typeof p0.mejor === 'object' ? p0.mejor : {},
  modo: M.MODOS.includes(p0.modo) ? p0.modo : 'isla', tam: M.TAMANOS.includes(p0.tam) ? p0.tam : 'mediano',
  piel: PIELES[p0.piel] ? p0.piel : 'lima', camara: p0.camara === 'detras' ? 'detras' : 'alto', partidas: Math.max(0, p0.partidas | 0)
};
const categoria = () => `club-snaketd-${prog.modo}-${prog.tam}`;
const mejor = () => Math.max(0, Number(prog.mejor[categoria()]) || 0);
const NOMBRE_MODO = { isla: 'Isla', locura: 'Locura' };
const RAREZA = {
  luna: ['🌙', 'Gravedad lunar', 'Tus saltos llegan altísimo.'],
  fantasma: ['👻', 'Fantasma', 'Puedes atravesar tu cuerpo.'],
  festin: ['🍬', 'Festín', 'Caramelos por todas partes.'],
  terremoto: ['🌋', 'Terremoto', 'Los bloques marcados se van a mover.'],
  meteoros: ['☄️', 'Meteoros', 'Aléjate de los círculos rojos.'],
  rival: ['🐍', 'Rival', 'Enciérrala para reventarla.']
};
const CAUSA = {
  muro: 'Chocaste con un bloque. Salta un paso antes.', arbol: 'Un árbol no se puede saltar.', agua: 'Al agua. Un salto cruza hasta tres casillas.',
  vacio: 'Te caíste de la isla.', mordida: 'Te mordiste. Por encima también se puede.', rival: 'Chocaste con la serpiente rival.', meteoro: 'Te cayó un meteoro encima.', lleno: '¡Llenaste la isla entera!'
};

/* ---------- Sonido ----------
   La música sale del cancionero común (chip.js + temas.js, los `snaketd-*`);
   los efectos, de las mismas ondas. Todo va a `destination`, que volumen.js
   ya convirtió en el volumen y el silencio de la sala. */
const Chip = window.Chip, Temas = window.Temas;
let ac = null, salida = null, musGan = null, efGan = null, mudo = false;
try { mudo = localStorage.getItem('snaketd.mudo') === '1'; } catch { /* nada */ }
function audio() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      salida = ac.createGain(); salida.gain.value = mudo ? 0 : 0.6; salida.connect(ac.destination);
      musGan = ac.createGain(); musGan.gain.value = 0.55; musGan.connect(salida);
      efGan = ac.createGain(); efGan.gain.value = 1; efGan.connect(salida);
    } catch { ac = null; }
  }
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}
function tono(f, dur, o = {}) { if (ac && !mudo && Chip) Chip.voz(ac, efGan, { t: ac.currentTime + (o.en || 0), f, f1: o.a, dur, vol: o.vol || 0.08, onda: o.onda || 'p50', sus: o.sus !== undefined ? o.sus : 0.8 }); }
function ruido(dur, o = {}) { if (ac && !mudo && Chip) Chip.ruido(ac, efGan, { t: ac.currentTime + (o.en || 0), dur, vol: o.vol || 0.1, tono: o.tono || 1, tono1: o.tono1, corto: o.corto }); }
const lista = (fs, paso, o) => fs.forEach((f, i) => tono(f, o.dur || paso * 1.4, { ...o, en: i * paso }));
const SON = {
  salta(luna) { tono(luna ? 240 : 320, luna ? 0.34 : 0.2, { onda: 'tri', a: luna ? 1100 : 820, vol: 0.2, sus: 1 }); },
  pisa() { tono(150, 0.07, { onda: 'tri', a: 90, vol: 0.18 }); ruido(0.04, { vol: 0.04, tono: 0.7 }); },
  come(e) { const k = Math.pow(2, e * 2 / 12); lista([523 * k, 784 * k], 0.06, { onda: 'p25', vol: 0.09, dur: 0.1 }); ruido(0.05, { vol: 0.06, tono: 1.8, corto: true }); },
  oro() { lista([784, 988, 1175, 1568], 0.06, { onda: 'p25', vol: 0.09, dur: 0.14 }); },
  extra() { tono(1175 + Math.random() * 300, 0.07, { onda: 'tri', vol: 0.14 }); },
  truco(n) { const b = 660 * Math.pow(2, n / 6); lista([b, b * 1.5], 0.05, { onda: 'tri', vol: 0.13, dur: 0.1 }); },
  trampolin() { tono(140, 0.42, { onda: 'tri', a: 1250, vol: 0.24, sus: 1 }); tono(210, 0.25, { onda: 'p12', a: 1700, vol: 0.04 }); },
  portal() { for (let i = 0; i < 6; i++) tono(300 + i * 190, 0.06, { onda: i % 2 ? 'p12' : 'tri', en: i * 0.03, vol: 0.08 }); },
  poder() { lista([392, 523, 659, 1047], 0.05, { onda: 'p25', vol: 0.08, dur: 0.12 }); },
  corte() { ruido(0.12, { vol: 0.12, tono: 3, tono1: 1, corto: true }); tono(900, 0.12, { onda: 'p12', a: 300, vol: 0.06 }); },
  escudo() { tono(1200, 0.3, { onda: 'tri', a: 500, vol: 0.18 }); ruido(0.2, { vol: 0.08, tono: 2.4 }); },
  rareza() { lista([330, 415, 494, 622, 830], 0.07, { onda: 'p50', vol: 0.07, dur: 0.16 }); },
  dorada() { lista([1319, 1568], 0.08, { onda: 'tri', vol: 0.1 }); },
  impacto() { tono(90, 0.4, { onda: 'tri', a: 30, vol: 0.32, sus: 1 }); ruido(0.35, { vol: 0.2, tono: 0.7, tono1: 0.2 }); },
  tiembla() { tono(55, 0.7, { onda: 'tri', a: 34, vol: 0.34, sus: 1 }); ruido(0.6, { vol: 0.14, tono: 0.4, tono1: 0.15 }); },
  rivalcae() { lista([880, 660, 988, 1319], 0.06, { onda: 'p25', vol: 0.08, dur: 0.12 }); ruido(0.2, { vol: 0.1, tono: 1.5 }); },
  muere(c) {
    if (c === 'vacio') tono(900, 1.1, { onda: 'tri', a: 70, vol: 0.2, sus: 1 });
    else if (c === 'agua') { ruido(0.5, { vol: 0.2, tono: 1.6, tono1: 0.3 }); for (let i = 0; i < 4; i++) tono(300 + i * 80, 0.08, { onda: 'tri', a: 700, vol: 0.1, en: 0.35 + i * 0.12 }); }
    else { tono(320, 0.5, { onda: 'p25', a: 60, vol: 0.1 }); ruido(0.25, { vol: 0.16, tono: 0.8, tono1: 0.3 }); }
  },
  listo() { tono(523, 0.12, { onda: 'p25', vol: 0.07 }); }, ya() { tono(1047, 0.25, { onda: 'p25', vol: 0.08 }); }
};
const reps = {}; let bucle = null, cola = null;
function suenaTema(id) {
  if (bucle === id) return;
  if (bucle && reps[bucle]) reps[bucle].detener();
  bucle = null;
  if (!id || !ac || !Chip || !Temas || !Temas.temas[id]) return;
  if (!reps[id]) reps[id] = new Chip.Reproductor(ac, musGan, Temas.temas[id]);
  bucle = id;
}
function cortina(id) {
  suenaTema(null); if (cola) { cola.destruir(); cola = null; }
  if (!ac || mudo || !Chip || !Temas || !Temas.temas[id]) return;
  const r = new Chip.Reproductor(ac, musGan, Temas.temas[id]); let pasos = 0, dur = 0;
  for (const e of r.orden) pasos += e.s.largo; for (let i = 0; i < pasos; i++) dur += r.duracionPaso(i);
  r.tick(0.05 + dur - 0.01); cola = r;
}
function musica() {
  if (!ac || !Chip) return;
  suenaTema(estado === 'jugando' && !pausado && !mudo ? 'snaketd-' + prog.modo : null);
  const r = bucle && reps[bucle]; if (!r) return;
  // Con una rareza encima la música se apura un poco; la serpiente no.
  r.tempo = E && E.rareza ? 1.08 : 1; r.tick(0.2);
}
function pintaSonido() { const b = $('sound-button'); b.setAttribute('aria-pressed', String(!mudo)); b.setAttribute('aria-label', mudo ? 'Activar música y efectos' : 'Desactivar música y efectos'); }
$('sound-button').addEventListener('click', () => {
  mudo = !mudo; audio(); if (salida) salida.gain.setTargetAtTime(mudo ? 0 : 0.6, ac.currentTime, 0.02);
  if (mudo) { suenaTema(null); if (cola) { cola.destruir(); cola = null; } }
  try { localStorage.setItem('snaketd.mudo', mudo ? '1' : '0'); } catch { /* nada */ } pintaSonido();
});

/* ---------- El mundo ---------- */
const lienzo = $('lienzo'), escenario = $('escenario'), tactil = matchMedia('(pointer:coarse)').matches;
let mundo = null;
try { mundo = crearMundo(lienzo, { movil: tactil }); } catch (e) {
  console.error(e); $('btnJugar').disabled = true; $('pista').textContent = 'Este navegador no pudo abrir el 3D. Prueba con otro navegador o activa la aceleración por hardware.';
}
function mide() { const r = escenario.getBoundingClientRect(); if (mundo && r.width && r.height) mundo.mide(Math.round(r.width), Math.round(r.height)); }
if (!REPITE) new ResizeObserver(mide).observe(escenario);

/* ---------- Estado de la pantalla ---------- */
let estado = 'menu', pausado = false;                          // menu · listo · jugando · muriendo · fin
let E = null, jug = [], ult = 0, pend = [], fiable = true, tocado = false;
let t0 = 0, w0 = 0, pP = 0, pW = 0, pP0 = 0, pW0 = 0, acc = 0, ultimo = performance.now(), reloj = 0, espera = 0;
let colaIda = null, rivalMovio = false, rivalCola = null, mapaVisto = '';
const textos = [];

function vitrina() {
  const f = prog.modo + prog.tam; if (!mundo || mapaVisto === f) return;
  mapaVisto = f; E = M.nueva({ modo: prog.modo, tam: prog.tam, semilla: 7, cuenta: 'vitrina' }); colaIda = null; mundo.nuevaIsla(E);
}

/* ---------- Entrada ---------- */
const hayMando = () => { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].some(g => g && g.connected); } catch { return false; } };
const deVerdad = e => !e || e.isTrusted || (!!e.__mando && hayMando());
const origenDe = e => !deVerdad(e) ? 'x' : e.__mando ? 'm' : e.pointerType === 'touch' ? 't' : e.pointerType ? 'r' : 'k';
/* Una jugada pedida se encola y entra al motor antes del tic siguiente. */
function pide(c, e) {
  audio();
  if (pausado || (estado !== 'jugando' && estado !== 'listo')) return;
  const o = origenDe(e); if (o === 'x') fiable = false;
  if (pend.length < 6) pend.push({ c, o });
}
const TECLAS = { ArrowUp: 0, KeyW: 0, ArrowLeft: 1, KeyA: 1, ArrowDown: 2, KeyS: 2, ArrowRight: 3, KeyD: 3, Space: 4, ShiftLeft: 4, ShiftRight: 4 };
addEventListener('keydown', e => {
  const c = e.code, foco = document.activeElement;
  if (c === 'KeyP' || c === 'Escape') { if (estado === 'jugando') { e.preventDefault(); pausado ? sigue() : pausa(); } return; }
  if (c === 'KeyC' && !e.repeat) { cambiaCamara(); return; }
  if ((c === 'Space' || c === 'Enter') && foco && foco.tagName === 'BUTTON' && !e.__mando) return;
  if (c === 'Enter' || (c === 'Space' && (estado === 'menu' || estado === 'fin'))) {
    if (estado === 'menu' || (estado === 'fin' && !$('fin').hidden)) { e.preventDefault(); if (!e.repeat) empieza(); } return;
  }
  if (!(c in TECLAS)) return;
  if (estado === 'menu' && foco && foco.tagName === 'BUTTON') return;
  e.preventDefault(); if (!e.repeat) pide(TECLAS[c], e);
});

/* Deslizar gira en cuanto el dedo recorre UMBRAL px (y el origen se renueva,
   para girar dos veces en un mismo gesto); un toque corto salta. */
const UMBRAL = 20; const gestos = new Map();
document.addEventListener('pointerdown', e => {
  if (e.button > 0 || e.target.closest('button,a,input,.club-ranking,.club-vol-flota,.capa')) return;
  if ((estado !== 'jugando' && estado !== 'listo') || (e.pointerType === 'mouse' && !escenario.contains(e.target))) return;
  gestos.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now(), giro: false }); e.preventDefault();
}, { passive: false });
document.addEventListener('pointermove', e => {
  const g = gestos.get(e.pointerId); if (!g) return;
  const dx = e.clientX - g.x, dy = e.clientY - g.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < UMBRAL) return;
  g.x = e.clientX; g.y = e.clientY; const c = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 3) : (dy < 0 ? 0 : 2);
  if (g.giro !== c) { g.giro = c; pide(c, e); }
}, { passive: false });
document.addEventListener('pointerup', e => { const g = gestos.get(e.pointerId); gestos.delete(e.pointerId); if (g && g.giro === false && performance.now() - g.t < 350) pide(M.SALTO, e); });
document.addEventListener('pointercancel', e => gestos.delete(e.pointerId));
escenario.addEventListener('touchstart', e => { if (raiz.classList.contains('s3-juega') && !e.target.closest('button')) e.preventDefault(); }, { passive: false });
document.addEventListener('touchmove', e => { if (raiz.classList.contains('club-inm') && raiz.classList.contains('s3-juega')) e.preventDefault(); }, { passive: false });
for (const t of ['selectstart', 'contextmenu', 'dragstart']) escenario.addEventListener(t, e => e.preventDefault());
for (const b of document.querySelectorAll('#mandos button')) {
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('pulsado'); pide(+b.dataset.c, e); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => b.classList.remove('pulsado'));
  b.addEventListener('contextmenu', e => e.preventDefault());
}
/* La cruceta también se arrastra: pasar el pulgar de una flecha a otra gira sin levantarlo. */
{
  const cruz = document.querySelector('#mandos .m-cruz'), dedos = new Map();
  const deja = e => { const b = dedos.get(e.pointerId); if (b) b.classList.remove('pulsado'); dedos.delete(e.pointerId); };
  cruz.addEventListener('pointerdown', e => dedos.set(e.pointerId, e.target.closest('button')));
  cruz.addEventListener('pointermove', e => {
    if (!dedos.has(e.pointerId)) return;
    const el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('.m-cruz button'), antes = dedos.get(e.pointerId);
    if (!b || b === antes) return;
    if (antes) antes.classList.remove('pulsado');
    b.classList.add('pulsado'); dedos.set(e.pointerId, b); pide(+b.dataset.c, e);
  });
  cruz.addEventListener('pointerup', deja); cruz.addEventListener('pointercancel', deja);
}

/* ---------- El menú ---------- */
for (const [id, p] of Object.entries(PIELES)) {
  const b = document.createElement('button'); b.type = 'button'; b.dataset.piel = id; b.title = p.nombre; b.setAttribute('aria-label', p.nombre); b.style.setProperty('--a', p.a); b.style.setProperty('--b', p.b); $('pieles').append(b);
}
function pintaMenu() {
  for (const b of document.querySelectorAll('[data-modo]')) b.setAttribute('aria-pressed', String(b.dataset.modo === prog.modo));
  for (const b of document.querySelectorAll('[data-tam]')) b.setAttribute('aria-pressed', String(b.dataset.tam === prog.tam));
  for (const b of document.querySelectorAll('[data-piel]')) b.setAttribute('aria-pressed', String(b.dataset.piel === prog.piel));
  raiz.classList.toggle('s3-locura', prog.modo === 'locura'); $('nModo').textContent = NOMBRE_MODO[prog.modo];
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-modo],[data-tam],[data-piel]'); if (!b || estado !== 'menu') return;
  if (b.dataset.modo) prog.modo = b.dataset.modo; if (b.dataset.tam) prog.tam = b.dataset.tam; if (b.dataset.piel) prog.piel = b.dataset.piel;
  guarda('snaketd.progreso', prog); pintaMenu(); vitrina(); pintaMarcador(true);
  if (!b.dataset.piel && Club) Club.category(categoria());
});
function cambiaCamara() { prog.camara = prog.camara === 'alto' ? 'detras' : 'alto'; guarda('snaketd.progreso', prog); if (estado !== 'menu') avisa(prog.camara === 'alto' ? 'Cámara de arriba' : 'Cámara de atrás', 900); }
const inmersivo = v => { if (Club && Club.inmersivo) Club.inmersivo(v, { apaisado: true }); };
$('btnCamara').addEventListener('click', () => { cambiaCamara(); $('btnCamara').blur(); });
$('btnJugar').addEventListener('click', () => empieza()); $('btnOtra').addEventListener('click', () => empieza());
$('btnMenu').addEventListener('click', () => { estado = 'menu'; mapaVisto = ''; $('fin').hidden = true; $('inicio').hidden = false; $('hud').hidden = true; vitrina(); pintaMarcador(true); $('btnJugar').focus({ preventScroll: true }); });
$('btnSeguir').addEventListener('click', () => sigue());
$('btnSalir').addEventListener('click', () => { if (!E) return; pausado = false; $('pausa').hidden = true; termina(true); });
$('btnPausa').addEventListener('click', () => { if (estado === 'jugando') pausado ? sigue() : pausa(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); }); addEventListener('blur', () => pausa());

/* ---------- Ciclo de una partida ---------- */
function empieza() {
  if (!mundo || estado === 'jugando' || estado === 'listo') return;
  audio(); if (cola) { cola.destruir(); cola = null; }
  const s = crypto.getRandomValues(new Uint32Array(1))[0];
  E = M.nueva({ modo: prog.modo, tam: prog.tam, semilla: s, cuenta: CUENTA });
  jug = []; ult = 0; pend = []; fiable = true; tocado = false; pP = pW = 0; acc = 0; espera = 1.0; colaIda = null; rivalMovio = false; mapaVisto = '';
  for (const q of textos.splice(0)) q.el.remove();
  mundo.nuevaIsla(E); estado = 'listo'; pausado = false; raiz.classList.add('s3-juega');
  for (const id of ['inicio', 'fin', 'pausa', 'rareza', 'chDoble', 'chEscudo']) $(id).hidden = true;
  $('hud').hidden = false; $('btnPausa').disabled = false; pintaEstilo(); avisa('¿Listo?', 900); SON.listo();
  inmersivo(true); mide(); lienzo.focus({ preventScroll: true }); pintaMarcador(true);
}
function pausa() {
  if (estado === 'listo') { estado = 'jugando'; espera = 0; t0 = performance.now(); w0 = Date.now(); }
  if (estado !== 'jugando' || pausado) return;
  pausado = true; inmersivo(false); gestos.clear(); pP0 = performance.now(); pW0 = Date.now(); $('pausa').hidden = false; $('btnSeguir').focus({ preventScroll: true });
}
function sigue() {
  if (!pausado) return;
  pausado = false; inmersivo(true); pP += performance.now() - pP0; pW += Date.now() - pW0;
  $('pausa').hidden = true; ultimo = performance.now(); pend = []; lienzo.focus({ preventScroll: true });
}
/* Se acabó: la caída se ve un momento antes del cartel. */
function cae() { estado = 'muriendo'; espera = E.causa === 'lleno' ? 0.5 : 1.15; suenaTema(null); reporta(); }
function termina(abandono) {
  if (abandono) reporta();
  estado = 'fin'; inmersivo(false); gestos.clear(); raiz.classList.remove('s3-juega'); $('btnPausa').disabled = true; $('rareza').hidden = true;
  const p = E.puntos, previo = mejor(), vale = fiable && !tocado;
  if (vale && p > previo) prog.mejor[categoria()] = p;
  prog.partidas++; guarda('snaketd.progreso', prog);
  if (!abandono) cortina('snaketd-fin');
  $('finTitulo').textContent = abandono ? 'Fin' : E.causa === 'lleno' ? '¡Increíble!' : vale && p > previo ? '¡Nuevo récord!' : 'Se acabó';
  $('finCausa').textContent = abandono ? '' : CAUSA[E.causa] || '';
  $('finPuntos').textContent = num(p); $('finMejor').textContent = num(mejor()); $('finFrutas').textContent = num(E.frutas); $('finLargo').textContent = num(E.cuerpo.length); $('finTrucos').textContent = num(E.trucos);
  $('finNuevo').hidden = !(vale && p > previo);
  $('finFrase').textContent = !fiable ? 'Hubo jugadas que no hizo una mano: esta partida no entra en la clasificación.' : tocado ? 'Partida de prueba: no entra en la clasificación.' : E.trucos < 3 ? 'Salta por encima de tu cuerpo o pasa por debajo del arco: la próxima fruta vale más.' : '';
  $('fin').hidden = false; setTimeout(() => { if (estado === 'fin') $('btnOtra').focus({ preventScroll: true }); }, 350); pintaMarcador(true);
}
function reporta() {
  if (!Club || !E || E.puntos < 1 || !fiable || tocado) return;
  const j = M.codifica(jug); if (j.length > 180000) return;
  const ahora = performance.now();
  Club.result({ categoria: categoria(), puntos: E.puntos, tiempo: M.tiempoMs(E) }, { v: E.v, m: E.modo, t: E.tam, s: E.s, u: E.u, j, n: E.tick, r: Math.round(ahora - t0),
    // Lo jugado sin pausas en los dos relojes: un reloj trucado en uno solo los separa.
    a: Math.round(ahora - t0 - pP), w: Date.now() - w0 - pW });
}

/* Un tic: primero las jugadas pedidas, después el motor. */
function tic() {
  for (const q of pend) {
    let c = q.c;
    if (prog.camara === 'detras' && c < 4) {
      // Detrás de la cabeza: izquierda y derecha son de la serpiente, ▲ salta y ▼ no hace nada.
      if (c === 2) continue;
      const de = E.cola.length ? E.cola[E.cola.length - 1] : E.dir; c = c === 0 ? M.SALTO : (de + (c === 1 ? 1 : 3)) % 4;
    }
    if (M.entrada(E, c)) { jug.push([E.tick - ult, c, q.o]); ult = E.tick; }
  }
  pend.length = 0;
  const L = E.cuerpo.length, fin = E.cuerpo[L - 1], rc = E.rival && E.rival.c, rfin = rc && rc[rc.length - 1], rcab = rc && rc[0];
  M.paso(E);
  const viva = E.estado === 'jugando' || E.causa === 'agua' || E.causa === 'vacio' || E.causa === 'meteoro' || E.causa === 'lleno';
  colaIda = viva && E.cuerpo.length === L && !E.ev.some(x => x.k === 'corte') ? fin : null; quieta = !viva;
  rivalMovio = !!E.rival && E.rival.c[0] !== rcab && !!rcab; rivalCola = rivalMovio && E.rival.c[E.rival.c.length - 1] !== rfin ? rfin : null;
  eventos();
}
let quieta = false;
function eventos() {
  const piel = PIELES[prog.piel];
  for (const ev of E.ev) {
    mundo.evento(ev, piel);
    switch (ev.k) {
      case 'salta': SON.salta(ev.luna); break;
      case 'pisa': SON.pisa(); break;
      case 'trampolin': SON.trampolin(); break;
      case 'portal': SON.portal(); break;
      case 'come': SON.come(ev.estilo); texto(ev.p, '+' + ev.v, ev.estilo ? 'oro' : ''); pintaEstilo(); break;
      case 'oro': SON.oro(); texto(ev.p, '+' + ev.v, 'oro'); break;
      case 'extra': SON.extra(); texto(ev.p, '+' + ev.v, ''); break;
      case 'dorada': SON.dorada(); break;
      case 'truco': SON.truco(ev.n); texto(ev.p, ev.t === 'debajo' ? '¡Por debajo!' : '¡Por encima!', 'truco'); pintaEstilo(); break;
      case 'poder': SON.poder(); texto(ev.p, ev.t === 'doble' ? '¡Puntos dobles!' : ev.t === 'escudo' ? '¡Escudo!' : '¡A la mitad!', 'oro'); break;
      case 'corte': SON.corte(); break;
      case 'escudo': SON.escudo(); texto(ev.p, '¡Te salvó el escudo!', 'oro'); break;
      case 'rareza': { SON.rareza(); const [i, t, s] = RAREZA[ev.id], el = $('rareza'); $('rarezaIc').textContent = i; $('rarezaT').textContent = t; $('rarezaS').textContent = s; el.hidden = false; el.classList.remove('nueva'); void el.offsetWidth; el.classList.add('nueva'); break; }
      case 'calma': $('rareza').hidden = true; break;
      case 'impacto': SON.impacto(); break;
      case 'tiembla': SON.tiembla(); break;
      case 'rival-cae': SON.rivalcae(); if (ev.v) texto(ev.c[0], '¡Encerrada! +' + ev.v, 'oro'); break;
      case 'muere': SON.muere(ev.causa); break;
    }
  }
  E.ev.length = 0;
}

/* ---------- Lo que va encima del mundo ---------- */
function texto(p, t, clase) {
  const el = document.createElement('span'); el.textContent = t; if (clase) el.className = clase; $('textos').append(el);
  textos.push({ el, p: { x: p.x, y: p.y, z: p.z }, v: 0 }); if (textos.length > 8) textos.shift().el.remove();
}
function pasaTextos(dt) {
  for (let i = textos.length - 1; i >= 0; i--) {
    const q = textos[i]; q.v += dt / 1.1; if (q.v >= 1) { q.el.remove(); textos.splice(i, 1); continue; }
    const s = mundo.enPantalla(q.p, 1.5 + q.v * 1.6); q.el.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) translate(-50%,-50%) scale(${(q.v < 0.12 ? 0.5 + q.v * 5 : 1.1).toFixed(2)})`; q.el.style.opacity = String(clamp((1 - q.v) * 2.5, 0, 1));
  }
}
let tAviso = 0;
function avisa(t, ms) { const a = $('aviso'); a.textContent = t; a.hidden = true; void a.offsetWidth; a.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => { a.hidden = true; }, ms); }
function pintaEstilo() { [...$('estilo').querySelectorAll('i')].forEach((el, i) => el.classList.toggle('on', !!E && i < E.estilo)); }
let visto = '';
function pintaMarcador(fuerza) {
  const juega = estado !== 'menu', p = juega && E ? E.puntos : 0, f = p + '|' + (E && juega ? E.cuerpo.length : 4) + '|' + mejor(); if (!fuerza && f === visto) return; visto = f;
  $('nPuntos').textContent = num(p); $('nMejor').textContent = num(Math.max(mejor(), fiable && !tocado ? p : 0)); $('nLargo').textContent = num(E && juega ? E.cuerpo.length : 4);
}
function pintaHud(a) {
  if (estado !== 'jugando') { $('flecha').hidden = true; return; }
  const d = $('chDoble'); d.hidden = !E.doble; if (E.doble) d.querySelector('b').textContent = Math.ceil(E.doble * M.PASO_MS / 1000) + ' s'; $('chEscudo').hidden = !E.escudo;
  if (E.rareza) $('rarezaB').style.transform = `scaleX(${clamp((E.rareza.t - a) / E.rareza.total, 0, 1)})`;
  // La fruta fuera de la vista: una flecha en el borde dice hacia dónde está.
  const fl = $('flecha'); if (!E.fruta) { fl.hidden = true; return; }
  const W = escenario.clientWidth, H = escenario.clientHeight, s = mundo.enPantalla(E.fruta, 0.4), fuera = s.detras || s.x < 14 || s.y < 14 || s.x > W - 14 || s.y > H - 14;
  fl.hidden = !fuera; if (!fuera) return;
  let dx = s.x - W / 2, dy = s.y - H / 2; if (s.detras) { dx = -dx; dy = Math.abs(dy) + H; }
  const k = Math.min((W / 2 - 34) / Math.max(1, Math.abs(dx)), (H / 2 - 34) / Math.max(1, Math.abs(dy)));
  fl.classList.toggle('vuela', !!E.fruta.vuela); fl.style.left = W / 2 + dx * k + 'px'; fl.style.top = H / 2 + dy * k + 'px'; fl.firstElementChild.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
}

/* ---------- El cuadro ---------- */
let lentos = 0, cuadros = 0;
function cuadro(ahora) {
  const bruto = ahora - ultimo; ultimo = ahora; const dt = clamp(bruto / 1000, 0, 0.1);
  if (!pausado) reloj += dt;
  if (estado === 'listo' && (espera -= dt) <= 0) { estado = 'jugando'; t0 = performance.now(); w0 = Date.now(); acc = 0; avisa('¡Ya!', 500); SON.ya(); }
  if (estado === 'jugando' && !pausado) {
    acc += dt * 1000; while (acc >= M.PASO_MS && estado === 'jugando') { acc -= M.PASO_MS; tic(); if (E.estado === 'fin') cae(); }
    if (++cuadros > 30) { lentos = lentos * 0.97 + (bruto > 30 ? 1 : 0) * 0.03; if (lentos > 0.6 && cuadros > 90) { cuadros = 0; lentos = 0; mundo.alivia(); } }
  } else if (estado === 'muriendo') { acc = Math.min(M.PASO_MS, acc + dt * 1000); if ((espera -= dt) <= 0) termina(false); }
  pintaCuadro(pausado ? 0 : dt); musica(); requestAnimationFrame(cuadro);
}
function pintaCuadro(dt) {
  if (!mundo || !E) return;
  const a = estado === 'menu' || estado === 'listo' || quieta && estado !== 'jugando' ? 1 : estado === 'jugando' ? clamp(acc / M.PASO_MS, 0, 1) : 1;
  mundo.pinta({ colaIda: estado === 'menu' || estado === 'listo' ? null : colaIda, a, dt, t: reloj, camara: estado === 'menu' ? 'vitrina' : prog.camara, rivalMovio, rivalCola, piel: PIELES[prog.piel], corre: estado === 'jugando' && !pausado });
  pasaTextos(dt); pintaHud(a); pintaMarcador();
}

/* ---------- Repetición ----------
   Una partida guardada, rehecha en este mismo mundo y a paso de quien la
   pide: sin bucle propio y sin mandar ni guardar nada; suena solo si le
   piden `suena`, y `oye` lleva la música en cada paso. Los
   textos que en el juego flotan sobre el lienzo se dibujan encima. */
function repite(p) {
  const jugadas = M.decodifica(p.j); if (!jugadas) throw new Error('jugadas ilegibles');
  prog.camara = 'alto'; mundo.mide(720, 1280);
  const an = Math.round(1080 * 720 / lienzo.width), u = an / 720; mundo.mide(an, Math.round(an * 16 / 9));   // 1080 px de ancho, con la pantalla que sea
  const c = document.createElement('canvas'), g = c.getContext('2d'), k = lienzo.width / an; c.width = lienzo.width; c.height = lienzo.height;
  let j, sig, dt;
  const juega = () => E.tick < p.n && E.estado === 'jugando';
  const entradas = () => { while (sig === E.tick) { M.entrada(E, jugadas[j][1]); sig = ++j < jugadas.length ? sig + jugadas[j][0] : Infinity; } };
  const letrero = (t, x, y, px, color) => { g.font = `800 ${px * k}px "Baloo 2", "Trebuchet MS", sans-serif`; g.lineWidth = px * k * 0.2; g.strokeStyle = 'rgba(20,24,40,.7)'; g.strokeText(t, x * k, y * k); g.fillStyle = color; g.fillText(t, x * k, y * k); };
  const R = {
    dur: p.n * M.PASO_MS + 1300, ancho: c.width, alto: c.height,
    reinicia() {
      E = M.nueva({ modo: p.m, tam: p.t, semilla: p.s, cuenta: p.u }); estado = 'jugando'; jug = []; ult = 0; pend = []; acc = reloj = dt = 0; colaIda = null; rivalMovio = false;
      for (const q of textos.splice(0)) q.el.remove();
      j = 0; sig = jugadas.length ? jugadas[0][0] : Infinity; mundo.nuevaIsla(E);
    },
    avanza(ms) {
      acc += ms; dt += ms / 1000; reloj += ms / 1000;
      // Un salto largo no se dibuja: el mundo se arma de nuevo donde quedó.
      if (acc > 3000) { while (acc >= 2 * M.PASO_MS && E.tick < p.n - 1 && juega()) { acc -= M.PASO_MS; entradas(); M.paso(E); E.ev.length = 0; } mundo.nuevaIsla(E); }
      while (acc >= M.PASO_MS && juega()) { acc -= M.PASO_MS; entradas(); tic(); }
      if (!juega()) { estado = 'muriendo'; acc = M.PASO_MS; }
    },
    pinta() {
      pintaCuadro(Math.min(0.1, dt)); dt = 0;
      g.drawImage(lienzo, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      for (const q of textos) { const s = mundo.enPantalla(q.p, 1.5 + q.v * 1.6); g.globalAlpha = clamp((1 - q.v) * 3, 0, 1); letrero(q.el.textContent, s.x, s.y, 34 * u, q.el.className === 'truco' ? '#a8f0ff' : q.el.className === 'oro' ? '#ffe066' : '#ffffff'); }
      g.globalAlpha = 1; if (E.rareza) letrero(RAREZA[E.rareza.id].slice(0, 2).join(' '), 360 * u, 330 * u, 46 * u, '#ffffff');
      return c;
    },
    marcador: () => [['Puntos', E.puntos], ['Largo', E.cuerpo.length]],
    suena(op) { mudo = false; prog.modo = p.m; ac = null; audio(); if (!op.musica) musGan.gain.value = 0; },
    oye: () => musica()
  };
  R.reinicia(); return R;
}

/* ---------- Mando ---------- */
if (window.Mando) window.Mando.configura({
  botones: { a: 'Space', b: 'Space', rb: 'Space', y: 'KeyC', start: 'KeyP' }, objetivo: () => lienzo, menu: () => (estado !== 'jugando' && estado !== 'listo') || pausado,
  inicio: () => pausado ? $('btnSeguir') : estado === 'fin' ? $('btnOtra') : $('btnJugar'), pistas: [['dpad stickL', 'girar'], ['a', 'saltar'], ['y', 'cámara'], ['start', 'pausa']], zonas: [{ sel: '#nota' }]
});

/* ---------- Ganchos para probar desde la consola ----------
   Lo que cambie la partida la marca: se juega, pero no se manda. */
window.__snaketd = {
  estado: () => ({ estado, pausado, puntos: E ? E.puntos : 0, tick: E ? E.tick : 0, causa: E ? E.causa : '', largo: E ? E.cuerpo.length : 0, jugadas: jug.length, camara: prog.camara, musica: bucle, dibujo: mundo && mundo.info() }),
  motor: () => E,
  rareza(id) { if (!E) return; tocado = true; E.rareza = null; M.empiezaRareza(E, id); },
  toca(f) { if (!E) return; tocado = true; f(E); }
};

/* ---------- Arranque ---------- */
raiz.classList.toggle('tactil', tactil);
if (mundo) $('pista').textContent = tactil ? 'Desliza para girar y toca para saltar.' : 'Flechas o WASD para girar, Espacio para saltar.';
$('nota').innerHTML = tactil ? 'Desliza en cualquier parte para girar y toca la pantalla para saltar. El botón 🎥 cambia la cámara.'
  : '<kbd>←↑↓→</kbd> o <kbd>WASD</kbd> para girar, <kbd>Espacio</kbd> para saltar, <kbd>C</kbd> para cambiar la cámara, <kbd>P</kbd> para la pausa.';
addEventListener('club-record', e => { const d = e.detail; if (!d || !/^club-snaketd-/.test(d.categoria) || !(d.puntos > (prog.mejor[d.categoria] || 0))) return; prog.mejor[d.categoria] = d.puntos | 0; guarda('snaketd.progreso', prog); pintaMarcador(true); });
addEventListener('club-rechazo', e => { if (e.detail && e.detail.categoria === categoria()) $('finFrase').textContent = 'Esta partida no entró en la clasificación: ' + (e.detail.motivo || ''); });

/* El alto que manda es el de la ventana de arriba: el iframe del Club crece con su contenido. */
function ajustaPantalla() {
  let w = innerWidth, h = innerHeight; try { w = window.top.innerWidth; h = window.top.innerHeight; } catch { /* otra página */ }
  raiz.style.setProperty('--alto-pantalla', h + 'px'); raiz.classList.toggle('apaisado', w > h && h < 560);
}
ajustaPantalla(); addEventListener('resize', ajustaPantalla); addEventListener('orientationchange', ajustaPantalla);
try { if (window.top !== window) window.top.addEventListener('resize', ajustaPantalla); } catch { /* nada */ }
if (REPITE) { if (mundo) window.__repite = repite; } else {
  pintaSonido(); pintaMenu(); vitrina(); mide(); if (Club) Club.category(categoria()); pintaMarcador(true);
  requestAnimationFrame(t => { ultimo = t; cuadro(t); });
}
