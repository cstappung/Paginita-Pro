// Entorno de cada propiedad: seguridad, riesgos naturales, plan regulador, precio pagado y metro futuro.
import { state } from "./state.js";
import { lineChart } from "./charts.js";
import { esc, isNum, isDark, fmt0, fmt1, fmtPctSigned, fmtDate } from "./util.js";

let data = null, loading = null;

/** Datos por comuna y estaciones futuras (se piden una vez; force = volver a pedir). */
export function loadEntorno(force = false) {
  if (force) loading = null;
  return (loading ??= fetch("/api/entorno")
    .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
    .then((d) => (data = d))
    .catch((e) => { loading = null; console.warn("Entorno no disponible", e); return null; }));
}

// ===================================================================== niveles
const SEG = [[70, "Segura", "good"], [50, "Bastante segura", "good"], [30, "Intermedia", ""], [18, "Poco segura", "warn"], [-1, "Muy poco segura", "above"]];
export const segLevel = (v) => (isNum(v) ? SEG.find(([m]) => v >= m) : null);
export const RISK = {
  3: ["Área de riesgo oficial", "above"], 2: ["Señalada por estudios", "warn"],
  1: ["Exposición menor", ""], 0: ["Sin riesgos en los mapas revisados", "good"],
};
const RISK_SHORT = {
  inundacion: "inundación", quebrada: "quebrada", remocion: "deslizamientos o aluviones", suelo: "suelo inestable",
  falla: "falla San Ramón", sismo: "suelo que amplifica sismos", incendio: "incendio forestal", peligrosas: "actividades peligrosas",
};
export const riskNames = (l) => (l.risks || "").split(" ").filter(Boolean).map((r) => RISK_SHORT[r] || r).join(", ");

/** Etiquetas para las tarjetas: lo que conviene saber antes de abrir la ficha */
export function chips(l) {
  const s = segLevel(l.seg);
  return (s ? `<span class="pill ${s[2]}" title="Seguridad ${l.seg} de 100: zona ${s[1].toLowerCase()} frente a las demás con avisos">🛡️ ${l.seg}</span>` : "")
    + (l.risk >= 2 ? `<span class="pill ${RISK[l.risk][1]}" title="${esc(RISK[l.risk][0])}: ${esc(riskNames(l))}">⚠️ ${l.risk === 3 ? "Área de riesgo" : "Riesgo según estudios"}</span>` : "")
    + (isNum(l.paid) && l.paid <= 0 ? `<span class="pill below" title="Su precio por m² está bajo la mediana pagada en ventas parecidas de la comuna (SII)">Bajo lo pagado</span>` : "");
}

// ===================================================================== ficha
const row = (k, v, cls = "") => `<div class="val-row"><span class="k">${k}</span><b class="${cls}">${v}</b></div>`;
const monthYear = (s) => new Date(`${s}T12:00:00`).toLocaleDateString("es-CL", { month: "short", year: "numeric" });
const small = (v) => (v >= 20 ? fmt0(v) : fmt1(v));
const DELITOS = [
  ["homicidios", "Homicidios"], ["violentos", "Robos violentos"], ["casas", "Robos a casas"], ["vehiculos", "Robos de o desde autos"],
  ["lesiones", "Lesiones"], ["hurtos", "Hurtos"], ["drogas", "Delitos de drogas"],
];

function safetyHTML(l, e) {
  const s = segLevel(l.seg), c = e.comuna, d = e.delitos;
  if (!c && !d) return "";
  const near = (x) => (x.v > x.med * 1.5 + 2 ? "disc-pos" : x.v * 1.5 < x.med ? "disc-neg" : "");
  const com = (a, m) => (a > m * 1.25 ? "disc-pos" : a < m * 0.8 ? "disc-neg" : "");
  return `<div class="valuation"><h3>🛡️ Seguridad</h3>
    ${s ? `<div class="ent-head"><span class="ent-big">${l.seg}<small>/100</small></span>
      <div><b>${s[1]}</b><div class="muted">100 = la zona más segura entre las que tienen avisos</div></div></div>
      <div class="gauge seg"><div class="mk" style="left:${l.seg}%"></div></div>` : ""}
    ${d ? `<div class="ent-sub">A pocas cuadras <span class="muted">(unos 500 m, del ${fmtDate(d.desde)} al ${fmtDate(d.hasta)})</span></div>
      <table class="tbl"><thead><tr><th>Casos registrados</th><th>Aquí</th><th title="Mediana de los avisos con ubicación exacta">Aviso típico</th></tr></thead>
      <tbody>${d.casos.map((x) => `<tr><td>${esc(x.n)}</td><td class="${near(x)}">${fmt0(x.v)}</td><td>${fmt0(x.med)}</td></tr>`).join("")}</tbody></table>`
    : e.exacta ? "" : `<div class="loose-box"><span>📍 Sin ubicación exacta no se puede medir la cuadra: solo se muestra la comuna.</span></div>`}
    ${c ? `<div class="ent-sub">En ${esc(l.comuna)} <span class="muted">(casos por 100.000 habitantes en ${c.anios.at(-1)})</span></div>
      <table class="tbl"><thead><tr><th>Delito</th><th>Comuna</th><th title="Mediana de las ${c.n} comunas">Típico</th>
        <th title="1 = la comuna con menos, promedio de 3 años">Lugar</th><th title="Respecto del año anterior">Cambio</th></tr></thead>
      <tbody>${DELITOS.map(([k, n]) => {
        const a = c.tasa[k].at(-1), b = c.tasa[k].at(-2);
        return `<tr><td>${n}</td><td class="${com(a, c.mediana[k])}">${small(a)}</td><td>${small(c.mediana[k])}</td>
          <td>${c.lugar[k]} de ${c.n}</td><td>${b ? fmtPctSigned(a / b - 1, 0) : "—"}</td></tr>`;
      }).join("")}</tbody></table>` : ""}
    <div class="note" style="margin-top:6px">Son casos denunciados o detectados por la policía, no todos los delitos. Cerca de centros comerciales y transporte hay más porque circula más gente.
      Fuentes: Carabineros (mapa STOP) y CEAD. Visita el barrio de noche y pregunta a vecinos o al conserje.</div></div>`;
}

function riskHTML(e) {
  if (!e.exacta) return `<div class="valuation"><h3>⚠️ Riesgos naturales</h3><div class="note">Sin ubicación exacta no se pueden evaluar. Pide la dirección antes de decidir.</div></div>`;
  if (!e.riesgos) return "";
  const max = e.riesgos[0]?.nivel ?? 0;
  return `<div class="valuation"><h3>⚠️ Riesgos naturales</h3>
    <div style="margin-bottom:8px"><span class="pill ${RISK[max][1]}">${RISK[max][0]}</span></div>
    ${e.riesgos.map((r) => `<div class="risk-row n${r.nivel}"><i></i><div><b>${esc(r.t)}</b> <span class="muted">· ${RISK[r.nivel][0].toLowerCase()}</span>
      <div>${esc(r.x)}</div><small class="muted">${esc(r.f)}</small></div></div>`).join("")}
    <div class="note" style="margin-top:6px"><b>Oficial</b>: área de riesgo de un plan regulador, que puede limitar construir o ampliar.
      <b>Estudios</b>: mapas regionales, menos precisos. Se revisan inundación, quebradas, aluviones, suelo, falla San Ramón, respuesta sísmica e incendios
      en el punto que publica el portal, que puede estar corrido. Que no aparezca nada no garantiza que no haya riesgo:
      confírmalo con el Certificado de Informaciones Previas de la municipalidad.</div></div>`;
}

function zoneHTML(z) {
  if (!z) return "";
  const cut = (s) => esc(s.length > 240 ? `${s.slice(0, 240)}…` : s);
  return `<div class="valuation"><h3>🏛️ Plan regulador</h3>
    ${row("Zona", esc(z.zona || "—"))}${z.nombre ? `<div class="note">${esc(z.nombre)}</div>` : ""}
    ${z.pisos ? row("Altura máxima", `${esc(z.pisos)} pisos`) : ""}${z.constructibilidad ? row("Coef. de constructibilidad", esc(z.constructibilidad)) : ""}
    ${z.usos ? `<div class="note"><b>Permite:</b> ${cut(z.usos)}</div>` : ""}${z.prohibidos ? `<div class="note"><b>Prohíbe:</b> ${cut(z.prohibidos)}</div>` : ""}
    <div class="note" style="margin-top:6px">Copia del ${esc(z.plan)} publicada por MINVU en 2022: puede haber cambiado. Sirve para saber qué podrían construir al lado.</div></div>`;
}

function paidHTML(l, p) {
  if (!p) return "";
  const years = p.antiguedad && (/^\d{4} a/.test(p.antiguedad) ? `construidos entre ${p.antiguedad.replace(" a ", " y ")}` : `construidos ${p.antiguedad.toLowerCase()}`);
  const seg = [p.estado, years, p.tamano?.toLowerCase()].filter(Boolean).join(", ");
  const diff = l.uf_m2 / p.med - 1;
  return `<div class="valuation"><h3>🧾 Precio realmente pagado</h3>
    ${row("Este aviso (pedido)", `${fmt1(l.uf_m2)} UF/m²`)}
    ${row("Ventas parecidas en la comuna", `${fmt1(p.med)} UF/m²`)}
    ${row("La mitad se pagó entre", `${fmt1(p.p25)} y ${fmt1(p.p75)}`)}
    ${row("Diferencia", fmtPctSigned(diff, 0), diff <= 0 ? "disc-neg" : "disc-pos")}
    ${p.brecha ? row(`Diferencia normal en ${esc(l.comuna)}`, fmtPctSigned(p.brecha.brecha, 0)) : ""}
    <div class="note" style="margin-top:6px">${fmt0(p.n)} ventas inscritas en el SII (${esc(seg)}), de ${monthYear(p.ventana.desde)} a ${monthYear(p.ventana.hasta)}.
      Los avisos suelen medir m² útiles y el SII m² construidos, que son más; por eso lo pedido sale algo más caro: compáralo con la diferencia normal.
      Bajo lo pagado es buena señal, pero si el descuento es enorme revisa el estado y los papeles. No distingue barrios.
      Fuente: <a href="${esc(p.url)}" target="_blank" rel="noopener">LucasFinanzas, con datos del SII</a>.</div></div>`;
}

export function entornoHTML(l, e) {
  if (!e) return "";
  const fut = isNum(l.fmetro_m) && l.fmetro_m <= 1500
    ? `<div class="valuation"><h3>🚧 Metro o tren futuro</h3>${row(esc(l.fmetro_n), `${fmt0(Math.round(l.fmetro_m / 10) * 10)} m`)}
      <div class="note">Estación en construcción o proyectada según OpenStreetMap. El año es el anunciado y suele atrasarse.</div></div>` : "";
  return paidHTML(l, e.pagado) + safetyHTML(l, e) + riskHTML(e) + fut + zoneHTML(e.zona);
}

// ===================================================================== evolución de precios (pestaña Comunas)
let picked = null, lastFilter = null;

export function evolutionCard(el, tipo, op) {
  if (!data) {
    el.innerHTML = `<div class="empty">Cargando evolución…</div>`;
    loadEntorno().then((d) => { if (d && el.isConnected) evolutionCard(el, tipo, op); else if (!d) el.innerHTML = ""; });
    return;
  }
  const only = state.filters.comunas?.length === 1 ? state.filters.comunas[0] : null;
  if (only !== lastFilter) { picked = null; lastFilter = only; }        // al enfocar una comuna, el gráfico la sigue
  const P = data.pagado[tipo];
  const names = [...state.data.comunas].sort((a, b) => a.localeCompare(b));
  const c = [picked, only, "Santiago", names[0]].find((x) => names.includes(x));
  if (!c) { el.innerHTML = ""; return; }
  const d = P?.comunas[c];
  const dark = isDark(), blue = dark ? "#3987e5" : "#2a78d6", orange = dark ? "#d95926" : "#eb6834";
  const series = [["u", "Usados", blue], ["n", "Nuevos", orange]].filter(([v]) => d?.[v]?.h?.length > 3).map(([v, name, color]) => ({
    name, color, pts: d[v].h.map((h) => ({ x: h[0], y: h[1], tip: `${fmt0(h[1])} · ${fmt1(h[2])} UF/m² · ${fmt0(h[3])} ventas` })),
  }));
  const kpi = (v, n) => (d?.[v]?.m ? `<div class="kpi"><div class="kpi-label">${n}</div><div class="kpi-value">${fmt1(d[v].m[2])}</div>
    <div class="kpi-sub">UF/m²${isNum(d[v].var) ? ` · ${d[v].var > 0 ? "+" : ""}${fmt1(d[v].var)}% en un año` : ""} · ${fmt0(d[v].m[0])} ventas</div></div>` : "");
  const hist = data.historia[`${c}|${op}|${tipo}`] || [];
  const days = hist.length > 1 ? (new Date(hist.at(-1)[0]) - new Date(hist[0][0])) / 864e5 : 0;
  const venta = op === "venta";
  const val = (h) => (venta ? h[2] : h[2] * state.data.uf.valor);
  const txt = (h) => (venta ? `${fmt1(val(h))} UF/m²` : `$${fmt0(val(h))}/m²`);
  el.innerHTML = `<div class="card-head"><h3>Evolución de precios</h3>
      <select id="evo-comuna" aria-label="Comuna del gráfico">${names.map((n) => `<option ${n === c ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></div>
    ${d ? `<div class="kpis">${kpi("u", "Pagado, usados")}${kpi("n", "Pagado, nuevos")}</div>
      <div class="ent-sub">Índice del precio pagado por m² <span class="muted">(primer año = 100, en UF)</span></div>
      <div class="chart" id="evo-paid"></div>
      <div class="note">${tipo === "casa" ? "Casas" : "Departamentos"} vendidos según el SII, comparando propiedades parecidas. Al estar en UF, el alza ya descuenta la inflación.
        Cada año va de abril a marzo. Fuente: <a href="${esc(P.url)}" target="_blank" rel="noopener">LucasFinanzas</a>.</div>`
    : `<div class="note">No hay precios pagados para ${esc(c)}.</div>`}
    <div class="ent-sub">Precio publicado, con tus propios datos <span class="muted">(usados)</span></div>
    ${days >= 14 ? `<div class="chart" id="evo-pub"></div><div class="note">Mediana de los avisos activos de cada día. Si agregas portales, parte del cambio viene de eso.</div>`
    : `<div class="note">${hist.length ? `Último dato: <b>${txt(hist.at(-1))}</b> (${fmt0(hist.at(-1)[1])} avisos, ${fmtDate(hist.at(-1)[0])}). ` : ""}Se guarda una foto con cada actualización; el gráfico aparece al juntar 2 semanas.</div>`}`;
  el.querySelector("#evo-comuna").onchange = (ev) => { picked = ev.target.value; evolutionCard(el, tipo, op); };
  const paid = el.querySelector("#evo-paid"), pub = el.querySelector("#evo-pub");
  if (paid) lineChart(paid, series, { fmt: fmt0 });
  if (pub) lineChart(pub, [{ name: "Publicado", color: blue, pts: hist.map((h) => ({ x: fmtDate(h[0]), y: val(h), tip: `${txt(h)} · ${fmt0(h[1])} avisos` })) }], { fmt: venta ? fmt1 : fmt0 });
}
