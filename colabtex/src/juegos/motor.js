"use strict";
/* ============================================================
   Juegos — el motor

   Todo lo que decide *qué pasa* en una partida vive aquí, y aquí no
   se toca ni el DOM ni Firebase: se puede ejecutar en Node con nada
   más que `global.crypto` (que Node ya trae desde la 20).

   La decisión de la que cuelga el resto: **el registro de jugadas es
   el estado**. En la base solo se guarda una lista de jugadas que
   nadie puede reescribir (las reglas exigen que la clave no exista
   todavía), y cada cliente la vuelve a pasar por `reducir()` para
   saber cómo está el tablero. Guardar el tablero ya calculado habría
   sido más cómodo de pintar y habría dejado que un cliente escribiera
   un tablero que no se deduce de ninguna jugada — es decir, que hiciera
   trampa sin que nada lo delatara. Así, además, las reglas del juego
   están en un solo sitio y se pueden comprobar sin abrir el navegador.

   Nada de lo que se genera al azar se guarda: de la partida se guarda
   una `semilla` y de ella salen el fondo del escondite y los mazos de
   las cartas, iguales en las dos máquinas. Un fondo son doscientas
   piezas; mandarlas por la red sería mandar un dibujo entero para algo
   que un número de 32 bits describe igual de bien.
   ============================================================ */

/* `minimo` es cuántos hacen falta para empezar y `cupo` cuántos caben
   como mucho. Cuadritos, Circuit Breakers, la reacción en cadena y Flip 7
   admiten más de dos; el resto son duelos por construcción — el
   escondite cruza *dos* paisajes, las cartas resuelven *un* choque y el reversi tiene *dos* colores.
   Los topes de grupo son lo que cada juego aguanta sin romperse: ocho
   cuadrillas es lo más que Circuit Breakers sabe colocar en los cuatro
   mapas con seis robots cada una, ocho colores es lo más que la reacción
   en cadena distingue de un vistazo, ocho asientos es lo que cabe en la
   media luna de Flip 7; cuadritos no tiene nada de eso y llega a diez.
   El cacho se queda en ocho: son cuarenta dados en la mesa, y con más
   una apuesta ya no se puede calcular a ojo, que es todo el juego.
   Catan llega a seis, que es lo que admite la ampliación: pasado eso
   la isla grande no tiene costa para todos. */
/* `alta` es el día en que el juego llegó al salón (AAAA-MM-DD): de ahí
   sale la sección de novedades del vestíbulo. Un juego nuevo solo
   tiene que traer la suya; a igual fecha manda el orden de esta tabla,
   que es el orden en que se fueron añadiendo. */
export const JUEGOS = {
  orbita: { nombre: "Órbita", lema: "Lanza sondas con la gravedad, roba estrellas y derriba satélites", color: "#8860ed", minimo: 2, cupo: 4, alta: "2026-09-14" },
  escondite: {
    nombre: "Escondite",
    lema: "Esconde a tu persona en el paisaje y encuentra la del otro",
    color: "#e0653a",
    minimo: 2,
    cupo: 2,
    alta: "2026-09-10"
  },
  cartas: {
    nombre: "Cartas de los tres elementos",
    lema: "Fuego, agua y nieve — tres cartas de tres colores y ganas",
    color: "#d4356b",
    minimo: 2,
    cupo: 2,
    alta: "2026-09-10"
  },
  cuadritos: {
    nombre: "Cuadritos",
    lema: "Cierra más cajas que los demás, una raya por turno",
    color: "#0f62fe",
    minimo: 2,
    cupo: 10,
    alta: "2026-09-10"
  },
  worms: {
    nombre: "Circuit Breakers",
    lema: "Cuadrillas eléctricas, terreno destructible y un disparo por turno",
    color: "#f2a33a",
    minimo: 2,
    cupo: 8,
    alta: "2026-09-23"
  },
  reversi: {
    nombre: "Reversi",
    lema: "Atrapa las fichas del otro entre las tuyas y dales la vuelta",
    color: "#0d9488",
    minimo: 2,
    cupo: 2,
    alta: "2026-09-10"
  },
  cadena: {
    nombre: "Reacción en cadena",
    lema: "Carga una celda hasta que estalle y conquista a sus vecinas en cadena",
    color: "#ff3d7f",
    minimo: 2,
    cupo: 8,
    alta: "2026-09-23"
  },
  flip7: {
    nombre: "Flip 7",
    lema: "Pide carta o plántate: siete números distintos y te llevas el bono",
    color: "#e8a317",
    minimo: 2,
    cupo: 10,
    alta: "2026-09-24"
  },
  cacho: {
    nombre: "Cacho",
    lema: "Dudo o calzo: cinco dados en el vaso y gana el último que conserve alguno",
    color: "#b5462c",
    minimo: 2,
    cupo: 8,
    alta: "2026-09-25"
  },
  uno: {
    nombre: "ONO",
    lema: "Suelta tus cartas antes que nadie: clásico, sin piedad, todo comodín o mentiroso",
    color: "#e03a2f",
    minimo: 2,
    cupo: 10,
    alta: "2026-09-26"
  },
  catan: {
    nombre: "Catan",
    lema: "Coloniza la isla, comercia y construye: el primero en llegar a la meta gana",
    color: "#d9822b",
    minimo: 2,
    cupo: 6,
    alta: "2026-09-26"
  },
  presidente: {
    nombre: "Presidente",
    lema: "Deshazte de tus cartas primero: el Culo le da sus mejores al Presidente, ronda tras ronda",
    color: "#7c4dff",
    minimo: 3,
    cupo: 10,
    alta: "2026-09-27"
  },
  spicy: {
    nombre: "Spicy",
    lema: "Bota cartas boca abajo, miente con cara de póker y duda del picante ajeno",
    color: "#e2412b",
    minimo: 2,
    cupo: 6,
    alta: "2026-09-28"
  },
  tetris: {
    nombre: "Tetris",
    lema: "Todos a la vez con las mismas piezas: cada línea que limpias es basura para otro",
    color: "#22b8cf",
    minimo: 2,
    cupo: 8,
    alta: "2026-09-28"
  },
  yemas: {
    nombre: "Yemas",
    lema: "Shooter de huevos en primera persona: el primero en freír a los demás hasta la meta gana",
    color: "#ffb300",
    minimo: 1,
    cupo: 8,
    alta: "2026-09-28"
  },
  clue: {
    nombre: "Clue",
    lema: "Un crimen en el edificio: descubre quién, con qué y dónde antes que los demás",
    color: "#8e1b2b",
    minimo: 2,
    cupo: 6,
    alta: "2026-09-29"
  },
  cantapollo: {
    nombre: "¡Canta, Pollo!",
    lema: "Un interrogatorio en 3D: uno sabe qué se robó y los demás se lo sacan a merluzazos",
    color: "#e2592b",
    minimo: 2,
    cupo: 4,
    alta: "2026-12-25"
  },
  minigolf: {
    nombre: "PRO GOLFITO",
    lema: "Minigolf en 54 mapas y seis mundos: molinos, cañones, viento, hielo y portales, solos o en equipos",
    color: "#2fae66",
    minimo: 2,
    cupo: 8,
    alta: "2026-12-29"
  },
  ajedrez: {
    nombre: "Ajedrez",
    lema: "El de siempre: enroque, al paso, coronación, tablas y jaque mate",
    color: "#a0703c",
    minimo: 2,
    cupo: 2,
    alta: "2026-09-30"
  },
  pokemon: {
    nombre: "Pokémon",
    lema: "Combates con el motor de Showdown: arma tu equipo, abre una sala y que gane el mejor entrenador",
    color: "#e3350d",
    minimo: 2,
    cupo: 2,
    alta: "2026-10-02"
  },
  boxhead: {
    nombre: "Pro BoxHead",   // el id sigue siendo `boxhead`: lo usan las reglas, las salas y las tablas
    lema: "Zombis y demonios desde arriba: sube el multiplicador, gana armas y aguanta nivel tras nivel con los que entren",
    color: "#c8892f",
    minimo: 1,
    cupo: 8,
    alta: "2026-10-05"
  },
  gato: {
    nombre: "Gato",
    lema: "Tres en raya en tiza, o el Super Gato: nueve gatos dentro de uno",
    color: "#2f6b4f",
    minimo: 2,
    cupo: 2,
    alta: "2026-10-06"
  },
  tulones: {
    nombre: "Tulones",
    lema: "Por turnos, trepa sobre el pudú y sobre tus amigos congelados: quien no supera la torre queda fuera",
    color: "#63b8ee",
    minimo: 2,
    cupo: 8,
    alta: "2026-10-10"
  },
  hero: {
    nombre: "PRO HERO",
    lema: "Guitarra, bajo o batería a la vez sobre la misma canción: cada uno en su instrumento y gana el mejor puntaje",
    color: "#ffb21e",
    minimo: 2,
    cupo: 8,
    alta: "2026-10-12"
  },
  tenis: {
    nombre: "PRO TENIS",
    lema: "Tenis de a dos con el celular de raqueta: míralo en el computador y pégale moviendo el brazo",
    color: "#1f6fd6",
    minimo: 2,
    cupo: 2,
    alta: "2027-01-02"
  },
  haxball: {
    nombre: "HaxBall",
    lema: "Fútbol de discos en tiempo real: patea, pasa y mete la pelota en el arco rival",
    color: "#5689e5",
    minimo: 2,
    cupo: 8,
    alta: "2026-10-12"
  },
  pinta: {
    nombre: "La Pinta",
    lema: "Titíes por los techos de un cerro: trepa y sáltales con las manos, y que no te toque quien lleva la pintura",
    color: "#ff3d81",
    minimo: 2,
    cupo: 10,
    alta: "2026-12-24"
  },
  bt3: {
    nombre: "Budokai Tenkaichi 3",
    lema: "El juego de PS2 en el navegador: duelos uno contra uno o un torneo de eliminación directa, con tus amigos o contra la CPU",
    color: "#f28c1e",
    minimo: 1,   // un torneo se puede jugar solo contra la CPU (el duelo pide dos: minimoDe)
    cupo: 8,
    alta: "2026-10-14"
  },
  memazo: {
    nombre: "Momazo :v",   // el id sigue siendo `memazo`: lo usan las reglas, las salas y las tablas
    lema: "Ponle texto a una plantilla, califica los memes de los demás sin saber de quién son y gana quien saque más risas",
    color: "#f5b301",
    minimo: 2,
    cupo: 10,
    alta: "2026-10-18"
  },
  mkw: {
    nombre: "Mario Kart Wii",
    lema: "Mario Kart Wii con Retro Rewind en el navegador: copas de hasta 12 amigos y la CPU completa los lugares que sobran",
    color: "#e4202e",
    minimo: 1,   // se puede abrir la sala solo (con la CPU) y esperar a los demás
    cupo: 12,    // 12 humanos, como Mario Kart en línea: los 4 primeros con su puerto de mando y el resto con los
                 // mandos "virtuales" del juego (juegos/mkw: mandos_virtuales_nativo.cpp, bitácora §91)
    alta: "2026-10-17"
  },
  pool: {
    nombre: "Pool 8",
    lema: "Billar a ocho bolas: lisas contra rayadas, con fuerza y efecto, y la negra al final. Uno contra uno o dos contra dos",
    color: "#1f8a4c",
    minimo: 2,   // con cupo 4 (2 contra 2) hacen falta los cuatro: minimoDe
    cupo: 4,
    alta: "2026-10-20"
  },
  typerace: {
    nombre: "Type Race",
    lema: "Carrera de teclas con ruedas por Chile: escribe para avanzar, gana turbos y pelea tu puesto hasta el podio",
    color: "#1f9d62",
    minimo: 1,   // con uno solo, el anfitrión aprieta «Empezar» y corre contra el reloj
    cupo: 10,
    alta: "2026-10-27"
  },
  basta: {
    nombre: "Basta",
    lema: "El Bachillerato de siempre: una letra, tus temas y a escribir rápido. ¡Basta! cuando completes todo, y después a revisar y comentar entre todos",
    color: "#e8553d",
    minimo: 2,
    cupo: 12,
    alta: "2026-12-04"
  },
  topo: {
    nombre: "El Topo",
    lema: "Recorre la huerta a oscuras haciendo tus tareas mientras un topo ataca, se esconde en sus túneles y sabotea",
    color: "#1f9e74",
    minimo: 4,
    cupo: 10,
    alta: "2026-12-04"
  },
  garabato: {
    nombre: "Dibuja Pro",
    lema: "Dibuja en vivo y que los demás adivinen, o pasa el cuaderno de mano en mano y mira al final cómo se descompuso la idea",
    color: "#ff4d6d",
    minimo: 3,   // con dos, cada cuaderno pasa por una sola mano ajena: no se descompone nada
    cupo: 12,
    alta: "2026-12-15"
  },
  trastienda: {
    nombre: "Trastienda",
    lema: "Terror en los Backrooms: para salir hay que apagar la luz, y algo camina cuando tú caminas",
    color: "#c9a227",
    minimo: 2,
    cupo: 4,
    alta: "2026-12-23"
  },
  yemas2: {
    nombre: "Yemas 2",
    lema: "Zombis en una granja de huevos abandonada, o en un balneario en plena tormenta: aguanten las rondas y descubran qué esconde cada mapa",
    color: "#e0862a",
    minimo: 1,
    cupo: 4,
    alta: "2026-12-25"
  },
  tapitas: {
    nombre: "PRO TAPAGOL",
    lema: "Fútbol de mesa por turnos: arrastra una tapita, suelta y mete la pelota en el arco del otro. Uno contra uno o dos contra dos",
    color: "#2f9e4f",
    minimo: 2,   // con cupo 4 (2 contra 2) hacen falta los cuatro: minimoDe
    cupo: 4,
    alta: "2026-12-29"
  }
};

/* Los `n` juegos más nuevos, del último al primero. */
export function novedades(n = 3) {
  return Object.keys(JUEGOS).map((k, i) => ({ k, i, alta: JUEGOS[k].alta || "" }))
    .sort((a, b) => (a.alta < b.alta ? 1 : a.alta > b.alta ? -1 : b.i - a.i))
    .slice(0, n).map(x => x.k);
}

/* Cuánta gente cabe en *esta* sala: lo que eligió quien la abrió,
   recortado a lo que el juego admite. Una partida creada antes de que
   esto existiera no tiene `cupo` y se lee como dos, que es lo que era. */
/* Cuántos hacen falta para empezar *esta* sala. Casi siempre es el
   `minimo` del juego; Yemas admite 1 solo en zombis, porque un todos
   contra todos con un único huevo se ganaría por abandono al empezar. */
export function minimoDe(p) {
  const j = JUEGOS[p && p.juego] || {};
  if (p && p.juego === "yemas" && varianteYemas(p) !== "zombis") return 2;
  if (p && p.juego === "boxhead" && ["versus", "equipos", "infectado"].includes(varianteBoxhead(p))) return 2;
  if (p && p.juego === "bt3" && cupoDe(p) <= 2) return 2;   // el duelo de BT3 es de dos; el torneo, desde uno (con CPU)
  if (p && p.juego === "tapitas") return Number(p.cupo) >= 3 ? 4 : 2;
  if (p && p.juego === "minigolf") return ["mejor", "alterno"].includes(p.variante) ? 4 : 2;   // en equipos, dos por lado como mínimo
  if (p && p.juego === "pool") return plCupo(p) === 4 ? 4 : 2;   // 2 contra 2 no empieza hasta que están los cuatro
  return j.minimo || 2;
}

/* ---------- salas dormidas ----------
   Una sala de varios jugadores en la que nadie juega durante seis horas
   se cierra sola (`fin.motivo = "inactiva"`). La última actividad es lo
   más reciente entre la creación (`at`, del servidor), el último
   `toque` — que escribe quien juega o entra, como mucho cada diez
   minutos — y el cierre. Las salas de antes de `toque` no lo tienen,
   así que para ellas cuentan también la hora de entrada de cada ficha y
   el `at` que traen algunas jugadas (el ajedrez). Los juegos del club
   (BBTAN, sortEm, la Sopa…) no tienen sala y esto no los toca. */
export const INACTIVA_MS = 6 * 3600e3;
export function ultimaActividad(p) {
  if (!p) return 0;
  let t = Math.max(+p.at || 0, +p.toque || 0, (p.fin && +p.fin.at) || 0);
  for (const j of Object.values(p.jugadores || {})) t = Math.max(t, (j && +j.at) || 0);
  if (!p.toque) for (const j of Object.values(p.jugadas || {})) if (j && typeof j.at === "number") t = Math.max(t, j.at);
  return t;
}
export function salaInactiva(p, ahora) {
  const t = ultimaActividad(p);
  return !!p && !p.fin && t > 0 && ahora - t > INACTIVA_MS;
}

export function cupoDe(p) {
  if (p && p.juego === "tapitas") return Number(p.cupo) >= 3 ? 4 : 2;
  if (p && p.juego === "pool") return plCupo(p);   // solo hay dos formatos: 1 contra 1 (2) y 2 contra 2 (4)
  const j = JUEGOS[p && p.juego] || {};
  const tope = j.cupo || 2, min = Math.max(2, j.minimo || 2);
  const n = Math.floor(Number(p && p.cupo)) || min;
  if (p && p.juego === "minigolf" && ["mejor", "alterno"].includes(p.variante)) return Math.max(4, Math.min(tope, n + n % 2));   // equipos parejos
  return Math.max(min, Math.min(tope, n));
}

/* ============================================================
   1. Azar reproducible
   ============================================================ */

/* mulberry32: un generador de 32 bits que cabe en cinco líneas y no
   depende de la implementación de Math.random, que no está definida y
   varía entre navegadores. Aquí eso no es una manía: las dos máquinas
   tienen que dibujar exactamente el mismo paisaje. */
export function rng(semilla) {
  let a = semilla >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function semillaAleatoria() {
  return (Math.floor(Math.random() * 0xFFFFFFFF) >>> 0) || 1;
}

/* Mezcla de Fisher-Yates con un generador dado: el mismo mazo en las
   dos pantallas. Devuelve una copia; el original no se toca. */
export function mezcla(lista, r) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

const ent = (r, min, max) => min + Math.floor(r() * (max - min + 1));

/* ============================================================
   2. Compromiso (hash) — para lo que hay que elegir a la vez

   Los dos juegos que tienen información oculta la resuelven igual:
   primero se publica el hash de la elección con una sal, y solo
   cuando los dos han publicado el suyo se revela. Sin esto, quien
   escribiera segundo vería la jugada del otro y elegiría a la vista.

   Lo que esto compra de verdad, dicho sin adornos: **nadie puede
   cambiar su elección después de ver la del otro**. Lo que no compra
   es que el escondite sea inviolable — el navegador que busca tiene
   que dibujar el personaje para que se pueda encontrar, así que las
   coordenadas están por fuerza en su memoria y quien abra las
   herramientas del navegador las verá. Es un juego entre amigos y
   esa es la frontera honesta.
   ============================================================ */

export function salAleatoria() {
  const b = new Uint8Array(12);
  (globalThis.crypto || {}).getRandomValues?.(b);
  return Array.from(b, x => x.toString(16).padStart(2, "0")).join("");
}

export async function compromiso(valor, sal) {
  const datos = new TextEncoder().encode(JSON.stringify(valor) + "|" + sal);
  const h = await globalThis.crypto.subtle.digest("SHA-256", datos);
  return Array.from(new Uint8Array(h), x => x.toString(16).padStart(2, "0")).join("");
}

export async function compromisoValido(valor, sal, hash) {
  try { return (await compromiso(valor, sal)) === hash; } catch (e) { return false; }
}

/* ============================================================
   3. Escondite — el paisaje

   Un escenario ya no son piezas tiradas al azar sobre un degradado —
   eso era una sopa, y en una sopa no hay dónde mirar ni forma de
   recorrerla con orden—. Es un **lugar compuesto**, como una lámina de
   «¿Dónde está Wally?»: una playa con su mar, su orilla, sus filas de
   toallas y su paseo con la cola de la heladería; una plaza con sus
   fachadas, sus puestos en fila y el corro de la fuente. El azar solo
   decide lo que en un lugar real varía (qué toalla, quién hace cola,
   hacia dónde mira cada uno); la estructura es la del sitio.

   La gente es la mitad del juego. Cada figura lleva gorro (o no),
   camiseta y a veces un accesorio, sacados de los **mismos** repertorios
   que el disfraz que elige quien se esconde: así el paisaje está lleno
   de señuelos que coinciden en una o dos prendas, que es exactamente lo
   que hace difícil a Wally. Lo que se garantiza es que la combinación
   completa sea única (`vistePersona`): encontrar al otro es cuestión de
   mirar bien, nunca de suerte entre dos gemelos.

   Se generan aquí (números) y se pintan en `paisaje.js` (trazos): las
   dos máquinas parten de la misma lista sin mandarse un solo píxel. El
   escondite va en coordenadas normalizadas (0..1), así que vale igual en
   un portátil que en un móvil.
   ============================================================ */

export const TEMAS = {
  playa:   { nombre: "La playa del Faro" },
  mercado: { nombre: "La plaza del mercado" },
  feria:   { nombre: "La feria de verano" },
  nieve:   { nombre: "La estación de esquí" },
  lago:    { nombre: "El campamento del lago" }
};

const NOMBRES_TEMA = Object.keys(TEMAS);

/* ---------- el disfraz ----------
   6 gorros × 6 camisetas × 4 accesorios = 144 disfraces, guardados como
   un entero en `traje`. Los seis primeros códigos son gorro 0..5 con
   camiseta 0 y sin accesorio, que es lo que eran los seis trajes de
   antes: una sala abierta con la versión anterior se sigue leyendo. */
export const GORROS = [
  { n: "rojo", c: "#d6392f" }, { n: "azul", c: "#2d5fc4" }, { n: "amarillo", c: "#ecc234" },
  { n: "verde", c: "#2f8f49" }, { n: "blanco", c: "#f3efe4" }, { n: "morado", c: "#8448bf" }
];
/* Las seis primeras son las que puede llevar quien se esconde; la gente
   lleva además otras ocho, que hacen de ruido. Rayas contra lisa del
   mismo color es a propósito: de lejos se confunden. */
export const CAMISETAS = [
  { n: "rayas rojas", c: "#d6392f", r: "#f6f2e8" }, { n: "rayas azules", c: "#2d5fc4", r: "#f6f2e8" },
  { n: "rayas amarillas", c: "#ecc234", r: "#29282c" }, { n: "roja lisa", c: "#d6392f" },
  { n: "azul lisa", c: "#2d5fc4" }, { n: "verde lisa", c: "#2f8f49" },
  { c: "#8a5a3c" }, { c: "#e690b1" }, { c: "#33a3a0" }, { c: "#f3efe4" },
  { c: "#2d2f36" }, { c: "#e8813a" }, { c: "#8448bf", r: "#f6f2e8" }, { c: "#2f8f49", r: "#f6f2e8" }
];
export const ACCESORIOS = ["sin nada en las manos", "con mochila", "con globo", "con bastón"];
export const TRAJES_N = 144;
export function traje(t) {
  const n = Number.isInteger(t) && t >= 0 && t < TRAJES_N ? t : 0;
  return { h: n % 6, s: Math.floor(n / 6) % 6, a: Math.floor(n / 36) };
}
export const codigoTraje = ({ h, s, a }) => h + s * 6 + a * 36;
export const describeTraje = t => {
  const d = traje(t);
  return `gorro ${GORROS[d.h].n} · camiseta ${CAMISETAS[d.s].n} · ${ACCESORIOS[d.a]}`;
};

/* Si alguien de la multitud lleva justo el disfraz buscado, se le cambia
   el accesorio. Lo hacen las dos pantallas con la misma regla, así que
   nadie ve un gemelo que el otro no vea. */
export function vistePersona(pz, obj) {
  if (obj && pz.h === obj.h && pz.c === obj.s && pz.a === obj.a) return { ...pz, a: (pz.a + 1) % 4 };
  return pz;
}

/* Dónde el cuerpo no se ve entero: en el agua solo asoman cabeza y
   hombros, en la pista se va sobre esquís. Lo usan la multitud y el
   escondido por igual, o el escondido sería el único de pie en el mar. */
export function poseEn(esc, x, y) {
  const z = esc && esc.zona;
  if (!z) return 0;
  if (z.mar && y >= z.mar[0] && y <= z.mar[1] + 0.012 * Math.sin(x * 21)) return 4;
  if (z.lago) {
    const [cx, cy, rx, ry] = z.lago;
    if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 0.8) return 4;
  }
  if (z.pista && y < z.pista) return 5;
  return 0;
}

export function escena(semilla) {
  const r = rng(semilla >>> 0);
  const tema = NOMBRES_TEMA[Math.floor(r() * NOMBRES_TEMA.length)];
  const piezas = [], zona = {};
  const ent = (a, b) => a + Math.floor(r() * (b - a + 1));
  const ent01 = (a, b) => a + r() * (b - a);
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const pon = (k, x, y, s = 1, extra) => piezas.push({ k, x: cl(x, 0.01, 0.99), y: cl(y, 0.02, 0.995), s, g: 0, c: Math.floor(r() * 6), v: r(), ...extra });
  const gente = (x, y, o) => {
    const q = r();
    piezas.push({
      k: "persona", x: cl(x, 0.02, 0.98), y: cl(y, 0.14, 0.99), s: 1, g: 0,
      c: r() < 0.55 ? Math.floor(r() * 6) : 6 + Math.floor(r() * 8),
      v: r(), h: r() < 0.72 ? Math.floor(r() * 6) : -1,
      a: q < 0.6 ? 0 : q < 0.77 ? 1 : q < 0.89 ? 2 : 3,
      o: o === undefined ? (r() < 0.55 ? 1 : r() < 0.8 ? 0 : 2) : o,
      m: r() < 0.5 ? -1 : 1
    });
  };
  const cola = (x, y, dx, dy, n) => { for (let i = 0; i < n; i++) gente(x + dx * i + ent01(-.004, .004), y + dy * i, 0); };
  const corro = (cx, cy, rx, ry, n, o) => {
    const a0 = r() * 6.28;
    for (let i = 0; i < n; i++) { const a = a0 + i * 6.283 / n + ent01(-.15, .15); gente(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, o); }
  };
  const paseantes = (n, x0, x1, y0, y1, o) => { for (let i = 0; i < n; i++) gente(ent01(x0, x1), ent01(y0, y1), o); };
  const bosquete = (cx, cy, n, rx, ry, k) => { for (let i = 0; i < n; i++) pon(k || (r() < .5 ? "arbol" : "pino"), cx + ent01(-rx, rx), cy + ent01(-ry, ry), ent01(.8, 1.3)); };

  if (tema === "playa") {
    zona.mar = [0.13, 0.40];
    zona.ola = [r() * 6, r() * 6];
    const faroX = r() < 0.5 ? 0.07 : 0.93;
    zona.faro = faroX;
    pon("faro", faroX, 0.22, 1.5);
    for (let i = 0; i < 4; i++) pon("velero", ent01(0.12, 0.88), ent01(0.16, 0.27), ent01(.8, 1.2));
    for (let i = 0; i < 5; i++) pon("boya", ent01(0.05, 0.95), ent01(0.3, 0.38), 0.8);
    for (let i = 0; i < 6; i++) pon("gaviota", ent01(0.05, 0.95), ent01(0.03, 0.11), 0.8);
    paseantes(26, 0.04, 0.96, 0.24, 0.39, 4);                      // bañistas
    paseantes(18, 0.03, 0.97, 0.415, 0.46, 1);                     // la orilla
    pon("socorrista", ent01(0.25, 0.75), 0.47, 1.5);
    // Las toallas en filas sueltas, como se ocupa una playa de verdad.
    for (let fy = 0.52; fy < 0.84; fy += 0.078) {
      for (let fx = 0.05 + r() * 0.04; fx < 0.96; fx += ent01(0.085, 0.13)) {
        const y = fy + ent01(-.015, .015), q = r();
        if (q < 0.12) { pon("castillo", fx, y, 1); gente(fx + .02, y + .01, 3); continue; }
        if (q < 0.18) { pon("pelota", fx, y); gente(fx - .02, y, 2); continue; }
        if (r() < 0.5) pon("sombrilla", fx + .012, y - .012, 1.3);
        pon("toalla", fx, y, 1);
        const n = r() < 0.25 ? 0 : r() < 0.6 ? 1 : 2;
        for (let i = 0; i < n; i++) gente(fx + (i ? .018 : -.008), y + .012, 3);
        if (r() < 0.15) pon("nevera", fx + .03, y + .01, 0.9);
      }
    }
    // El paseo marítimo: farolas, bancos y la cola de la heladería.
    zona.paseo = 0.875;
    for (let x = 0.06; x < 0.97; x += 0.15) pon("farola", x, 0.905, 1.1);
    const kx = ent01(0.2, 0.75);
    pon("heladeria", kx, 0.93, 1.6);
    cola(kx + 0.06, 0.965, 0.024, 0.002, 7);
    for (let i = 0; i < 3; i++) { const bx = ent01(0.05, 0.95); if (Math.abs(bx - kx) > 0.14) { pon("banco", bx, 0.94, 1); gente(bx, 0.945, 3); } }
    paseantes(14, 0.03, 0.97, 0.89, 0.99, 1);
  } else if (tema === "mercado") {
    const fach = [];
    for (let x = 0; x < 1;) { const w = ent01(0.1, 0.17); fach.push([x, w, Math.floor(r() * 6), ent01(0.2, 0.28), r()]); x += w; }
    zona.fachadas = fach;
    zona.banderines = [r() * 6, r() * 6];
    for (let i = 0; i < 5; i++) gente(ent01(0.03, 0.97), ent01(0.33, 0.37), 0);    // en las puertas
    const fx = ent01(0.4, 0.6);
    pon("fuente", fx, 0.64, 2.3);
    corro(fx, 0.645, 0.1, 0.07, 11);
    for (let i = 0; i < 3; i++) pon("palomas", fx + ent01(-.18, .18), ent01(.57, .72), 1);
    for (const fy of [0.47, 0.86]) {
      for (let x = 0.07 + r() * 0.03; x < 0.95; x += ent01(0.14, 0.17)) {
        pon("puesto", x, fy, 1.35);
        gente(x + ent01(-.015, .015), fy - 0.03, 0);                   // el tendero
        const n = ent(1, 4);
        for (let i = 0; i < n; i++) gente(x + ent01(-.04, .04), fy + ent01(.025, .055), r() < .7 ? 0 : 2);
        if (r() < 0.5) pon("cajas", x + 0.06, fy + 0.005, 1);
      }
    }
    pon("carro", ent01(0.05, 0.3), 0.7, 1.2); pon("carro", ent01(0.7, 0.95), 0.72, 1.2);
    for (let x = 0.1; x < 0.95; x += 0.27) pon("farola", x + ent01(-.03, .03), 0.58, 1.2);
    for (let i = 0; i < 45; i++) {
      const x = ent01(0.03, 0.97), y = ent01(0.52, 0.8);
      if (Math.abs(x - fx) < 0.13 && Math.abs(y - 0.64) < 0.09) continue;
      gente(x, y);
    }
    paseantes(10, 0.03, 0.97, 0.9, 0.99);
  } else if (tema === "feria") {
    const nx = r() < 0.5 ? 0.18 : 0.82;
    zona.noria = nx;
    pon("noria", nx, 0.42, 3.2);
    cola(nx + (nx < .5 ? .07 : -.07), 0.45, nx < .5 ? .022 : -.022, .004, 8);
    const cx = nx < 0.5 ? ent01(0.55, 0.7) : ent01(0.3, 0.45);
    pon("carrusel", cx, 0.55, 2.1);
    corro(cx, 0.58, 0.12, 0.055, 12, 0);
    for (let i = 0; i < 3; i++) {
      const x = ent01(0.08, 0.92);
      if (Math.abs(x - nx) > 0.16 && Math.abs(x - cx) > 0.12) pon("carpa", x, ent01(0.3, 0.36), 1.8);
    }
    zona.guirnalda = [r() * 6];
    for (let x = 0.08 + r() * 0.05; x < 0.95; x += ent01(0.16, 0.2)) {
      pon("caseta", x, 0.76, 1.4);
      cola(x, 0.8, ent01(-.006, .006), 0.028, ent(1, 4));
    }
    for (let i = 0; i < 2; i++) { const x = ent01(0.1, 0.9), y = ent01(0.62, 0.7); pon("globos", x + .012, y - .005, 1.3); gente(x, y, 0); }
    for (let i = 0; i < 50; i++) gente(ent01(0.03, 0.97), ent01(0.4, 0.98));
  } else if (tema === "nieve") {
    zona.montes = [r(), r(), r()];
    zona.pista = 0.8;
    zona.cable = [ent01(0.04, 0.12), 0.74, ent01(0.82, 0.95), 0.2];
    const [x0, y0, x1, y1] = zona.cable;
    for (let t = 0.08; t < 0.95; t += 0.09) pon("silla", x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 0.035, 1);
    pon("poste", x0, y0 + 0.03, 1.4); pon("poste", (x0 + x1) / 2, (y0 + y1) / 2 + 0.03, 1.4); pon("poste", x1, y1 + 0.03, 1.4);
    const lado = x0 < 0.5 ? 1 : -1;
    bosquete(lado > 0 ? 0.88 : 0.12, 0.62, 14, 0.09, 0.12, "pino");
    bosquete(0.5 + ent01(-.1, .1), 0.3, 10, 0.12, 0.06, "pino");
    bosquete(lado > 0 ? 0.35 : 0.65, 0.55, 8, 0.06, 0.05, "pino");
    for (let i = 0; i < 44; i++) gente(ent01(0.03, 0.97), ent01(0.22, 0.79), 5);
    for (let i = 0; i < 3; i++) pon("muneco", ent01(0.05, 0.95), ent01(0.4, 0.78), 1.2);
    for (let i = 0; i < 4; i++) { const x = ent01(0.05, 0.95), y = ent01(0.5, 0.78); pon("trineo", x, y, 1); gente(x, y - .005, 3); }
    const lx = ent01(0.3, 0.7);
    pon("cabana", lx, 0.9, 2.4);
    cola(x0 + 0.02 * lado, 0.79, 0.022 * lado, 0.012, 7);
    for (let i = 0; i < 26; i++) gente(ent01(0.03, 0.97), ent01(0.83, 0.99), r() < 0.3 ? 3 : undefined);
  } else {
    zona.lago = [ent01(0.45, 0.6), 0.45, 0.27, 0.13];
    const [cx, cy, rx, ry] = zona.lago;
    bosquete(0.12, 0.3, 16, 0.12, 0.1);
    bosquete(0.88, 0.3, 16, 0.12, 0.1);
    bosquete(0.5, 0.22, 12, 0.3, 0.04);
    for (let i = 0; i < 4; i++) { const a = r() * 6.28, x = cx + Math.cos(a) * rx * .6, y = cy + Math.sin(a) * ry * .5; pon("canoa", x, y, 1.2); gente(x - .008, y - .004, 4); gente(x + .012, y - .004, 4); }
    const mx = cx + rx * 0.55;
    zona.muelle = [mx, cy + ry * 0.35];
    for (let i = 0; i < 3; i++) gente(mx + ent01(-.01, .01), cy + ry * (0.45 + i * 0.25), 3);
    paseantes(10, cx - rx * .8, cx + rx * .8, cy - ry * .6, cy + ry * .6, 4);
    const hx = ent01(0.2, 0.35), hy = 0.8;
    pon("hoguera", hx, hy, 1.4);
    corro(hx, hy + 0.005, 0.07, 0.045, 9, 3);
    for (let fy = 0.66; fy < 0.97; fy += 0.1) for (let x = 0.55 + r() * .03; x < 0.96; x += ent01(0.09, 0.12)) {
      pon("tienda", x, fy + ent01(-.01, .01), 1.4);
      if (r() < 0.6) gente(x + .03, fy + .015, r() < .5 ? 0 : 3);
    }
    for (let i = 0; i < 12; i++) pon(r() < .5 ? "mata" : r() < .6 ? "roca" : "flor", ent01(0.03, 0.97), ent01(0.6, 0.98), ent01(.8, 1.2));
    paseantes(38, 0.03, 0.97, 0.6, 0.99);
    paseantes(10, 0.03, 0.97, 0.33, 0.4);
  }
  /* De atrás hacia delante: lo que está más abajo se pinta encima. */
  piezas.sort((a, b) => a.y - b.y);
  return { tema, semilla: semilla >>> 0, piezas, zona };
}

/* La escena de cada jugador sale de la semilla de la partida y de su
   turno de entrada, no de un número propio: así el que busca puede
   generar el paisaje del otro sin que nadie se lo mande. */
export const semillaEscena = (semilla, orden) => ((semilla >>> 0) ^ ((orden + 1) * 0x9E3779B1)) >>> 0;

/* El personaje se da por encontrado dentro de este radio (fracción del
   ancho). 0.035 son unos 30 px en un lienzo de 900: más o menos el
   tamaño del muñeco, que es lo justo — pedir el píxel exacto convierte
   el juego en una lotería de precisión del ratón. */
export const RADIO_ACIERTO = 0.035;

export function acierta(clic, sitio) {
  const dx = clic.x - sitio.x, dy = (clic.y - sitio.y) * 0.62;   // el lienzo es más ancho que alto
  return Math.sqrt(dx * dx + dy * dy) <= RADIO_ACIERTO;
}

/* Márgenes del escondite: pegado al borde no se ve entero y no habría
   forma de encontrarlo. */
export function sitioValido(p) {
  return !!p && Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= 0.03 && p.x <= 0.97 && p.y >= 0.20 && p.y <= 0.97;
}

/* Cada fallo cuesta dos segundos de espera. Sin penalización la
   estrategia ganadora es tapar la pantalla de clics, que no es un
   juego de observación sino de dedo rápido. */
export const CASTIGO_FALLO = 2000;

/* ============================================================
   4. Cartas de los tres elementos

   Las reglas del Card-Jitsu, que son de las pocas que un niño entiende
   en diez segundos y a la vez tienen fondo: fuego funde la nieve, la
   nieve congela el agua, el agua apaga el fuego. A igual elemento gana
   el número; empate exacto y la ronda no la gana nadie.
   ============================================================ */

export const ELEMENTOS = {
  fuego: { nombre: "Fuego", icono: "🔥", gana: "nieve", color: "#e8442a", claro: "#ffb4a2" },
  agua:  { nombre: "Agua",  icono: "💧", gana: "fuego", color: "#1a7fd4", claro: "#a8d8f5" },
  nieve: { nombre: "Nieve", icono: "❄", gana: "agua",  color: "#6c4bb6", claro: "#d4c4f0" }
};

export const COLORES_CARTA = ["rojo", "azul", "amarillo", "verde", "naranja", "morado"];
export const HEX_CARTA = {
  rojo: "#d6294a", azul: "#1f6fd0", amarillo: "#e0a90c",
  verde: "#1f9d55", naranja: "#e2701a", morado: "#7b3fbf"
};

export const MANO = 5;        // cartas a la vista
const VALOR_MAX = 12;

/* El mazo entero: 3 elementos × 6 colores × 12 valores = 216 cartas.
   Cada jugador baraja el suyo con su propia semilla — dos mazos
   independientes, como en la mesa, y ninguno de los dos se manda por
   la red. */
export function mazo(semilla, orden) {
  const todas = [];
  for (const e of Object.keys(ELEMENTOS))
    for (const c of COLORES_CARTA)
      for (let v = 1; v <= VALOR_MAX; v++) todas.push({ e, c, v });
  return mezcla(todas, rng(((semilla >>> 0) ^ ((orden + 1) * 0x85EBCA6B)) >>> 0));
}

/* El mazo de cada jugador se pide muchas veces (el reductor corre
   entero con cada cambio que llega de la base), y barajar 216 cartas
   para volver a obtener lo mismo es tirar trabajo. Se recuerda por
   semilla y orden, que es lo único de lo que depende. */
const mazosVistos = new Map();
export function mazoDe(semilla, orden) {
  const k = (semilla >>> 0) + ":" + orden;
  let m = mazosVistos.get(k);
  if (!m) { m = mazo(semilla, orden); mazosVistos.set(k, m); }
  return m;
}

/* La carta número `i` del mazo de un jugador.

   **El mazo se baraja con una semilla privada**, no con la de la
   partida. Vive en `misPartidas/<uid>/<pid>/sec`, que las reglas solo
   dejan leer a su dueño (ver `fb-juegos.js`), y esa es toda la
   diferencia: la mano del otro ya no se puede calcular. Antes la
   semilla era la de la partida, pública por fuerza, así que las dos
   manos se enseñaban boca arriba — fingir lo contrario habría sido un
   secreto que cualquiera destapa con la consola del navegador.

   El precio es que la carta ya no se deduce del índice: viaja escrita
   en la jugada revelada. Lo que impide entonces revelar una carta que
   no se tenía son dos candados, y hacen falta los dos:

   - **el compromiso de la ronda**, que ahora se hace sobre
     `[i, e, c, v]` — la carta entera, no solo su sitio —, así que
     nadie puede cambiarla después de ver la del otro;
   - **el compromiso del mazo**: al entrar se promete `hmazo` en la
     ficha (que las reglas dejan escribir una sola vez) y al acabar se
     revela la semilla. Con ella el otro navegador rehace el mazo y
     comprueba que cada carta jugada estuviera de verdad en el índice
     que dijo. Lo hace `auditaCartas`.

   La frontera honesta, igual que en el escondite: quien cierre la
   pestaña antes del final no revela su semilla, y esa partida se queda
   sin auditar. Nadie gana con ello — la victoria ya está escrita —,
   pero tampoco queda demostrado que se jugara limpio. */
export const cartaDe = (semilla, orden, i) => mazoDe(semilla, orden)[i] || null;

/* Una carta que llega escrita en una jugada solo es una carta si sus
   tres campos existen de verdad en el mazo. No prueba que sea *la
   suya* — eso es cosa de la auditoría —, pero evita que un `v: 99`
   inventado entre en el reductor y decida una ronda. */
export function cartaLegal(j) {
  if (!j) return null;
  const i = Math.floor(Number(j.i)), v = Math.floor(Number(j.v));
  if (!Number.isInteger(i) || i < 0) return null;
  if (!ELEMENTOS[j.e] || COLORES_CARTA.indexOf(j.c) < 0) return null;
  if (!Number.isInteger(v) || v < 1 || v > VALOR_MAX) return null;
  return { i, e: j.e, c: j.c, v };
}

/* Quién gana la ronda: 1 el primero, 2 el segundo, 0 nadie. */
export function resuelveRonda(a, b) {
  if (!a || !b) return 0;
  if (a.e === b.e) return a.v === b.v ? 0 : (a.v > b.v ? 1 : 2);
  if (ELEMENTOS[a.e].gana === b.e) return 1;
  if (ELEMENTOS[b.e].gana === a.e) return 2;
  return 0;
}

/* Se gana con tres cartas del mismo elemento en tres colores distintos,
   o con una de cada elemento en tres colores distintos. Devuelve las
   tres cartas que dan la victoria (para poder señalarlas en pantalla)
   o null. Los colores distintos son lo que impide ganar acumulando
   fuego rojo tres veces, que sería la única táctica del juego. */
export function victoriaCartas(ganadas) {
  const trios = (lista) => {
    for (let i = 0; i < lista.length; i++)
      for (let j = i + 1; j < lista.length; j++)
        for (let k = j + 1; k < lista.length; k++) {
          const t = [lista[i], lista[j], lista[k]];
          const cols = new Set(t.map(c => c.c));
          if (cols.size !== 3) continue;
          const els = new Set(t.map(c => c.e));
          if (els.size === 1 || els.size === 3) return t;
        }
    return null;
  };
  return trios(ganadas || []);
}

/* ============================================================
   5. Cuadritos (puntos y cajas)

   El tercero es el que yo elijo: se explica en una frase, cabe en un
   tablero pequeño y tiene una trampa preciosa — quien se ve obligado
   a abrir una cadena la regala entera. Es por turnos de verdad, así
   que la red apenas trabaja: una raya por jugada.

   El tablero es de N×N puntos, o sea (N-1)² cajas. Las rayas se
   nombran por orientación y por el punto del que salen: "h" es la que
   va hacia la derecha desde (f,c) y "v" la que baja.
   ============================================================ */

export const LADO = 6;        // 6×6 puntos = 25 cajas; una partida dura unos tres minutos

/* Los tres tamaños que ofrece la sala. El mediano es el de siempre,
   que es el que se mide en minutos; el grande con seis jugadores pasa
   de los diez, y por eso no hay un cuarto más grande. Se guarda el
   número de *puntos* del lado, que es lo que el resto del código pide,
   y la etiqueta habla de cajas, que es lo que se ve. */
export const TAMANOS = {
  pequeno: { nombre: "Pequeño", lado: 5 },
  mediano: { nombre: "Mediano", lado: 6 },
  grande:  { nombre: "Grande",  lado: 8 }
};
export const etiquetaTamano = k => {
  const t = TAMANOS[k];
  return t ? `${t.nombre} (${t.lado - 1}×${t.lado - 1})` : "";
};
/* Un `lado` que llega de la base se recorta a los tamaños ofrecidos:
   un número cualquiera dibujaría un tablero que nadie eligió. */
export function ladoDe(p) {
  const n = Math.floor(Number(p && p.lado)) || LADO;
  const validos = Object.values(TAMANOS).map(t => t.lado);
  return validos.includes(n) ? n : LADO;
}

export const claveRaya = (o, f, c) => `${o}${f}_${c}`;

export function rayaValida(o, f, c, lado = LADO) {
  if (o !== "h" && o !== "v") return false;
  if (!Number.isInteger(f) || !Number.isInteger(c) || f < 0 || c < 0) return false;
  if (o === "h") return f < lado && c < lado - 1;
  return f < lado - 1 && c < lado;
}

export const totalRayas = (lado = LADO) => 2 * lado * (lado - 1);

/* Cajas que cierra una raya recién puesta (0, 1 o 2). Una raya toca
   como mucho dos cajas — la de arriba y la de abajo, o la de cada
   lado — y solo cuenta la que ya tenía las otras tres. */
export function cajasQueCierra(rayas, o, f, c, lado = LADO) {
  const hay = (oo, ff, cc) => !!rayas[claveRaya(oo, ff, cc)];
  const caja = (ff, cc) =>
    ff >= 0 && cc >= 0 && ff < lado - 1 && cc < lado - 1 &&
    hay("h", ff, cc) && hay("h", ff + 1, cc) && hay("v", ff, cc) && hay("v", ff, cc + 1);
  const out = [];
  if (o === "h") { if (caja(f, c)) out.push([f, c]); if (caja(f - 1, c)) out.push([f - 1, c]); }
  else { if (caja(f, c)) out.push([f, c]); if (caja(f, c - 1)) out.push([f, c - 1]); }
  return out;
}

/* ============================================================
   5.4 Reversi

   El cuarto juego, y está aquí por lo mismo que cuadritos estaba: los
   otros tres son mirar, adivinar y contar cadenas, y este es leer el
   tablero. Es Othello con sus reglas de siempre: se pone ficha donde
   atrape una fila de fichas del otro entre la nueva y una propia, y
   todas las atrapadas cambian de color. Gana quien tenga más al final.

   Tres decisiones:

   - **El tablero se guarda como casilla → uid**, no como "n"/"b". El
     color lo da el orden de entrada (quien abre la sala juega negras y
     empieza, que es la regla del juego), pero contar fichas por
     jugador es lo que hace el marcador, y con el uid dentro eso es un
     recorrido y no una traducción.
   - **La captura se decide con una bandera explícita**, no deduciendo
     por qué salió el bucle: el rayo tiene que morir en una ficha
     propia *después* de al menos una del otro, y esas dos condiciones
     leídas del estado final del índice se confunden con el borde.
   - **Pasar no es una jugada.** Si al que le toca no le quedan
     casillas, el turno vuelve al otro sin que nadie escriba nada — el
     reductor lo calcula — y la partida acaba cuando ninguno de los dos
     puede. Una jugada «paso» habría sido una jugada que el otro no
     puede comprobar y que se podría escribir de más.
   ============================================================ */

export const REV_LADO = 8;
export const claveCasilla = (f, c) => `${f}_${c}`;

const REV_DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

/* Las cuatro del centro, como manda el juego: las negras en diagonal
   ascendente y las blancas en la otra. */
export function revInicial(negras, blancas, lado = REV_LADO) {
  const m = lado / 2 - 1;
  return {
    [claveCasilla(m, m)]: blancas,
    [claveCasilla(m, m + 1)]: negras,
    [claveCasilla(m + 1, m)]: negras,
    [claveCasilla(m + 1, m + 1)]: blancas
  };
}

/* Las fichas que se voltean al poner una en (f,c). Vacío significa
   «ahí no se puede», que es la única forma de saberlo. */
export function revCapturas(tab, f, c, mio, lado = REV_LADO) {
  if (!Number.isInteger(f) || !Number.isInteger(c)) return [];
  if (f < 0 || c < 0 || f >= lado || c >= lado) return [];
  if (tab[claveCasilla(f, c)]) return [];
  const out = [];
  for (const [df, dc] of REV_DIRS) {
    const tramo = [];
    let ff = f + df, cc = c + dc, cierra = false;
    while (ff >= 0 && cc >= 0 && ff < lado && cc < lado) {
      const q = tab[claveCasilla(ff, cc)];
      if (!q) break;                       // hueco: el rayo no cierra
      if (q === mio) { cierra = tramo.length > 0; break; }
      tramo.push([ff, cc]);
      ff += df; cc += dc;
    }
    if (cierra) for (const x of tramo) out.push(x);
  }
  return out;
}

/* Casilla → fichas que voltearía, para todas las jugables. El tablero
   son 64 casillas y ocho direcciones: recorrerlo entero cada vez es
   medio millar de comprobaciones, nada que se note. */
export function revJugadas(tab, mio, lado = REV_LADO) {
  const out = {};
  for (let f = 0; f < lado; f++) for (let c = 0; c < lado; c++) {
    const caps = revCapturas(tab, f, c, mio, lado);
    if (caps.length) out[claveCasilla(f, c)] = caps;
  }
  return out;
}

export function revCuenta(tab) {
  const out = {};
  for (const k in tab) out[tab[k]] = (out[tab[k]] || 0) + 1;
  return out;
}

/* ============================================================
   6. El reductor

   `reducir(partida)` toma lo que hay en la base y devuelve el estado
   que se pinta. Es la única forma de saber de quién es el turno, qué
   fase se juega y quién ha ganado; nadie escribe nada de eso.
   ============================================================ */

/* Los jugadores en su orden de entrada. Un objeto de RTDB no conserva
   el orden de inserción, así que el orden es un campo, no la posición. */
export function jugadoresDe(p) {
  const j = Object.entries(p.jugadores || {}).map(([uid, v]) => ({ uid, ...v }));
  j.sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0) || a.uid.localeCompare(b.uid));
  return j;
}

/* Las jugadas en orden. Las claves son números con ceros delante
   (`0007`), así que ordenarlas como texto es ordenarlas como números
   hasta la jugada 9999 — que ninguna partida de estas alcanza. */
export function jugadasDe(p) {
  return Object.entries(p.jugadas || {})
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
    .map(([k, v]) => ({ k, ...v }));
}

export const claveJugada = n => String(n).padStart(4, "0");

/* ---------- Expulsar por votación ----------
   Un voto es una jugada más, `{t:"voto", uid:<quien vota>, contra:<a
   quién>}`, y retirarlo es otra con `no:true`: el registro sigue siendo
   de solo añadir, y las reglas no necesitan saber que existe (una
   jugada solo ha de estar firmada por un jugador de la sala). Cuando
   los votos contra alguien alcanzan la mayoría de los *demás* que
   siguen en la sala, esa misma jugada se reescribe —aquí, al leerla,
   nunca en la base— como `{t:"abandona", uid:<expulsado>}`: para cada
   reductor el expulsado se ha ido por su pie, que es un caso que todos
   ya saben resolver. Los votos que no expulsan a nadie desaparecen del
   registro antes de llegar al reductor del juego, así que ninguno
   tiene que aprender a ignorarlos.

   El orden decide, como en todo lo demás: un voto cuenta con los que
   hay *en ese momento*, y uno posterior a la expulsión, del expulsado
   o contra él, no cuenta. Con dos en la sala «la mayoría de los demás»
   es uno, es decir, el otro: en un duelo expulsar es ganar, y por eso
   la pantalla solo ofrece el botón cuando el rival lleva un buen rato
   sin mover en su turno. El reductor no puede comprobar ese rato —las
   jugadas no llevan hora—, y es el mismo precio que ya se paga con
   abandonar: un cliente modificado podría escribir `fin` directamente.
   Quien el propio juego ha eliminado (sin orbes, sin cuadrilla) sigue
   contando para la mayoría; ahí la cuenta sale más exigente de lo
   necesario, nunca más laxa. */
export function mayoriaExpulsion(n) {
  const otros = n - 1;
  return otros <= 1 ? 1 : Math.floor(otros / 2) + 1;
}

/* `anfitrionEn(q)` (opcional): quién manda la sala con el registro `q` hasta ese punto. Con él vale también
   `{t:"echa", uid, a}`: si la escribe quien es el anfitrión en ese momento, se reescribe como la expulsión de `a`
   (`{t:"abandona", uid:a, expulsado:true, echado:true, por:[uid]}`); si no, desaparece. Lo usa Mario Kart Wii
   (§87 del port: el anfitrión puede sacar a alguien de la sala, además de la votación). Va en esta misma pasada
   para que los votos y las expulsiones vean a los mismos en la sala: el voto de alguien ya echado no cuenta. */
export function votacion(p, anfitrionEn = null) {
  const js = jugadoresDe(p), ids = new Set(js.map(j => j.uid));
  const fuera = new Set(), votos = {}, expulsados = [], jugadas = {};
  let hay = false;
  /* Quien se va, por su pie o expulsado, se lleva los votos que tenía
     y los que había contra él. Los pendientes no se disparan solos
     porque la sala haya encogido: cuentan cuando alguien vuelve a
     votar, que es cuando alguien ha decidido algo con la sala nueva. */
  const olvida = u => {
    delete votos[u];
    for (const x in votos) votos[x] = votos[x].filter(y => y !== u);
  };
  for (const j of jugadasDe(p)) {
    const { k, ...v } = j;
    if (j.t === "echa" && anfitrionEn) {             // (sin anfitrionEn, «echa» es del juego: el torneo tiene la suya)
      hay = true;
      const a = j.a;
      if (ids.has(j.uid) && ids.has(a) && a !== j.uid && !fuera.has(j.uid) && !fuera.has(a)
          && anfitrionEn({ ...p, jugadas }) === j.uid) {
        jugadas[k] = { t: "abandona", uid: a, expulsado: true, echado: true, por: [j.uid] };
        expulsados.push({ uid: a, por: [j.uid], k, echado: true });
        fuera.add(a);
        olvida(a);
      }
      continue;
    }
    if (j.t !== "voto") {
      if (j.t === "abandona" && ids.has(j.uid)) { fuera.add(j.uid); olvida(j.uid); }
      jugadas[k] = v;
      continue;
    }
    hay = true;
    const de = j.uid, contra = j.contra;
    if (!ids.has(de) || !ids.has(contra) || de === contra || fuera.has(de) || fuera.has(contra)) continue;
    const s = votos[contra] || (votos[contra] = []);
    const i = s.indexOf(de);
    if (j.no) { if (i >= 0) s.splice(i, 1); }
    else if (i < 0) s.push(de);
    const activos = js.filter(x => !fuera.has(x.uid)).length;
    if (s.length >= mayoriaExpulsion(activos)) {
      jugadas[k] = { t: "abandona", uid: contra, expulsado: true, por: s.slice() };
      expulsados.push({ uid: contra, por: s.slice(), k });
      fuera.add(contra);
      olvida(contra);
    }
  }
  for (const u in votos) if (!votos[u].length) delete votos[u];
  return { p: hay ? { ...p, jugadas } : p, votos, expulsados };
}

/* `listos` es «la partida está en marcha». Con cupo de dos basta con
   que estén los dos; con cupo mayor hace falta además que la sala se
   haya cerrado — llena, o cerrada a mano por quien la abrió — porque
   si no, el tercero llegaría a un tablero empezado y sin turno. Ese
   cierre es justo el `estado`, que deja de ser «esperando». */
export function reducir(p) {
  const V = votacion(p, p && p.juego === "mkw" ? q => redMkw(q).anfitrion : null);
  p = V.p;
  const js = jugadoresDe(p);
  const cupo = cupoDe(p);
  const min = minimoDe(p);
  // Una sala de dos arranca sola al llenarse aunque admita empezar con
  // uno (los zombis): ahí el «Empezar» del anfitrión es para jugar solo.
  const listos = js.length >= min && (p.estado !== "esperando" || (cupo <= Math.max(min, 2) && js.length >= cupo));
  const base = { jugadores: js, cupo, listos, fin: p.fin || null, votos: V.votos, expulsados: V.expulsados };
  if (p.juego === "escondite") return { ...base, ...redEscondite(p, js) };
  if (p.juego === "cartas") return { ...base, ...redCartas(p, js) };
  if (p.juego === "cuadritos") return { ...base, ...redCuadritos(p, js, listos) };
  if (p.juego === "reversi") return { ...base, ...redReversi(p, js) };
  if (p.juego === "orbita") return { ...base, ...redOrbita(p, js, listos) };
  if (p.juego === "worms") return { ...base, ...redWorms(p, js, listos) };
  if (p.juego === "cadena") return { ...base, ...redCadena(p, js, listos) };
  if (p.juego === "flip7") return { ...base, ...redFlip7(p, js, listos) };
  if (p.juego === "cacho") return { ...base, ...redCacho(p, js, listos) };
  if (p.juego === "uno") return { ...base, ...redUno(p, js, listos) };
  if (p.juego === "catan") return { ...base, ...redCatan(p, js, listos) };
  if (p.juego === "presidente") return { ...base, ...redPresidente(p, js, listos) };
  if (p.juego === "spicy") return { ...base, ...redSpicy(p, js, listos) };
  if (p.juego === "tetris") return { ...base, ...redTetris(p, js, listos) };
  if (p.juego === "yemas") return { ...base, ...redYemas(p, js, listos) };
  if (p.juego === "clue") return { ...base, ...redClue(p, js, listos) };
  if (p.juego === "cantapollo") return { ...base, ...redCantapollo(p, js, listos) };
  if (p.juego === "minigolf") return { ...base, ...redMinigolf(p, js, listos) };
  if (p.juego === "ajedrez") return { ...base, ...redAjedrez(p, js) };
  if (p.juego === "pokemon") return { ...base, ...redPokemon(p, js, listos) };
  if (p.juego === "boxhead") return { ...base, ...redBoxhead(p, js, listos) };
  if (p.juego === "gato") return { ...base, ...redGato(p, js) };
  if (p.juego === "tulones") return { ...base, ...redTulones(p, js, listos) };
  if (p.juego === "hero") return { ...base, ...redHero(p, js, listos) };
  if (p.juego === "haxball") return { ...base, ...redHaxball(p, js, listos) };
  if (p.juego === "tenis") return { ...base, ...redTenis(p, js, listos) };
  if (p.juego === "pinta") return { ...base, ...redPinta(p, js, listos) };
  if (p.juego === "bt3") return { ...base, ...redBt3(p, js) };
  if (p.juego === "memazo") return { ...base, ...redMemazo(p, js, listos) };
  if (p.juego === "mkw") return { ...base, ...redMkw(p, js) };
  if (p.juego === "pool") return { ...base, ...redPool(p, js, listos) };
  if (p.juego === "typerace") return { ...base, ...redTyperace(p, js, listos) };
  if (p.juego === "basta") return { ...base, ...redBasta(p, js, listos) };
  if (p.juego === "topo") return { ...base, ...redTopo(p, js, listos) };
  if (p.juego === "garabato") return { ...base, ...redGarabato(p, js, listos) };
  if (p.juego === "trastienda") return { ...base, ...redTrastienda(p, js, listos) };
  if (p.juego === "yemas2") return { ...base, ...redYemas2(p, js, listos) };
  if (p.juego === "tapitas") return { ...base, ...redTapitas(p, js, listos) };
  return base;
}

/* ¿La partida está esperando algo de `uid`? Es lo que enciende el «Tu
   turno» del título de la pestaña. Los juegos por turnos lo dicen con
   `turno`; cartas y escondite eligen a la vez, y ahí «te toca» es «los
   demás ya pueden haber elegido y tú todavía no». La búsqueda del
   escondite no cuenta: los dos buscan a la vez desde que empieza, así
   que no hay nada que avisar que no se esté viendo ya. */
export function meToca(est, uid) {
  if (!est || !uid || !est.listos || est.fin || est.fase === "fin" || est.fase === "espera") return false;
  if (!(est.jugadores || []).some(j => j.uid === uid)) return false;
  if (est.fase === "esconder") return !(est.compromisos || {})[uid];
  if (est.rev && est.comp) return est.fase === "jugando" && !est.comp[uid];
  /* El UNO dice a quién espera en `debe`: a veces a varios (las monedas,
     las cartas boca abajo del reto del Liar's). */
  if (Array.isArray(est.debe)) return est.debe.includes(uid);
  return !!est.turno && est.turno === uid;
}

/* Cuánto de la partida se ha jugado, de 0 a 1. Solo lo usa la música,
   que acelera en el último tramo como en una recreativa: el tablero ya
   dice cuánto queda, así que no hace falta llevar la cuenta aparte.
   Cartas no tiene tablero que se llene; ahí cuentan las rondas que
   lleva ganadas quien va delante, sobre cinco. No es exacto —cinco
   cartas del mismo color no hacen trío— pero con tres ya puede haberlo,
   así que a partir de ahí el duelo puede acabar en cualquier ronda. Los juegos que no se prestan
   —el escondite va a reloj, Circuit Breakers trae su propia música—
   dan 0. */
export function progreso(est, juego) {
  if (!est || est.fase !== "jugando") return 0;
  const c = x => Math.max(0, Math.min(1, x || 0));
  if (juego === "cuadritos" && est.rayas) {
    const hechas = Object.keys(est.rayas).length;
    return c(hechas / (hechas + (est.restantes || 0)));
  }
  if (juego === "reversi" && est.lado) {
    const casillas = est.lado * est.lado - 4;
    return c((casillas - (est.libres || 0)) / casillas);
  }
  if (juego === "orbita" && est.total) return c((est.movs || 0) / est.total);
  /* En la reacción en cadena el tablero no se llena: se tiñe. Cuenta
     qué parte de lo ocupado es de quien va delante, y no antes de que
     todos hayan jugado dos veces — al principio uno solo ya es «todo». */
  if (juego === "cadena" && est.celdas) {
    if ((est.movs || 0) < 2 * (est.jugadores || []).length) return 0;
    const v = Object.values(est.celdas), tot = v.reduce((a, b) => a + b, 0);
    return tot ? c(Math.max(...v) / tot) : 0;
  }
  if (juego === "flip7" && est.puntos) return c(Math.max(0, ...Object.values(est.puntos)) / (est.meta || F7_META));
  /* En el cacho se van perdiendo dados: cuenta lo que ya no está en la mesa. */
  if (juego === "cacho" && est.inicial) return c(1 - (est.total || 0) / est.inicial);
  /* Tetris: cada pozo que cae acelera la batalla de bloques (desde el 70 %,
     así la música no espera al final para apurarse). */
  if (juego === "tetris" && est.jugadores && est.vivos) {
    const n = est.jugadores.length;
    return n > 1 ? c(0.7 + 0.3 * (n - est.vivos.length) / (n - 1)) : 0;
  }
  /* En el UNO cuenta lo cerca que está de quedarse sin cartas quien menos tiene. */
  if (juego === "uno" && est.cartas && est.etapa === "juego") {
    const q = (est.jugadores || []).map(j => j.uid).filter(u => !(est.fuera || {})[u] && !(est.elim || {})[u]);
    if (!q.length) return 0;
    return c((UNO_MANO - Math.min(...q.map(u => est.cartas[u]))) / (UNO_MANO - 1));
  }
  /* En Catan, lo cerca que está de la meta quien va primero. */
  if (juego === "catan" && est.vp) return c(Math.max(0, ...Object.values(est.vp)) / (est.meta || 10));
  /* En Presidente, lo que va de la ronda: cartas que ya salieron. */
  if (juego === "presidente" && est.R && est.etapa === "juego") {
    const q = Object.values(est.mano || {}).reduce((a, b) => a + b, 0);
    return c(1 - q / est.R.D);
  }
  /* En Spicy, lo más avanzado entre el Fin del Mundo y los trofeos. */
  if (juego === "spicy" && est.limite) return c(Math.max(est.robos / est.limite, (3 - est.libres) / 3));
  /* En El Topo, las tareas hechas o lo cerca que están los topos de igualar. */
  if (juego === "topo" && est.total) {
    const vivos = Object.keys(est.vivos || {}).filter(u => est.vivos[u] && !(est.fuera || {})[u]).length;
    return c(Math.max(est.progreso / est.total, est.toposVivos ? 2 * est.toposVivos / Math.max(1, vivos) : 0));
  }
  /* En Tetris, cuántos han caído ya. */
  if (juego === "tetris" && est.caidos) return c(est.caidos.length / Math.max(1, (est.jugadores || []).length - 1));
  /* En Yemas, lo cerca de la meta que está quien más bajas lleva. */
  if (juego === "clue" && est.sugerencias && globalThis.ClueMotor) return c(globalThis.ClueMotor.progreso(est));
  if (juego === "cantapollo" && est.rondasTotal && globalThis.CantaPolloMotor) return c(globalThis.CantaPolloMotor.progreso(est));
  if (juego === "minigolf" && est.pista && globalThis.MinigolfMotor) return c(globalThis.MinigolfMotor.progreso(est));
  /* En zombis, cuántos están caídos: el apuro sube cuando quedan pocos. */
  if (juego === "yemas2" && est.caidos) return c(est.caidos.length / Math.max(1, (est.vivos || []).length));
  if (juego === "yemas" && est.variante === "zombis") return c((est.caidos || []).length / Math.max(1, (est.vivos || []).length));
  if (juego === "yemas" && est.bajas) {
    const lider = est.puntosEq ? Math.max(0, ...Object.values(est.puntosEq)) : Math.max(0, ...Object.values(est.bajas));
    return c(lider / (est.meta || YM_META));
  }
  /* En Boxhead cooperativo, cuántos están caídos; en versus, la meta. */
  if (juego === "trastienda" && est.hechos) return c(Object.keys(est.hechos).length / Math.max(1, (est.jugadores || []).length));
  if (juego === "boxhead" && est.infectados) return c(est.infectados.length / Math.max(1, (est.jugadores || []).length));
  if (juego === "boxhead" && est.puntosEq) return c(Math.max(est.puntosEq.rojo, est.puntosEq.azul) / (est.meta || 2 * BX_METAS[1]));
  if (juego === "boxhead" && est.variante !== "versus") return c((est.caidos || []).length / Math.max(1, (est.jugadores || []).length));
  if (juego === "boxhead" && est.bajas) return c(Math.max(0, ...Object.values(est.bajas)) / (est.meta || BX_METAS[1]));
  /* En HaxBall, cuánto le falta al equipo que va ganando. */
  if (juego === "tenis" && est.jue) return c(Math.max(...est.jue) / (est.meta || 2));
  if (juego === "haxball" && est.goles) return c(Math.max(0, ...Object.values(est.goles)) / (est.meta || 5));
  /* En La Pinta, las rondas jugadas y lo pintada que va la de ahora. */
  if (juego === "pinta" && est.pintados) return c((est.ronda + (est.variante === "mancha" ? est.pintados.length / Math.max(1, (est.jugadores || []).length) : 0.5)) / (est.rondas || 4));
  /* En el ajedrez, el material que ya salió del tablero: con las damas
     cambiadas y media docena de piezas fuera es un final. */
  if (juego === "ajedrez" && est.material) return c(1 - (est.material.w + est.material.b) / 78);
  /* En el gato, las casillas (o los gatos pequeños) ya decididos. */
  if (juego === "gato" && est.tab) return c(est.movs / (est.variante === "super" ? 81 : 9));
  /* En Tulones, cuántos quedaron fuera de la torre. */
  if (juego === "tulones" && est.vivos) return c(1 - est.vivos.length / Math.max(1, (est.jugadores || []).length));
  /* En Memazo, las rondas y los memes ya calificados de la actual. */
  /* En Type Race, lo que lleva quien va delante (lo dice la pista en vivo,
     pero al registro solo llegan las metas: cuántos ya terminaron). */
  if (juego === "typerace" && est.etapa) return c(((est.k || 0) + (est.etapa === "resumen" ? 1 : est.etapa === "cierre" ? 0.9 : Object.keys(est.metas || {}).length / Math.max(1, (est.jugadores || []).length))) / Math.max(1, est.etapas || 1));
  if (juego === "memazo" && est.rondas) return c(((est.historial || []).length + (est.etapa === "votar" && est.total ? est.m / est.total : 0)) / est.rondas);
  /* En Basta, las rondas ya puntuadas (y la charla del final, tranquila: 0). */
  if (juego === "basta" && est.rondas && est.etapa !== "charla") return c(((est.historial || []).length + (est.etapa === "revisar" ? 0.5 : 0)) / est.rondas);
  /* En Dibuja Pro, los pasos (o turnos) hechos y los cuadernos ya abiertos. */
  if (juego === "garabato" && est.pasos) return c((est.etapa === "album" ? est.pasos + est.a : est.k) / (est.pasos + (est.vitrinas || 0)));
  if (juego === "cartas" && est.ganadas) return c(Math.max(0, ...Object.values(est.ganadas).map(g => g.length)) / 5);
  /* En el pool, cuántas de las quince bolas ya cayeron. */
  if (juego === "pool" && est.mesa) return c(1 - est.en / 15);
  if (juego === "tapitas" && est.goles) return c(Math.max(...est.goles) / est.meta);
  return 0;
}

/* ---------- Circuit Breakers ----------
   La física no pasa por aquí: la simula el propio juego (juegos/worms),
   que publica al final de cada turno una foto del estado como jugada
   `turno` con `k` (número de turno), `v` (los uid que siguen en pie),
   `d` (daño hecho por cada cuadrilla, en orden de asiento) y `ti` (qué
   cuadrilla jugó). Este reductor solo lee esas cabeceras, que es todo
   lo que la página necesita: quién juega, quién queda y quién ganó.

   Vale la *primera* foto de cada turno, igual que en el juego: si dos
   navegadores publican el mismo turno —el que jugó y el que lo releva
   porque se le cayó la red— el segundo llega tarde y no cuenta. */
const lista = x => Array.isArray(x) ? x : Object.values(x || {});

export function redWorms(p, js = jugadoresDe(p), listos = true) {
  const vistos = new Set(), fuera = {};
  let ultimo = null, turnos = 0, motivo = "";
  const ids = new Set(js.map(j => j.uid));
  for (const j of jugadasDe(p)) {
    if (j.t === "abandona") { if (ids.has(j.uid)) fuera[j.uid] = true; continue; }
    if (j.t !== "turno") continue;
    const k = +j.k;
    if (!(k > 0) || vistos.has(k)) continue;
    vistos.add(k); turnos++;
    if (!ultimo || k > +ultimo.k) ultimo = j;
  }
  const enPie = ultimo ? new Set(lista(ultimo.v).filter(u => ids.has(u))) : new Set(ids);
  const vivos = js.filter(j => enPie.has(j.uid) && !fuera[j.uid]);
  const d = ultimo ? lista(ultimo.d) : [];
  const puntos = {};
  js.forEach((j, i) => { puntos[j.uid] = Math.round(+d[i] || 0); });

  let ganador = null;
  if (listos && vivos.length <= 1) {
    ganador = vivos.length ? vivos[0].uid : "";
    /* Si alguien se fue y eso dejó la partida con uno, fue por abandono;
       si las cuadrillas cayeron combatiendo, es victoria (o apagón). */
    const sinAbandonos = js.filter(j => enPie.has(j.uid));
    motivo = sinAbandonos.length > 1 ? "abandono" : vivos.length ? "victoria" : "apagon";
  }
  let turno = "";
  if (vivos.length) {
    const ti = ultimo ? +ultimo.ti : -1;
    for (let n = 1; n <= js.length; n++) {
      const c = js[((ti + n) % js.length + js.length) % js.length];
      if (vivos.includes(c)) { turno = c.uid; break; }
    }
  }
  return {
    fase: !listos ? "espera" : ganador !== null ? "fin" : "jugando",
    turno, turnos, puntos, fuera,
    vivos: vivos.map(j => j.uid),
    ganador, motivo
  };
}

/* ---------- Yemas ----------
   El único juego de sala que es un shooter en tiempo real, y aun así el
   registro solo lleva lo que decide la partida: una jugada por muerte,
   `{t:"muere", uid, por, a, cab}`, que escribe **quien muere** (es su
   `uid` el que las reglas dejan escribir) nombrando a quien lo frió, con
   qué arma y si fue a la cabeza. Moverse, apuntar y disparar va por
   `vivo/<pid>/y/<uid>` y no deja rastro: nada se reconstruye de ahí.

   El límite honesto, dicho como en el escondite: sin un servidor que
   arbitre, cada navegador decide si lo alcanzaron. Un cliente modificado
   podría no morirse nunca; lo que no puede es anotarse bajas, porque una
   baja solo existe si la escribe el que murió.

   Gana el primero que llega a la `meta` de bajas, y la partida se congela
   en esa jugada: una muerte escrita después no cambia al ganador. Una baja
   de alguien que ya se fue, o sobre uno mismo, cuenta como muerte de la
   víctima y no le suma a nadie. `racha` son las bajas seguidas sin morir,
   que es lo que miran los logros.

   Hay tres variantes (`variante` de la sala, fuera de la lista blanca de
   `modo` a propósito, como las opciones de Catan):

   - **todos**: todos contra todos, lo de siempre.
   - **equipos**: rojo contra azul por asiento (pares rojo, impares azul,
     así que la sala se reparte sola al irse llenando). Suma el equipo; una
     baja sobre un compañero no cuenta, aunque el marco ya no deja herirlo.
   - **bandera**: cada equipo tiene una bandera en su base. Las banderas son
     estado de la partida, así que van al registro, escritas por quien las
     toca: `toma` (agarrar la del rival, en su base o en el suelo),
     `devuelve` (tocar la propia caída; con `auto` la manda cualquiera
     cuando lleva un rato en el suelo), `captura` (llevar la del rival a la
     base propia con la propia en casa) y la `muere` de quien la llevaba,
     que la deja en el suelo donde cayó (`x`, `z`). El orden del registro
     decide: si dos la toman a la vez, la primera jugada se la lleva y la
     segunda no existe.

   - **zombis**: todos juntos contra oleadas de huevos podridos. A los
     zombis los mueve el marco de uno de los jugadores (el «director»), así
     que no pasan por aquí; lo que sí es estado de la partida son las
     rondas y quién cayó. `{t:"ronda", r}` abre la ronda `r` (vale solo la
     siguiente a la actual, la escriba quien la escriba) y en ese momento
     todos los caídos vuelven. Cada `muere` deja al jugador caído y trae sus
     puntos (`pts`), sus zombis fritos (`zk`) y la ronda (`r`), que solo
     suben. Cuando todos los que siguen en la sala están caídos a la vez, se
     acabó: gana quien hizo más puntos (empate si nadie hizo ninguno), con
     `motivo: "zombis"`. Aquí nadie le hace bajas a nadie, y quedarse solo
     no gana por abandono: se sigue hasta caer.

   `largo` (0, 1, 2: corta, normal, larga) elige la meta de la variante en
   `YM_LARGOS`; una sala de antes, sin variante ni largo, lee su `meta`.
   Zombis no tiene meta.
   El ganador de las variantes por equipo es `"eq:rojo"` o `"eq:azul"`, y
   `ganoEn` es quien sabe que eso incluye a todo el equipo. */
export const YM_VARIANTES = { todos: "Todos contra todos", equipos: "Duelo por equipos", bandera: "Captura la bandera", zombis: "Zombis" };
export const YM_LARGOS = { todos: [10, 15, 25], equipos: [20, 30, 50], bandera: [1, 3, 5], zombis: [0, 0, 0] };
/* Los mapas de zombis (los clásicos de Black Ops). Solo cuentan en la
   variante zombis; la misma lista vive en juegos/yemas/js/mapas.js, que es
   la que los arma. */
export const YM_MAPAS = { nacht: "Nacht der Untoten", kino: "Kino der Toten", nuketown: "Nuketown Zombies", riese: "Der Riese", pueblo: "Pueblo" };
export const mapaYemas = p => Object.prototype.hasOwnProperty.call(YM_MAPAS, p && p.mapa) ? p.mapa : "nacht";
export const YM_EQUIPOS = ["rojo", "azul"];
export const YM_BASES = { rojo: [0, 29], azul: [0, -29] };
/* El `a` de una muerte es el id del arma: Batidora, Revuelta, Poché, el
   Huevo duro (la granada), la autodestrucción, la sartén (que fue un
   cuchillo, con el mismo id), la bazuca, la pistola, la espátula dorada y
   el mordisco de un zombi, en ese orden; después las tres que solo salen
   en zombis (Rayo batido, Amasadora, Huevera) y la Máquina de muerte de la
   bonificación. Los ids nunca se renumeran.

   Las armas aparecen tiradas en `YM_PUNTOS_ARMA` puntos del mapa, y cuál
   sale lo decide la semilla de la sala con el punto y el número de
   aparición (en el marco). Quién se la lleva es estado de la partida, así
   que va al registro: `{t:"recoge", uid, s, g}` toma la aparición `g` del
   punto `s`, y vale solo si es la siguiente a la última tomada ahí; si dos
   la agarran a la vez, la primera jugada se la lleva. Cuándo reaparece es
   cosa de cada pantalla (unos segundos después de verla tomada). */
export const YM_ARMAS = 14;
export const YM_PUNTOS_ARMA = 8;
export const YM_METAS = YM_LARGOS.todos;
export const YM_META = 15;
export function varianteYemas(p) {
  const v = p && p.variante;
  return Object.prototype.hasOwnProperty.call(YM_VARIANTES, v) ? v : "todos";
}
export function metaYemas(p) {
  const v = varianteYemas(p);
  const l = Math.floor(Number(p && p.largo));
  if ([0, 1, 2].includes(l)) return YM_LARGOS[v][l];
  const m = Math.floor(Number(p && p.meta));
  if (v === "todos" && YM_METAS.includes(m)) return m;
  return YM_LARGOS[v][1];
}
/* El equipo de cada uno; `null` en todos contra todos. Por defecto sale
   del asiento (pares rojo, impares azul), y cada jugador puede elegir el
   suyo con `{t:"equipo", uid, e}` mientras la partida no haya empezado de
   verdad: vale la última elección antes del primer suceso de juego
   (una muerte o un toque de bandera), así que el equipo no se cambia a
   media partida. Si al final un equipo queda vacío, con dos o más en la
   sala, se vuelve al reparto por asiento: una partida de uno contra nadie
   terminaría por abandono en el primer repintado. */
const YM_SUCESOS = new Set(["muere", "toma", "devuelve", "captura"]);
export function equiposYemas(p, js = jugadoresDe(p)) {
  const v = varianteYemas(p);
  if (v === "todos" || v === "zombis") return null;
  const porAsiento = {}, eq = {};
  js.forEach((j, i) => { porAsiento[j.uid] = eq[j.uid] = YM_EQUIPOS[i % 2]; });
  for (const j of jugadasDe(p)) {
    if (YM_SUCESOS.has(j.t)) break;
    if (j.t === "equipo" && eq[j.uid] && YM_EQUIPOS.includes(j.e)) eq[j.uid] = j.e;
  }
  const rojos = js.filter(j => eq[j.uid] === "rojo").length;
  if (js.length >= 2 && (rojos === 0 || rojos === js.length)) return porAsiento;
  return eq;
}
/* ¿`uid` está entre los que ganaron? Sirve para todos los juegos. */
export function ganoEn(p, ganador, uid) {
  if (!ganador || !uid) return false;
  if (ganador === uid) return true;
  if (!String(ganador).startsWith("eq:") || !p) return false;
  const eq = p.juego === "yemas" ? equiposYemas(p) : p.juego === "haxball" ? equiposHaxball(p) : p.juego === "pool" ? equiposPool(p) : p.juego === "tapitas" ? equiposTapitas(p) : p.juego === "boxhead" ? equiposBoxhead(p) : p.juego === "topo" ? equiposTopo(p) : p.juego === "trastienda" ? redTrastienda(p).equipos : p.juego === "yemas2" ? equiposYemas2(p) : p.juego === "minigolf" ? equiposMinigolf(p) : null;
  return !!eq && eq[uid] === ganador.slice(3);
}

export function redYemas(p, js = jugadoresDe(p), listos = true) {
  const ids = new Set(js.map(j => j.uid));
  const variante = varianteYemas(p);
  const meta = metaYemas(p);
  const eq = equiposYemas(p, js);
  const bajas = {}, muertes = {}, cabezas = {}, racha = {}, mejorRacha = {}, fuera = {}, capturasDe = {};
  for (const u of ids) { bajas[u] = 0; muertes[u] = 0; cabezas[u] = 0; racha[u] = 0; mejorRacha[u] = 0; capturasDe[u] = 0; }
  const puntosEq = { rojo: 0, azul: 0 }, capturas = { rojo: 0, azul: 0 };
  const banderas = {};
  for (const b of YM_EQUIPOS) banderas[b] = { e: "base", uid: "", x: YM_BASES[b][0], z: YM_BASES[b][1] };
  const aBase = b => { banderas[b] = { e: "base", uid: "", x: YM_BASES[b][0], z: YM_BASES[b][1] }; };
  const num = (x, d) => Number.isFinite(+x) && Math.abs(+x) < 60 ? Math.round(+x * 100) / 100 : d;
  const hist = [];
  const armas = {};
  let ganador = null, motivo = "", primera = "";
  // Zombis: la ronda, quién está caído y los puntos de cada uno.
  const zombis = variante === "zombis";
  let ronda = 1;
  const caidos = {}, ptsZ = {}, zk = {};
  for (const u of ids) { ptsZ[u] = 0; zk[u] = 0; }
  const entero = (x, max) => Number.isInteger(x) && x >= 0 && x <= max ? x : 0;
  const finZombis = () => {
    const activos = js.filter(x => !fuera[x.uid]);
    if (activos.length && !activos.every(x => caidos[x.uid])) return;
    let mejor = "", max = 0;
    for (const x of activos.length ? activos : js) if (ptsZ[x.uid] > max) { max = ptsZ[x.uid]; mejor = x.uid; }
    ganador = mejor;
    motivo = "zombis";
  };
  for (const j of jugadasDe(p)) {
    if (ganador !== null) break;
    if (j.t === "abandona") {
      if (ids.has(j.uid) && !fuera[j.uid]) {
        fuera[j.uid] = true;
        hist.push({ e: "sale", uid: j.uid });
        for (const b of YM_EQUIPOS) if (banderas[b].uid === j.uid) aBase(b);
        if (zombis && listos) finZombis();
      }
      continue;
    }
    if (!listos || !ids.has(j.uid) || fuera[j.uid]) continue;
    const u = j.uid;

    if (zombis) {
      if (j.t === "ronda") {
        if (j.r !== ronda + 1) continue;
        ronda = j.r;
        for (const k of Object.keys(caidos)) delete caidos[k];
        hist.push({ e: "ronda", r: ronda });
        continue;
      }
      if (j.t !== "muere") continue;
      muertes[u]++;
      caidos[u] = true;
      ptsZ[u] = Math.max(ptsZ[u], entero(j.pts, 1e8));
      zk[u] = Math.max(zk[u], entero(j.zk, 1e6));
      hist.push({ e: "baja", uid: "", v: u, a: entero(j.a, YM_ARMAS - 1), cab: false });
      finZombis();
      continue;
    }

    if (j.t === "recoge") {
      const s = j.s, g = j.g;
      if (!Number.isInteger(s) || s < 0 || s >= YM_PUNTOS_ARMA || !Number.isInteger(g)) continue;
      if (g !== (armas[s] ? armas[s].g : -1) + 1) continue;
      armas[s] = { g, uid: u };
      continue;
    }

    if (variante === "bandera" && (j.t === "toma" || j.t === "devuelve" || j.t === "captura")) {
      const b = j.b;
      if (!YM_EQUIPOS.includes(b)) continue;
      const f = banderas[b];
      if (j.t === "toma" && eq[u] !== b && f.e !== "lleva" && !YM_EQUIPOS.some(o => banderas[o].uid === u)) {
        banderas[b] = { e: "lleva", uid: u, x: f.x, z: f.z };
        hist.push({ e: "toma", uid: u, b });
      } else if (j.t === "devuelve" && f.e === "suelo" && (eq[u] === b || j.auto)) {
        aBase(b);
        hist.push({ e: "devuelve", uid: u, b, auto: !!j.auto });
      } else if (j.t === "captura" && f.e === "lleva" && f.uid === u && banderas[eq[u]].e === "base") {
        aBase(b);
        capturas[eq[u]]++;
        capturasDe[u]++;
        hist.push({ e: "captura", uid: u, b });
        if (capturas[eq[u]] >= meta) { ganador = "eq:" + eq[u]; motivo = "bandera"; }
      }
      continue;
    }

    if (j.t !== "muere") continue;
    const v = u, k = j.por;
    muertes[v]++;
    racha[v] = 0;
    for (const b of YM_EQUIPOS) if (banderas[b].uid === v) {
      banderas[b] = { e: "suelo", uid: "", x: num(j.x, banderas[b].x), z: num(j.z, banderas[b].z) };
      hist.push({ e: "suelta", uid: v, b });
    }
    const vale = typeof k === "string" && ids.has(k) && k !== v && !fuera[k] && (!eq || eq[k] !== eq[v]);
    const a = Number.isInteger(j.a) && j.a >= 0 && j.a <= YM_ARMAS - 1 ? j.a : 0;
    hist.push({ e: "baja", uid: vale ? k : "", v, a, cab: !!j.cab });
    if (!vale) continue;
    bajas[k]++;
    if (j.cab) cabezas[k]++;
    racha[k]++;
    if (racha[k] > mejorRacha[k]) mejorRacha[k] = racha[k];
    if (!primera) primera = k;
    if (eq) puntosEq[eq[k]]++;
    if (variante === "todos" && bajas[k] >= meta) { ganador = k; motivo = "meta"; }
    if (variante === "equipos" && puntosEq[eq[k]] >= meta) { ganador = "eq:" + eq[k]; motivo = "equipo"; }
  }
  const activos = js.filter(j => !fuera[j.uid]);
  if (ganador === null && listos && !zombis) {
    if (activos.length <= 1) {
      ganador = activos.length ? activos[0].uid : "";
      motivo = "abandono";
    } else if (eq) {
      const quedan = YM_EQUIPOS.filter(b => activos.some(j => eq[j.uid] === b));
      if (quedan.length === 1) { ganador = "eq:" + quedan[0]; motivo = "abandono"; }
    }
  }
  return {
    fase: !listos ? "espera" : ganador !== null ? "fin" : "jugando",
    turno: "", variante, meta, equipos: eq, bajas, muertes, cabezas, racha, mejorRacha, fuera, primera,
    puntosEq: eq ? (variante === "bandera" ? capturas : puntosEq) : null,
    capturas: capturasDe, banderas: variante === "bandera" ? banderas : null, armas,
    ronda: zombis ? ronda : 0, caidos: zombis ? Object.keys(caidos) : [], zombis: zombis ? zk : null,
    puntos: zombis ? ptsZ : bajas,
    vivos: activos.map(j => j.uid),
    hist: hist.slice(-40),
    ganador, motivo
  };
}

/* ---------- Clue ----------
   El motor entero vive en `juegos/clue/js/motor.js` (UMD, como el de
   Tetris): lo comparten la sala, el juego suelto y las pruebas. Este
   archivo no importa nada (las pruebas lo cargan en un `vm` quitándole
   los `export`), así que el motor llega por `globalThis.ClueMotor`, que
   deja puesto `clue.js` al importarlo. Aquí solo se le pasa el
   registro. Sus jugadores (asiento, ficha, promesa) no pisan los de la
   sala, que llevan foto y color para la cabecera. La exponenciación del
   póquer mental no pasa nunca por el reductor: la hace cada pantalla
   en `red.js`. */
export function redClue(p, js = jugadoresDe(p), listos = true) {
  const CM = globalThis.ClueMotor;
  if (!listos || !CM) return { fase: "espera", turno: "", debe: [], ganador: null, motivo: "" };
  const { jugadores, ...est } = CM.reducir(jugadasDe(p),
    js.map(j => ({ uid: j.uid, nombre: j.nombre, hmazo: j.hmazo || "" })),
    { semilla: p.semilla, cripto: true });
  return est;
}

/* ---------- ¡Canta, Pollo! ----------
   Como Clue: el motor vive en `juegos/cantapollo/js/motor.js` y llega por
   `globalThis.CantaPolloMotor`, que deja puesto `cantapollo.js`. */
export function redCantapollo(p, js = jugadoresDe(p), listos = true) {
  const CP = globalThis.CantaPolloMotor;
  if (!listos || !CP) return { fase: "espera", turno: "", debe: [], ganador: null, motivo: "" };
  return CP.reducir(jugadasDe(p), js.map(j => ({ uid: j.uid })), { semilla: p.semilla, ritmo: p.ritmo });
}

/* ---------- PRO GOLFITO ----------
   El motor vive en `juegos/minigolf/js/motor.js` y llega por
   `globalThis.MinigolfMotor`, que deja puesto `minigolf.js`. Cada golpe se
   vuelve a simular aquí (con memoria), así que nadie puede inventar dónde
   quedó su bola. */
export function redMinigolf(p, js = jugadoresDe(p), listos = true) {
  const MG = globalThis.MinigolfMotor;
  if (!listos || !MG) return { fase: "espera", turno: "", ganador: null, motivo: "" };
  const { semilla, campo, hoyos, variante, dificultad } = p;   // solo lo suyo: `pista` a mano es para las pruebas
  return MG.reducir(jugadasDe(p), js.map(j => ({ uid: j.uid })), { semilla, campo, hoyos, variante, dificultad, enLinea: true });
}
/* Para `ganoEn`: rojo los asientos pares, azul los impares. */
export function equiposMinigolf(p) {
  return ["mejor", "alterno"].includes(p.variante) ? Object.fromEntries(jugadoresDe(p).map((j, i) => [j.uid, i % 2 ? "azul" : "rojo"])) : null;
}

/* ---------- escondite ---------- */
function redEscondite(p, js) {
  const jug = jugadasDe(p);
  const comp = {}, sitios = {}, intentos = {};
  let ganador = null, motivo = "";
  for (const j of jug) {
    if (ganador || !js.some(x => x.uid === j.uid)) continue;
    if (j.t === "c" && !comp[j.uid]) comp[j.uid] = j.h;
    else if (j.t === "r" && comp[j.uid] && !sitios[j.uid] && sitioValido(j)) sitios[j.uid] = { x: j.x, y: j.y, traje: Number.isInteger(j.traje) && j.traje >= 0 && j.traje < TRAJES_N ? j.traje : 0, sal: j.sal, at: j.at || 0 };
    else if (j.t === "b" && js.every(x => sitios[x.uid])) {
      /* El acierto se recalcula aquí, no se cree lo que diga la jugada.
         En el momento de buscar el escondite del otro ya está revelado
         en el registro, así que los dos clientes pueden juzgar el clic
         igual — y uno que escribiera «ok: true» sobre un pinchazo en el
         cielo no engañaría a la pantalla del otro. */
      const dest = js.find(x => x.uid !== j.uid);
      const blanco = dest ? sitios[dest.uid] : null;
      const ok = !!blanco && acierta({ x: j.x, y: j.y }, blanco);
      (intentos[j.uid] = intentos[j.uid] || []).push({ x: j.x, y: j.y, ok, at: j.at || 0 });
      if (ok && !ganador) { ganador = j.uid; motivo = "encontrado"; }
    } else if (j.t === "abandona" && !ganador) {
      const otro = js.find(x => x.uid !== j.uid);
      if (otro) { ganador = otro.uid; motivo = "abandono"; }
    }
  }
  const todosComp = js.length >= 2 && js.every(j => comp[j.uid]);
  const todosRev = js.length >= 2 && js.every(j => sitios[j.uid]);
  let fase = "espera";
  if (js.length >= 2) fase = ganador ? "fin" : todosRev ? "buscar" : todosComp ? "revelar" : "esconder";
  const arranque = todosRev ? Math.max(...js.map(j => sitios[j.uid].at || 0)) : 0;
  return { fase, compromisos: comp, sitios, intentos, arranque, ganador, motivo };
}

/* ---------- cartas ---------- */
function redCartas(p, js) {
  const jug = jugadasDe(p);
  const ganadas = {}, usadas = {};
  for (const j of js) { ganadas[j.uid] = []; usadas[j.uid] = []; }
  const rondas = [];
  const semillas = {};
  let ronda = 0, comp = {}, rev = {};
  let ganador = null, motivo = "";

  const cierra = () => {
    const [a, b] = js;
    const ca = rev[a.uid], cb = rev[b.uid];
    const q = resuelveRonda(ca, cb);
    if (q === 1) ganadas[a.uid].push(ca);
    else if (q === 2) ganadas[b.uid].push(cb);
    rondas.push({ n: ronda, cartas: { [a.uid]: ca, [b.uid]: cb }, gana: q === 1 ? a.uid : q === 2 ? b.uid : "" });
    ronda++; comp = {}; rev = {};
    for (const j of js) {
      const t = victoriaCartas(ganadas[j.uid]);
      if (t && !ganador) { ganador = j.uid; motivo = "trio"; }
    }
  };

  for (const j of jug) {
    if (j.t === "s") {
      /* La semilla del mazo, revelada al acabar. Se lee **también con
         la partida ganada**, que es justo cuando llega: es lo que deja
         a la otra pantalla rehacer el mazo y auditar lo jugado. */
      if (!semillas[j.uid]) semillas[j.uid] = { sem: j.sem, sal: j.sal || "" };
      continue;
    }
    if (j.t === "abandona") {
      if (!ganador) { const o = js.find(x => x.uid !== j.uid); if (o) { ganador = o.uid; motivo = "abandono"; } }
      continue;
    }
    if (ganador) continue;
    if (j.t === "c" && !comp[j.uid]) comp[j.uid] = j.h;
    else if (j.t === "r" && !rev[j.uid] && comp[j.uid]) {
      /* La carta viene escrita en la jugada, porque el mazo del que
         sale es privado y la otra máquina no puede deducirla. Aquí solo
         se comprueba que sea una carta posible y que el índice no esté
         gastado; que sea la prometida lo comprueba `auditaCartas`, que
         necesita hash y por tanto no cabe en un reductor síncrono. */
      const carta = cartaLegal(j);
      if (!carta) continue;
      if (usadas[j.uid].indexOf(carta.i) >= 0) continue;
      rev[j.uid] = { i: carta.i, sal: j.sal || "", e: carta.e, c: carta.c, v: carta.v };
      usadas[j.uid].push(carta.i);
      if (js.length >= 2 && js.every(x => rev[x.uid])) cierra();
    }
  }
  const trio = ganador ? victoriaCartas(ganadas[ganador]) : null;
  return {
    fase: js.length < 2 ? "espera" : ganador ? "fin" : "jugando",
    ronda, comp, rev, ganadas, usadas, rondas, semillas, ganador, motivo, trio
  };
}

/* ---------- cuadritos ----------
   El único de los cuatro que admite más de dos. Con N jugadores hay
   dos cosas que dejan de ser lo que eran con dos:

   - **Abandonar no da la partida a nadie** mientras queden dos o más
     jugando. Quien se va deja de recibir turnos (`fuera`) y sus cajas
     se quedan donde están, porque el tablero las tiene pintadas y
     borrarlas cambiaría la partida de los demás a mitad. Solo cuando
     queda uno vivo gana él por abandono de los otros.
   - **El ganador es el máximo, y el empate es un empate a varios.**
     Con dos bastaba comparar; con seis hay que buscar el máximo y
     además comprobar que sea único, o el «ganador» sería el primero
     de la lista por casualidad. */
function redCuadritos(p, js, listos) {
  const lado = ladoDe(p);
  const jug = jugadasDe(p);
  const rayas = {};                     // clave → uid de quien la puso
  const cajas = {};                     // "f_c" → uid
  const puntos = {};
  const fuera = {};                     // uid → true si abandonó
  for (const j of js) puntos[j.uid] = 0;
  let turno = js.length ? js[0].uid : "";
  let ganador = null, motivo = "";
  const ultima = { clave: "", cajas: [] };

  const vivos = () => js.filter(x => !fuera[x.uid]);
  /* El siguiente que sigue en la partida. Se recorre la lista entera
     por si los de en medio se han ido; si no queda nadie más, el turno
     se queda quieto y el fin lo decide el bucle de fuera. */
  const siguiente = uid => {
    const i = js.findIndex(x => x.uid === uid);
    for (let k = 1; k <= js.length; k++) {
      const c = js[(i + k) % js.length];
      if (!fuera[c.uid]) return c.uid;
    }
    return uid;
  };

  for (const j of jug) {
    if (j.t === "abandona") {
      if (ganador !== null || fuera[j.uid]) continue;
      fuera[j.uid] = true;
      const quedan = vivos();
      if (quedan.length <= 1) {
        if (quedan.length === 1) { ganador = quedan[0].uid; motivo = "abandono"; }
        else { ganador = ""; motivo = "abandono"; }
      } else if (turno === j.uid) turno = siguiente(j.uid);
      continue;
    }
    if (j.t !== "l" || ganador !== null) continue;
    if (j.uid !== turno) continue;                       // fuera de turno: se ignora, no se cree
    const k = claveRaya(j.o, j.f, j.c);
    if (rayas[k] || !rayaValida(j.o, j.f, j.c, lado)) continue;
    rayas[k] = j.uid;
    const nuevas = cajasQueCierra(rayas, j.o, j.f, j.c, lado);
    for (const [f, c] of nuevas) { cajas[`${f}_${c}`] = j.uid; puntos[j.uid]++; }
    ultima.clave = k; ultima.cajas = nuevas;
    /* Cerrar caja da otro turno — es la regla que crea las cadenas y
       toda la estrategia del juego. */
    if (!nuevas.length) turno = siguiente(turno);
  }

  const llenas = Object.keys(cajas).length;
  const totales = (lado - 1) * (lado - 1);
  if (ganador === null && listos && llenas >= totales) {
    const candidatos = vivos().length ? vivos() : js;
    const tope = Math.max(...candidatos.map(x => puntos[x.uid] || 0));
    const mejores = candidatos.filter(x => (puntos[x.uid] || 0) === tope);
    if (mejores.length === 1) { ganador = mejores[0].uid; motivo = "puntos"; }
    else { ganador = ""; motivo = "empate"; }
  }
  return {
    fase: !listos ? "espera" : (ganador !== null ? "fin" : "jugando"),
    lado, rayas, cajas, puntos, fuera, turno, ultima, ganador, motivo,
    restantes: totalRayas(lado) - Object.keys(rayas).length
  };
}

/* ---------- reversi ---------- */
function redReversi(p, js) {
  const lado = REV_LADO;
  const jug = jugadasDe(p);
  const negras = js[0] ? js[0].uid : "";
  const blancas = js[1] ? js[1].uid : "";
  const listos = !!(negras && blancas);
  const otroDe = u => (u === negras ? blancas : negras);

  let tab = listos ? revInicial(negras, blancas, lado) : {};
  let turno = negras;                   // negras abren, como en el juego
  let pasa = "";                        // quién se ha quedado sin jugada
  let ganador = null, motivo = "";
  const ultima = { casilla: "", voltea: [] };

  /* A quién le toca después de mover. Si el otro no tiene casilla, el
     turno se queda donde estaba y se anota que ha pasado; si tampoco
     la tiene el que acaba de mover, la partida ha terminado y el turno
     se queda vacío, que es lo que lee el cierre de abajo. */
  const tras = (t, actual) => {
    const o = otroDe(actual);
    if (Object.keys(revJugadas(t, o, lado)).length) return { turno: o, pasa: "" };
    if (Object.keys(revJugadas(t, actual, lado)).length) return { turno: actual, pasa: o };
    return { turno: "", pasa: "" };
  };

  for (const j of jug) {
    if (j.t === "abandona") {
      if (ganador === null) {
        const o = otroDe(j.uid);
        if (o) { ganador = o; motivo = "abandono"; }
      }
      continue;
    }
    if (j.t !== "p" || ganador !== null || !listos || !turno) continue;
    if (j.uid !== turno) continue;                       // fuera de turno: no existe
    const caps = revCapturas(tab, j.f, j.c, j.uid, lado);
    if (!caps.length) continue;                          // ahí no se podía
    tab = Object.assign({}, tab, { [claveCasilla(j.f, j.c)]: j.uid });
    for (const [ff, cc] of caps) tab[claveCasilla(ff, cc)] = j.uid;
    ultima.casilla = claveCasilla(j.f, j.c);
    ultima.voltea = caps;
    const nx = tras(tab, j.uid);
    turno = nx.turno; pasa = nx.pasa;
  }

  const cuenta = revCuenta(tab);
  if (ganador === null && listos && !turno) {
    const a = cuenta[negras] || 0, b = cuenta[blancas] || 0;
    if (a > b) { ganador = negras; motivo = "fichas"; }
    else if (b > a) { ganador = blancas; motivo = "fichas"; }
    else { ganador = ""; motivo = "empate"; }
  }

  return {
    fase: !listos ? "espera" : (ganador !== null ? "fin" : "jugando"),
    lado, tab, turno, pasa, negras, blancas, cuenta,
    legales: turno ? revJugadas(tab, turno, lado) : {},
    ultima, ganador, motivo,
    libres: lado * lado - Object.keys(tab).length
  };
}

/* ---------- reacción en cadena ----------
   Cada celda aguanta tantos orbes como vecinas tiene menos uno: dos en
   una esquina, tres en un borde, cuatro en el centro. La que llega a su
   masa crítica estalla, manda un orbe a cada vecina y las hace suyas, y
   esas pueden estallar a su vez. Se pone en una celda vacía o propia.

   Tres cosas que sostienen el reductor:

   - **Las ondas son simultáneas.** En cada onda primero se vacían todas
     las celdas inestables y luego se reparten los orbes; hacerlo celda
     a celda daría un tablero distinto según el orden en que se
     recorran, y las dos pantallas tienen que llegar al mismo.
   - **Solo pueden ser inestables las celdas de quien mueve.** Antes de
     su jugada el tablero está quieto, y lo que estalla solo pinta del
     color de quien mueve. Así una onda nunca tiene dos dueños.
   - **La cadena se corta cuando no queda un orbe rival.** Con el
     tablero entero de un color, la reacción ya no tiene fin — cada
     onda alimenta a la siguiente —, y además ya no hace falta: ha
     ganado. `CR_TOPE` es solo una red por si acaso. En la primera
     vuelta no puede estallar nada (cada uno pone un único orbe en una
     celda vacía y la masa crítica mínima es dos), así que cuando algo
     estalla todos han jugado ya y «sin orbes rivales» es exactamente
     «sin rivales»: el corte nunca deja un tablero inestable a mitad de
     partida.

   Nadie queda fuera antes de haber jugado: al empezar todos tienen
   cero orbes, y eso no es haber perdido. Los orbes de quien abandona
   se quedan en el tablero —se pueden capturar— pero ya no cuentan como
   rivales. */
export const CR_MALLAS = {
  chica: { nombre: "Chica", filas: 7, cols: 5 },
  clasica: { nombre: "Clásica", filas: 9, cols: 6 },
  grande: { nombre: "Grande", filas: 12, cols: 8 }
};
export const CR_TOPE = 1000;

export function mallaDe(p) {
  const k = p && p.malla;
  return CR_MALLAS[k] ? k : "clasica";
}

export function crCritica(i, filas, cols) {
  const f = Math.floor(i / cols), c = i % cols;
  return (f > 0) + (f < filas - 1) + (c > 0) + (c < cols - 1);
}

export function crVecinas(i, filas, cols) {
  const f = Math.floor(i / cols), c = i % cols, v = [];
  if (f > 0) v.push(i - cols);
  if (f < filas - 1) v.push(i + cols);
  if (c > 0) v.push(i - 1);
  if (c < cols - 1) v.push(i + 1);
  return v;
}

/* Una onda: estallan a la vez las celdas de `estallan` y cada vecina
   recibe un orbe y pasa a ser de `uid`. Devuelve un tablero nuevo; la
   pantalla la usa también para animar la jugada paso a paso. */
export function crOnda(tab, estallan, uid, filas, cols) {
  const t = tab.slice();
  for (const i of estallan) {
    const n = t[i].n - crCritica(i, filas, cols);
    t[i] = n > 0 ? { u: t[i].u, n } : null;
  }
  for (const i of estallan) {
    for (const v of crVecinas(i, filas, cols)) t[v] = { u: uid, n: (t[v] ? t[v].n : 0) + 1 };
  }
  return t;
}

export const crInestables = (tab, filas, cols) => {
  const r = [];
  for (let i = 0; i < tab.length; i++) if (tab[i] && tab[i].n >= crCritica(i, filas, cols)) r.push(i);
  return r;
};

/* Pone un orbe de `uid` en `i` y deja correr la cadena. `rivales` es el
   conjunto de dueños cuyos orbes impiden dar la partida por acabada. */
export function crPon(tab, i, uid, filas, cols, rivales) {
  let t = tab.slice();
  t[i] = { u: uid, n: (t[i] ? t[i].n : 0) + 1 };
  const ondas = [];
  const hayRival = x => x.some(o => o && rivales.has(o.u));
  while (ondas.length < CR_TOPE) {
    const inest = crInestables(t, filas, cols);
    if (!inest.length || !hayRival(t)) break;
    ondas.push(inest);
    t = crOnda(t, inest, uid, filas, cols);
  }
  return { tab: t, ondas };
}

export function crCuenta(tab) {
  const orbes = {}, celdas = {};
  for (const o of tab) {
    if (!o) continue;
    orbes[o.u] = (orbes[o.u] || 0) + o.n;
    celdas[o.u] = (celdas[o.u] || 0) + 1;
  }
  return { orbes, celdas };
}

function redCadena(p, js, listos) {
  const malla = mallaDe(p);
  const { filas, cols } = CR_MALLAS[malla];
  let tab = new Array(filas * cols).fill(null);
  const fuera = {}, jugo = {}, caidos = {};
  let turno = js.length ? js[0].uid : "";
  let ganador = null, motivo = "", movs = 0, ultima = null;

  const vivo = uid => !fuera[uid] && !caidos[uid];
  const vivos = () => js.filter(x => vivo(x.uid));
  const siguiente = uid => {
    const k0 = js.findIndex(x => x.uid === uid);
    for (let k = 1; k <= js.length; k++) {
      const c = js[(k0 + k) % js.length];
      if (vivo(c.uid)) return c.uid;
    }
    return uid;
  };

  for (const j of jugadasDe(p)) {
    if (j.t === "abandona") {
      if (ganador !== null || fuera[j.uid] || !js.some(x => x.uid === j.uid)) continue;
      const tenia = turno === j.uid;
      fuera[j.uid] = true;
      const quedan = vivos();
      if (quedan.length <= 1) { ganador = quedan.length ? quedan[0].uid : ""; motivo = "abandono"; }
      else if (tenia) turno = siguiente(j.uid);
      continue;
    }
    if (j.t !== "p" || ganador !== null || !listos || j.uid !== turno) continue;
    const f = j.f, c = j.c;
    if (!Number.isInteger(f) || !Number.isInteger(c) || f < 0 || c < 0 || f >= filas || c >= cols) continue;
    const i = f * cols + c;
    if (tab[i] && tab[i].u !== j.uid) continue;          // celda ajena: no se puede
    const rivales = new Set(js.filter(x => x.uid !== j.uid && !fuera[x.uid]).map(x => x.uid));
    const antes = tab;
    const r = crPon(tab, i, j.uid, filas, cols, rivales);
    tab = r.tab;
    jugo[j.uid] = true;
    movs++;
    const { orbes } = crCuenta(tab);
    const caen = [];
    for (const x of js) {
      if (!vivo(x.uid) || !jugo[x.uid] || orbes[x.uid]) continue;
      caidos[x.uid] = true; caen.push(x.uid);
    }
    let capturadas = 0;
    for (let k = 0; k < tab.length; k++) if (tab[k] && tab[k].u === j.uid && antes[k] && antes[k].u !== j.uid) capturadas++;
    ultima = { uid: j.uid, i, f, c, antes, ondas: r.ondas, capturadas, caen, n: movs };
    const quedan = vivos();
    if (quedan.length <= 1) { ganador = quedan.length ? quedan[0].uid : j.uid; motivo = "reaccion"; }
    else turno = siguiente(j.uid);
  }

  const { orbes, celdas } = crCuenta(tab);
  /* Lo que se cuenta al final: los orbes de cada uno, y 0 a quien está
     fuera. El que abandona deja sus orbes en el tablero, y enseñarlos
     como suyos ponía en el cartel a un eliminado con su marca de antes. */
  const puntos = {};
  for (const x of js) puntos[x.uid] = fuera[x.uid] || caidos[x.uid] ? 0 : orbes[x.uid] || 0;
  return {
    fase: !listos ? "espera" : (ganador !== null ? "fin" : "jugando"),
    malla, filas, cols, tab, turno: ganador !== null ? "" : turno,
    fuera, caidos, jugo, cuenta: orbes, puntos, celdas, ultima, ganador, motivo, movs
  };
}

/* ============================================================
   7. Clasificación

   Tres puntos por victoria, uno por empate. Se suman en el cliente y
   cada uno escribe solo su propia fila — las reglas de la base no
   dejan otra cosa. Que las reglas comprueben además que `ultima`
   nombra una partida terminada en la que juega quien escribe, y que
   no es la misma que ya se contó, es lo que impide inventarse
   victorias sin necesidad de un servidor.
   ============================================================ */

/* Lo que el reductor no puede comprobar por sí mismo. Comprobarlo pide
   SHA-256, que es asíncrono, y el reductor es síncrono a propósito
   (corre en cada pintada). Así que se audita aparte, y las dos
   pantallas lo hacen: quien haga trampa no gana en silencio, sale su
   nombre en rojo en los dos navegadores.

   Con el mazo privado son **dos** candados, no uno:

   1. `ronda` — que la carta revelada sea la prometida al empezar la
      ronda. El compromiso se hace sobre `[i, e, c, v]`, la carta
      entera y no solo su índice: ahora la carta viaja escrita en la
      jugada, así que prometer un índice no dice nada de lo que se
      acabará enseñando.
   2. `mazo` — que esas cartas estuvieran de verdad en su mazo. Al
      entrar cada uno promete `hmazo` en su ficha (que las reglas
      dejan escribir una sola vez) y al acabar revela la semilla; con
      ella se rehace el mazo y se comprueba carta por carta. Es lo que
      impide inventarse un doce de fuego sin haberlo tenido nunca.

   La frontera honesta: quien cierre la pestaña antes del final no
   revela su semilla, y ese segundo candado se queda sin cerrar — el
   primero sigue en pie. Devuelve la lista de faltas; `ronda` es -1
   cuando la falta es del mazo entero y no de una ronda concreta. */
export async function auditaCartas(partida, estado) {
  const malas = [];
  const jug = jugadasDe(partida);
  const compHash = {};
  const semillas = {};
  const jugadas = {};               // uid -> cartas que ha enseñado
  let ronda = 0;
  const vistos = {};
  for (const j of jug) {
    if (j.t === "s") { if (!semillas[j.uid]) semillas[j.uid] = { sem: j.sem, sal: j.sal || "" }; continue; }
    if (j.t === "c" && compHash[j.uid + ":" + ronda] === undefined) compHash[j.uid + ":" + ronda] = j.h;
    else if (j.t === "r" && !vistos[j.uid + ":" + ronda]) {
      vistos[j.uid + ":" + ronda] = true;
      const carta = cartaLegal(j);
      const h = compHash[j.uid + ":" + ronda];
      if (!carta) malas.push({ uid: j.uid, ronda, que: "ronda" });
      else {
        if (h && !(await compromisoValido([carta.i, carta.e, carta.c, carta.v], j.sal || "", h)))
          malas.push({ uid: j.uid, ronda, que: "ronda" });
        (jugadas[j.uid] = jugadas[j.uid] || []).push(carta);
      }
      if (Object.keys(vistos).filter(k => k.endsWith(":" + ronda)).length >= (estado.jugadores || []).length) ronda++;
    }
  }

  /* Segunda pasada: el mazo. Solo de quien haya revelado su semilla,
     y solo si su ficha prometía una — una partida de antes de que
     esto existiera no tiene `hmazo` y no hay nada que comprobar. */
  for (const j of (estado.jugadores || [])) {
    const s = semillas[j.uid];
    if (!s || !j.hmazo) continue;
    let mal = !(await compromisoValido(s.sem, s.sal, j.hmazo));
    if (!mal) {
      const m = mazoDe(s.sem >>> 0, 0);
      for (const c of (jugadas[j.uid] || [])) {
        const real = m[c.i];
        if (!real || real.e !== c.e || real.c !== c.c || real.v !== c.v) { mal = true; break; }
      }
    }
    if (mal) malas.push({ uid: j.uid, ronda: -1, que: "mazo" });
  }
  return malas;
}

export const PUNTOS = { ganada: 3, empate: 1, perdida: 0 };

export function acumula(fila, resultado, partidaId, quien) {
  const f = Object.assign({
    nombre: "", foto: "", jugadas: 0, ganadas: 0, perdidas: 0, empates: 0,
    puntos: 0, racha: 0, mejorRacha: 0, ultima: "", at: 0
  }, fila || {});
  if (partidaId && f.ultima === partidaId) return null;      // ya contada
  f.jugadas++;
  if (resultado === "ganada") { f.ganadas++; f.racha++; }
  else if (resultado === "empate") { f.empates++; f.racha = 0; }
  else { f.perdidas++; f.racha = 0; }
  f.mejorRacha = Math.max(f.mejorRacha || 0, f.racha);
  f.puntos = (f.puntos || 0) + (PUNTOS[resultado] || 0);
  f.ultima = partidaId || "";
  f.at = Date.now();
  if (quien) { f.nombre = quien.nombre || f.nombre; f.foto = quien.foto || f.foto; }
  return f;
}

/* Orden de la tabla: puntos, luego victorias, luego menos partidas —
   quien gana lo mismo jugando menos, gana mejor. */
export function ordenaRanks(filas) {
  return (filas || []).slice().sort((a, b) =>
    (b.puntos || 0) - (a.puntos || 0) ||
    (b.ganadas || 0) - (a.ganadas || 0) ||
    (a.jugadas || 0) - (b.jugadas || 0) ||
    String(a.nombre || "").localeCompare(String(b.nombre || "")));
}

export function porcentaje(f) {
  const j = f.jugadas || 0;
  return j ? Math.round((f.ganadas || 0) * 100 / j) : 0;
}


/* ============================================================
   Órbita — honda gravitatoria por turnos

   Cada turno quien juega lanza una sonda desde su base con un vector
   (`{t:"lanza", uid, vx, vy}`, en centésimas). La sonda cae por el
   campo de gravedad del sol y de los planetas, y durante la simulación
   del turno *todo* lo que ya está en órbita se mueve con ella: los
   satélites de antes siguen dando vueltas y recogiendo estrellas para
   su dueño. Una sonda que pasa a menos de `OR_CHOQUE` de otra ajena las
   destruye a las dos (y si una era la recién lanzada, su dueño cobra el
   derribo); la que entra en un astro se estrella; la que se aleja del
   campo se pierde. Cada satélite vive `2·n` simulaciones.

   Todo es aritmética de coma flotante con + − × ÷ y raíz cuadrada, que
   IEEE fija bit a bit: las dos máquinas simulan lo mismo. Nada de
   senos ni arcotangentes aquí dentro; esos quedan para dibujar. La
   pantalla vuelve a correr `orTurno` desde `ultima.antes` para
   animarlo, así que lo que se ve no puede diferir de lo decidido. */
export const OR_W = 160, OR_H = 100, OR_DT = 0.05, OR_PASOS = 400, OR_VMAX = 8;
export const OR_ESTRELLAS = 14, OR_CAPTURA = 3.2, OR_CHOQUE = 2.8, OR_DERRIBO = 3, OR_MARGEN = 30;
export const OR_RONDAS = { 2: 7, 3: 6, 4: 5 };
const OR_BASES = { 2: [[6, 50], [154, 50]], 3: [[6, 50], [154, 20], [154, 80]], 4: [[6, 20], [154, 80], [154, 20], [6, 80]] };

function orDist2(ax, ay, bx, by) { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }

/* Los astros salen de la semilla pública: no hay nada que esconder. */
export function orMundo(semilla, n) {
  const r = rng((semilla ^ 0x0B17A) >>> 0);
  const bases = (OR_BASES[Math.max(2, Math.min(4, n))] || OR_BASES[2]).map(([x, y]) => ({ x, y }));
  const cuerpos = [{ x: 80, y: 50, r: 6, gm: 1000, sol: true }];
  const quiere = 2 + (r() < 0.5 ? 1 : 0);
  for (let i = 0; i < 400 && cuerpos.length < 1 + quiere; i++) {
    const x = 30 + r() * 100, y = 15 + r() * 70;
    if (orDist2(x, y, 80, 50) < 26 * 26) continue;
    if (bases.some(b => orDist2(x, y, b.x, b.y) < 32 * 32)) continue;
    if (cuerpos.some((c, k) => k && orDist2(x, y, c.x, c.y) < 28 * 28)) continue;
    cuerpos.push({ x, y, r: 3 + r() * 1.5, gm: 150 + r() * 150, tono: Math.floor(r() * 5) });
  }
  return { W: OR_W, H: OR_H, cuerpos, bases };
}

/* Rellena el cielo hasta OR_ESTRELLAS con su propio generador, que
   avanza a la par en las dos máquinas porque el estado es el mismo. */
function orRellena(mundo, estrellas, objetos, r, sig) {
  let tries = 0;
  while (estrellas.length < OR_ESTRELLAS && tries++ < 600) {
    const x = 14 + r() * (OR_W - 28), y = 6 + r() * (OR_H - 12);
    let cerca = Infinity, mal = false;
    for (const c of mundo.cuerpos) {
      const d = Math.sqrt(orDist2(x, y, c.x, c.y)) - c.r;
      if (d < 3) { mal = true; break; }
      if (d < cerca) cerca = d;
    }
    if (mal || mundo.bases.some(b => orDist2(x, y, b.x, b.y) < 18 * 18)) continue;
    if (estrellas.some(s => orDist2(x, y, s.x, s.y) < 36)) continue;
    if (objetos.some(o => orDist2(x, y, o.x, o.y) < 25)) continue;
    const nova = r() < 0.08;
    const v = nova ? 5 : cerca < 6 ? 3 : cerca < 14 ? 2 : 1;
    estrellas.push({ id: sig.n++, x, y, v });
  }
}

/* Un turno de simulación: mueve todo `OR_PASOS` pasos y devuelve lo
   que pasó. `alPaso(i, objetos)` es para la pantalla, que dibuja. */
export function orTurno(mundo, objetos0, estrellas0, alPaso) {
  const objetos = objetos0.map(o => ({ ...o }));
  let estrellas = estrellas0.slice();
  const eventos = [], ganado = {};
  const suma = (u, v) => { ganado[u] = (ganado[u] || 0) + v; };
  const cs = mundo.cuerpos;
  for (let paso = 0; paso < OR_PASOS; paso++) {
    for (const o of objetos) {
      if (!o.vivo) continue;
      let ax = 0, ay = 0;
      for (const c of cs) {
        const dx = c.x - o.x, dy = c.y - o.y;
        const d2 = dx * dx + dy * dy + 1, d = Math.sqrt(d2);
        const f = c.gm / (d2 * d);
        ax += dx * f; ay += dy * f;
      }
      o.vx += ax * OR_DT; o.vy += ay * OR_DT;
      o.x += o.vx * OR_DT; o.y += o.vy * OR_DT;
    }
    for (const o of objetos) {
      if (!o.vivo) continue;
      const c = cs.find(c => orDist2(o.x, o.y, c.x, c.y) < c.r * c.r);
      if (c) { o.vivo = false; eventos.push({ p: paso, k: "cae", id: o.id, u: o.u, x: o.x, y: o.y }); continue; }
      if (o.x < -OR_MARGEN || o.y < -OR_MARGEN || o.x > OR_W + OR_MARGEN || o.y > OR_H + OR_MARGEN) {
        o.vivo = false; eventos.push({ p: paso, k: "pierde", id: o.id, u: o.u, x: o.x, y: o.y });
      }
    }
    for (let a = 0; a < objetos.length; a++) {
      const A = objetos[a];
      if (!A.vivo) continue;
      for (let b = a + 1; b < objetos.length; b++) {
        const B = objetos[b];
        if (!B.vivo || B.u === A.u || orDist2(A.x, A.y, B.x, B.y) >= OR_CHOQUE * OR_CHOQUE) continue;
        A.vivo = B.vivo = false;
        const quien = A.nueva ? A.u : B.nueva ? B.u : "";
        if (quien) suma(quien, OR_DERRIBO);
        eventos.push({ p: paso, k: "choque", ids: [A.id, B.id], us: [A.u, B.u], x: (A.x + B.x) / 2, y: (A.y + B.y) / 2, quien, v: quien ? OR_DERRIBO : 0 });
        break;
      }
    }
    if (estrellas.length) {
      const quedan = [];
      for (const s of estrellas) {
        const o = objetos.find(o => o.vivo && orDist2(o.x, o.y, s.x, s.y) < OR_CAPTURA * OR_CAPTURA);
        if (!o) { quedan.push(s); continue; }
        o.n = (o.n || 0) + 1; o.pts = (o.pts || 0) + s.v;
        suma(o.u, s.v);
        eventos.push({ p: paso, k: "estrella", id: o.id, u: o.u, x: s.x, y: s.y, v: s.v, s: s.id, nueva: !!o.nueva, n: o.n });
      }
      estrellas = quedan;
    }
    if (alPaso) alPaso(paso, objetos, estrellas);
  }
  const siguen = [];
  for (const o of objetos) {
    if (!o.vivo) continue;
    o.vida -= 1; o.nueva = false;
    if (o.vida <= 0) { eventos.push({ p: OR_PASOS, k: "apaga", id: o.id, u: o.u, x: o.x, y: o.y, n: o.n || 0 }); continue; }
    siguen.push(o);
  }
  return { objetos: siguen, estrellas, eventos, ganado };
}

export function orVelocidad(j) {
  if (!Number.isInteger(j.vx) || !Number.isInteger(j.vy)) return null;
  let vx = j.vx / 100, vy = j.vy / 100;
  const m = Math.sqrt(vx * vx + vy * vy);
  if (!(m > 0.2)) return null;
  if (m > OR_VMAX) { vx *= OR_VMAX / m; vy *= OR_VMAX / m; }
  return { vx, vy };
}

/* La simulación entera cuesta unos milisegundos, pero el reductor
   corre en cada repintado: se recuerda la última respuesta por sala. */
const orCache = new Map();

export function redOrbita(p, js = jugadoresDe(p), listos = true) {
  const jugadas = jugadasDe(p);
  const clave = [p.semilla, listos, js.map(x => x.uid).join(","), jugadas.map(j => j.k + j.t + (j.uid || "")).join("|")].join("#");
  const hit = orCache.get(p.semilla + ":" + js.map(x => x.uid).join(","));
  if (hit && hit.clave === clave) return hit.est;
  const est = redOrbitaCalc(p, js, listos, jugadas);
  orCache.set(p.semilla + ":" + js.map(x => x.uid).join(","), { clave, est });
  if (orCache.size > 12) orCache.delete(orCache.keys().next().value);
  return est;
}

function redOrbitaCalc(p, js, listos, jugadas) {
  const n = js.length;
  const mundo = orMundo(p.semilla || 1, n);
  const rondas = OR_RONDAS[Math.max(2, Math.min(4, n))] || 7;
  const rE = rng(((p.semilla || 1) ^ 0x5A7E11) >>> 0);
  const sig = { n: 0 };
  let objetos = [], estrellas = [];
  orRellena(mundo, estrellas, objetos, rE, sig);
  const puntos = {}, lanzados = {}, fuera = {}, capturas = {}, derribos = {};
  js.forEach(x => { puntos[x.uid] = 0; lanzados[x.uid] = 0; capturas[x.uid] = 0; derribos[x.uid] = 0; });
  let turno = js.length ? js[0].uid : "", ganador = null, motivo = "", ultima = null, movs = 0, idSig = 0;
  const hist = [];
  const activos = () => js.filter(x => !fuera[x.uid]);
  const siguiente = uid => {
    const k0 = js.findIndex(x => x.uid === uid);
    for (let k = 1; k <= js.length; k++) {
      const c = js[(k0 + k) % js.length];
      if (!fuera[c.uid] && lanzados[c.uid] < rondas) return c.uid;
    }
    return "";
  };
  const cierra = () => {
    const a = activos();
    const max = Math.max(...a.map(x => puntos[x.uid]));
    const top = a.filter(x => puntos[x.uid] === max);
    ganador = top.length === 1 ? top[0].uid : "";
    motivo = ganador ? "estrellas" : "empate";
  };

  for (const j of jugadas) {
    if (ganador !== null || !js.some(x => x.uid === j.uid)) continue;
    if (j.t === "abandona") {
      if (fuera[j.uid]) continue;
      fuera[j.uid] = true;
      objetos = objetos.filter(o => o.u !== j.uid);
      const a = activos();
      if (a.length <= 1) { ganador = a.length ? a[0].uid : ""; motivo = "abandono"; continue; }
      if (turno === j.uid || fuera[turno]) turno = siguiente(j.uid);
      if (!turno) cierra();
      continue;
    }
    if (j.t !== "lanza" || !listos || j.uid !== turno) continue;
    const v = orVelocidad(j);
    if (!v) continue;
    const b = mundo.bases[js.findIndex(x => x.uid === j.uid)];
    const lanza = { id: idSig++, u: j.uid, x: b.x, y: b.y, vx: v.vx, vy: v.vy, vida: 2 * activos().length, vivo: true, nueva: true, n: 0, pts: 0 };
    const antes = { objetos, estrellas };
    const res = orTurno(mundo, [...objetos.map(o => ({ ...o, vivo: true })), lanza], estrellas);
    for (const u in res.ganado) puntos[u] += res.ganado[u];
    for (const e of res.eventos) {
      if (e.k === "estrella") capturas[e.u]++;
      if (e.k === "choque" && e.quien) derribos[e.quien]++;
    }
    objetos = res.objetos.map(o => { const c = { ...o }; delete c.vivo; return c; });
    estrellas = res.estrellas;
    orRellena(mundo, estrellas, objetos, rE, sig);
    lanzados[j.uid]++;
    movs++;
    ultima = { k: j.k, uid: j.uid, n: movs, antes, lanza: { ...lanza }, eventos: res.eventos, ganado: res.ganado };
    hist.push({ uid: j.uid, ganado: res.ganado, eventos: res.eventos.map(e => ({ k: e.k, u: e.u, v: e.v, quien: e.quien, us: e.us, nueva: e.nueva, n: e.n })) });
    if (hist.length > 40) hist.shift();
    turno = siguiente(j.uid);
    if (!turno) cierra();
  }
  const fase = !listos ? "espera" : ganador !== null ? "fin" : "jugando";
  const total = rondas * n;
  return { fase, mundo, W: OR_W, H: OR_H, cuerpos: mundo.cuerpos, bases: mundo.bases,
    objetos, estrellas, puntos, capturas, derribos, lanzados, rondas, total, movs,
    ronda: Math.min(rondas, 1 + Math.min(...activos().map(x => lanzados[x.uid]).concat([rondas]))),
    turno: fase === "jugando" ? turno : "", ultima, hist, fuera, ganador, motivo };
}

/* ============================================================
   8. Flip 7 — Normal, Vengeance y Super Vengeance

   Un juego de pedir carta o plantarse. Cada uno va poniendo números
   delante; si repite uno se pasa y se queda la ronda sin nada, y quien
   junta siete números distintos cierra la ronda de golpe con un bono
   de quince. Gana quien acaba una ronda con 200 o más, y más que nadie.

   **El mazo es compartido y aquí no hay un servidor que baraje.** En
   cartas cada uno roba de su propio mazo; aquí todos roban del mismo
   montón, así que nadie puede tener la baraja: el que la tuviera sabría
   qué sale antes de decidir si pide. Cada carta sale entonces de **dos
   aportes**, el de quien la recibe y el del siguiente asiento
   (`ayudante`), y cada aporte es un número que ya estaba decidido
   antes de empezar: los primeros 32 bits de SHA-256 de
   `semilla:sal:n`, con la semilla y la sal privadas que la ficha
   promete en `hmazo` y `n` el número de carta de la partida. Así:

   - **Nadie puede calcular la siguiente carta** antes de que el otro
     publique su aporte, porque no conoce su semilla. Quien pide carta
     manda el suyo dentro de la propia jugada (`pide`), y el ayudante
     lo manda solo, desde su navegador, en cuanto ve el robo pendiente.
   - **Nadie puede escoger la carta** publicando otro número: al acabar
     cada uno revela semilla y sal (`{t:"s"}`) y `auditaFlip7` rehace
     todos sus aportes. Quien mintió sale en rojo en todas las pantallas.
   - La frontera honesta: quien publica segundo *ve* la carta un
     instante antes que los demás (no puede cambiarla), y quien cierre
     la pestaña antes de revelar deja sus aportes sin comprobar — la
     pantalla lo dice en vez de darlos por buenos.
   - **Los suplentes** (`aportesDe`): si falta uno de los dos
     designados — una pestaña dormida, un móvil bloqueado — la mesa
     entera se quedaba esperando para siempre. Si los dos están, salen
     ellos; si no, la carta sale de los primeros K presentes en orden de
     preferencia (el receptor y luego los demás por distancia en la
     mesa), con K = max(2, min(3, sentados − 1)) y los valores
     combinados `[a0, a1 ^ a2]`. Con dos en la mesa no hay suplente. La
     pantalla de un suplente espera 6 s más 2 s por puesto antes de
     mandar el suyo, pero eso no lo puede exigir el reductor (las
     jugadas no llevan hora), así que el precio queda dicho: un ayudante
     con un cliente trucado puede callarse para que la carta la echen
     los suplentes — la vuelve a sortear, no la escoge — y con tres en
     la mesa un suplente con prisa puede adelantarse. Todo aporte sigue
     pasando por la auditoría.

   El montón es una lista de índices que empieza en el orden canónico;
   cada robo quita la posición `indiceF7(aportes) % largo`, y cuando se
   vacía se rellena con el descarte. Las cartas que están en la mesa al
   acabar una ronda van al descarte, como en la caja.

   **Las reglas se encadenan, y por eso el reductor lleva una pila de
   tareas**: una carta de acción repartida manda elegir objetivo, un
   «voltea tres» hace robar tres veces a otro, y las acciones que salen
   *durante* esas tres se apartan y se resuelven al final si quien las
   sacó sigue en pie. Cada tarea espera una de tres cosas — aportes para
   robar, una decisión (pedir o plantarse) o una elección (a quién, qué
   carta) — y `avanza()` las va sacando hasta dar con una que espera.
   ============================================================ */

export const F7_META = 200;
export const F7_BONO = 15;
export const F7_SIETE = 7;

/* Los tres modos, de menos a más malicia. `venganza` es la clave que ya
   está escrita en las salas y en las reglas de la base; lo que se lee en
   pantalla es la etiqueta. Super Vengeance es Vengeance con más cartas y
   dos reglas más (`golpeF7` y el bono del Flip 7 a elegir). */
export const MODOS_F7 = { normal: "Normal", venganza: "Vengeance", super: "Super Vengeance" };
export const modoF7 = p => (p && (p.modo === "venganza" || p.modo === "super")) ? p.modo : "normal";

/* Los dos mazos, carta a carta. El índice en la lista es la identidad
   de la carta, y es lo único que viaja: el reductor, la pantalla y la
   auditoría leen de aquí qué es. Normal: 94 cartas (un 0, n copias de
   cada n del 1 al 12, +2…+10 y ×2, y tres de cada acción). Con
   venganza: 108 (el Cero, n copias del 1 al 13 con un 7 gafe y un 13
   de la suerte entre ellas, −2…−10 y ÷2, y dos de cada acción). Super
   Vengeance: las 108 de Vengeance en el mismo orden y, detrás, 24 más —
   catorce 14 (uno vale −14 y otro 0, y dos cualesquiera de ellos pasan),
   tres segundas oportunidades, dos cambios de mano, dos fulminar y tres
   comodines —, 132 en total. */
function construyeMazoF7(modo) {
  const m = [];
  const pon = c => m.push(Object.freeze(Object.assign({ i: m.length }, c)));
  const venganza = modo !== "normal";
  const tope = venganza ? 13 : 12;
  pon(venganza ? { k: "n", v: 0, cero: true } : { k: "n", v: 0 });
  for (let v = 1; v <= tope; v++) for (let c = 0; c < v; c++) {
    const x = { k: "n", v };
    if (venganza && v === 7 && c === 0) x.gafe = true;
    if (venganza && v === 13 && c === 0) x.suerte = true;
    pon(x);
  }
  for (const v of [2, 4, 6, 8, 10]) pon({ k: "m", v: venganza ? -v : v });
  pon(venganza ? { k: "m", v: 0, mitad: true } : { k: "m", v: 0, doble: true });
  const acciones = venganza ? ["cuatro", "otra", "cambia", "roba", "tira"] : ["congela", "tres", "segunda"];
  for (const a of acciones) for (let c = 0; c < (venganza ? 2 : 3); c++) pon({ k: "a", a });
  if (modo === "super") {
    for (let c = 0; c < 14; c++) pon({ k: "n", v: c === 0 ? -14 : c === 1 ? 0 : 14, catorce: true });
    for (const [a, k] of [["segunda", 3], ["trueca", 2], ["mata", 2], ["comodin", 3]]) for (let c = 0; c < k; c++) pon({ k: "a", a });
  }
  return Object.freeze(m);
}
const mazosF7 = {};
export const mazoF7 = modo => mazosF7[modo] || (mazosF7[modo] = construyeMazoF7(modo));

/* El comodín no trae número: vale el que eligió quien lo jugó, y ese
   valor vive fuera de la carta (`com`, id → valor), porque la misma
   carta puede volver a salir y valer otra cosa. Como se busca por el id,
   viaja con la carta si alguien la roba o la cambia. */
export const valorCartaF7 = (c, com) => c.a === "comodin" ? Number((com || {})[c.i]) || 0 : c.v;
/* Con qué cuenta para repetir: su valor, salvo los catorce, que chocan
   entre sí valgan lo que valgan (−14, 0 o 14). Un comodín que vale 14
   cuenta como un catorce más. */
const claveF7 = (c, com) => c.catorce ? 14 : valorCartaF7(c, com);
/* Va en la fila de números y no con los modificadores: los números y el
   comodín, que una vez jugado es un número más. */
export const esNumeroF7 = c => c.k === "n" || c.a === "comodin";

/* ¿Esta fila de números se puede tener sin haberse pasado? Una sola
   copia de cada valor; con venganza, el 13 admite un segundo si uno de
   los dos es el de la suerte. */
export function lineaValidaF7(nums, modo, com) {
  const M = mazoF7(modo), cuenta = {};
  let suerte = false;
  for (const id of nums) {
    const c = M[id], k = claveF7(c, com);
    cuenta[k] = (cuenta[k] || 0) + 1;
    if (c.suerte) suerte = true;
  }
  for (const v in cuenta) {
    const tope = modo !== "normal" && Number(v) === 13 && suerte ? 2 : 1;
    if (cuenta[v] > tope) return false;
  }
  return true;
}

/* Lo que vale una fila si la ronda acabara ahora. Normal: números,
   ×2 (solo a los números), más los modificadores, más 15 por Flip 7.
   Con venganza: números, ÷2 redondeando hacia abajo, menos los
   negativos, nunca por debajo de cero, y 15 por Flip 7; quien tiene
   el Cero se queda en nada salvo que haga Flip 7. Super Vengeance igual,
   con tres diferencias: nada satura en cero (con el −14 y los «menos
   algo» la ronda puede quedar en negativo, y eso se le resta al total);
   si los números suman justo 0, los modificadores no se aplican aquí
   sino al total (`golpeF7`); y quien gastó su Flip 7 en quitarle 15 a
   otro (`l.bono`, el uid de ese otro) no se los suma. */
export function valorLineaF7(l, modo, com) {
  if (!l || l.estado === "pasa" || l.estado === "fuera") return 0;
  const M = mazoF7(modo);
  let s = numerosF7(l, modo, com);
  const mods = l.mods.map(id => M[id]);
  if (modo === "normal") {
    if (mods.some(c => c.doble)) s *= 2;
    s += mods.reduce((a, c) => a + c.v, 0);
  } else if (modo !== "super") {
    if (mods.some(c => c.mitad)) s = Math.floor(s / 2);
    s = Math.max(0, s + mods.reduce((a, c) => a + c.v, 0));
  } else if (s !== 0) {
    if (mods.some(c => c.mitad)) s = Math.floor(s / 2);
    s += mods.reduce((a, c) => a + c.v, 0);
  }
  return s + (l.f7 && !l.bono ? F7_BONO : 0);
}

/* Lo que suman los números de una fila, antes de modificadores y bono.
   Con venganza el Cero la deja en nada salvo con Flip 7. En Vengeance
   nunca baja de cero; en Super Vengeance sí (el 14 que vale −14, un
   comodín bajo), y esa ronda negativa se resta del total. */
function numerosF7(l, modo, com) {
  if (!l || l.estado === "pasa" || l.estado === "fuera") return 0;
  const M = mazoF7(modo);
  const s = l.nums.reduce((a, id) => a + valorCartaF7(M[id], com), 0);
  if (modo === "normal") return s;
  if (!l.f7 && l.nums.some(id => M[id].cero)) return 0;
  return modo === "super" ? s : Math.max(0, s);
}

/* Super Vengeance: los «menos algo» y el ÷2 pegan a la ronda, pero si en
   la ronda no sumaste nada —te pasaste, te fulminaron, tienes el Cero
   sin Flip 7, no tienes números— pegan al total acumulado. Devuelve lo
   que le toca al total (primero `mitad`, luego `resta`) o null; se
   aplica al cerrar la ronda (`aplicaGolpeF7`) y el total puede quedar
   en negativo. Una ronda que ya es negativa no pasa por aquí: los
   modificadores se le aplican a ella y todo baja al total igual. */
export function golpeF7(l, modo, com) {
  if (modo !== "super" || !l || l.estado === "fuera" || !l.mods.length) return null;
  const M = mazoF7(modo), mods = l.mods.map(id => M[id]);
  const mitad = mods.some(c => c.mitad), resta = mods.reduce((a, c) => a + c.v, 0);
  if (!mitad && !resta) return null;
  if (numerosF7(l, modo, com) !== 0) return null;
  return { mitad, resta };
}
export const aplicaGolpeF7 = (total, g) => (g.mitad ? Math.floor(total / 2) : total) + g.resta;

/* El aporte de un jugador a la carta número `n`. Lleva la sal además
   de la semilla porque la semilla son 32 bits: con solo ella, un aporte
   publicado se podría invertir por fuerza bruta y el resto de la
   partida quedaría a la vista. */
export async function aporteF7(sem, sal, n) {
  const d = new TextEncoder().encode(`${sem >>> 0}:${sal || ""}:${n}`);
  const h = await globalThis.crypto.subtle.digest("SHA-256", d);
  return new DataView(h).getUint32(0);
}

/* De dos aportes, una posición en el montón. Mezcla también `n` para
   que dos robos con los mismos aportes no caigan en el mismo sitio. */
export function indiceF7(va, vb, n, largo) {
  const s = ((va >>> 0) ^ Math.imul(((vb >>> 0) ^ Math.imul(n + 1, 0x85EBCA6B)) >>> 0, 0x9E3779B1)) >>> 0;
  return Math.floor(rng(s)() * largo);
}

function redFlip7(p, js, listos) {
  const modo = modoF7(p), M = mazoF7(modo), V = modo !== "normal", S = modo === "super";
  const fuera = {}, puntos = {}, semillas = {}, aportes = {};
  for (const j of js) puntos[j.uid] = 0;
  let lin = {}, pila = [], mazo = M.map(c => c.i), descarte = [];
  let com = {};                                  // comodines jugados esta ronda: id → valor
  let n = 0, ronda = 0, reparte = "", viva = false, cierra = false;
  let ganador = null, motivo = "", ultima = null, finRonda = null;
  const hist = [], rondas = [];

  const suceso = e => { hist.push(e); if (hist.length > 40) hist.shift(); };
  const esta = u => !fuera[u];
  const enPie = u => !!lin[u] && (lin[u].estado === "activo" || lin[u].estado === "planta");
  const activo = u => !!lin[u] && lin[u].estado === "activo";
  const tieneCero = u => V && !!lin[u] && lin[u].nums.some(id => M[id].cero);
  /* El primero después de `u` que cumple `ok`, dando la vuelta a la
     mesa; `u` mismo es el último candidato. */
  const tras = (u, ok) => {
    const k0 = js.findIndex(x => x.uid === u);
    for (let k = 1; k <= js.length; k++) {
      const c = js[(k0 + k + js.length) % js.length];
      if (ok(c.uid)) return c.uid;
    }
    return null;
  };
  const ayudante = u => tras(u, x => x !== u && esta(x));
  const aportantes = u => { const b = ayudante(u); return b ? [u, b] : [u]; };
  /* Quién puede aportar al robo de `u`, por orden de preferencia: él,
     su ayudante y, detrás, el resto de la mesa en el orden de los
     asientos. Los dos primeros son los de siempre; los demás son los
     suplentes, que sólo cuentan si falta uno de aquellos. */
  const preferencia = u => [u].concat(uids(x => x !== u && esta(x))
    .sort((x, y) => distancia(u, x) - distancia(u, y)));
  const distancia = (u, x) => {
    const a = js.findIndex(q => q.uid === u), b = js.findIndex(q => q.uid === x);
    return (b - a + js.length) % js.length;
  };
  /* Cuántos aportes hacen falta cuando no están los dos designados:
     dos con tres jugadores en la mesa, tres con cuatro o más. Con tres,
     un suplente que se adelante no puede forzar la carta que ya conoce:
     le falta el aporte de otro que no ve. */
  const cupoSuplencia = () => Math.max(2, Math.min(3, uids(esta).length - 1));
  /* Los dos aportes con los que sale la carta `nn` para `u`, o null si
     todavía no alcanzan. Primero los designados; si alguno no está (una
     pestaña dormida, un móvil bloqueado, alguien que cerró sin
     abandonar), los primeros que hayan llegado por orden de preferencia. */
  const aportesDe = (u, nn) => {
    const a = aportes[nn] || {}, quien = aportantes(u);
    if (quien.every(x => a[x] !== undefined)) return [a[quien[0]], quien[1] ? a[quien[1]] : 0];
    const k = cupoSuplencia(), hay = preferencia(u).filter(x => a[x] !== undefined).slice(0, k);
    if (hay.length < k) return null;
    return [a[hay[0]], (a[hay[1]] ^ (hay[2] ? a[hay[2]] : 0)) >>> 0];
  };
  const cartasDe = u => lin[u].nums.concat(lin[u].mods);
  const quita = (u, id) => {
    const l = lin[u];
    l.nums = l.nums.filter(x => x !== id);
    l.mods = l.mods.filter(x => x !== id);
  };
  const pon = (u, id) => { if (esNumeroF7(M[id])) lin[u].nums.push(id); else lin[u].mods.push(id); };
  const uids = ok => js.map(x => x.uid).filter(ok);

  /* Super Vengeance: quien hizo Flip 7 elige antes de cerrar la ronda
     entre sumarse los 15 o quitárselos a otro (`l.bono`: "" para sí, el
     uid del otro si castiga). Sin nadie más en la mesa no hay qué elegir. */
  const bonoPendiente = () => {
    if (!S || !cierra) return null;
    for (const j of js) {
      const l = lin[j.uid];
      if (!l || !l.f7 || l.bono != null || !esta(j.uid)) continue;
      if (!uids(x => x !== j.uid && esta(x)).length) { l.bono = ""; continue; }
      return j.uid;
    }
    return null;
  };

  /* Tras recibir un número por intercambio o robo: con un repetido se
     pasa, con siete se cierra la ronda. */
  const revisa = u => {
    const l = lin[u];
    if (!enPie(u)) return;
    if (!lineaValidaF7(l.nums, modo, com)) { l.estado = "pasa"; suceso({ e: "pasa", uid: u }); return; }
    if (l.nums.length >= F7_SIETE) { l.f7 = true; cierra = true; suceso({ e: "f7", uid: u }); }
  };

  /* A quién (o qué carta) se puede elegir con la carta `id` en la mano
     de `quien`. `a` es un jugador, `c` una carta, `2` dos cartas de
     dos jugadores distintos, `p2` dos jugadores distintos (el cambio de
     mano, que puede incluir a quien la juega) y `n` un jugador y un
     número de 0 a `max` (el comodín). */
  const opciones = (quien, id) => {
    const c = M[id];
    const conCartas = ok => {
      const o = {};
      for (const u of uids(ok)) { const cs = cartasDe(u); if (cs.length) o[u] = cs; }
      return o;
    };
    /* En Super Vengeance un «menos algo» o un ÷2 también se le puede
       poner a quien ya se pasó (o fulminaron): su ronda vale 0, así que
       le pega al total (`golpeF7`) — se le resta después de muerto. En
       Vengeance no tendría ningún efecto, y no se ofrece. */
    if (c.k === "m") return { tipo: "a", uids: uids(u => enPie(u) || (S && (c.v < 0 || c.mitad) && lin[u].estado === "pasa")) };
    switch (c.a) {
      case "congela": case "tres": return { tipo: "a", uids: uids(activo) };
      case "segunda": return { tipo: "a", uids: uids(u => u !== quien && activo(u) && lin[u].seg == null) };
      case "cuatro": case "otra": return { tipo: "a", uids: uids(enPie) };
      case "roba": return { tipo: "c", cartas: enPie(quien) ? conCartas(u => u !== quien && enPie(u)) : {} };
      case "tira": return { tipo: "c", cartas: conCartas(enPie) };
      case "cambia": return { tipo: "2", cartas: conCartas(enPie) };
      case "mata": return { tipo: "a", uids: uids(u => u !== quien && enPie(u)) };
      case "trueca": return { tipo: "p2", uids: uids(enPie) };
      /* El comodín sólo se lo juega quien lo saca: no sirve para
         hacer pasarse a otro poniéndole un número que ya tiene. */
      case "comodin": return { tipo: "n", uids: enPie(quien) ? [quien] : [], max: 14 };
    }
    return { tipo: "a", uids: [] };
  };
  const sinSalida = o => o.tipo === "a" || o.tipo === "n" ? !o.uids.length
    : o.tipo === "p2" ? o.uids.length < 2
    : o.tipo === "c" ? !Object.keys(o.cartas).length : Object.keys(o.cartas).length < 2;
  const valida = (o, j) => {
    const tiene = (u, id) => typeof u === "string" && Number.isInteger(id) && (o.cartas[u] || []).includes(id);
    if (o.tipo === "a") return o.uids.includes(j.a);
    if (o.tipo === "n") return o.uids.includes(j.a) && Number.isInteger(j.v) && j.v >= 0 && j.v <= o.max;
    if (o.tipo === "p2") return j.a !== j.b && o.uids.includes(j.a) && o.uids.includes(j.b);
    if (o.tipo === "c") return tiene(j.a, j.c);
    return j.a !== j.b && tiene(j.a, j.c) && tiene(j.b, j.d);
  };

  /* Con un único objetivo posible no se pregunta: congelar siendo el
     último en pie es congelarse, y esperar un clic para eso es ruido. */
  const pideEleccion = (quien, id) => {
    const o = opciones(quien, id);
    if (sinSalida(o)) { descarte.push(id); suceso({ e: "nada", uid: quien, id }); return; }
    if (o.tipo === "a" && o.uids.length === 1) { aplica(quien, id, { a: o.uids[0] }); return; }
    if (o.tipo === "p2" && o.uids.length === 2) { aplica(quien, id, { a: o.uids[0], b: o.uids[1] }); return; }
    pila.push({ k: "elige", quien, id });
  };

  const aplica = (quien, id, j) => {
    const c = M[id];
    if (c.k === "m") { lin[j.a].mods.push(id); suceso({ e: "da", uid: quien, a: j.a, id }); return; }
    if (c.a !== "segunda" && c.a !== "comodin") descarte.push(id);
    switch (c.a) {
      case "congela":
        lin[j.a].estado = "planta"; lin[j.a].congelado = true;
        suceso({ e: "congela", uid: quien, a: j.a }); break;
      case "tres": case "cuatro":
        pila.push({ k: "serie", para: j.a, quedan: c.a === "tres" ? 3 : 4, total: c.a === "tres" ? 3 : 4, apartadas: [] });
        suceso({ e: c.a, uid: quien, a: j.a }); break;
      case "segunda":
        lin[j.a].seg = id; suceso({ e: "regala", uid: quien, a: j.a }); break;
      case "otra":
        pila.push({ k: "quieto", para: j.a }, { k: "robar", para: j.a, de: "otra" });
        suceso({ e: "otra", uid: quien, a: j.a }); break;
      case "roba":
        quita(j.a, j.c); pon(quien, j.c);
        suceso({ e: "roba", uid: quien, a: j.a, id: j.c }); revisa(quien); break;
      case "tira":
        quita(j.a, j.c); descarte.push(j.c);
        suceso({ e: "tira", uid: quien, a: j.a, id: j.c }); break;
      case "cambia":
        quita(j.a, j.c); quita(j.b, j.d); pon(j.a, j.d); pon(j.b, j.c);
        suceso({ e: "cambia", uid: quien, a: j.a, b: j.b, c: j.c, d: j.d });
        revisa(j.a); revisa(j.b); break;
      case "mata":
        lin[j.a].estado = "pasa";
        suceso({ e: "mata", uid: quien, a: j.a }); break;
      case "trueca": {
        /* La mano entera: números, modificadores y la segunda oportunidad
           guardada. Lo que no es de la mano —plantado, congelado— se
           queda con quien estaba sentado ahí. */
        const A = lin[j.a], B = lin[j.b];
        for (const k of ["nums", "mods", "seg"]) [A[k], B[k]] = [B[k], A[k]];
        suceso({ e: "trueca", uid: quien, a: j.a, b: j.b });
        revisa(j.a); revisa(j.b); break;
      }
      case "comodin":
        com[id] = j.v;
        suceso({ e: "comodin", uid: quien, a: j.a, id, v: j.v });
        recibeNumero(j.a, id, true); break;
    }
  };

  const recibeNumero = (u, id, callado) => {
    const l = lin[u], c = M[id];
    if (c.gafe) {
      descarte.push(...l.nums, ...l.mods);
      l.nums = [id]; l.mods = [];
      suceso({ e: "gafe", uid: u, id }); return;
    }
    const prueba = l.nums.concat(id);
    if (!lineaValidaF7(prueba, modo, com)) {
      if (l.seg != null) {
        descarte.push(id, l.seg); l.seg = null;
        suceso({ e: "salva", uid: u, id }); return;
      }
      l.nums = prueba; l.estado = "pasa";
      suceso({ e: "pasa", uid: u, id }); return;
    }
    l.nums = prueba;
    if (!callado) suceso({ e: "carta", uid: u, id });
    if (l.nums.length >= F7_SIETE) { l.f7 = true; cierra = true; suceso({ e: "f7", uid: u }); }
  };

  const recibe = (u, id, serie) => {
    const c = M[id], l = lin[u];
    if (c.k === "n") { recibeNumero(u, id); return; }
    /* Durante una serie solo se quedan en el acto los números (y los
       modificadores en el modo normal) y la segunda oportunidad que se
       puede guardar; lo demás espera a que acabe la serie. */
    const guardable = c.a === "segunda" && l.seg == null;
    if (serie && !guardable && (c.k === "a" || V)) {
      serie.apartadas.push(id); suceso({ e: "aparta", uid: u, id }); return;
    }
    suceso({ e: "carta", uid: u, id });
    if (c.k === "m" && !V) { l.mods.push(id); return; }
    if (guardable) { l.seg = id; return; }
    pideEleccion(u, id);
  };

  const empiezaRonda = () => {
    ronda++;
    reparte = !reparte ? js[0].uid : (tras(reparte, esta) || reparte);
    lin = {}; com = {};
    for (const j of js) lin[j.uid] = { nums: [], mods: [], seg: null, estado: esta(j.uid) ? "activo" : "fuera", congelado: false, f7: false, bono: null };
    const orden = [];
    for (let u = tras(reparte, esta); u; u = tras(u, esta)) { orden.push(u); if (u === reparte) break; }
    pila = [{ k: "turnos", tras: reparte }, { k: "reparto", orden, i: 0 }];
    viva = true; cierra = false;
    suceso({ e: "ronda", r: ronda, uid: reparte });
  };

  const acabaRonda = () => {
    viva = false; cierra = false;
    const pts = {}, lineas = {}, aj = {};
    let f7 = "";
    for (const j of js) {
      const l = lin[j.uid];
      pts[j.uid] = esta(j.uid) ? valorLineaF7(l, modo, com) : 0;
      /* Super Vengeance: lo que la ronda no pudo absorber pega al total
         de antes, y después se suma lo de la ronda. `aj` es lo que el
         total perdió por fuera de la ronda, para el resumen. */
      const g = esta(j.uid) && golpeF7(l, modo, com);
      if (g) { const t = aplicaGolpeF7(puntos[j.uid], g); aj[j.uid] = t - puntos[j.uid]; puntos[j.uid] = t; }
      puntos[j.uid] += pts[j.uid];
      if (l.f7) f7 = j.uid;
      lineas[j.uid] = { nums: l.nums.slice(), mods: l.mods.slice(), estado: l.estado, f7: l.f7, bono: l.bono };
      descarte.push(...l.nums, ...l.mods);
      if (l.seg != null) descarte.push(l.seg);
    }
    for (const j of js) {
      const b = lin[j.uid].f7 && lin[j.uid].bono;
      if (!b || !esta(b) || puntos[b] === undefined) continue;
      const t = puntos[b] - F7_BONO;
      aj[b] = (aj[b] || 0) + t - puntos[b]; puntos[b] = t;
    }
    for (const t of pila) {
      if (t.apartadas) descarte.push(...t.apartadas);
      if (t.k === "elige" || t.k === "resuelve") descarte.push(t.id);
    }
    pila = [];
    finRonda = { r: ronda, pts, lineas, f7, aj, com: Object.assign({}, com), total: Object.assign({}, puntos) };
    rondas.push({ r: ronda, pts, f7, aj });
    suceso({ e: "cierra", r: ronda, f7 });
    const vivos = js.filter(x => esta(x.uid));
    const max = Math.max(...vivos.map(x => puntos[x.uid]));
    if (max >= F7_META) {
      const arriba = vivos.filter(x => puntos[x.uid] === max);
      if (arriba.length === 1) { ganador = arriba[0].uid; motivo = "flip7"; return; }
    }
    empiezaRonda();
  };

  /* Saca tareas hasta dar con una que espera algo de fuera. */
  const avanza = () => {
    for (let guarda = 0; guarda < 100000; guarda++) {
      if (ganador !== null || !viva) return;
      if (cierra || !pila.length) { if (bonoPendiente()) return; acabaRonda(); continue; }
      const t = pila[pila.length - 1];
      if (t.k === "reparto") {
        while (t.i < t.orden.length && !activo(t.orden[t.i])) t.i++;
        if (t.i >= t.orden.length) { pila.pop(); continue; }
        pila.push({ k: "robar", para: t.orden[t.i++], de: "reparto" });
        continue;
      }
      if (t.k === "turnos") {
        t.toca = tras(t.tras, activo);
        if (!t.toca) { pila.pop(); continue; }
        return;
      }
      if (t.k === "robar") {
        if (!enPie(t.para)) { pila.pop(); continue; }
        const par = aportesDe(t.para, n);
        if (!par) return;
        pila.pop();
        if (!mazo.length) { mazo = descarte; descarte = []; suceso({ e: "baraja" }); }
        if (!mazo.length) continue;              // todo está en la mesa: no hay carta que dar
        const id = mazo.splice(indiceF7(par[0], par[1], n, mazo.length), 1)[0];
        ultima = { n, id, para: t.para, de: t.de || (t.serie ? "serie" : "") };
        n++;
        recibe(t.para, id, t.serie || null);
        continue;
      }
      if (t.k === "serie") {
        if (!enPie(t.para)) { pila.pop(); descarte.push(...t.apartadas); continue; }
        if (t.quedan > 0) { t.quedan--; pila.push({ k: "robar", para: t.para, serie: t }); continue; }
        pila.pop();
        for (let i = t.apartadas.length - 1; i >= 0; i--) pila.push({ k: "resuelve", quien: t.para, id: t.apartadas[i] });
        continue;
      }
      if (t.k === "resuelve") {
        pila.pop();
        if (!enPie(t.quien)) { descarte.push(t.id); continue; }
        if (M[t.id].a === "segunda" && lin[t.quien].seg == null) { lin[t.quien].seg = t.id; continue; }
        pideEleccion(t.quien, t.id);
        continue;
      }
      if (t.k === "elige") {
        if (!esta(t.quien) || sinSalida(opciones(t.quien, t.id))) {
          pila.pop(); descarte.push(t.id); suceso({ e: "nada", uid: t.quien, id: t.id }); continue;
        }
        return;
      }
      if (t.k === "quieto") {
        pila.pop();
        if (activo(t.para)) { lin[t.para].estado = "planta"; suceso({ e: "planta", uid: t.para }); }
        continue;
      }
      pila.pop();
    }
  };

  const aporta = (j, nn) => {
    const a = aportes[nn] = aportes[nn] || {};
    if (a[j.uid] === undefined) a[j.uid] = j.v >>> 0;
  };

  if (listos && js.length) { empiezaRonda(); avanza(); }

  for (const j of jugadasDe(p)) {
    if (!js.some(x => x.uid === j.uid)) continue;
    if (j.t === "s") {
      if (!semillas[j.uid]) semillas[j.uid] = { sem: j.sem, sal: j.sal || "" };
      continue;
    }
    if (j.t === "abandona") {
      if (ganador !== null || fuera[j.uid]) continue;
      fuera[j.uid] = true;
      if (lin[j.uid]) lin[j.uid].estado = "fuera";
      suceso({ e: "abandona", uid: j.uid });
      const quedan = js.filter(x => esta(x.uid));
      if (quedan.length <= 1) { ganador = quedan.length ? quedan[0].uid : ""; motivo = "abandono"; continue; }
      avanza();
      continue;
    }
    if (ganador !== null || !listos || !viva) continue;
    const v = Number(j.v);
    if (j.t === "r") {
      if (Number.isInteger(j.n) && j.n >= 0 && Number.isFinite(v)) { aporta({ uid: j.uid, v }, j.n); avanza(); }
      continue;
    }
    if (j.t === "bono") {
      const u = bonoPendiente();
      if (u !== j.uid || !(j.a === u || (esta(j.a) && js.some(x => x.uid === j.a)))) continue;
      lin[u].bono = j.a === u ? "" : j.a;
      suceso({ e: "bono", uid: u, a: j.a });
      avanza();
      continue;
    }
    const t = pila[pila.length - 1];
    if (!t) continue;
    if (j.t === "pide" && t.k === "turnos" && t.toca === j.uid && j.n === n && Number.isFinite(v)) {
      aporta({ uid: j.uid, v }, n);
      t.tras = j.uid; t.toca = null;
      suceso({ e: "pide", uid: j.uid });
      pila.push({ k: "robar", para: j.uid, de: "pide" });
      avanza();
    } else if (j.t === "planta" && t.k === "turnos" && t.toca === j.uid && !(tieneCero(j.uid) && (mazo.length || descarte.length))) {
      lin[j.uid].estado = "planta";
      t.tras = j.uid; t.toca = null;
      suceso({ e: "planta", uid: j.uid });
      avanza();
    } else if (j.t === "apunta" && t.k === "elige" && t.quien === j.uid) {
      const eleccion = { a: j.a, b: j.b, c: Number(j.c), d: Number(j.d), v: Number(j.v) };
      if (!valida(opciones(t.quien, t.id), eleccion)) continue;
      pila.pop();
      aplica(t.quien, t.id, eleccion);
      avanza();
    }
  }

  const top = ganador === null && listos ? pila[pila.length - 1] : null;
  const bono = ganador === null && listos && viva ? bonoPendiente() : null;
  let espera = null, turno = "";
  if (bono) {
    espera = { k: "bono", quien: bono, uids: uids(x => x !== bono && esta(x)) };
    turno = bono;
  } else if (top && top.k === "turnos" && top.toca) {
    espera = { k: "decide", uid: top.toca, cero: tieneCero(top.toca) && !!(mazo.length || descarte.length) };
    turno = top.toca;
  } else if (top && top.k === "elige") {
    espera = { k: "elige", quien: top.quien, id: top.id, op: opciones(top.quien, top.id) };
    turno = top.quien;
  } else if (top && top.k === "robar") {
    const a = aportes[n] || {};
    const serie = top.serie ? { quedan: top.serie.quedan, total: top.serie.total } : null;
    espera = { k: "roba", n, para: top.para, de: top.de || (serie ? "serie" : ""), serie,
      faltan: aportantes(top.para).filter(u => a[u] === undefined),
      suplentes: preferencia(top.para).filter(u => !aportantes(top.para).includes(u) && a[u] === undefined) };
  }
  const valor = {}, golpe = {};
  for (const j of js) {
    valor[j.uid] = valorLineaF7(lin[j.uid], modo, com);
    const g = viva && golpeF7(lin[j.uid], modo, com);
    if (g) golpe[j.uid] = g;
  }
  return {
    fase: !listos ? "espera" : ganador !== null ? "fin" : "jugando",
    modo, meta: F7_META, puntos, lineas: lin, valor, golpe, com, ronda, reparte, turno, espera, n,
    monton: mazo.length, descarte: descarte.length, hist, ultima, rondas, finRonda,
    fuera, semillas, ganador, motivo
  };
}

/* La auditoría de Flip 7: con la semilla y la sal reveladas al final
   se rehace cada aporte que publicó cada uno y se compara. Tres faltas
   posibles: `semilla` (lo revelado no es lo que prometía su ficha),
   `carta` (un aporte no sale de su semilla: escogió una carta) y
   `oculta` (acabó la partida sin revelar, así que no se puede
   comprobar — puede ser una pestaña cerrada, y la pantalla lo dice
   con esas palabras y no como trampa). */
export async function auditaFlip7(partida, estado) {
  const malas = [], semillas = {}, aportes = {}, vistos = {};
  for (const j of jugadasDe(partida)) {
    if (j.t === "s") { if (!semillas[j.uid]) semillas[j.uid] = { sem: j.sem, sal: j.sal || "" }; continue; }
    if ((j.t === "r" || j.t === "pide") && Number.isInteger(j.n) && Number.isFinite(Number(j.v))) {
      const k = j.n + ":" + j.uid;
      if (vistos[k]) continue;
      vistos[k] = true;
      (aportes[j.uid] = aportes[j.uid] || []).push({ n: j.n, v: Number(j.v) >>> 0 });
    }
  }
  for (const x of (estado.jugadores || [])) {
    if (!aportes[x.uid]) continue;
    const s = semillas[x.uid];
    if (!s) { if (partida.fin) malas.push({ uid: x.uid, que: "oculta" }); continue; }
    if (x.hmazo && !(await compromisoValido(s.sem, s.sal, x.hmazo))) { malas.push({ uid: x.uid, que: "semilla" }); continue; }
    for (const a of aportes[x.uid]) {
      if ((await aporteF7(s.sem, s.sal, a.n)) !== a.v) { malas.push({ uid: x.uid, que: "carta", n: a.n }); break; }
    }
  }
  return malas;
}

/* ============================================================
   Cacho (modalidad de dudo)

   Cada uno tiene un vaso con cinco dados; se apuesta por turnos
   cuántos dados de una pinta hay *entre todos los vasos* —los ases son
   comodines— y el siguiente sube la apuesta, duda o calza. Al dudar o
   calzar se destapan los vasos y quien se equivocó pierde un dado
   (calzar justo lo recupera). Gana el último que conserve alguno. No
   hay dealer: cada uno agita su propio vaso.

   Lo difícil aquí no son las reglas sino los dados. Tienen que ser
   secretos —cada uno ve solo los suyos— y nadie puede elegirlos, y no
   hay un servidor que los tire. La solución es una **cadena de
   hashes** por jugador: al entrar en la sala cada navegador calcula,
   con su semilla privada (la misma de `misPartidas/<uid>/<pid>/sec`
   que usan cartas y Flip 7), e0 = H(semilla), e1 = H(e0) … eN, y
   publica en su ficha solo la punta eN (`hcad`). La llave de la ronda
   r es e(N−1−r): quien la tiene la conoce desde el principio, nadie
   más puede calcularla (habría que invertir SHA-256) y cualquiera
   puede *comprobarla* cuando se revela, porque su hash es la llave de
   la ronda anterior. Los dados de la ronda salen de esa llave y de la
   `mezcla`, las llaves que todos revelaron al destapar la ronda
   anterior — así que nadie conoce sus dados antes de que empiece la
   ronda, y los de los demás no los conoce nadie hasta el destape.

   Todo eso se comprueba **dentro del reductor**, a diferencia de la
   auditoría de Flip 7: por eso SHA-256 está escrito aquí a mano y es
   síncrono (`crypto.subtle` es asíncrono y el reductor no puede
   esperar). Una llave que no encaja con la cadena no cuenta: la mesa
   sigue esperando la buena, la pantalla dice en rojo quién mintió, y
   la votación puede echarlo. La primera ronda la precede un
   `arranque` en el que todos revelan la llave 0: de ahí salen la
   mezcla de la ronda 1 y quién abre, sin que nadie lo escoja.

   Partida siciliana: dudar la *primera* apuesta de la ronda es jugarse
   dos dados. Quien duda de entrada y se equivoca pierde dos; quien
   abrió con una apuesta que no estaba, también. Castiga el farol de
   salida y el dudo por costumbre, que son las dos cosas que alargan
   una partida de cacho sin que pase nada.

   El paso: con una apuesta en la mesa, uno por ronda puede pasar en
   vez de subir, y la apuesta sigue como estaba. Es legal solo con cinco
   dados iguales, todos distintos o un full (`pasoCacho`), pero se
   puede pasar sin tenerlo: el siguiente lo duda o sigue. Dudado, se
   destapa y pierde un dado quien se equivocó.

   Obligar: quien se queda con un dado, al abrir, puede obligar una vez
   por partida en uno de tres modos. En todos los ases dejan de ser
   comodín y los dados se tiran *después* de obligar — salen de la
   llave de cada uno y de la de todos los demás de esta ronda
   (`mezclaObligada`), así que nadie los conoce hasta que todos las
   revelan, ni siquiera los propios:
   - **abierto**: todos revelan la llave al empezar y cada uno ve los
     dados de los demás, no los suyos. El límite honesto es el del
     escondite: la pestaña de cada uno tiene los datos para calcular
     sus propios dados, y ocultarlos es cosa de la pantalla.
   - **cerrado**: nadie ve nada; se apuesta a «X de esta», la pinta del
     único dado de quien obligó, y solo se sube la cantidad.
   - **torbellino**: quien obliga elige una pinta, se tiran los dados y
     cada uno pierde los que salgan de esa pinta, él incluido. No hay
     apuestas.
   ============================================================ */

export const CC_DADOS = 5;
export const CC_CADENA = 300;
export const PINTAS_CACHO = ["", "As", "Tonto", "Tren", "Cuadra", "Quina", "Sexto"];
export const PINTAS_CACHO_PL = ["", "Ases", "Tontos", "Trenes", "Cuadras", "Quinas", "Sextos"];
export const MODOS_OBLIGA = { abierto: "Abierto", cerrado: "Cerrado", torbellino: "Torbellino" };
/* En ronda cerrada la pinta es la del dado de quien obligó, que nadie
   conoce: se guarda como 0 y se lee «de esta». */
export const textoApuesta = (c, p) => p === 0 ? `${c} de esta`
  : `${c} ${(c === 1 ? PINTAS_CACHO[p] : PINTAS_CACHO_PL[p] || "").toLowerCase()}`;

/* Si un vaso tiene paso, y cuál: todos iguales, todos distintos o un
   full (trío y par). Con las caras tal cual: aquí el as no es comodín. */
export function pasoCacho(ds) {
  if (!ds || ds.length !== CC_DADOS) return "";
  const n = {};
  for (const d of ds) n[d] = (n[d] || 0) + 1;
  const k = Object.values(n).sort((a, b) => a - b);
  if (k.length === 1) return "iguales";
  if (k.length === ds.length) return "distintos";
  if (ds.length === 5 && k.length === 2 && k[0] === 2) return "full";
  return "";
}

/* La mezcla de una ronda obligada: la de siempre más el modo y el hash
   de las llaves de *esta* ronda de todos los que tienen dados. Como
   esas llaves solo se conocen cuando se revelan, nadie —ni quien
   obligó— sabe qué salió hasta entonces. */
export function mezclaObligada(mezcla, modo, llavesRonda, enVaso) {
  const ks = Object.keys(enVaso || {}).filter(u => enVaso[u] > 0).sort()
    .map(u => u + ":" + ((llavesRonda || {})[u] || "")).join("|");
  return (mezcla || "") + "|" + modo + "|" + sha256hex(ks);
}

/* SHA-256 a mano. Las constantes van escritas y no calculadas con
   `Math.cbrt`: dos navegadores que redondearan distinto el último bit
   de una raíz cúbica verían dados distintos en la misma mesa. */
const SHA_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
];
const SHA_H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
const shaMemo = new Map();

/* El reductor corre en cada repintado y rehace todas las rondas, así
   que el mismo hash se pide cientos de veces; se recuerda. */
export function sha256hex(texto) {
  const s = String(texto);
  const ya = shaMemo.get(s);
  if (ya) return ya;
  const b = new TextEncoder().encode(s);
  const largo = ((b.length + 9 + 63) >> 6) << 6;
  const m = new Uint8Array(largo);
  m.set(b);
  m[b.length] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(largo - 8, Math.floor(b.length / 0x20000000));
  dv.setUint32(largo - 4, (b.length * 8) >>> 0);
  const h = SHA_H.slice(), w = new Int32Array(64);
  const ror = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < largo; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getInt32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15], c = w[i - 2];
      const s0 = ror(a, 7) ^ ror(a, 18) ^ (a >>> 3);
      const s1 = ror(c, 17) ^ ror(c, 19) ^ (c >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [A, B, C, D, E, F, G, H] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = ror(E, 6) ^ ror(E, 11) ^ ror(E, 25);
      const ch = (E & F) ^ (~E & G);
      const t1 = (H + S1 + ch + SHA_K[i] + w[i]) | 0;
      const S0 = ror(A, 2) ^ ror(A, 13) ^ ror(A, 22);
      const may = (A & B) ^ (A & C) ^ (B & C);
      const t2 = (S0 + may) | 0;
      H = G; G = F; F = E; E = (D + t1) | 0;
      D = C; C = B; B = A; A = (t1 + t2) | 0;
    }
    h[0] = (h[0] + A) | 0; h[1] = (h[1] + B) | 0; h[2] = (h[2] + C) | 0; h[3] = (h[3] + D) | 0;
    h[4] = (h[4] + E) | 0; h[5] = (h[5] + F) | 0; h[6] = (h[6] + G) | 0; h[7] = (h[7] + H) | 0;
  }
  const out = h.map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
  if (shaMemo.size > 20000) shaMemo.clear();
  shaMemo.set(s, out);
  return out;
}

/* La cadena entera de un jugador: `e[0]` sale de la semilla y `e[N]`
   es la punta que va en la ficha. Solo la calcula su dueño. */
const cadenas = new Map();
export function cadenaCacho(sem, sal) {
  const k = (sem >>> 0) + ":" + (sal || "");
  if (cadenas.has(k)) return cadenas.get(k);
  const e = [sha256hex("cacho:" + k)];
  for (let i = 0; i < CC_CADENA; i++) e.push(sha256hex(e[i]));
  cadenas.set(k, e);
  return e;
}
/* La llave de la ronda `r` (la 0 es la del arranque). */
export const llaveCacho = (cad, r) => cad[CC_CADENA - 1 - r];

/* ---------- Pokémon ----------
   La pelea la resuelve el simulador de Showdown, que vive en un bundle
   aparte (`juegos-pokemon.js`, ver `pokemon/motor-pk.js`) y se cuelga de
   `globalThis.PokeMotor` al cargarse. Lo que vive aquí es lo que hace
   falta sin él: la cadena de llaves — que calcula `fb-juegos.js` al
   entrar en la sala para publicar su punta (`hcad`) — y el reductor de
   la sala, que mientras el bundle no ha llegado dice «cargando». Cada
   punto de decisión de la pelea gasta una llave; la 0 es la del equipo. */
export const PK_CADENA = 2000;
const cadenasPk = new Map();
export function cadenaPk(sem, sal) {
  const k = (sem >>> 0) + ":" + (sal || "");
  if (cadenasPk.has(k)) return cadenasPk.get(k);
  const e = [sha256hex("pokemon:" + k)];
  for (let i = 0; i < PK_CADENA; i++) e.push(sha256hex(e[i]));
  cadenasPk.set(k, e);
  return e;
}
export const llavePk = (cad, k) => cad[PK_CADENA - 1 - k];

export function redPokemon(p, js = jugadoresDe(p), listos = true) {
  const PM = globalThis.PokeMotor;
  // Con los mismos mapas que la vista del motor, aunque vacíos: la
  // pantalla lee `decide[uid]` o `prometido[uid]` sin preguntar antes
  // si existen, y en la sala esperando al rival eso tiraba la pantalla.
  const vacio = f => ({ fase: f, turno: "", debe: [], ganador: null, motivo: "", lados: js.slice(0, 2).map(j => j.uid),
    nombres: js.slice(0, 2).map(j => j.nombre || ""), prometido: {}, revelado: {}, decide: {}, skins: {}, peticion: [null, null] });
  if (!listos) return vacio("espera");
  if (!PM) return vacio("cargando");
  return PM.reducir(jugadasDe(p), js.map(j => ({ uid: j.uid, nombre: j.nombre, hcad: j.hcad || "" })),
    { semilla: p.semilla, formato: p.formato, H: sha256hex });
}

/* Los `k` dados de un vaso: de la llave del dueño y la mezcla pública
   de la ronda. */
export function dadosCacho(llave, mezcla, k) {
  const r = rng(parseInt(sha256hex(llave + "|" + (mezcla || "")).slice(0, 8), 16));
  const d = [];
  for (let i = 0; i < k; i++) d.push(1 + Math.floor(r() * 6));
  return d;
}

/* Cuántos dados de la pinta `p` hay en la mesa. Los ases cuentan como
   cualquiera salvo cuando se apuesta a ases o la ronda está obligada. */
export const cuentaDado = (d, p, obligada) => d === p || (d === 1 && p !== 1 && !obligada);
export function cuentaCacho(vasos, p, obligada) {
  let n = 0;
  for (const u in vasos) for (const d of vasos[u]) if (cuentaDado(d, p, obligada)) n++;
  return n;
}

/* La cantidad mínima para apostar a la pinta `p` después de `ant`, o
   null si esa pinta no se puede. Las conversiones son las de siempre:
   de una pinta a otra mayor basta la misma cantidad, a una igual o
   menor hay que subir; de algo a ases se pide la mitad redondeada hacia
   arriba, y de ases a algo el doble más uno. En ronda obligada no se
   cambia de pinta, y en la cerrada la única pinta es «de esta» (0).
   Abrir con ases solo lo puede quien tiene un dado. */
export function minimoCacho(ant, p, { obligada = false, unDado = false } = {}) {
  if (obligada === "cerrado") return p === 0 ? (ant ? ant.c + 1 : 1) : null;
  if (p === 0) return null;
  if (!ant) return p === 1 && !unDado ? null : 1;
  if (obligada) return p === ant.p ? ant.c + 1 : null;
  if (ant.p !== 1 && p !== 1) return p > ant.p ? ant.c : ant.c + 1;
  if (ant.p !== 1) return Math.ceil(ant.c / 2);
  if (p === 1) return ant.c + 1;
  return 2 * ant.c + 1;
}

export function apuestaValidaCacho(ant, a, o = {}) {
  const c = Number(a && a.c), p = Number(a && a.p);
  if (!Number.isInteger(c) || !Number.isInteger(p) || p < 0 || p > 6 || c < 1) return false;
  if (o.total && c > o.total) return false;
  const m = minimoCacho(ant, p, o);
  return m !== null && c >= m;
}

function redCacho(p, js, listos) {
  const sicil = !!Number(p.sicil);
  const ids = js.map(j => j.uid), N = ids.length;
  const ficha = {};
  for (const j of js) ficha[j.uid] = j;
  const dados = {}, fuera = {}, obligo = {}, ultLlave = {}, llaves = [];
  for (const u of ids) dados[u] = CC_DADOS;
  let etapa = "arranque", ronda = 0, turno = "", sentido = 1, abre = "";
  /* `obligada` es el modo de la ronda ("" si es normal), `obliga` quién
     la obligó, `torb` la pinta de un torbellino y `paso` el paso de la
     ronda: quién pasó y cuántas apuestas había entonces. */
  let apuestas = [], obligada = "", obliga = "", torb = 0, paso = null, mezcla = "", enVaso = {};
  let destape = null, ultimo = null, ganador = null, motivo = "", ni = 0;
  const hist = [], falsas = [];

  const suceso = e => { e.i = ni++; hist.push(e); if (hist.length > 40) hist.shift(); };
  const esta = u => !fuera[u] && dados[u] > 0;
  const enRonda = u => !fuera[u] && (enVaso[u] || 0) > 0;
  const alrededor = (u, k) => ids[(((ids.indexOf(u) + sentido * k) % N) + N) % N];
  /* El siguiente que cumple `ok` en el sentido de la ronda; `u` mismo
     es el último candidato. */
  const sig = (u, ok) => {
    for (let k = 1; k <= N; k++) { const c = alrededor(u, k); if (ok(c)) return c; }
    return null;
  };
  const total = () => ids.reduce((s, u) => s + (esta(u) ? dados[u] : 0), 0);
  const enMesa = () => ids.reduce((s, u) => s + (enRonda(u) ? enVaso[u] : 0), 0);
  const inicial = N * CC_DADOS;
  /* Obligar: quien tiene un dado puede, al abrir, obligar la ronda en
     uno de los tres modos. En duelo solo se permite torbellino. */
  const puedeObligar = u => etapa === "apuesta" && !apuestas.length && !obligada && turno === u
    && enVaso[u] === 1 && !obligo[u] && ids.filter(esta).length >= 2;
  /* Calzar: mientras quede en la mesa al menos la mitad de los dados
     con que empezó la partida. */
  const puedeCalzar = u => etapa === "apuesta" && turno === u && apuestas.length > 0 && total() * 2 >= inicial;
  /* Pasar: con una apuesta en la mesa, uno solo por ronda. En una
     obligada no, porque nadie sabe si tiene paso sin ver sus dados. */
  const puedePasar = u => etapa === "apuesta" && turno === u && apuestas.length > 0 && !obligada && !paso;
  /* El paso solo se le duda al que viene justo detrás: si sube, ya lo
     dejó pasar. */
  const puedeDudarPaso = u => etapa === "apuesta" && turno === u && !!paso
    && paso.tras === apuestas.length && paso.uid !== u;
  const faltan = r => (r === 0 ? ids.filter(u => !fuera[u]) : ids.filter(enRonda))
    .filter(u => !(llaves[r] && llaves[r][u]));

  /* Los vasos de la ronda con las llaves que ya se conocen. */
  const vasosRonda = () => {
    const L = llaves[ronda] || {};
    const m = obligada ? mezclaObligada(mezcla, obligada, L, enVaso) : mezcla;
    const v = {};
    for (const u of ids) if ((enVaso[u] || 0) > 0 && L[u]) v[u] = dadosCacho(L[u], m, enVaso[u]);
    return v;
  };

  /* Una llave es buena si, hasheada tantas veces como rondas separan a
     esta de la última que reveló, da aquella. La primera se compara con
     la punta de la ficha. */
  const llaveBuena = (u, r, c) => {
    const prev = ultLlave[u] || { r: -1, c: ficha[u].hcad };
    const d = r - prev.r;
    if (d < 1 || d > CC_CADENA) return false;
    let x = c;
    for (let i = 0; i < d; i++) x = sha256hex(x);
    return x === prev.c;
  };

  const empiezaRonda = quien => {
    ronda++;
    const prev = llaves[ronda - 1] || {};
    mezcla = ids.filter(u => prev[u]).map(u => u + ":" + prev[u]).join("|");
    enVaso = {};
    for (const u of ids) if (esta(u)) enVaso[u] = dados[u];
    etapa = "apuesta"; apuestas = []; destape = null;
    obligada = ""; obliga = ""; torb = 0; paso = null;
    abre = turno = quien;
    suceso({ e: "ronda", r: ronda, uid: quien });
  };

  const resuelve = () => {
    const d = destape;
    const vasos = vasosRonda();
    let orden = [];
    for (let k = 0; k < N; k++) { const c = alrededor(d.quien, k); if (vasos[c]) orden.push(c); }
    const antes = { ...dados };
    const quita = {};
    let cuenta = null, acierta = null, pierde = "", gana = "", n = 0, pinta = 0, tiene = "";
    if (d.tipo === "torbellino") {
      /* Cada uno pierde los dados que salieron de la pinta elegida. */
      pinta = torb; cuenta = 0;
      for (const u in vasos) {
        const k = vasos[u].filter(x => x === torb).length;
        if (k) { quita[u] = k; cuenta += k; }
      }
    } else if (d.tipo === "paso") {
      /* Solo importa el vaso de quien pasó. */
      orden = vasos[d.contra] ? [d.contra] : [];
      tiene = pasoCacho(vasos[d.contra]);
      acierta = !tiene;
      pierde = acierta ? d.contra : d.quien; n = 1;
    } else if (d.tipo !== "anula" && d.apuesta) {
      pinta = obligada === "cerrado" ? ((vasos[obliga] || [])[0] || 0) : d.apuesta.p;
      cuenta = cuentaCacho(vasos, pinta, obligada);
      if (d.tipo === "dudo") {
        acierta = cuenta < d.apuesta.c;
        pierde = acierta ? d.contra : d.quien;
        n = sicil && d.primera ? 2 : 1;
      } else {
        acierta = cuenta === d.apuesta.c;
        if (!acierta) { pierde = d.quien; n = 1; }
        else if (dados[d.quien] < CC_DADOS) { gana = d.quien; n = 1; }
      }
    }
    if (pierde) quita[pierde] = n;
    for (const u in quita) if (!fuera[u]) dados[u] = Math.max(0, dados[u] - quita[u]);
    if (gana && !fuera[gana]) dados[gana] += 1;
    ultimo = {
      r: ronda, tipo: d.tipo, quien: d.quien, contra: d.contra, apuesta: d.apuesta, obligada, obliga, sentido,
      orden, vasos, cuenta, acierta, pierde, gana, n, pinta, paso: tiene, quita,
      sicil: sicil && d.tipo === "dudo" && d.primera, antes, despues: { ...dados }
    };
    suceso({ e: "destape", r: ronda, tipo: d.tipo, uid: d.quien, a: d.contra, acierta, pierde, gana, n, p: pinta, q: quita });
    for (const u of ids) if (antes[u] > 0 && dados[u] === 0) suceso({ e: "sale", uid: u });
    const quedan = ids.filter(esta);
    if (quedan.length <= 1) { ganador = quedan[0] || ""; motivo = "cacho"; return; }
    if (ronda >= CC_CADENA - 1) {
      const max = Math.max(...quedan.map(u => dados[u])), arriba = quedan.filter(u => dados[u] === max);
      ganador = arriba.length === 1 ? arriba[0] : ""; motivo = "tope"; return;
    }
    /* Parte quien perdió el dado; tras un calzo, quien calzó; tras un
       torbellino, quien lo tiró; tras una ronda anulada, el mismo que la
       abrió. */
    let prox = d.tipo === "dudo" || d.tipo === "paso" ? pierde
      : d.tipo === "calzo" || d.tipo === "torbellino" ? d.quien : abre;
    if (!prox) prox = abre;
    if (!esta(prox)) prox = sig(prox, esta) || quedan[0];
    empiezaRonda(prox);
  };

  const avanza = () => {
    if (ganador !== null || !listos) return;
    if (etapa === "arranque") {
      if (faltan(0).length) return;
      const vivos = ids.filter(u => !fuera[u]);
      if (!vivos.length) return;
      const m0 = vivos.map(u => u + ":" + llaves[0][u]).join("|");
      empiezaRonda(vivos[parseInt(sha256hex(m0).slice(0, 8), 16) % vivos.length]);
      return;
    }
    /* Ronda abierta: con todas las llaves a la vista, parte quien obligó. */
    if (etapa === "muestra" && !faltan(ronda).length) { etapa = "apuesta"; turno = obliga; return; }
    if (etapa === "destape" && !faltan(ronda).length) resuelve();
  };

  const destapa = (tipo, quien, primera) => {
    const last = apuestas[apuestas.length - 1] || null;
    destape = { tipo, quien, contra: last ? last.uid : "", apuesta: last, primera };
    etapa = "destape"; turno = "";
  };

  for (const j of jugadasDe(p)) {
    const u = j.uid;
    if (!ficha[u]) continue;
    if (j.t === "abandona") {
      if (ganador !== null || fuera[u]) continue;
      const estaba = enRonda(u);
      fuera[u] = true;
      suceso({ e: "abandona", uid: u });
      const quedan = ids.filter(esta);
      if (quedan.length <= 1) { ganador = quedan[0] || ""; motivo = "abandono"; continue; }
      if (!listos) continue;
      /* Con sus dados en la mesa, la ronda ya no se puede resolver: se
         destapa igual —las llaves hacen falta para la mezcla siguiente—
         pero sin veredicto. */
      if ((etapa === "apuesta" || etapa === "muestra") && estaba) {
        destapa("anula", u, false);
        suceso({ e: "anula", uid: u });
      } else if (etapa === "destape" && estaba && !(llaves[ronda] && llaves[ronda][u])) {
        destape = { ...destape, tipo: "anula", quien: u };
        suceso({ e: "anula", uid: u });
      }
      avanza();
      continue;
    }
    if (ganador !== null || !listos || fuera[u]) continue;
    if (j.t === "k") {
      const r = Number(j.r), c = String(j.c || "");
      const vale = (etapa === "arranque" && r === 0)
        || ((etapa === "destape" || etapa === "muestra") && r === ronda && enRonda(u));
      if (!vale || (llaves[r] && llaves[r][u]) || !/^[0-9a-f]{64}$/.test(c) || !ficha[u].hcad) continue;
      if (!llaveBuena(u, r, c)) {
        if (!falsas.some(f => f.uid === u && f.r === r)) { falsas.push({ uid: u, r }); suceso({ e: "falsa", uid: u, r }); }
        continue;
      }
      (llaves[r] = llaves[r] || {})[u] = c;
      ultLlave[u] = { r, c };
      avanza();
      continue;
    }
    if (etapa !== "apuesta" || turno !== u) continue;
    if (j.t === "ap") {
      const ant = apuestas[apuestas.length - 1] || null;
      const a = { c: Number(j.c), p: Number(j.p) };
      if (!apuestaValidaCacho(ant, a, { obligada, unDado: enVaso[u] === 1, total: enMesa() })) continue;
      if (!ant && (Number(j.s) === -1 || Number(j.s) === 1)) sentido = Number(j.s);
      apuestas.push({ uid: u, c: a.c, p: a.p });
      suceso({ e: "ap", uid: u, c: a.c, p: a.p, s: !ant ? sentido : 0 });
      turno = sig(u, enRonda) || u;
    } else if (j.t === "dudo" && apuestas.length) {
      destapa("dudo", u, apuestas.length === 1);
      suceso({ e: "dudo", uid: u, a: destape.contra });
      avanza();
    } else if (j.t === "calzo" && puedeCalzar(u)) {
      destapa("calzo", u, apuestas.length === 1);
      suceso({ e: "calzo", uid: u, a: destape.contra });
      avanza();
    } else if (j.t === "paso" && puedePasar(u)) {
      paso = { uid: u, tras: apuestas.length };
      suceso({ e: "paso", uid: u });
      turno = sig(u, enRonda) || u;
    } else if (j.t === "dudapaso" && puedeDudarPaso(u)) {
      destapa("paso", u, false);
      destape.contra = paso.uid;
      suceso({ e: "dudapaso", uid: u, a: paso.uid });
      avanza();
    } else if (j.t === "obliga" && puedeObligar(u) && ["abierto", "cerrado", "torbellino"].includes(j.m)) {
      if (j.m !== "torbellino" && ids.filter(esta).length < 3) continue;
      if (j.m === "torbellino") {
        const q = Number(j.p);
        if (!Number.isInteger(q) || q < 1 || q > 6) continue;
        torb = q;
      }
      obligada = j.m; obliga = u; obligo[u] = true;
      suceso({ e: "obliga", uid: u, m: j.m, p: torb });
      if (j.m === "abierto") { etapa = "muestra"; turno = ""; avanza(); }
      else if (j.m === "torbellino") { destapa("torbellino", u, false); avanza(); }
    }
  }

  let espera = null;
  if (listos && ganador === null) {
    if (etapa === "arranque") espera = { k: "llaves", r: 0, faltan: faltan(0) };
    else if (etapa === "muestra") espera = { k: "llaves", r: ronda, tipo: "muestra", faltan: faltan(ronda) };
    else if (etapa === "destape") espera = { k: "llaves", r: ronda, tipo: destape.tipo, faltan: faltan(ronda) };
    else espera = { k: "apuesta", uid: turno };
  }
  const puntos = {};
  for (const u of ids) puntos[u] = fuera[u] ? 0 : dados[u];
  const fin = ganador !== null;
  return {
    fase: !listos ? "espera" : fin ? "fin" : "jugando",
    sicil, dados, fuera, obligo, puntos, etapa, ronda, turno: fin ? "" : turno, sentido, abre,
    apuestas, obligada, obliga, torb, paso, mezcla, enVaso, total: total(), enMesa: enMesa(), inicial,
    /* En ronda abierta, los vasos de todos: la pantalla esconde el propio. */
    abiertos: !fin && obligada === "abierto" && etapa === "apuesta" ? vasosRonda() : null,
    destape, espera, ultimo, hist, falsas, ganador, motivo,
    calzo: !fin && puedeCalzar(turno), obligar: !fin && puedeObligar(turno),
    modosObliga: ids.filter(esta).length >= 3 ? Object.keys(MODOS_OBLIGA) : ["torbellino"],
    pasar: !fin && puedePasar(turno), dudaPaso: !fin && puedeDudarPaso(turno)
  };
}

/* ============================================================
   ONO (id `uno`) — cinco versiones sobre el mismo reductor

   Hasta diciembre de 2026 se llamaba UNO, que es una marca. Por dentro
   todo sigue diciendo `uno`: el id está en las salas, el ranking, los
   logros y las reglas de Firebase. A la vista, nunca.

   El problema es el de siempre aquí, sin servidor: cada mano es
   secreta, nadie puede elegir qué roba y nadie puede saber lo que
   tiene otro. Lo resuelven cuatro piezas:

   1. **Cada jugador roba de un mazo propio e infinito.** La carta
      número k que roba `u` es `mazo[H("uno:" + sem + ":" + sal + ":" +
      mezcla + ":" + k) mod largo]`: su semilla privada (la de
      `misPartidas/<uid>/<pid>/sec`, la misma de cartas, Flip 7 y el
      cacho) y una `mezcla` que nadie conoce hasta que empieza la
      partida. Es un muestreo con reposición del mazo de la versión,
      así que las proporciones son las de la caja; lo que se pierde es
      que el mazo se agote, que en el UNO real solo obliga a barajar el
      descarte. La mezcla sale de un arranque de compromiso y
      revelación: la ficha lleva `hcad = H(arr)`, cada pantalla manda
      `arr` sola al empezar, y la mezcla es el hash de todas. Así nadie
      puede buscarse una semilla con buena mano.
   2. **El reductor solo sabe cuántas cartas tiene cada uno.** Lleva
      además una lista `ops` de lo que le pasó a cada mano (roba n,
      juega tal carta, descarta el color tal…), que cada pantalla
      repasa con su secreto para saber qué tiene (`repasaUno`).
   3. **Lo que no se ve se promete con un hash**: las cartas boca abajo
      del Liar's se juegan como `H(carta + ":" + sal)`, y los cambios de
      mano (el 7 y el 0 del No Mercy, el Intercambio forzado del All
      Wild) viajan en un sobre cifrado con Diffie-Hellman entre los dos
      jugadores (`pk` en la ficha, grupo MODP de 2048 bits del RFC
      3526): solo el que lo recibe puede abrirlo.
   4. **Al acabar, todos revelan la semilla** `{t:"s"}` y `auditaUno`
      repite la partida entera con todas las manos a la vista: que cada
      carta jugada estuviera en la mano, que el robar-hasta-poder parara
      donde tocaba, que la respuesta al reto del +4 fuera verdad, que
      cada sobre llevara la mano de verdad… Quien mintió sale en rojo en
      todas las pantallas.

   El precio, dicho en voz alta: quien abra la consola puede calcular
   qué robaría *él mismo* si robara ahora — su mazo es suyo. No puede
   cambiarlo ni ver el de nadie.
   ============================================================ */

export const MODOS_UNO = {
  clasico: "Clásico", nomercy: "Sin piedad", nomercyx: "Sin piedad + expansión",
  allwild: "Todo comodín", liar: "Mentiroso"
};
export const modoUno = p => (p && Object.prototype.hasOwnProperty.call(MODOS_UNO, p.modo)) ? p.modo : "clasico";
export const esNoMercy = modo => modo === "nomercy" || modo === "nomercyx";
export const UNO_COLORES = ["R", "A", "V", "Z"];
export const UNO_NOMBRE_COLOR = { R: "rojo", A: "amarillo", V: "verde", Z: "azul" };
export const UNO_MANO = 7;
export const UNO_TOPE = 25;          // No Mercy: con 25 cartas o más, fuera
export const UNO_MUERTE = 24;        // Muerte súbita: todos roban hasta 24

/* Los códigos. Una carta de color es su color y su valor (`R7`, `AS`
   salta, `VI` invierte, `Z+2`, `R+4` el +4 de color del No Mercy, `AT`
   salta a todos, `VD` descarta todo, `R10`); un comodín empieza por N
   (`N`, `N+4`, `N+6`, `N+10`, `NI4` y `NI8` los que invierten, `NC` la
   ruleta, `ND` descarte total, `NF` ataque final, `NM` muerte súbita,
   y los del All Wild: `N+2`, `NS`, `NI`, `NS2`, `NT2` diana, `NW`
   intercambio; `NL` el reto del Liar's). La tilde delante marca una
   carta de mentiroso: `~R5` se juega boca abajo. */
function construyeMazoUno(modo) {
  const m = [];
  const pon = (c, n) => { for (let i = 0; i < n; i++) m.push(c); };
  if (modo === "allwild") {
    pon("N", 54); pon("N+2", 10); pon("NS", 14); pon("NI", 14);
    pon("NS2", 6); pon("NT2", 4); pon("N+4", 6); pon("NW", 4);
    return m;
  }
  if (modo === "liar") {
    for (const c of UNO_COLORES) {
      for (let v = 0; v <= 9; v++) { pon(c + v, 1); pon("~" + c + v, 1); }
      pon("~" + c + "S", 2); pon("~" + c + "I", 2); pon("~" + c + "+2", 2);
    }
    pon("~N+4", 2); pon("NL", 6);
    return m;
  }
  if (esNoMercy(modo)) {
    for (const c of UNO_COLORES) {
      for (let v = 0; v <= 9; v++) pon(c + v, 2);
      pon(c + "+2", 3); pon(c + "+4", 2); pon(c + "S", 3); pon(c + "T", 2);
      pon(c + "I", 3); pon(c + "D", 3);
      if (modo === "nomercyx") pon(c + "10", 2);
    }
    pon("NI4", 8); pon("N+6", 4); pon("N+10", 4); pon("NC", 8);
    if (modo === "nomercyx") { pon("ND", 8); pon("NI8", 4); pon("NF", 2); pon("NM", 2); }
    return m;
  }
  for (const c of UNO_COLORES) {
    pon(c + "0", 1);
    for (let v = 1; v <= 9; v++) pon(c + v, 2);
    pon(c + "S", 2); pon(c + "I", 2); pon(c + "+2", 2);
  }
  pon("N", 4); pon("N+4", 4);
  return m;
}
const mazosUno = {};
export const mazoUno = modo => mazosUno[modo] || (mazosUno[modo] = construyeMazoUno(modo));
const codigosUno = {};
/* Todo código que la versión conoce, con y sin tilde. */
export const codigosDeUno = modo => codigosUno[modo]
  || (codigosUno[modo] = new Set(mazoUno(modo).flatMap(c => [c, c.replace(/^~/, "")])));

export const sinTilde = c => (c && c[0] === "~") ? c.slice(1) : String(c || "");
export const esMentiraUno = c => !!c && c[0] === "~";
export const esComodinUno = c => sinTilde(c)[0] === "N";
export const colorUno = c => esComodinUno(c) ? "" : sinTilde(c)[0];
export const valorUno = c => esComodinUno(c) ? sinTilde(c) : sinTilde(c).slice(1);
export const esNumeroUno = c => !esComodinUno(c) && /^\d+$/.test(valorUno(c));
const ROBO_UNO = { "+2": 2, "+4": 4, "N+4": 4, "NI4": 4, "N+6": 6, "N+10": 10, "NI8": 8, "N+2": 2 };
/* Cuánto hace robar una carta: en el No Mercy es también lo que decide
   sobre qué se puede apilar. */
export const roboUno = c => ROBO_UNO[valorUno(c)] || 0;

/* ¿Se puede jugar `c` sobre la mesa? `e` = {modo, tope:{c, col}, pena}.
   Con una pena encima (No Mercy) solo vale otra carta de robar de valor
   igual o mayor, sin mirar el color. */
export function jugableUno(c, e) {
  if (!c) return false;
  if (e.modo === "allwild") return true;
  if (e.pena) return roboUno(c) > 0 && roboUno(c) >= e.pena.min;
  if (esComodinUno(c)) return true;
  const t = e.tope || {};
  /* Una ruleta cuya víctima se fue antes de elegir deja la mesa sin
     color: vale cualquiera. */
  if (!t.col) return true;
  if (colorUno(c) === t.col) return true;
  return !!t.c && !esComodinUno(t.c) && valorUno(c) === valorUno(t.c);
}

/* Lo que se puede anunciar al jugar boca abajo en el Liar's: cualquier
   cara de carta de mentiroso. */
export const anunciablesUno = () => [
  ...UNO_COLORES.flatMap(c => [...Array(10).keys()].map(v => c + v).concat([c + "S", c + "I", c + "+2"])),
  "N+4"
];

/* La primera carta del descarte: un número, de la mezcla. En el All
   Wild no hay números; la mesa empieza con un comodín sin color. */
export function topeInicialUno(modo, mezcla) {
  if (modo === "allwild") return { c: "N", col: "" };
  const h = parseInt(sha256hex("uno-tope:" + mezcla).slice(0, 8), 16);
  const col = UNO_COLORES[h % 4];
  return { c: col + ((h >>> 2) % 10), col };
}

/* ---------- los secretos derivados de la semilla ---------- */
export const arrUno = (sem, sal) => sha256hex("uno-arr:" + sem + ":" + sal);
export const salUno = (sem, sal, n) => sha256hex("uno-sal:" + sem + ":" + sal + ":" + n).slice(0, 16);
export const tapaUno = (c, s) => sha256hex(c + ":" + s);
export function cartaUno(modo, sem, sal, mezcla, k) {
  const m = mazoUno(modo);
  return m[parseInt(sha256hex("uno:" + sem + ":" + sal + ":" + mezcla + ":" + k).slice(0, 8), 16) % m.length];
}

/* Diffie-Hellman con el grupo 14 del RFC 3526 (2048 bits, g = 2). Lo
   bastante para que un sobre no se abra en la consola a mitad de
   partida; la privada sale de la semilla, así que al final se puede
   comprobar que la pública era suya. */
const DH_P = BigInt("0x" +
  "ffffffffffffffffc90fdaa22168c234c4c6628b80dc1cd129024e088a67cc74020bbea63b139b22514a08798e3404dd" +
  "ef9519b3cd3a431b302b0a6df25f14374fe1356d6d51c245e485b576625e7ec6f44c42e9a637ed6b0bff5cb6f406b7ed" +
  "ee386bfb5a899fa5ae9f24117c4b1fe649286651ece45b3dc2007cb8a163bf0598da48361c55d39a69163fa8fd24cf5f" +
  "83655d23dca3ad961c62f356208552bb9ed529077096966d670c354e4abc9804f1746c08ca18217c32905e462e36ce3b" +
  "e39e772c180e86039b2783a2ec07a28fb5c55df06f4c52c9de2bcbf6955817183995497cea956ae515d2261898fa0510" +
  "15728e5a8aacaa68ffffffffffffffff");
function potMod(b, e, m) {
  let r = 1n; b %= m;
  while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; }
  return r;
}
const dhPrivada = (sem, sal) => BigInt("0x" + sha256hex("uno-dh:" + sem + ":" + sal));
const dhMemo = new Map();
export function dhPublica(sem, sal) {
  const k = "p:" + sem + ":" + sal;
  if (!dhMemo.has(k)) dhMemo.set(k, potMod(2n, dhPrivada(sem, sal), DH_P).toString(16));
  return dhMemo.get(k);
}
/* La clave que comparten el dueño de (sem, sal) y el de `pkOtro`; null
   si la pública del otro no es un número. */
export function dhCompartida(sem, sal, pkOtro) {
  const k = sem + ":" + sal + ":" + pkOtro;
  if (dhMemo.has(k)) return dhMemo.get(k);
  let v = null;
  try {
    if (/^[0-9a-f]{1,600}$/.test(String(pkOtro))) {
      const x = BigInt("0x" + pkOtro);
      if (x > 1n && x < DH_P - 1n) v = sha256hex("uno-k:" + potMod(x, dhPrivada(sem, sal), DH_P).toString(16));
    }
  } catch (e) { v = null; }
  dhMemo.set(k, v);
  return v;
}
/* Un sobre: la mano como texto, XOR con un flujo de SHA-256 de la
   clave compartida. Cada sobre lleva su `id`, así que dos sobres entre
   los mismos dos no comparten flujo. */
function flujoUno(clave, id, largo) {
  const b = [];
  for (let i = 0; b.length < largo; i++) {
    const h = sha256hex(clave + ":" + id + ":" + i);
    for (let j = 0; j < 64 && b.length < largo; j += 2) b.push(parseInt(h.substr(j, 2), 16));
  }
  return b;
}
export function cierraSobreUno(clave, id, mano) {
  const t = mano.join(",");
  const f = flujoUno(clave, id, t.length);
  let s = "";
  for (let i = 0; i < t.length; i++) s += ((t.charCodeAt(i) & 0xff) ^ f[i]).toString(16).padStart(2, "0");
  return s;
}
/* La mano que había dentro, o null si no se deja leer como cartas de
   esta versión (sobre falso, o pública falsa). */
export function abreSobreUno(clave, id, hex, modo) {
  if (!clave || typeof hex !== "string" || hex.length % 2 || !/^[0-9a-f]*$/.test(hex)) return null;
  const f = flujoUno(clave, id, hex.length / 2);
  let t = "";
  for (let i = 0; i < hex.length / 2; i++) t += String.fromCharCode(parseInt(hex.substr(i * 2, 2), 16) ^ f[i]);
  const m = t ? t.split(",") : [];
  const ok = codigosDeUno(modo);
  return m.every(c => ok.has(c)) ? m : null;
}

const listaUno = x => Array.isArray(x) ? x : Object.values(x || {});

/* ---------- el reductor ---------- */
function redUno(p, js, listos) {
  const modo = modoUno(p), nm = esNoMercy(modo);
  const ids = js.map(j => j.uid), N = ids.length;
  const ficha = {};
  for (const j of js) ficha[j.uid] = j;
  const codigos = codigosDeUno(modo);
  const cartas = {}, fuera = {}, elim = {}, arr = {}, monedas = {}, ocultas = {}, semillas = {};
  for (const u of ids) { cartas[u] = 0; ocultas[u] = 0; }
  let etapa = "arranque", mezcla = "", tope = null, dir = 1, turno = "", pena = null, espera = null;
  let olvido = "", ganador = null, motivo = "", ni = 0, nsobre = 0, jugadas = 0;
  const ops = [], hist = [], falsas = [];

  const suceso = e => { e.i = ni++; hist.push(e); if (hist.length > 40) hist.shift(); };
  const activo = u => !!ficha[u] && !fuera[u] && !elim[u];
  const activos = () => ids.filter(activo);
  const alrededor = (u, k) => ids[(((ids.indexOf(u) + dir * k) % N) + N) % N];
  const sig1 = u => { for (let k = 1; k <= N; k++) { const c = alrededor(u, k); if (activo(c)) return c; } return u; };
  const sig = (u, pasos = 1) => { let c = u; for (let s = 0; s < pasos; s++) c = sig1(c); return c; };
  const vivoOSig = u => activo(u) ? u : sig1(u);
  const op = (u, ...o) => ops.push([u, ...o]);
  const roba = (u, n, por, ctx) => {
    if (!(n > 0) || !activo(u)) return;
    cartas[u] += n;
    op(u, "r", n, por || "", ctx === undefined ? null : ctx);
    if (por !== "mano") suceso({ e: "roba", uid: u, n, por: por || "" });
  };
  const gana = (u, m) => {
    if (ganador !== null) return;
    ganador = u; motivo = m;
    if (u) suceso({ e: "gana", uid: u });
  };
  /* No Mercy: 25 cartas o más y fuera. Si queda uno, ha ganado. */
  const revisaTope = () => {
    if (!nm || ganador !== null) return;
    for (const u of ids) if (activo(u) && cartas[u] >= UNO_TOPE) {
      suceso({ e: "elimina", uid: u, n: cartas[u] });
      elim[u] = true; cartas[u] = 0; op(u, "e");
      if (olvido === u) olvido = "";
    }
    const q = activos();
    if (q.length <= 1) gana(q[0] || "", "piedad");
  };

  const arranca = () => {
    const vivos = ids.filter(u => !fuera[u]);
    mezcla = sha256hex(vivos.map(u => u + ":" + arr[u]).join("|"));
    for (const u of vivos) roba(u, UNO_MANO, "mano");
    tope = topeInicialUno(modo, mezcla);
    turno = vivos[parseInt(mezcla.slice(8, 16), 16) % vivos.length];
    etapa = modo === "nomercyx" ? "monedas" : "juego";
    suceso({ e: "empieza", uid: turno });
  };

  /* Un cambio de manos: cada par [de, a] es «la mano de `de` pasa a
     `a`». Espera los sobres de todos y los aplica de golpe, que es lo
     que hace falta para la rueda del 0. */
  const intercambia = (pares, luego, por) => {
    espera = { k: "sobres", id: nsobre++, pares: pares.map(([de, a]) => ({ de, a })), hechos: {}, luego, por };
    turno = "";
  };
  const cierraSobres = () => {
    const e = espera;
    const antes = { ...cartas };
    const lista = e.pares.map(x => [x.de, x.a, e.hechos[x.de + ">" + x.a]]);
    for (const [de, a] of lista) cartas[a] = antes[de];
    ops.push(["", "X", e.id, lista]);
    suceso({ e: "cambio", por: e.por, pares: e.pares });
    espera = null;
    turno = vivoOSig(e.luego);
  };

  /* Lo que hace una carta al caer, ya jugada y descontada. `c` va sin
     tilde (una carta de mentiroso aceptada vale lo que anunció). */
  const efecto = (u, c, x) => {
    const v = valorUno(c);
    const col = modo === "allwild" ? "" : esComodinUno(c) ? x.col : colorUno(c);
    tope = { c, col };
    if (v === "D" || c === "ND") {
      cartas[u] -= x.n; op(u, "dc", col, x.n);
      suceso({ e: "descarta", uid: u, col, n: x.n });
    }
    if (c === "NF") op(u, "fa", x.mano);
    if (cartas[u] <= 0) { cartas[u] = 0; gana(u, "uno"); return; }
    const dos = activos().length === 2;
    let luego = sig(u);
    if (modo === "allwild") {
      if (c === "N+2" || c === "N+4") { const w = sig(u); roba(w, roboUno(c), "carta"); luego = sig(u, 2); }
      else if (c === "NS") luego = sig(u, 2);
      else if (c === "NS2") luego = sig(u, 3);
      else if (c === "NI") { dir = -dir; luego = dos ? u : sig(u); }
      else if (c === "NT2") roba(x.obj, 2, "diana");
      else if (c === "NW") return intercambia([[u, x.obj], [x.obj, u]], luego, "NW");
      turno = luego;
      return;
    }
    if (v === "S") luego = sig(u, 2);
    else if (v === "I") { dir = -dir; luego = dos ? u : sig(u); }
    else if (v === "T") luego = u;
    else if (nm && roboUno(c)) {
      if (c === "NI4" || c === "NI8") dir = -dir;
      const val = roboUno(c);
      let tot = (pena ? pena.n : 0) + val;
      if (x.moneda) tot *= 2;
      pena = { n: tot, min: val, de: u };
      turno = sig(u);
      return;
    }
    else if (v === "+2") { const w = sig(u); roba(w, 2, "carta"); luego = sig(u, 2); }
    else if (c === "N+4" && modo === "clasico") {
      espera = { k: "reto", uid: sig(u), de: u, prev: x.prev };
      turno = sig(u);
      return;
    }
    else if (c === "N+4") { const w = sig(u); roba(w, 4, "carta"); luego = sig(u, 2); }
    else if (nm && v === "7") return intercambia([[u, x.obj], [x.obj, u]], luego, "7");
    else if (nm && v === "0") return intercambia(activos().map(w => [w, sig1(w)]), luego, "0");
    else if (c === "NC") {
      tope = { c, col: "" };
      espera = { k: "ruleta", uid: sig(u), de: u, col: "", n: 0 };
      turno = sig(u);
      return;
    }
    else if (c === "NF") {
      const w = sig(u), n = x.mano.filter(y => !esNumeroUno(y)).length;
      if (n >= 7) {
        roba(w, UNO_TOPE, "final");
        for (const o of activos()) if (o !== u && o !== w) roba(o, 5, "final");
      } else roba(w, n, "final");
      suceso({ e: "final", uid: u, a: w, n, mano: x.mano });
      revisaTope();
      luego = sig1(w);
    }
    else if (c === "NM") { for (const o of activos()) if (cartas[o] < UNO_MUERTE) roba(o, UNO_MUERTE - cartas[o], "muerte"); }
    else if (c === "NL") {
      const faltan = activos().filter(o => o !== u && cartas[o] > 0);
      espera = { k: "tapas", de: u, col, faltan, tapas: {}, abiertas: {} };
      turno = "";
      if (!faltan.length) { espera = null; turno = luego; }
      return;
    }
    revisaTope();
    if (ganador === null) turno = vivoOSig(luego);
  };

  /* El reto del Liar's se cierra: las cartas que no se destaparon, y la
     verdadera que lo paró, se quedan en el descarte. */
  const cierraTapas = d => {
    espera = null;
    suceso({ e: "tapas", uid: d.de, abiertas: d.abiertas });
    const vacios = ids.filter(o => activo(o) && d.tapas[o] && cartas[o] === 0);
    if (vacios.length) {
      /* Si alguien se quedó sin cartas, gana el primero desde quien retó. */
      for (let k = 1; k <= N; k++) { const c = alrededor(d.de, k); if (vacios.includes(c)) { gana(c, "uno"); return; } }
    }
    turno = sig(d.de);
  };

  /* Alguien se va: lo que se le estaba esperando no puede quedarse
     esperando. */
  const repara = u => {
    const e = espera;
    if (olvido === u) olvido = "";
    if (e) {
      if (e.k === "sobres" && e.pares.some(x => x.de === u || x.a === u)) { espera = null; turno = vivoOSig(e.luego); }
      else if ((e.k === "tras" || e.k === "hasta") && e.uid === u) { espera = null; turno = sig1(u); }
      else if (e.k === "reto" && (e.uid === u || e.de === u)) { espera = null; turno = vivoOSig(e.uid); }
      else if (e.k === "resp" && (e.uid === u || e.reta === u)) { espera = null; turno = vivoOSig(e.reta); }
      else if (e.k === "ruleta" && e.uid === u) { espera = null; turno = sig1(u); }
      else if (e.k === "duda") {
        if (e.de === u) { tope = e.antes; espera = null; turno = sig1(u); }
        else if (e.sig === u) e.sig = sig1(e.de);
      } else if (e.k === "revela" && e.uid === u) {
        if (e.por === "duda") { tope = e.d.antes; espera = null; turno = sig1(u); }
        else { espera = e.d; if (!Object.keys(e.d.tapas).some(o => activo(o) && !e.d.abiertas[o])) cierraTapas(e.d); }
      } else if (e.k === "revela" && e.por === "tapa" && e.d.de === u) cierraTapas(e.d);
      else if (e.k === "tapas") {
        if (e.de === u) cierraTapas(e);
        else { e.faltan = e.faltan.filter(o => o !== u); if (e.faltan.every(o => e.tapas[o])) espera = { ...e, k: "destapa" }; }
      } else if (e.k === "destapa") {
        if (e.de === u || !Object.keys(e.tapas).some(o => o !== u && activo(o) && !e.abiertas[o])) cierraTapas(e);
      }
    }
    if (!espera && turno === u) turno = sig1(u);
    if (!espera && pena && turno && !activo(turno)) turno = sig1(turno);
  };

  const TURNO = new Set(["juega", "roba", "pasa", "carga", "reta", "ruleta", "saca", "miente", "merced"]);

  for (const j of jugadasDe(p)) {
    const u = j.uid;
    if (!ficha[u]) continue;
    if (j.t === "s") { if (ganador !== null) semillas[u] = true; continue; }
    if (j.t === "abandona") {
      if (ganador !== null || fuera[u]) continue;
      fuera[u] = true;
      suceso({ e: "abandona", uid: u });
      const quedan = ids.filter(o => !fuera[o] && !elim[o]);
      if (quedan.length <= 1) { gana(quedan[0] || "", "abandono"); continue; }
      if (!listos) continue;
      if (etapa === "arranque") { if (ids.every(o => fuera[o] || arr[o])) arranca(); continue; }
      if (etapa === "monedas") { if (activos().every(o => monedas[o])) etapa = "juego"; }
      repara(u);
      continue;
    }
    if (ganador !== null || !listos || !activo(u)) continue;

    if (j.t === "k") {
      const c = String(j.c || "");
      if (etapa !== "arranque" || arr[u]) continue;
      if (!/^[0-9a-f]{64}$/.test(c) || sha256hex(c) !== ficha[u].hcad) {
        if (!falsas.some(f => f.uid === u && f.que === "llave")) { falsas.push({ uid: u, que: "llave" }); suceso({ e: "falsa", uid: u }); }
        continue;
      }
      arr[u] = c;
      if (ids.every(o => fuera[o] || arr[o])) arranca();
      continue;
    }
    if (etapa === "monedas") {
      if (j.t === "moneda" && !monedas[u] && (j.lado === "mercy" || j.lado === "nomercy")) {
        monedas[u] = { lado: j.lado, usada: false };
        suceso({ e: "moneda", uid: u, lado: j.lado });
        if (activos().every(o => monedas[o])) etapa = "juego";
      }
      continue;
    }
    if (etapa !== "juego") continue;

    /* ¡UNO! y pillar al que se olvidó. */
    if (j.t === "uno") {
      if (olvido === u) { olvido = ""; suceso({ e: "uno", uid: u }); }
      continue;
    }
    if (j.t === "pilla") {
      const a = j.a;
      if (a !== u && olvido === a && activo(a) && cartas[a] === 1 && !(espera && espera.k === "sobres")) {
        olvido = "";
        suceso({ e: "pilla", uid: u, a });
        roba(a, 2, "uno");
      }
      continue;
    }
    if (TURNO.has(j.t) && olvido && olvido !== u) olvido = "";

    const e = espera;
    const miTurno = !e && turno === u;
    const tras = e && (e.k === "tras" || e.k === "hasta") && e.uid === u;

    if (j.t === "juega") {
      const c = String(j.c || "");
      if (!(miTurno || tras) || !codigos.has(c) || esMentiraUno(c)) continue;
      if (!jugableUno(c, { modo, tope, pena })) continue;
      /* La ruleta no pide color a quien la tira: lo elige la víctima. */
      if (esComodinUno(c) && modo !== "allwild" && c !== "NC" && !UNO_COLORES.includes(j.col)) continue;
      const quedan = cartas[u] - 1;
      const x = { col: j.col, prev: tope.col, obj: j.obj, n: 0, mano: null, moneda: false };
      if ((nm && valorUno(c) === "7") || c === "NW") {
        if (quedan > 0 && (!activo(j.obj) || j.obj === u)) continue;
      }
      if (c === "NT2" && !activo(j.obj)) continue;
      if (valorUno(c) === "D" || c === "ND") {
        const n = Number(j.n);
        if (!Number.isInteger(n) || n < 0 || n > quedan) continue;
        x.n = n;
      }
      if (c === "NF") {
        const m = listaUno(j.mano).map(String);
        if (m.length !== quedan || !m.every(y => codigos.has(y))) continue;
        x.mano = m;
      }
      if (j.moneda) {
        const mo = monedas[u];
        if (!mo || mo.lado !== "nomercy" || mo.usada || !roboUno(c)) continue;
        mo.usada = true; x.moneda = true;
        suceso({ e: "usamoneda", uid: u, lado: "nomercy" });
      }
      cartas[u] = quedan;
      op(u, "j", c, tras ? 1 : 0);
      espera = null;
      jugadas++;
      suceso({ e: "juega", uid: u, c, col: j.col || "", obj: j.obj || "", moneda: x.moneda || undefined });
      if (quedan - (x.n || 0) === 1) { if (j.uno) suceso({ e: "uno", uid: u }); else olvido = u; }
      efecto(u, c, x);
      continue;
    }
    if (j.t === "miente") {
      const di = String(j.di || ""), h = String(j.h || "");
      if (modo !== "liar" || !miTurno || !anunciablesUno().includes(di) || !/^[0-9a-f]{64}$/.test(h)) continue;
      if (!jugableUno(di, { modo, tope, pena })) continue;
      if (esComodinUno(di) && !UNO_COLORES.includes(j.col)) continue;
      cartas[u]--;
      const n = ocultas[u]++;
      op(u, "h", h, n, "m");
      const antes = tope;
      tope = { c: di, col: esComodinUno(di) ? j.col : colorUno(di), oculta: true };
      espera = { k: "duda", de: u, di, col: j.col || "", h, n, sig: sig(u), antes };
      jugadas++;
      suceso({ e: "miente", uid: u, di, col: j.col || "" });
      if (cartas[u] === 1) { if (j.uno) suceso({ e: "uno", uid: u }); else olvido = u; }
      continue;
    }
    if (j.t === "roba") {
      if (!miTurno || pena || modo === "allwild") continue;
      if (nm) {
        const n = Number(j.n);
        if (!Number.isInteger(n) || n < 1 || n > UNO_TOPE + 1) continue;
        roba(u, n, "hasta", { c: tope.c, col: tope.col });
        revisaTope();
        if (ganador !== null) continue;
        if (elim[u]) turno = sig1(u);
        else espera = { k: "hasta", uid: u };
      } else {
        roba(u, 1, "turno");
        espera = { k: "tras", uid: u };
      }
      continue;
    }
    /* Tras robar hasta poder, lo honrado es jugar la última; pasar se
       deja (una pantalla que contó mal no debe dejar la mesa parada)
       y lo juzga la auditoría. */
    if (j.t === "pasa") {
      if (!(e && (e.k === "tras" || e.k === "hasta") && e.uid === u)) continue;
      if (e.k === "hasta") op(u, "ph", { c: tope.c, col: tope.col });
      espera = null;
      suceso({ e: "pasa", uid: u });
      turno = sig(u);
      continue;
    }
    if (j.t === "carga") {
      if (miTurno && pena) {
        const n = pena.n;
        pena = null;
        roba(u, n, "pena");
        revisaTope();
        if (ganador === null) turno = sig1(u);
      } else if (e && e.k === "reto" && e.uid === u) {
        espera = null;
        roba(u, 4, "carta");
        turno = sig(u);
      }
      continue;
    }
    if (j.t === "reta") {
      if (!(e && e.k === "reto" && e.uid === u)) continue;
      espera = { k: "resp", uid: e.de, reta: u, prev: e.prev };
      turno = "";
      suceso({ e: "reta", uid: u, a: e.de });
      continue;
    }
    if (j.t === "resp") {
      if (!(e && e.k === "resp" && e.uid === u)) continue;
      const legal = !!j.ok;
      op(u, "w4", legal ? 1 : 0, e.prev);
      espera = null;
      suceso({ e: "resp", uid: u, a: e.reta, legal });
      if (legal) { roba(e.reta, 6, "reto"); turno = sig(e.reta); }
      else { roba(u, 4, "reto"); turno = e.reta; }
      continue;
    }
    /* La ruleta, en dos tiempos: la víctima elige el color y luego saca
       de una en una, cada carta un clic. La pantalla dice en `ok` si
       la que acaba de sacar es del color (solo ella puede saberlo, el
       mazo es suyo) y la auditoría lo comprueba al final. Una sala de
       antes traía `n` y lo sacaba todo de golpe; eso sigue valiendo. */
    if (j.t === "ruleta") {
      if (!(e && e.k === "ruleta" && e.uid === u) || e.col || !UNO_COLORES.includes(j.col)) continue;
      tope = { ...tope, col: j.col };
      suceso({ e: "ruleta", uid: u, col: j.col });
      const n = Number(j.n);
      if (j.n === undefined) { espera = { ...e, col: j.col, n: 0 }; continue; }
      if (!Number.isInteger(n) || n < 1 || n > UNO_TOPE + 1) continue;
      espera = null;
      roba(u, n, "ruleta", j.col);
      revisaTope();
      if (ganador === null) turno = sig1(u);
      continue;
    }
    if (j.t === "saca") {
      if (!(e && e.k === "ruleta" && e.uid === u && e.col)) continue;
      /* `k` es cuántas llevaba al pedirla: un doble clic no saca dos. */
      if (j.k !== undefined && Number(j.k) !== e.n) continue;
      const ok = !!j.ok;
      roba(u, 1, "rul1", { col: e.col, ok: ok ? 1 : 0 });
      suceso({ e: "saca", uid: u, col: e.col, ok, n: e.n + 1 });
      revisaTope();
      if (ganador !== null) continue;
      if (ok || elim[u]) { espera = null; turno = sig1(u); }
      else espera = { ...e, n: e.n + 1 };
      continue;
    }
    if (j.t === "sobre") {
      if (!(e && e.k === "sobres")) continue;
      const clave = u + ">" + j.a;
      if (!e.pares.some(x => x.de === u && x.a === j.a) || e.hechos[clave] !== undefined || typeof j.enc !== "string") continue;
      e.hechos[clave] = j.enc;
      if (e.pares.every(x => e.hechos[x.de + ">" + x.a] !== undefined)) cierraSobres();
      continue;
    }
    if (j.t === "merced") {
      const mo = monedas[u];
      if (!miTurno || !mo || mo.lado !== "mercy" || mo.usada) continue;
      mo.usada = true;
      if (olvido === u) olvido = "";
      op(u, "v");
      cartas[u] = 0;
      pena = null;
      suceso({ e: "usamoneda", uid: u, lado: "mercy" });
      roba(u, UNO_MANO, "merced");
      continue;
    }
    if (j.t === "cree") {
      if (!(e && e.k === "duda" && e.sig === u)) continue;
      espera = null;
      suceso({ e: "cree", uid: u, a: e.de });
      efecto(e.de, e.di, { col: e.col });
      continue;
    }
    if (j.t === "duda") {
      if (!(e && e.k === "duda" && e.de !== u)) continue;
      espera = { k: "revela", uid: e.de, h: e.h, n: e.n, por: "duda", dudon: u, d: e };
      suceso({ e: "duda", uid: u, a: e.de });
      continue;
    }
    if (j.t === "revela") {
      if (!(e && e.k === "revela" && e.uid === u)) continue;
      const c = String(j.c || "");
      if (!codigos.has(c) || tapaUno(c, String(j.s || "")) !== e.h) {
        if (!falsas.some(f => f.uid === u && f.que === "revela" && f.n === e.n)) {
          falsas.push({ uid: u, que: "revela", n: e.n });
          suceso({ e: "falsa", uid: u });
        }
        continue;
      }
      if (e.por === "duda") {
        const d = e.d;
        if (esMentiraUno(c) && sinTilde(c) === d.di) {
          suceso({ e: "verdad", uid: u, a: e.dudon, c });
          espera = null;
          roba(e.dudon, 1, "duda");
          efecto(u, d.di, { col: d.col });
        } else {
          suceso({ e: "mentira", uid: u, a: e.dudon, c });
          espera = null;
          tope = d.antes;
          cartas[u] += 1; op(u, "b", c);
          if (olvido === u) olvido = "";
          roba(u, 1, "mentira");
          turno = sig(u);
        }
      } else {
        const d = e.d;
        const verdad = colorUno(c) === d.col;
        d.abiertas[u] = { c, v: verdad };
        suceso({ e: verdad ? "verdad" : "mentira", uid: u, a: d.de, c, tapa: true });
        if (verdad) cierraTapas(d);
        else {
          cartas[u] += 1; op(u, "b", c);
          roba(u, 1, "mentira");
          espera = d;
          if (!Object.keys(d.tapas).some(o => activo(o) && !d.abiertas[o])) cierraTapas(d);
        }
      }
      continue;
    }
    if (j.t === "tapa") {
      const h = String(j.h || "");
      if (!(e && e.k === "tapas" && e.faltan.includes(u)) || e.tapas[u] || !/^[0-9a-f]{64}$/.test(h)) continue;
      cartas[u]--;
      const n = ocultas[u]++;
      op(u, "h", h, n, "t");
      e.tapas[u] = { h, n };
      suceso({ e: "tapa", uid: u });
      if (e.faltan.every(o => e.tapas[o] || !activo(o))) espera = { ...e, k: "destapa" };
      continue;
    }
    if (j.t === "destapa") {
      if (!(e && e.k === "destapa" && e.de === u)) continue;
      const t = e.tapas[j.a];
      if (!t || e.abiertas[j.a] || !activo(j.a)) continue;
      espera = { k: "revela", uid: j.a, h: t.h, n: t.n, por: "tapa", d: e };
      suceso({ e: "destapa", uid: u, a: j.a });
      continue;
    }
    if (j.t === "basta") {
      if (!(e && e.k === "destapa" && e.de === u)) continue;
      cierraTapas(e);
      continue;
    }
  }

  /* Quién debe algo ahora mismo, y qué. Lo que las pantallas mandan
     solas (llaves, sobres, respuestas, revelaciones) no cuenta como
     «te toca». */
  let esp = null, debe = [];
  if (listos && ganador === null) {
    if (etapa === "arranque") esp = { k: "llaves", faltan: ids.filter(o => !fuera[o] && !arr[o]) };
    else if (etapa === "monedas") { esp = { k: "monedas", faltan: activos().filter(o => !monedas[o]) }; debe = esp.faltan; }
    else if (espera) {
      esp = espera;
      if (espera.k === "sobres") esp = { ...espera, faltan: espera.pares.filter(x => espera.hechos[x.de + ">" + x.a] === undefined) };
      if (espera.k === "tapas") esp = { ...espera, faltan: espera.faltan.filter(o => activo(o) && !espera.tapas[o]) };
      const k = esp.k;
      debe = k === "tras" || k === "hasta" || k === "reto" || k === "ruleta" ? [esp.uid]
        : k === "duda" ? [esp.sig] : k === "tapas" ? esp.faltan : k === "destapa" ? [esp.de] : [];
    } else { esp = { k: pena ? "pena" : "turno", uid: turno }; debe = [turno]; }
  }
  const fin = ganador !== null;
  return {
    fase: !listos ? "espera" : fin ? "fin" : "jugando",
    modo, nm, etapa, cartas, fuera, elim, monedas, mezcla, tope, dir, pena: fin ? null : pena,
    turno: fin ? "" : (espera ? "" : turno), espera: esp, debe: fin ? [] : debe,
    olvido: fin ? "" : olvido, ops, hist, falsas, ganador, motivo, semillas, jugadas
  };
}

/* ---------- repasar las manos ----------
   Lo que tiene cada uno sale de repetir `ops` con su semilla. Con un
   solo secreto (el propio) es lo que pinta la pantalla; con todos es la
   auditoría, y entonces `fallo(uid, que)` avisa de cada cosa que no
   cuadra. Una mano que no se puede saber (secreto sin revelar) es
   null y no se comprueba. */
export function repasaUno(est, secretos, fallo) {
  const modo = est.modo, mezcla = est.mezcla;
  const pk = {};
  for (const j of est.jugadores || []) pk[j.uid] = j.pk || "";
  const manos = {}, k = {}, ultima = {}, tapadas = {};
  for (const j of est.jugadores || []) { manos[j.uid] = secretos[j.uid] ? [] : null; k[j.uid] = 0; tapadas[j.uid] = {}; }
  const f = (u, que) => { if (fallo) fallo(u, que); };
  const quita = (m, c) => { const i = m.indexOf(c); if (i < 0) return false; m.splice(i, 1); return true; };
  const ilegibles = [];
  for (const o of est.ops || []) {
    const [u, t] = o;
    if (t === "X") {
      const [, , id, lista] = o;
      const antes = {};
      for (const [de] of lista) antes[de] = manos[de] ? manos[de].slice() : null;
      for (const [de, a, enc] of lista) {
        let dentro = null, visto = false;
        if (secretos[de]) {
          const m = abreSobreUno(dhCompartida(secretos[de].sem, secretos[de].sal, pk[a]), id, enc, modo);
          visto = true;
          if (!m || m.slice().sort().join() !== antes[de].slice().sort().join()) f(de, "sobre");
          dentro = antes[de].slice();
        }
        if (secretos[a] && !visto) {
          dentro = abreSobreUno(dhCompartida(secretos[a].sem, secretos[a].sal, pk[de]), id, enc, modo);
          if (!dentro) { ilegibles.push(de); dentro = null; }
        }
        if (manos[a] !== null || secretos[a]) manos[a] = dentro;
      }
      continue;
    }
    const s = secretos[u], m = manos[u];
    if (!s || !m) continue;
    if (t === "r") {
      const [, , n, por, ctx] = o;
      const nuevas = [];
      for (let i = 0; i < n; i++) nuevas.push(cartaUno(modo, s.sem, s.sal, mezcla, k[u]++));
      m.push(...nuevas);
      if (nuevas.length) ultima[u] = nuevas[nuevas.length - 1];
      if (fallo && por === "hasta") {
        const ok = c => jugableUno(c, { modo, tope: ctx });
        const lleno = m.length >= UNO_TOPE;
        if (nuevas.slice(0, -1).some(ok) || (!lleno && !ok(nuevas[nuevas.length - 1]))) f(u, "roba");
      }
      if (fallo && por === "rul1" && (colorUno(nuevas[0]) === ctx.col) !== !!ctx.ok) f(u, "ruleta");
      if (fallo && por === "ruleta") {
        const es = c => colorUno(c) === ctx;
        const lleno = m.length >= UNO_TOPE;
        if (nuevas.slice(0, -1).some(es) || (!lleno && !es(nuevas[nuevas.length - 1]))) f(u, "ruleta");
      }
    } else if (t === "j") {
      const [, , c, trasRobar] = o;
      if (trasRobar && c !== ultima[u]) f(u, "carta");
      if (!quita(m, c)) f(u, "carta");
    } else if (t === "h") {
      const [, , h, n, tipo] = o;
      const sal = salUno(s.sem, s.sal, n);
      const c = m.find(x => tapaUno(x, sal) === h);
      if (!c) f(u, "tapada");
      else { quita(m, c); tapadas[u][n] = c; if (tipo === "m" && !esMentiraUno(c)) f(u, "tapada"); }
    } else if (t === "ph") {
      if (fallo && m.length < UNO_TOPE && jugableUno(ultima[u], { modo, tope: o[2] })) f(u, "roba");
    } else if (t === "b") m.push(o[2]);
    else if (t === "dc") {
      const [, , col, n] = o;
      const antes = m.length;
      for (let i = m.length - 1; i >= 0; i--) if (colorUno(m[i]) === col) m.splice(i, 1);
      if (antes - m.length !== n) f(u, "descarte");
    } else if (t === "v" || t === "e") m.length = 0;
    else if (t === "w4") {
      const [, , legal, prev] = o;
      if (!!legal !== !m.some(c => colorUno(c) === prev)) f(u, "reto");
    } else if (t === "fa") {
      if (listaUno(o[2]).slice().sort().join() !== m.slice().sort().join()) f(u, "final");
    }
  }
  return { manos, ilegibles, tapadas };
}

/* La mano propia, para pintar, y las cartas que uno tiene boca abajo
   en la mesa (por su `n`), que son las que habrá que destapar. */
export function manoUno(est, uid, sec) {
  if (!sec || !est || !est.mezcla) return { mano: [], ilegibles: [], tapadas: {} };
  const r = repasaUno(est, { [uid]: sec }, null);
  return { mano: r.manos[uid] || [], ilegibles: r.ilegibles, tapadas: r.tapadas[uid] || {} };
}

/* Lo que la pantalla necesita para jugar su propia mano sin mirar la
   de nadie: cuántas cartas lleva robadas de su mazo (el `k` de la
   siguiente) y cuántas ha puesto boca abajo (el `n` de la sal de la
   siguiente). Salen de `ops`, igual que la mano. */
export function cuentaUno(est, uid) {
  let robadas = 0, ocultas = 0;
  for (const o of (est && est.ops) || []) {
    if (o[0] !== uid) continue;
    if (o[1] === "r") robadas += o[2];
    else if (o[1] === "h") ocultas++;
  }
  return { robadas, ocultas };
}

/* Robar hasta poder jugar (No Mercy), o hasta sacar el color de la
   ruleta: cuántas cartas son, calculado con el mazo propio. Para al
   llegar a 25 en la mano, que es quedar fuera. */
export function robaHastaUno(est, sec, uid, mano, vale) {
  const { robadas } = cuentaUno(est, uid);
  for (let i = 0; ; i++) {
    const c = cartaUno(est.modo, sec.sem, sec.sal, est.mezcla, robadas + i);
    if (vale(c) || mano.length + i + 1 >= UNO_TOPE) return i + 1;
  }
}

/* La carta siguiente de la ruleta, sacada por la víctima: la jugada
   que la pide y dice si es del color. */
export function sacaRuletaUno(est, sec, uid) {
  const e = est.espera || {};
  const c = cartaUno(est.modo, sec.sem, sec.sal, est.mezcla, cuentaUno(est, uid).robadas);
  return { t: "saca", uid, ok: colorUno(c) === e.col };
}

/* La auditoría de final de partida: con las semillas reveladas, la
   partida entera otra vez. Devuelve [{uid, que}], como la de Flip 7:
   `que` es "semilla" si no cuadra con lo prometido en la ficha, "oculta"
   si nunca se reveló (aviso suave: cerrar la pestaña no es hacer
   trampa), y el nombre de la comprobación que falló si no. */
export async function auditaUno(partida, estado) {
  const secretos = {}, fallos = [];
  const pon = (uid, que) => { if (!fallos.some(x => x.uid === uid && x.que === que)) fallos.push({ uid, que }); };
  for (const j of jugadasDe(partida)) {
    if (j.t !== "s" || secretos[j.uid]) continue;
    const f = (estado.jugadores || []).find(x => x.uid === j.uid);
    if (!f) continue;
    const sem = j.sem, sal = String(j.sal || "");
    const ok = await compromisoValido(sem, sal, f.hmazo)
      && sha256hex(arrUno(sem, sal)) === f.hcad && dhPublica(sem, sal) === f.pk;
    if (!ok) { pon(j.uid, "semilla"); continue; }
    secretos[j.uid] = { sem, sal };
  }
  if (estado.mezcla) repasaUno(estado, secretos, pon);
  for (const j of estado.jugadores || []) if (!secretos[j.uid] && !fallos.some(x => x.uid === j.uid)) pon(j.uid, "oculta");
  return fallos;
}

/* ============================================================
   Catan — colonos, comercio y un ladrón, sin nadie que tire los dados

   Las reglas son las de la caja: dos poblados y dos caminos por cabeza
   en serpiente, dados cada turno, producción de los hexágonos vecinos,
   el siete que obliga a descartar y trae al ladrón, comercio con la
   banca (4:1, 3:1 o 2:1 con puerto) y entre jugadores, cartas de
   desarrollo, ruta más larga y mayor ejército. Encima, lo que quien
   abre la sala elige:

   - **Ampliación 5–6** (sola, según cuántos se sienten): isla de 30
     hexágonos, más fichas y puertos, mazo de 34 cartas y la **fase
     especial de construcción** — al acabar cada turno, los demás, en
     orden, pueden construir o comprar sin comerciar. El reductor salta
     solo a quien no puede pagar nada, que es casi siempre casi todos:
     así la fase no convierte cada turno en seis esperas.
   - **Navegantes**: la isla principal más islotes separados por mar,
     barcos (madera + lana) que llevan la ruta por el agua, un barco
     abierto que se puede mover una vez por turno, el pirata que bloquea
     y roba a los barcos, ríos de oro que dan el recurso que uno elija y
     +2 puntos por el primer poblado en cada isla nueva. Se juega a 12.
   - **Baraja de eventos** (de Mercaderes y Bárbaros): los dados salen
     de un mazo de 36 cartas con la distribución exacta de dos dados,
     que se rebaraja cuando quedan cinco. Menos rachas, la misma media.
   - **Ladrón amistoso**: ni el ladrón ni el pirata pueden ir a donde
     perjudiquen a quien tiene dos puntos o menos.
   - **Maestro del puerto**: +2 puntos a quien sume más puntos de
     puerto (poblado en puerto 1, ciudad 2; al menos 3). Meta +1.
   - **Partida** corta o larga: la meta baja o sube dos puntos.

   Lo difícil vuelve a ser el azar sin servidor, y aquí hay de tres
   clases:

   1. **Los dados y los robos.** Cada jugador tiene una cadena de
      hashes como la del cacho (`cadenaCatan`, punta `hcad` en la
      ficha) y cada vez que hace falta azar se juntan **dos** llaves
      de dos personas distintas: la de quien tira (va dentro de la
      jugada `tira`, o de la del ladrón) y la del primero que conteste
      de los demás — el siguiente en la mesa si es una tirada, la
      víctima si es un robo. Ninguno de los dos conoce la llave del
      otro antes de publicar la suya, así que ninguno escoge el
      resultado. La llave k-ésima de cada uno es la k-ésima de su
      cadena, siempre la siguiente: `aceptaLlave` exige que su hash
      sea la anterior, así que nadie puede elegir entre varias.
      El precio, dicho como en Flip 7: quien ayuda ya ha visto la
      llave de quien tira cuando manda la suya, así que sabe qué va a
      salir y podría callarse; entonces responde otro (suplente, tras
      unos segundos) y sale otra cosa. Puede provocar una segunda
      tirada, no elegirla, y con dos en la mesa no hay suplente: la
      votación es el remedio, como con cualquier pestaña dormida.
   2. **Las cartas de desarrollo.** Cada uno roba de su propio mazo,
      como en el ONO: la carta k que compra `u` sale de su semilla
      privada y de la `mezcla` del arranque (`cartaCatan`), así que
      nadie más sabe qué tiene. Es un muestreo con reposición de las
      proporciones de la caja: lo que se pierde es que el mazo se
      agote. Al acabar se revelan las semillas y `auditaCatan`
      comprueba que cada carta jugada fuera la que tocaba.
   3. **El tablero** sale de la `semilla` pública de la sala, igual en
      todas las pantallas: no hay nada que ocultar en él. Quién empieza
      sale de la mezcla del arranque, en el que todos revelan su
      primera llave.

   Lo que no se esconde, y se dice: las manos de recursos están en el
   registro. La pantalla solo enseña cuántas cartas tiene cada rival,
   pero quien abra la consola puede contarlas — en la mesa de verdad
   también se pueden contar, solo que con más esfuerzo. La banca no se
   agota.
   ============================================================ */

export const CT_CADENA = 800;
export const CT_RECURSOS = ["madera", "arcilla", "lana", "trigo", "mineral"];
export const CT_PRODUCE = { bosque: "madera", colinas: "arcilla", pasto: "lana", campo: "trigo", montana: "mineral" };
export const CT_COSTE = {
  camino: { madera: 1, arcilla: 1 },
  barco: { madera: 1, lana: 1 },
  poblado: { madera: 1, arcilla: 1, lana: 1, trigo: 1 },
  ciudad: { trigo: 2, mineral: 3 },
  desarrollo: { lana: 1, trigo: 1, mineral: 1 }
};
export const CT_TOPE = { camino: 15, barco: 15, poblado: 5, ciudad: 4 };
export const CT_CARTAS = {
  caballero: "Caballero", punto: "Punto de victoria", carreteras: "Construcción de carreteras",
  abundancia: "Año de la abundancia", monopolio: "Monopolio"
};
export const CT_EXPANSIONES = { base: "Base", mar: "Navegantes" };
export const CT_LIMITE_MANO = 7;
export const CT_RESTO_BARAJA = 5;

const ctRepite = (o) => Object.entries(o).flatMap(([k, n]) => Array(n).fill(k));
const CT_MAZO = ctRepite({ caballero: 14, punto: 5, carreteras: 2, abundancia: 2, monopolio: 2 });
const CT_MAZO_GRANDE = ctRepite({ caballero: 20, punto: 5, carreteras: 3, abundancia: 3, monopolio: 3 });
/* Las 36 combinaciones de dos dados, una carta por combinación. */
export const CT_BARAJA = (() => {
  const b = [];
  for (let s = 2; s <= 12; s++) for (let k = 0; k < 6 - Math.abs(7 - s); k++) b.push(s);
  return b;
})();

/* Lo que eligió quien abrió la sala. Los campos llegan como números
   del `<select>`; lo que no se entiende vale lo de siempre. */
export function opcionesCatan(p) {
  const si = k => Number(p && p[k]) === 1;
  const largo = Number(p && p.largo);
  return {
    mar: !!p && p.exp === "mar",
    baraja: si("baraja"), amable: si("amable"), puerto: si("puerto"),
    largo: largo === -2 || largo === 2 ? largo : 0
  };
}
export const metaCatan = o => (o.mar ? 12 : 10) + (o.puerto ? 1 : 0) + (o.largo || 0);

/* ---------- El tablero ----------
   Hexágonos con la punta arriba, en coordenadas enteras: el centro de
   la fila f, columna c, está en x = 2c + (f impar), y = 3f, y sus
   esquinas en (x, y−2), (x+1, y−1), (x+1, y+1), (x, y+2)… Con enteros
   dos hexágonos vecinos encuentran la esquina compartida por su clave
   exacta, sin comparar decimales — y sin senos ni cosenos, que cada
   navegador redondea a su manera y aquí los dos tableros tienen que
   ser idénticos hasta el último vértice.

   Los planos: «L» tierra de la isla principal, un dígito tierra de un
   islote, «.» nada (el mar se añade alrededor). Las filas impares van
   desplazadas medio hexágono a la derecha. */
const CT_ESQ = [[0, -2], [1, -1], [1, 1], [0, 2], [-1, 1], [-1, -1]];
const CT_VECINOS = [[2, 0], [1, 1], [-1, 1], [-2, 0], [-1, -1], [1, -1]];
const CT_PLANOS = {
  base: [".LLL.", "LLLL", "LLLLL", "LLLL", ".LLL."],
  baseGrande: ["..LLL", ".LLLL", ".LLLLL", "LLLLLL", ".LLLLL", ".LLLL", "..LLL"],
  mar: [".LLL..11", "LLLL..1.44", "LLLLL", "LLLL...22", ".LLL....2", ".....33", "......3"],
  marGrande: ["..LLL..11.4", ".LLLL..1..4", ".LLLLL...2", "LLLLLL..22", ".LLLLL", ".LLLL..3..5", "..LLL..33.55"]
};
const CT_REPARTO = {
  base: {
    tierra: { bosque: 4, colinas: 3, pasto: 4, campo: 4, montana: 3, desierto: 1 },
    fichas: [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12],
    puertos: ["3", "3", "3", "3", "madera", "arcilla", "lana", "trigo", "mineral"]
  },
  grande: {
    tierra: { bosque: 6, colinas: 5, pasto: 6, campo: 6, montana: 5, desierto: 2 },
    fichas: [2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6, 8, 8, 8, 9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12],
    puertos: ["3", "3", "3", "3", "3", "madera", "arcilla", "lana", "lana", "trigo", "mineral"]
  },
  islas: {
    tierra: { oro: 2, bosque: 1, colinas: 2, pasto: 2, campo: 2, montana: 2 },
    fichas: [3, 4, 4, 5, 6, 8, 9, 10, 10, 11, 12]
  },
  islasGrande: {
    tierra: { oro: 3, bosque: 2, colinas: 2, pasto: 2, campo: 2, montana: 3 },
    fichas: [2, 3, 3, 4, 5, 5, 6, 8, 9, 9, 10, 11, 11, 12]
  }
};

const ctTableros = new Map();
export function tableroCatan(semilla, grande, mar) {
  const clave = (semilla >>> 0) + ":" + (grande ? "g" : "n") + (mar ? "m" : "t");
  const ya = ctTableros.get(clave);
  if (ya) return ya;
  const plano = CT_PLANOS[(mar ? "mar" : "base") + (grande ? "Grande" : "")];
  const celdas = [], ocupa = new Set();
  const pon = (x, f, isla) => {
    const k = x + "," + f;
    if (ocupa.has(k)) return;
    ocupa.add(k);
    celdas.push({ x, f, isla });
  };
  plano.forEach((fila, f) => {
    for (let c = 0; c < fila.length; c++)
      if (fila[c] !== ".") pon(2 * c + (f & 1), f, fila[c] === "L" ? 0 : Number(fila[c]));
  });
  const tierra = celdas.slice();
  if (mar) {
    /* Con islas el mar es el rectángulo entero: los canales entre la
       isla y los islotes tienen que existir para poder navegarlos. */
    const xs = tierra.map(c => c.x), fs = tierra.map(c => c.f);
    const x0 = Math.min(...xs) - 2, x1 = Math.max(...xs) + 2, f0 = Math.min(...fs) - 1, f1 = Math.max(...fs) + 1;
    for (let f = f0; f <= f1; f++)
      for (let x = x0; x <= x1; x++) if ((((x - f) % 2) + 2) % 2 === 0) pon(x, f, -1);
  } else {
    for (const c of tierra) for (const [dx, df] of CT_VECINOS) pon(c.x + dx, c.f + df, -1);
  }
  celdas.sort((a, b) => a.f - b.f || a.x - b.x);

  const H = celdas.map((c, i) => ({ i, x: c.x, f: c.f, isla: c.isla, t: c.isla < 0 ? "mar" : "", n: 0, v: [], e: [] }));
  const V = [], E = [], vx = new Map(), ex = new Map();
  for (const h of H) {
    const cy = 3 * h.f;
    h.v = CT_ESQ.map(([dx, dy]) => {
      const k = (h.x + dx) + "," + (cy + dy);
      let id = vx.get(k);
      if (id == null) {
        id = V.length; vx.set(k, id);
        V.push({ i: id, x: h.x + dx, y: cy + dy, h: [], e: [], adj: [], tierra: false, puerto: "", isla: -1 });
      }
      V[id].h.push(h.i);
      return id;
    });
    for (let k = 0; k < 6; k++) {
      const a = Math.min(h.v[k], h.v[(k + 1) % 6]), b = Math.max(h.v[k], h.v[(k + 1) % 6]);
      const kk = a + "-" + b;
      let id = ex.get(kk);
      if (id == null) {
        id = E.length; ex.set(kk, id);
        E.push({ i: id, a, b, h: [], tierra: false, mar: false });
        V[a].e.push(id); V[b].e.push(id); V[a].adj.push(b); V[b].adj.push(a);
      }
      E[id].h.push(h.i);
      h.e.push(id);
    }
  }
  const vecinos = h => h.e.map(e => E[e].h.find(o => o !== h.i)).filter(o => o != null);

  /* Terrenos y fichas, barajados hasta que ningún 6 toque a un 8 ni a
     otro 6: dos números rojos juntos hacen una casilla que decide la
     partida antes de empezar. */
  const r = rng(((semilla >>> 0) ^ 0x5bd1e995) >>> 0);
  const regiones = [{ hs: H.filter(h => h.isla === 0), rep: CT_REPARTO[grande ? "grande" : "base"] }];
  if (mar) regiones.push({ hs: H.filter(h => h.isla > 0), rep: CT_REPARTO[grande ? "islasGrande" : "islas"] });
  const roja = n => n === 6 || n === 8;
  for (let intento = 0; intento < 600; intento++) {
    for (const { hs, rep } of regiones) {
      const ts = mezcla(ctRepite(rep.tierra), r), fs = mezcla(rep.fichas, r);
      let j = 0;
      hs.forEach((h, k) => { h.t = ts[k]; h.n = h.t === "desierto" ? 0 : fs[j++]; });
    }
    if (!H.some(h => roja(h.n) && vecinos(h).some(o => roja(H[o].n)))) break;
  }

  for (const v of V) {
    const t = v.h.filter(i => H[i].isla >= 0);
    v.tierra = t.length > 0;
    v.isla = t.length ? H[t[0]].isla : -1;
  }
  for (const e of E) {
    e.tierra = e.h.some(i => H[i].isla >= 0);
    e.mar = e.h.length === 2 && e.h.some(i => H[i].isla < 0);
  }

  /* Los puertos, repartidos a lo largo de la costa de la isla principal.
     La costa se recorre arista a arista (cada esquina de la costa toca
     exactamente dos) en vez de ordenarla por ángulo: `atan2` no está
     obligado a redondear igual en dos navegadores. */
  const costa = E.filter(e => e.h.length === 2 && e.h.some(i => H[i].isla === 0) && e.h.some(i => H[i].isla < 0));
  const porV = new Map();
  for (const e of costa) for (const w of [e.a, e.b]) { if (!porV.has(w)) porV.set(w, []); porV.get(w).push(e.i); }
  const peso = e => [V[e.a].y + V[e.b].y, V[e.a].x + V[e.b].x];
  let ini = costa[0];
  for (const e of costa) {
    const a = peso(e), b = peso(ini);
    if (a[0] < b[0] || (a[0] === b[0] && a[1] < b[1])) ini = e;
  }
  const orden = [], visto = new Set();
  let cur = ini ? ini.i : null, w = ini ? ini.a : -1;
  while (cur != null && !visto.has(cur)) {
    orden.push(cur); visto.add(cur);
    const e = E[cur], sig = e.a === w ? e.b : e.a;
    w = sig;
    const prox = (porV.get(sig) || []).find(x => !visto.has(x));
    cur = prox == null ? null : prox;
  }
  const tipos = mezcla(CT_REPARTO[grande ? "grande" : "base"].puertos, r);
  const L = orden.length, off = Math.floor(r() * L), paso = L / tipos.length;
  const puertos = tipos.map((tipo, k) => {
    const e = E[orden[(off + Math.round(k * paso)) % L]];
    V[e.a].puerto = V[e.b].puerto = tipo;
    return { e: e.i, tipo, h: e.h.find(i => H[i].isla < 0) };
  });

  const desierto = H.find(h => h.t === "desierto");
  let pirata = -1;
  if (mar) {
    /* El pirata empieza en alta mar, lo más cerca posible del centro. */
    const ts = H.filter(h => h.isla >= 0);
    const cx = ts.reduce((s, h) => s + h.x, 0) / ts.length, cy = ts.reduce((s, h) => s + 3 * h.f, 0) / ts.length;
    let mejor = Infinity;
    for (const h of H) {
      if (h.isla >= 0 || h.e.length !== 6 || vecinos(h).some(o => H[o].isla >= 0)) continue;
      const d = 3 * (h.x - cx) * (h.x - cx) + (3 * h.f - cy) * (3 * h.f - cy);
      if (d < mejor) { mejor = d; pirata = h.i; }
    }
  }
  const T = {
    H, V, E, puertos, pirata, grande: !!grande, mar: !!mar,
    ladron: desierto ? desierto.i : H.find(h => h.isla >= 0).i,
    islas: Math.max(0, ...H.map(h => h.isla))
  };
  if (ctTableros.size > 30) ctTableros.clear();
  ctTableros.set(clave, T);
  return T;
}

/* ---------- Manos ---------- */
const ctVacia = () => ({ madera: 0, arcilla: 0, lana: 0, trigo: 0, mineral: 0 });
export const cartasEnMano = m => CT_RECURSOS.reduce((s, r) => s + ((m && m[r]) | 0), 0);
export const alcanzaCatan = (m, c) => CT_RECURSOS.every(r => ((m && m[r]) | 0) >= ((c && c[r]) | 0));
const ctSuma = (m, c, s) => { for (const r of CT_RECURSOS) m[r] += s * ((c && c[r]) | 0); };
/* Un puñado de recursos que llega en una jugada: solo los cinco
   nombres, enteros y sin negativos; cualquier otra cosa lo invalida. */
function ctRecursos(o) {
  if (o != null && typeof o !== "object") return null;
  const r = ctVacia();
  for (const k in o || {}) {
    const n = Number(o[k]);
    if (!CT_RECURSOS.includes(k) || !Number.isInteger(n) || n < 0 || n > 99) return null;
    r[k] = n;
  }
  return r;
}
const ctNat = x => { const n = Number(x); return x !== "" && x != null && Number.isInteger(n) && n >= 0 ? n : -1; };

/* ---------- Dónde se puede construir ----------
   Todas reciben el estado reducido (o el que el reductor va armando,
   que tiene la misma forma), así la pantalla ilumina exactamente las
   casillas que el reductor va a aceptar. */
const ctLibre = (S, v) => !S.edif[v] && S.T.V[v].adj.every(w => !S.edif[w]);
export function puedePobladoCatan(S, u, v, inicial) {
  const V = S.T.V[v];
  if (!V || !V.tierra || !ctLibre(S, v)) return false;
  /* Con Navegantes se empieza en la isla principal: los islotes son
     para llegar a ellos. */
  /* Al colocar, además, tiene que caberle un camino (o un barco) al lado:
     si no, la colocación se quedaría esperando algo imposible. */
  if (inicial) return (!S.T.mar || V.h.some(i => S.T.H[i].isla === 0))
    && V.e.some(e => puedeCaminoCatan(S, u, e, v) || puedeBarcoCatan(S, u, e, v));
  return V.e.some(e => S.cam[e] === u || S.bar[e] === u);
}
/* Un camino enlaza con un camino propio, y un barco con un barco
   propio, por una esquina que no tenga un edificio ajeno; camino y
   barco solo se enlazan a través de un poblado o ciudad propios. */
function ctConecta(S, u, e, red, sin) {
  const E = S.T.E[e];
  for (const w of [E.a, E.b]) {
    const b = S.edif[w];
    if (b && b.u === u) return true;
    if (b) continue;
    if (S.T.V[w].e.some(x => x !== e && x !== sin && red[x] === u)) return true;
  }
  return false;
}
export function puedeCaminoCatan(S, u, e, desde) {
  const E = S.T.E[e];
  if (!E || !E.tierra || S.cam[e] != null || S.bar[e] != null) return false;
  if (desde != null && desde >= 0) return E.a === desde || E.b === desde;
  return ctConecta(S, u, e, S.cam, -1);
}
export function puedeBarcoCatan(S, u, e, desde, sin = -1) {
  const E = S.T.E[e];
  if (!S.T.mar || !E || !E.mar || e === sin || S.cam[e] != null || S.bar[e] != null || E.h.includes(S.pirata)) return false;
  if (desde != null && desde >= 0) return E.a === desde || E.b === desde;
  return ctConecta(S, u, e, S.bar, sin);
}
export function piezasCatan(S, u) {
  const n = { camino: 0, barco: 0, poblado: 0, ciudad: 0 };
  for (const k in S.cam) if (S.cam[k] === u) n.camino++;
  for (const k in S.bar) if (S.bar[k] === u) n.barco++;
  for (const k in S.edif) if (S.edif[k].u === u) n[S.edif[k].c === 2 ? "ciudad" : "poblado"]++;
  return n;
}
/* Las esquinas que toca la red de `u` (caminos, barcos y edificios):
   fuera de ellas no puede construir nada, así que no hace falta mirar
   el resto del mapa — que con Navegantes y seis jugadores son 180
   aristas por cada pregunta, y la fase especial pregunta mucho. */
function ctAlcance(S, u) {
  const vs = new Set(), T = S.T;
  for (const k in S.cam) if (S.cam[k] === u) { vs.add(T.E[k].a); vs.add(T.E[k].b); }
  for (const k in S.bar) if (S.bar[k] === u) { vs.add(T.E[k].a); vs.add(T.E[k].b); }
  for (const k in S.edif) if (S.edif[k].u === u) vs.add(+k);
  return vs;
}
function ctCandidatas(S, u, que, o) {
  const T = S.T;
  if (o.inicial) return T.V.map(v => v.i);
  if (o.desde != null && o.desde >= 0) return T.V[o.desde] ? T.V[o.desde].e : [];
  const vs = ctAlcance(S, u);
  if (que === "poblado") return [...vs];
  const es = new Set();
  for (const v of vs) for (const e of T.V[v].e) es.add(e);
  return [...es].sort((a, b) => a - b);
}
/* Sin piezas en la caja no hay sitio que valga: los topes van aquí
   para que la pantalla no ilumine casillas que el reductor rechazará. */
export function sitiosCatan(S, u, que, o = {}) {
  const out = [];
  if (CT_TOPE[que] && !o.inicial && o.desde == null && o.sin == null && (o.n || piezasCatan(S, u))[que] >= CT_TOPE[que]) return out;
  if (que === "ciudad") { for (const k in S.edif) if (S.edif[k].u === u && S.edif[k].c === 1) out.push(+k); return out; }
  const cs = ctCandidatas(S, u, que, o);
  if (que === "poblado") { for (const v of cs) if (puedePobladoCatan(S, u, v, o.inicial)) out.push(v); }
  else if (que === "camino") { for (const e of cs) if (puedeCaminoCatan(S, u, e, o.desde)) out.push(e); }
  else if (que === "barco") { for (const e of cs) if (puedeBarcoCatan(S, u, e, o.desde, o.sin)) out.push(e); }
  return out.sort((a, b) => a - b);
}

/* Un barco se puede mover si es el extremo abierto de su línea: en una
   de sus puntas no hay ni edificio propio ni otro barco propio. No uno
   botado este turno, no uno junto al pirata y solo uno por turno. */
export function barcosMoviblesCatan(S, u) {
  const T = S.T, out = [];
  if (!T.mar || S.movioBarco) return out;
  for (const k in S.bar) {
    const e = +k;
    if (S.bar[k] !== u || (S.nuevos || []).includes(e) || T.E[e].h.includes(S.pirata)) continue;
    const E = T.E[e];
    if ([E.a, E.b].some(w => !(S.edif[w] && S.edif[w].u === u) && !T.V[w].e.some(x => x !== e && S.bar[x] === u))) out.push(e);
  }
  return out;
}

/* Los puntos que se ven. Las cartas de punto solo cuentan reveladas. */
export function vpCatan(S, u) {
  let v = 0;
  for (const k in S.edif) if (S.edif[k].u === u) v += S.edif[k].c;
  if (S.largoDe === u) v += 2;
  if (S.ejercito === u) v += 2;
  if (S.puertoDe === u) v += 2;
  v += 2 * Object.keys((S.islas || {})[u] || {}).length;
  v += (((S.des || {})[u] || {}).puntos || []).length;
  return v;
}

/* El ladrón amistoso no pisa a quien tiene dos puntos o menos. Si eso
   dejara sin sitio al ladrón, puede ir a cualquier parte. */
const ctProtegido = (S, w) => S.O.amable && !S.fuera[w] && vpCatan(S, w) <= 2;
export function hexesLadronCatan(S, u) {
  const T = S.T, todos = [];
  for (const h of T.H) {
    if (h.isla >= 0) {
      if (h.i === S.ladron) continue;
      todos.push([h.i, h.v.some(v => S.edif[v] && S.edif[v].u !== u && ctProtegido(S, S.edif[v].u))]);
    } else if (T.mar && h.i !== S.pirata && h.e.some(e => T.E[e].mar)) {
      todos.push([h.i, h.e.some(e => S.bar[e] != null && S.bar[e] !== u && ctProtegido(S, S.bar[e]))]);
    }
  }
  const libres = todos.filter(x => !x[1]).map(x => x[0]);
  return libres.length ? libres : todos.map(x => x[0]);
}
export function victimasCatan(S, u, h) {
  const H = S.T.H[h];
  if (!H) return [];
  const vs = new Set();
  if (H.isla >= 0) { for (const v of H.v) if (S.edif[v]) vs.add(S.edif[v].u); }
  else for (const e of H.e) if (S.bar[e] != null) vs.add(S.bar[e]);
  return [...vs].filter(w => w !== u && !S.fuera[w] && cartasEnMano(S.mano[w]) > 0 && !ctProtegido(S, w)).sort();
}

/* Cuánto pide la banca por cada recurso: 4, o 3 con un puerto
   genérico, o 2 con el puerto de ese recurso. */
export function ratiosCatan(S, u) {
  const r = {};
  for (const k of CT_RECURSOS) r[k] = 4;
  for (const k in S.edif) {
    if (S.edif[k].u !== u) continue;
    const p = S.T.V[k].puerto;
    if (p === "3") for (const x of CT_RECURSOS) r[x] = Math.min(r[x], 3);
    else if (p) r[p] = 2;
  }
  return r;
}

/* La ruta comercial más larga: caminos y barcos seguidos, sin pasar por
   un edificio ajeno, y cambiando de camino a barco solo en un edificio
   propio. Búsqueda en profundidad desde cada tramo: con quince caminos
   y quince barcos como mucho, sale en nada. */
export function rutaCatan(S, u) {
  const T = S.T, tipo = new Map();
  for (const e in S.cam) if (S.cam[e] === u) tipo.set(+e, "c");
  for (const e in S.bar) if (S.bar[e] === u) tipo.set(+e, "b");
  if (!tipo.size) return 0;
  const usados = new Set();
  const dfs = (w, t) => {
    const b = S.edif[w];
    if (b && b.u !== u) return 0;
    let m = 0;
    for (const e of T.V[w].e) {
      if (usados.has(e) || !tipo.has(e)) continue;
      const te = tipo.get(e);
      if (te !== t && !(b && b.u === u)) continue;
      usados.add(e);
      const E = T.E[e];
      m = Math.max(m, 1 + dfs(E.a === w ? E.b : E.a, te));
      usados.delete(e);
    }
    return m;
  };
  let mejor = 0;
  for (const [e, t] of tipo) {
    const E = T.E[e];
    for (const o of [E.a, E.b]) { usados.add(e); mejor = Math.max(mejor, 1 + dfs(o, t)); usados.delete(e); }
  }
  return mejor;
}

/* ¿Tiene `u` algo que construir o comprar ahora mismo? Es lo que decide
   si la fase especial se detiene en él o lo salta. */
export function puedeAlgoCatan(S, u) {
  const m = S.mano[u], n = piezasCatan(S, u), T = S.T;
  if (alcanzaCatan(m, CT_COSTE.desarrollo)) return true;
  if (alcanzaCatan(m, CT_COSTE.ciudad) && n.ciudad < CT_TOPE.ciudad && n.poblado > 0) return true;
  if (alcanzaCatan(m, CT_COSTE.poblado) && n.poblado < CT_TOPE.poblado && sitiosCatan(S, u, "poblado", { n }).length) return true;
  if (alcanzaCatan(m, CT_COSTE.camino) && n.camino < CT_TOPE.camino && sitiosCatan(S, u, "camino", { n }).length) return true;
  if (T.mar && alcanzaCatan(m, CT_COSTE.barco) && n.barco < CT_TOPE.barco && sitiosCatan(S, u, "barco", { n }).length) return true;
  return false;
}

/* ---------- Las llaves y las cartas ---------- */
const ctCadenas = new Map();
export function cadenaCatan(sem, sal) {
  const k = (sem >>> 0) + ":" + (sal || "");
  if (ctCadenas.has(k)) return ctCadenas.get(k);
  const e = [sha256hex("catan:" + k)];
  for (let i = 0; i < CT_CADENA; i++) e.push(sha256hex(e[i]));
  ctCadenas.set(k, e);
  return e;
}
/* La llave número `n` que aporta un jugador (la 0 es la del arranque). */
export const llaveCatan = (cad, n) => cad[CT_CADENA - 1 - n];
/* La carta de desarrollo número `k` que compra quien tiene esa semilla. */
export function cartaCatan(sem, sal, mezclaCt, k, grande) {
  const m = grande ? CT_MAZO_GRANDE : CT_MAZO;
  const h = sha256hex("catan-des:" + (sem >>> 0) + ":" + (sal || "") + ":" + (mezclaCt || "") + ":" + k);
  return m[parseInt(h.slice(0, 8), 16) % m.length];
}

function redCatan(p, js, listos) {
  const O = opcionesCatan(p);
  const ids = js.map(j => j.uid), N = ids.length;
  const ficha = {};
  for (const j of js) ficha[j.uid] = j;
  const T = tableroCatan(Number(p.semilla) || 1, N >= 5, O.mar);
  const meta = metaCatan(O);
  const S = {
    T, O, meta, edif: {}, cam: {}, bar: {}, mano: {}, des: {}, caballeros: {}, islas: {}, fuera: {},
    ladron: T.ladron, pirata: T.pirata, largoDe: "", ejercito: "", puertoDe: "", rutas: {},
    movioBarco: false, nuevos: []
  };
  for (const u of ids) {
    S.mano[u] = ctVacia();
    S.des[u] = { n: 0, t: [], usadas: {}, puntos: [] };
    S.caballeros[u] = 0; S.islas[u] = {}; S.rutas[u] = 0;
  }
  let etapa = "arranque", turno = "", turnoN = 0, sub = "", ultPob = -1, primero = "";
  let seq = [], si = 0, azar = null, tras = "", oferta = null, propuestas = {}, esp = null;
  let descartar = {}, oroP = {}, gratis = 0, jugoDes = false, ultima = null;
  let ganador = null, motivo = "", ni = 0, tope = false, mezclaCt = "";
  let restantes = O.baraja ? CT_BARAJA.slice() : null;
  const llaves0 = {}, ult = {}, aportes = {}, usadasK = {}, semillas = {};
  const hist = [], falsas = [];
  for (const u of ids) { ult[u] = String(ficha[u].hcad || ""); aportes[u] = 0; usadasK[u] = new Set(); }

  const suceso = e => { e.i = ni++; hist.push(e); if (hist.length > 60) hist.shift(); };
  const activos = () => ids.filter(u => !S.fuera[u]);
  const sigActivo = u => {
    const i = ids.indexOf(u);
    for (let k = 1; k <= N; k++) { const c = ids[(i + k) % N]; if (!S.fuera[c]) return c; }
    return "";
  };

  /* Una llave vale si su hash es la última que aportó ese jugador (al
     principio, la punta de su ficha): la siguiente de su cadena y
     ninguna otra. Repetir una que ya entró es una carrera de la red y
     se ignora; una que no encaja es mentira y se dice. */
  const aceptaLlave = (u, c) => {
    c = String(c || "");
    if (!/^[0-9a-f]{64}$/.test(c) || !ult[u]) return false;
    if (usadasK[u].has(c)) return null;
    if (sha256hex(c) !== ult[u]) {
      if (!falsas.includes(u)) { falsas.push(u); suceso({ e: "falsa", uid: u }); }
      return false;
    }
    usadasK[u].add(c); ult[u] = c; aportes[u]++;
    if (aportes[u] >= CT_CADENA - 1) tope = true;
    return true;
  };

  /* Solo se recalcula la ruta de quien puede haber cambiado: el que
     construye, y — si es un poblado — los dueños de lo que pasa por
     esa esquina, que pueden haber quedado cortados. */
  const actualizaRutas = (quien = ids) => {
    for (const u of quien) S.rutas[u] = S.fuera[u] ? 0 : rutaCatan(S, u);
    const h = S.largoDe, max = Math.max(0, ...ids.map(u => S.rutas[u]));
    let nuevo = h;
    /* Quien la tiene la conserva en un empate; si la pierde y hay empate
       entre los demás, no la tiene nadie. */
    if (!(h && S.rutas[h] >= 5 && S.rutas[h] === max)) {
      const top = ids.filter(u => S.rutas[u] === max);
      nuevo = max >= 5 && top.length === 1 ? top[0] : "";
    }
    if (nuevo !== h) { S.largoDe = nuevo; suceso({ e: "largo", uid: nuevo, de: h, n: max }); }
  };
  const actualizaEjercito = u => {
    const h = S.ejercito;
    if (S.caballeros[u] >= 3 && u !== h && (!h || S.caballeros[u] > S.caballeros[h])) {
      S.ejercito = u; suceso({ e: "ejercito", uid: u, de: h, n: S.caballeros[u] });
    }
  };
  const puntosPuerto = w => {
    let n = 0;
    for (const k in S.edif) if (S.edif[k].u === w && T.V[k].puerto) n += S.edif[k].c;
    return n;
  };
  const actualizaPuerto = u => {
    if (!O.puerto) return;
    const h = S.puertoDe, n = puntosPuerto(u);
    if (n >= 3 && u !== h && (!h || n > puntosPuerto(h))) { S.puertoDe = u; suceso({ e: "puerto", uid: u, de: h }); }
  };

  /* Se gana en el propio turno, en cuanto se llega a la meta. */
  const compruebaFin = () => {
    if (ganador !== null || !turno || S.fuera[turno] || !["tirar", "accion", "ladron"].includes(etapa)) return;
    if (vpCatan(S, turno) >= meta) { ganador = turno; motivo = "catan"; suceso({ e: "gana", uid: turno, n: vpCatan(S, turno) }); }
  };
  const acabaTope = () => {
    const vs = activos(), pts = vs.map(u => vpCatan(S, u)), max = Math.max(...pts);
    const top = vs.filter((u, k) => pts[k] === max);
    ganador = top.length === 1 ? top[0] : ""; motivo = "agotado";
  };

  const empiezaTurno = u => {
    turno = u; turnoN++; etapa = "tirar"; tras = ""; azar = null; oferta = null; propuestas = {}; esp = null;
    descartar = {}; oroP = {}; gratis = 0; jugoDes = false; S.movioBarco = false; S.nuevos = [];
    suceso({ e: "turno", uid: u, n: turnoN });
    compruebaFin();
  };

  const avanzaColocacion = () => {
    while (si < seq.length && S.fuera[seq[si]]) si++;
    if (si >= seq.length) { sub = ""; ultPob = -1; empiezaTurno(S.fuera[primero] ? sigActivo(primero) : primero); return; }
    turno = seq[si]; sub = "poblado"; ultPob = -1;
  };

  /* Todos revelaron la primera llave: de la mezcla sale quién empieza
     y, con la semilla de cada uno, sus cartas de desarrollo. */
  const arranca = () => {
    const vs = activos();
    if (!vs.length) return;
    mezclaCt = vs.map(x => x + ":" + llaves0[x]).join("|");
    primero = vs[parseInt(sha256hex("catan-primero|" + mezclaCt).slice(0, 8), 16) % vs.length];
    const i0 = ids.indexOf(primero), orden = [];
    for (let k = 0; k < N; k++) { const x = ids[(i0 + k) % N]; if (!S.fuera[x]) orden.push(x); }
    seq = orden.concat(orden.slice().reverse()); si = 0;
    etapa = "colocacion";
    suceso({ e: "orden", uid: primero });
    avanzaColocacion();
  };

  const vuelve = () => { etapa = tras || "accion"; tras = ""; compruebaFin(); };

  const tirada = (u, d1, d2) => {
    const s = d1 + d2, prod = {}, oro = {}, hx = [];
    if (s !== 7) {
      for (const h of T.H) {
        if (h.n !== s || h.isla < 0 || h.i === S.ladron) continue;
        let alguno = false;
        for (const v of h.v) {
          const b = S.edif[v];
          if (!b || S.fuera[b.u]) continue;
          alguno = true;
          if (h.t === "oro") { oro[b.u] = (oro[b.u] || 0) + b.c; continue; }
          const r = CT_PRODUCE[h.t];
          if (!r) continue;
          const q = prod[b.u] || (prod[b.u] = {});
          q[r] = (q[r] || 0) + b.c;
          S.mano[b.u][r] += b.c;
        }
        if (alguno) hx.push(h.i);
      }
    }
    ultima = { uid: u, d1, d2, s, n: turnoN };
    suceso({ e: "tirada", uid: u, d1, d2, s, prod, oro, hx });
    if (s === 7) {
      descartar = {};
      for (const v of activos()) { const k = cartasEnMano(S.mano[v]); if (k > CT_LIMITE_MANO) descartar[v] = Math.floor(k / 2); }
      tras = "accion";
      etapa = Object.keys(descartar).length ? "descarte" : "ladron";
    } else if (Object.keys(oro).length) { oroP = oro; etapa = "oro"; }
    else etapa = "accion";
  };

  const roba = (u, v, n) => {
    const lista = [];
    for (const r of CT_RECURSOS) for (let k = 0; k < S.mano[v][r]; k++) lista.push(r);
    if (!lista.length) { suceso({ e: "roba", uid: u, v, r: "" }); return; }
    const r = lista[n % lista.length];
    S.mano[v][r]--; S.mano[u][r]++;
    suceso({ e: "roba", uid: u, v, r });
  };

  const resuelveAzar = c => {
    const a = azar;
    azar = null;
    const h = sha256hex(a.c + "|" + c + "|" + a.tipo + "|" + a.id);
    const n1 = parseInt(h.slice(0, 8), 16), n2 = parseInt(h.slice(8, 16), 16);
    if (a.tipo === "dados") {
      let d1 = 1 + n1 % 6, d2 = 1 + n2 % 6;
      if (restantes) {
        if (restantes.length <= CT_RESTO_BARAJA) { restantes = CT_BARAJA.slice(); suceso({ e: "baraja" }); }
        const s = restantes.splice(n1 % restantes.length, 1)[0];
        const lo = Math.max(1, s - 6), hi = Math.min(6, s - 1);
        d1 = lo + n2 % (hi - lo + 1); d2 = s - d1;
      }
      tirada(a.por, d1, d2);
    } else {
      roba(a.por, a.v, n1);
      vuelve();
    }
  };

  const llave = (u, j) => {
    const a = String(j.a == null ? "" : j.a);
    if (etapa === "arranque") {
      if (a !== "0" || llaves0[u] || aceptaLlave(u, j.c) !== true) return;
      llaves0[u] = String(j.c);
      if (activos().every(x => llaves0[x])) arranca();
      return;
    }
    if (!azar || a !== azar.id || u === azar.por) return;
    if (aceptaLlave(u, j.c) !== true) return;
    resuelveAzar(String(j.c));
  };

  const coloca = (u, j) => {
    if (u !== turno) return;
    if (sub === "poblado" && j.t === "poblado") {
      const v = ctNat(j.v);
      if (!puedePobladoCatan(S, u, v, true)) return;
      S.edif[v] = { u, c: 1 };
      ultPob = v; sub = "camino";
      /* El segundo poblado ya produce: una carta de cada terreno que toca. */
      let gana = null;
      if (si >= seq.length / 2) {
        gana = {};
        for (const h of T.V[v].h) {
          const r = CT_PRODUCE[T.H[h].t];
          if (r) { S.mano[u][r]++; gana[r] = (gana[r] || 0) + 1; }
        }
      }
      suceso({ e: "poblado", uid: u, v, ini: true, gana });
      actualizaPuerto(u);
      return;
    }
    if (sub === "camino" && (j.t === "camino" || j.t === "barco")) {
      const e = ctNat(j.e);
      if (!(j.t === "camino" ? puedeCaminoCatan(S, u, e, ultPob) : puedeBarcoCatan(S, u, e, ultPob))) return;
      (j.t === "camino" ? S.cam : S.bar)[e] = u;
      suceso({ e: j.t, uid: u, a: e, ini: true });
      si++;
      actualizaRutas([u]);
      avanzaColocacion();
    }
  };

  const construye = (u, j, deBalde) => {
    const tipo = j.t, n = piezasCatan(S, u), mano = S.mano[u];
    if (tipo === "camino" || tipo === "barco") {
      const e = ctNat(j.e);
      if (!(tipo === "camino" ? puedeCaminoCatan(S, u, e) : puedeBarcoCatan(S, u, e)) || n[tipo] >= CT_TOPE[tipo]) return false;
      if (deBalde) gratis--;
      else if (!alcanzaCatan(mano, CT_COSTE[tipo])) return false;
      else ctSuma(mano, CT_COSTE[tipo], -1);
      (tipo === "camino" ? S.cam : S.bar)[e] = u;
      if (tipo === "barco") S.nuevos.push(e);
      suceso({ e: tipo, uid: u, a: e, gratis: !!deBalde });
      actualizaRutas([u]);
      return true;
    }
    if (tipo === "poblado") {
      const v = ctNat(j.v);
      if (!puedePobladoCatan(S, u, v, false) || n.poblado >= CT_TOPE.poblado || !alcanzaCatan(mano, CT_COSTE.poblado)) return false;
      ctSuma(mano, CT_COSTE.poblado, -1);
      S.edif[v] = { u, c: 1 };
      suceso({ e: "poblado", uid: u, v });
      const isla = T.V[v].isla;
      if (T.mar && isla > 0 && !S.islas[u][isla]) { S.islas[u][isla] = true; suceso({ e: "isla", uid: u, isla }); }
      actualizaPuerto(u);
      /* Corta la ruta ajena que pasa por esa esquina, y la propia puede
         crecer: ahí un camino y un barco quedan enlazados. */
      const tocan = new Set();
      for (const e of T.V[v].e) { if (S.cam[e] != null) tocan.add(S.cam[e]); if (S.bar[e] != null) tocan.add(S.bar[e]); }
      if (tocan.size) actualizaRutas([...tocan]);
      return true;
    }
    if (tipo === "ciudad") {
      const v = ctNat(j.v), b = S.edif[v];
      if (!b || b.u !== u || b.c !== 1 || n.ciudad >= CT_TOPE.ciudad || !alcanzaCatan(mano, CT_COSTE.ciudad)) return false;
      ctSuma(mano, CT_COSTE.ciudad, -1);
      S.edif[v] = { u, c: 2 };
      suceso({ e: "ciudad", uid: u, v });
      actualizaPuerto(u);
      return true;
    }
    if (tipo === "compra") {
      if (!alcanzaCatan(mano, CT_COSTE.desarrollo)) return false;
      ctSuma(mano, CT_COSTE.desarrollo, -1);
      S.des[u].t.push(turnoN); S.des[u].n++;
      suceso({ e: "compra", uid: u });
      return true;
    }
    return false;
  };

  const juegaCarta = (u, j) => {
    const d = S.des[u], k = ctNat(j.k), c = String(j.c || "");
    /* Una por turno, nunca la comprada en este mismo turno, y nunca la
       misma dos veces. Qué carta era de verdad lo comprueba la auditoría. */
    if (jugoDes || k < 0 || k >= d.n || d.usadas[k] || d.puntos.includes(k) || !(d.t[k] < turnoN)) return;
    if (c === "caballero") {
      d.usadas[k] = c; jugoDes = true; S.caballeros[u]++;
      suceso({ e: "juega", uid: u, c });
      actualizaEjercito(u);
      tras = etapa; etapa = "ladron";
      compruebaFin();
    } else if (c === "carreteras") {
      const n = piezasCatan(S, u);
      d.usadas[k] = c; jugoDes = true;
      gratis = Math.min(2, (CT_TOPE.camino - n.camino) + (T.mar ? CT_TOPE.barco - n.barco : 0));
      suceso({ e: "juega", uid: u, c });
    } else if (c === "abundancia") {
      const r = ctRecursos(j.r);
      if (!r || cartasEnMano(r) !== 2) return;
      d.usadas[k] = c; jugoDes = true;
      ctSuma(S.mano[u], r, 1);
      suceso({ e: "juega", uid: u, c, r });
    } else if (c === "monopolio") {
      const res = String(j.res || "");
      if (!CT_RECURSOS.includes(res)) return;
      d.usadas[k] = c; jugoDes = true;
      let n = 0;
      for (const w of ids) if (w !== u && !S.fuera[w] && S.mano[w][res] > 0) { n += S.mano[w][res]; S.mano[w][res] = 0; }
      S.mano[u][res] += n;
      suceso({ e: "juega", uid: u, c, res, n });
    }
  };

  const revela = (u, j) => {
    const d = S.des[u];
    let n = 0;
    for (const x of lista(j.ks)) {
      const k = ctNat(x);
      if (k < 0 || k >= d.n || d.usadas[k] || d.puntos.includes(k)) continue;
      d.puntos.push(k); n++;
    }
    if (!n) return;
    suceso({ e: "revela", uid: u, n });
    compruebaFin();
  };

  const banco = (u, j) => {
    const da = ctRecursos(j.da), pide = ctRecursos(j.pide);
    if (!da || !pide) return;
    const rt = ratiosCatan(S, u);
    let cred = 0;
    for (const r of CT_RECURSOS) {
      if (da[r] % rt[r] || (da[r] && pide[r])) return;
      cred += da[r] / rt[r];
    }
    if (!cred || cartasEnMano(pide) !== cred || !alcanzaCatan(S.mano[u], da)) return;
    ctSuma(S.mano[u], da, -1); ctSuma(S.mano[u], pide, 1);
    suceso({ e: "banco", uid: u, da, pide });
  };
  const trato = (da, pide) => !!da && !!pide && cartasEnMano(da) > 0 && cartasEnMano(pide) > 0
    && CT_RECURSOS.every(r => !(da[r] && pide[r]));

  const mueveLadron = (u, j) => {
    const h = ctNat(j.x);
    if (!hexesLadronCatan(S, u).includes(h)) return;
    const vs = victimasCatan(S, u, h);
    const v = vs.length ? String(j.v || "") : "";
    if (vs.length && !vs.includes(v)) return;
    if (v && aceptaLlave(u, j.c) !== true) return;
    const pir = T.H[h].isla < 0;
    if (pir) S.pirata = h; else S.ladron = h;
    suceso({ e: "ladron", uid: u, x: h, pir, v });
    if (v) azar = { id: j.k, tipo: "robo", por: u, v, c: String(j.c), pref: v };
    else vuelve();
  };

  /* La fase especial (5–6): tras cada turno, los demás en orden pueden
     construir o comprar. Quien no puede pagar nada se salta solo. */
  const avanzaEsp = () => {
    while (esp && esp.i < esp.orden.length && (S.fuera[esp.orden[esp.i]] || !puedeAlgoCatan(S, esp.orden[esp.i]))) esp.i++;
    if (esp && esp.i >= esp.orden.length) { const de = esp.de; esp = null; empiezaTurno(sigActivo(de) || de); return; }
    if (esp) etapa = "especial";
  };
  const finTurno = u => {
    oferta = null; propuestas = {}; gratis = 0;
    if (T.grande) {
      esp = { de: u, i: 0, orden: [] };
      for (let k = 1; k < N; k++) { const c = ids[(ids.indexOf(u) + k) % N]; if (!S.fuera[c]) esp.orden.push(c); }
      suceso({ e: "especial", uid: u });
      avanzaEsp();
      return;
    }
    empiezaTurno(sigActivo(u));
  };
  const especial = (u, j) => {
    if (etapa !== "especial" || !esp) return;
    const cur = esp.orden[esp.i];
    if (j.t === "salta") {
      /* Cualquiera puede saltarse a quien se ha dormido: la pantalla solo
         lo ofrece pasado un rato, y lo que se pierde es opcional. */
      if (u === cur) return;
      suceso({ e: "salta", uid: cur, por: u });
      esp.i++; avanzaEsp();
      return;
    }
    if (u !== cur) return;
    if (j.t === "pasa") { esp.i++; avanzaEsp(); return; }
    if (["camino", "barco", "poblado", "ciudad", "compra"].includes(j.t) && construye(u, j, false) && !puedeAlgoCatan(S, u)) {
      esp.i++; avanzaEsp();
    }
  };

  const abandona = u => {
    if (ganador !== null || S.fuera[u]) return;
    S.fuera[u] = true;
    suceso({ e: "abandona", uid: u });
    if (!listos) return;
    const vs = activos();
    if (vs.length <= 1) { ganador = vs[0] || ""; motivo = "abandono"; return; }
    delete descartar[u]; delete oroP[u]; delete propuestas[u];
    if (oferta) { if (oferta.uid === u) oferta = null; else { delete oferta.si[u]; delete oferta.no[u]; } }
    if (etapa === "arranque") { if (vs.every(x => llaves0[x])) arranca(); return; }
    if (etapa === "colocacion") { if (turno === u) avanzaColocacion(); return; }
    actualizaRutas([u]);
    if (etapa === "especial" && esp) { if (esp.orden[esp.i] === u) { esp.i++; avanzaEsp(); } return; }
    if (turno === u) { empiezaTurno(sigActivo(u)); return; }
    if (etapa === "descarte" && !Object.keys(descartar).length) { etapa = "ladron"; tras = "accion"; }
    if (etapa === "oro" && !Object.keys(oroP).length) etapa = "accion";
  };

  for (const j of jugadasDe(p)) {
    const u = j.uid;
    if (!ficha[u]) continue;
    if (j.t === "s") { if (ganador !== null) semillas[u] = true; continue; }
    if (j.t === "abandona") { abandona(u); continue; }
    if (tope && ganador === null) acabaTope();
    if (ganador !== null || !listos || S.fuera[u]) continue;
    if (j.t === "k") { llave(u, j); continue; }
    if (etapa === "arranque") continue;
    if (etapa === "colocacion") { coloca(u, j); continue; }
    const esTurno = u === turno;

    if (j.t === "descarta") {
      if (etapa !== "descarte" || !descartar[u]) continue;
      const r = ctRecursos(j.r);
      if (!r || cartasEnMano(r) !== descartar[u] || !alcanzaCatan(S.mano[u], r)) continue;
      ctSuma(S.mano[u], r, -1);
      suceso({ e: "descarta", uid: u, n: descartar[u] });
      delete descartar[u];
      if (!Object.keys(descartar).length) etapa = "ladron";
      continue;
    }
    if (j.t === "oro") {
      if (etapa !== "oro" || !oroP[u]) continue;
      const r = ctRecursos(j.r);
      if (!r || cartasEnMano(r) !== oroP[u]) continue;
      ctSuma(S.mano[u], r, 1);
      suceso({ e: "oro", uid: u, r });
      delete oroP[u];
      if (!Object.keys(oroP).length) { etapa = "accion"; compruebaFin(); }
      continue;
    }
    if (j.t === "acepta" || j.t === "rechaza") {
      if (esTurno || etapa !== "accion" || azar || !oferta || String(j.o) !== oferta.id) continue;
      if (j.t === "acepta") {
        if (!alcanzaCatan(S.mano[u], oferta.pide)) continue;
        oferta.si[u] = true; delete oferta.no[u];
        suceso({ e: "acepta", uid: u });
      } else { oferta.no[u] = true; delete oferta.si[u]; }
      continue;
    }
    if (j.t === "contra") {
      if (esTurno || etapa !== "accion" || azar) continue;
      const da = ctRecursos(j.da), pide = ctRecursos(j.pide);
      if (!trato(da, pide) || !alcanzaCatan(S.mano[u], da)) continue;
      propuestas[u] = { id: j.k, da, pide };
      suceso({ e: "contra", uid: u });
      continue;
    }
    if (j.t === "retira" && !esTurno) { delete propuestas[u]; continue; }
    if (etapa === "especial") { especial(u, j); continue; }
    if (!esTurno || azar) continue;

    switch (j.t) {
      case "tira":
        if (etapa === "tirar" && aceptaLlave(u, j.c) === true) {
          azar = { id: j.k, tipo: "dados", por: u, c: String(j.c), pref: sigActivo(u) };
          suceso({ e: "agita", uid: u });
        }
        break;
      case "juega": if (etapa === "tirar" || etapa === "accion") juegaCarta(u, j); break;
      case "revela": if (etapa === "tirar" || etapa === "accion" || etapa === "ladron") revela(u, j); break;
      case "ladron": if (etapa === "ladron") mueveLadron(u, j); break;
      case "camino": case "barco":
        if (gratis > 0 && (etapa === "tirar" || etapa === "accion")) construye(u, j, true);
        else if (etapa === "accion") construye(u, j, false);
        compruebaFin();
        break;
      case "poblado": case "ciudad": case "compra":
        if (etapa === "accion") { construye(u, j, false); compruebaFin(); }
        break;
      case "banco": if (etapa === "accion") banco(u, j); break;
      case "oferta": {
        if (etapa !== "accion") break;
        const da = ctRecursos(j.da), pide = ctRecursos(j.pide);
        if (!trato(da, pide) || !alcanzaCatan(S.mano[u], da)) break;
        oferta = { id: j.k, uid: u, da, pide, si: {}, no: {} };
        suceso({ e: "oferta", uid: u });
        break;
      }
      case "retira": oferta = null; break;
      case "cierra": {
        if (etapa !== "accion") break;
        const con = String(j.con || ""), o = String(j.o || "");
        if (!ficha[con] || con === u || S.fuera[con]) break;
        let da, pide;
        if (oferta && o === oferta.id && oferta.si[con]) { da = oferta.da; pide = oferta.pide; }
        else if (propuestas[con] && propuestas[con].id === o) { da = propuestas[con].pide; pide = propuestas[con].da; }
        else break;
        if (!alcanzaCatan(S.mano[u], da) || !alcanzaCatan(S.mano[con], pide)) break;
        ctSuma(S.mano[u], da, -1); ctSuma(S.mano[con], da, 1);
        ctSuma(S.mano[con], pide, -1); ctSuma(S.mano[u], pide, 1);
        suceso({ e: "comercio", uid: u, con, da, pide });
        if (oferta && o === oferta.id) oferta = null;
        delete propuestas[con];
        break;
      }
      case "mueve": {
        if (etapa !== "accion" || !T.mar) break;
        const de = ctNat(j.de), a = ctNat(j.a);
        if (!barcosMoviblesCatan(S, u).includes(de) || !puedeBarcoCatan(S, u, a, -1, de)) break;
        delete S.bar[de]; S.bar[a] = u; S.movioBarco = true;
        suceso({ e: "mueve", uid: u, de, a });
        actualizaRutas([u]); compruebaFin();
        break;
      }
      case "fin": if (etapa === "accion") finTurno(u); break;
    }
    /* Un trato que ya no se puede pagar (un robo, otro cambio) deja de
       estar sobre la mesa: si no, la pantalla ofrecería cerrarlo. */
    if (oferta) {
      if (!alcanzaCatan(S.mano[oferta.uid], oferta.da)) oferta = null;
      else for (const w in oferta.si) if (!alcanzaCatan(S.mano[w], oferta.pide)) delete oferta.si[w];
    }
    for (const w in propuestas) if (!alcanzaCatan(S.mano[w], propuestas[w].da)) delete propuestas[w];
  }
  if (tope && ganador === null) acabaTope();

  let debe = [], espera = null;
  const fin = ganador !== null;
  if (listos && !fin) {
    if (etapa === "arranque") espera = { k: "llaves", faltan: activos().filter(x => !llaves0[x]) };
    else if (azar) espera = { k: "azar", id: azar.id, tipo: azar.tipo, por: azar.por, pref: azar.pref, v: azar.v || "" };
    else if (etapa === "descarte") { debe = Object.keys(descartar); espera = { k: "descarte" }; }
    else if (etapa === "oro") { debe = Object.keys(oroP); espera = { k: "oro" }; }
    else if (etapa === "especial" && esp) { debe = [esp.orden[esp.i]]; espera = { k: "especial", uid: debe[0] }; }
    else { debe = turno ? [turno] : []; espera = { k: etapa, uid: turno }; }
  }
  const vp = {}, cartas = {}, desN = {}, ppuerto = {};
  for (const u of ids) {
    vp[u] = vpCatan(S, u); cartas[u] = cartasEnMano(S.mano[u]); ppuerto[u] = puntosPuerto(u);
    desN[u] = S.des[u].n - Object.keys(S.des[u].usadas).length - S.des[u].puntos.length;
  }
  return Object.assign(S, {
    fase: !listos ? "espera" : fin ? "fin" : "jugando",
    etapa, turno: fin ? "" : turno, turnoN, sub, ultPob, primero,
    azar: azar ? { id: azar.id, tipo: azar.tipo, por: azar.por, pref: azar.pref, v: azar.v || "" } : null,
    espera, debe, descartar, oro: oroP, oferta, propuestas, gratis, jugoDes,
    esp: esp ? { de: esp.de, orden: esp.orden, i: esp.i, uid: esp.orden[esp.i] || "" } : null,
    ultima, hist, falsas, ganador, motivo, aportes, mezcla: mezclaCt, semillas,
    restantes: restantes ? restantes.length : null,
    vp, puntos: vp, cartas, desN, ppuerto
  });
}

/* Al acabar cada uno revela su semilla, y aquí se comprueba que la
   cadena de llaves y el mazo eran los prometidos en la ficha, y que
   cada carta jugada (y cada punto revelado) era la que tocaba. */
export async function auditaCatan(partida, estado) {
  const fallos = [], sec = {};
  const pon = (uid, que) => { if (!fallos.some(x => x.uid === uid && x.que === que)) fallos.push({ uid, que }); };
  for (const j of jugadasDe(partida)) {
    if (j.t !== "s" || sec[j.uid]) continue;
    const f = (estado.jugadores || []).find(x => x.uid === j.uid);
    if (!f) continue;
    const sem = j.sem, sal = String(j.sal || "");
    const ok = await compromisoValido(sem, sal, f.hmazo) && cadenaCatan(Number(sem) >>> 0, sal)[CT_CADENA] === f.hcad;
    if (!ok) { pon(j.uid, "semilla"); continue; }
    sec[j.uid] = { sem: Number(sem) >>> 0, sal };
  }
  const grande = !!(estado.T && estado.T.grande);
  for (const u in sec) {
    const d = (estado.des || {})[u];
    if (!d) continue;
    for (const k in d.usadas) if (cartaCatan(sec[u].sem, sec[u].sal, estado.mezcla, +k, grande) !== d.usadas[k]) pon(u, "carta");
    for (const k of d.puntos || []) if (cartaCatan(sec[u].sem, sec[u].sal, estado.mezcla, k, grande) !== "punto") pon(u, "carta");
  }
  for (const j of estado.jugadores || []) if (!sec[j.uid] && !fallos.some(x => x.uid === j.uid)) pon(j.uid, "oculta");
  return fallos;
}

/* ============================================================
   Presidente (el «culo») — una mesa que no se acaba

   Las reglas son las de siempre: se reparte la baraja entera, quien
   sale echa una carta o varias del mismo valor, los demás tienen que
   echar las mismas que haya en la mesa y más altas, o pasar; quien
   cada jugador actúa una sola vez por baza y abre la siguiente quien
   puso la jugada mayor. El 2 es la menor, el A la mayor normal, y hay
   dos jokers: uno supera simples/pares; ambos, hasta tríos. El primero en quedarse sin cartas
   es el **Presidente**, el segundo el **Vicepresidente**, el penúltimo
   el **Viceculo** y el último el **Culo** (Vice solo con cuatro o más);
   los del medio son Pueblo. Cada ronda da un punto por cada jugador
   que uno dejó atrás.

   **La partida no tiene final escrito.** Al cerrar una ronda empieza
   otra con los papeles de la anterior: el Culo le da sus dos mejores
   cartas al Presidente y este le devuelve dos cualesquiera; el
   Viceculo, una al Vicepresidente, que devuelve otra. Entre ronda y
   ronda se sienta quien llegó (`{t:"entra"}`, que en esta sala se puede
   escribir con la partida en marcha: las reglas dejan escribir la
   ficha mientras no haya `fin`) y se levanta quien se retira
   (`{t:"sale"}`, que conserva sus puntos y puede volver). Se acaba
   cuando la mitad de la mesa vota acabar (`{t:"cierra"}`), y gana
   quien lleve más puntos.

   **Nadie reparte, porque nadie puede ver la baraja.** Es el póquer
   mental de Shamir, Rivest y Adleman (SRA): cada carta es un número
   del subgrupo de residuos cuadráticos de un primo seguro `PR_P`, y
   cifrar es elevar a un exponente secreto — y elevar conmuta, que es
   todo el truco. En orden de asiento, cada uno cifra la baraja entera
   con su exponente y la baraja a su manera (`{t:"mezcla"}`); después,
   también en orden, cada uno quita su exponente de las cartas que no
   son suyas (`{t:"quita"}`: la posición j es del asiento j mod n). Al
   final a cada carta le queda solo el candado de su dueño, que la abre
   y la busca en la tabla pública. Nadie ha visto la baraja en claro, y
   basta con que *uno* baraje de verdad para que el orden no lo sepa
   nadie. El intercambio de papeles viaja en **sobres** cifrados con un
   Diffie-Hellman sobre el mismo primo (`{t:"da"}`).

   **Cada reparto usa una llave distinta, sacada de una cadena de
   hashes** como la del cacho: la punta `hcad` va en la ficha y la
   llave del reparto `rep` es `e[N−1−(rep−desde)]`. De ella salen el
   exponente, la permutación y la privada de Diffie-Hellman, así que al
   revelarla (`{t:"llave"}`, lo manda la pantalla sola en cuanto acaba
   la ronda) cualquiera puede rehacer ese reparto entero:
   `auditaPresidente` comprueba cada mezcla, cada quita, cada sobre, que
   el Culo dio de verdad sus mejores cartas y que cada carta jugada
   estaba en la mano. El reductor solo sabe cuántas cartas tiene cada
   uno y cuáles han salido; la exponenciación modular no pasa nunca por
   él, que corre en cada repintado.

   El precio, dicho: repartir son 2n escrituras seguidas, cada una de
   la pantalla de un jugador, así que una pestaña dormida para la mesa.
   Por eso cualquiera puede `salta`r a quien se ha quedado dormido
   (la pantalla lo ofrece pasado un rato): en el reparto se le retira
   y se reparte otra vez sin él; en su turno, pasa.
   ============================================================ */

export const PR_CADENA = 1000;
const PR_P = BigInt("0xb6bf55230ee6009266d1e75101cad38d71e5a1bd4d71c91b1099365a0ccc4f0b2f62fabbe3241387cc00f1742c8be47f");
const PR_Q = (PR_P - 1n) / 2n;
export const PR_RANGOS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A", "Joker"];
export const PR_PALOS = ["♣", "♦", "♥", "♠"];
export const PR_ROLES = { pres: "Presidente", vice: "Vicepresidente", pueblo: "Pueblo", vculo: "Viceculo", culo: "Culo" };
/* Dos comodines (52–53); la segunda baraja normal ocupa 54–105. */
export const jokerPr = id => id === 52 || id === 53;
export const rangoPr = id => jokerPr(id) ? 13 : Math.floor((id >= 54 ? id - 54 : id) / 4);
export const paloPr = id => jokerPr(id) ? -1 : (id >= 54 ? id - 54 : id) % 4;
export const barajaPrN = n => n > 8 ? 106 : 54;
export const nombreCartaPr = id => jokerPr(id) ? "Joker " + (id === 52 ? "negro" : "rojo") : PR_RANGOS[rangoPr(id)] + PR_PALOS[paloPr(id)];

/* Un joker sustituye simples/pares; ambos, hasta tríos. La baza conserva
   su tamaño. Un joker posterior supera al anterior. Motor y UI comparten esto. */
export function jugadaPr(c, mesa = null, D = 54) {
  if (!Array.isArray(c) || !c.length || c.length > (D > 54 ? 8 : 4) ||
      c.some(x => !Number.isInteger(x) || x < 0 || x >= D) || new Set(c).size !== c.length) return null;
  const r = rangoPr(c[0]), n = mesa ? mesa.n : c.length;
  if (c.some(x => rangoPr(x) !== r)) return null;
  if (r === 13) { if (n > c.length + 1) return null; }
  else if (mesa && (c.length !== n || r <= mesa.r)) return null;
  return { r, n };
}

/* Cada valor del subgrupo va en 64 caracteres de base64url (48 bytes). */
const PR_B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const PR_B64I = (() => { const m = {}; for (let i = 0; i < 64; i++) m[PR_B64[i]] = i; return m; })();
function prCod(x) {
  const h = x.toString(16).padStart(96, "0");
  let s = "";
  for (let i = 0; i < 96; i += 3) { const v = parseInt(h.substr(i, 3), 16); s += PR_B64[v >> 6] + PR_B64[v & 63]; }
  return s;
}
function prNum(s, o = 0) {
  let h = "";
  for (let i = o; i < o + 64; i += 2) {
    const a = PR_B64I[s[i]], b = PR_B64I[s[i + 1]];
    if (a === undefined || b === undefined) return 0n;
    h += ((a << 6) | b).toString(16).padStart(3, "0");
  }
  const x = BigInt("0x" + h);
  return x > 1n && x < PR_P ? x : 0n;
}
function prTrozos(v, D) {
  if (typeof v !== "string" || v.length !== 64 * D) return null;
  const x = [];
  for (let j = 0; j < D; j++) { const n = prNum(v, j * 64); if (!n) return null; x.push(n); }
  return x;
}

/* La tabla pública: la carta `id` es H(id)² mod p, que cae en el
   subgrupo (y así elevar no filtra el símbolo de Legendre). */
const prTablas = new Map();
function prTabla(D) {
  if (!prTablas.has(D)) {
    const cod = [], id = new Map();
    for (let i = 0; i < D; i++) {
      const h = BigInt("0x" + sha256hex("pres-c:" + i));
      const c = prCod(h * h % PR_P);
      cod.push(c); id.set(c, i);
    }
    prTablas.set(D, { texto: cod.join(""), id });
  }
  return prTablas.get(D);
}
export const barajaPr = D => prTabla(D).texto;

/* Todo lo que sale de una llave: exponente, su inverso, la permutación
   y la privada de Diffie-Hellman con su pública. */
const prMemo = new Map();
export function llavesPr(llave, D) {
  const c = llave + ":" + D;
  if (prMemo.has(c)) return prMemo.get(c);
  const k = BigInt("0x" + sha256hex("pres-k:" + llave)) % (PR_Q - 1n) + 1n;
  const perm = Array.from({ length: D }, (_, i) => i);
  for (let i = D - 1; i > 0; i--) {
    const j = parseInt(sha256hex("pres-p:" + llave + ":" + i).slice(0, 8), 16) % (i + 1);
    const t = perm[i]; perm[i] = perm[j]; perm[j] = t;
  }
  const dh = BigInt("0x" + sha256hex("pres-dh:" + llave)) % (PR_Q - 1n) + 1n;
  const v = { k, ki: potMod(k, PR_Q - 2n, PR_Q), perm, dh, pk: prCod(potMod(4n, dh, PR_P)) };
  if (prMemo.size > 400) prMemo.clear();
  prMemo.set(c, v);
  return v;
}

/* Cifrar con el exponente propio y barajar. */
export function mezclaPr(prev, llave, D) {
  const x = prTrozos(prev, D);
  if (!x) return null;
  const { k, perm } = llavesPr(llave, D);
  const y = x.map(v => prCod(potMod(v, k, PR_P)));
  return perm.map(i => y[i]).join("");
}
/* Quitar el candado propio de las cartas de los demás. */
export function quitaPr(prev, llave, D, n, asiento) {
  const x = prTrozos(prev, D);
  if (!x) return null;
  const { ki } = llavesPr(llave, D);
  return x.map((v, j) => j % n === asiento ? prev.substr(j * 64, 64) : prCod(potMod(v, ki, PR_P))).join("");
}
/* Las cartas del asiento: su candado fuera y a la tabla. Una que no
   está en la tabla sale `null` (alguien rompió el reparto). */
export function abreManoPr(fin, llave, D, n, asiento) {
  const x = prTrozos(fin, D);
  if (!x) return null;
  const { ki } = llavesPr(llave, D), T = prTabla(D).id, out = [];
  for (let j = asiento; j < D; j += n) {
    const id = T.get(prCod(potMod(x[j], ki, PR_P)));
    out.push(id === undefined ? null : id);
  }
  return out;
}
/* La clave de un sobre entre el dueño de `llave` y el de `pkOtro`. */
export function secretoPr(llave, pkOtro, D) {
  const x = typeof pkOtro === "string" && pkOtro.length === 64 ? prNum(pkOtro) : 0n;
  if (!x) return null;
  return sha256hex("pres-s:" + potMod(x, llavesPr(llave, D).dh, PR_P).toString(16));
}
export const idSobrePr = (rep, de, a) => rep + ":" + de + ">" + a;
export function sobrePr(clave, id, cartas) {
  const t = cartas.map(c => String(c).padStart(3, "0")).join("");
  const f = flujoUno(clave, "pres:" + id, t.length);
  let s = "";
  for (let i = 0; i < t.length; i++) s += (t.charCodeAt(i) ^ f[i]).toString(16).padStart(2, "0");
  return s;
}
export function abreSobrePr(clave, id, hex, D) {
  if (!clave || typeof hex !== "string" || hex.length % 6 || !/^[0-9a-f]*$/.test(hex)) return null;
  const f = flujoUno(clave, "pres:" + id, hex.length / 2);
  let t = "";
  for (let i = 0; i < hex.length / 2; i++) t += String.fromCharCode(parseInt(hex.substr(i * 2, 2), 16) ^ f[i]);
  const out = [];
  for (let i = 0; i < t.length; i += 3) {
    const s = t.substr(i, 3);
    if (!/^\d{3}$/.test(s) || +s >= D) return null;
    out.push(+s);
  }
  return out;
}
/* Las `n` mejores de una mano: el valor manda; entre iguales, el palo
   (para que la pantalla elija siempre las mismas). */
export const ordenaPr = m => m.slice().sort((a, b) => rangoPr(a) - rangoPr(b) || paloPr(a) - paloPr(b) || a - b);
export const mejoresPr = (mano, n) => ordenaPr(mano).slice(-n).reverse();

/* La cadena de llaves de un jugador (solo la calcula su dueño). */
const prCadenas = new Map();
export function cadenaPr(sem, sal) {
  const c = (sem >>> 0) + ":" + (sal || "");
  if (!prCadenas.has(c)) {
    const e = [sha256hex("pres:" + c)];
    for (let i = 0; i < PR_CADENA; i++) e.push(sha256hex(e[i]));
    prCadenas.set(c, e);
  }
  return prCadenas.get(c);
}
/* La llave de `uid` para el reparto `rep`: la propia, de su cadena; la
   ajena, de la última que reveló (hacia atrás la cadena se recorre
   sola). null si todavía no se puede saber. */
export function llavePr(est, uid, rep, cad) {
  const d = (est.desde || {})[uid];
  if (d === undefined) return null;
  const idx = rep - d;
  if (idx < 0 || idx >= PR_CADENA) return null;
  if (cad) return cad[PR_CADENA - 1 - idx];
  const u = (est.ultLlave || {})[uid];
  if (!u || u.idx < idx) return null;
  let c = u.c;
  for (let i = u.idx; i > idx; i--) c = sha256hex(c);
  return c;
}

const rolPr = (i, n) => i === 0 ? "pres" : i === n - 1 ? "culo"
  : n >= 4 && i === 1 ? "vice" : n >= 4 && i === n - 2 ? "vculo" : "pueblo";

function redPresidente(p, js, listos) {
  const ids = js.map(j => j.uid);
  const ficha = {};
  for (const j of js) ficha[j.uid] = j;
  const cupo = cupoDe(p);
  const valida = u => !!ficha[u] && /^[0-9a-f]{64}$/.test(String(ficha[u].hcad || ""));
  const fuera = {}, conocido = {}, retirado = {}, saliendo = {}, llegada = {}, puntos = {}, desde = {};
  const ultLlave = {}, llaves = {}, falsas = [], hist = [], rondas = [];
  let iniciado = false, nl = 0, rep = 0, R = null, roles = {}, ultOrden = [], cierre = [];
  // La UI solo envía «inicio» estando en juego: el arranque debe respetar
  // el mínimo y el cierre de la sala, igual que los demás juegos.
  let fase = listos ? "jugando" : "espera", ganador = null, motivo = "", ni = 0, nmov = 0;

  const suceso = e => { e.i = ni++; hist.push(e); if (hist.length > 40) hist.shift(); };
  const enSala = u => !!ficha[u] && !fuera[u];
  const plantilla = () => ids.filter(u => conocido[u] && !fuera[u] && !retirado[u]);
  const etapaDe = () => !R ? (iniciado ? "espera" : "arranque")
    : R.qui.length < R.n ? "reparto"
    : R.cambios.some(c => !c.hecho && !c.anulado) ? "cambio" : "juego";
  const enRonda = u => !!R && R.orden.includes(u) && !R.idos[u];
  const vivo = u => enRonda(u) && !R.salidos.includes(u);
  const siguiente = (u, f) => {
    const i = R.orden.indexOf(u);
    for (let k = 1; k < R.n; k++) { const x = R.orden[(i + k) % R.n]; if (f(x)) return x; }
    return "";
  };

  const acaba = m => {
    if (fase === "fin") return;
    fase = "fin"; motivo = m;
    const q = ids.filter(u => !fuera[u] && puntos[u] !== undefined);
    const max = Math.max(-1, ...q.map(u => puntos[u]));
    const top = q.filter(u => puntos[u] === max);
    ganador = top.length === 1 ? top[0] : "";
    if (R && etapaDe() !== "juego") R = null;
    suceso({ e: "fin", uid: ganador, motivo: m });
  };

  /* Quién se sienta y dónde: primero la última ronda en el orden en que
     acabó (Presidente, Vice, Pueblo…), después los que llegan, y al
     final Viceculo y Culo, que cierran la mesa como en el juego de
     verdad. */
  const sentar = () => {
    const queda = u => conocido[u] && !fuera[u] && !retirado[u];
    const F = ultOrden.filter(queda);
    const cola = F.filter(u => roles[u] === "vculo" || roles[u] === "culo");
    const cabeza = F.filter(u => !cola.includes(u));
    const nuevos = ids.filter(u => queda(u) && !F.includes(u)).sort((a, b) => llegada[a] - llegada[b]);
    /* La mesa no crece más allá del cupo: los últimos en llegar esperan
       a que alguien se levante. */
    return [...cabeza, ...nuevos.slice(0, Math.max(0, cupo - cabeza.length - cola.length)), ...cola];
  };
  const reparte = () => {
    R = null;
    if (fase === "fin") return;
    const orden = sentar();
    if (orden.length < 2) return;
    for (const u of orden) if (desde[u] === undefined) desde[u] = rep;
    if (orden.some(u => rep - desde[u] >= PR_CADENA)) { acaba("tope"); return; }
    const n = orden.length, D = barajaPrN(n);
    R = { rep, orden, n, D, mez: [], pk: {}, qui: [], mano: {}, usadas: {}, cambios: [], dar: [],
          mesa: null, pasados: {}, actuaron: {}, turno: "", salidos: [], idos: {}, log: [] };
    suceso({ e: "reparto", rep, orden: orden.slice() });
  };
  /* Repartir otra vez (alguien se fue o llegó a tiempo). Si alguien ya
     publicó su mezcla, esa llave está gastada y se pasa a la siguiente. */
  const rehace = () => { if (R && R.mez.length) rep++; reparte(); };

  const limpia = w => {
    R.mesa = null; R.pasados = {}; R.actuaron = {};
    R.turno = vivo(w) ? w : siguiente(w, vivo);
    suceso({ e: "limpia", uid: R.turno });
  };
  const avanza = u => {
    R.actuaron[u] = true;
    const nx = siguiente(u, x => vivo(x) && !R.actuaron[x]);
    if (!nx) limpia(R.mesa ? R.mesa.de : u);
    else R.turno = nx;
  };
  const empieza = () => {
    R.turno = vivo(R.orden[0]) ? R.orden[0] : siguiente(R.orden[0], vivo);
    suceso({ e: "empieza", uid: R.turno });
    revisaRonda();
  };
  const cierraRonda = () => {
    for (const u of R.orden) if (vivo(u)) R.salidos.push(u);
    const F = R.salidos, n = F.length, pts = {};
    roles = {};
    F.forEach((u, i) => { roles[u] = rolPr(i, n); pts[u] = n - 1 - i; puntos[u] = (puntos[u] || 0) + pts[u]; });
    rondas.push({ rep: R.rep, orden: R.orden, n: R.n, D: R.D, mez: R.mez, pk: R.pk, qui: R.qui,
                  dar: R.dar, log: R.log, salidos: F.slice(), pts, roles: { ...roles } });
    suceso({ e: "ronda", ronda: rondas.length, salidos: F.slice(), pts });
    ultOrden = F.slice();
    for (const u in saliendo) { retirado[u] = true; suceso({ e: "retira", uid: u }); }
    for (const u in saliendo) delete saliendo[u];
    rep++;
    R = null;
    revisaCierre();
    if (fase !== "fin") reparte();
  };
  const revisaRonda = () => {
    if (R && etapaDe() === "juego" && R.orden.filter(vivo).length <= 1) cierraRonda();
  };
  const revisaCierre = () => {
    if (fase === "fin" || !iniciado) return;
    if (ids.filter(enSala).length < 2) { acaba("abandono"); return; }
    const pl = plantilla();
    cierre = cierre.filter(u => pl.includes(u));
    if (cierre.length && cierre.length >= Math.ceil(pl.length / 2)) acaba("cierre");
  };
  /* Alguien deja la ronda a medias (se fue o lo saltaron en el reparto). */
  const dejaRonda = u => {
    if (!enRonda(u)) return;
    const et = etapaDe();
    if (et === "reparto") { rehace(); return; }
    R.idos[u] = true;
    for (const c of R.cambios) if (!c.hecho && !c.anulado && (c.de === u || c.a === u)) c.anulado = true;
    if (et === "cambio") { if (etapaDe() === "juego") empieza(); return; }
    if (R.salidos.includes(u)) return;
    if (R.orden.filter(vivo).length <= 1) { cierraRonda(); return; }
    if (R.turno === u) avanza(u);
  };

  for (const j of jugadasDe(p)) {
    if (fase === "fin") {
      if (j.t === "llave") llave(j);
      continue;
    }
    const u = j.uid;
    if (!enSala(u)) continue;
    const et = etapaDe();

    if (j.t === "abandona") {
      fuera[u] = true; delete saliendo[u];
      suceso({ e: "abandona", uid: u, expulsado: !!j.expulsado });
      if (R && R.orden.includes(u)) dejaRonda(u);
      revisaCierre();
      if (!R && fase !== "fin" && iniciado) reparte();
      continue;
    }
    if (j.t === "inicio") {
      if (iniciado) continue;
      const q = [...new Set(lista(j.q))].filter(x => enSala(x) && valida(x));
      if (q.length < 2) continue;
      iniciado = true; fase = "jugando";
      for (const x of q) { conocido[x] = true; llegada[x] = ++nl; }
      suceso({ e: "inicio", q });
      reparte();
      continue;
    }
    if (j.t === "entra") {
      if (!valida(u)) continue;
      if (saliendo[u]) { delete saliendo[u]; suceso({ e: "sigue", uid: u }); continue; }
      if (conocido[u] && !retirado[u]) continue;
      conocido[u] = true; delete retirado[u]; llegada[u] = ++nl;
      suceso({ e: "entra", uid: u });
      if (!iniciado) continue;
      if (!R || (et === "reparto" && !R.mez.length)) reparte();
      continue;
    }
    if (!iniciado) continue;
    if (j.t === "sale") {
      if (j.no) { if (saliendo[u]) { delete saliendo[u]; suceso({ e: "sigue", uid: u }); } continue; }
      if (!conocido[u] || retirado[u] || saliendo[u]) continue;
      if (enRonda(u) && et !== "reparto") { saliendo[u] = true; suceso({ e: "saldra", uid: u }); continue; }
      retirado[u] = true;
      suceso({ e: "retira", uid: u });
      if (enRonda(u)) rehace();
      revisaCierre();
      continue;
    }
    if (j.t === "cierra") {
      if (!conocido[u] || retirado[u]) continue;
      cierre = cierre.filter(x => x !== u);
      if (!j.no) { cierre.push(u); suceso({ e: "cierra", uid: u }); }
      revisaCierre();
      continue;
    }
    if (j.t === "llave") { llave(j); continue; }
    if (!R) continue;

    if (j.t === "mezcla") {
      if (et !== "reparto" || R.mez.length >= R.n || u !== R.orden[R.mez.length] || j.r !== R.rep) continue;
      if (typeof j.v !== "string" || j.v.length !== 64 * R.D || typeof j.pk !== "string" || j.pk.length !== 64) continue;
      R.mez.push(j.v); R.pk[u] = j.pk;
      continue;
    }
    if (j.t === "quita") {
      if (et !== "reparto" || R.mez.length < R.n || u !== R.orden[R.qui.length] || j.r !== R.rep) continue;
      if (typeof j.v !== "string" || j.v.length !== 64 * R.D) continue;
      R.qui.push(j.v);
      if (R.qui.length < R.n) continue;
      R.orden.forEach((x, i) => { R.mano[x] = Math.ceil((R.D - i) / R.n); });
      /* Los papeles de la ronda anterior, si los dos siguen en la mesa. */
      const quien = r => R.orden.find(x => roles[x] === r);
      const par = (bajo, alto, n) => {
        const b = quien(bajo), a = quien(alto);
        if (!a || !b) return;
        R.cambios.push({ de: b, a, n, tipo: "da" }, { de: a, a: b, n, tipo: "devuelve" });
      };
      par("culo", "pres", 2);
      par("vculo", "vice", 1);
      suceso({ e: "repartido", rep: R.rep });
      if (etapaDe() === "juego") empieza();
      continue;
    }
    if (j.t === "da") {
      if (et !== "cambio") continue;
      const c = R.cambios.find(x => x.de === u && x.a === j.a && !x.hecho && !x.anulado);
      if (!c) continue;
      if (c.tipo === "devuelve" && !R.cambios.some(x => x.tipo === "da" && x.de === c.a && x.a === u && x.hecho)) continue;
      if (typeof j.v !== "string" || j.v.length !== 6 * c.n) continue;
      c.hecho = true; c.v = j.v;
      R.mano[u] -= c.n; R.mano[c.a] += c.n;
      R.dar.push({ de: u, a: c.a, n: c.n, tipo: c.tipo, v: j.v });
      suceso({ e: "da", uid: u, a: c.a, n: c.n, tipo: c.tipo });
      if (etapaDe() === "juego") empieza();
      continue;
    }
    if (j.t === "salta") {
      const a = j.a;
      if (!enRonda(u) || !a || a === u || !enRonda(a)) continue;
      if (et === "reparto") {
        const toca = R.orden[R.mez.length < R.n ? R.mez.length : R.qui.length];
        if (a !== toca) continue;
        retirado[a] = true;
        suceso({ e: "salta", uid: a, por: u, en: "reparto" });
        rehace();
        revisaCierre();
        continue;
      }
      if (et === "cambio") {
        const c = R.cambios.find(x => x.de === a && !x.hecho && !x.anulado);
        if (!c) continue;
        c.anulado = true;
        if (c.tipo === "da") for (const x of R.cambios) if (x.tipo === "devuelve" && x.de === c.a && x.a === a) x.anulado = true;
        suceso({ e: "salta", uid: a, por: u, en: "cambio" });
        if (etapaDe() === "juego") empieza();
        continue;
      }
      if (a !== R.turno) continue;
      suceso({ e: "salta", uid: a, por: u, en: "juego" });
      nmov++;
      R.pasados[a] = true; avanza(a);
      continue;
    }
    if (et !== "juego" || u !== R.turno) continue;
    if (j.t === "pasa") {
      if (!R.mesa) continue;
      R.pasados[u] = true; nmov++;
      suceso({ e: "pasa", uid: u });
      avanza(u);
      continue;
    }
    if (j.t === "juega") {
      const c = lista(j.c).map(Number);
      const jugada = jugadaPr(c, R.mesa, R.D);
      if (!jugada || c.length > R.mano[u] || c.some(x => R.usadas[x])) continue;
      const { r, n } = jugada;
      for (const x of c) R.usadas[x] = true;
      R.mano[u] -= c.length; nmov++;
      R.log.push({ uid: u, c });
      R.mesa = { c, r, n, de: u };
      suceso({ e: "juega", uid: u, c, r });
      if (R.mano[u] === 0) {
        R.salidos.push(u);
        suceso({ e: "acaba", uid: u, pos: R.salidos.length });
      }
      if (R.orden.filter(vivo).length <= 1) { cierraRonda(); continue; }
      avanza(u);
      continue;
    }
  }

  /* Revelar la llave de un reparto ya jugado. Vale si encaja en la
     cadena con la última buena de ese jugador, hacia delante o hacia
     atrás; repetir una ya aceptada no es mentir, es la red. */
  function llave(j) {
    const u = j.uid, i = j.i, c = String(j.c || "");
    if (!valida(u) || desde[u] === undefined || !Number.isInteger(i)) return;
    const jugada = rondas.some(r => r.rep === i && r.orden.includes(u)) || (fase === "fin" && R && R.rep === i && R.orden.includes(u));
    if (!jugada) return;
    if ((llaves[i] || {})[u] === c) return;
    const idx = i - desde[u];
    const prev = ultLlave[u] || { idx: -1, c: ficha[u].hcad };
    let ok = /^[0-9a-f]{64}$/.test(c) && idx >= 0 && idx < PR_CADENA;
    if (ok) {
      let a = idx >= prev.idx ? c : prev.c;
      for (let s = Math.abs(idx - prev.idx); s > 0; s--) a = sha256hex(a);
      ok = a === (idx >= prev.idx ? prev.c : c);
    }
    if (!ok) { if (!falsas.some(f => f.uid === u && f.i === i)) falsas.push({ uid: u, i }); return; }
    (llaves[i] || (llaves[i] = {}))[u] = c;
    if (idx > prev.idx) ultLlave[u] = { idx, c };
  }

  if (fase !== "fin" && p.fin) fase = "fin";
  const etapa = fase === "fin" ? "fin" : etapaDe();
  const debe = [];
  if (etapa === "juego") debe.push(R.turno);
  if (etapa === "cambio") for (const c of R.cambios)
    if (c.tipo === "devuelve" && !c.hecho && !c.anulado && R.cambios.some(x => x.tipo === "da" && x.de === c.a && x.a === c.de && x.hecho)) debe.push(c.de);
  let reparto = null;
  if (etapa === "reparto") {
    const paso = R.mez.length < R.n ? "mezcla" : "quita";
    const i = paso === "mezcla" ? R.mez.length : R.qui.length;
    reparto = { paso, i, uid: R.orden[i],
                prev: paso === "mezcla" ? (i ? R.mez[i - 1] : "") : (i ? R.qui[i - 1] : R.mez[R.n - 1]) };
  }
  const pl = plantilla();
  for (const u of ids) if (conocido[u] && puntos[u] === undefined) puntos[u] = 0;
  return {
    fase, etapa, rep, ronda: rondas.length + 1, R, reparto, debe,
    orden: R ? R.orden : [], mano: R ? R.mano : {}, mesa: R ? R.mesa : null, turno: R && etapa === "juego" ? R.turno : "",
    roles, puntos, rondas, conocido, retirado, saliendo, fuera, plantilla: pl,
    esperan: pl.filter(u => !(R && R.orden.includes(u))),
    cierre, cierreFalta: Math.max(1, Math.ceil(pl.length / 2)),
    desde, llaves, ultLlave, falsas, hist, ganador, motivo, nmov
  };
}

/* La mano de `uid` ahora mismo, con su llave: lo repartido, más y menos
   los sobres, menos lo jugado. `rota` si el reparto no se deja abrir. */
const prManos = new Map();
export function manoPr(est, uid, cad) {
  const R = est.R;
  if (!R || R.qui.length < R.n || !R.orden.includes(uid)) return { mano: [], rota: false };
  const k = llavePr(est, uid, R.rep, cad);
  if (!k) return { mano: [], rota: true };
  /* La llave sola no basta de clave: la misma llave con otro reparto
     (una mezcla distinta de otro) abre otra mano. */
  const clave = R.rep + ":" + uid + ":" + k + ":" + R.qui[R.n - 1];
  let base = prManos.get(clave);
  if (!base) {
    base = abreManoPr(R.qui[R.n - 1], k, R.D, R.n, R.orden.indexOf(uid));
    if (prManos.size > 50) prManos.clear();
    prManos.set(clave, base);
  }
  if (!base || base.some(x => x === null)) return { mano: [], rota: true };
  const m = new Set(base);
  let rota = false;
  for (const d of R.dar) {
    if (d.de !== uid && d.a !== uid) continue;
    const otro = d.de === uid ? d.a : d.de;
    const cs = abreSobrePr(secretoPr(k, R.pk[otro], R.D), idSobrePr(R.rep, d.de, d.a), d.v, R.D);
    if (!cs) { rota = true; continue; }
    for (const c of cs) d.de === uid ? m.delete(c) : m.add(c);
  }
  /* Lo que ya salió a la mesa no está en ninguna mano, lo jugara quien
     lo jugara: si alguien soltó una carta que era mía, ya no la tengo. */
  for (const c in R.usadas) m.delete(+c);
  return { mano: ordenaPr([...m]), rota };
}

/* Rehace una ronda con las llaves reveladas. `llaveDe(uid)` devuelve la
   de ese reparto o null; lo que no se puede comprobar se salta. */
export async function auditaRondaPr(X, llaveDe, pon, pausa = () => Promise.resolve()) {
  const { orden, n, D, mez, pk, qui, dar, log, rep } = X;
  const K = {};
  for (const u of orden) K[u] = llaveDe(u);
  let prev = barajaPr(D);
  for (let i = 0; i < n; i++) {
    const u = orden[i];
    if (K[u]) {
      if (llavesPr(K[u], D).pk !== pk[u]) pon(u, "clave", rep);
      if (mezclaPr(prev, K[u], D) !== mez[i]) pon(u, "mezcla", rep);
      await pausa();
    }
    prev = mez[i];
  }
  for (let i = 0; i < n; i++) {
    const u = orden[i];
    if (K[u]) { if (quitaPr(prev, K[u], D, n, i) !== qui[i]) pon(u, "quita", rep); await pausa(); }
    prev = qui[i];
  }
  const mano = {};
  orden.forEach((u, i) => {
    if (!K[u]) return;
    const m = abreManoPr(qui[n - 1], K[u], D, n, i);
    if (m && !m.some(x => x === null)) mano[u] = new Set(m);
  });
  for (const d of dar) {
    const clave = K[d.de] ? secretoPr(K[d.de], pk[d.a], D) : K[d.a] ? secretoPr(K[d.a], pk[d.de], D) : null;
    if (!clave) continue;
    const cs = abreSobrePr(clave, idSobrePr(rep, d.de, d.a), d.v, D);
    if (!cs || cs.length !== d.n) { pon(d.de, "cambio", rep); continue; }
    const m = mano[d.de];
    if (m) {
      if (cs.some(c => !m.has(c))) pon(d.de, "cambio", rep);
      else if (d.tipo === "da") {
        const r = x => x.map(rangoPr).sort((a, b) => b - a).join(",");
        if (r(cs) !== r(mejoresPr([...m], d.n))) pon(d.de, "cambio", rep);
      }
      for (const c of cs) m.delete(c);
    }
    if (mano[d.a]) for (const c of cs) mano[d.a].add(c);
  }
  for (const l of log) {
    const m = mano[l.uid];
    if (!m) continue;
    if (l.c.some(c => !m.has(c))) pon(l.uid, "carta", rep);
    for (const c of l.c) m.delete(c);
  }
}

/* Audita las rondas acabadas cuyas llaves ya están todas (o todas las
   que haya, si la partida terminó: la que falte es `oculta`). `hechas`
   guarda qué rondas ya se miraron, para no rehacerlas en cada llave. */
export async function auditaPresidente(est, hechas = {}) {
  const fallos = [];
  const pon = (uid, que, rep) => { if (!fallos.some(x => x.uid === uid && x.que === que)) fallos.push({ uid, que, rep }); };
  const pausa = () => new Promise(r => setTimeout(r, 0));
  /* Si se votó acabar a media ronda, esa ronda también se mira. */
  const todas = (est.rondas || []).slice();
  if (est.fase === "fin" && est.R && est.R.qui.length === est.R.n) todas.push(est.R);
  for (const X of todas) {
    if (hechas[X.rep]) { for (const f of hechas[X.rep]) pon(f.uid, f.que, f.rep); continue; }
    const falta = X.orden.filter(u => !llavePr(est, u, X.rep));
    if (falta.length && est.fase !== "fin") continue;
    const mias = [];
    const pon1 = (uid, que, rep) => { mias.push({ uid, que, rep }); pon(uid, que, rep); };
    for (const u of falta) pon1(u, "oculta", X.rep);
    await auditaRondaPr(X, u => llavePr(est, u, X.rep), pon1, pausa);
    if (!falta.length) hechas[X.rep] = mias;
  }
  for (const f of est.falsas || []) pon(f.uid, "llave", f.i);
  return fallos;
}

/* ============================================================
   Spicy — faroles picantes, sin nadie que reparta

   Cada uno juega una carta boca abajo y dice qué es («un 4 de wasabi»),
   que puede ser mentira. Cualquiera puede dudar de la carta de arriba,
   del número o de la especia: se destapa, quien acierta se lleva la
   pila (un punto por carta) y quien falla roba dos. Jugar la última
   carta sin que te pillen da un trofeo; dos trofeos ganan. Si antes sale
   el Fin del Mundo al robar, se cuenta: cartas ganadas + 10 por trofeo −
   cartas en la mano.

   El reparto es el del ONO: cada uno roba de un mazo propio que sale de
   su semilla privada (`cartaSp`, con reposición, con las proporciones
   de la caja de 100) y de una mezcla que nadie conoce hasta que todos
   han revelado su `arr` (`{t:"k"}`, prometido como `hcad` en la ficha).
   El reductor solo sabe cuántas cartas tiene cada mano y el hash de cada
   carta jugada (`tapaSp`); cuando alguien duda, la pantalla del dueño
   destapa sola `{t:"revela", c, s}` y el reductor comprueba el hash. Al
   acabar todos revelan su semilla y `auditaSpicy` repasa que cada carta
   jugada estaba en la mano.

   El Fin del Mundo no puede estar en ningún mazo propio: es un contador
   público de cartas robadas después del reparto (`SP_MUNDO`, por número
   de jugadores — la tabla es nuestra, pensada para que la partida dure
   lo que en la caja). La carta que lo alcanza no se roba: se para ahí.

   Carta: "a7" (ají 7), "w10", "p3"; "CE" es el comodín de especia (vale
   todas las especias y ningún número) y "CN" el de número (todos los
   números, ninguna especia). Dudar de lo que el comodín no tiene es
   acertar siempre.
   ============================================================ */
export const SP_ESPECIAS = ["a", "w", "p"];
export const SP_NOMBRE = { a: "ají", w: "wasabi", p: "pimienta" };
export const SP_MANO = 6;
export const SP_MUNDO = { 2: 30, 3: 35, 4: 40, 5: 45, 6: 50 };
let SP_MAZO = null;
export function mazoSp() {
  if (SP_MAZO) return SP_MAZO;
  const m = [];
  for (const e of SP_ESPECIAS) for (let n = 1; n <= 10; n++) for (let k = 0; k < 3; k++) m.push(e + n);
  for (let k = 0; k < 5; k++) m.push("CE", "CN");
  return (SP_MAZO = m);
}
const SP_CODIGOS = new Set(["CE", "CN", ...SP_ESPECIAS.flatMap(e => [...Array(10).keys()].map(n => e + (n + 1)))]);
export const numeroSp = c => c === "CN" ? 0 : c === "CE" ? -1 : +c.slice(1);
export const especiaSp = c => c === "CE" ? "*" : c === "CN" ? "" : c[0];
/* ¿Es verdad lo que se dijo de `que` ("num" o "esp")? */
export function verdadSp(c, num, esp, que) {
  if (que === "num") return c === "CN" || (c !== "CE" && +c.slice(1) === num);
  return c === "CE" || (c !== "CN" && c[0] === esp);
}
/* Lo que se puede anunciar sobre la pila: `tope` es el último anuncio. */
export function anunciablesSp(tope) {
  const out = [];
  if (!tope || tope.num === 10) {
    for (const e of tope ? [tope.esp] : SP_ESPECIAS) for (let n = 1; n <= 3; n++) out.push({ num: n, esp: e });
  } else for (let n = tope.num + 1; n <= 10; n++) out.push({ num: n, esp: tope.esp });
  return out;
}
export const arrSp = (sem, sal) => sha256hex("sp-arr:" + sem + ":" + sal);
export const salSp = (sem, sal, n) => sha256hex("sp-sal:" + sem + ":" + sal + ":" + n).slice(0, 16);
export const tapaSp = (c, s) => sha256hex("sp:" + c + ":" + s);
export function cartaSp(sem, sal, mezcla, k) {
  const m = mazoSp();
  return m[parseInt(sha256hex("sp:" + sem + ":" + sal + ":" + mezcla + ":" + k).slice(0, 8), 16) % m.length];
}

function redSpicy(p, js, listos) {
  const ids = js.map(j => j.uid), N = ids.length;
  const ficha = {};
  for (const j of js) ficha[j.uid] = j;
  const cartas = {}, fuera = {}, arr = {}, ocultas = {}, trofeos = {}, ganadas = {}, semillas = {};
  for (const u of ids) { cartas[u] = 0; ocultas[u] = 0; trofeos[u] = 0; ganadas[u] = 0; }
  const limite = SP_MUNDO[Math.max(2, Math.min(6, N))];
  let etapa = "arranque", mezcla = "", turno = "", espera = null, pila = [], robos = 0, mundo = false;
  let ganador = null, motivo = "", ni = 0, nid = 0, nmov = 0, libres = 3;
  const ops = [], hist = [], falsas = [];
  const suceso = e => { e.i = ni++; hist.push(e); if (hist.length > 40) hist.shift(); };
  const activo = u => !!ficha[u] && !fuera[u];
  const sig = u => { const i = ids.indexOf(u); for (let k = 1; k <= N; k++) { const c = ids[(i + k) % N]; if (activo(c)) return c; } return u; };
  const vivoOSig = u => activo(u) ? u : sig(u);
  const puntos = () => { const o = {}; for (const u of ids) o[u] = ganadas[u] + 10 * trofeos[u] - cartas[u]; return o; };
  const cuenta = m => {
    if (ganador !== null) return;
    const pt = puntos(), q = ids.filter(activo);
    const max = Math.max(...q.map(u => pt[u]));
    const top = q.filter(u => pt[u] === max);
    ganador = top.length === 1 ? top[0] : ""; motivo = top.length === 1 ? m : "empate";
    suceso({ e: "gana", uid: ganador, por: m, tops: top });
  };
  /* Robar para en seco si sale el Fin del Mundo. */
  const roba = (u, n, por) => {
    if (!(n > 0) || !activo(u) || ganador !== null) return;
    let r = 0;
    for (; r < n; r++) {
      if (por !== "mano" && robos >= limite) { mundo = true; break; }
      if (por !== "mano") robos++;
    }
    if (r) { cartas[u] += r; ops.push([u, "r", r]); }
    if (por !== "mano") suceso({ e: "roba", uid: u, n: r, por });
    if (mundo) { suceso({ e: "mundo", uid: u }); cuenta("mundo"); }
  };
  const arranca = () => {
    const vivos = ids.filter(activo);
    mezcla = sha256hex(vivos.map(u => u + ":" + arr[u]).join("|"));
    for (const u of vivos) roba(u, SP_MANO, "mano");
    etapa = "juego";
    turno = vivos[parseInt(mezcla.slice(8, 16), 16) % vivos.length];
    suceso({ e: "empieza", uid: turno });
  };
  const trofeo = u => {
    trofeos[u]++; libres--;
    suceso({ e: "trofeo", uid: u, n: trofeos[u] });
    if (trofeos[u] >= 2) { ganador = u; motivo = "trofeos"; suceso({ e: "gana", uid: u, por: "trofeos", tops: [u] }); return true; }
    if (libres <= 0) { cuenta("trofeos"); return true; }
    roba(u, SP_MANO, "trofeo");
    return ganador !== null;
  };
  /* Se destapa la carta de arriba: el que acierta se lleva la pila. */
  const resuelve = (e, verdad, c) => {
    const w = verdad ? e.uid : e.dudon, l = verdad ? e.dudon : e.uid;
    const top = pila[pila.length - 1];
    const n = pila.length;
    ganadas[w] += n;
    suceso({ e: "destapa", uid: e.uid, a: e.dudon, c: c || "", que: e.que, verdad, gana: w, n, num: top.num, esp: top.esp });
    pila = []; espera = null;
    const ultima = e.ultima && activo(e.uid);
    roba(l, 2, "duda");
    if (ganador !== null) return;
    if (ultima && verdad) { if (trofeo(e.uid)) return; }
    turno = vivoOSig(w);
  };

  for (const j of jugadasDe(p)) {
    const u = j.uid;
    if (!ficha[u]) continue;
    if (j.t === "s") { if (ganador !== null) semillas[u] = true; continue; }
    if (j.t === "abandona") {
      if (ganador !== null || fuera[u]) continue;
      fuera[u] = true;
      suceso({ e: "abandona", uid: u });
      const q = ids.filter(activo);
      if (q.length <= 1) { ganador = q[0] || ""; motivo = "abandono"; continue; }
      if (!listos) continue;
      if (etapa === "arranque") { if (ids.every(o => fuera[o] || arr[o])) arranca(); continue; }
      const e = espera;
      if (e && e.k === "revela" && e.uid === u) resuelve(e, false, "");
      else if (e && e.k === "revela" && e.dudon === u) { espera = e.ultima ? { k: "ultima", uid: e.uid, id: e.id, ok: e.ok || {} } : null; if (!espera) turno = vivoOSig(e.sig); }
      else if (e && e.k === "ultima" && e.uid === u) { espera = null; turno = sig(u); }
      if (espera && espera.k === "ultima" && ids.every(o => !activo(o) || o === espera.uid || espera.ok[o])) {
        const w = espera.uid; espera = null;
        if (!trofeo(w)) turno = sig(w);
      }
      if (!espera && turno === u) turno = sig(u);
      continue;
    }
    if (ganador !== null || !listos || !activo(u)) continue;
    if (j.t === "k") {
      const c = String(j.c || "");
      if (etapa !== "arranque" || arr[u]) continue;
      if (!/^[0-9a-f]{64}$/.test(c) || sha256hex(c) !== ficha[u].hcad) {
        if (!falsas.some(f => f.uid === u && f.que === "llave")) { falsas.push({ uid: u, que: "llave" }); suceso({ e: "falsa", uid: u }); }
        continue;
      }
      arr[u] = c;
      if (ids.every(o => fuera[o] || arr[o])) arranca();
      continue;
    }
    if (etapa !== "juego") continue;
    const e = espera;
    if (j.t === "revela") {
      if (!(e && e.k === "revela" && e.uid === u)) continue;
      const c = String(j.c || "");
      if (!SP_CODIGOS.has(c) || tapaSp(c, String(j.s || "")) !== e.h) {
        if (!falsas.some(f => f.uid === u && f.que === "revela" && f.n === e.n)) { falsas.push({ uid: u, que: "revela", n: e.n }); suceso({ e: "falsa", uid: u }); }
        continue;
      }
      nmov++;
      resuelve(e, verdadSp(c, e.num, e.esp, e.que), c);
      continue;
    }
    if (j.t === "duda") {
      const top = pila[pila.length - 1];
      if (!top || top.id !== +j.c || top.uid === u || !activo(top.uid) || (e && e.k === "revela")) continue;
      const que = j.que === "esp" ? "esp" : "num";
      nmov++;
      espera = { k: "revela", uid: top.uid, h: top.h, n: top.n, num: top.num, esp: top.esp, id: top.id, que, dudon: u,
        ultima: !!(e && e.k === "ultima" && e.id === top.id), ok: e && e.ok, sig: turno };
      turno = "";
      suceso({ e: "duda", uid: u, a: top.uid, que });
      continue;
    }
    if (j.t === "acepta" || j.t === "salta") {
      if (j.t === "salta" && !(activo(j.a) && j.a !== u)) continue;
      const quien = j.t === "salta" ? j.a : u;
      if (e && e.k === "ultima" && e.id === +j.c) {
        if (quien === e.uid || (j.t === "salta" && u === e.uid)) continue;
        e.ok[quien] = true;
        nmov++;
        if (ids.every(o => !activo(o) || o === e.uid || e.ok[o])) {
          espera = null;
          suceso({ e: "limpia", uid: e.uid });
          if (!trofeo(e.uid)) turno = sig(e.uid);
        }
        continue;
      }
      /* Saltar a quien se durmió en su turno: pasa por él (roba una). */
      if (j.t === "salta" && !e && turno === j.a) {
        nmov++;
        suceso({ e: "salta", uid: j.a, por: u });
        roba(j.a, 1, "pasa");
        if (ganador === null) turno = sig(j.a);
      }
      continue;
    }
    if (e || turno !== u) continue;
    if (j.t === "pasa") {
      nmov++;
      suceso({ e: "pasa", uid: u });
      roba(u, 1, "pasa");
      if (ganador === null) turno = sig(u);
      continue;
    }
    if (j.t === "juega") {
      const h = String(j.h || ""), num = +j.num, esp = String(j.esp || "");
      if (!/^[0-9a-f]{64}$/.test(h) || cartas[u] <= 0) continue;
      const tope = pila[pila.length - 1];
      if (!anunciablesSp(tope).some(a => a.num === num && a.esp === esp)) continue;
      nmov++;
      cartas[u]--;
      const n = ocultas[u]++;
      ops.push([u, "h", h, n]);
      const id = ++nid;
      pila.push({ uid: u, h, n, num, esp, id });
      const ultima = cartas[u] === 0;
      suceso({ e: "juega", uid: u, num, esp, id, ultima });
      if (ultima) { espera = { k: "ultima", uid: u, id, ok: {} }; turno = ""; }
      else turno = sig(u);
      continue;
    }
  }

  let esp = null, debe = [];
  if (listos && ganador === null) {
    if (etapa === "arranque") { esp = { k: "llaves", faltan: ids.filter(o => activo(o) && !arr[o]) }; debe = esp.faltan; }
    else if (espera) {
      esp = espera;
      if (espera.k === "revela") debe = [espera.uid];
      else if (espera.k === "ultima") debe = ids.filter(o => activo(o) && o !== espera.uid && !espera.ok[o]);
    } else { esp = { k: "turno", uid: turno }; debe = [turno]; }
  }
  const fin = ganador !== null;
  const top = pila[pila.length - 1];
  return {
    fase: !listos ? "espera" : fin ? "fin" : "jugando",
    etapa, cartas, fuera, trofeos, ganadas, libres, pila: pila.map(x => ({ uid: x.uid, num: x.num, esp: x.esp, id: x.id })),
    tope: top ? { uid: top.uid, num: top.num, esp: top.esp, id: top.id } : null,
    turno: fin || espera ? "" : turno, espera: fin ? null : esp, debe: fin ? [] : debe,
    robos, limite, mundo, puntos: puntos(), mezcla, ops, hist, falsas, ganador, motivo, semillas, nmov
  };
}

/* La mano de cada uno, repitiendo `ops` con su semilla. Con `fallo`
   es la auditoría: una carta jugada que no estaba en la mano. */
export function repasaSp(est, secretos, fallo) {
  const manos = {}, k = {}, tapadas = {};
  for (const j of est.jugadores || []) { manos[j.uid] = secretos[j.uid] ? [] : null; k[j.uid] = 0; tapadas[j.uid] = {}; }
  for (const [u, t, a, b] of est.ops || []) {
    const s = secretos[u], m = manos[u];
    if (!s || !m) continue;
    if (t === "r") for (let i = 0; i < a; i++) m.push(cartaSp(s.sem, s.sal, est.mezcla, k[u]++));
    else if (t === "h") {
      const sal = salSp(s.sem, s.sal, b);
      const i = m.findIndex(c => tapaSp(c, sal) === a);
      if (i < 0) { if (fallo) fallo(u, "carta"); }
      else { tapadas[u][b] = m[i]; m.splice(i, 1); }
    }
  }
  return { manos, tapadas };
}
export function manoSp(est, uid, sec) {
  if (!sec || !est || !est.mezcla) return { mano: [], tapadas: {} };
  const r = repasaSp(est, { [uid]: sec }, null);
  return { mano: r.manos[uid] || [], tapadas: r.tapadas[uid] || {} };
}
/* Cuántas cartas llevo puestas boca abajo: el `n` de la siguiente sal. */
export const ocultasSp = (est, uid) => (est.ops || []).filter(o => o[0] === uid && o[1] === "h").length;

export async function auditaSpicy(partida, estado) {
  const secretos = {}, fallos = [];
  const pon = (uid, que) => { if (!fallos.some(x => x.uid === uid && x.que === que)) fallos.push({ uid, que }); };
  for (const j of jugadasDe(partida)) {
    if (j.t !== "s" || secretos[j.uid]) continue;
    const f = (estado.jugadores || []).find(x => x.uid === j.uid);
    if (!f) continue;
    const sem = j.sem, sal = String(j.sal || "");
    const ok = await compromisoValido(sem, sal, f.hmazo) && sha256hex(arrSp(sem, sal)) === f.hcad;
    if (!ok) { pon(j.uid, "semilla"); continue; }
    secretos[j.uid] = { sem, sal };
  }
  if (estado.mezcla) repasaSp(estado, secretos, pon);
  for (const j of estado.jugadores || []) if (!secretos[j.uid] && !fallos.some(x => x.uid === j.uid)) pon(j.uid, "oculta");
  return fallos;
}

/* ============================================================
   TETRIS (sala): todos juegan a la vez, cada navegador simula su propio
   pozo con la misma secuencia de piezas (la semilla pública de la sala:
   lo que cae no es secreto, es igual para todos). El registro solo lleva
   lo que cruza de un pozo a otro — `{t:"ataque", a, n}` son n líneas de
   basura para `a` — y `{t:"cae", l, p}` cuando uno se ahoga. Quien recibe
   suma los ataques dirigidos a él y aplica los que aún no aplicó: el
   reductor es la cuenta, y la pantalla la gasta.
   ============================================================ */
export function redTetris(p, js, listos) {
  const ids = js.map(j => j.uid);
  const ficha = {};
  for (const j of js) ficha[j.uid] = j;
  const caidos = [], fuera = {}, basura = {}, enviadas = {}, lineas = {}, pts = {};
  for (const u of ids) { basura[u] = 0; enviadas[u] = 0; lineas[u] = 0; pts[u] = 0; }
  let ganador = null, motivo = "", ni = 0;
  const hist = [];
  const suceso = e => { e.i = ni++; hist.push(e); if (hist.length > 30) hist.shift(); };
  const vivos = () => ids.filter(u => !fuera[u]);
  const sig = u => { const i = ids.indexOf(u); for (let k = 1; k < ids.length; k++) { const c = ids[(i + k) % ids.length]; if (!fuera[c]) return c; } return ""; };
  const cierra = m => {
    const q = vivos();
    if (ganador !== null || q.length > 1) return;
    ganador = q[0] || (caidos.length ? caidos[caidos.length - 1].uid : "");
    motivo = m;
    suceso({ e: "gana", uid: ganador });
  };
  for (const j of jugadasDe(p)) {
    const u = j.uid;
    if (!ficha[u] || fuera[u] || ganador !== null || !listos) continue;
    if (j.t === "ataque") {
      const n = Math.max(0, Math.min(12, Math.floor(+j.n || 0)));
      if (!n) continue;
      const a = ficha[j.a] && !fuera[j.a] && j.a !== u ? j.a : sig(u);
      if (!a) continue;
      basura[a] += n; enviadas[u] += n;
      suceso({ e: "ataque", uid: u, a, n });
      continue;
    }
    if (j.t === "cae" || j.t === "abandona") {
      fuera[u] = true;
      lineas[u] = Math.max(0, Math.floor(+j.l || 0));
      pts[u] = Math.max(0, Math.floor(+j.p || 0));
      caidos.push({ uid: u, l: lineas[u], p: pts[u], abandona: j.t === "abandona" });
      suceso({ e: j.t === "cae" ? "cae" : "abandona", uid: u });
      cierra(j.t === "cae" ? "ultimo" : "abandono");
    }
  }
  const fin = ganador !== null;
  return {
    fase: !listos ? "espera" : fin ? "fin" : "jugando",
    caidos, fuera, vivos: vivos(), basura, enviadas, lineas, pts, hist, ganador, motivo,
    semilla: p.semilla >>> 0
  };
}
/* A quién le toca recibir mi basura al empezar: el siguiente vivo en la mesa
   (después cada uno elige su objetivo en la sala, tetris.js). */
export function blancoTetris(est, uid) {
  const ids = (est.jugadores || []).map(j => j.uid);
  const i = ids.indexOf(uid);
  for (let k = 1; k < ids.length; k++) { const c = ids[(i + k) % ids.length]; if (!est.fuera[c]) return c; }
  return "";
}

/* ============================================================
   Ajedrez

   Las reglas enteras, en el reductor como todo lo demás: una jugada es
   `{t:"m", uid, de:"e2", a:"e4", pr?}` y solo cuenta si está entre las
   legales de esa posición, así que un cliente no puede mover un alfil
   en línea recta ni dejar a su rey en jaque — la jugada sencillamente
   no existe para nadie. Lo demás son `{t:"tablas"}` (ofrecer),
   `{t:"acepta"}`, `{t:"rechaza"}` y `{t:"rinde"}`.

   El tablero es un array de 64 letras, la casilla 0 es a8 y la 63 es h1
   (la fila 0 es la de arriba vista desde las blancas). Mayúscula es
   blanca y minúscula negra; «.» es vacía. Las letras son las inglesas
   (PNBRQK) por dentro, porque así las escribe todo el mundo en FEN; la
   notación que se enseña en pantalla es la española (R D T A C).

   Las tablas que en un torneo se *reclaman* aquí son automáticas: la
   triple repetición y los cincuenta movimientos sin captura ni peón.
   Reclamarlas exigiría que el reductor supiera de intención, y sin
   árbitro lo honrado es que la regla se aplique sola, igual en las dos
   pantallas.

   El reloj (`ritmo` de la sala, «3+2» = tres minutos y dos segundos de
   incremento) se lleva con la hora que trae cada jugada (`at`, el reloj
   del navegador corregido con el del servidor). Como en lichess, no
   corre hasta que cada bando ha hecho su primera jugada. A cada jugada
   se le descuenta lo que pasó desde la anterior y se le suma el
   incremento; una que llega cuando ya no le quedaba tiempo no cuenta y
   pierde por tiempo. Si nadie mueve, cualquiera de los dos manda
   `{t:"tiempo", at}` al ver la aguja caer y el reductor lo comprueba.
   El límite honrado: la hora la pone el cliente, y las reglas de la base
   solo la acotan a unos segundos del reloj del servidor.
   ============================================================ */
/* Los ritmos que se ofrecen: minutos + segundos de incremento. */
export const AJ_RITMOS = {
  "1+0": "Bala", "2+1": "Bala", "3+0": "Blitz", "3+2": "Blitz", "5+0": "Blitz", "5+3": "Blitz",
  "10+0": "Rápida", "10+5": "Rápida", "15+10": "Rápida", "30+0": "Clásica", "30+20": "Clásica"
};
/* El ritmo de la sala en milisegundos, o null si se juega sin reloj (o
   la sala es de antes de que hubiera reloj). */
export function ajRitmo(p) {
  const r = p && p.ritmo;
  if (!r || !AJ_RITMOS[r]) return null;
  const [m, s] = r.split("+").map(Number);
  return { base: m * 60000, inc: s * 1000 };
}
const AJ_INICIAL = "rnbqkbnrpppppppp" + ".".repeat(32) + "PPPPPPPPRNBQKBNR";
const AJ_VALOR = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
/* Español: rey, dama, torre, alfil, caballo. */
export const AJ_LETRA = { K: "R", Q: "D", R: "T", B: "A", N: "C", P: "" };
const AJ_RUMBOS = {
  N: [[-1, -2], [1, -2], [-2, -1], [2, -1], [-2, 1], [2, 1], [-1, 2], [1, 2]],
  B: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  R: [[1, 0], [-1, 0], [0, 1], [0, -1]]
};
AJ_RUMBOS.Q = AJ_RUMBOS.K = [...AJ_RUMBOS.B, ...AJ_RUMBOS.R];

export const ajColor = x => (!x || x === "." ? "" : x === x.toUpperCase() ? "w" : "b");
export const ajNombre = i => "abcdefgh"[i & 7] + (8 - (i >> 3));
export const ajIndice = s => (typeof s === "string" && /^[a-h][1-8]$/.test(s))
  ? "abcdefgh".indexOf(s[0]) + (8 - Number(s[1])) * 8 : -1;
const ajOtro = c => (c === "w" ? "b" : "w");
const ajDentro = (f, c) => f >= 0 && f < 8 && c >= 0 && c < 8;

export function ajPosInicial() {
  return { tab: AJ_INICIAL.split(""), color: "w", enroque: "KQkq", alPaso: -1, medio: 0, n: 1 };
}

/* ¿Ataca `por` la casilla `i`? Se mira desde la casilla hacia fuera,
   como si en ella hubiera cada tipo de pieza: es más barato que generar
   todas las jugadas del rival y sirve igual para el jaque y el enroque. */
export function ajAtacada(tab, i, por) {
  const f = i >> 3, c = i & 7;
  const es = (ff, cc, tipos) => {
    if (!ajDentro(ff, cc)) return false;
    const x = tab[ff * 8 + cc];
    return x !== "." && ajColor(x) === por && tipos.includes(x.toUpperCase());
  };
  /* Un peón blanco ataca hacia arriba: a esta casilla la amenaza el que
     está una fila por debajo (f + 1) en diagonal. */
  const pf = por === "w" ? f + 1 : f - 1;
  if (es(pf, c - 1, "P") || es(pf, c + 1, "P")) return true;
  for (const [dc, df] of AJ_RUMBOS.N) if (es(f + df, c + dc, "N")) return true;
  for (const [dc, df] of AJ_RUMBOS.K) if (es(f + df, c + dc, "K")) return true;
  for (const [tipos, rumbos] of [["BQ", AJ_RUMBOS.B], ["RQ", AJ_RUMBOS.R]]) {
    for (const [dc, df] of rumbos) {
      for (let k = 1; ; k++) {
        const ff = f + df * k, cc = c + dc * k;
        if (!ajDentro(ff, cc)) break;
        const x = tab[ff * 8 + cc];
        if (x === ".") continue;
        if (ajColor(x) === por && tipos.includes(x.toUpperCase())) return true;
        break;
      }
    }
  }
  return false;
}

const ajRey = (tab, color) => tab.indexOf(color === "w" ? "K" : "k");
export const ajEnJaque = pos => ajAtacada(pos.tab, ajRey(pos.tab, pos.color), ajOtro(pos.color));

/* Las jugadas que respetan cómo se mueve cada pieza, sin mirar todavía
   si dejan al propio rey en jaque. El enroque sí comprueba ya las
   casillas por las que pasa el rey, porque eso no es «dejar en jaque»
   sino una condición del propio enroque. */
function ajPseudo(pos) {
  const { tab, color } = pos, out = [];
  const pon = (de, a, extra) => out.push(Object.assign({ de, a }, extra));
  for (let i = 0; i < 64; i++) {
    const x = tab[i];
    if (x === "." || ajColor(x) !== color) continue;
    const t = x.toUpperCase(), f = i >> 3, c = i & 7;
    if (t === "P") {
      const d = color === "w" ? -1 : 1, ini = color === "w" ? 6 : 1, ult = color === "w" ? 0 : 7;
      const avanza = (a, extra) => {
        if ((a >> 3) === ult) for (const pr of "qrbn") pon(i, a, Object.assign({ pr }, extra));
        else pon(i, a, extra);
      };
      const f1 = f + d;
      if (ajDentro(f1, c) && tab[f1 * 8 + c] === ".") {
        avanza(f1 * 8 + c);
        if (f === ini && tab[(f + 2 * d) * 8 + c] === ".") pon(i, (f + 2 * d) * 8 + c, { doble: true });
      }
      for (const dc of [-1, 1]) {
        if (!ajDentro(f1, c + dc)) continue;
        const a = f1 * 8 + c + dc, y = tab[a];
        if (y !== "." && ajColor(y) !== color) avanza(a, { cap: y });
        else if (a === pos.alPaso) pon(i, a, { cap: color === "w" ? "p" : "P", ep: true });
      }
      continue;
    }
    const desliza = t === "B" || t === "R" || t === "Q";
    for (const [dc, df] of AJ_RUMBOS[t]) {
      for (let k = 1; ; k++) {
        const ff = f + df * k, cc = c + dc * k;
        if (!ajDentro(ff, cc)) break;
        const a = ff * 8 + cc, y = tab[a];
        if (y === ".") pon(i, a);
        else { if (ajColor(y) !== color) pon(i, a, { cap: y }); break; }
        if (!desliza) break;
      }
    }
    const base = color === "w" ? 56 : 0;
    if (t === "K" && i === base + 4) {
      const op = ajOtro(color), torre = color === "w" ? "R" : "r";
      const [corto, largo] = color === "w" ? ["K", "Q"] : ["k", "q"];
      const libres = qs => qs.every(q => tab[base + q] === ".");
      const seguras = qs => !qs.some(q => ajAtacada(tab, base + q, op));
      if (pos.enroque.includes(corto) && tab[base + 7] === torre && libres([5, 6]) && seguras([4, 5, 6]))
        pon(i, base + 6, { enroque: "k" });
      if (pos.enroque.includes(largo) && tab[base] === torre && libres([1, 2, 3]) && seguras([4, 3, 2]))
        pon(i, base + 2, { enroque: "q" });
    }
  }
  return out;
}

export function ajAplica(pos, m) {
  const tab = pos.tab.slice(), color = pos.color, x = tab[m.de];
  tab[m.a] = m.pr ? (color === "w" ? m.pr.toUpperCase() : m.pr) : x;
  tab[m.de] = ".";
  if (m.ep) tab[m.a + (color === "w" ? 8 : -8)] = ".";
  if (m.enroque) {
    const base = m.a & 56;
    if (m.enroque === "k") { tab[base + 5] = tab[base + 7]; tab[base + 7] = "."; }
    else { tab[base + 3] = tab[base]; tab[base] = "."; }
  }
  let enroque = pos.enroque;
  const quita = s => { enroque = enroque.replace(s, ""); };
  if (x === "K") { quita("K"); quita("Q"); }
  if (x === "k") { quita("k"); quita("q"); }
  /* Una torre que se mueve o a la que capturan se lleva su enroque. */
  for (const q of [m.de, m.a]) {
    if (q === 63) quita("K");
    if (q === 56) quita("Q");
    if (q === 7) quita("k");
    if (q === 0) quita("q");
  }
  return {
    tab, color: ajOtro(color), enroque,
    alPaso: m.doble ? (m.de + m.a) / 2 : -1,
    medio: x.toUpperCase() === "P" || m.cap ? 0 : pos.medio + 1,
    n: pos.n + (color === "b" ? 1 : 0)
  };
}

export function ajLegales(pos) {
  return ajPseudo(pos).filter(m => {
    const t = ajAplica(pos, m).tab;
    return !ajAtacada(t, ajRey(t, pos.color), ajOtro(pos.color));
  });
}

/* Notación algebraica, con las letras en español. Se desambigua por
   columna, luego por fila y, si ninguna basta (tres damas), por las dos. */
export function ajSan(pos, m, legales) {
  if (m.enroque) return m.enroque === "k" ? "O-O" : "O-O-O";
  const x = pos.tab[m.de], t = x.toUpperCase();
  if (t === "P") return (m.cap ? ajNombre(m.de)[0] + "x" : "") + ajNombre(m.a) + (m.pr ? "=" + AJ_LETRA[m.pr.toUpperCase()] : "");
  const otros = legales.filter(o => o.a === m.a && o.de !== m.de && pos.tab[o.de] === x);
  let dis = "";
  if (otros.length) {
    const n = ajNombre(m.de);
    if (!otros.some(o => (o.de & 7) === (m.de & 7))) dis = n[0];
    else if (!otros.some(o => (o.de >> 3) === (m.de >> 3))) dis = n[1];
    else dis = n;
  }
  return AJ_LETRA[t] + dis + (m.cap ? "x" : "") + ajNombre(m.a);
}

/* Material con el que nadie puede dar mate: reyes solos, rey y una
   pieza menor contra rey, o solo alfiles y todos en casillas del mismo
   color. Lo demás (dos caballos, por ejemplo) se deja jugar: el mate es
   posible aunque haga falta la colaboración del rival. */
export function ajInsuficiente(tab) {
  const otras = [];
  for (let i = 0; i < 64; i++) {
    const x = tab[i];
    if (x === "." || x === "K" || x === "k") continue;
    if ("PpRrQq".includes(x)) return false;
    otras.push(i);
  }
  if (otras.length <= 1) return true;
  if (otras.every(i => tab[i].toUpperCase() === "B"))
    return new Set(otras.map(i => ((i >> 3) + (i & 7)) % 2)).size === 1;
  return false;
}

/* La posición a efectos de repetición: piezas, turno, enroques y el
   al paso solo si de verdad se puede capturar así — un peón que avanza
   dos sin nadie al lado no cambia la posición. */
const ajClave = (pos, legales) =>
  pos.tab.join("") + pos.color + pos.enroque + (legales.some(m => m.ep) ? pos.alPaso : "-");

function ajMaterial(tab) {
  const m = { w: 0, b: 0 };
  for (const x of tab) if (x !== ".") m[ajColor(x)] += AJ_VALOR[x.toUpperCase()];
  return m;
}

/* Lo que ya salió del tablero, por color de la pieza perdida. Se cuenta
   contra la dotación inicial, así que una dama coronada «devuelve» el
   peón que fue y no se apunta como captura de nadie. */
function ajFuera(tab) {
  const fuera = { w: [], b: [] };
  for (const t of "QRBNP") {
    for (const color of ["w", "b"]) {
      const x = color === "w" ? t : t.toLowerCase();
      const ini = [...AJ_INICIAL].filter(y => y === x).length;
      const hay = tab.filter(y => y === x).length;
      for (let k = hay; k < ini; k++) fuera[color].push(t);
    }
  }
  return fuera;
}

/* Quién lleva blancas. Lo elige quien abre la sala (`color`) o, si deja
   «al azar», la semilla de la partida, que es la misma en las dos
   pantallas y nadie elige. */
export function ajBandos(p, js) {
  if (js.length < 2) return null;
  const anf = js.some(j => j.uid === p.anfitrion) ? p.anfitrion : js[0].uid;
  const otro = js.find(j => j.uid !== anf).uid;
  const anfBlancas = p.color === "blancas" ? true : p.color === "negras" ? false
    : ((Number(p.semilla) >>> 0) & 1) === 0;
  return anfBlancas ? { w: anf, b: otro } : { w: otro, b: anf };
}

const ajCache = new Map();

export function redAjedrez(p, js = jugadoresDe(p)) {
  const bandos = ajBandos(p, js);
  const jug = jugadasDe(p);
  /* Rehacer cien jugadas con su generador de legales en cada repintado
     es poco, pero repintar ocurre en cada tic; se recuerda la respuesta
     por la lista de jugadas. */
  const ritmo = ajRitmo(p);
  const clave = (bandos ? bandos.w + "|" + bandos.b : "-") + "|" + (p.ritmo || "") + "|" +
    jug.map(j => [j.t, j.uid, j.de, j.a, j.pr, j.at].join(",")).join(";");
  if (ajCache.has(clave)) return ajCache.get(clave);
  const r = ajRepasa(bandos, jug, ritmo);
  if (ajCache.size > 24) ajCache.delete(ajCache.keys().next().value);
  ajCache.set(clave, r);
  return r;
}

/* ¿Puede `color` dar mate con lo que le queda? Si no (solo el rey, o el
   rey y una pieza menor), quedarse sin tiempo frente a él son tablas. */
function ajNoMata(tab, color) {
  const suyas = tab.filter(x => x !== "." && ajColor(x) === color && x.toUpperCase() !== "K");
  return suyas.length === 0 || (suyas.length === 1 && "NB".includes(suyas[0].toUpperCase()));
}

function ajRepasa(bandos, jug, ritmo = null) {
  let pos = ajPosInicial();
  let legales = ajLegales(pos);
  const vistas = { [ajClave(pos, legales)]: 1 };
  const movs = [];
  let ganador = null, motivo = "", oferta = "", ultima = null;
  const ofrecio = {};                 // uid → en qué medio movimiento ofreció
  const colorDe = u => (!bandos ? "" : u === bandos.w ? "w" : u === bandos.b ? "b" : "");
  const rival = u => (u === bandos.w ? bandos.b : bandos.w);
  const reloj = ritmo ? { w: ritmo.base, b: ritmo.base } : null;
  let desde = 0;                      // cuándo empezó el turno que corre
  const corre = () => !!reloj && movs.length >= 2 && desde > 0;
  /* Se le acabó el tiempo a `color`. */
  const cae = color => {
    reloj[color] = 0;
    const otro = ajOtro(color);
    if (ajNoMata(pos.tab, otro)) { ganador = ""; motivo = "tiempomaterial"; }
    else { ganador = bandos[otro]; motivo = "tiempo"; }
  };

  if (bandos) for (const j of jug) {
    if (ganador !== null) break;
    const c = colorDe(j.uid);
    if (j.t === "abandona") { if (c) { ganador = rival(j.uid); motivo = "abandono"; } continue; }
    if (!c) continue;
    if (j.t === "rinde") { ganador = rival(j.uid); motivo = "rendicion"; continue; }
    /* Una oferta por jugada propia: ofrecer tablas en bucle es una forma
       de no dejar pensar al otro. */
    if (j.t === "tablas") {
      if (!oferta && ofrecio[j.uid] !== movs.length) { oferta = j.uid; ofrecio[j.uid] = movs.length; }
      continue;
    }
    if (j.t === "acepta") { if (oferta && oferta !== j.uid) { ganador = ""; motivo = "acuerdo"; } continue; }
    if (j.t === "rechaza") { if (oferta) oferta = ""; continue; }
    if (j.t === "tiempo") {
      const at = Number(j.at);
      if (corre() && Number.isFinite(at) && at - desde >= reloj[pos.color]) cae(pos.color);
      continue;
    }
    if (j.t !== "m" || c !== pos.color) continue;
    const de = ajIndice(j.de), a = ajIndice(j.a), pr = j.pr ? String(j.pr).toLowerCase() : "";
    const m = legales.find(x => x.de === de && x.a === a && (x.pr || "") === pr);
    if (!m) continue;                                  // no es legal: no existe
    if (reloj) {
      const at = Number(j.at);
      if (corre()) {
        if (!Number.isFinite(at)) continue;            // con reloj, una jugada sin hora no existe
        const gasto = Math.max(0, at - desde);
        if (gasto > reloj[c]) { cae(c); continue; }    // llegó tarde: pierde por tiempo
        reloj[c] = reloj[c] - gasto + ritmo.inc;
      }
      if (Number.isFinite(at)) desde = Math.max(desde, at);
    }
    const san = ajSan(pos, m, legales);
    const antes = pos;
    pos = ajAplica(pos, m);
    legales = ajLegales(pos);
    const jaque = ajEnJaque(pos), mate = jaque && !legales.length;
    movs.push({
      san: san + (mate ? "#" : jaque ? "+" : ""), c, de: m.de, a: m.a,
      pieza: antes.tab[m.de].toUpperCase(), cap: m.cap ? m.cap.toUpperCase() : "",
      pr: m.pr || "", ep: !!m.ep, enroque: m.enroque || "", jaque, mate
    });
    ultima = { de: m.de, a: m.a };
    /* Mover es contestar: si el que tenía la oferta delante juega, la
       rechaza. La oferta propia sigue en pie mientras el otro piensa. */
    if (oferta && oferta !== j.uid) oferta = "";
    const k = ajClave(pos, legales);
    vistas[k] = (vistas[k] || 0) + 1;
    if (mate) { ganador = j.uid; motivo = "mate"; }
    else if (!legales.length) { ganador = ""; motivo = "ahogado"; }
    else if (ajInsuficiente(pos.tab)) { ganador = ""; motivo = "material"; }
    else if (vistas[k] >= 3) { ganador = ""; motivo = "repeticion"; }
    else if (pos.medio >= 100) { ganador = ""; motivo = "cincuenta"; }
  }

  const fin = ganador !== null;
  return {
    fase: !bandos ? "espera" : fin ? "fin" : "jugando",
    blancas: bandos ? bandos.w : "", negras: bandos ? bandos.b : "",
    tab: pos.tab, color: pos.color,
    turno: bandos && !fin ? bandos[pos.color] : "",
    legales: fin ? [] : legales,
    jaque: ajEnJaque(pos), ultima, movs, oferta: fin ? "" : oferta,
    perdidas: ajFuera(pos.tab), material: ajMaterial(pos.tab),
    ofrecio, medio: pos.medio,
    reloj: reloj ? { w: reloj.w, b: reloj.b, desde, corre: !fin && corre() ? pos.color : "", base: ritmo.base, inc: ritmo.inc } : null,
    ganador, motivo
  };
}

/* ---------- Boxhead ----------
   El juego corre en un iframe (`juegos/boxhead/`) y los enemigos los mueve
   el marco de quien dirige, como los zombis de Yemas. Al registro va solo
   lo que decide la partida:

   - **Cooperativo** (`coop`, de 1 a 8): `{t:"nivel", n}` lo escribe quien
     dirige al limpiar un nivel y vale solo si es el siguiente; aceptarlo
     levanta a los caídos. `{t:"muere", pts, k, n}` deja caído a quien lo
     escribe con sus puntos (solo suben). Cuando todos los que siguen en la
     sala están caídos se acaba, y gana quien más puntos hizo (`""` si
     nadie hizo ninguno o empatan arriba).
   - **Versus** (`versus`, de 2 a 8): `{t:"muere", por}` suma una muerte a
     quien la escribe y una baja a `por` si es otro jugador que sigue en la
     sala. El primero en llegar a la meta gana; si queda uno solo, gana por
     abandono. Matarse uno mismo (un barril propio) no le da baja a nadie.
   - **Versus por equipos** (`equipos`, Fase 3.5, de 2 a 8): rojo los
     asientos pares y azul los impares (`equiposBoxhead`). Una baja vale
     solo si `por` es del otro equipo y suma a `puntosEq`; gana el primer
     equipo en llegar al doble de la meta (`"eq:rojo"`/`"eq:azul"`) o el
     que queda si el otro se va entero.
   - **Infectado** (`infectado`, Fase 3.5, de 2 a 8): el paciente cero es
     el jugador `semilla % n`. Quien muere siendo humano queda infectado
     (por lo que sea); una baja vale entre humano e infectado. Ganan los
     infectados (`"eq:infectados"`) cuando no queda humano en la sala, y
     los humanos (`"eq:humanos"`) con `{t:"aguanta"}`, que escribe quien
     dirige a los 3 minutos de juego, o si los infectados se van todos. El
     registro no tiene la hora: un cliente modificado podría adelantar el
     aguante (el mismo límite honesto de las muertes).
   - **Modo jefes** (`jefes`, Fase 3.5): el registro y el final son los del
     cooperativo (niveles, caídos, revivir); lo distinto lo hace el juego:
     cada nivel es un jefe de la rotación (el nivel n de la sala simula el
     5n) con una escolta corta.

   El mutador (`mut`, uno de `BX_MUTADORES` o ninguno) cambia una regla de
   la sala dentro del juego; el registro no lo ve. La misma lista vive en
   juegos/boxhead/js/datos.js (`MUTADORES`).

   Nadie puede escribir una baja para sí mismo; el límite honesto es que un
   cliente modificado podría negarse a morir. */
export const BX_VARIANTES = { coop: "Cooperativo", versus: "Versus", equipos: "Versus por equipos", infectado: "Infectado", jefes: "Modo jefes" };
export const BX_MUTADORES = { sangre: "Sed de sangre (cada baja cura)", cristal: "Cristal (pegas y recibes el doble)", veloz: "Horda veloz", municion: "Munición sin fin", blindados: "Blindados (la mitad, con el triple de vida)" };
export const BX_METAS = [5, 10, 20];
export const BX_MAPAS = { patio: "Patio", sotano: "Sótano", cruce: "Cruce", fortaleza: "Fortaleza", laberinto: "Laberinto", planta: "Planta", hangar: "Hangar", fabrica: "Fábrica", apagon: "Apagón" };
/* El id de arma más alto de juegos/boxhead/js/datos.js: 0–7 y 10–13 son
   del jugador, 8 el mordisco y 9 el fuego de un diablo. Nunca se
   renumeran. */
export const BX_ARMAS = 13;
const tiene = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const varianteBoxhead = p => tiene(BX_VARIANTES, p && p.variante) ? p.variante : "coop";
export const mapaBoxhead = p => tiene(BX_MAPAS, p && p.mapa) ? p.mapa : "patio";
export const mutBoxhead = p => tiene(BX_MUTADORES, p && p.mut) ? p.mut : "";
export function metaBoxhead(p) {
  const m = Math.floor(Number(p && p.meta));
  return (BX_METAS.includes(m) ? m : BX_METAS[1]) * (varianteBoxhead(p) === "equipos" ? 2 : 1);
}
/* El equipo de cada uno en el versus por equipos (por asiento) y en el
   infectado (humanos o infectados, según el registro); `null` en las otras. */
export function equiposBoxhead(p, js = jugadoresDe(p)) {
  if (varianteBoxhead(p) === "infectado") return redBoxhead(p, js).equipos;
  if (varianteBoxhead(p) !== "equipos") return null;
  const eq = {};
  js.forEach((j, i) => { eq[j.uid] = i % 2 ? "azul" : "rojo"; });
  return eq;
}

/* La ronda de una sala cooperativa para la tabla de récords
   (`club-boxhead-<mapa>`, la misma del Solo Club). Solo con dos o más
   jugadores (jugando solo, el récord sale del Club, que se verifica
   rehaciendo la partida) y sin los mutadores que regalan la partida.
   `tiempo` son los ms de juego hasta llegar a esa ronda: los lleva la
   entrada `nivel` (`ms`, el reloj del marco que dirige), y si falta, lo
   que duró la sala. `con` es un compañero: la regla de `soloRanks`
   comprueba que estuvo en esa sala. */
export const BX_MUT_FACILES = ["sangre", "municion"];
export function rondaBoxhead(p, uid) {
  if (!p || !p.fin || varianteBoxhead(p) !== "coop" || BX_MUT_FACILES.includes(mutBoxhead(p))) return null;
  const js = jugadoresDe(p);
  if (!js.some(j => j.uid === uid)) return null;
  const con = js.map(j => j.uid).find(u => u !== uid);
  if (!con) return null;
  const ronda = redBoxhead(p, js).nivel | 0;
  if (ronda < 1) return null;
  const llego = jugadasDe(p).find(j => j.t === "nivel" && j.n === ronda && Number.isInteger(j.ms) && j.ms > 0);
  const largo = Math.round((+p.fin.at || 0) - (+p.at || 0));
  const tiempo = Math.min(604800000, Math.max(1, (llego ? llego.ms : largo) || 1));
  return { ronda: Math.min(999, ronda), tiempo, con };
}

export function redBoxhead(p, js = jugadoresDe(p), listos = true) {
  const ids = new Set(js.map(j => j.uid));
  const variante = varianteBoxhead(p), meta = metaBoxhead(p), mapa = mapaBoxhead(p);
  const infect = variante === "infectado";
  const coop = variante !== "versus" && variante !== "equipos" && !infect;   // el modo jefes lleva el registro del cooperativo
  const eq = infect ? null : equiposBoxhead(p, js), puntosEq = { rojo: 0, azul: 0 };
  const infectados = {};
  if (infect && js.length) infectados[js[(Number(p.semilla) >>> 0) % js.length].uid] = true;
  const humanos = () => js.filter(x => !fuera[x.uid] && !infectados[x.uid]);
  const entero = (x, max) => Number.isInteger(x) && x >= 0 && x <= max ? x : 0;
  const bajas = {}, muertes = {}, pts = {}, kills = {}, fuera = {}, caidos = {}, revividas = {};
  for (const u of ids) { bajas[u] = 0; muertes[u] = 0; pts[u] = 0; kills[u] = 0; }
  const hist = [];
  let nivel = 1, ganador = null, motivo = "";
  const finCoop = () => {
    const activos = js.filter(x => !fuera[x.uid]);
    if (activos.length && !activos.every(x => caidos[x.uid])) return;
    let mejor = "", max = 0, empate = false;
    for (const x of activos.length ? activos : js) {
      if (pts[x.uid] > max) { max = pts[x.uid]; mejor = x.uid; empate = false; }
      else if (max > 0 && pts[x.uid] === max) empate = true;
    }
    ganador = empate ? "" : mejor;
    motivo = "caidos";
  };
  for (const j of jugadasDe(p)) {
    if (ganador !== null) break;
    if (j.t === "abandona") {
      if (ids.has(j.uid) && !fuera[j.uid]) {
        fuera[j.uid] = true;
        hist.push({ e: "sale", uid: j.uid });
        if (coop && listos) finCoop();
      }
      continue;
    }
    if (!listos || !ids.has(j.uid) || fuera[j.uid]) continue;
    const u = j.uid;
    if (coop) {
      if (j.t === "nivel") {
        if (j.n !== nivel + 1) continue;
        nivel = j.n;
        for (const k of Object.keys(caidos)) delete caidos[k];
        hist.push({ e: "nivel", n: nivel });
        continue;
      }
      /* Revivir (Fase 3.5): un compañero en pie que pasó 3 s junto al caído
         lo levanta. Lo escribe quien revive; no vale sobre sí mismo, sobre
         alguien en pie o que se fue, ni si quien revive está caído. */
      if (j.t === "revive") {
        const v = j.v;
        if (typeof v === "string" && v !== u && caidos[v] && !caidos[u] && !fuera[v]) {
          delete caidos[v];
          revividas[u] = (revividas[u] || 0) + 1;
          hist.push({ e: "revive", uid: u, v });
        }
        continue;
      }
      if (j.t !== "muere" || caidos[u]) continue;
      muertes[u]++;
      caidos[u] = true;
      pts[u] = Math.max(pts[u], entero(j.pts, 1e9));
      kills[u] = Math.max(kills[u], entero(j.k, 1e7));
      hist.push({ e: "baja", uid: "", v: u, a: entero(j.a, BX_ARMAS + 1) });
      finCoop();
      continue;
    }
    if (infect && j.t === "aguanta") {
      if (humanos().length) { ganador = "eq:humanos"; motivo = "aguante"; }
      continue;
    }
    if (j.t !== "muere") continue;
    muertes[u]++;
    const k = j.por;
    const vale = typeof k === "string" && ids.has(k) && k !== u && !fuera[k] && (!eq || eq[k] !== eq[u]) && (!infect || !infectados[k] !== !infectados[u]);
    hist.push({ e: "baja", uid: vale ? k : "", v: u, a: entero(j.a, BX_ARMAS + 1) });
    if (infect && !infectados[u]) {
      infectados[u] = true;
      hist.push({ e: "infecta", uid: vale ? k : "", v: u });
      if (!humanos().length) { ganador = "eq:infectados"; motivo = "infectados"; }
    }
    if (!vale) continue;
    bajas[k]++;
    if (eq) { if (++puntosEq[eq[k]] >= meta) { ganador = "eq:" + eq[k]; motivo = "equipo"; } }
    else if (!infect && bajas[k] >= meta) { ganador = k; motivo = "meta"; }
  }
  const activos = js.filter(j => !fuera[j.uid]);
  if (ganador === null && listos && infect) {
    if (!humanos().length) { ganador = "eq:infectados"; motivo = "abandono"; }
    else if (!activos.some(j => infectados[j.uid])) { ganador = "eq:humanos"; motivo = "abandono"; }
  }
  else if (ganador === null && listos && eq) {
    const quedan = [...new Set(activos.map(j => eq[j.uid]))];
    if (quedan.length <= 1) { ganador = quedan.length ? "eq:" + quedan[0] : ""; motivo = "abandono"; }
  }
  else if (ganador === null && listos && !coop && activos.length <= 1) {
    ganador = activos.length ? activos[0].uid : "";
    motivo = "abandono";
  }
  if (ganador === null && listos && coop && !activos.length) finCoop();
  return {
    fase: !listos ? "espera" : ganador !== null ? "fin" : "jugando", turno: "",
    variante, meta, mapa, nivel, mut: mutBoxhead(p),
    caidos: Object.keys(caidos).filter(u => !fuera[u]),
    puntos: coop ? pts : bajas, kills, bajas, muertes, fuera, revividas, puntosEq: eq ? puntosEq : null,
    equipos: infect ? Object.fromEntries(js.map(x => [x.uid, infectados[x.uid] ? "infectados" : "humanos"])) : eq,
    infectados: infect ? Object.keys(infectados).filter(u => !fuera[u]) : null,
    nombresEq: infect ? { humanos: "Humanos", infectados: "Infectados" } : null,
    hist: hist.slice(-40), ganador: ganador === null ? null : ganador, motivo
  };
}


/* ---------- Trastienda ----------
   La partida corre en el iframe, de navegador a navegador. Aquí solo llega
   cómo le fue a cada uno: `hecho` con `q` "sale" o "muere" (una vez, lo
   escribe su dueño; `s` segundos, `n` notas, `b` tableros que bajó, `r`
   compañeros que sacó, `v` veces que lo atraparon). Termina cuando todos
   contaron la suya, o con el `cierra` de alguien que ya contó: cubre al que
   cerró la pestaña sin abandonar. Ganan juntos los que salieron. */
export const TS_NIVELES = { oficinas: "Las oficinas", tuneles: "Los túneles", piscinas: "Las piscinas", hotel: "El hotel", fiesta: "La fiesta", hospital: "El hospital", cumbre: "La cumbre", supermercado: "El supermercado" };
/* Dónde parte la sala: 1 a 8 un nivel, 0 la antesala («puertas»), donde el
   anfitrión camina hasta la puerta que quiere y la jugada `nivel` dice cuál
   abrió. Quien nunca salió de las oficinas abre la sala directo en ellas.
   Una sala de antes no trae nada: son las oficinas. */
export const nivelTrastienda = p => p && p.variante === "puertas" ? 0 : Math.max(0, Object.keys(TS_NIVELES).indexOf(p && p.variante)) + 1;
export const varianteTrastienda = nivel => ["puertas", ...Object.keys(TS_NIVELES)][nivel] || "oficinas";
export function redTrastienda(p, js = jugadoresDe(p), listos = true) {
  const ids = new Set(js.map(j => j.uid)), hechos = {}, fuera = {}, hist = [];
  const ent = (x, max) => Number.isInteger(x) && x >= 0 && x <= max ? x : 0;
  let fin = false, porCierre = false, nivel = nivelTrastienda(p);
  const completo = () => js.length > 0 && js.every(j => fuera[j.uid] || hechos[j.uid]);
  for (const j of jugadasDe(p)) {
    if (fin || !ids.has(j.uid) || fuera[j.uid]) continue;
    if (j.t === "abandona") { if (!hechos[j.uid]) { fuera[j.uid] = true; hist.push({ e: "abandona", uid: j.uid }); } }
    else if (!listos) continue;
    /* La primera puerta que se abre vale. No se exige que sea el anfitrión: si
       se le cae la conexión, abre otro, y quién puede lo decide el juego. */
    else if (!nivel) { if (j.t !== "nivel" || ![1, 2, 3, 4, 5, 6, 7, 8].includes(j.n)) continue; nivel = j.n; hist.push({ e: "nivel", uid: j.uid, n: j.n }); }
    else if (j.t === "hecho" && !hechos[j.uid] && (j.q === "sale" || j.q === "muere")) {
      hechos[j.uid] = { q: j.q, s: ent(j.s, 86400), n: ent(j.n, 7), b: ent(j.b, 3), r: ent(j.r, 99), v: ent(j.v, 99) };
      hist.push({ e: j.q, uid: j.uid });
    } else if (j.t === "cierra" && hechos[j.uid]) porCierre = true;
    else continue;
    if (listos && (porCierre || completo())) fin = true;
  }
  const equipos = {}, salieron = js.filter(j => hechos[j.uid]?.q === "sale").map(j => j.uid);
  for (const j of js) equipos[j.uid] = salieron.includes(j.uid) ? "afuera" : "adentro";
  return {
    fase: !listos ? "espera" : fin ? "fin" : "jugando", turno: "", nivel, hechos, fuera, equipos, salieron, hist,
    nombresEq: { afuera: "que encontró la salida", adentro: "que se quedó adentro" },
    ganador: !fin ? null : salieron.length ? "eq:afuera" : "",
    motivo: !fin ? "" : salieron.length ? (salieron.length === js.length ? "todosafuera" : "salida") : Object.keys(hechos).length ? "adentro" : "abandono"
  };
}

/* ---------- Yemas 2 ----------
   Zombis en grupo, de uno a cuatro. La partida corre en el iframe
   (`juegos/yemas2/`), de navegador a navegador; aquí llega lo que decide el
   final: `ronda` (la escribe quien dirige la horda, y solo vale la que
   sigue), `muere` (cada uno la suya, con sus puntos `pts`, sus zombis `zk`
   y la ronda) y `alba` (la misión secreta cumplida). Termina cuando todos
   están afuera a la vez. Es una victoria de todos si llegaron a la ronda
   `Y2_META` o vieron amanecer: gana el equipo entero, también quien estaba
   caído al final, pero no quien abandonó. */
export const Y2_META = 10;
export const Y2_MAPAS = { nidal: "El Nidal", balneario: "Balneario Cáscara Brava" };
export const mapaYemas2 = p => Object.prototype.hasOwnProperty.call(Y2_MAPAS, p && p.mapa) ? p.mapa : "nidal";
/** ¿Es la tabla de rondas de un mapa de Yemas 2? */
export const esTablaYemas2 = c => Object.keys(Y2_MAPAS).some(m => c === "yemas-zombis-" + m);
export const nombreZombis = c => esTablaYemas2(c) ? "Yemas 2 · " + Y2_MAPAS[String(c).slice(13)] : `Yemas zombis · ${YM_MAPAS[String(c).slice(13)] || String(c).slice(13)}`;
const equiposYemas2 = p => { const e = {}, f = redYemas2(p).fuera; for (const j of jugadoresDe(p)) e[j.uid] = f[j.uid] ? "fuera" : "granja"; return e; };
export function redYemas2(p, js = jugadoresDe(p), listos = true) {
  const ids = new Set(js.map(j => j.uid)), fuera = {}, caidos = {}, muertes = {}, puntos = {}, zombis = {}, hist = [];
  for (const u of ids) { muertes[u] = 0; puntos[u] = 0; zombis[u] = 0; }
  const ent = (x, max) => Number.isInteger(x) && x >= 0 && x <= max ? x : 0;
  let ronda = 1, alba = 0, marea = false, fin = false;
  for (const j of jugadasDe(p)) {
    if (fin || !ids.has(j.uid) || fuera[j.uid]) continue;
    const u = j.uid;
    if (j.t === "abandona") { fuera[u] = true; hist.push({ e: "sale", uid: u }); }
    else if (!listos) continue;
    else if (j.t === "ronda" && j.r === ronda + 1) { ronda = j.r; for (const k of Object.keys(caidos)) delete caidos[k]; hist.push({ e: "ronda", r: ronda }); }
    else if (j.t === "alba" && !alba) { alba = ronda; hist.push({ e: "alba", r: ronda }); }
    /* La misión del Balneario: ahí no hay rondas, así que quien vuelve en una etapa lo dice (`vuelve`); se anota lo
       de cada uno cuando entregan el huevo (`cuenta`), y `marea` termina la partida. */
    else if (j.t === "vuelve") { if (!caidos[u] || mapaYemas2(p) !== "balneario") continue; delete caidos[u]; hist.push({ e: "vuelve", uid: u }); }
    else if (j.t === "cuenta") { puntos[u] = Math.max(puntos[u], ent(j.pts, 1e8)); zombis[u] = Math.max(zombis[u], ent(j.zk, 1e6)); }
    else if (j.t === "marea" && mapaYemas2(p) === "balneario") { alba = alba || ronda; marea = fin = true; hist.push({ e: "marea", uid: "", r: ronda }); }
    else if (j.t === "muere" && !caidos[u]) {
      caidos[u] = true; muertes[u]++;
      puntos[u] = Math.max(puntos[u], ent(j.pts, 1e8)); zombis[u] = Math.max(zombis[u], ent(j.zk, 1e6));
      hist.push({ e: "baja", uid: "", v: u });
    } else continue;
    if (listos && js.every(x => fuera[x.uid] || caidos[x.uid])) fin = true;
  }
  const vivos = js.filter(x => !fuera[x.uid]).map(x => x.uid), logro = vivos.length > 0 && (alba > 0 || ronda >= Y2_META);
  return {
    fase: !listos ? "espera" : fin ? "fin" : "jugando", turno: "", ronda, alba, caidos: Object.keys(caidos).filter(u => !fuera[u]),
    fuera, vivos, muertes, puntos, zombis, hist: hist.slice(-40), nombresEq: { granja: "de la granja" },
    ganador: !fin ? null : logro ? "eq:granja" : "",
    motivo: !fin ? "" : !vivos.length ? "abandono" : marea ? "marea" : alba ? "amanecio" : logro ? "aguante" : "cocinados"
  };
}

/* ---------- Tulones ----------
   El juego corre en un iframe (`juegos/club/tulones/`, `?modo=online`) y su
   motor UMD trae el reductor de la sala (`reducirSala`): turnos, plazos,
   la torre de cuerpos congelados y quién queda en pie. Como en Clue, este
   archivo no puede importarlo (los tests lo cargan en un `vm` sin los
   `export`), así que lo lee de `globalThis.TulonesMotor`, que pone
   `juegos/tulones.js` al importar el UMD. Las opciones de la sala son
   `tiempo` (segundos por turno) y `rondas` (0 es sin fin). Se reduce
   también con la sala abierta: los «Listo» se juntan antes de empezar. */
export const TL_TIEMPOS = [30, 45, 60, 90];
export const TL_RONDAS = [0, 3, 5, 10];
export function redTulones(p, js = jugadoresDe(p), listos = true) {
  const TM = globalThis.TulonesMotor;
  if (!TM) return { fase: "espera", turno: "", ganador: null, motivo: "" };
  return TM.reducirSala(jugadasDe(p), js.map(j => ({ uid: j.uid, nombre: j.nombre || "" })),
    { tiempo: p.tiempo, rondas: p.rondas, acumula: p.acumula, listos });
}

/* ---------- PRO TAPAGOL ----------
   Su motor (física y reductor) es `tapitas-motor.js`, aparte para que la
   práctica suelta no cargue este archivo. Llega por `globalThis`, como el
   de Tulones: los tests cargan este archivo en un `vm`, sin `import`. */
export function redTapitas(p, js = jugadoresDe(p), listos = true) {
  const M = globalThis.TapitasMotor;
  if (!M) return { fase: "espera", turno: "", ganador: null, motivo: "" };
  return M.reduce(p, jugadasDe(p), js.map(j => j.uid), listos);
}

/* Para `ganoEn`: el bando de cada uno en dos contra dos. */
export function equiposTapitas(p) {
  const M = globalThis.TapitasMotor, de = {};
  if (M) M.bandos(p, jugadoresDe(p).map(j => j.uid)).forEach((l, k) => l.forEach(u => { de[u] = k ? "b" : "a"; }));
  return de;
}

/* ---------- gato (tres en raya) y super gato ----------
   Una jugada es `{t:"p", uid, i}`: en el clásico `i` es la casilla
   (0–8, por filas); en el super, `i = g*9 + c`, el gato pequeño `g` y su
   casilla `c`. La casilla `c` en la que se juega manda al rival al gato
   pequeño `c`; si ese ya está decidido (ganado o lleno), puede jugar en
   cualquiera libre. Ganar un gato pequeño lo marca con la ficha de quien
   lo ganó, y tres marcados en raya ganan la partida. Un gato pequeño
   lleno sin ganador no cuenta para nadie. Abre la X, que es el primer
   asiento; en la revancha se alterna por la paridad de la semilla. */
export const GT_VARIANTES = { clasico: "Clásico (3×3)", super: "Super Gato (9×9)" };
export const GT_LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
export const varianteGato = p => (p && p.variante === "super") ? "super" : "clasico";

/* Quién gana un tablero de nueve (array de "", "x", "o"; "-" es un gato
   pequeño empatado): "x", "o", "-" si está lleno sin raya, "" si sigue. */
export function gtGanador(t) {
  for (const [a, b, c] of GT_LINEAS)
    if ((t[a] === "x" || t[a] === "o") && t[a] === t[b] && t[a] === t[c]) return t[a];
  return t.every(v => v) ? "-" : "";
}
export function gtLinea(t) {
  for (const l of GT_LINEAS) { const [a, b, c] = l; if ((t[a] === "x" || t[a] === "o") && t[a] === t[b] && t[a] === t[c]) return l; }
  return null;
}

function redGato(p, js) {
  const variante = varianteGato(p);
  const sup = variante === "super";
  const n = sup ? 81 : 9;
  const a = js[0] ? js[0].uid : "", b = js[1] ? js[1].uid : "";
  const listos = !!(a && b);
  // La X abre; quién lleva la X lo decide la semilla, para que la
  // revancha no deje siempre al mismo empezando.
  const inv = (Number(p.semilla) || 0) % 2 === 1;
  const equis = inv ? b : a, circulos = inv ? a : b;
  const fichaDe = u => (u === equis ? "x" : u === circulos ? "o" : "");
  const tab = Array(n).fill("");
  const grande = Array(9).fill("");        // en el super: quién ganó cada gato pequeño
  let turno = equis, forzado = -1, ganador = null, motivo = "", movs = 0, ultima = -1;
  const pequeno = g => tab.slice(g * 9, g * 9 + 9);

  for (const j of jugadasDe(p)) {
    if (j.t === "abandona") {
      if (ganador === null && listos) { const o = j.uid === a ? b : j.uid === b ? a : ""; if (o) { ganador = o; motivo = "abandono"; } }
      continue;
    }
    if (j.t !== "p" || ganador !== null || !listos || j.uid !== turno) continue;
    const i = Math.floor(Number(j.i));
    if (!(i >= 0 && i < n) || tab[i]) continue;
    if (sup) {
      const g = Math.floor(i / 9);
      if (grande[g]) continue;
      if (forzado >= 0 && g !== forzado) continue;
    }
    tab[i] = fichaDe(j.uid);
    movs++; ultima = i;
    if (sup) {
      const g = Math.floor(i / 9);
      grande[g] = gtGanador(pequeno(g));
      const c = i % 9;
      forzado = grande[c] ? -1 : c;
      const w = gtGanador(grande);
      if (w === "x" || w === "o") { ganador = w === "x" ? equis : circulos; motivo = "raya"; }
      else if (w === "-") { ganador = ""; motivo = "empate"; }
    } else {
      const w = gtGanador(tab);
      if (w === "x" || w === "o") { ganador = w === "x" ? equis : circulos; motivo = "raya"; }
      else if (w === "-") { ganador = ""; motivo = "empate"; }
    }
    turno = j.uid === a ? b : a;
  }
  if (ganador !== null) { turno = ""; forzado = -1; }
  const linea = sup ? gtLinea(grande) : gtLinea(tab);
  return {
    fase: !listos ? "espera" : (ganador !== null ? "fin" : "jugando"),
    variante, tab, grande, turno, forzado, equis, circulos, movs, ultima,
    linea: ganador ? linea : null, ganador, motivo
  };
}

/* ---------- PRO HERO en línea ----------
   La sala toca una canción tras otra; nunca termina por sí sola (se cierra
   cuando se van todos, o dormida a las seis horas). Al registro va solo lo
   que hay que acordar entre todos; las notas, el puntaje en vivo y los
   aciertos de cada uno van por la malla WebRTC (colabtex/src/juegos/hero-sala.js):
   - `cancion {id}`: la elige quien dirige (el primer asiento que sigue en la
     sala). Cambiarla deja a todos sin «listo».
   - `parte {p, d, m}`: instrumento, dificultad y modo de notas de cada uno.
   - `listo {on}`: listo para la canción.
   - `empieza`: quien dirige, con todos los demás listos. Abre la ronda
     (`ronda` sube) con los que tienen parte elegida: `enJuego`.
   - `cargado`: ese jugador terminó de descargar la canción. `nocarga`: no
     pudo, y sale de la ronda.
   - `go {at}`: quien dirige, cuando todos los de la ronda cargaron. `at` es
     la hora del servidor (la regla de `jugadas/$n/at` la deja a segundos de
     `now`) y la canción arranca HR_DEMORA ms después en todas las pantallas.
   - `fin {r, s, e, ac, …}`: el resultado de cada uno, una vez por ronda
     (los aciertos van en `ac`: la regla de `jugadas/$n` reserva `h` para
     un texto y rechazaba la jugada entera). `cv` es su puntaje a lo largo
     de la canción (HR_CURVA puntos en base 36 separados por «.»,
     `codificaCurvaHero`): con él la pantalla final dibuja quién iba ganando.
     Uno que no se lee se ignora; el resultado vale igual. Cuando
     están todos los de la ronda que siguen en la sala, la ronda queda en
     `ultima` y se vuelve a elegir canción.
   No hay ganador de la sala ni fila en `ranks/hero`: lo que clasifica en
   PRO HERO son las estrellas de cada canción, que se guardan igual que
   tocando solo. */
export const HR_DEMORA = 3500;
export const HR_PARTES = ["guitar", "bass", "rhythm", "keys", "drums", "guitarcoop"];
export const HR_DIFS = ["expert", "hard", "medium", "easy"];
export const HR_MODOS = ["taps", "normal", "hopos", "strums"];
export const HR_MODOS_SALA = ["normal", "batalla"];
export const HR_CURVA = 60;
const HR_CURVA_MAX = 1e8;
export function codificaCurvaHero(c) {
  if (!Array.isArray(c)) return "";
  return c.slice(0, HR_CURVA).map(x => Math.max(0, Math.min(HR_CURVA_MAX, Math.floor(+x) || 0)).toString(36)).join(".");
}
export function leeCurvaHero(t) {
  if (typeof t !== "string" || !t || t.length > HR_CURVA * 7) return null;
  const v = t.split(".");
  if (v.length > HR_CURVA || !v.every(x => /^[0-9a-z]{1,6}$/.test(x))) return null;
  const n = v.map(x => parseInt(x, 36));
  return n.every(x => x <= HR_CURVA_MAX) ? n : null;
}
export function redHero(p, js = jugadoresDe(p), listos = true) {
  const ids = new Set(js.map(j => j.uid));
  const fuera = {}, partes = {}, prep = {}, hist = [];
  const ent = (x, max) => Number.isInteger(x) && x >= 0 && x <= max ? x : 0;
  let etapa = "sala", cancion = "", ronda = 0, enJuego = [], cargados = {}, go = 0, fines = {}, ultima = null, modo = "normal";
  const director = () => (js.find(j => !fuera[j.uid]) || {}).uid || "";
  const presentes = () => js.filter(j => !fuera[j.uid]).map(j => j.uid);
  const cierraRonda = () => {
    if (etapa === "cargando" && !enJuego.some(u => !fuera[u])) { etapa = "sala"; return; }
    if (etapa !== "tocando") return;
    if (enJuego.some(u => !fuera[u] && !fines[u])) return;
    ultima = { ronda, cancion, fines, partes: Object.fromEntries(enJuego.map(u => [u, partes[u]])) };
    hist.push({ e: "ronda", r: ronda });
    etapa = "sala";
    for (const k of Object.keys(prep)) delete prep[k];
  };
  for (const j of jugadasDe(p)) {
    const u = j.uid;
    if (j.t === "abandona") {
      if (ids.has(u) && !fuera[u]) { fuera[u] = true; hist.push({ e: "sale", uid: u }); cierraRonda(); }
      continue;
    }
    if (!ids.has(u) || fuera[u]) continue;
    if (j.t === "parte") {
      if (etapa !== "sala" || !HR_PARTES.includes(j.p) || !HR_DIFS.includes(j.d)) continue;
      partes[u] = { p: j.p, d: j.d, m: HR_MODOS.includes(j.m) ? j.m : "normal" };
    } else if (j.t === "listo") {
      if (etapa === "sala") prep[u] = !!j.on;
    } else if (j.t === "modo") {
      // el modo de la sala (lo elige quien dirige): "batalla" es 1 contra 1 con poderes (solo cuenta con dos en la ronda)
      if (etapa === "sala" && u === director() && HR_MODOS_SALA.includes(j.m)) modo = j.m;
    } else if (j.t === "cancion") {
      if (etapa !== "sala" || u !== director() || typeof j.id !== "string" || !j.id || j.id.length > 300 || j.id === cancion) continue;
      cancion = j.id;
      for (const k of Object.keys(prep)) delete prep[k];
    } else if (j.t === "empieza") {
      if (etapa !== "sala" || u !== director() || !cancion) continue;
      const ps = presentes();
      if (!ps.every(x => partes[x] && (x === u || prep[x]))) continue;
      etapa = "cargando"; ronda++; enJuego = ps; cargados = {}; fines = {}; go = 0;
      hist.push({ e: "empieza", r: ronda });
    } else if (j.t === "cargado") {
      if (etapa === "cargando" && enJuego.includes(u)) cargados[u] = true;
    } else if (j.t === "nocarga") {
      if (etapa === "cargando" && enJuego.includes(u)) { enJuego = enJuego.filter(x => x !== u); cierraRonda(); }
    } else if (j.t === "go") {
      if (etapa !== "cargando" || u !== director() || !enJuego.every(x => fuera[x] || cargados[x])) continue;
      etapa = "tocando"; go = (Number.isFinite(j.at) ? j.at : 0) + HR_DEMORA;
    } else if (j.t === "fin") {
      if (etapa !== "tocando" || !enJuego.includes(u) || fines[u] || j.r !== ronda) continue;
      fines[u] = {
        s: ent(j.s, 1e8), e: ent(j.e, 6), h: ent(j.ac, 1e5), n: ent(j.n, 1e5), x: ent(j.x, 1e5), c: ent(j.c, 1e5),
        sp: ent(j.sp, 1e4), st: ent(j.st, 1e4), o: ent(j.o, 1e5), fc: j.fc === 1 ? 1 : 0, q: j.q === 1 ? 1 : 0
      };
      // en la batalla: la vida con que terminó (0–1000) y si quedó K.O.
      if (j.bv !== undefined) { fines[u].bv = ent(j.bv, 1000); fines[u].ko = j.ko === 1 ? 1 : 0; }
      const cv = leeCurvaHero(j.cv);
      if (cv) fines[u].cv = cv;
      cierraRonda();
    }
  }
  const quedan = presentes();
  const todos = listos && js.length > 0 && !quedan.length;
  return {
    fase: todos ? "fin" : "jugando", ganador: todos ? "" : null, motivo: todos ? "abandono" : "",
    etapa, cancion, director: director(), partes, preparados: prep, ronda, enJuego, cargados, go, fines, ultima, fuera, hist, modo
  };
}

/* ---------- HaxBall ----------
   Fútbol de discos en tiempo real, en un iframe (`juegos/haxball/`), con la
   misma malla WebRTC que Yemas y Boxhead. La física de la pelota la lleva
   quien dirige (el primer asiento con equipo presente); cada uno mueve su
   disco.

   Antes de cada partido hay un vestíbulo de equipos, y todo lo que pasa en
   él son jugadas, así que todos ven lo mismo en el mismo orden:
   - `{t:"equipo", uid, a, e}`: pone a `a` en "rojo", "azul" o "" (sin
     equipo). Cada uno se mueve a sí mismo; el líder mueve a cualquiera.
   - `{t:"nomeq", uid, e, nombre}`: el líder renombra un equipo.
   - `{t:"ajuste", uid, k, v}`: el líder cambia `meta`, `tiempo`, `mapa`
     (cancha) o `sprint`; los campos de la sala son solo los de partida,
     porque las reglas no dejan reescribirlos.
   - `{t:"lider", uid, a}`: el líder le pasa el mando a `a`.
   - `{t:"empieza", uid}`: el líder arranca, con al menos uno por lado.
   - `{t:"vestibulo", uid}`: el líder corta el partido y vuelven todos al
     vestíbulo; el marcador vuelve a cero y el siguiente `empieza` es un
     partido nuevo.
   El líder empieza siendo quien abrió la sala; si abandona, pasa al primer
   asiento presente (el segundo en entrar). Quien queda sin equipo mira.

   En el partido va `{t:"gol", uid, e, n, por}`, escrito por quien dirige.
   `n` tiene que ser el gol siguiente (el total más uno), así que dos
   directores momentáneos que vean el mismo gol lo cuentan una vez. Gana el
   primero en llegar a `meta`; un equipo que se queda sin nadie pierde. Con
   `tiempo` (minutos), quien dirige anota `{t:"tiempo", n}` al acabarse el
   reloj, con `n` = goles totales que ve: gana el que va arriba (motivo
   "reloj") y, empatados, empieza el gol de oro (`oro`): el siguiente gol
   gana (motivo "oro"). */
export const HB_METAS = [3, 5, 7];
export const HB_TIEMPOS = [0, 3, 5, 10];
export const HB_EQUIPOS = ["rojo", "azul"];
export const HB_NOMBRES = { rojo: "Rojo", azul: "Azul" };
export const HB_MAX_NOMBRE = 16;
export const HB_CANCHAS = { clasica: "Clásica", futsal: "Futsal", grande: "Futsal grande" };
const hbMeta = v => { const m = Math.floor(Number(v)); return HB_METAS.includes(m) ? m : 5; };
const hbTiempo = v => { const t = Math.floor(Number(v)); return HB_TIEMPOS.includes(t) ? t : 0; };
const hbCancha = v => tiene(HB_CANCHAS, v) ? v : "clasica";
const hbSprint = v => !(v === 0 || v === "0" || v === false);
/* Lo que eligió quien abrió la sala; el vestíbulo puede cambiarlo después. */
export const metaHaxball = p => hbMeta(p && p.meta);
export const tiempoHaxball = p => hbTiempo(p && p.tiempo);
export const canchaHaxball = p => hbCancha(p && p.mapa);
export const sprintHaxball = p => hbSprint(p && p.sprint);
const AJUSTES_HB = { meta: hbMeta, tiempo: hbTiempo, mapa: hbCancha, sprint: hbSprint };
const nombreEqSano = v => typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, HB_MAX_NOMBRE) : "";

/* Recorre el registro y separa vestíbulo y partido. Devuelve el estado del
   vestíbulo y las jugadas del partido en curso (desde el último `empieza`
   válido), que son las únicas que cuentan para el marcador. */
export function vestibuloHaxball(p, js = jugadoresDe(p)) {
  const ids = new Set(js.map(j => j.uid));
  const equipos = {}, fuera = {}, nombresEq = { ...HB_NOMBRES };
  const ajustes = { meta: metaHaxball(p), tiempo: tiempoHaxball(p), mapa: canchaHaxball(p), sprint: sprintHaxball(p) };
  let empezo = false, partido = [], ronda = 0, lider = ids.has(p && p.anfitrion) ? p.anfitrion : ((js[0] || {}).uid || "");
  const repone = () => { if (!lider || fuera[lider]) lider = (js.find(j => !fuera[j.uid]) || {}).uid || ""; };
  const hay = e => js.some(x => equipos[x.uid] === e && !fuera[x.uid]);
  for (const j of jugadasDe(p)) {
    if (j.t === "abandona") {
      if (ids.has(j.uid)) { fuera[j.uid] = true; if (!empezo) delete equipos[j.uid]; }
      repone();
      if (empezo) partido.push(j);
      continue;
    }
    if (!ids.has(j.uid) || fuera[j.uid]) continue;
    const manda = j.uid === lider;
    if (j.t === "nomeq" && manda && HB_EQUIPOS.includes(j.e)) { nombresEq[j.e] = nombreEqSano(j.nombre) || HB_NOMBRES[j.e]; continue; }
    if (j.t === "lider" && manda && ids.has(j.a) && !fuera[j.a]) { lider = j.a; continue; }
    if (empezo) {
      if (j.t === "vestibulo" && manda) { empezo = false; partido = []; }
      else partido.push(j);
      continue;
    }
    if (j.t === "equipo" && ids.has(j.a) && !fuera[j.a] && (j.a === j.uid || manda) && (j.e === "" || HB_EQUIPOS.includes(j.e))) {
      if (j.e) equipos[j.a] = j.e; else delete equipos[j.a];
    } else if (j.t === "ajuste" && manda && tiene(AJUSTES_HB, j.k)) {
      ajustes[j.k] = AJUSTES_HB[j.k](j.v);
    } else if (j.t === "empieza" && manda && hay("rojo") && hay("azul")) {
      empezo = true; partido = []; ronda++;
    }
  }
  repone();
  return { equipos, nombresEq, empezo, ronda, anfitrion: lider, fuera, ajustes, partido };
}
export const equiposHaxball = (p, js = jugadoresDe(p)) => vestibuloHaxball(p, js).equipos;

export function redHaxball(p, js = jugadoresDe(p), listos = true) {
  const ids = new Set(js.map(j => j.uid));
  const { equipos, nombresEq, empezo, ronda, anfitrion, fuera: idos, ajustes, partido } = vestibuloHaxball(p, js);
  const { meta, tiempo, sprint } = ajustes, cancha = ajustes.mapa;
  const goles = { rojo: 0, azul: 0 }, puntos = {}, fuera = { ...idos };
  for (const u of ids) puntos[u] = 0;
  const hist = [];
  let ganador = null, motivo = "", oro = false;
  for (const j of partido) {
    if (ganador !== null) break;
    if (j.t === "abandona") { hist.push({ e: "sale", uid: j.uid }); continue; }
    if (!equipos[j.uid] || fuera[j.uid]) continue;
    if (j.t === "tiempo" && tiempo && !oro && j.n === goles.rojo + goles.azul) {
      if (goles.rojo === goles.azul) { oro = true; hist.push({ e: "oro" }); }
      else { ganador = goles.rojo > goles.azul ? "eq:rojo" : "eq:azul"; motivo = "reloj"; }
      continue;
    }
    if (j.t !== "gol" || !HB_EQUIPOS.includes(j.e)) continue;
    if (j.n !== goles.rojo + goles.azul + 1) continue;
    goles[j.e]++;
    const por = typeof j.por === "string" && ids.has(j.por) && !fuera[j.por] && equipos[j.por] === j.e ? j.por : "";
    if (por) puntos[por]++;
    hist.push({ e: "gol", eq: j.e, uid: por });
    if (oro) { ganador = "eq:" + j.e; motivo = "oro"; }
    else if (goles[j.e] >= meta) { ganador = "eq:" + j.e; motivo = "meta"; }
  }
  if (ganador === null && empezo) {
    const hay = e => js.some(x => equipos[x.uid] === e && !fuera[x.uid]);
    const r = hay("rojo"), a = hay("azul");
    if (!r || !a) { ganador = r ? "eq:rojo" : a ? "eq:azul" : ""; motivo = "abandono"; }
  }
  return {
    fase: !empezo ? "equipos" : ganador !== null ? "fin" : "jugando", turno: "",
    meta, cancha, tiempo, sprint, oro, ronda, equipos, nombresEq, anfitrion, goles, puntos, fuera, hist: hist.slice(-40), ganador, motivo
  };
}

/* ---------- La Pinta ----------
   El pillarse de toda la vida, por los techos y con las manos, en un iframe
   (`juegos/pinta/`) con la malla WebRTC de Yemas. Al registro van dos cosas:
   - `{t:"pinta", uid, a, r}`: `uid`, que lleva pintura en la ronda `r`, tocó
     a `a`. Vale si a esa altura `uid` está pintado y `a` limpio, así que un
     toque repetido, o uno de la ronda anterior, no existe.
   - `{t:"tiempo", uid, r}`: se acabó el reloj de la ronda `r`.
   Empieza pintado el siguiente de un orden sorteado con la semilla.
   **La mancha**: los pintados se acumulan; cada toque da 2 puntos a quien
   pinta y 1 a cada uno que sigue limpio; aguantar hasta el final, 3.
   **La lleva**: la pintura pasa de mano en mano (1 punto por pasarla) y al
   final de la ronda suman 3 todos menos quien la lleva. */
export const PT_VARIANTES = { mancha: "La mancha", lleva: "La lleva" };
export const PT_MAPAS = { cerro: "El Cerro", astillero: "El Astillero" };
export const PT_RONDAS = [2, 4, 6, 8];
export const PT_TIEMPOS = [60, 90, 120, 180];
export function redPinta(p, js = jugadoresDe(p), listos = true) {
  const elige = (lista, v, d) => lista.includes(Number(v)) ? Number(v) : d;
  const variante = tiene(PT_VARIANTES, p && p.variante) ? p.variante : "mancha", mapa = tiene(PT_MAPAS, p && p.mapa) ? p.mapa : "cerro";
  const rondas = elige(PT_RONDAS, p && p.rondas, 4), tiempo = elige(PT_TIEMPOS, p && p.tiempo, 90);
  const ids = js.map(j => j.uid), puntos = {}, toques = {}, aguantes = {}, caidas = {}, fuera = {}, hist = [];
  for (const u of ids) puntos[u] = toques[u] = aguantes[u] = caidas[u] = 0;
  // El orden de quién parte: Fisher-Yates con la semilla.
  const orden = [...ids]; let s = (Number(p && p.semilla) >>> 0) || 1;
  for (let i = orden.length - 1; i > 0; i--) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const k = Math.floor(s / 4294967296 * (i + 1)); [orden[i], orden[k]] = [orden[k], orden[i]]; }
  let ronda = 0, ganador = null, motivo = "", motivoAnterior = "", pintados = new Set();
  const presentes = () => ids.filter(u => !fuera[u]);
  const parte = r => { for (let i = 0; i < orden.length; i++) { const u = orden[(r + i) % orden.length]; if (!fuera[u]) return new Set([u]); } return new Set(); };
  const gana = m => {
    const q = presentes(), max = Math.max(...q.map(u => puntos[u])), top = q.filter(u => puntos[u] === max);
    ganador = top.length === 1 ? top[0] : ""; motivo = top.length === 1 ? m : "empate";
  };
  const cierra = m => {
    if (m === "tiempo") for (const u of presentes()) if (!pintados.has(u)) { puntos[u] += 3; aguantes[u]++; }
    hist.push({ e: "ronda", r: ronda, m }); motivoAnterior = m;
    if (ronda + 1 >= rondas) { gana("rondas"); return; }
    ronda++; pintados = parte(ronda);
  };
  if (listos) pintados = parte(0);
  if (listos) for (const j of jugadasDe(p)) {
    if (ganador !== null) break;
    const u = j.uid;
    if (!ids.includes(u) || fuera[u]) continue;
    if (j.t === "abandona") {
      fuera[u] = true; pintados.delete(u); hist.push({ e: "sale", uid: u });
      const q = presentes();
      if (q.length < 2) { ganador = q[0] || ""; motivo = "abandono"; }
      else if (!pintados.size) pintados = parte(ronda);          // se fue la pintura: la toma otro
      else if (variante === "mancha" && q.every(x => pintados.has(x))) cierra("todos");
      continue;
    }
    if (j.r !== ronda) continue;
    if (j.t === "tiempo") { cierra("tiempo"); continue; }
    if (j.t !== "pinta" || !pintados.has(u) || !ids.includes(j.a) || fuera[j.a] || pintados.has(j.a)) continue;
    toques[u]++; caidas[j.a]++; hist.push({ e: "pinta", uid: u, a: j.a, r: ronda });
    if (variante === "lleva") { pintados = new Set([j.a]); puntos[u]++; continue; }
    pintados.add(j.a); puntos[u] += 2;
    for (const x of presentes()) if (!pintados.has(x)) puntos[x]++;
    if (presentes().every(x => pintados.has(x))) cierra("todos");
  }
  return { fase: !listos ? "espera" : ganador !== null ? "fin" : "jugando", turno: "", variante, mapa, rondas, tiempo, ronda, pintados: [...pintados], puntos, toques, aguantes, caidas, fuera, hist: hist.slice(-120), ganador, motivo, motivoAnterior };
}

/* ---------- Budokai Tenkaichi 3 ----------
   El juego de PS2 compilado a WebAssembly (`juegos/bt3/`, ver su CLAUDE.md), en un iframe. Cada jugador
   pone su propia ISO, que se lee solo en su navegador. La pelea va de navegador a navegador por la malla
   (`malla.js`, abierta DENTRO del marco: el buzón de Firebase solo presenta a los dos); al registro va
   solo lo que pasa en el vestíbulo, nunca la pelea:
   - `{t:"anfitrion", uid, a}`: cualquiera de los dos elige quién es el anfitrión (el jugador 1 del juego,
     el que fija las reglas de la pelea). Empieza siendo quien abrió la sala.
   - `{t:"ajuste", uid, k, v}`: el anfitrión elige `batalla` (BT3_BATALLAS), `tiempo` (BT3_TIEMPOS) o `veto`
     (personajes prohibidos según la tier list, bt3-tiers.js: "", "noop" o "malos").
   - `{t:"ajuste", uid, k:"relevo", v}`: el anfitrión activa (true) o apaga el relevo de Cloudflare (TURN) para
     las peleas siguientes: el último recurso cuando sus redes no dejan una conexión directa. No es automático
     (el dueño lo pidió así): sin él, los marcos ni piden las credenciales al Worker.
   - `{t:"disco", uid}`: el marco de `uid` ya leyó una ISO válida; hace falta la de los dos para empezar.
   - `{t:"empieza", uid}`: el anfitrión arranca, con los dos y sus discos. Abre una pelea (`ronda`).
   - `{t:"vuelve", uid, por}`: la pelea terminó (o se cortó) y los dos vuelven al vestíbulo; los marcos se
     recargan, así que los discos se vuelven a confirmar. Con `por: "corte"` (se perdió la conexión, o un
     peleador recargó la página en plena pelea) la misma pelea vuelve a empezar sola cuando los dos discos están
     listos (`reanudar`): el juego no puede seguir desde donde iba (cada copia arranca de cero; ver
     juegos/bt3/CLAUDE.md), pero nadie tiene que volver a configurar ni apretar nada.
   - `{t:"decide", uid, n, g}`: el anfitrión le da la victoria de la pelea `n` a `g` sin esperar al juego (se
     colgó, alguien no vuelve después de un corte, los dos juegos no dijeron lo mismo). Vale para la pelea en
     curso o la última si todavía no tiene resultado; cuenta en el marcador como cualquier otra y la pelea termina.
   El juego no le dice a la página quién ganó, así que **la sala no clasifica** (`anotar` la salta, como
   PRO HERO) y sus logros salen de lo que el vestíbulo sí sabe: cuántas peleas, quién fue anfitrión, con
   qué reglas. La sala termina cuando alguien se va (`abandona`). */
export const BT3_BATALLAS = { single: "Single Battle", team3: "Team 3 vs 3", team: "Team Battle", dp10: "DP Battle 10", dp15: "DP Battle 15", dp20: "DP Battle 20" };
export const BT3_TIEMPOS = [60, 90, 180, 240, 0];   // segundos por round; 0 = sin límite (el orden es el del juego)
const bt3Batalla = v => tiene(BT3_BATALLAS, v) ? v : "single";
const bt3Tiempo = v => { const n = Math.floor(Number(v)); return BT3_TIEMPOS.includes(n) ? n : 240; };
/* Las reglas de personajes (bt3-tiers.js): «noop» (fuera de S hacia arriba) o «malos» (solo de B hacia abajo);
   son una u otra porque es un solo ajuste. "" = cualquiera. */
const bt3Veto = v => v === "noop" || v === "malos" || v === "gigantes" ? v : "";
/* La palabra de reglas que espera `gs/net.c` (BT3_NET_RULES): tipo (0 single, 1 team, 2 dp) en los 4 bits
   bajos, cuál DP (0 = 10, 1 = 15, 2 = 20) en los siguientes y el índice del tiempo desde el bit 8. Desde el bit
   12, cuántos por equipo si no son cinco: el 3 vs 3 es un Team Battle con tope de tres (gs/net.c no mira esos
   bits; la página del juego los pasa aparte, BT3_WEB_EQUIPO, a los dos lados). */
export function reglasBt3(batalla, tiempo) {
  const b = bt3Batalla(batalla), tipo = b === "single" ? 0 : b === "team" || b === "team3" ? 1 : 2;
  const dp = b === "dp15" ? 1 : b === "dp20" ? 2 : 0;
  return tipo | dp << 4 | BT3_TIEMPOS.indexOf(bt3Tiempo(tiempo)) << 8 | (b === "team3" ? 3 : 0) << 12;
}
/* La CPU del torneo: cinco niveles, los del juego (la regla «CPU» del versus: niveles internos 0, 6, 13, 21, 29). */
export const BT3_NIVELES = ["Muy fácil", "Fácil", "Normal", "Difícil", "Muy difícil"];
export const esCpuBt3 = u => typeof u === "string" && u.startsWith("cpu:");
export const BT3_CORTES = 3;   // una pelea cortada por la conexión vuelve sola hasta 3 veces seguidas

export function redBt3(p, js = jugadoresDe(p)) {
  const ids = new Set(js.map(j => j.uid));
  const fuera = {}, hist = [];
  if (esTorneoBt3(p)) return redTorneoBt3(p, js);
  let discos = {}, fase = "vestibulo", ronda = 0, batalla = "single", tiempo = 240, veto = "", empates = 0, relevo = false;
  const marcador = {}, reportes = {};
  let revancha = {};   // quién pidió la revancha (después de una pelea); con los dos y sus discos, empieza sola
  let reanudar = false; // la pelea se cortó por la conexión (o alguien recargó): vuelve a empezar sola, con los dos discos
  let cortes = 0;       // cortes seguidos de la misma pelea: después de 3 ya no vuelve sola (una red que se cae siempre)
  const contadas = new Set();   // las peleas (ronda) que ya tienen resultado en el marcador
  let anfitrion = ids.has(p && p.anfitrion) ? p.anfitrion : ((js[0] || {}).uid || "");
  const presentes = () => js.filter(j => !fuera[j.uid]);
  // una pelea con ganador: al marcador, y ya no vuelve a empezar sola
  const cuenta = g => {
    cortes = 0; reanudar = false; contadas.add(ronda);
    if (g === "empate") empates++; else marcador[g] = (marcador[g] || 0) + 1;
    hist.push({ e: "resultado", n: ronda, g });
  };
  for (const j of jugadasDe(p)) {
    if (!j || !ids.has(j.uid) || fuera[j.uid]) continue;
    if (j.t === "abandona") { fuera[j.uid] = true; hist.push({ e: "sale", uid: j.uid }); continue; }
    const vest = fase === "vestibulo";
    const arranca = () => {
      fase = "jugando"; ronda++; revancha = {}; reanudar = false;
      hist.push({ e: "ronda", n: ronda, anf: anfitrion, batalla, tiempo, veto });
    };
    const todosListos = () => presentes().length === 2 && presentes().every(x => discos[x.uid]);
    if (j.t === "anfitrion" && vest && ids.has(j.a) && !fuera[j.a]) {
      if (j.a !== anfitrion) revancha = {};   // cambió lo acordado: se vuelve a pedir
      anfitrion = j.a; hist.push({ e: "anfitrion", uid: j.uid, a: j.a });
    } else if (j.t === "ajuste" && vest && j.uid === anfitrion && (j.k === "batalla" || j.k === "tiempo" || j.k === "veto")) {
      if (j.k === "batalla") batalla = bt3Batalla(j.v); else if (j.k === "veto") veto = bt3Veto(j.v); else tiempo = bt3Tiempo(j.v);
      revancha = {};
    } else if (j.t === "ajuste" && vest && j.uid === anfitrion && j.k === "relevo") {
      relevo = j.v === true;   // (solo cómo se conectan: no cambia la pelea, así que la revancha pedida sigue)
    } else if (j.t === "disco" && vest) {
      discos[j.uid] = true;
      if ((reanudar || presentes().every(x => revancha[x.uid])) && todosListos()) arranca();
    } else if (j.t === "revancha" && vest && ronda > 0) {
      if (j.no) delete revancha[j.uid]; else revancha[j.uid] = true;
      if (presentes().every(x => revancha[x.uid]) && todosListos()) arranca();
    } else if (j.t === "empieza" && vest && j.uid === anfitrion && todosListos()) {
      arranca();
    } else if (j.t === "vuelve" && fase === "jugando") {
      fase = "vestibulo"; discos = {};
      /* La pelea terminó en el juego de uno (avisó el ganador) y la sesión se cerró antes de que avisara el otro (el
         otro salió de la pantalla de resultados, se cortó): lo que dijo ese juego vale; no hay pelea que repetir. */
      const solo = Object.entries(reportes).filter(([k, r]) => k.startsWith(ronda + ".") && !r.listo).map(([, r]) => r);
      const unico = solo.length && Object.keys(solo[0]).length === 1 ? Object.values(solo[0])[0] : null;
      if (unico !== null && !contadas.has(ronda)) {
        solo[0].listo = true;
        cuenta(unico);
        hist.push({ e: "vuelve", uid: j.uid, n: ronda, auto: true });
        continue;
      }
      cortes = j.por === "corte" ? cortes + 1 : 0;
      reanudar = j.por === "corte" && cortes <= BT3_CORTES;   // (no una pelea que alguien dejó a propósito: esa no vuelve sola)
      hist.push({ e: "vuelve", uid: j.uid, n: ronda, por: reanudar ? "corte" : "" });
    } else if (j.t === "resultado" && fase === "vestibulo" && ronda > 0 && j.n === ronda && !contadas.has(ronda) && (ids.has(j.g) || j.g === "empate")) {
      // un aviso que llega con la sala ya en el vestíbulo (la pelea ya terminó): vale, si esa pelea sigue sin resultado
      cuenta(j.g);
    } else if (j.t === "resultado" && fase === "jugando" && j.n === ronda && Number.isInteger(j.b) && (ids.has(j.g) || j.g === "empate")) {
      // cada pelea de la sesión (b) la cuentan los dos marcos; si coinciden, va al marcador
      const k = ronda + "." + j.b, r = reportes[k] = reportes[k] || {};
      if (r[j.uid] !== undefined || r.listo) continue;
      r[j.uid] = j.g;
      const otros = presentes().filter(x => x.uid !== j.uid);
      if (otros.length === 1 && r[otros[0].uid] !== undefined) {
        r.listo = true;
        if (r[otros[0].uid] === j.g) cuenta(j.g);
        // la pelea terminó (los dos juegos lo dijeron): vuelven solos al vestíbulo, los marcos se cierran
        fase = "vestibulo"; discos = {};
        hist.push({ e: "vuelve", uid: "", n: ronda, auto: true });
      }
    } else if (j.t === "decide" && j.uid === anfitrion && ronda > 0 && j.n === ronda && !contadas.has(ronda) && ids.has(j.g) && !fuera[j.g]) {
      // el anfitrión da la victoria: cuenta como una pelea ganada y, si se estaba peleando, se vuelve al vestíbulo
      cuenta(j.g); revancha = {};
      hist[hist.length - 1].mano = true;
      if (fase === "jugando") { fase = "vestibulo"; discos = {}; hist.push({ e: "vuelve", uid: "", n: ronda, auto: true }); }
    }
  }
  if (fuera[anfitrion]) anfitrion = (presentes()[0] || {}).uid || "";
  // Alguien se fue: la sala se cierra. Si ya hubo peleas, el que se quedó la gana por abandono.
  const idos = Object.keys(fuera).length;
  const ganador = idos ? (ronda && presentes().length === 1 ? presentes()[0].uid : "") : null;
  return {
    fase: ganador !== null ? "fin" : fase, turno: "", anfitrion, batalla, tiempo, veto, relevo, reglas: reglasBt3(batalla, tiempo),
    discos, ronda, fuera, hist: hist.slice(-40), ganador, motivo: ganador !== null ? "abandono" : "", marcador, empates, revancha,
    reanudar: ganador === null && fase === "vestibulo" && reanudar,
    pendiente: ganador === null && ronda > 0 && !contadas.has(ronda)   // la última pelea aún sin resultado: el anfitrión puede darla
  };
}

/* ---------- el torneo de BT3 ----------
   Una sala de BT3 para 3 a 8 (`cupo` > 2) es un torneo de eliminación directa. El que abrió la sala organiza
   (puede pasárselo a otro): pone las reglas, arma la llave y lo empieza. Antes de empezar, la llave de la primera
   ronda se ve (`est.previa`: los lugares de a dos, "" = pasa directo): sale de los que están, mezclados con la
   semilla de la sala (todos ven la misma), y el organizador la cambia arrastrando o con «Mezclar» (`{t:"orden",
   uid, lista}`: los lugares enteros; vale si es del tamaño de la llave y ninguna pelea queda sin nadie, y quien
   entra después ocupa un lugar libre). Con un número que no es potencia de dos, algunos pasan directo (bye).
   `{t:"torneo"}` la fija y empieza. Las peleas van de a una, en orden de ronda:
   - `{t:"disco", uid}`: el marco de `uid` ya tiene su disco (se vuelve a pedir después de cada pelea suya).
   - `{t:"empieza", uid, m}`: uno de los dos (o el organizador) arranca la pelea `m` con los dos discos listos.
   - `{t:"resultado", uid, m, g}`: lo que dice el marco de cada peleador al terminar (el juego lo cuenta solo,
     __wrap_BattleResult_Finish); también se puede marcar a mano. Si los dos dicen lo mismo, queda; un empate
     se vuelve a pelear; si no coinciden, `{t:"decide", uid, m, g}` del organizador. El organizador también puede
     dar la victoria de la pelea actual cuando quiera (antes, durante o después de pelearla: alguien no está, el
     juego se colgó), con la misma jugada.
   - quien se va pierde sus peleas (la que estaba en curso y las que le tocaban); lo mismo quien saca el
     organizador (`{t:"echa", uid, a}`), antes o durante el torneo.
   Gana el torneo quien gana la final. Los logros ven cada pelea como una `ronda` (anfitrión = jugador 1). */
export const esTorneoBt3 = p => cupoDe(p) > 2;

export function redTorneoBt3(p, js = jugadoresDe(p)) {
  const ids = new Set(js.map(j => j.uid)), fuera = {}, hist = [];
  let org = ids.has(p && p.anfitrion) ? p.anfitrion : ((js[0] || {}).uid || "");
  let batalla = "single", tiempo = 240, veto = "", relevo = false, discos = {}, rondas = null, peleas = 0;
  const cpus = {};   // "cpu:N" → {n, nivel}: los lugares que el organizador rellenó con la CPU
  const cupo = cupoDe(p);
  let orden = null;   // la llave que armó el organizador (lugares de a dos), o null: la del sorteo
  // Una pelea entre dos CPU se decide sola, sin jugarla: al azar con la semilla de la sala, a favor del más fuerte.
  const entreCpus = m => {
    const la = cpus[m.a].nivel, lb = cpus[m.b].nivel;
    let h = (p.semilla >>> 0) || 1;
    for (const c of m.id) h = Math.imul(h ^ c.charCodeAt(0), 0x9E3779B1) >>> 0;
    return rng(h)() < (1 + la) / (2 + la + lb) ? m.a : m.b;
  };
  const presentes = () => js.filter(j => !fuera[j.uid]);
  const reponeOrg = () => { if (!org || fuera[org]) org = (presentes()[0] || {}).uid || ""; };
  /* La llave de la primera ronda antes de empezar: lugares de a dos (pelea k = lugares 2k y 2k+1), "" = nadie. El
     sorteo pone al k-ésimo contra el (tam/2 + k)-ésimo, así los que pasan directo quedan repartidos. */
  const participantes = () => [...presentes().map(x => x.uid), ...Object.keys(cpus).sort()];
  const tamDe = n => { let t = 2; while (t < n) t *= 2; return t; };
  const sorteo = () => {
    const azar = rng((p.semilla >>> 0) || 1), lista = participantes();
    for (let i = lista.length - 1; i > 0; i--) { const k = Math.floor(azar() * (i + 1)); [lista[i], lista[k]] = [lista[k], lista[i]]; }
    const tam = tamDe(lista.length), s = [];
    for (let k = 0; k < tam / 2; k++) s.push(lista[k], lista[tam / 2 + k] || "");
    return s;
  };
  const previa = () => {
    const base = sorteo();
    if (!orden || orden.length !== base.length) return base;
    const quedan = new Set(participantes()), s = orden.map(u => quedan.delete(u) ? u : "");
    // quien entró después de armarla: a un lugar libre (en el orden del sorteo)
    for (const u of base) if (u && quedan.has(u)) { const i = s.indexOf(""); if (i < 0) break; s[i] = u; quedan.delete(u); }
    if (quedan.size) return base;
    for (let k = 0; k < s.length; k += 2) if (!s[k] && !s[k + 1]) return base;   // (una pelea sin nadie: no sirve)
    return s;
  };
  // Los ganadores suben, los byes y los que se fueron se resuelven solos. Una pasada en orden de ronda alcanza.
  const avanza = () => {
    rondas.forEach((ronda, r) => ronda.forEach((m, k) => {
      if (r > 0) { m.a = rondas[r - 1][2 * k].g; m.b = rondas[r - 1][2 * k + 1].g; }
      if (m.g !== undefined || m.a === undefined || m.b === undefined) return;
      if (m.a && m.b && cpus[m.a] && cpus[m.b]) { m.g = entreCpus(m); m.enCurso = false; hist.push({ e: "gana", m: m.id, g: m.g, a: m.a, b: m.b, cpu: true }); return; }
      if (m.b === "" || (m.a !== "" && fuera[m.b] && !fuera[m.a])) m.g = m.a;
      else if (m.a === "" || (fuera[m.a] && !fuera[m.b])) m.g = m.b;
      else if (fuera[m.a] && fuera[m.b]) m.g = "";
      if (m.g !== undefined) { m.enCurso = false; if (m.a && m.b) hist.push({ e: "pasa", m: m.id, g: m.g }); }
    }));
  };
  const actual = () => rondas && rondas.flat().find(m => m.g === undefined && m.a !== undefined && m.b !== undefined) || null;
  const listosDe = m => (cpus[m.a] || discos[m.a]) && (cpus[m.b] || discos[m.b]);   // (la CPU no carga disco)
  const arrancaPelea = m => {
    m.enCurso = true; m.rep = {}; m.conflicto = false; m.n = ++peleas; m.reanudar = false;
    hist.push({ e: "pelea", m: m.id, n: m.n, a: m.a, b: m.b });
    hist.push({ e: "ronda", n: m.n, anf: m.a, batalla, tiempo, veto });   // (para los logros, como una pelea del duelo)
  };
  const decide = (m, g, mano = false) => {   // mano: la dio el organizador, no los juegos
    if (g === "empate") { m.enCurso = false; m.rep = {}; m.conflicto = false; hist.push({ e: "empate", m: m.id }); }
    else { m.g = g; m.enCurso = false; hist.push({ e: "gana", m: m.id, g, a: m.a, b: m.b, ...(mano ? { mano: true } : {}) }); }
    discos[m.a] = discos[m.b] = false;   // sus marcos se recargan para la próxima pelea
    delete discos[""];
    avanza();
  };
  for (const j of jugadasDe(p)) {
    if (!j || !ids.has(j.uid) || fuera[j.uid]) continue;
    if (j.t === "abandona") { fuera[j.uid] = true; hist.push({ e: "sale", uid: j.uid }); reponeOrg(); if (rondas) avanza(); continue; }
    const esOrg = j.uid === org;
    if (j.t === "anfitrion" && esOrg && ids.has(j.a) && !fuera[j.a]) { org = j.a; hist.push({ e: "anfitrion", uid: j.uid, a: j.a }); continue; }
    // El organizador saca a alguien (no a sí mismo): queda fuera como si se hubiera ido; pierde sus peleas.
    if (j.t === "echa" && esOrg && ids.has(j.a) && j.a !== org && !fuera[j.a]) {
      fuera[j.a] = true; hist.push({ e: "echado", uid: j.a, por: j.uid });
      if (rondas) avanza();
      continue;
    }
    if (j.t === "disco") {
      discos[j.uid] = true;
      // una pelea cortada por la conexión vuelve a empezar sola en cuanto están los dos discos
      const m = rondas && actual();
      if (m && m.reanudar && !m.enCurso && listosDe(m)) arrancaPelea(m);
      continue;
    }
    // el relevo (último recurso, como en el duelo): el organizador lo cambia también con el torneo andando
    if (j.t === "ajuste" && esOrg && j.k === "relevo") { relevo = j.v === true; continue; }
    if (!rondas) {
      if (j.t === "ajuste" && esOrg && (j.k === "batalla" || j.k === "tiempo" || j.k === "veto")) {
        if (j.k === "batalla") batalla = bt3Batalla(j.v); else if (j.k === "veto") veto = bt3Veto(j.v); else tiempo = bt3Tiempo(j.v);
      } else if (j.t === "cpu" && esOrg && esCpuBt3(j.id) && /^cpu:[1-9]$/.test(j.id)) {
        // poner (o cambiar de nivel) o quitar una CPU; no más lugares que el cupo de la sala
        if (j.quita) delete cpus[j.id];
        else if (cpus[j.id] || presentes().length + Object.keys(cpus).length < cupo) {
          const nivel = Math.max(0, Math.min(4, Math.floor(Number(j.nivel)) || 0));
          cpus[j.id] = { n: Number(j.id.slice(4)), nivel };
        }
      } else if (j.t === "orden" && esOrg && Array.isArray(j.lista) && j.lista.length <= 16) {
        orden = j.lista.map(u => typeof u === "string" ? u : "");
      } else if (j.t === "torneo" && esOrg && presentes().length + Object.keys(cpus).length >= 3) {
        const s = previa(), tam = s.length;
        rondas = [];
        for (let r = 0, n = tam / 2; n >= 1; r++, n /= 2) {
          rondas.push(Array.from({ length: n }, (_, k) => ({ id: r + "." + k, r, k,
            a: r ? undefined : s[2 * k], b: r ? undefined : s[2 * k + 1], rep: {}, enCurso: false, conflicto: false })));
        }
        hist.push({ e: "torneo", n: s.filter(Boolean).length });
        avanza();
      }
      continue;
    }
    const m = actual();
    if (!m || j.m !== m.id) continue;
    const pelea = j.uid === m.a || j.uid === m.b, contraCpu = !!(cpus[m.a] || cpus[m.b]);
    const listos = listosDe(m);
    if (j.t === "vuelve" && (pelea || esOrg) && m.enCurso) {
      // la pelea se cortó (alguien volvió al menú del juego, o se perdió la conexión): nadie gana todavía; si fue
      // la conexión (o alguien recargó la página), vuelve a empezar sola cuando estén los dos discos
      const dichos = Object.values(m.rep || {});
      if (dichos.length === 1) { decide(m, dichos[0]); continue; }   // (un juego ya dijo quién ganó: vale, como en el duelo)
      m.cortes = j.por === "corte" ? (m.cortes || 0) + 1 : 0;
      m.enCurso = false; m.rep = {}; m.conflicto = false; m.reanudar = j.por === "corte" && m.cortes <= BT3_CORTES;
      discos[m.a] = discos[m.b] = false;
      hist.push({ e: "vuelve", m: m.id, por: m.reanudar ? "corte" : "" });
      continue;
    }
    if (j.t === "resultado" && pelea && m.enCurso && contraCpu && (j.g === m.a || j.g === m.b || j.g === "empate")) {
      decide(m, j.g);   // contra la CPU juega uno solo: su juego dice quién ganó
      continue;
    }
    if (j.t === "empieza" && (pelea || esOrg) && !m.enCurso && listos) {
      arrancaPelea(m);
    } else if (j.t === "resultado" && pelea && m.enCurso && (j.g === m.a || j.g === m.b || j.g === "empate") && m.rep[j.uid] === undefined) {
      m.rep[j.uid] = j.g;
      const otro = j.uid === m.a ? m.b : m.a;
      if (m.rep[otro] !== undefined) { if (m.rep[otro] === j.g) decide(m, j.g); else m.conflicto = true; }
    } else if (j.t === "decide" && esOrg && (j.g === m.a || j.g === m.b || j.g === "empate")) {
      decide(m, j.g, j.g !== "empate");
    }
  }
  reponeOrg();
  const final = rondas ? rondas[rondas.length - 1][0] : null;
  const campeon = final && final.g !== undefined ? final.g : null;
  const quedan = presentes().length;
  // Antes de empezar, la sala sigue aunque alguien se vaya; con el torneo andando, termina en la final (o si queda uno).
  const ganador = campeon !== null ? campeon : rondas && quedan <= 1 ? ((presentes()[0] || {}).uid || "") : null;
  const m = rondas ? actual() : null;
  return {
    fase: ganador !== null ? "fin" : rondas ? "torneo" : "vestibulo", torneo: true, turno: "", anfitrion: org,
    batalla, tiempo, veto, relevo, reglas: reglasBt3(batalla, tiempo), discos, ronda: peleas, fuera, hist: hist.slice(-60),
    llave: rondas, previa: rondas ? null : previa(), actual: m ? { id: m.id, a: m.a, b: m.b, enCurso: m.enCurso, n: m.n || 0, rep: m.rep, conflicto: m.conflicto, reanudar: !!m.reanudar } : null, cpus,
    ganador, motivo: ganador === null ? "" : campeon !== null ? "torneo" : "abandono"
  };
}

/* ---------- Memazo ----------
   Cada ronda a cada uno le tocan `MZ_OFERTAS` plantillas, elige una y le
   escribe los textos con reloj; después los memes de la ronda salen de
   uno en uno, sin autor, y los demás les ponen nota de 1 (🍅) a 5 (🔥).
   Lo que suma cada meme va a su autor, y tras la última ronda gana
   quien más sumó (a igualdad, quien sacó más 🔥).

   Las jugadas:
   - `arranca {at}` abre la primera ronda; la escribe sola la pantalla
     del primer asiento en cuanto la sala está lista.
   - `meme {r, p, x:[textos], at}` es el meme de la ronda `r` con la
     plantilla `p`, que tiene que ser una de las que le tocaron. Vale el
     último que llegue mientras se escribe: se puede corregir. Con
     plantillas de afuera `p` es "if" (Imgflip) o "gif" (GIPHY) y la
     jugada trae además `u, an, al, n, c` (ver `externoMemazo`). El alto
     no puede ir en `h`: las reglas reservan `h` (y `sal`) de toda jugada
     para el hash de otros juegos y exigen que sea texto, así que un número
     ahí hacía rechazar la jugada entera.
   - `nota {r, m, v, at}` califica el meme `m` de la ronda `r`. Vale la
     primera de cada uno, y nunca la del autor.
   - `cierra {r, e, m, at}` cierra la etapa `e` («escribir» o «votar»)
     cuando se acabó su tiempo o cuando ya no falta nadie (porque alguien
     se fue). La escriben solas las pantallas, en relevo por asiento.

   Una etapa se cierra con la jugada que la completa (el último meme, la
   última nota) o con `cierra`, y la hora de esa jugada abre la
   siguiente: el plazo es esa hora más lo que dura. Por eso todas llevan
   `at`, que las reglas obligan a que sea la hora del servidor (±unos
   segundos); `abandona` no la lleva, y si completa una etapa la deja
   `completa` hasta que llegue un `cierra`. Las plantillas que tocan
   salen de la semilla, la ronda y el asiento: nadie elige las suyas. */
export const MZ_TIEMPOS = [60, 90, 120];
export const MZ_RONDAS = [3, 5, 7];
export const MZ_VOTO_MS = 20000;     // para calificar un meme
export const MZ_REVELA_MS = 4500;    // la nota del anterior, antes de enseñar el siguiente
export const MZ_RESUMEN_MS = 9000;   // el podio de la ronda, antes de escribir la siguiente
export const MZ_LARGO = 90;          // caracteres por texto
export const MZ_OFERTAS = 3;
export const MZ_NOTAS = { 1: "🍅", 2: "😐", 3: "🙂", 4: "😂", 5: "🔥" };
/* Cada plantilla con cuántos textos lleva. El dibujo y dónde va cada
   texto están en `memazo-plantillas.js`, con las mismas claves (lo
   comprueba `tests/memazo.test.cjs`). */
export const MZ_PLANTILLAS = {
  sino: 2, botones: 3, cerebro: 4, todobien: 2, distraido: 3, gritogato: 2, mariposa: 3,
  plan: 3, cachetada: 2, uno25: 2, senalan: 2, sorpresa: 1, dolor: 2, exito: 2, piensa: 2,
  mono: 1, incendio: 2, panico: 3, trato: 2, siempre: 2, perros: 4, bici: 2, salida: 3,
  quien: 2, elegante: 2, cartel: 1, noticia: 2
};
/* De dónde salen las plantillas. Los dibujos de la casa valen siempre
   (son también el plan B si la API de afuera no responde); en las otras
   la jugada trae la imagen (`u`, su tamaño `w`×`h`) y dónde va cada
   texto (`c`, rectángulos en %), porque esas plantillas no traen cajas.
   La imagen se valida contra el formato de cada servicio: nadie puede
   meter una URL cualquiera en la pantalla de los demás. */
export const MZ_FUENTES = { reales: "Plantillas reales (Imgflip)", gif: "GIFs (GIPHY)", dibujos: "Dibujos de la casa" };
export const fuenteMemazo = p => Object.prototype.hasOwnProperty.call(MZ_FUENTES, p && p.fuente) ? p.fuente : "dibujos";
export const MZ_CAJAS_MAX = 5;
const mzNum = (v, a, b) => Math.max(a, Math.min(b, Math.round((Number(v) || 0) * 10) / 10));
/* La plantilla de afuera de una jugada `meme`, o null si no vale en esta sala. */
export function externoMemazo(j, fuente) {
  const p = j && j.p;
  if (!((p === "if" && fuente === "reales") || (p === "gif" && fuente === "gif"))) return null;
  const u = String(j.u || "");
  if (p === "if" ? !/^[A-Za-z0-9]{3,12}\.(jpg|png|gif)$/.test(u) : !/^[A-Za-z0-9]{6,40}$/.test(u)) return null;
  const w = Math.round(Number(j.an)), h = Math.round(Number(j.al));
  if (!(w >= 40 && w <= 5000 && h >= 40 && h <= 5000) || w / h > 5 || h / w > 5) return null;
  if (!Array.isArray(j.c) || !j.c.length || j.c.length > MZ_CAJAS_MAX) return null;
  const c = [];
  for (const b of j.c) {
    if (!Array.isArray(b) || b.length !== 4) return null;
    const x = mzNum(b[0], 0, 95), y = mzNum(b[1], 0, 95);
    c.push([x, y, mzNum(b[2], 5, 100 - x), mzNum(b[3], 5, 100 - y)]);
  }
  return { u, w, h, c, n: typeof j.n === "string" ? j.n.slice(0, 60) : "" };
}
/* La jugada `meme` de una plantilla de afuera (`{p, u, w, h, n, c}`, como
   las guarda el editor) con sus textos. La arma el motor y no la pantalla
   para que el test compruebe sus campos contra las reglas. */
export function jugadaExternaMemazo(pl, x) {
  return { p: pl.p, u: pl.u, an: pl.w, al: pl.h, n: pl.n || "", c: pl.c.map(b => b.map(v => Math.round(v * 10) / 10)), x };
}
export const tiempoMemazo = p => MZ_TIEMPOS.includes(Number(p && p.tiempo)) ? Number(p.tiempo) : 90;
export const rondasMemazo = p => MZ_RONDAS.includes(Number(p && p.rondas)) ? Number(p.rondas) : 3;
const mzSemilla = (semilla, r, k) => ((semilla >>> 0) ^ Math.imul(r * 31 + k + 1, 0x9E3779B1)) >>> 0;

/* Las plantillas que le tocan al asiento `i` en la ronda `r`: tres
   seguidas de una baraja de la ronda, así que en una sala de hasta
   nueve nadie comparte oferta con nadie. */
export function ofertasMemazo(semilla, r, i) {
  const ids = Object.keys(MZ_PLANTILLAS);
  const b = mezcla(ids, rng(mzSemilla(Number(semilla) || 0, r, 0)));
  return Array.from({ length: MZ_OFERTAS }, (_, k) => b[(i * MZ_OFERTAS + k) % b.length]);
}

/* Los textos tal como cuentan: tantos como cajas, recortados y sin
   saltos de línea de más. `null` si no hay nada escrito. */
export function textosMemazo(p, x, cuantas) {
  const n = cuantas || MZ_PLANTILLAS[p];
  if (!n || !Array.isArray(x)) return null;
  const t = Array.from({ length: n }, (_, k) => typeof x[k] === "string"
    ? x[k].replace(/\s*\n\s*/g, " ").replace(/\s+/g, " ").trim().slice(0, MZ_LARGO) : "");
  return t.some(s => s) ? t : null;
}

export function redMemazo(p, js = jugadoresDe(p), listos = true) {
  const asiento = {};
  js.forEach((j, i) => { asiento[j.uid] = i; });
  const rondas = rondasMemazo(p), tiempo = tiempoMemazo(p), fuente = fuenteMemazo(p), sem = Number(p.semilla) || 0;
  const fuera = {}, puntos = {}, fuegos = {}, tomates = {};
  for (const j of js) { puntos[j.uid] = 0; fuegos[j.uid] = 0; tomates[j.uid] = 0; }
  const historial = [];
  let etapa = "arranque", r = 0, m = 0, desde = 0, plazo = 0, completa = false;
  let envios = {}, memes = [], ganador = null, motivo = "", cierre = 0;
  const activos = () => js.filter(j => !fuera[j.uid]).map(j => j.uid);
  const votantes = () => memes[m] ? activos().filter(u => u !== memes[m].uid) : [];
  const falta = () => etapa === "escribir" ? activos().filter(u => !envios[u])
    : etapa === "votar" ? votantes().filter(u => !(u in memes[m].notas)) : [];
  const hora = j => Number.isFinite(Number(j.at)) && Number(j.at) > 0 ? Number(j.at) : 0;

  function acaba(at) {
    cierre = at;
    const vivos = activos();
    const orden = vivos.slice().sort((a, b) => puntos[b] - puntos[a] || fuegos[b] - fuegos[a]);
    const a = orden[0], b = orden[1];
    if (!a || !puntos[a] || (b && puntos[a] === puntos[b] && fuegos[a] === fuegos[b])) { ganador = ""; motivo = "empate"; }
    else { ganador = a; motivo = "risas"; }
  }
  function escribe(at, nr) {
    r = nr; etapa = "escribir"; envios = {}; memes = []; m = 0; desde = at;
    plazo = at + (r > 1 ? MZ_RESUMEN_MS : 0) + tiempo * 1000;
  }
  function finRonda(at) {
    historial.push({ r, memes });
    if (r >= rondas) acaba(at);
    else escribe(at, r + 1);
  }
  function avanza(at) {
    completa = false;
    if (etapa === "escribir") {
      const lista = js.filter(j => envios[j.uid] && !fuera[j.uid])
        .map(j => ({ uid: j.uid, ...envios[j.uid], notas: {}, total: 0 }));
      memes = mezcla(lista, rng(mzSemilla(sem, r, 1)));
      if (!memes.length) return finRonda(at);
      etapa = "votar"; m = 0; desde = at; plazo = at + MZ_VOTO_MS;
      return;
    }
    const mm = memes[m];
    mm.total = Object.values(mm.notas).reduce((s, v) => s + v, 0);
    puntos[mm.uid] = (puntos[mm.uid] || 0) + mm.total;
    fuegos[mm.uid] = (fuegos[mm.uid] || 0) + Object.values(mm.notas).filter(v => v === 5).length;
    tomates[mm.uid] = (tomates[mm.uid] || 0) + Object.values(mm.notas).filter(v => v === 1).length;
    m++;
    if (m < memes.length) { desde = at; plazo = at + MZ_REVELA_MS + MZ_VOTO_MS; }
    else finRonda(at);
  }
  /* Tras cada jugada: si ya no falta nadie, la etapa se cierra con su
     hora, o queda `completa` si la jugada no trae hora. */
  function mira(at) {
    if (ganador !== null || (etapa !== "escribir" && etapa !== "votar")) return;
    if (falta().length) return;
    if (at) avanza(at); else completa = true;
  }

  for (const j of jugadasDe(p)) {
    if (ganador !== null) break;
    if (!(j.uid in asiento)) continue;
    if (j.t === "abandona") {
      if (fuera[j.uid]) continue;
      fuera[j.uid] = true;
      if (listos && etapa !== "arranque" && activos().length < 2) { ganador = activos()[0] || ""; motivo = "abandono"; break; }
      mira(0);
      continue;
    }
    if (fuera[j.uid] || !listos) continue;
    const at = hora(j);
    if (!at) continue;
    if (etapa === "arranque") {
      if (j.t === "arranca") escribe(at, 1);
      continue;
    }
    if (j.t === "cierra") {
      if (j.e === etapa && Number(j.r) === r && (etapa !== "votar" || Number(j.m) === m) && (completa || at >= plazo)) avanza(at);
      continue;
    }
    if (etapa === "escribir" && j.t === "meme" && Number(j.r) === r) {
      const ext = MZ_PLANTILLAS[j.p] ? null : externoMemazo(j, fuente);
      if (!ext && !ofertasMemazo(sem, r, asiento[j.uid]).includes(j.p)) continue;
      const x = textosMemazo(j.p, j.x, ext && ext.c.length);
      if (!x) continue;
      envios[j.uid] = ext ? { p: j.p, x, ...ext } : { p: j.p, x };
      mira(at);
    } else if (etapa === "votar" && j.t === "nota" && Number(j.r) === r && Number(j.m) === m) {
      const v = Math.floor(Number(j.v));
      const mm = memes[m];
      if (!(v >= 1 && v <= 5) || j.uid === mm.uid || j.uid in mm.notas) continue;
      mm.notas[j.uid] = v;
      mira(at);
    }
  }
  if (listos && ganador === null && etapa === "arranque" && activos().length < 2 && js.length >= 2) { ganador = activos()[0] || ""; motivo = "abandono"; }
  const fin = ganador !== null;
  return {
    fase: !listos ? "espera" : fin ? "fin" : "jugando", turno: "",
    etapa: fin ? "fin" : etapa, r, m, desde, plazo, completa, rondas, tiempo, fuente,
    debe: fin ? [] : falta(), listosYa: etapa === "escribir" ? Object.keys(envios) : [],
    memes: etapa === "votar" || fin ? memes : [], total: memes.length,
    historial, puntos, fuegos, tomates, fuera, cierre, ganador, motivo
  };
}

/* ---------- Mario Kart Wii (+ Retro Rewind) ----------
   El juego compilado a WebAssembly (`juegos/mkw/`, ver su CLAUDE.md), en un iframe. Sin el Wi-Fi del juego (el dueño,
   2026-10-19: «no te conectes a Retro WFC»): cada navegador corre la MISMA carrera (la "carrera sincronizada": los
   botones de todos en cada cuadro, por una malla WebRTC abierta DENTRO del marco; el buzón de Firebase,
   `vivo/<pid>/rtc`, solo presenta), con los humanos como jugadores de verdad y la CPU completando los 12 lugares.
   Dentro del juego, el anfitrión arma la copa con el selector de la página y cada uno elige personaje y vehículo con
   las pantallas del juego (juegos/mkw/web/navegador/sala-carrera.mjs). Al registro va solo el vestíbulo:
   - `{t:"ajuste", uid, k:"estilo", v}`: el anfitrión elige el modo de la sala (MKW_MODOS): "copa" = N carreras con
     puntos (`{k:"carreras"}`: MKW_CARRERAS; las pistas las elige el anfitrión en el juego), "playlist" = una cola de
     N pistas sorteadas. (El "wfc" de antes —Retro WFC tal cual— ya no existe: una sala vieja con él pasa a copa.)
   - `{t:"ajuste", uid, k:"cpu", v}`: ya no se ofrece (la CPU de relleno siempre completa los 12).
   - `{t:"ajuste", uid, k:"nivel", v}` (M20): el nivel de la CPU que completa los 12 (MKW_NIVEL), aparte de la
     cilindrada; "maximo" por omisión.
   - `{t:"ajuste", uid, k:"relevo", v}` (§236): el anfitrión elige host o cloudflare en el vestíbulo («oracle», de antes de §266, = host).
     Las jugadas viejas true y false significan cloudflare y host.
   - `{t:"anfitrion", uid, a}`: el anfitrión le pasa el puesto a otro (solo en el vestíbulo: el servidor del juego
     vive en su pestaña).
   - `{t:"empieza", uid, sincro}`: el anfitrión abre las carreras: los que están al apretar (hasta 12, en este orden: `sincro`) cargan el
     juego y corren la copa juntos.
   - `{t:"ajuste", uid, k:"cc", v}`: la cilindrada de la copa y de la playlist (MKW_CC; "azar" = la de Retro Rewind).
   - `{t:"vuelve", uid, tabla?}`: el anfitrión las cierra y todos vuelven al vestíbulo. Al terminar una copa o una
     playlist la manda el marco del anfitrión con la tabla final ([{nombre, puntos}], `mkwTabla`), que el vestíbulo
     muestra como «la última».
   La cola de la playlist la sortea cada navegador igual (`mkwPlaylist(pid, ronda, n)`): nadie la escribe.
   - `{t:"abandona", uid}`: se va. Si era el anfitrión, el puesto pasa al siguiente que queda y la copa sigue con él
     (no hay servidor: su kart sigue sin nadie y el nuevo anfitrión lleva la sala del juego).
   - `{t:"echa", uid, a}` (§87): el anfitrión saca a `a` de la sala, en el vestíbulo o con la copa andando. `votacion`
     la convierte en su `abandona` (expulsado, echado) solo si `uid` es el anfitrión en ese momento. Además la
     votación para echar de todos los juegos (`{t:"voto"}`, ⏏): en Mario Kart se ofrece con 3 o más pilotos (con 2,
     votar sería echar solo: eso es del anfitrión).
   - `{t:"suma", uid}` (§110): quien entra con la copa andando se suma a ella (se escribe solo, desde su página): va al
     final de `sincro` (hasta 12) y su juego corre desde la carrera siguiente que alcance a cargar (el marco: la sala del
     juego, juegos/mkw/web/navegador/sala-carrera.mjs). `sincroBase` = cuántos había al empezar (los demás llegaron
     después). Una sala de antes de §110 no tiene `suma`: el que llegaba esperaba a la tanda siguiente.
   Cada jugador tiene su NODO: 2 + su orden de llegada a
   la sala, fijo aunque otros se vayan. El juego no le dice a la página quién ganó: la sala no clasifica.
   La sala termina cuando ya no queda nadie. */
export const MKW_CPU = { ninguna: "Sin CPU", facil: "CPU fácil", normal: "CPU normal", dificil: "CPU difícil" };
const mkwCpu = v => tiene(MKW_CPU, v) ? v : "normal";
/* Los dos modos de una sala y las carreras de una copa */
export const MKW_MODOS = { copa: "Modo copa", playlist: "Modo playlist" };
export const MKW_CARRERAS = [2, 4, 8, 12];
const mkwEstilo = v => tiene(MKW_MODOS, v) ? v : "copa";
const mkwCarrerasDe = v => MKW_CARRERAS.includes(Number(v)) ? Number(v) : 4;
/* La cilindrada de la copa y de la playlist ("azar": cada carrera la suya, como Retro Rewind: 10 % 200cc, 65 % 150cc,
   25 % espejo, sorteada con la semilla de la tanda). La clave "c100" es la cilindrada 100cc del juego, que Retro
   Rewind corre como 200cc fuera de las salas mundiales (Pulsar, Is200cc; medido con el juego en §84): por eso se
   llama 200cc. La clave se queda igual: las salas guardadas y el marco la usan. El orden es el de los botones, de menos a
   más (el dueño): 150cc, espejo (la misma velocidad, la pista dada vuelta), 200cc y al azar (la mezcla) al final. */
export const MKW_CC = { c150: "150cc", espejo: "Espejo", c100: "200cc", azar: "Al azar" };
const mkwCcDe = v => tiene(MKW_CC, v) ? v : "c150";
/* El nivel de la CPU que completa los 12 lugares (M20, el dueño: «un ajuste propio de la sala, que elige el anfitrión
   aparte de la cilindrada, con máximo por omisión»). En las carreras VS del juego la cilindrada y el nivel de la CPU
   son dos ajustes separados (solo el Grand Prix los ata). Las claves son las que entiende el marco (`&cpu=`,
   juegos/mkw/web/navegador/mkw.mjs): "maximo" = todo al tope; los otros, más duros que los del juego (bitácora §96).
   El orden es el de los botones, de menos a más, como la cilindrada. M23 (el dueño): dos más arriba, injustos a
   propósito: "intenso" = el Hard AI de Retro Rewind (siempre al tope de velocidad) e "imposible" = además, solo las
   CPU, más tope, más velocidad base y más aceleración que cualquier kart (juegos/mkw: dificultad-cpu.mjs, §99). */
export const MKW_NIVEL = { facil: "Fácil", normal: "Normal", dificil: "Difícil", maximo: "Máximo", intenso: "Intenso", imposible: "Imposible" };
const mkwNivelDe = v => tiene(MKW_NIVEL, v) ? v : "maximo";
/* La tabla final que manda el marco: hasta 12 filas {nombre (≤ 20 letras), puntos (entero 0..9999)}; lo demás se tira */
export function mkwTabla(t) {
  if (!Array.isArray(t)) return null;
  const r = [];
  for (const f of t.slice(0, 12)) {
    if (!f || typeof f.nombre !== "string") continue;
    const puntos = Math.round(Number(f.puntos));
    if (!Number.isFinite(puntos) || puntos < 0 || puntos > 9999) continue;
    r.push({ nombre: f.nombre.slice(0, 20), puntos });
  }
  return r.length ? r : null;
}
/* La carrera sincronizada (cada navegador corre la misma carrera con los botones de todos): cada humano es un jugador
   "local" del juego. Hay 4 puertos de mando de GameCube; del 5.º al 12.º manejan con los mandos "virtuales" del juego
   (los que usan la CPU y los rivales en línea), así caben los 12 de Mario Kart en línea. */
export const MKW_SINCRO_MAX = 12;
export const MKW_COPAS = 79;            // copas de carrera de Retro Rewind (las de arenas no cuentan)
/* La semilla y las 4 pistas de una tanda: salen de la sala y del número de tanda, así cada navegador calcula lo mismo
   sin que nadie lo escriba. */
/* La cola de la playlist: n pistas distintas, sorteadas con la sala y la tanda (igual en cada navegador) */
export function mkwPlaylist(pid, ronda, n) {
  let h = 2166136261;
  for (const c of `lista|${pid}|${ronda}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let x = (h >>> 0) || 1;
  const azar = m => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x % m; };
  const pistas = [], vistas = new Set();
  while (pistas.length < Math.min(n, MKW_COPAS * 4)) {
    const copa = azar(MKW_COPAS), fila = azar(4), k = copa * 4 + fila;
    if (vistas.has(k)) continue;
    vistas.add(k); pistas.push({ copa, fila });
  }
  return pistas;
}
export function mkwCarrera(pid, ronda) {
  let h = 2166136261;
  for (const c of `${pid}|${ronda}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let x = (h >>> 0) || 1;
  const azar = n => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x % n; };
  const semilla = (h >>> 0) || 1, pistas = [], vistas = new Set();
  while (pistas.length < 4) {
    const copa = azar(MKW_COPAS), fila = azar(4), k = copa * 4 + fila;
    if (vistas.has(k)) continue;
    vistas.add(k); pistas.push({ copa, fila });
  }
  return { semilla, pistas };
}

export function redMkw(p, js = jugadoresDe(p)) {
  const ids = new Set(js.map(j => j.uid));
  const fuera = {}, hist = [];
  // (una sala sin `cpu` es de las nuevas: sin CPU de relleno)
  let fase = "vestibulo", ronda = 0, cpu = p && p.cpu !== undefined ? mkwCpu(p.cpu) : "ninguna", sincro = null, sincroBase = 0;
  let estilo = mkwEstilo(p && p.estilo), carreras = mkwCarrerasDe(p && p.carreras), cc = mkwCcDe(p && p.cc), ultimaTabla = null;
  let nivel = mkwNivelDe(p && p.nivel), conexion = "host";
  let red = "lockstep";   // §275b: el modo de red de la carrera («lockstep» de siempre o «estado» = «Cada uno su kart»)
  let anfitrion = ids.has(p && p.anfitrion) ? p.anfitrion : ((js[0] || {}).uid || "");
  const presentes = () => js.filter(j => !fuera[j.uid]);
  for (const j of jugadasDe(p)) {
    if (!j || !ids.has(j.uid) || fuera[j.uid]) continue;
    if (j.t === "abandona") {
      fuera[j.uid] = true; hist.push(j.echado ? { e: "echado", uid: j.uid, por: (j.por || [])[0] || "" }
        : j.expulsado ? { e: "expulsado", uid: j.uid } : { e: "sale", uid: j.uid });
      if (j.uid === anfitrion) {
        anfitrion = (presentes()[0] || {}).uid || "";
        // (la carrera sincronizada no tiene servidor: siguen, con el nuevo llevando la sala del juego)
      }
      continue;
    }
    const esAnf = j.uid === anfitrion;
    if (j.t === "ajuste" && esAnf && j.k === "cpu") { cpu = mkwCpu(j.v); continue; }
    if (j.t === "ajuste" && esAnf && j.k === "estilo" && fase === "vestibulo") { estilo = mkwEstilo(j.v); continue; }
    if (j.t === "ajuste" && esAnf && j.k === "carreras" && fase === "vestibulo") { carreras = mkwCarrerasDe(j.v); continue; }
    if (j.t === "ajuste" && esAnf && j.k === "cc" && fase === "vestibulo") { cc = mkwCcDe(j.v); continue; }
    if (j.t === "ajuste" && esAnf && j.k === "nivel" && fase === "vestibulo") { nivel = mkwNivelDe(j.v); continue; }
    if (j.t === "ajuste" && esAnf && j.k === "red" && fase === "vestibulo") { red = j.v === "estado" ? "estado" : "lockstep"; continue; }
    if (j.t === "ajuste" && esAnf && j.k === "relevo" && fase === "vestibulo") {
      if (j.v === true || j.v === "cloudflare") conexion = "cloudflare";
      else if (j.v === false || j.v === "host" || j.v === "oracle") conexion = "host";   // §266: sin Oracle
      continue;
    }
    if (j.t === "anfitrion" && esAnf && fase === "vestibulo" && ids.has(j.a) && !fuera[j.a]) { anfitrion = j.a; hist.push({ e: "anfitrion", a: j.a }); continue; }
    /* §99 (H2): con la copa andando, el anfitrión desapareció del buzón (se le cortó internet o se le cerró Chrome sin
       escribir «abandona»): las páginas de los demás eligen al mismo reemplazo —el primero de la copa que sigue
       presente— y ese escribe {t:"toma", de: el que reemplaza}. Vale solo si `de` es el anfitrión de ese momento (una
       toma vieja, de antes de otro cambio, no hace nada) y quien toma corre en la copa. */
    if (j.t === "toma" && fase === "jugando" && !esAnf && j.de === anfitrion && sincro && sincro.includes(j.uid)) {
      anfitrion = j.uid; hist.push({ e: "toma", a: j.uid, de: j.de }); continue;
    }
    if (j.t === "empieza" && esAnf && fase === "vestibulo") {
      fase = "jugando"; ronda++;
      // la carrera sincronizada, con los que están ahora (hasta 12), en este orden (mando 1, 2, 3…)
      const ps = presentes();
      /* §110: los que estaban AL APRETAR (la jugada los trae: `sincro`). El registro se vuelve a leer con los jugadores
         de AHORA, así que sin esa lista quien entraba con la copa andando aparecía en la largada: la lista cambiaba, la
         dirección de cada marco también y el juego de TODOS se recargaba a mitad de copa. Una jugada de antes (sin
         lista): como antes, todos los presentes. */
      const alApretar = Array.isArray(j.sincro) ? new Set(j.sincro.filter(u => typeof u === "string")) : null;
      sincro = ps.filter(x => !alApretar || alApretar.has(x.uid)).slice(0, MKW_SINCRO_MAX).map(x => x.uid);
      if (!sincro.length) sincro = ps.slice(0, 1).map(x => x.uid);   // (una lista rara: al menos el anfitrión)
      sincroBase = sincro.length;
      hist.push({ e: "ronda", n: ronda, anf: anfitrion, cpu, estilo, cc, nivel, jugadores: ps.length, sincro: !!sincro });
      continue;
    }
    // §110: llegó con la copa andando y se suma (él mismo; una vez; hasta 12)
    if (j.t === "suma" && fase === "jugando" && sincro && !sincro.includes(j.uid) && sincro.length < MKW_SINCRO_MAX) {
      sincro = [...sincro, j.uid]; hist.push({ e: "suma", uid: j.uid, n: ronda }); continue;
    }
    if (j.t === "vuelve" && esAnf && fase === "jugando") {
      fase = "vestibulo";
      const tabla = estilo !== "wfc" ? mkwTabla(j.tabla) : null;
      if (tabla) ultimaTabla = { n: ronda, estilo, tabla };
      hist.push(tabla ? { e: "vuelve", n: ronda, tabla } : { e: "vuelve", n: ronda });
      continue;
    }
  }
  const nodos = {};
  js.forEach((j, i) => { nodos[j.uid] = 2 + i; });
  const quedan = presentes().length;
  return {
    fase: quedan ? fase : "fin", turno: "", anfitrion, cpu, estilo, carreras, cc, nivel, conexion, relevo: conexion === "cloudflare", red,
    ultimaTabla, ronda, nodos, fuera, hist: hist.slice(-40),
    sincro: fase === "jugando" ? sincro : null, sincroBase: fase === "jugando" ? sincroBase : 0,
    ganador: "", motivo: quedan ? "" : "abandono"
  };
}

/* ============================================================
   Pool 8 — billar americano a ocho bolas, 1 contra 1 o 2 contra 2

   Es un juego por turnos que se juega con física: cada tiro es UNA
   jugada del registro, `{t:"tiro", uid, dx, dy, f, a, b, px?, py?, c?}`,
   y las dos máquinas simulan la misma mesa a partir de ella. Para que
   salga igual en las dos hay tres reglas que no se rompen:

   - **Paso fijo** (`PL.DT`) y nada de `Math.random` ni de tiempo real: la
     entrada es el registro y nada más.
   - **Solo + − × ÷ y sqrt** en la simulación. `sqrt` está definida por
     IEEE-754 al bit; `sin`, `cos` o `pow` no lo están y cada navegador
     puede redondear distinto, y en un billar un error de un bit en el
     primer choque es un desastre al décimo. Por eso la dirección viaja
     como vector `(dx, dy)` y no como ángulo.
   - **La orientación de las bolas no es física**: solo se pinta (pool.js
     la integra a su manera), así que puede usar trigonometría.

   Unidades: milímetros y segundos, eje `y` hacia arriba. La mesa es la
   de nueve pies (2540 × 1270 de nariz a nariz de banda) y la bola es la
   de 57,15 mm. La física es la de un billar de verdad, no un «bola rebota
   y ya»: cada bola lleva su velocidad angular `(wx, wy, wz)`, así que el
   punto de golpe de la blanca (arriba/abajo = efecto de seguir o de
   retroceso, a los lados = efecto lateral) cambia lo que pasa después
   porque el roce con el paño la hace deslizar y luego rodar (Alciatore):
   la blanca que golpea con backspin retrocede tras el choque, con
   topspin sigue de largo, y con efecto lateral cambia el ángulo en banda
   y «arrastra» un poco a la bola que toca (throw).

   Las reglas son las tradicionales de bola 8: rotura (cuatro bolas a
   banda o una embolsada), mesa abierta hasta la primera bola embolsada
   que asigna lisas (1–7) o rayadas (9–15), primer contacto con bola
   propia, banda tras el contacto, bola blanca en mano tras una falta
   (tras una blanca en la rotura, detrás de la línea de cabecera), y la
   8 al final cantando tronera: embolsarla antes de tiempo, en otra
   tronera o con falta es perder. Con cupo 4 se juega por parejas: los
   equipos alternan turno y dentro de cada equipo se alternan quienes
   tiran.
   ============================================================ */

export const PL = {
  L: 2540, W: 1270, R: 28.575,
  DT: 1 / 600,                 // paso fijo de la simulación (s)
  G: 9810,                     // mm/s²
  MU_DESL: 0.2,                // fricción bola–paño mientras desliza
  MU_RODAR: 0.011,             // resistencia al rodar
  A_PIVOTE: 40,                // cuánto se frena el efecto lateral (rad/s²)
  E_BOLA: 0.96, MU_BOLA: 0.05, // choque bola–bola: rebote y roce (el «throw»)
  E_BANDA: 0.92, MU_BANDA: 0.16,
  E_JAULA: 0.55, R_JAULA: 5,   // las puntas de las bandas junto a cada tronera
  V_MAX: 8200,                 // mm/s con la fuerza al máximo
  GC: 86, GS: 70,              // hueco de las troneras de esquina y de lado
  MAX_PASOS: 600 * 45          // red de seguridad: ningún tiro dura más de 45 s
};

/* Los seis bolsillos: 0 abajo-izquierda, 1 abajo-centro, 2 abajo-derecha,
   3 arriba-izquierda, 4 arriba-centro, 5 arriba-derecha. `r` es hasta
   dónde, desde el centro del bolsillo, el centro de la bola cae. */
export const PL_BOLSILLOS = [
  { x: 0, y: 0, r: 74 }, { x: PL.L / 2, y: 0, r: 60 }, { x: PL.L, y: 0, r: 74 },
  { x: 0, y: PL.W, r: 74 }, { x: PL.L / 2, y: PL.W, r: 60 }, { x: PL.L, y: PL.W, r: 74 }
];
/* Las doce puntas de banda que enmarcan las troneras: una bola que roza
   la entrada rebota en ellas, que es lo que hace que se «bailen» o salgan. */
export const PL_JAULAS = [
  { x: PL.GC, y: 0 }, { x: PL.L / 2 - PL.GS, y: 0 }, { x: PL.L / 2 + PL.GS, y: 0 }, { x: PL.L - PL.GC, y: 0 },
  { x: PL.GC, y: PL.W }, { x: PL.L / 2 - PL.GS, y: PL.W }, { x: PL.L / 2 + PL.GS, y: PL.W }, { x: PL.L - PL.GC, y: PL.W },
  { x: 0, y: PL.GC }, { x: 0, y: PL.W - PL.GC }, { x: PL.L, y: PL.GC }, { x: PL.L, y: PL.W - PL.GC }
];

export const PL_FORMATOS = { 1: "1 contra 1", 2: "2 contra 2" };
export const PL_GUIAS = { 1: "Con línea guía", 0: "Sin línea guía" };
export const PL_FALTAS = {
  "sin-contacto": "no tocó ninguna bola",
  equivocada: "tocó primero una bola que no era la suya",
  "sin-banda": "ninguna bola tocó banda tras el golpe",
  blanca: "metió la blanca",
  rotura: "rotura ilegal: menos de cuatro bolas a banda y ninguna embolsada"
};

/* lisas 1–7 → «s», la 8 → «n», rayadas 9–15 → «r», la blanca → «c». */
export const plGrupo = id => (id === 0 ? "c" : id === 8 ? "n" : id < 8 ? "s" : "r");
const PL_PUNTO_PIE = { x: PL.L * 0.75, y: PL.W / 2 };       // donde va la bola 1 del triángulo
const PL_PUNTO_CABEZA = { x: PL.L / 4, y: PL.W / 2 };       // donde empieza la blanca

/* El triángulo: la 8 en el centro de la tercera fila, una lisa y una
   rayada en las esquinas de atrás, el resto al azar de la semilla. */
export function plNueva(semilla) {
  const { R } = PL;
  const r = rng(semilla);
  const b = [];
  for (let i = 0; i < 16; i++) b.push({ id: i, x: 0, y: 0, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, en: true });
  const fila = R * Math.sqrt(3) + 0.02, sep = 2 * R + 0.02;
  const huecos = [];
  for (let f = 0; f < 5; f++) for (let i = 0; i <= f; i++) huecos.push({ x: PL_PUNTO_PIE.x + f * fila, y: PL_PUNTO_PIE.y + (i - f / 2) * sep });
  const lisas = mezcla([1, 2, 3, 4, 5, 6, 7], r), rayadas = mezcla([9, 10, 11, 12, 13, 14, 15], r);
  const esq = r() < 0.5 ? [lisas.pop(), rayadas.pop()] : [rayadas.pop(), lisas.pop()];
  const resto = mezcla(lisas.concat(rayadas), r);
  const orden = new Array(15);
  orden[4] = 8; orden[10] = esq[0]; orden[14] = esq[1];
  let k = 0;
  for (let i = 0; i < 15; i++) if (orden[i] === undefined) orden[i] = resto[k++];
  huecos.forEach((h, i) => { const q = b[orden[i]]; q.x = h.x; q.y = h.y; });
  b[0].x = PL_PUNTO_CABEZA.x; b[0].y = PL_PUNTO_CABEZA.y;
  return { b };
}

export function plClona(m) { return { b: m.b.map(q => ({ ...q })) }; }

export function plReposo(m) {
  for (const q of m.b) { q.vx = 0; q.vy = 0; q.wx = 0; q.wy = 0; q.wz = 0; }
}

/* ¿Queda alguna bola en movimiento? */
export function plMueve(m) {
  for (const q of m.b) if (q.en && (q.vx !== 0 || q.vy !== 0 || q.wx !== 0 || q.wy !== 0)) return true;
  return false;
}

/* El golpe del taco. `f` es la fuerza (0–1), `a` el desplazamiento
   lateral del punto de contacto y `b` el vertical, los dos en −1…1 sobre
   un disco que llega a 0,55 del radio (más allá la bola se «escupe»).
   Con `b ≈ 0,73` la blanca sale rodando justo, sin deslizar. */
export function plGolpe(m, t) {
  const { R, V_MAX } = PL;
  const c = m.b[0];
  const v0 = Math.max(150, t.f * V_MAX);
  const a = (t.a || 0) * 0.55, b = (t.b || 0) * 0.55;
  // La bola se desvía un pelo del lado contrario al de la tiza («squirt»).
  const sq = 0.03 * a;
  let dx = t.dx - sq * t.dy, dy = t.dy + sq * t.dx;
  const n = Math.sqrt(dx * dx + dy * dy);
  dx /= n; dy /= n;
  c.vx = dx * v0; c.vy = dy * v0;
  const k = 5 * v0 * b / (2 * R);
  c.wx = -dy * k; c.wy = dx * k;
  c.wz = 5 * v0 * a / (2 * R);
}

/* Un paso de la simulación. Devuelve false si todo está quieto. `ev` se
   avisa de lo que pasa (para las reglas, y para el sonido en pantalla):
   ev("bola", i, j, velocidad), ev("banda", i, velocidad),
   ev("tronera", i, bolsillo). */
export function plPaso(m, ev) {
  const { L, W, R, DT, G, MU_DESL, MU_RODAR, A_PIVOTE, E_BOLA, MU_BOLA, E_BANDA, MU_BANDA, E_JAULA, R_JAULA, GC, GS } = PL;
  const bs = m.b;
  let mov = false;
  for (let i = 0; i < 16; i++) {
    const b = bs[i];
    if (!b.en) continue;
    if (b.vx === 0 && b.vy === 0 && b.wx === 0 && b.wy === 0) { b.wz = 0; continue; }
    mov = true;
    let vx = b.vx, vy = b.vy, wx = b.wx, wy = b.wy, t = DT;
    // Velocidad del punto de la bola que toca el paño: si no es cero, desliza.
    const ux = vx - R * wy, uy = vy + R * wx;
    const us = Math.sqrt(ux * ux + uy * uy);
    if (us > 4) {
      const ts = us / (3.5 * MU_DESL * G);       // lo que tarda en dejar de deslizar
      const t1 = ts < t ? ts : t;
      const k = MU_DESL * G * t1 / us;
      vx -= ux * k; vy -= uy * k;
      const ka = 5 * MU_DESL * G * t1 / (2 * R * us);
      wx -= uy * ka; wy += ux * ka;
      t -= t1;
    }
    if (t > 0) {
      // Rodando sin deslizar: solo la resistencia del paño.
      const s = Math.sqrt(vx * vx + vy * vy), ns = s - MU_RODAR * G * t;
      if (s < 6 || ns <= 0) { vx = 0; vy = 0; wx = 0; wy = 0; }
      else { const f = ns / s; vx *= f; vy *= f; wy = vx / R; wx = -vy / R; }
    }
    b.vx = vx; b.vy = vy; b.wx = wx; b.wy = wy;
    if (b.wz !== 0) { const d = A_PIVOTE * DT; b.wz = b.wz > d ? b.wz - d : b.wz < -d ? b.wz + d : 0; }
    b.x += vx * DT; b.y += vy * DT;
  }
  if (!mov) return false;

  // Choques entre bolas (tres pasadas: en la rotura una bola toca a varias).
  // Solo se miran los pares en los que alguna se mueve: una bola quieta no
  // empuja a otra quieta, y así un tiro con la mesa casi parada cuesta poco.
  const D = 2 * R, D2 = D * D;
  const mv = [];
  for (let i = 0; i < 16; i++) mv.push(bs[i].en && (bs[i].vx !== 0 || bs[i].vy !== 0));
  for (let pas = 0; pas < 3; pas++) {
    let toco = false;
    for (let i = 0; i < 15; i++) {
      const a = bs[i];
      if (!a.en) continue;
      for (let j = i + 1; j < 16; j++) {
        const c = bs[j];
        if (!c.en || !(mv[i] || mv[j])) continue;
        const dx = c.x - a.x, dy = c.y - a.y, d2 = dx * dx + dy * dy;
        if (d2 >= D2) continue;
        toco = true;
        const d = Math.sqrt(d2) || 1e-9, nx = dx / d, ny = dy / d;
        const sol = (D - d) / 2;
        a.x -= nx * sol; a.y -= ny * sol; c.x += nx * sol; c.y += ny * sol;
        const vn = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny;
        if (vn <= 0) continue;
        const jn = (1 + E_BOLA) * vn / 2;
        a.vx -= jn * nx; a.vy -= jn * ny; c.vx += jn * nx; c.vy += jn * ny;
        // Roce entre las dos bolas: arrastra la tangente y se lleva efecto lateral.
        const tx = -ny, ty = nx;
        const s = (a.vx - c.vx) * tx + (a.vy - c.vy) * ty + R * (a.wz + c.wz);
        let jt = Math.abs(s) / 7;
        const lim = MU_BOLA * jn;
        if (jt > lim) jt = lim;
        if (s > 0) jt = -jt;
        a.vx += jt * tx; a.vy += jt * ty; c.vx -= jt * tx; c.vy -= jt * ty;
        a.wz += jt * 2.5 / R; c.wz += jt * 2.5 / R;
        mv[i] = true; mv[j] = true;
        if (ev) ev("bola", i, j, vn);
      }
    }
    if (!toco) break;
  }

  const banda = (b, nx, ny) => {
    const vn = b.vx * nx + b.vy * ny;
    if (vn >= 0) return;
    let e = 0.92 - (-vn) * 1.2e-5;
    if (e < 0.62) e = 0.62;
    if (e > E_BANDA) e = E_BANDA;
    const jn = -(1 + e) * vn;
    const tx = -ny, ty = nx;
    const st = b.vx * tx + b.vy * ty - R * b.wz;
    b.vx += jn * nx; b.vy += jn * ny;
    let jt = Math.abs(st) / 3.5;
    const lim = MU_BANDA * jn;
    if (jt > lim) jt = lim;
    if (st > 0) jt = -jt;
    b.vx += jt * tx; b.vy += jt * ty;
    b.wz -= jt * 2.5 / R;
    if (ev) ev("banda", b.id, -vn);
  };
  const medio = L / 2, RJ = R + R_JAULA, RJ2 = RJ * RJ;
  for (let i = 0; i < 16; i++) {
    const b = bs[i];
    if (!b.en || (b.vx === 0 && b.vy === 0)) continue;
    if (b.x < R) { if (b.y >= GC && b.y <= W - GC) { b.x = R; banda(b, 1, 0); } }
    else if (b.x > L - R) { if (b.y >= GC && b.y <= W - GC) { b.x = L - R; banda(b, -1, 0); } }
    if (b.y < R) { if ((b.x >= GC && b.x <= medio - GS) || (b.x >= medio + GS && b.x <= L - GC)) { b.y = R; banda(b, 0, 1); } }
    else if (b.y > W - R) { if ((b.x >= GC && b.x <= medio - GS) || (b.x >= medio + GS && b.x <= L - GC)) { b.y = W - R; banda(b, 0, -1); } }
    for (let k = 0; k < 12; k++) {
      const q = PL_JAULAS[k];
      const dx = b.x - q.x, dy = b.y - q.y, d2 = dx * dx + dy * dy;
      if (d2 >= RJ2) continue;
      const d = Math.sqrt(d2) || 1e-9, nx = dx / d, ny = dy / d;
      b.x = q.x + nx * RJ; b.y = q.y + ny * RJ;
      const vn = b.vx * nx + b.vy * ny;
      if (vn < 0) {
        const jn = -(1 + E_JAULA) * vn;
        b.vx += jn * nx; b.vy += jn * ny;
        if (ev) ev("banda", b.id, -vn);
      }
    }
  }

  // Troneras.
  for (let i = 0; i < 16; i++) {
    const b = bs[i];
    if (!b.en) continue;
    let cae = -1;
    for (let k = 0; k < 6; k++) {
      const q = PL_BOLSILLOS[k], dx = b.x - q.x, dy = b.y - q.y;
      if (dx * dx + dy * dy < q.r * q.r) { cae = k; break; }
    }
    if (cae < 0 && (b.x < -R || b.x > L + R || b.y < -R || b.y > W + R)) {
      // Red de seguridad: una bola que se escapa de la mesa cae en la tronera más cercana.
      let mejor = 1e18;
      for (let k = 0; k < 6; k++) {
        const q = PL_BOLSILLOS[k], dx = b.x - q.x, dy = b.y - q.y, d2 = dx * dx + dy * dy;
        if (d2 < mejor) { mejor = d2; cae = k; }
      }
    }
    if (cae >= 0) {
      b.en = false; b.vx = 0; b.vy = 0; b.wx = 0; b.wy = 0; b.wz = 0;
      if (ev) ev("tronera", i, cae);
    }
  }
  return true;
}

/* Un tiro entero: el golpe y todos los pasos hasta que todo se detiene.
   Devuelve lo que las reglas necesitan saber: la primera bola que tocó la
   blanca, si alguna bola tocó banda después, qué bolas llegaron a banda y
   qué bolas cayeron (en orden y en qué tronera). `aviso` recibe cada
   evento con el número de paso, para el sonido y la repetición. */
export function plSimula(m, t, aviso) {
  const r = { primero: 0, banda: false, bolasBanda: [], emb: [], pasos: 0 };
  const ev = (k, a, b, c) => {
    if (k === "bola") { if (!r.primero && (a === 0 || b === 0)) r.primero = a === 0 ? b : a; }
    else if (k === "banda") { if (r.primero) r.banda = true; if (a !== 0 && r.bolasBanda.indexOf(a) < 0) r.bolasBanda.push(a); }
    else if (k === "tronera") r.emb.push({ id: a, p: b });
    if (aviso) aviso(k, a, b, c, r.pasos);
  };
  plGolpe(m, t);
  while (r.pasos < PL.MAX_PASOS && plPaso(m, ev)) r.pasos++;
  if (r.pasos >= PL.MAX_PASOS) plReposo(m);
  return r;
}

/* ¿Se puede dejar la blanca en (x, y)? Dentro de la mesa, lejos de las
   demás bolas y de las troneras y, tras una blanca en la rotura, detrás de
   la línea de cabecera. */
export function plColocaOk(m, x, y, modo) {
  const { L, W, R } = PL;
  if (!(x >= R + 1 && x <= L - R - 1 && y >= R + 1 && y <= W - R - 1)) return false;
  if (modo === "cabecera" && x > L / 4) return false;
  const D = 2 * R + 0.5;
  for (const q of m.b) {
    if (q.id === 0 || !q.en) continue;
    const dx = q.x - x, dy = q.y - y;
    if (dx * dx + dy * dy < D * D) return false;
  }
  for (const p of PL_BOLSILLOS) {
    const dx = p.x - x, dy = p.y - y, rr = p.r + R * 0.5;
    if (dx * dx + dy * dy < rr * rr) return false;
  }
  return true;
}

/* Cuántas bolas de un grupo siguen en la mesa. */
export function plQuedan(m, g) {
  let n = 0;
  for (const q of m.b) if (q.en && q.id !== 0 && plGrupo(q.id) === g) n++;
  return n;
}

/* La 8 vuelve a su sitio tras embolsarse en la rotura: el punto del pie
   o, si está ocupado, el más cercano libre sobre la línea central. */
function plRepone8(m) {
  const { R } = PL, b = m.b[8];
  const libre = (x, y) => {
    for (const q of m.b) {
      if (q.id === 8 || !q.en) continue;
      const dx = q.x - x, dy = q.y - y;
      if (dx * dx + dy * dy < (2 * R + 0.1) * (2 * R + 0.1)) return false;
    }
    return true;
  };
  for (let k = 0; k < 40; k++) {
    const x = PL_PUNTO_PIE.x + (k % 2 ? -1 : 1) * Math.floor((k + 1) / 2) * (2 * R + 1);
    if (libre(x, PL_PUNTO_PIE.y)) { b.x = x; b.y = PL_PUNTO_PIE.y; break; }
  }
  b.en = true; b.vx = 0; b.vy = 0; b.wx = 0; b.wy = 0; b.wz = 0;
}

/* ---------- equipos ----------
   Con cupo 4 el anfitrión (asiento 0) juega con el asiento `pareja`
   (1, 2 o 3: quien entró en esa posición); los otros dos son el otro
   equipo. Con cupo 2 cada uno es su propio equipo. */
export const plCupo = p => (Number(p && p.cupo) >= 3 ? 4 : 2);
export function plEquipos(p, js = jugadoresDe(p)) {
  const dos = plCupo(p) === 4;
  const u = js.map(j => j.uid);
  let a, b;
  if (dos) {
    const par = Math.max(1, Math.min(3, Math.floor(Number(p && p.pareja)) || 1));
    a = [u[0], u[par]];
    b = u.filter((x, i) => i !== 0 && i !== par);
  } else { a = [u[0]]; b = [u[1]]; }
  a = a.filter(Boolean); b = b.filter(Boolean);
  const de = {};
  for (const x of a) de[x] = "a";
  for (const x of b) de[x] = "b";
  return { dos, a, b, de };
}
/* Para `ganoEn`: el equipo de cada uno. */
export const equiposPool = p => plEquipos(p).de;

function plInicial(p, eq) {
  return {
    mesa: plNueva(Number(p.semilla) || 1),
    t: (Number(p.semilla) || 0) % 2, ptr: [0, 0], grupos: [null, null], abierta: true,
    mano: "cabecera", movs: 0, fuera: {}, hist: [], ganador: null, motivo: "", ultima: null
  };
}
const plActivos = (S, eq, t) => (t === 0 ? eq.a : eq.b).filter(u => !S.fuera[u]);
export function plTira(S, eq) {
  const m = plActivos(S, eq, S.t);
  return m.length ? m[S.ptr[S.t] % m.length] : "";
}
const plGanaEq = (eq, t) => (eq.dos ? "eq:" + (t === 0 ? "a" : "b") : ((t === 0 ? eq.a : eq.b)[0] || ""));

function plAplica(S, j, eq) {
  if (S.ganador !== null) return S;
  if (j.t === "abandona") {
    if (!(j.uid in eq.de) || S.fuera[j.uid]) return S;
    const N = { ...S, fuera: { ...S.fuera, [j.uid]: true } };
    const t = eq.de[j.uid] === "a" ? 0 : 1;
    if (!plActivos(N, eq, t).length) { N.ganador = plGanaEq(eq, 1 - t); N.motivo = "abandono"; }
    return N;
  }
  if (j.t !== "tiro" || j.uid !== plTira(S, eq)) return S;
  let dx = +j.dx, dy = +j.dy, f = +j.f;
  const a = +j.a || 0, b = +j.b || 0;
  const m2 = Math.sqrt(dx * dx + dy * dy);
  if (!(m2 > 0.9 && m2 < 1.1) || !(f >= 0.02 && f <= 1.0001) || !(a * a + b * b <= 1.0001)) return S;
  dx /= m2; dy /= m2; if (f > 1) f = 1;
  const t = S.t, o = 1 - t;
  const mesa = plClona(S.mesa), cue = mesa.b[0];
  if (S.mano && (j.px !== undefined || j.py !== undefined)) {
    const px = +j.px, py = +j.py;
    if (!plColocaOk(mesa, px, py, S.mano)) return S;
    cue.x = px; cue.y = py; cue.en = true; cue.vx = 0; cue.vy = 0; cue.wx = 0; cue.wy = 0; cue.wz = 0;
  }
  if (!cue.en) return S;
  const gT = S.grupos[t];
  const despejado = !S.abierta && !!gT && plQuedan(mesa, gT) === 0;
  let llamada = -1;
  if (despejado) { llamada = Math.floor(+j.c); if (!(llamada >= 0 && llamada <= 5)) return S; }
  const antes = plClona(mesa);
  const r = plSimula(mesa, { dx, dy, f, a, b });

  const esRotura = S.movs === 0;
  const blancaFuera = !mesa.b[0].en;
  let falta = "";
  if (!r.primero) falta = "sin-contacto";
  else if (despejado) { if (r.primero !== 8) falta = "equivocada"; }
  else if (S.abierta) { if (r.primero === 8) falta = "equivocada"; }
  else if (plGrupo(r.primero) !== gT) falta = "equivocada";
  const sinCaer = !r.emb.some(e => e.id !== 0);
  if (!falta && esRotura && sinCaer && r.bolasBanda.length < 4) falta = "rotura";
  if (!falta && !esRotura && !r.banda && !r.emb.length) falta = "sin-banda";
  if (blancaFuera) falta = "blanca";

  const N = { ...S, mesa, ptr: S.ptr.slice(), grupos: S.grupos.slice(), hist: S.hist.slice(), movs: S.movs + 1 };
  const ocho = r.emb.find(e => e.id === 8);
  let reponer = false;
  if (ocho) {
    if (esRotura) reponer = true;
    else {
      const buena = despejado && !falta && ocho.p === llamada;
      N.ganador = plGanaEq(eq, buena ? t : o);
      N.motivo = buena ? "ocho" : !despejado ? "ocho-pronto" : blancaFuera || falta ? "ocho-falta" : "ocho-mal";
    }
  }
  for (const e of r.emb) if (e.id !== 0 && !(e.id === 8 && reponer)) N.hist.push({ id: e.id, p: e.p, t });
  if (reponer) plRepone8(mesa);

  let sigue = false;
  if (!falta && N.ganador === null) {
    const prop = r.emb.filter(e => e.id !== 0 && e.id !== 8);
    if (S.abierta) {
      if (esRotura) sigue = prop.length > 0 || reponer;
      else if (prop.length) {
        N.abierta = false; N.grupos[t] = plGrupo(prop[0].id); N.grupos[o] = N.grupos[t] === "s" ? "r" : "s";
        sigue = true;
      }
    } else sigue = prop.some(e => plGrupo(e.id) === N.grupos[t]);
  }
  N.ultima = {
    uid: j.uid, equipo: t, tiro: { dx, dy, f, a, b, px: S.mano && j.px !== undefined ? +j.px : undefined, py: S.mano && j.py !== undefined ? +j.py : undefined, c: llamada },
    antes, emb: r.emb, falta, primero: r.primero, sigue, rotura: esRotura, bolasBanda: r.bolasBanda.length, reponer
  };
  if (N.ganador === null) {
    if (sigue) N.mano = "";
    else {
      N.ptr[t] = S.ptr[t] + 1;
      N.t = o;
      N.mano = falta ? (blancaFuera && esRotura ? "cabecera" : "libre") : "";
    }
  } else N.mano = "";
  return N;
}

const plCache = new Map();
function plHash(h, s) {
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
  return h;
}

export function redPool(p, js = jugadoresDe(p), listos = true) {
  const eq = plEquipos(p, js);
  const jug = jugadasDe(p);
  const base = [p.semilla, plCupo(p), eq.a.join(), eq.b.join()].join("|");
  let h = plHash(2166136261, base), S = null, desde = 0;
  const claves = [];
  for (let i = 0; i < jug.length; i++) {
    const x = jug[i];
    h = plHash(h, [x.t, x.uid, x.dx, x.dy, x.f, x.a, x.b, x.px, x.py, x.c].join(","));
    claves.push(base + "#" + i + "#" + h);
  }
  for (let i = jug.length - 1; i >= 0; i--) if (plCache.has(claves[i])) { S = plCache.get(claves[i]); desde = i + 1; break; }
  if (!S) S = plInicial(p, eq);
  for (let i = desde; i < jug.length; i++) { S = plAplica(S, jug[i], eq); plCache.set(claves[i], S); }
  if (plCache.size > 700) { let n = 0; for (const k of plCache.keys()) { plCache.delete(k); if (++n >= 300) break; } }
  return plEst(S, eq, listos);
}

function plEst(S, eq, listos) {
  const fin = S.ganador !== null;
  const turno = listos && !fin ? plTira(S, eq) : "";
  const g = { a: S.grupos[0], b: S.grupos[1] };
  const mia = turno ? g[eq.de[turno]] : null;
  const restan = { s: plQuedan(S.mesa, "s"), r: plQuedan(S.mesa, "r") };
  return {
    fase: !listos ? "espera" : fin ? "fin" : "jugando",
    turno, equipo: S.t === 0 ? "a" : "b", equipos: eq, dos: eq.dos,
    grupos: g, abierta: S.abierta, mano: fin ? "" : S.mano, movs: S.movs,
    mesa: S.mesa, hist: S.hist, restan, ultima: S.ultima, fuera: S.fuera,
    despejado: !!turno && !S.abierta && !!mia && restan[mia] === 0,
    en: S.mesa.b.filter(q => q.en && q.id !== 0).length,
    ganador: S.ganador, motivo: S.motivo
  };
}

/* ============================================================
   PRO TENIS (1 contra 1)

   El partido corre en los dos navegadores con el mismo motor determinista
   (`juegos/club/tenis/motor.js`) y los golpes viajan por la malla WebRTC. Al
   registro van solo:
   - `{t:"listo", uid}`: ya conectó su celular y quiere partir.
   - `{t:"go", uid, at}`: el asiento 0 da la partida, con los dos listos.
   - `{t:"juego", uid, n}`: **`uid` perdió el juego número `n`**. Lo escribe
     siempre quien pierde, así que nadie puede anotarse un juego a favor; `n`
     tiene que ser el siguiente, y uno repetido no existe.
   Gana quien llega primero a `juegos`. Si alguien abandona, gana el otro. */
export const TN_PISOS = { dura: "Dura", arcilla: "Arcilla", pasto: "Pasto" };
export const TN_JUEGOS = [1, 2, 3, 6];
export function redTenis(p, js = jugadoresDe(p), listos = true) {
  const ids = js.map(j => j.uid), dobles = Number(p && p.dobles) === 1, meta = TN_JUEGOS.includes(Number(p && p.juegos)) ? Number(p.juegos) : 2, piso = tiene(TN_PISOS, p && p.piso) ? p.piso : "dura";
  const jue = [0, 0], prep = {}, fuera = {}, hist = []; let go = 0, ganador = null, motivo = "";
  for (const j of jugadasDe(p)) {
    const s = ids.indexOf(j.uid); if (s < 0 || ganador !== null || fuera[j.uid]) continue;
    if (j.t === "abandona") { fuera[j.uid] = true; hist.push({ e: "sale", uid: j.uid }); ganador = ids[1 - s] || ""; motivo = "abandono"; }
    else if (j.t === "listo") prep[j.uid] = true;
    else if (j.t === "go" && s === 0 && !go && ids.length === 2 && ids.every(u => prep[u]) && Number.isFinite(j.at) && j.at > 0) go = j.at;
    else if (j.t === "juego" && go && j.n === jue[0] + jue[1] + 1) { const g = 1 - s; jue[g]++; hist.push({ e: "juego", uid: ids[g], n: j.n }); if (jue[g] >= meta) { ganador = ids[g]; motivo = "meta"; } }
  }
  return { fase: !listos ? "espera" : ganador !== null ? "fin" : "jugando", turno: "", meta, piso, dobles, go, preparados: prep, jue, puntos: Object.fromEntries(ids.map((u, i) => [u, jue[i] || 0])), fuera, hist, ganador, motivo };
}

/* ============================================================
   Type Race

   Todos escriben el mismo texto, sacado de la semilla de la sala con
   `juegos/typerace/motor.js` (la pantalla lo genera; aquí no hace falta:
   el reductor no ve letras). Una sala es una carrera única o una copa de 3
   o 5 etapas: cada etapa reparte puntos por puesto (`TR_PUNTOS`, más
   `TR_LIMPIA` a quien llega sin un error) y gana quien más junta.

   El tecleo es de cada navegador y lo que ven los demás de cómo va viaja
   por `vivo/<pid>/t/<uid>`, desechable, como los pozos del Tetris. Al
   registro llega solo (`k` = la etapa, desde 0):
   - `{t:"arranca", k, at}`: lo escribe el primer asiento activo (en relevo,
     como el Momazo) en cuanto la sala está lista, o cuando se acaba el
     resumen de la etapa anterior; la largada es `at` más `TR_CUENTA_MS`.
   - `{t:"meta", uid, k, at, ok, c, e, p, ms, d, tb, r}`: mi resultado.
     `ok` = 1 si llegué; si no, es hasta donde iba cuando me cortaron. `c`
     son los caracteres bien escritos, `d` la distancia (con lo que
     ahorraron los turbos), `e` los errores, `p` las palabras, `tb` los
     turbos, `r` la mejor racha y `ms` lo que tardé desde la largada.
   - `{t:"corta", k, at}`: cierra la etapa cuando pasó la holgura del corte y
     alguien no mandó su meta (también en relevo).
   - `{t:"lista", k, at}`: «sigamos», en el resumen de la etapa `k`. Con la
     de todos los activos la siguiente puede arrancar sin esperar.
   El corte es el `plazo` (el límite de tiempo, o los 30 s de gracia que
   abre el primero en llegar) o la meta del primero (en «llega el primero y
   se acaba»); desde ahí solo valen las metas que lleguen dentro de
   `TR_HOLGURA_MS` y ninguna cuenta como llegada.
   Todas las jugadas llevan `at`, que las reglas comprueban contra la hora
   del servidor. El límite honesto es el de siempre: el tecleo no lo
   arbitra nadie, así que una consola puede mandar una meta inventada.
   ============================================================ */
export const TR_CUENTA_MS = 3500;
export const TR_HOLGURA_MS = 4000;
export const TR_GRACIA_MS = 30000;
export const TR_RESUMEN_MS = 14000;
export const TR_LARGOS = [10, 25, 50, 100, 200, 0];
export const TR_TIEMPOS = [15, 30, 60, 120, 180];
export const TR_ETAPAS = [1, 3, 5];
export const TR_FINALES = { margen: "Llega el primero y quedan 30 segundos", todos: "Hasta que todos lleguen", primero: "Llega el primero y se acaba", tiempo: "Con límite de tiempo" };
export const TR_TEXTOS = { palabras: "Palabras al azar", postales: "Postales de Chile", frases: "Frases y refranes", cuentos: "Cuentos" };
/* Los puntos de cada puesto en una etapa, y el premio por no equivocarse. */
export const TR_PUNTOS = [10, 8, 6, 5, 4, 3, 2, 1, 1, 1];
export const TR_LIMPIA = 2;
/* Los ajustes de la sala, recortados a lo que existe: lo mismo que
   `ajustes()` de `juegos/typerace/motor.js` (este archivo no importa nada,
   para que las pruebas lo evalúen tal cual). */
export function ajustesTyperace(p) {
  p = p || {};
  const idioma = p.idioma === "en" ? "en" : "es";
  const texto = TR_TEXTOS[p.texto] ? p.texto : "palabras";
  const n = Math.floor(Number(p.largo));
  const largo = TR_LARGOS.includes(n) ? n : 50;
  let final = TR_FINALES[p.final] ? p.final : "margen";
  if (largo === 0) final = "tiempo";
  const t = Math.floor(Number(p.tiempo));
  const tiempo = TR_TIEMPOS.includes(t) ? t : 60;
  const acentos = idioma === "es" ? Number(p.acentos) !== 0 : true;
  const e = Math.floor(Number(p.etapas));
  const etapas = TR_ETAPAS.includes(e) ? e : 1;
  const turbos = p.turbos == null ? true : Number(p.turbos) !== 0;
  return { idioma, texto, largo, final, tiempo, acentos, etapas, turbos };
}
const trEntero = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
export function ppmTyperace(m) { return m && m.ms > 0 ? Math.min(400, Math.round((m.c / 5) / (m.ms / 60000))) : 0; }

export function redTyperace(p, js = jugadoresDe(p), listos = true) {
  const aj = ajustesTyperace(p);
  const ids = js.map(j => j.uid);
  const fuera = {}, total = {}, historial = [];
  for (const u of ids) total[u] = 0;
  let k = 0, metas = {}, etapa = "arranque", salida = 0, plazo = 0, corte = 0, gracia = false, n = 0, ganador = null, motivo = "";
  let resumenHasta = 0, listas = {};
  const hora = j => Number.isFinite(Number(j.at)) && Number(j.at) > 0 ? Number(j.at) : 0;
  const activos = () => ids.filter(u => !fuera[u]);
  const faltan = () => activos().filter(u => !metas[u]);
  const cortaEn = at => { if (!corte) { corte = at; etapa = "cierre"; } };

  /* La tabla general: puntos; a igualdad, más etapas ganadas y luego el
     mejor puesto de la última. Quien se fue va al final. */
  function general() {
    const ganadas = u => historial.filter(h => h.orden[0] === u && h.pts[u]).length;
    const ult = historial.length ? historial[historial.length - 1].orden : ids;
    return ids.slice().sort((a, b) => (fuera[a] ? 1 : 0) - (fuera[b] ? 1 : 0) || total[b] - total[a]
      || ganadas(b) - ganadas(a) || ult.indexOf(a) - ult.indexOf(b));
  }
  function acaba(por) {
    if (aj.etapas === 1 || !historial.length) {
      const orden = clasificaTyperace(metas, ids, fuera), g = orden[0];
      if (!g || !metas[g] || !metas[g].c) { ganador = ""; motivo = por === "abandono" ? "abandono" : "empate"; }
      else { ganador = g; motivo = metas[g].ok ? "tecleo" : "cronometro"; }
    } else {
      const g = general()[0];
      if (!g || fuera[g] || !total[g]) { ganador = ""; motivo = por === "abandono" ? "abandono" : "empate"; }
      else { ganador = g; motivo = por === "abandono" ? "abandono" : "copa"; }
    }
    etapa = "fin";
  }
  function cierraEtapa(at) {
    const orden = clasificaTyperace(metas, ids, fuera), pts = {}, antes = historial.length ? general() : null;
    orden.forEach((u, i) => {
      const m = metas[u];
      if (!m || !m.c) { pts[u] = 0; return; }
      /* Con el margen de 30 s, quien no alcanzó a llegar se lleva uno. */
      pts[u] = m.ok || aj.final !== "margen" ? TR_PUNTOS[Math.min(i, TR_PUNTOS.length - 1)] : 1;
      if (m.ok && !m.e) pts[u] += TR_LIMPIA;
      total[u] += pts[u];
    });
    historial.push({ k, orden, metas, pts, antes });
    const quedan = activos().length;
    if (!quedan) { acaba("abandono"); return; }
    if (k + 1 >= aj.etapas) { acaba("metas"); return; }
    if (quedan < 2 && ids.length > 1) { acaba("abandono"); return; }
    etapa = "resumen"; resumenHasta = at + TR_RESUMEN_MS; listas = {};
  }
  function mira(at) {
    if (ganador !== null || etapa === "arranque") return;
    if (etapa === "resumen") {
      const a = activos();
      if (!a.length || (a.length < 2 && ids.length > 1)) acaba("abandono");
      return;
    }
    if (!activos().length) { acaba("abandono"); return; }
    if (!faltan().length) cierraEtapa(at);
  }

  let reloj = 0;                                    // la última hora vista: `abandona` no trae
  for (const j of jugadasDe(p)) {
    if (ganador !== null) break;
    const u = j.uid;
    if (!ids.includes(u)) continue;
    if (j.t === "abandona") {
      if (fuera[u]) continue;
      fuera[u] = true;
      if (listos) mira(reloj);
      continue;
    }
    if (fuera[u] || !listos) continue;
    const at = hora(j);
    /* `jugadasDe` pone en `k` la clave de la jugada cuando no trae la suya (las
       salas de antes de las etapas): esa es una cadena, y vale por la 0. */
    const jk = typeof j.k === "number" ? Math.floor(j.k) : 0;
    if (!at) continue;
    reloj = Math.max(reloj, at);
    if (etapa === "resumen") {
      if (j.t === "lista" && jk === k) listas[u] = 1;
      else if (j.t === "arranca" && jk === k + 1 && (at >= resumenHasta || activos().every(v => listas[v]))) {
        k++; metas = {}; corte = 0; gracia = false; n = 0;
        etapa = "carrera"; salida = at + TR_CUENTA_MS;
        plazo = aj.final === "tiempo" ? salida + aj.tiempo * 1000 : 0;
      }
      continue;
    }
    if (etapa === "arranque") {
      if (j.t === "arranca" && !jk) {
        etapa = "carrera"; salida = at + TR_CUENTA_MS;
        plazo = aj.final === "tiempo" ? salida + aj.tiempo * 1000 : 0;
      }
      continue;
    }
    if (jk !== k) continue;                         // de otra etapa: llegó tarde
    if (plazo && at >= plazo) cortaEn(plazo);
    if (j.t === "meta") {
      if (metas[u] || at < salida) continue;
      if (corte && at > corte + TR_HOLGURA_MS) continue;
      const tope = Math.max(1, at - salida + 1500);
      const ms = Math.max(1, Math.min(tope, plazo ? plazo - salida : 864e5, Math.floor(Number(j.ms) || tope)));
      const ok = Number(j.ok) === 1 && (!corte || at <= corte) ? 1 : 0;
      const c = trEntero(j.c, 100000);
      metas[u] = { ok, c, d: Math.max(c, trEntero(j.d, 100000)), e: trEntero(j.e, 100000), p: trEntero(j.p, 20000), tb: trEntero(j.tb, 999), r: trEntero(j.r, 20000), ms, at, n: n++ };
      if (ok && aj.final === "primero") cortaEn(at);
      if (ok && aj.final === "margen" && !plazo) { plazo = at + TR_GRACIA_MS; gracia = true; }
      mira(at);
    } else if (j.t === "corta") {
      if (corte && at >= corte + TR_HOLGURA_MS) cierraEtapa(at);
    }
  }
  if (listos && ganador === null && etapa === "arranque" && js.length && !activos().length) acaba("abandono");
  const fin = ganador !== null;
  const ppm = {}, stats = {};
  for (const u of ids) {
    const suyas = historial.map(h => h.metas[u]).filter(Boolean);
    if (metas[u] && !historial.some(h => h.k === k)) suyas.push(metas[u]);
    ppm[u] = suyas.reduce((a, m) => Math.max(a, ppmTyperace(m)), 0);
    stats[u] = {
      ganadas: historial.filter(h => h.orden[0] === u && h.pts[u]).length,
      limpias: suyas.filter(m => m.ok && !m.e).length,
      errores: suyas.reduce((a, m) => a + m.e, 0), letras: suyas.reduce((a, m) => a + m.c, 0),
      turbos: suyas.reduce((a, m) => a + m.tb, 0), racha: suyas.reduce((a, m) => Math.max(a, m.r), 0)
    };
  }
  return {
    fase: !listos ? "espera" : fin ? "fin" : "jugando", turno: "",
    etapa: fin ? "fin" : etapa, aj, k, etapas: aj.etapas, salida, plazo, corte, gracia,
    metas, fuera, ppm, stats, total, historial, general: general(),
    /* El marcador del cartel final: los puntos de la copa, o las ppm. */
    puntos: aj.etapas > 1 ? total : ppm,
    resumenHasta: etapa === "resumen" ? resumenHasta : 0, listas,
    orden: clasificaTyperace(metas, ids, fuera),
    debe: fin || (etapa !== "carrera" && etapa !== "cierre") ? [] : faltan(),
    ganador, motivo
  };
}
/* El orden de llegada: primero los que llegaron, por tiempo (y, si empatan,
   por quién lo mandó antes); luego los que se quedaron a medias, por
   distancia y con menos errores; al final los que no mandaron nada y los
   que se fueron. */
export function clasificaTyperace(metas, ids, fuera) {
  const peso = u => metas[u] ? (metas[u].ok ? 0 : 1) : fuera[u] ? 3 : 2;
  const dist = m => m.d == null ? m.c : m.d;
  return ids.slice().sort((a, b) => {
    const pa = peso(a), pb = peso(b);
    if (pa !== pb) return pa - pb;
    const A = metas[a], B = metas[b];
    if (pa === 0) return A.ms - B.ms || A.n - B.n;
    if (pa === 1) return dist(B) - dist(A) || A.e - B.e || A.n - B.n;
    return ids.indexOf(a) - ids.indexOf(b);
  });
}

/* ---------- Basta (Bachillerato, Stop, Tutti Frutti) ----------
   Ver docs/claude/juegos/basta.md. Una letra por ronda y una lista de
   temas; cada uno escribe una palabra por tema que empiece con la letra.
   Quien completa todo puede gritar «¡Basta!» y a los demás les quedan unos
   segundos. Después se revisan las respuestas entre todos (se pueden
   objetar) y se reparten los puntos: 10 la respuesta única, 5 la
   repetida, 0 la vacía o rechazada y, con el puntaje clásico, 20 si nadie
   más contestó ese tema. Tras la última ronda viene la charla: un rato
   para leer todas las respuestas y comentarlas (la voz de la sala sirve
   para eso) antes del cartel final.

   Etapas: arranque → temas → (escribir → revisar) × rondas → charla → fin.
   Las jugadas (todas con `at`, que las reglas atan a la hora del servidor,
   salvo `abandona`):
   - `arranca` abre la etapa de temas (la escribe sola la pantalla del
     primer asiento, como en Memazo).
   - `lista {l:[...]}`: el jefe (el anfitrión, o el primero que queda si se
     fue) reemplaza la lista base de temas. Vale en todos los modos menos
     en «cada», donde la lista la forman las propuestas.
   - `propone {x}` / `retira {x}` (modo «cada»): un tema propio más o
     menos. Un tema que otro ya propuso (normalizado) no entra. El jefe
     puede retirar el de cualquiera.
   - `empieza`: el jefe cierra los temas y arranca la ronda 1.
   - `resp {r, x:[...]}`: mis respuestas de la ronda; vale la última que
     llega antes del cierre.
   - `basta {r}`: solo si mis respuestas ya llenan todos los temas con la
     letra; acorta el plazo a `BA_GRACIA[cierre]`.
   - `listo {r, e, c?}`: en «escribir» es «terminé», en «revisar» «listo
     con el tema `c`» y en «charla» «ya leí». Cuando todos los que siguen lo
     dicen, la etapa (en «revisar», el tema) se cierra sin esperar al reloj.
   - La revisión va **tema por tema** (`tema`, igual para todos): cada tema
     tiene su plazo (`revision` s, o `BA_TOPE_MS` sin límite); al cerrarse
     se pasa al siguiente y, tras el último, se puntúa la ronda.
   - `objeta {r, u, c, no?}`: marco (o desmarco) como inválida la
     respuesta del tema `c` de `u` (solo el tema que se está revisando). Con juez «mayoria» la rechaza la
     mayoría de los demás; con «anfitrion» basta el jefe (a las del jefe
     las juzga la mayoría); con «libre» no se objeta.
   - `aprueba {r, u, c, no?}`: lo mismo con ✓ («vale»). No cambia puntos,
     solo se muestra; un ✓ borra el ✗ del mismo jugador y al revés.
     Con el puntaje «proporcional» todos parten con ✓ a todos: lo que
     cuenta es quién quitó su ✓ (un ✗), y la respuesta vale su base
     (20 · 10 · 5) por la parte de ✓ que le quedan.
   - `mejor {r, u, c, no?}` (opción `mejor`): mi voto a la mejor
     respuesta de la ronda, uno por persona (votar otra lo mueve), solo
     entre los temas ya mostrados y nunca a uno mismo. Suma 1 punto.
   - `cierra {r, e, c?}` cierra la etapa `e` (en «revisar», el tema `c`)
     al vencer su plazo (relevo de pantallas, como en Memazo). */
export const BA_TEMAS_MODOS = { clasicos: "Temas clásicos", anfitrion: "Los elige el anfitrión", cada: "Cada jugador propone", azar: "Al azar (del banco de temas)" };
export const BA_PROPIAS = [1, 2, 3, 4];
export const BA_CUANTOS = [5, 6, 8, 10, 12];
export const BA_RONDAS = [3, 5, 7, 10];
export const BA_TIEMPOS = [60, 90, 120, 180, 0];   // 0: sin reloj (solo ¡Basta! o «terminé», con tope BA_TOPE_MS)
/* `basta0` corta en el acto: el plazo queda en el ¡Basta! mismo y lo único
   que se espera es `BA_HOLGURA_ESCRIBIR`, para que llegue la hoja que cada
   pantalla manda sola al ver el grito. Es el de siempre al abrir una sala
   (la dueña: «que no existan esos 10 segundos»). */
export const BA_CIERRES = { basta0: "¡Basta! corta al instante", basta3: "¡Basta! y 3 s para el resto", basta10: "¡Basta! y 10 s para el resto", reloj: "Solo el reloj (sin ¡Basta!)" };
export const BA_GRACIA = { basta0: 0, basta3: 3000, basta10: 10000 };
export const BA_JUECES = { mayoria: "Vota la mayoría", anfitrion: "Decide el anfitrión", libre: "Sin objeciones (todo vale)" };
export const BA_LETRAS = { faciles: "Sin K, Ñ, Q, W, X, Y, Z", todas: "Todas (menos la Ñ)" };
export const BA_PUNTAJES = { clasico: "Clásico: 20 · 10 · 5", simple: "Simple: 10 · 5", proporcional: "Por votos: 10 × ✓ (20 si es la única)" };
export const BA_MEJOR = { no: "Sin voto a la mejor", si: "Votar la mejor respuesta (+1)" };
export const BA_CHARLAS = [60, 120, 180, 300];
/* La revisión va tema por tema, igual para todos: se pasa al siguiente
   cuando todos marcan «listo» con ese tema o se acaba su tiempo. 0 es «sin
   límite», con el tope de `BA_TOPE_MS` por tema para que una pestaña
   dormida no deje la sala colgada para siempre. */
export const BA_REVISIONES = [15, 20, 30, 45, 60, 0];
export const BA_MIN_TEMAS = 3, BA_MAX_TEMAS = 15, BA_LARGO_TEMA = 30, BA_LARGO = 40;
export const BA_TOPE_MS = 600000;      // una ronda sin reloj no dura más de 10 min
export const BA_RULETA_MS = 3500;      // la letra girando antes de poder escribir
export const BA_INTRO_MS = 4000;       // en la ronda 1, la lista final de temas
export const BA_RESUMEN_MS = 12000;    // la planilla y el gráfico de la ronda anterior
export const BA_HOLGURA_ESCRIBIR = 1500;
const BA_TEMAS_MS = { clasicos: 60000, azar: 60000, anfitrion: 300000, cada: 180000 };
/* Los clásicos, en orden: «Temas clásicos» toma los primeros `cuantos`. */
export const BA_CLASICOS = ["Nombre", "Apellido", "Animal", "País o ciudad", "Fruta o verdura", "Color", "Cosa", "Comida",
  "Marca", "Profesión", "Película o serie", "Famoso"];
/* El banco de «Al azar» (y de las sugerencias cuando todavía no hay
   temas populares en la base). */
export const BA_BANCO = [...BA_CLASICOS, "Deporte", "Parte del cuerpo", "Instrumento musical", "Cantante o banda", "Canción",
  "Personaje de ficción", "Superhéroe o villano", "Videojuego", "Pokémon", "Flor o planta", "Árbol", "Bebida", "Postre",
  "Verbo", "Adjetivo", "Insulto cariñoso", "Excusa para llegar tarde", "Algo que se encuentra en la cocina", "Algo que da miedo",
  "Algo redondo", "Algo que se lleva a la playa", "Ropa o accesorio", "Medio de transporte", "Mueble", "Herramienta",
  "Juguete", "Enfermedad", "Elemento químico", "Capital", "Río, lago o mar", "Idioma", "Nacionalidad", "Dios o mito",
  "Escritor", "Libro", "Dibujo animado", "Equipo de fútbol", "Futbolista", "Programa de TV", "App o página web",
  "Palabra en inglés", "Cosa de la universidad", "Ramo o asignatura", "Lugar de la casa", "Cosa del baño", "Golosina",
  "Nombre de mascota", "Cosa que se hace en vacaciones", "Signo o símbolo", "Emoji", "Comida chilena", "Chilenismo"];
const BA_ARTICULOS = /^(el|la|los|las|un|una|unos|unas|lo)\s+/;
/* Para comparar respuestas y temas: minúsculas, sin tildes ni signos, sin
   espacios de más. `sinArt` además le saca el artículo del principio. */
export function normaBasta(s, sinArt = false) {
  let t = String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ]+/g, " ").trim();
  if (sinArt) t = t.replace(BA_ARTICULOS, "");
  return t;
}
/* La clave de un tema en `bastaTemas/<clave>` (temas populares). */
export const claveTemaBasta = s => normaBasta(s).replace(/ñ/g, "n").replace(/\s+/g, "-").slice(0, 40);
/* Un tema tal como se guarda: una línea, recortado. "" si no vale. */
export const limpiaTemaBasta = s => String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, BA_LARGO_TEMA);
const baDe = (tabla, v, por) => tiene(tabla, v) ? v : por;
const baNum = (lista, v, por) => lista.includes(Number(v)) ? Number(v) : por;
export function ajustesBasta(p) {
  p = p || {};
  return {
    temas: baDe(BA_TEMAS_MODOS, p.temas, "clasicos"), propias: baNum(BA_PROPIAS, p.propias, 2),
    cuantos: baNum(BA_CUANTOS, p.cuantos, 8), rondas: baNum(BA_RONDAS, p.rondas, 5),
    tiempo: BA_TIEMPOS.includes(Number(p.tiempo)) ? Number(p.tiempo) : 120,
    cierre: baDe(BA_CIERRES, p.cierre, "basta0"), juez: baDe(BA_JUECES, p.juez, "mayoria"),
    letras: baDe(BA_LETRAS, p.letras, "faciles"), puntaje: baDe(BA_PUNTAJES, p.puntaje, "clasico"),
    charla: baNum(BA_CHARLAS, p.charla, 120), mejor: baDe(BA_MEJOR, p.mejor, "no"),
    revision: BA_REVISIONES.includes(Number(p.revision)) ? Number(p.revision) : 30
  };
}
const baSemilla = (s, k) => ((Number(s) >>> 0) ^ Math.imul(k + 7, 0x85EBCA6B)) >>> 0;
/* Las letras de la partida, sin repetir, en el orden en que salen. */
export function letrasBasta(semilla, letras = "faciles") {
  const az = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const base = letras === "todas" ? az : az.filter(l => !"KQWXYZ".includes(l));
  return mezcla(base, rng(baSemilla(semilla, 1)));
}
/* La lista base de temas antes de que el jefe la toque. */
export function temasBaseBasta(p) {
  const a = ajustesBasta(p);
  if (a.temas === "clasicos") return BA_CLASICOS.slice(0, a.cuantos);
  if (a.temas === "azar") return mezcla(BA_BANCO, rng(baSemilla(p && p.semilla, 2))).slice(0, a.cuantos);
  return [];
}
/* Deja una lista usable: sin vacíos, sin repetidos (normalizados) y
   entre BA_MIN_TEMAS y BA_MAX_TEMAS, completando con los clásicos. */
export function cierraTemasBasta(lista) {
  const out = [], vistos = new Set();
  const mete = t => { const x = limpiaTemaBasta(t), n = normaBasta(x, true); if (x && n && !vistos.has(n) && out.length < BA_MAX_TEMAS) { vistos.add(n); out.push(x); } };
  for (const t of lista || []) mete(t);
  for (const t of BA_CLASICOS) { if (out.length >= BA_MIN_TEMAS) break; mete(t); }
  return out;
}
const baLista = (x, n) => Array.from({ length: n }, (_, k) => {
  const v = x && typeof x === "object" ? x[k] : "";
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, BA_LARGO) : "";
});
/* ¿La respuesta empieza con la letra? Con o sin artículo («La Paz» vale
   para la L y para la P). */
export function conLetraBasta(s, letra) {
  const l = String(letra || "").toLowerCase();
  if (!l) return false;
  const a = normaBasta(s), b = normaBasta(s, true);
  return (!!a && a[0] === l) || (!!b && b[0] === l);
}
/* ¿Mis respuestas llenan todos los temas con la letra? (lo que pide ¡Basta!) */
export const completasBasta = (x, letra) => Array.isArray(x) && x.length > 0 && x.every(s => conLetraBasta(s, letra));
/* El jefe de la sala: el anfitrión si sigue, si no el primero que queda. */
export function jefeBasta(p, js, fuera = {}) {
  const vivos = js.filter(j => !fuera[j.uid]).map(j => j.uid);
  return vivos.includes(p && p.anfitrion) ? p.anfitrion : (vivos[0] || "");
}
/* Los puntos de una ronda. `resp` uid → respuestas, `obj` uid → tema →
   [quienes objetan], `vivos` los que cuentan (los que se fueron no suman
   ni hacen repetir a nadie). Devuelve por jugador y tema `{p, e}`, con
   `e` = "vacia" | "letra" | "rechazo" | "unica" | "sola" | "repetida".
   Con `puntaje` «proporcional» cada respuesta lleva además `si`/`de`
   (cuántos de sus votantes le dejaron el ✓) y vale su base por esa parte,
   redondeada: 4 de 5 en una única son 8. Solo la rechaza quedarse sin
   ningún ✓. `mejores` (votante → {u, c}) suma `m` estrellas, 1 punto cada
   una, a respuestas que valen. La usa el reductor al cerrar la revisión y
   la pantalla para adelantar los puntos mientras se revisa. */
export function votantesBasta(u, vivos, juez, jefe) {
  if (juez === "libre") return [];
  const otros = vivos.filter(v => v !== u);
  return juez === "anfitrion" && u !== jefe ? otros.filter(v => v === jefe) : otros;
}
export function puntosRondaBasta({ temas, letra, resp, obj, vivos, juez, jefe, puntaje, mejores }) {
  const n = temas.length, out = {}, prop = puntaje === "proporcional";
  const objetores = (u, c) => ((obj[u] || {})[c] || []).filter(o => o !== u && vivos.includes(o));
  const votos = (u, c) => {
    const de = votantesBasta(u, vivos, juez, jefe), no = objetores(u, c);
    return { de: de.length, si: de.filter(v => !no.includes(v)).length };
  };
  const rechazada = (u, c) => {
    if (juez === "libre") return false;
    if (prop) { const v = votos(u, c); return v.de > 0 && v.si === 0; }
    const o = objetores(u, c);
    if (juez === "anfitrion" && u !== jefe) return o.includes(jefe);
    const otros = vivos.filter(v => v !== u).length;
    return otros > 0 && o.length * 2 > otros;
  };
  const estado = {};
  for (const u of vivos) {
    estado[u] = [];
    const x = resp[u] || [];
    for (let c = 0; c < n; c++) {
      const s = x[c] || "";
      estado[u][c] = !s ? "vacia" : !conLetraBasta(s, letra) ? "letra" : rechazada(u, c) ? "rechazo" : "ok";
    }
  }
  const estrellas = {};
  for (const [v, m] of Object.entries(mejores || {})) {
    if (!m || !vivos.includes(v) || m.u === v || !vivos.includes(m.u) || !(m.c >= 0 && m.c < n)) continue;
    const k = m.u + "|" + m.c;
    estrellas[k] = (estrellas[k] || 0) + 1;
  }
  for (const u of vivos) {
    out[u] = [];
    for (let c = 0; c < n; c++) {
      const e = estado[u][c];
      const vt = prop && e !== "vacia" && e !== "letra" ? votos(u, c) : null;
      if (e !== "ok") { out[u][c] = vt ? { p: 0, e, si: vt.si, de: vt.de } : { p: 0, e }; continue; }
      const mia = normaBasta(resp[u][c], true);
      const validosOtros = vivos.filter(v => v !== u && estado[v][c] === "ok");
      const igual = validosOtros.some(v => normaBasta(resp[v][c], true) === mia);
      let x;
      if (igual) x = { p: 5, e: "repetida" };
      else if (!validosOtros.length && puntaje !== "simple" && vivos.length > 1) x = { p: 20, e: "sola" };
      else x = { p: 10, e: "unica" };
      if (vt) { x.si = vt.si; x.de = vt.de; if (vt.de) x.p = Math.round(x.p * vt.si / vt.de); }
      const m = estrellas[u + "|" + c] || 0;
      if (m) { x.m = m; x.p += m; }
      out[u][c] = x;
    }
  }
  return out;
}

/* Qué le toca hacer a `uid` mientras se eligen los temas ("" = quien mira):
   una sola cosa, para que el menú la diga arriba y grande. */
export function guiaTemasBasta(est, uid) {
  const A = est.aj, activo = !!uid && est.jugadores.some(j => j.uid === uid) && !(est.fuera || {})[uid];
  if (!activo) return { caso: "mira", falta: 0 };
  if (A.temas === "cada") {
    const falta = Math.max(0, A.propias - ((est.propuestas || {})[uid] || []).length);
    return { caso: falta ? "propon" : "listo", falta };
  }
  return { caso: est.jefe === uid ? "elige" : "espera", falta: 0 };
}
export function redBasta(p, js = jugadoresDe(p), listos = true) {
  const A = ajustesBasta(p), sem = Number(p.semilla) || 0;
  const letras = letrasBasta(sem, A.letras);
  const asiento = {};
  js.forEach((j, i) => { asiento[j.uid] = i; });
  const fuera = {}, puntos = {}, stats = {};
  for (const j of js) { puntos[j.uid] = 0; stats[j.uid] = { unicas: 0, solas: 0, bastas: 0, llenas: 0, mejor: 0, rechazos: 0, estrellas: 0 }; }
  const historial = [];
  let etapa = "arranque", r = 0, desde = 0, inicio = 0, plazo = 0, completa = false, tema = 0;
  let base = temasBaseBasta(p), propuestas = {}, temas = [], letra = "";
  let resp = {}, basta = null, listosE = {}, obj = {}, ok = {}, mejores = {}, ganador = null, motivo = "", cierre = 0, decidido = null;
  const activos = () => js.filter(j => !fuera[j.uid]).map(j => j.uid);
  const jefe = () => jefeBasta(p, js, fuera);
  const hora = j => Number.isFinite(Number(j.at)) && Number(j.at) > 0 ? Number(j.at) : 0;
  const listaTemas = () => A.temas === "cada"
    ? js.filter(j => !fuera[j.uid]).flatMap(j => propuestas[j.uid] || [])
    : base;
  const llenos = () => activos().every(u => (propuestas[u] || []).length >= A.propias);
  const falta = () => {
    if (etapa === "temas") return A.temas === "cada" ? activos().filter(u => (propuestas[u] || []).length < A.propias) : [jefe()].filter(Boolean);
    if (etapa === "escribir" || etapa === "revisar") return activos().filter(u => !listosE[u]);
    if (etapa === "charla") return activos().filter(u => !listosE[u]);
    return [];
  };

  function escribe(at, nr) {
    r = nr; etapa = "escribir"; letra = letras[(r - 1) % letras.length];
    resp = {}; basta = null; listosE = {}; obj = {}; ok = {}; mejores = {}; desde = at; completa = false;
    inicio = at + (r === 1 ? BA_INTRO_MS : BA_RESUMEN_MS) + BA_RULETA_MS;
    plazo = inicio + (A.tiempo ? A.tiempo * 1000 : BA_TOPE_MS);
  }
  function abreTemas(at) {
    etapa = "temas"; desde = at; plazo = at + BA_TEMAS_MS[A.temas]; completa = false;
  }
  function revisa(at) { etapa = "revisar"; abreTema(at, 0); }
  function abreTema(at, c) {
    tema = c; listosE = {}; desde = at; completa = false;
    plazo = at + (A.revision ? A.revision * 1000 : BA_TOPE_MS);
  }
  function charla(at) {
    etapa = "charla"; listosE = {}; desde = at; plazo = at + A.charla * 1000; completa = false;
    const vivos = activos();
    const orden = vivos.slice().sort((a, b) => puntos[b] - puntos[a] || stats[b].unicas - stats[a].unicas);
    const a = orden[0], b = orden[1];
    if (!a || !puntos[a] || (b && puntos[a] === puntos[b] && stats[a].unicas === stats[b].unicas)) decidido = { ganador: "", motivo: "empate" };
    else decidido = { ganador: a, motivo: "puntos" };
  }
  function acaba(at) {
    cierre = at;
    ganador = decidido ? decidido.ganador : ""; motivo = decidido ? decidido.motivo : "empate";
  }
  function puntua(at) {
    const vivos = activos();
    const tabla = puntosRondaBasta({ temas, letra, resp, obj, vivos, juez: A.juez, jefe: jefe(), puntaje: A.puntaje, mejores });
    const suma = {};
    for (const u of vivos) {
      suma[u] = tabla[u].reduce((s, x) => s + x.p, 0);
      puntos[u] += suma[u];
      const st = stats[u];
      st.unicas += tabla[u].filter(x => x.e === "unica" || x.e === "sola").length;
      st.solas += tabla[u].filter(x => x.e === "sola").length;
      st.rechazos += tabla[u].filter(x => x.e === "rechazo").length;
      st.estrellas += tabla[u].reduce((s, x) => s + (x.m || 0), 0);
      if (tabla[u].every(x => x.p > 0)) st.llenas++;
      if (suma[u] > st.mejor) st.mejor = suma[u];
    }
    if (basta && stats[basta.uid]) stats[basta.uid].bastas++;
    const respuestas = {};
    for (const u of vivos) respuestas[u] = resp[u] || temas.map(() => "");
    historial.push({ r, letra, resp: respuestas, tabla, suma, basta: basta ? basta.uid : "", mejores: { ...mejores } });
  }
  function avanza(at) {
    completa = false;
    if (etapa === "temas") { temas = cierraTemasBasta(listaTemas()); return escribe(at, 1); }
    if (etapa === "escribir") return revisa(at);
    if (etapa === "revisar") {
      if (tema < temas.length - 1) return abreTema(at, tema + 1);
      puntua(at); return r >= A.rondas ? charla(at) : escribe(at, r + 1); }
    if (etapa === "charla") return acaba(at);
  }
  function mira(at) {
    if (ganador !== null) return;
    if (etapa === "temas" && !(A.temas === "cada" && llenos())) return;
    if ((etapa === "escribir" || etapa === "revisar" || etapa === "charla") && falta().length) return;
    if (etapa === "arranque") return;
    if (at) avanza(at); else completa = true;
  }

  for (const j of jugadasDe(p)) {
    if (ganador !== null) break;
    if (!(j.uid in asiento)) continue;
    if (j.t === "abandona") {
      if (fuera[j.uid]) continue;
      fuera[j.uid] = true;
      if (listos && etapa !== "arranque" && etapa !== "charla" && activos().length < 2) { ganador = activos()[0] || ""; motivo = "abandono"; break; }
      if (etapa === "temas" && A.temas !== "cada") continue;
      mira(0);
      continue;
    }
    if (fuera[j.uid] || !listos) continue;
    const at = hora(j);
    if (!at) continue;
    if (etapa === "arranque") { if (j.t === "arranca") abreTemas(at); continue; }
    if (j.t === "cierra") {
      if (j.e === etapa && (etapa === "temas" || etapa === "charla" || Number(j.r) === r) && (etapa !== "revisar" || j.c == null || Number(j.c) === tema) && (completa || at >= plazo)) avanza(at);
      continue;
    }
    if (etapa === "temas") {
      if (j.t === "empieza" && j.uid === jefe()) { avanza(at); continue; }
      if (j.t === "lista" && A.temas !== "cada" && j.uid === jefe()) {
        const l = [];
        if (j.l && typeof j.l === "object") for (const v of Object.values(j.l)) { const x = limpiaTemaBasta(v); if (x && l.length < BA_MAX_TEMAS && !l.some(y => normaBasta(y, true) === normaBasta(x, true))) l.push(x); }
        base = l;
        continue;
      }
      if (A.temas === "cada" && (j.t === "propone" || j.t === "retira")) {
        const x = limpiaTemaBasta(j.x), n = normaBasta(x, true);
        if (!x || !n) continue;
        if (j.t === "propone") {
          const mias = propuestas[j.uid] || (propuestas[j.uid] = []);
          const ya = activos().some(u => (propuestas[u] || []).some(y => normaBasta(y, true) === n));
          if (ya || mias.length >= A.propias) continue;
          mias.push(x);
          mira(at);
        } else {
          const dueno = Object.keys(propuestas).find(u => (propuestas[u] || []).some(y => normaBasta(y, true) === n));
          if (!dueno || (dueno !== j.uid && j.uid !== jefe())) continue;
          propuestas[dueno] = propuestas[dueno].filter(y => normaBasta(y, true) !== n);
        }
      }
      continue;
    }
    if (etapa === "escribir" && Number(j.r) === r) {
      if (at < inicio - 1000) continue;
      if (j.t === "resp") resp[j.uid] = baLista(j.x, temas.length);
      else if (j.t === "basta") {
        if (A.cierre === "reloj" || basta || !completasBasta(resp[j.uid], letra)) continue;
        basta = { uid: j.uid, at };
        plazo = Math.min(plazo, at + BA_GRACIA[A.cierre]);
      } else if (j.t === "listo" && j.e === "escribir") { listosE[j.uid] = true; mira(at); }
      continue;
    }
    if (etapa === "revisar" && Number(j.r) === r) {
      /* Un «listo» o una objeción que llega cuando ya se pasó a otro tema no cuenta. */
      if (j.t === "listo" && j.e === "revisar") { if (j.c == null || Number(j.c) === tema) { listosE[j.uid] = true; mira(at); } }
      else if ((j.t === "objeta" || j.t === "aprueba") && A.juez !== "libre" && (j.u in asiento) && j.u !== j.uid) {
        const c = Math.floor(Number(j.c));
        if (c !== tema) continue;
        if (A.juez === "anfitrion" && j.uid !== jefe() && j.u !== jefe()) continue;
        /* Cada uno tiene un solo voto por respuesta: ✓ (`ok`) o ✗ (`obj`);
           marcar uno borra el otro. Solo ✗ cambia los puntos. */
        const lista = m => ((m[j.u] || (m[j.u] = {}))[c] || (m[j.u][c] = []));
        const l = lista(j.t === "objeta" ? obj : ok), otra = lista(j.t === "objeta" ? ok : obj);
        const i = l.indexOf(j.uid);
        if (j.no) { if (i >= 0) l.splice(i, 1); }
        else { if (i < 0) l.push(j.uid); const k = otra.indexOf(j.uid); if (k >= 0) otra.splice(k, 1); }
      }
      else if (j.t === "mejor" && A.mejor === "si" && (j.u in asiento) && !fuera[j.u] && j.u !== j.uid) {
        /* Una estrella por persona y ronda, entre los temas ya mostrados. */
        const c = Math.floor(Number(j.c));
        if (!(c >= 0 && c <= tema)) continue;
        const m = mejores[j.uid];
        if (j.no) { if (m && m.u === j.u && m.c === c) delete mejores[j.uid]; }
        else mejores[j.uid] = { u: j.u, c };
      }
      continue;
    }
    if (etapa === "charla" && j.t === "listo" && j.e === "charla") { listosE[j.uid] = true; mira(at); }
  }
  if (listos && ganador === null && etapa === "arranque" && activos().length < 2 && js.length >= 2) { ganador = activos()[0] || ""; motivo = "abandono"; }
  const fin = ganador !== null;
  const listaVista = etapa === "temas" || etapa === "arranque" ? listaTemas() : temas;
  return {
    fase: !listos ? "espera" : fin ? "fin" : "jugando", turno: "",
    etapa: fin ? "fin" : etapa, r, letra, desde, inicio, plazo, completa, aj: A, rondas: A.rondas, tema: etapa === "revisar" ? tema : 0,
    temas: listaVista, base, propuestas, jefe: jefe(),
    debe: fin ? [] : falta(), listosYa: Object.keys(listosE),
    enviados: etapa === "escribir" ? Object.keys(resp).filter(u => resp[u].some(s => s)) : [],
    llenos: etapa === "escribir" ? Object.keys(resp).filter(u => completasBasta(resp[u], letra)) : [],
    resp: etapa === "revisar" ? resp : {}, obj: etapa === "revisar" ? obj : {}, ok: etapa === "revisar" ? ok : {}, mejores: etapa === "revisar" ? mejores : {}, basta,
    historial, puntos, stats, fuera, decidido, cierre, ganador, motivo
  };
}

/* ============================================================
   El Topo — deducción social en tiempo real en la Huerta de Abajo

   Un mapa que se recorre caminando (`topo-mapa.js`, `topo.js`): cada
   uno mueve a su minero con el teclado o el joystick, ve hasta donde
   llega su linterna y hace sus tareas en las estaciones de la planta
   (cada una, un minijuego). Uno o dos topos atacan de cerca, viajan por
   sus túneles, sabotean las luces o el generador y fingen tareas. Un
   cuerpo se reporta; el botón de emergencia del Comedor llama a reunión;
   en la reunión se habla en el chat de la sala y se vota (a la vista,
   como en la mesa) a quién expulsar.

   **El movimiento no pasa por aquí.** Las posiciones van de navegador a
   navegador por la malla WebRTC de Yemas y HaxBall (`malla.js` +
   `yemas-red.js`), doce veces por segundo. Al registro solo van las
   jugadas que cambian la partida, y cada una lleva la hora del servidor
   (`at`, que las reglas obligan a que sea la de verdad, ±8 s): las
   reuniones, la cuenta atrás del generador y la espera entre sabotajes
   se miden con esa hora y no con el reloj de nadie.

   **Nadie reparte y nadie arbitra.** Los papeles salen de un póquer
   mental (SRA, las `mezclaPr` / `quitaPr` / `abreManoPr` del Presidente)
   con una carta por asiento: las primeras `topos` son las del topo.

   **Lo que delataría al topo no se escribe con su nombre:**
   - Un ataque viaja por el canal directo (cifrado) del topo a su
     víctima, nunca por la base. Es la víctima quien escribe su propia
     muerte, `{t:"muere", x, y, por}`, y `por` (el asiento de quien la
     atacó) va sellado con su llave: nadie lo lee hasta el final.
   - Las tareas hechas y los sabotajes pedidos salen de un **censo**
     secreto cada `TP_T.censo` ms: cada uno sube `{t:"c", f, v}` con un
     vector de cinco enteros mod 2³² (tareas hechas, si es topo vivo, si
     es topo, si pide apagón, si pide sabotear el generador) sumado a una
     máscara que sale de los secretos de Diffie-Hellman que comparte con
     cada uno de los demás (`+` con los de asiento mayor, `−` con los de
     menor). Al sumar los de todos, las máscaras se anulan y queda solo
     el total: la barra de tareas, cuántos topos quedan y si alguien pidió
     un sabotaje — pero no quién. Un censo durante el que alguien murió o
     fue expulsado (`sucio`) no cuenta para ganar por número, porque cada
     uno dijo si era topo vivo en un momento distinto.

   La frontera honesta, como en el resto del sitio: el reductor no puede
   comprobar que la víctima estuviera cerca de verdad, que la tarea se
   hiciera ni que el censo de cada uno sea cierto. Al acabar, todos
   revelan su semilla (`{t:"s"}`) y `auditaTopo` rehace el reparto, cada
   censo y cada muerte (quién atacó, si era topo, si respetó la espera
   entre ataques) y señala a quien mintió. Quien abre las herramientas
   del navegador ve dónde está cada uno aunque haya una pared: la niebla
   es de la pantalla.
   ============================================================ */
export const TP_TOPOS = [1, 2], TP_TAREAS = [4, 6, 8];
/* Las estaciones de tarea del mapa (`TP_MAPA.estaciones` en topo-mapa.js
   tiene que tener exactamente estas). */
export const TP_ESTACIONES = 22;
/* Los tiempos, en ms de reloj del servidor. */
export const TP_T = {
  censo: 5000,        // entre un censo y el siguiente
  enfria: 22000,      // entre dos ataques del mismo topo
  enfria0: 12000,     // desde que empieza un tramo hasta el primer ataque
  charla: 15000,      // al principio de la reunión no se vota
  reunion: 80000,     // lo que dura la reunión entera
  expulsion: 7000,    // el cartel de quién se fue
  gen: 40000,         // para reparar el generador
  derrumbe: 25000,    // lo que tarda en despejarse sola una puerta derrumbada
  sabEspera: 30000,   // entre el fin de un sabotaje y el siguiente
  inicio: 10000,      // sin sabotajes al empezar un tramo
  boton: 15000        // sin botón de emergencia al empezar un tramo
};
/* Opciones de sala que cambian los tiempos (contrato §6): la espera entre
   ataques y lo que dura la votación (la charla va aparte, antes). */
export const TP_ENFRIAS = [15, 22, 30], TP_VOTACIONES = [30, 60, 90];
export const TP_VISTAS = ["corta", "normal", "larga"];
/* Los tiempos de una partida: los de `TP_T` con lo que eligió la sala. */
export function tiemposTp(p) {
  const e = Number(p && p.enfria), v = Number(p && p.votacion);
  return {
    ...TP_T,
    enfria: TP_ENFRIAS.includes(e) ? e * 1000 : TP_T.enfria,
    reunion: TP_VOTACIONES.includes(v) ? TP_T.charla + v * 1000 : TP_T.reunion
  };
}
/* ¿Se dice qué era quien sale expulsado? (opción «confirmar expulsiones», sí por omisión). */
export const confirmaTp = p => !(p && (p.confirmar === 0 || p.confirmar === "0" || p.confirmar === false));
/* Las claves de las jugadas se ordenan como texto y solo aguantan hasta
   9999: antes de eso la partida se corta en tablas. */
export const TP_MAX_JUGADAS = 9800;
/* El vector del censo: tareas, topo vivo, topo, pide apagón, pide
   generador, pide derrumbe (puerta + 1) y pide cortar la radio. */
export const TP_L = 7;
export const toposTp = (p, n) => n >= 7 && Number(p && p.topos) === 2 ? 2 : 1;
/* Las salas de antes del rediseño pedían 3, 5 o 7: siguen valiendo (de 3 a 8). */
export const tareasTp = p => { const n = Number(p && p.tareas); return Number.isInteger(n) && n >= 3 && n <= 8 ? n : 6; };

/* ---------- llaves ---------- */
export const llaveTp = (sem, sal) => sha256hex("topo-l:" + sem + ":" + (sal || ""));
export const pkTp = (sem, sal) => llavesPr(llaveTp(sem, sal), 1).pk;
export const llaveRepTp = (llave, e) => sha256hex("topo-r:" + llave + ":" + e);
/* Las tareas de cada uno: `T` estaciones distintas. El topo tiene las
   suyas también, para fingir. Con `tipos` (las estaciones de la planta,
   `{tipo, larga, paso}`) se arman de tres clases (contrato §6):
   - **comunes**: todos tienen la misma (fichar en el reloj del Comedor);
   - **largas**: dos estaciones, paso 1 y paso 2, en salas distintas;
     cuentan como dos tareas y el paso 2 solo se hace después del 1. Una
     larga con 4–7 tareas, dos con 8;
   - **cortas**: el resto, al azar.
   El azar sale de la llave, así cada uno sabe las suyas y nadie más.
   Sin `tipos` (o si la planta no marca clases), todas cortas. */
export function misTareasTp(llave, T, tipos = null) {
  const n = tipos && tipos.length ? tipos.length : TP_ESTACIONES;
  const azar = (k, i) => parseInt(sha256hex("topo-t:" + llave + ":" + k + i).slice(0, 8), 16);
  const baraja = (a, k) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = azar(k, i) % (i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  const todas = Array.from({ length: n }, (_, i) => i);
  const tipo = i => (tipos && tipos[i] && tipos[i].tipo) || "corta";
  if (!tipos || todas.every(i => tipo(i) === "corta")) return baraja(todas, "").slice(0, T);
  const out = [];
  for (const i of todas) if (tipo(i) === "comun" && out.length < T) out.push(i);
  /* Las largas, por su número: [paso 1, paso 2] si están las dos. */
  const largas = {};
  for (const i of todas) if (tipo(i) === "larga") { const k = tipos[i].larga | 0; (largas[k] = largas[k] || [])[tipos[i].paso === 2 ? 1 : 0] = i; }
  const pares = baraja(Object.keys(largas).filter(k => largas[k][0] != null && largas[k][1] != null).sort(), "l");
  const quiero = T >= 8 ? 2 : T >= 4 ? 1 : 0;
  for (const k of pares.slice(0, quiero)) if (out.length + 2 <= T) out.push(largas[k][0], largas[k][1]);
  for (const i of baraja(todas.filter(i => tipo(i) === "corta"), "c")) { if (out.length >= T) break; out.push(i); }
  return out;
}
/* El paso 1 que hay que hacer antes de la estación `i`, si es un paso 2 de una larga (o -1). */
export function antesTp(i, tipos) {
  const e = tipos && tipos[i];
  if (!e || e.tipo !== "larga" || e.paso !== 2) return -1;
  return tipos.findIndex(x => x && x.tipo === "larga" && (x.larga | 0) === (e.larga | 0) && x.paso !== 2);
}
const tpPares = new Map();
/* La clave que comparten el dueño de `llave` y el de la pública `pk`. */
export function parTp(llave, pk) {
  const c = llave + "|" + pk;
  if (!tpPares.has(c)) { if (tpPares.size > 600) tpPares.clear(); tpPares.set(c, secretoPr(llave, pk, 1)); }
  return tpPares.get(c);
}

/* ---------- el censo ---------- */
function tpPalabras(clave, L) {
  const w = [];
  for (let i = 0; w.length < L; i++) {
    const h = sha256hex(clave + ":" + i);
    for (let j = 0; j < 64 && w.length < L; j += 8) w.push(parseInt(h.substr(j, 8), 16) >>> 0);
  }
  return w;
}
const tpHex = w => w.map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
function tpDeHex(s, L) {
  if (typeof s !== "string" || s.length !== 8 * L || !/^[0-9a-f]*$/.test(s)) return null;
  const w = [];
  for (let i = 0; i < L; i++) w.push(parseInt(s.substr(8 * i, 8), 16) >>> 0);
  return w;
}
/* La máscara de `yo` en el censo `f`: la suma de las de todos es cero. */
export function mascaraTp(llave, f, yo, pks, L = TP_L) {
  const m = new Array(L).fill(0);
  for (const j in pks) {
    const o = +j;
    if (o === yo) continue;
    const K = parTp(llave, pks[j]);
    if (!K) continue;
    const w = tpPalabras("topo-m:" + K + ":" + f, L);
    for (let i = 0; i < L; i++) m[i] = (yo < o ? m[i] + w[i] : m[i] - w[i] + 4294967296) >>> 0;
  }
  return m;
}
/* Las públicas de los que están en un censo, por asiento. */
export function pksTp(js, part) {
  const o = {};
  for (const u of part) { const i = js.findIndex(x => x.uid === u); if (i >= 0) o[i] = js[i].pk; }
  return o;
}
/* Lo que sube cada uno: `{tareas, vivo, topo, luces, gen, derrumbe, radio}`
   más su máscara. `derrumbe` es la puerta pedida + 1 (0: ninguna). */
export const vectorTp = o => [Math.max(0, Math.floor(+o.tareas || 0)), o.vivo && o.topo ? 1 : 0, o.topo ? 1 : 0, o.luces ? 1 : 0, o.gen ? 1 : 0,
  Math.max(0, Math.min(64, Math.floor(+o.derrumbe || 0))), o.radio ? 1 : 0];
export function censoTp(est, js, uid, sec, o) {
  const C = est.censo, ll = llaveTp(sec.sem, sec.sal || "");
  const m = mascaraTp(ll, C.f, est.idx[uid], pksTp(js, C.part));
  return tpHex(vectorTp(o).map((x, i) => (x + m[i]) >>> 0));
}
/* El vector en claro de un participante, con su llave. */
export function claroTp(llave, C, js, u) {
  const w = tpDeHex(C.v[u], TP_L), i = js.findIndex(x => x.uid === u);
  if (!w || i < 0) return null;
  const m = mascaraTp(llave, C.f, i, pksTp(js, C.part));
  return w.map((x, k) => (x - m[k] + 4294967296) >>> 0);
}
/* Un total: lo que pase de 2³¹ es una resta tramposa y vale cero. */
const tpVal = x => x >= 2147483648 ? 0 : x;

/* Quién atacó, sellado con la llave de la víctima. */
const tpPorClave = llave => parseInt(sha256hex("topo-por:" + llave).slice(0, 8), 16) >>> 0;
export const porTp = (llave, asiento) => (((asiento + 1) ^ tpPorClave(llave)) >>> 0).toString(16).padStart(8, "0");
export function abrePorTp(llave, por) {
  if (typeof por !== "string" || !/^[0-9a-f]{8}$/.test(por)) return -1;
  return (((parseInt(por, 16) ^ tpPorClave(llave)) >>> 0) - 1);
}

/* La carta de papel de un asiento, con su llave de reparto. */
const tpRolMemo = new Map();
export function abreRolTp(R, llaveRep, asiento) {
  if (!R || !R.mano) return null;
  const c = R.mano.slice(0, 40) + llaveRep + asiento;
  if (!tpRolMemo.has(c)) {
    const id = (abreManoPr(R.mano, llaveRep, R.orden.length, R.orden.length, asiento) || [null])[0];
    if (tpRolMemo.size > 400) tpRolMemo.clear();
    tpRolMemo.set(c, id == null ? null : id < R.topos ? "topo" : "tecnico");
  }
  return tpRolMemo.get(c);
}
/* El papel de `uid` con su semilla (`{sem, sal}`); null si no hay mano todavía. */
export function rolTp(est, uid, sec) {
  const R = est && est.reparto;
  if (!R || !R.mano || !sec) return null;
  const a = R.orden.indexOf(uid);
  if (a < 0) return null;
  return abreRolTp(R, llaveRepTp(llaveTp(sec.sem, sec.sal), R.e), a);
}

const tpMemo = new WeakMap();
export function redTopo(p, js = jugadoresDe(p), listos = true) {
  const n = js.length, ids = js.map(j => j.uid), idx = {};
  ids.forEach((u, i) => { idx[u] = i; });
  const T = tareasTp(p);
  const base = {
    n, T, idx, topos: toposTp(p, n), tt: tiemposTp(p), fase: listos ? "jugando" : "espera", etapa: "reparto",
    reloj: 0, epoca: 0, rondas: 0, vivos: {}, muertos: {}, fuera: {}, debe: [], hist: [],
    progreso: 0, total: 0, toposVivos: null, censo: null, censos: [], cuerpos: [], tramo: null, tramos: [],
    reunion: null, votaciones: [], expulsion: null, sabotaje: null, finSab: 0, botones: {},
    reparto: null, semillas: {}, roles: {}, ganador: "", motivo: "",
    nombresEq: { topos: "Topo", tecnicos: "Champi" }
  };
  for (const u of ids) base.vivos[u] = true;
  if (!listos) return base;
  const J = jugadasDe(p);
  const clave = ids.join(",") + "#" + T + base.topos + "#" + base.tt.enfria + "," + base.tt.reunion + "#" + J.length + "#" + (J.length ? J[J.length - 1].k : "");
  const mk = p.jugadas && typeof p.jugadas === "object" ? p.jugadas : null;
  const memo = mk && tpMemo.get(mk);
  if (memo && memo.clave === clave) return memo.est;
  const S = base;
  const activos = () => ids.filter(u => !S.fuera[u]);
  const vivosAct = () => activos().filter(u => S.vivos[u]);
  const H = (e, x = {}) => S.hist.push({ i: S.hist.length, e, t: S.reloj, ...x });
  const pk = u => (js[idx[u]] || {}).pk;

  const nuevoReparto = () => {
    const orden = activos(), m = orden.length;
    S.reparto = { e: S.epoca, orden, topos: toposTp(p, m), paso: 0, x: barajaPr(m), mano: null };
    S.topos = S.reparto.topos;
    S.etapa = "reparto";
    S.debe = orden.length ? [orden[0]] : [];
  };
  const acaba = (ganador, motivo) => {
    if (S.fase === "fin") return;
    S.fase = "fin"; S.etapa = "fin"; S.ganador = ganador; S.motivo = motivo; S.debe = [];
    S.reunion = null; S.expulsion = null; S.sabotaje = null;
    H("fin", { ganador, motivo });
  };
  const abreCenso = t => {
    S.censo = { r: S.rondas, f: "c" + S.rondas + "." + S.epoca, part: activos(), v: {}, desde: t, vivos: { ...S.vivos }, sucio: false };
    S.rondas++;
  };
  const ensucia = () => { if (S.censo) S.censo.sucio = true; };
  const empiezaTramo = t => {
    S.etapa = "juego"; S.tramo = { desde: t, n: S.tramos.length }; S.tramos.push(t);
    S.cuerpos = []; S.expulsion = null;
    H("tramo");
  };
  const numeros = () => {
    if (S.toposVivos === null) return false;
    if (S.toposVivos <= 0) { acaba("eq:tecnicos", "limpio"); return true; }
    if (S.toposVivos >= vivosAct().length - S.toposVivos) { acaba("eq:topos", "mayoria"); return true; }
    return false;
  };
  const cierraReunion = t => {
    const R = S.reunion, cuenta = {};
    let salta = 0;
    for (const u of vivosAct()) {
      const a = R.votos[u];
      if (a && S.vivos[a] && !S.fuera[a]) cuenta[a] = (cuenta[a] || 0) + 1; else salta++;
    }
    const max = Math.max(0, ...Object.values(cuenta));
    const tope = Object.keys(cuenta).filter(u => cuenta[u] === max);
    const exp = max > 0 && tope.length === 1 && salta < max ? tope[0] : "";
    S.votaciones.push({ desde: R.desde, t, uid: R.uid, cuerpo: R.cuerpo, votos: { ...R.votos }, cuenta, salta, expulsado: exp });
    H("votacion", { n: S.votaciones.length - 1, uid: exp });
    if (exp) {
      S.vivos[exp] = false;
      S.muertos[exp] = { t, como: "expulsado" };
      ensucia();
    }
    S.reunion = null; S.cuerpos = [];
    S.etapa = "expulsion";
    S.expulsion = { uid: exp, desde: t, hasta: t + S.tt.expulsion };
  };
  /* Lo que pasa solo con el tiempo, al llegar una jugada con una hora posterior. */
  const avanza = t => {
    for (let k = 0; k < 4 && S.fase !== "fin"; k++) {
      if (S.etapa === "reunion" && t >= S.reunion.hasta) cierraReunion(S.reunion.hasta);
      else if (S.etapa === "expulsion" && t >= S.expulsion.hasta) empiezaTramo(S.expulsion.hasta);
      else if (S.etapa === "juego" && S.sabotaje && S.sabotaje.tipo === "gen" && t >= S.sabotaje.hasta) acaba("eq:topos", "generador");
      else if (S.etapa === "juego" && S.sabotaje && S.sabotaje.tipo === "derrumbe" && t >= S.sabotaje.hasta) {
        S.finSab = S.sabotaje.hasta; S.sabotaje = null;
        H("reparado", { tipo: "derrumbe", uid: "" });
      }
      else break;
    }
  };
  const cierraCenso = t => {
    const C = S.censo, tot = new Array(TP_L).fill(0);
    for (const u of C.part) {
      const w = tpDeHex(C.v[u], TP_L);
      for (let i = 0; i < TP_L; i++) tot[i] = (tot[i] + w[i]) >>> 0;
    }
    const v = tot.map(tpVal);
    S.censos.push({ f: C.f, part: C.part.slice(), v: { ...C.v }, vivos: C.vivos, desde: C.desde, t, sucio: C.sucio });
    S.total = Math.max(0, (C.part.length - Math.min(v[2], C.part.length)) * T);
    S.progreso = Math.min(S.total, v[0]);
    if (!C.sucio) S.toposVivos = v[1];
    abreCenso(t);
    if (S.total && S.progreso >= S.total) { acaba("eq:tecnicos", "tareas"); return; }
    if (!C.sucio && numeros()) return;
    if (S.etapa === "juego" && !S.sabotaje && (v[3] || v[4] || v[5] || v[6]) &&
        t - S.tramo.desde >= S.tt.inicio && t - S.finSab >= S.tt.sabEspera) {
      /* Si dos topos piden cosas distintas a la vez, gana el más grave. */
      const tipo = v[4] ? "gen" : v[3] ? "luces" : v[6] ? "radio" : "derrumbe";
      S.sabotaje = { tipo, desde: t, hasta: tipo === "gen" ? t + S.tt.gen : tipo === "derrumbe" ? t + S.tt.derrumbe : 0, paneles: {} };
      /* La puerta: la pedida (si los dos topos piden, la suma; la pantalla la reduce al número de puertas). */
      if (tipo === "derrumbe") S.sabotaje.puerta = v[5] - 1;
      H("sabotaje", { tipo });
    }
  };

  const sale = u => {
    if (S.fuera[u] || idx[u] === undefined) return;
    S.fuera[u] = true;
    S.epoca++;
    if (S.fase === "fin") return;
    if (activos().length < 2) { acaba(activos()[0] || "", "abandono"); return; }
    if (S.etapa === "reparto") { nuevoReparto(); return; }
    /* El censo abierto se rehace sin él: sus máscaras ya no se anularían. */
    if (S.censo) { const r = S.censo.r, d = S.censo.desde; S.rondas = r; abreCenso(d); S.censo.sucio = true; }
    if (S.etapa === "reunion") {
      delete S.reunion.votos[u];
      if (vivosAct().every(x => S.reunion.votos[x] !== undefined)) cierraReunion(S.reloj);
    }
  };

  H("empieza", { topos: S.topos });
  nuevoReparto();
  for (const j of J) {
    const u = j.uid;
    if (j.t === "s") {
      if (!S.semillas[u] && idx[u] !== undefined && j.sem != null && pkTp(j.sem, j.sal || "") === pk(u)) S.semillas[u] = { sem: j.sem, sal: j.sal || "" };
      continue;
    }
    if (S.fase === "fin") continue;
    if (Number.isFinite(j.at)) S.reloj = Math.max(S.reloj, j.at);
    const t = S.reloj;
    if (S.etapa !== "reparto") avanza(t);
    if (S.fase === "fin") continue;
    if (+j.k >= TP_MAX_JUGADAS) { acaba("", "eterna"); continue; }
    if (j.t === "abandona") {
      if (idx[u] === undefined || S.fuera[u]) continue;
      H("abandona", { uid: u, expulsado: !!j.expulsado, vivo: !!S.vivos[u] });
      sale(u);
      continue;
    }
    if (idx[u] === undefined || S.fuera[u]) continue;
    if (S.etapa === "reparto") {
      if (j.t !== "mezcla" && j.t !== "quita") continue;
      const R = S.reparto, m = R.orden.length;
      if (j.e !== R.e || typeof j.x !== "string" || j.x.length !== 64 * m) continue;
      const paso = R.paso;
      if ((paso < m ? "mezcla" : "quita") !== j.t || R.orden[paso % m] !== u) continue;
      R.x = j.x; R.paso++;
      if (R.paso < 2 * m) { S.debe = [R.orden[R.paso % m]]; continue; }
      R.mano = R.x;
      S.toposVivos = R.topos;
      S.total = (m - R.topos) * T;
      S.debe = [];
      H("reparte");
      empiezaTramo(t);
      abreCenso(t);
      continue;
    }
    if (j.t === "c") {
      const C = S.censo;
      if (!C || j.f !== C.f || !C.part.includes(u) || C.v[u] || !tpDeHex(j.v, TP_L)) continue;
      C.v[u] = j.v;
      if (C.part.every(x => C.v[x])) cierraCenso(t);
      continue;
    }
    if (j.t === "muere") {
      if (S.etapa !== "juego" || !S.vivos[u]) continue;
      const x = Number.isFinite(+j.x) ? +j.x : 0, y = Number.isFinite(+j.y) ? +j.y : 0;
      S.vivos[u] = false;
      S.muertos[u] = { t, x, y, como: "atacado", por: typeof j.por === "string" ? j.por.slice(0, 8) : "" };
      S.cuerpos.push({ uid: u, x, y });
      ensucia();
      H("muere", { uid: u });
      continue;
    }
    if (j.t === "reunion") {
      if (S.etapa !== "juego" || !S.vivos[u]) continue;
      const cuerpo = typeof j.cuerpo === "string" && j.cuerpo ? j.cuerpo : "";
      if (cuerpo) { if (!S.cuerpos.some(c => c.uid === cuerpo)) continue; }
      else if (S.botones[u] || (S.sabotaje && S.sabotaje.tipo === "gen") || t - S.tramo.desde < S.tt.boton) continue;
      if (!cuerpo) S.botones[u] = true;
      if (S.sabotaje) { S.sabotaje = null; S.finSab = t; }
      S.etapa = "reunion";
      S.reunion = { uid: u, cuerpo, desde: t, charla: t + S.tt.charla, hasta: t + S.tt.reunion, votos: {} };
      H("reunion", { uid: u, cuerpo });
      continue;
    }
    if (j.t === "vota") {
      const R = S.reunion;
      if (S.etapa !== "reunion" || !S.vivos[u] || R.votos[u] !== undefined || t < R.charla - 1500) continue;
      const a = typeof j.a === "string" ? j.a : "";
      if (a && (!S.vivos[a] || S.fuera[a] || idx[a] === undefined)) continue;
      R.votos[u] = a;
      H("vota", { uid: u });
      if (vivosAct().every(x => R.votos[x] !== undefined)) cierraReunion(t);
      continue;
    }
    if (j.t === "repara") {
      const B = S.sabotaje;
      if (S.etapa !== "juego" || !B || !S.vivos[u]) continue;
      if ((j.s === "luces" && B.tipo === "luces") || (j.s === "radio" && B.tipo === "radio") || (j.s === "derrumbe" && B.tipo === "derrumbe")) {
        S.sabotaje = null; S.finSab = t;
        H("reparado", { tipo: B.tipo, uid: u });
      } else if (j.s === "gen" && B.tipo === "gen" && (j.p === 0 || j.p === 1) && !B.paneles[j.p] && !Object.values(B.paneles).includes(u)) {
        B.paneles[j.p] = u;
        if (B.paneles[0] && B.paneles[1]) {
          S.sabotaje = null; S.finSab = t;
          H("reparado", { tipo: "gen", uid: u, uids: [B.paneles[0], B.paneles[1]] });
        }
      }
      continue;
    }
  }
  /* Los papeles, de quien ya reveló su semilla. */
  if (S.reparto && S.reparto.mano) {
    for (const u in S.semillas) {
      const r = rolTp(S, u, S.semillas[u]);
      if (r) S.roles[u] = r;
    }
  }
  if (S.etapa === "reunion") S.debe = vivosAct().filter(u => S.reunion.votos[u] === undefined);
  else if (S.etapa !== "reparto") S.debe = [];
  if (mk) tpMemo.set(mk, { clave, est: S });
  return S;
}

/* Para `ganoEn`: el equipo de cada uno, de los papeles ya revelados. */
const tpEquiposMemo = new WeakMap();
export function equiposTopo(p) {
  if (!p) return {};
  const k = p.jugadas || p;
  if (tpEquiposMemo.has(k)) return tpEquiposMemo.get(k);
  const est = redTopo(p, jugadoresDe(p), true), eq = {};
  for (const u in est.roles) eq[u] = est.roles[u] === "topo" ? "topos" : "tecnicos";
  if (typeof k === "object") tpEquiposMemo.set(k, eq);
  return eq;
}

/* ---------- la auditoría ---------- */
export function auditaTopo(p, est) {
  const js = jugadoresDe(p), ids = js.map(j => j.uid);
  const out = [], malo = new Set();
  const marca = (u, que) => { const k = u + ":" + que; if (!malo.has(k)) { malo.add(k); out.push({ uid: u, que }); } };
  const ll = {};
  for (const u in est.semillas) ll[u] = llaveTp(est.semillas[u].sem, est.semillas[u].sal);
  for (const u of ids) if (!ll[u] && !est.fuera[u]) marca(u, "oculta");
  const R = est.reparto;
  if (!R || !R.mano) return out;
  /* El reparto: cada mezcla y cada quita, con la llave de quien la hizo. */
  const m = R.orden.length;
  let prev = barajaPr(m);
  for (const j of jugadasDe(p)) {
    if ((j.t !== "mezcla" && j.t !== "quita") || j.e !== R.e) continue;
    const u = j.uid, a = R.orden.indexOf(u);
    if (ll[u] && a >= 0) {
      const lr = llaveRepTp(ll[u], R.e);
      const esp = j.t === "mezcla" ? mezclaPr(prev, lr, m) : quitaPr(prev, lr, m, m, a);
      if (esp !== j.x) marca(u, "reparto");
    }
    prev = j.x;
    if (prev === R.mano) break;
  }
  const roles = est.roles, T = est.T;
  const muertoAntes = (u, t) => !!est.muertos[u] && est.muertos[u].t <= t;
  /* Cada censo, con la llave de cada uno. */
  const antes = {};
  for (const C of est.censos) {
    for (const u of C.part) {
      if (!ll[u] || !roles[u]) continue;
      const v = claroTp(ll[u], C, js, u);
      if (!v) { marca(u, "censo"); continue; }
      const topo = roles[u] === "topo";
      if (v[2] !== (topo ? 1 : 0) || v[1] > 1) marca(u, "censo");
      else if (!topo && v[1]) marca(u, "censo");
      else if (topo && C.vivos[u] && !muertoAntes(u, C.t) && !v[1]) marca(u, "censo");
      else if (topo && !C.vivos[u] && v[1]) marca(u, "censo");
      if (topo ? v[0] !== 0 : (v[0] > T || v[0] < (antes[u] || 0))) marca(u, "tarea");
      antes[u] = v[0];
      if (v[3] > 1 || v[4] > 1 || v[6] > 1 || v[5] > 64 || ((v[3] || v[4] || v[5] || v[6]) && !topo)) marca(u, "sabotaje");
    }
  }
  /* Cada muerte: quién atacó, si era topo y si respetó la espera. */
  const ataques = {};
  for (const j of jugadasDe(p)) {
    if (j.t !== "muere") continue;
    const M = est.muertos[j.uid];
    if (!M || M.como !== "atacado" || !ll[j.uid]) continue;
    const a = abrePorTp(ll[j.uid], M.por), k = ids[a];
    if (!k || k === j.uid) { marca(j.uid, "cae"); continue; }
    if (!roles[k]) continue;
    if (roles[k] !== "topo" || muertoAntes(k, M.t - 1)) { marca(k, "ataque"); continue; }
    (ataques[k] = ataques[k] || []).push(M.t);
  }
  const holgura = 2500;
  for (const k in ataques) {
    let ult = -Infinity;
    for (const t of ataques[k].sort((a, b) => a - b)) {
      const tramo = Math.max(-Infinity, ...est.tramos.filter(x => x <= t));
      const TT = est.tt || TP_T;
      const ok = t - tramo >= TT.enfria0 - holgura && (ult < tramo || t - ult >= TT.enfria - holgura);
      if (!ok) marca(k, "espera");
      ult = t;
    }
  }
  return out;
}

/* ---------- Dibuja Pro ----------
   (Se llamó «Teléfono Garabato» hasta diciembre de 2026. Por dentro sigue
   siendo `garabato`: ese id está en las reglas, los puntajes, los logros,
   los favoritos y las partidas guardadas, y cambiarlo los perdería.)

   Dos juegos en uno, según la variante:

   1. **El cuaderno que pasa.** Cada uno abre un cuaderno (su «álbum») con
   una frase, y el cuaderno da la vuelta a la mesa. Quien lo recibe dibuja
   lo que dice la frase; el siguiente ve solo ese dibujo y escribe qué
   cree que es; el siguiente dibuja eso… Al final se abren los cuadernos
   uno por uno, se ve cómo se descompuso la idea, y cada uno le da un ❤ a
   su parte favorita de cada cuaderno. Gana quien junta más.

   Hay un paso por jugador (`pasos` = cuántos se sentaron), así que cada
   cuaderno pasa una vez por cada mano. En el paso `k` el asiento `i`
   trabaja en el cuaderno `(i - k) mod n` (`albumGarabato`): el de la
   izquierda le pasa el suyo. Qué se hace en cada paso lo dice la
   variante (`tipoPasoGarabato`): escribir, dibujar, adivinar, copiar de
   memoria, agregar una capa o dibujar el cuadro siguiente.

   2. **En vivo** (`variante: "vivo"`). Por turnos, uno elige una palabra
   entre tres y la dibuja a la vista de todos mientras los demás escriben
   qué es. Antes se acierta, más puntos; y quien dibuja gana el promedio
   de lo que ganó la mesa. Lo lleva `redVivoGarabato`.

   Las jugadas de los cuadernos:
   - `arranca {at}` abre el primer paso (la escribe sola la pantalla del
     primer asiento, en relevo, como en Memazo).
   - `paso {k, x | d, at}`: lo de cada uno en el paso `k`. `x` es texto
     (escribir, adivinar), `d` es un dibujo codificado
     (`garabato-trazos.js`: solo letras, cifras, `-` y `_`). Vale la
     última que llegue antes de que se cierre el paso: se puede corregir.
   - `corazon {a, w, i, at}`: en la vitrina `a`, un ❤ a la entrada `i` del
     cuaderno `w` (en todas las variantes `w === a`, salvo en las de una
     sola obra, que tienen una sola vitrina con todos). `i = -1` es
     «paso». Vale el primero de cada uno, nunca a lo propio, y no antes
     de que la vitrina haya enseñado todo (`est.visto`).
   - `salta {a, at}`: «ya, muéstralo todo». Con más de la mitad de la mesa,
     la vitrina se da por vista en ese momento.
   - `cierra {e, k | a, at}`: cierra el paso o la vitrina por reloj (o
     porque ya no falta nadie tras un `abandona`).
   Las de En vivo están junto a su reductor. Igual que en Memazo, la hora
   de la jugada que cierra una etapa abre la siguiente, y por eso todas
   llevan `at` (las reglas la atan a la hora del servidor). Los dibujos y
   las palabras viajan en el registro y cualquiera puede verlos con las
   herramientas del navegador antes de tiempo: es un juego de risa entre
   amigos, no de apuestas. */
export const GB_VARIANTES = {
  clasico: { n: "Clásico", ico: "✏️", r: "Escribe, dibuja, adivina…", d: "Escribe una frase, dibuja la que te llega, adivina el dibujo… y así hasta el final." },
  vivo: { n: "En vivo", ico: "📡", r: "Uno dibuja y los demás adivinan", d: "Por turnos, uno dibuja una palabra a la vista de todos y los demás escriben qué es. Antes aciertas, más puntos." },
  frase: { n: "Frase sorpresa", ico: "🎁", r: "La primera frase la pone el juego", d: "La primera frase la pone el juego: todos empiezan dibujando." },
  retratos: { n: "Retratos", ico: "🧑‍🎨", r: "Dibuja a otro de la mesa", d: "A cada uno le toca dibujar a otro jugador, con el doble de tiempo. Después se vota el mejor retrato." },
  linea: { n: "De un trazo", ico: "〰️", r: "Sin levantar el lápiz", d: "El clásico, pero cada dibujo se hace de una sola línea: si levantas el lápiz, se acabó." },
  tres: { n: "Tres colores", ico: "🎨", r: "Solo tres colores, y al azar", d: "El clásico, pero en cada dibujo te tocan tres colores al azar y nada más." },
  espejo: { n: "Espejo", ico: "🦋", r: "Todo lo que dibujas se duplica", d: "El clásico, pero la hoja es un espejo: lo que dibujas de un lado aparece también en el otro." },
  alreves: { n: "Al revés", ico: "🔄", r: "Se empieza con un dibujo libre", d: "Se empieza con un dibujo libre; el siguiente adivina qué es." },
  ciegas: { n: "A ciegas", ico: "🙈", r: "No ves tus trazos al dibujar", d: "Como el clásico, pero mientras dibujas no ves tus trazos." },
  memoria: { n: "De memoria", ico: "🧠", r: "Copia el dibujo sin verlo", d: "Miras el dibujo del anterior unos segundos y lo copias sin verlo." },
  capas: { n: "Entre todos", ico: "🧩", r: "Cada uno agrega algo encima", d: "Cada uno agrega algo encima del dibujo que le llega." },
  animacion: { n: "Animación", ico: "🎞️", r: "Un cuadro cada uno: una película", d: "Cada uno dibuja el cuadro siguiente: al final se ve como una película." },
  cuento: { n: "Cuento encadenado", ico: "📜", r: "Solo frases: un cuento a ciegas", d: "Solo frases: cada uno sigue el cuento viendo solo la línea anterior." },
  obra: { n: "Obra maestra", ico: "🖼️", r: "Un dibujo, el doble de tiempo", d: "Un solo dibujo con el doble de tiempo; después se vota el mejor." },
  relampago: { n: "Relámpago", ico: "⚡", r: "25 s para dibujar, 15 para escribir", d: "El clásico con muy poco tiempo: 25 s para dibujar y 15 para escribir." }
};
export const GB_TIEMPOS = [45, 60, 90, 120, 180];
export const GB_VUELTAS = [1, 2, 3];      // En vivo: cuántas veces dibuja cada uno
export const GB_ESCRIBIR_S = 40;          // para escribir o adivinar
export const GB_CUENTO_S = 60;            // cada línea del cuento
export const GB_RELAMPAGO = { dibujo: 25, texto: 15 };
export const GB_INTRO_MS = 4000;          // «Repartiendo cuadernos»
export const GB_PASA_MS = 2500;           // el cuaderno pasa a la mano siguiente
export const GB_MIRAR_MS = 8000;          // De memoria: lo que se ve el dibujo antes de copiarlo
export const GB_TAPA_MS = 2000;           // la tapa de cada cuaderno antes de abrirlo
export const GB_VOTO_MS = 20000;          // para dar el ❤ cuando ya se vio todo
export const GB_ELIGE_MS = 12000;         // En vivo: para elegir la palabra
export const GB_MUESTRA_MS = 7000;        // En vivo: la palabra y los puntos al cerrar un turno
export const GB_LARGO = 100, GB_LARGO_CUENTO = 180, GB_LARGO_INTENTO = 40;
export const GB_DIB_MAX = 48000;          // caracteres de un dibujo codificado (la «tinta»)
export const GB_INTENTOS_MAX = 60;        // En vivo: respuestas por persona y turno
export const varianteGarabato = p => tiene(GB_VARIANTES, p && p.variante) ? p.variante : "clasico";
export const tiempoGarabato = p => GB_TIEMPOS.includes(Number(p && p.tiempo)) ? Number(p.tiempo) : 90;
export const vueltasGarabato = p => GB_VUELTAS.includes(Number(p && p.vueltas)) ? Number(p.vueltas) : 2;
export const esDibujoGarabato = t => t === "dibuja" || t === "copia" || t === "capa" || t === "cuadro" || t === "vivo";
/* Las variantes cuya primera frase la pone el juego. */
export const fraseDadaGarabato = v => v === "frase" || v === "memoria" || v === "obra";
/* Las de un solo dibujo por persona y una sola galería al final. */
export const unaObraGarabato = v => v === "obra" || v === "retratos";

export function tipoPasoGarabato(v, k) {
  if (v === "cuento") return "escribe";
  if (v === "animacion") return "cuadro";
  if (unaObraGarabato(v)) return "dibuja";
  if (v === "memoria") return k === 0 ? "dibuja" : "copia";
  if (v === "capas") return k === 0 ? "escribe" : "capa";
  const dibujando = v === "frase" || v === "alreves";
  if (k === 0) return dibujando ? "dibuja" : "escribe";
  return (k % 2 === 1) === dibujando ? "adivina" : "dibuja";
}
export const albumGarabato = (i, k, n) => (((i - k) % n) + n) % n;
export const pasosGarabato = (v, n) => unaObraGarabato(v) ? 1 : n;

/* Cuánto dura un paso de ese tipo (sin el rato en que el cuaderno pasa de mano). */
export function duracionGarabato(v, tiempo, tipo) {
  const dibujo = esDibujoGarabato(tipo);
  if (v === "relampago") return (dibujo ? GB_RELAMPAGO.dibujo : GB_RELAMPAGO.texto) * 1000;
  if (!dibujo) return (v === "cuento" ? GB_CUENTO_S : GB_ESCRIBIR_S) * 1000;
  if (unaObraGarabato(v)) return Math.min(300, tiempo * 2) * 1000;
  return tiempo * 1000 + (tipo === "copia" ? GB_MIRAR_MS : 0);
}
/* Cuánto se queda en pantalla cada entrada de una vitrina: un dibujo se
   vuelve a dibujar trazo a trazo y pide más rato que una frase. */
export function duraEntradaGarabato(v, i) {
  if (v === "animacion") return 900;
  if (unaObraGarabato(v)) return 2400;
  if (v === "cuento") return 2800;
  return esDibujoGarabato(tipoPasoGarabato(v, i)) ? 4000 : 2400;
}
/* A qué rato de abrirse la vitrina se destapa cada entrada, y al final
   (el último número) cuándo ya se vio todo. */
export function guionAlbumGarabato(v, entradas) {
  const g = [];
  let t = GB_TAPA_MS;
  for (let i = 0; i < entradas; i++) { g.push(t); t += duraEntradaGarabato(v, i); }
  g.push(t);
  return g;
}
export const revelaAlbumGarabato = (v, entradas) => guionAlbumGarabato(v, entradas)[entradas];
export const duracionAlbumGarabato = (v, entradas) => revelaAlbumGarabato(v, entradas) + GB_VOTO_MS;

export function textoGarabato(x, largo = GB_LARGO) {
  if (typeof x !== "string") return null;
  const t = x.replace(/\s+/g, " ").trim().slice(0, largo);
  return t || null;
}
export const dibujoValidoGarabato = d => typeof d === "string" && d.length > 0 && d.length <= GB_DIB_MAX && /^[A-Za-z0-9_-]+$/.test(d);

/* Tres colores: los que le tocan al asiento `i` en el paso `k`. El primero
   siempre es oscuro (sin él no hay contorno) y los otros dos son vivos y
   distintos entre sí. */
const GB_OSCUROS = ["#000000", "#283593", "#5d4037", "#7f1d1d", "#2e7d32", "#4b5563"];
const GB_VIVOS = ["#e53935", "#fb8c00", "#fdd835", "#7cb342", "#4dd0e1", "#1e88e5", "#8e24aa", "#ff5d8f", "#ce93d8", "#f5cba7"];
export function coloresGarabato(semilla, k, i) {
  const r = rng(((Number(semilla) >>> 0) ^ Math.imul(k + 1, 0x9e3779b1) ^ Math.imul(i + 1, 0x85ebca6b)) >>> 0);
  return [GB_OSCUROS[Math.floor(r() * GB_OSCUROS.length)], ...mezcla(GB_VIVOS, r).slice(0, 2)];
}

/* Las frases que pone el juego (Frase sorpresa, De memoria, Obra maestra,
   y el 🎲 «dame una idea» al escribir). Cosas que se pueden dibujar y
   que se descomponen bien. */
export const GB_FRASES = [
  "Un perro paseando a su dueño", "Una vaca en la playa", "El sol con lentes de sol", "Un pingüino en el desierto",
  "Una pizza con piernas", "Un gato astronauta", "Un dinosaurio en bicicleta", "Una abuela haciendo skate",
  "Un pulpo tocando batería", "Un fantasma con resfrío", "Una sirena en la micro", "Un robot regando plantas",
  "Un elefante en un ascensor", "Una tortuga ganando una carrera", "Un vampiro en el dentista", "Un pez en una pecera dentro de otra pecera",
  "Un caracol con turbo", "Un cactus que quiere un abrazo", "Un unicornio atrapado en el taco", "Una empanada volando",
  "Un completo gigante", "Un huaso bailando cueca", "Un cóndor sobre la cordillera", "Una sopaipilla bajo la lluvia",
  "Un oso polar con calor", "Un mago sacando un conejo de un zapato", "Un caballero peleando con un dragón chico", "Una banana resbalando con una persona",
  "Un árbol con calcetines", "Un volcán estornudando", "Un tiburón vegetariano", "Una nube llorando arcoíris",
  "Un rey sin corona", "Una jirafa con bufanda", "Un perro que se cree gato", "Un payaso triste en el trabajo",
  "Un pirata con miedo al agua", "Una gallina cruzando la calle", "Un hámster en el gimnasio", "Una momia en la lavandería",
  "Un extraterrestre pidiendo direcciones", "Un panda haciendo yoga", "Un zombi en una cita", "Un mono comiendo una manzana",
  "Una bruja en scooter", "Un ninja en la feria", "Un chef persiguiendo un pollo", "Una estrella de mar con bronceado",
  "Un lápiz dibujando otro lápiz", "Un sapo con corona", "Un ratón asustando a un elefante", "Una ballena en una piscina",
  "Un caballo en patines", "Una manzana mordida por un gusano", "Un bombero rescatando a un gato", "Un abuelo jugando videojuegos",
  "Un globo escapando", "Una casa con patas de gallina", "Un cocodrilo en el dentista", "Un hombre de nieve derritiéndose",
  "Un cohete hecho de queso", "Una llama escupiendo", "Una hormiga cargando una hamburguesa", "Un faro en medio del desierto",
  "Un futbolista metiendo un autogol", "Un búho trasnochado", "Un pato con paraguas", "Un camello con tres jorobas",
  "Un mosquito gigante", "Una araña tejiendo un chaleco", "Un barco en una tina", "Un tren pasando por la cocina",
  "Una vela de cumpleaños apagándose", "Un DJ en una granja", "Un científico loco", "Un helado derritiéndose al sol",
  "Una lechuza leyendo el diario", "Un cerdo volando", "Una ardilla robando una nuez", "Un rinoceronte en tutú",
  "Un surfista en una ola gigante", "Un gato tirando cosas de la mesa", "Una fiesta de cumpleaños de un fantasma", "Un taxi lleno de pingüinos",
  "Un caballero sin caballo", "Una flor regando a una persona", "Un detective buscando sus lentes", "Una tormenta dentro de una taza",
  "Un perro con corbata en una reunión", "Un camarón haciendo pesas", "Una bicicleta para cinco", "Un mapache revisando la basura",
  "Una sandía explotando", "Un koala dormido en el trabajo", "Un espantapájaros asustado", "Una guitarra en llamas",
  "Un ovni abduciendo una vaca", "Una langosta con guantes de box", "Un pastel de tres pisos cayéndose", "El Viejito Pascuero de vacaciones",
  "Un dentista sacándole una muela a un tiburón", "Un astronauta colgando la ropa en la Luna", "Una oveja contando personas para dormir", "Un calcetín buscando a su pareja",
  "Un semáforo enamorado", "Una paloma manejando un taxi", "Un gato en una reunión de trabajo", "Un dragón apagando velas",
  "Una zanahoria persiguiendo a un conejo", "Un fantasma sacándose una selfie", "Un oso en la peluquería", "Una medusa con paraguas",
  "Un pan tostado tomando sol", "Una vaca saltando la cuerda", "Un volcán de mermelada", "Un esqueleto comiendo helado",
  "Una cebra en un paso de cebra", "Un cangrejo cortando el pelo", "Una luna con sueño", "Un tenedor peleando con una cuchara",
  "Un superhéroe con miedo a las arañas", "Una lechuga en el gimnasio", "Un pingüino vendiendo helados", "Un robot llorando con una teleserie",
  "Una tortuga con prisa", "Un vikingo en una tina", "Un perezoso atrasado al trabajo", "Una rana tocando el piano",
  "Un computador con fiebre", "Un hipopótamo haciendo ballet", "Una palta en una entrevista de trabajo", "Un choclo haciendo cabritas",
  "Un pudú con zapatillas", "Un metro lleno de fantasmas", "Una abeja alérgica al polen", "Un topo con linterna",
  "Una taza de té tomando café", "Un rey en el supermercado", "Una serpiente con bufanda", "Un murciélago con insomnio",
  "Un castillo de arena con ascensor", "Una hamburguesa a dieta", "Un pez aprendiendo a nadar", "Una estatua rascándose la nariz",
  "Un canguro con el bolsillo roto", "Un dinosaurio jugando a la escondida", "Una mosca en primera clase", "Un pirata buscando el control remoto"
];
export function fraseGarabato(semilla, a, vuelta = 0) {
  const b = mezcla(GB_FRASES.map((_, i) => i), rng(((Number(semilla) >>> 0) ^ 0x6b1d5a3f) >>> 0));
  return GB_FRASES[b[(a + vuelta * 7) % b.length]];
}

/* Las palabras de En vivo, por dificultad: en cada turno se ofrece una de
   cada columna y las difíciles pagan un poco más. */
export const GB_PALABRAS = {
  facil: ("sol,luna,casa,perro,gato,árbol,flor,pez,auto,avión,barco,bicicleta,pelota,zapato,sombrero,manzana,plátano,pizza,helado,huevo,queso,zanahoria,uvas,sandía,taza,cuchara,cama,silla,mesa,puerta," +
    "ventana,llave,libro,lápiz,tijeras,reloj,teléfono,lentes,corona,corazón,estrella,nube,lluvia,arcoíris,fuego,montaña,playa,isla,globo,regalo,torta,vela,fantasma,robot,cohete,serpiente,araña,mariposa,abeja,caracol," +
    "tortuga,conejo,ratón,vaca,cerdo,oveja,pato,gallina,león,elefante,jirafa,pingüino,pulpo,tiburón,ballena,dinosaurio,ojo,mano,nariz,diente,calcetín,pantalón,paraguas,guitarra,tambor,campana,martillo,escalera,tren,semáforo").split(","),
  medio: ("empanada,completo,sopaipilla,volantín,trompo,mochila,ampolleta,enchufe,refrigerador,lavadora,microondas,tostadora,aspiradora,ventilador,ascensor,espejo,almohada,ducha,tina,cepillo de dientes,peineta,maleta,brújula,mapa,carpa,fogata," +
    "volcán,cascada,desierto,puente,faro,castillo,molino,iglú,pirámide,cementerio,hospital,aeropuerto,circo,zoológico,biblioteca,peluquería,dentista,bombero,policía,pirata,astronauta,mago,payaso,bruja,vampiro,momia,zombi,sirena,dragón,unicornio," +
    "canguro,camello,cocodrilo,murciélago,búho,loro,flamenco,erizo,ardilla,zorro,cangrejo,medusa,hormiga,mosquito,cóndor,pudú,llama,palta,choclo,cebolla,ajo,champiñón,hamburguesa,sushi,palomitas,mermelada,chicle,ajedrez,dado,patines,ancla," +
    "submarino,helicóptero,tractor,ambulancia,grúa,moto,trineo,tobogán,columpio,hamaca,telescopio,microscopio,imán,candado,telaraña,espantapájaros,muñeco de nieve,sacacorchos,bufanda,corbata,bigote").split(","),
  dificil: ("terremoto,eclipse,gravedad,insomnio,vergüenza,envidia,siesta,cumpleaños,matrimonio,divorcio,mudanza,atraso,resfrío,alergia,dolor de muelas,pesadilla,amistad,traición,secreto,susto,cosquillas,hipo,bostezo,eco,sombra,reflejo," +
    "tráfico,jubilación,entrevista de trabajo,examen,recreo,feria,elecciones,noticiero,videollamada,contraseña,wifi,meme,selfie,influencer,inteligencia artificial,máquina del tiempo,viaje en el tiempo,hombre invisible,vuelta al mundo,fin del mundo," +
    "agujero negro,extinción,reciclaje,sequía,marea,avalancha,arena movediza,oasis,espejismo,tesoro enterrado,castillo de arena,mensaje en una botella,reloj cucú,cadena de favores,efecto dominó,montaña rusa,rueda de la fortuna,casa embrujada," +
    "caballo de Troya,torre de Pisa,estatua de la Libertad,Isla de Pascua,Viejito Pascuero,ratón de los dientes,Caperucita Roja,los tres chanchitos,Pinocho,Cenicienta,hámster en una rueda,gato con botas,hombre lobo,asado familiar,pan con palta," +
    "partido de fútbol,penal,gol de media cancha,arquero,árbitro,medalla de oro,salto con garrocha,lucha libre,clase de yoga,baile de máscaras,karaoke,orquesta,concierto,función de teatro,cine en 3D").split(",")
};
const GB_NIVELES = ["facil", "medio", "dificil"];
/* Las tres palabras del turno `t`: una por nivel, sin repetir en la partida
   (son la fila `t` de cada columna barajada). */
export function opcionesGarabato(semilla, t) {
  return GB_NIVELES.map((n, i) => {
    const b = mezcla(GB_PALABRAS[n], rng(((Number(semilla) >>> 0) ^ (0x51ab3c + i * 0x1f35)) >>> 0));
    return b[t % b.length];
  });
}
/* Lo que se compara de una respuesta: sin tildes, mayúsculas, signos ni el
   artículo de delante. */
export function llanoGarabato(x) {
  return String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim()
    .replace(/^(un|una|unos|unas|el|la|los|las) (?=.)/, "");
}
function distanciaGarabato(a, b) {
  let f = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const g = [i];
    for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    f = g;
  }
  return f[b.length];
}
/* 2 = acertó, 1 = anda cerca, 0 = no. El singular y el plural valen igual. */
export function juzgaGarabato(x, palabra) {
  const a = llanoGarabato(x), b = llanoGarabato(palabra);
  if (!a || !b) return 0;
  const raiz = t => t.replace(/(es|s)$/, "");
  if (a === b || a.replace(/ /g, "") === b.replace(/ /g, "") || (b.length > 3 && raiz(a) === raiz(b))) return 2;
  const tope = b.length >= 8 ? 2 : b.length >= 4 ? 1 : 0;
  if (tope && Math.abs(a.length - b.length) <= tope && distanciaGarabato(a, b) <= tope) return 1;
  return b.includes(" ") && a.length > 3 && b.split(" ").some(w => w.length > 3 && w === a) ? 1 : 0;
}
/* La palabra con sus letras tapadas: `resta` es la parte del reloj que
   queda (1 a 0). A mitad de tiempo se destapa una letra y al último cuarto
   otra; las palabras muy cortas se quedan con una. */
export function pistaGarabato(palabra, semilla, resta) {
  const letras = [...String(palabra || "")];
  const sitios = letras.map((c, i) => (/[^\s-]/.test(c) ? i : -1)).filter(i => i >= 0);
  const cuantas = Math.min(sitios.length <= 4 ? 1 : 3, (resta <= .5 ? 1 : 0) + (resta <= .25 ? 1 : 0) + (resta <= .25 && sitios.length > 9 ? 1 : 0));
  const ve = new Set(mezcla(sitios, rng(((Number(semilla) >>> 0) ^ (letras.length * 7919 + (palabra || "").charCodeAt(0))) >>> 0)).slice(0, cuantas));
  return letras.map((c, i) => (!/[^\s-]/.test(c) || ve.has(i) ? c : "_"));
}

/* ---------- En vivo ----------
   Cada turno tiene tres etapas: `elige` (12 s), `vivo` (el tiempo de la
   sala) y `muestra` (7 s con la palabra y los puntos). Jugadas, además de
   `arranca`:
   - `elige {k, o}`: quien dibuja se queda con la palabra `o` (0, 1 o 2).
   - `tz {k, q?, d?, s?}`: un lote de lo que va dibujando. Quita los últimos
     `q` trazos y agrega los de `d`; con `s: 1` el primero de `d` continúa
     el último que ya estaba. El motor solo los guarda (`est.lotes`) y mide
     su tamaño: los pinta la pantalla (`juntaLotes`).
   - `prueba {k, x}`: una respuesta. La correcta no se publica (se ve «Ana
     adivinó»); la que anda cerca solo se lo dice a quien la escribió.
   - `cierra {e: "elige" | "vivo" | "muestra", k}`: por reloj, o porque ya
     no falta nadie. Sin elegir a tiempo, sale la palabra del medio.
   Puntos: acertar vale de 40 a 100 según el reloj que quede, más 15 al
   primero y 8 al segundo; la palabra difícil suma 10 a todos. Quien dibuja
   gana el promedio de la mesa (el que no acertó cuenta cero). */
function redVivoGarabato(p, js, listos) {
  const n = js.length, uids = js.map(j => j.uid), en = new Set(uids);
  const tiempo = tiempoGarabato(p), sem = Number(p.semilla) || 0, vueltas = vueltasGarabato(p);
  const turnos = n * vueltas;
  const fuera = {}, puntos = {}, aciertos = {}, primeros = {};
  for (const u of uids) { puntos[u] = 0; aciertos[u] = 0; primeros[u] = 0; }
  let etapa = "arranque", k = 0, desde = 0, inicio = 0, plazo = 0, completa = false, ganador = null, motivo = "", cierre = 0;
  let dibuja = "", opciones = [], nivel = 1, palabra = "", lotes = [], tinta = 0, acerto = {}, orden = [], intentos = [], cuenta = {}, delta = {};
  const albumes = [];
  const activos = () => uids.filter(u => !fuera[u]);
  const adivinan = () => activos().filter(u => u !== dibuja);
  const falta = () => etapa === "elige" ? (fuera[dibuja] ? [] : [dibuja]) : etapa === "vivo" ? (fuera[dibuja] ? [] : adivinan().filter(u => !(u in acerto))) : [];
  const hora = j => Number.isFinite(Number(j.at)) && Number(j.at) > 0 ? Number(j.at) : 0;

  function acaba(at) {
    etapa = "fin"; cierre = at;
    const o = activos().sort((x, y) => puntos[y] - puntos[x]);
    if (!o[0] || !puntos[o[0]] || (o[1] && puntos[o[1]] === puntos[o[0]])) { ganador = ""; motivo = "empate"; }
    else { ganador = o[0]; motivo = "puntos"; }
  }
  function abreTurno(at, nk, primero) {
    while (nk < turnos && fuera[uids[nk % n]]) nk++;
    if (nk >= turnos) return acaba(at);
    k = nk; etapa = "elige"; desde = at; completa = false;
    dibuja = uids[k % n]; opciones = opcionesGarabato(sem, k); nivel = 1; palabra = ""; lotes = []; tinta = 0;
    acerto = {}; orden = []; intentos = []; cuenta = {}; delta = {};
    inicio = at + (primero ? GB_INTRO_MS : 0);
    plazo = inicio + GB_ELIGE_MS;
  }
  function abreVivo(at, o) {
    nivel = o; palabra = opciones[o]; etapa = "vivo"; desde = at; inicio = at; completa = false;
    plazo = at + tiempo * 1000;
  }
  function muestra(at) {
    etapa = "muestra"; desde = at; inicio = at; completa = false;
    plazo = at + GB_MUESTRA_MS;
    delta = { ...acerto };
    const suyos = adivinan().length || 1;
    const suma = Object.values(acerto).reduce((s, x) => s + x, 0);
    if (dibuja && suma) delta[dibuja] = Math.round(suma / Math.max(suyos, orden.length));
    for (const u in delta) puntos[u] = (puntos[u] || 0) + delta[u];
    if (palabra) albumes.push({ a: albumes.length, uid: dibuja, frase: palabra, aciertos: orden.length, entradas: [lotes.length ? { uid: dibuja, k, t: "vivo", lotes } : { uid: dibuja, k, t: "vivo", vacio: true }], votos: {} });
  }
  /* Si quien falta se fue, la siguiente `cierra` ya vale sin esperar al reloj. */
  const mira = () => { if (ganador === null && (etapa === "elige" || etapa === "vivo") && !falta().length) completa = true; };

  for (const j of jugadasDe(p)) {
    if (ganador !== null) break;
    if (!en.has(j.uid)) continue;
    if (j.t === "abandona") {
      if (fuera[j.uid]) continue;
      fuera[j.uid] = true;
      if (listos && etapa !== "arranque" && activos().length < 2) { ganador = activos()[0] || ""; motivo = "abandono"; break; }
      mira();
      continue;
    }
    if (fuera[j.uid] || !listos) continue;
    const at = hora(j);
    if (!at) continue;
    if (etapa === "arranque") { if (j.t === "arranca") abreTurno(at, 0, true); continue; }
    if (Number(j.k) !== k) continue;
    if (j.t === "cierra") {
      if (j.e !== etapa || !(completa || at >= plazo)) continue;
      if (etapa === "elige") { if (fuera[dibuja]) abreTurno(at, k + 1); else abreVivo(at, 1); }
      else if (etapa === "vivo") muestra(at);
      else abreTurno(at, k + 1);
    } else if (j.t === "elige" && etapa === "elige" && j.uid === dibuja) {
      const o = Number(j.o);
      if (o === 0 || o === 1 || o === 2) abreVivo(at, o);
    } else if (j.t === "tz" && etapa === "vivo" && j.uid === dibuja) {
      const q = Math.max(0, Math.floor(Number(j.q) || 0)), d = dibujoValidoGarabato(j.d) ? j.d : "";
      if ((!q && !d) || tinta + d.length > GB_DIB_MAX * 1.5) continue;
      tinta += d.length;
      lotes.push({ k: j.k, n: lotes.length, q, d, s: j.s ? 1 : 0, at });
    } else if (j.t === "prueba" && etapa === "vivo" && j.uid !== dibuja && !(j.uid in acerto) && at < plazo + 1500) {
      const x = textoGarabato(j.x, GB_LARGO_INTENTO);
      if (!x || (cuenta[j.uid] || 0) >= GB_INTENTOS_MAX) continue;
      cuenta[j.uid] = (cuenta[j.uid] || 0) + 1;
      const v = juzgaGarabato(x, palabra);
      if (v < 2) { intentos.push({ uid: j.uid, x, cerca: v === 1, at }); continue; }
      const resta = Math.max(0, Math.min(1, (plazo - at) / (tiempo * 1000)));
      acerto[j.uid] = 40 + Math.round(60 * resta) + (orden.length === 0 ? 15 : orden.length === 1 ? 8 : 0) + (nivel === 2 ? 10 : 0);
      if (!orden.length) primeros[j.uid]++;
      orden.push(j.uid); aciertos[j.uid]++;
      intentos.push({ uid: j.uid, ok: true, n: orden.length, at });
      if (!falta().length) muestra(at);
    }
  }
  if (listos && ganador === null && etapa === "arranque" && activos().length < 2 && n >= 2) { ganador = activos()[0] || ""; motivo = "abandono"; }
  const fin = ganador !== null;
  return {
    fase: !listos ? "espera" : fin ? "fin" : "jugando", turno: "",
    etapa: fin ? "fin" : etapa, variante: "vivo", tiempo, k, pasos: turnos, vueltas, tipo: "", a: 0, vitrinas: 0,
    desde, inicio, plazo, visto: 0, completa, debe: fin ? [] : falta(), listosYa: etapa === "vivo" ? orden : [], votos: {}, saltan: [],
    dibuja, opciones, nivel, palabra, lotes, acerto, orden, intentos, delta, puntos, aciertos, primeros,
    albumes, corazones: puntos, fuera, cierre, ganador, motivo
  };
}

export function redGarabato(p, js = jugadoresDe(p), listos = true) {
  const n = js.length, asiento = {};
  js.forEach((j, i) => { asiento[j.uid] = i; });
  const v = varianteGarabato(p), tiempo = tiempoGarabato(p), sem = Number(p.semilla) || 0;
  if (v === "vivo") return redVivoGarabato(p, js, listos);
  const una = unaObraGarabato(v), pasos = pasosGarabato(v, n), nVitrinas = una ? (n ? 1 : 0) : n;
  /* En Retratos, `modelo` es a quién le toca dibujar: el del asiento siguiente. */
  const albumes = js.map((j, a) => ({ a, uid: j.uid, frase: fraseDadaGarabato(v) ? fraseGarabato(sem, a) : "",
    ...(v === "retratos" ? { modelo: js[(a + 1) % n].uid } : {}), entradas: [], votos: {} }));
  const fuera = {}, corazones = {};
  for (const j of js) corazones[j.uid] = 0;
  let etapa = "arranque", k = 0, a = 0, desde = 0, inicio = 0, plazo = 0, visto = 0, completa = false;
  let envios = {}, votos = {}, saltan = {}, ganador = null, motivo = "", cierre = 0;
  const activos = () => js.filter(j => !fuera[j.uid]).map(j => j.uid);
  const falta = () => etapa === "paso" ? activos().filter(u => !envios[u])
    : etapa === "album" ? activos().filter(u => !(u in votos)) : [];
  const hora = j => Number.isFinite(Number(j.at)) && Number(j.at) > 0 ? Number(j.at) : 0;
  const entradasVitrina = () => una ? albumes.length : pasos;

  function abrePaso(at, nk) {
    k = nk; etapa = "paso"; envios = {}; desde = at;
    inicio = at + (k === 0 ? GB_INTRO_MS : GB_PASA_MS);
    plazo = inicio + duracionGarabato(v, tiempo, tipoPasoGarabato(v, k));
  }
  function abreVitrina(at, na) {
    a = na; etapa = "album"; votos = {}; saltan = {}; desde = at; inicio = at;
    visto = at + revelaAlbumGarabato(v, entradasVitrina());
    plazo = visto + GB_VOTO_MS;
  }
  function acaba(at) {
    cierre = at;
    const orden = activos().sort((x, y) => corazones[y] - corazones[x]);
    const g = orden[0], s = orden[1];
    if (!g || !corazones[g] || (s && corazones[s] === corazones[g])) { ganador = ""; motivo = "empate"; }
    else { ganador = g; motivo = "votos"; }
  }
  function avanza(at) {
    completa = false;
    if (etapa === "paso") {
      const tipo = tipoPasoGarabato(v, k);
      js.forEach((j, i) => {
        const e = envios[j.uid];
        albumes[albumGarabato(i, k, n)].entradas.push(e ? { uid: j.uid, k, t: tipo, ...e } : { uid: j.uid, k, t: tipo, vacio: true });
      });
      if (k + 1 < pasos) return abrePaso(at, k + 1);
      return nVitrinas ? abreVitrina(at, 0) : acaba(at);
    }
    for (const u in votos) {
      const o = votos[u];
      if (o.i < 0) continue;
      const e = albumes[o.w].entradas[o.i];
      corazones[e.uid] = (corazones[e.uid] || 0) + 1;
      const al = albumes[o.w];
      al.votos[o.i] = (al.votos[o.i] || 0) + 1;
    }
    if (a + 1 < nVitrinas) abreVitrina(at, a + 1);
    else acaba(at);
  }
  function mira(at) {
    if (ganador !== null || (etapa !== "paso" && etapa !== "album")) return;
    if (falta().length) return;
    if (at) avanza(at); else completa = true;
  }

  for (const j of jugadasDe(p)) {
    if (ganador !== null) break;
    if (!(j.uid in asiento)) continue;
    if (j.t === "abandona") {
      if (fuera[j.uid]) continue;
      fuera[j.uid] = true;
      if (listos && etapa !== "arranque" && activos().length < 2) { ganador = activos()[0] || ""; motivo = "abandono"; break; }
      mira(0);
      continue;
    }
    if (fuera[j.uid] || !listos) continue;
    const at = hora(j);
    if (!at) continue;
    if (etapa === "arranque") {
      if (j.t === "arranca") abrePaso(at, 0);
      continue;
    }
    if (j.t === "cierra") {
      const igual = etapa === "paso" ? j.e === "paso" && Number(j.k) === k : j.e === "album" && Number(j.a) === a;
      if (igual && (completa || at >= plazo)) avanza(at);
      continue;
    }
    if (etapa === "paso" && j.t === "paso" && Number(j.k) === k) {
      const tipo = tipoPasoGarabato(v, k);
      if (esDibujoGarabato(tipo)) {
        if (!dibujoValidoGarabato(j.d)) continue;
        envios[j.uid] = { d: j.d };
      } else {
        const x = textoGarabato(j.x, v === "cuento" ? GB_LARGO_CUENTO : GB_LARGO);
        if (!x) continue;
        envios[j.uid] = { x };
      }
      mira(at);
    } else if (etapa === "album" && j.t === "salta" && Number(j.a) === a && at < visto) {
      saltan[j.uid] = true;
      if (activos().filter(u => saltan[u]).length * 2 > activos().length) { visto = at; plazo = at + GB_VOTO_MS; }
    } else if (etapa === "album" && j.t === "corazon" && Number(j.a) === a && !(j.uid in votos)) {
      if (at < visto) continue;
      const i = Math.floor(Number(j.i)), w = una ? Math.floor(Number(j.w)) : a;
      if (i !== -1) {
        const al = albumes[w], e = al && al.entradas[i];
        if (!e || e.vacio || e.uid === j.uid) continue;
      }
      votos[j.uid] = { w, i };
      mira(at);
    }
  }
  if (listos && ganador === null && etapa === "arranque" && activos().length < 2 && js.length >= 2) { ganador = activos()[0] || ""; motivo = "abandono"; }
  const fin = ganador !== null;
  return {
    fase: !listos ? "espera" : fin ? "fin" : "jugando", turno: "",
    etapa: fin ? "fin" : etapa, variante: v, tiempo, k, pasos, tipo: etapa === "paso" && !fin ? tipoPasoGarabato(v, k) : "",
    a, vitrinas: nVitrinas, desde, inicio, plazo, visto, completa, saltan: etapa === "album" && !fin ? Object.keys(saltan) : [],
    debe: fin ? [] : falta(), listosYa: etapa === "paso" ? Object.keys(envios) : etapa === "album" ? Object.keys(votos) : [],
    votos: etapa === "album" && !fin ? votos : {},
    albumes, corazones, fuera, cierre, ganador, motivo
  };
}
