import { cloud, shared, inGroup, groupId } from './cloud.js';
import { getChannel, getStats, updateChannel, day } from './store.js';
import { platforms } from './platforms/index.js';
import { AppError } from './http.js';
import { readEvery } from './ajustes.js';
import { addReading, getLive, setLive } from './vivo.js';
import { spendReads } from './grupos.js';

const MINUTE = 60_000; const HOUR = 60 * MINUTE;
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
 * Cada cuánto se leen los datos lo elige el grupo (0 = solo a mano). Si la última lectura falló se reintenta después de
 * una hora, para no gastar los límites de uso. Un canal que nunca alcanzó a leerse se lee igual.
 */
export async function syncStale(now = Date.now()) {
  const { full } = await readEvery();
  const due = (await cloud.db.list('channels')).filter((c) => !c.last_try || (full > 0 && now - c.last_try > (c.last_error ? 60 : full) * MINUTE - SLACK));
  await Promise.all(due.map((c) => syncChannel(c.id)));
}
/** Lo mismo en todos los grupos en uso, de a pocos para no llenar la memoria. */
export async function syncGroups(now = Date.now()) {
  const waiting = (await shared.db.list('grupos')).filter((g) => now - (g.seen_at ?? 0) < QUIET);
  const next = async () => { for (let g = waiting.pop(); g; g = waiting.pop()) await inGroup(g.id, () => syncStale(now)).catch((e) => console.error(e)); };
  await Promise.all([1, 2, 3, 4].map(next));
}

const AWAKE = 48 * HOUR; // si nadie abre el grupo en dos días, alcanza con la lectura de cada hora
const LOOK = 14 * 60_000; // cada cuánto una lectura rápida vuelve a buscar videos nuevos
const REST = 15 * 60_000; // pausa después de un fallo
const EARLY = 2.5 * MINUTE; // el reloj pasa cada 5 minutos y una lectura termina un poco después: sin holgura se saltaría una vuelta
/** Lectura rápida de un canal. Un fallo aquí no se muestra: si el problema es de verdad, la lectura completa lo dirá. */
async function readLive(row, now, minutes) {
  const id = row.id;
  const live = await getLive(id);
  const last = Math.max(live?.t?.at(-1) ?? 0, row.last_sync);
  if (live?.wait > now || now - last < minutes * MINUTE - EARLY) return;
  const looking = now - (live?.looked ?? 0) > LOOK;
  try {
    const channel = await getChannel(id);
    if (!channel) return;
    if (row.platform === 'youtube' && !(await spendReads(channel.app === 'sitio' ? 'sitio' : groupId(), looking ? 3 : 2, day()))) return;
    const known = looking ? (await getStats(id)).videos : null;
    const base = known ? { ...live, ids: known.map((v) => v.id), newest: Math.max(0, ...known.map((v) => v.published_at ?? 0)), looked: now } : live;
    const read = await platforms[row.platform].quick(channel, { ids: base.ids, fresh: looking });
    if (!(await cloud.db.get(`channels/${id}`))) return; // lo desconectaron mientras se leía
    await setLive(id, addReading(base, read, now));
    // Apareció un video nuevo: la lectura completa trae su título y lo suma a las listas sin esperar la hora.
    if (read.videos.some((v) => v.publishedAt > base.newest) && now - (row.last_try ?? 0) > 5 * 60_000) await syncChannel(id);
  } catch (e) {
    console.warn(`Lectura rápida de ${row.platform}: ${e.message}`);
    await setLive(id, { ...live, wait: now + REST });
  }
}
/** Los grupos que eligieron menos de una hora y que alguien abrió hace poco. Los canales de Buffer no: él los actualiza una vez al día. */
export async function syncLive(now = Date.now()) {
  const waiting = (await shared.db.list('grupos')).filter((g) => now - (g.seen_at ?? 0) < AWAKE);
  const group = async () => { const { quick, minutes } = await readEvery(); if (quick) await Promise.all((await cloud.db.list('channels')).filter((c) => c.last_sync && !c.buffer && platforms[c.platform].quick).map((c) => readLive(c, now, minutes))); };
  const next = async () => { for (let g = waiting.pop(); g; g = waiting.pop()) await inGroup(g.id, group).catch((e) => console.error(e)); };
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
