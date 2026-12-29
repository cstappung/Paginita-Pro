import { randomUUID } from 'node:crypto';
import { rm } from 'node:fs/promises';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getDatabase } from 'firebase-admin/database';
import { getFunctions } from 'firebase-admin/functions';
import { getStorage } from 'firebase-admin/storage';

const missing = (e) => { if (e.code === 404) return null; throw e; };
const ROOT = 'multicanal'; // nodo de la base y carpeta de Storage; las reglas los cierran a la web
const INDEXED = ['sort', 'file_id', 'at']; // copias fuera del texto para poder buscar (ver .indexOn en las reglas)

/**
 * Cada documento se guarda como texto JSON: la base de Firebase borra los null y las listas vacías, y así vuelve igual.
 */
const pack = (value) => ({ j: JSON.stringify(value), ...Object.fromEntries(INDEXED.filter((k) => ['string', 'number'].includes(typeof value[k])).map((k) => [k, value[k]])) });
const unpack = (row) => (row?.j ? JSON.parse(row.j) : null);

/** Cambia campos sueltos; 'targets.t0.status' entra en el objeto. */
export function merge(value, fields) {
  for (const [k, v] of Object.entries(fields)) {
    const keys = k.split('.');
    let at = value;
    for (const key of keys.slice(0, -1)) at = at[key] ??= {};
    at[keys.at(-1)] = v;
  }
  return value;
}

export function firebaseCloud({ region, databaseURL, storageBucket, worker }) {
  initializeApp({ databaseURL, storageBucket });
  const ref = (place) => getDatabase().ref(`${ROOT}/${place}`);
  const bucket = () => getStorage().bucket();
  const at = (place) => bucket().file(`${ROOT}/${place}`);
  const get = async (place) => unpack((await ref(place).get()).val());

  /**
   * Lee y escribe un documento sin que otro se meta en medio. `fn(actual)` devuelve el nuevo, null para borrarlo o undefined
   * para dejarlo igual. Firebase puede llamarla más de una vez, la primera a ciegas (con null): no debe tener efectos.
   */
  async function change(place, fn) {
    let out;
    await ref(place).transaction((row) => {
      out = { before: unpack(row) };
      let next;
      try { next = fn(unpack(row)); } catch (e) { out.error = e; }
      out.after = next === undefined ? out.before : next;
      return next === undefined ? row : next && pack(next); // devolver lo mismo obliga a comprobarlo con el servidor
    }, undefined, false);
    if (out.error) throw out.error;
    return out;
  }

  return {
    db: {
      get, change,
      getAll: (places) => Promise.all(places.map(get)),
      async list(collection, { where, until, latest } = {}) {
        let q = ref(collection);
        if (where) q = q.orderByChild(where[0]).equalTo(where[1]);
        if (until) q = q.orderByChild(until[0]).endAt(until[1]);
        if (latest) q = q.orderByChild(latest[0]).limitToLast(latest[1]);
        const rows = [];
        (await q.get()).forEach((s) => { const v = unpack(s.val()); if (v) rows.push({ ...v, id: s.key }); });
        return latest ? rows.reverse() : rows;
      },
      set: (place, value) => ref(place).set(pack(value)),
      update: async (place, fields) => { await change(place, (row) => { if (!row) throw new Error(`No existe ${place}`); return merge(row, fields); }); },
      del: (place) => ref(place).remove(), // un documento o una rama entera
    },
    files: {
      size: (place) => at(place).getMetadata().then(([m]) => Number(m.size), missing),
      download: (place, to) => at(place).download({ destination: to }).then(() => true, async (e) => { await rm(to, { force: true }); return missing(e); }),
      remove: (place) => at(place).delete({ ignoreNotFound: true }),
      /** El navegador sube directo a esta dirección, que solo sirve para este archivo y para ese tamaño exacto. */
      startUpload: async (place, { mime, size, origin }) => (await at(place).createResumableUpload({ origin, metadata: { contentType: mime, contentLength: size } }))[0],
      /** Enlace que nadie puede adivinar; el archivo se borra al día siguiente. */
      async share(from, place, { mime, name }) {
        const token = randomUUID();
        const destination = `${ROOT}/${place}`;
        await bucket().upload(from, { destination, metadata: { contentType: mime, cacheControl: 'private, no-store', contentDisposition: `attachment; filename*=UTF-8''${encodeURIComponent(name)}`, metadata: { firebaseStorageDownloadTokens: token } } });
        const local = process.env.FIREBASE_STORAGE_EMULATOR_HOST;
        return `${local ? `http://${local}` : 'https://firebasestorage.googleapis.com'}/v0/b/${bucket().name}/o/${encodeURIComponent(destination)}?alt=media&token=${token}`;
      },
      list: async (prefix) => (await bucket().getFiles({ prefix: `${ROOT}/${prefix}` }))[0].map((f) => ({ path: f.name.slice(ROOT.length + 1), created: Date.parse(f.metadata.timeCreated) })),
    },
    queue: { add: (task) => getFunctions().taskQueue(`locations/${region}/functions/${worker}`).enqueue(task, { dispatchDeadlineSeconds: 1800 }) },
    auth: {
      /** Quien administra el sitio: la misma lista del panel de Juegos. */
      isAdmin: async (id) => (await getDatabase().ref(`admins/${id}`).get()).val() === true,
      /** La sesión de Paginita Pro. Sin cuenta (invitado de Juegos) no se entra. */
      check: (token) => getAuth().verifyIdToken(token).then((u) => (u.firebase?.sign_in_provider === 'anonymous' ? null : { id: u.uid, name: u.name ?? '', photo: u.picture ?? '' }), () => null),
    },
  };
}
