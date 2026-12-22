/* ============================================================
   El Topo — la pantalla: la Planta Madriguera en tiempo real.

   Un canvas con la planta vista desde arriba (`topo-mapa.js`), la cámara
   pegada a tu champi y una niebla que solo deja ver lo que alumbra tu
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
import { TP_T, llaveTp, pkTp, llaveRepTp, misTareasTp, antesTp, confirmaTp, mezclaPr, quitaPr, rolTp, censoTp, porTp, auditaTopo } from "./motor.js";
import {
  TP_MAPA, TP_TILE, TP_RADIO, TP_VEL, TP_ALCANCE, TP_VISTA, TP_PUERTAS, mueveTp, vistaTp, seVeTp, salidaTp, pxTp, salaEnTp, cercanoTp
} from "./topo-mapa.js";
import { abreMini } from "./topo-mini.js";
import { TP_ESCENA_MS } from "./topo-escenas.js";
import { TP_PLANTA } from "./topo-planta.js";
import { TP_COLORES, TP_LETRA, TP_NOMBRE_COLOR, TP_PALETA } from "./topo-estilo.js";
import { TINTA } from "./topo-mano.js";
import { crearElenco, TP_ANIM, TP_GESTOS } from "./topo-personajes.js";
import { guiaTp } from "./topo-guia.js";
import { ico } from "./topo-iconos.js";
import { crearEscenario } from "./topo-escenario.js";
import { apuntador, cargaSonTp, crearOidoTp, musicaTp, sonTp } from "./topo-sonido.js";
import { crearReunion } from "./topo-reunion.js";

const LATIDO_MS = 400;
const ENVIO_MAX = 12000;
const REENVIO_MS = 6000;
const ESPERA_SEMILLAS = 12000;
const ENVIO_RED_MS = 80;     // ~12 estados por segundo
const COLORES = TP_COLORES, NOMBRE_COLOR = TP_NOMBRE_COLOR, PAL = TP_PALETA;
/* La cámara: cuántas casillas se ven (ancho × alto) según la forma de la pantalla. */
const VISTA_H = { w: 17, h: 10 }, VISTA_V = { w: 10, h: 15 };
/* Opción de sala «vista de los champis»: cuánto alcanza la linterna. */
const VISTA_K = { corta: 0.8, normal: 1, larga: 1.25 };
const GUIA_MS = 250;         // cada cuánto se rehace el camino a las tareas
const RECUERDO = 6;          // px de mundo por píxel del recuerdo de la niebla
/* ¿Pantalla táctil? Entonces los botones no dicen la tecla. */
const TACTIL = () => typeof matchMedia === "function" && matchMedia("(pointer:coarse)").matches;

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const QUE = {
  oculta: "no reveló su semilla", reparto: "hizo trampa en el reparto", censo: "mintió en el censo de topos",
  tarea: "se anotó tareas que no tenía", sabotaje: "pidió un sabotaje sin ser topo", ataque: "atacó sin ser topo (o ya caído)",
  espera: "atacó sin respetar la espera entre ataques", cae: "mintió sobre quién lo atacó"
};
const MOTIVO = {
  tareas: "Se completaron todas las tareas de la huerta.",
  limpio: "No queda ningún topo en la huerta.",
  mayoria: "Los topos igualaron a los champis que quedaban.",
  generador: "Nadie bombeó luz a tiempo: el frasco se apagó.",
  abandono: "Los demás se fueron.",
  eterna: "La partida duró demasiado y se cortó en tablas."
};
const DIRS = new Set(["s", "n", "e", "o"]);
const ES_CAMPO = el => !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);

export function crearTopo(ctx) {
  const { uid, pid, jugar, terminar, secreto } = ctx;
  const ahora = () => (ctx.ahora ? ctx.ahora() : Date.now());
  let host = null, escena = null, lienzo = null, g = null, niebla = null, gn = null, velo = null, gv = null, mini = null;
  let muerto = false, p = null, est = null, raf = 0, ultCuadro = 0, latido = 0, relojFin = 0, finVisto = 0, avisadoListo = false;
  let sec = null, secPedido = false, secListo = false, secOk = null;
  let histPrev = -1, primera = true, tramposos = [], audFirma = "", ocultaRol = false, verMapa = false, verGestos = false;
  let tramoN = -1, rolVisto = "", introHasta = 0, muerteVista = false, muerteTxt = "", muerteHasta = 0, muertePor = "";
  let cierraMini = null, tareaAbierta = -1, pidoSab = "", pidoSabF = "", ultAtaque = 0, avisoSab = 0;
  let ancho = 0, alto = 0, dpr = 1, esc0 = 1, ultHud = 0;
  const yo = { x: 0, y: 0, d: 1, dr: "s", m: 0, tun: -1, fase: 0, colocado: false, anim: "quieto", desde: 0, uno: "", unoHasta: 0 };
  const cam = { x: 0, y: 0, listo: false };
  /* Una animación de una vez (`ataca`, `boton`, `baja`, `sube`): manda sobre la de siempre hasta que acaba. */
  const animUna = (a, ms = (TP_ANIM[a] || {}).ms || 500) => { yo.uno = a; yo.unoHasta = performance.now() + ms; };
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
    const e = { x: Math.round(yo.x), y: Math.round(yo.y), d: yo.d, dr: yo.dr, a: yo.anim, m: yo.m ? 1 : 0, g: est.vivos[uid] ? 0 : 1, tn: yo.tun >= 0 && yo.anim !== "baja" ? 1 : 0, cm: camaras ? 1 : 0, tr: tramoN };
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
      o.dr = DIRS.has(e.dr) ? e.dr : (o.d < 0 ? "o" : "e");
      const a = typeof e.a === "string" && TP_ANIM[e.a] ? e.a : "";
      if (a !== o.a) { o.a = a; o.aDesde = performance.now(); }
      o.cm = !!e.cm;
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
  const TT = () => (est && est.tt) || TP_T;
  /* Las puertas de derrumbe cerradas ahora (un Set de ids, o null). */
  const NPUERTAS = (TP_MAPA.puertas || []).length;
  const puertaDe = B => B && B.tipo === "derrumbe" && NPUERTAS ? TP_MAPA.puertas[((B.puerta | 0) % NPUERTAS + NPUERTAS) % NPUERTAS] : null;
  let cerradasMemo = { k: "", v: null };
  const cerradas = () => {
    const pt = est && est.etapa === "juego" ? puertaDe(est.sabotaje) : null, k = pt ? pt.id : "";
    if (k !== cerradasMemo.k) cerradasMemo = { k, v: pt ? new Set([pt.id]) : null };
    return cerradasMemo.v;
  };
  const nombreSala = id => ((TP_MAPA.salas || []).find(x => x.id === id) || {}).n || id;
  const nombrePuerta = pt => pt && pt.entre ? "entre " + pt.entre.map(nombreSala).join(" y ") : "un pasillo";
  /* Puntos de la Sala de Control (si la planta no los trae, el centro de la sala). */
  const centroSala = re => { const S = (TP_MAPA.salas || []).find(x => re.test(x.n || "")) || TP_MAPA.salas[0]; return { x: S.x + S.w / 2, y: S.y + S.h / 2 }; };
  const RADIO = TP_MAPA.radio || { n: "Radio", ...centroSala(/control/i) };
  const VIGILA = TP_MAPA.vigilancia || { n: "Monitores", ...centroSala(/control/i) };
  /* Con la radio cortada, los champis no ven su lista ni la barra. */
  const sinRadio = () => !!(est && est.etapa === "juego" && est.sabotaje && est.sabotaje.tipo === "radio" && miRol() !== "topo");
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
    /* Solo las estaciones que la planta tiene: si el motor y la planta no cuadran, mejor menos tareas que romper. */
    if (!tareasMemo || tareasMemo.k !== k) tareasMemo = { k, v: misTareasTp(l, est.T, TP_MAPA.estaciones).filter(i => !!TP_MAPA.estaciones[i]) };
    return tareasMemo.v;
  };

  /* Las tareas hechas sobreviven a recargar la página. */
  const claveHechas = () => "jg.topo." + pid + "." + uid;
  const hechas = new Set();
  function cargaHechas() {
    try { const a = JSON.parse(localStorage.getItem(claveHechas()) || "[]"); if (Array.isArray(a)) a.forEach(x => Number.isInteger(x) && hechas.add(x)); } catch {}
  }
  function guardaHechas() { try { localStorage.setItem(claveHechas(), JSON.stringify([...hechas])); } catch {} }
  /* El paso 2 de una tarea larga espera a que esté hecho su paso 1. */
  const bloqueada = i => { const a = antesTp(i, TP_MAPA.estaciones); return a >= 0 && misTareas().includes(a) && !hechas.has(a); };
  const pendientes = () => misTareas().filter(i => !hechas.has(i) && !bloqueada(i));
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
    /* Con «confirmar expulsiones» apagado, el papel queda en secreto hasta el final. */
    if (est.muertos[uid] && est.muertos[uid].como === "expulsado" && !est.semillas[uid] && confirmaTp(p)) automata("s", { t: "s", uid, sem: s.sem, sal: s.sal });
    const C = est.censo, rol = miRol();
    if (C && rol && C.part.includes(uid) && !C.v[uid] && ahora() >= C.desde + TP_T.censo + (asiento(uid) || 0) * 140) {
      const o = { tareas: reales(), vivo: vivo(), topo: rol === "topo", luces: pidoSab === "luces", gen: pidoSab === "gen", radio: pidoSab === "radio",
        derrumbe: pidoSab.startsWith("derrumbe:") ? +pidoSab.slice(9) + 1 : 0 };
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
      <div class="jg-tp2-escena" tabindex="0" aria-label="La huerta: muévete con WASD o las flechas">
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
    cargaSonTp();
    reunion = crearReunion({
      uid, pid, host: escena, ahora, mirando: !!ctx.mirando,
      get elenco() { return elenco || (elenco = crearElenco({ dpr })); },
      nombre: Nombre, asiento: u => asiento(u),
      salaDe: (x, y) => (Number.isFinite(x) && TP_MAPA.salas[salaEnTp(x, y)] || {}).n || "un pasillo",
      manda,
      puedeVotar: () => !!(juego() && vivo() && est && est.etapa === "reunion" && est.reunion && est.reunion.votos[uid] === undefined),
      puedeHablar: () => !!(juego() && vivo()),
      vivo: u => !!(est && est.vivos[u] && !est.fuera[u]),
      jugador: () => jugador(uid),
      confirma: confirmaTp,
      sonido: (n, o) => { if (!document.hidden) sonTp(n, o); },
      apuntador
    });
    lienzo = $(".jg-tp2-lienzo"); g = lienzo.getContext("2d");
    niebla = document.createElement("canvas"); gn = niebla.getContext("2d");
    velo = document.createElement("canvas"); gv = velo.getContext("2d");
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
    if (reunion) { reunion.destruir(); reunion = null; }
    oido.calla(); musicaTp(null);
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
    /* A un tercio: más barata y con el borde blando. */
    niebla.width = velo.width = Math.ceil(lienzo.width / 3); niebla.height = velo.height = Math.ceil(lienzo.height / 3);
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
    const dlg = $('[data-z="capa"]')?.dataset.que;
    if (dlg === "sabotaje" || dlg === "boton") { if (k === "escape") cierraCapa(); return; }
    if (k === "e" || k === " ") { e.preventDefault(); accion("usar"); }
    else if (k === "q") accion("atacar");
    else if (k === "r") accion("reportar");
    else if (k === "f") accion("sabotear");
    else if (k >= "1" && k <= String(TP_GESTOS.length)) gesto(TP_GESTOS[+k - 1]);
    else if (k === "g") { verGestos = !verGestos; firmas.botones = ""; }
    else if (k === "m") { verMapa = !verMapa; firmas.botones = ""; }
    else if (k === "escape" && verMapa) { verMapa = false; firmas.botones = ""; }
  }
  /* Un gesto: solo es una animación (viaja en `a`, como caminar); al caminar se corta. */
  function gesto(n) {
    if (!juego() || est.etapa !== "juego" || !vivo() || yo.tun >= 0 || cierraMini) return;
    verGestos = false; firmas.botones = "";
    animUna(n); sonTp(n);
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
      const cerca = o => { const c = pxTp(o); return Math.hypot(c.x - yo.x, c.y - yo.y) <= TP_ALCANCE.usar; };
      if (B.tipo === "luces") {
        if (cerca(TP_MAPA.luces)) r.usar = { tipo: "luces", txt: "Arreglar las luces" };
      } else if (B.tipo === "radio") {
        if (cerca(RADIO)) r.usar = { tipo: "radio", txt: "Arreglar la radio" };
      } else if (B.tipo === "derrumbe") {
        const pt = puertaDe(B), c = pt && TP_PUERTAS.find(x => x.id === pt.id);
        if (c && Math.hypot(c.x - yo.x, c.y - yo.y) <= TP_ALCANCE.usar * 1.3) r.usar = { tipo: "derrumbe", txt: "Picar el derrumbe" };
      } else if (B.tipo === "gen") {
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
      const c = pxTp(VIGILA);
      if (Math.hypot(c.x - yo.x, c.y - yo.y) <= TP_ALCANCE.usar) r.usar = { tipo: "camaras", txt: "Mirar las cámaras" };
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
      const i = cercanoTp(cuerpos().map(c => seVeTp(yo.x, yo.y, c.x, c.y, TP_ALCANCE.reportar, cerradas()) ? c : null), yo.x, yo.y, TP_ALCANCE.reportar);
      if (i >= 0) r.reportar = cuerpos()[i].uid;
    }
    if (v && rol === "topo") {
      let mejor = null, md = TP_ALCANCE.atacar;
      for (const [u, o] of otros) {
        if (!est.vivos[u] || est.fuera[u] || o.g || o.tn) continue;
        const d = Math.hypot(o.x - yo.x, o.y - yo.y);
        if (d <= md && seVeTp(yo.x, yo.y, o.x, o.y, md, cerradas())) { md = d; mejor = u; }
      }
      r.atacar = mejor;
    }
    if (rol === "topo") r.sabotear = true;
    return r;
  }
  const enfriaFalta = () => {
    if (!est || !est.tramo) return 0;
    const t = ahora(), base = Math.max(est.tramo.desde + TT().enfria0, ultAtaque ? ultAtaque + TT().enfria : 0);
    return Math.max(0, base - t);
  };
  const sabFalta = () => {
    if (!est || !est.tramo) return 0;
    const t = ahora();
    return Math.max(0, est.tramo.desde + TT().inicio - t, est.finSab + TT().sabEspera - t);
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
    if (o.tipo === "salir") { yo.tun = -1; animUna("sube"); sonTp("tunelSale"); return; }
    if (o.tipo === "tunel") {
      const t = pxTp(TP_MAPA.tuneles[o.i]); yo.tun = o.i; yo.x = t.x; yo.y = t.y; animUna("baja"); sonTp("tunelBaja");
      toast(TACTIL() ? "En el túnel: ◀ ▶ para cambiar de madriguera." : "En el túnel: ◀ ▶ (A/D) para cambiar de madriguera, E para salir."); return;
    }
    if (o.tipo === "boton") {
      if (est.botones[uid]) { toast("Ya usaste tu reunión de emergencia."); return; }
      if (est.sabotaje && est.sabotaje.tipo === "gen") { toast("Con el frasco apagándose no se puede llamar a reunión."); return; }
      const falta = est.tramo.desde + TT().boton - ahora();
      if (falta > 0) { toast("El botón se activa en " + Math.ceil(falta / 1000) + " s."); return; }
      abreConfirmaBoton();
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
          /* Si era el paso 1 de una larga, decir adónde llevarla. */
          const sig2 = misTareas().find(i => antesTp(i, TP_MAPA.estaciones) === o.i && !hechas.has(i));
          if (sig2 != null) toast("Paso 1 listo. Ahora: " + ((salaDe(TP_MAPA.estaciones[sig2]) || {}).n || "Pasillo") + " · " + TP_MAPA.estaciones[sig2].n);
          else if (miRol() === "tecnico") toast("Tarea hecha: " + E.n);
          firmas.tareas = "";
        },
        alCerrar: () => { cierraMini = null; tareaAbierta = -1; }
      });
      return;
    }
    if (o.tipo === "camaras") { abreCamaras(); return; }
    const REPARA = {
      luces: ["linternas", TP_MAPA.luces.n, { s: "luces" }],
      panel: ["mantener", o.i != null && TP_MAPA.paneles[o.i] ? TP_MAPA.paneles[o.i].n : "", { s: "gen", p: o.i }],
      radio: ["zumbido", "Sintonizar la " + (RADIO.n || "radio").toLowerCase(), { s: "radio" }],
      derrumbe: ["cavar", "Abrir el derrumbe", { s: "derrumbe" }]
    }[o.tipo];
    if (REPARA) {
      teclas.clear();
      cierraMini = abreMini(REPARA[0], {
        titulo: REPARA[1],
        alAcabar: () => { cierraMini = null; manda({ t: "repara", uid, ...REPARA[2] }); },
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
    sonTp("tunelCambia");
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
    animUna("ataca");
    sonTp("ataque");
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
    muerteVista = true; muerteTxt = "Te atacó " + Nombre(u) + "."; muertePor = u; muerteHasta = Date.now() + TP_ESCENA_MS.muerte;
    yo.tun = -1;
    if (cierraMini) { cierraMini(); cierraMini = null; }
    malla.envia({ y: "cae", n: d.n.slice(0, 12) }, [u]);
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
    toast({ gen: "El frasco se va a apagar…", luces: "Apagón en camino…", radio: "Corte de radio en camino…" }[tipo] || "Derrumbe en camino…");
  }
  /* Diálogos propios del HUD (sabotaje, confirmar el botón): la capa los
     muestra hasta que se cierran; `pintaCapa` no los pisa. */
  function abreDialogo(que, html) {
    const capa = $('[data-z="capa"]');
    if (!capa) return;
    teclas.clear(); verGestos = false; firmas.botones = "";
    capa.hidden = false;
    capa.dataset.que = que;
    capa.innerHTML = html;
    capa.querySelector("button")?.focus({ preventScroll: true });
  }
  function abreSabotaje() {
    abreDialogo("sabotaje", `<div class="jg-tp2-dialogo topo"><h3>${ico("sabotaje")} Sabotear</h3>
      <p class="tenue">Tarda unos segundos en notarse: viaja escondido en el siguiente censo.</p>
      <div class="jg-tp2-sab"><button class="btn" data-sab="luces">${ico("foco")}<b>Apagón</b><small>Los champis casi no ven hasta que alguien arregle el ${esc(TP_MAPA.luces.n)}.</small></button>
      <button class="btn" data-sab="gen">${ico("rayo")}<b>Apagar el frasco</b><small>${TT().gen / 1000} s para que dos personas bombeen luz a la vez, o ganan los topos.</small></button>
      <button class="btn" data-sab="radio">${ico("radio")}<b>Cortar la radio</b><small>Los champis no ven su lista ni la barra hasta arreglar la ${esc(RADIO.n)}.</small></button>
      ${NPUERTAS ? `<button class="btn" data-sab="derrumbe">${ico("derrumbe")}<b>Derrumbe</b><small>Cierra un pasillo ${TT().derrumbe / 1000} s, o hasta que alguien lo abra.</small></button>` : ""}</div>
      <button class="btn2" data-cierra>Cancelar</button></div>`);
  }
  function abrePuertas() {
    abreDialogo("sabotaje", `<div class="jg-tp2-dialogo topo"><h3>${ico("derrumbe")} ¿Qué pasillo derrumbas?</h3>
      <div class="jg-tp2-puertas">${(TP_MAPA.puertas || []).map((pt, i) => `<button class="btn" data-sab="derrumbe:${i}">${esc(nombrePuerta(pt))}</button>`).join("")}</div>
      <button class="btn2" data-cierra>Cancelar</button></div>`);
  }
  function abreConfirmaBoton() {
    abreDialogo("boton", `<div class="jg-tp2-dialogo alerta"><h3>${ico("sirena")} ¿Llamar a reunión?</h3>
      <p>Todos vuelven a la Gran Sopa a discutir y votar. <b>Solo tienes una por partida.</b></p>
      <div class="jg-tp2-si-no"><button class="btn rojo" data-llama>Llamar a reunión</button><button class="btn2" data-cierra>Todavía no</button></div></div>`);
  }
  function cierraCapa() {
    const c = $('[data-z="capa"]');
    if (c && (c.dataset.que === "sabotaje" || c.dataset.que === "boton")) { c.hidden = true; c.dataset.que = ""; c.innerHTML = ""; firmas.capa = ""; }
  }

  /* ---------- clics del HUD ---------- */
  function alClic(ev) {
    if (ev.target.closest(".jg-tp2-cine")) { introHasta = 0; finCine = 0; muerteHasta = 0; firmas.capa = ""; pintaCapa(); escena?.focus({ preventScroll: true }); return; }
    const b = ev.target.closest("button");
    if (!b || !host.contains(b)) return;
    if (!b.dataset.acc && !b.dataset.gesto && !b.dataset.tunel) sonTp("clic");
    if (b.dataset.acc) { accion(b.dataset.acc); escena?.focus({ preventScroll: true }); return; }
    if (b.dataset.sab === "derrumbe") { abrePuertas(); return; }
    if (b.dataset.sab) { cierraCapa(); sabotea(b.dataset.sab); return; }
    if (b.dataset.cierra != null) { cierraCapa(); return; }
    if (b.dataset.llama != null) { cierraCapa(); if (juego() && est.etapa === "juego" && vivo() && !est.botones[uid]) { animUna("boton"); manda({ t: "reunion", uid }); } return; }
    if (b.dataset.mapa != null) { verMapa = !verMapa; firmas.botones = ""; return; }
    if (b.dataset.gestos != null) { verGestos = !verGestos; firmas.botones = ""; return; }
    if (b.dataset.gesto) { gesto(b.dataset.gesto); escena?.focus({ preventScroll: true }); return; }
    if (b.dataset.tunel) { cambiaTunel(+b.dataset.tunel); return; }
    if (b.dataset.ocultarol != null) { ocultaRol = !ocultaRol; firmas.rol = ""; return; }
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
        const n = mueveTp(yo.x, yo.y, d.x * v, d.y * v, fan, cerradas());
        yo.x = n.x; yo.y = n.y;
        if (d.x) yo.d = d.x < 0 ? -1 : 1;
        yo.dr = Math.abs(d.x) > Math.abs(d.y) * 1.1 ? (d.x < 0 ? "o" : "e") : (d.y < 0 ? "n" : "s");
        yo.fase += dt * 9;
      }
    } else yo.m = 0;
    animaYo(t);
    mueveCamara(dt);
    mandaEstado(t);
    pinta(t);
    pintaCine();
    const cine = finCine > Date.now() ? "fin" : est.etapa === "reunion" || est.etapa === "expulsion" ? "reunion" : introHasta > Date.now() || muerteHasta > Date.now() ? "escena" : "";
    musicaTp(est);
    oido.ambiente(yo, est.fase !== "jugando" || !yo.colocado || cine === "fin" ? 0 : cine ? 0.3 : 1, t);
  }

  /* Qué animación muestra mi champi ahora: la de una vez si hay, si no la que toca. */
  function animaYo(t) {
    let a;
    if (yo.m && TP_GESTOS.includes(yo.uno)) yo.uno = "";
    if (yo.uno && t < yo.unoHasta) a = yo.uno;
    else {
      if (yo.uno) yo.uno = "";
      a = !est || !yo.colocado ? "quieto" : yo.tun >= 0 ? "tunel" : juego() && !vivo() ? "fantasma"
        : cierraMini ? "usa" : yo.m ? "camina" : "quieto";
    }
    if (a !== yo.anim) { yo.anim = a; yo.desde = t; }
  }

  /* ---------- pintar ----------
     La planta la pinta `topo-escenario.js` (equipo Mapa) y los champis
     `topo-personajes.js` (equipo Personajes); aquí se juntan y se ordenan
     por la y de los pies, para que quien está más abajo tape a quien está
     detrás. */
  let elenco = null, escenario = null, reunion = null;
  const caidas = new Map();        // uid → cuándo vi su cuerpo por primera vez (para `cae`)
  const lugar = id => { const s = TP_MAPA.salas.find(x => x.id === id); return s ? [pxTp({ x: s.x + s.w / 2, y: s.y + s.h / 2 })] : []; };
  const oido = crearOidoTp({ ambAgua: lugar("torre"), ambFuego: lugar("comedor") }), apunta = apuntador();
  function camara() {
    const W = TP_MAPA.w * TP_TILE, Hm = TP_MAPA.h * TP_TILE;
    /* Quien mira (o la partida ya acabada) ve la planta entera. */
    if (!juego() || !yo.colocado || est.etapa === "reparto") {
      const s = Math.min(lienzo.width / (W + 2 * TP_TILE), lienzo.height / (Hm + 2 * TP_TILE));
      return { s, ox: (lienzo.width - W * s) / 2, oy: (lienzo.height - Hm * s) / 2 };
    }
    /* Zoom fijo por forma de pantalla, redondeado a octavos para que no se vea borroso. */
    const V = ancho >= alto ? VISTA_H : VISTA_V;
    const s = Math.max(0.25, Math.round(Math.min(lienzo.width / (V.w * TP_TILE), lienzo.height / (V.h * TP_TILE)) * 8) / 8);
    return { s, ox: Math.round(lienzo.width / 2 - cam.x * s), oy: Math.round(lienzo.height / 2 - cam.y * s) };
  }
  /* La cámara sigue al champi con suavizado y se adelanta una casilla hacia donde camina. */
  function mueveCamara(dt) {
    const ade = yo.m && yo.tun < 0 ? TP_TILE : 0;
    const v = { s: [0, 1], n: [0, -1], e: [1, 0], o: [-1, 0] }[yo.dr] || [0, 0];
    const tx = yo.x + v[0] * ade, ty = yo.y + v[1] * ade;
    if (!cam.listo || Math.hypot(tx - cam.x, ty - cam.y) > 6 * TP_TILE) { cam.x = tx; cam.y = ty; cam.listo = true; return; }
    const k = 1 - Math.exp(-dt * 7);
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
  }
  function pinta(t) {
    const C = camara();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = "#3a1c38";
    g.fillRect(0, 0, lienzo.width, lienzo.height);
    g.setTransform(C.s, 0, 0, C.s, C.ox, C.oy);
    pintaMundo(t, C);
    const R = radioVista();
    if (!veTodo() && est.etapa !== "reparto") pintaNiebla(C, R);
    g.setTransform(C.s, 0, 0, C.s, C.ox, C.oy);
    pintaFaros(t);
    g.setTransform(1, 0, 0, 1, 0, 0);
    pintaBrujula(C, t);
    if (t - ultHud > 120) { ultHud = t; pintaHud(t); }
    if (verMapa) pintaMinimapa(); else if (!mini.hidden) mini.hidden = true;
  }
  const radioVista = () => {
    const rol = miRol();
    if (rol === "topo") return TP_VISTA.topo;
    return est.sabotaje && est.sabotaje.tipo === "luces" ? TP_VISTA.apagon : TP_VISTA.tecnico * (VISTA_K[p && p.vista] || 1);
  };
  function pintaMundo(t, C) {
    if (!elenco) elenco = crearElenco({ dpr });
    if (!escenario) escenario = crearEscenario(TP_PLANTA, { dpr });
    const vista = { x0: -C.ox / C.s, y0: -C.oy / C.s, x1: (lienzo.width - C.ox) / C.s, y1: (lienzo.height - C.oy) / C.s };
    const capas = escenario.capas(vista, t, {
      apagon: !!(est.sabotaje && est.sabotaje.tipo === "luces"), cerradas: cerradas(),
      pendientes: juego() ? pendientes() : [], topo: miRol() === "topo" && vivo(), tunel: yo.tun, sabotaje: est.sabotaje, miran: !!alguienMira(), yo: yo.colocado ? yo : null
    });
    capas.suelo(g);
    const lista = capas.ordenables.slice();
    /* Las etiquetas van después del techo, para que una pared de más abajo no las tape. */
    const gt = gente();
    if (est.fase === "jugando" && est.etapa === "juego" && !document.hidden) oido.oye(gt, yo, t);
    const conNombre = elenco.nombre ? gt.filter(m => m.nombre) : [];
    for (const m of gt) lista.push({ y: m.y, pinta: gg => elenco.pinta(gg, elenco.nombre && m.nombre ? { ...m, nombre: "" } : m, t) });
    lista.sort((a, b) => a.y - b.y);
    for (const o of lista) o.pinta(g);
    capas.techo(g);
    for (const m of conNombre) elenco.nombre(g, m);
  }
  /* Los champis que se ven ahora, como los describe el contrato de `topo-personajes.js`. */
  function gente() {
    if (est.etapa === "reparto") return [];
    const R = radioVista(), todo = veTodo(), out = [];
    const ahoraP = performance.now();
    for (const c of cuerpos()) {
      if (!todo && !seVeTp(yo.x, yo.y, c.x, c.y, R, cerradas())) continue;
      /* Recién caído: primero la caída, luego tendido. */
      if (!caidas.has(c.uid)) caidas.set(c.uid, ahoraP);
      const d0 = caidas.get(c.uid), cae = ahoraP - d0 < TP_ANIM.cae.ms;
      out.push({ x: c.x, y: c.y, dir: "s", anim: cae ? "cae" : "cuerpo", desde: d0, color: asiento(c.uid) });
    }
    /* La animación que llega por la red, o la que se deduce si viene de un cliente viejo. */
    const animDe = (o, fan) => o.tn ? "tunel" : fan ? "fantasma" : o.a && o.a !== "tunel" && o.a !== "fantasma" ? o.a : o.m ? "camina" : "quieto";
    const persona = (u, x, y, dir, anim, desde) => ({
      x, y, dir, anim, desde, color: asiento(u), yo: u === uid, nombre: anim === "tunel" ? "" : u === uid ? "Tú" : (jugador(u) || {}).nombre || "?"
    });
    for (const [u, o] of otros) {
      if (!esJugador(u)) continue;
      const fan = o.g || !est.vivos[u];
      if (fan && !todo) continue;
      if (o.tn && !(todo || (miRol() === "topo" && vivo()))) continue;
      if (!todo && !seVeTp(yo.x, yo.y, o.x, o.y, R, cerradas())) continue;
      const a = animDe(o, fan);
      out.push(persona(u, o.x, o.y, o.dr || (o.d < 0 ? "o" : "e"), a, o.aDesde || 0));
    }
    if (!ctx.mirando && esJugador(uid) && !est.fuera[uid] && yo.colocado) out.push(persona(uid, yo.x, yo.y, yo.dr, yo.anim, yo.desde));
    return out;
  }
  /* La niebla: morado cerrado donde nunca estuviste, penumbra donde ya miraste
     (el recuerdo: paredes y suelo apagados, sin personas) y luz con borde
     suave en lo que ves ahora (el polígono de `vistaTp`). El recuerdo es
     un lienzo chico del tamaño de la planta (un píxel cada `RECUERDO` px
     de mundo) en el que se va pintando cada polígono de vista. */
  let recuerdo = null, gr0 = null, ultRecuerdo = 0;
  const salasVistas = new Set();   // las salas que ya pisaste (el minimapa oscurece las otras)
  function anotaRecuerdo(poli, t) {
    if (!recuerdo) {
      recuerdo = document.createElement("canvas");
      recuerdo.width = Math.ceil(TP_MAPA.w * TP_TILE / RECUERDO); recuerdo.height = Math.ceil(TP_MAPA.h * TP_TILE / RECUERDO);
      gr0 = recuerdo.getContext("2d");
    }
    if (t - ultRecuerdo < 120) return;
    ultRecuerdo = t;
    const sv = salaEnTp(yo.x, yo.y);
    if (sv >= 0) salasVistas.add(sv);
    gr0.setTransform(1 / RECUERDO, 0, 0, 1 / RECUERDO, 0, 0);
    barreVista(gr0, poli);
  }
  /* La vista llega hasta la pared; la cara de la pared queda más arriba. El
     polígono se barre hacia arriba `SUBE` px para que esa cara también se vea,
     y se engorda un poco para mostrar el borde de pasto. */
  const SUBE = 58, TINTE = "36,14,56";
  function barreVista(c, poli) {
    c.fillStyle = c.strokeStyle = "#000"; c.lineJoin = "round"; c.lineWidth = 20;
    c.beginPath(); poli.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.stroke();
    for (let d = 0; d <= SUBE; d += 14.5) {
      c.beginPath(); poli.forEach(([x, y], i) => i ? c.lineTo(x, y - d) : c.moveTo(x, y - d)); c.closePath(); c.fill();
    }
  }
  function pintaNiebla(C, R) {
    const W = niebla.width, Hh = niebla.height, t = performance.now(), n = W / lienzo.width;
    const apagon = !!(est.sabotaje && est.sabotaje.tipo === "luces");
    gn.setTransform(1, 0, 0, 1, 0, 0);
    gn.globalCompositeOperation = "source-over";
    gn.globalAlpha = 1;
    gn.clearRect(0, 0, W, Hh);
    gn.fillStyle = `rgba(${TINTE},0.9)`;
    gn.fillRect(0, 0, W, Hh);
    if (yo.colocado) {
      const poli = vistaTp(yo.x, yo.y, R, 200, cerradas());
      if (yo.tun < 0) anotaRecuerdo(poli, t);
      gn.globalCompositeOperation = "destination-out";
      gn.setTransform(C.s * n, 0, 0, C.s * n, C.ox * n, C.oy * n);
      if (recuerdo) {
        gn.globalAlpha = apagon ? 0.14 : 0.4;
        gn.imageSmoothingEnabled = true;
        gn.drawImage(recuerdo, 0, 0, recuerdo.width * RECUERDO, recuerdo.height * RECUERDO);
        gn.globalAlpha = 1;
      }
      /* Lo que se ve ahora se arma aparte (`velo`) y se recorta con tres anillos planos, como luz de caricatura. */
      gv.setTransform(1, 0, 0, 1, 0, 0); gv.globalCompositeOperation = "source-over"; gv.clearRect(0, 0, W, Hh);
      gv.setTransform(C.s * n, 0, 0, C.s * n, C.ox * n, C.oy * n);
      barreVista(gv, poli);
      const Q = R * (1 + 0.008 * Math.sin(t / 260)) + 14, gr = gv.createRadialGradient(yo.x, yo.y - 14, 0, yo.x, yo.y - 14, Q);
      for (const [k, a] of [[0, 1], [0.66, 1], [0.69, 0.86], [0.83, 0.86], [0.86, 0.66], [0.97, 0.66], [1, 0]]) gr.addColorStop(k, `rgba(0,0,0,${a})`);
      gv.globalCompositeOperation = "destination-in"; gv.fillStyle = gr; gv.fillRect(-C.ox / C.s, -C.oy / C.s, W / (C.s * n), Hh / (C.s * n));
      gn.setTransform(1, 0, 0, 1, 0, 0); gn.drawImage(velo, 0, 0);
      gn.globalCompositeOperation = "source-over";
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = true;
    g.drawImage(niebla, 0, 0, lienzo.width, lienzo.height);
  }

  /* El camino a cada meta, rehecho cada `GUIA_MS`: metros y punto de rumbo. */
  let guia = { t: -1e9, k: "", v: [] };
  function metas() {
    if (!juego() || est.etapa !== "juego" || !yo.colocado || !miRol()) return [];
    const out = sinRadio() ? [] : pendientes().map(i => ({ ...pxTp(TP_MAPA.estaciones[i]), c: PAL.lampara, i, tarea: true }));
    const B = est.sabotaje;
    if (B && vivo() && B.tipo === "radio") out.unshift({ ...pxTp(RADIO), c: PAL.peligro, sab: true });
    if (B && vivo() && B.tipo === "derrumbe") { const pt = puertaDe(B), c = pt && TP_PUERTAS.find(x => x.id === pt.id); if (c) out.unshift({ x: c.x, y: c.y, c: PAL.peligro, sab: true }); }
    if (B && vivo() && B.tipo === "luces") out.unshift({ ...pxTp(TP_MAPA.luces), c: PAL.peligro, sab: true });
    if (B && vivo() && B.tipo === "gen") TP_MAPA.paneles.forEach((pn, i) => { if (!B.paneles[i]) out.unshift({ ...pxTp(pn), c: PAL.peligro, sab: true }); });
    return out;
  }
  function rutas(t) {
    const M = metas(), k = M.map(m => m.x + "," + m.y).join(";");
    if (k === guia.k && t - guia.t < GUIA_MS) return guia.v;
    const r = !M.length ? [] : vivo() ? guiaTp(yo.x, yo.y, M, cerradas()) : M.map(m => ({ d: Math.round(Math.hypot(m.x - yo.x, m.y - yo.y) / TP_TILE), hx: m.x, hy: m.y }));
    guia = { t, k, v: M.map((m, i) => ({ ...m, ...(r[i] || { d: Infinity, hx: m.x, hy: m.y }) })) };
    return guia.v;
  }
  /* La siguiente: un sabotaje primero; si no, la tarea más cercana por camino. */
  const siguiente = t => { const R = rutas(t); return R.find(m => m.sab) || R.filter(m => m.tarea).sort((a, b) => a.d - b.d)[0] || null; };

  /* Los faros: un globito con «!» sobre cada estación pendiente, encima de
     la niebla, así se encuentra aunque esté lejos o a oscuras. */
  function pintaFaros(t) {
    if (veTodo() && !fantasmaYo()) return;
    const sig = siguiente(t);
    for (const m of rutas(t)) {
      const es = m === sig || m.sab, b = Math.abs(Math.sin(t / (m.sab ? 170 : 330) + m.x)), k = (es ? 1.12 : 0.86) * (1 + b * 0.05);
      g.save(); g.translate(m.x, m.y - 62 - b * 7); g.scale(k, k * (1 + (1 - b) * 0.04)); g.rotate(Math.sin(t / 420 + m.x) * 0.08);
      g.beginPath(); g.moveTo(0, 21); g.quadraticCurveTo(-3, 15, -8, 13); g.bezierCurveTo(-19, 9, -18, -14, 0, -15); g.bezierCurveTo(18, -14, 19, 9, 8, 13); g.quadraticCurveTo(3, 15, 0, 21); g.closePath();
      g.fillStyle = "rgba(20,6,34,.45)"; g.save(); g.translate(2, 3); g.fill(); g.restore();
      g.fillStyle = m.c; g.fill(); g.lineJoin = "round"; g.lineWidth = 3; g.strokeStyle = TINTA; g.stroke();
      g.beginPath(); g.arc(-7, -6, 3, 0, Math.PI * 2); g.fillStyle = "rgba(255,255,255,.7)"; g.fill();
      g.font = "900 20px " + TP_LETRA; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = m.sab ? "#fff" : TINTA; g.fillText("!", 0, 1);
      g.restore();
    }
  }

  /* El ojo de cada cámara se pone rojo mientras alguien mira los monitores
     (lo pinta el escenario): así el topo sabe que lo pueden estar viendo. */
  const alguienMira = () => camaras || [...otros.values()].some(o => o.cm);

  /* ---------- las cámaras (Sala de Control) ----------
     Una capa con un monitor por cámara de la planta: cada uno pinta la
     planta alrededor de la cámara y a quien esté a la vista de ella (sin
     pared en medio), a unos 12 cuadros por segundo para no gastar. Mientras
     se mira, el champi no camina y su luz roja se enciende en las cámaras. */
  let camaras = null;
  function abreCamaras() {
    if (camaras || !(TP_MAPA.camaras || []).length) return;
    teclas.clear();
    const capa = document.createElement("div");
    capa.className = "jg-tp2-camaras";
    capa.innerHTML = `<div class="marco"><div class="cab">${ico("camara")}<b>Ojos de la Raíz Vigía</b><span class="rec">● EN VIVO</span><button class="btn2" data-cierra-cam>Salir</button></div>
      <div class="monitores">${TP_MAPA.camaras.map((c, i) => `<figure><canvas data-cam="${i}"></canvas><figcaption>${esc(c.n)}</figcaption></figure>`).join("")}</div></div>`;
    escena.appendChild(capa);
    const lienzos = [...capa.querySelectorAll("canvas")];
    let ult = 0;
    const cierra = () => {
      if (!camaras) return;
      cancelAnimationFrame(camaras.raf); document.removeEventListener("keydown", esc0, true);
      capa.remove(); camaras = null; cierraMini = null; escena?.focus({ preventScroll: true });
    };
    const esc0 = e => { if (e.key === "Escape" && camaras) { e.preventDefault(); e.stopPropagation(); cierra(); } };
    const paso = t => {
      if (!camaras || muerto) return;
      camaras.raf = requestAnimationFrame(paso);
      if (!juego() || est.etapa !== "juego" || !vivo()) { cierra(); return; }
      if (t - ult < 80) return;
      ult = t;
      lienzos.forEach((cv, i) => pintaCamara(cv, TP_MAPA.camaras[i], t));
    };
    capa.addEventListener("click", e => { if (e.target.closest("[data-cierra-cam]") || e.target === capa) cierra(); });
    camaras = { raf: requestAnimationFrame(paso), cierra };
    cierraMini = cierra;      // así el champi no camina y Escape / una reunión la cierran
    document.addEventListener("keydown", esc0, true);
  }
  function pintaCamara(cv, c, t) {
    const w = cv.clientWidth || 240, h = cv.clientHeight || 150, d = Math.min(2, dpr);
    if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const gc = cv.getContext("2d"), q = pxTp(c), R = (c.radio || 4.5) * TP_TILE;
    const s = Math.min(cv.width, cv.height) / (2.2 * R);
    gc.setTransform(1, 0, 0, 1, 0, 0);
    gc.fillStyle = "#2a1240"; gc.fillRect(0, 0, cv.width, cv.height);
    const ox = cv.width / 2 - q.x * s, oy = cv.height / 2 - q.y * s;
    gc.setTransform(s, 0, 0, s, ox, oy);
    const vista = { x0: -ox / s, y0: -oy / s, x1: (cv.width - ox) / s, y1: (cv.height - oy) / s };
    const capas = escenario.capas(vista, t, { apagon: !!(est.sabotaje && est.sabotaje.tipo === "luces"), cerradas: cerradas(), pendientes: [], topo: false, tunel: -1, sabotaje: est.sabotaje });
    capas.suelo(gc);
    const lista = capas.ordenables.slice();
    const ve = (x, y) => seVeTp(q.x, q.y, x, y, R, cerradas());
    for (const cu of cuerpos()) if (ve(cu.x, cu.y)) lista.push({ y: cu.y, pinta: g2 => elenco.pinta(g2, { x: cu.x, y: cu.y, dir: "s", anim: "cuerpo", desde: 0, color: asiento(cu.uid) }, t) });
    for (const [u, o] of otros) {
      if (!esJugador(u) || o.g || !est.vivos[u] || o.tn || !ve(o.x, o.y)) continue;
      lista.push({ y: o.y, pinta: g2 => elenco.pinta(g2, { x: o.x, y: o.y, dir: o.dr || "s", anim: o.a && o.a !== "tunel" && o.a !== "fantasma" ? o.a : o.m ? "camina" : "quieto", desde: o.aDesde || 0, color: asiento(u), nombre: (jugador(u) || {}).nombre || "?" }, t) });
    }
    lista.sort((a, b) => a.y - b.y);
    for (const o of lista) o.pinta(gc);
    capas.techo(gc);
    /* Lo que la cámara no alcanza a ver, a oscuras; y unas rayas de señal. */
    gc.setTransform(1, 0, 0, 1, 0, 0);
    gc.fillStyle = "rgba(42,18,64,0.86)"; gc.beginPath(); gc.rect(0, 0, cv.width, cv.height); gc.ellipse(cv.width / 2, cv.height / 2, R * s * 1.12, R * s * 1.02, 0, 0, Math.PI * 2); gc.fill("evenodd");
    gc.fillStyle = "rgba(255,244,220,0.05)";
    for (let y = (t / 30) % 6; y < cv.height; y += 6) gc.fillRect(0, y, cv.width, 2);
  }

  /* La brújula: alrededor de tu personaje, una flecha por meta que no está a
     la vista, apuntando por el camino (no en línea recta). La siguiente
     lleva sus metros. Queda lejos de las esquinas, donde están los botones. */
  function pintaBrujula(C, t) {
    if (!juego() || est.etapa !== "juego" || !yo.colocado || cierraMini) return;
    const R = rutas(t), sig = siguiente(t);
    if (!R.length) return;
    const W = lienzo.width, Hh = lienzo.height, m0 = 40 * dpr;
    const px = yo.x * C.s + C.ox, py = (yo.y - 26) * C.s + C.oy;
    const radio = Math.min(W, Hh) * 0.31;
    for (const m of R) {
      const sx = m.x * C.s + C.ox, sy = m.y * C.s + C.oy;
      if (sx > m0 && sx < W - m0 && sy > m0 && sy < Hh - m0 && m.d < 9) continue;
      const a = Math.atan2(m.hy * C.s + C.oy - py, m.hx * C.s + C.ox - px);
      const es = m === sig, k = (es ? 1.35 : 0.8) * dpr, q = radio + (es ? Math.sin(t / 200) * 5 * dpr : 0);
      g.save();
      g.translate(px + Math.cos(a) * q, py + Math.sin(a) * q);
      g.globalAlpha = es ? 1 : 0.62;
      g.save(); g.rotate(a);
      /* Una hoja con punta. */
      g.beginPath(); g.moveTo(15 * k, 0); g.quadraticCurveTo(2 * k, -12 * k, -9 * k, -8 * k); g.quadraticCurveTo(-4 * k, 0, -9 * k, 8 * k); g.quadraticCurveTo(2 * k, 12 * k, 15 * k, 0); g.closePath();
      g.lineJoin = "round"; g.lineWidth = 5 * dpr; g.strokeStyle = TINTA; g.stroke(); g.fillStyle = m.c; g.fill();
      g.beginPath(); g.moveTo(-5 * k, 0); g.lineTo(9 * k, 0); g.lineWidth = 1.6 * dpr; g.strokeStyle = "rgba(42,23,54,.45)"; g.stroke();
      g.restore();
      if (es && Number.isFinite(m.d)) {
        const tx = -Math.cos(a) * 26 * dpr, ty = -Math.sin(a) * 24 * dpr;
        g.font = `900 ${14 * dpr}px ${TP_LETRA}`; g.textAlign = "center"; g.textBaseline = "middle";
        g.lineJoin = "round"; g.lineWidth = 5 * dpr; g.strokeStyle = TINTA; g.strokeText(m.d + " m", tx, ty);
        g.fillStyle = "#fff6e2"; g.fillText(m.d + " m", tx, ty);
      }
      g.restore();
    }
  }
  function pintaMinimapa() {
    if (mini.hidden) mini.hidden = false;
    const M = TP_PLANTA, w = Math.min(ancho - 24, 560), h = w * M.h / M.w;
    if (mini.width !== Math.round(w * dpr)) { mini.width = Math.round(w * dpr); mini.height = Math.round(h * dpr); mini.style.width = w + "px"; mini.style.height = h + "px"; }
    if (!escenario) return;
    escenario.minimapa(mini, {
      yo: juego() && yo.colocado ? { x: yo.x, y: yo.y, color: color(uid) } : null,
      pendientes: pendientes(), sabotaje: est.sabotaje, cerradas: cerradas(), vistas: juego() && vivo() ? salasVistas : null
    });
  }

  /* ---------- el HUD ---------- */
  const zona = z => $(`[data-z="${z}"]`);
  const pon = (z, html) => { const el = zona(z); if (el && firmas[z] !== html) { firmas[z] = html; el.innerHTML = html; } };
  let toastHasta = 0;
  function toast(txt) { const el = zona("toast"); if (!el) return; el.textContent = txt; el.classList.add("ver"); toastHasta = Date.now() + 3200; }
  function pintaHud(t) {
    const ahoraMs = Date.now();
    if (toastHasta && ahoraMs > toastHasta) { toastHasta = 0; zona("toast")?.classList.remove("ver"); }
    pintaTareas(t); pintaRol(); pintaAlerta(); pintaLugar(); pintaBotones(); pintaCapa(); pintaFinal();
  }
  const salaDe = E => TP_MAPA.salas[salaEnTp(pxTp(E).x, pxTp(E).y)] || null;
  /* La tarjeta de tareas: la barra de la planta, la siguiente meta con su
     flecha y sus metros, y la lista plegable. La flecha y los metros se
     escriben aparte (sin rehacer el HTML), porque cambian a cada paso. */
  function pintaTareas(t) {
    if (!est || est.etapa === "reparto") { pon("tareas", ""); return; }
    const pct = est.total ? Math.round(100 * est.progreso / est.total) : 0;
    const rol = miRol(), enJuego = juego() && est.etapa === "juego" && !!rol;
    if (sinRadio()) {
      const sig = enJuego && vivo() ? siguiente(t) : null;
      pon("tareas", `<div class="jg-tp2-card sinradio"><div class="jg-tp2-planta"><span class="etq">Huerta</span><div class="jg-tp2-barra estatica"></div><b>??</b></div>
        <div class="jg-tp2-sig sab">${sig ? `<i class="jg-tp2-rumbo" data-rumbo>${ico("flecha")}</i>` : ico("radio")}<span>Sin radio: no ves tus tareas</span>${sig ? "<em data-sigd></em>" : ""}</div></div>`);
      const z = zona("tareas");
      if (z && sig) {
        const fl = z.querySelector("[data-rumbo]"), dd = z.querySelector("[data-sigd]");
        if (fl) fl.style.transform = `rotate(${Math.round(Math.atan2(sig.hy - yo.y, sig.hx - yo.x) * 180 / Math.PI / 5) * 5}deg)`;
        if (dd) dd.textContent = Number.isFinite(sig.d) ? sig.d + " m" : "";
      }
      return;
    }
    const sig = enJuego ? siguiente(t) : null;
    const topo = rol === "topo";
    const lista = juego() && rol ? misTareas().map(i => {
      const E = TP_MAPA.estaciones[i], S = salaDe(E), ok = hechas.has(i), bq = !ok && bloqueada(i);
      const marca = E.tipo === "comun" ? `<b class="tipo">común</b>` : E.tipo === "larga" ? `<b class="tipo">${E.paso === 2 ? "2/2" : "1/2"}</b>` : "";
      return `<li class="${ok ? "ok" : bq ? "espera" : ""}">${ok ? ico("ok") : `<i class="pend"></i>`}<span>${esc(S ? S.n : "Pasillo")} · ${esc(E.n)}</span>${marca}${ok || bq ? "" : `<em data-d="${i}"></em>`}</li>`;
    }).join("") : "";
    let sigHtml = "";
    if (sig) {
      const B = est.sabotaje || {};
      const txt = sig.sab
        ? (B.tipo === "luces" ? "Arregla las luces · " + TP_MAPA.luces.n : B.tipo === "radio" ? "Arregla la radio · " + RADIO.n
          : B.tipo === "derrumbe" ? "Abre el derrumbe " + nombrePuerta(puertaDe(B)) : "Bombea luz al frasco")
        : (topo ? "Finge: " : "") + ((salaDe(TP_MAPA.estaciones[sig.i]) || {}).n || "Pasillo") + " · " + TP_MAPA.estaciones[sig.i].n;
      sigHtml = `<div class="jg-tp2-sig ${sig.sab ? "sab" : ""}"><i class="jg-tp2-rumbo" data-rumbo>${ico("flecha")}</i><span>${esc(txt)}</span><em data-sigd></em></div>`;
    } else if (enJuego && !topo && misTareas().length && !pendientes().length) sigHtml = `<div class="jg-tp2-sig listo">${ico("ok")}<span>Hiciste todas tus tareas</span></div>`;
    const abierta = firmas.listaAbierta ?? (typeof innerWidth === "number" && innerWidth > 700 && innerHeight > 500);
    pon("tareas", `<div class="jg-tp2-card${est.sabotaje && est.sabotaje.tipo === "luces" ? " oscura" : ""}">
      <div class="jg-tp2-planta" title="Tareas de toda la huerta (se actualiza cada pocos segundos)"><span class="etq">Huerta</span><div class="jg-tp2-barra"><span style="width:${pct}%"></span></div><b>${pct}%</b></div>
      ${sigHtml}
      ${lista ? `<details class="jg-tp2-lista" ${abierta ? "open" : ""}><summary>${topo ? "Tareas para fingir" : "Tus tareas"} <small>${misTareas().filter(i => hechas.has(i)).length}/${misTareas().length}</small></summary><ul>${lista}</ul></details>` : ""}
    </div>`);
    /* Lo que cambia a cada paso. */
    const z = zona("tareas");
    if (!z) return;
    if (sig) {
      const fl = z.querySelector("[data-rumbo]"), dd = z.querySelector("[data-sigd]");
      const ang = Math.round(Math.atan2(sig.hy - yo.y, sig.hx - yo.x) * 180 / Math.PI / 5) * 5;
      if (fl && fl.dataset.a !== String(ang)) { fl.dataset.a = ang; fl.style.transform = `rotate(${ang}deg)`; }
      const txt = Number.isFinite(sig.d) ? (sig.d <= 1 ? "aquí" : sig.d + " m") : "";
      if (dd && dd.textContent !== txt) dd.textContent = txt;
    }
    const R = rutas(t);
    z.querySelectorAll("[data-d]").forEach(el => {
      const m = R.find(x => x.i === +el.dataset.d), txt = m && Number.isFinite(m.d) ? m.d + " m" : "";
      if (el.textContent !== txt) el.textContent = txt;
    });
  }
  function pintaRol() {
    if (!est || ctx.mirando || !jugador(uid)) { pon("rol", ctx.mirando ? `<div class="jg-tp2-rol mira">${ico("ojo")}<span>Mirando</span></div>` : ""); return; }
    const rol = miRol();
    if (!rol) { pon("rol", ""); return; }
    const topo = rol === "topo";
    pon("rol", `<button class="jg-tp2-rol ${topo ? "topo" : ""} ${ocultaRol ? "oculto" : ""}" data-ocultarol title="Tocar para ocultar o mostrar tu papel">${ocultaRol ? ico("oculto") + "<span>Papel oculto</span>" : (topo ? ico("hoyo") : ico("casco")) + `<span>${topo ? "Topo" : "Champi"}</span>`}${!vivo() ? ico("fantasma", "fan") : ""}</button>`);
  }
  function pintaAlerta() {
    const B = est && est.etapa === "juego" ? est.sabotaje : null;
    if (!B) { pon("alerta", pidoSab && juego() ? `<div class="jg-tp2-pill topo">${ico("sabotaje")}Sabotaje en camino…</div>` : ""); return; }
    if (B.tipo === "luces") pon("alerta", `<div class="jg-tp2-pill alerta">${ico("foco")}Apagón · arreglen el ${esc(TP_MAPA.luces.n)}</div>`);
    else if (B.tipo === "radio") pon("alerta", `<div class="jg-tp2-pill alerta">${ico("radio")}Radio cortada · arréglenla en la Raíz Vigía</div>`);
    else if (B.tipo === "derrumbe") {
      const s = Math.max(0, Math.ceil((B.hasta - ahora()) / 1000));
      pon("alerta", `<div class="jg-tp2-pill alerta">${ico("derrumbe")}Derrumbe ${esc(nombrePuerta(puertaDe(B)))} · <b class="seg">${s} s</b></div>`);
    } else {
      const s = Math.max(0, Math.ceil((B.hasta - ahora()) / 1000));
      const faltan = TP_MAPA.paneles.filter((pn, i) => !B.paneles[i]).map(pn => pn.n).join(" y ");
      pon("alerta", `<div class="jg-tp2-pill alerta grande">${ico("rayo")}¡El frasco se apaga! <b class="seg">${s} s</b> · falta: ${esc(faltan)}</div>`);
    }
  }
  function pintaLugar() {
    if (!juego() || !yo.colocado || est.etapa !== "juego") { pon("lugar", ""); return; }
    const s = TP_MAPA.salas[salaEnTp(yo.x, yo.y)];
    pon("lugar", yo.tun >= 0 ? "En la madriguera" : esc(s ? s.n : "Pasillo"));
  }
  const GESTO_UI = [["saluda", "Saludar"], ["baila", "Bailar"], ["acusa", "Acusar"], ["llora", "Llorar"]];
  const ICO_USO = { tarea: "llave", boton: "sirena", luces: "foco", panel: "rayo", tunel: "hoyo", salir: "sube", radio: "radio", derrumbe: "pico", camaras: "camara" };
  function pintaBotones() {
    if (!juego() || est.etapa !== "juego") { pon("botones", ""); return; }
    const r = alcance(), rol = miRol(), enf = Math.ceil(enfriaFalta() / 1000), kb = !TACTIL();
    const b = (acc, icono, txt, tecla, activo, extra = "") =>
      `<button class="jg-tp2-acc ${extra} ${activo ? "listo" : "apagado"}" data-acc="${acc}" ${activo ? "" : "aria-disabled=\"true\""} title="${esc(txt)}${tecla ? " (" + tecla + ")" : ""}">${ico(icono)}<small>${esc(txt)}</small>${kb && tecla ? `<kbd>${tecla}</kbd>` : ""}</button>`;
    let h = "";
    if (yo.tun >= 0) h += `<button class="jg-tp2-acc chico" data-tunel="-1" title="Madriguera anterior (A)">${ico("izq")}<small>Anterior</small></button><button class="jg-tp2-acc chico" data-tunel="1" title="Madriguera siguiente (D)">${ico("der")}<small>Siguiente</small></button>`;
    h += `<button class="jg-tp2-acc chico mapa ${verMapa ? "on" : ""}" data-mapa title="Mapa (M)">${ico("mapa")}<small>Mapa</small>${kb ? "<kbd>M</kbd>" : ""}</button>`;
    if (vivo() && yo.tun < 0) h += `<span class="jg-tp2-gestos">${verGestos ? `<span class="bandeja">${GESTO_UI.map(([n, txt], i) => `<button class="jg-tp2-acc chico" data-gesto="${n}" title="${txt} (${i + 1})">${ico(n)}<small>${txt}</small></button>`).join("")}</span>` : ""}<button class="jg-tp2-acc chico ${verGestos ? "on" : ""}" data-gestos title="Gestos (G)" aria-expanded="${verGestos}">${ico("gestos")}<small>Gestos</small>${kb ? "<kbd>G</kbd>" : ""}</button></span>`;
    if (rol === "topo") {
      const f = Math.ceil(sabFalta() / 1000);
      h += b("sabotear", "sabotaje", est.sabotaje ? "En marcha" : f > 0 ? "Sabotear " + f + " s" : "Sabotear", "F", !est.sabotaje && f <= 0 && !pidoSab, "topo");
    }
    if (vivo()) h += b("reportar", "reporta", "Reportar", "R", !!r.reportar, "rojo");
    if (rol === "topo" && vivo()) h += b("atacar", "pico", enf > 0 ? "Atacar " + enf + " s" : "Atacar", "Q", !!r.atacar && enf <= 0, "rojo");
    const u = r.usar;
    h += b("usar", u ? (u.tipo === "tarea" && rol === "topo" ? "finge" : ICO_USO[u.tipo] || "mano") : "mano", u ? u.txt : "Usar", "E", !!u, "grande" + (u && (u.tipo === "luces" || u.tipo === "panel" || u.tipo === "boton" || u.tipo === "radio" || u.tipo === "derrumbe") ? " alarma" : ""));
    pon("botones", h);
  }

  /* ---------- capas: reparto, papel, muerte, reunión, expulsión ---------- */
  const reloj = ms => Math.max(0, Math.ceil(ms / 1000));
  function pintaCapa() {
    const capa = zona("capa");
    if (!capa || capa.dataset.que === "sabotaje" || capa.dataset.que === "boton") return;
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
    const ms = Date.now();
    if (est.fase === "fin") return finCine > ms ? cineFinHtml() : "";
    if (introHasta > ms && miRol()) {
      const topo = miRol() === "topo", k = TACTIL() ? "" : null;
      const tecla = x => k === null ? ` (${x})` : "";
      return `<div class="jg-tp2-cine ${topo ? "topo" : ""}" data-cine="intro"><canvas></canvas>
        <div class="txt"><h2>${topo ? "¡Eres el topo!" : "¡Eres champi!"}</h2>
        <p>${topo ? `Ataca sin que te vean${tecla("Q")}, escóndete en los túneles y sabotea${tecla("F")}. Finge tareas.${est.topos > 1 ? " Hay otro topo, pero no sabes quién es." : ""}` : `Haz tus tareas, vigila a los demás y reporta cualquier cuerpo. ${est.topos > 1 ? "Hay " + est.topos + " topos" : "Hay un topo"} entre ustedes.`}</p>
        <small>Toca para saltar</small></div></div>`;
    }
    if (muerteHasta > ms) return `<div class="jg-tp2-cine muerte" data-cine="muerte"><canvas></canvas>
        <div class="txt"><h2>¡Caíste!</h2><p>${esc(muerteTxt)} Ahora eres un fantasma: sigue haciendo tus tareas, pero no hables en el chat.</p><small>Toca para saltar</small></div></div>`;
    return "";
  }

  /* ---------- escenas (intro y final, de topo-personajes.js) ---------- */
  const cineIntro = () => TP_ESCENA_MS[miRol() === "topo" ? "topo" : "tecnico"];
  function cineFinHtml() {
    const gan = est.ganador === "eq:topos" ? "topo" : est.ganador === "eq:tecnicos" ? "tecnico" : "";
    const yoGane = gan && est.roles[uid] === gan;
    return `<div class="jg-tp2-cine fin ${gan === "topo" ? "topo" : ""}" data-cine="fin"><canvas></canvas>
      <div class="txt"><h2>${gan === "topo" ? "Ganan los topos" : gan === "tecnico" ? "Ganan los champis" : "Partida terminada"}</h2>
      <p>${esc(MOTIVO[est.motivo] || "")}${esJugador(uid) && gan ? (yoGane ? " ¡Ganaste!" : " Perdiste esta vez.") : ""}</p><small>Toca para ver el resumen</small></div></div>`;
  }
  /* Cada cuadro, si hay una escena en pantalla, la dibuja el elenco. */
  function pintaCine() {
    const el = host && host.querySelector(".jg-tp2-cine canvas");
    if (!el || !elenco || !elenco.escena) return;
    const w = Math.round(el.clientWidth * dpr), h = Math.round(el.clientHeight * dpr);
    if (!w || !h) return;
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
    const cine = el.parentNode.dataset.cine, ms = Date.now();
    const col = u => asiento(u) ?? 0;
    let op, desde;
    if (cine === "muerte") { op = { tipo: "muerte", yo: col(uid), por: col(muertePor) }; desde = muerteHasta - TP_ESCENA_MS.muerte; }
    else if (cine === "intro") {
      desde = introHasta - cineIntro();
      const topo = miRol() === "topo";
      op = { tipo: topo ? "topo" : "tecnico", yo: col(uid), otros: topo ? [] : est.jugadores.filter(j => j.uid !== uid).map(j => col(j.uid)) };
    } else {
      /* La auditoría del final puede trabar la pantalla cerca de un segundo: la escena parte en su primer cuadro, no antes, o se come el principio (y su música). */
      if (finPorPintar) { finPorPintar = false; finCine = ms + TP_ESCENA_MS.fin; }
      const gan = est.ganador === "eq:topos" ? "topo" : "tecnico";
      const ganan = [], pierden = [];
      /* Un papel que aún no se revela cuenta como champi (son mayoría); al llegar la semilla se corrige solo. */
      for (const j of est.jugadores) ((est.roles[j.uid] || "tecnico") === gan ? ganan : pierden).push(col(j.uid));
      op = { tipo: "fin", ganan, pierden, topos: gan === "topo" }; desde = finCine - TP_ESCENA_MS.fin;
    }
    apunta(cine === "fin" ? (op.topos ? "finTopos" : "finChampis") : op.tipo, ms - desde, cine + Math.round(desde / 1000));
    try { elenco.escena(el.getContext("2d"), w, h, Math.max(0, ms - desde), op); } catch (e) { console.warn("[topo] escena", e); }
  }
  let finCine = 0, finCineVisto = false, finPorPintar = false, preparado = "";

  /* ---------- el final ---------- */
  function pintaFinal() {
    if (!est || est.fase !== "fin") { pon("final", ""); return; }
    const rol = u => est.roles[u];
    const gan = est.ganador === "eq:topos" ? "topo" : est.ganador === "eq:tecnicos" ? "tecnico" : "";
    const filas = est.jugadores.map(j => {
      const r = rol(j.uid), m = est.muertos[j.uid];
      return `<li class="${r === gan ? "gana" : ""}"><i class="chip" style="--c:${color(j.uid)}"></i><b translate="no">${esc(j.uid === uid ? "Tú" : j.nombre || "?")}</b>
        <span>${r === "topo" ? "🕳️ Topo" : r === "tecnico" ? "🍄 Champi" : "¿?"}</span>
        <small>${est.fuera[j.uid] ? "se fue" : m ? (m.como === "expulsado" ? "expulsado" : "cayó") : "vivo"}</small></li>`;
    }).join("");
    const trampa = tramposos.length ? `<div class="jg-tp2-trampa">⚠️ La auditoría encontró: ${tramposos.map(x => `<b translate="no">${esc(Nombre(x.uid))}</b> ${esc(QUE[x.que] || x.que)}`).join("; ")}.</div>` : "";
    pon("final", `<div class="jg-tp2-fin"><h3>${gan === "topo" ? "🕳️ Ganan los topos" : gan === "tecnico" ? "🍄 Ganan los champis" : "Partida terminada"}</h3>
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
        if (!est.sabotaje) toast("La huerta no se dejó sabotear todavía.");
        pidoSab = ""; pidoSabF = "";
      }
      if (est.sabotaje && est.sabotaje.tipo === "gen" && est.etapa === "juego" && !document.hidden && Date.now() - avisoSab > (est.sabotaje.hasta - ahora() < 12000 ? 1000 : 2000)) { avisoSab = Date.now(); sonTp("alarma"); }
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

  const SAB_SON = { luces: "apagon", gen: "apagon", radio: "radio", derrumbe: "derrumbe" };
  function sonido(nuevos) {
    if (!nuevos.length || document.hidden) return;
    const hay = e => nuevos.find(x => x.e === e);
    if (hay("fin")) return;
    /* La campana de la reunión y mi propio voto los toca `topo-reunion.js`. */
    if (hay("reunion")) return;
    if (hay("sabotaje")) { sonTp(SAB_SON[est.sabotaje && est.sabotaje.tipo] || "apagon"); return; }
    if (hay("votacion")) { sonTp("mazo"); return; }
    if (hay("reparado")) { sonTp("reparado"); return; }
    if (nuevos.some(x => x.e === "vota" && x.uid !== uid)) { sonTp("otroVoto"); return; }
    if (hay("reparte")) for (let i = 0; i < 4; i++) sonTp("carta", { en: i * 0.09, vel: 0.9 + i * 0.07 });
  }

  /* Al empezar cada tramo (el primero, y tras cada reunión) todos vuelven a la mesa. */
  function nuevoTramo() {
    const n = est.tramo ? est.tramo.n : -1;
    if (n === tramoN) return;
    tramoN = n;
    otros.clear();
    if (cierraMini) { cierraMini(); cierraMini = null; }
    if (!juego() && !ctx.mirando) return;
    const a = asiento(uid) ?? 0, s = salidaTp(a, est.jugadores.length);
    yo.x = s.x; yo.y = s.y; yo.tun = -1; yo.colocado = true; yo.d = s.x < pxTp(TP_MAPA.boton).x ? 1 : -1;
    yo.dr = s.y < pxTp(TP_MAPA.boton).y ? "s" : "n"; cam.listo = false; guia.t = -1e9;
    if (n === 0 && miRol()) introHasta = Date.now() + cineIntro();
  }

  function actualizar(partida, estado) {
    p = partida; est = estado;
    if (est.fase !== "fin") { clearTimeout(relojFin); relojFin = 0; finVisto = 0; avisadoListo = false; }
    if (!host) return;
    const ult = est.hist.length ? est.hist[est.hist.length - 1].i : -1;
    const nuevos = primera ? [] : est.hist.filter(e => e.i > histPrev).slice(-16);
    histPrev = ult;
    if (!primera) sonido(nuevos);
    if (est.fase === "fin" && !finCineVisto) { finCineVisto = true; if (!primera) { finCine = Date.now() + TP_ESCENA_MS.fin; finPorPintar = true; } }
    if (est.fase !== "fin") finCineVisto = false;
    /* Los champis de esta sala se arman en los ratos libres mientras se reparte. */
    const clave = est.jugadores.map(j => asiento(j.uid)).join();
    if (clave !== preparado && est.fase === "jugando") {
      preparado = clave;
      if (!elenco) elenco = crearElenco({ dpr });
      try { elenco.prepara && elenco.prepara(est.jugadores.map(j => asiento(j.uid) ?? 0)); } catch (e) { console.warn("[topo] prepara", e); }
    }
    primera = false;
    if (est.etapa === "juego" || est.etapa === "expulsion" || est.etapa === "reunion") nuevoTramo();
    if (n0(est) && miRol() && rolVisto !== miRol()) { rolVisto = miRol(); if (est.tramo && est.tramo.n === 0 && !introHasta) introHasta = Date.now() + cineIntro(); firmas.rol = ""; }
    if (est.etapa === "reunion" && cierraMini) { cierraMini(); cierraMini = null; }
    if (est.etapa === "reunion") yo.tun = -1;
    if (est.etapa !== "juego") cierraCapa();
    if (!vivo() && juego()) yo.tun = -1;
    if (est.fase === "jugando" && est.etapa !== "reparto") arrancaDirecto();
    if (partida.fin && !parado) { paraDirecto(); if (juego() || esJugador(uid)) fb.borraYemasVivo(pid); }
    try { reunion && reunion.actualiza(est, partida); } catch (e) { console.warn("[topo] reunión", e); }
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
