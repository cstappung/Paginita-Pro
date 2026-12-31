import { openAsBlob } from 'node:fs';
import { recordReading } from '../medidas.js';
import { saveDetail } from '../detalle.js';
import { getStats, saveDaily, saveVideos, updateChannel, day } from '../store.js';
import { call, qs, sleep, AppError } from '../http.js';
import * as buffer from '../buffer.js';

const NAME = 'Instagram';
export const API = 'https://graph.facebook.com/v27.0';
const SCOPES = 'instagram_basic,instagram_content_publish,instagram_manage_insights,pages_show_list,pages_read_engagement,pages_manage_posts,read_insights,business_management';

// Se piden aparte: si la app de Meta todavía no los tiene agregados, pedirlos puede impedir la conexión.
const COMMENTS = ['instagram_manage_comments', 'pages_read_user_content', 'pages_manage_engagement'];

export const isConfigured = (s) => !!(s.app_id && s.app_secret);

export async function authUrl({ redirectUri, state, keys: s }) {
  return qs('https://www.facebook.com/v27.0/dialog/oauth', {
    client_id: s.app_id, redirect_uri: redirectUri, state, response_type: 'code',
    ...(s.config_id ? { config_id: s.config_id } : { scope: s.comments ? `${SCOPES},${COMMENTS}` : SCOPES }),
  });
}

/** Un solo inicio de sesión trae las páginas de Facebook y las cuentas de Instagram vinculadas a ellas. */
export async function connect({ code, redirectUri, keys: s }) {
  const app = { client_id: s.app_id, client_secret: s.app_secret };
  const short = await call(NAME, qs(`${API}/oauth/access_token`, { ...app, redirect_uri: redirectUri, code }));
  const long = await call(NAME, qs(`${API}/oauth/access_token`, { ...app, grant_type: 'fb_exchange_token', fb_exchange_token: short.access_token }));
  const given = await call(NAME, qs(`${API}/me/permissions`, { access_token: long.access_token })).then((r) => new Set(r.data.filter((p) => p.status === 'granted').map((p) => p.permission)), () => new Set());
  const accounts = [];
  let after;
  do {
    const page = await call(NAME, qs(`${API}/me/accounts`, {
      fields: 'id,name,access_token,followers_count,picture{url},instagram_business_account{id,username,name,profile_picture_url,followers_count}', limit: '50', access_token: long.access_token, ...(after && { after }),
    }));
    for (const p of page.data) {
      accounts.push({ platform: 'facebook', externalId: p.id, name: p.name, avatar: p.picture?.data?.url, followers: p.followers_count, comments: given.has(COMMENTS[1]) && given.has(COMMENTS[2]), auth: { accessToken: p.access_token } });
      const ig = p.instagram_business_account;
      if (ig) accounts.push({ platform: 'instagram', externalId: ig.id, name: ig.name || ig.username, handle: `@${ig.username}`, avatar: ig.profile_picture_url, followers: ig.followers_count, comments: given.has(COMMENTS[0]), auth: { accessToken: p.access_token } });
    }
    after = page.paging?.next ? page.paging.cursors.after : null;
  } while (after);
  if (!accounts.length) throw new AppError('No encontramos páginas de Facebook. Marca tu página al dar el permiso; Instagram debe estar vinculado a ella.');
  return accounts;
}

export const tokenOf = (channel) => channel.auth.accessToken;

/** Meta fecha cada cifra diaria con el momento en que terminó ese día. */
export const endDay = (time) => new Date(Date.parse(time) - 86_400_000).toISOString().slice(0, 10);

export async function sync(channel) {
  if (buffer.linkOf(channel)) return buffer.sync(channel);
  const access_token = tokenOf(channel);
  const id = channel.external_id;
  const u = await call(NAME, qs(`${API}/${id}`, { fields: 'username,name,profile_picture_url,followers_count', access_token }));
  await updateChannel(channel.id, { name: u.name || u.username, avatar: u.profile_picture_url ?? null, followers: u.followers_count ?? null });

  // Vistas e interacciones solo vienen como total de un período: se pide día por día.
  // Los últimos 3 días se repiten porque Instagram puede tardar 48 horas en cerrarlos.
  const { daily } = await getStats(channel.id);
  const rows = [];
  for (let i = 28; i >= 1; i--) {
    const date = day(-i);
    if (i > 3 && daily[date]?.views != null) continue;
    const since = Math.floor(new Date(`${date}T00:00:00`).getTime() / 1000);
    const { data } = await call(NAME, qs(`${API}/${id}/insights`, {
      metric: 'views,total_interactions', period: 'day', metric_type: 'total_value', since, until: since + 86_399, access_token,
    }));
    const value = (m) => data.find((d) => d.name === m)?.total_value?.value;
    rows.push({ date, views: value('views'), interactions: value('total_interactions') });
  }
  await saveDaily(channel.id, rows);
  try {
    const { data } = await call(NAME, qs(`${API}/${id}/insights`, {
      metric: 'follower_count', period: 'day', since: Math.floor(Date.now() / 1000) - 28 * 86_400, until: Math.floor(Date.now() / 1000), access_token,
    }));
    await saveDaily(channel.id, (data[0]?.values ?? []).map((v) => ({ date: endDay(v.end_time), followersDelta: v.value })));
  } catch (e) { if (e.code === 'network') throw e; /* Instagram no entrega este dato a cuentas con menos de 100 seguidores */ }

  const media = await call(NAME, qs(`${API}/${id}/media`, { fields: 'id,caption,media_type,media_product_type,permalink,thumbnail_url,media_url,timestamp,like_count,comments_count', limit: '25', access_token }));
  const videos = await Promise.all(media.data.map(async (m) => ({
    id: m.id, text: m.caption, title: m.caption?.split('\n')[0] || 'Sin texto', url: m.permalink, thumb: m.thumbnail_url || (m.media_type !== 'VIDEO' ? m.media_url : null),
    publishedAt: Date.parse(m.timestamp), likes: m.like_count, comments: m.comments_count,
    ...await measures(m, access_token),
  })));
  await saveVideos(channel.id, videos);
  await saveDetail(channel.id, videos);
  await recordReading(channel.id, { videos, full: !media.paging?.next, followers: u.followers_count ?? null });
}

const COMMON = 'views,reach,saved,shares';
const REEL = `${COMMON},ig_reels_avg_watch_time,ig_reels_video_view_total_time,reels_skip_rate`;
/** Un dato que no corresponde a esa publicación hace fallar la consulta entera: se intenta con todo y después con menos. */
async function measures(m, access_token) {
  for (const metric of [...(m.media_product_type === 'REELS' ? [REEL] : []), COMMON, 'views']) {
    try {
      const { data } = await call(NAME, qs(`${API}/${m.id}/insights`, { metric, access_token }));
      const of = (name) => { const d = data.find((x) => x.name === name); return d?.values?.[0]?.value ?? d?.total_value?.value ?? null; };
      const [avg, total] = [of('ig_reels_avg_watch_time'), of('ig_reels_video_view_total_time')]; // en milisegundos
      return { views: of('views'), reach: of('reach'), saved: of('saved'), shares: of('shares'), skip: of('reels_skip_rate'), avg: avg == null ? null : avg / 1000, minutes: total == null ? null : total / 60_000 };
    } catch (e) { if (e.code === 'network') return { views: null }; }
  }
  return { views: null };
}

/** Lectura rápida: una sola consulta trae los últimos 25 con sus vistas. */
export async function quick(channel) {
  const access_token = tokenOf(channel);
  const fields = 'id,timestamp,like_count,comments_count';
  const list = (extra) => call(NAME, qs(`${API}/${channel.external_id}`, { fields: `followers_count,media.limit(25){${fields}${extra}}`, access_token }));
  const r = await list(',insights.metric(views,shares)').catch((e) => { if (e.code === 'network') throw e; return list(''); });
  const of = (m, name) => m.insights?.data?.find((d) => d.name === name)?.values?.[0]?.value ?? null;
  return { followers: r.followers_count ?? null, videos: (r.media?.data ?? []).map((m) => ({ id: m.id, publishedAt: Date.parse(m.timestamp), views: of(m, 'views'), likes: m.like_count, comments: m.comments_count, shares: of(m, 'shares') })) };
}

const COMMENT = 'id,text,timestamp,username,like_count';
/** Los comentarios de lo último publicado, en una sola consulta. */
export async function comments(channel) {
  const { data } = await call(NAME, qs(`${API}/${channel.external_id}/media`, { fields: `id,permalink,comments.limit(30){${COMMENT},replies.limit(20){${COMMENT}}}`, limit: '20', access_token: tokenOf(channel) }));
  const one = (c) => ({ id: c.id, author: c.username ? `@${c.username}` : 'Alguien', avatar: null, text: c.text ?? '', at: Date.parse(c.timestamp), own: !!c.username && `@${c.username}` === channel.handle });
  return data.flatMap((m) => (m.comments?.data ?? []).map((c) => ({
    ...one(c), video: m.id, likes: c.like_count ?? 0, canReply: true, url: m.permalink ?? null, replies: (c.replies?.data ?? []).map(one).sort((a, b) => a.at - b.at),
  })));
}
export async function reply(channel, { id, text }) {
  return (await call(NAME, `${API}/${id}/replies`, { method: 'POST', headers: { Authorization: `OAuth ${tokenOf(channel)}` }, body: new URLSearchParams({ message: text }) })).id;
}

export function validate(post, o, channel, bufferSettings) {
  if ((o.text || post.description).length > 2200) return 'El texto de Instagram admite hasta 2.200 caracteres.';
  if (post.duration && (post.duration < 3 || post.duration > 15 * 60)) return 'Un reel de Instagram debe durar entre 3 segundos y 15 minutos.';
  if (buffer.linkOf(channel)) return buffer.validate(post, o, bufferSettings);
  if (o.mode === 'notify') return 'El aviso en el celular solo funciona con las cuentas conectadas mediante Buffer.';
}

const WAIT = Number(process.env.MULTICANAL_POLL ?? 10_000);

/** Espera a que Instagram termine de procesar el video. Lanza un error si no puede o si se acaba el tiempo. */
async function ready(id, access_token, tries = 60) {
  for (let i = 0; ; i++) {
    const s = await call(NAME, qs(`${API}/${id}`, { fields: 'status_code,status', access_token }));
    if (s.status_code === 'FINISHED') return;
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new AppError(`Instagram no pudo procesar el video: ${s.status ?? s.status_code}`, 502);
    if (i >= tries) throw new AppError('Instagram tardó demasiado en procesar el video. Inténtalo de nuevo.', 502);
    await sleep(WAIT);
  }
}
/** Fallos de la subida directa que no dicen si el video llegó. Los de permiso o de límite de uso no se insisten. */
const unclear = (e) => e.code === 'network' || [400, 408].includes(e.http) || e.http >= 500;

export async function publish({ channel, post, options, filePath, shareFile, onProgress, onProcessing }) {
  if (buffer.linkOf(channel)) return buffer.publish({ channel, post, options, filePath, onProgress, onProcessing });
  const access_token = tokenOf(channel);
  const post_ = (url, data) => call(NAME, url, { method: 'POST', headers: { Authorization: `OAuth ${access_token}` }, body: new URLSearchParams(data) });
  const create = async (source) => (await post_(`${API}/${channel.external_id}/media`, {
    ...source, media_type: 'REELS', caption: options.text || post.description || post.title, ...(options.synthetic && { is_ai_generated: 'true' }),
  })).id;
  let id = await create({ upload_type: 'resumable' });
  onProgress(5);
  let failure = null;
  try {
    await call(NAME, `https://rupload.facebook.com/ig-api-upload/v27.0/${id}`, {
      method: 'POST', headers: { Authorization: `OAuth ${access_token}`, offset: '0', file_size: String(post.size) }, body: await openAsBlob(filePath),
    });
  } catch (e) { if (!unclear(e)) throw e; failure = e; }
  onProgress(100);
  onProcessing();
  if (!failure) await ready(id, access_token);
  else {
    // Meta procesa el video dentro de la misma subida y la corta a los ~33 s con un 400 (ProcessingFailedError), aunque a veces
    // el video sí quedó listo. Se le pregunta un rato; si no, se le da un enlace para que lo baje a su ritmo, sin ese límite.
    // No puede salir dos veces: nada se publica hasta `media_publish`, que se llama una sola vez, al final.
    console.warn(`Instagram cortó la subida directa: ${failure.message} (${failure.http ?? failure.code})`);
    if (!(await ready(id, access_token, 9).then(() => true, () => false))) {
      const shared = await shareFile();
      try { id = await create({ video_url: shared.url }); await ready(id, access_token); } finally { await shared.remove(); }
    }
  }
  const media = await post_(`${API}/${channel.external_id}/media_publish`, { creation_id: id });
  const { permalink } = await call(NAME, qs(`${API}/${media.id}`, { fields: 'permalink', access_token })).catch(() => ({}));
  return { url: permalink ?? null, note: null };
}
