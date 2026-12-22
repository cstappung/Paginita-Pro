import { state, emit, ppm2, topMix } from "./state.js";
import { hexKey, hexPolygon } from "./hex.js";
import { HeatLayer } from "./heat.js";
import { setLoc, applyFilters } from "./filters.js";
import { initLayers, onThemeChange, lineTip } from "./poilayer.js";
import { segLevel, RISK, riskNames } from "./entorno.js";
import {
  stats, quantile, isNum, isDark, showTip, hideTip, tipRows, toast, esc,
  fmt0, fmt1, fmtUF, fmtCLP, fmtCLPc, fmtPct, fmtPctSigned, goodBad, goodBadCSS,
} from "./util.js";

let map, hexLayer, pointLayer, pinLayer, heat, highlight, renderer;
let openDetailFn = () => {};
let scale = null; // {t(v) -> 0 (bueno) .. 1 (malo), lo, hi}

// ===================================================================== lentes
// En todas las lentes: VERDE = conveniente para invertir, ROJO = poco conveniente.
export const LENSES = {
  yield: {
    name: "Rentabilidad",
    hint: "<b>Verde</b> = zonas donde el <b>arriendo es alto respecto del precio</b> (mejor para comprar y arrendar). <b>Rojo</b> = baja rentabilidad. Los <b>pines numerados</b> son las mejores oportunidades individuales.",
    get: (l) => (l.op === "venta" && isNum(l.gy) ? Math.min(0.12, l.gy) : null),
    domain: (vals) => [quantile(vals, 0.1) || 0.035, quantile(vals, 0.9) || 0.065], lowIsGood: false,
    ends: ["Alta", "Media", "Baja"],
    tick: (v) => fmtPct(v, 1),
    fmt: (v) => `${fmtPct(v, 1)} anual bruto`,
  },
  opp: {
    name: "Oportunidades",
    hint: "<b>Verde</b> = zonas donde se concentran avisos <b>bajo su valor de mercado</b> (posibles gangas). <b>Rojo</b> = zonas con avisos sobrevalorados. Mira los <b>pines</b> para los casos puntuales.",
    get: (l) => (isNum(l.disc) ? Math.max(-0.3, Math.min(0.3, l.disc)) : null),
    domain: () => [-0.1, 0.1], lowIsGood: true, sigmaMult: 1.5, shrink: 3, prior: 0,
    ends: ["Bajo mercado", "Precio justo", "Sobre mercado"],
    tick: (v) => fmtPctSigned(v, 0),
    fmt: (v) => (v < 0 ? `${fmtPct(-v, 0)} bajo mercado` : `${fmtPct(v, 0)} sobre mercado`),
  },
  price: {
    name: "Precio por m²",
    hint: "<b>Verde</b> = zonas <b>más baratas por m²</b>. <b>Rojo</b> = las más caras. (Barato no siempre es mejor: combínalo con Oportunidades.)",
    get: (l) => ppm2(l),
    domain: (vals) => [quantile(vals, 0.05), quantile(vals, 0.95)], lowIsGood: true,
    ends: ["Barato", "Medio", "Caro"],
    tick: (v) => (state.filters.op === "venta" ? `${fmt1(v)} UF` : fmtCLPc(v)),
    fmt: (v) => (state.filters.op === "venta" ? `${fmt1(v)} UF/m²` : `${fmtCLP(v)}/m² al mes`),
  },
  seg: {
    name: "Seguridad",
    hint: "<b>Verde</b> = zonas con <b>menos delitos registrados</b> (a pocas cuadras, por habitante y en la comuna). <b>Rojo</b> = más delitos. Son denuncias y detenciones, no todos los delitos.",
    get: (l) => (isNum(l.seg) ? l.seg : null),
    domain: () => [15, 75], lowIsGood: false,
    ends: ["Más segura", "Intermedia", "Menos segura"],
    tick: (v) => fmt0(v),
    fmt: (v) => `${fmt0(v)}/100 · ${segLevel(v)[1].toLowerCase()}`,
    verdicts: ["Zona más segura", "Seguridad intermedia", "Zona menos segura"],
  },
};
const SIGMA = { 350: 260, 600: 420, 1000: 750 };

export const currentLensKey = () => lens();

function lens() {
  let k = state.map.lens;
  if (k === "yield" && state.filters.op !== "venta") k = "opp";
  return LENSES[k] ? k : "yield";
}

// ===================================================================== init
export function initMap(openDetail) {
  openDetailFn = openDetail;
  if (!LENSES[state.map.lens]) state.map.lens = "yield";
  if (!["heat", "hex", "points"].includes(state.map.view)) state.map.view = "heat";
  if (!SIGMA[state.map.size]) state.map.size = 600;
  if (state.map.pins === undefined) state.map.pins = true;

  renderer = L.canvas({ padding: 0.4, tolerance: 4 });
  map = L.map("map", { zoomControl: false, preferCanvas: true, minZoom: 9, maxZoom: 18 })
    .setView([-33.45, -70.62], 12);
  L.control.zoom({ position: "bottomright" }).addTo(map);
  L.control.scale({ position: "bottomright", imperial: false }).addTo(map);
  initLayers(map);
  heat = new HeatLayer();
  hexLayer = L.layerGroup().addTo(map);
  pointLayer = L.layerGroup().addTo(map);
  pinLayer = L.layerGroup().addTo(map);

  map.on("zoomend", () => { if (state.map.view === "points") renderPoints(); });
  map.on("moveend", renderPins);
  // Los lienzos (puntos, celdas, metro, buses, riesgos) están uno sobre otro y solo el de arriba recibía el mouse:
  // ahora ninguno lo recibe (ver #map canvas en app.css) y aquí se busca qué hay bajo el cursor.
  const hover = throttle(onHover, 60);
  map.on("mousemove", hover);
  map.on("mouseout", () => { hover.cancel(); hideTip(); });
  map.on("movestart zoomstart", () => { hover.cancel(); hideTip(); });
  map.on("click", onClick);

  bindSeg("#m-lens", "lens");
  bindSeg("#m-view", "view");
  bindSeg("#m-size", "size", Number);
  const pinBtn = document.getElementById("m-pins");
  pinBtn.classList.toggle("on", state.map.pins);
  pinBtn.onclick = () => { state.map.pins = !state.map.pins; pinBtn.classList.toggle("on", state.map.pins); emit("map"); };
  document.getElementById("m-zone").onclick = () => {
    if (state.filters.zone) { state.filters.zone = null; emit("filters"); }
    else {
      if (state.map.view !== "hex") {
        state.map.view = "hex";
        document.querySelectorAll("#m-view button").forEach((b) => b.classList.toggle("on", b.dataset.v === "hex"));
        emit("map");
      }
      toast("Haz clic en una o más celdas para filtrar esa zona");
    }
  };
}

function throttle(fn, ms) {
  let last = 0, t;
  const out = (...a) => {
    const now = Date.now();
    clearTimeout(t);
    if (now - last >= ms) { last = now; fn(...a); } else t = setTimeout(() => { last = Date.now(); fn(...a); }, ms);
  };
  out.cancel = () => clearTimeout(t);
  return out;
}

function bindSeg(sel, key, parse = (v) => v) {
  const el = document.querySelector(sel);
  el.querySelectorAll("button").forEach((b) => {
    b.classList.toggle("on", String(state.map[key]) === b.dataset.v);
    b.onclick = () => {
      if (b.disabled) return;
      state.map[key] = parse(b.dataset.v);
      el.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      if (key === "size" && state.filters.zone) { state.filters.zone = null; emit("filters"); return; }
      emit("map");
    };
  });
}

export function setTiles() { onThemeChange(); }

// ===================================================================== render
function buildScale(L_, vals) {
  let [lo, hi] = L_.domain(vals);
  if (!isNum(lo) || !isNum(hi) || lo === hi) { lo = (lo || 0) * 0.9; hi = (hi || 1) * 1.1 || 1; }
  const t = (v) => {
    const x = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
    return L_.lowIsGood ? x : 1 - x;
  };
  return { lo, hi, t };
}

export function renderMap() {
  const key = lens();
  const L_ = LENSES[key];
  const venta = state.filters.op === "venta";
  document.querySelector('#m-lens button[data-v="yield"]').disabled = !venta;
  document.querySelectorAll("#m-lens button").forEach((b) => b.classList.toggle("on", b.dataset.v === key));
  document.getElementById("map-hint").innerHTML = L_.hint;

  // viendo solo los aproximados, el color de fondo sigue siendo el de los avisos con ubicación exacta
  const base = state.filters.loc === "aprox" ? applyFilters({ ...state.filters, loc: "exacta", zone: null }, false)
    : state.filteredNoZone || state.filtered;
  const geo = base.filter((l) => l.exact);      // las aproximadas no cuentan para el color de las zonas
  const vals = geo.map(L_.get).filter(isNum).sort((a, b) => a - b);
  scale = buildScale(L_, vals);
  const view = state.map.view;

  // ---------- calor continuo
  if (view === "heat") {
    if (!map.hasLayer(heat)) heat.addTo(map);
    const pts = [];
    for (const l of geo) { const v = L_.get(l); if (isNum(v)) pts.push({ lat: l.lat, lng: l.lng, v }); }
    heat.setData(pts, (v) => goodBad(scale.t(v)), {
      sigmaM: SIGMA[state.map.size] * (L_.sigmaMult || 1), maxAlpha: state.map.heatAlpha ?? 0.6,
      shrink: L_.shrink || 0, prior: L_.prior || 0,
    });
  } else if (map.hasLayer(heat)) {
    map.removeLayer(heat);
  }

  // ---------- celdas hexagonales
  hexLayer.clearLayers();
  cells = new Map();
  if (view === "hex") renderHex(L_, base);

  // ---------- puntos y pines
  renderPoints();
  renderPins();
  renderLegend(L_, vals.length);

  const nGeo = state.filtered.filter((l) => l.lat != null).length;
  const nLoose = state.filtered.length - state.filtered.filter((l) => l.exact).length;
  document.getElementById("map-count").innerHTML =
    `<b class="num">${fmt0(state.filtered.length)}</b> avisos · <span class="num">${fmt0(nGeo)}</span> en el mapa` +
    (nLoose ? ` · <button class="link" id="see-loose">${state.filters.loc === "aprox" ? "ver todos" : `${fmt0(nLoose)} sin ubicación exacta`}</button>` : "");
  const sl = document.getElementById("see-loose");
  if (sl) sl.onclick = () => setLoc(state.filters.loc === "aprox" ? "" : "aprox");
  const zb = document.getElementById("m-zone");
  zb.textContent = state.filters.zone ? `Quitar zona (${state.filters.zone.keys.length})` : "Filtrar por zona";
  zb.classList.toggle("on", !!state.filters.zone);
  document.getElementById("f-zone").hidden = !state.filters.zone;
}

let cells = new Map();      // celda -> {vals, items, med}
function renderHex(L_, base) {
  const size = state.map.size;
  for (const l of base) {
    if (!l.exact) continue;
    const v = L_.get(l);
    if (!isNum(v)) continue;
    const k = hexKey(l.lat, l.lng, size);
    let c = cells.get(k);
    if (!c) cells.set(k, (c = { vals: [], items: [] }));
    c.vals.push(v); c.items.push(l);
  }
  const zoneKeys = new Set(state.filters.zone?.keys || []);
  const stroke = isDark() ? "#1a1a19" : "#ffffff";
  for (const [k, c] of cells) {
    if (c.vals.length < 2) continue;
    const med = c.med = stats(c.vals).med;
    const sel = zoneKeys.has(k);
    const poly = L.polygon(hexPolygon(k, size), {
      renderer, interactive: false, color: sel ? "#1f6feb" : stroke, weight: sel ? 3 : 1,
      fillColor: goodBadCSS(scale.t(med)), fillOpacity: 0.75,
    });
    hexLayer.addLayer(poly);
  }
  for (const k of zoneKeys) {
    if (!cells.has(k)) hexLayer.addLayer(L.polygon(hexPolygon(k, size), { renderer, color: "#1f6feb", weight: 3, fill: false, interactive: false }));
  }
}

let dots = [];      // [{l, cm}] puntos dibujados
function renderPoints() {
  pointLayer.clearLayers();
  dots = [];
  if (state.map.view !== "points" || !scale) return;
  const L_ = LENSES[lens()];
  const z = map.getZoom();
  const r = z >= 15 ? 6 : z >= 13 ? 4.5 : 3.5;
  const ring = isDark() ? "#1a1a19" : "#ffffff";
  const neutral = isDark() ? "#6f6e68" : "#a8a69f";
  for (const l of state.filtered) {
    if (l.lat == null) continue;
    const v = L_.get(l);
    const cm = L.circleMarker([l.lat, l.lng], {
      renderer, interactive: false, radius: l.new ? r + 1.5 : r, weight: l.new ? 2.5 : 1, color: l.new ? "#f5b400" : ring,
      fillColor: isNum(v) ? goodBadCSS(scale.t(v)) : neutral, fillOpacity: 0.95,
    });
    pointLayer.addLayer(cm);
    dots.push({ l, cm });
  }
}

/** Avisos del punto más cercano al cursor (varios si comparten lugar, p. ej. un edificio), el mejor primero */
function dotsAt(oe) {
  const p = map.mouseEventToLayerPoint(oe);
  const reach = matchMedia("(pointer: coarse)").matches ? 14 : 5;
  let best = null, bd = Infinity;
  for (const d of dots) {
    const q = d.cm._point;
    if (!q) continue;
    const dist = Math.hypot(q.x - p.x, q.y - p.y);
    if (dist < bd && dist <= d.cm.options.radius + reach) { bd = dist; best = q; }
  }
  if (!best) return [];
  return dots.filter(({ cm: { _point: q } }) => q && Math.hypot(q.x - best.x, q.y - best.y) <= 1.5)
    .map((d) => d.l).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
}

function onClick(e) {
  const oe = e.originalEvent;
  if (!oe) return;
  if (state.map.view === "points") {
    const L_ = dotsAt(oe);
    if (L_.length === 1) openDetailFn(L_[0].id);
    else if (L_.length) choose(L_, map.mouseEventToLatLng(oe));
  } else if (state.map.view === "hex") {
    const ll = map.mouseEventToLatLng(oe);
    const k = hexKey(ll.lat, ll.lng, state.map.size);
    if (cells.get(k)?.med !== undefined || state.filters.zone?.keys.includes(k)) toggleZone(k, state.map.size);
  }
}

/** Varios avisos en el mismo lugar: se elige de una lista */
function choose(L_, at) {
  const el = document.createElement("div");
  el.className = "pick";
  el.innerHTML = `<b>${fmt0(L_.length)} avisos en este lugar</b><div class="pick-list">${L_.slice(0, 60).map((l) => `
    <button data-id="${esc(l.id)}"><span>${esc(l.title || l.addr || "Aviso")}</span>
      <small>${l.op === "venta" ? fmtUF(l.price_uf) : fmtCLP(l.price_clp)} · ${l.area ? `${fmt0(l.area)} m²` : "— m²"} · ${l.dorms ?? "?"}D/${l.baths ?? "?"}B${isNum(l.disc) ? ` · ${fmtPctSigned(l.disc, 0)} vs mercado` : ""}</small></button>`).join("")}</div>
    ${L_.length > 60 ? `<small>Se muestran los 60 mejores. Filtra para ver los demás.</small>` : ""}`;
  const pop = L.popup({ minWidth: 230, maxWidth: 290, className: "pick-pop",
    autoPanPaddingTopLeft: [16, (document.querySelector(".map-top")?.offsetHeight || 0) + 24], autoPanPaddingBottomRight: [16, 16] }).setLatLng(at).setContent(el).openOn(map);
  el.querySelectorAll("button").forEach((b) => (b.onclick = () => { map.closePopup(pop); openDetailFn(b.dataset.id); }));
}

// ---------- pines con las mejores oportunidades visibles en pantalla
function renderPins() {
  if (!pinLayer) return;
  pinLayer.clearLayers();
  const label = document.getElementById("m-pins-label");
  if (!state.map.pins) { label.textContent = "Top oportunidades"; return; }
  const b = map.getBounds().pad(-0.03);
  const where = (l) => (l.lat != null ? [l.lat, l.lng] : state.centers?.get(l.comuna));
  const cand = topMix(state.filtered.filter((l) => { const p = where(l); return p && b.contains(p); }));
  const stacked = {};      // pines de una misma comuna sin dirección: uno al lado del otro
  label.textContent = `Top ${cand.length} oportunidades`;
  cand.forEach((l, i) => {
    const dx = l.lat == null ? 32 * (stacked[l.comuna] = (stacked[l.comuna] ?? -1) + 1) : 0;
    const icon = L.divIcon({ className: "pin-wrap", html: `<div class="pin ${l.exact ? "" : "loose"}"><span>${i + 1}</span></div>`, iconSize: [28, 34], iconAnchor: [14 - dx, 32] });
    const m = L.marker(where(l), { icon, zIndexOffset: 1000 - i, riseOnHover: true });
    m.on("mouseover", (e) => showTip(pointTip(l, i + 1), e.originalEvent.clientX, e.originalEvent.clientY));
    m.on("mouseout", hideTip);
    m.on("click", () => openDetailFn(l.id));
    pinLayer.addLayer(m);
  });
}

// ===================================================================== tooltips
export const fmtDist = (m) => (!isNum(m) ? "—" : m < 1000 ? `${fmt0(Math.round(m / 10) * 10)} m` : `${(m / 1000).toLocaleString("es-CL", { maximumFractionDigits: 1 })} km`);

function verdict(t) {
  const [good, mid, bad] = LENSES[lens()].verdicts || ["Zona conveniente", "En línea con el mercado", "Poco conveniente"];
  if (t <= 0.3) return `<div class="vd good">● ${good}</div>`;
  if (t >= 0.7) return `<div class="vd bad">● ${bad}</div>`;
  return `<div class="vd mid">● ${mid}</div>`;
}

function areaTip(items, med) {
  const L_ = LENSES[lens()];
  const venta = state.filters.op === "venta";
  const p = stats(items.map(ppm2));
  const d = stats(items.map((l) => l.disc));
  const g = stats(items.map((l) => l.gy));
  const names = {};
  items.forEach((l) => { const n = l.barrio || l.comuna; if (n) names[n] = (names[n] || 0) + 1; });
  const title = Object.entries(names).sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0]).join(" / ") || "Zona";
  const rows = [
    [L_.name, L_.fmt(med)],
    ["Avisos en la zona", fmt0(items.length)],
    [venta ? "Precio típico" : "Arriendo típico", venta ? `${fmt1(p.med)} UF/m²` : `${fmtCLP(p.med)}/m²`],
    ["vs valor de mercado", isNum(d.med) ? fmtPctSigned(d.med, 0) : "—"],
  ];
  if (venta && g.n) rows.push(["Rentabilidad bruta", fmtPct(g.med, 1)]);
  const met = stats(items.map((l) => l.metro_m));
  if (met.n) rows.push(["Distancia típica al metro", fmtDist(met.med)]);
  const seg = stats(items.map((l) => l.seg));
  if (seg.n && lens() !== "seg") rows.push(["Seguridad", LENSES.seg.fmt(seg.med)]);
  const off = items.filter((l) => l.risk === 3).length, est = items.filter((l) => l.risk === 2).length;
  if (off || est) rows.push(["En zona de riesgo", `${off ? `${fmtPct(off / items.length, 0)} oficial` : ""}${off && est ? " · " : ""}${est ? `${fmtPct(est / items.length, 0)} según estudios` : ""}`]);
  const opp = items.filter((l) => l.label === "oportunidad").length;
  if (opp) rows.push(["Oportunidades", fmt0(opp)]);
  return verdict(scale.t(med)) + tipRows(title, rows);
}

function onHover(e) {
  const oe = e.originalEvent, box = map.getContainer();
  if (oe.target.closest?.(".leaflet-marker-icon, .leaflet-popup, .leaflet-control")) {
    if (!oe.target.closest(".pin-wrap, .poi-wrap")) hideTip();
    return;
  }
  let main = "";
  if (state.map.view === "points") {
    const L_ = dotsAt(oe);
    if (L_.length) main = pointTip(L_[0], 0, L_.length);
  } else if (state.map.view === "hex") {
    const c = cells.get(hexKey(e.latlng.lat, e.latlng.lng, state.map.size));
    if (c?.med !== undefined) main = areaTip(c.items, c.med);
  } else main = heatTip(e);
  box.classList.toggle("can-click", !!main && state.map.view !== "heat");
  const extra = lineTip(oe);
  if (!main && !extra) return hideTip();
  showTip(main + (extra ? `<div class="${main ? "tt-extra" : ""}">${extra}</div>` : ""), oe.clientX, oe.clientY);
}

function heatTip(e) {
  if (!heat.grid) return "";
  const s = heat.sample(e.containerPoint);
  if (!s || s.w < 0.5) return "";
  const r = SIGMA[state.map.size] * 1.1;
  const ll = e.latlng;
  const kx = Math.cos((ll.lat * Math.PI) / 180) * 111320, ky = 110540;
  const near = (state.filteredNoZone || state.filtered).filter((l) =>
    l.exact && Math.hypot((l.lng - ll.lng) * kx, (l.lat - ll.lat) * ky) <= r);
  return near.length < 2 ? "" : areaTip(near, s.v);
}

function pointTip(l, rank, n = 1) {
  const venta = l.op === "venta";
  const rows = [
    ["Precio", venta ? fmtUF(l.price_uf) : fmtCLP(l.price_clp)],
    ["Superficie", l.area ? `${fmt0(l.area)} m² · ${l.dorms ?? "?"}D/${l.baths ?? "?"}B` : "—"],
    [venta ? "UF/m²" : "$/m²", venta ? fmt1(l.uf_m2) : fmtCLP(ppm2(l))],
    ["vs mercado", isNum(l.disc) ? fmtPctSigned(l.disc, 0) : "—"],
  ];
  if (venta && l.gy) rows.push(["Rentabilidad", fmtPct(l.gy, 1)]);
  if (isNum(l.metro_m)) rows.push(["Metro", `${esc(l.metro_n || "")} · ${fmtDist(l.metro_m)}`]);
  if (isNum(l.seg)) rows.push(["Seguridad", LENSES.seg.fmt(l.seg)]);
  if (l.risk >= 2) rows.push([RISK[l.risk][0], esc(riskNames(l))]);
  if (l.score != null) rows.push(["Puntaje", `${fmt0(l.score)}/100`]);
  if (!l.exact) rows.push(["Ubicación", l.aprox ? `aproximada (solo ${l.ubic === "barrio" ? "el barrio" : "la calle"})` : `sin punto exacto, en ${esc(l.comuna || "—")}`]);
  const head = rank ? `<div class="vd good">★ Oportunidad #${rank} en esta vista</div>` : "";
  return head + tipRows(l.title || l.addr || "Aviso", rows) + `<div class="tt-foot">${n > 1 ? `Hay ${fmt0(n)} avisos en este lugar: clic para elegir` : "Clic para ver la ficha"}</div>`;
}

function toggleZone(key, size) {
  const f = state.filters;
  if (!f.zone || f.zone.size !== size) f.zone = { size, keys: [] };
  const i = f.zone.keys.indexOf(key);
  i >= 0 ? f.zone.keys.splice(i, 1) : f.zone.keys.push(key);
  if (!f.zone.keys.length) f.zone = null;
  emit("filters");
}

// ===================================================================== leyenda
function renderLegend(L_, n) {
  const el = document.getElementById("legend");
  if (!n) {
    el.innerHTML = `<div class="legend-title">${esc(L_.name)}</div><div class="legend-note">Sin datos para estos filtros.</div>`;
    return;
  }
  const good = L_.lowIsGood ? scale.lo : scale.hi;
  const bad = L_.lowIsGood ? scale.hi : scale.lo;
  const mid = (scale.lo + scale.hi) / 2;
  const stops = [0, 0.17, 0.33, 0.5, 0.67, 0.83, 1].map(goodBadCSS);
  const note = state.map.view === "heat" ? "Zonas sin color = pocos avisos."
    : state.map.view === "hex" ? "Mediana por celda (mín. 2 avisos). Clic en una celda para filtrarla."
    : "Un punto por aviso. Clic en cualquiera para ver su ficha.";
  el.innerHTML = `
    <div class="legend-title">${esc(L_.name)}</div>
    <div class="legend-bar" style="background:linear-gradient(90deg,${stops.join(",")})"></div>
    <div class="legend-words"><span class="good">${L_.ends[0]}</span><span>${L_.ends[1]}</span><span class="bad">${L_.ends[2]}</span></div>
    <div class="legend-ticks"><span>${L_.tick(good)}</span><span>${L_.tick(mid)}</span><span>${L_.tick(bad)}</span></div>
    <div class="legend-note">${note}${state.map.pins ? '<br><span class="pin-mini">1</span> mejores oportunidades en pantalla.<br><span class="pin-mini loose">1</span> sin ubicación exacta.' : ""}</div>`;
}

// ===================================================================== utilidades
export function flyTo(l) {
  if (l.lat == null) {
    clearHighlight();
    const c = state.centers?.get(l.comuna);
    if (c) map.flyTo(c, 13, { duration: 0.8 });
    return;
  }
  map.flyTo([l.lat, l.lng], Math.min(16, Math.max(map.getZoom(), 15)), { duration: 0.8 });
  if (highlight) map.removeLayer(highlight);
  highlight = L.circleMarker([l.lat, l.lng], { radius: 16, color: "#1f6feb", weight: 3, fill: false, interactive: false }).addTo(map);
}
export function clearHighlight() { if (highlight) { map.removeLayer(highlight); highlight = null; } }
export function fitTo(listings) {
  const pts = listings.filter((l) => l.lat != null).map((l) => [l.lat, l.lng]);
  if (pts.length) map.fitBounds(L.latLngBounds(pts).pad(0.08), { maxZoom: 15 });
}
export function flyToLatLng(lat, lng, z = 14) { map.flyTo([lat, lng], z, { duration: 0.8 }); }
export function invalidateSize() { map && map.invalidateSize(); }
