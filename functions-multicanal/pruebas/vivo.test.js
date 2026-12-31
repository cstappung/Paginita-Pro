import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import os from 'node:os';
import { memoryCloud } from './memoria.js';
import { J, fakeInternet } from './redes.js';

/* Lecturas cada pocos minutos, videos que destacan, retención y audiencia. */
process.env.TZ = 'America/Santiago';
process.env.MULTICANAL_LLAVE = randomBytes(32).toString('base64');
const net = fakeInternet();
const { useCloud, inGroup, cloud, shared } = await import('../src/cloud.js');
const store = await import('../src/store.js');
const m = await import('../src/medidas.js');
const vivo = await import('../src/vivo.js');
const { dashboard, videoPage } = await import('../src/dashboard.js');
const { pace, marksOf, trending } = await import('../src/tendencias.js');
const { audience, dropOldAudience } = await import('../src/audiencia.js');
const { saveDetail } = await import('../src/detalle.js');
const { syncLive } = await import('../src/sync.js');
const { saveAjustes, readEvery, getAjustes } = await import('../src/ajustes.js');
const { spendReads, LIMITS } = await import('../src/grupos.js');
const { seconds } = await import('../src/platforms/youtube.js');
const nube = memoryCloud({ dir: os.tmpdir(), origin: () => 'http://x' });
useCloud(nube);
let n = 0;
const group = (name, fn) => test(name, () => inGroup(`g${++n}`, () => fn(`g${n}`)));
const MIN = 60_000; const HOUR = 60 * MIN; const DAY = 24 * HOUR;
const auth = { accessToken: 'tok', expiresAt: Date.now() + DAY };
const channel = (platform = 'youtube', externalId = 'UC1') => store.upsertChannel(platform, { externalId, name: externalId, auth });
const row = (id, views, extra) => ({ id, publishedAt: Date.now() - 20 * DAY, views, likes: 0, comments: 0, shares: 0, ...extra });

group('una lectura rápida guarda solo lo que cambia y solo las últimas horas', async () => {
  let live; const t0 = Date.now() - 5 * HOUR;
  for (let i = 0; i <= 100; i++) live = vivo.addReading(live, { videos: [row('a', 100 + Math.floor(i / 10)), row('b', 7)], followers: 50 + (i > 90) }, t0 + i * 3 * MIN);
  assert.ok(live.t.length <= 66 && live.t.length > 60);
  assert.equal(live.v.b.length, 1, 'un video quieto ocupa un punto');
  assert.ok(live.v.a.length < 10);
  assert.deepEqual(live.f.map((x) => x[1]), [50, 51]);
  assert.equal(vivo.livePoints(live, 'a').at(-1)[1], 110);
});

group('entre dos lecturas completas, el panel y el video ya cuentan lo de las rápidas, sin sumarlo dos veces', async () => {
  const now = Date.now(); const id = await channel();
  await store.saveVideos(id, [{ id: 'a', title: 'Uno', publishedAt: now - 20 * DAY, views: 110 }]);
  await m.recordReading(id, { videos: [row('a', 100)], full: true, followers: 10 }, now - 90 * MIN);
  await m.recordReading(id, { videos: [row('a', 110)], full: true, followers: 12 }, now - 30 * MIN);
  let live; for (const [min, v, f] of [[33, 109, 12], [27, 113, 12], [3, 130, 15]]) live = vivo.addReading(live, { videos: [row('a', v)], followers: f }, now - min * MIN);
  await vivo.setLive(id, live);
  const d = await dashboard({ days: 1, marca: '', platform: '' }, now);
  assert.equal(d.views.value, 30);
  assert.equal(d.followers.gained, 5);
  assert.equal(d.videos[0].views, 130);
  assert.equal(d.live, now - 3 * MIN);
  assert.equal((await cloud.db.get(`pulso/${id}`)).at, now - 30 * MIN, 'mirar no escribe');
  const page = await videoPage(id, 'a', 1);
  assert.deepEqual([page.video.views, page.history.unit, page.history.log[0].views], [130, 'hora', 130]);
});

group('el gráfico del panel se puede ver por hora en períodos largos, con los mismos totales', async () => {
  const now = Date.now(); const id = await channel();
  for (let h = 50; h >= 0; h--) await m.recordReading(id, { videos: [row('a', 1000 - h * 10)], full: true, followers: 100 - h }, now - h * HOUR);
  const [byDay, byHour] = [await dashboard({ days: 7, marca: '', platform: '' }, now), await dashboard({ days: 7, by: 'hora', marca: '', platform: '' }, now)];
  assert.deepEqual([byDay.unit, byDay.dates.length, byHour.unit, byHour.dates.length], ['dia', 8, 'hora', 168]);
  assert.deepEqual([byHour.views, byHour.channels], [byDay.views, byDay.channels]);
  assert.equal(byHour.metrics.views[0].values.reduce((a, b) => a + (b ?? 0), 0), 500);
  assert.equal(byHour.metrics.followersDelta[0].values.reduce((a, b) => a + (b ?? 0), 0), 50);
  assert.equal((await dashboard({ days: 90, by: 'hora', marca: '', platform: '' }, now)).unit, 'dia', 'el detalle por hora no llega a 90 días');
});

test('el ritmo de un video: cuánto sumó hoy y si se está acelerando', () => {
  const now = Date.now(); const old = { published_at: now - 30 * DAY };
  const steady = Array.from({ length: 31 }, (_, i) => [now - (30 - i) * HOUR, 100 + i * 10, 0, 0, 0]);
  assert.deepEqual(pace(steady, old, now), { day: 240, recent: 30, hours: 24, speed: 10, boost: 1 });
  const rising = steady.map((p, i) => [p[0], p[1] + Math.max(0, i - 27) * 40, 0, 0, 0]);
  assert.equal(pace(rising, old, now).boost, 5);
  assert.equal(pace(steady.slice(-1), old, now), null, 'con una lectura no se sabe');
  const born = pace([[now - HOUR, 60, 0, 0, 0], [now, 90, 0, 0, 0]], { published_at: now - 2 * HOUR }, now);
  assert.deepEqual([born.day, born.hours], [90, 2], 'un video nuevo parte de cero cuando se publica');
  assert.deepEqual(marksOf({ day: 3, times: 9, recent: 3, boost: 8, views: 9, usual: 7, rate: 50, rateTimes: 4, subs: 1, subsTimes: 9 }), [], 'tres vistas no son un éxito');
});

group('los videos que destacan se comparan con los de su canal', async () => {
  const now = Date.now(); const id = await channel();
  const list = ['a', 'b', 'c', 'd'];
  const total = (v, h) => ({ a: 2000 - h * 60, b: 300 - h, c: 200 - h, d: 100 })[v];
  await store.saveVideos(id, list.map((v) => ({ id: v, title: v, publishedAt: now - 20 * DAY, views: total(v, 0), likes: v === 'c' ? 40 : 1 })));
  for (const h of [26, 20, 10, 3, 0]) await m.recordReading(id, { videos: list.map((v) => row(v, total(v, h))), full: true }, now - h * HOUR);
  await saveDetail(id, [{ id: 'b', subs: 12, pct: 61.234, avg: 20 }, { id: 'a', subs: 1, pct: 20 }, { id: 'c', subs: 0, pct: null }]);
  const { videos } = await trending({ marca: '', platform: '' }, now);
  const by = Object.fromEntries(videos.map((v) => [v.id, v]));
  assert.equal(videos[0].id, 'a');
  assert.ok(by.a.marks.includes('pega') && by.a.marks.includes('supera'), JSON.stringify(by.a.marks));
  assert.deepEqual([by.b.marks, by.c.marks, by.d.marks], [['suma'], ['gusta'], []]);
  assert.deepEqual([by.b.pct, by.c.pct, by.d.day], [61.23, undefined, 0]);
  assert.equal(by.a.spark.length, 24);
});

group('menos de una hora: lee poco, encuentra el video nuevo y respeta el cupo', async (g) => {
  const now = Date.now(); const id = await channel();
  await shared.db.set(`grupos/${g}`, { seen_at: now, members: {} });
  await store.saveVideos(id, [{ id: 'v1', title: 'Uno', publishedAt: now - DAY, views: 5 }]);
  await store.updateChannel(id, { last_sync: now - 20 * MIN, last_try: now - 20 * MIN });
  let uploads = ['v1']; let full = 0; let down = false;
  net.answer = (c) => {
    const p = c.url.pathname;
    if (down) return J({ error: { code: 500, message: 'x' } }, 500);
    if (p.endsWith('/channels')) { if (c.url.searchParams.get('part').includes('snippet')) full++; return J({ items: [{ snippet: { title: 'C' }, statistics: { subscriberCount: '9' }, contentDetails: { relatedPlaylists: { uploads: 'U' } } }] }); }
    if (p.endsWith('/playlistItems')) return J({ items: uploads.map((videoId) => ({ contentDetails: { videoId } })) });
    if (p.endsWith('/videos')) return J({ items: c.url.searchParams.get('id').split(',').map((v) => ({ id: v, snippet: { title: v, publishedAt: new Date(v === 'v1' ? now - DAY : now - MIN).toISOString() }, statistics: { viewCount: '8' }, contentDetails: { duration: 'PT1M5S' } })) });
    return J({ rows: [] });
  };
  const count = async (t) => { net.calls.length = 0; await syncLive(t); return net.calls.length; };
  assert.equal(await count(now), 0, 'solo si el grupo lo pidió');
  await saveAjustes({ minutes: 30 });
  assert.deepEqual(await readEvery(), { minutes: 30, full: 60, quick: true }, 'la completa sigue cada hora');
  assert.equal(await count(now), 0, 'se leyó hace 20 minutos: todavía no toca');
  assert.equal(await count(now + 10 * MIN), 3);
  assert.equal(await count(now + 35 * MIN), 0);
  assert.equal(await count(now + 40 * MIN - 1), 3, 'el reloj puede pasar un poco antes');
  await saveAjustes({ minutes: 10 });
  await store.updateChannel(id, { last_sync: now - 20 * MIN });
  await vivo.setLive(id, null);
  assert.equal(await count(now), 3);
  assert.equal(await count(now + 10 * MIN), 2, 'los videos nuevos se buscan cada 15 minutos');
  assert.equal(full, 0);
  uploads = ['v2', 'v1'];
  await count(now + 20 * MIN);
  assert.equal(full, 1, 'un video nuevo adelanta la lectura completa');
  const saved = (await store.getStats(id)).videos;
  assert.deepEqual(saved.map((v) => [v.id, v.duration]), [['v2', 65], ['v1', 65]]);
  down = true;
  await store.updateChannel(id, { last_sync: now });
  await count(now + 30 * MIN);
  assert.equal(await count(now + 40 * MIN), 0, 'después de un fallo descansa');
  assert.equal((await cloud.db.get(`channels/${id}`)).last_error, null);
  assert.equal(await count(now + 72 * HOUR), 0, 'si nadie abre el grupo, no se gasta');
  assert.equal(await spendReads('sitio', LIMITS.liveReads, 'hoy'), true);
  assert.equal(await spendReads('sitio', 1, 'hoy'), false);
  assert.equal(await spendReads(g, 1, 'hoy'), true, 'cada app tiene su cupo');
  await m.forgetReadings(id);
  assert.equal(await vivo.getLive(id), null);
});

group('retención y audiencia: se guarda un rato, y lo que YouTube no da no esconde lo demás', async () => {
  const id = await channel();
  await store.saveVideos(id, [{ id: 'v1', title: 'Uno', publishedAt: Date.now() - 10 * DAY, views: 5, duration: 60 }]);
  net.answer = (c) => {
    const q = c.url.searchParams; const d = q.get('dimensions');
    assert.match(q.get('filters') ?? '', /^video==v1/);
    if (d === 'elapsedVideoTimeRatio') return J({ rows: [[0.5, 0.6, 0.7], [0.01, 1.1, 0.5]] });
    if (d === 'ageGroup,gender') return J({ error: { code: 400, message: 'pocos datos' } }, 400);
    if (d === 'country') return J({ rows: [['CL', 40, 9]] });
    if (!d) return J({ rows: [[90, 30, 20, 55.5, 4, 1]] });
    return J({ rows: [] });
  };
  net.calls.length = 0;
  const a = await audience(id, 'v1');
  assert.deepEqual([a.curve, a.countries, a.people, a.totals.pct], [[[0.01, 1.1, 0.5], [0.5, 0.6, 0.7]], [['CL', 40]], null, 55.5]);
  const used = net.calls.length;
  await audience(id, 'v1');
  assert.equal(net.calls.length, used, 'la segunda vez sale de lo guardado');
  await assert.rejects(audience(id, 'otro'), /No encontramos/);
  await dropOldAudience(Date.now() + 8 * DAY);
  assert.equal((await cloud.db.list('audiencia')).length, 0);
  const tt = await channel('tiktok', 'o1');
  assert.deepEqual(await audience(tt, 'x'), { why: 'tiktok' });
});

test('la duración de YouTube en segundos', () => { assert.deepEqual(['PT1M5S', 'PT2H', 'P1DT1S', 'P0D', undefined].map(seconds), [65, 7200, 86401, null, null]); });
