import { openAsBlob } from 'node:fs';
import { recordReading } from '../medidas.js';
import { saveDaily, saveVideos, updateChannel, day } from '../store.js';
import { call, qs, sleep, AppError } from '../http.js';
import * as buffer from '../buffer.js';
import * as instagram from './instagram.js';

// Facebook usa la misma app de Meta y el mismo inicio de sesión que Instagram.
export { isConfigured, authUrl, connect } from './instagram.js';

const NAME = 'Facebook';
const { API, tokenOf, endDay } = instagram;
const VIDEO_API = API.replace('graph.', 'graph-video.');
const WAIT = Number(process.env.MULTICANAL_POLL ?? 5000);

export async function sync(channel) {
  if (buffer.linkOf(channel)) return buffer.sync(channel);
  const access_token = tokenOf(channel);
  const id = channel.external_id;
  const p = await call(NAME, qs(`${API}/${id}`, { fields: 'name,followers_count,picture{url}', access_token }));
  await updateChannel(channel.id, { name: p.name, avatar: p.picture?.data?.url ?? null, followers: p.followers_count ?? null });

  const rows = new Map();
  // Cada consulta admite hasta 90 días. Meta solo entrega estadísticas de páginas con 100 o más me gusta: antes de eso no es un error, no hay datos.
  const metric = async (name, use) => {
    for (const [since, until] of [[-178, -89], [-89, 1]]) {
      let r;
      try { r = await call(NAME, qs(`${API}/${id}/insights`, { metric: name, period: 'day', since: day(since), until: day(until), access_token })); }
      catch (e) { if (e.code === 100) return; throw e; }
      for (const v of r.data?.[0]?.values ?? []) {
        const date = endDay(v.end_time);
        if (typeof v.value === 'number' && date < day()) use(rows.get(date) ?? rows.set(date, { date }).get(date), v.value);
      }
    }
  };
  await Promise.all([
    metric('page_media_view', (r, v) => { r.views = v; }),
    metric('page_post_engagements', (r, v) => { r.interactions = v; }),
    metric('page_daily_follows_unique', (r, v) => { r.won = v; }),
    metric('page_daily_unfollows_unique', (r, v) => { r.lost = v; }),
  ]);
  await saveDaily(channel.id, [...rows.values()].map((r) => ({ ...r, followersDelta: r.won == null ? null : r.won - (r.lost ?? 0) })));

  const { data, paging } = await call(NAME, qs(`${API}/${id}/videos`, {
    type: 'uploaded', fields: 'id,title,description,permalink_url,picture,created_time,length,views,published,likes.limit(0).summary(true),comments.limit(0).summary(true)', limit: '25', access_token,
  }));
  const videos = data.filter((v) => v.published !== false).map((v) => ({
    id: v.id, title: v.title || v.description?.split('\n')[0] || 'Sin texto', url: link(v.permalink_url), thumb: v.picture,
    publishedAt: Date.parse(v.created_time), views: v.views, likes: v.likes?.summary?.total_count, comments: v.comments?.summary?.total_count, text: v.description, duration: v.length ? Math.round(v.length) : null,
  }));
  await saveVideos(channel.id, videos);
  await recordReading(channel.id, { videos, full: !paging?.next, followers: p.followers_count ?? null });
}

/** Lectura rápida: los contadores de los últimos 25 videos. */
export async function quick(channel) {
  const access_token = tokenOf(channel);
  const r = await call(NAME, qs(`${API}/${channel.external_id}`, { fields: 'followers_count,videos.type(uploaded).limit(25){id,created_time,views,published,likes.limit(0).summary(true),comments.limit(0).summary(true)}', access_token }));
  return { followers: r.followers_count ?? null, videos: (r.videos?.data ?? []).filter((v) => v.published !== false).map((v) => ({ id: v.id, publishedAt: Date.parse(v.created_time), views: v.views, likes: v.likes?.summary?.total_count, comments: v.comments?.summary?.total_count })) };
}

/** Retención de un video o reel. Sin pedir nombres, Meta devuelve los datos que tenga ese tipo de video. */
export async function audience(channel, video) {
  if (!video) return { why: 'facebook' };
  const { data } = await call(NAME, qs(`${API}/${video.id}/video_insights`, { access_token: tokenOf(channel) }));
  const of = (...names) => names.map((n) => data.find((d) => d.name === n)?.values?.[0]?.value).find((v) => v != null) ?? null;
  const graph = of('total_video_retention_graph', 'post_video_retention_graph');
  const steps = Object.entries(graph && typeof graph === 'object' ? graph : {}).map(([k, v]) => [Number(k), v]).sort((a, b) => a[0] - b[0]);
  const avg = of('total_video_avg_time_watched', 'post_video_avg_time_watched'); // en milisegundos
  return {
    curve: steps.length > 1 ? steps.map(([k, v]) => [(k - steps[0][0]) / (steps.at(-1)[0] - steps[0][0]), v, null]) : null,
    totals: { avg: avg == null ? null : avg / 1000, pct: avg != null && video.duration ? Math.min(100, avg / 10 / video.duration) : null, subs: of('post_video_followers'), reach: of('total_video_views_unique', 'post_impressions_unique') },
  };
}

const COMMENT = 'id,message,created_time,from{id,name,picture{url}},like_count,can_comment,permalink_url';
export async function comments(channel) {
  const { data } = await call(NAME, qs(`${API}/${channel.external_id}/videos`, { type: 'uploaded', fields: `id,comments.limit(30).order(reverse_chronological){${COMMENT},comments.limit(20){${COMMENT}}}`, limit: '20', access_token: tokenOf(channel) }));
  // Meta no siempre dice quién comentó: depende de la privacidad de esa persona.
  const one = (c) => ({ id: c.id, author: c.from?.name ?? 'Alguien en Facebook', avatar: c.from?.picture?.data?.url ?? null, text: c.message || '(sin texto)', at: Date.parse(c.created_time), own: c.from?.id === channel.external_id });
  return data.flatMap((v) => (v.comments?.data ?? []).map((c) => ({
    ...one(c), video: v.id, likes: c.like_count ?? 0, canReply: c.can_comment !== false, url: link(c.permalink_url), replies: (c.comments?.data ?? []).map(one).sort((a, b) => a.at - b.at),
  })));
}
export async function reply(channel, { id, text }) {
  return (await call(NAME, `${API}/${id}/comments`, { method: 'POST', headers: { Authorization: `OAuth ${tokenOf(channel)}` }, body: new URLSearchParams({ message: text }) })).id;
}

/* ---------- Cambiar un video publicado ---------- */
export async function readVideo(channel, id) {
  const v = await call(NAME, qs(`${API}/${id}`, { fields: 'title,description', access_token: tokenOf(channel) }));
  return { title: v.title ?? '', description: v.description ?? '', tags: [] };
}
/** Meta contesta que sí aunque ese tipo de video no admita el cambio: se vuelve a leer para no decir que quedó cuando no. */
export async function editVideo(channel, id, change) {
  const data = { ...(change.title !== undefined && { name: change.title }), ...(change.description !== undefined && { description: change.description }) };
  await call(NAME, `${API}/${id}`, { method: 'POST', headers: { Authorization: `OAuth ${tokenOf(channel)}` }, body: new URLSearchParams(data) });
  const now = await readVideo(channel, id);
  const left = ['title', 'description'].filter((k) => change[k] !== undefined && now[k].trim() !== change[k]);
  if (left.length) throw new AppError(`Facebook no cambió ${left.map((k) => (k === 'title' ? 'el título' : 'la descripción')).join(' ni ')}. Hazlo en Meta Business Suite.`, 502);
  return now;
}

const link = (url) => (url ? new URL(url, 'https://www.facebook.com').href : null);

export function validate(post, o, channel, bufferSettings) {
  if (!['public', 'draft'].includes(o.visibility)) return 'Elige si el video se publica o queda como borrador en Facebook.';
  if (!buffer.linkOf(channel)) return;
  if (o.visibility === 'draft') return 'Esta página está conectada con Buffer, que no guarda borradores en Facebook. Elige publicar en la página.';
  if ((o.text || post.description).length > 5000) return 'Con Buffer, el texto de Facebook admite hasta 5.000 caracteres.';
  return buffer.validate(post, o, bufferSettings);
}

export async function publish({ channel, post, options, filePath, onProgress, onProcessing }) {
  if (buffer.linkOf(channel)) return buffer.publish({ channel, post, options, filePath, onProgress, onProcessing });
  const access_token = tokenOf(channel);
  const headers = { Authorization: `OAuth ${access_token}` };
  const url = `${VIDEO_API}/${channel.external_id}/videos`;
  const send = (data) => {
    const body = new FormData();
    for (const [k, v] of Object.entries(data)) body.append(k, v);
    return call(NAME, url, { method: 'POST', headers, body });
  };
  const start = await send({ upload_phase: 'start', file_size: String(post.size) });
  const blob = await openAsBlob(filePath);
  let from = Number(start.start_offset);
  let to = Number(start.end_offset);
  let failures = 0;
  while (from < to) {
    try {
      const r = await send({ upload_phase: 'transfer', upload_session_id: start.upload_session_id, start_offset: String(from), video_file_chunk: blob.slice(from, to) });
      from = Number(r.start_offset);
      to = Number(r.end_offset);
      failures = 0;
      onProgress(Math.min(99, Math.round((from / post.size) * 100)));
    } catch (e) {
      if (e.code !== 'network' || ++failures > 5) throw e; // el mismo trozo se puede reenviar sin duplicarlo
      await sleep(1000 * 2 ** failures);
    }
  }
  const draft = options.visibility === 'draft';
  await send({
    upload_phase: 'finish', upload_session_id: start.upload_session_id, title: options.title || post.title, description: options.text || post.description || post.title,
    published: String(!draft), ...(draft && { unpublished_content_type: 'DRAFT' }),
  });
  onProgress(100);
  onProcessing();

  // El video ya quedó entregado: desde aquí un problema de lectura no debe invitar a subirlo otra vez.
  let permalink = null;
  for (let i = 0; i < 60; i++) {
    const v = await call(NAME, qs(`${API}/${start.video_id}`, { fields: 'permalink_url,status', access_token })).catch(() => ({}));
    permalink = link(v.permalink_url) ?? permalink;
    if (v.status?.video_status === 'error') throw new AppError('Facebook recibió el video, pero no pudo procesarlo. Revisa el formato.', 502);
    if (v.status?.video_status === 'ready') return { url: permalink, note: draft ? 'Quedó como borrador en tu página. Publícalo desde Meta Business Suite.' : null };
    await sleep(WAIT);
  }
  return { url: permalink, note: 'Facebook recibió el video y todavía lo está procesando.' };
}
