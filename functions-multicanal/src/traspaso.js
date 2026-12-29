import { cloud } from './cloud.js';
import { channelId, sealAuth, setSettings, getSettings, cleanVideos } from './store.js';
import { platforms } from './platforms/index.js';
import { AppError } from './http.js';

const text = (v, max = 500) => (v == null ? null : String(v).slice(0, max));
const number = (v) => (v == null || !Number.isFinite(Number(v)) ? null : Number(v));
const DATE = /^\d{4}-\d\d-\d\d$/;
const byDate = (list, key) => Object.fromEntries((list ?? []).filter((r) => DATE.test(r.date)).slice(-400).map((r) => [r.date, { views: number(r.views), interactions: number(r.interactions), [key]: number(r[key]) }]));

/**
 * Recibe el archivo que crea Exportar.bat en el computador. Lo que ya existe en la nube no se toca: así, repetir el
 * traspaso no cambia un permiso vigente por uno viejo.
 */
export async function importData(b, limit = Infinity) {
  if (b?.multicanal !== 1 || !Array.isArray(b.channels)) throw new AppError('Ese archivo no es un traspaso de Multicanal. Créalo con Exportar.bat.');
  for (const p of ['youtube', 'tiktok', 'instagram', 'buffer']) {
    const now = await getSettings(p);
    if (b.settings?.[p] && !Object.keys(now).length) await setSettings(p, b.settings[p]);
  }
  if (b.channels.length > limit) throw new AppError(`Un grupo admite hasta ${limit} canales.`);
  const ids = new Map();
  let added = 0;
  for (const c of b.channels) {
    if (!Object.hasOwn(platforms, String(c.platform)) || !c.external_id || !c.auth) throw new AppError('El archivo de traspaso está incompleto. Vuelve a crearlo.');
    const id = channelId(c.platform, c.external_id);
    ids.set(c.id, id);
    const auth = sealAuth(id, c.auth);
    const { before } = await cloud.db.change(`channels/${id}`, (known) => (known ? undefined : {
        platform: c.platform, external_id: String(c.external_id), name: text(c.name, 200) ?? 'Canal', handle: text(c.handle, 200), avatar: text(c.avatar, 2000), followers: number(c.followers),
        auth, buffer: !!c.auth.buffer, last_sync: number(c.last_sync), last_try: 0, last_error: null, renewing: 0,
      }));
    if (!before) {
      await cloud.db.set(`stats/${id}`, { daily: byDate(c.daily, 'followersDelta'), snapshots: byDate(c.snapshots, 'followers'), videos: cleanVideos(c.videos ?? []) });
      added++;
    }
  }
  const names = new Set((await cloud.db.list('marcas')).map((g) => g.name.toLowerCase()));
  for (const g of b.groups ?? []) if (g.name && !names.has(String(g.name).toLowerCase())) await cloud.db.set(`marcas/pc-${Number(g.id)}`, { name: text(g.name, 60), channels: (g.channels ?? []).map((c) => ids.get(c)).filter(Boolean) });
  let posts = 0;
  for (const p of b.posts ?? []) {
    // Solo el historial: los videos programados siguen en el computador y se vuelven a crear aquí.
    if (!['done', 'partial', 'error'].includes(p.status) || (await cloud.db.get(`posts/pc-${Number(p.id)}`))) continue;
    const targets = Object.fromEntries((p.targets ?? []).map((t, i) => [`t${i}`, {
      channel_id: ids.get(t.channel_id) ?? null, channel_name: text(t.channel_name, 200) ?? '', platform: String(t.platform), options: {}, status: ['done', 'phone', 'error'].includes(t.status) ? t.status : 'done', progress: 100, url: text(t.url, 2000), note: text(t.note, 1000),
    }]));
    const when = number(p.scheduled_at) ?? number(p.created_at) ?? Date.now();
    await cloud.db.set(`posts/pc-${Number(p.id)}`, {
      title: text(p.title, 200) ?? '', description: text(p.description, 5000) ?? '', file_id: '', file_name: text(p.file_name, 300) ?? '', size: number(p.size) ?? 0, mime: 'video/mp4', duration: number(p.duration),
      created_at: number(p.created_at) ?? when, scheduled_at: number(p.scheduled_at), sort: when, status: p.status, due_at: null, sound: { mute: false, music: null }, old: true, targets,
    });
    posts++;
  }
  return { channels: added, posts };
}
