/* ============================================================
   El Topo — la Huerta de Abajo: cómo se pinta cada cosa, a mano.

   Diciembre 2026, estilo caricatura (docs/claude/juegos/topo-caricatura.md).
   `topo-escenario.js` sigue armando las capas, horneando trozos y
   ordenando por `y`; aquí está solo el dibujo: pisos, paredes de tierra,
   los objetos de cada sala, sus animaciones, las linternas de
   luciérnagas, el rabanito-botón y los aparatos de las tareas.

   Todo con el trazo de `topo-mano.js` (contorno que tiembla, tinta
   morada, sombra plana). Puro: recibe un contexto 2D, sin DOM.
   ============================================================ */
import { TINTA, azarMano as az, ovalo, caja as cajaM, poli, linea, tinta, pinta } from "./topo-mano.js";

const VUELTA_H = Math.PI * 2;
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const tonoH = (h, f, a = 1) => { const c = hex(h); return f >= 0 ? rgb(c.map(v => v + (255 - v) * f), a) : rgb(c.map(v => v * (1 + f)), a); };

/* La paleta de la huerta. */
export const H = {
  tierraOsc: "#2b1d14", tierra: "#5a3d28", tierraCla: "#8a6442", camino: "#b98d5c",
  pasto: "#6fae3f", pastoOsc: "#3f7a2a", madera: "#a8743f", maderaOsc: "#6e4626",
  crema: "#fbf0dd", piedra: "#a59f8a", piedraOsc: "#6f6a5a", agua: "#7fc8e8",
  musgo: "#5f8a3a", barro: "#6b4a30", rabano: "#e5484d", hoja: "#4cc38a", luz: "#ffe066"
};
/* El color base de cada piso (antes de teñirlo con la sala). */
export const PISO_HUERTA = { tablas: "#b07a44", musgo: "#5e8c3c", tierra: "#7d5a3a", barro: "#6e4b31", piedra: "#8f8a76" };

/* ================= suelos ================= */
/* Una casilla de sala. `base` = color ya teñido; `r` = azar de la casilla. */
export function pisoHuerta(g, piso, i, j, x, y, T, base) {
  g.fillStyle = base; g.fillRect(x, y, T, T);
  if (piso === "tablas") {
    /* Tablones de 8 px, con vetas, nudos y una junta de tinta que tiembla. */
    for (let b = 0; b < 4; b++) {
      const yy = y + b * T / 4, v = az(i, j * 4 + b, 1);
      g.fillStyle = v < 0.33 ? "rgba(255,230,180,0.08)" : v < 0.66 ? "rgba(60,30,10,0.07)" : "rgba(0,0,0,0)"; g.fillRect(x, yy, T, T / 4);
      g.strokeStyle = "rgba(42,23,54,0.35)"; g.lineWidth = 1.1;
      linea(g, x, yy + 0.5, x + T, yy + 0.5 + (az(i, j, b) - 0.5), i * 9 + b, 0.02); g.stroke();
      const corte = (az(j * 4 + b, 7) * 3) | 0;
      if ((i + corte) % 3 === 0) { linea(g, x + 2, yy, x + 2.5, yy + T / 4, i + j + b, 0.1); g.stroke(); }
      g.strokeStyle = "rgba(90,50,20,0.22)"; g.lineWidth = 0.8;
      linea(g, x + 4 + v * 6, yy + 3.5, x + T - 5, yy + 3.8, i * 3 + b, 0.05); g.stroke();
      if (az(i, j, b + 20) < 0.06) { ovalo(g, x + 10 + v * 12, yy + 4, 2.2, 1.4, i + b, 0.2, 7); g.fillStyle = "rgba(70,35,15,0.45)"; g.fill(); }
    }
  } else if (piso === "musgo") {
    for (let n = 0; n < 4; n++) {
      const a = az(i, j, n), b = az(j, i, n + 9);
      ovalo(g, x + a * T, y + b * T, 5 + a * 6, 3.5 + b * 4, i * 7 + j + n, 0.18, 8);
      g.fillStyle = n % 2 ? "rgba(20,50,10,0.16)" : "rgba(220,255,160,0.12)"; g.fill();
    }
    const r = az(i, j, 33);
    if (r < 0.1) {
      /* Un trébol o una florcita. */
      const cx = x + 8 + r * 140, cy = y + 10 + az(i, j, 34) * 12;
      g.fillStyle = r < 0.05 ? "#fff3c4" : "#9ad66a";
      for (let k = 0; k < 3; k++) { const an = k * VUELTA_H / 3 - 1.57; ovalo(g, cx + Math.cos(an) * 2.4, cy + Math.sin(an) * 2.4, 2, 2, k + i, 0.2, 6); g.fill(); }
      if (r < 0.05) { g.fillStyle = "#ffc861"; g.beginPath(); g.arc(cx, cy, 1.2, 0, VUELTA_H); g.fill(); }
    }
  } else if (piso === "barro") {
    for (let n = 0; n < 3; n++) {
      const a = az(i, j, n), b = az(j, i, n + 5);
      ovalo(g, x + a * T, y + b * T, 6 + a * 5, 3 + b * 3, i + j * 3 + n, 0.2, 8);
      g.fillStyle = n === 0 ? "rgba(30,15,5,0.22)" : "rgba(255,220,170,0.07)"; g.fill();
    }
    if (az(i, j, 41) < 0.18) {
      /* Charquito brillante. */
      const cx = x + 6 + az(i, j, 42) * 20, cy = y + 8 + az(i, j, 43) * 16;
      ovalo(g, cx, cy, 6, 3, i + j, 0.15, 9); g.fillStyle = "rgba(40,20,10,0.4)"; g.fill(); tinta(g, 0.8, 0.25);
      g.fillStyle = "rgba(255,240,220,0.35)"; g.beginPath(); g.ellipse(cx - 2, cy - 1, 2, 0.8, 0, 0, VUELTA_H); g.fill();
    }
  } else if (piso === "piedra") {
    /* Lajas grandes e irregulares (una por casilla), con junta de tierra fina. */
    g.fillStyle = "rgba(70,55,35,0.35)"; g.fillRect(x, y, T, T);
    const v = az(i, j, 3);
    cajaM(g, x + 1.4, y + 1.4, T - 2.8, T - 2.8, 7, i * 31 + j, 1.6);
    g.fillStyle = tonoH(base.startsWith("#") ? base : H.piedra, v * 0.1 - 0.02); g.fill();
    tinta(g, 0.8, 0.28);
    if (v > 0.6) { g.strokeStyle = "rgba(255,255,255,0.14)"; g.lineWidth = 1.2; linea(g, x + 6, y + 6, x + T - 10, y + 6.5, i + j, 0.1); g.stroke(); }
    if (v < 0.12) { g.strokeStyle = "rgba(40,25,15,0.3)"; g.lineWidth = 0.9; linea(g, x + 8, y + 10, x + 18, y + 22, i * 7 + j, 0.25); g.stroke(); }
    if (az(i, j, 4) < 0.08) { ovalo(g, x + 2, y + T - 2, 4, 2.5, i + j * 3, 0.2, 6); g.fillStyle = "#6fae3f"; g.fill(); }
  } else {
    /* Tierra: manchas, piedritas con contorno y alguna raicita. */
    for (let n = 0; n < 4; n++) {
      const a = az(i, j, n), b = az(j, i, n + 9);
      ovalo(g, x + a * T, y + b * T, 4 + a * 6, 2.5 + b * 4, i * 5 + j + n, 0.2, 7);
      g.fillStyle = n % 2 ? "rgba(30,15,5,0.14)" : "rgba(255,220,170,0.08)"; g.fill();
    }
    const r = az(i, j, 51);
    if (r < 0.3) { ovalo(g, x + 5 + r * 70, y + 20, 2.8, 2, i + j, 0.2, 6); g.fillStyle = tonoH(H.tierraCla, 0.15); g.fill(); tinta(g, 0.8, 0.6); }
    if (r > 0.88) { g.strokeStyle = "rgba(60,35,15,0.55)"; g.lineWidth = 1.4; linea(g, x + 4, y + 8 + r * 10, x + T - 6, y + 14 + r * 8, i * 3 + j, 0.2); g.stroke(); }
  }
}

/* Un pasillo: camino de tierra apisonada con piedras pasaderas y pasto en las orillas. */
export function pasilloHuerta(g, i, j, x, y, T, vecino) {
  g.fillStyle = H.camino; g.fillRect(x, y, T, T);
  for (let n = 0; n < 3; n++) {
    const a = az(i, j, n + 60), b = az(j, i, n + 61);
    ovalo(g, x + a * T, y + b * T, 5 + a * 5, 3 + b * 3, i + j * 7 + n, 0.2, 7);
    g.fillStyle = n % 2 ? "rgba(90,55,25,0.12)" : "rgba(255,240,200,0.1)"; g.fill();
  }
  if ((i + j * 3) % 4 === 0) {
    ovalo(g, x + T / 2 + (az(i, j, 62) - 0.5) * 8, y + T / 2 + (az(i, j, 63) - 0.5) * 8, 6.5, 4.5, i * 13 + j, 0.14, 9);
    g.fillStyle = "#c9bca0"; g.fill(); tinta(g, 1, 0.55);
    g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.ellipse(x + T / 2 - 2, y + T / 2 - 2, 2.5, 1, 0, 0, VUELTA_H); g.fill();
  }
  /* Pasto en las orillas que tocan la tierra. */
  const pasto = (x0, y0, x1, y1, nx, ny) => {
    const n = 4;
    g.fillStyle = H.pasto;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t, h = 3 + az(i * 7 + k, j, 64) * 4;
      g.beginPath(); g.moveTo(px - 2.5, py); g.lineTo(px + nx * h - ny * 0.5, py + ny * h + nx * 0.5); g.lineTo(px + 2.5 * Math.abs(ny) - 2.5 * 0 + 1, py + 2.5 * Math.abs(nx)); g.closePath(); g.fill();
    }
  };
  if (!vecino(i - 1, j)) pasto(x, y, x, y + T, 1, 0);
  if (!vecino(i + 1, j)) pasto(x + T, y, x + T, y + T, -1, 0);
  if (!vecino(i, j + 1)) pasto(x, y + T, x + T, y + T, 0, -1);
}

/* La tierra de afuera (lo que no se pisa): oscura, con raíces y piedras enterradas. */
export function rocaHuerta(g, i, j, x, y, T) {
  g.fillStyle = H.tierraOsc; g.fillRect(x, y, T, T);
  const a = az(i, j, 70);
  if (a < 0.35) { ovalo(g, x + a * 2.5 * T, y + az(j, i, 71) * T, 4 + a * 8, 3 + a * 4, i * 3 + j, 0.2, 7); g.fillStyle = "rgba(255,230,200,0.04)"; g.fill(); }
  if (a > 0.85) { g.strokeStyle = "rgba(120,80,45,0.25)"; g.lineWidth = 2; linea(g, x, y + a * T, x + T, y + T * (1 - a) + 6, i + j, 0.3); g.stroke(); }
}

/* La pared que mira al sur: un corte de tierra con estratos, piedras, una
   raíz que cuelga a veces y pasto arriba (es el suelo de más arriba). */
export function caraHuerta(g, i, j, x, y, T, CARA, salaPiso, salaId) {
  const top = y + T - CARA;
  const base = salaPiso === "piedra" ? "#6b6250" : salaPiso === "musgo" ? "#4d3a26" : H.tierra;
  g.fillStyle = base; g.fillRect(x, top, T, CARA);
  g.fillStyle = "rgba(255,230,190,0.07)"; g.fillRect(x, top, T, CARA * 0.4);
  /* Estratos. */
  g.strokeStyle = "rgba(30,15,5,0.35)"; g.lineWidth = 1.2;
  for (let f = 1; f < 3; f++) { linea(g, x - 0.5, top + f * CARA / 3 + (az(i, f, 72) - 0.5) * 3, x + T + 0.5, top + f * CARA / 3 + (az(i + 1, f, 72) - 0.5) * 3, i * 5 + f, 0.08); g.stroke(); }
  /* Piedras incrustadas. */
  if (az(i, j, 73) < 0.55) {
    const px = x + 4 + az(i, j, 74) * (T - 10), py = top + 6 + az(i, j, 75) * (CARA - 12);
    ovalo(g, px, py, 3.6, 2.6, i * 7 + j, 0.18, 7); g.fillStyle = "#a59f8a"; g.fill(); tinta(g, 0.9);
  }
  /* Pasto arriba: un borde verde ondulado que sobresale un poco. */
  g.beginPath(); g.moveTo(x - 0.5, top + 3);
  for (let k = 0; k <= 4; k++) g.lineTo(x + k * T / 4, top - 2 - az(i * 5 + k, j, 76) * 3);
  g.lineTo(x + T + 0.5, top + 3); g.lineTo(x + T + 0.5, top + 4.5); g.lineTo(x - 0.5, top + 4.5); g.closePath();
  g.fillStyle = H.pasto; g.fill();
  g.fillStyle = H.pastoOsc; g.fillRect(x, top + 3.5, T, 1.6);
  g.fillStyle = TINTA; g.fillRect(x, y + T - 1.4, T, 1.4);
  /* Una raíz que cuelga sobre la cara (no siempre). */
  if (az(i, j, 77) < 0.22) {
    const rx = x + 6 + az(i, j, 78) * (T - 12);
    g.beginPath(); g.moveTo(rx, top); g.quadraticCurveTo(rx - 5, top + CARA * 0.5, rx + 2, top + CARA * 0.85);
    g.strokeStyle = "#8a6442"; g.lineWidth = 3.2; g.lineCap = "round"; g.stroke(); tinta(g, 0.9, 0.7);
  }
  /* Un hongo chiquito al pie, a veces. */
  if (az(i, j, 79) < 0.12) {
    const hx = x + 6 + az(i, j, 80) * (T - 12), hy = y + T + 1;
    g.fillStyle = H.crema; g.fillRect(hx - 1, hy - 5, 2, 5);
    ovalo(g, hx, hy - 5.5, 4, 2.6, i + j, 0.15, 7); g.fillStyle = az(i, j, 81) < 0.5 ? "#e5484d" : "#a46cf0"; g.fill(); tinta(g, 0.8);
  }
  if (salaId && az(i, j, 82) < 0.2) PARED[(PARED_SALA[salaId] || PARED_SALA.otro)[Math.floor(az(i, j, 83) * 3) % (PARED_SALA[salaId] || PARED_SALA.otro).length]](g, x + T / 2, top + CARA * 0.5, i * 17 + j);
  const sg = g.createLinearGradient(0, y + T, 0, y + T + 12);
  sg.addColorStop(0, "rgba(20,8,0,0.38)"); sg.addColorStop(1, "rgba(20,8,0,0)");
  g.fillStyle = sg; g.fillRect(x, y + T, T, 12);
}

/* Bordes de la tierra junto al suelo (lados y sur): un labio de pasto. */
export function bordeHuerta(g, x, y, T, arriba, izq, der) {
  if (arriba) { g.fillStyle = H.pastoOsc; g.fillRect(x, y, T, 4); g.fillStyle = TINTA; g.fillRect(x, y + 4, T, 1.2); }
  g.fillStyle = "#3a2618";
  if (izq) g.fillRect(x, y, 3.5, T);
  if (der) g.fillRect(x + T - 3.5, y, 3.5, T);
}

/* ================= objetos ================= */
/* Caja 3/4 a mano: huella (x, y, w, h) en px y altura a. */
export function cajaH(g, x, y, w, h, a, arriba, frente, r = 5, s = 0) {
  g.fillStyle = "rgba(25,10,0,0.3)"; ovalo(g, x + w / 2, y + h - 2, w / 2 + 4, Math.min(h, 12) / 2 + 3, s + 1, 0.05, 12); g.fill();
  pinta(g, gg => cajaM(gg, x, y + h - a, w, a, r, s + 2, 0.8), { relleno: frente, borde: 2 });
  pinta(g, gg => cajaM(gg, x, y - a, w, h, r, s + 3, 0.8), { relleno: arriba, sombra: tonoH(arriba.startsWith("#") ? arriba : "#888888", -0.15), dx: 3, dy: 3, borde: 2 });
  g.strokeStyle = "rgba(255,255,255,0.3)"; g.lineWidth = 1.5; linea(g, x + r + 2, y - a + 3, x + w - r - 4, y - a + 3, s, 0.04); g.stroke();
}
const S = (x, y) => Math.round(x * 3 + y * 7);

/* Un hongo grande (decoración y las «probetas»): pie en (cx, by). */
function hongo(g, cx, by, r, alto, col, s) {
  pinta(g, gg => poli(gg, [[cx - r * 0.3, by], [cx - r * 0.34, by - alto * 0.6], [cx - r * 0.25, by - alto], [cx + r * 0.25, by - alto], [cx + r * 0.34, by - alto * 0.6], [cx + r * 0.3, by]], s, 0.6), { relleno: H.crema, sombra: "#e2c79f", dx: 2, borde: 1.8 });
  pinta(g, gg => poli(gg, [[cx - r, by - alto + 2], [cx - r * 0.9, by - alto - r * 0.5], [cx, by - alto - r * 0.85], [cx + r * 0.9, by - alto - r * 0.5], [cx + r, by - alto + 2], [cx, by - alto + r * 0.18]], s + 1, 0.6), { relleno: col, sombra: tonoH(col, -0.3), dx: 3, dy: 2, borde: 2 });
  g.fillStyle = "rgba(255,250,230,0.9)";
  for (let k = 0; k < 3; k++) { ovalo(g, cx + (k - 1) * r * 0.45, by - alto - r * (k === 1 ? 0.5 : 0.25), r * 0.13, r * 0.11, s + k, 0.15, 6); g.fill(); }
}
/* Un saco de semillas. */
function saco(g, cx, by, w, h, s) {
  pinta(g, gg => poli(gg, [[cx - w / 2, by], [cx - w / 2 - 2, by - h * 0.6], [cx - w * 0.3, by - h], [cx + w * 0.3, by - h], [cx + w / 2 + 2, by - h * 0.6], [cx + w / 2, by]], s, 0.8), { relleno: "#d9b48a", sombra: "#b88f62", dx: 3, borde: 2 });
  g.strokeStyle = "#8a5a2b"; g.lineWidth = 2; linea(g, cx - w * 0.3, by - h + 4, cx + w * 0.3, by - h + 4, s, 0.1); g.stroke();
  g.fillStyle = "#6e4626"; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(cx - 3 + k * 3, by - h - 1 - (k % 2) * 2, 1.6, 0, VUELTA_H); g.fill(); }
}
/* Un frasco de vidrio (con luciérnagas o semillas). */
function frasco(g, cx, by, w, h, s, dentro) {
  pinta(g, gg => cajaM(gg, cx - w / 2, by - h, w, h, w * 0.3, s, 0.7), { relleno: "rgba(210,240,255,0.35)", borde: 2 });
  if (dentro) { g.save(); cajaM(g, cx - w / 2 + 2, by - h * 0.6, w - 4, h * 0.6 - 2, w * 0.25, s + 1, 0.5); g.clip(); g.fillStyle = dentro; g.fillRect(cx - w, by - h, w * 2, h); g.restore(); }
  pinta(g, gg => cajaM(gg, cx - w / 2 - 1.5, by - h - 5, w + 3, 6, 2, s + 2, 0.5), { relleno: H.maderaOsc, borde: 1.6 });
  g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 2; linea(g, cx - w / 2 + 3, by - h + 5, cx - w / 2 + 3, by - 6, s, 0.05); g.stroke();
}

/* Dibujo fijo de cada tipo de la planta. (x, y, w, h, a) en px de mundo. */
export const DIBUJO_HUERTA = {
  /* Raíz Vigía: una raíz gruesa con tres «ojos» de vidrio (las cámaras). */
  pantallas(g, x, y, w, h, a) {
    const s = S(x, y);
    pinta(g, gg => poli(gg, [[x, y + h], [x - 2, y + h - a * 0.7], [x + w * 0.2, y + h - a - 6], [x + w * 0.5, y + h - a - 2], [x + w * 0.8, y + h - a - 8], [x + w + 2, y + h - a * 0.6], [x + w, y + h]], s, 1), { relleno: "#8a6442", sombra: "#6e4b30", dx: 4, dy: 2, borde: 2.2 });
    const n = Math.max(2, Math.round(w / 40));
    for (let k = 0; k < n; k++) {
      const cx = x + (k + 0.5) * w / n, cy = y + h - a * 0.55;
      ovalo(g, cx, cy, 10, 9, s + k, 0.06, 10); g.fillStyle = "#26404a"; g.fill(); tinta(g, 2);
    }
  },
  consola(g, x, y, w, h, a) {
    cajaH(g, x, y, w, h, a, "#b98d5c", H.maderaOsc, 6, S(x, y));
    const cols = ["#e5484d", "#a46cf0", "#ffd166", "#4cc38a"];
    for (let k = 0; k < 5; k++) { const cx = x + 12 + k * (w - 24) / 4, cy = y - a + h * 0.5; ovalo(g, cx, cy, 4.2, 3, k + 3, 0.15, 7); g.fillStyle = cols[k % 4]; g.fill(); tinta(g, 1.2); }
  },
  /* Invernadero: estante con frascos de esporas que brillan. */
  "estante-lab"(g, x, y, w, h, a) {
    cajaH(g, x, y, w, h, a, H.madera, H.maderaOsc, 4, S(x, y));
    const cols = ["#b6f27a", "#ffd166", "#d7a6ff"];
    for (let k = 0; k < 4; k++) frasco(g, x + 12 + k * (w - 24) / 3, y + h - 6, 12, a - 14, k + S(x, y), tonoH(cols[k % 3], 0, 0.8));
  },
  /* Mesa de macetas con hongos chicos. */
  "mesa-lab"(g, x, y, w, h, a) {
    cajaH(g, x, y, w, h, a, "#c49a6c", H.maderaOsc, 6, S(x, y));
    const cols = ["#e5484d", "#a46cf0", "#ffd166", "#22c1c3"];
    for (let k = 0; k < 5; k++) {
      const cx = x + 18 + k * (w - 36) / 4, cy = y - a + h * 0.62;
      pinta(g, gg => poli(gg, [[cx - 7, cy - 8], [cx + 7, cy - 8], [cx + 5, cy + 3], [cx - 5, cy + 3]], k + 9, 0.4), { relleno: "#c0603a", borde: 1.5 });
      hongo(g, cx, cy - 7, 6, 6, cols[k % 4], k + 30);
    }
  },
  /* Hongos gigantes que brillan (el ancla del Invernadero). */
  probetas(g, x, y, w, h, a) {
    g.fillStyle = "rgba(25,10,0,0.3)"; g.beginPath(); g.ellipse(x + w / 2, y + h - 2, w / 2 + 4, 7, 0, 0, VUELTA_H); g.fill();
    hongo(g, x + w * 0.3, y + h - 2, w * 0.36, a * 0.75, "#7fd36a", S(x, y));
    hongo(g, x + w * 0.74, y + h - 1, w * 0.28, a * 0.5, "#c58cf0", S(x, y) + 5);
  },
  /* Pozo de Riego: pozo de piedra con su techito y balde. */
  torre(g, x, y, w, h, a) {
    const cx = x + w / 2, rx = w / 2, ry = h * 0.3, bot = y + h - ry, top = bot - a * 0.45, s = S(x, y);
    g.fillStyle = "rgba(25,10,0,0.3)"; g.beginPath(); g.ellipse(cx, bot + 4, rx + 6, ry + 4, 0, 0, VUELTA_H); g.fill();
    pinta(g, gg => { gg.beginPath(); gg.moveTo(x, top); gg.lineTo(x, bot); gg.ellipse(cx, bot, rx, ry, 0, Math.PI, 0, true); gg.lineTo(x + w, top); gg.ellipse(cx, top, rx, ry, 0, 0, Math.PI, true); gg.closePath(); }, { relleno: H.piedra, sombra: H.piedraOsc, dx: 6, borde: 2.4 });
    /* Piedras de la pared del pozo. */
    for (let f = 0; f < 3; f++) for (let k = 0; k < 6; k++) {
      const px = x + 4 + k * (w - 8) / 6 + (f % 2) * 4, py = top + 6 + f * (bot - top) / 3;
      cajaM(g, px, py, (w - 8) / 6 - 2, (bot - top) / 3 - 3, 3, s + f * 9 + k, 0.7); tinta(g, 1, 0.5);
    }
    ovalo(g, cx, top, rx, ry, s, 0.03, 16); g.fillStyle = "#9a947f"; g.fill(); tinta(g, 2.2);
    ovalo(g, cx, top + 1, rx * 0.78, ry * 0.7, s + 1, 0.04, 14); g.fillStyle = "#2a6f8f"; g.fill(); tinta(g, 1.5);
    /* Postes, techito de tejas y la manivela. */
    for (const px of [x + 4, x + w - 8]) { pinta(g, gg => cajaM(gg, px, top - a * 0.8, 5, a * 0.8, 2, s + px, 0.5), { relleno: H.madera, borde: 1.8 }); }
    pinta(g, gg => poli(gg, [[x - 8, top - a * 0.72], [cx, top - a * 1.12], [x + w + 8, top - a * 0.72]], s + 4, 0.8), { relleno: "#c0603a", sombra: "#8e4025", dx: 0, dy: -4, borde: 2.2 });
    g.strokeStyle = TINTA; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, top - a * 0.75); g.lineTo(cx, top - a * 0.3); g.stroke();
    pinta(g, gg => cajaM(gg, cx - 6, top - a * 0.32, 12, 10, 3, s + 7, 0.5), { relleno: "#9aa7b0", borde: 1.6 });
  },
  /* Tubería → un tronco hueco. */
  tuberia(g, x, y, w, h, a) {
    const s = S(x, y);
    /* Una caña de bambú verde, con sus nudos. */
    pinta(g, gg => cajaM(gg, x, y - a, w, h + a, Math.min(w, h + a) / 2, s, 0.5), { relleno: "#9cc85a", sombra: "#6f9a3a", dx: w * 0.35, dy: 0, borde: 2 });
    g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = 1.6; const hor = w >= h + a;
    hor ? linea(g, x + 6, y - a + 4, x + w - 6, y - a + 4, s, 0.03) : linea(g, x + 4, y - a + 6, x + 4, y + h - 6, s, 0.03); g.stroke();
    g.strokeStyle = TINTA; g.lineWidth = 1.6;
    const L = hor ? w : h + a, n = Math.max(1, Math.floor(L / 22));
    for (let k = 1; k <= n; k++) { const f = k / (n + 1); hor ? linea(g, x + f * w, y - a + 1, x + f * w, y + h - 1, s + k, 0.05) : linea(g, x + 1, y - a + f * (h + a), x + w - 1, y - a + f * (h + a), s + k, 0.05); g.stroke(); }
  },
  /* Ascensor de Lombriz: un hoyo con la lombriz gigante enrollada y una canasta colgando. */
  jaula(g, x, y, w, h, a) {
    const s = S(x, y), cx = x + w / 2;
    ovalo(g, cx, y + h * 0.55, w / 2, h * 0.42, s, 0.06, 14); g.fillStyle = "#1a0f0a"; g.fill(); tinta(g, 2.4);
    /* Arco de ramas. */
    g.lineCap = "round";
    g.strokeStyle = H.maderaOsc; g.lineWidth = 7; g.beginPath(); g.moveTo(x + 2, y + h * 0.5); g.quadraticCurveTo(cx, y - a * 1.4, x + w - 2, y + h * 0.5); g.stroke();
    tinta(g, 1.6);
    pinta(g, gg => poli(gg, [[cx - 10, y - a * 0.35], [cx + 10, y - a * 0.35], [cx + 8, y - a * 0.35 + 12], [cx - 8, y - a * 0.35 + 12]], s + 2, 0.5), { relleno: "#d9b48a", borde: 1.8 });
  },
  /* Spa de Barro: un estante con frascos de barro y cremas. */
  botiquin(g, x, y, w, h, a) {
    cajaH(g, x, y, w, h, a, H.madera, H.maderaOsc, 4, S(x, y));
    frasco(g, x + w * 0.3, y + h - 4, 10, a - 10, S(x, y), "rgba(110,75,49,0.9)");
    frasco(g, x + w * 0.7, y + h - 4, 10, a - 14, S(x, y) + 3, "rgba(127,200,232,0.8)");
  },
  /* Una tina de barro calentito (antes camilla). */
  camilla(g, x, y, w, h, a) {
    const s = S(x, y);
    cajaH(g, x, y, w, h, a, "#b98d5c", H.maderaOsc, 10, s);
    ovalo(g, x + w / 2, y - a + h / 2, w / 2 - 5, h / 2 - 4, s + 1, 0.05, 12); g.fillStyle = "#6e4b31"; g.fill(); tinta(g, 1.4);
    g.fillStyle = "rgba(255,230,200,0.3)"; g.beginPath(); g.ellipse(x + w * 0.35, y - a + h * 0.4, 6, 2, 0, 0, VUELTA_H); g.fill();
  },
  /* La Gran Sopa: la mesa larga es medio tronco, con platos de hoja. */
  mesa(g, x, y, w, h, a) {
    const s = S(x, y);
    cajaH(g, x, y, w, h, a, "#c08b55", "#7a4f2c", 10, s);
    /* Anillos del tronco en los extremos y vetas. */
    g.strokeStyle = "rgba(90,50,20,0.35)"; g.lineWidth = 1.2;
    for (let k = 1; k < 4; k++) { linea(g, x + 8, y - a + k * h / 4, x + w - 8, y - a + k * h / 4 + 1, s + k, 0.02); g.stroke(); }
    for (let k = 0; k < 6; k++) {
      if (k === 2 || k === 3) continue;   // el centro es del rabanito
      const cx = x + 22 + k * (w - 44) / 5;
      for (const cy of [y - a + 13, y - a + h - 13]) {
        ovalo(g, cx, cy, 9, 6, s + k + cy, 0.12, 9); g.fillStyle = "#7fbf4a"; g.fill(); tinta(g, 1.2);
        ovalo(g, cx, cy, 5, 3.2, s + k, 0.12, 8); g.fillStyle = "#e8a23b"; g.fill();
      }
    }
  },
  /* Bancos: troncos chicos. */
  banco(g, x, y, w, h, a) { cajaH(g, x, y, w, h, a, "#c08b55", "#7a4f2c", 6, S(x, y)); },
  /* La olla gigante de la sopa (antes la barra). */
  barra(g, x, y, w, h, a) {
    const s = S(x, y), cx = x + w / 2, top = y - a - 6, rx = w / 2 + 2;
    g.fillStyle = "rgba(25,10,0,0.3)"; g.beginPath(); g.ellipse(cx, y + h, rx + 4, 7, 0, 0, VUELTA_H); g.fill();
    /* Fogón de piedras. */
    for (let k = 0; k < 5; k++) { ovalo(g, x + 4 + k * (w - 8) / 4, y + h - 3, 6, 4, s + k, 0.2, 7); g.fillStyle = H.piedra; g.fill(); tinta(g, 1.2); }
    pinta(g, gg => poli(gg, [[cx - rx, top], [cx + rx, top], [cx + rx - 4, y + h - 6], [cx, y + h - 2], [cx - rx + 4, y + h - 6]], s + 1, 0.8), { relleno: "#5f6b73", sombra: "#434b51", dx: 5, borde: 2.4 });
    ovalo(g, cx, top, rx, 7, s + 2, 0.03, 16); g.fillStyle = "#f5b84a"; g.fill(); tinta(g, 2.2);
    for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * (rx + 3), top + 8, 4, 0, VUELTA_H); tinta(g, 2.2); }
  },
  /* Frasco de Luciérnagas: el frasco gigante que da la luz (antes generador). */
  generador(g, x, y, w, h, a) {
    const s = S(x, y), cx = x + w / 2, bot = y + h - 4, alto = a * 1.6 + h * 0.3, top = bot - alto;
    g.fillStyle = "rgba(25,10,0,0.3)"; ovalo(g, cx, y + h - 2, w / 2 + 8, 10, s, 0.05, 14); g.fill();
    /* El vidrio: hombros redondos y cuello; adentro, luz tibia y un colchón de hojas. */
    const cuerpo = gg => poli(gg, [[x + 10, bot], [x + 2, bot - alto * 0.35], [x + 3, bot - alto * 0.72], [x + w * 0.16, bot - alto * 0.9], [x + w * 0.27, top + 2],
      [x + w * 0.73, top + 2], [x + w * 0.84, bot - alto * 0.9], [x + w - 3, bot - alto * 0.72], [x + w - 2, bot - alto * 0.35], [x + w - 10, bot]], s, 0.7);
    g.save(); cuerpo(g); g.clip();
    const gr = g.createRadialGradient(cx, bot - alto * 0.5, 4, cx, bot - alto * 0.5, w * 0.6);
    gr.addColorStop(0, "#fff7c8"); gr.addColorStop(0.6, "#ffe27a"); gr.addColorStop(1, "#e9b94e");
    g.fillStyle = gr; g.fillRect(x - 4, top - 4, w + 8, alto + 8);
    for (let k = 0; k < 9; k++) { ovalo(g, x + 8 + k * (w - 16) / 8, bot - 6 + (k % 2) * 3, 12, 6, s + k, 0.2, 8); g.fillStyle = k % 3 ? "#6fae3f" : "#3f7a2a"; g.fill(); tinta(g, 1, 0.6); }
    g.fillStyle = "rgba(160,110,30,0.18)"; g.fillRect(x + w * 0.62, top, w * 0.4, alto);
    g.restore();
    cuerpo(g); tinta(g, 2.8);
    /* Brillos del vidrio. */
    g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x + 12, bot - alto * 0.25); g.quadraticCurveTo(x + 8, bot - alto * 0.55, x + w * 0.16, bot - alto * 0.78); g.stroke();
    g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 20, bot - alto * 0.18); g.lineTo(x + 18, bot - alto * 0.3); g.stroke();
    /* Corcho, cuerda y etiqueta de hoja. */
    pinta(g, gg => cajaM(gg, x + w * 0.24, top - 16, w * 0.52, 20, 6, s + 1, 0.8), { relleno: "#c98a4b", sombra: "#9a6430", dx: 0, dy: 4, borde: 2.4 });
    g.fillStyle = "rgba(90,50,20,0.35)"; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + w * 0.3 + k * w * 0.08, top - 8 + (k % 2) * 4, 1.6, 0, VUELTA_H); g.fill(); }
    g.strokeStyle = "#e8d3a8"; g.lineWidth = 3; linea(g, x + w * 0.25, top + 6, x + w * 0.75, top + 6, s + 2, 0.05); g.stroke(); tinta(g, 0.8, 0.6);
    const ly = bot - alto * 0.42;
    pinta(g, gg => ovalo(gg, cx, ly, 24, 14, s + 3, 0.06, 12), { relleno: "#8fcf5a", sombra: "#5e9a3a", dx: 3, dy: 2, borde: 2 });
    g.strokeStyle = "#3f7a2a"; g.lineWidth = 1.4; linea(g, cx - 18, ly, cx + 18, ly, s + 4, 0.05); g.stroke();
    g.fillStyle = "#fff6a8"; g.beginPath(); g.arc(cx, ly - 1, 3.2, 0, VUELTA_H); g.fill(); tinta(g, 1);
  },
  /* Despensa: repisa con frascos y sacos. */
  estanteria(g, x, y, w, h, a) {
    const s = S(x, y);
    cajaH(g, x, y, w, h, a, H.madera, H.maderaOsc, 4, s);
    const cols = ["rgba(232,162,59,0.9)", "rgba(127,191,74,0.9)", "rgba(200,120,80,0.9)", "rgba(240,220,140,0.9)"];
    for (let k = 0; k < 5; k++) { if (az(k, s, 3) < 0.2) continue; frasco(g, x + 9 + k * (w - 18) / 4, y + h - 4, 11, a * 0.7, s + k, cols[k % 4]); }
  },
  /* Sacos de semillas apilados. */
  cajas(g, x, y, w, h, a) {
    const s = S(x, y);
    saco(g, x + w * 0.28, y + h, w * 0.5, a * 1.2, s);
    saco(g, x + w * 0.72, y + h, w * 0.5, a * 1.1, s + 3);
    saco(g, x + w * 0.5, y + h * 0.55, w * 0.5, a * 1.3, s + 6);
  },
  /* Carretilla con semillas (antes montacargas). */
  montacargas(g, x, y, w, h, a) {
    const s = S(x, y);
    ovalo(g, x + w * 0.75, y + h - 5, 6, 6, s, 0.08, 9); g.fillStyle = "#6e4626"; g.fill(); tinta(g, 1.8);
    pinta(g, gg => poli(gg, [[x - 2, y - a * 0.6], [x + w + 2, y - a * 0.6], [x + w - 4, y + h - 8], [x + 4, y + h - 8]], s + 1, 0.6), { relleno: "#4cc38a", sombra: "#2f8f5a", dx: 3, borde: 2 });
    g.fillStyle = "#e8a23b"; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + 6 + k * (w - 12) / 4, y - a * 0.6 - 1, 3, 0, VUELTA_H); g.fill(); }
    g.strokeStyle = TINTA; g.lineWidth = 2.6; g.lineCap = "round"; g.beginPath(); g.moveTo(x + 2, y + h - 10); g.lineTo(x - 8, y + h - 2); g.stroke();
  },
  /* Cobertizo: tablero con palas, rastrillos y una regadera colgados. */
  "panel-herramientas"(g, x, y, w, h, a) {
    const s = S(x, y);
    cajaH(g, x, y, w, h, a, H.madera, "#c08b55", 4, s);
    const cy = y + h - a / 2, n = 5;
    for (let k = 0; k < n; k++) {
      const cx = x + 14 + k * (w - 28) / (n - 1);
      g.strokeStyle = H.maderaOsc; g.lineWidth = 2.6; g.lineCap = "round"; linea(g, cx, cy - 14, cx, cy + 8, s + k, 0.05); g.stroke();
      if (k % 2 === 0) { pinta(g, gg => poli(gg, [[cx - 5, cy + 6], [cx + 5, cy + 6], [cx + 4, cy + 14], [cx, cy + 16], [cx - 4, cy + 14]], s + k, 0.4), { relleno: "#9aa7b0", borde: 1.4 }); }
      else { g.strokeStyle = TINTA; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx - 6, cy + 8); g.lineTo(cx + 6, cy + 8); for (let q = -6; q <= 6; q += 3) { g.moveTo(cx + q, cy + 8); g.lineTo(cx + q, cy + 12); } g.stroke(); }
    }
  },
  /* Vainas que revientan (antes explosivos): un cajón con vainas rojas. */
  explosivos(g, x, y, w, h, a) {
    const s = S(x, y);
    cajaH(g, x, y, w, h, a, "#c08b55", H.maderaOsc, 3, s);
    for (let k = 0; k < 3; k++) { const cx = x + 10 + k * (w - 20) / 2; ovalo(g, cx, y - a + h / 2, 4.5, 7, s + k, 0.1, 8, 0.3); g.fillStyle = "#e5484d"; g.fill(); tinta(g, 1.3); g.strokeStyle = H.hoja; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, y - a + h / 2 - 7); g.lineTo(cx + 2, y - a + h / 2 - 11); g.stroke(); }
  },
  /* Mesón de la compostera: un tocón ancho. */
  "banco-taller"(g, x, y, w, h, a) {
    const s = S(x, y);
    cajaH(g, x, y, w, h, a, "#c49a6c", "#7a4f2c", 8, s);
    ovalo(g, x + w * 0.3, y - a + h / 2, 7, 4, s + 1, 0.15, 8); g.fillStyle = "#e8a23b"; g.fill(); tinta(g, 1.2);
    ovalo(g, x + w * 0.6, y - a + h / 2 + 1, 6, 3.5, s + 2, 0.15, 8); g.fillStyle = "#7fbf4a"; g.fill(); tinta(g, 1.2);
  },
  /* La Compostera: un cajón de madera lleno de cáscaras, con su manivela. */
  trituradora(g, x, y, w, h, a) {
    const s = S(x, y);
    cajaH(g, x, y, w, h, a, "#8a6442", "#6e4626", 6, s);
    ovalo(g, x + w / 2, y - a + h / 2, w / 2 - 6, h / 2 - 5, s + 1, 0.05, 12); g.fillStyle = "#3a2618"; g.fill();
    const cols = ["#e8a23b", "#7fbf4a", "#c0603a", "#f5d90a"];
    for (let k = 0; k < 9; k++) { ovalo(g, x + 12 + az(k, s, 1) * (w - 24), y - a + 8 + az(k, s, 2) * (h - 16), 4, 2.5, s + k, 0.2, 7, az(k, s, 3) * 3); g.fillStyle = cols[k % 4]; g.fill(); tinta(g, 0.9); }
  },
  /* Raíces que Zumban: un nudo de raíces gordas (antes transformador). */
  transformador(g, x, y, w, h, a) {
    const s = S(x, y);
    pinta(g, gg => poli(gg, [[x, y + h], [x + 4, y + h - a], [x + w * 0.3, y + h - a - 8], [x + w * 0.6, y + h - a - 2], [x + w - 4, y + h - a - 6], [x + w, y + h]], s, 1.2), { relleno: "#8a6442", sombra: "#6e4b30", dx: 4, borde: 2.2 });
    g.lineCap = "round";
    for (let k = 0; k < 4; k++) {
      const x0 = x + 6 + k * (w - 12) / 3;
      g.strokeStyle = "#a27a52"; g.lineWidth = 5; linea(g, x0, y + h - 4, x0 + (k % 2 ? 8 : -8), y + h - a + 4, s + k, 0.3); g.stroke(); tinta(g, 1.2);
    }
  },
  /* Carrito de cáscara de nuez (antes vagoneta). */
  vagoneta(g, x, y, w, h, a) {
    const s = S(x, y);
    g.fillStyle = "rgba(25,10,0,0.3)"; g.beginPath(); g.ellipse(x + w / 2, y + h - 1, w / 2 + 3, 5, 0, 0, VUELTA_H); g.fill();
    pinta(g, gg => poli(gg, [[x - 4, y - a], [x + w + 4, y - a], [x + w, y + h - 6], [x + w / 2, y + h - 2], [x, y + h - 6]], s, 0.6), { relleno: "#9a6b4b", sombra: "#6e4626", dx: 3, borde: 2.2 });
    g.strokeStyle = "rgba(50,25,10,0.5)"; g.lineWidth = 1; for (let k = 1; k < 4; k++) { linea(g, x + k * w / 4, y - a + 2, x + k * w / 4 + 1, y + h - 7, s + k, 0.1); g.stroke(); }
    g.fillStyle = "#c8a24a"; for (let k = 0; k < 5; k++) { ovalo(g, x + 5 + (k % 3) * (w - 10) / 2, y - a - 2 - (k > 2 ? 4 : 0), 4, 3, s + k, 0.2, 6); g.fill(); tinta(g, 0.9); }
    for (const xx of [x + 5, x + w - 5]) { ovalo(g, xx, y + h - 3, 3.6, 3.6, s + xx, 0.1, 7); g.fillStyle = H.maderaOsc; g.fill(); tinta(g, 1.2); }
  },
  /* Pilar de raíz (antes puntal). */
  puntal(g, x, y, w, h, a) {
    const s = S(x, y);
    g.fillStyle = "rgba(25,10,0,0.3)"; g.beginPath(); g.ellipse(x + w / 2, y + h, w + 2, 4, 0, 0, VUELTA_H); g.fill();
    pinta(g, gg => poli(gg, [[x - 3, y + h], [x, y + h - a * 0.5], [x - 1, y + h - a], [x + w + 1, y + h - a], [x + w, y + h - a * 0.5], [x + w + 3, y + h]], s, 0.6), { relleno: "#8a6442", sombra: "#6e4b30", dx: 2, borde: 2 });
  }
};

/* Lo que se mueve encima de cada objeto. */
export function animaHuerta(g, m, t, info, T, ALTO) {
  const x = m.x * T, y = m.y * T, w = m.w * T, h = m.h * T, a = (m.alto || 0) * ALTO, apagado = info.apagon;
  const tipo = m.tipo;
  if (tipo === "pantallas") {
    /* Los ojos de las raíces miran de un lado a otro y parpadean. */
    const n = Math.max(2, Math.round(w / 40));
    for (let k = 0; k < n; k++) {
      const cx = x + (k + 0.5) * w / n, cy = y + h - a * 0.55, par = (t / 1000 + k * 0.7) % 4 > 3.85;
      ovalo(g, cx, cy, 8, par ? 1.2 : 7, k, 0.05, 10); g.fillStyle = apagado ? "#5a1d24" : "#fff8ec"; g.fill();
      if (!par) { g.fillStyle = TINTA; g.beginPath(); g.arc(cx + Math.sin(t / 900 + k * 2) * 3.5, cy + 1, 3, 0, VUELTA_H); g.fill(); }
    }
  } else if (tipo === "probetas" || tipo === "estante-lab") {
    /* Esporas brillantes que suben. */
    for (let k = 0; k < 7; k++) {
      const per = 2600 + k * 300, f = ((t + k * 700) % per) / per;
      const cx = x + w * (0.15 + (k % 5) * 0.18) + Math.sin(t / 400 + k) * 4, cy = y + h - a * (tipo === "probetas" ? 0.8 : 0.4) - f * 40;
      g.fillStyle = `rgba(230,255,180,${0.7 * (1 - f)})`; g.beginPath(); g.arc(cx, cy, 1.6 + (k % 3) * 0.5, 0, VUELTA_H); g.fill();
    }
  } else if (tipo === "torre") {
    /* Gotas que caen al pozo y ondas en el agua. */
    const cx = x + w / 2, ry = h * 0.3, top = y + h - ry - a * 0.45;
    for (let k = 0; k < 2; k++) {
      const f = ((t / 1200) + k / 2) % 1;
      ovalo(g, cx, top + 1, w * 0.38 * f, h * 0.2 * f, k, 0.02, 14); g.strokeStyle = `rgba(220,245,255,${0.6 * (1 - f)})`; g.lineWidth = 1.5; g.stroke();
    }
    const f = (t / 900) % 1;
    g.fillStyle = "#bfe9ff"; g.beginPath(); g.ellipse(cx, top - a * 0.25 + f * a * 0.3, 2, 3, 0, 0, VUELTA_H); g.fill();
  } else if (tipo === "jaula") {
    /* La lombriz asoma del hoyo y vuelve a meterse. */
    const cx = x + m.w * T / 2, by = y + h * 0.55, k = 0.5 + 0.5 * Math.sin(t / 700), alto = 10 + k * 26;
    g.lineCap = "round";
    g.strokeStyle = TINTA; g.lineWidth = 15; g.beginPath(); g.moveTo(cx - 6, by + 4); g.quadraticCurveTo(cx + 10 * Math.sin(t / 500), by - alto * 0.6, cx + 2, by - alto); g.stroke();
    g.strokeStyle = "#ff9fbe"; g.lineWidth = 11.5; g.stroke();
    g.strokeStyle = "rgba(180,60,100,0.4)"; g.lineWidth = 1.2;
    for (let q = 1; q < 4; q++) { const yy = by - alto * q / 4; g.beginPath(); g.moveTo(cx - 6 + q, yy); g.lineTo(cx + 4 + q, yy - 1); g.stroke(); }
    const ox = cx + 2, oy = by - alto;
    g.fillStyle = "#fff"; g.beginPath(); g.arc(ox - 2.5, oy - 1, 2.6, 0, VUELTA_H); g.arc(ox + 3, oy - 1.5, 2.6, 0, VUELTA_H); g.fill();
    g.fillStyle = TINTA; g.beginPath(); g.arc(ox - 2, oy - 0.5, 1.2, 0, VUELTA_H); g.arc(ox + 3.5, oy - 1, 1.2, 0, VUELTA_H); g.fill();
  } else if (tipo === "camilla") {
    for (let k = 0; k < 3; k++) {
      const f = ((t / 1500) + k / 3) % 1, cx = x + w * (0.3 + k * 0.2), cy = y - a + h / 2 + 2 - f * 6;
      g.strokeStyle = `rgba(255,230,200,${0.7 * (1 - f)})`; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, 1.5 + f * 2.5, 0, VUELTA_H); g.stroke();
    }
  } else if (tipo === "barra") {
    /* La sopa hierve: burbujas, vapor y una verdura que gira. */
    const cx = x + w / 2, top = y - a - 6;
    for (let k = 0; k < 4; k++) {
      const f = ((t / 900) + k / 4) % 1;
      g.fillStyle = `rgba(255,236,170,${0.9 * (1 - f)})`; g.beginPath(); g.arc(cx - w * 0.3 + k * w * 0.2, top + 1 - f * 2, 1.5 + f * 2.5, 0, VUELTA_H); g.fill();
    }
    for (let k = 0; k < 4; k++) {
      const f = ((t / 2200) + k / 4) % 1;
      g.strokeStyle = `rgba(255,255,255,${0.55 * (1 - f)})`; g.lineWidth = 3 + f * 2; g.lineCap = "round";
      g.beginPath(); const sx = cx - 14 + k * 9; g.moveTo(sx, top - 4 - f * 30); g.quadraticCurveTo(sx - 6, top - 12 - f * 34, sx + 2, top - 22 - f * 38); g.stroke();
    }
    const an = t / 900; ovalo(g, cx + Math.cos(an) * 10, top + Math.sin(an) * 2, 3, 2.2, 3, 0.15, 7); g.fillStyle = "#ff8b3e"; g.fill(); tinta(g, 0.9);
  } else if (tipo === "generador") {
    /* Las luciérnagas del frasco: dan vueltas y brillan (si no hay apagón). */
    const cx = x + w / 2, bot = y + h - 4, alto = a * 1.6 + h * 0.3;
    if (!apagado) {
      g.save(); g.globalCompositeOperation = "lighter";
      const gr = g.createRadialGradient(cx, bot - alto / 2, 0, cx, bot - alto / 2, w * 0.9);
      gr.addColorStop(0, `rgba(255,236,120,${0.16 + 0.06 * Math.sin(t / 300)})`); gr.addColorStop(1, "rgba(255,236,120,0)");
      g.fillStyle = gr; g.fillRect(cx - w, bot - alto - w * 0.5, w * 2, alto + w); g.restore();
    }
    for (let k = 0; k < (apagado ? 2 : 9); k++) {
      const an = t / (700 + k * 90) + k * 2.1, r = (w / 2 - 10) * (0.4 + 0.6 * az(k, 1, 2));
      const fx = cx + Math.cos(an) * r, fy = bot - alto / 2 + Math.sin(an * 1.3) * alto * 0.35;
      g.fillStyle = apagado ? "rgba(120,110,60,0.6)" : "#fff6a8"; g.beginPath(); g.arc(fx, fy, 2.4, 0, VUELTA_H); g.fill();
      if (!apagado) { g.fillStyle = "rgba(255,240,140,0.3)"; g.beginPath(); g.arc(fx, fy, 6, 0, VUELTA_H); g.fill(); }
    }
  } else if (tipo === "transformador") {
    /* Chispitas que zumban entre las raíces. */
    const s = Math.floor(t / 90);
    if (az(s, 3, Math.round(x)) < 0.3) {
      const k = Math.floor(az(s, 5) * 4), cx = x + 6 + k * (w - 12) / 3, cy = y + h - a * 0.7;
      g.strokeStyle = "#e6d8ff"; g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy);
      for (let q = 1; q < 5; q++) g.lineTo(cx + (az(s, q) - 0.5) * 16, cy - q * 5);
      g.stroke();
    }
  } else if (tipo === "trituradora") {
    /* Moscas que dan vueltas sobre el compost. */
    for (let k = 0; k < 3; k++) {
      const an = t / 300 + k * 2.1, cx = x + w / 2 + Math.cos(an) * 14, cy = y - a - 12 + Math.sin(an * 1.7) * 5;
      g.fillStyle = TINTA; g.beginPath(); g.arc(cx, cy, 1.4, 0, VUELTA_H); g.fill();
      g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.ellipse(cx - 1, cy - 2, 1.4, 0.8, 0.5, 0, VUELTA_H); g.ellipse(cx + 1, cy - 2, 1.4, 0.8, -0.5, 0, VUELTA_H); g.fill();
    }
  }
}

/* ================= lo vivo ================= */
/* Las «lámparas» de la huerta: un enjambre de luciérnagas que flota alto
   sobre la sala y da vueltas despacio. No cuelga nada, así no tapa a nadie. */
export function linterna(g, lx, ly, color, on, t, k = 0) {
  if (!on) return;
  const cy = ly - 70;
  g.save(); g.globalCompositeOperation = "lighter";
  const gr = g.createRadialGradient(lx, cy, 0, lx, cy, 44);
  gr.addColorStop(0, rgb(hex(color), 0.22)); gr.addColorStop(1, rgb(hex(color), 0));
  g.fillStyle = gr; g.fillRect(lx - 44, cy - 44, 88, 88);
  for (let q = 0; q < 5; q++) {
    const an = t / (1300 + q * 170) * (q % 2 ? 1 : -1) + k + q * 1.3;
    const fx = lx + Math.cos(an) * (10 + q * 4), fy = cy + Math.sin(an * 1.3) * (6 + q * 2) + Math.sin(t / 400 + q) * 3;
    const br = 0.55 + 0.45 * Math.sin(t / (230 + q * 40) + q * 2);
    g.fillStyle = `rgba(255,246,168,${0.25 * br})`; g.beginPath(); g.arc(fx, fy, 5.5, 0, VUELTA_H); g.fill();
    g.fillStyle = `rgba(255,250,200,${0.6 + 0.4 * br})`; g.beginPath(); g.arc(fx, fy, 1.9, 0, VUELTA_H); g.fill();
  }
  g.restore();
}

/* El botón de reunión: un rabanito gigante sobre la mesa. */
export function rabanito(g, bx, by, t) {
  const p = 0.5 + 0.5 * Math.sin(t / 400);
  g.fillStyle = `rgba(229,72,77,${0.1 + 0.1 * p})`; g.beginPath(); g.ellipse(bx, by - 2, 24 + p * 4, 13 + p * 2, 0, 0, VUELTA_H); g.fill();
  g.fillStyle = "rgba(25,10,0,0.3)"; g.beginPath(); g.ellipse(bx, by + 2, 12, 4.5, 0, 0, VUELTA_H); g.fill();
  const sq = 1 + 0.03 * Math.sin(t / 250);
  g.save(); g.translate(bx, by); g.scale(1 / sq, sq);
  /* Hojas. */
  for (const [dx, rot] of [[-5, -0.5], [0, 0], [5, 0.5]]) {
    g.save(); g.translate(dx * 0.6, -16); g.rotate(rot + Math.sin(t / 600 + dx) * 0.08);
    ovalo(g, 0, -6, 3.6, 7, 11 + dx, 0.08, 8); g.fillStyle = H.hoja; g.fill(); tinta(g, 1.4);
    g.restore();
  }
  pinta(g, gg => ovalo(gg, 0, -8, 11, 10, 5, 0.04, 12), { relleno: H.rabano, sombra: "#b8323a", dx: 3, dy: 2, borde: 2.2 });
  g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse(-4, -12, 3, 1.8, -0.4, 0, VUELTA_H); g.fill();
  g.strokeStyle = "#f4d6d6"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 1.5); g.quadraticCurveTo(1, 4, -1, 6); g.stroke();
  g.restore();
}

/* Un aparato de tarea: un cajón de madera con una ventanita (la «pantalla»). */
export function aparatoH(g, cx, x, y, w, h, a, cuerpo, pantalla, s) {
  cajaH(g, x, y, w, h, a, tonoH(cuerpo, 0.15), cuerpo, 4, s);
  pinta(g, gg => cajaM(gg, x + 3, y + h - a + 3, w - 6, a - 8, 3, s + 9, 0.4), { relleno: pantalla, borde: 1.4 });
  /* Una perilla-hongo arriba. */
  ovalo(g, cx, y - a - 1, 3.4, 2.2, s + 3, 0.1, 7); g.fillStyle = "#e5484d"; g.fill(); tinta(g, 1);
}

/* La boca de una madriguera. */
export function hoyo(g, cx, cy, i) {
  ovalo(g, cx, cy + 1, 18, 11, i * 7, 0.08, 12); g.fillStyle = "#7a5638"; g.fill(); tinta(g, 1.6, 0.6);
  for (let k = 0; k < 7; k++) { const an = k / 7 * VUELTA_H + i; ovalo(g, cx + Math.cos(an) * 16, cy + Math.sin(an) * 9 + 1, 4, 3, i * 13 + k, 0.2, 6); g.fillStyle = k % 2 ? "#9a7450" : "#5a3d28"; g.fill(); }
  ovalo(g, cx, cy + 1, 10, 6, i * 7 + 2, 0.08, 10); g.fillStyle = "#120a05"; g.fill(); tinta(g, 1.4);
}

/* ================= adornos sueltos ================= */
/* Cositas planas que se hornean en el suelo de cada sala para que no se vea
   vacía: cada sala tiene su lista. `libre(i, j)` dice si en esa casilla no
   hay mueble ni tarea. Siempre las mismas (azar con semilla por casilla). */
const ADORNO = {
  hoja(g, x, y, s) {
    const an = az(s, 1, 90) * VUELTA_H, c = ["#8fcf5a", "#d9a03f", "#c8643c", "#6fae3f"][Math.floor(az(s, 2, 90) * 4)];
    g.save(); g.translate(x, y); g.rotate(an);
    ovalo(g, 0, 0, 7, 3.4, s, 0.08, 9); g.fillStyle = c; g.fill(); tinta(g, 1.1);
    g.strokeStyle = "rgba(42,23,54,0.5)"; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.stroke();
    g.restore();
  },
  piedra(g, x, y, s) { ovalo(g, x, y, 3.5 + az(s, 3, 90) * 2.5, 2.6, s, 0.2, 7); g.fillStyle = "#c9bca0"; g.fill(); tinta(g, 1, 0.8); },
  ramita(g, x, y, s) {
    const an = az(s, 4, 90) * 3, dx = Math.cos(an) * 9, dy = Math.sin(an) * 4;
    g.lineCap = "round"; g.strokeStyle = TINTA; g.lineWidth = 3.4; linea(g, x - dx, y - dy, x + dx, y + dy, s, 0.2); g.stroke();
    g.strokeStyle = "#a8743f"; g.lineWidth = 1.8; g.stroke();
  },
  hongito(g, x, y, s) {
    const c = ["#e5484d", "#a46cf0", "#ffc861", "#4fc3d9"][Math.floor(az(s, 5, 90) * 4)];
    for (let k = 0; k < 2; k++) {
      const hx = x + k * 6 - 3, hy = y - k * 2, r = k ? 3.2 : 4.2;
      g.fillStyle = H.crema; g.fillRect(hx - 1, hy - r * 1.3, 2, r * 1.3); tinta(g, 0.6, 0.5);
      ovalo(g, hx, hy - r * 1.3, r, r * 0.65, s + k, 0.12, 7); g.fillStyle = c; g.fill(); tinta(g, 1);
      g.fillStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.arc(hx - r * 0.3, hy - r * 1.5, 0.8, 0, VUELTA_H); g.fill();
    }
  },
  trebol(g, x, y, s) {
    g.fillStyle = "#8fcf5a";
    for (let k = 0; k < 3; k++) { const an = k * VUELTA_H / 3 - 1.57; ovalo(g, x + Math.cos(an) * 2.6, y + Math.sin(an) * 2.6, 2.3, 2.3, s + k, 0.2, 6); g.fill(); tinta(g, 0.6, 0.5); }
  },
  flor(g, x, y, s) {
    g.fillStyle = az(s, 6, 90) < 0.5 ? "#fff3c4" : "#ffb3c7";
    for (let k = 0; k < 5; k++) { const an = k * VUELTA_H / 5; g.beginPath(); g.arc(x + Math.cos(an) * 2.6, y + Math.sin(an) * 2.6, 1.9, 0, VUELTA_H); g.fill(); }
    g.fillStyle = "#ffc861"; g.beginPath(); g.arc(x, y, 1.4, 0, VUELTA_H); g.fill();
  },
  gota(g, x, y, s) {
    ovalo(g, x, y, 6 + az(s, 7, 90) * 5, 3, s, 0.15, 9); g.fillStyle = "rgba(127,200,232,0.55)"; g.fill(); tinta(g, 0.8, 0.4);
    g.fillStyle = "rgba(255,255,255,0.7)"; g.beginPath(); g.ellipse(x - 2, y - 1, 1.8, 0.7, 0, 0, VUELTA_H); g.fill();
  },
  charco(g, x, y, s) {
    ovalo(g, x, y, 9, 4.5, s, 0.15, 10); g.fillStyle = "rgba(50,28,14,0.5)"; g.fill(); tinta(g, 0.8, 0.35);
    g.fillStyle = "rgba(255,230,200,0.35)"; g.beginPath(); g.arc(x - 3, y - 1, 1.3, 0, VUELTA_H); g.arc(x + 4, y + 1, 0.9, 0, VUELTA_H); g.fill();
  },
  semilla(g, x, y, s) {
    for (let k = 0; k < 3; k++) {
      const sx = x + (az(s, k, 91) - 0.5) * 10, sy = y + (az(s, k, 92) - 0.5) * 6;
      g.save(); g.translate(sx, sy); g.rotate(az(s, k, 93) * 3);
      ovalo(g, 0, 0, 2.6, 1.5, s + k, 0.1, 6); g.fillStyle = k % 2 ? "#3a2a1e" : "#e8d3a8"; g.fill(); tinta(g, 0.6, 0.7);
      g.restore();
    }
  },
  bellota(g, x, y, s) {
    ovalo(g, x, y, 3.2, 4, s, 0.08, 7); g.fillStyle = "#c98a4b"; g.fill(); tinta(g, 1);
    ovalo(g, x, y - 3, 4, 2.2, s + 1, 0.1, 7); g.fillStyle = "#7a4f2c"; g.fill(); tinta(g, 1);
  },
  arveja(g, x, y, s) {
    for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + k * 3.6 - 3.6, y + (k % 2) * 1.5, 1.9, 0, VUELTA_H); g.fillStyle = "#8fcf5a"; g.fill(); tinta(g, 0.6, 0.7); }
  },
  miga(g, x, y, s) { poli(g, [[x - 3, y], [x - 1, y - 2.5], [x + 3, y - 1.5], [x + 2.5, y + 1.5]], s, 0.5); g.fillStyle = "#e2b36a"; g.fill(); tinta(g, 0.7, 0.7); },
  cascara(g, x, y, s) {
    g.save(); g.translate(x, y); g.rotate(az(s, 8, 90) * 3);
    g.beginPath(); g.arc(0, 0, 5, 0.2, Math.PI - 0.2); g.lineWidth = 3; g.strokeStyle = az(s, 9, 90) < 0.5 ? "#ff9f43" : "#ffd166"; g.stroke(); tinta(g, 0.7, 0.6);
    g.restore();
  },
  pepino(g, x, y, s) { g.beginPath(); g.arc(x, y, 4.2, 0, VUELTA_H); g.fillStyle = "#9cc85a"; g.fill(); tinta(g, 1); g.beginPath(); g.arc(x, y, 2.8, 0, VUELTA_H); g.fillStyle = "#e4f5b8"; g.fill(); },
  gusano(g, x, y, s) {
    g.lineCap = "round"; g.strokeStyle = TINTA; g.lineWidth = 4.2;
    g.beginPath(); g.moveTo(x - 7, y); g.bezierCurveTo(x - 3, y - 5, x + 1, y + 5, x + 6, y - 1); g.stroke();
    g.strokeStyle = "#f29ab0"; g.lineWidth = 2.6; g.stroke();
    g.fillStyle = TINTA; g.beginPath(); g.arc(x + 6.5, y - 1.8, 0.7, 0, VUELTA_H); g.fill();
  },
  huella(g, x, y, s) {
    g.strokeStyle = "rgba(60,35,15,0.3)"; g.lineWidth = 2; g.setLineDash([2, 4]);
    g.beginPath(); g.moveTo(x - 12, y); g.bezierCurveTo(x - 4, y - 6, x + 4, y + 6, x + 12, y); g.stroke(); g.setLineDash([]);
  },
  chispa(g, x, y, s) {
    g.strokeStyle = "rgba(216,200,255,0.55)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x - 1, y - 2); g.lineTo(x + 1, y + 1); g.lineTo(x + 4, y - 1); g.stroke();
    ovalo(g, x, y + 3, 3, 1.6, s, 0.2, 6); g.fillStyle = "rgba(160,120,255,0.25)"; g.fill();
  }
};
const ADORNOS_SALA = {
  control: ["hoja", "piedra", "ramita", "hongito", "huella"],
  lab: ["hongito", "hongito", "trebol", "flor", "gota"],
  torre: ["gota", "gota", "trebol", "piedra", "hoja"],
  ascensor: ["gusano", "huella", "piedra", "hoja"],
  enfermeria: ["charco", "charco", "pepino", "hoja", "flor"],
  comedor: ["miga", "arveja", "bellota", "hoja", "semilla"],
  generador: ["hoja", "trebol", "gota", "semilla"],
  bodega: ["semilla", "semilla", "bellota", "miga", "hoja"],
  panol: ["ramita", "ramita", "hoja", "piedra"],
  taller: ["cascara", "cascara", "gusano", "hoja", "semilla"],
  subestacion: ["chispa", "hongito", "trebol", "hoja"],
  galeria: ["gusano", "huella", "piedra", "bellota"]
};
export function adornosHuerta(g, sala, T, libre) {
  const lista = ADORNOS_SALA[sala.id] || ["hoja", "piedra"];
  for (let j = sala.y; j < sala.y + sala.h; j++) for (let i = sala.x; i < sala.x + sala.w; i++) {
    const r = az(i, j, 95);
    if (r > 0.3 || !libre(i, j)) continue;
    const s = i * 131 + j * 17, que = lista[Math.floor(az(i, j, 96) * lista.length)];
    g.save(); g.translate(i * T + 6 + az(i, j, 97) * (T - 12), j * T + 6 + az(i, j, 98) * (T - 12)); g.scale(1.5, 1.5);
    ADORNO[que](g, 0, 0, s);
    g.restore();
  }
}

/* Cosas colgadas en las paredes de cada sala. (cx, cy) = centro de la cara. */
const PARED = {
  cuadro(g, cx, cy, s) {
    pinta(g, gg => cajaM(gg, cx - 8, cy - 8, 16, 13, 2, s, 0.5), { relleno: "#fbf0dd", borde: 2 });
    g.strokeStyle = "#a8743f"; g.lineWidth = 2; g.strokeRect(cx - 7, cy - 7, 14, 11);
    ovalo(g, cx, cy - 1.5, 4, 2.4, s + 1, 0.1, 7); g.fillStyle = "#6fae3f"; g.fill(); tinta(g, 0.8);
  },
  yerbas(g, cx, cy, s) {
    g.strokeStyle = TINTA; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx, cy - 10); g.lineTo(cx, cy - 5); g.stroke();
    for (let k = -1; k <= 1; k++) { ovalo(g, cx + k * 3, cy + 2, 2.4, 6.5, s + k, 0.1, 7); g.fillStyle = k ? "#6fae3f" : "#8fcf5a"; g.fill(); tinta(g, 0.9); }
    g.fillStyle = "#c8643c"; g.fillRect(cx - 4, cy - 5, 8, 2.5);
  },
  repisa(g, cx, cy, s) {
    pinta(g, gg => cajaM(gg, cx - 12, cy + 2, 24, 4, 1.5, s, 0.4), { relleno: "#a8743f", borde: 1.6 });
    const cols = ["#e5484d", "#ffc861", "#7fc8e8"];
    for (let k = 0; k < 3; k++) { ovalo(g, cx - 7 + k * 7, cy - 1.5, 2.8, 3.4, s + k, 0.1, 7); g.fillStyle = cols[(s + k) % 3]; g.fill(); tinta(g, 0.9); }
  },
  hongos(g, cx, cy, s) {
    for (let k = 0; k < 3; k++) {
      const hx = cx - 6 + k * 6, hy = cy - 2 + (k % 2) * 5;
      g.fillStyle = "rgba(200,255,170,0.25)"; g.beginPath(); g.arc(hx, hy, 6, 0, VUELTA_H); g.fill();
      ovalo(g, hx, hy, 3.4, 2.2, s + k, 0.1, 7); g.fillStyle = "#d4ffb0"; g.fill(); tinta(g, 0.9);
    }
  },
  gotera(g, cx, cy, s) {
    g.strokeStyle = TINTA; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(cx - 10, cy - 6); g.lineTo(cx, cy - 6); g.lineTo(cx, cy); g.stroke();
    g.strokeStyle = "#9cc85a"; g.lineWidth = 2.4; g.stroke();
    ovalo(g, cx, cy + 5, 1.8, 2.6, s, 0.05, 6); g.fillStyle = "#7fc8e8"; g.fill(); tinta(g, 0.6);
  },
  toalla(g, cx, cy, s) {
    pinta(g, gg => cajaM(gg, cx - 6, cy - 6, 12, 14, 2, s, 0.6), { relleno: "#ffb3c7", sombra: "#e889a3", dx: 3, borde: 1.6 });
    g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(cx - 5, cy + 4, 10, 1.5);
  }
};
const PARED_SALA = {
  comedor: ["repisa", "yerbas", "cuadro"], bodega: ["repisa", "yerbas"], panol: ["yerbas", "cuadro"],
  lab: ["hongos", "hongos", "cuadro"], subestacion: ["hongos"], torre: ["gotera", "gotera", "hongos"],
  enfermeria: ["toalla", "cuadro", "yerbas"], control: ["cuadro", "yerbas"], otro: ["yerbas", "cuadro"]
};
