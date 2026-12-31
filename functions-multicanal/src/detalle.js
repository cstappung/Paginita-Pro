import { cloud } from './cloud.js';

/**
 * Lo que cada red cuenta de un video además de sus contadores: cuánto se queda la gente, cuántos se suscriben, a cuántos llega.
 * detalle/<canal> { at, videos: { <video>: { subs, lost, avg, pct, minutes, reach, saved, skip, engaged } } }
 * `avg` en segundos, `pct` y `skip` en porcentaje. Un dato que la red no entrega no se guarda: no es lo mismo que cero.
 */
const FIELDS = ['subs', 'lost', 'avg', 'pct', 'minutes', 'reach', 'saved', 'skip', 'engaged'];
export const detailOf = (id) => cloud.db.get(`detalle/${id}`);
export async function saveDetail(id, rows) {
  const videos = Object.fromEntries(rows.map(({ id: video, ...r }) => [String(video), Object.fromEntries(FIELDS.filter((k) => Number.isFinite(r[k])).map((k) => [k, Math.round(r[k] * 100) / 100]))]).filter(([, r]) => Object.keys(r).length).slice(0, 200));
  if (!(await cloud.db.get(`channels/${id}`))) return;
  await cloud.db.set(`detalle/${id}`, { at: Date.now(), videos });
}
/** ¿Toca volver a pedirlo? Las redes lo actualizan una vez al día: cada 3 horas basta. */
export const detailDue = async (id, now = Date.now()) => now - ((await detailOf(id))?.at ?? 0) > 3 * 3600_000 - 10 * 60_000;
