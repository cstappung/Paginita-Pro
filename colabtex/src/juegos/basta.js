/* Basta — la pantalla. El reductor (`redBasta` en motor.js) decide todo;
 * esta pantalla lo dibuja y escribe sola las jugadas del reloj.
 * @controles: tactil teclado
 * Notas para quien la toque (más en docs/claude/juegos/basta.md):
 *
 * - **Lo que se ve depende de la hora.** La ronda empieza con el `cierra`
 *   de la etapa anterior, pero antes de escribir se enseñan los temas (ronda
 *   1) o los puntos de la ronda anterior y después gira la letra: el plazo
 *   del motor (`inicio`) ya cuenta ese rato. Un tic de 250 ms recalcula la
 *   «vista» y solo repinta cuando cambia; el resto del tic es el reloj y la
 *   ruleta.
 * - **Las jugadas del reloj van en relevo** (`arranca`, `cierra`): la
 *   pantalla del primer asiento que sigue en la sala la escribe en cuanto
 *   toca y las demás esperan 1,8 s más por asiento. El reductor ignora las
 *   que sobran. Igual que en Memazo.
 * - **El formulario no se repinta al llegar jugadas.** Las respuestas viven
 *   en `borrador` y se mandan solas: 2 s después de dejar de teclear, al
 *   salir de un campo, al ver un ¡Basta! de otro y dos veces antes del
 *   plazo (`AUTO_MS`). El `cierra` de la escritura espera
 *   `BA_HOLGURA_ESCRIBIR` para que el último envío llegue antes.
 * - **La revisión va tema por tema**, el mismo para todos (`est.tema`): el
 *   «listo» y el `cierra` llevan `c`, el tema, y el reductor ignora los de
 *   un tema que ya pasó. El relevo del `cierra` se programa por tema.
 * - **Lo que se mueve está en `basta-animo.js`** y solo se anima al entrar
 *   a una escena (`entra`) o cuando un dato cambió: la escena se repinta
 *   con cada voto, y una animación sin esa guarda parpadea en cada clic.
 * - **Los temas populares los suma el jefe**, una vez por sala
 *   (`localStorage`), al empezar la ronda 1 (`fb.sumaTemaBasta`).
 * - El límite honesto de siempre: las respuestas van firmadas al registro
 *   mientras se escribe, así que quien abra las herramientas del navegador
 *   puede leer las de los demás antes de tiempo.
 */
import {
  BA_CIERRES, BA_JUECES, BA_PUNTAJES, BA_LETRAS, BA_MEJOR, BA_BANCO, BA_CLASICOS, BA_MIN_TEMAS, BA_MAX_TEMAS, BA_LARGO, BA_LARGO_TEMA,
  BA_RULETA_MS, BA_INTRO_MS, BA_RESUMEN_MS, BA_HOLGURA_ESCRIBIR, BA_GRACIA,
  puntosRondaBasta, votantesBasta, guiaTemasBasta, completasBasta, conLetraBasta, normaBasta, limpiaTemaBasta, claveTemaBasta, letrasBasta
} from "./motor.js";
import * as fb from "../fb-juegos.js";
import { crearBarraVoz } from "./voz-barra.js";
import { callaBa, cargaSonBa, guionIntro, guionPlanilla, guionPodio, guionRevisar, sonBa, sonTecla, tocaGuion } from "./basta-sonido.js";
import { circulo, garabatos, hojaVieja, vuelaDesde, despega, grito, confeti, estrellas, cuenta, animaPlanilla, creaRodillo } from "./basta-animo.js";

const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const RELEVO_MS = 1800, HOLGURA = 400, ENVIO_MS = 2000;
const AUTO_MS = [2500, 300];
const ETIQUETA = { unica: "Única", sola: "¡Nadie más!", repetida: "Repetida", vacia: "Vacía", letra: "Otra letra", rechazo: "Rechazada" };
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 60 ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : s + " s"; };

export function crearBasta(ctx) {
  const { uid, pid, jugar, terminar, ahora, mirando } = ctx;
  let host = null, muerto = false, est = null, p = null, antes = null;
  let tic = null, tAuto = null, tEnvio = null, tFinal = [], hecho = "", hechoEn = 0;
  let vistaVista = "", enviando = false, fallo = "", rodillo = null, completo = "";
  let borrador = { r: 0, x: [] }, enviado = "";
  let populares = { estado: "", usados: [], hot: [] };
  let verRonda = -1;
  const firmas = {};
  const voz = crearBarraVoz({ uid, pid, clave: "basta", nota: "Para conversar mientras revisan y al final.", nombre: u => nombreDe(u) });

  /* ---------- montar ---------- */
  function montar(donde) {
    host = donde;
    host.innerHTML = `
      <div class="jg-basta">
        <div class="jg-ba-cab">
          <div id="baFase"></div>
          <div class="jg-ba-asientos" id="baAsientos"></div>
          <div id="baVoz"></div>
          <div class="jg-ba-reloj" id="baReloj"></div>
        </div>
        <div class="jg-ba-escena" id="baEscena"></div>
        <div class="jg-ba-pie" id="baPie"></div>
        <div class="jg-ba-capa" id="baCapa" aria-hidden="true"></div>
      </div>`;
    voz.montar(host.querySelector("#baVoz"));
    cargaSonBa();
    host.addEventListener("click", alClic);
    host.addEventListener("input", alEscribir);
    host.addEventListener("keydown", alTecla);
    host.addEventListener("focusout", alSalirCampo);
    host.addEventListener("submit", alEnviarForm);
    tic = setInterval(alTic, 250);
  }

  function destruir() {
    muerto = true; callaBa();
    clearInterval(tic); clearTimeout(tAuto); clearTimeout(tEnvio); tFinal.forEach(clearTimeout);
    if (rodillo) rodillo.para();
    voz.destruir();
    if (host) {
      host.removeEventListener("click", alClic); host.removeEventListener("input", alEscribir);
      host.removeEventListener("keydown", alTecla); host.removeEventListener("focusout", alSalirCampo);
      host.removeEventListener("submit", alEnviarForm);
      host.innerHTML = "";
    }
    host = null;
  }

  /* ---------- ayudas ---------- */
  const jugadorDe = u => (est && est.jugadores.find(x => x.uid === u)) || null;
  const nombreDe = u => { const j = jugadorDe(u); return u === uid ? "Tú" : j ? j.nombre : "Alguien"; };
  const colorDe = u => { const j = jugadorDe(u); return (j && j.color) || "#888"; };
  const soy = () => !mirando && !!jugadorDe(uid) && !(est.fuera || {})[uid];
  const soyJefe = () => soy() && est.jefe === uid;
  const activos = () => est.jugadores.filter(j => !est.fuera[j.uid]).map(j => j.uid);
  const capa = () => host && host.querySelector("#baCapa");
  const avatar = (u, t) => `<span class="jg-ba-ava jg-con-marco">${ctx.avatar ? ctx.avatar(jugadorDe(u) || { uid: u }, t) : ""}</span>`;
  /* La letra en su círculo rojo. Con `reloj`, el círculo se gasta con el tiempo. */
  const letraGrande = (l, extra = "") => `<div class="jg-ba-letra grande"${extra}>${circulo("reloj")}<b translate="no">${esc(l)}</b></div>`;
  const listo = u => (est.listosYa || []).includes(u);

  function set(id, firma, html, despues) {
    if (firmas[id] === firma) return false;
    firmas[id] = firma;
    const el = host && host.querySelector("#" + id);
    if (!el) return false;
    el.innerHTML = html;
    if (despues) despues(el);
    return true;
  }

  function vista() {
    if (!est) return "espera";
    const t = ahora();
    if (est.fase === "espera") return "espera";
    if (est.fase === "fin") return "fin";
    if (est.etapa === "arranque") return "arranque";
    if (est.etapa === "temas") return "temas";
    if (est.etapa === "escribir") {
      if (est.r === 1 && t < est.desde + BA_INTRO_MS) return "intro";
      if (est.r > 1 && t < est.desde + BA_RESUMEN_MS) return "resumen";
      if (t < est.inicio) return "ruleta";
      return "escribir";
    }
    return est.etapa;   // revisar | charla
  }

  /* ---------- piezas ---------- */
  const puntosVistos = {};
  function asientos(v) {
    const llenos = new Set(est.llenos || []), env = new Set(est.enviados || []);
    const firma = [v, est.r, (est.basta || {}).uid, est.jefe, v === "temas" ? JSON.stringify(est.propuestas || {}) : "", est.jugadores.map(j => j.uid + (est.fuera[j.uid] ? "x" : "") + (est.puntos[j.uid] || 0)
      + (llenos.has(j.uid) ? "l" : env.has(j.uid) ? "e" : "") + (listo(j.uid) ? "k" : "")).join(",")].join("|");
    if (firmas.baAsientos === firma) return;
    set("baAsientos", firma, est.jugadores.map(j => {
      let extra = "";
      const pts = est.puntos[j.uid] || 0, gano = puntosVistos[j.uid] === undefined ? 0 : pts - puntosVistos[j.uid];
      puntosVistos[j.uid] = pts;
      if (!est.fuera[j.uid]) {
        if (v === "escribir") extra = listo(j.uid) ? `<i title="Terminó">🏁</i>` : llenos.has(j.uid) ? `<i title="Tiene todo lleno">✓</i>` : `<i class="esc" title="Escribiendo">✎</i>`;
        else if (v === "temas" && est.aj.temas === "cada") extra = ((est.propuestas || {})[j.uid] || []).length >= est.aj.propias ? `<i title="Ya propuso sus temas">✓</i>` : `<i class="esc" title="Pensando sus temas">💭</i>`;
        else if (v === "revisar") extra = listo(j.uid) ? `<i title="Ya revisó">✓</i>` : `<i class="esc" title="Revisando">👀</i>`;
        else if (v === "charla") extra = listo(j.uid) ? `<i title="Ya terminó de leer">✓</i>` : `<i class="esc" title="Leyendo">💬</i>`;
        if (est.basta && est.basta.uid === j.uid && (v === "escribir" || v === "ruleta")) extra += `<i title="Gritó ¡Basta!">📣</i>`;
      }
      return `<span class="jg-ba-chip${est.fuera[j.uid] ? " fuera" : ""}${j.uid === uid ? " yo" : ""}${gano > 0 ? " gana" : ""}" style="--c:${esc(j.color || "#888")}">
        <span class="jg-ba-ava jg-con-marco">${ctx.avatar ? ctx.avatar(j, 26) : ""}</span>
        <span class="jg-ba-nom" translate="no">${esc(j.uid === uid ? "Tú" : j.nombre || "?")}${j.uid === est.jefe ? " 👑" : ""}</span>
        <b>${pts}</b>${extra}${gano > 0 ? `<em class="mas">+${gano}</em>` : ""}</span>`;
    }).join(""));
  }

  function reglasChips() {
    const a = est.aj;
    const c = [`🔁 ${a.rondas} rondas`, a.tiempo ? `⏱ ${a.tiempo} s por ronda` : "⏱ Sin reloj", BA_CIERRES[a.cierre], `⚖️ ${BA_JUECES[a.juez]}`,
      `🏅 ${BA_PUNTAJES[a.puntaje]}`, ...(a.mejor === "si" ? ["⭐ Voto a la mejor respuesta (+1)"] : []), `🔤 ${BA_LETRAS[a.letras]}`, `💬 ${a.charla / 60 >= 1 ? a.charla / 60 + " min" : a.charla + " s"} de charla al final`];
    return `<details class="jg-ba-detalle"><summary>📏 Reglas de esta sala <small>${esc(a.rondas)} rondas · ${a.tiempo ? mmss(a.tiempo * 1000) : "sin reloj"}</small></summary><div class="jg-ba-reglas">${c.map(x => `<span>${esc(x)}</span>`).join("")}</div></details>`;
  }

  /* --- temas --- */
  const enLista = t => (est.temas || []).some(x => normaBasta(x, true) === normaBasta(t, true));
  const misPropuestas = () => (est.propuestas || {})[uid] || [];
  function puedoAgregar() {
    if (!soy()) return false;
    if (est.aj.temas === "cada") return misPropuestas().length < est.aj.propias && (est.temas || []).length < BA_MAX_TEMAS * 2;
    return soyJefe() && (est.temas || []).length < BA_MAX_TEMAS;
  }
  function dueno(t) {
    if (est.aj.temas !== "cada") return "";
    const n = normaBasta(t, true);
    return Object.keys(est.propuestas || {}).find(u => est.propuestas[u].some(y => normaBasta(y, true) === n)) || "";
  }
  function cargaPopulares() {
    if (populares.estado) return;
    populares = { estado: "cargando", usados: [], hot: [] };
    fb.temasBasta().then(r => { populares = { estado: r.error ? "error" : "listo", usados: r.usados, hot: r.hot }; },
      () => { populares = { estado: "error", usados: [], hot: [] }; })
      .then(() => { if (!muerto && est) pintaTemas(); });
  }
  /* El menú de temas dice UNA cosa que hacer (`guiaTemasBasta`), y lo demás
     va por orden: el tablero con los temas puestos, donde la última nota es
     la de escribir uno; las ideas, un solo grupo a la vez; y al lado, el
     reloj y el botón de empezar. Quien no puede agregar no ve ni la nota
     vacía ni las ideas. Las reglas quedan plegadas. */
  let vueltaIdeas = 0, pestana = "ideas", temasVistos = null, desdeSug = null;
  const IDEAS_A_LA_VEZ = 10;
  function ideas() {
    const pool = BA_BANCO.filter(t => !enLista(t));
    const k = (vueltaIdeas * 7) % Math.max(1, pool.length);
    return pool.slice(k).concat(pool.slice(0, k));
  }

  function escenaTemas() {
    return `<div class="jg-ba-dos">${papel(`<div class="jg-ba-temas">
      <header class="jg-ba-guia" id="baGuia"></header>
      <div class="jg-ba-tablero">
        <div class="jg-ba-lista" id="baLista"></div>
        <form class="jg-ba-agrega" id="baAgrega" autocomplete="off">
          <input id="baNuevo" maxlength="${BA_LARGO_TEMA}" placeholder="Escribe un tema…" aria-label="Escribe un tema" enterkeyhint="done" translate="no">
          <button type="submit" title="Agregar el tema" aria-label="Agregar el tema">＋</button>
        </form>
      </div>
      <div id="baJefe"></div>
      <div id="baPopulares"></div>
      ${reglasChips()}
    </div>`, "suave")}
    <aside class="jg-ba-lado temas">
      <div class="jg-ba-letra grande">${circulo("reloj")}<b id="baCuenta">0</b></div>
      <div class="jg-ba-lado-que" id="baCuentaQue">temas</div>
      <div id="baVan"></div>
      <div id="baEmpieza"></div>
      <span class="jg-ba-estado" id="baSolo"></span>
    </aside></div>`;
  }

  function pintaTemas() {
    if (!host || vistaVista !== "temas") return;
    const a = est.aj, lista = est.temas || [], cada = a.temas === "cada";
    const puedo = puedoAgregar(), g = guiaTemasBasta(est, soy() ? uid : "");
    const jefe = `<span translate="no">${esc(nombreDe(est.jefe))}</span>`;
    const [tit, sub] = {
      elige: ["Elige los temas", "En cada ronda, todos escriben una palabra para cada tema. Quita los que no te gusten, agrega los tuyos y empieza."],
      propon: [g.falta === 1 ? "Propón 1 tema" : `Propón ${g.falta} temas`, "Escríbelo en la nota vacía o toca una idea. La partida empieza cuando todos hayan propuesto los suyos."],
      listo: ["¡Listo, ya propusiste!", "Falta que propongan los demás. Si te arrepientes, quita uno tuyo y pon otro."],
      espera: [`${jefe} está eligiendo los temas`, "En cada ronda escribirás una palabra para cada uno. ¿Quieres otro? Pídeselo por el chat o la voz."],
      mira: [cada ? "Los jugadores proponen temas" : `${jefe} está eligiendo los temas`, "La partida empieza apenas terminen."]
    }[g.caso];
    set("baGuia", g.caso + "|" + g.falta + "|" + est.jefe, `<h3>${tit}</h3><p>${sub}</p>`);

    const norma = t => normaBasta(t, true), nuevos = temasVistos ? lista.filter(t => !temasVistos.has(norma(t))).map(norma) : [];
    const firmaLista = JSON.stringify([lista, est.propuestas, est.jefe, uid]);
    if (firmas.baLista !== firmaLista && temasVistos) {
      const quedan = new Set(lista.map(norma));
      const fuera = [...host.querySelectorAll("#baLista .jg-ba-tema")].filter(e => !quedan.has(norma(e.dataset.tema)));
      if (fuera.length < 5) fuera.forEach(e => despega(capa(), e));
    }
    const cambio = set("baLista", firmaLista, lista.length ? lista.map(t => {
      const d = dueno(t), k = nuevos.indexOf(norma(t));
      const quita = soy() && (cada ? (d === uid || soyJefe()) : soyJefe());
      return `<span class="jg-ba-tema${k >= 0 ? " nuevo" : ""}" data-tema="${esc(t)}" style="${d ? `--c:${esc(colorDe(d))};` : ""}--i:${Math.max(0, k)}"${d ? ` title="Lo propuso ${esc(nombreDe(d))}"` : ""}>${d ? avatar(d, 20) : ""}<span translate="no">${esc(t)}</span>${quita ? `<button data-quita="${esc(t)}" title="Quitar" aria-label="Quitar este tema">✕</button>` : ""}</span>`;
    }).join("") : puedo ? "" : `<div class="jg-ba-vacio">${cada ? "Todavía nadie propone." : "Todavía no hay temas."}</div>`);
    if (cambio && desdeSug && nuevos.length === 1) vuelaDesde(host.querySelector("#baLista .nuevo"), desdeSug);
    if (cambio) { desdeSug = null; temasVistos = new Set(lista.map(norma)); }
    const form = host.querySelector("#baAgrega");
    if (form) form.hidden = !puedo;

    set("baJefe", [soyJefe(), cada].join("|"), soyJefe() && !cada ? `<div class="jg-ba-otra"><span>¿Otra lista?</span>
      <button data-azar="1" title="Cambiar todos por temas al azar">🎲 Al azar</button><button data-clasicos="1" title="Volver a los temas de siempre">📚 Los de siempre</button><button data-vaciar="1" title="Quitarlos todos">🧹 Empezar de cero</button></div>` : "");

    /* Al lado: cuántos van y qué falta para empezar. */
    const van = host.querySelector("#baCuenta"), que = host.querySelector("#baCuentaQue");
    if (van && van.textContent !== String(lista.length)) { van.textContent = lista.length; if (cambio) { van.classList.remove("salta"); void van.offsetWidth; van.classList.add("salta"); } }
    const queTxt = lista.length < BA_MIN_TEMAS ? `de ${BA_MIN_TEMAS} como mínimo` : "temas";
    if (que && que.dataset.q !== queTxt) { que.dataset.q = queTxt; que.textContent = queTxt; }
    set("baVan", cada ? JSON.stringify([est.propuestas, est.fuera]) : "no", cada ? `<ul class="jg-ba-van">${activos().map(u => {
      const n = ((est.propuestas || {})[u] || []).length;
      return `<li style="--c:${esc(colorDe(u))}" class="${n >= a.propias ? "ya" : ""}"><span translate="no">${esc(nombreDe(u))}</span><i title="${n} de ${a.propias}">${"●".repeat(n)}${"○".repeat(Math.max(0, a.propias - n))}</i></li>`;
    }).join("")}</ul>` : "");
    set("baEmpieza", soyJefe() ? "si" : "no", soyJefe() ? `<button class="btn jg-ba-empieza" data-empieza="1">▶ ¡Empezar!</button>` : "");

    cargaPopulares();
    const pop = populares;
    const grupos = { ideas: { n: "💡 Ideas", l: ideas() }, hot: { n: "🔥 De moda", l: pop.hot.map(x => x.t) }, usados: { n: "📈 Más usados", l: pop.usados.map(x => x.t) } };
    for (const k of ["hot", "usados"]) grupos[k].l = grupos[k].l.filter(t => !enLista(t));
    const visibles = Object.keys(grupos).filter(k => grupos[k].l.length);
    const sel = visibles.includes(pestana) ? pestana : visibles[0];
    const chips = sel ? grupos[sel].l.slice(0, IDEAS_A_LA_VEZ) : [];
    set("baPopulares", JSON.stringify([puedo, sel, visibles, chips]), puedo && sel ? `<section class="jg-ba-ideas">
      <div class="jg-ba-ideas-cab"><span>Toca una para agregarla</span>${visibles.map(k => `<button data-pestana="${k}" class="${k === sel ? "sel" : ""}" aria-pressed="${k === sel}">${grupos[k].n}</button>`).join("")}</div>
      <div class="jg-ba-sugs">${chips.map(t => `<button class="jg-ba-sug" data-sug="${esc(t)}" translate="no">${esc(t)}</button>`).join("")}${sel === "ideas" ? `<button class="jg-ba-sug otras" data-ideas="1" title="Ver otras ideas">🔀 Ver otras</button>` : ""}</div></section>` : "");
  }

  async function agregaTema(t) {
    t = limpiaTemaBasta(t);
    if (!t || !soy() || enLista(t)) { if (t && enLista(t)) sonBa("yaEsta"); return false; }
    sonBa("toque");
    try {
      if (est.aj.temas === "cada") return await jugar({ t: "propone", uid, x: t, at: ahora() });
      if (!soyJefe()) return false;
      return await jugar({ t: "lista", uid, l: [...est.temas, t].slice(0, BA_MAX_TEMAS), at: ahora() });
    } catch (e) { console.warn("[basta] tema", e); return false; }
  }
  async function quitaTema(t) {
    if (!soy()) return;
    try {
      if (est.aj.temas === "cada") await jugar({ t: "retira", uid, x: t, at: ahora() });
      else if (soyJefe()) await jugar({ t: "lista", uid, l: est.temas.filter(x => normaBasta(x, true) !== normaBasta(t, true)), at: ahora() });
    } catch (e) { console.warn("[basta] quitar tema", e); }
  }
  function ponLista(l) {
    if (!soyJefe()) return;
    jugar({ t: "lista", uid, l: l.slice(0, BA_MAX_TEMAS), at: ahora() }).catch(e => console.warn("[basta] lista", e));
  }

  /* --- intro, resumen y ruleta --- */
  function escenaIntro() {
    return `<div class="jg-ba-intro">
      <div class="jg-ba-tit grande">¡A jugar! Estos son los temas</div>
      <div class="jg-ba-lista">${est.temas.map((t, i) => `<span class="jg-ba-tema nuevo" style="--i:${i}" translate="no">${esc(t)}</span>`).join("")}</div>
      <div class="jg-ba-sub">Una palabra por tema, todas con la misma letra. Van a ser ${est.rondas} rondas.</div>
    </div>`;
  }
  /* --- la evolución: planilla ronda a ronda y gráfico de puntos acumulados --- */
  /* Puntos acumulados de cada uno tras cada ronda (0 al empezar). */
  function acumulados(h) {
    const ac = {};
    for (const j of est.jugadores) { let t = 0; ac[j.uid] = [0, ...h.map(r => (t += (r.suma || {})[j.uid] || 0))]; }
    return ac;
  }
  /* Posición de cada uno tras la ronda `i` (1 = primero), a igualdad la misma. */
  function puestos(ac, i, us) {
    const out = {};
    for (const u of us) out[u] = 1 + us.filter(v => ac[v][i] > ac[u][i]).length;
    return out;
  }
  /* El gráfico de puestos: una línea por jugador que sube o baja de puesto
     ronda a ronda (con los acumulados, todas subían juntas y no se leía
     quién adelantaba a quién). El nombre va al final de su línea. */
  function grafico(h, us) {
    if (!h.length || us.length < 2) return "";
    const ac = acumulados(h), n = h.length, k = us.length;
    const orden = i => us.slice().sort((a, b) => ac[b][i] - ac[a][i] || us.indexOf(a) - us.indexOf(b));
    const pos = {};
    for (const u of us) pos[u] = [];
    for (let i = 1; i <= n; i++) orden(i).forEach((u, j) => { pos[u][i] = j; });
    const W = 360, fila = 26, H = fila * (k - 1) + 44, iz = 26, de = 96;
    const x = i => n === 1 ? (iz + W - de) / 2 : iz + (W - iz - de) * (i - 1) / (n - 1), y = j => 12 + fila * j;
    const nums = Array.from({ length: k }, (_, j) => `<text x="4" y="${y(j) + 4}">${j + 1}.</text>`).join("");
    const ejes = h.map((r, i) => `<text class="l" x="${x(i + 1)}" y="${H - 2}" text-anchor="middle">${esc(r.letra)}</text>`).join("");
    const lineas = us.map(u => {
      const pts = pos[u].map((j, i) => i ? x(i) + "," + y(j) : "").filter(Boolean).join(" ");
      return `<g style="--c:${esc(colorDe(u))}"${u === uid ? ' class="yo"' : ""}><polyline points="${pts}"/>${pos[u].map((j, i) => i ? `<circle cx="${x(i)}" cy="${y(j)}" r="4"><title>${esc(nombreDe(u))}: ${ac[u][i]} tras la ${esc(h[i - 1].letra)}</title></circle>` : "").join("")}<text class="n" x="${x(n) + 10}" y="${y(pos[u][n]) + 5}" translate="no">${esc(corto(u))}</text></g>`;
    }).join("");
    return `<svg class="jg-ba-graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Puesto de cada uno ronda a ronda">${nums}${ejes}${lineas}</svg>`;
  }
  /* La planilla: una fila por jugador, una columna por ronda (lo que sacó en
     ella) y el total; la última ronda va resaltada y la flecha dice cuántos
     puestos subió o bajó con ella. */
  function planilla(h, us, opciones = {}) {
    const ac = acumulados(h), n = h.length;
    const ahora = puestos(ac, n, us), antes = n > 1 ? puestos(ac, n - 1, us) : null;
    const orden = us.slice().sort((a, b) => ahora[a] - ahora[b] || (est.stats[b] || {}).unicas - (est.stats[a] || {}).unicas);
    const mejorRonda = h.map(r => Math.max(0, ...us.map(u => (r.suma || {})[u] || 0)));
    return `<table class="jg-ba-planilla${opciones.final ? " final" : ""}">
      <thead><tr><th></th><th></th>${h.map((r, i) => `<th class="${i === n - 1 && !opciones.final ? "ultima" : ""}"><span class="jg-ba-letra mini">${esc(r.letra)}</span></th>`).join("")}<th>Total</th></tr></thead>
      <tbody>${orden.map(u => {
        const d = antes ? antes[u] - ahora[u] : 0;
        const flecha = d > 0 ? `<i class="sube" title="Subió ${d}">▲${d > 1 ? d : ""}</i>` : d < 0 ? `<i class="baja" title="Bajó ${-d}">▼${d < -1 ? -d : ""}</i>` : "";
        return `<tr class="${est.fuera[u] ? "fuera" : ""}${u === uid ? " yo" : ""}" style="--c:${esc(colorDe(u))}" data-de="${n ? ac[u][n - 1] : 0}" data-a="${ac[u][n]}">
          <td class="pos">${ahora[u]}.</td><td class="nom" translate="no">${esc(nombreDe(u))}${flecha}</td>
          ${h.map((r, i) => { const v = (r.suma || {})[u]; return `<td class="${i === n - 1 && !opciones.final ? "ultima" : ""}${v && v === mejorRonda[i] ? " top" : ""}">${v == null ? "–" : (i === n - 1 && !opciones.final ? "+" : "") + v}</td>`; }).join("")}
          <td class="tot">${ac[u][n]}</td></tr>`;
      }).join("")}</tbody></table>`;
  }
  /* Lo memorable de una ronda: las que nadie más pensó y la más votada. */
  function destacadasRonda(h) {
    const solas = [], estrellas = [];
    for (const u of Object.keys(h.tabla)) h.tabla[u].forEach((x, c) => {
      if (x.e === "sola") solas.push({ u, c });
      if (x.m) estrellas.push({ u, c, m: x.m });
    });
    estrellas.sort((a, b) => b.m - a.m);
    return { solas, estrellas };
  }
  function escenaResumen() {
    const h = est.historial[est.historial.length - 1];
    if (!h) return `<div class="jg-ba-aviso grande">…</div>`;
    const us = est.jugadores.map(j => j.uid).filter(u => u in (h.suma || {}) || (est.puntos[u] || 0) > 0);
    const { solas, estrellas } = destacadasRonda(h);
    const lider = us.slice().sort((a, b) => (est.puntos[b] || 0) - (est.puntos[a] || 0))[0];
    const top = Object.keys(h.suma).sort((a, b) => h.suma[b] - h.suma[a])[0];
    const notas = [];
    if (top && h.suma[top]) notas.push(`🔥 La mejor ronda: <b translate="no">${esc(nombreDe(top))}</b> con +${h.suma[top]}`);
    if (h.basta) notas.push(`📣 <b translate="no">${esc(nombreDe(h.basta))}</b> gritó ¡Basta!`);
    if (estrellas.length) notas.push(`⭐ La favorita: <b translate="no">${esc(h.resp[estrellas[0].u][estrellas[0].c])}</b> (${esc(nombreDe(estrellas[0].u))}, ${estrellas[0].m} ${estrellas[0].m > 1 ? "votos" : "voto"})`);
    if (solas.length) notas.push(`🌟 Nadie más lo pensó: ${solas.slice(0, 4).map(x => `<b translate="no">${esc(h.resp[x.u][x.c])}</b> (${esc(nombreDe(x.u))})`).join(", ")}`);
    return `<div class="jg-ba-resumen">
      <div class="jg-ba-tit grande">Así va después de la ronda ${h.r} <span class="jg-ba-letra chica">${esc(h.letra)}</span></div>
      <div class="jg-ba-evolucion entra">
        ${planilla(est.historial, us)}
        ${est.historial.length < 2 ? "" : `<figure>${grafico(est.historial, us)}<figcaption>El puesto de cada uno, ronda a ronda${lider && est.puntos[lider] ? ` · va ganando <b translate="no">${esc(nombreDe(lider))}</b>` : ""}</figcaption></figure>`}
      </div>
      ${notas.length ? `<ul class="jg-ba-notas">${notas.map((n, i) => `<li style="--i:${i}">${n}</li>`).join("")}</ul>` : ""}
      <div class="jg-ba-sigue"><i id="baSigueBarra"></i><span>La ronda ${est.r} de ${est.rondas} empieza en <b id="baSigue"></b></span></div>
    </div>`;
  }
  /* La letra sale de un rodillo que frena; la tira la inventa cada pantalla
     y solo la última letra es la de verdad. */
  let tira = [];
  function escenaRuleta() {
    const ls = letrasBasta(est.r * 31 + 7, est.aj.letras).filter(l => l !== est.letra);
    tira = [...ls, ...ls].slice(0, 30).concat(est.letra);
    return `<div class="jg-ba-ruleta">
      <div class="jg-ba-tit grande">Ronda ${est.r} <small>de ${est.rondas}</small></div>
      <div class="jg-ba-rodillo gira" id="baRodillo"><div class="ventana"><div class="tira" aria-hidden="true">${tira.map(l => `<span translate="no">${esc(l)}</span>`).join("")}</div></div>${circulo("dibuja")}<i class="salp"></i></div>
      <div class="jg-ba-dice"><span class="aun">La letra es…</span><span class="ya">¡Todo con la <b translate="no">${esc(est.letra)}</b>!</span></div>
    </div>`;
  }
  function echaARodar() {
    if (rodillo) { rodillo.para(); rodillo = null; }
    const el = host && host.querySelector("#baRodillo");
    if (!el) return;
    const desde = est.inicio - BA_RULETA_MS, fija = est.inicio - 1300;
    rodillo = creaRodillo(el, { tira, avance: () => (ahora() - desde) / (fija - desde), alPasar: k => sonBa("rueda", { v: k, vol: 0.7 + 0.6 * k, vel: 1.08 - 0.16 * k }), alCaer: k => { if (k < 1.3) sonBa("sello"); } });
  }

  /* --- escribir --- */
  function preparaBorrador() {
    if (borrador.r !== est.r) { borrador = { r: est.r, x: est.temas.map(() => "") }; enviado = ""; fallo = ""; }
  }
  /* La hoja (`.jg-ba-papel`) y, al lado, lo que no se puede perder de
     vista mientras se escribe o se revisa (`.jg-ba-lado`): la letra, el
     reloj y el botón. En el escritorio el lado se queda quieto al bajar
     por la hoja; en el celular es una barra pegada abajo, al alcance del
     pulgar. */
  const papel = (html, clase = "") => `<div class="jg-ba-papel${clase ? " " + clase : ""}">${html}</div>`;
  function escenaEscribir() {
    const campos = est.temas.map((t, c) => `<label class="jg-ba-campo">
        <span translate="no" title="${esc(t)}">${esc(t)}</span>
        <input data-c="${c}" maxlength="${BA_LARGO}" value="${esc(borrador.x[c] || "")}" autocomplete="off" autocapitalize="sentences" spellcheck="false" translate="no" placeholder="${esc(est.letra)}…">
        <i class="jg-ba-marca"></i></label>`).join("");
    const yo = jugadorDe(uid), conBasta = est.aj.cierre !== "reloj";
    return `<div class="jg-ba-dos">${papel(`<div class="jg-ba-escribir">
      <div class="jg-ba-membrete"><span>Nombre: <b translate="no">${esc((yo && yo.nombre) || "Yo")}</b></span><span>Letra: <b>${esc(est.letra)}</b></span><span>Hoja n.º <b>${est.r}</b> de ${est.rondas}</span></div>
      <div class="jg-ba-sub">Una palabra por tema que empiece con <b>${esc(est.letra)}</b>. ${conBasta ? (est.aj.cierre === "basta0" ? "Cuando tengas todo, ¡grita Basta! y la ronda se corta para todos." : "Cuando tengas todo, ¡grita Basta!") : "Se cierra con el reloj o cuando todos terminen."}</div>
      <div class="jg-ba-aviso-basta" id="baAvisoBasta"></div>
      <div class="jg-ba-campos">${campos}</div>
    </div>${garabatos(est.r * 13 + (p && p.semilla || 1))}`, "limpio")}
    <aside class="jg-ba-lado">
      ${letraGrande(est.letra, ' title="La letra de la ronda"')}
      <div class="jg-ba-lado-reloj" id="baReloj2"></div>
      <div class="jg-ba-prog" id="baProg"><span><b>0</b>/${est.temas.length}</span><i><i></i></i></div>
      ${conBasta ? `<button class="jg-ba-basta" id="baBasta"><span>¡BASTA!</span></button>` : ""}
      <button class="btn2" id="baTermine">🏁 Terminé</button>
      <span class="jg-ba-estado" id="baEstado"></span>
    </aside></div>`;
  }
  function marcaCampos() {
    if (!host) return;
    for (const inp of host.querySelectorAll(".jg-ba-campos input")) {
      const v = inp.value.trim(), lab = inp.closest(".jg-ba-campo");
      lab.classList.toggle("ok", !!v && conLetraBasta(v, est.letra));
      lab.classList.toggle("mal", !!v && !conLetraBasta(v, est.letra));
    }
  }
  function estadoEscribir() {
    const el = host && host.querySelector("#baEstado");
    if (!el) return;
    const llenas = completasBasta(borrador.x.map(s => s.trim()), est.letra);
    const b = host.querySelector("#baBasta"), t = host.querySelector("#baTermine");
    const cerrada = !!est.plazo && ahora() >= est.plazo;
    if (b) { b.disabled = cerrada || !llenas || !!est.basta || enviando; b.title = llenas ? "Corta la ronda para todos" : "Llena todos los temas con la letra para poder gritarlo"; }
    if (t) { t.disabled = cerrada || listo(uid); t.textContent = listo(uid) ? "🏁 Esperando a los demás" : "🏁 Terminé"; }
    const clave = llenas ? est.r + "ll" : "";
    if (clave && completo !== clave && b && !cerrada && !est.basta) sonBa("completo", { v: 2 });
    completo = clave;
    const cambios = JSON.stringify(borrador.x.map(s => s.trim())) !== enviado;
    const txt = fallo || (enviando ? "Guardando…" : cerrada ? "✋ ¡Lápices abajo!" : !borrador.x.some(s => s.trim()) ? "" : cambios ? "✎ Sin guardar" : "✓ Guardado");
    el.classList.toggle("mal", !!fallo);
    if (el.textContent !== txt) el.textContent = txt;
    const llenos = borrador.x.filter(s => s.trim() && conLetraBasta(s, est.letra)).length;
    const prog = host.querySelector("#baProg");
    if (prog) {
      const b = prog.querySelector("b"), i = prog.querySelector("i i");
      if (b.textContent !== String(llenos)) b.textContent = llenos;
      i.style.width = (100 * llenos / Math.max(1, est.temas.length)) + "%";
      prog.classList.toggle("lleno", llenos === est.temas.length);
    }
  }
  function avisoBasta() {
    const b = est.basta;
    const yaNo = est.aj.cierre === "basta0";
    set("baAvisoBasta", b ? b.uid + "|" + b.at : "", b ? `<div class="jg-ba-grito">📣 ${b.uid === uid
      ? (yaNo ? "¡Gritaste BASTA! Lápices abajo." : "¡Gritaste BASTA! Se cierra en")
      : yaNo ? `¡<b translate="no">${esc(nombreDe(b.uid))}</b> dijo BASTA! Lápices abajo.` : `¡<b translate="no">${esc(nombreDe(b.uid))}</b> dijo BASTA! Apúrate: se cierra en`}${yaNo ? "" : ` <span id="baCuenta2"></span>`}</div>` : "");
  }

  async function manda(motivo) {
    if (!soy() || !est || est.etapa !== "escribir" || borrador.r !== est.r) return false;
    const x = borrador.x.map(s => s.trim().slice(0, BA_LARGO));
    const j = JSON.stringify(x);
    if (j === enviado && motivo !== "forzar") return true;
    if (enviando) { clearTimeout(tEnvio); tEnvio = setTimeout(() => manda(), 600); return false; }
    enviando = true; fallo = ""; estadoEscribir();
    try {
      if (await jugar({ t: "resp", uid, r: est.r, x, at: ahora() })) { enviado = j; return true; }
      fallo = "No se pudo guardar. Prueba otra vez.";
    } catch (e) {
      console.warn("[basta] respuestas", e);
      fallo = /permission/i.test(String(e && (e.code || e.message))) ? "La base rechazó las respuestas (¿reglas sin publicar?)." : "No se pudo guardar.";
    } finally { enviando = false; if (!muerto) estadoEscribir(); }
    return false;
  }
  function programaEnvioFinal() {
    tFinal.forEach(clearTimeout); tFinal = [];
    if (!soy() || !est || est.fase !== "jugando" || est.etapa !== "escribir" || !est.plazo) return;
    const r = est.r, plazo = est.plazo;
    for (const a of AUTO_MS) {
      const falta = plazo - a - ahora();
      if (falta < -a) continue;
      tFinal.push(setTimeout(() => { if (!muerto && est && est.etapa === "escribir" && est.r === r) manda(); }, Math.max(0, falta)));
    }
  }

  /* --- revisar --- */
  function puedeObjetar(u, e) {
    if (!soy() || u === uid || est.aj.juez === "libre" || e === "vacia" || e === "letra") return false;
    if (est.aj.juez === "anfitrion") return uid === est.jefe || u === est.jefe;
    return true;
  }
  function tablaVivo() {
    return puntosRondaBasta({ temas: est.temas, letra: est.letra, resp: est.resp, obj: est.obj, vivos: activos(), juez: est.aj.juez, jefe: est.jefe, puntaje: est.aj.puntaje, mejores: est.mejores });
  }
  /* Quiénes votan la respuesta de `u`: los demás activos; con «decide el
     anfitrión», solo el jefe (y a las del jefe, todos los demás). */
  const votantes = u => votantesBasta(u, activos(), est.aj.juez, est.jefe);
  /* Con el puntaje proporcional todos parten con ✓: solo se ve y se marca
     el ✗ de quien se lo quitó. */
  const proporcional = () => est.aj.puntaje === "proporcional";
  const corto = u => { const n = String(nombreDe(u) || "").trim().split(/\s+/)[0] || "?"; return n.length > 9 ? n.slice(0, 8) + "…" : n; };
  /* Cada respuesta muestra el voto de cada uno, a la vista de todos:
     ✓ verde, ✗ roja, o el nombre tenue si todavía no vota. */
  const ptsAntes = {}, votoAntes = {};
  function celda(u, c, x, s, opciones, i = 0) {
    const kp = [est.r, c, u].join("|"), antesP = opciones.objetar ? ptsAntes[kp] : undefined, cambioP = antesP !== undefined && antesP !== x.p;
    if (opciones.objetar) ptsAntes[kp] = x.p;
    const objs = (((opciones.obj || {})[u] || {})[c] || []).filter(o => o !== u);
    const oks = (((opciones.ok || {})[u] || {})[c] || []).filter(o => o !== u);
    const votan = opciones.objetar && x.e !== "vacia" && x.e !== "letra" ? votantes(u) : [];
    const puedo = votan.length && puedeObjetar(u, x.e);
    const prop = proporcional();
    const miNo = objs.includes(uid), miSi = prop ? !miNo : oks.includes(uid);
    const miEstrella = opciones.mejor && est.mejores && est.mejores[uid] && est.mejores[uid].u === u && est.mejores[uid].c === c;
    const estrella = opciones.mejor && est.aj.mejor === "si" && soy() && u !== uid && (x.e === "unica" || x.e === "sola" || x.e === "repetida")
      ? `<button class="jg-ba-estrella${miEstrella ? " mia" : ""}" data-mejor="${esc(u)}" data-c="${c}" title="${miEstrella ? "Quitar mi voto a la mejor" : "Votar como la mejor respuesta de la ronda (+1)"}" aria-pressed="${!!miEstrella}">⭐</button>` : "";
    const botones = puedo
      ? `<button class="si${miSi ? " mia" : ""}" data-voto="si" data-u="${esc(u)}" data-c="${c}" title="${prop ? (miNo ? "Devolver mi ✓" : "Tiene tu ✓") : miSi ? "Quitar mi ✓" : "Vale"}" aria-pressed="${miSi}">✓</button><button class="no${miNo ? " mia" : ""}" data-voto="no" data-u="${esc(u)}" data-c="${c}" title="${miNo ? (prop ? "Devolver mi ✓" : "Quitar mi ✗") : prop ? "Quitar mi ✓" : "No vale"}" aria-pressed="${miNo}">✗</button>`
      : "";
    const acciones = estrella || botones ? `<span class="jg-ba-voto">${estrella}${botones}</span>` : "";
    const votos = votan.length ? `<span class="jg-ba-votos">${votan.map(o => {
      const v = objs.includes(o) ? "no" : prop || oks.includes(o) ? "si" : "";
      const kv = kp + "|" + o, nuevo = votoAntes[kv] !== undefined && votoAntes[kv] !== v;
      votoAntes[kv] = v;
      return `<span class="jg-ba-v ${v || "nada"}${nuevo ? " nuevo" : ""}" style="--c:${esc(colorDe(o))}" title="${esc(nombreDe(o))}: ${v === "no" ? "no vale" : v === "si" ? "vale" : "todavía no vota"}"><i>${v === "no" ? "✗" : v === "si" ? "✓" : ""}</i><span translate="no">${o === uid ? "Tú" : esc(corto(o))}</span></span>`;
    }).join("")}</span>` : opciones.objetar ? `<span class="jg-ba-votos vacio"></span>` : "";
    return `<li class="jg-ba-r ${x.e}${opciones.objetar ? " con-votos" : ""}${cambioP ? " cambia" : ""}" style="--c:${esc(colorDe(u))};--i:${i}">
      <span class="jg-ba-quien">${avatar(u, 22)}<span translate="no">${u === uid ? "Tú" : esc(nombreDe(u))}</span></span>
      <span class="jg-ba-txt" translate="no"><span>${s ? esc(s) : "—"}</span></span>
      <span class="jg-ba-pts" title="${ETIQUETA[x.e]}${x.de ? ` · ${x.si} de ${x.de} ✓` : ""}"><b>${x.p}</b>${x.e === "unica" || x.e === "vacia" ? "" : `<small>${ETIQUETA[x.e]}</small>`}${x.de && x.e !== "rechazo" ? `<small class="fr">${x.si}/${x.de} ✓</small>` : ""}${x.m ? `<small class="est">+${x.m} ⭐</small>` : ""}</span>${acciones}${votos}</li>`;
  }
  function tarjeta(t, c, resp, tabla, vivos, opciones = {}) {
    return `<section class="jg-ba-tarjeta">
      <h4 translate="no">${esc(t)}</h4>
      <ul>${vivos.filter(u => tabla[u]).map((u, i) => celda(u, c, tabla[u][c], (resp[u] || [])[c] || "", opciones, i)).join("")}</ul>
    </section>`;
  }
  function tarjetas(temas, resp, tabla, vivos, opciones = {}) {
    return `<div class="jg-ba-tarjetas">${temas.map((t, c) => tarjeta(t, c, resp, tabla, vivos, opciones)).join("")}</div>`;
  }
  /* La revisión va tema por tema y todos ven el mismo (`est.tema`, del
     reductor): el tema pasa cuando todos marcan «listo» o vence su plazo.
     Las sumas solo cuentan los temas ya mostrados, para no adelantar nada. */
  let temaEntrado = "";
  function escenaRevisar() {
    const vivos = activos(), tabla = tablaVivo(), c = est.tema || 0, nt = est.temas.length;
    const ultimo = c >= nt - 1;
    const suma = u => tabla[u].slice(0, c + 1).reduce((s, x) => s + x.p, 0);
    const n = vivos.length, ya = vivos.filter(listo).length;
    const miMejor = est.aj.mejor === "si" && soy() ? (est.mejores || {})[uid] : null;
    const estrellaLado = est.aj.mejor === "si" && soy() ? `<span class="jg-ba-mi-estrella">${miMejor ? `⭐ Tu favorita: <b translate="no">${esc((est.resp[miMejor.u] || [])[miMejor.c] || "")}</b>` : "⭐ Aún no votas la mejor de la ronda"}</span>` : "";
    const juez = proporcional() && est.aj.juez !== "libre" ? (est.aj.juez === "anfitrion" && !soyJefe() ? "Decide el anfitrión: todas parten con su ✓ y vale menos si lo quita." : "Todas parten con ✓ de todos. Toca ✗ para quitar tu ✓: cada ✓ que falta le resta puntos.")
      : est.aj.juez === "libre" ? "Todo lo que empieza con la letra vale."
      : est.aj.juez === "anfitrion" ? (soyJefe() ? "Tú decides: marca ✓ si vale o ✗ si no." : "Decide el anfitrión (a sus respuestas las juzgan los demás). Todos ven lo que marca.")
      : "Marca ✓ si vale o ✗ si no: todos ven lo que votó cada uno, y se anula con la mayoría de ✗.";
    const sumas = vivos.slice().sort((a, b) => suma(b) - suma(a)).map(u => `<span style="--c:${esc(colorDe(u))}"><b translate="no">${esc(nombreDe(u))}</b> +${suma(u)}</span>`).join("");
    const pasos = est.temas.map((t, i) => `<li class="${i < c ? "hecho" : i === c ? "ahora" : ""}" title="${esc(t)}" translate="no">${i < c ? "✓ " : ""}${esc(t)}</li>`).join("");
    const boton = listo(uid) ? "✓ Listo, esperando…" : ultimo ? "✓ Terminar revisión" : "✓ Siguiente tema";
    /* La ficha entra deslizándose solo al cambiar de tema: los votos y los
       «listo» repintan la escena y no deben hacerla saltar otra vez. */
    const clave = est.r + "|" + c, entra = clave !== temaEntrado, paso = Math.min(130, Math.round(1000 / n));
    temaEntrado = clave;
    return {
      sonido: entra ? () => tocaGuion(guionRevisar(vivos.filter(u => tabla[u]).map(u => ({ escribe: !!(est.resp[u] || [])[c], puntos: tabla[u][c].p > 0 })), paso, !c)) : null,
      firma: JSON.stringify(["revisar", est.r, c, est.resp, est.obj, est.ok, est.mejores, est.listosYa, est.fuera, est.jefe]),
      html: `<div class="jg-ba-dos">${papel(`<div class="jg-ba-revisar">
        <div class="jg-ba-tit">Revisemos la ronda ${est.r} <span class="jg-ba-letra chica">${esc(est.letra)}</span>${est.basta ? `<small>📣 ${est.basta.uid === uid ? "Tú gritaste" : `<span translate="no">${esc(nombreDe(est.basta.uid))}</span> gritó`} ¡Basta!</small>` : ""}</div>
        <div class="jg-ba-sub">${esc(juez)}</div>
        <ol class="jg-ba-pasos" aria-label="Temas">${pasos}</ol>
        <div class="jg-ba-sumas solo-movil">${sumas}</div>
        <div class="jg-ba-uno${entra ? " entra" : ""}" data-tema="${c}" style="--paso:${paso}ms">
          <div class="jg-ba-cual">Tema ${c + 1} de ${nt}</div>
          ${tarjeta(est.temas[c], c, est.resp, tabla, vivos, { objetar: true, obj: est.obj, ok: est.ok, mejor: true })}
        </div>
      </div>`, "suave")}
      <aside class="jg-ba-lado">
        ${letraGrande(est.letra)}
        <div class="jg-ba-lado-reloj" id="baReloj2"></div>
        <div class="jg-ba-sumas en-lado">${sumas}</div>
        ${estrellaLado}
        ${soy() ? `<button class="btn" id="baListo"${listo(uid) ? " disabled" : ""}>${boton}</button>` : ""}
        <span class="jg-ba-estado">${ya} de ${n} listos con «${esc(est.temas[c])}»</span>
      </aside></div>`
    };
  }

  /* --- charla y final --- */
  /* El podio: tres escalones (2.º, 1.º, 3.º) con su foto, y los premios. */
  let galeriaEntra = false, galeriaVista = false;
  function podio(orden, d) {
    const top = orden.slice(0, 3);
    const esc3 = [top[1], top[0], top[2]];
    const jug = u => est.jugadores.find(j => j.uid === u) || { uid: u };
    const escalon = (u, k) => {
      if (!u) return `<div class="jg-ba-escalon vacio"></div>`;
      const i = orden.indexOf(u), st = est.stats[u] || {};
      const gana = d && d.ganador === u;
      return `<div class="jg-ba-escalon p${i + 1}${est.fuera[u] ? " fuera" : ""}" style="--c:${esc(colorDe(u))}">
        ${gana ? `<span class="corona">👑</span>` : ""}
        <span class="jg-ba-ava jg-con-marco">${ctx.avatar ? ctx.avatar(jug(u), i === 0 ? 64 : 50) : ""}</span>
        <b translate="no">${esc(nombreDe(u))}</b>
        <em class="total">${est.puntos[u] || 0}<small> pts</small></em>
        <div class="bloque"><span>${["🥇", "🥈", "🥉"][i]}</span><small>${st.unicas || 0} únicas${st.estrellas ? ` · ${st.estrellas} ⭐` : ""}</small></div>
      </div>`;
    };
    return `<div class="jg-ba-podio3${galeriaEntra ? " entra" : ""}">${esc3.map(escalon).join("")}</div>`;
  }
  function premios(us) {
    const h = est.historial, out = [];
    const max = (f, min = 1) => { const v = Math.max(0, ...us.map(f)); return v >= min ? { v, quien: us.filter(u => f(u) === v) } : null; };
    const st = u => est.stats[u] || {};
    const pone = (ico, tit, m, txt) => { if (m && m.quien.length <= 2) out.push(`<li><span>${ico}</span><b>${tit}</b><em translate="no">${m.quien.map(u => esc(nombreDe(u))).join(" y ")}</em><small>${txt(m.v)}</small></li>`); };
    pone("🌟", "La más original", max(u => st(u).solas || 0), v => v + (v > 1 ? " respuestas" : " respuesta") + " que nadie más pensó");
    pone("⭐", "Favorita del público", max(u => st(u).estrellas || 0), v => v + (v > 1 ? " votos" : " voto") + " a la mejor");
    pone("📣", "La más rápida", max(u => st(u).bastas || 0), v => v + (v > 1 ? " veces" : " vez") + " gritó ¡Basta!");
    let mr = null;
    h.forEach(r => us.forEach(u => { const v = (r.suma || {})[u] || 0; if (!mr || v > mr.v) mr = { v, u, l: r.letra }; }));
    if (mr && mr.v) out.push(`<li><span>🔥</span><b>Mejor ronda</b><em translate="no">${esc(nombreDe(mr.u))}</em><small>+${mr.v} con la ${esc(mr.l)}</small></li>`);
    const remonta = (() => {
      if (h.length < 2) return null;
      const ac = acumulados(h);
      let m = null;
      for (const u of us) { const peor = Math.max(...h.map((_, i) => puestos(ac, i + 1, us)[u])), fin = puestos(ac, h.length, us)[u], d = peor - fin; if (d > 0 && (!m || d > m.d)) m = { u, d }; }
      return m;
    })();
    if (remonta && remonta.d >= 2) out.push(`<li><span>🚀</span><b>La remontada</b><em translate="no">${esc(nombreDe(remonta.u))}</em><small>subió ${remonta.d} puestos</small></li>`);
    return out.length ? `<ul class="jg-ba-premios${galeriaEntra ? " entra" : ""}">${out.map((x, i) => x.replace("<li>", `<li style="--i:${i}">`)).join("")}</ul>` : "";
  }
  function escenaGaleria(enCharla) {
    const h = est.historial;
    galeriaEntra = !galeriaVista;
    if (verRonda < 0 || verRonda >= h.length) verRonda = h.length - 1;
    const d = enCharla ? est.decidido : { ganador: est.ganador, motivo: est.motivo };
    const todos = est.jugadores.map(j => j.uid);
    const orden = todos.slice().sort((a, b) => (est.puntos[b] || 0) - (est.puntos[a] || 0) || ((est.stats[b] || {}).unicas || 0) - ((est.stats[a] || {}).unicas || 0));
    const sel = h[verRonda];
    const destacadas = [];
    for (const r of h) for (const u of Object.keys(r.tabla)) r.tabla[u].forEach((x, c) => { if (x.e === "sola" || x.m) destacadas.push({ u, t: r.resp[u][c], tema: est.temas[c], l: r.letra, m: x.m || 0, sola: x.e === "sola" }); });
    destacadas.sort((a, b) => b.m - a.m);
    const vivos = sel ? Object.keys(sel.tabla) : [];
    const n = activos().length, ya = activos().filter(listo).length;
    const resto = orden.slice(3);
    return {
      firma: JSON.stringify(["gal", enCharla, h.length, verRonda, est.listosYa, d, est.fuera]),
      html: papel(`<div class="jg-ba-galeria">
        <div class="jg-ba-tit grande">${d && d.motivo === "abandono" ? "Partida terminada por abandono" : d && d.ganador ? `🏆 ${d.ganador === uid ? "¡Ganaste!" : "Ganó " + esc(nombreDe(d.ganador))}` : "🤝 Empate"}</div>
        ${podio(orden, d)}
        ${resto.length ? `<ol class="jg-ba-podio" start="4">${resto.map((u, i) => `<li class="${est.fuera[u] ? "fuera" : ""}" style="--c:${esc(colorDe(u))}"><span>${i + 4}.</span><b translate="no">${esc(nombreDe(u))}</b><em>${est.puntos[u] || 0}</em><small>${(est.stats[u] || {}).unicas || 0} únicas · ${(est.stats[u] || {}).bastas || 0} ¡Basta!</small></li>`).join("")}</ol>` : ""}
        ${enCharla ? `<div class="jg-ba-charla">💬 <b>Tiempo para conversar.</b> Lean las respuestas entre todos, discutan las polémicas y rían un rato. Entren a la voz si quieren hablar. <span id="baCharla"></span></div>` : ""}
        ${premios(todos)}
        ${h.length ? `<div class="jg-ba-tit">📈 Ronda a ronda</div><div class="jg-ba-evolucion${galeriaEntra ? " entra" : ""}">${planilla(h, todos, { final: true })}${h.length < 2 ? "" : `<figure>${grafico(h, todos)}<figcaption>El puesto de cada uno, ronda a ronda</figcaption></figure>`}</div>` : ""}
        ${destacadas.length ? `<div class="jg-ba-tit">🌟 Respuestas para recordar</div><div class="jg-ba-sugs">${destacadas.slice(0, 18).map(x => `<span class="jg-ba-sug ya" style="--c:${esc(colorDe(x.u))}" title="${esc(x.tema)} · ${esc(x.l)} · ${esc(nombreDe(x.u))}" translate="no">${x.m ? "⭐".repeat(Math.min(3, x.m)) + " " : ""}${esc(x.t)}<small>${esc(x.tema)}</small></span>`).join("")}</div>` : ""}
        ${h.length ? `<div class="jg-ba-pestanas">${h.map((r, i) => `<button class="${i === verRonda ? "sel" : ""}" data-ronda="${i}">Ronda ${r.r} · <b>${esc(r.letra)}</b></button>`).join("")}</div>
          ${sel ? tarjetas(est.temas, sel.resp, sel.tabla, vivos) : ""}` : `<div class="jg-ba-aviso">No se alcanzó a jugar ninguna ronda.</div>`}
        ${enCharla && soy() ? `<div class="jg-ba-acciones"><button class="btn" id="baFinCharla"${listo(uid) ? " disabled" : ""}>${listo(uid) ? "✓ Esperando a los demás" : "✓ Ya leímos, terminar"}</button><span class="jg-ba-sub">${ya} de ${n} listos</span></div>` : ""}
      </div>`, "suave")
    };
  }

  /* ---------- pintar ---------- */
  function pinta() {
    if (!host || !est) return;
    const v = vista();
    const previa = vistaVista, cambioVista = v !== vistaVista;
    vistaVista = v;
    voz.actualizar(soy(), p && p.origen);
    let fase;
    if (v === "espera") fase = "Esperando a que entre la gente…";
    else if (v === "arranque") fase = "Preparando la mesa…";
    else if (v === "temas") fase = "Eligiendo los temas";
    else if (v === "intro") fase = "¡Empieza el Basta!";
    else if (v === "resumen") fase = `Fin de la ronda ${est.r - 1}`;
    else if (v === "ruleta") fase = `Ronda ${est.r}: sorteando la letra…`;
    else if (v === "escribir") fase = `Ronda ${est.r}: letra ${est.letra}`;
    else if (v === "revisar") fase = `Revisando la ronda ${est.r}: tema ${(est.tema || 0) + 1} de ${est.temas.length}`;
    else if (v === "charla") fase = "Tiempo para conversar";
    else fase = est.motivo === "abandono" ? "Partida terminada por abandono" : est.ganador ? (est.ganador === uid ? "🏆 ¡Ganaste el Basta!" : "Ganó " + nombreDe(est.ganador)) : "Empate";
    set("baFase", fase, `<span class="jg-ba-fase" translate="no">${esc(fase)}</span>`);
    host.querySelector(".jg-basta").dataset.vista = v;
    if (v !== "espera") asientos(v); else set("baAsientos", "espera", "");

    let pieza;
    if (v === "espera") pieza = { firma: "espera", html: papel(`<div class="jg-ba-portada"><div class="flota" aria-hidden="true">${"ABCDEFGM".split("").map((l, i) => `<i style="--i:${i};--y:${12 + i * 37 % 70}%">${l}</i>`).join("")}</div><div class="timbre"><span>¡BASTA!</span></div><p>Cuando entren todos se eligen los temas y empieza la primera ronda.</p></div>`, "centro suave") };
    else if (v === "arranque") pieza = { firma: "arranque", html: papel(`<div class="jg-ba-aviso grande"><span class="jg-ba-reparte" aria-hidden="true"><i></i><i></i><i></i></span>Repartiendo hojas…</div>`, "centro suave") };
    else if (v === "temas") pieza = { firma: "temas", html: escenaTemas() };
    else if (v === "intro") pieza = { firma: "intro|" + est.temas.join(","), html: papel(escenaIntro(), "centro suave"), sonido: () => tocaGuion(guionIntro(est.temas.length)) };
    else if (v === "resumen") pieza = { firma: "resumen|" + est.r, html: papel(escenaResumen(), "centro suave"), sonido: suenaPlanilla };
    else if (v === "ruleta") pieza = { firma: "ruleta|" + est.r, html: papel(escenaRuleta(), "centro limpio") };
    else if (v === "escribir" && soy()) { preparaBorrador(); pieza = { firma: "escribir|" + est.r, html: escenaEscribir() }; }
    else if (v === "escribir") pieza = { firma: "mira|" + est.r, html: papel(`<div class="jg-ba-aviso grande">${letraGrande(est.letra)}✍️ Están escribiendo…<br><small>Verás las respuestas cuando se revisen.</small></div>`, "centro limpio") };
    else if (v === "revisar") pieza = escenaRevisar();
    else pieza = escenaGaleria(v === "charla");
    /* Cambiar de etapa es dar vuelta la hoja, salvo de la letra a escribir:
       ahí la letra vuela a su sitio. Al abrir la sala (`antes` vacío) y de
       la charla al final, que es la misma hoja, no se mueve nada. */
    const vivo = antes !== null && cambioVista && previa && previa !== "espera";
    const deRuleta = vivo && previa === "ruleta", mismaHoja = previa === "charla" && v === "fin";
    const rodo = deRuleta ? host.querySelector("#baRodillo") : null, rectLetra = rodo && rodo.getBoundingClientRect();
    const vuelta = vivo && !deRuleta && !mismaHoja ? hojaVieja(capa(), host.querySelector("#baEscena .jg-ba-papel")) : null;
    const cambio = set("baEscena", pieza.firma, pieza.html);
    if (cambio) for (const k of ["baGuia", "baLista", "baJefe", "baVan", "baEmpieza", "baPopulares", "baAvisoBasta"]) delete firmas[k];
    if (cambio && cambioVista && v === "temas") temasVistos = null;
    if (cambio && vuelta) { vuelta(); callaBa(); sonBa("hoja"); }
    if (cambio && rectLetra) { vuelaDesde(host.querySelector("#baEscena .jg-ba-letra.grande"), rectLetra, 600); tocaGuion([[430, "nota", { pan: 0.3 }]]); }
    if (cambio && v === "ruleta") echaARodar();
    if (cambio && v === "resumen") animaPlanilla(host.querySelector("#baEscena .jg-ba-planilla"));
    if (cambio && (v === "charla" || v === "fin")) entraGaleria(antes !== null && !mismaHoja);
    if (cambio && pieza.sonido && antes !== null) pieza.sonido();
    if (v === "temas") pintaTemas();
    if (v === "escribir" && soy()) {
      if (cambio) { ajustaRenglones(); marcaCampos(); const f = host.querySelector(".jg-ba-campos input"); if (f && cambioVista) f.focus({ preventScroll: true }); }
      avisoBasta(); estadoEscribir();
    }

    let pie;
    if (v === "espera") pie = "Pásale el enlace de la sala a tus amigos: de 2 a 12.";
    else if ((v === "escribir" || v === "ruleta") && est.aj.puntaje === "proporcional") pie = "Única 10, repetida 5 y 20 si nadie más contestó ese tema, multiplicado por la parte de ✓ que te dejen al revisar (4 de 5 ✓ en una única son 8)." + (est.aj.mejor === "si" ? " La mejor respuesta de la ronda suma 1 por cada voto." : "");
    else if (v === "escribir" || v === "ruleta") pie = (est.aj.puntaje === "clasico" ? "10 puntos por respuesta única, 5 si alguien más puso lo mismo y 20 si nadie más contestó ese tema." : "10 puntos por respuesta única y 5 si alguien más puso lo mismo.") + (est.aj.mejor === "si" ? " La mejor respuesta de la ronda suma 1 por cada voto." : "");
    else if (v === "revisar") pie = "Las respuestas iguales (sin tildes ni artículos) cuentan como repetidas. Lo que no empieza con la letra no vale.";
    else if (v === "charla" || v === "fin") pie = "Gana quien sumó más puntos; a igualdad, quien tuvo más respuestas únicas.";
    else pie = "";
    set("baPie", pie, pie ? `<span>💡 ${esc(pie)}</span>` : "");
    reloj();
  }

  /* El podio se anima una sola vez: después la hoja se repinta con cada
     «ya leímos» y al mirar otra ronda. */
  function entraGaleria(vivo) {
    if (galeriaVista) return;
    galeriaVista = true;
    if (!vivo) { host.querySelectorAll("#baEscena .entra").forEach(e => e.classList.remove("entra")); return; }
    host.querySelectorAll("#baEscena .jg-ba-escalon .total").forEach(e => cuenta(e, 0, parseInt(e.textContent, 10) || 0, 900, e.closest(".p1") ? 1300 : e.closest(".p2") ? 700 : 200));
    const d = est.decidido || { ganador: est.ganador };
    tocaGuion(guionPodio(host.querySelectorAll("#baEscena .jg-ba-escalon").length, host.querySelectorAll("#baEscena .jg-ba-premios li").length, !!d.ganador));
    setTimeout(() => { if (muerto || !est) return; if (d.ganador) confeti(capa(), est.jugadores.map(j => j.color || "#d6332a").concat("#fff3a3", "#b9d3ef")); }, 1700);
  }

  /* La planilla suena con las filas que de verdad se mueven. */
  function suenaPlanilla() {
    const filas = [...host.querySelectorAll("#baEscena .jg-ba-planilla tbody tr")], de = filas.map(f => Number(f.dataset.de));
    tocaGuion(guionPlanilla(filas.length, de.some((x, i) => i && x > de[i - 1])));
  }

  let ticSonado = "", finSonado = 0, gritado = 0;
  function reloj() {
    const el = host && host.querySelector("#baReloj");
    if (!el || !est) return;
    const v = vistaVista, t = ahora();
    let s = "", urge = false;
    if ((v === "temas" || v === "escribir" || v === "revisar" || v === "charla") && est.plazo) {
      const q = est.plazo - t;
      const sinReloj = (v === "escribir" && !est.aj.tiempo && !est.basta) || (v === "revisar" && !est.aj.revision);
      s = sinReloj ? "⏱ sin reloj" : v === "escribir" && q <= 0 ? (est.basta ? "📣 ¡Basta!" : "✋ ¡Tiempo!")
        : ({ temas: "📝 ", escribir: est.basta ? "📣 " : "✍️ ", revisar: "👀 ", charla: "💬 " }[v]) + mmss(q);
      urge = !sinReloj && q <= 10000 && q > 0 && v !== "charla";
    }
    el.classList.toggle("urge", urge);
    /* El círculo rojo de la letra se gasta con el tiempo que queda. */
    const total = v === "escribir" ? (est.basta ? BA_GRACIA[est.aj.cierre] || 1 : est.aj.tiempo * 1000) : v === "revisar" ? est.aj.revision * 1000 : v === "temas" ? est.plazo - est.desde : 0;
    const gira = host.querySelector(".jg-ba-letra.grande");
    if (gira) gira.style.setProperty("--q", total ? Math.max(0, Math.min(1, (est.plazo - t) / total)).toFixed(3) : "1");
    host.querySelector(".jg-basta").classList.toggle("apura", urge && v === "escribir");
    const seg = Math.ceil((est.plazo - t) / 1000);
    if (urge && v === "escribir" && seg <= 5 && ticSonado !== est.r + "." + seg) { ticSonado = est.r + "." + seg; sonBa("reloj", { i: seg % 2, v: 1 - seg / 6, vol: 1.3 - seg * 0.12 }); }
    if (v === "escribir" && est.aj.tiempo && !est.basta && est.plazo && t >= est.plazo && t < est.plazo + 1200 && finSonado !== est.r) { finSonado = est.r; sonBa("tiempo"); }
    const solo = v === "temas" && host.querySelector("#baSolo");
    if (solo) { const s4 = (soyJefe() ? "Si no, empieza sola en " : "Empieza sola en ") + mmss(est.plazo - t); if (solo.textContent !== s4) solo.textContent = s4; }
    const sg = host.querySelector("#baSigue");
    if (sg && v === "resumen") {
      const q = est.desde + BA_RESUMEN_MS - t, s5 = mmss(q);
      if (sg.textContent !== s5) sg.textContent = s5;
      host.querySelector("#baSigueBarra").style.width = Math.max(0, Math.min(100, 100 * q / BA_RESUMEN_MS)) + "%";
    }
    if (el.textContent !== s) el.textContent = s;
    const r2 = host.querySelector("#baReloj2");
    if (r2) { r2.classList.toggle("urge", urge); const s2 = s.replace(/^\S+ /, ""); if (r2.textContent !== s2) r2.textContent = s2; }
    /* Vencido el plazo (el reloj o un ¡Basta! al instante), la hoja se
       cierra: lo que se escribiera ya no llegaría antes del `cierra`. */
    if (v === "escribir" && est.plazo && t >= est.plazo) {
      const hoja = host.querySelector(".jg-ba-escribir");
      if (hoja && !hoja.classList.contains("cerrada")) {
        hoja.classList.add("cerrada");
        for (const inp of hoja.querySelectorAll("input")) inp.readOnly = true;
        for (const b of host.querySelectorAll("#baBasta, #baTermine")) b.disabled = true;
        const est2 = host.querySelector("#baEstado");
        if (est2) est2.textContent = "✋ ¡Lápices abajo!";
      }
    }
    const c2 = host.querySelector("#baCuenta2");
    if (c2) { const s2 = mmss(est.plazo - t); if (c2.textContent !== s2) c2.textContent = s2; }
    const ch = host.querySelector("#baCharla");
    if (ch) { const s3 = "Quedan " + mmss(est.plazo - t) + "."; if (ch.textContent !== s3) ch.textContent = s3; }
  }

  /* En pantalla completa la hoja ocupa todo el alto: los renglones de los
     campos crecen hasta llenarla (entre 34 y 58 px). Se mide contra el alto
     de la ventana y no contra la hoja, que crece con los renglones: medir la
     hoja los haría crecer sin fin. */
  let renglonFirma = "";
  function ajustaRenglones() {
    const campos = host && host.querySelector(".jg-ba-campos"), mesa = host && host.querySelector(".jg-basta");
    if (!mesa) return;
    if (!campos || !document.documentElement.classList.contains("jg-inm")) {
      if (renglonFirma) { mesa.style.removeProperty("--ba-r"); mesa.style.removeProperty("--ba-cols"); renglonFirma = ""; }
      return;
    }
    const caja = campos.closest("#pantalla") || document.scrollingElement;
    const ancho = campos.clientWidth, n = est.temas.length;
    const arriba = campos.getBoundingClientRect().top - caja.getBoundingClientRect().top + caja.scrollTop;
    const libre = caja.clientHeight - arriba - 84;
    /* En el celular todos los temas tienen que verse sin deslizar: dos columnas
       de pie, tres o cuatro acostado, y el renglón, lo que alcance. */
    if (document.documentElement.classList.contains("jg-cel")) {
      const lado = host.querySelector(".jg-ba-lado"), debajo = lado && getComputedStyle(lado).position === "sticky" && lado.offsetWidth > ancho ? lado.offsetHeight : 0;
      const cs = n <= 4 && ancho < 500 ? 1 : Math.min(n, Math.max(2, Math.floor(ancho / 150)));
      const alto = document.documentElement.classList.contains("jg-cel-teclado") ? 48 : Math.floor((caja.clientHeight - arriba - debajo - 22) / Math.ceil(n / cs));
      ponRenglones(cs, Math.max(23, Math.min(50, Math.floor(alto / 2))));
      return;
    }
    /* Las menos columnas que dejen renglones cómodos (≥ 44 px): campos
       anchos y letra grande; si no alcanza, las más que quepan. */
    const tope = Math.max(1, Math.min(4, Math.floor((ancho + 30) / 270), n));
    const alto = c => Math.floor(libre / (2 * Math.ceil(n / c)));
    let cols = tope;
    for (let c = 1; c <= tope; c++) if (alto(c) >= 44) { cols = c; break; }
    if (cols === 1 && tope > 1 && n > 4) cols = 2;
    const r = Math.max(34, Math.min(60, alto(cols)));
    ponRenglones(cols, r);
  }
  function ponRenglones(cols, r) {
    const mesa = host.querySelector(".jg-basta"), firma = cols + "|" + r;
    if (firma === renglonFirma) return;
    renglonFirma = firma;
    mesa.style.setProperty("--ba-r", r + "px");
    mesa.style.setProperty("--ba-cols", String(cols));
  }

  function alTic() {
    if (!est || muerto) return;
    const v = vista();
    if (v === "escribir") ajustaRenglones(); else if (renglonFirma) ajustaRenglones();
    if (v !== vistaVista) pinta(); else reloj();
    if (v === "ruleta" && rodillo) rodillo.paso();   // por si el navegador frenó los cuadros
  }

  /* ---------- jugadas del reloj ---------- */
  function claveEtapa() { return est.etapa === "arranque" ? "arranca" : [est.etapa, est.r, est.etapa === "revisar" ? est.tema : ""].join("."); }
  function programa() {
    programaEnvioFinal();
    clearTimeout(tAuto);
    if (!soy() || !est || est.fase !== "jugando") return;
    const slot = activos().indexOf(uid);
    if (slot < 0) return;
    let jug, cuando;
    if (est.etapa === "arranque") { jug = { t: "arranca" }; cuando = 0; }
    else if (["temas", "escribir", "revisar", "charla"].includes(est.etapa)) {
      jug = { t: "cierra", r: est.r, e: est.etapa };
      if (est.etapa === "revisar") jug.c = est.tema;
      cuando = est.completa ? 0 : est.plazo + (est.etapa === "escribir" ? BA_HOLGURA_ESCRIBIR : HOLGURA);
    } else return;
    const clave = claveEtapa();
    if (hecho === clave && Date.now() - hechoEn < 5000) return;
    const espera = Math.max(0, cuando - ahora()) + slot * RELEVO_MS;
    tAuto = setTimeout(async () => {
      if (muerto || !est || est.fase !== "jugando" || claveEtapa() !== clave) return;
      hecho = clave; hechoEn = Date.now();
      try { await jugar({ ...jug, uid, at: ahora() }); } catch (e) { hecho = ""; }
      if (!muerto) setTimeout(() => { if (!muerto) programa(); }, 5200);
    }, espera);
  }

  /* Los temas de esta sala suman en los populares: los escribe el jefe, una vez. */
  function cuentaTemas() {
    if (!soy() || est.jefe !== uid || est.r < 1 || !est.temas.length) return;
    const k = "basta.cuenta." + pid;
    try { if (localStorage.getItem(k)) return; localStorage.setItem(k, "1"); } catch (e) { return; }
    for (const t of est.temas) fb.sumaTemaBasta(claveTemaBasta(t), t).catch(() => {});
  }

  /* ---------- lo que hace la gente ---------- */
  function alEscribir(ev) {
    const inp = ev.target.closest && ev.target.closest(".jg-ba-campos input");
    if (!inp || !est || vistaVista !== "escribir" || borrador.r !== est.r) return;
    const c = Number(inp.getAttribute("data-c"));
    const largo = (borrador.x[c] || "").length;
    borrador.x[c] = inp.value.slice(0, BA_LARGO);
    if (borrador.x[c].length !== largo) sonTecla(borrador.x[c].length < largo);
    marcaCampos();
    estadoEscribir();
    clearTimeout(tEnvio);
    tEnvio = setTimeout(() => manda(), ENVIO_MS);
  }
  function alSalirCampo(ev) {
    if (ev.target.closest && ev.target.closest(".jg-ba-campos input") && vistaVista === "escribir") { clearTimeout(tEnvio); manda(); }
  }
  function alTecla(ev) {
    const inp = ev.target.closest && ev.target.closest(".jg-ba-campos input");
    if (inp && ev.key === "Enter") {
      ev.preventDefault();
      const todos = [...host.querySelectorAll(".jg-ba-campos input")];
      const i = todos.indexOf(inp);
      if (todos[i + 1]) todos[i + 1].focus(); else { inp.blur(); host.querySelector("#baBasta")?.focus(); }
    }
  }

  async function alClic(ev) {
    if (!est) return;
    const ronda = ev.target.closest("[data-ronda]");
    if (ronda) { verRonda = Number(ronda.getAttribute("data-ronda")); pinta(); return; }
    if (est.fase !== "jugando") return;
    if (vistaVista === "temas") {
      if (ev.target.closest("#baAgrega button")) {
        ev.preventDefault();
        const inp = host.querySelector("#baNuevo");
        if (inp && !inp.value.trim()) inp.focus(); else mandaTema();
        return;
      }
      const pes = ev.target.closest("[data-pestana]");
      if (pes) { pestana = pes.getAttribute("data-pestana"); sonBa("toque"); pintaTemas(); return; }
      const s = ev.target.closest("[data-sug]");
      if (s && !s.disabled) { desdeSug = s.getBoundingClientRect(); agregaTema(s.getAttribute("data-sug")); return; }
      const q = ev.target.closest("[data-quita]");
      if (q) { quitaTema(q.getAttribute("data-quita")); return; }
      if (ev.target.closest("[data-ideas]")) { vueltaIdeas++; sonBa("ideas"); pintaTemas(); return; }
      if (ev.target.closest("[data-azar]")) { ponLista(BA_BANCO.slice().sort(() => Math.random() - 0.5).slice(0, est.aj.cuantos)); sonBa("baraja"); return; }
      if (ev.target.closest("[data-clasicos]")) { ponLista(BA_CLASICOS.slice(0, est.aj.cuantos)); sonBa("baraja"); return; }
      if (ev.target.closest("[data-vaciar]")) { ponLista([]); return; }
      if (ev.target.closest("[data-empieza]") && soyJefe()) {
        ev.target.closest("[data-empieza]").disabled = true;
        sonBa("toque");
        jugar({ t: "empieza", uid, at: ahora() }).catch(e => console.warn("[basta] empezar", e));
      }
      return;
    }
    if (vistaVista === "escribir") {
      if (ev.target.closest("#baBasta")) {
        if (est.basta || !completasBasta(borrador.x.map(s => s.trim()), est.letra)) return;
        clearTimeout(tEnvio);
        sonBa("mano");
        const r = est.r;
        if (await manda("forzar") && est.etapa === "escribir" && est.r === r) {
          jugar({ t: "basta", uid, r, at: ahora() }).catch(e => console.warn("[basta] basta", e));
        }
        return;
      }
      if (ev.target.closest("#baTermine") && !listo(uid)) {
        clearTimeout(tEnvio);
        const r = est.r;
        await manda();
        if (est.etapa === "escribir" && est.r === r) jugar({ t: "listo", uid, r, e: "escribir", at: ahora() }).catch(() => {});
      }
      return;
    }
    if (vistaVista === "revisar") {
      const m = ev.target.closest("[data-mejor]");
      if (m) {
        const u = m.getAttribute("data-mejor"), c = Number(m.getAttribute("data-c"));
        const mi = (est.mejores || {})[uid], quita = mi && mi.u === u && mi.c === c;
        sonBa(quita ? "borra" : "estrella", { v: 3 });
        if (!quita) estrellas(capa(), m);
        jugar({ t: "mejor", uid, r: est.r, u, c, ...(quita ? { no: true } : {}), at: ahora() }).catch(e => console.warn("[basta] mejor", e));
        return;
      }
      const o = ev.target.closest("[data-voto]");
      if (o && proporcional()) {
        /* Todos parten con ✓: el ✗ quita el mío y el ✓ lo devuelve. */
        const u = o.getAttribute("data-u"), c = Number(o.getAttribute("data-c"));
        const quitado = ((((est.obj || {})[u] || {})[c]) || []).includes(uid);
        const quiero = o.getAttribute("data-voto") === "no" ? !quitado : false;
        if (quiero === quitado) return;
        sonBa(quiero ? "tacha" : "visto");
        jugar(quiero ? { t: "objeta", uid, r: est.r, u, c, at: ahora() } : { t: "objeta", uid, r: est.r, u, c, no: true, at: ahora() }).catch(e => console.warn("[basta] voto", e));
        return;
      }
      if (o) {
        const u = o.getAttribute("data-u"), c = Number(o.getAttribute("data-c"));
        const t = o.getAttribute("data-voto") === "no" ? "objeta" : "aprueba";
        const mia = ((((est[t === "objeta" ? "obj" : "ok"] || {})[u] || {})[c]) || []).includes(uid);
        sonBa(mia ? "borra" : t === "objeta" ? "tacha" : "visto");
        jugar(mia ? { t, uid, r: est.r, u, c, no: true, at: ahora() } : { t, uid, r: est.r, u, c, at: ahora() }).catch(e => console.warn("[basta] voto", e));
        return;
      }
      if (ev.target.closest("#baListo") && !listo(uid)) jugar({ t: "listo", uid, r: est.r, e: "revisar", c: est.tema, at: ahora() }).catch(() => {});
      return;
    }
    if (vistaVista === "charla" && ev.target.closest("#baFinCharla") && !listo(uid)) jugar({ t: "listo", uid, e: "charla", at: ahora() }).catch(() => {});
  }

  /* Las ✗ que pusieron los demás: la mía ya sonó al tocarla. */
  const ajenas = obj => Object.values(obj || {}).reduce((s, deUno) => s + Object.values(deUno || {}).reduce((k, l) => k + (l || []).filter(u => u !== uid).length, 0), 0);

  function actualizar(partida, estado) {
    p = partida; est = estado;
    if (antes && est.etapa === "escribir") {
      if (est.basta && !antes.basta && gritado !== est.r) {
        gritado = est.r;      // `manda()` vuelve a entrar aquí antes de que `antes` se ponga al día: sin esto el grito suena dos veces
        const u = est.basta.uid;
        grito(capa(), { avatar: ctx.avatar ? ctx.avatar(jugadorDe(u) || { uid: u }, 44) : "", quien: `<b translate="no">${esc(u === uid ? "¡Tú!" : nombreDe(u))}</b>`, color: colorDe(u), corto: est.aj.cierre !== "basta0" });
        sonBa("basta");
        if (u !== uid) manda();
      }
      const nuevos = (est.llenos || []).filter(u => !(antes.llenos || []).includes(u) && u !== uid).length;
      if (nuevos && !est.basta) sonBa("listo");
    }
    if (antes && est.etapa === "revisar" && antes.etapa === "revisar") {
      if (est.tema === antes.tema && est.r === antes.r && ajenas(est.obj) > ajenas(antes.obj)) sonBa("reclamo");
    }
    if (antes && est.etapa === "temas" && antes.etapa === "temas") {
      const n = (est.temas || []).length, m = (antes.temas || []).length;
      if (n === m + 1) sonBa("nota"); else if (n < m) sonBa("despega"); else if (n > m && !soyJefe()) sonBa("baraja");
    }
    pinta();
    antes = est;
    programa();
    cuentaTemas();
    if (est.ganador !== null && est.ganador !== undefined && !(p.fin && p.fin.at)) terminar(est.ganador, est.motivo);
  }

  /* La nota de escribir un tema (＋ o Intro): si ya está, la que lo tiene
     se sacude en vez de no pasar nada. */
  async function mandaTema() {
    const inp = host && host.querySelector("#baNuevo");
    if (!inp) return;
    const t = limpiaTemaBasta(inp.value), n = normaBasta(t, true);
    if (t && enLista(t)) {
      const ya = [...host.querySelectorAll("#baLista .jg-ba-tema")].find(e => normaBasta(e.dataset.tema, true) === n);
      if (ya) { ya.classList.remove("repe", "nuevo"); void ya.offsetWidth; ya.classList.add("repe"); }
    }
    if (await agregaTema(t)) { inp.value = ""; if (!inp.closest("form").hidden) inp.focus({ preventScroll: true }); }
  }
  function alEnviarForm(ev) {
    if (ev.target && ev.target.id === "baAgrega") { ev.preventDefault(); mandaTema(); }
  }
  return { montar, actualizar, destruir };
}
