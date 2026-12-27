/* Los videos verticales de repeticiones (shorts.js, la pestaña «Videos» del
   panel): qué tablas se pueden grabar, en qué orden van sus partidas y qué
   tramo de la repetición entra en el video. Puro: sin DOM ni Firebase
   (tests/shorts.test.cjs). La escena vive en shorts-escena.js. */
import { REPES, formatoMarca } from "./rieles-datos.js";

/* Las tablas del riel más las dos que se rehacen pero no salen en él. */
export const TABLAS = [
  { cat: "club-bbtan-rondas", juego: "bbtan", titulo: "BBTAN", modo: "Rondas", menor: false, unidad: "ronda" },
  { cat: "club-aleteo-vuelo", juego: "aleteo", titulo: "ALETEO", modo: "Vuelo", menor: false, unidad: "tubos" },
  ...REPES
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
  dosmil: { frase: "¿Hasta qué ficha llegas tú?", vel: 4 }
};
export const VELOCIDADES = [0.5, 1, 2, 4, 8];
/* Cuánto dura lo jugado dentro del video, en segundos. 170 y no 180: con el
   cierre, el total queda bajo los tres minutos que aceptan los Shorts. */
export const DURACIONES = [15, 30, 60, 170];
export const FRASE_MAX = 70;

/* Las mejores filas de una tabla, sin las cuentas vetadas. El mismo orden
   que la clasificación: más puntos y, a igual puntaje, menos tiempo (las
   que se ganan por tiempo tienen los puntos fijos). */
export function mejores(filas, vetados, cuantas = 10) {
  return Object.entries(filas || {})
    .filter(([u, f]) => f && f.partida && !(vetados || {})[u] && Number.isFinite(f.puntos) && Number.isFinite(f.tiempo))
    .map(([uid, f]) => ({ uid, nombre: f.nombre || "", puntos: f.puntos, tiempo: f.tiempo, partida: f.partida }))
    .sort((a, b) => b.puntos - a.puntos || a.tiempo - b.tiempo)
    .slice(0, cuantas).map((f, i) => Object.assign(f, { puesto: i + 1 }));
}
export const marcaDe = (tabla, f) => formatoMarca(tabla, f.puntos, f.tiempo);

/* El guion del video, en ms:
     [0, jugado)            la partida, desde `ini`, a `vel`;
     [jugado, jugado+QUIETO) el último cuadro quieto (solo si llega al final);
     y CIERRE ms de la tarjeta con la dirección.
   `desde` es el instante de la partida en que empieza; sin él, el video
   muestra el final, que es donde está la gracia de casi todas. */
export const QUIETO = 900, CIERRE = 2600, FUNDE = 350;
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
