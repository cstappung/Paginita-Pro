/* Los gráficos de Multicanal: la línea en el tiempo y el mapa de horas. El color solo dice qué red es. */
import { h, svg, num, numFull, dateShort, PLATFORM } from './ui.js';

const HEIGHT = 280;
const M = { top: 12, right: 14, bottom: 26, left: 52 };

function ticks(min, max) {
  const raw = Math.max(max - min, 1) / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(1, [1, 2, 2.5, 5, 10].find((s) => s * mag >= raw) * mag);
  const from = Math.floor(min / step);
  return Array.from({ length: Math.max(1, Math.ceil(max / step) - from) + 1 }, (_, i) => (from + i) * step);
}

const time = (ms) => new Date(ms).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hour12: false });
const hour = (ms) => `${String(new Date(ms).getHours()).padStart(2, '0')}:00`;
const dayOf = (ms) => new Date(ms).toLocaleDateString('es-CL', { day: 'numeric', month: 'short' });
/** Cómo se escribe cada tramo: una fecha si es un día, un momento si es una hora. */
const NAMES = {
  dia: { every: 'por día', head: 'Día', now: 'Hoy', long: dateShort },
  min: { every: 'cada 5 minutos', head: 'Momento', now: 'Ahora', long: (ms) => time(ms) },
  punto: { every: 'en cada momento', head: 'Momento', now: 'Final', long: (x) => x },
  hora: { every: 'por hora', head: 'Hora', now: 'Ahora', long: (ms) => `${new Date(ms).toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' })}, ${hour(ms)}` },
};
/** Los textos del eje: con más de dos días por hora, solo el comienzo de cada día. */
function axis(keys, unit, room) {
  const all = unit === 'punto' ? keys.map((k, i) => [i, k]) : unit === 'min' ? keys.map((k, i) => [i, time(k)]) : unit === 'dia' ? keys.map((k, i) => [i, dateShort(k)])
    : keys.length > 48 ? keys.flatMap((k, i) => (new Date(k).getHours() === 0 ? [[i, dayOf(k)]] : [])) : keys.map((k, i) => [i, hour(k)]);
  const every = Math.ceil(all.length / Math.max(2, room));
  return all.filter((_, i) => i % every === 0);
}

/** La cifra de un tramo; «≈» si es una estimación. */
const about = (s, i, format = numFull) => (s.est?.[i] && s.values[i] ? '≈ ' : '') + (s.values[i] == null ? '—' : format(s.values[i]));

/**
 * Una línea por red, con lectura al pasar el mouse o con las flechas.
 * `keys`: los tramos (fechas o momentos) · `what`: qué se mide · `total`: son contadores, que no parten de cero · `format`: cómo se escribe
 * la cifra, si no es una cantidad.
 */
export function lineChart({ keys, unit = 'dia', series, what = 'Vistas', total = false, format }) {
  const words = NAMES[unit];
  const plot = h('div.plot');
  const tip = h('div.tip', { hidden: true });
  let index = null;
  const draw = () => {
    const width = plot.clientWidth;
    if (!width) return;
    const all = series.flatMap((s) => s.values.filter((v) => v != null));
    const ys = ticks(total && all.length ? Math.min(...all) : Math.min(0, ...all), Math.max(0, ...all));
    const [low, top] = [ys[0], ys.at(-1) || 1];
    const x = (i) => M.left + (i / Math.max(1, keys.length - 1)) * (width - M.left - M.right);
    const y = (v) => HEIGHT - M.bottom - ((v - low) / (top - low || 1)) * (HEIGHT - M.top - M.bottom);
    const root = svg('svg', { viewBox: `0 0 ${width} ${HEIGHT}`, tabindex: 0, role: 'img', 'aria-label': `${what} ${words.every}, desde ${words.long(keys[0])} hasta ${words.long(keys.at(-1))}. Usa las flechas para recorrer el gráfico.` });
    ys.forEach((v, i) => {
      const label = svg('text', { x: M.left - 10, y: y(v) + 4, 'text-anchor': 'end' }); label.textContent = (format ?? num)(v);
      root.append(svg('line', { class: i ? 'grid' : 'base', x1: M.left, x2: width - M.right, y1: y(v), y2: y(v) }), label);
    });
    for (const [i, text] of axis(keys, unit, Math.floor((width - M.left) / 90))) {
      if (i && x(i) > width - 88) continue; // ahí va «Hoy»
      const label = svg('text', { x: x(i), y: HEIGHT - 6, 'text-anchor': i ? 'middle' : 'start' }); label.textContent = text;
      root.append(label);
    }
    const today = svg('text', { class: 'hoy', x: width - M.right, y: HEIGHT - 6, 'text-anchor': 'end' }); today.textContent = words.now;
    root.append(today);
    for (const s of series) {
      // El relleno solo cuando hay una red y se parte de cero: con varias, los colores se mezclarían.
      const known = s.values.flatMap((v, i) => (v == null ? [] : [i]));
      if (series.length === 1 && !total && known.length > 1) root.append(svg('path', { class: `area c-${s.platform}`, d: `M${x(known[0]).toFixed(1)} ${y(0)}${known.map((i) => `L${x(i).toFixed(1)} ${y(s.values[i]).toFixed(1)}`).join('')}L${x(known.at(-1)).toFixed(1)} ${y(0)}Z` }));
      // El tramo que llega a un punto estimado, o que sale de él, va punteado.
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
      tip.replaceChildren(h('span.muted', words.long(keys[i])), ...series.map((s) => h(`div.c-${s.platform}`, h('i'), h('b', about(s, i, format)), h('span.muted', series.length > 1 ? PLATFORM[s.platform] : what.toLowerCase()))));
      const w = tip.offsetWidth;
      tip.style.left = `${Math.max(0, x(i) + 14 + w > width ? x(i) - w - 14 : x(i) + 14)}px`;
    };
    root.addEventListener('pointermove', (e) => {
      const px = e.clientX - root.getBoundingClientRect().left;
      show(Math.min(keys.length - 1, Math.max(0, Math.round(((px - M.left) / (width - M.left - M.right)) * (keys.length - 1)))));
    });
    root.addEventListener('pointerleave', () => show(null));
    root.addEventListener('blur', () => show(null));
    root.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      show(Math.min(keys.length - 1, Math.max(0, (index ?? (step > 0 ? -1 : keys.length)) + step)));
    });
    tip.hidden = true;
    plot.replaceChildren(root, tip);
  };
  let last = 0;
  new ResizeObserver(() => { if (plot.clientWidth !== last) { last = plot.clientWidth; draw(); } }).observe(plot);
  return h('div.stack.tight', plot, h('details', h('summary', 'Ver como tabla'), h('div.scroll', { tabIndex: 0 }, h('table',
    h('thead', h('tr', h('th', words.head), series.map((s) => h('th.num', series.length > 1 ? PLATFORM[s.platform] : what)))),
    h('tbody', keys.map((k, i) => h('tr', h('td', words.long(k)), series.map((s) => h('td.num', about(s, i, format))))).reverse())))));
}

export const WEEK = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const ROWS = [1, 2, 3, 4, 5, 6, 0];
/** Vistas por hora de cada día de la semana. Un solo tono, más fuerte cuantas más vistas; los días siempre de lunes a domingo. */
export function hourMap(grid, best) {
  const max = Math.max(1, ...grid.flat());
  const top = new Set(best.map((b) => `${b.day}-${b.hour}`));
  const read = h('p.muted.small.lectura', { 'aria-hidden': 'true' }, matchMedia('(pointer: coarse)').matches ? 'Toca una hora para ver sus vistas.' : 'Pasa por una hora para ver sus vistas.');
  const text = (d, hr) => `${WEEK[d]} a las ${hr}:00: ${num(Math.round(grid[d][hr]))} vistas por hora`;
  const cells = ROWS.flatMap((d) => [h('span.dia', WEEK[d].slice(0, 2)), ...grid[d].map((v, hr) => {
    const cell = h(`i${top.has(`${d}-${hr}`) ? '.top' : ''}`, { title: text(d, hr), onpointerenter: () => { read.textContent = text(d, hr); } });
    cell.style.setProperty('--p', `${Math.round((v / max) * 100)}%`);
    return cell;
  })]);
  return h('div.stack.tight', h('div.horas', { role: 'img', 'aria-label': `Vistas por hora de cada día de la semana. Lo más alto: ${best.map((b) => text(b.day, b.hour)).join('; ')}.` },
    cells, h('span'), Array.from({ length: 24 }, (_, i) => h('span.eje', i % 6 === 0 ? `${i}h` : ''))),
  h('div.row.escala', read, h('span.muted.small', 'Menos', h('i.degrade', { 'aria-hidden': 'true' }), 'Más')),
  h('details', h('summary', 'Ver como tabla'), h('div.scroll', { tabIndex: 0 }, h('table', h('thead', h('tr', h('th', 'Hora'), ROWS.map((d) => h('th.num', WEEK[d].slice(0, 3))))),
    h('tbody', Array.from({ length: 24 }, (_, i) => h('tr', h('td', `${i}:00`), ROWS.map((d) => h('td.num', num(Math.round(grid[d][i]))))))))))) ;
}
