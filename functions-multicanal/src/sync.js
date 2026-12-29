import { cloud, shared, inGroup } from './cloud.js';
import { getChannel, updateChannel } from './store.js';
import { platforms } from './platforms/index.js';
import { AppError } from './http.js';

const HOUR = 3600_000;
const QUIET = 30 * 24 * HOUR; // un grupo que nadie abre deja de leerse; al volver, retoma

export async function syncChannel(id) {
  await updateChannel(id, { last_try: Date.now() });
  try {
    const channel = await getChannel(id);
    if (!channel) return;
    await platforms[channel.platform].sync(channel);
    await updateChannel(id, { last_sync: Date.now(), last_error: null });
  } catch (e) {
    if (!(e instanceof AppError)) console.error(e);
    await updateChannel(id, { last_error: e instanceof AppError ? e.message : 'No se pudieron leer los datos de este canal.' });
  }
}
/** Datos cada 6 horas; si la última lectura falló, se reintenta después de una hora para no gastar los límites de uso. */
export async function syncStale(now = Date.now()) {
  const due = (await cloud.db.list('channels')).filter((c) => now - (c.last_try ?? 0) > (c.last_error ? HOUR : 6 * HOUR));
  await Promise.all(due.map((c) => syncChannel(c.id)));
}
/** Lo mismo en todos los grupos en uso, de a pocos para no llenar la memoria. */
export async function syncGroups(now = Date.now()) {
  const waiting = (await shared.db.list('grupos')).filter((g) => now - (g.seen_at ?? 0) < QUIET);
  const next = async () => { for (let g = waiting.pop(); g; g = waiting.pop()) await inGroup(g.id, () => syncStale(now)).catch((e) => console.error(e)); };
  await Promise.all([1, 2, 3, 4].map(next));
}

/** Espera la lectura hasta `ms`; si tarda más, el reloj de la nube la retoma. */
export async function syncWithin(ids, ms) {
  let timer;
  const late = new Promise((ok) => { timer = setTimeout(() => ok('late'), ms); });
  const done = await Promise.race([Promise.all(ids.map(syncChannel)), late]);
  clearTimeout(timer);
  if (done === 'late') await Promise.all(ids.map(async (id) => { const c = await cloud.db.get(`channels/${id}`); if (c && !c.last_sync) await updateChannel(id, { last_try: 0 }); }));
  return done !== 'late';
}
