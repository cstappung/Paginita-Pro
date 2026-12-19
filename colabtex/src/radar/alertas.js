// Alertas: búsquedas guardadas en la cuenta (nube.js). Las novedades se calculan al cargar los datos (eventos.js).
import { state, DEFAULT_FILTERS, emit, saveFilters } from "./state.js";
import { applyFilters, initFilters } from "./filters.js";
import { esc, fmt0, fmt1, fmtUF, fmtCLP, fmtCLPc, fmtPct, fmtPctSigned, isNum, srcLabel, store, toast } from "./util.js";

const modal = () => document.getElementById("modal-alertas");
const body = () => document.getElementById("alertas-body");
const BROAD = 1500;
let data = null;              // último /api/alerts
let openDetailFn = () => {};
let only = null;              // ver solo las novedades de una alerta
let seenId = null;            // última novedad que esta ventana ya conoce

const PRESETS = [
  { name: "Las mejores oportunidades de venta", filters: { onlyOpp: true, scoreMin: 85 } },
  { name: "Oportunidades cerca del metro", filters: { onlyOpp: true, metroMax: 800, scoreMin: 80 } },
];
const KIND = { nuevo: ["Nuevo", "good"], rebaja: ["Rebaja", "below"], cumple: ["Ahora cumple", ""] };

const api = async (url, method = "GET", payload) => {
  const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: payload ? JSON.stringify(payload) : undefined });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail || `HTTP ${r.status}`);
  return r.json();
};

export function initAlertas(openDetail) {
  openDetailFn = openDetail;
  document.getElementById("btn-alertas").onclick = () => open();
  document.getElementById("btn-crear-alerta").onclick = () => open(true);
  modal().addEventListener("click", (e) => { if (e.target === modal() || e.target.closest("[data-close]")) modal().hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") modal().hidden = true; });
}

// ----------------------------------------------------------------- campana y avisos
/** Se llama con cada /api/status: actualiza la campana y avisa si llegó algo nuevo. */
export function onStatus(a) {
  if (!a) return;
  const el = document.getElementById("alert-count");
  el.hidden = !a.unread;
  el.textContent = a.unread > 99 ? "99+" : a.unread;
  const before = seenId ?? store("ri.lastAlert") ?? 0;
  if (a.last_id > before && a.unread) {
    const n = a.unread === 1 ? "1 novedad sin leer" : `${fmt0(a.unread)} novedades sin leer`;
    toast(`🔔 Tus alertas tienen ${n}.`, 12000, { label: "Ver", fn: () => open() });
    if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
      const nt = new Notification("Radar Inmobiliario", { body: `Tus alertas tienen ${n}.`, tag: "radar-alertas" });
      nt.onclick = () => { window.focus(); open(); nt.close(); };
    }
    if (!modal().hidden) refresh();
  }
  if (a.last_id !== seenId) { seenId = a.last_id; store("ri.lastAlert", a.last_id); }
}

const refreshBell = (a) => onStatus({ unread: a.unread, last_id: Math.max(a.last_id, seenId ?? 0) });

// ----------------------------------------------------------------- filtros en palabras
export function describe(f0) {
  const f = { ...DEFAULT_FILTERS(), ...f0 };
  const venta = f.op === "venta";
  const num = (v) => fmt0(+v);
  const rng = (r, pre, suf = "") => {
    const [a, b] = r.map((v) => (v === "" ? null : v));
    if (a == null && b == null) return null;
    return a != null && b != null ? `${pre}${num(a)}–${num(b)}${suf}` : a != null ? `desde ${pre}${num(a)}${suf}` : `hasta ${pre}${num(b)}${suf}`;
  };
  const parts = [venta ? "Comprar" : "Arrendar"];
  if (f.tipos) parts.push(f.tipos.join(" o ") || "ningún tipo");
  if (f.estado.length < 2) parts.push(f.estado[0] === "proyecto" ? "proyectos nuevos" : f.estado[0] ? "usados" : "ningún estado");
  if (f.comunas) parts.push(f.comunas.length === 0 ? "ninguna comuna" : f.comunas.length > 3 ? `${f.comunas.length} comunas` : f.comunas.join(", "));
  if (f.zone) parts.push(`zona del mapa (${f.zone.keys.length} ${f.zone.keys.length === 1 ? "celda" : "celdas"})`);
  parts.push(rng(f.price, venta ? "UF " : "$"), rng(f.ufm2, venta ? "UF " : "$", "/m²"), rng(f.area, "", " m²"));
  if (f.dorms.length) parts.push(`${[...f.dorms].sort().map((d) => (d === 4 ? "4+" : d)).join("/")} dorm.`);
  if (f.baths.length) parts.push(`${[...f.baths].sort().map((d) => (d === 3 ? "3+" : d)).join("/")} baños`);
  if (f.parking) parts.push("con estacionamiento");
  if (f.storage) parts.push("con bodega");
  if (f.amob) parts.push("amoblado");
  if (f.gcMax > 0) parts.push(`gastos comunes hasta $${num(f.gcMax)}`);
  if (f.ageMax < 60) parts.push(`hasta ${f.ageMax} años`);
  if (f.metroMax > 0) parts.push(`metro a ${num(f.metroMax)} m o menos`);
  if (f.futMetro) parts.push("cerca de una estación futura");
  if (f.segMin > 0) parts.push(`seguridad desde ${f.segMin}`);
  if (f.riskMax < 3) parts.push(f.riskMax === 2 ? "sin áreas de riesgo oficiales" : "sin zonas de riesgo");
  if (venta && f.onlyPaid) parts.push("bajo lo pagado");
  if (f.loc) parts.push(f.loc === "exacta" ? "solo ubicación exacta" : "solo sin ubicación exacta");
  if (f.pub) parts.push(f.pub > 0 ? `publicado hace ${f.pub} días o menos` : `publicado hace más de ${-f.pub} días`);
  if (f.discMax < 0) parts.push(`${-f.discMax}% o más bajo mercado`);
  if (venta && f.yieldMin > 0) parts.push(`rentabilidad desde ${f.yieldMin.toLocaleString("es-CL")}%`);
  if (f.scoreMin > 0) parts.push(`puntaje desde ${f.scoreMin}`);
  if (f.onlyOpp) parts.push("solo oportunidades destacadas");
  if (f.onlyDrop) parts.push("con rebaja");
  if (f.fuentes) parts.push(f.fuentes.map(srcLabel).join(", "));
  if (f.q) parts.push(`texto «${f.q}»`);
  return parts.filter(Boolean).join(" · ");
}

const watchable = (f) => ({ ...DEFAULT_FILTERS(), ...f, onlyFav: false, onlyNew: false });
const count = (f) => (state.data ? applyFilters(watchable(f), false).length : 0);

// ----------------------------------------------------------------- ventana
async function open(creating = false) {
  modal().hidden = false;
  document.getElementById("toast").hidden = true;
  only = null;
  body().innerHTML = `<div class="empty"><div class="spinner" style="margin:0 auto 10px"></div>Cargando alertas…</div>`;
  await refresh(creating);
}

async function refresh(creating = false) {
  try {
    data = await api("/api/alerts");
  } catch (e) {
    body().innerHTML = `<div class="empty">No se pudieron cargar las alertas: ${esc(e.message)}</div>`;
    return;
  }
  refreshBell(data);
  render(creating);
}

function formHTML() {
  const n = count(state.filters);
  return `<div class="al-form">
    <b>Guardar la búsqueda que tienes puesta</b>
    <div class="al-desc">${esc(describe(watchable(state.filters)))}</div>
    <div class="al-row"><input id="al-name" type="text" maxlength="80" placeholder="Nombre, por ejemplo: Depto en Ñuñoa cerca del metro" />
      <button class="btn btn-primary" id="al-save">Guardar búsqueda</button></div>
    <small class="muted">Hoy cumplen ${fmt0(n)} avisos. Queda en «Mi espacio» y te avisaremos en la campana de lo nuevo y de las rebajas.
      ${n > BROAD ? "<b>Es muy amplia:</b> conviene afinar los filtros para no recibir demasiadas novedades." : ""}</small>
  </div>`;
}

function alertHTML(a) {
  const unread = data.events.filter((e) => e.alert_id === a.id && !e.read).length;
  const ck = (k, label, tip) => `<label class="check" title="${tip}"><input type="checkbox" data-k="${k}" ${a[k] ? "checked" : ""}/> ${label}</label>`;
  return `<div class="al-item" data-id="${a.id}">
    <div class="al-head"><b>${esc(a.name)}</b>${unread ? `<span class="pill good">${unread} sin leer</span>` : ""}
      <span class="muted">${fmt0(count(a.filters))} cumplen hoy</span></div>
    <div class="al-desc">${esc(describe(a.filters))}</div>
    <div class="al-opts">${ck("news", "Nuevos", "Publicaciones que aparecen por primera vez")}
      ${ck("drops", "Rebajas", "Bajan 1% o más respecto del menor precio ya visto")}
      <span class="grow"></span>
      <button class="link" data-act="map">Ver en el mapa</button>
      <button class="link" data-act="rename">Renombrar</button>
      <button class="link danger" data-act="del">Eliminar</button></div>
  </div>`;
}

const money = (v, cur) => (cur === "UF" ? fmtUF(v) : fmtCLP(v));
function eventHTML(e) {
  const l = e.data;
  const live = resolve(e.listing_id);
  const [lab, cls] = KIND[e.kind] || [e.kind, ""];
  const same = e.prev && e.prev_cur === e.cur;
  const name = e.alert_id === 0 ? "★ Favorito" : data.alerts.find((a) => a.id === e.alert_id)?.name || "";
  return `<div class="opp al-ev ${e.read ? "" : "unread"}" data-ev="${e.id}">
    <div class="opp-img" style="${l.img ? `background-image:url('${esc(l.img)}'),var(--rd-sin-foto)` : ""}"></div>
    <div style="min-width:0">
      <div class="opp-title" translate="no">${esc(l.title || "Aviso")}</div>
      <div class="opp-sub">${esc([l.barrio, l.comuna].filter(Boolean).join(" · "))} · <span class="src-tag">${esc(srcLabel(l.src))}</span></div>
      <div class="opp-meta"><span>${fmt0(l.area)} m²</span><span>${l.dorms ?? "?"}D/${l.baths ?? "?"}B</span>
        ${isNum(l.disc) ? `<span class="${l.disc < 0 ? "disc-neg" : "disc-pos"}">${fmtPctSigned(l.disc, 0)} vs mercado</span>` : ""}
        ${l.op === "venta" && l.gy ? `<span>Rent. ${fmtPct(l.gy, 1)}</span>` : ""}
        ${live ? "" : `<span class="pill warn">Ya no está publicado</span>`}</div>
      <div class="opp-meta muted"><span>${esc(name)}</span><span>${new Date(e.at).toLocaleString("es-CL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false })}</span></div>
    </div>
    <div class="opp-right"><span class="pill ${cls}">${lab}${same ? ` ${fmtPct(1 - e.price / e.prev, 0)}` : ""}</span>
      <span class="opp-price">${money(e.price, e.cur)}</span>
      ${e.prev ? `<small class="muted"><s>${money(e.prev, e.prev_cur)}</s></small>` : ""}
    </div>
  </div>`;
}

/** Aviso vigente para un id guardado (puede haberse fusionado con el mismo inmueble en otro portal) */
function resolve(id) {
  if (state.byId.has(id)) return id;
  if (state.aliasOf !== state.all) {
    state.alias = new Map(state.all.flatMap((l) => (l.also || []).map((a) => [a.id, l.id])));
    state.aliasOf = state.all;
  }
  return state.alias.get(id) || null;
}

function render(creating = false) {
  const { alerts, events } = data;
  const shown = only == null ? events : events.filter((e) => e.alert_id === only);
  const ids = new Set(events.map((e) => e.alert_id));
  const canAsk = "Notification" in window && Notification.permission === "default";
  body().innerHTML = `
    ${creating || !alerts.length ? formHTML() : `<button class="btn" id="al-new">+ Guardar la búsqueda actual</button>`}
    ${alerts.length ? "" : `<div class="al-presets"><span class="muted">O empieza con una lista:</span>
      ${PRESETS.map((p, i) => `<button class="chip" data-preset="${i}">${esc(p.name)} (${fmt0(count(p.filters))})</button>`).join("")}</div>`}
    ${alerts.map(alertHTML).join("")}
    <div class="sec-title">Novedades
      ${ids.size > 1 ? `<select id="al-only"><option value="">De todas</option>${[...ids].sort((a, b) => String(a).localeCompare(String(b))).map((i) =>
        `<option value="${esc(String(i))}" ${only === i ? "selected" : ""}>${esc(i === 0 ? "Favoritos" : alerts.find((a) => a.id === i)?.name || "")}</option>`).join("")}</select>` : ""}
      <span class="grow"></span>
      ${data.unread ? `<button class="link" id="al-read">Marcar todo como leído</button>` : ""}</div>
    ${shown.length ? shown.slice(0, 150).map(eventHTML).join("") : `<div class="empty">Todavía no hay novedades. Se revisan cada vez que llegan datos nuevos de los portales.</div>`}
    ${shown.length > 150 ? `<div class="note">Se muestran 150 de ${fmt0(shown.length)}.</div>` : ""}
    <div class="note" style="margin-top:10px">Tus favoritos también se vigilan: si uno baja de precio aparece aquí.
      ${canAsk ? `<button class="link" id="al-notif">Avisarme también en el escritorio</button> (con esta página abierta en otra pestaña)` : ""}</div>`;
  bind();
  if (creating) body().querySelector("#al-name").focus();
}

async function save(name, filters) {
  try {
    const r = await api("/api/alerts", "POST", { name, filters: watchable(filters) });
    toast(`Alerta guardada. Hoy cumplen ${fmt0(r.matches)} avisos; te avisaré de lo nuevo.`, 5000);
    await refresh();
  } catch (e) { toast("No se pudo guardar la alerta: " + e.message, 6000); }
}

function bind() {
  const b = body();
  const on = (sel, fn) => { const el = b.querySelector(sel); if (el) el.onclick = fn; };
  on("#al-new", () => render(true));
  on("#al-save", () => save(b.querySelector("#al-name").value.trim() || describe(watchable(state.filters)).slice(0, 80), state.filters));
  const nameInput = b.querySelector("#al-name");
  if (nameInput) nameInput.onkeydown = (e) => { if (e.key === "Enter") b.querySelector("#al-save").click(); };
  on("#al-read", async () => { await api("/api/alerts/read", "POST", {}); refresh(); });
  on("#al-notif", async () => {
    const p = await Notification.requestPermission();
    toast(p === "granted" ? "Listo: te avisaré en el escritorio" : "El navegador no dio permiso para avisar");
    render();
  });
  const sel = b.querySelector("#al-only");
  if (sel) sel.onchange = () => { only = sel.value === "" ? null : sel.value === "0" ? 0 : sel.value; render(); };
  b.querySelectorAll("[data-preset]").forEach((x) => (x.onclick = () => { const p = PRESETS[+x.dataset.preset]; save(p.name, p.filters); }));

  b.querySelectorAll(".al-item").forEach((el) => {
    const a = data.alerts.find((x) => x.id === el.dataset.id);
    const url = `/api/alerts/${a.id}`;
    const run = async (fn) => { try { await fn(); } catch (e) { toast("No se pudo guardar el cambio: " + e.message, 6000); } refresh(); };
    el.querySelectorAll("input[data-k]").forEach((c) => (c.onchange = () => run(() => api(url, "PATCH", { [c.dataset.k]: c.checked }))));
    el.querySelector('[data-act="map"]').onclick = () => showOnMap(a.filters);
    el.querySelector('[data-act="rename"]').onclick = () => {
      const n = prompt("Nombre de la alerta", a.name)?.trim();
      if (n) run(() => api(url, "PATCH", { name: n.slice(0, 80) }));
    };
    el.querySelector('[data-act="del"]').onclick = () => {
      if (confirm(`¿Eliminar la alerta «${a.name}» y sus novedades?`)) run(() => api(url, "DELETE"));
    };
  });

  b.querySelectorAll(".al-ev").forEach((el) => (el.onclick = async () => {
    const e = data.events.find((x) => x.id === el.dataset.ev);
    if (!e.read) api("/api/alerts/read", "POST", { ids: [e.id] }).then(refreshBell).catch(() => {});
    e.read = true;
    el.classList.remove("unread");
    const id = resolve(e.listing_id);
    if (!id) return toast("Ese aviso ya no está publicado");
    modal().hidden = true;
    openDetailFn(id);
  }));
}

function showOnMap(filters) {
  state.filters = watchable(filters);
  if (state.filters.zone) {
    state.map.size = state.filters.zone.size;
    document.querySelectorAll("#m-size button").forEach((x) => x.classList.toggle("on", +x.dataset.v === state.map.size));
  }
  initFilters();
  saveFilters();
  emit("filters");
  modal().hidden = true;
}
