import { cloud } from './cloud.js';
import { getChannel, getSettings } from './store.js';
import { platforms } from './platforms/index.js';
import { AppError } from './http.js';
import * as buffer from './buffer.js';

/**
 * Comentarios de los videos, para leerlos y contestarlos desde la app. Se piden cuando alguien abre la pantalla y se guardan un
 * rato en comentarios/<canal> { at, list }, para no gastar los límites de uso; la limpieza diaria los borra.
 *
 * Cada conversación: { id, video, author, avatar, text, at, likes, own, url, canReply, replies: [{ id, author, avatar, text, at, own }] }
 */
const FRESH = 10 * 60_000;
const SOON = 60_000; // ni siquiera a mano se repite antes
export const KEEP = 7 * 86_400_000;
const LONGEST = { youtube: 5000, tiktok: 150, instagram: 300, facebook: 5000 };
const AGAIN = 'Falta el permiso para leer comentarios. Vuelve a conectar este canal y acéptalo.';

/** Por dónde se leen los comentarios de un canal: su propia conexión, Buffer, o por ninguna (y qué falta). */
export function way(channel, settings) {
  if (channel.buffer) return buffer.isConfigured(settings) ? { how: 'buffer' } : { how: null, why: 'buffer' };
  if (channel.platform === 'tiktok') return buffer.hasAccount(settings, channel) ? { how: 'buffer' } : { how: null, why: 'tiktok' }; // TikTok no entrega comentarios a las apps
  return channel.comments ? { how: 'directo' } : { how: null, why: 'permiso' };
}
const readerOf = (channel, how) => (how === 'buffer' ? buffer : platforms[channel.platform]);

async function read(row, how, fresh) {
  const place = `comentarios/${row.id}`;
  const saved = await cloud.db.get(place);
  const age = Date.now() - (saved?.at ?? 0);
  if (saved && age < (fresh ? SOON : FRESH)) return saved;
  try {
    const channel = await getChannel(row.id);
    if (!channel) return { at: 0, list: [] };
    const { videos = [] } = (await cloud.db.get(`stats/${row.id}`)) ?? {};
    const list = (await readerOf(row, how).comments(channel, videos)).sort((a, b) => b.at - a.at).slice(0, 200);
    await cloud.db.set(place, { at: Date.now(), list });
    return { at: Date.now(), list };
  } catch (e) {
    if (!(e instanceof AppError)) console.error(e);
    const denied = e.http === 403 || [10, 200, 'insufficient_scope'].includes(e.code);
    return { at: saved?.at ?? 0, list: saved?.list ?? [], error: denied && how === 'directo' ? AGAIN : e instanceof AppError ? e.message : 'No se pudieron leer los comentarios de este canal.' };
  }
}

export async function allComments({ fresh = false } = {}) {
  const [channels, settings] = await Promise.all([cloud.db.list('channels'), getSettings('buffer')]);
  const stats = channels.length ? await cloud.db.getAll(channels.map((c) => `stats/${c.id}`)) : [];
  const found = await Promise.all(channels.map(async (c, i) => {
    const { how, why } = way(c, settings);
    const r = how ? await read(c, how, fresh) : { at: 0, list: [] };
    const videos = new Map((stats[i]?.videos ?? []).map((v) => [v.id, v]));
    return {
      channel: { id: c.id, how, why: why ?? null, at: r.at || null, error: r.error ?? null },
      threads: r.list.map((t) => { const v = videos.get(t.video); return { ...t, channel_id: c.id, video: v ? { id: v.id, title: v.title, thumb: v.thumb, url: v.url } : null }; }),
    };
  }));
  return { channels: found.map((f) => f.channel), threads: found.flatMap((f) => f.threads).sort((a, b) => b.at - a.at).slice(0, 400), longest: LONGEST };
}

/** Contesta en la plataforma, con el nombre del canal. Solo a un comentario que se leyó de ese mismo canal. */
export async function answer(channelId, { id, text }, by) {
  text = String(text ?? '').trim();
  const channel = await getChannel(channelId);
  if (!channel) throw new AppError('Ese canal ya no está conectado.', 404);
  if (!text) throw new AppError('Escribe la respuesta.');
  const max = LONGEST[channel.platform];
  if ([...text].length > max) throw new AppError(`La respuesta puede tener hasta ${max} caracteres en esta red.`);
  const { how } = way(channel, await getSettings('buffer'));
  const place = `comentarios/${channelId}`;
  const thread = (await cloud.db.get(place))?.list.find((t) => t.id === id);
  if (!how || !thread) throw new AppError('No encontramos ese comentario. Actualiza la lista y vuelve a intentar.', 404);
  if (!thread.canReply) throw new AppError('Este comentario no admite respuestas.');
  const made = await readerOf(channel, how).reply(channel, { id, text });
  const reply = { id: String(made ?? `mia-${Date.now()}`), author: channel.handle ?? channel.name, avatar: channel.avatar ?? null, text, at: Date.now(), own: true, by };
  // La respuesta ya salió: si no se pudiera anotar, no hay que decir que falló, porque la enviarían otra vez.
  await cloud.db.change(place, (row) => (row ? { ...row, list: row.list.map((t) => (t.id === id ? { ...t, replies: [...t.replies, reply] } : t)) } : undefined)).catch((e) => console.error(e));
  return reply;
}

/** Los comentarios los escribieron otras personas: no se guardan más de una semana sin volver a leerlos. */
export async function dropOldComments(now) {
  for (const c of await cloud.db.list('comentarios')) if (now - c.at > KEEP) await cloud.db.del(`comentarios/${c.id}`);
}
