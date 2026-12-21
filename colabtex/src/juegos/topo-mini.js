/* ============================================================
   El Topo — el marco de las misiones (los minijuegos de las tareas).

   Cada estación tiene su propio minijuego dibujado (topo-mini-juegos.js).
   Aquí está lo que comparten: la hoja de papel, el lienzo de 480×300, el
   mouse, el dedo y el teclado, las chispas, el sonido y el final.

   Son locales: no escriben nada ni deciden nada de la partida, solo dejan
   confirmar «hice la tarea» (el topo las juega igual para fingir). El azar
   es el del navegador: no hay nada que acordar con nadie. Bien jugadas
   duran menos de 8 segundos.

   `abreMini(tipo, {titulo, alAcabar, alCerrar})` cuelga una capa fija del
   `<body>` y devuelve una función que la cierra. Escape o ✕ la cierran sin
   acabar. Una clave desconocida juega la primera.

   Con teclado, las flechas mueven una manito y Espacio aprieta: por eso
   cualquier minijuego se puede jugar sin mouse sin programar nada más. Los
   que se juegan con un solo botón (`boton: true`) usan Espacio directo, y
   ◀ ▶ les llegan por `M.eje`.
   ============================================================ */
import { suena } from "./sonido.js";
import { TAU, azarMano, lim, pieza, poli, rebota, trazo } from "./topo-mano.js";
import { TP_MINIS, rotulo } from "./topo-mini-juegos.js";

export { TP_MINIS };
export const TP_MINI_CLAVES = Object.keys(TP_MINIS);
export const MINI_W = 480, MINI_H = 300;

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const FINAL_MS = 850;
const EJE = { ArrowLeft: "izq", ArrowRight: "der", ArrowUp: "sube", ArrowDown: "baja", a: "izq", d: "der", w: "sube", s: "baja" };
const COLORES = ["#ffd84f", "#ff6a8f", "#7fe0d0", "#fff4dc", "#c58bff", "#a5e05e"];

/* La manito: un guante de champi que señala. Aprieta cuando se pulsa. */
function manito(g, x, y, on) {
  g.save(); g.translate(x, y); g.rotate(-0.35); g.scale(on ? 0.88 : 1, on ? 0.88 : 1);
  pieza(g, gg => poli(gg, [[-4, 1], [0, -3], [4, 1], [4.6, 13], [12, 12], [19, 15], [20, 25], [15, 35], [2, 36], [-5, 28], [-12, 19], [-10, 14], [-4, 17]], 3, 0.3), { c: "#fff4dc", sombra: "#e2bf94", dx: 2.4, dy: 2, w: 2.6 });
  g.beginPath(); g.moveTo(9, 13); g.lineTo(9, 19); g.moveTo(14, 14); g.lineTo(14, 20); trazo(g, 1.6);
  pieza(g, gg => poli(gg, [[1, 34], [17, 33], [18, 41], [2, 43]], 5, 0.3), { c: "#ff6a5f", sombra: "#c9404f", dx: 2, w: 2.4 });
  g.restore();
}

export function abreMini(tipo, op = {}) {
  const def = TP_MINIS[tipo] || TP_MINIS[TP_MINI_CLAVES[0]];
  const tactil = typeof matchMedia === "function" && matchMedia("(pointer:coarse)").matches;
  const quieto = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const capa = document.createElement("div");
  capa.className = "jg-tp-mini-capa";
  capa.innerHTML = `<div class="jg-tp-mini" role="dialog" aria-modal="true" aria-label="${esc(op.titulo || def.n)}" tabindex="-1">
    <button class="jg-tp-mini-x" title="Cerrar sin terminar (Esc)" aria-label="Cerrar sin terminar">✕</button>
    <div class="jg-tp-mini-t">${esc(op.titulo || def.n)}</div>
    <div class="jg-tp-mini-d">${esc(def.d)}${tactil ? "" : ` <span class="k">${esc(def.k || "Flechas y Espacio")}</span>`}</div>
    <div class="jg-tp-mini-zona"><canvas></canvas></div>
    <div class="jg-tp-mini-estado" aria-live="polite"></div>
  </div>`;
  document.body.appendChild(capa);
  const estado = capa.querySelector(".jg-tp-mini-estado"), hoja = capa.querySelector(".jg-tp-mini");
  const lienzo = capa.querySelector("canvas"), g = lienzo.getContext("2d");
  let vivo = true, acabada = 0, raf = 0, t = 0, ant = 0, sacude = 0, k = 1, tieneMano = !tactil && !def.boton;

  /* ---------- lo que recibe cada minijuego ---------- */
  const p = { x: MINI_W / 2, y: MINI_H * 0.62, on: false, dentro: false };
  const motas = [], letras = [];
  const M = {
    W: MINI_W, H: MINI_H, p, eje: { izq: false, der: false, sube: false, baja: false, ok: false },
    az: (a, b) => a + Math.random() * (b - a),
    baraja(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; },
    son: (n, v) => suena(n, v),
    dice(txt) { if (!acabada && estado.textContent !== txt) { estado.textContent = txt; estado.className = "jg-tp-mini-estado"; } },
    fallo(txt) {
      if (acabada) return;
      estado.textContent = txt; estado.className = "jg-tp-mini-estado mal";
      if (!quieto) sacude = 1;
      suena("golpe");
    },
    chispas(x, y, n = 10, cols = COLORES, v = 150) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (0.4 + Math.random() * 0.8); motas.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * 0.4, r: 2.5 + Math.random() * 3.5, c: cols[i % cols.length], t: 0, d: 0.5 + Math.random() * 0.4, f: i % 3 }); } },
    letra(x, y, txt, col = "#ffe27a", n = 22) { letras.push({ x, y, txt, col, n, t: 0 }); },
    exito() {
      if (acabada) return;
      acabada = performance.now(); p.on = false;
      estado.textContent = "¡Tarea completa!"; estado.className = "jg-tp-mini-estado bien"; hoja.classList.add("ok");
      for (let i = 0; i < 5; i++) M.chispas(MINI_W * (0.14 + i * 0.18), MINI_H * 0.62, 9, COLORES, 210);
      suena("hito", 3);
      setTimeout(() => cierra(true), FINAL_MS);
    },
    get acabada() { return acabada > 0; }
  };
  const J = def.crea(M);

  /* ---------- cerrar ---------- */
  function cierra(bien) {
    if (!vivo) return;
    vivo = false; cancelAnimationFrame(raf);
    document.removeEventListener("keydown", tecla, true);
    document.removeEventListener("keyup", suelta, true);
    window.removeEventListener("resize", mide);
    capa.remove();
    if (bien) op.alAcabar && op.alAcabar(); else op.alCerrar && op.alCerrar();
  }

  /* ---------- mouse y dedo ---------- */
  const lugar = e => { const r = lienzo.getBoundingClientRect(); p.x = lim((e.clientX - r.left) / r.width, 0, 1) * MINI_W; p.y = lim((e.clientY - r.top) / r.height, 0, 1) * MINI_H; p.dentro = true; };
  const aprieta = () => { if (p.on || acabada) return; p.on = true; J.toca && J.toca(p.x, p.y); };
  const afloja = () => { if (!p.on) return; p.on = false; J.suelta && J.suelta(p.x, p.y); };
  lienzo.addEventListener("pointerdown", e => { if (e.button) return; e.preventDefault(); try { lienzo.setPointerCapture(e.pointerId); } catch (_) {} if (e.pointerType !== "mouse") tieneMano = false; lugar(e); aprieta(); });
  lienzo.addEventListener("pointermove", e => { lugar(e); if (!acabada) J.mueve && J.mueve(p.x, p.y); });
  lienzo.addEventListener("pointerup", e => { lugar(e); afloja(); });
  lienzo.addEventListener("pointercancel", afloja);
  lienzo.addEventListener("contextmenu", e => e.preventDefault());

  /* ---------- teclado ----------
     El minijuego se queda con las teclas mientras está abierto (para que no caminen al champi). */
  function tecla(e) {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cierra(false); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const eje = EJE[e.key] || EJE[e.key.toLowerCase()], n = +e.key;
    if (eje) { if (!M.eje[eje]) { M.eje[eje] = true; if (!def.boton) tieneMano = true; if (!acabada && J.flecha) J.flecha(eje); } }
    else if (e.key === " " || e.key === "Enter") {
      if (document.activeElement && document.activeElement.closest && document.activeElement.closest(".jg-tp-mini-x")) return;
      M.eje.ok = true; if (!e.repeat) aprieta();
    } else if (n >= 1 && n <= 9 && J.numero) { if (!e.repeat && !acabada) J.numero(n - 1); }
    else if (e.key === "Tab") return;
    e.preventDefault(); e.stopPropagation();
  }
  function suelta(e) {
    const eje = EJE[e.key] || EJE[(e.key || "").toLowerCase()];
    if (eje) M.eje[eje] = false;
    if (e.key === " " || e.key === "Enter") { M.eje.ok = false; afloja(); }
    e.stopPropagation();
  }
  document.addEventListener("keydown", tecla, true);
  document.addEventListener("keyup", suelta, true);
  capa.querySelector(".jg-tp-mini-x").onclick = () => cierra(false);
  capa.addEventListener("click", e => { if (e.target === capa) cierra(false); });

  /* ---------- pintar ---------- */
  let fondo = null, vel = 0;
  function mide() {
    const w = lienzo.clientWidth || MINI_W, q = Math.min(2, window.devicePixelRatio || 1) * w / MINI_W;
    k = Math.max(0.75, Math.min(3, q));
    lienzo.width = Math.round(MINI_W * k); lienzo.height = Math.round(MINI_H * k);
    fondo = document.createElement("canvas"); fondo.width = lienzo.width; fondo.height = lienzo.height;
    const f = fondo.getContext("2d"); f.scale(k, k); def.fondo(f, J);
  }
  window.addEventListener("resize", mide);
  function cuadro(ts) {
    if (!vivo) return;
    const dt = ant ? Math.min(0.05, (ts - ant) / 1000) : 0; ant = ts; t += dt * 1000;
    /* La manito del teclado: acelera, para llegar lejos y también apuntar fino. */
    const ex = (M.eje.der ? 1 : 0) - (M.eje.izq ? 1 : 0), ey = (M.eje.baja ? 1 : 0) - (M.eje.sube ? 1 : 0);
    if ((ex || ey) && !def.boton && !acabada) {
      vel = Math.min(620, Math.max(200, vel + dt * 900)); const q = vel * dt / Math.hypot(ex, ey);
      p.x = lim(p.x + ex * q, 6, MINI_W - 6); p.y = lim(p.y + ey * q, 6, MINI_H - 6); p.dentro = true; J.mueve && J.mueve(p.x, p.y);
    } else vel = 0;
    if (!acabada) J.paso && J.paso(dt, t);
    pinta(dt, ts);
    raf = requestAnimationFrame(cuadro);
  }
  function pinta(dt, ts) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(fondo, 0, 0);
    sacude = Math.max(0, sacude - dt * 3.2);
    g.setTransform(k, 0, 0, k, Math.sin(ts / 16) * sacude * 7 * k, Math.cos(ts / 21) * sacude * 3 * k);
    J.pinta(g, t);
    for (let i = motas.length - 1; i >= 0; i--) {
      const m = motas[i]; m.t += dt; if (m.t >= m.d) { motas.splice(i, 1); continue; }
      m.vy += 520 * dt; m.x += m.vx * dt; m.y += m.vy * dt; const q = 1 - m.t / m.d;
      g.save(); g.translate(m.x, m.y); g.rotate(m.t * 9 + i); g.scale(q, q); g.beginPath();
      if (m.f === 0) for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, r = m.r * (j % 2 ? 0.6 : 1.9); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } else g.arc(0, 0, m.r, 0, TAU);
      g.closePath(); g.fillStyle = m.c; g.fill(); trazo(g, 1.5); g.restore();
    }
    for (let i = letras.length - 1; i >= 0; i--) { const l = letras[i]; l.t += dt; if (l.t > 0.8) { letras.splice(i, 1); continue; } g.globalAlpha = lim((0.8 - l.t) * 4); rotulo(g, l.txt, l.x, l.y - 26 * lim(l.t * 3), l.n * rebota(l.t * 4 + 0.15), l.col); g.globalAlpha = 1; }
    if (tieneMano && !def.sinMano && p.dentro && !acabada) manito(g, p.x, p.y, p.on);
    g.setTransform(k, 0, 0, k, 0, 0);
    if (acabada) {
      const q = lim((performance.now() - acabada) / 420), z = rebota(q);
      g.save(); g.translate(MINI_W / 2, MINI_H / 2 - 6); g.rotate(-0.07); g.scale(z, z);
      pieza(g, gg => { gg.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 1 : 0.84 + azarMano(i, 3) * 0.05; gg.lineTo(Math.cos(a) * 128 * r, Math.sin(a) * 58 * r); } gg.closePath(); }, { c: "#ffd84f", sombra: "#f0a63c", dx: 5, dy: 6, w: 4 });
      rotulo(g, "¡Listo!", 0, 0, 46, "#fff9e8"); g.restore();
    }
  }
  mide();
  if (def.listo) M.dice(def.listo);
  hoja.focus({ preventScroll: true });
  raf = requestAnimationFrame(cuadro);
  return () => cierra(false);
}
