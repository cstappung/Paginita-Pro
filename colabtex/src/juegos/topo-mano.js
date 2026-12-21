/* ============================================================
   El Topo — el trazo «a mano» de la caricatura (diciembre 2026).

   Todo lo que se dibuja en el juego pasa por aquí para que no se vea
   «hecho en computador»: los contornos tiemblan un poco (cada forma se
   arma con puntos movidos al azar y se une con curvas), la tinta es
   morada oscura y de grosor irregular, y las sombras son manchas planas
   pintadas encima (no degradados perfectos).

   El azar es con semilla: la misma forma con la misma semilla sale igual.
   Los personajes cambian la semilla en cada cuadro del atlas, y por eso
   sus contornos «hierven» como en un dibujo animado hecho a mano.

   Puro: solo recibe un contexto 2D; sin DOM. Lo usan topo-personajes.js
   y topo-escenario.js.
   ============================================================ */
export const TINTA = "#2a1736";
const VUELTA = Math.PI * 2;

/* ---------- números y colores que usan todos los dibujos del Topo ---------- */
export const TAU = VUELTA;
export const lerp = (a, b, k) => a + (b - a) * k;
export const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const suave = k => { k = lim(k); return k * k * (3 - 2 * k); };
/* Llega, se pasa y vuelve: para lo que cae o aparece. */
export const rebota = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(2, -9 * k) * Math.cos(k * TAU * 1.35);
const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgbHex = c => "#" + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
export function mezcla(a, b, k) { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A.map((v, i) => v + (B[i] - v) * k)); }
/* k > 0 aclara hacia crema; k < 0 oscurece hacia un morado (sombra de caricatura, no gris). */
export const tono = (h, k) => k >= 0 ? mezcla(h, "#fff4dc", k) : mezcla(h, "#3a1450", -k);
export const alfa = (h, a) => { const c = hexRgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };

/* ---------- una pieza de celuloide ----------
   `traza(g)` arma el camino. Relleno, sombra plana en media luna (la forma
   corrida `dx`, `dy`), brillo, lo que va pintado `dentro` y la tinta, un
   poco más gruesa abajo a la derecha (como un pincel). */
export function pieza(g, traza, o) {
  traza(g); g.fillStyle = o.c; g.fill();
  if (o.sombra || o.luz || o.dentro) {
    g.save(); g.clip();
    if (o.sombra) {
      g.fillStyle = o.sombra; g.fillRect(-9e3, -9e3, 18e3, 18e3);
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
/* Pasa la tinta por el camino que ya está armado. */
export const trazo = (g, w = 1.4, col = TINTA) => { g.lineJoin = g.lineCap = "round"; g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
/* Un cordón: la línea `l()` en tinta gruesa y encima en su color. */
export function cordon(g, l, w, col, borde = 3) { l(); trazo(g, w + borde); l(); trazo(g, w, col); }

/* Un número entre 0 y 1 a partir de enteros (siempre el mismo para los mismos). */
export function azarMano(a, b = 0, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/* Une los puntos con curvas que pasan por los puntos medios: un contorno
   blando, sin esquinas de polígono. `pts` = [[x, y], …]. */
export function curva(g, pts, cerrado = true) {
  const n = pts.length;
  if (n < 2) return;
  if (!cerrado) {
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    g.lineTo(pts[n - 1][0], pts[n - 1][1]);
    return;
  }
  const m = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  const a = m(n - 1);
  g.moveTo(a[0], a[1]);
  for (let i = 0; i < n; i++) { const b = m(i); g.quadraticCurveTo(pts[i][0], pts[i][1], b[0], b[1]); }
  g.closePath();
}

/* Mueve cada punto un poco al azar. `t` = cuánto, en px. */
export function tiembla(pts, s, t) {
  return pts.map(([x, y], i) => [x + (azarMano(s, i, 1) - 0.5) * 2 * t, y + (azarMano(s, i, 2) - 0.5) * 2 * t]);
}

/* Un óvalo dibujado a mano (camino abierto en `g`, sin pintar). */
export function ovalo(g, cx, cy, rx, ry, s = 0, t = 0.05, n = 12, giro = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = giro + i / n * VUELTA, k = 1 + (azarMano(s, i, 7) - 0.5) * 2 * t;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  g.beginPath(); curva(g, pts, true);
}

/* Un rectángulo redondeado dibujado a mano. */
export function caja(g, x, y, w, h, r = 4, s = 0, t = 0.9) {
  r = Math.max(0.5, Math.min(r, w / 2, h / 2));
  const pts = [];
  const lado = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); };
  const nx = Math.max(2, Math.round(w / 14)), ny = Math.max(2, Math.round(h / 14));
  /* Las esquinas: un punto en la curva (para que no quede en punta). */
  const m = Math.max(1, Math.round(r / 7));
  const esq = (cx, cy, a) => { for (let k = 1; k <= m; k++) { const b = a - Math.PI / 4 + Math.PI / 2 * k / (m + 1); pts.push([cx + Math.cos(b) * r, cy + Math.sin(b) * r]); } };
  lado(x + r, y, x + w - r, y, nx); esq(x + w - r, y + r, -Math.PI / 4);
  lado(x + w, y + r, x + w, y + h - r, ny); esq(x + w - r, y + h - r, Math.PI / 4);
  lado(x + w - r, y + h, x + r, y + h, nx); esq(x + r, y + h - r, Math.PI * 3 / 4);
  lado(x, y + h - r, x, y + r, ny); esq(x + r, y + r, -Math.PI * 3 / 4);
  g.beginPath(); curva(g, tiembla(pts, s, t), true);
}

/* Un polígono a mano: los puntos tiemblan y se unen con curvas suaves. */
export function poli(g, pts, s = 0, t = 0.8, cerrado = true) {
  const mas = [];
  /* Se agregan puntos intermedios en los lados largos, para que tiemblen. */
  for (let i = 0; i < pts.length - (cerrado ? 0 : 1); i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(d / 16));
    for (let k = 0; k < n; k++) mas.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  if (!cerrado) mas.push(pts[pts.length - 1]);
  g.beginPath(); curva(g, tiembla(mas, s, t), cerrado);
}

/* Una línea a mano (una pincelada) de a a b, con una pequeña panza. */
export function linea(g, x0, y0, x1, y1, s = 0, panza = 0.06) {
  const d = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / (d || 1), ny = (x1 - x0) / (d || 1);
  const k = (azarMano(s, 3, 9) - 0.5) * 2 * panza * d;
  g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + nx * k, (y0 + y1) / 2 + ny * k, x1, y1);
}

/* La tinta: el contorno morado, un poco más grueso abajo (como un pincel
   que carga más tinta) y con las uniones redondas. */
export function tinta(g, w = 2, alfa = 1) {
  g.lineJoin = "round"; g.lineCap = "round";
  g.strokeStyle = alfa < 1 ? `rgba(42,23,54,${alfa})` : TINTA;
  g.lineWidth = w; g.stroke();
}

/* Pinta la forma que dejó armada `traza(g)`: relleno, una sombra plana
   (la misma forma corrida hacia `luz`, recortada adentro), un brillo y la
   tinta. Es el sombreado «de celuloide» de los dibujos animados. */
export function pinta(g, traza, { relleno, sombra = null, dx = 0, dy = 0, brillo = null, borde = 2, alfa = 1 } = {}) {
  traza(g);
  g.fillStyle = relleno; g.fill();
  if (sombra || brillo) {
    g.save(); g.clip();
    if (sombra) {
      /* Todo de sombra, y encima la forma corrida en su color: queda una media luna. */
      g.fillStyle = sombra; g.fillRect(-1e4, -1e4, 2e4, 2e4);
      g.translate(-dx, -dy); traza(g); g.fillStyle = relleno; g.fill(); g.translate(dx, dy);
    }
    if (brillo) { g.globalAlpha = 0.55; brillo(g); g.globalAlpha = 1; }
    g.restore();
    traza(g);
  }
  if (borde) tinta(g, borde, alfa);
}

/* Unas rayitas de achurado, como sombra hecha con lápiz. */
export function achura(g, x, y, w, h, s = 0, col = "rgba(42,23,54,0.22)", paso = 5) {
  g.strokeStyle = col; g.lineWidth = 1; g.lineCap = "round";
  g.beginPath();
  for (let d = 0; d < w + h; d += paso) {
    const j = (azarMano(s, d, 4) - 0.5) * 2;
    g.moveTo(x + Math.min(d, w) + j, y + Math.max(0, d - w));
    g.lineTo(x + Math.max(0, d - h), y + Math.min(d, h) + j);
  }
  g.stroke();
}

/* Grano de papel: un mosaico de manchitas que se pinta encima de lo
   horneado en «multiply» para que nada se vea liso de computador. */
let grano = null;
export function granoPapel(crea) {
  if (grano) return grano;
  const L = 96, c = crea(L, L), g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, L, L);
  for (let i = 0; i < 520; i++) {
    const x = azarMano(i, 1, 5) * L, y = azarMano(i, 2, 5) * L, r = 0.4 + azarMano(i, 3, 5) * 1.3;
    const v = 200 + Math.floor(azarMano(i, 4, 5) * 50);
    g.fillStyle = `rgb(${v},${v - 6},${v - 14})`; g.beginPath(); g.arc(x, y, r, 0, VUELTA); g.fill();
  }
  /* Fibras: pinceladas finas y largas. */
  g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = azarMano(i, 6, 5) * L, y = azarMano(i, 7, 5) * L, a = azarMano(i, 8, 5) * VUELTA, l = 6 + azarMano(i, 9, 5) * 14;
    g.strokeStyle = `rgba(150,130,110,${0.12 + azarMano(i, 10, 5) * 0.12})`; g.lineWidth = 0.7;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.4) * l / 2, y + Math.sin(a + 0.4) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  grano = c;
  return c;
}
