/* Piezas de pantalla de Multicanal. Notas: docs/claude/multicanal.md. */
import { api } from './api.js';
export { api };

/** Crea un elemento: h('div.card', { onclick }, hijos…). El texto siempre entra como texto, nunca como HTML. */
export function h(spec, props, ...children) {
  const [tag, ...classes] = spec.split('.');
  const el = document.createElement(tag || 'div');
  if (classes.length) el.className = classes.join(' ');
  if (props instanceof Node || typeof props !== 'object' || Array.isArray(props) || props === null) { children.unshift(props); props = {}; }
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'translate') el.setAttribute(k, v); // como propiedad es un sí o no: 'no' lo encendería
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && !['list', 'form'].includes(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...children.flat(3).filter((c) => c != null && c !== false));
  return el;
}
export function svg(tag, attrs, ...children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs ?? {})) el.setAttribute(k, v);
  el.append(...children.flat());
  return el;
}

const PATHS = {
  cerrar: 'M4 4l8 8M12 4l-8 8', sol: 'M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6M8 1v1.300M8 13.700V15M1 8h1.300M13.700 8H15M3 3l.900.900M12.100 12.100l.900.900M3 13l.900-.900M12.100 3.900 13 3', luna: 'M13.500 9.800A6 6 0 0 1 6.200 2.500a6 6 0 1 0 7.300 7.300', mas: 'M3.500 8v.010M8 8v.010M12.500 8v.010', cambiar: 'M2.500 5.500h10M10 3l2.500 2.500L10 8M13.500 10.500h-10M6 8l-2.500 2.500L6 13',
  actualizar: 'M13 8a5 5 0 1 1-1.500-3.600M13 2v3h-3', comentarios: 'M2.500 3.500h11v7.500H7.500L4.500 13.500V11h-2z', ajustes: 'M2 4.500h6.500M12 4.500h2M8.500 4.500a1.750 1.750 0 1 0 3.500 0 1.750 1.750 0 0 0-3.500 0M2 11.500h2M7.500 11.500H14M4 11.500a1.750 1.750 0 1 0 3.500 0 1.750 1.750 0 0 0-3.500 0',
  panel: 'M3 13V8M8 13V3M13 13V6', publicar: 'M8 11V2.5M4.5 6 8 2.5 11.5 6M2.5 11v2.5h11V11', publicaciones: 'M2.5 4h11M2.5 8h11M2.5 12h7',
  canales: 'M2 4.5h12v8H2zM5.5 1.5 8 4.5l2.5-3', grupos: 'M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z', personas: 'M8.300 5a2.300 2.300 0 1 1-4.600 0 2.300 2.300 0 0 1 4.600 0M1.800 13q0-4 4.200-4t4.200 4M10.500 2.900a2.300 2.300 0 0 1 0 4.200M12 9.400q2.200.800 2.200 3.600', conexiones: 'M6.5 9.5l3-3M7 4.5l1.5-1.5a3 3 0 0 1 4.5 4.5L11.5 9M9 11.5 7.5 13A3 3 0 0 1 3 8.500L4.500 7',
  youtube: 'M2 4.500q0-1.500 1.500-1.500h9q1.500 0 1.500 1.500v7q0 1.500-1.500 1.500h-9Q2 13 2 11.500zM6.800 6v4l3.300-2z', tiktok: 'M9 2v8.500a2.500 2.500 0 1 1-2.500-2.500M9 2q.500 3.500 4 3.800', instagram: 'M2 5q0-3 3-3h6q3 0 3 3v6q0 3-3 3H5q-3 0-3-3zM10.500 8a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0M11.600 4.400v.01',
  facebook: 'M2 5q0-3 3-3h6q3 0 3 3v6q0 3-3 3H5q-3 0-3-3zM8.500 14V7.500q0-2 2.200-1.900M6.500 9h4',
};
export const icon = (name, size = 16) => svg('svg', { viewBox: '0 0 16 16', width: size, height: size, 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg('path', { d: PATHS[name] }));

export const PLATFORM = { youtube: 'YouTube', tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook' };
export const platformLabel = (p, extra) => h(`span.pf.c-${p}`, icon(p, 15), PLATFORM[p] + (extra ? ` · ${extra}` : ''));

const compact = new Intl.NumberFormat('es-CL', { notation: 'compact', maximumFractionDigits: 1 });
const full = new Intl.NumberFormat('es-CL');
export const num = (n) => (n == null ? '—' : Math.abs(n) < 10_000 ? full.format(n) : compact.format(n));
export const numFull = (n) => (n == null ? '—' : full.format(n));
export const signed = (n) => (n == null ? '—' : (n > 0 ? '+' : n < 0 ? '−' : '') + num(Math.abs(n)));
export const dateShort = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' });
export const dateTime = (ms) => new Date(ms).toLocaleString('es-CL', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false });

const AGO = new Intl.RelativeTimeFormat('es-CL', { numeric: 'auto' });
export function ago(ms) {
  const min = Math.round((Date.now() - ms) / 60_000);
  return min < 1 ? 'hace un momento' : min < 60 ? AGO.format(-min, 'minute') : min < 1440 ? AGO.format(-Math.round(min / 60), 'hour') : AGO.format(-Math.round(min / 1440), 'day');
}
/** La franja: un tramo por red, del ancho de lo que pesa. Es solo un apoyo visual: la cifra siempre va escrita al lado. */
export function ribbon(parts) {
  const shown = parts.filter(([, n]) => n > 0);
  return h(`div.franja${shown.length ? '' : '.nada'}`, { 'aria-hidden': 'true' }, (shown.length ? shown : [['', 1]]).map(([p, n]) => { const i = h(p ? `i.c-${p}` : 'i'); i.style.flexGrow = n; return i; }));
}
export const allNetworks = () => ribbon(Object.keys(PLATFORM).map((p) => [p, 1]));

/** `own`: puede traer nombres de personas o canales, así que no se manda a traducir. */
export function toast(message, own) {
  const t = h('div.toast', { translate: own && 'no' }, message);
  document.getElementById('toasts').append(t);
  setTimeout(() => t.remove(), 6000);
}
/** Opciones a la vista, de las que se elige una. `options`: [[valor, texto]…] */
export function segment(label, options, value, pick) {
  const box = h('div.seg', { role: 'group', 'aria-label': label });
  const buttons = options.map(([v, text]) => h('button', { type: 'button', 'aria-pressed': String(v === value), onclick: () => { buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(options[i][0] === v))); pick(v); } }, text));
  box.append(...buttons);
  return box;
}
/** Ejecuta una acción con el botón bloqueado y muestra el error si falla. */
export const action = (fn) => async (event) => {
  const b = event.currentTarget;
  b.disabled = true;
  try { await fn(event); } catch (e) { toast(e.message, true); } finally { b.disabled = false; }
};
export function confirmDialog(title, text, label, name) {
  return new Promise((resolve) => {
    const d = h('dialog', { onclose: () => { resolve(d.returnValue === 'yes'); d.remove(); } },
      h('div.stack', h('h2', title), name && h('strong', { translate: 'no' }, name), h('p.muted', text), h('div.row', h('button.btn', { onclick: () => d.close() }, 'Cancelar'), h('button.btn.danger', { onclick: () => d.close('yes') }, label))));
    document.body.append(d);
    d.showModal();
  });
}
export function avatar(c) {
  const initials = h('span.avatar', { 'aria-hidden': 'true', translate: 'no' }, String(c.name).split(/\s+/).filter((w) => w.length > 2 || c.name.length < 4).slice(0, 2).map((w) => w[0]).join('').toUpperCase());
  if (!c.avatar) return initials;
  const img = h('img.avatar', { src: c.avatar, alt: '', referrerPolicy: 'no-referrer' });
  img.addEventListener('error', () => img.replaceWith(initials));
  return img;
}
export const who = (c) => h('div.who', { translate: 'no' }, avatar(c), h('div', h('strong', c.name), platformLabel(c.platform, c.handle)));
