/* Fútbol Tapitas — las banderas, dibujadas con código.
 * No se usan los emojis porque Windows no trae los de banderas (muestra
 * las letras del país), ni imágenes para no descargar nada. Cada una llena
 * un cuadrado de −1 a 1 que la tapita recorta en redondo, así que lo que
 * va en una esquina (la estrella de Chile) se acerca al centro. Los
 * escudos chicos van simplificados: en la cancha miden cuatro píxeles. */
const TAU = Math.PI * 2;
const caja = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
/* Franjas: [color, alto relativo]… horizontales o verticales. */
const franjas = (g, vert, ...fs) => { const t = fs.reduce((a, f) => a + (f[1] || 1), 0); let p = -1; for (const [c, k = 1] of fs) { const d = 2 * k / t; vert ? caja(g, c, p, -1, d + 0.01, 2) : caja(g, c, -1, p, 2, d + 0.01); p += d; } };
const disco = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const estrella = (g, c, x, y, r, giro = 0) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = giro - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.382 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
const poli = (g, c, ps) => { g.fillStyle = c; g.beginPath(); for (const [x, y] of ps) g.lineTo(x, y); g.fill(); };
const sol = (g, x, y, r, n = 16) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, b = TAU / n * 0.32; poli(g, "#f6b40e", [[x + Math.cos(a - b) * r * 0.5, y + Math.sin(a - b) * r * 0.5], [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + b) * r * 0.5, y + Math.sin(a + b) * r * 0.5]]); } disco(g, "#f6b40e", x, y, r * 0.52); g.strokeStyle = "#85530f"; g.lineWidth = r * 0.07; g.stroke(); };
const escudo = (g, x, y, k, c, borde, centro) => { g.beginPath(); g.moveTo(x - k, y - k); g.lineTo(x + k, y - k); g.lineTo(x + k, y + k * 0.3); g.quadraticCurveTo(x + k, y + k * 1.2, x, y + k * 1.35); g.quadraticCurveTo(x - k, y + k * 1.2, x - k, y + k * 0.3); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = k * 0.28; g.strokeStyle = borde; g.stroke(); if (centro) disco(g, centro, x, y, k * 0.42); };
/* La esquina británica de Australia y Nueva Zelanda, metida hacia el centro. */
const cruces = g => { g.save(); g.beginPath(); g.rect(-1, -1, 1, 1); g.clip(); g.translate(-0.42, -0.4); g.lineCap = "butt"; for (const [c, w] of [["#fff", 0.17], ["#c8102e", 0.07]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-0.8, -0.6); g.lineTo(0.8, 0.6); g.moveTo(0.8, -0.6); g.lineTo(-0.8, 0.6); g.stroke(); } for (const [c, w] of [["#fff", 0.27], ["#c8102e", 0.15]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-1, 0); g.lineTo(1, 0); g.moveTo(0, -1); g.lineTo(0, 1); g.stroke(); } g.restore(); };
const aspa = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-1.1, -1.1); g.lineTo(1.1, 1.1); g.moveTo(1.1, -1.1); g.lineTo(-1.1, 1.1); g.stroke(); };
const nordica = (g, c, cruz, w) => { caja(g, c, -1, -1, 2, 2); caja(g, cruz, -0.25 - w / 2, -1, w, 2); caja(g, cruz, -1, -w / 2, 2, w); };
/* Una luna creciente: el arco de afuera y, de vuelta, el que la muerde. */
const luna = (g, c, x, y, r) => { const a = 0.62; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, a, TAU - a); const px = x + r * Math.cos(a), py = r * Math.sin(a), cx = x + r * 0.26, q = Math.hypot(px - cx, py), b = Math.atan2(py, px - cx); g.arc(cx, y, q, -b, b, true); g.fill(); };

const DIBUJO = {
  cl: g => { caja(g, "#fff", -1, -1, 2, 1); caja(g, "#d52b1e", -1, 0, 2, 1); caja(g, "#0039a6", -1, -1, 0.95, 1); estrella(g, "#fff", -0.42, -0.42, 0.32); },
  ar: g => { franjas(g, 0, ["#74acdf"], ["#fff"], ["#74acdf"]); sol(g, 0, 0, 0.3); },
  br: g => { caja(g, "#009b3a", -1, -1, 2, 2); poli(g, "#fedf00", [[0, -0.74], [0.88, 0], [0, 0.74], [-0.88, 0]]); disco(g, "#002776", 0, 0, 0.4); g.save(); g.beginPath(); g.arc(0, 0, 0.4, 0, TAU); g.clip(); g.beginPath(); g.arc(-0.12, 0.82, 0.86, 0, TAU); g.strokeStyle = "#fff"; g.lineWidth = 0.1; g.stroke(); g.restore(); for (const [x, y] of [[-0.2, 0.16], [0, 0.25], [0.18, 0.18], [0.04, 0.1], [-0.08, 0.3]]) disco(g, "#fff", x, y, 0.03); },
  uy: g => { franjas(g, 0, ...Array.from({ length: 9 }, (_, i) => [i % 2 ? "#0038a8" : "#fff"])); caja(g, "#fff", -1, -1, 1, 1.111); sol(g, -0.4, -0.38, 0.36); },
  pe: g => franjas(g, 1, ["#d91023"], ["#fff"], ["#d91023"]),
  co: g => franjas(g, 0, ["#fcd116", 2], ["#003893"], ["#ce1126"]),
  ec: g => { franjas(g, 0, ["#ffdd00", 2], ["#034ea2"], ["#ed1c24"]); g.fillStyle = "#e6f0f7"; g.beginPath(); g.ellipse(0, 0.02, 0.2, 0.27, 0, 0, TAU); g.fill(); g.lineWidth = 0.05; g.strokeStyle = "#8a6414"; g.stroke(); poli(g, "#5b8f5a", [[-0.17, 0.12], [0, -0.1], [0.17, 0.12], [0.1, 0.22], [-0.1, 0.22]]); g.beginPath(); g.moveTo(-0.42, -0.32); g.quadraticCurveTo(-0.12, -0.42, 0, -0.27); g.quadraticCurveTo(0.12, -0.42, 0.42, -0.32); g.lineWidth = 0.09; g.strokeStyle = "#4a3115"; g.stroke(); },
  py: g => { franjas(g, 0, ["#d52b1e"], ["#fff"], ["#0038a8"]); disco(g, "#fff", 0, 0, 0.24); g.lineWidth = 0.055; g.strokeStyle = "#11803a"; g.stroke(); estrella(g, "#e0a800", 0, 0, 0.13); },
  bo: g => { franjas(g, 0, ["#d52b1e"], ["#f9e300"], ["#007934"]); g.fillStyle = "#6fa8c9"; g.beginPath(); g.ellipse(0, 0, 0.23, 0.2, 0, 0, TAU); g.fill(); g.lineWidth = 0.06; g.strokeStyle = "#8a5a12"; g.stroke(); poli(g, "#8b5b33", [[-0.14, 0.1], [0, -0.1], [0.14, 0.1]]); },
  ve: g => { franjas(g, 0, ["#ffcc00"], ["#00247d"], ["#cf142b"]); for (let i = 0; i < 8; i++) { const a = Math.PI * (1.12 + i / 7 * 0.76); estrella(g, "#fff", Math.cos(a) * 0.52, 0.42 + Math.sin(a) * 0.6, 0.1, a + Math.PI / 2); } },
  mx: g => { franjas(g, 1, ["#006847"], ["#fff"], ["#ce1126"]); g.lineWidth = 0.07; g.strokeStyle = "#2f7d3b"; g.beginPath(); g.arc(0, 0.02, 0.24, 0.2, Math.PI - 0.2); g.stroke(); poli(g, "#7a4a1c", [[-0.05, 0.16], [-0.21, -0.06], [-0.14, -0.2], [0, -0.1], [0.08, -0.24], [0.17, -0.16], [0.12, 0.04], [0.08, 0.16]]); },
  us: g => { franjas(g, 0, ...Array.from({ length: 13 }, (_, i) => [i % 2 ? "#fff" : "#b22234"])); caja(g, "#3c3b6e", -1, -1, 1.05, 1.077); for (let f = 0; f < 4; f++) for (let c = 0; c < 4; c++) estrella(g, "#fff", -0.78 + c * 0.24 + (f % 2) * 0.06, -0.76 + f * 0.24, 0.085); },
  ca: g => { franjas(g, 1, ["#d80621"], ["#fff", 2], ["#d80621"]); poli(g, "#d80621", [[0, -0.5], [0.1, -0.3], [0.21, -0.36], [0.16, -0.08], [0.29, -0.21], [0.33, -0.12], [0.46, -0.14], [0.41, 0.02], [0.47, 0.06], [0.24, 0.25], [0.27, 0.33], [0.04, 0.29], [0.04, 0.5], [-0.04, 0.5], [-0.04, 0.29], [-0.27, 0.33], [-0.24, 0.25], [-0.47, 0.06], [-0.41, 0.02], [-0.46, -0.14], [-0.33, -0.12], [-0.29, -0.21], [-0.16, -0.08], [-0.21, -0.36], [-0.1, -0.3]]); },
  es: g => { franjas(g, 0, ["#aa151b"], ["#f1bf00", 2], ["#aa151b"]); escudo(g, -0.28, 0, 0.19, "#aa151b", "#c9a227", "#1b4fa0"); caja(g, "#c9a227", -0.42, -0.34, 0.28, 0.1); for (const x of [-0.56, -0.05]) caja(g, "#e8e4d8", x, -0.2, 0.07, 0.42); },
  fr: g => franjas(g, 1, ["#0055a4"], ["#fff"], ["#ef4135"]),
  it: g => franjas(g, 1, ["#009246"], ["#fff"], ["#ce2b37"]),
  de: g => franjas(g, 0, ["#151515"], ["#dd0000"], ["#ffce00"]),
  pt: g => { caja(g, "#ff0000", -1, -1, 2, 2); caja(g, "#006600", -1, -1, 0.8, 2); disco(g, "#ffd800", -0.2, 0, 0.36); disco(g, "#ff0000", -0.2, 0, 0.27); escudo(g, -0.2, -0.03, 0.15, "#fff", "#d00000", "#003399"); },
  gb: g => { caja(g, "#fff", -1, -1, 2, 2); caja(g, "#ce1124", -0.19, -1, 0.38, 2); caja(g, "#ce1124", -1, -0.19, 2, 0.38); },
  nl: g => franjas(g, 0, ["#ae1c28"], ["#fff"], ["#21468b"]),
  be: g => franjas(g, 1, ["#151515"], ["#fae042"], ["#ed2939"]),
  hr: g => { franjas(g, 0, ["#ff0000"], ["#fff"], ["#171796"]); for (let f = 0; f < 5; f++) for (let c = 0; c < 5; c++) caja(g, (f + c) % 2 ? "#fff" : "#e00000", -0.35 + c * 0.14, -0.38 + f * 0.15, 0.142, 0.152); g.lineWidth = 0.035; g.strokeStyle = "#a00"; g.strokeRect(-0.35, -0.38, 0.7, 0.75); },
  jp: g => { caja(g, "#fff", -1, -1, 2, 2); disco(g, "#bc002d", 0, 0, 0.5); },
  kr: g => { caja(g, "#fff", -1, -1, 2, 2); g.save(); g.rotate(0.588); disco(g, "#0047a0", 0, 0, 0.42); g.fillStyle = "#cd2e3a"; g.beginPath(); g.arc(0, 0, 0.42, Math.PI, 0); g.arc(0.21, 0, 0.21, 0, Math.PI, true); g.arc(-0.21, 0, 0.21, 0, Math.PI); g.fill(); g.restore();
    for (const [a, c] of [[-2.55, [1, 1, 1]], [-0.59, [0, 1, 0]], [2.55, [1, 0, 1]], [0.59, [0, 0, 0]]]) { g.save(); g.rotate(a); g.translate(0.66, 0); for (let i = 0; i < 3; i++) { caja(g, "#111", -0.09 + i * 0.085, -0.18, 0.055, 0.36); if (!c[i]) caja(g, "#fff", -0.1 + i * 0.085, -0.025, 0.075, 0.05); } g.restore(); } },
  ma: g => { caja(g, "#c1272d", -1, -1, 2, 2); g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU * 2 / 5; g.lineTo(Math.cos(a) * 0.5, Math.sin(a) * 0.5); } g.closePath(); g.lineWidth = 0.085; g.lineJoin = "miter"; g.strokeStyle = "#006233"; g.stroke(); },
  sn: g => { franjas(g, 1, ["#00853f"], ["#fdef42"], ["#e31b23"]); estrella(g, "#00853f", 0, 0, 0.27); },
  cr: g => franjas(g, 0, ["#002b7f"], ["#fff"], ["#ce1126", 2], ["#fff"], ["#002b7f"]),
  pa: g => { caja(g, "#fff", -1, -1, 2, 2); caja(g, "#d21034", 0, -1, 1, 1); caja(g, "#005293", -1, 0, 1, 1); estrella(g, "#005293", -0.4, -0.4, 0.27); estrella(g, "#d21034", 0.4, 0.4, 0.27); },
  ch: g => { caja(g, "#da291c", -1, -1, 2, 2); caja(g, "#fff", -0.17, -0.58, 0.34, 1.16); caja(g, "#fff", -0.58, -0.17, 1.16, 0.34); },
  ng: g => franjas(g, 1, ["#008751"], ["#fff"], ["#008751"]),
  cm: g => { franjas(g, 1, ["#007a5e"], ["#ce1126"], ["#fcd116"]); estrella(g, "#fcd116", 0, 0, 0.29); },
  gh: g => { franjas(g, 0, ["#ce1126"], ["#fcd116"], ["#006b3f"]); estrella(g, "#111", 0, 0, 0.35); },
  cn: g => { caja(g, "#de2910", -1, -1, 2, 2); estrella(g, "#ffde00", -0.36, -0.2, 0.34); for (const [x, y] of [[0.1, -0.56], [0.3, -0.34], [0.3, -0.06], [0.1, 0.16]]) estrella(g, "#ffde00", x, y, 0.12, Math.atan2(-0.2 - y, -0.36 - x) + Math.PI / 2); },
  in: g => { franjas(g, 0, ["#ff9933"], ["#fff"], ["#138808"]); g.strokeStyle = "#000088"; g.lineWidth = 0.05; g.beginPath(); g.arc(0, 0, 0.26, 0, TAU); g.stroke(); g.lineWidth = 0.018; g.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 0.25, Math.sin(a) * 0.25); } g.stroke(); disco(g, "#000088", 0, 0, 0.05); },
  id: g => franjas(g, 0, ["#e70011"], ["#fff"]),
  au: g => { caja(g, "#012169", -1, -1, 2, 2); cruces(g); estrella(g, "#fff", -0.36, 0.44, 0.23); for (const [x, y, r] of [[0.48, -0.55, 0.14], [0.26, -0.08, 0.14], [0.72, -0.14, 0.14], [0.48, 0.48, 0.14], [0.6, 0.12, 0.08]]) estrella(g, "#fff", x, y, r); },
  nz: g => { caja(g, "#012169", -1, -1, 2, 2); cruces(g); for (const [x, y] of [[0.44, -0.55], [0.2, -0.06], [0.68, -0.12], [0.44, 0.46]]) { estrella(g, "#fff", x, y, 0.18); estrella(g, "#cc142b", x, y, 0.12); } },
  jm: g => { caja(g, "#009b3a", -1, -1, 2, 2); for (const x of [-1, 1]) poli(g, "#151515", [[x, -1], [0, 0], [x, 1]]); aspa(g, "#fed100", 0.26); },
  hn: g => { franjas(g, 0, ["#18a0dc"], ["#fff"], ["#18a0dc"]); for (const [x, y] of [[0, 0], [-0.36, -0.17], [0.36, -0.17], [-0.36, 0.17], [0.36, 0.17]]) estrella(g, "#18a0dc", x, y, 0.13); },
  gt: g => { franjas(g, 1, ["#4997d0"], ["#fff"], ["#4997d0"]); g.lineWidth = 0.07; g.strokeStyle = "#3f8f4a"; g.beginPath(); g.arc(0, 0, 0.22, -0.5, Math.PI + 0.5); g.stroke(); caja(g, "#f3ead2", -0.12, -0.12, 0.24, 0.2); poli(g, "#2f8f46", [[-0.05, 0.12], [0.02, -0.2], [0.09, -0.2], [0.05, 0.16]]); },
  cu: g => { franjas(g, 0, ["#002590"], ["#fff"], ["#002590"], ["#fff"], ["#002590"]); poli(g, "#cf142b", [[-1, -1], [0.3, 0], [-1, 1]]); estrella(g, "#fff", -0.42, 0, 0.3); },
  do: g => { caja(g, "#fff", -1, -1, 2, 2); for (const [c, x, y] of [["#002d62", -1, -1], ["#ce1126", 0.15, -1], ["#ce1126", -1, 0.15], ["#002d62", 0.15, 0.15]]) caja(g, c, x, y, 0.85, 0.85); escudo(g, 0, -0.02, 0.1, "#ce1126", "#2f7d3b"); },
  se: g => nordica(g, "#006aa7", "#fecc00", 0.36),
  dk: g => nordica(g, "#c8102e", "#fff", 0.3),
  no: g => { nordica(g, "#ba0c2f", "#fff", 0.46); caja(g, "#00205b", -0.36, -1, 0.22, 2); caja(g, "#00205b", -1, -0.11, 2, 0.22); },
  pl: g => franjas(g, 0, ["#fff"], ["#dc143c"]),
  ua: g => franjas(g, 0, ["#0057b7"], ["#ffd700"]),
  at: g => franjas(g, 0, ["#ed2939"], ["#fff"], ["#ed2939"]),
  tr: g => { caja(g, "#e30a17", -1, -1, 2, 2); luna(g, "#fff", -0.2, 0, 0.46); estrella(g, "#fff", 0.38, 0, 0.21, -0.31); },
  gr: g => { franjas(g, 0, ...Array.from({ length: 9 }, (_, i) => [i % 2 ? "#fff" : "#0d5eaf"])); caja(g, "#0d5eaf", -1, -1, 1.05, 1.111); caja(g, "#fff", -0.62, -1, 0.2, 1.111); caja(g, "#fff", -1, -0.545, 1.05, 0.2); },
  sct: g => { caja(g, "#0065bd", -1, -1, 2, 2); aspa(g, "#fff", 0.32); },
  ie: g => franjas(g, 1, ["#169b62"], ["#fff"], ["#ff883e"]),
  eg: g => { franjas(g, 0, ["#ce1126"], ["#fff"], ["#151515"]); poli(g, "#c09300", [[0, -0.27], [0.07, -0.18], [0.24, -0.2], [0.2, 0.12], [0.09, 0.06], [0.12, 0.26], [-0.12, 0.26], [-0.09, 0.06], [-0.2, 0.12], [-0.24, -0.2], [-0.07, -0.18]]); },
  dz: g => { franjas(g, 1, ["#006233"], ["#fff"]); luna(g, "#d21034", -0.02, 0, 0.42); estrella(g, "#d21034", 0.17, 0, 0.2, -0.31); },
  tn: g => { caja(g, "#e70013", -1, -1, 2, 2); disco(g, "#fff", 0, 0, 0.55); luna(g, "#e70013", -0.03, 0, 0.38); estrella(g, "#e70013", 0.12, 0, 0.2, -0.31); },
  ci: g => franjas(g, 1, ["#f77f00"], ["#fff"], ["#009e60"]),
  za: g => { franjas(g, 0, ["#e03c31"], ["#001489"]); const y = (c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = "miter"; g.beginPath(); g.moveTo(-1.3, -1.25); g.lineTo(-0.12, 0); g.lineTo(-1.3, 1.25); g.moveTo(-0.2, 0); g.lineTo(1.1, 0); g.stroke(); }; y("#fff", 0.62); y("#007749", 0.38); poli(g, "#ffb81c", [[-1.1, -0.86], [-0.34, 0], [-1.1, 0.86]]); poli(g, "#151515", [[-1.1, -0.64], [-0.52, 0], [-1.1, 0.64]]); },
  ir: g => { franjas(g, 0, ["#239f40"], ["#fff"], ["#da0000"]); g.lineWidth = 0.07; g.strokeStyle = "#da0000"; g.beginPath(); g.arc(-0.02, 0, 0.19, 2.2, 4.4); g.stroke(); g.beginPath(); g.arc(0.02, 0, 0.19, -1.25, 0.95); g.stroke(); caja(g, "#da0000", -0.035, -0.22, 0.07, 0.42); },
  qa: g => { caja(g, "#8a1538", -1, -1, 2, 2); poli(g, "#fff", [[-1, -1], ...Array.from({ length: 19 }, (_, i) => [i % 2 ? -0.12 : -0.42, -1 + i / 9]), [-1, 1]]); },
  vn: g => { caja(g, "#da251d", -1, -1, 2, 2); estrella(g, "#ffff00", 0, 0.03, 0.58); },
  th: g => franjas(g, 0, ["#ef3340"], ["#fff"], ["#2d2a4a", 2], ["#fff"], ["#ef3340"]),
  ph: g => { franjas(g, 0, ["#0038a8"], ["#ce1126"]); poli(g, "#fff", [[-1, -1], [0.45, 0], [-1, 1]]); sol(g, -0.4, 0, 0.3, 8); }
};

/* El resto va en un idioma mínimo: cada palabra es una figura, con su letra,
   su color y sus números, y se pintan en orden. `hrwb` son tres franjas
   (con número, su alto); `*w,x,y,r` una estrella; `q` rectángulo, `p`
   polígono, `o` disco, `O` aro, `d` sector, `t` triángulo del asta, `m` luna,
   `S` sol, `E` escudo, `C` `N` `P` `x` `X` cruces, `/` y `\\` diagonales, `A`
   águila, `H` estrella de seis puntas, `4` `6` `8` estrellas de otras puntas,
   `j` el cantón británico. `=au` copia otra. */
const TINTA = { w: "#ffffff", k: "#151515", r: "#d0142c", R: "#8a1538", b: "#0b3fa0", n: "#012169", c: "#4fa9e2", g: "#087a43", y: "#fcd116", o: "#f58220", e: "#c9982a", s: "#7a4a1c" };
const MAS = {
  bs: "hcyc tk,.35",
  bb: "vbyb qk,-.05,-.4,.1,.85 qk,-.3,-.05,.6,.1 qk,-.3,-.35,.09,.35 qk,.21,-.35,.09,.35",
  bz: "hr1b8r1 ow,0,0,.52 og,0,0,.4 ow,0,0,.32 os,0,0,.16",
  ag: "hr pk,-1,-1,1,-1,0,1 pb,-.58,-.15,.58,-.15,0,1 pw,-.4,.2,.4,.2,0,1 Sy,0,-.17,.38",
  dm: "hg qy,-.21,-1,.14,2 qk,-.07,-1,.14,2 qw,.07,-1,.14,2 qy,-1,-.21,2,.14 qk,-1,-.07,2,.14 qw,-1,.07,2,.14 or,0,0,.36 *g,0,0,.22",
  gd: "hr py,-.75,-.6,.75,-.6,0,0 py,-.75,.6,.75,.6,0,0 pg,-.75,-.6,0,0,-.75,.6 pg,.75,-.6,0,0,.75,.6 or,0,0,.27 *y,0,0,.24 *y,-.4,-.78,.12 *y,.4,-.78,.12 *y,-.4,.78,.12 *y,.4,.78,.12",
  gy: "hg pw,-1,-1,1,0,-1,1 py,-1,-.84,.86,0,-1,.84 pk,-1,-1,.1,0,-1,1 pr,-1,-.84,-.04,0,-1,.84",
  ht: "hbr qw,-.33,-.28,.66,.56 qg,-.22,.05,.44,.12 pg,0,-.2,.16,0,-.16,0 qs,-.03,-.1,.06,.2",
  kn: "hg pr,1,-1,1,1,-1,1 /y,.62 /k,.46 *w,-.3,.3,.18 *w,.3,-.3,.18",
  lc: "hc pw,0,-.72,.5,.6,-.5,.6 pk,0,-.52,.4,.6,-.4,.6 py,0,0,.5,.6,-.5,.6",
  vc: "vb1y2g1 pg,-.22,-.4,-.05,-.12,-.22,.16,-.39,-.12 pg,.22,-.4,.39,-.12,.22,.16,.05,-.12 pg,0,-.04,.17,.24,0,.52,-.17,.24",
  ni: "hbwb py,0,-.26,.27,.2,-.27,.2 pc,0,-.16,.17,.14,-.17,.14 pg,-.12,.14,0,-.02,.12,.14",
  sv: "hbwb Og,0,0,.23,.07 py,0,-.15,.14,.1,-.14,.1",
  sr: "hg2w1r4w1g2 *y,0,0,.38",
  tt: "hr \\w,.62 \\k,.42",
  pr: "hrwrwr tb,.3 *w,-.42,0,.3",
  cw: "hb qy,-1,.22,2,.24 *w,-.45,-.5,.15 *w,-.16,-.2,.22",
  aw: "hc qy,-1,.3,2,.12 qy,-1,.54,2,.12 4w,-.32,-.36,.42 4r,-.32,-.36,.32",
  bm: "hr j Ewg,.45,.1,.26",
  gl: "hwr dr,-.18,0,.5,4,8 dw,-.18,0,.5,0,4",
  ru: "hwbr",
  by: "hr2g1 qw,-1,-1,.42,2 pr,-.79,-.95,-.65,-.7,-.79,-.45,-.93,-.7 pr,-.79,-.25,-.65,0,-.79,.25,-.93,0 pr,-.79,.45,-.65,.7,-.79,.95,-.93,.7",
  rs: "hrbw Ery,-.25,-.08,.26 qw,-.29,-.2,.08,.4 qw,-.41,-.07,.32,.08",
  ro: "vbyr",
  bg: "hwgr",
  hu: "hrwg",
  cz: "hwr tb,.1",
  sk: "hwbr Erw,-.28,-.02,.3 qw,-.31,-.24,.07,.42 qw,-.42,-.14,.29,.06 qw,-.44,.01,.33,.06",
  si: "hwbr Ebr,-.4,-.32,.2 pw,-.55,-.16,-.4,-.4,-.25,-.16",
  ba: "hb py,-.35,-1,.75,-1,.75,.85 *w,-.5,-.8,.13 *w,-.32,-.47,.13 *w,-.14,-.14,.13 *w,.04,.19,.13 *w,.22,.52,.13",
  mk: "hr py,-1,-.2,0,0,-1,.2 py,1,-.2,0,0,1,.2 py,-.2,-1,0,0,.2,-1 py,-.2,1,0,0,.2,1 py,-1,-.75,0,0,-.75,-1 py,1,-.75,0,0,.75,-1 py,-1,.75,0,0,-.75,1 py,1,.75,0,0,.75,1 or,0,0,.34 oy,0,0,.28",
  me: "hr Oy,0,0,.94,.12 Ae,0,0,.6",
  al: "hr Ak,0,0,.78",
  xk: "hb pe,-.3,-.12,-.05,-.32,.22,-.05,.28,.15,.02,.45,-.1,.2,-.28,.12 *w,-.5,-.42,.1 *w,-.31,-.52,.1 *w,-.1,-.57,.1 *w,.1,-.57,.1 *w,.31,-.52,.1 *w,.5,-.42,.1",
  md: "vbyr As,0,0,.4 Erb,0,.02,.12",
  ee: "hbkw",
  lv: "hR2w1R2",
  lt: "hygr",
  fi: "hw Nb,.36",
  is: "hb Nw,.44 Nr,.22",
  fo: "hw Nb,.44 Nr,.24",
  lu: "hrwc",
  li: "hbr py,-.55,-.18,-.62,-.5,-.42,-.36,-.3,-.58,-.18,-.36,.02,-.5,-.05,-.18",
  mc: "hrw",
  sm: "hwc Ecy,0,-.02,.24 Og,0,0,.36,.06",
  ad: "vbyr Ery,0,0,.22 qy,-.01,-.2,.2,.2 qy,-.2,0,.2,.2",
  va: "vyw Xe,.42,.05,.3 oe,.42,-.3,.1",
  mt: "vwr Pg,-.45,-.45,.2,.1",
  cy: "hw po,-.55,-.02,-.3,-.22,.1,-.24,.55,-.48,.3,-.12,.05,.14,-.3,.16 Og,0,.3,.36,.07,1,3",
  wls: "hwg pr,-.72,.1,-.5,-.36,-.3,-.2,-.12,-.55,.18,-.3,.4,-.12,.72,-.32,.6,.06,.34,.14,.42,.48,.18,.48,.08,.2,-.2,.2,-.22,.48,-.46,.48,-.4,.12",
  nir: "hw Cr,.34 6w,0,0,.36 qr,-.08,-.14,.16,.28",
  ge: "hw Cr,.24 Pr,-.5,-.5,.15,.09 Pr,.5,-.5,.15,.09 Pr,-.5,.5,.15,.09 Pr,.5,.5,.15,.09",
  am: "hrbo",
  az: "hcrg mw,-.1,0,.23 *w,.2,0,.14",
  gi: "hw2r1 pr,-.5,.2,-.5,-.35,-.3,-.35,-.3,-.15,-.12,-.15,-.12,-.6,.12,-.6,.12,-.15,.3,-.15,.3,-.35,.5,-.35,.5,.2 py,-.05,.2,.05,.2,.05,.62,-.05,.62",
  ao: "hrk Oy,-.05,0,.32,.1,-1.6,1.8 *y,-.02,-.1,.17 \\y,0",
  bj: "hyr qg,-1,-1,.85,2",
  bw: "hc6w1k3w1c6",
  bf: "hrg *y,0,0,.32",
  bi: "hr pg,-1,-1,0,0,-1,1 pg,1,-1,0,0,1,1 xw,.26 ow,0,0,.42 6r,0,-.2,.13 6r,-.18,.12,.13 6r,.18,.12,.13",
  cv: "hb6w1r1w1b3 *y,-.25,-.12,.11 *y,.05,-.02,.11 *y,.22,.24,.11 *y,.16,.52,.11 *y,-.08,.7,.11 *y,-.42,.7,.11 *y,-.66,.52,.11 *y,-.72,.24,.11 *y,-.55,-.02,.11",
  cf: "hbwgy qr,-.16,-1,.32,2 *y,-.45,-.72,.2",
  td: "vbyr",
  km: "hywrb tg,.15 mw,-.52,0,.3 *w,-.32,-.18,.08 *w,-.3,-.06,.08 *w,-.3,.07,.08 *w,-.32,.19,.08",
  cg: "hg pr,1,-1,1,1,-1,1 /y,.6",
  cd: "hc /y,.56 /r,.38 *y,-.42,-.42,.28",
  dj: "hcg tw,.1 *r,-.48,0,.24",
  gq: "hgwr tc,-.4 Ewg,.12,0,.18",
  er: "hgc pr,-1,-1,1,0,-1,1 Oy,-.42,0,.3,.06 qy,-.45,-.2,.06,.42",
  sz: "hb3y1r8y1b3 pw,-.55,0,-.3,-.24,.3,-.24,.55,0,.3,.24,-.3,.24 pk,-.55,0,-.3,-.24,0,-.24,0,.24,-.3,.24 qs,-.8,-.03,1.6,.06",
  et: "hgyr ob,0,0,.42 *y,0,0,.34",
  ga: "hgyb",
  gm: "hr6w1b4w1g6",
  gn: "vryg",
  gw: "hyg qr,-1,-1,.85,2 *k,-.5,0,.26",
  ke: "hk6w1r6w1g6 Erw,0,-.05,.26 qk,-.04,-.3,.08,.6",
  ls: "hb3w4g3 pk,0,-.36,.1,-.12,.3,.22,-.3,.22,-.1,-.12",
  lr: "hrwrwrwrwrwr qb,-1,-1,.95,.92 *w,-.42,-.42,.28",
  ly: "hr1k2g1 mw,-.08,0,.26 *w,.2,0,.15",
  mg: "hrg qw,-1,-1,.75,2",
  mw: "hkrg dr,0,-.34,.3,4,8 pr,-.5,-.34,-.3,-.44,-.3,-.34 pr,.5,-.34,.3,-.44,.3,-.34 pr,0,-.8,.07,-.55,-.07,-.55 pr,-.4,-.7,-.2,-.55,-.28,-.48 pr,.4,-.7,.2,-.55,.28,-.48",
  ml: "vgyr",
  mr: "hr1g4r1 Oy,0,-.12,.4,.12,.35,2.8 *y,0,-.22,.2",
  mu: "hrbyg",
  mz: "hg6w1k6w1y6 tr,.1 *y,-.5,0,.3 qw,-.62,.0,.24,.1",
  na: "hb pg,1,-1,1,1,-1,1 /w,.62 /r,.42 Sy,-.42,-.42,.32",
  ne: "howg oo,0,0,.24",
  rw: "hc2y1g1 Sy,.32,-.5,.3",
  st: "hg2y3g2 tr,-.35 *k,-.02,0,.2 *k,.48,0,.2",
  sc: "hg py,-1,1,-1,-1,1,-1 pb,-1,1,-1,-1,-.3,-1 pr,-1,1,1,-1,1,-.1 pw,-1,1,1,-.1,1,.45 py,-1,1,-.3,-1,.4,-1 pr,-1,1,.4,-1,1,-1,1,-.25",
  sl: "hgwb",
  so: "hc *w,0,.04,.5",
  ss: "hk6w1r6w1g6 tc,.1 *y,-.48,0,.3",
  sd: "hrwk tg,-.35",
  tz: "hg pc,1,-1,1,1,-1,1 /y,.66 /k,.46",
  tg: "hgygyg qr,-1,-1,1,1.2 *w,-.42,-.38,.3",
  ug: "hkyrkyr ow,0,0,.32 pk,-.08,-.24,.06,-.1,.16,.1,-.12,.12 qr,-.02,.08,.06,.18",
  zm: "hg qr,.05,-.1,.26,1.2 qk,.31,-.1,.26,1.2 qo,.57,-.1,.4,1.2 po,.0,-.5,.3,-.36,.45,-.5,.6,-.36,.88,-.48,.6,-.22,.3,-.22",
  zw: "hgyrkryg tw,.05 *r,-.5,0,.32 ae,-.5,0,.2",
  eh: "hkwg tr,-.25 mr,.12,0,.22 *r,.34,0,.12",
  kp: "hb3w1r9w1b3 ow,-.2,0,.42 *r,-.2,.02,.4",
  af: "vkrg Ow,0,0,.3,.07 pw,-.16,.16,-.16,-.04,0,-.2,.16,-.04,.16,.16",
  sa: "hg qw,-.5,.16,1,.07 pw,-.5,.12,-.62,.2,-.5,.28 qw,.36,.08,.06,.24",
  bh: "hr pw,-1,-1,-.42,-1,-.1,-.8,-.42,-.6,-.1,-.4,-.42,-.2,-.1,0,-.42,.2,-.1,.4,-.42,.6,-.1,.8,-.42,1,-1,1",
  bd: "hg or,-.1,0,.5",
  bn: "hy pw,-1,-.75,1,.1,1,.5,-1,-.35 pk,-1,-.35,1,.5,1,.8,-1,-.05 Or,0,-.02,.24,.09,.2,2.95 qr,-.04,-.42,.08,.66",
  bt: "hy po,1,-1,1,1,-1,1 pw,-.6,.5,-.42,.2,-.2,.28,-.02,-.04,.2,0,.36,-.34,.62,-.46,.5,-.2,.34,.12,.12,.2,-.06,.42,-.3,.46",
  kh: "hb1r2b1 pw,-.52,.3,-.52,.12,-.4,.12,-.4,-.12,-.3,-.24,-.2,-.12,-.2,.02,-.1,.02,-.1,-.2,0,-.36,.1,-.2,.1,.02,.2,.02,.2,-.12,.3,-.24,.4,-.12,.4,.12,.52,.12,.52,.3",
  kz: "hc Sy,0,-.12,.38 Oy,0,-.12,.55,.07,.35,2.8",
  kg: "hr Sy,0,0,.58 or,0,0,.22 Xy,0,0,.17",
  kw: "hgwr pk,-1,-1,-.45,-.333,-.45,.333,-1,1",
  la: "hr1b2r1 ow,0,0,.38",
  lb: "hr1w2r1 pg,0,-.42,.14,-.2,.3,-.12,.18,-.04,.38,.1,.2,.12,.42,.3,-.42,.3,-.2,.12,-.38,.1,-.18,-.04,-.3,-.12,-.14,-.2 qs,-.05,.28,.1,.14",
  my: "hrwrwrwrwrwrwrw qb,-1,-1,1.1,1.15 my,-.5,-.38,.3 *y,-.22,-.38,.2",
  mv: "hr qg,-.62,-.5,1.24,1 mw,.05,0,.34",
  mn: "vrbr qy,-.68,-.3,.07,.62 qy,-.42,-.3,.07,.62 oy,-.51,-.02,.11 qy,-.58,.16,.14,.06 py,-.51,-.62,-.42,-.42,-.6,-.42",
  mm: "hygr *w,0,.05,.6",
  np: "hw pb,-.62,-.95,.72,-.05,-.1,-.05,.72,.85,-.62,.85 pr,-.52,-.76,.42,-.14,-.34,-.14,.48,.76,-.52,.76 ow,-.28,-.36,.12 8w,-.24,.4,.24",
  om: "hwrg qr,-1,-1,.65,2 Xw,-.62,-.5,.16",
  pk: "hg qw,-1,-1,.5,2 mw,.15,.05,.4 *w,.42,-.2,.16",
  ps: "hkwg tr,-.2",
  sg: "hrw mw,-.42,-.42,.3 *w,-.08,-.6,.09 *w,.1,-.46,.09 *w,.03,-.25,.09 *w,-.18,-.25,.09 *w,-.25,-.46,.09",
  lk: "hy qg,-.9,-.85,.28,1.7 qo,-.62,-.85,.28,1.7 qR,-.26,-.85,1.2,1.7 py,.0,.44,.05,.05,.0,-.3,.16,-.44,.3,-.3,.5,-.1,.68,-.36,.72,.1,.66,.44,.5,.44,.48,.16,.24,.16,.2,.44",
  sy: "hgwk *r,-.45,0,.2 *r,0,0,.2 *r,.45,0,.2",
  tw: "hr qb,-1,-1,1.1,1.1 8w,-.4,-.4,.38 ob,-.4,-.4,.2 ow,-.4,-.4,.16",
  tj: "hr2w3g2 py,-.26,.16,-.26,-.06,-.12,.06,0,-.16,.12,.06,.26,-.06,.26,.16",
  tl: "hr ty,.45 tk,.05 *w,-.52,0,.26",
  tm: "hg qR,-.7,-1,.4,2 oy,-.5,-.55,.13 oy,-.5,0,.13 oy,-.5,.55,.13 mw,.25,-.3,.28 *w,.5,-.42,.09 *w,.55,-.22,.09",
  uz: "hc6r1w6r1g6 mw,-.42,-.55,.2 *w,-.12,-.5,.09 *w,.08,-.5,.09 *w,.28,-.5,.09 *w,.08,-.7,.09 *w,.28,-.7,.09",
  ae: "hgwk qr,-1,-1,.6,2",
  ye: "hrwk",
  iq: "hrwk qg,-.5,-.1,.26,.2 qg,-.12,-.1,.24,.2 qg,.24,-.1,.26,.2 qw,-.42,-.1,.05,.12 qw,.0,-.1,.05,.12 qw,.34,-.1,.05,.12",
  jo: "hkwg tr,.0 *w,-.55,0,.2",
  il: "hw qb,-1,-.68,2,.24 qb,-1,.44,2,.24 Hb,0,0,.34",
  hk: "hr ow,0,-.3,.19 ow,.29,-.09,.19 ow,.18,.25,.19 ow,-.18,.25,.19 ow,-.29,-.09,.19 *r,0,0,.16",
  fj: "hc j Ewr,.42,.08,.28 qr,.38,-.12,.08,.44",
  pg: "hk pr,-1,-1,1,-1,1,1 *w,-.45,.12,.12 *w,-.62,.38,.12 *w,-.28,.38,.12 *w,-.4,.68,.13 py,.12,-.42,.32,-.5,.4,-.28,.66,-.32,.48,-.1,.56,.14,.32,-.04",
  ws: "hr qb,-1,-1,1.05,1.05 *w,-.4,-.66,.14 *w,-.62,-.42,.14 *w,-.18,-.42,.14 *w,-.4,-.14,.16 *w,-.28,-.3,.08",
  to: "hr qw,-1,-1,1,1 Pr,-.42,-.42,.26,.16",
  vu: "hrg qy,-1,-.14,2,.28 qk,-1,-.2,2,.08 qk,-1,.12,2,.08 qy,-1,-.09,2,.18 tk,.05 Oy,-.52,0,.24,.09",
  sb: "hb pg,1,-1,1,1,-1,1 /y,.2 *w,-.62,-.62,.13 *w,-.22,-.62,.13 *w,-.42,-.42,.13 *w,-.62,-.22,.13 *w,-.22,-.24,.13",
  ki: "hr1b1 qw,-1,.18,2,.1 qw,-1,.44,2,.1 qw,-1,.7,2,.1 Sy,0,.02,.42 qb,-1,.05,2,.13 py,-.4,-.62,-.1,-.5,.05,-.66,.3,-.56,.05,-.5,-.08,-.42",
  nr: "hb qy,-1,-.1,2,.2 8w,-.35,.46,.28",
  fm: "hc *w,0,-.52,.19 *w,0,.52,.19 *w,-.52,0,.19 *w,.52,0,.19",
  mh: "hb po,-1,.75,1,-.75,1,-.35 pw,-1,.75,1,-.35,1,.05 8w,-.4,-.35,.36",
  pw: "hc oy,-.1,0,.48",
  tv: "hc j *y,.2,.6,.12 *y,.45,.42,.12 *y,.62,.1,.12 *y,.4,-.02,.12 *y,.66,-.28,.12 *y,.42,-.46,.12",
  ck: "hn j *w,.45,-.4,.1 *w,.69,-.28,.1 *w,.76,0,.1 *w,.69,.28,.1 *w,.45,.4,.1 *w,.2,.28,.1 *w,.13,0,.1 *w,.2,-.28,.1",
  hm: "=au"
};
const puntas = (g, c, n, x, y, r, k) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 2 * n; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
const diagonal = (g, c, w, s) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-1.2, 1.2 * s); g.lineTo(1.2, -1.2 * s); g.stroke(); };
const AGUILA = [0, -0.3, 0.1, -0.55, 0.3, -0.62, 0.22, -0.42, 0.14, -0.24, 0.4, -0.4, 0.9, -0.5, 0.8, -0.1, 0.62, 0.22, 0.24, 0.14, 0.46, 0.6, 0.16, 0.46, 0, 0.95];
function figura(g, f) {
  const k = f[0], c = TINTA[f[1]], n = f.split(",").slice(1).map(Number), [x, y, r, q] = n;
  if (k === "h" || k === "v") franjas(g, k === "v", ...[...f.slice(1).matchAll(/([a-zA-Z])(\d*)/g)].map(m => [TINTA[m[1]], Number(m[2]) || 1]));
  else if (k === "q") caja(g, c, x, y, r, q);
  else if (k === "p") poli(g, c, n.reduce((a, v, i) => (i % 2 ? a[a.length - 1].push(v) : a.push([v]), a), []));
  else if (k === "t") poli(g, c, [[-1.05, -1.05], [x, 0], [-1.05, 1.05]]);
  else if (k === "o") disco(g, c, x, y, r);
  else if (k === "O") { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.arc(x, y, r, n[4] || 0, n[5] === undefined ? TAU : n[5]); g.stroke(); }
  else if (k === "d") { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, n[3] * Math.PI / 4, n[4] * Math.PI / 4); g.fill(); }
  else if (k === "*") estrella(g, c, x, y, r);
  else if (k === "4" || k === "6" || k === "8") puntas(g, c, k === "8" ? 12 : Number(k), x, y, r, k === "4" ? 0.3 : 0.55);
  else if (k === "H") for (const s of [1, -1]) { g.strokeStyle = c; g.lineWidth = r * 0.17; g.lineJoin = "miter"; g.beginPath(); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 * s + i * TAU / 3; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.stroke(); }
  else if (k === "S") { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, b = 0.13; poli(g, c, [[x + Math.cos(a - b) * r * 0.5, y + Math.sin(a - b) * r * 0.5], [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + b) * r * 0.5, y + Math.sin(a + b) * r * 0.5]]); } disco(g, c, x, y, r * 0.54); }
  else if (k === "m") luna(g, c, x, y, r);
  else if (k === "E") escudo(g, n[0], n[1], n[2], c, TINTA[f[2]]);
  else if (k === "A") poli(g, c, [...AGUILA.reduce((a, v, i) => (i % 2 ? a[a.length - 1].push(y + v * r) : a.push([x + v * r]), a), []), ...AGUILA.reduce((a, v, i) => (i % 2 ? a[a.length - 1].push(y + v * r) : a.push([x - v * r]), a), []).reverse()]);
  else if (k === "C") { caja(g, c, -n[0] / 2, -1, n[0], 2); caja(g, c, -1, -n[0] / 2, 2, n[0]); }
  else if (k === "N") { caja(g, c, -0.25 - n[0] / 2, -1, n[0], 2); caja(g, c, -1, -n[0] / 2, 2, n[0]); }
  else if (k === "P") { caja(g, c, x - q / 2, y - r, q, 2 * r); caja(g, c, x - r, y - q / 2, 2 * r, q); }
  else if (k === "x") aspa(g, c, n[0]);
  else if (k === "X") { g.strokeStyle = c; g.lineWidth = r * 0.3; g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x + r, y + r); g.moveTo(x + r, y - r); g.lineTo(x - r, y + r); g.stroke(); }
  else if (k === "/" || k === "\\") { if (n[0]) diagonal(g, c, n[0], k === "/" ? 1 : -1); }
  else if (k === "j") cruces(g);
}
/** Pinta la bandera `id` en el cuadrado de −1 a 1. Devuelve si existe. */
export function pintaBandera(g, id) {
  if (DIBUJO[id]) { DIBUJO[id](g); return true; }
  const t = MAS[id];
  if (!t) return false;
  if (t[0] === "=") return pintaBandera(g, t.slice(1));
  g.lineCap = "butt"; for (const f of t.split(" ")) figura(g, f);
  return true;
}
