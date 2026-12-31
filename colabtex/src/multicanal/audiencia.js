/* Quién mira y hasta dónde: la curva de retención, de dónde llegan, países, edades y aparatos. */
import { h, api, num, numFull, platformLabel, segment, PLATFORM } from './ui.js';
import { lineChart } from './chart.js';
import { clock, percent, stillAt, worstDrop } from './retencion.js';

const SOURCES = { SHORTS: 'Feed de Shorts', YT_SEARCH: 'Búsqueda de YouTube', SUBSCRIBER: 'Inicio y suscripciones', RELATED_VIDEO: 'Videos sugeridos', EXT_URL: 'Otras páginas y apps', NO_LINK_OTHER: 'Directo o desconocido', NO_LINK_EMBEDDED: 'Insertado en otra página', YT_CHANNEL: 'Página del canal', PLAYLIST: 'Listas de reproducción', YT_PLAYLIST_PAGE: 'Página de una lista', NOTIFICATION: 'Notificaciones', YT_OTHER_PAGE: 'Otras páginas de YouTube', END_SCREEN: 'Pantalla final', HASHTAGS: 'Etiquetas', SOUND_PAGE: 'Página del sonido', ADVERTISING: 'Publicidad', ANNOTATION: 'Tarjetas y anotaciones', CAMPAIGN_CARD: 'Campañas', LIVE_REDIRECT: 'Desde un directo', PRODUCT_PAGE: 'Página de un producto', VIDEO_REMIXES: 'Remixes', SHORTS_CONTENT_LINKS: 'Enlaces en Shorts', IMMERSIVE_LIVE: 'Directos verticales' };
const DEVICES = { MOBILE: 'Celular', DESKTOP: 'Computador', TV: 'Televisor', TABLET: 'Tablet', GAME_CONSOLE: 'Consola', UNKNOWN_PLATFORM: 'Desconocido', AUTOMOTIVE: 'Auto', WEARABLE: 'Reloj o visor' };
const FOLLOW = { SUBSCRIBED: 'Suscriptores', UNSUBSCRIBED: 'No suscritos' };
const GENDER = { female: 'Mujeres', male: 'Hombres', user_specified: 'Otro' };
const place = new Intl.DisplayNames('es-CL', { type: 'region' });
const country = (code) => { try { return place.of(code); } catch { return code; } };
const age = (id) => { const a = id.replace('age', ''); return a.startsWith('65') ? '65 o más' : `${a} años`; };

/** Barras con su porcentaje escrito. `own`: son palabras de personas, no se traducen. */
function bars(title, rows, platform, { own, unit = 'views' } = {}) {
  const list = (rows ?? []).filter(([, n]) => n > 0);
  if (!list.length) return null;
  const all = list.reduce((n, r) => n + r[1], 0);
  const max = Math.max(...list.map((r) => r[1]));
  return h('section.card', h('header', h('h2', title)), h(`ul.barras.c-${platform}`, list.slice(0, 8).map(([label, n]) => {
    const bar = h('i'); bar.style.width = `${(n / max) * 100}%`;
    return h('li', h('span', { translate: own && 'no' }, label), h('b', unit === 'percent' ? percent(n) : percent((n / all) * 100)), h('span.pista', bar), unit === 'views' && h('span.muted.small', `${num(n)} vistas`));
  })));
}
const sumBy = (rows, key, value) => Object.entries(rows.reduce((m, r) => ({ ...m, [key(r)]: (m[key(r)] ?? 0) + value(r) }), {}));

function retention(curve, video) {
  const long = video.duration;
  const label = (x) => (long ? clock(x * long) : `${Math.round(x * 100)} %`);
  const ranks = curve.map((p) => p[2]).filter((n) => n != null);
  const rank = ranks.length ? ranks.reduce((a, b) => a + b, 0) / ranks.length : null;
  const drop = worstDrop(curve, long ? Math.min(0.3, Math.max(0.1, 3 / long)) : 0.1); // en los primeros 3 segundos se va gente siempre
  const facts = [
    long > 12 && ['A los 3 segundos', percent(stillAt(curve, 3 / long) * 100)], ['A la mitad', percent(stillAt(curve, 0.5) * 100)], ['Al final', percent(stillAt(curve, 0.97) * 100)],
    drop && ['Donde más se van', `${label(drop.from)} a ${label(drop.to)}`],
  ].filter(Boolean);
  return h('section.card', h('header', h('h2', 'Cuántos se quedan viendo'), platformLabel(video.platform)),
    h('dl.datos', facts.map(([k, v]) => h('div', h('dt', k), h('dd', v)))),
    lineChart({ keys: curve.map((p) => label(p[0])), unit: 'punto', what: 'Siguen viendo', series: [{ platform: video.platform, values: curve.map((p) => Math.round(p[1] * 1000) / 10) }], format: percent }),
    h('div.avisos', rank != null && h('p.muted.small', rank >= 0.6 ? 'YouTube dice que retiene mejor que la mayoría de los videos de duración parecida.' : rank <= 0.4 ? 'YouTube dice que retiene menos que la mayoría de los videos de duración parecida.' : 'YouTube dice que retiene parecido a otros videos de su duración.'),
      h('p.muted.small', `Dato de ${PLATFORM[video.platform]}. Puede pasar de 100 % cuando la gente repite una parte.`)));
}

function who(d, platform) {
  const people = d.people ?? [];
  return [
    bars('De dónde llegan', d.sources?.map(([k, n]) => [SOURCES[k] ?? k, n]), platform),
    bars('Qué buscaron para encontrarlo', d.search, platform, { own: true }),
    bars('Países', d.countries?.map(([k, n]) => [country(k), n]), platform),
    bars('Edades', sumBy(people, (r) => age(r[0]), (r) => r[2]).sort((a, b) => a[0].localeCompare(b[0])), platform, { unit: 'percent' }),
    bars('Género', sumBy(people, (r) => GENDER[r[1]] ?? r[1], (r) => r[2]), platform, { unit: 'percent' }),
    bars('Dónde lo ven', d.devices?.map(([k, n]) => [DEVICES[k] ?? k, n]), platform),
    bars('¿Ya eran suscriptores?', d.subscribed?.map(([k, n]) => [FOLLOW[k] ?? k, n]), platform),
  ].filter(Boolean);
}
const LATE = 'YouTube tarda 2 o 3 días en contar estos datos, y no muestra edades ni género si hay pocas vistas.';
const NONE = { tiktok: 'TikTok no entrega la retención ni datos del público a las apps. Están en TikTok Studio, dentro de cada video.', instagram: 'Instagram no entrega la curva de retención. El tiempo promedio y el alcance están arriba, cuando la cuenta los comparte.', facebook: 'Facebook no entrega más datos de este video.' };

/** La parte de un video: se pide al abrirlo, sin frenar el resto de la página. */
export function videoAudience({ channel, video }) {
  const box = h('div.stack', h('p.muted', 'Buscando la retención y el público…'));
  api('GET', `/api/audiencia/${channel}?${new URLSearchParams({ video: video.id })}`).then((d) => {
    if (d.why) return box.replaceChildren(h('p.note', NONE[d.why]));
    const cards = who(d, video.platform);
    const t = d.totals;
    const extra = video.platform === 'facebook' && t && [['Tiempo promedio', t.avg == null ? null : clock(t.avg)], ['Seguidores que trajo', t.subs == null ? null : numFull(t.subs)], ['Personas que lo vieron', t.reach == null ? null : numFull(t.reach)]].filter(([, v]) => v != null);
    box.replaceChildren(...[d.curve && retention(d.curve, video), extra?.length > 0 && h('section.card', h('dl.datos', extra.map(([k, v]) => h('div', h('dt', k), h('dd', v))))), cards.length > 0 && h('div.rejilla', cards),
      !d.curve && !cards.length && h('p.note', video.platform === 'youtube' ? `Todavía no hay retención ni datos del público. ${LATE}` : NONE[video.platform]), cards.length > 0 && h('p.muted.small', LATE)].filter(Boolean));
  }, (e) => box.replaceChildren(h('p.note.warn', { translate: 'no' }, `No pudimos leer la retención: ${e.message}`)));
  return box;
}

/** El público de los canales de YouTube, en el panel. Cerrado hasta que lo abran: son varias consultas. */
export function channelAudience(channels) {
  const mine = channels.filter((c) => c.platform === 'youtube');
  if (!mine.length) return null;
  const box = h('div.stack');
  let open = null;
  const load = async (id) => {
    open = id;
    box.replaceChildren(h('p.muted', 'Buscando los datos del público…'));
    try {
      const d = await api('GET', `/api/audiencia/${id}`);
      if (open !== id) return;
      const t = d.totals;
      const facts = t ? [['Retención media', percent(t.pct)], ['Tiempo promedio', clock(t.avg)], ['Horas vistas', num(Math.round(t.minutes / 60))], ['Suscriptores ganados', numFull(t.subs)], ['Suscriptores perdidos', numFull(t.lost)]] : [];
      const cards = who(d, 'youtube');
      box.replaceChildren(...(facts.length || cards.length ? [h('dl.datos', facts.map(([k, v]) => h('div', h('dt', k), h('dd', v)))), h('div.rejilla', cards)] : [h('p.muted', 'Todavía no hay datos del público.')]), h('p.muted.small', LATE));
    } catch (e) { box.replaceChildren(h('p.note.warn', { translate: 'no' }, e.message)); }
  };
  return h('details.card.plegable', { ontoggle: (e) => { if (e.target.open && !open) load(mine[0].id); } }, h('summary', h('h2', 'Tu público en YouTube'), h('span.resumen.muted.small', 'Retención, países, edades y de dónde llegan · 28 días')),
    h('div.stack', mine.length > 1 && h('div', { translate: 'no' }, segment('Canal', mine.map((c) => [c.id, c.name]), mine[0].id, load)), box));
}
