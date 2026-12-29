/* El gráfico de vistas por día. */
import { h, svg, num, numFull, dateShort, PLATFORM } from './ui.js';

const HEIGHT = 280;
const M = { top: 12, right: 14, bottom: 26, left: 52 };

function ticks(max) {
  const raw = Math.max(max, 1) / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(1, [1, 2, 2.5, 5, 10].find((s) => s * mag >= raw) * mag);
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step);
}

/** La cifra de un día; «≈» si es una estimación. */
const about = (s, i) => (s.est?.[i] && s.values[i] ? '≈ ' : '') + numFull(s.values[i]);

/** Líneas de vistas diarias, una por plataforma, con lectura al pasar el mouse o con las flechas. */
export function lineChart({ dates, series }) {
  const plot = h('div.plot');
  const tip = h('div.tip', { hidden: true });
  let index = null;
  const draw = () => {
    const width = plot.clientWidth;
    if (!width) return;
    const ys = ticks(Math.max(...series.flatMap((s) => s.values.map((v) => v ?? 0))));
    const top = ys.at(-1) || 1;
    const x = (i) => M.left + (i / Math.max(1, dates.length - 1)) * (width - M.left - M.right);
    const y = (v) => HEIGHT - M.bottom - (v / top) * (HEIGHT - M.top - M.bottom);
    const every = Math.ceil(dates.length / Math.max(2, Math.floor((width - M.left) / 90)));
    const root = svg('svg', { viewBox: `0 0 ${width} ${HEIGHT}`, tabindex: 0, role: 'img', 'aria-label': `Vistas diarias por plataforma, del ${dateShort(dates[0])} al ${dateShort(dates.at(-1))}. Usa las flechas para recorrer los días.` });
    for (const v of ys) {
      const label = svg('text', { x: M.left - 10, y: y(v) + 4, 'text-anchor': 'end' }); label.textContent = num(v);
      root.append(svg('line', { class: v ? 'grid' : 'base', x1: M.left, x2: width - M.right, y1: y(v), y2: y(v) }), label);
    }
    dates.forEach((d, i) => {
      if (i % every || (i && x(i) > width - 74)) return;
      const label = svg('text', { x: x(i), y: HEIGHT - 6, 'text-anchor': i ? 'middle' : 'start' }); label.textContent = dateShort(d);
      root.append(label);
    });
    const today = svg('text', { class: 'hoy', x: width - M.right, y: HEIGHT - 6, 'text-anchor': 'end' }); today.textContent = 'Hoy';
    root.append(today);
    for (const s of series) {
      // El relleno solo cuando hay una red: con varias, los colores se mezclarían.
      const known = s.values.flatMap((v, i) => (v == null ? [] : [i]));
      if (series.length === 1 && known.length > 1) root.append(svg('path', { class: `area c-${s.platform}`, d: `M${x(known[0]).toFixed(1)} ${y(0)}${known.map((i) => `L${x(i).toFixed(1)} ${y(s.values[i]).toFixed(1)}`).join('')}L${x(known.at(-1)).toFixed(1)} ${y(0)}Z` }));
      // El tramo que llega a un día estimado, o que sale de él, va punteado.
      const paths = { line: '', 'line.est': '' };
      s.values.forEach((v, i) => {
        if (!i || v == null || s.values[i - 1] == null) return;
        paths[s.est?.[i] || s.est?.[i - 1] ? 'line.est' : 'line'] += `M${x(i - 1).toFixed(1)} ${y(s.values[i - 1]).toFixed(1)}L${x(i).toFixed(1)} ${y(v).toFixed(1)}`;
      });
      for (const [cls, d] of Object.entries(paths)) if (d) root.append(svg('path', { class: `${cls.replace('.', ' ')} c-${s.platform}`, d }));
      s.values.forEach((v, i) => { if (v != null && s.values[i - 1] == null && s.values[i + 1] == null) root.append(svg('circle', { class: `dot c-${s.platform}`, r: 4, cx: x(i), cy: y(v) })); });
    }
    const focus = svg('g');
    root.append(focus);
    const show = (i) => {
      index = i;
      focus.replaceChildren();
      tip.hidden = i == null;
      if (i == null) return;
      focus.append(svg('line', { class: 'cross', x1: x(i), x2: x(i), y1: M.top, y2: HEIGHT - M.bottom }));
      for (const s of series) if (s.values[i] != null) focus.append(svg('circle', { class: `dot c-${s.platform}`, r: 5, cx: x(i), cy: y(s.values[i]) }));
      tip.replaceChildren(h('span.muted', dateShort(dates[i])), ...series.map((s) => h(`div.c-${s.platform}`, h('i'), h('b', about(s, i)), h('span.muted', PLATFORM[s.platform]))));
      const w = tip.offsetWidth;
      tip.style.left = `${x(i) + 14 + w > width ? x(i) - w - 14 : x(i) + 14}px`;
    };
    root.addEventListener('pointermove', (e) => {
      const px = e.clientX - root.getBoundingClientRect().left;
      show(Math.min(dates.length - 1, Math.max(0, Math.round(((px - M.left) / (width - M.left - M.right)) * (dates.length - 1)))));
    });
    root.addEventListener('pointerleave', () => show(null));
    root.addEventListener('blur', () => show(null));
    root.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      show(Math.min(dates.length - 1, Math.max(0, (index ?? (step > 0 ? -1 : dates.length)) + step)));
    });
    tip.hidden = true;
    plot.replaceChildren(root, tip);
  };
  let last = 0;
  new ResizeObserver(() => { if (plot.clientWidth !== last) { last = plot.clientWidth; draw(); } }).observe(plot);
  return h('div.stack.tight', plot, h('details', h('summary', 'Ver como tabla'), h('div.scroll', { tabIndex: 0 }, h('table',
    h('thead', h('tr', h('th', 'Día'), series.map((s) => h('th.num', PLATFORM[s.platform])))),
    h('tbody', dates.map((d, i) => h('tr', h('td', dateShort(d)), series.map((s) => h('td.num', about(s, i))))).reverse())))));
}
