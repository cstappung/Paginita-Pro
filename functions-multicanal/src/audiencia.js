import { cloud } from './cloud.js';
import { AppError } from './http.js';
import { getChannel } from './store.js';
import { platforms } from './platforms/index.js';

/**
 * Retención y audiencia de un video, o del canal en los últimos 28 días. Se piden al abrir la pantalla y se guardan 6 horas:
 * son varias consultas, y las redes las actualizan una vez al día.
 * audiencia/<canal>~<video o «canal»> { at, data }
 */
const FRESH = 6 * 3600_000;
const KEEP = 7 * 86_400_000;
export async function audience(channelId, video, now = Date.now()) {
  const channel = await getChannel(channelId);
  if (!channel) throw new AppError('Ese canal ya no está conectado.', 404);
  const read = platforms[channel.platform].audience;
  if (!read || channel.buffer) return { why: channel.platform };
  const known = (await cloud.db.get(`stats/${channelId}`))?.videos ?? [];
  const row = video && known.find((v) => v.id === video);
  if (video && !row) throw new AppError('No encontramos ese video.', 404);
  const place = `audiencia/${channelId}~${Buffer.from(video ?? 'canal').toString('base64url')}`;
  const saved = await cloud.db.get(place);
  if (saved && now - saved.at < FRESH) return { at: saved.at, ...saved.data };
  let data;
  try { data = await read(channel, row ?? null); }
  catch (e) { if (saved) return { at: saved.at, ...saved.data }; throw e; }
  await cloud.db.set(place, { at: now, data });
  return { at: now, ...data };
}
export async function dropOldAudience(now = Date.now()) { for (const a of await cloud.db.list('audiencia')) if (now - a.at > KEEP) await cloud.db.del(`audiencia/${a.id}`); }
export async function forgetAudience(id) { for (const a of await cloud.db.list('audiencia')) if (a.id.startsWith(`${id}~`)) await cloud.db.del(`audiencia/${a.id}`); }
