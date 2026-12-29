/* FILO — controles: teclado y mouse, mando y dedo → la entrada del motor.
   Dueño: Movimiento.

   Computador: cada quien elige sus teclas (teclas.js). De fábrica: WASD o
   flechas, mouse para mirar, Espacio salta, C se desliza, clic corta, clic
   derecho o E da el impulso (en el aire, mantenerlo frena el tiempo), Q usa el
   poder, R recarga la pistola, Retroceso vuelve a empezar (lejos de la mano: es
   fácil perder una carrera larga), P pausa. Esc pausa siempre. De fábrica nada
   va en Shift (cinco veces abre un aviso de Windows).

   Celular: se corre solo. Arrastrar gira la vista; un golpe de dedo hacia
   arriba salta y hacia abajo desliza; tocar corta; mantener quieto y soltar da
   el impulso (en toda la pantalla). En el tercio izquierdo, arrastrar de lado
   te corre a un costado y tirar hacia abajo frena. El botón del poder sale solo
   cuando está cargado. Con ajustes.botones salen además los otros.

   Con pistola el clic dispara y Q es la ráfaga; con dedo se dispara a donde
   se toca (punteria.js). */

import { alReves, lee as leeTeclas } from './teclas.js';

const DT = 1 / 120, VUELTA = 4096, TOPE_ALZA = 1000;
const BOTONES = ['salta', 'desliza', 'impulso', 'tajo', 'poder', 'recarga'];
const EJE = { adelante: 'w', atras: 's', izquierda: 'a', derecha: 'd' };
const PIDE = new Set(['reinicia', 'pausa', 'silencia']);      // no son del motor: se le piden a main.js
const SENS_MOUSE = 1.37;                       // unidades de giro por pixel (0,12°)
const SENS_DEDO = 3.3, SENS_PALANCA = 2350;    // por pixel; por segundo
const corto = a => ((a + VUELTA * 1.5) % VUELTA + VUELTA) % VUELTA - VUELTA / 2;
const tope = (v, a) => v > a ? a : v < -a ? -a : v;

const CSS = `.tactil{position:absolute;inset:0;touch-action:none;-webkit-tap-highlight-color:transparent}
.tactil button{position:absolute;margin:0;padding:0;border-radius:50%;border:2px solid #ffffff59;background:#0a0d1666;color:#fff;font:600 12px system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}
.tactil .tp{right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));width:48px;height:48px;font-size:14px}
.tactil .botones{display:none}.tactil.con-botones .botones{display:block}
.tactil .botones button,.tactil .poder,.tactil .recarga{width:72px;height:72px}
.tactil .poder{right:calc(20px + env(safe-area-inset-right));bottom:100px;border-color:#ff4f8b;background:#ff4f8b40;box-shadow:0 0 16px #ff4f8b80}.tactil .poder[hidden],.tactil .recarga[hidden]{display:none}
.tactil .recarga{right:calc(20px + env(safe-area-inset-right));bottom:186px;border-color:#4fe0e8;background:#4fe0e833}.tactil.con-botones .recarga{right:calc(188px + env(safe-area-inset-right));bottom:112px}
.tactil.con-botones .poder{right:calc(104px + env(safe-area-inset-right));bottom:150px}
.tactil [data-b=salta]{right:calc(20px + env(safe-area-inset-right));bottom:116px}.tactil [data-b=tajo]{right:calc(104px + env(safe-area-inset-right));bottom:70px}
.tactil [data-b=impulso]{right:calc(20px + env(safe-area-inset-right));bottom:30px}.tactil [data-b=desliza]{right:calc(188px + env(safe-area-inset-right));bottom:26px}`;

/* Dedo: tiempos en ms y distancias en px. Un pulgar de verdad resbala unos
   14 px al tocar. Un golpe largo se reconoce por su rapidez (`rapido`, px/ms),
   sin esperar a que suelte; uno corto o
   más lento, al soltar (`suelta`, px/ms). Así mirar rápido hacia
   arriba no salta. Exportado para los tests. */
export const GESTO = { toque: 230, quieto: 20, resbala: 24, golpe: 26, inclina: 1.1, rapido: 0.55, suelta: 0.42, golpeT: 130, golpeV: 40, golpeVT: 90, pausa: 240, desliza: 520 };

export function crea(ctx) {
  const { lienzo, accion, ajustes, estado } = ctx, ab = new AbortController(), op = { signal: ab.signal };
  const juega = () => estado() === 'juega', T = ctx.trazado || {}, pistola = () => T.arma === 'pistola', apunta = (pistola() || T.tramos) && ctx.punteria ? ctx.punteria.crea(ctx) : null;
  const con = () => pistola() ? apunta : null;                 // en «Sin fin» el arma cambia: se pregunta cada vez
  const NOMBRES = { katana: ['Cortar', 'Estocada'], martillo: ['Golpear', 'Terremoto'], pistola: ['Disparar', 'Ráfaga'] }, nombre = i => (NOMBRES[T.arma] || NOMBRES.katana)[i];
  let giro = 0, alza = 0, est = null, bPoder = null, hayPoder = false, bCarga = null, hayCarga = false;

  // ---------- botones ----------
  // Cada botón guarda quién lo tiene apretado y una cola de cambios. El motor
  // recibe un cambio por paso: una tecla apretada y soltada entre dos cuadros
  // no se pierde, y dos toques seguidos siguen siendo dos.
  const boton = {}; for (const b of BOTONES) boton[b] = { quien: new Set(), ahora: false, cola: [] };
  const cambia = (b, v) => { const q = boton[b], u = q.cola.length ? q.cola[q.cola.length - 1] : q.ahora; if (u !== v && q.cola.length < 8) q.cola.push(v); };
  const baja = (b, quien) => { const q = boton[b]; if (q.quien.has(quien)) return; const v = q.quien.size; q.quien.add(quien); if (!v) cambia(b, true); };
  const sube = (b, quien) => { const q = boton[b]; if (q.quien.delete(quien) && !q.quien.size) cambia(b, false); };
  const pulsa = b => { cambia(b, true); if (!boton[b].quien.size) cambia(b, false); };
  const eje = { w: new Set(), a: new Set(), s: new Set(), d: new Set() };
  function suelta() {
    for (const b of BOTONES) { boton[b].quien.clear(); boton[b].cola.length = 0; boton[b].ahora = false; }
    for (const k in eje) eje[k].clear();
    dedos.clear(); jx = 0; jz = -1; desliHasta = 0;
  }
  // Las teclas que el dedo sigue apretando, también en pausa: al volver no hay
  // que soltar W y apretarla de nuevo. Solo las que se mantienen.
  const fisicas = new Set();
  function retoma() { for (const c of fisicas) { const q = tecla[c]; if (EJE[q]) eje[EJE[q]].add(c); else if (q === 'desliza') baja(q, c); } }
  // Lo que hace una tecla o un botón del mouse, según lo que eligió quien juega.
  let tecla = alReves(leeTeclas(ajustes.teclas));
  function aprieta(c) { const q = tecla[c]; if (!q) return; if (PIDE.has(q)) accion(q); else if (EJE[q]) eje[EJE[q]].add(c); else baja(q, c); }
  function afloja(c) { const q = tecla[c]; if (EJE[q]) eje[EJE[q]].delete(c); else if (boton[q]) sube(q, c); }

  // ---------- mirada ----------
  function mira(dx, dy) { giro -= dx * ajustes.sens; alza = tope(alza - dy * ajustes.sens * (ajustes.invertir ? -1 : 1), TOPE_ALZA); }

  // ---------- teclado y mouse ----------
  addEventListener('keydown', e => {
    fisicas.add(e.code);
    if (!juega()) return;
    if (tecla[e.code]) e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'Escape') accion('pausa'); else aprieta(e.code);
  }, op);
  addEventListener('keyup', e => { fisicas.delete(e.code); afloja(e.code); }, op);
  addEventListener('blur', () => { fisicas.clear(); suelta(); }, op);
  const preso = () => document.pointerLockElement === lienzo;
  function pideMouse() {
    // Sin aceleración si se puede; hay equipos que lo rechazan y ahí se pide normal.
    const p = o => { try { return Promise.resolve(lienzo.requestPointerLock(o)); } catch (e) { return Promise.reject(e); } };
    if (lienzo.requestPointerLock) p({ unadjustedMovement: true }).catch(() => p()).catch(() => { suelto = !preso(); });
    else suelto = true;
  }
  // Solo se mira con el mouse capturado, y sin su primer aviso: trae el viaje
  // hasta el botón «Jugar» y dejaba la vista torcida. Si el equipo no deja
  // capturarlo (suelto), se mira igual, aunque topa con el borde.
  let saltoAnt = 0, suelto = false, primero = true;
  addEventListener('mousemove', e => {
    if (!juega() || ctx.tactil || !(preso() || suelto)) return;
    if (primero) { primero = false; return; }
    // Chrome en Windows a veces manda un salto enorme suelto: se descarta.
    const m = Math.abs(e.movementX) + Math.abs(e.movementY); if (m > 350 && saltoAnt < 60) { saltoAnt = m; return; } saltoAnt = m;
    mira(e.movementX * SENS_MOUSE, e.movementY * SENS_MOUSE);
  }, op);
  lienzo.addEventListener('mousedown', e => {
    if (!juega() || ctx.tactil) return; e.preventDefault(); lienzo.focus({ preventScroll: true });
    // El clic que captura el mouse no corta; si el navegador no deja
    // capturarlo (suelto), todos los clics cortan.
    if (!preso()) { const libre = suelto; pideMouse(); if (e.button === 0 && !libre) return; }
    aprieta('M' + e.button);
  }, op);
  // Los botones laterales van a la página anterior si no se frenan aquí.
  addEventListener('mouseup', e => { if (e.button > 2 && juega()) e.preventDefault(); afloja('M' + e.button); }, op);
  addEventListener('contextmenu', e => { if (juega()) e.preventDefault(); }, op);
  document.addEventListener('pointerlockchange', () => {
    primero = true; if (preso()) suelto = false;
    // El permiso puede llegar tarde, ya en la pausa o en la llegada: ahí el mouse es del menú.
    if (preso() && !juega()) document.exitPointerLock();
    else if (!document.pointerLockElement && juega() && !ctx.tactil && !conMando()) accion('pausa');
  }, op);

  // ---------- mando ----------
  const Mando = globalThis.Mando, conMando = () => !!(Mando && Mando.conectado && Mando.conectado());
  const bot = b => ({ baja: () => baja(b, 'mando'), sube: () => sube(b, 'mando') });
  const cfg = {
    botones: { a: bot('salta'), b: bot('desliza'), x: { baja: () => baja(pistola() ? 'recarga' : 'tajo', 'mandoX'), sube: () => { sube('recarga', 'mandoX'); sube('tajo', 'mandoX'); } }, y: bot('poder'), rt: bot('tajo'), lt: bot('impulso'), rb: bot('tajo'), lb: bot('impulso'), start: () => accion('pausa') },
    menu: () => !juega(),
    pistas: [['stickL', 'correr'], ['stickR', 'mirar'], ['a', 'saltar'], ['b', 'deslizarse'], ['rt', nombre(0).toLowerCase()], ['lt', 'impulso; en el aire, mantén para frenar el tiempo'], ['y', 'poder'], ['x', 'recargar la pistola'], ['start', 'pausa']],
    zonas: [{ sel: '.menu .teclas' }],
  };
  if (Mando && Mando.configura) Mando.configura(cfg);
  function palancas() {
    const m = conMando() ? Mando.estado() : null;
    return m && m.ejes && m.modo !== 'cursor' ? m.ejes : null;
  }

  // ---------- dedo ----------
  const dedos = new Map(); let jx = 0, jz = -1, arranco = false, desliHasta = 0, ultGolpe = 0, caja = null;
  const ahora = () => performance.now();
  function golpe(d, dy, t) {
    if (t - ultGolpe < GESTO.pausa) return false;
    ultGolpe = t; d.que = d.que === 'lado' ? 'lado' : 'mira'; d.golpeado = true; d.pend = 0;
    if (dy < 0) pulsa('salta'); else { desliHasta = t + GESTO.desliza; baja('desliza', 'dedo'); }
    return true;
  }
  function toca(id, x, y, t, ancho) {
    arranco = true;
    dedos.set(id, { x0: x, y0: y, x, y, t0: t, que: '', izq: x < ancho * 0.34, pend: 0, hist: [[t, x, y]], golpeado: false });
  }
  function arrastra(id, x, y, t) {
    const d = dedos.get(id); if (!d) return;
    const dx = x - d.x, dy = y - d.y, X = x - d.x0, Y = y - d.y0; d.x = x; d.y = y;
    d.hist.push([t, x, y]); while (d.hist.length > 2 && t - d.hist[0][0] > GESTO.golpeVT) d.hist.shift();
    if (d.que === 'impulso') { mira(dx * SENS_DEDO, dy * SENS_DEDO); return; }
    if (d.que === '') {
      if (Math.abs(X) + Math.abs(Y) < GESTO.quieto) return;
      const T = t - d.t0, recto = Math.abs(Y) > GESTO.inclina * Math.abs(X);
      if (recto && Math.abs(Y) >= GESTO.golpe && T < GESTO.golpeT && Math.abs(Y) > GESTO.rapido * T && golpe(d, Y, t)) return;
      // Todavía puede ser un golpe corto hacia arriba o abajo: se espera un instante.
      if (recto && T < GESTO.golpeT) return;
      d.que = d.izq ? 'lado' : 'mira'; if (!d.izq) { mira(X * SENS_DEDO, Y * SENS_DEDO * 0.6); return; }
    } else {
      const h = d.hist[0], vx = x - h[1], vy = y - h[2];
      if (Math.abs(vy) > GESTO.golpeV && Math.abs(vy) > 2 * Math.abs(vx) && golpe(d, vy, t)) return;
    }
    if (d.que === 'lado') { jx = tope((x - d.x0) / 46, 1); jz = Y > 34 ? Math.min(1, (Y - 34) / 30) : -1; }
    // Justo después de un golpe el dedo sigue de largo: eso no es mirar.
    else mira(dx * SENS_DEDO, t - ultGolpe < 160 ? 0 : dy * SENS_DEDO * 0.6);
  }
  function levanta(id, t) {
    const d = dedos.get(id); if (!d) return; dedos.delete(id);
    if (d.que === 'impulso') sube('impulso', 'dedo');
    else if (d.que === 'lado') { jx = 0; jz = -1; }
    if (d.golpeado || d.fijo || d.que === 'impulso') return;
    const X = d.x - d.x0, Y = d.y - d.y0, T = t - d.t0, corrido = Math.sqrt(X * X + Y * Y);
    const recto = Math.abs(Y) >= GESTO.golpe && Math.abs(Y) > GESTO.inclina * Math.abs(X);
    if (recto && ((d.que === '' && T < GESTO.golpeT) || (T < 200 && Math.abs(Y) > GESTO.suelta * T))) golpe(d, Y, t);
    else if (corrido < GESTO.resbala && T < (d.que === '' ? GESTO.toque + 60 : 150)) { const pun = con(); if (pun && caja) { const r = caja.getBoundingClientRect(); pun.toca(est, d.x / r.width * 2 - 1, 1 - d.y / r.height * 2); } pulsa('tajo'); }
  }
  function repasa(t) {
    for (const d of dedos.values()) if (d.que === '' && t - d.t0 > GESTO.toque && Math.abs(d.x - d.x0) + Math.abs(d.y - d.y0) < GESTO.quieto) { d.que = 'impulso'; baja('impulso', 'dedo'); }
    if (desliHasta && t > desliHasta) { desliHasta = 0; sube('desliza', 'dedo'); }
  }
  const mirando = () => { for (const d of dedos.values()) if (d.que === 'mira' || d.que === 'impulso') return true; return false; };

  if (ctx.tactil) {
    caja = document.createElement('div'); caja.className = 'tactil'; caja.hidden = true;
    caja.innerHTML = '<button type="button" class="tp" data-b="pausa" aria-label="Pausa">❚❚</button><button type="button" class="poder" data-b="poder" hidden>' + nombre(1) + '</button><button type="button" class="recarga" data-b="recarga" hidden>Recargar</button><div class="botones">'
      + [['tajo', nombre(0)], ['salta', 'Saltar'], ['impulso', 'Impulso'], ['desliza', 'Deslizar']].map(([b, t]) => `<button type="button" data-b="${b}">${t}</button>`).join('') + '</div>';
    const css = document.createElement('style'); css.textContent = CSS; caja.appendChild(css);
    bPoder = caja.querySelector('.poder'); bCarga = caja.querySelector('.recarga');
    ctx.caja.appendChild(caja); caja.classList.toggle('con-botones', !!ajustes.botones);
    const enBoton = new Map(), sinPasivo = { passive: false, signal: ab.signal };
    const lugar = t => { const r = caja.getBoundingClientRect(); return [t.clientX - r.left, t.clientY - r.top, r.width]; };
    caja.addEventListener('touchstart', e => {
      e.preventDefault(); if (!juega()) return;
      for (const t of e.changedTouches) {
        const b = t.target.closest?.('[data-b]')?.dataset.b, [x, y, w] = lugar(t);
        if (b === 'pausa') { accion('pausa'); return; }
        // Desde un botón también se puede arrastrar para mirar.
        if (b) { arranco = true; if (b === 'tajo') con()?.centro(est, giro, alza); enBoton.set(t.identifier, b); baja(b, 't' + t.identifier); toca(t.identifier, x, y, ahora(), 0); dedos.get(t.identifier).que = 'mira'; dedos.get(t.identifier).fijo = true; }
        else toca(t.identifier, x, y, ahora(), w);
      }
    }, sinPasivo);
    caja.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) { const [x, y] = lugar(t); arrastra(t.identifier, x, y, ahora()); } }, sinPasivo);
    const fin = e => { for (const t of e.changedTouches) { const b = enBoton.get(t.identifier); if (b) { sube(b, 't' + t.identifier); enBoton.delete(t.identifier); } levanta(t.identifier, ahora()); } };
    caja.addEventListener('touchend', fin, op); caja.addEventListener('touchcancel', fin, op);
  }

  // ---------- la entrada de un paso ----------
  const en = { ax: 0, az: 0, giro: 0, alza: 0, salta: false, desliza: false, impulso: false, tajo: false, poder: false, recarga: false };
  /* En el celular no hay cómo girar mientras se salta de un muro a otro: si
     ningún dedo mira, la vista se endereza sola. Pasa por la entrada, así que
     queda grabada en la repetición como cualquier giro. */
  function endereza() {
    if (!est || mirando()) return;
    if (est.muro) {
      const meta = est.nx ? (est.muroD < 0 ? 0 : VUELTA / 2) : (est.muroD > 0 ? 3 * VUELTA / 4 : VUELTA / 4);
      giro += corto(meta - giro) * 5 * DT;
    }
    alza -= alza * 1.6 * DT;
  }
  return {
    lee() {
      const p = palancas(), t = ctx.tactil && caja && !caja.hidden;
      if (p) { const pun = con(), i = pun ? pun.mando(est, giro, alza, p.rx || p.ry || p.lx || p.ly) : null, k = i ? i.k : 1; mira(p.rx * Math.abs(p.rx) * SENS_PALANCA * DT * k, p.ry * Math.abs(p.ry) * SENS_PALANCA * 0.62 * DT * k); if (i) { giro += i.g; alza = tope(alza + i.a, TOPE_ALZA); } }
      if (t) { repasa(ahora()); endereza(); const h = !!est && est.poder >= 1; if (h !== hayPoder) { hayPoder = h; bPoder.hidden = !h; } const c = !!est && pistola() && est.cargador < 6 && !(est.recargaT > 0); if (c !== hayCarga) { hayCarga = c; bCarga.hidden = !c; } }
      en.ax = (eje.d.size ? 1 : 0) - (eje.a.size ? 1 : 0); en.az = (eje.s.size ? 1 : 0) - (eje.w.size ? 1 : 0);
      if (p && (p.lx || p.ly)) { en.ax = p.lx; en.az = p.ly; }
      else if (t && arranco && !en.ax && !en.az) { en.ax = jx; en.az = jz; }
      en.giro = giro; en.alza = alza;
      for (const b of BOTONES) { const q = boton[b]; if (q.cola.length) q.ahora = q.cola.shift(); en[b] = q.ahora; }
      if (t && pistola()) apunta?.pasa(en);
      return en;
    },
    /* Hacia dónde se mira ahora mismo, con decimales: la cámara no espera al
       próximo paso ni se mueve a saltitos de 0,09 grados. */
    mira: () => ({ giro, alza }),
    pon(g, a) { giro = g; alza = a; },            // la zona que da vuelta el mundo endereza la mirada
    reinicia(e) { est = e; giro = e.giro; alza = 0; arranco = false; suelta(); retoma(); },
    evento(ev, e) { est = e; if (ev[0] === 'revive') { giro = e.giro; alza = 0; apunta?.dado(); } else if (ev[0] === 'tiro') apunta?.dado(); else if (ev[0] === 'arma' && caja) { apunta?.dado(); const p = caja.querySelector('[data-b=poder]'), t = caja.querySelector('[data-b=tajo]'); if (p) p.textContent = nombre(1); if (t) t.textContent = nombre(0); } },
    ajusta() { tecla = alReves(leeTeclas(ajustes.teclas)); caja?.classList.toggle('con-botones', !!ajustes.botones); },
    toma() { retoma(); if (caja) caja.hidden = false; else { lienzo.focus({ preventScroll: true }); if (!conMando()) pideMouse(); } },
    deja() { if (caja) caja.hidden = true; if (document.pointerLockElement) document.exitPointerLock(); suelta(); },
    suelta() { ab.abort(); Mando?.libera?.(cfg); caja?.remove(); },
    /* Para los tests: los gestos sin pantalla táctil de verdad. */
    _dedo: { toca, arrastra, levanta, repasa },
  };
}
