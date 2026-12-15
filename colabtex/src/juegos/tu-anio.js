/* «Tu año en Paginita»: el resumen del año de cada jugador, en láminas
   como un cuento (juegos/tu-anio-vista.js las pinta y pone la música).
   Puro y sin imports: recibe lo que ya calculan el perfil y las monedas
   (`est` = estadisticas(uid, datos), `mon` = monedasDe(uid, datos)) y lo
   que se sabe de cada juego (`info(j)` = {nombre, genero, color, icono}),
   así que se prueba en Node con datos inventados (tests/tu-anio.test.cjs).

   Los nodos no guardan fechas por partida (`ranks` y `clubJugadas` solo
   llevan totales), así que el «año» es todo lo jugado: el sitio nació en
   2026 y no hay años anteriores que separar. Para 2027 habrá que guardar
   una foto de los totales al cerrar 2026 y restarla (ver la nota en
   docs/claude/juegos/tu-anio.md). */

/* Cuándo se ofrece: desde el 15 de diciembre hasta el 31 de enero, hora de
   Chile (UTC−3 en verano). Fuera de eso la ruta sigue abriendo, pero el
   salón no lo anuncia. */
export const DESDE = Date.UTC(2026, 11, 15, 3);
export const HASTA = Date.UTC(2027, 1, 1, 3);
export const enTemporada = ahora => ahora >= DESDE && ahora < HASTA;
/* El año que se resume: el de la fecha en Chile, salvo en enero, que
   todavía cuenta el que terminó. */
export function anioDe(ahora) {
  const d = new Date(ahora - 3 * 3600e3);
  return d.getUTCMonth() === 0 ? d.getUTCFullYear() - 1 : d.getUTCFullYear();
}

const num = x => (Number.isFinite(+x) && +x > 0 ? +x : 0);

/* Partidas de cada juego de una cuenta: las de sala (`ranks`) y las del
   club (`clubJugadas`), con la clave de juego tal como la usa el salón. */
export function partidasPorJuego(uid, d) {
  const p = {};
  for (const [j, filas] of Object.entries((d && d.ranks) || {})) {
    const n = num(filas && filas[uid] && filas[uid].jugadas);
    if (n) p[j] = (p[j] || 0) + n;
  }
  for (const [j, x] of Object.entries(((d && d.clubJugadas) || {})[uid] || {})) {
    const n = Math.floor(num(x && x.total));
    if (n) p[j] = (p[j] || 0) + n;
  }
  return p;
}
const suma = o => Object.values(o).reduce((a, b) => a + b, 0);

/* Qué parte de los jugadores jugó menos que tú (0–100), entre todos los
   que jugaron al menos una partida. */
export function percentil(uid, d) {
  const todos = new Set();
  for (const filas of Object.values((d && d.ranks) || {})) for (const u of Object.keys(filas || {})) todos.add(u);
  for (const u of Object.keys((d && d.clubJugadas) || {})) todos.add(u);
  const mio = suma(partidasPorJuego(uid, d));
  let menos = 0, n = 0;
  for (const u of todos) {
    const t = u === uid ? mio : suma(partidasPorJuego(u, d));
    if (!t) continue;
    n++;
    if (t < mio) menos++;
  }
  return n > 1 ? Math.round(menos * 100 / (n - 1)) : 100;
}

/* La personalidad del año, por el género de lo que más jugaste. */
export const PERSONALIDADES = {
  veloz: { t: "Relámpago", i: "⚡", d: "Reflejos de otro planeta: lo tuyo es la velocidad y el récord por un pelo." },
  cerebro: { t: "Cerebrito", i: "🧠", d: "Piensas tres jugadas adelante. Los puzles te tienen miedo a ti." },
  mesa: { t: "Tahúr de mesa", i: "🃏", d: "Cartas, dados y tableros: la mesa es tu casa y el farol tu idioma." },
  fiesta: { t: "Alma de la fiesta", i: "🎉", d: "Donde hay una sala llena y risas, ahí estás tú." },
  rival: { t: "Competidor nato", i: "🥊", d: "Carreras, goles y combates: si hay rival, hay ganas." },
  explorador: { t: "Trotamundos", i: "🧭", d: "Probaste de todo. No hay juego en Paginita que no conozcas." }
};
const FAMILIA = {
  Reflejos: "veloz", Arcade: "veloz", Runner: "veloz", Ritmo: "veloz", Acción: "veloz", Teclado: "veloz",
  Puzzle: "cerebro", Puzle: "cerebro", Lógica: "cerebro", Estrategia: "cerebro", Cálculo: "cerebro", Palabras: "cerebro",
  Adivinanza: "cerebro", Deducción: "cerebro", Roguelike: "cerebro", Reinos: "cerebro",
  Cartas: "mesa", Dados: "mesa", Faroleo: "mesa", Tablero: "mesa", "Cartas de fútbol": "mesa",
  Fiesta: "fiesta", Búsqueda: "fiesta",
  Deporte: "rival", Carreras: "rival", Física: "rival", Artillería: "rival", Pelea: "rival", Combate: "rival", Pokémon: "rival"
};
export function personalidad(porJuego, info) {
  const juegos = Object.keys(porJuego);
  if (juegos.length >= 10) return Object.assign({ k: "explorador" }, PERSONALIDADES.explorador);
  const peso = {};
  for (const [j, n] of Object.entries(porJuego)) {
    const f = FAMILIA[(info(j) || {}).genero];
    if (f) peso[f] = (peso[f] || 0) + n;
  }
  const k = Object.keys(peso).sort((a, b) => peso[b] - peso[a] || a.localeCompare(b))[0] || "explorador";
  return Object.assign({ k }, PERSONALIDADES[k]);
}

/* El resumen entero: una lista de láminas, cada una solo si hay algo que
   contar. `ctx` = {uid, datos, est, mon, info, categoria, nombre, ahora}. */
export function resumenAnio(ctx) {
  const { uid, datos: d = {}, est = {}, mon = {}, info = () => ({}), categoria = c => c } = ctx;
  const ahora = ctx.ahora || Date.now();
  const anio = anioDe(ahora);
  const porJuego = partidasPorJuego(uid, d);
  const total = suma(porJuego);
  const sala = Object.entries((d.ranks || {})).reduce((t, [, f]) => t + num(f && f[uid] && f[uid].jugadas), 0);
  const orden = Object.entries(porJuego).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const juego = ([j, n]) => Object.assign({ j, n }, { nombre: j, genero: "", color: "#f6bc64", icono: "🎮" }, info(j) || {});
  const nombre = ctx.nombre || est.nombre || "Jugador";
  const laminas = [{ tipo: "portada", anio, nombre }];
  const r = { anio, nombre, total, vacio: !total && !(est.nLogros > 0), laminas };
  if (total) {
    laminas.push({ tipo: "partidas", total, sala, club: total - sala, pct: percentil(uid, d) });
    const top = orden.slice(0, 5).map(juego);
    laminas.push({ tipo: "favorito", juego: top[0], top, pctFav: Math.round(top[0].n * 100 / total) });
    laminas.push({ tipo: "variedad", n: orden.length, generos: [...new Set(orden.map(x => juego(x).genero).filter(Boolean))].length });
  }
  const ganadas = num(est.victorias), jugadasSala = num(est.partidas);
  if (jugadasSala) laminas.push({ tipo: "victorias", ganadas, jugadas: jugadasSala, tasa: Math.round(ganadas * 100 / jugadasSala) });
  /* La mejor marca: el mejor puesto en una tabla del club con gente, y si
     no hay, cualquiera. */
  const tablas = (est.tablas || []).filter(t => t.tipo === "s");
  const mejor = tablas.filter(t => t.de >= 2)[0] || tablas[0];
  if (mejor) laminas.push({ tipo: "marca", nombre: categoria(mejor.c), valor: mejor.valor, puesto: mejor.puesto, de: mejor.de,
    color: (info(mejor.j) || {}).color || "#f6bc64", podios: num(est.podios), primeros: num(est.primeros) });
  if (est.nLogros) {
    const raro = [...(est.logros || [])].sort((a, b) => a.pct - b.pct || String(a.n).localeCompare(String(b.n)))[0];
    laminas.push({ tipo: "logros", n: est.nLogros, de: num(est.totalLogros), raro: raro ? { n: raro.n, d: raro.d, i: raro.i, pct: raro.pct, juego: (info(raro.j) || {}).nombre || raro.j } : null });
  }
  const partes = (mon && mon.partes) || {};
  const fuentes = { partidas: "jugando en salas", victorias: "ganando en salas", records: "con tus récords", club: "jugando en el club",
    podios: "subiendo al podio", logros: "con tus logros", dias: "con la recompensa diaria", referidos: "invitando amigos" };
  const fuente = Object.keys(fuentes).sort((a, b) => num(partes[b]) - num(partes[a]))[0];
  if (num(mon.total)) laminas.push({ tipo: "monedas", ganadas: num(mon.total) + num(mon.premios), saldo: Math.max(0, Math.round(mon.saldo || 0)),
    fuente: num(partes[fuente]) ? fuentes[fuente] : "", casino: num(mon.casino && mon.casino.rondas) });
  const dia = (d.diario || {})[uid];
  if (dia && num(dia.dias)) laminas.push({ tipo: "constancia", dias: num(dia.dias), mejor: num(dia.mejor) });
  if (total) laminas.push(Object.assign({ tipo: "personalidad" }, personalidad(porJuego, info)));
  /* La tarjeta del final junta lo mejor, para la imagen que se comparte. */
  const fav = laminas.find(l => l.tipo === "favorito");
  r.tarjeta = {
    anio, nombre, partidas: total, juegos: orden.length,
    favorito: fav ? fav.juego.nombre : "", favColor: fav ? fav.juego.color : "#f6bc64", top: fav ? fav.top.slice(0, 3).map(x => x.nombre) : [],
    logros: num(est.nLogros), monedas: num(mon.total) + num(mon.premios), victorias: ganadas,
    marca: mejor ? { nombre: categoria(mejor.c), puesto: mejor.puesto, valor: mejor.valor } : null,
    personalidad: total ? personalidad(porJuego, info) : null
  };
  laminas.push({ tipo: "final" });
  return r;
}

/* Números con punto de miles, como se escriben en Chile. */
const miles = new Intl.NumberFormat("es-CL");
export const formato = n => miles.format(Math.round(n || 0));
