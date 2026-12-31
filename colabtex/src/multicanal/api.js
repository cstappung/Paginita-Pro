/* La conversación con el servidor de Multicanal (functions-multicanal/). Cada pedido lleva la sesión de Paginita Pro. */
import { auth } from '../firebase.js';

const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && window.__FIREBASE_EMU;
const SERVER = LOCAL ? 'http://127.0.0.1:5001/mi-pagina-pro/us-central1/multicanal' : 'https://us-central1-mi-pagina-pro.cloudfunctions.net/multicanal';

let group = '';
/** Los pedidos de `api` van a este grupo de canales. */
export const useGroup = (id) => { group = id; };

async function send(method, url, data, renew) {
  const who = auth.currentUser;
  // Una cuenta recién creada con correo recibe el nombre después que la sesión: se renueva para que el grupo lo vea.
  const token = who && await who.getIdTokenResult(renew).then((t) => (who.displayName && !t.claims.name ? who.getIdToken(true) : t.token));
  if (!token) throw new Error('Inicia sesión para usar Multicanal.');
  try { return await fetch(SERVER + url, { method, headers: { Authorization: `Bearer ${token}`, ...(data && { 'Content-Type': 'application/json' }) }, body: data && JSON.stringify(data) }); }
  catch { throw new Error(navigator.onLine === false ? 'No hay conexión. Revisa tu internet y vuelve a intentar.' : 'El servidor de Multicanal no responde. Vuelve a intentar en un momento.'); }
}

/** Lo que no pertenece a un grupo: mis grupos, invitaciones y el final de una conexión. */
export async function common(method, url, data) {
  let res = await send(method, url, data);
  if (res.status === 401) res = await send(method, url, data, true); // la sesión venció: se renueva una vez
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error ?? 'El servidor no respondió bien. Vuelve a intentar en un momento.'), { status: res.status, code: body.code });
  return body;
}
export const api = (method, url, data) => common(method, `/g/${group}${url}`, data);
