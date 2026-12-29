/* Prueba de punta a punta contra los emuladores, con las reglas y los permisos de verdad. Se corre desde la raíz:
     npm run prueba --prefix functions-multicanal
   Todo ocurre en 127.0.0.1; no toca ninguna plataforma ni el proyecto real. */
import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';

const P = 'mi-pagina-pro', SITE = 'http://localhost:8123';
const API = `http://127.0.0.1:5001/${P}/us-central1/multicanal`;
const AUTH = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=prueba';
const DB = 'http://127.0.0.1:9000';
const step = async (name, fn) => { const t = Date.now(); await fn(); console.log(`✓ ${name} (${Date.now() - t} ms)`); };

const account = async (data) => { const r = await (await fetch(AUTH, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true, ...data }) })).json(); return { id: r.localId, token: r.idToken }; };
const mail = (who) => account({ email: `${who}-${Date.now()}@ejemplo.cl`, password: 'secreto1', displayName: who });
async function call(who, method, path, body, origin = SITE) {
  const r = await fetch(API + path, { method, headers: { Origin: origin, ...(who && { Authorization: `Bearer ${who.token}` }), ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body) });
  return { status: r.status, cors: r.headers.get('access-control-allow-origin'), body: await r.json().catch(() => null) };
}
const ok = async (...a) => { const r = await call(...a); assert.equal(r.status, 200, `${a[1]} ${a[2]}: ${JSON.stringify(r.body)}`); return r.body; };
/** Directo a la base como dueño del proyecto, que es lo que hace el servidor. */
const admin = (path, method = 'GET', value) => fetch(`${DB}/multicanal/${path}.json?ns=${P}-default-rtdb`, { method, headers: { Authorization: 'Bearer owner' }, body: value && JSON.stringify(value) }).then((r) => r.json());
const until = async (fn, what, ms = 90_000) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(500)) { const v = await fn(); if (v) return v; } assert.fail(`No ocurrió: ${what}`); };

const [ana, beto, otra, guest] = await Promise.all([mail('Ana'), mail('Beto'), mail('Otra'), account({})]);
let g, invite;

await step('solo se usa desde el sitio y con una cuenta', async () => {
  assert.equal((await call(null, 'GET', '/api/grupos')).status, 401);
  assert.equal((await call(guest, 'GET', '/api/grupos')).status, 401, 'la sesión de invitado no sirve');
  assert.equal((await call(ana, 'GET', '/api/grupos', null, 'https://otro.example')).status, 403);
  assert.equal((await call(ana, 'GET', '/api/grupos')).cors, SITE);
  const pre = await fetch(`${API}/api/grupos`, { method: 'OPTIONS', headers: { Origin: SITE, 'Access-Control-Request-Method': 'POST' } });
  assert.equal(pre.status, 204);
});
await step('se crea un grupo y se entra con el enlace', async () => {
  g = (await ok(ana, 'POST', '/api/grupos', { name: 'Canales de prueba' })).id;
  assert.equal((await call(beto, 'GET', `/g/${g}/api/state`)).status, 404, 'sin invitación no se ve');
  await ok(ana, 'POST', `/g/${g}/invitacion`);
  invite = (await ok(ana, 'GET', `/g/${g}/api/state`)).group.invite.token;
  assert.equal((await ok(beto, 'GET', `/api/invitacion/${invite}`)).name, 'Canales de prueba');
  await ok(beto, 'POST', `/api/invitacion/${invite}`);
  const s = await ok(beto, 'GET', `/g/${g}/api/state`);
  assert.deepEqual(s.group.members.map((m) => [m.name, m.role]), [['Ana', 'owner'], ['Beto', 'member']]);
  assert.equal((await ok(beto, 'GET', '/api/grupos')).groups.length, 1);
});
await step('las claves las administra cualquiera del grupo, y quedan cifradas', async () => {
  const s = await ok(beto, 'POST', `/g/${g}/api/settings/tiktok`, { client_key: 'app-de-prueba', client_secret: 'no-debe-verse' });
  assert.equal(s.connections.tiktok.ready, true);
  assert.ok(!JSON.stringify(s).includes('no-debe-verse'), 'no vuelve al navegador');
  const saved = JSON.stringify(await admin(`datos/${g}/settings`));
  assert.ok(saved.length > 50 && !saved.includes('no-debe-verse'), 'ni queda legible en la base');
  assert.match((await ok(ana, 'POST', `/g/${g}/connect/tiktok`)).url, /tiktok\.com/);
});
await step('la app del sitio la guarda quien administra, y los demás conectan sin ver claves', async () => {
  const keys = { client_id: 'app-del-sitio', client_secret: 'tampoco-debe-verse', open: true };
  assert.equal((await call(ana, 'POST', '/api/sitio/youtube', keys)).status, 404, 'una cuenta cualquiera no');
  assert.equal((await ok(beto, 'GET', `/g/${g}/api/state`)).connections.youtube.app, null);
  await fetch(`${DB}/admins/${otra.id}.json?ns=${P}-default-rtdb`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: 'true' });
  await ok(otra, 'POST', '/api/sitio/youtube', keys);
  const s = await ok(beto, 'GET', `/g/${g}/api/state`);
  assert.equal(s.connections.youtube.app, 'sitio');
  assert.ok(!/app-del-sitio|tampoco-debe-verse/.test(JSON.stringify(s)));
  assert.ok(!JSON.stringify(await admin('sitio')).includes('tampoco-debe-verse'));
  assert.match((await ok(beto, 'POST', `/g/${g}/connect/youtube`)).url, /accounts\.google\.com.*client_id=app-del-sitio/);
  await ok(otra, 'DELETE', '/api/sitio/youtube');
});
await step('la base está cerrada para todas las cuentas', async () => {
  for (const path of ['multicanal', `multicanal/grupos/${g}`, `multicanal/datos/${g}/posts`, 'multicanal/agenda']) {
    assert.equal((await fetch(`${DB}/${path}.json?ns=${P}-default-rtdb&auth=${ana.token}`)).status, 401, path);
    assert.equal((await fetch(`${DB}/${path}/x.json?ns=${P}-default-rtdb&auth=${ana.token}`, { method: 'PUT', body: '1' })).status, 401, path);
  }
});
await step('un video sube directo a la nube y sale por la cola de trabajos', async () => {
  // El archivo no es un video de verdad: el trabajo corre completo y termina en error al quitarle el sonido, sin salir a internet.
  const traspaso = { multicanal: 1, channels: [{ id: 1, platform: 'tiktok', external_id: 'prueba', name: 'Canal de prueba', auth: { accessToken: 'x', expiresAt: Date.now() + 9e6 } }] };
  const canal = (await ok(ana, 'POST', `/g/${g}/api/import`, traspaso)).state.channels[0].id;
  const bytes = Buffer.alloc(2048, 7);
  const { fileId, url } = await ok(beto, 'POST', `/g/${g}/api/uploads`, { kind: 'video', size: bytes.length, type: 'video/mp4' });
  const put = await fetch(url, { method: 'PUT', body: bytes });
  assert.ok(put.ok, `subida: ${put.status}`);
  assert.equal((await call(otra, 'POST', `/g/${g}/api/posts`, { fileId })).status, 404, 'alguien de fuera no publica');
  const { id } = await ok(beto, 'POST', `/g/${g}/api/posts`, { fileId, fileName: 'prueba.mp4', mime: 'video/mp4', duration: 5, title: 'Prueba', description: '', sound: { mute: true }, targets: [{ channelId: canal, options: { mode: 'draft' } }] });
  const post = await until(async () => (await ok(ana, 'GET', `/g/${g}/api/posts`)).find((p) => p.id === id && !['queued', 'publishing'].includes(p.status)), 'el trabajo terminó');
  assert.equal(post.targets[0].status, 'error', JSON.stringify(post));
  console.log('  ', post.targets[0].note);
  assert.equal(post.by, 'Beto');
  assert.equal(await admin(`agenda/${g}~${id}`), null, 'no quedan avisos pendientes');
  await ok(ana, 'DELETE', `/g/${g}/api/posts/${id}`);
});
await step('todas las piezas responden', async () => {
  const r = await until(async () => { const s = (await call(null, 'GET', '/api/salud')).body; return s.ok !== null && s; }, 'la revisión terminó');
  assert.deepEqual(r.parts, { llave: true, archivos: true, sonido: true, trabajos: true });
});
await step('sacar a alguien le cierra todo, y borrar el grupo lo borra', async () => {
  assert.equal((await call(beto, 'DELETE', `/g/${g}/personas/${ana.id}`)).status, 403);
  await ok(ana, 'DELETE', `/g/${g}/personas/${beto.id}`);
  assert.equal((await call(beto, 'GET', `/g/${g}/api/state`)).status, 404);
  assert.equal((await call(beto, 'POST', `/api/invitacion/${invite}`)).status, 404, 'el enlace viejo tampoco');
  await ok(ana, 'DELETE', `/g/${g}/grupo`);
  assert.equal(await admin(`grupos/${g}`), null);
  assert.equal(await admin(`datos/${g}`), null);
});
console.log('Todo bien.');
