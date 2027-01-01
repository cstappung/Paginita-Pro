import { cloud, groupId } from './cloud.js';
import { day, getChannel, patchVideo } from './store.js';
import { platforms } from './platforms/index.js';
import { applyTags } from './etiquetas.js';
import { AppError } from './http.js';
import { spendEdit } from './grupos.js';

/**
 * Cambiar un video que ya está publicado. Solo YouTube y Facebook lo permiten a otras apps: TikTok no tiene cómo, e Instagram
 * solo deja activar o desactivar comentarios. En Facebook no se ofrece ocultar: Meta no documenta qué pasa con el video.
 */
const FIELDS = { youtube: ['title', 'description', 'tags', 'privacy'], facebook: ['title', 'description'] };
const PRIVACY = ['public', 'unlisted', 'private'];
const LONGEST = { youtube: { title: 100, description: 5000 }, facebook: { title: 255, description: 5000 } };
const NAMES = { youtube: 'YouTube', facebook: 'Facebook' };

/** Qué se puede cambiar en los videos de un canal, o por qué no. */
export function editing(channel) {
  if (channel.buffer && FIELDS[channel.platform]) return { fields: [], why: 'buffer' };
  if (!FIELDS[channel.platform]) return { fields: [], why: channel.platform };
  if (channel.platform === 'youtube' && !channel.comments) return { fields: [], why: 'permiso' }; // es el mismo permiso que el de los comentarios
  return { fields: FIELDS[channel.platform], why: null };
}

async function find(channelId, videoId) {
  const channel = await getChannel(channelId);
  const video = channel && ((await cloud.db.get(`stats/${channelId}`))?.videos ?? []).find((v) => v.id === videoId);
  if (!video) throw new AppError('No encontramos ese video. Puede que ya no esté entre los más recientes del canal.', 404);
  return channel;
}
async function ask(fn) {
  try { return await fn(); } catch (e) {
    if (/insufficient.*(scope|permission)/i.test(e.message) || (e.http === 403 && e.code === 200)) throw new AppError('Falta el permiso para cambiar videos. Vuelve a conectar este canal y acéptalo.', 403);
    throw e;
  }
}

/** Cómo está el video ahora mismo en la red, para partir de eso. */
export async function readVideo(channelId, videoId) {
  const channel = await find(channelId, videoId);
  const { fields, why } = editing(channel);
  return { fields, why, longest: LONGEST[channel.platform] ?? null, now: fields.length ? await ask(() => platforms[channel.platform].readVideo(channel, videoId)) : null };
}

/** Cambia solo lo que viene en `b`: lo demás queda como esté en la red, aunque alguien lo haya editado allá mientras tanto. */
export async function editVideo(channelId, videoId, b) {
  const channel = await find(channelId, videoId);
  const { platform } = channel;
  const { fields } = editing(channel);
  const change = Object.fromEntries(fields.filter((k) => b?.[k] !== undefined).map((k) => [k, k === 'tags' ? b.tags : String(b[k] ?? '').trim()]));
  if (!fields.length) throw new AppError('Los videos de este canal no se pueden cambiar desde aquí.');
  if (!Object.keys(change).length) throw new AppError('No hay nada que cambiar.');
  for (const [k, label] of [['title', 'El título'], ['description', 'La descripción']]) {
    const max = LONGEST[platform][k];
    if (change[k] === undefined) continue;
    // YouTube mide la descripción en bytes: un emoji o una tilde ocupan más de uno.
    const size = platform === 'youtube' && k === 'description' ? Buffer.byteLength(change[k]) : [...change[k]].length;
    if (size > max) throw new AppError(`${label} es muy largo: ${NAMES[platform]} admite hasta ${max} caracteres.`);
    if (platform === 'youtube' && /[<>]/.test(change[k])) throw new AppError('YouTube no acepta los símbolos < y > en el título ni en la descripción.');
  }
  if (platform === 'youtube' && change.title === '') throw new AppError('Escribe un título.');
  if (change.privacy !== undefined && !PRIVACY.includes(change.privacy)) throw new AppError('Elige quién puede ver el video.');
  if (change.tags) change.tags = applyTags('youtube', { tags: change.tags }).tags;
  if (platform === 'youtube') await spendEdit(channel.app === 'sitio' ? 'sitio' : groupId(), day());
  const now = await ask(() => platforms[platform].editVideo(channel, videoId, change));
  // El cambio ya está hecho en la red: si no se pudiera anotar aquí, lo traerá la próxima lectura.
  await patchVideo(channelId, videoId, { ...now, title: now.title || now.description.split('\n')[0] || 'Sin texto' }).catch((e) => console.error(e));
  return { now };
}
