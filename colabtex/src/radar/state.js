import { store } from "./util.js";

export const DEFAULT_FILTERS = () => ({
  op: "venta",
  tipos: null,          // null = todos
  fuentes: null,        // null = todas
  estado: ["usado", "proyecto"],
  comunas: null,        // null = todas
  price: [null, null],
  ufm2: [null, null],
  area: [null, null],
  dorms: [],
  baths: [],
  parking: false,
  storage: false,
  ageMax: 60,
  loc: "",              // "" = todas | exacta | aprox (aproximada o solo se sabe la comuna)
  metroMax: 0,          // metros, 0 = cualquiera
  pub: 0,
  discMax: 0,           // en %, 0 = cualquiera
  yieldMin: 0,          // en %
  scoreMin: 0,
  onlyOpp: false,
  onlyDrop: false,
  hideOutliers: true,
  onlyFav: false,
  onlyNew: false,       // solo avisos aparecidos en el último scraping
  segMin: 0,            // seguridad mínima (0 = cualquiera); lo que no se puede evaluar no se oculta
  riskMax: 3,           // nivel de riesgo natural máximo: 3 todos | 2 sin áreas oficiales | 1 sin estudios
  onlyPaid: false,      // bajo lo pagado según el SII
  futMetro: false,      // a 800 m o menos de una estación futura
  gcMax: 0,             // gastos comunes máximos en CLP (0 = cualquiera); Paginita
  amob: false,          // solo amoblados; Paginita
  zone: null,           // {size, keys:[...]}
  q: "",
});

const listeners = new Set();

export const state = {
  data: null,           // payload /api/data
  all: [],              // listings
  byId: new Map(),
  filtered: [],
  filters: { ...DEFAULT_FILTERS(), ...(store("ri.filters") || {}), zone: null, q: "" },
  map: { lens: "yield", view: "heat", size: 600, pins: true, ...(store("ri.map2") || {}) },
  favs: new Set(store("ri.favs") || []),
  dataset: store("ri.dataset") || null,
  zoneMode: false,
};

export function onChange(fn) { listeners.add(fn); }
export function emit(reason) { listeners.forEach((fn) => fn(reason)); }

export function saveFilters() {
  const { zone, q, ...rest } = state.filters;
  store("ri.filters", rest);
  store("ri.map2", state.map);
  if (window.RADAR_FILTROS) window.RADAR_FILTROS(rest);      // Paginita: también en la cuenta (nube.js)
}
export function toggleFav(id) {
  state.favs.has(id) ? state.favs.delete(id) : state.favs.add(id);
  store("ri.favs", [...state.favs]);
  syncFavs(state.favs.has(id) ? { add: [id] } : { remove: [id] });
}

/** Los favoritos viven en el servidor (así se vigilan y son los mismos en todos los navegadores).
 *  La primera vez se suben los que este navegador ya tenía guardados. */
export async function syncFavs(change = null) {
  try {
    const add = change ? change.add : store("ri.favsSynced") ? [] : [...state.favs];
    const r = await fetch("/api/favs", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ add: add || [], remove: change?.remove || [] }) });
    if (!r.ok) return;
    const { favs } = await r.json();
    if (!change) {
      state.favs = new Set(favs);
      store("ri.favs", favs);
      store("ri.favsSynced", true);
    }
  } catch { /* sin conexión: queda la copia local */ }
}

/** Avisos con ubicación exacta: los únicos que se usan para precios por sector */
export const exactOnly = (L) => { const e = L.filter((l) => l.exact); return e.length ? e : L; };

/** Los mejores `n` por puntaje, dejando hasta `k` cupos para oportunidades sin ubicación exacta:
 *  su puntaje es menor (hay menos certeza) y de otro modo nunca se verían. */
export function topMix(L, n = 15, k = 3) {
  const ok = L.filter((l) => l.score != null && l.label !== "revisar" && !l.suspect).sort((a, b) => b.score - a.score);
  const loose = ok.filter((l) => !l.exact && l.label === "oportunidad").slice(0, k);
  const best = ok.slice(0, n);
  const missing = loose.filter((l) => !best.includes(l));
  const inBest = best.filter((l) => !l.exact).length;
  const extra = missing.slice(0, Math.max(0, k - inBest));
  return [...best.slice(0, Math.max(0, n - extra.length)), ...extra].sort((a, b) => b.score - a.score);
}

/** Precio por m² en la unidad natural: venta UF/m², arriendo CLP/m² mensual */
export function ppm2(l) {
  if (l.uf_m2 == null) return null;
  return l.op === "venta" ? l.uf_m2 : l.uf_m2 * state.data.uf.valor;
}
export function fairPpm2(l) {
  if (l.fair_uf_m2 == null) return null;
  return l.op === "venta" ? l.fair_uf_m2 : l.fair_uf_m2 * state.data.uf.valor;
}
/** Precio en la unidad natural: venta UF, arriendo CLP */
export function priceNat(l) { return l.op === "venta" ? l.price_uf : l.price_clp; }
