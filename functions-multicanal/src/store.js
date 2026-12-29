import { createHash } from 'node:crypto';
import { cloud, shared, groupId } from './cloud.js';
import { seal, open } from './caja.js';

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
    platform, external_id: String(c.externalId), name: c.name, handle: c.handle ?? null, avatar: c.avatar ?? null, followers: c.followers ?? null, app: c.app ?? 'grupo',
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
    return { daily: trim(stats.daily, KEEP_DAYS), snapshots: trim(stats.snapshots, 10), videos: stats.videos };
  });
  if (!(await connected())) await cloud.db.del(`stats/${id}`); // lo desconectaron mientras se leía
}
/** Un dato que falta no borra el que ya estaba. */
const mergeDay = (stats, { date, views, interactions, followersDelta }) => {
  const old = stats.daily[date] ?? {};
  stats.daily[date] = { views: views ?? old.views ?? null, interactions: interactions ?? old.interactions ?? null, followersDelta: followersDelta ?? old.followersDelta ?? null };
};
export const saveDaily = (id, rows) => (rows.length ? changeStats(id, (s) => rows.forEach((r) => mergeDay(s, r))) : undefined);

/**
 * TikTok y Buffer solo entregan totales acumulados. La cifra diaria se obtiene restando dos registros; si pasaron
 * varios días entre ellos, la diferencia se reparte en partes iguales.
 */
export const recordSnapshot = (id, today, now) => changeStats(id, (s) => {
  const last = Object.keys(s.snapshots).filter((d) => d < today).sort().at(-1);
  const prev = last && s.snapshots[last];
  s.snapshots[today] = { views: now.views ?? null, interactions: now.interactions ?? null, followers: now.followers ?? null };
  if (!prev) return;
  const days = Math.round((Date.parse(today) - Date.parse(last)) / 86_400_000);
  const base = new Date(`${last}T12:00:00`);
  for (let i = 1; i <= days; i++) {
    mergeDay(s, {
      date: day(i, base), views: Math.max(0, now.views - prev.views) / days, interactions: Math.max(0, now.interactions - prev.interactions) / days,
      followersDelta: now.followers == null || prev.followers == null ? null : (now.followers - prev.followers) / days,
    });
  }
});
export const cleanVideos = (list) => list.slice(0, 50).map((v) => ({
  id: String(v.id), title: String(v.title ?? '').slice(0, 300), url: v.url ?? null, thumb: v.thumb ?? null, published_at: v.publishedAt ?? null, views: v.views ?? null, likes: v.likes ?? null, comments: v.comments ?? null,
}));
export const saveVideos = (id, list) => changeStats(id, (s) => { s.videos = cleanVideos(list); });
