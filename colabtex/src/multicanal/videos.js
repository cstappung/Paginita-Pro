/* Un video: cómo se ve en las listas y su propia página, con su historia. */
import { h, api, icon, num, numFull, signed, ago, dateTime, dateShort, toast, platformLabel, segment, PLATFORM } from './ui.js';
import { lineChart } from './chart.js';
import { videoAudience } from './audiencia.js';
import { clock, percent } from './retencion.js';
import { editDialog, PRIVACY } from './edicion.js';

export const METRIC = { views: 'Vistas', likes: 'Me gusta', comments: 'Comentarios', shares: 'Compartidos', interactions: 'Interacciones', followersDelta: 'Seguidores' };
export const PERIODS = [[1, '24 horas'], [7, '7 días'], [28, '28 días'], [90, '90 días']];
export const inPeriod = (days) => (days === 1 ? 'en 24 horas' : `en ${days} días`);

export function cover(v) {
  const plain = h(`span.thumb.c-${v.platform}`, icon(v.platform, 22));
  if (!v.thumb) return plain;
  const img = h('img.thumb', { src: v.thumb, alt: '', referrerPolicy: 'no-referrer', loading: 'lazy' });
  img.addEventListener('error', () => img.replaceWith(plain)); // las portadas de Instagram y TikTok vencen
  return img;
}
/** La página de un video. Si el servidor todavía no manda su canal, el enlace va a la red. */
export const target = (v, go) => (v.channel_id ? { href: go(`video/${v.channel_id}/${encodeURIComponent(v.id)}`) } : v.url ? { href: v.url, target: '_blank', rel: 'noreferrer' } : null);
export const name = (v) => v.title || 'Sin título';
/** Solo se avisa cuando no lo ve todo el mundo. */
const hidden = (v) => ['unlisted', 'private'].includes(v.privacy) && h('span.tag', PRIVACY[v.privacy]);

/** Una fila del panel: lo que ganó en el período y, debajo, el total. */
export function videoRow(v, go) {
  const to = target(v, go);
  const views = v.views == null ? h('span.muted.small', 'Sin dato') : v.gained == null ? h('strong', `${num(v.views)} vistas`) : [h('strong', signed(v.gained)), h('div.muted.small', `de ${num(v.views)} vistas`)];
  return h('div.item', cover(v), h('div.grow', to ? h('a', { ...to, translate: 'no' }, name(v)) : h('span', { translate: 'no' }, name(v)), platformLabel(v.platform)), h('div.num', views));
}
/** Un video con su portada, para mirar muchos de una vez. */
export function videoCard(v, go) {
  const to = target(v, go);
  return h(to ? 'a.ficha' : 'div.ficha', to ?? {}, h('div.tapa', cover(v), platformLabel(v.platform), hidden(v)), h('strong', { translate: 'no' }, name(v)),
    h('div.cifras', h('span', v.views == null ? 'Sin dato' : [h('b', num(v.views)), ' vistas']), v.likes != null && h('span', h('b', num(v.likes)), ' me gusta')),
    h('span.muted.small', { translate: 'no' }, [v.published_at && dateTime(v.published_at), v.channel].filter(Boolean).join(' · ')));
}

/** Lo que cuenta como un mismo video en varias redes, de la que más vistas tiene a la que menos. */
function siblings(video, others, go) {
  const rows = [video, ...others].sort((a, b) => (b.views ?? -1) - (a.views ?? -1));
  const max = Math.max(1, ...rows.map((v) => v.views ?? 0));
  return h('section.card', h('header', h('h2', 'El mismo video en cada red')), h('table.fichas', h('thead', h('tr', h('th', 'Red'), h('th', 'Vistas'), h('th.num', 'Me gusta'), h('th.num', 'Comentarios'), h('th.num', 'Reacciones cada 100 vistas'))),
    h('tbody', rows.map((v) => {
      const bar = h('i'); bar.style.width = `${((v.views ?? 0) / max) * 100}%`;
      const rate = v.views ? (((v.likes ?? 0) + (v.comments ?? 0) + (v.shares ?? 0)) / v.views) * 100 : null;
      return h('tr', h('td', v === video ? platformLabel(v.platform) : h('a', target(v, go), platformLabel(v.platform)), h('div.muted.small', { translate: 'no' }, v.channel)),
        h('td', h(`div.bar.c-${v.platform}`, h('span', v.views != null && bar), h('b', num(v.views)))),
        h('td.num', h('span.et', 'Me gusta'), num(v.likes)), h('td.num', h('span.et', 'Comentarios'), num(v.comments)), h('td.num', h('span.et', 'Cada 100 vistas'), rate == null ? '—' : rate.toFixed(1).replace('.', ',')));
    }))));
}

function readings(log, platform) {
  const keys = ['views', 'likes', 'comments', 'shares'].filter((k) => log.some((r) => r[k] != null));
  return h('section.card', h('header', h('h2', 'Cada vez que se leyeron los datos'), h('span.muted.small', log.length === 1 ? '1 lectura' : `${log.length} lecturas`)),
    h('div.scroll.alto', { tabIndex: 0 }, h('table', h('thead', h('tr', h('th', 'Momento'), h('th.num', 'Vistas nuevas'), keys.map((k) => h('th.num', METRIC[k])))),
      h('tbody', log.map((r) => h('tr', h('td', dateTime(r.at)), h('td.num', r.gained == null ? '—' : signed(r.gained)), keys.map((k) => h('td.num', numFull(r[k])))))))),
    h('p.muted.small.aparte', `Los totales son los que entrega ${PLATFORM[platform]}. Las vistas nuevas las calcula Multicanal.`));
}

/** Lo demás que la red cuenta de este video. Solo aparece lo que entregó. */
function details(v, x) {
  if (!x) return [];
  const facts = [
    x.pct != null && ['Retención media', percent(x.pct)], x.avg != null && ['Tiempo promedio', `${clock(x.avg)}${v.duration ? ` de ${clock(v.duration)}` : ''}`], x.skip != null && ['Se van antes de 3 segundos', percent(x.skip)],
    x.subs != null && ['Suscriptores que trajo', numFull(x.subs)], x.lost > 0 && ['Suscriptores que se fueron', numFull(x.lost)], x.minutes != null && ['Horas vistas', x.minutes < 600 ? (x.minutes / 60).toFixed(1).replace('.', ',') : num(Math.round(x.minutes / 60))],
    x.reach != null && ['Personas alcanzadas', numFull(x.reach)], x.saved != null && ['Guardados', numFull(x.saved)], x.engaged != null && ['Vistas con interés', numFull(x.engaged)],
  ].filter(Boolean);
  return facts.length ? [h('section.card', h('dl.datos', facts.map(([k, n]) => h('div', h('dt', k), h('dd', n)))), v.platform === 'youtube' && h('p.muted.small.aparte', 'Desde que se publicó, según YouTube, que tarda 2 o 3 días en contarlo. «Vistas con interés» son las que pasaron del primer instante.'))] : [];
}

export async function videoView({ channel, id, state, go, connect, redo }) {
  let days = 7; let metric = 'views'; let mode = 'gain'; let by = ''; let d;
  const place = `/api/videos/${channel}/${encodeURIComponent(id)}`;
  const box = h('div.stack');
  const log = h('div.despues'); // la lista de lecturas va al final: es larga
  const load = async () => { d = await api('GET', `${place}?${new URLSearchParams({ days, por: by })}`); };
  const again = async () => { box.classList.add('fade'); try { await load(); draw(); } catch (e) { toast(e.message, true); } box.classList.remove('fade'); };
  const draw = () => {
    const { video: v, others, history: x } = d;
    const has = ['views', 'likes', 'comments', 'shares'].filter((k) => v[k] != null || x.total[k].some((n) => n != null));
    if (!has.includes(metric)) metric = has[0] ?? 'views';
    const won = (k) => { const list = x.gain[k].filter((n) => n != null); return list.length ? list.reduce((a, b) => a + b, 0) : null; };
    const tile = (k) => h('div.tile', h('div.muted.small', METRIC[k]), h('div.v', num(v[k])), h('div.pie', won(k) == null ? h('span.muted.small', 'Total') : h('span.small', h(`span${won(k) ? '.up' : '.muted'}`, signed(won(k))), h('span.muted', ` ${inPeriod(days)}`))));
    // El gráfico parte con el video: antes de publicarse no hay nada que mostrar.
    const first = Math.max(0, Math.min(x.keys.length - 2, x.total.views.findIndex((n, i) => ['views', 'likes', 'comments'].some((k) => x.total[k][i] != null))));
    const values = x[mode][metric].slice(first);
    const drawn = values.some((n) => n != null);
    const each = x.unit === 'hora' ? 'por hora' : 'por día';
    const choose = [7, 28].includes(days) && Date.now() - v.published_at > 7 * 86_400_000; // uno de esta semana siempre se ve por hora
    box.replaceChildren(
      h('section.tiles.justas', { 'aria-label': 'Totales' }, has.map(tile)),
      ...details(v, d.detail),
      h('section.card', h('header', h('h2', mode === 'gain' ? `${METRIC[metric]} ${each}` : `Total de ${METRIC[metric].toLowerCase()}`),
        h('div.row', segment('Qué ver', has.map((k) => [k, METRIC[k]]), metric, (k) => { metric = k; draw(); }), segment('Cómo contarlo', [['gain', each[0].toUpperCase() + each.slice(1)], ['total', 'Total']], mode, (m) => { mode = m; draw(); }), choose && segment('Detalle', [['hora', 'Hora'], ['dia', 'Día']], x.unit, (u) => { by = u; again(); }))),
      drawn ? lineChart({ keys: x.keys.slice(first), unit: x.unit, what: METRIC[metric], total: mode === 'total', series: [{ platform: v.platform, values, est: x.est.slice(first) }] })
        : h('p.muted', x.since ? 'Todavía no hay lecturas en este período.' : 'Todavía no hay lecturas de este video. La primera se guarda al actualizar los datos.'),
      h('div.avisos', x.since && h('p.muted.small', `Multicanal lee los totales de ${PLATFORM[v.platform]} y calcula cuánto creció entre una lectura y la siguiente. Mide este canal desde el ${dateTime(x.since)}.`),
        drawn && x.est.some(Boolean) && h('p.muted.small', 'La línea punteada es una estimación: ahí pasó más tiempo entre dos lecturas.'))),
      ...(others.length ? [siblings(v, others, go)] : []));
    log.replaceChildren(...(x.log.length ? [readings(x.log, v.platform)] : []));
  };
  await load();
  draw();
  const v = d.video;
  const reads = state.channels.find((c) => c.id === channel)?.comments?.how;
  return h('div', h('a.volver', { href: go('publicaciones') }, 'Publicaciones'),
    h('div.titular', cover(v), h('div.stack.tight', h('h1', { translate: 'no' }, name(v)), h('div.row', platformLabel(v.platform), hidden(v), h('span.muted.small', { translate: 'no' }, v.channel), v.published_at && h('span.muted.small', `Publicado el ${dateTime(v.published_at)}`)),
      h('div.row', h('button.btn', { type: 'button', onclick: () => editDialog({ channel, video: v, connect, done: redo }) }, 'Editar'), v.url && h('a.btn', { href: v.url, target: '_blank', rel: 'noreferrer' }, `Abrir en ${PLATFORM[v.platform]}`), reads && h('a.btn', { href: go(`comentarios?video=${encodeURIComponent(v.id)}`) }, 'Ver comentarios')))),
    h('div.filters', segment('Período', PERIODS, days, (n) => { days = n; again(); }), d.history.read && h('span.muted.small', `Actualizado ${ago(d.history.read)}`)), box, h('div.despues', videoAudience({ channel, video: v })), log);
}
