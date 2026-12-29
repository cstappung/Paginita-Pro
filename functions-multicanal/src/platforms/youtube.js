import { openAsBlob } from 'node:fs';
import { keysOf, saveDaily, saveRecent, isRecent, saveVideos, updateChannel, day } from '../store.js';
import { call, form, bearer, qs, sleep, AppError } from '../http.js';
import { freshToken } from '../tokens.js';

const NAME = 'YouTube';
const API = 'https://www.googleapis.com/youtube/v3';
const CHUNK = 8 * 1024 * 1024; // debe ser múltiplo de 256 KB
const SCOPES = ['youtube.upload', 'youtube.readonly', 'yt-analytics.readonly'].map((s) => `https://www.googleapis.com/auth/${s}`).join(' ');

export const isConfigured = (s) => !!(s.client_id && s.client_secret);

export async function authUrl({ redirectUri, state, keys }) {
  return qs('https://accounts.google.com/o/oauth2/v2/auth', {
    client_id: keys.client_id, redirect_uri: redirectUri, response_type: 'code', scope: SCOPES,
    access_type: 'offline', prompt: 'consent select_account', state,
  });
}

const credentials = ({ client_id, client_secret }) => ({ client_id, client_secret });

export async function connect({ code, redirectUri, keys }) {
  const t = await call(NAME, 'https://oauth2.googleapis.com/token', form({ ...credentials(keys), code, redirect_uri: redirectUri, grant_type: 'authorization_code' }));
  const me = await call(NAME, qs(`${API}/channels`, { part: 'snippet,statistics', mine: 'true' }), bearer(t.access_token));
  if (!me.items?.length) throw new AppError('Esa cuenta de Google no tiene un canal de YouTube.');
  const auth = { accessToken: t.access_token, refreshToken: t.refresh_token, expiresAt: Date.now() + t.expires_in * 1000 };
  return me.items.map((c) => ({
    externalId: c.id, name: c.snippet.title, handle: c.snippet.customUrl, avatar: c.snippet.thumbnails?.default?.url,
    followers: c.statistics.hiddenSubscriberCount ? null : Number(c.statistics.subscriberCount), auth,
  }));
}

const token = (channel) => freshToken(channel.id, async (auth) => {
  const t = await call(NAME, 'https://oauth2.googleapis.com/token', form({ ...credentials(await keysOf('youtube', channel.app)), refresh_token: auth.refreshToken, grant_type: 'refresh_token' }));
  return { accessToken: t.access_token, expiresAt: Date.now() + t.expires_in * 1000 };
});

export async function sync(channel) {
  const auth = bearer(await token(channel));
  const { items } = await call(NAME, qs(`${API}/channels`, { part: 'snippet,statistics,contentDetails', mine: 'true' }), auth);
  const c = items?.[0];
  if (!c) throw new AppError('YouTube no devolvió el canal.', 502);
  await updateChannel(channel.id, { name: c.snippet.title, avatar: c.snippet.thumbnails?.default?.url ?? null, followers: c.statistics.hiddenSubscriberCount ? null : Number(c.statistics.subscriberCount) });

  const analytics = (query) => call(NAME, qs('https://youtubeanalytics.googleapis.com/v2/reports', { ids: 'channel==MINE', ...query }), auth);
  const report = await analytics({ startDate: day(-181), endDate: day(-1), dimensions: 'day', sort: 'day', metrics: 'views,likes,comments,shares,subscribersGained,subscribersLost' });
  await saveDaily(channel.id, (report.rows ?? []).map(([date, views, likes, comments, shares, won, lost]) => ({ date, views, interactions: likes + comments + shares, followersDelta: won - lost })));

  const last = report.rows?.at(-1)?.[0];
  const total = c.statistics.viewCount == null ? null : Number(c.statistics.viewCount);
  const none = async () => { await saveRecent(channel.id, { last, total, pending: [], complete: true }); await saveVideos(channel.id, []); };

  const playlistId = c.contentDetails?.relatedPlaylists?.uploads;
  if (!playlistId) return;
  let uploads;
  try { uploads = await call(NAME, qs(`${API}/playlistItems`, { part: 'contentDetails', playlistId, maxResults: '50' }), auth); }
  catch (e) { if (e.code === 404) return none(); throw e; } // canal sin videos
  const ids = uploads.items.map((i) => i.contentDetails.videoId);
  if (!ids.length) return none();
  const videos = await call(NAME, qs(`${API}/videos`, { part: 'snippet,statistics', id: ids.join(','), maxResults: '50' }), auth);
  const recent = videos.items.filter((v) => isRecent(Date.parse(v.snippet.publishedAt)));
  const counted = await alreadyByDay(analytics, recent, last);
  await saveRecent(channel.id, {
    last, total, complete: !!counted && recent.length === ids.length && ids.length < 50,
    pending: !counted ? [] : recent.map((v) => {
      const [views, interactions] = counted.get(v.id) ?? [0, 0];
      return { publishedAt: Date.parse(v.snippet.publishedAt), views: Math.max(0, Number(v.statistics.viewCount ?? 0) - views), interactions: Math.max(0, Number(v.statistics.likeCount ?? 0) + Number(v.statistics.commentCount ?? 0) - interactions) };
    }),
  });
  await saveVideos(channel.id, videos.items.map((v) => ({
    id: v.id, title: v.snippet.title, url: `https://www.youtube.com/watch?v=${v.id}`, thumb: v.snippet.thumbnails?.medium?.url,
    publishedAt: Date.parse(v.snippet.publishedAt), views: Number(v.statistics.viewCount ?? 0),
    likes: Number(v.statistics.likeCount ?? 0), comments: Number(v.statistics.commentCount ?? 0),
  })));
}

/** Lo que las cifras por día ya incluyen de cada video. Sin esto no se sabe cuánto falta: devuelve null y no se estima. */
async function alreadyByDay(analytics, videos, last) {
  if (!videos.length || !last) return new Map();
  const start = day(-1, new Date(Math.min(...videos.map((v) => Date.parse(v.snippet.publishedAt))))); // YouTube corta el día en California
  if (start > last) return new Map();
  try {
    const { rows } = await analytics({ startDate: start, endDate: last, dimensions: 'video', filters: `video==${videos.map((v) => v.id).join(',')}`, metrics: 'views,likes,comments', sort: '-views', maxResults: '50' });
    return new Map((rows ?? []).map(([id, views, likes, comments]) => [id, [views, likes + comments]]));
  } catch (e) { if (e instanceof AppError) return null; throw e; }
}

export function validate(post, o) {
  const title = o.title || post.title;
  if (!title || [...title].length > 100) return 'El título de YouTube debe tener entre 1 y 100 caracteres.';
  if (/[<>]/.test(title + (o.text || post.description))) return 'YouTube no acepta los símbolos < y > en el título ni en la descripción.';
  if (!['public', 'unlisted', 'private'].includes(o.privacy)) return 'Elige la visibilidad en YouTube.';
  if (typeof o.madeForKids !== 'boolean') return 'Indica si el video de YouTube es contenido para niños.';
}

export async function publish({ channel, post, options, filePath, onProgress }) {
  const metadata = {
    snippet: { title: options.title || post.title, description: options.text || post.description, tags: options.tags ?? [] },
    status: { privacyStatus: options.privacy, selfDeclaredMadeForKids: options.madeForKids, containsSyntheticMedia: !!options.synthetic },
  };
  const accessToken = await token(channel);
  const start = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST', body: JSON.stringify(metadata),
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Length': String(post.size), 'X-Upload-Content-Type': post.mime },
  });
  if (!start.ok) throw new AppError(`YouTube: ${(await start.json().catch(() => ({}))).error?.message ?? `código ${start.status}`}`, 502);
  const session = start.headers.get('location');
  const blob = await openAsBlob(filePath);
  const video = await uploadChunks(session, blob, post, onProgress);

  const actual = video.status?.privacyStatus;
  const label = { public: 'público', unlisted: 'oculto', private: 'privado' };
  return {
    url: `https://www.youtube.com/watch?v=${video.id}`,
    note: actual && actual !== options.privacy
      ? `YouTube lo dejó como ${label[actual] ?? actual}, aunque pediste ${label[options.privacy]}. Puedes cambiarlo en YouTube Studio.` : null,
  };
}

async function uploadChunks(session, blob, post, onProgress) {
  let offset = 0;
  let failures = 0;
  let probe = false; // tras un corte, primero se pregunta cuánto llegó
  for (;;) {
    const end = Math.min(offset + CHUNK, post.size);
    let res;
    try {
      res = await fetch(session, probe
        ? { method: 'PUT', redirect: 'manual', headers: { 'Content-Range': `bytes */${post.size}` } }
        : { method: 'PUT', redirect: 'manual', headers: { 'Content-Type': post.mime, 'Content-Range': `bytes ${offset}-${end - 1}/${post.size}` }, body: blob.slice(offset, end) });
    } catch { res = null; }
    if (res?.ok) { onProgress(100); return res.json(); }
    if (res?.status === 308) {
      const range = res.headers.get('range');
      const next = range ? Number(range.split('-')[1]) + 1 : 0;
      if (next > offset) failures = 0;
      offset = next;
      probe = false;
      onProgress(Math.round((offset / post.size) * 100));
      continue;
    }
    if (res && res.status < 500) throw new AppError(`YouTube: ${(await res.json().catch(() => ({}))).error?.message ?? `código ${res.status}`}`, 502);
    if (++failures > 5) throw new AppError('La subida a YouTube se cortó varias veces. Inténtalo de nuevo más tarde.', 502);
    await sleep(1000 * 2 ** failures);
    probe = true;
  }
}
