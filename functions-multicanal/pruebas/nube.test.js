import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { memoryCloud, localServer } from './memoria.js';
import { J, bufFake, ytFake, ttFake, igFake, fakeInternet } from './redes.js';

const FF = createRequire(import.meta.url)('ffmpeg-static');
process.env.TZ = 'America/Santiago';
process.env.MULTICANAL_POLL = '5';
process.env.MULTICANAL_LLAVE = randomBytes(32).toString('base64');
process.env.MULTICANAL_FFMPEG = FF;
const ff = (...args) => spawnSync(FF, ['-hide_banner', '-nostdin', '-y', ...args], { encoding: 'utf8' });
const net = fakeInternet();

const { useCloud, inGroup, shared, ...scoped } = await import('../src/cloud.js');
const { createApp } = await import('../src/app.js');
/** Las pruebas miran el grupo G por dentro, como lo haría el servidor. */
let G;
const here = (fn) => inGroup(G, fn);
const inside = (o) => Object.fromEntries(Object.entries(o).filter(([, f]) => typeof f === 'function').map(([k, f]) => [k, (...a) => here(() => f(...a))]));
const publisher = await import('../src/publisher.js');
const { work, runSchedule } = publisher;
const { cleanUp, publishPost, remind } = inside(publisher);
const store = inside(await import('../src/store.js'));
const grupos = await import('../src/grupos.js');
const { seal, open } = await import('../src/caja.js');
const { freshToken } = inside(await import('../src/tokens.js'));
const { syncChannel, syncStale } = inside(await import('../src/sync.js'));
const { dashboard } = inside(await import('../src/dashboard.js'));
const { day } = store;

const dir = mkdtempSync(path.join(os.tmpdir(), 'nube-'));
const PORT = 4189; const BASE = `http://localhost:${PORT}`;
const nube = memoryCloud({ dir: path.join(dir, 'archivos'), origin: () => BASE });
nube.queue.work = work;
useCloud(nube);
const cloud = { docs: nube.docs, queue: nube.queue, db: inside(scoped.cloud.db) };
const RETURN = `${BASE}/multicanal/conectar.html`;
const server = localServer({ cloud: nube, app: createApp({ origins: [BASE], returnUrl: RETURN }) });
const pass = (u) => Buffer.from(JSON.stringify(u)).toString('base64url');
const me = { id: 'u1', name: 'Yo', photo: '' }; const ana = { id: 'u2', name: 'Ana', photo: 'https://x.cl/a.png' }; const eve = { id: 'u3', name: 'Eve', photo: '' };
const raw = (method, url, { body, as = me, origin = BASE } = {}) => net.real(BASE + url, { method, body: body && JSON.stringify(body), headers: { ...(as && { authorization: `Bearer ${pass(as)}` }), ...(origin && { origin }) } });
const call = async (as, method, url, body) => { const r = await raw(method, url, { body, as }); return { status: r.status, body: await r.json() }; };
const api = (method, url, body) => call(me, method, `/g/${G}${url}`, body);
const settled = async (id) => {
  for (let i = 0; i < 600; i++) {
    const p = (await api('GET', '/api/posts')).body.find((x) => x.id === id);
    if (!['publishing', 'queued', 'scheduled'].includes(p.status)) return p;
    await new Promise((r) => setTimeout(r, 25));
  }
  throw new Error('la publicación no terminó');
};
const auth = { accessToken: 'tok', refreshToken: 'ref', expiresAt: Date.now() + 3600_000 };
const SIZE = 25 * 1024 * 1024 + 7;
const video = Buffer.alloc(SIZE, 0).map((_, i) => i % 251);
const send = async (kind, buf, type) => { const { fileId, url } = (await api('POST', '/api/uploads', { kind, size: buf.length, type })).body; assert.equal((await net.real(url, { method: 'PUT', body: buf })).status, 200); return fileId; };
const uploadVideo = (buf = video) => send('video', buf, 'video/mp4');
const uploadMusic = async (buf) => { const id = await send('music', buf, 'audio/mpeg'); return { id, check: await api('POST', `/api/music/${id}/check`) }; };
const post = async (targets, extra = {}, buf) => api('POST', '/api/posts', { fileId: await uploadVideo(buf), fileName: 'v.mp4', mime: 'video/mp4', title: 'Hola', description: 'Texto', targets, ...extra });
const inCloud = (kind) => { try { return readdirSync(path.join(dir, 'archivos', G, kind)); } catch { return []; } };
const temporary = () => readdirSync(os.tmpdir()).filter((f) => f.startsWith('multicanal-') || f.startsWith('musica-')).length;

let yt, tt, ig; const before0 = temporary();
before(async () => {
  await new Promise((ok) => server.listen(PORT, '127.0.0.1', ok));
  G = (await call(me, 'POST', '/api/grupos', { name: ' Mis  canales ' })).body.id;
  await store.setSettings('youtube', { client_id: 'a', client_secret: 'SECRETO' });
  await store.setSettings('tiktok', { client_key: 'a', client_secret: 'b' });
  await store.setSettings('instagram', { app_id: 'a', app_secret: 'b' });
  yt = await store.upsertChannel('youtube', { externalId: 'UC1', name: 'YT', auth });
  tt = await store.upsertChannel('tiktok', { externalId: 'o1', name: 'TT', handle: '@tt', auth });
  ig = await store.upsertChannel('instagram', { externalId: '178', name: 'IG', auth: { accessToken: 'page' } });
});
after(() => { server.closeAllConnections(); server.close(); rmSync(dir, { recursive: true, force: true }); });

test('sin sesión, desde otra web o desde otro grupo no se ve ni se toca nada', async () => {
  const doors = [['GET', '/api/state'], ['GET', '/api/posts'], ['GET', '/api/dashboard'], ['GET', '/api/comentarios'], ['POST', `/api/comentarios/${yt}`], ['GET', `/api/videos/${yt}/v`], ['GET', '/api/etiquetas'], ['GET', '/api/mejor-hora'], ['PUT', '/api/ajustes'], ['POST', '/api/posts'], ['POST', '/api/import'], ['POST', '/api/settings/youtube'], ['DELETE', `/api/channels/${yt}`], ['POST', '/api/uploads'], ['POST', '/connect/youtube'], ['POST', '/invitacion'], ['PUT', '/grupo'], ['DELETE', '/grupo'], ['DELETE', '/personas/u1'], ['POST', '/salir']];
  for (const [m, u] of doors) {
    const body = m === 'POST' || m === 'PUT' ? { name: 'x' } : undefined;
    assert.equal((await raw(m, `/g/${G}${u}`, { as: null, body })).status, 401, u);
    assert.equal((await raw(m, `/g/${G}${u}`, { as: eve, body })).status, 404, u);
    assert.equal((await raw(m, `/g/${G}${u}`, { origin: 'https://malo.com', body })).status, 403, u);
  }
  assert.equal((await raw('GET', '/api/grupos', { as: null })).status, 401);
  for (const id of ['x', '..', randomUUID(), '__proto__']) assert.equal((await raw('GET', `/g/${id}/api/state`)).status, 404);
  assert.equal((await call({ id: '__proto__', name: 'x' }, 'GET', `/g/${G}/api/state`)).status, 404);
  const pre = await raw('OPTIONS', `/g/${G}/api/state`, { as: null });
  assert.deepEqual([pre.status, pre.headers.get('access-control-allow-origin')], [204, BASE]);
});

test('grupos: se comparte con un enlace, todos hacen lo mismo y solo quien administra saca gente', async () => {
  const g = (await call(me, 'POST', '/api/grupos', { name: 'Compartido' })).body.id;
  const on = (as, m, u, b) => call(as, m, `/g/${g}${u}`, b);
  assert.match((await call(me, 'POST', '/api/grupos', { name: '  ' })).body.error, /Escribe un nombre/);
  await on(me, 'POST', '/invitacion');
  const { token } = (await on(me, 'GET', '/api/state')).body.group.invite;
  const look = (await call(ana, 'GET', `/api/invitacion/${token}`)).body;
  assert.deepEqual([look.name, look.members, look.inside], ['Compartido', [{ name: 'Yo', photo: '' }], false]);
  assert.equal((await call(null, 'GET', `/api/invitacion/${token}`)).status, 401);
  assert.equal((await on(ana, 'GET', '/api/state')).status, 404, 'mirar la invitación no es entrar');
  await Promise.all([1, 2].map(() => call(ana, 'POST', `/api/invitacion/${token}`)));
  const seen = (await on(ana, 'GET', '/api/state')).body.group;
  assert.deepEqual([seen.mine, seen.members.map((m) => [m.name, m.role])], [false, [['Yo', 'owner'], ['Ana', 'member']]]);
  // una invitada administra claves, y ve lo que cambian los demás
  assert.equal((await on(ana, 'POST', '/api/settings/youtube', { client_id: 'de-ana', client_secret: 'OTRO' })).body.connections.youtube.ready, true);
  assert.equal((await on(me, 'GET', '/api/state')).body.connections.youtube.values.client_id, 'de-ana');
  assert.equal((await api('GET', '/api/state')).body.connections.youtube.values.client_id, 'a', 'el otro grupo no cambia');
  assert.deepEqual((await call(ana, 'GET', '/api/grupos')).body.groups.map((x) => [x.name, x.mine, x.members.length]), [['Compartido', false, 2]]);
  // pero no saca gente ni borra el grupo
  for (const [m, u] of [['DELETE', '/personas/u1'], ['DELETE', '/grupo']]) assert.equal((await on(ana, m, u)).status, 403);
  // un enlace nuevo apaga el anterior; sacar a alguien también
  await on(ana, 'POST', '/invitacion');
  const second = (await on(me, 'GET', '/api/state')).body.group.invite.token;
  assert.equal((await call(eve, 'POST', `/api/invitacion/${token}`)).status, 404);
  assert.equal((await on(me, 'DELETE', '/personas/u2')).status, 200);
  assert.equal((await on(ana, 'GET', '/api/state')).status, 404);
  assert.equal((await call(ana, 'POST', `/api/invitacion/${second}`)).status, 404);
  assert.deepEqual((await call(ana, 'GET', '/api/grupos')).body.groups, []);
  // vencido
  await on(me, 'POST', '/invitacion');
  const third = (await on(me, 'GET', '/api/state')).body.group.invite.token;
  await assert.rejects(grupos.join(eve, third, Date.now() + 8 * 86_400_000), /ya no sirve/);
  await call(eve, 'POST', `/api/invitacion/${third}`);
  // quien administra se va: lo hereda quien queda, y la última persona solo puede eliminarlo
  assert.equal((await on(me, 'POST', '/salir')).status, 200);
  assert.equal((await on(eve, 'GET', '/api/state')).body.group.mine, true);
  assert.match((await on(eve, 'POST', '/salir')).body.error, /única persona/);
  assert.equal((await on(eve, 'DELETE', '/grupo')).status, 200);
  assert.ok(![...nube.docs.keys()].some((k) => k.includes(g)), 'no queda nada del grupo');
  assert.ok(!JSON.stringify([...nube.docs]).includes(g));
});

test('topes: cuántos grupos por persona y cuánto se sube al día', async () => {
  const zoe = { id: 'u8', name: 'Zoe' };
  const made = await Promise.all(Array.from({ length: 8 }, () => call(zoe, 'POST', '/api/grupos', { name: 'g' })));
  assert.equal(made.filter((r) => r.status === 200).length, 5, 'aunque pida varios a la vez');
  assert.match((await call(zoe, 'POST', `/g/${made[0].body.id}/api/uploads`, { kind: 'video', size: 5, type: 'video/mp4' })).body.error, /conecta un canal/);
  await grupos.spend('otro', 2.9 * 1024 ** 3, '2030-01-01');
  await assert.rejects(grupos.spend('otro', 0.2 * 1024 ** 3, '2030-01-01'), /3 GB hoy/);
  await grupos.spend('otro', 0.05 * 1024 ** 3, '2030-01-01');
  for (let i = 0; i < 8; i++) await grupos.spend(`g${i}`, 2.7 * 1024 ** 3, '2030-01-01');
  await assert.rejects(grupos.spend('nuevo', 2.9 * 1024 ** 3, '2030-01-01'), /máximo de subidas/);
});

test('las claves quedan cifradas y nunca llegan al navegador', async () => {
  const saved = JSON.stringify([...cloud.docs]);
  for (const secret of ['SECRETO', '"tok"', 'page"']) assert.ok(!saved.includes(secret), secret);
  const seen = JSON.stringify((await api('GET', '/api/state')).body);
  assert.ok(!seen.includes('SECRETO') && !seen.includes('"tok"') && !seen.includes('v1.'));
  const twin = (await call(me, 'POST', '/api/grupos', { name: 'Gemelo' })).body.id;
  await inGroup(twin, async () => scoped.cloud.db.set('settings/youtube', await here(() => scoped.cloud.db.get('settings/youtube'))));
  assert.equal((await call(me, 'GET', `/g/${twin}/api/state`)).status, 500, 'una clave copiada a otro grupo no se abre');
  await call(me, 'DELETE', `/g/${twin}/grupo`);
  const s = seal({ a: 1 }, 'x/1');
  assert.deepEqual(open(s, 'x/1'), { a: 1 });
  assert.throws(() => open(s, 'x/2'), /llave/);
  assert.throws(() => open(`${s.slice(0, -2)}AA`, 'x/1'), /llave/);
});

test('publica el mismo video en las tres plataformas, completo e intacto, y después lo borra de la nube', async () => {
  const y = ytFake({ failOnce: true }); const t = ttFake({ status: 'SEND_TO_USER_INBOX' }); const i = igFake();
  net.answer = (c) => (c.url.host.includes('googleapis') ? y : c.url.host.includes('tiktok') ? t : i).handler(c);
  const r = await post([{ channelId: yt, options: { privacy: 'public', madeForKids: false, tags: ['a'] } }, { channelId: tt, options: { mode: 'draft' } }, { channelId: ig, options: { text: 'Solo IG' } }], { duration: 30 });
  assert.equal(r.status, 200, r.body.error);
  const p = await settled(r.body.id);
  assert.deepEqual(p.targets.map((x) => [x.platform, x.status, x.progress]), [['youtube', 'done', 100], ['tiktok', 'phone', 100], ['instagram', 'done', 100]]);
  for (const f of [y, t, i]) assert.ok(f.data().equals(video));
  assert.equal(p.targets[2].url, 'https://www.instagram.com/reel/x/');
  await new Promise((ok) => setTimeout(ok, 50));
  assert.deepEqual(inCloud('videos'), []);
});

test('TikTok con 5 borradores pendientes: lo explica, guarda el video y al reintentar llega', async () => {
  const t = ttFake({ status: 'SEND_TO_USER_INBOX' });
  let full = true;
  net.answer = (c) => (full && c.url.pathname.includes('inbox') ? J({ error: { code: 'spam_risk_too_many_pending_share', message: 'Too many pending shares' } }, 403) : t.handler(c));
  const { id } = (await post([{ channelId: tt, options: { mode: 'draft' } }], { description: '#a #b #c #d #e #f' })).body; // con más de 5 etiquetas igual se envía
  let p = await settled(id);
  assert.equal(p.targets[0].status, 'error');
  assert.match(p.targets[0].note, /hasta 5 borradores .*«Reintentar»/);
  assert.equal(inCloud('videos').length, 1);
  full = false;
  assert.equal((await api('POST', `/api/posts/${id}/targets/${p.targets[0].id}/retry`)).status, 200);
  p = await settled(id);
  assert.equal(p.targets[0].status, 'phone', 'recibido no es publicado: falta terminarlo en el teléfono');
  assert.match(p.targets[0].note, /@tt/);
  assert.ok(t.data().equals(video));
});

test('un encargo repetido no publica dos veces', async () => {
  const f = bufFake(); net.answer = f.handler;
  await api('POST', '/api/buffer', { key: 'clave-buffer' });
  cloud.queue.work = null;
  const { id } = (await post([{ channelId: tt, options: { mode: 'buffer' } }])).body;
  const results = await Promise.all([1, 2, 3, 4].map(() => publishPost(id)));
  assert.equal(results.filter(Boolean).length, 1);
  assert.equal(await publishPost(id), false);
  cloud.queue.work = work;
  assert.equal((await settled(id)).status, 'done');
  assert.equal(f.posts.length, 1);
  await api('DELETE', '/api/buffer');
});

test('si una plataforma falla las demás siguen, y se puede reintentar solo esa', async () => {
  const y = ytFake({ privacy: 'private' });
  net.answer = (c) => (c.url.host.includes('googleapis') ? y.handler(c) : J({ error: { message: 'Límite alcanzado', code: 9 } }, 400));
  const r = await post([{ channelId: yt, options: { privacy: 'public', madeForKids: false } }, { channelId: ig, options: {} }]);
  let p = await settled(r.body.id);
  assert.equal(p.status, 'partial');
  assert.match(p.targets[0].note, /privado, aunque pediste público/);
  assert.match(p.targets[1].note, /Límite alcanzado/);
  assert.equal(inCloud('videos').length, 1, 'se guarda para reintentar');
  net.answer = igFake().handler; net.calls.length = 0;
  assert.equal((await api('POST', `/api/posts/${p.id}/targets/t0/retry`)).status, 404);
  assert.equal((await api('POST', `/api/posts/${p.id}/targets/t1/retry`)).status, 200);
  p = await settled(p.id);
  assert.equal(p.status, 'done');
  assert.ok(net.calls.every((c) => !c.url.host.includes('googleapis')));
});

test('Instagram: un 400 al subir no da el video por perdido, y nunca sale dos veces', async () => {
  const run = async (options) => {
    const f = igFake(options); let seen = null;
    net.answer = async (c) => { if (c.url.pathname.endsWith('/cont2')) seen ??= Buffer.from(await (await net.real(f.links[0])).arrayBuffer()); return f.handler(c); };
    const { id } = (await post([{ channelId: ig, options: { text: 'Hola' } }])).body;
    const t = (await settled(id)).targets[0];
    await api('DELETE', `/api/posts/${id}`);
    assert.deepEqual(inCloud('previas'), [], 'el enlace temporal se borra siempre');
    return { t, f, seen };
  };
  let r = await run({ cut: true });
  assert.deepEqual([r.t.status, r.f.published, r.f.links.length], ['done', ['cont'], 0], 'había llegado: se publica ese');
  for (const direct of ['IN_PROGRESS', 'ERROR']) {
    r = await run({ cut: true, direct });
    assert.deepEqual([r.t.status, r.f.published, r.f.links.length], ['done', ['cont2'], 1], 'no llegó: va por enlace');
    assert.ok(r.seen.equals(video));
  }
  r = await run({ cut: true, direct: 'ERROR', link: 'ERROR' });
  assert.deepEqual([r.t.status, r.f.published], ['error', []]);
  assert.match(r.t.note, /formato no admitido/, 'dice el motivo');
  r = await run({ cut: true, status: 403 });
  assert.deepEqual([r.t.status, r.f.links.length, r.t.note], ['error', 0, 'Instagram: Request processing failed'], 'sin permiso no se insiste');
});

test('programación: sale a su hora, se recupera de un encargo perdido y no publica con mucho atraso', async () => {
  net.answer = igFake().handler;
  const mk = async () => (await post([{ channelId: ig, options: {} }], { scheduledAt: Date.now() + 60_000 }, Buffer.from('x'))).body.id;
  const [a, b, c, d] = [await mk(), await mk(), await mk(), await mk()];
  await runSchedule();
  const status = async (id) => (await cloud.db.get(`posts/${id}`)).status;
  assert.equal(await status(a), 'scheduled');
  assert.equal(await publishPost(a), false, 'antes de la hora no sale aunque llegue un encargo');
  const move = async (id, at) => { await cloud.db.update(`posts/${id}`, { due_at: at }); await remind(id, at); };
  await move(a, Date.now() - 5000);
  await move(b, Date.now() - 3 * 3600_000);
  await runSchedule(); await runSchedule();
  assert.equal((await settled(a)).status, 'done');
  assert.equal(await status(b), 'missed');
  // el encargo se pierde: se repite después de 10 minutos, no antes
  cloud.queue.work = null; cloud.queue.tasks.length = 0;
  await move(c, Date.now() - 1000);
  await runSchedule(); await runSchedule(); await runSchedule(Date.now() + 60_000);
  const asked = () => cloud.queue.tasks.filter((x) => x.id === c).length;
  assert.equal(asked(), 1);
  await runSchedule(Date.now() + 11 * 60_000);
  assert.equal(asked(), 2);
  cloud.queue.work = work;
  await api('POST', `/api/posts/${d}/publish`);
  assert.equal((await settled(d)).status, 'done');
  await publishPost(c);
  for (const id of [a, b, c, d]) assert.equal((await api('DELETE', `/api/posts/${id}`)).status, 200);
  assert.deepEqual(inCloud('videos'), []);
  assert.deepEqual(await shared.db.list('agenda'), [], 'la agenda queda limpia');
});

test('un trabajo cortado queda como error, avisa y no se repite solo', async () => {
  cloud.queue.work = null;
  const { id } = (await post([{ channelId: ig, options: {} }, { channelId: tt, options: { mode: 'draft' } }], {}, Buffer.from('x'))).body;
  await cloud.db.update(`posts/${id}`, { status: 'publishing', due_at: null, started_at: Date.now(), 'targets.t0.status': 'done', 'targets.t1.status': 'uploading' });
  assert.equal((await api('DELETE', `/api/posts/${id}`)).status, 409);
  await runSchedule();
  assert.equal((await cloud.db.get(`posts/${id}`)).status, 'publishing');
  await runSchedule(Date.now() + 36 * 60_000);
  const p = await settled(id);
  assert.deepEqual([p.status, p.targets[0].status, p.targets[1].status], ['partial', 'done', 'error']);
  assert.match(p.targets[1].note, /Antes de reintentar/);
  await api('DELETE', `/api/posts/${id}`);
  cloud.queue.work = work;
});

test('limpieza: borra lo que nadie usa y conserva lo programado y lo que se puede reintentar', async () => {
  net.answer = () => J({ error: { message: 'no', code: 9 } }, 400);
  const later = (await post([{ channelId: ig, options: {} }], { scheduledAt: Date.now() + 9 * 86_400_000 }, Buffer.from('a'))).body.id;
  const failed = (await post([{ channelId: ig, options: {} }], {}, Buffer.from('b'))).body.id;
  await settled(failed);
  await uploadVideo(Buffer.from('suelto'));
  assert.equal(inCloud('videos').length, 3);
  await cleanUp();
  assert.equal(inCloud('videos').length, 3, 'lo recién subido no se toca');
  for (const f of inCloud('videos')) utimesSync(path.join(dir, 'archivos', G, 'videos', f), new Date(), new Date(Date.now() - 3 * 86_400_000));
  await cleanUp();
  assert.equal(inCloud('videos').length, 2);
  await cleanUp(Date.now() + 8 * 86_400_000);
  assert.deepEqual(inCloud('videos'), [(await cloud.db.get(`posts/${later}`)).file_id]);
  net.answer = igFake().handler;
  await api('POST', `/api/posts/${failed}/targets/t0/retry`);
  assert.match((await settled(failed)).targets[0].note, /ya se borró de la nube/);
  for (const id of [later, failed]) await api('DELETE', `/api/posts/${id}`);
});

test('Buffer: agrega canales, publica en ellos, lee sus cifras y avisa al celular', async () => {
  const extra = [{ id: 'bi', name: 'marca', displayName: 'Marca', service: 'instagram', type: 'business', serviceId: '900', avatar: 'https://x/a.png', organizationId: 'org' }, { id: 'bf', name: 'Marca FB', service: 'facebook', type: 'page', serviceId: '901', organizationId: 'org' }];
  const sent = { bi: [{ id: 'p1', text: 'Reel uno\nmás', sentAt: new Date().toISOString(), externalLink: 'https://instagram.com/reel/1', assets: [{ thumbnail: 'https://x/t.png' }], metrics: [{ type: 'views', value: 70 }, { type: 'reactions', value: 5 }] }] };
  net.answer = () => J({ errors: [{ message: 'no', extensions: { code: 'UNAUTHENTICATED' } }] }, 401);
  assert.match((await api('POST', '/api/buffer', { key: 'mala' })).body.error, /no es válida/);
  let f = bufFake({ extra, sent, cut: true }); net.answer = f.handler;
  const s = (await api('POST', '/api/buffer', { key: ' clave-buffer ' })).body;
  assert.deepEqual(s.buffer, { ready: true, accounts: ['tt'], insights: true });
  assert.deepEqual(s.channels.filter((c) => c.buffer).map((c) => [c.platform, c.name, c.handle, c.last_error]), [['instagram', 'Marca', '@marca', null], ['facebook', 'Marca FB', null, null]]);
  const [bi, bf] = s.channels.filter((c) => c.buffer).map((c) => c.id);
  const stats = await store.getStats(bi);
  assert.deepEqual([stats.videos[0].title, stats.videos[0].views, stats.snapshots[day()].views], ['Reel uno', 70, 70]);
  assert.match((await post([{ channelId: bf, options: { visibility: 'draft' } }], {}, Buffer.from('x'))).body.error, /no guarda borradores/);
  let p = await settled((await post([{ channelId: bi, options: { text: 'Solo IG' } }, { channelId: bf, options: { visibility: 'public' } }])).body.id);
  assert.equal(p.status, 'done', JSON.stringify(p.targets));
  assert.ok(f.data(0).equals(video) && f.data(1).equals(video), 'se recupera del corte sin dañar el video');
  assert.deepEqual(f.posts.map((x) => [x.channelId, x.text]).sort(), [['bf', 'Texto'], ['bi', 'Solo IG']]);

  assert.equal((await api('GET', '/api/buffer/phone')).body.ready, false);
  f = bufFake({ statuses: ['scheduled', 'sent'], phone: true }); net.answer = f.handler;
  assert.equal((await api('GET', '/api/buffer/phone')).body.ready, true);
  p = await settled((await post([{ channelId: tt, options: { mode: 'notify', text: 'Con canción' } }], {}, Buffer.from('x'))).body.id);
  assert.deepEqual([p.status, p.targets[0].status, f.posts[0].schedulingType], ['done', 'phone', 'notification']);
  assert.match((await post([{ channelId: ig, options: { mode: 'notify' } }], {}, Buffer.from('x'))).body.error, /mediante Buffer/);
  for (const id of [bi, bf]) await api('DELETE', `/api/channels/${id}`);
  await api('DELETE', '/api/buffer');
  assert.match((await post([{ channelId: tt, options: { mode: 'buffer' } }], {}, Buffer.from('x'))).body.error, /Configura Buffer/);
});

test('sonido: quita el audio, agrega música y muestra la vista previa', { skip: ff('-version').status !== 0 && 'falta ffmpeg' }, async () => {
  const at = (n) => path.join(dir, n);
  ff('-f', 'lavfi', '-i', 'testsrc=s=160x284:r=10:d=6', '-f', 'lavfi', '-i', "aevalsrc='0.3*sin(2*PI*1000*t)*between(t,2,4)':s=44100:d=5", '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', at('v.mp4'));
  ff('-f', 'lavfi', '-i', 'sine=f=300:d=2.5', at('m.mp3'));
  const original = readFileSync(at('v.mp4'));
  const level = (n, hz, from, to) => Number(ff('-i', at(n), '-af', `atrim=${from}:${to},bandpass=f=${hz}:w=60,volumedetect`, '-f', 'null', '-').stderr.match(/mean_volume: (-?[\d.]+)/)?.[1]);
  const picture = (n) => ff('-i', at(n), '-map', '0:v:0', '-c', 'copy', '-f', 'md5', '-').stdout;
  const bad = await uploadMusic(Buffer.from('no soy música'));
  assert.match(bad.check.body.error, /no tiene música/);
  assert.ok(!inCloud('musica').includes(bad.id));
  const music = await uploadMusic(readFileSync(at('m.mp3')));
  assert.equal(music.check.status, 200);

  const left = inCloud('videos').length;
  const t = ttFake({ status: 'SEND_TO_USER_INBOX' }); const i = igFake();
  net.answer = (c) => (c.url.host.includes('tiktok') ? t : i).handler(c);
  const p = await settled((await post([{ channelId: tt, options: { mode: 'draft', sound: 'mute' } }, { channelId: ig, options: {} }], { duration: 6, sound: { music: music.id, musicName: 'm.mp3', volume: 50 } }, original)).body.id);
  assert.equal(p.status, 'done', JSON.stringify(p.targets));
  writeFileSync(at('tt.mp4'), t.data()); writeFileSync(at('ig.mp4'), i.data());
  assert.ok(!/Audio:/.test(ff('-i', at('tt.mp4')).stderr));
  assert.equal(JSON.parse(net.calls.findLast((c) => c.url.pathname.includes('inbox')).body).source_info.video_size, t.data().length);
  assert.equal(picture('ig.mp4'), picture('v.mp4'));
  assert.ok(level('ig.mp4', 1000, 2.5, 3.5) > -25 && level('ig.mp4', 300, 4.5, 5.2) > -40);
  assert.deepEqual([inCloud('videos').length, inCloud('musica')], [left, []]);

  const [v, m] = [await uploadVideo(original), await uploadMusic(readFileSync(at('m.mp3')))];
  assert.match((await api('POST', '/api/preview', { fileId: v, fileName: 'v.mp4', sound: {} })).body.error, /Primero quita/);
  const { id } = (await api('POST', '/api/preview', { fileId: v, fileName: 'v.mp4', sound: { mute: true, music: m.id, volume: 100, start: 1 } })).body;
  let r;
  for (let n = 0; n < 200 && r?.status !== 'ready'; n++) { await new Promise((ok) => setTimeout(ok, 50)); r = (await api('GET', `/api/preview/${id}`)).body; assert.equal(r.error, null); }
  writeFileSync(at('previa.mp4'), Buffer.from(await (await net.real(r.url)).arrayBuffer()));
  assert.ok(level('previa.mp4', 1000, 2.5, 3.5) < -50 && level('previa.mp4', 300, 2.5, 3.5) > -30, 'solo queda la música');
});

test('el permiso se renueva una sola vez aunque lo pidan varios a la vez', async () => {
  const id = await store.upsertChannel('tiktok', { externalId: 'o9', name: 'R', auth: { ...auth, expiresAt: 1 } });
  let n = 0;
  const refresh = async (a) => { n++; assert.equal(a.refreshToken, 'ref'); await new Promise((r) => setTimeout(r, 400)); return { accessToken: 'nuevo', refreshToken: 'ref2', expiresAt: Date.now() + 9e6 }; };
  assert.deepEqual(await Promise.all([1, 2, 3].map(() => freshToken(id, refresh))), ['nuevo', 'nuevo', 'nuevo']);
  assert.equal(n, 1);
  assert.equal((await store.getChannel(id)).auth.refreshToken, 'ref2');
  await api('DELETE', `/api/channels/${id}`);
});

test('conectar TikTok: el código solo sirve una vez y a la persona que empezó', async () => {
  const start = async () => new URL((await api('POST', '/connect/tiktok')).body.url).searchParams;
  const to = await start();
  assert.equal(to.get('redirect_uri'), RETURN);
  net.answer = (c) => (c.url.pathname.endsWith('/token/') ? J({ access_token: 'x', refresh_token: 'y', expires_in: 86400, open_id: 'o2', scope: 's' })
    : c.url.pathname.includes('/user/info/') ? J({ data: { user: { open_id: 'o2', display_name: 'Nuevo', username: 'nuevo', follower_count: 5 } }, error: { code: 'ok' } }) : J({ data: { videos: [], has_more: false }, error: { code: 'ok' } }));
  const finish = (as, b) => call(as, 'POST', '/api/conexion', b);
  const good = { code: 'c', state: to.get('state') };
  assert.match((await finish(eve, good)).body.error, /caducó/, 'no sirve para otra persona');
  assert.deepEqual((await finish(me, good)).body, { group: G, ok: 'Nuevo' });
  assert.match((await finish(me, good)).body.error, /caducó/);
  assert.match((await finish(me, { code: 'c', state: '../x' })).body.error, /caducó/);
  assert.equal((await finish(me, { error: 'access_denied', state: (await start()).get('state') })).body.error, 'Cancelaste la conexión.');
  assert.equal((await api('POST', '/connect/buffer')).status, 404);
  const seen = (await api('GET', '/api/state')).body.channels.find((c) => c.name === 'Nuevo');
  await api('DELETE', `/api/channels/${seen.id}`);
});

test('las apps del sitio: la gente conecta sin ver claves, y cada canal se renueva con la app que lo conectó', async () => {
  const jefa = { id: 'admin', name: 'Jefa', photo: '' };
  const g = (await call(eve, 'POST', '/api/grupos', { name: 'Sin claves' })).body.id;
  const on = (as, method, url, body) => call(as, method, `/g/${g}${url}`, body);
  const conn = async (as) => (await on(as, 'GET', '/api/state')).body.connections.tiktok;
  assert.equal((await conn(eve)).app, null, 'sin app del sitio: próximamente');
  assert.match((await on(eve, 'POST', '/connect/tiktok')).body.error, /todavía no está disponible/);

  const keys = { client_key: 'del-sitio', client_secret: 'SECRETO-SITIO' };
  for (const [m, u] of [['GET', '/api/sitio'], ['POST', '/api/sitio/tiktok'], ['DELETE', '/api/sitio/tiktok']]) assert.equal((await call(eve, m, u, m === 'POST' ? keys : undefined)).status, 404, 'solo quien administra el sitio');
  assert.equal((await call(eve, 'GET', '/api/grupos')).body.admin, false);
  assert.equal((await call(jefa, 'GET', '/api/grupos')).body.admin, true);
  assert.equal((await call(jefa, 'POST', '/api/sitio/tiktok', { client_key: 'x' })).status, 400, 'faltan claves');
  assert.equal((await call(jefa, 'POST', '/api/sitio/raro', keys)).status, 404);
  const saved = await call(jefa, 'POST', '/api/sitio/tiktok', keys);
  assert.deepEqual([saved.body.apps.tiktok.ready, saved.body.apps.tiktok.open, saved.body.apps.instagram.ready], [true, false, false]);
  assert.ok(!JSON.stringify([saved.body, [...cloud.docs]]).includes('SECRETO-SITIO'), 'ni al navegador ni legible en la base');

  // Cerrada: solo quien administra la prueba.
  assert.equal((await conn(eve)).app, null);
  await on(eve, 'POST', '/invitacion');
  await call(jefa, 'POST', `/api/invitacion/${(await on(eve, 'GET', '/api/state')).body.group.invite.token}`);
  assert.deepEqual([(await conn(jefa)).app, (await conn(jefa)).testing], ['sitio', true]);
  assert.match((await call(jefa, 'POST', '/api/sitio/tiktok', { client_key: 'otra', open: true })).body.error, /clave secreta/, 'otra app no puede quedar con el secreto de la anterior');
  await call(jefa, 'POST', '/api/sitio/tiktok', { client_key: 'del-sitio', open: true }); // secreto vacío: se conserva
  const c = await conn(eve);
  assert.deepEqual([c.app, c.testing, c.ready, c.values.client_key], ['sitio', false, false, ''], 'el grupo no ve la clave del sitio');

  const used = [];
  net.answer = (k) => { if (k.url.pathname.endsWith('/token/')) { const b = new URLSearchParams(String(k.body)); used.push([b.get('grant_type'), b.get('client_key'), b.get('client_secret')]); return J({ access_token: 'x', refresh_token: 'y', expires_in: 1, open_id: 's1', scope: 's' }); }
    return k.url.pathname.includes('/user/info/') ? J({ data: { user: { open_id: 's1', display_name: 'De Eve', username: 'eve', follower_count: 5 } }, error: { code: 'ok' } }) : J({ data: { videos: [], has_more: false }, error: { code: 'ok' } }); };
  const go = async () => { const u = new URL((await on(eve, 'POST', '/connect/tiktok')).body.url).searchParams; assert.equal((await call(eve, 'POST', '/api/conexion', { code: 'c', state: u.get('state') })).body.ok, 'De Eve'); return u.get('client_key'); };
  assert.equal(await go(), 'del-sitio');
  assert.deepEqual(used.map((x) => x.join()), ['authorization_code,del-sitio,SECRETO-SITIO', 'refresh_token,del-sitio,SECRETO-SITIO']);

  // Con claves propias el grupo usa su app en lo nuevo, y lo ya conectado sigue renovándose con la del sitio.
  await on(eve, 'POST', '/api/settings/tiktok', { client_key: 'propia', client_secret: 'P' });
  assert.equal((await conn(eve)).app, 'grupo');
  used.length = 0;
  await on(eve, 'POST', '/api/sync');
  assert.equal(used[0][1], 'del-sitio');
  used.length = 0;
  assert.equal(await go(), 'propia');
  assert.ok(used.every((x) => x[1] === 'propia'));
  assert.equal((await on(eve, 'DELETE', '/api/settings/tiktok')).body.connections.tiktok.app, 'sitio', 'al quitarlas vuelve a la del sitio');
  assert.equal((await call(jefa, 'DELETE', '/api/sitio/tiktok')).body.apps.tiktok.ready, false);
  await on(eve, 'DELETE', '/grupo');
});

test('YouTube con la app del sitio: un grupo no se lleva el cupo de todos', async () => {
  const day = 'x' + Date.now();
  await grupos.spendYoutube('g1', 20, day);
  await assert.rejects(grupos.spendYoutube('g1', 1, day), /máximo diario/);
  await grupos.spendYoutube('g2', 1, day);
  await grupos.spend('g1', 5, day);
  assert.deepEqual(await shared.db.get(`uso/${day}`), { total: 5, groups: { g1: 5 }, youtube: { g1: 20, g2: 1 } });
});

test('lee estadísticas de YouTube e Instagram y las deja en el día correcto de Chile', async () => {
  net.answer = (c) => {
    const p = c.url.pathname;
    if (p.endsWith('/channels')) return J({ items: [{ id: 'UC1', snippet: { title: 'YT' }, statistics: { subscriberCount: '1000' }, contentDetails: { relatedPlaylists: { uploads: 'UU1' } } }] });
    if (p.endsWith('/reports')) return J({ rows: [[day(-2), 100, 5, 2, 1, 9, 4]] });
    if (p.endsWith('/playlistItems')) return J({ items: [{ contentDetails: { videoId: 'v' } }] });
    if (p.endsWith('/videos')) return J({ items: [{ id: 'v', snippet: { title: 'Uno', publishedAt: new Date().toISOString() }, statistics: { viewCount: '50' } }] });
    if (p.endsWith('/178/insights')) return c.url.searchParams.get('metric') === 'follower_count' ? J({ error: { message: 'menos de 100', code: 100 } }, 400) : J({ data: [{ name: 'views', total_value: { value: 10 } }, { name: 'total_interactions', total_value: { value: 1 } }] });
    if (p.endsWith('/178/media')) return J({ data: [{ id: 'm', caption: 'Reel\nmás', timestamp: new Date().toISOString(), like_count: 3 }] });
    if (p.endsWith('/m/insights')) return J({ data: [{ name: 'views', values: [{ value: 77 }] }] });
    return J({ username: 'ig', followers_count: 50 });
  };
  await Promise.all([syncChannel(yt), syncChannel(ig)]);
  for (const id of [yt, ig]) assert.equal((await cloud.db.get(`channels/${id}`)).last_error, null);
  const d = await dashboard({ days: 28, marca: '', platform: '' });
  assert.equal(d.views.value, 100 + 28 * 10 + 50, 'las 50 de un video de hoy todavía no están en las cifras por día');
  assert.equal(d.videos[0].views, 77);
  assert.equal(day(0, new Date('2026-12-29T01:30:00Z')), '2026-12-28');
  net.calls.length = 0;
  await syncStale();
  assert.equal(net.calls.filter((c) => c.url.host.includes('googleapis')).length, 0, 'no repite lo recién leído');
});

test('YouTube: lo que aún no entrega por día se estima con el contador de cada video y después se corrige', async () => {
  const at = (n) => new Date(`${day(n)}T15:00:00`).toISOString();
  const views = { nuevo: 101, viejo: 60 };
  let rows = [[day(-4), 0, 0, 0, 0, 0, 0], [day(-3), 40, 2, 0, 0, 0, 0]], perVideo = [['viejo', 40, 2, 0]], fail = false;
  net.answer = (c) => {
    const p = c.url.pathname;
    if (p.endsWith('/reports')) return c.url.searchParams.get('dimensions') !== 'video' ? J({ rows }) : fail ? J({ error: { message: 'no', code: 400 } }, 400) : J({ rows: perVideo });
    if (p.endsWith('/playlistItems')) return J({ items: Object.keys(views).map((videoId) => ({ contentDetails: { videoId } })) });
    if (p.endsWith('/videos')) return J({ items: [['nuevo', -1], ['viejo', -4]].map(([id, n]) => ({ id, snippet: { title: id, publishedAt: at(n) }, statistics: { viewCount: String(views[id]), likeCount: '2' } })) });
    return J({ items: [{ id: 'UC1', snippet: { title: 'YT' }, statistics: { subscriberCount: '0' }, contentDetails: { relatedPlaylists: { uploads: 'UU1' } } }] });
  };
  await cloud.db.del(`stats/${yt}`);
  const read = async () => { await syncChannel(yt); const c = await cloud.db.get(`channels/${yt}`); assert.equal(c.last_error, null); const d = await dashboard({ days: 7, marca: '', platform: 'youtube' }); return { d, s: d.series[0] }; };
  let { d, s } = await read();
  assert.equal(d.views.value, 40 + 20 + 101);
  assert.deepEqual([d.to, d.dates.at(-1), s.values.at(-4), s.est.at(-4)], [day(0), day(0), 40, false]);
  assert.deepEqual(s.est.slice(-3), [true, true, true]);
  assert.equal(s.values.at(-3), 7, 'el video de ayer no cuenta antes de publicarse');
  ({ d } = await read());
  assert.equal(d.views.value, 161, 'leer otra vez no suma de nuevo');
  rows = [...rows, [day(-2), 15, 0, 0, 0, 0, 0], [day(-1), 80, 0, 0, 0, 0, 0]]; perVideo = [['viejo', 55, 2, 0], ['nuevo', 80, 0, 0]];
  ({ d, s } = await read());
  assert.deepEqual([d.views.value, s.values.slice(-3), s.est.slice(-3)], [161, [15, 80, 26], [false, false, true]]);
  fail = true;
  await cloud.db.del(`stats/${yt}`);
  ({ s } = await read());
  assert.deepEqual([s.values.at(-2), s.values.at(-1)], [80, null], 'sin saber cuánto falta, no inventa');
});

test('TikTok: aparece desde el primer día, sin contar dos veces', async () => {
  const at = (n) => Date.parse(`${day(n)}T15:00:00`);
  const videos = (a, b) => [{ publishedAt: at(-1), views: a, interactions: 4 }, { publishedAt: at(-200), views: b, interactions: 9 }];
  const snap = (d, a, b, followers) => here(() => store.recordSnapshot(tt, d, { views: a + b, interactions: 13, followers }, videos(a, b)));
  const now = async () => { const d = await dashboard({ days: 7, marca: '', platform: 'tiktok' }); return [d.views.value, d.channels[0].followersDelta, d.series[0].values.slice(-2), d.since.tiktok]; };
  await cloud.db.del(`stats/${tt}`);
  await snap(day(), 30, 5000, 2);
  assert.deepEqual(await now(), [30, 0, [15, 15], day()], 'de un video antiguo no se sabe cuándo lo vieron');
  await snap(day(), 34, 5006, 3);
  assert.deepEqual(await now(), [40, 1, [15, 25], day()]);

  // Un canal conectado ayer con la versión anterior: tenía el registro, pero ninguna vista por día.
  await cloud.db.set(`stats/${tt}`, { daily: {}, snapshots: { [day(-1)]: { views: 30, interactions: 13, followers: 2 } }, videos: [] });
  await snap(day(), 40, 0, 2);
  assert.deepEqual(await now(), [40, 0, [30, 10], day(-1)]);

  const all = (await api('GET', '/api/videos')).body;
  assert.ok(all.length && all.every((v) => v.channel && v.platform && v.channel_id && v.id && !('tags' in v)));
});

test('traer los datos del computador no pisa lo que ya está', async () => {
  const mine = G;
  G = (await call(me, 'POST', '/api/grupos', { name: 'Del computador' })).body.id;
  try {
    const file = { multicanal: 1, settings: { youtube: { client_id: 'del-pc', client_secret: 'x' }, buffer: { api_secret: 'clave-pc', accounts: [], insights: false } },
      channels: [{ id: 1, platform: 'youtube', external_id: 'UC1', name: 'Cocina', handle: null, followers: 10, auth: { accessToken: 'viejo' }, daily: [{ date: day(-1), views: 40, interactions: 2, followersDelta: 1 }], snapshots: [], videos: [] }],
      groups: [{ id: 1, name: 'Marca', channels: [1] }],
      posts: [{ id: 1, title: 'Antigua', file_name: 'v.mp4', created_at: 1, status: 'partial', targets: [{ channel_id: 1, channel_name: 'C', platform: 'youtube', status: 'error', note: 'nota' }] }, { id: 2, title: 'Pendiente', created_at: 1, scheduled_at: 9e12, status: 'scheduled', targets: [] }] };
    await store.setSettings('youtube', { client_id: 'de-la-nube', client_secret: 'y' });
    const r = await api('POST', '/api/import', file);
    assert.deepEqual([r.status, r.body.channels, r.body.posts], [200, 1, 1], r.body.error);
    assert.equal((await store.getSettings('youtube')).client_id, 'de-la-nube');
    assert.equal((await store.getSettings('buffer')).api_secret, 'clave-pc');
    assert.equal((await dashboard({ days: 7, marca: r.body.state.marcas[0].id, platform: '' })).views.value, 40);
    const id = r.body.state.channels[0].id;
    await here(async () => store.updateChannel(id, { auth: await store.sealAuth(id, { accessToken: 'vigente' }) }));
    const again = await api('POST', '/api/import', file);
    assert.deepEqual([again.body.channels, again.body.posts], [0, 0]);
    assert.equal((await store.getChannel(id)).auth.accessToken, 'vigente');
    const [p] = (await api('GET', '/api/posts')).body;
    assert.deepEqual([p.title, p.old, p.targets[0].note], ['Antigua', true, 'nota']);
    assert.match((await api('POST', '/api/import', { hola: 1 })).body.error, /no es un traspaso/);
    assert.match((await api('POST', '/api/import', { ...file, channels: Array(31).fill(file.channels[0]) })).body.error, /hasta 30/);
  } finally { await api('DELETE', '/grupo'); G = mine; }
});

test('marcas y canales: crear, repetir nombre y desconectar', async () => {
  const g = (await api('POST', '/api/marcas', { name: 'Marca', channels: [yt, tt, 'inventado'] })).body.id;
  assert.match((await api('POST', '/api/marcas', { name: 'marca' })).body.error, /Ya existe/);
  const extra = await store.upsertChannel('youtube', { externalId: 'UC7', name: 'Z', auth });
  await api('PUT', `/api/marcas/${g}`, { name: 'Marca', channels: [yt, extra] });
  await api('DELETE', `/api/channels/${extra}`);
  assert.deepEqual((await api('GET', '/api/state')).body.marcas, [{ id: g, name: 'Marca', channels: [yt] }]);
  assert.equal((await api('DELETE', `/api/marcas/${g}`)).status, 200);
});

test('límites: rechaza archivos enormes, vacíos o que no son video', async () => {
  assert.match((await api('POST', '/api/uploads', { kind: 'video', size: 600 * 1024 ** 2, type: 'video/mp4' })).body.error, /500 MB/);
  assert.match((await api('POST', '/api/uploads', { kind: 'video', size: 0, type: 'video/mp4' })).body.error, /vacío/);
  assert.match((await api('POST', '/api/uploads', { kind: 'video', size: 5, type: 'image/png' })).body.error, /video/);
  assert.match((await api('POST', '/api/posts', { fileId: randomUUID(), title: 'x', mime: 'video/mp4', targets: [{}] })).body.error, /No encontramos el video/);
});

test('no deja copias de los videos en el servidor', () => { assert.equal(temporary(), before0); });
