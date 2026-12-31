/* ONO — Clásico, Sin piedad (con y sin expansión), Todo comodín y Mentiroso.
 * Por dentro el juego se llama `uno` (ver ono-cartas.js).
 *
 * Esta pantalla no decide nada: el reductor (`redUno` en motor.js)
 * sabe de quién es el turno, qué hay en el descarte, cuántas cartas
 * tiene cada uno y qué se está esperando. Pero el reductor **no sabe
 * qué cartas** tiene nadie —solo cuántas—, así que la mano propia se
 * saca aquí, repasando `est.ops` con el secreto de este navegador
 * (`manoUno`). Lo que se ve de los demás es solo el dorso.
 *
 * Cuatro jugadas las manda la pantalla sola, sin preguntar, porque
 * solo este navegador puede hacerlas y la mesa entera espera por ellas:
 *
 * - **La llave de arranque** (`k`): la parte de la mezcla que prometió
 *   la ficha. Con todas, sale la mezcla y se reparte.
 * - **Los sobres** de un cambio de manos (el 7 y el 0 del Sin piedad, el
 *   Intercambio forzado del Todo comodín): la mano propia cifrada para
 *   quien la recibe.
 * - **La respuesta al reto del +4** (clásico): si tenía o no una carta
 *   del color de antes. La auditoría del final comprueba que fuera verdad.
 * - **La carta boca abajo** (Mentiroso) cuando alguien la duda o la destapa.
 *
 * Lo mismo que en Flip 7 y el cacho: un latido rescata relojes perdidos,
 * cada jugada tiene un tope de tiempo, y lo que se anima y suena sale del
 * historial, no del clic. Aquí se decide **qué** se cuenta; cómo se mueve
 * lo sabe `ono-mesa.js`, cómo se dibuja una carta `ono-cartas.js` y los
 * estilos `ono-estilo.js`.
 *
 * El estado llega de golpe pero se enseña a tiempo: la carta de arriba, el
 * color del paño, el sentido y el número de cartas de cada uno cambian
 * cuando la carta **cae**, no cuando se jugó (`porCaer`, `pend`).
 */
import {
  MODOS_UNO, UNO_COLORES, UNO_NOMBRE_COLOR, UNO_TOPE, sha256hex, arrUno, salUno, tapaUno, cartaUno,
  dhCompartida, cierraSobreUno, manoUno, cuentaUno, robaHastaUno, sacaRuletaUno, auditaUno, jugableUno,
  anunciablesUno, colorUno, valorUno, esComodinUno, esMentiraUno, sinTilde, roboUno
} from "./motor.js";
import { suena } from "./sonido.js";
import { NOMBRE_ONO, TONO, FIGURA, esc, nombreCarta, rango, carta, dorso, logo } from "./ono-cartas.js";
import { crearMesa } from "./ono-mesa.js";
import { ponEstilo } from "./ono-estilo.js";

const LATIDO_MS = 2000;
const ENVIO_MAX = 12000;
const AVISO_AUTO = 10000;       // llaves, sobres, respuestas: lo manda una pantalla
const AVISO_TURNO = 20000;      // una decisión de alguien
const ESPERA_SEMILLAS = 6000;
const REENVIO_MS = 8000;
const PILA = 7;                 // cuántas cartas se ven en el descarte

/* Cuánto gira cada carta al caer en el descarte: sale del índice del
   suceso, así las dos pantallas apilan el mismo montón torcido. */
const giroDe = i => ((i * 47) % 37) - 18;
const corrDe = i => [((i * 31) % 17) - 8, ((i * 17) % 15) - 7];
const quieto = () => document.hidden || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const mayus = t => String(t || "").charAt(0).toUpperCase() + String(t || "").slice(1);
const figura = col => col && FIGURA[col] ? `<svg viewBox="-6 -6 12 12" aria-hidden="true">${FIGURA[col]}</svg>` : "";

/* Qué sucesos del historial son nuevos (la misma cuenta que en Flip 7). */
function nuevosDe(prev, cur) {
  const a = prev.map(x => JSON.stringify(x)), b = cur.map(x => JSON.stringify(x));
  for (let d = 0; d <= a.length; d++) {
    const k = a.length - d;
    if (k > b.length) continue;
    let igual = true;
    for (let i = 0; i < k; i++) if (a[d + i] !== b[i]) { igual = false; break; }
    if (igual) return cur.slice(k);
  }
  return cur.slice();
}

const TRAMPA = {
  semilla: "su semilla no cuadra con la que prometió al entrar",
  carta: "jugó una carta que no tenía (o no la que acababa de robar)",
  roba: "robó mal: siguió robando con una carta que servía, o pasó teniendo que jugar",
  ruleta: "la ruleta no paró en el primer naipe del color",
  sobre: "el sobre de su mano no llevaba su mano",
  tapada: "puso boca abajo una carta que no tenía, o que no era de mentiroso",
  descarte: "descartó un número de cartas que no era el de su mano",
  reto: "respondió en falso al reto del +4",
  final: "enseñó una mano falsa en el ataque final"
};

export function crearOno(ctx) {
  const { uid, jugar, terminar, secreto } = ctx;
  const fotoSola = j => j.foto && /^(https?:|data:image\/)/.test(j.foto)
    ? `<img src="${esc(j.foto)}" alt="" referrerpolicy="no-referrer">` : esc((j.nombre || "?").charAt(0).toUpperCase());

  let host = null, muerto = false, mesa = null;
  let p = null, est = null;
  let sec = null, secPedido = false, secListo = false, secOk = null;
  let enviando = false, enviandoT = 0;
  let latido = null, relojFin = null, ojo = null;
  let esperaFirma = "", esperaDesde = 0;
  let histPrev = [], primera = true;
  let manoMemo = { k: "", v: null };
  let orden = [];                 // la mano tal como se pintó
  let sel = null, selFirma = "";  // la carta que se está jugando y lo que falta decidir
  let tapaSel = -1;
  let digoUno = false;
  let listoDado = false, cierreT = 0, finVisto = 0, cerrando = false;
  let auditando = false, firmaAudit = "", tramposos = [];
  /* La mano: un botón por carta que vive mientras la carta esté en la mano
     (por su código y su repetición), y cuál asoma bajo el dedo. */
  const mias = new Map();
  let asoma = -1, gesto = null, cw = 80, mh = 150, filas = false, dedoT = 0;
  let porLlegar = [], clicMio = null, animarMano = false;
  /* Lo que ya pasó pero todavía no se enseña. */
  const pend = {}, porCaer = new Set();
  const sillas = new Map(), pila = new Map();
  const hechos = new Map();       // automatismos ya mandados → cuándo
  const firmas = {};
  const temporizadores = new Set();

  const luego = (f, ms) => { const t = setTimeout(() => { temporizadores.delete(t); if (!muerto) f(); }, ms); temporizadores.add(t); return t; };
  const $ = s => host && host.querySelector(s);
  const vibra = x => { try { if (navigator.vibrate && matchMedia("(pointer: coarse)").matches) navigator.vibrate(x); } catch (e) { /* sin vibración */ } };

  function montar(donde) {
    ponEstilo();
    host = donde;
    const flechas = Array.from({ length: 24 }, (_, i) => `<g transform="rotate(${i * 15}) translate(200 0)"><path${i % 6 ? ` class="d"` : ""} d="M-6 -5L0 3L6 -5"/></g>`).join("");
    host.innerHTML = `
      <div class="jg-ono">
        <div id="onTrampa"></div>
        <div class="on-escena" id="onEscena">
          <div class="on-camara">
            <div class="on-mundo"><div class="on-plano" id="onPlano">
              <i class="on-canto"></i><i class="on-canto c2"></i><i class="on-canto c1"></i><i class="on-borde"></i>
              <div class="on-tela"></div>
              <div class="on-led" aria-hidden="true"><svg viewBox="-200 -200 400 400">${flechas}</svg></div>
              <div class="on-foco off" aria-hidden="true"><i></i></div>
              <i class="on-zona"></i>
              <div class="on-letrero" id="onLetrero"></div>
              <button class="on-mazo" id="onMazo" data-roba disabled>${[0, 1, 2, 3, 4, 5].map(i => dorso("", ` style="--i:${i}"`)).join("")}</button>
              <div class="on-pila" id="onPila"></div>
            </div></div>
            <div class="on-pena" id="onPena" hidden></div>
            <div class="on-asientos" id="onAsientos"></div>
            <div class="on-mano vacia" id="onMano" role="group" aria-label="Tu mano"></div>
          </div>
          <div class="on-alto"><div class="on-fase"><span id="onFase"></span><span id="onUlt"></span></div><div class="on-modo" id="onModo"></div></div>
          <div id="onNota"></div>
          <div class="on-pie" id="onPie"></div>
          <div id="onCanta"></div>
          <div class="on-aire"><div class="on-plano" id="onAire"></div></div>
          <canvas class="on-chispas" id="onChispas"></canvas>
          <div class="on-rotulos" id="onRotulos" aria-live="polite"></div>
          <div id="onRueda"></div>
        </div>
        <div class="on-hist" id="onHist"></div>
      </div>`;
    mesa = crearMesa({ escena: $("#onEscena"), plano: $("#onPlano"), aire: $("#onAire"), lienzo: $("#onChispas"), rotulos: $("#onRotulos"), quieto, luego });
    mesa.alVaciar(listoSiFin);
    host.addEventListener("click", alClic);
    const mano = $("#onMano");
    mano.addEventListener("pointerdown", alBajar);
    mano.addEventListener("pointermove", alMover);
    mano.addEventListener("pointerup", alSoltar);
    mano.addEventListener("pointercancel", alCancelar);
    mano.addEventListener("pointerleave", () => { if (!gesto) asomar(-1); });
    mano.addEventListener("contextmenu", e => e.preventDefault());
    mano.addEventListener("focusin", e => { const b = e.target.closest(".on-hueco"); if (b && b.matches(":focus-visible")) asomar(indice(b)); });
    document.addEventListener("visibilitychange", alVolver);
    /* La escena cambia de tamaño con la ventana, la pantalla completa o el
       chat que se abre: se mira ella misma. */
    ojo = typeof ResizeObserver === "function" ? new ResizeObserver(() => { if (!muerto) coloca(); }) : null;
    if (ojo) ojo.observe($("#onEscena"));
    window.addEventListener("resize", coloca);
    latido = setInterval(late, LATIDO_MS);
    coloca();
    pideSecreto();
  }

  function destruir() {
    muerto = true;
    clearTimeout(relojFin);
    clearInterval(latido);
    for (const t of temporizadores) clearTimeout(t);
    temporizadores.clear();
    document.removeEventListener("visibilitychange", alVolver);
    window.removeEventListener("resize", coloca);
    document.documentElement.style.removeProperty("--on-mano");
    if (ojo) ojo.disconnect();
    if (mesa) mesa.destruir();
    if (host) { host.removeEventListener("click", alClic); host.innerHTML = ""; }
    host = null;
  }

  function pideSecreto() {
    if (secPedido || !secreto) return;
    secPedido = true;
    Promise.resolve().then(() => secreto())
      .then(s => { sec = s || null; })
      .catch(() => { sec = null; })
      .then(() => { secListo = true; if (!muerto && est) actualizar(p, est); });
  }

  /* ---------- quién es quién ---------- */
  const jugador = u => (est && est.jugadores.find(x => x.uid === u)) || null;
  const nombre = u => u === uid ? "tú" : ((jugador(u) || {}).nombre || "alguien");
  const Nombre = u => { const s = nombre(u); return s.charAt(0).toUpperCase() + s.slice(1); };
  /* Tras preposición «tú» es «ti»: «duda de ti», no «duda de tú». */
  const ati = u => u === uid ? "ti" : nombre(u);
  const verbo = (u, tu, el) => u === uid ? tu : Nombre(u) + " " + el;
  const nc = n => n === 1 ? "una carta" : n + " cartas";
  const activo = u => !!jugador(u) && !(est.fuera || {})[u] && !(est.elim || {})[u];
  const juego = () => !ctx.mirando && activo(uid) && est.fase === "jugando";

  /* Mi secreto, comprobado contra la promesa de mi ficha: una sala
     abierta en otro navegador no tiene aquí su semilla, y es mejor
     decirlo que pintar una mano inventada. */
  function miSec() {
    if (secOk !== null) return secOk;
    if (!secListo || !est) return null;
    const y = jugador(uid);
    if (!sec || sec.sem == null || !y || !y.hcad) { secOk = false; return secOk; }
    secOk = sha256hex(arrUno(sec.sem, sec.sal || "")) === y.hcad ? { sem: sec.sem, sal: sec.sal || "" } : false;
    return secOk;
  }

  /* La mano propia, repasando las operaciones con mi secreto. Solo
     cambia cuando crece `ops`, así que se guarda. */
  function mia() {
    const s = miSec();
    if (!s || !est.mezcla) return null;
    const k = (est.ops || []).length + ":" + est.mezcla;
    if (manoMemo.k !== k) manoMemo = { k, v: manoUno(est, uid, s) };
    return manoMemo.v;
  }
  const mano = () => { const m = mia(); return m ? m.mano : []; };

  const esp = () => (est && est.fase === "jugando" && est.espera) || null;
  const turnoMio = () => { const w = esp(); return juego() && !!w && (w.k === "turno" || w.k === "pena") && w.uid === uid; };
  const trasMio = () => { const w = esp(); return juego() && !!w && (w.k === "tras" || w.k === "hasta") && w.uid === uid; };
  const e = () => ({ modo: est.modo, tope: est.tope, pena: est.pena });
  /* La última carta robada: tras robar solo se puede jugar esa. */
  function ultimaRobada() {
    const s = miSec();
    if (!s) return "";
    const k = cuentaUno(est, uid).robadas;
    return k ? cartaUno(est.modo, s.sem, s.sal, est.mezcla, k - 1) : "";
  }

  /* ¿Se puede jugar esta carta de mi mano ahora? */
  function sirve(c) {
    if (turnoMio()) {
      if (esMentiraUno(c)) return est.modo === "liar" && !est.pena
        && anunciablesUno().some(d => jugableUno(d, e()));
      return jugableUno(c, e());
    }
    if (trasMio()) return !esMentiraUno(c) && c === ultimaRobada() && jugableUno(c, e());
    return false;
  }

  /* A quién espera la mesa, contando lo que mandan las pantallas solas. */
  function esperaA(w) {
    const x = esp();
    if (!x) return false;
    if ((est.debe || []).includes(w)) return true;
    if (x.k === "llaves") return x.faltan.includes(w);
    if (x.k === "sobres") return x.faltan.some(f => f.de === w);
    if (x.k === "resp" || x.k === "revela") return x.uid === w;
    return false;
  }

  /* ---------- pintado ---------- */
  function set(id, firma, html) {
    if (firmas[id] === firma) return false;
    firmas[id] = firma;
    const el = host && host.querySelector("#" + id);
    if (el) el.innerHTML = html;
    return true;
  }

  function pinta() {
    if (!host || !est) return;
    const f = [(est.ops || []).length, est.jugadas, esp() && esp().k].join(":");
    if (f !== selFirma) { selFirma = f; sel = null; tapaSel = -1; }
    pintaBarra();
    pintaTrampa();
    pintaAsientos();
    pintaMesa();
    pintaMano();
    pintaPie();
    pintaCanta();
    pintaRueda();
    pintaHist();
    apunta();
  }

  /* Medir la escena y poner cada cosa en su sitio. La mano manda: su alto
     decide dónde termina la mesa. */
  function coloca() {
    const e = $("#onEscena");
    if (!e || !e.clientWidth) return;
    const W = e.clientWidth, H = e.clientHeight, chico = W <= 620, bajo = H < 480;
    cw = Math.round(bajo ? 60 : chico ? Math.max(62, Math.min(84, W * .19)) : Math.max(88, Math.min(124, H * .16)));
    filas = !bajo && enFilas(orden.length, chico);
    if (filas) cw = Math.min(cw, 64);
    mh = !est || ctx.mirando || !jugador(uid) ? 40 : Math.round(cw * 1.5 + (filas ? SALTO_FILA() + 26 : bajo ? 24 : 42));
    e.style.setProperty("--cw", cw + "px");
    e.style.setProperty("--mh", mh + "px");
    document.documentElement.style.setProperty("--on-mano", mh + "px");
    mesa.mide({ manoAlto: mh, arriba: bajo ? 30 : 46 });
    colocaSillas();
    colocaMano();
    pintaPena();
    apunta();
  }

  function pintaBarra() {
    let f;
    const w = esp();
    if (est.fase === "espera") f = "Esperando jugadores";
    else if (est.fase === "fin") f = est.ganador === uid ? "¡Ganaste!" : est.ganador ? "Ganó " + nombre(est.ganador) : "Sin ganador";
    else if (est.etapa === "arranque") f = "Barajando…";
    else if (est.etapa === "monedas") f = "Cada uno elige su moneda";
    else if (!w) f = "";
    else if (w.k === "sobres") f = "Cambiando manos…";
    else if (w.k === "duda") f = `¿${Nombre(w.de)} miente?`;
    else if (w.k === "tapas" || w.k === "destapa" || (w.k === "revela" && w.por === "tapa")) f = "Reto del mentiroso";
    else if ((est.debe || []).length === 1) f = est.debe[0] === uid ? "¡Te toca!" : "Turno de " + nombre(est.debe[0]);
    else f = "Turno de " + nombre(w.uid);
    set("onFase", f, esc(f));
    const u = (est.hist || []).slice().reverse().map(textoSuceso).find(Boolean) || "";
    set("onUlt", (est.hist || []).length + u, u ? `<span class="on-ult">${esc(u)}</span>` : "");
    const m = MODOS_UNO[est.modo] || "";
    set("onModo", m, esc(m));
  }

  function pintaTrampa() {
    let h = "";
    for (const f of est.falsas || []) {
      h += f.que === "llave"
        ? `<div class="jg-trampa">La llave de arranque de ${esc(nombre(f.uid))} no cuadra con su ficha: la mesa espera la buena, y se le puede echar con la votación.</div>`
        : `<div class="jg-trampa">${esc(Nombre(f.uid))} destapó una carta que no es la que puso boca abajo: la mesa espera la buena, y se le puede echar con la votación.</div>`;
    }
    const duras = tramposos.filter(t => t.que !== "oculta");
    const blandas = tramposos.filter(t => t.que === "oculta" && !(est.fuera || {})[t.uid]);
    if (duras.length) h += `<div class="jg-trampa">${duras.map(t => `${esc(Nombre(t.uid))}: ${esc(TRAMPA[t.que] || t.que)}.`).join("<br>")} La partida ya no vale.</div>`;
    if (blandas.length && est.fase === "fin" && p && p.fin)
      h += `<div class="jg-nota">${esc(blandas.map(t => nombre(t.uid)).join(", "))} no ${blandas.length === 1 ? "reveló su" : "revelaron su"} semilla: sus manos no se han podido comprobar.</div>`;
    set("unTrampa", h, h);
  }

  /* Los asientos: yo abajo y los demás en el orden de la mesa, así con el
     sentido normal el turno corre como las agujas del reloj, que es hacia
     donde gira el aro. Cada silla se crea una vez y después solo cambia lo
     que cambió: rehacerla cortaría el abanico a medio abrir. */
  const sentado = () => est.jugadores.findIndex(j => j.uid === uid);
  function pintaAsientos() {
    const js = est.jugadores, me = Math.max(0, sentado());
    const cont = $("#onAsientos");
    const firma = js.map(j => [j.uid, j.nombre, j.foto, j.color, j.marco].join("~")).join("|") + ctx.mirando;
    if (firmas.sillas !== firma) {
      firmas.sillas = firma;
      cont.innerHTML = "";
      sillas.clear();
      js.slice(me).concat(js.slice(0, me)).forEach((j, k) => {
        const yo = k === 0 && j.uid === uid && !ctx.mirando;
        const el = document.createElement("div");
        el.style.setProperty("--c", j.color || "#888");
        el.dataset.asiento = j.uid;
        el.innerHTML = `<div><div class="on-ava">${ctx.avatar ? `<span>${ctx.avatar(j, yo ? 40 : 52)}</span>` : `<span class="on-foto">${fotoSola(j)}</span>`}</div>
          ${yo ? "" : `<div class="on-abanico"></div>`}<div class="on-placa"><span${yo ? "" : ` translate="no"`}>${esc(yo ? "Tú" : j.nombre || "?")}</span><b class="on-n"></b></div>
          <div class="on-marcas"></div><div class="on-tapa"></div></div>`;
        cont.appendChild(el);
        const q = s => el.querySelector(s);
        sillas.set(j.uid, { el, k, yo, n: q(".on-n"), abanico: q(".on-abanico"), marcas: q(".on-marcas"), tapa: q(".on-tapa"), f: {} });
      });
      coloca();
    }
    const w = esp();
    const d = w && (w.k === "tapas" || w.k === "destapa") ? w : w && w.k === "revela" && w.por === "tapa" ? w.d : null;
    const mono = est.monedas || {};
    const eligeObj = !!sel && falta() === "obj";
    for (const [u, s] of sillas) {
      const n = (est.cartas || {})[u] || 0;
      const fuera = !!(est.fuera || {})[u], elim = !!(est.elim || {})[u], vive = !fuera && !elim;
      const cls = ["on-asiento", s.yo ? "yo" : "", s.der ? "der" : "", est.fase === "jugando" && esperaA(u) ? "turno" : "", fuera ? "fuera" : "", elim ? "elim" : "",
        est.fase === "fin" && est.ganador === u ? "gana" : "", n === 1 && vive && est.fase === "jugando" ? "uno" : "",
        eligeObj && u !== uid && vive ? "elige" : ""].filter(Boolean).join(" ");
      if (s.el.className !== cls) s.el.className = cls;
      if (eligeObj && u !== uid && vive) s.el.dataset.obj = u; else delete s.el.dataset.obj;
      const marcas = [];
      if (est.olvido === u && est.fase === "jugando") {
        if (u !== uid && juego()) marcas.push(`<button class="on-pilla" data-pilla="${esc(u)}"${enviando ? " disabled" : ""}>¡Pillado!</button>`);
        else marcas.push(`<span class="on-marca olvido">no dijo ${NOMBRE_ONO}</span>`);
      }
      if (elim) marcas.push(`<span class="on-marca elim" title="Llegó a ${UNO_TOPE} cartas">fuera</span>`);
      if (fuera) marcas.push(`<span class="on-marca">se fue</span>`);
      if (mono[u]) marcas.push(`<span class="on-marca moneda${mono[u].usada ? " usada" : ""}" title="${mono[u].lado === "mercy" ? "Moneda de piedad" : "Moneda sin piedad"}">${mono[u].lado === "mercy" ? "🕊" : "💀"}</span>`);
      const hm = marcas.join("");
      if (s.f.m !== hm) { s.f.m = hm; s.marcas.innerHTML = hm; }
      let tapa = "";
      if (d && d.tapas && d.tapas[u]) {
        const ab = d.abiertas && d.abiertas[u];
        tapa = ab ? carta(ab.c) + `<b class="${ab.v ? "ok" : "no"}">${ab.v ? "✓" : "✗"}</b>` : dorso();
      }
      if (s.f.t !== tapa) { s.f.t = tapa; s.tapa.innerHTML = tapa; }
      pintaConteo(u);
    }
  }
  /* Cuántas cartas se le ven a alguien: las que tiene menos las que aún
     vienen por el aire. */
  function pintaConteo(u, late) {
    const s = sillas.get(u);
    if (!s || !est) return;
    const vive = !(est.fuera || {})[u] && !(est.elim || {})[u];
    const n = vive ? Math.max(0, ((est.cartas || {})[u] || 0) - (pend[u] || 0)) : 0;
    const t = vive ? String(n) : "—";
    if (s.n.textContent !== t) {
      s.n.textContent = t;
      if (late) { s.n.classList.remove("late"); void s.n.offsetWidth; s.n.classList.add("late"); }
    }
    if (!s.abanico) return;
    const k = Math.min(n, 9);
    while (s.abanico.childElementCount > k) s.abanico.lastElementChild.remove();
    while (s.abanico.childElementCount < k) s.abanico.appendChild(document.createElement("i"));
    [...s.abanico.children].forEach((e, i) => e.style.setProperty("--k", i));
    s.abanico.style.setProperty("--n", k);
    s.abanico.style.setProperty("--p", (k > 1 ? Math.min(12, 76 / (k - 1)) : 0).toFixed(1) + "deg");
  }
  function colocaSillas() {
    const m = mesa.m;
    if (!m) return;
    const mirando = ctx.mirando || !est || sentado() < 0;
    for (const s of sillas.values()) {
      s.p = mesa.asiento(s.k, sillas.size, mirando);
      if (s.yo) { s.p = { ...s.p, x: 12, y: m.H - (m.bajo ? 44 : mh + 34) }; }
      s.der = !s.yo && s.p.x > m.W / 2;
      s.el.classList.toggle("der", s.der);
      s.el.style.transform = `translate(${s.p.x.toFixed(1)}px,${s.p.y.toFixed(1)}px)`;
    }
  }
  /* Dónde está alguien en la pantalla: para que le lleguen cartas (`mano`)
     o para gritarle encima. */
  function sitio(u, grito) {
    const m = mesa.m, s = sillas.get(u);
    if (!m || !s) return null;
    if (s.yo) return grito ? { x: m.W / 2, y: m.H - mh - (m.bajo ? 44 : 62) } : { x: m.W / 2, y: m.H - mh / 2 };
    return { x: s.p.x, y: s.p.y + (grito ? -m.avatar * .62 : m.avatar * .2) };
  }

  /* El siguiente que sigue en juego, en el sentido de la mesa. */
  function siguienteDe(u) {
    const ids = est.jugadores.map(j => j.uid), N = ids.length;
    const i = ids.indexOf(u);
    for (let k = 1; k <= N; k++) {
      const c = ids[(((i + est.dir * k) % N) + N) % N];
      if (activo(c)) return c;
    }
    return u;
  }

  /* ---------- el centro: mazo, descarte y color ---------- */
  const colorMesa = () => { const t = est.tope; return t && t.col ? t.col : t && est.modo === "allwild" ? "N" : ""; };

  function pintaMesa() {
    const e = $("#onEscena"), t = est.tope, w = esp();
    const toca = turnoMio() || trasMio();
    e.classList.toggle("mira", ctx.mirando || !jugador(uid));
    e.classList.toggle("juega", est.fase === "jugando" && !!t);
    e.classList.toggle("mia", toca || (juego() && esperaA(uid)));
    const saca = !!(w && w.k === "ruleta" && w.uid === uid && w.col && !enviando && !ctx.mirando);
    const puede = (turnoMio() && !est.pena && est.modo !== "allwild" && !enviando) || saca;
    const mazo = $("#onMazo");
    const invita = saca || (puede && !orden.some(sirve));
    mazo.disabled = !puede;
    mazo.classList.toggle("vivo", invita);
    mazo.title = saca ? "Sacar una carta de la ruleta" : puede ? (est.nm ? "Robar hasta poder jugar" : "Robar una carta") : "Mazo";
    mazo.setAttribute("aria-label", mazo.title);
    pintaPila();
    if (!porCaer.size) asienta();
  }

  /* El descarte sale del historial: las últimas cartas jugadas, cada una
     con su giro. La que manda va encima; si está boca abajo (Mentiroso) se ve
     el dorso, y lo que dice ser lo cuenta el letrero. */
  function pintaPila() {
    const caja = $("#onPila"), t = est.tope;
    if (!t) { if (pila.size) { pila.clear(); caja.innerHTML = ""; } return; }
    const ev = (est.hist || []).filter(x => (x.e === "juega" && x.c) || x.e === "miente");
    const ult = ev[ev.length - 1];
    const lista = ev.slice(-PILA).map(x => ({ k: x.i, c: x.c || "~" + x.di }));
    if (!ult || (ult.c || ult.di) !== t.c) lista.push({ k: "base" + t.c, c: t.c, base: true });
    if (t.oculta && lista.length) lista[lista.length - 1].c = "";
    const quedan = new Set(lista.map(x => String(x.k)));
    /* Las de más atrás esperan a que caiga la que viene para retirarse. */
    if (!porCaer.size) for (const [k, el] of pila) if (!quedan.has(k)) { el.remove(); pila.delete(k); }
    lista.forEach((x, i) => {
      const k = String(x.k);
      let el = pila.get(k);
      if (!el || el.dataset.c !== x.c) {
        const n = document.createElement("div");
        n.innerHTML = x.c ? carta(x.c) : dorso();
        const nuevo = n.firstElementChild;
        nuevo.dataset.c = x.c;
        const g = x.base ? 0 : giroDe(x.k), [dx, dy] = x.base ? [0, 0] : corrDe(x.k);
        nuevo.style.cssText = `--g:${g}deg;--dx:${dx}px;--dy:${dy}px`;
        if (el) { if (!porCaer.has(k)) nuevo.classList.add("golpe"); el.replaceWith(nuevo); } else caja.appendChild(nuevo);
        el = nuevo;
        pila.set(k, el);
      }
      el.classList.toggle("espera", porCaer.has(k));
      el.classList.toggle("vieja", lista.slice(i + 1).some(y => !porCaer.has(String(y.k))));
      el.style.setProperty("--z", (i * .9).toFixed(1) + "px");
    });
  }

  /* Lo que cambia cuando la mesa se asienta: el color del paño, el sentido,
     el letrero y lo acumulado. */
  function asienta() {
    if (!est || !host) return;
    const e = $("#onEscena"), t = est.tope, col = colorMesa();
    const inv = est.dir === -1;
    if (e.classList.contains("inv") !== inv) e.classList.toggle("inv", inv);
    mesa.tinta(col, !primera);
    const dice = t && t.oculta ? `Dice: ${nombreCarta(t.c)}` : "";
    const n = est.fase === "espera" ? "" : !t ? "Barajando…" : dice || (t.col ? UNO_NOMBRE_COLOR[t.col] : est.modo === "allwild" ? "Todo vale" : "");
    set("onLetrero", n + col, n ? figura(t && t.col) + `<span>${esc(n)}</span>` : "");
    pintaPena();
  }
  function pintaPena() {
    const el = $("#onPena");
    if (!el || !mesa.m) return;
    const n = est && est.pena && !porCaer.size ? est.pena.n : 0;
    el.hidden = !n;
    if (!n) return;
    el.textContent = "+" + n;
    const q = mesa.proyecta(mesa.m.sep + mesa.m.carta * .62, -mesa.m.carta * .7, 40);
    el.style.left = q.x + "px"; el.style.top = q.y + "px";
  }

  /* El haz de luz hacia quien tiene que mover. */
  function apunta() {
    if (!mesa || !mesa.m || !est) return;
    const w = esp(), debe = est.debe || [];
    let actor = "";
    if (est.fase === "jugando") {
      if (debe.length === 1) actor = debe[0];
      else if (w && ["turno", "pena", "tras", "hasta", "reto", "ruleta"].includes(w.k)) actor = w.uid;
    }
    const s = actor && sillas.get(actor);
    if (!s) { mesa.foco(null); return; }
    const a = s.yo ? { a: 90, px: 0, py: mesa.m.ry } : s.p;
    mesa.foco(a.a, Math.hypot(a.px, a.py) * .96, (jugador(actor) || {}).color || "#ffd76a");
  }

  /* ---------- la mano ----------
     Un abanico de botones colocados a mano. Bajo el ratón o el dedo una
     carta asoma y las vecinas le hacen sitio; cuál es se calcula por
     geometría sobre el abanico en reposo, no por `:hover`, porque al
     moverse las cartas el puntero quedaría sobre otra y temblarían. */
  /* En un teléfono de pie, con más de nueve cartas a cada una le tocaban 20 px:
     la mano pasa a dos filas (la de atrás enseña su mitad de arriba). */
  const enFilas = (n, chico) => chico && n > 9;
  const SALTO_FILA = () => Math.round(cw * .78);
  function abanico(n) {
    const m = mesa.m, W = m ? m.W : 600, chico = m && m.chico;
    const util = Math.min(W - (chico ? 20 : 48), chico ? W : cw * 10.5, m && m.bajo ? W - 380 : W) - cw;
    if (enFilas(n, chico)) {
      const k = Math.ceil(n / 2), paso = Math.min(cw * .8, util / (k - 1)), fila = i => i < k ? 0 : 1;
      return { paso, k, fila, x: i => fila(i) ? (i - k - (n - k - 1) / 2) * paso : (i - (k - 1) / 2) * paso, r: () => 0, y: i => fila(i) * SALTO_FILA() };
    }
    const paso = n > 1 ? Math.min(cw * (chico ? .8 : .76), util / (n - 1)) : 0;
    const ang = n > 1 ? Math.min(3.2, (chico ? 24 : 30) / (n - 1)) : 0;
    const medio = (n - 1) / 2, R = ang ? paso / (ang * Math.PI / 180) : 0, borde = R * (1 - Math.cos(medio * ang * Math.PI / 180));
    const aplana = borde > cw * .3 ? cw * .3 / borde : 1;
    return { paso, medio, fila: () => 0, x: i => (i - medio) * paso, r: i => (i - medio) * ang, y: i => R * (1 - Math.cos((i - medio) * ang * Math.PI / 180)) * aplana };
  }
  const indice = b => { for (const x of mias.values()) if (x.el === b) return x.i; return -1; };

  function colocaMano() {
    const n = orden.length;
    if (!n || !mesa || !mesa.m) return;
    const f = abanico(n), h = asoma, arriba = mesa.m.bajo ? 12 : 20;
    const cubre = Math.max(0, 1 - f.paso / cw), lim = mesa.m.W / 2 - cw * .5 - 4;
    for (const x of mias.values()) {
      const i = x.i, d = i - h;
      let X = f.x(i), Y = arriba + f.y(i), r = f.r(i), s = 1;
      if (h >= 0 && d && f.fila(i) === f.fila(h)) X += Math.sign(d) * cw * (.16 + cubre * .5) * Math.max(0, 1 - (Math.abs(d) - 1) / 4);
      if (x.ok) Y -= mesa.m.bajo ? 6 : 11;
      const mia = sel && sel.i === i, puesta = tapaSel === i;
      if (i === h || mia || puesta) { Y -= cw * (mia ? .62 : mesa.m.chico ? .5 : .3); r *= .2; s = 1.14; }
      X = Math.max(-lim, Math.min(lim, X));
      x.pos = { X, Y, r, s };
      if (x.lleva) continue;
      x.el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${s})`;
      x.el.style.zIndex = i === h || mia || puesta ? 100 : i + 1;
      x.el.classList.toggle("alto", i === h);
    }
  }
  /* El centro de una carta de la mano en la escena, y su ancho. */
  function dondeMia(x) {
    const m = mesa.m, q = x && x.pos;
    if (!q) return { x: m.W / 2, y: m.H - mh / 2, w: cw, r: 0 };
    return { x: m.W / 2 + q.X, y: m.H - mh + q.Y + cw * .75, w: cw * q.s, r: q.r };
  }
  const desdeMia = q => mesa.deFrente(q.x, q.y, q.w, q.r, 90);

  function asomar(i) {
    if (asoma === i) return;
    asoma = i;
    colocaMano();
  }

  function pintaMano() {
    let clave, nota = "", cartas = null;
    if (ctx.mirando || !jugador(uid)) clave = "mira";
    else if (est.fase === "espera") clave = "espera";
    else if ((est.elim || {})[uid]) { clave = "elim"; nota = `Llegaste a ${UNO_TOPE} cartas: fuera de la partida. Ahora miras cómo acaba.`; }
    else if ((est.fuera || {})[uid]) clave = "fuera";
    else {
      const s = miSec();
      if (s === null) { clave = "cargando"; nota = "Mirando tu mano…"; }
      else if (s === false) { clave = "mala"; nota = `<div class="jg-trampa">No encuentro la semilla de esta sala en este navegador: no puedo ver tu mano ni jugarla.</div>`; }
      else if (!est.mezcla) { clave = "sin"; }
      else {
        const m = mia();
        clave = "mano";
        cartas = (m ? m.mano : []).slice().sort((a, b) => rango(a) - rango(b));
        if (m && m.ilegibles && m.ilegibles.length)
          nota = `<div class="jg-trampa">No pude abrir el sobre de ${esc(m.ilegibles.map(nombre).join(", "))}: tu mano ya no se puede saber.</div>`;
      }
    }
    set("onNota", clave + nota, nota ? `<div class="on-nota-mano">${nota}</div>` : "");
    const caja = $("#onMano");
    caja.classList.toggle("vacia", !cartas);
    if (!cartas) { orden = []; mias.clear(); caja.innerHTML = ""; return; }

    const w = esp();
    const tapando = juego() && w && w.k === "tapas" && w.faltan.includes(uid);
    const hayTurno = turnoMio() || trasMio();
    const veces = new Map(), quedan = new Set();
    porLlegar = [];
    if (orden.length !== cartas.length && !gesto) asoma = -1;
    orden = cartas;
    cartas.forEach((c, i) => {
      const v = veces.get(c) || 0;
      veces.set(c, v + 1);
      const k = c + "#" + v;
      quedan.add(k);
      let x = mias.get(k);
      if (!x) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "on-hueco";
        b.innerHTML = carta(c);
        b.setAttribute("aria-label", nombreCarta(c));
        caja.appendChild(b);
        x = { el: b, c, k };
        mias.set(k, x);
        if (animarMano) { b.classList.add("llega"); porLlegar.push(k); }
      }
      x.i = i;
      const ok = !enviando && (tapando || sirve(c));
      x.ok = ok && (hayTurno || tapando);
      x.el.classList.toggle("ok", x.ok);
      /* Mientras viaja la jugada no se apagan todas: sería un parpadeo. */
      x.el.classList.toggle("no", (hayTurno || tapando) && !ok && !enviando);
      x.el.classList.toggle("sel", !!(sel && sel.i === i) || tapaSel === i);
      x.el.setAttribute("aria-disabled", String(!x.ok));
      x.el.tabIndex = x.ok ? 0 : -1;
    });
    for (const [k, x] of mias) if (!quedan.has(k)) { x.el.remove(); mias.delete(k); }
    if (mesa && mesa.m && filas !== (!mesa.m.bajo && enFilas(orden.length, mesa.m.chico))) coloca(); else colocaMano();
  }

  /* Los gestos sobre la mano. Con el ratón: pasar por encima asoma, un clic
     juega, y arrastrar hacia la mesa también. Con el dedo: un toque juega,
     deslizar de lado recorre las cartas (la que asoma se queda en alto al
     soltar) y empujar una hacia arriba la tira. */
  function cual(ev) {
    const r = $("#onMano").getBoundingClientRect(), n = orden.length;
    if (!n) return -1;
    const px = ev.clientX - r.left - r.width / 2, py = ev.clientY - r.top, f = abanico(n);
    if (py < -cw * .5) return -1;
    if (asoma >= 0 && py < 14) return asoma;
    if (f.k) {
      const abajo = py >= (mesa.m.bajo ? 12 : 20) + SALTO_FILA() - 8, de = abajo ? f.k : 0, a = abajo ? n : f.k;
      for (let i = a - 1; i >= de; i--) if (px >= f.x(i) - cw / 2) return i === a - 1 && px > f.x(i) + cw / 2 ? -1 : i;
      return -1;
    }
    for (let i = n - 1; i >= 0; i--) if (px >= f.x(i) - cw / 2) return i === n - 1 && px > f.x(i) + cw / 2 ? -1 : i;
    return -1;
  }
  const porIndice = i => { for (const x of mias.values()) if (x.i === i) return x; return null; };

  function alBajar(ev) {
    if (gesto || (ev.pointerType === "mouse" && ev.button !== 0)) return;
    const tacto = ev.pointerType !== "mouse";
    /* Con una alzada, el toque sobre ella es para ella. */
    const b = ev.target.closest && ev.target.closest(".on-hueco.alto");
    const i = b ? indice(b) : cual(ev);
    if (i < 0) { asomar(-1); return; }
    gesto = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, i, modo: "", tacto };
    try { $("#onMano").setPointerCapture(ev.pointerId); } catch (e) { /* un puntero que ya se fue */ }
    asomar(i);
  }
  function alMover(ev) {
    if (!gesto) { if (ev.pointerType === "mouse") { asomar(cual(ev)); $("#onMano").style.cursor = asoma >= 0 && (porIndice(asoma) || {}).ok ? "pointer" : ""; } return; }
    if (ev.pointerId !== gesto.id) return;
    const dx = ev.clientX - gesto.x0, dy = ev.clientY - gesto.y0;
    if (gesto.modo !== "lleva") {
      const sube = -dy > (gesto.modo === "mira" ? 34 : 14) && -dy > Math.abs(dx) * .7;
      if (sube || (!gesto.tacto && Math.hypot(dx, dy) > 9)) empiezaLlevar(ev);
      else if (gesto.tacto && Math.abs(dx) > 9) gesto.modo = "mira";
      if (gesto.modo === "mira") {
        const i = cual(ev);
        /* La altura se mide desde la carta en la que está ahora. */
        if (i >= 0 && i !== gesto.i) { gesto.i = i; gesto.y0 = ev.clientY; gesto.x0 = ev.clientX; asomar(i); }
      }
    }
    if (gesto.modo === "lleva") lleva(ev);
  }
  function empiezaLlevar(ev) {
    const x = porIndice(gesto.i);
    if (!x) return;
    gesto.modo = "lleva"; gesto.x = x; gesto.px = ev.clientX;
    gesto.ox = ev.clientX; gesto.oy = ev.clientY; gesto.incl = 0;
    x.lleva = true;
    x.el.classList.add("lleva");
    if (x.ok) $("#onEscena").classList.add("arrastra");
  }
  function lleva(ev) {
    const g = gesto, x = g.x, v = ev.clientX - g.px;
    g.px = ev.clientX;
    g.incl += (Math.max(-16, Math.min(16, v * 1.6)) - g.incl) * .3;
    const X = x.pos.X + ev.clientX - g.ox, Y = x.pos.Y + ev.clientY - g.oy;
    g.pos = { X, Y, r: g.incl, s: 1.16 };
    x.el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) rotate(${g.incl.toFixed(1)}deg) scale(1.16)`;
    g.cae = Y < -cw * .55;
    $("#onEscena").classList.toggle("cae", g.cae && x.ok);
  }
  function finGesto() {
    const g = gesto;
    gesto = null;
    $("#onEscena").classList.remove("arrastra", "cae");
    if (g && g.x) { g.x.lleva = false; g.x.el.classList.remove("lleva"); }
    return g;
  }
  function alSoltar(ev) {
    if (!gesto || ev.pointerId !== gesto.id) return;
    const g = finGesto();
    if (g.modo === "lleva") {
      if (g.cae && g.x.ok) { g.x.pos = g.pos; asoma = -1; toca(g.x.i, true); if (host) colocaMano(); return; }
      if (g.cae) niega(g.x);
      asoma = -1;
      colocaMano();
      return;
    }
    if (g.modo === "mira") return;           // queda en alto: el próximo toque la juega
    if (g.tacto) dedoT = Date.now();
    toca(g.i);
    if (g.tacto && host && !(porIndice(g.i) || {}).ok) luego(() => { if (!gesto) asomar(-1); }, 900);
  }
  function alCancelar() { if (gesto) { finGesto(); asoma = -1; colocaMano(); } }
  function niega(x) {
    if (!x) return;
    x.el.classList.remove("niega"); void x.el.offsetWidth; x.el.classList.add("niega");
    if (turnoMio() || trasMio()) suena("onNo");
  }

  /* Jugar (o elegir para tapar) la carta `i` de la mano. */
  function toca(i, soltada) {
    const c = orden[i], w = esp();
    if (!c || !est) return;
    if (enviando || !juego()) return;
    if (w && w.k === "tapas" && w.faltan.includes(uid)) { tapaSel = tapaSel === i && !soltada ? -1 : i; suena("clic"); pinta(); return; }
    if (!sirve(c)) { niega(porIndice(i)); return; }
    if (sel && sel.i === i) { sel = null; pinta(); return; }
    sel = { i, c, col: "", obj: "", di: "", moneda: false };
    quizaManda();
  }

  /* ¿Alguna jugada posible me dejaría con una carta? Entonces toca
     poder decir UNO. Se ofrece como interruptor y no se dice solo:
     olvidarse es parte del juego. */
  function puedeDecirUno(cartas) {
    if (!(turnoMio() || trasMio())) return false;
    return cartas.some((c, i) => {
      if (!sirve(c)) return false;
      const resto = cartas.filter((_, k) => k !== i);
      if (valorUno(c) === "D") return resto.length - resto.filter(x => colorUno(x) === colorUno(c)).length === 1;
      if (sinTilde(c) === "ND") return UNO_COLORES.some(col => resto.length - resto.filter(x => colorUno(x) === col).length === 1);
      return resto.length === 1;
    });
  }

  /* El botón ¡ONO!: aparece cuando toca decidir si decirlo, y se queda
     latiendo si se me olvidó. */
  function pintaCanta() {
    let h = "";
    if (juego() && est.olvido === uid) h = `<button class="on-canta ya" id="unUno"${enviando ? " disabled" : ""}>${logo()}<small>¡Dilo ya!</small></button>`;
    else if (juego() && puedeDecirUno(orden)) h = `<button class="on-canta${digoUno ? " on" : ""}" id="unDigo" aria-pressed="${digoUno}" title="Dilo antes de jugar la penúltima, o te pueden pillar">${logo()}<small>${digoUno ? "✓ Lo dirás" : "¿Decirlo?"}</small></button>`;
    set("onCanta", h, h);
  }

  /* ---------- la carta que se está jugando ---------- */
  const resto = () => orden.filter((_, k) => k !== sel.i);
  const pideObj = c => (est.nm && valorUno(c) === "7" && resto().length > 0) || (sinTilde(c) === "NW" && resto().length > 0) || sinTilde(c) === "NT2";
  const puedeMoneda = c => {
    const mo = (est.monedas || {})[uid];
    return !!(est.nm && mo && mo.lado === "nomercy" && !mo.usada && roboUno(c) > 0);
  };
  function falta() {
    if (!sel) return "";
    const c = sel.c;
    if (esMentiraUno(c)) {
      if (!sel.di) return "anuncio";
      if (esComodinUno(sel.di) && !sel.col) return "color";
      return "";
    }
    if (esComodinUno(c) && est.modo !== "allwild" && c !== "NC" && !sel.col) return "color";
    if (pideObj(c) && !sel.obj) return "obj";
    return "";
  }
  function jugadaDeSel() {
    const c = sel.c, s = miSec();
    let j;
    if (esMentiraUno(c)) {
      j = { t: "miente", uid, di: sel.di, h: tapaUno(c, salUno(s.sem, s.sal, cuentaUno(est, uid).ocultas)) };
      if (esComodinUno(sel.di)) j.col = sel.col;
    } else {
      j = { t: "juega", uid, c };
      if (sel.col && esComodinUno(c) && est.modo !== "allwild") j.col = sel.col;
      if (sel.obj && pideObj(c)) j.obj = sel.obj;
      const r = resto();
      if (valorUno(c) === "D") j.n = r.filter(x => colorUno(x) === colorUno(c)).length;
      if (c === "ND") j.n = r.filter(x => colorUno(x) === sel.col).length;
      if (c === "NF") j.mano = r;
      if (sel.moneda && puedeMoneda(c)) j.moneda = true;
    }
    if (digoUno) j.uno = true;
    return j;
  }
  function quizaManda() {
    if (!sel || falta()) { pinta(); return; }
    if (!esMentiraUno(sel.c) && puedeMoneda(sel.c)) { pinta(); return; }   // se confirma a mano
    mandaSel();
  }
  function mandaSel() {
    const j = jugadaDeSel();
    /* De dónde sale volando: de donde está ahora, en la mano o en el dedo. */
    const x = porIndice(sel.i);
    clicMio = x ? { c: sel.c, q: dondeMia(x) } : null;
    sel = null; asoma = -1;
    vibra(12);
    manda(j).then(() => { digoUno = false; if (!muerto && est) pinta(); });
  }

  /* La rueda de color, para un comodín mío o para la ruleta. */
  function pintaRueda() {
    const w = esp();
    const pide = sel && falta() === "color" ? "data-col" : juego() && w && w.k === "ruleta" && w.uid === uid && !w.col ? "data-ruleta" : "";
    const off = enviando ? " disabled" : "";
    const h = !pide ? "" : `<div class="on-velo"${pide === "data-col" ? ` data-cierra` : ""}><div class="on-pregunta">${pide === "data-col" ? "¿Qué color pides?" : "¿Qué color buscas?"}</div>
      <div class="on-rueda">${UNO_COLORES.map(c => `<button class="on-gajo" ${pide}="${c}"${off}><span>${figura(c)}${esc(UNO_NOMBRE_COLOR[c])}</span></button>`).join("")}
      <button class="on-cubo" ${pide === "data-col" ? `id="unCancela"` : "disabled"}>${pide === "data-col" ? "Cancelar" : "🎡"}</button></div></div>`;
    set("onRueda", h, h);
  }

  /* ---------- la mesa en movimiento ----------
     Lo nuevo del historial, contado con cartas en una línea de tiempo `t`:
     cada suceso empieza cuando el anterior ya cayó. */
  function caer(k, x, fuerte) {
    porCaer.delete(k);
    const el = pila.get(k);
    pintaPila();
    if (el) el.classList.add("golpe");
    const c = x.e === "juega" ? x.c : "", col = x.e === "miente" ? "" : (x.col || colorUno(c));
    mesa.impacto(col, fuerte);
    suena("onCae", fuerte);
    if (!porCaer.size) asienta();
  }

  /* Lo que se anuncia en grande cuando cae una carta de acción. */
  function anuncia(x, t) {
    const v = valorUno(x.c), col = x.col || colorUno(x.c), n = roboUno(x.c) * (x.moneda ? 2 : 1);
    const di = (txt, cls = col, s) => { mesa.rotulo(esc(txt), cls, t); if (s) luego(() => suena(s, n), t); };
    if (v === "I" || v === "NI") { di("¡Invierte!", col, "onInvierte"); luego(() => mesa.latigo(), t); }
    else if (v === "NI4" || v === "NI8") { di("¡Invierte +" + n + "!", "malo", "onMas"); luego(() => mesa.latigo(), t); }
    else if (v === "S" || v === "NS") di("¡Salta!", col, "onSalta");
    else if (v === "NS2") di("¡Salta a dos!", col, "onSalta");
    else if (v === "T") di("¡Salta a todos!", col, "onSalta");
    else if (n) di("+" + n, "malo", "onMas");
    else if (v === "NC") di("¡Ruleta!", "", "onColor");
    else if (v === "NF") di("¡Ataque final!", "malo", "onMas");
    else if (v === "NM") di("¡Muerte súbita!", "malo", "onMas");
    else if (v === "NW") di("¡Cambio!", "", "onColor");
    else if (v === "NL") di("¿Quién miente?", "", "onColor");
    else if (v === "D" || v === "ND") di("¡Descarte!", col, "onColor");
    else if (v === "N" && x.col) di("¡" + mayus(UNO_NOMBRE_COLOR[x.col]) + "!", x.col, "onColor");
    else return false;
    return true;
  }

  const enCaida = x => (x.e === "juega" && x.c) || x.e === "miente";

  function animaSucesos(nuevos) {
    const m = mesa.m;
    let t = 0, origen = null, tMano = 0;
    const rapido = nuevos.length > 7 ? .55 : 1;
    const soy = u => u === uid && !ctx.mirando;
    const deSitio = (u, w = m.avatar * .5) => () => { const s = sitio(u); return s && mesa.deFrente(s.x, s.y, w, 0, soy(u) ? 90 : -40); };
    const grita = (u, txt, tipo, ms) => luego(() => mesa.grito(sitio(u, true), txt, tipo), ms);
    /* `de` pierde cartas y `a` las gana: el número cambia al despegar y al
       llegar, no antes. */
    const pasa = (u, n) => { pend[u] = (pend[u] || 0) + n; };
    const llega = u => { pend[u] = (pend[u] || 0) - 1; if (!pend[u]) delete pend[u]; pintaConteo(u, true); };
    const sale = (u, n = 1) => { pend[u] = (pend[u] || 0) + n; if (!pend[u]) delete pend[u]; pintaConteo(u, true); };

    for (const x of nuevos) {
      const u = x.uid;
      switch (x.e) {
        case "juega": case "miente": {
          if (!enCaida(x)) break;
          const k = String(x.i), c = x.e === "juega" ? x.c : "";
          const mio = soy(u), accion = c && (esComodinUno(c) || !/^\d+$/.test(valorUno(c)));
          const fuerte = roboUno(c) >= 4 || /^N[FM]$/.test(sinTilde(c)) ? 2.4 : accion ? 1.5 : .8;
          let de;
          if (mio && clicMio && (x.e === "miente" || clicMio.c === x.c)) { const q = clicMio.q; de = desdeMia(q); clicMio = null; }
          else if (mio) de = desdeMia({ x: m.W / 2, y: m.H - mh / 2, w: cw, r: 0 });
          else de = deSitio(u);
          const [dx, dy] = corrDe(x.i), dur = mio ? 430 : 560;
          if (!mio) pasa(u, -1);
          mesa.vuela({
            c, de, a: mesa.descarte(giroDe(x.i), dx, dy), dur, retraso: t, alto: mio ? 90 : 150,
            gira: mio ? (c ? "" : "cierra") : c ? "abre" : "", vueltas: mio ? 0 : (x.i % 2 ? .5 : -.5),
            al: () => { suena("onVuela"); if (!mio) sale(u); }, fin: () => caer(k, x, fuerte)
          });
          t += dur - 30;
          if (accion && anuncia(x, t)) t += 260 * rapido;
          break;
        }
        case "roba": {
          const n = Math.max(1, x.n || 1);
          if (soy(u)) {
            if (!origen) { origen = mesa.mazo; tMano = t; }
            if (n >= 2) { grita(u, "+" + n, "suma", t + 260); luego(() => vibra([25, 40, 25]), t); }
            break;
          }
          const q = Math.min(n, 8), cada = n > 4 ? 90 : 130;
          pasa(u, n);
          for (let i = 0; i < q; i++) mesa.vuela({
            de: mesa.mazo, a: deSitio(u), dur: 460, retraso: t + i * cada, alto: 110, vueltas: .5, estilo: "desliza",
            al: () => suena("onRoba", i), fin: () => { llega(u); if (i === q - 1 && n > q) { pend[u] = (pend[u] || 0) - (n - q); if (!pend[u]) delete pend[u]; pintaConteo(u, true); } }
          });
          t += q * cada + (n > 1 ? 200 : 60);
          if (n >= 2) grita(u, "+" + n, "suma", t);
          break;
        }
        case "cambio": {
          mesa.rotulo("¡Cambio de manos!", "", t, 1100);
          luego(() => suena("reparte"), t);
          for (const pr of x.pares || []) {
            if (soy(pr.a)) { origen = deSitio(pr.de); tMano = t + 200; }
            else for (let i = 0; i < 4; i++) mesa.vuela({ de: deSitio(pr.de), a: deSitio(pr.a), dur: 620, retraso: t + 200 + i * 80, alto: 130, estilo: "desliza" });
          }
          t += 500;
          break;
        }
        case "descarta": {
          const q = Math.min(x.n || 0, 7);
          for (let i = 0; i < q; i++) mesa.vuela({ de: deSitio(u, soy(u) ? cw : undefined), a: mesa.descarte(giroDe(x.i + i * 3), ...corrDe(x.i + i * 3)), dur: 420, retraso: t + i * 85, gira: "", alto: 110, vueltas: .5, al: () => suena("onRoba", i) });
          t += q * 85 + 200;
          break;
        }
        case "empieza": {
          const otros = est.jugadores.filter(j => activo(j.uid) && !soy(j.uid)).map(j => j.uid);
          const R = 7, paso = Math.max(26, 70 - otros.length * 6);
          for (const o of otros) pasa(o, R);
          for (let r = 0; r < R; r++) for (const o of otros) {
            mesa.vuela({ de: mesa.mazo, a: deSitio(o), dur: 380, retraso: t, alto: 80, vueltas: .5, estilo: "desliza", al: () => suena("onRoba", r), fin: () => llega(o) });
            t += paso;
          }
          if (activo(uid) && !ctx.mirando) { origen = mesa.mazo; tMano = 0; t = Math.max(t, 7 * 110); }
          const c = est.tope && est.tope.c, k = "base" + c;
          if (c && porCaer.has(k)) {
            mesa.vuela({ c, de: mesa.mazo, a: mesa.descarte(), dur: 620, retraso: t + 120, gira: "abre", alto: 130, al: () => suena("onVuela"), fin: () => caer(k, { e: "juega", c, col: est.tope && est.tope.col }, 1.6) });
          }
          t += 500;
          break;
        }
        case "uno": {
          mesa.rotulo(logo(), "", t, 1250);
          grita(u, "¡" + NOMBRE_ONO + "!", "oro", t + 60);
          luego(() => { suena("onOno"); const s = sitio(u, true); if (s) mesa.chispea(s.x, s.y, [TONO.R, TONO.A, TONO.V, TONO.Z], 34, { papel: true, arriba: true, fuerza: 1.1 }); }, t);
          t += 300;
          break;
        }
        case "gana": {
          mesa.rotulo(soy(u) ? "¡Ganaste!" : "¡Ganó " + esc(nombre(u)) + "!", "A", t, 1700);
          for (let i = 0; i < 4; i++) luego(() => { const s = i % 2 ? sitio(u, true) : { x: m.W * (i ? .75 : .25), y: m.H * .4 }; mesa.chispea(s.x, s.y, [TONO.R, TONO.A, TONO.V, TONO.Z, "#fff"], 60, { papel: true, arriba: true, fuerza: 1.7 }); }, t + i * 180);
          if (soy(u)) vibra([40, 60, 40, 60, 90]);
          break;
        }
        case "pilla": grita(x.a, "¡Pillado!", "malo", t); luego(() => { suena("golpe"); mesa.sacude(1.6); }, t); t += 250; break;
        case "duda": grita(u, "¡Mientes!", "malo", t); luego(() => suena("golpe"), t); t += 350; break;
        case "cree": grita(u, "Te creo", "", t); break;
        case "mentira": mesa.rotulo("¡Mentira!", "malo", t); luego(() => { suena("revienta"); mesa.sacude(2); }, t); t += 400; break;
        case "verdad": mesa.rotulo("¡Era verdad!", "V", t); luego(() => suena("gana"), t); t += 400; break;
        case "reta": grita(u, "¡Reto!", "malo", t); luego(() => suena("golpe"), t); t += 300; break;
        case "resp": mesa.rotulo(x.legal ? "Era legal" : "¡Era ilegal!", x.legal ? "V" : "malo", t); t += 400; break;
        case "elimina": mesa.rotulo("💀 Fuera", "malo", t); luego(() => { suena("revienta"); mesa.sacude(2.4); }, t); t += 300; break;
        case "ruleta": grita(u, "🎡 " + (UNO_NOMBRE_COLOR[x.col] || ""), "", t); break;
        case "saca": if (x.ok) { grita(u, "🎯 ¡" + (UNO_NOMBRE_COLOR[x.col] || "") + "!", "bien", t + 300); } break;
        case "usamoneda": grita(u, x.lado === "mercy" ? "🕊 Piedad" : "💀 ×2", "", t); luego(() => suena("entra"), t); break;
        case "pasa": grita(u, "Paso", "suave", t); luego(() => suena("madera"), t); break;
        case "tapa": luego(() => suena("carta"), t); break;
        default: break;
      }
    }
    /* Las cartas que me llegan salen del mazo (o de quien me pasó su mano),
       se dan vuelta en el aire y entran en su hueco, una detrás de otra. */
    const cada = porLlegar.length > 8 ? 60 : 110;
    const esperan = origen ? porLlegar.filter(k => mias.has(k)).length : 0;
    if (esperan) { pasa(uid, esperan); pintaConteo(uid); }
    porLlegar.forEach((k, i) => {
      const muestra = () => { const y = mias.get(k); if (y) y.el.classList.remove("llega"); };
      const x = mias.get(k);
      if (!origen || !x) { muestra(); return; }
      mesa.vuela({
        c: x.c, de: origen, a: () => desdeMia(dondeMia(mias.get(k))), dur: 560, retraso: tMano + i * cada, gira: "abre", alto: 150, estilo: "desliza",
        al: () => suena("onRoba", i), fin: () => { muestra(); llega(uid); if (est) pintaPie(); }
      });
    });
    porLlegar = [];
    const w = esp();
    if (w && (w.k === "turno" || w.k === "pena") && w.uid === uid && juego())
      luego(() => { const q = mesa.proyecta(0, -mesa.m.ry * .5); mesa.grito(q, "¡Tu turno!", "turno"); }, t + 120);
  }

  /* ---------- el pie: lo que me toca decidir ---------- */
  function pintaPie() {
    let h = "";
    const w = esp();
    const off = enviando ? " disabled" : "";
    const otros = () => est.jugadores.filter(j => j.uid !== uid && activo(j.uid));
    const dice = t => t ? `<div class="on-dice">${esc(t)}</div>` : "";
    const caja = (t, botones) => `<div class="on-panel caja"><div class="on-caja-t">${t}</div>${botones ? `<div class="on-fila">${botones}</div>` : ""}</div>`;
    const suelto = (t, botones) => `<div class="on-panel">${dice(t)}${botones ? `<div class="on-fila">${botones}</div>` : ""}</div>`;
    const colN = c => esc(UNO_NOMBRE_COLOR[c] || "");

    if (est.fase === "espera") h = suelto("La partida empieza cuando se sienten todos.");
    else if (est.fase === "fin" || !w) h = "";
    else if (!juego()) h = suelto(jugador(uid) && !ctx.mirando ? "Ya no juegas esta partida." : "Estás mirando.") + aviso();
    else if (est.olvido === uid) h = "";          // lo grita el botón ¡ONO!
    else if (sel) {
      const c = sel.c, fa = falta();
      const cancela = `<button class="on-boton suave" id="unCancela">Cancelar</button>`;
      if (fa === "anuncio") {
        const opciones = anunciablesUno().filter(d => jugableUno(d, e()));
        const puede = opciones.includes(sinTilde(c));
        h = `<div class="on-panel caja"><div class="on-caja-t">¿Qué dices que es? La verdadera es <b>${esc(nombreCarta(sinTilde(c)))}</b>${puede ? "" : ", y aquí no se puede anunciar"}.</div>
          <div class="on-anuncios">${opciones.map(d => `<button class="${d === sinTilde(c) ? "verdad" : ""}" data-di="${d}"${off}>${carta(d)}</button>`).join("")}</div>${cancela}</div>`;
      } else if (fa === "obj") {
        h = caja(sinTilde(c) === "NT2" ? "¿Quién roba dos?" : "¿Con quién cambias la mano?", otros().map(j =>
          `<button class="on-boton" data-obj="${esc(j.uid)}"${off}><span translate="no">${esc(j.nombre || "?")}</span> <small>(${est.cartas[j.uid] || 0})</small></button>`).join("") + cancela);
      } else if (!fa && puedeMoneda(c)) {
        h = caja(`Juegas <b>${esc(nombreCarta(c))}</b>`, `<button class="on-boton${sel.moneda ? " sel" : ""}" id="unMoneda"${off}>💀 ${sel.moneda ? "✓ " : ""}Doblar con la moneda</button>
          <button class="on-boton oro" id="unJugar"${off}>Jugar${sel.moneda ? " ×2" : ""}</button>` + cancela);
      }
    }
    else if (w.k === "monedas") {
      h = w.faltan.includes(uid)
        ? caja("Antes de empezar cada uno elige una moneda, que se usa una sola vez.", `
            <button class="on-boton moneda" data-moneda="mercy"${off}>🕊 Piedad<small>en tu turno tiras la mano (y lo acumulado) y robas 7 nuevas</small></button>
            <button class="on-boton moneda" data-moneda="nomercy"${off}>💀 Sin piedad<small>doblas una carta de robar al jugarla</small></button>`)
        : suelto(`Esperando a que ${w.faltan.map(nombre).join(", ")} ${w.faltan.length === 1 ? "elija" : "elijan"} moneda.`) + aviso();
    }
    else if ((w.k === "turno" || w.k === "pena") && w.uid === uid) {
      const mo = (est.monedas || {})[uid];
      const merced = mo && mo.lado === "mercy" && !mo.usada ? `<button class="on-boton" id="unMerced"${off}>🕊 Mano nueva</button>` : "";
      const n = orden.length;
      const casi = est.nm && n >= UNO_TOPE - 5 ? ` Llevas ${n}: con ${UNO_TOPE} quedas fuera.` : "";
      if (w.k === "pena") h = suelto(`Pasa el castigo con un +${est.pena.min} o más, o cárgalo.` + casi, `<button class="on-boton malo" id="unCarga"${off}>Cargar ${est.pena.n}</button>${merced}`);
      else if (est.modo === "allwild") h = suelto("Todo es comodín: juega la que quieras.");
      else {
        const alguna = orden.some(sirve);
        h = suelto((alguna ? "" : est.nm ? "No tienes jugada: robas hasta que salga una." : "No tienes jugada: roba una.") + casi,
          `<button class="on-boton${alguna ? "" : " oro"}" id="unRoba"${off}>${est.nm ? "Robar hasta poder" : "Robar una"}</button>${merced}`);
      }
    }
    else if ((w.k === "tras" || w.k === "hasta") && w.uid === uid) {
      /* Lo que salió se dice cuando ya se dio vuelta en el aire. */
      const u = ultimaRobada(), vale = u && sirve(u), viene = [...mias.values()].some(x => x.el.classList.contains("llega"));
      h = viene ? "" : suelto(vale ? `Salió ${nombreCarta(u)}: ${w.k === "hasta" ? "tienes que jugarla" : "puedes jugarla"}.` : `Salió ${nombreCarta(u) || "una carta"}: no sirve.`,
        w.k === "tras" || !vale ? `<button class="on-boton" id="unPasa"${off}>Pasar</button>` : "");
    }
    else if (w.k === "reto" && w.uid === uid) h = caja(`${esc(Nombre(w.de))} te echó un <b>+4</b>. Es trampa si tenía alguna carta <b>${colN(w.prev) || "del color"}</b>. Si lo retas y era trampa, roba 4 <span translate="no">${esc(nombre(w.de))}</span>; si no, robas 6 tú.`,
      `<button class="on-boton" id="unCarga"${off}>Robar 4</button><button class="on-boton malo" id="unReta"${off}>¡Reto!</button>`);
    else if (w.k === "ruleta" && w.uid === uid) h = !w.col ? "" : suelto(`Buscas ${UNO_NOMBRE_COLOR[w.col]}. ${w.n ? "Llevas " + nc(w.n) + "." : "Saca la primera."}`,
      `<button class="on-boton oro" id="unSaca"${off}>🎡 Sacar carta</button>`);
    else if (w.k === "duda") {
      const puedoDudar = w.de !== uid, creo = w.sig === uid;
      const di = esc(nombreCarta(w.di)) + (esComodinUno(w.di) && w.col ? ", pide " + colN(w.col) : "");
      h = caja(`${esc(verbo(w.de, "Dices", "dice"))} que es <b>${di}</b>. ${creo ? "Si dudas y era verdad, robas una; si mentía, se la lleva de vuelta y roba otra." : puedoDudar ? `Cualquiera puede dudar; ${esc(nombre(w.sig))} decide si le cree.` : "Esperando a ver si te creen…"}`,
        (creo ? `<button class="on-boton" id="unCree"${off}>Te creo</button>` : "") + (puedoDudar ? `<button class="on-boton malo" id="unDuda"${off}>¡Mientes!</button>` : ""));
    }
    else if (w.k === "tapas") h = w.faltan.includes(uid)
      ? caja(`${esc(Nombre(w.de))} pide <b>${colN(w.col)}</b>. Pon una carta boca abajo: de ese color si tienes; si no, farolea.`,
        `<button class="on-boton oro" id="unTapa"${tapaSel < 0 || enviando ? " disabled" : ""}>${tapaSel < 0 ? "Elige una carta" : "Poner boca abajo"}</button>`)
      : suelto(`Esperando las cartas boca abajo de ${w.faltan.map(nombre).join(", ")}.`) + aviso();
    else if (w.k === "destapa") h = w.de === uid
      ? caja(`Destapa las que creas que no son <b>${colN(w.col)}</b>. Cada mentira vuelve a su dueño con una de castigo; la primera verdad cierra el reto.`,
        Object.keys(w.tapas).filter(u => activo(u) && !w.abiertas[u]).map(u => `<button class="on-boton" data-destapa="${esc(u)}"${off}>Destapar a <span translate="no">${esc(nombre(u))}</span></button>`).join("") + `<button class="on-boton suave" id="unBasta"${off}>Basta</button>`)
      : suelto(`${Nombre(w.de)} decide qué cartas destapar.`) + aviso();
    else {
      const t = w.k === "sobres" ? "Pasando las manos en sobres cerrados…"
        : w.k === "resp" ? `${Nombre(w.uid)} responde al reto…`
        : w.k === "revela" ? `${Nombre(w.uid)} destapa su carta…`
        : w.k === "ruleta" && !w.col ? `${Nombre(w.uid)} elige el color de la ruleta…`
        : w.k === "ruleta" ? `${Nombre(w.uid)} saca hasta que salga ${UNO_NOMBRE_COLOR[w.col] || ""}: ${w.n ? "lleva " + nc(w.n) : "empieza"}.`
        : "";
      h = (t ? suelto(t) : "") + aviso();
    }
    set("onPie", h, h);
  }

  function aviso() {
    const w = esp();
    if (!w) return "";
    const t = Date.now() - esperaDesde;
    let quien = [];
    const auto = w.k === "llaves" ? w.faltan : w.k === "sobres" ? w.faltan.map(f => f.de)
      : (w.k === "resp" || w.k === "revela") ? [w.uid] : [];
    if (auto.length && t > AVISO_AUTO) quien = auto;
    else if (!auto.length && t > AVISO_TURNO) quien = est.debe || [];
    quien = [...new Set(quien)].filter(u => u !== uid);
    if (!quien.length) return "";
    return `<div class="on-panel"><div class="on-dice">Se está esperando a ${esc(quien.map(nombre).join(", "))}. Si no vuelve, se le puede echar con ⏏ arriba.</div></div>`;
  }

  /* ---------- el historial ---------- */
  function textoSuceso(x) {
    const col = c => UNO_NOMBRE_COLOR[c] || "";
    switch (x.e) {
      case "empieza": return `Empieza ${nombre(x.uid)}`;
      case "moneda": return `${verbo(x.uid, "Eliges", "elige")} la moneda ${x.lado === "mercy" ? "de piedad" : "sin piedad"}`;
      case "usamoneda": return x.lado === "mercy" ? `${verbo(x.uid, "Usas", "usa")} la moneda de piedad` : `${verbo(x.uid, "Doblas", "dobla")} con la moneda sin piedad`;
      case "juega": return `${Nombre(x.uid)}: ${nombreCarta(x.c)}${esComodinUno(x.c) && x.col ? " → " + col(x.col) : ""}${x.obj ? " a " + ati(x.obj) : ""}${x.moneda ? " ×2" : ""}`;
      case "miente": return `${verbo(x.uid, "Juegas", "juega")} boca abajo: «${nombreCarta(x.di)}»${esComodinUno(x.di) && x.col ? " → " + col(x.col) : ""}`;
      case "roba": {
        const n = x.n;
        if (x.por === "rul1") return "";
        const s = { turno: "", hasta: " hasta poder jugar", carta: "", diana: " (diana)", final: " (ataque final)",
          muerte: " (muerte súbita)", reto: " por el reto", ruleta: " en la ruleta", uno: " por no decir ONO",
          merced: " (mano nueva)", duda: " por dudar", mentira: " por mentir" }[x.por] || "";
        if (x.por === "pena") return `${verbo(x.uid, "Cargas", "carga")} ${nc(n)}`;
        return `${verbo(x.uid, "Robas", "roba")} ${nc(n)}${s}`;
      }
      case "gana": return `${verbo(x.uid, "Ganas", "gana")} la partida`;
      case "elimina": return `${verbo(x.uid, "Llegas", "llega")} a ${x.n} cartas: fuera`;
      case "cambio": {
        if (x.por === "0") return "El 0: todas las manos pasan al siguiente";
        const a = (x.pares || [])[0];
        return a ? `${Nombre(a.de)} y ${nombre(a.a)} cambian de mano` : "Cambio de manos";
      }
      case "saca": return x.ok ? `${verbo(x.uid, "Sacas", "saca")} ${nc(x.n)} y ¡sale ${col(x.col)}!` : `${verbo(x.uid, "Sacas", "saca")} otra: no es ${col(x.col)}`;
      case "descarta": return `${verbo(x.uid, "Descartas", "descarta")} ${x.n} ${x.n === 1 ? "carta" : "cartas"} ${col(x.col)}`;
      case "final": return `Ataque final de ${ati(x.uid)} contra ${ati(x.a)}: ${x.n >= 7 ? "¡siete o más acciones!" : x.n + (x.n === 1 ? " acción" : " acciones")}`;
      case "tapas": return `Se cierra el reto de ${ati(x.uid)}`;
      case "abandona": return `${verbo(x.uid, "Te vas", "se va")} de la mesa`;
      case "falsa": return `Algo de ${ati(x.uid)} no cuadra`;
      case "uno": return `${Nombre(x.uid)}: ¡ONO!`;
      case "pilla": return x.a === uid ? `${Nombre(x.uid)} te pilla sin decir ONO` : `${verbo(x.uid, "Pillas", "pilla")} a ${nombre(x.a)} sin decir ONO`;
      case "pasa": return `${verbo(x.uid, "Pasas", "pasa")}`;
      case "reta": return `${verbo(x.uid, "Retas", "reta")} el +4 de ${ati(x.a)}`;
      case "resp": return `${x.uid === uid ? "Tu +4" : "El +4 de " + nombre(x.uid)} era ${x.legal ? "legal" : "ilegal"}`;
      case "ruleta": return `${verbo(x.uid, "Pides", "pide")} ${col(x.col)} a la ruleta${x.n ? ": " + nc(x.n) : ""}`;
      case "cree": return x.a === uid ? `${Nombre(x.uid)} te cree` : `${verbo(x.uid, "Crees", "cree")} a ${nombre(x.a)}`;
      case "duda": return `${verbo(x.uid, "Dudas", "duda")} de ${ati(x.a)}`;
      case "verdad": return `${verbo(x.uid, "Destapas", "destapa")} ${nombreCarta(x.c)}: ${x.tapa ? "es del color" : "decía la verdad"}`;
      case "mentira": return `${verbo(x.uid, "Destapas", "destapa")} ${nombreCarta(x.c)}: ${x.tapa ? "no era del color" : "¡mentía!"}`;
      case "tapa": return `${verbo(x.uid, "Pones", "pone")} una carta boca abajo`;
      case "destapa": return `${verbo(x.uid, "Destapas", "destapa")} ${x.a === uid ? "la tuya" : "la de " + nombre(x.a)}`;
      default: return "";
    }
  }

  function pintaHist() {
    const ult = (est.hist || []).slice(-9).reverse().map(x => ({ x, t: textoSuceso(x) })).filter(y => y.t);
    set("onHist", ult.map(y => y.x.i).join(","), ult.length ? `<b>Lo último</b>` + ult.map(y => `<div>${esc(y.t)}</div>`).join("") : "");
  }

  /* ---------- interacción ---------- */
  function alClic(ev) {
    if (!est) return;
    /* Al soltar el dedo sobre un comodín se abre la rueda, y el clic que el
       navegador fabrica después caía en su velo: se cerraba sola. */
    if (Date.now() - dedoT < 350) return;
    /* Las cartas de la mano van por sus gestos; un clic sin puntero
       (`detail` 0) es el teclado o un lector de pantalla. */
    const carta0 = ev.target.closest(".on-hueco");
    if (carta0) { if (ev.detail === 0) toca(indice(carta0)); return; }
    if (sel && ev.target.hasAttribute && ev.target.hasAttribute("data-cierra")) { sel = null; pinta(); return; }
    const b = ev.target.closest("button,[data-obj]");
    if (!b || b.disabled || enviando || !juego()) return;
    const w = esp();

    if (b.hasAttribute("data-pilla")) { manda({ t: "pilla", uid, a: b.getAttribute("data-pilla") }); return; }
    if (b.id === "unUno") { manda({ t: "uno", uid }); return; }
    if (b.id === "unDigo") { digoUno = !digoUno; suena(digoUno ? "ficha" : "clic"); pinta(); return; }
    if (b.hasAttribute("data-moneda")) { manda({ t: "moneda", uid, lado: b.getAttribute("data-moneda") }); return; }
    if (b.id === "unCancela") { sel = null; pinta(); return; }
    if (sel) {
      if (b.hasAttribute("data-di")) { sel.di = b.getAttribute("data-di"); quizaManda(); return; }
      if (b.hasAttribute("data-col")) { sel.col = b.getAttribute("data-col"); quizaManda(); return; }
      if (b.hasAttribute("data-obj")) { sel.obj = b.getAttribute("data-obj"); quizaManda(); return; }
      if (b.id === "unMoneda") { sel.moneda = !sel.moneda; suena("clic"); pinta(); return; }
      if (b.id === "unJugar" && !falta()) { mandaSel(); return; }
    }
    const s = miSec();
    if ((b.id === "unSaca" || b.hasAttribute("data-roba")) && s && w && w.k === "ruleta" && w.uid === uid && w.col) {
      manda({ ...sacaRuletaUno(est, s, uid), k: w.n });
      return;
    }
    if (b.hasAttribute("data-roba") || b.id === "unRoba") {
      if (!turnoMio() || est.pena || est.modo === "allwild") return;
      if (!est.nm) { manda({ t: "roba", uid }); return; }
      if (!s) return;
      manda({ t: "roba", uid, n: robaHastaUno(est, s, uid, mano(), c => jugableUno(c, { modo: est.modo, tope: est.tope })) });
      return;
    }
    if (b.id === "unPasa") { manda({ t: "pasa", uid }); return; }
    if (b.id === "unCarga") { manda({ t: "carga", uid }); return; }
    if (b.id === "unReta") { manda({ t: "reta", uid }); return; }
    if (b.id === "unMerced") { manda({ t: "merced", uid }); return; }
    if (b.hasAttribute("data-ruleta")) { manda({ t: "ruleta", uid, col: b.getAttribute("data-ruleta") }); return; }
    if (b.id === "unDuda") { manda({ t: "duda", uid }); return; }
    if (b.id === "unCree") { manda({ t: "cree", uid }); return; }
    if (b.id === "unTapa" && tapaSel >= 0 && s) {
      const c = orden[tapaSel];
      tapaSel = -1;
      manda({ t: "tapa", uid, h: tapaUno(c, salUno(s.sem, s.sal, cuentaUno(est, uid).ocultas)) });
      return;
    }
    if (b.hasAttribute("data-destapa")) { manda({ t: "destapa", uid, a: b.getAttribute("data-destapa") }); return; }
    if (b.id === "unBasta") { manda({ t: "basta", uid }); return; }
  }

  function conTope(promesa) {
    let t;
    return Promise.race([promesa, new Promise((_, no) => { t = setTimeout(() => no(new Error("la jugada no vuelve")), ENVIO_MAX); })])
      .finally(() => clearTimeout(t));
  }

  async function manda(j) {
    if (enviando) return;
    enviando = true; enviandoT = Date.now(); pinta();
    try { await conTope(jugar(j)); } catch (err) { console.warn("[uno]", err); }
    finally { enviando = false; if (est) pinta(); }
  }

  /* ---------- lo que manda la pantalla sola ---------- */
  function automata(clave, j) {
    const t = hechos.get(clave);
    if (t && Date.now() - t < REENVIO_MS) return;
    hechos.set(clave, Date.now());
    const reintenta = () => { if (!muerto && hechos.get(clave)) { hechos.delete(clave); luego(automatismos, 1500); } };
    conTope(jugar(j)).then(ok => { if (!ok) reintenta(); }).catch(err => { console.warn("[uno]", err); reintenta(); });
  }

  function automatismos() {
    const w = esp();
    if (!w || ctx.mirando || !activo(uid) || est.fase !== "jugando") return;
    const s = miSec();
    if (!s) return;
    if (w.k === "llaves") {
      if (w.faltan.includes(uid)) automata("k", { t: "k", uid, c: arrUno(s.sem, s.sal) });
      return;
    }
    if (w.k === "sobres") {
      const m = mia();
      if (!m) return;
      for (const f of w.faltan) {
        if (f.de !== uid) continue;
        const clave = dhCompartida(s.sem, s.sal, (jugador(f.a) || {}).pk);
        if (!clave) continue;
        automata("s" + w.id + ">" + f.a, { t: "sobre", uid, a: f.a, enc: cierraSobreUno(clave, w.id, m.mano) });
      }
      return;
    }
    if (w.k === "resp" && w.uid === uid) {
      const m = mia();
      if (!m) return;
      automata("r" + (est.ops || []).length, { t: "resp", uid, ok: !m.mano.some(c => colorUno(c) === w.prev) });
      return;
    }
    if (w.k === "revela" && w.uid === uid) {
      const m = mia();
      const c = m && m.tapadas[w.n];
      if (!c) return;
      automata("v" + w.n, { t: "revela", uid, c, s: salUno(s.sem, s.sal, w.n) });
    }
  }

  /* Red: si algo que venía por el aire se perdió, que la mesa diga igual lo
     que hay. */
  function sinVuelos() {
    if (mesa.vuelos) return;
    let falta = porCaer.size > 0;
    porCaer.clear();
    for (const u of Object.keys(pend)) { delete pend[u]; falta = true; }
    for (const x of mias.values()) x.el.classList.remove("llega");
    if (falta) { pintaMesa(); for (const u of sillas.keys()) pintaConteo(u); }
  }

  function late() {
    if (muerto || !est) return;
    if (enviando && Date.now() - enviandoT > ENVIO_MAX + 3000) enviando = false;
    sinVuelos();
    if (est.fase === "jugando") { automatismos(); pinta(); }
    else if (est.fase === "fin" && !(p.fin && p.fin.at) && Date.now() - cierreT > 3000) cierre();
  }

  function listoSiFin() {
    if (listoDado || !est || est.fase !== "fin" || document.hidden || mesa.vuelos > 0) return;
    listoDado = true;
    if (ctx.listo) ctx.listo();
  }

  function alVolver() {
    if (document.hidden || muerto || !est) return;
    automatismos();
    sinVuelos();
    pinta();
    listoSiFin();
  }

  /* Al acabar: publicar la semilla (para que la auditoría pueda rehacer
     todas las manos) y cerrar la sala, como en Flip 7. Se sigue
     intentando hasta que `fin` está escrito. */
  function cierre() {
    cierreT = Date.now();
    if (!finVisto) finVisto = Date.now();
    if (ctx.mirando || !jugador(uid)) return;
    if (!cerrando && !(est.semillas || {})[uid] && secListo) {
      cerrando = true;
      const s = sec;
      if (s && s.sem != null) jugar({ t: "s", uid, sem: s.sem, sal: s.sal || "" }).catch(() => {});
    }
    const faltan = est.jugadores.filter(j => !(est.fuera || {})[j.uid] && !(est.semillas || {})[j.uid]);
    if (!(p.fin && p.fin.at) && (!faltan.length || Date.now() - finVisto > ESPERA_SEMILLAS))
      Promise.resolve().then(() => terminar(est.ganador, est.motivo)).catch(() => {});
    clearTimeout(relojFin);
    relojFin = setTimeout(() => { if (!muerto && est && !(p.fin && p.fin.at)) cierre(); }, 1000);
  }

  async function audita() {
    if (auditando || !p || !est) return;
    const firma = Object.keys(p.jugadas || {}).length + "|" + !!p.fin;
    if (firma === firmaAudit || (!p.fin && !Object.keys(est.semillas || {}).length)) return;
    auditando = true;
    try {
      const malas = await auditaUno(p, est);
      firmaAudit = firma;
      if (JSON.stringify(malas) !== JSON.stringify(tramposos)) { tramposos = malas; firmas.unTrampa = null; pinta(); }
    } catch (err) { /* una auditoría que falla no puede tumbar la mesa */ }
    finally { auditando = false; }
  }

  /* Sin animaciones (movimiento reducido) lo que suena sale del historial:
     solo lo más importante de cada tanda. Con ellas, cada cosa suena cuando
     se ve. */
  const SONIDO = [
    ["elimina", () => "revienta"], ["final", () => "estalla"],
    ["mentira", () => "revienta"], ["verdad", () => "gana"], ["pilla", () => "golpe"],
    ["duda", () => "golpe"], ["reta", () => "golpe"], ["uno", () => "onOno"], ["ruleta", () => "onColor"],
    ["descarta", () => "reparte"], ["cambio", () => "reparte"],
    ["usamoneda", () => "entra"], ["juega", () => "onCae"], ["miente", () => "onCae"],
    ["tapa", () => "carta"], ["roba", () => "onRoba"], ["pasa", () => "madera"], ["moneda", () => "ficha"]
  ];

  function actualizar(partida, estado) {
    const faseAntes = est && est.fase, sentadoAntes = est && sentado();
    p = partida; est = estado;
    pideSecreto();
    if (faseAntes !== est.fase || sentadoAntes !== sentado()) coloca();
    const w = esp();
    const fe = !w ? "" : [w.k, w.uid || "", (est.ops || []).length, (est.debe || []).join(",")].join(":");
    if (fe !== esperaFirma) { esperaFirma = fe; esperaDesde = Date.now(); }

    const hist = est.hist || [];
    const nuevos = primera ? [] : nuevosDe(histPrev, hist).slice(-16);
    histPrev = hist.slice();
    const animar = !!(nuevos.length && !quieto() && host && mesa.m);
    if (!document.hidden && nuevos.length) {
      if (!animar) for (const [k, f] of SONIDO) { const x = nuevos.find(y => y.e === k); if (x) { suena(f(x), 1); break; } }
      /* Me toca ahora (y no me tocaba): un aviso corto. */
      if ((est.debe || []).includes(uid) && nuevos.some(y => y.e !== "moneda")) luego(() => suena("turno"), animar ? 650 : 250);
    }

    /* Las cartas nuevas del descarte se esconden hasta que lleguen volando. */
    if (animar) for (const x of nuevos) if (enCaida(x)) porCaer.add(String(x.i));
    if (animar && est.tope && nuevos.some(x => x.e === "empieza") && !nuevos.some(enCaida)) porCaer.add("base" + est.tope.c);
    animarMano = animar;
    pinta();
    animarMano = false;
    if (animar) animaSucesos(nuevos);
    primera = false;
    automatismos();
    audita();
    if (est.fase === "fin") { listoSiFin(); if (!(p.fin && p.fin.at)) cierre(); }
  }

  return { montar, actualizar, destruir, ocupado: () => !!mesa && mesa.vuelos > 0 };
}
