import { cloud } from './cloud.js';
import { AppError } from './http.js';

/** Instagram y TikTok aceptan 5 etiquetas por publicación desde 2025. En Facebook es solo un tope razonable. */
export const MAX_TAGS = { tiktok: 5, instagram: 5, facebook: 10 };
const NAMES = { tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook' };
const HASHTAG = /#([\p{L}\p{N}_]+)/gu;
const same = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Las #etiquetas escritas dentro de un texto, sin el #. */
export const tagsIn = (text) => [...String(text ?? '').matchAll(HASHTAG)].map((m) => m[1]);
/** Sin repetidas, sin # y sin comas. En YouTube una etiqueta puede tener espacios; en las demás se juntan las palabras. */
export function cleanTags(list, platform) {
  const seen = new Set();
  const out = [];
  for (const raw of Array.isArray(list) ? list : []) {
    let t = String(raw ?? '').replace(/^[#\s]+/, '').replace(/[,<>"]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
    if (platform && platform !== 'youtube') t = t.replace(/[^\p{L}\p{N}_]/gu, '');
    if (!t || seen.has(same(t))) continue;
    seen.add(same(t));
    out.push(t);
  }
  return out.slice(0, 60);
}
/** El texto con sus etiquetas al final; las que ya estaban escritas no se repiten. */
export function withTags(text, tags) {
  const there = new Set(tagsIn(text).map(same));
  const extra = tags.filter((t) => !there.has(same(t))).map((t) => `#${t}`).join(' ');
  return [text.trim(), extra].filter(Boolean).join('\n\n');
}

/** Deja listas las etiquetas de un destino: en YouTube van aparte y en las demás redes dentro del texto. */
export function applyTags(platform, options, post) {
  const tags = cleanTags(options.tags, platform);
  if (platform === 'youtube') {
    if (tags.reduce((n, t) => n + t.length + (t.includes(' ') ? 2 : 0) + 1, -1) > 500) throw new AppError('Las etiquetas de YouTube suman más de 500 caracteres. Quita algunas.');
    return { ...options, tags };
  }
  const { tags: _, ...rest } = options;
  const text = String(options.text ?? '').trim();
  const full = tags.length ? withTags(text || post.description || post.title, tags) : text;
  const max = options.mode === 'draft' ? null : MAX_TAGS[platform]; // a un borrador de TikTok no le llega el texto: no es motivo para no enviarlo
  if (max && new Set(tagsIn(full || post.description).map(same)).size > max) throw new AppError(`${NAMES[platform]} admite hasta ${max} etiquetas por publicación. Quita algunas.`);
  return { ...rest, text: full };
}

/**
 * Sugerencias por red, según lo que ya funcionó en estos canales: qué etiquetas se han usado, cuántas veces y con cuántas vistas
 * en promedio. Las usadas en publicaciones desde aquí también cuentan, aunque el video todavía no tenga cifras.
 */
export async function suggestTags() {
  const channels = await cloud.db.list('channels');
  const [stats, posts] = await Promise.all([channels.length ? cloud.db.getAll(channels.map((c) => `stats/${c.id}`)) : [], cloud.db.list('posts', { latest: ['sort', 60] })]);
  const found = {};
  const note = (platform, tag, views) => {
    const t = ((found[platform] ??= {})[same(tag)] ??= { tag, uses: 0, views: 0, seen: 0 });
    t.uses++;
    if (views != null) { t.views += views; t.seen++; }
  };
  channels.forEach((c, i) => { for (const v of stats[i]?.videos ?? []) for (const t of cleanTags(v.tags, c.platform)) note(c.platform, t, v.views); });
  for (const p of posts) for (const t of Object.values(p.targets)) for (const tag of cleanTags(t.platform === 'youtube' ? t.options?.tags : tagsIn(t.options?.text), t.platform)) note(t.platform, tag, null);
  return Object.fromEntries(Object.entries(found).map(([platform, tags]) => [platform, Object.values(tags)
    .map(({ tag, uses, views, seen }) => ({ tag, uses, views: seen ? Math.round(views / seen) : null }))
    .sort((a, b) => (b.views ?? 0) * Math.min(b.uses, 3) - (a.views ?? 0) * Math.min(a.uses, 3) || b.uses - a.uses).slice(0, 40)]));
}
