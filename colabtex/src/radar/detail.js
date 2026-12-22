import { state, toggleFav, ppm2, fairPpm2, emit } from "./state.js";
import { notaDe, guardarNota, favDe, ponerEstado } from "./nube.js";
import { ESTADOS } from "./estados.js";
import { enComparar, alternar, abrirComparador } from "./comparar.js";
import { flyTo, clearHighlight, fmtDist } from "./map.js";
import { POI_CATS } from "./poilayer.js";
import { entornoHTML } from "./entorno.js";
import { refreshFavFilter } from "./filters.js";
import {
  esc, fmt0, fmt1, fmt2, fmtUF, fmtCLP, fmtCLPc, fmtPct, fmtPctSigned, fmtDate, isNum, store, toast, srcLabel,
} from "./util.js";

const drawer = () => document.getElementById("drawer");
let pintarCmpActual = null;           // el botón «⇄ Comparar» de la ficha abierta sigue a la barra y al comparador
document.addEventListener("rd-comparar", () => pintarCmpActual?.());
const LABELS = {
  oportunidad: ["Oportunidad destacada", "below"], "bajo mercado": ["Bajo mercado", "below"],
  "en mercado": ["En precio de mercado", ""], "sobre mercado": ["Sobre mercado", "above"],
  revisar: ["Revisar datos: descuento anómalo", "warn"], "sin datos": ["Datos incompletos", "warn"],
  "sin modelo": ["Sin modelo", ""],
};
const CALC_DEFAULT = { pie: 20, tasa: 4.5, plazo: 25, vac: 1, admin: 7, contrib: 0, costos: 2 };

export async function openDetail(id) {
  const base = state.byId.get(id);
  if (!base) return;
  flyTo(base);
  const el = drawer();
  el.hidden = false;
  el.innerHTML = `<div class="d-top"><button class="btn btn-icon" data-close>←</button><div class="grow"></div></div>
    <div class="empty"><div class="spinner" style="margin:0 auto 10px"></div>Cargando ficha…</div>`;
  el.querySelector("[data-close]").onclick = closeDetail;
  let d;
  try {
    const r = await fetch(`/api/listing/${encodeURIComponent(id)}?dataset=${state.data.dataset}`);
    d = await r.json();
  } catch {
    d = { listing: base, comparables: [], comparables_arriendo: [], historial: [] };
  }
  render(d);
}

export function closeDetail() {
  drawer().hidden = true;
  clearHighlight();
}

function spec(v, label) {
  return `<div class="spec"><b>${v ?? "—"}</b><span>${label}</span></div>`;
}

function render(d) {
  const l = d.listing;
  const v = l.op === "venta";
  const uf = state.data.uf.valor;
  const [labTxt, labCls] = LABELS[l.label] || [l.label || "", ""];
  const fav = state.favs.has(l.id);
  const el = drawer();
  const discPos = isNum(l.disc) ? Math.max(0, Math.min(100, ((l.disc + 0.4) / 0.8) * 100)) : null;
  const confTxt = l.conf == null ? "—" : l.conf >= 0.8 ? "Alta" : l.conf >= 0.55 ? "Media" : "Baja";

  el.innerHTML = `
    <div class="d-top">
      <button class="btn btn-icon" data-close title="Volver">←</button>
      <div class="grow"></div>
      <button class="btn btn-icon fav-btn ${fav ? "on" : ""}" id="d-fav" title="Guardar en favoritos">
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/></svg>
      </button>
      <button class="btn rd-cmp-btn ${enComparar(l.id) ? "on" : ""}" id="d-cmp" title="Comparar con otras (hasta 6)">${enComparar(l.id) ? "✓ Comparando" : "⇄ Comparar"}</button>
      ${l.url ? `<a class="btn btn-primary" href="${esc(l.url)}" target="_blank" rel="noopener">Ver en ${esc(srcLabel(l.src))} ↗</a>` : ""}
    </div>
    <div class="d-hero" style="${l.img ? `background-image:url('${esc(l.img)}'),var(--rd-sin-foto)` : ""}">
      ${labTxt ? `<span class="pill ${labCls}">${esc(labTxt)}</span>` : ""}
    </div>
    <div class="d-body">
      <h2 class="d-title" translate="no">${esc(l.title || "Aviso")}</h2>
      <div class="rd-nota" id="d-nota-box" ${fav ? "" : "hidden"}>
        <div class="rd-estado" id="d-estado">${ESTADOS.map(([k, t]) => `<button class="chip" data-estado="${k}">${t}</button>`).join("")}</div>
        <label for="d-nota">Mi nota <small class="muted">· solo la ves tú</small></label>
        <textarea id="d-nota" maxlength="2000" rows="2" translate="no" placeholder="Por ejemplo: llamar el lunes, preguntar por los gastos comunes…"></textarea>
        <small class="muted" id="d-nota-est"></small>
      </div>
      ${state.favs.size && !state.favs.has(l.id) ? `<button class="rd-cmp-favs" id="d-cmp-favs">⇄ Compárala con tus propiedades guardadas</button>` : ""}
      <div class="d-sub" translate="no">${esc([l.addr, l.barrio, l.comuna].filter(Boolean).join(" · "))}
        ${l.proj ? ' · <span class="pill">Proyecto · precio "desde"</span>' : ""}${l.demo ? ' · <span class="pill warn">DEMO</span>' : ""}</div>
      ${l.stale ? `<div class="health-box"><b>Sin confirmar.</b> No se ha vuelto a ver en el portal desde el ${fmtDate(l.confirmed)}: revisa que siga publicado antes de contar con él.</div>` : ""}
      ${l.exact ? "" : `<div class="loose-box"><span>📍 <b>${l.aprox ? "Ubicación aproximada." : "Sin ubicación exacta."}</b> ${l.aprox
        ? (l.ubic === "barrio" ? "Solo se sabe el barrio: el punto está puesto dentro del barrio, no en la propiedad." : "Solo se ubicó la calle, no el número.")
        : `El portal no entrega el punto en el mapa: se compara con toda la comuna (${esc(l.comuna || "—")}), y parte del descuento puede deberse al barrio.`} Pide la dirección antes de decidir.</span></div>`}
      <div class="d-price">
        <span class="big">${v ? fmtUF(l.price_uf) : fmtCLP(l.price_clp)}</span>
        <span class="clp">${v ? fmtCLPc(l.price_clp) : fmtUF(l.price_uf) + " / mes"}</span>
        ${l.drop != null && l.drop < -0.005 ? `<span class="pill good">Rebajado ${fmtPct(-l.drop, 1)}</span>` : ""}
      </div>

      ${l.also && l.also.length ? `<div class="also">También publicado en: ${l.also.map((a) =>
        `<a href="${esc(a.url || "#")}" target="_blank" rel="noopener">${esc(srcLabel(a.src))}</a> <span class="muted">(${v ? fmtUF(a.price_uf) : fmtCLPc(a.price_uf * uf)})</span>`).join(" · ")}</div>` : ""}
      <div class="specs">
        ${spec(l.area ? fmt0(l.area) + " m²" : null, "Sup. útil")}
        ${spec(l.area_total ? fmt0(l.area_total) + " m²" : null, "Sup. total")}
        ${spec(l.dorms, "Dormitorios")}
        ${spec(l.baths, "Baños")}
        ${spec(l.parking, "Estacionam.")}
        ${spec(l.storage, "Bodegas")}
        ${spec(l.age != null ? (l.age === 0 ? "Nuevo" : fmt0(l.age) + " años") : null, "Antigüedad")}
        ${spec(l.floor != null ? fmt0(l.floor) : null, "Piso")}
        ${spec(l.gc ? fmtCLPc(l.gc) : null, "Gastos comunes")}
        ${spec(l.pub ? fmtDate(l.pub) : null, "Publicado (aprox.)")}
        ${spec(l.dom != null ? fmt0(l.dom) : null, "Días publicado")}
        ${spec(l.confirmed && !l.demo ? fmtDate(l.confirmed) : null, "Visto en el portal")}
        ${spec(l.score != null ? fmt0(l.score) + "/100" : null, "Puntaje")}
      </div>

      ${nearbyHTML(d.cerca)}

      <div class="valuation">
        <h3>Valorización vs mercado</h3>
        <div class="val-row"><span class="k">Precio por m²</span><b>${v ? fmt1(l.uf_m2) + " UF/m²" : fmtCLP(ppm2(l)) + "/m²"}</b></div>
        <div class="val-row"><span class="k">Valor de mercado por m² (modelo)</span><b>${v ? fmt1(l.fair_uf_m2) + " UF/m²" : fmtCLP(fairPpm2(l)) + "/m²"}</b></div>
        <div class="val-row"><span class="k">${v ? "Valor de mercado estimado" : "Arriendo de mercado estimado"}</span><b>${v ? fmtUF(l.fair_price) : fmtCLP(l.fair_price * uf)}</b></div>
        <div class="val-row"><span class="k">Diferencia</span><b class="${(l.disc ?? 0) < 0 ? "disc-neg" : "disc-pos"}">${fmtPctSigned(l.disc)}
          ${v && isNum(l.fair_price) ? ` (${fmtUF(l.price_uf - l.fair_price)})` : ""}</b></div>
        ${discPos != null ? `<div class="gauge"><div class="mk" style="left:${discPos}%"></div>
          <span class="lbl" style="left:0%;transform:none">−40%</span><span class="lbl" style="left:50%">mercado</span><span class="lbl" style="left:100%;transform:translateX(-100%)">+40%</span></div>` : ""}
        <div class="val-row"><span class="k">${l.lat == null ? "Parecidos en la comuna" : "Comparables a ≤1 km"}</span><b>${fmt0(l.lat == null ? l.comps_com : l.neigh)}</b></div>
        <div class="val-row"><span class="k">Confianza de la estimación</span><b>${confTxt}</b></div>
      </div>

      ${entornoHTML(l, d.entorno)}

      ${v ? `<div class="valuation" id="calc-box">
        <h3>Calculadora de inversión</h3>
        <div class="val-row"><span class="k">Arriendo estimado (modelo)</span><b>${l.rent_uf ? fmtCLP(l.rent_uf * uf) + " / mes" : "sin datos de arriendo cercanos"}</b></div>
        <div class="val-row"><span class="k">Rentabilidad bruta estimada</span><b>${fmtPct(l.gy, 2)}</b></div>
        <div class="calc">
          <div><label>Arriendo mensual (CLP)</label><input id="c-rent" type="number" value="${l.rent_uf ? Math.round(l.rent_uf * uf / 1000) * 1000 : ""}"/></div>
          <div><label>Precio de compra (UF)</label><input id="c-price" type="number" value="${Math.round(l.price_uf)}"/></div>
          <div><label>Pie (%)</label><input id="c-pie" type="number" step="1"/></div>
          <div><label>Tasa hipotecaria anual (%)</label><input id="c-tasa" type="number" step="0.05"/></div>
          <div><label>Plazo (años)</label><input id="c-plazo" type="number" step="1"/></div>
          <div><label>Vacancia (meses/año)</label><input id="c-vac" type="number" step="0.5"/></div>
          <div><label>Administración y mantención (% arriendo)</label><input id="c-admin" type="number" step="0.5"/></div>
          <div><label>Contribuciones (UF/año)</label><input id="c-contrib" type="number" step="0.5"/></div>
          <div><label>Gastos de compra (% precio)</label><input id="c-costos" type="number" step="0.25"/></div>
        </div>
        <div class="calc-out" id="calc-out"></div>
        <div class="note" style="margin-top:8px">Dividendo sin seguros. Valores referenciales; verifica la tasa con tu banco.</div>
      </div>` : ""}

      ${d.comparables.length ? `<div class="valuation">
        <h3>Comparables cercanos (${d.comparables.length})</h3>
        <table class="tbl comps"><thead><tr><th>Dist.</th><th>m²</th><th>D/B</th><th>${v ? "UF" : "$"}</th><th>${v ? "UF/m²" : "$/m²"}</th><th>vs merc.</th></tr></thead>
        <tbody>${d.comparables.map((c) => `<tr class="row" data-id="${esc(c.id)}">
          <td>${fmt0(c.dist_m)} m</td><td>${fmt0(c.area)}</td><td>${c.dorms ?? "?"}/${c.baths ?? "?"}</td>
          <td>${v ? fmt0(c.price_uf) : fmtCLPc(c.price_clp)}</td><td>${v ? fmt1(c.uf_m2) : fmt0(c.uf_m2 * uf)}</td>
          <td class="${(c.disc ?? 0) < 0 ? "disc-neg" : "disc-pos"}">${fmtPctSigned(c.disc, 0)}</td></tr>`).join("")}</tbody></table>
        <div class="note" style="margin-top:6px">Misma operación y tipo, ±35% de superficie y ±1 dormitorio. Mediana comparables: <b>${v ? fmt1(med(d.comparables.map((c) => c.uf_m2))) + " UF/m²" : fmtCLP(med(d.comparables.map((c) => c.uf_m2)) * uf) + "/m²"}</b></div>
      </div>` : ""}

      ${d.comparables_arriendo && d.comparables_arriendo.length ? `<div class="valuation">
        <h3>Arriendos comparables cercanos</h3>
        <table class="tbl comps"><thead><tr><th>Dist.</th><th>m²</th><th>D/B</th><th>Arriendo</th><th>$/m²</th></tr></thead>
        <tbody>${d.comparables_arriendo.map((c) => `<tr class="row" data-id="${esc(c.id)}">
          <td>${fmt0(c.dist_m)} m</td><td>${fmt0(c.area)}</td><td>${c.dorms ?? "?"}/${c.baths ?? "?"}</td>
          <td>${fmtCLPc(c.price_clp)}</td><td>${fmt0(c.uf_m2 * uf)}</td></tr>`).join("")}</tbody></table>
      </div>` : ""}

      ${d.historial && d.historial.length > 1 ? `<div class="valuation">
        <h3>Historial de precio</h3>
        ${d.historial.map((h) => `<div class="val-row"><span class="k">${fmtDate(h.fecha)}</span><b>${h.moneda === "UF" ? fmtUF(h.valor) : fmtCLP(h.valor)}</b></div>`).join("")}
      </div>` : ""}

      <div class="note">Fuente: ${esc(srcLabel(l.src))}${l.seller ? " · Publica: " + esc(l.seller) : ""} · Visto por primera vez: ${fmtDate(l.first_seen)}</div>
    </div>`;

  el.querySelector("[data-close]").onclick = closeDetail;
  el.querySelector("#d-fav").onclick = (e) => {
    toggleFav(l.id);
    e.currentTarget.classList.toggle("on", state.favs.has(l.id));
    toast(state.favs.has(l.id) ? "Guardado en tus favoritos: lo sigues desde «Mis propiedades»" : "Quitado de favoritos");
    el.querySelector("#d-nota-box").hidden = !state.favs.has(l.id);
    refreshFavFilter();
    setTimeout(() => { pintarEstado(); emit("map"); }, 400);      // «Mi espacio» se pone al día
  };
  // comparar (comparar.js): agregar/quitar, o compararla de una con las favoritas
  const bCmp = el.querySelector("#d-cmp");
  const pintarCmp = pintarCmpActual = () => { bCmp.classList.toggle("on", enComparar(l.id)); bCmp.textContent = enComparar(l.id) ? "✓ Comparando" : "⇄ Comparar"; };
  bCmp.onclick = () => { alternar(l.id); pintarCmp(); };
  const bFavs = el.querySelector("#d-cmp-favs");
  if (bFavs) bFavs.onclick = () => { if (!enComparar(l.id)) alternar(l.id); abrirComparador(); };
  // en qué va la persona con esta propiedad (se ve agrupado en «Mi espacio»)
  const pintarEstado = () => {
    const e = favDe(l.id)?.estado || "interesa";
    el.querySelectorAll("#d-estado [data-estado]").forEach((b) => b.classList.toggle("on", b.dataset.estado === e));
  };
  pintarEstado();
  el.querySelectorAll("#d-estado [data-estado]").forEach((b) => (b.onclick = async () => {
    await ponerEstado(l.id, b.dataset.estado);
    pintarEstado();
    emit("map");
  }));
  // nota personal del favorito (nube.js la guarda en la cuenta)
  const nota = el.querySelector("#d-nota"), est = el.querySelector("#d-nota-est");
  nota.value = notaDe(l.id);
  let tNota = 0;
  nota.oninput = () => {
    est.textContent = "Guardando…";
    clearTimeout(tNota);
    tNota = setTimeout(() => guardarNota(l.id, nota.value.trim())
      .then(() => { est.textContent = "Guardada"; })
      .catch(() => { est.textContent = "No se pudo guardar"; }), 700);
  };
  el.querySelectorAll("tr.row[data-id]").forEach((tr) => (tr.onclick = () => openDetail(tr.dataset.id)));
  if (v) bindCalc(l);
  el.scrollTop = 0;
}

function nearbyHTML(cerca) {
  if (!cerca || !Object.keys(cerca).length) return "";
  const order = ["metro", "super", "mall", "parque", "salud", "colegio", "universidad"];
  const rows = order.filter((c) => cerca[c] && cerca[c].length).map((c) => {
    const cat = POI_CATS[c];
    const items = cerca[c].slice(0, c === "metro" ? 2 : 1);
    return `<div class="nb-row"><span class="nb-ic">${cat.icon}</span>
      <div class="nb-main"><div class="nb-cat">${esc(cat.name)}</div>
        ${items.map((it) => `<div class="nb-item"><span>${esc(it.n)}</span><b>${fmtDist(it.m)}<small> · ${Math.max(1, Math.round(it.m / 80))} min a pie</small></b></div>`).join("")}
      </div></div>`;
  });
  if (!rows.length) return "";
  return `<div class="valuation"><h3>Qué hay cerca</h3><div class="nearby">${rows.join("")}</div>
    <div class="note" style="margin-top:6px">Distancias en línea recta (fuente: OpenStreetMap). Tiempo a pie estimado a 80 m/min.</div></div>`;
}

function med(a) {
  const s = a.filter(isNum).sort((x, y) => x - y);
  return s.length ? s[Math.floor((s.length - 1) / 2)] : null;
}

function bindCalc(l) {
  const uf = state.data.uf.valor;
  const saved = { ...CALC_DEFAULT, ...(store("ri.calc") || {}) };
  const ids = ["pie", "tasa", "plazo", "vac", "admin", "contrib", "costos"];
  ids.forEach((k) => (document.getElementById(`c-${k}`).value = saved[k]));
  const out = document.getElementById("calc-out");
  const calc = () => {
    const g = (k) => parseFloat(document.getElementById(`c-${k}`).value) || 0;
    const p = { pie: g("pie"), tasa: g("tasa"), plazo: g("plazo"), vac: g("vac"), admin: g("admin"), contrib: g("contrib"), costos: g("costos") };
    store("ri.calc", p);
    const price = g("price");
    const rentUF = g("rent") / uf;
    const pieUF = price * p.pie / 100;
    const costosUF = price * p.costos / 100;
    const credito = price - pieUF;
    const i = p.tasa / 100 / 12, n = p.plazo * 12;
    const div = credito <= 0 ? 0 : i === 0 ? credito / n : (credito * i) / (1 - Math.pow(1 + i, -n));
    const rentNet = rentUF * (1 - p.vac / 12) * (1 - p.admin / 100) - p.contrib / 12;
    const flujo = rentNet - div;
    const cap = price ? (rentNet * 12) / price : null;
    const coc = pieUF + costosUF > 0 ? (flujo * 12) / (pieUF + costosUF) : null;
    const k = (label, val, sub, cls = "") =>
      `<div class="kpi"><div class="kpi-label">${label}</div><div class="kpi-value ${cls}">${val}</div><div class="kpi-sub">${sub}</div></div>`;
    out.innerHTML =
      k("Dividendo mensual", fmtCLPc(div * uf), fmtUF(div) + " · crédito " + fmtUF(credito)) +
      k("Flujo mensual", fmtCLPc(flujo * uf), flujo >= 0 ? "Se autofinancia" : "Aporte mensual requerido", flujo >= 0 ? "disc-neg" : "disc-pos") +
      k("Rentabilidad neta (cap rate)", fmtPct(cap, 2), "arriendo neto anual ÷ precio") +
      k("Retorno sobre capital (cash-on-cash)", fmtPct(coc, 1), "capital inicial " + fmtUF(pieUF + costosUF));
  };
  document.querySelectorAll("#calc-box input").forEach((inp) => (inp.oninput = calc));
  calc();
}
