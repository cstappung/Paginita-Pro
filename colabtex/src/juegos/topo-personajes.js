/* ============================================================
   El Topo — los mineros: cómo se dibujan y se animan (equipo Personajes).

   La pantalla (`topo.js`) no dibuja personas: arma una descripción de
   cada minero (`m`, abajo) y llama a `elenco.pinta(g, m, t)`. El contrato
   está en `docs/claude/juegos/topo-rediseno.md` §7 y §8.

     m = { x, y,            // los pies, en px de mundo
           dir,             // "s" | "n" | "e" | "o"
           anim, desde,     // clave de TP_ANIM y el ms (performance.now) en que empezó
           color,           // índice 0..9 (asiento)
           nombre, yo,      // etiqueta; `yo` la resalta
           alfa, sombrero } // opcionales

   Cómo funciona:
   - `pose(anim, dir, f)` dice, para el cuadro `f` (0..1 del ciclo), dónde
     van brazos, piernas, pico, casco y cara. Es pura (sin lienzo) y la
     usan los tests.
   - `dibuja(g, color, dir, pose)` pinta un minero en vectores, con los
     pies en (0, 0) y mirando a `dir`. Solo se llama al armar el atlas.
   - El atlas guarda una tira por (color, sombrero, anim, dir) y se arma
     la primera vez que se pide; en cada fotograma solo se copia un cuadro
     con `drawImage`. Su resolución sigue la escala del lienzo: si la
     cámara acerca mucho, se rehace más fino (nunca se ve borroso).
   - «o» es «e» en espejo. La sombra, el aro de «tú» y el nombre se pintan
     en vivo (son baratos) para no ensuciar el atlas.
   ============================================================ */
import { TP_PALETA as P, TP_COLORES, TP_LETRA, TP_DISTINTIVOS } from "./topo-estilo.js";
import { TINTA, azarMano, curva, ovalo, poli, tinta, pinta } from "./topo-mano.js";

/* Las animaciones: cuánto dura cada una (ms), cuántos cuadros y si se repite.
   La pantalla las usa para medir sus tiempos (p. ej. cuándo termina `cae`). */
export const TP_ANIM = {
  quieto: { ms: 1600, cuadros: 8, bucle: true },
  camina: { ms: 640, cuadros: 8, bucle: true },
  usa: { ms: 760, cuadros: 6, bucle: true },
  ataca: { ms: 500, cuadros: 6, bucle: false },
  cae: { ms: 700, cuadros: 7, bucle: false },
  cuerpo: { ms: 600, cuadros: 3, bucle: true },     // 3 cuadros: el contorno sigue «hirviendo»
  fantasma: { ms: 1800, cuadros: 8, bucle: true },
  baja: { ms: 450, cuadros: 6, bucle: false },
  sube: { ms: 450, cuadros: 6, bucle: false },
  tunel: { ms: 900, cuadros: 4, bucle: true },   // bajo tierra: un montículo que avanza (solo lo ve el topo)
  boton: { ms: 600, cuadros: 6, bucle: false },
  gana: { ms: 900, cuadros: 6, bucle: true },
  pierde: { ms: 1600, cuadros: 4, bucle: true }
};
export const TP_DIRS = ["s", "n", "e", "o"];
/* Los cascos (capa `sombrero`). Por ahora solo el base; la tienda podrá agregar más. */
export const TP_SOMBREROS = {
  casco: { n: "Sombrero de lunares", color: "#e5484d", lampara: false }
};

/* La celda del atlas, en px de mundo, y dónde caen los pies dentro de ella. */
const CW = 112, CH = 128, AX = 56, AY = 104;
/* Alto del minero dibujado (pies → copa del casco), para la cámara. */
const ALTO = 54;

/* ---------- colores ---------- */
const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgbHex = c => "#" + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
function mezcla(a, b, k) { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A.map((v, i) => v + (B[i] - v) * k)); }
/* k > 0 aclara hacia blanco, k < 0 oscurece hacia `borde`. */
const tono = (h, k) => k >= 0 ? mezcla(h, "#ffffff", k) : mezcla(h, P.borde, -k);
const lerp = (a, b, k) => a + (b - a) * k;
const suave = k => k * k * (3 - 2 * k);
const TAU = Math.PI * 2;

/* ============================================================
   Poses: qué hace el cuerpo en cada cuadro.
   Ángulos de brazo `a` en pantalla: 0 = colgando, +π/2 = hacia la
   derecha, ±π = arriba. Ángulo del mango del pico `q`: 0 = hacia arriba,
   +π/2 = hacia la derecha. En «s» y «n» el pico va en el lado
   izquierdo de la pantalla (s) o derecho (n); en «e», delante.
   ============================================================ */
const BASE = {
  by: 0, sq: 1, inc: 0, cab: 0, rot: 0, salto: 0,
  pa: 0.25, pq: -0.55, oa: -0.15, pico: true,
  pi: [0, 0],                 // piernas: avance (e) o alzada (s/n) de cada una
  ojos: "normal", boca: "normal", cejas: 0,
  luz: 1, casco: null,        // casco: null = puesto; {x, y, r} = caído en el suelo
  tumbado: 0,                 // 0..1: de pie → tendido
  fantasma: false, hundir: 0, hoyo: 0, tierra: null,
  polvo: null, chispa: null, estela: null, golpe: null, sudor: false, tunel: false,
  gorro: 0,                   // el sombrero se queda atrás y rebota (px hacia abajo)
  disfraz: 0,                 // 0..1: el disfraz de champi salta y asoma el topo (ataca)
  desinfla: 0,                // 0..1: el champi se desinfla como globo (cae, cuerpo)
  halo: false
};

export function poseTp(anim, dir, f) {
  const p = { ...BASE, pi: [0, 0] };
  const lado = dir === "e" || dir === "o";
  const ciclo = Math.sin(f * TAU);
  switch (anim) {
    case "quieto": {
      p.sq = 1 + 0.04 * ciclo; p.by = -0.4 * ciclo; p.gorro = 0.8 * Math.sin(f * TAU - 0.7);
      p.luz = [1, 0.92, 1, 0.8][Math.floor(f * 4) % 4];
      p.pa = lado ? 0.55 : -0.25; p.pq = lado ? -0.95 : -0.42;
      p.ojos = Math.floor(f * 4) === 3 ? "cerrados" : "normal";
      break;
    }
    case "camina": {
      const s = Math.sin(f * TAU), c = Math.cos(f * TAU);
      p.by = -Math.abs(s) * 3.2; p.sq = 1 - Math.abs(c) * 0.09 + 0.03;
      p.gorro = Math.abs(Math.sin(f * TAU - 0.9)) * 2.2 - 0.6;
      p.pi = lado ? [s * 5, -s * 5] : [Math.max(0, s) * 3, Math.max(0, -s) * 3];
      p.oa = lado ? -s * 0.6 : 0.15 + s * 0.12;
      p.pa = lado ? 0.55 + s * 0.12 : -0.25; p.pq = lado ? -0.95 + s * 0.08 : -0.42;
      p.inc = lado ? 0.06 : 0;
      p.cab = lado ? 0 : s * 0.04;
      /* Polvo al apoyar cada pie. */
      const apoyo = (f * 2) % 1;
      if (apoyo < 0.5) {
        const k = apoyo / 0.5, pie = f < 0.5 ? 1 : -1;
        p.polvo = [[(lado ? -6 : pie * 5) - k * 4, -1 - k * 3, 1.6 + k * 2.4, 0.5 * (1 - k)], [(lado ? -2 : pie * 7) - k * 2, -0.5 - k * 2, 1 + k * 1.6, 0.4 * (1 - k)]];
      }
      break;
    }
    case "usa": {
      /* Pica o aprieta: el pico sube y baja contra lo que tiene delante. */
      const k = f < 0.55 ? suave(f / 0.55) : 1 - suave((f - 0.55) / 0.45);
      const golpe = f >= 0.5 && f < 0.72;
      p.ojos = "atento"; p.cejas = 1;
      if (lado) { p.pa = lerp(2.6, 1.15, k); p.pq = lerp(-0.4, 2.1, k); p.oa = lerp(2.2, 1.0, k); p.inc = lerp(-0.08, 0.14, k); }
      else { p.pa = lerp(-2.7, -0.35, k); p.pq = lerp(-0.15, -2.9, k); p.oa = lerp(2.4, 0.5, k); p.by = lerp(-1, 0.5, k); }
      if (dir === "n") { p.pa = -p.pa; p.pq = -p.pq; p.oa = -p.oa; }
      if (golpe) p.chispa = lado ? { x: 26, y: -6, k: (f - 0.5) / 0.22 } : { x: dir === "n" ? 0 : -6, y: -4, k: (f - 0.5) / 0.22 };
      break;
    }
    case "ataca": {
      /* Carga atrás (0–0,4), golpe seco (0,4–0,6), remate y vuelta. */
      const carga = suave(Math.min(1, f / 0.4)), baja = suave(Math.max(0, Math.min(1, (f - 0.4) / 0.2)));
      const vuelta = suave(Math.max(0, (f - 0.7) / 0.3));
      p.ojos = "enojo"; p.cejas = -1; p.boca = "dientes";
      p.disfraz = f < 0.25 ? suave(f / 0.25) : f < 0.8 ? 1 : 1 - suave((f - 0.8) / 0.2);
      if (lado) {
        p.pa = lerp(lerp(0.35, 3.0, carga), 1.0, baja); p.pq = lerp(lerp(-0.6, -1.1, carga), 2.4, baja);
        p.oa = lerp(0, 1.4, baja); p.inc = lerp(-0.18 * carga, 0.22, baja) * (1 - vuelta);
        p.pi = [lerp(0, 6, baja), lerp(0, -4, baja)];
      } else {
        p.pa = lerp(lerp(-0.25, -3.0, carga), -0.2, baja); p.pq = lerp(lerp(-0.4, 0.4, carga), -3.0, baja);
        p.oa = lerp(0.1, 1.2, baja); p.by = lerp(-2 * carga, 1.5, baja) * (1 - vuelta);
        if (dir === "n") { p.pa = -p.pa; p.pq = -p.pq; p.oa = -p.oa; }
      }
      if (vuelta > 0) { p.pa = lerp(p.pa, lado ? 0.35 : dir === "n" ? 0.25 : -0.25, vuelta); p.pq = lerp(p.pq, lado ? -0.6 : dir === "n" ? 0.42 : -0.42, vuelta); }
      if (f >= 0.38 && f < 0.8) p.estela = { k: Math.min(1, (f - 0.38) / 0.22), sale: Math.max(0, (f - 0.6) / 0.2) };
      if (f >= 0.5 && f < 0.85) p.golpe = { k: (f - 0.5) / 0.35 };
      break;
    }
    case "cae": {
      /* Se desploma hacia atrás y el casco sale rodando. Termina igual que `cuerpo`. */
      const k = suave(Math.min(1, f / 0.75));
      p.tumbado = k; p.desinfla = k; p.ojos = f < 0.25 ? "susto" : "x"; p.boca = f < 0.25 ? "o" : "plana"; p.pico = f < 0.2;
      p.pa = lerp(0, 2.2, k); p.oa = lerp(0, -2.2, k);
      const kc = suave(Math.min(1, f / 0.9));
      p.casco = { x: lerp(0, 24, kc), y: lerp(-46, -3, kc) - Math.sin(kc * Math.PI) * 14, r: lerp(0, 2.8, kc) };
      p.luz = 1 - k * 0.8;
      if (f > 0.7) { const d = (f - 0.7) / 0.3; p.polvo = [[-18 - d * 6, -2 - d * 4, 2 + d * 4, 0.5 * (1 - d)], [10 + d * 6, -1 - d * 3, 2 + d * 3, 0.45 * (1 - d)], [-4, -3 - d * 5, 1.5 + d * 3, 0.4 * (1 - d)]]; }
      break;
    }
    case "cuerpo": {
      p.tumbado = 1; p.desinfla = 1; p.ojos = "x"; p.boca = "plana"; p.pico = false; p.luz = 0.2;
      p.pa = 2.2; p.oa = -2.2; p.casco = { x: 24, y: -3, r: 2.8 };
      p.polvo = [[-20, -1, 3, 0.25], [14, 0, 2.5, 0.2]];
      break;
    }
    case "fantasma": {
      p.fantasma = true; p.halo = true; p.pico = false; p.luz = 0; p.ojos = "hueco"; p.boca = "o";
      p.gorro = Math.sin(f * TAU - 1) * 1.5;
      p.by = -6 - Math.sin(f * TAU) * 2.5; p.inc = Math.sin(f * TAU) * 0.05;
      p.pa = (lado ? 0.6 : -0.55) + Math.sin(f * TAU + 1) * 0.15; p.oa = (lado ? -0.4 : 0.55) - Math.sin(f * TAU + 1) * 0.15;
      p.ola = f;
      break;
    }
    case "baja":
    case "sube": {
      /* El topo se hunde en la madriguera (o asoma). La tierra salta alrededor. */
      const k = anim === "baja" ? f : 1 - f;
      p.hundir = suave(k); p.hoyo = 1; p.pico = true;
      p.pa = lerp(0.25, -2.6, Math.min(1, k * 2)) * (lado ? -1 : 1); p.pq = lerp(-0.55, 0, k);
      p.oa = lerp(-0.15, 2.6, Math.min(1, k * 2)) * (lado ? -1 : 1);
      p.ojos = k > 0.2 ? "brillo" : "normal"; p.cejas = -1;
      p.tierra = { k: (f * 3) % 1, n: anim === "baja" ? 1 : -1 };
      break;
    }
    case "tunel": {
      p.tunel = true; p.ola = f;
      break;
    }
    case "boton": {
      /* Alza el puño y lo deja caer sobre el botón. */
      const sube = suave(Math.min(1, f / 0.45)), cae = suave(Math.max(0, Math.min(1, (f - 0.45) / 0.15)));
      p.ojos = "susto"; p.boca = "grito"; p.cejas = 1;
      if (lado) { p.pa = lerp(lerp(0.3, 3.0, sube), 1.3, cae); p.oa = -0.2; p.pico = false; p.inc = lerp(-0.1 * sube, 0.15, cae); }
      else { p.oa = lerp(lerp(0.15, 2.9, sube), 0.9, cae) * (dir === "n" ? -1 : 1); p.by = lerp(-2 * sube, 1, cae); }
      if (!lado) { p.pa = dir === "n" ? 0.25 : -0.25; p.pq = dir === "n" ? 0.42 : -0.42; }
      if (f >= 0.58 && f < 0.95) p.golpe = { k: (f - 0.58) / 0.37, boton: true };
      break;
    }
    case "gana": {
      const s = Math.max(0, Math.sin(f * TAU));
      p.salto = s * 9; p.sq = 1 + (s > 0.1 ? 0.08 : -0.12); p.gorro = -s * 3;
      p.ojos = "feliz"; p.boca = "risa";
      p.pa = lado ? 2.7 : -2.75; p.pq = lado ? 0.2 + s * 0.4 : -0.1 - s * 0.4; p.oa = lado ? -2.6 : 2.6 - s * 0.3;
      if (dir === "n") { p.pa = -p.pa; p.pq = -p.pq; p.oa = -p.oa; }
      p.pi = lado ? [s * 3, -s * 2] : [s * 2, s * 2];
      break;
    }
    case "pierde": {
      const s = Math.sin(f * TAU);
      p.cab = 0.18 + s * 0.03; p.by = 2; p.sq = 0.92; p.inc = s * 0.03; p.gorro = 3 + s;
      p.ojos = "triste"; p.boca = "triste"; p.cejas = 2; p.luz = 0.5;
      p.pa = lado ? 0.15 : -0.12; p.pq = lado ? 2.5 : -2.7; p.oa = lado ? -0.05 : 0.08;
      if (dir === "n") { p.pa = -p.pa; p.pq = -p.pq; p.oa = -p.oa; }
      break;
    }
  }
  /* En la espalda el pico va al otro lado (es la misma mano, vista desde atrás). */
  if (dir === "n" && !["usa", "ataca", "gana", "pierde"].includes(anim) && !p.tumbado) { p.pa = -p.pa; p.pq = -p.pq; if (anim !== "boton") p.oa = -p.oa; }
  return p;
}

/* ============================================================
   Distintivos: el dibujo del pecho, para distinguir colores sin verlos.
   Cada uno se traza centrado en (0, 0) con radio ~1.
   ============================================================ */
const DISTINTIVO = {
  estrella(g) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.45 : 1, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); },
  rayo(g) { g.beginPath(); g.moveTo(0.25, -1); g.lineTo(-0.55, 0.1); g.lineTo(-0.02, 0.1); g.lineTo(-0.3, 1); g.lineTo(0.6, -0.15); g.lineTo(0.05, -0.15); g.closePath(); g.fill(); },
  gota(g) { g.beginPath(); g.moveTo(0, -1); g.bezierCurveTo(0.5, -0.35, 0.75, 0.05, 0.75, 0.35); g.arc(0, 0.35, 0.75, 0, Math.PI); g.bezierCurveTo(-0.75, 0.05, -0.5, -0.35, 0, -1); g.fill(); },
  sol(g) { g.beginPath(); g.arc(0, 0, 0.48, 0, TAU); g.fill(); g.lineWidth = 0.22; g.lineCap = "round"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.moveTo(Math.cos(a) * 0.68, Math.sin(a) * 0.68); g.lineTo(Math.cos(a) * 1, Math.sin(a) * 1); } g.stroke(); },
  llama(g) { g.beginPath(); g.moveTo(0, -1); g.bezierCurveTo(0.45, -0.45, 0.85, 0, 0.7, 0.45); g.bezierCurveTo(0.6, 0.9, -0.6, 0.9, -0.7, 0.45); g.bezierCurveTo(-0.8, 0.05, -0.4, -0.1, -0.25, -0.5); g.bezierCurveTo(-0.1, -0.2, 0.1, -0.3, 0, -1); g.fill(); },
  luna(g) { g.beginPath(); g.arc(0, 0, 0.9, 0.5, TAU - 0.5); g.arc(0.38, -0.05, 0.62, TAU - 1.2, 1.2, true); g.closePath(); g.fill(); },
  ola(g) { g.lineWidth = 0.32; g.lineCap = "round"; g.beginPath(); for (const y of [-0.4, 0.35]) { g.moveTo(-0.9, y); g.bezierCurveTo(-0.5, y - 0.45, -0.2, y + 0.45, 0.1, y); g.bezierCurveTo(0.4, y - 0.45, 0.7, y + 0.3, 0.9, y - 0.1); } g.stroke(); },
  corazon(g) { g.beginPath(); g.moveTo(0, 0.95); g.bezierCurveTo(-1.1, 0.1, -0.85, -0.95, 0, -0.4); g.bezierCurveTo(0.85, -0.95, 1.1, 0.1, 0, 0.95); g.fill(); },
  copo(g) { g.lineWidth = 0.22; g.lineCap = "round"; g.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + Math.PI / 2; g.moveTo(Math.cos(a), Math.sin(a)); g.lineTo(-Math.cos(a), -Math.sin(a)); } g.stroke(); g.beginPath(); g.arc(0, 0, 0.25, 0, TAU); g.fill(); },
  hoja(g) { g.beginPath(); g.moveTo(-0.8, 0.8); g.bezierCurveTo(-0.9, -0.3, 0, -0.95, 0.9, -0.9); g.bezierCurveTo(0.95, 0, 0.3, 0.9, -0.8, 0.8); g.fill(); g.lineWidth = 0.14; g.strokeStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.moveTo(-0.8, 0.8); g.lineTo(0.5, -0.5); g.stroke(); }
};
export function pintaDistintivo(g, k, x, y, r, color) {
  const f = DISTINTIVO[TP_DISTINTIVOS[k % TP_DISTINTIVOS.length]];
  g.save(); g.translate(x, y); g.scale(r, r);
  g.fillStyle = g.strokeStyle = color;
  f(g);
  g.restore();
}

/* ============================================================
   El dibujo del Champi (un hongo que camina), a mano. Pies en (0, 0).
   Diciembre 2026: los mineros pasaron a ser Champis (estilo caricatura,
   docs/claude/juegos/topo-caricatura.md). Cada cuadro del atlas se
   dibuja con otra semilla `s`: el contorno «hierve» como en un dibujo
   animado. El topo es un topo de nariz estrellada disfrazado de champi:
   al atacar (`disfraz`) el disfraz salta y asoma.
   ============================================================ */
const CREMA = "#fbf0dd", CREMA_S = "#e2c79f", PIE = "#efd9b4";
const TEMBLOR = 0.55;      // cuánto tiemblan los contornos, en px de mundo
const espora = k => k === 8 ? "#cdb9ee" : "#fff8ec";

/* Brazo de fideo: sale de (x, y) con ángulo `a` (0 = colgando). Devuelve la mano. */
function brazo(g, x, y, a, s, largo = 9) {
  const hx = x + Math.sin(a) * largo, hy = y + Math.cos(a) * largo;
  const mx = (x + hx) / 2 + Math.cos(a) * 2.2, my = (y + hy) / 2 - Math.sin(a) * 1.2;
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, hx, hy);
  tinta(g, 4.6);
  g.strokeStyle = CREMA; g.lineWidth = 2.2; g.stroke();
  ovalo(g, hx, hy, 2.3, 2.1, s + 31, 0.12, 7);
  g.fillStyle = CREMA; g.fill(); tinta(g, 1.3);
  return { x: hx, y: hy };
}

/* Los ojos y la boca. `lado`: de perfil (un ojo grande adelante). */
function cara(g, p, lado, s) {
  const ojo = (x, y, rx, ry, mx, my) => {
    const o = p.ojos;
    if (o === "cerrados" || o === "feliz") {
      g.beginPath(); o === "feliz" ? g.arc(x, y + 1, rx * 0.8, Math.PI * 1.1, Math.PI * 1.9) : (g.moveTo(x - rx * 0.8, y + 0.5), g.quadraticCurveTo(x, y + 2, x + rx * 0.8, y + 0.5));
      tinta(g, 1.4); return;
    }
    if (o === "x") { g.beginPath(); g.moveTo(x - 2.4, y - 2.4); g.lineTo(x + 2.4, y + 2.4); g.moveTo(x + 2.4, y - 2.4); g.lineTo(x - 2.4, y + 2.4); tinta(g, 1.5); return; }
    const k = o === "susto" ? 1.25 : o === "triste" ? 0.9 : 1;
    ovalo(g, x, y, rx * k, ry * k, s + x * 7, 0.07, 9);
    g.fillStyle = o === "hueco" ? "#d9ecff" : "#fff"; g.fill(); tinta(g, 1.3);
    if (o === "hueco") return;
    const pr = o === "susto" ? 1.2 : o === "brillo" ? 2.2 : 1.9;
    g.fillStyle = o === "brillo" ? "#ff4fa8" : TINTA; g.beginPath(); g.arc(x + mx, y + my, pr, 0, TAU); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x + mx + 0.7, y + my - 0.8, 0.7, 0, TAU); g.fill();
    if (o === "enojo" || o === "brillo") { g.beginPath(); g.moveTo(x - rx, y - ry - 0.5); g.lineTo(x + rx, y - ry + 1.6); tinta(g, 1.6); }
    if (o === "triste") { g.beginPath(); g.moveTo(x - rx, y - ry + 1.4); g.lineTo(x + rx, y - ry - 0.6); tinta(g, 1.3); }
  };
  const mira = p.ojos === "atento" ? [0, 1] : [0.4, 0.8];
  if (lado) {
    ojo(5.2, -19.5, 3.6, 4.4, 1.2, 0.6);
    ojo(-0.2, -19, 2.4, 3.4, 0.9, 0.6);
  } else {
    ojo(-4.1, -19, 3.1, 3.9, mira[0], mira[1]);
    ojo(4.4, -19.6, 3.7, 4.6, mira[0], mira[1]);
  }
  const bx = lado ? 5.5 : 0.5, by = -11.5, b = p.boca;
  g.beginPath();
  if (b === "o" || b === "grito") { ovalo(g, bx, by, b === "grito" ? 2.6 : 1.8, b === "grito" ? 3.2 : 2.2, s + 5, 0.1, 7); g.fillStyle = "#6b1f3a"; g.fill(); tinta(g, 1.2); return; }
  if (b === "plana") { g.moveTo(bx - 3, by); g.lineTo(bx + 3, by + 0.4); tinta(g, 1.3); return; }
  if (b === "triste") { g.moveTo(bx - 3, by + 1.2); g.quadraticCurveTo(bx, by - 1.6, bx + 3, by + 1.2); tinta(g, 1.3); return; }
  if (b === "risa" || b === "dientes") {
    g.moveTo(bx - 4, by - 1); g.quadraticCurveTo(bx, by + 5, bx + 4, by - 1); g.closePath();
    g.fillStyle = "#6b1f3a"; g.fill(); tinta(g, 1.3);
    g.fillStyle = "#fff"; g.fillRect(bx - 2.6, by - 0.8, 2, 1.8); g.fillRect(bx + 0.6, by - 0.8, 2, 1.8);
    return;
  }
  /* La sonrisa de siempre, con un solo diente. */
  g.moveTo(bx - 3.2, by - 0.6); g.quadraticCurveTo(bx, by + 2.8, bx + 3.4, by - 1); tinta(g, 1.4);
  g.fillStyle = "#fff"; g.beginPath(); g.rect(bx - 0.6, by + 0.4, 2, 2); g.fill(); g.lineWidth = 0.8; g.strokeStyle = TINTA; g.stroke();
}

/* El sombrero (la capa `sombrero`; hoy el de lunares). Base del ala en y = 0. */
function sombrero(g, k, col, dir, s) {
  const osc = tono(col, -0.3);
  const traza = gg => poli(gg, [[-22, 0], [-21, -11], [-12, -21], [0, -24], [12, -21], [21, -11], [22, 0], [12, 3.2], [0, 3.8], [-12, 3.2]], s, TEMBLOR);
  pinta(g, traza, {
    relleno: col, sombra: osc, dx: 3.5, dy: 3,
    brillo: gg => { gg.strokeStyle = "#fff"; gg.lineWidth = 3; gg.lineCap = "round"; gg.beginPath(); gg.moveTo(-15, -9); gg.quadraticCurveTo(-11, -18, -3, -20); gg.stroke(); },
    borde: 2.2
  });
  /* Lunares (de espaldas, otros). El grande lleva el distintivo, para
     reconocer el color sin distinguir colores. */
  const L = dir === "n" ? [[-9, -12, 4], [8, -15, 3.6], [15, -5, 2.6], [-1, -4, 2.2], [-16, -4, 2]] : [[-11, -11, 3.8], [15, -6, 2.6], [-2, -3.5, 2.1], [-17, -3, 1.8]];
  g.fillStyle = espora(k);
  L.forEach(([x, y, r], i) => { ovalo(g, x, y, r, r * 0.9, s + i * 11, 0.1, 7); g.fill(); });
  if (dir !== "n") {
    const [cx, cy] = dir === "e" ? [9, -14] : [6, -14];
    ovalo(g, cx, cy, 5.4, 5, s + 77, 0.06, 9); g.fillStyle = espora(k); g.fill(); tinta(g, 1);
    pintaDistintivo(g, k, cx, cy, 3.3, osc);
  }
  /* Las laminillas bajo el ala. */
  g.beginPath(); for (let x = -15; x <= 15; x += 5) { g.moveTo(x * 0.92, 1.2); g.lineTo(x * 0.78, 3.6); }
  tinta(g, 0.9, 0.45);
}

/* El tallo (el cuerpo y la cara). Pies en y = 0. */
function tallo(g, p, lado, atras, s) {
  const traza = gg => poli(gg, [[-10.5, -4], [-11.5, -15], [-9.5, -27], [0, -30], [9.5, -27], [11.5, -15], [10.5, -4], [0, -2.5]], s + 3, TEMBLOR);
  pinta(g, traza, { relleno: CREMA, sombra: CREMA_S, dx: lado ? -3 : 3, dy: 0, borde: 2.2 });
  if (atras) {
    /* De espaldas: unas rayas de la corteza. */
    g.beginPath(); g.moveTo(-3, -24); g.quadraticCurveTo(-4.5, -16, -3, -8); g.moveTo(3.5, -22); g.quadraticCurveTo(5, -15, 3.8, -9);
    tinta(g, 1, 0.4);
  } else cara(g, p, lado, s);
}

/* Un champi completo, de pie, mirando a `dir` (s, n, e). */
function champi(g, k, dir, p, s) {
  const col = TP_COLORES[k % TP_COLORES.length];
  const lado = dir === "e", atras = dir === "n";
  /* Pies (o la cola del fantasma). */
  if (p.fantasma) cola(g, p);
  else for (const [i, x] of [[0, -6.5], [1, 6.5]]) {
    const al = p.pi[i] || 0, ax = lado ? x * 0.55 + al * 0.6 : x, ay = lado ? 0 : -al;
    ovalo(g, ax, -2.6 + ay, 5.4, 3.3, s + 40 + i, 0.08, 8); g.fillStyle = PIE; g.fill(); tinta(g, 1.8);
  }
  g.save(); g.scale(1, p.sq);
  /* Brazo de atrás (de perfil). */
  if (lado) brazo(g, -3, -17, p.oa, s + 1);
  tallo(g, p, lado, atras, s);
  if (!lado) { brazo(g, -10, -17, p.oa * -1 - 0.25, s + 1); brazo(g, 10, -17, p.pa + 0.25, s + 2); }
  g.restore();
  /* El sombrero va arriba, con su rebote (`gorro`). */
  g.save(); g.translate(lado ? -1.5 : 0, -27 * p.sq + p.gorro); g.rotate(p.cab + (lado ? 0.06 : 0));
  sombrero(g, k, col, dir, s);
  g.restore();
  if (lado) { g.save(); g.scale(1, p.sq); brazo(g, 4, -17, p.pa, s + 2); g.restore(); }
  if (p.halo) { ovalo(g, 0, -60 + p.gorro, 11, 3.2, s + 9, 0.08, 9); g.strokeStyle = P.lampara; g.lineWidth = 2.2; g.stroke(); }
}

/* El topo de verdad (nariz estrellada, garras rosadas), con los pies en (0, 0). */
function topoReal(g, s, k = 1) {
  const traza = gg => ovalo(gg, 0, -16, 15, 17, s + 50, 0.06, 12);
  pinta(g, traza, { relleno: "#86729a", sombra: "#65547a", dx: 3, dy: 2, borde: 2.2 });
  ovalo(g, 0, -8, 8, 8, s + 51, 0.08, 9); g.fillStyle = "#a995b5"; g.fill();
  /* Pelo parado y ojitos maliciosos. */
  g.beginPath(); g.moveTo(-7, -31); g.lineTo(-5, -36); g.lineTo(-2, -31.5); g.lineTo(0, -37); g.lineTo(2.5, -31.5); g.lineTo(5.5, -35.5); g.lineTo(7, -30.5); tinta(g, 1.4);
  g.beginPath(); g.moveTo(-8, -23); g.quadraticCurveTo(-5.5, -25.5, -3, -23); g.moveTo(3, -23); g.quadraticCurveTo(5.5, -25.5, 8, -23); tinta(g, 1.6);
  /* La nariz estrellada: once tentáculos rosados. */
  g.save(); g.translate(0, -13); g.rotate(Math.sin(s) * 0.15);
  g.beginPath();
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, r = i % 2 ? 3.6 : 8.2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fillStyle = "#ff8fbd"; g.fill(); tinta(g, 1.3);
  g.fillStyle = "#ffd0e3"; g.beginPath(); g.arc(-1, -1, 1.6, 0, TAU); g.fill();
  g.restore();
  /* Garras arriba, abiertas. */
  for (const sx of [-1, 1]) {
    g.save(); g.translate(sx * 15, -20 - 4 * k); g.scale(sx, 1);
    g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(5, 4, 6, -1); g.lineTo(4, -6); g.lineTo(2.5, -1); g.lineTo(0, -7); g.lineTo(-1, -1); g.lineTo(-4, -5); g.quadraticCurveTo(-5, 3, 0, 6);
    g.fillStyle = "#ffb3c9"; g.fill(); tinta(g, 1.3);
    g.restore();
  }
}

/* Un personaje completo, con los pies en (0, 0). `s` = semilla del trazo. */
function dibuja(g, k, dir, p, som = "casco", s = 0) {
  const lado = dir === "e", atras = dir === "n";
  if (p.tunel) return dibujaTunel(g, p);
  if (p.tumbado > 0) return dibujaTumbado(g, k, dir, p, s);
  g.save();
  if (p.hundir > 0 || p.hoyo) {
    /* Hoyo y tierra que salta. El cuerpo baja y se recorta a ras de suelo. */
    ovalo(g, 0, 0, 14, 5, s + 60, 0.08, 10); g.fillStyle = "#1a0f0a"; g.fill(); tinta(g, 2);
    if (p.tierra) for (let i = 0; i < 6; i++) {
      const a = Math.PI * (1.1 + i * 0.16), kk = (p.tierra.k + i * 0.17) % 1, r = 8 + kk * 12;
      g.fillStyle = i % 2 ? P.tierra : tono(P.tierra, 0.15); g.globalAlpha = 1 - kk;
      ovalo(g, Math.cos(a) * r, -Math.sin(kk * Math.PI) * 14 - 2, 1.8 + (i % 3) * 0.5, 1.6, s + i, 0.2, 6); g.fill();
    }
    g.globalAlpha = 1;
    g.beginPath(); g.rect(-40, -100, 80, 100 - 0.5 + 4 * (1 - p.hundir)); g.ellipse(0, 0, 14, 5, 0, 0, Math.PI); g.clip();
    g.translate(0, p.hundir * 64);
  }
  if (p.fantasma) g.globalAlpha = 0.62;
  g.translate(0, p.by - p.salto);
  g.rotate(p.inc);
  if (p.disfraz > 0) {
    /* El topo asoma por debajo y el disfraz salta hacia atrás. */
    const d = p.disfraz;
    g.save(); g.translate(0, 6 * (1 - d)); g.scale(1, Math.max(0.05, d)); topoReal(g, s, d); g.restore();
    g.save(); g.translate(-8 * d, -30 * d); g.rotate(-0.38 * d); g.scale(1 - 0.1 * d, 1 - 0.1 * d); g.globalAlpha *= 1 - 0.25 * d;
    champi(g, k, dir, p, s); g.restore();
  } else champi(g, k, dir, p, s);
  g.restore();
  efectos(g, p, lado, atras);
}

/* La cola ondulante del fantasma (en vez de pies). */
function cola(g, p) {
  const f = p.ola || 0;
  const pts = [[-10.5, -8]];
  for (let i = 0; i <= 6; i++) pts.push([-10.5 + i * 3.5, 1 + Math.sin(f * TAU + i * 1.3) * 2 + (i % 2 ? -2.5 : 1.5)]);
  pts.push([10.5, -8]);
  g.beginPath(); curva(g, pts, true);
  g.fillStyle = "rgba(214,236,255,0.65)"; g.fill(); tinta(g, 1.4, 0.6);
}

/* Desinflado en el suelo (y la caída hacia allá): un charquito de tallo
   con los ojos en cruz, y el sombrero que salió rodando. */
function dibujaTumbado(g, k, dir, p, s) {
  const col = TP_COLORES[k % TP_COLORES.length], t = p.desinfla || p.tumbado;
  if (t < 0.85) {
    g.save(); g.globalAlpha *= t < 0.6 ? 1 : 1 - (t - 0.6) / 0.25;
    g.scale(1 + 0.55 * t, Math.max(0.2, 1 - 0.78 * t));
    if (!p.casco) { g.save(); g.translate(0, -27); sombrero(g, k, col, "s", s); g.restore(); }
    tallo(g, p, false, false, s);
    g.restore();
  }
  if (t >= 0.6) {
    /* Desinflado: un charquito de tallo con la cara encima (sin aplastar, para que se lea). */
    g.save(); g.globalAlpha *= Math.min(1, (t - 0.6) / 0.25);
    pinta(g, gg => poli(gg, [[-18, -1], [-14, -7], [-4, -9], [7, -8.5], [16, -6], [19, -1], [8, 2], [-8, 2]], s + 90, 0.6), { relleno: CREMA, sombra: CREMA_S, dx: 0, dy: 2.5, borde: 2 });
    g.beginPath();
    for (const x of [-4.5, 4.5]) { g.moveTo(x - 2, -6.2); g.lineTo(x + 2, -2.2); g.moveTo(x + 2, -6.2); g.lineTo(x - 2, -2.2); }
    tinta(g, 1.4);
    g.beginPath(); g.moveTo(-2.5, 0); g.quadraticCurveTo(0, -1.2, 2.5, 0); tinta(g, 1.1);
    g.restore();
  }
  if (t > 0.6) {
    /* Esporitas alrededor, como polvo de hongo. */
    g.fillStyle = "rgba(226,199,159,0.8)";
    for (let i = 0; i < 6; i++) { const a = azarMano(i, 3, k) * TAU, r = 12 + azarMano(i, 4, k) * 10; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r * 0.35 - 2, 1.2, 0, TAU); g.fill(); }
  }
  if (p.casco) { g.save(); g.translate(p.casco.x, p.casco.y); g.rotate(p.casco.r); g.scale(0.85, 0.85); sombrero(g, k, col, "s", s); g.restore(); }
  efectos(g, p, false, false);
}

/* El montículo que avanza bajo tierra. */
function dibujaTunel(g, p) {
  const f = p.ola || 0, b = Math.sin(f * TAU);
  g.save();
  g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(0, 1, 15, 5, 0, 0, TAU); g.fill();
  poli(g, [[-13, 1], [-11, -5 - b], [-4, -9 + b * 0.5], [4, -9 - b * 0.5], [11, -5 + b], [13, 1]], Math.floor(f * 8), 0.6);
  g.fillStyle = P.tierra; g.fill(); tinta(g, 1.8);
  for (let i = 0; i < 5; i++) { const a = (i / 5 + f) % 1; g.fillStyle = i % 2 ? tono(P.tierra, -0.2) : tono(P.tierra, 0.25); g.beginPath(); g.arc(-10 + a * 20, -3 - Math.sin(a * Math.PI) * 6, 1.4, 0, TAU); g.fill(); }
  g.strokeStyle = P.topo; g.globalAlpha = 0.8; g.lineWidth = 1.6; g.setLineDash([3, 3]); g.lineDashOffset = -f * 12;
  g.beginPath(); g.ellipse(0, 1, 17, 6, 0, 0, TAU); g.stroke();
  g.restore();
}

/* Chispas, estela del golpe, polvo. */
function efectos(g, p, lado, atras) {
  if (p.polvo) for (const [x, y, r, a] of p.polvo) { g.fillStyle = `rgba(214,186,140,${a})`; ovalo(g, x, y, r, r * 0.85, Math.round(x * 3), 0.15, 7); g.fill(); }
  if (p.chispa) {
    const { x, y, k } = p.chispa;
    g.save(); g.translate(lado ? 16 : x * 0.6, y - 6); g.globalAlpha = 1 - k;
    /* Una estrellita de «¡tic!» */
    g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 2 : 5 + k * 3, a = i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.closePath(); g.fillStyle = P.lampara; g.fill(); tinta(g, 1);
    g.restore();
  }
  if (p.estela) {
    const { k, sale } = p.estela;
    g.save(); g.globalAlpha = 0.85 * (1 - sale); g.strokeStyle = P.peligro; g.lineCap = "round";
    const cx = lado ? 6 : 0, cy = -30;
    for (const [w, r] of [[4.5, 26], [2.2, 30]]) {
      g.lineWidth = w; g.beginPath();
      if (lado) g.arc(cx, cy, r, -Math.PI * 0.55, -Math.PI * 0.55 + Math.PI * 0.85 * k);
      else g.arc(cx, cy, r, -Math.PI * 0.5 - (atras ? -1 : 1) * 0.1, -Math.PI * 0.5 + (atras ? 1 : -1) * Math.PI * 0.9 * k, !atras);
      g.stroke();
    }
    g.restore();
  }
  if (p.golpe) {
    const { k, boton } = p.golpe, x = lado ? 22 : 0, y = boton ? -12 : -4;
    g.save(); g.translate(x, y); g.globalAlpha = 1 - k;
    g.strokeStyle = boton ? P.lampara : "#fff"; g.lineWidth = 2; g.lineCap = "round";
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3, r0 = 3 + k * 7, r1 = 6 + k * 13; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.7); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.7); g.stroke(); }
    g.restore();
  }
}

/* ============================================================
   El elenco: atlas por color y lo que usa la pantalla.
   ============================================================ */
export function crearElenco({ dpr = 1 } = {}) {
  const tiras = new Map(), etiquetas = new Map(), retratos = new Map();
  let R = Math.min(4, Math.max(2, Math.ceil(dpr * 2 * 2) / 2));
  const nuevoLienzo = (w, h) => {
    if (typeof OffscreenCanvas === "function") return new OffscreenCanvas(w, h);
    const c = document.createElement("canvas"); c.width = w; c.height = h; return c;
  };
  /* La tira de una animación: un cuadro por columna, cada uno de CW×CH px de mundo. */
  function tira(k, som, anim, dir) {
    const d = dir === "o" ? "e" : dir;
    const clave = k + "|" + som + "|" + anim + "|" + d;
    let t = tiras.get(clave);
    if (t) return t;
    const A = TP_ANIM[anim] || TP_ANIM.quieto, n = A.cuadros;
    const w = Math.ceil(CW * R), h = Math.ceil(CH * R);
    const c = nuevoLienzo(w * n, h), g = c.getContext("2d");
    for (let i = 0; i < n; i++) {
      g.setTransform(R, 0, 0, R, (i * w) + AX * R, AY * R);
      dibuja(g, k, d, poseTp(anim, d, A.bucle ? i / n : (n > 1 ? i / (n - 1) : 1)), som, i + 1 + k * 17);
    }
    t = { c, n, w, h };
    tiras.set(clave, t);
    return t;
  }
  /* Precalentar: arma de a una tira en los ratos libres del navegador, para
     que la primera vez que alguien camina no se note el tirón (~20 ms con
     un celular lento). La pantalla puede pedirlo al repartir (`prepara`);
     además, cada color nuevo que se pinta se encola solo. */
  const cola = [], vistos = new Set();
  let bombeando = false;
  const libre = typeof requestIdleCallback === "function" ? f => requestIdleCallback(f, { timeout: 400 }) : f => setTimeout(f, 30);
  function bombea() {
    if (!cola.length) { bombeando = false; return; }
    bombeando = true;
    libre(dl => {
      do { const [k, som, a, d] = cola.shift(); tira(k, som, a, d); }
      while (cola.length && dl && dl.timeRemaining && dl.timeRemaining() > 12);
      bombea();
    });
  }
  function prepara(colores, som = "casco", anims = ["quieto", "camina", "fantasma", "usa"]) {
    for (const k of colores) {
      const kk = k % TP_COLORES.length;
      if (vistos.has(kk + "|" + som + "|" + anims.join())) continue;
      vistos.add(kk + "|" + som + "|" + anims.join());
      for (const a of anims) for (const d of ["s", "e", "n"]) cola.push([kk, som, a, d]);
    }
    if (!bombeando && typeof setTimeout === "function") bombea();
  }
  /* Si la cámara acerca o aleja mucho, se rehace el atlas a la nueva escala. */
  function ajusta(g) {
    const T = g.getTransform ? g.getTransform() : null;
    if (!T) return;
    const s = Math.hypot(T.a, T.b);
    const quiere = Math.min(4, Math.max(1, Math.ceil(s * 2) / 2));
    if (quiere > R * 1.2 || quiere < R * 0.6) {
      R = quiere; tiras.clear(); etiquetas.clear();
      const ya = [...vistos]; vistos.clear();
      for (const v of ya) { const [k, som, an] = v.split("|"); prepara([+k], som, an.split(",")); }
    }
  }
  function cuadro(anim, desde, t) {
    const A = TP_ANIM[anim] || TP_ANIM.quieto;
    if (!A.ms || A.cuadros <= 1) return A.cuadros - 1;
    const p = Math.max(0, t - (desde || 0)) / A.ms;
    return A.bucle ? Math.floor(p * A.cuadros) % A.cuadros : Math.min(A.cuadros - 1, Math.floor(p * A.cuadros));
  }
  function etiqueta(nombre, yo) {
    const clave = (yo ? "1" : "0") + nombre;
    let e = etiquetas.get(clave);
    if (e) return e;
    const fs = 10, padX = 5;
    const med = nuevoLienzo(1, 1).getContext("2d"); med.font = `700 ${fs * R}px ${TP_LETRA}`;
    const ancho = med.measureText(nombre).width / R + padX * 2, alto = fs + 6;
    const c = nuevoLienzo(Math.ceil(ancho * R), Math.ceil(alto * R)), g = c.getContext("2d");
    g.scale(R, R);
    g.fillStyle = yo ? "#ffd166" : "rgba(255,248,236,0.92)";
    g.beginPath(); g.roundRect(1, 1, ancho - 2, alto - 2, alto / 2); g.fill();
    g.strokeStyle = TINTA; g.lineWidth = 1.4; g.stroke();
    g.font = `800 ${fs}px ${TP_LETRA}`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = TINTA; g.fillText(nombre, ancho / 2, alto / 2 + 0.5);
    e = { c, w: ancho, h: alto };
    etiquetas.set(clave, e);
    return e;
  }

  const pinta = (g, m, t) => {
    ajusta(g);
    const k = (m.color || 0) % TP_COLORES.length, anim = TP_ANIM[m.anim] ? m.anim : "quieto";
    const dir = TP_DIRS.includes(m.dir) ? m.dir : "s", som = TP_SOMBREROS[m.sombrero] ? m.sombrero : "casco";
    g.save();
    if (m.alfa != null) g.globalAlpha *= m.alfa;
    /* Sombra y aro de «tú», en vivo. */
    const enPie = anim !== "cuerpo" && anim !== "tunel" && anim !== "baja" && anim !== "sube" && anim !== "cae";
    if (enPie) {
      const fan = anim === "fantasma";
      g.fillStyle = fan ? "rgba(150,200,255,0.12)" : "rgba(0,0,0,0.38)";
      g.beginPath(); g.ellipse(m.x, m.y, 12, 4.2, 0, 0, TAU); g.fill();
      if (m.yo) { g.strokeStyle = P.lampara; g.globalAlpha *= 0.75; g.lineWidth = 1.4; g.beginPath(); g.ellipse(m.x, m.y, 15, 5.4, 0, 0, TAU); g.stroke(); g.globalAlpha /= 0.75; }
    } else if (anim === "cuerpo" || anim === "cae") {
      g.fillStyle = "rgba(0,0,0,0.32)"; g.beginPath(); g.ellipse(m.x - 18, m.y + 1, 26, 7, 0, 0, TAU); g.fill();
    }
    if (!vistos.has(k + "|" + som + "|quieto,camina,fantasma,usa")) prepara([k], som);
    const T = tira(k, som, anim, dir), i = cuadro(anim, m.desde, t);
    const x0 = m.x - AX, y0 = m.y - AY;
    if (dir === "o") {
      g.translate(m.x * 2, 0); g.scale(-1, 1);
      g.drawImage(T.c, i * T.w, 0, T.w, T.h, x0, y0, CW, CH);
      g.scale(-1, 1); g.translate(-m.x * 2, 0);
    } else g.drawImage(T.c, i * T.w, 0, T.w, T.h, x0, y0, CW, CH);
    if (m.nombre) pintaNombre(g, m, anim);
    g.restore();
  };
  function pintaNombre(g, m, anim) {
    if (!m.nombre || anim === "tunel" || anim === "cuerpo") return;
    const e = etiqueta(m.nombre, !!m.yo);
    const sube = anim === "gana" ? 8 : anim === "fantasma" ? 8 : 0;
    g.drawImage(e.c, m.x - e.w / 2, m.y - ALTO - 14 - e.h / 2 - sube, e.w, e.h);
  }
  /* Solo la etiqueta, para pintarla después del techo (que no la tape una
     pared): se llama `pinta` con `nombre: ""` y luego `nombre(g, m)`. */
  const nombre = (g, m) => {
    ajusta(g);
    g.save(); if (m.alfa != null) g.globalAlpha *= m.alfa;
    pintaNombre(g, m, TP_ANIM[m.anim] ? m.anim : "quieto");
    g.restore();
  };

  /* El busto para la reunión y el final: 128×128, fondo transparente.
     cara: "normal" | "susto" | "fantasma" | "topo" | "triste" | "feliz". */
  const retrato = (color, cara = "normal") => {
    const clave = color + "|" + cara;
    const hecho = retratos.get(clave);
    if (hecho) return copia(hecho);
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    pintaRetrato(g, color % TP_COLORES.length, cara);
    retratos.set(clave, c);
    return copia(c);
  };
  /* Cada llamada recibe su propio lienzo (se puede colgar en el DOM sin robárselo a otro). */
  function copia(c) {
    const d = document.createElement("canvas"); d.width = d.height = 128;
    d.getContext("2d").drawImage(c, 0, 0);
    return d;
  }
  /* Una escena para la intro o el final; la pantalla la llama en cada cuadro. */
  /* Las escenas dibujan pocos mineros muy grandes: en vectores, cuadro a
     cuadro (un atlas a esa escala pesaría decenas de MB y se vería borroso). */
  const vivo = {
    pinta(g, m, t) {
      const anim = TP_ANIM[m.anim] ? m.anim : "quieto", A = TP_ANIM[anim];
      const dir = TP_DIRS.includes(m.dir) ? m.dir : "s", d = dir === "o" ? "e" : dir;
      const i = cuadro(anim, m.desde, t), f = A.bucle ? i / A.cuadros : (A.cuadros > 1 ? i / (A.cuadros - 1) : 1);
      g.save(); g.translate(m.x, m.y);
      if (m.alfa != null) g.globalAlpha *= m.alfa;
      if (!["cuerpo", "tunel", "baja", "sube", "cae"].includes(anim)) { g.fillStyle = "rgba(0,0,0,0.38)"; g.beginPath(); g.ellipse(0, 0, 12, 4.2, 0, 0, TAU); g.fill(); }
      if (dir === "o") g.scale(-1, 1);
      dibuja(g, (m.color || 0) % TP_COLORES.length, d, poseTp(anim, d, f), TP_SOMBREROS[m.sombrero] ? m.sombrero : "casco", Math.floor(t / 110) % 3 + 1);
      g.restore();
    }
  };
  const escena = (g, w, h, ms, op) => pintaEscena(vivo, g, w, h, ms, op);
  const api = { pinta, nombre, retrato, escena, prepara, alto: ALTO, dpr, cuadro };
  return api;
}

/* ---------- retratos ---------- */
function pintaRetrato(g, k, cara) {
  const p = { ...BASE, pi: [0, 0] };
  if (cara === "susto") { p.ojos = "susto"; p.boca = "o"; p.cejas = 1; p.sudor = true; p.gorro = -2; }
  else if (cara === "fantasma") { p.ojos = "hueco"; p.boca = "o"; p.halo = true; }
  else if (cara === "topo") { p.ojos = "brillo"; p.boca = "dientes"; p.cejas = -1; }
  else if (cara === "triste") { p.ojos = "triste"; p.boca = "triste"; p.cejas = 2; p.gorro = 2.5; }
  else if (cara === "feliz") { p.ojos = "feliz"; p.boca = "risa"; }
  g.save();
  if (cara === "fantasma") g.globalAlpha = 0.72;
  /* Busto: el sombrero y la cara llenan el cuadro; los pies quedan fuera. */
  g.translate(64, 150); g.scale(2.35, 2.35);
  if (cara === "topo") { g.translate(0, -4); topoReal(g, 3, 1); }
  else champi(g, k, "s", p, 3);
  if (p.sudor) { g.fillStyle = "#9fd3ff"; g.beginPath(); g.moveTo(12, -26); g.quadraticCurveTo(14.5, -22, 12, -21); g.quadraticCurveTo(9.5, -22, 12, -26); g.fill(); tinta(g, 0.8); }
  g.restore();
  if (cara === "fantasma") {
    g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(170,210,255,0.28)"; g.fillRect(0, 0, 128, 128);
    g.globalCompositeOperation = "source-over";
  }
}

/* ---------- escenas (intro y final) ----------
   op = { tipo: "tecnico" | "topo" | "fin",
          yo: color, otros: [colores],              // intro
          ganan: [colores], pierden: [colores],     // fin
          topos: bool }                             // fin: ¿ganaron los topos?
   Dibuja en `g` (w×h px de lienzo) el cuadro `ms` desde que empezó. */
function pintaEscena(E, g, w, h, ms, op = {}) {
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, w, h);
  const s = Math.min(w / 360, h / 200);
  const piso = Math.min(h * 0.78, h / 2 + 80 * s);   // en un lienzo alto (celular) la escena queda al medio
  /* Fondo: roca, y un foco cálido (o morado para el topo). */
  const esTopo = op.tipo === "topo" || (op.tipo === "fin" && op.topos);
  g.fillStyle = "#3b2a1f"; g.fillRect(0, 0, w, h);
  /* Raíces que cuelgan del techo de tierra, trazadas a mano. */
  for (let i = 0; i < 7; i++) {
    const x = w * (0.06 + i * 0.15 + azarMano(i, 2) * 0.05), l = h * (0.12 + azarMano(i, 3) * 0.2), bal = Math.sin(ms / 900 + i) * 4 * s;
    g.beginPath(); g.moveTo(x, -4); g.quadraticCurveTo(x - 10 * s, l / 2, x + bal, l);
    g.strokeStyle = "#7a5a3c"; g.lineWidth = 7 * s; g.lineCap = "round"; g.stroke();
    g.strokeStyle = TINTA; g.lineWidth = 1.6 * s; g.stroke();
  }
  g.fillStyle = "#5a4030"; g.beginPath(); curva(g, [[0, piso], [w * 0.25, piso - 6 * s], [w * 0.5, piso + 4 * s], [w * 0.75, piso - 5 * s], [w, piso], [w, h], [0, h]], false); g.fill();
  const foco = g.createRadialGradient(w / 2, piso, 0, w / 2, piso, w * 0.45);
  foco.addColorStop(0, esTopo ? "rgba(176,74,143,0.45)" : "rgba(255,200,97,0.42)"); foco.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = foco; g.fillRect(0, 0, w, h);

  const ponMinero = (x, color, anim, desde, dir = "s", esc = 1, alfa = 1) => {
    g.save(); g.translate(x, piso); g.scale(s * 1.9 * esc, s * 1.9 * esc);
    E.pinta(g, { x: 0, y: 0, dir, anim, desde, color, alfa }, ms);
    g.restore();
  };
  if (op.tipo === "fin") {
    const ganan = op.ganan || [], pierden = op.pierden || [];
    const todos = [...ganan.map(c => [c, 1]), ...pierden.map(c => [c, 0])];
    const n = Math.max(1, todos.length), paso = Math.min(70 * s, w * 0.9 / n);
    todos.forEach(([c, gano], i) => {
      const x = w / 2 + (i - (n - 1) / 2) * paso;
      ponMinero(x, c, gano ? "gana" : "pierde", -i * 130, "s", gano ? 1 : 0.85, gano ? 1 : 0.6);
    });
  } else {
    const otros = (op.otros || []).slice(0, 9), yo = op.yo || 0;
    /* Los compañeros, en fila atrás; tú, al centro adelante. */
    const n = otros.length, paso = Math.min(44 * s, w * 0.9 / Math.max(1, n));
    otros.forEach((c, i) => {
      const x = w / 2 + (i - (n - 1) / 2) * paso;
      g.save(); g.translate(0, -26 * s);
      ponMinero(x, c, "quieto", -i * 210, "s", 0.7, esTopo ? 0.45 : 0.75);
      g.restore();
    });
    if (esTopo) {
      /* El topo mira a los lados, sus ojos brillan y se hunde un instante en la madriguera. */
      const t = ms % 3800;
      const anim = t < 900 ? "quieto" : t < 1400 ? "ataca" : t < 1500 ? "quieto" : t < 1950 ? "baja" : t < 2600 ? "tunel" : t < 3050 ? "sube" : "quieto";
      const desde = anim === "ataca" ? 900 : anim === "baja" ? 1500 : anim === "sube" ? 2600 : anim === "tunel" ? 1950 : 0;
      const dir = anim === "quieto" ? (t < 300 ? "e" : t < 600 ? "o" : "s") : "s";
      ponMinero(w / 2, yo, anim, ms - (t - desde), dir, 1.15);
      if (anim === "quieto" && t > 1200 && t < 1500 || t > 3050) {
        /* Destello de los ojos. */
        g.save(); g.globalAlpha = 0.6; const r = 30 * s; const gl = g.createRadialGradient(w / 2, piso - 72 * s, 0, w / 2, piso - 72 * s, r);
        gl.addColorStop(0, "rgba(255,122,217,0.55)"); gl.addColorStop(1, "rgba(255,122,217,0)"); g.fillStyle = gl; g.fillRect(w / 2 - r, piso - 72 * s - r, 2 * r, 2 * r); g.restore();
      }
    } else {
      const t = ms % 3800;
      ponMinero(w / 2, yo, t < 900 ? "quieto" : t < 1660 ? "usa" : "gana", t < 900 ? 0 : t < 1660 ? ms - (t - 900) : ms - (t - 1660), "s", 1.15);
    }
  }
  g.restore();
}
