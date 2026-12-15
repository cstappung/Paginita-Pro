/* ============================================================
   El Topo — cómo se pinta la Planta Madriguera (equipo Mapa).

   La pantalla (`topo.js`) pide las capas de lo que se ve y las junta con
   los mineros. El contrato está en `docs/claude/juegos/topo-rediseno.md`
   §8:

     const esc = crearEscenario(TP_PLANTA, { dpr });
     const c = esc.capas(vista, t, info);
     c.suelo(g)          // suelo, paredes, marcas: debajo de todos
     c.ordenables        // [{ y, pinta(g) }]: lo que tiene altura; la
                         //   pantalla lo ordena por `y` junto con los mineros
     c.techo(g)          // lo que tapa a las personas (vigas, lámparas)
     c.luces             // [{ x, y, r, color }] para la niebla y el apagón
     esc.minimapa(canvas, { yo, pendientes, sabotaje, vistas, cerradas })

   `g` llega ya en coordenadas de mundo (px). `vista = { x0, y0, x1, y1 }`
   es el rectángulo visible en px de mundo, para no pintar de más.
   `info = { apagon, cerradas, pendientes, topo, tunel, sabotaje }`.

   Cómo se pinta (vista cenital 3/4, §3 del contrato):
   - Lo que no se mueve (roca, suelo de cada sala, paredes con su cara
     frontal, rieles, letreros, charcos de luz) se hornea en trozos de
     `TROZO` casillas, a la escala a la que la cámara los está mostrando,
     y luego solo se copian. Se rehornean si el zoom cambia mucho.
   - Cada objeto con altura se hornea una vez como recorte (su caja 3/4
     con contorno y sombra) y encima se pinta lo que se anima (vapor,
     burbujas, chispas, pantallas).
   - Lo vivo (madrigueras, derrumbes, sabotajes, tareas pendientes, el
     botón) se pinta en cada cuadro.
   Colores: solo de `TP_PALETA` y de los tintes de cada sala (`salas[].luz`
   y `salas[].color` de la planta).
   ============================================================ */
import { TP_TILE, pxTp } from "./topo-mapa.js";
import { TP_LETRA, TP_PALETA as P } from "./topo-estilo.js";

const T = TP_TILE;
const TROZO = 12;            // casillas por lado de cada trozo horneado
const MAX_TROZOS = 16;       // cuántos se guardan a la vez (~2 pantallas)
const ALTO = T * 0.55;       // px de mundo por unidad de `alto`
const CARA = T * 0.82;       // alto de la cara frontal de una pared

/* ---------- utilidades de color y azar ---------- */
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mezcla = (a, b, t) => { const x = hex(a), y = hex(b); return rgb([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]); };
const tono = (h, f, a = 1) => { const c = hex(h); return f >= 0 ? rgb(c.map(v => v + (255 - v) * f), a) : rgb(c.map(v => v * (1 + f)), a); };
const azar = (i, j, s = 0) => { let h = (i * 374761393 + j * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

/* Los suelos: el color base de cada piso, al que se mezcla el tinte de la sala. */
const PISO = { baldosa: "#5b6466", madera: P.tabla, metal: "#4a535a", tierra: P.tierra };
const PASILLO = "#3a342d";

export function crearEscenario(planta, { dpr = 1 } = {}) {
  const M = planta;
  const celda = (i, j) => (i < 0 || j < 0 || i >= M.w || j >= M.h) ? "#" : ((M.rejilla[j] || "")[i] || "#");
  const suelo0 = (i, j) => celda(i, j) !== "#";
  const salaIdx = new Int16Array(M.w * M.h).fill(-1);
  for (let j = 0; j < M.h; j++) for (let i = 0; i < M.w; i++) {
    const c = celda(i, j);
    if (c !== "." && c !== "~") continue;
    salaIdx[j * M.w + i] = M.salas.findIndex(s => i >= s.x && i < s.x + s.w && j >= s.y && j < s.y + s.h);
  }
  const salaDe = (i, j) => (i < 0 || j < 0 || i >= M.w || j >= M.h) ? -1 : salaIdx[j * M.w + i];
  const colorSuelo = M.salas.map(s => mezcla(PISO[s.piso] || PISO.baldosa, s.color || P.roca2, 0.35));

  /* Lámparas del techo: una rejilla holgada dentro de cada sala, solo sobre suelo. */
  const lamparas = [];
  M.salas.forEach((s, k) => {
    const nx = Math.max(1, Math.round(s.w / 6)), ny = Math.max(1, Math.round(s.h / 6));
    for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) {
      const x = s.x + (a + 0.5) * s.w / nx, y = s.y + (b + 0.5) * s.h / ny;
      if (salaDe(Math.floor(x), Math.floor(y)) !== k) continue;
      lamparas.push({ x: x * T, y: y * T, r: Math.max(4.5, Math.min(s.w / nx, s.h / ny) * 0.95) * T, color: s.luz || P.lampara, sala: k, tierra: s.piso === "tierra" });
    }
  });
  /* Las vigas de la galería: cada cuatro filas, de pared a pared. */
  const vigas = [];
  M.salas.forEach((s, k) => {
    if (s.piso !== "tierra") return;
    for (let j = s.y + 2; j < s.y + s.h - 1; j += 4) {
      let i0 = -1;
      for (let i = s.x; i <= s.x + s.w; i++) {
        const es = salaDe(i, j) === k;
        if (es && i0 < 0) i0 = i;
        if (!es && i0 >= 0) { vigas.push({ x0: i0 * T, x1: i * T, y: (j + 0.5) * T }); i0 = -1; }
      }
    }
  });

  /* ================= el horneado de los trozos ================= */
  function pintaLoseta(g, i, j) {
    const c = celda(i, j), k = salaDe(i, j), x = i * T, y = j * T;
    if (k >= 0) {
      const s = M.salas[k], base = colorSuelo[k], r = azar(i, j);
      g.fillStyle = base; g.fillRect(x, y, T, T);
      if (s.piso === "baldosa") {
        g.fillStyle = (i + j) % 2 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.05)"; g.fillRect(x, y, T, T);
        g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(x, y, T, 1.5); g.fillRect(x, y, 1.5, T);
        g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(x + 1.5, y + 1.5, T - 3, 1);
        if (r < 0.12) { g.fillStyle = "rgba(0,0,0,0.12)"; g.beginPath(); g.arc(x + 8 + r * 120, y + 10 + r * 60, 3 + r * 10, 0, 7); g.fill(); }
      } else if (s.piso === "madera") {
        for (let b = 0; b < 4; b++) {
          const yy = y + b * T / 4, off = (azar(j * 4 + b, 7) * T) | 0;
          g.fillStyle = `rgba(0,0,0,${0.03 + azar(i, j * 4 + b) * 0.08})`; g.fillRect(x, yy, T, T / 4);
          g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(x, yy, T, 1);
          if ((i * T + off) % (T * 3) < T) g.fillRect(x + ((i * T + off) % T), yy, 1.2, T / 4);
          g.fillStyle = "rgba(255,230,190,0.05)"; g.fillRect(x, yy + 1, T, 1);
        }
      } else if (s.piso === "metal") {
        g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x, y, T, 1.2); g.fillRect(x, y, 1.2, T);
        g.fillStyle = "rgba(255,255,255,0.07)"; g.fillRect(x + 1.2, y + 1.2, T - 2.4, 1);
        /* Chapa de diamantes. */
        g.fillStyle = "rgba(255,255,255,0.06)";
        for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
          const cx = x + 4 + a * 8 + (b % 2) * 4, cy = y + 4 + b * 8;
          g.save(); g.translate(cx, cy); g.rotate((a + b) % 2 ? 0.8 : -0.8); g.fillRect(-2.5, -0.8, 5, 1.6); g.restore();
        }
        g.fillStyle = "rgba(0,0,0,0.35)";
        for (const [a, b] of [[3, 3], [T - 3, 3], [3, T - 3], [T - 3, T - 3]]) { g.beginPath(); g.arc(x + a, y + b, 1.2, 0, 7); g.fill(); }
      } else {
        /* Tierra: manchas y piedritas. */
        for (let n = 0; n < 5; n++) {
          const a = azar(i, j, n), b = azar(j, i, n + 9);
          g.fillStyle = n % 2 ? "rgba(0,0,0,0.13)" : "rgba(255,220,170,0.06)";
          g.beginPath(); g.ellipse(x + a * T, y + b * T, 3 + a * 6, 2 + b * 4, a * 3, 0, 7); g.fill();
        }
        if (r < 0.35) { g.fillStyle = tono(P.tierra, 0.25); g.beginPath(); g.ellipse(x + 6 + r * 50, y + 20, 2.6, 1.8, 0, 0, 7); g.fill(); g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(x + 4 + r * 50, y + 21.5, 5, 1); }
      }
      return;
    }
    /* Pasillo, puerta de derrumbe o tierra fuera de sala: concreto. */
    g.fillStyle = c === "~" ? P.tierra : PASILLO; g.fillRect(x, y, T, T);
    g.fillStyle = `rgba(0,0,0,${0.04 + azar(i, j) * 0.07})`; g.fillRect(x, y, T, T);
    if ((i + j) % 2 === 0) { g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x, y, T, 1); g.fillRect(x, y, 1, T); }
    /* Bordes amarillos junto a la pared. */
    g.fillStyle = tono(P.lampara, -0.25, 0.55);
    if (!suelo0(i - 1, j)) g.fillRect(x + 3, y, 2.5, T);
    if (!suelo0(i + 1, j)) g.fillRect(x + T - 5.5, y, 2.5, T);
    if (!suelo0(i, j - 1)) g.fillRect(x, y + 3, T, 2.5);
    if (!suelo0(i, j + 1)) g.fillRect(x, y + T - 5.5, T, 2.5);
    if (c === "D") {
      /* Puerta de derrumbe: franjas de peligro y la viga de entibado. */
      g.save(); g.beginPath(); g.rect(x, y, T, T); g.clip();
      g.fillStyle = tono(P.lampara, -0.15, 0.35);
      for (let d = -T; d < T * 2; d += 10) { g.beginPath(); g.moveTo(x + d, y); g.lineTo(x + d + 5, y); g.lineTo(x + d + 5 - T, y + T); g.lineTo(x + d - T, y + T); g.fill(); }
      g.restore();
    }
  }
  function pintaRoca(g, i, j) {
    const x = i * T, y = j * T;
    g.fillStyle = P.roca; g.fillRect(x, y, T, T);
    for (let n = 0; n < 3; n++) {
      const a = azar(i, j, n + 3), b = azar(j, i, n + 5);
      if (a < 0.45) { g.fillStyle = n % 2 ? "rgba(255,240,220,0.025)" : "rgba(0,0,0,0.25)"; g.beginPath(); g.ellipse(x + a * 2 * T, y + b * T, 5 + b * 7, 3 + a * 4, a * 4, 0, 7); g.fill(); }
    }
  }
  /* La pared que mira al sur: una cara de piedra con remate y la sombra en el suelo. */
  function pintaCara(g, i, j) {
    const x = i * T, y = j * T, top = y + T - CARA;
    const k = salaDe(i, j + 1), metal = k >= 0 && M.salas[k].piso === "metal", tierra = k >= 0 && M.salas[k].piso === "tierra";
    const base = tierra ? tono(P.tierra, -0.35) : metal ? tono(P.metal, -0.45) : P.roca2;
    const gr = g.createLinearGradient(0, top, 0, y + T);
    gr.addColorStop(0, tono(base.startsWith("#") ? base : P.roca2, 0.1)); gr.addColorStop(1, base.startsWith("#") ? base : P.roca2);
    g.fillStyle = base; g.fillRect(x, top, T, CARA);
    g.fillStyle = "rgba(255,240,220,0.05)"; g.fillRect(x, top, T, CARA * 0.45);
    if (metal) {
      g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(x + T - 1.5, top, 1.5, CARA);
      g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(x, top + CARA * 0.5, T, 1.2);
      g.fillStyle = "rgba(0,0,0,0.35)"; for (const yy of [top + 4, y + T - 5]) for (const xx of [x + 4, x + T - 5]) { g.beginPath(); g.arc(xx, yy, 1.2, 0, 7); g.fill(); }
    } else {
      /* Bloques de piedra con junta. */
      g.fillStyle = "rgba(0,0,0,0.35)";
      const filas = 3, hb = CARA / filas;
      for (let f = 0; f < filas; f++) {
        g.fillRect(x, top + f * hb, T, 1);
        const off = (f + i) % 2 ? T / 2 : 0;
        g.fillRect(x + off, top + f * hb, 1.2, hb);
      }
      g.fillStyle = "rgba(255,240,220,0.05)";
      for (let f = 0; f < filas; f++) g.fillRect(x, top + f * hb + 1, T, 1);
    }
    /* Remate de arriba y pie oscuro. */
    g.fillStyle = tono(P.roca2, 0.22); g.fillRect(x, top - 2.5, T, 3);
    g.fillStyle = P.borde; g.fillRect(x, top - 3.5, T, 1.2); g.fillRect(x, y + T - 1.5, T, 1.5);
    /* Sombra sobre el suelo de abajo. */
    const sg = g.createLinearGradient(0, y + T, 0, y + T + 12);
    sg.addColorStop(0, "rgba(0,0,0,0.45)"); sg.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = sg; g.fillRect(x, y + T, T, 12);
  }
  /* Bordes de la roca junto al suelo (los lados y el sur): un remate fino. */
  function pintaBordes(g, i, j) {
    const x = i * T, y = j * T;
    g.fillStyle = tono(P.roca2, 0.15);
    if (suelo0(i, j - 1)) { g.fillRect(x, y, T, 4); g.fillStyle = P.borde; g.fillRect(x, y + 4, T, 1.5); g.fillStyle = tono(P.roca2, 0.15); }
    if (suelo0(i - 1, j)) { g.fillRect(x, y, 3, T); }
    if (suelo0(i + 1, j)) { g.fillRect(x + T - 3, y, 3, T); }
    g.fillStyle = "rgba(0,0,0,0.3)";
    if (suelo0(i - 1, j)) g.fillRect(x - 4, y + (suelo0(i - 1, j - 1) ? 0 : T), 4, suelo0(i - 1, j - 1) ? T : 0);
    if (suelo0(i + 1, j)) g.fillRect(x + T, y, 4, T);
  }
  function pintaDecorados(g, x0, y0, x1, y1) {
    /* Rieles de la galería. */
    for (const m of M.objetos) if (m.tipo === "rieles") {
      const ax = m.x * T, ay = m.y * T, w = m.w * T, h = m.h * T;
      if (ax > x1 || ax + w < x0 || ay > y1 || ay + h < y0) continue;
      for (let yy = ay + 4; yy < ay + h; yy += 11) { g.fillStyle = tono(P.tabla, -0.35); g.fillRect(ax - 3, yy, w + 6, 5); g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(ax - 3, yy + 4, w + 6, 1); }
      for (const xx of [ax + 5, ax + w - 8]) { g.fillStyle = P.borde; g.fillRect(xx - 0.5, ay, 4, h); g.fillStyle = tono(P.metal, 0.35); g.fillRect(xx, ay, 3, h); g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(xx, ay, 1, h); }
    }
    /* Marcas en el suelo de algunas salas. */
    const zona = (x, y, w, h) => {
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.rect(x + 5, y + 5, w - 10, h - 10); g.clip("evenodd");
      g.fillStyle = P.borde; g.fillRect(x, y, w, h);
      g.fillStyle = tono(P.lampara, -0.1, 0.75);
      for (let d = -h; d < w + h; d += 12) { g.beginPath(); g.moveTo(x + d, y); g.lineTo(x + d + 6, y); g.lineTo(x + d + 6 - h, y + h); g.lineTo(x + d - h, y + h); g.fill(); }
      g.restore();
    };
    for (const m of M.objetos) {
      if (["generador", "transformador", "jaula", "trituradora"].includes(m.tipo)) zona(m.x * T - 10, m.y * T - 10, m.w * T + 20, m.h * T + 20);
      if (m.tipo === "mesa") {
        /* Alfombra bajo la mesa del Comedor. */
        const ax = m.x * T - 26, ay = m.y * T - 40, w = m.w * T + 52, h = m.h * T + 80;
        g.fillStyle = tono(P.peligro, -0.55, 0.55); g.beginPath(); g.roundRect(ax, ay, w, h, 10); g.fill();
        g.strokeStyle = tono(P.lampara, -0.3, 0.45); g.lineWidth = 2; g.beginPath(); g.roundRect(ax + 6, ay + 6, w - 12, h - 12, 7); g.stroke();
      }
      if (m.tipo === "camilla") {
        const c = { x: (m.x + m.w + 1.6) * T, y: (m.y + m.h / 2) * T };
        g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(c.x - 9, c.y - 3, 18, 6); g.fillRect(c.x - 3, c.y - 9, 6, 18);
      }
    }
    /* El nombre de cada sala, pintado en el suelo como un letrero de plantilla. */
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const s of M.salas) {
      const cx = (s.x + s.w / 2) * T, cy = (s.y + s.h - 0.75) * T;
      if (cx < x0 - 300 || cx > x1 + 300 || cy < y0 - 40 || cy > y1 + 40) continue;
      g.font = "900 14px " + TP_LETRA;
      g.fillStyle = "rgba(0,0,0,0.3)"; g.fillText(s.n.toUpperCase().split("").join(" "), cx + 1, cy + 1);
      g.fillStyle = "rgba(255,240,220,0.16)"; g.fillText(s.n.toUpperCase().split("").join(" "), cx, cy);
    }
  }
  function pintaCharcosDeLuz(g, x0, y0, x1, y1) {
    g.save(); g.globalCompositeOperation = "lighter";
    for (const l of lamparas) {
      if (l.x + l.r < x0 || l.x - l.r > x1 || l.y + l.r < y0 || l.y - l.r > y1) continue;
      const c = hex(l.color), gr = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
      gr.addColorStop(0, rgb(c, l.tierra ? 0.2 : 0.14)); gr.addColorStop(0.55, rgb(c, 0.06)); gr.addColorStop(1, rgb(c, 0));
      g.fillStyle = gr; g.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
    }
    g.restore();
  }
  function hornea(ci, cj, k) {
    const x0 = ci * TROZO * T, y0 = cj * TROZO * T, L = TROZO * T;
    const c = lienzo(L * k, L * k), g = c.getContext("2d");
    g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    const i0 = ci * TROZO - 1, j0 = cj * TROZO - 1, i1 = i0 + TROZO + 2, j1 = j0 + TROZO + 2;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) suelo0(i, j) ? pintaLoseta(g, i, j) : pintaRoca(g, i, j);
    pintaDecorados(g, x0, y0, x0 + L, y0 + L);
    pintaCharcosDeLuz(g, x0, y0, x0 + L, y0 + L);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) if (!suelo0(i, j)) pintaBordes(g, i, j);
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) if (!suelo0(i, j) && suelo0(i, j + 1)) pintaCara(g, i, j);
    return c;
  }
  const trozos = new Map();   // "ci,cj" → { c, k, uso }
  let reloj = 0;
  function trozo(ci, cj, k) {
    const id = ci + "," + cj;
    let t = trozos.get(id);
    if (!t || Math.abs(t.k - k) / k > 0.01) {
      t = { c: hornea(ci, cj, k), k, uso: 0 };
      trozos.set(id, t);
      if (trozos.size > MAX_TROZOS) {
        let viejo = null;
        for (const [a, b] of trozos) if (a !== id && (!viejo || b.uso < trozos.get(viejo).uso)) viejo = a;
        trozos.delete(viejo);
      }
    }
    t.uso = ++reloj;
    return t.c;
  }
  /* La escala a la que se hornea: la del lienzo (con tope), para que copiar
     un trozo sea una copia de píxeles tal cual, sin reescalar (lo caro). */
  const escalaDe = g => {
    const m = g.getTransform ? g.getTransform() : null;
    const s = m ? Math.hypot(m.a, m.b) : dpr;
    return Math.max(0.5, Math.min(3, s));
  };

  /* ================= los objetos ================= */
  /* Caja 3/4: huella (x, y, w, h) en px, altura a en px. */
  function caja(g, x, y, w, h, a, arriba, frente, r = 4) {
    g.fillStyle = "rgba(0,0,0,0.32)"; g.beginPath(); g.roundRect(x - 2, y + h - Math.min(h, 10) + 3, w + 4, Math.min(h, 10) + 2, r); g.fill();
    g.lineWidth = 2; g.strokeStyle = P.borde;
    g.fillStyle = frente; g.beginPath(); g.roundRect(x, y + h - a, w, a, [0, 0, r, r]); g.fill(); g.stroke();
    g.fillStyle = arriba; g.beginPath(); g.roundRect(x, y - a, w, h, r); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(x + r, y - a + 2, w - 2 * r, 1.5);
    g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x + 1, y + h - a + 1, w - 2, 3);
  }
  const borde = (g, w = 2) => { g.lineWidth = w; g.strokeStyle = P.borde; g.stroke(); };
  /* Dibujo fijo de cada tipo. (x, y, w, h, a) en px de mundo. */
  const DIBUJO = {
    pantallas(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, tono(P.metal, -0.35), tono(P.metal, -0.5));
      const n = Math.max(2, Math.round(w / 34)), pw = (w - 10) / n;
      for (let k = 0; k < n; k++) {
        const px = x + 5 + k * pw, py = y + h - a + 4;
        g.fillStyle = P.borde; g.fillRect(px, py, pw - 4, a - 9);
        g.fillStyle = tono(P.maquina, -0.35); g.fillRect(px + 2, py + 2, pw - 8, a - 13);
      }
    },
    consola(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, tono(P.metal, -0.15), tono(P.metal, -0.45));
      const cols = [P.peligro, P.ok, P.lampara, P.maquina];
      for (let k = 0; k < 8; k++) { g.fillStyle = cols[k % 4]; g.beginPath(); g.arc(x + 10 + k * (w - 20) / 7, y - a + h * 0.55, 2.4, 0, 7); g.fill(); }
      g.fillStyle = tono(P.maquina, -0.25); g.fillRect(x + w * 0.3, y - a + 4, w * 0.4, h * 0.3);
    },
    "estante-lab"(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, tono(P.metal, 0.15), tono(P.metal, -0.1));
      const cols = [P.ok, P.maquina, P.topo, P.lampara];
      for (let f = 0; f < 2; f++) for (let k = 0; k < 6; k++) {
        const bx = x + 6 + k * (w - 12) / 6, by = y + h - a + 4 + f * (a / 2 - 2);
        g.fillStyle = cols[(k + f) % 4]; g.globalAlpha = 0.85; g.fillRect(bx, by + 4, 6, a / 2 - 10); g.globalAlpha = 1;
        g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(bx + 1, by + 5, 1.5, a / 2 - 12);
      }
    },
    "mesa-lab"(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, "#cfd6d6", tono(P.metal, -0.2));
      const cols = [P.ok, P.maquina, P.topo];
      for (let k = 0; k < 5; k++) {
        const cx = x + 18 + k * (w - 36) / 4, cy = y - a + h * 0.45;
        g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(cx - 3, cy - 12); g.lineTo(cx + 3, cy - 12); g.lineTo(cx + 7, cy + 4); g.lineTo(cx - 7, cy + 4); g.closePath(); g.fill(); borde(g, 1.2);
        g.fillStyle = cols[k % 3]; g.beginPath(); g.moveTo(cx - 5, cy - 2); g.lineTo(cx + 5, cy - 2); g.lineTo(cx + 7, cy + 4); g.lineTo(cx - 7, cy + 4); g.closePath(); g.fill();
      }
    },
    probetas(g, x, y, w, h, a) {
      g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.ellipse(x + w / 2, y + h - 2, w / 2 + 2, 6, 0, 0, 7); g.fill();
      for (let k = 0; k < 2; k++) {
        const cx = x + w * (0.27 + k * 0.46), r = w * 0.2, top = y + h - a - 6, bot = y + h - 4;
        g.fillStyle = tono(P.metal, -0.3); g.fillRect(cx - r - 2, bot - 6, 2 * r + 4, 8);
        g.fillStyle = "rgba(160,220,230,0.18)"; g.fillRect(cx - r, top, 2 * r, bot - top - 6);
        g.fillStyle = tono(P.ok, -0.1, 0.75); g.fillRect(cx - r, top + (bot - top) * 0.3, 2 * r, (bot - top) * 0.7 - 6);
        g.beginPath(); g.rect(cx - r, top, 2 * r, bot - top - 6); borde(g, 2);
        g.fillStyle = "rgba(255,255,255,0.4)"; g.fillRect(cx - r + 2, top + 2, 2, bot - top - 12);
        g.fillStyle = tono(P.metal, -0.1); g.fillRect(cx - r - 2, top - 5, 2 * r + 4, 6); g.beginPath(); g.rect(cx - r - 2, top - 5, 2 * r + 4, 6); borde(g, 1.5);
      }
    },
    torre(g, x, y, w, h, a) {
      const cx = x + w / 2, rx = w / 2, ry = h * 0.28, bot = y + h - ry, top = bot - a;
      g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(cx, bot + 4, rx + 6, ry + 4, 0, 0, 7); g.fill();
      const gr = g.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, tono("#9fb7bf", -0.45)); gr.addColorStop(0.35, "#9fb7bf"); gr.addColorStop(1, tono("#9fb7bf", -0.55));
      /* Cuerpo con cintura, como las torres de verdad. */
      g.fillStyle = gr; g.beginPath();
      g.moveTo(x, bot); g.quadraticCurveTo(x + w * 0.16, (top + bot) / 2, x + w * 0.08, top);
      g.lineTo(x + w * 0.92, top); g.quadraticCurveTo(x + w * 0.84, (top + bot) / 2, x + w, bot);
      g.ellipse(cx, bot, rx, ry, 0, 0, Math.PI); g.closePath(); g.fill(); borde(g, 2.5);
      g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 1.5;
      for (let k = 1; k < 4; k++) { const yy = top + (bot - top) * k / 4; g.beginPath(); g.ellipse(cx, yy, rx * (0.86 + 0.04 * k), ry * 0.6, 0, 0, Math.PI); g.stroke(); }
      g.fillStyle = tono("#9fb7bf", -0.6); g.beginPath(); g.ellipse(cx, top, rx * 0.84, ry * 0.7, 0, 0, 7); g.fill(); borde(g, 2);
      g.fillStyle = "#0e1517"; g.beginPath(); g.ellipse(cx, top + 1, rx * 0.68, ry * 0.5, 0, 0, 7); g.fill();
      g.fillStyle = P.peligro; g.fillRect(x + w * 0.1, bot - 14, w * 0.8, 4);
    },
    tuberia(g, x, y, w, h, a) {
      const hor = w >= h;
      g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(x, y + h - 2, w, 5);
      const gr = hor ? g.createLinearGradient(0, y - a, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, tono(P.metal, 0.3)); gr.addColorStop(1, tono(P.metal, -0.4));
      g.fillStyle = gr; g.beginPath(); g.roundRect(x, y - a, w, h + a, 5); g.fill(); borde(g);
      g.fillStyle = tono(P.metal, -0.2);
      const n = Math.floor((hor ? w : h) / 24);
      for (let k = 1; k <= n; k++) { if (hor) g.fillRect(x + k * w / (n + 1) - 2, y - a - 2, 4, h + a + 4); else g.fillRect(x - 2, y - a + k * (h + a) / (n + 1) - 2, w + 4, 4); }
    },
    jaula(g, x, y, w, h, a) {
      caja(g, x, y, w, h, 6, tono(P.metal, -0.2), tono(P.metal, -0.5));
      /* Barrotes de atrás, el techo y los de adelante. */
      g.strokeStyle = tono(P.metal, 0.1); g.lineWidth = 2;
      for (let k = 0; k <= 8; k++) { const xx = x + 3 + k * (w - 6) / 8; g.beginPath(); g.moveTo(xx, y - 6); g.lineTo(xx, y - a); g.stroke(); }
      g.fillStyle = tono(P.metal, -0.3); g.fillRect(x - 3, y - a - 8, w + 6, 8); g.beginPath(); g.rect(x - 3, y - a - 8, w + 6, 8); borde(g);
      g.fillStyle = P.lampara; for (let k = 0; k < 6; k++) g.fillRect(x + k * (w / 6) + 2, y - a - 6, w / 12, 4);
      g.strokeStyle = tono(P.metal, 0.25); g.lineWidth = 2.5;
      for (let k = 0; k <= 8; k++) { const xx = x + 3 + k * (w - 6) / 8; g.beginPath(); g.moveTo(xx, y + h - 6); g.lineTo(xx, y + h - 6 - a); g.stroke(); }
      g.strokeStyle = P.borde; g.lineWidth = 1.5; g.strokeRect(x, y + h - 6 - a, w, a);
      /* El cable que la sostiene. */
      g.strokeStyle = tono(P.metal, -0.1); g.lineWidth = 2; g.beginPath(); g.moveTo(x + w / 2, y - a - 8); g.lineTo(x + w / 2, y - a - 40); g.stroke();
    },
    botiquin(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, "#e9ecea", "#c9cecb");
      const cx = x + w / 2, cy = y + h - a / 2;
      g.fillStyle = P.peligro; g.fillRect(cx - 9, cy - 3, 18, 6); g.fillRect(cx - 3, cy - 9, 6, 18);
    },
    camilla(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, "#e9ecea", tono(P.metal, -0.1), 6);
      g.fillStyle = "#cfe6f0"; g.fillRect(x + w * 0.35, y - a + 3, w * 0.6, h - 6);
      g.fillStyle = "#fff"; g.beginPath(); g.roundRect(x + 4, y - a + 4, w * 0.25, h - 8, 4); g.fill(); borde(g, 1.2);
    },
    mesa(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, P.tabla, tono(P.tabla, -0.4), 6);
      g.fillStyle = "rgba(0,0,0,0.15)"; for (let k = 1; k < 4; k++) g.fillRect(x + 3, y - a + k * h / 4, w - 6, 1.5);
      for (let k = 0; k < 6; k++) {
        if (k === 2 || k === 3) continue;   // el centro es del botón
        const cx = x + 22 + k * (w - 44) / 5;
        for (const cy of [y - a + 13, y - a + h - 13]) {
          g.fillStyle = "#e8e2d6"; g.beginPath(); g.ellipse(cx, cy, 8, 5.5, 0, 0, 7); g.fill(); borde(g, 1.2);
          g.fillStyle = tono(P.tabla, -0.2); g.beginPath(); g.ellipse(cx, cy, 4, 2.6, 0, 0, 7); g.fill();
        }
      }
    },
    banco(g, x, y, w, h, a) { caja(g, x, y, w, h, a, tono(P.tabla, -0.1), tono(P.tabla, -0.45), 4); },
    barra(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, tono(P.tabla, 0.1), tono(P.tabla, -0.35));
      for (let k = 0; k < 4; k++) { const cx = x + 14 + k * 26; g.fillStyle = "#e8e2d6"; g.fillRect(cx - 4, y - a + 3, 8, 9); g.beginPath(); g.rect(cx - 4, y - a + 3, 8, 9); borde(g, 1.2); }
    },
    generador(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a * 0.5, tono(P.metal, -0.25), tono(P.metal, -0.5), 6);
      /* Dos cilindros amarillos y el escape. */
      for (let k = 0; k < 2; k++) {
        const cx = x + w * (0.3 + k * 0.4), r = w * 0.16, top = y + h * 0.4 - a, bot = y + h * 0.75 - a * 0.5;
        const gr = g.createLinearGradient(cx - r, 0, cx + r, 0);
        gr.addColorStop(0, tono(P.lampara, -0.45)); gr.addColorStop(0.4, P.lampara); gr.addColorStop(1, tono(P.lampara, -0.5));
        g.fillStyle = gr; g.beginPath(); g.rect(cx - r, top, 2 * r, bot - top); g.fill(); borde(g);
        g.fillStyle = tono(P.lampara, 0.3); g.beginPath(); g.ellipse(cx, top, r, r * 0.4, 0, 0, 7); g.fill(); borde(g);
        g.fillStyle = P.borde; for (let b = 1; b < 4; b++) g.fillRect(cx - r, top + (bot - top) * b / 4, 2 * r, 2);
      }
      g.fillStyle = tono(P.metal, -0.1); g.fillRect(x + w * 0.46, y - a - 12, 9, h * 0.5); g.beginPath(); g.rect(x + w * 0.46, y - a - 12, 9, h * 0.5); borde(g);
      g.fillStyle = P.borde; g.beginPath(); g.ellipse(x + w * 0.46 + 4.5, y - a - 12, 4.5, 2, 0, 0, 7); g.fill();
      /* Medidores. */
      for (let k = 0; k < 3; k++) { const cx = x + 18 + k * 18, cy = y + h - a * 0.25; g.fillStyle = "#e8e2d6"; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill(); borde(g, 1.5); }
    },
    estanteria(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, tono(P.metal, -0.1), tono(P.metal, -0.55));
      for (let f = 0; f < 2; f++) for (let k = 0; k < 5; k++) {
        if (azar(k, f, Math.round(x)) < 0.2) continue;
        const bx = x + 5 + k * (w - 10) / 5, by = y + h - a + 3 + f * (a / 2), bw = (w - 10) / 5 - 4, bh = a / 2 - 6;
        g.fillStyle = azar(k, f, 3) < 0.5 ? tono(P.tabla, 0.15) : tono(P.tabla, -0.1); g.fillRect(bx, by, bw, bh);
        g.beginPath(); g.rect(bx, by, bw, bh); borde(g, 1.2);
        g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(bx + 2, by + bh / 2 - 1, bw - 4, 2);
      }
    },
    cajas(g, x, y, w, h, a) {
      const p = (bx, by, bw, bh, ba) => {
        caja(g, bx, by, bw, bh, ba, tono(P.tabla, 0.12), tono(P.tabla, -0.3), 2);
        g.strokeStyle = tono(P.tabla, -0.5); g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(bx + 2, by + bh - ba + 2); g.lineTo(bx + bw - 2, by + bh - 2); g.moveTo(bx + bw - 2, by + bh - ba + 2); g.lineTo(bx + 2, by + bh - 2); g.stroke();
      };
      p(x, y + h / 2, w / 2, h / 2, a); p(x + w / 2, y + h / 2, w / 2, h / 2, a); p(x + w / 4, y, w / 2, h / 2, a * 1.6);
    },
    montacargas(g, x, y, w, h, a) {
      caja(g, x, y + h * 0.3, w, h * 0.7, a * 0.6, P.lampara, tono(P.lampara, -0.4), 5);
      g.strokeStyle = P.borde; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 6, y - a); g.lineTo(x + 6, y + h * 0.4); g.moveTo(x + w - 6, y - a); g.lineTo(x + w - 6, y + h * 0.4); g.moveTo(x + 4, y - a); g.lineTo(x + w - 4, y - a); g.stroke();
      g.fillStyle = tono(P.metal, -0.1); g.fillRect(x + 8, y - 4, w - 16, 5);
      g.fillStyle = P.borde; for (const xx of [x + 6, x + w - 6]) { g.beginPath(); g.arc(xx, y + h - 2, 5, 0, 7); g.fill(); }
    },
    "panel-herramientas"(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, tono(P.tabla, -0.1), tono(P.tabla, 0.05));
      g.fillStyle = "rgba(0,0,0,0.3)"; for (let k = 0; k < 14; k++) for (let f = 0; f < 3; f++) g.fillRect(x + 4 + k * (w - 8) / 14, y + h - a + 4 + f * (a - 8) / 3, 1.5, 1.5);
      g.strokeStyle = tono(P.metal, 0.25); g.lineWidth = 3; g.lineCap = "round";
      const cy = y + h - a / 2;
      g.beginPath(); g.moveTo(x + 14, cy - 10); g.lineTo(x + 14, cy + 10); g.stroke();
      g.beginPath(); g.arc(x + 32, cy - 6, 5, 0, 7); g.moveTo(x + 32, cy - 1); g.lineTo(x + 32, cy + 12); g.stroke();
      g.beginPath(); g.moveTo(x + 52, cy + 10); g.lineTo(x + 62, cy - 10); g.moveTo(x + 62, cy + 10); g.lineTo(x + 52, cy - 10); g.stroke();
      g.strokeStyle = P.peligro; g.beginPath(); g.moveTo(x + 84, cy + 10); g.lineTo(x + 84, cy - 4); g.stroke();
      g.strokeStyle = tono(P.metal, 0.25); g.beginPath(); g.moveTo(x + 78, cy - 6); g.lineTo(x + 90, cy - 6); g.stroke();
      g.strokeStyle = P.lampara; g.beginPath(); g.moveTo(x + 108, cy + 10); g.lineTo(x + 112, cy - 10); g.lineTo(x + 116, cy + 10); g.stroke();
      g.lineCap = "butt";
    },
    explosivos(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, tono(P.peligro, -0.2), tono(P.peligro, -0.45), 3);
      g.fillStyle = P.lampara; g.beginPath(); const cx = x + w / 2, cy = y + h - a / 2; g.moveTo(cx, cy - 7); g.lineTo(cx + 7, cy + 5); g.lineTo(cx - 7, cy + 5); g.closePath(); g.fill(); borde(g, 1.2);
      g.fillStyle = P.borde; g.fillRect(cx - 0.8, cy - 3, 1.6, 5);
      for (let k = 0; k < 3; k++) { g.fillStyle = tono(P.peligro, 0.1); g.fillRect(x + 6 + k * 14, y - a + 4, 8, h - 8); g.beginPath(); g.rect(x + 6 + k * 14, y - a + 4, 8, h - 8); borde(g, 1); }
    },
    "banco-taller"(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, tono(P.tabla, 0.05), tono(P.metal, -0.4));
      g.fillStyle = tono(P.metal, 0.1); g.fillRect(x + w - 28, y - a - 6, 20, 10); g.beginPath(); g.rect(x + w - 28, y - a - 6, 20, 10); borde(g, 1.5);
      g.fillStyle = tono(P.metal, -0.3); g.fillRect(x + 12, y - a + 6, 30, 5);
    },
    trituradora(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, tono(P.metal, -0.15), tono(P.metal, -0.45), 6);
      /* La tolva y la boca del rodillo. */
      g.fillStyle = tono(P.lampara, -0.2); g.beginPath();
      g.moveTo(x + w * 0.15, y - a - 14); g.lineTo(x + w * 0.85, y - a - 14); g.lineTo(x + w * 0.7, y - a + h * 0.5); g.lineTo(x + w * 0.3, y - a + h * 0.5); g.closePath(); g.fill(); borde(g);
      g.fillStyle = P.borde; g.fillRect(x + w * 0.32, y - a + h * 0.3, w * 0.36, h * 0.18);
    },
    transformador(g, x, y, w, h, a) {
      caja(g, x, y, w, h, a, tono("#5d6f8f", -0.1), tono("#5d6f8f", -0.45), 4);
      g.fillStyle = "rgba(0,0,0,0.3)"; for (let k = 0; k < 7; k++) g.fillRect(x + 6 + k * (w - 12) / 7, y + h - a + 5, 4, a - 10);
      for (let k = 0; k < 3; k++) {
        const cx = x + w * (0.22 + k * 0.28), cy = y - a + h * 0.45;
        g.fillStyle = "#c9b98f"; for (let b = 0; b < 4; b++) { g.beginPath(); g.ellipse(cx, cy - b * 5, 6 - b * 0.6, 2.6, 0, 0, 7); g.fill(); borde(g, 1); }
      }
      g.fillStyle = P.lampara; const cx = x + w / 2, cy = y + h - a / 2;
      g.beginPath(); g.moveTo(cx - 3, cy - 8); g.lineTo(cx + 4, cy - 8); g.lineTo(cx, cy - 1); g.lineTo(cx + 5, cy - 1); g.lineTo(cx - 4, cy + 9); g.lineTo(cx - 1, cy + 1); g.lineTo(cx - 5, cy + 1); g.closePath(); g.fill(); borde(g, 1);
    },
    vagoneta(g, x, y, w, h, a) {
      g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(x + w / 2, y + h - 1, w / 2 + 3, 5, 0, 0, 7); g.fill();
      g.fillStyle = tono(P.metal, -0.35); g.beginPath();
      g.moveTo(x - 3, y - a); g.lineTo(x + w + 3, y - a); g.lineTo(x + w - 2, y + h - 4); g.lineTo(x + 2, y + h - 4); g.closePath(); g.fill(); borde(g);
      g.fillStyle = tono(P.metal, -0.1); g.fillRect(x - 3, y - a - 2, w + 6, 4);
      /* Mineral con brillos. */
      for (let k = 0; k < 6; k++) { g.fillStyle = k % 3 ? tono(P.tierra, -0.2) : "#c8a24a"; g.beginPath(); g.arc(x + 6 + (k % 3) * (w - 12) / 2, y - a - 2 - (k > 2 ? 4 : 0), 5, 0, 7); g.fill(); borde(g, 1); }
      g.fillStyle = P.borde; for (const xx of [x + 6, x + w - 6]) { g.beginPath(); g.arc(xx, y + h - 3, 4, 0, 7); g.fill(); }
    },
    puntal(g, x, y, w, h, a) {
      g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(x + w / 2, y + h, w, 4, 0, 0, 7); g.fill();
      g.fillStyle = tono(P.tabla, -0.15); g.fillRect(x, y + h - a, w, a); g.beginPath(); g.rect(x, y + h - a, w, a); borde(g);
      g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(x + 2, y + h - a + 2, 2, a - 4);
    }
  };
  /* Los objetos horneados como recorte, con su caja de dibujo. */
  const recortes = new Map();
  function recorte(m, k) {
    const r = recortes.get(m);
    if (r && Math.abs(r.k - k) / k < 0.01) return r;
    const x = m.x * T, y = m.y * T, w = m.w * T, h = m.h * T, a = (m.alto || 0) * ALTO;
    const bx = x - 14, by = y - a - 48, bw = w + 28, bh = h + a + 62;
    const c = lienzo(bw * k, bh * k), g = c.getContext("2d");
    g.setTransform(k, 0, 0, k, -bx * k, -by * k);
    (DIBUJO[m.tipo] || ((gg, ...q) => caja(gg, ...q, tono(P.metal, -0.1), tono(P.metal, -0.4))))(g, x, y, w, h, a);
    const nuevo = { c, k, bx, by, bw, bh };
    recortes.set(m, nuevo);
    return nuevo;
  }
  /* Lo que se anima encima de cada objeto. */
  function anima(g, m, t, info) {
    const x = m.x * T, y = m.y * T, w = m.w * T, h = m.h * T, a = (m.alto || 0) * ALTO;
    const apagado = info.apagon;
    if (m.tipo === "pantallas") {
      const n = Math.max(2, Math.round(w / 34)), pw = (w - 10) / n;
      for (let k = 0; k < n; k++) {
        const px = x + 7 + k * pw, py = y + h - a + 6, ww = pw - 8, hh = a - 13;
        const parpadeo = 0.6 + 0.4 * Math.sin(t / 90 + k * 2.1) * Math.sin(t / 37 + k);
        g.fillStyle = apagado ? tono(P.peligro, -0.4, 0.5) : tono(P.maquina, 0.15, 0.55 + 0.3 * parpadeo); g.fillRect(px, py, ww, hh);
        g.strokeStyle = apagado ? P.peligro : tono(P.maquina, 0.6); g.lineWidth = 1; g.beginPath();
        for (let q = 0; q <= 8; q++) { const xx = px + q * ww / 8, yy = py + hh / 2 + Math.sin(t / 300 + q + k * 3) * hh * 0.3; q ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }
        g.stroke();
      }
    } else if (m.tipo === "probetas" || m.tipo === "mesa-lab") {
      g.fillStyle = "rgba(220,255,230,0.6)";
      const n = m.tipo === "probetas" ? 2 : 5;
      for (let k = 0; k < n; k++) for (let b = 0; b < 3; b++) {
        const per = 1800 + b * 400, f = ((t + b * 600 + k * 300) % per) / per;
        const cx = m.tipo === "probetas" ? x + w * (0.27 + k * 0.46) + Math.sin(t / 200 + b) * 3 : x + 18 + k * (w - 36) / 4;
        const base = m.tipo === "probetas" ? y + h - 12 : y - a + h * 0.45 + 2, alto = m.tipo === "probetas" ? a * 0.8 : 14;
        g.beginPath(); g.arc(cx, base - f * alto, 1.6 + b * 0.5, 0, 7); g.fill();
      }
    } else if (m.tipo === "torre") {
      /* Vapor que sube y se abre. */
      const cx = x + w / 2, top = y + h - h * 0.28 - a;
      for (let k = 0; k < 6; k++) {
        const f = ((t / 2600) + k / 6) % 1;
        g.fillStyle = `rgba(230,240,245,${0.32 * (1 - f)})`;
        g.beginPath(); g.arc(cx + Math.sin(f * 5 + k) * 10 * f, top - f * 70, 10 + f * 22, 0, 7); g.fill();
      }
    } else if (m.tipo === "generador") {
      const vib = apagado ? 0 : 1, f = Math.sin(t / 22) * vib;
      g.fillStyle = apagado ? "rgba(0,0,0,0)" : `rgba(255,200,97,${0.2 + 0.12 * Math.sin(t / 140)})`;
      g.beginPath(); g.ellipse(x + w / 2, y + h * 0.5 - a * 0.5, w * 0.55, h * 0.45, 0, 0, 7); g.fill();
      for (let k = 0; k < 3; k++) {
        const cx = x + 18 + k * 18, cy = y + h - a * 0.25, ang = -2.4 + 1.6 * (0.5 + 0.5 * Math.sin(t / 700 + k * 1.3)) + f * 0.08;
        g.strokeStyle = P.peligro; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang) * 5, cy + Math.sin(ang) * 5); g.stroke();
      }
      /* Humo del escape. */
      for (let k = 0; k < 3 && vib; k++) {
        const q = ((t / 1400) + k / 3) % 1;
        g.fillStyle = `rgba(60,55,50,${0.35 * (1 - q)})`; g.beginPath(); g.arc(x + w * 0.46 + 4.5 + q * 8, y - a - 14 - q * 34, 4 + q * 9, 0, 7); g.fill();
      }
    } else if (m.tipo === "transformador") {
      const s = Math.floor(t / 90);
      if (azar(s, 3, Math.round(x)) < 0.18) {
        const k = Math.floor(azar(s, 5) * 3), cx = x + w * (0.22 + k * 0.28), cy = y - a + h * 0.45 - 16;
        g.strokeStyle = "#cfe8ff"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy);
        for (let q = 1; q < 5; q++) g.lineTo(cx + (azar(s, q) - 0.5) * 16, cy - q * 4);
        g.stroke();
      }
    } else if (m.tipo === "trituradora") {
      const cx = x + w / 2, cy = y - a + h * 0.39, r = h * 0.12;
      g.save(); g.translate(cx, cy); g.rotate(t / 300 % (Math.PI * 2));
      g.strokeStyle = tono(P.metal, 0.3); g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(-r * 2, 0); g.lineTo(r * 2, 0); g.stroke(); }
      g.restore();
    } else if (m.tipo === "jaula") {
      const on = Math.floor(t / 600) % 2 === 0;
      g.fillStyle = on ? P.lampara : tono(P.lampara, -0.6); g.beginPath(); g.arc(x - 6, y - a - 4, 4, 0, 7); g.fill();
      if (on) { g.fillStyle = tono(P.lampara, 0, 0.25); g.beginPath(); g.arc(x - 6, y - a - 4, 12, 0, 7); g.fill(); }
    }
  }
  function pintaObjeto(g, m, t, info) {
    const k = escalaDe(g), r = recorte(m, k);
    let dx = 0;
    if (m.tipo === "generador" && !info.apagon) dx = Math.sin(t / 22) * 0.7;
    const tm = g.getTransform ? g.getTransform() : null;
    if (tm && !tm.b && !tm.c && Math.abs(tm.a - r.k) < 1e-6) {
      /* Sin escala: copia de píxeles. */
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(r.c, Math.round(tm.e + (r.bx + dx) * r.k), Math.round(tm.f + r.by * r.k));
      g.restore();
    } else g.drawImage(r.c, r.bx + dx, r.by, r.bw, r.bh);
    anima(g, m, t, info);
  }

  /* ================= lo vivo ================= */
  /* Un aparato de pared o de pie: estaciones, el cuadro eléctrico, los paneles, la radio. */
  function aparato(g, o, cuerpo, pantalla, icono) {
    const c = pxTp(o), lado = o.mira === "e" || o.mira === "o";
    const w = lado ? 14 : 24, h = lado ? 22 : 12, a = lado ? 18 : 22;
    const x = c.x - w / 2 + (o.mira === "o" ? 10 : o.mira === "e" ? -10 : 0), y = c.y - h - (lado ? -6 : 8);
    caja(g, x, y, w, h, a, tono(cuerpo, 0.1), cuerpo, 3);
    g.fillStyle = P.borde; g.fillRect(x + 3, y + h - a + 3, w - 6, a - 8);
    g.fillStyle = pantalla; g.fillRect(x + 4, y + h - a + 4, w - 8, a - 10);
    if (icono) icono(g, x + w / 2, y + h - a / 2 - 1);
    return { x: c.x, y: y - a };
  }
  const rayo = (g, cx, cy, col = P.lampara) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx - 2, cy - 6); g.lineTo(cx + 3, cy - 6); g.lineTo(cx, cy - 1); g.lineTo(cx + 3, cy - 1); g.lineTo(cx - 3, cy + 6); g.lineTo(cx - 1, cy + 1); g.lineTo(cx - 4, cy + 1); g.closePath(); g.fill(); };
  const antena = (g, cx, cy) => { g.strokeStyle = P.lampara; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx, cy + 5); g.lineTo(cx, cy - 4); g.stroke(); for (const r of [3, 6]) { g.beginPath(); g.arc(cx, cy - 4, r, -Math.PI * 0.8, -Math.PI * 0.2); g.stroke(); } };
  const ojo = (g, cx, cy) => { g.fillStyle = tono(P.maquina, 0.6); g.beginPath(); g.ellipse(cx, cy, 6, 3.5, 0, 0, 7); g.fill(); g.fillStyle = P.borde; g.beginPath(); g.arc(cx, cy, 2, 0, 7); g.fill(); };
  /* El aviso de que algo pide atención: un rombo que flota y un aro en el suelo. */
  function aviso(g, c, tope, col, t, fase = 0) {
    const p = 0.5 + 0.5 * Math.sin(t / 260 + fase);
    g.strokeStyle = tono(col, 0, 0.35 + 0.4 * p); g.lineWidth = 2.5;
    g.beginPath(); g.ellipse(c.x, c.y, 16 + p * 4, 7 + p * 2, 0, 0, 7); g.stroke();
    const yy = tope - 12 - p * 5;
    g.fillStyle = col; g.beginPath(); g.moveTo(c.x, yy - 8); g.lineTo(c.x + 6, yy); g.lineTo(c.x, yy + 8); g.lineTo(c.x - 6, yy); g.closePath(); g.fill(); borde(g, 1.5);
    g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.moveTo(c.x, yy - 5); g.lineTo(c.x + 2.5, yy - 1); g.lineTo(c.x, yy); g.closePath(); g.fill();
  }
  function estacion(g, e, i, mia, t, info) {
    const pant = info.apagon ? tono(P.maquina, -0.6) : mia ? tono(P.lampara, -0.05, 0.85 + 0.15 * Math.sin(t / 200 + i)) : tono(P.maquina, 0.1, 0.8);
    const tope = aparato(g, e, tono(P.metal, -0.35), pant, null);
    if (mia) aviso(g, pxTp(e), tope.y, P.lampara, t, i);
  }
  function sabotajeVivo(o, B, tipo, idx) {
    if (!B || B.tipo !== tipo) return false;
    if (tipo === "gen") return !B.paneles || !B.paneles[idx];
    return true;
  }
  function boton(g, t) {
    const b = pxTp(M.boton), sobre = M.objetos.find(m => M.boton.x >= m.x && M.boton.x <= m.x + m.w && M.boton.y >= m.y && M.boton.y <= m.y + m.h);
    const lift = sobre ? (sobre.alto || 0) * ALTO : 0, y = b.y - lift;
    g.fillStyle = tono(P.metal, -0.4); g.beginPath(); g.ellipse(b.x, y + 3, 15, 8, 0, 0, 7); g.fill(); borde(g);
    g.fillStyle = tono(P.metal, -0.2); g.fillRect(b.x - 15, y - 3, 30, 6); g.beginPath(); g.ellipse(b.x, y - 3, 15, 8, 0, 0, 7); g.fill(); borde(g);
    g.fillStyle = tono(P.peligro, -0.45); g.beginPath(); g.ellipse(b.x, y - 5, 11, 6, 0, 0, 7); g.fill();
    const gr = g.createRadialGradient(b.x - 3, y - 11, 1, b.x, y - 7, 11);
    gr.addColorStop(0, tono(P.peligro, 0.5)); gr.addColorStop(1, P.peligro);
    g.fillStyle = gr; g.beginPath(); g.ellipse(b.x, y - 7, 10, 8, 0, Math.PI, 0); g.ellipse(b.x, y - 6, 10, 4, 0, 0, Math.PI); g.fill(); borde(g, 1.5);
    g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.ellipse(b.x - 4, y - 11, 3, 1.8, -0.4, 0, 7); g.fill();
    const p = 0.5 + 0.5 * Math.sin(t / 400);
    g.fillStyle = tono(P.peligro, 0.2, 0.08 + 0.1 * p); g.beginPath(); g.ellipse(b.x, y - 4, 22 + p * 4, 13 + p * 2, 0, 0, 7); g.fill();
  }
  function madriguera(g, tn, i, t, info) {
    const c = pxTp(tn);
    g.fillStyle = tono(P.tierra, -0.1); g.beginPath(); g.ellipse(c.x, c.y + 1, 18, 11, 0, 0, 7); g.fill();
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + i; g.fillStyle = tono(P.tierra, k % 2 ? 0.12 : -0.25); g.beginPath(); g.ellipse(c.x + Math.cos(a) * 16, c.y + Math.sin(a) * 9 + 1, 4, 3, 0, 0, 7); g.fill(); }
    g.fillStyle = "#050302"; g.beginPath(); g.ellipse(c.x, c.y + 1, 10, 6, 0, 0, 7); g.fill();
    g.fillStyle = "rgba(0,0,0,0.5)"; g.beginPath(); g.ellipse(c.x, c.y + 2, 7, 4, 0, 0, 7); g.fill();
    if (info.topo) {
      const p = 0.5 + 0.5 * Math.sin(t / 300 + i);
      g.strokeStyle = info.tunel === i ? P.lampara : tono(P.topo, 0.2, 0.45 + 0.35 * p); g.lineWidth = info.tunel === i ? 3 : 2;
      g.setLineDash([5, 4]); g.lineDashOffset = -t / 60; g.beginPath(); g.ellipse(c.x, c.y + 1, 22, 14, 0, 0, 7); g.stroke(); g.setLineDash([]);
      g.fillStyle = P.topo; g.font = "800 9px " + TP_LETRA; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(tn.red + 1), c.x, c.y - 17);
    }
  }
  function derrumbe(g, pt, t) {
    const x = pt.x * T, y = pt.y * T, w = pt.w * T, h = pt.h * T, n = Math.max(4, Math.round((w + h) / 12));
    g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(x + w / 2, y + h - 2, w / 2 + 6, 8, 0, 0, 7); g.fill();
    for (let k = 0; k < n; k++) {
      const a = azar(k, Math.round(x), 11), b = azar(k, Math.round(y), 13), r = 7 + a * 7;
      const cx = x + 4 + a * (w - 8), cy = y + h - 4 - b * (h - 4) - (k % 3) * 7;
      g.fillStyle = tono(P.roca2, 0.05 + a * 0.25); g.beginPath(); g.ellipse(cx, cy, r, r * 0.8, a, 0, 7); g.fill(); borde(g, 1.5);
      g.fillStyle = "rgba(255,240,220,0.12)"; g.beginPath(); g.ellipse(cx - r * 0.3, cy - r * 0.35, r * 0.35, r * 0.2, 0, 0, 7); g.fill();
    }
    /* Polvo que cae. */
    for (let k = 0; k < 4; k++) { const f = ((t / 900) + k / 4) % 1; g.fillStyle = `rgba(200,180,150,${0.25 * (1 - f)})`; g.beginPath(); g.arc(x + w * azar(k, 3), y - 10 + f * 30, 2 + f * 3, 0, 7); g.fill(); }
    /* La viga de entibado partida. */
    g.strokeStyle = tono(P.tabla, -0.1); g.lineWidth = 4;
    g.beginPath(); g.moveTo(x - 4, y + 4); g.lineTo(x + w * 0.45, y - 6); g.moveTo(x + w * 0.55, y - 2); g.lineTo(x + w + 4, y + 6); g.stroke();
  }
  function camara(g, cam, t) {
    const c = pxTp(cam);
    g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.ellipse(c.x, c.y + 2, 6, 3, 0, 0, 7); g.fill();
    g.fillStyle = tono(P.metal, -0.2); g.fillRect(c.x - 1.5, c.y - 30, 3, 31);
    g.fillStyle = tono(P.metal, -0.4); g.beginPath(); g.roundRect(c.x - 8, c.y - 38, 16, 9, 2); g.fill(); borde(g, 1.5);
    g.fillStyle = P.borde; g.beginPath(); g.arc(c.x + 6, c.y - 33.5, 3, 0, 7); g.fill();
    const on = Math.floor(t / 700) % 2 === 0;
    g.fillStyle = on ? P.peligro : tono(P.peligro, -0.6); g.beginPath(); g.arc(c.x - 4, c.y - 34, 1.8, 0, 7); g.fill();
    if (on) { g.fillStyle = tono(P.peligro, 0, 0.3); g.beginPath(); g.arc(c.x - 4, c.y - 34, 6, 0, 7); g.fill(); }
  }

  /* ================= las capas ================= */
  function capas(vista, t, info = {}) {
    const V = vista || { x0: 0, y0: 0, x1: M.w * T, y1: M.h * T };
    const dentro = (x0, y0, x1, y1) => x1 >= V.x0 - 60 && x0 <= V.x1 + 60 && y1 >= V.y0 - 60 && y0 <= V.y1 + 120;
    const pend = new Set(info.pendientes || []), cerr = info.cerradas, B = info.sabotaje;
    const ordenables = [];
    for (const m of M.objetos) {
      if (!m.alto) continue;   // lo plano (rieles) va horneado en el suelo
      const x = m.x * T, y = m.y * T;
      if (!dentro(x, y - m.alto * ALTO - 60, x + m.w * T, y + m.h * T)) continue;
      ordenables.push({ y: y + m.h * T, pinta: g => pintaObjeto(g, m, t, info) });
    }
    /* El botón va justo después del objeto sobre el que está (la mesa), no según su propia y. */
    const sobre = M.objetos.find(m => M.boton.x >= m.x && M.boton.x <= m.x + m.w && M.boton.y >= m.y && M.boton.y <= m.y + m.h);
    ordenables.push({ y: sobre ? (sobre.y + sobre.h) * T + 0.01 : M.boton.y * T, pinta: g => boton(g, t) });
    M.estaciones.forEach((e, i) => {
      const c = pxTp(e);
      if (!dentro(c.x - T, c.y - T * 2, c.x + T, c.y + T)) return;
      ordenables.push({ y: c.y - 2, pinta: g => estacion(g, e, i, pend.has(i), t, info) });
    });
    /* Los puntos de reparación y de vigilancia. */
    const puntos = [
      [M.luces, "luces", 0, tono(P.metal, -0.45), (g, x, y) => rayo(g, x, y)],
      [M.radio, "radio", 0, tono(P.metal, -0.45), antena],
      [M.vigilancia, "", 0, tono(P.metal, -0.45), ojo],
      ...(M.paneles || []).map((pn, i) => [pn, "gen", i, tono(P.lampara, -0.5), (g, x, y) => rayo(g, x, y, P.texto)])
    ];
    for (const [o, tipo, idx, cuerpo, ico] of puntos) {
      if (!o) continue;
      const c = pxTp(o);
      if (!dentro(c.x - T, c.y - T * 2, c.x + T, c.y + T)) continue;
      const vivo = tipo && sabotajeVivo(o, B, tipo, idx);
      ordenables.push({ y: c.y - 2, pinta: g => {
        const pant = vivo ? tono(P.peligro, 0, 0.6 + 0.4 * Math.sin(t / 120)) : tono(P.maquina, -0.2);
        const tope = aparato(g, { ...o, mira: o.mira || "s" }, cuerpo, pant, ico);
        if (vivo) aviso(g, c, tope.y, P.peligro, t);
      } });
    }
    for (const pt of M.puertas || []) {
      if (!cerr || !cerr.has(pt.id)) continue;
      if (!dentro(pt.x * T, pt.y * T - T, (pt.x + pt.w) * T, (pt.y + pt.h) * T)) continue;
      ordenables.push({ y: (pt.y + pt.h) * T, pinta: g => derrumbe(g, pt, t) });
    }
    for (const cam of M.camaras || []) {
      const c = pxTp(cam);
      if (dentro(c.x - 10, c.y - 40, c.x + 10, c.y + 4)) ordenables.push({ y: c.y, pinta: g => camara(g, cam, t) });
    }

    function suelo(g) {
      const k = escalaDe(g), L = TROZO * T;
      const ci0 = Math.max(0, Math.floor(V.x0 / L)), cj0 = Math.max(0, Math.floor(V.y0 / L));
      const ci1 = Math.min(Math.ceil(M.w / TROZO) - 1, Math.floor(V.x1 / L)), cj1 = Math.min(Math.ceil(M.h / TROZO) - 1, Math.floor(V.y1 / L));
      /* Fuera de la planta (márgenes): roca lisa. Dentro, los trozos la traen. */
      g.fillStyle = P.roca;
      if (V.x0 < 0) g.fillRect(V.x0 - 4, V.y0 - 4, -V.x0 + 4, V.y1 - V.y0 + 8);
      if (V.y0 < 0) g.fillRect(V.x0 - 4, V.y0 - 4, V.x1 - V.x0 + 8, -V.y0 + 4);
      if (V.x1 > M.w * T) g.fillRect(M.w * T, V.y0 - 4, V.x1 - M.w * T + 4, V.y1 - V.y0 + 8);
      if (V.y1 > M.h * T) g.fillRect(V.x0 - 4, M.h * T, V.x1 - V.x0 + 8, V.y1 - M.h * T + 4);
      const m = g.getTransform ? g.getTransform() : null, recto = m && !m.b && !m.c && Math.abs(m.a - k) < 1e-6;
      if (recto) {
        /* Sin escala: se copia en píxeles enteros del lienzo. */
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        const ox = Math.round(m.e), oy = Math.round(m.f);
        for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) g.drawImage(trozo(ci, cj, k), ox + Math.round(ci * L * k), oy + Math.round(cj * L * k));
        g.restore();
      } else for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) g.drawImage(trozo(ci, cj, k), ci * L, cj * L, L, L);
      /* Hornea por adelantado un trozo vecino por cuadro, para no dar un tirón al cruzar de uno a otro. */
      if (trozos.size < MAX_TROZOS) {
        const nI = Math.ceil(M.w / TROZO), nJ = Math.ceil(M.h / TROZO);
        busca: for (let cj = cj0 - 1; cj <= cj1 + 1; cj++) for (let ci = ci0 - 1; ci <= ci1 + 1; ci++) {
          if (ci < 0 || cj < 0 || ci >= nI || cj >= nJ || trozos.has(ci + "," + cj)) continue;
          trozo(ci, cj, k); break busca;
        }
      }
      /* Las madrigueras. */
      M.tuneles.forEach((tn, i) => { const c = pxTp(tn); if (dentro(c.x - 30, c.y - 30, c.x + 30, c.y + 30)) madriguera(g, tn, i, t, info); });
      /* Un derrumbe a punto (abierto): nada; cerrado: sombra de polvo en el suelo. */
      for (const pt of M.puertas || []) if (cerr && cerr.has(pt.id)) { g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(pt.x * T - 6, pt.y * T - 6, pt.w * T + 12, pt.h * T + 12); }
    }
    function techo(g) {
      /* Vigas de la galería. */
      for (const v of vigas) {
        if (!dentro(v.x0, v.y - 40, v.x1, v.y + 10)) continue;
        const y = v.y - 34;
        g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(v.x0, v.y + 4, v.x1 - v.x0, 5);
        g.fillStyle = tono(P.tabla, -0.2); g.fillRect(v.x0 - 4, y, v.x1 - v.x0 + 8, 9); g.beginPath(); g.rect(v.x0 - 4, y, v.x1 - v.x0 + 8, 9); borde(g);
        g.fillStyle = "rgba(255,255,255,0.12)"; g.fillRect(v.x0 - 2, y + 1.5, v.x1 - v.x0 + 4, 1.5);
      }
      /* Lámparas colgadas, con su halo. Con apagón se apagan y queda la luz de emergencia. */
      for (const l of lamparas) {
        if (!dentro(l.x - 40, l.y - 80, l.x + 40, l.y + 10)) continue;
        const y = l.y - 92, on = !info.apagon;
        g.strokeStyle = P.borde; g.lineWidth = 1.2; g.beginPath(); g.moveTo(l.x, y - 30); g.lineTo(l.x, y - 6); g.stroke();
        if (on) {
          g.save(); g.globalCompositeOperation = "lighter";
          const gr = g.createRadialGradient(l.x, y + 2, 0, l.x, y + 2, 34);
          gr.addColorStop(0, rgb(hex(l.color), 0.35)); gr.addColorStop(1, rgb(hex(l.color), 0));
          g.fillStyle = gr; g.fillRect(l.x - 34, y - 32, 68, 68); g.restore();
        }
        g.fillStyle = on ? tono(l.color, 0.4) : tono(P.metal, -0.5); g.beginPath(); g.arc(l.x, y + 1, 4, 0, Math.PI); g.fill();
        g.fillStyle = l.tierra ? tono(P.metal, -0.3) : tono(P.maquina, -0.35); g.beginPath(); g.moveTo(l.x - 9, y + 1); g.lineTo(l.x - 4, y - 7); g.lineTo(l.x + 4, y - 7); g.lineTo(l.x + 9, y + 1); g.closePath(); g.fill(); borde(g, 1.2);
      }
      if (info.apagon) {
        g.fillStyle = "rgba(4,4,10,0.55)"; g.fillRect(V.x0 - 4, V.y0 - 4, V.x1 - V.x0 + 8, V.y1 - V.y0 + 8);
        /* Luz de emergencia: un giro rojo junto al cuadro eléctrico. */
        const c = pxTp(M.luces), a = t / 400;
        g.save(); g.globalCompositeOperation = "lighter";
        const gr = g.createRadialGradient(c.x, c.y - 40, 0, c.x, c.y - 40, 140);
        gr.addColorStop(0, tono(P.peligro, 0, 0.25 + 0.15 * Math.sin(a * 3))); gr.addColorStop(1, tono(P.peligro, 0, 0));
        g.fillStyle = gr; g.fillRect(c.x - 140, c.y - 180, 280, 280); g.restore();
      }
    }
    return {
      suelo,
      ordenables,
      techo,
      luces: (info.apagon ? [] : lamparas.map(l => ({ x: l.x, y: l.y, r: l.r, color: l.color })))
        .concat(info.apagon && M.luces ? [{ x: M.luces.x * T, y: M.luces.y * T, r: 4 * T, color: P.peligro }] : [])
    };
  }

  /* ================= el minimapa ================= */
  let base = null;
  function hornearBase(w, h) {
    const c = lienzo(w, h), g = c.getContext("2d"), k = w / (M.w * T);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = "rgba(10,8,6,0.94)"; g.fillRect(0, 0, M.w * T, M.h * T);
    for (let j = 0; j < M.h; j++) for (let i = 0; i < M.w; i++) {
      if (!suelo0(i, j)) continue;
      const s = salaDe(i, j);
      g.fillStyle = s >= 0 ? mezcla(M.salas[s].luz || P.lampara, colorSuelo[s], 0.55) : celda(i, j) === "D" ? tono(P.lampara, -0.35) : tono(PASILLO, 0.05);
      g.fillRect(i * T - 0.5, j * T - 0.5, T + 1, T + 1);
    }
    /* Contorno de la roca. */
    g.fillStyle = P.borde;
    for (let j = 0; j < M.h; j++) for (let i = 0; i < M.w; i++) {
      if (suelo0(i, j)) continue;
      if (suelo0(i, j + 1)) g.fillRect(i * T, (j + 1) * T - 10, T, 10);
      if (suelo0(i, j - 1)) g.fillRect(i * T, j * T, T, 6);
      if (suelo0(i + 1, j)) g.fillRect((i + 1) * T - 6, j * T, 6, T);
      if (suelo0(i - 1, j)) g.fillRect(i * T, j * T, 6, T);
    }
    for (const m of M.objetos) { if (!m.solido) continue; g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(m.x * T, m.y * T, m.w * T, m.h * T); }
    const pb = pxTp(M.boton); g.fillStyle = P.peligro; g.beginPath(); g.arc(pb.x, pb.y, 16, 0, 7); g.fill();
    return c;
  }
  /* El mapa completo, encima del juego (tecla M). `canvas` ya tiene su tamaño. */
  function minimapa(canvas, { yo = null, pendientes = [], sabotaje = null, vistas = null, cerradas = null } = {}) {
    const k = canvas.width / (M.w * T), c = canvas.getContext("2d");
    if (!base || base.width !== canvas.width) base = hornearBase(canvas.width, canvas.height);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); c.drawImage(base, 0, 0);
    c.setTransform(k, 0, 0, k, 0, 0);
    /* Salas aún no visitadas: más apagadas. */
    if (vistas) M.salas.forEach((s, i) => { if (!vistas.has(i)) { c.fillStyle = "rgba(10,8,6,0.45)"; c.fillRect(s.x * T, s.y * T, s.w * T, s.h * T); } });
    for (const pt of M.puertas || []) if (cerradas && cerradas.has(pt.id)) { c.fillStyle = P.peligro; c.fillRect(pt.x * T - 8, pt.y * T - 8, pt.w * T + 16, pt.h * T + 16); }
    const px = 1 / k, t = (typeof performance !== "undefined" ? performance.now() : 0);
    c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `800 ${Math.round(11 * px)}px ${TP_LETRA}`;
    for (const s of M.salas) {
      const cx = (s.x + s.w / 2) * T, cy = (s.y + s.h / 2) * T;
      c.fillStyle = "rgba(0,0,0,0.55)"; c.fillText(s.n, cx + px, cy + px);
      c.fillStyle = P.texto; c.fillText(s.n, cx, cy);
    }
    const punto = (o, col, r) => { const p0 = pxTp(o); c.fillStyle = col; c.strokeStyle = P.borde; c.lineWidth = 2 * px; c.beginPath(); c.arc(p0.x, p0.y, r * px, 0, 7); c.fill(); c.stroke(); };
    for (const i of pendientes) if (M.estaciones[i]) punto(M.estaciones[i], P.lampara, 5);
    const B = sabotaje, pul = 5 + 2 * Math.sin(t / 200);
    if (B && B.tipo === "luces") punto(M.luces, P.peligro, pul);
    if (B && B.tipo === "radio" && M.radio) punto(M.radio, P.peligro, pul);
    if (B && B.tipo === "gen") (M.paneles || []).forEach((pn, i) => { if (!B.paneles || !B.paneles[i]) punto(pn, P.peligro, pul); });
    if (yo) { c.fillStyle = yo.color; c.strokeStyle = P.texto; c.lineWidth = 2.5 * px; c.beginPath(); c.arc(yo.x, yo.y, 7 * px, 0, 7); c.fill(); c.stroke(); }
  }

  return { capas, minimapa, dpr, lamparas };
}
