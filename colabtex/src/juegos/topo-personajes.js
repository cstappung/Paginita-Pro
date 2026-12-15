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
import { TP_PALETA as P, TP_COLORES, TP_PIEL, TP_LETRA, TP_DISTINTIVOS } from "./topo-estilo.js";

/* Las animaciones: cuánto dura cada una (ms), cuántos cuadros y si se repite.
   La pantalla las usa para medir sus tiempos (p. ej. cuándo termina `cae`). */
export const TP_ANIM = {
  quieto: { ms: 1400, cuadros: 4, bucle: true },
  camina: { ms: 640, cuadros: 8, bucle: true },
  usa: { ms: 760, cuadros: 6, bucle: true },
  ataca: { ms: 500, cuadros: 6, bucle: false },
  cae: { ms: 700, cuadros: 7, bucle: false },
  cuerpo: { ms: 0, cuadros: 1, bucle: false },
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
  casco: { n: "Casco de minero", color: "#f2b632", lampara: true }
};

/* La celda del atlas, en px de mundo, y dónde caen los pies dentro de ella. */
const CW = 96, CH = 104, AX = 48, AY = 84;
/* Alto del minero dibujado (pies → copa del casco), para la cámara. */
const ALTO = 54;
/* Color de pelo, por asiento (se ve de espaldas y de perfil). */
const PELO = ["#3a2a20", "#1f1a17", "#6b4423", "#2b211c", "#8a5a2b", "#4a3426", "#c9a25a"];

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
  polvo: null, chispa: null, estela: null, golpe: null, sudor: false, tunel: false
};

export function poseTp(anim, dir, f) {
  const p = { ...BASE, pi: [0, 0] };
  const lado = dir === "e" || dir === "o";
  const ciclo = Math.sin(f * TAU);
  switch (anim) {
    case "quieto": {
      p.sq = 1 + 0.025 * ciclo; p.by = -0.4 * ciclo;
      p.luz = [1, 0.92, 1, 0.8][Math.floor(f * 4) % 4];
      p.pa = lado ? 0.55 : -0.25; p.pq = lado ? -0.95 : -0.42;
      p.ojos = Math.floor(f * 4) === 3 ? "cerrados" : "normal";
      break;
    }
    case "camina": {
      const s = Math.sin(f * TAU), c = Math.cos(f * TAU);
      p.by = -Math.abs(s) * 1.8; p.sq = 1 - Math.abs(c) * 0.03;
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
      p.tumbado = k; p.ojos = f < 0.25 ? "susto" : "x"; p.boca = f < 0.25 ? "o" : "plana"; p.pico = f < 0.2;
      p.pa = lerp(0, 2.2, k); p.oa = lerp(0, -2.2, k);
      const kc = suave(Math.min(1, f / 0.9));
      p.casco = { x: lerp(0, 24, kc), y: lerp(-46, -3, kc) - Math.sin(kc * Math.PI) * 14, r: lerp(0, 2.8, kc) };
      p.luz = 1 - k * 0.8;
      if (f > 0.7) { const d = (f - 0.7) / 0.3; p.polvo = [[-18 - d * 6, -2 - d * 4, 2 + d * 4, 0.5 * (1 - d)], [10 + d * 6, -1 - d * 3, 2 + d * 3, 0.45 * (1 - d)], [-4, -3 - d * 5, 1.5 + d * 3, 0.4 * (1 - d)]]; }
      break;
    }
    case "cuerpo": {
      p.tumbado = 1; p.ojos = "x"; p.boca = "plana"; p.pico = false; p.luz = 0.2;
      p.pa = 2.2; p.oa = -2.2; p.casco = { x: 24, y: -3, r: 2.8 };
      p.polvo = [[-20, -1, 3, 0.25], [14, 0, 2.5, 0.2]];
      break;
    }
    case "fantasma": {
      p.fantasma = true; p.pico = false; p.luz = 0; p.ojos = "hueco"; p.boca = "o";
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
      p.salto = s * 7; p.sq = 1 + (s > 0.1 ? 0.04 : -0.06);
      p.ojos = "feliz"; p.boca = "risa";
      p.pa = lado ? 2.7 : -2.75; p.pq = lado ? 0.2 + s * 0.4 : -0.1 - s * 0.4; p.oa = lado ? -2.6 : 2.6 - s * 0.3;
      if (dir === "n") { p.pa = -p.pa; p.pq = -p.pq; p.oa = -p.oa; }
      p.pi = lado ? [s * 3, -s * 2] : [s * 2, s * 2];
      break;
    }
    case "pierde": {
      const s = Math.sin(f * TAU);
      p.cab = 0.18 + s * 0.03; p.by = 2; p.sq = 0.95; p.inc = s * 0.03;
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
   El dibujo del minero, en vectores. Pies en (0, 0).
   ============================================================ */
function contorno(g, w = 1.6) { g.lineWidth = w; g.strokeStyle = P.borde; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

/* Un brazo: manga del overol hasta el codo, guante abajo. Devuelve la mano. */
function brazo(g, x, y, a, col, largo = 11) {
  const hx = x + Math.sin(a) * largo, hy = y + Math.cos(a) * largo;
  g.lineCap = "round";
  g.strokeStyle = P.borde; g.lineWidth = 6.6; g.beginPath(); g.moveTo(x, y); g.lineTo(hx, hy); g.stroke();
  g.strokeStyle = col; g.lineWidth = 4.2; g.beginPath(); g.moveTo(x, y); g.lineTo(hx, hy); g.stroke();
  g.fillStyle = "#6b4a2e"; g.beginPath(); g.arc(hx, hy, 2.9, 0, TAU); g.fill(); contorno(g, 1.3);
  return { x: hx, y: hy };
}
/* El pico: mango de madera desde la mano y cabeza de metal curva en la punta. */
function pico(g, x, y, q, frente = 1) {
  const dx = Math.sin(q), dy = -Math.cos(q), L = 21;
  const tx = x + dx * L, ty = y + dy * L;
  g.lineCap = "round";
  g.strokeStyle = P.borde; g.lineWidth = 4; g.beginPath(); g.moveTo(x - dx * 4, y - dy * 4); g.lineTo(tx, ty); g.stroke();
  g.strokeStyle = P.tabla; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - dx * 4, y - dy * 4); g.lineTo(tx, ty); g.stroke();
  g.strokeStyle = tono(P.tabla, 0.3); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - dx * 2, y - dy * 2); g.lineTo(tx - dx * 2, ty - dy * 2); g.stroke();
  /* Cabeza: perpendicular al mango; la punta larga hacia `frente`. */
  g.save(); g.translate(tx, ty); g.rotate(q); g.scale(frente, 1);
  g.beginPath();
  g.moveTo(-7, 3.2); g.quadraticCurveTo(-2, -2.6, 0, -2.6); g.quadraticCurveTo(5, -2.6, 12, 3.6);
  g.quadraticCurveTo(5, 0.6, 0, 1.6); g.quadraticCurveTo(-3, 1.4, -7, 3.2); g.closePath();
  g.fillStyle = "#9aa6ae"; g.fill(); contorno(g, 1.4);
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-3, -1.3); g.quadraticCurveTo(3, -1.6, 8, 1.2); g.stroke();
  g.restore();
}
/* El casco: cúpula, ala, banda y la lámpara (si `luz` > 0 brilla). */
function casco(g, x, y, dir, luz, som) {
  const S = TP_SOMBREROS[som] || TP_SOMBREROS.casco, c = S.color;
  g.save(); g.translate(x, y);
  const lado = dir === "e";
  /* Cúpula. */
  g.beginPath(); g.ellipse(0, 0, 12, 11, 0, Math.PI, 0); g.closePath();
  const gr = g.createLinearGradient(0, -11, 0, 0); gr.addColorStop(0, tono(c, 0.25)); gr.addColorStop(1, tono(c, -0.12));
  g.fillStyle = gr; g.fill(); contorno(g);
  /* Cresta central. */
  g.strokeStyle = tono(c, -0.25); g.lineWidth = 1.4;
  g.beginPath(); if (lado) g.ellipse(-1, 0, 4, 10.4, 0, Math.PI * 1.05, Math.PI * 1.6); else if (dir !== "n") { g.moveTo(-0.0, -10.6); g.lineTo(0, -6); } else { g.moveTo(0, -10.6); g.lineTo(0, -1); } g.stroke();
  /* Brillo. */
  g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.ellipse(lado ? -4 : -4.5, -6.5, 3, 1.6, -0.5, 0, TAU); g.fill();
  /* Ala. */
  g.beginPath();
  if (lado) { g.moveTo(-12.5, -0.5); g.lineTo(15, -0.5); g.quadraticCurveTo(16.5, 2.2, 13, 2.2); g.lineTo(-12.5, 2.2); g.closePath(); }
  else g.roundRect(-14, -1.2, 28, 3.6, 1.8);
  g.fillStyle = tono(c, -0.2); g.fill(); contorno(g, 1.4);
  /* Lámpara. */
  if (S.lampara && dir !== "n") {
    const lx = lado ? 9.5 : 0, ly = -5.5;
    if (luz > 0.05) {
      const h = g.createRadialGradient(lx, ly, 0, lx, ly, 9);
      h.addColorStop(0, `rgba(255,236,170,${0.55 * luz})`); h.addColorStop(1, "rgba(255,236,170,0)");
      g.fillStyle = h; g.beginPath(); g.arc(lx, ly, 9, 0, TAU); g.fill();
    }
    g.fillStyle = "#6f7a82"; g.beginPath(); if (lado) g.ellipse(lx, ly, 2.4, 3.6, 0, 0, TAU); else g.arc(lx, ly, 3.8, 0, TAU); g.fill(); contorno(g, 1.3);
    g.fillStyle = luz > 0.05 ? mezcla("#5a4a2a", "#fff6cf", luz) : "#3b3a36";
    g.beginPath(); if (lado) g.ellipse(lx + 0.6, ly, 1.4, 2.5, 0, 0, TAU); else g.arc(lx, ly, 2.5, 0, TAU); g.fill();
  } else if (dir === "n") {
    /* Por detrás: la correa de la batería. */
    g.fillStyle = "#3d3a36"; rr(g, -4, -5.5, 8, 4.2, 1.2); g.fill(); contorno(g, 1.1);
    g.fillStyle = luz > 0.4 ? P.ok : "#555"; g.beginPath(); g.arc(2, -3.4, 0.8, 0, TAU); g.fill();
  }
  g.restore();
}
/* La cara, según la expresión. `lado` dibuja el perfil. */
function cara(g, x, y, p, lado, piel) {
  g.save(); g.translate(x, y);
  const ojo = P.borde;
  const ox = lado ? [5.4] : [-3.7, 3.7], oy = 0.5;
  /* Mejillas. */
  g.fillStyle = "rgba(232,110,90,0.35)";
  for (const cx of lado ? [3.2] : [-5.6, 5.6]) { g.beginPath(); g.ellipse(cx, 3.6, 2, 1.3, 0, 0, TAU); g.fill(); }
  g.fillStyle = ojo; g.strokeStyle = ojo; g.lineCap = "round";
  for (const cx of ox) {
    switch (p.ojos) {
      case "cerrados": case "feliz":
        g.lineWidth = 1.3; g.beginPath();
        if (p.ojos === "feliz") g.arc(cx, oy + 0.8, 1.7, Math.PI * 1.1, Math.PI * 1.9); else { g.moveTo(cx - 1.7, oy); g.lineTo(cx + 1.7, oy); }
        g.stroke(); break;
      case "x":
        g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx - 1.5, oy - 1.5); g.lineTo(cx + 1.5, oy + 1.5); g.moveTo(cx + 1.5, oy - 1.5); g.lineTo(cx - 1.5, oy + 1.5); g.stroke(); break;
      case "susto":
        g.fillStyle = "#fff"; g.beginPath(); g.ellipse(cx, oy, 2.3, 2.7, 0, 0, TAU); g.fill(); g.lineWidth = 0.9; g.stroke();
        g.fillStyle = ojo; g.beginPath(); g.arc(cx + (lado ? 0.6 : 0), oy, 1, 0, TAU); g.fill(); break;
      case "hueco":
        g.fillStyle = "rgba(20,30,45,0.85)"; g.beginPath(); g.ellipse(cx, oy, 1.9, 2.5, 0, 0, TAU); g.fill(); break;
      case "brillo":
        g.fillStyle = P.topo; g.shadowColor = "#ff7ad9"; g.shadowBlur = 4;
        g.beginPath(); g.ellipse(cx, oy, 1.7, 1.2, 0, 0, TAU); g.fill(); g.shadowBlur = 0; break;
      case "triste":
        g.beginPath(); g.ellipse(cx, oy + 0.6, 1.3, 1.5, 0, 0, TAU); g.fill(); break;
      default: {
        const h = p.ojos === "atento" || p.ojos === "enojo" ? 1.6 : 2.1;
        g.beginPath(); g.ellipse(cx + (lado ? 0.3 : 0), oy, 1.45, h, 0, 0, TAU); g.fill();
        g.fillStyle = "#fff"; g.beginPath(); g.arc(cx + (lado ? 0.8 : 0.5), oy - 0.7, 0.55, 0, TAU); g.fill(); g.fillStyle = ojo;
      }
    }
  }
  /* Cejas. */
  if (p.cejas) {
    g.lineWidth = 1.1; g.beginPath();
    for (const cx of ox) {
      const s = lado ? 1 : Math.sign(cx);
      if (p.cejas === -1) { g.moveTo(cx - 1.8 * s, oy - 3.6); g.lineTo(cx + 1.6 * s, oy - 2.4); }
      else if (p.cejas === 2) { g.moveTo(cx - 1.8 * s, oy - 2.6); g.lineTo(cx + 1.6 * s, oy - 3.6); }
      else { g.moveTo(cx - 1.7, oy - 3.9); g.quadraticCurveTo(cx, oy - 4.7, cx + 1.7, oy - 3.9); }
    }
    g.stroke();
  }
  /* Nariz de perfil. */
  if (lado) { g.fillStyle = piel; g.beginPath(); g.ellipse(9.6, 2.2, 1.7, 1.5, 0, 0, TAU); g.fill(); g.lineWidth = 1; g.strokeStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.arc(9.6, 2.2, 1.6, -0.6, 1.6); g.stroke(); g.strokeStyle = ojo; }
  /* Boca. */
  const mx = lado ? 6.2 : 0, my = 5.2;
  g.lineWidth = 1.1; g.fillStyle = "#5a2020";
  switch (p.boca) {
    case "o": g.beginPath(); g.ellipse(mx, my + 0.4, 1.3, 1.7, 0, 0, TAU); g.fill(); break;
    case "grito": g.beginPath(); g.ellipse(mx, my + 0.6, 1.9, 2.2, 0, 0, TAU); g.fill(); break;
    case "risa": g.beginPath(); g.arc(mx, my - 0.6, 2.6, 0.1, Math.PI - 0.1); g.closePath(); g.fill(); g.fillStyle = "#e06070"; g.beginPath(); g.arc(mx, my + 1.2, 1.1, 0, Math.PI); g.fill(); break;
    case "dientes": g.fillStyle = "#fff"; rr(g, mx - 2.4, my - 0.6, 4.8, 2, 0.6); g.fill(); g.lineWidth = 0.9; g.stroke(); break;
    case "plana": g.beginPath(); g.moveTo(mx - 1.7, my); g.lineTo(mx + 1.7, my); g.stroke(); break;
    case "triste": g.beginPath(); g.arc(mx, my + 2.2, 2, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); break;
    default: g.beginPath(); g.arc(mx, my - 1, 2, 0.35, Math.PI - 0.35); g.stroke();
  }
  g.restore();
}

/* Un minero completo, con los pies en (0, 0). */
function dibuja(g, k, dir, p, som = "casco") {
  const col = TP_COLORES[k % TP_COLORES.length], piel = TP_PIEL[k % TP_PIEL.length];
  const osc = tono(col, -0.28), cla = tono(col, 0.2);
  const lado = dir === "e", atras = dir === "n";
  if (p.tunel) return dibujaTunel(g, col, p);
  if (p.tumbado > 0) return dibujaTumbado(g, k, dir, p, som);
  g.save();
  if (p.hundir > 0 || p.hoyo) {
    /* Hoyo y tierra que salta. El cuerpo baja y se recorta a ras de suelo. */
    g.fillStyle = "#120c08"; g.beginPath(); g.ellipse(0, 0, 14, 5, 0, 0, TAU); g.fill();
    g.strokeStyle = P.tierra; g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, 0, 15, 5.8, 0, 0, TAU); g.stroke();
    if (p.tierra) for (let i = 0; i < 6; i++) {
      const a = Math.PI * (1.1 + i * 0.16), kk = (p.tierra.k + i * 0.17) % 1, r = 8 + kk * 12;
      g.fillStyle = i % 2 ? P.tierra : tono(P.tierra, 0.15); g.globalAlpha = 1 - kk;
      g.beginPath(); g.arc(Math.cos(a) * r, -Math.sin(kk * Math.PI) * 14 - 2, 1.6 + (i % 3) * 0.5, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    g.beginPath(); g.rect(-40, -100, 80, 100 - 0.5 + 4 * (1 - p.hundir)); g.ellipse(0, 0, 14, 5, 0, 0, Math.PI); g.clip();
    g.translate(0, p.hundir * 58);
  }
  if (p.fantasma) g.globalAlpha = 0.62;
  g.translate(0, p.by - p.salto);
  g.rotate(p.inc);
  if (lado) dibujaLado(g, k, p, col, osc, cla, piel, som);
  else dibujaFrente(g, k, p, col, osc, cla, piel, som, atras);
  g.restore();
  efectos(g, p, lado, atras, col);
}

/* De frente (s) o de espaldas (n). */
function dibujaFrente(g, k, p, col, osc, cla, piel, som, atras) {
  const sp = atras ? 1 : -1;               // lado de pantalla del brazo del pico
  const pickAtras = atras ? (Math.cos(p.pq) > -0.2) : false;
  /* Piernas y botas (o la cola del fantasma). */
  if (p.fantasma) cola(g, col, osc, p);
  else for (const s of [-1, 1]) {
    const al = p.pi[s < 0 ? 0 : 1];
    g.fillStyle = osc; rr(g, s * 5 - 3.6, -14 - al, 7.2, 10, 2.5); g.fill(); contorno(g, 1.4);
    g.fillStyle = "#2f2621"; rr(g, s * 5 - 4.4, -6 - al, 8.8, 6.5, [3, 3, 2, 2]); g.fill(); contorno(g, 1.4);
    g.fillStyle = "rgba(255,255,255,0.18)"; rr(g, s * 5 - 3, -5.2 - al, 4, 1.6, 0.8); g.fill();
  }
  g.save(); g.scale(1, p.sq);
  /* El pico va detrás del cuerpo si se ve de espaldas y apunta arriba. */
  const mano0 = { x: sp * 11, y: -26 };
  if (atras && p.pico && pickAtras) { const h = { x: mano0.x + Math.sin(p.pa) * 11, y: mano0.y + Math.cos(p.pa) * 11 }; pico(g, h.x, h.y, p.pq, sp); }
  /* Torso: overol con peto, tirantes, cinturón y distintivo. */
  g.fillStyle = col; rr(g, -11, -31, 22, 19, [7, 7, 5, 5]); g.fill(); contorno(g);
  g.fillStyle = osc; rr(g, -11, -15.5, 22, 3.4, 1.2); g.fill();
  g.fillStyle = P.lampara; rr(g, -2, -15.8, 4, 4, 1); g.fill(); contorno(g, 0.9);
  if (!atras) {
    g.fillStyle = cla; rr(g, -6.5, -28, 13, 11, 3); g.fill(); g.strokeStyle = osc; g.lineWidth = 1; g.stroke();
    g.fillStyle = "#f3ece2"; g.beginPath(); g.arc(0, -22.6, 4.4, 0, TAU); g.fill(); g.strokeStyle = osc; g.lineWidth = 0.9; g.stroke();
    pintaDistintivo(g, k, 0, -22.6, 3, P.borde);
    g.fillStyle = P.lampara; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 5, -28.2, 1.1, 0, TAU); g.fill(); }
  } else {
    g.strokeStyle = osc; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-7, -30); g.lineTo(6, -16.5); g.moveTo(7, -30); g.lineTo(-6, -16.5); g.stroke();
    g.fillStyle = "#f3ece2"; g.beginPath(); g.arc(0, -23.4, 3.6, 0, TAU); g.fill(); g.strokeStyle = osc; g.lineWidth = 0.9; g.stroke();
    pintaDistintivo(g, k, 0, -23.4, 2.4, P.borde);
  }
  g.fillStyle = "rgba(255,255,255,0.16)"; rr(g, -9, -30, 5, 12, 2.5); g.fill();
  /* Brazos. */
  brazo(g, -sp * 11, -26, p.oa, col);
  g.restore();
  /* Cabeza. */
  g.save(); g.translate(0, -40); g.rotate(p.cab);
  if (atras) {
    /* Nuca: orejas, pelo y un poco de cuello. */
    g.fillStyle = piel; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 10.2, 1.2, 2, 2.8, 0, 0, TAU); g.fill(); contorno(g, 1.1); }
    g.fillStyle = piel; rr(g, -4.5, 5, 9, 6, 2); g.fill(); contorno(g, 1.1);
    g.fillStyle = PELO[k % PELO.length]; g.beginPath(); g.ellipse(0, 0, 10.5, 10, 0, 0, TAU); g.fill(); contorno(g);
    g.strokeStyle = "rgba(255,255,255,0.14)"; g.lineWidth = 1; g.beginPath();
    for (const x of [-5, -1.5, 2, 5.5]) { g.moveTo(x, 2); g.quadraticCurveTo(x + 0.6, 6, x - 0.4, 8.5); }
    g.stroke();
  } else {
    g.fillStyle = piel; g.beginPath(); g.ellipse(0, 0, 10.5, 10, 0, 0, TAU); g.fill(); contorno(g);
    /* Orejas y cara. */
    g.fillStyle = piel; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 10.4, 1.2, 2, 2.8, 0, 0, TAU); g.fill(); contorno(g, 1.1); }
    g.fillStyle = piel; g.beginPath(); g.ellipse(0, 0, 10.5 - 0.8, 10 - 0.8, 0, 0, TAU); g.fill();
    cara(g, 0, 0, p, false, piel);
  }
  casco(g, 0, -3.5, atras ? "n" : "s", p.luz, som);
  g.restore();
  /* Brazo del pico (delante, salvo de espaldas con el pico en alto). */
  g.save(); g.scale(1, p.sq);
  if (atras && pickAtras) brazo(g, mano0.x, mano0.y, p.pa, col);
  else { const h = brazo(g, mano0.x, mano0.y, p.pa, col); if (p.pico) pico(g, h.x, h.y, p.pq, sp); }
  g.restore();
}

/* De lado, mirando a la derecha (e). */
function dibujaLado(g, k, p, col, osc, cla, piel, som) {
  /* Mano del pico; si el mango va hacia atrás (al hombro), el pico queda detrás del cuerpo. */
  const mano = { x: 1 + Math.sin(p.pa) * 11, y: (-27 + Math.cos(p.pa) * 11) * p.sq };
  const picoAtras = p.pico && Math.sin(p.pq) < -0.25;
  if (picoAtras) pico(g, mano.x, mano.y, p.pq, 1);
  /* Brazo de atrás. */
  g.save(); g.scale(1, p.sq);
  brazo(g, -1, -27, p.oa, tono(col, -0.18));
  g.restore();
  /* Piernas. */
  if (p.fantasma) cola(g, col, osc, p);
  else for (const [i, s] of [[1, -1], [0, 1]]) {
    const av = p.pi[i];
    g.save(); g.translate(0, -13); g.rotate(-av * 0.06);
    g.fillStyle = s < 0 ? tono(osc, -0.15) : osc; rr(g, -3.5, -1, 7, 9, 2.5); g.fill(); contorno(g, 1.4);
    g.fillStyle = "#2f2621"; rr(g, -4, 6.5, 10, 6.5, [3, 4, 2, 2]); g.fill(); contorno(g, 1.4);
    g.restore();
  }
  g.save(); g.scale(1, p.sq);
  /* Torso de perfil. */
  g.fillStyle = col; rr(g, -8.5, -31, 17, 19, [7, 7, 5, 5]); g.fill(); contorno(g);
  g.fillStyle = cla; rr(g, 0, -28, 7.5, 11, [3, 2, 2, 3]); g.fill(); g.strokeStyle = osc; g.lineWidth = 1; g.stroke();
  g.fillStyle = "#f3ece2"; g.beginPath(); g.arc(4.2, -22.6, 3.3, 0, TAU); g.fill(); g.strokeStyle = osc; g.lineWidth = 0.9; g.stroke();
  pintaDistintivo(g, k, 4.2, -22.6, 2.3, P.borde);
  g.fillStyle = osc; rr(g, -8.5, -15.5, 17, 3.4, 1.2); g.fill();
  g.fillStyle = "rgba(255,255,255,0.16)"; rr(g, -6.5, -30, 4, 12, 2); g.fill();
  g.restore();
  /* Cabeza de perfil. */
  g.save(); g.translate(1.5, -40); g.rotate(p.cab);
  g.fillStyle = piel; g.beginPath(); g.ellipse(0, 0, 10, 10, 0, 0, TAU); g.fill(); contorno(g);
  g.fillStyle = PELO[k % PELO.length]; g.beginPath(); g.ellipse(-4.5, 1, 6, 8, 0, Math.PI * 0.55, Math.PI * 1.5); g.fill();
  g.fillStyle = piel; g.beginPath(); g.ellipse(-2.5, 1.5, 2, 2.8, 0, 0, TAU); g.fill(); contorno(g, 1.1);
  cara(g, 0, 0, p, true, piel);
  casco(g, 0, -3.5, "e", p.luz, som);
  g.restore();
  /* Brazo de adelante con el pico. */
  g.save(); g.scale(1, p.sq);
  const h = brazo(g, 1, -27, p.pa, col);
  g.restore();
  if (p.pico && !picoAtras) pico(g, h.x, h.y * p.sq, p.pq, 1);
  g.save();
  g.restore();
}

/* La cola ondulante del fantasma (en vez de piernas). */
function cola(g, col, osc, p) {
  const f = p.ola || 0;
  g.beginPath(); g.moveTo(-10, -16);
  for (let i = 0; i <= 6; i++) {
    const x = -10 + i * 20 / 6, y = -4 + Math.sin(f * TAU + i * 1.3) * 2.4 + (i % 2 ? -2 : 1.5) - Math.abs(i - 3) * 1.2;
    g.lineTo(x, y);
  }
  g.lineTo(10, -16); g.closePath();
  const gr = g.createLinearGradient(0, -16, 0, -2); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(200,230,255,0.15)");
  g.fillStyle = gr; g.fill();
  g.strokeStyle = "rgba(220,240,255,0.5)"; g.lineWidth = 1; g.stroke();
}

/* Tendido en el suelo (y la caída hacia allá). Igual en las 4 direcciones. */
function dibujaTumbado(g, k, dir, p, som) {
  const col = TP_COLORES[k % TP_COLORES.length], piel = TP_PIEL[k % TP_PIEL.length];
  const osc = tono(col, -0.28), cla = tono(col, 0.2);
  const t = p.tumbado;
  g.save();
  /* Gira alrededor de los pies hasta quedar acostado hacia la izquierda; se aplana un poco (vista desde arriba). */
  g.scale(1, lerp(1, 0.78, t));
  g.rotate(-t * Math.PI / 2);
  /* Botas y piernas. */
  for (const s of [-1, 1]) {
    g.fillStyle = osc; rr(g, s * 5 - 3.6, -14, 7.2, 10, 2.5); g.fill(); contorno(g, 1.4);
    g.fillStyle = "#2f2621"; rr(g, s * 5 - 4.4, -6, 8.8, 6.5, [3, 3, 2, 2]); g.fill(); contorno(g, 1.4);
  }
  brazo(g, -11, -26, lerp(-0.2, -2.0, t), col);
  g.fillStyle = col; rr(g, -11, -31, 22, 19, [7, 7, 5, 5]); g.fill(); contorno(g);
  g.fillStyle = cla; rr(g, -6.5, -28, 13, 11, 3); g.fill(); g.strokeStyle = osc; g.lineWidth = 1; g.stroke();
  g.fillStyle = "#f3ece2"; g.beginPath(); g.arc(0, -22.6, 4.4, 0, TAU); g.fill();
  pintaDistintivo(g, k, 0, -22.6, 3, P.borde);
  g.fillStyle = osc; rr(g, -11, -15.5, 22, 3.4, 1.2); g.fill();
  brazo(g, 11, -26, lerp(0.2, 2.0, t), col);
  g.save(); g.translate(0, -40);
  g.fillStyle = piel; g.beginPath(); g.ellipse(0, 0, 10.5, 10, 0, 0, TAU); g.fill(); contorno(g);
  g.fillStyle = PELO[k % PELO.length]; g.beginPath(); g.ellipse(0, -5, 9, 5, 0, Math.PI, 0); g.fill();
  cara(g, 0, 0, p, false, piel);
  if (!p.casco) casco(g, 0, -3.5, "s", p.luz, som);
  g.restore();
  g.restore();
  /* El casco rodando o en el suelo; el pico tirado. */
  if (p.casco) { g.save(); g.translate(p.casco.x, p.casco.y); g.rotate(p.casco.r); casco(g, 0, 4, "s", p.luz * 0.6, som); g.restore(); }
  if (t >= 1) { g.save(); g.globalAlpha = 0.9; pico(g, 6, 6, 1.9, 1); g.restore(); }
  efectos(g, p, false, false, col);
}

/* El montículo que avanza bajo tierra. */
function dibujaTunel(g, col, p) {
  const f = p.ola || 0, b = Math.sin(f * TAU);
  g.save();
  g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(0, 1, 15, 5, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(0, -2, 13 + b, 7 - b * 0.8, 0, Math.PI, 0); g.lineTo(13, 1); g.lineTo(-13, 1); g.closePath();
  g.fillStyle = P.tierra; g.fill(); contorno(g, 1.4);
  g.fillStyle = tono(P.tierra, 0.15); g.beginPath(); g.ellipse(-3, -6 + b * 0.5, 5, 2.2, -0.2, 0, TAU); g.fill();
  for (let i = 0; i < 5; i++) { const a = (i / 5 + f) % 1; g.fillStyle = i % 2 ? tono(P.tierra, -0.2) : tono(P.tierra, 0.25); g.beginPath(); g.arc(-10 + a * 20, -3 - Math.sin(a * Math.PI) * 6, 1.3, 0, TAU); g.fill(); }
  g.strokeStyle = col; g.globalAlpha = 0.8; g.lineWidth = 1.6; g.setLineDash([3, 3]); g.lineDashOffset = -f * 12;
  g.beginPath(); g.ellipse(0, 1, 17, 6, 0, 0, TAU); g.stroke();
  g.restore();
}

/* Chispas, estela del golpe, polvo, sudor. */
function efectos(g, p, lado, atras, col) {
  if (p.polvo) for (const [x, y, r, a] of p.polvo) { g.fillStyle = `rgba(190,165,130,${a})`; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  if (p.chispa) {
    const { x, y, k } = p.chispa;
    g.save(); g.translate(x, y); g.strokeStyle = P.lampara; g.lineWidth = 1.3; g.lineCap = "round"; g.globalAlpha = 1 - k;
    for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.1 + i * 0.16), r0 = 2 + k * 5, r1 = 5 + k * 9; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); }
    g.restore();
  }
  if (p.estela) {
    const { k, sale } = p.estela;
    g.save(); g.globalAlpha = 0.8 * (1 - sale); g.strokeStyle = P.peligro; g.lineCap = "round";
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
    g.strokeStyle = boton ? P.lampara : "#fff"; g.lineWidth = 1.6; g.lineCap = "round";
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3, r0 = 3 + k * 7, r1 = 6 + k * 13; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.7); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.7); g.stroke(); }
    g.restore();
  }
  void col;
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
      dibuja(g, k, d, poseTp(anim, d, A.bucle ? i / n : (n > 1 ? i / (n - 1) : 1)), som);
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
    g.fillStyle = yo ? "rgba(40,28,10,0.82)" : "rgba(13,10,8,0.62)";
    g.beginPath(); g.roundRect(0, 0, ancho, alto, alto / 2); g.fill();
    if (yo) { g.strokeStyle = P.lampara; g.lineWidth = 1; g.beginPath(); g.roundRect(0.5, 0.5, ancho - 1, alto - 1, alto / 2); g.stroke(); }
    g.font = `700 ${fs}px ${TP_LETRA}`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = yo ? P.lampara : P.texto; g.fillText(nombre, ancho / 2, alto / 2 + 0.5);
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
      dibuja(g, (m.color || 0) % TP_COLORES.length, d, poseTp(anim, d, f), TP_SOMBREROS[m.sombrero] ? m.sombrero : "casco");
      g.restore();
    }
  };
  const escena = (g, w, h, ms, op) => pintaEscena(vivo, g, w, h, ms, op);
  const api = { pinta, nombre, retrato, escena, prepara, alto: ALTO, dpr, cuadro };
  return api;
}

/* ---------- retratos ---------- */
function pintaRetrato(g, k, cara) {
  const col = TP_COLORES[k], piel = TP_PIEL[k % TP_PIEL.length];
  const osc = tono(col, -0.28), cla = tono(col, 0.2);
  const p = { ...BASE, pi: [0, 0] };
  if (cara === "susto") { p.ojos = "susto"; p.boca = "o"; p.cejas = 1; p.sudor = true; }
  else if (cara === "fantasma") { p.ojos = "hueco"; p.boca = "o"; p.luz = 0; }
  else if (cara === "topo") { p.ojos = "brillo"; p.boca = "dientes"; p.cejas = -1; }
  else if (cara === "triste") { p.ojos = "triste"; p.boca = "triste"; p.cejas = 2; p.luz = 0.5; }
  else if (cara === "feliz") { p.ojos = "feliz"; p.boca = "risa"; }
  g.save();
  if (cara === "fantasma") g.globalAlpha = 0.7;
  g.translate(64, 126); g.scale(2.65, 2.65);
  /* Hombros y peto. */
  g.fillStyle = col; rr(g, -19, -18, 38, 24, [10, 10, 0, 0]); g.fill(); contorno(g, 1.2);
  g.fillStyle = cla; rr(g, -8, -12, 16, 14, 3); g.fill(); g.strokeStyle = osc; g.lineWidth = 0.8; g.stroke();
  g.fillStyle = "#f3ece2"; g.beginPath(); g.arc(0, -5, 4.6, 0, TAU); g.fill(); g.strokeStyle = osc; g.stroke();
  pintaDistintivo(g, k, 0, -5, 3.1, P.borde);
  g.strokeStyle = osc; g.lineWidth = 2; g.beginPath(); g.moveTo(-8, -12); g.lineTo(-11, -18); g.moveTo(8, -12); g.lineTo(11, -18); g.stroke();
  /* Cabeza. */
  g.save(); g.translate(0, -27);
  g.fillStyle = piel; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 10.4, 1.2, 2, 2.8, 0, 0, TAU); g.fill(); contorno(g, 1); }
  g.beginPath(); g.ellipse(0, 0, 10.5, 10, 0, 0, TAU); g.fill(); contorno(g, 1.2);
  cara_(g, p, piel);
  casco(g, 0, -3.5, "s", p.luz, "casco");
  if (p.sudor) { g.fillStyle = "#9fd3ff"; g.beginPath(); g.moveTo(9, -4); g.quadraticCurveTo(11.5, 0, 9, 1); g.quadraticCurveTo(6.5, 0, 9, -4); g.fill(); contorno(g, 0.7); }
  g.restore();
  g.restore();
  if (cara === "fantasma") {
    g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(170,210,255,0.28)"; g.fillRect(0, 0, 128, 128);
    g.globalCompositeOperation = "source-over";
  }
}
function cara_(g, p, piel) { cara(g, 0, 0, p, false, piel); }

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
  const fondo = g.createLinearGradient(0, 0, 0, h); fondo.addColorStop(0, P.roca); fondo.addColorStop(1, P.roca2);
  g.fillStyle = fondo; g.fillRect(0, 0, w, h);
  const foco = g.createRadialGradient(w / 2, piso, 0, w / 2, piso, w * 0.45);
  foco.addColorStop(0, esTopo ? "rgba(176,74,143,0.45)" : "rgba(255,200,97,0.42)"); foco.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = foco; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, piso, w, h - piso);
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
      const anim = t < 1500 ? "quieto" : t < 1950 ? "baja" : t < 2600 ? "tunel" : t < 3050 ? "sube" : "quieto";
      const desde = anim === "baja" ? 1500 : anim === "sube" ? 2600 : anim === "tunel" ? 1950 : 0;
      const dir = anim === "quieto" ? (t < 600 ? "e" : t < 1200 ? "o" : "s") : "s";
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
