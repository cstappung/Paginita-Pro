/* Lo puro de la ficha de un juego (salon.js la pinta): de qué tabla sale el
   podio de un juego de un jugador, dónde está tu mejor marca y qué otros
   juegos se parecen. Sin DOM ni Firebase ni imports, para comprobarlo en
   Node (tests/ficha.test.cjs).

   Por qué existe: la ficha era la portada, el lema y «Jugar», y en el
   escritorio quedaba medio panel vacío. Lo que hace elegir un juego es ver
   quién manda en él, cuánto te falta a ti y, si no te convence, qué otro
   probar; todo eso ya estaba en lo que el salón lee al entrar
   (`leerPopularidad`), así que no cuesta otra consulta. */

/* El orden de las tablas del club (discord.js: `ordenSolo`): más puntos y,
   a igualdad, menos tiempo. Las que compiten por tiempo tienen los puntos
   fijos, así que el mismo orden les sirve. */
export const ordenFicha = (a, b) => (+b.puntos || 0) - (+a.puntos || 0) || (+a.tiempo || 0) - (+b.tiempo || 0) || String(a.uid).localeCompare(String(b.uid));

/* Las filas de una tabla `uid → fila`, ordenadas, sin las de quien
   `fuera(uid)` diga (los vetados). */
export function ordenaTabla(filas, fuera = () => false) {
  return Object.entries(filas || {})
    .filter(([uid, f]) => f && typeof f === "object" && !fuera(uid))
    .map(([uid, f]) => Object.assign({}, f, { uid }))
    .sort(ordenFicha);
}

/* Las tablas de un juego del club (las categorías de `soloRanks` que
   empiezan por su prefijo), de la más concurrida a la menos; a igualdad,
   por nombre, para que no baile de una visita a otra. */
export function tablasDe(solo, prefijo) {
  if (!prefijo) return [];
  return Object.entries(solo || {})
    .filter(([c]) => c.startsWith(prefijo))
    .map(([cat, filas]) => ({ cat, n: Object.keys(filas || {}).length }))
    .filter(t => t.n > 0)
    .sort((a, b) => b.n - a.n || a.cat.localeCompare(b.cat));
}

/* El podio de la ficha de un juego del club: la tabla con más gente (es la
   que la mayoría reconoce como «el» ranking del juego). `null` si nadie ha
   clasificado aún. */
export function podioSolo(solo, prefijo, uid, fuera) {
  const t = tablasDe(solo, prefijo)[0];
  if (!t) return null;
  const orden = ordenaTabla(solo[t.cat], fuera);
  if (!orden.length) return null;
  return { cat: t.cat, top: orden.slice(0, 3), total: orden.length, pos: uid ? orden.findIndex(f => f.uid === uid) + 1 : 0 };
}

/* Tu mejor marca en un juego del club: de todas sus tablas en las que
   estás, la de mejor puesto (a igualdad, la más concurrida, que vale más).
   `null` si no tienes ninguna. */
export function miMarcaSolo(solo, prefijo, uid, fuera) {
  if (!uid) return null;
  let mejor = null;
  for (const t of tablasDe(solo, prefijo)) {
    const orden = ordenaTabla(solo[t.cat], fuera);
    const i = orden.findIndex(f => f.uid === uid);
    if (i < 0) continue;
    const m = { cat: t.cat, pos: i + 1, total: orden.length, fila: orden[i] };
    if (!mejor || m.pos < mejor.pos || (m.pos === mejor.pos && m.total > mejor.total)) mejor = m;
  }
  return mejor;
}

/* Tu fila en un multijugador (`ranks/<juego>`), con tu puesto: la ordena
   quien llama (motor.js: `ordenaRanks`) y la pasa ya ordenada. */
export function miFilaMulti(orden, uid) {
  if (!uid || !orden) return null;
  const i = orden.findIndex(f => f.uid === uid);
  return i < 0 ? null : { pos: i + 1, total: orden.length, fila: orden[i] };
}

/* «Si te gusta este, prueba…»: `n` juegos parecidos. Pesa más el mismo
   género, después el mismo modo (uno solo / con otros) y, entre
   multijugador, el mismo tamaño de grupo (duelo o en grupo). El orden de
   `entradas` (ya por popularidad) desempata, así que a igualdad sale el
   más jugado. Nunca el mismo juego ni su práctica contra bots (está en la
   ficha, más arriba), nada «trabajando para usted» y, para un invitado,
   nada que le pida cuenta: no tendría cómo jugarlo. */
export function parecidos(e, entradas, { n = 3, puede = () => true } = {}) {
  if (!e) return [];
  const modo = x => x.modo === "multi" ? "multi" : "solo";
  const mismo = x => x.id === e.id || (x.juego && (x.juego === e.id || x.juego === e.juego)) || (e.practica && x.id === e.practica);
  return (entradas || [])
    .map((x, i) => ({ x, i }))
    .filter(({ x }) => x && !mismo(x) && x.tipo !== "sitio" && puede(x))
    .map(({ x, i }) => ({
      x, i,
      p: (e.genero && x.genero === e.genero ? 4 : 0) + (modo(x) === modo(e) ? 2 : 0) +
        (e.modo === "multi" && x.modo === "multi" && !!x.grupo === !!e.grupo ? 1 : 0)
    }))
    .sort((a, b) => b.p - a.p || a.i - b.i)
    .slice(0, n)
    .map(({ x }) => x);
}
