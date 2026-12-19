/* ============================================================
   Radar — «Mis propiedades» (Paginita): el espacio para revisar lo que
   guardaste. Tarjetas grandes con foto, en qué vas con cada una (estado),
   tu nota, el precio de hoy y si cambió desde que la guardaste, y
   «⇄ Comparar» (comparar.js, hasta 6). Se abre con ☆ de la barra de arriba
   y desde «Mi espacio».
   ============================================================ */
import { state, toggleFav } from "./state.js";
import * as nube from "./nube.js";
import { showDetail } from "./main.js";
import { ESTADOS } from "./estados.js";
import { cambioPrecio, cambioHTML, selectEstado } from "./mio.js";
import { enComparar, alternar, ponerLista, comparando, abrirComparador, MAX_COMPARAR } from "./comparar.js";
import { esc, fmt0, fmtUF, fmtCLPc, fmtPctSigned, fmtPct, isNum, srcLabel } from "./util.js";

const $ = (s) => document.querySelector(s);
let ver = "todas";
let orden = "guardada";

const ORDENES = {
  guardada: ["Guardadas hace poco", (a, b) => (b.f?.desde || "").localeCompare(a.f?.desde || "")],
  precio: ["Menor precio", (a, b) => (a.l?.price_uf ?? 1e12) - (b.l?.price_uf ?? 1e12)],
  bajaron: ["Las que más bajaron", (a, b) => (cambioPrecio(a.f, a.l) ?? 9) - (cambioPrecio(b.f, b.l) ?? 9)],
  mercado: ["Más bajo el mercado", (a, b) => (a.l?.disc ?? 9) - (b.l?.disc ?? 9)],
  m2: ["Más metros", (a, b) => (b.l?.area ?? 0) - (a.l?.area ?? 0)],
};

export function abrirNotas() {
  const modal = $("#modal-notas");
  modal.hidden = false;
  if (!modal.dataset.listo) {
    modal.dataset.listo = "1";
    modal.addEventListener("click", (e) => { if (e.target === modal || e.target.closest("[data-close]")) modal.hidden = true; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.getElementById("modal-cmp")?.hidden !== false) modal.hidden = true; });
    document.addEventListener("rd-comparar", () => { if (!modal.hidden) pintar(); });
  }
  pintar();
}

function pintar() {
  const body = $("#notas-body");
  const todas = [...state.favs].map((id) => ({ id, f: nube.favDe(id), l: nube.vigente(id) }));
  if (!todas.length) {
    body.innerHTML = `<div class="empty">Todavía no guardas ninguna propiedad.<br>Abre una en el mapa y toca la estrella ☆: queda en tu cuenta,
      con tu nota y en qué vas con ella, y te avisamos en la campana 🔔 si baja de precio.</div>`;
    return;
  }
  const est = (x) => x.f?.estado || "interesa";
  const cuenta = Object.fromEntries(ESTADOS.map(([k]) => [k, todas.filter((x) => est(x) === k).length]));
  const lista = todas.filter((x) => ver === "todas" || est(x) === ver).sort(ORDENES[orden][1]);
  const nCmp = comparando().length;

  body.innerHTML = `
    <div class="mp-barra">
      <div class="chips mp-ver">
        <button class="chip ${ver === "todas" ? "on" : ""}" data-ver="todas">Todas <span class="mio-cuenta">${todas.length}</span></button>
        ${ESTADOS.map(([k, t]) => `<button class="chip ${ver === k ? "on" : ""}" data-ver="${k}">${t} <span class="mio-cuenta">${cuenta[k]}</span></button>`).join("")}
      </div>
      <div class="mp-acc">
        <select id="mp-orden" aria-label="Ordenar">${Object.entries(ORDENES).map(([k, [t]]) => `<option value="${k}" ${k === orden ? "selected" : ""}>${t}</option>`).join("")}</select>
        ${lista.filter((x) => x.l).length > 1 ? `<button class="btn" id="mp-cmp-estas" title="Pone en la comparación las primeras ${MAX_COMPARAR} de esta lista">⇄ Comparar estas</button>` : ""}
        <button class="btn btn-primary" id="mp-cmp" ${nCmp ? "" : "disabled"}>⇄ Comparar (${nCmp})</button>
      </div>
    </div>
    <div class="mp-grilla">${lista.map(tarjeta).join("") || `<div class="muted mio-vacio">Ninguna en este estado.</div>`}</div>
    <p class="note">Lo que guardas aquí solo lo ves tú, en cualquier computador o celular con tu cuenta. Marca hasta ${MAX_COMPARAR} con «Comparar» para verlas lado a lado.</p>`;

  body.querySelectorAll("[data-ver]").forEach((b) => (b.onclick = () => { ver = b.dataset.ver; pintar(); }));
  body.querySelector("#mp-orden").onchange = (e) => { orden = e.target.value; pintar(); };
  body.querySelector("#mp-cmp").onclick = () => abrirComparador();
  const estas = body.querySelector("#mp-cmp-estas");
  if (estas) estas.onclick = () => { ponerLista(lista.filter((x) => x.l).map((x) => x.l.id)); abrirComparador(); };
  body.querySelectorAll(".mp-tarjeta[data-id]").forEach((c) => (c.onclick = (e) => {
    if (e.target.closest("select, label, button, a")) return;
    $("#modal-notas").hidden = true;
    showDetail(c.dataset.id);
  }));
  body.querySelectorAll("select.mio-sel").forEach((s) => (s.onchange = async () => { await nube.ponerEstado(s.dataset.id, s.value); pintar(); }));
  body.querySelectorAll("input[data-cmp]").forEach((c) => (c.onchange = () => { if (!alternar(c.dataset.cmp)) c.checked = false; }));
  body.querySelectorAll("[data-quitar-fav]").forEach((b) => (b.onclick = () => {
    if (state.favs.has(b.dataset.quitarFav)) toggleFav(b.dataset.quitarFav);
    setTimeout(pintar, 300);
  }));
}

function tarjeta({ id, f, l }) {
  if (!l) {
    return `<div class="mp-tarjeta ida"><div class="mp-foto"></div><div class="mp-cuerpo">
      <div class="opp-title">Ya no está publicada</div>
      <div class="opp-sub">El portal la retiró.</div>
      ${f?.nota ? `<div class="mio-nota" translate="no">📝 ${esc(f.nota)}</div>` : ""}
      <button class="link" data-quitar-fav="${esc(id)}">Quitar de mis propiedades</button></div></div>`;
  }
  const venta = l.op === "venta";
  return `<div class="mp-tarjeta" data-id="${esc(l.id)}">
    <div class="mp-foto" style="${l.img ? `background-image:url('${esc(l.img)}'),var(--rd-sin-foto)` : ""}">
      <span class="pill">${venta ? "Venta" : "Arriendo"}</span></div>
    <div class="mp-cuerpo">
      <div class="mp-precio">${venta ? fmtUF(l.price_uf) : fmtCLPc(l.price_clp) + " /mes"} ${cambioHTML(f, l)}</div>
      <div class="opp-title" translate="no">${esc(l.title || "Aviso")}</div>
      <div class="opp-sub" translate="no">${esc([l.barrio, l.comuna].filter(Boolean).join(" · "))} · <span class="src-tag">${esc(srcLabel(l.src))}</span></div>
      <div class="opp-meta">${l.area ? `<span>${fmt0(l.area)} m²</span>` : ""}<span>${l.dorms ?? "?"}D/${l.baths ?? "?"}B</span>
        ${isNum(l.disc) ? `<span class="${l.disc < 0 ? "disc-neg" : "disc-pos"}">${fmtPctSigned(l.disc, 0)} vs mercado</span>` : ""}
        ${venta && l.gy ? `<span>Rent. ${fmtPct(l.gy, 1)}</span>` : ""}</div>
      ${f?.nota ? `<div class="mio-nota" translate="no">📝 ${esc(f.nota)}</div>` : ""}
      <div class="mp-pie">
        ${selectEstado(l.id, f)}
        <label class="mp-cmp"><input type="checkbox" data-cmp="${esc(l.id)}" ${enComparar(l.id) ? "checked" : ""}/> Comparar</label>
      </div>
    </div>
  </div>`;
}
