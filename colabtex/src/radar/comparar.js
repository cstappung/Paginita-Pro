/* ============================================================
   Radar — comparar propiedades lado a lado (Paginita), hasta 6.

   Se agregan desde la ficha («⇄ Comparar»), desde «Mis propiedades» o
   desde el mismo comparador (chips con tus favoritas). La lista vive en
   este navegador (localStorage ri.comparar): es una mesa de trabajo, no
   algo que haya que guardar en la cuenta.
   En cada fila se marca en verde la mejor (precio más bajo, más m², etc.).
   ============================================================ */
import { state, ppm2, toggleFav, onChange } from "./state.js";
import * as nube from "./nube.js";
import { NOMBRE_ESTADO } from "./estados.js";
import { esc, fmt0, fmt1, fmtUF, fmtCLP, fmtCLPc, fmtPct, fmtPctSigned, isNum, store, toast, srcLabel } from "./util.js";

export const MAX_COMPARAR = 6;
let ids = (store("ri.comparar") || []).slice(0, MAX_COMPARAR);
let abrirFicha = () => {};

export function initComparar(openDetail) {
  abrirFicha = openDetail;
  pintarBarra();
  onChange((r) => { if (r === "data") pintarBarra(); });       // las fotos de la barra llegan con los datos
}
export const enComparar = (id) => ids.includes(id);
export const comparando = () => ids.slice();

function guardar() {
  store("ri.comparar", ids);
  pintarBarra();
  document.dispatchEvent(new CustomEvent("rd-comparar"));
}

/** Agrega o quita. Devuelve false si ya hay 6 */
export function alternar(id) {
  if (ids.includes(id)) ids = ids.filter((x) => x !== id);
  else {
    if (ids.length >= MAX_COMPARAR) { toast(`Puedes comparar hasta ${MAX_COMPARAR} propiedades: quita una primero`); return false; }
    ids.push(id);
  }
  guardar();
  return true;
}
export function ponerLista(lista) {
  ids = [...new Set(lista)].slice(0, MAX_COMPARAR);
  guardar();
}

/* ---------- barra flotante «Comparar (n)» ---------- */
function pintarBarra() {
  let b = document.getElementById("rd-cmp-barra");
  if (!b) {
    b = document.createElement("div");
    b.id = "rd-cmp-barra";
    b.className = "rd-cmp-barra";
    document.body.appendChild(b);
  }
  const L = ids.map(aviso).filter(Boolean);
  b.hidden = !ids.length;
  if (!ids.length) return;
  b.innerHTML = `<div class="rd-cmp-fotos">${L.slice(0, 6).map((l) => `<span style="${foto(l)}"></span>`).join("")}</div>
    <b>${ids.length} de ${MAX_COMPARAR}</b> para comparar
    <button class="btn btn-primary" id="rd-cmp-ver">⇄ Comparar</button>
    <button class="btn btn-icon" id="rd-cmp-vaciar" title="Vaciar la comparación">✕</button>`;
  b.querySelector("#rd-cmp-ver").onclick = () => abrirComparador();
  b.querySelector("#rd-cmp-vaciar").onclick = () => ponerLista([]);
}

/* ---------- el comparador ---------- */
const aviso = (id) => (state.data ? nube.vigente(id) : null);
const foto = (l) => (l?.img ? `background-image:url('${esc(l.img)}'),var(--rd-sin-foto)` : "");
const v = (l) => l.op === "venta";

/** Filas: [título, valor(l) para comparar, texto(l), mejor: "min" | "max" | null] */
function filas(L) {
  const uf = state.data.uf.valor;
  const todasVenta = L.every(v);
  const r = [
    ["Precio", (l) => (v(l) ? l.price_uf : l.price_clp / uf), (l) => (v(l) ? fmtUF(l.price_uf) : fmtCLP(l.price_clp) + " /mes"), "min"],
    [todasVenta ? "En pesos" : "En UF", null, (l) => (v(l) ? fmtCLPc(l.price_clp) : fmtUF(l.price_uf) + " /mes"), null],
    ["Precio por m²", (l) => (v(l) ? l.uf_m2 : ppm2(l)), (l) => (v(l) ? fmt1(l.uf_m2) + " UF/m²" : fmtCLP(ppm2(l)) + "/m²"), "min"],
    ["Frente al mercado", (l) => l.disc, (l) => (isNum(l.disc) ? fmtPctSigned(l.disc) : "—"), "min"],
    ["Superficie útil", (l) => l.area, (l) => (l.area ? fmt0(l.area) + " m²" : "—"), "max"],
    ["Dormitorios", (l) => l.dorms, (l) => l.dorms ?? "—", "max"],
    ["Baños", (l) => l.baths, (l) => l.baths ?? "—", "max"],
    ["Estacionamientos", (l) => l.parking, (l) => l.parking ?? "—", "max"],
    ["Bodegas", (l) => l.storage, (l) => l.storage ?? "—", "max"],
    ["Antigüedad", (l) => l.age, (l) => (l.age == null ? "—" : l.age === 0 ? "Nuevo" : fmt0(l.age) + " años"), "min"],
    ["Piso", null, (l) => (l.floor != null ? fmt0(l.floor) : "—"), null],
    ["Gastos comunes", (l) => l.gc, (l) => (l.gc ? fmtCLPc(l.gc) : "—"), "min"],
    ["Amoblado", null, (l) => (l.amob ? "Sí" : "—"), null],
    ["Metro más cercano", (l) => l.metro_m, (l) => (isNum(l.metro_m) ? `${l.metro_m < 1000 ? fmt0(Math.round(l.metro_m / 10) * 10) + " m" : (l.metro_m / 1000).toFixed(1).replace(".", ",") + " km"}${l.metro_n ? ` · <span translate="no">${esc(l.metro_n)}</span>` : ""}` : "—"), "min"],
    ["Seguridad de la zona", (l) => l.seg, (l) => (isNum(l.seg) ? `${fmt0(l.seg)}/100` : "—"), "max"],
    ["Riesgo natural", null, (l) => (l.risk >= 3 ? "Área de riesgo" : l.risk === 2 ? "Según estudios" : "Sin riesgos conocidos"), null],
  ];
  if (L.some(v)) r.push(["Rentabilidad bruta", (l) => (v(l) ? l.gy : null), (l) => (v(l) && l.gy ? fmtPct(l.gy, 1) : "—"), "max"]);
  r.push(
    ["Puntaje", (l) => l.score, (l) => (l.score != null ? fmt0(l.score) + "/100" : "—"), "max"],
    ["Días publicado", null, (l) => (l.dom != null ? fmt0(l.dom) : "—"), null],
    ["Portal", null, (l) => `<a href="${esc(l.url || "#")}" target="_blank" rel="noopener">${esc(srcLabel(l.src))} ↗</a>`, null],
    ["Tu estado", null, (l) => { const f = nube.favDe(l.id); return f ? esc(NOMBRE_ESTADO[f.estado || "interesa"]) : `<span class="muted">No guardada</span>`; }, null],
    ["Tu nota", null, (l) => { const n = nube.notaDe(l.id); return n ? `<span class="cmp-nota" translate="no">${esc(n)}</span>` : "—"; }, null],
  );
  return r;
}

export function abrirComparador() {
  let m = document.getElementById("modal-cmp");
  if (!m) {
    m = document.createElement("div");
    m.className = "modal";
    m.id = "modal-cmp";
    m.innerHTML = `<div class="modal-card cmp-card"><div class="modal-head"><h2>Comparar propiedades</h2>
      <button class="btn btn-icon" data-close aria-label="Cerrar">✕</button></div><div class="modal-body" id="cmp-body"></div></div>`;
    document.body.appendChild(m);
    m.addEventListener("click", (e) => { if (e.target === m || e.target.closest("[data-close]")) m.hidden = true; });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") m.hidden = true; });
    document.addEventListener("rd-comparar", () => { if (!m.hidden) pintar(); });
  }
  m.hidden = false;
  pintar();
}

function pintar() {
  const body = document.getElementById("cmp-body");
  const L = ids.map((id) => ({ id, l: aviso(id) }));
  const vivos = L.filter((x) => x.l).map((x) => x.l);
  // favoritas que se pueden sumar
  const favs = [...state.favs].filter((id) => !ids.includes(id)).map(aviso).filter(Boolean);
  const lleno = ids.length >= MAX_COMPARAR;
  const sumar = favs.length ? `<div class="cmp-sumar"><span class="muted">${lleno ? `Ya tienes ${MAX_COMPARAR}: quita una para sumar otra.` : "Suma de tus favoritas:"}</span>
    ${favs.map((l) => `<button class="cmp-fav" data-sumar="${esc(l.id)}" ${lleno ? "disabled" : ""}><span style="${foto(l)}"></span>
      <b translate="no">${esc(l.title || "Aviso")}</b><small>${v(l) ? fmtUF(l.price_uf) : fmtCLPc(l.price_clp)}</small></button>`).join("")}</div>` : "";

  if (!vivos.length) {
    body.innerHTML = `${sumar}<div class="empty">Todavía no hay propiedades para comparar.<br>Abre una propiedad y toca <b>⇄ Comparar</b>, o súmalas de tus favoritas aquí arriba. Puedes comparar hasta ${MAX_COMPARAR}.</div>`;
  } else {
    const mezcla = vivos.some(v) && vivos.some((l) => !v(l));
    const F = filas(vivos);
    body.innerHTML = `${sumar}
      ${mezcla ? `<div class="health-box">Estás comparando propiedades en venta con otras en arriendo: los precios no se pueden comparar entre sí.</div>` : ""}
      <div class="cmp-scroll"><table class="cmp-tabla">
        <thead><tr><th></th>${vivos.map((l) => `<th>
          <div class="cmp-foto" style="${foto(l)}"><button class="btn btn-icon cmp-quitar" data-quitar="${esc(l.id)}" title="Quitar de la comparación">✕</button></div>
          <button class="cmp-tit" data-ver="${esc(l.id)}" translate="no">${esc(l.title || "Aviso")}</button>
          <div class="cmp-sub" translate="no">${esc([l.barrio, l.comuna].filter(Boolean).join(" · "))}</div>
          <span class="pill">${v(l) ? "Venta" : "Arriendo"}</span>
          ${state.favs.has(l.id) ? "" : `<button class="link cmp-guardar" data-guardar="${esc(l.id)}">☆ Guardar</button>`}
        </th>`).join("")}</tr></thead>
        <tbody>${F.map(([t, val, txt, mejor]) => {
          let best = null;
          if (mejor && vivos.length > 1 && !(mezcla && t.startsWith("Precio"))) {
            const xs = vivos.map(val).filter(isNum);
            if (xs.length > 1 && new Set(xs).size > 1) best = mejor === "min" ? Math.min(...xs) : Math.max(...xs);
          }
          return `<tr><th scope="row">${t}</th>${vivos.map((l) => `<td class="${best != null && val(l) === best ? "cmp-mejor" : ""}">${txt(l)}</td>`).join("")}</tr>`;
        }).join("")}</tbody></table></div>
      <p class="note">En verde, la mejor de cada fila. Son datos de los avisos y estimaciones del modelo: confírmalos con quien publica.</p>
      ${L.some((x) => !x.l) ? `<p class="note">${L.filter((x) => !x.l).length} ya no está publicada y no se muestra. <button class="link" id="cmp-limpiar">Quitarla</button></p>` : ""}`;
  }
  body.querySelectorAll("[data-sumar]").forEach((b) => (b.onclick = () => alternar(b.dataset.sumar)));
  body.querySelectorAll("[data-quitar]").forEach((b) => (b.onclick = () => alternar(b.dataset.quitar)));
  body.querySelectorAll("[data-ver]").forEach((b) => (b.onclick = () => { document.getElementById("modal-cmp").hidden = true; abrirFicha(b.dataset.ver); }));
  body.querySelectorAll("[data-guardar]").forEach((b) => (b.onclick = () => {
    if (!state.favs.has(b.dataset.guardar)) toggleFav(b.dataset.guardar);
    toast("Guardada en tus propiedades");
    setTimeout(pintar, 400);
  }));
  const lim = body.querySelector("#cmp-limpiar");
  if (lim) lim.onclick = () => ponerLista(L.filter((x) => x.l).map((x) => x.id));
}
