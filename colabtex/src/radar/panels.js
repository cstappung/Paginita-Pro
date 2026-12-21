import { state, ppm2, priceNat, exactOnly, topMix } from "./state.js";
import { histogram, hbars } from "./charts.js";
import { setComunas, setLoc, applyFilters } from "./filters.js";
import { fitTo, flyToLatLng, LENSES, currentLensKey } from "./map.js";
import { hexKey } from "./hex.js";
import { renderMio, initMio } from "./mio.js";
import { initComparar } from "./comparar.js";
import { chips, evolutionCard } from "./entorno.js";
import {
  stats, median, isNum, esc, fmt0, fmt1, fmt2, fmtUF, fmtCLP, fmtCLPc, fmtPct, fmtPctSigned,
  makeScale, isDark, srcLabel,
} from "./util.js";

const $ = (s) => document.querySelector(s);
let openDetailFn = () => {};
let oppSort = "score";
let comunaSort = { key: "med", dir: -1 };

export function initPanels(openDetail) {
  openDetailFn = openDetail;
  initMio(openDetail);
  initComparar(openDetail);
  document.querySelectorAll("#tabs button").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("#tabs button").forEach((x) => x.classList.toggle("on", x === b));
      document.querySelectorAll(".pane").forEach((p) => p.classList.toggle("on", p.dataset.pane === b.dataset.tab));
      state.tab = b.dataset.tab;
      renderPanels();
    };
  });
}

export function renderPanels() {
  const tab = state.tab || "mio";
  if (tab === "mio") renderMio();
  if (tab === "resumen") renderResumen();
  if (tab === "opps") renderOpps();
  if (tab === "comunas") renderComunas();
  if (tab === "modelo") renderModelo();
}

const venta = () => state.filters.op === "venta";
const ppmFmt = (v) => (venta() ? fmt1(v) : fmtCLP(v));
const ppmUnit = () => (venta() ? "UF/m²" : "$/m² mes");

// ===================================================================== resumen
function renderResumen() {
  const L = state.filtered;
  const el = $("#pane-resumen");
  if (!L.length) { el.innerHTML = `<div class="empty">No hay avisos con estos filtros.</div>`; return; }
  const v = venta();
  const E = exactOnly(L);       // los precios se calculan solo con ubicación exacta
  const p = stats(E.map(ppm2));
  const price = stats(E.map(priceNat));
  const area = stats(E.map((l) => l.area));
  const gy = stats(E.map((l) => l.gy));
  const withDisc = E.filter((l) => isNum(l.disc));
  const below = withDisc.filter((l) => l.disc <= -0.06).length;
  const opp = L.filter((l) => l.label === "oportunidad").length;
  const dom = stats(L.map((l) => l.dom));
  const drops = L.filter((l) => l.drop != null && l.drop < -0.005).length;
  const geo = L.filter((l) => l.lat != null).length;

  el.innerHTML = `
    ${zonesCard(L)}
    <div class="kpis">
      <div class="kpi"><div class="kpi-label">Avisos filtrados</div><div class="kpi-value">${fmt0(L.length)}</div>
        <div class="kpi-sub">${fmt0(L.filter((l) => l.exact).length)} con ubicación exacta</div></div>
      <div class="kpi"><div class="kpi-label">Mediana ${ppmUnit()}</div><div class="kpi-value">${ppmFmt(p.med)}</div>
        <div class="kpi-sub">P25–P75: ${ppmFmt(p.p25)} – ${ppmFmt(p.p75)}</div></div>
      <div class="kpi"><div class="kpi-label">Precio mediano</div><div class="kpi-value">${v ? fmtUF(price.med) : fmtCLPc(price.med)}</div>
        <div class="kpi-sub">${v ? fmtCLPc(price.med * state.data.uf.valor) : fmtUF(price.med / state.data.uf.valor) + " / mes"}</div></div>
      <div class="kpi"><div class="kpi-label">Superficie mediana</div><div class="kpi-value">${fmt0(area.med)} m²</div>
        <div class="kpi-sub">P25–P75: ${fmt0(area.p25)} – ${fmt0(area.p75)} m²</div></div>
      ${v ? `<div class="kpi"><div class="kpi-label">Rentabilidad bruta mediana</div><div class="kpi-value">${fmtPct(gy.med, 2)}</div>
        <div class="kpi-sub">P75: ${fmtPct(gy.p75, 2)} · ${fmt0(gy.n)} con estimación</div></div>` :
        `<div class="kpi"><div class="kpi-label">Días publicados (mediana)</div><div class="kpi-value">${fmt0(dom.med)}</div>
        <div class="kpi-sub">P75: ${fmt0(dom.p75)} días</div></div>`}
      <div class="kpi"><div class="kpi-label">Bajo valor de mercado</div><div class="kpi-value">${withDisc.length ? fmtPct(below / withDisc.length, 0) : "—"}</div>
        <div class="kpi-sub">${fmt0(opp)} oportunidades · ${fmt0(drops)} con rebaja</div></div>
    </div>

    <div class="card"><div class="card-head"><h3>Distribución de ${ppmUnit()}</h3><span class="muted">línea = mediana</span></div>
      <div class="chart" id="ch-ppm"></div></div>

    <div class="card"><div class="card-head"><h3>Precio vs valor de mercado estimado</h3><span class="muted">← más barato · más caro →</span></div>
      <div class="chart" id="ch-disc"></div>
      <div class="note">Diferencia entre el precio publicado y el valor estimado por el modelo para una propiedad comparable (misma zona, m², dormitorios, antigüedad, etc.).</div></div>

    <div class="card"><div class="card-head"><h3>${ppmUnit()} según antigüedad</h3><span class="muted">mediana por tramo</span></div>
      <div class="chart" id="ch-age"></div></div>

    ${v ? `<div class="card"><div class="card-head"><h3>Rentabilidad bruta por dormitorios</h3><span class="muted">mediana</span></div>
      <div class="chart" id="ch-dorm"></div></div>` : ""}

    ${L.length > L.filter((l) => l.exact).length ? `<div class="note">${fmt0(L.length - L.filter((l) => l.exact).length)} avisos no tienen ubicación exacta (de ${fmt0(L.length - geo)} solo se sabe la comuna). No se usan para calcular precios ni zonas, pero sí pueden ser oportunidades. <button class="link" id="res-loose">Verlos</button></div>` : ""}
  `;

  el.querySelectorAll(".zone-row").forEach((r) => (r.onclick = () => flyToLatLng(+r.dataset.lat, +r.dataset.lng, 15)));
  const rl = $("#res-loose");
  if (rl) rl.onclick = () => { setLoc("aprox"); document.querySelector('#tabs [data-tab="opps"]').click(); };
  histogram($("#ch-ppm"), E.map(ppm2), {
    fmt: ppmFmt, unit: ppmUnit(), markers: [{ v: p.med, label: `Mediana ${ppmFmt(p.med)}` }],
  });
  const dscale = makeScale("div", [-0.3, 0.3]);
  histogram($("#ch-disc"), withDisc.map((l) => l.disc), {
    domain: [-0.4, 0.4], bins: 32, fmt: (x) => fmtPctSigned(x, 0), color: dscale.color, unit: "vs mercado",
  });

  const buckets = [[0, 2, "A estrenar / <2"], [2, 10, "2–10 años"], [10, 20, "10–20 años"], [20, 35, "20–35 años"], [35, 55, "35–55 años"], [55, 999, "55+ años"]];
  const ageRows = buckets.map(([a, b, lab]) => {
    const g = E.filter((l) => l.age != null && l.age >= a && l.age < b);
    const m = median(g.map(ppm2));
    return { label: lab, value: m, text: g.length >= 3 ? ppmFmt(m) : "—", tip: [["Mediana", ppmFmt(m)], ["Avisos", fmt0(g.length)]] };
  }).filter((r) => isNum(r.value));
  hbars($("#ch-age"), ageRows, { labelWidth: 110 });

  if (v) {
    const dr = [1, 2, 3, 4].map((d) => {
      const g = E.filter((l) => l.gy != null && (d === 4 ? l.dorms >= 4 : l.dorms === d));
      const m = median(g.map((l) => l.gy));
      return { label: d === 4 ? "4+ dormitorios" : `${d} dormitorio${d > 1 ? "s" : ""}`, value: m, text: fmtPct(m, 2),
        color: isDark() ? "#d95926" : "#eb6834", tip: [["Rentab. bruta mediana", fmtPct(m, 2)], ["Avisos", fmt0(g.length)]] };
    }).filter((r) => isNum(r.value));
    hbars($("#ch-dorm"), dr, { labelWidth: 110 });
  }
}

// ---------- ranking de zonas (celdas de ~1 km) según la lente activa del mapa
const ZONE_TITLE = { seg: "Zonas más seguras", opp: "Zonas con precios más bajo mercado", yield: "Zonas más rentables para arrendar", price: "Zonas más baratas por m²" };
function zonesCard(L) {
  const key = currentLensKey();
  const lensDef = LENSES[key];
  const cells = new Map();
  for (const l of L) {
    if (!l.exact) continue;
    const v = lensDef.get(l);
    if (!isNum(v)) continue;
    const k = hexKey(l.lat, l.lng, 1000);
    if (!cells.has(k)) cells.set(k, []);
    cells.get(k).push(l);
  }
  const zones = [];
  for (const items of cells.values()) {
    if (items.length < 10) continue;
    const s = stats(items.map(lensDef.get));
    if (key === "opp") s.med = s.med * items.length / (items.length + 8); // atenuar zonas con pocos avisos
    const names = {};
    items.forEach((l) => { const n = l.barrio || l.comuna; if (n) names[n] = (names[n] || 0) + 1; });
    const top = Object.entries(names).sort((a, b) => b[1] - a[1]);
    const comuna = items[0].comuna;
    zones.push({
      med: s.med, n: items.length, items,
      name: top.length ? top[0][0] : comuna, comuna,
      lat: median(items.map((l) => l.lat)), lng: median(items.map((l) => l.lng)),
      ppm: median(items.map(ppm2)), gy: median(items.map((l) => l.gy)),
    });
  }
  if (!zones.length) return "";
  zones.sort((a, b) => (lensDef.lowIsGood ? a.med - b.med : b.med - a.med));
  const best = zones.slice(0, 6);
  const v = venta();
  const valTxt = (z) => key === "opp" ? `${fmtPctSigned(z.med, 0)}<small>vs mercado</small>`
    : key === "seg" ? `${fmt0(z.med)}<small>seguridad</small>`
    : key === "yield" ? `${fmtPct(z.med, 1)}<small>rent. bruta</small>`
    : `${ppmFmt(z.med)}<small>${ppmUnit()}</small>`;
  return `<div class="card">
    <div class="card-head"><h3>${ZONE_TITLE[key]}</h3><span class="muted">zonas de ~1 km</span></div>
    <div class="zones">${best.map((z, i) => `
      <div class="zone-row" data-lat="${z.lat}" data-lng="${z.lng}" title="Clic para ir a la zona">
        <span class="zone-rank">${i + 1}</span>
        <div><div class="zone-name">${esc(z.name)}${z.name !== z.comuna ? `<span class="muted"> · ${esc(z.comuna)}</span>` : ""}</div>
          <div class="zone-sub">${fmt0(z.n)} avisos · ${ppmFmt(z.ppm)} ${ppmUnit()}${v && isNum(z.gy) ? ` · rent. ${fmtPct(z.gy, 1)}` : ""}</div></div>
        <div class="zone-val">${valTxt(z)}</div>
      </div>`).join("")}</div>
    <div class="note" style="margin-top:6px">Según la vista elegida en el mapa (${esc(lensDef.name)}) y tus filtros. Clic para ir a la zona.</div>
  </div>`;
}

// ===================================================================== oportunidades
function oppCard(l) {
  const v = l.op === "venta";
  const sc = l.score ?? 0;
  const scls = sc >= 65 ? "s-hi" : sc >= 45 ? "s-mid" : "";
  const discCls = (l.disc ?? 0) < 0 ? "disc-neg" : "disc-pos";
  const fav = state.favs.has(l.id) ? "★ " : "";
  return `<div class="opp" data-id="${esc(l.id)}">
    <div class="opp-img" style="${l.img ? `background-image:url('${esc(l.img)}'),var(--rd-sin-foto)` : ""}"></div>
    <div style="min-width:0">
      <div class="opp-title" translate="no">${fav}${esc(l.title || "Aviso")}</div>
      <div class="opp-sub">${esc([l.barrio, l.comuna].filter(Boolean).join(" · "))}${l.proj ? " · Proyecto" : ""} · <span class="src-tag">${esc(srcLabel(l.src))}${l.also ? " +" + l.also.length : ""}</span></div>
      <div class="opp-meta">
        <span>${fmt0(l.area)} m²</span><span>${l.dorms ?? "?"}D/${l.baths ?? "?"}B</span>
        <span>${v ? fmt1(l.uf_m2) + " UF/m²" : fmtCLP(ppm2(l)) + "/m²"}</span>
        ${l.age != null ? `<span>${fmt0(l.age)} años</span>` : ""}
        ${isNum(l.metro_m) ? `<span title="Metro ${esc(l.metro_n || "")}">🚇 ${l.metro_m < 1000 ? fmt0(Math.round(l.metro_m / 10) * 10) + " m" : (l.metro_m / 1000).toFixed(1).replace(".", ",") + " km"}</span>` : ""}
      </div>
      <div class="opp-meta">
        <span class="${discCls}">${fmtPctSigned(l.disc)} vs mercado</span>
        ${v && l.gy ? `<span>Rent. ${fmtPct(l.gy, 1)}</span>` : ""}
        ${chips(l)}
        ${l.exact ? "" : `<span class="pill loose" title="${l.ubic === "barrio" ? "Solo se sabe el barrio" : l.aprox ? "Solo se ubicó la calle" : "Solo se sabe la comuna"}: la comparación con el mercado es menos precisa">📍 ${l.aprox ? "Ubicación aproximada" : "Sin ubicación exacta"}</span>`}
        ${l.stale ? `<span class="pill warn" title="No se ha vuelto a ver en el portal desde ${esc(l.confirmed)}">Sin confirmar</span>` : ""}
        ${l.drop != null && l.drop < -0.005 ? `<span class="pill good">↓ ${fmtPct(-l.drop, 0)}</span>` : ""}
      </div>
    </div>
    <div class="opp-right">
      <span class="score ${scls}" title="Puntaje de oportunidad">${fmt0(sc)}</span>
      <span class="opp-price">${v ? fmtUF(l.price_uf) : fmtCLPc(l.price_clp)}</span>
      ${l.label === "oportunidad" ? `<span class="pill below">Oportunidad</span>` : l.label === "revisar" ? `<span class="pill warn">Revisar</span>` : ""}
    </div>
  </div>`;
}

const SORTS = {
  score: { label: "Puntaje de oportunidad", fn: (a, b) => (b.score ?? -1) - (a.score ?? -1) },
  disc: { label: "Mayor descuento", fn: (a, b) => (a.disc ?? 9) - (b.disc ?? 9) },
  gy: { label: "Mayor rentabilidad", fn: (a, b) => (b.gy ?? -1) - (a.gy ?? -1) },
  ppm: { label: "Menor precio/m²", fn: (a, b) => (a.uf_m2 ?? 1e9) - (b.uf_m2 ?? 1e9) },
  seg: { label: "Zona más segura", fn: (a, b) => (b.seg ?? -1) - (a.seg ?? -1) || (b.score ?? -1) - (a.score ?? -1) },
  paid: { label: "Más bajo lo pagado (SII)", fn: (a, b) => (a.paid ?? 9) - (b.paid ?? 9) },
  drop: { label: "Mayor rebaja", fn: (a, b) => (a.drop ?? 0) - (b.drop ?? 0) },
  new: { label: "Más recientes", fn: (a, b) => (a.dom ?? 1e9) - (b.dom ?? 1e9) },
  price: { label: "Menor precio", fn: (a, b) => (a.price_uf ?? 1e12) - (b.price_uf ?? 1e12) },
};

function renderOpps() {
  const el = $("#pane-opps");
  let L = [...state.filtered].sort(SORTS[oppSort].fn);
  if (oppSort === "score") {      // los primeros 15 reservan cupos para los sin ubicación exacta, igual que los pines
    const first = topMix(L);
    const s = new Set(first);
    L = [...first, ...L.filter((l) => !s.has(l))];
  }
  const top = L.slice(0, 150);
  const loose = state.filtered.filter((l) => !l.exact);
  const looseOpp = loose.filter((l) => l.label === "oportunidad").length;
  const onlyLoose = state.filters.loc === "aprox";
  el.innerHTML = `
    <div class="list-head">
      <span class="muted">${fmt0(L.length)} avisos${L.length > 150 ? " · mostrando 150" : ""}</span>
      <select id="opp-sort">${Object.entries(SORTS).map(([k, s]) =>
        `<option value="${k}" ${k === oppSort ? "selected" : ""} ${(k === "gy" || k === "paid") && !venta() ? "disabled" : ""}>${s.label}</option>`).join("")}</select>
    </div>
    ${onlyLoose || loose.length ? `<div class="loose-box"><span>📍 ${onlyLoose ? `Viendo solo avisos <b>sin ubicación exacta</b>` : `<b>${fmt0(looseOpp)}</b> oportunidades <b>sin ubicación exacta</b>`}</span>
      <button class="link" id="opp-loose">${onlyLoose ? "Ver todos" : "Ver solo esas"}</button></div>` : ""}
    ${top.length ? top.map(oppCard).join("") : `<div class="empty">No hay avisos con estos filtros.</div>`}`;
  const ol = $("#opp-loose");
  if (ol) ol.onclick = () => setLoc(onlyLoose ? "" : "aprox");
  $("#opp-sort").onchange = (e) => { oppSort = e.target.value; renderOpps(); };
  el.querySelectorAll(".opp").forEach((c) => (c.onclick = () => openDetailFn(c.dataset.id)));
}

// ===================================================================== comunas
function renderComunas() {
  const el = $("#pane-comunas");
  const v = venta();
  // Para comunas usamos el filtro actual excepto la selección de comunas/zona,
  // así se pueden comparar todas.
  const base = applyFilters({ ...state.filters, comunas: null, zone: null }, false);
  const groups = new Map();
  for (const l of base) {
    if (!groups.has(l.comuna)) groups.set(l.comuna, []);
    groups.get(l.comuna).push(l);
  }
  const all = stats(exactOnly(base).map(ppm2));
  let rows = [...groups].map(([c, g]) => {
    const e = exactOnly(g);
    const s = stats(e.map(ppm2));
    const d = e.filter((l) => isNum(l.disc));
    return {
      comuna: c, n: g.length, med: s.med, p25: s.p25, p75: s.p75,
      gy: median(e.map((l) => l.gy)), price: median(e.map(priceNat)),
      below: d.length ? d.filter((l) => l.disc <= -0.06).length / d.length : null,
      opp: g.filter((l) => l.label === "oportunidad").length,
      idx: s.med / all.med - 1, items: g,
      seg: median(e.map((l) => l.seg)), paid: median(e.map((l) => l.paid)),
    };
  }).filter((r) => r.n >= 3);
  const k = comunaSort.key;
  rows.sort((a, b) => comunaSort.dir * ((a[k] ?? -1e12) > (b[k] ?? -1e12) ? 1 : (a[k] ?? -1e12) < (b[k] ?? -1e12) ? -1 : 0));
  if (k === "comuna") rows.sort((a, b) => comunaSort.dir * a.comuna.localeCompare(b.comuna));
  const maxMed = Math.max(...rows.map((r) => r.med || 0));
  const th = (key, label, title = "") =>
    `<th data-k="${key}" class="${k === key ? "sorted" : ""}" title="${title}">${label}${k === key ? (comunaSort.dir > 0 ? " ▲" : " ▼") : ""}</th>`;
  el.innerHTML = `
    <div class="note" style="margin-bottom:10px">Comparación entre comunas con los filtros actuales (ignora la selección de comunas). Clic en una fila para enfocarla.</div>
    <div class="tbl-wrap"><table class="tbl">
      <thead><tr>${th("comuna", "Comuna")}${th("n", "Avisos")}${th("med", `Mediana ${ppmUnit()}`)}${th("idx", "Δ total", "Diferencia de la mediana vs la mediana de todas las comunas filtradas")}
      ${v ? th("gy", "Rent.", "Rentabilidad bruta mediana estimada") : th("price", "Arr. med.")}${th("below", "% bajo", "Porcentaje de avisos ≥6% bajo su valor de mercado")}${th("opp", "Opor.")}
      ${th("seg", "Seg.", "Seguridad de 0 a 100 (100 = más segura), mediana de los avisos")}${v ? th("paid", "Ped./pag.", "Cuánto más se pide por m² que lo pagado en ventas parecidas (SII). Incluye que los avisos miden m² útiles") : ""}</tr></thead>
      <tbody>${rows.map((r) => `<tr class="row" data-c="${esc(r.comuna)}" title="P25–P75: ${ppmFmt(r.p25)} – ${ppmFmt(r.p75)}">
        <td>${esc(r.comuna)}</td><td>${fmt0(r.n)}</td>
        <td class="bar-cell"><div class="b" style="width:${(r.med / maxMed) * 100}%"></div><span>${ppmFmt(r.med)}</span></td>
        <td class="${r.idx < 0 ? "disc-neg" : "disc-pos"}" style="font-weight:500">${fmtPctSigned(r.idx, 0)}</td>
        <td>${v ? fmtPct(r.gy, 1) : fmtCLPc(r.price)}</td><td>${fmtPct(r.below, 0)}</td><td>${fmt0(r.opp)}</td>
        <td>${fmt0(r.seg)}</td>${v ? `<td>${fmtPctSigned(r.paid, 0)}</td>` : ""}</tr>`).join("")}
      </tbody>
    </table></div>
    <div class="card" id="evo" style="margin-top:14px"></div>`;
  evolutionCard($("#evo"), state.filters.tipos?.length === 1 && state.filters.tipos[0] === "casa" ? "casa" : "departamento", state.filters.op);
  el.querySelectorAll("th").forEach((h) => (h.onclick = () => {
    const key = h.dataset.k;
    comunaSort = { key, dir: comunaSort.key === key ? -comunaSort.dir : key === "comuna" ? 1 : -1 };
    renderComunas();
  }));
  el.querySelectorAll("tr.row").forEach((tr) => (tr.onclick = () => {
    const c = tr.dataset.c;
    const r = rows.find((x) => x.comuna === c);
    setComunas([c]);
    if (r) fitTo(r.items);
  }));
}

// ===================================================================== metodología
function renderModelo() {
  const el = $("#pane-modelo");
  const models = state.data.models || {};
  const key = `${state.filters.op}|${(state.filters.tipos && state.filters.tipos.length === 1) ? state.filters.tipos[0] : "departamento"}`;
  const m = models[key];
  const segs = Object.entries(models);
  el.innerHTML = `
    <div class="card">
      <h3>Cómo se calcula el valor de mercado</h3>
      <div class="note">
        <p>Para cada segmento (operación × tipo) se ajusta un <b>modelo hedónico</b> (regresión ridge sobre el logaritmo del precio por m²)
        con efecto fijo por comuna y atributos: superficie, dormitorios, baños, estacionamientos, bodegas, antigüedad (curva cuadrática),
        piso, amenidades, amoblado y <b>distancia al metro</b> (calculada con las estaciones de OpenStreetMap).</p>
        <p>Luego se agrega un <b>ajuste espacial</b>: el promedio ponderado (kernel gaussiano de ~550 m) de los errores del modelo en los
        avisos vecinos, que captura el efecto del micro-barrio (metro, parques, calle). El ajuste se atenúa cuando hay pocos vecinos.</p>
        <p><b>Descuento</b> = precio publicado ÷ valor estimado − 1. Una <b>oportunidad destacada</b> requiere ≥12% de descuento, al menos
        1 desviación robusta bajo el mercado del segmento y suficientes comparables cercanos.</p>
        <p><b>Sin ubicación exacta</b> (solo la calle, solo el barrio o solo la comuna): no se usan como referencia de precios, ni en el mapa de calor, ni en las
        zonas. Sí se valoran: si solo se sabe la comuna se comparan con los parecidos de toda la comuna, con menos confianza y pidiendo ≥18% de
        descuento para destacarlos. Como su puntaje es menor, el top 15 les reserva hasta 3 cupos.</p>
        <p><b>Arriendo estimado</b>: se aplica el modelo de arriendos (mismos atributos + ajuste espacial) a cada propiedad en venta.
        <b>Rentabilidad bruta</b> = arriendo anual ÷ precio.</p>
        <p><b>Puntaje (0–100)</b> en venta: 50% descuento, 30% rentabilidad, 12% rebajas de precio, 8% tiempo publicado (más tiempo ⇒ más
        margen de negociación), multiplicado por un factor de confianza según la cantidad de comparables a ≤1 km.</p>
      </div>
    </div>

    <div class="card">
      <h3>Seguridad, riesgos y precio pagado</h3>
      <div class="note">
        <p><b>No cambian el puntaje.</b> Se muestran aparte para que decidas tú: un descuento grande puede explicarse justamente por el barrio o el riesgo.</p>
        <p><b>Seguridad (0–100)</b>, donde 100 es la zona más segura entre las que tienen avisos: 30% delitos de los últimos 90 días a pocas cuadras,
        30% esos mismos delitos por habitante del entorno y 40% tasa comunal de delitos graves (promedio de 3 años; los homicidios cuentan doble).
        Cerca, un robo con violencia pesa 4, una lesión 3, un robo con fuerza 2 y un hurto 1. Los pesos son un criterio de esta app, no una medida oficial.
        Fuentes: Carabineros (STOP), CEAD y Censo.</p>
        <p><b>Riesgos naturales</b>: se revisa si el punto cae en las áreas de riesgo del Plan Regulador Metropolitano y de los planes comunales (<b>oficial</b>),
        o en mapas de inundación, aluviones, respuesta sísmica e incendios, o a menos de 500 m de la falla San Ramón (<b>estudios</b>). Fuente: MINVU.</p>
        <p><b>Precio pagado</b>: mediana de ventas inscritas en el SII en la misma comuna, según nuevo o usado, año de construcción y tamaño, procesadas por LucasFinanzas.</p>
        <p>Nada de esto se calcula para avisos sin ubicación exacta, salvo los datos de su comuna.</p>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Calidad del modelo por segmento</h3></div>
      <table class="tbl"><thead><tr><th>Segmento</th><th>Avisos</th><th title="Varianza explicada del log(precio/m²)">R²</th><th title="Error típico (desviación robusta)">Error típico</th></tr></thead>
      <tbody>${segs.map(([k, s]) => `<tr><td>${esc(k.replace("|", " · "))}</td><td>${fmt0(s.n)}</td>
        <td>${s.ok ? fmt2(s.r2) : "—"}</td><td>${s.ok ? "±" + fmtPct(Math.exp(s.sigma) - 1, 0) : "insuficiente"}</td></tr>`).join("")}</tbody></table>
      <div class="note" style="margin-top:8px">Con menos de 25 avisos válidos el segmento usa la mediana por comuna como referencia.</div>
    </div>

    ${m && m.ok ? `<div class="card">
      <div class="card-head"><h3>Qué mueve el precio/m² · ${esc(key.replace("|", " · "))}</h3><span class="muted">efecto %</span></div>
      <div class="chart" id="ch-eff"></div>
      <div class="note">Efecto estimado sobre el precio por m², manteniendo lo demás constante. Ayuda a detectar qué atributos valora el mercado.</div>
    </div>` : ""}

    <div class="callout">
      <b>Importante:</b> este análisis es una herramienta de screening, no una tasación. Antes de invertir verifica el aviso,
      estado de la propiedad, título, deudas, reglamento de copropiedad y valores de referencia (CBR / tasación bancaria).
      Los avisos publicados reflejan precios de oferta, no de cierre.
    </div>`;

  if (m && m.ok) {
    const dark = isDark();
    const rows = Object.entries(m.efectos_pct).map(([k, v]) => ({
      label: k, value: v, text: fmtPctSigned(v / 100),
      color: v < 0 ? (dark ? "#e66767" : "#e34948") : (dark ? "#3987e5" : "#2a78d6"),
      tip: [["Efecto en precio/m²", fmtPctSigned(v / 100)]],
    }));
    hbars($("#ch-eff"), rows, { diverging: true, labelWidth: 170 });
  }
}
