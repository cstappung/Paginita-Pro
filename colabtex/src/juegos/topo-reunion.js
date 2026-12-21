/* ============================================================
   El Topo — la reunión y la expulsión (equipo Jugabilidad).

   Pantalla completa propia dentro de la escena (contrato §6), no una
   ventanita:
   1. **Llamado** (2 s): sirena y el cartel «¡Reunión!» o «Cuerpo
      encontrado» con el retrato de quien cayó.
   2. **Mesa**: los retratos de todos (de `elenco.retrato`), quién llamó,
      a quién encontraron y en qué sala, quién cayó desde la reunión
      anterior, el reloj de charla → votación, el chat de texto de la sala
      y la voz opcional (`voz-barra.js`, la de Basta). Al votar, el retrato
      dice «votó» pero no a quién.
   3. **Recuento**: al cerrarse, cada voto cae como una ficha del color de
      quien votó sobre el retrato votado (o sobre «Saltar»).
   4. **Expulsión**: la Lombriz Ascensor se traga a quien salió (escena
      `expulsa`; `nadie` si hubo empate). La opción «confirmar
      expulsiones» decide si la escena muestra lo que era.

   Lo que alguien escribe en el chat sale también como un globo sobre su
   retrato durante unos segundos.

   Todo lo que decide la reunión sigue en `redTopo` (motor.js): esto solo
   pinta y manda `{t:"vota"}`. El chat es el de la sala (`chat/<pid>`),
   filtrado a lo dicho desde que empezó la reunión. Los fantasmas no
   votan ni hablan: ven la reunión, sin campo de texto ni voz.

   crearReunion(op) → { actualiza(est, p), destruir() }
     op = { uid, pid, host, elenco, ahora, nombre(u), asiento(u),
            salaDe(x, y) → nombre, manda(j), puedeVotar(), vivo(u),
            jugador(), confirma(p), sonido(n) }
   ============================================================ */
import * as fb from "../fb-juegos.js";
import { crearBarraVoz } from "./voz-barra.js";
import { TP_COLORES } from "./topo-estilo.js";
import { ico } from "./topo-iconos.js";

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LLAMADO_MS = 2000;     // el cartel del llamado
const FICHA_MS = 150;        // entre ficha y ficha del recuento
const ESCENA_MS = 2000;      // desde que se cierra la votación hasta que empieza la escena (TP_T.expulsion = 7 s)
const GLOBO_MS = 6000;       // lo que dura el globo de un mensaje sobre el retrato

export function crearReunion(op) {
  const { uid, pid, host, ahora } = op;
  let capa = null, est = null, p = null, voz = null, chatOff = null, chat = [], vista = "", reuN = -1;
  let llamadoHasta = 0, voto = null, firmaMesa = "", firmaChat = "", recuentoDesde = 0, muerto = false;
  const retratos = new Map();

  /* Los retratos, una vez por asiento y cara, como imagen (el canvas de Personajes se copia). */
  function retrato(asiento, cara = "normal") {
    const k = asiento + "|" + cara;
    if (!retratos.has(k)) {
      let src = "";
      try { const c = op.elenco && op.elenco.retrato(asiento, cara); if (c && c.toDataURL) src = c.toDataURL(); } catch (e) { console.warn("[topo] retrato", e); }
      retratos.set(k, src);
    }
    return retratos.get(k);
  }
  const color = u => TP_COLORES[(op.asiento(u) ?? 0) % TP_COLORES.length];
  const img = (u, cara) => { const s = retrato(op.asiento(u) ?? 0, cara); return s ? `<img src="${s}" alt="" draggable="false">` : `<i class="sin" style="--c:${color(u)}"></i>`; };

  function abre() {
    if (capa) return;
    capa = document.createElement("div");
    capa.className = "jg-tp2-reu";
    capa.innerHTML = `<div class="jg-tp2-reu-llamado" hidden></div>
      <div class="jg-tp2-reu-mesa" hidden>
        <header class="cab"></header>
        <div class="cuerpo">
          <section class="retratos" aria-label="Quiénes están en la reunión"></section>
          <aside class="charla">
            <div class="voz"></div>
            <ol class="msgs" aria-live="polite"></ol>
            <form class="escribe"><input maxlength="300" placeholder="Escribe a la reunión…" aria-label="Mensaje para la reunión" translate="no"><button class="btn" type="submit" aria-label="Enviar">${ico("flecha")}</button></form>
          </aside>
        </div>
        <footer class="pie"></footer>
      </div>
      <div class="jg-tp2-reu-escena" hidden></div>`;
    host.appendChild(capa);
    capa.addEventListener("click", alClic);
    capa.querySelector("form.escribe").addEventListener("submit", alEscribir);
    voz = crearBarraVoz({ uid, pid, clave: "topo", nota: "Solo durante la reunión.", nombre: u => op.nombre(u) });
    voz.montar(capa.querySelector(".voz"));
    chatOff = fb.watchChat ? fb.watchChat(pid, v => { chat = v || []; firmaChat = ""; pintaChat(); }) : null;
  }
  function cierra() {
    if (!capa) return;
    voz?.destruir(); voz = null;
    if (typeof chatOff === "function") chatOff();
    chatOff = null;
    capa.remove(); capa = null;
    firmaMesa = ""; firmaChat = ""; vista = "";
  }

  function alEscribir(e) {
    e.preventDefault();
    const inp = capa.querySelector("form.escribe input"), t = inp.value.trim();
    if (!t || !op.puedeHablar()) return;
    inp.value = "";
    const yo = op.jugador() || {};
    Promise.resolve(fb.mandaChat && fb.mandaChat(pid, { uid, nombre: yo.nombre || "Jugador" }, t)).catch(err => console.warn("[topo] chat", err));
  }
  function alClic(e) {
    const b = e.target.closest("button");
    if (!b || !capa.contains(b)) return;
    if (b.dataset.voto != null) { if (!op.puedeVotar()) return; voto = b.dataset.voto; op.sonido("clic"); firmaMesa = ""; pinta(); return; }
    if (b.dataset.votar != null) {
      if (voto == null || !op.puedeVotar()) return;
      op.manda({ t: "vota", uid, a: voto });
      op.sonido("voto");
      return;
    }
  }

  /* ---------- pintar ---------- */
  const reloj = ms => Math.max(0, Math.ceil(ms / 1000));
  function pinta() {
    if (!capa || !est) return;
    const t = Date.now();
    const enReu = est.etapa === "reunion", enExp = est.etapa === "expulsion";
    const que = enReu ? (t < llamadoHasta ? "llamado" : "mesa") : enExp ? (recuentoDesde && t - recuentoDesde > ESCENA_MS ? "escena" : "recuento") : "";
    const L = capa.querySelector(".jg-tp2-reu-llamado"), M = capa.querySelector(".jg-tp2-reu-mesa"), A = capa.querySelector(".jg-tp2-reu-escena");
    if (que !== vista) {
      vista = que; firmaMesa = "";
      L.hidden = que !== "llamado"; M.hidden = !(que === "mesa" || que === "recuento"); A.hidden = que !== "escena";
      capa.dataset.vista = que;
      if (que === "llamado") L.innerHTML = llamadoHtml();
      if (que === "escena") { A.innerHTML = escenaHtml(); escenaDesde = Date.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(cuadro); }
    }
    if (que === "mesa" || que === "recuento") pintaMesa(que === "recuento");
    pintaChat();
    voz?.actualizar(enReu && op.vivo(uid) && !!op.jugador(), p && p.origen);
  }

  function llamadoHtml() {
    const R = est.reunion;
    if (!R) return "";
    if (R.cuerpo) {
      const m = est.muertos[R.cuerpo] || {};
      return `<div class="cartel cuerpo"><div class="foto">${img(R.cuerpo, "susto")}</div>
        <h2>¡Cuerpo encontrado!</h2><p><b translate="no">${esc(op.nombre(R.cuerpo))}</b> · ${esc(op.salaDe(m.x, m.y))}</p></div>`;
    }
    return `<div class="cartel sirena">${ico("sirena")}<h2>¡Reunión de emergencia!</h2><p>Llamó <b translate="no">${esc(op.nombre(R.uid))}</b></p></div>`;
  }

  /* Quién cayó desde la reunión anterior (o desde que empezó la partida). */
  function caidos() {
    const V = est.votaciones, desde = V.length ? V[V.length - 1].t : 0, R = est.reunion;
    const hasta = R ? R.desde : Infinity;
    return Object.keys(est.muertos).filter(u => est.muertos[u].como === "atacado" && est.muertos[u].t >= desde && est.muertos[u].t <= hasta);
  }

  let ultTic = 0;
  function pintaMesa(recuento) {
    const M = capa.querySelector(".jg-tp2-reu-mesa");
    const R = est.reunion, V = recuento ? est.votaciones[est.votaciones.length - 1] : null;
    if (!R && !V) return;
    const t = ahora();
    const charla = R ? R.charla - t : 0, queda = R ? R.hasta - t : 0, total = R ? R.hasta - R.desde : 1;
    const votos = R ? R.votos : V.votos, quien = R ? R.uid : V.uid, cuerpo = R ? R.cuerpo : V.cuerpo;
    /* Los últimos cinco segundos para votar se oyen, más seguidos al final. */
    const seg = reloj(queda);
    if (!recuento && charla <= 0 && seg <= 5 && seg > 0 && seg !== ultTic) op.sonido("tic", { vol: 1.6 - seg * 0.12, vel: 1 + (5 - seg) * 0.06 });
    ultTic = seg;
    const puedo = !recuento && op.puedeVotar() && charla <= 0;
    const yaVote = votos[uid] !== undefined;
    /* La cabecera y el reloj. */
    const cae = caidos();
    const mc = cuerpo ? est.muertos[cuerpo] || {} : null;
    const cab = `<div class="titulo">${cuerpo ? ico("reporta") : ico("sirena")}<div><h3>${cuerpo ? "Cuerpo encontrado" : "Reunión de emergencia"}</h3>
        <p>Llamó <b translate="no">${esc(op.nombre(quien))}</b>${cuerpo ? ` · encontró a <b translate="no">${esc(op.nombre(cuerpo))}</b> en ${esc(op.salaDe(mc.x, mc.y))}` : ""}</p>
        ${cae.length ? `<p class="caidos">${ico("fantasma")}Cayeron desde la última reunión: ${cae.map(u => `<b translate="no">${esc(op.nombre(u))}</b>`).join(", ")}</p>` : ""}</div></div>
      <div class="reloj ${recuento ? "fin" : charla > 0 ? "charla" : "vota"}"><span class="fase">${recuento ? "Recuento" : charla > 0 ? "Discusión" : "Votación"}</span><b>${recuento ? "" : reloj(charla > 0 ? charla : queda) + " s"}</b>
        <i style="--p:${recuento ? 0 : Math.max(0, Math.min(1, queda / total))}"></i></div>`;
    /* Los retratos. */
    const cuenta = {};
    if (V) for (const u in V.votos) { const a = V.votos[u] || ""; (cuenta[a] = cuenta[a] || []).push(u); }
    let orden = 0;
    const globo = {};
    if (!recuento) for (const m of chat) if (Number.isFinite(m.at) && ahora() - m.at < GLOBO_MS && m.at >= (R ? R.desde : 0)) globo[m.uid] = m.t;
    const fichas = a => (cuenta[a] || []).map(x => `<i class="ficha" style="--c:${color(x)};--d:${(orden++) * FICHA_MS}ms" title="${esc(op.nombre(x))}"></i>`).join("");
    const tarj = est.jugadores.map(j => {
      const u = j.uid, fuera = !!est.fuera[u], m = est.muertos[u], exp = !!(V && V.expulsado === u);
      /* En el recuento el expulsado aún no es fantasma: se lo traga la lombriz después. */
      const vivoJ = (est.vivos[u] || exp) && !fuera;
      const cara = !vivoJ ? "fantasma" : exp ? "triste" : u === cuerpo ? "susto" : "normal";
      const sel = voto === u, ya = votos[u] !== undefined;
      return `<button class="ret ${vivoJ ? "" : "muerto"} ${sel ? "sel" : ""} ${exp ? "exp" : ""} ${u === uid ? "yo" : ""}" data-voto="${esc(u)}" ${!vivoJ || !puedo || u === uid ? "disabled" : ""} style="--c:${color(u)}">
        ${globo[u] && vivoJ ? `<span class="globo" translate="no">${esc(String(globo[u]).slice(0, 60))}</span>` : ""}
        <span class="foto">${img(u, cara)}</span>
        <span class="nom" translate="no">${esc(u === uid ? "Tú" : j.nombre || "?")}</span>
        <span class="marcas">${u === quien ? `<em class="llamo" title="Llamó a la reunión">${ico("sirena")}</em>` : ""}${!vivoJ ? `<em title="${fuera ? "Se fue" : m && m.como === "expulsado" ? "Expulsado" : "Cayó"}">${ico("fantasma")}</em>` : ""}${!recuento && ya && vivoJ ? `<em class="voto" title="Ya votó">votó</em>` : ""}</span>
        ${recuento ? `<span class="fichas">${fichas(u)}</span>` : ""}
      </button>`;
    }).join("");
    const salta = recuento ? `<div class="salta">${ico("flecha")} Saltar / sin votar <span class="fichas">${fichas("")}</span></div>` : "";
    let pie;
    if (recuento) pie = `<p class="res">${V.expulsado ? `Sale <b translate="no">${esc(op.nombre(V.expulsado))}</b> de la huerta…` : "Nadie sale: " + (V.salta >= Math.max(0, ...Object.values(V.cuenta)) ? "ganó saltar." : "hubo empate.")}</p>`;
    else if (!op.puedeVotar() && !(op.vivo(uid) && yaVote)) pie = `<p class="tenue">${op.mirando ? "Estás mirando la reunión." : "Los fantasmas no votan ni hablan."}</p>`;
    else if (yaVote) pie = `<p>Votaste${votos[uid] ? ` a <b translate="no">${esc(op.nombre(votos[uid]))}</b>` : " saltar"}. Esperando a los demás…</p>`;
    else pie = `<div class="votar"><button class="btn2 ${voto === "" ? "sel" : ""}" data-voto="" ${puedo ? "" : "disabled"}>Saltar</button>
        <button class="btn" data-votar ${puedo && voto != null ? "" : "disabled"}>${charla > 0 ? "Se vota en " + reloj(charla) + " s" : voto ? "Votar a " + esc(op.nombre(voto)) : voto === "" ? "Votar saltar" : "Elige a alguien"}</button></div>`;
    const firma = cab + "|" + tarj + salta + "|" + pie;
    if (firma === firmaMesa) return;
    /* La cabecera cambia cada segundo; los retratos solo si cambian (no reiniciar la caída de las fichas). */
    const viejo = firmaMesa.split("|");
    firmaMesa = firma;
    M.querySelector(".cab").innerHTML = cab;
    if (viejo[1] !== tarj + salta) M.querySelector(".retratos").innerHTML = tarj + salta;
    if (viejo[2] !== pie) M.querySelector(".pie").innerHTML = pie;
    M.classList.toggle("recuento", recuento);
  }

  function pintaChat() {
    if (!capa) return;
    const R = est && (est.reunion || null), V = est && est.votaciones[est.votaciones.length - 1];
    const desde = R ? R.desde : V ? V.desde : 0;
    const msgs = chat.filter(m => Number.isFinite(m.at) ? m.at >= desde - 2000 : true).slice(-60);
    const puede = op.puedeHablar() && est && est.etapa === "reunion";
    const firma = msgs.map(m => m.id).join(",") + "|" + puede;
    if (firma === firmaChat) return;
    firmaChat = firma;
    const ol = capa.querySelector(".msgs");
    ol.innerHTML = msgs.length ? msgs.map(m => `<li style="--c:${color(m.uid)}"><b translate="no">${esc(m.uid === uid ? "Tú" : m.nombre || "?")}</b> <span translate="no">${esc(m.t)}</span></li>`).join("")
      : `<li class="tenue">Digan qué vieron. Nadie lee esto fuera de la sala.</li>`;
    ol.scrollTop = ol.scrollHeight;
    const f = capa.querySelector("form.escribe");
    f.hidden = !puede;
    capa.querySelector(".charla").classList.toggle("muda", !puede);
  }

  /* ---------- la escena de la expulsión ---------- */
  let escenaDesde = 0, raf = 0;
  const apunta = op.apuntador ? op.apuntador() : () => {};
  const eraDe = u => { const rol = est.roles[u]; return !op.confirma(p) ? null : rol === "topo" || rol === "tecnico" ? rol : ""; };
  function textoEra(u) {
    const era = eraDe(u);
    return era === null ? "La sala no confirma expulsiones: se sabrá al final." : era === "topo" ? "¡Era un topo!" : era === "tecnico" ? "No era el topo." : "Revisando su sombrero…";
  }
  function escenaHtml() {
    const V = est.votaciones[est.votaciones.length - 1];
    if (!V) return "";
    const u = V.expulsado;
    return `<canvas></canvas><div class="txt">${u ? `<h2>${u === uid ? "Te tragó la lombriz" : `Chao, <span translate="no">${esc(op.nombre(u))}</span>`}</h2><p class="era" data-era></p>`
      : `<h2>Nadie sale</h2><p class="era">${V.salta >= Math.max(0, ...Object.values(V.cuenta)) ? "Ganó saltar." : "Hubo empate."}</p>`}</div>`;
  }
  function cuadro() {
    if (!capa || vista !== "escena" || muerto) return;
    raf = requestAnimationFrame(cuadro);
    const cv = capa.querySelector(".jg-tp2-reu-escena canvas"), V = est.votaciones[est.votaciones.length - 1];
    if (!cv || !V || !op.elenco) return;
    const d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d), ms = Date.now() - escenaDesde, u = V.expulsado;
    if (!w || !h) return;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const otros = est.jugadores.filter(j => j.uid !== u && est.vivos[j.uid] && !est.fuera[j.uid]).map(j => op.asiento(j.uid) ?? 0);
    apunta(u ? "expulsa" : "nadie", ms, "x" + escenaDesde);
    try { op.elenco.escena(cv.getContext("2d"), w, h, ms, u ? { tipo: "expulsa", yo: op.asiento(u) ?? 0, rol: eraDe(u) || null, otros } : { tipo: "nadie", otros }); } catch (e) { console.warn("[topo] escena", e); }
    /* Lo que era se dice cuando la escena ya lo mostró. La semilla del expulsado puede llegar tarde. */
    const el = capa.querySelector("[data-era]");
    if (el && ms > 2100) { const txt = textoEra(u); if (el.textContent !== txt) { el.textContent = txt; el.classList.toggle("topo", eraDe(u) === "topo"); } }
  }

  let relojPinta = 0;
  return {
    actualiza(e, partida) {
      est = e; p = partida;
      if (muerto) return;
      const activa = est.fase === "jugando" && (est.etapa === "reunion" || est.etapa === "expulsion");
      if (!activa) { cierra(); clearInterval(relojPinta); relojPinta = 0; recuentoDesde = 0; return; }
      abre();
      if (est.etapa === "reunion") {
        const n = est.votaciones.length;
        if (n !== reuN) { reuN = n; voto = null; llamadoHasta = Date.now() + LLAMADO_MS; recuentoDesde = 0; op.sonido("campana"); }
        if (est.reunion.votos[uid] !== undefined) voto = null;
      } else if (!recuentoDesde) { recuentoDesde = Date.now(); reuN = est.votaciones.length; }
      if (!relojPinta) relojPinta = setInterval(() => { if (!muerto && est) pinta(); }, 250);
      pinta();
    },
    /* ¿Está tapando la escena? (para no pintar diálogos encima). */
    activa: () => !!capa,
    destruir() { muerto = true; clearInterval(relojPinta); cancelAnimationFrame(raf); cierra(); }
  };
}
