import { state, emit, saveFilters, DEFAULT_FILTERS, ppm2, priceNat } from "./state.js";
import { hexKey } from "./hex.js";
import { debounce, esc, norm, fmt0, srcLabel } from "./util.js";

const $ = (s) => document.querySelector(s);
const TIPO_LABEL = { departamento: "Departamento", casa: "Casa", oficina: "Oficina", otro: "Otro" };

const changed = debounce(() => { saveFilters(); updateBadges(); emit("filters"); }, 90);

/** Muestra cuántos filtros hay activos en cada grupo colapsable */
export function updateBadges() {
  const f = state.filters;
  const set = (r) => r && (r[0] != null || r[1] != null);
  const groups = {
    basic: [!!f.comunas, set(f.price), f.dorms.length > 0, f.baths.length > 0, !!f.loc],
    props: [set(f.area), set(f.ufm2), f.ageMax < 60, f.metroMax > 0, f.parking, f.storage, !!f.tipos, f.gcMax > 0, !!f.amob,
      f.estado.length < 2, f.pub !== 0, !!f.fuentes],
    ent: [f.segMin > 0, f.riskMax < 3, f.futMetro],
    inv: [f.discMax < 0, f.yieldMin > 0, f.scoreMin > 0, f.onlyDrop, f.onlyFav, f.onlyPaid && f.op === "venta"],
  };
  for (const [g, arr] of Object.entries(groups)) {
    const n = arr.filter(Boolean).length;
    const el = document.querySelector(`.f-badge[data-g="${g}"]`);
    if (el) el.textContent = n ? String(n) : "";
  }
}

/** Aplica filtros sobre todos los avisos. Si cambia, cambiar también `matcher` en app/alerts.py */
export function applyFilters(f = state.filters, commit = true) {
  const q = norm(f.q.trim());
  const comunas = f.comunas ? new Set(f.comunas) : null;
  const tipos = f.tipos ? new Set(f.tipos) : null;
  const fuentes = f.fuentes ? new Set(f.fuentes) : null;
  const zone = f.zone ? new Set(f.zone.keys) : null;
  const now = Date.now();
  const inRange = (v, [lo, hi]) =>
    (lo == null || lo === "" || (v != null && v >= +lo)) && (hi == null || hi === "" || (v != null && v <= +hi));

  const noZone = [];
  const out = state.all.filter((l) => {
    if (l.op !== f.op) return false;
    if (tipos && !tipos.has(l.pt)) return false;
    if (fuentes && !fuentes.has(l.src) && !(l.also || []).some((a) => fuentes.has(a.src))) return false;
    if (!f.estado.includes(l.proj ? "proyecto" : "usado")) return false;
    if (comunas && !comunas.has(l.comuna)) return false;
    if (!inRange(priceNat(l), f.price)) return false;
    if (!inRange(ppm2(l), f.ufm2)) return false;
    if (!inRange(l.area, f.area)) return false;
    if (f.dorms.length) {
      const d = l.dorms;
      if (d == null || !f.dorms.some((v) => (v === 4 ? d >= 4 : d === v))) return false;
    }
    if (f.baths.length) {
      const b = l.baths;
      if (b == null || !f.baths.some((v) => (v === 3 ? b >= 3 : b === v))) return false;
    }
    if (f.parking && !(l.parking >= 1)) return false;
    if (f.storage && !(l.storage >= 1)) return false;
    if (f.ageMax < 60 && !(l.age != null && l.age <= f.ageMax)) return false;
    if (f.loc && (f.loc === "exacta") !== !!l.exact) return false;
    if (f.metroMax > 0 && !(l.metro_m != null && l.metro_m <= f.metroMax)) return false;
    if (f.segMin > 0 && l.seg != null && l.seg < f.segMin) return false;
    if (f.riskMax < 3 && l.risk != null && l.risk > f.riskMax) return false;
    if (f.onlyPaid && f.op === "venta" && !(l.paid != null && l.paid <= 0)) return false;
    if (f.futMetro && !(l.fmetro_m != null && l.fmetro_m <= 800)) return false;
    if (f.gcMax > 0 && l.gc != null && l.gc > f.gcMax) return false;      // sin el dato no se oculta
    if (f.amob && !l.amob) return false;
    if (f.pub > 0 && !(l.dom != null && l.dom <= f.pub)) return false;
    if (f.pub < 0 && !(l.dom != null && l.dom >= -f.pub)) return false;
    if (f.discMax < 0 && !(l.disc != null && l.disc * 100 <= f.discMax)) return false;
    if (f.yieldMin > 0 && f.op === "venta" && !(l.gy != null && l.gy * 100 >= f.yieldMin)) return false;
    if (f.scoreMin > 0 && !(l.score != null && l.score >= f.scoreMin)) return false;
    if (f.onlyOpp && l.label !== "oportunidad") return false;
    if (f.onlyDrop && !(l.drop != null && l.drop < -0.005)) return false;
    if (f.hideOutliers && (!l.valid || l.outlier || l.label === "revisar")) return false;
    if (f.onlyFav && !state.favs.has(l.id)) return false;
    if (f.onlyNew && !l.new) return false;
    if (q) {
      const hay = l._q || (l._q = norm(`${l.title} ${l.addr} ${l.barrio} ${l.comuna} ${l.seller}`));
      if (!q.split(/\s+/).every((t) => hay.includes(t))) return false;
    }
    noZone.push(l);
    if (zone && (l.lat == null || !zone.has(hexKey(l.lat, l.lng, f.zone.size)))) return false;
    return true;
  });
  if (!commit) return out;
  state.filtered = out;
  state.filteredNoZone = noZone;
  return out;
}

// ===================================================================== UI
function bindSeg(el, get, set) {
  el.querySelectorAll("button").forEach((b) => {
    b.classList.toggle("on", b.dataset.v === String(get()));
    b.onclick = () => {
      set(b.dataset.v);
      el.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    };
  });
}

function bindChipsMulti(el, getArr, setArr, parse = (v) => v) {
  el.querySelectorAll(".chip").forEach((b) => {
    const v = parse(b.dataset.v);
    b.classList.toggle("on", getArr().includes(v));
    b.onclick = () => {
      const arr = getArr();
      const next = arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
      setArr(next);
      b.classList.toggle("on", next.includes(v));
      changed();
    };
  });
}

function renderTipos() {
  const f = state.filters;
  const present = [...new Set(state.all.map((l) => l.pt))].sort();
  const el = $("#f-tipo");
  el.innerHTML = present.map((t) => `<button class="chip" data-v="${t}">${TIPO_LABEL[t] || t}</button>`).join("");
  const get = () => f.tipos || present;
  bindChipsMulti(el, get, (arr) => { f.tipos = arr.length === present.length ? null : arr; });
}

function renderFuentes() {
  const f = state.filters;
  const present = [...new Set(state.all.flatMap((l) => [l.src, ...(l.also || []).map((a) => a.src)]))].sort();
  document.getElementById("f-fuente-block").hidden = present.length < 2;
  const el = $("#f-fuente");
  el.innerHTML = present.map((s) => `<button class="chip" data-v="${s}">${srcLabel(s)}</button>`).join("");
  if (f.fuentes) f.fuentes = f.fuentes.filter((s) => present.includes(s));
  const get = () => (f.fuentes && f.fuentes.length ? f.fuentes : present);
  bindChipsMulti(el, get, (arr) => { f.fuentes = arr.length === present.length || !arr.length ? null : arr; });
}

function renderComunas() {
  const f = state.filters;
  const root = $("#f-comunas");
  const list = root.querySelector(".combo-list");
  const search = root.querySelector(".combo-search");
  const counts = {};
  state.all.forEach((l) => { if (l.op === f.op) counts[l.comuna] = (counts[l.comuna] || 0) + 1; });
  const all = state.data.comunas;
  const sel = () => new Set(f.comunas || all);
  const draw = () => {
    const s = sel();
    const q = norm(search.value);
    list.innerHTML = all
      .filter((c) => !q || norm(c).includes(q))
      .sort((a, b) => (counts[b] || 0) - (counts[a] || 0))
      .map((c) => `<label class="combo-item"><input type="checkbox" data-c="${esc(c)}" ${s.has(c) ? "checked" : ""}/>
        ${esc(c)}<span class="cnt">${fmt0(counts[c] || 0)}</span></label>`).join("");
    $("#f-comunas-count").textContent = f.comunas ? `${f.comunas.length} de ${all.length}` : "todas";
  };
  list.onchange = (e) => {
    const c = e.target.dataset.c;
    if (!c) return;
    const s = sel();
    e.target.checked ? s.add(c) : s.delete(c);
    f.comunas = s.size === all.length ? null : [...s];
    draw();
    changed();
  };
  search.oninput = draw;
  root.querySelector("[data-all]").onclick = () => { f.comunas = null; draw(); changed(); };
  root.querySelector("[data-none]").onclick = () => { f.comunas = []; draw(); changed(); };
  draw();
  renderComunas.draw = draw;
}

function bindRange2(key) {
  const el = document.querySelector(`.range2[data-key="${key}"]`);
  const [a, b] = el.querySelectorAll("input");
  a.value = state.filters[key][0] ?? "";
  b.value = state.filters[key][1] ?? "";
  const upd = () => { state.filters[key] = [a.value === "" ? null : +a.value, b.value === "" ? null : +b.value]; if (key === "price") renderPresu(); changed(); };
  a.oninput = upd; b.oninput = upd;
}

function bindSlider(id, key, labelId, fmt) {
  const el = $(id), lab = $(labelId);
  el.value = state.filters[key];
  const show = () => (lab.textContent = fmt(+el.value));
  show();
  el.oninput = () => { state.filters[key] = +el.value; show(); changed(); };
}

function bindCheck(id, key) {
  const el = $(id);
  el.checked = !!state.filters[key];
  el.onchange = () => { state.filters[key] = el.checked; changed(); };
}

/* Presupuesto en un toque (Paginita): tramos típicos de compra en UF y de arriendo en pesos */
const PRESU = {
  venta: [["Hasta 2.500 UF", null, 2500], ["2.500–4.000", 2500, 4000], ["4.000–6.000", 4000, 6000], ["6.000–9.000", 6000, 9000], ["Más de 9.000", 9000, null]],
  arriendo: [["Hasta $450 mil", null, 450000], ["$450–650 mil", 450000, 650000], ["$650–900 mil", 650000, 900000], ["$900 mil–1,3 MM", 900000, 1300000], ["Más de $1,3 MM", 1300000, null]],
};
function renderPresu() {
  const el = $("#f-presu");
  if (!el) return;
  const f = state.filters;
  el.innerHTML = PRESU[f.op].map(([t, a, b], i) =>
    `<button class="chip ${f.price[0] == a && f.price[1] == b ? "on" : ""}" data-i="${i}">${t}</button>`).join("");
  el.querySelectorAll("button").forEach((x) => (x.onclick = () => {
    const [, a, b] = PRESU[f.op][+x.dataset.i];
    f.price = x.classList.contains("on") ? [null, null] : [a, b];
    bindRange2("price");
    renderPresu();
    changed();
  }));
}

function updateUnits() {
  const venta = state.filters.op === "venta";
  renderPresu();
  $("#f-price-unit").textContent = venta ? "(UF)" : "(CLP mensual)";
  $("#f-ufm2-unit").textContent = venta ? "(UF/m²)" : "(CLP/m² mensual)";
  $("#f-yield-block").style.display = venta ? "" : "none";
  $("#f-paid-block").style.display = venta ? "" : "none";
}

export function initFilters() {
  const f = state.filters;
  bindSeg($("#f-op"), () => f.op, (v) => {
    f.op = v;
    f.price = [null, null]; f.ufm2 = [null, null];
    bindRange2("price"); bindRange2("ufm2");
    updateUnits();
    renderComunas.draw && renderComunas();
    updateNewCount();
    changed();
  });
  renderTipos();
  renderFuentes();
  bindChipsMulti($("#f-estado"), () => f.estado, (a) => (f.estado = a));
  renderComunas();
  ["price", "ufm2", "area"].forEach(bindRange2);
  bindChipsMulti($("#f-dorms"), () => f.dorms, (a) => (f.dorms = a), Number);
  bindChipsMulti($("#f-baths"), () => f.baths, (a) => (f.baths = a), Number);
  bindCheck("#f-parking", "parking");
  bindCheck("#f-storage", "storage");
  bindSlider("#f-age", "ageMax", "#f-age-val", (v) => (v >= 60 ? "cualquiera" : `${v} años`));
  bindSlider("#f-disc", "discMax", "#f-disc-val", (v) => (v >= 0 ? "cualquiera" : `≥ ${-v}% bajo mercado`));
  bindSlider("#f-yield", "yieldMin", "#f-yield-val", (v) => (v <= 0 ? "cualquiera" : `≥ ${v.toLocaleString("es-CL")}%`));
  bindSlider("#f-score", "scoreMin", "#f-score-val", (v) => String(v));
  bindCheck("#f-opp", "onlyOpp");
  bindCheck("#f-drop", "onlyDrop");
  bindCheck("#f-outliers", "hideOutliers");
  bindCheck("#f-fav", "onlyFav");
  bindCheck("#f-new", "onlyNew");
  bindCheck("#f-paid", "onlyPaid");
  bindCheck("#f-futmetro", "futMetro");
  bindCheck("#f-amob", "amob");
  const gc = $("#f-gc");
  gc.value = String(f.gcMax || 0);
  gc.onchange = () => { f.gcMax = +gc.value; changed(); };
  for (const [id, key] of [["#f-seg", "segMin"], ["#f-risk", "riskMax"]]) {
    const sel = $(id);
    sel.value = String(f[key]);
    sel.onchange = () => { f[key] = +sel.value; changed(); };
  }
  updateNewCount();
  const met = $("#f-metro");
  met.value = String(f.metroMax || 0);
  met.onchange = () => { f.metroMax = +met.value; changed(); };
  const loc = $("#f-loc");
  loc.value = f.loc || "";
  loc.onchange = () => { f.loc = loc.value; changed(); };
  const pub = $("#f-pub");
  pub.value = String(f.pub);
  pub.onchange = () => { f.pub = +pub.value; changed(); };
  const search = $("#search");
  search.value = f.q;
  search.oninput = () => { f.q = search.value; changed(); };
  $("#btn-reset").onclick = () => {
    state.filters = { ...DEFAULT_FILTERS(), op: f.op };
    initFilters();
    emit("filters");
    saveFilters();
  };
  $("#f-zone-clear").onclick = () => { state.filters.zone = null; emit("filters"); };
  updateUnits();
  updateBadges();
}

/** Cantidad de avisos nuevos (último scraping) en la operación activa */
export function updateNewCount() {
  const n = state.all.filter((l) => l.new && l.op === state.filters.op).length;
  const el = document.getElementById("f-new-count");
  if (el) el.textContent = n ? `${fmt0(n)} nuevos` : "sin nuevos";
  const box = document.getElementById("f-new-box");
  if (box) box.classList.toggle("has-new", n > 0);
}

/** Activa o desactiva el filtro "solo nuevos" desde fuera (p. ej. al terminar un scraping) */
export function setOnlyNew(on) {
  state.filters.onlyNew = on;
  const el = document.getElementById("f-new");
  if (el) el.checked = on;
  updateBadges();
  saveFilters();
  emit("filters");
}

/** Muestra solo los avisos sin ubicación exacta (o todos) */
export function setLoc(v) {
  state.filters.loc = v;
  document.getElementById("f-loc").value = v;
  updateBadges();
  saveFilters();
  emit("filters");
}

/** Filtra a una sola comuna (desde la tabla de comunas) */
export function setComunas(list) {
  state.filters.comunas = list;
  renderComunas();
  updateBadges();
  saveFilters();
  emit("filters");
}

export function refreshFavFilter() {
  if (state.filters.onlyFav) emit("filters");
}
