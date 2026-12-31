/* Etiquetas: cuáles lleva cada red y cuáles sugerir. Sin pantalla, para poder probarlo (colabtex/tests/multicanal.test.cjs). */

/** TikTok e Instagram aceptan 5 por publicación; en Facebook es un tope razonable y YouTube limita el largo. Igual que en el servidor. */
export const MAX_TAGS = { tiktok: 5, instagram: 5, facebook: 10 };
const YOUTUBE_CHARS = 500;
export const plain = (t) => String(t).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const key = (t) => plain(t).replace(/[^\p{L}\p{N}]/gu, '');

/** Lo que alguien escribió o pegó: «#uno #dos», «uno, dos» o una sola con espacios. */
export function readTags(text) {
  const parts = /#/.test(text) ? text.split(/[#,\n]+/) : text.split(/[,\n]+/);
  return parts.map((t) => t.replace(/\s+/g, ' ').trim().slice(0, 100)).filter(Boolean);
}
export function addTags(list, more) {
  const out = [...list];
  for (const t of more) if (key(t) && !out.some((x) => key(x) === key(t))) out.push(t);
  return out;
}
/** Fuera de YouTube una etiqueta va pegada: «pan casero» se publica como #pancasero. */
export const shapeFor = (platform, tag) => (platform === 'youtube' ? tag : tag.replace(/[^\p{L}\p{N}_]/gu, ''));

/** Las #etiquetas ya escritas dentro de un texto: también cuentan para el tope. */
export const written = (text) => addTags([], [...String(text ?? '').matchAll(/#([\p{L}\p{N}_]+)/gu)].map((m) => m[1]));

/** Recorta a lo que admite la red. Devuelve también cuántas quedaron fuera. */
export function fit(platform, tags, text = '') {
  let list = addTags([], tags.map((t) => shapeFor(platform, t)));
  if (platform !== 'youtube') {
    const there = written(text);
    list = list.filter((t) => !there.some((x) => key(x) === key(t)));
    const room = Math.max(0, MAX_TAGS[platform] - there.length);
    return { tags: list.slice(0, room), left: Math.max(0, list.length - room) };
  }
  let size = -1;
  const kept = list.filter((t) => { const n = size + t.length + (t.includes(' ') ? 2 : 0) + 1; if (n > YOUTUBE_CHARS) return false; size = n; return true; });
  return { tags: kept, left: list.length - kept.length };
}
/**
 * Las etiquetas de una red: primero las de este video, después las fijas de la red y al final las fijas de siempre, para que al
 * recortar a 5 queden las que hablan del video.
 */
export function tagsFor(platform, { tags, fixed, text }) {
  const always = new Set((fixed?.general ?? []).map(key));
  const [mine, usual] = [tags.filter((t) => !always.has(key(t))), tags.filter((t) => always.has(key(t)))];
  return fit(platform, [...mine, ...(fixed?.[platform] ?? []), ...usual], text);
}

const EMPTY = new Set('a al algo ante antes asi aunque cada como con contra cual cuando de del desde donde dos el ella ellos en entre era eres es esa ese eso esta estan estas este esto estos fue ha hace hacer hasta hay la las le les lo los mas me mi mis mucho muy nada ni no nos nosotros o otra otro para pero por porque que quien se ser si sin sobre solo son su sus tambien te tengo tiene toda todo todos tu tus un una uno unos vamos van ver y ya yo parte episodio capitulo video videos nuevo nueva mejor minuto minutos segundos horas'.split(' '));
const USUAL = { youtube: ['shorts'], tiktok: ['parati', 'fyp'], instagram: ['reels', 'explorar'], facebook: ['reels'] };

/** Las palabras del título que dicen de qué trata: con mayúscula o largas primero, y los nombres compuestos juntos. */
export function wordsOf(title) {
  const parts = String(title).replace(/#[\p{L}\p{N}_]+/gu, ' ').split(/[^\p{L}\p{N}\s]+/u).map((p) => p.match(/[\p{L}\p{N}]+/gu) ?? []);
  const words = parts.flat();
  const good = (w) => w && w.length > 2 && !EMPTY.has(plain(w)) && !/^\d+$/.test(w);
  // Un nombre: dos o tres palabras seguidas con mayúscula. La que abre la frase lleva mayúscula igual, así que no cuenta sola.
  const pairs = [];
  for (const part of parts) for (let i = 0; i < part.length; i++) {
    let end = i;
    while (good(part[end]) && /^\p{Lu}/u.test(part[end])) end++;
    const start = i === 0 && end < part.length && end - i < 3 ? i + 1 : i;
    if (end - start === 2 || end - start === 3) pairs.push(part.slice(start, end).join(' '));
    i = end;
  }
  const joined = new Set(pairs.flatMap((p) => p.split(' ')));
  return addTags([], [...pairs, ...words.filter((w) => good(w) && !joined.has(w))].map((w) => w.toLowerCase()));
}

/**
 * Sugerencias, de más a menos útil: lo que ya usaron y coincide con el título, las palabras del título, lo que mejor funcionó en
 * estos canales y lo habitual de cada red. `used`: { red: [{ tag, uses, views }] }. Con varias redes se juntan sus historiales.
 */
export function suggest({ platforms, title = '', used = {}, have = [], max = 12 }) {
  const words = wordsOf(title);
  const inTitle = new Set((plain(title).match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => w.length > 2 && !EMPTY.has(w)));
  const about = (tag) => { const list = plain(tag).match(/[\p{L}\p{N}]+/gu) ?? []; return list.length > 0 && (list.every((w) => inTitle.has(w)) || words.some((w) => key(w) === key(tag))); };
  const past = new Map();
  for (const p of platforms) for (const u of used[p] ?? []) {
    const old = past.get(key(u.tag));
    past.set(key(u.tag), old ? { ...old, uses: old.uses + u.uses, views: Math.max(old.views ?? 0, u.views ?? 0) || null } : { ...u });
  }
  const rank = (a, b) => (b.views ?? 0) - (a.views ?? 0) || b.uses - a.uses;
  const known = [...past.values()].sort(rank);
  const taken = new Set(have.map(key));
  const out = [];
  const add = (list, n = Infinity) => { for (const s of list) { if (out.length >= max || n < 1) return; if (!key(s.tag) || taken.has(key(s.tag))) continue; taken.add(key(s.tag)); out.push(s); n--; } };
  add(known.filter((u) => about(u.tag)));
  add(words.map((tag) => ({ tag })), 6);
  add(known, 6);
  add(platforms.flatMap((p) => USUAL[p] ?? []).map((tag) => ({ tag })));
  return out;
}

/** Cómo parte TikTok en una publicación nueva: lo de siempre si se puede; por Buffer solo si la cuenta está ahí, o el video no llegaría. */
export function tiktokMode(usual, { canDirect, buffer, inBuffer }) {
  const can = { draft: true, direct: canDirect, buffer: buffer && inBuffer, notify: buffer && inBuffer };
  return can[usual] ? usual : can.buffer ? 'buffer' : 'draft';
}
