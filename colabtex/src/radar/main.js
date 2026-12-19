import { anotarReciente } from "./nube.js";
import { state, onChange, emit, ppm2, saveFilters, toggleFav, syncFavs } from "./state.js";
import { initFilters, applyFilters } from "./filters.js";
import { initMap, renderMap, setTiles, invalidateSize } from "./map.js";
import { initPanels, renderPanels } from "./panels.js";
import { openDetail, closeDetail } from "./detail.js";
import { initDatos } from "./actualizar.js";
import { initAlertas } from "./alertas.js";
import { esc, fmt0, downloadCSV, toast, store, debounce, median } from "./util.js";

const $ = (s) => document.querySelector(s);

// ---------------- tema
const savedTheme = store("ri.theme");
if (savedTheme) document.documentElement.dataset.theme = savedTheme;
else if (matchMedia("(prefers-color-scheme: light)").matches) document.documentElement.dataset.theme = "light";

$("#btn-theme").onclick = () => {
  const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = t;
  store("ri.theme", t);
  setTiles();
  emit("theme");
};

// ---------------- carga de datos
let favsReady = false;

/** Punto típico de cada comuna: ahí se dibujan los pines de los que solo se sabe la comuna */
function comunaCenters(L) {
  const g = new Map();
  for (const l of L) if (l.exact) { if (!g.has(l.comuna)) g.set(l.comuna, []); g.get(l.comuna).push(l); }
  return new Map([...g].map(([c, v]) => [c, [median(v.map((l) => l.lat)), median(v.map((l) => l.lng))]]));
}

async function load(silent = false) {
  if (!silent) $("#loading").hidden = false;
  try {
    const q = state.dataset ? `?dataset=${state.dataset}` : "";
    const r = await fetch(`/api/data${q}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const data = await r.json();
    state.data = data;
    data.listings.forEach((l) => { l.exact ??= l.lat != null && !l.aprox; });
    state.all = data.listings;
    state.byId = new Map(data.listings.map((l) => [l.id, l]));
    const badge = $("#dataset-badge");
    badge.textContent = data.dataset === "demo" ? "DATOS DEMO" : data.dataset === "real" ? "DATOS REALES" : "REALES + DEMO";
    badge.className = `badge ${data.dataset === "demo" ? "demo" : "real"}`;
    badge.title = `${fmt0(data.counts.total)} avisos (${Object.entries(data.counts.por_fuente || {}).map(([k, v]) => `${k} ${fmt0(v)}`).join(", ")}) · ` +
      `${fmt0(data.counts.nuevos || 0)} nuevos en las últimas 24 h de actualizaciones · calculado ${new Date(data.generated_at).toLocaleString("es-CL")}`;
    $("#uf-badge").textContent = `UF $${fmt0(data.uf.valor)}`;
    $("#demo-banner").hidden = data.dataset !== "demo";
    state.centers = comunaCenters(data.listings);
    if (!favsReady) { await syncFavs(); favsReady = true; }
    initFilters();
    emit("data");
    checkFavs();
    if (!data.listings.length) {
      toast("No hay datos. Abre «Datos» para scrapear o generar una demo.", 6000);
    }
  } catch (e) {
    console.error(e);
    toast("No se pudieron cargar los datos: " + e.message, 6000);
  } finally {
    $("#loading").hidden = true;
  }
}

// ---------------- favoritos que ya no están publicados
async function checkFavs() {
  const ids = [...state.favs].filter((id) => !state.byId.has(id));
  const el = $("#gone-banner");
  el.hidden = true;
  if (!ids.length) return;
  try {
    const r = await fetch("/api/gone", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) });
    const gone = (await r.json()).gone.filter((g) => !(store("ri.goneSeen") || []).includes(g.id));
    if (!gone.length) return;
    $("#gone-text").innerHTML = `<b>${gone.length === 1 ? "Un favorito ya no está publicado" : `${gone.length} favoritos ya no están publicados`}:</b> ` +
      gone.slice(0, 3).map((g) => esc(`${g.title || "Aviso"} (${g.comuna || "—"})`)).join(" · ") + (gone.length > 3 ? "…" : "");
    $("#gone-remove").onclick = () => { gone.forEach((g) => state.favs.has(g.id) && toggleFav(g.id)); el.hidden = true; };
    $("#gone-close").onclick = () => { store("ri.goneSeen", [...(store("ri.goneSeen") || []), ...gone.map((g) => g.id)]); el.hidden = true; };
    el.hidden = false;
  } catch { /* sin conexión: se revisa en la próxima carga */ }
}

// ---------------- render
let refilter = false;      // si llegan varios avisos juntos, uno de "map" no debe tapar a uno de filtros
const render = debounce(() => {
  if (refilter) applyFilters();
  refilter = false;
  renderMap();
  renderPanels();
  saveFilters();
}, 30);

// ---------------- guía inicial
const onboard = $("#onboard");
const showOnboard = () => { onboard.hidden = false; };
$("#onboard-ok").onclick = () => { onboard.hidden = true; store("ri.onboarded", true); };
$("#btn-help").onclick = showOnboard;
if (!store("ri.onboarded")) showOnboard();
onChange((reason) => { refilter ||= reason !== "map" && reason !== "theme"; render(); });

// ---------------- export
$("#btn-export").onclick = () => {
  const L = state.filtered;
  if (!L.length) return toast("No hay avisos para exportar");
  const rows = L.map((l) => ({
    id: l.id, fuente: l.src, tambien_en: (l.also || []).map((a) => a.src).join(", "), url: l.url, titulo: l.title, operacion: l.op, tipo: l.pt, proyecto: l.proj ? "sí" : "no",
    comuna: l.comuna, barrio: l.barrio, direccion: l.addr, lat: l.lat, lng: l.lng, ubicacion: l.exact ? "exacta" : l.aprox ? "aproximada" : "solo comuna",
    precio_uf: l.price_uf, precio_clp: l.price_clp, superficie_m2: l.area, dormitorios: l.dorms, banos: l.baths,
    estacionamientos: l.parking, bodegas: l.storage, antiguedad: l.age, gastos_comunes: l.gc,
    precio_m2: ppm2(l), uf_m2: l.uf_m2, valor_mercado_uf: l.fair_price, descuento: l.disc,
    arriendo_estimado_uf: l.rent_uf, rentabilidad_bruta: l.gy, puntaje: l.score, etiqueta: l.label,
    dias_publicado: l.dom, rebaja: l.drop, comparables_1km: l.neigh, confirmado_en_portal: l.confirmed,
    metro_cercano: l.metro_n, distancia_metro_m: l.metro_m, distancia_mall_m: l.mall_m, distancia_parque_m: l.parque_m,
    seguridad_0a100: l.seg, riesgo_natural: l.risk == null ? "sin evaluar" : ["ninguno en los mapas", "menor", "según estudios", "área oficial"][l.risk],
    riesgos: l.risks, precio_pagado_uf_m2: l.paid_uf_m2, diferencia_con_pagado: l.paid, estacion_futura: l.fmetro_n, distancia_estacion_futura_m: l.fmetro_m,
  }));
  downloadCSV(`radar-inmobiliario-${state.filters.op}-${new Date().toISOString().slice(0, 10)}.csv`, rows);
};

// ---------------- paneles laterales en pantallas angostas
const scrim = $("#scrim");
function togglePane(which, force) {
  const el = which === "filters" ? $("#filters") : $("#panel");
  const on = force ?? !el.classList.contains("open");
  $("#filters").classList.remove("open");
  $("#panel").classList.remove("open");
  el.classList.toggle("open", on);
  scrim.hidden = !on;
  setTimeout(invalidateSize, 250);
}
$("#btn-filters").onclick = () => togglePane("filters");
$("#btn-panel").onclick = () => togglePane("panel");
scrim.onclick = () => { togglePane("filters", false); togglePane("panel", false); };
const narrowPanel = matchMedia("(max-width: 1180px)");
/** En pantallas medianas el panel derecho es desplegable: se abre al ver una ficha */
export const showDetail = (id) => { if (narrowPanel.matches) togglePane("panel", true); anotarReciente(id); openDetail(id); };

// ---------------- init (lo llama radar-main.js cuando hay sesión y datos publicados)
let iniciada = false;
export function iniciar() {
  if (iniciada) return load(true);
  iniciada = true;
  initMap(showDetail);
  initPanels(showDetail);
  initAlertas(showDetail);
  initDatos(load);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#drawer").hidden && $("#modal-datos").hidden && $("#modal-alertas").hidden) closeDetail(); });
  return load();
}
