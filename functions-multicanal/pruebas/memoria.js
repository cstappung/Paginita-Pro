import http from 'node:http';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { merge } from '../src/firebase.js';
import { copyFile, mkdir, open, readFile, readdir, rm, stat } from 'node:fs/promises';

/**
 * Imita a Firebase dentro del computador, solo para probar. Es estricta a propósito: rechaza valores undefined, claves que la
 * base no admite y actualizar lo que no existe.
 */
export function memoryCloud({ dir, origin }) {
  const docs = new Map(); // ruta -> { value, version }
  let version = 0;
  const copy = (v) => (v === undefined ? undefined : structuredClone(v));
  const check = (place) => { const parts = place.split('/'); if (parts.some((p) => !p || /[.#$[\]]/.test(p))) throw new Error(`Ruta inválida: ${place}`); };
  const solid = (v, at = '') => {
    if (v === undefined) throw new Error(`undefined se perdería al guardar (${at})`);
    if (Array.isArray(v)) v.forEach((x, i) => solid(x, `${at}[${i}]`));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) solid(x, `${at}.${k}`);
    else if (typeof v === 'function') throw new Error('Valor inválido');
    return v;
  };
  const read = (place) => { check(place); return copy(docs.get(place)?.value) ?? null; };
  const put = (place, value) => { check(place); solid(value, place); docs.set(place, { value: copy(value), version: ++version }); };
  const pause = () => new Promise((ok) => setImmediate(ok));

  const files = new Map(); // dirección de subida -> { place, size, got }
  const local = (place) => path.join(dir, ...place.split('/'));
  const cloud = {
    docs,
    db: {
      get: async (place) => { await pause(); return read(place); },
      getAll: async (places) => { await pause(); return places.map(read); },
      async list(collection, { where, until, latest } = {}) {
        await pause();
        let rows = [...docs].filter(([k]) => k.startsWith(`${collection}/`) && !k.slice(collection.length + 1).includes('/')).map(([k, d]) => ({ ...copy(d.value), id: k.split('/').at(-1) }));
        if (where) rows = rows.filter((r) => r[where[0]] === where[1]);
        if (until) rows = rows.filter((r) => typeof r[until[0]] === 'number' && r[until[0]] <= until[1]);
        return latest ? rows.sort((a, b) => b[latest[0]] - a[latest[0]]).slice(0, latest[1]) : rows;
      },
      set: async (place, value) => { await pause(); put(place, value); },
      update: async (place, fields) => { await cloud.db.change(place, (row) => { if (!row) throw new Error(`No existe ${place}`); return merge(row, fields); }); },
      del: async (place) => { await pause(); check(place); for (const k of docs.keys()) if (k === place || k.startsWith(`${place}/`)) docs.delete(k); },
      /** Como la base de Firebase: primero llama a ciegas, y repite si alguien cambió el documento en medio. */
      async change(place, fn) {
        check(place);
        try { fn(null); } catch { /* a ciegas no cuenta */ }
        for (;;) {
          const version = docs.get(place)?.version;
          await pause();
          const before = read(place);
          const next = fn(read(place));
          await pause();
          if (docs.get(place)?.version !== version) continue;
          if (next === null) docs.delete(place); else if (next !== undefined) put(place, next);
          return { before, after: next === undefined ? before : copy(next) };
        }
      },
    },
    files: {
      size: (place) => stat(local(place)).then((s) => s.size, () => null),
      download: (place, to) => copyFile(local(place), to).then(() => true, () => false),
      remove: (place) => rm(local(place), { force: true }),
      startUpload: async (place, { size }) => { const id = randomUUID(); files.set(id, { place, size, got: 0 }); return `${origin()}/__subida/${id}`; },
      share: async (from, place, { name }) => { await mkdir(path.dirname(local(place)), { recursive: true }); await copyFile(from, local(place)); return `${origin()}/__archivo/${encodeURIComponent(place)}?name=${encodeURIComponent(name)}`; },
      list: async (prefix) => {
        const out = [];
        const walk = async (d) => { for (const f of await readdir(path.join(dir, d), { withFileTypes: true }).catch(() => [])) { const p = `${d}/${f.name}`; if (f.isDirectory()) await walk(p); else out.push({ path: p, created: (await stat(path.join(dir, p))).mtimeMs }); } };
        await walk(prefix.replace(/\/$/, ''));
        return out;
      },
    },
    queue: { tasks: [], work: null, add: async (task) => { cloud.queue.tasks.push(task); if (cloud.queue.work) setImmediate(() => cloud.queue.work(task).catch((e) => console.error(e))); } },
    auth: { isAdmin: async (id) => id === 'admin', check: async (token) => { try { return JSON.parse(Buffer.from(token, 'base64url')); } catch { return null; } } },
    /** Subida que se puede retomar, como la de Google Cloud Storage. `cut` corta la conexión después de esos bytes. */
    cut: 0,
    async upload(req, res) {
      const f = files.get(req.url.split('/').at(-1));
      if (!f) return res.writeHead(404).end();
      const range = req.headers['content-range'];
      const progress = () => res.writeHead(308, f.got ? { Range: `bytes=0-${f.got - 1}` } : {}).end();
      if (range?.startsWith('bytes */')) return f.got === f.size ? res.writeHead(200).end('{}') : progress();
      const from = range ? Number(range.match(/bytes (\d+)-/)[1]) : 0;
      if (from !== f.got) return res.writeHead(400).end();
      await mkdir(path.dirname(local(f.place)), { recursive: true });
      const h = await open(local(f.place), from ? 'r+' : 'w');
      try {
        for await (const chunk of req) {
          await h.write(chunk, 0, chunk.length, f.got);
          f.got += chunk.length;
          if (cloud.cut && f.got >= cloud.cut) { cloud.cut = 0; return res.destroy(); }
        }
      } catch { return; } finally { await h.close(); }
      return f.got === f.size ? res.writeHead(200, { 'Content-Type': 'application/json' }).end('{}') : progress();
    },
    async serve(req, res) {
      const url = new URL(req.url, origin());
      const data = await readFile(local(decodeURIComponent(url.pathname.split('/').at(-1)))).catch(() => null);
      if (!data) return res.writeHead(404).end();
      const part = req.headers.range?.match(/bytes=(\d+)-(\d*)/);
      if (!part) return res.writeHead(200, { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Length': data.length }).end(data);
      const to = part[2] ? Number(part[2]) : data.length - 1;
      res.writeHead(206, { 'Content-Type': 'video/mp4', 'Content-Range': `bytes ${part[1]}-${to}/${data.length}`, 'Content-Length': to - part[1] + 1 }).end(data.subarray(Number(part[1]), to + 1));
    },
  };
  return cloud;
}

/** Sirve la app y los archivos juntos. */
export function localServer({ cloud, app }) {
  return http.createServer((req, res) => (req.url.startsWith('/__subida/') ? cloud.upload(req, res) : req.url.startsWith('/__archivo/') ? cloud.serve(req, res) : app(req, res)));
}
