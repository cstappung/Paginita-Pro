/*
 * «Tus juegos»: la fila de arriba del salón con lo último que jugaste y lo
 * que marcaste con ⭐. Aquí solo la aritmética, sin DOM ni Firebase, para
 * poder probarla desde Node (`tests/tus-juegos.test.cjs`).
 *
 * Los datos son `{fav: {id: hora}, rec: {id: hora}}`, con el id de la
 * entrada del salón (`entradasSalon`: la clave del juego multijugador, o el
 * id de la fila de `SOLOS`) y la hora en milisegundos. Con cuenta viven en
 * `users/<uid>/tusJuegos` (nodo del dueño, sin reglas nuevas, como el
 * castigo); como invitado, en `localStorage` (`jg.tusJuegos`) de este
 * aparato. Al iniciar sesión lo del aparato se suma a la cuenta (`junta`).
 *
 * Son mapas y no listas porque así dos pestañas que escriben a la vez se
 * pisan solo en la misma entrada, y `limpia` deja siempre las más nuevas
 * dentro del tope: lo que llega de la base o del almacenamiento lo pudo
 * escribir cualquiera, así que nada se pinta sin pasar por aquí.
 */

export const MAX_RECIENTES = 12;
export const MAX_FAVORITOS = 24;
export const GUARDA_TUS_JUEGOS = "jg.tusJuegos";

const ID = /^[a-z0-9][a-z0-9_-]{0,39}$/;
const valida = (id, at) => typeof id === "string" && ID.test(id) && typeof at === "number" && isFinite(at) && at > 0;

/* Las `max` entradas válidas más nuevas de un mapa. */
function poda(m, max) {
  if (!m || typeof m !== "object") return {};
  const l = Object.keys(m).filter(id => valida(id, m[id])).sort((a, b) => m[b] - m[a] || (a < b ? -1 : 1)).slice(0, max);
  return Object.fromEntries(l.map(id => [id, m[id]]));
}

export function limpia(v) {
  return { fav: poda(v && v.fav, MAX_FAVORITOS), rec: poda(v && v.rec, MAX_RECIENTES) };
}

export const esFavorito = (v, id) => !!(v && v.fav && valida(id, v.fav[id]));

/* Jugaste a `id` ahora. */
export function anotaJugado(v, id, ahora) {
  const d = limpia(v);
  if (!valida(id, ahora)) return d;
  d.rec[id] = ahora;
  return limpia(d);
}

/* Marca o desmarca ⭐. Lo que se marca entra primero en la fila. `si`
   (opcional) dice cómo tiene que quedar: así, repetida dentro de una
   transacción con el valor del servidor, deja lo que se vio en pantalla
   en vez de volver a dar la vuelta. */
export function alternaFavorito(v, id, ahora, si = !esFavorito(v, id)) {
  const d = limpia(v);
  if (!ID.test(String(id))) return d;
  if (!si) delete d.fav[id];
  else if (!d.fav[id] && valida(id, ahora)) d.fav[id] = ahora;
  return limpia(d);
}

/* Lo del aparato (jugado como invitado) más lo de la cuenta: de cada
   entrada, la hora más nueva. Un favorito quitado en otro aparato vuelve si
   este lo tenía; es el precio de no guardar borrados, y es el caso raro. */
export function junta(a, b) {
  const x = limpia(a), y = limpia(b), out = { fav: {}, rec: {} };
  for (const k of ["fav", "rec"]) for (const m of [x[k], y[k]]) for (const id in m) out[k][id] = Math.max(out[k][id] || 0, m[id]);
  return limpia(out);
}

/* Lo que pinta la fila: primero los favoritos (el último marcado delante),
   después lo jugado que no es favorito, del más reciente al más antiguo.
   `entradas` es la lista del salón; lo que no está en ella (un juego que se
   quitó, uno de los amigos de BT3 que ya no se ve) no sale. */
export function filaTusJuegos(v, entradas, max = MAX_RECIENTES) {
  const d = limpia(v), por = new Map((entradas || []).map(e => [e.id, e]));
  const favs = Object.keys(d.fav).filter(id => por.has(id)).sort((a, b) => d.fav[b] - d.fav[a]);
  const recs = Object.keys(d.rec).filter(id => por.has(id) && !d.fav[id]).sort((a, b) => d.rec[b] - d.rec[a]);
  return [
    ...favs.map(id => ({ e: por.get(id), fav: true, at: d.rec[id] || 0 })),
    ...recs.map(id => ({ e: por.get(id), fav: false, at: d.rec[id] }))
  ].slice(0, max);
}

/* Qué entrada del salón abre una ruta: `#solo/bbtan` → la fila de `SOLOS`
   con esa ruta, `#prokingdoms`, `#cartas/retos`, o la página propia de una
   práctica contra bots (`juegos/clue/index.html`, su `url`). Las salas no
   pasan por aquí: se anotan con el juego de la partida al entrar. */
export function idDeRuta(ruta, solos) {
  const r = String(ruta || "");
  if (!r || r === "#") return "";
  const e = (solos || []).find(s => s.ruta === r || s.url === r);
  return e ? e.id : "";
}
