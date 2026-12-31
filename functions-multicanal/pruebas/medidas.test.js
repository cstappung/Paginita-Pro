import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import os from 'node:os';
import { memoryCloud } from './memoria.js';
import { J, fakeInternet } from './redes.js';

/* Mediciones propias, comentarios, etiquetas y opciones por defecto. El resto del servidor se prueba en nube.test.js. */
process.env.TZ = 'America/Santiago';
process.env.MULTICANAL_LLAVE = randomBytes(32).toString('base64');
const net = fakeInternet();
const { useCloud, inGroup, cloud } = await import('../src/cloud.js');
const store = await import('../src/store.js');
const m = await import('../src/medidas.js');
const { dashboard, videoPage, whenToPost, daily } = await import('../src/dashboard.js');
const { syncStale } = await import('../src/sync.js');
const { getAjustes, saveAjustes } = await import('../src/ajustes.js');
const tags = await import('../src/etiquetas.js');
const comments = await import('../src/comentarios.js');
const { platforms } = await import('../src/platforms/index.js');
const { createApp } = await import('../src/app.js');

const nube = memoryCloud({ dir: os.tmpdir(), origin: () => 'http://x' });
useCloud(nube);
let n = 0;
/** Cada prueba en su propio grupo. */
const group = (name, fn) => test(name, () => inGroup(`g${++n}`, fn));
const HOUR = 3600_000; const DAY = 24 * HOUR;
const at = (s) => new Date(s).getTime(); // hora de Chile
const auth = { accessToken: 'tok', expiresAt: Date.now() + DAY };
const video = (id, views, extra) => ({ id, publishedAt: at('2027-03-01T10:00:00'), views, likes: 0, comments: 0, shares: 0, ...extra });
const channel = (platform = 'youtube', externalId = 'UC1', extra) => store.upsertChannel(platform, { externalId, name: externalId, auth, ...extra });
const pulse = (id) => cloud.db.get(`pulso/${id}`);

group('cada lectura guarda lo que ganó el canal, y cada día queda con lo suyo', async () => {
  const id = await channel();
  const read = (when, videos) => m.recordReading(id, { videos, full: true }, at(when));
  await read('2027-03-10T20:00:00', [video('a', 1000)]);
  await read('2027-03-10T21:00:00', [video('a', 1030, { likes: 4 })]);
  await read('2027-03-10T23:00:00', [video('a', 1030, { likes: 3 }), video('b', 12, { publishedAt: at('2027-03-10T22:30:00') }), video('c', 900)]);
  await read('2027-03-11T01:00:00', [video('a', 1050, { likes: 3 }), video('b', 12), video('c', 890)]);
  const p = await pulse(id);
  assert.deepEqual(p.p.map((x) => x.slice(1, 3)), [[0, 0], [30, 4], [12, 0], [20, 0]], 'lo que ya tenía al conectarse no es de hoy, un video nuevo sí, y un contador que baja no resta');
  assert.deepEqual([p.own['2027-03-10'].views, p.own['2027-03-11'].views], [52, 10], 'lo de las 23 a la 1 se reparte en la medianoche');
  await read('2027-03-11T00:30:00', [video('a', 9999)]);
  assert.equal((await pulse(id)).p.length, 4, 'una lectura atrasada no cuenta');
  const doc = await cloud.db.get(`medidas/${id}/2027-03-10`);
  assert.equal(doc.t.length, 3);
  assert.deepEqual(doc.v.a.map((x) => x[1]), [1000, 1030, 1030], 'un punto por cambio, también si solo cambiaron los me gusta');
  assert.equal(doc.v.c.length, 1);
  assert.deepEqual(m.unpack(doc, 'c').map((x) => x[1]), [900]);
});

group('un canal desconectado no deja mediciones', async () => {
  const id = await channel();
  await m.recordReading(id, { videos: [video('a', 1)] }, at('2027-03-10T20:00:00'));
  await cloud.db.del(`channels/${id}`);
  await m.recordReading(id, { videos: [video('a', 5)] }, at('2027-03-10T21:00:00'));
  await m.forgetReadings(id);
  assert.deepEqual([...nube.docs.keys()].filter((k) => k.includes(id) && k.includes(`g${n}/`)), []);
});

group('después de dos meses cada día se resume en una lectura', async () => {
  const id = await channel();
  const t0 = at('2027-01-05T09:00:00');
  for (let i = 0; i < 5; i++) await m.recordReading(id, { videos: [video('a', 10 + i)], full: true }, t0 + i * HOUR);
  await m.recordReading(id, { videos: [video('a', 50)], full: true }, t0 + 59 * DAY);
  assert.equal((await cloud.db.get(`medidas/${id}/2027-01-05`)).t.length, 5);
  await m.recordReading(id, { videos: [video('a', 60)], full: true }, t0 + 62 * DAY);
  assert.deepEqual(await cloud.db.get(`medidas/${id}/2027-01-05`), { t: [t0 + 4 * HOUR], v: { a: [[t0 + 4 * HOUR, 14, 0, 0, 0]] } });
});

test('las lecturas se vuelven tramos por hora, y un hueco queda como estimación', () => {
  const now = at('2027-03-10T12:20:00');
  const p = [[now - 5 * HOUR, 100, 1, 0, null], [now - 4 * HOUR, 110, 1, 0, null], [now - HOUR, 170, 2, 0, null], [now, 175, 2, 0, null]];
  const { keys, edges, size, unit } = m.frame(1, now);
  assert.deepEqual([unit, keys.length, new Date(keys.at(-1)).getHours()], ['hora', 24, 12]);
  const s = m.slices(p, edges, size);
  assert.equal(s.gain.views.reduce((a, b) => a + (b ?? 0), 0), 75, 'la suma de las horas es lo que ganó');
  assert.deepEqual(s.total.views.slice(-3), [163, 173, 175]);
  assert.deepEqual([s.gain.views[0], s.gain.shares.at(-1)], [null, null], 'antes de medir no hay dato');
  assert.deepEqual([s.est.at(-3), s.est.at(-1)], [true, false]);
  const d = m.frame(28, now);
  assert.deepEqual([d.unit, d.keys.length, d.keys.at(-1), d.edges.length], ['dia', 29, '2027-03-10', 30]);
});

group('la página de un video: su historia, y el mismo video en las otras redes', async () => {
  const now = at('2027-03-10T12:20:00');
  const yt = await channel(); const tt = await channel('tiktok', 'o1');
  const born = at('2027-03-10T06:00:00');
  await store.saveVideos(yt, [{ id: 'a', title: 'Receta de pan casero', url: 'https://y/a', publishedAt: born, views: 80 }, { id: 'z', title: 'Otro', publishedAt: born }]);
  await store.saveVideos(tt, [{ id: '1', title: 'Receta de PAN casero 🍞 #pan', url: 'https://t/1', publishedAt: born + HOUR, views: 9 }]);
  for (const [h, v] of [[3, 60], [2, 70], [0.1, 80]]) await m.recordReading(yt, { videos: [video('a', v, { publishedAt: born })], full: true }, now - h * HOUR);
  const page = await videoPage(yt, 'a', 1).catch((e) => e);
  assert.equal(page.video.title, 'Receta de pan casero');
  assert.deepEqual(page.others.map((v) => v.id), ['1']);
  const h = await m.videoHistory(yt, page.video, 1, now);
  assert.equal(h.gain.views.reduce((a, b) => a + (b ?? 0), 0), 80, 'desde que se publicó, aunque se empezó a medir después');
  assert.equal(h.est[h.keys.indexOf(at('2027-03-10T07:00:00'))], true);
  assert.deepEqual(h.log.map((x) => [x.views, x.gained]), [[80, 10], [70, 10], [60, null]]);
  await assert.rejects(videoPage(yt, 'nada', 1), /No encontramos ese video/);
});

test('el panel usa lo medido aquí, y antes de medir lo que entregó la red', () => {
  const stats = { daily: { '2027-03-09': { views: 40, interactions: 2, followersDelta: 1 }, '2027-03-10': { views: 30, interactions: 1, followersDelta: 2 }, '2027-03-11': { views: 99, interactions: 9, followersDelta: 3 } } };
  const own = { '2027-03-10': { views: 5, likes: 1, comments: 0, shares: 0 }, '2027-03-11': { views: 70, likes: 3, comments: 1, shares: 0 } };
  const p = { since: at('2027-03-10T18:00:00'), own };
  const see = (full) => { const d = daily(stats, { ...p, full }); return ['2027-03-09', '2027-03-10', '2027-03-11'].map((k) => d[k].views); };
  assert.deepEqual(see(true), [40, 30, 70], 'el día en que se empezó a medir está incompleto');
  assert.deepEqual(see(false), [40, 30, 99], 'si no se leen todos los videos, lo propio es solo una parte');
  assert.equal(daily(stats, { ...p, full: true })['2027-03-11'].followersDelta, 3);
});

group('panel de las últimas 24 horas', async () => {
  const now = Date.now();
  const id = await channel();
  await store.saveVideos(id, [{ id: 'a', title: 'Viejo', publishedAt: now - 90 * DAY, views: 130 }]);
  for (const [h, v] of [[4, 100], [3, 110], [2, 125], [1, 130]]) await m.recordReading(id, { videos: [video('a', v, { publishedAt: now - 90 * DAY, likes: v / 10 })], full: true }, now - h * HOUR);
  const d = await dashboard({ days: 1, marca: '', platform: '' }, now);
  assert.deepEqual([d.unit, d.views.value, d.channels[0].views, d.dates.length], ['hora', 30, 30, 24]);
  assert.deepEqual([d.videos[0].title, d.videos[0].gained], ['Viejo', 30], 'un video antiguo que crece también aparece');
  assert.ok(d.metrics.likes[0].values.some((v) => v > 0));
});

group('la mejor hora sale de una semana de lecturas seguidas', async () => {
  const id = await channel();
  const now = at('2027-03-18T12:00:00');
  assert.deepEqual(await whenToPost({}), { ready: false, days: 0, needed: 7, some: false });
  const t0 = at('2027-03-08T00:00:00');
  let views = 0; const p = [[t0, 0, 0, 0, 0]];
  for (let h = 1; h <= 24 * 9; h++) { const gain = new Date(t0 + (h - 1) * HOUR).getHours() === 20 ? 100 : 2; views += gain; p.push([t0 + h * HOUR, gain, 0, 0, 0]); }
  const r = m.bestHours([{ p }], now);
  assert.equal(r.ready, true);
  assert.ok(r.best.every((b) => b.hour === 20), JSON.stringify(r.best));
  assert.equal(r.grid[3][20], 100);
  assert.ok(r.next.length === 3 && r.next.every((t) => t > now && new Date(t).getHours() === 19), 'una hora antes');
  assert.equal(m.bestHours([{ p: p.filter((_, i) => i % 6 === 0) }], now).ready, false, 'con lecturas cada 6 horas no se sabe');
  await cloud.db.del(`channels/${id}`);
});

group('cada cuánto se leen los datos lo elige el grupo', async () => {
  const id = await channel('tiktok', 'o1');
  let reads = 0;
  net.answer = (c) => { if (c.url.pathname.includes('/user/info/')) reads++; return c.url.pathname.includes('/user/info/') ? J({ data: { user: { display_name: 'T' } }, error: { code: 'ok' } }) : J({ data: { videos: [], has_more: false }, error: { code: 'ok' } }); };
  const after = async (hours, minutes) => { if (minutes != null) await saveAjustes({ minutes }); await store.updateChannel(id, { last_try: Date.now() - hours * HOUR, last_error: null }); reads = 0; await syncStale(); return reads; };
  assert.deepEqual(await getAjustes(), { minutes: 60, publicar: null });
  assert.deepEqual([await after(0.5), await after(0.99), await after(0.99, 180), await after(2.95), await after(50, 0)], [0, 1, 0, 1, 0]);
  await store.updateChannel(id, { last_try: 0 });
  await syncStale();
  assert.equal(reads, 1, 'un canal recién conectado se lee aunque sea solo a mano');
  for (const minutes of [3, 9, 1441, -10, NaN, '30', null]) await assert.rejects(saveAjustes({ minutes }), /entre 10 minutos y 24 horas/);
  const kept = async (minutes) => (await saveAjustes({ minutes })).minutes;
  assert.deepEqual([await kept(10), await kept(12), await kept(33), await kept(59), await kept(100), await kept(1440), await kept(0)], [10, 10, 35, 60, 105, 1440, 0], 'se ajusta a lo que el reloj puede cumplir');
  const old = async (every) => { await cloud.db.set('ajustes/lectura', { every }); return (await getAjustes()).minutes; };
  assert.deepEqual([await old(0.05), await old(1), await old(6), await old(0)], [30, 60, 360, 0], 'lo guardado antes en horas sigue valiendo');
});

group('opciones por defecto: se guardan limpias y solo lo permitido', async () => {
  const id = await channel();
  const { publicar } = await saveAjustes({ publicar: { channels: [id, 'inventado', id], youtube: { privacy: 'public', madeForKids: false, raro: 1 }, tiktok: { mode: 'draft', privacy: 'PUBLIC_TO_EVERYONE' }, facebook: null, tags: { general: ['#Pan', 'pan', ' masa  madre '], tiktok: ['masa madre'] }, closing: ' Síguenos ' } });
  assert.deepEqual(publicar, { channels: [id], youtube: { privacy: 'public', madeForKids: false }, tiktok: { mode: 'draft' }, instagram: { mode: '' }, facebook: { visibility: 'public' },
    tags: { general: ['Pan', 'masa madre'], youtube: [], tiktok: ['masamadre'], instagram: [], facebook: [] }, closing: 'Síguenos' });
  assert.equal((await saveAjustes({ publicar: null })).publicar, null);
});

group('un video nuevo parte de cero cuando se publica, y sus tramos suman su total', async () => {
  const id = await channel();
  const read = (when, videos) => m.recordReading(id, { videos, full: true }, at(when));
  await read('2027-03-01T10:00:00', []);
  await read('2027-03-10T12:40:00', []);
  await read('2027-03-10T13:40:00', [video('n', 50, { publishedAt: at('2027-03-10T13:00:00') })]);
  await read('2027-03-10T14:40:00', [video('n', 80, { publishedAt: at('2027-03-10T13:00:00') })]);
  const h = await m.videoHistory(id, { id: 'n', published_at: at('2027-03-10T13:00:00') }, 28, at('2027-03-10T14:50:00'));
  assert.equal(h.unit, 'hora', 'la primera semana se mira por hora aunque se pida un mes');
  assert.equal(h.gain.views.reduce((a, b) => a + (b ?? 0), 0), 80);
});

test('etiquetas: van dentro del texto en TikTok, Instagram y Facebook, y aparte en YouTube', () => {
  const post = { title: 'T', description: 'Mira #pan' };
  assert.equal(tags.applyTags('tiktok', { tags: ['Pan', 'masa madre'] }, post).text, 'Mira #pan\n\n#masamadre', 'no repite la que ya estaba escrita');
  assert.equal(tags.applyTags('tiktok', { mode: 'draft' }, post).text, '', 'sin etiquetas no se toca el texto');
  assert.deepEqual(tags.applyTags('youtube', { tags: ['#pan', 'masa madre'], privacy: 'public' }, post), { tags: ['pan', 'masa madre'], privacy: 'public' });
  const six = { title: 'T', description: '#a #b #c #d #e #f' };
  assert.throws(() => tags.applyTags('tiktok', { mode: 'buffer' }, six), /hasta 5 etiquetas/);
  assert.equal(tags.applyTags('tiktok', { mode: 'draft' }, six).text, '', 'a un borrador no le llega el texto: el tope no lo detiene');
  assert.throws(() => tags.applyTags('instagram', { tags: ['a', 'b', 'c', 'd', 'e'] }, post), /hasta 5 etiquetas/);
  assert.throws(() => tags.applyTags('youtube', { tags: Array.from({ length: 60 }, (_, i) => `etiqueta${i}`) }, post), /500/);
});

group('sugiere las etiquetas que mejor le han ido a estos canales', async () => {
  const id = await channel('tiktok', 'o1');
  await store.saveVideos(id, [{ id: '1', title: 'x', text: 'uno #pan #horno', views: 1000 }, { id: '2', title: 'x', text: 'dos #Pan', views: 3000 }, { id: '3', title: 'x', text: '#fail', views: 10 }]);
  await cloud.db.set('posts/p', { sort: 1, targets: { t0: { platform: 'tiktok', options: { text: 'algo #nueva' } } } });
  const s = await tags.suggestTags();
  assert.deepEqual(s.tiktok.map((t) => [t.tag, t.uses, t.views]), [['pan', 2, 2000], ['horno', 1, 1000], ['fail', 1, 10], ['nueva', 1, null]]);
});

group('comentarios de YouTube: se leen, se contestan una vez y piden permiso si falta', async () => {
  const id = await channel('youtube', 'UC1', { comments: true, handle: '@yo' });
  await store.saveVideos(id, [{ id: 'v1', title: 'Mi video', publishedAt: 1 }]);
  const c = (cid, who, text) => ({ id: cid, snippet: { authorDisplayName: who, authorChannelId: { value: who }, textDisplay: text, publishedAt: '2027-03-10T12:00:00Z', likeCount: 2 } });
  const sent = [];
  net.answer = (r) => { if (r.method === 'POST') { sent.push(JSON.parse(r.body)); return J({ id: 'T1.r2' }); } return J({ items: [{ id: 'T1', snippet: { videoId: 'v1', canReply: true, topLevelComment: c('T1', 'Ana', '¡Buenísimo!') }, replies: { comments: [c('T1.r1', 'Beto', 'Sí')] } }, { id: 'T2', snippet: { videoId: 'raro', canReply: false, topLevelComment: c('T2', 'UC1', 'yo mismo') } }] }); };
  net.calls.length = 0;
  let r = await comments.allComments();
  assert.deepEqual(r.threads.map((t) => [t.id, t.author, t.own, t.video?.title ?? null, t.replies.length]), [['T1', 'Ana', false, 'Mi video', 1], ['T2', 'UC1', true, null, 0]]);
  await comments.allComments(); await comments.allComments({ fresh: true });
  assert.equal(net.calls.length, 1, 'no repite la consulta enseguida');
  assert.equal((await comments.answer(id, { id: 'T1', text: ' Gracias ' }, 'Yo')).own, true);
  assert.deepEqual(sent, [{ snippet: { parentId: 'T1', textOriginal: 'Gracias' } }]);
  assert.deepEqual((await comments.allComments()).threads[0].replies.at(-1).text, 'Gracias');
  await assert.rejects(comments.answer(id, { id: 'de-otro-canal', text: 'x' }), /No encontramos ese comentario/);
  await assert.rejects(comments.answer(id, { id: 'T2', text: 'x' }), /no admite respuestas/);
  await assert.rejects(comments.answer(id, { id: 'T1', text: '  ' }), /Escribe la respuesta/);
  assert.equal(sent.length, 1);
  await comments.dropOldComments(Date.now() + 8 * DAY);
  assert.equal(await cloud.db.get(`comentarios/${id}`), null);
  net.answer = () => J({ error: { code: 403, message: 'insufficient' } }, 403);
  r = await comments.allComments();
  assert.match(r.channels[0].error, /Vuelve a conectar/);
  await channel('youtube', 'UC1'); // se volvió a conectar sin marcar el permiso
  assert.deepEqual((await comments.allComments()).channels.map((x) => [x.how, x.why]), [[null, 'permiso']]);
});

group('comentarios de Instagram y Facebook', async () => {
  const ig = await channel('instagram', '178', { comments: true, handle: '@marca' }); const fb = await channel('facebook', '901', { comments: true });
  const sent = [];
  const time = '2027-03-10T12:00:00+0000';
  net.answer = (c) => {
    if (c.method === 'POST') { sent.push([c.url.pathname.replace(/^\/v[\d.]+/, ''), new URLSearchParams(c.body).get('message')]); return J({ id: 'nuevo' }); }
    if (c.url.pathname.endsWith('/178/media')) return J({ data: [{ id: 'm1', comments: { data: [{ id: 'c1', text: 'Hola', timestamp: time, username: 'ana', replies: { data: [{ id: 'c2', text: 'Gracias', timestamp: time, username: 'marca' }] } }] } }, { id: 'm2' }] });
    return J({ data: [{ id: 'v1', comments: { data: [{ id: '9_1', message: 'Qué bueno', created_time: time, from: { id: '5', name: 'Beto' } }, { id: '9_2', message: '', created_time: time, can_comment: false }] } }] });
  };
  const { threads } = await comments.allComments();
  assert.deepEqual(threads.map((t) => [t.id, t.author, t.canReply, t.replies.map((r) => r.own)]).sort(), [['9_1', 'Beto', true, []], ['9_2', 'Alguien en Facebook', false, []], ['c1', '@ana', true, [true]]]);
  await comments.answer(ig, { id: 'c1', text: 'uno' }); await comments.answer(fb, { id: '9_1', text: 'dos' });
  assert.deepEqual(sent, [['/c1/replies', 'uno'], ['/9_1/comments', 'dos']]);
  await assert.rejects(comments.answer(ig, { id: 'c1', text: 'x'.repeat(301) }), /hasta 300/);
});

group('comentarios de TikTok: solo mediante Buffer', async () => {
  const id = await channel('tiktok', 'o1', { handle: '@tt' });
  assert.deepEqual((await comments.allComments()).channels.map((c) => [c.how, c.why]), [[null, 'tiktok']]);
  await store.setSettings('buffer', { api_secret: 'k', accounts: ['tt'] });
  await store.saveVideos(id, [{ id: '7300000000', title: 'Baile', publishedAt: 5 }]);
  let scope = true; let limit = false; const sent = [];
  const node = (cid, extra) => ({ node: { id: cid, text: cid, publishedAt: '2027-03-10T12:00:00Z', isOwnEngagement: false, parentId: null, publicUrl: 'https://www.tiktok.com/@tt/video/7300000000?c=1', author: { name: 'Ana', username: 'ana' }, ...extra } });
  net.answer = (c) => {
    const { query, variables } = JSON.parse(c.body);
    if (query.includes('organizations')) return J({ data: { account: { organizations: [{ id: 'org' }] } } });
    if (query.includes('channels(')) return J({ data: { channels: [{ id: 'tk', name: 'tt', service: 'tiktok', organizationId: 'org' }] } });
    if (!scope) return J({ errors: [{ message: 'no', extensions: { code: 'INSUFFICIENT_SCOPE' } }] }, 403);
    if (query.includes('replyToEngagement')) { sent.push(variables.input); return J({ data: { replyToEngagement: limit ? { message: 'límite diario' } : { engagement: { id: 'r' } } } }); }
    assert.deepEqual(variables.input, { organizationId: 'org', channelIds: ['tk'], engagementType: 'comment' });
    return J({ data: { engagementInboxByChannelIds: { edges: [node('c1'), node('c2', { parentId: 'c1', isOwnEngagement: true }), node('c3', { parentId: 'c2' }), node('c4', { isDeleted: true })] } } });
  };
  const { threads } = await comments.allComments();
  assert.deepEqual(threads.map((t) => [t.id, t.author, t.video.title, t.replies.map((r) => r.id)]), [['c1', '@ana', 'Baile', ['c2', 'c3']]]);
  await comments.answer(id, { id: 'c1', text: 'Gracias' });
  assert.deepEqual(sent, [{ engagementId: 'c1', engagementType: 'comment', text: 'Gracias' }]);
  limit = true;
  await assert.rejects(comments.answer(id, { id: 'c1', text: 'otra' }), /límite diario/);
  scope = false;
  await cloud.db.del(`comentarios/${id}`);
  assert.match((await comments.allComments()).channels[0].error, /engagements:read/);
});

test('los permisos de comentarios de Meta se piden solo si la app ya los tiene', async () => {
  const scope = async (keys) => new URL(await platforms.instagram.authUrl({ redirectUri: 'x', state: 's', keys: { app_id: 'a', ...keys } })).searchParams.get('scope');
  assert.ok(!(await scope({})).includes('comments'));
  assert.match(await scope({ comments: true }), /instagram_manage_comments,pages_read_user_content,pages_manage_engagement$/);
  assert.match(decodeURIComponent(await platforms.youtube.authUrl({ redirectUri: 'x', state: 's', keys: { client_id: 'a' } })), /youtube\.force-ssl/);
  assert.equal(typeof createApp, 'function');
});
