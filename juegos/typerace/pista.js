/* Type Race — la pista: un lienzo con la carrera vista de lado, por cinco
   zonas de Chile. Cada corredor maneja una tecla con ruedas (según su
   asiento: ESC, TAB, SHIFT…) y la cámara va siempre con uno mismo.

   La comparten la sala (typerace.js) y el modo de un jugador (juego.js). No
   sabe de reglas: recibe la distancia de cada uno, en caracteres, y la
   suaviza; el texto de encima (puestos, avisos) es HTML de quien la usa.

   Lo que conviene saber antes de tocarla:
   - Todo se dibuja en unidades de una escena de 300 de alto (`U`) y se
     escala: así el celular y la pantalla completa ven el mismo dibujo.
   - El paisaje se pinta una vez por zona en lienzos sueltos que se repiten
     sin costura (`TW` de ancho; las siluetas usan ondas de período entero y
     lo que cruza el borde se dibuja dos veces). Por cuadro solo se copian.
   - La distancia entre autos se comprime (`lejania`): cerca es la de verdad
     y lejos se aplasta contra el borde, para que nadie salga del cuadro. El
     cruce de dos autos ocurre siempre donde de verdad se cruzan.
   - Los autos ajenos llegan dos veces por segundo: se suavizan más. */
(function (raiz, fabrica) {
  const P = fabrica();
  if (typeof module === "object" && module.exports) module.exports = P;
  else raiz.TypeRacePista = P;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const U = 300, TW = 1500, HZ = 186, CAMINO = 206, PX = 30, TAU = Math.PI * 2;
  const LETRA = '"Overpass","Trebuchet MS",system-ui,sans-serif';

  /* ---------- colores ---------- */
  const rgb = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); const n = m ? parseInt(m[1], 16) : 0x888888; return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mezcla = (a, b, t) => { const A = rgb(a), B = rgb(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const claro = (c, t) => mezcla(c, "#ffffff", t), oscuro = (c, t) => mezcla(c, "#120c1c", t);
  const luz = c => { const [r, g, b] = rgb(c); return (r * 299 + g * 587 + b * 114) / 1000; };

  function azar(a) { return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* Una silueta que se repite: ondas con un número entero de vueltas en TW. */
  function silueta(sem, partes) {
    const r = azar(sem), o = partes.map(([n, a]) => [n, a, r() * TAU]);
    return x => o.reduce((s, [n, a, f]) => s + a * Math.sin(TAU * n * x / TW + f), 0);
  }
  function loma(g, base, f, color, fondo) {
    g.beginPath(); g.moveTo(0, fondo || HZ + 40);
    for (let x = 0; x <= TW; x += 6) g.lineTo(x, base + f(x));
    g.lineTo(TW, fondo || HZ + 40); g.closePath(); g.fillStyle = color; g.fill();
  }
  /* Lo que cruza el borde del lienzo se dibuja también del otro lado. */
  function cada(g, xs, ancho, f) {
    xs.forEach((x, i) => { for (const dx of [0, TW, -TW]) if (x + dx > -ancho && x + dx < TW + ancho) { g.save(); g.translate(x + dx, 0); f(g, i); g.restore(); } });
  }
  function siembra(sem, n, margen) { const r = azar(sem), xs = []; for (let i = 0; i < n; i++) xs.push((i + 0.15 + r() * (margen == null ? 0.7 : margen)) * TW / n); return xs; }
  const caja = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
  const disco = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); };
  const poli = (g, p, c) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = c; g.fill(); };
  const trazo = (g, p, c, w) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.stroke(); };

  /* Una montaña de dos caras, con nieve de borde quebrado. */
  function cerro(g, x, base, w, h, c, sombra, nieve, corte) {
    const y = base - h;
    poli(g, [[x - w, base], [x, y], [x + w * 1.05, base]], c);
    poli(g, [[x, y], [x + w * 1.05, base], [x + w * 0.12, base], [x + w * 0.2, y + h * 0.55], [x - w * 0.03, y + h * 0.28]], sombra);
    if (!nieve) return;
    const q = corte || 0.34, a = w * q, b = h * q;
    poli(g, [[x, y], [x + a * 1.05, y + b], [x + a * 0.7, y + b * 0.86], [x + a * 0.42, y + b * 1.22], [x + a * 0.12, y + b * 0.84], [x - a * 0.2, y + b * 1.3], [x - a * 0.5, y + b * 0.88], [x - a, y + b]], nieve);
    poli(g, [[x, y], [x + a * 1.05, y + b], [x + a * 0.7, y + b * 0.86], [x + a * 0.42, y + b * 1.22], [x + a * 0.16, y + b * 0.7], [x + a * 0.04, y + b * 0.4]], mezcla(nieve, sombra, 0.35));
  }
  function nube(g, x, y, s, c) { g.fillStyle = c; for (const [dx, dy, r] of [[-26, 2, 12], [-10, -5, 17], [10, -2, 15], [27, 3, 11]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, TAU); g.fill(); } caja(g, x - 38 * s, y + 1 * s, 76 * s, 13 * s, 7 * s); g.fill(); }

  /* ---------- lo que hay junto al camino (pies en y = 0) ---------- */
  const COSA = {
    cactus(g, s) { g.scale(s, s); g.strokeStyle = "#2f6b4f"; g.lineCap = "round"; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -54); g.moveTo(0, -20); g.quadraticCurveTo(-16, -20, -16, -38); g.moveTo(0, -28); g.quadraticCurveTo(15, -28, 15, -46); g.stroke(); g.strokeStyle = "#4b9a70"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-1.5, -3); g.lineTo(-1.5, -53); g.moveTo(-17, -28); g.lineTo(-17, -38); g.moveTo(14, -34); g.lineTo(14, -46); g.stroke(); disco(g, 0, -60, 3.4, "#ff6f91"); disco(g, 15, -52, 2.6, "#ff6f91"); },
    roca(g, s, c) { g.scale(s, s); poli(g, [[-20, 0], [-15, -11], [-3, -17], [10, -13], [21, 0]], c || "#a4532f"); poli(g, [[-3, -17], [10, -13], [21, 0], [3, 0]], oscuro(c || "#a4532f", 0.25)); },
    llama(g, s, c, d) { g.scale(s, s); const k = c || "#f1e3cd", o = d || "#c9ab84"; g.fillStyle = o; for (const x of [-12, -6, 8, 13]) g.fillRect(x - 1.6, -15, 3.4, 15); g.fillStyle = k; caja(g, -17, -30, 34, 18, 9); g.fill(); poli(g, [[9, -22], [13, -47], [20, -48], [19, -20]], k); caja(g, 11, -53, 15, 9, 4); g.fill(); poli(g, [[12, -51], [12, -59], [15, -52]], k); poli(g, [[16, -51], [17, -59], [19, -52]], k); disco(g, 20, -49, 1.1, "#2a1a12"); disco(g, -17, -26, 4, k); },
    antena(g, s) { g.scale(s, s); g.fillStyle = "#dfe6ee"; poli(g, [[-10, 0], [-5, -22], [5, -22], [10, 0]], "#c3ccd8"); g.save(); g.translate(0, -34); g.rotate(-0.5); g.beginPath(); g.ellipse(0, 0, 27, 11, 0, 0, TAU); g.fillStyle = "#f7fafc"; g.fill(); g.beginPath(); g.ellipse(0, -3, 23, 7, 0, 0, TAU); g.fillStyle = "#b9c4d2"; g.fill(); trazo(g, [[-14, -4], [0, -23], [14, -4]], "#8794a6", 1.6); disco(g, 0, -23, 3, "#8794a6"); g.restore(); },
    animita(g, s) { g.scale(s, s); g.fillStyle = "#e8e2d8"; g.fillRect(-10, -16, 20, 16); poli(g, [[-13, -15], [0, -27], [13, -15]], "#d2493a"); g.fillStyle = "#6b3b2a"; g.fillRect(-4, -11, 8, 11); trazo(g, [[0, -27], [0, -36]], "#fff", 2); trazo(g, [[-3, -33], [3, -33]], "#fff", 2); },
    palmera(g, s) { g.scale(s, s); trazo(g, [[0, 0], [2, -26], [-1, -58]], "#8a6a4a", 7); trazo(g, [[-1, -2], [1, -26], [-2, -56]], "#a9855f", 2); g.strokeStyle = "#2c8a55"; g.lineWidth = 5; for (const a of [-2.9, -2.4, -1.9, -1.2, -0.7, -0.2]) { g.beginPath(); g.moveTo(-1, -58); g.quadraticCurveTo(-1 + Math.cos(a) * 20, -62 + Math.sin(a) * 24, -1 + Math.cos(a) * 34, -50 + Math.sin(a) * 14); g.stroke(); } disco(g, -3, -56, 3.5, "#d98b2b"); disco(g, 3, -55, 3.2, "#c97a22"); },
    quitasol(g, s, c) { g.scale(s, s); trazo(g, [[0, 0], [0, -34]], "#f3efe6", 2.4); g.beginPath(); g.moveTo(-24, -26); g.quadraticCurveTo(0, -56, 24, -26); g.closePath(); g.fillStyle = c; g.fill(); g.beginPath(); g.moveTo(-9, -27); g.quadraticCurveTo(0, -54, 9, -27); g.closePath(); g.fillStyle = "#fff"; g.fill(); caja(g, 8, -5, 26, 4, 2); g.fillStyle = claro(c, 0.4); g.fill(); },
    faro(g, s) { g.scale(s, s); poli(g, [[-14, 0], [-8, -78], [8, -78], [14, 0]], "#fbf7ef"); poli(g, [[-12, -26], [-10.4, -46], [10.4, -46], [12, -26]], "#e4483c"); poli(g, [[2, -78], [8, -78], [14, 0], [5, 0]], "#00000018"); g.fillStyle = "#2e3a4d"; g.fillRect(-11, -82, 22, 4); g.fillStyle = "#ffe48a"; g.fillRect(-7, -94, 14, 12); poli(g, [[-10, -94], [0, -105], [10, -94]], "#e4483c"); },
    alamo(g, s, c) { g.scale(s, s); trazo(g, [[0, 0], [0, -14]], "#5e4630", 4); g.beginPath(); g.moveTo(0, -84); g.bezierCurveTo(13, -58, 13, -26, 7, -10); g.lineTo(-7, -10); g.bezierCurveTo(-13, -26, -13, -58, 0, -84); g.fillStyle = c; g.fill(); g.beginPath(); g.moveTo(0, -84); g.bezierCurveTo(13, -58, 13, -26, 7, -10); g.lineTo(1, -10); g.bezierCurveTo(5, -30, 4, -58, 0, -84); g.fillStyle = oscuro(c, 0.22); g.fill(); },
    parras(g, s) { g.scale(s, s); for (let i = 0; i < 6; i++) { const x = i * 22; trazo(g, [[x, 0], [x, -19]], "#6e4f34", 2.6); g.fillStyle = i % 2 ? "#5c9440" : "#6ba54a"; caja(g, x - 12, -25, 24, 12, 6); g.fill(); disco(g, x - 4, -11, 2.6, "#6b2c63"); disco(g, x - 1, -8, 2.4, "#7d3873"); disco(g, x + 2, -11, 2.6, "#6b2c63"); } trazo(g, [[-12, -18], [122, -18]], "#ffffff55", 1); },
    kiosko(g, s) { g.scale(s, s); g.fillStyle = "#f6ead2"; g.fillRect(-20, -30, 40, 30); g.fillStyle = "#3a2b28"; g.fillRect(-15, -24, 30, 13); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#fff" : "#d8402f"; g.fillRect(-24 + i * 8, -38, 8, 11); } g.fillStyle = "#c99b62"; g.fillRect(-22, -11, 44, 4); disco(g, -8, -14, 3, "#ffb347"); disco(g, 0, -14, 3, "#e2553d"); disco(g, 8, -14, 3, "#8ccf4d"); },
    araucaria(g, s) { g.scale(s, s); trazo(g, [[0, 0], [0, -74]], "#5a4433", 5); for (const [y, w] of [[-44, 17], [-54, 24], [-64, 29], [-73, 24]]) { g.beginPath(); g.moveTo(-w, y + 3); g.quadraticCurveTo(0, y - 13, w, y + 3); g.quadraticCurveTo(0, y - 3, -w, y + 3); g.fillStyle = "#1f5f47"; g.fill(); } g.beginPath(); g.ellipse(0, -79, 15, 7, 0, 0, TAU); g.fillStyle = "#2f7d5b"; g.fill(); },
    palafito(g, s, c) { g.scale(s, s); for (const x of [-17, -6, 6, 17]) trazo(g, [[x, 2], [x, -22]], "#4e4038", 3); g.fillStyle = c; g.fillRect(-22, -46, 44, 26); g.strokeStyle = "#00000022"; g.lineWidth = 1; for (let y = -42; y < -21; y += 5) { g.beginPath(); g.moveTo(-22, y); g.lineTo(22, y); g.stroke(); } poli(g, [[-26, -45], [0, -65], [26, -45]], "#5a4c4c"); g.fillStyle = "#fff3c4"; g.fillRect(-15, -39, 9, 9); g.fillRect(5, -39, 9, 9); g.fillStyle = "#5b3a2c"; g.fillRect(-3, -34, 6, 14); },
    vaca(g, s) { g.scale(s, s); g.fillStyle = "#3b3034"; for (const x of [-14, -8, 9, 14]) g.fillRect(x - 1.6, -10, 3.4, 10); g.fillStyle = "#fbf7f2"; caja(g, -19, -26, 38, 18, 7); g.fill(); g.fillStyle = "#3b3034"; g.beginPath(); g.ellipse(-6, -20, 7, 5, 0.3, 0, TAU); g.fill(); g.beginPath(); g.ellipse(9, -15, 5, 4, 0, 0, TAU); g.fill(); g.fillStyle = "#fbf7f2"; caja(g, 15, -31, 13, 11, 4); g.fill(); g.fillStyle = "#f3a6a0"; caja(g, 23, -26, 6, 6, 3); g.fill(); disco(g, 21, -27, 1.2, "#201a1c"); },
    cerco(g, s) { g.scale(s, s); for (let i = 0; i < 5; i++) trazo(g, [[i * 20, 0], [i * 20, -16]], "#7a6650", 3); trazo(g, [[-3, -12], [84, -12]], "#8d7860", 2); trazo(g, [[-3, -6], [84, -6]], "#8d7860", 2); },
    lenga(g, s) { g.scale(s, s); trazo(g, [[0, 0], [4, -20], [16, -38]], "#4a3a36", 5); trazo(g, [[4, -20], [22, -27]], "#4a3a36", 3); g.fillStyle = "#b5472f"; for (const [x, y, a, b] of [[20, -42, 20, 8], [34, -36, 17, 7], [27, -29, 14, 5]]) { g.beginPath(); g.ellipse(x, y, a, b, 0.12, 0, TAU); g.fill(); } g.fillStyle = "#d9653a"; g.beginPath(); g.ellipse(22, -45, 15, 4, 0.12, 0, TAU); g.fill(); },
    pinguino(g, s) { g.scale(s, s); g.beginPath(); g.ellipse(0, -13, 8, 13, 0, 0, TAU); g.fillStyle = "#1a2433"; g.fill(); g.beginPath(); g.ellipse(2, -11, 5, 9.5, 0, 0, TAU); g.fillStyle = "#f7f9fc"; g.fill(); disco(g, 1, -25, 6, "#1a2433"); poli(g, [[6, -26], [12, -24], [6, -23]], "#f2a33a"); disco(g, 3.4, -26, 1.2, "#fff"); poli(g, [[-4, 0], [1, 0], [-1, -3]], "#f2a33a"); poli(g, [[2, 0], [7, 0], [4, -3]], "#f2a33a"); },
    poste(g, s, c) { g.scale(s, s); trazo(g, [[0, 0], [0, -76]], c || "#5b4a44", 3.4); trazo(g, [[-12, -68], [12, -68]], c || "#5b4a44", 3); },
    letrero(g, s, txt) { g.scale(s, s); trazo(g, [[-14, 0], [-14, -26]], "#9aa4ad", 2.6); trazo(g, [[14, 0], [14, -26]], "#9aa4ad", 2.6); caja(g, -34, -50, 68, 26, 4); g.fillStyle = "#0b7a4b"; g.fill(); caja(g, -31.5, -47.5, 63, 21, 3); g.strokeStyle = "#fff"; g.lineWidth = 1.6; g.stroke(); g.fillStyle = "#fff"; g.font = "800 13px " + LETRA; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, -36.5); }
  };
  const planta = (g, xs, y, ancho, f) => cada(g, xs, ancho, (q, i) => { q.translate(0, typeof y === "function" ? y(i) : y); f(q, i); });

  /* ---------- las zonas ----------
     `cielo` (paradas del degradado y lo que cuelga de él), tres capas que
     corren a distinta velocidad y los colores del suelo y del asfalto. */
  const ZONAS = {
    norte: {
      cielo: [[0, "#2a1a4a"], [0.42, "#8c3a6e"], [0.74, "#f07f4f"], [1, "#ffd390"]], suelo: "#dd8f4e", borde: "#f3b673", asfalto: "#4a3a46", polvo: "#ffd9a0",
      astros(g, W) { const r = azar(5); g.fillStyle = "#fff"; for (let i = 0; i < 46; i++) { g.globalAlpha = 0.25 + r() * 0.6; g.fillRect(r() * W, r() * 70, 1.5, 1.5); } g.globalAlpha = 1; const x = W * 0.66; for (const [R, a] of [[86, 0.10], [62, 0.16], [44, 0.24]]) { g.globalAlpha = a; disco(g, x, 142, R, "#ffe9b0"); } g.globalAlpha = 1; disco(g, x, 142, 31, "#fff0c2"); },
      lejos(g) { cerro(g, 260, HZ, 210, 96, "#8c4a78", "#6d3666", "#ffd9c9", 0.2); cerro(g, 560, HZ, 160, 58, "#9a5179", "#7b4069"); cerro(g, 930, HZ, 240, 112, "#8c4a78", "#6d3666", "#ffd9c9", 0.22); cerro(g, 1230, HZ, 170, 66, "#9a5179", "#7b4069", "#ffd9c9", 0.14); loma(g, HZ - 12, silueta(3, [[3, 6], [7, 3]]), "#b05c62"); },
      medio(g) { loma(g, HZ - 22, silueta(11, [[2, 15], [5, 6]]), "#c26442"); loma(g, HZ - 8, silueta(12, [[3, 11], [4, 5]]), "#d67c49"); planta(g, siembra(21, 4), HZ - 6, 60, (q, i) => i % 2 ? COSA.antena(q, 0.62) : COSA.llama(q, 0.55, "#e9cfae", "#b98a63")); },
      cerca(g) { planta(g, siembra(31, 12), i => HZ + 12 + (i * 7) % 9, 90, (q, i) => [() => COSA.cactus(q, 0.95), () => COSA.roca(q, 0.8), () => COSA.llama(q, 0.86), () => COSA.cactus(q, 0.7), () => COSA.roca(q, 1.1, "#b86238"), () => COSA.antena(q, 1)][[0, 1, 2, 3, 5, 4, 0, 2, 1, 3, 4, 1][i]]()); planta(g, [700], HZ + 17, 60, q => COSA.animita(q, 0.9)); }
    },
    costa: {
      cielo: [[0, "#2f9fe0"], [0.6, "#8fdcf5"], [1, "#e6fbff"]], suelo: "#efd9a4", borde: "#fff0c8", asfalto: "#4c5866", polvo: "#ffffff",
      astros(g, W) { for (const [R, a] of [[52, 0.18], [38, 0.3]]) { g.globalAlpha = a; disco(g, W * 0.8, 46, R, "#fff7c9"); } g.globalAlpha = 1; disco(g, W * 0.8, 46, 25, "#fff3ad"); nube(g, W * 0.18, 44, 1, "#ffffffe8"); nube(g, W * 0.5, 28, 0.7, "#ffffffd8"); nube(g, W * 0.62, 72, 0.55, "#ffffffc0"); },
      lejos(g) { const d = g.createLinearGradient(0, HZ - 52, 0, HZ + 20); d.addColorStop(0, "#1c86ba"); d.addColorStop(1, "#5fd0dc"); g.fillStyle = d; g.fillRect(0, HZ - 52, TW, 92); g.fillStyle = "#ffffff66"; const r = azar(8); for (let i = 0; i < 90; i++) g.fillRect(r() * TW, HZ - 48 + r() * r() * 60, 6 + r() * 20, 1.3); cada(g, [240, 1010], 80, (q, i) => { q.translate(0, HZ - 46); q.fillStyle = "#25364d"; poli(q, [[-44, 0], [44, 0], [36, 11], [-38, 11]], "#b8402f"); for (let k = 0; k < 6; k++) { q.fillStyle = ["#f2b134", "#3d7dc4", "#e4644b", "#4fa66b"][(k + i) % 4]; q.fillRect(-34 + k * 10, -8 - (k % 3) * 3, 9, 8 + (k % 3) * 3); } q.fillStyle = "#fff"; q.fillRect(28, -15, 9, 15); }); },
      medio(g) {
        const f = silueta(14, [[2, 20], [3, 12], [7, 3]]), y = x => HZ - 34 + f(x); loma(g, HZ - 34, f, "#5f9a5c"); loma(g, HZ - 14, silueta(15, [[3, 9], [5, 5]]), "#74ad62");
        const r = azar(77), C = ["#f25f5c", "#ffd166", "#3fa7d6", "#f79256", "#59cd90", "#fbd1a2", "#c77dff", "#ffffff"];
        for (let i = 0; i < 120; i++) { const x = r() * TW, base = y(((x % TW) + TW) % TW) + 6 + r() * 34; if (base > HZ + 4) continue; const w = 11 + r() * 9, h = 9 + r() * 9, c = C[Math.floor(r() * C.length)]; cada(g, [x], 30, q => { q.fillStyle = c; q.fillRect(0, base - h, w, h); q.fillStyle = oscuro(c, 0.3); q.fillRect(0, base - h - 2.4, w, 2.4); q.fillStyle = "#2b3d55aa"; q.fillRect(3, base - h + 3, 3, 3.4); q.fillRect(w - 6, base - h + 3, 3, 3.4); }); }
        planta(g, [420, 1180], HZ - 26, 60, q => COSA.faro(q, 0.6));
      },
      cerca(g) { planta(g, siembra(41, 11), i => HZ + 11 + (i * 5) % 9, 90, (q, i) => [() => COSA.palmera(q, 1), () => COSA.quitasol(q, 0.95, "#ff5d6c"), () => COSA.quitasol(q, 0.85, "#2fb6c9"), () => COSA.palmera(q, 0.82), () => COSA.roca(q, 0.7, "#c9ae78")][[0, 1, 3, 2, 0, 4, 1, 3, 2, 0, 4][i]]()); planta(g, [860], HZ + 14, 60, q => COSA.faro(q, 0.95)); }
    },
    centro: {
      cielo: [[0, "#6f86d6"], [0.45, "#f2a7b5"], [0.8, "#ffd2a0"], [1, "#fff0cf"]], suelo: "#8fb255", borde: "#c9d67c", asfalto: "#454355", polvo: "#fff3c9",
      astros(g, W) { nube(g, W * 0.24, 34, 0.8, "#ffe3e6cc"); nube(g, W * 0.74, 24, 1, "#ffe8dccc"); },
      lejos(g) { const xs = [[60, 200, 104], [230, 190, 128], [430, 210, 112], [610, 170, 134], [800, 210, 120], [990, 190, 108], [1170, 200, 132], [1360, 190, 116]]; for (const [x, w, h] of xs) for (const dx of [0, TW, -TW]) if (x + dx > -260 && x + dx < TW + 260) cerro(g, x + dx, HZ, w, h, "#a39bc9", "#7f78b1", "#fff6f2", 0.52); loma(g, HZ - 22, silueta(16, [[4, 7], [9, 3]]), "#8e94bb"); },
      medio(g) {
        loma(g, HZ - 8, silueta(17, [[3, 6], [5, 3]]), "#6f9d58");
        const r = azar(91); for (const [cx, n] of [[330, 17], [1010, 15]]) for (let i = 0; i < n; i++) { const x = cx - 130 + i * 260 / n + r() * 8, h = 20 + (1 - Math.abs(i - n / 2) / (n / 2)) * 44 * (0.55 + r() * 0.6), w = 12 + r() * 9, c = ["#5e6d9c", "#7381ad", "#8a94bd", "#54618c"][i % 4]; g.fillStyle = c; g.fillRect(x, HZ - 6 - h, w, h + 6); g.fillStyle = "#ffe7a8b8"; for (let yy = HZ - h; yy < HZ - 8; yy += 6) for (let xx = x + 2.5; xx < x + w - 3; xx += 4.6) if (r() > 0.45) g.fillRect(xx, yy, 2.1, 2.6); }
        poli(g, [[352, HZ - 4], [354, HZ - 84], [360, HZ - 96], [368, HZ - 84], [372, HZ - 4]], "#8fb3d6"); poli(g, [[361, HZ - 96], [368, HZ - 84], [372, HZ - 4], [363, HZ - 4]], "#6f94bd");
        planta(g, siembra(51, 22), HZ + 2, 30, (q, i) => COSA.alamo(q, 0.42 + (i % 3) * 0.05, i % 4 ? "#7fae4e" : "#c4ae45"));
      },
      cerca(g) { planta(g, siembra(61, 8), i => HZ + 12 + (i * 5) % 8, 150, (q, i) => [() => COSA.parras(q, 0.9), () => { COSA.alamo(q, 0.95, "#86b84f"); }, () => COSA.kiosko(q, 0.95), () => { q.save(); COSA.alamo(q, 0.85, "#d0b545"); q.restore(); q.translate(22, 2); COSA.alamo(q, 1, "#86b84f"); }][[0, 1, 0, 3, 2, 0, 1, 3][i]]()); }
    },
    sur: {
      cielo: [[0, "#5fa9c4"], [0.6, "#b9e0dc"], [1, "#eef8ea"]], suelo: "#4f9a56", borde: "#8cc56d", asfalto: "#3f4a50", polvo: "#dff5ff", lluvia: true,
      astros(g, W) { nube(g, W * 0.12, 30, 1.25, "#ffffffc8"); nube(g, W * 0.44, 48, 0.9, "#ffffffb0"); nube(g, W * 0.82, 26, 1.35, "#ffffffc0"); },
      lejos(g) { loma(g, HZ - 30, silueta(18, [[2, 9], [5, 5]]), "#93bfc0"); cerro(g, 380, HZ - 4, 230, 142, "#6f93a8", "#557a92", "#ffffff", 0.5); cerro(g, 1090, HZ - 4, 190, 108, "#7b9eb0", "#60869c", "#ffffff", 0.44); g.fillStyle = "#ffffff99"; for (const [x, y, r] of [[384, 36, 8], [396, 27, 11], [412, 20, 14]]) disco(g, x, y, r, "#ffffff88"); const d = g.createLinearGradient(0, HZ - 16, 0, HZ + 14); d.addColorStop(0, "#77b6c9"); d.addColorStop(1, "#a9dbe0"); g.fillStyle = d; g.fillRect(0, HZ - 14, TW, 60); g.fillStyle = "#ffffff70"; const r = azar(6); for (let i = 0; i < 50; i++) g.fillRect(r() * TW, HZ - 12 + r() * 20, 10 + r() * 22, 1.2); },
      medio(g) { const f = silueta(19, [[2, 13], [3, 9], [8, 2]]); loma(g, HZ - 8, f, "#2f7757"); planta(g, siembra(71, 26), 0, 40, (q, i) => { q.translate(0, HZ - 4 + Math.min(4, f(siembra(71, 26)[i]))); COSA.araucaria(q, 0.4 + (i % 4) * 0.07); }); loma(g, HZ + 6, silueta(20, [[4, 5], [7, 2]]), "#3f8d58"); },
      cerca(g) { planta(g, siembra(81, 10), i => HZ + 12 + (i * 5) % 8, 120, (q, i) => [() => COSA.araucaria(q, 1), () => COSA.palafito(q, 0.95, "#e2574c"), () => COSA.vaca(q, 0.9), () => COSA.cerco(q, 1), () => COSA.palafito(q, 0.9, "#f2b33d"), () => COSA.araucaria(q, 0.8), () => COSA.palafito(q, 0.95, "#3f9bbf")][[0, 1, 4, 6, 2, 3, 5, 0, 2, 5][i]]()); }
    },
    austral: {
      cielo: [[0, "#071228"], [0.5, "#123a63"], [0.85, "#2f7f93"], [1, "#8fd0c0"]], suelo: "#7d7b55", borde: "#b2a96b", asfalto: "#2d3444", polvo: "#e8f4ff", nieve: true,
      astros(g, W) { const r = azar(15); g.fillStyle = "#fff"; for (let i = 0; i < 90; i++) { g.globalAlpha = 0.25 + r() * 0.7; const s = r() > 0.9 ? 2.2 : 1.3; g.fillRect(r() * W, r() * 120, s, s); } g.globalAlpha = 1; disco(g, W * 0.16, 40, 15, "#f4f1dc"); disco(g, W * 0.16 + 6, 36, 13, "#0a1a35");
        for (const [y, a, c] of [[62, 26, "#54f0b0"], [46, 20, "#6fd3ff"], [80, 18, "#a58bff"]]) { const d = g.createLinearGradient(0, y - 46, 0, y + 26); d.addColorStop(0, c + "00"); d.addColorStop(0.75, c + "66"); d.addColorStop(1, c + "00"); g.fillStyle = d; g.beginPath(); for (let x = -20; x <= W + 24; x += 8) g.lineTo(x, y + a * Math.sin(x / W * 7 + a) * 0.5 + 14); for (let x = W + 24; x >= -20; x -= 8) g.lineTo(x, y - 44 + a * Math.sin(x / W * 7 + a + 0.6) * 0.7); g.closePath(); g.fill(); } },
      lejos(g) {
        for (const X of [420, 1150]) { cerro(g, X - 190, HZ, 170, 78, "#33506f", "#273f5b", "#dfeefa", 0.4); cerro(g, X + 210, HZ, 190, 92, "#33506f", "#273f5b", "#dfeefa", 0.42); poli(g, [[X - 130, HZ], [X - 84, HZ - 62], [X - 40, HZ - 74], [X + 80, HZ - 70], [X + 150, HZ]], "#3c5a79"); for (const [dx, h, w] of [[-52, 118, 21], [-4, 138, 24], [44, 112, 20]]) { poli(g, [[X + dx - w, HZ - 52], [X + dx - w * 0.62, HZ - h * 0.88], [X + dx - w * 0.1, HZ - h], [X + dx + w * 0.42, HZ - h * 0.92], [X + dx + w, HZ - 52]], "#8495ac"); poli(g, [[X + dx - w * 0.1, HZ - h], [X + dx + w * 0.42, HZ - h * 0.92], [X + dx + w, HZ - 52], [X + dx + w * 0.1, HZ - 52]], "#5d708b"); poli(g, [[X + dx - w * 0.62, HZ - h * 0.88], [X + dx - w * 0.1, HZ - h], [X + dx + w * 0.42, HZ - h * 0.92], [X + dx + w * 0.1, HZ - h * 0.88], [X + dx - w * 0.2, HZ - h * 0.84]], "#eef6ff"); } poli(g, [[X - 104, HZ - 44], [X - 60, HZ - 58], [X + 60, HZ - 56], [X + 110, HZ - 40], [X + 60, HZ - 34], [X - 40, HZ - 38]], "#dcebf7"); }
        loma(g, HZ - 14, silueta(22, [[3, 6], [6, 4]]), "#2f5468");
      },
      medio(g) { const d = g.createLinearGradient(0, HZ - 14, 0, HZ + 10); d.addColorStop(0, "#58b9bd"); d.addColorStop(1, "#317f92"); g.fillStyle = d; g.fillRect(0, HZ - 14, TW, 50); cada(g, [300, 720, 1290], 60, (q, i) => { q.translate(0, HZ - 4); poli(q, [[-26, 2], [-18, -12 - i * 2], [-4, -7], [8, -17], [24, 2]], "#e9f7ff"); poli(q, [[8, -17], [24, 2], [4, 2]], "#a9d8ec"); }); loma(g, HZ + 3, silueta(23, [[3, 6], [5, 4]]), "#5a6a4c"); planta(g, siembra(92, 14), HZ + 6, 60, (q, i) => i % 3 ? COSA.lenga(q, 0.5) : COSA.llama(q, 0.45, "#c98b52", "#f0e2cc")); },
      cerca(g) { planta(g, siembra(93, 12), i => HZ + 12 + (i * 5) % 8, 90, (q, i) => [() => COSA.lenga(q, 1), () => COSA.pinguino(q, 0.9), () => COSA.llama(q, 0.85, "#c98b52", "#f0e2cc"), () => COSA.roca(q, 0.9, "#5b6270"), () => { COSA.pinguino(q, 0.85); q.translate(20, 3); COSA.pinguino(q, 1); }][[0, 1, 2, 3, 0, 4, 0, 3, 2, 1, 0, 4][i]]()); }
    }
  };
  const FACTOR = { lejos: 0.07, medio: 0.26, cerca: 0.62 };

  /* ---------- los autos ---------- */
  const TECLAS = [
    { t: "ESC", w: 78 }, { t: "TAB", w: 90 }, { t: "SHIFT", w: 112 }, { t: "ENTER", w: 100 }, { t: "CTRL", w: 88 },
    { t: "ALT", w: 78 }, { t: "FN", w: 74 }, { t: "SUPR", w: 88 }, { t: "INICIO", w: 100 }, { t: "ESPACIO", w: 132 }
  ];
  /* Una tecla con ruedas, mirando a la derecha; el piso está en y = 0. */
  function auto(g, c, op) {
    const T = TECLAS[(c.tipo || 0) % TECLAS.length], w = T.w, m = w / 2, col = c.color || "#e2b714";
    const t = op.t, giro = op.giro || 0, salto = op.quieto ? 0 : Math.sin(t / 70 + (c.fase || 0)) * 0.9;
    g.save();
    g.fillStyle = "#0000003a"; g.beginPath(); g.ellipse(0, 1, m + 7, 5, 0, 0, TAU); g.fill();
    if (op.temblor) g.rotate(Math.sin(t / 26) * 0.05 * op.temblor);
    if (op.trompa) { g.translate(-m * 0.6, 0); g.rotate(-0.07 * op.trompa); g.translate(m * 0.6, 0); }
    /* la llama del turbo */
    if (op.llama > 0) for (const [L, col2, a] of [[46, "#ff6a2b", 12], [32, "#ffb02e", 9], [18, "#fff3b8", 5.5]]) { const l = L * op.llama * (0.8 + 0.3 * Math.sin(t / 22 + L)); g.beginPath(); g.moveTo(-m - 4, -17 - a); g.quadraticCurveTo(-m - 8 - l * 0.7, -17 - a * 0.7, -m - 8 - l, -17); g.quadraticCurveTo(-m - 8 - l * 0.7, -17 + a * 0.7, -m - 4, -17 + a); g.closePath(); g.fillStyle = col2; g.fill(); }
    g.save(); g.translate(0, salto);
    /* chasis, tubo de escape y alerón */
    g.fillStyle = "#231d2b"; caja(g, -m - 2, -16, w + 6, 8, 4); g.fill();
    g.fillStyle = "#8b8796"; caja(g, -m - 9, -20, 12, 6, 2); g.fill();
    trazo(g, [[-m + 7, -44], [-m - 1, -56]], oscuro(col, 0.45), 3); g.fillStyle = oscuro(col, 0.3); caja(g, -m - 11, -60, 19, 5, 2.5); g.fill();
    /* la tecla: el faldón oscuro y la cara de arriba, más clara */
    g.fillStyle = oscuro(col, 0.34); caja(g, -m, -49, w, 39, 10); g.fill();
    g.fillStyle = oscuro(col, 0.16); caja(g, -m, -49, w, 34, 10); g.fill();
    g.fillStyle = claro(col, 0.1); caja(g, -m + 6, -52, w - 12, 29, 8); g.fill();
    g.fillStyle = "#ffffff40"; caja(g, -m + 10, -50, w - 20, 5, 2.5); g.fill();
    g.fillStyle = luz(col) > 120 ? "#1c1524" : "#ffffff"; g.font = "800 " + (T.t.length > 5 ? 11.5 : 13) + "px " + LETRA; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText(T.t, -m + 13, -28.5);
    /* foco y parachoques */
    g.fillStyle = "#fff1b0"; caja(g, m - 6, -32, 8, 8, 3); g.fill(); g.fillStyle = "#cfcad8"; caja(g, m - 2, -17, 8, 5, 2); g.fill();
    if (op.noche) { const d = g.createLinearGradient(m, 0, m + 84, 0); d.addColorStop(0, "#fff1b05e"); d.addColorStop(1, "#fff1b000"); poli(g, [[m + 1, -31], [m + 84, -44], [m + 84, -2], [m + 1, -24]], d); }
    /* quien maneja: casco con su cara, parabrisas y bufanda al viento */
    const px = Math.min(m - 28, 12), py = -63;
    const b = Math.sin(t / 95 + (c.fase || 0)) * 3; g.beginPath(); g.moveTo(px - 11, py + 9); g.quadraticCurveTo(px - 22, py + 6 + b, px - 33, py + 11 - b); g.lineTo(px - 31, py + 16 - b); g.quadraticCurveTo(px - 20, py + 12 + b, px - 9, py + 15); g.closePath(); g.fillStyle = claro(col, 0.45); if (!op.quieto) g.fill();
    disco(g, px, py, 17, oscuro(col, 0.4)); disco(g, px, py, 15.4, claro(col, 0.55));
    g.save(); g.beginPath(); g.arc(px, py, 13.6, 0, TAU); g.clip();
    if (c.img && c.img.complete && c.img.naturalWidth) { const q = Math.min(c.img.naturalWidth, c.img.naturalHeight); g.drawImage(c.img, (c.img.naturalWidth - q) / 2, (c.img.naturalHeight - q) / 2, q, q, px - 13.6, py - 13.6, 27.2, 27.2); }
    else if (c.cara) { g.fillStyle = "#fff9ec"; g.fillRect(px - 14, py - 14, 28, 28); g.font = "19px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000"; g.fillText(c.cara, px, py + 1.5); }
    else { g.fillStyle = "#fff9ec"; g.fillRect(px - 14, py - 14, 28, 28); g.font = "900 17px " + LETRA; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1c1524"; g.fillText((c.nombre || "?").charAt(0).toUpperCase(), px, py + 1.5); }
    g.restore();
    g.beginPath(); g.moveTo(px + 15, -51); g.quadraticCurveTo(px + 22, -56, px + 21, -70); g.quadraticCurveTo(px + 30, -60, px + 30, -51); g.closePath(); g.fillStyle = "#cfeeffb0"; g.fill();
    g.restore();
    /* ruedas */
    for (const x of [-m + 17, m - 15]) { disco(g, x, -10.5, 11.5, "#17121d"); disco(g, x, -10.5, 6.6, "#d9d4e2"); g.save(); g.translate(x, -10.5); g.rotate(giro); g.fillStyle = "#6e6780"; for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillRect(-0.9, -6, 1.8, 6); } g.restore(); disco(g, x, -10.5, 2.2, col); }
    g.restore();
  }

  /* ---------- la escena ---------- */
  function crear(lienzo, op) {
    op = op || {};
    const g = lienzo.getContext("2d");
    const quieto = !!(op.reducido || (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion:reduce)").matches));
    let W = 800, k = 1, dpr = 1, cache = {}, carreras = [], por = {}, yo = null, zonas = ["norte"], total = 0, libre = false;
    let cam = 0, camV = 0, marcha = false, raf = 0, antes = 0, chispas = [], modo = "carrera", podio = [], muerto = false, sacude = 0, giroG = 0, verYo = 1;

    const nuevo = (w, h) => { const c = lienzo.ownerDocument.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
    /* El lienzo sigue a su caja: el alto manda la escala. */
    function mide() {
      const r = lienzo.getBoundingClientRect(); if (!r.width || !r.height) return false;
      const z = lienzo.offsetWidth ? r.width / lienzo.offsetWidth : 1;
      dpr = Math.min(2, (lienzo.ownerDocument.defaultView.devicePixelRatio || 1) * Math.max(1, z));
      const an = Math.round(lienzo.offsetWidth * dpr), al = Math.round(lienzo.offsetHeight * dpr);
      if (lienzo.width !== an || lienzo.height !== al) { lienzo.width = an; lienzo.height = al; cache = {}; }
      k = al / U; W = an / k; return true;
    }
    function capa(zona, cual) {
      const id = zona + cual; if (cache[id]) return cache[id];
      const Z = ZONAS[zona], e = Math.min(2, k);
      if (cual === "cielo") {
        const c = nuevo(W * e, (HZ + 30) * e), q = c.getContext("2d"); q.scale(e, e);
        const d = q.createLinearGradient(0, 0, 0, HZ); for (const [p, col] of Z.cielo) d.addColorStop(p, col);
        q.fillStyle = d; q.fillRect(0, 0, W + 2, HZ + 30); Z.astros(q, W);
        return (cache[id] = { c, e });
      }
      const c = nuevo(TW * e, (HZ + 32) * e), q = c.getContext("2d"); q.scale(e, e);
      if (cual === "cerca") { q.fillStyle = Z.suelo; q.fillRect(0, HZ, TW, 40); const r = azar(4); q.fillStyle = Z.borde; for (let i = 0; i < 90; i++) { q.globalAlpha = 0.35 + r() * 0.5; q.fillRect(r() * TW, HZ + 3 + r() * 24, 4 + r() * 16, 1.4); } q.globalAlpha = 1; }
      Z[cual](q);
      return (cache[id] = { c, e });
    }
    function pasa(cp, corre) {
      const w = TW; let x = -(((corre % w) + w) % w);
      for (; x < W; x += w) g.drawImage(cp.c, 0, 0, cp.c.width, cp.c.height, x, 0, cp.c.width / cp.e, cp.c.height / cp.e);
    }
    function pintaZona(z, camPx, t) {
      const s = capa(z, "cielo"); g.drawImage(s.c, 0, 0, s.c.width / s.e, s.c.height / s.e);
      for (const cual of ["lejos", "medio", "cerca"]) pasa(capa(z, cual), camPx * FACTOR[cual]);
      const Z = ZONAS[z];
      g.fillStyle = Z.borde; g.fillRect(0, CAMINO - 4, W, 5);
      g.fillStyle = Z.asfalto; g.fillRect(0, CAMINO, W, U - CAMINO);
      g.fillStyle = claro(Z.asfalto, 0.08); g.fillRect(0, CAMINO, W, 7);
      g.fillStyle = oscuro(Z.asfalto, 0.22); g.fillRect(0, U - 10, W, 10);
    }
    function rayas(camPx) {
      const paso = 74; let x = -(((camPx % paso) + paso) % paso);
      g.fillStyle = "#ffe08ae0"; for (; x < W; x += paso) { poli(g, [[x + 4, CAMINO + 44], [x + 42, CAMINO + 44], [x + 39, CAMINO + 49], [x, CAMINO + 49]], "#ffd76ad8"); }
      g.fillStyle = "#ffffff9c"; g.fillRect(0, CAMINO + 6, W, 1.8); g.fillRect(0, U - 13, W, 2.4);
      const p2 = 37; g.fillStyle = "#ffffff12"; for (x = -(((camPx % (p2 * 3)) + p2 * 3) % (p2 * 3)); x < W; x += p2) { g.fillRect(x, CAMINO + 18 + ((Math.round((x + camPx) / p2) * 13) % 60 + 60) % 60, 16, 1.4); }
    }
    /* Cerca, la distancia de verdad; lejos, aplastada contra el borde. */
    const centro = () => W * (W < 420 ? 0.4 : W < 700 ? 0.44 : 0.47);
    function lejania(dx) {
      const R = dx >= 0 ? W - centro() - 82 : centro() - 78;
      return centro() + Math.sign(dx) * R * Math.tanh(Math.abs(dx) / (R * 1.25));
    }
    function cuadros(x, y, w, h, n) { for (let i = 0; i < n; i++) for (let j = 0; j < Math.round(h / (w / n)); j++) { g.fillStyle = (i + j) % 2 ? "#fff" : "#17121d"; g.fillRect(x + i * w / n, y + j * w / n, w / n + 0.3, w / n + 0.3); } }
    function arco(x, txt, col) {
      cuadros(x - 7, CAMINO + 1, 15, U - CAMINO - 1, 2);
      g.fillStyle = "#e9e5f0"; g.fillRect(x - 24, 66, 7, CAMINO - 62); g.fillRect(x + 22, 74, 7, U - 80);
      g.fillStyle = "#b9b3c6"; g.fillRect(x - 19, 66, 2, CAMINO - 62); g.fillRect(x + 27, 74, 2, U - 80);
      caja(g, x - 62, 50, 130, 34, 7); g.fillStyle = col; g.fill(); caja(g, x - 59, 53, 124, 28, 5); g.strokeStyle = "#ffffffd0"; g.lineWidth = 1.8; g.stroke();
      g.fillStyle = "#fff"; g.font = "900 21px " + LETRA; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, x + 3, 68.5);
    }
    /* El carril de cada uno: el mío siempre adelante, para que nadie me tape. */
    function carril(i, n) { return n < 2 ? 0.5 : i / (n - 1); }
    function ordena() {
      const otros = carreras.filter(c => c !== yo), n = carreras.length;
      otros.forEach((c, i) => { c.lado = yo ? carril(i, n) : carril(i, Math.max(1, otros.length)); });
      if (yo) yo.lado = n < 2 ? 0.6 : 1;
      otros.forEach((c, i) => { c.parrilla = -(yo ? 62 : 0) - (otros.length - 1 - i) * (n > 6 ? 40 : 64); });
    }

    function chispea(c, x, y, n, tipo) { if (quieto) return; for (let i = 0; i < n && chispas.length < 150; i++) chispas.push({ x, y, vx: -40 - Math.random() * 130, vy: -20 - Math.random() * 50, v: 1, tipo, col: tipo === "humo" ? "#ffffff" : c.color, r: 2 + Math.random() * 3 }); }
    function pintaChispas(dt) {
      chispas = chispas.filter(p => p.v > 0);
      for (const p of chispas) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.v -= dt * (p.tipo === "papel" ? 0.28 : 1.5); if (p.tipo !== "humo") p.vy += dt * 90;
        g.globalAlpha = Math.max(0, Math.min(1, p.v)) * (p.tipo === "humo" ? 0.5 : 1);
        if (p.tipo === "papel") { g.save(); g.translate(p.x, p.y); g.rotate(p.v * 9 + p.r); g.fillStyle = p.col; g.fillRect(-3, -1.8, 6, 3.6); g.restore(); p.vy = Math.min(p.vy, 46); }
        else disco(g, p.x, p.y, p.r * Math.max(0.05, p.tipo === "humo" ? 2.6 - p.v : p.v), p.col);
      }
      g.globalAlpha = 1;
    }
    function clima(z, t, camPx) {
      if (quieto) return; const Z = ZONAS[z];
      if (Z.lluvia) { g.strokeStyle = "#ffffff50"; g.lineWidth = 1.1; g.beginPath(); for (let i = 0; i < 46; i++) { const x = ((i * 97.3 - camPx * 0.9 - t * 0.09) % (W + 40) + W + 40) % (W + 40) - 20, y = (i * 61.7 + t * 0.42) % U; g.moveTo(x, y); g.lineTo(x - 5, y + 13); } g.stroke(); }
      else if (Z.nieve) { g.fillStyle = "#ffffffb8"; for (let i = 0; i < 44; i++) { const x = ((i * 83.1 - camPx * 0.8 - t * 0.07) % (W + 40) + W + 40) % (W + 40) - 20, y = (i * 47.3 + t * (0.03 + (i % 5) * 0.006)) % U; g.fillRect(x, y, 1.6 + (i % 3) * 0.7, 1.6 + (i % 3) * 0.7); } }
      else { g.fillStyle = Z.polvo; g.globalAlpha = 0.5; for (let i = 0; i < 16; i++) { const x = ((i * 131.7 - camPx * 1.15) % (W + 60) + W + 60) % (W + 60) - 30; g.fillRect(x, HZ - 30 + (i * 37) % 96, 5 + (i % 4) * 5, 1.2); } g.globalAlpha = 1; }
    }
    /* La etiqueta sobre cada auto: su puesto y su nombre. Si no cabe sin tapar
       a otra se queda en el puro número, y si tampoco, no va: en un montón de
       diez autos los nombres encimados no se leían. `puestas` son las cajas ya
       dibujadas en este cuadro. */
    function etiqueta(puestas, c, x, y, e) {
      const soy = c === yo, corto = W < 480 && carreras.length > 4 && !soy, num = c.puesto ? String(c.puesto) : "";
      const f = Math.max(11, 12.5 * e), h = f + 6; g.font = "800 " + f + "px " + LETRA; g.textBaseline = "middle"; g.textAlign = "left";
      const a = num ? g.measureText(num).width + 9 : 0;
      for (const nom of [soy ? (op.tu || "Tú") : corto ? "" : (c.nombre || "").slice(0, 12), ""]) {
        const b = nom ? g.measureText(nom).width + 10 : 0, w = a + b; if (!w) return;
        const X = Math.max(3, Math.min(W - w - 3, x - w / 2));
        if (!soy && puestas.some(q => X < q[0] + q[2] + 2 && q[0] < X + w + 2 && y - h < q[1] + q[3] && q[1] < y)) continue;
        puestas.push([X, y - h, w, h]);
        caja(g, X, y - h, w, h, 4); g.fillStyle = soy ? "#ffcf3f" : "#120e1bd0"; g.fill();
        if (num) { caja(g, X, y - h, a, h, 4); g.fillStyle = soy ? "#1a1420" : c.color; g.fill(); g.fillStyle = soy ? "#ffcf3f" : luz(c.color) > 120 ? "#1a1420" : "#fff"; g.fillText(num, X + 4.5, y - h / 2 + 1); }
        if (nom) { g.fillStyle = soy ? "#1a1420" : "#fff"; g.fillText(nom, X + a + 5, y - h / 2 + 1); }
        if (soy) poli(g, [[x - 5, y - 0.5], [x + 5, y - 0.5], [x, y + 5]], "#ffcf3f");
        return;
      }
    }

    function pintaPodio(t, dt) {
      const z = zonas[zonas.length - 1], cx = W / 2, an = Math.min(150, (W - 24) / 3), base = U - 16;
      pintaZona(z, 220, t);
      for (let i = 0; i < 5; i++) { g.save(); g.beginPath(); g.rect(0, 0, W, CAMINO - 4); g.clip(); g.translate(cx + (i - 2) * 90, U + 10); g.rotate(Math.sin(t / 1400 + i * 1.7) * 0.35); const d = g.createLinearGradient(0, 0, 0, -U * 1.1); d.addColorStop(0, "#fff6cf52"); d.addColorStop(1, "#fff6cf00"); poli(g, [[-7, 0], [7, 0], [46, -330], [-46, -330]], d); g.restore(); }
      const E = [[1, -1, 58, "#c9d2de"], [0, 0, 88, "#ffc93c"], [2, 1, 38, "#e0915a"]];
      for (const [i, lado, alto, col] of E) {
        const c = podio[i], x = cx + lado * (an + 3), sube = quieto ? 1 : Math.max(0, Math.min(1, (t - podio.t0 - [900, 450, 0][i]) / 420)), h = alto * (1 - Math.pow(1 - sube, 3));
        if (h < 1) continue;
        g.fillStyle = oscuro(col, 0.35); g.fillRect(x - an / 2, base - h, an, h); g.fillStyle = oscuro(col, 0.12); g.fillRect(x - an / 2, base - h, an, Math.max(0, h - 7)); g.fillStyle = col; g.fillRect(x - an / 2 - 3, base - h - 8, an + 6, 10);
        g.save(); g.beginPath(); g.rect(x - an / 2, base - h, an, h); g.clip(); g.fillStyle = "#1a1420"; g.font = "900 " + Math.min(46, alto * 0.72) + "px " + LETRA; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(i + 1), x, base - h + alto * 0.5 + 2); g.restore();
        if (!c) continue;
        const cae = quieto ? 1 : Math.max(0, Math.min(1, (t - podio.t0 - [1300, 850, 400][i]) / 380)); if (!cae) continue;
        const e = Math.min(1, an / 122) * (i ? 0.84 : 1);
        g.save(); g.translate(x, base - h - 8 - (1 - cae) * (1 - cae) * 150); g.scale(e, e); auto(g, c, { t, quieto: true, giro: 0 }); g.restore();
        if (cae === 1) { const y = base - h - 8 - 88 * e; g.font = "800 13px " + LETRA; const nom = (c === yo ? (op.tu || "Tú") : c.nombre || "").slice(0, 14), w = g.measureText(nom).width + 14; caja(g, x - w / 2, y - 20, w, 19, 5); g.fillStyle = c === yo ? "#ffcf3f" : "#120e1bd8"; g.fill(); g.fillStyle = c === yo ? "#1a1420" : "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(nom, x, y - 9.5); }
      }
      if (!quieto && t - podio.t0 > 1200 && chispas.length < 110) for (let i = 0; i < 2; i++) chispas.push({ x: Math.random() * W, y: -6, vx: -12 + Math.random() * 24, vy: 26 + Math.random() * 26, v: 3 + Math.random(), tipo: "papel", col: ["#ffcf3f", "#ff5d6c", "#3fb6f5", "#5ecb6b", "#ffffff", "#c77dff"][Math.floor(Math.random() * 6)], r: Math.random() * 6 });
      pintaChispas(dt);
    }

    function cuadro(t) {
      const dt = Math.min(0.05, Math.max(0.001, (t - antes) / 1000)); antes = t;
      if (!lienzo.width || !W) return;
      g.setTransform(k, 0, 0, k, 0, 0);
      if (modo === "podio") { pintaPodio(t, dt); return; }
      /* La cámara: conmigo; si solo miro, con quien va delante. */
      for (const c of carreras) { const r = c === yo ? 6.5 : 2.6, v0 = c.x; c.x += (c.d - c.x) * (1 - Math.exp(-dt * r)); c.v += ((c.x - v0) / dt - c.v) * Math.min(1, dt * 6); c.giro = (c.giro || 0) + (c.x - v0) * PX / 11; c.llama = Math.max(0, (c.llama || 0) - dt * 0.75); c.temblor = Math.max(0, (c.temblor || 0) - dt * 2.4); }
      const guia = yo || carreras.reduce((a, c) => (!a || c.x > a.x ? c : a), null);
      const obj = guia ? guia.x : 0; cam = yo ? obj : cam + (obj - cam) * Math.min(1, dt * 3); camV += ((guia ? guia.v : 0) - camV) * Math.min(1, dt * 4);
      const camPx = cam * PX; sacude = Math.max(0, sacude - dt * 2);
      const a = total && !libre ? Math.max(0, Math.min(0.9999, cam / total)) : 0, n = zonas.length, iz = Math.floor(a * n), fr = a * n - iz, z = zonas[iz], sig = zonas[iz + 1];
      g.save(); if (sacude && !quieto) g.translate(Math.sin(t / 17) * 2.2 * sacude, Math.cos(t / 13) * 1.6 * sacude);
      pintaZona(z, camPx, t);
      if (sig && fr > 0.84) { g.globalAlpha = (fr - 0.84) / 0.16; pintaZona(sig, camPx, t); g.globalAlpha = 1; }
      rayas(camPx);
      if (camPx < W && !op.paisaje) { const x = centro() + 66 - camPx; if (x > -80) arco(x, "PARTIDA", "#0b7a4b"); }
      if (total && !libre) { const d = total - cam; if (d * PX < W * 1.4) arco(lejania(d * PX) + (d * PX > W * 0.5 ? (d * PX - W * 0.5) * 0.5 : 0) + 66, "META", "#d3322c"); }
      /* Los autos, del carril del fondo al de adelante. */
      const lista = carreras.slice().sort((p, q) => p.lado - q.lado), marcas = [];
      for (const c of lista) {
        /* En la parrilla parten escalonados (el desfase se deshace al avanzar) y,
           aplastados contra un borde, se abren por carril para no taparse. */
        const dx = (c.x - cam) * PX + (c === yo ? 0 : c.parrilla * Math.exp(-c.x / 7)), lej = lejania(dx), sat = Math.min(1, Math.abs(lej - centro()) / (W * 0.4)), x = lej + (c === yo ? 0 : sat * sat * sat * (c.lado * 2 - 1) * 28), y = CAMINO + 30 + c.lado * (U - CAMINO - 46), e = (0.72 + c.lado * 0.24) * (W < 420 ? 0.86 : 1);
        c.sx = x; c.sy = y;
        g.save(); g.globalAlpha = c.fuera ? 0.35 : c.fantasma ? 0.5 : 1; g.translate(x, y); g.scale(e, e);
        auto(g, c, { t, giro: c.giro, quieto: quieto || (Math.abs(c.v) < 0.25 && !marcha), llama: c.llama > 0 ? Math.min(1, c.llama * 1.6) : 0, temblor: c.temblor, trompa: c.llama > 0.5 ? 1 : 0, noche: z === "austral" });
        g.restore();
        if (c.v > 3 && Math.random() < dt * (c.racha >= 10 ? 16 : 5)) chispea(c, x - 40 * e, y - 5, 1, c.racha >= 10 ? "chispa" : "humo");
        marcas.push([c, x, y - 84 * e, e]);
      }
      pintaChispas(dt);
      clima(z, t, camPx);
      if (yo && yo.llama > 0.2 && !quieto) { g.strokeStyle = "#ffffff80"; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 12; i++) { const y = 20 + (i * 71) % (U - 40), x = ((i * 157 - t * 1.6) % (W + 200) + W + 200) % (W + 200) - 100; g.moveTo(x, y); g.lineTo(x + 70 + (i % 3) * 30, y); } g.stroke(); }
      /* La mía primero (reserva su sitio) y después los de más adelante. */
      const puestas = [];
      marcas.sort((p, q) => (q[0] === yo) - (p[0] === yo) || q[0].d - p[0].d || q[1] - p[1]);
      for (const m of marcas) etiqueta(puestas, ...m);
      g.restore();
    }
    function bucle(t) { raf = 0; if (muerto) return; if (!lienzo.ownerDocument.hidden && lienzo.isConnected) { if (!antes) { antes = t; } cuadro(t); } raf = requestAnimationFrame(bucle); }
    const RO = typeof ResizeObserver === "function" ? new ResizeObserver(() => mide()) : null;
    if (RO) RO.observe(lienzo);
    mide();

    return {
      /* `lista`: [{id, nombre, color, tipo, cara, foto, fantasma}]. */
      pon(lista, d) {
        carreras = lista.map((c, i) => {
          const v = por[c.id] || {}, img = c.foto && c.foto !== v.foto ? Object.assign(new Image(), { referrerPolicy: "no-referrer", src: c.foto }) : v.img;
          return Object.assign(v, { fase: i * 1.7, d: 0, x: 0, v: 0, racha: 0 }, v.id ? { d: v.d, x: v.x, v: v.v } : {}, c, { img: c.foto ? img : null });
        });
        por = {}; for (const c of carreras) por[c.id] = c;
        yo = d.yo ? por[d.yo] || null : null;
        zonas = d.zonas && d.zonas.length ? d.zonas : zonas; total = d.total || 0; libre = !!d.libre;
        ordena(); if (!antes) mide();
      },
      /* De vuelta a la partida: todos a cero. */
      parte() { modo = "carrera"; cam = 0; camV = 0; chispas = []; for (const c of carreras) Object.assign(c, { d: 0, x: 0, v: 0, llama: 0, temblor: 0, racha: 0, puesto: 0 }); },
      total(v) { total = v; },
      mueve(id, d) { const c = por[id]; if (c && d >= 0) c.d = d; },
      marca(id, d) { const c = por[id]; if (c) Object.assign(c, d); },
      marcha(v) { marcha = !!v; },
      efecto(id, cual) {
        const c = por[id]; if (!c) return;
        if (cual === "turbo") { c.llama = 1; if (c === yo) sacude = 0.7; chispea(c, c.sx || 0, (c.sy || 200) - 12, 10, "chispa"); }
        else if (cual === "mal") { c.temblor = 1; chispea(c, (c.sx || 0) - 30, (c.sy || 200) - 8, 3, "humo"); }
        else if (cual === "llega" && !quieto) for (let i = 0; i < 36; i++) chispas.push({ x: (c.sx || W / 2) - 40 + Math.random() * 90, y: 60 + Math.random() * 40, vx: -50 + Math.random() * 100, vy: -40 + Math.random() * 50, v: 2.4, tipo: "papel", col: ["#ffcf3f", "#ff5d6c", "#3fb6f5", "#5ecb6b", "#fff"][i % 5], r: Math.random() * 6 });
      },
      podio(ids) { modo = "podio"; podio = ids.map(id => por[id]).filter(Boolean); podio.t0 = performance.now(); chispas = []; },
      modo: () => modo,
      mide, cuadro: t => { if (!antes) antes = t - 16; cuadro(t); },
      corre() { if (!raf && !muerto) { antes = 0; raf = requestAnimationFrame(bucle); } },
      para() { if (raf) cancelAnimationFrame(raf); raf = 0; },
      destruir() { muerto = true; if (raf) cancelAnimationFrame(raf); if (RO) RO.disconnect(); cache = {}; }
    };
  }

  /* Un auto suelto en un lienzo chico (la parrilla, la tabla). */
  function retrato(lienzo, c, e) {
    const g = lienzo.getContext("2d"), s = e || 1; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, lienzo.width, lienzo.height);
    const q = lienzo.width / 160 * s; g.translate(lienzo.width / 2, lienzo.height - 4 * q); g.scale(q, q); auto(g, c, { t: 0, quieto: true });
  }
  /* Una zona quieta en un lienzo (las tarjetas del Viaje). */
  function paisaje(lienzo, zona) {
    const p = crear(lienzo, { reducido: true, paisaje: true });
    p.pon([], { zonas: [zona] }); if (p.mide()) p.cuadro(1000); p.destruir();
  }
  return { crear, retrato, paisaje, TECLAS, ZONAS: Object.keys(ZONAS), mezcla, claro, oscuro, luz };
});
