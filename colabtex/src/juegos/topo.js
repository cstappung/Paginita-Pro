/* ============================================================
   El Topo — la pantalla. Todo lo decide `redTopo` en motor.js; aquí se
   pinta la planta, se arma el vector de cada jugada y se manda.

   Lo que esta pantalla sabe y nadie más: el papel propio (la carta del
   reparto, que abre con su semilla), las tareas propias y dónde estuvo
   cada ronda. Lo último no se guarda en ningún lado: se recalcula
   descifrando sus propios vectores del registro (`historiaTp`), así que
   recargar la página no pierde nada.

   Manda sola, como el Presidente y Spicy, lo que solo ella puede mandar:
   su turno del reparto (mezcla y quita), la llave de cada fase cuando
   todos subieron la suya, el censo tras una expulsión, la respuesta a
   un ataque y la semilla del final. Mismo latido (LATIDO_MS) y mismo
   tope por escritura (ENVIO_MAX) que esos juegos.
   ============================================================ */
import {
  TP_SALAS, TP_R, TP_COMEDOR, TP_GEN, TP_DUCTOS, TP_PLAZO, vecinosTp, puedeIrTp, alcanceTp,
  sabotajeTp, frioTp, llaveTp, pkTp, llaveRepTp, llaveFaseTp, misTareasTp, mezclaPr, quitaPr,
  rolTp, historiaTp, vectorTp, sellaTp, auditaTopo
} from "./motor.js";
import { abreMini, TP_MINIS } from "./topo-mini.js";
import { suena } from "./sonido.js";

const LATIDO_MS = 2000;
const ENVIO_MAX = 12000;
const REENVIO_MS = 8000;
const ESPERA_SEMILLAS = 12000;

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sala = r => TP_SALAS[r] || { n: "?", i: "?" };
const QUE = {
  oculta: "no reveló su semilla", semilla: "reveló una semilla que no es la suya", reparto: "hizo trampa en el reparto",
  vector: "mandó una jugada imposible", movimiento: "se movió a una sala a la que no podía llegar",
  tarea: "se anotó una tarea que no tenía", ataque: "atacó o saboteó sin poder", censo: "mintió en el censo de topos",
  voto: "votó dos veces", cae: "mintió al responder un ataque"
};
const MOTIVO = {
  tareas: "Se completaron todas las tareas de la planta.",
  limpio: "No queda ningún topo en la planta.",
  mayoria: "Los topos igualaron a los técnicos que quedaban.",
  generador: "Nadie reparó el generador a tiempo: se fundió.",
  abandono: "Los demás se fueron."
};

export function crearTopo(ctx) {
  const { uid, jugar, terminar, secreto } = ctx;
  let host = null, muerto = false, p = null, est = null;
  let sec = null, secPedido = false, secListo = false, secOk = null;
  let enviando = false, enviandoT = 0, latido = 0, relojFin = 0, finVisto = 0, avisadoListo = false;
  let histPrev = -1, primera = true, tramposos = [], audFirma = "", ocultaRol = false;
  /* Lo que se está eligiendo en la fase abierta. */
  let elige = { f: "", sala: -1, accion: "", objetivo: -1, mini: false, voto: -1 };
  let cierraMini = null;
  const hechos = new Map(), firmas = {}, temporizadores = new Set();

  const luego = (f, ms) => { const t = setTimeout(() => { temporizadores.delete(t); if (!muerto) f(); }, ms); temporizadores.add(t); return t; };
  const $ = id => host && host.querySelector("#" + id);

  function montar(el) {
    host = el;
    host.innerHTML = `<div class="jg-tp">
      <div class="jg-tp-barra">
        <div class="jg-tp-fase" id="tpFase"></div>
        <div class="jg-tp-medidor" id="tpMedidor"></div>
      </div>
      <div id="tpTrampa"></div>
      <div class="jg-tp-cuerpo">
        <div class="jg-tp-izq">
          <div id="tpRol"></div>
          <div id="tpReunion"></div>
          <div class="jg-tp-mapa" id="tpMapa"></div>
          <div id="tpPanel"></div>
        </div>
        <div class="jg-tp-der">
          <div class="jg-tp-caja" id="tpGente"></div>
          <div class="jg-tp-caja" id="tpInforme"></div>
          <div class="jg-tp-caja" id="tpBitacora"></div>
          <div class="jg-tp-caja" id="tpHist"></div>
        </div>
      </div>
    </div>`;
    host.addEventListener("click", alClic);
    document.addEventListener("visibilitychange", alVolver);
    latido = setInterval(late, LATIDO_MS);
    pideSecreto();
  }

  function destruir() {
    muerto = true;
    clearInterval(latido); clearTimeout(relojFin);
    for (const t of temporizadores) clearTimeout(t);
    temporizadores.clear();
    if (cierraMini) { cierraMini(); cierraMini = null; }
    document.removeEventListener("visibilitychange", alVolver);
    if (host) { host.removeEventListener("click", alClic); host.innerHTML = ""; }
    host = null;
  }

  function pideSecreto() {
    if (secPedido || !secreto) return;
    secPedido = true;
    Promise.resolve().then(() => secreto())
      .then(s => { sec = s || null; })
      .catch(() => { sec = null; })
      .then(() => { secListo = true; secOk = null; if (!muerto && est) actualizar(p, est); });
  }

  /* ---------- quién es quién ---------- */
  const jugador = u => (est && est.jugadores.find(x => x.uid === u)) || null;
  const nombre = u => u === uid ? "tú" : ((jugador(u) || {}).nombre || "alguien");
  const Nombre = u => { const s = nombre(u); return s.charAt(0).toUpperCase() + s.slice(1); };
  const juego = () => !ctx.mirando && !!jugador(uid) && !est.fuera[uid] && est.fase === "jugando";
  const vivo = () => !!est.vivos[uid] && !est.fuera[uid];

  /* Mi semilla, comprobada contra la pública de mi ficha. */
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
    if (!s || !est.reparto || !est.reparto.mano) return null;
    const k = est.reparto.mano.slice(0, 32) + est.reparto.e;
    if (rolMemo && rolMemo.k === k) return rolMemo.v;
    let v = null;
    try { v = rolTp(est, uid, s); } catch (e) { console.warn("[topo]", e); }
    rolMemo = { k, v };
    return v;
  }
  const misTareas = () => { const l = miLlave(); return l ? misTareasTp(l, est.T) : []; };
  let histMemo = null;
  function miHistoria() {
    const s = miSec();
    if (!s || !est.reparto || !est.reparto.mano) return null;
    const k = est.fases.length + ":" + est.f + ":" + (est.cifrados[uid] || "").slice(0, 16);
    if (histMemo && histMemo.k === k) return histMemo.v;
    let v = null;
    try { v = historiaTp(est, est.jugadores, uid, s); } catch (e) { console.warn("[topo]", e); }
    histMemo = { k, v };
    return v;
  }
  const pendientes = () => { const h = miHistoria(); return h ? misTareas().filter(r => !h.hechas.includes(r)) : []; };
  const quedanFantasma = () => { const h = miHistoria(); return h ? Math.max(0, est.T - h.hechas.length - h.fantasma) : 0; };

  /* ---------- envío ---------- */
  function conTope(promesa) {
    let t;
    return Promise.race([promesa, new Promise((_, no) => { t = setTimeout(() => no(new Error("la jugada no vuelve")), ENVIO_MAX); })])
      .finally(() => clearTimeout(t));
  }
  async function manda(j) {
    if (enviando) return;
    enviando = true; enviandoT = Date.now(); pinta();
    try { await conTope(jugar(j)); } catch (err) { console.warn("[topo]", err); }
    finally { enviando = false; if (est) pinta(); }
  }
  function automata(clave, j) {
    const t = hechos.get(clave);
    if (t && Date.now() - t < REENVIO_MS) return;
    hechos.set(clave, Date.now());
    const reintenta = () => { if (!muerto && hechos.get(clave)) { hechos.delete(clave); luego(automatismos, 1500); } };
    Promise.resolve().then(() => typeof j === "function" ? j() : j)
      .then(x => x ? conTope(jugar(x)) : true)
      .then(ok => { if (!ok) reintenta(); })
      .catch(err => { console.warn("[topo]", err); reintenta(); });
  }

  function automatismos() {
    if (!est || ctx.mirando || !jugador(uid) || est.fuera[uid]) return;
    const s = miSec();
    if (!s) return;
    const ll = llaveTp(s.sem, s.sal);
    if (est.fase === "fin") {
      if (!est.semillas[uid]) automata("s", { t: "s", uid, sem: s.sem, sal: s.sal });
      return;
    }
    if (est.fase !== "jugando") return;
    if (est.etapa === "reparto") {
      const R = est.reparto, m = R.orden.length;
      if (est.debe[0] !== uid) return;
      const lr = llaveRepTp(ll, R.e);
      automata("r" + R.e + ":" + R.paso, () => R.paso < m
        ? { t: "mezcla", uid, e: R.e, x: mezclaPr(R.x, lr, m) }
        : { t: "quita", uid, e: R.e, x: quitaPr(R.x, lr, m, m, R.orden.indexOf(uid)) });
      return;
    }
    if (est.etapa === "ataque") {
      if (!est.debe.includes(uid)) return;
      const h = miHistoria(), yo = h && h.rondas[est.ronda];
      if (!yo) return;
      const inf = est.informes[est.informes.length - 1];
      const m = miRol() === "tecnico" && inf.ataques.some(a => a.uid === uid && alcanceTp(a.r, yo.sala)) ? 1 : 0;
      automata("cae" + est.f, { t: "cae", uid, f: est.f, m, r: yo.sala });
      return;
    }
    if (!est.part.includes(uid)) return;
    if (est.cifrados[uid]) {
      if (!est.llaves[uid] && est.part.every(x => est.cifrados[x])) automata("v" + est.f, { t: "v", uid, f: est.f, ll: llaveFaseTp(ll, est.f) });
      return;
    }
    if (est.tipo === "k" && miRol()) {
      const v = vectorTp("k", est.n, { topo: miRol() === "topo" && vivo() });
      automata("k" + est.f, () => ({ t: "c", uid, f: est.f, e: sellaTp(est, est.jugadores, uid, s, v) }));
    }
  }

  /* La jugada que se confirma a mano (acción o voto). */
  function confirma() {
    const s = miSec();
    if (!s || !est.part.includes(uid) || est.cifrados[uid]) return;
    let v;
    if (est.tipo === "v") v = vectorTp("v", est.n, elige.voto);
    else if (est.tipo === "a") {
      const rol = miRol();
      if (!vivo()) v = vectorTp("a", est.n, { sala: -1, fantasma: rol === "tecnico" && elige.accion === "fantasma" && elige.mini && quedanFantasma() > 0 });
      else {
        if (elige.sala < 0) return;
        const o = { sala: elige.sala, topo: rol === "topo" };
        if (rol === "tecnico" && elige.accion === "tarea" && elige.mini && pendientes().includes(elige.sala)) o.tarea = true;
        if (rol === "topo" && elige.accion === "sabotear" && sabotajeTp(est)) o.sabotaje = true;
        if (rol === "topo" && elige.accion === "atacar" && elige.objetivo >= 0 && !frioTp(est)) o.ataque = elige.objetivo;
        v = vectorTp("a", est.n, o);
      }
    } else return;
    suena("ficha");
    manda({ t: "c", uid, f: est.f, e: sellaTp(est, est.jugadores, uid, s, v) });
  }

  /* ---------- pintar ---------- */
  const pon = (id, html) => { const el = $(id); if (el && firmas[id] !== html) { firmas[id] = html; el.innerHTML = html; } };
  function pinta() {
    if (!host || !est) return;
    if (elige.f !== est.f) elige = { f: est.f, sala: -1, accion: "", objetivo: -1, mini: false, voto: -1 };
    pintaFase(); pintaMedidor(); pintaRol(); pintaReunion(); pintaMapa(); pintaPanel(); pintaGente(); pintaInforme(); pintaBitacora(); pintaHist(); pintaTrampa();
  }

  const faltanTxt = () => {
    const f = est.debe.filter(u => u !== uid);
    return f.length ? "esperando a " + f.slice(0, 3).map(nombre).join(", ") + (f.length > 3 ? " y " + (f.length - 3) + " más" : "") : "";
  };
  function pintaFase() {
    let t;
    if (est.fase === "espera") t = "Esperando jugadores (hacen falta 4)";
    else if (est.fase === "fin") t = est.ganador === "eq:topos" ? "Ganan los topos" : est.ganador === "eq:tecnicos" ? "Ganan los técnicos" : "Fin de la partida";
    else if (est.etapa === "reparto") t = "Repartiendo los papeles en secreto… " + faltanTxt();
    else if (est.etapa === "accion") t = `Ronda ${est.ronda} · ` + (est.cifrados[uid] || !est.part.includes(uid) ? faltanTxt() || "abriendo jugadas…" : "elige sala y qué hacer");
    else if (est.etapa === "ataque") t = `Ronda ${est.ronda} · resolviendo un ataque…`;
    else if (est.etapa === "reunion") t = "Reunión · voto secreto · " + (est.cifrados[uid] || !est.part.includes(uid) ? faltanTxt() : "te toca votar");
    else if (est.etapa === "censo") t = "Contando topos…";
    else t = "";
    pon("tpFase", esc(t));
  }
  function pintaMedidor() {
    if (!est.total) { pon("tpMedidor", ""); return; }
    const pct = Math.round(100 * est.progreso / est.total);
    const topos = est.toposVivos === null ? "?" : est.toposVivos;
    pon("tpMedidor", `<div class="jg-tp-prog" title="${est.progreso} de ${est.total} tareas"><span style="width:${pct}%"></span><b>🔧 ${est.progreso}/${est.total}</b></div>
      <span class="jg-tp-pill" title="Topos que quedan, según el último censo">🕳️ ${topos}</span>
      ${est.critico && est.fase === "jugando" ? `<span class="jg-tp-pill alerta" title="Junten a dos en el Generador">⚡ Generador · ronda ${est.critico.plazo}</span>` : ""}`);
  }

  function pintaRol() {
    if (ctx.mirando || !jugador(uid)) { pon("tpRol", `<div class="jg-tp-rol mira">👀 Estás mirando: los papeles y las salas de cada uno son secretos.</div>`); return; }
    const s = miSec();
    if (s === false) { pon("tpRol", `<div class="jg-tp-rol mira">Tu semilla no está en este navegador: no puedes ver tu papel.</div>`); return; }
    const rol = miRol();
    if (!rol) { pon("tpRol", `<div class="jg-tp-rol mira">🂠 Tu papel llega cuando acabe el reparto.</div>`); return; }
    if (ocultaRol) { pon("tpRol", `<div class="jg-tp-rol oculto"><span>Papel oculto</span><button class="jg-tp-mini-b" data-rol>👁 Ver</button></div>`); return; }
    const tareas = misTareas(), h = miHistoria() || { hechas: [], fantasma: 0 };
    const lista = tareas.map(r => `<span class="jg-tp-tarea ${h.hechas.includes(r) ? "hecha" : ""}">${sala(r).i} ${esc(sala(r).n)}</span>`).join("");
    const estado = est.fuera[uid] ? "" : !est.vivos[uid] ? (est.muertos[uid] && est.muertos[uid].como === "expulsado" ? " · expulsado 👻" : " · fantasma 👻") : "";
    pon("tpRol", rol === "topo"
      ? `<div class="jg-tp-rol topo"><div><b>Eres TOPO 🕳️${estado}</b><small>${est.topos > 1 ? "Hay otro topo, pero no sabes quién: atacarlo no le hace nada. " : ""}Ataca a alguien que esté en tu sala o en una vecina, sabotea el generador y usa los ductos 🕳 entre las esquinas. Tus «tareas» son para fingir.</small><div class="jg-tp-tareas">${lista}</div></div><button class="jg-tp-mini-b" data-rol>🙈 Ocultar</button></div>`
      : `<div class="jg-tp-rol tecnico"><div><b>Eres TÉCNICO 🔧${estado}</b><small>${est.vivos[uid] ? "Haz tus tareas en sus salas. Cuidado: el topo ataca a quien esté en su sala o en una vecina." : "Los fantasmas siguen haciendo tareas desde cualquier sala, pero no hablan."}</small><div class="jg-tp-tareas">${lista}${h.fantasma ? `<span class="jg-tp-tarea hecha">👻 ×${h.fantasma}</span>` : ""}</div></div><button class="jg-tp-mini-b" data-rol>🙈 Ocultar</button></div>`);
  }

  function pintaReunion() {
    if (est.etapa !== "reunion" && est.etapa !== "censo") { pon("tpReunion", ""); return; }
    const ult = [...est.hist].reverse().find(e => e.e === "reunion") || {};
    const muertes = est.hist.filter(e => e.e === "muere" && e.ronda === est.ronda);
    let cab = ult.motivo === "cuerpo"
      ? `<b>💀 ¡Cuerpo encontrado!</b><span>${muertes.map(e => `${esc(Nombre(e.uid))} cayó en ${esc(sala(e.r).n)}`).join(" · ")}</span>`
      : `<b>🚨 Reunión de emergencia</b><span>La llamó ${esc(nombre(ult.uid))}.</span>`;
    if (est.etapa === "censo") {
      const V = est.votaciones[est.votaciones.length - 1];
      pon("tpReunion", `<div class="jg-tp-reunion"><div class="cab">${cab}</div><div class="jg-tp-nota">⏏ ${esc(Nombre(V.expulsado))} fue expulsado. Contando los topos que quedan…</div></div>`);
      return;
    }
    const puedo = juego() && est.part.includes(uid) && !est.cifrados[uid];
    const cands = est.jugadores.map((j, i) => ({ j, i })).filter(({ j }) => est.vivos[j.uid] && !est.fuera[j.uid]);
    const botones = cands.map(({ j, i }) => {
      const ya = !!est.cifrados[j.uid];
      return `<button class="jg-tp-cand ${elige.voto === i ? "sel" : ""}" data-voto="${i}" ${puedo ? "" : "disabled"} style="--c:${esc(j.color || "#888")}">
        ${ctx.avatar ? `<span class="ava">${ctx.avatar(j, 30)}</span>` : ""}<span class="nom">${esc(j.uid === uid ? "Tú" : j.nombre || "?")}</span>${ya ? `<i title="Ya votó">✓</i>` : ""}</button>`;
    }).join("");
    pon("tpReunion", `<div class="jg-tp-reunion"><div class="cab">${cab}</div>
      <div class="jg-tp-nota">Hablen en el chat de la sala y voten. El voto es <b>secreto</b>: solo se sabe cuántos votos sacó cada uno. Hace falta más votos que nadie (y que «saltar») para expulsar.</div>
      <div class="jg-tp-cands">${botones}<button class="jg-tp-cand salta ${elige.voto === est.n ? "sel" : ""}" data-voto="${est.n}" ${puedo ? "" : "disabled"}><span class="nom">⏭ Saltar</span></button></div>
      ${puedo ? `<div class="jg-tp-fila"><button class="jg-un-boton grande" id="tpConfirma" ${elige.voto < 0 || enviando ? "disabled" : ""}>Votar</button></div>`
        : est.part.includes(uid) ? `<div class="jg-tp-nota">Votaste. ${esc(faltanTxt())}</div>` : `<div class="jg-tp-nota">${vivo() || ctx.mirando ? "" : "Los fantasmas no votan. "}${esc(faltanTxt())}</div>`}
    </div>`);
  }

  /* Lo que se ve en cada sala: la ocupación y las tareas de la última ronda. */
  function pintaMapa() {
    const inf = est.informes[est.informes.length - 1];
    const h = miHistoria(), rol = miRol();
    const yo = juego() && h && vivo() ? (h.actual && h.actual.sala >= 0 ? h.actual.sala : h.sala) : -1;
    const eligiendo = juego() && est.etapa === "accion" && est.part.includes(uid) && !est.cifrados[uid] && vivo() && rol;
    const desde = h ? h.sala : TP_COMEDOR;
    const mias = juego() ? pendientes() : [];
    const cuerpos = {};
    for (const u in est.muertos) { const m = est.muertos[u]; if (m.como === "atacado") (cuerpos[m.r] = cuerpos[m.r] || []).push(u); }
    let html = "";
    for (let r = 0; r < TP_R; r++) {
      const S = sala(r);
      const llega = eligiendo && puedeIrTp(desde, r, rol === "topo");
      const cls = ["jg-tp-sala", "s-" + S.id, llega && "llega", eligiendo && elige.sala === r && "elegida", r === yo && "yo",
        r === TP_GEN && est.critico && "alerta", eligiendo && !llega && "lejos"].filter(Boolean).join(" ");
      const ocupa = inf ? inf.ocupa[r] : null, tareas = inf ? inf.tareas[r] : 0;
      const ductoMio = rol === "topo" && TP_DUCTOS.includes(r);
      html += `<button class="${cls}" data-sala="${r}" ${llega ? "" : "tabindex=-1"} aria-label="${esc(S.n)}">
        <span class="ico">${S.i}</span><span class="nom">${esc(S.n)}</span>
        ${ocupa !== null ? `<span class="ocupa" title="Personas aquí la ronda pasada">👤 ${ocupa}</span>` : ""}
        ${tareas ? `<span class="hechas" title="Tareas hechas aquí la ronda pasada">✔ ${tareas}</span>` : ""}
        ${mias.includes(r) ? `<span class="mia" title="Tienes una tarea aquí">★</span>` : ""}
        ${ductoMio ? `<span class="ducto" title="Ducto: solo tú lo ves">🕳</span>` : ""}
        ${r === yo ? `<span class="aqui">📍 tú</span>` : ""}
        ${(cuerpos[r] || []).length ? `<span class="cuerpos" title="${esc(cuerpos[r].map(Nombre).join(", "))}">${"💀".repeat(Math.min(3, cuerpos[r].length))}</span>` : ""}
      </button>`;
    }
    pon("tpMapa", html);
  }

  function pintaPanel() {
    let h = "";
    if (est.fase === "espera") h = `<div class="jg-tp-nota">La partida empieza cuando quien abrió la sala pulse «Empezar» (con 4 o más).</div>`;
    else if (est.fase === "fin") h = pintaFinal();
    else if (!juego()) h = ctx.mirando ? "" : `<div class="jg-tp-nota">Saliste de la partida.</div>`;
    else if (est.etapa === "reparto") h = `<div class="jg-tp-nota">Cada pantalla baraja las cartas de papel con su propio candado y quita el suyo de las de los demás. Nadie, ni quien abrió la sala, sabe quién es el topo.</div>`;
    else if (est.etapa === "accion") h = panelAccion();
    else if (est.etapa === "ataque") h = `<div class="jg-tp-nota">Alguien fue atacado. Su pantalla está respondiendo si estaba al alcance…</div>`;
    pon("tpPanel", h);
  }

  function panelAccion() {
    const rol = miRol();
    if (!rol) return `<div class="jg-tp-nota">Abriendo tu carta…</div>`;
    const h = miHistoria();
    if (est.cifrados[uid] || !est.part.includes(uid)) {
      const a = h && h.actual;
      let que = "";
      if (a) {
        if (a.sala >= 0) {
          que = `Vas a ${sala(a.sala).i} <b>${esc(sala(a.sala).n)}</b>`;
          if (a.tarea) que += " y haces tu tarea";
          else if (a.sabotaje) que += " y saboteas el generador ⚡";
          else if (a.ataque >= 0) que += " y atacas a " + esc(Nombre(est.jugadores[a.ataque].uid)) + " 🗡";
        } else que = a.fantasma ? "Haces una tarea fantasma 👻" : "Descansas esta ronda 👻";
      }
      const alarma = alarmaBoton();
      return `<div class="jg-tp-panel">${que ? `<div class="jg-tp-hecho">✓ ${que}.</div>` : ""}<div class="jg-tp-nota">${esc(faltanTxt() || "Abriendo las jugadas…")}</div>${alarma}</div>`;
    }
    const alarma = alarmaBoton();
    if (!vivo()) {
      const quedan = rol === "tecnico" ? quedanFantasma() : 0;
      const hecha = elige.accion === "fantasma" && elige.mini;
      return `<div class="jg-tp-panel"><div class="jg-tp-nota">👻 Eres un fantasma: atraviesas paredes y ${rol === "tecnico" ? `puedes hacer una tarea pendiente por ronda (te quedan ${quedan})` : "ya no puedes sabotear"}. Los fantasmas no hablan en el chat.</div>
        <div class="jg-tp-fila">
          ${rol === "tecnico" && quedan ? `<button class="jg-un-boton ${hecha ? "sel" : ""}" data-acc="fantasma">${hecha ? "✔ Tarea lista" : "🔧 Hacer una tarea fantasma"}</button>` : ""}
          <button class="jg-un-boton ${elige.accion === "nada" ? "sel" : ""}" data-acc="nada">💤 Descansar</button>
        </div>
        <div class="jg-tp-fila"><button class="jg-un-boton grande" id="tpConfirma" ${(elige.accion === "nada" || hecha) && !enviando ? "" : "disabled"}>Confirmar</button></div></div>`;
    }
    if (elige.sala < 0) {
      return `<div class="jg-tp-panel"><div class="jg-tp-nota">Toca una sala iluminada: puedes quedarte donde estás (${esc(sala(h ? h.sala : TP_COMEDOR).n)}) o pasar a una vecina${rol === "topo" ? ", o saltar por un ducto 🕳 entre esquinas" : ""}. Nadie verá adónde fuiste, solo cuánta gente hubo en cada sala.</div>${alarma}</div>`;
    }
    const r = elige.sala, S = sala(r);
    let ops = "";
    if (rol === "tecnico") {
      if (pendientes().includes(r)) ops += `<button class="jg-un-boton ${elige.accion === "tarea" ? "sel" : ""}" data-acc="tarea">${elige.accion === "tarea" && elige.mini ? "✔ Tarea lista" : "🔧 " + esc((TP_MINIS[S.mini] || {}).n || "Hacer la tarea")}</button>`;
      ops += `<button class="jg-un-boton ${elige.accion === "nada" ? "sel" : ""}" data-acc="nada">👀 Solo vigilar</button>`;
    } else {
      const frio = frioTp(est);
      ops += `<button class="jg-un-boton ${elige.accion === "atacar" ? "sel" : ""}" data-acc="atacar" ${frio ? "disabled" : ""} title="${frio ? "No se puede atacar en la primera ronda ni en la que sigue a una muerte" : ""}">🗡 Atacar…</button>`;
      ops += `<button class="jg-un-boton ${elige.accion === "sabotear" ? "sel" : ""}" data-acc="sabotear" ${sabotajeTp(est) ? "" : "disabled"} title="Obliga a juntar a dos en el Generador en las ${TP_PLAZO} rondas siguientes">⚡ Sabotear el generador</button>`;
      if (S.mini) ops += `<button class="jg-un-boton ${elige.accion === "fingir" ? "sel" : ""}" data-acc="fingir">${elige.accion === "fingir" && elige.mini ? "✔ Fingida" : "🎭 Fingir tarea"}</button>`;
      ops += `<button class="jg-un-boton ${elige.accion === "nada" ? "sel" : ""}" data-acc="nada">👀 Nada</button>`;
    }
    let extra = "";
    if (rol === "topo" && elige.accion === "atacar") {
      const al = [r, ...vecinosTp(r)].map(x => sala(x).n).join(", ");
      extra = `<div class="jg-tp-nota">¿A quién? Cae si esta ronda está en ${esc(al)}. Si no está ahí, el ataque falla y todos lo ven.</div><div class="jg-tp-cands">` +
        est.jugadores.map((j, i) => ({ j, i })).filter(({ j }) => est.vivos[j.uid] && !est.fuera[j.uid] && j.uid !== uid)
          .map(({ j, i }) => `<button class="jg-tp-cand ${elige.objetivo === i ? "sel" : ""}" data-obj="${i}" style="--c:${esc(j.color || "#888")}">${ctx.avatar ? `<span class="ava">${ctx.avatar(j, 26)}</span>` : ""}<span class="nom">${esc(j.nombre || "?")}</span></button>`).join("") + `</div>`;
    }
    const listo = elige.accion === "nada" || elige.accion === "sabotear" || ((elige.accion === "tarea" || elige.accion === "fingir") && elige.mini) || (elige.accion === "atacar" && elige.objetivo >= 0);
    return `<div class="jg-tp-panel"><div class="jg-tp-donde">${S.i} <b>${esc(S.n)}</b> <button class="jg-tp-mini-b" data-otra>cambiar</button></div>
      <div class="jg-tp-fila">${ops}</div>${extra}
      <div class="jg-tp-fila"><button class="jg-un-boton grande" id="tpConfirma" ${listo && !enviando ? "" : "disabled"}>Confirmar</button></div>${alarma}</div>`;
  }
  function alarmaBoton() {
    const gen = est.critico ? `<div class="jg-tp-nota alerta">⚡ El generador está saboteado: tiene que haber dos personas a la vez en el Generador ${est.ronda >= est.critico.plazo ? "<b>esta ronda</b>" : "esta ronda o la siguiente"}, o se funde.</div>` : "";
    return gen + alarmaSolo();
  }
  function alarmaSolo() {
    if (!juego() || !vivo() || est.etapa !== "accion" || est.alarmas[uid] || est.alarma) return est.alarma ? `<div class="jg-tp-nota alerta">🚨 ${esc(Nombre(est.alarma))} pidió una reunión: será al acabar esta ronda.</div>` : "";
    return `<div class="jg-tp-fila"><button class="jg-un-boton malo" id="tpAlarma" ${enviando ? "disabled" : ""} title="Una por persona y partida: la reunión es al acabar la ronda">🚨 Reunión de emergencia</button></div>`;
  }

  function pintaFinal() {
    const g = est.ganador;
    const filas = est.jugadores.map(j => {
      const r = est.roles[j.uid], m = est.muertos[j.uid];
      const estado = est.fuera[j.uid] ? "se fue" : m ? (m.como === "expulsado" ? "expulsado" : "cayó en " + sala(m.r).n) : "vivo";
      return `<div class="jg-tp-final-f ${r || ""}"><span>${r === "topo" ? "🕳️" : r === "tecnico" ? "🔧" : "❔"}</span><b>${esc(j.uid === uid ? "Tú" : j.nombre || "?")}</b><small>${r === "topo" ? "Topo" : r === "tecnico" ? "Técnico" : "sin revelar"} · ${esc(estado)}</small></div>`;
    }).join("");
    return `<div class="jg-tp-panel"><div class="jg-tp-final ${g === "eq:topos" ? "topos" : "tecnicos"}"><b>${g === "eq:topos" ? "🕳️ Ganan los topos" : g === "eq:tecnicos" ? "🔧 Ganan los técnicos" : "Fin"}</b><span>${esc(MOTIVO[est.motivo] || "")}</span></div>${filas}</div>`;
  }

  function pintaGente() {
    const h = est.jugadores.map(j => {
      const u = j.uid, m = est.muertos[u];
      const ya = est.etapa !== "reparto" && est.fase === "jugando" && est.part.includes(u) && (est.cifrados[u] ? (est.llaves[u] ? "✓✓" : "✓") : "…");
      const V = m && m.como === "expulsado" ? est.votaciones.find(v => v.expulsado === u) : null;
      const estado = est.fuera[u] ? "se fue" : !m ? "" : m.como === "expulsado" ? "⏏ expulsado" + (V && V.era ? (V.era === "topo" ? " · era topo" : " · no era topo") : "") : "💀 ronda " + m.ronda;
      const rol = est.roles[u];
      const cls = ["jg-tp-persona", u === uid && "yo", m && "muerto", est.fuera[u] && "fuera", est.debe.includes(u) && "debe"].filter(Boolean).join(" ");
      return `<div class="${cls}" style="--c:${esc(j.color || "#888")}">${ctx.avatar ? `<span class="ava">${ctx.avatar(j, 26)}</span>` : ""}
        <span class="nom">${esc(u === uid ? "Tú" : j.nombre || "?")}${est.alarmas[u] ? " 🚨" : ""}</span>
        <small>${esc(estado)}${rol ? (rol === "topo" ? " · 🕳️ topo" : " · 🔧 técnico") : ""}</small>${ya ? `<i class="ya">${ya}</i>` : ""}</div>`;
    }).join("");
    pon("tpGente", `<div class="jg-tp-caja-t">Tripulación</div>${h}`);
  }

  function informeTxt(inf) {
    const linea = [];
    const ocup = inf.ocupa.map((n, r) => n ? `${sala(r).i}${n}` : "").filter(Boolean).join(" ");
    linea.push(`<div><b>Ronda ${inf.ronda}</b> · 👤 ${ocup || "nadie"}</div>`);
    const t = inf.tareas.reduce((a, b) => a + b, 0);
    if (t || inf.fantasma) linea.push(`<div>🔧 +${t + inf.fantasma} tareas${inf.fantasma ? ` (👻 ${inf.fantasma})` : ""}</div>`);
    for (const a of inf.ataques) {
      if (a.res === "muere") linea.push(`<div class="mal">💀 ${esc(Nombre(a.uid))} cayó en ${esc(sala(a.cuerpo != null ? a.cuerpo : a.r).n)} — el topo atacó desde ${esc(sala(a.r).n)}</div>`);
      else if (a.res === "falla") linea.push(`<div>✖ Alguien atacó a ${esc(nombre(a.uid))} desde ${esc(sala(a.r).n)}, pero falló</div>`);
      else linea.push(`<div>🗡 Atacaron a ${esc(nombre(a.uid))} desde ${esc(sala(a.r).n)}…</div>`);
    }
    if (inf.sabotaje) linea.push(`<div class="mal">⚡ ¡Sabotaje! Junten a dos en el Generador antes de que acabe la ronda ${inf.ronda + TP_PLAZO}</div>`);
    if (inf.rara) linea.push(`<div class="mal">⚠ La ocupación no cuadra con los vivos: alguien mandó una jugada imposible (la auditoría del final dirá quién).</div>`);
    linea.push(`<div>🕳️ Quedan ${inf.topos} topo${inf.topos === 1 ? "" : "s"}</div>`);
    return linea.join("");
  }
  function pintaInforme() {
    const inf = est.informes[est.informes.length - 1];
    const V = est.votaciones[est.votaciones.length - 1];
    let h = `<div class="jg-tp-caja-t">Informe</div>`;
    if (V && (!inf || V.ronda >= inf.ronda)) {
      const votos = Object.keys(V.cuenta).map(u => `${esc(Nombre(u))} ${V.cuenta[u]}`).join(" · ");
      h += `<div class="jg-tp-inf"><div><b>Votación</b> · ${votos || "nadie recibió votos"}${V.salta ? ` · ⏭ ${V.salta}` : ""}</div><div>${V.expulsado ? `⏏ ${esc(Nombre(V.expulsado))} fue expulsado${V.era ? (V.era === "topo" ? ": <b>era un topo</b> 🕳️" : ": <b>no era un topo</b>") : ""}` : "Nadie fue expulsado."}</div></div>`;
    }
    h += inf ? `<div class="jg-tp-inf">${informeTxt(inf)}</div>` : `<div class="jg-tp-nota">Aquí sale lo que pasó en cada ronda: cuánta gente hubo en cada sala y cuántas tareas se hicieron, nunca quién.</div>`;
    pon("tpInforme", h);
  }

  /* La bitácora: la ocupación de cada sala, ronda a ronda. Es la hoja de
     deducir: quien dice que estuvo en una sala con 1 persona y otro dice
     lo mismo, uno de los dos miente. */
  function pintaBitacora() {
    if (!est.informes.length) { pon("tpBitacora", ""); return; }
    const h = juego() ? miHistoria() : null;
    const cab = TP_SALAS.map(S => `<th title="${esc(S.n)}">${S.i}</th>`).join("");
    const filas = est.informes.slice(-12).map(inf => {
      const mia = h && h.rondas[inf.ronda] ? h.rondas[inf.ronda].sala : -1;
      return `<tr><th>${inf.ronda}</th>${inf.ocupa.map((n, r) => {
        const muere = inf.ataques.some(a => a.res === "muere" && (a.cuerpo != null ? a.cuerpo : a.r) === r);
        const desde = inf.ataques.some(a => a.r === r);
        return `<td class="${r === mia ? "mia" : ""} ${muere ? "muere" : desde ? "desde" : ""}" title="${esc(sala(r).n)}: ${n} persona${n === 1 ? "" : "s"}${inf.tareas[r] ? ", " + inf.tareas[r] + " tarea(s)" : ""}">${n || "·"}${inf.tareas[r] ? `<sup>${inf.tareas[r]}</sup>` : ""}</td>`;
      }).join("")}</tr>`;
    }).join("");
    pon("tpBitacora", `<div class="jg-tp-caja-t">Bitácora · personas por sala</div><table class="jg-tp-tabla"><thead><tr><th>R</th>${cab}</tr></thead><tbody>${filas}</tbody></table>
      <div class="jg-tp-leyenda"><span class="c mia"></span> donde estuviste · <span class="c muere"></span> cuerpo · <span class="c desde"></span> desde donde atacó · <sup>n</sup> tareas</div>`);
  }

  function texto(e) {
    switch (e.e) {
      case "reparte": return "🂠 Papeles repartidos. ¡A trabajar!";
      case "ronda": return "— Ronda " + e.ronda + " —";
      case "muere": return "💀 " + Nombre(e.uid) + " cayó en " + sala(e.r).n;
      case "falla": return "✖ Falló un ataque contra " + nombre(e.uid);
      case "sabotaje": return "⚡ ¡Sabotaje en el generador!";
      case "reparado": return "🔧 Generador reparado";
      case "alarma": return "🚨 " + Nombre(e.uid) + " pidió una reunión";
      case "reunion": return e.motivo === "cuerpo" ? "📣 Reunión: cuerpo encontrado" : "📣 Reunión de emergencia";
      case "vota": { const V = est.votaciones[e.n]; return V && V.expulsado ? "⏏ Expulsan a " + nombre(V.expulsado) : "🗳 Nadie es expulsado"; }
      case "era": return e.era === "topo" ? "🕳️ " + Nombre(e.uid) + " era un topo" : "🔧 " + Nombre(e.uid) + " no era un topo";
      case "censo": return "🕳️ Quedan " + e.topos + " topo(s)";
      case "ilegal": return "⚠ Una jugada ilegal no contó (" + (e.que === "ataque" ? "un ataque" : "un sabotaje") + ")";
      case "abandona": return (e.uid === uid ? "Te vas" : Nombre(e.uid) + (e.expulsado ? " es echado de la sala" : " se va"));
      case "fin": return e.ganador === "eq:topos" ? "🕳️ Ganan los topos" : e.ganador === "eq:tecnicos" ? "🔧 Ganan los técnicos" : "Fin";
      default: return "";
    }
  }
  function pintaHist() {
    const hs = est.hist.slice(-14).reverse().map(e => texto(e) && `<div class="jg-tp-h h-${esc(e.e)}">${esc(texto(e))}</div>`).filter(Boolean);
    pon("tpHist", `<div class="jg-tp-caja-t">Lo último</div>${hs.join("")}`);
  }

  function pintaTrampa() {
    let h = "";
    for (const t of tramposos) if (t.que !== "oculta") h += `<div class="jg-trampa">⚠ ${esc(Nombre(t.uid))} ${esc(QUE[t.que] || "hizo trampa")}.</div>`;
    const ocultas = tramposos.filter(t => t.que === "oculta");
    if (est.fase === "fin" && ocultas.length) h += `<div class="jg-tp-nota">No revelaron su semilla: ${ocultas.map(t => esc(Nombre(t.uid))).join(", ")}.</div>`;
    pon("tpTrampa", h);
  }

  /* ---------- clics ---------- */
  function alClic(ev) {
    const b = ev.target.closest("button");
    if (!b || b.disabled || !est) return;
    if (b.dataset.rol != null) { ocultaRol = !ocultaRol; firmas.tpRol = ""; pintaRol(); return; }
    if (enviando || !juego()) return;
    if (b.id === "tpAlarma") { if (confirm("¿Llamar a una reunión de emergencia? Solo tienes una en toda la partida.")) { suena("entra"); manda({ t: "alarma", uid, f: est.f }); } return; }
    if (b.id === "tpConfirma") { confirma(); return; }
    if (est.etapa === "reunion" && b.dataset.voto != null) { elige.voto = +b.dataset.voto; suena("clic"); repinta(); return; }
    if (est.etapa !== "accion" || est.cifrados[uid]) return;
    if (b.dataset.sala != null) {
      const r = +b.dataset.sala, h = miHistoria();
      if (!vivo() || !puedeIrTp(h ? h.sala : TP_COMEDOR, r, miRol() === "topo")) return;
      if (elige.sala !== r) elige = { ...elige, sala: r, accion: "", objetivo: -1, mini: false };
      suena("clic"); repinta(); return;
    }
    if (b.dataset.otra != null) { elige = { ...elige, sala: -1, accion: "", objetivo: -1, mini: false }; repinta(); return; }
    if (b.dataset.obj != null) { elige.objetivo = +b.dataset.obj; suena("clic"); repinta(); return; }
    if (b.dataset.acc) {
      const a = b.dataset.acc;
      if (a === "tarea" || a === "fingir" || a === "fantasma") {
        if (elige.accion === a && elige.mini) return;
        const tipo = a === "fantasma" ? sala(pendientes()[0] != null ? pendientes()[0] : 1).mini || "cables" : sala(elige.sala).mini;
        const f = est.f;
        cierraMini = abreMini(tipo, {
          titulo: a === "fantasma" ? "Tarea fantasma" : sala(elige.sala).n,
          alAcabar: () => { cierraMini = null; if (!muerto && est && est.f === f) { elige = { ...elige, accion: a, mini: true }; repinta(); } },
          alCerrar: () => { cierraMini = null; }
        });
        return;
      }
      elige = { ...elige, accion: a, objetivo: a === "atacar" ? elige.objetivo : -1, mini: false };
      suena("clic"); repinta();
    }
  }
  const repinta = () => { for (const k of ["tpPanel", "tpMapa", "tpReunion"]) firmas[k] = ""; pinta(); };

  /* ---------- latido, fin y auditoría ---------- */
  function late() {
    if (!est || muerto) return;
    if (enviando && Date.now() - enviandoT > ENVIO_MAX + 2000) enviando = false;
    if (!sec && secListo && !ctx.mirando) { secPedido = false; secListo = false; pideSecreto(); }
    if (est.fase === "jugando") automatismos();
    else if (est.fase === "fin") cierre();
  }
  function alVolver() { if (!document.hidden && est) { automatismos(); pinta(); if (est.fase === "fin") listo(); } }
  function listo() { if (!document.hidden && ctx.listo && !ocupado()) ctx.listo(); }
  const faltanSemillas = () => est.jugadores.some(j => !est.fuera[j.uid] && !est.semillas[j.uid]);
  /* El cartel del final espera a que se revelen los papeles: sin ellos no
     se sabe quién estaba en el equipo que ganó. */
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
      try {
        tramposos = auditaTopo(p, est);
        firmas.tpTrampa = "";
        pintaTrampa();
      } catch (e) { console.warn("[topo] auditoría", e); }
    }, 60);
  }

  function sonido(nuevos) {
    if (!nuevos.length || document.hidden) return;
    const hay = e => nuevos.find(x => x.e === e);
    if (hay("fin")) return;
    const m = hay("muere");
    if (m) { suena(m.uid === uid ? "pierde" : "revienta"); return; }
    for (const [e, s] of [["sabotaje", "explota"], ["era", "golpe"], ["reunion", "entra"], ["alarma", "entra"], ["reparado", "hito"], ["falla", "golpe"], ["vota", "ficha"], ["reparte", "reparte"], ["ronda", "turno"]])
      if (hay(e)) { suena(s); return; }
  }

  function actualizar(partida, estado) {
    p = partida; est = estado;
    if (est.fase !== "fin") { clearTimeout(relojFin); relojFin = 0; finVisto = 0; avisadoListo = false; }
    if (!host) return;
    const ult = est.hist.length ? est.hist[est.hist.length - 1].i : -1;
    const nuevos = primera ? [] : est.hist.filter(e => e.i > histPrev).slice(-16);
    histPrev = ult;
    if (!primera) {
      sonido(nuevos);
      if (est.debe.includes(uid) && nuevos.length && document.hidden && (est.etapa === "accion" || est.etapa === "reunion")) luego(() => suena("turno"), 250);
    }
    primera = false;
    if (cierraMini && est.f !== elige.f) { cierraMini(); cierraMini = null; }
    pinta();
    automatismos();
    audita();
    if (est.fase === "fin") cierre();
  }

  return { montar, actualizar, destruir, ocupado };
}
