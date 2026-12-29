/* PRO TAPAGOL — el dibujo: la cancha, las tapas y la pelota.
 * Todo se pinta con código en capas que se guardan (la cancha una vez por
 * tamaño; cada tapa una vez por equipo), así que un cuadro son un puñado
 * de `drawImage`. No hay ninguna imagen que descargar. */
import { TP, TP_PALOS } from "./tapitas-motor.js";
import { pintaBandera } from "./tapitas-banderas.js";

const TAU = Math.PI * 2;
const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const tinte = (hex, k) => {        // k < 0 oscurece, k > 0 aclara
  const n = parseInt(hex.slice(1), 16), m = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
};

/* ---------- la cancha ---------- */
export function trazoCancha(g) {      // el borde del pasto, con sus esquinas cortadas
  const { L, W, ESQ: e } = TP;
  g.beginPath(); g.moveTo(e, 0); g.lineTo(L - e, 0); g.lineTo(L, e); g.lineTo(L, W - e); g.lineTo(L - e, W); g.lineTo(e, W); g.lineTo(0, W - e); g.lineTo(0, e); g.closePath();
}
function trazoArco(g, x, s, f = TP.FONDO + 8) {   // 8: lo que una tapa hunde la malla
  const a = TP.W / 2 - TP.ARCO / 2 - TP.PALO, b = TP.W / 2 + TP.ARCO / 2 + TP.PALO, r = 18;
  g.beginPath(); g.moveTo(x, a); g.lineTo(x - s * (f - r), a); g.quadraticCurveTo(x - s * f, a, x - s * f, a + r);
  g.lineTo(x - s * f, b - r); g.quadraticCurveTo(x - s * f, b, x - s * (f - r), b); g.lineTo(x, b); g.closePath();
}
/* Un azar propio: la cancha sale igual cada vez que se vuelve a pintar. */
const azar = z => () => (z = z * 16807 % 2147483647) / 2147483647;
/* La madera de la mesa: vetas a lo largo, nudos y un barniz con luz arriba. */
function madera(g, w, h, esc) {
  const az = azar(41), largo = w > h, L = largo ? w : h, A = largo ? h : w;
  g.save();
  if (!largo) { g.translate(w, 0); g.rotate(Math.PI / 2); }
  const m = g.createLinearGradient(0, 0, 0, A);
  m.addColorStop(0, "#8a5530"); m.addColorStop(0.5, "#6d3f22"); m.addColorStop(1, "#4c2913");
  g.fillStyle = m; g.fillRect(0, 0, L, A);
  for (let i = 0; i < 150; i++) {
    const y = az() * A, o = (az() - 0.5) * 9 * esc;
    g.strokeStyle = i % 3 ? "#2a1408" : "#c98a55"; g.globalAlpha = 0.05 + az() * 0.15; g.lineWidth = (0.6 + az() * 2.2) * esc;
    g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(L * 0.3, y + o, L * 0.6, y - o, L, y + o * 0.5); g.stroke();
  }
  g.restore(); g.globalAlpha = 1;
}
/* `T` lleva las unidades de la cancha a píxeles (ya con giro y márgenes). */
export function pintaCancha(w, h, T, esc, kits) {
  const c = lienzo(w, h), g = c.getContext("2d"), { L, W } = TP, r = 30 * esc, az = azar(9);
  g.beginPath(); g.roundRect(0, 0, w, h, r); g.clip();
  madera(g, w, h, esc);
  /* El canto de la mesa: luz arriba y a la izquierda, sombra al otro lado. */
  g.lineWidth = 7 * esc;
  let b = g.createLinearGradient(0, 0, w, h);
  b.addColorStop(0, "#ffdcae99"); b.addColorStop(0.45, "#ffdcae10"); b.addColorStop(0.55, "#0000"); b.addColorStop(1, "#000a");
  g.strokeStyle = b; g.beginPath(); g.roundRect(3 * esc, 3 * esc, w - 6 * esc, h - 6 * esc, r * 0.9); g.stroke();
  g.setTransform(...T);
  /* La luz viene siempre de arriba a la izquierda de la pantalla: estos son
     esos dos ejes vistos desde la cancha. */
  const e2 = esc * esc, lx = (T[0] + T[1]) / e2 * esc, ly = (T[2] + T[3]) / e2 * esc;
  /* Los arcos, hundidos en la madera. */
  for (const [x, s, k] of [[0, 1, kits[0]], [L, -1, kits[1]]]) {
    trazoArco(g, x, s); g.fillStyle = "#0d1a12"; g.fill();
    g.save(); g.clip(); const d = g.createLinearGradient(x, 0, x - s * TP.FONDO, 0); d.addColorStop(0, tinte(k.a, -0.25)); d.addColorStop(1, tinte(k.a, -0.72)); g.globalAlpha = 0.75; g.fillStyle = d; g.fillRect(x - TP.FONDO, 0, TP.FONDO * 2, W); g.restore();
  }
  /* La baranda: un labio claro que rodea el pasto. */
  g.lineJoin = "round";
  g.save(); g.shadowColor = "#000b"; g.shadowBlur = 12 * esc; trazoCancha(g); g.lineWidth = 26; g.strokeStyle = "#5a321a"; g.stroke(); g.restore();
  b = g.createLinearGradient(L / 2 - lx * 420, W / 2 - ly * 420, L / 2 + lx * 420, W / 2 + ly * 420);
  b.addColorStop(0, "#d79a62"); b.addColorStop(0.5, "#a4693a"); b.addColorStop(1, "#7a4824");
  trazoCancha(g); g.lineWidth = 20; g.strokeStyle = b; g.stroke();
  trazoCancha(g); g.lineWidth = 5; g.strokeStyle = "#ffe3bd55"; g.stroke();
  /* La boca de cada arco corta la baranda. */
  for (const x of [-14, L]) { g.fillStyle = "#0f2216"; g.fillRect(x, W / 2 - TP.ARCO / 2 - 4, 14, TP.ARCO + 8); }
  /* El pasto: franjas cortadas, miles de briznas, desgaste y luz. */
  g.save(); trazoCancha(g); g.clip();
  g.fillStyle = "#2c9147"; g.fillRect(0, 0, L, W);
  for (let i = 0; i < 12; i++) { const f = g.createLinearGradient(i * 100, 0, i * 100 + 100, 0), k = i % 2; f.addColorStop(0, k ? "#268742" : "#3fae5b"); f.addColorStop(1, k ? "#2a8d47" : "#38a654"); g.fillStyle = f; g.fillRect(i * 100, 0, 101, W); }
  for (let j = 0; j < 8; j += 2) { g.fillStyle = "#ffffff09"; g.fillRect(0, j * 95, L, 95); }
  g.lineCap = "round"; g.lineWidth = 1.5;
  for (const [col, n] of [["#14602c", 4600], ["#6fd383", 4300], ["#b9f0a6", 700]]) {
    g.strokeStyle = col; g.globalAlpha = 0.17; g.beginPath();
    for (let i = 0; i < n; i++) { const x = az() * L, y = az() * W, k = 3 + az() * 4.5, s = Math.floor(x / 100) % 2 ? 1 : -1; g.moveTo(x, y); g.lineTo(x + s * k, y + (az() - 0.5) * 5); }
    g.stroke();
  }
  g.globalAlpha = 1;
  for (const [x, y, q] of [[40, W / 2, 130], [L - 40, W / 2, 130], [L / 2, W / 2, 90]]) { const f = g.createRadialGradient(x, y, 8, x, y, q); f.addColorStop(0, "#c9b06a3d"); f.addColorStop(1, "#c9b06a00"); g.fillStyle = f; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
  const l = g.createRadialGradient(L / 2 - lx * 200, W / 2 - ly * 130, 60, L / 2, W / 2, 800);
  l.addColorStop(0, "#fffbd638"); l.addColorStop(0.5, "#ffffff00"); l.addColorStop(1, "#02180a8c");
  g.fillStyle = l; g.fillRect(0, 0, L, W);
  /* Las líneas de cal, con su borde comido. */
  const cal = () => { g.strokeStyle = "#ffffff30"; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#f8fdf3e6"; g.lineWidth = 4.6; g.stroke(); };
  g.fillStyle = "#f8fdf3e6";
  g.beginPath(); g.moveTo(L / 2, 0); g.lineTo(L / 2, W); cal();
  g.beginPath(); g.arc(L / 2, W / 2, 104, 0, TAU); cal();
  g.beginPath(); g.arc(L / 2, W / 2, 8, 0, TAU); g.fill();
  for (const [x, s] of [[0, 1], [L, -1]]) {
    g.beginPath(); g.rect(s > 0 ? -9 : L - 190, W / 2 - 240, 199, 480); cal();
    g.beginPath(); g.rect(s > 0 ? -9 : L - 76, W / 2 - 190, 85, 380); cal();
    g.fillStyle = "#f8fdf3e6"; g.beginPath(); g.arc(x + s * 138, W / 2, 6, 0, TAU); g.fill();
    g.beginPath(); g.arc(x + s * 138, W / 2, 92, s > 0 ? -0.97 : Math.PI - 0.97, s > 0 ? 0.97 : Math.PI + 0.97); cal();
    g.beginPath(); g.moveTo(s > 0 ? 3 : L - 3, W / 2 - TP.ARCO / 2); g.lineTo(s > 0 ? 3 : L - 3, W / 2 + TP.ARCO / 2); cal();
  }
  /* La sombra de la baranda sobre el pasto. */
  g.translate(lx * 5, ly * 5); trazoCancha(g); g.lineWidth = 22; g.strokeStyle = "#04200f59"; g.stroke(); g.translate(-lx * 5, -ly * 5);
  g.restore();
  /* Los tornillos de bronce de las esquinas. */
  g.setTransform(1, 0, 0, 1, 0, 0);
  for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) {
    const X = x + (x ? -1 : 1) * 34 * esc, Y = y + (y ? -1 : 1) * 34 * esc, q = 11 * esc, f = g.createRadialGradient(X - q * 0.4, Y - q * 0.4, q * 0.1, X, Y, q);
    f.addColorStop(0, "#fff0b8"); f.addColorStop(0.5, "#cf9a3c"); f.addColorStop(1, "#6b4512"); g.beginPath(); g.arc(X, Y, q, 0, TAU); g.fillStyle = f; g.fill(); g.lineWidth = 1.5 * esc; g.strokeStyle = "#2b1707"; g.stroke();
    g.save(); g.translate(X, Y); g.rotate(x ? 0.6 : -0.9); g.fillStyle = "#3d2509"; g.fillRect(-q * 0.7, -q * 0.13, q * 1.4, q * 0.26); g.restore();
  }
  return c;
}
/* La malla y los palos van encima: la pelota tiene que verse detrás de la red. */
export function pintaRedes(g, T, golpe) {
  g.save(); g.setTransform(...T);
  for (const [x, s, b] of [[0, 1, 1], [TP.L, -1, 0]]) {
    const inf = golpe && golpe.b === b ? golpe.k * 16 : 0, f = TP.FONDO + 8 + inf * 0.4;
    g.save(); trazoArco(g, x, s, f); g.clip();
    g.strokeStyle = "#ffffff5e"; g.lineWidth = 1.7;
    const a = TP.W / 2 - TP.ARCO / 2 - TP.PALO, cy = golpe ? golpe.y : 0;
    const emp = (px, py) => inf ? inf * Math.exp(-((py - cy) ** 2) / 2600) * Math.min(1, Math.abs(px) / 40) : 0;
    g.beginPath();
    for (let i = 0; i <= TP.FONDO / 13 + 1; i++) for (let y = a; y <= a + TP.ARCO + 20; y += 12) { const px = i * 13, X = x - s * (px + emp(px, y)); y === a ? g.moveTo(X, y) : g.lineTo(X, y); }
    for (let y = a + 6; y < a + TP.ARCO + 18; y += 13) { g.moveTo(x, y); g.lineTo(x - s * f, y); }
    g.stroke(); g.restore();
    trazoArco(g, x, s, f); g.strokeStyle = "#0008"; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#e9eff1"; g.lineWidth = 5; g.stroke();
  }
  for (const [x, y] of TP_PALOS) {
    g.beginPath(); g.arc(x, y, TP.PALO + 2, 0, TAU); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#5f7179"; g.stroke();
    g.beginPath(); g.arc(x, y, TP.PALO * 0.45, 0, TAU); g.fillStyle = "#c9d5da"; g.fill();
  }
  g.restore();
}

/* ---------- emblemas (caben en un círculo de radio 1) ---------- */
const poli = (g, ps) => { g.beginPath(); ps.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const punto = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };

/* Una tapita de `r` píxeles de radio: la lata dentada del color del bando y
   adentro la bandera. Gira con la tapa, así que no lleva luces. */
export function pintaTapa(r, kit, arquero) {
  const c = lienzo(r * 2 + 4, r * 2 + 4), g = c.getContext("2d"), n = arquero ? 24 : 21, borde = a => r * (0.955 + 0.045 * Math.cos(a * n));
  g.translate(c.width / 2, c.height / 2);
  g.beginPath();
  for (let i = 0; i <= n * 8; i++) { const a = i / (n * 8) * TAU, q = borde(a); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  g.closePath();
  const f = g.createRadialGradient(0, 0, r * 0.72, 0, 0, r);
  f.addColorStop(0, tinte(kit.a, -0.35)); f.addColorStop(0.3, tinte(kit.a, 0.1)); f.addColorStop(0.72, kit.a); f.addColorStop(1, tinte(kit.a, -0.5));
  g.fillStyle = f; g.fill(); g.lineWidth = Math.max(0.8, r * 0.03); g.strokeStyle = "#0009"; g.stroke();
  /* Cada pliegue: un lado en sombra y el otro con brillo. */
  g.lineCap = "round";
  for (let i = 0; i < n; i++) for (const [d, col] of [[0.5, "#0000008c"], [0.68, "#ffffff70"]]) { const a = (i + d) / n * TAU; g.strokeStyle = col; g.lineWidth = Math.max(0.7, r * 0.032); g.beginPath(); g.moveTo(Math.cos(a) * r * 0.81, Math.sin(a) * r * 0.81); g.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92); g.stroke(); }
  /* Los dos con el mismo país: el segundo lleva la bandera más chica, dentro
     de una banda ancha de su color. */
  const p = r * (kit.igual ? 0.52 : 0.76);
  if (kit.igual) { g.beginPath(); g.arc(0, 0, r * 0.78, 0, TAU); g.fillStyle = kit.a; g.fill(); g.lineWidth = r * 0.05; g.strokeStyle = "#fff"; g.stroke(); }
  g.save(); g.beginPath(); g.arc(0, 0, p, 0, TAU); g.clip();
  g.fillStyle = kit.a; g.fillRect(-p, -p, p * 2, p * 2); g.scale(p, p); pintaBandera(g, kit.id);
  g.restore();
  /* La lata dorada brilla en cuatro puntos del borde. */
  if (kit.oro) for (const a of [0.6, 2.3, 3.9, 5.5]) { g.save(); g.rotate(a); g.translate(r * 0.88, 0); g.fillStyle = "#fffbe0"; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.03 : r * 0.13; g.lineTo(Math.cos(i * TAU / 8) * q, Math.sin(i * TAU / 8) * q); } g.fill(); g.restore(); }
  /* El arquero lleva un aro dorado. */
  g.lineWidth = r * (arquero ? 0.075 : 0.035); g.strokeStyle = arquero ? "#ffd65a" : "#ffffffd9";
  g.beginPath(); g.arc(0, 0, p, 0, TAU); g.stroke();
  if (arquero) { g.lineWidth = r * 0.02; g.strokeStyle = "#6b4512"; g.beginPath(); g.arc(0, 0, p - r * 0.045, 0, TAU); g.stroke(); }
  return c;
}
/* La luz va aparte porque no gira: canto iluminado arriba a la izquierda,
   el centro apenas hundido y un reflejo curvo de barniz. */
export function pintaBrillo(r) {
  const c = lienzo(r * 2 + 4, r * 2 + 4), g = c.getContext("2d"), k = r * 0.71, p = r * 0.76;
  g.translate(c.width / 2, c.height / 2);
  const aro = (rad, an, a, b) => { const l = g.createLinearGradient(-k, -k, k, k); l.addColorStop(0, a); l.addColorStop(0.45, "#ffffff00"); l.addColorStop(0.55, "#00000000"); l.addColorStop(1, b); g.strokeStyle = l; g.lineWidth = an; g.beginPath(); g.arc(0, 0, rad, 0, TAU); g.stroke(); };
  aro(r * 0.87, r * 0.2, "#ffffffa8", "#000000a0");
  aro(p - r * 0.04, r * 0.07, "#00000080", "#ffffff66");
  g.beginPath(); g.arc(0, 0, p, 0, TAU); g.clip();
  const l = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.05, 0, 0, p);
  l.addColorStop(0, "#ffffff40"); l.addColorStop(0.55, "#ffffff00"); l.addColorStop(1, "#00000047"); g.fillStyle = l; g.fillRect(-r, -r, 2 * r, 2 * r);
  g.beginPath(); g.arc(0, 0, p * 0.9, Math.PI * 1.04, Math.PI * 1.62); g.arc(r * 0.13, r * 0.15, p * 0.84, Math.PI * 1.6, Math.PI * 1.06, true); g.closePath(); g.fillStyle = "#ffffff6b"; g.fill();
  return c;
}
export function pintaSombra(r) {
  const c = lienzo(r * 2.8, r * 2.8), g = c.getContext("2d"), m = c.width / 2, l = g.createRadialGradient(m, m, r * 0.72, m, m, r * 1.32);
  l.addColorStop(0, "#00140ab8"); l.addColorStop(0.5, "#00140a4d"); l.addColorStop(1, "#00140a00"); g.fillStyle = l; g.fillRect(0, 0, c.width, c.width);
  return c;
}

/* ---------- la pelota: rueda de verdad ----------
   Doce pentágonos en los vértices de un icosaedro, girados con lo que
   avanza la pelota. Es solo dibujo: no entra en la física. */
const F = (1 + Math.sqrt(5)) / 2, N = Math.hypot(1, F);
const VERT = [[0, 1, F], [0, -1, F], [0, 1, -F], [0, -1, -F], [1, F, 0], [-1, F, 0], [1, -F, 0], [-1, -F, 0], [F, 0, 1], [-F, 0, 1], [F, 0, -1], [-F, 0, -1]].map(v => v.map(x => x / N));
const VEC = VERT.map(v => VERT.filter(w => w !== v && v[0] * w[0] + v[1] * w[1] + v[2] * w[2] > 0.4));
export const bolaQuieta = () => VERT.map(v => rotado(v, 0.5, 0.8, 0.45));
function rotado([x, y, z], ax, ay, an) {
  const l = Math.hypot(ax, ay) || 1, ux = ax / l, uy = ay / l, c = Math.cos(an), s = Math.sin(an), d = (ux * x + uy * y) * (1 - c);
  return [x * c + uy * z * s + ux * d, y * c - ux * z * s + uy * d, z * c + (ux * y - uy * x) * s];
}
/* (dx, dy) en píxeles de pantalla y `r` el radio en los mismos píxeles. */
export const ruedaBola = (o, dx, dy, r) => { const d = Math.hypot(dx, dy); return d < 1e-4 ? o : o.map(v => rotado(v, -dy, dx, d / r)); };
export function pintaBola(g, x, y, r, o) {
  g.save(); g.translate(x, y);
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = "#fbfbf7"; g.fill(); g.save(); g.clip();
  g.strokeStyle = "#5a626b"; g.fillStyle = "#1c222b"; g.lineWidth = Math.max(0.7, r * 0.07);
  for (let i = 0; i < 12; i++) {
    const v = o[i];
    if (v[2] < -0.35) continue;
    const pts = VEC[i].map(w => { const q = o[VERT.indexOf(w)], k = 0.36; const p = [v[0] + (q[0] - v[0]) * k, v[1] + (q[1] - v[1]) * k, v[2] + (q[2] - v[2]) * k], l = Math.hypot(...p); return [p[0] / l, p[1] / l, p[2] / l, q]; });
    /* Ordenados alrededor del centro, para que el pentágono no se cruce. */
    const e1 = Math.abs(v[2]) < 0.9 ? [v[1], -v[0], 0] : [0, v[2], -v[1]], e2 = [v[1] * e1[2] - v[2] * e1[1], v[2] * e1[0] - v[0] * e1[2], v[0] * e1[1] - v[1] * e1[0]];
    const an = p => Math.atan2(p[0] * e2[0] + p[1] * e2[1] + p[2] * e2[2], p[0] * e1[0] + p[1] * e1[1] + p[2] * e1[2]);
    pts.sort((a, b) => an(a) - an(b));
    g.beginPath(); for (const p of pts) if (p[2] > -0.1) { const q = p[3]; g.moveTo(p[0] * r, p[1] * r); g.lineTo((v[0] + q[0]) / 2 * r * 1.17, (v[1] + q[1]) / 2 * r * 1.17); } g.stroke();
    if (v[2] < -0.05) continue;
    g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p[0] * r, p[1] * r) : g.moveTo(p[0] * r, p[1] * r))); g.closePath(); g.fill();
  }
  const l = g.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r);
  l.addColorStop(0, "#ffffff66"); l.addColorStop(0.5, "#ffffff00"); l.addColorStop(1, "#0b1a2466"); g.fillStyle = l; g.fillRect(-r, -r, 2 * r, 2 * r);
  g.restore(); g.lineWidth = Math.max(0.8, r * 0.06); g.strokeStyle = "#0b1a24aa"; g.stroke(); g.restore();
}
