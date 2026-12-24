/* Una sala sin red, para grabar las miniaturas: el juego de verdad, con sus
   reglas y su pantalla, y un registro de jugadas que vive en la página. */
import * as motor from "../src/juegos/motor.js";
import { crearEscondite } from "../src/juegos/escondite.js";
import { crearCartas } from "../src/juegos/cartas.js";
import { crearCuadritos } from "../src/juegos/cuadritos.js";
import { crearOrbita } from "../src/juegos/orbita.js";
import { crearReversi } from "../src/juegos/reversi.js";
import { crearPool } from "../src/juegos/pool.js";
import { crearGato } from "../src/juegos/gato.js";
import { crearAjedrez } from "../src/juegos/ajedrez.js";
import { crearPokemon } from "../src/juegos/pokemon.js";
import { crearWorms } from "../src/juegos/worms.js";
import { crearCadena } from "../src/juegos/cadena.js";
import { crearFlip7 } from "../src/juegos/flip7.js";
import { crearCacho } from "../src/juegos/cacho.js";
import { crearUno } from "../src/juegos/uno.js";
import { crearCatan } from "../src/juegos/catan.js";
import { crearPresidente } from "../src/juegos/presidente.js";
import { crearSpicy } from "../src/juegos/spicy.js";
import { crearTetris } from "../src/juegos/tetris.js";
import { crearYemas } from "../src/juegos/yemas.js";
import { crearBoxhead } from "../src/juegos/boxhead.js";
import { crearTulones } from "../src/juegos/tulones.js";
import { crearMemazo } from "../src/juegos/memazo.js";
import { crearTyperace } from "../src/juegos/typerace.js";
import { crearBasta } from "../src/juegos/basta.js";
import { crearTopo } from "../src/juegos/topo.js";
import { crearGarabato } from "../src/juegos/garabato.js";
import { crearHaxball } from "../src/juegos/haxball.js";
import { crearClue } from "../src/juegos/clue.js";
import { crearHeroSala } from "../src/juegos/hero-sala.js";
import { avatarMarco } from "../src/juegos/perfil-vista.js";
const FAB = { escondite: crearEscondite, cartas: crearCartas, cuadritos: crearCuadritos, orbita: crearOrbita, reversi: crearReversi, pool: crearPool, gato: crearGato, ajedrez: crearAjedrez, pokemon: crearPokemon, worms: crearWorms, cadena: crearCadena, flip7: crearFlip7, cacho: crearCacho, uno: crearUno, catan: crearCatan, presidente: crearPresidente, spicy: crearSpicy, tetris: crearTetris, yemas: crearYemas, boxhead: crearBoxhead, tulones: crearTulones, memazo: crearMemazo, typerace: crearTyperace, basta: crearBasta, topo: crearTopo, garabato: crearGarabato, haxball: crearHaxball, clue: crearClue, hero: crearHeroSala };
const NOM = ["Cata", "Tomás", "Javi", "Sofi", "Benja", "Maca", "Nacho", "Vale", "Diego", "Ema"], COL = ["#e8515f", "#2f8fe0", "#2fae66", "#f2a52b", "#8d5bd6", "#e35ba7", "#1fb5ac", "#6b7a90", "#c9733a", "#4b61d1"];
let ctl = null, p = null; const secretos = {};
const S = window.S = {
  motor, NOM, p: () => p, est: () => motor.reducir(p), ctl: () => ctl,
  /* Una partida ya empezada con n personas; u0 es quien mira la pantalla. */
  crea(juego, n, extra = {}) { p = { juego, semilla: extra.semilla || 1, estado: "jugando", cupo: n, creada: Date.now() - 6e4, at: Date.now() - 6e4, anfitrion: "u0", jugadores: {}, jugadas: {}, ...extra }; for (let i = 0; i < n; i++) p.jugadores["u" + i] = { nombre: NOM[i], color: COL[i], foto: "", orden: i, at: Date.now() - 6e4 + i, ...(extra.jug ? extra.jug[i] : {}) }; delete p.jug; return p; },
  mete(uid, j) { p.jugadas[String(Object.keys(p.jugadas).length).padStart(4, "0")] = { uid, at: Date.now(), ...j }; },
  juega(uid, j) { S.mete(uid, j); S.pinta(); return true; },
  pinta() { if (ctl) ctl.actualizar(p, S.est()); },
  monta(mas = {}) { if (ctl) ctl.destruir(); ctl = FAB[p.juego]({ uid: "u0", pid: "x", jugar: async j => S.juega("u0", j), terminar() {}, ahora: () => Date.now(), salir() {}, inmersivo() {}, chat: async () => true, mirando: false, tacoDe: () => null, tacos: null, listo() {}, rehaz() { S.pinta(); },
    avatar: (j, tam, color) => avatarMarco("", j.nombre, color || j.color, j.marco || "", tam), secreto: async () => secretos.u0 || null, ...mas }); ctl.montar(document.getElementById("jgHost")); S.pinta(); return ctl; }
};
