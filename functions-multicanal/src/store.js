import { createHash } from 'node:crypto';
import { cloud, shared, groupId } from './cloud.js';
import { seal, open } from './caja.js';
import { cleanTags, tagsIn } from './etiquetas.js';

const KEEP_DAYS = 400;

/** Fecha local AAAA-MM-DD, desplazada `offset` días. La zona horaria se fija al iniciar (ver index.js). */
export function day(offset = 0, base = new Date()) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** El texto cifrado queda atado a su grupo y a su lugar: copiado a otro grupo no se puede abrir. */
const lock = (place) => `${groupId()}/${place}`;

/* ---------- Claves de cada plataforma ---------- */
export async function getSettings(platform) {
  const row = await cloud.db.get(`settings/${platform}`);
  return row ? open(row.sealed, lock(`settings/${platform}`)) : {};
}
export const setSettings = (platform, value, by = null) => cloud.db.set(`settings/${platform}`, { sealed: seal(value, lock(`settings/${platform}`)), by, at: Date.now() });

/**
 * Las apps de Paginita Pro en cada plataforma, una por red para todos los grupos: así la gente solo pulsa «Conectar» y da
 * permiso, sin ver claves. Las guarda quien administra el sitio. `open`: false = solo quien administra puede conectar, para
 * probar y grabar los videos que piden las revisiones; los demás ven «Próximamente».
 */
export async function getSite(platform) {
  const row = await shared.db.get(`sitio/${platform}`);
  return row ? open(row.sealed, `sitio/${platform}`) : {};
}
export const setSite = (platform, value, by) => shared.db.set(`sitio/${platform}`, { sealed: seal(value, `sitio/${platform}`), by, at: Date.now() });

/** Cada canal recuerda con qué app se conectó: su permiso solo se renueva con las claves de esa misma app. */
export const keysOf = (platform, app) => (app === 'sitio' ? getSite(platform) : getSettings(platform));

/* ---------- Canales ---------- */
/** El mismo canal siempre recibe el mismo identificador, así conectarlo otra vez no lo duplica. */
export const channelId = (platform, externalId) => `${platform}-${createHash('sha256').update(String(externalId)).digest('hex').slice(0, 20)}`;
export const sealAuth = (id, auth) => seal(auth, lock(`channels/${id}`));
export const openAuth = (row) => open(row.auth, lock(`channels/${row.id}`));

/** Canal con su permiso abierto, listo para usar una plataforma. Nunca se envía así al navegador. */
export async function getChannel(id) {
  const row = await cloud.db.get(`channels/${id}`);
  return row && { ...row, id, auth: openAuth({ ...row, id }) };
}
/** No falla si desconectaron el canal mientras se leían sus datos. */
export const updateChannel = (id, fields) => cloud.db.change(`channels/${id}`, (row) => (row ? { ...row, ...fields } : undefined));

export async function upsertChannel(platform, c) {
  const id = channelId(platform, c.externalId);
  const fields = {
    platform, external_id: String(c.externalId), name: c.name, handle: c.handle ?? null, avatar: c.avatar ?? null, followers: c.followers ?? null, app: c.app ?? 'grupo', comments: !!c.comments,
    auth: sealAuth(id, c.auth), buffer: !!c.auth.buffer, last_error: null, renewing: 0,
  };
  await cloud.db.change(`channels/${id}`, (known) => ({ last_sync: null, ...known, ...fields, last_try: 0 }));
  return id;
}

/* ---------- Estadísticas: un documento por canal ---------- */
export const emptyStats = () => ({ daily: {}, snapshots: {}, videos: [] });
export const getStats = async (id) => (await cloud.db.get(`stats/${id}`)) ?? emptyStats();
const trim = (byDate, keep) => Object.fromEntries(Object.entries(byDate).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-keep));

async function changeStats(id, edit) {
  const connected = () => cloud.db.get(`channels/${id}`);
  if (!(await connected())) return;
  await cloud.db.change(`stats/${id}`, (row) => {
    const stats = row ?? emptyStats();
    edit(stats);
    return { ...stats, daily: trim(stats.daily, KEEP_DAYS), snapshots: trim(stats.snapshots, 10) };
  });
  if (!(await connected())) await cloud.db.del(`stats/${id}`); // lo desconectaron mientras se leía
}
/** Un dato que falta no borra el que ya estaba. `est`: las vistas de ese día son una estimación, no una cifra de la plataforma. */
const mergeDay = (stats, { date, views, interactions, followersDelta, est }) => {
  const old = stats.daily[date] ?? {};
  stats.daily[date] = { views: views ?? old.views ?? null, interactions: interactions ?? old.interactions ?? null, followersDelta: followersDelta ?? old.followersDelta ?? null, ...((views == null ? old.est : est) && { est: true }) };
};
export const saveDaily = (id, rows) => (rows.length ? changeStats(id, (s) => rows.forEach((r) => mergeDay(s, r))) : undefined);

const RECENT = 28; // días hacia atrás en que se estima con la fecha de publicación
const localDay = (ms) => day(0, new Date(ms));
const next = (date, n = 1) => day(n, new Date(`${date}T12:00:00`));
const span = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
/** Reparte en partes iguales lo ganado entre dos fechas, ambas incluidas. */
const share = (rows, from, to, gain) => {
  const n = span(from, to) + 1;
  for (let i = 0; i < n; i++) {
    const r = rows[next(from, i)] ??= { views: 0, interactions: 0 };
    r.views += (gain.views ?? 0) / n;
    r.interactions += (gain.interactions ?? 0) / n;
  }
};
export const isRecent = (publishedAt, until = day()) => publishedAt != null && localDay(publishedAt) >= next(until, 1 - RECENT);

/**
 * TikTok y Buffer solo entregan totales acumulados. La cifra diaria se obtiene restando dos registros; si pasaron
 * varios días entre ellos, la diferencia se reparte en partes iguales. Antes del primer registro no hay con qué restar,
 * pero un video partió de cero el día en que se publicó: sus vistas se reparten desde ahí, como estimación.
 */
export const recordSnapshot = (id, today, now, videos = []) => changeStats(id, (s) => {
  const dates = Object.keys(s.snapshots).sort();
  if (!s.since) {
    s.since = [...dates, ...Object.keys(s.daily), today].sort()[0];
    const first = s.snapshots[s.since] ?? now;
    const part = now.views > 0 ? Math.min(1, (first.views ?? 0) / now.views) : 1; // lo ganado después ya está contado
    const rows = {};
    for (const v of videos) if (isRecent(v.publishedAt, s.since) && localDay(v.publishedAt) <= s.since) share(rows, localDay(v.publishedAt), s.since, { views: (v.views ?? 0) * part, interactions: (v.interactions ?? 0) * part });
    for (const [date, r] of Object.entries(rows)) if (s.daily[date]?.views == null) mergeDay(s, { date, ...r, est: true });
  }
  const last = dates.filter((d) => d < today).at(-1);
  const prev = s.snapshots[last ?? today];
  s.snapshots[today] = { views: now.views ?? null, interactions: now.interactions ?? null, followers: now.followers ?? null };
  const gain = (key) => (prev ? Math.max(0, (now[key] ?? 0) - (prev[key] ?? 0)) : 0);
  const followers = now.followers == null ? null : now.followers - (prev?.followers ?? now.followers);
  if (!last) { // primer día: se suma lo que crece entre lecturas
    const old = s.daily[today] ?? {};
    mergeDay(s, { date: today, views: (old.views ?? 0) + gain('views'), interactions: (old.interactions ?? 0) + gain('interactions'), followersDelta: followers == null ? null : (old.followersDelta ?? 0) + followers, est: old.est });
    return;
  }
  const days = span(last, today);
  for (let i = 1; i <= days; i++) mergeDay(s, { date: next(last, i), views: gain('views') / days, interactions: gain('interactions') / days, followersDelta: followers == null ? null : followers / days, est: days > 1 });
});

/**
 * YouTube entrega las vistas por día con 2 o 3 días de atraso, pero el contador de cada video está al día. Los días que
 * faltan se estiman y se recalculan enteros en cada lectura, hasta que llega la cifra definitiva.
 * `last`: último día entregado. `pending`: lo que cada video reciente ganó y aún no aparece por día. `complete`: el canal no
 * tiene otros videos. Si los tiene, manda lo que creció el contador del canal entre lecturas; y sin eso el día queda sin dato.
 */
export const saveRecent = (id, { last, total, pending, complete }) => changeStats(id, (s) => {
  const today = day();
  s.snapshots[today] = { views: total ?? null, interactions: null, followers: null };
  const videos = {};
  const from = last ? next(last) : [today, ...pending.map((v) => localDay(v.publishedAt))].sort()[0];
  if (from > today) return;
  for (const v of pending) share(videos, [from, localDay(v.publishedAt)].sort()[1], today, v);
  const channel = {};
  const dates = complete ? [] : Object.keys(s.snapshots).filter((d) => s.snapshots[d].views != null).sort();
  for (let i = 1; i < dates.length; i++) share(channel, next(dates[i - 1]), dates[i], { views: Math.max(0, s.snapshots[dates[i]].views - s.snapshots[dates[i - 1]].views) });
  for (let date = from; date <= today; date = next(date)) {
    const known = videos[date] ?? (complete ? { views: 0, interactions: 0 } : {});
    mergeDay(s, { date, views: channel[date]?.views ?? known.views, interactions: known.interactions, est: true });
  }
});
const knownTags = (v) => cleanTags([...(v.tags ?? []), ...tagsIn(v.text)]).slice(0, 15);
export const cleanVideos = (list) => list.slice(0, 50).map((v) => ({
  id: String(v.id), title: String(v.title ?? '').slice(0, 300), url: v.url ?? null, thumb: v.thumb ?? null, published_at: v.publishedAt ?? null, views: v.views ?? null, likes: v.likes ?? null, comments: v.comments ?? null, shares: v.shares ?? null, duration: v.duration ?? null, privacy: v.privacy ?? null,
  tags: knownTags(v), // para sugerirlas al publicar
}));
export const saveVideos = (id, list) => changeStats(id, (s) => { s.videos = cleanVideos(list); });
/** Un video recién cambiado en la red: las listas lo muestran al tiro, sin esperar la próxima lectura. */
export const patchVideo = (id, video, { title, description, tags, privacy }) => changeStats(id, (s) => {
  s.videos = s.videos.map((v) => (v.id === video ? { ...v, title: title.slice(0, 300), tags: knownTags({ tags, text: `${title} ${description}` }), privacy: privacy ?? v.privacy ?? null } : v));
});
