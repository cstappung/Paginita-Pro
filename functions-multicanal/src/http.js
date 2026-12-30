/** Error con un mensaje que se puede mostrar tal cual a la persona. */
export class AppError extends Error {
  constructor(message, status = 400, code) { super(message); this.status = status; this.code = code; }
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Llama a una API externa y devuelve su JSON; los errores salen como AppError. */
export async function call(service, url, options = {}) {
  let res;
  try { res = await fetch(url, options); } catch { throw new AppError(`No hubo respuesta de ${service}. Revisa tu conexión a internet.`, 502, 'network'); }
  const text = await res.text();
  let body = {};
  try { body = text ? JSON.parse(text) : {}; } catch { /* respuesta que no es JSON */ }
  const err = body.error;
  const code = typeof err === 'string' ? err : err?.code;
  if (!res.ok || (err && code !== 'ok')) {
    // Meta explica mejor en `error_user_msg`, y su servidor de subidas pone el motivo en `debug_info`.
    const detail = body.error_description || err?.error_user_msg || err?.message || body.debug_info?.message || (typeof err === 'string' ? err : '') || `código ${res.status}`;
    throw Object.assign(new AppError(`${service}: ${detail}`, 502, code ?? res.status), { http: res.status });
  }
  return body;
}

export const form = (data) => ({
  method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(data).toString(),
});
export const json = (token, data) => ({
  method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify(data ?? {}),
});
export const bearer = (token) => ({ headers: { Authorization: `Bearer ${token}` } });
export const qs = (url, params) => `${url}?${new URLSearchParams(params)}`;
