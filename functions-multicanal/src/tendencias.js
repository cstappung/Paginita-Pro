import { day } from './store.js';
import { cloud } from './cloud.js';
import { each, pickChannels, withChannel } from './dashboard.js';
import { frame, merge, slices, unpack, valueAt } from './medidas.js';
import { catchUp, freshVideos, livePoints } from './vivo.js';

const HOUR = 3600_000;
const DAY = 24 * HOUR;
const median = (list) => { const s = [...list].sort((a, b) => a - b); return s.length ? (s[Math.floor((s.length - 1) / 2)] + s[Math.ceil((s.length - 1) / 2)]) / 2 : 0; };
const one = (n) => Math.round(n * 10) / 10;

/** Cuánto creció un video en las últimas 24 horas y si va más rápido que antes. `null` si todavía no hay dos lecturas. */
export function pace(points, video, now) {
  const born = video.published_at ?? 0;
  if (!points.length) return null;
  const all = born > points[0][0] - DAY && born < points[0][0] ? [[born, 0, 0, 0, 0], ...points] : points;
  const end = all.at(-1);
  const from = Math.max(now - DAY, all[0][0]);
  const covered = (end[0] - from) / HOUR;
  if (covered < 0.25) return null;
  const gain = (t) => Math.max(0, Math.round(end[1] - (valueAt(all, Math.max(t, all[0][0]))?.[0] ?? end[1])));
  const recentFrom = Math.max(end[0] - 3 * HOUR, all[0][0]);
  const span = (end[0] - recentFrom) / HOUR;
  const [today, recent] = [gain(from), gain(recentFrom)];
  const before = covered - span;
  return { day: today, recent, hours: one(covered), speed: one(recent / span), boost: before >= 3 && today - recent > 0 ? one((recent / span) / ((today - recent) / before)) : null };
}

/**
 * Por qué destaca un video, comparado con los demás del mismo canal. Los pisos evitan llamar «éxito» a tres vistas.
 * `times`: veces el promedio de lo que sumó hoy cada video del canal. `usual`: veces lo que junta un video normal del canal.
 */
export function marksOf(v) {
  return [
    v.day >= 30 && v.times >= 3 && 'pega',
    v.recent >= 10 && v.boost >= 1.5 && 'sube',
    v.views >= 100 && v.usual >= 2 && 'supera',
    v.views >= 100 && v.rate >= 3 && v.rateTimes >= 1.5 && 'gusta',
    v.subs >= 3 && v.subsTimes >= 2 && 'suma',
  ].filter(Boolean);
}

/** Todos los videos recientes con lo que hace falta para ordenarlos: ritmo, suscriptores, retención y reacciones. */
export async function trending(filter, now = Date.now()) {
  const channels = await pickChannels(filter);
  const dates = [day(-1, new Date(now)), day(0, new Date(now))];
  const [stats, pulses, lives, details, ...docs] = await Promise.all([each(channels, 'stats'), each(channels, 'pulso'), each(channels, 'vivo'), each(channels, 'detalle'), ...dates.map((d) => (channels.length ? cloud.db.getAll(channels.map((c) => `medidas/${c.id}/${d}`)) : []))]);
  const { edges, size } = frame(1, now, 'hora');
  const videos = channels.flatMap((c, i) => {
    const rows = freshVideos(stats[i]?.videos ?? [], lives[i], pulses[i]).map((v) => {
      const points = merge(docs.flatMap((d) => unpack(d[i], v.id)), livePoints(lives[i], v.id));
      const likes = (v.likes ?? 0) + (v.comments ?? 0) + (v.shares ?? 0);
      return { ...withChannel(c)(v), ...pace(points, v, now), ...details[i]?.videos?.[v.id], rate: v.views ? one((likes / v.views) * 100) : null, spark: points.length > 1 ? slices(points, edges, size).gain.views : null };
    });
    const mean = (key) => { const l = rows.map((r) => r[key]).filter((x) => x != null); return l.length > 2 ? l.reduce((a, b) => a + b, 0) / l.length : 0; };
    const [today, rate, subs] = [mean('day'), mean('rate'), mean('subs')];
    const settled = rows.filter((r) => now - r.published_at > DAY && r.views != null).map((r) => r.views);
    const normal = settled.length > 2 ? median(settled) : 0;
    const times = (v, of) => (of > 0 && v != null ? one(v / of) : null);
    return rows.map((r) => { const x = { ...r, times: times(r.day, today), usual: times(r.views, normal), rateTimes: times(r.rate, rate), subsTimes: times(r.subs, subs) }; return { ...x, rateTimes: undefined, subsTimes: undefined, marks: marksOf(x) }; });
  });
  const known = pulses.map((p, i) => catchUp(p, lives[i])).filter(Boolean);
  // La línea de 24 horas solo se dibuja en las primeras filas: en las demás sería peso sin uso.
  return { read: known.length ? Math.max(...known.map((p) => p.at)) : null, videos: videos.sort((a, b) => (b.day ?? -1) - (a.day ?? -1) || (b.views ?? 0) - (a.views ?? 0)).slice(0, 200).map((v, i) => (i < 40 ? v : { ...v, spark: null })) };
}
