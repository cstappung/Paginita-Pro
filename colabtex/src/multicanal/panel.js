/* El panel: cuánto creció cada red, con las cifras que calcula Multicanal. */
import { h, api, icon, ago, ribbon, num, signed, dateShort, dateTime, toast, action, who, platformLabel, segment, PLATFORM } from './ui.js';
import { lineChart, hourMap, WEEK } from './chart.js';
import { videoRow, METRIC, periods, inPeriod } from './videos.js';
import { trendCard } from './destacados.js';
import { channelAudience } from './audiencia.js';

const LIVE = 5 * 60_000; const FAST = 90_000; // con el panel a la vista, las cifras se ponen al día solas
let metric = 'views';

/** `sync`: lee los datos de las redes ahora mismo. `live(fn, ms)`: vuelve a llamar mientras esta pantalla siga abierta. */
export async function panelView({ state, go, filters, sync, live }) {
  const body = h('div.stack'); const read = h('span.muted.small'); const hours = h('section.card', { hidden: true });
  const trend = trendCard({ go });
  const fast = state.ajustes?.every > 0 && state.ajustes.every < 1;
  if (!fast && filters.days < 1) filters.days = 1;
  let shown = ''; let people = null; let peopleOf = '';
  const load = async () => {
    const d = await api('GET', `/api/dashboard?${new URLSearchParams(filters)}`);
    const last = Math.max(d.live ?? 0, ...d.channels.map((c) => c.last_sync ?? 0));
    read.textContent = last ? `Actualizado ${ago(last)}` : '';
    const now = JSON.stringify(d);
    const ids = d.channels.map((c) => c.id).join();
    if (ids !== peopleOf) { peopleOf = ids; people = channelAudience(d.channels); }
    if (now !== shown) { shown = now; body.replaceChildren(...[dashboard(d, go, { trend: trend.el, by: (u) => { filters.por = u; again(); } }), people, hours].filter(Boolean)); } // si nada cambió, no se cierra lo que la persona tenía abierto
  };
  const again = async () => { body.classList.add('fade'); try { await Promise.all([load(), loadHours(), loadTrend()]); } catch (e) { toast(e.message, true); } body.classList.remove('fade'); };
  const rest = () => ({ marca: filters.marca, platform: filters.platform });
  const loadTrend = () => trend.load(rest()).catch(() => { trend.el.hidden = true; });
  const loadHours = async () => {
    try { const r = await api('GET', `/api/mejor-hora?${new URLSearchParams(rest())}`); if (JSON.stringify(r) !== hours.dataset.r) { drawHours(hours, r, go); hours.dataset.r = JSON.stringify(r); } } catch { hours.hidden = true; } // es un extra: sin él, el panel sigue
  };
  if (!state.marcas.some((g) => g.id === filters.marca)) filters.marca = '';
  const pick = (key, label, options) => h('select', { 'aria-label': label, onchange: (e) => { filters[key] = e.target.value; again(); } }, options.map(([v, t]) => h('option', { value: v, translate: key === 'marca' && v && 'no', selected: filters[key] === v }, t)));
  await Promise.all([load(), loadHours(), loadTrend()]);
  live(() => (document.hidden ? null : Promise.all([load(), loadHours(), loadTrend()])), fast ? FAST : LIVE);
  const every = state.ajustes?.every;
  return h('div', h('div.head', h('div.stack.tight', h('h1', 'Panel'), h('p.muted.small', read, every != null && [' · ', h('a', { href: go('ajustes') }, fast ? 'Se actualiza cada 3 minutos' : every ? `Se actualiza cada ${every === 1 ? 'hora' : `${every} horas`}` : 'Se actualiza solo a mano')])),
    h('button.btn', { onclick: action(sync) }, icon('actualizar'), 'Actualizar datos')),
  h('div.filters', segment('Período', periods(state), filters.days, (n) => { filters.days = n; again(); }), pick('marca', 'Marca', [['', 'Todas las marcas'], ...state.marcas.map((g) => [g.id, g.name])]), pick('platform', 'Plataforma', [['', 'Todas las redes'], ...Object.entries(PLATFORM)])),
  body);
}

const lately = (days) => (days < 1 ? 'Últimas 3 horas' : days === 1 ? 'Últimas 24 horas' : `Últimos ${days} días`);
function change(m, days) {
  if (m.value == null) return h('span.muted.small', 'Aún sin datos');
  if (days <= 1) return h('span.muted.small', lately(days));
  if (m.change == null) return h('span.muted.small', `Últimos ${days} días`);
  const pct = Math.round(m.change * 100);
  return h('span.small', h(`span.${pct > 0 ? 'up' : pct < 0 ? 'down' : 'muted'}`, pct > 0 ? `▲ ${pct} %` : pct < 0 ? `▼ ${-pct} %` : 'Sin cambios'), h('span.muted', ` vs. ${days} días antes`));
}

/** De dónde sale cada tramo del gráfico. Las cifras propias no se presentan como si las entregara la red. */
function notes(d, series) {
  const dotted = series.some((s) => s.est.some((e, i) => e && s.values[i] != null));
  const own = d.measured && `Multicanal lee los totales de cada video y calcula cuánto crecieron entre una lectura y la siguiente; no son cifras de YouTube ni de las otras redes. Mide desde el ${dateTime(d.measured)}.`;
  return [
    own, own && unitOf(d) === 'dia' && new Date(d.measured) > new Date(`${d.from}T00:00:00`) && 'Los días anteriores vienen de las cifras diarias de cada red.',
    d.partial && 'En los canales con más videos de los que alcanzamos a leer, el total del día puede ser algo mayor.',
    ...(own ? [] : Object.entries(d.since).map(([p, day]) => `${PLATFORM[p]} no entrega el historial de vistas por día: las contamos desde el ${dateShort(day)}.`)),
    dotted && 'La línea punteada marca lo estimado.',
  ].filter(Boolean).map((t) => h('p.muted.small', t));
}
const unitOf = (d) => d.unit ?? 'dia';
const missing = (v, show) => (v == null ? h('span.muted.small', 'Sin dato') : show(v));

function chartCard(d, by) {
  const metrics = d.metrics ?? { views: d.series }; // `metrics` no viene de un servidor anterior
  const names = ['views', 'followersDelta', 'interactions', 'likes', 'comments', 'shares'].filter((k) => metrics[k]?.length);
  const card = h('section.card');
  const draw = () => {
    const key = names.includes(metric) ? metric : 'views';
    const series = metrics[key];
    const unit = d.unit ?? 'dia';
    // Por hora solo hay datos desde que Multicanal mide: lo anterior sería un gráfico vacío.
    const first = unit === 'dia' ? 0 : Math.max(0, Math.min(d.dates.length - 12, ...series.map((s) => s.values.findIndex((v) => v != null)).filter((i) => i >= 0)));
    const cut = series.map((s) => ({ ...s, values: s.values.slice(first), est: s.est.slice(first) }));
    card.replaceChildren(h('header', h('h2', `${METRIC[key]} ${{ hora: 'por hora', min: 'cada 5 minutos' }[unit] ?? 'por día'}`), [7, 28].includes(d.days) && segment('Detalle', [['hora', 'Por hora'], ['dia', 'Por día']], unit, by)),
      ...(names.length > 1 ? [h('div.medidas', segment('Qué ver', names.map((k) => [k, METRIC[k]]), key, (k) => { metric = k; draw(); }))] : []),
      ...(series.length > 1 ? [h('div.legend', series.map((s) => h(`span.c-${s.platform}`, h('i'), PLATFORM[s.platform])))] : series[0] ? [h('div.legend', platformLabel(series[0].platform))] : []),
      series.length ? lineChart({ keys: d.dates.slice(first), unit, series: cut, what: METRIC[key] }) : h('p.muted', unit !== 'dia' ? 'Todavía no hay lecturas de este período. Se guarda una cada vez que se actualizan los datos.' : 'Todavía no hay vistas por día. Pulsa «Actualizar datos» para leerlas ahora.'),
      h('div.avisos', notes(d, series)));
  };
  draw();
  return card;
}

function dashboard(d, go, { trend, by }) {
  if (!d.channels.length) return h('section.card.empty', h('h2', 'No hay canales con estos filtros'), h('p.muted', 'Prueba con otra marca u otra plataforma.'));
  const tile = (label, value, foot, extra) => h('div.tile', h('div.muted.small', label), h('div.v', num(value)), h('div.pie', foot), extra);
  const share = (key) => ribbon(Object.keys(PLATFORM).map((p) => [p, d.channels.filter((c) => c.platform === p).reduce((n, c) => n + (c[key] ?? 0), 0)]));
  const g = d.followers.gained;
  const max = Math.max(1, ...d.channels.map((c) => c.views ?? 0));
  return h('div.stack',
    h('section.tiles', { 'aria-label': 'Resumen' },
      tile('Seguidores', d.followers.value, g == null ? h('span.muted.small', 'Total actual') : h('span.small', h(`span.${g > 0 ? 'up' : g < 0 ? 'down' : 'muted'}`, signed(g)), h('span.muted', ` ${inPeriod(d.days)}`)), share('followers')),
      tile('Vistas', d.views.value, change(d.views, d.days), share('views')), tile('Interacciones', d.interactions.value, change(d.interactions, d.days), share('interactions')),
      tile('Videos publicados', d.publishedCount, h('span.muted.small', lately(d.days)), share('published'))),
    trend,
    h('div.duo', chartCard(d, by),
      h('section.card', h('header', h('h2', d.measured ? 'Videos que más crecieron' : 'Videos más vistos'), d.measured && h('span.muted.small', inPeriod(d.days))), d.videos.length ? h('div.videos', d.videos.slice(0, 6).map((v) => videoRow(v, go))) : h('p.muted', d.measured ? 'Ningún video sumó vistas en este período.' : 'No hay videos publicados en este período.'))),
    h('section.card', h('header', h('h2', 'Rendimiento por canal'), h('span.muted.small', d.days <= 1 ? lately(d.days) : `${dateShort(d.from)} al ${dateShort(d.to)}`)),
      h('div', h('table.fichas', h('thead', h('tr', h('th', 'Canal'), h('th', 'Vistas'), h('th.num', 'Seguidores'), h('th.num', 'Nuevos'), h('th.num', 'Interacciones'))),
        h('tbody', d.channels.map((c) => {
          const bar = h('i'); bar.style.width = `${((c.views ?? 0) / max) * 100}%`;
          return h('tr', h('td', who(c), c.last_error && h('p.err-t', { translate: 'no' }, c.last_error)), h('td', h(`div.bar.c-${c.platform}`, h('span', c.views != null && bar), h('b', missing(c.views, num)))), h('td.num', h('span.et', 'Seguidores'), missing(c.followers, num)), h('td.num', h('span.et', 'Nuevos'), missing(c.followersDelta, signed)), h('td.num', h('span.et', 'Interacciones'), missing(c.interactions, num)));
        }))))));
}

const clock = (n) => `${String(n).padStart(2, '0')}:00`;
/** A qué hora ven más los videos. Hasta tener una semana de lecturas, dice cuánto falta. */
function drawHours(card, r, go) {
  card.hidden = false;
  if (!r.ready) {
    card.replaceChildren(h('header', h('h2', 'La mejor hora para publicar')), h('p.muted', r.days < r.needed
      ? `Con una semana de lecturas seguidas podremos decirte a qué hora ven más tus videos. Llevamos ${r.days} de ${r.needed} días.` : 'Tus videos todavía no suman vistas suficientes para saberlo.'));
    return;
  }
  card.replaceChildren(h('header', h('h2', 'La mejor hora para publicar'), h('a.btn.quiet', { href: go('publicar') }, 'Programar un video')),
    h('div.duo.horario', h('div.stack.tight', h('p.muted.small', 'Cuándo ven más tus videos:'), h('ol.podio', r.best.map((b) => h('li', h('strong', WEEK[b.day]), h('span', `de ${clock(b.hour)} a ${clock((b.hour + 1) % 24)}`)))),
      h('p.muted.small', `Publica alrededor de una hora antes, para que el video ya esté circulando. Calculado por Multicanal con ${r.days} días de lecturas.`)), hourMap(r.grid, r.best)));
}
