/* ============================================================
   El Topo — las escenas: intro, muerte, expulsión y final.

   Son dibujos animados cortos que tapan la pantalla. La pantalla llama
   en cada cuadro a `elenco.escena(g, w, h, ms, op)` con los ms desde que
   empezó; aquí no hay reloj propio ni DOM, así que una escena se puede
   pintar en cualquier instante (así se hacen las capturas).

     op.tipo = "tecnico" { yo, otros }    todos llegan saltando a la huerta
             | "topo"    { yo }           se abre el disfraz bajo el foco
             | "muerte"  { yo, por }      te atacan y sales volando
             | "expulsa" { yo, rol, otros }  se lo traga la Lombriz Ascensor
             | "fin"     { ganan, pierden, topos }
     Los colores van como índice 0..9 (asiento).

   `E` = { vivo, topoReal, estallido, sombra, colores } lo pone el elenco.
   Todo se dibuja en un escenario de 480 de ancho con el piso en y = 0.
   ============================================================ */
import { TINTA, TAU, azarMano, curva, lerp, lim, ovalo, poli, rebota, suave, trazo } from "./topo-mano.js";

const tramo = (ms, a, b) => lim((ms - a) / (b - a));
const llena = (g, col, w = 3) => { g.fillStyle = col; g.fill(); if (w) trazo(g, w); };

/* Cuánto dura cada una (ms): la pantalla usa estos números. */
export const TP_ESCENA_MS = { tecnico: 4600, topo: 4800, muerte: 4600, expulsa: 5200, fin: 6500 };

/* ---------- el fondo: capas planas, como cartulinas ---------- */
const TEMAS = {
  huerta: { cielo: "#3b1d55", capas: ["#4c2768", "#5f3278", "#7a4384"], luz: ["#8b4f8c", "#b8708b", "#e8a37c"], suelo: "#6b3d3a", pasto: "#7cc552", pasto2: "#4d9440" },
  topo: { cielo: "#1f0d33", capas: ["#2c1244", "#3b1757", "#4a1c66"], luz: ["#5d2277", "#8a2f8c", "#c9428f"], suelo: "#3a1c3f", pasto: "#6a3a86", pasto2: "#46245f" },
  noche: { cielo: "#241040", capas: ["#301a52", "#3f2463", "#553177"], luz: ["#64408a", "#7f58a0", "#a57fb8"], suelo: "#44294f", pasto: "#5c8f6a", pasto2: "#3c6a56" },
  fiesta: { cielo: "#5a2a62", capas: ["#70356e", "#8b4478", "#a85a7c"], luz: ["#c97a7c", "#eda577", "#ffd487"], suelo: "#7a4636", pasto: "#93d65a", pasto2: "#5aa545" }
};
const fondos = new Map();
function fondo(g, w, h, s, piso, tema) {
  const clave = tema + w + "x" + h; let c = fondos.get(clave);
  if (!c) {
    if (fondos.size > 3) fondos.delete(fondos.keys().next().value);
    c = typeof document === "undefined" ? null : document.createElement("canvas");
    if (!c) return;
    c.width = w; c.height = h; pintaFondo(c.getContext("2d"), w, h, s, piso, TEMAS[tema]); fondos.set(clave, c);
  }
  g.drawImage(c, 0, 0);
}
function pintaFondo(g, w, h, s, piso, T) {
  g.fillStyle = T.cielo; g.fillRect(0, 0, w, h);
  g.save(); g.translate(w / 2, piso); g.scale(s, s);
  const X = w / 2 / s + 20, A = piso / s + 20, B = (h - piso) / s + 20;
  /* La luz: discos planos que tiemblan. */
  [[250, 0], [190, 1], [128, 2]].forEach(([r, i]) => { g.fillStyle = T.luz[i]; g.globalAlpha = 0.55; ovalo(g, 0, -92, r, r * 0.74, 31 + i, 0.05, 16); g.fill(); });
  g.globalAlpha = 1;
  /* Vetas de tierra a los lados: tres cartulinas recortadas. */
  T.capas.forEach((col, i) => {
    for (const e of [-1, 1]) {
      const pp = [], b = 246 - i * -46;
      for (let k = 0; k <= 9; k++) { const y = -A + (A + 10) * k / 9; pp.push([e * (b - 34 * Math.sin(k / 9 * Math.PI) - 40 * (k / 9) + (azarMano(i * 7 + e, k, 3) - 0.5) * 34), y]); }
      g.beginPath(); g.moveTo(e * (X + 400), -A); for (const q of pp) g.lineTo(q[0], q[1]); g.lineTo(e * (X + 400), 10); g.closePath(); g.lineJoin = "round"; llena(g, col, i === 2 ? 4 : 2.4);
      for (let k = 0; k < 6; k++) { const y = -A + azarMano(i, k, 9 + e) * A, x = e * (b + 26 + azarMano(i, k, 5) * 120); ovalo(g, x, y, 7 + azarMano(k, i) * 10, 5 + azarMano(k, i, 2) * 6, k + i * 9, 0.14, 8); llena(g, i % 2 ? T.capas[0] : T.luz[0], 2); }
    }
  });
  /* Techo con raíces que cuelgan. */
  const tp = [[-X, -A - 10]]; for (let k = 0; k <= 16; k++) { const x = -X + 2 * X * k / 16; tp.push([x, -Math.min(A, 262) + 10 + Math.abs(x) * -0.05 + (azarMano(k, 4) - 0.5) * 22]); } tp.push([X, -A - 10]);
  g.beginPath(); g.moveTo(-X, -A - 30); tp.forEach(q => g.lineTo(q[0], q[1])); g.lineTo(X, -A - 30); g.closePath(); llena(g, T.capas[1], 4);
  for (let k = 0; k < 11; k++) {
    const x = -X + (k + 0.5) / 11 * 2 * X + (azarMano(k, 8) - 0.5) * 24, y = -Math.min(A, 262), l = 34 + azarMano(k, 3) * 60, d = (azarMano(k, 6) - 0.5) * 34;
    const r = () => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + d, y + l * 0.4, x - d, y + l * 0.7, x + d * 0.7, y + l); };
    r(); trazo(g, 8); r(); trazo(g, 4, "#c98d6a"); if (k % 2) { g.beginPath(); g.moveTo(x, y + l * 0.5); g.quadraticCurveTo(x - 12, y + l * 0.6, x - 14, y + l * 0.82); trazo(g, 5); g.beginPath(); g.moveTo(x, y + l * 0.5); g.quadraticCurveTo(x - 12, y + l * 0.6, x - 14, y + l * 0.82); trazo(g, 2.2, "#c98d6a"); }
  }
  /* Setas gigantes de fondo, solo siluetas pintadas. */
  for (const [x, a, r, col] of [[-186, 104, 52, "#c65a86"], [196, 132, 60, "#8a5fc9"], [-240, 62, 38, "#e0915a"], [250, 70, 40, "#d0618a"]]) {
    g.beginPath(); g.moveTo(x - 9, 6); g.quadraticCurveTo(x - 5, -a * 0.6, x - 8, -a); g.lineTo(x + 8, -a); g.quadraticCurveTo(x + 6, -a * 0.6, x + 11, 6); g.closePath(); llena(g, "#e3bfa6", 3);
    poli(g, [[x - r, -a + 6], [x - r * 0.86, -a - r * 0.42], [x, -a - r * 0.8], [x + r * 0.86, -a - r * 0.42], [x + r, -a + 6], [x, -a + 13]], x, 1); llena(g, col, 3);
    g.fillStyle = "rgba(255,240,214,0.75)"; for (const [px, py, q] of [[-0.5, -0.2, 0.14], [0.1, -0.48, 0.17], [0.56, -0.14, 0.12]]) { ovalo(g, x + px * r, -a + py * r, q * r, q * r * 0.8, px * 9 + x, 0.1, 8); g.fill(); }
  }
  /* El suelo: tierra, piedras y pasto en mechones. */
  const su = []; for (let k = 0; k <= 14; k++) su.push([-X + 2 * X * k / 14, -6 + (azarMano(k, 21) - 0.5) * 5]);
  g.beginPath(); g.moveTo(-X, B); su.forEach(q => g.lineTo(q[0], q[1])); g.lineTo(X, B); g.closePath(); llena(g, T.suelo, 4);
  for (let k = 0; k < 26; k++) { const x = -X + azarMano(k, 31) * 2 * X, y = 24 + azarMano(k, 32) * B; ovalo(g, x, y, 5 + azarMano(k, 33) * 12, 4 + azarMano(k, 34) * 6, k, 0.14, 8); llena(g, k % 3 ? T.capas[2] : "#c79a80", 2); }
  g.beginPath(); g.moveTo(-X, 16); for (let k = 0; k <= 60; k++) { const x = -X + 2 * X * k / 60; g.lineTo(x, k % 2 ? -7 - azarMano(k, 41) * 8 : 13 + azarMano(k, 42) * 6); } g.lineTo(X, -12); g.lineTo(-X, -12); g.closePath(); g.fillStyle = T.pasto2; g.fill();
  g.beginPath(); g.moveTo(-X, 8); for (let k = 0; k <= 44; k++) g.quadraticCurveTo(-X + 2 * X * (k + 0.5) / 44, 15 + azarMano(k, 51) * 5, -X + 2 * X * (k + 1) / 44, 7); g.lineTo(X, -8); for (let k = 44; k >= 0; k--) { const x = -X + 2 * X * k / 44; g.lineTo(x + 4, -15 - azarMano(k, 52) * 9); g.lineTo(x - 2, -8); } g.closePath(); llena(g, T.pasto, 3);
  g.restore();
}

/* ---------- adornos que se mueven ---------- */
function esporas(g, ms, n, X, A, col) { for (let i = 0; i < n; i++) { const f = (ms / (5200 + i * 170) + azarMano(i, 1)) % 1; g.globalAlpha = Math.sin(f * Math.PI) * 0.85; g.fillStyle = col; g.beginPath(); g.arc((azarMano(i, 2) - 0.5) * 2 * X + Math.sin(f * 8 + i) * 14, 6 - f * A, 1.4 + azarMano(i, 3) * 2, 0, TAU); g.fill(); } g.globalAlpha = 1; }
function rayos(g, ms, n, r0, r1, col, giro = 0.00016) { g.fillStyle = col; for (let i = 0; i < n; i++) { const a = i / n * TAU + ms * giro, d = 0.6 / n * TAU / 2 * (0.7 + azarMano(i, 5) * 0.6); g.beginPath(); g.moveTo(Math.cos(a - d * 0.2) * r0, Math.sin(a - d * 0.2) * r0); g.lineTo(Math.cos(a - d) * r1, Math.sin(a - d) * r1); g.lineTo(Math.cos(a + d) * r1, Math.sin(a + d) * r1); g.closePath(); g.fill(); } }
/* Líneas de velocidad desde los bordes hacia el centro, como en una viñeta. */
function vineta(g, ms, col, r0) { const s = Math.floor(ms / 70); g.fillStyle = col; for (let i = 0; i < 46; i++) { const a = (i + azarMano(s, i)) / 46 * TAU, r = r0 * (0.9 + azarMano(s, i, 2) * 0.5), d = 0.012 + azarMano(s, i, 3) * 0.03; g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.75); g.lineTo(Math.cos(a - d) * 900, Math.sin(a - d) * 900); g.lineTo(Math.cos(a + d) * 900, Math.sin(a + d) * 900); g.closePath(); g.fill(); } }
function confeti(g, ms, X, A) { for (let i = 0; i < 60; i++) { const f = (ms / (2600 + i * 31) + azarMano(i, 1)) % 1, x = (azarMano(i, 2) - 0.5) * 2 * X + Math.sin(f * 9 + i) * 16, y = -A + f * (A + 20); g.save(); g.translate(x, y); g.rotate(f * 9 + i); g.scale(1, Math.cos(f * 20 + i)); g.fillStyle = ["#ff5f7e", "#ffd84f", "#5fe0c8", "#7fa8ff", "#ff9d4a", "#c58bff"][i % 6]; g.beginPath(); if (i % 3) g.roundRect(-4, -2.6, 8, 5.2, 1.6); else g.arc(0, 0, 3.4, 0, TAU); g.fill(); trazo(g, 1.2); g.restore(); } }

/* El círculo negro que se abre o se cierra, como en los dibujos antiguos. k: 0 cerrado, 1 abierto. */
function iris(g, w, h, x, y, k, col = "#160824") {
  if (k >= 1) return; const R = Math.hypot(w, h), r = Math.max(0, k * k * R);
  g.fillStyle = col; g.beginPath(); g.rect(0, 0, w, h); if (r > 0.5) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU, true); } g.fill();
  if (r > 0.5) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.lineWidth = Math.max(3, r * 0.03); g.strokeStyle = "#ffd98a"; g.stroke(); }
}
function farol(g, x, y, ms, i) {
  g.save(); g.translate(x, y); g.rotate(Math.sin(ms / 900 + i) * 0.12); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 46); trazo(g, 3); g.translate(0, 58);
  g.globalAlpha = 0.28 + 0.05 * Math.sin(ms / 130 + i); g.fillStyle = "#ffdf8a"; ovalo(g, 0, 0, 44, 42, Math.floor(ms / 160) + i, 0.05, 12); g.fill(); g.globalAlpha = 1;
  ovalo(g, 0, 0, 13, 15, i, 0.04, 10); llena(g, "#ffe59a", 3); g.beginPath(); g.moveTo(-8, -13); g.quadraticCurveTo(0, -22, 8, -13); g.closePath(); llena(g, "#8a5b36", 2.6);
  g.fillStyle = "#ff9d3a"; g.beginPath(); g.moveTo(0, -7 + Math.sin(ms / 90 + i)); g.quadraticCurveTo(6, 3, 0, 7); g.quadraticCurveTo(-6, 3, 0, -7 + Math.sin(ms / 90 + i)); g.fill(); g.restore();
}

/* ---------- la Lombriz Ascensor ---------- */
function lombriz(g, ms, alto, boca, bulto, triste) {
  /* Cuerpo desde abajo hasta `alto` (px sobre el piso); la boca mira hacia arriba. `bulto` 0..1: lo que baja por dentro. */
  const n = 13, an = 46, L = alto + 150, x = i => Math.sin(ms / 380 + i * 0.5) * 7 * (i / n);
  const izq = [], der = [];
  for (let i = 0; i <= n; i++) { const y = 150 - L * i / n, b = bulto >= 0 ? Math.exp(-Math.pow((i / n - (1 - bulto)) * 7, 2)) * 22 : 0, r = an + b + (i % 2 ? 2.5 : -2.5) + boca * (i === n ? 16 : i === n - 1 ? 7 : 0); izq.push([x(i) - r, y]); der.push([x(i) + r, y]); }
  g.beginPath(); curva(g, [...izq, ...der.reverse()], true); llena(g, "#ff9fae", 4.5);
  g.save(); g.clip(); g.fillStyle = "rgba(190,60,110,0.4)"; g.beginPath(); curva(g, [...izq.map(q => [q[0] + 66, q[1]]), [160, -alto - 30], [160, 170]], true); g.fill();
  g.beginPath(); for (let i = 1; i < n; i++) { const y = 150 - L * i / n; g.moveTo(x(i) - 74, y - 4); g.quadraticCurveTo(x(i), y + 13, x(i) + 74, y - 4); } trazo(g, 2.6, "#d9567f"); g.restore();
  const cy = -alto, cx = x(n), R = an + 14 * boca;
  /* La boca, abierta como un tubo, con encías y dos ojos saltones. */
  if (boca > 0.02) {
    ovalo(g, cx, cy, R, 12 + boca * 9, 5, 0.03, 14); llena(g, "#ffc2c9", 4.5); ovalo(g, cx, cy + 1, R - 10, 7 + boca * 7, 6, 0.03, 14); llena(g, "#4a1030", 3);
  } else { ovalo(g, cx, cy + 4, an + 1, 20, 5, 0.03, 14); llena(g, "#ffb4bf", 4.5); g.beginPath(); g.moveTo(cx - 20, cy + 12); g.quadraticCurveTo(cx, cy + 24, cx + 20, cy + 10); trazo(g, 4); g.fillStyle = "rgba(255,80,120,.5)"; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(cx + e * 33, cy + 14, 7, 4, 0, 0, TAU); g.fill(); } }
  for (const e of [-1, 1]) {
    const ox = cx + e * (22 + boca * 26), oy = cy - (boca > 0.02 ? 6 : 12) + 20 * boca; ovalo(g, ox, oy, 12, 14, 9 + e, 0.03, 12); llena(g, "#fff", 3.6);
    g.fillStyle = TINTA; g.beginPath(); g.arc(ox - e * 2, oy - 2 - boca * 3, 5, 0, TAU); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(ox - e * 2 + 1.6, oy - 4 - boca * 3, 1.7, 0, TAU); g.fill();
    if (triste) { g.beginPath(); g.moveTo(ox - 11, oy - 15 - e * 3); g.lineTo(ox + 11, oy - 15 + e * 3); trazo(g, 4); }
  }
}
/* Medio borde del hoyo, para que lo que sale quede «adentro». */
function hoyo(g, r, delante, k = 1) {
  if (k <= 0) return; g.save(); g.scale(k, k);
  if (!delante) { ovalo(g, 0, 4, r + 13, 23, 4, 0.05, 16); llena(g, "#a56a44", 4); ovalo(g, 0, 5, r, 16, 5, 0.04, 16); g.fillStyle = "#1a0a20"; g.fill(); }
  else { g.beginPath(); g.ellipse(0, 5, r + 5, 18, 0, 0.08, Math.PI - 0.08); trazo(g, 17); g.beginPath(); g.ellipse(0, 5, r + 5, 18, 0, 0.08, Math.PI - 0.08); trazo(g, 10, "#b87a50"); for (let i = 0; i < 7; i++) { const a = 0.3 + i * 0.42; ovalo(g, Math.cos(a) * (r + 6), 7 + Math.sin(a) * 18, 6, 4, i, 0.15, 7); llena(g, i % 2 ? "#8a5236" : "#d59a6a", 2); } }
  g.restore();
}

/* ============================================================
   Las escenas.
   ============================================================ */
export function pintaEscena(E, g, w, h, ms, op) {
  /* En un lienzo alto (celular) la escena sube, para que el texto de abajo no la tape. */
  const s = Math.min(w / 400, h / 330), piso = Math.min(h * (/fin|expulsa/.test(op.tipo) ? 0.75 : 0.66), h / 2 + 96 * s), X = w / 2 / s, A = piso / s;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const esc = f => { g.save(); g.translate(w / 2, piso); g.scale(s, s); f(); g.restore(); };
  /* Un personaje: los pies en (x, y) del escenario, `z` de grande. `id` separa sus resortes. */
  const quien = (id, x, y, z, m) => {
    g.save(); g.translate(x, y); g.scale(z, z); g.fillStyle = "rgba(30,8,44,0.42)";
    if (m.anim !== "cuerpo" && m.anim !== "cae") { ovalo(g, 1.5, 1, 15, 4.6, 3, 0.04, 10); g.fill(); }
    E.vivo(g, { dir: "s", anim: "quieto", desde: 0, ...m, x: x / z, y: y / z }, ms, "e" + id); g.restore();
  };
  const F = { tecnico, topo, muerte, expulsa, nadie, fin }[op.tipo] || tecnico;
  F({ E, g, w, h, s, piso, X, A, ms, op, esc, quien });
  g.restore();
}

/* Todos llegan saltando a la huerta y saludan; en el fondo, algo los mira. */
function tecnico({ g, w, h, s, piso, X, A, ms, op, esc, quien }) {
  fondo(g, w, h, s, piso, "huerta");
  esc(() => {
    g.save(); g.translate(0, -96); g.globalAlpha = 0.16; rayos(g, ms, 14, 40, 300, "#ffe9a8"); g.restore();
    for (const [x, i] of [[-120, 0], [120, 1], [-X + 34, 2], [X - 34, 3]]) farol(g, x, -Math.min(A, 262) + 8, ms, i);
    esporas(g, ms, 26, X, A, "#ffeaa0");
    /* Los demás, en dos filas detrás de mí. */
    const ot = op.otros || [], n = ot.length;
    ot.map((c, i) => { const fila = i % 2, k = Math.floor(i / 2), e = i % 4 < 2 ? -1 : 1, lug = Math.floor(i / 4); return { c, i, x: e * (fila ? 58 + lug * 72 + 20 : 74 + lug * 72) * (n > 6 ? 0.9 : 1) + e * fila * 18, y: fila ? -14 : 0, k, e }; })
      .sort((a, b) => a.y - b.y).forEach(({ c, i, x, y, e }) => {
        const a = tramo(ms, 120 + i * 90, 1000 + i * 90), v = suave(a), px = lerp(e * (X + 60), x, v), ll = a >= 1;
        const gesto = ["saluda", "gana", "baila", "quieto"][i % 4], d0 = 1500 + i * 130;
        const m = !ll ? { anim: "camina", dir: e < 0 ? "e" : "o", desde: 0 } : ms > d0 && ms < d0 + 2200 ? { anim: gesto, dir: "s", desde: d0 } : { anim: "quieto", dir: "s", desde: 0 };
        quien(i, px, y, 1.5, { ...m, color: c });
      });
    /* Yo caigo del cielo al centro. */
    const c = tramo(ms, 500, 900); if (c > 0) {
      const y = lerp(-A - 60, 8, c * c), ap = ms > 900 ? tramo(ms, 900, 1250) : 0;
      quien("yo", 0, y, 2.25, { color: op.yo, dir: "s", anim: c < 1 ? "boton" : ms < 1500 ? "quieto" : ms < 3000 ? "saluda" : "gana", desde: c < 1 ? 380 : ms < 1500 ? 900 : ms < 3000 ? 1500 : 3000 });
      if (ap > 0 && ap < 1) { g.globalAlpha = 1 - ap; for (let i = 0; i < 10; i++) { const a = Math.PI * i / 9, r = 26 + ap * 46; ovalo(g, Math.cos(a) * r, 8 - Math.sin(a) * r * 0.24, 9 * (1 - ap * 0.5), 8 * (1 - ap * 0.5), i, 0.12, 8); llena(g, "#ffe6c0", 2); } g.globalAlpha = 1; }
    }
    /* Unos ojos rosados en la oscuridad, casi al final. */
    const o = Math.min(tramo(ms, 2700, 2850), 1 - tramo(ms, 3900, 4000)), pes = ms > 3300 && ms < 3420 ? 0.1 : 1;
    if (o > 0) for (const e of [-1, 1]) { g.save(); g.translate(-X * 0.62 + e * 9, -118); g.scale(1, o * pes); g.rotate(e * 0.35); g.fillStyle = "#ff5fae"; g.beginPath(); g.ellipse(0, 0, 6, 4.4, 0, 0, TAU); g.fill(); g.restore(); }
  });
  iris(g, w, h, w / 2, piso - 50 * s, tramo(ms, 0, 620));
}

/* Un Champi cualquiera… hasta que mira a los lados y se abre el disfraz. */
function topo({ E, g, w, h, s, piso, X, A, ms, op, esc, quien }) {
  fondo(g, w, h, s, piso, "topo");
  const abre = tramo(ms, 1650, 1950), sac = ms > 1650 && ms < 2300 ? (azarMano(Math.floor(ms / 30), 1) - 0.5) * 12 * (1 - tramo(ms, 1650, 2300)) : 0;
  esc(() => {
    g.translate(sac, sac * 0.5);
    if (abre > 0) { g.save(); g.translate(0, -76); rayos(g, ms * 3, 16, 10, 520, "rgba(255,70,160,0.34)"); vineta(g, ms, "rgba(24,6,40,0.6)", 190); g.restore(); }
    else { g.fillStyle = "rgba(255,236,170,0.24)"; g.beginPath(); g.moveTo(-16, -A - 10); g.lineTo(16, -A - 10); g.lineTo(84, 6); g.lineTo(-84, 6); g.closePath(); g.fill(); ovalo(g, 0, 6, 84, 15, 3, 0.03, 16); g.fill(); }
    esporas(g, ms, 16, X, A, "#ff9fe0");
    if (abre <= 0) {
      const v = suave(tramo(ms, 200, 1000));
      quien("yo", lerp(-X - 50, 0, v), 6, 2.7, v < 1 ? { color: op.yo, anim: "camina", dir: "e" } : { color: op.yo, anim: ms > 1450 ? "ataca" : "quieto", dir: ms < 1200 ? "e" : ms < 1420 ? "o" : "s", desde: ms > 1450 ? 1450 : 0 });
    } else {
      /* El disfraz cae a los lados y él se ríe, enorme. */
      const k = rebota(tramo(ms, 1650, 2200)), ri = ms > 2300 ? Math.abs(Math.sin(ms / 95)) : 0;
      g.save(); g.fillStyle = "rgba(10,2,20,0.5)"; ovalo(g, 0, 8, 74 * k, 13, 3, 0.04, 14); g.fill();
      g.translate(0, 6 - ri * 5); g.scale(3.5 * (0.4 + 0.6 * k) * (1 + ri * 0.025), 3.5 * (0.2 + 0.8 * k) * (1 - ri * 0.035)); E.topoReal(g, Math.floor(ms / 110) % 5, ms < 2600 ? 0.9 : Math.sin(ms / 240) * 0.7, { mx: Math.sin(ms / 500) * 1.4 }); g.restore();
      const c = tramo(ms, 1650, 2500), y = -40 - Math.sin(c * Math.PI) * 90 + c * 44;
      quienPlano(E, g, op.yo, -40 - c * 92, y, 2.1, -c * 5.6, ms);
      if (ms < 2250) { g.globalAlpha = 1 - tramo(ms, 1950, 2250); E.estallido(g, 0, -76, 110 + abre * 60, 13, ms / 500, "#ffe46b", 4); E.estallido(g, 0, -76, 64 + abre * 40, 11, -ms / 400, "#fff", 8); g.globalAlpha = 1; }
      if (ms > 2500) for (let i = 0; i < 3; i++) { const f = (ms / 900 + i / 3) % 1, e = i % 2 ? 1 : -1; g.save(); g.translate(e * (70 + f * 52), -120 - f * 36 - i * 8); g.rotate(e * 0.2); g.globalAlpha = Math.sin(f * Math.PI); g.font = `900 ${20 + i * 3}px 'Grandstander','Baloo 2',system-ui,sans-serif`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 7; g.strokeStyle = TINTA; g.strokeText("¡JA!", 0, 0); g.fillStyle = "#ffe46b"; g.fillText("¡JA!", 0, 0); g.restore(); }
    }
  });
  if (ms > 1640 && ms < 1760) { g.fillStyle = "rgba(255,255,255,0.8)"; g.fillRect(0, 0, w, h); }
  iris(g, w, h, w / 2, piso - 60 * s, tramo(ms, 0, 420));
}
/* El disfraz vacío, dando vueltas. */
function quienPlano(E, g, color, x, y, z, giro, ms) { g.save(); g.translate(x, y); g.rotate(giro); g.scale(z, z); g.translate(0, 26); E.vivo(g, { color, dir: "s", anim: "cuerpo", desde: 0, x: 0, y: 0 }, ms, "vacio"); g.restore(); }

/* Silbando tranquilo… */
function muerte({ E, g, w, h, s, piso, X, A, ms, op, esc, quien }) {
  fondo(g, w, h, s, piso, "noche");
  const g0 = 1250, sac = ms > g0 && ms < g0 + 420 ? (azarMano(Math.floor(ms / 30), 1) - 0.5) * 16 * (1 - tramo(ms, g0, g0 + 420)) : 0;
  esc(() => {
    g.translate(sac, sac * 0.6);
    if (ms > g0 - 160 && ms < g0 + 520) { g.save(); g.translate(10, -50); vineta(g, ms, "#ff3f7e", 120); vineta(g, ms + 40, "#fff2c8", 170); g.restore(); }
    esporas(g, ms, 14, X, A, "#cbb8ff");
    /* El que viene por detrás. */
    const v = suave(tramo(ms, 150, 850)), hu = suave(tramo(ms, g0 + 700, g0 + 1500)), ax = lerp(lerp(-X - 40, -46, v), X + 70, hu);
    quien("por", ax, 2, 2.2, { color: op.por || 0, dir: "e", anim: v < 1 || (hu > 0 && hu < 1) ? "camina" : ms < g0 - 380 ? "quieto" : "ataca", desde: v < 1 || hu > 0 ? 0 : g0 - 380 });
    if (ms < g0) { quien("yo", 34, 4, 2.2, { color: op.yo, dir: ms > 1080 ? "o" : "e", anim: ms > 1080 ? "boton" : "quieto", desde: ms > 1080 ? 900 : 0 });
      if (ms < 1000) for (let i = 0; i < 2; i++) { const f = (ms / 800 + i / 2) % 1; g.save(); g.globalAlpha = 1 - f; g.translate(66 + f * 24 + i * 5, -84 - f * 34); g.beginPath(); g.moveTo(3, 0); g.lineTo(3, -14); g.lineTo(11, -11); trazo(g, 6); g.beginPath(); g.moveTo(3, 0); g.lineTo(3, -14); g.lineTo(11, -11); trazo(g, 2.8, "#fff0b8"); ovalo(g, 0, 1, 5, 4, i, 0.04, 8); llena(g, "#fff0b8", 2.2); g.restore(); } }
    else {
      const f = tramo(ms, g0, g0 + 1700);
      quien("yo", 44, 4, 2.4, f < 1 ? { color: op.yo, dir: "e", anim: "cae", desde: g0 } : { color: op.yo, anim: "cuerpo" });
      /* El fantasmita que se despide. */
      const q = tramo(ms, g0 + 1700, g0 + 2900); if (q > 0) { g.save(); g.globalAlpha = Math.min(1, q * 2) * 0.9; quien("alma", 44 + Math.sin(q * 5) * 10, 4 - suave(q) * 44, 1.7 + q * 0.2, { color: op.yo, anim: "fantasma" }); g.restore(); }
    }
  });
  if (ms > g0 && ms < g0 + 90) { g.fillStyle = "#fff"; g.fillRect(0, 0, w, h); }
  iris(g, w, h, w / 2, piso - 40 * s, tramo(ms, 0, 350));
}

/* La Lombriz Ascensor: sube, abre la boca, traga y se va. Con `rol` = "topo" antes se cae el disfraz. */
function expulsa({ E, g, w, h, s, piso, X, A, ms, op, esc, quien }) {
  fondo(g, w, h, s, piso, op.rol === "topo" ? "topo" : "noche");
  const T = { hoyo: 500, sube: 1500, traga: 2650, baja: 3300 }, rev = op.rol === "topo", tiem = ms > T.hoyo - 300 && ms < T.sube ? (azarMano(Math.floor(ms / 40), 2) - 0.5) * 5 : 0;
  esc(() => {
    g.translate(tiem, 0);
    esporas(g, ms, 14, X, A, "#e6c8ff");
    /* Los testigos. */
    (op.otros || []).slice(0, 6).forEach((c, i) => { const e = i % 2 ? 1 : -1, k = Math.floor(i / 2); quien("o" + i, e * (112 + k * 40), -8 + (k % 2) * 8, 1.35, { color: c, dir: e < 0 ? "e" : "o", anim: ms < T.hoyo ? "acusa" : ms > T.baja ? (rev ? "gana" : "llora") : "quieto", desde: ms < T.hoyo ? 0 : ms > T.baja ? T.baja : 0 }); });
    const kh = rebota(tramo(ms, T.hoyo, T.hoyo + 380)) * (1 - tramo(ms, 4300, 4600));
    hoyo(g, 62, false, kh);
    const sube = rebota(tramo(ms, T.hoyo + 350, T.sube)), baja = suave(tramo(ms, T.baja, 4350)), alto = -120 + sube * 176 + (ms > T.traga ? 36 * suave(tramo(ms, T.traga, T.traga + 220)) : 0) - baja * 260;
    const boca = tramo(ms, T.sube - 250, T.sube) * (1 - tramo(ms, T.traga + 40, T.traga + 220)), cae = tramo(ms, T.traga - 100, T.traga + 180);
    g.save(); g.beginPath(); g.rect(-400, -600, 800, 606); g.ellipse(0, 5, 62, 15, 0, 0, Math.PI); g.clip();
    const pers = () => {
      /* Sobre el hoyo queda pataleando en el aire; luego adentro. */
      if (cae >= 1) return; const y = ms < T.hoyo ? 4 : lerp(4, -92, rebota(tramo(ms, T.hoyo + 380, T.sube))) + cae * cae * 60;
      if (rev && ms > 2050) { const k = rebota(tramo(ms, 2050, 2350)); g.save(); g.translate(0, y - 6 * Math.abs(Math.sin(ms / 70))); g.scale(2.1 * (1 - cae * 0.5), 2.1 * k * (1 - cae * 0.4)); E.topoReal(g, Math.floor(ms / 90) % 5, -Math.abs(Math.sin(ms / 80)), { mx: Math.sin(ms / 60) * 2 }); g.restore(); if (ms < 2500) { g.globalAlpha = 1 - tramo(ms, 2250, 2500); E.estallido(g, 0, y - 44, 70, 11, ms / 300, "#ffe46b", 4); g.globalAlpha = 1; } }
      else quien("yo", 0, y, 2.2 * (1 - cae * 0.4), { color: op.yo, dir: "s", anim: ms < T.hoyo ? "pierde" : "llora", desde: ms < T.hoyo ? 0 : Math.floor((ms - T.hoyo) / 2000) * 2000 + T.hoyo });
    };
    if (kh > 0.3 && ms > T.hoyo + 350) lombriz(g, ms, alto, boca, ms > T.traga + 200 ? tramo(ms, T.traga + 200, T.baja + 500) : -1, !rev);
    if (cae > 0 && cae < 1) { /* Adentro de la boca: solo se ve lo que asoma. */ g.save(); g.beginPath(); g.rect(-200, -600, 400, 600 - alto + 4); g.clip(); pers(); g.restore(); } else pers();
    g.restore();
    hoyo(g, 62, true, kh);
    if (rev && ms > 2050) { const c = tramo(ms, 2050, 2900); quienPlano(E, g, op.yo, 40 + c * 62, -90 - Math.sin(c * Math.PI) * 60 + c * 80, 1.7, c * TAU, ms); }
    /* El sombrero queda arriba, y un «burp». */
    if (ms > 3500 && ms < 4500) { const f = tramo(ms, 3500, 3750); g.save(); g.translate(76, -Math.max(20, alto) - 34); g.scale(rebota(f), rebota(f)); g.rotate(0.12); ovalo(g, 0, 0, 40, 21, 3, 0.05, 14); llena(g, "#fff6e2", 3.4); g.font = "900 19px 'Grandstander','Baloo 2',system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = TINTA; g.fillText("¡Burp!", 0, 7); g.restore(); }
  });
  iris(g, w, h, w / 2, piso - 50 * s, tramo(ms, 0, 350));
}

/* Nadie sale: la lombriz se asoma, mira a los dos lados y se devuelve con hambre. */
function nadie({ g, w, h, s, piso, X, A, ms, op, esc, quien }) {
  fondo(g, w, h, s, piso, "noche");
  esc(() => {
    esporas(g, ms, 14, X, A, "#e6c8ff");
    (op.otros || []).slice(0, 8).forEach((c, i) => { const e = i % 2 ? 1 : -1, k = Math.floor(i / 2), x = e * (104 + k * 38); quien("o" + i, x, -8 + (k % 2) * 8, 1.4, { color: c, dir: ms < 1000 || (ms > 1500 && ms < 3000) ? (e < 0 ? "e" : "o") : "s", anim: ms > 3500 ? "gana" : ms > 700 && ms < 1500 && !k ? "boton" : "quieto", desde: ms > 3500 ? 3500 + i * 60 : ms > 700 && ms < 1500 && !k ? 700 : 0 }); });
    const kh = rebota(tramo(ms, 350, 750)) * (1 - tramo(ms, 4200, 4550)), alto = -120 + rebota(tramo(ms, 700, 1300)) * 196 - suave(tramo(ms, 3150, 3900)) * 200;
    hoyo(g, 62, false, kh);
    g.save(); g.beginPath(); g.rect(-400, -600, 800, 606); g.ellipse(0, 5, 62, 15, 0, 0, Math.PI); g.clip();
    if (kh > 0.3 && ms > 700) { const mira = ms > 1400 && ms < 3150 ? Math.sin((ms - 1400) / 1750 * TAU) : 0; g.translate(mira * 9, 0); g.rotate(mira * 0.09); lombriz(g, ms, alto, 0, -1, ms > 2700); }
    g.restore(); hoyo(g, 62, true, kh);
    if (ms > 2500 && ms < 3500) { const f = rebota(tramo(ms, 2500, 2750)); g.save(); g.translate(82, -Math.max(20, alto) - 44); g.scale(f, f); g.rotate(0.1); ovalo(g, 0, 0, 52, 22, 3, 0.05, 14); llena(g, "#fff6e2", 3.4); g.font = "900 17px 'Grandstander','Baloo 2',system-ui,sans-serif"; g.textAlign = "center"; g.fillStyle = TINTA; g.fillText("¿Y mi cena?", 0, 6); g.restore(); }
  });
  iris(g, w, h, w / 2, piso - 50 * s, tramo(ms, 0, 350));
}

/* El podio: los que ganan bailan con confeti; los que pierden, a un lado. */
function fin({ E, g, w, h, s, piso, X, A, ms, op, esc, quien }) {
  fondo(g, w, h, s, piso, op.topos ? "topo" : "fiesta");
  esc(() => {
    g.save(); g.translate(0, -100); g.globalAlpha = 0.24; rayos(g, ms, 18, 20, 520, op.topos ? "#ff6fc0" : "#fff1b0"); g.restore();
    for (const [x, i] of [[-130, 0], [130, 1]]) farol(g, x, -Math.min(A, 262) + 8, ms, i);
    const G = op.ganan || [], P = op.pierden || [];
    /* Una seta gigante de escenario. */
    const alza = rebota(tramo(ms, 150, 900)), ry = -46 * alza;
    g.beginPath(); g.moveTo(-34, 14); g.quadraticCurveTo(-24, -10, -30, ry + 8); g.lineTo(30, ry + 8); g.quadraticCurveTo(24, -10, 36, 14); g.closePath(); llena(g, "#ffe8cd", 4);
    const an = op.topos ? 96 : Math.min(150, 66 + G.length * 13);
    poli(g, [[-an, ry + 13], [-an * 0.94, ry - 8], [-an * 0.5, ry - 15], [an * 0.5, ry - 15], [an * 0.94, ry - 8], [an, ry + 13], [0, ry + 25]], 7, 1); llena(g, op.topos ? "#a04bd0" : "#ff5f6e", 4.5);
    g.fillStyle = "#fff3dc"; for (const [x, r] of [[-0.7, 9], [-0.3, 7], [0.12, 10], [0.55, 8], [0.84, 6]]) { ovalo(g, x * an, ry + 7 + Math.abs(x) * -3, r, r * 0.56, r + x, 0.08, 9); g.fill(); }
    const top = ry - 8;
    if (op.topos) {
      (G.length ? G : [0]).slice(0, 2).forEach((c, i, L) => {
        const x = L.length > 1 ? (i ? 44 : -44) : 0, b = Math.abs(Math.sin(ms / 170 + i * 1.5)); g.save(); g.translate(x, top - b * 12); g.rotate(Math.sin(ms / 340 + i) * 0.12); g.scale(2.3 * (1 + (1 - b) * 0.06), 2.3 * (0.94 + b * 0.08) * Math.min(1, alza)); E.topoReal(g, Math.floor(ms / 110) % 5, Math.sin(ms / 170 + i) * 0.8, { mx: Math.sin(ms / 400) * 1.5 });
        /* Corona. */ g.translate(0, -43); g.rotate(-0.12); g.beginPath(); g.moveTo(-10, 2); g.lineTo(-12, -9); g.lineTo(-5, -3); g.lineTo(0, -12); g.lineTo(5, -3); g.lineTo(12, -9); g.lineTo(10, 2); g.closePath(); llena(g, "#ffd84f", 1.8); g.restore();
        quien("d" + i, x + (i || L.length < 2 ? 66 : -66), top + 8, 1.2, { color: c, anim: "cuerpo" });
      });
    } else {
      const n = G.length, an2 = Math.min(44, (an * 2 - 40) / Math.max(1, n));
      G.map((c, i) => ({ c, i, x: (i - (n - 1) / 2) * an2, y: i % 2 ? top - 5 : top + 3 })).sort((a, b) => a.y - b.y).forEach(({ c, i, x, y }) => { const d = 300 + i * 90, v = tramo(ms, d, d + 380); if (v > 0) quien("g" + i, x, y - (1 - v) * (1 - v) * 220, n > 6 ? 1.3 : 1.55, { color: c, anim: i % 3 === 1 ? "baila" : "gana", desde: i % 3 === 1 ? Math.floor(Math.max(0, ms - d) / 2400) * 2400 + d : i * 95 }); });
    }
    /* Los que perdieron, abajo a los costados. */
    P.slice(0, 9).forEach((c, i) => {
      const e = i % 2 ? 1 : -1, k = Math.floor(i / 2), x = e * (an + 26 + k * 34);
      if (!op.topos) { /* El topo, descubierto y amarrado. */ g.save(); g.translate(x + e * 14, 8); g.rotate(Math.sin(ms / 120) * 0.04); g.scale(1.75, 1.75); E.topoReal(g, Math.floor(ms / 150) % 5, -0.2, { mx: -e * 1.5 }); g.beginPath(); for (const y of [-9, -5]) { g.moveTo(-17, y); g.quadraticCurveTo(0, y + 5, 17, y); } trazo(g, 4.4); g.beginPath(); for (const y of [-9, -5]) { g.moveTo(-17, y); g.quadraticCurveTo(0, y + 5, 17, y); } trazo(g, 2.2, "#e8c98a"); g.restore(); }
      else quien("p" + i, x, k % 2 ? -6 : 8, 1.2, { color: c, anim: i % 3 ? "llora" : "pierde", desde: Math.floor(ms / 2000) * 2000 });
    });
    if (!op.topos) confeti(g, ms, X, A); else esporas(g, ms, 26, X, A, "#ff9fe0");
  });
  iris(g, w, h, w / 2, piso - 60 * s, tramo(ms, 0, 500));
}
