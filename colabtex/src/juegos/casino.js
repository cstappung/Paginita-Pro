/* El Casino — la pestaña #casino: el salón, el saldo, el sonido y lo que
   comparten sus juegos (#casino/avion, /pinguino, /ruleta, /blackjack,
   /poker y /plinko). El azar y los
   pagos son de casino-motor.js; el saldo, de monedas.js, que cobra cada
   apuesta y suma cada premio igual que cualquier otro gasto.

   Todo se ve en 3D con un solo mundo de three.js (`tres`), que se baja
   recién al entrar aquí y pasa de un juego a otro. Si no hay WebGL, el
   equipo no da o se elige «Simple», cada juego usa su dibujo de siempre
   (lienzo 2D o DOM): los dos caminos comparten la ronda y los botones.

   El saldo que se ve aquí va un paso por delante de la economía: las
   lecturas del casino llegan juntadas (al segundo lo propio, fb-juegos.js), así que
   lo apostado y lo cobrado en esta pestaña se descuenta y se suma a mano
   hasta que la lectura lo trae. Si no, dos apuestas seguidas verían el
   mismo saldo, la segunda podría no alcanzar y una apuesta sin fondos deja
   la cuenta parada (monedas.js).

   Al revés, un premio que ya está decidido pero que la pantalla todavía no
   cuenta (la bola de la ruleta rodando, la del plinko cayendo, el crupier
   destapando) se esconde (`oculta`) hasta que la animación termina
   (`cobrado`): si no, el saldo y los grandes premios anunciaban el
   resultado antes que la rueda. */
import { monedasDe, economia, formatoMonedas } from "./monedas.js";
import { MONEDA } from "./monedas-vista.js";
import { suena, silenciado, silenciar, volumenEfectos, configurarEfectos, ambientar } from "./sonido.js";
import { APUESTA_MIN, formatoPago, numeroEs } from "./casino-motor.js";
import { montarAvion } from "./casino-avion.js";
import { montarPinguino } from "./casino-pinguino.js";
import { montarRuleta } from "./casino-ruleta.js";
import { montarBlackjack } from "./casino-blackjack.js";
import { montarPoker } from "./casino-poker.js";
import { montarPlinko } from "./casino-plinko.js";
import { nombreHtml } from "./tintas.js";
import { escribe, pintaLista, lee, guarda, espera } from "./casino-comun.js";
import { montarSalon } from "./casino-salon.js";
import { crearFiesta } from "./casino-fiesta.js";
import { alternaPantalla } from "./celular.js";

const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const formatoMult = m => "×" + numeroEs(Math.floor(m * 100 + 1e-9) / 100, 2, 2);
const JUEGOS = {
  avion: { nombre: "El Avión", montar: montarAvion },
  pinguino: { nombre: "Pingüinito", montar: montarPinguino },
  ruleta: { nombre: "Ruleta", montar: montarRuleta },
  blackjack: { nombre: "Blackjack", montar: montarBlackjack },
  poker: { nombre: "Video Póker", montar: montarPoker },
  plinko: { nombre: "Plinko", montar: montarPlinko }
};
const ICONO = { a: "✈️", p: "🐧", r: "🎡", b: "♠️", v: "🃏", l: "🔴" };

/* El paquete 3D, una vez por visita. La versión es la del sello de
   juegos-app.js (el build cambia los dos juntos). */
let paquete = null;
function bajaPaquete() {
  if (!paquete) {
    const yo = document.querySelector('script[src*="juegos-app.js"]'), v = yo && (/[?&]v=([^&]+)/.exec(yo.getAttribute("src")) || [])[1];
    const url = new URL("juegos/casino/casino3d.js" + (v ? "?v=" + v : ""), document.baseURI).href;
    /* Los letreros y los naipes se pintan con estas letras: si aún no
       llegan, saldrían con las del sistema y así se quedarían. */
    const letras = document.fonts && document.fonts.load ? Promise.race([Promise.all(["400 60px Limelight", "700 60px 'IBM Plex Sans'"].map(f => document.fonts.load(f))).catch(() => null), espera(2500)]) : null;
    paquete = Promise.all([import(url), letras]).then(([m]) => m).catch(e => { console.warn("[casino] sin 3D", e); paquete = null; return null; });
  }
  return paquete;
}
const hayWebGL = (() => { let r = null; return () => { if (r === null) { try { r = !!document.createElement("canvas").getContext("webgl2"); } catch (e) { r = false; } } return r; }; })();
/* «Auto» en un equipo que ya demostró que no da: simple hasta recargar. */
let noDa = false, fallos = 0;

export function crearCasino({ uid, fb, datos, ahora, nombreDe, ir, salir }) {
  const enCel = () => document.documentElement.classList.contains("jg-cel");
  let raiz = null, cuerpo = null, obsPanel = null, off = null, d = null, juego = null, actual = null;
  let mundo = null, fiesta = null, turno = 0, cambiando = false, graficos = lee("jg.casino.graficos", "auto");
  if (!["auto", "alta", "simple"].includes(graficos)) graficos = "auto";
  const reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches);
  /* Lo de esta pestaña que la lectura aún no trae: apuestas (k → p) y
     premios (k → pago). */
  const apuestas = new Map(), premios = new Map(), cargos = new Map(), ocultos = new Set();
  const mias = () => ((d && d.casino) || {})[uid] || {};
  function cuenta() {
    if (!d || !d.completo) return null;
    const m = monedasDe(uid, d), r = mias();
    let s = m.saldo;
    for (const [k, p] of apuestas) { if (r[k]) apuestas.delete(k); else s -= p; }
    const e = economia(d);
    for (const [k, p] of premios) { const x = e.rondas[uid + "~" + k]; if (x && x.pago > 0) premios.delete(k); else s += p; }
    for (const [c, p] of cargos) { const [k, at] = c.split("@"), x = e.rondas[uid + "~" + k]; if (x && (x.cargos || []).some(y => String(y.at) === at)) cargos.delete(c); else s -= p; }
    for (const k of ocultos) { const x = e.rondas[uid + "~" + k]; if (x && x.valida && x.pago > 0) s -= x.pago; }
    return { saldo: s, parada: m.parada, falta: m.falta, casino: m.casino };
  }
  function pintaSaldo() {
    const c = cuenta();
    if (c && fiesta) fiesta.pinta(c.saldo);
  }
  /* Lo que cada juego usa: la cuenta, apostar y marcar, el reloj del
     servidor y el sonido. Una apuesta comprueba el saldo antes de escribir:
     la regla no lo sabe y la economía la anularía parando la cuenta. */
  const api = {
    uid, ahora, suena, nombreDe, formatoMult, reduce, ir,
    cuenta,
    /* {mundo, mod} si se juega en 3D; null en la versión simple. */
    tres: null,
    /* `neto`, `mult`, `titulo` y la escena donde se festeja. */
    celebra: x => (fiesta ? fiesta.celebra(x) : 0),
    /* Lanza si no se puede gastar `p` ahora. */
    alcanza(p) {
      const c = cuenta();
      if (!c) throw new Error("Todavía se están contando tus monedas.");
      if (c.parada) throw new Error(`Tu cuenta está parada: le faltan ${formatoMonedas(c.falta)} monedas por un gasto sin fondos.`);
      if (c.saldo < p) throw new Error(`No te alcanza: tienes ${formatoMonedas(c.saldo)} monedas.`);
    },
    /* `extra`: los demás campos de la ronda (un número es la dificultad). */
    async apostar(j, p, extra) {
      if (cambiando) throw new Error("La mesa se está cerrando.");
      api.alcanza(p);
      const r = await fb.apuestaCasino(uid, j, p, typeof extra === "number" ? { d: extra } : extra);
      apuestas.set(r.k, p); pintaSaldo();
      return r;
    },
    marca: (k, ruta, extra) => fb.marcaCasino(uid, k, ruta, extra),
    /* Lo que se cobró aparte dentro de una ronda (doblar, separar). */
    cargo(k, at, p) { cargos.set(k + "@" + at, p); pintaSaldo(); },
    leeRonda: k => fb.leeRondaCasino(uid, k),
    oculta(k) { ocultos.add(k); pintaSaldo(); },
    cobrado(k, pago) { ocultos.delete(k); if (pago > 0) premios.set(k, pago); pintaSaldo(); },
    rondas: () => mias(),
    economia: () => (d ? economia(d) : null)
  };

  function cabecera() {
    return `<header class="jg-cs-cab">
      <button class="jg-cs-volver" type="button" data-cs-volver hidden aria-label="Volver al salón">‹ <span>Salón</span></button>
      <div class="jg-cs-marca"><i aria-hidden="true">♠</i><b data-cs-titulo></b></div>
      <div class="jg-cs-der">
        <span class="jg-cs-saldo" title="Tu saldo">${MONEDA} <b data-cs-saldo translate="no">…</b></span>
        <button type="button" class="jg-cs-ajustes" data-cs-ajustes aria-expanded="false" title="Sonido y gráficos" aria-label="Sonido y gráficos"></button>
        <span class="jg-cs-son">
          <button type="button" data-cs-mudo title="Silenciar efectos"></button>
          <input type="range" min="0" max="100" step="1" data-cs-vol aria-label="Volumen de los efectos">
        </span>
        <label class="jg-cs-graf" title="Si va lento, elige Simple"><span>Gráficos</span><select data-cs-graf><option value="auto">Auto</option><option value="alta">Alta</option><option value="simple">Simple</option></select></label>
        <button type="button" class="jg-cs-plena-b" data-cs-plena title="Pantalla completa" aria-label="Pantalla completa">⛶</button>
      </div>
    </header>`;
  }
  function pintaSonido() {
    const b = raiz.querySelector("[data-cs-mudo]"), v = raiz.querySelector("[data-cs-vol]");
    b.textContent = silenciado() ? "🔇" : volumenEfectos() < 0.4 ? "🔉" : "🔊";
    b.classList.toggle("off", silenciado());
    raiz.querySelector("[data-cs-ajustes]").textContent = b.textContent;
    v.value = String(Math.round(volumenEfectos() * 100));
  }

  /* Las cuatro cajas del salón, con cada lectura. */
  function menu() {
    if (!cuerpo.querySelector(":scope > .jg-cs-menu")) return;
    const c = cuenta(), z = c ? c.casino : null, neto = z ? z.pagado - z.apostado : 0;
    escribe(cuerpo.querySelector("[data-cs-num]"), z && z.rondas ? `<dl class="jg-cs-num">
              <div><dt>Rondas</dt><dd>${formatoMonedas(z.rondas)}</dd></div>
              <div><dt>Apostado</dt><dd>${formatoMonedas(z.apostado)}</dd></div>
              <div><dt>Cobrado</dt><dd>${formatoPago(z.pagado)}</dd></div>
              <div class="${neto >= 0 ? "bien" : "mal"}"><dt>Balance</dt><dd>${neto >= 0 ? "+" : "−"}${formatoPago(Math.round(Math.abs(neto) * 100) / 100)}</dd></div>
            </dl>` : `<p class="jg-nada">${c ? "Aún no apuestas. Empieza con poco: la apuesta mínima es de " + APUESTA_MIN + "." : "Contando tus monedas…"}</p>`);
    api.pintaFeed(cuerpo.querySelector("[data-cs-feed]"), 8);
    pintaTop(cuerpo.querySelector('[data-cs-top="1"]'), 1);
    pintaTop(cuerpo.querySelector('[data-cs-top="-1"]'), -1);
  }
  /* Lo que la economía de esta lectura dice de todos, calculado una vez por
     lectura y no en cada juego que lo pide (son todas las rondas del sitio):
     las mías, de la más nueva a la más vieja, y los premios desde ×4, los
     más recientes primero. */
  const multDe = r => r.mult || r.pago / (r.apostado || r.p);
  /* Cada cuenta llega como una lista que es la misma mientras esa cuenta
     no juegue (`casinoPorCuenta`, monedas.js): lo que sale de ella se
     guarda, y una lectura solo rehace lo de quien jugó. */
  const memoCuenta = new WeakMap(), memoIndice = new WeakMap();
  const deCuenta = l => {
    let x = memoCuenta.get(l);
    if (!x) memoCuenta.set(l, x = {
      desc: l.slice().sort((a, b) => b.at - a.at),
      premios: l.filter(r => r.pago > (r.apostado || r.p) && multDe(r) >= 4)
    });
    return x;
  };
  function indice() {
    const e = d ? economia(d) : null;
    if (!e) return null;
    let x = memoIndice.get(e);
    if (!x) {
      const pc = e.casinoPorCuenta || {}, premios = [];
      for (const l of Object.values(pc)) for (const r of deCuenta(l).premios) if (r.valida) premios.push(r);
      x = { mias: pc[uid] ? deCuenta(pc[uid]).desc : [], grandes: premios.sort((a, b) => b.fin - a.fin).slice(0, 40) };
      memoIndice.set(e, x);
    }
    return x;
  }
  api.mias = () => (indice() || { mias: [] }).mias;
  /* Top 5 por balance del casino (cobrado − apostado): signo 1 los que más
     ganan, −1 los que más pierden. */
  function pintaTop(el, signo) {
    const e = d ? economia(d) : null;
    const l = e ? Object.entries(e.usuarios).map(([u, x]) => [u, x.casino.pagado - x.casino.apostado])
      .filter(([, n]) => n * signo > 0).sort((a, b) => (b[1] - a[1]) * signo).slice(0, 5) : [];
    if (!l.length) { escribe(el, `<p class="jg-nada">${e ? "Nadie todavía." : "Cargando…"}</p>`); return; }
    pintaLista(el, "ol", "jg-cs-feed jg-cs-top", l.map(([u, n]) => ({ k: u, html: `
              <span class="jg-cs-feed-n" data-perfil="${esc(u)}" translate="no">${nombreHtml(u, esc(nombreDe(u)))}</span>
              <b class="${signo > 0 ? "" : "mal"}">${signo > 0 ? "+" : "−"}${formatoPago(Math.round(Math.abs(n)))} ${MONEDA}</b>` })));
  }
  /* Los últimos premios de todos desde ×4. Brillan más cuanto más se
     acercan a ×100 (escala logarítmica entre ×4 y ×100). Lo propio que la
     animación aún no cuenta no sale. */
  api.pintaFeed = (el, n) => {
    if (!el) return;
    const x = indice();
    if (!x) { escribe(el, `<p class="jg-nada">Cargando…</p>`); return; }
    const l = x.grandes.filter(r => !(r.u === uid && ocultos.has(r.k))).slice(0, n);
    if (!l.length) { escribe(el, `<p class="jg-nada">Nadie ha cobrado ×4 o más todavía. ¿Serás la primera persona?</p>`); return; }
    pintaLista(el, "ul", "jg-cs-feed", l.map(r => ({ k: r.u + "~" + r.k, cls: "jg-cs-brilla", estilo: `--b:${Math.min(1, Math.log(multDe(r) / 4) / Math.log(25)).toFixed(2)}`, html: `
      <span class="jg-cs-feed-j">${ICONO[r.j] || "🎲"}</span>
      <span class="jg-cs-feed-n" data-perfil="${esc(r.u)}" translate="no">${nombreHtml(r.u, esc(nombreDe(r.u)))}</span>
      <span class="jg-cs-feed-m">${formatoMult(r.mult)}</span>
      <b>+${formatoPago(Math.round(r.pago - (r.apostado || r.p)))} ${MONEDA}</b>` })));
  };

  /* El mundo 3D, o null si toca la versión simple. */
  async function prepara() {
    if (graficos === "simple" || (graficos === "auto" && noDa) || fallos > 1 || !hayWebGL()) return null;
    const mod = await bajaPaquete();
    if (!mod || !raiz) return null;
    if (!mundo) {
      try {
        mundo = new mod.Mundo({ calidad: graficos, reduce, alFallar: motivo => { console.warn("[casino] 3D fuera:", motivo); noDa = true; fallos++; sueltaMundo(); if (raiz) irA(actual, true); } });
      } catch (e) { console.warn("[casino] sin WebGL", e); noDa = true; return null; }
    }
    return { mundo, mod };
  }
  function sueltaMundo() { const m = mundo; mundo = null; if (m) m.fin(); }
  /* Cambia de mesa detrás del telón: se cierra, se desmonta lo de antes,
     se espera al 3D si aún baja y se abre. Si a medio camino se pide otra
     mesa, gana la última (`turno`). */
  async function irA(cual, forzar) {
    const j = JUEGOS[cual] ? cual : "";
    if (j === actual && !forzar) return;
    actual = j; cambiando = true;
    const yo = ++turno, telon = raiz.querySelector("[data-cs-telon]"), vacio = !cuerpo.firstChild;
    telon.classList.add("cerrado");
    if (!vacio && !reduce) await espera(330);
    if (yo !== turno || !raiz) return;
    if (juego) { juego.destruir(); juego = null; }
    // lo que una animación escondía ya no lo cuenta nadie
    ocultos.clear(); pintaSaldo();
    // en el celular el salón tampoco tiene la cabecera del sitio: ‹ sale siempre (celular.css)
    const v = raiz.querySelector("[data-cs-volver]");
    v.hidden = !j; v.setAttribute("aria-label", j ? "Volver al salón" : "Volver a Juegos");
    raiz.classList.remove("ajustando");
    raiz.querySelector("[data-cs-titulo]").textContent = j ? JUEGOS[j].nombre : "Casino";
    raiz.classList.toggle("en-juego", !!j);
    raiz.dataset.juego = j;
    cuerpo.innerHTML = "";
    const tres = await Promise.race([prepara(), espera(12000).then(() => null)]);
    if (yo !== turno || !raiz) return;
    api.tres = tres; cambiando = false;
    raiz.classList.toggle("tres", !!tres);
    try { juego = j ? JUEGOS[j].montar(cuerpo, api) : montarSalon(cuerpo, api); }
    catch (e) {
      // la escena no se pudo armar: la misma mesa, sin 3D
      if (!tres) throw e;
      console.error("[casino] la escena falló", e); noDa = true; fallos = 2; sueltaMundo(); cuerpo.innerHTML = ""; irA(j, true); return;
    }
    if (obsPanel) { obsPanel.disconnect(); const p = cuerpo.querySelector(".jg-cs-panel"); if (p) obsPanel.observe(p); }
    if (d) { if (juego.datos) juego.datos(d); else menu(); }
    requestAnimationFrame(() => requestAnimationFrame(() => { if (yo === turno && raiz) telon.classList.remove("cerrado"); }));
  }

  /* Pantalla completa: la del navegador si la hay y, si no (iPhone), la
     pestaña a toda la ventana. */
  const enPlena = () => raiz.classList.contains("plena");
  function plena(si) {
    raiz.classList.toggle("plena", si);
    document.documentElement.classList.toggle("jg-cs-fija", si);
    const b = raiz.querySelector("[data-cs-plena]"), t = si ? "Salir de pantalla completa" : "Pantalla completa";
    b.title = t; b.setAttribute("aria-label", t); b.classList.toggle("on", si);
    const f = document.fullscreenElement || document.webkitFullscreenElement;
    if (si && !f) { const p = raiz.requestFullscreen || raiz.webkitRequestFullscreen; if (p) { try { const r = p.call(raiz); if (r && r.catch) r.catch(() => {}); } catch (e) {} } }
    else if (!si && f === raiz) { const s = document.exitFullscreen || document.webkitExitFullscreen; if (s) s.call(document); }
  }
  let nativa = false;
  const alPleno = () => { const f = (document.fullscreenElement || document.webkitFullscreenElement) === raiz; if (nativa && !f && enPlena()) plena(false); nativa = f; };
  const alEscape = e => { if (e.key === "Escape" && raiz && enPlena() && !nativa) plena(false); };

  return {
    montar(h, cual) {
      raiz = document.createElement("section");
      raiz.className = "jg-cs";
      raiz.innerHTML = cabecera() + `<div class="jg-cs-marco"><div class="jg-cs-cuerpo"></div><div class="jg-cs-telon cerrado" data-cs-telon aria-hidden="true"><i></i><i></i><b>♠</b></div></div>`;
      h.appendChild(raiz);
      fiesta = crearFiesta(raiz, { reduce });
      cuerpo = raiz.querySelector(".jg-cs-cuerpo");
      ambientar("casino");
      pintaSonido();
      raiz.querySelector("[data-cs-volver]").onclick = () => { suena("clic"); if (actual) ir(""); else salir(); };
      raiz.querySelector("[data-cs-mudo]").onclick = () => { silenciar(!silenciado()); pintaSonido(); if (juego && juego.sonido) juego.sonido(); suena("clic"); };
      raiz.querySelector("[data-cs-vol]").oninput = e => { configurarEfectos(e.target.value / 100); if (silenciado() && +e.target.value > 0) silenciar(false); pintaSonido(); if (juego && juego.sonido) juego.sonido(); };
      const graf = raiz.querySelector("[data-cs-graf]");
      graf.value = graficos;
      graf.onchange = () => { graficos = graf.value; guarda("jg.casino.graficos", graficos); noDa = false; fallos = 0; graf.blur(); sueltaMundo(); irA(actual, true); };
      raiz.querySelector("[data-cs-plena]").onclick = () => { suena("clic"); if (enCel()) alternaPantalla(); else plena(!enPlena()); };
      const aj = raiz.querySelector("[data-cs-ajustes]");
      aj.onclick = () => { aj.setAttribute("aria-expanded", String(raiz.classList.toggle("ajustando"))); };
      cuerpo.addEventListener("pointerdown", () => { raiz.classList.remove("ajustando"); aj.setAttribute("aria-expanded", "false"); });
      /* En el celular la escena llena lo que dejan los mandos: cuánto miden
         lo dice --cs-panel (celular.css). */
      if (typeof ResizeObserver === "function") {
        obsPanel = new ResizeObserver(() => { const p = raiz && cuerpo.querySelector(".jg-cs-panel"); if (p && p.offsetHeight) raiz.style.setProperty("--cs-panel", p.offsetHeight + "px"); });
      }
      document.addEventListener("fullscreenchange", alPleno); document.addEventListener("webkitfullscreenchange", alPleno); document.addEventListener("keydown", alEscape);
      irA(cual);
      off = datos(x => {
        d = x; pintaSaldo();
        if (juego && juego.datos) juego.datos(d);
        else if (juego && !actual) menu();
      });
    },
    ir: cual => { if (raiz) irA(cual); },
    destruir() {
      if (off) off();
      if (obsPanel) obsPanel.disconnect();
      turno++;
      if (raiz && enPlena()) plena(false);
      document.removeEventListener("fullscreenchange", alPleno); document.removeEventListener("webkitfullscreenchange", alPleno); document.removeEventListener("keydown", alEscape);
      if (juego) juego.destruir();
      sueltaMundo();
      if (fiesta) fiesta.fin();
      juego = null; off = null; fiesta = null;
      ambientar("");
      if (raiz) raiz.remove();
      raiz = null;
    }
  };
}
