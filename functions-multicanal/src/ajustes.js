import { cloud } from './cloud.js';
import { AppError } from './http.js';
import { cleanTags } from './etiquetas.js';

/** Preferencias del grupo. ajustes/lectura { every } · ajustes/publicar { …opciones por defecto } */
export const LIVE = 0.05; // 3 minutos: una lectura rápida, además de la completa de cada hora (ver vivo.js)
export const EVERY = [1, LIVE, 3, 6, 12, 24, 0]; // horas entre lecturas; 0 = solo a mano
const NETWORKS = ['youtube', 'tiktok', 'instagram', 'facebook'];
const pick = (v, list) => (list.includes(v) ? v : list[0]);

export async function getAjustes() {
  const [lectura, publicar] = await cloud.db.getAll(['ajustes/lectura', 'ajustes/publicar']);
  return { every: lectura?.every ?? 1, publicar: publicar ?? null };
}
const chosen = async () => (await cloud.db.get('ajustes/lectura'))?.every ?? 1;
/** Horas entre lecturas completas. */
export const readEvery = async () => { const n = await chosen(); return n === LIVE ? 1 : n; };
export const isLive = async () => (await chosen()) === LIVE;

export async function saveAjustes(b) {
  if (b.every !== undefined) {
    if (!EVERY.includes(b.every)) throw new AppError('Elige cada cuánto se actualizan los datos.');
    await cloud.db.set('ajustes/lectura', { every: b.every });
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
