// Mapas base (calles / satélite / detallado / minimalista) y lugares de referencia de OpenStreetMap.
import { state, emit, saveFilters } from "./state.js";
import { loadEntorno } from "./entorno.js";
import { esc, isDark, store, toast, fmt0, showTip, hideTip } from "./util.js";

export const POI_CATS = {
  metro: { icon: "🚇", name: "Metro", minZoom: 11 },
  mall: { icon: "🛍️", name: "Malls", minZoom: 12 },
  super: { icon: "🛒", name: "Supermercados", minZoom: 14 },
  parque: { icon: "🌳", name: "Parques", minZoom: 13 },
  salud: { icon: "🏥", name: "Clínicas y hospitales", minZoom: 13 },
  colegio: { icon: "🏫", name: "Colegios", minZoom: 15 },
  universidad: { icon: "🎓", name: "Universidades", minZoom: 13 },
  paradero: { icon: "🚏", name: "Paraderos de buses", minZoom: 16 },
};
const BUS_COLOR = "#6a4fd8";

const ESRI = (s) => `https://server.arcgisonline.com/ArcGIS/rest/services/${s}/MapServer/tile/{z}/{y}/{x}`;
const ESRI_ATTR = 'Tiles &copy; Esri';
const OSM_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
export const BASEMAPS = window.RADAR_BASE || {      // RADAR_BASE: versión sin servidor (web/estatico)
  calles: { name: "Calles", layers: () => [L.tileLayer(ESRI("World_Street_Map"), { attribution: `${ESRI_ATTR} — Esri, HERE, Garmin, ${OSM_ATTR}`, maxZoom: 19 })] },
  satelite: {
    name: "Satélite",
    layers: () => [
      L.tileLayer(ESRI("World_Imagery"), { attribution: `${ESRI_ATTR} — Esri, Maxar, Earthstar Geographics`, maxZoom: 19 }),
      L.tileLayer(ESRI("Reference/World_Transportation"), { maxZoom: 19, pane: "labels", opacity: 0.9 }),
      L.tileLayer(ESRI("Reference/World_Boundaries_and_Places"), { maxZoom: 19, pane: "labels" }),
    ],
  },
  detallado: { name: "Detallado", layers: () => [L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: OSM_ATTR, maxZoom: 19 })] },
  minimal: {
    name: "Minimalista",
    layers: () => {
      const dark = isDark();
      const c = (s) => ESRI(`Canvas/${s}`);
      return [
        L.tileLayer(c(dark ? "World_Dark_Gray_Base" : "World_Light_Gray_Base"), { attribution: `${ESRI_ATTR} — Esri, HERE, Garmin, ${OSM_ATTR}`, maxZoom: 18, maxNativeZoom: 16 }),
        L.tileLayer(c(dark ? "World_Dark_Gray_Reference" : "World_Light_Gray_Reference"), { pane: "labels", maxZoom: 18, maxNativeZoom: 16, className: "ref-labels" }),
      ];
    },
  },
};

let map, baseLayers = [], poiLayer, lineLayer, busLayer, busRenderer, busData = null, busLoading = false, data = null, loadingTried = false;

export function initLayers(m) {
  map = m;
  if (!map.getPane("labels")) {
    map.createPane("labels");
    map.getPane("labels").style.zIndex = 450;
    map.getPane("labels").style.pointerEvents = "none";
  }
  map.createPane("metroLines").style.zIndex = 430;
  map.createPane("busLines").style.zIndex = 425;
  busRenderer = L.canvas({ pane: "busLines", tolerance: 4 });
  busLayer = L.layerGroup().addTo(map);
  map.createPane("pois").style.zIndex = 590;
  lineLayer = L.layerGroup().addTo(map);
  poiLayer = L.layerGroup().addTo(map);
  if (!BASEMAPS[state.map.base]) state.map.base = "calles";
  if (!state.map.pois) state.map.pois = ["metro", "mall"];
  if (state.map.heatAlpha == null) state.map.heatAlpha = 0.6;
  applyBasemap();
  map.on("moveend zoomend", renderPois);
  map.on("zoomend", syncZoomClass);
  syncZoomClass();
  buildPanel();
  loadPois();
  if (state.map.buses) loadBuses();
  riskRenderer = L.canvas({ pane: "busLines" });
  futLayer = L.layerGroup().addTo(map);
  renderRisks();
  renderFuture();
}

// ---------------------------------------------------------------- riesgos naturales y metro futuro
let riskRenderer, riskLayer = null, riskLoading = false, futLayer;
const RISK_COLOR = { 3: "#8a0f6b", 2: "#2d5fc4" };      // fuera de la escala verde-rojo del mapa

async function renderRisks() {
  if (!state.map.riesgos) { if (riskLayer) map.removeLayer(riskLayer); return; }
  if (riskLayer) { riskLayer.addTo(map); return; }
  if (riskLoading) return;
  riskLoading = true;
  const n = document.getElementById("lp-riesgos-n");
  n.textContent = "cargando…";
  try {
    const r = await fetch("/api/riesgos");
    if (r.status !== 200) throw new Error(r.status === 202 ? "todavía se están descargando" : `HTTP ${r.status}`);
    const d = await r.json();
    riskLayer = L.geoJSON(d, {
      renderer: riskRenderer, interactive: false,
      style: ({ geometry, properties: p }) => {
        const line = geometry.type.includes("Line");
        return { color: RISK_COLOR[p.n], weight: line ? (p.t === "falla" ? 4 : 2.5) : 1.2, dashArray: p.t === "falla" ? "8 5" : null,
          opacity: 0.85, fill: !line, fillColor: RISK_COLOR[p.n], fillOpacity: p.n === 3 ? 0.34 : 0.14 };
      },
      onEachFeature: ({ properties: p }, layer) => {
        layer.tip = `<b>${esc(d.tipos[p.t])}</b> · ${p.n === 3 ? "área de riesgo oficial" : "según estudios"}<br>${esc(p.x)}<br><span class="muted">${esc(p.f)}</span>`;
        layer.level = p.n;
      },
    });
    if (state.map.riesgos) riskLayer.addTo(map);
    n.textContent = "";
  } catch (e) {
    n.textContent = "no disponible";
    toast(`No se pudieron mostrar las zonas de riesgo: ${e.message}`, 5000);
  }
  riskLoading = false;
}

async function renderFuture() {
  futLayer.clearLayers();
  if (!state.map.futmetro) return;
  const d = await loadEntorno();
  futLayer.clearLayers();
  if (!d || !state.map.futmetro) return;
  for (const s of d.metro) {
    const icon = L.divIcon({ className: "poi-wrap", iconSize: [24, 24], iconAnchor: [12, 12],
      html: `<div class="poi poi-fut ${s.obra ? "obra" : ""}"><span class="poi-ic">🚧</span><span class="poi-label">${esc(s.n)}</span></div>` });
    markerTip(L.marker([s.lat, s.lng], { icon, pane: "pois", keyboard: false, bubblingMouseEvents: true }),
      `<b>${esc(s.n)}</b>${s.lin ? ` · ${esc(s.lin)}` : ""}<br>${s.obra ? "En construcción" : "Proyectada"}${s.anio ? `, anunciada para ${s.anio}` : ", sin fecha"}<br><span class="muted">OpenStreetMap</span>`)
      .addTo(futLayer);
  }
  document.getElementById("lp-fmetro-n").textContent = fmt0(d.metro.length);
}

// ---------------------------------------------------------------- recorridos de buses
async function loadBuses() {
  if (busData || busLoading) { renderBuses(); return; }
  busLoading = true;
  const status = document.getElementById("lp-bus-status");
  if (status) status.textContent = "cargando…";
  try {
    for (let i = 0; i < 20; i++) {
      const r = await fetch("/api/buses");
      if (r.status === 202) {
        if (i === 0) toast("Descargando recorridos de buses de OpenStreetMap (~1 min la primera vez)…", 5000);
        if (status) status.textContent = "descargando…";
        await new Promise((res) => setTimeout(res, 10000));
        continue;
      }
      busData = await r.json();
      break;
    }
  } catch (e) {
    console.warn("Buses no disponibles", e);
  }
  busLoading = false;
  if (status) status.textContent = busData ? `${fmt0(busData.routes.length)} recorridos` : "no disponible";
  renderBuses();
}

function renderBuses() {
  busLayer.clearLayers();
  if (!busData || !state.map.buses) return;
  const routes = busData.routes;
  for (const s of busData.segs) {
    const n = s.r.length;
    const pl = L.polyline(s.p, {
      renderer: busRenderer, interactive: false, color: BUS_COLOR, weight: 1.3 + Math.min(n, 12) * 0.38,
      opacity: 0.35 + Math.min(n, 10) * 0.04, lineCap: "round",
    });
    pl.tip = () => {
      const refs = s.r.map((i) => routes[i]);
      const list = refs.slice(0, 8).map((r) => `<b>${esc(r.ref)}</b>${r.name ? ` <span class="muted">${esc(r.name)}</span>` : ""}`).join("<br>");
      return `<b>🚌 ${n} recorrido${n > 1 ? "s" : ""} por esta calle</b><br>${list}${refs.length > 8 ? `<br><span class="muted">y ${refs.length - 8} más…</span>` : ""}`;
    };
    busLayer.addLayer(pl);
  }
}

/** Burbuja de un lugar, con el mismo mecanismo que el resto del mapa (así nunca queda pegada) */
const markerTip = (m, html) => m.on("mouseover", (e) => showTip(html, e.originalEvent.clientX, e.originalEvent.clientY)).on("mouseout", hideTip);

/** Qué línea de metro, recorrido o zona de riesgo hay bajo el cursor (la más importante), como HTML */
export function lineTip(oe) {
  const p = map.mouseEventToLayerPoint(oe);
  const hit = (group) => {
    let best = null;
    group?.eachLayer((l) => {
      if (l.tip && l._map && l._pxBounds && l._parts && l._containsPoint(p) && (!best || (l.level || 0) > (best.level || 0))) best = l;
    });
    return best && (typeof best.tip === "function" ? best.tip() : best.tip);
  };
  return hit(lineLayer) || hit(busLayer) || (state.map.riesgos && hit(riskLayer)) || "";
}

function syncZoomClass() {
  const c = map.getContainer();
  c.classList.toggle("zoom-labels", map.getZoom() >= 15);
  const ref = map.getPane("labels");
  // las etiquetas de la capa minimalista se ven borrosas con mucho zoom
  if (state.map.base === "minimal") ref.style.display = map.getZoom() >= 15 ? "none" : "";
  else ref.style.display = "";
}

export function applyBasemap() {
  baseLayers.forEach((l) => map.removeLayer(l));
  baseLayers = BASEMAPS[state.map.base].layers();
  baseLayers.forEach((l) => l.addTo(map));
  baseLayers[0].bringToBack?.();
  document.body.dataset.base = state.map.base;
  syncZoomClass();
}

async function loadPois() {
  try {
    const r = await fetch("/api/pois");
    if (r.status === 202) {
      if (!loadingTried) toast("Descargando lugares de referencia (metro, malls…) de OpenStreetMap. Tarda ~1 min la primera vez.", 5000);
      loadingTried = true;
      setTimeout(loadPois, 15000);
      return;
    }
    data = await r.json();
    renderLines();
    renderPois();
    updatePanelCounts();
  } catch (e) {
    console.warn("POIs no disponibles", e);
  }
}

function renderLines() {
  lineLayer.clearLayers();
  if (!data || !state.map.pois.includes("metro")) return;
  for (const ln of data.metro_lines || []) {
    for (const seg of ln.segs) {
      L.polyline(seg, { pane: "metroLines", color: "#ffffff", weight: 7, opacity: 0.85, interactive: false }).addTo(lineLayer);
    }
    for (const seg of ln.segs) {
      const pl = L.polyline(seg, { pane: "metroLines", color: ln.color, weight: 4, opacity: 0.95, interactive: false });
      pl.tip = `<b>Metro ${esc(ln.ref)}</b>`;
      pl.addTo(lineLayer);
    }
  }
}

function renderPois() {
  if (!poiLayer) return;
  poiLayer.clearLayers();
  if (!data) return;
  const z = map.getZoom();
  const b = map.getBounds().pad(0.1);
  const active = new Set(state.map.pois);
  let n = 0;
  for (const p of data.items) {
    const cat = POI_CATS[p.c];
    if (!cat || !active.has(p.c) || z < cat.minZoom || !b.contains([p.lat, p.lng])) continue;
    if (++n > 1500) break;
    const icon = L.divIcon({
      className: "poi-wrap",
      html: `<div class="poi poi-${p.c}"><span class="poi-ic">${cat.icon}</span><span class="poi-label">${esc(p.n)}</span></div>`,
      iconSize: [24, 24], iconAnchor: [12, 12],
    });
    const m = L.marker([p.lat, p.lng], { icon, pane: "pois", keyboard: false, bubblingMouseEvents: true });
    markerTip(m, `<b>${esc(p.n)}</b><br><span class="muted">${esc(cat.name)}</span>`);
    poiLayer.addLayer(m);
  }
}

// ---------------------------------------------------------------- panel "Capas"
function buildPanel() {
  const btn = document.getElementById("btn-layers");
  const panel = document.getElementById("layers-panel");
  btn.onclick = () => { panel.hidden = !panel.hidden; btn.classList.toggle("on", !panel.hidden); };
  const baseEl = panel.querySelector("#lp-base");
  baseEl.innerHTML = Object.entries(BASEMAPS).map(([k, b]) =>
    `<button data-v="${k}" class="lp-base lp-${k} ${state.map.base === k ? "on" : ""}"><i></i><span>${b.name}</span></button>`).join("");
  baseEl.querySelectorAll("button").forEach((b) => (b.onclick = () => {
    state.map.base = b.dataset.v;
    baseEl.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    applyBasemap();
    saveFilters();
    emit("map");
  }));
  const poiEl = panel.querySelector("#lp-pois");
  poiEl.innerHTML = Object.entries(POI_CATS).map(([k, c]) =>
    `<label class="lp-poi"><input type="checkbox" value="${k}" ${state.map.pois.includes(k) ? "checked" : ""}/>
      <span class="lp-ic">${c.icon}</span><span>${c.name}</span><span class="cnt" data-cnt="${k}"></span></label>`).join("");
  poiEl.onchange = () => {
    state.map.pois = [...poiEl.querySelectorAll("input:checked")].map((i) => i.value);
    saveFilters();
    renderLines();
    renderPois();
  };
  const bus = panel.querySelector("#lp-buses");
  bus.checked = !!state.map.buses;
  bus.onchange = () => {
    state.map.buses = bus.checked;
    saveFilters();
    if (bus.checked) loadBuses(); else renderBuses();
  };
  for (const [id, key, fn] of [["#lp-riesgos", "riesgos", renderRisks], ["#lp-fmetro", "futmetro", renderFuture]]) {
    const c = panel.querySelector(id);
    c.checked = !!state.map[key];
    c.onchange = () => { state.map[key] = c.checked; saveFilters(); fn(); };
  }
  const alpha = panel.querySelector("#lp-alpha");
  alpha.value = state.map.heatAlpha;
  alpha.oninput = () => { state.map.heatAlpha = +alpha.value; saveFilters(); emit("map"); };
  document.addEventListener("click", (e) => {
    if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) { panel.hidden = true; btn.classList.remove("on"); }
  });
}

function updatePanelCounts() {
  if (!data) return;
  const counts = {};
  data.items.forEach((p) => (counts[p.c] = (counts[p.c] || 0) + 1));
  document.querySelectorAll("#lp-pois [data-cnt]").forEach((el) => (el.textContent = fmt0(counts[el.dataset.cnt] || 0)));
  const src = document.getElementById("lp-src");
  if (src) src.textContent = `Lugares: ${data.source}`;
}

export function onThemeChange() {
  if (state.map.base === "minimal") applyBasemap();
}
export const poiCat = (c) => POI_CATS[c];
