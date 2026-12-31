import { cloud } from './cloud.js';
import { day, emptyStats } from './store.js';
import { AppError } from './http.js';
import { baseAt, bestHours, channelHours, frame, videoHistory } from './medidas.js';
import { catchUp, freshVideos, getLive, livePoints, livePulse } from './vivo.js';
import { detailOf } from './detalle.js';

const ORDER = ['youtube', 'tiktok', 'instagram', 'facebook'];
const METRICS = ['views', 'interactions', 'likes', 'comments', 'shares', 'followersDelta'];
const total = (rows, key) => { const v = rows.map((r) => r[key]).filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
const round = (v) => (v == null ? null : Math.round(v));
const byName = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
const localDay = (ms) => day(0, new Date(ms));

export const withChannel = (c) => (v) => ({ ...v, tags: undefined, channel: c.name, channel_id: c.id, platform: c.platform });

/**
 * Las cifras por día de un canal. Desde que se empezó a medir mandan las propias (ver medidas.js); antes, lo que entregó cada
 * red. Si el canal tiene más videos de los que se alcanzan a leer, o ese día se midió a medias, lo propio es solo una parte: ahí
 * se usa la cifra más alta de las dos.
 */
export function daily(stats, pulse) {
  const since = pulse ? localDay(pulse.since) : null;
  const out = { ...stats.daily };
  for (const [date, o] of Object.entries(pulse?.own ?? {})) {
    const theirs = stats.daily[date] ?? {};
    if (date === since && !o.views && theirs.views == null) continue; // recién se empezó a medir: cero no sería un dato
    const whole = pulse.full && date > since;
    const mine = { views: o.views, interactions: o.likes + o.comments + o.shares };
    const choose = (key) => (whole || theirs[key] == null || mine[key] > theirs[key] ? mine[key] : theirs[key]);
    const views = choose('views');
    const own = views === mine.views;
    out[date] = { views, interactions: choose('interactions'), likes: o.likes, comments: o.comments, shares: o.shares, followersDelta: theirs.followersDelta ?? null, own, ...((own ? o.est || (date === since && theirs.views == null) : theirs.est) && { est: true }) };
  }
  return out;
}

export async function pickChannels({ marca, platform }) {
  const members = marca ? new Set((await cloud.db.get(`marcas/${marca}`))?.channels ?? []) : null;
  return (await cloud.db.list('channels')).filter((c) => (!members || members.has(c.id)) && (!platform || c.platform === platform)).sort(byName);
}
export const each = (channels, place) => (channels.length ? cloud.db.getAll(channels.map((c) => `${place}/${c.id}`)) : []);

/**
 * Resumen de los últimos `days` días completos más lo que va de hoy; con 1, las últimas 24 horas. Solo compara períodos
 * completos, y solo cuando todos los canales tienen datos que los cubren; si no, la comparación sería engañosa.
 * `by: 'hora'` cambia solo el gráfico: los totales siguen saliendo de los días. Con menos de un día, son las últimas horas.
 */
export async function dashboard({ days, marca, platform, by }, now = Date.now()) {
  const channels = await pickChannels({ marca, platform });
  const [stats_, saved, lives] = await Promise.all([each(channels, 'stats'), each(channels, 'pulso'), each(channels, 'vivo')]);
  const pulses = saved.map((p, i) => catchUp(p, lives[i]));
  const found = stats_.map((s, i) => s && { ...s, videos: freshVideos(s.videos, lives[i], saved[i]) });
  const hourly = days <= 1;
  const fine = hourly || (by === 'hora' && days <= 28); // el detalle por hora se guarda 35 días
  const { keys, edges, unit } = frame(days, now, fine ? 'hora' : 'dia');
  const dates = fine ? keys : Array.from({ length: days + 1 }, (_, i) => day(i - days));
  const [from, yesterday, to, prevFrom, prevTo] = [day(-days), day(-1), day(0), day(-2 * days), day(-days - 1)];
  const start = hourly ? edges[0] : new Date(`${from}T00:00:00`).getTime();
  // El contador de cada video al empezar el período, para saber cuánto ganó en él.
  const firstDay = pulses.map((p) => (p ? [localDay(start), localDay(p.since)].sort()[1] : null));
  const firsts = await Promise.all(channels.map((c, i) => (firstDay[i] ? cloud.db.get(`medidas/${c.id}/${firstDay[i]}`) : null)));

  const rows = channels.map((c, i) => {
    const stats = found[i] ?? emptyStats();
    const pulse = pulses[i];
    let hours;
    if (fine) {
      const h = channelHours(days < 1 ? livePulse(lives[i]) ?? pulse : pulse, days, now);
      hours = Object.fromEntries(keys.map((k, n) => [k, { views: h.gain.views[n], likes: h.gain.likes[n], comments: h.gain.comments[n], interactions: h.gain.likes[n] == null ? null : h.gain.likes[n] + h.gain.comments[n] + h.gain.shares[n], shares: h.gain.shares[n], followersDelta: h.followers[n], est: h.est[n] }]));
    }
    if (hourly) {
      const list = Object.values(hours);
      return { c, stats, pulse, at: hours, now: { views: total(list, 'views'), interactions: total(list, 'interactions'), followersDelta: total(list, 'followersDelta') }, full: {}, before: {}, first: null };
    }
    const at = daily(stats, pulse);
    const list = Object.entries(at).map(([date, r]) => ({ date, ...r }));
    const sum = (a, b) => { const part = list.filter((r) => r.date >= a && r.date <= b); return { views: total(part, 'views'), interactions: total(part, 'interactions'), followersDelta: total(part, 'followersDelta') }; };
    return { c, stats, pulse, at: hours ?? at, now: sum(from, to), full: sum(from, yesterday), before: sum(prevFrom, prevTo), first: list.filter((r) => r.views != null).map((r) => r.date).sort()[0] };
  });
  const comparable = rows.length > 0 && rows.every((r) => r.first && r.first <= prevFrom);
  const sum = (when, key) => rows.reduce((n, r) => n + (r[when][key] ?? 0), 0);
  const known = (key) => rows.some((r) => r.now[key] != null);
  const metric = (key) => ({
    value: known(key) ? Math.round(sum('now', key)) : null,
    change: comparable && sum('before', key) > 0 ? (sum('full', key) - sum('before', key)) / sum('before', key) : null,
  });
  const seriesOf = (key) => ORDER.map((p) => {
    const mine = dates.map((d) => rows.filter((r) => r.c.platform === p).map((r) => r.at[d] ?? {}));
    return { platform: p, values: mine.map((list) => round(total(list, key))), est: mine.map((list) => list.some((r) => r.est)) };
  }).filter((s) => s.values.some((v) => v != null));
  const metrics = Object.fromEntries(METRICS.map((key) => [key, seriesOf(key)]));

  const videos = rows.flatMap((r, i) => r.stats.videos.map((v) => {
    const base = v.published_at >= start ? 0 : baseAt(firsts[i], v.id, start)?.[0];
    return { ...withChannel(r.c)(v), recent: v.published_at >= start, gained: base == null || v.views == null ? null : Math.max(0, Math.round(v.views - base)) };
  }));
  const shown = videos.filter((v) => v.recent || v.gained > 0);
  const withFollowers = channels.filter((c) => c.followers != null);
  const began = pulses.filter(Boolean).map((p) => p.since);
  return {
    from, to, days, unit,
    followers: { value: withFollowers.length ? withFollowers.reduce((n, c) => n + c.followers, 0) : null, gained: known('followersDelta') ? Math.round(sum('now', 'followersDelta')) : null },
    views: metric('views'), interactions: metric('interactions'), dates, series: metrics.views, metrics,
    live: Math.max(0, ...lives.map((l) => l?.t?.at(-1) ?? 0)) || null, // última lectura rápida
    // Desde cuándo mide Multicanal (el canal que empezó último), y desde cuándo hay cifras de las redes que no entregan historial.
    measured: began.length ? Math.max(...began) : null, partial: rows.some((r) => r.pulse && !r.pulse.full),
    since: Object.fromEntries(ORDER.map((p) => [p, rows.filter((r) => r.c.platform === p && r.stats.since > from).map((r) => r.stats.since).sort().at(-1)]).filter(([, d]) => d)),
    channels: rows.map(({ c, stats, now: n }) => ({
      id: c.id, platform: c.platform, name: c.name, handle: c.handle, avatar: c.avatar, followers: c.followers, last_sync: c.last_sync, last_error: c.last_error,
      published: stats.videos.filter((v) => v.published_at >= start).length, views: round(n.views), interactions: round(n.interactions), followersDelta: round(n.followersDelta),
    })).sort((a, b) => (b.views ?? -1) - (a.views ?? -1)),
    videos: shown.sort((a, b) => (b.gained ?? b.views ?? -1) - (a.gained ?? a.views ?? -1)).slice(0, 8),
    publishedCount: videos.filter((v) => v.recent).length,
  };
}

/** Los últimos videos de todos los canales del grupo, también los que no se subieron desde aquí. */
export async function channelVideos() {
  const channels = await cloud.db.list('channels');
  const stats = await each(channels, 'stats');
  return channels.flatMap((c, i) => (stats[i]?.videos ?? []).map(withChannel(c))).sort((a, b) => (b.published_at ?? 0) - (a.published_at ?? 0)).slice(0, 200);
}

const plain = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/#[\p{L}\p{N}_]+/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** Un video con su historia, y el mismo video en las otras redes: por la publicación que lo envió o por su título. */
export async function videoPage(channelId, videoId, days, by) {
  const channels = await cloud.db.list('channels');
  const channel = channels.find((c) => c.id === channelId);
  const stats = await each(channels, 'stats');
  const [live, pulse, detail] = await Promise.all([getLive(channelId), cloud.db.get(`pulso/${channelId}`), detailOf(channelId)]);
  const all = channels.flatMap((c, i) => (c.id === channelId ? freshVideos(stats[i]?.videos ?? [], live, pulse) : stats[i]?.videos ?? []).map(withChannel(c)));
  const video = all.find((v) => v.channel_id === channelId && v.id === videoId);
  if (!channel || !video) throw new AppError('No encontramos ese video. Puede que ya no esté entre los más recientes del canal.', 404);
  const posts = await cloud.db.list('posts', { latest: ['sort', 300] });
  const links = new Set(posts.map((p) => Object.values(p.targets).map((t) => t.url).filter(Boolean)).find((urls) => video.url && urls.includes(video.url)) ?? []);
  const title = plain(video.title);
  const twin = (v) => v !== video && v.platform !== video.platform && (links.has(v.url) || (title.length > 7 && Math.abs(v.published_at - video.published_at) < 7 * 86_400_000 && [plain(v.title)].some((t) => t.length > 7 && (t.startsWith(title) || title.startsWith(t)))));
  return { video, others: all.filter(twin).slice(0, 12), detail: detail?.videos?.[videoId] ?? null, history: await videoHistory(channelId, video, days, Date.now(), { live: livePoints(live, videoId), by }) };
}

/** A qué hora ven más los videos de estos canales. */
export async function whenToPost(filter) { return bestHours(await each(await pickChannels(filter), 'pulso')); }
