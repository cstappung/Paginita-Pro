/* El perfil público — marcos, fondos, vitrina y lo que se dice de alguien.
 *
 * Todo lo de este archivo es puro (ni DOM ni Firebase): sale de lo que ya
 * leen las pestañas de Clasificación y Logros (`fb.watchLogros`: ranks,
 * soloRanks y logros) más el perfil de `users/<uid>/perfil`. Por eso se
 * prueba en Node, y por eso no hizo falta ninguna regla nueva: el perfil
 * ya era del dueño, y lo demás ya se podía leer.
 *
 * Tres decisiones:
 *
 * 1. **Los marcos y los fondos son CSS, no imágenes.** Un catálogo de ids
 *    con su nombre y, si lo tiene, lo que cuesta. La clase `jg-marco-<id>`
 *    vive en juegos.html, así que un marco se ve igual en un círculo de 18
 *    píxeles que en uno de 112, y en tema claro y oscuro, sin subir nada.
 * 2. **Algunos se ganan.** Los que piden logros o un podio se miran contra
 *    las estadísticas de su dueño cada vez que se pintan (`marcoVisible`):
 *    quien se escriba a mano en la base el marco de campeón sin serlo lo ve
 *    guardado, pero los demás le ven el anillo de siempre.
 * 3. **La vitrina guarda claves, no copias.** `l:<juego>:<id>` es un logro,
 *    `r:<juego>` un puesto en la clasificación de una sala y
 *    `s:<categoría>` una marca del club. Se resuelven al pintar contra los
 *    datos vivos: el puesto que se exhibe es el de hoy, no el del día en que
 *    se eligió, y lo que se perdió (un récord que alguien superó del todo,
 *    una fila borrada) desaparece solo en vez de mentir.
 */
import { tintaDe } from "./tintas.js";
import { JUEGOS, esTablaYemas2, ordenaRanks } from "./motor.js";
import { LOGROS, SOLO_PREFIJO, reparto } from "./logros.js";
import { nivelDeCategoriaFilo, marcaFilo } from "./solo/filo-niveles.js";
import { TIENDA, HALLOWEEN, NAVIDAD, precioDe, tiendaHalloweenAbierta, tiendaNavidadAbierta, coleccionHalloween, coleccionNavidad, regalosHechos, edicionesDe } from "./tienda.js";

export const LARGO_BIO = 120;
export const MAX_VITRINA = 6;

/* req: {logros: n} pide n logros; {podio: true} un puesto 1–3 en una tabla
   de al menos tres personas; {primero: true} el primer puesto en una así;
   {top: <juego>} ser el n.º 1 de alguna tabla de ese juego (de dos o más
   personas; ver `campeones`); {tienda: true} haberlo comprado;
   {desafio: <club>} haber cobrado el premio 3 (las once graduadas con nota 8
   o más) del Desafío de plantilla de ese club.
   `anim`: el marco es un dibujo animado (juegos/marcos-animados.js) que
   va encima de la foto, no solo CSS. */
export const MARCOS = [
  { id: "nada", n: "Sin marco" },
  { id: "anillo", n: "Anillo" },
  { id: "doble", n: "Doble anillo" },
  { id: "pixel", n: "Píxel" },
  { id: "neon", n: "Neón" },
  { id: "arcoiris", n: "Arcoíris" },
  { id: "corazones", n: "Corazones", req: { logros: 3 } },
  { id: "fuego", n: "Llamas", req: { logros: 8 } },
  { id: "escarcha", n: "Escarcha", req: { logros: 15 } },
  { id: "galaxia", n: "Galaxia", req: { logros: 30 } },
  { id: "laurel", n: "Laurel", req: { podio: true } },
  { id: "corona", n: "Corona", req: { primero: true } },
  /* La tienda: 5.000 monedas cada uno. */
  { id: "cometa", n: "Cometa", anim: true, req: { tienda: true } },
  { id: "vortice", n: "Vórtice", anim: true, req: { tienda: true } },
  { id: "sakura", n: "Sakura", anim: true, req: { tienda: true } },
  { id: "plasma", n: "Plasma", anim: true, req: { tienda: true } },
  { id: "mariposas", n: "Mariposas", anim: true, req: { tienda: true } },
  /* La tienda de Halloween (tienda.js): edición limitada, con precio por
     rareza (`hw`), y el premio de coleccionista, que no se vende. */
  { id: "calabazas", n: "Calabazas embrujadas", anim: true, hw: true, req: { tienda: true } },
  { id: "murcielagos", n: "Enjambre de murciélagos", anim: true, hw: true, req: { tienda: true } },
  { id: "telarana", n: "Telaraña maldita", anim: true, hw: true, req: { tienda: true } },
  { id: "fantasmas", n: "Ronda de fantasmas", anim: true, hw: true, req: { tienda: true } },
  { id: "caldero", n: "Caldero de bruja", anim: true, hw: true, req: { tienda: true } },
  { id: "parca", n: "La Parca", anim: true, hw: true, req: { tienda: true } },
  { id: "reycalabaza", n: "Rey Calabaza", anim: true, hw: true, req: { coleccion: 5 } },
  /* La tienda de Navidad (tienda.js, `nv`): edición limitada que además se
     regala, y tres premios que no se venden (coleccionar o regalar). */
  { id: "luces", n: "Guirnalda de luces", anim: true, nv: true, req: { tienda: true } },
  { id: "gorro", n: "Gorro de duende", anim: true, nv: true, req: { tienda: true } },
  { id: "bastones", n: "Bastón de caramelo", anim: true, nv: true, req: { tienda: true } },
  { id: "acebo", n: "Corona de acebo", anim: true, nv: true, req: { tienda: true } },
  { id: "reno", n: "Reno de nariz roja", anim: true, nv: true, req: { tienda: true } },
  { id: "globonieve", n: "Bola de nieve", anim: true, nv: true, req: { tienda: true } },
  { id: "trineo", n: "Santa Claus", anim: true, nv: true, req: { tienda: true } },
  { id: "angel", n: "Ángel de Navidad", anim: true, nv: true, req: { coleccion: 5, t: "nv" } },
  { id: "envuelto", n: "Envuelto para regalo", anim: true, nv: true, req: { regalar: 2 } },
  /* Los de club: el premio del Desafío de plantilla de cada club del álbum
     de PRODROP (juegos/prodrop/retos.js). Se gana con cualquier premio
     cobrado de la plantilla `club-<club>` que la economía aceptó. */
  ...[
    ["realmadrid", "Real Madrid"], ["barcelona", "Barcelona"], ["manutd", "Manchester United"], ["mancity", "Manchester City"],
    ["chelsea", "Chelsea"], ["liverpool", "Liverpool"], ["tottenham", "Tottenham"], ["arsenal", "Arsenal"], ["betis", "Real Betis"],
    ["psg", "PSG"], ["como", "Como"], ["inter", "Inter"], ["roma", "Roma"], ["napoli", "Napoli"], ["dortmund", "Dortmund"], ["bayern", "Bayern Múnich"],
    ["colocolo", "Colo-Colo"], ["ucatolica", "Universidad Católica"], ["udechile", "Universidad de Chile"],
    ["river", "River Plate"], ["boca", "Boca Juniors"], ["estudiantes", "Estudiantes"],
    ["intermiami", "Inter Miami"], ["montreal", "CF Montréal"], ["lafc", "LAFC"], ["alnassr", "Al Nassr"], ["alhilal", "Al Hilal"], ["alittihad", "Al Ittihad"], ["atletico", "Atlético de Madrid"], ["milan", "AC Milan"]
  ].map(([club, n]) => ({ id: "club" + club, n, req: { desafio: club } })),
  /* Uno por juego, para quien es n.º 1 en cualquiera de sus tablas. */
  ...[
    ["tsnake", "snake", "Serpiente"], ["tsnaketd", "snaketd", "Serpiente que salta"], ["tfilo", "filo", "Tajo de neón"], ["tminas", "minas", "Campo minado"], ["ttetris", "tetris", "Tetrominós"],
    ["tsortem", "sortem", "Bloques en orden"], ["tbbtan", "bbtan", "Bola retro"], ["tsopa", "sopa", "Sopa de letras"],
    ["telectro", "electro", "Circuito"], ["tintegral", "integral", "Integral dorada"], ["tfrontera", "frontera", "Símbolos de la Frontera"], ["tpokemon", "pokemon", "Poké Ball"],
    ["tescondite", "escondite", "Escondidos"], ["tcartas", "cartas", "Tres elementos"], ["tcuadritos", "cuadritos", "Puntos y cajas"],
    ["treversi", "reversi", "Fichas que giran"], ["tgato", "gato", "Tiza"], ["torbita", "orbita", "Órbitas"], ["tcadena", "cadena", "Reacción en cadena"],
    ["tflip", "flip7", "Siete cartas"], ["tcacho", "cacho", "Cubilete"], ["tuno", "uno", "Sentido de juego"],
    ["tcatan", "catan", "Hexágonos"], ["tpresidente", "presidente", "Banda presidencial"], ["tspicy", "spicy", "Picante"],
    ["tworms", "worms", "Artillería"], ["tyemas", "yemas", "Huevos en guerra"], ["tzombis", "zombis", "Horda"],
    ["tclue", "clue", "Pistas"], ["tajedrez", "ajedrez", "Caballo de oro"], ["tmonedas", "monedas", "Tesoro"],
    ["tprodrop", "prodrop", "Coleccionista"], ["tsudoku", "sudoku", "Cuadrícula arcade"], ["tfanal", "fanal", "Última luz"], ["tboxhead", "boxhead", "Cabeza cuadrada"], ["thaxball", "haxball", "Arco de oro"], ["tpinta", "pinta", "Mano de pintura"], ["tbt3", "bt3", "Ki desbordante"], ["ttulones", "tulones", "Torre de tulones"], ["tatasco", "atasco", "Luz verde"], ["taleteo", "aleteo", "Ala negra"], ["tdosmil", "dosmil", "Ficha dorada"],
    ["tmetrorush", "metrorush", "Maquinista"], ["ttrigon", "trigon", "Triángulos"], ["tprotiles", "protiles", "Teclas de piano"], ["thero", "hero", "Púa dorada"], ["tmemazo", "memazo", "Marco de meme"], ["tbasta", "basta", "¡Basta!"], ["tgarabato", "garabato", "Garabato de oro"], ["tpool", "pool", "Bola ocho"], ["ttapitas", "tapitas", "Tapita dorada"], ["ttopo", "topo", "Madriguera"], ["ttrastienda", "trastienda", "Turno de noche"], ["tyemas2", "yemas2", "Guardián del Nidal"], ["tcantapollo", "cantapollo", "Se busca pollo"], ["tminigolf", "minigolf", "Bandera del hoyo"]
  ].map(([id, top, n]) => ({ id, n, anim: true, req: { top } }))
];

/* Los fondos son el `background` de la cabecera de la tarjeta y de la
   página. `oscuro` dice si encima va letra clara. `color` usa el tuyo. */
export const FONDOS = [
  { id: "color", n: "Tu color", oscuro: true, css: c => `linear-gradient(135deg, ${c}, ${oscurece(c, .45)})` },
  { id: "aurora", n: "Aurora", oscuro: true, css: () => "radial-gradient(ellipse at 15% 0%, #3cffb677, transparent 60%), radial-gradient(ellipse at 85% 30%, #8b5cff88, transparent 55%), linear-gradient(160deg, #0b1d2b, #16324d)" },
  { id: "atardecer", n: "Atardecer", oscuro: true, css: () => "radial-gradient(circle at 75% 85%, #fff3b0 0 8%, transparent 9%), linear-gradient(170deg, #5b2a86 0%, #ff6f61 55%, #ffb347 100%)" },
  { id: "oceano", n: "Océano", oscuro: true, css: () => "radial-gradient(ellipse at 50% 120%, #90e0ef, transparent 60%), linear-gradient(180deg, #023e8a, #0096c7)" },
  { id: "bosque", n: "Bosque", oscuro: true, css: () => "linear-gradient(160deg, #0f3b2e, #2d6a4f 55%, #95d5b2)" },
  { id: "caramelo", n: "Caramelo", oscuro: false, css: () => "repeating-linear-gradient(45deg, #ffd1e8 0 14px, #fff0f7 14px 28px)" },
  { id: "fieltro", n: "Mesa de juego", oscuro: true, css: () => "radial-gradient(ellipse at center, #23874f, #0b3d24 75%)" },
  { id: "retro", n: "Retro", oscuro: true, css: () => "linear-gradient(#ff2fd733 1px, transparent 1px) 0 0 / 22px 22px, linear-gradient(90deg, #29e0ff33 1px, transparent 1px) 0 0 / 22px 22px, linear-gradient(180deg, #1a0633, #3b0a5c)" },
  { id: "papel", n: "Papel", oscuro: false, css: () => "repeating-linear-gradient(0deg, #e8e2d4 0 1px, transparent 1px 22px), #fbf8f1" },
  { id: "galaxia", n: "Galaxia", oscuro: true, req: { logros: 10 }, css: () => "radial-gradient(1px 1px at 20% 30%, #fff, transparent), radial-gradient(1px 1px at 70% 60%, #fff, transparent), radial-gradient(1.5px 1.5px at 40% 80%, #fff, transparent), radial-gradient(1px 1px at 85% 20%, #fff, transparent), radial-gradient(ellipse at 30% 40%, #7b2ff766, transparent 60%), linear-gradient(160deg, #0b0320, #1c0b45)" },
  { id: "lava", n: "Lava", oscuro: true, req: { logros: 20 }, css: () => "radial-gradient(ellipse at 30% 110%, #ffb000, transparent 45%), radial-gradient(ellipse at 80% 100%, #ff4d00, transparent 50%), linear-gradient(180deg, #1a0500, #5a1400)" },
  { id: "oro", n: "Oro", oscuro: false, req: { podio: true }, css: () => "linear-gradient(120deg, #a86f10, #f4c542 40%, #fff6c4 50%, #f4c542 60%, #a86f10)" },
  /* La tienda. `anim`: además del fondo va una capa animada
     (`.jg-fanim-<id>`, en juegos.html) encima. */
  { id: "estrellas", n: "Lluvia de estrellas", oscuro: true, anim: true, req: { tienda: true }, css: () => "radial-gradient(ellipse at 70% 0%, #3b2a7a, transparent 60%), linear-gradient(180deg, #070b24, #151a45)" },
  { id: "olas", n: "Marea", oscuro: true, anim: true, req: { tienda: true }, css: () => "radial-gradient(circle at 80% 25%, #fff7d6 0 6%, transparent 7%), linear-gradient(180deg, #0ea5e9, #38bdf8 45%, #0369a1)" },
  { id: "lluvia", n: "Lluvia digital", oscuro: true, anim: true, req: { tienda: true }, css: () => "radial-gradient(ellipse at 50% 120%, #14532d, transparent 60%), #020a05" },
  { id: "fuegos", n: "Fuegos artificiales", oscuro: true, anim: true, req: { tienda: true }, css: () => "radial-gradient(ellipse at 50% 130%, #4c1d95, transparent 60%), linear-gradient(180deg, #050314, #1b0f3d)" },
  { id: "holo", n: "Holográfico", oscuro: false, anim: true, req: { tienda: true }, css: () => "linear-gradient(115deg, #ffc6f0, #fff1b8, #b9f3ff, #c8ffd9, #e2c8ff)" },
  /* La tienda de Halloween: la escena va en `capaFondo` (fondos-halloween.js). */
  { id: "cementerio", n: "Cementerio", oscuro: true, anim: true, hw: true, req: { tienda: true }, css: () => "radial-gradient(ellipse at 50% 100%, #8b7bb855, transparent 60%), linear-gradient(180deg, #070b1f 0%, #1a1745 55%, #3a3366 100%)" },
  { id: "calabazar", n: "Campo de calabazas", oscuro: true, anim: true, hw: true, req: { tienda: true }, css: () => "radial-gradient(ellipse at 50% 105%, #fb923c99, transparent 55%), linear-gradient(180deg, #1e0b33 0%, #5b1a3a 50%, #b4461a 85%, #ea7a1c 100%)" },
  { id: "aquelarre", n: "Noche de brujas", oscuro: true, anim: true, hw: true, req: { tienda: true }, css: () => "radial-gradient(circle at 68% 42%, #c4b5fd33, transparent 40%), linear-gradient(180deg, #0d0221 0%, #2e0854 55%, #5b1d8f 100%)" },
  { id: "mansion", n: "Mansión embrujada", oscuro: true, anim: true, hw: true, req: { tienda: true }, css: () => "radial-gradient(ellipse at 30% 0%, #47557966, transparent 55%), linear-gradient(180deg, #05070f 0%, #141b2e 55%, #26324a 100%)" },
  { id: "lunasangre", n: "Luna de sangre", oscuro: true, anim: true, hw: true, req: { tienda: true }, css: () => "radial-gradient(circle at 70% 38%, #ff3b3b55, transparent 45%), linear-gradient(180deg, #120000 0%, #3d0404 55%, #6e0c0c 100%)" },
  { id: "nocheeterna", n: "Noche eterna", oscuro: true, anim: true, hw: true, req: { coleccion: 11 }, css: () => "linear-gradient(180deg, #02010d 0%, #0d0838 50%, #1c0b4a 100%)" },
  /* La tienda de Navidad: la escena va en `capaFondo` (fondos-navidad.js). */
  { id: "nevada", n: "Pueblo nevado", oscuro: true, anim: true, nv: true, req: { tienda: true }, css: () => "radial-gradient(ellipse at 50% 110%, #dbeafe66, transparent 60%), linear-gradient(180deg, #0b1534 0%, #1e3a6e 60%, #4a6fa5 100%)" },
  { id: "chimenea", n: "Junto a la chimenea", oscuro: true, anim: true, nv: true, req: { tienda: true }, css: () => "radial-gradient(ellipse at 50% 92%, #fb923caa, transparent 55%), linear-gradient(180deg, #3b1408 0%, #5c1d0c 55%, #2a0d05 100%)" },
  { id: "taller", n: "Taller de los duendes", oscuro: true, anim: true, nv: true, req: { tienda: true }, css: () => "radial-gradient(ellipse at 30% 20%, #fde68a44, transparent 55%), linear-gradient(180deg, #2a1a10 0%, #4a2c17 55%, #6b3f1f 100%)" },
  { id: "patinaje", n: "Pista de hielo", oscuro: true, anim: true, nv: true, req: { tienda: true }, css: () => "radial-gradient(ellipse at 50% 100%, #bae6fd88, transparent 55%), linear-gradient(180deg, #0c1a3a 0%, #23407a 55%, #7aa7d6 100%)" },
  { id: "boreal", n: "Aurora del Polo Norte", oscuro: true, anim: true, nv: true, req: { tienda: true }, css: () => "radial-gradient(ellipse at 50% 0%, #10b98144, transparent 60%), linear-gradient(180deg, #020617 0%, #0b1f3a 55%, #12355b 100%)" },
  { id: "polonorte", n: "Vuelo de Nochebuena", oscuro: true, anim: true, nv: true, req: { tienda: true }, css: () => "radial-gradient(circle at 62% 46%, #fef3c766, transparent 44%), linear-gradient(180deg, #050a24 0%, #14215a 55%, #2c3f86 100%)" },
  { id: "nochebuena", n: "Nochebuena", oscuro: true, anim: true, nv: true, req: { coleccion: 13, t: "nv" }, css: () => "radial-gradient(ellipse at 50% 100%, #fbbf2444, transparent 60%), linear-gradient(180deg, #06051c 0%, #1a1046 55%, #3b1a3f 100%)" }
];

const NOMBRES_EXTRA = { tenisclub: "PRO TENIS", minas: "Mina Club", snake: "Snake Club", snaketd: "Snake Club 3D", filo: "FILO", tetrisclub: "Tetris Club", boxheadclub: "Pro BoxHead", ajedrezclub: "Ajedrez Club", sortem: "sortEm", bbtan: "BBTAN", sopa: "Sopa de letras", electro: "Electrodle", integral: "Integrodle", frontera: "Frontera Batalla", sudoku: "Sudoku Arcade", fanal: "FANAL", atasco: "Atasco", aleteo: "ALETEO", dosmil: "2048", trigon: "Trigon", typeraceclub: "Type Race", protiles: "PRO TILES", pokelike: "Pokelike", metrorush: "Metro Rush", prodefender: "PRO DEFENDER", propac: "PRO PACMAN", eclipse: "PRO HordaBonk" };
export const nombreJuego = j => (JUEGOS[j] && JUEGOS[j].nombre) || NOMBRES_EXTRA[j] || j;

/* Las partes de una categoría del club, para decirla en palabras. */
const PARTES = {
  easy: "Fácil", medium: "Medio", hard: "Difícil", maraton: "Maratón", sprint: "Sprint 40", ultra: "Ultra 2 min",
  rondas: "Ronda máxima", "10": "Del 1 al 10", "20": "Del 1 al 20", classic: "Clásico", arcade: "Arcade",
  portals: "Portales", reloj: "Contrarreloj", espejo: "Espejo", laberinto: "Laberinto", chico: "mapa chico",
  mediano: "mapa mediano", grande: "mapa grande", gigante: "mapa gigante",
  racha: "Racha diaria", puntos: "Puntos totales", facil: "Fácil", medio: "Medio", dificil: "Difícil", "8": "8×8", "12": "12×12", "15": "15×15",
  torre: "Torre Batalla", palacio: "Palacio Batalla", fabrica: "Fábrica Batalla", "50": "Nivel 50", abierto: "Nivel Abierto", victorias: "Victorias totales",
  experto: "Experto",  // la dificultad más alta del clásico de Sudoku Arcade
  travesia: "Travesía", sinfin: "Sin fin", jornadas: "Jornada más lejana",  // FANAL
  estrellas: "Estrellas",  // Atasco
  carrera: "Mejor carrera", distancia: "Distancia",  // Metro Rush (el clásico)
  puro: "Sin ayudas", sinmonedas: "Sin monedas", fantasma: "Fantasma", city: "City", citypuro: "City sin ayudas", cityfantasma: "City fantasma"  // Metro Rush (los otros modos)
};
export const juegoDeCategoria = c => Object.keys(SOLO_PREFIJO).find(k => String(c).startsWith(SOLO_PREFIJO[k])) || "";
/* PRO HordaBonk (por dentro, `eclipse`): el nombre de cada mapa, el mismo que
   en ranks.js. Va aparte de PARTES porque «jade» también es un reino de PRO
   DEFENDER, y fuera de SOLO_PREFIJO porque esa lista además reparte monedas,
   logros y marcos: aquí solo se arregla cómo se lee. */
const MAPAS_HORDABONK = { luna: "Santuario lunar", jade: "Jardín de jade", ceniza: "Mar de ceniza" };
const mapaHordaBonk = c => { const m = /^club-eclipse-(.+)$/.exec(String(c)); return m ? MAPAS_HORDABONK[m[1]] || m[1] : ""; };
export function nombreCategoria(c) {
  // Antes que nada: sin esto se veía «club-eclipse-luna» en pantalla.
  const mapa = mapaHordaBonk(c);
  if (mapa) return `${nombreJuego("eclipse")} · ${mapa}`;
  if (String(c).startsWith("club-tenis-")) return `PRO TENIS · ${({ copa: "Copa 1 vs 1", dobles: "Copa 2 vs 2", peloteo: "Peloteo" })[String(c).slice(11)] || c}`;
  const j = juegoDeCategoria(c);
  if (!j) return String(c);
  if (j === "filo") { const n = nivelDeCategoriaFilo(c); return `FILO · ${n ? n.nombre : c}`; }
  const resto = String(c).slice(SOLO_PREFIJO[j].length).split("-").map(p => PARTES[p] || p);
  return `${nombreJuego(j)} · ${resto.join(", ")}`;
}
/* Lo que se dice de un top: «Sé el n.º 1 de …». */
export function nombreTop(k) {
  if (k === "monedas") return "Top monedas";
  if (k === "prodrop") return "la colección de PRODROP";
  if (k === "zombis") return "Yemas zombis";
  return nombreJuego(k);
}
/* Qué top da cada categoría del club: Tetris Club comparte marco con
   las salas de Tetris, y los mapas de zombis tienen el suyo. */
export const topDeCategoria = c => esTablaYemas2(c) ? "yemas2" : /^yemas-zombis-/.test(String(c)) ? "zombis" : ({ tetrisclub: "tetris", ajedrezclub: "ajedrez" })[juegoDeCategoria(c)] || juegoDeCategoria(c);

/* Cómo se dice una marca del club: las que se ganan por tiempo, en tiempo. */
const porTiempo = c => /^club-(minas|sortem)-/.test(c) || c === "club-tetris-sprint" || /^club-tetris-bots-/.test(c) || (/^club-sopa-/.test(c) && c !== "club-sopa-racha") ||
  /^club-sudoku-(facil|medio|dificil|experto)$/.test(c) ||  // el clásico del sudoku compite por tiempo
  /^club-ajedrez-bot[1-4]$/.test(c);  // contra el bot de Ajedrez Club, también
export function valorMarca(c, f) {
  if (!f) return "";
  if (porTiempo(c)) return `${((f.tiempo || 0) / 1000).toFixed(2)} s`;
  if (String(c).startsWith("club-filo-")) return marcaFilo(String(c), f);
  if (String(c) === "club-tenis-peloteo") return `${f.puntos || 0} golpes`;
  // PRO HordaBonk cuenta enemigos derrotados, no puntos.
  if (mapaHordaBonk(c)) return `${(f.puntos || 0).toLocaleString("es-CL")} ${f.puntos === 1 ? "baja" : "bajas"}`;
  if (String(c).startsWith("club-bbtan-")) return `ronda ${f.puntos || 0}`;
  if (String(c).startsWith("club-frontera-")) return `${f.puntos || 0} ${f.puntos === 1 ? "victoria" : "victorias"}`;
  if (c === "club-fanal-jornadas") return `jornada ${f.puntos || 0}`;
  if (c === "club-atasco-estrellas" || c === "club-ajedrez-puzles") return `${f.puntos || 0} ★`;
  if (c === "club-aleteo-vuelo") return `${f.puntos || 0} ${f.puntos === 1 ? "tubo" : "tubos"}`;
  if (c === "club-dosmil-puntos") return `${(f.puntos || 0).toLocaleString("es-CL")} puntos`;
  if (c === "club-dosmil-ficha") return `ficha ${f.puntos || 0}`;
  if (c === "club-trigon-puntos" || c === "club-trigon-normal") return `${(f.puntos || 0).toLocaleString("es-CL")} puntos`;
  if (/^club-typerace-en-/.test(c)) return `${f.puntos || 0} ppm`;
  if (/^club-protiles-/.test(c)) return `${(f.puntos || 0).toLocaleString("es-CL")} puntos`;
  if (c === "club-pokelike-puntos") return `${(f.puntos || 0).toLocaleString("es-CL")} puntos`;
  if (c === "club-hero-estrellas") return `${Math.floor((f.puntos || 0) / 10000)} ★ doradas`;
  if (String(c).startsWith("club-prodefender-")) return `ronda ${f.puntos || 0}`;
  if (String(c).startsWith("club-boxhead-")) return `ronda ${f.puntos || 0}`;
  if (String(c).startsWith("club-snaketd-")) return `${(f.puntos || 0).toLocaleString("es-CL")} puntos`;
  if (c === "club-propac-puntos") return `${(f.puntos || 0).toLocaleString("es-CL")} puntos`;
  if (c === "club-pokelike-pokedex") return `${f.puntos || 0} ${f.puntos === 1 ? "especie" : "especies"}`;
  // Metro Rush: la distancia es en metros (la mejor carrera sigue en puntos).
  if (c === "club-metrorush-distancia" || c === "club-metrorush-citydistancia") return `${(f.puntos || 0).toLocaleString("es-CL")} m`;
  if (c === "club-sopa-racha" || c === "club-electro-racha" || c === "club-integral-racha" || c === "club-sudoku-racha") return `${f.puntos || 0} ${f.puntos === 1 ? "día" : "días"}`;
  return `${(f.puntos || 0).toLocaleString("es-CL")} pts`;
}
// El mismo orden que la tabla del club (discord.js: ordenSolo).
export const ordenMarca = (a, b) => b.puntos - a.puntos || a.tiempo - b.tiempo || String(a.uid).localeCompare(String(b.uid));

/* Los n.º 1: uid → Set de tops (el juego, "zombis", "monedas" o
   "prodrop"). Solo cuentan las tablas de dos o más personas (ser primero
   solo no es ganarle a nadie), y en las salas, con algún punto. Los de
   monedas y PRODROP no salen de aquí (piden la economía entera): los
   trae `datos.lideres` = {monedas: uid, prodrop: uid} ya calculados. */
const memoTops = new WeakMap(), memoReparto = new WeakMap(), memoEst = new WeakMap(), memoOrden = new WeakMap();
/* Cada tabla ordenada una sola vez por llegada: la piden los campeones y
   cada avatar que se pinta, y ordenarla de nuevo para cada persona era casi
   todo lo que costaba repintar el salón. Solo para leer. */
function ordenDe(d, tipo, clave) {
  let m = memoOrden.get(d);
  if (!m) memoOrden.set(d, m = new Map());
  const k = tipo + ":" + clave;
  if (!m.has(k)) {
    const filas = Object.entries(((tipo === "r" ? d.ranks : d.solo) || {})[clave] || {});
    m.set(k, tipo === "r" ? ordenaRanks(filas.map(([u, f]) => Object.assign({ uid: u }, f)))
      : filas.map(([u, f]) => Object.assign({ uid: u, puntos: 0, tiempo: 0 }, f)).sort(ordenMarca));
  }
  return m.get(k);
}
export function campeones(datos) {
  const d = datos || {};
  if (memoTops.has(d)) return memoTops.get(d);
  const m = new Map(), pon = (u, k) => { if (!m.has(u)) m.set(u, new Set()); m.get(u).add(k); };
  for (const j of Object.keys(d.ranks || {})) {
    const orden = ordenDe(d, "r", j);
    if (orden.length >= 2 && (orden[0].puntos || 0) > 0) pon(orden[0].uid, j);
  }
  for (const c of Object.keys(d.solo || {})) {
    const k = topDeCategoria(c);
    if (!k || (d.vigente && !d.vigente(c))) continue;
    const orden = ordenDe(d, "s", c);
    if (orden.length >= 2) pon(orden[0].uid, k);
  }
  for (const [k, u] of Object.entries(d.lideres || {})) if (u) pon(u, k);
  memoTops.set(d, m);
  return m;
}

/* La Clasificación general: los podios de todas las tablas. Cada primer
   puesto vale 3 puntos, cada segundo 2 y cada tercero 1. Cuentan las
   tablas de al menos MIN_PODIO personas (ser primero solo, o de dos, sería
   regalado: es el mismo corte de los «podios» del perfil); en las salas,
   solo con algún punto. `op.salas`: las claves de las tablas de sala que se
   ven (si no, todas las de JUEGOS); `op.vigente(c)`: si una categoría del
   club existe hoy; `op.vetado(uid)`: las cuentas vetadas, fuera. */
export const MIN_PODIO = 3;
const METALES = ["oro", "plata", "bronce"];
export function podiosGeneral(datos, op) {
  const d = datos || {}, o = op || {};
  const vetado = o.vetado || (() => false), t = {};
  const anota = (orden, tam) => {
    if (tam < MIN_PODIO) return;
    orden.slice(0, 3).forEach((f, i) => {
      const a = t[f.uid] || (t[f.uid] = { uid: f.uid, nombre: "", foto: "", oro: 0, plata: 0, bronce: 0, podios: 0, puntos: 0 });
      a[METALES[i]]++; a.podios++; a.puntos += 3 - i;
      if (!a.nombre && f.nombre) a.nombre = f.nombre;
      if (!a.foto && f.foto) a.foto = f.foto;
    });
  };
  const filasDe = filas => Object.entries(filas || {}).filter(([u, f]) => f && !vetado(u));
  for (const [j, filas] of Object.entries(d.ranks || {})) {
    if (o.salas ? o.salas.indexOf(j) < 0 : !JUEGOS[j]) continue;
    const todas = filasDe(filas).map(([u, f]) => Object.assign({ uid: u }, f));
    anota(ordenaRanks(todas).filter(f => (f.puntos || 0) > 0), todas.length);
  }
  for (const [c, filas] of Object.entries(d.solo || {})) {
    if (o.vigente ? !o.vigente(c) : !juegoDeCategoria(c)) continue;
    const todas = filasDe(filas).map(([u, f]) => Object.assign({ uid: u, puntos: 0, tiempo: 0 }, f)).sort(ordenMarca);
    anota(todas, todas.length);
  }
  return Object.values(t).sort((a, b) => b.puntos - a.puntos || b.oro - a.oro || b.plata - a.plata ||
    String(a.nombre).localeCompare(String(b.nombre)) || String(a.uid).localeCompare(String(b.uid)));
}

/* Lo que se sabe de alguien a partir de las tres lecturas: sus logros,
   cada tabla en la que aparece con su puesto, y los totales. Se recuerda
   por objeto de datos: cada llegada de Firebase trae uno nuevo, y con
   decenas de fotos con marco en una tabla el reparto se pedía por cada una. */
export function estadisticas(uid, datos) {
  const d = datos || {};
  let porUid = memoEst.get(d);
  if (!porUid) memoEst.set(d, porUid = new Map());
  if (porUid.has(uid)) return porUid.get(uid);
  const est = calculaEstadisticas(uid, d);
  porUid.set(uid, est);
  return est;
}
function calculaEstadisticas(uid, d) {
  if (!memoReparto.has(d)) memoReparto.set(d, reparto(d.ranks, d.solo, d.logros));
  const { tiene, gente } = memoReparto.get(d);
  const logros = [];
  for (const j of Object.keys(LOGROS)) for (const x of LOGROS[j]) {
    if (!tiene[j][x.id].has(uid)) continue;
    const g = gente[j].size;
    logros.push({ j, id: x.id, n: x.n, d: x.d, i: x.i, pct: g ? Math.round(tiene[j][x.id].size * 100 / g) : 0 });
  }
  const tablas = [];
  let nombre = "", foto = "", partidas = 0, victorias = 0;
  for (const [j, filas] of Object.entries(d.ranks || {})) {
    const mia = filas && filas[uid];
    if (!mia) continue;
    const orden = ordenDe(d, "r", j);
    const i = orden.findIndex(f => f.uid === uid);
    tablas.push({ clave: "r:" + j, tipo: "r", j, puesto: i + 1, de: orden.length, puntos: mia.puntos || 0, ganadas: mia.ganadas || 0, jugadas: mia.jugadas || 0 });
    partidas += mia.jugadas || 0; victorias += mia.ganadas || 0;
    if (mia.nombre && !nombre) nombre = mia.nombre;
    if (mia.foto && !foto) foto = mia.foto;
  }
  for (const [c, filas] of Object.entries(d.solo || {})) {
    const mia = filas && filas[uid];
    const j = juegoDeCategoria(c);
    if (!mia || !j || (d.vigente && !d.vigente(c))) continue;   // las tablas de versiones viejas ya no salen
    const orden = ordenDe(d, "s", c);
    const i = orden.findIndex(f => f.uid === uid);
    tablas.push({ clave: "s:" + c, tipo: "s", j, c, puesto: i + 1, de: orden.length, valor: valorMarca(c, mia) });
    if (mia.nombre && !nombre) nombre = mia.nombre;
  }
  tablas.sort((a, b) => a.puesto - b.puesto || b.de - a.de);
  const serias = tablas.filter(t => t.de >= 3);
  return {
    uid, nombre, foto, logros, tablas, partidas, victorias,
    nLogros: logros.length,
    totalLogros: Object.values(LOGROS).reduce((t, l) => t + l.length, 0),
    podios: serias.filter(t => t.puesto <= 3).length,
    primeros: serias.filter(t => t.puesto === 1).length,
    mejorPuesto: tablas.length ? tablas[0].puesto : 0,
    tops: [...(campeones(d).get(uid) || [])],
    /* Lo comprado en la tienda: lo que la economía aceptó (`compras`), o
       lo escrito tal cual mientras no hay economía. */
    compras: (d.compras || d.tienda || {})[uid] || {},
    /* Los clubes cuyo Desafío de plantilla cobró (`desafios`, de la economía). */
    desafios: (d.desafios || {})[uid] || {},
    /* El número de edición de cada cosa de edición limitada que tiene (tienda.js). */
    ediciones: edicionesDe(uid, d.compras || d.tienda || {}),
    /* Sin todas las lecturas todavía, lo que se gana no se puede negar. */
    parcial: d.completo === false
  };
}

/* ¿Puede usarlo? Devuelve {ok, falta}: `falta` dice qué le queda. Uno de
   la tienda sin comprar trae `tienda` y su `precio`; uno de Halloween que
   ya no se puede conseguir (la tienda cerró), `agotado`. */
export function requisito(item, est, ahora = Date.now()) {
  const r = item && item.req;
  if (!r) return { ok: true, falta: "" };
  if (!est) return { ok: false, falta: "Cargando…" };
  if (r.logros) return est.nLogros >= r.logros ? { ok: true, falta: "" } : { ok: false, falta: `${r.logros} logros (llevas ${est.nLogros})` };
  if (r.primero) return est.primeros > 0 ? { ok: true, falta: "" } : { ok: false, falta: "Sé el n.º 1 de una clasificación de 3 o más" };
  if (r.podio) return est.podios > 0 ? { ok: true, falta: "" } : { ok: false, falta: "Sube al podio de una clasificación de 3 o más" };
  if (r.top) return (est.tops || []).includes(r.top) ? { ok: true, falta: "" } : { ok: false, falta: `Sé el n.º 1 de ${nombreTop(r.top)}` };
  if (r.tienda) {
    if (est.compras && est.compras[item.id]) return { ok: true, falta: "" };
    if (HALLOWEEN[item.id] && !tiendaHalloweenAbierta(ahora)) return { ok: false, falta: "Edición limitada de Halloween: ya no se vende", agotado: true };
    if (NAVIDAD[item.id] && !tiendaNavidadAbierta(ahora)) return { ok: false, falta: "Edición limitada de Navidad: ya no se vende", agotado: true };
    const p = precioDe(item.id);
    return { ok: false, falta: `${p.toLocaleString("es-CL")} monedas en la tienda`, tienda: true, precio: p };
  }
  if (r.desafio) return est.desafios && est.desafios[r.desafio] ? { ok: true, falta: "" } : { ok: false, falta: `Cobra el premio de las once graduadas con nota 8 o más del Desafío de plantilla del ${item.n}` };
  if (r.regalar) {
    const k = regalosHechos(est.compras);
    if (k >= r.regalar) return { ok: true, falta: "" };
    return { ok: false, falta: `Regala ${r.regalar} artículos de la tienda de Navidad (llevas ${k})`, agotado: !tiendaNavidadAbierta(ahora) };
  }
  if (r.coleccion && r.t === "nv") {
    const k = coleccionNavidad(est.compras);
    if (k >= r.coleccion) return { ok: true, falta: "" };
    return { ok: false, falta: `Ten ${r.coleccion} artículos de la tienda de Navidad (llevas ${k})`, agotado: !tiendaNavidadAbierta(ahora) };
  }
  if (r.coleccion) {
    const k = coleccionHalloween(est.compras);
    if (k >= r.coleccion) return { ok: true, falta: "" };
    return { ok: false, falta: `Ten ${r.coleccion} artículos de la tienda de Halloween (llevas ${k})`, agotado: !tiendaHalloweenAbierta(ahora) };
  }
  return { ok: false, falta: "" };
}

export const marcoDe = id => MARCOS.find(m => m.id === id) || null;
export const fondoDe = id => FONDOS.find(f => f.id === id) || null;
/* El marco que se ve: el elegido si se puede, si no el anillo. Sin
   estadísticas todavía (una ficha, un chip) se confía en lo guardado. */
export function marcoVisible(perfil, est) {
  const m = marcoDe(perfil && perfil.marco) || marcoDe("anillo");
  return !est || est.parcial || requisito(m, est).ok ? m.id : "anillo";
}
export function fondoVisible(perfil, est) {
  const f = fondoDe(perfil && perfil.fondo) || fondoDe("color");
  return !est || est.parcial || requisito(f, est).ok ? f : fondoDe("color");
}
/* Para pruebas y para la tienda: lo que se vende, ya con su catálogo. */
export const enTienda = id => !!TIENDA[id];

/* Todo lo que se puede exhibir, ya resuelto y con su texto. */
export function opcionesVitrina(est) {
  if (!est) return [];
  const out = [];
  for (const t of est.tablas) {
    out.push(t.tipo === "r"
      ? { clave: t.clave, tipo: "r", i: t.puesto <= 3 ? ["🥇", "🥈", "🥉"][t.puesto - 1] : "🏅", t: `#${t.puesto} de ${t.de}`, s: nombreJuego(t.j), x: `${t.puntos} pts · ${t.ganadas} victorias`, puesto: t.puesto, de: t.de }
      : { clave: t.clave, tipo: "s", i: t.puesto <= 3 ? ["🥇", "🥈", "🥉"][t.puesto - 1] : "🏅", t: `#${t.puesto} de ${t.de}`, s: nombreCategoria(t.c), x: t.valor, puesto: t.puesto, de: t.de });
  }
  for (const l of est.logros)
    out.push({ clave: `l:${l.j}:${l.id}`, tipo: "l", i: l.i, t: l.n, s: nombreJuego(l.j), x: l.pct ? `lo tiene el ${l.pct} %` : l.d, pct: l.pct });
  return out;
}

/* La vitrina que se ve: lo elegido que todavía existe, en su orden; y si no
   eligió nada, lo mejor que tiene (sus puestos más altos y sus logros más
   raros), para que nadie tenga una vitrina vacía sin haberlo decidido. */
export function vitrinaDe(perfil, est, max = MAX_VITRINA) {
  const ops = opcionesVitrina(est), por = new Map(ops.map(o => [o.clave, o]));
  const elegidas = Array.isArray(perfil && perfil.vitrina) ? perfil.vitrina
    : perfil && perfil.vitrina && typeof perfil.vitrina === "object" ? Object.values(perfil.vitrina) : null;
  if (elegidas && elegidas.length) return elegidas.map(k => por.get(k)).filter(Boolean).slice(0, max);
  const puestos = ops.filter(o => o.tipo !== "l" && o.de >= 2).sort((a, b) => a.puesto - b.puesto || b.de - a.de).slice(0, 2);
  const raros = ops.filter(o => o.tipo === "l").sort((a, b) => a.pct - b.pct).slice(0, max - puestos.length);
  return [...puestos, ...raros].slice(0, max);
}

/* Lo que se guarda, limpio: ids que existen, una bio corta y una vitrina
   de claves sin repetir. Lo desconocido no pasa. */
export function limpiaPerfil(p) {
  const out = {};
  if (p.marco && marcoDe(p.marco)) out.marco = p.marco;
  if (p.fondo && fondoDe(p.fondo)) out.fondo = p.fondo;
  if (p.tinta && tintaDe(p.tinta)) out.tinta = p.tinta;
  if (typeof p.bio === "string") out.bio = p.bio.replace(/\s+/g, " ").trim().slice(0, LARGO_BIO);
  if (Array.isArray(p.vitrina)) out.vitrina = [...new Set(p.vitrina.filter(k => /^(l:[a-z0-9]+:[a-z0-9]+|r:[a-z0-9]+|s:club-[a-z0-9-]+)$/.test(k)))].slice(0, MAX_VITRINA);
  /* La mascota del perfil (de Mascotas): una copia `ma:` y, si quiere, un
     baile (`ob:` o uno inicial). Si es suya se re-chequea al pintar. */
  const m = p.mascota;
  if (m && typeof m.m === "string" && /^ma:[A-Za-z0-9]{6,40}~[-_A-Za-z0-9]{8,24}$/.test(m.m)) {
    out.mascota = { m: m.m };
    if (typeof m.b === "string" && /^(ob:[A-Za-z0-9]{6,40}~[-_A-Za-z0-9]{8,24}|start-dance-[a-z]{1,20})$/.test(m.b)) out.mascota.b = m.b;
  }
  return out;
}

/* Un color #rrggbb, más oscuro (f de 0 a 1). */
export function oscurece(c, f) {
  const m = /^#([0-9a-f]{6})$/i.exec(String(c || ""));
  if (!m) return "#1e293b";
  const n = parseInt(m[1], 16), k = 1 - f;
  return "#" + [16, 8, 0].map(s => Math.round(((n >> s) & 255) * k).toString(16).padStart(2, "0")).join("");
}
