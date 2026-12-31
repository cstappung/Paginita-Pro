"use strict";
/* ============================================================
   Multicanal — publicar y seguir varios canales de video en grupo

   Página: multicanal.html. Notas para Claude: docs/claude/multicanal.md.

   Este archivo solo arranca: la sesión del sitio y la cabecera. Las
   pantallas están en multicanal/app.js (y grupos.js, compose.js), y todo
   lo que sabe de canales vive en el servidor (functions-multicanal/): la
   página nunca lee la base directamente.
   ============================================================ */
import { watchAuth, logout } from "./firebase.js";
import { iniciarSesion, esCancelado, resultadoLogin } from "./inicio-sesion.js";
import { start, stop } from "./multicanal/app.js";
import { icon } from "./multicanal/ui.js";
import { createReportWidget } from "./report-widget.js";
import * as rep from "./fb-reports.js";

const $ = id => document.getElementById(id);
const VER = (document.currentScript && document.currentScript.src.split("?v=")[1]) || "";
let user = null;

function pintaUsuario() {
  $("userName").textContent = user ? user.name : "";
  const av = $("userAvatar");
  av.textContent = "";
  if (!user) return;
  if (/^https:\/\//.test(user.photo)) {
    const img = document.createElement("img");
    img.src = user.photo; img.alt = ""; img.referrerPolicy = "no-referrer";
    av.appendChild(img);
  } else av.textContent = user.name.charAt(0).toUpperCase();
}
function mostrar() {
  $("viewLogin").hidden = !!user;
  $("viewApp").hidden = !user;
  for (const id of ["userName", "userAvatar", "btnLogout"]) $(id).hidden = !user;
  $("loginInvit").hidden = !location.hash.startsWith("#/unirse/");
}

/* El tema ya viene puesto desde multicanal.html. Sin elección guardada sigue al equipo, también si cambia con la página abierta. */
const CLAVE_TEMA = "jg.tema";
const sistema = matchMedia("(prefers-color-scheme: dark)");
const guardado = () => { try { return localStorage.getItem(CLAVE_TEMA); } catch (e) { return null; } };
function pintaTema(oscuro) {
  document.documentElement.dataset.tema = oscuro ? "oscuro" : "claro";
  const b = $("btnTema");
  b.replaceChildren(icon(oscuro ? "sol" : "luna", 18));
  b.title = oscuro ? "Usar modo claro" : "Usar modo oscuro";
  b.setAttribute("aria-label", b.title);
}
function bootTema() {
  pintaTema(document.documentElement.dataset.tema === "oscuro");
  $("btnTema").onclick = () => {
    const oscuro = document.documentElement.dataset.tema !== "oscuro";
    try { localStorage.setItem(CLAVE_TEMA, oscuro ? "oscuro" : "claro"); } catch (e) { /* sin almacenamiento: vale para esta visita */ }
    pintaTema(oscuro);
  };
  sistema.addEventListener("change", e => { if (!guardado()) pintaTema(e.matches); });
}

(function boot() {
  bootTema();
  $("btnLogin").onclick = () => iniciarSesion().catch(e => {
    if (!esCancelado(e)) $("loginError").textContent = "No se pudo iniciar sesión: " + (e.code || e.message);
  });
  resultadoLogin().catch(e => { $("loginError").textContent = e.message || e.code; });
  $("btnLogout").onclick = () => logout();
  window.addEventListener("hashchange", () => { if (!user) mostrar(); });

  createReportWidget({
    app: "multicanal", ver: VER, urlInformes: "informes.html",
    getUser: () => user,
    enviar: (r, u) => rep.sendFeedback(r, { uid: u.uid, userName: u.name })
  });

  watchAuth(u => {
    /* La sesión de invitado de Juegos no es una cuenta: aquí se pide una. */
    const nuevo = u && !u.isAnonymous ? { uid: u.uid, name: u.displayName || "Yo", photo: u.photoURL || "" } : null;
    if (nuevo && user && nuevo.uid === user.uid) return;
    if (user) stop();
    user = nuevo;
    pintaUsuario();
    mostrar();
    if (user) start();
  });
})();
