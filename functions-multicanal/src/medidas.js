import { cloud } from './cloud.js';
import { day } from './store.js';

/**
 * Las mediciones propias. Cada vez que se leen los datos de un canal se guarda el contador de cada video, y las vistas por hora
 * o por día salen de restar esas lecturas. Así el panel no espera a las plataformas, y todas las redes se miden igual.
 *
 * pulso/<canal>          { since, at, full, last: { <video>: [v, l, c, s] }, own: { <día>: { views, likes, comments, shares, est? } },
 *                          p: [[momento, v, l, c, s, seguidores?]] }  — `p`: lo que ganó el canal entre una lectura y la siguiente,
 *                                                                       y cuántos seguidores tenía
 * medidas/<canal>/<día>  { t: [momento…], v: { <video>: [[momento, v, l, c, s]] } }  — contadores; un punto solo cuando algo cambió
 *
 * Un documento por día: cada lectura reescribe solo el de hoy, y mirar un video lee solo los días que se piden.
 */
export const KEYS = ['views', 'likes', 'comments', 'shares'];
const HOUR = 3600_000;
const DAY = 24 * HOUR;
const KEEP_DAYS = 400;
const KEEP_HOURS = 60; // días con todas sus lecturas; los más antiguos quedan con la última
const KEEP_PULSE = 35 * DAY;
const MAX_VIDEOS = 200; // con historia propia por canal, los más nuevos
const MAX_KNOWN = 1500;
const LOOSE = 12 * HOUR; // si pasa más entre dos lecturas y cruza la medianoche, el reparto entre días es una estimación

const zero = () => [0, 0, 0, 0];
const dateOf = (ms) => day(0, new Date(ms));
const startOf = (date) => new Date(`${date}T00:00:00`).getTime();
const next = (date, n = 1) => day(n, new Date(`${date}T12:00:00`));
const readRow = (v) => KEYS.map((k) => (Number.isFinite(v[k]) ? v[k] : null));

/** Qué parte del tiempo entre dos momentos cae en cada día. */
export function byDay(from, to) {
  if (!(to > from)) return [[dateOf(to), 1]];
  const parts = [];
  for (let a = from; a < to;) {
    const date = dateOf(a);
    const end = Math.min(to, startOf(next(date)));
    parts.push([date, (end - a) / (to - from)]);
    a = end;
  }
  return parts;
}

/** Lo que cambia en `pulso` con una lectura. Sin efectos: la base puede llamarla varias veces. */
export function advance(row, { videos, full, followers = null }, t) {
  if (row && t <= row.at) return undefined;
  const pulse = row ?? { since: t, last: {}, own: {}, p: [] };
  const last = { ...pulse.last };
  const own = { ...pulse.own };
  const sum = zero();
  const add = (gain, from) => {
    gain.forEach((g, i) => { sum[i] += g; });
    const parts = byDay(from, t);
    const est = parts.length > 1 && t - from > LOOSE;
    for (const [date, part] of parts) {
      const d = { ...(own[date] ?? { views: 0, likes: 0, comments: 0, shares: 0 }) };
      KEYS.forEach((k, i) => { d[k] = Math.round((d[k] + gain[i] * part) * 100) / 100; });
      if (est && gain[0]) d.est = true;
      own[date] = d;
    }
  };
  const all = zero();
  for (const v of videos) {
    const now = readRow(v);
    const before = last[v.id];
    last[v.id] = now.map((n, i) => n ?? before?.[i] ?? null);
    if (!row) continue;
    if (!before && v.publishedAt > row.at) add(now.map((n) => n ?? 0), Math.min(v.publishedAt, t)); // partió de cero después de la última lectura
    // Un contador puede bajar cuando la red descuenta vistas falsas: eso no es una vista negativa de hoy.
    else if (before) now.forEach((n, i) => { if (n != null && before[i] != null) all[i] += Math.max(0, n - before[i]); });
  }
  if (row) add(all, row.at);
  const known = Object.keys(last);
  if (known.length > MAX_KNOWN) { const seen = new Set(videos.map((v) => v.id)); for (const id of known) if (!seen.has(id)) delete last[id]; }
  const keep = Object.entries(own).sort(([a], [b]) => (a < b ? -1 : 1)).slice(-KEEP_DAYS);
  return { ...pulse, at: t, full: !!full, last, own: Object.fromEntries(keep), p: [...pulse.p.filter(([at]) => at > t - KEEP_PULSE), [t, ...sum, ...(followers == null ? [] : [followers])]] };
}

/** Guarda una lectura. `full`: se leyeron todos los videos del canal, así que lo calculado aquí es el total. */
export async function recordReading(id, { videos, full = false, followers = null }, t = Date.now()) {
  const connected = () => cloud.db.get(`channels/${id}`);
  if (!(await connected())) return;
  const list = videos.map((v) => ({ ...v, id: String(v.id) }));
  const { before, after } = await cloud.db.change(`pulso/${id}`, (row) => advance(row, { videos: list, full, followers }, t));
  if (after?.at !== t) return; // otra lectura más nueva llegó primero
  await cloud.db.change(`medidas/${id}/${dateOf(t)}`, (row) => {
    if (row?.t.at(-1) >= t) return undefined;
    const v = { ...row?.v };
    for (const { id: video } of list.slice(0, MAX_VIDEOS)) {
      const now = after.last[video];
      const mine = v[video] ?? [];
      const old = mine.at(-1);
      if (!old || now.some((n, i) => n !== old[i + 1])) v[video] = [...mine, [t, ...now]];
    }
    return { t: [...(row?.t ?? []), t], v };
  });
  // Al empezar un día se resume el que cumplió dos meses y se borra el que cumplió poco más de un año.
  const today = dateOf(t);
  for (let d = before && next(dateOf(before.at)), n = 0; d && d <= today && n < 90; d = next(d), n++) {
    await cloud.db.change(`medidas/${id}/${next(d, -KEEP_HOURS)}`, (row) => (row ? { t: row.t.slice(-1), v: Object.fromEntries(Object.entries(row.v).map(([k, p]) => [k, p.slice(-1).map(([, ...x]) => [row.t.at(-1), ...x])])) } : undefined));
    await cloud.db.del(`medidas/${id}/${next(d, -KEEP_DAYS)}`);
  }
  if (!(await connected())) await forgetReadings(id); // lo desconectaron mientras se leía
}
export const forgetReadings = async (id) => { await cloud.db.del(`pulso/${id}`); await cloud.db.del(`medidas/${id}`); await cloud.db.del(`vivo/${id}`); };

/* ---------- De lecturas a gráficos ---------- */
/** Contadores de un video en un día, en cada momento en que se leyó. */
export function unpack(doc, video) {
  const mine = doc?.v?.[video];
  if (!mine) return [];
  let k = 0;
  return doc.t.filter((t) => t >= mine[0][0]).map((t) => { while (mine[k + 1]?.[0] <= t) k++; return [t, ...mine[k].slice(1)]; });
}

/** Contadores en un momento cualquiera: entre dos lecturas se supone que crecieron parejo. */
export function valueAt(points, x) {
  if (!points.length || x < points[0][0]) return null;
  const i = points.findLastIndex((p) => p[0] <= x);
  const [a, b] = [points[i], points[i + 1]];
  return KEYS.map((_, k) => (a[k + 1] == null ? null : b?.[k + 1] == null ? a[k + 1] : a[k + 1] + ((b[k + 1] - a[k + 1]) * (x - a[0])) / (b[0] - a[0])));
}

/** `edges`: dónde empieza cada tramo y dónde termina el último. Devuelve el total al final de cada tramo y lo que ganó en él. */
export function slices(points, edges, size) {
  const n = edges.length - 1;
  const at = edges.map((x) => valueAt(points, x));
  const round = (v) => (v == null ? null : Math.round(v));
  const series = (fn) => Object.fromEntries(KEYS.map((key, k) => [key, Array.from({ length: n }, (_, i) => fn(i, k))]));
  const end = points.at(-1)?.[0] ?? 0;
  const started = (i) => points.length > 0 && edges[i] <= end && at[i + 1] != null;
  return {
    total: series((i, k) => (started(i) ? round(at[i + 1][k]) : null)),
    gain: series((i, k) => {
      if (!started(i) || at[i + 1][k] == null) return null;
      const from = at[i] ?? (points[0][0] < edges[i + 1] ? points[0].slice(1) : null); // el tramo en que se empezó a medir
      return from?.[k] == null ? null : Math.max(0, round(at[i + 1][k]) - round(from[k]));
    }),
    // Un tramo es estimado si entre las dos lecturas que lo cubren pasó bastante más que el tramo.
    est: Array.from({ length: n }, (_, i) => points.some((p, j) => j > 0 && p[0] > edges[i] && points[j - 1][0] < edges[i + 1] && p[0] - points[j - 1][0] > size * 1.6 && p.some((v, k) => k > 0 && v !== points[j - 1][k]))),
  };
}
const FIVE = 5 * 60_000;
export const LIVE_DAYS = 0.125; // «3 horas»
/** Los tramos de un período. Si no se pide otra cosa, por hora hasta una semana y por día en los más largos. */
export function frame(days, now, unit = days <= 7 ? 'hora' : 'dia') {
  if (days < 1) {
    // El tramo recién empezado se deja fuera: todavía no tiene lectura y se vería como una caída a cero.
    const last = Math.floor((now - 4 * 60_000) / FIVE) * FIVE;
    const keys = Array.from({ length: 36 }, (_, i) => last - (35 - i) * FIVE);
    return { unit: 'min', size: FIVE, keys, edges: [...keys, Math.min(now, last + FIVE)] };
  }
  if (unit === 'hora') {
    const hour = Math.floor(now / HOUR) * HOUR;
    const n = days * 24;
    const keys = Array.from({ length: n }, (_, i) => hour - (n - 1 - i) * HOUR);
    return { unit: 'hora', size: HOUR, keys, edges: [...keys, Math.max(now, hour + 1)] };
  }
  const keys = Array.from({ length: days + 1 }, (_, i) => day(i - days, new Date(now)));
  return { unit: 'dia', size: DAY, keys, edges: [...keys.map(startOf), now] };
}

/** Junta dos listas de lecturas del mismo video, en orden y sin repetir momentos. */
export const merge = (a, b) => (b.length ? [...new Map([...a, ...b].map((p) => [p[0], p])).values()].sort((x, y) => x[0] - y[0]) : a);

/** La historia de un video en los últimos `days` días. `live`: sus lecturas rápidas. `by`: 'hora' o 'dia', si se pide. */
export async function videoHistory(channelId, video, days, now = Date.now(), { live = [], by } = {}) {
  const pulse = await cloud.db.get(`pulso/${channelId}`);
  // Un video de esta semana se mira por hora aunque se pida un mes: por día serían dos o tres puntos.
  const young = days > 7 && now - video.published_at < 7 * DAY;
  const { unit, size, keys, edges } = frame(young ? 7 : days, now, young ? 'hora' : by);
  const dates = [];
  for (let d = [dateOf(edges[0]), pulse ? dateOf(pulse.since) : ''].sort()[1]; pulse && d <= dateOf(now); d = next(d)) dates.push(d);
  const docs = dates.length ? await cloud.db.getAll(dates.map((d) => `medidas/${channelId}/${d}`)) : [];
  const read = merge(docs.flatMap((doc) => unpack(doc, video.id)), live);
  const points = [...read];
  // Todo video parte de cero: se dibuja también el camino desde que se publicó hasta su primera lectura. Solo si la que tenemos
  // es de verdad la primera, o sea, si salió en estos días o si el canal recién se empezó a medir.
  if (read.length && video.published_at && video.published_at < read[0][0] && (video.published_at >= startOf(dates[0]) || (read[0][0] - pulse.since < DAY && read[0][0] - video.published_at < 28 * DAY))) points.unshift([video.published_at, ...read[0].slice(1).map((v) => (v == null ? null : 0))]);
  const log = read.map((p, i) => ({ at: p[0], ...Object.fromEntries(KEYS.map((k, j) => [k, p[j + 1]])), gained: i ? Math.max(0, (p[1] ?? 0) - (read[i - 1][1] ?? 0)) : null }));
  return { unit, keys, ...slices(points, edges, size), since: pulse?.since ?? null, read: Math.max(pulse?.at ?? 0, live.at(-1)?.[0] ?? 0) || null, log: log.slice(-200).reverse() };
}

/** Seguidores ganados o perdidos en cada tramo. Sin una lectura a cada lado no se sabe. */
function followersIn(p, edges) {
  const points = p.filter((x) => x[5] != null).map((x) => [x[0], x[5]]);
  const at = (x) => {
    if (!points.length || x < points[0][0]) return null;
    const i = points.findLastIndex((q) => q[0] <= x);
    const [a, b] = [points[i], points[i + 1]];
    return b ? a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]) : a[1];
  };
  const values = edges.map(at);
  return edges.slice(1).map((_, i) => (values[i + 1] == null || edges[i] > points.at(-1)[0] ? null : Math.round(values[i + 1]) - Math.round(values[i] ?? points[0][1])));
}
/** Lo que ganó un canal por hora, sumando todos sus videos. */
export function channelHours(pulse, days, now = Date.now()) {
  const { keys, edges, size } = frame(days, now, 'hora');
  let sum = zero();
  const points = (pulse?.p ?? []).map(([t, ...g]) => { sum = sum.map((v, i) => v + g[i]); return [t, ...sum]; });
  return { keys, ...slices(points, edges, size), followers: followersIn(pulse?.p ?? [], edges) };
}

/** Contador de cada video en un momento, con el documento de ese día. */
export const baseAt = (doc, video, t) => { const p = unpack(doc, video); return p.length ? (valueAt(p, Math.max(t, p[0][0])) ?? null) : null; };

/* ---------- Mejor hora ---------- */
const NEEDED = 7;
/**
 * A qué hora ven más los videos: promedio de vistas por hora de cada día de la semana. Solo cuentan las lecturas seguidas (hasta
 * 3 horas entre una y otra), porque en un hueco largo no se sabe a qué hora ocurrieron.
 */
export function bestHours(pulses, now = Date.now()) {
  const views = Array.from({ length: 7 }, () => Array(24).fill(0));
  const hours = Array.from({ length: 7 }, () => Array(24).fill(0));
  const covered = new Set();
  for (const pulse of pulses) {
    (pulse?.p ?? []).forEach(([t, gain], i, p) => {
      const from = p[i - 1]?.[0];
      if (!from || t - from > 3.2 * HOUR) return;
      for (let a = from; a < t;) {
        const b = Math.min(t, (Math.floor(a / HOUR) + 1) * HOUR);
        const d = new Date(a);
        views[d.getDay()][d.getHours()] += (gain * (b - a)) / (t - from);
        hours[d.getDay()][d.getHours()] += (b - a) / HOUR;
        covered.add(Math.floor(a / HOUR));
        a = b;
      }
    });
  }
  const measured = Math.floor(covered.size / 24);
  const some = views.flat().some((v) => v > 0);
  if (measured < NEEDED || !some) return { ready: false, days: measured, needed: NEEDED, some };
  const channels = pulses.filter(Boolean).length;
  const grid = views.map((row, d) => row.map((v, h) => (hours[d][h] ? (v / hours[d][h]) * channels : 0)));
  // Se mira junto con la hora de al lado para que una sola hora rara no gane.
  const smooth = (d, h) => { const at = (x) => { const i = (d * 24 + h + x + 168) % 168; return grid[Math.floor(i / 24)][i % 24]; }; return (at(-1) + 2 * at(0) + at(1)) / 4; };
  const all = grid.flatMap((row, d) => row.map((_, h) => ({ day: d, hour: h, score: smooth(d, h) }))).sort((a, b) => b.score - a.score);
  const best = [];
  for (const x of all) { if (best.length === 3) break; if (x.score > 0 && best.every((b) => b.day !== x.day || Math.abs(b.hour - x.hour) > 3)) best.push(x); }
  // Conviene publicar una hora antes: el video necesita un rato para empezar a mostrarse.
  const when = ({ day: d, hour }) => {
    const x = new Date(now);
    x.setHours(hour - 1, 0, 0, 0);
    while (x.getTime() < now + 10 * 60_000 || new Date(x.getTime() + HOUR).getDay() !== d) x.setDate(x.getDate() + 1);
    return x.getTime();
  };
  return { ready: true, days: measured, grid: grid.map((row) => row.map((v) => Math.round(v * 10) / 10)), best: best.map(({ day: d, hour }) => ({ day: d, hour })), next: best.map(when).sort((a, b) => a - b) };
}
