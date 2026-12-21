/* ============================================================
   El Topo — los Champis: cómo se dibujan y se animan.

   La pantalla (`topo.js`) no dibuja personas: arma una descripción de
   cada una (`m`, abajo) y llama a `elenco.pinta(g, m, t)`.

     m = { x, y,            // los pies, en px de mundo
           dir,             // "s" | "n" | "e" | "o"
           anim, desde,     // clave de TP_ANIM y el ms (performance.now) en que empezó
           color,           // índice 0..9 (asiento): decide la especie de hongo
           nombre, yo,      // etiqueta; `yo` la resalta
           alfa }           // opcional

   Cómo funciona:
   - **Cada color es otra especie** (`ESPECIES`): su sombrero, sus ojos y
     su boca. Así se reconoce a alguien por la silueta, sin ver el color.
   - `poseTp(anim, dir, f, vida)` dice, para el momento `f` (0..1) de la
     animación, dónde va cada parte. Es pura y continua (no hay cuadros
     fijos): la usan los tests.
   - `Cuerda` es lo que da vida entre poses: el sombrero, la falda y la
     punta van atados con resortes al cuerpo y llegan tarde (arrastre y
     rebote). Vive en `estados`, uno por color.
   - Cada Champi tiene su **acetato**: un lienzo chico que se vuelve a
     dibujar unas 24 veces por segundo (como un dibujo animado) y que en
     los cuadros de en medio solo se copia. El contorno cambia de semilla
     cada tanto y por eso «hierve».
   - El topo es un topo de nariz estrellada metido en un disfraz: al
     atacar, el disfraz se abre y sale (`disfraz`).
   Las escenas (intro, muerte, expulsión, final) están en topo-escenas.js.
   ============================================================ */
import { TP_PALETA as P, TP_COLORES, TP_LETRA } from "./topo-estilo.js";
import { TINTA, azarMano, curva, ovalo, poli } from "./topo-mano.js";
import { pintaEscena } from "./topo-escenas.js";

/* Las animaciones: cuánto dura cada una (ms) y si se repite. `cuadros`
   solo sirve para probarlas y para quien quiera un índice. */
export const TP_ANIM = {
  quieto: { ms: 2400, cuadros: 12, bucle: true },
  camina: { ms: 460, cuadros: 12, bucle: true },
  usa: { ms: 700, cuadros: 10, bucle: true },
  ataca: { ms: 900, cuadros: 18, bucle: false },
  cae: { ms: 1300, cuadros: 24, bucle: false },
  cuerpo: { ms: 2000, cuadros: 6, bucle: true },
  fantasma: { ms: 2200, cuadros: 12, bucle: true },
  baja: { ms: 480, cuadros: 10, bucle: false },
  sube: { ms: 520, cuadros: 10, bucle: false },
  tunel: { ms: 900, cuadros: 8, bucle: true },     // bajo tierra: un montículo que avanza (solo lo ve el topo)
  boton: { ms: 700, cuadros: 14, bucle: false },
  gana: { ms: 760, cuadros: 12, bucle: true },
  pierde: { ms: 1500, cuadros: 12, bucle: true },
  /* Gestos: los elige la persona, solo para hacer reír (o acusar). */
  saluda: { ms: 1500, cuadros: 14, bucle: false },
  baila: { ms: 2400, cuadros: 24, bucle: false },
  acusa: { ms: 1500, cuadros: 14, bucle: false },
  llora: { ms: 2000, cuadros: 14, bucle: false }
};
export const TP_GESTOS = ["saluda", "baila", "acusa", "llora"];
export const TP_DIRS = ["s", "n", "e", "o"];

/* El acetato, en px de mundo, y dónde caen los pies dentro de él. */
const CW = 136, CH = 132, AX = 68, AY = 106;
const ALTO = 62;              // de los pies a la copa del sombrero, para la cámara
const CADENCIA = 40;          // ms entre dos dibujos del mismo acetato

/* ---------- números y colores ---------- */
const TAU = Math.PI * 2;
const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgbHex = c => "#" + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
function mezcla(a, b, k) { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A.map((v, i) => v + (B[i] - v) * k)); }
/* k > 0 aclara hacia crema; k < 0 oscurece hacia un morado (sombra de caricatura, no gris). */
const tono = (h, k) => k >= 0 ? mezcla(h, "#fff4dc", k) : mezcla(h, "#3a1450", -k);
const lerp = (a, b, k) => a + (b - a) * k;
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = k => k * k * (3 - 2 * k);
/* Llega, se pasa y vuelve: para lo que cae o aparece. */
const rebota = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(2, -9 * k) * Math.cos(k * TAU * 1.35);
/* Una curva por puntos: llave(f, [0, a], [.3, b], …). El tercer dato elige cómo se llega. */
function llave(f, ...pp) {
  if (f <= pp[0][0]) return pp[0][1];
  for (let i = 1; i < pp.length; i++) if (f <= pp[i][0]) {
    const [t0, v0] = pp[i - 1], [t1, v1, e] = pp[i], k = (f - t0) / (t1 - t0 || 1);
    return lerp(v0, v1, e === "r" ? rebota(k) : e === "g" ? k * k * k : e === "l" ? k : suave(k));
  }
  return pp[pp.length - 1][1];
}

/* ============================================================
   Poses. Todo son números: así una pose se puede probar y mezclar.
   Brazos: `bi` (el de la izquierda de la pantalla, o el de atrás de
   perfil) y `bd`; 0 = colgando, π/2 = horizontal hacia afuera (de perfil:
   hacia adelante), π = arriba.
   ============================================================ */
const BASE = {
  by: 0, salto: 0, sq: 1, inc: 0, ladoX: 0, ancho: 1,
  px1: 0, py1: 0, pr1: 0, px2: 0, py2: 0, pr2: 0,      // cada pie: corrido, alzado y girado
  bi: 0.55, bd: 0.55, li: 1, ld: 1, mano: 0,           // mano: 0 mitón, 1 abierta, 2 apunta (la derecha)
  gx: 0, gy: 0, gr: 0,                                  // el sombrero, además de su resorte
  ojo: 1, mx: 0, my: 0, gesto: 0, ceja: 0,              // gesto: ver GESTO
  boca: 0, bocaK: 0,                                    // boca: ver BOCA; bocaK: cuánto se abre
  sudor: 0, llanto: 0, infla: 0, rubor: 0,
  tumbado: 0, desinfla: 0, hundir: 0, hoyo: 0, tierra: -1,
  disfraz: 0, zarpa: 0, golpe: -1, polvo: -1, chispa: -1, notas: 0,
  fantasma: 0, tunel: 0, cx: 0, cy: 0, cr: 0, suelto: 0, ola: 0
};
const GESTO = { normal: 0, feliz: 1, equis: 2, triste: 3, enojo: 4, susto: 5, hueco: 6, maldad: 7 };
const BOCA = { suya: 0, o: 1, risa: 2, triste: 3, dientes: 4, plana: 5, lengua: 6, bostezo: 7, puchero: 8 };

/* `vida` = { t, k }: el reloj y el color, para los gestos sueltos de cuando no hace nada. */
export function poseTp(anim, dir, f, vida = null) {
  const p = { ...BASE };
  const lado = dir === "e" || dir === "o";
  const s = Math.sin(f * TAU), c = Math.cos(f * TAU);
  switch (anim) {
    case "quieto": {
      p.sq = 1 + 0.028 * s; p.gy = -0.9 * s; p.bi = p.bd = (lado ? 0.12 : 0.55) + 0.06 * s;
      if (vida) ocioso(p, vida, lado);
      break;
    }
    case "camina": {
      /* Dos pasos por ciclo: se estira al volar y se aplasta al apoyar. */
      const v = Math.abs(s);
      p.salto = v * 4.6; p.sq = 0.93 + v * 0.13; p.inc = lado ? 0.1 + 0.03 * c : 0.075 * s;
      if (lado) {
        p.px1 = c * 8; p.py1 = Math.max(0, s) * 6.5; p.pr1 = -s * 0.5;
        p.px2 = -c * 8; p.py2 = Math.max(0, -s) * 6.5; p.pr2 = s * 0.5;
        p.bi = 0.15 + c * 0.95; p.bd = 0.15 - c * 0.95;
      } else {
        p.py1 = Math.max(0, s) * 6; p.py2 = Math.max(0, -s) * 6;
        p.px1 = -0.6; p.px2 = 0.6; p.ladoX = -s * 1.2;
        p.bi = 0.5 + 0.35 * s; p.bd = 0.5 - 0.35 * s;
      }
      p.polvo = (f * 2) % 1; p.ola = f < 0.5 ? 1 : -1;
      p.boca = BOCA.suya; p.bocaK = 0.3;
      break;
    }
    case "usa": {
      /* Manos a la obra: las dos trabajan a destiempo, la lengua afuera y una gota de sudor. */
      p.ojo = 0.8; p.my = 0.9; p.mx = 0.4 * s; p.boca = BOCA.lengua; p.ceja = 0.35;
      p.sq = 0.97 + 0.035 * Math.sin(f * TAU * 2); p.inc = lado ? 0.12 + 0.05 * c : 0.05 * s;
      p.bi = 1.5 + 0.55 * s; p.bd = 1.5 - 0.55 * s; p.li = p.ld = 0.95;
      p.sudor = f; p.chispa = (f * 2) % 1;
      break;
    }
    case "ataca": {
      /* Encoge (0–.18) · revienta el disfraz (.18–.3) · zarpazo (.36–.5) · mira a los lados · se abrocha (.8–1). */
      p.sq = llave(f, [0, 1], [0.16, 0.72], [0.26, 1.22], [0.36, 1.02], [0.44, 0.9], [0.55, 1], [0.86, 1], [0.93, 0.84], [1, 1]);
      p.disfraz = llave(f, [0, 0], [0.16, 0], [0.3, 1, "r"], [0.78, 1], [0.92, 0]);
      p.zarpa = llave(f, [0.2, 0], [0.34, -0.7], [0.46, 1, "g"], [0.62, 0.6], [0.8, 0]);
      p.inc = llave(f, [0, 0], [0.34, -0.16], [0.46, 0.26, "g"], [0.66, 0], [1, 0]) * (dir === "s" ? 0.4 : 1);
      p.ladoX = llave(f, [0.3, 0], [0.46, lado ? 11 : 0, "g"], [0.7, lado ? 4 : 0], [0.9, 0]);
      p.golpe = f >= 0.42 && f < 0.78 ? (f - 0.42) / 0.36 : -1;
      p.mx = f > 0.58 && f < 0.78 ? (f < 0.68 ? -1.6 : 1.6) : 0;
      p.gesto = f < 0.16 ? GESTO.maldad : f > 0.92 ? GESTO.normal : GESTO.maldad; p.boca = BOCA.dientes; p.ceja = -0.5;
      break;
    }
    case "cae": {
      /* Estrellas en los ojos → se hincha → «pfffff»: vuela en zigzag como un globo → queda hecho un trapito. */
      p.infla = llave(f, [0, 0], [0.08, 0], [0.24, 1, "r"], [0.3, 1], [0.36, 0]);
      p.sq = llave(f, [0, 1], [0.05, 0.7], [0.12, 1.1], [0.3, 1], [0.4, 0.86], [1, 0.8]);
      p.gesto = f < 0.3 ? GESTO.susto : GESTO.equis; p.boca = f < 0.3 ? BOCA.o : BOCA.o; p.bocaK = f < 0.3 ? 0.3 : 1;
      const v = lim((f - 0.32) / 0.5);
      p.desinfla = llave(f, [0.32, 0], [0.82, 1]);
      p.ladoX = f > 0.32 ? Math.sin(v * TAU * 1.6) * 22 * (1 - v * 0.55) : 0;
      p.salto = llave(f, [0.32, 0], [0.42, 26], [0.52, 10], [0.62, 22], [0.82, 0, "g"]);
      p.cr = f > 0.32 ? Math.sin(v * TAU * 1.6 + 1) * 1.5 * (1 - v) : 0;
      p.bi = 2.4; p.bd = 2.4; p.tumbado = lim((f - 0.8) / 0.08);
      /* El sombrero sale disparado y cae rodando al lado. */
      p.suelto = f > 0.3 ? 1 : 0; const h = lim((f - 0.3) / 0.6);
      p.cx = lerp(0, 25, h); p.cy = lerp(-30, -3, h) - Math.sin(Math.min(1, h * 1.25) * Math.PI) * 26 - (h > 0.8 ? Math.sin((h - 0.8) * 5 * Math.PI) * 5 : 0);
      p.gr = h * (TAU + 2.55); p.polvo = f > 0.82 ? (f - 0.82) / 0.18 : -1;
      break;
    }
    case "cuerpo": {
      p.tumbado = 1; p.desinfla = 1; p.gesto = GESTO.equis; p.suelto = 1; p.cx = 25; p.cy = -3; p.gr = 2.55; p.ola = f;
      break;
    }
    case "fantasma": {
      p.fantasma = 1; p.gesto = GESTO.hueco; p.boca = BOCA.o; p.bocaK = 0.4 + 0.2 * s; p.ola = f;
      p.salto = 8 + s * 3; p.inc = 0.05 * c + (lado ? 0.1 : 0); p.gy = -2 - c * 1.6;
      p.bi = 1.15 + 0.22 * s; p.bd = 1.15 - 0.22 * s; p.li = p.ld = 0.9;
      break;
    }
    case "baja":
    case "sube": {
      /* Salta y se clava de cabeza en la madriguera; al subir, asoma primero los ojos. */
      p.hoyo = 1; p.gesto = GESTO.maldad;
      if (anim === "baja") {
        p.salto = llave(f, [0, 0], [0.32, 14], [0.5, 0, "g"]); p.sq = llave(f, [0, 0.8], [0.2, 1.2], [1, 1.1]);
        p.hundir = llave(f, [0.32, 0], [0.75, 1]); p.bi = p.bd = llave(f, [0, 0.4], [0.3, 2.9]);
        p.tierra = f > 0.4 ? (f - 0.4) / 0.6 : -1;
      } else {
        p.hundir = llave(f, [0, 1], [0.3, 0.55], [0.45, 0.55], [0.8, 0]); p.salto = llave(f, [0.5, 0], [0.75, 11], [1, 0, "g"]);
        p.sq = llave(f, [0, 1], [0.7, 1.16], [0.94, 0.82], [1, 1]); p.bi = p.bd = llave(f, [0, 0.6], [0.5, 2.6], [1, 0.4]);
        p.mx = f < 0.36 ? -1.6 : f < 0.5 ? 1.6 : 0; p.tierra = f < 0.7 ? f / 0.7 : -1;
      }
      break;
    }
    case "tunel": { p.tunel = 1; p.ola = f; break; }
    case "boton": {
      /* Salta con las dos manos en alto y se tira encima. */
      p.sq = llave(f, [0, 1], [0.16, 0.74], [0.32, 1.2], [0.5, 1.1], [0.58, 0.72], [0.75, 1.06], [1, 1]);
      p.salto = llave(f, [0.14, 0], [0.38, 20], [0.56, 0, "g"]);
      p.bi = p.bd = llave(f, [0, 0.4], [0.3, 3], [0.46, 3], [0.57, 1.1, "g"], [1, 0.5]);
      p.inc = lado ? llave(f, [0, -0.1], [0.4, -0.12], [0.57, 0.24, "g"], [1, 0]) : 0;
      p.gesto = GESTO.susto; p.boca = BOCA.o; p.bocaK = 1; p.golpe = f > 0.56 ? (f - 0.56) / 0.44 : -1;
      break;
    }
    case "gana": {
      const v = Math.max(0, s);
      p.salto = v * 15; p.sq = f < 0.5 ? 1 + 0.16 * v : 1 - 0.2 * Math.sin((f - 0.5) * TAU); p.gy = -v * 3;
      p.gesto = GESTO.feliz; p.boca = BOCA.risa; p.bocaK = 1; p.rubor = 1;
      p.bi = 2.75 + 0.25 * c; p.bd = 2.75 - 0.25 * c; p.mano = 1; p.inc = 0.07 * c;
      p.px1 = -v * 3; p.px2 = v * 3; p.pr1 = v * 0.5; p.pr2 = -v * 0.5;
      break;
    }
    case "pierde": {
      p.sq = 0.9 + 0.03 * s; p.gy = 3 + s; p.gesto = GESTO.triste; p.boca = BOCA.triste; p.llanto = f; p.ceja = 0.6;
      p.bi = 0.12; p.bd = 0.12; p.inc = 0.025 * s; p.my = 1;
      break;
    }
    case "saluda": {
      const e = llave(f, [0, 0], [0.14, 1, "r"], [0.84, 1], [1, 0]);
      p.bd = lerp(0.35, 2.55 + 0.42 * Math.sin(f * TAU * 4), e); p.ld = 1 + 0.2 * e; p.mano = 1; p.inc = -0.07 * e;
      p.gesto = e > 0.5 ? GESTO.feliz : GESTO.normal; p.boca = BOCA.risa; p.bocaK = 0.8 * e; p.sq = 1 + 0.05 * Math.sin(f * TAU * 4) * e;
      break;
    }
    case "baila": {
      /* Cuatro compases: caderas, giro y remate. */
      const b = Math.sin(f * TAU * 4), a = Math.abs(b);
      p.salto = a * 5; p.sq = 0.92 + a * 0.16; p.ladoX = Math.sin(f * TAU * 2) * 6; p.inc = b * 0.16;
      p.bi = 1.5 + 1.2 * b; p.bd = 1.5 - 1.2 * b; p.mano = 1; p.gesto = GESTO.feliz; p.boca = BOCA.risa; p.bocaK = 0.7; p.rubor = 1;
      p.ancho = f > 0.5 && f < 0.75 ? Math.cos((f - 0.5) * 4 * TAU) : 1; p.py1 = Math.max(0, b) * 5; p.py2 = Math.max(0, -b) * 5;
      p.notas = f + 0.001;
      break;
    }
    case "acusa": {
      const e = llave(f, [0, 0], [0.12, -0.25], [0.24, 1, "r"], [0.85, 1], [1, 0]);
      p.bd = lerp(0.35, Math.PI / 2, e); p.ld = 1 + 0.45 * Math.max(0, e); p.mano = e > 0.4 ? 2 : 0; p.inc = 0.13 * e; p.bi = 0.9 * Math.max(0, e);
      p.gesto = GESTO.enojo; p.ceja = -0.6; p.boca = BOCA.o; p.bocaK = 0.5 + 0.5 * Math.abs(Math.sin(f * TAU * 3)); p.sq = 1 + 0.03 * Math.sin(f * TAU * 6);
      break;
    }
    case "llora": {
      p.gesto = GESTO.triste; p.boca = BOCA.bostezo; p.bocaK = 0.7 + 0.3 * Math.sin(f * TAU * 5); p.llanto = (f * 3) % 1; p.ceja = 0.7;
      p.bi = p.bd = 1.2 + 0.15 * Math.sin(f * TAU * 5); p.li = p.ld = 0.8; p.sq = 0.95 + 0.03 * Math.sin(f * TAU * 5); p.gy = 1.5;
      break;
    }
  }
  return p;
}
/* Lo que hace un Champi cuando nadie lo mueve: parpadea, mira, bosteza, se acomoda el sombrero, estornuda. */
function ocioso(p, { t = 0, k = 0 }, lado) {
  const r = (t + k * 2311) % 11800, en = (a, b) => r >= a && r < b ? (r - a) / (b - a) : -1;
  let q;
  if ((q = en(1500, 3300)) >= 0) p.mx = llave(q, [0, 0], [0.12, -2], [0.42, -2], [0.55, 2], [0.86, 2], [1, 0]);
  else if ((q = en(4600, 6000)) >= 0) {
    const b = llave(q, [0, 0], [0.3, 1], [0.75, 1], [1, 0]);
    p.boca = BOCA.bostezo; p.bocaK = b; p.ojo = 1 - 0.9 * b; p.sq *= 1 + 0.07 * b; p.gy -= 2 * b; if (!lado) p.bd = lerp(p.bd, 2.5, b * 0.7);
  } else if ((q = en(7600, 8800)) >= 0) {
    const b = llave(q, [0, 0], [0.25, 1], [0.8, 1], [1, 0]);
    p.bi = p.bd = lerp(0.34, 2.7, b); p.gr = 0.12 * Math.sin(q * TAU * 3) * b; p.gy -= 1.5 * b; p.my = -1.2 * b;
  } else if ((q = en(10000, 10900)) >= 0) {
    /* ¡Achís! */
    p.sq *= llave(q, [0, 1], [0.5, 1.12], [0.6, 0.76, "g"], [1, 1, "r"]); p.gy -= llave(q, [0.5, 0], [0.62, 8], [1, 0, "r"]);
    p.gesto = q > 0.35 && q < 0.75 ? GESTO.feliz : 0; p.boca = BOCA.o; p.bocaK = q < 0.55 ? 0.5 : 0; p.polvo = q > 0.58 ? (q - 0.58) / 0.42 : -1; p.ola = 2;
  }
}

/* ============================================================
   Las especies: una por color.
   ojos: [rx, ry, separación, cuánto más grande es el derecho, párpado 0..1]
   ============================================================ */
export const TP_ESPECIES = [
  { n: "Amanita", som: "amanita", ojos: [4.5, 5.6, 5, 1.08, 0], cejas: "gruesas", boca: "diente" },
  { n: "Capirote", som: "puntiagudo", ojos: [4.4, 5, 4.9, 1, 0.42], cejas: "", boca: "chueca" },
  { n: "Boina", som: "boina", ojos: [4.2, 4.6, 6, 1, 0], cejas: "finas", boca: "chica", pecas: true },
  { n: "Rebozuelo", som: "rebozuelo", ojos: [4.7, 6, 5, 1, 0], cejas: "", boca: "sonrisa", pestanas: true },
  { n: "Pagoda", som: "pagoda", ojos: [4, 4.8, 4.7, 1, 0.12], cejas: "gruesas", boca: "bigote" },
  { n: "Campana", som: "campana", ojos: [4, 5, 5.2, 1.32, 0.25], cejas: "", boca: "colmillo" },
  { n: "Volantes", som: "volantes", ojos: [4.1, 4.4, 5.6, 1, 0], cejas: "finas", boca: "chica", lentes: true },
  { n: "Moño", som: "mono", ojos: [4.8, 6, 5.1, 1, 0.08], cejas: "", boca: "gatito", pestanas: true, rubor: true },
  { n: "Enoki", som: "enoki", ojos: [3.3, 3.8, 5.4, 1, 0], cejas: "", boca: "chica", rubor: true },
  { n: "Morilla", som: "morilla", ojos: [4.3, 4.8, 4.6, 1, 0.3], cejas: "junta", boca: "barba" }
];
const CREMA = "#fdf1dc", CREMA_S = "#e6c79e", LAM = "#e9cfa6";

/* ---------- una pieza de celuloide ----------
   Relleno, sombra plana en media luna, brillo, lo que va pintado adentro y
   la tinta, un poco más gruesa abajo a la derecha (como un pincel). */
function pieza(g, traza, o) {
  traza(g); g.fillStyle = o.c; g.fill();
  if (o.sombra || o.luz || o.dentro) {
    g.save(); g.clip();
    if (o.sombra) {
      g.fillStyle = o.sombra; g.fillRect(-200, -200, 400, 400);
      g.save(); g.translate(-(o.dx || 0), -(o.dy || 0)); traza(g); g.fillStyle = o.c; g.fill(); g.restore();
    }
    if (o.dentro) o.dentro(g);
    if (o.luz) o.luz(g);
    g.restore();
  }
  const w = o.w == null ? 2.1 : o.w;
  if (!w) return;
  g.lineJoin = g.lineCap = "round"; g.strokeStyle = TINTA; g.lineWidth = w;
  if (o.sombra || o.luz || o.dentro) traza(g);
  g.stroke();
  if (w > 1.6) { g.save(); g.translate(0.45, 0.6); traza(g); g.lineWidth = w * 0.78; g.stroke(); g.restore(); }
}
const trazo = (g, w = 1.4, col = TINTA) => { g.lineJoin = g.lineCap = "round"; g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
const brilloSom = (x0, y0, xc, yc, x1, y1, w = 3.2) => g => { g.strokeStyle = "rgba(255,255,255,0.72)"; g.lineCap = "round"; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(xc, yc, x1, y1); g.stroke(); g.beginPath(); g.moveTo(x1 + 3.6, y1 - 0.8); g.lineTo(x1 + 4.8, y1 - 1); g.stroke(); };
function lunares(g, L, col, s) { g.fillStyle = col; L.forEach(([x, y, r, q = 0.86], i) => { ovalo(g, x, y, r, r * q, s + i * 13, 0.1, 7); g.fill(); }); }

/* ---------- los sombreros ----------
   Base del ala en y = 0, copa hacia arriba. `v` = { s: semilla, dir, d:
   cuánto se corre el dibujo hacia donde mira, flex: el resorte de las puntas }. */
const SOMBRERO = {
  amanita(g, col, v) {
    const L = v.dir === "n" ? [[-11, -13, 5], [6, -20, 4.4], [15, -8, 3.6], [0, -6, 3], [-20, -3, 3.4]] : [[-14 + v.d, -12, 5], [3 + v.d, -18, 5.4], [17 + v.d, -9, 4.2], [-2 + v.d, -4.6, 3], [-23 + v.d, -2, 3], [9 + v.d, -3, 2.2]];
    pieza(g, gg => poli(gg, [[-25, 2], [-25.5, -8], [-18, -20], [0, -27], [18, -20], [25.5, -8], [25, 2], [13, 5], [-13, 5]], v.s, 0.4), {
      c: col, sombra: tono(col, -0.32), dx: 4, dy: 3.4, dentro: gg => lunares(gg, L, "#fff8e8", v.s), luz: brilloSom(-19, -8, -17, -17, -8, -21.5)
    });
  },
  puntiagudo(g, col, v) {
    const q = v.flex;
    pieza(g, gg => poli(gg, [[-24, 2.5], [-22, -5], [-12, -15], [-5 + q * 0.3, -28], [6 + q, -35], [13 + q * 1.5, -29 + Math.abs(q) * 0.3], [6 + q * 0.6, -25], [11, -14], [22, -5], [24, 2.5], [0, 6]], v.s, 0.4), {
      c: col, sombra: tono(col, -0.32), dx: 4, dy: 2,
      dentro: gg => { gg.strokeStyle = tono(col, -0.5); gg.lineWidth = 1.5; gg.lineCap = "round"; gg.beginPath(); gg.moveTo(-3, -21); gg.quadraticCurveTo(2, -19, 7, -21); gg.moveTo(-9, -13); gg.quadraticCurveTo(-3, -10.5, 3, -12); gg.stroke(); lunares(gg, [[-13 + v.d, -4, 3], [3 + v.d, -6, 3.6], [15 + v.d, -2.5, 2.6]], tono(col, 0.62), v.s); },
      luz: brilloSom(-15, -7, -11, -14, -5, -22, 2.8)
    });
  },
  boina(g, col, v) {
    /* Un brote que se mece arriba. */
    const q = v.flex * 0.06;
    g.save(); g.translate(1, -15); g.rotate(q);
    g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(-1.5, -6, 0, -10); trazo(g, 4.2); g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(-1.5, -6, 0, -10); trazo(g, 1.9, "#8fd45a");
    for (const e of [-1, 1]) { g.save(); g.translate(0, -9.5); g.scale(e, 1); g.rotate(-0.35 + q * e * 2); pieza(g, gg => poli(gg, [[0, 0], [5, -5], [12, -3], [8, 2]], v.s + e, 0.3), { c: "#9be064", sombra: "#5da53a", dy: -2, w: 1.7 }); g.restore(); }
    g.restore();
    pieza(g, gg => poli(gg, [[-30, -1], [-28, -8], [-14, -15], [0, -17], [14, -15], [28, -8], [30, -1], [20, 4], [0, 5.5], [-20, 4]], v.s, 0.4), {
      c: col, sombra: tono(col, -0.32), dx: 4, dy: 3.6,
      dentro: gg => { gg.strokeStyle = tono(col, 0.45); gg.lineWidth = 2; gg.beginPath(); gg.ellipse(v.d, -7, 20, 7, 0, 0, TAU); gg.stroke(); gg.beginPath(); gg.ellipse(v.d, -8.5, 9, 3.2, 0, 0, TAU); gg.stroke(); },
      luz: brilloSom(-23, -6, -17, -11, -9, -13.2, 2.8)
    });
  },
  rebozuelo(g, col, v) {
    /* Un embudo al revés, con el borde de arriba ondulado. */
    const q = v.flex * 0.3;
    pieza(g, gg => poli(gg, [[-15, 3], [-17, -6], [-27, -17 + q], [-24, -23 - q], [-15, -19], [-8, -26 + q], [1, -21], [10, -27 - q], [17, -20], [26, -23 + q], [27, -16 - q], [17, -6], [15, 3], [0, 5]], v.s, 0.4), {
      c: col, sombra: tono(col, -0.28), dx: 4, dy: 1,
      dentro: gg => { gg.strokeStyle = tono(col, -0.38); gg.lineWidth = 1.6; gg.lineCap = "round"; gg.beginPath(); for (const x of [-10, -4.5, 1, 6.5, 12]) { gg.moveTo(x * 0.9 + v.d * 0.4, 2.5); gg.quadraticCurveTo(x * 1.05 + v.d * 0.6, -6, x * 1.65 + v.d, -14); } gg.stroke(); },
      luz: brilloSom(-15, -3, -17, -9, -22, -16, 2.6)
    });
  },
  pagoda(g, col, v) {
    pieza(g, gg => poli(gg, [[-26, 3], [-22, -5], [-11, -12], [11, -12], [22, -5], [26, 3], [0, 5.5]], v.s, 0.4), { c: col, sombra: tono(col, -0.32), dx: 4, dy: 2.4, dentro: gg => lunares(gg, [[-15 + v.d, -2.5, 2.8], [15 + v.d, -3, 2.6], [1 + v.d, -1, 2.8]], "#fff3d6", v.s), luz: brilloSom(-19, -2, -16, -6, -11, -8, 2.4) });
    g.save(); g.translate(v.flex * 0.35, -11); g.rotate(v.flex * 0.018);
    pieza(g, gg => poli(gg, [[-18, 2], [-15, -6], [-6, -13], [6, -13], [15, -6], [18, 2], [0, 4]], v.s + 5, 0.4), { c: tono(col, 0.18), sombra: tono(col, -0.18), dx: 3.4, dy: 2, dentro: gg => lunares(gg, [[-8 + v.d * 0.7, -4, 2.6], [6 + v.d * 0.7, -6, 3]], "#fff3d6", v.s + 3) });
    g.translate(v.flex * 0.3, -12);
    pieza(g, gg => ovalo(gg, 0, -2, 4.6, 4.8, v.s + 9, 0.06, 9), { c: "#ffd94a", sombra: "#d99a1e", dx: 1.6, dy: 1.6, w: 1.8 });
    g.restore();
  },
  campana(g, col, v) {
    const q = v.flex * 0.4;
    pieza(g, gg => poli(gg, [[-21 + q, 5], [-21, -8], [-16, -22], [-6, -31], [6, -31], [16, -22], [21, -8], [21 + q, 5], [15 + q, 1], [10 + q, 8], [5 + q, 2], [-1 + q, 6], [-7 + q, 1.5], [-13 + q, 7]], v.s, 0.35), {
      c: col, sombra: tono(col, -0.34), dx: 4.4, dy: 1,
      dentro: gg => { gg.strokeStyle = tono(col, 0.38); gg.lineWidth = 2.2; gg.lineCap = "round"; gg.beginPath(); for (const x of [-12, -4, 5, 13]) { gg.moveTo(x + v.d, -2); gg.quadraticCurveTo(x * 0.95 + v.d, -13, x * 0.45 + v.d * 0.5, -25); } gg.stroke(); },
      luz: brilloSom(-16, -10, -14.5, -20, -8, -26)
    });
  },
  volantes(g, col, v) {
    /* Dos volantes que se mueven como una medusa. */
    const q = v.flex;
    const vol = (r, y, a, s) => gg => { const pp = []; const n = 9; for (let i = 0; i <= n; i++) pp.push([-r + i * 2 * r / n + q * 0.3, y + (i % 2 ? a : -0.5) + Math.sin(q * 0.3 + i) * 0.7]); pp.push([r * 0.78, y - 9], [-r * 0.78, y - 9]); poli(gg, pp, s, 0.3); };
    pieza(g, vol(25, 4, 4, v.s), { c: tono(col, -0.16), sombra: tono(col, -0.42), dx: 4, dy: 0 });
    pieza(g, gg => { vol(22, -4, 4, v.s + 2)(gg); }, { c: tono(col, 0.22), sombra: tono(col, -0.1), dx: 4, dy: 0, w: 1.9 });
    pieza(g, gg => poli(gg, [[-20, -8], [-15, -20], [0, -27], [15, -20], [20, -8], [0, -5]], v.s + 4, 0.4), { c: col, sombra: tono(col, -0.32), dx: 4, dy: 2.6, dentro: gg => lunares(gg, [[-8 + v.d, -14, 3], [5 + v.d, -19, 3.4], [12 + v.d, -11, 2.2], [0 + v.d, -10, 1.8]], "#c9fff4", v.s), luz: brilloSom(-14, -12, -12, -18, -5, -22.5, 2.6) });
  },
  mono(g, col, v) {
    /* Dos lóbulos, como un corazón gordo, con un moño. */
    pieza(g, gg => poli(gg, [[-23, 2], [-26, -9], [-20, -22], [-9, -25], [0, -19], [9, -25], [20, -22], [26, -9], [23, 2], [0, 5.5]], v.s, 0.4), {
      c: col, sombra: tono(col, -0.28), dx: 4, dy: 3.4, dentro: gg => lunares(gg, [[-15 + v.d, -7, 2.2], [-7 + v.d, -13, 1.8], [13 + v.d, -8, 2.2], [3 + v.d, -5, 1.8], [18 + v.d, -15, 1.8], [-19 + v.d, -15, 1.7]], "#fff", v.s), luz: brilloSom(-20, -9, -20, -17, -13, -20.5)
    });
    if (v.dir !== "n") {
      g.save(); g.translate(12 + v.d * 0.5, -21); g.rotate(0.25 + v.flex * 0.02);
      for (const e of [-1, 1]) { g.save(); g.scale(e, 1); g.rotate(v.flex * 0.02 * e); pieza(g, gg => poli(gg, [[0, 0], [9, -6.5], [11, 0], [9, 6]], v.s + e, 0.3), { c: "#fff6e4", sombra: "#ffb7cf", dy: -2.4, w: 1.7 }); g.restore(); }
      pieza(g, gg => ovalo(gg, 0, 0, 3, 3, v.s, 0.06, 8), { c: "#ff4f8e", w: 1.6 }); g.restore();
    }
  },
  enoki(g, col, v) {
    /* Tres hijitos arriba y una bola grande. */
    for (const [x, y, r, a] of [[-11, -20, 5.2, 0.9], [10, -22, 4.4, 1.2]]) {
      const q = v.flex * 0.4 * a; g.beginPath(); g.moveTo(x * 0.7, -15); g.quadraticCurveTo(x, y + 2, x + q, y - 6); trazo(g, 5); g.beginPath(); g.moveTo(x * 0.7, -15); g.quadraticCurveTo(x, y + 2, x + q, y - 6); trazo(g, 2.4, CREMA);
      pieza(g, gg => poli(gg, [[x + q - r, y - 6], [x + q - r * 0.8, y - 11], [x + q, y - 13.5], [x + q + r * 0.8, y - 11], [x + q + r, y - 6], [x + q, y - 4.5]], v.s + x, 0.3), { c: "#fffdf6", sombra: "#c9d3e6", dx: 2, dy: 1.6, w: 1.8 });
    }
    pieza(g, gg => poli(gg, [[-20, 3], [-23, -7], [-18, -18], [-7, -23], [7, -23], [18, -18], [23, -7], [20, 3], [0, 6]], v.s, 0.4), {
      c: "#fbfcff", sombra: "#c4cfe4", dx: 4.6, dy: 4, dentro: gg => { gg.fillStyle = "rgba(150,170,205,0.35)"; gg.beginPath(); gg.ellipse(v.d, 3, 19, 3.6, 0, 0, TAU); gg.fill(); }, luz: brilloSom(-17, -8, -16, -15, -9, -19)
    });
  },
  morilla(g, col, v) {
    pieza(g, gg => poli(gg, [[-18, 4], [-21, -6], [-17, -20], [-8, -31], [2, -34], [11, -29], [18, -18], [21, -5], [18, 4], [0, 6]], v.s, 0.5), {
      c: tono(col, 0.14), sombra: tono(col, -0.22), dx: 4, dy: 2,
      dentro: gg => {
        gg.fillStyle = tono(col, -0.46);
        for (let f = 0; f < 5; f++) for (let i = -2; i <= 2; i++) { const y = -1 - f * 6.8, x = i * 9 + (f % 2) * 4.5 - 2 + v.d * 0.6; ovalo(gg, x, y, 3.1, 2.6, v.s + f * 7 + i, 0.16, 7); gg.fill(); }
      }, luz: brilloSom(-15, -10, -13, -21, -6, -28, 2.6)
    });
  }
};

/* ---------- la cara ---------- */
function cara(g, k, p, lado, s, abre) {
  const E = TP_ESPECIES[k], [rx, ry, sep, dif, parp] = E.ojos.map((v, i) => i < 2 ? v * 1.1 : i === 2 ? v * 1.06 : v), G = p.gesto, y0 = -22.4;
  const O = lado ? [[2.2, rx * 0.8, ry * 0.94, -1], [9.6 - (4.9 - sep), rx * 0.92 * dif, ry * dif, 1]] : [[-sep, rx, ry, -1], [sep, rx * dif, ry * dif, 1]];
  /* Rubor y pecas, debajo de los ojos. */
  if (E.rubor || p.rubor) { g.fillStyle = "rgba(255,110,130,0.42)"; for (const x of lado ? [10] : [-9, 9]) { g.beginPath(); g.ellipse(x, -13.4, 2.9, 1.8, 0, 0, TAU); g.fill(); } }
  if (E.pecas) { g.fillStyle = "#c98d5a"; for (const [x, y] of lado ? [[7, -13.6], [9.3, -12.8], [9, -14.8]] : [[-9, -14], [-7, -12.6], [9, -14], [7, -12.6]]) { g.beginPath(); g.arc(x, y, 0.75, 0, TAU); g.fill(); } }
  for (const [x, ex, ey, l] of O) {
    if (G === GESTO.feliz || abre < 0.12) {
      g.beginPath(); if (G === GESTO.feliz) { g.moveTo(x - ex * 0.85, y0 + 1.6); g.quadraticCurveTo(x, y0 - ey * 0.85, x + ex * 0.85, y0 + 1.6); } else { g.moveTo(x - ex * 0.85, y0 + 0.6); g.quadraticCurveTo(x, y0 + 3, x + ex * 0.85, y0 + 0.6); }
      trazo(g, 1.9); if (E.pestanas) { g.beginPath(); g.moveTo(x + l * ex * 0.85, y0 + 1); g.lineTo(x + l * (ex + 2.2), y0 - 0.4); trazo(g, 1.3); } continue;
    }
    if (G === GESTO.equis) { g.beginPath(); g.moveTo(x - 3, y0 - 3); g.lineTo(x + 3, y0 + 3); g.moveTo(x + 3, y0 - 3); g.lineTo(x - 3, y0 + 3); trazo(g, 2.1); continue; }
    const kk = G === GESTO.susto ? 1.16 : G === GESTO.maldad ? 1.05 : 1;
    const ojo = gg => ovalo(gg, x, y0, ex * kk, ey * kk, s + x * 7, 0.04, 10);
    ojo(g); g.fillStyle = G === GESTO.hueco ? "#3c5f8c" : "#fff"; g.fill();
    g.save(); g.clip();
    if (G !== GESTO.hueco) {
      g.fillStyle = "rgba(120,110,190,0.25)"; g.beginPath(); g.ellipse(x, y0 - ey * 0.95, ex * 1.3, ey * 0.62, 0, 0, TAU); g.fill();
      const pr = G === GESTO.susto ? 1.5 : G === GESTO.maldad ? 2.5 : Math.min(ex, ey) * 0.6;
      const px = x + p.mx * 0.85 + (lado ? 1.3 : -l * 0.7), py = y0 + 0.6 + p.my;
      if (G === GESTO.maldad) { g.fillStyle = "#ff3f9a"; g.beginPath(); g.arc(px, py, pr + 0.7, 0, TAU); g.fill(); g.fillStyle = TINTA; g.beginPath(); g.ellipse(px, py, 1, pr, 0, 0, TAU); g.fill(); }
      else { g.fillStyle = TINTA; g.beginPath(); g.ellipse(px, py, pr, pr * 1.18, 0, 0, TAU); g.fill(); }
      g.fillStyle = "#fff"; g.beginPath(); g.arc(px + pr * 0.36, py - pr * 0.5, pr * 0.4, 0, TAU); g.arc(px - pr * 0.4, py + pr * 0.5, pr * 0.18, 0, TAU); g.fill();
    } else { g.fillStyle = "#cfe6ff"; g.beginPath(); g.arc(x + 0.8, y0 - 1.4, 1.2, 0, TAU); g.fill(); }
    /* El párpado: baja según la especie, el parpadeo y el humor. */
    const cae = Math.max(G === GESTO.susto || G === GESTO.hueco ? 0 : parp * 0.75, 1 - abre, G === GESTO.enojo || G === GESTO.maldad ? 0.3 : 0, G === GESTO.triste ? 0.28 : 0);
    if (cae > 0.02) {
      const inc = G === GESTO.enojo || G === GESTO.maldad ? -l * 0.42 : G === GESTO.triste ? l * 0.36 : 0;
      g.translate(x, y0 - ey * kk + cae * ey * 2 * kk); g.rotate(inc); g.fillStyle = tono(TP_COLORES[k], 0.42); g.fillRect(-9, -14, 18, 14);
      g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); trazo(g, 1.7);
    }
    g.restore();
    ojo(g); trazo(g, 1.7);
    if (E.pestanas && G !== GESTO.hueco) { g.beginPath(); for (const q of [0, 1]) { g.moveTo(x + l * ex * (0.72 + q * 0.2), y0 - ey * (0.66 - q * 0.36)); g.lineTo(x + l * (ex + 2.4 + q * 0.4), y0 - ey * (0.98 - q * 0.45)); } trazo(g, 1.4); }
  }
  if (E.lentes && G !== GESTO.hueco) {
    g.beginPath(); for (const [x, ex, ey] of O) { g.moveTo(x + ex + 1.9, y0); g.ellipse(x, y0, ex + 1.9, ey + 1.7, 0, 0, TAU); } trazo(g, 1.7, "#7a3b8f");
    g.beginPath(); g.moveTo(O[0][0] + O[0][1] + 1.9, y0 - 1); g.lineTo(O[1][0] - O[1][1] - 1.9, y0 - 1); trazo(g, 1.7, "#7a3b8f");
  }
  /* Cejas: se dibujan sobre el ala del sombrero, así siempre se leen. */
  const cj = p.ceja || (G === GESTO.enojo || G === GESTO.maldad ? -0.45 : G === GESTO.triste ? 0.5 : 0);
  if (E.cejas || cj) {
    const w = E.cejas === "gruesas" ? 3 : E.cejas === "junta" ? 3.2 : 1.8, yy = y0 - ry - 2.2 - (G === GESTO.susto ? 2.4 : 0);
    g.beginPath();
    if (E.cejas === "junta" && !lado) { g.moveTo(-9, yy + 1 + cj * 2); g.quadraticCurveTo(0, yy - 1 - cj * 4, 9, yy + 1 + cj * 2); }
    else for (const [x, ex, , l] of O) { g.moveTo(x - ex * 0.8, yy + (l < 0 ? cj : -cj) * 3); g.quadraticCurveTo(x, yy - 1.4, x + ex * 0.8, yy + (l < 0 ? -cj : cj) * 3); }
    trazo(g, w);
  }
  boca(g, E, p, lado, s);
}
function boca(g, E, p, lado, s) {
  const x = lado ? 7 : 0, y = -11.6, a = p.bocaK, ROJO = "#8e2348", LEN = "#ff7f98";
  const abierta = (w, h, dientes) => {
    pieza(g, gg => poli(gg, [[x - w, y - 1.6], [x, y - 1], [x + w, y - 1.6], [x + w * 0.72, y + h * 0.7], [x, y + h], [x - w * 0.72, y + h * 0.7]], s, 0.2), {
      c: ROJO, w: 1.6, dentro: gg => { gg.fillStyle = LEN; gg.beginPath(); gg.ellipse(x, y + h * 0.95, w * 0.6, h * 0.5, 0, 0, TAU); gg.fill(); if (dientes) { gg.fillStyle = "#fff"; gg.fillRect(x - w, y - 2.4, w * 2, 2.5); } }
    });
  };
  switch (p.boca) {
    case BOCA.o: { const r = 1.7 + a * 1.9; pieza(g, gg => ovalo(gg, x, y + 0.8, r, r * 1.2, s, 0.06, 9), { c: ROJO, w: 1.6, dentro: gg => { gg.fillStyle = LEN; gg.beginPath(); gg.ellipse(x, y + 0.8 + r, r * 0.8, r * 0.55, 0, 0, TAU); gg.fill(); } }); return; }
    case BOCA.risa: abierta(5.2, 2 + a * 4.4, true); return;
    case BOCA.bostezo: { if (a < 0.1) break; pieza(g, gg => ovalo(gg, x, y + 1, 2.4 + a * 1.4, 1 + a * 3.6, s, 0.05, 9), { c: ROJO, w: 1.6, dentro: gg => { gg.fillStyle = LEN; gg.beginPath(); gg.ellipse(x, y + 1 + a * 3.4, 2.6, a * 1.8, 0, 0, TAU); gg.fill(); } }); return; }
    case BOCA.triste: g.beginPath(); g.moveTo(x - 4, y + 1.6); g.quadraticCurveTo(x - 1.6, y - 1.8, x, y + 0.4); g.quadraticCurveTo(x + 1.6, y - 1.8, x + 4, y + 1.6); trazo(g, 1.8); return;
    case BOCA.plana: g.beginPath(); g.moveTo(x - 3.4, y); g.lineTo(x + 3.4, y + 0.3); trazo(g, 1.8); return;
    case BOCA.lengua: g.beginPath(); g.moveTo(x - 3.6, y - 0.4); g.quadraticCurveTo(x, y + 1.8, x + 3.8, y - 0.8); trazo(g, 1.7); pieza(g, gg => ovalo(gg, x + 2.6, y + 1.8, 1.8, 2.3, s, 0.05, 8), { c: LEN, w: 1.4 }); return;
    case BOCA.dientes: {
      pieza(g, gg => poli(gg, [[x - 6, y - 2.4], [x, y - 1], [x + 6, y - 2.4], [x + 4, y + 2.6], [x - 4, y + 2.6]], s, 0.2), { c: "#fff", w: 1.6, dentro: gg => { gg.beginPath(); for (let i = -4; i <= 4; i += 2) { gg.moveTo(x + i, y - 3); gg.lineTo(x + i, y + 3); } gg.moveTo(x - 6, y + 0.3); gg.lineTo(x + 6, y + 0.3); trazo(gg, 0.8); } }); return;
    }
  }
  /* La boca de cada especie. */
  const linea = (x0, y0, cx, cy, x1, y1, w = 1.8) => { g.beginPath(); g.moveTo(x + x0, y + y0); g.quadraticCurveTo(x + cx, y + cy, x + x1, y + y1); trazo(g, w); };
  switch (E.boca) {
    case "diente": linea(-4.4, -1, 0, 3, 4.4, -1.4); pieza(g, gg => { gg.beginPath(); gg.rect(x - 0.6, y + 0.8, 2.6, 2.7); }, { c: "#fff", w: 1.2 }); break;
    case "chueca": linea(-3.2, 0.6, 1, 1.4, 4, -1.4); break;
    case "sonrisa": abierta(4.4, 2.6 + a, true); break;
    case "colmillo": linea(-4, -0.4, 1, 2.4, 4.8, -2); pieza(g, gg => { gg.beginPath(); gg.moveTo(x + 1.6, y + 0.4); gg.lineTo(x + 3, y + 3.2); gg.lineTo(x + 4.2, y - 0.6); gg.closePath(); }, { c: "#fff", w: 1.1 }); break;
    case "gatito": linea(-3.6, -0.6, -2, 2, 0, -0.2); linea(0, -0.2, 2, 2, 3.6, -0.6); break;
    case "bigote": {
      const m = x + 0.2; pieza(g, gg => poli(gg, [[m, y - 2.4], [m + 4, y - 3], [m + 9, y - 0.6], [m + 10.4, y - 3], [m + 7.4, y + 2.4], [m + 1.6, y + 1], [m, y + 0.2], [m - 1.6, y + 1], [m - 7.4, y + 2.4], [m - 10.4, y - 3], [m - 9, y - 0.6], [m - 4, y - 3]], s, 0.25), { c: "#6b3a22", w: 1.6 }); break;
    }
    case "barba": {
      pieza(g, gg => poli(gg, [[x - 9, y - 2], [x - 4, y - 2.6], [x, y - 1.4], [x + 4, y - 2.6], [x + 9, y - 2], [x + 6.6, y + 4], [x + 2.4, y + 3], [x, y + 6], [x - 2.4, y + 3], [x - 6.6, y + 4]], s, 0.3), { c: "#fff4df", sombra: "#dcbf97", dx: 1.6, dy: 1.6, w: 1.7 });
      linea(-2, 0, 0, 1.4, 2, 0, 1.5); break;
    }
    default: linea(-2.4, -0.4, 0, 1.8, 2.4, -0.4);
  }
}

/* ---------- brazos y pies ---------- */
function brazo(g, x, y, a, largo, lado, mano, s) {
  const L = 11.5 * largo, hx = x + Math.sin(a) * L * lado, hy = y + Math.cos(a) * L;
  const cx = (x + hx) / 2 + Math.cos(a) * 3 * lado, cy = (y + hy) / 2 + 1.6 - Math.sin(a) * 1.4;
  const l = () => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(cx, cy, hx, hy); };
  l(); trazo(g, 5.8); l(); trazo(g, 3, CREMA);
  g.save(); g.translate(hx, hy); g.rotate(-a * lado); g.scale(lado, 1);
  if (mano === 2) {
    /* Un dedo que acusa. */
    pieza(g, gg => poli(gg, [[-2.6, -1], [2.6, -1], [2.4, 2], [1.4, 8.4], [-0.6, 8.4], [-1, 3], [-2.8, 2.4]], s, 0.2), { c: "#fffaf0", w: 1.6 });
  } else if (mano === 1) {
    pieza(g, gg => poli(gg, [[-2.4, -0.8], [2.4, -0.8], [5.2, 1.6], [4.4, 3], [2.6, 2.4], [2.6, 6], [0.8, 6.2], [0.4, 3.4], [-0.8, 6.2], [-2.6, 5.6], [-3, 2]], s, 0.15), { c: "#fffaf0", w: 1.5 });
  } else {
    pieza(g, gg => ovalo(gg, 0, 1.6, 3.4, 3.2, s, 0.05, 9), { c: "#fffaf0", sombra: "#eacfa8", dx: 1.2, dy: 1.2, w: 1.7 });
    g.beginPath(); g.moveTo(2.2, 0.4); g.quadraticCurveTo(3.6, 1.4, 2.6, 2.8); trazo(g, 1.1);
  }
  g.restore();
  return { x: hx, y: hy };
}
function pie(g, x, y, r, col, lado, s) {
  g.save(); g.translate(x, y); g.rotate(r);
  pieza(g, gg => poli(gg, lado ? [[-4.4, 0.4], [-4.6, -4], [0.6, -5], [6, -3.4], [7, 0.4]] : [[-5.6, 0.6], [-5, -4], [0, -5.4], [5, -4], [5.6, 0.6]], s, 0.25), { c: col, sombra: tono(col, -0.3), dx: 1.6, dy: 1.6, w: 1.9 });
  g.restore();
}

/* ---------- un Champi de pie, mirando a `dir` (s, n, e) ----------
   `E` = lo que ponen los resortes: { gx, gy, gr, flex, falda }. */
function champi(g, k, dir, p, s, E, abre = 1) {
  const col = TP_COLORES[k], lado = dir === "e", atras = dir === "n", bota = tono(col, -0.42), infla = 1 + p.infla * 0.42;
  const sx = p.ancho / Math.pow(Math.max(0.3, p.sq), 0.75) * infla, sy = p.sq * (1 + p.infla * 0.12);
  /* Los pies no se aplastan con el cuerpo. */
  if (p.fantasma) cola(g, p, k);
  else {
    const sepa = lado ? 3.4 : 6.2;
    pie(g, -sepa + p.px1, -p.py1 + (p.salto ? 1 : 0), p.pr1, bota, lado, s + 40);
    if (!lado) pie(g, sepa + p.px2, -p.py2, p.pr2, bota, lado, s + 41);
  }
  g.save(); g.translate(0, -3); g.scale(sx, sy); g.translate(0, 3);
  if (lado) brazo(g, 4, -14.5, p.bi, p.li, 1, 0, s + 1);
  if (atras) { brazo(g, -9.4, -14.5, p.bi, p.li, -1, p.mano, s + 1); brazo(g, 9.4, -14.5, p.bd, p.ld, 1, p.mano, s + 2); }
  /* El tallo. */
  pieza(g, gg => poli(gg, [[-11, -3.4], [-13.2, -10], [-12.4, -24], [-10.6, -38], [10.6, -38], [12.4, -24], [13.2, -10], [11, -3.4], [0, -1.6]], s + 3, 0.35), {
    c: CREMA, sombra: CREMA_S, dx: lado ? -3.4 : 3.6, dy: 0.6,
    dentro: gg => {
      /* La sombra del sombrero sobre la cara. */
      gg.fillStyle = "rgba(150,90,120,0.22)"; gg.beginPath(); gg.ellipse(0, -35, 16, 5, 0, 0, TAU); gg.fill();
      if (atras) { gg.beginPath(); gg.moveTo(-4, -25); gg.quadraticCurveTo(-5.4, -19, -4, -12); gg.moveTo(3.6, -23); gg.quadraticCurveTo(5, -17, 4, -13); trazo(gg, 1.2, "#cfa97c"); }
    }
  });
  /* La falda del hongo, del color del jugador: se mece al caminar. */
  const q = E.falda;
  pieza(g, gg => { const pp = [[-11.5, -9.4], [11.5, -9.4]]; for (let i = 0; i <= 6; i++) pp.push([15.4 - i * 5.13 + q * 1.4, -4.2 + (i % 2 ? 1.8 : -0.6) + Math.sin(q + i * 1.1) * 0.7]); poli(gg, pp, s + 6, 0.25); }, { c: tono(col, 0.26), sombra: tono(col, -0.12), dx: 3, dy: -1.6, w: 1.8 });
  if (!atras) cara(g, k, p, lado, s, abre);
  /* De frente, un brazo alzado pasa por delante del sombrero (si no, el ala lo tapa). */
  const izq = () => brazo(g, -12, -14.4, p.bi, p.li * (p.bi > 1.8 ? 1.5 : 1), -1, p.mano === 1 ? 1 : 0, s + 1), der = () => brazo(g, 12, -14.4, p.bd, p.ld * (p.bd > 1.8 ? 1.5 : 1), 1, p.mano, s + 2), frente = !lado && !atras;
  if (frente && p.bi <= 1.8) izq();
  if (frente && p.bd <= 1.8) der();
  g.restore();
  if (lado && !p.fantasma) pie(g, 3.4 * 0.2 + p.px2, -p.py2, p.pr2, bota, true, s + 41);
  /* El sombrero, encima, atado con un resorte. */
  if (!p.suelto) {
    g.save();
    g.translate((lado ? 0.6 : 0) + p.gx + E.gx, -3 + (-31.4) * sy + p.gy + E.gy); g.rotate(p.gr + E.gr); g.scale(p.ancho * (1 + p.infla * 0.12), 1 + (p.sq - 1) * 0.35);
    laminas(g); SOMBRERO[TP_ESPECIES[k].som](g, col, { s: s + 60, dir, d: lado ? 4 : 0, flex: E.flex });
    g.restore();
  }
  if (frente && (p.bi > 1.8 || p.bd > 1.8)) { g.save(); g.translate(0, -3); g.scale(sx, sy); g.translate(0, 3); if (p.bi > 1.8) izq(); if (p.bd > 1.8) der(); g.restore(); }
  if (lado) { g.save(); g.translate(0, -3); g.scale(sx, sy); g.translate(0, 3); brazo(g, -2.4, -13.4, p.bd, p.ld, 1, p.mano, s + 2); g.restore(); }
}
/* Lo de abajo del sombrero: las laminillas, en sombra. */
function laminas(g) {
  g.fillStyle = LAM; g.beginPath(); g.ellipse(0, 2.6, 17, 4.2, 0, 0, TAU); g.fill();
  g.beginPath(); for (let i = -3; i <= 3; i++) { g.moveTo(i * 2, 1); g.lineTo(i * 4.8, 6.2 - Math.abs(i) * 0.5); } trazo(g, 0.9, "#b98d66");
}

/* La cola del fantasma, en vez de pies. */
function cola(g, p, k) {
  const pp = [[-11.5, -9]];
  for (let i = 0; i <= 6; i++) pp.push([-11.5 + i * 3.83 + Math.sin(p.ola * TAU + i) * 1.2, 3 + (i % 2 ? -5 : 2) + Math.sin(p.ola * TAU + i * 1.4) * 1.8]);
  pp.push([11.5, -9]);
  pieza(g, gg => { gg.beginPath(); curva(gg, pp, true); }, { c: CREMA, sombra: "#c9d8f2", dx: 3, w: 1.9 });
}

/* ---------- el topo de verdad ----------
   Nariz de estrella, dientes y unas garras enormes. `z` = -1 (zarpa atrás) .. 1 (golpe). */
export function topoReal(g, s, z = 0, o = {}) {
  const PELO = "#7d6594", PELO_S = "#533f6d", ROSA = "#ff8dbb";
  const garra = (x, y, r, e) => {
    g.save(); g.translate(x, y); g.rotate(r); g.scale(e, 1);
    pieza(g, gg => poli(gg, [[-6, 4], [-6.4, -3], [-2, -6.4], [4, -6], [7.4, -1.6], [6, 4.4], [0, 6.4]], s + x, 0.3), { c: ROSA, sombra: "#d95f95", dx: 2, dy: 2, w: 1.9 });
    for (let i = 0; i < 4; i++) pieza(g, gg => { gg.beginPath(); const bx = -5.4 + i * 3.7, by = -5 - (i === 1 || i === 2 ? 1.4 : 0); gg.moveTo(bx - 1.5, by + 1.6); gg.quadraticCurveTo(bx - 1, by - 6, bx + 1.6, by - 9); gg.quadraticCurveTo(bx + 2.4, by - 3, bx + 1.9, by + 1.6); gg.closePath(); }, { c: "#fff6e0", w: 1.4 });
    g.restore();
  };
  garra(-17, -19 - 5 * Math.max(0, -z), -0.5 - z * 0.3, -1);
  /* Cuerpo peludo, con mechones. */
  pieza(g, gg => poli(gg, [[-14, 0], [-17, -10], [-16, -22], [-12, -31], [-8, -35], [-6.5, -41], [-3, -36], [0, -43], [3, -36.5], [7.4, -40.5], [8, -34.5], [12, -31], [16, -22], [17, -10], [14, 0], [0, 2.4]], s + 50, 0.45), {
    c: PELO, sombra: PELO_S, dx: 4.4, dy: 2, w: 2.3,
    dentro: gg => { gg.fillStyle = "#a68cba"; gg.beginPath(); gg.ellipse(0, -5, 9.4, 9, 0, 0, TAU); gg.fill(); gg.beginPath(); for (const [x, y] of [[-12, -14], [-10, -9], [11, -15], [12, -9], [-11, -24]]) { gg.moveTo(x - 2, y); gg.lineTo(x, y + 2.4); gg.lineTo(x + 2, y); } trazo(gg, 1.1, PELO_S); }
  });
  /* Ojitos de malo. */
  for (const e of [-1, 1]) {
    g.save(); g.translate(e * 5.6 + (o.mx || 0) * 0.4, -28); pieza(g, gg => ovalo(gg, 0, 0, 3.8, 3.6, s, 0.05, 9), { c: "#fff48a", w: 1.6, dentro: gg => { gg.fillStyle = "#ff2f86"; gg.beginPath(); gg.arc((o.mx || 0) * 0.8, 0.4, 1.7, 0, TAU); gg.fill(); gg.fillStyle = PELO_S; gg.save(); gg.rotate(e * 0.45); gg.fillRect(-6, -6.4, 12, 4.8); gg.restore(); } });
    g.beginPath(); g.moveTo(-e * 4, -1.2); g.lineTo(e * 4.4, -4.6); trazo(g, 2.4); g.restore();
  }
  /* Boca y dientes de roedor. */
  pieza(g, gg => poli(gg, [[-7, -13.4], [0, -11.4], [7, -13.4], [5, -6.4], [0, -4.6], [-5, -6.4]], s + 2, 0.25), { c: "#7a1840", w: 1.7, dentro: gg => { gg.fillStyle = "#ff7f98"; gg.beginPath(); gg.ellipse(0, -4.6, 4, 2.6, 0, 0, TAU); gg.fill(); } });
  pieza(g, gg => { gg.beginPath(); gg.rect(-3, -12.6, 2.9, 4.6); gg.rect(0.1, -12.6, 2.9, 4.6); }, { c: "#fff", w: 1.2 });
  /* La nariz de estrella: once dedos que se mueven. */
  g.save(); g.translate((o.mx || 0) * 0.6, -18.4);
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * TAU + 0.2, r = 7.4 + Math.sin(s * 2.1 + i * 1.7) * 1.1;
    g.beginPath(); g.moveTo(Math.cos(a) * 2, Math.sin(a) * 2); g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.92); trazo(g, 4.4);
  }
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * TAU + 0.2, r = 7.4 + Math.sin(s * 2.1 + i * 1.7) * 1.1;
    g.beginPath(); g.moveTo(Math.cos(a) * 2, Math.sin(a) * 2); g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.92); trazo(g, 2.2, ROSA);
  }
  pieza(g, gg => ovalo(gg, 0, 0, 3.9, 3.6, s, 0.05, 9), { c: "#ffb1d1", w: 1.5 }); g.fillStyle = TINTA; g.beginPath(); g.arc(-1.3, 0.2, 0.7, 0, TAU); g.arc(1.3, 0.2, 0.7, 0, TAU); g.fill();
  g.restore();
  garra(17 + Math.max(0, z) * 5, -20 - 14 * Math.max(0, -z) + 9 * Math.max(0, z), 0.5 + z * 0.85, 1);
}

/* ---------- un personaje completo ---------- */
function dibuja(g, k, dir, p, s, E, abre) {
  const lado = dir === "e";
  if (p.tunel) return monticulo(g, p, s);
  if (p.desinfla > 0 || p.tumbado > 0) return desinflado(g, k, dir, p, s, E);
  g.save();
  if (p.hoyo) {
    hoyo(g, s); g.beginPath(); g.rect(-90, -130, 180, 130.5); g.ellipse(0, 0, 15, 5.4, 0, 0, Math.PI); g.clip();
    g.translate(0, p.hundir * 66);
  }
  g.translate(p.ladoX, p.by - p.salto); g.rotate(p.inc);
  if (p.disfraz > 0.01) {
    /* El disfraz se abre: el cuerpo vacío queda atrás, el sombrero salta y el topo sale. */
    const d = p.disfraz;
    g.save(); g.translate(-13 * d, 1 - 7 * d); g.rotate(-0.42 * d); g.scale(1 - 0.12 * d, 1 - 0.16 * d); champi(g, k, dir, { ...p, suelto: d > 0.3 ? 1 : 0, gesto: GESTO.hueco, boca: BOCA.plana, bi: 0.2, bd: 0.2, ceja: 0, sq: 1 }, s, E, 1); g.restore();
    g.save(); g.translate(3 * d, 7 * (1 - d)); g.scale((0.7 + 0.3 * d) / Math.pow(p.sq, 0.6), (0.4 + 0.6 * d) * p.sq); topoReal(g, s, p.zarpa, { mx: p.mx }); g.restore();
    if (d > 0.3) { g.save(); g.translate(-17 * d - 2, -36 - 22 * d); g.rotate(-0.75 * d); laminas(g); SOMBRERO[TP_ESPECIES[k].som](g, TP_COLORES[k], { s: s + 60, dir: "s", d: 0, flex: E.flex }); g.restore(); }
  } else champi(g, k, dir, p, s, E, abre);
  g.restore();
  if (p.hoyo) { g.save(); borde(g, s); g.restore(); }
  efectos(g, p, lado, dir === "n", s);
}
function hoyo(g, s) { pieza(g, gg => ovalo(gg, 0, 0, 17, 6.8, s + 60, 0.05, 12), { c: "#8a5b36", w: 2 }); ovalo(g, 0, 0.4, 14.4, 5, s + 61, 0.04, 12); g.fillStyle = "#170b12"; g.fill(); }
function borde(g, s) { g.beginPath(); g.ellipse(0, 0.6, 15.6, 5.8, 0, 0.15, Math.PI - 0.15); trazo(g, 4.6); g.beginPath(); g.ellipse(0, 0.6, 15.6, 5.8, 0, 0.15, Math.PI - 0.15); trazo(g, 2.4, "#a87246"); }

/* Volando como globo y, al final, hecho un trapito en el suelo. */
function desinflado(g, k, dir, p, s, E) {
  const col = TP_COLORES[k], d = p.desinfla;
  if (p.tumbado < 1) {
    g.save(); g.globalAlpha *= 1 - p.tumbado; g.translate(p.ladoX, -p.salto - 6); g.rotate(p.cr); const e = 1 - 0.42 * d; g.scale(e * (1 + 0.16 * Math.sin(d * 40)), e); g.translate(0, 6);
    champi(g, k, "s", { ...p, salto: 0, ladoX: 0, suelto: 1 }, s, E, 1);
    /* El aire que se le escapa. */
    g.beginPath(); for (const a of [-0.5, 0, 0.5]) { g.moveTo(Math.sin(a) * 6, 4); g.lineTo(Math.sin(a) * 14, 12 + Math.cos(a) * 5); } trazo(g, 2, "rgba(255,255,255,0.85)");
    g.restore();
  }
  if (p.tumbado > 0) {
    g.save(); g.globalAlpha *= p.tumbado;
    /* Las botas, el tallo como un calcetín vacío y la falda. */
    pie(g, -21, 0, -0.9, tono(col, -0.42), true, s + 40); pie(g, -15, 3.4, -0.5, tono(col, -0.42), true, s + 41);
    pieza(g, gg => poli(gg, [[-19, 1], [-17, -4.4], [-8, -7.4], [2, -6], [9, -9], [17, -6.4], [19, -1], [12, 3.6], [2, 2.6], [-8, 5]], s + 90, 0.45), { c: CREMA, sombra: CREMA_S, dx: 1, dy: 3, w: 2, dentro: gg => { gg.beginPath(); gg.moveTo(-10, -4); gg.quadraticCurveTo(-6, -1, -9, 2); gg.moveTo(-3, -4); gg.quadraticCurveTo(0, -1, -2, 1.4); trazo(gg, 1, "#c9a578"); } });
    pieza(g, gg => poli(gg, [[-17, -5.4], [-11, -8], [-9, -3], [-10, 4], [-16, 4], [-19, 0]], s + 91, 0.3), { c: tono(col, 0.26), sombra: tono(col, -0.12), dy: 2, w: 1.7 });
    g.beginPath(); for (const x of [5, 13]) { g.moveTo(x - 2.4, -5.4); g.lineTo(x + 2.4, -1); g.moveTo(x + 2.4, -5.4); g.lineTo(x - 2.4, -1); } trazo(g, 1.8);
    pieza(g, gg => ovalo(gg, 10, 2.2, 2, 2.6, s, 0.05, 8, 1.2), { c: "#ff7f98", w: 1.4 });
    /* Un almita de esporas que sube, para que se note de lejos. */
    for (let i = 0; i < 4; i++) { const f = ((p.ola || 0) + i / 4) % 1; g.fillStyle = `rgba(255,244,200,${0.75 * (1 - f)})`; g.beginPath(); g.arc(-6 + i * 6 + Math.sin(f * 7 + i) * 3, -6 - f * 30, 1.7 - f * 0.8, 0, TAU); g.fill(); }
    g.restore();
  }
  if (p.suelto) { g.save(); g.translate(p.cx, p.cy); g.rotate(p.gr); g.scale(0.86, 0.86); g.translate(0, 9); laminas(g); SOMBRERO[TP_ESPECIES[k].som](g, col, { s: s + 60, dir: "s", d: 0, flex: 0 }); g.restore(); }
  efectos(g, { ...p, golpe: -1 }, false, false, s);
}
function monticulo(g, p, s) {
  const b = Math.sin(p.ola * TAU);
  pieza(g, gg => poli(gg, [[-17, 2], [-14, -5 - b], [-5, -11 + b * 0.8], [5, -11 - b * 0.8], [14, -5 + b], [17, 2], [0, 4]], s, 0.5), { c: "#a06b40", sombra: "#6d4228", dx: 4, dy: 3, w: 2 });
  for (let i = 0; i < 5; i++) { const a = (i / 5 + p.ola) % 1; pieza(g, gg => ovalo(gg, -14 + a * 28, -4 - Math.sin(a * Math.PI) * 12, 2.2, 1.9, i, 0.15, 7), { c: i % 2 ? "#c78f5c" : "#7a4c2e", w: 1.2 }); }
  g.beginPath(); g.ellipse(0, 2, 20, 6.8, 0, 0, TAU); g.setLineDash([4, 4]); g.lineDashOffset = -p.ola * 16; trazo(g, 1.8, "#ff7ac8"); g.setLineDash([]);
}

/* ---------- lo que salta alrededor: polvo, chispas, golpes, lágrimas ---------- */
export function estallido(g, x, y, r, n, giro, col, s = 0) {
  pieza(g, gg => { gg.beginPath(); for (let i = 0; i < n * 2; i++) { const a = giro + i / (n * 2) * TAU, q = i % 2 ? r * 0.52 : r * (0.86 + azarMano(s, i) * 0.28); gg.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } gg.closePath(); }, { c: col, w: 2 });
}
function nube(g, x, y, r, a, s) { g.save(); g.globalAlpha *= a; pieza(g, gg => ovalo(gg, x, y, r, r * 0.82, s, 0.12, 8), { c: "#f3dfbd", w: r > 1.6 ? 1.3 : 0 }); g.restore(); }
function efectos(g, p, lado, atras, s) {
  if (p.polvo >= 0) {
    const f = p.polvo;
    if (p.ola === 2) for (let i = 0; i < 7; i++) nube(g, (i - 3) * (3 + f * 7), -50 - f * (8 + (i % 3) * 7), 2.8 * (1 - f * 0.6), 1 - f, i);
    else if (p.tumbado) for (const [x, r] of [[-24, 4], [24, 4], [-10, 3], [10, 3]]) nube(g, x * (1 + f * 0.5), -2 - f * 6, r * (1 - f * 0.4), 1 - f, x);
    else if (f < 0.8) { const x = lado ? -8 - f * 9 : p.ola * 7, k = f / 0.8; nube(g, x, -1.4 - f * 4, 3.4 * (1 - k * 0.55), 0.85 * (1 - k), 5); nube(g, x - (lado ? 4 : -3), -0.5 - f * 2, 2.2 * (1 - k * 0.6), 0.7 * (1 - k), 6); }
  }
  if (p.chispa >= 0 && p.chispa < 0.5) { const f = p.chispa * 2; g.save(); g.globalAlpha *= 1 - f * 0.7; estallido(g, lado ? 20 : p.ola + (atras ? 9 : -9), atras ? -30 : -16, 4 + f * 4, 4, f, "#ffe46b"); g.restore(); }
  if (p.sudor > 0 && !atras) { const f = p.sudor; g.save(); g.globalAlpha *= 1 - f; const x = -15 - f * 7, y = -34 - Math.sin(f * 3) * 6; pieza(g, gg => { gg.beginPath(); gg.moveTo(x, y - 4); gg.quadraticCurveTo(x + 3.4, y + 1, x, y + 2.4); gg.quadraticCurveTo(x - 3.4, y + 1, x, y - 4); }, { c: "#a8e2ff", w: 1.3 }); g.restore(); }
  if (p.llanto > 0 && !atras) for (const e of lado ? [1] : [-1, 1]) for (const d of [0, 0.5]) { const f = (p.llanto + d) % 1, x = e * (9 + f * 10) + (lado ? 4 : 0), y = -18 - Math.sin(f * 2.6) * 9 + f * f * 22; pieza(g, gg => ovalo(gg, x, y, 1.9, 2.5, 1, 0.05, 7), { c: "#8fd8ff", w: 1.3 }); }
  if (p.notas > 0) for (let i = 0; i < 3; i++) {
    const f = (p.notas * 3 + i / 3) % 1, x = (i - 1) * 22 + Math.sin(f * 6 + i) * 4, y = -34 - f * 26; g.save(); g.globalAlpha *= Math.min(1, (1 - f) * 2); g.translate(x, y); g.rotate(Math.sin(f * 8 + i) * 0.3);
    g.beginPath(); g.moveTo(2, 0); g.lineTo(2, -9); g.lineTo(7, -7); trazo(g, 3.4); g.beginPath(); g.moveTo(2, 0); g.lineTo(2, -9); g.lineTo(7, -7); trazo(g, 1.6, ["#ff7ac8", "#ffe46b", "#7be0ff"][i]); pieza(g, gg => ovalo(gg, 0, 0.6, 3, 2.3, i, 0.05, 7), { c: ["#ff7ac8", "#ffe46b", "#7be0ff"][i], w: 1.4 }); g.restore();
  }
  if (p.golpe >= 0) {
    const f = p.golpe, r = rebota(Math.min(1, f * 2));
    if (p.disfraz > 0.01 || p.zarpa) {
      /* Tres zarpazos y una estrella. */
      const x = lado ? 27 : 0, y = atras ? -34 : -16; g.save(); g.globalAlpha *= Math.min(1, (1 - f) * 2.4); estallido(g, x, y, 10 + r * 9, 8, 0.2, "#ffe46b", 4); estallido(g, x, y, 5 + r * 5, 7, 0.6, "#fff", 7);
      for (let i = -1; i <= 1; i++) { const l = () => { g.beginPath(); g.moveTo(x - 9 + i * 6, y - 17); g.quadraticCurveTo(x + 5 + i * 6, y - 3, x - 3 + i * 6, y + 15); }; l(); trazo(g, 5); l(); trazo(g, 2.6, "#ff4f8e"); } g.restore();
    } else { g.save(); g.globalAlpha *= 1 - f; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r0 = 14 + f * 16; g.beginPath(); g.moveTo(Math.cos(a) * r0, -8 + Math.sin(a) * r0 * 0.6); g.lineTo(Math.cos(a) * (r0 + 7), -8 + Math.sin(a) * (r0 + 7) * 0.6); trazo(g, 2.6, "#ff5a5f"); } g.restore(); }
  }
  if (p.tierra >= 0) for (let i = 0; i < 9; i++) { const f = p.tierra, a = -Math.PI * (0.08 + i / 9 * 0.84), v = 16 + azarMano(i, 2) * 20, x = Math.cos(a) * v * f * 1.6, y = Math.sin(a) * v * f * 2.2 + f * f * 40; g.save(); g.globalAlpha *= Math.min(1, (1 - f) * 3); pieza(g, gg => ovalo(gg, x, y - 2, 2.8 - f, 2.4 - f * 0.8, i, 0.18, 7), { c: i % 2 ? "#8a5b36" : "#c08a58", w: 1.3 }); g.restore(); }
}

/* ============================================================
   Los resortes: lo que hace que nada se mueva tieso.
   ============================================================ */
const reposo = () => ({ gx: 0, gy: 0, gr: 0, flex: 0, falda: 0 });
class Cuerda {
  constructor() { this.t = -1; this.reinicia(0, 0); }
  reinicia(x, y) { this.x = x; this.y = y; this.vx = this.vy = 0; this.b = 0; this.vb = 0; Object.assign(this, reposo()); this.V = { gx: 0, gy: 0, gr: 0, flex: 0, falda: 0 }; this.giro = 0; this.dir = ""; }
  /* `alto` = cuánto está alzado el cuerpo (px): el sombrero lo sigue tarde. */
  paso(t, x, y, alto, inc, dir) {
    let dt = this.t < 0 ? 0 : (t - this.t) / 1000; this.t = t;
    if (dt <= 0) { if (!this.dir) { this.x = x; this.y = y; this.b = alto; this.dir = dir; } return; }
    if (dt > 0.4 || Math.hypot(x - this.x, y - this.y) > 90) { this.reinicia(x, y); this.b = alto; this.dir = dir; return; }
    const vx = (x - this.x) / dt, vy = (y - this.y) / dt, vb = (alto - this.b) / dt;
    this.x = x; this.y = y; this.b = alto; this.vx = vx; this.vy = vy;
    if (dir !== this.dir) { this.giro = 1; this.dir = dir; }
    this.giro = Math.max(0, this.giro - dt * 7);
    const e = dir === "o" ? -1 : 1, V = this.V;
    dt = Math.min(dt, 0.05);
    for (let i = 0; i < 3; i++) {
      const h = dt / 3, r = (c, meta, K, D) => { V[c] += ((meta - this[c]) * K - V[c] * D) * h; this[c] += V[c] * h; };
      r("gy", lim(vb * 0.045 - vy * 0.006, -7, 7), 420, 21);
      r("gr", lim(-vx * e * 0.0011 - inc * 0.55, -0.32, 0.32), 210, 11);
      r("gx", lim(-vx * e * 0.012, -3, 3), 300, 18);
      r("flex", lim(-vx * e * 0.055 + vb * 0.02, -11, 11), 120, 7);
      r("falda", lim(-vx * e * 0.014 + inc * 6, -3, 3), 170, 9);
    }
  }
}

/* ============================================================
   El elenco: lo que usa la pantalla.
   ============================================================ */
const nuevoLienzo = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
export function crearElenco({ dpr = 1 } = {}) {
  const estados = new Map(), acetatos = new Map(), etiquetas = new Map(), retratos = new Map();
  let R = 2;      // píxeles por px de mundo de las etiquetas
  const estado = (k, quien = "") => { const id = quien + k; let e = estados.get(id); if (!e) estados.set(id, e = new Cuerda()); return e; };
  const fase = (anim, desde, t) => { const A = TP_ANIM[anim], q = Math.max(0, t - (desde || 0)) / A.ms; return A.bucle ? q % 1 : Math.min(1, q); };
  function cuadro(anim, desde, t) { const A = TP_ANIM[anim] || TP_ANIM.quieto, f = fase(TP_ANIM[anim] ? anim : "quieto", desde, t); return Math.min(A.cuadros - 1, Math.floor(f * A.cuadros)); }
  const parpadeo = (t, k) => { const r = (t + k * 977) % (2700 + k * 130); return r < 70 ? 1 - r / 70 : r < 150 ? (r - 70) / 80 : 1; };

  /* Dibuja a alguien en vivo, con los pies en (0, 0) de `g`. `quien` separa los resortes de una escena de los del mapa. */
  function vivo(g, m, t, quien = "") {
    const k = (m.color || 0) % TP_COLORES.length, anim = TP_ANIM[m.anim] ? m.anim : "quieto", dir = TP_DIRS.includes(m.dir) ? m.dir : "s", d = dir === "o" ? "e" : dir;
    const f = fase(anim, m.desde, t), p = poseTp(anim, d, f, { t, k }), E = estado(k, quien);
    E.paso(t, m.x || 0, m.y || 0, p.salto - p.by - (p.sq - 1) * 26, p.inc, dir);
    if (E.giro > 0) p.ancho *= 1 - 0.34 * Math.sin(E.giro * Math.PI);
    g.save(); if (dir === "o") g.scale(-1, 1);
    dibuja(g, k, d, p, Math.floor(t / 150) % 4 * 7 + 1, E, (p.gesto === GESTO.susto ? 1 : parpadeo(t, k)) * p.ojo);
    g.restore();
  }
  function sombra(g, m, anim, t) {
    if (anim === "tunel" || anim === "baja" || anim === "sube") return;
    const k = (m.color || 0) % TP_COLORES.length;
    if (anim === "cuerpo" || anim === "cae") { g.fillStyle = "rgba(42,14,48,0.34)"; ovalo(g, m.x + 2, m.y + 2.4, 27, 6.4, k, 0.05, 12); g.fill(); return; }
    const p = poseTp(anim, "s", fase(anim, m.desde, t)), r = 14.5 - Math.min(6, p.salto * 0.35);
    g.fillStyle = anim === "fantasma" ? "rgba(170,210,255,0.16)" : "rgba(42,14,48,0.36)"; ovalo(g, m.x + 1.4, m.y + 0.8, r, r * 0.34, k, 0.04, 10); g.fill();
    if (m.yo && anim !== "fantasma") { g.save(); g.beginPath(); g.ellipse(m.x, m.y + 0.6, 18, 6.8, 0, 0, TAU); g.setLineDash([7, 4.3]); g.lineDashOffset = -t / 60; trazo(g, 2.2, "#ffe07a"); g.restore(); }
  }
  /* El acetato de este personaje a esta escala. */
  function acetato(k, esc) {
    const id = k + "|" + esc; let a = acetatos.get(id);
    if (!a) {
      if (acetatos.size > 24) acetatos.delete(acetatos.keys().next().value);
      const c = nuevoLienzo(Math.ceil(CW * esc), Math.ceil(CH * esc)); acetatos.set(id, a = { c, g: c.getContext("2d"), t: -1e9, firma: "" });
    }
    return a;
  }
  function pinta(g, m, t) {
    const k = (m.color || 0) % TP_COLORES.length, anim = TP_ANIM[m.anim] ? m.anim : "quieto";
    const M = g.getTransform ? g.getTransform() : null, esc = lim(Math.round((M ? Math.hypot(M.a, M.b) : dpr) * 8) / 8, 0.25, 6);
    g.save(); if (m.alfa != null) g.globalAlpha *= m.alfa;
    sombra(g, m, anim, t);
    const a = acetato(k, esc), firma = anim + (m.dir || "") + (m.desde || 0);
    if (t - a.t >= CADENCIA || t < a.t || firma !== a.firma) {
      a.t = t; a.firma = firma;
      a.g.setTransform(1, 0, 0, 1, 0, 0); a.g.clearRect(0, 0, a.c.width, a.c.height); a.g.setTransform(esc, 0, 0, esc, AX * esc, AY * esc);
      vivo(a.g, m, t, esc < 1.2 ? "c" : "");
      if (anim === "fantasma") { a.g.setTransform(1, 0, 0, 1, 0, 0); a.g.globalCompositeOperation = "source-atop"; a.g.fillStyle = "rgba(150,200,255,0.45)"; a.g.fillRect(0, 0, a.c.width, a.c.height); a.g.globalCompositeOperation = "source-over"; }
    }
    if (anim === "fantasma") g.globalAlpha *= 0.7;
    g.drawImage(a.c, m.x - AX, m.y - AY, a.c.width / esc, a.c.height / esc);
    g.restore();
    if (m.nombre) nombre(g, m);
  }

  function etiqueta(txt, yo, k) {
    const clave = (yo ? "1" : "0") + k + txt; let e = etiquetas.get(clave); if (e) return e;
    const fs = 10.5, pad = 7, med = nuevoLienzo(1, 1).getContext("2d"); med.font = `800 ${fs * R}px ${TP_LETRA}`;
    const w = med.measureText(txt).width / R + pad * 2 + 7, h = fs + 8, c = nuevoLienzo(Math.ceil((w + 4) * R), Math.ceil((h + 4) * R)), g = c.getContext("2d");
    g.scale(R, R); g.translate(1.5, 1.5);
    g.fillStyle = TINTA; g.beginPath(); g.roundRect(0.6, 2, w, h, 7); g.fill();
    g.fillStyle = yo ? "#ffd84f" : "#fff6e2"; g.beginPath(); g.roundRect(0, 0, w, h, 7); g.fill(); trazo(g, 1.7);
    g.fillStyle = TP_COLORES[k]; g.beginPath(); g.arc(8, h / 2, 3.4, 0, TAU); g.fill(); trazo(g, 1.2);
    g.font = `800 ${fs}px ${TP_LETRA}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = TINTA; g.fillText(txt, 14, h / 2 + 0.9);
    etiquetas.set(clave, e = { c, w: w + 4, h: h + 4 }); return e;
  }
  /* Solo la etiqueta, para pintarla después del techo: `pinta` con `nombre: ""` y luego `nombre(g, m)`. */
  function nombre(g, m) {
    const anim = TP_ANIM[m.anim] ? m.anim : "quieto";
    if (!m.nombre || anim === "tunel" || anim === "cuerpo" || anim === "cae") return;
    const M = g.getTransform ? g.getTransform() : null, q = lim(Math.ceil((M ? Math.hypot(M.a, M.b) : 2) * 2) / 2, 1, 6);
    if (q > R * 1.2 || q < R * 0.5) { R = q; etiquetas.clear(); }
    const e = etiqueta(m.nombre, !!m.yo, (m.color || 0) % TP_COLORES.length);
    g.save(); if (m.alfa != null) g.globalAlpha *= m.alfa;
    g.drawImage(e.c, m.x - e.w / 2, m.y - ALTO - 15 - e.h / 2 - (anim === "fantasma" || anim === "gana" ? 9 : 0), e.w, e.h); g.restore();
  }

  /* El busto para la reunión y el final: 256×256, fondo transparente.
     cara: "normal" | "susto" | "fantasma" | "topo" | "triste" | "feliz" | "enojo". */
  function retrato(color, caraQ = "normal") {
    const k = color % TP_COLORES.length, clave = k + "|" + caraQ; let c = retratos.get(clave);
    if (!c) { c = nuevoLienzo(256, 256); pintaRetrato(c.getContext("2d"), k, caraQ); retratos.set(clave, c); }
    const d = nuevoLienzo(256, 256); d.getContext("2d").drawImage(c, 0, 0); return d;
  }
  const escena = (g, w, h, ms, op) => pintaEscena({ vivo, topoReal, estallido, sombra, colores: TP_COLORES }, g, w, h, ms, op);
  return { pinta, nombre, retrato, escena, vivo, prepara() {}, alto: ALTO, dpr, cuadro };
}

function pintaRetrato(g, k, q) {
  const p = { ...BASE, bi: 0.5, bd: 0.5 };
  if (q === "susto") { p.gesto = GESTO.susto; p.boca = BOCA.o; p.bocaK = 1; p.gy = -4; p.bi = p.bd = 2.3; p.mano = 1; }
  else if (q === "fantasma") { p.gesto = GESTO.hueco; p.boca = BOCA.o; p.bocaK = 0.5; p.fantasma = 1; p.gy = -2; }
  else if (q === "triste") { p.gesto = GESTO.triste; p.boca = BOCA.triste; p.ceja = 0.6; p.gy = 2; p.llanto = 0.3; }
  else if (q === "feliz") { p.gesto = GESTO.feliz; p.boca = BOCA.risa; p.bocaK = 0.9; p.rubor = 1; p.bi = p.bd = 2.5; p.mano = 1; }
  else if (q === "enojo") { p.gesto = GESTO.enojo; p.ceja = -0.6; p.boca = BOCA.dientes; }
  g.save(); g.translate(128, 243); g.scale(3.5, 3.5);
  if (q === "topo") { g.translate(0, 2); g.scale(1.25, 1.25); topoReal(g, 3, -0.4); }
  else { champi(g, k, "s", p, 3, reposo(), 1); efectos(g, { ...p, polvo: -1 }, false, false, 3); }
  g.restore();
  if (q === "fantasma") { g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(150,200,255,0.45)"; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = "source-over"; }
}
