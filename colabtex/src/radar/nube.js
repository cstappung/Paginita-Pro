/* ============================================================
   Radar — lo que en la app original respondía el servidor (/api/…),
   ahora con la cuenta de cada persona en Firebase.

   estatico.js intercepta fetch("/api/…"): los datos (avisos, fichas,
   capas) los lee de Storage con `leer`, y lo de cada cuenta (favoritos,
   notas, alertas) pasa por las `rutas` de este archivo.
   ============================================================ */
import * as fb from "./fb-radar.js";
import { calcularEventos, clave, desclave } from "./eventos.js";
import { state, DEFAULT_FILTERS } from "./state.js";
import { applyFilters } from "./filters.js";

let uid = null;
let mio = { favs: {}, alertas: {}, leidos: {}, leidoHasta: "", recientes: {}, filtros: "" };
let version = null;
let historial = null;

const hoy = () => (state.data?.generated_at || new Date().toISOString()).slice(0, 10);

export function ponerCuenta(nuevoUid, datos) {
  uid = nuevoUid;
  mio = datos;
}
export function ponerVersion(v) { version = v; historial = null; }
export const leer = (nombre) => {
  if (!version) return Promise.reject(new Error("Todavía no hay datos publicados"));
  return fb.leerArchivo(version, nombre);
};

/* ---------- favoritos y notas ---------- */
export const favIds = () => Object.values(mio.favs).map((f) => f.id);
export const notaDe = (id) => Object.values(mio.favs).find((f) => f.id === id)?.nota || "";
export async function guardarNota(id, texto) {
  const f = Object.values(mio.favs).find((x) => x.id === id);
  if (!f) return;
  f.nota = texto.slice(0, 2000) || undefined;
  await fb.guardarNota(uid, id, texto);
}

async function favs({ add = [], remove = [] }) {
  for (const id of add) {
    if (!favIds().includes(id)) {
      const desde = hoy();
      const l = state.byId.get(id);
      const extra = { estado: "interesa" };
      if (l && l.cur && (l.cur === "UF" ? l.price_uf : l.price_clp) > 0) Object.assign(extra, { precio: l.cur === "UF" ? l.price_uf : l.price_clp, mon: l.cur });
      mio.favs[clave(id)] = { id, desde, ...extra };
      await fb.guardarFav(uid, id, desde, extra);
    }
  }
  for (const id of remove) {
    for (const [k, f] of Object.entries(mio.favs)) if (f.id === id) delete mio.favs[k];
    await fb.quitarFav(uid, id);
  }
  return { favs: favIds() };
}

export const favDe = (id) => Object.values(mio.favs).find((f) => f.id === id) || null;
export const misFavs = () => Object.values(mio.favs);
export async function ponerEstado(id, estado) {
  const f = favDe(id);
  if (!f) return;
  f.estado = estado;
  await fb.guardarEstadoFav(uid, id, estado);
}

/* ---------- vistas hace poco ---------- */
const MAX_RECIENTES = 12;
export const recientes = () => Object.entries(mio.recientes || {}).sort((a, b) => b[1] - a[1]).map(([k]) => desclave(k));
export function anotarReciente(id) {
  if (!uid) return;
  const r = { ...(mio.recientes || {}), [clave(id)]: Date.now() };
  mio.recientes = Object.fromEntries(Object.entries(r).sort((a, b) => b[1] - a[1]).slice(0, MAX_RECIENTES));
  fb.guardarRecientes(uid, mio.recientes).catch(() => {});
}

/* ---------- los filtros siguen a la persona (otro computador, el celular) ---------- */
export const filtrosGuardados = () => { try { return mio.filtros ? JSON.parse(mio.filtros) : null; } catch { return null; } };
let tFiltros = 0;
export function guardarFiltrosCuenta(f) {
  if (!uid) return;
  const json = JSON.stringify(f);
  if (json === mio.filtros) return;
  mio.filtros = json;
  clearTimeout(tFiltros);
  tFiltros = setTimeout(() => fb.guardarFiltros(uid, json).catch(() => {}), 1500);
}

/* ---------- alertas ---------- */
const watchable = (f) => ({ ...DEFAULT_FILTERS(), ...f, onlyFav: false, onlyNew: false });
const parse = (s) => { try { return JSON.parse(s); } catch { return {}; } };

/** Aviso vigente para un id guardado (puede haberse fusionado con el mismo inmueble en otro portal) */
export function vigente(id) {
  if (state.byId.has(id)) return state.byId.get(id);
  for (const l of state.all) if ((l.also || []).some((a) => a.id === id)) return l;
  return null;
}

export async function alertas() {
  if (!historial) {
    try { historial = (await leer("fichas")).historial || {}; } catch { historial = {}; }
  }
  const lista = Object.entries(mio.alertas).map(([id, a]) => ({
    id, name: a.nombre, filters: parse(a.filtros), news: a.news !== false, drops: a.drops !== false, desde: a.desde || "",
  }));
  const events = state.data ? calcularEventos({
    alertas: lista.map((a) => ({ ...a, lista: applyFilters(watchable(a.filters), false) })),
    favs: Object.values(mio.favs).map((f) => ({ id: f.id, desde: f.desde || "", aviso: vigente(f.id) })),
    historial, leidos: new Set(Object.keys(mio.leidos || {})), leidoHasta: mio.leidoHasta,
  }) : [];
  const unread = events.filter((e) => !e.read).length;
  const last = events.find((e) => !e.read);
  return { alerts: lista, events, unread, last_id: last ? Date.parse(last.at) || 1 : 0 };
}

async function nuevaAlerta({ name, filters }) {
  const a = { nombre: String(name).slice(0, 80), filtros: JSON.stringify(filters).slice(0, 8000), desde: hoy(), news: true, drops: true };
  const id = await fb.crearAlerta(uid, a);
  mio.alertas[id] = a;
  return { id, matches: applyFilters(watchable(filters), false).length };
}

async function cambiarAlerta(id, metodo, cambios) {
  if (!mio.alertas[id]) throw new Error("Esa alerta ya no existe");
  if (metodo === "DELETE") {
    delete mio.alertas[id];
    await fb.borrarAlerta(uid, id);
    return { ok: true };
  }
  const c = {};
  if ("name" in cambios) c.nombre = String(cambios.name).slice(0, 80);
  if ("news" in cambios) c.news = !!cambios.news;
  if ("drops" in cambios) c.drops = !!cambios.drops;
  Object.assign(mio.alertas[id], c);
  await fb.cambiarAlerta(uid, id, c);
  return { ok: true };
}

async function leidas({ ids } = {}) {
  if (ids && ids.length) {
    for (const i of ids) (mio.leidos ||= {})[i] = true;
    await fb.marcarLeidos(uid, ids);
  } else {
    mio.leidos = {};
    mio.leidoHasta = hoy();
    await fb.leerTodo(uid, mio.leidoHasta);
  }
  const a = await alertas();
  return { unread: a.unread, last_id: a.last_id };
}

/* Favoritos que ya no están en los datos publicados. */
function gone({ ids = [] }) {
  return { gone: ids.filter((id) => !vigente(id)).map((id) => ({ id, title: "Propiedad guardada", comuna: "" })) };
}

/** Lo que estatico.js no sabe responder. */
export async function rutas(url, opts = {}) {
  const m = /^\/api\/([a-z]+)(?:\/([^?]*))?/.exec(String(url));
  const metodo = (opts.method || "GET").toUpperCase();
  const body = opts.body ? JSON.parse(opts.body) : {};
  if (!uid) throw new Error("Inicia sesión para guardar");
  if (m[1] === "favs") return favs(body);
  if (m[1] === "gone") return gone(body);
  if (m[1] === "alerts") {
    if (!m[2]) return metodo === "POST" ? nuevaAlerta(body) : alertas();
    if (m[2] === "read") return leidas(body);
    return cambiarAlerta(desclave(m[2]), metodo, body);
  }
  throw new Error("No disponible en esta versión");
}
