import { cloud } from './cloud.js';
import { day, emptyStats } from './store.js';

const ORDER = ['youtube', 'tiktok', 'instagram', 'facebook'];
const total = (rows, key) => { const v = rows.map((r) => r[key]).filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
const round = (v) => (v == null ? null : Math.round(v));
const byName = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);

const withChannel = (c) => ({ id, ...v }) => ({ ...v, channel: c.name, platform: c.platform });

/**
 * Resumen de los últimos `days` días completos más lo que va de hoy. Solo compara días completos, y solo
 * cuando todos los canales tienen datos que lo cubren; si no, la comparación sería engañosa.
 */
export async function dashboard({ days, marca, platform }) {
  const members = marca ? new Set((await cloud.db.get(`marcas/${marca}`))?.channels ?? []) : null;
  const channels = (await cloud.db.list('channels')).filter((c) => (!members || members.has(c.id)) && (!platform || c.platform === platform)).sort(byName);
  const found = channels.length ? await cloud.db.getAll(channels.map((c) => `stats/${c.id}`)) : [];
  const [from, yesterday, to, prevFrom, prevTo] = [day(-days), day(-1), day(0), day(-2 * days), day(-days - 1)];
  const rows = channels.map((c, i) => {
    const stats = found[i] ?? emptyStats();
    const list = Object.entries(stats.daily).map(([date, r]) => ({ date, ...r }));
    const sum = (a, b) => { const part = list.filter((r) => r.date >= a && r.date <= b); return { views: total(part, 'views'), interactions: total(part, 'interactions'), followersDelta: total(part, 'followersDelta') }; };
    return { c, stats, now: sum(from, to), full: sum(from, yesterday), before: sum(prevFrom, prevTo), first: list.filter((r) => r.views != null).map((r) => r.date).sort()[0] };
  });
  const comparable = rows.length > 0 && rows.every((r) => r.first && r.first <= prevFrom);
  const sum = (when, key) => rows.reduce((n, r) => n + (r[when][key] ?? 0), 0);
  const known = (key) => rows.some((r) => r.now[key] != null);
  const metric = (key) => ({
    value: known(key) ? Math.round(sum('now', key)) : null,
    change: comparable && sum('before', key) > 0 ? (sum('full', key) - sum('before', key)) / sum('before', key) : null,
  });
  const dates = Array.from({ length: days + 1 }, (_, i) => day(i - days));
  const series = ORDER.map((p) => {
    const mine = dates.map((d) => rows.filter((r) => r.c.platform === p).map((r) => r.stats.daily[d] ?? {}));
    return { platform: p, values: mine.map((list) => round(total(list, 'views'))), est: mine.map((list) => list.some((r) => r.est)) };
  }).filter((s) => s.values.some((v) => v != null));
  const start = new Date(`${from}T00:00:00`).getTime();
  const videos = rows.flatMap((r) => r.stats.videos.filter((v) => v.published_at >= start).map(withChannel(r.c)));
  const withFollowers = channels.filter((c) => c.followers != null);
  return {
    from, to, days,
    followers: { value: withFollowers.length ? withFollowers.reduce((n, c) => n + c.followers, 0) : null, gained: known('followersDelta') ? Math.round(sum('now', 'followersDelta')) : null },
    views: metric('views'), interactions: metric('interactions'), dates, series,
    // TikTok y Buffer no entregan historial: el primer día en que se empezó a contar
    since: Object.fromEntries(ORDER.map((p) => [p, rows.filter((r) => r.c.platform === p && r.stats.since > from).map((r) => r.stats.since).sort().at(-1)]).filter(([, d]) => d)),
    channels: rows.map(({ c, stats, now }) => ({
      id: c.id, platform: c.platform, name: c.name, handle: c.handle, avatar: c.avatar, followers: c.followers, last_sync: c.last_sync, last_error: c.last_error,
      published: stats.videos.filter((v) => v.published_at >= start).length, views: round(now.views), interactions: round(now.interactions), followersDelta: round(now.followersDelta),
    })).sort((a, b) => (b.views ?? -1) - (a.views ?? -1)),
    videos: videos.sort((a, b) => (b.views ?? -1) - (a.views ?? -1)).slice(0, 8),
    publishedCount: videos.length,
  };
}

/** Los últimos videos de todos los canales del grupo, también los que no se subieron desde aquí. */
export async function channelVideos() {
  const channels = await cloud.db.list('channels');
  const stats = channels.length ? await cloud.db.getAll(channels.map((c) => `stats/${c.id}`)) : [];
  return channels.flatMap((c, i) => (stats[i]?.videos ?? []).map(withChannel(c))).sort((a, b) => (b.published_at ?? 0) - (a.published_at ?? 0)).slice(0, 200);
}
