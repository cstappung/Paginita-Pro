"use strict";
/* ============================================================
   Viajes — dividir los gastos de un viaje (al estilo Splitwise)

   Página: viajes.html. Misma cuenta de Google y misma base que el resto
   del sitio. Notas para Claude: docs/claude/viajes.md.

   Este archivo solo arranca: sesión, qué viajes escuchar, rutas y el
   repintado. Las cuentas están en viajes/calc.js (puro, con pruebas),
   la base en viajes/fb-viajes.js, las pantallas en viajes/vistas.js y
   las ventanas en viajes/formularios.js.
   ============================================================ */
import { watchAuth, logout } from "./firebase.js";
import { iniciarSesion, esCancelado, resultadoLogin } from "./inicio-sesion.js";
import * as fb from "./viajes/fb-viajes.js";
import * as M from "./viajes/monedas.js";
import { S, alPintar, render, leerRuta, modelo } from "./viajes/estado.js";
import { vistaLista, vistaViaje, vistaUnir } from "./viajes/vistas.js";
import { elegirPersona } from "./viajes/formularios.js";
import { esc, hayModal } from "./viajes/ui.js";
import { createReportWidget } from "./report-widget.js";
import * as rep from "./fb-reports.js";

const $ = id => document.getElementById(id);
const VER = (document.currentScript && document.currentScript.src.split("?v=")[1]) || "";

/* ---------- suscripciones ---------- */
let offMis = null, offAct = null, actDe = null;
const offs = {};

function escucharViaje(tid) {
  if (offs[tid]) return;
  S.viajes[tid] = S.viajes[tid] || { datos: null, error: null };
  offs[tid] = fb.watchViaje(tid, (datos, err) => {
    if (err) {
      S.viajes[tid] = { datos: null, error: err };
      /* El viaje ya no se puede leer (lo borraron o me sacaron): se quita
         de mi lista. Solo si mi lista SÍ se pudo leer, para no vaciarla
         cuando lo que pasa es que las reglas aún no están publicadas. */
      if (S.misListo && !S.falloReglas && S.mis[tid] && /permission/i.test(String(err.code || err.message))) {
        fb.olvidarViaje(S.user.uid, tid).catch(() => {});
      }
    } else S.viajes[tid] = { datos, error: null };
    render();
  });
}
function dejarViaje(tid) {
  if (offs[tid]) { try { offs[tid](); } catch (e) { /* */ } delete offs[tid]; }
  delete S.viajes[tid];
}
function pararTodo() {
  if (offMis) { offMis(); offMis = null; }
  for (const t of Object.keys(offs)) dejarViaje(t);
  if (offAct) { offAct(); offAct = null; actDe = null; }
  S.mis = {}; S.misListo = false;
}

/* La actividad solo del viaje abierto. */
function escucharActividad() {
  const tid = S.ruta.vista === "viaje" ? S.ruta.tid : null;
  if (tid === actDe) return;
  if (offAct) { offAct(); offAct = null; }
  actDe = tid; S.actividad = [];
  if (tid) offAct = fb.watchActividad(tid, lista => { S.actividad = lista; if (S.ruta.tab === "actividad") render(); });
}

/* ---------- pintado ----------
   Se repinta la vista entera con cada cambio de la base (son pocos
   datos). Lo único que se cuida es el foco: si la persona estaba
   escribiendo en el buscador, sigue escribiendo. */
function pintar() {
  const host = $("main");
  if (!S.user) return;
  const act = document.activeElement;
  const idFoco = act && host.contains(act) && act.id ? act.id : null;
  const sel = idFoco && "selectionStart" in act ? [act.selectionStart, act.selectionEnd] : null;
  const scroll = window.scrollY;

  pintaAvisos();
  if (S.ruta.vista === "viaje") {
    escucharViaje(S.ruta.tid);
    vistaViaje(host);
    const m = modelo(S.ruta.tid);
    if (m && S.pedirQuien === S.ruta.tid && !m.yo && !hayModal()) { S.pedirQuien = null; elegirPersona(S.ruta.tid); }
    document.title = m ? `${m.meta.nombre} — Viajes` : "Viajes — Paginita Pro";
  } else if (S.ruta.vista === "unir") {
    if (host.dataset.unir !== S.ruta.token) { host.dataset.unir = S.ruta.token; vistaUnir(host); }
    return;
  } else {
    vistaLista(host);
    document.title = "Viajes — Paginita Pro";
  }
  host.dataset.unir = "";
  if (idFoco) {
    const n = $(idFoco);
    if (n) { n.focus(); if (sel) try { n.setSelectionRange(sel[0], sel[1]); } catch (e) { /* */ } }
  }
  if (Math.abs(window.scrollY - scroll) > 2) window.scrollTo(0, scroll);
}
alPintar(pintar);

function pintaAvisos() {
  const h = $("avisos");
  let html = "";
  if (!S.conectado) html += '<div class="sin-red">📴 Sin conexión: lo que anotes se guarda y se envía al volver.</div>';
  if (S.falloReglas) html += `<div class="aviso-reglas"><b>La base de datos todavía no acepta viajes.</b>
    Faltan por publicar las reglas nuevas (<code>viajes</code>, <code>viajesTokens</code>, <code>misViajes</code>, <code>viajesRecibos</code>)
    en la consola de Firebase: están en <code>firebase/database.rules.json</code>.<br><span style="opacity:.7">${esc(S.falloReglas.message || String(S.falloReglas))}</span></div>`;
  h.innerHTML = html;
}

/* ---------- sesión ---------- */
function pintaUsuario() {
  const u = S.user;
  $("userName").textContent = u ? u.name : "";
  const av = $("userAvatar");
  av.innerHTML = "";
  if (!u) return;
  if (u.photo && /^https:\/\//.test(u.photo)) {
    const img = document.createElement("img");
    img.src = u.photo; img.alt = ""; img.referrerPolicy = "no-referrer";
    av.appendChild(img);
  } else av.textContent = (u.name || "?").charAt(0).toUpperCase();
}
function mostrar(dentro) {
  $("viewLogin").style.display = dentro ? "none" : "";
  $("main").style.display = dentro ? "" : "none";
  for (const id of ["userName", "userAvatar", "btnLogout"]) $(id).style.display = dentro ? "" : "none";
  const unir = leerRuta().vista === "unir";
  $("loginInvit").hidden = !unir;
}

function alCambiarRuta() {
  S.ruta = leerRuta();
  if (S.ruta.vista !== "viaje") S.filtro = { q: "", cat: "", persona: "" };
  if (!S.user) { mostrar(false); return; }
  escucharActividad();
  window.scrollTo(0, 0);
  render();
}

(function boot() {
  $("btnLogin").onclick = () => iniciarSesion().catch(e => {
    if (esCancelado(e)) return;
    $("loginError").textContent = "No se pudo iniciar sesión: " + (e.code || e.message);
  });
  resultadoLogin().catch(e => { $("loginError").textContent = e.message || e.code; });
  $("btnLogout").onclick = () => logout();
  window.addEventListener("hashchange", alCambiarRuta);
  S.ruta = leerRuta();
  fb.watchConexion(ok => { if (S.conectado !== ok) { S.conectado = ok; if (S.user) pintaAvisos(); } });
  M.tasasDeHoy().then(t => { S.tasasHoy = t; }).catch(() => {});

  createReportWidget({
    app: "viajes", ver: VER, urlInformes: "informes.html",
    getUser: () => S.user,
    enviar: (r, u) => rep.sendFeedback(r, { uid: u.uid, userName: u.name })
  });

  watchAuth(user => {
    pararTodo();
    if (!user) { S.user = null; pintaUsuario(); mostrar(false); return; }
    S.user = { uid: user.uid, name: user.displayName || "Yo", photo: user.photoURL || "" };
    pintaUsuario();
    mostrar(true);
    S.ruta = leerRuta();
    escucharActividad();
    offMis = fb.watchMisViajes(user.uid, (mis, err) => {
      S.falloReglas = err || null;
      S.mis = mis; S.misListo = !err;
      for (const t of Object.keys(offs)) if (!mis[t] && !(S.ruta.vista === "viaje" && S.ruta.tid === t)) dejarViaje(t);
      for (const t of Object.keys(mis)) escucharViaje(t);
      render();
    });
    render();
  });
})();
