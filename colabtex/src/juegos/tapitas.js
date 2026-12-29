/* PRO TAPAGOL — la pantalla (sala y práctica usan esta misma).
 *
 * El motor decide qué pasa con cada tiro; aquí solo se apunta, se envía y
 * se vuelve a ver. Lo que conviene saber antes de tocarla:
 *
 * - **El tiro se repite con la simulación del motor**: se parte de
 *   `ultima.antes` y se llama a `tpPaso` a tiempo real. Al acabar se
 *   encaja con el estado, que es el que manda.
 * - **Se apunta como con una honda, y desde cualquier parte.** Tocar una
 *   tapa la elige; el tirón se mide desde donde se apoyó el dedo, no desde
 *   la tapa. Así el arquero, pegado al borde del teléfono, tiene tanto
 *   recorrido como los demás y el dedo no tapa lo que se apunta.
 * - **Cada uno se ve atacando hacia la derecha**, o hacia arriba con el
 *   teléfono de pie. Solo cambia la matriz `T`; el estado no se entera.
 * - **El marcador no se adelanta**: sube cuando la pelota entra, aunque el
 *   reductor ya sepa que el tiro termina en gol.
 *
 * `ctx.local` es «dos en este equipo»: juega quien tenga el turno. */
import { tpCabe } from "./tapitas-estilo.js";
import { TP, TP_FORMAS, TP_EQUIPOS, TP_FALTAS, TP_SAQUE, TP_PASES, TP_MINIMA, tpKits, tpClona, tpGolpe, tpPaso, tpSimula, tpRadio } from "./tapitas-motor.js";
import { pintaCancha, pintaRedes, pintaTapa, pintaBrillo, pintaSombra, pintaBola, bolaQuieta, ruedaBola } from "./tapitas-vista.js";
import { crearSonidoTapitas } from "./tapitas-sonido.js";
import { ponEstilo, tpLetra } from "./tapitas-estilo.js";

const TAU = Math.PI * 2;
const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const T_APUNTA = 0.42, T_SAQUE = 0.55, T_CARTEL = 1.85;     // segundos
const GUARDA = "jg.tapitas";
const lee = () => { try { return JSON.parse(localStorage.getItem(GUARDA)) || {}; } catch (e) { return {}; } };
const calma = () => { try { return matchMedia("(prefers-reduced-motion:reduce)").matches; } catch (e) { return false; } };
/* El color de la fuerza: verde, amarillo, rojo. */
const colorF = f => `hsl(${Math.round(125 - 122 * f)} 88% 56%)`;

function miniForma(i, color) {
  return `<svg viewBox="0 0 76 62" aria-hidden="true"><rect x="1" y="1" width="74" height="60" rx="6" fill="#2f9a4c"/><path d="M2 1.8H74M24 60V52H52V60M26 1A12 10 0 0 0 50 1" fill="none" stroke="#fff9" stroke-width="1.6"/>${
    TP_FORMAS[i].p.map(([x, y], k) => `<circle cx="${(4 + y / TP.W * 68).toFixed(1)}" cy="${(60 - x / 600 * 58).toFixed(1)}" r="${k ? 4.4 : 5.2}" fill="${color}" stroke="#fff" stroke-width="1.5"/>`).join("")}</svg>`;
}

const llano = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
/* Los nombres con que se puede buscar un país: el corto de aquí y los largos
   que sabe el navegador en español, en inglés y en su propio idioma. */
const ALIAS = {}, OTRO = { gb: "england reino unido", sct: "scotland", wls: "wales", nir: "northern ireland", us: "estados unidos usa eeuu ee.uu. norteamerica", cz: "republica checa", ae: "eau uae", sa: "arabia", cd: "rdc zaire", mk: "macedonia", ci: "ivory coast", cn: "republica popular china", tr: "turkiye", sz: "suazilandia swazilandia", tl: "timor", va: "vaticano", by: "bielorusia", ba: "bosnia", kp: "norcorea", kr: "surcorea", nl: "holanda", mm: "myanmar", hm: "macdonald" };
let idiomas = null;
function alias(x) {
  if (ALIAS[x.id]) return ALIAS[x.id];
  if (!idiomas) try { idiomas = [...new Set(["es", "en", navigator.language])].map(l => new Intl.DisplayNames([l], { type: "region" })); } catch (e) { idiomas = []; }
  const ns = [x.n, OTRO[x.id] || ""];
  if (x.id.length === 2) for (const d of idiomas) try { ns.push(d.of(x.id.toUpperCase())); } catch (e) { /* código raro */ }
  return (ALIAS[x.id] = ns.filter(Boolean).map(llano));
}
/* Los equipos se eligen por continente. */
const grupoDe = i => (TP_EQUIPOS[i] || TP_EQUIPOS[0]).pais;
const GRUPOS = [...new Set(TP_EQUIPOS.map((x, i) => grupoDe(i)))];

/* La tapita entera, con su luz, para el marcador, el selector y el final. */
const iconos = {};
export function icono(k) {
  const f = k.id + k.a + !!k.igual + (k.oro || 0);
  if (!iconos[f]) { const c = pintaTapa(52, k, false), x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(pintaBrillo(52), 0, 0); iconos[f] = c; }
  return iconos[f];
}
export const copia = (c, o) => { c.width = o.width; c.height = o.height; c.getContext("2d").drawImage(o, 0, 0); };
const DADO = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="8.3" cy="8.3" r="1.7"/><circle cx="15.7" cy="15.7" r="1.7"/><circle cx="12" cy="12" r="1.7"/></svg>`;
const conRaton = () => { try { return matchMedia("(hover:hover) and (pointer:fine)").matches; } catch (e) { return false; } };

export function crearTapitas(ctx) {
  const { jugar, terminar } = ctx, mirando = !!ctx.mirando;
  const suena = crearSonidoTapitas(ctx.salidaFx);
  let host = null, raiz = null, esc0 = null, cv = null, g = null, p = null, est = null, muerto = false;
  let T = [1, 0, 0, 1, 0, 0], E = 1, dpr = 1, giro = 0, capas = null, firmaCapas = "", tam = "";
  let vis = null, anim = null, visto = -1, marcador = [0, 0], enviando = false, cartelT = 0;
  let ang = new Array(13).fill(0), bola = bolaQuieta(), papel = [], sacude = 0, destello = 0, red = null, humo = [], pasto = [];
  let sel = -1, tira = null, tec = null, claveTurno = "", hoja = false, ultimoTic = 99, reloj = 0;
  const guardado = lee();
  let elec = { e: 0, f: 0, ...guardado }, grupo = grupoDe(elec.e = TP_EQUIPOS[elec.e] ? elec.e : 0), estela = [];
  const claveGiro = "jg.tapitas.cancha." + (Math.min(screen.width, screen.height) < 620 ? "cel" : "pc");
  let orienta = ""; try { orienta = ctx.orienta || localStorage.getItem(claveGiro) || ""; } catch (e) { /* nada */ }
  const firmas = {};

  /* Con qué uid se juega ahora mismo, y su bando (−1 si solo se mira). */
  const yo = () => {
    if (mirando || !est) return "";
    if (!ctx.local) return ctx.uid;
    return est.etapa === "alinea" ? est.asientos[est.listo[0] ? 1 : 0] : est.turno;
  };
  const lado = () => { if (mirando || ctx.local || !est) return 0; const b = est.bando[ctx.uid]; return b === undefined ? 0 : b; };
  const mio = () => !!est && est.fase === "jugando" && est.etapa === "juego" && !!est.turno && est.turno === yo() && !(p.fin && p.fin.at);
  const puede = () => mio() && !anim && !enviando && !hoja;
  const kits = () => tpKits(est ? est.equipo[0] : 0, est ? est.equipo[1] : 1, ctx.oro && est ? ctx.oro(est.equipo[0]) : 0);
  const quien = u => { const j = (est.jugadores || []).find(x => x.uid === u); return (j && j.nombre) || "?"; };
  const nombre = b => (est.dos ? (est.bandos[b].some(u => !est.fuera[u]) ? est.bandos[b].filter(u => !est.fuera[u]) : est.bandos[b]).map(quien).join(" y ") : quien(est.asientos[b])) || "?";
  /* En un teléfono «Jugador 1» se cortaba igual para los dos. */
  const chica = () => innerWidth < 520 || innerHeight < 521 && innerWidth > innerHeight;
  /* Los países que no entran en la tarjeta de un teléfono. */
  const CORTOS = { "República Dominicana": "R. Domi\u00adnicana", "Rep. Centroafricana": "Centro\u00adáfrica", "Macedonia del Norte": "Macedonia N.", "Papúa Nueva Guinea": "Papúa N. Guinea", "Heard y McDonald": "Heard y McD." };
  /* Dónde cortar una palabra larga si no entra: `·` es un guion blando. */
  const CORTES = Object.fromEntries("Liechten·stein Turkme·nistán Centro·africana Groen·landia Bielo·rrusia Afga·nistán Kaza·jistán Kirguis·tán Azer·baiyán Luxem·burgo Seyche·lles Mauri·tania Monte·negro Mada·gascar Mozam·bique Micro·nesia Uzbe·kistán Ingla·terra Eslo·vaquia Domi·nicana Tayikis·tán Guate·mala".split(" ").map(w => [w.replace("·", ""), w.replace("·", "\u00ad")]));
  const corta = n => n.replace(/[^ -]{9,}/g, w => CORTES[w] || w);
  const pais = k => corta(chica() && CORTOS[k.n] || k.n);
  /* «Jugador 1 y Jugador 3 ganan»: en pareja va en plural, y el número no se separa. */
  const gana = b => `${el(nombre(b)).replace(/^./, c => c.toUpperCase()).replace(/Jugador /g, "Jugador\u00a0")} ${est.dos && est.bandos[b].filter(u => !est.fuera[u]).length > 1 ? "ganan" : "gana"} el partido`;
  const quienC = u => (chica() ? quien(u).replace(/Jugador /g, "J") : quien(u));
  const nombreHud = b => (ctx.local && chica() ? nombre(b).replace(/Jugador /g, "J") : nombre(b));
  /* «Sacas tú» y no «Saca Tú»: en la práctica el jugador se llama así. */
  const el = n => (n === "Robot" ? "el robot" : n), sacan = u => (u === ctx.uid && !ctx.local ? "Sacas tú" : `Saca ${el(quien(u))}`);
  /* El jefe de cada bando elige el equipo; su pareja mira. */
  const jefe = u => est.bando[u] !== undefined && est.asientos[est.bando[u]] === u;
  const gane = () => est.ganador === ctx.uid || est.dos && est.ganador === "eq:" + "ab"[est.bando[ctx.uid]];
  /* Terminado el partido se queda a la vista el gol que lo decidió. */
  const mesa = () => vis || (est && (est.fase === "fin" && est.ultima && est.ultima.gol >= 0 ? est.ultima.tras : est.mesa));
  const ahora = () => (ctx.ahora ? ctx.ahora() : Date.now());

  /* ---------- montaje ---------- */
  function montar(donde) {
    ponEstilo();
    host = donde;
    host.innerHTML = `<div class="jg-tp"><div class="tp-hud" hidden></div><div class="tp-ali" hidden></div>
      <div class="tp-escena" hidden><canvas tabindex="0" role="application" aria-label="Cancha. Con el teclado: 1 a 6 eligen la tapa, izquierda y derecha giran, arriba y abajo cambian la fuerza y espacio tira."></canvas></div>
      <div class="tp-pie" hidden><button type="button" class="tp-b" data-forma></button><div class="tp-est" role="status" aria-live="polite"></div><button type="button" class="tp-b tp-giro" data-giro></button></div></div>`;
    raiz = host.firstElementChild;
    cv = raiz.querySelector("canvas"); g = cv.getContext("2d");
    /* En la escena entera y no solo en el lienzo: el pulgar suele apoyarse
       en la franja de al lado. */
    esc0 = raiz.querySelector(".tp-escena");
    esc0.addEventListener("pointerdown", baja); esc0.addEventListener("pointermove", mueve);
    esc0.addEventListener("pointerup", suelta); esc0.addEventListener("pointercancel", cancela);
    esc0.addEventListener("contextmenu", e => { e.preventDefault(); cancela(); });
    raiz.addEventListener("keydown", flechas);
    raiz.addEventListener("click", alClic);
    document.addEventListener("keydown", tecla);
    document.addEventListener("visibilitychange", vuelve);
    window.addEventListener("resize", ajusta); window.addEventListener("resize", pintaPrevia2);
    window.visualViewport && window.visualViewport.addEventListener("resize", ajusta);
    observa = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => ajusta());
    if (observa) observa.observe(raiz);
    reloj = setInterval(pulso, 200);
  }
  let observa = null;
  const pintaPrevia2 = () => { if (raiz && est && est.etapa === "alinea") pintaPrevia(); };
  function destruir() {
    muerto = true; suena.calla(); clearInterval(reloj); clearTimeout(cartelT);
    document.removeEventListener("keydown", tecla); document.removeEventListener("visibilitychange", vuelve);
    window.removeEventListener("resize", ajusta); window.removeEventListener("resize", pintaPrevia2);
    window.visualViewport && window.visualViewport.removeEventListener("resize", ajusta);
    if (observa) observa.disconnect();
    if (host) host.innerHTML = "";
    host = raiz = cv = g = anim = null;
  }

  /* ---------- tamaño ---------- */
  /* En la sala del PC se ve desde la barra de la sala (Vestíbulo, Reglas…)
     hasta los botones de abajo: ni media barra cortada ni un hueco. */
  let formaAnt = innerWidth > innerHeight;
  const enSalaPC = () => ctx.margen === undefined && innerWidth > 700 && !document.documentElement.classList.contains("jg-inm");
  const cabSala = () => { const v = host && host.closest("#pantalla"); return v && v.querySelector(".jg-cab"); };
  const altoCabecera = () => { const c = cabSala(); return 8 + (c ? Math.max(0, raiz.getBoundingClientRect().top - c.getBoundingClientRect().top) : 0); };
  function encuadra() { if (!enSalaPC()) return; const c = cabSala() || raiz; if (raiz.getBoundingClientRect().bottom > innerHeight || c.getBoundingClientRect().top < 0) window.scrollBy(0, c.getBoundingClientRect().top - 8); }
  let debe = false;
  function ajusta() {
    if (!raiz || !est || est.etapa !== "juego" || muerto) return;
    /* Con el dedo puesto la cancha no se mueve: se ajusta al soltar. */
    if (tira && innerWidth > innerHeight === formaAnt) { debe = true; return; } debe = false;
    const acostado = !ctx.demo && matchMedia("(orientation:landscape) and (max-height:520px)").matches;
    const inm = document.documentElement.classList.contains("jg-inm"), caja = inm && document.getElementById("pantalla");
    let arriba = raiz.getBoundingClientRect().top + (caja ? caja.scrollTop : window.scrollY || 0);
    /* En la sala del PC la cabecera se va al bajar: se mide contra la
       ventana entera, o la cancha queda chica con un hueco debajo. */
    if (enSalaPC()) arriba = altoCabecera();
    /* Girar el teléfono a medio apuntar no puede soltar un tiro. */
    const forma = innerWidth > innerHeight; if (tira && forma !== formaAnt) cancela(); formaAnt = forma;
    const alto = window.visualViewport && window.visualViewport.scale === 1 ? window.visualViewport.height : innerHeight;
    const otros = acostado || raiz.classList.contains("ancha") || (orienta === "v" && raiz.clientWidth > 620) ? 0 : raiz.querySelector(".tp-hud").getBoundingClientRect().height + raiz.querySelector(".tp-pie").getBoundingClientRect().height + 20 * (Number(getComputedStyle(raiz).getPropertyValue("--z")) || 1);
    raiz.style.setProperty("--tp-ancho", "none");
    /* De pie en una pantalla ancha, o en un celular acostado, el marcador va
       al lado: así la cancha usa todo el alto. */
    const z = Number(getComputedStyle(raiz).getPropertyValue("--z")) || 1, llena = !acostado && !ctx.demo && (inm || document.body.classList.contains("llena")) && innerWidth > 999 && innerWidth / innerHeight > 1.45;
    raiz.classList.toggle("ancha", llena);
    const ancho = raiz.clientWidth, alLado = llena || acostado || (orienta ? orienta === "v" : false) && ancho > 620;
    raiz.classList.toggle("lado", alLado);
    /* Con el marcador al lado la columna mide lo que la cancha: medirla a
       ella dejaba la cancha chica para siempre después de achicar la ventana. */
    const w = llena ? ancho - 216 * z - 14 : Math.max(200, alLado && !acostado ? ancho - raiz.querySelector(".tp-hud").offsetWidth - 12 : esc0.clientWidth), h = ctx.alto ? ctx.alto() : Math.max(acostado ? 200 : 330, alto - arriba - otros - (ctx.margen === undefined ? 10 : ctx.margen));
    const pie = orienta ? orienta === "v" : h > w * 1.02 && innerHeight > innerWidth, ml = TP.FONDO + (pie || acostado ? 10 : 24), mw = pie || acostado ? 14 : 30;
    const UW = TP.L + ml * 2, UH = TP.W + mw * 2;
    const e = Math.min(w / (pie ? UH : UW), h / (pie ? UW : UH));
    dpr = Math.min(2, (window.devicePixelRatio || 1) * (ctx.demo ? (esc0.getBoundingClientRect().width / (esc0.clientWidth || 1)) || 1 : 1)); E = e * dpr;
    const cw = Math.round((pie ? UH : UW) * e), ch = Math.round((pie ? UW : UH) * e), inv = lado() === 1;
    const nuevo = [cw, ch, dpr, pie, inv].join();
    /* En una pantalla ancha el marcador mide lo mismo que la cancha. */
    raiz.style.setProperty("--tp-ancho", pie || alLado ? "none" : Math.max(cw, 560) / (Number(getComputedStyle(raiz).getPropertyValue("--z")) || 1) + "px");
    raiz.classList.toggle("depie", pie);
    /* Los letreros se miden con la cancha, no con la ventana. */
    raiz.style.setProperty("--cw", cw + "px"); raiz.style.setProperty("--cv", Math.min(cw, ch) / 100 + "px"); raiz.style.setProperty("--marco", (pie ? 6 : mw * e + 6) + "px"); raiz.style.setProperty("--rad", 30 * e + "px");
    ponGiro(pie);
    /* Si sobra alto en un teléfono de pie: la cancha va al medio. */
    esc0.style.minHeight = !ctx.demo && !alLado && innerHeight > innerWidth ? h + "px" : "";
    if (nuevo !== tam) {
      tam = nuevo; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
      cv.style.width = cw + "px"; cv.style.height = ch + "px"; cv.style.borderRadius = 30 * e + "px"; firmaCapas = "";
      /* Atacar siempre hacia la derecha; con la cancha de pie, hacia arriba. */
      if (!pie) { giro = inv ? Math.PI : 0; T = inv ? [-E, 0, 0, -E, (UW - ml) * E, (UH - mw) * E] : [E, 0, 0, E, ml * E, mw * E]; }
      else { giro = inv ? Math.PI / 2 : -Math.PI / 2; T = inv ? [0, E, -E, 0, (UH - mw) * E, ml * E] : [0, -E, E, 0, mw * E, (UW - ml) * E]; }
    }
    pide();
  }
  /* Cancha de pie o acostada: sola se acomoda a la pantalla, y con este
     botón la elige cada uno (se recuerda aparte en el celular y en el PC). */
  function ponGiro(pie) {
    const b = raiz.querySelector("[data-giro]"), f = pie ? "v" : "h";
    if (firmas.giro === f) return;
    firmas.giro = f; b.dataset.giro = pie ? "h" : "v"; b.title = pie ? "Poner la cancha horizontal" : "Poner la cancha vertical"; b.setAttribute("aria-label", b.title);
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="${pie ? 2 : 3}" y="${pie ? 12 : 4}" width="${pie ? 17 : 10}" height="${pie ? 10 : 17}" rx="2" fill="#2f9a4c" stroke="currentColor" stroke-width="1.7"/><path d="${pie ? "M10.500 12V22" : "M3 12.500H13"}" stroke="#fff" stroke-width="1.3"/><path d="${pie ? "M11 5.500A7 7 0 0 1 21 11M21.800 6.800L21 11.300L16.800 10" : "M13 2.500A8 8 0 0 1 20.500 10M22.300 6L20.500 10.600L16.500 8"}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="largo">${pie ? "Horizontal" : "Vertical"}</span><span class="corto">Girar</span>`;
  }
  const PX = (x, y) => [T[0] * x + T[2] * y + T[4], T[1] * x + T[3] * y + T[5]];
  const GX = (dx, dy) => { const e2 = E * E; return [(T[0] * dx + T[1] * dy) / e2, (T[2] * dx + T[3] * dy) / e2]; };   // de píxeles a cancha, sin origen

  function preparaCapas() {
    const k = kits(), f = tam + k.map(x => x.id + x.alt).join();
    if (f === firmaCapas) return;
    firmaCapas = f;
    const r = TP.R * E, ra = TP.RA * E, rp = TP.RP * E;
    capas = {
      cancha: pintaCancha(cv.width, cv.height, T, E, k),
      tapa: k.map(x => [pintaTapa(ra, x, true), pintaTapa(r, x, false)]),
      brillo: [pintaBrillo(ra), pintaBrillo(r)], sombra: [pintaSombra(ra), pintaSombra(r), pintaSombra(rp)]
    };
  }

  /* Las tapas miran la pelota: ya quietas, cada una se inclina un poco hacia
     ella. Poco, para que la bandera se siga leyendo. Es solo dibujo. */
  const corto = a => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
  function miran(dt) {
    const m = mesa(); if (!m || !T) return false;
    const P = m.q[12], k = calma() ? 1 : 1 - Math.exp(-dt * 6);
    let sigue = false;
    for (let i = 0; i < 12; i++) {
      const q = m.q[i]; if (q.vx || q.vy || q.w) continue;
      const x = P.x - q.x, y = P.y - q.y, h = Math.hypot(x, y) || 1, X = (T[0] * x + T[2] * y) / E / h, Y = (T[1] * x + T[3] * y) / E / h;
      const meta = 0.62 * X * Y, d = corto(meta - ang[i]);
      if (Math.abs(d) < 0.008) ang[i] = meta; else { ang[i] += d * k; sigue = true; }
    }
    return sigue;
  }

  /* ---------- el bucle: solo corre si algo se mueve ---------- */
  let pedido = false, tAnt = 0;
  function pide() { if (pedido || muerto || !cv) return; pedido = true; requestAnimationFrame(bucle); }
  function bucle(t) {
    pedido = false;
    if (muerto || !est || est.etapa !== "juego") { tAnt = 0; return; }
    const dt = tAnt ? Math.min(0.05, (t - tAnt) / 1000) : 1 / 60;
    tAnt = t;
    if (anim) avanza(dt);
    for (const c of papel) { c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += (c.lento ? 210 : 900) * dpr * dt; c.vx *= 0.985; }
    papel = papel.filter(c => c.t < 2);
    for (const c of humo) c.t += dt;
    humo = humo.filter(c => c.t < 0.35);
    for (const c of pasto) { c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= 0.93; c.vy *= 0.93; }
    pasto = pasto.filter(c => c.t < 0.6);
    if (red) { red.t += dt; red.k = Math.exp(-red.t * 4) * Math.cos(red.t * 17); if (red.t > 1.2) red = null; }
    sacude = Math.max(0, sacude - dt * 3); destello = Math.max(0, destello - dt * 1.5);
    const giran = miran(dt);
    dibuja(t / 1000);
    if (giran || anim || papel.length || humo.length || pasto.length || red || sacude || destello || (puede() && !calma())) pide(); else tAnt = 0;
  }

  const panDe = q => (T[0] * q.x + T[2] * q.y + T[4]) / (cv && cv.width || 1) * 2 - 1;
  const vibra = ms => { try { if (!calma() && navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* nada */ } };
  function empieza(u) {
    vis = tpClona(u.antes);
    anim = { u, fase: "apunta", t: 0, ac: 0, propio: u.uid === ctx.uid || !!ctx.local, bola: 0 };
    if (anim.propio) anim.t = T_APUNTA * 0.72;       // lo mío ya estaba estirado: se suelta y ya
    sel = -1; tira = tec = null;
    ajusta(); pide();
  }
  function avanza(dt) {
    const a = anim, u = a.u;
    a.t += dt;
    if (a.fase === "apunta") {
      if (a.t < T_APUNTA) return;
      const q0 = vis.q[u.tiro.i];
      if (!calma()) for (let i = 0; i < 9; i++) pasto.push({ x: q0.x - u.tiro.dx * 34, y: q0.y - u.tiro.dy * 34, vx: (-u.tiro.dx + (Math.random() - 0.5) * 1.3) * 330 * u.tiro.f, vy: (-u.tiro.dy + (Math.random() - 0.5) * 1.3) * 330 * u.tiro.f, t: 0, g: Math.random() * 6 });
      a.fase = "corre"; suena("tiro", u.tiro.f, panDe(q0)); if (a.propio) vibra(12); tpGolpe(vis, u.tiro);
    }
    if (a.fase === "corre") {
      /* Al entrar la pelota el tiempo va más lento un momento. */
      a.ac += dt / TP.DT * (vis.gol >= 0 && !calma() ? 0.45 : 1);
      let n = Math.min(60, Math.floor(a.ac)), sigue = true;
      a.ac -= Math.floor(a.ac);
      const P = vis.q[12], x0 = P.x, y0 = P.y;
      a.golpes = 0;
      while (n-- > 0 && sigue) sigue = tpPaso(vis, alChoque);
      const d = [T[0] * (P.x - x0) + T[2] * (P.y - y0), T[1] * (P.x - x0) + T[3] * (P.y - y0)];
      bola = ruedaBola(bola, d[0], d[1], TP.RP * E);
      for (let i = 0; i < 12; i++) { ang[i] += (vis.q[i].w || 0) * dt; }
      estela.push([P.x, P.y]); if (estela.length > 11) estela.shift();
      /* La tribuna se levanta cuando la pelota va rápido hacia un arco. */
      { const s = P.vx < 0 ? P.x : TP.L - P.x, v = Math.hypot(P.vx, P.vy), k = vis.gol >= 0 ? 0 : Math.max(0, 1 - s / 480) * Math.max(0, 1 - Math.abs(P.y - TP.W / 2) / 330) * Math.min(1, v / 650); a.susto = Math.max(a.susto || 0, k); a.peligro = Math.max(k, (a.peligro || 0) - dt * 1.5); suena.peligro(a.peligro); }
      if (sigue) return;
      estela = []; suena.peligro(0);
      if (u.gol < 0 && a.susto > 0.42 && !a.palo) suena("casi", a.susto);
      if (u.gol >= 0) { a.fase = "festeja"; a.t = 0; return; }
      acaba();
    } else if (a.fase === "festeja") {
      if (a.t < T_CARTEL) return;
      if (est.ganador !== null || est.ultima !== u) { acaba(); return; }
      a.fase = "saque"; a.t = 0; a.de = tpClona(vis); a.ang = ang.slice(); quitaCartel();
    } else if (a.fase === "saque") {
      const k = Math.min(1, a.t / T_SAQUE), s = k * k * (3 - 2 * k);
      vis.q.forEach((q, i) => { q.x = a.de.q[i].x + (est.mesa.q[i].x - a.de.q[i].x) * s; q.y = a.de.q[i].y + (est.mesa.q[i].y - a.de.q[i].y) * s; });
      ang = a.ang.map(x => x * (1 - s));
      if (k === 1) { suena("pito"); acaba(); }
    }
  }
  function alChoque(k, i, j, v) {
    const a = anim;
    if (k === "gol") return entro(i);
    if (v < 40 || a.golpes > 2) return;
    a.golpes++;
    const x = Math.min(1, v / 1500);
    if (k === "palo") a.palo = 1;
    suena(k, x, panDe(vis.q[i]));
    if (v > 260 && !calma()) { const b = vis.q[i], c = j >= 0 && k !== "palo" ? vis.q[j] : null, r = tpRadio(i); humo.push(c ? { x: b.x + (c.x - b.x) * r / (r + tpRadio(j)), y: b.y + (c.y - b.y) * r / (r + tpRadio(j)), f: x, t: 0 } : { x: b.x, y: b.y, f: x * 0.6, t: 0 }); }
    if (v > 1100 && !calma()) sacude = Math.max(sacude, 0.35);
  }
  function entro(b) {
    const u = anim.u, P = vis.q[12];
    marcador = marcador.slice(); marcador[b]++;
    red = { b, y: P.y, t: 0, k: 1 };
    const bien = mirando || ctx.local || b === lado();
    suena(bien ? "gol" : "uy", 1, panDe(P)); suena.peligro(0); if (bien) vibra([30, 40, 90]);
    if (!calma()) {
      sacude = 0.8;
      const [x, y] = PX(P.x, P.y), k = kits()[b], cs = [k.a, k.b, "#ffd84a", "#ffffff"];
      if (bien) for (let i = 0; i < 90; i++) { const an = Math.random() * TAU, v = (160 + Math.random() * 620) * dpr; papel.push({ x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 260 * dpr, c: cs[i % 4], g: Math.random() * TAU, w: (5 + Math.random() * 6) * dpr, t: Math.random() * 0.4 }); }
    }
    if (bien && !calma()) {
      destello = 1; const k = kits()[b], cs = [k.a, k.b, k.a, "#ffd84a", "#ffffff"];
      for (let i = 0; i < 150; i++) papel.push({ x: Math.random() * cv.width, y: -Math.random() * cv.height * 0.7, vx: (Math.random() - 0.5) * 90 * dpr, vy: (120 + Math.random() * 260) * dpr, c: cs[i % 5], g: Math.random() * TAU, w: (6 + Math.random() * 7) * dpr, t: -Math.random() * 0.5, lento: 1 });
    }
    const fin = est.ultima === u && est.ganador !== null, yob = mirando || ctx.local ? -1 : lado(), par = est.dos && u.uid !== ctx.uid;
    const mal = !bien, suyo = fin ? `${gana(b)}` : u.contra ? "En contra" : est.dos ? `Anota ${quien(u.uid)}` : "";
    /* El gol en contra se cuenta, no se festeja. */
    if (mal) cartel(`Gol de ${kits()[b].n}`, suyo, false, "mal"); else if (fin && ctx.consigna && ctx.falta()) cartel(ctx.falta(), "Otra vez", false, "mal"); else cartel("¡GOOOL!", u.contra ? `En contra, vale para ${b === yob ? "ti" : el(nombre(b))}` : b === yob ? (fin ? ctx.consigna ? "¡Reto resuelto!" : "¡Ganaste el partido!" : par && !u.contra ? `¡Gol de ${quien(u.uid)}!` : loa(u)) : fin ? `${gana(b)}` : `Anota ${est.dos && !u.contra ? quien(u.uid) : el(nombre(b))}`);
    /* La cámara se acerca un momento al arco. */
    if (bien && !calma() && !ctx.demo) { const [x, y] = PX(P.x, P.y);
      /* El recorte deja el acercamiento dentro del marco: no pisa el marcador ni los botones. */
      const z = 1 - 1 / 1.09, i = x / cv.width, j = y / cv.height; cv.style.setProperty("--rec", `inset(${[j, 1 - i, 1 - j, i].map(k => (k * z * 100).toFixed(2) + "%").join(" ")} round ${cv.style.borderRadius})`);
      cv.style.transformOrigin = `${x / cv.width * 100}% ${y / cv.height * 100}%`; cv.classList.remove("cerca"); void cv.offsetWidth; cv.classList.add("cerca"); }
    pintaHud(true);
  }
  function acaba() {
    const u = anim && anim.u; anim = null; vis = null; marcador = est.goles.slice(); quitaCartel();
    pinta(); pide(); suenaFin(); if (u && u.pase >= 0) avisaPase(u); else if (est.fase === "jugando" && mio() && !ctx.local) suena("turno");
    if (ctx.listo) ctx.listo();
  }
  /* El pase logrado se anuncia: si no, nadie entiende por qué sigue tirando. */
  function avisaPase(u) {
    if (est.fase !== "jugando" || est.ultima !== u || !(u.pase >= 0)) return;
    const q = est.mesa.q[u.pase]; if (!calma()) for (const t of [0, -0.12]) humo.push({ x: q.x, y: q.y, f: 1.5, t, oro: 1 });
    if (!ctx.demo) { suena("pase"); cartel("¡Pase!", ctx.local && !est.dos || est.turno === ctx.uid ? "Tira de nuevo" : `Tira ${el(quien(est.turno))}`, true); }
  }
  /* Cómo fue el gol, si tuvo algo especial; si no, uno distinto cada vez. */
  function loa(u) {
    const h = est.hist[est.hist.length - 1] || {};
    return h.pases === 2 ? "¡Qué jugada, dos pases!" : h.palo ? "¡Palo y adentro!" : h.i % 6 === 0 ? "¡De arquero!" : h.banda ? "¡De rebote!" : h.pases ? "¡Pase y gol!" : ["¡Golazo tuyo!", "¡Imparable!", "¡Adentro!", "¡Qué puntería!"][est.hist.length % 4];
  }
  /* Al terminar en una sala, el cartel del sitio lleva las tapas, el marcador
     y los números del partido. */
  function vistaFin(caja) {
    const d = caja.querySelector(".jg-fin"), cara = d && d.querySelector(".jg-fin-cara"); if (!cara || !est || !est.goles) return;
    const k = kits(), a = lado(), g = est.ganador, gb = !g ? -1 : g === "eq:a" ? 0 : g === "eq:b" ? 1 : est.bando[g], t = d.querySelector(".jg-fin-t"), dt = est.datos;
    d.classList.add("tp-fin"); cara.before(t); if (gane()) { t.classList.add("tp-letra"); tpLetra(t); }
    cara.innerHTML = `<div class="tp-duelo">${[a, 1 - a].map(b => `<div class="${b === gb ? "gan" : ""}"><canvas></canvas><b>${k[b].n}</b><small translate="no">${esc(nombre(b))}</small></div>`).join(`<strong>${est.goles[a]}<i>–</i>${est.goles[1 - a]}</strong>`)}</div>`;
    cara.querySelectorAll("canvas").forEach((c, i) => copia(c, icono(k[i ? 1 - a : a])));
    const m = d.querySelector(".jg-fin-marca"); if (m) m.remove();
    const fila = (n, c) => `<li><b>${dt[a][c]}</b><span>${n}</span><b>${dt[1 - a][c]}</b></li>`, ul = document.createElement("ul"); ul.className = "tp-datos";
    ul.innerHTML = fila("Tiros", "tiros") + fila("Tocaron la pelota", "toques") + fila("Pases", "pases") + fila("Al palo", "palos");
    d.querySelector(".jg-fin-btns").before(ul);
  }
  let finSono = false;
  function suenaFin() { if (finSono || anim || est.fase !== "fin") return; finSono = true; suena(mirando || ctx.local || gane() ? "gana" : "pierde"); }
  const ocupado = () => !!anim;

  function cartel(t, s, chico, mas = "") {
    quitaCartel(true);
    const c = document.createElement("div");
    c.className = "tp-cartel " + mas + (chico ? " chico" : "");
    c.innerHTML = `<b class="tp-letra${chico || mas ? " blanca" : ""}">${esc(t)}</b>${s ? `<span class="tp-letra blanca" translate="no">${esc(s)}</span>` : ""}`;
    c.querySelectorAll(".tp-letra").forEach(tpLetra);
    raiz.querySelector(".tp-escena").appendChild(c);
    if (mas) tpCabe(c.firstChild, cv.offsetWidth * 0.86);
    if (chico && s) { const [x, y] = c.children, w = cv.offsetWidth * 0.94 - 10, t = x.offsetWidth + y.offsetWidth; if (t > w) for (const z of [x, y]) z.style.fontSize = parseFloat(getComputedStyle(z).fontSize) * w / t * 0.97 + "px"; }
    if (chico) cartelT = setTimeout(quitaCartel, 1100);
  }
  function quitaCartel(ya) {
    clearTimeout(cartelT);
    const c = raiz && raiz.querySelector(".tp-cartel:not(.sale)");
    if (!c) return;
    if (ya === true) c.remove(); else { c.classList.add("sale"); setTimeout(() => c.remove(), 260); }
  }

  /* ---------- dibujo ---------- */
  function dibuja(t) {
    if (!g || !tam) return;
    preparaCapas();
    const m = mesa(), id = () => g.setTransform(1, 0, 0, 1, 0, 0);
    id(); g.clearRect(0, 0, cv.width, cv.height);
    if (sacude) g.setTransform(1, 0, 0, 1, Math.sin(t * 71) * sacude * 5 * dpr, Math.cos(t * 83) * sacude * 5 * dpr);
    g.drawImage(capas.cancha, 0, 0);
    const mia = puede(), b0 = mio() ? est.bando[est.turno] * 6 : -1, ap = apunte();
    /* Las mías laten cuando me toca: cuáles se pueden mover se ve sin leer. */
    if (mia && sel < 0) {
      const k = calma() ? 0.6 : 0.5 + 0.5 * Math.sin(t * 4.2);
      for (let i = b0; i < b0 + 6; i++) { const q = m.q[i], [x, y] = PX(q.x, q.y); g.beginPath(); g.arc(x, y, (tpRadio(i) + 7 + k * 5) * E, 0, TAU); const en = i === encima; g.lineWidth = (en ? 8 : 4) * E; g.strokeStyle = en ? "#ffe14a" : `rgba(255,255,255,${0.45 + 0.4 * k})`; g.stroke(); }
    }
    for (let i = 0; i < 13; i++) { const q = m.q[i], s = capas.sombra[i === 12 ? 2 : i % 6 ? 1 : 0], [x, y] = PX(q.x, q.y); g.drawImage(s, x - s.width / 2 + 3 * E, y - s.height / 2 + 7 * E); }
    if (ap && sel >= 0) pintaApunte(m, ap);
    /* La estela de la pelota, solo cuando va rápido, y el pasto que salta. */
    for (let i = 1; i < estela.length; i++) { const a = estela[i - 1], b = estela[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 5) continue; const [x0, y0] = PX(a[0], a[1]), [x1, y1] = PX(b[0], b[1]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineCap = "round"; g.lineWidth = TP.RP * 1.7 * E * i / estela.length; g.strokeStyle = `rgba(255,255,255,${0.26 * i / estela.length})`; g.stroke(); }
    for (const c of pasto) { const [x, y] = PX(c.x, c.y); g.save(); g.translate(x, y); g.rotate(c.g + c.t * 5); g.globalAlpha = 1 - c.t / 0.6; g.fillStyle = "#8fe07a"; g.fillRect(-5 * E, -1.5 * E, 10 * E, 3 * E); g.restore(); }
    { const [x, y] = PX(m.q[12].x, m.q[12].y); pintaBola(g, x, y, TP.RP * E, bola); }
    for (let i = 0; i < 12; i++) {
      const q = m.q[i], c = capas.tapa[i < 6 ? 0 : 1][i % 6 ? 1 : 0], l = capas.brillo[i % 6 ? 1 : 0];
      let [x, y] = PX(q.x, q.y);
      /* La tapa se echa un poco atrás mientras se estira el tiro. */
      const tiro = anim && anim.fase === "apunta" && anim.u.tiro.i === i ? { ...anim.u.tiro, k: Math.sin(Math.min(1, anim.t / T_APUNTA / 0.8) * Math.PI / 2) * (anim.t > T_APUNTA * 0.8 ? (T_APUNTA - anim.t) / (T_APUNTA * 0.2) : 1) } : ap && sel === i ? { ...ap, k: 1 } : null;
      if (tiro) { const h = 15 * tiro.f * tiro.k; x -= (T[0] * tiro.dx + T[2] * tiro.dy) * h; y -= (T[1] * tiro.dx + T[3] * tiro.dy) * h; }
      g.save(); g.translate(x, y); g.rotate(ang[i]); g.drawImage(c, -c.width / 2, -c.height / 2); g.restore();
      g.drawImage(l, x - l.width / 2, y - l.height / 2);
      if (sel === i && mia && !ap) { g.beginPath(); g.arc(x, y, (tpRadio(i) + 6) * E, 0, TAU); g.lineWidth = 5 * E; g.strokeStyle = "#ffe14a"; g.stroke(); }
    }
    if (tec && mia) for (let i = 0; i < 6; i++) { const q = m.q[b0 + i], [x, y] = PX(q.x, q.y), R = tpRadio(i) * E; g.beginPath(); g.arc(x + R * 0.72, y - R * 0.72, 17 * E, 0, TAU); g.fillStyle = "#0c2415"; g.fill(); g.fillStyle = "#fff"; g.font = `700 ${24 * E}px system-ui,sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(i + 1, x + R * 0.72, y - R * 0.7); }
    if (anim && anim.fase === "apunta" && !anim.propio) { const tt = anim.u.tiro, q = m.q[tt.i]; flecha(q, tt.dx, tt.dy, tt.f * Math.min(1, anim.t / (T_APUNTA * 0.7)), tpRadio(tt.i)); }
    pintaRedes(g, T, red); if (!sacude) id();
    for (const c of humo) { if (c.t < 0) continue; const [x, y] = PX(c.x, c.y), k = c.t / 0.35; g.beginPath(); g.arc(x, y, (10 + 46 * k * c.f) * E, 0, TAU); g.lineWidth = (1 - k) * 7 * E; g.strokeStyle = `rgba(${c.oro ? "255,225,74" : "255,255,255"},${(1 - k) * 0.8})`; g.stroke(); }
    id();
    /* El arco del gol se enciende un momento. */
    if (destello && red) { const [x, y] = PX(red.b === 0 ? TP.L : 0, TP.W / 2), l = g.createRadialGradient(x, y, 0, x, y, 640 * E); l.addColorStop(0, `rgba(255,248,205,${0.8 * destello})`); l.addColorStop(1, "rgba(255,248,205,0)"); g.fillStyle = l; g.fillRect(0, 0, cv.width, cv.height); }
    for (const c of papel) { g.save(); g.translate(c.x, c.y); g.rotate(c.g + c.t * 7); g.globalAlpha = Math.max(0, Math.min(1, (2 - c.t) * 2)); g.fillStyle = c.c; g.fillRect(-c.w / 2, -c.w / 4 * Math.abs(Math.cos(c.t * 9)), c.w, c.w / 2); g.restore(); }
    /* La goma: de donde se apoyó el dedo hasta donde va. */
    if (tira && ap && tira.dedo) {
      const [x0, y0, x1, y1] = [tira.x0 * dpr, tira.y0 * dpr, tira.x * dpr, tira.y * dpr];
      g.beginPath(); g.arc(x0, y0, 12 * dpr, 0, TAU); g.lineWidth = 2 * dpr; g.strokeStyle = "#ffffffb0"; g.stroke();
      g.setLineDash([5 * dpr, 6 * dpr]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]);
    }
  }
  function flecha(q, dx, dy, f, r) {
    const largo = 60 + 190 * f, [x, y] = PX(q.x, q.y), a = Math.atan2(T[1] * dx + T[3] * dy, T[0] * dx + T[2] * dy);
    g.save(); g.translate(x, y); g.rotate(a); g.scale(E, E);
    const i = r + 8, h = 9 + 11 * f;
    g.beginPath(); g.moveTo(i, -h * 0.45); g.lineTo(i + largo - 34, -h * 0.8); g.lineTo(i + largo - 34, -h * 1.9); g.lineTo(i + largo, 0); g.lineTo(i + largo - 34, h * 1.9); g.lineTo(i + largo - 34, h * 0.8); g.lineTo(i, h * 0.45); g.closePath();
    /* Blanca: «sale para allá». La de color, hacia atrás, es la del dedo. */
    g.fillStyle = "#fff"; g.lineJoin = "round"; g.lineWidth = 7; g.strokeStyle = "#0c2415c9"; g.stroke(); g.fill(); g.restore();
  }
  function goma(q, ap, r) {
    const [x, y] = PX(q.x, q.y), a = Math.atan2(T[1] * ap.dx + T[3] * ap.dy, T[0] * ap.dx + T[2] * ap.dy), L = 30 + 95 * ap.f;
    g.save(); g.translate(x, y); g.rotate(a); g.scale(E, E);
    /* Una flechita hacia atrás: hacia dónde se arrastra. Crece con la fuerza;
       para dónde sale la tapa lo dice la línea de puntos de adelante. */
    const i = -r - 24, p = i - 14 - L, h = 7 + 4 * ap.f, c = p + 30 + 8 * ap.f;
    g.beginPath(); g.moveTo(i, -h * 0.5); g.lineTo(c, -h); g.lineTo(c, -h * 2.5); g.lineTo(p, 0); g.lineTo(c, h * 2.5); g.lineTo(c, h); g.lineTo(i, h * 0.5); g.closePath();
    g.lineJoin = "round"; g.lineWidth = 8; g.strokeStyle = "#0c2415c9"; g.stroke(); g.fillStyle = colorF(ap.f); g.fill(); g.restore();
  }
  /* La guía corre la misma física que el tiro, así que no miente: sigue a la
     tapa hasta lo primero que toca (o un trecho después de una banda) y a
     lo tocado un trecho corto. El resto es puntería. */
  let guia = null;
  function traza(m, ap) {
    const k = [est.movs, sel, ap.dx, ap.dy, ap.f].join();
    if (guia && guia.k === k) return guia;
    const c = tpClona(m), S = c.q[sel], tapa = [[S.x, S.y]], otro = [], resto = [];
    /* `ctx.guiaLarga`: en Fácil la guía sigue un trozo más a la pelota. */
    let pase = -1, choque = null, o = -1, banda = 0, corta = false, queda = 170, largo = 0; const gl = ctx.guiaLarga ? 1.8 : 1;
    const ev = (q, i, j) => {
      if (q === "gol" || corta) return;
      if (o < 0) { if (i === sel || j === sel) { if (q === "tapa" || q === "pelota") { o = i === sel ? j : i; choque = [S.x, S.y]; otro.push([c.q[o].x, c.q[o].y]); resto.push([S.x, S.y]); largo = o === 12 ? (90 + 230 * ap.f) * gl : 50 + 90 * ap.f; } else if (banda++) corta = true; } }
      else if (i === o || j === o) corta = true;
    };
    tpGolpe(c, { i: sel, dx: ap.dx, dy: ap.dy, f: ap.f });
    for (let n = 1; n < 900 && !corta; n++) {
      const x = S.x, y = S.y, B = o >= 0 ? c.q[o] : null, bx = B && B.x, by = B && B.y;
      const sigue = tpPaso(c, ev);
      if (o < 0) { if (banda) { queda -= Math.hypot(S.x - x, S.y - y); if (queda < 0) corta = true; } if (n % 3 === 0 || banda) tapa.push([S.x, S.y]); }
      else if (B) { largo -= Math.hypot(B.x - bx, B.y - by); if (n % 2 === 0) { otro.push([B.x, B.y]); if (resto.length < 40 && Math.hypot(S.x - choque[0], S.y - choque[1]) < 95) resto.push([S.x, S.y]); } if (largo < 0) corta = true; }
      if (!sigue) break;
    }
    if (choque) tapa.push(choque);
    /* El aviso de pase sale del tiro entero, no del trozo que se dibuja: con
       el trozo uno de cada cuatro avisos era falso y la mitad faltaba. */
    if (!est.saque && est.pases < TP_PASES) { const z = tpClona(m); pase = tpSimula(z, { i: sel, dx: +ap.dx.toFixed(5), dy: +ap.dy.toFixed(5), f: +ap.f.toFixed(3) }).pase; if (z.gol >= 0) pase = -1; }
    return (guia = { k, tapa, fin: choque || banda ? null : [S.x, S.y], choque, otro, resto, o, pase, donde: pase >= 0 ? [m.q[pase].x, m.q[pase].y] : null });
  }
  /* La guía: por dónde va la tapa, qué toca primero y hacia dónde sale lo
     tocado. Es ayuda de puntería; el resultado lo dice la simulación. */
  function pintaApunte(m, ap) {
    const q = m.q[sel], r = tpRadio(sel);
    if (est.guia) {
      const { tapa, fin, choque, otro, resto, o, pase, donde: pq } = traza(m, ap), linea = (ps, col, an, raya) => {
        if (ps.length < 2) return;
        g.lineCap = g.lineJoin = "round"; g.lineWidth = an * E; g.strokeStyle = col; g.setLineDash(raya ? [3 * E, 14 * E] : []);
        g.beginPath(); for (const [a, b] of ps) g.lineTo(...PX(a, b)); g.stroke(); g.setLineDash([]);
      };
      linea(tapa, "#ffffffd0", 5, true); linea(resto, "#ffffff80", 4, true);
      if (choque || fin) { const [x, y] = PX(...(choque || fin)); g.beginPath(); g.arc(x, y, r * E, 0, TAU); g.fillStyle = "#ffffff26"; g.fill(); g.lineWidth = 3 * E; g.strokeStyle = "#ffffffd0"; g.stroke(); }
      /* Hay una tuya en el camino: la recibe y sigues tirando. */
      if (pase >= 0) { const [x, y] = PX(...pq); g.beginPath(); g.arc(x, y, (tpRadio(pase) + 13) * E, 0, TAU); g.lineWidth = 12 * E; g.strokeStyle = "#0c2415a0"; g.stroke(); g.lineWidth = 7 * E; g.strokeStyle = "#ffe14a"; g.stroke(); }
      if (o >= 0 && otro.length > 1) {
        const col = o === 12 ? "#ffe14a" : "#ffffffb0", n = otro.length, [ax, ay] = PX(...otro[Math.max(0, n - 4)]), [bx, by] = PX(...otro[n - 1]);
        linea(otro, col, 6);
        g.save(); g.translate(bx, by); g.rotate(Math.atan2(by - ay, bx - ax)); g.scale(E, E); g.beginPath(); g.moveTo(20, 0); g.lineTo(-6, -13); g.lineTo(-6, 13); g.closePath(); g.fillStyle = col; g.fill(); g.restore();
      }
    }
    /* Con guía la flecha va detrás de la tapa, donde se estira: delante taparía la pelota. */
    if (est.guia) goma(q, ap, r); else flecha(q, ap.dx, ap.dy, ap.f, r);
    /* La fuerza es un aro que se va llenando alrededor de la tapa. */
    const [x, y] = PX(q.x, q.y), R = (r + 19) * E, de = Math.atan2(T[1] * ap.dx + T[3] * ap.dy, T[0] * ap.dx + T[2] * ap.dy), m2 = Math.PI * ap.f;
    g.lineCap = "round"; g.beginPath(); g.arc(x, y, R, 0, TAU); g.lineWidth = 11 * E; g.strokeStyle = "#0c241599"; g.stroke();
    if (est.saque) for (const z of [-1, 1]) { const w = de + Math.PI + z * (Math.PI * TP_SAQUE + 0.09); g.beginPath(); g.moveTo(x + Math.cos(w) * R * 0.86, y + Math.sin(w) * R * 0.86); g.lineTo(x + Math.cos(w) * R * 1.14, y + Math.sin(w) * R * 1.14); g.lineWidth = 5 * E; g.strokeStyle = "#fff"; g.stroke(); }
    g.beginPath(); g.arc(x, y, R, de + Math.PI - m2, de + Math.PI + m2); g.lineWidth = 7 * E; g.strokeStyle = colorF(ap.f); g.stroke();
  }

  /* ---------- apuntar ---------- */
  const recorrido = () => { const r = cv.getBoundingClientRect(); return Math.max(95, Math.min(190, Math.min(r.width, r.height) * 0.36)); };
  function apunte() {
    if (!puede() || sel < 0) return null;
    if (tec) return tec.f >= TP_MINIMA ? { dx: tec.dx, dy: tec.dy, f: tec.f } : null;
    if (!tira) return null;
    const x = tira.x0 - tira.x, y = tira.y0 - tira.y, d = Math.hypot(x, y);
    if (d < 15) return null;
    /* Cerca del borde de la pantalla el dedo no tiene lugar: la fuerza completa
       llega con el espacio que hay hacia ese lado. */
    const m = cv.getBoundingClientRect(), X = m.left + tira.x0, Y = m.top + tira.y0, ux = -x / d, uy = -y / d;
    const sx = ux < -0.01 ? X / -ux : ux > 0.01 ? (innerWidth - X) / ux : 1e4, sy = uy < -0.01 ? Y / -uy : uy > 0.01 ? (innerHeight - Y) / uy : 1e4;
    const f = Math.min(est.saque ? TP_SAQUE : 1, TP_MINIMA + (1 - TP_MINIMA) * (d - 12) / Math.max(42, Math.min(recorrido(), Math.min(sx, sy) - 22)));
    const [gx, gy] = GX(Math.cos(tira.dir), Math.sin(tira.dir)), l = Math.hypot(gx, gy);
    return { dx: gx / l, dy: gy / l, f };
  }
  const donde = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function baja(e) {
    if (raiz.querySelector(".tp-cartel.chico")) quitaCartel();
    raiz.classList.remove("tab");
    /* Un toque salta el festejo. */
    if (anim && anim.fase === "festeja" && anim.t > 0.5) { anim.t = T_CARTEL; return; }
    if (e.button > 0 || e.target.closest(".tp-hoja")) return;
    /* Apretar un instante antes del turno también vale: se guarda y parte solo. */
    if (!puede() && !tira && !mirando && !hoja && est && est.fase === "jugando" && est.etapa === "juego") { pre = { id: e.pointerId, tipo: e.pointerType, de: [e.clientX, e.clientY], en: [e.clientX, e.clientY] }; return; }
    if (!puede() || tira) return;
    const [x, y] = donde(e), b = est.bando[est.turno] * 6, tacto = e.pointerType !== "mouse";
    let mejor = -1, dm = 1e9;
    for (let i = b; i < b + 6; i++) { const q = est.mesa.q[i], [qx, qy] = PX(q.x, q.y), d = Math.hypot(qx / dpr - x, qy / dpr - y) - tpRadio(i) * E / dpr; if (d < dm) { dm = d; mejor = i; } }
    if (dm < (tacto ? 15 : 6)) { if (sel !== mejor) suena("elige"); sel = mejor; }
    else if (sel < 0) { estado("Primero toca una de tus tapas, las del borde blanco.", true); return; }
    e.preventDefault(); cv.focus({ preventScroll: true });
    try { esc0.setPointerCapture(e.pointerId); } catch (x2) { /* nada */ }
    aviso = 0; tec = null; tira = { id: e.pointerId, x0: x, y0: y, x, y, dedo: tacto, hist: [] };
    cv.classList.add("tira"); pinta(); pide();
  }
  let pre = null, encima = -1;
  function adelanta() {
    if (!pre || tira || !puede()) return;
    const q = pre, ev = p => ({ pointerId: q.id, pointerType: q.tipo, button: 0, target: cv, clientX: p[0], clientY: p[1], timeStamp: performance.now(), preventDefault() {} }); pre = null;
    baja(ev(q.de)); if (tira) mueve(ev(q.en));
  }
  function mueve(e) {
    if (pre && e.pointerId === pre.id) pre.en = [e.clientX, e.clientY];
    if (!tira && e.pointerType === "mouse") {
      let h = -1; if (puede()) { const [x, y] = donde(e), b = est.bando[est.turno] * 6; for (let i = b; i < b + 6; i++) { const q = est.mesa.q[i], [qx, qy] = PX(q.x, q.y); if (Math.hypot(qx / dpr - x, qy / dpr - y) - tpRadio(i) * E / dpr < 6) h = i; } }
      if (h !== encima) { encima = h; pide(); } return;
    }
    if (!tira || e.pointerId !== tira.id) return;
    [tira.x, tira.y] = donde(e);
    afina(e.timeStamp);
    { const a = apunte(), n = a ? Math.floor(a.f * 12) : 0; if (n !== tira.n) { if (n > (tira.n || 0)) suena("tensa", n / 12); tira.n = n; } }
    tira.hist.push([e.timeStamp, tira.x, tira.y, tira.dir]); if (tira.hist.length > 24) tira.hist.shift();
    pide();
  }
  /* El pulso fino: moviendo lento, el tiro gira un tercio de lo que gira el
     dedo (en un teléfono un píxel era medio grado). Nunca se separa más de
     tres grados del dedo, y al moverse rápido lo alcanza. */
  function afina(t) {
    const x = tira.x0 - tira.x, y = tira.y0 - tira.y, d = Math.hypot(x, y), raw = Math.atan2(y, x), corto = a => a - TAU * Math.round(a / TAU);
    /* Sin muestra reciente vale la última, con su tiempo de verdad: el que
       apunta despacio las manda separadas, y era justo a quien no se ayudaba. */
    const ant = tira.hist.filter(q => q[0] < t), h = ant.find(q => t - q[0] < 90) || ant[ant.length - 1], v = h && t > h[0] ? Math.hypot(tira.x - h[1], tira.y - h[2]) / (t - h[0]) * 1000 : 999;
    if (d < 34 || tira.raw === undefined) tira.dir = raw;
    else {
      const k = Math.min(1, Math.max(0, (v - 50) / 200));
      tira.dir += corto(raw - tira.raw) * (0.33 + 0.67 * k);
      let e = corto(raw - tira.dir); const m = 0.052 * (1 - k);
      if (e > m) tira.dir = raw - m; else if (e < -m) tira.dir = raw + m;
    }
    tira.raw = raw;
  }
  function suelta(e) {
    pre = null;
    if (!tira || e.pointerId !== tira.id) return;
    /* Al levantar el dedo el punto puede saltar un par de píxeles: solo eso se
       deshace. Lo que se ve es lo que se tira. */
    if (tira.dedo) { const h = tira.hist.filter(x => e.timeStamp - x[0] > 22).pop(); if (h && Math.hypot(h[1] - tira.x, h[2] - tira.y) < 3) { tira.x = h[1]; tira.y = h[2]; if (h[3] !== undefined) tira.dir = h[3]; } }
    const a = apunte();
    cv.classList.remove("tira"); tira = null; if (debe) ajusta();
    if (a) dispara(a); else { pinta(); pide(); }
  }
  function cancela() { pre = null; if (!tira && !tec) return; tira = tec = null; cv && cv.classList.remove("tira"); if (debe) ajusta(); pinta(); pide(); }

  async function dispara(a) {
    if (!puede() || sel < 0) return;
    enviando = true;
    const l = Math.hypot(a.dx, a.dy), clave = claveTurno;
    const j = { t: "tiro", uid: est.turno, i: sel % 6, dx: +(a.dx / l).toFixed(5), dy: +(a.dy / l).toFixed(5), f: +a.f.toFixed(3), at: ahora() };
    let ok = false;
    try { ok = await jugar(j); } catch (e) { ok = false; }
    enviando = false;
    if (muerto) return;
    if (!ok && clave === claveTurno && mio()) estado("No se pudo enviar el tiro. Prueba otra vez.", true);
    pide();
  }

  function tecla(e) {
    if (e.key === "Escape" && hoja) { cierraHoja(); return; }
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !puede()) return;
    const a = document.activeElement;
    /* Con un botón enfocado, Espacio y Enter son del botón; lo demás es de la cancha. */
    if (a && a !== cv && a !== document.body && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable || /^(BUTTON|A)$/.test(a.tagName) && /^( |Enter)$/.test(e.key))) return;
    if (document.querySelector(".jg-fin-capa")) return;
    const b = est.bando[est.turno] * 6, k = e.key, elige = i => { sel = b + (i + 6) % 6; tira = null; suena("elige"); const q = est.mesa.q[sel], P = est.mesa.q[12], l = Math.hypot(P.x - q.x, P.y - q.y) || 1; tec = { dx: (P.x - q.x) / l, dy: (P.y - q.y) / l, f: est.saque ? TP_SAQUE : 0.6 }; };
    if (k >= "1" && k <= "6") elige(Number(k) - 1);
    else if (k === "Escape") { sel = -1; cancela(); }
    else if (/^Arrow/.test(k) || k === " " || k === "Enter" || k === "q" || k === "e") {
      if (!tec) elige(sel >= 0 ? sel - b : 5);
      else if (k === " " || k === "Enter") { if (e.repeat) return; dispara({ ...tec }); }
      else if (k === "q" || k === "e") elige(sel - b + (k === "e" ? 1 : -1));
      else if (k === "ArrowUp" || k === "ArrowDown") tec.f = Math.max(TP_MINIMA, Math.min(est.saque ? TP_SAQUE : 1, tec.f + (k === "ArrowUp" ? 0.03 : -0.03)));
      else { const n = (k === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 0.004 : e.repeat ? 0.035 : 0.014), c = Math.cos(n), s = Math.sin(n); [tec.dx, tec.dy] = [tec.dx * c - tec.dy * s, tec.dx * s + tec.dy * c]; }
    } else return;
    e.preventDefault(); cv.focus({ preventScroll: true }); pinta(); pide();
  }
  /* Las listas se recorren con las flechas y se saltan con un solo Tab. */
  function flechas(e) {
    if (e.key === "Tab") raiz.classList.add("tab");
    const b = e.target.closest("[role=radio],[role=tab]"), n = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 2, ArrowUp: -2, Home: -999, End: 999 }[e.key];
    if (!b || !n) return;
    const todos = [...b.parentElement.children], i = todos.indexOf(b), fila = todos.filter(x => x.offsetTop === todos[0].offsetTop).length;
    const k = Math.max(0, Math.min(todos.length - 1, i + (Math.abs(n) === 2 ? n / 2 * fila : n))), t = todos[k];
    e.preventDefault(); e.stopPropagation();
    if (t === b) return;
    if (hoja) { t.focus(); return; }
    const c = ["e", "f", "grupo"].find(x => t.dataset[x] !== undefined), v = t.dataset[c]; t.click();
    const q = raiz.querySelector(`.tp-ali [data-${c}="${v}"]`); if (q) { q.focus({ preventScroll: true }); if (c === "e") q.scrollIntoView({ block: "nearest" }); }
  }

  /* ---------- la alineación y el cambio de formación ---------- */
  const botonForma = (i, on, color) => `<button type="button" class="tp-op" role="radio" aria-checked="${on}" data-f="${i}">${miniForma(i, color)}<span>${TP_FORMAS[i].n}</span><small>${TP_FORMAS[i].t}</small></button>`;
  let busca = "";
  function pintaAlinea() {
    const u = yo(), b = est.bando[u], manda = ctx.local || jefe(u), listo = b === undefined || !!est.listo[b], nada = mirando || b === undefined, caja = raiz.querySelector(".tp-ali");
    /* En pareja y por internet: el jefe elige el país, su compañero la formación. */
    const reparte = est.dos && !ctx.local && !nada, pone = !reparte || manda, forma = !reparte || !manda, socio = reparte ? quien(est.bandos[b].find(x => x !== u && !est.fuera[x]) || "") : "";
    const otro = b === undefined ? 0 : 1 - b, f = [u, listo, manda, socio, est.fase, est.listo.map(Boolean), est.dos && est.bandos.join("/")].join();
    const viva = est.equipo.join() + est.forma.join();
    if (firmas.ali === f) { if (firmas.viva !== viva) { firmas.viva = viva; if (est.dos) enVivo(); } return; }
    firmas.ali = f; firmas.viva = viva;
    const solo = est.fase === "espera";
    /* En pareja: quién va con quién, y quién elige. */
    const parejas = !est.dos ? "" : `<div class="tp-parejas">${[0, 1].map(k => `<div class="${k === b ? "mia" : ""}"><canvas data-pk="${k}"></canvas><p>${[0, 1].map(i => { const x = est.bandos[k][i]; return `<span translate="no">${x ? esc(ctx.local ? quienC(x) : quien(x)) : "…"}</span>`; }).join("<i>+</i>")}</p><small>${est.listo[k] ? "Listos" : est.asientos[k] && !solo ? `<span translate="no">${esc(quien(est.asientos[k]))}</span> elige el país` : "Faltan jugadores"}</small></div>`).join("<em>vs</em>")}</div>`;
    const titulo = ctx.local ? `<span translate="no">${esc(nombreHud(b))}</span>, arma tu equipo` : listo ? "Falta poco" : reparte ? (manda ? "Elige el país" : "Elige la formación") : "Arma tu equipo", no = listo ? "disabled" : "";
    const sub = mirando ? "Están eligiendo sus equipos." : reparte && !manda && !listo ? `<span translate="no">${esc(quien(est.asientos[b]))}</span> elige el país y tú la formación. Se turnan los tiros con las mismas seis tapas.` : reparte && !listo && !solo ? `<span translate="no">${esc(socio)}</span> elige la formación. Se turnan los tiros con las mismas seis tapas.` : solo ? (est.dos ? "Elige mientras llegan los demás: el partido parte cuando estén los cuatro." : "Elige mientras llega tu rival: el partido parte cuando los dos estén listos.") : listo ? `¡Listo! Esperando a <span translate="no">${esc(nombre(otro))}</span>…` : est.listo[otro] && !ctx.local ? `<span translate="no">${esc(nombre(otro))}</span> ya está. Falta que elijas tú.` : "La formación se puede cambiar después de cada gol.";
    caja.classList.toggle("dos", !!est.dos);
    caja.innerHTML = `<h3>${titulo}</h3>${parejas}${nada ? "" : `
      <div class="tp-cols${pone ? "" : " solof"}${forma ? "" : " sinf"}">${pone ? `<div class="tp-pais"><div class="tp-elegido"><canvas></canvas><div><b></b><small></small></div><label><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13L18 18"/></svg><input type="search" placeholder="Buscar" aria-label="Buscar un país entre ${TP_EQUIPOS.length}" autocomplete="off" enterkeyhint="search" ${no}></label><button type="button" class="tp-b" data-azar title="Un país al azar" aria-label="Un país al azar" ${no}>${DADO}<span>Al azar</span></button></div>
      <div class="tp-tabs" role="tablist" aria-label="Continentes">${GRUPOS.map(x => `<button type="button" role="tab" data-grupo="${x}">${x}</button>`).join("")}</div><div class="tp-eqs" role="radiogroup" aria-label="Tu equipo"></div></div>` : ""}
      <div><h4 id="tpFos">${forma ? "Tu formación" : `Formación de <span translate="no">${esc(socio)}</span>`}: <span class="tp-foq"></span></h4>${forma ? `<div class="tp-fos" role="radiogroup" aria-labelledby="tpFos"></div>` : ""}<div class="tp-previa" aria-hidden="true"><canvas></canvas></div></div></div>`}
      <div class="tp-ali-pie">${nada || !manda ? "" : `<button type="button" class="tp-b tp-prim" data-listo ${listo || solo ? "disabled" : ""}>${solo ? (est.dos ? "Esperando a los demás…" : "Esperando al rival…") : listo ? "¡Listo!" : "¡A la cancha!"}</button>`}<p aria-live="polite">${sub}<span class="tp-al-seg"></span></p></div>`;
    if (est.dos) enVivo();
    if (ctx.llave) { const l = document.createElement("div"); l.className = "tp-copa"; caja.querySelector("h3").after(l); ctx.llave(l); }
    if (nada) return;
    if (!pone) { marca(); return; }
    const inp = caja.querySelector("input"); inp.value = busca;
    inp.addEventListener("input", () => { busca = inp.value; pintaPaises(true); });
    inp.addEventListener("keydown", e => { if (e.key === "Enter") { const p1 = caja.querySelector(".tp-eqs [data-e]"); if (p1) p1.click(); inp.blur(); } });
    pintaPaises(true);
    if (conRaton() && !listo && !ctx.demo) { const m = caja.querySelector(".tp-eqs [aria-checked=true]"); if (m && (document.activeElement === document.body || !document.activeElement || !document.activeElement.offsetParent)) m.focus({ preventScroll: true }); }
  }
  /* Los países del continente abierto o, si se escribió algo, los que calzan
     en cualquiera (sin tildes, y también por su nombre en otro idioma). */
  /* Lo que va eligiendo el resto, mientras lo elige. */
  function enVivo() {
    raiz.querySelectorAll(".tp-ali [data-pk]").forEach(c => { const k = Number(c.dataset.pk); copia(c, icono(TP_EQUIPOS[k === est.bando[yo()] && jefe(yo()) && !est.listo[k] ? elec.e : est.equipo[k]])); });
    if (!mirando && est.bando[yo()] !== undefined) marca();
  }
  let muestraT = 0;
  const muestraPais = () => { if (!est.dos || ctx.local || est.fase !== "jugando") return; clearTimeout(muestraT); muestraT = setTimeout(() => { if (!muerto && est.etapa === "alinea" && !est.listo[est.bando[ctx.uid]] && est.equipo[est.bando[ctx.uid]] !== elec.e) jugar({ t: "pais", uid: ctx.uid, e: elec.e, at: ahora() }).catch(() => {}); }, 500); };
  function pintaPaises(ver) {
    const caja = raiz.querySelector(".tp-eqs"), q = llano(busca), no = est.listo[est.bando[yo()]] ? "disabled" : "";
    if (!caja) return;
    const los = TP_EQUIPOS.map((x, i) => i).filter(i => (q ? alias(TP_EQUIPOS[i]).some(n => n.startsWith(q) || n.includes(" " + q)) || q.length > 2 && alias(TP_EQUIPOS[i]).some(n => n.includes(q)) : grupoDe(i) === grupo));
    caja.innerHTML = los.map(i => `<button type="button" class="tp-op${/[^ -]{10}/.test(TP_EQUIPOS[i].n) ? " larga" : ""}${/[^ -]{13}/.test(TP_EQUIPOS[i].n) ? " muy" : ""}" role="radio" data-e="${i}" ${no}><canvas></canvas><span>${pais(TP_EQUIPOS[i])}</span></button>`).join("") || `<p>Ningún país con «<span translate="no">${esc(busca)}</span>».</p>`;
    caja.querySelectorAll("canvas").forEach(c => copia(c, icono(TP_EQUIPOS[c.parentElement.dataset.e])));
    raiz.querySelectorAll("[data-grupo]").forEach(b => b.setAttribute("aria-selected", String(!q && b.dataset.grupo === grupo)));
    marca();
    const m = caja.querySelector("[aria-checked=true]");
    caja.scrollTop = ver && m && !q ? Math.max(0, m.offsetTop - caja.offsetTop - caja.clientHeight / 2 + m.offsetHeight / 2) : 0;
  }
  /* Lo elegido: se cambia en su sitio, sin rehacer la lista (perdería el
     lugar donde uno iba bajando). */
  function marca() {
    const b = est.bando[yo()], reparte = est.dos && !ctx.local, manda = !reparte || jefe(ctx.uid), q = s => raiz.querySelector(".tp-ali " + s);
    if (!q(".tp-foq")) return;
    /* Lo del otro se lee del partido; lo mío, de lo que tengo marcado. */
    const x = TP_EQUIPOS[manda ? elec.e : est.equipo[b]], fo = reparte && (manda || est.forma[b] !== undefined) ? est.forma[b] : elec.f;
    if (q(".tp-elegido")) {
      raiz.querySelectorAll(".tp-ali [data-e]").forEach(z => z.setAttribute("aria-checked", String(Number(z.dataset.e) === elec.e)));
      copia(q(".tp-elegido canvas"), icono(x)); q(".tp-elegido b").textContent = pais(x); q(".tp-elegido small").textContent = ctx.local ? `${nombre(b)} · ${x.pais}` : x.pais;
    }
    q(".tp-foq").textContent = `${TP_FORMAS[fo].n} (${TP_FORMAS[fo].t}). ${TP_FORMAS[fo].d}`;
    if (q(".tp-fos")) q(".tp-fos").innerHTML = TP_FORMAS.map((y, i) => botonForma(i, i === fo, x.a)).join("");
    /* Un solo alto de Tab por lista. */
    for (const c of [".tp-eqs", ".tp-fos", ".tp-tabs"]) { const l = [...raiz.querySelectorAll(`.tp-ali ${c} button`)], m = l.find(y => (y.getAttribute("aria-checked") || y.getAttribute("aria-selected")) === "true") || l[0]; l.forEach(y => { y.tabIndex = y === m ? 0 : -1; }); }
    pintaPrevia(x, fo);
    if (est.listo[b] && manda) raiz.querySelectorAll(".tp-ali .tp-fos button").forEach(z => { z.disabled = true; });
  }
  /* El equipo elegido, parado en su media cancha. Solo si hay lugar (PC). */
  let previa = null;
  let previaDe = [];
  function pintaPrevia(x, fo) {
    if (x) previaDe = [x, fo]; else [x, fo] = previaDe; if (!x) return;
    const caja = raiz.querySelector(".tp-previa"), c = caja && caja.firstElementChild;
    if (!c || !caja.offsetParent) return;
    const w = caja.clientWidth, h = caja.clientHeight; if (w < 150 || h < 130) return;
    const ml = TP.FONDO + 14, mw = 22, d = Math.min(2, window.devicePixelRatio || 1), AW = TP.W + mw * 2, AH = 620 + ml, e = Math.min(w / AW, h / AH) * d, W2 = Math.round(AW * e), H2 = Math.round(AH * e);
    const M = [0, -e, e, 0, mw * e, (TP.L + ml) * e], base = [W2, H2, x.a].join();
    if (!previa || previa.k !== base) previa = { k: base, c: pintaCancha(W2, Math.round((TP.L + 2 * ml) * e), M, e, [x, x]) };
    c.width = W2; c.height = H2; c.style.width = W2 / d + "px"; c.style.height = H2 / d + "px";
    const q = c.getContext("2d"), sube = (TP.L + 2 * ml) * e - H2; q.translate(0, -sube); q.drawImage(previa.c, 0, 0);
    pintaRedes(q, [M[0], M[1], M[2], M[3], M[4], M[5] - sube], null);
    TP_FORMAS[fo].p.forEach(([a, b], i) => { const r = (i ? TP.R : TP.RA) * e, X = M[2] * b + M[4], Y = M[1] * a + M[5], s = pintaSombra(r); for (const [o, dx, dy] of [[s, 3 * e, 7 * e], [pintaTapa(r, x, !i), 0, 0], [pintaBrillo(r), 0, 0]]) q.drawImage(o, X - o.width / 2 + dx, Y - o.height / 2 + dy); });
  }
  function abreHoja() {
    const b = est.bando[yo() || ctx.uid];
    if (b === undefined || hoja) return;
    cancela(); hoja = true;
    const d = document.createElement("div");
    d.className = "tp-hoja";
    d.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Cambiar formación"><h4>Tu próxima formación</h4><p>Se usa desde el siguiente gol, cuando se vuelve a sacar.</p><div class="tp-fos" role="radiogroup">${TP_FORMAS.map((x, i) => botonForma(i, i === est.forma[b], kits()[b].a)).join("")}</div><button type="button" class="tp-b" data-cierra style="justify-content:center">Seguir jugando</button></div>`;
    raiz.querySelector(".tp-escena").appendChild(d);
    d.querySelector("[aria-checked=true]").focus();
  }
  function cierraHoja() { const h = raiz && raiz.querySelector(".tp-hoja"); if (h) h.remove(); hoja = false; const b = raiz && raiz.querySelector("[data-forma]"); if (b) b.focus({ preventScroll: true }); pinta(); pide(); }
  async function alClic(e) {
    const b = e.target.closest("button");
    if (!b) { if (e.target.classList.contains("tp-hoja")) cierraHoja(); return; }
    if (b.hasAttribute("data-cierra")) return cierraHoja();
    if (b.hasAttribute("data-forma")) return abreHoja();
    if (b.hasAttribute("data-giro")) { 
      /* Volver a la forma natural de la pantalla es volver a «automático»:
         si no, al girar el teléfono la cancha quedaba chica y al revés. */
      cancela(); orienta = b.dataset.giro === (innerHeight > innerWidth ? "v" : "h") ? "" : b.dataset.giro;
      try { orienta ? localStorage.setItem(claveGiro, orienta) : localStorage.removeItem(claveGiro); } catch (x) { /* nada */ }
      suena("elige"); ajusta(); cv.focus({ preventScroll: true }); return;
    }
    if (hoja && b.dataset.f !== undefined) {
      const u = yo() || ctx.uid, f = Number(b.dataset.f);
      elec.f = f; guarda(); suena("elige"); cierraHoja();
      if (f !== est.forma[est.bando[u]]) jugar({ t: "forma", uid: u, f, at: ahora() }).catch(() => {});
      return;
    }
    if (!est || est.etapa !== "alinea" || mirando) return;
    if (est.dos && !ctx.local && b.dataset.f !== undefined && !jefe(ctx.uid)) { const f = Number(b.dataset.f); suena("elige"); if (est.fase === "jugando" && f !== est.forma[est.bando[ctx.uid]]) jugar({ t: "forma", uid: ctx.uid, f, at: ahora() }).catch(() => {}); return; }
    if (est.listo[est.bando[yo()]] || !(ctx.local || jefe(ctx.uid))) return;
    if (b.dataset.grupo) { grupo = b.dataset.grupo; busca = ""; raiz.querySelector(".tp-ali input").value = ""; suena("elige", 0.3); pintaPaises(true); return; }
    if (b.hasAttribute("data-azar")) { elec.e = (elec.e + 1 + Math.floor(Math.random() * (TP_EQUIPOS.length - 1))) % TP_EQUIPOS.length; grupo = grupoDe(elec.e); busca = ""; raiz.querySelector(".tp-ali input").value = ""; suena("listo"); pintaPaises(true); muestraPais(); if (est.dos) enVivo(); return; }
    if (b.dataset.e !== undefined || b.dataset.f !== undefined) {
      const c = b.dataset.e !== undefined ? "e" : "f";
      elec[c] = Number(b.dataset[c]); suena("elige"); marca(); if (est.dos) enVivo();
      if (c === "e") { grupo = grupoDe(elec.e); muestraPais(); }
      const n = raiz.querySelector(`.tp-ali [data-${c}="${elec[c]}"]`); if (n) n.focus({ preventScroll: true });
    } else if (b.hasAttribute("data-listo") && !enviando && est.fase === "jugando") {
      enviando = true; b.disabled = true; suena("listo"); if (!ctx.local) guarda();
      const mia = elec.e;
      try { await jugar({ t: "listo", uid: yo(), e: elec.e, f: elec.f, at: ahora() }); } catch (x) { /* se puede volver a tocar */ }
      /* De a dos en el mismo equipo, el segundo no parte con el mismo país. */
      if (ctx.local && est.etapa === "alinea") busca = "", grupo = grupoDe(elec.e = mia === 1 ? 0 : 1);
      enviando = false; firmas.ali = ""; if (!muerto) { pinta(); if (est.etapa === "juego") cv.focus({ preventScroll: true }); }
    }
  }
  function guarda() { try { localStorage.setItem(GUARDA, JSON.stringify({ e: elec.e, f: elec.f })); } catch (e) { /* nada */ } }

  /* ---------- marcador, mensajes y reloj ---------- */
  function pintaHud(sube) {
    const a = lado(), k = kits(), orden = [a, 1 - a], hud = raiz.querySelector(".tp-hud");
    const f = [a, k[0].id, k[1].id, k[1].alt, nombre(0), nombre(1), est.meta, est.dos && est.sigue, chica()].join();
    if (firmas.hud !== f) {
      firmas.hud = f;
      const eq = (b, c) => `<div class="tp-eq ${c}${est.dos ? " dos" : ""}" data-b="${b}" style="--c:${k[b].a}"><canvas></canvas><div><b translate="no">${est.dos ? est.bandos[b].filter(u => !est.fuera[u]).map(u => `<span class="${u === est.sigue[b] ? "le" : ""}">${esc(quien(u))}</span>`).join("<i>·</i>") : esc(nombreHud(b))}</b><small${/[^ -]{8}/.test(k[b].n) ? ` class="larga"` : ""}>${pais(k[b])}</small></div><span class="tp-pips">${`<i></i>`.repeat(est.meta)}</span><span class="tp-seg"></span><i class="tp-rel"></i></div>`;
      hud.innerHTML = eq(orden[0], "mio") + `<div class="tp-marc"><b data-g="${orden[0]}"></b><i>–</i><b data-g="${orden[1]}"></b><small></small></div>` + eq(orden[1], "rival");
      hud.querySelectorAll(".tp-eq canvas").forEach((c, i) => copia(c, icono(k[orden[i]])));
    }
    for (const b of [0, 1]) {
      const e = hud.querySelector(`[data-g="${b}"]`), t = String(marcador[b]);
      if (e.textContent !== t) { e.textContent = t; if (sube) { e.classList.remove("sube"); void e.offsetWidth; e.classList.add("sube"); } }
      const c = hud.querySelector(`.tp-eq[data-b="${b}"]`), toca = est.fase === "jugando" && !anim && est.bando[est.turno] === b;
      c.querySelectorAll(".tp-pips i").forEach((x, i) => x.classList.toggle("si", i < marcador[b]));
      c.classList.toggle("toca", toca); c.classList.toggle("tiro", !!anim && anim.u.b === b); if (!toca) c.classList.remove("apura");
    }
    hud.querySelector(".tp-marc small").textContent = est.oro ? "Gol de oro" : est.limite - est.tiros <= 20 && !ctx.consigna ? `Quedan ${est.limite - est.tiros} tiros` : ctx.consigna ? ctx.etiqueta : (ctx.etiqueta && innerWidth > 359 ? `${ctx.etiqueta} · a ${est.meta}` : `A ${est.meta} goles`);
  }
  let aviso = 0;
  function estado(t, fijo) {
    const e = raiz && raiz.querySelector(".tp-est");
    if (!e || (!fijo && Date.now() < aviso)) return;
    if (fijo) aviso = Date.now() + 2200;
  if (e.dataset.t !== t) {
      /* De quién es el turno, en negrita; el resto se lee. */
      e.dataset.t = t; const i = t.indexOf(". ") + 1;
      e.textContent = ""; if (i > 0 && mio()) { const b = document.createElement("b"); b.textContent = t.slice(0, i); e.append(b, t.slice(i)); } else e.textContent = t;
    }
    e.classList.toggle("mia", mio() && !anim);
  }
  function mensaje() {
    if (est.fase === "fin") return ctx.consigna ? ctx.falta() || "Reto terminado" : "Partido terminado";
    if (est.fase === "espera") return "Esperando al rival";
    if (anim) return vis && vis.gol >= 0 ? (est.ganador !== null && est.ultima === anim.u ? "¡Gol! Fin del partido" : `¡Gol! ${sacan(est.turno)}`) : (anim.propio && !ctx.local ? "Ahí va…" : `Tira ${el(quien(anim.u.uid))}`);
    if (ctx.consigna && !tira) return !mio() ? "Casi. Otra vez…" : est.pases ? "¡Buen pase! Ahora el gol." : ctx.consigna;
    if (!mio()) return `Juega ${el(quien(est.turno))}${ctx.apodo || ""}`;
    if (tec) return "← → gira · ↑ ↓ fuerza · Espacio tira";
    if (tira) return apunte() ? (est.saque && apunte().f >= TP_SAQUE ? (conRaton() && !chica() ? "Suelta para sacar. El saque va con fuerza limitada." : "Suelta para sacar. Fuerza limitada.") : est.guia && guia && guia.pase >= 0 ? "Suelta para pasar. Tiras de nuevo." : conRaton() ? "Suelta para tirar. Vuelve al inicio para cancelar." : innerWidth < 380 ? "Suelta para tirar." : est.tiros < 6 ? "Suelta para tirar. Mueve lento para afinar." : "Suelta para tirar. Vuelve para cancelar.") : "Arrastra hacia atrás, como una honda";
    const q = ctx.local ? `Juega ${quienC(est.turno)}. ` : est.pases ? "Sigues tú. " : "Tu turno. ";
    if (est.pases) return q + (est.pases < TP_PASES ? (chica() ? "Te queda un pase." : "Puedes dar un pase más.") : "Es tu último tiro seguido.");
    if (ctx.consejo && est.tiros > 1 && est.tiros < 14) return "Pásala a otra tapa y tiras de nuevo.";
    if (est.tiros > 5) return ctx.local ? q.slice(0, -2) : "Tu turno";
    if (sel < 0 && est.tiros < 2 && conRaton()) return q + "Arrastra una tapa hacia atrás y suelta. Con teclado: 1 a 6 y flechas.";
    return q + (sel >= 0 ? (chica() ? "Arrastra y suelta." : "Arrastra desde donde quieras y suelta.") : conRaton() ? "Arrastra una tapa hacia atrás y suelta." : ctx.local ? "Arrastra y suelta." : "Arrastra una tapa y suelta.");
  }
  function pinta() {
    if (!raiz || !est) return;
    const ali = est.etapa === "alinea" && est.fase !== "fin";
    raiz.classList.toggle("juego", !ali);
    raiz.querySelector(".tp-ali").hidden = !ali;
    for (const c of [".tp-hud", ".tp-escena", ".tp-pie"]) raiz.querySelector(c).hidden = ali;
    if (ali) { pintaAlinea(); return; }
    pintaHud();
    cv.classList.toggle("puede", puede());
    const bf = raiz.querySelector("[data-forma]"), b = est.bando[yo() || ctx.uid], cuando = b !== undefined && est.fase === "jugando" && !mirando;
    bf.hidden = !cuando;
    if (cuando) { const prox = est.puesta[b] !== est.forma[b], f = est.forma[b] + kits()[b].a + prox; if (firmas.bf !== f) { firmas.bf = f; bf.title = "Cambiar la formación para el próximo saque"; bf.innerHTML = `<svg viewBox="0 0 27 17" aria-hidden="true"><rect x=".7" y=".7" width="25.6" height="15.6" rx="3" fill="#2f9a4c" stroke="currentColor" stroke-opacity=".4"/>${TP_FORMAS[est.forma[b]].p.map(([x, y]) => `<circle cx="${(1 + x / 24).toFixed(1)}" cy="${(1.5 + y / 760 * 14).toFixed(1)}" r="1.9" fill="#fff"/>`).join("")}</svg><span>${prox ? "<small>Próxima</small>" : ""}${TP_FORMAS[est.forma[b]].t}</span>`; bf.setAttribute("aria-label", `Formación ${TP_FORMAS[est.forma[b]].n}. Cambiar para el próximo saque`); } }
    estado(mensaje());
    if (pre) setTimeout(adelanta, 0);
  }
  /* Cinco veces por segundo: la barra del turno, el tic del final y, si se
     acabó, el `pasa`. Lo escribe quien tenía el turno; el otro espera un
     poco más, por si aquel se fue. */
  let pasando = "";
  function pulso() {
    if (!est || !raiz || est.fase !== "jugando") return;
    const n = ahora(), falta = est.plazo ? est.plazo - n : 0;
    if (est.etapa === "alinea") { const s = raiz.querySelector(".tp-al-seg"); if (s) s.textContent = est.plazo && !ctx.local ? ` Quedan ${Math.max(0, Math.ceil(falta / 1000))} s.` : ""; }
    else {
      estado(mensaje());
      const c = !anim && raiz.querySelector(".tp-eq.toca");
      if (c) {
        const s = Math.ceil(falta / 1000), seg = c.querySelector(".tp-seg");
        seg.classList.toggle("con", !!est.plazo); seg.textContent = est.plazo ? Math.max(0, Math.min(est.segundos, s)) : "";
        c.querySelector(".tp-rel").style.transform = `scaleX(${est.plazo ? Math.max(0, Math.min(1, falta / est.segundos / 1000)).toFixed(3) : 1})`;
        const ap = !!est.plazo && s <= 5; c.classList.toggle("apura", ap);
        if (ap && mio() && s !== ultimoTic && s > 0) { ultimoTic = s; suena("tic", (5 - s) / 5); }
      }
    }
    if (mirando || !est.plazo || document.hidden && !ctx.local && est.turno !== ctx.uid) return;
    const debo = est.etapa === "juego" ? est.turno === ctx.uid || ctx.local : false, k = est.movs + est.etapa;
    if (falta < (debo ? -250 : -2600) && pasando !== k && !enviando) {
      pasando = k; cancela();
      Promise.resolve(jugar({ t: "pasa", uid: ctx.local ? est.asientos[0] : ctx.uid, n: est.movs, at: n })).catch(() => {}).then(() => setTimeout(() => { if (pasando === k) pasando = ""; }, 3000));
    }
  }
  function vuelve() { if (!document.hidden && est) { tAnt = 0; pinta(); ajusta(); pide(); } }

  /* ---------- actualizar ---------- */
  function actualizar(partida, estado2) {
    const antes = est;
    p = partida; est = estado2;
    if (!antes && guardado.e === undefined && !ctx.local && est.bando[ctx.uid] === 1) grupo = grupoDe(elec.e = 1);
    if (!raiz || !est || !est.mesa) return;
    const entra = est.etapa === "juego" && (!antes || antes.etapa !== "juego");
    const u = est.ultima, nuevo = visto >= 0 && est.movs === visto + 1 && u;
    if (est.movs !== visto) {
      if (nuevo && u.t === "tiro" && !document.hidden) {
        if (anim) { anim = null; marcador = est.goles.slice(); if (u.gol >= 0) marcador[u.gol]--; }
        empieza(u);
      } else {
        anim = vis = null; quitaCartel(true); marcador = est.goles.slice();
        if (nuevo && u.t === "pasa" && est.fase === "jugando") cartel("¡Tiempo!", est.faltas[u.uid] === TP_FALTAS - 1 ? `Otra más y ${quien(u.uid)} ${est.dos ? "queda fuera" : "pierde"}` : "", true);
      }
    }
    visto = est.movs;
    const c = est.turno + "#" + est.movs;
    if (c !== claveTurno) { claveTurno = c; sel = -1; tira = tec = null; ultimoTic = 99; aviso = 0; if (hoja && ctx.local) cierraHoja(); }
    pinta(); ajusta();
    /* Al empezar, la cancha entera a la vista (la sala trae cabecera). */
    if (entra || !antes) { encuadra(); setTimeout(() => { if (!muerto && raiz) { ajusta(); encuadra(); } }, 350); }
    if ((entra && antes || ctx.entrada && !antes) && !anim && !ctx.demo) { suena("pito"); if (ctx.entrada) cartel(ctx.entrada, "", true); else cartel(mirando || ctx.local ? sacan(est.turno) : est.turno === ctx.uid ? "¡Sacas tú!" : sacan(est.turno), "", true); }
    pide(); if (antes) suenaFin(); else finSono = est.fase === "fin";
    if (est.fase === "fin" && !(p.fin && p.fin.at) && !mirando) terminar(est.ganador, est.motivo);
  }
  return { montar, actualizar, destruir, ocupado, vistaFin };
}
