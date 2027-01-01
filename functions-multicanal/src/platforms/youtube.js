import { openAsBlob } from 'node:fs';
import { recordReading } from '../medidas.js';
import { detailDue, saveDetail } from '../detalle.js';
import { keysOf, saveDaily, saveRecent, isRecent, saveVideos, updateChannel, day } from '../store.js';
import { call, form, json, bearer, qs, sleep, AppError } from '../http.js';
import { freshToken } from '../tokens.js';

const NAME = 'YouTube';
const API = 'https://www.googleapis.com/youtube/v3';
const CHUNK = 8 * 1024 * 1024; // debe ser múltiplo de 256 KB
const COMMENTS = 'youtube.force-ssl'; // comentarios y cambios a los videos: Google no tiene un permiso más chico
const PAGES = 4; // 200 videos: cada página cuesta 2 de las 10.000 consultas diarias que comparten todos los grupos
const SCOPES = ['youtube.upload', 'youtube.readonly', 'yt-analytics.readonly', COMMENTS].map((s) => `https://www.googleapis.com/auth/${s}`).join(' ');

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
    comments: String(t.scope ?? '').includes(COMMENTS), // en la pantalla de Google cada permiso se puede desmarcar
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
  const followers = subscribers(c);
  await updateChannel(channel.id, { name: c.snippet.title, avatar: c.snippet.thumbnails?.default?.url ?? null, followers });

  const analytics = reports(auth);
  const report = await analytics({ startDate: day(-181), endDate: day(-1), dimensions: 'day', sort: 'day', metrics: 'views,likes,comments,shares,subscribersGained,subscribersLost' });
  await saveDaily(channel.id, (report.rows ?? []).map(([date, views, likes, comments, shares, won, lost]) => ({ date, views, interactions: likes + comments + shares, followersDelta: won - lost })));

  const last = report.rows?.at(-1)?.[0];
  const total = c.statistics.viewCount == null ? null : Number(c.statistics.viewCount);
  const none = async () => { await saveRecent(channel.id, { last, total, pending: [], complete: true }); await saveVideos(channel.id, []); await recordReading(channel.id, { videos: [], full: true, followers }); };

  const playlistId = c.contentDetails?.relatedPlaylists?.uploads;
  if (!playlistId) return;
  const page = async (pageToken) => {
    const list = await call(NAME, qs(`${API}/playlistItems`, { part: 'contentDetails', playlistId, maxResults: '50', ...(pageToken && { pageToken }) }), auth);
    const ids = list.items.map((i) => i.contentDetails.videoId);
    return { ids, items: ids.length ? (await call(NAME, qs(`${API}/videos`, { part: 'snippet,statistics,contentDetails,status', id: ids.join(','), maxResults: '50' }), auth)).items : [], next: list.nextPageToken };
  };
  let videos;
  try { videos = await page(); }
  catch (e) { if (e.code === 404) return none(); throw e; } // canal sin videos
  const { ids } = videos;
  if (!ids.length) return none();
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
    ...counters(v), duration: seconds(v.contentDetails?.duration), privacy: v.status?.privacyStatus, tags: v.snippet.tags, text: `${v.snippet.title} ${v.snippet.description ?? ''}`,
  })));
  const all = [...videos.items];
  let after = videos.next;
  for (let i = 1; after && i < PAGES; i++) { const more = await page(after); all.push(...more.items); after = more.next; }
  await recordReading(channel.id, { videos: all.map((v) => ({ id: v.id, ...counters(v) })), full: !after, followers });
  if (!(await detailDue(channel.id))) return;
  try { await saveDetail(channel.id, await perVideo(analytics)); } // es un extra: si falla, queda lo de antes y los contadores ya están guardados
  catch (e) { if (!(e instanceof AppError)) throw e; console.warn(e.message); }
}

const subscribers = (c) => (c.statistics.hiddenSubscriberCount ? null : Number(c.statistics.subscriberCount));
const reports = (auth) => (query) => call(NAME, qs('https://youtubeanalytics.googleapis.com/v2/reports', { ids: 'channel==MINE', ...query }), auth);
/** «PT1M5S» en segundos. */
export const seconds = (iso) => { const m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso ?? ''); return m ? [86_400, 3600, 60, 1].reduce((n, k, i) => n + k * Number(m[i + 1] ?? 0), 0) || null : null; };
const START = '2005-02-14'; // el primer día de YouTube: desde siempre

/** Suscriptores y retención de los 200 videos más vistos, desde que se publicaron. YouTube tarda 2 o 3 días en contarlos. */
async function perVideo(analytics) {
  const { rows } = await analytics({ startDate: START, endDate: day(), dimensions: 'video', sort: '-views', maxResults: '200', metrics: 'views,engagedViews,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,subscribersLost' });
  return (rows ?? []).map(([id, , engaged, minutes, avg, pct, subs, lost]) => ({ id, engaged, minutes, avg, pct, subs, lost }));
}

/** Lectura rápida: los contadores de los últimos 50 videos. Cuesta 2 consultas, o 3 cuando además busca videos nuevos. */
export async function quick(channel, { ids, fresh }) {
  const auth = bearer(await token(channel));
  const { items } = await call(NAME, qs(`${API}/channels`, { part: 'statistics,contentDetails', mine: 'true' }), auth);
  const uploads = items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!items?.[0]) throw new AppError('YouTube no devolvió el canal.', 502);
  const latest = fresh && uploads ? (await call(NAME, qs(`${API}/playlistItems`, { part: 'contentDetails', playlistId: uploads, maxResults: '50' }), auth)).items.map((i) => i.contentDetails.videoId) : [];
  const all = [...new Set([...latest, ...ids])].slice(0, 50);
  const found = all.length ? (await call(NAME, qs(`${API}/videos`, { part: 'snippet,statistics', id: all.join(','), maxResults: '50' }), auth)).items : [];
  return { followers: subscribers(items[0]), videos: found.map((v) => ({ id: v.id, ...counters(v) })) };
}

/**
 * Quién mira y hasta dónde: de un video desde que se publicó, o del canal en los últimos 28 días. Cada parte se pide aparte y la
 * que falla queda en null: con pocas vistas YouTube no entrega edades, y eso no debe esconder lo demás.
 */
export async function audience(channel, video) {
  const analytics = reports(bearer(await token(channel)));
  const base = { startDate: video ? day(-1, new Date(video.published_at)) : day(-28), endDate: day() };
  const only = (more) => [video && `video==${video.id}`, more].filter(Boolean).join(';');
  const ask = async (query, more) => {
    const filters = only(more);
    try { return (await analytics({ ...base, ...query, ...(filters && { filters }) })).rows ?? []; }
    catch (e) { if (!(e instanceof AppError)) throw e; if (e.http === 401 || e.http === 403 || e.code === 'network') throw e; return null; }
  };
  const top = (dimensions, n) => ask({ dimensions, metrics: 'views,estimatedMinutesWatched', sort: '-views', ...(n && { maxResults: String(n) }) });
  const [curve, sources, search, countries, people, devices, subscribed, totals] = await Promise.all([
    video ? ask({ dimensions: 'elapsedVideoTimeRatio', metrics: 'audienceWatchRatio,relativeRetentionPerformance' }) : null,
    top('insightTrafficSourceType'),
    ask({ dimensions: 'insightTrafficSourceDetail', metrics: 'views', sort: '-views', maxResults: '10' }, 'insightTrafficSourceType==YT_SEARCH'),
    top('country', 10), ask({ dimensions: 'ageGroup,gender', metrics: 'viewerPercentage' }), top('deviceType'), top('subscribedStatus'),
    ask({ metrics: 'views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,subscribersLost' }),
  ]);
  const pairs = (rows) => rows?.map(([key, views]) => [key, views]) ?? null;
  const t = totals?.[0];
  return {
    curve: curve?.length ? curve.map(([at, watch, rank]) => [at, watch, rank ?? null]).sort((a, b) => a[0] - b[0]) : null,
    sources: pairs(sources), search: pairs(search), countries: pairs(countries), people, devices: pairs(devices), subscribed: pairs(subscribed),
    totals: t ? { views: t[0], minutes: t[1], avg: t[2], pct: t[3], subs: t[4], lost: t[5] } : null,
  };
}
/** Un contador escondido por el canal queda sin dato, que no es lo mismo que cero. */
const counters = ({ snippet, statistics: s }) => ({
  publishedAt: Date.parse(snippet.publishedAt), views: Number(s.viewCount ?? 0),
  likes: s.likeCount == null ? null : Number(s.likeCount), comments: s.commentCount == null ? null : Number(s.commentCount),
});

/** Los comentarios más nuevos de todo el canal: una sola consulta, tenga los videos que tenga. */
export async function comments(channel) {
  const { items } = await call(NAME, qs(`${API}/commentThreads`, { part: 'snippet,replies', allThreadsRelatedToChannelId: channel.external_id, maxResults: '100', order: 'time', textFormat: 'plainText' }), bearer(await token(channel)));
  const one = ({ id, snippet: s }) => ({ id, author: s.authorDisplayName ?? 'Alguien', avatar: s.authorProfileImageUrl ?? null, text: s.textDisplay ?? s.textOriginal ?? '', at: Date.parse(s.publishedAt), own: s.authorChannelId?.value === channel.external_id });
  return items.map((t) => ({
    ...one(t.snippet.topLevelComment), id: t.id, video: t.snippet.videoId ?? null, likes: t.snippet.topLevelComment.snippet.likeCount ?? 0, canReply: t.snippet.canReply !== false,
    url: t.snippet.videoId ? `https://www.youtube.com/watch?v=${t.snippet.videoId}&lc=${t.id}` : null,
    replies: (t.replies?.comments ?? []).map(one).sort((a, b) => a.at - b.at),
  }));
}
export async function reply(channel, { id, text }) {
  return (await call(NAME, `${API}/comments?part=snippet`, json(await token(channel), { snippet: { parentId: id, textOriginal: text } }))).id;
}

/* ---------- Cambiar un video publicado ---------- */
const only = (from, keys) => Object.fromEntries(keys.filter((k) => from[k] !== undefined).map((k) => [k, from[k]]));
const shown = ({ snippet: s, status: t }) => ({ title: s.title, description: s.description ?? '', tags: s.tags ?? [], privacy: t.privacyStatus, goes_at: t.publishAt ? Date.parse(t.publishAt) : null });
async function current(id, auth) {
  const { items } = await call(NAME, qs(`${API}/videos`, { part: 'snippet,status', id }), auth);
  if (!items?.[0]) throw new AppError('Ese video ya no está en YouTube.', 404);
  return items[0];
}
export const readVideo = async (channel, id) => shown(await current(id, bearer(await token(channel))));
/**
 * YouTube reemplaza cada parte completa: lo que no se manda se borra (descripción, etiquetas) o vuelve a su valor de fábrica
 * (que se pueda insertar, la licencia). Por eso se lee antes, se manda todo lo que había, y solo van las partes que cambian.
 */
export async function editVideo(channel, id, change) {
  const accessToken = await token(channel);
  const { snippet, status } = await current(id, bearer(accessToken));
  const body = { id };
  const texts = only(change, ['title', 'description', 'tags']);
  if (Object.keys(texts).length) body.snippet = { ...only(snippet, ['title', 'description', 'tags', 'categoryId', 'defaultLanguage', 'defaultAudioLanguage']), ...texts };
  // La fecha programada no se reenvía: solo vale en un video privado, y elegir otra visibilidad la reemplaza.
  if (change.privacy && change.privacy !== status.privacyStatus) body.status = { ...only(status, ['embeddable', 'license', 'publicStatsViewable', 'selfDeclaredMadeForKids', 'containsSyntheticMedia']), privacyStatus: change.privacy };
  const part = ['snippet', 'status'].filter((p) => body[p]);
  if (!part.length) return shown({ snippet, status });
  const r = await call(NAME, qs(`${API}/videos`, { part: part.join(',') }), { ...json(accessToken, body), method: 'PUT' });
  if (body.status && r.status?.privacyStatus !== change.privacy) throw new AppError('YouTube guardó los cambios, pero no dejó cambiar quién puede ver el video. Revísalo en YouTube Studio.', 502);
  return shown({ snippet: r.snippet ?? snippet, status: r.status ?? status });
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
