/* ============================================================
   Radar — «Mi espacio» (Paginita). La primera pestaña del panel:
   lo de cada persona en un solo lugar.

   - Comprar / Arrendar en grande (cambia el filtro de operación).
   - La búsqueda de ahora: qué filtros hay, cuántas cumplen, guardarla.
   - Tus búsquedas guardadas, con lo nuevo de cada una.
   - Tus propiedades, separadas por en qué vas (me interesa, por visitar,
     visitada, descartada), con la nota y si bajó de precio desde que
     la guardaste.
   - Vistas hace poco.
   Todo sale de nube.js (la cuenta en Firebase) y de state (los avisos).
   ============================================================ */
import { state, emit, saveFilters, DEFAULT_FILTERS } from "./state.js";
import { applyFilters, initFilters } from "./filters.js";
import { describe } from "./alertas.js";
import * as nube from "./nube.js";
import { abrirNotas } from "./notas.js";
import { esc, fmt0, fmtUF, fmtCLPc, fmtPct, srcLabel } from "./util.js";

import { ESTADOS, NOMBRE_ESTADO } from "./estados.js";
export { ESTADOS };

let abrir = () => {};
let nombre = "";
let verEstado = "interesa";

export function initMio(openDetail) { abrir = openDetail; }
export function ponerNombre(n) { nombre = String(n || "").split(" ")[0]; }

const watchable = (f) => ({ ...DEFAULT_FILTERS(), ...f, onlyFav: false, onlyNew: false });
const precioEn = (l, mon) => (mon === "UF" ? l.price_uf : l.price_clp);      // como lo guardó nube.js
const fmtPrecio = (l) => (l.op === "venta" ? fmtUF(l.price_uf) : fmtCLPc(l.price_clp) + " /mes");
const foto = (l) => (l?.img ? `background-image:url('${esc(l.img)}'),var(--rd-sin-foto)` : "");

/** Aplica los filtros de una búsqueda guardada (o un cambio de operación) y repinta todo */
function aplicar(f) {
  state.filters = watchable(f);
  initFilters();
  saveFilters();
  emit("filters");
}

export function renderMio() {
  const el = document.getElementById("pane-mio");
  if (!el || !state.data) return;
  const op = state.filters.op;
  const n = { venta: 0, arriendo: 0 };
  for (const l of state.all) if (n[l.op] != null) n[l.op]++;
  const favs = [...state.favs].map((id) => ({ id, f: nube.favDe(id), l: nube.vigente(id) }));
  const porEstado = Object.fromEntries(ESTADOS.map(([k]) => [k, []]));
  for (const x of favs) (porEstado[x.f?.estado] || porEstado.interesa).push(x);
  if (!porEstado[verEstado].length) verEstado = ESTADOS.find(([k]) => porEstado[k].length)?.[0] || "interesa";
  const rec = nube.recientes().map((id) => nube.vigente(id)).filter(Boolean).slice(0, 10);

  el.innerHTML = `
    <div class="mio-hola">
      <h2>${nombre ? `Hola, <span translate="no">${esc(nombre)}</span>` : "Tu espacio"}</h2>
      <p>Aquí está todo lo tuyo: lo que buscas, lo que guardaste y lo que viste. Solo lo ves tú y te sigue en cualquier computador o celular.</p>
    </div>
    <div class="mio-modos">
      <button class="mio-modo ${op === "venta" ? "on" : ""}" data-op="venta"><span class="mio-ico">🏠</span>
        <b>Quiero comprar</b><small>${fmt0(n.venta)} en venta</small></button>
      <button class="mio-modo ${op === "arriendo" ? "on" : ""}" data-op="arriendo"><span class="mio-ico">🔑</span>
        <b>Quiero arrendar</b><small>${fmt0(n.arriendo)} en arriendo</small></button>
    </div>

    <div class="card mio-ahora">
      <div class="card-head"><h3>Lo que estás buscando</h3><button class="link" id="mio-limpiar">Empezar de cero</button></div>
      <div class="mio-num"><b>${fmt0(state.filtered.length)}</b> ${state.filtered.length === 1 ? "propiedad cumple" : "propiedades cumplen"}</div>
      <div class="al-desc">${esc(describe(watchable(state.filters)))}</div>
      <div class="mio-acciones">
        <button class="btn" id="mio-filtros">⚙ Ajustar filtros</button>
        <button class="btn" id="mio-lista">Ver la lista</button>
        <button class="btn btn-primary" id="mio-guardar">★ Guardar esta búsqueda</button>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Tus búsquedas guardadas</h3><span class="muted">te avisamos lo nuevo</span></div>
      <div id="mio-busquedas"><div class="muted">Cargando…</div></div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Tus propiedades</h3>${favs.length ? `<button class="link" id="mio-todas">Ver todas y comparar (${fmt0(favs.length)})</button>` : ""}</div>
      ${favs.length ? `
        <div class="mio-estados">${ESTADOS.map(([k, t]) =>
          `<button class="chip ${k === verEstado ? "on" : ""}" data-estado="${k}">${t} <span class="mio-cuenta">${porEstado[k].length}</span></button>`).join("")}</div>
        <div class="mio-props">${porEstado[verEstado].map(propHTML).join("") ||
          `<div class="muted mio-vacio">Nada aquí todavía. Cambia el estado de una propiedad para moverla a «${esc(NOMBRE_ESTADO[verEstado])}».</div>`}</div>`
      : `<div class="mio-vacio">Toca la ☆ de una propiedad para guardarla. Aquí podrás anotar cosas, marcar las que vas a visitar y ver si bajan de precio.</div>`}
    </div>

    ${rec.length ? `<div class="card">
      <div class="card-head"><h3>Vistas hace poco</h3></div>
      <div class="mio-rec">${rec.map((l) => `<button class="mio-mini" data-id="${esc(l.id)}">
        <span class="mio-mini-img" style="${foto(l)}"></span>
        <span class="mio-mini-t" translate="no">${esc(l.title || "Aviso")}</span>
        <span class="mio-mini-p">${fmtPrecio(l)}</span></button>`).join("")}</div>
    </div>` : ""}`;

  el.querySelectorAll("[data-op]").forEach((b) => (b.onclick = () => {
    if (state.filters.op === b.dataset.op) return;
    document.querySelector(`#f-op button[data-v="${b.dataset.op}"]`)?.click();
  }));
  const todas = el.querySelector("#mio-todas");
  if (todas) todas.onclick = () => abrirNotas();
  el.querySelector("#mio-limpiar").onclick = () => aplicar({ op: state.filters.op });
  el.querySelector("#mio-filtros").onclick = () => {
    const b = document.getElementById("btn-filters");
    if (b && getComputedStyle(b).display !== "none") b.click();
    else document.getElementById("filters")?.scrollTo({ top: 0, behavior: "smooth" });
  };
  el.querySelector("#mio-lista").onclick = () => document.querySelector('#tabs [data-tab="opps"]').click();
  el.querySelector("#mio-guardar").onclick = () => document.getElementById("btn-crear-alerta")?.click();
  el.querySelectorAll("[data-estado]").forEach((b) => (b.onclick = () => { verEstado = b.dataset.estado; renderMio(); }));
  el.querySelectorAll(".mio-prop[data-id], .mio-mini[data-id]").forEach((c) => (c.onclick = (e) => {
    if (e.target.closest("select")) return;
    if (c.classList.contains("ida")) return;
    abrir(c.dataset.id);
  }));
  el.querySelectorAll(".mio-prop select").forEach((s) => (s.onchange = async () => {
    await nube.ponerEstado(s.dataset.id, s.value);
    renderMio();
  }));
  pintarBusquedas();
}

function propHTML({ id, f, l }) {
  if (!l) {
    return `<div class="mio-prop ida" data-id="${esc(id)}"><div class="opp-img"></div>
      <div><div class="opp-title">Ya no está publicada</div>
      <div class="opp-sub">El portal la retiró. ${f?.nota ? `Tu nota: <span translate="no">${esc(f.nota.slice(0, 90))}</span>` : ""}</div></div>
      ${selectEstado(id, f)}</div>`;
  }
  const cambio = cambioHTML(f, l);
  return `<div class="mio-prop" data-id="${esc(l.id)}">
    <div class="opp-img" style="${foto(l)}"></div>
    <div style="min-width:0">
      <div class="opp-title" translate="no">${esc(l.title || "Aviso")}</div>
      <div class="opp-sub">${esc([l.barrio, l.comuna].filter(Boolean).join(" · "))} · <span class="src-tag">${esc(srcLabel(l.src))}</span></div>
      <div class="opp-meta"><b>${fmtPrecio(l)}</b>${l.area ? `<span>${fmt0(l.area)} m²</span>` : ""}<span>${l.dorms ?? "?"}D/${l.baths ?? "?"}B</span>${cambio}</div>
      ${f?.nota ? `<div class="mio-nota" translate="no">📝 ${esc(f.nota.slice(0, 140))}</div>` : ""}
    </div>
    ${selectEstado(l.id, f)}
  </div>`;
}

/** Cuánto cambió el precio desde que se guardó (null si no hay dato o casi no cambió) */
export function cambioPrecio(f, l) {
  const ahora = f?.mon && l ? precioEn(l, f.mon) : 0;
  if (!f?.precio || !(ahora > 0)) return null;
  const d = ahora / f.precio - 1;
  return Math.abs(d) >= 0.005 ? d : null;
}
export function cambioHTML(f, l) {
  const d = cambioPrecio(f, l);
  return d == null ? "" : `<span class="pill ${d < 0 ? "good" : "warn"}">${d < 0 ? "Bajó" : "Subió"} ${fmtPct(Math.abs(d), 1)} desde que la guardaste</span>`;
}

export function selectEstado(id, f) {
  const e = f?.estado || "interesa";
  return `<select class="mio-sel" data-id="${esc(id)}" title="¿En qué vas con esta propiedad?">
    ${ESTADOS.map(([k, t]) => `<option value="${k}" ${k === e ? "selected" : ""}>${t}</option>`).join("")}</select>`;
}

async function pintarBusquedas() {
  const box = document.getElementById("mio-busquedas");
  if (!box) return;
  let busquedas;
  try { busquedas = await nube.alertas(); } catch { busquedas = { alerts: [], events: [] }; }
  if (!document.body.contains(box)) return;
  const { alerts, events } = busquedas;
  if (!alerts.length) {
    box.innerHTML = `<div class="mio-vacio">Arma tus filtros y toca <b>★ Guardar esta búsqueda</b>. Cada vez que aparezca algo nuevo o baje de precio, lo verás aquí y en 🔔.</div>`;
    return;
  }
  box.innerHTML = alerts.map((a) => {
    const nuevas = events.filter((e) => e.alert_id === a.id && !e.read).length;
    const hoy = applyFilters(watchable(a.filters), false).length;
    return `<div class="mio-busq">
      <div style="min-width:0"><b translate="no">${esc(a.name)}</b>
        <div class="al-desc">${esc(describe(watchable(a.filters)))}</div>
        <div class="muted">${a.filters.op === "arriendo" ? "Arriendo" : "Compra"} · ${fmt0(hoy)} hoy${nuevas ? ` · <span class="pill good">${nuevas} ${nuevas === 1 ? "novedad" : "novedades"}</span>` : ""}</div></div>
      <button class="btn" data-ver="${esc(a.id)}">Ver</button></div>`;
  }).join("");
  box.querySelectorAll("[data-ver]").forEach((b) => (b.onclick = () => {
    const a = alerts.find((x) => x.id === b.dataset.ver);
    if (a) aplicar(a.filters);
  }));
}
