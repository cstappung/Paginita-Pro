/* La baraja de la casa: cada naipe pintado en un lienzo, con pintas de
   verdad y figuras déco (la jota, la reina y el rey). La usan las mesas en
   3D (casino3d/cartas.js) y los naipes de la versión simple
   (casino-comun.js). `c` va de 0 a 51 como en casino-motor.js. */
import { PALOS, VALORES } from "./casino-motor.js";

export const ANCHO = 360, ALTO = 512;
const TINTA = { "♠": "#1a1620", "♣": "#12382c", "♥": "#c3182f", "♦": "#c3182f" };
const ORO = "#c8923a", CREMA = "#fffaf0", PIEL = "#f7d9bd";

/* Una pinta centrada en (x, y) de alto `s`. */
export function pinta(g, palo, x, y, s, vuelta) {
  g.save(); g.translate(x, y); if (vuelta) g.rotate(Math.PI); const k = s / 100; g.scale(k, k); g.beginPath();
  if (palo === "♥") { g.moveTo(0, 48); g.bezierCurveTo(-18, 22, -50, 4, -50, -20); g.bezierCurveTo(-50, -50, -12, -56, 0, -26); g.bezierCurveTo(12, -56, 50, -50, 50, -20); g.bezierCurveTo(50, 4, 18, 22, 0, 48); }
  else if (palo === "♦") { g.moveTo(0, -52); g.quadraticCurveTo(14, -22, 40, 0); g.quadraticCurveTo(14, 22, 0, 52); g.quadraticCurveTo(-14, 22, -40, 0); g.quadraticCurveTo(-14, -22, 0, -52); }
  else if (palo === "♠") { g.moveTo(0, -52); g.bezierCurveTo(14, -26, 50, -8, 50, 18); g.bezierCurveTo(50, 42, 16, 44, 5, 24); g.quadraticCurveTo(8, 42, 20, 50); g.lineTo(-20, 50); g.quadraticCurveTo(-8, 42, -5, 24); g.bezierCurveTo(-16, 44, -50, 42, -50, 18); g.bezierCurveTo(-50, -8, -14, -26, 0, -52); }
  else { g.arc(0, -26, 22, 0, 7); g.moveTo(-2, 10); g.arc(-25, 10, 22, 0, 7); g.moveTo(47, 10); g.arc(25, 10, 22, 0, 7); g.moveTo(-8, -8); g.lineTo(8, -8); g.lineTo(6, 22); g.quadraticCurveTo(8, 42, 20, 50); g.lineTo(-20, 50); g.quadraticCurveTo(-8, 42, -6, 22); g.closePath(); }
  g.fill(); g.restore();
}
const L = 0.31, F = [0.2, 0.335, 0.4, 0.5, 0.6, 0.665, 0.8];
const PUESTOS = {
  2: [[0.5, F[0]], [0.5, F[6]]], 3: [[0.5, F[0]], [0.5, 0.5], [0.5, F[6]]], 4: [[L, F[0]], [1 - L, F[0]], [L, F[6]], [1 - L, F[6]]],
  5: [[L, F[0]], [1 - L, F[0]], [0.5, 0.5], [L, F[6]], [1 - L, F[6]]], 6: [[L, F[0]], [1 - L, F[0]], [L, 0.5], [1 - L, 0.5], [L, F[6]], [1 - L, F[6]]],
  7: [[L, F[0]], [1 - L, F[0]], [0.5, F[1]], [L, 0.5], [1 - L, 0.5], [L, F[6]], [1 - L, F[6]]], 8: [[L, F[0]], [1 - L, F[0]], [0.5, F[1]], [L, 0.5], [1 - L, 0.5], [0.5, F[5]], [L, F[6]], [1 - L, F[6]]],
  9: [[L, F[0]], [1 - L, F[0]], [L, F[2]], [1 - L, F[2]], [0.5, 0.5], [L, F[4]], [1 - L, F[4]], [L, F[6]], [1 - L, F[6]]],
  10: [[L, F[0]], [1 - L, F[0]], [0.5, 0.3], [L, F[2]], [1 - L, F[2]], [L, F[4]], [1 - L, F[4]], [0.5, 0.7], [L, F[6]], [1 - L, F[6]]]
};
const poli = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
/* Media figura, del centro hacia arriba (la otra media es la misma, dada
   vuelta). El origen es el centro del naipe; el marco mide 212 × 372. */
function media(g, v, palo) {
  const rojo = palo === "♥" || palo === "♦", A = rojo ? "#b3152b" : "#1f2a52", B = rojo ? "#1f2a52" : "#b3152b", pelo = { "♠": "#2a1c22", "♥": "#d99a3c", "♦": "#a8502a", "♣": "#5a3420" }[palo];
  g.save(); g.beginPath(); g.rect(-106, -186, 212, 186); g.clip();
  // los rayos de detrás
  for (let i = 0; i < 13; i++) { const a = -Math.PI * (i + 0.5) / 13; g.fillStyle = i % 2 ? "#f3e3c2" : "#fbf1dc"; g.beginPath(); g.moveTo(0, -40); g.arc(0, -40, 260, a - 0.125, a + 0.125); g.closePath(); g.fill(); }
  // el manto, con solapas en punta
  g.fillStyle = A; poli(g, [[-106, 8], [-106, -26], [-62, -62], [-24, -74], [24, -74], [62, -62], [106, -26], [106, 8]]);
  g.fillStyle = ORO; for (let i = 0; i < 4; i++) { poli(g, [[-106 + i * 13, -24 + i * 16], [0, 40 + i * 15], [106 - i * 13, -24 + i * 16], [106 - i * 13, -29 + i * 16], [0, 34 + i * 15], [-106 + i * 13, -29 + i * 16]]); }
  g.fillStyle = CREMA; poli(g, [[-40, -70], [0, 26], [40, -70], [22, -82], [-22, -82]]);
  g.fillStyle = B; poli(g, [[-25, -76], [0, 0], [25, -76]]); g.fillStyle = ORO; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, -54 + i * 17, 4.4, 0, 7); g.fill(); }
  // el pelo de atrás y el cuello
  g.fillStyle = pelo;
  if (v === "Q") { g.beginPath(); g.moveTo(-44, -124); g.bezierCurveTo(-60, -92, -52, -66, -34, -62); g.lineTo(34, -62); g.bezierCurveTo(52, -66, 60, -92, 44, -124); g.closePath(); g.fill(); } else { g.beginPath(); g.roundRect(-41, -132, 82, 54, 16); g.fill(); }
  g.fillStyle = "#e8bf9f"; g.fillRect(-13, -92, 26, 24);
  // la cara
  g.fillStyle = PIEL; g.beginPath(); g.moveTo(-31, -132); g.lineTo(31, -132); g.lineTo(31, -108); g.quadraticCurveTo(29, -82, 0, -76); g.quadraticCurveTo(-29, -82, -31, -108); g.closePath(); g.fill();
  g.strokeStyle = "#3a2024"; g.lineWidth = 2.6; g.lineCap = "round"; g.lineJoin = "round";
  for (const l of [-1, 1]) { g.beginPath(); g.moveTo(l * 22, -121); g.quadraticCurveTo(l * 14, -126, l * 7, -120); g.stroke(); g.beginPath(); g.moveTo(l * 21, -111); g.quadraticCurveTo(l * 14, v === "Q" ? -104 : -107, l * 7, -111); g.stroke(); if (v === "Q") { g.beginPath(); g.moveTo(l * 20, -109); g.lineTo(l * 25, -105); g.stroke(); g.fillStyle = "#ef8f8a88"; g.beginPath(); g.arc(l * 20, -98, 5.5, 0, 7); g.fill(); } }
  g.beginPath(); g.moveTo(1, -116); g.lineTo(-4, -100); g.lineTo(3, -99); g.stroke();
  g.fillStyle = "#b3152b"; if (v === "Q") { g.beginPath(); g.moveTo(-8, -90); g.quadraticCurveTo(-3, -94, 0, -91); g.quadraticCurveTo(3, -94, 8, -90); g.quadraticCurveTo(0, -83, -8, -90); g.fill(); } else { g.beginPath(); g.moveTo(-7, -89); g.quadraticCurveTo(0, -86, 7, -89); g.stroke(); }
  g.fillStyle = pelo;
  if (v === "K") { g.beginPath(); g.moveTo(-32, -112); g.quadraticCurveTo(-26, -96, -11, -96); g.quadraticCurveTo(0, -92, 11, -96); g.quadraticCurveTo(26, -96, 32, -112); g.lineTo(27, -76); g.lineTo(0, -52); g.lineTo(-27, -76); g.closePath(); g.fill(); g.fillStyle = "#b3152b"; g.beginPath(); g.ellipse(0, -87, 7.5, 3, 0, 0, 7); g.fill(); g.strokeStyle = "#ffffff55"; g.lineWidth = 1.6; for (const x of [-12, 0, 12]) { g.beginPath(); g.moveTo(x, -78); g.lineTo(x * 0.5, -60); g.stroke(); } }
  if (v === "Q") { g.beginPath(); g.moveTo(-32, -134); g.quadraticCurveTo(-38, -106, -30, -98); g.quadraticCurveTo(-22, -126, 4, -131); g.quadraticCurveTo(26, -126, 31, -98); g.quadraticCurveTo(40, -108, 32, -134); g.closePath(); g.fill(); g.fillStyle = ORO; for (const l of [-1, 1]) { g.beginPath(); g.arc(l * 35, -92, 5, 0, 7); g.fill(); poli(g, [[l * 35 - 4, -86], [l * 35 + 4, -86], [l * 35, -72]]); } }
  if (v === "J") { g.beginPath(); g.moveTo(-32, -133); g.lineTo(-33, -104); g.quadraticCurveTo(-24, -112, -22, -126); g.lineTo(22, -126); g.quadraticCurveTo(24, -112, 33, -104); g.lineTo(32, -133); g.closePath(); g.fill(); }
  // la corona, la tiara o la boina con su pluma
  if (v === "K") { g.fillStyle = ORO; poli(g, [[-39, -130], [-46, -172], [-24, -151], [0, -182], [24, -151], [46, -172], [39, -130]]); g.fillStyle = A; g.fillRect(-39, -140, 78, 6); g.fillStyle = B; for (const x of [-24, 0, 24]) { g.beginPath(); g.arc(x, -147, 4.4, 0, 7); g.fill(); } g.fillStyle = "#f4cf7c"; for (const [x, y] of [[-46, -172], [0, -181], [46, -172]]) { g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); } }
  if (v === "Q") { g.fillStyle = ORO; for (let i = -3; i <= 3; i++) { g.save(); g.translate(0, -128); g.rotate(i * 0.3); poli(g, [[-6, 0], [0, -52 + Math.abs(i) * 5], [6, 0]]); g.fillStyle = i % 2 ? B : A; g.beginPath(); g.arc(0, -50 + Math.abs(i) * 5, 4.6, 0, 7); g.fill(); g.fillStyle = ORO; g.restore(); } g.beginPath(); g.ellipse(0, -131, 38, 7, 0, 0, 7); g.fill(); g.fillStyle = A; g.beginPath(); g.ellipse(0, -131, 7, 5.4, 0, 0, 7); g.fill(); }
  if (v === "J") { g.fillStyle = A; g.beginPath(); g.moveTo(-41, -130); g.quadraticCurveTo(-54, -168, -6, -170); g.quadraticCurveTo(48, -168, 41, -130); g.closePath(); g.fill(); g.fillStyle = ORO; g.fillRect(-41, -138, 82, 8); g.save(); g.translate(26, -138); g.rotate(0.5); g.fillStyle = B; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-16, -30, 4, -52); g.quadraticCurveTo(20, -28, 0, 0); g.fill(); g.strokeStyle = CREMA; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(0, -26, 4, -46); g.stroke(); g.restore(); }
  g.fillStyle = TINTA[palo]; pinta(g, palo, -78, -152, 44);
  g.restore();
}
export function pintaNaipe(g, c) {
  const w = ANCHO, h = ALTO, v = VALORES[c % 13], palo = PALOS[Math.floor(c / 13)], t = TINTA[palo], n = (c % 13) + 1;
  g.fillStyle = CREMA; g.fillRect(0, 0, w, h);
  const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, "#ffffff"); q.addColorStop(1, "#f4e9d3"); g.fillStyle = q; g.fillRect(0, 0, w, h);
  g.strokeStyle = "#c8923a70"; g.lineWidth = 2; g.beginPath(); g.roundRect(9, 9, w - 18, h - 18, 20); g.stroke();
  for (const vuelta of [0, 1]) {
    g.save(); if (vuelta) { g.translate(w, h); g.rotate(Math.PI); }
    g.fillStyle = t; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "800 66px 'IBM Plex Sans',system-ui,sans-serif"; g.save(); g.translate(42, 54); g.scale(v === "10" ? 0.72 : 0.94, 1); g.fillText(v, 0, 0); g.restore(); pinta(g, palo, 42, 111, 40); g.restore();
  }
  g.fillStyle = t;
  if (n === 1) { g.save(); g.translate(w / 2, h / 2); g.strokeStyle = ORO; for (let i = 0; i < 24; i++) { g.save(); g.rotate(i * Math.PI / 12); g.lineWidth = i % 2 ? 1.5 : 4; g.beginPath(); g.moveTo(0, -104); g.lineTo(0, i % 2 ? -122 : -134); g.stroke(); g.restore(); } g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 98, 0, 7); g.stroke(); g.restore(); g.fillStyle = t; pinta(g, palo, w / 2, h / 2 + 2, 132); }
  else if (n <= 10) for (const [x, y] of PUESTOS[n]) pinta(g, palo, x * w, y * h, 72, y > 0.51);
  else {
    g.save(); g.translate(w / 2, h / 2); media(g, v, palo); g.save(); g.rotate(Math.PI); media(g, v, palo); g.restore();
    g.strokeStyle = ORO; g.lineWidth = 3; g.strokeRect(-106, -186, 212, 372); g.lineWidth = 1.2; g.strokeRect(-111, -191, 222, 382); g.fillStyle = ORO; g.fillRect(-106, -2.5, 212, 5); g.restore();
  }
}
export function pintaDorso(g) {
  const w = ANCHO, h = ALTO; g.fillStyle = CREMA; g.fillRect(0, 0, w, h);
  g.save(); g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, 16); g.clip(); const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, "#8c1830"); q.addColorStop(1, "#5a0c1e"); g.fillStyle = q; g.fillRect(0, 0, w, h);
  // abanicos déco
  g.strokeStyle = "#e8b65a"; const s = 41; for (let f = 0; f * s * 0.5 < h + s; f++) for (let x = -1; x * s < w + s; x++) { const cx = x * s + (f % 2 ? s / 2 : 0), cy = f * s * 0.5; g.fillStyle = q; g.beginPath(); g.arc(cx, cy, s / 2, 0, 7); g.fill(); for (const r of [20, 14, 8, 3]) { g.globalAlpha = r > 18 ? 0.9 : 0.5; g.lineWidth = r > 18 ? 1.8 : 1.2; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); } g.globalAlpha = 1; }
  g.restore();
  g.fillStyle = "#6e1024"; g.strokeStyle = "#e8b65a"; g.lineWidth = 4; g.beginPath(); g.ellipse(w / 2, h / 2, 74, 96, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.ellipse(w / 2, h / 2, 65, 87, 0, 0, 7); g.stroke();
  // el pingüino de la casa
  g.save(); g.translate(w / 2, h / 2 + 6); g.scale(1.25, 1.25); g.fillStyle = "#e8b65a"; g.beginPath(); g.ellipse(0, 6, 27, 38, 0, 0, 7); g.fill(); g.fillStyle = "#6e1024"; g.beginPath(); g.ellipse(0, 14, 18, 26, 0, 0, 7); g.ellipse(-7, -14, 8.5, 9.5, 0, 0, 7); g.ellipse(7, -14, 8.5, 9.5, 0, 0, 7); g.fill(); g.fillStyle = "#e8b65a"; g.beginPath(); g.arc(-6, -13, 3, 0, 7); g.arc(6, -13, 3, 0, 7); g.fill(); poli(g, [[-5, -7], [5, -7], [0, 1]]); poli(g, [[-12, 4], [12, 12], [12, 4], [-12, 12]]); g.fillRect(-20, -36, 40, 5); g.fillRect(-13, -52, 26, 18); g.restore();
  g.strokeStyle = "#e8b65a"; g.lineWidth = 3; g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, 16); g.stroke();
}
/* El naipe como imagen (para el DOM), una vez por carta. */
const hechos = {};
export function imagenNaipe(c) {
  if (hechos[c]) return hechos[c];
  const l = document.createElement("canvas"); l.width = ANCHO; l.height = ALTO; const g = l.getContext("2d"); c === "dorso" ? pintaDorso(g) : pintaNaipe(g, c);
  return (hechos[c] = `url(${l.toDataURL("image/webp", 0.9)})`);
}
