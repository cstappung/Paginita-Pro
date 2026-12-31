/* Las hojas: papel, tinta y mugre dibujados en un lienzo. El mismo dibujo va en
   el piso, en la mano y en la pantalla de lectura, así la hoja que recoges es
   la que lees. Los planos salen del lugar de verdad. */
import M from "../../../juegos/trastienda/motor/mapa.js";
import { ORDEN, texto } from "./textos.js";
export const AN = 1000, AL = 1414;
const { CEL, N } = M, TAU = 6.2832;

const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
function grano(w, h, r, f) { const c = lienzo(w, h), k = c.getContext("2d"), im = k.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = f(r, i % w, (i / w) | 0); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } k.putImageData(im, 0, 0); return c; }

// tipo: rayado, orden (formulario), cuadro, liso. tono: qué tan amarillo. roto: borde arrancado (0 nada, 1 izquierda, 2 abajo). arruga: 0..1
const ESTILO = [
  { tipo: "rayado", tono: 0.35, roto: 1, arruga: 0.25, pliegue: "cruz", tinta: "#1b2a5e", mancha: "agua" },
  { tipo: "orden", tono: 0.5, roto: 0, arruga: 0.35, pliegue: "tres", tinta: "#1c2136", mancha: "agua" },
  { tipo: "cuadro", tono: 0.2, roto: 1, arruga: 0.2, pliegue: "medio", tinta: "#22336b", mancha: "" },
  { tipo: "liso", tono: 0.62, roto: 2, arruga: 0.6, pliegue: "cruz", tinta: "#2a2a2e", mancha: "agua" },
  { tipo: "rayado", tono: 0.45, roto: 1, arruga: 0.35, pliegue: "medio", tinta: "#1b2a5e", mancha: "dedos" },
  { tipo: "orden", tono: 0.7, roto: 0, arruga: 0.5, pliegue: "cruz", tinta: "#1d2550", mancha: "taza" },
  { tipo: "liso", tono: 0.8, roto: 2, arruga: 1, pliegue: "cruz", tinta: "#1a1a1c", mancha: "oscura" },
];
const estilo = n => ESTILO[(n % 10 + (n / 10 | 0) * 3) % 7]; // las de los otros niveles, en los mismos papeles y en otro orden
const DE_ORDEN = { tipo: "orden", tono: 0.12, roto: 0, arruga: 0.12, pliegue: "tres", tinta: "#22252e", mancha: "", limpia: true };
const PLANO = { tipo: "cuadro", tono: 0.4, roto: 0, arruga: 0.45, pliegue: "cruz", tinta: "#23252c", mancha: "dedos" };

function papel(k, r, e) {
  const T = e.tono, base = [232 - T * 26, 226 - T * 36, 208 - T * 62]; k.fillStyle = `rgb(${base})`; k.fillRect(0, 0, AN, AL);
  // Nubes de viejo: más tostado en los bordes y en manchones
  k.save(); k.globalCompositeOperation = "multiply";
  for (let i = 0; i < 26; i++) { const x = r() * AN, y = r() * AL, q = 90 + r() * 330, g = k.createRadialGradient(x, y, 0, x, y, q), a = 0.03 + r() * 0.07 * (0.5 + T); g.addColorStop(0, `rgba(176,140,84,${a})`); g.addColorStop(1, "rgba(176,140,84,0)"); k.fillStyle = g; k.fillRect(0, 0, AN, AL); }
  for (const [x0, y0, x1, y1, w] of [[0, 0, 1, 0, 90], [AN, 0, -1, 0, 110], [0, 0, 0, 1, 90], [0, AL, 0, -1, 140]]) { const g = k.createLinearGradient(x0, y0, x0 + x1 * w, y0 + y1 * w); g.addColorStop(0, `rgba(150,108,52,${0.18 + T * 0.3})`); g.addColorStop(1, "rgba(150,108,52,0)"); k.fillStyle = g; k.fillRect(0, 0, AN, AL); }
  k.restore();
}
function fibras(k, r) { // la trama del papel, encima de lo impreso y debajo de los dobleces
  const g = grano(AN / 2, AL / 2, r, q => 128 + (q() - 0.5) * 44); k.save(); k.globalCompositeOperation = "overlay"; k.globalAlpha = 0.5; k.drawImage(g, 0, 0, AN, AL); k.globalAlpha = 0.35; k.drawImage(g, 0, 0, AN / 6, AL / 6, 0, 0, AN, AL); k.restore();
  k.lineWidth = 1; for (let i = 0; i < 520; i++) { const x = r() * AN, y = r() * AL, a = r() * TAU, l = 6 + r() * 20; k.strokeStyle = r() < 0.5 ? `rgba(255,252,238,${0.10 + r() * 0.16})` : `rgba(96,74,40,${0.05 + r() * 0.12})`; k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.7) * l * 1.6, y + Math.sin(a + 0.7) * l * 1.6); k.stroke(); }
}
function doblez(k, r, x0, y0, x1, y1, f) { // un lado brilla, el otro cae en sombra, y el filo pierde la tinta
  const l = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), w = 46 * (0.6 + f); k.save(); k.translate(x0, y0); k.rotate(a);
  let g = k.createLinearGradient(0, -w, 0, 0); g.addColorStop(0, "rgba(60,44,20,0)"); g.addColorStop(1, `rgba(60,44,20,${0.26 * f})`); k.fillStyle = g; k.fillRect(0, -w, l, w);
  g = k.createLinearGradient(0, 0, 0, w); g.addColorStop(0, `rgba(255,250,232,${0.42 * f})`); g.addColorStop(1, "rgba(255,250,232,0)"); k.fillStyle = g; k.fillRect(0, 0, l, w);
  let y = 0; for (let x = 0; x < l; x += 7) { const n = y + (r() - 0.5) * 2.4 - y * 0.2; k.strokeStyle = r() < 0.7 ? `rgba(250,244,226,${(0.45 + r() * 0.5) * f})` : `rgba(80,58,28,${0.5 * f})`; k.lineWidth = 0.8 + r() * 1.8 * f; k.beginPath(); k.moveTo(x, y); k.lineTo(x + 8, n); k.stroke(); y = n; }
  k.restore();
}
function mancha(k, r, q) {
  k.save(); k.globalCompositeOperation = "multiply"; k.lineJoin = "round";
  const borde = (cx, cy, R, v, n = 60) => { const f = [r() * 6, r() * 6, r() * 6]; k.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, d = R * (1 + v * (Math.sin(a * 3 + f[0]) * 0.5 + Math.sin(a * 5 + f[1]) * 0.3 + Math.sin(a * 11 + f[2]) * 0.14)); k[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * d, cy + Math.sin(a) * d); } k.closePath(); };
  if (q === "taza") { const x = AN * (0.62 + r() * 0.2), y = AL * (0.72 + r() * 0.14); for (const [R, w, a] of [[128, 15, 0.20], [133, 4, 0.36], [121, 3, 0.22]]) { k.strokeStyle = `rgba(112,66,22,${a})`; k.lineWidth = w; k.setLineDash([240 + r() * 200, 18 + r() * 60]); borde(x + r() * 4, y, R, 0.012); k.stroke(); } k.setLineDash([]); k.fillStyle = "rgba(112,66,22,.05)"; borde(x, y, 120, 0.01); k.fill(); for (let i = 0; i < 7; i++) { k.fillStyle = `rgba(112,66,22,${0.12 + r() * 0.2})`; borde(x - 200 + r() * 330, y - 190 + r() * 300, 3 + r() * 9, 0.2, 14); k.fill(); } }
  if (q === "agua" || q === "oscura") for (let i = 0; i < 3; i++) { const x = r() < 0.5 ? r() * 160 : AN - r() * 200, y = AL * (0.25 + r() * 0.75), R = 130 + r() * 210, o = q === "oscura"; k.fillStyle = o ? "rgba(74,52,34,.20)" : "rgba(150,112,58,.12)"; borde(x, y, R, 0.28); k.fill(); k.strokeStyle = o ? "rgba(60,38,20,.45)" : "rgba(128,88,38,.34)"; k.lineWidth = 3.5; k.stroke(); k.lineWidth = 11; k.strokeStyle = o ? "rgba(60,38,20,.14)" : "rgba(128,88,38,.11)"; k.stroke(); }
  if (q === "dedos" || q === "oscura") for (let i = 0; i < 5; i++) { const x = q === "oscura" ? AN * (0.68 + i * 0.055) : (i < 3 ? 60 + r() * 90 : AN - 70 - r() * 80), y = q === "oscura" ? AL * (0.80 - Math.abs(i - 2) * 0.012 * -1) : AL * (0.55 + r() * 0.3), a = -0.3 + r() * 0.6; k.save(); k.translate(x, y); k.rotate(a); k.scale(1, 1.45); for (let n = 1; n < 9; n++) { k.strokeStyle = `rgba(46,36,26,${0.16 + r() * 0.16})`; k.lineWidth = 2.2; k.setLineDash([8 + r() * 26, 2 + r() * 7]); k.beginPath(); k.ellipse(0, n * 0.8, n * 3.6, n * 3.4, 0, 0, TAU); k.stroke(); } k.setLineDash([]); const g = k.createRadialGradient(0, 0, 0, 0, 0, 34); g.addColorStop(0, "rgba(46,36,26,.22)"); g.addColorStop(1, "rgba(46,36,26,0)"); k.fillStyle = g; k.fillRect(-36, -36, 72, 72); k.restore(); }
  k.restore();
}
function impreso(k, r, e) {
  if (e.tipo === "rayado") { k.lineWidth = 1.6; for (let y = 176; y < AL - 60; y += 62) { k.strokeStyle = `rgba(92,124,160,${0.42 + r() * 0.12})`; k.beginPath(); k.moveTo(0, y); k.lineTo(AN, y + 1); k.stroke(); } k.strokeStyle = "rgba(190,74,80,.5)"; k.lineWidth = 2; k.beginPath(); k.moveTo(128, 0); k.lineTo(126, AL); k.stroke(); }
  if (e.tipo === "cuadro") { k.lineWidth = 1.1; k.strokeStyle = "rgba(96,132,160,.32)"; for (let x = 8; x < AN; x += 34) { k.beginPath(); k.moveTo(x, 0); k.lineTo(x, AL); k.stroke(); } for (let y = 12; y < AL; y += 34) { k.beginPath(); k.moveTo(0, y); k.lineTo(AN, y); k.stroke(); } }
  if (e.tipo === "orden") {
    const g = "#3a4a44"; k.fillStyle = k.strokeStyle = g; k.globalAlpha = 0.82; k.lineWidth = 3; k.strokeRect(60, 64, AN - 120, 150); k.font = "700 42px 'Arial Narrow', Arial, sans-serif"; k.textBaseline = "alphabetic"; k.fillText("ORDEN DE TRABAJO", 84, 128); k.font = "400 21px 'Courier New', monospace"; k.fillText("MANTENCIÓN · TURNO DE NOCHE", 86, 164); k.fillText("FORMULARIO 7-B", 86, 194);
    k.lineWidth = 1.6; k.strokeRect(AN - 330, 64, 270, 150); k.beginPath(); k.moveTo(AN - 330, 114); k.lineTo(AN - 60, 114); k.moveTo(AN - 330, 164); k.lineTo(AN - 60, 164); k.stroke(); k.font = "400 17px Arial"; k.fillText("N.º", AN - 318, 96); k.fillText("SECTOR", AN - 318, 146); k.fillText("FIRMA", AN - 318, 196);
    k.fillText("DESCRIPCIÓN DE LA FALLA", 62, 250); for (let y = 306; y < AL - 200; y += 62) { k.globalAlpha = 0.34; k.beginPath(); k.moveTo(60, y); k.lineTo(AN - 60, y); k.stroke(); } k.globalAlpha = 0.82;
    k.strokeRect(60, AL - 166, AN - 120, 96); k.fillText("RECIBIDO", 76, AL - 140); k.fillText("HORA", 480, AL - 140); k.beginPath(); k.moveTo(466, AL - 166); k.lineTo(466, AL - 70); k.stroke(); k.globalAlpha = 1;
    if (!e.limpia) { k.save(); k.translate(AN - 205, AL - 116); k.rotate(-0.16); k.globalAlpha = 0.5; k.strokeStyle = k.fillStyle = "#8d2b2b"; k.lineWidth = 5; k.strokeRect(-120, -34, 240, 66); k.font = "800 36px Arial"; k.textAlign = "center"; k.fillText("SIN EFECTO", 0, 13); k.restore(); k.textAlign = "left"; }
  }
}
// A mano: cada palabra con su altura, su giro y su presión
function escribe(k, r, txt, x0, y, ancho, alto, tam, tinta, nervio) {
  k.fillStyle = tinta; k.textBaseline = "alphabetic"; let x = x0 + r() * 8, ola = r() * 6; const pal = txt.split(" ");
  for (const p of pal) {
    const t = tam * (1 + (r() - 0.5) * 0.09 * (1 + nervio)); k.font = `${t}px "Nora", "Segoe Print", cursive`; const w = k.measureText(p).width; if (x + w > x0 + ancho && x > x0 + 20) { x = x0 + r() * 12; y += alto; }
    k.save(); k.translate(x, y + Math.sin((x + ola) * 0.006) * 4 + (r() - 0.5) * 5 * (1 + nervio)); k.rotate((r() - 0.5) * 0.035 * (1 + nervio * 1.6)); k.globalAlpha = 0.80 + r() * 0.2; k.fillText(p, 0, 0); if (r() < 0.5 + nervio * 0.4) { k.globalAlpha = 0.45; k.fillText(p, 0.9, 0.5); } k.restore(); x += w + tam * (0.22 + r() * 0.08);
  }
  return y + alto;
}
const trazo = (k, r, P, w, col, t = 1.6) => { k.strokeStyle = col; k.lineCap = k.lineJoin = "round"; for (let v = 0; v < 2; v++) { k.lineWidth = w * (0.7 + r() * 0.5); k.globalAlpha = v ? 0.5 : 0.9; k.beginPath(); P.forEach((p, i) => { const x = p[0] + (r() - 0.5) * t * 2, y = p[1] + (r() - 0.5) * t * 2; if (!i) k.moveTo(x, y); else { const a = P[i - 1]; k.quadraticCurveTo((a[0] + p[0]) / 2 + (r() - 0.5) * t * 3, (a[1] + p[1]) / 2 + (r() - 0.5) * t * 3, x, y); } }); k.stroke(); } k.globalAlpha = 1; };
function garabato(k, r, n, y, t) {
  const L = (P, w = 3.4, c = t, z) => trazo(k, r, P, w, c, z);
  if (n === 0) { const x = 560; L([[x, y + 215], [x, y], [x + 118, y], [x + 118, y + 215]]); L([[x + 14, y + 215], [x + 14, y + 14], [x + 104, y + 14], [x + 104, y + 215]], 2); L([[x + 22, y + 116], [x + 60, y + 116]], 5); for (const [i, c] of [[0, "#a02a22"], [1, "#8b8b83"], [2, "#24438f"]]) { const a = x + 28 + i * 30; L([[a, y], [a, y - 46 - i * 18], [a + 190 - i * 26, y - 46 - i * 18]], 6, c); } k.fillStyle = t; escribe(k, r, "la salida", x - 180, y + 130, 200, 40, 50, t, 0); L([[x - 60, y + 112], [x - 12, y + 108]], 3); L([[x - 26, y + 98], [x - 12, y + 108], [x - 28, y + 120]], 3); }
  if (n === 1) { const x = 600; L([[x, y + 250], [x, y], [x + 130, y], [x + 130, y + 250]], 4); L([[x + 12, y + 246], [x + 12, y + 14], [x + 118, y + 14], [x + 118, y + 246]], 2.4); L([[x + 96, y + 128], [x + 108, y + 128]], 7); L([[x - 60, y + 250], [x + 200, y + 250]], 3); for (const i of [0, 1, 2]) L([[x + 160 + i * 26, y + 90 + i * 8], [x + 184 + i * 26, y + 74 + i * 8]], 3.4); L([[x + 172, y + 128], [x + 206, y + 128]], 3.4); L([[x + 170, y + 164], [x + 194, y + 180]], 3.4); }
  if (n === 2) { let x = 170; for (let i = 0; i < 4; i++) { for (let q = 0; q < 4; q++) L([[x + q * 22, y], [x + q * 22 - 4, y + 84]]); L([[x - 16, y + 66], [x + 80, y + 14]]); x += 138; } L([[x + 14, y - 6], [x + 8, y + 96]], 6); L([[x - 24, y + 120], [x + 44, y + 116]], 4); L([[x - 20, y + 130], [x + 40, y + 127]], 4); }
  if (n === 4) { const x = 640; L([[x, y + 230], [x, y], [x + 150, y], [x + 150, y + 230], [x, y + 230]]); L([[x + 75, y], [x + 75, y + 230]], 2.4); for (let i = 0; i < 4; i++) for (const a of [16, 90]) L([[x + a, y + 26 + i * 13], [x + a + 44, y + 26 + i * 13]], 2.4); L([[x - 86, y + 236], [x - 90, y + 100], [x - 66, y + 34], [x - 40, y + 100], [x - 46, y + 236]], 7); L([[x - 74, y + 28], [x - 66, y + 4], [x - 52, y + 30]], 9); }
  if (n === 10 || n === 20) { const x = 600; for (const [i, c] of [[0, "#a02a22"], [1, "#8b8b83"], [2, "#24438f"]]) { const a = y + 40 + i * 74, q = []; L([[x - 330, a], [x - 60, a], [x - 60, a + 8], [x + 40, a + 8]], 6, c); for (let e = 0; e < 27; e++) q.push([x + 78 + Math.cos(e / 13 * TAU) * 36, a + 8 + Math.sin(e / 13 * TAU) * 34]); if (n === 10) { L(q, 4); L([[x + 44, a + 8], [x + 112, a + 8]], 3); L([[x + 78, a - 26], [x + 78, a + 42]], 3); } else { L([[x + 40, a - 22], [x + 120, a - 22], [x + 120, a + 38], [x + 40, a + 38], [x + 40, a - 22]], 4); L([[x + 80, a + 8], [x + 104, a - 30]], 6); } } }
  if (n === 11) { const x = 640; const o = (a, b, p, q, w = 4) => { const Q = []; for (let e = 0; e < 27; e++) Q.push([a + Math.cos(e / 13 * TAU) * p, b + Math.sin(e / 13 * TAU) * q]); L(Q, w); }; o(x, y + 74, 40, 56); L([[x - 34, y + 46], [x + 34, y + 46]], 3); L([[x - 40, y + 76], [x + 40, y + 76]], 3); L([[x - 34, y + 106], [x + 34, y + 106]], 3); L([[x, y + 18], [x, y + 130]], 3); L([[x - 28, y + 132], [x - 96, y + 176], [x - 118, y + 330]], 6); L([[x + 28, y + 132], [x + 96, y + 176], [x + 118, y + 330]], 6); for (const a of [-60, -14, 34]) { L([[x + a, y + 220], [x + a + 4, y + 262]], 2); L([[x + a - 9, y + 262], [x + a + 16, y + 262], [x + a + 12, y + 306], [x + a - 5, y + 306], [x + a - 9, y + 262]], 3.4); } for (let e = 0; e < 7; e++) { const a = -2.5 + e * 0.32; L([[x + Math.cos(a) * 70, y + 74 + Math.sin(a) * 80], [x + Math.cos(a) * 104, y + 74 + Math.sin(a) * 116]], 3); } }
  if (n === 22 || n === 23) { const x = 620, a = y + 170; for (let e = 0; e < 3; e++) { const Q = []; for (let i = 0; i < 16; i++) Q.push([x - 230 + i * 30, a + e * 9 + Math.sin(i * 1.1 + e) * 5]); L(Q, 3); } const g = (s, w, c) => { L([[x, a + s * 8], [x - 16, a + s * 80]], w, c); L([[x + 26, a + s * 8], [x + 34, a + s * 80]], w, c); L([[x - 18, a + s * 80], [x + 6, a + s * 160], [x + 34, a + s * 80]], w, c); const Q = []; for (let e = 0; e < 25; e++) Q.push([x + 6 + Math.cos(e / 12 * TAU) * 19, a + s * 184 + Math.sin(e / 12 * TAU) * 22]); L(Q, w, c); }; g(-0.86, 4); g(1.1, 7); }
  if (n === 6) { const x = 690; k.save(); k.globalAlpha = 0.5; for (let i = 0; i < 26; i++) { const a = x - 120 + i * 15; L([[a, y - 10 + r() * 20], [a - 20 + r() * 12, y + 300 + r() * 30]], 2.2); } k.restore(); for (let i = 0; i < 5; i++) { L([[x, y + 60], [x - 34, y + 120], [x - 38, y + 230], [x - 18, y + 330]], 7, t, 5); L([[x + 24, y + 58], [x + 56, y + 130], [x + 48, y + 240], [x + 36, y + 330]], 7, t, 5); L([[x - 4, y + 56], [x - 16, y + 14], [x + 14, y - 14], [x + 40, y + 16], [x + 26, y + 58]], 7, t, 4); } }
}
function recorta(k, r, e) { // el contorno: esquinas gastadas y, si se arrancó, el borde comido
  const P = [], borde = (x0, y0, x1, y1, roto) => { const n = roto ? 130 : 26; let a = 0; for (let i = 0; i < n; i++) { const t = i / n; a = a * 0.72 + (r() - 0.5) * (roto ? 15 : 1.6); const b = roto ? 20 + a + Math.sin(t * 9 + 1) * 7 + (r() < 0.05 ? r() * 16 : 0) : 2 + a, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny); P.push([x0 + (x1 - x0) * t + nx / l * b, y0 + (y1 - y0) * t + ny / l * b]); } };
  borde(0, 0, AN, 0, false); borde(AN, 0, AN, AL, false); borde(AN, AL, 0, AL, e.roto === 2); borde(0, AL, 0, 0, e.roto === 1);
  k.save(); k.globalCompositeOperation = "destination-in"; k.beginPath(); P.forEach((p, i) => k[i ? "lineTo" : "moveTo"](p[0], p[1])); k.closePath(); k.fill(); k.restore();
  if (e.roto) { k.save(); k.globalCompositeOperation = "source-atop"; k.lineWidth = 9; k.strokeStyle = "rgba(250,246,232,.8)"; k.lineJoin = "round"; k.beginPath(); P.filter(p => e.roto === 1 ? p[0] < 60 : p[1] > AL - 60).forEach((p, i) => k[i ? "lineTo" : "moveTo"](p[0], p[1])); k.stroke(); k.lineWidth = 2; k.strokeStyle = "rgba(110,84,44,.5)"; k.stroke(); k.restore(); }
  if (e.tipo === "rayado" || (e.tipo === "cuadro" && e.roto)) { k.save(); k.globalCompositeOperation = "destination-out"; for (const y of [0.2, 0.5, 0.8]) { k.beginPath(); k.ellipse(68, AL * y, 17, 18, 0, 0, TAU); k.fill(); } k.globalCompositeOperation = "source-atop"; k.strokeStyle = "rgba(90,66,34,.5)"; k.lineWidth = 3; for (const y of [0.2, 0.5, 0.8]) { k.beginPath(); k.ellipse(68, AL * y, 19, 20, 0, 0, TAU); k.stroke(); } k.restore(); }
}
function arrugas(k, r, e) {
  const p = e.pliegue, d = (a, b, c, h, f) => doblez(k, r, a, b, c, h, f), j = () => (r() - 0.5) * 24;
  if (p === "cruz" || p === "medio") d(0, AL / 2 + j(), AN, AL / 2 + j(), 0.8); if (p === "cruz") d(AN / 2 + j(), AL, AN / 2 + j(), 0, 0.62); if (p === "tres") { d(0, AL * 0.34 + j(), AN, AL * 0.34 + j(), 0.75); d(0, AL * 0.67 + j(), AN, AL * 0.67 + j(), 0.7); }
  for (let i = 0; i < e.arruga * 34; i++) { const x = r() * AN, y = r() * AL, a = r() * TAU, l = 90 + r() * 330 * e.arruga; d(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 0.10 + r() * 0.34 * e.arruga); }
  // una esquina que estuvo doblada
  if (r() < 0.8) { const q = 90 + r() * 90, i = r() < 0.5; d(i ? 0 : AN - q, i ? q : 0, i ? q : AN, i ? 0 : q, 0.6); }
}

function plano(k, r, mapa, o) { // lo que alguien alcanzó a dibujar: del punto donde está la hoja hasta un tablero
  const T3 = mapa.nivel === 3, t = o.meta || (mapa.fuego ? [mapa.fuego.caldera, mapa.fuego.fogon] : T3 ? mapa.metas : mapa.tableros)[o.tab], G = M.GIROS[t.g], P = 3.4, L = AN - 150, A = AL - 330; let x0 = Math.min(o.x, t.x) - P, x1 = Math.max(o.x, t.x) + P, z0 = Math.min(o.z, t.z) - P, z1 = Math.max(o.z, t.z) + P;
  // el camino, para que entre completo en el dibujo
  const c0 = M.cerca(mapa.libre, Math.floor(o.x / CEL), Math.floor(o.z / CEL), 5), cT = M.cerca(mapa.libre, Math.floor(t.fx / CEL), Math.floor(t.fz / CEL), 5), D = M.distancias(mapa.libre, cT), via = []; let c = c0; for (let n = 0; n < 900 && c !== cT; n++) { let b = c; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = c + j * N + i; if (D[q] >= 0 && D[q] < D[b]) b = q; } if (b === c) break; c = b; via.push([(c % N + 0.5) * CEL, ((c / N | 0) + 0.5) * CEL]); }
  for (const [x, z] of via) { x0 = Math.min(x0, x - 2); x1 = Math.max(x1, x + 2); z0 = Math.min(z0, z - 2); z1 = Math.max(z1, z + 2); }
  const e = Math.min(L / (x1 - x0), A / (z1 - z0), 62), ox = 75 + (L - (x1 - x0) * e) / 2, oy = 190 + (A - (z1 - z0) * e) / 2, X = x => ox + (x - x0) * e, Z = z => oy + (z - z0) * e, lap = "#2b2c33";
  const s = mapa.s, sol = (i, j) => i < 0 || j < 0 || i >= N || j >= N || s[j * N + i] === 1, a0 = Math.max(0, Math.floor(x0 / CEL)), a1 = Math.min(N, Math.ceil(x1 / CEL)), b0 = Math.max(0, Math.floor(z0 / CEL)), b1 = Math.min(N, Math.ceil(z1 / CEL));
  // solo salas por las que pasa el camino o que lo tocan: lo demás no lo vio
  const vistas = new Set(); for (const [x, z] of via.concat([[o.x, o.z], [t.fx, t.fz]])) for (let j = -7; j < 8; j += 3) for (let i = -7; i < 8; i += 3) { const v = mapa.deSala[Math.floor((z + j * 0.2) / 0.6) * mapa.NT + Math.floor((x + i * 0.2) / 0.6)]; if (v >= 0) vistas.add(v); }
  const conoce = (i, j) => { const v = mapa.deSala[Math.floor((j + 0.5) * CEL / 0.6) * mapa.NT + Math.floor((i + 0.5) * CEL / 0.6)]; return v < 0 || vistas.has(v); };
  if (mapa.hondo) { k.save(); k.strokeStyle = "rgba(38,86,130,.55)"; k.lineWidth = 2.4; for (let j = b0; j < b1; j++) for (let i = a0; i < a1; i++) if (mapa.hondo[j * N + i] && !sol(i, j) && conoce(i, j) && (i + j) % 3 === 0) { k.beginPath(); k.moveTo(X(i * CEL) + r() * 2, Z((j + 1) * CEL)); k.lineTo(X((i + 1) * CEL), Z(j * CEL) + r() * 2); k.stroke(); } k.restore(); }
  const muro = (P0, P1) => { trazo(k, r, [P0, [(P0[0] + P1[0]) / 2, (P0[1] + P1[1]) / 2], P1], 4.6, lap, 1.5); };
  for (let j = b0; j <= b1; j++) { let i0 = -1; for (let i = a0; i <= a1; i++) { const b = i < a1 && sol(i, j - 1) !== sol(i, j) && conoce(i, sol(i, j) ? j - 1 : j); if (b && i0 < 0) i0 = i; if (!b && i0 >= 0) { if (i - i0 > 1) muro([X(i0 * CEL) - 3, Z(j * CEL)], [X(i * CEL) + 3, Z(j * CEL)]); i0 = -1; } } }
  for (let i = a0; i <= a1; i++) { let j0 = -1; for (let j = b0; j <= b1; j++) { const b = j < b1 && sol(i - 1, j) !== sol(i, j) && conoce(sol(i, j) ? i - 1 : i, j); if (b && j0 < 0) j0 = j; if (!b && j0 >= 0) { if (j - j0 > 1) muro([X(i * CEL), Z(j0 * CEL) - 3], [X(i * CEL), Z(j * CEL) + 3]); j0 = -1; } } }
  if (T3) for (const j of mapa.rejas) { const a = j.eje === 0, x = X(j.x), z = Z(j.z); if (j.x < x0 || j.x > x1 || j.z < z0 || j.z > z1 || !conoce(Math.floor(j.x / CEL), Math.floor(j.z / CEL))) continue; for (let i = -2; i < 3; i++) { const d = i * 0.2 * e; trazo(k, r, a ? [[x - 11, z + d], [x + 11, z + d]] : [[x + d, z - 11], [x + d, z + 11]], 3.4, "#234394", 1); } escribe(k, r, "" + j.n, x + 16, z - 12, 60, 40, 48, "#234394", 0.1); } // las rejas, con el número de su piscina
  const adentro = q => q.x > x0 && q.x < x1 && q.z > z0 && q.z < z1 && conoce(Math.floor((q.fx || q.x) / CEL), Math.floor((q.fz || q.z) / CEL));
  for (const q of mapa.casilleros) if (adentro(q)) { const g = M.GIROS[q.g], w = Math.abs(g[1]) * 0.4 + Math.abs(g[0]) * 0.3, h = Math.abs(g[0]) * 0.4 + Math.abs(g[1]) * 0.3, a = X(q.x - w), b = Z(q.z - h), c2 = X(q.x + w), d = Z(q.z + h); trazo(k, r, [[a, b], [c2, b], [c2, d], [a, d], [a, b]], 2.6, lap, 1); trazo(k, r, [[a, b], [c2, d]], 2.2, lap, 1); }
  // el camino, a puntos
  const col = ["#a8281f", "#77776f", "#234394"][mapa.fuego ? [2, 0][o.tab] : o.tab]; k.fillStyle = col; let ult = 0; via.forEach(([x, z], i) => { if (i < 4 || i > via.length - 4) return; const d = i * CEL; if (d - ult < 13 / e) return; ult = d; k.globalAlpha = 0.85; k.beginPath(); k.ellipse(X(x) + (r() - 0.5) * 3, Z(z) + (r() - 0.5) * 3, 3.6 + r(), 3.2 + r(), 0, 0, TAU); k.fill(); }); k.globalAlpha = 1;
  { const x = X(o.x), z = Z(o.z); for (let v = 0; v < 2; v++) { trazo(k, r, [[x - 17, z - 17], [x + 17, z + 17]], 6, "#a8281f", 2); trazo(k, r, [[x + 17, z - 17], [x - 17, z + 17]], 6, "#a8281f", 2); } const lx = x > AN * 0.6 ? x - 250 : x + 26, w = "esta hoja"; k.fillStyle = "rgba(226,214,180,.8)"; k.fillRect(lx - 6, z - 34, 176, 46); escribe(k, r, w, lx, z + 4, 260, 40, 54, "#8a1f18", 0.2); }
  { const x = X(t.x + G[0] * 0.1), z = Z(t.z + G[1] * 0.1), q = []; for (let i = 0; i < 26; i++) { const a = i / 12 * TAU; q.push([x + Math.cos(a) * (34 + i * 0.3), z + Math.sin(a) * (31 + i * 0.3)]); } trazo(k, r, q, 4.4, col, 1.5); trazo(k, r, [[x + 5, z - 20], [x - 8, z + 2], [x + 7, z], [x - 6, z + 20]], 5, col, 1); const lx = Math.max(40, Math.min(AN - 330, x - 120)), lz = z > AL * 0.5 ? z + 82 : z - 48; k.fillStyle = "rgba(226,214,180,.8)"; k.fillRect(lx - 6, lz - 42, 300, 54); escribe(k, r, mapa.fuego ? ["la caldera", "el fogón"][o.tab] : o.meta ? "su maleta" : T3 ? "piscina " + t.n : [0, "tablero ", "", "", "reloj ", "torta "][mapa.nivel || 1] + (o.meta ? "" : (mapa.nivel === 5 ? ["roja", "blanca", "azul"] : ["rojo", "blanco", "azul"])[o.tab]), lx, lz, 400, 40, 62, col, 0.2); }
  escribe(k, r, mapa.fuego ? ["De aquí a la caldera, al lado de la compuerta. Los cuadros con raya son casilleros.", "De aquí al fogón viejo. Con la linterna apagada."][o.tab] : o.n === 100 ? ["", "De aquí al tablero. Los cuadros con raya son casilleros.", "", "De aquí a un tapón. Lo rayado es agua; los cuadros, sillas altas.", "De aquí a una maleta suya. Los cuadros con raya son roperos.", "De aquí a la torta. Los cuadros con raya son mesas con mantel."][mapa.nivel || 1] : ["", "Otro tablero. No vayas corriendo.", "", "Otro tapón. Por el borde, si se puede.", "Otra maleta suya. Mira hacia atrás en cada esquina.", "Otra torta. Con la vista en el piso."][mapa.nivel || 1], 70, 118, AN - 140, 56, 66, "#23252c", 0.1);
  // La flecha que ayuda a orientarse: qué tienes al frente si te paras mirando al muro más lejano
  escribe(k, r, mapa.fuego ? ["Está fría. Hay que traerle fuego.", "Ahí cuelga el farol, encendido."][o.tab] : ["", ["Este está entero: solo baja la palanca.", "A este le falta el fusible. Lleva uno."], [], [mapa.rejas && mapa.rejas.some(j => j.n === t.n) ? `Sostiene la reja ${t.n}. Vacíala y se hunde.` : "Vacíala: su agua va a la honda."], ["Tiene un botón negro cosido.", "Tiene un botón negro cosido."], ["Esta está entera: solo sóplala.", "A esta le falta la vela grande. Lleva una."]][mapa.nivel || 1][mapa.faltan[o.tab] ? 1 : 0], 80, AL - 70, AN - 160, 54, 62, "#8a1f18", 0.2);
}

const hechas = new Map(); let letra = null;
export function lista() { return letra || (letra = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('60px "Nora"', "áéñ¿"), new Promise(s => setTimeout(s, 4000))]).catch(() => {}) : Promise.resolve()); }
// n: 0..6 las de Nora; 100 y 101, los planos de este lugar
export function hoja(n, mapa) {
  const o = n >= 100 ? mapa.sueltos.find(q => q.n === n) : null, id = n >= 100 ? n + ":" + mapa.semilla : "" + n; if (hechas.has(id)) return hechas.get(id);
  if (n >= 100) for (const k of hechas.keys()) if (+k.split(":")[0] === n) hechas.delete(k);
  const e = o ? PLANO : n === ORDEN ? DE_ORDEN : estilo(n), r = M.azar(9001 + n * 17 + (o ? mapa.semilla : 0)), c = lienzo(AN, AL), k = c.getContext("2d"); papel(k, r, e); impreso(k, r, e);
  if (o) plano(k, r, mapa, o); else {
    const orden = e.tipo === "orden", x = e.tipo === "liso" ? 96 : orden ? 84 : 158, alto = e.tipo === "liso" ? 74 : e.tipo === "cuadro" ? 68 : 62, nervio = (n < 10 ? [0, 0.1, 0.25, 0.3, 0.2, 0.6, 1.2] : n < 20 ? [0.1, 0.2, 0.5, 0.3, 0.6, 0.3, 0.5] : [0, 0.4, 0.5, 0.8, 0.3, 0.2, 0])[n % 10] || 0; let y = n === ORDEN ? 326 : orden ? 300 : e.tipo === "liso" ? 170 : e.tipo === "cuadro" ? 190 : 230; const tam = [76, 74, 86, 80, 76, 75, 76][n < 10 ? n : (n % 10 + (n / 10 | 0) * 3) % 7] || 80;
    if (orden) { escribe(k, r, n === ORDEN ? "0432" : n === 1 ? "0417" : "0431", AN - 270, 104, 200, 40, 50, e.tinta, 0); escribe(k, r, n === ORDEN ? "Trastienda" : "???", AN - (n === ORDEN ? 262 : 236), 156, 200, 40, 50, e.tinta, 0); escribe(k, r, n === ORDEN ? "R. Soto" : "Nora", AN - 246, 206, 200, 40, 52, e.tinta, 0.3); }
    if (e.tipo === "rayado") y = 170 + 62;
    for (const p of texto(n)) { if (p[0] === "—") { y = escribe(k, r, p, AN * 0.52, y + 6, AN * 0.42, alto, tam * 1.1, e.tinta, nervio); trazo(k, r, [[AN * 0.52, y - alto + 24], [AN * 0.72, y - alto + 16], [AN * 0.93, y - alto + 22]], 3, e.tinta, 3); } else y = escribe(k, r, p, x, y, AN - x - 70, alto, tam, e.tinta, nervio) + alto * 0.55; }
    garabato(k, r, n, Math.min(y + (n === 0 ? 100 : n === 1 ? 40 : 0), AL - (orden || n === 22 || n === 23 ? 420 : 360)), e.tinta);
  }
  mancha(k, r, e.mancha); fibras(k, r); arrugas(k, r, e); recorta(k, r, e); hechas.set(id, c); return c;
}
// Para el piso y la mano: relieve de verdad en los dobleces
export function forma(THREE, n) {
  const w = 0.21, h = 0.297, g = new THREE.PlaneGeometry(w, h, 20, 28).rotateX(-Math.PI / 2), p = g.attributes.position, e = n >= 100 ? PLANO : n === ORDEN ? DE_ORDEN : estilo(n), r = M.azar(77 + n), a = [r() * 6, r() * 6, r() * 6], A = 0.4 + e.arruga;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w * 2, z = p.getZ(i) / h * 2; let y = 0.0012 + 0.0022 * A * (1 + Math.sin(x * 4 + a[0]) * Math.sin(z * 5 + a[1])); if (e.pliegue !== "tres") y += 0.011 * Math.abs(z) * (0.6 + 0.4 * Math.sin(a[2])); else y += 0.008 * Math.abs(Math.abs(z) - 0.33) * 1.6; if (e.pliegue === "cruz") y += 0.006 * Math.abs(x); const q = Math.max(0, x * (a[0] > 3 ? 1 : -1) + z * (a[1] > 3 ? 1 : -1) - 1.15); y += 0.05 * q * q * (0.6 + A * 0.5); p.setY(i, y); }
  g.computeVertexNormals(); return g;
}
export const chica = (n, mapa, w = 512) => { const c = lienzo(w, Math.round(w * AL / AN)), k = c.getContext("2d"); k.imageSmoothingQuality = "high"; k.drawImage(hoja(n, mapa), 0, 0, c.width, c.height); return c; };
