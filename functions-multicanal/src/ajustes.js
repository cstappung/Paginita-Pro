import { cloud } from './cloud.js';
import { AppError } from './http.js';
import { cleanTags } from './etiquetas.js';

/** Preferencias del grupo. ajustes/lectura { minutes } · ajustes/publicar { …opciones por defecto } */
export const MIN_EVERY = 10; const MAX_EVERY = 24 * 60; // minutos entre lecturas; 0 = solo a mano
/** El reloj pasa cada 5 minutos por las lecturas rápidas y cada 15 por las completas: otro número no se cumpliría. */
const settle = (n) => { const step = n < 60 ? 5 : 15; return Math.round(n / step) * step; };
/** Antes se guardaba en horas (`every`), y «cada 3 minutos» fue un error: quería decir 30. */
const minutesOf = (l) => l?.minutes ?? (l?.every == null ? 60 : l.every === 0.05 ? 30 : l.every * 60);
const NETWORKS = ['youtube', 'tiktok', 'instagram', 'facebook'];
const pick = (v, list) => (list.includes(v) ? v : list[0]);

export async function getAjustes() {
  const [lectura, publicar] = await cloud.db.getAll(['ajustes/lectura', 'ajustes/publicar']);
  return { minutes: minutesOf(lectura), publicar: publicar ?? null };
}
/** Cada cuántos minutos se lee, y cada cuántos va la lectura completa: nunca más de una por hora. Entre medio van las rápidas (ver vivo.js). */
export async function readEvery() { const n = minutesOf(await cloud.db.get('ajustes/lectura')); return { minutes: n, full: n && Math.max(60, n), quick: n > 0 && n < 60 }; }

export async function saveAjustes(b) {
  if (b.minutes !== undefined) {
    const n = b.minutes;
    if (!Number.isFinite(n) || (n !== 0 && (n < MIN_EVERY || n > MAX_EVERY))) throw new AppError('Elige un tiempo entre 10 minutos y 24 horas.');
    await cloud.db.set('ajustes/lectura', { minutes: settle(n) });
  }
  if (b.publicar === null) await cloud.db.del('ajustes/publicar');
  else if (b.publicar !== undefined) {
    const p = Object(b.publicar);
    const known = new Set((await cloud.db.list('channels')).map((c) => c.id));
    const { youtube: y = {}, tiktok: t = {}, instagram: i = {}, facebook: f = {} } = p;
    await cloud.db.set('ajustes/publicar', {
      channels: [...new Set(Array.isArray(p.channels) ? p.channels : [])].filter((c) => known.has(c)),
      youtube: { privacy: pick(y?.privacy, ['', 'public', 'unlisted', 'private']), madeForKids: typeof y?.madeForKids === 'boolean' ? y.madeForKids : null },
      // Quién ve un video directo en TikTok no se recuerda: TikTok exige elegirlo cada vez.
      tiktok: { mode: pick(t?.mode, ['', 'buffer', 'notify', 'draft', 'direct']) },
      instagram: { mode: pick(i?.mode, ['', 'notify']) },
      facebook: { visibility: pick(f?.visibility, ['public', 'draft']) },
      tags: Object.fromEntries(['general', ...NETWORKS].map((n) => [n, cleanTags(p.tags?.[n], n === 'general' ? '' : n).slice(0, 30)])),
      closing: String(p.closing ?? '').trim().slice(0, 1000),
    });
  }
  return getAjustes();
}
