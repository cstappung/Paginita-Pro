// Gráficos SVG livianos con tooltip. Marcas delgadas, extremos redondeados de 4px
// anclados a la base, grilla recesiva y separación de 2px entre barras.
import { showTip, hideTip, tipRows, esc, isNum, quantile } from "./util.js";

const W = 400;

function svgEl(h) {
  return `<svg viewBox="0 0 ${W} ${h}" role="img">`;
}
// barra vertical con extremo superior redondeado (4px) anclada a la base
function vbar(x, y, w, h, fill) {
  if (h <= 0) return "";
  const r = Math.min(4, w / 2, h);
  return `<path d="M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z" fill="${fill}"/>`;
}
function hbar(x0, y, len, h, fill) {
  // len puede ser negativo (barra hacia la izquierda); extremo libre redondeado
  if (Math.abs(len) < 0.5) return "";
  const r = Math.min(4, h / 2, Math.abs(len));
  if (len > 0) {
    const x1 = x0 + len;
    return `<path d="M${x0},${y}H${x1 - r}Q${x1},${y} ${x1},${y + r}V${y + h - r}Q${x1},${y + h} ${x1 - r},${y + h}H${x0}Z" fill="${fill}"/>`;
  }
  const x1 = x0 + len;
  return `<path d="M${x0},${y}H${x1 + r}Q${x1},${y} ${x1},${y + r}V${y + h - r}Q${x1},${y + h} ${x1 + r},${y + h}H${x0}Z" fill="${fill}"/>`;
}

/**
 * Histograma.
 * opts: {bins, fmt(v), color(mid) | fill, markers:[{v,label}], clip:[q0,q1], unit, h}
 */
export function histogram(el, values, opts = {}) {
  const vals = values.filter(isNum).sort((a, b) => a - b);
  if (vals.length < 3) { el.innerHTML = `<div class="empty">Sin datos suficientes</div>`; return; }
  const H = opts.h || 150, padL = 4, padR = 4, padT = 10, padB = 22;
  const lo = opts.domain ? opts.domain[0] : quantile(vals, opts.clip?.[0] ?? 0.01);
  const hi = opts.domain ? opts.domain[1] : quantile(vals, opts.clip?.[1] ?? 0.99);
  const nb = opts.bins || 28;
  const step = (hi - lo) / nb || 1;
  const counts = new Array(nb).fill(0);
  for (const v of vals) {
    let i = Math.floor((v - lo) / step);
    i = Math.max(0, Math.min(nb - 1, i));
    counts[i]++;
  }
  const max = Math.max(...counts);
  const iw = W - padL - padR, ih = H - padT - padB;
  const bw = iw / nb;
  let s = svgEl(H);
  // grilla
  for (let g = 1; g <= 2; g++) {
    const y = padT + ih - (ih * g) / 2;
    s += `<line class="grid" x1="${padL}" x2="${W - padR}" y1="${y}" y2="${y}" stroke-dasharray="2 3"/>`;
  }
  counts.forEach((c, i) => {
    const h = (c / max) * ih;
    const mid = lo + step * (i + 0.5);
    const fill = opts.color ? opts.color(mid) : opts.fill || "var(--accent)";
    s += vbar(padL + i * bw + 1, padT + ih - h, Math.max(1, bw - 2), h, fill);
    s += `<rect x="${padL + i * bw}" y="${padT}" width="${bw}" height="${ih}" fill="transparent" data-i="${i}"/>`;
  });
  s += `<line class="axis" x1="${padL}" x2="${W - padR}" y1="${padT + ih}" y2="${padT + ih}"/>`;
  (opts.markers || []).forEach((m) => {
    if (!isNum(m.v) || m.v < lo || m.v > hi) return;
    const x = padL + ((m.v - lo) / (hi - lo)) * iw;
    s += `<line x1="${x}" x2="${x}" y1="${padT - 4}" y2="${padT + ih}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="3 2"/>`;
    s += `<text x="${Math.min(W - 60, x + 4)}" y="${padT + 4}" style="fill:var(--ink);font-weight:600">${esc(m.label)}</text>`;
  });
  const fmt = opts.fmt || ((v) => v.toFixed(1));
  s += `<text x="${padL}" y="${H - 6}">${fmt(lo)}</text>`;
  s += `<text x="${W / 2}" y="${H - 6}" text-anchor="middle">${fmt((lo + hi) / 2)}</text>`;
  s += `<text x="${W - padR}" y="${H - 6}" text-anchor="end">${fmt(hi)}</text>`;
  s += "</svg>";
  el.innerHTML = s;
  el.querySelectorAll("rect[data-i]").forEach((r) => {
    r.addEventListener("mousemove", (e) => {
      const i = +r.dataset.i;
      const a = lo + step * i, b = a + step;
      showTip(tipRows(`${fmt(a)} – ${fmt(b)}${opts.unit ? " " + opts.unit : ""}`, [
        ["Avisos", counts[i].toLocaleString("es-CL")],
        ["% del total", `${((counts[i] / vals.length) * 100).toFixed(1)}%`],
      ]), e.clientX, e.clientY);
    });
    r.addEventListener("mouseleave", hideTip);
  });
}

/**
 * Líneas. series: [{name, color, pts: [{x, y, tip}]}] (x = etiqueta, ya en orden)
 */
export function lineChart(el, series, opts = {}) {
  const xs = [...new Set(series.flatMap((s) => s.pts.map((p) => p.x)))];
  if (!series.length || xs.length < 2) { el.innerHTML = `<div class="empty">Sin historia suficiente</div>`; return; }
  const H = 170, padL = 30, padR = 10, padT = 12, padB = 22;
  const all = series.flatMap((s) => s.pts.map((p) => p.y)).filter(isNum);
  let lo = Math.min(...all), hi = Math.max(...all);
  const pad = (hi - lo) * 0.08 || Math.abs(hi) * 0.05 || 1;
  lo -= pad; hi += pad;
  const px = (i) => padL + (i / (xs.length - 1)) * (W - padL - padR);
  const py = (v) => padT + (1 - (v - lo) / (hi - lo)) * (H - padT - padB);
  const fmt = opts.fmt || ((v) => v.toFixed(0));
  let s = svgEl(H);
  for (let g = 0; g <= 3; g++) {
    const v = lo + ((hi - lo) * g) / 3, y = py(v);
    s += `<line class="grid" x1="${padL}" x2="${W - padR}" y1="${y}" y2="${y}" stroke-dasharray="2 3"/><text x="${padL - 5}" y="${y + 3.5}" text-anchor="end">${fmt(v)}</text>`;
  }
  for (const se of series) {
    const pts = se.pts.filter((p) => isNum(p.y)).map((p) => [px(xs.indexOf(p.x)), py(p.y)]);
    s += `<path d="M${pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join("L")}" fill="none" stroke="${se.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    const e = pts.at(-1);
    s += `<circle cx="${e[0]}" cy="${e[1]}" r="4" fill="${se.color}" stroke="var(--surface)" stroke-width="2"/>`;
  }
  s += `<text x="${padL}" y="${H - 5}">${esc(xs[0])}</text><text x="${W - padR}" y="${H - 5}" text-anchor="end">${esc(xs.at(-1))}</text>`;
  s += `<line class="axis cross" y1="${padT}" y2="${H - padB}" visibility="hidden"/><rect x="${padL}" y="0" width="${W - padL - padR}" height="${H}" fill="transparent"/></svg>`;
  const legend = series.length > 1 ? `<div class="ln-legend">${series.map((x) => `<span><i style="background:${x.color}"></i>${esc(x.name)}</span>`).join("")}</div>` : "";
  el.innerHTML = legend + s;
  const svg = el.querySelector("svg"), cross = el.querySelector(".cross"), hit = el.querySelector("svg > rect");
  hit.addEventListener("mousemove", (e) => {
    const r = svg.getBoundingClientRect();
    const i = Math.max(0, Math.min(xs.length - 1, Math.round((((e.clientX - r.left) / r.width) * W - padL) / (W - padL - padR) * (xs.length - 1))));
    cross.setAttribute("x1", px(i)); cross.setAttribute("x2", px(i)); cross.setAttribute("visibility", "visible");
    showTip(tipRows(xs[i], series.map((x) => [x.name, x.pts.find((p) => p.x === xs[i])?.tip || "—"])), e.clientX, e.clientY);
  });
  hit.addEventListener("mouseleave", () => { cross.setAttribute("visibility", "hidden"); hideTip(); });
}

/**
 * Barras horizontales. rows: [{label, value, text, color, tip:[[k,v]]}]
 * opts: {diverging: bool, h per row}
 */
export function hbars(el, rows, opts = {}) {
  if (!rows.length) { el.innerHTML = `<div class="empty">Sin datos</div>`; return; }
  const rowH = opts.rowH || 22, gap = 4, labW = opts.labelWidth || 130, valW = 62;
  const H = rows.length * (rowH + gap) + 4;
  const iw = W - labW - valW;
  const vals = rows.map((r) => r.value).filter(isNum);
  const maxAbs = Math.max(...vals.map(Math.abs), 1e-9);
  const div = opts.diverging;
  const x0 = div ? labW + iw / 2 : labW;
  const scale = div ? iw / 2 / maxAbs : iw / Math.max(...vals, 1e-9);
  let s = svgEl(H);
  if (div) s += `<line class="axis" x1="${x0}" x2="${x0}" y1="0" y2="${H}"/>`;
  rows.forEach((r, i) => {
    const y = i * (rowH + gap) + 2;
    const bh = rowH - 8;
    s += `<text x="${labW - 8}" y="${y + rowH / 2 + 3.5}" text-anchor="end" style="fill:var(--ink-2)">${esc(r.label)}</text>`;
    if (isNum(r.value)) s += hbar(x0, y + 4, r.value * scale, bh, r.color || "var(--accent)");
    s += `<text x="${W - 2}" y="${y + rowH / 2 + 3.5}" text-anchor="end" style="fill:var(--ink);font-weight:500">${esc(r.text ?? "")}</text>`;
    s += `<rect x="0" y="${y}" width="${W}" height="${rowH}" fill="transparent" data-i="${i}"/>`;
  });
  s += "</svg>";
  el.innerHTML = s;
  el.querySelectorAll("rect[data-i]").forEach((rc) => {
    const r = rows[+rc.dataset.i];
    rc.addEventListener("mousemove", (e) => showTip(tipRows(r.label, r.tip || [["Valor", r.text]]), e.clientX, e.clientY));
    rc.addEventListener("mouseleave", hideTip);
    if (r.onClick) { rc.style.cursor = "pointer"; rc.addEventListener("click", r.onClick); }
  });
}
