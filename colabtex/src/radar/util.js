// ===================================================================== formato
const nf0 = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2, minimumFractionDigits: 2 });

export const isNum = (v) => typeof v === "number" && Number.isFinite(v);
export const fmt0 = (v) => (isNum(v) ? nf0.format(v) : "—");
export const fmt1 = (v) => (isNum(v) ? nf1.format(v) : "—");
export const fmt2 = (v) => (isNum(v) ? nf2.format(v) : "—");
export const fmtUF = (v) => (isNum(v) ? `UF ${v >= 100 ? nf0.format(v) : nf1.format(v)}` : "—");
export const fmtCLP = (v) => (isNum(v) ? `$${nf0.format(Math.round(v))}` : "—");
export function fmtCLPc(v) {
  if (!isNum(v)) return "—";
  if (Math.abs(v) >= 1e9) return `$${nf1.format(v / 1e9)} mil MM`;
  if (Math.abs(v) >= 1e6) return `$${nf1.format(v / 1e6)} MM`;
  if (Math.abs(v) >= 1e3) return `$${nf0.format(v / 1e3)} mil`;
  return `$${nf0.format(v)}`;
}
export const fmtPct = (v, d = 1) =>
  isNum(v) ? `${(v * 100).toLocaleString("es-CL", { maximumFractionDigits: d, minimumFractionDigits: d })}%` : "—";
export const fmtPctSigned = (v, d = 1) => {
  if (!isNum(v)) return "—";
  const r = Math.abs(v * 100) < 0.5 * 10 ** -d ? 0 : v; // evita "-0%"
  return `${r > 0 ? "+" : ""}${fmtPct(r, d)}`;
};
export const fmtDate = (s) => {
  if (!s) return "—";
  const d = new Date(s.length <= 10 ? s + "T12:00:00" : s);
  return d.toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });
};
export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const norm = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export const SRC_LABEL = { portalinmobiliario: "Portal Inmobiliario", toctoc: "TocToc", yapo: "Yapo", chilepropiedades: "ChilePropiedades", demo: "Demo" };
export const srcLabel = (s) => SRC_LABEL[s] || s;

// ===================================================================== estadística
export function quantile(sorted, q) {
  if (!sorted.length) return NaN;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos), hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}
export function median(arr) {
  const a = arr.filter(isNum).sort((x, y) => x - y);
  return quantile(a, 0.5);
}
export function stats(arr) {
  const a = arr.filter(isNum).sort((x, y) => x - y);
  return { n: a.length, p25: quantile(a, 0.25), med: quantile(a, 0.5), p75: quantile(a, 0.75), p05: quantile(a, 0.05), p95: quantile(a, 0.95) };
}

// ===================================================================== color
// Rampas validadas (paleta de referencia del skill dataviz)
const BLUE = ["#cde2fb", "#9ec5f4", "#6da7ec", "#3987e5", "#256abf", "#184f95", "#0d366b"];
const ORANGE = ["#fde3d6", "#f9bd9f", "#f39468", "#eb6834", "#c94f1f", "#9c3a14", "#6e280c"];
const DIV_LIGHT = ["#184f95", "#3987e5", "#9ec5f4", "#e6e5e1", "#f4aaa9", "#e34948", "#a92a2a"];
const DIV_DARK = ["#5598e7", "#2f6fc0", "#1f416b", "#3a3a37", "#7a2a2a", "#c94343", "#f08787"];

const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = (r) => "#" + r.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
function interp(stops, t) {
  t = Math.max(0, Math.min(1, isNum(t) ? t : 0));
  const p = t * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(p));
  const a = hex2rgb(stops[i]), b = hex2rgb(stops[i + 1]);
  const f = p - i;
  return rgb2hex(a.map((v, k) => v + (b[k] - v) * f));
}
export const isDark = () => document.documentElement.dataset.theme === "dark";

/** Devuelve {color(v), stops, domain, kind} para una métrica */
export function makeScale(kind, domain) {
  const dark = isDark();
  let stops;
  if (kind === "div") stops = dark ? DIV_DARK : DIV_LIGHT;
  else if (kind === "orange") stops = dark ? [...ORANGE].reverse().slice(1) : ORANGE.slice(1);
  else stops = dark ? [...BLUE].reverse().slice(1) : BLUE.slice(1);
  const [lo, hi] = domain;
  let color;
  if (kind === "div") {
    // dominio simétrico alrededor de 0: [-m, +m]
    color = (v) => interp(stops, (v - lo) / (hi - lo || 1));
  } else {
    color = (v) => interp(stops, (v - lo) / (hi - lo || 1));
  }
  return { color, stops, domain, kind };
}
// Escala "semáforo" para el inversionista: 0 = conveniente (verde) … 1 = poco conveniente (rojo).
// Siempre va acompañada de palabras en leyenda y tooltips (no depende solo del color).
const GOOD_BAD = ["#138a43", "#4cb35a", "#a5d47e", "#f2e58f", "#f8b163", "#e8653f", "#c42b2b"];
const GB_RGB = GOOD_BAD.map(hex2rgb);
export function goodBad(t) {
  t = Math.max(0, Math.min(1, isNum(t) ? t : 0.5));
  const p = t * (GB_RGB.length - 1);
  const i = Math.min(GB_RGB.length - 2, Math.floor(p));
  const f = p - i, a = GB_RGB[i], b = GB_RGB[i + 1];
  return [0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * f));
}
export const goodBadCSS = (t) => rgb2hex(goodBad(t));
export const gradientCSS = (stops) => `linear-gradient(90deg, ${stops.join(",")})`;

// ===================================================================== ui helpers
export function debounce(fn, ms = 120) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}
const tt = () => document.getElementById("tooltip");
// La burbuja solo vive mientras el mouse está sobre el mapa o gráfico que la mostró.
let tipHost = null, muted = null;      // muted: dónde se hizo clic; no vuelve a salir hasta mover el mouse de ahí
export function showTip(html, x, y) {
  if (muted) return;
  tipHost = document.elementFromPoint(x, y)?.closest("#map, svg") || null;
  if (!tipHost) return hideTip();      // algo se abrió encima
  const el = tt();
  el.innerHTML = html;
  el.hidden = false;
  const r = el.getBoundingClientRect();
  let left = x + 14, top = y + 14;
  if (left + r.width > innerWidth - 8) left = x - r.width - 14;
  if (top + r.height > innerHeight - 8) top = y - r.height - 14;
  el.style.left = `${left}px`;
  el.style.top = `${top}px`;
}
export const hideTip = () => { tt().hidden = true; };
const away = (e) => { if (!tt().hidden && !(tipHost?.isConnected && tipHost.contains(e.target))) hideTip(); };
addEventListener("pointermove", (e) => {
  if (muted && Math.hypot(e.clientX - muted.x, e.clientY - muted.y) > 4) muted = null;
  away(e);
}, true);
addEventListener("pointerdown", (e) => { muted = { x: e.clientX, y: e.clientY }; hideTip(); }, true);
for (const ev of ["wheel", "keydown", "scroll"]) addEventListener(ev, hideTip, { capture: true, passive: true });
addEventListener("blur", hideTip);
document.addEventListener("mouseleave", hideTip);
export function tipRows(title, rows) {
  return `<div class="tt-title">${esc(title)}</div>` +
    rows.map(([k, v]) => `<div class="tt-row"><span>${esc(k)}</span><span>${v}</span></div>`).join("");
}
let toastT;
/** Aviso flotante. `action` opcional: { label, fn } agrega un botón. */
export function toast(msg, ms = 2600, action = null) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  if (action) {
    const b = document.createElement("button");
    b.className = "toast-btn";
    b.textContent = action.label;
    b.onclick = () => { el.hidden = true; action.fn(); };
    el.appendChild(b);
  }
  el.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => (el.hidden = true), ms);
}
export function store(key, val) {
  try {
    if (val === undefined) return JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify(val));
  } catch { return null; }
}
export function downloadCSV(filename, rows) {
  const cols = Object.keys(rows[0] || {});
  const escCell = (v) => {
    if (v == null) return "";
    const s = String(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = "﻿" + [cols.join(";"), ...rows.map((r) => cols.map((c) => escCell(r[c])).join(";"))].join("\n");
  if (window.RADAR_SAVE) return window.RADAR_SAVE(filename, csv).then((err) => err && toast(err, 5000));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
