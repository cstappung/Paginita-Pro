import { openAsBlob } from 'node:fs';
import { recordReading } from '../medidas.js';
import { keysOf, saveVideos, recordSnapshot, updateChannel, day } from '../store.js';
import { call, form, json, bearer, qs, sleep, AppError } from '../http.js';
import { freshToken } from '../tokens.js';
import * as buffer from '../buffer.js';

const NAME = 'TikTok';
const API = 'https://open.tiktokapis.com/v2';
const CHUNK = 10 * 1024 * 1024;

export const isConfigured = (s) => !!(s.client_key && s.client_secret);

export async function authUrl({ redirectUri, state, keys: s }) {
  const scopes = ['user.info.basic', 'user.info.profile', 'user.info.stats', 'video.list', 'video.upload'];
  if (s.direct_post) scopes.push('video.publish');
  return qs('https://www.tiktok.com/v2/auth/authorize/', {
    client_key: s.client_key, scope: scopes.join(','), response_type: 'code', redirect_uri: redirectUri, state,
  });
}

const credentials = ({ client_key, client_secret }) => ({ client_key, client_secret });
const authFrom = (t) => ({ accessToken: t.access_token, refreshToken: t.refresh_token, expiresAt: Date.now() + t.expires_in * 1000, scope: t.scope });
const userInfo = async (accessToken) => (await call(NAME, `${API}/user/info/?fields=open_id,avatar_url,display_name,username,follower_count`, bearer(accessToken))).data.user;

export async function connect({ code, redirectUri, keys }) {
  const t = await call(NAME, `${API}/oauth/token/`, form({ ...credentials(keys), code, grant_type: 'authorization_code', redirect_uri: redirectUri }));
  const u = await userInfo(t.access_token);
  return [{ externalId: u.open_id, name: u.display_name, handle: u.username && `@${u.username}`, avatar: u.avatar_url, followers: u.follower_count, auth: authFrom(t) }];
}

const token = (channel) => freshToken(channel.id, async (auth) =>
  authFrom(await call(NAME, `${API}/oauth/token/`, form({ ...credentials(await keysOf('tiktok', channel.app)), grant_type: 'refresh_token', refresh_token: auth.refreshToken }))));

export async function sync(channel) {
  const accessToken = await token(channel);
  const u = await userInfo(accessToken);
  await updateChannel(channel.id, { name: u.display_name, avatar: u.avatar_url ?? null, followers: u.follower_count ?? null });

  const videos = [];
  let cursor;
  do {
    const { data } = await call(NAME, `${API}/video/list/?fields=id,title,video_description,duration,create_time,cover_image_url,share_url,view_count,like_count,comment_count,share_count`,
      json(accessToken, { max_count: 20, ...(cursor && { cursor }) }));
    videos.push(...(data.videos ?? []));
    cursor = data.has_more ? data.cursor : null;
  } while (cursor && videos.length < 1000);

  const sum = (key) => videos.reduce((n, v) => n + (v[key] ?? 0), 0);
  await recordSnapshot(channel.id, day(), { views: sum('view_count'), interactions: sum('like_count') + sum('comment_count') + sum('share_count'), followers: u.follower_count ?? null },
    videos.map((v) => ({ publishedAt: v.create_time * 1000, views: v.view_count, interactions: (v.like_count ?? 0) + (v.comment_count ?? 0) + (v.share_count ?? 0) })));
  await saveVideos(channel.id, videos.slice(0, 50).map((v) => ({
    id: v.id, title: v.title || v.video_description, url: v.share_url, thumb: v.cover_image_url, publishedAt: v.create_time * 1000,
    views: v.view_count, likes: v.like_count, comments: v.comment_count, shares: v.share_count, duration: v.duration, text: `${v.title ?? ''} ${v.video_description ?? ''}`,
  })));
  await recordReading(channel.id, { full: !cursor, followers: u.follower_count ?? null, videos: videos.map(counters) });
}
const counters = (v) => ({ id: v.id, publishedAt: v.create_time * 1000, views: v.view_count, likes: v.like_count, comments: v.comment_count, shares: v.share_count });

/** Lectura rápida: los contadores de los últimos 60 videos. TikTok no entrega retención, público ni seguidores por video. */
export async function quick(channel) {
  const accessToken = await token(channel);
  const u = await userInfo(accessToken);
  const videos = [];
  let cursor;
  for (let i = 0; i < 3 && (i === 0 || cursor); i++) {
    const { data } = await call(NAME, `${API}/video/list/?fields=id,create_time,view_count,like_count,comment_count,share_count`, json(accessToken, { max_count: 20, ...(cursor && { cursor }) }));
    videos.push(...(data.videos ?? []));
    cursor = data.has_more ? data.cursor : null;
  }
  return { followers: u.follower_count ?? null, videos: videos.map(counters) };
}

export async function creatorInfo(channel) {
  const { data } = await call(NAME, `${API}/post/publish/creator_info/query/`, json(await token(channel)));
  return data;
}

export function validate(post, o, channel, bufferSettings) {
  if (o.mode === 'draft') return;
  if (!['direct', 'buffer', 'notify'].includes(o.mode)) return 'Elige cómo publicar en TikTok.';
  if ((o.text || post.description).length > 2200) return 'El texto de TikTok admite hasta 2.200 caracteres.';
  if (o.mode === 'direct' && !o.privacy) return 'Elige quién puede ver el video de TikTok.';
  if (o.mode !== 'notify' && o.commercial && !o.yourBrand && !o.brandedContent) return 'Indica si el contenido comercial de TikTok promociona tu marca o a un tercero.';
  if (o.mode === 'direct' && o.commercial && o.brandedContent && o.privacy === 'SELF_ONLY') return 'En TikTok, una colaboración pagada no puede ser privada.';
  if (o.mode !== 'direct') return buffer.validate(post, o, bufferSettings);
}

export async function publish({ channel, post, options, filePath, onProgress, onProcessing }) {
  if (['buffer', 'notify'].includes(options.mode)) return buffer.publish({ channel, post, options, filePath, onProgress, onProcessing });
  const accessToken = await token(channel);
  const direct = options.mode === 'direct';
  // El resto de la división va en el último trozo, como pide TikTok.
  const count = Math.max(1, Math.floor(post.size / CHUNK));
  const source_info = { source: 'FILE_UPLOAD', video_size: post.size, chunk_size: count === 1 ? post.size : CHUNK, total_chunk_count: count };
  const body = { source_info };
  if (direct) {
    const info = await creatorInfo(channel);
    if (!info.privacy_level_options?.includes(options.privacy)) throw new AppError('TikTok ya no permite esa visibilidad en esta cuenta. Crea la publicación otra vez.');
    if (post.duration && info.max_video_post_duration_sec && post.duration > info.max_video_post_duration_sec) {
      throw new AppError(`Esta cuenta de TikTok admite videos de hasta ${info.max_video_post_duration_sec} segundos.`);
    }
    body.post_info = {
      title: options.text || post.description || post.title, privacy_level: options.privacy,
      disable_comment: !options.comment, disable_duet: !options.duet, disable_stitch: !options.stitch,
      brand_organic_toggle: !!(options.commercial && options.yourBrand), brand_content_toggle: !!(options.commercial && options.brandedContent),
      is_aigc: !!options.synthetic,
    };
  }
  let init;
  try { init = await call(NAME, `${API}/post/publish/${direct ? '' : 'inbox/'}video/init/`, json(accessToken, body)); }
  catch (e) {
    if (e.code === 'unaudited_client_can_only_post_to_private_accounts') throw new AppError('TikTok aún no aprueba la app: para publicar directo, la cuenta debe estar en privado. Usa «Enviar a borradores».');
    if (REFUSED[e.code]) throw new AppError(REFUSED[e.code], 502, e.code);
    throw e;
  }
  const { publish_id, upload_url } = init.data;
  const blob = await openAsBlob(filePath);
  for (let i = 0; i < count; i++) {
    const from = i * CHUNK;
    const to = i === count - 1 ? post.size : from + CHUNK;
    await putChunk(upload_url, blob.slice(from, to), { 'Content-Type': post.mime, 'Content-Range': `bytes ${from}-${to - 1}/${post.size}` });
    onProgress(Math.round((to / post.size) * 100));
  }
  onProcessing();
  for (let i = 0; i < 120; i++) {
    const { data } = await call(NAME, `${API}/post/publish/status/fetch/`, json(accessToken, { publish_id }));
    if (data.status === 'FAILED') throw new AppError(`TikTok rechazó el video: ${FAIL[data.fail_reason] ?? data.fail_reason}`, 502);
    if (data.status === 'SEND_TO_USER_INBOX') return { onPhone: true, url: null, note: `TikTok confirmó que recibió el video. Para publicarlo, abre TikTok en tu teléfono${channel.handle ? ` con la cuenta ${channel.handle}` : ''} y busca el aviso en Notificaciones › Plataforma TikTok. Si no aparece, súbelo desde TikTok y pega el texto.` };
    if (data.status === 'PUBLISH_COMPLETE') {
      const id = data.publicaly_available_post_id?.[0];
      return { url: id && channel.handle ? `https://www.tiktok.com/${channel.handle}/video/${id}` : null, note: options.privacy === 'SELF_ONLY' ? 'Publicado solo para ti.' : null };
    }
    await sleep(5000);
  }
  return { url: null, note: 'TikTok recibió el video y todavía lo está procesando. Revísalo en la app en unos minutos.' };
}

async function putChunk(url, body, headers) {
  for (let attempt = 1; ; attempt++) {
    let res;
    try { res = await fetch(url, { method: 'PUT', headers, body }); } catch { res = null; }
    if (res?.ok) return;
    if ((res && res.status < 500) || attempt === 4) throw new AppError(`Falló la subida del video a TikTok${res ? ` (código ${res.status})` : ''}.`, 502);
    await sleep(1000 * 2 ** attempt);
  }
}

/** Por qué TikTok no deja ni empezar. Tal cual llega en inglés, y no dice qué hacer. */
const REFUSED = {
  spam_risk_too_many_pending_share: 'TikTok no recibió el video: acepta hasta 5 borradores sin publicar cada 24 horas, y esta cuenta ya los tiene. Publica o descarta los que están en las notificaciones de TikTok, o espera un día, y pulsa «Reintentar».',
  spam_risk_too_many_posts: 'La cuenta alcanzó el máximo de publicaciones de hoy en TikTok. Reintenta mañana.',
  spam_risk_user_banned_from_posting: 'TikTok no deja publicar a esta cuenta por ahora. Revisa los avisos en su app.',
  scope_not_authorized: 'Falta el permiso para subir videos. Vuelve a conectar la cuenta de TikTok en «Canales» y acepta todos los permisos.',
  rate_limit_exceeded: 'TikTok recibió muchos pedidos seguidos. Espera un minuto y pulsa «Reintentar».',
};
const FAIL = {
  file_format_check_failed: 'formato de archivo no admitido.', duration_check_failed: 'la duración no está permitida.',
  frame_rate_check_failed: 'los cuadros por segundo no están permitidos.', picture_size_check_failed: 'la resolución no está permitida.',
  spam_risk_too_many_posts: 'la cuenta alcanzó el máximo de publicaciones de hoy.', auth_removed: 'la cuenta retiró el permiso.',
  spam_risk: 'sus filtros lo marcaron como riesgoso.', spam_risk_user_banned_from_posting: 'la cuenta no puede publicar por ahora.', internal: 'tuvo una falla interna. Reintenta en unos minutos.',
};
