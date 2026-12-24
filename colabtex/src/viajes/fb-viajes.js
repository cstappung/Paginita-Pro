"use strict";
/* ============================================================
   Viajes — capa de Firebase

   Nodos nuevos en Realtime Database (reglas en
   firebase/database.rules.json, que se publican A MANO en la consola):

     viajes/<tid>/
       meta        {nombre, emoji, moneda, desde, hasta, nota, presupuesto,
                    simplificar, archivado, token, creado, creadoPor,
                    tipo: "boleta" si es una boleta suelta (sin él, un viaje)}
       acceso/<uid>   {rol: "owner"|"miembro", via?, at}   quién puede ENTRAR
       personas/<pid> {nombre, uid?, color, pago?, at}      entre quiénes se reparte
       gastos/<gid>   el gasto o pago (forma en calc.js)
       comentarios/<gid>/<cid> {uid, nombre, texto, at}
       actividad/<aid> {uid, nombre, texto, tipo, gid?, at}  solo se agrega
       tasas/<MON>    tasa fija del viaje para esa moneda
     viajesTokens/<token>  {tid, nombre, emoji, por, at}    el enlace de invitación
     misViajes/<uid>/<tid> = at                            el índice de cada uno
     viajesRecibos/<tid>/<gid> = "data:image/jpeg;base64,…" la foto de la boleta

   `acceso` y `personas` son cosas distintas a propósito: en un viaje hay
   gente que nunca va a abrir la app (la abuela, el amigo sin Google) y
   aun así tiene que poder deber y pagar. Una persona puede no tener
   cuenta; cuando alguien entra con el enlace elige cuál de ellas es y
   la persona queda vinculada a su uid.

   La foto va aparte para que abrir un viaje no baje cien boletas.
   ============================================================ */
import { db } from "../firebase.js";
import { ref, get, set, update, push, remove, onValue, serverTimestamp, query, limitToLast } from "firebase/database";

export const COLORES = ["#0284c7", "#e11d48", "#16a34a", "#d97706", "#7c3aed", "#0d9488", "#db2777", "#4f46e5", "#ca8a04", "#059669", "#dc2626", "#2563eb", "#9333ea", "#ea580c"];

const nuevoId = ruta => push(ref(db, ruta)).key;

function tokenAleatorio() {
  const a = new Uint8Array(15);
  crypto.getRandomValues(a);
  return Array.from(a, b => "abcdefghijkmnpqrstuvwxyz23456789"[b % 32]).join("") + Date.now().toString(36).slice(-4);
}

/* ---------- mis viajes ---------- */
export function watchMisViajes(uid, cb) {
  return onValue(ref(db, `misViajes/${uid}`), s => cb(s.val() || {}, null), e => cb({}, e));
}

/* El viaje entero menos la actividad (que crece sin límite y se pide
   aparte, la última parte nada más) y las fotos. Una lectura del viaje
   completo sería más simple, pero con `actividad` dentro cada gasto
   guardado bajaba otra vez el historial entero a todos. */
export function watchViaje(tid, cb) {
  const partes = ["meta", "acceso", "personas", "gastos", "tasas"];
  const datos = {};
  let listos = 0, fallo = null;
  const offs = partes.map(p => onValue(ref(db, `viajes/${tid}/${p}`), s => {
    if (!(p in datos)) listos++;
    datos[p] = s.val();
    if (listos === partes.length) cb(Object.assign({}, datos), null);
  }, e => { if (!fallo) { fallo = e; cb(null, e); } }));
  return () => offs.forEach(o => o());
}

export function watchActividad(tid, cb, n = 150) {
  return onValue(query(ref(db, `viajes/${tid}/actividad`), limitToLast(n)), s => {
    const v = s.val() || {};
    cb(Object.entries(v).map(([id, x]) => Object.assign({ id }, x)).sort((a, b) => (b.at || 0) - (a.at || 0)));
  }, () => cb([]));
}

export function watchComentarios(tid, gid, cb) {
  return onValue(ref(db, `viajes/${tid}/comentarios/${gid}`), s => {
    const v = s.val() || {};
    cb(Object.entries(v).map(([id, x]) => Object.assign({ id }, x)).sort((a, b) => (a.at || 0) - (b.at || 0)));
  }, () => cb([]));
}

/* ---------- crear, editar, borrar el viaje ---------- */
export async function crearViaje(meta, user, nombres) {
  const tid = nuevoId("viajes");
  const personas = {};
  const yo = nuevoId(`viajes/${tid}/personas`);
  personas[yo] = { nombre: user.name.slice(0, 60), uid: user.uid, color: COLORES[0], at: Date.now() };
  nombres.forEach((n, i) => {
    personas[nuevoId(`viajes/${tid}/personas`)] = { nombre: n.slice(0, 60), color: COLORES[(i + 1) % COLORES.length], at: Date.now() + i + 1 };
  });
  await set(ref(db, `viajes/${tid}`), {
    meta: Object.assign({}, meta, { creado: Date.now(), creadoPor: user.uid, simplificar: true }),
    acceso: { [user.uid]: { rol: "owner", at: Date.now() } },
    personas
  });
  await set(ref(db, `misViajes/${user.uid}/${tid}`), Date.now());
  await actividad(tid, user, "creó el viaje", "viaje");
  return tid;
}

/* Una boleta suelta: un «viaje» con meta.tipo = "boleta" y un solo gasto,
   todo en una escritura (o queda entera o no queda). `personas` trae ids
   de mentira; `gasto(ids)` recibe el mapa a los de verdad. */
export async function crearBoleta(meta, user, personas, gasto, foto) {
  const tid = nuevoId("viajes"), gid = nuevoId(`viajes/${tid}/gastos`), ids = {}, ps = {};
  personas.forEach((p, i) => {
    ids[p.id] = nuevoId(`viajes/${tid}/personas`);
    ps[ids[p.id]] = { nombre: p.nombre.slice(0, 60), color: p.color, at: Date.now() + i };
    if (p.uid === user.uid) ps[ids[p.id]].uid = user.uid;
  });
  const g = gasto(ids);
  await set(ref(db, `viajes/${tid}`), {
    meta: Object.assign({}, meta, { tipo: "boleta", emoji: "🧾", creado: Date.now(), creadoPor: user.uid, simplificar: true }),
    acceso: { [user.uid]: { rol: "owner", at: Date.now() } }, personas: ps, gastos: { [gid]: g }
  });
  await set(ref(db, `misViajes/${user.uid}/${tid}`), Date.now());
  actividad(tid, user, `dividió la boleta «${g.desc}»`, "viaje", gid);
  /* La boleta ya está guardada: que falle la foto no la echa atrás. */
  let sinFoto = null;
  if (foto) await guardarRecibo(tid, gid, foto).catch(e => { sinFoto = e; });
  return { tid, gid, sinFoto };
}

export const guardarMeta = (tid, cambios) => {
  const u = {};
  for (const [k, v] of Object.entries(cambios)) u[`viajes/${tid}/meta/${k}`] = v === undefined ? null : v;
  return update(ref(db), u);
};

/* Todo de una vez (una actualización multi-ruta se evalúa contra el
   estado de ANTES, así que el permiso de dueño vale para todas). Las
   entradas de `misViajes` de los demás no se pueden tocar desde aquí:
   su lista las limpia sola al ver que el viaje ya no se puede leer. */
export function borrarViaje(tid, token, uid) {
  const u = { [`viajes/${tid}`]: null, [`viajesRecibos/${tid}`]: null, [`misViajes/${uid}/${tid}`]: null };
  if (token) u[`viajesTokens/${token}`] = null;
  return update(ref(db), u);
}

export const olvidarViaje = (uid, tid) => remove(ref(db, `misViajes/${uid}/${tid}`));

/* ---------- personas y acceso ---------- */
export async function agregarPersona(tid, datos) {
  const pid = nuevoId(`viajes/${tid}/personas`);
  await set(ref(db, `viajes/${tid}/personas/${pid}`), Object.assign({ at: Date.now() }, datos));
  return pid;
}
export const guardarPersona = (tid, pid, datos) => {
  const u = {};
  for (const [k, v] of Object.entries(datos)) u[`viajes/${tid}/personas/${pid}/${k}`] = v === undefined || v === "" ? null : v;
  return update(ref(db), u);
};
export const borrarPersona = (tid, pid) => remove(ref(db, `viajes/${tid}/personas/${pid}`));
export const vincularPersona = (tid, pid, uid) => set(ref(db, `viajes/${tid}/personas/${pid}/uid`), uid);
export const desvincularPersona = (tid, pid) => remove(ref(db, `viajes/${tid}/personas/${pid}/uid`));

export const cambiarRol = (tid, uid, rol) => set(ref(db, `viajes/${tid}/acceso/${uid}/rol`), rol);
export function quitarAcceso(tid, uid) {
  return update(ref(db), { [`viajes/${tid}/acceso/${uid}`]: null, [`misViajes/${uid}/${tid}`]: null });
}
export function salirDelViaje(tid, uid) {
  return update(ref(db), { [`viajes/${tid}/acceso/${uid}`]: null, [`misViajes/${uid}/${tid}`]: null });
}

/* ---------- invitación por enlace ---------- */
export async function crearInvitacion(tid, meta, user, anterior) {
  const token = tokenAleatorio();
  await set(ref(db, `viajesTokens/${token}`), {
    tid, nombre: (meta.nombre || "").slice(0, 80), emoji: (meta.emoji || "").slice(0, 16),
    por: (user.name || "").slice(0, 60), at: Date.now()
  });
  const u = { [`viajes/${tid}/meta/token`]: token };
  if (anterior) u[`viajesTokens/${anterior}`] = null;
  await update(ref(db), u);
  return token;
}
export function desactivarInvitacion(tid, token) {
  return update(ref(db), { [`viajesTokens/${token}`]: null, [`viajes/${tid}/meta/token`]: null });
}
export const leerInvitacion = token => get(ref(db, `viajesTokens/${token}`)).then(s => s.val());

export async function unirse(token, tid, user) {
  await set(ref(db, `viajes/${tid}/acceso/${user.uid}`), { rol: "miembro", via: token, at: Date.now() });
  await set(ref(db, `misViajes/${user.uid}/${tid}`), Date.now());
}
/* ¿Ya estoy dentro? Leer el viaje falla con PERMISSION_DENIED si no. */
export const soyMiembro = (tid, uid) => get(ref(db, `viajes/${tid}/acceso/${uid}`)).then(s => s.exists(), () => false);

/* ---------- gastos ---------- */
export function nuevoGastoId(tid) { return nuevoId(`viajes/${tid}/gastos`); }
export const guardarGasto = (tid, gid, g) => set(ref(db, `viajes/${tid}/gastos/${gid}`), g);
export function borrarGasto(tid, gid) {
  return update(ref(db), {
    [`viajes/${tid}/gastos/${gid}`]: null,
    [`viajes/${tid}/comentarios/${gid}`]: null,
    [`viajesRecibos/${tid}/${gid}`]: null
  });
}
/* Muchos de una vez (importar de Splitwise). */
export function guardarVarios(tid, gastos) {
  const u = {};
  for (const [gid, g] of Object.entries(gastos)) u[`viajes/${tid}/gastos/${gid}`] = g;
  return update(ref(db), u);
}

export const guardarTasa = (tid, cod, tasa) => set(ref(db, `viajes/${tid}/tasas/${cod}`), tasa > 0 ? tasa : null);

/* ---------- boletas ---------- */
export const leerRecibo = (tid, gid) => get(ref(db, `viajesRecibos/${tid}/${gid}`)).then(s => s.val());
export const guardarRecibo = (tid, gid, dataUrl) => set(ref(db, `viajesRecibos/${tid}/${gid}`), dataUrl || null);

/* ---------- comentarios y actividad ---------- */
export function comentar(tid, gid, user, texto) {
  const cid = nuevoId(`viajes/${tid}/comentarios/${gid}`);
  return set(ref(db, `viajes/${tid}/comentarios/${gid}/${cid}`), {
    uid: user.uid, nombre: user.name.slice(0, 60), texto: texto.slice(0, 1000), at: serverTimestamp()
  });
}
export const borrarComentario = (tid, gid, cid) => remove(ref(db, `viajes/${tid}/comentarios/${gid}/${cid}`));

/* La actividad nunca debe tumbar lo que la provocó: si falla, se calla. */
export function actividad(tid, user, texto, tipo, gid) {
  const aid = nuevoId(`viajes/${tid}/actividad`);
  const a = { uid: user.uid, nombre: user.name.slice(0, 60), texto: String(texto).slice(0, 300), tipo: tipo || "otro", at: serverTimestamp() };
  if (gid) a.gid = gid;
  return set(ref(db, `viajes/${tid}/actividad/${aid}`), a).catch(() => {});
}

/* Varias rutas de una vez (cambiar la moneda del viaje toca la tasa de
   cada gasto). Solo rutas dentro de viajes/<tid>. */
export const actualizar = u => update(ref(db), u);

/* ---------- conexión ---------- */
export function watchConexion(cb) {
  return onValue(ref(db, ".info/connected"), s => cb(s.val() === true));
}
