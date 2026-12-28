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

/* ---------- los cubitos ----------
   La historia se arma con cubos: cada partida es uno, del color de su
   juego. Con pocas partidas, cada una son varios cubos (una figura de 20 no
   se entiende); con muchísimas, cada cubo son varias. `frase` lo dice tal
   cual es, así que estos números no se redondean a mano. */
export const CUBOS_MIN = 900;
export function cubitos(cantidades, tope) {
  const total = suma(cantidades), k = total ? Math.ceil(CUBOS_MIN / total) : 0;
  if (!total) return { cada: 0, por: 0, n: [] };
  if (total > tope) {
    const por = Math.ceil(total / (tope * 0.96));
    return { cada: 0, por, n: cantidades.map(x => Math.max(1, Math.round(x / por))) };
  }
  const cada = Math.max(1, Math.min(k, Math.floor(tope / total)));
  return { cada, por: 1, n: cantidades.map(x => x * cada) };
}
/* El color de un cubo: el de su juego, pero siempre vivo (los hay casi
   negros) y distinto del vecino. */
function aHsl(hex) {
  const n = parseInt(/^#?[0-9a-f]{6}$/i.test(hex || "") ? hex.replace("#", "") : "f6bc64", 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m;
  const h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
}
export function deHsl(h, s, l) {
  const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); };
  return "#" + f(0) + f(8) + f(4);
}
export function coloresVivos(lista) {
  const L = [];
  for (const c of lista) {
    let [h, s, l] = aHsl(c);
    s = Math.max(0.68, s); l = Math.max(0.52, Math.min(0.64, l));
    for (let v = 0; v < 6 && L.slice(-3).some(x => Math.abs(((h - x + 540) % 360) - 180) < 24); v++) h = (h + 47) % 360;
    L.push(h); L["c" + (L.length - 1)] = deHsl(h, s, l);
  }
  return lista.map((_, i) => L["c" + i]);
}
/* Con qué tinta se lee encima de un color: casi negro o blanco. */
export function tintaSobre(c) {
  const n = parseInt(c.slice(1), 16), f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(n >> 16 & 255) + 0.7152 * f(n >> 8 & 255) + 0.0722 * f(n & 255) > 0.2 ? "#1a1026" : "#ffffff";
}

/* El rival del año: la cuenta que aparece más veces cerca de la tuya en las
   clasificaciones (las de sala y las vigentes del club), y cuántas veces
   queda cada uno arriba. `orden` = {ranks(filas), club(a, b)}: los mismos
   que usa la clasificación. Hacen falta al menos dos tablas en común. */
export function rivalDelAnio(uid, d, orden) {
  if (!d || !orden) return null;
  const R = new Map();
  const mira = filas => {
    const yo = filas.findIndex(f => f.uid === uid);
    if (yo < 0) return;
    filas.forEach((f, i) => {
      if (i === yo) return;
      const r = R.get(f.uid) || { uid: f.uid, nombre: "", cerca: 0, tablas: 0, yo: 0, el: 0 };
      r.nombre = r.nombre || f.nombre || ""; r.tablas++; r.cerca += 1 / Math.abs(i - yo);
      if (yo < i) r.yo++; else r.el++;
      R.set(f.uid, r);
    });
  };
  for (const filas of Object.values(d.ranks || {})) mira(orden.ranks(Object.entries(filas || {}).filter(([, f]) => f).map(([u, f]) => Object.assign({}, f, { uid: u }))));
  for (const [c, filas] of Object.entries(d.solo || {})) {
    if (d.vigente && !d.vigente(c)) continue;
    mira(Object.entries(filas || {}).filter(([, f]) => f).map(([u, f]) => Object.assign({ puntos: 0, tiempo: 0 }, f, { uid: u })).sort(orden.club));
  }
  const L = [...R.values()].filter(r => r.tablas >= 2 && r.nombre).sort((a, b) => b.cerca - a.cerca || b.tablas - a.tablas || a.uid.localeCompare(b.uid));
  return L[0] || null;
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
    /* «Adivina»: los tres más jugados, sin que el primero salga siempre en
       el mismo lugar (y siempre igual para la misma cuenta). */
    if (top.length >= 3) {
      const g = [...String(uid)].reduce((a, c) => a + c.charCodeAt(0), total) % 3, op = top.slice(0, 3);
      laminas.push({ tipo: "adivina", opciones: [op[g], op[(g + 1) % 3], op[(g + 2) % 3]], es: top[0].j });
    }
    laminas.push({ tipo: "favorito", juego: top[0], top, pctFav: Math.round(top[0].n * 100 / total) });
    if (top.length > 1) laminas.push({ tipo: "torres", top });
    const ultimo = orden.length > 5 ? juego(orden[orden.length - 1]) : null;
    laminas.push({ tipo: "variedad", n: orden.length, juegos: orden.map(juego), joya: ultimo, generos: [...new Set(orden.map(x => juego(x).genero).filter(Boolean))].length });
  }
  const ganadas = num(est.victorias), jugadasSala = num(est.partidas);
  if (jugadasSala) laminas.push({ tipo: "victorias", ganadas, jugadas: jugadasSala, tasa: Math.round(ganadas * 100 / jugadasSala) });
  const rival = rivalDelAnio(uid, d, ctx.orden);
  if (rival) laminas.push(Object.assign({ tipo: "rival" }, rival));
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
    podios: "subiendo al podio", misiones: "devolviendo el huevito en Yemas 2", logros: "con tus logros", dias: "con la recompensa diaria", referidos: "invitando amigos" };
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
    favorito: fav ? fav.juego.nombre : "", favFoto: fav ? fav.juego.foto || "" : "", favN: fav ? fav.juego.n : 0, favColor: fav ? fav.juego.color : "#f6bc64", top: fav ? fav.top.slice(0, 3).map(x => x.nombre) : [],
    logros: num(est.nLogros), monedas: num(mon.total) + num(mon.premios), victorias: ganadas,
    marca: mejor ? { nombre: categoria(mejor.c), puesto: mejor.puesto, valor: mejor.valor } : null,
    personalidad: total ? personalidad(porJuego, info) : null
  };
  r.juegos = orden.map(juego);
  laminas.push({ tipo: "final" });
  return r;
}

/* Números con punto de miles, como se escriben en Chile. */
const miles = new Intl.NumberFormat("es-CL");
export const formato = n => miles.format(Math.round(n || 0));
