import path from 'node:path';
import os from 'node:os';
import { randomBytes, randomUUID } from 'node:crypto';
import { rm } from 'node:fs/promises';
import { cloud, shared, inGroup } from './cloud.js';
import { getSettings, setSettings, getSite, setSite, keysOf, getChannel, upsertChannel, channelId, day } from './store.js';
import * as grupos from './grupos.js';
import { check } from './salud.js';
import { platforms } from './platforms/index.js';
import { AppError } from './http.js';
import { dashboard, channelVideos, videoPage, whenToPost } from './dashboard.js';
import { getAjustes, saveAjustes } from './ajustes.js';
import { readVideo, editVideo } from './edicion.js';
import { applyTags, suggestTags } from './etiquetas.js';
import { allComments, answer, way } from './comentarios.js';
import { forgetReadings } from './medidas.js';
import { trending } from './tendencias.js';
import { audience, forgetAudience } from './audiencia.js';
import { request, remind, forget, retryTarget, releaseFiles, videoPath, musicPath } from './publisher.js';
import { importData } from './traspaso.js';
import * as buffer from './buffer.js';
import * as audio from './audio.js';
import { syncWithin } from './sync.js';

const FIELDS = { youtube: ['client_id', 'client_secret'], tiktok: ['client_key', 'client_secret', 'direct_post'], instagram: ['app_id', 'app_secret', 'config_id', 'comments'] };
const SWITCHES = ['direct_post', 'comments']; // sí o no: qué permisos extra se piden al conectar
const ID_OF = { youtube: 'client_id', tiktok: 'client_key', instagram: 'app_id' };
const MAX_VIDEO = 500 * 1024 ** 2; // la nube trabaja el video en memoria
const MAX_MUSIC = 50 * 1024 ** 2;
const HEADERS = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const need = (row, message = 'No encontramos ese elemento.') => { if (!row) throw new AppError(message, 404); return row; };

async function body(req, max = 1e6) {
  let raw = req.rawBody; // en Firebase el cuerpo ya viene leído
  if (raw === undefined) { const parts = []; let n = 0; for await (const c of req) { n += c.length; if (n > max) throw new AppError('La solicitud es demasiado grande.', 413); parts.push(c); } raw = Buffer.concat(parts); }
  if (raw.length > max) throw new AppError('La solicitud es demasiado grande.', 413);
  try { return JSON.parse(raw.toString('utf8') || '{}') ?? {}; } catch { throw new AppError('Solicitud inválida.'); }
}

/** Junta lo que se escribió en un formulario de claves con lo guardado: una clave secreta vacía conserva la que había. */
function mergeKeys(platform, now, b) {
  const next = { ...now };
  for (const f of FIELDS[platform]) {
    if (SWITCHES.includes(f)) next[f] = !!b[f];
    else if (!f.endsWith('secret')) next[f] = String(b[f] ?? '').trim().slice(0, 500);
    else if (b[f]) next[f] = String(b[f]).trim().slice(0, 500);
    else if (now[ID_OF[platform]] && next[ID_OF[platform]] !== now[ID_OF[platform]]) throw new AppError('Al cambiar de app, pega también su clave secreta.');
  }
  return next;
}
/** Lo que se puede mostrar: las claves secretas nunca se devuelven al navegador, solo si están guardadas. */
const showKeys = (platform, s) => ({ ready: platforms[platform].isConfigured(s), values: Object.fromEntries(FIELDS[platform].filter((f) => !f.endsWith('secret')).map((f) => [f, s[f] ?? ''])), hasSecret: FIELDS[platform].some((f) => f.endsWith('secret') && s[f]) });
/** Con qué app se conecta una red en este grupo: la propia, si pegó sus claves, o la del sitio. */
function pickApp(platform, own, site, admin) {
  if (platforms[platform].isConfigured(own)) return 'grupo';
  return platforms[platform].isConfigured(site) && (site.open || admin) ? 'sitio' : null;
}

/** `origins`: sitios que pueden usar la app. `returnUrl`: página a la que vuelven las plataformas al conectar una cuenta. */
export function createApp({ origins, returnUrl }) {
  const allowed = new Set(origins);

  async function user(req) {
    const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];
    return token ? shared.auth.check(token) : null;
  }

  async function state({ me, group }) {
    const names = Object.keys(FIELDS);
    const [channels, marcas, buf, admin, own, site, ajustes] = await Promise.all([cloud.db.list('channels'), cloud.db.list('marcas'), getSettings('buffer'), shared.auth.isAdmin(me.id), Promise.all(names.map(getSettings)), Promise.all(names.map(getSite)), getAjustes()]);
    const directTikTok = { grupo: !!own[1].direct_post, sitio: !!site[1].direct_post };
    const sorted = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : a.platform < b.platform ? -1 : 1);
    return {
      group: grupos.publicGroup(group, me),
      ajustes,
      canEditSound: audio.isReady(), maxVideo: MAX_VIDEO,
      channels: channels.sort(sorted).map(({ id, platform, name, handle, avatar, followers, last_sync, last_error, buffer: b, app, comments }) => ({ id, platform, name, handle, avatar, followers, last_sync, last_error, buffer: b, comments: way({ platform, handle, buffer: b, comments }, buf), direct: platform === 'tiktok' && directTikTok[app ?? 'grupo'] })),
      marcas: marcas.sort((a, b) => a.name.localeCompare(b.name, 'es')).map(({ id, name, channels: c }) => ({ id, name, channels: c })),
      buffer: { ready: buffer.isConfigured(buf), accounts: buf.accounts ?? [], insights: buf.insights ?? null },
      // `app`: con cuál se conecta («sitio», «grupo» o null = todavía no se puede). `testing`: la del sitio aún no se abre a todos.
      connections: Object.fromEntries(names.map((p, i) => {
        const app = pickApp(p, own[i], site[i], admin);
        // `comments`: ¿esta app ya pide permiso para los comentarios? Meta exige que se lo aprueben antes.
        return [p, { ...showKeys(p, own[i]), app, comments: p !== 'instagram' || !!(app === 'sitio' ? site : own)[i].comments, testing: app === 'sitio' && !site[i].open, redirectUri: returnUrl }];
      })),
    };
  }

  /** Una marca junta los canales de un mismo proyecto, para filtrar el panel o publicar en todos con un clic. */
  async function saveBrand(id, { name, channels }) {
    name = String(name ?? '').trim().slice(0, 60);
    if (!name) throw new AppError('Escribe un nombre para la marca.');
    const [marcas, known] = await Promise.all([cloud.db.list('marcas'), cloud.db.list('channels')]);
    if (id) need(marcas.find((g) => g.id === id));
    else if (marcas.length >= grupos.LIMITS.brands) throw new AppError(`Un grupo admite hasta ${grupos.LIMITS.brands} marcas.`);
    if (marcas.some((g) => g.id !== id && g.name.toLowerCase() === name.toLowerCase())) throw new AppError('Ya existe una marca con ese nombre.');
    const ids = new Set(known.map((c) => c.id));
    id ??= randomUUID();
    await cloud.db.set(`marcas/${id}`, { name, channels: [...new Set(Array.isArray(channels) ? channels : [])].filter((c) => ids.has(c)) });
    return { id };
  }

  async function startUpload({ kind, size, type }, { group, origin }) {
    const music = kind === 'music';
    size = Number(size);
    if (!(size > 0)) throw new AppError('Ese archivo está vacío.');
    if (size > (music ? MAX_MUSIC : MAX_VIDEO)) throw new AppError(music ? 'La música puede pesar hasta 50 MB.' : 'En la nube, cada video puede pesar hasta 500 MB.');
    if (!music && !String(type).startsWith('video/')) throw new AppError('El archivo debe ser un video.');
    if (!(await cloud.db.list('channels')).length) throw new AppError('Primero conecta un canal.');
    await grupos.spend(group.id, size, day());
    const fileId = randomUUID();
    return { fileId, url: await cloud.files.startUpload((music ? musicPath : videoPath)(fileId), { mime: String(type || 'application/octet-stream').slice(0, 100), size, origin }) };
  }

  async function checkMusic(id) {
    need(UUID.test(id) || null);
    const file = path.join(os.tmpdir(), `musica-${randomUUID()}`);
    try {
      need(await cloud.files.download(musicPath(id), file), 'No encontramos la música. Elígela otra vez.');
      await audio.checkMusic(file);
      return {};
    } catch (e) { await cloud.files.remove(musicPath(id)).catch(() => {}); throw e; } finally { await rm(file, { force: true }); }
  }

  async function createPost(b, me, group) {
    const post = {
      title: String(b.title ?? '').trim(), description: String(b.description ?? '').trim(), file_id: String(b.fileId ?? ''),
      file_name: String(b.fileName ?? 'video').slice(0, 300), mime: String(b.mime ?? ''), duration: Number(b.duration) || null,
    };
    if (!UUID.test(post.file_id)) throw new AppError('Elige un video.');
    post.size = need(await cloud.files.size(videoPath(post.file_id)), 'No encontramos el video subido. Elígelo otra vez.');
    if (post.size > MAX_VIDEO) throw new AppError('En la nube, cada video puede pesar hasta 500 MB.');
    if (!post.mime.startsWith('video/')) throw new AppError('El archivo debe ser un video.');
    if (!post.title) throw new AppError('Escribe un título.');
    if (post.title.length > 300 || post.description.length > 10_000 || JSON.stringify(b.targets ?? null).length > 100_000) throw new AppError('Los textos son demasiado largos.');
    if ((await cloud.db.list('posts', { where: ['file_id', post.file_id] })).length) throw new AppError('Ese video ya se usó en otra publicación. Elígelo otra vez.');
    if (!Array.isArray(b.targets) || !b.targets.length) throw new AppError('Elige al menos un canal.');
    if (b.targets.length > 20) throw new AppError('Elige hasta 20 canales por publicación.');
    const sound = audio.readSound(b.sound);
    if (sound.music) need(await cloud.files.size(musicPath(sound.music)), 'No encontramos la música. Elígela otra vez.');
    if (b.targets.some((t) => audio.planFor(sound, t.options?.sound))) {
      const problem = audio.validate(post.file_name);
      if (problem) throw new AppError(problem);
    }
    const bufferSettings = await getSettings('buffer');
    const targets = {};
    let toYoutube = 0;
    for (const [i, t] of b.targets.entries()) {
      const channel = need(await getChannel(String(t.channelId).replace(/[^\w-]/g, '') || 'x'), 'Uno de los canales ya no está conectado.');
      let options = JSON.parse(JSON.stringify(t.options ?? {}));
      try { options = applyTags(channel.platform, options, post); } catch (e) { throw new AppError(`${channel.name}: ${e.message}`); }
      const problem = platforms[channel.platform].validate(post, options, channel, bufferSettings);
      if (problem) throw new AppError(`${channel.name}: ${problem}`);
      if (channel.platform === 'youtube' && channel.app === 'sitio') toYoutube++;
      targets[`t${i}`] = { channel_id: channel.id, channel_name: channel.name, platform: channel.platform, options, status: 'pending', progress: 0, url: null, note: null };
    }
    const now = Date.now();
    const scheduled = b.scheduledAt ? Number(b.scheduledAt) : null;
    if (scheduled !== null && !(scheduled > now)) throw new AppError('La fecha programada debe estar en el futuro.');
    if (toYoutube) await grupos.spendYoutube(group.id, toYoutube, day());
    const id = randomUUID();
    await remind(id, scheduled ?? now); // antes que la publicación: si se corta aquí, el reloj borra el aviso
    await cloud.db.set(`posts/${id}`, { ...post, sound, by: String(me.name || 'Sin nombre').slice(0, 60), created_at: now, scheduled_at: scheduled, sort: scheduled ?? now, status: scheduled ? 'scheduled' : 'queued', due_at: scheduled ?? now, targets });
    if (!scheduled) await request(id);
    return { id };
  }

  const publicPost = (p) => ({
    id: p.id, title: p.title, file_name: p.file_name, created_at: p.created_at, scheduled_at: p.scheduled_at, status: p.status, old: !!p.old, by: p.by ?? null,
    targets: Object.entries(p.targets).sort(([a], [b]) => Number(a.slice(1)) - Number(b.slice(1))).map(([id, t]) => ({ id, channel_name: t.channel_name, platform: t.platform, status: t.status, progress: t.progress, url: t.url, note: t.note,
      // Al celular el video llega sin su texto: TikTok no deja mandarlo. Se copia desde aquí.
      copy: ['done', 'phone'].includes(t.status) && ['draft', 'notify'].includes(t.options?.mode) ? t.options.text || p.description || p.title : null })),
  });

  const period = (query) => { const n = Number(query.get('days')); return [1, 7, 28, 90].includes(n) ? n : 28; };
  const unit = (query) => (['hora', 'dia'].includes(query.get('por')) ? query.get('por') : undefined);
  const filter = (query) => ({ marca: (query.get('marca') ?? '').replace(/[^\w-]/g, ''), platform: query.get('platform') ?? '' });
  const routes = [
    ['GET', '/api/state', state],
    ['GET', '/api/dashboard', ({ query }) => dashboard({ days: period(query), by: unit(query), ...filter(query) })],
    ['GET', '/api/tendencias', ({ query }) => trending(filter(query))],
    ['GET', '/api/audiencia/:channel', ({ params, query }) => audience(params.channel, query.get('video'))],
    ['GET', '/api/mejor-hora', ({ query }) => whenToPost(filter(query))],
    ['GET', '/api/videos/:channel/:video', ({ params, query }) => videoPage(params.channel, params.video, period(query), unit(query))],
    ['GET', '/api/videos/:channel/:video/edicion', ({ params }) => readVideo(params.channel, params.video)],
    ['PUT', '/api/videos/:channel/:video/edicion', async ({ req, params }) => editVideo(params.channel, params.video, await body(req))],
    ['GET', '/api/etiquetas', suggestTags],
    ['GET', '/api/comentarios', ({ query }) => allComments({ fresh: query.get('fresh') === '1' })],
    ['POST', '/api/comentarios/:id', async ({ req, params, me }) => answer(params.id, await body(req), String(me.name || 'Sin nombre').slice(0, 60))],
    ['PUT', '/api/ajustes', async (c) => { await saveAjustes(await body(c.req)); return state(c); }],
    ['GET', '/api/videos', channelVideos],
    ['PUT', '/grupo', async (c) => { await grupos.rename(c.group, await body(c.req)); return {}; }],
    ['DELETE', '/grupo', async ({ group, me }) => { await grupos.destroy(group, me); return {}; }],
    ['POST', '/salir', async ({ group, me }) => { await grupos.leave(group, me); return {}; }],
    ['POST', '/invitacion', async ({ group }) => { await grupos.invite(group); return {}; }],
    ['DELETE', '/invitacion', async ({ group }) => { await grupos.closeInvite(group); return {}; }],
    ['DELETE', '/personas/:id', async ({ group, me, params }) => { await grupos.kick(group, me, params.id); return {}; }],
    ['POST', '/connect/:platform', connect],
    ['POST', '/api/buffer', async (c) => { await syncWithin(await buffer.save((await body(c.req)).key), 25_000); return state(c); }],
    ['DELETE', '/api/buffer', async (c) => { await cloud.db.del('settings/buffer'); return state(c); }],
    ['GET', '/api/buffer/phone', async () => ({ ready: await buffer.phoneReady() })],
    ['POST', '/api/settings/:platform', async (c) => {
      const { req, params, me } = c;
      need(Object.hasOwn(FIELDS, params.platform) || null);
      const b = await body(req);
      await setSettings(params.platform, mergeKeys(params.platform, await getSettings(params.platform), b), me.id);
      return state(c);
    }],
    ['DELETE', '/api/settings/:platform', async (c) => { need(Object.hasOwn(FIELDS, c.params.platform) || null); await cloud.db.del(`settings/${c.params.platform}`); return state(c); }],
    ['POST', '/api/marcas', async ({ req }) => saveBrand(null, await body(req))],
    ['PUT', '/api/marcas/:id', async ({ req, params }) => saveBrand(params.id, await body(req))],
    ['DELETE', '/api/marcas/:id', async ({ params }) => { need(await cloud.db.get(`marcas/${params.id}`)); await cloud.db.del(`marcas/${params.id}`); return {}; }],
    ['DELETE', '/api/channels/:id', async ({ params }) => {
      need(await cloud.db.get(`channels/${params.id}`));
      for (const g of await cloud.db.list('marcas')) if (g.channels.includes(params.id)) await cloud.db.update(`marcas/${g.id}`, { channels: g.channels.filter((c) => c !== params.id) });
      await cloud.db.del(`channels/${params.id}`);
      await cloud.db.del(`stats/${params.id}`);
      await cloud.db.del(`comentarios/${params.id}`);
      await cloud.db.del(`detalle/${params.id}`);
      await forgetReadings(params.id);
      await forgetAudience(params.id);
      return {};
    }],
    ['POST', '/api/sync', async (c) => { const ids = (await cloud.db.list('channels')).map((c) => c.id); return { finished: await syncWithin(ids, 45_000), state: await state(c) }; }],
    ['GET', '/api/tiktok/:id/creator', async ({ params }) => { const c = need(await getChannel(params.id)); need(c.platform === 'tiktok'); return platforms.tiktok.creatorInfo(c); }],
    ['POST', '/api/uploads', async (c) => startUpload(await body(c.req), c)],
    ['POST', '/api/music/:id/check', ({ params }) => checkMusic(params.id)],
    ['POST', '/api/preview', async ({ req }) => {
      const b = await body(req);
      if (!UUID.test(b.fileId)) throw new AppError('Elige un video.');
      need(await cloud.files.size(videoPath(b.fileId)), 'No encontramos el video subido. Elígelo otra vez.');
      const plan = audio.planFor(audio.readSound(b.sound));
      if (!plan) throw new AppError('Primero quita el audio original o agrega música.');
      const file_name = path.basename(String(b.fileName ?? '')).slice(0, 300);
      const problem = audio.validate(file_name);
      if (problem) throw new AppError(problem);
      const made = await cloud.db.list('previas'); // se borran al día siguiente
      if (made.length >= 40) throw new AppError('Este grupo ya preparó 40 videos de prueba hoy. Vuelve a intentar mañana.', 429);
      if (made.filter((p) => p.status === 'working' && Date.now() - p.created_at < 5 * 60_000).length >= 2) throw new AppError('Ya hay dos videos de prueba preparándose. Espera a que terminen.', 429);
      const id = randomUUID();
      await cloud.db.set(`previas/${id}`, { status: 'working', created_at: Date.now(), file_id: b.fileId, file_name, plan });
      try { await cloud.queue.add({ kind: 'preview', id }); } catch (e) { console.error(e); throw new AppError('La nube no pudo empezar a preparar el video. Vuelve a intentar.', 502); }
      return { id };
    }],
    ['GET', '/api/preview/:id', async ({ params }) => { const { status, url, error } = need(await cloud.db.get(`previas/${params.id}`)); return { status, url: url ?? null, error: error ?? null }; }],
    ['GET', '/api/posts', async () => (await cloud.db.list('posts', { latest: ['sort', 60] })).map(publicPost)],
    ['POST', '/api/posts', async ({ req, me, group }) => createPost(await body(req), me, group)],
    ['POST', '/api/posts/:id/publish', async ({ params }) => {
      const now = Date.now();
      await cloud.db.change(`posts/${params.id}`, (p) => {
        if (!p || !['scheduled', 'missed'].includes(p.status)) throw new AppError('Esta publicación ya no está pendiente.', 404);
        return { ...p, status: 'queued', due_at: now };
      });
      await remind(params.id, now);
      await request(params.id);
      return {};
    }],
    ['POST', '/api/posts/:id/targets/:key/retry', async ({ params }) => { await retryTarget(params.id, params.key); await request(params.id); return {}; }],
    ['DELETE', '/api/posts/:id', async ({ params }) => {
      const { before } = await cloud.db.change(`posts/${params.id}`, (p) => {
        need(p);
        if (p.status === 'publishing') throw new AppError('No se puede eliminar mientras se está subiendo.', 409);
        return null;
      });
      await forget(params.id);
      if (before.file_id) await releaseFiles({ ...before, id: params.id });
      return {};
    }],
    ['POST', '/api/import', async (c) => ({ ...(await importData(await body(c.req, 8e6), grupos.LIMITS.channels)), state: await state(c) })],
  ].map(([method, pattern, handler]) => ({ method, handler, regex: new RegExp(`^${pattern.replace(/:(\w+)/g, '(?<$1>[\\w-]+)')}$`) }));

  /** Conectar una cuenta, paso 1: la dirección de la plataforma donde la persona da el permiso. */
  async function connect({ me, group, params }) {
    const name = params.platform === 'facebook' ? 'instagram' : params.platform; // misma app de Meta y mismo inicio de sesión
    const mod = need(Object.hasOwn(FIELDS, name) && platforms[name]);
    const app = pickApp(name, await getSettings(name), await getSite(name), await shared.auth.isAdmin(me.id));
    if (!app) throw new AppError('Esta plataforma todavía no está disponible.');
    const id = randomBytes(24).toString('hex');
    await shared.db.set(`ingresos/${id}`, { platform: name, app, user: me.id, group: group.id, expires: Date.now() + 15 * 60_000 });
    return { url: await mod.authUrl({ redirectUri: returnUrl, state: id, keys: await keysOf(name, app) }) };
  }

  /**
   * Paso 2: la plataforma devuelve a la persona a nuestra página, y la página entrega aquí el código con su sesión. Tiene que
   * ser la misma persona que empezó: si no, alguien podría mandar su enlace y quedarse con el canal de quien lo acepte.
   */
  async function finishConnect(me, b) {
    const id = String(b.state ?? '').replace(/[^0-9a-f]/g, '') || 'x';
    const { before: login } = await shared.db.change(`ingresos/${id}`, (l) => (l && l.user === me.id ? null : undefined)); // sirve una sola vez
    if (!login || login.user !== me.id || login.expires < Date.now()) throw new AppError('La conexión caducó. Inténtalo de nuevo.');
    const group = await grupos.groupFor(me, login.group);
    const fail = (error) => ({ group: group.id, error });
    if (!b.code) return fail(b.error === 'access_denied' ? 'Cancelaste la conexión.' : `No se pudo conectar: ${String(b.detail || b.error || 'sin detalle').slice(0, 300)}`);
    return inGroup(group.id, async () => {
      try {
        const accounts = await platforms[login.platform].connect({ code: String(b.code), redirectUri: returnUrl, keys: await keysOf(login.platform, login.app) });
        const known = new Set((await cloud.db.list('channels')).map((c) => c.id));
        for (const a of accounts) known.add(channelId(a.platform ?? login.platform, a.externalId));
        if (known.size > grupos.LIMITS.channels) return fail(`Un grupo admite hasta ${grupos.LIMITS.channels} canales.`);
        const ids = [];
        for (const a of accounts) ids.push(await upsertChannel(a.platform ?? login.platform, { ...a, app: login.app }));
        await syncWithin(ids, 20_000);
        return { group: group.id, ok: [...new Set(accounts.map((a) => a.name))].join(', ') };
      } catch (e) {
        if (!(e instanceof AppError)) console.error(e);
        return fail(e instanceof AppError ? e.message : 'No se pudo conectar la cuenta.');
      }
    });
  }

  /** Lo que no pertenece a un grupo. */
  async function common(req, path, me) {
    const [, invite] = /^\/api\/invitacion\/([\w-]+)$/.exec(path) ?? [];
    if (req.method === 'GET' && path === '/api/grupos') return { groups: await grupos.myGroups(me), max: grupos.LIMITS.groups, admin: await shared.auth.isAdmin(me.id) };
    if (req.method === 'POST' && path === '/api/grupos') return grupos.createGroup(me, await body(req));
    if (req.method === 'GET' && invite) return grupos.lookInvite(me, invite);
    if (req.method === 'POST' && invite) return grupos.join(me, invite);
    if (req.method === 'POST' && path === '/api/conexion') return finishConnect(me, await body(req));
    const [, , platform] = /^\/api\/sitio(\/(\w+))?$/.exec(path) ?? [];
    if (path.startsWith('/api/sitio') && (await shared.auth.isAdmin(me.id))) return site(req, platform, me);
    throw new AppError('Ruta no encontrada.', 404);
  }

  /** Las apps del sitio en cada red. Solo para quien administra Paginita Pro; para los demás esta ruta no existe. */
  async function site(req, platform, me) {
    if (req.method !== 'GET') {
      need(Object.hasOwn(FIELDS, platform) || null);
      if (req.method === 'DELETE') await shared.db.del(`sitio/${platform}`);
      else {
        const b = await body(req);
        const next = { ...mergeKeys(platform, await getSite(platform), b), open: !!b.open };
        if (!platforms[platform].isConfigured(next)) throw new AppError('Faltan claves de esta app.');
        await setSite(platform, next, me.id);
      }
    }
    return { redirectUri: returnUrl, apps: Object.fromEntries(await Promise.all(Object.keys(FIELDS).map(async (p) => { const s = await getSite(p); return [p, { ...showKeys(p, s), open: !!s.open }]; }))) };
  }

  async function handle(req, res) {
    const url = new URL(req.url, 'http://x');
    const { origin } = req.headers;
    if (origin && !allowed.has(origin)) throw new AppError('Abre Multicanal desde paginita-pro.cl para usarlo.', 403);
    if (origin) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin'); }
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      res.setHeader('Access-Control-Max-Age', '7200');
      return res.writeHead(204).end();
    }
    const reply = (out) => res.writeHead(200, HEADERS).end(JSON.stringify(out));
    if (req.method === 'GET' && url.pathname === '/api/salud') return reply(await check());
    const me = await user(req);
    if (!me) throw new AppError('Inicia sesión para usar Multicanal.', 401);
    const [, id, path] = /^\/g\/([\w-]+)(\/.*)$/.exec(url.pathname) ?? [];
    if (!id) return reply(await common(req, url.pathname, me));
    const group = await grupos.groupFor(me, id); // quien no está en el grupo no pasa de aquí
    return inGroup(group.id, async () => {
      if (path === '/api/state') await grupos.seen(group, me);
      for (const r of routes) {
        const m = r.method === req.method && r.regex.exec(path);
        if (m) return reply(await r.handler({ req, res, me, group, origin: origin ?? origins[0], params: m.groups ?? {}, query: url.searchParams }));
      }
      throw new AppError('Ruta no encontrada.', 404);
    });
  }

  return (req, res) => handle(req, res).catch((e) => {
    const known = e instanceof AppError;
    if (!known) console.error(e);
    if (res.headersSent) return res.end();
    res.writeHead(known ? e.status : 500, HEADERS).end(JSON.stringify({ error: known ? e.message : 'Ocurrió un error inesperado en la app.', ...(e.code === 'sin-grupo' && { code: e.code }) }));
  });
}
