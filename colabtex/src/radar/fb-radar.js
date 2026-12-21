/* ============================================================
   Radar — capa de Firebase

   Nodos de Realtime Database (reglas en firebase/database.rules.json):

     radar/estado        lo escribe SOLO el proceso automático
                         (.github/workflows/radar-datos.yml, con la cuenta
                         de servicio): {fase, mensaje, inicio, fin, version,
                         generado, avisos, portales, ultimas[]}
     radar/pedido        {uid, at}: alguien pidió una actualización. Lo
                         escribe cualquiera con sesión, como mucho cada 10 min
     radarUsuarios/<uid>/
       favs/<clave>      {id, at, desde, nota?, estado?, precio?, mon?}
                         las propiedades que sigue: estado = interesa |
                         visitar | visitada | descartada; precio/mon = el
                         precio al guardarla (para decir cuánto bajó)
       recientes/<clave> at                       las últimas que abrió (≤ 12)
       filtros           JSON de sus filtros: lo siguen a otro equipo
       alertas/<aid>     {nombre, filtros (JSON), desde, news, drops, at}
       leidos/<clave>    true                     novedades ya vistas
       leidoHasta        "AAAA-MM-DD"             todo lo anterior, leído

   Storage radar/semilla/<uid>/semilla.zip: el zip original de la app (con
   data/), lo sube un admin desde la puerta de radar.html; nube.py lo usa
   solo si no hay estado guardado y <uid> está en admins/.

   Storage radar/navegador/<uid>/<ms>.json.gz: una página de Portal
   Inmobiliario que una admin mandó con el marcador «Enviar al Radar»
   (envios.js); nube.py la junta y la borra (radar/motor/navegador.py).

   Los avisos NO están en la base: son ~34 MB que viven en Storage,
   en radar/datos/<version>/<nombre>.json (subidos con gzip). Solo se
   leen con sesión; nadie los escribe desde la web.
   ============================================================ */
import { db, storage } from "../firebase.js";
import { ref, get, set, update, remove, onValue, push, serverTimestamp } from "firebase/database";
import { ref as sRef, getBytes, uploadBytes, uploadBytesResumable } from "firebase/storage";
import { clave } from "./eventos.js";

const u = (uid, resto = "") => ref(db, `radarUsuarios/${uid}${resto ? "/" + resto : ""}`);

export function escucharEstado(cb) {
  return onValue(ref(db, "radar/estado"), (s) => cb(s.val()), (e) => cb(null, e));
}
export function escucharPedido(cb) {
  return onValue(ref(db, "radar/pedido"), (s) => cb(s.val()), () => cb(null));
}
export function pedirActualizacion(uid) {
  return set(ref(db, "radar/pedido"), { uid, at: serverTimestamp() });
}

/* ---------- admins: subir el paquete original (la «semilla») ---------- */
export const esAdmin = (uid) => get(ref(db, `admins/${uid}`)).then((s) => s.val() === true, () => false);
/** Sube el zip a radar/semilla/<uid>/semilla.zip (reglas: solo su carpeta; nube.py usa solo los de admins).
 *  onAvance(0..1). Devuelve la tarea de subida (se puede cancelar). */
export function subirSemilla(uid, archivo, onAvance) {
  const t = uploadBytesResumable(sRef(storage, `radar/semilla/${uid}/semilla.zip`), archivo, { contentType: "application/zip" });
  t.on("state_changed", (s) => onAvance?.(s.totalBytes ? s.bytesTransferred / s.totalBytes : 0));
  return t;
}

/** Una página enviada con el marcador (envios.js): radar/navegador/<uid>/<ms>.json.gz */
export function subirEnvio(uid, nombre, bytes) {
  return uploadBytes(sRef(storage, `radar/navegador/${uid}/${nombre}`), bytes, { contentType: "application/gzip" });
}

/* ---------- lo de cada cuenta ---------- */
export async function leerMio(uid) {
  const s = await get(u(uid));
  const v = s.val() || {};
  return { favs: v.favs || {}, alertas: v.alertas || {}, leidos: v.leidos || {}, leidoHasta: v.leidoHasta || "", recientes: v.recientes || {}, filtros: v.filtros || "" };
}
export function guardarFav(uid, id, desde, extra = {}) {
  return set(u(uid, `favs/${clave(id)}`), { id, at: serverTimestamp(), desde, ...extra });
}
export function guardarEstadoFav(uid, id, estado) {
  return set(u(uid, `favs/${clave(id)}/estado`), estado || null);
}
export function guardarRecientes(uid, recientes) {
  return set(u(uid, "recientes"), recientes);
}
export function guardarFiltros(uid, json) {
  return set(u(uid, "filtros"), json.slice(0, 8000));
}
export function quitarFav(uid, id) {
  return remove(u(uid, `favs/${clave(id)}`));
}
export function guardarNota(uid, id, nota) {
  const t = String(nota || "").slice(0, 2000);
  return t ? set(u(uid, `favs/${clave(id)}/nota`), t) : remove(u(uid, `favs/${clave(id)}/nota`));
}
export async function crearAlerta(uid, a) {
  const r = push(u(uid, "alertas"));
  await set(r, { ...a, at: serverTimestamp() });
  return r.key;
}
export function cambiarAlerta(uid, aid, cambios) {
  return update(u(uid, `alertas/${aid}`), cambios);
}
export function borrarAlerta(uid, aid) {
  return remove(u(uid, `alertas/${aid}`));
}
export function marcarLeidos(uid, ids) {
  const up = {};
  for (const id of ids.slice(0, 200)) up[`leidos/${id}`] = true;
  return update(u(uid), up);
}
/* «Marcar todo como leído»: una fecha en vez de cientos de claves. */
export function leerTodo(uid, hasta) {
  return update(u(uid), { leidoHasta: hasta, leidos: null });
}

/* ---------- los datos publicados ----------
   Se guardan en la caché del navegador por versión: la segunda visita no
   baja nada mientras no haya datos nuevos. */
const CACHE = "radar-datos";
export async function leerArchivo(version, nombre) {
  const url = `/__radar/${version}/${nombre}.json`;
  let cache = null;
  try { cache = await caches.open(CACHE); } catch { /* sin Cache API (http o modo privado) */ }
  if (cache) {
    const r = await cache.match(url);
    if (r) return r.json();
  }
  const buf = await getBytes(sRef(storage, `radar/datos/${version}/${nombre}.json`));
  const texto = new TextDecoder().decode(buf);
  if (cache) cache.put(url, new Response(texto, { headers: { "Content-Type": "application/json" } })).catch(() => {});
  return JSON.parse(texto);
}
/* Borra de la caché las versiones viejas. */
export async function limpiarCache(version) {
  try {
    const cache = await caches.open(CACHE);
    for (const req of await cache.keys()) if (!new URL(req.url).pathname.startsWith(`/__radar/${version}/`)) cache.delete(req);
  } catch { /* */ }
}
