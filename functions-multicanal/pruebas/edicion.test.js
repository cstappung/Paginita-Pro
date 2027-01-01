import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import os from 'node:os';
import { memoryCloud } from './memoria.js';
import { J, fakeInternet } from './redes.js';

/* Cambiar videos ya publicados. */
process.env.TZ = 'America/Santiago';
process.env.MULTICANAL_LLAVE = randomBytes(32).toString('base64');
const net = fakeInternet();
const { useCloud, inGroup } = await import('../src/cloud.js');
const store = await import('../src/store.js');
const { readVideo, editVideo } = await import('../src/edicion.js');
const { LIMITS } = await import('../src/grupos.js');
useCloud(memoryCloud({ dir: os.tmpdir(), origin: () => 'http://x' }));
let n = 0;
const group = (name, fn) => test(name, () => inGroup(`g${++n}`, fn));
const channel = async (platform, more) => {
  const id = await store.upsertChannel(platform, { externalId: 'C1', name: 'C', comments: true, auth: { accessToken: 'tok', pageToken: 'tok', expiresAt: Date.now() + 86_400_000 }, ...more });
  await store.saveVideos(id, [{ id: 'v1', title: 'Viejo', views: 5, tags: ['pan'], privacy: 'public' }, { id: 'v2', title: 'Otro' }]);
  return id;
};
const first = async (id) => (await store.getStats(id)).videos[0];

/** Imita a YouTube: cada parte que llega reemplaza a la anterior completa. */
function youtube() {
  const video = { id: 'v1', snippet: { title: 'Viejo', description: 'Hola #pan', tags: ['pan', 'horno'], categoryId: '20', defaultLanguage: 'es', channelTitle: 'C' }, status: { privacyStatus: 'public', embeddable: true, license: 'creativeCommon', publicStatsViewable: true, selfDeclaredMadeForKids: false, uploadStatus: 'processed' } };
  const puts = [];
  net.answer = (c) => {
    if (c.method !== 'PUT') return J({ items: [structuredClone(video)] });
    const b = JSON.parse(c.body); const part = c.url.searchParams.get('part').split(',');
    puts.push({ part, b });
    for (const p of part) video[p] = b[p];
    return J({ id: 'v1', ...Object.fromEntries(part.map((p) => [p, video[p]])) });
  };
  return { video, puts };
}

group('YouTube: cambia solo lo pedido y no borra lo demás', async () => {
  const id = await channel('youtube'); const yt = youtube();
  const open = await readVideo(id, 'v1');
  assert.deepEqual(open.fields, ['title', 'description', 'tags', 'privacy']);
  assert.deepEqual(open.now, { title: 'Viejo', description: 'Hola #pan', tags: ['pan', 'horno'], privacy: 'public', goes_at: null });
  await editVideo(id, 'v1', { title: ' Nuevo ' });
  assert.deepEqual(yt.puts[0], { part: ['snippet'], b: { id: 'v1', snippet: { title: 'Nuevo', description: 'Hola #pan', tags: ['pan', 'horno'], categoryId: '20', defaultLanguage: 'es' } } }, 'sin la descripción y las etiquetas, YouTube las borraría');
  await editVideo(id, 'v1', { privacy: 'private' });
  assert.deepEqual(yt.puts[1], { part: ['status'], b: { id: 'v1', status: { privacyStatus: 'private', embeddable: true, license: 'creativeCommon', publicStatsViewable: true, selfDeclaredMadeForKids: false } } });
  await editVideo(id, 'v1', { description: '', tags: ['#Masa madre', 'masa madre'] });
  assert.deepEqual([yt.video.snippet.title, yt.video.snippet.description, yt.video.snippet.tags], ['Nuevo', '', ['Masa madre']]);
  const v = await first(id);
  assert.deepEqual([v.title, v.tags, v.privacy, v.views], ['Nuevo', ['Masa madre'], 'private', 5], 'las listas lo muestran al tiro');
});

group('YouTube: lo que no acepta se dice antes de llamar, y hay un máximo diario', async () => {
  const id = await channel('youtube'); const yt = youtube();
  for (const [b, why] of [[{ title: ' ' }, /título/], [{ title: 'x'.repeat(101) }, /muy largo/], [{ description: 'ñ'.repeat(2501) }, /muy largo/], [{ description: 'a < b' }, /símbolos/], [{ privacy: 'otro' }, /quién puede ver/], [{ tags: Array.from({ length: 60 }, (_, i) => `etiqueta larga ${i}`) }, /500/], [{ raro: 1 }, /nada que cambiar/]]) await assert.rejects(editVideo(id, 'v1', b), why);
  await assert.rejects(editVideo(id, 'ajeno', { title: 'x' }), /No encontramos/);
  assert.equal(yt.puts.length, 0);
  for (let i = 0; i < LIMITS.edits; i++) await editVideo(id, 'v1', { title: `T${i}` });
  await assert.rejects(editVideo(id, 'v1', { title: 'uno más' }), /máximo diario/);
});

group('YouTube: si falta el permiso o no dejó ocultarlo, se dice', async () => {
  const id = await channel('youtube', { comments: false });
  assert.deepEqual([(await readVideo(id, 'v1')).why, (await readVideo(id, 'v1')).now], ['permiso', null]);
  await assert.rejects(editVideo(id, 'v1', { title: 'x' }), /no se pueden cambiar/);
  const ok = await channel('youtube'); youtube();
  const answer = net.answer;
  net.answer = (c) => (c.method === 'PUT' ? J({ id: 'v1', status: { privacyStatus: 'public' } }) : answer(c));
  await assert.rejects(editVideo(ok, 'v1', { privacy: 'private' }), /no dejó cambiar/);
  net.answer = () => J({ error: { code: 403, message: 'Request had insufficient authentication scopes.' } }, 403);
  await assert.rejects(readVideo(ok, 'v1'), /Vuelve a conectar/);
});

group('Facebook: cambia el texto y comprueba que quedó', async () => {
  const id = await channel('facebook'); const v = { title: 'Viejo', description: 'Hola' }; let works = true;
  net.answer = (c) => {
    if (c.method !== 'POST') return J({ id: 'v1', ...v });
    const b = new URLSearchParams(c.body);
    if (works) { if (b.has('name')) v.title = b.get('name'); if (b.has('description')) v.description = b.get('description'); }
    return J({ success: true });
  };
  assert.deepEqual((await readVideo(id, 'v1')).fields, ['title', 'description']);
  await editVideo(id, 'v1', { title: 'Nuevo', privacy: 'private' });
  assert.deepEqual([v, (await first(id)).title], [{ title: 'Nuevo', description: 'Hola' }, 'Nuevo']);
  works = false;
  await assert.rejects(editVideo(id, 'v1', { description: 'Chao' }), /no cambió la descripción/);
});

group('TikTok, Instagram y Buffer: se explica por qué no', async () => {
  net.answer = () => { throw new Error('no debía llamar'); };
  const why = async (...a) => (await readVideo(await channel(...a), 'v1')).why;
  assert.deepEqual([await why('tiktok'), await why('instagram'), await why('facebook', { auth: { buffer: { id: 'b' } } })], ['tiktok', 'instagram', 'buffer']);
});
