import path from 'node:path';
import { openAsBlob } from 'node:fs';
import { recordReading } from './medidas.js';
import { saveDetail } from './detalle.js';
import { getSettings, setSettings, getChannel, channelId, upsertChannel, recordSnapshot, saveVideos, day } from './store.js';
import { sleep, AppError } from './http.js';

// Buffer tiene la aprobación de cada red y publica por nosotros: TikTok no aprueba apps para cuentas propias y
// Meta exige un registro de desarrollador. Instagram y Facebook pueden conectarse a la app solo con Buffer.
const API = 'https://api.buffer.com';
const UPLOADS = 'https://uploads.buffer.com/uploads';
const CHUNK = 48 * 1024 * 1024; // cada parte debe pesar menos de 100 MB
const MAX_SIZE = 1024 ** 3;
const FORMATS = ['.mp4', '.mov', '.m4v', '.avi', '.webm'];
const NOTICE = 60_000; // Buffer solo envía avisos a una hora futura
const WAIT = Number(process.env.MULTICANAL_POLL ?? 5000);
const NAMES = { tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook' };

export const isConfigured = (s) => !!s.api_secret;
/** Datos de Buffer de un canal que está en la app solo gracias a Buffer; nada si tiene su propia conexión. */
export const linkOf = (channel) => (channel?.auth?.buffer ? channel.auth : null);

const isScope = (code) => String(code).toLowerCase() === 'insufficient_scope';
const explain = (status, code, detail) => {
  if (status === 401 || ['UNAUTHENTICATED', 'UNAUTHORIZED'].includes(code)) return 'La clave de Buffer no es válida o venció. Crea otra y pégala en Claves.';
  if (isScope(code) || status === 403) return 'A la clave de Buffer le faltan permisos. Crea otra con todos los permisos que indica Claves.';
  if (status === 429) return 'Buffer alcanzó su límite de uso. Espera un rato y vuelve a intentar.';
  return `Buffer: ${detail || `código ${status}`}`;
};

async function request(url, options, token) {
  let res;
  try { res = await fetch(url, { ...options, headers: { Authorization: `Bearer ${token}`, ...options.headers } }); }
  catch { throw new AppError('No hubo respuesta de Buffer. Revisa tu conexión a internet.', 502, 'network'); }
  const text = await res.text();
  let body = {};
  try { body = text ? JSON.parse(text) : {}; } catch { /* algunos errores de subida llegan como texto */ }
  const err = body.errors?.[0];
  if (!res.ok || err) {
    const code = err?.extensions?.code ?? body.error;
    throw new AppError(explain(res.status, code, err?.message ?? body.message ?? body.error ?? text.slice(0, 200)), 502, res.status >= 500 ? 'network' : code ?? res.status);
  }
  return { res, body };
}

const query = async (token, text, variables) => (await request(API, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: text, variables }),
}, token)).body.data;

async function bufferChannels(token) {
  const { account } = await query(token, '{ account { organizations { id } } }');
  const lists = await Promise.all(account.organizations.map(async ({ id }) => (await query(token,
    `query($input: ChannelsInput!) { channels(input: $input) { id name displayName service type serviceId avatar externalLink isDisconnected isLocked organizationId hasActiveMemberDevice } }`,
    { input: { organizationId: id } })).channels));
  // Los perfiles personales de Instagram y los grupos de Facebook no admiten publicación automática.
  return lists.flat().filter((c) => c.service === 'tiktok' || (c.service === 'instagram' && c.type !== 'profile') || (c.service === 'facebook' && c.type === 'page'));
}

/** ¿Hay un celular con la app de Buffer que pueda recibir avisos? */
export async function phoneReady() {
  const token = (await getSettings('buffer')).api_secret;
  return !!token && (await bufferChannels(token)).some((c) => c.hasActiveMemberDevice);
}

const clean = (s) => String(s ?? '').trim().replace(/^@/, '').toLowerCase();
const handleOf = (c) => clean(c.externalLink?.match(/tiktok\.com\/@([^/?#]+)/i)?.[1] ?? c.name);

/** Se pregunta aparte porque un canal sin publicaciones no delata que a la clave le falta el permiso. */
async function canReadInsights(token, organizationId) {
  if (!organizationId) return null;
  const input = { organizationId, startDateTime: new Date(Date.now() - 86_400_000).toISOString(), endDateTime: new Date().toISOString() };
  try { await query(token, 'query($input: AggregatedPostMetricsInput!) { aggregatedPostMetrics(input: $input) { metricsUpdatedAt } }', { input }); return true; }
  catch (e) { return isScope(e.code) ? false : null; } // con otro problema no se sabe
}

/** Comprueba la clave antes de guardarla y agrega a la app los canales de Instagram y Facebook que tiene Buffer. */
export async function save(secret) {
  const token = String(secret ?? '').trim() || (await getSettings('buffer')).api_secret;
  if (!token) throw new AppError('Pega la clave de Buffer.');
  const found = await bufferChannels(token);
  await setSettings('buffer', { api_secret: token, accounts: found.filter((c) => c.service === 'tiktok').map(handleOf), insights: await canReadInsights(token, found[0]?.organizationId) });
  const ids = [];
  for (const c of found.filter((x) => x.service !== 'tiktok')) {
    const known = await getChannel(channelId(c.service, c.serviceId));
    if (known && !linkOf(known)) continue; // conectado directamente con Meta: esa conexión es más completa
    ids.push(await upsertChannel(c.service, { externalId: c.serviceId, name: c.displayName || c.name, handle: c.service === 'instagram' ? `@${clean(c.name)}` : null, avatar: c.avatar, auth: { buffer: c.id, organization: c.organizationId } }));
  }
  return ids;
}

const POSTS = (fields) => `query($input: PostsInput!, $after: String) { posts(first: 50, after: $after, input: $input) { edges { node { id text sentAt externalLink notificationStatus assets { thumbnail } ${fields} } } pageInfo { endCursor hasNextPage } } }`;

/** Buffer solo conoce lo que se publicó con él, y no entrega seguidores ni cifras del canal completo. */
export async function sync(channel) {
  const settings = await getSettings('buffer');
  if (!settings.api_secret) throw new AppError('Configura Buffer en Claves para usar este canal.');
  const { buffer: id, organization } = linkOf(channel);
  const input = { organizationId: organization, filter: { status: ['sent'], channelIds: [id] }, sort: [{ field: 'dueAt', direction: 'desc' }] };
  const read = async (fields) => {
    const list = [];
    let after = null;
    do {
      const { posts } = await query(settings.api_secret, POSTS(fields), { input, after });
      list.push(...posts.edges.map((e) => e.node));
      after = posts.pageInfo.hasNextPage ? posts.pageInfo.endCursor : null;
    } while (after && list.length < 500);
    return list;
  };
  let insights = true;
  let posts;
  try { posts = await read('metrics { type value }'); }
  catch (e) {
    if (!isScope(e.code)) throw e;
    insights = false; // la clave sirve para publicar, pero no para leer cifras
    posts = await read('');
  }
  // Un aviso enviado al celular todavía no es un video publicado.
  const rows = posts.filter((p) => p.notificationStatus !== 'notified').map((p) => {
    const m = p.metrics?.length ? Object.fromEntries(p.metrics.map((x) => [x.type, x.value])) : {};
    return { p, more: { id: p.id, reach: m.reach || null, saved: m.saves, avg: m.averageTimeWatched, minutes: m.totalTimeWatched }, shares: (m.shares ?? 0) + (m.reposts ?? 0), views: m.views ?? m.impressions, likes: m.reactions, comments: m.comments, interactions: ['reactions', 'comments', 'shares', 'reposts', 'saves'].reduce((n, k) => n + (m[k] ?? 0), 0) };
  });
  const sum = (key) => rows.reduce((n, r) => n + (r[key] ?? 0), 0);
  if (insights && settings.insights !== false) await recordSnapshot(channel.id, day(), { views: sum('views'), interactions: sum('interactions'), followers: null },
    rows.map(({ p, views, interactions }) => ({ publishedAt: Date.parse(p.sentAt), views, interactions })));
  await saveVideos(channel.id, rows.slice(0, 50).map(({ p, views, likes, comments, shares }) => ({
    id: p.id, title: p.text?.split('\n')[0] || 'Sin texto', url: p.externalLink, thumb: p.assets?.[0]?.thumbnail, publishedAt: Date.parse(p.sentAt), views, likes, comments, shares: insights ? shares : null, text: p.text,
  })));
  if (insights) await saveDetail(channel.id, rows.map((r) => r.more));
  // Buffer actualiza sus cifras cada cierto rato, así que entre una lectura y otra pueden venir iguales.
  if (insights && settings.insights !== false) await recordReading(channel.id, { full: true, videos: rows.map(({ p, views, likes, comments, shares }) => ({ id: p.id, publishedAt: Date.parse(p.sentAt), views, likes, comments, shares })) });
}

/* ---------- Comentarios ----------
   Buffer los entrega para TikTok, Instagram y Facebook, también los de videos que no se publicaron con él. Es la única forma de
   leer los de TikTok, que no los da a las apps. Son funciones «experimentales» de su API: pueden cambiar. */
/** ¿Está esta cuenta de TikTok conectada en Buffer? */
export const hasAccount = (settings, channel) => isConfigured(settings) && !!channel.handle && (settings.accounts ?? []).includes(clean(channel.handle));
const NO_SCOPE = 'A la clave de Buffer le faltan los permisos engagements:read y engagements:write. Crea otra que los incluya y pégala en Claves.';
const COMMENT = 'id text publishedAt isOwnEngagement parentId publicUrl author { name username avatar } ... on Comment { postId postPublishedAt isDeleted isHidden }';

async function engage(text, variables) {
  const { api_secret } = await getSettings('buffer');
  if (!api_secret) throw new AppError('Configura Buffer en Claves para leer estos comentarios.');
  try { return await query(api_secret, text, variables); } catch (e) { if (isScope(e.code)) throw new AppError(NO_SCOPE, 502, 'buffer-scope'); throw e; }
}
export async function comments(channel, videos) {
  let at = linkOf(channel) && { id: channel.auth.buffer, organizationId: channel.auth.organization };
  if (!at) {
    const { api_secret } = await getSettings('buffer');
    at = (await bufferChannels(api_secret)).find((c) => c.service === channel.platform && handleOf(c) === clean(channel.handle));
    if (!at) throw new AppError(`Buffer no tiene conectada la cuenta ${channel.handle} de ${NAMES[channel.platform]}.`);
  }
  const { engagementInboxByChannelIds: found } = await engage(`query($input: EngagementInboxByChannelIdsInput!) { engagementInboxByChannelIds(first: 100, input: $input) { edges { node { ${COMMENT} } } } }`,
    { input: { organizationId: at.organizationId, channelIds: [at.id], engagementType: 'comment' } });
  const all = found.edges.map((e) => e.node).filter((c) => !c.isDeleted && !c.isHidden);
  const one = (c) => ({ id: c.id, author: c.author?.username ? `@${clean(c.author.username)}` : c.author?.name ?? 'Alguien', avatar: c.author?.avatar ?? null, text: c.text || '(sin texto)', at: Date.parse(c.publishedAt), own: !!c.isOwnEngagement });
  // Con conexión propia los videos se conocen por el número de la red, no por el de Buffer: se busca en el enlace o por la hora en que salió.
  const videoOf = (c) => (videos.find((v) => v.id === c.postId || (v.id.length > 5 && c.publicUrl?.includes(v.id))) ?? videos.find((v) => c.postPublishedAt && Math.abs(v.published_at - Date.parse(c.postPublishedAt)) < 2 * 60_000))?.id ?? null;
  const known = new Map(all.map((c) => [c.id, c]));
  const root = (c, n = 0) => { const up = known.get(c.parentId); return up && n < 20 ? root(up, n + 1) : c; };
  const replies = Map.groupBy(all.filter((c) => root(c) !== c), (c) => root(c).id);
  return all.filter((c) => root(c) === c).map((c) => ({ ...one(c), video: videoOf(c), likes: 0, canReply: true, url: c.publicUrl ?? null, replies: (replies.get(c.id) ?? []).map(one).sort((a, b) => a.at - b.at) }));
}
export async function reply(channel, { id, text }) {
  const { replyToEngagement: r } = await engage('mutation($input: ReplyToEngagementInput!) { replyToEngagement(input: $input) { ... on ReplyToEngagementSuccess { engagement { id } } ... on LimitReachedError { message } ... on VoidMutationError { message } } }',
    { input: { engagementId: id, engagementType: 'comment', text } });
  if (!r?.engagement) throw new AppError(`Buffer no envió la respuesta: ${r?.message ?? 'no dio el motivo.'}`, 502);
  return r.engagement.id;
}

export function validate(post, o, settings) {
  if (!isConfigured(settings)) return 'Configura Buffer en Claves para publicar en este canal.';
  if (post.size > MAX_SIZE) return 'Buffer admite videos de hasta 1 GB.';
  if (!FORMATS.includes(path.extname(post.file_name).toLowerCase())) return 'Buffer admite videos MP4, MOV, M4V, AVI o WebM.';
}

/** Subida reanudable (protocolo tus): tras un corte se pregunta cuánto llegó y se sigue desde ahí. */
async function upload(token, organizationId, post, filePath, onProgress) {
  const b64 = (s) => Buffer.from(s).toString('base64');
  const tus = { 'Tus-Resumable': '1.0.0' };
  const { res } = await request(UPLOADS, { method: 'POST', headers: { ...tus, 'Upload-Length': String(post.size),
    'Upload-Metadata': `filename ${b64(`video${path.extname(post.file_name).toLowerCase()}`)},organizationId ${b64(organizationId)}` } }, token);
  const url = new URL(res.headers.get('location') ?? '', UPLOADS);
  if (url.origin !== new URL(UPLOADS).origin || !res.headers.get('location')) throw new AppError('Buffer respondió algo inesperado al iniciar la subida.', 502);
  const blob = await openAsBlob(filePath);
  let from = 0;
  let failures = 0;
  for (;;) {
    try {
      const to = Math.min(from + CHUNK, post.size);
      const part = await request(url, { method: 'PATCH', headers: { ...tus, 'Upload-Offset': String(from), 'Content-Type': 'application/offset+octet-stream' }, body: blob.slice(from, to) }, token);
      from = to;
      failures = 0;
      onProgress(Math.min(99, Math.round((from / post.size) * 100)));
      if (from < post.size) continue;
      if (!part.body.id) throw new AppError('Buffer recibió el video, pero no lo confirmó. Vuelve a intentar.', 502);
      return part.body.id;
    } catch (e) {
      if (e.code !== 'network' || ++failures > 5) throw e;
      await sleep((WAIT / 5) * 2 ** failures);
      const { res: head } = await request(url, { method: 'HEAD', headers: tus }, token).catch(() => ({}));
      const got = Number(head?.headers.get('upload-offset') ?? from);
      if (got >= post.size) throw new AppError('La conexión se cortó justo al terminar la subida a Buffer. No se publicó nada; vuelve a intentar.', 502);
      from = got;
    }
  }
}

export async function publish({ channel, post, options, filePath, onProgress, onProcessing }) {
  const token = (await getSettings('buffer')).api_secret;
  if (!token) throw new AppError('Configura Buffer en Claves para publicar en este canal.');
  const { platform } = channel;
  const account = channel.handle ?? channel.name;
  // Solo se publica si Buffer tiene exactamente la misma cuenta: nunca en otra parecida.
  const target = (await bufferChannels(token)).find((c) => c.service === platform && (platform === 'tiktok' ? channel.handle && handleOf(c) === clean(channel.handle) : c.serviceId === channel.external_id));
  if (!target) throw new AppError(`Buffer no tiene conectada la cuenta ${account} de ${NAMES[platform]}.`);
  if (target.isDisconnected || target.isLocked) throw new AppError(`La cuenta ${account} está ${target.isLocked ? 'bloqueada' : 'desconectada'} en Buffer. Revísala en su sitio y vuelve a intentar.`);

  const notify = options.mode === 'notify';
  if (notify && !target.hasActiveMemberDevice) throw new AppError('Buffer no encuentra tu celular. Instala su app, entra con la misma cuenta, permite las notificaciones y vuelve a intentar.');

  const assetId = await upload(token, target.organizationId, post, filePath, onProgress);
  onProgress(100);
  onProcessing();
  let created;
  try {
    created = (await query(token, `mutation($input: CreatePostInput!) { createPost(input: $input) { ... on PostActionSuccess { post { id } } ... on MutationError { message } } }`, { input: {
      channelId: target.id, text: options.text || post.description || post.title, ...(notify ? { schedulingType: 'notification', mode: 'customScheduled', dueAt: new Date(Date.now() + NOTICE).toISOString() } : { schedulingType: 'automatic', mode: 'shareNow' }),
      assets: [{ video: { id: assetId } }],
      metadata: { [platform]: {
        tiktok: { isAiGenerated: !!options.synthetic, isBrandOrganic: !!(options.commercial && options.yourBrand), isBrandedContent: !!(options.commercial && options.brandedContent) },
        instagram: { type: 'reel', shouldShareToFeed: true, isAiGenerated: !!options.synthetic },
        facebook: { type: 'post' }, // como publicación normal admite cualquier duración y formato
      }[platform] },
    } })).createPost;
  } catch (e) {
    if (e.code === 'network') throw new AppError(`Se cortó la conexión justo al ${notify ? 'enviar el aviso' : 'publicar'}. Antes de reintentar, revisa en Buffer o ${NAMES[platform]} si el video ya salió.`, 502);
    throw e;
  }
  if (!created?.post) throw new AppError(`Buffer no aceptó la publicación: ${created?.message ?? 'sin detalle.'}`, 502);

  // Desde aquí Buffer ya tiene la orden: un problema de lectura no debe invitar a publicar otra vez.
  // Las esperas crecen para no gastar el límite mensual de consultas del plan gratis.
  for (const step of [1, 2, 3, 4, 6, 8, 12, 12, 12]) {
    await sleep(WAIT * step);
    const p = await query(token, `query($input: PostInput!) { post(input: $input) { status externalLink error { message } } }`, { input: { id: created.post.id } }).then((d) => d.post).catch(() => null);
    if (p?.status === 'error') throw new AppError(`${notify ? 'Buffer no pudo avisarte' : `${NAMES[platform]} no publicó el video`}: ${p.error?.message ?? 'Buffer no dio el motivo.'}`, 502);
    if (p?.status === 'draft' && notify) return { url: null, onPhone: true, note: 'Quedó como borrador en Buffer, así que no te llegará el aviso. Prográmalo desde su app o publícalo otra vez aquí, sin abrirlo en Buffer hasta que llegue el aviso.' };
    if (p?.status === 'sent' && notify) return { url: null, onPhone: true, note: `Te llegó un aviso de Buffer al celular. Ábrelo, agrega la música en ${NAMES[platform]} y publica.` };
    if (p?.status === 'sent') return { url: p.externalLink ?? null, note: p.externalLink ? null : `Publicado mediante Buffer. ${NAMES[platform]} puede tardar unos minutos en mostrarlo.` };
  }
  if (notify) return { url: null, onPhone: true, note: `Buffer tiene el video y te avisará en el celular. Si no llega, abre su app y búscalo ahí.` };
  return { url: null, note: `Buffer recibió el video y todavía lo está publicando. Revísalo en ${NAMES[platform]} en unos minutos.` };
}
