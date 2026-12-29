import { AsyncLocalStorage } from 'node:async_hooks';

/**
 * Lo que la app necesita de la nube: `db` (documentos), `files` (videos), `queue` (trabajos largos) y `auth` (quién llama).
 * En producción lo entrega firebase.js; en las pruebas, memoria.js. Así el resto no depende de Firebase.
 *
 * Cada grupo de canales vive aparte. `inGroup(id, fn)` fija el grupo y, dentro de `fn`, `cloud` antepone ese grupo a cada
 * documento y a cada archivo: el código de publicar, leer cifras o guardar claves no puede tocar los de otro grupo ni
 * olvidarse de decir cuál es (sin grupo, falla). Lo común a todos (quién está en qué grupo, invitaciones) va por `shared`.
 */
let base;
const current = new AsyncLocalStorage();
export const useCloud = (c) => { base = c; };
export const inGroup = (id, fn) => current.run(id, fn);
export function groupId() {
  const id = current.getStore();
  if (!id) throw new Error('Falta el grupo');
  return id;
}

const doc = (place) => `datos/${groupId()}/${place}`;
const file = (place) => `${groupId()}/${place}`;
const scoped = {
  db: {
    get: (place) => base.db.get(doc(place)),
    getAll: (places) => base.db.getAll(places.map(doc)),
    list: (collection, options) => base.db.list(doc(collection), options),
    set: (place, value) => base.db.set(doc(place), value),
    update: (place, fields) => base.db.update(doc(place), fields),
    del: (place) => base.db.del(doc(place)),
    change: (place, fn) => base.db.change(doc(place), fn),
  },
  files: {
    size: (place) => base.files.size(file(place)),
    download: (place, to) => base.files.download(file(place), to),
    remove: (place) => base.files.remove(file(place)),
    startUpload: (place, options) => base.files.startUpload(file(place), options),
    share: (from, place, options) => base.files.share(from, file(place), options),
    list: async () => { const start = file(''); return (await base.files.list(start)).map((f) => ({ ...f, path: f.path.slice(start.length) })); },
  },
  queue: { add: (task) => base.queue.add({ ...task, group: groupId() }) },
};
export const cloud = scoped;
export const shared = { get db() { return base.db; }, get files() { return base.files; }, get queue() { return base.queue; }, get auth() { return base.auth; } };
