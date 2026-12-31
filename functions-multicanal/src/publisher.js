import path from 'node:path';
import os from 'node:os';
import { mkdtemp, rm, stat } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { cloud, shared, inGroup, groupId } from './cloud.js';
import { purge } from './grupos.js';
import { dropOldComments } from './comentarios.js';
import { dropOldAudience } from './audiencia.js';
import { echo } from './salud.js';
import { getChannel } from './store.js';
import { platforms } from './platforms/index.js';
import * as audio from './audio.js';
import { AppError } from './http.js';

const LATE_LIMIT = 60 * 60_000; // con más atraso no se publica solo
const STUCK = 35 * 60_000; // un trabajo dura como máximo 30 minutos
const AGAIN = 10 * 60_000; // si un encargo se perdió, se repite después de este tiempo
const WRITE_EVERY = 3000; // el avance no se guarda más seguido
const SKEW = 10_000; // los relojes de dos computadores de la nube pueden diferir un poco
const DAY = 86_400_000;
const KEEP_POSTS = 300;
export const videoPath = (id) => `videos/${id}`;
export const musicPath = (id) => `musica/${id}`;
const INTERRUPTED = 'La subida se cortó antes de terminar. Antes de reintentar, revisa en la plataforma si el video alcanzó a publicarse.';

const targetsOf = (post) => Object.entries(post.targets);
const outcome = (post) => {
  const states = Object.values(post.targets).map((t) => t.status);
  const failed = states.filter((s) => s === 'error').length;
  return failed === 0 ? 'done' : failed === states.length ? 'error' : 'partial';
};

/**
 * La agenda es común a todos los grupos: dice qué publicaciones hay que mirar y desde cuándo, para que el reloj no tenga
 * que abrir cada grupo cada minuto. Es solo un aviso: qué hacer lo decide siempre la publicación.
 */
const agenda = (id, group = groupId()) => `agenda/${group}~${id}`;
export const remind = (id, at) => shared.db.set(agenda(id), { group: groupId(), post: id, at });
export const forget = (id, group) => shared.db.del(agenda(id, group));

/** Encarga la publicación. Si el encargo se pierde, el reloj la vuelve a pedir: por eso queda anotada antes. */
export async function request(id) {
  await cloud.db.update(`posts/${id}`, { asked_at: Date.now() });
  await cloud.queue.add({ kind: 'post', id }).catch((e) => console.error('No se pudo encargar la publicación:', e.message));
}

/** Solo uno puede tomar cada publicación, aunque el encargo llegue repetido. */
async function claim(id, now) {
  let mine;
  const { after } = await cloud.db.change(`posts/${id}`, (post) => {
    mine = null;
    if (!post || !['queued', 'scheduled'].includes(post.status) || !(post.due_at <= now + SKEW)) return undefined;
    mine = targetsOf(post).filter(([, x]) => x.status === 'pending').map(([k]) => k);
    if (!mine.length) return undefined;
    for (const k of mine) Object.assign(post.targets[k], { status: 'uploading', progress: 0 });
    return { ...post, status: 'publishing', started_at: now, due_at: null };
  });
  return mine?.length ? { ...after, id, mine } : null;
}

/** Publica en paralelo en todos los destinos pendientes. Un fallo en uno no detiene a los demás. */
export async function publishPost(id, now = Date.now()) {
  const post = await claim(id, now);
  if (!post) return false;
  const dir = await mkdtemp(path.join(os.tmpdir(), 'multicanal-'));
  try {
    const files = {}; // cada archivo se baja una sola vez, y los destinos que piden el mismo sonido comparten la copia
    const once = (key, make) => (files[key] ??= make());
    const local = (from, name) => once(name, async () => {
      const to = path.join(dir, name);
      if (!(await cloud.files.download(from, to))) throw new AppError('El archivo ya se borró de la nube. Crea la publicación otra vez.');
      return to;
    });
    const fileFor = async (choice) => {
      const video = await local(videoPath(post.file_id), 'video');
      const plan = audio.planFor(post.sound, choice);
      if (!plan) return { filePath: video, size: (await stat(video)).size };
      return once(JSON.stringify(plan), async () => audio.render({ video, fileName: post.file_name, plan, dir, music: plan.music && await local(musicPath(plan.music), 'musica') }));
    };
    await Promise.all(post.mine.map((key) => publishTarget(post, key, fileFor)));
  } finally { await rm(dir, { recursive: true, force: true }).catch(() => {}); }
  await settle(id);
  return true;
}

/** Enlace temporal para que una red baje el video. Queda en `previas/`: si algo se corta, la limpieza diaria lo borra igual. */
async function lend(filePath, about) {
  const place = `previas/${randomUUID()}`;
  return { url: await cloud.files.share(filePath, place, about), remove: () => cloud.files.remove(place).catch(() => {}) };
}

async function publishTarget(post, key, fileFor) {
  const target = post.targets[key];
  let writes = Promise.resolve();
  let last = 0;
  const set = (fields) => { writes = writes.then(() => cloud.db.update(`posts/${post.id}`, Object.fromEntries(Object.entries(fields).map(([k, v]) => [`targets.${key}.${k}`, v])))); return writes; };
  const quiet = (fields) => { set(fields).catch(() => {}); writes = writes.catch(() => {}); }; // perder un avance no detiene la subida
  try {
    const channel = await getChannel(target.channel_id);
    if (!channel) throw new AppError('Este canal ya no está conectado.');
    const { filePath, ...changed } = await fileFor(target.options.sound);
    const r = await platforms[target.platform].publish({
      channel, post: { ...post, ...changed }, options: target.options, filePath,
      shareFile: () => lend(filePath, { mime: changed.mime ?? post.mime ?? 'video/mp4', name: post.file_name }),
      onProgress: (p) => { if (Date.now() - last < WRITE_EVERY) return; last = Date.now(); quiet({ progress: p }); },
      onProcessing: () => quiet({ status: 'processing', progress: 100 }),
    });
    await set({ status: r.onPhone ? 'phone' : 'done', progress: 100, url: r.url ?? null, note: r.note ?? null });
  } catch (e) {
    if (!(e instanceof AppError)) console.error(e);
    await set({ status: 'error', progress: 0, url: null, note: e instanceof AppError ? e.message : 'Error inesperado al publicar. Antes de reintentar, revisa en la plataforma si el video alcanzó a publicarse.' });
  }
}

async function settle(id) {
  const { after } = await cloud.db.change(`posts/${id}`, (p) => (p ? { ...p, status: outcome(p), finished_at: Date.now() } : undefined));
  await forget(id);
  if (after?.status === 'done') await releaseFiles({ ...after, id }); // ya está en cada plataforma: no hace falta guardarlo
}

/** Borra el video y la música, salvo que otra publicación los necesite. */
export async function releaseFiles(post) {
  const waiting = (await cloud.db.list('posts', { where: ['file_id', post.file_id] })).some((p) => p.id !== post.id && p.status !== 'done');
  if (waiting) return;
  await cloud.files.remove(videoPath(post.file_id)).catch(() => {});
  if (post.sound.music) await cloud.files.remove(musicPath(post.sound.music)).catch(() => {});
}

export async function retryTarget(id, key) {
  const now = Date.now();
  await cloud.db.change(`posts/${id}`, (p) => {
    if (p?.targets[key]?.status !== 'error') throw new AppError('Este destino ya no tiene errores.', 404);
    if (['publishing', 'queued'].includes(p.status)) throw new AppError('Espera a que terminen las otras subidas.', 409);
    Object.assign(p.targets[key], { status: 'pending', note: null });
    return { ...p, status: 'queued', due_at: now };
  });
  await remind(id, now);
}

/** Video con el sonido elegido, para escucharlo o descargarlo antes de publicar. */
export async function makePreview(id) {
  const place = `previas/${id}`;
  const p = await cloud.db.get(place);
  if (p?.status !== 'working') return;
  const dir = await mkdtemp(path.join(os.tmpdir(), 'multicanal-'));
  const bring = async (from, name) => { const to = path.join(dir, name); if (!(await cloud.files.download(from, to))) throw new AppError('No encontramos el archivo subido. Elígelo otra vez.'); return to; };
  try {
    const copy = await audio.render({ video: await bring(videoPath(p.file_id), 'video'), fileName: p.file_name, plan: p.plan, dir, music: p.plan.music && await bring(musicPath(p.plan.music), 'musica') });
    const name = `${path.basename(p.file_name, path.extname(p.file_name))}-${p.plan.music ? 'con-musica' : 'sin-sonido'}${path.extname(p.file_name)}`;
    const url = await cloud.files.share(copy.filePath, `previas/${id}-${randomUUID()}`, { mime: copy.mime, name });
    await cloud.db.update(place, { status: 'ready', url });
  } catch (e) {
    if (!(e instanceof AppError)) console.error(e);
    await cloud.db.update(place, { status: 'error', error: e instanceof AppError ? e.message : 'No se pudo preparar el video.' });
  } finally { await rm(dir, { recursive: true, force: true }).catch(() => {}); }
}

/** Trabajos largos que encarga la app. */
export const work = ({ kind, id, group }) => (kind === 'ping' ? echo(id) : inGroup(group, () => (kind === 'post' ? publishPost(id) : kind === 'preview' ? makePreview(id) : undefined)));

/** Cada minuto: publica lo programado y cierra lo que quedó a medias, sin repetirlo solo para no publicar dos veces. */
export async function runSchedule(now = Date.now()) {
  const due = await shared.db.list('agenda', { until: ['at', now] });
  await Promise.all(due.map((e) => inGroup(e.group, () => attend(e.post, now)).catch((err) => console.error(err)))); // un grupo con problemas no frena a los demás
}
async function attend(id, now) {
  const p = await cloud.db.get(`posts/${id}`);
  if (['queued', 'scheduled'].includes(p?.status)) {
    if (p.due_at > now) return remind(id, p.due_at);
    if (now - p.due_at <= LATE_LIMIT) { if ((p.asked_at ?? 0) < p.due_at || now - p.asked_at > AGAIN) await request(id); return; }
    await cloud.db.change(`posts/${id}`, (c) => (c && ['queued', 'scheduled'].includes(c.status) && c.due_at === p.due_at ? { ...c, status: 'missed', due_at: null } : undefined));
  } else if (p?.status === 'publishing') {
    if (now - p.started_at < STUCK) return remind(id, p.started_at + STUCK);
    await cloud.db.change(`posts/${id}`, (c) => {
      if (c?.status !== 'publishing' || c.started_at !== p.started_at) return undefined;
      for (const [, x] of targetsOf(c)) if (['uploading', 'processing', 'pending'].includes(x.status)) Object.assign(x, { status: 'error', progress: 0, note: INTERRUPTED });
      return { ...c, status: outcome(c), finished_at: now };
    });
  } else if (!p && now - (await shared.db.get(agenda(id)))?.at < 10 * 60_000) return; // se anota antes de crearla: puede venir en camino
  await forget(id);
}

/** Una vez al día: borra archivos que ya nadie usa. Los de una publicación con errores se guardan 7 días por si se reintenta. */
export async function cleanUp(now = Date.now()) {
  const keep = new Set();
  for (const p of await cloud.db.list('posts')) {
    const waiting = ['queued', 'scheduled', 'publishing'].includes(p.status);
    if (!waiting && !(['error', 'partial', 'missed'].includes(p.status) && now - (p.finished_at ?? p.scheduled_at ?? p.created_at) < 7 * DAY)) continue;
    keep.add(videoPath(p.file_id));
    if (p.sound.music) keep.add(musicPath(p.sound.music));
  }
  for (const f of await cloud.files.list()) if (!keep.has(f.path) && now - f.created > DAY) await cloud.files.remove(f.path).catch(() => {});
  for (const p of await cloud.db.list('previas')) if (now - p.created_at > DAY) await cloud.db.del(`previas/${p.id}`);
  await dropOldComments(now);
  await dropOldAudience(now);
  const old = (await cloud.db.list('posts', { latest: ['sort', 1000] })).slice(KEEP_POSTS).filter((p) => ['done', 'partial', 'error', 'missed'].includes(p.status));
  for (const p of old) await cloud.db.del(`posts/${p.id}`);
}
export async function cleanGroups(now = Date.now()) {
  for (const g of await shared.db.list('grupos')) await inGroup(g.id, () => cleanUp(now)).catch((e) => console.error(e));
  await purge(now);
}
