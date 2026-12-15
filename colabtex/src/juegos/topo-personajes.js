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

   Esqueleto: por ahora es el minero de antes del rediseño (un solo dibujo
   de lado, trazado en cada cuadro). El equipo Personajes lo cambia por
   atlas de 4 direcciones con todas las animaciones de `TP_ANIM`, sin
   cambiar esta interfaz.
   ============================================================ */
import { TP_COLORES, TP_PIEL, TP_LETRA } from "./topo-estilo.js";

/* Las animaciones: cuánto dura cada una (ms), cuántos cuadros y si se repite.
   La pantalla las usa para medir sus tiempos (p. ej. cuándo termina `cae`). */
export const TP_ANIM = {
  quieto: { ms: 1200, cuadros: 4, bucle: true },
  camina: { ms: 700, cuadros: 8, bucle: true },
  usa: { ms: 800, cuadros: 4, bucle: true },
  ataca: { ms: 500, cuadros: 6, bucle: false },
  cae: { ms: 700, cuadros: 6, bucle: false },
  cuerpo: { ms: 0, cuadros: 1, bucle: false },
  fantasma: { ms: 1600, cuadros: 6, bucle: true },
  baja: { ms: 450, cuadros: 5, bucle: false },
  sube: { ms: 450, cuadros: 5, bucle: false },
  tunel: { ms: 0, cuadros: 1, bucle: false },    // bajo tierra: solo lo ve el topo
  boton: { ms: 600, cuadros: 5, bucle: false },
  gana: { ms: 1000, cuadros: 6, bucle: true },
  pierde: { ms: 1400, cuadros: 4, bucle: true }
};

export function crearElenco({ dpr = 1 } = {}) {
  const pinta = (g, m, t) => {
    const col = TP_COLORES[(m.color || 0) % TP_COLORES.length];
    const d = m.dir === "o" ? -1 : 1;
    if (m.anim === "tunel") {
      g.save(); g.globalAlpha = 0.6; g.fillStyle = col; g.beginPath(); g.arc(m.x, m.y, 6, 0, Math.PI * 2); g.fill(); g.restore();
      return;
    }
    const fase = m.anim === "camina" ? Math.max(0, t - (m.desde || 0)) / 1000 * 9 : 0;
    g.save();
    if (m.alfa != null) g.globalAlpha *= m.alfa;
    minero(g, m.x, m.y, col, d, fase, {
      k: m.color || 0, t, cuerpo: m.anim === "cuerpo" || m.anim === "cae",
      fantasma: m.anim === "fantasma", mueve: m.anim === "camina", nombre: m.nombre
    });
    g.restore();
  };
  /* El busto para la reunión y el final: 128×128. cara: "normal" | "susto" | "fantasma". */
  const retrato = (color, cara = "normal") => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    g.translate(64, 92); g.scale(3.6, 3.6);
    minero(g, 0, 0, TP_COLORES[color % TP_COLORES.length], 1, 0, { k: color, fantasma: cara === "fantasma" });
    return c;
  };
  return { pinta, retrato, alto: 40, dpr };
}

/* El minero de antes del rediseño: un obrero de overol del color de su
   asiento, con cara, botas y casco con linterna. Mira hacia `d` (1
   derecha, -1 izquierda). */
function minero(g, x, y, col, d, fase, op = {}) {
  g.save();
  g.translate(x, y);
  const piel = TP_PIEL[(op.k || 0) % TP_PIEL.length];
  if (op.fantasma) g.globalAlpha = 0.45;
  if (op.cuerpo) {
    /* Tendido de lado, con el casco rodado a un costado. */
    g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(0, 6, 20, 7, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#2a2a30"; g.fillRect(-20, 0, 7, 5); g.fillRect(-20, 6, 7, 5);
    g.fillStyle = col; g.strokeStyle = "rgba(0,0,0,0.55)"; g.lineWidth = 2;
    g.beginPath(); g.roundRect(-14, -3, 22, 15, 5); g.fill(); g.stroke();
    g.fillStyle = piel; g.beginPath(); g.arc(13, 4, 6.5, 0, Math.PI * 2); g.fill(); g.stroke();
    g.strokeStyle = "#1a1a1a"; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(12, 1); g.lineTo(15, 4); g.moveTo(15, 1); g.lineTo(12, 4); g.stroke();
    g.fillStyle = "#f5c350"; g.save(); g.translate(22, -6); g.rotate(0.9);
    g.beginPath(); g.arc(0, 0, 6, Math.PI, 0); g.closePath(); g.fill(); g.restore();
    g.restore();
    return;
  }
  const pierna = op.mueve ? Math.sin(fase) * 3 : 0;
  if (!op.fantasma) { g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(0, 15, 11, 4, 0, 0, Math.PI * 2); g.fill(); }
  g.scale(d, 1);
  if (op.fantasma) {
    g.fillStyle = col; g.beginPath(); g.moveTo(-9, 4);
    for (let k = 0; k <= 4; k++) g.lineTo(-9 + k * 4.5, 13 + (k % 2 ? -3 : 1) + Math.sin((op.t || 0) / 200 + k) * 1.2);
    g.lineTo(9, 4); g.closePath(); g.fill();
  } else {
    /* Botas. */
    g.fillStyle = "#2a2a30";
    g.beginPath(); g.roundRect(-7, 8 + pierna, 6, 7, 2); g.fill();
    g.beginPath(); g.roundRect(1, 8 - pierna, 6, 7, 2); g.fill();
  }
  /* Overol: el color de quien juega, con tirantes y bolsillo. */
  g.fillStyle = col; g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 1.8;
  g.beginPath(); g.roundRect(-9, -3, 18, 13, 4); g.fill(); g.stroke();
  g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(-5, -3); g.lineTo(-5, 3); g.moveTo(5, -3); g.lineTo(5, 3); g.stroke();
  g.fillStyle = "rgba(255,255,255,0.22)"; g.fillRect(-4, 3, 8, 4);
  /* Brazo con el pico al hombro. */
  g.strokeStyle = "#6b4a2b"; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(9, 6); g.lineTo(14, -10); g.stroke();
  g.strokeStyle = "#9aa4ad"; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(9, -11); g.quadraticCurveTo(14, -14, 19, -9); g.stroke();
  g.fillStyle = piel; g.beginPath(); g.arc(9.5, 5, 2.6, 0, Math.PI * 2); g.fill();
  /* Cabeza. */
  g.fillStyle = piel; g.strokeStyle = "rgba(0,0,0,0.45)"; g.lineWidth = 1.5;
  g.beginPath(); g.arc(0, -10, 7.5, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#1a1a1a";
  g.beginPath(); g.arc(2.2, -10, 1.3, 0, Math.PI * 2); g.arc(5.6, -10, 1.3, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(0,0,0,0.55)"; g.lineWidth = 1.1;
  g.beginPath(); g.arc(4, -7.6, 1.8, 0.2, Math.PI - 0.2); g.stroke();
  /* Casco con linterna. */
  g.fillStyle = "#f5c350"; g.strokeStyle = "#8a6a1c"; g.lineWidth = 1.5;
  g.beginPath(); g.arc(0, -13, 8.5, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
  g.fillRect(-10, -14, 20, 2.6);
  g.fillStyle = "#fff8d0"; g.beginPath(); g.arc(6.5, -17, 2.6, 0, Math.PI * 2); g.fill();
  g.restore();
  if (op.nombre) {
    g.font = "700 11px " + TP_LETRA; g.textAlign = "center"; g.textBaseline = "bottom";
    g.lineWidth = 3; g.strokeStyle = "rgba(0,0,0,0.75)"; g.strokeText(op.nombre, x, y - 26);
    g.fillStyle = op.rojo ? "#ff6b5c" : "#fff"; g.fillText(op.nombre, x, y - 26);
  }
}
