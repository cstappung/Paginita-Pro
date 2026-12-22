/* ============================================================
   El Topo — las misiones: un minijuego dibujado por estación.

   TP_MINIS[clave] = {
     n, d, k      nombre, qué hay que hacer y las teclas (español);
     boton        true si se juega con un solo botón (Espacio = apretar);
     fondo(g, J)  lo quieto: se pinta una vez;
     crea(M)      arma la partida y devuelve { paso(dt, t), pinta(g, t),
                  toca(x, y), mueve(x, y), suelta(x, y), flecha(d), numero(i),
                  guia() }  // qué haría ahora una mano perfecta (tests)
   }
   `M` (topo-mini.js) trae el puntero `p`, las flechas `eje`, el azar, las
   chispas, los sonidos y `exito()` / `fallo(txt)`. Todo se mide en un papel
   de 480×300. Un fallo nunca saca de la misión: solo hace perder tiempo.
   ============================================================ */
import { TINTA, TAU, alfa, azarMano, cordon, lerp, lim, ovalo, pieza, poli, rebota, suave, tono, trazo } from "./topo-mano.js";
import { TP_LETRA } from "./topo-estilo.js";
import { H, florcita, hojaSuelta, mata } from "./topo-cueva.js";
import { bellota, chispa, hoja, hongo, humo, llena, luciernaga, ojos, saco, vasija } from "./topo-huerta.js";

const W = 480, A = 300;
/* Dibuja `f` agrandado `k` veces con el origen en (x, y): la tinta también crece. */
const en = (g, x, y, k, f, giro = 0) => { g.save(); g.translate(x, y); if (giro) g.rotate(giro); g.scale(k, k); f(g); g.restore(); };
const caja = (x, y, w, h, r = 8) => g => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const lejos = (x, y, q) => Math.hypot(x - q.x, y - q.y);
const raya = (g, x0, y0, x1, y1, w, c, b) => cordon(g, () => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); }, w, c, b);


/* ---------- los papeles de fondo ---------- */
function mesa(g, c = H.madera, s = 1) {
  g.fillStyle = c; g.fillRect(0, 0, W, A);
  for (let i = 0; i < 5; i++) {
    const y = i * 62 - 6; g.fillStyle = tono(c, i % 2 ? 0.1 : 0.02); g.fillRect(0, y, W, 60);
    for (let j = 0; j < 7; j++) { const x = azarMano(s, i, j) * W, l = 40 + azarMano(j, i, s) * 120, Y = y + 8 + azarMano(j, s, i) * 46; g.beginPath(); g.moveTo(x, Y); g.quadraticCurveTo(x + l / 2, Y + 5, x + l, Y - 1); trazo(g, 1.8, tono(c, -0.2)); }
    const x = azarMano(i, s) * W; ovalo(g, x, y + 30, 13, 6, i, 0.08, 10); trazo(g, 1.8, tono(c, -0.24)); ovalo(g, x, y + 30, 6, 2.6, i, 0.08, 8); trazo(g, 1.8, tono(c, -0.24));
    g.beginPath(); g.moveTo(0, y + 60); g.lineTo(W, y + 61); trazo(g, 3.4, tono(c, -0.5));
  }
  orilla(g, tono(c, -0.6));
}
function tierra(g, c = "#a0633f", s = 3) {
  g.fillStyle = c; g.fillRect(0, 0, W, A);
  for (let i = 0; i < 26; i++) { g.fillStyle = tono(c, i % 2 ? 0.1 : -0.14); ovalo(g, azarMano(s, i, 1) * W, azarMano(s, i, 2) * A, 16 + azarMano(s, i, 3) * 44, 8 + azarMano(s, i, 4) * 18, i, 0.14, 10); g.fill(); }
  for (let i = 0; i < 15; i++) { const x = azarMano(s, i, 5) * W, y = azarMano(s, i, 6) * A, r = 5 + azarMano(s, i, 7) * 8; pieza(g, gg => ovalo(gg, x, y, r, r * 0.72, i, 0.14, 8), { c: tono(c, 0.34), sombra: tono(c, 0.05), dx: 2, dy: 2.4, w: 2.2 }); }
  orilla(g, tono(c, -0.7));
}
function noche(g, c = "#34205c") {
  g.fillStyle = c; g.fillRect(0, 0, W, A);
  for (let i = 0; i < 4; i++) { g.fillStyle = alfa(tono(c, 0.35), 0.13); ovalo(g, 240, 150, 260 - i * 50, 170 - i * 34, i, 0.06, 14); g.fill(); }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(255,244,220,${0.2 + azarMano(i, 4) * 0.5})`; g.beginPath(); g.arc(azarMano(i, 1) * W, azarMano(i, 2) * A, 1 + azarMano(i, 3) * 1.6, 0, TAU); g.fill(); }
  orilla(g, tono(c, -0.6));
}
/* Las esquinas más oscuras, en mancha plana: junta la mirada al centro. */
function orilla(g, c) { g.save(); g.beginPath(); g.rect(0, 0, W, A); ovaloCamino(g, 240, 150, 292, 196); g.fillStyle = alfa(c, 0.32); g.fill("evenodd"); g.beginPath(); g.rect(0, 0, W, A); ovaloCamino(g, 240, 150, 268, 176); g.fillStyle = alfa(c, 0.2); g.fill("evenodd"); g.restore(); }
function ovaloCamino(g, x, y, rx, ry) { g.moveTo(x + rx, y); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.closePath(); }
function suelo(g, y, c = H.pasto) { pieza(g, gg => { gg.beginPath(); gg.moveTo(-9, A + 9); gg.lineTo(-9, y + 6); for (let x = 0; x <= W; x += 40) gg.quadraticCurveTo(x + 20, y - 6 + azarMano(x, 2) * 7, x + 40, y + 5); gg.lineTo(W + 60, A + 9); gg.closePath(); }, { c, sombra: tono(c, -0.24), dy: -12, w: 3.4 }); for (let x = 14; x < W; x += 46) mata(g, x + azarMano(x, 3) * 20, y + 8, 11, tono(c, -0.24), tono(c, 0.2), x); }

/* Un letrero dibujado: la letra con su borde de tinta. */
export function rotulo(g, txt, x, y, n, col = "#fff4dc", giro = 0) {
  g.save(); g.translate(x, y); g.rotate(giro);
  g.font = `800 ${n}px ${TP_LETRA}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.strokeStyle = TINTA; g.lineWidth = Math.max(4, n * 0.26); g.strokeText(txt, 0, n * 0.07); g.strokeText(txt, 0, 0);
  g.fillStyle = col; g.fillText(txt, 0, 0); g.restore();
}
/* Cuatro señas que se distinguen sin mirar el color. */
function sena(g, i, x, y, r, col = "#fff4dc") {
  g.beginPath();
  if (i === 0) g.arc(x, y, r, 0, TAU);
  else if (i === 1) g.roundRect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8, r * 0.2);
  else if (i === 2) { g.moveTo(x, y - r * 1.1); g.lineTo(x + r * 1.1, y + r * 0.9); g.lineTo(x - r * 1.1, y + r * 0.9); g.closePath(); }
  else for (let j = 0; j < 10; j++) { const a = j / 10 * TAU - Math.PI / 2, q = j % 2 ? r * 0.52 : r * 1.2; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.closePath(); g.fillStyle = col; g.fill(); trazo(g, 2.2);
}
/* La barra de avance: un tallo que se llena de savia. */
function avance(g, k, x = 90, y = 18, w = 300, c = "#a5e05e") {
  pieza(g, caja(x, y, w, 16, 8), { c: "#4a2740", w: 3 });
  if (k > 0.02) { g.save(); caja(x + 2, y + 2, w - 4, 12, 6)(g); g.clip(); g.fillStyle = c; g.fillRect(x, y, w * lim(k), 16); g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(x, y + 3.4, w * lim(k) - 4, 3); g.restore(); }
  caja(x, y, w, 16, 8)(g); trazo(g, 3);
}
/* Un bichito rechoncho con ojos: sirve de rana, de escarabajo, de lo que haga falta. */
function bichito(g, x, y, r, c, t, k = 0, contento = false) {
  en(g, x, y, 1, q => {
    for (const e of [-1, 1]) { q.beginPath(); q.moveTo(e * r * 0.4, -r * 0.7); q.quadraticCurveTo(e * r * 0.6, -r * 1.3, e * r * 0.95, -r * 1.35 + Math.sin(t / 200 + k) * 2); trazo(q, 2.6); q.beginPath(); q.arc(e * r * 0.95, -r * 1.35 + Math.sin(t / 200 + k) * 2, 2.8, 0, TAU); llena(q, c, 1.8); }
    pieza(q, gg => ovalo(gg, 0, 0, r, r * 0.86, k, 0.04, 12), { c, sombra: tono(c, -0.28), dx: r * 0.18, dy: r * 0.2, w: 2.8, luz: gg => { gg.beginPath(); gg.moveTo(-r * 0.66, -r * 0.1); gg.quadraticCurveTo(-r * 0.6, -r * 0.5, -r * 0.24, -r * 0.62); trazo(gg, r * 0.13, "rgba(255,255,255,.6)"); } });
    ojos(q, 0, -r * 0.14, r * 0.36, r * 0.25, t, k);
    q.beginPath(); if (contento) { q.moveTo(-r * 0.24, r * 0.26); q.quadraticCurveTo(0, r * 0.64, r * 0.24, r * 0.26); q.closePath(); llena(q, "#ff6a7a", 2); } else { q.moveTo(-r * 0.16, r * 0.34); q.quadraticCurveTo(0, r * 0.46, r * 0.16, r * 0.34); trazo(q, 2.2); }
  });
}
/* Tomar una cosa y soltarla en otra parte. Un toque sin arrastrar también la
   toma, y el toque siguiente la suelta (cómodo con el teclado y con el dedo). */
function agarra(cosas, r, alSoltar, alTomar) {
  let a = null, pega = false, x0 = 0, y0 = 0;
  const deja = (x, y) => { const q = a; a = null; pega = false; q.tomada = false; alSoltar(q, x, y); };
  return {
    toca(x, y) {
      if (a) { if (pega) { a.x = x; a.y = y; deja(x, y); } return; }
      let m = r; for (const c of cosas) if (!c.fija && lejos(x, y, c) < m) { m = lejos(x, y, c); a = c; }
      if (a) { a.tomada = true; pega = false; x0 = x; y0 = y; alTomar && alTomar(a); }
    },
    mueve(x, y) { if (a) { a.x = x; a.y = y; } },
    suelta(x, y) { if (!a) return; if (Math.hypot(x - x0, y - y0) < 12) { pega = true; return; } deja(x, y); }
  };
}

/* ---------- las misiones ---------- */
/* e0: gira las ramitas hasta que la savia llegue a la flor. */
const L = 92, GX = 56, GY = 60;
const giroDe = (forma, r) => forma ? [(r) % 4, (r + 1) % 4] : [r % 2 ? 1 : 0, r % 2 ? 3 : 2];     // 0 der, 1 abajo, 2 izq, 3 arriba
const raices = {
  n: "Unir las ramitas", d: "Gira las ramitas para que la savia llegue a la flor.",
  fondo(g) { mesa(g, "#8a5238", 5); pieza(g, caja(GX - 12, GY - 12, L * 4 + 24, L * 2 + 24, 16), { c: "#e8c790", sombra: "#c99a62", dy: 6, w: 4 }); for (let i = 0; i < 8; i++) { const x = GX + (i % 4) * L, y = GY + (i >> 2) * L; pieza(g, caja(x + 3, y + 3, L - 6, L - 6, 12), { c: i % 3 ? "#d9b178" : "#e0bb84", w: 2.4 }); } },
  crea(M) {
    let f = Math.random() < 0.5 ? 0 : 1; const f0 = f, C = [];
    for (let i = 0; i < 8; i++) C.push({ forma: Math.random() < 0.6 ? 1 : 0, r: Math.floor(M.az(0, 4)), a: 0, bien: null });
    let entra = 2, cambios = 0;
    for (let c = 0; c < 4; c++) {
      const sube = c < 3 ? Math.random() < 0.6 || (c === 2 && !cambios) : false;
      const pon = (fila, a, b) => { const q = C[fila * 4 + c]; q.forma = (a + b) % 2 ? 1 : 0; q.bien = [a, b]; };
      if (sube) { const s = f ? 3 : 1; pon(f, entra, s); f = 1 - f; pon(f, s === 1 ? 3 : 1, 0); cambios++; } else pon(f, entra, 0);
      entra = 2;
    }
    const f1 = f, va = (q, a) => giroDe(q.forma, q.r).includes(a), sale = (q, a) => { const [u, v] = giroDe(q.forma, q.r); return u === a ? v : u; };
    /* Se desordenan: al menos tres piezas del camino quedan mal puestas. */
    const mias = M.baraja(C.filter(q => q.bien));
    mias.forEach((q, i) => { do q.r = Math.floor(M.az(0, 4)); while (q.bien.every(a => va(q, a)) !== (i >= 4)); });
    C.forEach(q => { q.a = q.r; });
    let ruta = [], listo = false, flor = 0;
    function corre() { ruta = []; let c = 0, fi = f0, a = 2; for (let n = 0; n < 12; n++) { const q = C[fi * 4 + c]; if (!q || !va(q, a)) break; ruta.push(q); const b = sale(q, a); if (b === 0) { c++; a = 2; if (c > 3) { if (fi === f1) listo = true; break; } } else if (b === 2) { c--; a = 0; if (c < 0) break; } else if (b === 1) { fi++; a = 3; if (fi > 1) break; } else { fi--; a = 1; if (fi < 0) break; } } if (listo) { M.exito(); M.chispas(440, GY + L * (f1 + 0.5), 16); } }
    corre(); if (listo) { listo = false; }
    return {
      guia() { const i = C.findIndex(q => q.bien && !q.bien.every(a => va(q, a))); return i < 0 ? null : { x: GX + (i % 4 + 0.5) * L, y: GY + ((i >> 2) + 0.5) * L, clic: true }; },
      toca(x, y) { const c = Math.floor((x - GX) / L), fi = Math.floor((y - GY) / L), q = c >= 0 && c < 4 && fi >= 0 && fi < 2 && C[fi * 4 + c]; if (!q) return; q.r++; q.z = 1; M.son("madera"); const antes = ruta.length; corre(); if (ruta.length > antes) M.son("capta", Math.min(5, ruta.length)); },
      pinta(g, t) {
        const dt = 1 / 60; for (const q of C) { q.a += (q.r - q.a) * 0.3; q.z = Math.max(0, (q.z || 0) - dt * 4); }
        const y0 = GY + L * (f0 + 0.5), y1 = GY + L * (f1 + 0.5);
        raya(g, 8, y0, GX + 4, y0, 13, H.raiz, 6); raya(g, 8, y0, GX + 4, y0, 5, "#7fe6ff", 0);
        C.forEach((q, i) => {
          const x = GX + (i % 4 + 0.5) * L, y = GY + ((i >> 2) + 0.5) * L, h = L / 2 - 1, on = ruta.includes(q), z = 1 + q.z * 0.12;
          g.save(); g.translate(x, y); g.rotate(q.a * Math.PI / 2); g.scale(z, z);
          const l = () => { g.beginPath(); if (q.forma) { g.moveTo(h, 0); g.quadraticCurveTo(2, 2, 0, h); } else { g.moveTo(-h, 0); g.quadraticCurveTo(0, 6, h, 0); } };
          l(); trazo(g, 21); l(); trazo(g, 15, on ? "#c98448" : H.raiz); g.save(); g.translate(-1.5, -2.5); l(); trazo(g, 3, "rgba(255,244,220,.5)"); g.restore();
          if (on) { l(); trazo(g, 6.4, "#7fe6ff"); g.setLineDash([5, 15]); g.lineDashOffset = -t / 26 * (q.bien && va(q, 2) ? 1 : 1); l(); trazo(g, 3.4, "#f2fdff"); g.setLineDash([]); }
          if (!q.bien || q.forma) hoja(g, q.forma ? 6 : 0, q.forma ? 6 : -4, 20, q.forma ? -2.3 : -1.2, H.pasto, i);
          g.restore();
        });
        raya(g, GX + 4 * L - 4, y1, 430, y1, 13, H.raiz, 6);
        en(g, 20, y0, 1.5, q => { ovalo(q, 0, 0, 11, 11, 2, 0.05, 10); llena(q, "#7fe6ff", 2.2); q.beginPath(); q.arc(-3, -4, 2.4, 0, TAU); q.fillStyle = "#fff"; q.fill(); ojos(q, 0, 1, 3.6, 2.6, t, 2); });
        flor += ((listo ? 1 : 0.35) - flor) * 0.12;
        en(g, 444, y1, 1.1 + flor * 0.9, q => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t / 2600; pieza(q, gg => ovalo(gg, Math.cos(a) * 11, Math.sin(a) * 11, 7.6, 6.4, i, 0.04, 9), { c: listo ? "#ff8fb8" : "#b58a9c", w: 2 }); } ovalo(q, 0, 0, 9, 9, 1, 0.04, 10); llena(q, "#ffd84f", 2); ojos(q, 0, -1, 3.2, 2.2, listo ? 300 : 40, 0); });
      }
    };
  }
};

/* e1: cada hoja a su canasto. */
const HOJA = [["#f0603c", "roja"], ["#ffc93f", "amarilla"], ["#8ed04e", "verde"]];
function hojaTipo(g, i, s = 0) {
  const c = HOJA[i][0], P = i === 0 ? [[0, -22], [5, -11], [15, -15], [13, -4], [22, 1], [12, 6], [13, 15], [0, 11], [-13, 15], [-12, 6], [-22, 1], [-13, -4], [-15, -15], [-5, -11]] : i === 1 ? [[0, 14], [-10, 8], [-22, -4], [-16, -15], [-4, -13], [0, -8], [4, -13], [16, -15], [22, -4], [10, 8]] : [[-24, 3], [-12, -8], [4, -10], [24, -2], [8, 9], [-10, 10]];
  g.beginPath(); g.moveTo(i === 2 ? -20 : 0, i === 2 ? 3 : 8); g.lineTo(i === 2 ? -34 : 2, i === 2 ? 8 : 25); trazo(g, 6); g.beginPath(); g.moveTo(i === 2 ? -20 : 0, i === 2 ? 3 : 8); g.lineTo(i === 2 ? -34 : 2, i === 2 ? 8 : 25); trazo(g, 2.8, tono(c, -0.4));
  pieza(g, gg => i ? poli(gg, P, s, 0.5) : (gg.beginPath(), P.forEach(q => gg.lineTo(q[0], q[1])), gg.closePath()), { c, sombra: tono(c, -0.24), dx: 3, dy: 3, w: 2.8, dentro: gg => { gg.beginPath(); if (i === 2) { gg.moveTo(-20, 3); gg.lineTo(20, -2); for (const x of [-8, 2, 11]) { gg.moveTo(x, 1); gg.lineTo(x + 6, -6); gg.moveTo(x, 1); gg.lineTo(x + 5, 6); } } else for (const [x, y] of i ? [[-15, -8], [-5, -9], [5, -9], [15, -8]] : [[0, -16], [15, 1], [-15, 1], [10, -9], [-10, -9]]) { gg.moveTo(0, 9); gg.lineTo(x, y); } trazo(gg, 1.8, tono(c, -0.42)); } });
}
const hojas = {
  n: "Archivar las hojas", d: "Lleva cada hoja al canasto con su dibujo.",
  fondo(g) { mesa(g, "#c98a55", 8); },
  crea(M) {
    const K = M.baraja([0, 1, 2, ...M.baraja([0, 1, 2]).slice(0, 2)]), C = K.map((k, i) => { const x = 74 + i * 83 + M.az(-9, 9), y = 66 + (i % 2) * 42 + M.az(-8, 8); return { k, x, y, x0: x, y0: y, a: M.az(-0.7, 0.7), cae: 0 }; }), X = [92, 240, 388], sal = [0, 0, 0];
    let bien = 0;
    const G = agarra(C, 46, (q, x, y) => {
      const c = X.findIndex(v => Math.abs(x - v) < 66);
      if (y > 150 && c === q.k) { q.fija = true; q.cae = 0.001; q.cx = X[c]; sal[c] = 1; bien++; M.son("carta"); M.chispas(X[c], 212, 6, [HOJA[c][0], "#fff4dc"]); if (bien === C.length) M.exito(); }
      else { if (y > 150 && c >= 0) M.fallo("Esa va en otro canasto."); q.vuelve = true; }
    }, () => M.son("clic"));
    return {
      guia() { const q = C.find(v => v.tomada) || C.find(v => !v.fija); return q && (q.tomada ? { x: X[q.k], y: 226 } : { x: q.x, y: q.y, on: true }); },
      ...G,
      paso(dt) { for (const q of C) { if (q.vuelve && !q.tomada) { q.x += (q.x0 - q.x) * 0.2; q.y += (q.y0 - q.y) * 0.2; if (lejos(q.x0, q.y0, q) < 1) q.vuelve = false; } if (q.tomada) q.vuelve = false; if (q.cae && q.cae < 1) { q.cae = Math.min(1, q.cae + dt * 4); q.x += (q.cx - q.x) * 0.2; q.y += (232 - q.y) * 0.2; } } for (let i = 0; i < 3; i++) sal[i] = Math.max(0, sal[i] - dt * 2.6); },
      pinta(g, t) {
        const detras = C.filter(q => q.cae), libres = C.filter(q => !q.cae && !q.tomada), mano = C.filter(q => q.tomada);
        X.forEach((x, i) => { const z = Math.sin(sal[i] * Math.PI * 3) * sal[i] * 0.1; en(g, x, 288, 1, q => { q.scale(1 - z, 1 + z); pieza(q, gg => ovalo(gg, 0, -76, 60, 15, i, 0.03, 14), { c: "#6b3f3a", w: 3 }); }); });
        for (const q of detras) en(g, q.x, q.y - 6, lerp(1.2, 0.9, q.cae), h => hojaTipo(h, q.k), q.a);
        X.forEach((x, i) => { const z = Math.sin(sal[i] * Math.PI * 3) * sal[i] * 0.1; en(g, x, 288, 1, q => { q.scale(1 - z, 1 + z); pieza(q, gg => { gg.beginPath(); gg.moveTo(-60, -76); gg.quadraticCurveTo(0, -52, 60, -76); gg.lineTo(46, 2); gg.quadraticCurveTo(0, 12, -46, 2); gg.closePath(); }, { c: "#e0ad68", sombra: "#b57c42", dx: 9, dy: 2, w: 3.4, dentro: gg => { gg.beginPath(); for (let j = -5; j < 6; j++) { gg.moveTo(j * 12, -78); gg.lineTo(j * 9, 6); } for (let j = 0; j < 4; j++) { gg.moveTo(-60, -52 + j * 16); gg.quadraticCurveTo(0, -32 + j * 16, 60, -52 + j * 16); } trazo(gg, 2, "#b57c42"); } }); pieza(q, caja(-25, -46, 50, 38, 9), { c: "#fff4dc", sombra: "#e3c9a2", dy: 3, w: 2.8 }); en(q, 0, -26, 0.72, h => hojaTipo(h, i)); }); });
        for (const q of libres) en(g, q.x, q.y + Math.sin(t / 500 + q.x) * 3, 1.25, h => hojaTipo(h, q.k), q.a + Math.sin(t / 700 + q.x) * 0.08);
        for (const q of mano) en(g, q.x, q.y, 1.5, h => hojaTipo(h, q.k), q.a + Math.sin(t / 120) * 0.1);
      }
    };
  }
};

/* e2: riega cada macetero hasta la raya. */
const regar = {
  n: "Regar las esporas", d: "Mantén la regadera sobre cada frasco hasta llegar a la franja, sin pasarte.", k: "Flechas y mantén Espacio",
  fondo(g) { mesa(g, "#7a9a5a", 2); pieza(g, caja(-10, 262, 500, 60, 6), { c: H.maderaCla, sombra: H.madera, dy: 10, w: 4 }); },
  crea(M) {
    const V = [92, 240, 388].map((x, i) => ({ x, n: 0, y: M.az(0.55, 0.72), ok: 0, c: ["#ff6a8f", "#ffd24f", "#8f9bff"][i] })), B = 0.17; let bajo = null, inc = 0, sono = 0;
    return {
      guia() { const v = V.find(w => !w.ok); return v && { x: v.x, y: 120, on: v.n < v.y + 0.05 }; },
      paso(dt) {
        const q = M.p.on && V.find(v => Math.abs(v.x - M.p.x) < 62 && !v.ok); inc += ((M.p.on ? 1 : 0) - inc) * Math.min(1, dt * 14); bajo = M.p.on ? q || null : null;
        if (q) { q.n += dt * 0.62; if ((sono -= dt) < 0) { M.son("bola", 0.4); sono = 0.16; } if (q.n > q.y + B) { q.n = 0.12; M.p.on = false; M.fallo("¡Se rebalsó! Otra vez, más suave."); M.chispas(q.x, 150, 14, ["#7fe0ff", "#d6f7ff"]); M.son("chapuzon"); } }
        for (const v of V) { if (v !== q && !v.ok && v.n >= v.y) { v.ok = 0.001; M.son("cosecha"); M.chispas(v.x, 140, 10); if (V.every(w => w.ok)) M.exito(); } if (v.ok) v.ok = Math.min(1, v.ok + dt * 2.4); }
      },
      pinta(g, t) {
        for (const v of V) {
          const f = gg => poli(gg, [[v.x - 44, 150], [v.x - 52, 170], [v.x - 50, 262], [v.x + 50, 262], [v.x + 52, 170], [v.x + 44, 150]], 2, 0.4), y = 262 - v.n * 106;
          pieza(g, f, { c: "#d8f1f2", w: 0, dentro: gg => { gg.fillStyle = "#7a4a3a"; ovalo(gg, v.x, 262, 60, 22, 4, 0.05, 12); gg.fill(); gg.fillStyle = "rgba(90,195,235,.78)"; gg.beginPath(); gg.moveTo(v.x - 60, 270); for (let x = -60; x <= 60; x += 10) gg.lineTo(v.x + x, y + Math.sin(x / 13 + t / 160) * (v === bajo ? 4 : 1.6)); gg.lineTo(v.x + 60, 270); gg.fill(); if (v.n > 0.03) { gg.beginPath(); for (let x = -60; x <= 60; x += 10) gg.lineTo(v.x + x, y + Math.sin(x / 13 + t / 160) * (v === bajo ? 4 : 1.6)); trazo(gg, 3, "#e2faff"); }
            const y1 = 262 - v.y * 106, y2 = 262 - (v.y + B) * 106; gg.fillStyle = v.ok ? "rgba(165,224,94,.6)" : "rgba(255,216,79,.6)"; gg.fillRect(v.x - 60, y2, 120, y1 - y2); gg.setLineDash([7, 6]); gg.beginPath(); gg.moveTo(v.x - 60, y1); gg.lineTo(v.x + 60, y1); gg.moveTo(v.x - 60, y2); gg.lineTo(v.x + 60, y2); trazo(gg, 2.4, TINTA); gg.setLineDash([]); } });
          f(g); trazo(g, 3.6); g.beginPath(); g.moveTo(v.x - 40, 178); g.lineTo(v.x - 40, 226); trazo(g, 5, "rgba(255,255,255,.8)");
          const z = 0.25 + v.n * 0.35 + rebota(v.ok) * 0.75; en(g, v.x, 250, 1.6, q => { q.scale(z, z); hongo(q, 0, 0, 24, 40, v.c, v.x | 0); if (v.ok) ojos(q, 0, -24, 4, 3.4, t, v.x); });
          pieza(g, caja(v.x - 50, 142, 100, 14, 6), { c: "#eefbfb", sombra: "#b9d9de", dy: 4, w: 3 });
        }
        const X = lim((bajo ? bajo.x : M.p.x) + 44, 60, 440), Y = 62 + Math.sin(t / 400) * 3;
        if (bajo) for (let i = 0; i < 7; i++) { const f = (t / 420 + i / 7) % 1, y1 = 262 - bajo.n * 106; en(g, lerp(X - 52, bajo.x - 6, f) + (i % 3 - 1) * 5 * f, lerp(Y + 22, y1, f * f), 1.3, q => { q.beginPath(); q.moveTo(0, -6); q.quadraticCurveTo(5, 1, 0, 4); q.quadraticCurveTo(-5, 1, 0, -6); llena(q, "#7fdcff", 1.8); }); }
        en(g, X, Y, 2.1, q => { cordon(q, () => { q.beginPath(); q.arc(15, -2, 10, -1.9, 1.7); }, 3.6, "#ffb36a", 3); raya(q, -10, 2, -24, -9, 4.4, "#ff9f5a", 3.2); pieza(q, gg => poli(gg, [[-31, -11], [-23, -18], [-20, -14], [-27, -5]], 1, 0.2), { c: "#ffc27f", w: 1.9 }); pieza(q, caja(-13, -12, 27, 24, 7), { c: "#ff9f5a", sombra: "#d9713a", dx: 4, dy: 3, w: 2.2 }); pieza(q, gg => ovalo(gg, 0, -12, 12, 3.6, 1, 0.03, 10), { c: "#7a3d3a", w: 1.9 }); ojos(q, 0, -1, 4.4, 3, t, 1); }, -inc * 0.55);
      }
    };
  }
};

/* e3: cosecha los rojos, no los venenosos. */
const cosecha = {
  n: "Cosechar hongos", d: "Toca los hongos contentos. Los morados son venenosos.", k: "Flechas y Espacio",
  fondo(g) { tierra(g, "#6f8a48", 4); },
  crea(M) {
    const P = []; for (let i = 0; i < 6; i++) P.push({ x: 90 + (i % 3) * 150, y: 146 + (i > 2 ? 112 : 0), t: 9, d: 1 });
    let van = 0, prox = 0.1, seg = 0; const vuelan = [], META = 6;
    return {
      guia() { const q = P.find(v => v.t > 0.2 && v.t < v.d - 0.25 && !v.dado && !v.malo); return q && { x: q.x, y: q.y - 40, clic: true }; },
      paso(dt) {
        for (const q of P) q.t += dt;
        for (let i = vuelan.length - 1; i >= 0; i--) { vuelan[i].t += dt * 2.2; if (vuelan[i].t > 1) vuelan.splice(i, 1); }
        if ((prox -= dt) < 0) { const L2 = P.filter(q => q.t > q.d + 0.15); if (L2.length) { const q = L2[Math.floor(Math.random() * L2.length)]; q.malo = seg > 1 && Math.random() < 0.55; seg = q.malo ? 0 : seg + 1; q.t = 0; q.d = M.az(1.15, 1.5); q.dado = false; q.c = ["#ff5f6e", "#ff9f4a", "#ffd24f"][Math.floor(Math.random() * 3)]; M.son("salta"); } prox = 0.42; }
      },
      toca(x, y) {
        const q = P.find(v => v.t < v.d && !v.dado && Math.abs(x - v.x) < 52 && y > v.y - 86 && y < v.y + 18); if (!q) return;
        q.dado = true; if (q.malo) { q.t = q.d - 0.12; van = Math.max(0, van - 1); M.fallo("¡Puaj! Ese era venenoso."); M.chispas(q.x, q.y - 40, 10, ["#8f5fd0", "#6de07a"]); return; }
        q.t = q.d; van++; vuelan.push({ x: q.x, y: q.y - 40, c: q.c, t: 0 }); M.son("cosecha"); M.letra(q.x, q.y - 66, van + "/" + META); M.chispas(q.x, q.y - 20, 8, [q.c, "#fff4dc", "#a5e05e"]); if (van >= META) M.exito();
      },
      pinta(g, t) {
        for (const q of P) {
          const f = q.t / q.d, s = q.t < q.d ? (f < 0.2 ? rebota(f / 0.2) : f > 0.85 ? 1 - (f - 0.85) / 0.15 : 1) : 0;
          pieza(g, gg => ovalo(gg, q.x, q.y, 54, 20, q.x, 0.05, 14), { c: "#a0633f", sombra: "#6f4038", dy: 5, w: 3.4 }); ovalo(g, q.x, q.y + 1, 42, 13, q.x, 0.05, 13); llena(g, "#2a1420", 2);
          if (s > 0) { g.save(); g.beginPath(); g.rect(q.x - 80, q.y - 140, 160, 141); g.ellipse(q.x, q.y + 1, 41, 12, 0, 0, Math.PI); g.clip(); en(g, q.x, q.y + 10 + (1 - s) * 80, 2, h => { h.rotate(Math.sin(t / 140 + q.x) * 0.06); hongo(h, 0, 0, 20, 24, q.malo ? "#9a5fe0" : q.c, q.x | 0); ojos(h, 0, -12, 3.8, 3, t, q.x); h.beginPath(); if (q.malo) { h.moveTo(-7, -18.6); h.lineTo(-1.6, -16); h.moveTo(7, -18.6); h.lineTo(1.6, -16); trazo(h, 1.8); h.beginPath(); h.moveTo(-3, -5); h.quadraticCurveTo(0, -8, 3, -5); trazo(h, 1.5); } else { h.moveTo(-3, -7); h.quadraticCurveTo(0, -2, 3, -7); h.closePath(); llena(h, "#ff6a7a", 1.3); } }); g.restore(); }
          g.beginPath(); g.ellipse(q.x, q.y + 1, 48, 16.4, 0, 0.12, Math.PI - 0.12); trazo(g, 9); g.beginPath(); g.ellipse(q.x, q.y + 1, 48, 16.4, 0, 0.12, Math.PI - 0.12); trazo(g, 5, "#b9774c"); mata(g, q.x - 46, q.y + 12, 12, H.pasto2, "#a5e05e", 1); mata(g, q.x + 42, q.y + 13, 11, H.pasto2, "#a5e05e", 2);
        }
        avance(g, van / META); for (const v of vuelan) en(g, lerp(v.x, 90 + 300 * van / META, suave(v.t)), lerp(v.y, 26, suave(v.t)) - Math.sin(v.t * Math.PI) * 30, 1.6 - v.t, h => hongo(h, 0, 10, 14, 14, v.c, 1), v.t * 7);
      }
    };
  }
};

/* e4: da vueltas a la manivela para subir el balde. */
const pozo = {
  n: "Subir el balde", d: "Gira la manivela hasta que el balde llegue arriba.", k: "Mantén Espacio o ▶", boton: true,
  fondo(g) {
    tierra(g, "#8a5a62", 6); pieza(g, caja(88, 46, 130, 280, 10), { c: "#a9a4bb", sombra: "#7f7a99", dx: 10, w: 4, dentro: q => { q.beginPath(); for (let y = 0; y < 10; y++) { q.moveTo(88, 46 + y * 28); q.lineTo(218, 46 + y * 28); q.moveTo(y % 2 ? 98 : 106, 46 + y * 28); q.lineTo(y % 2 ? 98 : 106, 74 + y * 28); q.moveTo(y % 2 ? 210 : 200, 46 + y * 28); q.lineTo(y % 2 ? 210 : 200, 74 + y * 28); } trazo(q, 2.2, "#5f5a78"); } });
    pieza(g, caja(110, 46, 86, 280, 4), { c: "#2b1a40", w: 3.4 }); g.fillStyle = "#3f93c4"; g.fillRect(112, 258, 82, 50); g.beginPath(); g.moveTo(112, 258); g.lineTo(194, 258); trazo(g, 4, "#a5ebff");
    pieza(g, caja(66, 30, 174, 24, 8), { c: H.maderaCla, sombra: H.madera, dy: 7, w: 4 });
  },
  crea(M) {
    let a = 0, v = 0, ant = null, sono = 0; const META = 24;
    return {
      guia: () => ({ eje: "ok" }),
      toca(x, y) { ant = Math.atan2(y - 160, x - 350); },
      mueve(x, y) { if (!M.p.on || ant == null) return; const b = Math.atan2(y - 160, x - 350); let d = b - ant; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; ant = b; if (d > 0 && d < 1.6) { a += d; v = 1; } },
      suelta() { ant = null; },
      paso(dt) { if (M.eje.der || M.eje.ok) { a += dt * 6.6; v = 1; } v = Math.max(0, v - dt * 5); if (!v && a > 0) a = Math.max(0, a - dt * 1.6); if (a - sono > 1.5) { sono = a; M.son("madera"); } if (a < sono) sono = a; if (a >= META) { M.son("chapuzon"); M.chispas(153, 90, 16, ["#7fe0ff", "#e2faff"]); M.exito(); } },
      pinta(g, t) {
        const k = lim(a / META), y = lerp(236, 92, k), b = Math.sin(t / 130) * (v ? 0.1 : 0.03);
        g.beginPath(); g.moveTo(153, 48); g.lineTo(153, y - 38); trazo(g, 7); g.beginPath(); g.moveTo(153, 48); g.lineTo(153, y - 38); trazo(g, 3.4, "#e8c790");
        en(g, 153, y - 38, 1, q => { cordon(q, () => { q.beginPath(); q.moveTo(-26, 24); q.quadraticCurveTo(0, -24, 26, 24); }, 3.4, "#c3cfe0", 3.4); bichito(q, 0, 14, 19, "#8ed04e", t, 3, k > 0.7); pieza(q, gg => poli(gg, [[-29, 22], [29, 22], [22, 60], [-22, 60]], 1, 0.4), { c: H.maderaCla, sombra: H.madera, dx: 8, w: 3.4, dentro: gg => { gg.beginPath(); for (const x of [-12, 2, 14]) { gg.moveTo(x, 20); gg.lineTo(x * 0.8, 62); } trazo(gg, 2, H.madera); gg.fillStyle = "#9fb0c8"; gg.fillRect(-32, 34, 64, 7); } }); }, b);
        for (let i = 0; i < 3; i++) { const f = (t / 700 + i / 3) % 1; if (k > 0.05) { g.fillStyle = `rgba(150,225,255,${1 - f})`; ovalo(g, 140 + i * 13, y + 26 + f * f * 60, 3, 4.4, i, 0.03, 7); g.fill(); } }
        pieza(g, gg => ovalo(gg, 350, 160, 84, 84, 4, 0.02, 20), { c: H.madera, sombra: H.maderaOsc, dx: 8, dy: 8, w: 4 }); ovalo(g, 350, 160, 62, 62, 4, 0.02, 18); llena(g, "#8a5a62", 3.4);
        g.save(); g.setLineDash([12, 12]); g.lineDashOffset = -t / 24; g.beginPath(); g.arc(350, 160, 73, 0, TAU); trazo(g, 4, "#ffe27a"); g.restore();
        g.save(); g.translate(350, 160); g.rotate(a); raya(g, 0, 0, 58, 0, 13, "#c3cfe0", 6); ovalo(g, 0, 0, 16, 16, 1, 0.03, 12); llena(g, "#8fa0ba", 3.4); g.restore();
        en(g, 350 + Math.cos(a) * 58, 160 + Math.sin(a) * 58, 1, q => { pieza(q, gg => ovalo(gg, 0, 0, 20, 20, 2, 0.03, 12), { c: "#ff6a5f", sombra: "#c9404f", dx: 4, dy: 4, w: 3.6 }); q.beginPath(); q.arc(-6, -7, 4, 0, TAU); q.fillStyle = "rgba(255,255,255,.75)"; q.fill(); });
      }
    };
  }
};

/* e5: une cada manguera con su llave. */
const TUBO = ["#ff6a5f", "#ffd24f", "#5fc8ff", "#a5e05e"];
const mangueras = {
  n: "Conectar las mangueras", d: "Lleva cada manguera a la llave con el mismo dibujo.",
  fondo(g) { tierra(g, "#5d8a7a", 9); pieza(g, caja(-14, 14, 66, 272, 14), { c: "#74a53e", sombra: "#4f7a37", dx: 8, w: 4 }); pieza(g, caja(428, 14, 66, 272, 14), { c: H.maderaCla, sombra: H.madera, dx: 8, w: 4 }); },
  crea(M) {
    const Y = i => 52 + i * 65, D = M.baraja([0, 1, 2, 3]), C = [0, 1, 2, 3].map(i => ({ i, x: 104, y: Y(i), y0: Y(i), u: 0 }));
    const G = agarra(C, 40, (q, x, y) => {
      const j = [0, 1, 2, 3].findIndex(n => Math.abs(y - Y(n)) < 34);
      if (x > 350 && j >= 0 && D[j] === q.i) { q.fija = true; q.x = 412; q.y = Y(j); q.u = 0.001; M.son("pone"); M.chispas(412, q.y, 9, [TUBO[q.i], "#fff4dc"]); if (C.every(c => c.fija)) M.exito(); }
      else { if (x > 350 && j >= 0) M.fallo("Esa llave es de otra manguera."); q.vuelve = true; }
    }, () => M.son("clic"));
    return {
      guia() { const q = C.find(v => v.tomada) || C.find(v => !v.fija); return q && (q.tomada ? { x: 412, y: Y(D.indexOf(q.i)) } : { x: q.x, y: q.y, on: true }); },
      ...G,
      paso(dt) { for (const q of C) { if (q.tomada) q.vuelve = false; if (q.vuelve) { q.x += (104 - q.x) * 0.22; q.y += (q.y0 - q.y) * 0.22; } if (q.u) q.u = Math.min(1, q.u + dt * 1.6); } },
      pinta(g, t) {
        for (let j = 0; j < 4; j++) { const c = TUBO[D[j]], y = Y(j), q = C[D[j]]; pieza(g, caja(400, y - 14, 34, 28, 6), { c: "#c3cfe0", sombra: "#8fa0ba", dy: 6, w: 3.2 }); pieza(g, gg => ovalo(gg, 456, y, 23, 23, j, 0.03, 13), { c, sombra: tono(c, -0.26), dx: 5, dy: 4, w: 3.2 }); sena(g, D[j], 456, y, 9); if (q.u >= 1) en(g, 400, y + 14, 1, h => { for (let i = 0; i < 2; i++) { const f = (t / 500 + i / 2) % 1; h.globalAlpha = 1 - f; ovalo(h, -6 + i * 9, f * 22, 3, 4, i, 0.03, 7); llena(h, "#7fdcff", 1.4); h.globalAlpha = 1; } }); }
        for (const q of [...C].sort((a, b) => (a.tomada ? 1 : 0) - (b.tomada ? 1 : 0))) {
          const c = TUBO[q.i], x0 = 48, d = (q.x - x0) * 0.5, b = q.fija ? 0 : Math.min(1, d / 90) * (22 + Math.sin(t / 420 + q.i) * 5), l = () => { g.beginPath(); g.moveTo(x0, q.y0); g.bezierCurveTo(x0 + d, q.y0 + b, q.x - d, q.y + b, q.x, q.y); };
          l(); trazo(g, 21); l(); trazo(g, 14, c); g.save(); g.translate(0, -3.4); l(); trazo(g, 3.4, "rgba(255,255,255,.55)"); g.restore();
          if (q.u) { g.setLineDash([16, 22]); g.lineDashOffset = -t / 9; l(); trazo(g, 7, "#d6f7ff"); g.setLineDash([]); }
          if (!q.fija) en(g, q.x, q.y, 1, h => { pieza(h, caja(-6, -15, 26, 30, 6), { c: "#e8edf2", sombra: "#a9b4c8", dy: 7, w: 3.2 }); sena(h, q.i, 7, 0, 7, c); }); else pieza(g, caja(q.x - 14, q.y - 16, 16, 32, 5), { c: "#e8edf2", sombra: "#a9b4c8", dy: 7, w: 3.2 });
          pieza(g, gg => ovalo(gg, 26, q.y0, 22, 22, q.i, 0.03, 13), { c, sombra: tono(c, -0.26), dx: 5, dy: 4, w: 3.2 }); sena(g, q.i, 26, q.y0, 9);
        }
      }
    };
  }
};

/* e6: frena la lombriz justo en el andén. */
const lombriz = {
  n: "Frenar la lombriz", d: "Frena para que la cabeza quede en el andén. Dos veces.", k: "Espacio", boton: true,
  fondo(g) { tierra(g, "#7a4a5a", 12); pieza(g, caja(-10, 92, 500, 118, 0), { c: "#3a1c38", w: 4 }); g.fillStyle = "#52294c"; for (let i = 0; i < 9; i++) { ovalo(g, 26 + i * 56, 112, 20, 9, i, 0.1, 9); g.fill(); } pieza(g, caja(-10, 200, 500, 14, 3), { c: "#c98448", sombra: "#935a38", dy: 5, w: 3.4 }); for (let i = 0; i < 12; i++) pieza(g, caja(12 + i * 42, 212, 18, 10, 3), { c: H.maderaOsc, w: 2.6 }); },
  crea(M) {
    let x = -40, v = 230, freno = false, van = 0, espera = 0, X = 320, sal = 0; const TOL = 36;
    return {
      guia: () => (!freno && espera <= 0 && x > 40 && x + v * v / 1040 > X - 6 ? { clic: true } : null),
      toca() { if (!freno && x > 40) { freno = true; M.son("cruje"); } },
      flecha(e) { if (e === "der" || e === "baja") this.toca(); },
      paso(dt) {
        sal = Math.max(0, sal - dt * 2);
        if (espera > 0) { if ((espera -= dt) <= 0) { x = -60; v = 285; freno = false; X = M.az(230, 370); } return; }
        if (freno) { v = Math.max(0, v - dt * 520); if (v && Math.random() < dt * 30) M.chispas(x - 60, 200, 1, ["#ffd84f", "#fff4dc"], 90); }
        x += v * dt;
        if (v === 0) { if (Math.abs(x - X) < TOL) { van++; sal = 1; M.son("hito", van); M.chispas(x, 120, 14); if (van >= 2) M.exito(); else { M.dice("¡Perfecto! Una más, viene más rápido."); espera = 0.7; } } else { M.fallo(x < X ? "Muy corto. ¡Otra vuelta!" : "Te pasaste. ¡Otra vuelta!"); espera = 0.7; van = Math.max(0, van); } }
        else if (x > W + 170) x = -60;
      },
      pinta(g, t) {
        const on = Math.abs(x - X) < TOL; pieza(g, caja(X - TOL - 8, 214, TOL * 2 + 16, 56, 10), { c: on ? "#a5e05e" : "#ffd84f", sombra: on ? "#74b53e" : "#e0a03a", dy: 9, w: 4, dentro: q => { q.beginPath(); for (let i = -2; i < 9; i++) { q.moveTo(X - TOL - 20 + i * 18, 276); q.lineTo(X - TOL + i * 18, 246); } trazo(q, 7, "rgba(42,23,54,.35)"); } }); rotulo(g, "ANDÉN", X, 232, 19);
        g.save(); g.setLineDash([7, 7]); g.beginPath(); g.moveTo(X - TOL, 94); g.lineTo(X - TOL, 212); g.moveTo(X + TOL, 94); g.lineTo(X + TOL, 212); trazo(g, 3.4, "rgba(255,226,122,.75)"); g.restore();
        const q = (d) => [x - d, 172 + Math.sin(t / 90 - d / 24) * (3 + v / 60)], cuerpo = () => { g.beginPath(); for (let d = 0; d <= 200; d += 10) g.lineTo(...q(d)); };
        cuerpo(); trazo(g, 53); cuerpo(); trazo(g, 45, "#e27a94"); g.save(); g.translate(0, -5); cuerpo(); trazo(g, 33, "#ff9fb2"); g.restore(); for (let d = 26; d < 210; d += 17) { const [a, b] = q(d); g.beginPath(); g.ellipse(a, b, 5, 21, 0.1, -1.4, 1.4); trazo(g, 2.4, "#c65f80"); }
        for (const [d, c] of [[64, "#ff5f6e"], [108, "#5fc8ff"], [152, "#ffd24f"]]) { const [a, b] = q(d); pieza(g, caja(a - 18, b - 34, 36, 15, 6), { c: H.maderaCla, sombra: H.madera, dy: 4, w: 3 }); en(g, a, b - 30, 1.7, h => { hongo(h, 0, 0, 12, 13, c, d, freno && v ? 0.3 : -v / 1600); ojos(h, 0, -7, 2.8, 2, t, d); }); }
        const [a, b] = q(0); en(g, a, b, 1, h => { pieza(h, gg => ovalo(gg, 2, -2, 33, 30, 1, 0.03, 14), { c: "#ff9fb2", sombra: "#e27a94", dx: -6, dy: 6, w: 4 }); ojos(h, 8, -10, 10, 8.4, freno && v ? 1000 : t, 1, freno && v ? 0 : 3); h.beginPath(); if (freno && v) { h.ellipse(12, 12, 9, 7, 0, 0, TAU); llena(h, "#7a2a4a", 2.6); } else { h.moveTo(2, 8); h.quadraticCurveTo(12, 19, 22, 7); trazo(h, 3.2); } if (sal) for (let i = 0; i < 3; i++) chispa(h, -20 + i * 22, -46 - Math.sin(sal * 3 + i) * 8, 8, "#ffe27a"); });
        for (let i = 0; i < 2; i++) { ovalo(g, 26 + i * 26, 32, 10, 10, i, 0.04, 10); llena(g, i < van ? "#a5e05e" : "#4a2740", 3); }
        const f = freno ? 1 : 0; en(g, 446, 284, 1, h => { pieza(h, caja(-24, -14, 48, 22, 8), { c: "#a9a4bb", sombra: "#7f7a99", dy: 5, w: 3.4 }); h.save(); h.translate(0, -12); h.rotate(-0.5 + f); raya(h, 0, 0, 0, -36, 8, H.maderaCla, 5); ovalo(h, 0, -42, 13, 13, 1, 0.04, 11); llena(h, "#ff5f6e", 3.4); h.restore(); });
      }
    };
  }
};

/* e7: busca bichos con la lupa. */
const lupa = {
  n: "Buscar bichos", d: "Pasa la lupa por el barro y quédate sobre los tres bichitos.", k: "Flechas",
  sinMano: true,
  fondo(g) { tierra(g, "#8a5a48", 21); for (let i = 0; i < 26; i++) en(g, 24 + azarMano(i, 31) * 432, 66 + azarMano(i, 32) * 216, 1.3 + azarMano(i, 33) * 0.6, q => (i % 3 ? hojaSuelta(q, 0, 0, i) : florcita(q, 0, 0, i))); },
  crea(M) {
    const B = []; while (B.length < 3) { const q = { x: M.az(50, 430), y: M.az(92, 262), on: 0, van: 0, c: ["#ff6a5f", "#5fc8ff", "#c58bff"][B.length] }; if (B.every(b => lejos(q.x, q.y, b) > 125) && lejos(q.x, q.y, { x: 240, y: 186 }) > 85) B.push(q); }
    let l = { x: 240, y: 186 };
    return {
      guia: () => B.find(q => !q.fin),
      paso(dt) {
        l.x += (M.p.x - l.x) * Math.min(1, dt * 22); l.y += (M.p.y - l.y) * Math.min(1, dt * 22);
        for (const q of B) { if (q.fin) { q.van = Math.min(1, q.van + dt * 2); continue; } const c = lejos(l.x, l.y, q) < 36; q.on = lim(q.on + (c ? dt / 0.5 : -dt * 2)); if (q.on >= 1) { q.fin = true; M.son("capta", 1 + B.filter(b => b.fin).length); M.chispas(q.x, q.y, 12); if (B.every(b => b.fin)) M.exito(); } }
      },
      pinta(g, t) {
        for (const q of B) if (!q.fin) { const b = Math.max(0, Math.sin(t / 260 + q.x)); g.fillStyle = "#6d3f36"; ovalo(g, q.x, q.y + 3, 17 + b * 2, 10 + b * 2, 2, 0.12, 9); g.fill(); }
        g.save(); g.beginPath(); g.arc(l.x, l.y, 50, 0, TAU); g.clip(); g.fillStyle = "rgba(214,245,255,.42)"; g.fillRect(0, 0, W, A); for (const q of B) if (!q.fin) bichito(g, q.x, q.y + Math.sin(t / 90 + q.x) * 2, 23, q.c, t, q.x | 0, q.on > 0.3); g.restore();
        raya(g, l.x + 37, l.y + 37, l.x + 82, l.y + 82, 15, H.maderaCla, 7); g.beginPath(); g.arc(l.x, l.y, 52, 0, TAU); trazo(g, 15); g.beginPath(); g.arc(l.x, l.y, 52, 0, TAU); trazo(g, 8, "#ffd84f"); g.beginPath(); g.arc(l.x, l.y, 40, 3.5, 4.5); trazo(g, 6, "rgba(255,255,255,.75)");
        const c = B.find(q => q.on > 0 && !q.fin); if (c) { g.beginPath(); g.arc(l.x, l.y, 52, -Math.PI / 2, -Math.PI / 2 + TAU * c.on); trazo(g, 8, "#6de07a"); }
        pieza(g, caja(150, 8, 180, 50, 16), { c: "#fff4dc", sombra: "#e3c9a2", dy: 5, w: 3.4 }); B.forEach((q, i) => { const X = 186 + i * 54; if (q.fin && q.van >= 1) bichito(g, X, 36, 15, q.c, t, i, true); else { g.globalAlpha = 0.3; ovalo(g, X, 35, 15, 13, i, 0.04, 10); g.fillStyle = TINTA; g.fill(); g.globalAlpha = 1; } if (q.fin && q.van < 1) bichito(g, lerp(q.x, X, suave(q.van)), lerp(q.y, 36, suave(q.van)) - Math.sin(q.van * Math.PI) * 30, lerp(23, 15, q.van), q.c, t, i, true); });
      }
    };
  }
};

/* e8: la tarea de todos. Revolver la olla a buen ritmo. */
const sopa = {
  n: "Revolver la sopa", d: "Dibuja círculos con la cuchara. Ni muy lento ni a lo loco.", k: "Mantén Espacio o ▶", boton: true,
  fondo(g) { mesa(g, "#b9763f", 4); pieza(g, gg => ovalo(gg, 240, 166, 196, 134, 1, 0.012, 26), { c: "#8d88c0", sombra: "#5d5a92", dx: 12, dy: 12, w: 5 }); for (const x of [36, 444]) { ovalo(g, x, 160, 26, 17, 2, 0.03, 12); trazo(g, 20); ovalo(g, x, 160, 26, 17, 2, 0.03, 12); trazo(g, 11, "#8d88c0"); } },
  crea(M) {
    let a = 0, w = 0, ant = null, van = 0, sono = 0, frena = 0; const META = 25, I = []; for (let i = 0; i < 13; i++) I.push({ a: i * 2.4, r: 0.28 + (i % 5) * 0.14, k: i % 4, g: i });
    return {
      guia: () => ({ eje: "ok" }),
      toca(x, y) { ant = Math.atan2((y - 160) * 1.5, x - 240); }, suelta() { ant = null; },
      mueve(x, y) { if (!M.p.on || ant == null) return; const b = Math.atan2((y - 160) * 1.5, x - 240); let d = b - ant; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; ant = b; if (Math.abs(d) < 1.8) { a += d; w += (d * 60 - w) * 0.25; if (!frena) van += Math.min(0.3, Math.abs(d)); } },
      paso(dt) {
        if (M.eje.der || M.eje.ok || M.eje.izq) { const s = M.eje.izq ? -1 : 1; a += s * dt * 7; w += (s * 7 - w) * dt * 6; van += dt * 7; } else if (!M.p.on || ant == null) w *= 1 - dt * 1.2; else w *= 1 - dt * 3;
        frena = Math.max(0, frena - dt); if (Math.abs(w) > 26 && !frena) { frena = 0.8; van = Math.max(0, van - 4); w *= 0.3; M.fallo("¡Salpicaste! Más suave."); M.chispas(240 + Math.cos(a) * 130, 160 + Math.sin(a) * 80, 14, ["#ffa23d", "#ffc668"]); M.son("chapuzon"); }
        for (const q of I) q.a += w * dt * (0.45 + (1 - q.r) * 0.3); if (van - sono > 3.4) { sono = van; M.son("bola", 0.6); } if (van >= META) M.exito();
      },
      pinta(g, t) {
        const k = lim(van / META), c1 = k < 0.5 ? "#e8d59a" : "#ffb550", c = k < 0.25 ? "#d9cf9f" : k < 0.6 ? "#f2bd5a" : "#ff9f3d";
        pieza(g, gg => ovalo(gg, 240, 160, 168, 110, 2, 0.012, 26), { c, w: 4.4, dentro: gg => { for (let i = 0; i < 4; i++) { gg.beginPath(); for (let j = 0; j < 26; j++) { const b = a * 0.5 + i * TAU / 4 + j * 0.13, r = 0.14 + j * 0.032; gg.lineTo(240 + Math.cos(b) * 168 * r, 160 + Math.sin(b) * 110 * r); } trazo(gg, 10 - i, tono(c, i % 2 ? 0.3 : -0.14)); } } });
        for (const q of I) { const x = 240 + Math.cos(q.a) * 150 * q.r, y = 160 + Math.sin(q.a) * 98 * q.r + Math.sin(t / 260 + q.g) * 2; en(g, x, y, 1.5, h => { if (q.k === 0) { ovalo(h, 0, 0, 10, 8.6, 1, 0.04, 11); llena(h, "#ff8a3a", 1.9); ovalo(h, 0, 0, 5, 4, 1, 0.05, 9); trazo(h, 1.4, "#ffc48a"); } else if (q.k === 1) { for (const [X, Y] of [[-5, 0], [4, -3], [3, 5]]) { ovalo(h, X, Y, 4.4, 4.2, 1, 0.04, 9); llena(h, "#a5e05e", 1.7); } } else if (q.k === 2) hongo(h, 0, 7, 9, 8, "#ff6a7a", 2); else { h.rotate(q.a); hojaSuelta(h, 0, 0, 3); } }); }
        for (let i = 0; i < 6; i++) { const f = (t / 900 + i / 6) % 1, X = 150 + azarMano(i, Math.floor(t / 900 + i / 6)) * 180, Y = 110 + azarMano(i, Math.floor(t / 900 + i / 6), 2) * 100; g.beginPath(); g.arc(X, Y, 3 + f * 7, 0, TAU); g.globalAlpha = 1 - f; trazo(g, 2.4, "#fff0c0"); g.globalAlpha = 1; }
        const X = 240 + Math.cos(a) * 104, Y = 160 + Math.sin(a) * 66; g.fillStyle = alfa(tono(c, -0.5), 0.5); ovalo(g, X + 4, Y + 6, 30, 15, 1, 0.04, 12); g.fill(); raya(g, X, Y, X + (X - 240) * 0.35 + 34, Y - 118, 15, H.maderaCla, 7); pieza(g, gg => ovalo(gg, X, Y, 25, 14, 1, 0.03, 13), { c: H.maderaCla, sombra: H.madera, dy: 4, w: 3.6 });
        humo(g, 240, 80, t, 5, 74, "255,250,240", 1.9); avance(g, k, 90, 12, 300, "#ffc24a");
      }
    };
  }
};

/* e9: fuelle y tetera. */
const tetera = {
  n: "Calentar la tetera", d: "Aprieta el fuelle y mantén el calor en la franja verde.", k: "Espacio, a pulsos", boton: true,
  fondo(g) { mesa(g, "#8a6a9a", 7); pieza(g, caja(110, 226, 230, 90, 12), { c: "#b9a4b4", sombra: "#84708a", dx: 8, dy: 6, w: 4, dentro: q => { q.beginPath(); q.moveTo(110, 262); q.lineTo(340, 262); for (const x of [160, 226, 292]) { q.moveTo(x, 226); q.lineTo(x - 6, 262); } trazo(q, 2.4, "#6b5a74"); } }); pieza(g, caja(388, 30, 56, 240, 26), { c: "#fff4dc", sombra: "#e3c9a2", dx: 6, w: 4 }); },
  crea(M) {
    let c = 0.2, van = 0, ap = 0; const B = [0.56, 0.8], META = 2.4;
    return {
      guia: () => ({ on: c < 0.68 }),
      toca() { M.son("bola", 0.5); },
      paso(dt) {
        const on = M.p.on; ap += ((on ? 1 : 0) - ap) * Math.min(1, dt * 14); c = Math.max(0.05, c + (on ? 0.62 : -0.4) * dt);
        if (c >= 1) { c = 0.42; van = Math.max(0, van - 0.8); M.p.on = false; M.fallo("¡Se pasó de calor!"); M.chispas(225, 90, 16, ["#fff", "#e2faff", "#ffd84f"], 260); M.son("sirena"); }
        if (c > B[0] && c < B[1]) { van += dt; M.dice("¡Así, mantenla!"); if (van >= META) M.exito(); } else M.dice(c <= B[0] ? "Le falta calor: aprieta." : "Muy caliente: suelta.");
      },
      pinta(g, t) {
        const s = c > B[1] ? 2.6 : c > B[0] ? 1.2 : 0.3, dx = Math.sin(t / 22) * s;
        for (let i = 0; i < 6; i++) { const X = 152 + i * 29, l = (18 + c * 54) * (0.75 + 0.25 * Math.sin(t / 80 + i * 2)); g.beginPath(); g.moveTo(X - 15, 230); g.quadraticCurveTo(X - 18, 230 - l * 0.6, X + Math.sin(t / 90 + i) * 5, 230 - l); g.quadraticCurveTo(X + 18, 230 - l * 0.5, X + 15, 230); g.closePath(); llena(g, i % 2 ? "#ff8a3a" : "#ff6a4a", 3); g.beginPath(); g.moveTo(X - 7, 230); g.quadraticCurveTo(X - 6, 230 - l * 0.4, X, 230 - l * 0.55); g.quadraticCurveTo(X + 7, 230 - l * 0.3, X + 7, 230); llena(g, "#ffd84f"); }
        en(g, 225 + dx, 200, 1, q => {
          cordon(q, () => { q.beginPath(); q.arc(0, -96, 46, Math.PI + 0.3, -0.3); }, 9, H.maderaCla, 6);
          cordon(q, () => { q.beginPath(); q.moveTo(-60, -34); q.quadraticCurveTo(-92, -42, -98, -84); }, 17, "#ff8fb0", 7);
          pieza(q, gg => ovalo(gg, 0, -46, 76, 56, 3, 0.02, 18), { c: "#ff8fb0", sombra: "#d9608f", dx: 13, dy: 10, w: 4.4, dentro: gg => { gg.fillStyle = "#fff"; for (const [a, b, r] of [[-50, -70, 8], [48, -76, 7], [56, -30, 9], [-54, -20, 6]]) { gg.beginPath(); gg.arc(a, b, r, 0, TAU); gg.fill(); } } });
          pieza(q, gg => ovalo(gg, 0, -98, 40, 11, 2, 0.03, 13), { c: "#ffb3c9", sombra: "#e27aa0", dy: 4, w: 3.8 }); ovalo(q, 0, -112 - (c > B[1] ? Math.abs(Math.sin(t / 50)) * 9 : 0), 9, 9, 1, 0.03, 10); llena(q, "#ffd84f", 3.4);
          ojos(q, 0, -56, 19, 12, c > B[1] ? 300 : t, 1, c > B[1] ? 0 : null); q.beginPath(); if (c > B[1]) { q.ellipse(0, -28, 9, 11, 0, 0, TAU); llena(q, "#7a2a4a", 3.4); } else if (c > B[0]) { q.moveTo(-15, -34); q.quadraticCurveTo(0, -10, 15, -34); q.closePath(); llena(q, "#7a2a4a", 3.4); } else { q.moveTo(-9, -28); q.quadraticCurveTo(0, -33, 9, -28); trazo(q, 3.4); }
        });
        if (c > 0.4) humo(g, 124, 108, t, 4, 60 + c * 50, "255,250,240", 1 + c);
        const y = v => 254 - v * 210; g.save(); caja(400, 44, 32, 212, 15)(g); g.fillStyle = "#4a2740"; g.fill(); g.clip(); g.fillStyle = "#6ab54a"; g.fillRect(396, y(B[1]), 40, y(B[0]) - y(B[1])); g.fillStyle = c > B[1] ? "#ff5f5f" : c > B[0] ? "#d6ff9a" : "#ffb550"; g.fillRect(407, y(c), 18, 300); g.restore(); caja(400, 44, 32, 212, 15)(g); trazo(g, 3.6); en(g, 400, y(c), 1, q => { q.beginPath(); q.moveTo(2, 0); q.lineTo(-15, -10); q.lineTo(-15, 10); q.closePath(); llena(q, "#ff6a5f", 3.4); });
        en(g, 62, 238, 1, q => { q.scale(1, 1 - ap * 0.34); pieza(q, gg => poli(gg, [[-34, 24], [-28, -34], [0, -44], [28, -34], [34, 24]], 1, 0.5), { c: "#c98448", sombra: "#935a38", dx: 8, w: 4, dentro: gg => { gg.beginPath(); for (let i = 0; i < 4; i++) { gg.moveTo(-40, -22 + i * 14); gg.lineTo(40, -22 + i * 14); } trazo(gg, 3, "#7d4a2f"); } }); }); en(g, 62, 196 + ap * 18, 1, q => { pieza(q, caja(-38, -10, 76, 17, 7), { c: "#ff6a5f", sombra: "#c9404f", dy: 5, w: 4 }); }); raya(g, 96, 246, 122, 240, 11, "#a9a4bb", 6); avance(g, van / META, 110, 12, 230);
      }
    };
  }
};

/* e10: miel para las luciérnagas. */
const luciernagas = {
  n: "Alimentar luciérnagas", d: "Llévale la cucharita de miel a cada luciérnaga apagada.", k: "Flechas", sinMano: true,
  fondo(g) { noche(g); suelo(g, 262, "#3f6a4a"); },
  crea(M) {
    const F = []; for (let i = 0; i < 6; i++) F.push({ a: i * 0.74 + M.az(0, 0.3), u: M.az(0.9, 1.4), v: M.az(0.9, 1.5), f: 0, x: 0, y: 0 });
    return {
      guia: () => F.filter(q => !q.f).sort((a, b) => lejos(M.p.x, M.p.y, a) - lejos(M.p.x, M.p.y, b))[0],
      paso(dt, t) {
        F.forEach((q, i) => { if (q.f) { q.f = Math.min(1, q.f + dt * 1.5); return; } q.x = 240 + Math.sin(t / 900 * q.u + q.a * 3) * (110 + i * 18); q.y = 118 + Math.cos(t / 760 * q.v + q.a * 5) * 74; if (lejos(M.p.x, M.p.y, q) < 32) { q.f = 0.001; q.x0 = q.x; q.y0 = q.y; const n = F.filter(w => w.f).length; M.son("capta", Math.min(5, n)); M.chispas(q.x, q.y, 9, ["#ffe27a", "#fff7b0"]); if (n === F.length) M.exito(); } });
      },
      pinta(g, t) {
        const n = F.filter(q => q.f >= 1).length;
        if (n) { g.fillStyle = `rgba(255,226,122,${0.05 + n * 0.035})`; for (const r of [120, 84]) { ovalo(g, 240, 236, r + Math.sin(t / 200) * 4, r * 0.8, 1, 0.05, 14); g.fill(); } }
        const fr = gg => poli(gg, [[206, 196], [196, 212], [196, 276], [204, 286], [276, 286], [284, 276], [284, 212], [274, 196]], 1, 0.3); pieza(g, fr, { c: n ? "#fff0b0" : "#8fa8c8", w: 0 }); for (let i = 0; i < n; i++) luciernaga(g, 240 + Math.sin(t / 420 + i * 2) * 28, 244 + Math.cos(t / 370 + i * 1.7) * 26, t, i, 5); fr(g); trazo(g, 4); g.beginPath(); g.moveTo(208, 216); g.lineTo(208, 262); trazo(g, 5, "rgba(255,255,255,.8)"); pieza(g, caja(200, 184, 80, 15, 6), { c: "#ff8a6a", sombra: "#cf5560", dy: 5, w: 3.6 });
        F.forEach((q, i) => {
          if (q.f >= 1) return; const k = suave(q.f), x = q.f ? lerp(q.x0, 240, k) : q.x, y = q.f ? lerp(q.y0, 190, k) - Math.sin(k * Math.PI) * 40 : q.y;
          if (q.f) { g.fillStyle = "rgba(255,236,120,.35)"; g.beginPath(); g.arc(x, y, 34, 0, TAU); g.fill(); }
          en(g, x, y, 1 - q.f * 0.4, h => { const al = Math.sin(t / 24 + i) * 0.5; h.fillStyle = "rgba(235,245,255,.8)"; for (const e of [-1, 1]) { h.save(); h.translate(e * 6, -10); h.rotate(e * (0.7 + al)); ovalo(h, 0, -13, 7, 14, 1, 0.03, 10); h.fill(); trazo(h, 2); h.restore(); } pieza(h, gg => ovalo(gg, 0, 11, 13, 14, 1, 0.03, 12), { c: q.f ? "#ffe94f" : "#6b6488", sombra: q.f ? "#f2b93a" : "#4d4768", dx: 3, dy: 3, w: 3, dentro: gg => { gg.beginPath(); for (const Y of [8, 15]) { gg.moveTo(-14, Y); gg.quadraticCurveTo(0, Y + 4, 14, Y); } trazo(gg, 2, TINTA); } }); pieza(h, gg => ovalo(gg, 0, -7, 14, 12, 2, 0.03, 12), { c: "#ff8f6a", sombra: "#d9603f", dx: 3, dy: 3, w: 3 }); ojos(h, 0, -8, 5.6, 4.4, t, i); h.beginPath(); if (q.f) { h.moveTo(-3, -1); h.quadraticCurveTo(0, 3, 3, -1); trazo(h, 2); } else { h.ellipse(0, 0, 2.2, 2.8, 0, 0, TAU); llena(h, "#7a2a4a", 1.4); } });
        });
        const x = M.p.x, y = M.p.y; raya(g, x + 6, y + 6, x + 52, y + 58, 8, H.maderaCla, 6); pieza(g, gg => ovalo(gg, x, y, 17, 14, 1, 0.03, 12), { c: H.maderaCla, sombra: H.madera, dx: 3, dy: 4, w: 3.4 }); ovalo(g, x, y - 2, 12, 9, 2, 0.05, 11); llena(g, "#ffb52e", 2.2); const f = (t / 900) % 1; g.beginPath(); g.moveTo(x - 4, y + 9); g.quadraticCurveTo(x - 4, y + 16 + f * 10, x, y + 20 + f * 12); g.quadraticCurveTo(x + 4, y + 16 + f * 8, x + 4, y + 9); llena(g, "#ffb52e", 2); g.beginPath(); g.arc(x - 4, y - 5, 2.6, 0, TAU); g.fillStyle = "#fff3c0"; g.fill();
      }
    };
  }
};

/* e11: el coro repite la melodía. */
const CORO = ["#ff6a8f", "#ffd24f", "#5fc8ff", "#a5e05e"];
const coro = {
  n: "Dirigir el coro", d: "Escucha a los hongos y repite la melodía en el mismo orden.", k: "Teclas 1–4",
  fondo(g) { noche(g, "#4a2a6a"); for (const [x, c] of [[70, "#ff8fb0"], [240, "#ffe27a"], [410, "#8fd8ff"]]) { g.fillStyle = alfa(c, 0.13); g.beginPath(); g.moveTo(x - 14, 0); g.lineTo(x + 14, 0); g.lineTo(x + 90, 270); g.lineTo(x - 90, 270); g.closePath(); g.fill(); } pieza(g, gg => { gg.beginPath(); gg.moveTo(-9, 310); gg.lineTo(-9, 246); gg.quadraticCurveTo(240, 220, 489, 246); gg.lineTo(489, 310); gg.closePath(); }, { c: H.maderaCla, sombra: H.madera, dy: -22, w: 4 }); },
  crea(M) {
    const S = []; while (S.length < 4) { const i = Math.floor(M.az(0, 4)); if (i !== S[S.length - 1]) S.push(i); }
    const v = [0, 0, 0, 0], notas = []; let i = 0, esp = 0.45, mio = false, van = 0, mal = 0;
    const canta = k => { v[k] = 1; M.son("capta", k + 1); notas.push({ x: 72 + k * 112, y: 130, t: 0, k }); };
    const elige = k => { if (!mio || k < 0 || k > 3) return; canta(k); if (S[van] === k) { van++; if (van === 4) M.exito(); } else { M.fallo("Casi. Escucha otra vez."); van = 0; mio = false; i = 0; esp = 0.8; mal = 1; } };
    return {
      guia: () => (mio ? { x: 72 + S[van] * 112, y: 180, clic: true } : null),
      toca(x, y) { if (y > 70) elige(Math.floor((x - 16) / 112)); }, numero: elige,
      paso(dt) { for (let k = 0; k < 4; k++) v[k] = Math.max(0, v[k] - dt * 3); mal = Math.max(0, mal - dt * 2); for (let j = notas.length - 1; j >= 0; j--) { notas[j].t += dt; if (notas[j].t > 1.1) notas.splice(j, 1); } if (!mio && (esp -= dt) <= 0) { if (i < 4) { canta(S[i++]); esp = i < 4 ? 0.42 : 0.35; } else { mio = true; M.dice("¡Tu turno!"); } } },
      pinta(g, t) {
        for (let k = 0; k < 4; k++) { const x = 72 + k * 112, b = Math.sin(v[k] * Math.PI), z = 1 + b * 0.16; if (v[k] > 0.2) { g.fillStyle = alfa(CORO[k], 0.35); ovalo(g, x, 178, 62, 82, k, 0.05, 14); g.fill(); }
          en(g, x, 262, 3, q => { q.scale(1 + b * 0.06, z); q.rotate(Math.sin(t / 420 + k) * 0.04); hongo(q, 0, 0, 16, [20, 27, 23, 17][k], CORO[k], k); const Y = -[10, 14, 12, 8.4][k]; ojos(q, 0, Y, 3.4, 2.5, v[k] > 0.2 ? 60 - k * 770 + 3700 * 9 : t, k); q.beginPath(); q.ellipse(0, Y + 5.4, 1.4 + b * 1.6, 0.7 + b * 2.4, 0, 0, TAU); llena(q, "#7a2a4a", 1.1); });
          ovalo(g, x, 280, 13, 11, k, 0.04, 10); llena(g, "#fff4dc", 2.8); g.fillStyle = TINTA; g.font = `800 15px ${TP_LETRA}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(k + 1, x, 281); }
        for (const q of notas) { g.globalAlpha = lim((1.1 - q.t) * 3); en(g, q.x + Math.sin(q.t * 7) * 12, q.y - q.t * 70, 1.5 * rebota(q.t * 4 + 0.1), h => { h.beginPath(); h.moveTo(4, 0); h.lineTo(4, -20); h.quadraticCurveTo(12, -17, 13, -9); trazo(h, 5.4); h.beginPath(); h.moveTo(4, 0); h.lineTo(4, -20); h.quadraticCurveTo(12, -17, 13, -9); trazo(h, 2.6, CORO[q.k]); ovalo(h, 0, 1, 6, 4.6, 1, 0.03, 10); llena(h, CORO[q.k], 2); }); g.globalAlpha = 1; }
        for (let k = 0; k < 4; k++) { ovalo(g, 195 + k * 30, 26, 10, 10, k, 0.04, 10); llena(g, k < (mio ? van : i) ? (mio ? "#a5e05e" : "#ffe27a") : "#2a1736", 3); }
      }
    };
  }
};

/* e12: cuántas semillas cayeron. */
const semillas = {
  n: "Contar semillas", d: "Cuenta las semillas del plato y elige el número.", k: "Teclas 1–3",
  fondo(g) { mesa(g, "#a9683f", 10); pieza(g, gg => ovalo(gg, 240, 128, 190, 98, 1, 0.012, 26), { c: "#f3e8ff", sombra: "#b5a5dc", dx: 10, dy: 10, w: 4.6 }); ovalo(g, 240, 124, 152, 74, 2, 0.012, 24); llena(g, "#dccff5", 3); },
  crea(M) {
    let S = [], n = 0, ops = [], t0 = 0, sel = -1, sono = 0, reloj = 0;
    function echa() { n = Math.floor(M.az(6, 11)); S = []; while (S.length < n) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()); let q = { x: 240 + Math.cos(a) * 128 * r, y: 124 + Math.sin(a) * 56 * r, k: Math.floor(M.az(0, 3)), a: M.az(-1, 1), d: S.length * 0.06 }; if (S.every(b => lejos(q.x, q.y, b) > 30) || Math.random() < 0.004) S.push(q); } const d = Math.floor(M.az(0, 3)); ops = [n - d, n - d + 1, n - d + 2]; t0 = reloj; sono = 0; }
    echa();
    const elige = i => { if (i < 0 || i > 2) return; sel = i; if (ops[i] === n) { M.son("capta", 4); M.exito(); } else { M.fallo("No eran " + ops[i] + ". Cuenta de nuevo."); echa(); } };
    return {
      guia: () => (reloj - t0 > 2 ? { x: [110, 240, 370][ops.indexOf(n)], y: 262, clic: true } : null),
      toca(x, y) { if (y > 226) elige([110, 240, 370].findIndex(v => Math.abs(x - v) < 56)); }, numero: elige,
      paso(dt) { reloj += dt; const q = Math.floor((reloj - t0) / 0.06) - 5; if (q > sono && sono < n) { sono = q; M.son("ficha"); } },
      pinta(g, t) {
        for (const q of S) { const k = lim((reloj - t0 - q.d) / 0.42); if (k <= 0) continue; const y = lerp(-40, q.y, k < 0.7 ? (k / 0.7) ** 2 : 1) - (k > 0.7 ? Math.sin((k - 0.7) / 0.3 * Math.PI) * 16 : 0); if (k > 0.6) { g.fillStyle = "rgba(90,60,150,.28)"; ovalo(g, q.x + 3, q.y + 11, 13, 6, 1, 0.05, 9); g.fill(); } en(g, q.x, y, 1.35, h => { if (q.k === 0) bellota(h, 0, 0, 8.6, 1); else if (q.k === 1) { pieza(h, gg => poli(gg, [[0, -12], [6, -2], [5, 8], [0, 11], [-5, 8], [-6, -2]], 1, 0.2), { c: "#4d4768", sombra: "#332d4c", dx: 2, w: 2, dentro: gg => { gg.beginPath(); for (const X of [-2.6, 1.6]) { gg.moveTo(X * 0.4, -10); gg.quadraticCurveTo(X * 1.8, 0, X, 10); } trazo(gg, 1.6, "#fff4dc"); } }); } else pieza(h, gg => ovalo(gg, 0, 0, 7.4, 9.6, 1, 0.05, 10), { c: "#ffcf5a", sombra: "#dd9c2e", dx: 2.4, dy: 2, w: 2 }); }, q.a + (1 - k) * 5); }
        [110, 240, 370].forEach((x, i) => { const on = Math.abs(M.p.x - x) < 56 && M.p.y > 226, ok = M.acabada && i === sel; en(g, x, 262, on || ok ? 1.08 : 1, q => { pieza(q, caja(-48, -26, 96, 50, 16), { c: ok ? "#a5e05e" : "#fff4dc", sombra: ok ? "#74b53e" : "#e3c9a2", dy: 7, w: 4 }); q.fillStyle = TINTA; q.font = `800 34px ${TP_LETRA}`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(ops[i], 0, 0); }, Math.sin(t / 500 + i) * 0.03); });
      }
    };
  }
};

/* e13: apila los sacos. */
const sacos = {
  n: "Cargar la carretilla", d: "Suelta cada saco cuando pase sobre la carretilla. Son tres.", k: "Espacio", boton: true,
  fondo(g) { tierra(g, "#a9744a", 15); suelo(g, 262, "#8fbf55"); raya(g, -10, 24, 490, 18, 13, H.raiz, 7); for (let i = 0; i < 6; i++) hoja(g, 30 + i * 84, 24, 26, i % 2 ? 0.9 : 2.1, H.pasto, i); },
  crea(M) {
    let fase = 0, cae = null, sal = 0; const P = [], X0 = 240, COL = ["#e6bd83", "#f0cd98", "#d9a86a"], x = () => 240 + Math.sin(fase) * 165;
    return {
      guia: () => (!cae && Math.abs(x() - (P.length ? P[P.length - 1].x : X0)) < 14 ? { clic: true } : null),
      toca() { if (cae) return; cae = { x: x(), y: 92, v: 0, a: 0 }; M.son("lanza"); },
      flecha(e) { if (e === "baja") this.toca(); },
      paso(dt) {
        fase += dt * (2.1 + P.length * 0.35); sal = Math.max(0, sal - dt * 3); if (!cae) return;
        cae.v += 1100 * dt; cae.y += cae.v * dt; const y = 216 - P.length * 44, base = P.length ? P[P.length - 1].x : X0, tol = P.length ? 42 : 58;
        if (cae.mal) { cae.a += dt * 5; cae.x += cae.mal * 130 * dt; if (cae.y > 330) cae = null; return; }
        if (cae.y >= y) { if (Math.abs(cae.x - base) < tol) { P.push({ x: lerp(cae.x, base, 0.35), y }); cae = null; sal = 1; M.son("aterriza"); M.chispas(base, y, 8, ["#f0cd98", "#fff4dc"]); if (P.length === 3) M.exito(); } else { cae.mal = cae.x < base ? -1 : 1; cae.v = -260; M.fallo("Cayó afuera. Va otro."); } }
      },
      pinta(g, t) {
        const X = x(); en(g, 240, 262, 1, q => { const z = 1 - Math.sin(sal * Math.PI) * 0.05; q.scale(1, z); raya(q, 60, -34, 134, -56, 11, H.maderaOsc, 6); raya(q, 40, -20, 62, 4, 9, H.maderaOsc, 6); pieza(q, gg => poli(gg, [[-84, -46], [76, -46], [52, -8], [-52, -8]], 1, 0.6), { c: "#ff8a6a", sombra: "#cf5560", dy: 9, dx: 6, w: 4.4, dentro: gg => { gg.beginPath(); gg.moveTo(-84, -34); gg.lineTo(76, -34); trazo(gg, 3, "#cf5560"); } }); ovalo(q, -42, 0, 23, 23, 1, 0.02, 15); llena(q, H.maderaCla, 4.4); ovalo(q, -42, 0, 7, 7, 1, 0.03, 9); llena(q, "#fff4dc", 3); });
        P.forEach((q, i) => en(g, q.x, q.y + 2, 1, h => saco(h, 0, 0, 34, i + 1, COL[i], i === 1 ? "#7fae4a" : null)));
        P.forEach((q, i) => ojos(g, q.x, q.y - 18, 8, 5.6, t, i));
        const a = Math.cos(fase) * 0.22; g.save(); g.translate(X, 24); g.rotate(a); raya(g, 0, 0, 0, 30, 4, "#e8c790", 4); cordon(g, () => { g.beginPath(); g.arc(0, 40, 10, -1.4, 2.4); }, 5, "#c3cfe0", 4); if (!cae) en(g, 0, 98, 1, h => { saco(h, 0, 0, 32, 2, COL[P.length % 3]); ojos(h, 0, -17, 7.6, 5.4, 400, 0); }); g.restore();
        if (cae) en(g, cae.x, cae.y, 1, h => { saco(h, 0, 0, 34, 2, COL[P.length % 3]); ojos(h, 0, -18, 8, 6.4, 400, 0, 0); }, cae.a);
        for (let i = 0; i < 3; i++) { ovalo(g, 26 + i * 27, 64, 10, 10, i, 0.04, 10); llena(g, i < P.length ? "#a5e05e" : "#4a2740", 3); }
      }
    };
  }
};

/* e14 y las luces: prende las linternas de la muestra. */
function linterna(g, x, y, k, on, t, c = "#ffe27a") {
  en(g, x, y, k, q => { if (on) { q.fillStyle = "rgba(255,230,120,.28)"; ovalo(q, 0, 16, 30 + Math.sin(t / 150 + x) * 2, 30, 1, 0.05, 12); q.fill(); } pieza(q, gg => poli(gg, [[-13, 2], [-17, 14], [-14, 28], [0, 33], [14, 28], [17, 14], [13, 2]], 1, 0.3), { c: on ? "#fff2b0" : "#5f5a78", sombra: on ? "#ffc93f" : "#454058", dx: 5, dy: 2, w: 2.8 }); if (on) { q.fillStyle = "#fffdf0"; for (let i = 0; i < 2; i++) { q.beginPath(); q.arc(Math.sin(t / 300 + i * 3 + x) * 6, 17 + Math.cos(t / 260 + i * 3) * 6, 3, 0, TAU); q.fill(); } } pieza(q, caja(-13, -6, 26, 9, 4), { c, sombra: tono(c, -0.3), dy: 3, w: 2.6 }); });
}
const linternas = {
  n: "Prender las linternas", d: "Toca las linternas hasta que queden como en la muestra.", k: "Teclas 1–5",
  fondo(g) { noche(g, "#2f2450"); suelo(g, 276, "#3f6a4a"); raya(g, 30, 300, 40, 96, 13, H.raiz, 7); raya(g, 450, 300, 440, 96, 13, H.raiz, 7); g.beginPath(); g.moveTo(34, 104); g.quadraticCurveTo(240, 156, 446, 104); trazo(g, 8); g.beginPath(); g.moveTo(34, 104); g.quadraticCurveTo(240, 156, 446, 104); trazo(g, 4, "#c98a5f"); },
  crea(M) {
    const Q = [0, 1, 2, 3, 4].map(() => Math.random() < 0.5); if (Q.every(Boolean) || !Q.some(Boolean)) Q[2] = !Q[2];
    const mal = M.baraja([0, 1, 2, 3, 4]).slice(0, 3), E = Q.map((v, i) => (mal.includes(i) ? !v : v)), b = [0, 0, 0, 0, 0], X = i => 84 + i * 78, Y = i => 104 + 26 * (1 - ((i - 2) / 2.7) ** 2);
    const cambia = i => { if (i < 0 || i > 4) return; E[i] = !E[i]; b[i] = 1; M.son(E[i] ? "capta" : "clic", 2 + i); if (E[i]) M.chispas(X(i), Y(i) + 60, 5, ["#ffe27a", "#fff7b0"]); if (E.every((v, j) => v === Q[j])) M.exito(); };
    return {
      guia() { const i = E.findIndex((v, j) => v !== Q[j]); return i < 0 ? null : { x: X(i), y: Y(i) + 60, clic: true }; },
      toca(x, y) { if (y > 90) cambia([0, 1, 2, 3, 4].findIndex(i => Math.abs(x - X(i)) < 39)); }, numero: cambia,
      paso(dt) { for (let i = 0; i < 5; i++) b[i] = Math.max(0, b[i] - dt * 2.4); },
      pinta(g, t) {
        pieza(g, caja(126, 8, 228, 66, 14), { c: "#fff4dc", sombra: "#e3c9a2", dy: 6, w: 4 }); Q.forEach((v, i) => linterna(g, 160 + i * 40, 26, 0.92, v, t, "#ff8a6a"));
        E.forEach((v, i) => { const a = Math.sin(t / 700 + i) * 0.05 + Math.sin(b[i] * 14) * b[i] * 0.4, x = X(i), y = Y(i); g.save(); g.translate(x, y); g.rotate(a); raya(g, 0, 0, 0, 26, 3, "#e8c790", 4); linterna(g, 0, 32, 1.75, v, t, ["#ff8a6a", "#ffd24f", "#5fc8ff", "#c58bff", "#a5e05e"][i]); raya(g, 0, 90, 0, 112 + b[i] * 12, 2.6, "#e8c790", 4); ovalo(g, 0, 118 + b[i] * 12, 7, 7, 1, 0.04, 9); llena(g, "#ff6a5f", 3); g.restore(); rotulo(g, String(i + 1), x + 24, y + 104, 14); });
      }
    };
  }
};

/* e15: revienta las vainas de menos a más porotos. */
const vainas = {
  n: "Reventar las vainas", d: "Tócalas en orden: de la que tiene menos porotos a la que tiene más.", k: "Flechas y Espacio",
  fondo(g) { tierra(g, "#5f8f56", 18); for (const [x0, y0, x1, y1] of [[-10, 70, 490, 46], [-10, 200, 490, 176]]) { const l = () => { g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(160, y0 - 46, 300, y1 + 56, x1, y1); }; l(); trazo(g, 15); l(); trazo(g, 8, "#4f8a3a"); for (let i = 0; i < 7; i++) hoja(g, 24 + i * 76, lerp(y0, y1, i / 7) - (i % 2 ? -8 : 10), 27, i % 2 ? 0.8 : -1.1, H.pasto, i); } },
  crea(M) {
    const N = M.baraja([1, 2, 3, 4, 5]), P = N.map((n, i) => ({ n, x: [90, 240, 390, 165, 315][i] + M.az(-12, 12), y: (i < 3 ? 106 : 232) + M.az(-6, 6), f: 0, a: M.az(-0.25, 0.25), c: ["#a5e05e", "#ffd24f", "#ff9f6a", "#ff8fb8", "#9fd8ff"][i] })); let van = 0; const bolas = [];
    return {
      guia() { const q = P.find(v => v.n === van + 1); return q && { x: q.x, y: q.y, clic: true }; },
      toca(x, y) {
        const q = P.find(v => !v.f && Math.abs(x - v.x) < 66 && Math.abs(y - v.y) < 36); if (!q) return;
        if (q.n !== van + 1) { q.mal = 1; M.fallo(q.n > van + 1 ? "Hay una con menos porotos." : "Esa no."); return; }
        q.f = 0.001; van++; M.son("revienta"); M.chispas(q.x, q.y, 12, [q.c, "#fff4dc", "#ffd84f"], 220); for (let i = 0; i < q.n; i++) bolas.push({ x: q.x + (i - (q.n - 1) / 2) * 20, y: q.y, vx: M.az(-130, 130), vy: M.az(-300, -180), t: 0 }); if (van === 5) M.exito();
      },
      paso(dt) { for (const q of P) { if (q.f) q.f = Math.min(1, q.f + dt * 3); q.mal = Math.max(0, (q.mal || 0) - dt * 2.4); } },
      pinta(g, t) {
        for (const q of P) {
          const L2 = 56, s = q.f ? 0 : Math.sin(t / 34 + q.n) * (q.n === van + 1 ? 1.4 : 0.6), ab = rebota(q.f);
          raya(g, q.x, q.y - 26, q.x + 5, q.y - 56, 5, "#4f8a3a", 5);
          en(g, q.x + s, q.y, 1 + (q.mal || 0) * 0.08, h => {
            if (q.f) { for (const e of [-1, 1]) { h.save(); h.translate(0, e * 16 * ab); h.rotate(e * 0.12 * ab); pieza(h, gg => { gg.beginPath(); gg.moveTo(-L2, 0); gg.quadraticCurveTo(0, e * 40, L2, 0); gg.quadraticCurveTo(0, e * 10, -L2, 0); }, { c: tono(q.c, -0.1), sombra: tono(q.c, -0.34), dy: 4, w: 3.4 }); h.restore(); } return; }
            pieza(h, gg => { gg.beginPath(); gg.moveTo(-L2 - 8, -4); gg.quadraticCurveTo(-30, -34, 4, -27); gg.quadraticCurveTo(44, -24, L2 + 6, 2); gg.quadraticCurveTo(36, 30, 0, 27); gg.quadraticCurveTo(-38, 24, -L2 - 8, -4); }, { c: q.c, sombra: tono(q.c, -0.26), dx: 6, dy: 8, w: 4, luz: gg => { gg.beginPath(); gg.moveTo(-36, -14); gg.quadraticCurveTo(-14, -22, 12, -19); trazo(gg, 4.4, "rgba(255,255,255,.65)"); } });
            for (let i = 0; i < q.n; i++) { const X = (i - (q.n - 1) / 2) * 20; ovalo(h, X, 2, 9, 9.6, i, 0.04, 11); llena(h, tono(q.c, -0.4), 2.8); ovalo(h, X - 1, 1, 6, 6.4, i, 0.05, 9); h.fillStyle = tono(q.c, 0.25); h.fill(); }
          }, q.a);
        }
        for (const b of bolas) { b.t += 1 / 60; const x = b.x + b.vx * b.t, y = b.y + b.vy * b.t + 620 * b.t * b.t; if (y < 330) { ovalo(g, x, y, 9, 9, 1, 0.03, 10); llena(g, "#d6ff8a", 3); } }
        for (let i = 0; i < 5; i++) { ovalo(g, 188 + i * 26, 20, 9, 9, i, 0.04, 10); llena(g, i < van ? "#d6ff8a" : "#2a1736", 3); }
      }
    };
  }
};

/* e16: cose el saco siguiendo los puntos. */
const coser = {
  n: "Remendar el saco", d: "Mantén apretado y pasa la aguja por los puntos, en orden.", k: "Mantén Espacio y flechas", sinMano: true,
  fondo(g) { mesa(g, "#8a5238", 14); pieza(g, gg => poli(gg, [[54, 40], [150, 22], [330, 24], [430, 44], [452, 150], [434, 268], [240, 288], [48, 270], [30, 150]], 4, 1.4), { c: "#e6bd83", sombra: "#bd8f58", dx: 12, dy: 10, w: 5, dentro: q => { q.globalAlpha = 0.35; q.beginPath(); for (let i = 0; i < 40; i++) { q.moveTo(i * 13, 0); q.lineTo(i * 13 - 20, 300); if (i < 24) { q.moveTo(0, i * 13); q.lineTo(480, i * 13 + 8); } } trazo(q, 1.3, "#a5763f"); q.globalAlpha = 1; } }); },
  crea(M) {
    const P = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ x: 82 + i * 45, y: 152 + (i % 2 ? 46 : -46) + M.az(-6, 6) })); let van = 0, cie = 0;
    const mira = () => { if (!M.p.on) return; while (van < 8 && lejos(M.p.x, M.p.y, P[van]) < 27) { van++; M.son("clic"); M.chispas(P[van - 1].x, P[van - 1].y, 4, ["#ff6a8f", "#fff4dc"], 90); if (van === 8) { M.son("cosecha"); M.exito(); } } };
    return {
      guia: () => (van < 8 ? { x: P[van].x, y: P[van].y, on: true } : null),
      toca: mira, mueve: mira, paso(dt) { mira(); cie += (van / 8 - cie) * dt * 8; },
      pinta(g, t) {
        const ab = 30 * (1 - cie) + 3; pieza(g, gg => { gg.beginPath(); gg.moveTo(62, 152); for (let i = 1; i < 12; i++) gg.lineTo(62 + i * 30, 152 - ab * Math.sin(i / 12 * Math.PI) * (i % 2 ? 1 : 0.72)); gg.lineTo(422, 152); for (let i = 11; i > 0; i--) gg.lineTo(62 + i * 30, 152 + ab * Math.sin(i / 12 * Math.PI) * (i % 2 ? 0.78 : 1)); gg.closePath(); }, { c: "#5a2f3a", w: 4, dentro: gg => { for (let i = 0; i < 16; i++) { ovalo(gg, 90 + i * 21, 156 + (i % 3 - 1) * 9, 9, 7, i, 0.08, 8); llena(gg, i % 2 ? "#ffcf5a" : "#d9773f", 2); } } });
        const l = () => { g.beginPath(); g.moveTo(40, 96); for (let i = 0; i < van; i++) g.lineTo(P[i].x, P[i].y * (1 - cie * 0.16) + 152 * cie * 0.16); if (van < 8) { const u = van ? P[van - 1] : { x: 40, y: 96 }; g.quadraticCurveTo((u.x + M.p.x) / 2, (u.y + M.p.y) / 2 + 24, M.p.x, M.p.y); } }; l(); trazo(g, 9); l(); trazo(g, 5, "#ff5f7e");
        P.forEach((q, i) => { const y = q.y * (1 - cie * 0.16) + 152 * cie * 0.16, s = i === van ? 1 + 0.16 * Math.sin(t / 110) : 1; if (i === van) { ovalo(g, q.x, y, 23 * s, 23 * s, i, 0.03, 13); g.fillStyle = "rgba(255,226,122,.5)"; g.fill(); } ovalo(g, q.x, y, 13 * s, 13 * s, i, 0.04, 11); llena(g, i < van ? "#ff8fa6" : "#fff4dc", 3.4); if (i >= van) { g.fillStyle = TINTA; g.font = `800 15px ${TP_LETRA}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(i + 1, q.x, y + 1); } });
        if (van < 8) en(g, M.p.x, M.p.y, M.p.on ? 0.94 : 1, q => { q.rotate(0.7); cordon(q, () => { q.beginPath(); q.moveTo(0, 0); q.lineTo(0, 74); }, 6, "#e8edf2", 5); ovalo(q, 0, 66, 2, 7, 1, 0.02, 8); trazo(q, 2.4); q.beginPath(); q.moveTo(-1.4, 10); q.lineTo(-1.4, 44); trazo(q, 1.8, "#fff"); });
      }
    };
  }
};

/* e17: el molino, de lado a lado. */
const moler = {
  n: "Moler cáscaras", d: "Mueve la palanca de lado a lado hasta llenar el pote.", k: "◀ ▶ alternando", boton: true,
  fondo(g) { mesa(g, "#a5673f", 17); },
  crea(M) {
    let lado = 0, a = 0, van = 0, gira = 0; const META = 12, P = [];
    const empuja = s => { if (s === lado) return; lado = s; van++; M.son("madera"); for (let i = 0; i < 6; i++) P.push({ x: M.az(-22, 22), y: M.az(0, 14), v: M.az(60, 130), t: 0 }); if (van >= META) M.exito(); };
    return {
      guia: () => ({ flecha: lado > 0 ? "izq" : "der" }),
      mueve(x) { if (M.p.on) { if (x < 196) empuja(-1); else if (x > 284) empuja(1); } }, toca(x) { empuja(x < 240 ? -1 : 1); if (M.eje.ok) empuja(-lado); }, flecha(e) { if (e === "izq") empuja(-1); if (e === "der") empuja(1); },
      paso(dt) { const m = M.p.on && !M.eje.ok ? lim((M.p.x - 240) / 110, -1, 1) : lado; const b = a; a += (m - a) * Math.min(1, dt * 16); gira += (a - b) * 2; for (let i = P.length - 1; i >= 0; i--) { P[i].t += dt; P[i].v += 500 * dt; P[i].y += P[i].v * dt; if (P[i].y > 74) P.splice(i, 1); } },
      pinta(g, t) {
        const k = lim(van / META), tr = Math.sin(t / 30) * Math.min(1, Math.abs(a - lado) * 2) * 2;
        en(g, 240 + tr, 0, 1, q => {
          q.save(); q.translate(0, 112); q.rotate(a * 0.62); raya(q, 0, 0, 0, -78, 14, H.maderaCla, 7); ovalo(q, 0, -84, 21, 21, 1, 0.03, 13); llena(q, "#ff6a5f", 4.4); q.beginPath(); q.arc(-7, -91, 5, 0, TAU); q.fillStyle = "rgba(255,255,255,.7)"; q.fill(); q.restore();
          pieza(q, gg => poli(gg, [[-112, 66], [112, 66], [62, 144], [-62, 144]], 1, 0.7), { c: "#a9a4bb", sombra: "#7f7a99", dx: 16, w: 5 }); for (let i = 0; i < 11 - van * 0.7; i++) en(q, -84 + i * 17, 62 - (i % 3) * 6, 1.4, h => bellota(h, 0, 0, 8, i), azarMano(i, 1) * 5 + gira * (i % 2 ? 0.3 : -0.3)); q.beginPath(); q.moveTo(-112, 66); q.lineTo(112, 66); trazo(q, 5);
          pieza(q, caja(-76, 142, 152, 38, 14), { c: "#c3cfe0", sombra: "#8fa0ba", dx: 8, dy: 8, w: 5, dentro: gg => { gg.beginPath(); for (let i = -8; i < 9; i++) { const x = i * 20 + (gira * 26 % 20); gg.moveTo(x, 140); gg.lineTo(x - 9, 184); } trazo(gg, 4, "#8fa0ba"); } });
          ojos(q, 0, 106, 17, 11, t, 2, a * 5); q.beginPath(); q.moveTo(-12, 128); q.quadraticCurveTo(0, 138, 12, 128); trazo(q, 4);
        });
        for (const p of P) { ovalo(g, 240 + p.x, 184 + p.y, 3.4, 3, 1, 0.1, 7); llena(g, "#e6bd83", 1.6); }
        const fr = gg => poli(gg, [[184, 206], [174, 222], [178, 284], [190, 292], [290, 292], [302, 284], [306, 222], [296, 206]], 1, 0.4); pieza(g, fr, { c: "#d8f1f2", w: 0, dentro: gg => { const y = 292 - k * 74; gg.fillStyle = "#e6bd83"; gg.beginPath(); gg.moveTo(160, 300); gg.lineTo(160, y + 6); gg.quadraticCurveTo(240, y - 16, 320, y + 6); gg.lineTo(320, 300); gg.fill(); trazo(gg, 3, "#b98a4f"); } }); fr(g); trazo(g, 4.6); g.beginPath(); g.moveTo(188, 226); g.lineTo(188, 268); trazo(g, 5, "rgba(255,255,255,.85)");
        for (const e of [-1, 1]) { const on = lado !== e && !M.acabada; en(g, 240 + e * 176, 150, on ? 1 + 0.08 * Math.sin(t / 110) : 0.86, q => { q.scale(e, 1); pieza(q, gg => { gg.beginPath(); gg.moveTo(-26, -15); gg.lineTo(4, -15); gg.lineTo(4, -33); gg.lineTo(38, 0); gg.lineTo(4, 33); gg.lineTo(4, 15); gg.lineTo(-26, 15); gg.closePath(); }, { c: on ? "#ffd84f" : "#b98a5a", sombra: on ? "#e0a03a" : "#94683f", dy: 6, w: 4.4 }); }); }
      }
    };
  }
};

/* e18: desenreda el nudo. */
const cruza = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)); return a !== c && a !== d && b !== c && b !== d && o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b); };
const desenredar = {
  n: "Desenredar raíces", d: "Mueve los bulbos hasta que ninguna raíz se cruce.",
  fondo(g) { tierra(g, "#6d4a7a", 23); },
  crea(M) {
    const C = ["#ff8f6a", "#a5e05e", "#7fb8ff", "#ffd24f", "#ff8fc8"], U = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2]]; let N = [];
    const nudos = () => { let n = 0; for (let i = 0; i < U.length; i++) for (let j = i + 1; j < U.length; j++) if (cruza(N[U[i][0]], N[U[i][1]], N[U[j][0]], N[U[j][1]])) n++; return n; };
    for (let k = 0; k < 60; k++) { const o = M.baraja([0, 1, 2, 3, 4]); N = o.map((v, i) => ({ i, x: 240 + Math.cos(v / 5 * TAU - 1.57) * 158, y: 154 + Math.sin(v / 5 * TAU - 1.57) * 104 })); if (nudos() >= 2 && nudos() <= 3) break; }
    let ult = nudos();
    const G = agarra(N, 46, q => { q.x = lim(q.x, 32, 448); q.y = lim(q.y, 36, 266); const n = nudos(); if (n < ult) M.son("capta", 3); else M.son("pone"); ult = n; if (!n) M.exito(); else M.dice(n === 1 ? "Queda un cruce." : "Quedan " + n + " cruces."); }, () => M.son("clic"));
    return {
      guia() { const meta = q => ({ x: 240 + Math.cos(q.i / 5 * TAU) * 150, y: 154 + Math.sin(q.i / 5 * TAU) * 100 }), q = N.find(v => v.tomada) || N.find(v => { const m = meta(v); return lejos(m.x, m.y, v) > 14; }); return q && (q.tomada ? meta(q) : { x: q.x, y: q.y, on: true }); },
      ...G,
      pinta(g, t) {
        const X = new Set(); for (let i = 0; i < U.length; i++) for (let j = 0; j < U.length; j++) if (i !== j && cruza(N[U[i][0]], N[U[i][1]], N[U[j][0]], N[U[j][1]])) X.add(i);
        U.forEach(([a, b], i) => { const p = N[a], q = N[b], mal = X.has(i), v = Math.sin(t / (mal ? 90 : 500) + i) * (mal ? 6 : 3), nx = -(q.y - p.y), ny = q.x - p.x, d = Math.hypot(nx, ny) || 1, l = () => { g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo((p.x + q.x) / 2 + nx / d * v, (p.y + q.y) / 2 + ny / d * v, q.x, q.y); }; l(); trazo(g, 17); l(); trazo(g, 10.4, mal ? "#d9605f" : "#8ed04e"); g.save(); g.translate(-1, -2.4); l(); trazo(g, 2.8, "rgba(255,255,255,.5)"); g.restore(); });
        for (const q of [...N].sort((a, b) => (a.tomada ? 1 : 0) - (b.tomada ? 1 : 0))) en(g, q.x, q.y + (q.tomada ? -5 : 0), q.tomada ? 1.14 : 1, h => { for (const e of [-1, 0, 1]) hoja(h, e * 4, -22, 22, -1.57 + e * 0.6, H.pasto, 1); pieza(h, gg => poli(gg, [[-26, -8], [-16, -24], [0, -27], [16, -24], [26, -8], [22, 13], [0, 31], [-22, 13]], 1, 0.4), { c: C[q.i], sombra: tono(C[q.i], -0.28), dx: 6, dy: 5, w: 4 }); ojos(h, 0, -4, 8.6, 6.4, t, q.i); h.beginPath(); if (X.size) { h.moveTo(-6, 12); h.quadraticCurveTo(0, 7, 6, 12); } else { h.moveTo(-6, 9); h.quadraticCurveTo(0, 15, 6, 9); } trazo(h, 2.8); });
      }
    };
  }
};

/* e19 y la radio: empareja el zumbido. */
const zumbido = {
  n: "Afinar el zumbido", d: "Mueve la perilla hasta que las dos ondas calcen, y espera.", k: "◀ ▶", boton: true,
  fondo(g) { mesa(g, "#7a5a9a", 20); pieza(g, caja(30, 26, 330, 180, 22), { c: "#c96f4a", sombra: "#8f4540", dx: 8, dy: 9, w: 5 }); pieza(g, caja(48, 44, 294, 144, 14), { c: "#1d2b4a", w: 4.4 }); g.save(); caja(48, 44, 294, 144, 14)(g); g.clip(); g.beginPath(); for (let i = 1; i < 10; i++) { g.moveTo(48 + i * 30, 44); g.lineTo(48 + i * 30, 188); if (i < 5) { g.moveTo(48, 44 + i * 29); g.lineTo(342, 44 + i * 29); } } trazo(g, 1.6, "rgba(127,220,255,.2)"); g.restore(); pieza(g, caja(40, 232, 400, 28, 14), { c: "#4a2740", w: 4.4 }); },
  crea(M) {
    const F = M.az(0.18, 0.82); let f = F > 0.5 ? M.az(0, 0.2) : M.az(0.8, 1), v = 0, ok = 0, sono = 0;
    return {
      guia: () => ({ x: 60 + F * 360, y: 246, on: true }),
      mueve(x) { if (M.p.on) f = lim((x - 60) / 360); }, toca(x, y) { if (y > 205 && !M.eje.ok) f = lim((x - 60) / 360); },
      paso(dt) {
        const e = (M.eje.der ? 1 : 0) - (M.eje.izq ? 1 : 0); v = e ? lim(v + e * dt * 1.6, -0.6, 0.6) : 0; f = lim(f + v * dt); const c = Math.abs(f - F) < 0.04;
        if ((sono -= dt) < 0 && (e || M.p.on)) { M.son("bola", f); sono = 0.12; } ok = c ? ok + dt : 0; if (c) M.dice("¡Ahí! Quieto…"); else M.dice(Math.abs(f - F) < 0.14 ? "Casi, casi…" : "Busca la misma onda."); if (ok > 0.65) M.exito();
      },
      pinta(g, t) {
        const onda = (q, w, col, des) => { g.beginPath(); for (let x = 48; x <= 342; x += 3) g.lineTo(x, 116 + Math.sin((x - 195) * (0.03 + q * 0.13) + des) * 44 * Math.sin((x - 48) / 294 * Math.PI)); trazo(g, w, col); }, c = Math.abs(f - F) < 0.04, des = t / 260;
        g.save(); caja(48, 44, 294, 144, 14)(g); g.clip(); g.setLineDash([9, 9]); onda(F, 8, "rgba(255,226,122,.85)", des); g.setLineDash([]); onda(f, 12, c ? "rgba(125,255,176,.35)" : "rgba(127,220,255,.25)", des); onda(f, 4.6, c ? "#7dffb0" : "#7fdcff", des); g.restore();
        en(g, 418, 118 + Math.sin(t / 160) * 4, 1, q => { const al = Math.sin(t / (46 - f * 30)) * 0.5; q.fillStyle = "rgba(226,248,255,.82)"; for (const e of [-1, 1]) { q.save(); q.translate(e * 16, -20); q.rotate(e * (0.8 + al)); ovalo(q, 0, -24, 12, 26, 1, 0.03, 12); q.fill(); trazo(q, 3.4); q.restore(); } pieza(q, gg => ovalo(gg, 0, 12, 32, 34, 1, 0.03, 15), { c: "#ffd24f", sombra: "#e0a03a", dx: 6, dy: 7, w: 4.4, dentro: gg => { gg.fillStyle = "#4a2740"; for (const Y of [16, 32]) { gg.beginPath(); gg.moveTo(-40, Y); gg.quadraticCurveTo(0, Y + 9, 40, Y); gg.lineTo(40, Y + 8); gg.quadraticCurveTo(0, Y + 17, -40, Y + 8); gg.fill(); } } }); ojos(q, 0, -6, 11, 8.6, c ? 300 : t, 1); q.beginPath(); if (c) { q.moveTo(-7, 7); q.quadraticCurveTo(0, 16, 7, 7); q.closePath(); llena(q, "#ff6a7a", 2.4); } else { q.moveTo(-5, 10); q.lineTo(5, 10); trazo(q, 3); } });
        const x = 60 + f * 360; g.beginPath(); for (let i = 0; i < 13; i++) { g.moveTo(60 + i * 30, 240); g.lineTo(60 + i * 30, 252); } trazo(g, 2.6, "#8a5a7a"); en(g, x, 246, 1, q => { q.rotate(f * 5); pieza(q, gg => { gg.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, r = i % 2 ? 29 : 25; gg.lineTo(Math.cos(a) * r, Math.sin(a) * r); } gg.closePath(); }, { c: "#ff6a5f", sombra: "#c9404f", dx: 5, dy: 5, w: 4.4 }); raya(q, 0, -4, 0, -19, 5, "#fff4dc", 3); });
        if (ok > 0) { g.beginPath(); g.arc(x, 246, 36, -1.57, -1.57 + TAU * lim(ok / 0.65)); trazo(g, 7, "#a5e05e"); }
      }
    };
  }
};

/* e20: empuja la nuez cuesta arriba. */
const carrito = {
  n: "Subir la nuez", d: "Toca muchas veces para empujar. Si paras, la nuez rueda de vuelta.", k: "Espacio o ▶, muchas veces", boton: true,
  fondo(g) { noche(g, "#6a3f6e"); g.fillStyle = "rgba(255,226,122,.16)"; ovalo(g, 410, 60, 110, 76, 1, 0.05, 14); g.fill(); pieza(g, gg => { gg.beginPath(); gg.moveTo(-10, 310); gg.lineTo(-10, 262); gg.lineTo(70, 258); gg.lineTo(370, 134); gg.lineTo(490, 130); gg.lineTo(490, 310); gg.closePath(); }, { c: "#a0633f", sombra: "#6f4038", dy: -20, w: 5 }); for (let i = 0; i < 12; i++) mata(g, 80 + i * 26, 254 - i * 10.7, 12, H.pasto2, H.pasto, i); for (let i = 0; i < 9; i++) pieza(g, gg => ovalo(gg, 60 + i * 50, 286 - i * 9, 9, 6, i, 0.1, 9), { c: "#cdbfae", sombra: "#9d8b88", dy: 2, w: 2.6 }); },
  crea(M) {
    let x = 0, v = 0, emp = 0, a = 0, pasos = 0; const empuja = () => { v = Math.min(1.1, v + 0.3); emp = 1; pasos++; M.son(pasos % 2 ? "madera" : "clic"); };
    return {
      guia: () => ({ clic: true }),
      toca: empuja, flecha(e) { if (e === "der" || e === "sube") empuja(); },
      paso(dt) { v += (-0.42 - v * 1.6) * dt; const y = x; x = Math.max(0, x + v * dt * 0.62); if (!x) v = Math.max(0, v); a += (x - y) * 17; emp = Math.max(0, emp - dt * 5); if (x >= 1) { M.son("aterriza"); M.exito(); } M.dice(x > 0.75 ? "¡Ya casi!" : v < 0 && x > 0.1 ? "¡Se está devolviendo!" : "¡Empuja!"); },
      pinta(g, t) {
        const k = lim(x), X = lerp(96, 384, k), Y = 252 - k * 124 + (k > 0.96 ? 2 : 0), an = k > 0.96 ? 0 : -0.39, m = lim(v, 0, 1);
        en(g, 436, 126, 1, q => { raya(q, 0, 0, 0, -56, 7, H.maderaCla, 5); q.beginPath(); q.moveTo(2, -56); q.quadraticCurveTo(24, -64 + Math.sin(t / 160) * 5, 40, -48 + Math.sin(t / 160 + 1) * 5); q.lineTo(2, -30); q.closePath(); llena(q, "#ff6a5f", 4); });
        en(g, X, Y, 1, q => {
          q.save(); q.translate(12, -38); q.rotate(a); pieza(q, gg => ovalo(gg, 0, 0, 38, 37, 3, 0.04, 16), { c: "#d9964f", sombra: "#a5673a", w: 4.6, dentro: gg => { gg.beginPath(); for (let i = 0; i < 5; i++) { const b = i / 5 * TAU; gg.moveTo(0, 0); gg.quadraticCurveTo(Math.cos(b + 0.7) * 22, Math.sin(b + 0.7) * 22, Math.cos(b) * 38, Math.sin(b) * 38); } trazo(gg, 3.4, "#935a38"); } }); q.restore();
          const s = Math.sin(pasos * 1.57 + emp * 2), B = -34 - emp * -5; for (const e of [-1, 1]) raya(q, B + e * 8, -12, B + e * 8 + s * e * 7, 0, 5, TINTA, 2); raya(q, B + 10, -28, B + 27, -40, 6, "#5fc8a0", 4); en(q, B, -27, 1 - emp * 0.06, h => { pieza(h, gg => ovalo(gg, 0, 0, 23, 21, 1, 0.03, 13), { c: "#5fc8a0", sombra: "#3a9276", dx: -4, dy: 5, w: 4, dentro: gg => { gg.beginPath(); gg.moveTo(-6, -24); gg.quadraticCurveTo(-13, 0, -6, 24); trazo(gg, 3, "#2f7a62"); } }); ojos(h, 7, -5, 6.6, 5.4, t, 2, 2); h.beginPath(); h.moveTo(4, 8); h.lineTo(14, 7 - m * 3); trazo(h, 3); if (v > 0.2) for (let i = 0; i < 2; i++) { const f = (t / 420 + i / 2) % 1; h.globalAlpha = 1 - f; h.beginPath(); h.moveTo(-14 - f * 18, -22 - f * 8 + i * 9); h.quadraticCurveTo(-10 - f * 18, -16 - f * 8 + i * 9, -14 - f * 18, -13 - f * 8 + i * 9); trazo(h, 4, "#9fe6ff"); h.globalAlpha = 1; } });
        }, an);
        avance(g, k, 60, 16, 250, "#ffd84f");
      }
    };
  }
};

/* e21 y los derrumbes: a picotazos con la tierra. */
const cavar = {
  n: "Cavar el túnel", d: "Rompe toda la tierra: toca o arrastra por encima.", k: "Mantén Espacio y flechas",
  fondo(g) { tierra(g, "#7a4a4a", 27); pieza(g, caja(46, 30, 388, 246, 40), { c: "#2b1430", w: 5 }); g.fillStyle = "#45224a"; ovalo(g, 240, 170, 150, 86, 1, 0.05, 14); g.fill(); for (let i = 0; i < 5; i++) en(g, 110 + i * 66, 96 + (i % 2) * 104, 2, q => { const c = ["#ff7fb6", "#7fe0d0", "#ffd45e", "#9a8cff", "#a5e05e"][i]; pieza(q, gg => { gg.beginPath(); gg.moveTo(-9, -3); gg.lineTo(-4, -10); gg.lineTo(5, -10); gg.lineTo(10, -3); gg.lineTo(0, 10); gg.closePath(); }, { c, sombra: tono(c, -0.3), dx: 4, w: 2 }); }); },
  crea(M) {
    const B = []; for (let i = 0; i < 12; i++) B.push({ x: 104 + (i % 4) * 91, y: 74 + Math.floor(i / 4) * 80, v: 1 + (Math.random() < 0.42 ? 1 : 0), s: i, z: 0 }); B.forEach(b => { b.m = b.v; }); let ult = -1, golpe = 0;
    const da = (x, y, nuevo) => { const i = B.findIndex(b => b.v && Math.abs(x - b.x) < 47 && Math.abs(y - b.y) < 41); if (i < 0) { ult = -1; return; } if (i === ult && !nuevo) return; ult = i; const b = B[i]; b.v--; b.z = 1; golpe = 1; M.son(b.v ? "golpe" : "estalla"); M.chispas(b.x, b.y, b.v ? 5 : 11, ["#c48a5c", "#8a5236", "#e6bd83"], b.v ? 110 : 190); if (B.every(q => !q.v)) M.exito(); };
    return {
      guia() { const b = B.find(v => v.v); return b && { x: b.x, y: b.y, clic: true }; },
      toca(x, y) { da(x, y, true); }, mueve(x, y) { if (M.p.on) da(x, y, false); },
      paso(dt) { for (const b of B) b.z = Math.max(0, b.z - dt * 5); golpe = Math.max(0, golpe - dt * 6); },
      pinta(g, t) {
        for (const e of [-1, 1]) if (t % 3400 > 160) { g.fillStyle = "#ffe89a"; g.beginPath(); g.ellipse(240 + e * 17, 160, 7, 10, 0, 0, TAU); g.fill(); g.fillStyle = TINTA; g.beginPath(); g.arc(240 + e * 17 + Math.sin(t / 700) * 3, 161, 4, 0, TAU); g.fill(); }
        for (const b of B) { if (!b.v) continue; const z = 1 - b.z * 0.09; en(g, b.x + Math.sin(b.z * 20) * b.z * 3, b.y, z, q => { const c = b.m > 1 ? "#a9a0b0" : ["#b8703f", "#a9633a", "#c47e4a"][b.s % 3]; pieza(q, gg => poli(gg, [[-46, -34], [-10, -42], [40, -37], [48, 2], [43, 36], [4, 43], [-41, 37], [-49, 0]], b.s, 2), { c, sombra: tono(c, -0.28), dx: 8, dy: 9, w: 4.4, dentro: gg => { gg.fillStyle = tono(c, 0.24); for (let i = 0; i < 4; i++) { ovalo(gg, -30 + azarMano(b.s, i) * 58, -26 + azarMano(b.s, i, 2) * 46, 7, 4.4, i, 0.12, 8); gg.fill(); } } }); if (b.v < b.m) { q.beginPath(); q.moveTo(-26, -24); q.lineTo(-6, -7); q.lineTo(-14, 10); q.lineTo(8, 26); q.moveTo(-6, -7); q.lineTo(20, -18); q.moveTo(-4, 12); q.lineTo(28, 10); trazo(q, 4.4); } }); }
        if (M.p.dentro) en(g, M.p.x + 8, M.p.y - 6, 1, q => { q.rotate(0.5 - golpe * 0.8); raya(q, 4, 4, 46, 52, 10, H.maderaCla, 6); q.save(); q.rotate(-0.75); pieza(q, gg => { gg.beginPath(); gg.moveTo(-17, 8); gg.quadraticCurveTo(-20, -18, 0, -32); gg.quadraticCurveTo(20, -18, 17, 8); gg.closePath(); }, { c: "#dfe6f2", sombra: "#9fb0c8", dx: 5, w: 4 }); q.restore(); });
      }
    };
  }, sinMano: true
};

/* Los paneles del frasco grande: sostener hasta que la luz llegue arriba. */
const mantener = {
  n: "Bombear la luz", d: "Mantén apretado hasta que la luz llegue al frasco. Si sueltas, se devuelve.", k: "Mantén Espacio", boton: true,
  fondo(g) { noche(g, "#3a2a66"); suelo(g, 258, "#4f7a4a"); },
  crea(M) {
    let k = 0, ap = 0; const DURA = 2.6;
    return {
      guia: () => ({ on: true }),
      toca() { M.son("clic"); }, suelta() { if (!M.acabada && k > 0.05) M.dice("¡No sueltes!"); },
      paso(dt) { ap += ((M.p.on ? 1 : 0) - ap) * Math.min(1, dt * 16); const b = Math.floor(k * 5); k = lim(M.p.on ? k + dt / DURA : k - dt * 2.4); if (Math.floor(k * 5) > b) M.son("capta", b + 1); if (k >= 1) M.exito(); },
      pinta(g, t) {
        const P = [[120, 210], [120, 130], [180, 96], [240, 150], [300, 206], [356, 176], [356, 128]], l = () => { g.beginPath(); g.moveTo(...P[0]); g.bezierCurveTo(112, 70, 206, 62, 236, 146); g.bezierCurveTo(262, 226, 340, 236, 356, 132); }; l(); trazo(g, 31); l(); trazo(g, 22, H.raiz); g.save(); g.setLineDash([540 * k, 2000]); l(); trazo(g, 13, "#ffb93e"); l(); trazo(g, 6, "#fff2b0"); g.restore(); if (k > 0) { g.save(); g.setLineDash([12, 40]); g.lineDashOffset = -t / 5; g.globalAlpha = 0.8; g.beginPath(); g.restore(); }
        if (k > 0.05) { g.fillStyle = `rgba(255,232,120,${0.1 + k * 0.22})`; for (const r of [88, 62]) { ovalo(g, 372, 92, r * (0.7 + k * 0.4) + Math.sin(t / 120) * 3, r * (0.7 + k * 0.4), 1, 0.05, 13); g.fill(); } }
        const fr = q => poli(q, [[336, 38], [322, 56], [322, 126], [332, 138], [412, 138], [422, 126], [422, 56], [408, 38]], 1, 0.4); pieza(g, fr, { c: k > 0.6 ? "#fff0b0" : "#8fa8c8", w: 0 }); for (let i = 0; i < 2 + Math.floor(k * 6); i++) luciernaga(g, 372 + Math.sin(t / (400 - k * 160) + i * 2) * 32, 90 + Math.cos(t / (360 - k * 140) + i * 1.7) * 30, t, i, 3 + k * 3); fr(g); trazo(g, 5); g.beginPath(); g.moveTo(336, 62); g.lineTo(336, 108); trazo(g, 5.4, "rgba(255,255,255,.8)"); pieza(g, caja(326, 22, 92, 18, 7), { c: "#ff8a6a", sombra: "#cf5560", dy: 6, w: 4.4 });
        en(g, 120, 262, 1, q => { pieza(q, caja(-58, -46, 116, 50, 14), { c: "#a9a4bb", sombra: "#7f7a99", dx: 8, dy: 8, w: 5 }); q.translate(0, -46 + ap * 17); pieza(q, caja(-14, -26, 28, 34, 5), { c: "#c3cfe0", w: 4.4 }); q.translate(0, -26); q.scale(1 + ap * 0.08, 1 - ap * 0.12); pieza(q, gg => poli(gg, [[-54, 4], [-44, -26], [-14, -42], [14, -42], [44, -26], [54, 4], [0, 14]], 1, 0.6), { c: "#ff6a5f", sombra: "#c9404f", dx: 9, dy: 8, w: 5, dentro: gg => { gg.fillStyle = "#fff4dc"; for (const [a, b, r] of [[-26, -18, 8], [6, -30, 7], [34, -10, 6]]) { gg.beginPath(); gg.arc(a, b, r, 0, TAU); gg.fill(); } } }); ojos(q, 0, -8, 13, 8.6, ap > 0.5 ? 60 : t, 1); });
        if (!M.p.on && !M.acabada) en(g, 120, 128 + Math.abs(Math.sin(t / 220)) * -10, 1, q => { q.beginPath(); q.moveTo(-13, -26); q.lineTo(13, -26); q.lineTo(13, -8); q.lineTo(25, -8); q.lineTo(0, 16); q.lineTo(-25, -8); q.lineTo(-13, -8); q.closePath(); llena(q, "#ffd84f", 4.4); });
      }
    };
  }
};

export const TP_MINIS = { raices, hojas, regar, cosecha, pozo, mangueras, lombriz, lupa, sopa, tetera, luciernagas, coro, semillas, sacos, linternas, vainas, coser, moler, desenredar, zumbido, carrito, cavar, mantener };
