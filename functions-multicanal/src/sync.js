import { cloud, shared, inGroup } from './cloud.js';
import { getChannel, updateChannel } from './store.js';
import { platforms } from './platforms/index.js';
import { AppError } from './http.js';
import { readEvery } from './ajustes.js';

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
const SLACK = 10 * 60_000; // el reloj pasa cada 15 minutos: sin holgura, «cada hora» terminaría siendo cada 75 minutos
/**
 * Cada cuántas horas se leen los datos lo elige el grupo (0 = solo a mano). Si la última lectura falló se reintenta después de
 * una hora, para no gastar los límites de uso. Un canal que nunca alcanzó a leerse se lee igual.
 */
export async function syncStale(now = Date.now()) {
  const every = await readEvery();
  const due = (await cloud.db.list('channels')).filter((c) => !c.last_try || (every > 0 && now - c.last_try > (c.last_error ? 1 : every) * HOUR - SLACK));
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
