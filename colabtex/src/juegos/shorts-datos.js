/* Los videos verticales de repeticiones (shorts.js, la pestaña «Videos» del
   panel): qué tablas se pueden grabar, en qué orden van sus partidas y qué
   tramo de la repetición entra en el video. No pinta nada ni usa Firebase
   (tests/shorts.test.cjs). La escena vive en shorts-escena.js. */
import { REPES, formatoMarca } from "./rieles-datos.js";
import { tablasDe } from "./ranks.js";
import { esSinfin, marcaFilo } from "./solo/filo-niveles.js";

/* Los que se ven dentro del propio juego (shorts-juegos.js): sus tablas son
   las de la clasificación. `verifica`: el verificador, si no se llama igual. */
const dentro = (juego, titulo, tablas, extra) => tablas.map(t => Object.assign({ cat: t.cat, juego, titulo, modo: t.modo, menor: false, dentro: true }, typeof extra === "function" ? extra(t) : extra));
const DENTRO = [
  ...dentro("filo", "FILO", tablasDe("filo"), t => ({ menor: !esSinfin(t.cat) })),
  ...dentro("boxhead", "Pro BoxHead", tablasDe("boxheadclub"), { unidad: "ronda" }),
  ...dentro("prodefender", "PRO DEFENDER", tablasDe("prodefender"), { unidad: "ronda" }),
  ...dentro("snaketd", "Snake Club 3D", tablasDe("snaketd")),
  ...dentro("propac", "PRO PACMAN", tablasDe("propac")),
  ...dentro("protiles", "PRO TILES", tablasDe("protiles")),
  ...dentro("tetris-elo", "Tetris Batalla ELO", [{ cat: "club-tetris-elo", modo: "Contra tres bots" }], { unidad: "ELO", verifica: "tetris", sinTiempo: true }),
  ...dentro("typerace", "Type Race", tablasDe("typeraceclub").map(t => ({ cat: t.cat, modo: t.modo + " palabras" })), { unidad: "ppm" }),
  ...dentro("trigon", "Trigon", tablasDe("trigon"))
];

/* Las tablas del riel, las dos que se rehacen pero no salen en él y las de
   los juegos que se muestran a sí mismos. */
export const TABLAS = [
  { cat: "club-bbtan-rondas", juego: "bbtan", titulo: "BBTAN", modo: "Rondas", menor: false, unidad: "ronda" },
  { cat: "club-aleteo-vuelo", juego: "aleteo", titulo: "ALETEO", modo: "Vuelo", menor: false, unidad: "tubos" },
  ...REPES,
  ...DENTRO
];
export const tablaDe = cat => TABLAS.find(t => t.cat === cat) || null;

/* La frase de arriba con que parte cada juego; se cambia en el panel.
   `vel`: a cuánto conviene verlo (el 2048 a su ritmo es muy lento). */
export const POR_JUEGO = {
  bbtan: { frase: "¿Llegarías a esta ronda?", vel: 1 },
  aleteo: { frase: "¿Cuánto aguantarías tú?", vel: 1 },
  tetris: { frase: "¿Aguantas este ritmo?", vel: 1 },
  snake: { frase: "Mira cómo termina esta serpiente", vel: 1 },
  sortem: { frase: "¿Puedes ordenarlos más rápido?", vel: 1 },
  minas: { frase: "Buscaminas a toda velocidad", vel: 1 },
  dosmil: { frase: "¿Hasta qué ficha llegas tú?", vel: 4 },
  filo: { frase: "¿Llegarías más rápido que esto?", vel: 1 },
  boxhead: { frase: "¿Cuántas rondas sobrevives tú?", vel: 1 },
  prodefender: { frase: "¿Tu defensa aguantaría esto?", vel: 2 },
  snaketd: { frase: "La serpiente de siempre, ahora en 3D", vel: 1 },
  propac: { frase: "¿Escaparías de estos fantasmas?", vel: 1 },
  protiles: { frase: "¿Te atreves con esta canción?", vel: 1 },
  "tetris-elo": { frase: "Uno contra tres: solo queda uno", vel: 1 },
  typerace: { frase: "¿Escribes más rápido que esto?", vel: 1 },
  trigon: { frase: "¿Hasta dónde llegarías tú?", vel: 1 }
};
export const VELOCIDADES = [0.5, 1, 2, 4, 8];
/* Cuánto dura lo jugado dentro del video, en segundos. 170 y no 180: con el
   cierre, el total queda bajo los tres minutos que aceptan los Shorts. */
export const DURACIONES = [15, 30, 60, 170];
export const FRASE_MAX = 70;

/* Las mejores filas de una tabla, sin las cuentas vetadas ni las de sala
   (`con`: no traen repetición, pero su puesto cuenta). El mismo orden
   que la clasificación: más puntos y, a igual puntaje, menos tiempo (las
   que se ganan por tiempo tienen los puntos fijos). */
export function mejores(filas, vetados, cuantas = 10) {
  return Object.entries(filas || {})
    .filter(([u, f]) => f && f.partida && !(vetados || {})[u] && Number.isFinite(f.puntos) && Number.isFinite(f.tiempo))
    .map(([uid, f]) => ({ uid, nombre: f.nombre || "", puntos: f.puntos, tiempo: f.tiempo, partida: f.partida, con: f.con }))
    .sort((a, b) => b.puntos - a.puntos || a.tiempo - b.tiempo)
    .map((f, i) => Object.assign(f, { puesto: i + 1 }))
    .filter(f => !f.con).slice(0, cuantas);
}
export const marcaDe = (tabla, f) => tabla.juego === "filo" ? marcaFilo(tabla.cat, f) : formatoMarca(tabla, f.puntos, f.tiempo);

/* El guion del video, en ms:
     [0, jugado)            la partida, desde `ini`, a `vel`;
     [jugado, jugado+QUIETO) el golpe del récord, con el último cuadro detrás
                            (solo si llega al final);
     y CIERRE ms de la tarjeta con la dirección.
   `desde` es el instante de la partida en que empieza; sin él, el video
   muestra el final, que es donde está la gracia de casi todas. */
export const QUIETO = 1700, CIERRE = 2800, FUNDE = 380;
export function guion({ dur, segundos, vel, desde }) {
  const entra = Math.min(dur, segundos * 1000 * vel);
  const tope = Math.max(0, dur - entra);
  const ini = Number.isFinite(desde) ? Math.max(0, Math.min(tope, desde)) : tope;
  const jugado = entra / vel, quieto = ini >= tope - 0.5 ? QUIETO : 0;
  return { ini, tope, vel, jugado, quieto, total: jugado + quieto + CIERRE };
}
/* Qué se ve en el instante `v` del video: el ms de la partida y cuánto ha
   entrado la tarjeta del cierre (0 a 1). */
export function instante(g, v) {
  const juego = g.ini + Math.min(Math.max(0, v), g.jugado) * g.vel;
  return { juego, cierre: Math.max(0, Math.min(1, (v - g.jugado - g.quieto) / FUNDE)) };
}

/* «paginita-pro-bbtan-ronda-412.mp4» */
export function nombreArchivo(tabla, f) {
  const s = `${tabla.titulo} ${marcaDe(tabla, f)}`.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return "paginita-pro-" + s.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".mp4";
}
