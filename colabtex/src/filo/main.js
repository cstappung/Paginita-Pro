/* FILO: arranque, bucle y orden de los módulos (Base). El contrato de cada
   módulo está en juegos/club/filo/CLAUDE.md. Aquí no se dibuja ni se decide
   nada del juego: solo se reparte el paso del motor y el cuadro de pantalla. */
import * as THREE from 'three';
import motor from '../../../juegos/club/filo/motor.js';
import grabacion from '../../../juegos/club/filo/repeticion.js';
import NIVELES from '../../../juegos/club/filo/niveles/indice.js';
import * as control from './control.js';
import * as punteria from './punteria.js';
import * as camara from './camara.js';
import * as mundo from './mundo.js';
import * as moviles from './moviles.js';
import * as enemigos from './enemigos.js';
import * as cortes from './cortes.js';
import * as puerta from './puerta.js';
import * as zonas from './zonas.js';
import * as armas from './armas.js';
import * as sonido from './sonido.js';
import * as marcador from './marcador.js';
import * as fantasma from './fantasma.js';
import * as salida from './salida.js';
import * as menu from './menu.js';
import * as carrera from './carrera.js';

const DT = motor.DT, ORDEN = ['baja', 'media', 'alta'];
const DPR = { baja: 1, media: 1, alta: 1.5 };
const caja = document.getElementById('filo'), lienzo = document.getElementById('lienzo');
const TACTIL = matchMedia('(pointer:coarse)').matches;
const Q = new URLSearchParams(location.search);
/* Abierto solo para rehacer una carrera guardada (ver «Repetición», abajo). */
const REPITE = Q.get('repite') === '1';

// ---------- ajustes ----------
/* Quien pide menos movimiento parte sin vaivén, pero no en modo tranquilo: ese
   cambia el juego y saca la carrera de la tabla, así que lo elige la persona. */
const QUIETO = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FABRICA = { sens: 1, invertir: false, volumen: 1, musica: 1, balanceo: !QUIETO, estela: !QUIETO, inclinacion: !QUIETO, tranquilo: false, silueta: true, calidad: 'auto' };
let guardado = {}; try { guardado = JSON.parse(localStorage.getItem('filo.ajustes')) || {}; } catch (_) {}
const ajustes = REPITE ? { ...FABRICA, balanceo: true, estela: true, inclinacion: true, volumen: 0, musica: 0, silueta: false } : { ...FABRICA, ...guardado };
const guarda = () => { try { localStorage.setItem('filo.ajustes', JSON.stringify(ajustes)); } catch (_) {} };
/* En «auto» se parte de lo que el equipo parece aguantar y se baja si no llega. */
let auto = ajustes.calidad === 'auto', calidad = ORDEN.includes(Q.get('c')) ? Q.get('c') : REPITE ? 'alta' : auto ? (TACTIL ? 'baja' : 'alta') : ajustes.calidad;

// ---------- dibujante ----------
let render;
try { render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { caja.classList.add('sin-3d'); caja.insertAdjacentHTML('beforeend', '<p class="falla">Este equipo no puede mostrar gráficos en 3D. Prueba con otro navegador o activa la aceleración por hardware.</p>'); throw e; }
render.info.autoReset = false;

const sello = new URL(import.meta.url).search;
const url = ruta => new URL(ruta + sello, new URL('.', import.meta.url)).href;

let ctx = null, M = null, est = null, corre = null;   // lo que hay puesto
let estado = 'carga', acc = 0, ult = 0, carga = 0, vuelta = 0, cruce = false;     // carga | portada | juega | pausa | fin
const cambia = e => { estado = e; for (const m of lista()) m.cambia?.(e); };
const oido = sonido.crea({ ajustes, url });            // el audio sobrevive al cambio de nivel

function tamano() {
  const w = REPITE ? 720 : caja.clientWidth || innerWidth, h = REPITE ? 1280 : caja.clientHeight || innerHeight;
  render.setPixelRatio(REPITE ? 1.5 : +Q.get('dpr') || Math.min(devicePixelRatio, DPR[calidad]));
  render.setSize(w, h, false);
  if (ctx) { ctx.camara.aspect = w / h; ctx.camara.updateProjectionMatrix(); M.salida.mide(w, h); }
}

/* Arma un nivel. Todo lo pesado (bajar, crear, compilar) pasa aquí y nunca en
   mitad de una carrera. */
async function pon(id) {
  const nivel = NIVELES.find(n => n.id === id) || NIVELES[0], trazado = nivel.tramos ? motor.infinito.trazado(nivel) : nivel, turno = ++carga;
  cambia('carga'); menus.muestra('carga', { trazado }); menus.carga(0, '');
  if (M) for (const m of lista()) if (m !== oido) m.suelta?.();
  const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(74, 1, .045, 900); cam.rotation.order = 'YXZ'; escena.add(cam);
  M = null; ctx = null; est = null;
  const c = { THREE, punteria, escena, camara: cam, render, lienzo, caja, motor, nivel: trazado.id, trazado, ajustes, calidad, tactil: TACTIL, repite: REPITE, url, accion, estado: () => estado, est: () => est,
    carga: (parte, texto) => { if (turno === carga) menus.carga(parte, texto); } };
  const m = { control: control.crea(c), camara: camara.crea(c), mundo: mundo.crea(c) };
  c.mira = m.control.mira; c.mundo = m.mundo; c.sonido = oido; // enemigos y espada pueden usar los materiales del mundo
  await m.mundo.listo; if (turno !== carga) return;
  m.moviles = moviles.crea(c);
  m.enemigos = enemigos.crea(c); m.cortes = cortes.crea(c); if (c.trazado.tramos) m.puerta = puerta.crea(c), m.zonas = zonas.crea(c); m.espada = armas.crea(c); m.sonido = oido; oido.mano?.(() => c.contacto);
  m.marcador = marcador.crea(c); m.fantasma = fantasma.crea(c); m.salida = salida.crea(c);
  ctx = c; M = c.M = m;
  await Promise.all(lista().map(q => q.listo)); if (turno !== carga) return;
  corre = carrera.crea({ nivel: trazado.id, trazado, opciones: {}, tranquilo: ajustes.tranquilo });
  for (const q of lista()) { q.nivel?.(trazado); q.calidad?.(calidad); }
  if (m.zonas) { await m.zonas.pon(zonaDe(ensayo)); if (ensayo) await m.zonas.cerca(ensayo); } if (turno !== carga) return;
  tamano(); reinicia();
  /* Se pinta una vez con todo a la vista: es lo que obliga a la tarjeta a
     compilar y a subir las texturas ahora. */
  M.camara.cuadro?.(est, .016, 0);      // primero la cámara en su lugar: cada uno se pone delante de ella
  for (const q of lista()) q.calienta?.(true);
  cuadroDe(.016, 0); for (const q of lista()) q.calienta?.(false);
  portada();
}
const lista = () => M ? [M.control, M.camara, M.mundo, M.moviles, M.enemigos, M.cortes, M.puerta, M.zonas, M.espada, M.sonido, M.marcador, M.fantasma, M.salida].filter(m => m && !(REPITE && (m === M.sonido || m === M.marcador))) : [];

/* Una partida de prueba parte más lejos (`?desde=5000`, y `?arma=pistola` deja
   una sola arma). No entra en la tabla, no paga monedas ni guarda la marca. */
let ensayo = Math.max(0, +Q.get('desde') || 0);
const zonaDe = m => { const Z = ctx?.trazado.zonas || motor.infinito.trazado(NIVELES.find(n => n.tramos)).zonas; let i = 0; while (Z[i + 1] && Z[i + 1].desde <= m) i++; return i; };
function reinicia() {
  /* «Sin fin» sale distinto cada vez: la semilla va en la prueba para poder repetirlo. */
  const semilla = ctx.trazado.tramos ? +Q.get('semilla') || 1 + Math.floor(Math.random() * 2147483000) : 0;
  est = motor.crea(ctx.trazado, { inmune: Q.has('inmune'), tranquilo: !!ajustes.tranquilo, ...(semilla && { semilla, ...(ensayo && { desde: ensayo }), ...(Q.has('arma') && { arma: Q.get('arma') }) }) }); acc = 0; cruce = false; corre.reinicia(semilla ? { semilla } : null);
  for (const m of lista()) m.reinicia?.(est);
}
function portada() { cambia('portada'); completa(false); M.control.deja?.(); M.marcador.ve?.(false); menus.muestra('portada', { niveles: NIVELES, nivel: ctx.nivel, ajustes, calidad }); }
function juega() { cambia('juega'); completa(true); menus.esconde(); M.marcador.ve?.(true); oido.despierta?.(); M.control.toma?.(); corre.pausa(false); acc = vuelta = 0; M.marcador.vuelve?.(false); }
/* Al volver de la pausa el motor espera un segundo: ya se puede mirar, pero el
   reloj de la carrera (y el de su prueba) sigue detenido. */
function sigue() { juega(); corre.pausa(true); vuelta = 1; M.marcador.vuelve?.(true); }
/* Cruzó la compuerta: el motor ya está en la zona nueva y corriendo. Lo normal es
   que su ciudad ya esté armada y se cambie aquí mismo, sin parar. */
const NUEVAS = () => [M.mundo, M.enemigos, M.cortes, M.puerta, M.salida];     // lo que guarda lugares de la zona que quedó atrás
function cruza() {
  if (!M.zonas.lista(est.inf.zona)) return espera2();
  M.zonas.pasa(est); for (const m of NUEVAS()) m.reinicia?.(est);
}
/* Todavía no está (una bajada muy lenta): se tapa y se espera. Ese rato no cuenta para nadie. */
async function espera2() {
  const e = est, turno = carga; cruce = true; corre.pausa(true);
  await M.zonas.cruza(e, () => {
    if (e !== est || turno !== carga) return; for (const m of NUEVAS()) m.reinicia?.(est);
    M.zonas.calienta(true); cuadroDe(.016, 1); M.zonas.calienta(false);
  });
  if (e !== est || turno !== carga || estado !== 'juega') return; cruce = false; acc = 0; vuelta = .7; if (document.hidden) accion('pausa');
}
function espera1(dt) { if ((vuelta -= dt) > 0) return; vuelta = 0; corre.pausa(false); M.marcador.vuelve?.(false); }

/* En el celular se juega a pantalla completa y, si el teléfono deja, apaisado.
   Tiene que salir de un toque: por eso va aquí y no al cargar. */
function completa(si) {
  if (!TACTIL || REPITE || !window.Club) return;
  Club.pleno(si); const o = screen.orientation;
  try { if (si) setTimeout(() => o?.lock?.('landscape')?.catch?.(() => {}), 300); else o?.unlock?.(); } catch (_) {}
}
/* Cargar tarda más que el permiso del clic y el navegador ya no entrega el
   ratón: se espera otro clic con todo listo. */
function espera() { cambia('pausa'); corre.pausa(true); menus.muestra('lista', { trazado: ctx.trazado }); }
/* Todo lo que piden el menú, el control y el marcador. */
function accion(que, v) {
  if (que === 'ensayo') return (async () => { ensayo = v; if (ctx?.nivel !== 'sinfin') await pon('sinfin'); else await M.zonas.pon(zonaDe(v)); reinicia(); if (!navigator.userActivation || navigator.userActivation.isActive) juega(); else espera(); })();
  if (que === 'juega') { if (v !== ctx?.nivel || estado === 'portada') ensayo = Math.max(0, +Q.get('desde') || 0); if (v && v !== ctx?.nivel) return pon(v).then(() => { if (ctx.nivel !== v || estado !== 'portada') return; reinicia(); if (TACTIL || !navigator.userActivation || navigator.userActivation.isActive) juega(); else espera(); }); reinicia(); juega(); }
  else if (que === 'sigue') { if (estado === 'pausa') est.partio ? sigue() : juega(); }
  else if (que === 'pausa') { if (estado !== 'juega' || REPITE || cruce) return; cambia('pausa'); corre.pausa(true); M.control.deja?.(); menus.muestra('pausa', { ajustes, calidad }); }
  else if (que === 'reinicia') { if (estado === 'carga') return; reinicia(); juega(); }
  else if (que === 'portada') { reinicia(); portada(); }
  else if (que === 'nivel') return pon(v);
  else if (que === 'ajuste') { Object.assign(ajustes, v); guarda(); if (v.calidad) { auto = v.calidad === 'auto'; ponCalidad(auto ? (TACTIL ? 'baja' : 'alta') : v.calidad); } for (const m of lista()) m.ajusta?.(ajustes); }
  else if (que === 'silencia') M?.marcador.calla?.();
  else if (que === 'calidad') accion('ajuste', { calidad: v });
}
function ponCalidad(c) { calidad = c; if (!ctx) return; ctx.calidad = c; for (const m of lista()) m.calidad?.(c); tamano(); }

// ---------- bucle ----------
function pasos(dt) {
  acc = Math.min(acc + dt, .1);
  while (acc >= DT && estado === 'juega' && !cruce) {
    acc -= DT;
    motor.paso(est, corre.paso(M.control.lee()));
    for (const ev of est.ev) { corre.evento?.(ev, est); for (const m of lista()) m.evento?.(ev, est); if (ev[0] === 'fin') termina(); else if (ev[0] === 'zona') cruza(); }
  }
}
function termina() { cambia('fin'); const r = corre.fin(est); M.control.deja?.(); menus.muestra('fin', { resultado: r, trazado: ctx.trazado, muertes: est.muertes, ms: motor.tiempo(est) }); }
function cuadroDe(dt, a) {
  render.info.reset();
  for (const m of lista()) m.cuadro?.(est, dt, a);
  M.salida.pinta(est);
}
/* Baja un escalón de calidad si el equipo no llega: se mira la mediana de dos
   segundos de carrera, no un cuadro suelto. */
const tiempos = [];
function vigila(ms) {
  if (!auto || estado !== 'juega' || document.hidden) { tiempos.length = 0; return; }
  tiempos.push(ms); if (tiempos.length < 120) return;
  const med = tiempos.slice().sort((a, b) => a - b)[60]; tiempos.length = 0;
  const i = ORDEN.indexOf(calidad); if (med > 21 && i > 0) ponCalidad(ORDEN[i - 1]);
}
function cuadro(t) {
  requestAnimationFrame(cuadro);
  const ms = t - ult; ult = t; if (!M || !est || estado === 'carga' || window.__filo.para) return;
  const dt = Math.min(.1, ms / 1000 || .016);
  if (cruce && M.zonas.tapado || M.zonas?.armando) return;
  if (estado === 'juega' && !cruce) vuelta > 0 ? espera1(ms / 1000) : pasos(dt);
  if (M) { cuadroDe(dt, estado === 'juega' && !vuelta ? acc / DT : 1); if (!cruce) vigila(ms); }
}

const menus = menu.crea({ caja, ajustes, tactil: TACTIL, url, accion, niveles: NIVELES, suena: n => oido.toca?.(n) });
addEventListener('resize', tamano); document.addEventListener('fullscreenchange', tamano);
document.addEventListener('visibilitychange', () => { if (document.hidden) accion('pausa'); });
/* «Gira el celular» (../../gira.js) tapa la pantalla: la carrera espera. */
addEventListener('gira', e => { if (e.detail.puesta) accion('pausa'); });
/* Gancho de pruebas y capturas: avanza el juego sin reloj ni pantalla. */
window.__filo = { para: false, motor, NIVELES, accion, get est() { return est; }, get ctx() { return ctx; }, get M() { return M; }, get estado() { return estado; }, get calidad() { return calidad; },
  /* `avanza(n, lee)`: n pasos con la entrada que devuelva lee(est), y pinta uno (con `mudo`, ninguno). */
  avanza(n, lee, mudo) { const l = M.control.lee, mi = ctx.mira; if (lee) { let u = null; M.control.lee = () => u = motor.limpia(lee(est)); ctx.mira = () => u || est; } for (let i = 0; i < n && estado === 'juega'; i++) { acc = DT; pasos(0); } M.control.lee = l; if (!mudo) cuadroDe(n * DT, 1); ctx.mira = mi; return { dibujos: render.info.render.calls, triangulos: render.info.render.triangles, programas: render.info.programs.length }; } };
/* ---------- Repetición ----------
   Una carrera guardada, vuelta a correr en este mismo mundo y al ritmo de quien
   la pide (el panel de Videos): vertical, sin bucle propio, sin sonido, sin
   silueta y sin pasar por `carrera.js`, que es quien guarda y manda. */
if (REPITE) window.__repite = async p => {
  if (!p || p.v !== motor.VERSION) throw new Error('La carrera es de otra versión de FILO.');
  await pon(p.l);
  if (!ctx || ctx.nivel !== p.l) throw new Error('Ese nivel de FILO no se pudo abrir.');
  let L, entrada, n, dt, suena = false;
  ctx.mira = () => entrada || est;
  const reloj = ms => `${Math.floor(ms / 60000)}:${(ms % 60000 / 1000).toFixed(2).padStart(5, '0').replace('.', ',')}`;
  if (M.zonas) for (let i = 1; ctx.trazado.zonas[i] && ctx.trazado.zonas[i].desde < p.n * DT * 13; i++) await M.zonas.pon(i);     // el video no puede parar a armar una ciudad
  const R = {
    dur: p.n * DT * 1000 + 900, ancho: lienzo.width, alto: lienzo.height,
    reinicia() {
      est = motor.crea(ctx.trazado, ctx.trazado.tramos ? { semilla: p.o.semilla } : { poder: p.o.poder || '' });
      L = grabacion.lee(p.j); entrada = null; n = acc = dt = 0;
      for (const m of lista()) m.reinicia?.(est);
      if (estado !== 'juega') cambia('juega');
    },
    avanza(ms) {
      acc += ms / 1000; dt += ms / 1000;
      for (; acc >= DT && n < p.n && !est.fin; n++) {
        acc -= DT; entrada = L.paso();
        if (L.error) throw new Error(L.error);
        motor.paso(est, entrada);
        for (const ev of est.ev) { for (const m of lista()) m.evento?.(ev, est); if (ev[0] === 'zona') cruza(); if (suena) oido.evento(ev, est); }
      }
      if (n >= p.n || est.fin) acc = DT;
    },
    pinta() { cuadroDe(Math.min(.1, dt), Math.min(1, acc / DT)); dt = 0; return lienzo; },
    marcador: () => est.inf ? [['Metros', Math.floor(est.inf.metros)], ['Enemigos', est.inf.bajas]] : [['Tiempo', reloj(motor.tiempo(est))], ['Enemigos', est.malos.filter(q => !q.vivo).length]],
    /* El video con sonido: en la repetición `oido` no está en la lista (ni se
       dibuja nada en esa pasada), así que se lo lleva desde aquí. */
    suena(op) { suena = true; oido.ajusta({ volumen: 1, musica: op.musica ? 1 : 0 }); oido.nivel(ctx.trazado); oido.reinicia(est); oido.cambia('juega'); oido.despierta(); return oido.bajando; },
    oye(ms) { oido.cuadro(est, ms / 1000); }
  };
  R.reinicia();
  return R;
};
else {
  requestAnimationFrame(cuadro);
  pon(Q.get('nivel') || NIVELES[0].id).catch(e => { console.error(e); menus.muestra('falla', { error: String(e && e.message || e) }); });
}
