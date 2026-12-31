import { cloud } from './cloud.js';
import { advance, unpack } from './medidas.js';

/**
 * Lecturas rápidas: cada 3 minutos se leen solo los contadores de los videos recientes. Van en un documento aparte y corto, porque
 * reescribir las mediciones completas tan seguido multiplicaría el tráfico de la base. La lectura completa sigue siendo cada hora.
 *
 * vivo/<canal> { t: [momento…], v: { <video>: [[momento, v, l, c, s]] }, f: [[momento, seguidores]],
 *                ids: [video…], newest, looked, wait? }
 */
export const WINDOW = 3.25 * 3600_000;
const KEYS = ['views', 'likes', 'comments', 'shares'];

export const getLive = (id) => cloud.db.get(`vivo/${id}`);
export const setLive = (id, live) => cloud.db.set(`vivo/${id}`, live);
/** Deja lo que cae en la ventana, más el último punto anterior: es el valor con que se entró a ella. */
const trim = (points, from) => { const i = points.findLastIndex((p) => p[0] <= from); return i > 0 ? points.slice(i) : points; };

/** El documento con una lectura más. Sin efectos. */
export function addReading(live, { videos, followers = null }, t) {
  const from = t - WINDOW;
  const old = live ?? {};
  const v = {};
  for (const x of videos) {
    const mine = old.v?.[x.id] ?? [];
    const last = mine.at(-1);
    const now = KEYS.map((k, i) => (Number.isFinite(x[k]) ? x[k] : last?.[i + 1] ?? null));
    v[x.id] = trim(!last || now.some((n, i) => n !== last[i + 1]) ? [...mine, [t, ...now]] : mine, from);
  }
  const f = followers == null || old.f?.at(-1)?.[1] === followers ? old.f ?? [] : [...(old.f ?? []), [t, followers]];
  const { wait: _, ...rest } = old;
  return { ...rest, t: [...(old.t ?? []).filter((x) => x > from), t], v, f: trim(f, from) };
}

const countersAt = (live, t) => Object.entries(live.v ?? {}).flatMap(([id, points]) => {
  const p = points.findLast((x) => x[0] <= t);
  return p ? [{ id, ...Object.fromEntries(KEYS.map((k, i) => [k, p[i + 1]])) }] : [];
});
const followersAt = (live, t) => live.f?.findLast((x) => x[0] <= t)?.[1] ?? null;
const reading = (live, t, full) => ({ videos: countersAt(live, t), followers: followersAt(live, t), full });

/** Las mediciones puestas al día con las lecturas rápidas que llegaron después de la última completa. */
export function catchUp(pulse, live) {
  if (!pulse || !live?.t) return pulse;
  return live.t.filter((t) => t > pulse.at).reduce((p, t) => advance(p, reading(live, t, pulse.full), t) ?? p, pulse);
}
/** Solo lo de las últimas horas, lectura por lectura. */
export const livePulse = (live) => (live?.t ?? []).reduce((p, t) => advance(p, reading(live, t, false), t) ?? p, undefined) ?? null;
/** Los videos con sus contadores más nuevos. */
export function freshVideos(videos, live, pulse) {
  const t = live?.t?.at(-1);
  if (!t || t <= (pulse?.at ?? 0)) return videos;
  const now = new Map(countersAt(live, t).map((x) => [x.id, x]));
  return videos.map((v) => { const x = now.get(v.id); return x ? { ...v, ...Object.fromEntries(KEYS.map((k) => [k, x[k] ?? v[k] ?? null])) } : v; });
}
/** Contadores de un video en cada lectura rápida. */
export const livePoints = (live, video) => (live?.v?.[video] ? unpack({ t: live.t, v: live.v }, video) : []);
