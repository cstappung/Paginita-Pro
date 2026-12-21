/* ============================================================
   El Topo — los muebles y las estaciones de La Huerta de Abajo.

   Cada cosa es un dibujo propio, no una caja con un ícono: se tiene que
   saber qué se hace ahí con solo mirarla. Todo pasa por `pieza` (relleno
   plano + sombra en media luna + tinta) de topo-mano.js.

     MUEBLE[tipo](g, x, y, w, h, a, s)     lo quieto; se hornea una vez.
        x, y, w, h = lo que ocupa en el suelo (px); a = alto. Se puede
        dibujar desde y - a - 40 hasta y + h + 6.
     VIVO[tipo](g, x, y, w, h, a, t, luz)  lo que se mueve, en cada cuadro.
     PUESTO[id] / PUESTO_VIVO[id]          las estaciones, con los pies en
        (0, 0) y hacia arriba; `espejo` las da vuelta en la pared derecha.
     MARGEN = cuánto puede salirse el dibujo de la caja, para el recorte.

   `luz` = false durante el apagón.
   ============================================================ */
import { TINTA, TAU, alfa, azarMano, cordon, ovalo, pieza, poli, tono, trazo } from "./topo-mano.js";
import { H, hojaSuelta, mata } from "./topo-cueva.js";

export const MARGEN = 46;
const M = H.madera, MC = H.maderaCla, MO = H.maderaOsc;
const caja = (x, y, w, h, r = 4) => g => { g.beginPath(); g.roundRect(x, y, w, h, r); };
export const llena = (g, c, w = 0) => { g.fillStyle = c; g.fill(); if (w) trazo(g, w); };
const sombraDe = (g, x, y, w, h) => { g.fillStyle = "rgba(66,16,84,0.34)"; ovalo(g, x + w / 2 + 3, y + h - 1, w / 2 + 7, Math.max(6, h * 0.42), Math.round(x), 0.04, 14); g.fill(); };
/* Un bloque de madera en 3/4: tapa de tablas y frente con vetas. */
function bloque(g, x, y, w, h, a, s, c = M, tapa = MC, r = 6) {
  pieza(g, caja(x, y - a + h - 2, w, a + 2, r), { c, sombra: tono(c, -0.3), dx: 3, dy: 5, w: 2.4, dentro: gg => { gg.beginPath(); for (let i = 1; i < Math.round(w / 26); i++) { const X = x + w * i / Math.round(w / 26); gg.moveTo(X, y - a + h); gg.lineTo(X + (azarMano(s, i) - 0.5) * 3, y + h); } trazo(gg, 1.4, tono(c, -0.36)); } });
  pieza(g, gg => poli(gg, [[x - 3, y - a + 2], [x + w * 0.5, y - a - 1], [x + w + 3, y - a + 2], [x + w + 3, y - a + h - 1], [x + w * 0.5, y - a + h + 2], [x - 3, y - a + h - 1]], s, 0.7), { c: tapa, sombra: tono(tapa, -0.2), dy: 3, w: 2.4, dentro: gg => { gg.beginPath(); for (let i = 0; i < 4; i++) { const yy = y - a + h * (0.2 + i * 0.22), X = x + azarMano(s, i, 2) * w * 0.3; gg.moveTo(X, yy); gg.quadraticCurveTo(X + w * 0.2, yy + 2, X + w * (0.3 + azarMano(s, i, 3) * 0.3), yy); } trazo(gg, 1.2, tono(tapa, -0.26)); } });
}
/* Un hongo de adorno: sombrero, lunares y pie. `r` radio, `al` alto. */
export function hongo(g, x, y, r, al, c, s, inc = 0) {
  g.save(); g.translate(x, y); g.rotate(inc);
  pieza(g, gg => poli(gg, [[-r * 0.3, 0], [-r * 0.24, -al], [r * 0.24, -al], [r * 0.34, 0], [0, 1.4]], s, 0.3), { c: H.crema, sombra: "#dfbf98", dx: 1.6, w: 1.7 });
  pieza(g, gg => poli(gg, [[-r, -al + r * 0.2], [-r * 0.86, -al - r * 0.44], [-r * 0.3, -al - r * 0.84], [r * 0.3, -al - r * 0.84], [r * 0.86, -al - r * 0.44], [r, -al + r * 0.2], [0, -al + r * 0.36]], s, 0.4), { c, sombra: tono(c, -0.3), dx: 2, dy: 1.8, w: 1.9, dentro: gg => { gg.fillStyle = "#fff4e2"; for (const [a, b, q] of [[-0.45, -0.3, 0.2], [0.2, -0.5, 0.22], [0.62, -0.12, 0.15]]) { ovalo(gg, a * r, -al + b * r, q * r, q * r * 0.8, s, 0.08, 7); gg.fill(); } } });
  g.restore();
}
export function vasija(g, x, y, r, al, c, s, boca = 0.7) {
  pieza(g, gg => poli(gg, [[x - r * boca, y - al], [x - r, y - al * 0.62], [x - r * 0.92, y - al * 0.24], [x - r * 0.6, y], [x + r * 0.6, y], [x + r * 0.92, y - al * 0.24], [x + r, y - al * 0.62], [x + r * boca, y - al]], s, 0.4), { c, sombra: tono(c, -0.28), dx: 3, dy: 1.6, w: 2, luz: gg => { gg.beginPath(); gg.moveTo(x - r * 0.62, y - al * 0.66); gg.quadraticCurveTo(x - r * 0.7, y - al * 0.42, x - r * 0.52, y - al * 0.24); trazo(gg, 2.4, "rgba(255,255,255,.55)"); } });
  ovalo(g, x, y - al, r * boca + 1.6, r * boca * 0.36 + 1, s, 0.03, 10); llena(g, tono(c, 0.2), 1.9); ovalo(g, x, y - al, r * boca - 1.4, r * boca * 0.2 + 0.6, s, 0.03, 10); llena(g, tono(c, -0.62));
}
/* Un frasco de vidrio: `dentro(g)` pinta el contenido, ya recortado. */
export function frasco(g, x, y, r, al, s, dentro, tapa = MC) {
  const f = gg => poli(gg, [[x - r * 0.72, y - al], [x - r, y - al * 0.82], [x - r, y - al * 0.12], [x - r * 0.8, y], [x + r * 0.8, y], [x + r, y - al * 0.12], [x + r, y - al * 0.82], [x + r * 0.72, y - al]], s, 0.3);
  pieza(g, f, { c: "#cfeef2", w: 0, dentro });
  f(g); g.save(); g.clip(); g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x + r * 0.45, y - al, r, al); g.beginPath(); g.moveTo(x - r * 0.62, y - al * 0.78); g.lineTo(x - r * 0.62, y - al * 0.3); trazo(g, Math.max(2, r * 0.16), "rgba(255,255,255,.75)"); g.restore(); f(g); trazo(g, 2.1);
  if (tapa) pieza(g, caja(x - r * 0.8, y - al - r * 0.34 - 2, r * 1.6, r * 0.34 + 4, 3), { c: tapa, sombra: tono(tapa, -0.3), dy: 2, w: 1.9 });
}
export function hoja(g, x, y, l, a, c, s = 0) { g.save(); g.translate(x, y); g.rotate(a); pieza(g, gg => { gg.beginPath(); gg.moveTo(0, 0); gg.quadraticCurveTo(l * 0.4, -l * 0.42, l, 0); gg.quadraticCurveTo(l * 0.4, l * 0.36, 0, 0); }, { c, sombra: tono(c, -0.26), dy: -l * 0.1, w: 1.7, dentro: gg => { gg.beginPath(); gg.moveTo(0, 0); gg.lineTo(l * 0.86, 0); for (const k of [0.3, 0.55]) { gg.moveTo(l * k, 0); gg.lineTo(l * (k + 0.16), -l * 0.14); gg.moveTo(l * k, 0); gg.lineTo(l * (k + 0.16), l * 0.13); } trazo(gg, 1, tono(c, -0.4)); } }); g.restore(); }
export function saco(g, x, y, r, s, c = "#e6bd83", mancha = null) {
  pieza(g, gg => poli(gg, [[x - r * 0.4, y - r * 1.62], [x - r * 0.28, y - r * 1.3], [x - r * 0.9, y - r * 0.8], [x - r, y - r * 0.1], [x - r * 0.5, y + 1], [x + r * 0.5, y + 1], [x + r, y - r * 0.1], [x + r * 0.9, y - r * 0.8], [x + r * 0.28, y - r * 1.3], [x + r * 0.44, y - r * 1.62], [x, y - r * 1.5]], s, 0.6), { c, sombra: tono(c, -0.24), dx: 4, dy: 2, w: 2.1, dentro: gg => { if (mancha) { gg.fillStyle = mancha; ovalo(gg, x, y - r * 0.55, r * 0.4, r * 0.36, s, 0.08, 9); gg.fill(); } gg.beginPath(); gg.moveTo(x - r * 0.7, y - r * 0.2); gg.quadraticCurveTo(x - r * 0.5, y - r * 0.5, x - r * 0.62, y - r * 0.8); trazo(gg, 1.2, tono(c, -0.36)); } });
  g.beginPath(); g.moveTo(x - r * 0.36, y - r * 1.28); g.quadraticCurveTo(x, y - r * 1.16, x + r * 0.36, y - r * 1.28); trazo(g, 3.6); g.beginPath(); g.moveTo(x - r * 0.36, y - r * 1.28); g.quadraticCurveTo(x, y - r * 1.16, x + r * 0.36, y - r * 1.28); trazo(g, 1.6, "#ff6a5f");
}
export function bellota(g, x, y, r, s, a = 0) { g.save(); g.translate(x, y); g.rotate(a); pieza(g, gg => poli(gg, [[-r * 0.8, -r * 0.4], [r * 0.8, -r * 0.4], [r * 0.7, r * 0.5], [0, r * 1.25], [-r * 0.7, r * 0.5]], s, 0.2), { c: "#d98d45", sombra: "#ac6230", dx: 1.6, w: 1.5 }); pieza(g, gg => poli(gg, [[-r, -r * 0.3], [-r * 0.8, -r * 0.9], [0, -r * 1.2], [r * 0.8, -r * 0.9], [r, -r * 0.3], [0, -r * 0.1]], s, 0.2), { c: "#8a5636", w: 1.5 }); g.restore(); }
export function humo(g, x, y, t, n, alto, col = "255,250,240", k = 1) { for (let i = 0; i < n; i++) { const f = (t / 2300 + i / n) % 1; g.fillStyle = `rgba(${col},${0.5 * Math.sin(f * Math.PI)})`; ovalo(g, x + Math.sin(f * 5 + i * 2) * 7 * k, y - f * alto, (3 + f * 8) * k, (2.6 + f * 6) * k, i, 0.12, 8); g.fill(); } }
export function chispa(g, x, y, r, col) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = i % 2 ? r * 0.32 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); llena(g, col, 1.2); }
export function luciernaga(g, x, y, t, k = 0, r = 2.4) { const b = 0.55 + 0.45 * Math.sin(t / 230 + k * 2); g.fillStyle = `rgba(255,236,120,${0.3 * b})`; g.beginPath(); g.arc(x, y, r * 3.4, 0, TAU); g.fill(); g.fillStyle = "#fff7b0"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); trazo(g, 1); g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.ellipse(x - 1.6, y - r, 2.4, 1.2, -0.6 + Math.sin(t / 30) * 0.4, 0, TAU); g.ellipse(x + 1.6, y - r, 2.4, 1.2, 0.6 - Math.sin(t / 30) * 0.4, 0, TAU); g.fill(); }
/* Dos ojos que miran, parpadean y dan vida a lo que sea. */
export function ojos(g, x, y, sep, r, t, k = 0, mira = null) { const p = (t + k * 770) % 3700 < 130 ? 0.12 : 1, m = mira == null ? Math.sin(t / 1300 + k) * r * 0.35 : mira; for (const e of [-1, 1]) { g.save(); g.translate(x + e * sep, y); g.scale(1, p); ovalo(g, 0, 0, r, r * 1.16, 3, 0.03, 10); llena(g, "#fff", 1.6); g.fillStyle = TINTA; g.beginPath(); g.arc(m, r * 0.12, r * 0.5, 0, TAU); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(m + r * 0.2, -r * 0.14, r * 0.18, 0, TAU); g.fill(); g.restore(); } }

/* ============================================================
   Los muebles.
   ============================================================ */
export const MUEBLE = {
  /* Raíz Vigía: una raíz enorme con cuatro gotas de rocío que muestran el jardín. */
  pantallas(g, x, y, w, h, a, s) {
    const b = y + h; sombraDe(g, x, y, w, h);
    pieza(g, gg => poli(gg, [[x - 6, b], [x - 2, b - 16], [x + 4, y - a + 8], [x + w * 0.2, y - a - 6], [x + w * 0.5, y - a + 2], [x + w * 0.8, y - a - 8], [x + w - 2, y - a + 8], [x + w + 2, b - 16], [x + w + 8, b], [x + w * 0.7, b - 4], [x + w * 0.5, b + 2], [x + w * 0.28, b - 4]], s, 1.2), { c: H.raiz, sombra: H.raizOsc, dx: 4, dy: 6, w: 2.6, dentro: gg => { gg.beginPath(); for (let i = 0; i < 7; i++) { const X = x + w * (0.04 + i * 0.15); gg.moveTo(X, b); gg.bezierCurveTo(X + 8, b - 14, X - 8, y - a + 20, X + 6, y - a); } trazo(gg, 1.6, H.raizOsc); } });
    for (let i = 0; i < 4; i++) { const X = x + w * (0.14 + i * 0.24), Y = y - a + 20 + (i % 2) * 5; pieza(g, gg => ovalo(gg, X, Y, 19, 17, s + i, 0.05, 12), { c: MO, w: 2.2 }); ovalo(g, X, Y, 15, 13, s + i, 0.04, 12); llena(g, "#2c5b6b", 1.8); }
    hoja(g, x + 6, y - a + 2, 20, -2.4, H.pasto, 1); hoja(g, x + 10, y - a, 16, -1.2, H.pasto2, 2); hoja(g, x + w - 6, y - a, 20, -0.8, H.pasto, 3); hongo(g, x + w + 2, b, 7, 9, "#ff8f6a", s);
  },
  /* Un tocón convertido en escritorio: perillas de bellota y palancas de ramita. */
  consola(g, x, y, w, h, a, s) {
    sombraDe(g, x, y, w, h); const b = y + h, t = y - a;
    pieza(g, gg => poli(gg, [[x - 4, b], [x + 2, b - 8], [x + 1, t + h * 0.5], [x + w - 1, t + h * 0.5], [x + w - 2, b - 8], [x + w + 5, b], [x + w * 0.76, b - 3], [x + w * 0.5, b + 3], [x + w * 0.2, b - 3]], s, 0.9), { c: "#a8683d", sombra: "#7d4a34", dx: 4, dy: 3, w: 2.4, dentro: gg => { gg.beginPath(); for (let i = 1; i < 8; i++) { const X = x + w * i / 8; gg.moveTo(X, t + h); gg.quadraticCurveTo(X + 3, b - 12, X - 2, b); } trazo(gg, 1.5, "#7d4a34"); } });
    pieza(g, gg => ovalo(gg, x + w / 2, t + h * 0.5, w / 2 + 3, h * 0.56, s, 0.03, 16), { c: "#e8bd80", sombra: "#c9935a", dy: 3, w: 2.4, dentro: gg => { for (const k of [0.82, 0.62, 0.4]) { gg.beginPath(); gg.ellipse(x + w / 2, t + h * 0.5, w / 2 * k, h * 0.5 * k, 0, 0, TAU); trazo(gg, 1.2, "#c08a52"); } } });
    for (let i = 0; i < 3; i++) { const X = x + 20 + i * 15; ovalo(g, X, t + h * 0.62, 5, 4, i, 0.05, 9); llena(g, ["#ff5f6e", "#ffd24f", "#6fd46a"][i], 1.7); g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.arc(X - 1.4, t + h * 0.62 - 1.3, 1.1, 0, TAU); g.fill(); }
    for (const [X, d] of [[x + w - 44, -5], [x + w - 28, 5]]) { cordon(g, () => { g.beginPath(); g.moveTo(X, t + h * 0.6); g.lineTo(X + d, t - 8); }, 3, H.raiz); ovalo(g, X + d, t - 11, 4.6, 4.6, 1, 0.05, 9); llena(g, "#ff6a5f", 1.8); }
    pieza(g, caja(x + w * 0.42, t + 4, 26, 15, 3), { c: H.crema, sombra: "#dfc59f", dx: 1.5, dy: 2, w: 1.6, dentro: gg => { gg.beginPath(); gg.moveTo(x + w * 0.42 + 4, t + 14); gg.lineTo(x + w * 0.42 + 10, t + 9); gg.lineTo(x + w * 0.42 + 15, t + 13); gg.lineTo(x + w * 0.42 + 22, t + 8); trazo(gg, 1.6, "#ff5f6e"); } });
  },
  "estante-lab"(g, x, y, w, h, a, s) {
    repisa(g, x, y, w, h, a, s, 2, (gg, X, Y, i) => { vasija(gg, X, Y, 7.6, 10, ["#e0714a", "#d98f4a", "#c9607a"][i % 3], s + i); hongo(gg, X, Y - 9, 5.6, 6, ["#ffd24f", "#7fb8ff", "#ff7fb0", "#9be064"][i % 4], s + i); });
  },
  /* Un bancal largo lleno de hongos distintos. */
  "mesa-lab"(g, x, y, w, h, a, s) {
    sombraDe(g, x, y, w, h); bloque(g, x, y, w, h, a, s, "#a9653c", "#c98a4f");
    pieza(g, gg => ovalo(gg, x + w / 2, y - a + h * 0.48, w / 2 - 6, h * 0.37, s, 0.03, 18), { c: "#6b3f3a", sombra: "#4d2a33", dy: -3, w: 2, dentro: gg => { gg.fillStyle = "#8a5648"; for (let i = 0; i < 26; i++) { ovalo(gg, x + 10 + azarMano(s, i) * (w - 20), y - a + h * (0.2 + azarMano(s, i, 2) * 0.6), 2.4, 1.6, i, 0.1, 6); gg.fill(); } } });
    for (let i = 0; i < 3; i++) mata(g, x + 24 + i * w * 0.34, y - a + h * 0.8, 9, H.pasto2, H.pasto, i);
  },
  probetas(g, x, y, w, h, a, s) {
    sombraDe(g, x, y, w, h); bloque(g, x, y + h * 0.3, w, h * 0.7, 14, s);
    for (const [k, al, c] of [[0.18, 34, "#ff8fc4"], [0.52, 46, "#8df07a"], [0.84, 30, "#7fc8ff"]]) frasco(g, x + w * k, y + h * 0.62 - 8, 11, al, s + al, gg => { gg.fillStyle = c; gg.fillRect(x, y - 60, w, 100); gg.fillStyle = "#dff4f4"; gg.fillRect(x, y - 80, w, 80 + h * 0.62 - 8 - al * 0.68); }, MO);
  },
  /* El pozo: anillo de piedra, techito de paja y su balde. */
  torre(g, x, y, w, h, a, s) {
    const cx = x + w / 2, by = y + h * 0.66, R = w * 0.48; sombraDe(g, x - 6, y + h * 0.3, w + 12, h * 0.7);
    /* Postes de atrás no: solo dos a los lados. */
    pieza(g, gg => { gg.beginPath(); gg.ellipse(cx, by + 16, R, R * 0.5, 0, 0, Math.PI); gg.lineTo(cx - R, by - 12); gg.ellipse(cx, by - 12, R, R * 0.5, 0, Math.PI, 0, true); gg.closePath(); }, { c: "#a9a4bb", sombra: "#7f7a99", dx: 8, dy: 2, w: 2.8, dentro: gg => { for (let f = 0; f < 2; f++) for (let i = -4; i <= 4; i++) { const an = (i + f * 0.5) / 9 * Math.PI, X = cx + Math.sin(an) * R, Y = by - 2 + f * 15 + Math.cos(an) * R * 0.5; gg.beginPath(); gg.roundRect(X - 12 * Math.cos(an) - 1, Y - 8, 22 * Math.cos(an) + 3, 14, 5); gg.fillStyle = azarMano(i, f, s) < 0.4 ? "#bdb9cc" : "#9893ad"; gg.fill(); trazo(gg, 1.6, "#6b6586"); } } });
    pieza(g, gg => ovalo(gg, cx, by - 12, R + 3, R * 0.5 + 3, s, 0.02, 20), { c: "#cfcbdc", sombra: "#a5a0b8", dy: 3, w: 2.6 });
    ovalo(g, cx, by - 11, R - 11, R * 0.5 - 7, s, 0.02, 18); llena(g, "#1d3f63", 2.2);
    mata(g, x + 2, y + h + 2, 11, H.pasto2, H.pasto, 1); mata(g, x + w - 6, y + h - 4, 12, H.pasto2, H.pasto, 2); hongo(g, x + 8, y + h + 3, 7, 7, "#7fb8ff", s);
  },
  tuberia(g, x, y, w, h, a, s) {
    const v = h > w; sombraDe(g, x, y, w, h);
    if (v) { /* Raíz-cable del frasco. */ const X = x + w / 2, l = () => { g.beginPath(); g.moveTo(X, y - 6); g.bezierCurveTo(X + 12, y + h * 0.3, X - 12, y + h * 0.6, X + 2, y + h); }; cordon(g, l, 9, "#c98a5f", 4); l(); trazo(g, 2, "#e8b98a"); }
    else { /* Caña de bambú con una llave. */ const Y = y + h / 2 - 6; cordon(g, () => { g.beginPath(); g.moveTo(x, Y); g.lineTo(x + w, Y); }, 11, "#a9d25e", 4.4); g.beginPath(); g.moveTo(x + 4, Y - 3); g.lineTo(x + w - 4, Y - 3); trazo(g, 2.4, "#d4f09a"); for (const k of [0.2, 0.5, 0.8]) { g.beginPath(); g.moveTo(x + w * k, Y - 6); g.lineTo(x + w * k, Y + 6); trazo(g, 2.6, "#5f8f34"); } hoja(g, x + w * 0.5, Y - 5, 15, -1, H.pasto, 1); }
  },
  /* La boca del túnel de la Lombriz Ascensor (la lombriz va en VIVO). */
  jaula(g, x, y, w, h, a, s) {
    const cx = x + w / 2, cy = y + h * 0.62; sombraDe(g, x, y, w, h);
    pieza(g, gg => ovalo(gg, cx, cy, w * 0.52, h * 0.42, s, 0.05, 18), { c: "#a86a48", sombra: "#7d4a3f", dx: 5, dy: 6, w: 2.8 });
    for (let i = 0; i < 16; i++) { const an = i / 16 * TAU, r = azarMano(s, i); pieza(g, gg => ovalo(gg, cx + Math.cos(an) * w * 0.47, cy + Math.sin(an) * h * 0.37, 7 + r * 3, 5.4 + r * 2, i, 0.14, 8), { c: r < 0.5 ? "#c78f68" : "#8f5a48", sombra: "#6d4040", dx: 1.6, dy: 2, w: 1.6 }); }
    ovalo(g, cx, cy - 1, w * 0.37, h * 0.27, s, 0.03, 16); llena(g, "#1a0a1e", 2.4);
  },
  botiquin(g, x, y, w, h, a, s) {
    repisa(g, x, y, w, h, a, s, 2, (gg, X, Y, i) => { if (i % 3 === 0) { for (let k = 0; k < 3; k++) { pieza(gg, caja(X - 8, Y - 5 - k * 5, 16, 5.4, 2.6), { c: ["#ffb3c7", "#a5e6df", "#fff0c0"][k], w: 1.5 }); } } else frasco(gg, X, Y, 6, 12, s + i, g2 => { g2.fillStyle = ["#c58bff", "#ffb14d", "#7fe0d0"][i % 3]; g2.fillRect(X - 10, Y - 8, 20, 10); }, "#ff7f8f"); });
  },
  /* Una tina hecha de media nuez, llena de barro tibio. */
  camilla(g, x, y, w, h, a, s) {
    const cx = x + w / 2, cy = y + h * 0.42; sombraDe(g, x, y, w, h);
    pieza(g, gg => poli(gg, [[x - 4, cy - 6], [x + 2, y + h - 2], [x + w * 0.28, y + h + 6], [x + w * 0.72, y + h + 6], [x + w - 2, y + h - 2], [x + w + 4, cy - 6]], s, 0.8), { c: "#b87845", sombra: "#8a5238", dx: 5, dy: 2, w: 2.6, dentro: gg => { gg.beginPath(); for (let i = 1; i < 6; i++) { const X = x + w * i / 6; gg.moveTo(X, cy); gg.bezierCurveTo(X + 5, cy + 10, X - 6, cy + 18, X + 2, y + h + 6); } trazo(gg, 1.6, "#85502f"); } });
    pieza(g, gg => ovalo(gg, cx, cy - 6, w / 2 + 4, h * 0.42, s, 0.03, 16), { c: "#dba66a", sombra: "#b87f4a", dy: 3, w: 2.4 }); ovalo(g, cx, cy - 5, w / 2 - 4, h * 0.3, s, 0.04, 16); llena(g, "#7a4636", 2);
    pieza(g, gg => ovalo(gg, x + 13, cy - 11, 12, 7, s, 0.06, 10), { c: "#fff3df", sombra: "#e2c8a8", dy: 2, w: 1.8 });
  },
  /* El gran tronco de La Gran Sopa, servido para diez. */
  mesa(g, x, y, w, h, a, s) {
    sombraDe(g, x - 4, y, w + 8, h + 6); const t = y - a, b = y + h;
    for (const X of [x + 18, x + w - 34]) pieza(g, caja(X, b - 16, 18, 20, 5), { c: "#8a5238", sombra: "#623545", dx: 4, w: 2.4 });
    pieza(g, gg => poli(gg, [[x - 5, t + h * 0.5], [x + 4, t + h - 4], [x + w * 0.5, t + h + 3], [x + w - 4, t + h - 4], [x + w + 5, t + h * 0.5], [x + w + 3, b - 4], [x + w * 0.5, b + 2], [x - 3, b - 4]], s, 0.8), { c: "#a9633c", sombra: "#7b4438", dy: 5, w: 2.8, dentro: gg => { gg.beginPath(); for (let i = 1; i < 14; i++) { const X = x + w * i / 14; gg.moveTo(X, t + h); gg.lineTo(X + 2, b); } trazo(gg, 1.5, "#7b4438"); } });
    pieza(g, gg => poli(gg, [[x - 5, t + 8], [x + 8, t - 3], [x + w * 0.5, t - 6], [x + w - 8, t - 3], [x + w + 5, t + 8], [x + w + 5, t + h - 6], [x + w - 8, t + h + 3], [x + w * 0.5, t + h + 6], [x + 8, t + h + 3], [x - 5, t + h - 6]], s, 0.9), { c: "#e8b574", sombra: "#c98d50", dy: 5, w: 2.8, dentro: gg => { gg.beginPath(); for (let i = 0; i < 12; i++) { const X = x + azarMano(s, i) * w * 0.8, Y = t + h * azarMano(s, i, 2); gg.moveTo(X, Y); gg.quadraticCurveTo(X + 20, Y + 3, X + 30 + azarMano(s, i, 3) * 50, Y); } trazo(gg, 1.4, "#c98d50"); } });
    /* El camino de mesa, tejido. */
    pieza(g, gg => poli(gg, [[x + w * 0.31, t - 5], [x + w * 0.69, t - 5], [x + w * 0.69, t + h + 13], [x + w * 0.5, t + h + 8], [x + w * 0.31, t + h + 13]], s, 0.6), { c: "#ff8a6a", sombra: "#dd5f5a", dy: -3, w: 2.2, dentro: gg => { gg.beginPath(); for (const k of [0.335, 0.665]) { gg.moveTo(x + w * k, t - 8); gg.lineTo(x + w * k, t + h + 14); } trazo(gg, 3, "#ffe3b0"); } });
    /* Platos de sopa y cucharas. */
    for (let i = 0; i < 6; i++) { const X = x + w * [0.09, 0.2, 0.26, 0.76, 0.82, 0.92][i], Y = t + (i % 2 ? h * 0.76 : h * 0.24); ovalo(g, X, Y + 1.6, 11, 7, i, 0.04, 12); llena(g, "#8f6fb8", 2); ovalo(g, X, Y, 11, 6.6, i, 0.03, 12); llena(g, "#fff6e6", 1.8); ovalo(g, X, Y, 7.8, 4.3, i, 0.05, 11); llena(g, ["#ffb14d", "#ff7f5f", "#b5dc6a"][i % 3], 1.4); g.fillStyle = "#fff4dc"; g.beginPath(); g.arc(X - 2, Y, 1.3, 0, TAU); g.arc(X + 3, Y + 1, 1.1, 0, TAU); g.fill(); cordon(g, () => { g.beginPath(); g.moveTo(X + 14, Y - 3); g.lineTo(X + 17, Y + 5); }, 1.8, MC, 2.4); }
  },
  banco(g, x, y, w, h, a, s) {
    sombraDe(g, x, y, w, h); const t = y - a; pieza(g, caja(x, t + h * 0.35, w, h * 0.65 + a, 8), { c: "#a9633c", sombra: "#7b4438", dy: 5, w: 2.4 });
    pieza(g, caja(x - 2, t - 2, w + 4, h * 0.78, 9), { c: "#d99a58", sombra: "#b57640", dy: 4, w: 2.4, dentro: gg => { gg.beginPath(); gg.moveTo(x + 8, t + 6); gg.quadraticCurveTo(x + w * 0.4, t + 9, x + w * 0.7, t + 6); trazo(gg, 1.4, "#b57640"); } });
    ovalo(g, x + 3, t + h * 0.72 + 3, 6, 6.6, s, 0.05, 10); llena(g, "#f0c68c", 2); g.beginPath(); g.arc(x + 3, t + h * 0.72 + 3, 2.6, 0, TAU); trazo(g, 1.2, "#b57640");
  },
  /* El mesón de la cocina. */
  barra(g, x, y, w, h, a, s) {
    sombraDe(g, x, y, w, h); bloque(g, x, y, w, h, a, s, "#c9744a", "#ffe0ae"); const t = y - a;
    pieza(g, gg => poli(gg, [[x + 8, t + 4], [x + 38, t + 2], [x + 40, t + 14], [x + 10, t + 15]], s, 0.4), { c: "#b57640", w: 1.8 });
    for (const [X, c] of [[x + 16, "#ff8a3a"], [x + 26, "#ff8a3a"]]) { g.save(); g.translate(X, t + 9); g.rotate(0.5); pieza(g, gg => { gg.beginPath(); gg.moveTo(-3.4, -4); gg.quadraticCurveTo(0, -6, 3.4, -4); gg.lineTo(0, 9); gg.closePath(); }, { c, sombra: "#d9602f", dx: 1.6, w: 1.5 }); g.beginPath(); for (const d of [-2, 0, 2]) { g.moveTo(0, -5); g.lineTo(d * 1.4, -10); } trazo(g, 2, H.pasto2); g.restore(); }
    vasija(g, x + w - 22, t + 9, 9, 15, "#7f9be8", s); for (const d of [-4, 1, 5]) cordon(g, () => { g.beginPath(); g.moveTo(x + w - 22 + d * 0.4, t - 5); g.lineTo(x + w - 22 + d * 1.5, t - 19); }, 1.8, MC, 2.4);
    pieza(g, gg => ovalo(gg, x + w * 0.52, t + 6, 11, 7.6, s, 0.06, 11), { c: "#ffcf7a", sombra: "#dd9c4a", dx: 2, dy: 2.4, w: 1.9, dentro: gg => { gg.beginPath(); gg.moveTo(x + w * 0.52 - 4, t); gg.lineTo(x + w * 0.52 - 1, t + 4); gg.moveTo(x + w * 0.52 + 2, t); gg.lineTo(x + w * 0.52 + 5, t + 4); trazo(gg, 1.5, "#b5762f"); } });
  },
  /* El Frasco gigante (las luciérnagas van en VIVO). */
  generador(g, x, y, w, h, a, s) {
    const cx = x + w / 2, b = y + h; sombraDe(g, x - 4, y + h * 0.3, w + 8, h * 0.7);
    for (const [d, e] of [[-0.42, -1], [-0.2, -1], [0.22, 1], [0.44, 1]]) cordon(g, () => { g.beginPath(); g.moveTo(cx + w * d, b - 8); g.quadraticCurveTo(cx + w * (d + e * 0.12), b + 2, cx + w * (d + e * 0.2), b + 5); }, 6, H.raiz, 3.6);
    pieza(g, gg => poli(gg, [[x + 2, b - 16], [x + 8, b + 1], [cx, b + 5], [x + w - 8, b + 1], [x + w - 2, b - 16]], s, 0.8), { c: "#b5703f", sombra: "#85493a", dx: 5, w: 2.6 });
  },
  /* Estantería de frascos de semillas. */
  estanteria(g, x, y, w, h, a, s) {
    repisa(g, x, y, w, h, a, s, 2, (gg, X, Y, i, f) => { const c = ["#ffcf5a", "#d9773f", "#8fcf5a", "#c9608a", "#f2ead2"][(i + f * 2) % 5]; if ((i + f) % 4 === 3) { bellota(gg, X - 4, Y - 6, 5, i); bellota(gg, X + 5, Y - 5.4, 5, i + 1, 0.4); } else frasco(gg, X, Y, 8.4, 15, s + i, g2 => { g2.fillStyle = c; g2.fillRect(X - 12, Y - 11, 24, 12); g2.fillStyle = tono(c, -0.3); for (let k = 0; k < 9; k++) { g2.beginPath(); g2.arc(X - 7 + azarMano(i, k) * 14, Y - 1 - azarMano(i, k, 2) * 9, 1.2, 0, TAU); g2.fill(); } }, ["#ff7f6a", "#7fb8ff", MC][i % 3]); });
  },
  cajas(g, x, y, w, h, a, s) {
    sombraDe(g, x, y, w, h); saco(g, x + 16, y + 26, 17, s, "#e6bd83", "#c9704a"); saco(g, x + w - 15, y + 30, 18, s + 1, "#dcae76", "#7fae4a"); bloque(g, x + 2, y + h * 0.52, w * 0.52, h * 0.44, 20, s); saco(g, x + w - 18, y + h, 19, s + 2, "#efca92", "#ffb13d");
    for (let i = 0; i < 4; i++) bellota(g, x + 12 + i * 7, y + h * 0.52 - 17 + (i % 2) * 4, 4.6, i, i * 0.5);
  },
  montacargas(g, x, y, w, h, a, s) {
    const cx = x + w / 2, b = y + h; sombraDe(g, x, y, w, h);
    for (const X of [x + 3, x + w - 3]) cordon(g, () => { g.beginPath(); g.moveTo(X, b - 2); g.lineTo(X + (X < cx ? 3 : -3), y - a - 12); }, 5, H.raiz, 3.6); cordon(g, () => { g.beginPath(); g.moveTo(x - 2, y - a - 12); g.lineTo(x + w + 2, y - a - 14); }, 6, MC, 3.6);
    ovalo(g, cx, y - a - 8, 7, 7, s, 0.04, 10); llena(g, "#d99a58", 2.2); g.beginPath(); g.moveTo(cx, y - a - 2); g.lineTo(cx, b - 26); trazo(g, 2.6, "#c98a5f");
    pieza(g, gg => poli(gg, [[x + 7, b - 26], [x + w - 7, b - 26], [x + w - 12, b - 1], [x + 12, b - 1]], s, 0.5), { c: "#d9a35c", sombra: "#ac7540", dx: 4, w: 2.2, dentro: gg => { gg.beginPath(); for (let k = 0; k < 4; k++) { gg.moveTo(x, b - 21 + k * 6); gg.lineTo(x + w, b - 21 + k * 6); } for (let k = 1; k < 6; k++) { gg.moveTo(x + w * k / 6, b - 28); gg.lineTo(x + w * k / 6, b); } trazo(gg, 1.2, "#9a6535"); } });
    for (let i = 0; i < 4; i++) { ovalo(g, x + 14 + i * 9, b - 28 - (i % 2) * 3, 6, 5, i, 0.08, 8); llena(g, i % 2 ? "#ffcf5a" : "#d9773f", 1.7); }
  },
  /* Tablero con palitas, rastrillo y regadera colgados. */
  "panel-herramientas"(g, x, y, w, h, a, s) {
    const b = y + h, t = y - a; sombraDe(g, x, y, w, h);
    pieza(g, gg => poli(gg, [[x - 2, t + 2], [x + w * 0.5, t - 5], [x + w + 2, t + 2], [x + w, b - 8], [x, b - 8]], s, 0.8), { c: "#d9a35c", sombra: "#b57c42", dx: 3, dy: 3, w: 2.6, dentro: gg => { gg.beginPath(); for (let i = 1; i < 6; i++) { gg.moveTo(x + w * i / 6, t - 6); gg.lineTo(x + w * i / 6, b); } trazo(gg, 1.5, "#a86d3a"); } });
    const palo = (X, c, cab) => { cordon(g, () => { g.beginPath(); g.moveTo(X, t + 6); g.lineTo(X, t + 24); }, 2.6, c, 2.8); cab(X, t + 24); };
    palo(x + 16, "#ff7f6a", (X, Y) => pieza(g, gg => poli(gg, [[X - 6, Y], [X + 6, Y], [X + 5, Y + 9], [X, Y + 13], [X - 5, Y + 9]], 1, 0.2), { c: "#c3cfe0", sombra: "#8d9ab5", dx: 2.4, w: 1.8 }));
    palo(x + 42, "#7fc85a", (X, Y) => { g.beginPath(); g.moveTo(X - 8, Y + 1); g.lineTo(X + 8, Y + 1); for (const d of [-8, -2.7, 2.7, 8]) { g.moveTo(X + d, Y + 1); g.lineTo(X + d, Y + 9); } trazo(g, 4.4); g.beginPath(); g.moveTo(X - 8, Y + 1); g.lineTo(X + 8, Y + 1); for (const d of [-8, -2.7, 2.7, 8]) { g.moveTo(X + d, Y + 1); g.lineTo(X + d, Y + 9); } trazo(g, 1.9, "#c3cfe0"); });
    palo(x + 66, "#7fb8ff", (X, Y) => pieza(g, gg => { gg.beginPath(); gg.moveTo(X - 9, Y + 5); gg.quadraticCurveTo(X, Y - 6, X + 10, Y + 3); gg.quadraticCurveTo(X, Y + 1, X - 9, Y + 5); }, { c: "#c3cfe0", w: 1.8 }));
    /* Regadera. */ const X = x + w - 34, Y = t + 24; cordon(g, () => { g.beginPath(); g.moveTo(X - 8, Y); g.lineTo(X - 19, Y - 10); }, 3.4, "#ff9f5a", 3); cordon(g, () => { g.beginPath(); g.arc(X + 8, Y - 1, 7, -1.5, 1.6); }, 2.4, "#ff9f5a", 2.8); pieza(g, caja(X - 10, Y - 9, 19, 18, 4), { c: "#ff9f5a", sombra: "#d9713a", dx: 3, dy: 2, w: 2 });
    for (const q of [x + 10, x + w - 12]) hongo(g, q, b, 6, 6, "#ffd24f", s + q);
  },
  /* Un canasto de vainas que tiemblan. */
  explosivos(g, x, y, w, h, a, s) {
    const cx = x + w / 2, b = y + h; sombraDe(g, x, y, w, h);
    pieza(g, gg => poli(gg, [[x - 1, y - 2], [x + w + 1, y - 2], [x + w - 5, b], [x + 5, b]], s, 0.6), { c: "#d9a35c", sombra: "#ac7540", dx: 5, w: 2.4, dentro: gg => { gg.beginPath(); for (let k = 0; k < 5; k++) { gg.moveTo(x - 3, y + 4 + k * 7); gg.lineTo(x + w + 3, y + 4 + k * 7); } for (let k = 1; k < 7; k++) { gg.moveTo(x + w * k / 7, y - 4); gg.lineTo(x + w * k / 7, b); } trazo(gg, 1.3, "#9a6535"); } });
    ovalo(g, cx, y - 2, w / 2 + 2, 8, s, 0.03, 14); llena(g, "#f0c888", 2.2);
  },
  /* Mesa de costura: tela, hilo y botones. */
  "banco-taller"(g, x, y, w, h, a, s) {
    sombraDe(g, x, y, w, h); bloque(g, x, y, w, h, a, s); const t = y - a;
    pieza(g, gg => poli(gg, [[x + 22, t + 3], [x + 74, t + 1], [x + 78, t + h + 12], [x + 60, t + h + 7], [x + 42, t + h + 13], [x + 20, t + h + 6]], s, 0.6), { c: "#8fc0ff", sombra: "#5f8fdd", dy: -3, w: 2, dentro: gg => { gg.fillStyle = "#fff3d6"; for (let i = 0; i < 12; i++) { gg.beginPath(); gg.arc(x + 26 + (i % 4) * 14 + (i % 3) * 3, t + 6 + Math.floor(i / 4) * 12, 2, 0, TAU); gg.fill(); } } });
    for (const [X, c] of [[x + 92, "#ff5f7e"], [x + 108, "#ffd24f"], [x + 124, "#7fe0a0"]]) { pieza(g, caja(X - 5, t + 3, 10, 12, 2), { c, sombra: tono(c, -0.25), dx: 2, w: 1.7 }); for (const d of [2, 15]) { ovalo(g, X, t + d, 6.6, 2.8, 1, 0.03, 9); llena(g, MC, 1.6); } }
    g.beginPath(); g.moveTo(x + 48, t + 14); g.lineTo(x + 62, t + 6); trazo(g, 2.8); g.beginPath(); g.moveTo(x + 48, t + 14); g.lineTo(x + 62, t + 6); trazo(g, 1.2, "#e8eefb");
  },
  /* El cajón de compost, rebosando. */
  trituradora(g, x, y, w, h, a, s) {
    const t = y - a, b = y + h; sombraDe(g, x, y, w, h);
    pieza(g, gg => poli(gg, [[x + 4, t + 18], [x + w * 0.2, t - 4], [x + w * 0.42, t - 12], [x + w * 0.64, t - 8], [x + w * 0.86, t + 2], [x + w - 4, t + 18], [x + w - 4, b - 16], [x + 4, b - 16]], s, 1.4), { c: "#6d4238", sombra: "#4b2836", dx: 6, dy: 4, w: 2.6, dentro: gg => { gg.fillStyle = "#8a5a44"; for (let i = 0; i < 24; i++) { ovalo(gg, x + 8 + azarMano(s, i) * (w - 16), t - 4 + azarMano(s, i, 2) * 40, 3.4, 2.2, i, 0.14, 7); gg.fill(); } } });
    hojaSuelta(g, x + w * 0.24, t + 8, 1); hojaSuelta(g, x + w * 0.7, t + 4, 2); hojaSuelta(g, x + w * 0.5, t - 4, 7);
    /* Cáscara de plátano, corazón de manzana, huevo. */
    g.save(); g.translate(x + w * 0.4, t + 9); for (const r of [-0.9, 0, 0.9]) { g.save(); g.rotate(r); pieza(g, gg => { gg.beginPath(); gg.moveTo(-4, 0); gg.quadraticCurveTo(-7, 9, -1, 15); gg.quadraticCurveTo(6, 9, 4, 0); gg.closePath(); }, { c: "#ffdf5a", sombra: "#dda92e", dx: 2, w: 1.7 }); g.restore(); } g.restore();
    pieza(g, gg => { gg.beginPath(); const X = x + w * 0.62, Y = t + 14; gg.moveTo(X - 7, Y - 8); gg.quadraticCurveTo(X - 1, Y, X - 7, Y + 8); gg.lineTo(X + 7, Y + 8); gg.quadraticCurveTo(X + 1, Y, X + 7, Y - 8); gg.closePath(); }, { c: H.crema, w: 1.7, dentro: gg => { gg.fillStyle = "#ff5f5f"; gg.fillRect(x + w * 0.62 - 9, t + 4, 18, 4); gg.fillRect(x + w * 0.62 - 9, t + 19, 18, 5); } });
    /* Las tablas del cajón, por delante. */
    for (let i = 0; i < 2; i++) pieza(g, gg => poli(gg, [[x - 4, b - 34 + i * 17], [x + w + 4, b - 36 + i * 18], [x + w + 4, b - 21 + i * 18], [x - 4, b - 20 + i * 17]], s + i, 0.8), { c: i ? "#b5703f" : "#c98448", sombra: "#8a5238", dy: 4, w: 2.4 }); for (const X of [x + 2, x + w - 10]) pieza(g, caja(X, b - 42, 9, 46, 3), { c: MC, sombra: M, dx: 3, w: 2.2 });
  },
  /* La raíz que zumba: un betarragón eléctrico. */
  transformador(g, x, y, w, h, a, s) {
    const cx = x + w / 2, b = y + h, C = "#b85fd0"; sombraDe(g, x, y, w, h);
    for (const [d, e] of [[-0.46, -1], [-0.3, -1], [0.3, 1], [0.46, 1]]) cordon(g, () => { g.beginPath(); g.moveTo(cx + w * d * 0.6, b - 12); g.quadraticCurveTo(cx + w * d, b - 6, cx + w * (d + e * 0.12), b + 4); }, 6, "#d98fe0", 3.6);
    pieza(g, gg => poli(gg, [[cx - 8, y - a + 6], [cx - w * 0.32, y - a + 16], [cx - w * 0.5, y + 2], [cx - w * 0.42, b - 16], [cx - w * 0.16, b - 2], [cx, b + 5], [cx + w * 0.16, b - 2], [cx + w * 0.42, b - 16], [cx + w * 0.5, y + 2], [cx + w * 0.32, y - a + 16], [cx + 8, y - a + 6]], s, 1), { c: C, sombra: "#7f3aa3", dx: 8, dy: 4, w: 2.9, dentro: gg => { gg.beginPath(); for (const [q, r] of [[0.2, 0.36], [0.45, 0.46], [0.72, 0.4]]) { const Y = y - a + 14 + (h + a - 20) * q; gg.moveTo(cx - w * r, Y); gg.quadraticCurveTo(cx, Y + 9, cx + w * r, Y); } trazo(gg, 1.8, "#8f45b0"); }, luz: gg => { gg.beginPath(); gg.moveTo(cx - w * 0.36, y - 2); gg.quadraticCurveTo(cx - w * 0.36, y - a + 24, cx - w * 0.18, y - a + 18); trazo(gg, 5, "rgba(255,255,255,.55)"); } });
    for (const [r, l] of [[-2.2, 26], [-1.57, 32], [-0.95, 26]]) hoja(g, cx, y - a + 10, l, r, l > 30 ? H.pasto : H.pasto2, 1);
  },
  /* Media nuez con ruedas de botón. */
  vagoneta(g, x, y, w, h, a, s) {
    const cx = x + w / 2, b = y + h; sombraDe(g, x, y, w, h);
    pieza(g, gg => poli(gg, [[x - 3, y - 6], [x + 3, b - 8], [cx, b - 1], [x + w - 3, b - 8], [x + w + 3, y - 6]], s, 0.7), { c: "#c98448", sombra: "#935a38", dx: 5, w: 2.5, dentro: gg => { gg.beginPath(); for (let i = 1; i < 5; i++) { gg.moveTo(x + w * i / 5, y - 6); gg.quadraticCurveTo(x + w * i / 5 + 4, y + 8, x + w * i / 5 - 2, b); } trazo(gg, 1.4, "#935a38"); } });
    pieza(g, gg => poli(gg, [[x - 3, y - 6], [x + 8, y - 17], [cx, y - 21], [x + w - 8, y - 16], [x + w + 3, y - 6], [cx, y]], s, 1), { c: "#7a4c40", sombra: "#54303a", dx: 4, dy: 3, w: 2.3 }); for (const [X, Y, r] of [[cx - 8, y - 13, 4], [cx + 7, y - 15, 5]]) { ovalo(g, X, Y, r, r * 0.8, 3, 0.12, 8); llena(g, "#b98a78", 1.5); }
    for (const X of [x + 6, x + w - 6]) { ovalo(g, X, b - 2, 7, 7, 2, 0.03, 11); llena(g, "#ff7f6a", 2.2); g.fillStyle = TINTA; for (const [p, q] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) { g.beginPath(); g.arc(X + p, b - 2 + q, 0.9, 0, TAU); g.fill(); } }
  },
  puntal(g, x, y, w, h, a, s) {
    const cx = x + w / 2, b = y + h; sombraDe(g, x - 4, y, w + 8, h); cordon(g, () => { g.beginPath(); g.moveTo(cx, b - 2); g.quadraticCurveTo(cx + 3, y - a * 0.4, cx - 1, y - a - 6); }, 9, H.raiz, 4); g.beginPath(); g.moveTo(cx - 2, b - 8); g.quadraticCurveTo(cx + 1, y - a * 0.4, cx - 3, y - a); trazo(g, 1.8, "#f0c090");
    cordon(g, () => { g.beginPath(); g.moveTo(cx, y - a * 0.5); g.quadraticCurveTo(cx + 9, y - a * 0.7, cx + 12, y - a - 4); }, 4.4, H.raiz, 3.4); hoja(g, cx + 11, y - a - 2, 12, -0.5, H.pasto, 1); hongo(g, cx - 6, b + 1, 6, 6, "#ff9f5a", s);
  }
};
/* Una repisa de dos pisos; `pon(g, x, y, i, fila)` pone cada cosa con la base en (x, y). */
function repisa(g, x, y, w, h, a, s, filas, pon) {
  const b = y + h, t = y - a; sombraDe(g, x, y, w, h);
  pieza(g, gg => poli(gg, [[x - 2, t], [x + w / 2, t - 4], [x + w + 2, t], [x + w + 1, b], [x - 1, b]], s, 0.7), { c: "#8a5238", sombra: "#663a3f", dx: 3, dy: 3, w: 2.6 });
  const al = (b - t - 6) / filas, n = Math.max(2, Math.round(w / 25));
  for (let f = 0; f < filas; f++) { const Y = t + 3 + (f + 1) * al - 3; g.fillStyle = "rgba(60,20,60,.35)"; g.fillRect(x + 3, Y - al + 5, w - 6, al - 6); for (let i = 0; i < n; i++) pon(g, x + (i + 0.5) * w / n, Y - 1, i + f * 3, f); pieza(g, caja(x - 3, Y - 2, w + 6, 6.4, 3), { c: MC, sombra: M, dy: 2, w: 2 }); }
}

/* ============================================================
   Lo que se mueve en los muebles.
   ============================================================ */
export const VIVO = {
  pantallas(g, x, y, w, h, a, t, luz) {
    for (let i = 0; i < 4; i++) {
      const X = x + w * (0.14 + i * 0.24), Y = y - a + 20 + (i % 2) * 5; if (!luz) continue; g.save(); ovalo(g, X, Y, 14, 12, i, 0.04, 12); g.clip(); g.fillStyle = ["#7fe0c8", "#a8e87f", "#8fd0ff", "#ffd98a"][i]; g.fillRect(X - 16, Y - 14, 32, 28); g.fillStyle = "rgba(40,90,90,.35)"; g.fillRect(X - 16, Y + 4, 32, 12);
      const f = (t / (2600 + i * 400) + i * 0.3) % 1.6; if (f < 1) { g.save(); g.translate(X - 18 + f * 36, Y + 6 - Math.abs(Math.sin(t / 110)) * 2); g.fillStyle = ["#ff5f6e", "#4f8dff", "#ffb13d", "#c58bff"][(i + Math.floor(t / 4200)) % 4]; g.beginPath(); g.ellipse(0, -5, 5, 3.6, 0, Math.PI, 0); g.fill(); trazo(g, 1.1); g.fillStyle = H.crema; g.fillRect(-2, -5, 4, 5); g.restore(); }
      g.fillStyle = "rgba(255,255,255,.2)"; g.fillRect(X - 16, Y - 14 + (t / 40 + i * 9) % 30, 32, 3); g.restore(); g.beginPath(); g.ellipse(X - 4, Y - 6, 6, 3, -0.5, 3.3, 5.6); trazo(g, 2, "rgba(255,255,255,.85)");
    }
  },
  "mesa-lab"(g, x, y, w, h, a, t) { const C = ["#ff5f6e", "#ffd24f", "#7fb8ff", "#ff7fb0", "#9be064", "#c58bff", "#ff9f5a"]; for (let i = 0; i < 7; i++) { const f = i % 2, X = x + 18 + i * (w - 36) / 6, Y = y - a + h * (f ? 0.72 : 0.46), b = Math.sin(t / 620 + i * 1.4); g.save(); g.translate(X, Y); g.scale(1 - b * 0.03, 1 + b * 0.05); hongo(g, 0, 0, 9 + (i % 3) * 1.6, 9 + ((i * 2) % 3) * 4, C[i], i, b * 0.06); g.restore(); if (i === 2 || i === 5) ojos(g, X, Y - 6, 2.4, 1.7, t, i); } },
  probetas(g, x, y, w, h, a, t) { for (const [k, al] of [[0.18, 34], [0.52, 46], [0.84, 30]]) for (let i = 0; i < 4; i++) { const f = (t / 1500 + i / 4 + k) % 1; g.fillStyle = `rgba(255,255,255,${0.8 * (1 - f)})`; g.beginPath(); g.arc(x + w * k + Math.sin(f * 9 + i) * 4, y + h * 0.62 - 10 - f * al * 0.64, 1.3 + i * 0.4, 0, TAU); g.fill(); } humo(g, x + w * 0.52, y - 40, t, 3, 22, "190,255,170", 0.6); },
  torre(g, x, y, w, h, a, t) {
    const cx = x + w / 2, by = y + h * 0.66, R = w * 0.48;
    g.save(); ovalo(g, cx, by - 11, R - 12, R * 0.5 - 8, 3, 0.02, 18); g.clip(); g.fillStyle = "#3a93c4"; g.fillRect(x, by - 34, w, 60); g.fillStyle = "#6fd0e8"; ovalo(g, cx - 4, by - 7, R - 22, R * 0.36, 5, 0.05, 14); g.fill(); for (let i = 0; i < 2; i++) { const f = (t / 2600 + i / 2) % 1; g.beginPath(); g.ellipse(cx, by - 8, (R - 14) * f, (R * 0.5 - 9) * f, 0, 0, TAU); trazo(g, 2, `rgba(230,250,255,${0.9 * (1 - f)})`); } g.restore();
    /* Balde, postes y techo: van encima del agua. */
    const bb = Math.sin(t / 1100) * 5; g.beginPath(); g.moveTo(cx, y - a + 20); g.lineTo(cx, by - 34 + bb); trazo(g, 3); g.beginPath(); g.moveTo(cx, y - a + 20); g.lineTo(cx, by - 34 + bb); trazo(g, 1.4, "#e8c98a");
    pieza(g, gg => { gg.beginPath(); gg.moveTo(cx - 12, by - 34 + bb); gg.lineTo(cx + 12, by - 34 + bb); gg.lineTo(cx + 9, by - 15 + bb); gg.lineTo(cx - 9, by - 15 + bb); gg.closePath(); }, { c: MC, sombra: M, dx: 4, w: 2.2, dentro: gg => { gg.fillStyle = "#ff7f6a"; gg.fillRect(cx - 14, by - 27 + bb, 28, 4); } });
    for (const X of [x + 8, x + w - 8]) cordon(g, () => { g.beginPath(); g.moveTo(X, by); g.lineTo(X + (X < cx ? 4 : -4), y - a + 22); }, 7, H.raiz, 4);
    cordon(g, () => { g.beginPath(); g.moveTo(x + 6, y - a + 24); g.lineTo(x + w - 6, y - a + 24); }, 6, MC, 3.6);
    const tr = gg => poli(gg, [[x - 10, y - a + 26], [x + 6, y - a + 6], [cx - 10, y - a - 18], [cx + 10, y - a - 18], [x + w - 6, y - a + 6], [x + w + 10, y - a + 26], [cx, y - a + 32]], 9, 1.2); pieza(g, tr, { c: "#f2c45e", sombra: "#cf933c", dx: 8, dy: 4, w: 2.8, dentro: gg => { gg.beginPath(); for (let f = 0; f < 4; f++) for (let i = 0; i < 12; i++) { const X = x - 8 + i * (w + 16) / 11 + (f % 2) * 5, Y = y - a - 10 + f * 11; gg.moveTo(X, Y); gg.lineTo(X + (X - cx) * 0.06, Y + 9); } trazo(gg, 1.6, "#bd812f"); } }); hoja(g, cx, y - a - 16, 20, -1.1, H.pasto, 1); hoja(g, cx, y - a - 16, 16, -2.2, H.pasto2, 1);
  },
  tuberia(g, x, y, w, h, a, t, luz) { if (h > w) { if (luz) for (let i = 0; i < 2; i++) { const f = (t / 1500 + i / 2) % 1, X = x + w / 2 + Math.sin(f * TAU) * 5; g.fillStyle = "#fff3a0"; g.beginPath(); g.arc(X, y + f * h, 3, 0, TAU); g.fill(); trazo(g, 1.2); } } else { const f = (t / 1300) % 1, X = x + w - 6, Y = y + h / 2; g.fillStyle = H.agua; g.globalAlpha = 1 - f * 0.4; ovalo(g, X, Y + f * 13, 2.4, 3.4, 1, 0.03, 8); llena(g, H.agua, 1.2); g.globalAlpha = 1; } },
  /* La Lombriz Ascensor asoma, mira y se vuelve a hundir. */
  jaula(g, x, y, w, h, a, t) {
    const cx = x + w / 2, cy = y + h * 0.62, sube = 30 + Math.sin(t / 1400) * 9, mece = Math.sin(t / 900) * 4;
    g.save(); g.beginPath(); g.rect(x - 60, y - 160, w + 120, cy - y + 160); g.ellipse(cx, cy, w * 0.36, h * 0.25, 0, 0, Math.PI); g.clip();
    const R = 25, f = gg => { gg.beginPath(); gg.moveTo(cx - R, cy + 40); gg.bezierCurveTo(cx - R - 3, cy, cx - R + mece, cy - sube * 0.6, cx - R + 2 + mece * 2, cy - sube - 14); gg.bezierCurveTo(cx - R + 6 + mece * 2, cy - sube - 42, cx + R - 6 + mece * 2, cy - sube - 42, cx + R - 2 + mece * 2, cy - sube - 14); gg.bezierCurveTo(cx + R + mece, cy - sube * 0.6, cx + R + 3, cy, cx + R, cy + 40); gg.closePath(); };
    pieza(g, f, { c: "#ff9fae", sombra: "#e0688a", dx: 8, w: 2.8, dentro: gg => { gg.beginPath(); for (let i = 0; i < 7; i++) { const Y = cy + 10 - i * 11; gg.moveTo(cx - 40, Y - 3); gg.quadraticCurveTo(cx + mece, Y + 6, cx + 40, Y - 3); } trazo(gg, 1.8, "#d9567f"); } });
    g.restore(); const X = cx + mece * 2, Y = cy - sube - 20; ojos(g, X, Y, 8.6, 6.4, t, 2); g.beginPath(); g.moveTo(X - 6, Y + 11); g.quadraticCurveTo(X, Y + 16, X + 7, Y + 10); trazo(g, 2.2); g.fillStyle = "rgba(255,70,110,.45)"; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(X + e * 15, Y + 8, 4, 2.4, 0, 0, TAU); g.fill(); }
    /* Gorra de ascensorista. */ g.save(); g.translate(X, Y - 13); g.rotate(mece * 0.02); pieza(g, gg => { gg.beginPath(); gg.moveTo(-15, 0); gg.quadraticCurveTo(-15, -14, 0, -15); gg.quadraticCurveTo(15, -14, 15, 0); gg.closePath(); }, { c: "#4f6fd9", sombra: "#35479d", dx: 4, w: 2.2 }); pieza(g, gg => { gg.beginPath(); gg.ellipse(3, 0, 18, 4.4, 0, 0, TAU); }, { c: "#35479d", w: 2 }); ovalo(g, 0, -7, 3.4, 3.4, 1, 0.04, 9); llena(g, "#ffd84f", 1.6); g.restore();
  },
  camilla(g, x, y, w, h, a, t) { const cx = x + w / 2, cy = y + h * 0.42 - 5; g.save(); ovalo(g, cx, cy, w / 2 - 5, h * 0.29, 3, 0.04, 16); g.clip(); g.fillStyle = "#9a604a"; ovalo(g, cx + 3, cy + 2, w / 2 - 12, h * 0.2, 5, 0.05, 14); g.fill(); g.restore(); for (let i = 0; i < 5; i++) { const f = (t / (1500 + i * 170) + i * 0.21) % 1, X = cx - 20 + i * 11, Y = cy + (i % 2 ? 3 : -3), r = f < 0.85 ? 1.5 + f * 4 : 6; g.beginPath(); g.arc(X, Y - f * 2, r, 0, TAU); if (f < 0.85) { llena(g, "#c4846a", 1.3); g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.arc(X - r * 0.3, Y - f * 2 - r * 0.3, r * 0.24, 0, TAU); g.fill(); } else trazo(g, 1.2, "rgba(255,220,200,.6)"); } humo(g, cx, cy - 6, t, 3, 24); },
  mesa(g, x, y, w, h, a, t) { for (const k of [0.09, 0.26, 0.82]) humo(g, x + w * k, y - a + (k === 0.26 ? h * 0.2 : h * 0.24), t + k * 5000, 2, 16, "255,250,235", 0.5); },
  /* Vidrio con luciérnagas; en el apagón se quedan dormidas en el fondo. */
  generador(g, x, y, w, h, a, t, luz) {
    const cx = x + w / 2, b = y + h - 8, r = w * 0.44, al = h * 0.7 + a + 22, top = b - al; if (luz) { g.save(); g.globalCompositeOperation = "lighter"; for (const [k, al2] of [[1.5, 0.08], [1.2, 0.1]]) { g.fillStyle = `rgba(255,220,110,${al2 + 0.03 * Math.sin(t / 420)})`; ovalo(g, cx, b - al * 0.45, r * k, al * 0.62 * k, Math.floor(t / 160) % 5, 0.03, 14); g.fill(); } g.restore(); }
    const f = gg => poli(gg, [[cx - r * 0.66, top], [cx - r * 0.98, top + al * 0.16], [cx - r, b - al * 0.12], [cx - r * 0.8, b], [cx + r * 0.8, b], [cx + r, b - al * 0.12], [cx + r * 0.98, top + al * 0.16], [cx + r * 0.66, top]], 7, 0.6);
    f(g); g.fillStyle = luz ? "rgba(255,240,170,.42)" : "rgba(120,130,190,.4)"; g.fill(); g.save(); g.clip(); g.fillStyle = "rgba(110,160,70,.75)"; ovalo(g, cx, b + 2, r * 0.96, 15, 3, 0.05, 12); g.fill(); cordon(g, () => { g.beginPath(); g.moveTo(cx - 4, b); g.quadraticCurveTo(cx - 12, b - al * 0.4, cx + 6, b - al * 0.66); g.moveTo(cx - 8, b - al * 0.32); g.lineTo(cx + 18, b - al * 0.48); }, 4, H.raiz, 3); hoja(g, cx + 5, b - al * 0.64, 14, -0.9, H.pasto, 1);
    for (let i = 0; i < 16; i++) { const p = i * 1.7, X = luz ? cx + Math.sin(t / (900 + i * 60) + p) * r * 0.74 : cx - r * 0.7 + (i / 15) * r * 1.4, Y = luz ? b - al * 0.46 + Math.cos(t / (700 + i * 47) + p * 1.3) * al * 0.36 : b - 6 - (i % 3) * 4; if (luz) luciernaga(g, X, Y, t, i, 2.3 + (i % 3) * 0.5); else { ovalo(g, X, Y, 3, 2.4, i, 0.05, 7); llena(g, "#8d88a8", 1.1); } }
    g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(cx + r * 0.5, top, r, al); g.beginPath(); g.moveTo(cx - r * 0.72, top + al * 0.24); g.quadraticCurveTo(cx - r * 0.82, b - al * 0.5, cx - r * 0.72, b - al * 0.2); trazo(g, 6, "rgba(255,255,255,.75)"); g.restore(); f(g); trazo(g, 3);
    pieza(g, caja(cx - r * 0.78, top - 13, r * 1.56, 17, 5), { c: "#ff8a6a", sombra: "#cf5560", dy: 5, w: 2.6, dentro: gg => { gg.beginPath(); for (let i = 1; i < 12; i++) { gg.moveTo(cx - r * 0.78 + i * r * 0.13, top - 13); gg.lineTo(cx - r * 0.78 + i * r * 0.13, top + 5); } trazo(gg, 1.4, "#cf5560"); gg.fillStyle = TINTA; for (const d of [-0.4, 0, 0.4]) { gg.beginPath(); gg.ellipse(cx + r * d, top - 9, 4, 1.6, 0, 0, TAU); gg.fill(); } } });
  },
  explosivos(g, x, y, w, h, a, t) { const cx = x + w / 2; for (let i = 0; i < 5; i++) { const s = Math.sin(t / 60 + i * 2) * (Math.sin(t / 900 + i) > 0.7 ? 1.4 : 0.2), X = cx - 17 + i * 8.5 + s, Y = y - 8 - (i % 2) * 7; g.save(); g.translate(X, Y); g.rotate((i - 2) * 0.3); pieza(g, gg => { gg.beginPath(); gg.moveTo(0, -12); gg.quadraticCurveTo(8, -4, 0, 11); gg.quadraticCurveTo(-8, -4, 0, -12); }, { c: i % 2 ? "#a5dc5a" : "#ff8f5a", sombra: i % 2 ? "#6aa53a" : "#d95f3f", dx: 2.4, w: 1.9, dentro: gg => { gg.fillStyle = "rgba(255,255,255,.45)"; for (const q of [-4, 1, 6]) { gg.beginPath(); gg.arc(0, q, 1.8, 0, TAU); gg.fill(); } } }); g.restore(); } },
  trituradora(g, x, y, w, h, a, t) { humo(g, x + w * 0.5, y - a - 8, t, 4, 34, "215,240,150"); for (let i = 0; i < 3; i++) { const X = x + w * 0.5 + Math.sin(t / 340 + i * 2.2) * w * 0.4, Y = y - a - 12 + Math.cos(t / 270 + i * 3) * 11; g.fillStyle = TINTA; g.beginPath(); g.arc(X, Y, 1.8, 0, TAU); g.fill(); g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.ellipse(X - 1.4, Y - 2, 2.2, 1, 0.5, 0, TAU); g.ellipse(X + 1.4, Y - 2, 2.2, 1, -0.5, 0, TAU); g.fill(); } const q = Math.max(0, Math.sin(t / 1300)), X = x + w * 0.84, Y = y - a + 12; cordon(g, () => { g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + 1, Y - 9 * q, X - 4, Y - 14 * q); }, 5.4, "#ff9fae", 3); if (q > 0.4) { g.fillStyle = TINTA; g.beginPath(); g.arc(X - 5, Y - 14 * q - 1, 1.1, 0, TAU); g.fill(); } },
  transformador(g, x, y, w, h, a, t, luz) {
    const cx = x + w / 2, vib = luz ? Math.sin(t / 28) * 0.5 : 0; ojos(g, cx + vib, y - a * 0.1, 11, 8, t, 4); g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(cx - 12 + i * 3 + vib, y + 19 + (i % 2 ? -3 : 3)); trazo(g, 2.6);
    if (luz) for (let i = 0; i < 3; i++) { const q = Math.floor(t / 90) + i * 7; if (azarMano(q, i) < 0.5) continue; const e = i % 2 ? 1 : -1, X = cx + e * w * 0.46, Y = y + 4 + i * 9; const l = () => { g.beginPath(); g.moveTo(X, Y); let px = X, py = Y; for (let k = 1; k < 5; k++) { px += e * 7; py += (azarMano(q, k, 3) - 0.5) * 18; g.lineTo(px, py); } }; l(); trazo(g, 5); l(); trazo(g, 2.4, "#fff29a"); chispa(g, X + e * 30, Y, 5, "#fff29a"); }
  }
};

/* ============================================================
   Las 22 estaciones y los puntos de sabotaje. Pies en (0, 0).
   ============================================================ */
const mesita = (g, w = 34, al = 14, s = 1) => { for (const X of [-w / 2 + 3, w / 2 - 7]) pieza(g, caja(X, -al, 5, al, 2), { c: MO, w: 1.8 }); pieza(g, caja(-w / 2, -al - 8, w, 10, 4), { c: MC, sombra: M, dy: 3.4, w: 2.1 }); };
export const PUESTO = {
  /* Tablero de ramitas: la savia tiene que llegar a la flor. */
  e0(g) { pieza(g, caja(-19, -44, 38, 40, 6), { c: "#8a5238", sombra: "#663a3f", dx: 3, dy: 3, w: 2.4 }); pieza(g, caja(-15, -40, 30, 31, 4), { c: "#e8c790", sombra: "#c99a62", dy: -3, w: 1.8 }); const l = () => { g.beginPath(); g.moveTo(-15, -32); g.lineTo(-5, -32); g.quadraticCurveTo(-2, -31, -2, -26); g.lineTo(-2, -20); g.quadraticCurveTo(-1, -16, 4, -16); g.lineTo(9, -16); }; cordon(g, l, 3.6, H.raiz, 3); g.beginPath(); g.moveTo(5, -34); g.lineTo(11, -34); g.moveTo(8, -37); g.lineTo(8, -28); trazo(g, 5); g.beginPath(); g.moveTo(5, -34); g.lineTo(11, -34); g.moveTo(8, -37); g.lineTo(8, -28); trazo(g, 2.4, "#a89078"); for (const X of [-14, 9]) pieza(g, caja(X, -6, 5, 7, 2), { c: MO, w: 1.7 }); },
  e1(g) { for (const [X, c, r] of [[-13, "#f29a3f", 0], [0, "#e2583c", 1], [13, "#9ccc50", 2]]) { hojaSuelta(g, X - 1, -20, r); hojaSuelta(g, X + 2, -24, r + 4); pieza(g, gg => poli(gg, [[X - 7, -16], [X + 7, -16], [X + 5, 1], [X - 5, 1]], r, 0.3), { c: "#e0ad68", sombra: "#b57c42", dx: 2.4, w: 1.9, dentro: gg => { gg.beginPath(); for (const q of [-11, -6]) { gg.moveTo(X - 8, q); gg.lineTo(X + 8, q); } trazo(gg, 1.1, "#a3703c"); } }); ovalo(g, X, -7, 2.8, 2.8, 1, 0.05, 8); llena(g, c, 1.2); } },
  e2(g) { mesita(g, 38, 12); for (const [X, r] of [[-10, 0], [8, 1]]) { vasija(g, X, -18, 7, 11, r ? "#e0714a" : "#7f9be8", r); mata(g, X, -28, 8, H.pasto2, H.pasto, r); } },
  e3(g) { pieza(g, caja(-20, -15, 40, 16, 4), { c: M, sombra: MO, dy: 4, w: 2.3, dentro: gg => { gg.beginPath(); for (const q of [-9, 1, 11]) { gg.moveTo(q, -16); gg.lineTo(q, 2); } trazo(gg, 1.3, MO); } }); pieza(g, gg => ovalo(gg, 0, -15, 19, 6, 1, 0.05, 12), { c: "#6b3f3a", w: 2 }); },
  e4(g) { for (const X of [-15, 15]) cordon(g, () => { g.beginPath(); g.moveTo(X, 0); g.lineTo(X * 0.86, -34); }, 5, H.raiz, 3.4); pieza(g, caja(-15, -37, 30, 13, 6), { c: MC, sombra: M, dy: 4, w: 2.2, dentro: gg => { gg.beginPath(); for (let i = -10; i < 12; i += 4) { gg.moveTo(i, -38); gg.lineTo(i + 2, -23); } trazo(gg, 2.4, "#e8d3a0"); } }); g.beginPath(); g.moveTo(-2, -25); g.lineTo(-2, -12); trazo(g, 2.4, "#c9a56a"); pieza(g, gg => { gg.beginPath(); gg.moveTo(-9, -13); gg.lineTo(5, -13); gg.lineTo(3, -1); gg.lineTo(-7, -1); gg.closePath(); }, { c: "#ff8a6a", sombra: "#cf5560", dx: 3, w: 1.9 }); },
  e5(g) { for (const [q, c] of [[0, "#ff6a5f"], [1, "#ffd24f"], [2, "#5fc8ff"]]) { const X = -13 + q * 13; cordon(g, () => { g.beginPath(); g.moveTo(X, -26); g.bezierCurveTo(X + 8, -14, X - 9, -10, X + 3, -1); }, 4, c, 3); } pieza(g, caja(-21, -39, 42, 15, 6), { c: "#a9d25e", sombra: "#74a53e", dy: 4, w: 2.3 }); for (let q = 0; q < 3; q++) { ovalo(g, -13 + q * 13, -40, 5, 3.4, q, 0.05, 9); llena(g, ["#ff6a5f", "#ffd24f", "#5fc8ff"][q], 1.8); } },
  e6(g) { pieza(g, gg => poli(gg, [[-15, 1], [-12, -13], [12, -13], [15, 1]], 1, 0.4), { c: "#a9a4bb", sombra: "#7f7a99", dx: 4, w: 2.2 }); g.beginPath(); g.moveTo(-7, -13); g.lineTo(7, -13); trazo(g, 4); },
  e7(g) { mesita(g, 36, 13); pieza(g, gg => ovalo(gg, -4, -22, 12, 5, 1, 0.05, 12), { c: "#9a604a", sombra: "#6d3f36", dy: -2, w: 1.8 }); cordon(g, () => { g.beginPath(); g.moveTo(8, -28); g.lineTo(16, -20); }, 3.6, MO, 2.8); ovalo(g, 1, -35, 10, 10, 2, 0.03, 12); g.fillStyle = "rgba(190,235,255,.75)"; g.fill(); trazo(g, 6); ovalo(g, 1, -35, 10, 10, 2, 0.03, 12); trazo(g, 2.8, "#ffd24f"); g.beginPath(); g.arc(1, -35, 6, 3.5, 4.6); trazo(g, 2, "#fff"); },
  /* La olla: la tarea que tienen todos. */
  e8(g) { for (const [X, r] of [[-11, 0.5], [0, 0], [11, -0.5]]) { g.save(); g.translate(X, -1); g.rotate(r); cordon(g, () => { g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, -2); }, 4.6, MO, 3); g.restore(); } pieza(g, gg => poli(gg, [[-23, -34], [-26, -20], [-19, -6], [0, -3], [19, -6], [26, -20], [23, -34]], 2, 0.5), { c: "#5d5a8a", sombra: "#3d3868", dx: 6, dy: 2, w: 2.8, luz: gg => { gg.beginPath(); gg.moveTo(-19, -28); gg.quadraticCurveTo(-21, -18, -15, -11); trazo(gg, 3.4, "rgba(255,255,255,.4)"); } }); for (const e of [-1, 1]) { g.beginPath(); g.arc(e * 27, -26, 4.4, 0, TAU); trazo(g, 4.6); g.beginPath(); g.arc(e * 27, -26, 4.4, 0, TAU); trazo(g, 2, "#8d88c0"); } },
  e9(g) { mesita(g, 36, 10); pieza(g, gg => poli(gg, [[-12, -36], [-15, -26], [-10, -18], [10, -18], [15, -26], [12, -36], [0, -40]], 3, 0.4), { c: "#ff8fb0", sombra: "#d9608f", dx: 4, dy: 2, w: 2.3, dentro: gg => { gg.fillStyle = "#fff"; for (const [a, b] of [[-6, -29], [5, -25], [3, -34]]) { gg.beginPath(); gg.arc(a, b, 2, 0, TAU); gg.fill(); } } }); cordon(g, () => { g.beginPath(); g.moveTo(13, -25); g.quadraticCurveTo(20, -26, 21, -36); }, 4, "#ff8fb0", 3); cordon(g, () => { g.beginPath(); g.arc(-15, -28, 7, 1.7, 4.8); }, 2.6, "#ff8fb0", 2.8); ovalo(g, 0, -41, 3.4, 3.2, 1, 0.05, 8); llena(g, "#ffd24f", 1.8); },
  e10(g) { mesita(g, 32, 12); frasco(g, 0, -20, 12, 25, 2, gg => { gg.fillStyle = "#ffe9a0"; gg.fillRect(-14, -46, 28, 30); }, "#ff8a6a"); },
  e11(g) { pieza(g, gg => poli(gg, [[-24, 1], [-20, -8], [20, -8], [24, 1]], 1, 0.4), { c: M, sombra: MO, dy: 3, w: 2.2 }); },
  e12(g) { mesita(g, 40, 15); pieza(g, caja(-17, -29, 34, 9, 4), { c: "#7f9be8", sombra: "#5670bd", dy: 3, w: 2 }); for (let i = 0; i < 9; i++) { ovalo(g, -12 + (i % 5) * 6, -30 - Math.floor(i / 5) * 4, 2.8, 3.4, i, 0.06, 7); llena(g, ["#ffcf5a", "#d9773f", "#f2ead2"][i % 3], 1.3); } },
  e13(g) { cordon(g, () => { g.beginPath(); g.moveTo(12, -12); g.lineTo(25, -17); }, 3.6, MO, 3); pieza(g, gg => poli(gg, [[-19, -20], [15, -20], [10, -5], [-13, -5]], 1, 0.4), { c: "#ff8a6a", sombra: "#cf5560", dy: 3.4, w: 2.3 }); saco(g, -8, -18, 8.6, 1); saco(g, 6, -18, 8.6, 2, "#f0cd98", "#7fae4a"); saco(g, -1, -28, 8, 3, "#dcae76", "#c9704a"); ovalo(g, -11, -3, 6, 6, 1, 0.03, 10); llena(g, "#5d5a8a", 2.2); ovalo(g, -11, -3, 2, 2, 1, 0.03, 7); llena(g, H.crema, 1); g.beginPath(); g.moveTo(10, -5); g.lineTo(12, 0); trazo(g, 4); },
  e14(g) { for (const X of [-19, 19]) cordon(g, () => { g.beginPath(); g.moveTo(X, 0); g.lineTo(X * 0.92, -40); }, 4.4, H.raiz, 3.2); g.beginPath(); g.moveTo(-18, -39); g.quadraticCurveTo(0, -31, 18, -39); trazo(g, 2.6, "#7d4a2f"); },
  e15(g) { cordon(g, () => { g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(-3, -26, 2, -42); g.moveTo(-1, -22); g.quadraticCurveTo(-9, -26, -13, -34); g.moveTo(0, -28); g.quadraticCurveTo(8, -30, 13, -38); }, 3.4, H.pasto2, 3); hoja(g, 0, -18, 14, -0.3, H.pasto, 1); hoja(g, -1, -16, 13, -2.8, H.pasto, 1); vasija(g, 0, 0, 12, 14, "#e0714a", 2, 0.86); },
  e16(g) { saco(g, -4, 0, 17, 3, "#e6bd83"); g.beginPath(); g.moveTo(-10, -17); g.lineTo(-2, -10); g.lineTo(-6, -4); trazo(g, 5, "#8a5238"); g.beginPath(); for (const [a, b] of [[-9, -13], [-4, -9], [-5, -5]]) { g.moveTo(a - 3, b + 1); g.lineTo(a + 3, b - 3); } trazo(g, 2, "#ff5f7e"); cordon(g, () => { g.beginPath(); g.moveTo(12, -4); g.lineTo(20, -24); }, 2, "#dfe6f5", 2.4); g.beginPath(); g.moveTo(-3, -9); g.quadraticCurveTo(12, 4, 20, -22); trazo(g, 1.6, "#ff5f7e"); },
  e17(g) { pieza(g, gg => poli(gg, [[-14, 1], [-11, -20], [11, -20], [14, 1]], 1, 0.4), { c: "#c98448", sombra: "#935a38", dx: 5, w: 2.3 }); pieza(g, gg => poli(gg, [[-17, -36], [17, -36], [9, -20], [-9, -20]], 2, 0.4), { c: "#a9a4bb", sombra: "#7f7a99", dx: 5, w: 2.3 }); for (let i = 0; i < 4; i++) { ovalo(g, -10 + i * 6.6, -37, 5, 4, i, 0.1, 8); llena(g, i % 2 ? "#e0ad68" : "#b5703f", 1.6); } pieza(g, caja(-7, -11, 14, 9, 3), { c: "#5a2f3a", w: 1.8 }); },
  /* Un nudo de raíces de colores. */
  e18(g) { const C = ["#ff8f6a", "#7fc85a", "#7fb8ff", "#ffd24f"]; for (let i = 0; i < 4; i++) { const a = i * 0.8; cordon(g, () => { g.beginPath(); g.ellipse(0, -21, 17 - i * 2, 11 + i * 1.4, a, 0.4, 5.9); }, 4, C[i], 3); } for (const [X, i] of [[-16, 0], [15, 1], [-9, 2], [9, 3]]) cordon(g, () => { g.beginPath(); g.moveTo(X * 0.7, -13); g.quadraticCurveTo(X, -8, X * 1.15, 0); }, 4, C[i], 3); },
  e19(g) { mesita(g, 34, 12); pieza(g, caja(-14, -40, 28, 21, 7), { c: "#8d6fd0", sombra: "#5f45a0", dx: 3, dy: 3, w: 2.3 }); pieza(g, caja(-10, -36, 20, 9, 3), { c: "#1d2b4a", w: 1.7 }); for (const [X, c] of [[-6, "#ffd24f"], [6, "#ff6a8f"]]) { ovalo(g, X, -23, 3.4, 3.4, 1, 0.04, 9); llena(g, c, 1.7); } cordon(g, () => { g.beginPath(); g.moveTo(8, -40); g.quadraticCurveTo(12, -48, 8, -54); }, 2.2, H.raiz, 2.4); },
  e20(g) { cordon(g, () => { g.beginPath(); g.moveTo(-22, 0); g.lineTo(22, 0); }, 3, H.raiz, 3); pieza(g, gg => poli(gg, [[-18, -22], [-14, -7], [0, -3], [14, -7], [18, -22]], 1, 0.4), { c: "#c98448", sombra: "#935a38", dx: 5, w: 2.3, dentro: gg => { gg.beginPath(); for (const q of [-10, -3, 5, 11]) { gg.moveTo(q, -22); gg.quadraticCurveTo(q + 3, -14, q - 1, -4); } trazo(gg, 1.3, "#935a38"); } }); for (const [X, Y] of [[-9, -24], [0, -27], [9, -24]]) bellota(g, X, Y, 5, X + 20, X * 0.05); for (const X of [-9, 9]) { ovalo(g, X, -2, 5, 5, 1, 0.03, 10); llena(g, "#ff7f6a", 2); } },
  e21(g) { pieza(g, gg => poli(gg, [[-23, 2], [-19, -16], [-9, -29], [5, -32], [17, -21], [23, 2], [0, 5]], 4, 1), { c: "#a0633f", sombra: "#6f4038", dx: 5, dy: 4, w: 2.5, dentro: gg => { gg.fillStyle = "#c48a5c"; for (let i = 0; i < 9; i++) { ovalo(gg, -15 + azarMano(i, 1) * 30, -24 + azarMano(i, 2) * 24, 3, 2.2, i, 0.14, 7); gg.fill(); } } }); ovalo(g, 0, -10, 8, 9, 1, 0.08, 10); llena(g, "#2a1024", 2); cordon(g, () => { g.beginPath(); g.moveTo(14, -10); g.lineTo(22, -33); }, 3.2, MC, 3); pieza(g, gg => poli(gg, [[10, -12], [18, -9], [15, 1], [9, -1]], 1, 0.3), { c: "#c3cfe0", sombra: "#8d9ab5", dx: 2, w: 1.9 }); },
  /* Los puntos de sabotaje y de vigilancia. */
  luces(g) { pieza(g, caja(-16, -42, 32, 41, 7), { c: "#d9a35c", sombra: "#a86d3a", dx: 4, dy: 3, w: 2.5 }); pieza(g, caja(-11, -37, 22, 15, 4), { c: "#3a2050", w: 1.9 }); pieza(g, caja(-4, -18, 8, 13, 3), { c: "#5a2f3a", w: 1.7 }); },
  radio(g) { mesita(g, 34, 9); pieza(g, caja(-15, -36, 30, 20, 8), { c: "#c96f4a", sombra: "#8f4540", dx: 4, dy: 3, w: 2.4 }); g.beginPath(); for (const q of [-30, -26, -22]) { g.moveTo(-10, q); g.lineTo(-1, q); } trazo(g, 1.9, "#ffd9a8"); ovalo(g, 7, -26, 5, 5, 1, 0.03, 10); llena(g, "#ffe9b0", 1.8); },
  vigilancia(g) { pieza(g, gg => poli(gg, [[-14, 1], [-10, -11], [10, -11], [14, 1]], 1, 0.4), { c: M, sombra: MO, dx: 4, w: 2.2 }); },
  panel0(g) { pieza(g, gg => poli(gg, [[-15, 1], [-12, -20], [12, -20], [15, 1]], 1, 0.4), { c: "#ff8a6a", sombra: "#cf5560", dx: 5, w: 2.4 }); },
  panel1(g) { pieza(g, gg => poli(gg, [[-13, 1], [-10, -20], [10, -20], [13, 1]], 1, 0.4), { c: "#a9a4bb", sombra: "#7f7a99", dx: 5, w: 2.4 }); }
};
function rueda(g, x, y, r, a, c) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.arc(0, 0, r, 0, TAU); for (let i = 0; i < 4; i++) { g.moveTo(0, 0); g.lineTo(Math.cos(i * TAU / 4) * (r + 3), Math.sin(i * TAU / 4) * (r + 3)); } trazo(g, 6); g.beginPath(); g.arc(0, 0, r, 0, TAU); for (let i = 0; i < 4; i++) { g.moveTo(0, 0); g.lineTo(Math.cos(i * TAU / 4) * (r + 3), Math.sin(i * TAU / 4) * (r + 3)); } trazo(g, 3, c); ovalo(g, 0, 0, 3.4, 3.4, 1, 0.03, 8); llena(g, "#fff3d6", 1.6); g.restore(); }
/* `mia` = es una tarea pendiente mía: se mueve con más ganas. */
export const PUESTO_VIVO = {
  e0(g, t, mia) { const f = (t / 1600) % 1, P = [[-15, -32], [-5, -32], [-2, -26], [-2, -18], [4, -16], [9, -16]], q = f * 5, i = Math.min(4, Math.floor(q)), k = q - i; ovalo(g, P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k, 2.4, 2.4, 1, 0.04, 8); llena(g, "#8fe8ff", 1.2); for (let i2 = 0; i2 < 5; i2++) { const a = i2 / 5 * TAU + t / 2000; g.fillStyle = mia ? "#ff8fc4" : "#e0b8c8"; g.beginPath(); g.arc(11 + Math.cos(a) * 3, -16 + Math.sin(a) * 3, 2.3, 0, TAU); g.fill(); } g.fillStyle = "#ffd24f"; g.beginPath(); g.arc(11, -16, 2, 0, TAU); g.fill(); },
  e1(g, t) { const f = (t / 2600) % 1; g.save(); g.translate(Math.sin(f * 9) * 9, -52 + f * 30); g.globalAlpha = Math.min(1, (1 - f) * 4); g.scale(0.8, 0.8); g.rotate(f * 5); hojaSuelta(g, 0, 0, 1); g.restore(); },
  e2(g, t) { const b = Math.sin(t / 700) * 0.12; g.save(); g.translate(2, -44); g.rotate(-0.4 + b); cordon(g, () => { g.beginPath(); g.moveTo(-8, 1); g.lineTo(-17, -6); }, 3, "#ff9f5a", 2.6); pieza(g, caja(-8, -8, 16, 14, 4), { c: "#ff9f5a", sombra: "#d9713a", dx: 3, w: 2 }); cordon(g, () => { g.beginPath(); g.arc(8, -1, 6, -1.5, 1.5); }, 2, "#ff9f5a", 2.4); g.restore(); for (let i = 0; i < 3; i++) { const f = (t / 700 + i / 3) % 1; ovalo(g, -15 + i * 2 - f * 2, -44 + f * 17, 1.4, 2.2, i, 0.02, 7); g.fillStyle = `rgba(110,205,235,${1 - f * 0.5})`; g.fill(); } },
  e3(g, t) { for (let i = 0; i < 4; i++) { const b = Math.max(0, Math.sin(t / 620 + i * 1.7)); hongo(g, -13 + i * 8.8, -12, 5.4, 4 + b * 7, ["#ff5f6e", "#ffd24f", "#c58bff", "#ff9f5a"][i], i); } },
  e4(g, t, mia) { const a = mia ? t / 500 : Math.sin(t / 1500) * 0.5; g.save(); g.translate(16, -31); g.rotate(a); cordon(g, () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 11); }, 3, "#c3cfe0", 2.8); ovalo(g, 0, 13, 3.4, 3.4, 1, 0.04, 8); llena(g, "#ff6a5f", 1.7); g.restore(); },
  e5(g, t) { for (let q = 0; q < 3; q++) { const f = (t / 800 + q * 0.33) % 1; ovalo(g, -10 + q * 13, -1 + f * 4, 1.8, 2.2, q, 0.03, 7); g.fillStyle = `rgba(110,205,235,${1 - f})`; g.fill(); } },
  e6(g, t, mia) { const a = -0.5 + (mia ? 0.22 * Math.sin(t / 240) : 0); g.save(); g.translate(0, -13); g.rotate(a); cordon(g, () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -24); }, 4.4, MC, 3.2); ovalo(g, 0, -27, 6, 6, 1, 0.04, 10); llena(g, "#ff5f6e", 2.2); g.fillStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.arc(-2, -29, 1.6, 0, TAU); g.fill(); g.restore(); },
  e7(g, t) { const X = -4 + Math.sin(t / 700) * 6; g.fillStyle = "#ff6a5f"; ovalo(g, X, -23, 3, 2.2, 1, 0.05, 8); llena(g, "#ff6a5f", 1.3); g.fillStyle = TINTA; g.beginPath(); g.arc(X + (Math.cos(t / 700) > 0 ? 2.6 : -2.6), -23, 1.1, 0, TAU); g.fill(); },
  e8(g, t, mia) {
    for (let i = 0; i < 4; i++) { const X = -12 + i * 8, l = 9 + 4 * Math.sin(t / 90 + i * 2); g.beginPath(); g.moveTo(X - 4, -1); g.quadraticCurveTo(X - 4, -l * 0.6, X + Math.sin(t / 110 + i) * 2, -l); g.quadraticCurveTo(X + 5, -l * 0.5, X + 4, -1); g.closePath(); llena(g, i % 2 ? "#ffd24f" : "#ff8a3a", 1.4); }
    pieza(g, gg => ovalo(gg, 0, -34, 24, 8.4, 2, 0.03, 14), { c: "#8d88c0", w: 2.4 }); g.save(); ovalo(g, 0, -34, 20, 6, 2, 0.03, 14); g.clip(); g.fillStyle = "#ffa23d"; g.fillRect(-24, -44, 48, 20); g.fillStyle = "#ffc668"; ovalo(g, Math.sin(t / 800) * 4, -33, 13, 3.4, 3, 0.08, 10); g.fill(); g.restore(); for (let i = 0; i < 4; i++) { const f = (t / (900 + i * 130) + i * 0.3) % 1; g.beginPath(); g.arc(-13 + i * 8.6, -34 + (i % 2) * 2, 0.8 + f * 2.6, 0, TAU); g.globalAlpha = 1 - f * 0.6; llena(g, "#ffd98a", 1); g.globalAlpha = 1; }
    const a = t / (mia ? 420 : 900), X = Math.cos(a) * 10, Y = -34 + Math.sin(a) * 3; cordon(g, () => { g.beginPath(); g.moveTo(X, Y); g.lineTo(X * 1.3 + 4, Y - 24); }, 3.2, MC, 3); humo(g, 0, -44, t, 4, 30);
  },
  e9(g, t) { humo(g, 22, -40, t, 3, 20, "255,250,240", 0.6); g.save(); g.translate(0, -39 - Math.abs(Math.sin(t / 90)) * 1.4); g.restore(); for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(255,${120 + 60 * Math.sin(t / 130 + i)},60,.9)`; g.beginPath(); g.arc(-7 + i * 7, -15.4, 2.2, 0, TAU); g.fill(); } },
  e10(g, t, _m, luz) { if (luz) for (let i = 0; i < 4; i++) luciernaga(g, Math.sin(t / (600 + i * 80) + i * 2) * 7, -32 + Math.cos(t / (500 + i * 70) + i) * 7, t, i, 1.9); luciernaga(g, Math.sin(t / 800) * 20, -52 + Math.cos(t / 600) * 6, t, 9, 2); },
  /* Un coro de hongos. */
  e11(g, t, mia) { for (let i = 0; i < 3; i++) { const b = Math.max(0, Math.sin(t / (mia ? 190 : 420) + i * 2.1)), X = -14 + i * 14; g.save(); g.translate(X, -7); g.scale(1 + b * 0.08, 1 - b * 0.1); hongo(g, 0, 0, 8, 13, ["#ff6a8f", "#ffd24f", "#5fc8ff"][i], i); ojos(g, 0, -9.6, 1.9, 1.3, t, i); g.restore(); if (b > 0.5) { ovalo(g, X, -11, 1.4, 1.2 + b, 1, 0.03, 7); llena(g, "#8e2348", 1); } } if (mia) { const f = (t / 900) % 1; g.globalAlpha = 1 - f; g.beginPath(); g.moveTo(16 + f * 6, -36 - f * 14); g.lineTo(16 + f * 6, -44 - f * 14); g.lineTo(21 + f * 6, -42 - f * 14); trazo(g, 2.2); ovalo(g, 14.4 + f * 6, -36 - f * 14, 2.6, 2, 1, 0.03, 7); llena(g, "#ffd24f", 1.4); g.globalAlpha = 1; } },
  e14(g, t, mia, luz) { for (let i = 0; i < 4; i++) { const X = -13.5 + i * 9, Y = -36 + [3, 0.6, 0.6, 3][i] * -1 + 4, on = luz && (!mia || Math.floor(t / 400 + i) % 4 !== 0); g.save(); g.translate(X, Y); g.rotate(Math.sin(t / 700 + i) * 0.15); if (on) { g.fillStyle = "rgba(255,230,120,.3)"; g.beginPath(); g.arc(0, 9, 9, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 4); trazo(g, 1.6); ovalo(g, 0, 9, 4, 4.8, i, 0.04, 9); llena(g, on ? ["#ffe27a", "#ffb0c8", "#a5f0d0", "#ffd0a0"][i] : "#7f7a99", 1.7); g.restore(); } },
  e15(g, t, mia) { for (const [X, Y, i] of [[2, -44, 0], [-14, -36, 1], [14, -40, 2]]) { const s = mia ? Math.sin(t / 45 + i) * 1 : 0, r = 6 + Math.sin(t / 500 + i * 2) * 0.8; pieza(g, gg => ovalo(gg, X + s, Y, r * 0.86, r * 1.16, i, 0.05, 9), { c: ["#ff8f5a", "#ffd24f", "#ff7fb0"][i], sombra: ["#d95f3f", "#d99a2e", "#d9508a"][i], dx: 2, w: 1.8 }); } },
  e17(g, t, mia) { const a = mia ? t / 260 : t / 1400; g.save(); g.translate(14, -11); g.rotate(a); cordon(g, () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(10, 0); }, 3, "#c3cfe0", 2.8); ovalo(g, 12, 0, 3.2, 3.2, 1, 0.04, 8); llena(g, "#ff6a5f", 1.7); g.restore(); },
  e18(g, t, mia) { ojos(g, 0, -22, 5, 3.6, t, 3); if (mia) for (let i = 0; i < 2; i++) { const f = (t / 700 + i / 2) % 1; g.globalAlpha = 1 - f; chispa(g, (i ? 1 : -1) * (18 + f * 6), -26 - f * 8, 3.4, "#fff29a"); g.globalAlpha = 1; } },
  e19(g, t, mia) { g.save(); g.beginPath(); g.rect(-9, -35, 18, 7); g.clip(); g.beginPath(); for (let x = -10; x <= 10; x++) g.lineTo(x, -31.5 + Math.sin(x * 0.8 + t / 110) * (mia ? 2.8 : 1.4)); trazo(g, 1.7, "#7dffb0"); g.restore(); ovalo(g, 8, -55, 2.6, 2.6, 1, 0.04, 8); llena(g, Math.floor(t / 400) % 2 ? "#ff6a5f" : "#8f4540", 1.6); },
  e21(g, t) { for (let i = 0; i < 2; i++) { const f = (t / 1500 + i / 2) % 1; ovalo(g, -6 + i * 10 + f * 3, -26 + f * 26, 1.8, 1.5, i, 0.1, 6); llena(g, "#c48a5c", 0.9); } g.fillStyle = "#ffe89a"; if (t % 4000 > 200) for (const e of [-3, 3]) { g.beginPath(); g.ellipse(e, -11, 1.6, 2.2, 0, 0, TAU); g.fill(); } },
  luces(g, t, _m, luz) { for (let i = 0; i < 3; i++) { ovalo(g, -6 + i * 6, -29.5, 2.4, 3, i, 0.04, 8); llena(g, luz ? `hsl(${46 + i * 6},100%,${64 + 10 * Math.sin(t / 200 + i * 2)}%)` : "#6b5a7a", 1.1); } g.save(); g.translate(0, -12); g.rotate(luz ? -0.5 : 0.5); cordon(g, () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -11); }, 3, "#c3cfe0", 2.8); ovalo(g, 0, -13, 3.6, 3.6, 1, 0.04, 8); llena(g, "#ff5f6e", 1.8); g.restore(); },
  /* Una campanilla hace de parlante. */
  radio(g, t) { const b = 1 + 0.06 * Math.sin(t / 160); g.save(); g.translate(2, -36); g.scale(b, b); cordon(g, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-3, -9, 5, -13); }, 3, H.pasto2, 2.6); pieza(g, gg => { gg.beginPath(); gg.moveTo(4, -11); gg.quadraticCurveTo(8, -20, 13, -25); gg.quadraticCurveTo(17, -20, 21, -19); gg.quadraticCurveTo(20, -14, 21, -9); gg.quadraticCurveTo(14, -9, 4, -11); }, { c: "#c58bff", sombra: "#8f5ad0", dx: 2, dy: 2, w: 2 }); g.restore(); for (let i = 0; i < 2; i++) { const f = (t / 900 + i / 2) % 1; g.beginPath(); g.arc(20, -52, 5 + f * 11, -1, 0.5); trazo(g, 2, `rgba(255,240,200,${0.9 * (1 - f)})`); } },
  /* Un caracol con un ojo-catalejo. */
  vigilancia(g, t) { const m = Math.sin(t / 1200) * 5; pieza(g, gg => poli(gg, [[-13, -11], [-14, -17], [6, -17], [15, -20], [17, -13], [10, -10]], 1, 0.3), { c: "#a5d860", sombra: "#6fa246", dy: 2, w: 2 }); pieza(g, gg => ovalo(gg, -3, -24, 11, 10.6, 2, 0.05, 12), { c: "#ff9f6a", sombra: "#d96a4a", dx: 3, dy: 2, w: 2.2, dentro: gg => { gg.beginPath(); for (let i = 0; i < 24; i++) { const a = i * 0.5, r = 9 - i * 0.36; gg.lineTo(-3 + Math.cos(a) * r, -24 + Math.sin(a) * r); } trazo(gg, 1.6, "#a8483a"); } }); for (const [X, l] of [[11, 17], [16, 22]]) { cordon(g, () => { g.beginPath(); g.moveTo(X, -18); g.quadraticCurveTo(X + 1, -18 - l * 0.6, X + m * 0.5, -18 - l); }, 2.4, "#a5d860", 2.6); ovalo(g, X + m * 0.5, -20 - l, 4.4, 4.6, 1, 0.03, 9); llena(g, "#fff", 1.7); g.fillStyle = TINTA; g.beginPath(); g.arc(X + m * 0.8, -20 - l, 2, 0, TAU); g.fill(); } },
  panel0(g, t, mia) { rueda(g, 0, -27, 10, mia ? t / 300 : Math.sin(t / 2000) * 0.3, "#ffd24f"); },
  panel1(g, t, mia) { rueda(g, 0, -27, 10, mia ? -t / 300 : Math.sin(t / 2000) * 0.3, "#5fc8ff"); }
};

/* ============================================================
   Lo suelto: el rabanito (botón), las madrigueras, los faroles, los
   derrumbes, las cámaras y los bichos que pasean.
   ============================================================ */
/* El botón de emergencia: un rabanito asustadizo sobre la mesa. */
export function rabanito(g, x, y, t) {
  const b = Math.abs(Math.sin(t / 420)), sq = 1 + b * 0.06; g.fillStyle = "rgba(66,16,84,.35)"; ovalo(g, x + 1, y + 3, 15, 5, 1, 0.03, 10); g.fill();
  g.beginPath(); g.ellipse(x, y + 2, 17 + b * 5, 7 + b * 2, 0, 0, TAU); trazo(g, 2.4, `rgba(255,70,90,${0.7 - b * 0.4})`);
  g.save(); g.translate(x, y + 2); g.scale(1 / sq, sq); for (const [r, l] of [[-2.1, 14], [-1.57, 18], [-1.05, 14]]) hoja(g, 0, -20, l, r + Math.sin(t / 500) * 0.08, l > 16 ? H.pasto : H.pasto2, 1);
  pieza(g, gg => poli(gg, [[0, 1], [-7, -2], [-13, -11], [-9, -20], [0, -22], [9, -20], [13, -11], [7, -2]], 2, 0.4), { c: "#ff4f64", sombra: "#c02a5a", dx: 3.4, dy: 2, w: 2.5, dentro: gg => { gg.fillStyle = "#ffe6ea"; ovalo(gg, 0, 1, 7, 4.4, 1, 0.05, 9); gg.fill(); }, luz: gg => { gg.beginPath(); gg.moveTo(-8.6, -10); gg.quadraticCurveTo(-8.4, -16, -4, -18.6); trazo(gg, 2.6, "rgba(255,255,255,.75)"); } });
  ojos(g, 0, -11, 4, 2.8, t, 1); ovalo(g, 0, -5.4, 1.6, 1.3 + b, 1, 0.03, 7); llena(g, "#7a1840", 1.1); g.restore();
}
export function hoyo(g, x, y, s) {
  pieza(g, gg => ovalo(gg, x, y, 21, 11, s + 3, 0.08, 14), { c: "#a86a48", sombra: "#7d4a3f", dx: 3, dy: 3, w: 2.3 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + s, r = azarMano(s, i); ovalo(g, x + Math.cos(a) * 19, y + Math.sin(a) * 9.6, 3.4 + r * 2.4, 2.8 + r * 1.6, i, 0.14, 7); llena(g, r < 0.5 ? "#c78f68" : "#8f5a48", 1.4); }
  ovalo(g, x, y, 14.6, 6.8, s, 0.05, 12); llena(g, "#1a0a1e", 1.8);
}
/* Un farol de frasco colgado de una raíz. */
export function farol(g, x, y, color, on, t, k) {
  const a = Math.sin(t / 950 + k) * 0.07; g.save(); g.translate(x, y - 132); g.rotate(a); g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(3, 2, 0, 26); trazo(g, 3.6); g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(3, 2, 0, 26); trazo(g, 1.6, "#c98a5f"); g.translate(0, 40);
  if (on) { g.fillStyle = alfa(color, 0.2 + 0.03 * Math.sin(t / 170 + k)); ovalo(g, 0, 2, 27, 26, Math.floor(t / 170) % 4 + k, 0.05, 11); g.fill(); }
  pieza(g, gg => poli(gg, [[-7, -9], [-9.6, -3], [-8.6, 9], [0, 11.5], [8.6, 9], [9.6, -3], [7, -9]], 1, 0.3), { c: on ? tono(color, 0.35) : "#77708f", sombra: on ? color : "#565070", dx: 3, w: 2.2 }); pieza(g, caja(-7.6, -14.6, 15.2, 6.4, 3), { c: "#ff8a6a", w: 1.9 }); if (on) for (let i = 0; i < 2; i++) { g.fillStyle = "#fffbe0"; g.beginPath(); g.arc(Math.sin(t / 420 + i * 3 + k) * 4, 2 + Math.cos(t / 360 + i * 2 + k) * 4.4, 1.9, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(-5.6, -3); g.lineTo(-5, 5); trazo(g, 2, "rgba(255,255,255,.75)"); g.restore();
}
export function derrumbe(g, x, y, w, h, t) {
  g.fillStyle = "rgba(66,16,84,.36)"; ovalo(g, x + w / 2, y + h, w / 2 + 14, 13, 1, 0.05, 12); g.fill(); const n = Math.round((w + 10) * (h + 26) / 260), L = [];
  for (let i = 0; i < n; i++) L.push([x - 4 + azarMano(i, 1, 5) * (w + 8), y - 16 + (i / n) * (h + 16), 9 + azarMano(i, 2, 5) * 8, i]);
  for (const [X, Y, r, i] of L) { const q = azarMano(i, 7); pieza(g, gg => poli(gg, [[X - r, Y + r * 0.3], [X - r * 0.7, Y - r * 0.6], [X + r * 0.2, Y - r * 0.8], [X + r, Y - r * 0.2], [X + r * 0.7, Y + r * 0.7], [X - r * 0.4, Y + r * 0.8]], i, 0.9), { c: q < 0.4 ? "#b5846a" : q < 0.7 ? "#8f5a4c" : "#a9a0b0", sombra: q < 0.7 ? "#6a3d42" : "#756b88", dx: 2.6, dy: 3.2, w: 2 }); }
  for (const [a, b] of [[0.1, 0.5], [0.9, 0.35]]) cordon(g, () => { g.beginPath(); g.moveTo(x + w * a, y + h - 4); g.lineTo(x + w * b + 6, y - 16); }, 5, H.raiz, 3.6); humo(g, x + w * 0.3, y, t, 3, 26, "230,200,170"); humo(g, x + w * 0.8, y + h * 0.4, t + 800, 3, 24, "230,200,170");
}
/* Una cámara: un caracol-periscopio que mira a los lados. */
export function camara(g, x, y, t, on) {
  const m = Math.sin(t / 1400 + x) * 5; g.fillStyle = "rgba(66,16,84,.34)"; ovalo(g, x + 1, y + 2, 10, 4, 1, 0.04, 9); g.fill(); cordon(g, () => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 7, y - 14, x + 7, y - 24, x + m * 0.4, y - 40); }, 4.4, "#8fd45a", 3.4); hoja(g, x - 1, y - 12, 12, -2.6, H.pasto, 1); hoja(g, x + 1, y - 20, 11, -0.4, H.pasto2, 1);
  const X = x + m * 0.4, Y = y - 46; pieza(g, gg => ovalo(gg, X, Y, 10, 10, 2, 0.04, 12), { c: "#fff", sombra: "#cfd6ee", dx: 2.4, dy: 2.4, w: 2.3 }); ovalo(g, X + m * 0.8, Y + 0.6, 4.8, 5, 1, 0.04, 9); llena(g, on ? "#ff4f64" : "#5fc8a8", 1.7); g.fillStyle = TINTA; g.beginPath(); g.arc(X + m * 0.9, Y + 0.6, 2.2, 0, TAU); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(X + m * 0.9 + 1.4, Y - 1.2, 1.2, 0, TAU); g.fill();
  if ((t + x) % 4300 < 140) { ovalo(g, X, Y, 10, 10, 2, 0.04, 12); llena(g, "#8fd45a", 2.3); }
}
/* Los bichos: van y vienen por el suelo. `f` 0..1 = dónde van en su paseo. */
export function bicho(g, tipo, x, y, dir, t) {
  g.save(); g.translate(x, y); if (dir < 0) g.scale(-1, 1); g.fillStyle = "rgba(66,16,84,.3)"; ovalo(g, 0, 1.4, 9, 2.8, 1, 0.03, 8); g.fill(); const p = Math.sin(t / 70);
  if (tipo === 0) { g.beginPath(); for (const q of [-4, 0, 4]) { g.moveTo(q, -2); g.lineTo(q + p * (q ? 1.6 : -1.6), 1.4); } trazo(g, 1.7); pieza(g, gg => { gg.beginPath(); gg.ellipse(0, -3, 7.6, 6.6, 0, Math.PI, 0); gg.closePath(); }, { c: "#ff4f4f", sombra: "#c02a4a", dx: 2, w: 1.8, dentro: gg => { gg.fillStyle = TINTA; for (const [a, b] of [[-3.6, -5], [1, -7], [2.6, -4]]) { gg.beginPath(); gg.arc(a, b, 1.3, 0, TAU); gg.fill(); } } }); ovalo(g, 7.6, -4, 3.2, 3, 1, 0.04, 8); llena(g, TINTA); g.fillStyle = "#fff"; g.beginPath(); g.arc(8.8, -4.6, 1, 0, TAU); g.fill(); }
  else if (tipo === 1) { const e = Math.sin(t / 420) * 1.4; pieza(g, gg => poli(gg, [[-10 - e, 0], [-6, -3.4], [6, -4], [11 + e, -8], [13 + e, -2], [9 + e, 0.6]], 1, 0.2), { c: "#ffd9a0", sombra: "#dba66a", dy: 1.6, w: 1.7 }); pieza(g, gg => ovalo(gg, -1, -8, 7.4, 7, 2, 0.05, 10), { c: "#9a8cff", sombra: "#6455c9", dx: 2, dy: 1.6, w: 1.9, dentro: gg => { gg.beginPath(); for (let i = 0; i < 18; i++) { const a = i * 0.55, r = 6 - i * 0.32; gg.lineTo(-1 + Math.cos(a) * r, -8 + Math.sin(a) * r); } trazo(gg, 1.3, "#483a9d"); } }); for (const d of [10, 13]) { g.beginPath(); g.moveTo(d + e, -7); g.lineTo(d + 1 + e, -13); trazo(g, 1.6); g.fillStyle = TINTA; g.beginPath(); g.arc(d + 1 + e, -13.6, 1.4, 0, TAU); g.fill(); } }
  else { const o = Math.abs(Math.sin(t / 260)); cordon(g, () => { g.beginPath(); g.moveTo(-9 + o * 2, 0); g.quadraticCurveTo(-1, -3 - o * 13, 7 - o * 2, -1); }, 4.6, "#a5dc5a", 3); ovalo(g, 8 - o * 2, -3, 3.8, 3.6, 1, 0.04, 9); llena(g, "#c4f07a", 1.7); g.fillStyle = TINTA; g.beginPath(); g.arc(9.4 - o * 2, -3.6, 1, 0, TAU); g.fill(); }
  g.restore();
}