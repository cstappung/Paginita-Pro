/* ============================================================
   El Topo — la pantalla: la Planta Madriguera en tiempo real.

   Un canvas con la planta vista desde arriba (`topo-mapa.js`), la cámara
   pegada a tu minero y una niebla que solo deja ver lo que alumbra tu
   linterna sin pared en medio. Todo lo que decide la partida lo decide
   `redTopo` (motor.js) con el registro; aquí se camina, se pinta y se
   manda.

   - **Las posiciones van por la malla WebRTC** (`malla.js` +
     `yemas-red.js`, buzón `vivo/<pid>/rtc`), unas doce veces por
     segundo, nunca por la base. Cada estado lleva el tramo (`tr`): uno de
     antes de la última reunión no mueve a nadie.
   - **Un ataque es un mensaje directo del topo a su víctima** (`y:"mata"`,
     solo por el canal directo, cifrado por WebRTC). La pantalla de la
     víctima comprueba que el topo esté cerca y vivo y escribe su propia
     muerte con el asiento de quien la atacó sellado (`porTp`). Si la
     víctima también es topo, no cae y contesta `y:"nocae"`: los dos se
     acaban de descubrir.
   - **Las tareas hechas y los sabotajes pedidos van en el censo**
     (`censoTp`), que esta pantalla manda sola cada `TP_T.censo` ms. Las
     tareas hechas se guardan en `localStorage` para que recargar no las
     pierda.
   - Manda sola, además, su turno del reparto, la semilla si la
     expulsan (así se sabe qué era) y la semilla del final.
   ============================================================ */
import * as fb from "../fb-juegos.js";
import { crearMalla } from "./malla.js";
import { crearDirecto, OK_MS } from "./yemas-red.js";
import { TP_T, llaveTp, pkTp, llaveRepTp, misTareasTp, mezclaPr, quitaPr, rolTp, censoTp, porTp, auditaTopo } from "./motor.js";
import {
  TP_MAPA, TP_TILE, TP_RADIO, TP_VEL, TP_ALCANCE, TP_VISTA, mueveTp, vistaTp, seVeTp, salidaTp, pxTp, salaEnTp, cercanoTp
} from "./topo-mapa.js";
import { abreMini } from "./topo-mini.js";
import { suena } from "./sonido.js";

const LATIDO_MS = 400;
const ENVIO_MAX = 12000;
const REENVIO_MS = 6000;
const ESPERA_SEMILLAS = 12000;
const ENVIO_RED_MS = 80;     // ~12 estados por segundo
const COLORES = ["#e5484d", "#3e8ef7", "#30c46c", "#f5d90a", "#ff8b3e", "#a46cf0", "#22c1c3", "#ff6fae", "#e8edf2", "#9a6b4b"];
const NOMBRE_COLOR = ["rojo", "azul", "verde", "amarillo", "naranja", "morado", "turquesa", "rosa", "blanco", "café"];

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const QUE = {
  oculta: "no reveló su semilla", reparto: "hizo trampa en el reparto", censo: "mintió en el censo de topos",
  tarea: "se anotó tareas que no tenía", sabotaje: "pidió un sabotaje sin ser topo", ataque: "atacó sin ser topo (o ya caído)",
  espera: "atacó sin respetar la espera entre ataques", cae: "mintió sobre quién lo atacó"
};
const MOTIVO = {
  tareas: "Se completaron todas las tareas de la planta.",
  limpio: "No queda ningún topo en la planta.",
  mayoria: "Los topos igualaron a los técnicos que quedaban.",
  generador: "Nadie reparó el generador a tiempo: se fundió.",
  abandono: "Los demás se fueron.",
  eterna: "La partida duró demasiado y se cortó en tablas."
};
const ES_CAMPO = el => !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);

export function crearTopo(ctx) {
  const { uid, pid, jugar, terminar, secreto } = ctx;
  const ahora = () => (ctx.ahora ? ctx.ahora() : Date.now());
  let host = null, escena = null, lienzo = null, g = null, niebla = null, gn = null, mini = null;
  let muerto = false, p = null, est = null, raf = 0, ultCuadro = 0, latido = 0, relojFin = 0, finVisto = 0, avisadoListo = false;
  let sec = null, secPedido = false, secListo = false, secOk = null;
  let histPrev = -1, primera = true, tramposos = [], audFirma = "", ocultaRol = false, verMapa = false;
  let tramoN = -1, rolVisto = "", introHasta = 0, muerteVista = false, muerteTxt = "", muerteHasta = 0;
  let cierraMini = null, tareaAbierta = -1, voto = null, pidoSab = "", pidoSabF = "", ultAtaque = 0, avisoSab = 0;
  let ancho = 0, alto = 0, dpr = 1, esc0 = 1, ultHud = 0;
  const yo = { x: 0, y: 0, d: 1, m: 0, tun: -1, fase: 0, colocado: false };
  const teclas = new Set();
  const joy = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
  const otros = new Map();          // uid → {x, y, tx, ty, d, m, g, tn, fase}
  const hechos = new Map(), firmas = {}, temporizadores = new Set();
  const luego = (f, ms) => { const t = setTimeout(() => { temporizadores.delete(t); if (!muerto) f(); }, ms); temporizadores.add(t); return t; };
  const $ = s => host && host.querySelector(s);

  /* ---------- la red ---------- */
  let malla = null, relojRed = 0, parado = false, sinMalla = false, ultEnvio = 0, ultFirmaRed = "";
  const directo = crearDirecto({ uid, sano: u => !!malla?.sano(u), conectados: () => malla?.conectados() || [] });
  const esJugador = u => !!est && est.jugadores.some(j => j.uid === u) && !est.fuera[u];
  const juego = () => !ctx.mirando && !!est && esJugador(uid) && est.fase === "jugando";
  const otrosIds = () => est ? est.jugadores.map(j => j.uid).filter(u => u !== uid && !est.fuera[u]) : [];

  function arrancaDirecto() {
    if (malla || parado) return;
    malla = crearMalla({
      uid, senal: fb.senalMalla(pid, uid),
      quiere: u => juego() || esJugador(u),
      alDatos: (u, d) => {
        if (d && d.y === "mata") { recibeAtaque(u, d); return; }
        if (d && (d.y === "nocae" || d.y === "cae")) { respuestaAtaque(u, d); return; }
        const r = directo.recibe(u, d);
        if (r.reenvia) malla.envia(r.reenvia.d, r.reenvia.a);
        if (document.hidden) automatismos();
      },
      alCambiar: () => malla?.envia(directo.anuncio())
    });
    malla.entrar().then(ok => { if (!ok && !parado) { sinMalla = true; pintaRed(); } },
      err => { console.warn("[topo] malla", err); sinMalla = true; pintaRed(); });
    relojRed = setInterval(() => { malla?.envia(directo.anuncio()); pintaRed(); }, OK_MS);
  }
  function paraDirecto() {
    parado = true;
    malla?.salir();
    clearInterval(relojRed);
    pintaRed();
  }
  function pintaRed() {
    const el = $(".jg-tp2-red");
    if (!el) return;
    let txt = "";
    if (sinMalla) txt = "No se pudo entrar al directo de la partida: recarga la página.";
    else if (malla && est && est.fase === "jugando" && est.etapa !== "reparto") {
      const malos = directo.inalcanzables(otrosIds()), estan = new Set(malla.presentes() || []);
      const idos = malos.filter(u => !estan.has(u)), red = malos.filter(u => estan.has(u));
      const lista = us => us.map(nombre).join(", ");
      const partes = [];
      if (idos.length) partes.push(lista(idos) + (idos.length > 1 ? " no están" : " no está") + " en la partida ahora.");
      if (red.length) partes.push("Sin conexión con " + lista(red) + ": sus redes no dejan una conexión directa. No los verás moverse (prueben otra red).");
      txt = partes.join(" ");
    }
    el.hidden = !txt;
    if (el.textContent !== txt) el.textContent = txt;
  }
  function mandaEstado(t) {
    if (!malla || ctx.mirando || !est || est.fase !== "jugando" || est.etapa === "reparto" || !yo.colocado) return;
    const e = { x: Math.round(yo.x), y: Math.round(yo.y), d: yo.d, m: yo.m ? 1 : 0, g: est.vivos[uid] ? 0 : 1, tn: yo.tun >= 0 ? 1 : 0, tr: tramoN };
    const firma = JSON.stringify(e);
    if (firma === ultFirmaRed && t - ultEnvio < 500) return;
    if (t - ultEnvio < ENVIO_RED_MS) return;
    ultEnvio = t; ultFirmaRed = firma;
    malla.envia(directo.sale(e));
  }
  /* Lo último que llegó de cada uno, suavizado hacia su posición. */
  function leeOtros(dt) {
    const v = directo.mapa(otrosIds());
    for (const u in v) {
      const e = v[u];
      if (!e || e.tr !== tramoN || !Number.isFinite(e.x) || !Number.isFinite(e.y)) continue;
      let o = otros.get(u);
      if (!o) { o = { x: e.x, y: e.y }; otros.set(u, o); }
      o.tx = e.x; o.ty = e.y; o.d = e.d === -1 ? -1 : 1; o.m = !!e.m; o.g = !!e.g; o.tn = !!e.tn; o.visto = performance.now();
    }
    for (const [u, o] of otros) {
      if (!v[u] || o.tx == null) { if (!v[u]) otros.delete(u); continue; }
      const d = Math.hypot(o.tx - o.x, o.ty - o.y);
      if (d > 4 * TP_TILE) { o.x = o.tx; o.y = o.ty; }
      else { const k = Math.min(1, dt * 14); o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k; }
      if (o.m) o.fase = (o.fase || 0) + dt * 9;
    }
  }

  /* ---------- quién es quién ---------- */
  const jugador = u => (est && est.jugadores.find(x => x.uid === u)) || null;
  const nombre = u => u === uid ? "tú" : ((jugador(u) || {}).nombre || "alguien");
  const Nombre = u => { const s = nombre(u); return s.charAt(0).toUpperCase() + s.slice(1); };
  const asiento = u => est ? est.idx[u] : -1;
  const color = u => COLORES[(asiento(u) ?? 0) % COLORES.length];
  const vivo = () => !!est && !!est.vivos[uid] && !est.fuera[uid];
  const fantasmaYo = () => juego() && !vivo();
  const veTodo = () => ctx.mirando || !esJugador(uid) || fantasmaYo() || (est && est.fase === "fin");

  function pideSecreto() {
    if (secPedido || !secreto) return;
    secPedido = true;
    Promise.resolve().then(() => secreto())
      .then(s => { sec = s || null; })
      .catch(() => { sec = null; })
      .then(() => { secListo = true; secOk = null; if (!muerto && est) actualizar(p, est); });
  }
  function miSec() {
    if (secOk !== null) return secOk;
    if (!secListo) return null;
    const f = jugador(uid);
    if (!f || !f.pk || !sec || sec.sem == null) return (secOk = false);
    return (secOk = pkTp(sec.sem, sec.sal || "") === f.pk ? { sem: sec.sem, sal: sec.sal || "" } : false);
  }
  const miLlave = () => { const s = miSec(); return s ? llaveTp(s.sem, s.sal) : null; };
  let rolMemo = null;
  function miRol() {
    const s = miSec();
    if (!s || !est || !est.reparto || !est.reparto.mano) return null;
    const k = est.reparto.mano.slice(0, 32) + est.reparto.e;
    if (rolMemo && rolMemo.k === k) return rolMemo.v;
    let v = null;
    try { v = rolTp(est, uid, s); } catch (e) { console.warn("[topo]", e); }
    rolMemo = { k, v };
    return v;
  }
  let tareasMemo = null;
  const misTareas = () => {
    const l = miLlave();
    if (!l || !est) return [];
    const k = l + est.T;
    if (!tareasMemo || tareasMemo.k !== k) tareasMemo = { k, v: misTareasTp(l, est.T) };
    return tareasMemo.v;
  };

  /* Las tareas hechas sobreviven a recargar la página. */
  const claveHechas = () => "jg.topo." + pid + "." + uid;
  const hechas = new Set();
  function cargaHechas() {
    try { const a = JSON.parse(localStorage.getItem(claveHechas()) || "[]"); if (Array.isArray(a)) a.forEach(x => Number.isInteger(x) && hechas.add(x)); } catch {}
  }
  function guardaHechas() { try { localStorage.setItem(claveHechas(), JSON.stringify([...hechas])); } catch {} }
  const pendientes = () => misTareas().filter(i => !hechas.has(i));
  const reales = () => miRol() === "tecnico" ? misTareas().filter(i => hechas.has(i)).length : 0;

  /* ---------- envío ---------- */
  function conTope(promesa) {
    let t;
    return Promise.race([promesa, new Promise((_, no) => { t = setTimeout(() => no(new Error("la jugada no vuelve")), ENVIO_MAX); })])
      .finally(() => clearTimeout(t));
  }
  const conHora = j => ({ ...j, at: Math.round(ahora()) });
  function manda(j) {
    return conTope(jugar(conHora(j))).catch(err => { console.warn("[topo]", err); return false; });
  }
  function automata(clave, j) {
    const t = hechos.get(clave);
    if (t && Date.now() - t < REENVIO_MS) return;
    hechos.set(clave, Date.now());
    const reintenta = () => { if (!muerto && hechos.get(clave)) { hechos.delete(clave); luego(automatismos, 800); } };
    Promise.resolve().then(() => typeof j === "function" ? j() : j)
      .then(x => x ? conTope(jugar(conHora(x))) : true)
      .then(ok => { if (!ok) reintenta(); })
      .catch(err => { console.warn("[topo]", err); reintenta(); });
  }

  function automatismos() {
    if (!est || ctx.mirando || !jugador(uid) || est.fuera[uid]) return;
    const s = miSec();
    if (!s) return;
    if (est.fase === "fin") {
      if (!est.semillas[uid]) automata("s", { t: "s", uid, sem: s.sem, sal: s.sal });
      return;
    }
    if (est.fase !== "jugando") return;
    if (est.etapa === "reparto") {
      const R = est.reparto, m = R.orden.length;
      if (est.debe[0] !== uid) return;
      const lr = llaveRepTp(llaveTp(s.sem, s.sal), R.e);
      automata("r" + R.e + ":" + R.paso, () => R.paso < m
        ? { t: "mezcla", uid, e: R.e, x: mezclaPr(R.x, lr, m) }
        : { t: "quita", uid, e: R.e, x: quitaPr(R.x, lr, m, m, R.orden.indexOf(uid)) });
      return;
    }
    /* Si me expulsaron, mi papel ya no es secreto: lo revelo para que se sepa qué era. */
    if (est.muertos[uid] && est.muertos[uid].como === "expulsado" && !est.semillas[uid]) automata("s", { t: "s", uid, sem: s.sem, sal: s.sal });
    const C = est.censo, rol = miRol();
    if (C && rol && C.part.includes(uid) && !C.v[uid] && ahora() >= C.desde + TP_T.censo + (asiento(uid) || 0) * 140) {
      const o = { tareas: reales(), vivo: vivo(), topo: rol === "topo", luces: pidoSab === "luces", gen: pidoSab === "gen" };
      if (pidoSab) pidoSabF = C.f;
      automata("c" + C.f, () => ({ t: "c", uid, f: C.f, v: censoTp(est, est.jugadores, uid, s, o) }));
    }
  }

  /* ---------- montar ---------- */
  function montar(el) {
    host = el;
    cargaHechas();
    host.innerHTML = `<div class="jg-tp2">
      <p class="jg-yemas-aviso jg-yemas-red jg-tp2-red" role="status" hidden></p>
      <div class="jg-tp2-escena" tabindex="0" aria-label="La planta: muévete con WASD o las flechas">
        <canvas class="jg-tp2-lienzo"></canvas>
        <div class="jg-tp2-hud">
          <div class="jg-tp2-arriba">
            <div class="jg-tp2-tareas" data-z="tareas"></div>
            <div class="jg-tp2-centro"><div data-z="alerta"></div><div class="jg-tp2-lugar" data-z="lugar"></div></div>
            <div class="jg-tp2-der" data-z="rol"></div>
          </div>
          <div class="jg-tp2-toast" data-z="toast" aria-live="polite"></div>
          <div class="jg-tp2-botones" data-z="botones"></div>
          <div class="jg-tp2-joy" hidden><i></i></div>
        </div>
        <canvas class="jg-tp2-minimapa" hidden></canvas>
        <div class="jg-tp2-capa" data-z="capa" hidden></div>
      </div>
      <div class="jg-tp2-final" data-z="final"></div>
    </div>`;
    escena = $(".jg-tp2-escena");
    lienzo = $(".jg-tp2-lienzo"); g = lienzo.getContext("2d");
    niebla = document.createElement("canvas"); gn = niebla.getContext("2d");
    mini = $(".jg-tp2-minimapa");
    host.addEventListener("click", alClic);
    /* Recordar si la lista de tareas está plegada: el HUD se rehace al cambiar una tarea. */
    host.addEventListener("toggle", e => { if (e.target.classList?.contains("jg-tp2-lista")) firmas.listaAbierta = e.target.open; }, true);
    document.addEventListener("keydown", alTecla);
    document.addEventListener("keyup", alSoltar);
    window.addEventListener("blur", sueltaTodo);
    lienzo.addEventListener("pointerdown", alTocar);
    lienzo.addEventListener("pointermove", alArrastrar);
    lienzo.addEventListener("pointerup", alLevantar);
    lienzo.addEventListener("pointercancel", alLevantar);
    document.addEventListener("visibilitychange", alVolver);
    if (typeof ResizeObserver !== "undefined") { const ro = new ResizeObserver(mide); ro.observe(escena); temporizadores.add({ ro }); }
    window.addEventListener("resize", mide);
    mide();
    latido = setInterval(late, LATIDO_MS);
    raf = requestAnimationFrame(cuadro);
    pideSecreto();
  }

  function destruir() {
    muerto = true;
    cancelAnimationFrame(raf);
    clearInterval(latido); clearTimeout(relojFin);
    paraDirecto();
    for (const t of temporizadores) { if (t && t.ro) t.ro.disconnect(); else clearTimeout(t); }
    temporizadores.clear();
    if (cierraMini) { cierraMini(); cierraMini = null; }
    document.removeEventListener("keydown", alTecla);
    document.removeEventListener("keyup", alSoltar);
    document.removeEventListener("visibilitychange", alVolver);
    window.removeEventListener("blur", sueltaTodo);
    window.removeEventListener("resize", mide);
    if (host) { host.removeEventListener("click", alClic); host.innerHTML = ""; }
    host = null;
  }

  function mide() {
    if (!escena || !lienzo) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    ancho = Math.max(1, escena.clientWidth); alto = Math.max(1, escena.clientHeight);
    lienzo.width = Math.round(ancho * dpr); lienzo.height = Math.round(alto * dpr);
    niebla.width = lienzo.width; niebla.height = lienzo.height;
    /* Unas 22 × 14 casillas a la vista, más o menos según la forma de la pantalla. */
    esc0 = Math.max(0.55, Math.min(2.4, Math.sqrt((ancho * alto) / (22 * 14 * TP_TILE * TP_TILE))));
    firmas.botones = "";
  }

  /* ---------- entrada ---------- */
  const movible = () => juego() && est.etapa === "juego" && !cierraMini && yo.tun < 0 && yo.colocado;
  function alTecla(e) {
    if (muerto || ES_CAMPO(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (!est || !juego() || !host || !host.isConnected) return;
    const mueve = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"];
    if (mueve.includes(k)) {
      if (est.etapa !== "juego") return;
      e.preventDefault();
      if (yo.tun >= 0 && !e.repeat && (k === "a" || k === "arrowleft" || k === "d" || k === "arrowright")) { cambiaTunel(k === "a" || k === "arrowleft" ? -1 : 1); return; }
      teclas.add(k);
      return;
    }
    if (cierraMini || e.repeat) return;
    if (k === "e" || k === " ") { e.preventDefault(); accion("usar"); }
    else if (k === "q") accion("atacar");
    else if (k === "r") accion("reportar");
    else if (k === "f") accion("sabotear");
    else if (k === "m") { verMapa = !verMapa; firmas.botones = ""; }
    else if (k === "escape" && verMapa) { verMapa = false; firmas.botones = ""; }
  }
  function alSoltar(e) { teclas.delete(e.key.toLowerCase()); }
  function sueltaTodo() { teclas.clear(); joy.id = null; pintaJoy(); }
  function alTocar(e) {
    if (e.pointerType === "mouse" || !movible()) return;
    const r = lienzo.getBoundingClientRect();
    if (e.clientX - r.left > r.width * 0.6) return;
    joy.id = e.pointerId; joy.ox = joy.x = e.clientX - r.left; joy.oy = joy.y = e.clientY - r.top;
    lienzo.setPointerCapture?.(e.pointerId);
    pintaJoy();
  }
  function alArrastrar(e) {
    if (e.pointerId !== joy.id) return;
    const r = lienzo.getBoundingClientRect();
    joy.x = e.clientX - r.left; joy.y = e.clientY - r.top;
    pintaJoy();
  }
  function alLevantar(e) { if (e.pointerId === joy.id) { joy.id = null; pintaJoy(); } }
  function pintaJoy() {
    const el = $(".jg-tp2-joy");
    if (!el) return;
    el.hidden = joy.id == null;
    if (joy.id == null) return;
    const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy), m = Math.min(1, d / 50);
    el.style.left = joy.ox + "px"; el.style.top = joy.oy + "px";
    el.firstChild.style.transform = `translate(${d ? dx / d * m * 34 : 0}px, ${d ? dy / d * m * 34 : 0}px)`;
  }
  function direccion() {
    let x = 0, y = 0;
    if (teclas.has("a") || teclas.has("arrowleft")) x--;
    if (teclas.has("d") || teclas.has("arrowright")) x++;
    if (teclas.has("w") || teclas.has("arrowup")) y--;
    if (teclas.has("s") || teclas.has("arrowdown")) y++;
    if (joy.id != null) {
      const dx = joy.x - joy.ox, dy = joy.y - joy.oy, d = Math.hypot(dx, dy);
      if (d > 8) { const m = Math.min(1, d / 50); x = dx / d * m; y = dy / d * m; }
    }
    const d = Math.hypot(x, y);
    return d > 1 ? { x: x / d, y: y / d } : { x, y };
  }

  /* ---------- lo que tengo al alcance ---------- */
  const cuerpos = () => (est && est.cuerpos) || [];
  function alcance() {
    const r = { usar: null, atacar: null, reportar: null, sabotear: false };
    if (!juego() || est.etapa !== "juego" || !yo.colocado) return r;
    const rol = miRol(), v = vivo(), B = est.sabotaje;
    if (yo.tun >= 0) { r.usar = { tipo: "salir", txt: "Salir del túnel", ico: "⬆️" }; return r; }
    if (v && B) {
      if (B.tipo === "luces") {
        const c = pxTp(TP_MAPA.luces);
        if (Math.hypot(c.x - yo.x, c.y - yo.y) <= TP_ALCANCE.usar) r.usar = { tipo: "luces", txt: "Arreglar las luces", ico: "💡" };
      } else {
        TP_MAPA.paneles.forEach((pn, i) => {
          const c = pxTp(pn);
          if (!r.usar && !B.paneles[i] && !Object.values(B.paneles).includes(uid) && Math.hypot(c.x - yo.x, c.y - yo.y) <= TP_ALCANCE.usar)
            r.usar = { tipo: "panel", i, txt: "Sostener el panel", ico: "⚡" };
        });
      }
    }
    if (!r.usar && rol) {
      const lista = TP_MAPA.estaciones.map((e, i) => pendientes().includes(i) ? pxTp(e) : null);
      const i = cercanoTp(lista, yo.x, yo.y, TP_ALCANCE.usar);
      if (i >= 0) r.usar = { tipo: "tarea", i, txt: rol === "topo" ? "Fingir la tarea" : "Hacer la tarea", ico: "🔧" };
    }
    if (!r.usar && v) {
      const c = pxTp(TP_MAPA.boton);
      if (Math.hypot(c.x - yo.x, c.y - yo.y) <= TP_ALCANCE.boton) r.usar = { tipo: "boton", txt: "Reunión de emergencia", ico: "🚨" };
    }
    if (!r.usar && v && rol === "topo") {
      const i = cercanoTp(TP_MAPA.tuneles.map(pxTp), yo.x, yo.y, TP_ALCANCE.usar);
      if (i >= 0) r.usar = { tipo: "tunel", i, txt: "Meterse al túnel", ico: "🕳️" };
    }
    if (v) {
      const i = cercanoTp(cuerpos().map(c => seVeTp(yo.x, yo.y, c.x, c.y, TP_ALCANCE.reportar) ? c : null), yo.x, yo.y, TP_ALCANCE.reportar);
      if (i >= 0) r.reportar = cuerpos()[i].uid;
    }
    if (v && rol === "topo") {
      let mejor = null, md = TP_ALCANCE.atacar;
      for (const [u, o] of otros) {
        if (!est.vivos[u] || est.fuera[u] || o.g || o.tn) continue;
        const d = Math.hypot(o.x - yo.x, o.y - yo.y);
        if (d <= md && seVeTp(yo.x, yo.y, o.x, o.y, md)) { md = d; mejor = u; }
      }
      r.atacar = mejor;
    }
    if (rol === "topo") r.sabotear = true;
    return r;
  }
  const enfriaFalta = () => {
    if (!est || !est.tramo) return 0;
    const t = ahora(), base = Math.max(est.tramo.desde + TP_T.enfria0, ultAtaque ? ultAtaque + TP_T.enfria : 0);
    return Math.max(0, base - t);
  };
  const sabFalta = () => {
    if (!est || !est.tramo) return 0;
    const t = ahora();
    return Math.max(0, est.tramo.desde + TP_T.inicio - t, est.finSab + TP_T.sabEspera - t);
  };

  function accion(que, extra) {
    if (!juego() || est.etapa !== "juego") return;
    const r = alcance();
    if (que === "usar" && r.usar) usa(r.usar);
    else if (que === "atacar" && r.atacar && enfriaFalta() <= 0) ataca(r.atacar);
    else if (que === "atacar" && r.atacar) toast("Todavía no puedes atacar: " + Math.ceil(enfriaFalta() / 1000) + " s.");
    else if (que === "reportar" && r.reportar) reporta(r.reportar);
    else if (que === "sabotear" && r.sabotear) sabotea(extra);
  }
  function usa(o) {
    if (o.tipo === "salir") { yo.tun = -1; suena("salta"); return; }
    if (o.tipo === "tunel") { const t = pxTp(TP_MAPA.tuneles[o.i]); yo.tun = o.i; yo.x = t.x; yo.y = t.y; suena("cae"); toast("En el túnel: ◀ ▶ para cambiar de madriguera, E para salir."); return; }
    if (o.tipo === "boton") {
      if (est.botones[uid]) { toast("Ya usaste tu reunión de emergencia."); return; }
      if (est.sabotaje && est.sabotaje.tipo === "gen") { toast("Con el generador saboteado no se puede llamar a reunión."); return; }
      const falta = est.tramo.desde + TP_T.boton - ahora();
      if (falta > 0) { toast("El botón se activa en " + Math.ceil(falta / 1000) + " s."); return; }
      if (!confirm("¿Llamar a reunión de emergencia? Solo tienes una por partida.")) return;
      manda({ t: "reunion", uid });
      return;
    }
    if (o.tipo === "tarea") {
      const E = TP_MAPA.estaciones[o.i];
      tareaAbierta = o.i;
      teclas.clear();
      cierraMini = abreMini(E.mini, {
        titulo: E.n,
        alAcabar: () => {
          cierraMini = null; tareaAbierta = -1;
          if (!hechas.has(o.i)) { hechas.add(o.i); guardaHechas(); }
          if (miRol() === "tecnico") toast("✔ Tarea hecha: " + E.n);
          firmas.tareas = "";
        },
        alCerrar: () => { cierraMini = null; tareaAbierta = -1; }
      });
      return;
    }
    if (o.tipo === "luces" || o.tipo === "panel") {
      teclas.clear();
      cierraMini = abreMini(o.tipo === "luces" ? "interruptores" : "mantener", {
        titulo: o.tipo === "luces" ? TP_MAPA.luces.n : TP_MAPA.paneles[o.i].n,
        alAcabar: () => { cierraMini = null; manda(o.tipo === "luces" ? { t: "repara", uid, s: "luces" } : { t: "repara", uid, s: "gen", p: o.i }); },
        alCerrar: () => { cierraMini = null; }
      });
    }
  }
  function cambiaTunel(paso) {
    if (yo.tun < 0) return;
    const red = TP_MAPA.tuneles[yo.tun].red, misma = TP_MAPA.tuneles.map((t, i) => t.red === red ? i : -1).filter(i => i >= 0);
    const k = (misma.indexOf(yo.tun) + paso + misma.length) % misma.length;
    yo.tun = misma[k];
    const t = pxTp(TP_MAPA.tuneles[yo.tun]);
    yo.x = t.x; yo.y = t.y;
    suena("clic");
  }

  /* ---------- atacar ---------- */
  let ataqueEnCurso = null;
  function ataca(u) {
    if (!malla || !malla.sano(u)) { toast("Sin conexión directa con " + nombre(u) + ": no se le puede atacar."); return; }
    const o = otros.get(u);
    const n = Math.random().toString(36).slice(2, 10);
    /* `y` es el tipo del mensaje: la posición del atacante va en `px`/`py`. */
    malla.envia({ y: "mata", n, px: Math.round(yo.x), py: Math.round(yo.y), tr: tramoN }, [u]);
    ataqueEnCurso = { n, u, t: Date.now() };
    ultAtaque = ahora();
    if (o) { yo.x = o.x; yo.y = o.y; }
    suena("revienta");
  }
  function recibeAtaque(u, d) {
    if (!juego() || est.etapa !== "juego" || !vivo() || muerteVista) return;
    if (u === uid || !est.vivos[u] || est.fuera[u] || d.tr !== tramoN || typeof d.n !== "string") return;
    const lejos = (x, y) => !Number.isFinite(x) || !Number.isFinite(y) || Math.hypot(x - yo.x, y - yo.y) > TP_ALCANCE.atacar * 2.2;
    const o = otros.get(u);
    if (lejos(d.px, d.py) || (o && lejos(o.x, o.y))) return;
    if (miRol() === "topo") { malla.envia({ y: "nocae", n: d.n.slice(0, 12) }, [u]); toast("🕳️ " + Nombre(u) + " intentó atacarte: también es topo."); return; }
    if (miRol() !== "tecnico") return;
    const ll = miLlave();
    if (!ll) return;
    muerteVista = true; muerteTxt = "Te atacó " + Nombre(u) + "."; muerteHasta = Date.now() + 4500;
    yo.tun = -1;
    if (cierraMini) { cierraMini(); cierraMini = null; }
    malla.envia({ y: "cae", n: d.n.slice(0, 12) }, [u]);
    suena("pierde");
    automata("muere", { t: "muere", uid, x: Math.round(yo.x), y: Math.round(yo.y), por: porTp(ll, asiento(u)) });
  }
  function respuestaAtaque(u, d) {
    if (!ataqueEnCurso || ataqueEnCurso.u !== u || ataqueEnCurso.n !== d.n) return;
    ataqueEnCurso = null;
    if (d.y === "nocae") { ultAtaque = 0; toast("🕳️ " + Nombre(u) + " no cae: también es topo."); }
  }

  function reporta(c) {
    manda({ t: "reunion", uid, cuerpo: c });
  }
  function sabotea(tipo) {
    if (!tipo) { abreSabotaje(); return; }
    if (est.sabotaje) { toast("Ya hay un sabotaje en marcha."); return; }
    const f = sabFalta();
    if (f > 0) { toast("Podrás sabotear en " + Math.ceil(f / 1000) + " s."); return; }
    pidoSab = tipo; pidoSabF = ""; avisoSab = Date.now();
    toast(tipo === "gen" ? "⚡ Sabotaje del generador en camino…" : "💡 Apagón en camino…");
  }
  function abreSabotaje() {
    const capa = $('[data-z="capa"]');
    if (!capa) return;
    capa.hidden = false;
    capa.dataset.que = "sabotaje";
    capa.innerHTML = `<div class="jg-tp2-dialogo"><h3>Sabotear</h3>
      <p>Tarda unos segundos en notarse (viaja escondido en el siguiente censo).</p>
      <div class="jg-tp2-sab"><button class="btn" data-sab="luces">💡 Apagón<small>Los técnicos casi no ven hasta que alguien arregle el Cuadro eléctrico.</small></button>
      <button class="btn" data-sab="gen">⚡ Generador<small>${TP_T.gen / 1000} s para que dos personas sostengan los dos paneles, o ganan los topos.</small></button></div>
      <button class="btn2" data-cierra>Cancelar</button></div>`;
  }
  function cierraCapa() { const c = $('[data-z="capa"]'); if (c && c.dataset.que === "sabotaje") { c.hidden = true; c.dataset.que = ""; c.innerHTML = ""; } }

  /* ---------- clics del HUD ---------- */
  function alClic(ev) {
    const b = ev.target.closest("button");
    if (!b || !host.contains(b)) return;
    if (b.dataset.acc) { accion(b.dataset.acc); escena?.focus({ preventScroll: true }); return; }
    if (b.dataset.sab) { cierraCapa(); sabotea(b.dataset.sab); return; }
    if (b.dataset.cierra != null) { cierraCapa(); return; }
    if (b.dataset.mapa != null) { verMapa = !verMapa; firmas.botones = ""; return; }
    if (b.dataset.tunel) { cambiaTunel(+b.dataset.tunel); return; }
    if (b.dataset.ocultarol != null) { ocultaRol = !ocultaRol; firmas.rol = ""; return; }
    if (b.dataset.voto != null) { voto = b.dataset.voto; firmas.capa = ""; pintaCapa(); return; }
    if (b.dataset.votar != null) {
      if (voto == null || !est.reunion || est.reunion.votos[uid] !== undefined) return;
      manda({ t: "vota", uid, a: voto });
      suena("ficha");
      return;
    }
  }

  /* ---------- el cuadro ---------- */
  function cuadro(t) {
    raf = requestAnimationFrame(cuadro);
    if (muerto || !g || !est) return;
    const dt = Math.min(0.06, ultCuadro ? (t - ultCuadro) / 1000 : 0);
    ultCuadro = t;
    leeOtros(dt);
    if (movible()) {
      const d = direccion(), fan = !vivo();
      const v = TP_VEL * (fan ? 1.2 : 1) * dt;
      yo.m = d.x || d.y ? 1 : 0;
      if (yo.m) {
        const n = mueveTp(yo.x, yo.y, d.x * v, d.y * v, fan);
        yo.x = n.x; yo.y = n.y;
        if (d.x) yo.d = d.x < 0 ? -1 : 1;
        yo.fase += dt * 9;
      }
    } else yo.m = 0;
    mandaEstado(t);
    pinta(t);
  }

  /* ---------- pintar la planta ---------- */
  const caras = (() => {
    /* Las caras de pared que miran al sur (la roca encima del suelo): se
       pintan como un muro con algo de altura. */
    const out = [], { w, h } = TP_MAPA;
    const suelo = (i, j) => { const s = TP_MAPA.salas.some(r => i >= r.x && i < r.x + r.w && j >= r.y && j < r.y + r.h); return s || TP_MAPA.pasillos.some(([x, y, ww, hh]) => i >= x && i < x + ww && j >= y && j < y + hh); };
    for (let j = 1; j < h; j++) {
      let ini = -1;
      for (let i = 0; i <= w; i++) {
        const es = i < w && suelo(i, j) && !suelo(i, j - 1);
        if (es && ini < 0) ini = i;
        if (!es && ini >= 0) { out.push([ini, j, i - ini]); ini = -1; }
      }
    }
    return out;
  })();
  function camara() {
    const W = TP_MAPA.w * TP_TILE, Hm = TP_MAPA.h * TP_TILE;
    /* Quien mira (o la partida ya acabada) ve la planta entera. */
    if (!juego() || !yo.colocado || est.etapa === "reparto") {
      const s = Math.min(lienzo.width / (W + 2 * TP_TILE), lienzo.height / (Hm + 2 * TP_TILE));
      return { s, ox: (lienzo.width - W * s) / 2, oy: (lienzo.height - Hm * s) / 2 };
    }
    const s = esc0 * dpr;
    return { s, ox: lienzo.width / 2 - yo.x * s, oy: lienzo.height / 2 - yo.y * s };
  }
  function pinta(t) {
    const C = camara();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = "#07090c";
    g.fillRect(0, 0, lienzo.width, lienzo.height);
    g.setTransform(C.s, 0, 0, C.s, C.ox, C.oy);
    pintaPlanta(t);
    pintaGente(t);
    const R = radioVista();
    if (!veTodo() && est.etapa !== "reparto") pintaNiebla(C, R);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (!veTodo()) pintaFlechas(C);
    if (t - ultHud > 120) { ultHud = t; pintaHud(t); }
    if (verMapa) pintaMinimapa(); else if (!mini.hidden) mini.hidden = true;
  }
  const radioVista = () => {
    const rol = miRol();
    if (rol === "topo") return TP_VISTA.topo;
    return est.sabotaje && est.sabotaje.tipo === "luces" ? TP_VISTA.apagon : TP_VISTA.tecnico;
  };
  function pintaPlanta(t) {
    const T = TP_TILE, M = TP_MAPA;
    g.fillStyle = "#14110e";
    g.fillRect(-T * 2, -T * 2, (M.w + 4) * T, (M.h + 4) * T);
    /* Vetas de roca. */
    g.fillStyle = "#1b1712";
    for (let j = 0; j < M.h; j += 3) for (let i = (j % 2) * 2; i < M.w; i += 5) g.fillRect(i * T + 6, j * T + 10, T * 1.4, 3);
    g.fillStyle = "#2a2a2e";
    for (const [x, y, w, h] of M.pasillos) g.fillRect(x * T, y * T, w * T, h * T);
    for (const s of M.salas) { g.fillStyle = s.piso; g.fillRect(s.x * T, s.y * T, s.w * T, s.h * T); }
    /* Baldosas. */
    g.strokeStyle = "rgba(255,255,255,0.045)"; g.lineWidth = 1;
    g.beginPath();
    for (const s of M.salas) {
      for (let i = 1; i < s.w; i++) { g.moveTo((s.x + i) * T, s.y * T); g.lineTo((s.x + i) * T, (s.y + s.h) * T); }
      for (let j = 1; j < s.h; j++) { g.moveTo(s.x * T, (s.y + j) * T); g.lineTo((s.x + s.w) * T, (s.y + j) * T); }
    }
    g.stroke();
    /* Franjas amarillas de los pasillos. */
    g.fillStyle = "rgba(245,195,80,0.18)";
    for (const [x, y, w, h] of M.pasillos) {
      if (w >= h) { g.fillRect(x * T, (y + h / 2) * T - 1.5, w * T, 3); } else { g.fillRect((x + w / 2) * T - 1.5, y * T, 3, h * T); }
    }
    /* Muros. */
    for (const [i, j, w] of caras) {
      g.fillStyle = "#3a332b"; g.fillRect(i * T, j * T - 10, w * T, 10);
      g.fillStyle = "#4b4237"; g.fillRect(i * T, j * T - 12, w * T, 3);
      g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(i * T, j * T, w * T, 5);
    }
    /* Nombres de las salas. */
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "700 15px system-ui, sans-serif";
    for (const s of M.salas) { g.fillStyle = "rgba(255,255,255,0.13)"; g.fillText(s.n.toUpperCase(), (s.x + s.w / 2) * T, (s.y + s.h - 0.8) * T); }
    for (const m of M.muebles) pintaMueble(m);
    /* Túneles. */
    M.tuneles.forEach((tn, i) => {
      const c = pxTp(tn);
      g.fillStyle = "#3b2a1a"; g.beginPath(); g.ellipse(c.x, c.y, 15, 10, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#050302"; g.beginPath(); g.ellipse(c.x, c.y + 1, 10, 6, 0, 0, Math.PI * 2); g.fill();
      if (miRol() === "topo" && vivo()) { g.strokeStyle = yo.tun === i ? "#f5c350" : "rgba(245,195,80,0.35)"; g.lineWidth = 2; g.beginPath(); g.ellipse(c.x, c.y, 18, 13, 0, 0, Math.PI * 2); g.stroke(); }
    });
    /* Estaciones. */
    const pend = new Set(pendientes());
    M.estaciones.forEach((e, i) => {
      const c = pxTp(e), mia = pend.has(i) && juego();
      g.fillStyle = "#1c2a33"; g.strokeStyle = mia ? "#f5c350" : "#4a6170"; g.lineWidth = mia ? 2.5 : 1.5;
      g.beginPath(); g.roundRect(c.x - 11, c.y - 9, 22, 18, 4); g.fill(); g.stroke();
      g.fillStyle = mia ? "#f5c350" : "#7fd1b9"; g.fillRect(c.x - 7, c.y - 5, 14, 6);
      if (mia) {
        const b = Math.sin(t / 220 + i) * 2;
        g.fillStyle = "#f5c350"; g.font = "900 16px system-ui, sans-serif";
        g.fillText("!", c.x, c.y - 20 + b);
      }
    });
    /* El botón de emergencia. */
    const b = pxTp(M.boton);
    g.fillStyle = "#5a0e0e"; g.beginPath(); g.arc(b.x, b.y, 13, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e5484d"; g.beginPath(); g.arc(b.x, b.y - 2, 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,0.4)"; g.beginPath(); g.arc(b.x - 3, b.y - 5, 3, 0, Math.PI * 2); g.fill();
    /* Puntos de sabotaje. */
    const B = est.sabotaje, pulso = 0.5 + 0.5 * Math.sin(t / 160);
    const marca = (o, activo, ico) => {
      const c = pxTp(o);
      g.fillStyle = "#26222a"; g.strokeStyle = activo ? `rgba(255,90,80,${0.5 + pulso / 2})` : "#5c5160"; g.lineWidth = activo ? 3 : 1.5;
      g.beginPath(); g.roundRect(c.x - 10, c.y - 12, 20, 24, 3); g.fill(); g.stroke();
      g.font = "13px system-ui, sans-serif"; g.fillStyle = "#fff"; g.fillText(ico, c.x, c.y);
      if (activo) { g.strokeStyle = `rgba(255,90,80,${0.6 * (1 - pulso)})`; g.lineWidth = 2; g.beginPath(); g.arc(c.x, c.y, 18 + pulso * 16, 0, Math.PI * 2); g.stroke(); }
    };
    marca(M.luces, B && B.tipo === "luces", "💡");
    M.paneles.forEach((pn, i) => marca(pn, B && B.tipo === "gen" && !B.paneles[i], "⚡"));
  }
  function pintaMueble(m) {
    const T = TP_TILE, x = m.x * T, y = m.y * T, w = m.w * T, h = m.h * T;
    const caja = (f, b) => { g.fillStyle = f; g.strokeStyle = b; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, w, h, 5); g.fill(); g.stroke(); };
    if (m.t === "mesa") { caja("#6b4a32", "#3d2a1c"); g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(x + 6, y + 6, w - 12, 4); }
    else if (m.t === "banco") caja("#4e3826", "#2d2016");
    else if (m.t === "tanque") { g.fillStyle = "#3d5a66"; g.strokeStyle = "#22343c"; g.lineWidth = 3; g.beginPath(); g.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = "#7fb3c4"; g.beginPath(); g.arc(x + w / 2 - 8, y + h / 2 - 8, 6, 0, Math.PI * 2); g.fill(); }
    else if (m.t === "maquina") { caja("#5b4a1e", "#2f260f"); g.fillStyle = "#f5c350"; for (let k = 0; k < 4; k++) g.fillRect(x + 10 + k * 26, y + h / 2 - 4, 16, 8); }
    else if (m.t === "caja") { caja("#7a5a32", "#4a361d"); g.strokeStyle = "#4a361d"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + h); g.moveTo(x + w, y); g.lineTo(x, y + h); g.stroke(); }
    else if (m.t === "transformador") { caja("#3e4a5c", "#1f2633"); g.fillStyle = "#f5d90a"; g.beginPath(); g.moveTo(x + w / 2 - 6, y + 8); g.lineTo(x + w / 2 + 2, y + 8); g.lineTo(x + w / 2 - 2, y + h / 2); g.lineTo(x + w / 2 + 6, y + h / 2); g.lineTo(x + w / 2 - 6, y + h - 6); g.fill(); }
    else caja(m.t === "estante" ? "#4a4038" : "#38434a", "#1f2529");
  }

  /* El minero: un obrero de overol del color de su asiento, con cara,
     botas y casco con linterna. Mira hacia `d` (1 derecha, -1 izquierda). */
  const PIEL = ["#f1c9a5", "#d9a679", "#b07a4f", "#8a5a3b", "#f5d6b8", "#c58c5c"];
  function minero(x, y, col, d, fase, op = {}) {
    g.save();
    g.translate(x, y);
    const piel = PIEL[(op.k || 0) % PIEL.length];
    if (op.fantasma) g.globalAlpha = 0.45;
    if (op.cuerpo) {
      /* Tendido de lado, con el casco rodado a un costado. */
      g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(0, 6, 20, 7, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#2a2a30"; g.fillRect(-20, 0, 7, 5); g.fillRect(-20, 6, 7, 5);
      g.fillStyle = col; g.strokeStyle = "rgba(0,0,0,0.55)"; g.lineWidth = 2;
      g.beginPath(); g.roundRect(-14, -3, 22, 15, 5); g.fill(); g.stroke();
      g.fillStyle = piel; g.beginPath(); g.arc(13, 4, 6.5, 0, Math.PI * 2); g.fill(); g.stroke();
      g.strokeStyle = "#1a1a1a"; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(12, 1); g.lineTo(15, 4); g.moveTo(15, 1); g.lineTo(12, 4); g.stroke();
      g.fillStyle = "#f5c350"; g.save(); g.translate(22, -6); g.rotate(0.9);
      g.beginPath(); g.arc(0, 0, 6, Math.PI, 0); g.closePath(); g.fill(); g.restore();
      g.restore();
      return;
    }
    const pierna = op.mueve ? Math.sin(fase) * 3 : 0;
    if (!op.fantasma) { g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(0, 15, 11, 4, 0, 0, Math.PI * 2); g.fill(); }
    g.scale(d, 1);
    if (op.fantasma) {
      g.fillStyle = col; g.beginPath(); g.moveTo(-9, 4);
      for (let k = 0; k <= 4; k++) g.lineTo(-9 + k * 4.5, 13 + (k % 2 ? -3 : 1) + Math.sin(performance.now() / 200 + k) * 1.2);
      g.lineTo(9, 4); g.closePath(); g.fill();
    } else {
      /* Botas. */
      g.fillStyle = "#2a2a30";
      g.beginPath(); g.roundRect(-7, 8 + pierna, 6, 7, 2); g.fill();
      g.beginPath(); g.roundRect(1, 8 - pierna, 6, 7, 2); g.fill();
    }
    /* Overol: el color de quien juega, con tirantes y bolsillo. */
    g.fillStyle = col; g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 1.8;
    g.beginPath(); g.roundRect(-9, -3, 18, 13, 4); g.fill(); g.stroke();
    g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-5, -3); g.lineTo(-5, 3); g.moveTo(5, -3); g.lineTo(5, 3); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(-4, 3, 8, 4);
    /* Brazo con el pico al hombro. */
    g.strokeStyle = "#6b4a2b"; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(9, 6); g.lineTo(14, -10); g.stroke();
    g.strokeStyle = "#9aa4ad"; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(9, -11); g.quadraticCurveTo(14, -14, 19, -9); g.stroke();
    g.fillStyle = piel; g.beginPath(); g.arc(9.5, 5, 2.6, 0, Math.PI * 2); g.fill();
    /* Cabeza. */
    g.fillStyle = piel; g.strokeStyle = "rgba(0,0,0,0.45)"; g.lineWidth = 1.5;
    g.beginPath(); g.arc(0, -10, 7.5, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#1a1a1a";
    g.beginPath(); g.arc(2.2, -10, 1.3, 0, Math.PI * 2); g.arc(5.6, -10, 1.3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(0,0,0,0.55)"; g.lineWidth = 1.1;
    g.beginPath(); g.arc(4, -7.6, 1.8, 0.2, Math.PI - 0.2); g.stroke();
    /* Casco con linterna. */
    g.fillStyle = "#f5c350"; g.strokeStyle = "#8a6a1c"; g.lineWidth = 1.5;
    g.beginPath(); g.arc(0, -13, 8.5, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.fillRect(-10, -14, 20, 2.6);
    g.fillStyle = "#fff8d0"; g.beginPath(); g.arc(6.5, -17, 2.6, 0, Math.PI * 2); g.fill();
    g.restore();
    if (op.nombre) {
      g.font = "700 11px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "bottom";
      g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,0.75)"; g.strokeText(op.nombre, x, y - 26);
      g.fillStyle = op.rojo ? "#ff6b5c" : "#fff"; g.fillText(op.nombre, x, y - 26);
    }
  }
  function pintaGente(t) {
    if (est.etapa === "reparto") return;
    const R = radioVista(), todo = veTodo();
    for (const c of cuerpos()) {
      if (todo || seVeTp(yo.x, yo.y, c.x, c.y, R)) minero(c.x, c.y, color(c.uid), 1, 0, { cuerpo: true, k: asiento(c.uid) });
    }
    const lista = [];
    for (const [u, o] of otros) {
      if (!esJugador(u)) continue;
      const fan = o.g || !est.vivos[u];
      if (fan && !todo) continue;
      if (o.tn && !(todo || (miRol() === "topo" && vivo()))) continue;
      if (!todo && !seVeTp(yo.x, yo.y, o.x, o.y, R)) continue;
      lista.push({ u, x: o.x, y: o.y, d: o.d, f: o.fase || 0, m: o.m, fan, tn: o.tn });
    }
    if (!ctx.mirando && esJugador(uid) && !est.fuera[uid] && yo.colocado) lista.push({ u: uid, x: yo.x, y: yo.y, d: yo.d, f: yo.fase, m: yo.m, fan: !vivo(), tn: yo.tun >= 0 });
    lista.sort((a, b) => a.y - b.y);
    for (const q of lista) {
      if (q.tn) {
        g.save(); g.globalAlpha = 0.6; g.fillStyle = color(q.u); g.beginPath(); g.arc(q.x, q.y, 6, 0, Math.PI * 2); g.fill(); g.restore();
        continue;
      }
      minero(q.x, q.y, color(q.u), q.d, q.f, { k: asiento(q.u), fantasma: q.fan, mueve: q.m, nombre: q.u === uid ? "Tú" : (jugador(q.u) || {}).nombre || "?" });
    }
  }
  function pintaNiebla(C, R) {
    const W = niebla.width, Hh = niebla.height;
    gn.setTransform(1, 0, 0, 1, 0, 0);
    gn.globalCompositeOperation = "source-over";
    gn.fillStyle = "rgba(3,5,8,0.93)";
    gn.fillRect(0, 0, W, Hh);
    if (yo.colocado) {
      gn.globalCompositeOperation = "destination-out";
      gn.setTransform(C.s, 0, 0, C.s, C.ox, C.oy);
      const poli = vistaTp(yo.x, yo.y, R, 200);
      const gr = gn.createRadialGradient(yo.x, yo.y, R * 0.25, yo.x, yo.y, R);
      gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(0.75, "rgba(0,0,0,0.9)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      gn.fillStyle = gr;
      gn.beginPath();
      poli.forEach(([x, y], i) => i ? gn.lineTo(x, y) : gn.moveTo(x, y));
      gn.closePath(); gn.fill();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(niebla, 0, 0);
  }
  /* Flechas al borde hacia las tareas pendientes y los sabotajes. */
  function pintaFlechas(C) {
    if (!juego() || est.etapa !== "juego" || !yo.colocado) return;
    const metas = pendientes().map(i => ({ ...pxTp(TP_MAPA.estaciones[i]), c: "#f5c350" }));
    const B = est.sabotaje;
    if (B && B.tipo === "luces") metas.push({ ...pxTp(TP_MAPA.luces), c: "#ff6b5c" });
    if (B && B.tipo === "gen") TP_MAPA.paneles.forEach((pn, i) => { if (!B.paneles[i]) metas.push({ ...pxTp(pn), c: "#ff6b5c" }); });
    const W = lienzo.width, Hh = lienzo.height, m = 26 * dpr;
    for (const o of metas) {
      const sx = o.x * C.s + C.ox, sy = o.y * C.s + C.oy;
      if (sx > m && sx < W - m && sy > m && sy < Hh - m) continue;
      const cx = W / 2, cy = Hh / 2, a = Math.atan2(sy - cy, sx - cx);
      const k = Math.min(Math.abs((W / 2 - m) / Math.cos(a)), Math.abs((Hh / 2 - m) / Math.sin(a)));
      g.save(); g.translate(cx + Math.cos(a) * k, cy + Math.sin(a) * k); g.rotate(a);
      g.fillStyle = o.c; g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 2 * dpr;
      g.beginPath(); g.moveTo(12 * dpr, 0); g.lineTo(-7 * dpr, -8 * dpr); g.lineTo(-7 * dpr, 8 * dpr); g.closePath(); g.fill(); g.stroke();
      g.restore();
    }
  }
  function pintaMinimapa() {
    if (mini.hidden) mini.hidden = false;
    const T = TP_TILE, M = TP_MAPA, w = Math.min(ancho - 24, 560), h = w * M.h / M.w;
    if (mini.width !== Math.round(w * dpr)) { mini.width = Math.round(w * dpr); mini.height = Math.round(h * dpr); mini.style.width = w + "px"; mini.style.height = h + "px"; }
    const k = mini.width / (M.w * T), c = mini.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "rgba(6,10,14,0.92)"; c.fillRect(0, 0, mini.width, mini.height);
    c.setTransform(k, 0, 0, k, 0, 0);
    c.fillStyle = "#2a3a44"; for (const [x, y, ww, hh] of M.pasillos) c.fillRect(x * T, y * T, ww * T, hh * T);
    for (const s of M.salas) { c.fillStyle = "#30505e"; c.fillRect(s.x * T, s.y * T, s.w * T, s.h * T); }
    c.textAlign = "center"; c.textBaseline = "middle"; c.font = `700 ${Math.round(34)}px system-ui, sans-serif`; c.fillStyle = "rgba(255,255,255,0.75)";
    for (const s of M.salas) c.fillText(s.n, (s.x + s.w / 2) * T, (s.y + s.h / 2) * T);
    for (const i of pendientes()) { const p0 = pxTp(M.estaciones[i]); c.fillStyle = "#f5c350"; c.beginPath(); c.arc(p0.x, p0.y, 14, 0, Math.PI * 2); c.fill(); }
    const B = est.sabotaje;
    const rojo = o => { const p0 = pxTp(o); c.fillStyle = "#ff5a50"; c.beginPath(); c.arc(p0.x, p0.y, 18, 0, Math.PI * 2); c.fill(); };
    if (B && B.tipo === "luces") rojo(M.luces);
    if (B && B.tipo === "gen") M.paneles.forEach((pn, i) => { if (!B.paneles[i]) rojo(pn); });
    if (juego() && yo.colocado) { c.fillStyle = color(uid); c.strokeStyle = "#fff"; c.lineWidth = 8; c.beginPath(); c.arc(yo.x, yo.y, 22, 0, Math.PI * 2); c.fill(); c.stroke(); }
  }

  /* ---------- el HUD ---------- */
  const zona = z => $(`[data-z="${z}"]`);
  const pon = (z, html) => { const el = zona(z); if (el && firmas[z] !== html) { firmas[z] = html; el.innerHTML = html; } };
  let toastHasta = 0;
  function toast(txt) { const el = zona("toast"); if (!el) return; el.textContent = txt; el.classList.add("ver"); toastHasta = Date.now() + 3200; }
  function pintaHud(t) {
    const ahoraMs = Date.now();
    if (toastHasta && ahoraMs > toastHasta) { toastHasta = 0; zona("toast")?.classList.remove("ver"); }
    pintaTareas(); pintaRol(); pintaAlerta(); pintaLugar(); pintaBotones(); pintaCapa(); pintaFinal();
  }
  function pintaTareas() {
    if (!est || est.etapa === "reparto") { pon("tareas", ""); return; }
    const pct = est.total ? Math.round(100 * est.progreso / est.total) : 0;
    const rol = miRol();
    const lista = juego() && rol ? misTareas().map(i => {
      const E = TP_MAPA.estaciones[i], s = TP_MAPA.salas[salaEnTp(pxTp(E).x, pxTp(E).y)] || {};
      return `<li class="${hechas.has(i) ? "ok" : ""}">${hechas.has(i) ? "✔" : "○"} ${esc(s.n || "")}: ${esc(E.n)}</li>`;
    }).join("") : "";
    pon("tareas", `<div class="jg-tp2-barra" title="Tareas de toda la planta (se actualiza cada pocos segundos)"><span style="width:${pct}%"></span><b>🔧 Tareas de la planta ${pct}%</b></div>
      ${lista ? `<details class="jg-tp2-lista" ${(firmas.listaAbierta ?? innerWidth > 600) ? "open" : ""}><summary>${rol === "topo" ? "Tareas falsas (para fingir)" : "Tus tareas"}</summary><ul>${lista}</ul></details>` : ""}`);
  }
  function pintaRol() {
    if (!est || ctx.mirando || !jugador(uid)) { pon("rol", ctx.mirando ? `<div class="jg-tp2-rol mira">👀 Mirando</div>` : ""); return; }
    const rol = miRol();
    if (!rol) { pon("rol", ""); return; }
    const topo = rol === "topo";
    pon("rol", `<button class="jg-tp2-rol ${topo ? "topo" : ""} ${ocultaRol ? "oculto" : ""}" data-ocultarol title="Tocar para ocultar o mostrar">${ocultaRol ? "🙈 Papel oculto" : topo ? "🕳️ Eres TOPO" : "🔧 Eres TÉCNICO"}${!vivo() ? " · 👻" : ""}</button>`);
  }
  function pintaAlerta() {
    const B = est && est.etapa === "juego" ? est.sabotaje : null;
    if (!B) { pon("alerta", pidoSab && juego() ? `<div class="jg-tp2-pill">Sabotaje en camino…</div>` : ""); return; }
    if (B.tipo === "luces") pon("alerta", `<div class="jg-tp2-pill alerta">💡 Apagón · arreglen el Cuadro eléctrico (Subestación)</div>`);
    else {
      const s = Math.max(0, Math.ceil((B.hasta - ahora()) / 1000));
      const faltan = TP_MAPA.paneles.filter((pn, i) => !B.paneles[i]).map(pn => pn.n).join(" y ");
      pon("alerta", `<div class="jg-tp2-pill alerta grande">⚡ ¡Generador! ${s} s · falta: ${esc(faltan)}</div>`);
    }
  }
  function pintaLugar() {
    if (!juego() || !yo.colocado || est.etapa !== "juego") { pon("lugar", ""); return; }
    const s = TP_MAPA.salas[salaEnTp(yo.x, yo.y)];
    pon("lugar", yo.tun >= 0 ? "🕳️ En el túnel" : esc(s ? s.i + " " + s.n : "Pasillo"));
  }
  function pintaBotones() {
    if (!juego() || est.etapa !== "juego") { pon("botones", verMapa ? "" : ""); return; }
    const r = alcance(), rol = miRol(), enf = Math.ceil(enfriaFalta() / 1000);
    const b = (acc, ico, txt, activo, extra = "") => `<button class="jg-tp2-acc ${activo ? "" : "apagado"} ${extra}" data-acc="${acc}" ${activo ? "" : "aria-disabled=\"true\""}><span>${ico}</span><small>${txt}</small></button>`;
    let h = "";
    if (yo.tun >= 0) h += `<button class="jg-tp2-acc" data-tunel="-1"><span>◀</span><small>Túnel</small></button><button class="jg-tp2-acc" data-tunel="1"><span>▶</span><small>Túnel</small></button>`;
    h += b("usar", r.usar ? r.usar.ico : "✋", r.usar ? r.usar.txt : "Usar (E)", !!r.usar);
    if (vivo()) h += b("reportar", "📣", "Reportar (R)", !!r.reportar, "rojo");
    if (rol === "topo" && vivo()) h += b("atacar", "🗡️", enf > 0 ? "Atacar · " + enf + " s" : "Atacar (Q)", !!r.atacar && enf <= 0, "rojo");
    if (rol === "topo") { const f = Math.ceil(sabFalta() / 1000); h += b("sabotear", "💥", est.sabotaje ? "Sabotaje activo" : f > 0 ? "Sabotear · " + f + " s" : "Sabotear (F)", !est.sabotaje && f <= 0 && !pidoSab); }
    h += `<button class="jg-tp2-acc chico ${verMapa ? "on" : ""}" data-mapa title="Mapa (M)"><span>🗺️</span><small>Mapa</small></button>`;
    pon("botones", h);
  }

  /* ---------- capas: reparto, papel, muerte, reunión, expulsión ---------- */
  const reloj = ms => Math.max(0, Math.ceil(ms / 1000));
  function pintaCapa() {
    const capa = zona("capa");
    if (!capa || capa.dataset.que === "sabotaje") return;
    const html = capaHtml();
    if (!html) { if (!capa.hidden) { capa.hidden = true; capa.innerHTML = ""; firmas.capa = ""; } return; }
    capa.hidden = false;
    if (firmas.capa !== html) { firmas.capa = html; capa.innerHTML = html; }
  }
  function capaHtml() {
    if (!est) return "";
    if (est.fase === "espera") return "";
    if (est.etapa === "reparto") {
      const falta = est.debe.map(nombre).join(", ");
      return `<div class="jg-tp2-dialogo"><h3>🃏 Repartiendo los papeles en secreto…</h3><p>Cada pantalla baraja con su propio candado: ni quien abrió la sala sabe quién es el topo.</p><p class="tenue">Esperando a ${esc(falta || "…")}.</p></div>`;
    }
    if (est.fase === "fin") return "";
    const ms = Date.now();
    if (introHasta > ms && miRol()) {
      const topo = miRol() === "topo";
      return `<div class="jg-tp2-intro ${topo ? "topo" : ""}"><div class="g">${topo ? "🕳️" : "🔧"}</div><h2>${topo ? "Eres TOPO" : "Eres TÉCNICO"}</h2>
        <p>${topo ? `Ataca sin que te vean (Q), escóndete en los túneles y sabotea (F). Finge tareas. ${est.topos > 1 ? "Hay otro topo, pero no sabes quién es." : ""}` : "Haz tus tareas (las ! amarillas), vigila a los demás y reporta cualquier cuerpo."}</p></div>`;
    }
    if (muerteHasta > ms) return `<div class="jg-tp2-intro muerte"><div class="g">💀</div><h2>Caíste</h2><p>${esc(muerteTxt)} Ahora eres un fantasma: puedes seguir haciendo tus tareas, pero no hables en el chat.</p></div>`;
    if (est.etapa === "reunion") return reunionHtml();
    if (est.etapa === "expulsion") return expulsionHtml();
    return "";
  }
  function reunionHtml() {
    const R = est.reunion, t = ahora(), charla = R.charla - t, queda = R.hasta - t;
    const yoVoto = R.votos[uid];
    const puedo = juego() && vivo() && yoVoto === undefined && charla <= 0;
    const tarj = est.jugadores.map(j => {
      const u = j.uid, muertoJ = !est.vivos[u] || est.fuera[u];
      const sel = voto === u, ya = R.votos[u] !== undefined;
      return `<button class="jg-tp2-cand ${muertoJ ? "muerto" : ""} ${sel ? "sel" : ""}" ${muertoJ || !puedo ? "disabled" : ""} data-voto="${esc(u)}" style="--c:${color(u)}">
        ${ctx.avatar ? `<span class="ava">${ctx.avatar(j, 34)}</span>` : ""}<span class="nom" translate="no">${esc(u === uid ? "Tú" : j.nombre || "?")}</span>
        ${u === R.uid ? `<i title="Llamó a la reunión">📣</i>` : ""}${muertoJ ? "<i>💀</i>" : ya ? `<i title="Ya votó">✓</i>` : ""}</button>`;
    }).join("");
    const titulo = R.cuerpo ? `💀 Cuerpo encontrado: <span translate="no">${esc(Nombre(R.cuerpo))}</span>` : "🚨 Reunión de emergencia";
    const reloj0 = charla > 0 ? `Discusión · se vota en ${reloj(charla)} s` : `Votación · ${reloj(queda)} s`;
    return `<div class="jg-tp2-dialogo reunion"><h3>${titulo}</h3>
      <p class="tenue">Llamó <span translate="no">${esc(Nombre(R.uid))}</span>. Hablen en el chat de la sala. <b>${esc(reloj0)}</b></p>
      <div class="jg-tp2-cands">${tarj}</div>
      ${juego() && vivo() ? (yoVoto !== undefined ? `<p>Votaste${yoVoto ? " a <b translate=\"no\">" + esc(Nombre(yoVoto)) + "</b>" : " saltar"}. Esperando a los demás…</p>`
        : `<div class="jg-tp2-votar"><button class="btn2 ${voto === "" ? "sel" : ""}" data-voto="" ${puedo ? "" : "disabled"}>⏭ Saltar</button>
           <button class="btn" data-votar ${puedo && voto != null ? "" : "disabled"}>Votar${voto ? " a " + esc(Nombre(voto)) : voto === "" ? " saltar" : ""}</button></div>`)
        : `<p class="tenue">${ctx.mirando ? "Estás mirando." : "Los fantasmas no votan ni hablan."}</p>`}
    </div>`;
  }
  function expulsionHtml() {
    const V = est.votaciones[est.votaciones.length - 1];
    if (!V) return "";
    const filas = Object.keys(V.cuenta).sort((a, b) => V.cuenta[b] - V.cuenta[a]).map(u => {
      const quienes = Object.keys(V.votos).filter(x => V.votos[x] === u);
      return `<li><b translate="no" style="color:${color(u)}">${esc(Nombre(u))}</b> ${quienes.map(x => `<i class="chip" style="--c:${color(x)}" title="${esc(Nombre(x))}"></i>`).join("")}</li>`;
    }).join("");
    let res;
    if (!V.expulsado) res = `<h2>No se expulsó a nadie</h2><p>${V.salta >= Math.max(0, ...Object.values(V.cuenta)) ? "Ganó saltar." : "Hubo empate."}</p>`;
    else {
      const rol = est.roles[V.expulsado], espera = Date.now() - (expVista || Date.now()) > 5000;
      res = `<h2>${V.expulsado === uid ? "Te expulsaron" : `Expulsaron a <span translate="no">${esc(nombre(V.expulsado))}</span>`}</h2>
        <p class="era">${rol === "topo" ? "🕳️ Era un topo." : rol === "tecnico" ? "🔧 No era el topo." : espera ? "No reveló su papel." : "…"}</p>`;
    }
    return `<div class="jg-tp2-intro expulsion">${res}<ul class="jg-tp2-tally">${filas}${V.salta ? `<li>⏭ Saltar / sin votar: ${V.salta}</li>` : ""}</ul></div>`;
  }
  let expVista = 0;

  /* ---------- el final ---------- */
  function pintaFinal() {
    if (!est || est.fase !== "fin") { pon("final", ""); return; }
    const rol = u => est.roles[u];
    const gan = est.ganador === "eq:topos" ? "topo" : est.ganador === "eq:tecnicos" ? "tecnico" : "";
    const filas = est.jugadores.map(j => {
      const r = rol(j.uid), m = est.muertos[j.uid];
      return `<li class="${r === gan ? "gana" : ""}"><i class="chip" style="--c:${color(j.uid)}"></i><b translate="no">${esc(j.uid === uid ? "Tú" : j.nombre || "?")}</b>
        <span>${r === "topo" ? "🕳️ Topo" : r === "tecnico" ? "🔧 Técnico" : "¿?"}</span>
        <small>${est.fuera[j.uid] ? "se fue" : m ? (m.como === "expulsado" ? "expulsado" : "cayó") : "vivo"}</small></li>`;
    }).join("");
    const trampa = tramposos.length ? `<div class="jg-tp2-trampa">⚠️ La auditoría encontró: ${tramposos.map(x => `<b translate="no">${esc(Nombre(x.uid))}</b> ${esc(QUE[x.que] || x.que)}`).join("; ")}.</div>` : "";
    pon("final", `<div class="jg-tp2-fin"><h3>${gan === "topo" ? "🕳️ Ganan los topos" : gan === "tecnico" ? "🔧 Ganan los técnicos" : "Partida terminada"}</h3>
      <p>${esc(MOTIVO[est.motivo] || "")}</p><ul>${filas}</ul>${trampa}</div>`);
  }

  /* ---------- latido, fin y auditoría ---------- */
  function late() {
    if (!est || muerto) return;
    if (!sec && secListo && !ctx.mirando) { secPedido = false; secListo = false; pideSecreto(); }
    if (est.fase === "jugando") {
      automatismos();
      /* Un sabotaje pedido que el censo no aceptó (aún no se podía, o hubo reunión). */
      if (pidoSab && (est.sabotaje || (pidoSabF && est.censos.length && est.censos[est.censos.length - 1].f === pidoSabF))) {
        if (!est.sabotaje) toast("La planta no se dejó sabotear todavía.");
        pidoSab = ""; pidoSabF = "";
      }
      if (est.sabotaje && est.sabotaje.tipo === "gen" && est.etapa === "juego" && !document.hidden && Date.now() - avisoSab > 1800) { avisoSab = Date.now(); suena("turno"); }
    }
    else if (est.fase === "fin") cierre();
  }
  function alVolver() { if (!document.hidden && est) { automatismos(); if (est.fase === "fin") listo(); } else sueltaTodo(); }
  function listo() { if (!document.hidden && ctx.listo && !ocupado()) ctx.listo(); }
  const faltanSemillas = () => est.jugadores.some(j => !est.fuera[j.uid] && !est.semillas[j.uid]);
  function ocupado() {
    if (!est || est.fase !== "fin" || (p && p.fin && p.fin.at)) return false;
    if (!finVisto) return true;
    return faltanSemillas() && Date.now() - finVisto < ESPERA_SEMILLAS;
  }
  function cierre() {
    if (muerto || !est || est.fase !== "fin") return;
    if (!finVisto) finVisto = Date.now();
    automatismos();
    if (!ocupado() && !avisadoListo) { avisadoListo = true; listo(); }
    if (ctx.mirando || !jugador(uid)) { clearTimeout(relojFin); if (!(p.fin && p.fin.at)) relojFin = setTimeout(cierre, 1000); return; }
    if (!(p.fin && p.fin.at) && (!faltanSemillas() || Date.now() - finVisto > ESPERA_SEMILLAS))
      Promise.resolve().then(() => {
        if (!muerto && est && est.fase === "fin" && !(p.fin && p.fin.at)) return terminar(est.ganador, est.motivo);
      }).catch(() => {});
    clearTimeout(relojFin);
    relojFin = setTimeout(() => { if (!muerto && est && !(p.fin && p.fin.at)) cierre(); else if (!muerto && !avisadoListo) { avisadoListo = true; listo(); } }, 1000);
  }
  function audita() {
    if (est.fase !== "fin") return;
    const f = Object.keys(est.semillas).length + ":" + est.hist.length;
    if (f === audFirma) return;
    audFirma = f;
    luego(() => {
      try { tramposos = auditaTopo(p, est); firmas.final = ""; }
      catch (e) { console.warn("[topo] auditoría", e); }
    }, 60);
  }

  function sonido(nuevos) {
    if (!nuevos.length || document.hidden) return;
    const hay = e => nuevos.find(x => x.e === e);
    if (hay("fin")) return;
    for (const [e, s] of [["reunion", "entra"], ["sabotaje", "explota"], ["votacion", "golpe"], ["reparado", "hito"], ["vota", "ficha"], ["reparte", "reparte"], ["tramo", "turno"]])
      if (hay(e)) { suena(s); return; }
  }

  /* Al empezar cada tramo (el primero, y tras cada reunión) todos vuelven a la mesa. */
  function nuevoTramo() {
    const n = est.tramo ? est.tramo.n : -1;
    if (n === tramoN) return;
    tramoN = n;
    otros.clear();
    if (cierraMini) { cierraMini(); cierraMini = null; }
    voto = null; expVista = 0;
    if (!juego() && !ctx.mirando) return;
    const a = asiento(uid) ?? 0, s = salidaTp(a, est.jugadores.length);
    yo.x = s.x; yo.y = s.y; yo.tun = -1; yo.colocado = true; yo.d = s.x < pxTp(TP_MAPA.boton).x ? 1 : -1;
    if (n === 0 && miRol()) introHasta = Date.now() + 3800;
  }

  function actualizar(partida, estado) {
    p = partida; est = estado;
    if (est.fase !== "fin") { clearTimeout(relojFin); relojFin = 0; finVisto = 0; avisadoListo = false; }
    if (!host) return;
    const ult = est.hist.length ? est.hist[est.hist.length - 1].i : -1;
    const nuevos = primera ? [] : est.hist.filter(e => e.i > histPrev).slice(-16);
    histPrev = ult;
    if (!primera) sonido(nuevos);
    primera = false;
    if (est.etapa === "juego" || est.etapa === "expulsion" || est.etapa === "reunion") nuevoTramo();
    if (n0(est) && miRol() && rolVisto !== miRol()) { rolVisto = miRol(); if (est.tramo && est.tramo.n === 0 && !introHasta) introHasta = Date.now() + 3800; firmas.rol = ""; }
    if (est.etapa === "reunion" && cierraMini) { cierraMini(); cierraMini = null; }
    if (est.etapa === "reunion") { yo.tun = -1; if (est.reunion.votos[uid] !== undefined) voto = null; }
    if (est.etapa === "expulsion" && !expVista) expVista = Date.now();
    if (est.etapa !== "juego") cierraCapa();
    if (!vivo() && juego()) yo.tun = -1;
    if (est.fase === "jugando" && est.etapa !== "reparto") arrancaDirecto();
    if (partida.fin && !parado) { paraDirecto(); if (juego() || esJugador(uid)) fb.borraYemasVivo(pid); }
    automatismos();
    audita();
    if (est.fase === "fin") cierre();
  }
  const n0 = e => !!(e && e.reparto && e.reparto.mano);

  const pantallaCompleta = () => {
    const pide = escena?.requestFullscreen || escena?.webkitRequestFullscreen;
    if (!pide) return false;
    try { const r = pide.call(escena, { navigationUI: "hide" }); r?.then?.(() => { mide(); escena.focus(); }, () => {}); } catch { return false; }
    return true;
  };

  return { montar, actualizar, destruir, ocupado, pantallaCompleta };
}
