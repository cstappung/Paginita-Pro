/* ============================================================
   El Topo — la cueva: cómo se pinta el terreno de La Huerta de Abajo.

   La rejilla de la planta es de casillas, pero nada se ve cuadrado: aquí
   se saca el contorno del suelo, se redondea, se le da un vaivén a mano y
   con ese contorno se pinta todo:
     tierra de arriba → caras de las paredes (la misma forma corrida hacia
     arriba, franja por franja: por eso las vetas siguen la curva) → suelo
     de pasillo → suelo de cada sala (con borde deshilachado) → sombra que
     bota la pared → pasto que cuelga y pasto que asoma.
   Solo cambia el dibujo: los choques siguen siendo los de `topo-mapa.js`.
   El contorno solo se corre hacia la roca (nunca se mete al suelo más
   que lo que redondea una esquina), así nadie camina sobre una pared.

   crearCueva(planta) → { F, contornos, pinta(g, x0, y0, x1, y1), CARA }
   `pinta` es un generador: hace `yield` entre pasos, para poder hornear un
   trozo de a poco sin que el juego dé un tirón.
   ============================================================ */
import { TP_TILE as T } from "./topo-mapa.js";
import { TINTA, TAU, alfa, azarMano, curva, mezcla, ovalo, pieza, poli, tono, trazo } from "./topo-mano.js";
import { TP_LETRA } from "./topo-estilo.js";

export const CARA = 38;       // alto de la pared que se ve, en px de mundo
const PASO = 8;               // cada cuánto se toma un punto del contorno

/* La paleta de la huerta. */
export const H = {
  tierra: "#472440", tierra2: "#53294a", tierra3: "#3a1c38",         // la roca de arriba, de noche
  veta: ["#9b5a3f", "#b8703f", "#a45d3d", "#8b4a3b", "#6d3638"],     // la pared, de arriba abajo
  pasto: "#86cf4e", pasto2: "#5aa23c", pasto3: "#3f7a37",
  camino: "#c8935a", camino2: "#b58049", camino3: "#dcae74",
  madera: "#b9763f", maderaCla: "#dba05c", maderaOsc: "#7d4a2f",
  crema: "#fff4dc", raiz: "#d79a68", raizOsc: "#a5673f", hueso: "#f6e8cf", agua: "#6fd0e8", aguaOsc: "#3a93c4", luz: "#ffe48a"
};
/* El suelo de cada tipo de sala: base, mancha oscura, mancha clara. */
export const PISOS = {
  tierra: ["#b87f4c", "#a36c3f", "#cc9660"], musgo: ["#86b854", "#6fa246", "#a2cf68"], barro: ["#b3775a", "#9a604a", "#c88f70"],
  tablas: ["#cf9558", "#b67c44", "#e2ad6e"], piedra: ["#a6a3b4", "#8c88a0", "#c2bfcc"]
};

/* ---------- el contorno ---------- */
function lazos(suelo, w, h) {
  /* Bordes dirigidos con el suelo a la derecha de quien camina. */
  const sale = new Map(), K = (x, y) => y * (w + 1) + x;
  const pon = (x0, y0, x1, y1) => { const k = K(x0, y0); if (!sale.has(k)) sale.set(k, []); sale.get(k).push([x0, y0, x1, y1]); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!suelo(i, j)) continue;
    if (!suelo(i, j - 1)) pon(i, j, i + 1, j);
    if (!suelo(i + 1, j)) pon(i + 1, j, i + 1, j + 1);
    if (!suelo(i, j + 1)) pon(i + 1, j + 1, i, j + 1);
    if (!suelo(i - 1, j)) pon(i, j + 1, i, j);
  }
  const out = [];
  for (const L of sale.values()) while (L.length) {
    let e = L.pop(); const x0 = e[0], y0 = e[1], pts = []; let guarda = 0;
    while (guarda++ < 9999) {
      for (let q = 0; q < T / PASO; q++) pts.push([(e[0] + (e[2] - e[0]) * q * PASO / T) * T, (e[1] + (e[3] - e[1]) * q * PASO / T) * T]);
      if (e[2] === x0 && e[3] === y0) break;
      const S = sale.get(K(e[2], e[3])) || []; if (!S.length) break;
      /* Si dos cuevas se tocan en una esquina, se dobla a la derecha: no se juntan. */
      const dx = e[2] - e[0], dy = e[3] - e[1]; let m = 0;
      if (S.length > 1) m = S.findIndex(s => (s[2] - s[0]) === -dy && (s[3] - s[1]) === dx); if (m < 0) m = 0;
      e = S.splice(m, 1)[0];
    }
    out.push(pts);
  }
  return out;
}
const ruido = (s, x) => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return azarMano(s, i, 71) * (1 - k) + azarMano(s, i + 1, 71) * k; };
function organico(pts, s) {
  let P = pts; const n = P.length;
  for (let v = 0; v < 3; v++) P = P.map((_, i) => { let x = 0, y = 0; for (let k = -2; k <= 2; k++) { const q = P[(i + k + n) % n]; x += q[0]; y += q[1]; } return [x / 5, y / 5]; });
  return P.map((q, i) => {
    const a = P[(i - 2 + n) % n], b = P[(i + 2) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    /* La normal hacia la roca (el suelo queda a la derecha). */
    const nx = dy / d, ny = -dx / d, fin = Math.min(i, n - i), cose = Math.min(1, fin / 6), r = (1 + ruido(s, i / 5.5) * 6.5 + ruido(s + 9, i / 1.7) * 1.8) * cose;
    return [q[0] + nx * r, q[1] + ny * r, nx, ny];
  });
}

export function crearCueva(M) {
  const celda = (i, j) => (i < 0 || j < 0 || i >= M.w || j >= M.h) ? "#" : ((M.rejilla[j] || "")[i] || "#");
  const suelo = (i, j) => celda(i, j) !== "#";
  const contornos = lazos(suelo, M.w, M.h).map((p, i) => organico(p, i * 31 + 5));
  const F = new Path2D(); contornos.forEach(p => curva(F, p, true));
  const enSala = (i, j) => M.salas.findIndex(s => i >= s.x && i < s.x + s.w && j >= s.y && j < s.y + s.h);

  /* El borde deshilachado del suelo de una sala. */
  const orilla = M.salas.map((s, k) => {
    const x0 = s.x * T - 5, y0 = s.y * T - 7, x1 = (s.x + s.w) * T + 5, y1 = (s.y + s.h) * T + 5, pp = [];
    const va = (ax, ay, bx, by, nx, ny) => { const n = Math.round(Math.hypot(bx - ax, by - ay) / 15); for (let i = 0; i < n; i++) { const r = (azarMano(k, pp.length, 3) - 0.35) * 11; pp.push([ax + (bx - ax) * i / n + nx * r, ay + (by - ay) * i / n + ny * r]); } };
    va(x0, y0, x1, y0, 0, -1); va(x1, y0, x1, y1, 1, 0); va(x1, y1, x0, y1, 0, 1); va(x0, y1, x0, y0, -1, 0);
    const p = new Path2D(); curva(p, pp, true); return p;
  });

  /* Lo que ocupa cada casilla: para no poner un adorno debajo de un mueble. */
  const ocupada = new Uint8Array(M.w * M.h);
  const marca = (x, y, w, h) => { for (let j = Math.floor(y); j < Math.ceil(y + h); j++) for (let i = Math.floor(x); i < Math.ceil(x + w); i++) if (i >= 0 && j >= 0 && i < M.w && j < M.h) ocupada[j * M.w + i] = 1; };
  for (const m of M.objetos) marca(m.x - 0.4, m.y - (m.alto || 0) * 0.5, m.w + 0.8, m.h + (m.alto || 0) * 0.5 + 0.6);
  for (const e of [...M.estaciones, M.luces, M.radio, M.vigilancia, ...(M.paneles || []), ...M.tuneles]) if (e) marca(e.x - 0.9, e.y - 1, 1.8, 1.8);
  for (const s of M.salas) marca(s.x + s.w / 2 - 3, s.y + s.h - 1.7, 6, 1.2);
  const libre = (i, j) => suelo(i, j) && !ocupada[j * M.w + i];

  /* ---------- la tierra de arriba: lo que hay enterrado ---------- */
  function tierra(g, x0, y0, x1, y1) {
    g.fillStyle = H.tierra; g.fillRect(x0 - 40, y0 - 40, x1 - x0 + 80, y1 - y0 + 80);
    const i0 = Math.floor(x0 / T) - 2, i1 = Math.ceil(x1 / T) + 2, j0 = Math.floor(y0 / T) - 2, j1 = Math.ceil(y1 / T) + 2;
    /* Manchas grandes, como a brocha. */
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const a = azarMano(i, j, 11); if (a > 0.4) continue; ovalo(g, (i + azarMano(i, j, 12)) * T, (j + azarMano(i, j, 13)) * T, 22 + a * 50, 12 + a * 22, i * 7 + j, 0.16, 10); g.fillStyle = a < 0.2 ? H.tierra2 : H.tierra3; g.fill(); }
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      if (suelo(i, j) || suelo(i, j + 1) || suelo(i, j + 2)) continue;
      const a = azarMano(i, j, 21), x = (i + 0.2 + azarMano(i, j, 22) * 0.6) * T, y = (j + 0.2 + azarMano(i, j, 23) * 0.6) * T, s = Math.abs(i * 13 + j * 7);
      const lejos = !suelo(i - 1, j) && !suelo(i + 1, j) && !suelo(i, j - 1);
      if (a < 0.16) { const r = 5 + azarMano(i, j, 24) * 9; pieza(g, gg => ovalo(gg, x, y, r, r * 0.74, s, 0.16, 8), { c: "#7b5173", sombra: "#5d3a5b", dx: 3, dy: 3, w: 1.9, luz: gg => { gg.fillStyle = "rgba(255,220,235,.28)"; ovalo(gg, x - r * 0.35, y - r * 0.3, r * 0.34, r * 0.18, s, 0.1, 7); gg.fill(); } }); }
      else if (a < 0.24) { g.fillStyle = "#6d4566"; for (let q = 0; q < 4; q++) { ovalo(g, x + (azarMano(s, q) - 0.5) * 26, y + (azarMano(s, q, 2) - 0.5) * 18, 1.6 + q * 0.5, 1.4 + q * 0.4, q, 0.1, 6); g.fill(); } }
      else if (!lejos) continue;
      else if (a < 0.275) hueso(g, x, y, s);
      else if (a < 0.31) gema(g, x, y, s);
      else if (a < 0.335) fosil(g, x, y, s);
      else if (a < 0.37) galeriaDeGusano(g, x, y, s);
      else if (a < 0.45) raicilla(g, x, y, s);
      else if (a < 0.475) bulbo(g, x, y, s);
    }
  }

  /* ---------- las caras de las paredes ---------- */
  function caras(g) {
    const corre = (d, f) => { g.save(); g.translate(0, -d); f(); g.restore(); };
    g.lineJoin = "round";
    /* El labio de pasto con su tinta: primero toda la tinta, luego todo el pasto (queda un solo contorno). */
    const N = [CARA, CARA * 0.66, CARA * 0.33, 0];
    g.strokeStyle = TINTA; g.lineWidth = 25; for (const d of N) corre(d, () => g.stroke(F));
    g.strokeStyle = H.pasto3; g.lineWidth = 19.5; for (const d of N) corre(d, () => g.stroke(F));
    g.strokeStyle = H.pasto2; g.lineWidth = 19.5; for (const d of N) corre(d + 1.8, () => g.stroke(F));
    g.strokeStyle = TINTA; g.lineWidth = 6; for (const d of N) corre(d, () => g.stroke(F));
    /* Las vetas, de arriba abajo. */
    const V = [[CARA, H.veta[0]], [CARA - 7, H.veta[1]], [CARA - 15, H.veta[2]], [CARA - 23, H.veta[3]], [CARA - 32, H.veta[4]]];
    for (const [d, c] of V) { g.fillStyle = c; for (let q = d; q > Math.max(0, d - 9); q -= 3) corre(q, () => g.fill(F)); g.strokeStyle = tono(c, -0.28); g.lineWidth = 1.5; corre(d, () => g.stroke(F)); }
  }
  /* Los tramos de pared que se ven de frente (el suelo queda abajo). */
  const frentes = []; contornos.forEach((p, k) => p.forEach((q, i) => { if (q[3] < -0.86) frentes.push({ x: q[0], y: q[1], s: k * 997 + i, r: enSala(Math.floor(q[0] / T), Math.floor((q[1] + 12) / T)) }); }));
  const sures = []; contornos.forEach((p, k) => p.forEach((q, i) => { if (q[3] > 0.8) sures.push({ x: q[0], y: q[1], s: k * 991 + i }); }));
  const costados = []; contornos.forEach((p, k) => p.forEach((q, i) => { if (Math.abs(q[2]) > 0.8) costados.push({ x: q[0], y: q[1], e: Math.sign(q[2]), s: k * 983 + i }); }));
  function enLaPared(g, x0, y0, x1, y1) {
    const D = frentes.filter(q => q.x > x0 - 30 && q.x < x1 + 30 && q.y > y0 - 20 && q.y < y1 + CARA + 40);
    /* Piedritas, raíces y cosas incrustadas. */
    for (const q of D) {
      const a = azarMano(q.s, 1, 31), y = q.y - 6 - azarMano(q.s, 2, 31) * (CARA - 16);
      if (a < 0.13) pieza(g, gg => ovalo(gg, q.x, y, 3.4 + a * 20, 2.6 + a * 12, q.s, 0.16, 8), { c: a < 0.06 ? "#d9b08c" : "#7f4a52", sombra: a < 0.06 ? "#b0805f" : "#61353f", dx: 1.4, dy: 1.4, w: 1.4 });
      else if (a < 0.2) { const l = 12 + a * 60, d = (azarMano(q.s, 3) - 0.5) * 14, z = () => { g.beginPath(); g.moveTo(q.x, q.y - CARA + 2); g.quadraticCurveTo(q.x + d, q.y - CARA + l * 0.5, q.x + d * 0.4, q.y - CARA + l); }; z(); trazo(g, 4.4); z(); trazo(g, 2.2, H.raiz); }
    }
    const R = M.salas;
    for (const q of D) { if (q.s % 6) continue; const id = q.r >= 0 ? R[q.r].id : "", a = azarMano(q.s, 5, 41); if (ocupada[Math.max(0, Math.floor((q.y + 8) / T)) * M.w + Math.floor(q.x / T)]) continue; pared(g, id, q.x, q.y, a, q.s); }
    /* El pasto que cuelga del borde. */
    for (const q of D) {
      const l = 4 + azarMano(q.s, 6, 51) * 9, y = q.y - CARA;
      g.beginPath(); g.moveTo(q.x - 6.4, y - 4); g.quadraticCurveTo(q.x - 5, y + l * 0.6, q.x - 0.6, y + l); g.quadraticCurveTo(q.x + 4, y + l * 0.6, q.x + 6.4, y - 4); g.fillStyle = q.s % 2 ? H.pasto2 : H.pasto; g.fill();
      g.beginPath(); g.moveTo(q.x - 5.4, y); g.quadraticCurveTo(q.x - 4.6, y + l * 0.6, q.x - 0.6, y + l); g.quadraticCurveTo(q.x + 4, y + l * 0.6, q.x + 5.4, y); trazo(g, 1.6);
    }
    g.lineJoin = "round"; g.strokeStyle = H.pasto; g.lineWidth = 7; g.beginPath(); let ant = null; for (const q of D) { if (ant && Math.hypot(ant.x - q.x, ant.y - q.y) < 14) g.lineTo(q.x, q.y - CARA - 5.4); else g.moveTo(q.x, q.y - CARA - 5.4); ant = q; } g.stroke();
    for (const q of D) if (azarMano(q.s, 8, 61) < 0.1) florcita(g, q.x, q.y - CARA - 7, q.s);
  }
  /* Lo que crece o cuelga en la pared de cada sala. */
  function pared(g, id, x, y, a, s) {
    const m = y - CARA * 0.5;
    if (a < 0.12) { /* Repisa de hongos de palo. */ for (let q = 0; q < 3; q++) { const xx = x - 7 + q * 7, yy = m + 6 - q * 6; pieza(g, gg => poli(gg, [[xx - 7, yy], [xx - 5, yy - 5], [xx, yy - 7], [xx + 5, yy - 5], [xx + 7, yy], [xx, yy + 2]], s + q, 0.3), { c: ["#ff9f5a", "#ff7f7a", "#ffc65a"][s % 3], sombra: ["#d9713a", "#d9536a", "#dd973a"][s % 3], dy: 2, w: 1.6 }); } return; }
    if (a < 0.2) { /* Un ojo que se asoma desde un hoyito. */ ovalo(g, x, m, 9, 7.6, s, 0.06, 10); g.fillStyle = "#2a1024"; g.fill(); trazo(g, 1.8); g.fillStyle = "#ffe89a"; for (const e of [-3, 3]) { g.beginPath(); g.ellipse(x + e, m, 1.9, 2.6, 0, 0, TAU); g.fill(); } g.fillStyle = TINTA; for (const e of [-2.6, 3.4]) { g.beginPath(); g.arc(x + e, m + 0.3, 1, 0, TAU); g.fill(); } return; }
    const V = {
      control: () => a < 0.5 && hojaPegada(g, x, m, s), lab: () => a < 0.7 && (a < 0.45 ? setaPared(g, x, y - 5, s) : enredadera(g, x, y, s)), torre: () => a < 0.6 && goteo(g, x, y, s), ascensor: () => a < 0.5 && hueso(g, x, m, s),
      enfermeria: () => a < 0.55 && toalla(g, x, m, s), comedor: () => a < 0.75 && (a < 0.5 ? cuchara(g, x, m, s) : ajos(g, x, y, s)), generador: () => a < 0.6 && cristal(g, x, y - 4, s), bodega: () => a < 0.55 && mazorca(g, x, y, s), panol: () => a < 0.5 && ajos(g, x, y, s),
      taller: () => a < 0.5 && hojaPegada(g, x, m, s), subestacion: () => a < 0.7 && cristal(g, x, y - 4, s), galeria: () => a < 0.6 && (a < 0.4 ? hueso(g, x, m, s) : cristal(g, x, y - 4, s))
    };
    if (V[id]) V[id](); else if (a < 0.34) enredadera(g, x, y, s); else if (a < 0.42) setaPared(g, x, y - 5, s);
  }

  /* ---------- los suelos ---------- */
  function piso(g, tipo, k, x0, y0, x1, y1) {
    const [base, osc, cla] = PISOS[tipo] || PISOS.tierra, s = M.salas[k], tin = c => mezcla(c, s.luz || "#ffffff", 0.1);
    const B = tin(base), O = tin(osc), C = tin(cla);
    g.fillStyle = B; g.fillRect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40);
    const i0 = Math.max(s.x - 1, Math.floor(x0 / T) - 1), i1 = Math.min(s.x + s.w + 1, Math.ceil(x1 / T) + 1), j0 = Math.max(s.y - 1, Math.floor(y0 / T) - 1), j1 = Math.min(s.y + s.h + 1, Math.ceil(y1 / T) + 1);
    if (tipo === "tablas") {
      /* Tablones de distinto largo, chuecos, con vetas y clavos. */
      for (let j = j0; j < j1; j++) {
        const y = j * T; let x = (s.x - 2) * T + azarMano(j, k, 3) * 60, n = 0;
        while (x < (s.x + s.w + 1) * T) {
          const w = 74 + azarMano(j, n, 4) * 78, z = azarMano(j, n, 5), q = j * 31 + n;
          if (x + w > x0 - 10 && x < x1 + 10) {
            poli(g, [[x + 1, y + 1], [x + w - 1, y + 1.4], [x + w - 1.2, y + T - 1], [x + 1.4, y + T - 1.4]], q, 0.7); g.fillStyle = z < 0.3 ? O : z > 0.72 ? C : B; g.fill(); trazo(g, 1.7, tono(O, -0.42));
            g.save(); g.lineCap = "round"; g.strokeStyle = tono(O, -0.18); g.lineWidth = 1.2; g.globalAlpha = 0.65;
            for (let v = 0; v < 3; v++) { const vy = y + 7 + v * 8.6, vx = x + 8 + azarMano(q, v) * w * 0.3, l = w * (0.3 + azarMano(q, v, 2) * 0.32); g.beginPath(); g.moveTo(vx, vy); g.quadraticCurveTo(vx + l / 2, vy + (azarMano(q, v, 3) - 0.5) * 6, vx + l, vy + 1); g.stroke(); }
            if (z > 0.55 && z < 0.8) { g.beginPath(); g.ellipse(x + w * 0.62, y + T * 0.5, 6, 3.4, 0.1, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(x + w * 0.62, y + T * 0.5, 2.6, 1.4, 0.1, 0, TAU); g.stroke(); }
            g.restore(); g.fillStyle = tono(O, -0.5); for (const cx of [x + 6, x + w - 7]) { g.beginPath(); g.arc(cx, y + 7, 1.5, 0, TAU); g.arc(cx, y + T - 7, 1.5, 0, TAU); g.fill(); }
          }
          x += w; n++;
        }
      }
      return;
    }
    if (tipo === "piedra") {
      /* Laja: piedras irregulares con musgo entre medio. */
      g.fillStyle = tono(O, -0.34); g.fillRect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40);
      for (let j = j0 * 1; j < j1; j++) for (let i = i0; i < i1; i++) {
        const q = i * 17 + j * 29, x = (i + 0.5 + (j % 2) * 0.5) * T + (azarMano(q, 1) - 0.5) * 7, y = (j + 0.5) * T + (azarMano(q, 2) - 0.5) * 6, z = azarMano(q, 3);
        const w = 14.6 + azarMano(q, 4) * 2.4, h = 13.8 + azarMano(q, 5) * 2;
        pieza(g, gg => poli(gg, [[x - w, y - h * 0.4], [x - w * 0.5, y - h], [x + w * 0.6, y - h * 0.95], [x + w, y - h * 0.2], [x + w * 0.8, y + h * 0.8], [x - w * 0.2, y + h], [x - w * 0.9, y + h * 0.6]], q, 1.1), { c: z < 0.3 ? O : z > 0.7 ? C : B, sombra: tono(z < 0.3 ? O : B, -0.16), dx: 2.4, dy: 3, w: 0 });
        if (z > 0.86) { g.beginPath(); g.moveTo(x - 6, y - 4); g.lineTo(x, y + 1); g.lineTo(x - 2, y + 7); trazo(g, 1.2, tono(O, -0.3)); }
        if (z < 0.16) { g.fillStyle = H.pasto2; ovalo(g, x + w, y + h * 0.7, 6, 3.6, q, 0.2, 8); g.fill(); g.fillStyle = H.pasto; ovalo(g, x + w - 1, y + h * 0.7 - 1.4, 3.4, 1.8, q, 0.2, 7); g.fill(); }
      }
      return;
    }
    /* Tierra, musgo y barro: manchas a brocha y luego sus detalles. */
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const a = azarMano(i, j, 91); if (a > 0.5) continue; ovalo(g, (i + azarMano(i, j, 92)) * T, (j + azarMano(i, j, 93)) * T, 14 + a * 44, 8 + a * 22, i * 5 + j * 3, 0.16, 10); g.fillStyle = a < 0.25 ? O : C; g.globalAlpha = 0.6; g.fill(); g.globalAlpha = 1; }
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const a = azarMano(i, j, 95), x = (i + 0.15 + azarMano(i, j, 96) * 0.7) * T, y = (j + 0.15 + azarMano(i, j, 97) * 0.7) * T, q = i * 11 + j * 23;
      if (tipo === "musgo") { if (a < 0.5) mata(g, x, y, 4 + a * 7, tono(O, -0.24), a < 0.2 ? C : null, q); else if (a < 0.6 && libre(i, j)) trebol(g, x, y, q); else if (a < 0.66 && libre(i, j)) florcita(g, x, y, q); }
      else if (tipo === "barro") { if (a < 0.1 && libre(i, j)) charco(g, x, y, 13 + a * 70, q, "#7d4a3c", "#e0a98a"); else if (a < 0.3) { g.beginPath(); g.moveTo(x - 5, y); g.quadraticCurveTo(x, y + 3, x + 6, y - 1); trazo(g, 1.5, tono(O, -0.25)); } else if (a < 0.42 && libre(i, j)) { g.fillStyle = tono(O, -0.2); for (const [ax, ay] of [[0, 0], [7, -5]]) { ovalo(g, x + ax, y + ay, 3, 4, q, 0.1, 8); g.fill(); } } }
      else { if (a < 0.16) grieta(g, x, y, q, tono(O, -0.26)); else if (a < 0.4) { g.fillStyle = tono(O, -0.16); for (let n = 0; n < 3; n++) { ovalo(g, x + n * 5 - 5, y + (azarMano(q, n) - 0.5) * 8, 1.7, 1.3, n, 0.1, 6); g.fill(); } } else if (a < 0.47 && libre(i, j)) hojaSuelta(g, x, y, q); else if (a < 0.52 && libre(i, j)) piedrita(g, x, y, q); }
    }
  }
  function pasillo(g, x0, y0, x1, y1) {
    g.fillStyle = H.camino; g.fillRect(x0 - 20, y0 - 20, x1 - x0 + 40, y1 - y0 + 40);
    const i0 = Math.floor(x0 / T) - 1, i1 = Math.ceil(x1 / T) + 1, j0 = Math.floor(y0 / T) - 1, j1 = Math.ceil(y1 / T) + 1;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) {
      const c = celda(i, j); if (c !== "," && c !== "D") continue;
      const a = azarMano(i, j, 81), x = (i + 0.2 + azarMano(i, j, 82) * 0.6) * T, y = (j + 0.2 + azarMano(i, j, 83) * 0.6) * T, q = i * 19 + j * 5;
      ovalo(g, x, y, 12 + a * 12, 7 + a * 6, q, 0.15, 9); g.fillStyle = a < 0.5 ? H.camino2 : H.camino3; g.globalAlpha = 0.7; g.fill(); g.globalAlpha = 1;
      if (a < 0.42) pieza(g, gg => poli(gg, [[x - 11, y - 2], [x - 5, y - 7], [x + 6, y - 6], [x + 11, y], [x + 5, y + 6], [x - 7, y + 5]], q, 0.7), { c: "#e6cba4", sombra: "#c29c70", dx: 1.6, dy: 2.4, w: 1.6 });
      else if (a < 0.56) { g.fillStyle = tono(H.camino2, -0.2); for (const [ax, ay] of [[0, 0], [8, -4], [15, 1]]) { ovalo(g, x + ax - 6, y + ay, 2.2, 3.1, q, 0.1, 7); g.fill(); } }
      else if (a < 0.66) mata(g, x, y, 7, H.pasto3, H.pasto, q); else if (a < 0.74) hojaSuelta(g, x, y, q);
      if (c === "D") { /* Donde puede haber un derrumbe: puntales y tierra suelta. */ g.fillStyle = "rgba(90,40,50,.3)"; for (let n = 0; n < 5; n++) { ovalo(g, (i + azarMano(q, n)) * T, (j + azarMano(q, n, 2)) * T, 4 + n, 2.6 + n * 0.5, n, 0.16, 7); g.fill(); } }
    }
  }
  /* El nombre, escrito con tiza en el suelo. */
  function letrero(g, s) {
    const cx = (s.x + s.w / 2) * T, cy = (s.y + s.h - 0.95) * T, [, osc] = PISOS[s.piso] || PISOS.tierra;
    g.save(); g.translate(cx, cy); g.rotate((azarMano(s.x, s.y) - 0.5) * 0.05); g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${s.w < 9 ? 14 : 17}px ${TP_LETRA}`;
    g.lineJoin = "round"; g.lineWidth = 5; g.strokeStyle = alfa(tono(osc, -0.5), 0.5); g.strokeText(s.n, 0, 1); g.fillStyle = "rgba(255,247,226,0.94)"; g.fillText(s.n, 0, 0); g.restore();
  }

  /* ---------- un trozo entero ---------- */
  function* pinta(g, x0, y0, x1, y1, encima) {
    tierra(g, x0, y0, x1, y1); yield;
    caras(g); yield;
    enLaPared(g, x0, y0, x1, y1); yield;
    /* Desde aquí, adentro del suelo. */
    g.save(); g.clip(F);
    pasillo(g, x0, y0, x1, y1);
    for (let k = 0; k < M.salas.length; k++) {
      const s = M.salas[k]; if ((s.x + s.w + 1) * T < x0 || (s.x - 1) * T > x1 || (s.y + s.h + 1) * T < y0 || (s.y - 1) * T > y1) continue;
      g.save(); g.clip(orilla[k]); piso(g, s.piso, k, x0, y0, x1, y1); g.restore();
      g.lineJoin = "round"; g.strokeStyle = alfa(tono((PISOS[s.piso] || PISOS.tierra)[1], -0.35), 0.75); g.lineWidth = 2.4; g.stroke(orilla[k]); yield;
    }
    for (const s of M.salas) if ((s.x + s.w) * T > x0 && s.x * T < x1 && (s.y + s.h) * T > y0 - 30 && (s.y + s.h - 2) * T < y1) letrero(g, s);
    if (encima) encima(g, x0, y0, x1, y1);
    yield;
    /* La sombra que bota la pared: lo que no cubre la misma forma corrida. */
    g.fillStyle = "rgba(66,16,84,0.32)"; g.beginPath();
    const p = new Path2D(); p.rect(-200, -200, M.w * T + 400, M.h * T + 400); p.addPath(F, new DOMMatrix([1, 0, 0, 1, 9, 15])); g.fill(p, "evenodd");
    const p2 = new Path2D(); p2.rect(-200, -200, M.w * T + 400, M.h * T + 400); p2.addPath(F, new DOMMatrix([1, 0, 0, 1, 3, 6])); g.fill(p2, "evenodd");
    g.restore();
    /* La línea donde la pared toca el suelo y el pasto que asoma por los otros bordes. */
    g.strokeStyle = TINTA; g.lineWidth = 2.6; g.lineJoin = "round"; g.stroke(F);
    for (const q of sures) if (q.x > x0 - 20 && q.x < x1 + 20 && q.y > y0 - 20 && q.y < y1 + 20) {
      const l = 7 + azarMano(q.s, 2, 5) * 9; g.beginPath(); g.moveTo(q.x - 7, q.y + 5); g.quadraticCurveTo(q.x - 5, q.y - l * 0.4, q.x - 3 + azarMano(q.s, 3) * 5, q.y - l); g.quadraticCurveTo(q.x + 3, q.y - l * 0.3, q.x + 7, q.y + 5); g.fillStyle = q.s % 2 ? H.pasto : H.pasto2; g.fill(); trazo(g, 1.6);
    }
    g.strokeStyle = H.pasto2; g.lineWidth = 9; g.beginPath(); let a = null; for (const q of sures) { if (q.x < x0 - 40 || q.x > x1 + 40 || q.y < y0 - 40 || q.y > y1 + 40) { a = null; continue; } if (a && Math.hypot(a.x - q.x, a.y - q.y) < 14) g.lineTo(q.x, q.y + 6.6); else g.moveTo(q.x, q.y + 6.6); a = q; } g.stroke();
    for (const q of sures) if (azarMano(q.s, 9, 62) < 0.09 && q.x > x0 - 20 && q.x < x1 + 20 && q.y > y0 - 30 && q.y < y1 + 20) florcita(g, q.x, q.y + 4, q.s);
    for (const q of costados) if (q.s % 3 === 0 && q.x > x0 - 20 && q.x < x1 + 20 && q.y > y0 - 20 && q.y < y1 + 20) { g.beginPath(); g.moveTo(q.x + q.e * 5, q.y - 5); g.quadraticCurveTo(q.x - q.e * 2, q.y - 3, q.x - q.e * (5 + azarMano(q.s, 1) * 5), q.y + 3 + azarMano(q.s, 2) * 3); g.quadraticCurveTo(q.x, q.y + 4, q.x + q.e * 5, q.y + 5); g.fillStyle = q.s % 2 ? H.pasto : H.pasto2; g.fill(); trazo(g, 1.5); }
  }
  return { F, contornos, pinta, libre, suelo, celda, CARA };
}

/* ============================================================
   Los dibujitos sueltos.
   ============================================================ */
function hueso(g, x, y, s) { g.save(); g.translate(x, y); g.rotate(azarMano(s, 1) * 2 - 1); pieza(g, gg => poli(gg, [[-9, -2], [-13, -5], [-14, 0], [-13, 5], [-9, 2], [9, 2], [13, 5], [14, 0], [13, -5], [9, -2]], s, 0.3), { c: H.hueso, sombra: "#cfae9a", dx: 1, dy: 2, w: 1.7 }); g.restore(); }
function gema(g, x, y, s) { const c = ["#ff7fb6", "#7fe0d0", "#ffd45e", "#9a8cff"][s % 4]; g.save(); g.translate(x, y); g.rotate(azarMano(s, 2) - 0.5); pieza(g, gg => { gg.beginPath(); gg.moveTo(-7, -3); gg.lineTo(-3, -8); gg.lineTo(4, -8); gg.lineTo(8, -3); gg.lineTo(0, 8); gg.closePath(); }, { c, sombra: tono(c, -0.3), dx: 3, w: 1.7, dentro: gg => { gg.beginPath(); gg.moveTo(-7, -3); gg.lineTo(8, -3); gg.moveTo(-2, -3); gg.lineTo(0, 8); gg.lineTo(3, -3); trazo(gg, 1, tono(c, -0.4)); gg.fillStyle = "rgba(255,255,255,.7)"; gg.fillRect(-4, -6.6, 4, 2); } }); g.restore(); }
function fosil(g, x, y, s) { pieza(g, gg => ovalo(gg, x, y, 11, 10, s, 0.06, 11), { c: "#c79aa0", sombra: "#9a6b7a", dx: 2, dy: 2, w: 1.8, dentro: gg => { gg.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.5, r = 9 - i * 0.34; gg.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } trazo(gg, 1.4, "#7a4c62"); } }); }
function galeriaDeGusano(g, x, y, s) { const l = () => { g.beginPath(); g.moveTo(x - 16, y + 3); g.bezierCurveTo(x - 8, y - 12, x + 2, y + 12, x + 15, y - 4); }; l(); trazo(g, 11, "#331730"); l(); trazo(g, 7.4, "#5f3353"); g.save(); g.translate(x + 8, y + 1); const q = () => { g.beginPath(); g.moveTo(-9, 1); g.quadraticCurveTo(-3, 5, 5, -4); }; q(); trazo(g, 6.4); q(); trazo(g, 3.8, "#ff9fae"); g.fillStyle = TINTA; g.beginPath(); g.arc(5, -5, 0.9, 0, TAU); g.fill(); g.restore(); }
function raicilla(g, x, y, s) { const e = azarMano(s, 3) < 0.5 ? -1 : 1, l = () => { g.beginPath(); g.moveTo(x - 20 * e, y - 8); g.quadraticCurveTo(x - 4 * e, y - 10, x + 4 * e, y + 2); g.quadraticCurveTo(x + 8 * e, y + 10, x + 20 * e, y + 9); g.moveTo(x, y - 4); g.quadraticCurveTo(x + 10 * e, y - 8, x + 15 * e, y - 5); }; l(); trazo(g, 5); l(); trazo(g, 2.6, "#8a5a62"); }
function bulbo(g, x, y, s) { pieza(g, gg => poli(gg, [[x, y - 11], [x + 5, y - 5], [x + 8, y + 2], [x + 3, y + 8], [x - 3, y + 8], [x - 8, y + 2], [x - 5, y - 5]], s, 0.4), { c: "#e7a7c4", sombra: "#b56a96", dx: 2.4, dy: 1.4, w: 1.7, dentro: gg => { gg.beginPath(); gg.moveTo(x, y - 9); gg.quadraticCurveTo(x - 5, y, x - 1, y + 8); gg.moveTo(x, y - 9); gg.quadraticCurveTo(x + 4, y, x + 1, y + 8); trazo(gg, 1, "#b56a96"); } }); g.beginPath(); for (const d of [-3, 0, 3]) { g.moveTo(x + d * 0.5, y + 8); g.lineTo(x + d, y + 13); } trazo(g, 1.4); }
export function florcita(g, x, y, s) { const c = ["#fff6e6", "#ffb3d1", "#ffe27a", "#c9b3ff"][s % 4]; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + s; g.beginPath(); g.ellipse(x + Math.cos(a) * 3, y + Math.sin(a) * 2.6, 2.5, 2.1, a, 0, TAU); g.fillStyle = TINTA; g.lineWidth = 2; g.strokeStyle = TINTA; g.stroke(); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + s; g.beginPath(); g.ellipse(x + Math.cos(a) * 3, y + Math.sin(a) * 2.6, 2.5, 2.1, a, 0, TAU); g.fillStyle = c; g.fill(); } g.fillStyle = "#ffb13d"; g.beginPath(); g.arc(x, y, 1.7, 0, TAU); g.fill(); }
export function mata(g, x, y, l, col, cla, s) { g.lineCap = "round"; for (const [d, k] of [[-0.55, 0.8], [0, 1.1], [0.5, 0.85]]) { g.beginPath(); g.moveTo(x + d * 4, y); g.quadraticCurveTo(x + d * 6, y - l * 0.6 * k, x + d * 11 + (azarMano(s, d * 10 | 0) - 0.5) * 3, y - l * k); g.lineWidth = 2.6; g.strokeStyle = d === 0 && cla ? cla : col; g.stroke(); } }
function trebol(g, x, y, s) { g.beginPath(); g.moveTo(x, y + 6); g.quadraticCurveTo(x + 1, y + 3, x, y); trazo(g, 1.6, H.pasto3); for (const a of [-2.6, -1.57, -0.5]) { ovalo(g, x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.2, 3.1, 2.7, s, 0.06, 8); g.fillStyle = "#c4ec86"; g.fill(); trazo(g, 1.1, H.pasto3); } }
export function hojaSuelta(g, x, y, s) { const c = ["#f29a3f", "#e2683c", "#f4c64a", "#9ccc50"][s % 4]; g.save(); g.translate(x, y); g.rotate(azarMano(s, 4) * TAU); pieza(g, gg => { gg.beginPath(); gg.moveTo(-9, 0); gg.quadraticCurveTo(-2, -7, 9, 0); gg.quadraticCurveTo(-2, 6, -9, 0); }, { c, sombra: tono(c, -0.24), dy: -2, w: 1.5, dentro: gg => { gg.beginPath(); gg.moveTo(-9, 0); gg.lineTo(7, 0); trazo(gg, 1, tono(c, -0.45)); } }); g.restore(); }
function piedrita(g, x, y, s) { pieza(g, gg => ovalo(gg, x, y, 6, 4.4, s, 0.14, 8), { c: "#cdbfae", sombra: "#9d8b88", dx: 1.6, dy: 1.8, w: 1.5 }); }
function charco(g, x, y, r, s, c, br) { pieza(g, gg => ovalo(gg, x, y, r, r * 0.52, s, 0.1, 11), { c, sombra: tono(c, -0.3), dx: 0, dy: -3, w: 1.7, dentro: gg => { gg.beginPath(); gg.ellipse(x - r * 0.2, y - r * 0.1, r * 0.5, r * 0.16, 0, 3.4, 5.4); trazo(gg, 2, br); } }); }
function grieta(g, x, y, s, c) { g.beginPath(); g.moveTo(x - 9, y - 3); g.lineTo(x - 3, y); g.lineTo(x + 1, y - 4); g.lineTo(x + 8, y + 1); g.moveTo(x - 3, y); g.lineTo(x - 1, y + 6); trazo(g, 1.4, c); }
function enredadera(g, x, y, s) { const l = () => { g.beginPath(); g.moveTo(x, y - CARA - 2); g.bezierCurveTo(x + 7, y - CARA + 10, x - 7, y - CARA + 18, x + 2, y - 7); }; l(); trazo(g, 4.4); l(); trazo(g, 2.2, "#63a83e"); for (const [f, e] of [[0.25, 1], [0.5, -1], [0.75, 1]]) { const yy = y - CARA + f * (CARA - 6); pieza(g, gg => { gg.beginPath(); gg.moveTo(x, yy); gg.quadraticCurveTo(x + e * 4, yy - 6, x + e * 10, yy - 1); gg.quadraticCurveTo(x + e * 5, yy + 4, x, yy); }, { c: H.pasto, w: 1.4 }); } }
function setaPared(g, x, y, s) { for (const [d, h, r] of [[-6, 9, 5], [4, 14, 7]]) { const c = ["#ff6f7f", "#7fb8ff", "#ffb14d", "#c58bff"][(s + d + 9) % 4 | 0] || "#ff6f7f"; g.beginPath(); g.moveTo(x + d, y + 5); g.lineTo(x + d, y - h + 4); trazo(g, 5.6); g.beginPath(); g.moveTo(x + d, y + 5); g.lineTo(x + d, y - h + 4); trazo(g, 2.8, H.crema); pieza(g, gg => poli(gg, [[x + d - r, y - h + 5], [x + d - r * 0.7, y - h - 1], [x + d, y - h - r * 0.7], [x + d + r * 0.7, y - h - 1], [x + d + r, y - h + 5]], s, 0.3), { c, sombra: tono(c, -0.28), dx: 2, dy: 1.6, w: 1.6 }); } }
function goteo(g, x, y, s) { g.fillStyle = H.agua; g.globalAlpha = 0.75; g.beginPath(); g.moveTo(x - 4, y - CARA + 4); g.quadraticCurveTo(x - 2, y - 14, x - 5, y - 3); g.lineTo(x + 4, y - 3); g.quadraticCurveTo(x + 2, y - 16, x + 3, y - CARA + 4); g.fill(); g.globalAlpha = 1; g.beginPath(); g.moveTo(x - 0.6, y - CARA + 8); g.lineTo(x - 1, y - 8); trazo(g, 1.4, "#d9f7ff"); }
function cristal(g, x, y, s) { const c = ["#8ff0dc", "#c7a5ff", "#ffe27a"][s % 3]; g.save(); g.globalAlpha = 0.28; g.fillStyle = c; ovalo(g, x, y - 9, 17, 14, s, 0.08, 10); g.fill(); g.restore(); for (const [d, h, r] of [[-6, 11, -0.35], [6, 13, 0.3], [0, 19, 0]]) { g.save(); g.translate(x + d * 0.7, y + 3); g.rotate(r); pieza(g, gg => { gg.beginPath(); gg.moveTo(-4, 0); gg.lineTo(-4, -h + 5); gg.lineTo(0, -h); gg.lineTo(4, -h + 5); gg.lineTo(4, 0); gg.closePath(); }, { c, sombra: tono(c, -0.26), dx: 3, w: 1.6 }); g.restore(); } }
function hojaPegada(g, x, y, s) { pieza(g, gg => poli(gg, [[x - 9, y - 8], [x + 8, y - 9], [x + 9, y + 7], [x - 8, y + 8]], s, 0.5), { c: H.crema, sombra: "#e3c9a2", dx: 1.4, dy: 1.4, w: 1.6, dentro: gg => { gg.beginPath(); if (s % 2) { for (const d of [-4, 0, 4]) { gg.moveTo(x - 5, y + d); gg.lineTo(x + 5 - (d === 4 ? 4 : 0), y + d - 0.5); } trazo(gg, 1.3, "#b0805f"); } else { gg.moveTo(x - 4, y + 4); gg.lineTo(x + 4, y - 4); gg.moveTo(x + 4, y + 4); gg.lineTo(x - 4, y - 4); trazo(gg, 2, "#ff5f7e"); } } }); g.fillStyle = "#ff5f7e"; g.beginPath(); g.arc(x, y - 8, 2, 0, TAU); g.fill(); trazo(g, 1); }
function toalla(g, x, y, s) { const c = ["#ffb3c7", "#a5e6df", "#ffe08a"][s % 3]; g.beginPath(); g.moveTo(x - 11, y - 10); g.lineTo(x + 11, y - 10); trazo(g, 4.4); g.beginPath(); g.moveTo(x - 11, y - 10); g.lineTo(x + 11, y - 10); trazo(g, 2, H.maderaCla); pieza(g, gg => poli(gg, [[x - 7, y - 10], [x + 7, y - 10], [x + 7.4, y + 8], [x, y + 9.4], [x - 7.4, y + 8]], s, 0.4), { c, sombra: tono(c, -0.2), dx: 2.4, w: 1.6, dentro: gg => { gg.fillStyle = "rgba(255,255,255,.7)"; gg.fillRect(x - 9, y + 2, 18, 2.4); } }); }
function cuchara(g, x, y, s) { g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x, y + 3); trazo(g, 4.6); g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x, y + 3); trazo(g, 2.2, H.maderaCla); pieza(g, gg => ovalo(gg, x, y + 6, 4.4, 5.6, s, 0.05, 9), { c: H.maderaCla, sombra: H.madera, dx: 1.6, dy: 1.6, w: 1.7 }); }
function ajos(g, x, y, s) { const t = y - CARA + 2; g.beginPath(); g.moveTo(x, t); g.lineTo(x, t + 24); trazo(g, 2.4, H.maderaOsc); for (let i = 0; i < 4; i++) { const yy = t + 7 + i * 5.6, e = i % 2 ? 3 : -3, c = s % 2 ? "#ff6a5f" : H.crema; pieza(g, gg => ovalo(gg, x + e, yy, 4, 3.8, s + i, 0.08, 8), { c, sombra: tono(c, -0.22), dx: 1.2, dy: 1.2, w: 1.4 }); } }
function mazorca(g, x, y, s) { const t = y - CARA + 4; for (const e of [-5, 5]) { g.save(); g.translate(x + e, t); g.rotate(e * 0.03); pieza(g, gg => poli(gg, [[-4, 2], [4, 2], [4.4, 14], [0, 22], [-4.4, 14]], s + e, 0.3), { c: "#ffd24f", sombra: "#dd9c2e", dx: 2, w: 1.6, dentro: gg => { gg.beginPath(); for (let i = 0; i < 6; i++) { gg.moveTo(-5, 4 + i * 3.4); gg.lineTo(5, 4 + i * 3.4); } for (const d of [-1.6, 1.6]) { gg.moveTo(d, 2); gg.lineTo(d, 20); } trazo(gg, 0.8, "#c98624"); } }); pieza(g, gg => { gg.beginPath(); gg.moveTo(-5, -2); gg.quadraticCurveTo(-8, 8, -4, 12); gg.quadraticCurveTo(-3, 5, 0, 1); gg.quadraticCurveTo(3, 5, 4, 12); gg.quadraticCurveTo(8, 8, 5, -2); gg.closePath(); }, { c: "#a5d860", w: 1.4 }); g.restore(); } }
