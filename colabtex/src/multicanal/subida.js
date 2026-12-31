/* La subida del archivo, directa del navegador al almacenamiento. */
import { api } from './api.js';

const TRIES = 6;
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

function send(url, body, headers, onProgress) {
  return new Promise((resolve) => {
    const x = new XMLHttpRequest();
    x.open('PUT', url);
    for (const [k, v] of Object.entries(headers)) x.setRequestHeader(k, v);
    x.upload.onprogress = (e) => onProgress?.(e.loaded);
    x.onload = () => resolve({ status: x.status, range: x.getResponseHeader('Range') });
    x.onerror = () => resolve({ status: 0 });
    x.send(body);
  });
}

/** Sube un archivo directo al almacenamiento. Si se corta, pregunta cuánto llegó y sigue desde ahí. Devuelve su identificador. */
export async function upload(file, kind, onProgress = () => {}) {
  const { fileId, url } = await api('POST', '/api/uploads', { kind, size: file.size, type: file.type });
  let from = 0;
  for (let failures = 0; ;) {
    const r = await send(url, from ? file.slice(from) : file, { 'Content-Range': `bytes ${from}-${file.size - 1}/${file.size}` }, (n) => onProgress(((from + n) / file.size) * 100));
    if (r.status === 200 || r.status === 201) return fileId;
    // Tras cualquier problema manda lo que diga el almacenamiento: a veces el navegador ya reintentó por su cuenta.
    for (;;) {
      if (++failures > TRIES) throw new Error('Se cortó la subida del archivo. Revisa tu internet y vuelve a intentar.');
      await wait(1000 * 2 ** Math.min(failures, 4));
      const s = await send(url, null, { 'Content-Range': `bytes */${file.size}` });
      if (s.status === 200 || s.status === 201) return fileId;
      if ([404, 410].includes(s.status)) throw new Error('La subida caducó. Vuelve a intentar.');
      if (s.status !== 308) continue;
      from = s.range ? Number(s.range.split('-')[1]) + 1 : 0;
      break;
    }
  }
}
