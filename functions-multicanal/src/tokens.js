import { cloud } from './cloud.js';
import { openAuth, sealAuth } from './store.js';
import { AppError, sleep } from './http.js';

const LEASE = 60_000;

/**
 * Devuelve un token vigente. Solo se renueva una vez a la vez por canal, aunque la nube tenga varias copias de la app
 * trabajando: TikTok cambia el refresh_token en cada uso y dos renovaciones simultáneas dejarían el canal desconectado.
 */
export async function freshToken(channelId, refresh) {
  const place = `channels/${channelId}`;
  const usable = (auth) => !auth.expiresAt || auth.expiresAt > Date.now() + 5 * 60_000;
  const limit = Date.now() + LEASE + 10_000;
  for (;;) {
    const row = await cloud.db.get(place);
    if (!row) throw new AppError('Ese canal ya no está conectado.', 404);
    const auth = openAuth({ ...row, id: channelId });
    if (usable(auth)) return auth.accessToken;
    let mine;
    await cloud.db.change(place, (now) => {
      mine = !!now && now.auth === row.auth && !(now.renewing > Date.now());
      return mine ? { ...now, renewing: Date.now() + LEASE } : undefined;
    });
    if (!mine) {
      if (Date.now() > limit) throw new AppError(`No pudimos renovar el permiso de «${row.name}». Vuelve a intentar en un minuto.`, 503);
      await sleep(300);
      continue;
    }
    let next;
    try { next = { ...auth, ...(await refresh(auth)) }; }
    catch (e) {
      await cloud.db.update(place, { renewing: 0 }).catch(() => {});
      if (e.code === 'network') throw e;
      throw new AppError(`El permiso de «${row.name}» venció o fue revocado. Vuelve a conectar la cuenta. (${e.message})`, 401);
    }
    await cloud.db.update(place, { auth: sealAuth(channelId, next), renewing: 0 });
    return next.accessToken;
  }
}
