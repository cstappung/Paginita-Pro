// Arranque: carga el mundo, muestra el menú y mueve la partida.
import * as THREE from 'three';
import { Mundo } from './mundo.js';
import { conLuz } from './luz.js';
import { Muebles } from './muebles.js';
import { Pintor } from './pintor.js';
import { Control } from './control.js';
import { Hud } from './hud.js';
import { Audio as Sonido } from './audio.js';
import { Red } from './red.js';
import { Juego } from './juego.js';
import { ARSENAL } from './arsenal.js';
import { PARED, MAPAS, NOMBRE, BOTON, usaMapa } from './mapa.js';

const $ = (s) => document.querySelector(s);
const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin permiso */ } };
const lee = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const toca = matchMedia('(pointer:coarse)').matches;
const CALIDADES = ['alta', 'media', 'baja'];
const pedida = new URLSearchParams(location.search).get('calidad') || lee('y2.calidad');
const calidad = CALIDADES.includes(pedida) ? pedida : toca ? 'baja' : 'alta';

// Qué mapa se juega: lo dice la sala, o el menú cuando se juega solo. Se elige una vez, antes de armar nada.
const param = new URLSearchParams(location.search), enSala = param.get('modo') === 'online';
const quiso = param.get('mapa') || (!enSala && lee('y2.mapa')) || 'nidal';
const mapa = usaMapa(MAPAS[quiso] ? quiso : 'nidal');
const MEJOR = mapa === 'nidal' ? 'y2.mejor' : 'y2.mejor.' + mapa;

const titulo = $('#panel h1'); titulo.textContent = NOMBRE; titulo.classList.toggle('largo', NOMBRE.length > 12); document.title = `Yemas 2 · ${NOMBRE}`;
// Solo se elige jugando a solas: en una sala el mapa lo pone quien la creó.
const PINTA = { nidal: 'Granja, de noche', balneario: 'Playa, en plena tormenta' };
if (!enSala) {
  $('#mapas').hidden = false;
  for (const [id, m] of Object.entries(MAPAS)) {
    const b = document.createElement('button'), i = document.createElement('img'), n = document.createElement('b'), s = document.createElement('span'), mejor = +lee(id === 'nidal' ? 'y2.mejor' : 'y2.mejor.' + id) || 0;
    b.type = 'button'; b.setAttribute('aria-pressed', id === mapa); i.src = new URL(`../mapas/${id}.webp`, import.meta.url).href; i.alt = ''; n.textContent = m.NOMBRE; s.textContent = mejor ? `Tu mejor ronda: ${mejor}` : PINTA[id];
    b.append(i, n, s); $('#mapas').append(b);
    // Cambiar de mapa recarga: así no queda nada del otro.
    if (id === 'balneario' && id === mapa) { const a = document.createElement('p'); a.className = 'aviso-sala'; a.textContent = 'La gran misión de este mapa paga 10.000 monedas, pero solo si juegas en una sala.'; $('#mapas').after(a); }
    b.addEventListener('click', () => { if (id === mapa) return; guarda('y2.mapa', id); const u = new URL(location.href); u.searchParams.delete('mapa'); if (lee('y2.mapa') !== id) u.searchParams.set('mapa', id); location.replace(u); });
  }
}

const lienzo = $('#lienzo'), tapa = $('#tapa'), acciones = $('#acciones'), ajustes = $('#ajustes'), fin = $('#fin');
const hud = new Hud();
hud.toca = toca;
document.body.classList.toggle('toca', toca);

let renderer, mundo, muebles, armas, vista, pintor, juego = null, listo = false, jugando = false, anterior = 0;
const sonido = new Sonido(); sonido.mar = mapa === 'balneario';
const camArma = new THREE.PerspectiveCamera(63, 1, .01, 20); // más angosto y el arma tapaba un cuarto de la pantalla
const escArma = new THREE.Scene();

const control = new Control(lienzo, {
  alPausar: () => { if (jugando && !juego?.leyendo) pausa(); },
  alHablar: (on) => { if (!red.local) red.post('hablar', { on }); },
});

let configurada, HordaMapa = null, traeMision = null;
const conConfig = new Promise((ok) => { configurada = ok; });
const red = new Red({
  alConfig: () => configurada(),
  alIrse: (uid) => juego?.alIrse(uid),
  alGolpe: (uid, x) => juego?.alGolpe(uid, x),
  alEstado: (uid, e, nuevo) => juego?.alEstado(uid, e, nuevo),
  alMarcador: (m) => {
    if (!juego) return;
    if (m.fin && !juego.fin) juego.termina();
  },
  alVoces: (m) => { if (juego) juego.hablando = !!m.hablan?.[red.yo]; },
});

function avance(p, texto) {
  $('#cargando .barra>i').style.setProperty('--p', p.toFixed(3));
  if (texto) $('#cargando span').textContent = texto;
}

async function traeArmas() {
  return import('../armas/armas.js');
}

async function carga() {
  renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: calidad === 'baja', powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = calidad !== 'baja';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  avance(.02, 'Prendiendo la incubadora');
  armas = await traeArmas();
  await armas.prepara({ renderer, calidad, luz: conLuz, base: new URL('../armas/', import.meta.url).href });
  await armas.carga(['cascarita', 'sarten', ...PARED.map((p) => p.id).filter((id) => ARSENAL[id])]);
  avance(.12, mapa === 'nidal' ? 'Armando la granja' : 'Armando el balneario');
  mundo = new Mundo(renderer, calidad);
  // Los enemigos del balneario son otros: se traen mientras se arma el mapa.
  const bichos = mapa === 'balneario' ? import('./balneario/bichos.js').then((m) => m.traeHorda(renderer, calidad)) : null;
  const mision = mapa === 'balneario' ? import('./balneario/marea.js').then((m) => m.traeMarea(renderer, calidad)) : null;
  await mundo.carga((p, texto) => avance(.12 + p * .66, texto));
  muebles = new Muebles(mundo, armas);
  muebles.laminas = mundo.rotulos;
  muebles.arma();
  mundo.termina(muebles);
  HordaMapa = await bichos;
  traeMision = await mision;
  avance(.84, 'Sacando brillo a las cáscaras');
  pintor = new Pintor(renderer, calidad);
  vista = armas.crearVista({ escena: escArma, camara: camArma, calidad, alSonar: (n, id) => sonido.mano(n, id) });
  mide();
  await conConfig;
  arma();
  await juego.calienta(renderer);
  juego.pausado = true;
  juego.oculto = true;
  juego.paso(.016);
  avance(1, 'Lista');
  listo = true;
  menu();
  requestAnimationFrame(cuadro);
  // Las de la caja llegan mientras se juega.
  armas.carga(Object.keys(ARSENAL).filter((k) => mapa === 'balneario' || (k !== 'burbujera' && k !== 'centella'))).catch(() => {});
}

function arma() {
  juego = new Juego({ mundo, muebles, armas, vista, pintor, hud, sonido, control, red, calidad, escArma, camArma, lienzo, Horda: HordaMapa, traeMision });
  balancea();
  juego.alFin = (r) => { jugando = false; control.activo = false; control.libera(); setTimeout(() => termino(r), 1700); };
}

function mide() {
  const w = lienzo.clientWidth || innerWidth, h = lienzo.clientHeight || innerHeight;
  camArma.aspect = w / h;
  camArma.updateProjectionMatrix();
  pintor?.mide(w, h, Math.min(devicePixelRatio || 1, calidad === 'alta' ? 2 : calidad === 'media' ? 1.5 : 1));
}

// ---- pantallas ----
const corre = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function menu(enPausa = false) {
  tapa.hidden = false;
  document.body.classList.remove('jugando');
  tapa.classList.toggle('pausa', enPausa);
  $('#cargando').hidden = true;
  fin.hidden = true;
  acciones.hidden = false;
  ajustes.hidden = false;
  $('#teclas').hidden = toca;
  $('#mapas').hidden = enSala || enPausa;
  $('#jugar').hidden = false;
  $('#jugar').textContent = enPausa ? 'Seguir' : red.mirando ? 'Mirar la partida' : BOTON;
  $('#otra').hidden = !(enPausa && red.local);
}

function entra() {
  if (!listo) return;
  if (juego.fin) return deNuevo();
  sonido.arranca(armas);
  tapa.hidden = true;
  document.body.classList.add('jugando');
  jugando = true;
  juego.pausado = false;
  juego.oculto = false;
  control.activo = true;
  control.toma();
  lienzo.focus?.();
}

function pausa() {
  if (!jugando) return;
  jugando = false;
  // En línea el mundo sigue: solo se suelta el control.
  juego.pausado = red.local;
  control.activo = false;
  control.suelta();
  control.libera();
  menu(true);
}

function termino(r) {
  tapa.hidden = false;
  $('#hud').hidden = true;
  document.body.classList.remove('jugando');
  acciones.hidden = false;
  fin.hidden = false;
  ajustes.hidden = true;
  $('#mapas').hidden = !red.local || !!r.marea;
  $('#teclas').hidden = true;
  $('#cargando').hidden = true;
  $('#jugar').hidden = !red.local;
  $('#jugar').textContent = 'Jugar otra vez';
  $('#otra').hidden = true;
  $('.aviso-sala')?.remove();
  const mejor = Math.max(+lee(MEJOR) || 0, r.ronda);
  guarda(MEJOR, mejor);
  const premio = red.local ? 'Jugando en una sala, esto paga 10.000 monedas la primera vez y 1.000 las siguientes, una vez al día.' : 'La sala te entrega tus monedas al cerrar la partida.';
  fin.innerHTML = `<h2>${r.marea ? 'La marea bajó' : r.alba ? 'Viste el amanecer' : `Llegaste a la ronda ${r.ronda}`}</h2>${r.marea ? `<p class="logrado">Le devolviste el huevito a la Reina y Cáscara Brava volvió a despertar. ${premio}</p>` : ''}<dl>${[
    ['Ronda', r.ronda], ['Tu mejor ronda', mejor], ['Tiempo', corre(r.tiempo)], ['Zombies', r.bajas], ['A la cabeza', r.cabezas], ['Caídas', r.caidas],
  ].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
}

// Empezar otra vez recarga la página: así no queda nada de la partida vieja.
function deNuevo() { try { sessionStorage.setItem('y2.ya', '1'); } catch { /* da igual */ } location.reload(); }

$('#jugar').addEventListener('click', entra);
$('#otra').addEventListener('click', deNuevo);
$('#full').addEventListener('click', () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(() => {});
});
const sens = $('#sens'), inv = $('#inv'), vai = $('#vaiven'), cal = $('#calidad');
sens.value = control.sens;
inv.checked = !!control.invierte;
cal.value = calidad;
// Sin elegir nada, manda lo que la persona pidió en su sistema.
vai.checked = lee('y2.vaiven') ? lee('y2.vaiven') === '1' : !matchMedia('(prefers-reduced-motion:reduce)').matches;
const balancea = () => { if (juego) juego.vaiven = vai.checked ? 1 : 0; };
vai.addEventListener('change', () => { guarda('y2.vaiven', vai.checked ? '1' : '0'); balancea(); });
sens.addEventListener('input', () => { control.sens = +sens.value; guarda('y2.sens', sens.value); });
inv.addEventListener('change', () => { control.invierte = inv.checked; guarda('y2.inv', inv.checked ? '1' : ''); });
cal.addEventListener('change', () => { guarda('y2.calidad', cal.value); if (listo && !jugando && juego.tiempo < 1) location.reload(); });
addEventListener('resize', mide);
document.addEventListener('visibilitychange', () => { if (document.hidden && jugando && red.local) pausa(); });
// «Gira el celular» (../gira.js) tapa la pantalla: solo, la partida espera
addEventListener('gira', e => { if (e.detail.puesta && jugando && red.local) pausa(); });

window.Mando?.configura?.({
  stick: { izq: 'KeyA', der: 'KeyD', arriba: 'KeyW', abajo: 'KeyS' },
  botones: { a: 'Space', b: 'KeyC', x: 'KeyR', y: 'KeyQ', lb: 'KeyG', rb: 'KeyF', l3: 'ShiftLeft', r3: 'KeyF', arriba: 'KeyE', abajo: 'Tab', izq: 'KeyT', der: 'KeyV', start: () => (jugando ? pausa() : entra()) },
  menu: () => !tapa.hidden || !!juego?.leyendo,
  inicio: '#jugar',
  zonas: [{ sel: '#panel' }, { sel: '#nota' }],
  pistas: [['stickL', 'moverte'], ['stickR', 'mirar'], ['rt', 'disparar'], ['lt', 'apuntar'], ['x', 'recargar'], ['arriba', 'usar']],
});

// ---- el reloj ----
function cuadro(t) {
  requestAnimationFrame(cuadro);
  if (window.__y2.manual) return;
  const dt = Math.min(.05, (t - anterior) / 1000 || .016);
  anterior = t;
  juego.paso(dt);
}
window.__y2 = {
  manual: false, entra, get juego() { return juego; }, get listo() { return listo; },
  paso(dt = 1 / 60, n = 1) { for (let i = 0; i < n; i++) juego.paso(dt); },
};

carga().catch((e) => {
  console.error(e);
  $('#cargando span').textContent = 'No se pudo cargar el juego. Revisa que tu navegador tenga activada la aceleración gráfica y recarga la página.';
});
