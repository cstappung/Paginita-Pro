import { randomUUID } from 'node:crypto';
import { shared } from './cloud.js';
import { seal, open } from './caja.js';
import * as audio from './audio.js';

const FRESH = 10 * 60_000;
const DIE = 45_000;

/**
 * Prueba cada pieza de la nube y dice cuál falla. La mira el flujo que publica el servidor; cualquiera puede pedirla, así que
 * no da detalles y no repite la prueba antes de 10 minutos.
 */
export async function check(now = Date.now()) {
  let mine;
  const { after } = await shared.db.change('salud/hoy', (row) => { mine = !row || now - row.at > (row.ok ? FRESH : DIE); return mine ? { at: now, ok: null, id: randomUUID() } : undefined; });
  if (!mine) return { ok: after.ok, parts: after.parts ?? null, at: after.at };
  const parts = {};
  const attempt = async (name, fn) => { try { parts[name] = (await fn()) !== false; } catch (e) { console.error(`Salud, ${name}:`, e); parts[name] = false; } };
  await attempt('llave', () => open(seal({ a: 1 }, 'salud'), 'salud').a === 1);
  await attempt('archivos', async () => { await shared.files.startUpload('salud/prueba', { mime: 'text/plain', size: 1, origin: 'https://paginita-pro.cl' }); return (await shared.files.size('salud/no-existe')) === null; });
  await attempt('sonido', () => audio.isReady());
  await attempt('trabajos', async () => {
    await shared.queue.add({ kind: 'ping', id: after.id });
    for (let i = 0; i < 20; i++) { await new Promise((r) => setTimeout(r, 1500)); if ((await shared.db.get('salud/eco'))?.id === after.id) return true; }
    return false;
  });
  const result = { ok: Object.values(parts).every(Boolean), parts, at: now };
  await shared.db.set('salud/hoy', { ...result, id: after.id });
  return result;
}
export const echo = (id) => shared.db.set('salud/eco', { id, at: Date.now() });
