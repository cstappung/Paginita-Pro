"use strict";
/* Viajes — piezas de interfaz que usan todas las vistas: escapar,
   ventanas modales, avisos, avatares y el formato del dinero. */
import { escapeHtml } from "../util.js";
import { formato } from "./monedas.js";

export const esc = s => escapeHtml(s == null ? "" : String(s));
export const $ = (sel, raiz = document) => raiz.querySelector(sel);
export const $$ = (sel, raiz = document) => Array.from(raiz.querySelectorAll(sel));

/* Dinero de una persona o un total: «$12.500». Con `signo`, «+$12.500». */
export const plata = (n, cod, o) => esc(formato(n || 0, cod, o));

/* El avatar de una persona: su inicial sobre su color (los colores
   salen de una lista fija y las reglas solo aceptan #rrggbb, así que
   interpolarlo en el estilo es seguro). */
export function avatar(p, tam = 30) {
  if (!p) return `<span class="av" style="width:${tam}px;height:${tam}px">?</span>`;
  const ini = (p.nombre || "?").trim().charAt(0).toUpperCase() || "?";
  const color = /^#[0-9a-fA-F]{6}$/.test(p.color || "") ? p.color : "#64748b";
  return `<span class="av" style="width:${tam}px;height:${tam}px;background:${color};font-size:${Math.round(tam * 0.42)}px" translate="no" title="${esc(p.nombre)}">${esc(ini)}</span>`;
}
export const nombreHtml = p => `<span translate="no">${esc(p ? p.nombre : "Alguien")}</span>`;

/* ---------- modales ----------
   Una sola pila: abrir una ventana encima de otra (el selector de
   persona sobre el formulario) funciona, y Escape cierra la de arriba. */
const pila = [];
export function modal(html, { ancho = 520, alCerrar, clase = "" } = {}) {
  const fondo = document.createElement("div");
  fondo.className = "md-fondo";
  fondo.innerHTML = `<div class="md ${clase}" role="dialog" aria-modal="true" style="max-width:${ancho}px">${html}</div>`;
  document.body.appendChild(fondo);
  document.body.classList.add("con-modal");
  const caja = fondo.firstElementChild;
  let cerrado = false;
  const cerrar = () => {
    if (cerrado) return;
    cerrado = true;
    fondo.remove();
    const i = pila.indexOf(cerrar);
    if (i >= 0) pila.splice(i, 1);
    if (!pila.length) document.body.classList.remove("con-modal");
    if (alCerrar) try { alCerrar(); } catch (e) { console.error(e); }
  };
  fondo.addEventListener("mousedown", e => { if (e.target === fondo) cerrar(); });
  caja.querySelectorAll("[data-cerrar]").forEach(b => b.addEventListener("click", cerrar));
  pila.push(cerrar);
  const foco = caja.querySelector("[autofocus]");
  /* Enfocar en el mismo gesto que abrió la ventana: con un setTimeout el
     teclado del iPhone no se abre, y lo que se alcanzaba a escribir en
     esos milisegundos caía en otro campo. */
  if (foco) foco.focus({ preventScroll: true });
  return { caja, cerrar };
}
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && pila.length) { e.preventDefault(); pila[pila.length - 1](); }
});
export const hayModal = () => pila.length > 0;

export function confirmar(titulo, texto, { si = "Sí", peligro = false } = {}) {
  return new Promise(res => {
    let ok = false;
    const m = modal(`
      <div class="md-cab"><h3>${esc(titulo)}</h3></div>
      <div class="md-cuerpo"><p class="txt">${texto}</p></div>
      <div class="md-pie"><button class="btn2" data-cerrar>Cancelar</button>
        <button class="btn ${peligro ? "peligro" : ""}" id="mdSi">${esc(si)}</button></div>`,
    { ancho: 420, alCerrar: () => res(ok) });
    $("#mdSi", m.caja).onclick = () => { ok = true; m.cerrar(); };
    setTimeout(() => $("#mdSi", m.caja).focus(), 30);
  });
}

/* ---------- avisos abajo ---------- */
export function aviso(texto, { accion, alAccion, ms = 4500, error = false } = {}) {
  let host = document.getElementById("toasts");
  if (!host) { host = document.createElement("div"); host.id = "toasts"; document.body.appendChild(host); }
  const t = document.createElement("div");
  t.className = "toast" + (error ? " err" : "");
  t.innerHTML = `<span>${esc(texto)}</span>${accion ? `<button>${esc(accion)}</button>` : ""}`;
  host.appendChild(t);
  const fuera = () => { t.classList.add("sale"); setTimeout(() => t.remove(), 250); };
  if (accion) t.querySelector("button").onclick = () => { fuera(); alAccion && alAccion(); };
  setTimeout(fuera, ms);
}
export const fallo = (que, e) => {
  console.error(que, e);
  const permiso = /permission/i.test(String((e && (e.code || e.message)) || ""));
  aviso(permiso ? `${que}: sin permiso (¿las reglas de Firebase están publicadas?)` : `${que}: ${(e && e.message) || e}`, { error: true, ms: 7000 });
};

export async function copiar(texto) {
  try { await navigator.clipboard.writeText(texto); aviso("Copiado ✓"); }
  catch (e) {
    const ta = document.createElement("textarea");
    ta.value = texto; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); aviso("Copiado ✓"); } catch (e2) { aviso("No se pudo copiar", { error: true }); }
    ta.remove();
  }
}
/* Compartir con el menú del teléfono si lo hay; si no, copiar. */
export async function compartir(titulo, texto, url) {
  if (navigator.share) {
    try { await navigator.share({ title: titulo, text: texto, url }); return; }
    catch (e) { if (e && e.name === "AbortError") return; }
  }
  copiar(url ? `${texto}\n${url}` : texto);
}

export function descargar(texto, nombre, tipo = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = document.createElement("a");
  a.href = url; a.download = nombre;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export const nombreArchivo = (base, ext) =>
  String(base || "viaje").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 40) + "." + ext;

/* Foto de la boleta: a lo sumo 1200 px por lado y JPEG; una foto de
   celular de 4 MB queda en ~150 KB, que cabe de sobra en la base. */
export function comprimirImagen(file, lado = 1200, calidad = 0.72) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, lado / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const x = c.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
      x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      let q = calidad, d = c.toDataURL("image/jpeg", q);
      while (d.length > 550000 && q > 0.3) { q -= 0.12; d = c.toDataURL("image/jpeg", q); }
      d.length > 590000 ? rej(new Error("La foto es demasiado grande.")) : res(d);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("No se pudo leer la imagen.")); };
    img.src = url;
  });
}
