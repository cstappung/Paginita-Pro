/* ============================================================
   El Topo — el escenario: junta el terreno, los muebles y lo vivo.

   La pantalla (`topo.js`) pide las capas de lo que se ve y las junta con
   los personajes. El contrato está en `docs/claude/juegos/topo-rediseno.md`
   §8:

     const esc = crearEscenario(TP_PLANTA, { dpr });
     const c = esc.capas(vista, t, info);
     c.suelo(g)          // suelo, paredes, marcas: debajo de todos
     c.ordenables        // [{ y, pinta(g) }]: lo que tiene altura; la
                         //   pantalla lo ordena por `y` junto con las personas
     c.techo(g)          // lo que tapa a las personas (faroles, polen)
     c.luces             // [{ x, y, r, color }]
     esc.minimapa(canvas, { yo, pendientes, sabotaje, vistas, cerradas })

   `g` llega ya en coordenadas de mundo (px). `vista = { x0, y0, x1, y1 }`
   es el rectángulo visible, para no pintar de más.
   `info = { apagon, cerradas, pendientes, topo, tunel, sabotaje, yo, miran }`.

   - El terreno (topo-cueva.js) se hornea en trozos de `TROZO` casillas a la
     escala de la cámara. Los vecinos se hornean **de a poco** (`PRESUPUESTO`
     ms por cuadro) para no dar un tirón al caminar.
   - Cada mueble y cada estación se hornea una vez como recorte
     (topo-huerta.js) y encima se dibuja lo que se mueve.
   ============================================================ */
import { TP_TILE as T, pxTp } from "./topo-mapa.js";
import { TP_LETRA } from "./topo-estilo.js";
import { TINTA, TAU, alfa, azarMano, cordon, granoPapel, linea, mezcla, ovalo, trazo } from "./topo-mano.js";
import { crearCueva, H, PISOS } from "./topo-cueva.js";
import { MARGEN, MUEBLE, PUESTO, PUESTO_VIVO, VIVO, bicho, camara, derrumbe, farol, hoyo, luciernaga, rabanito } from "./topo-huerta.js";

const TROZO = 12;            // casillas por lado de cada trozo horneado
const MAX_TROZOS = 16;       // cuántos se guardan a la vez (~2 pantallas)
const PRESUPUESTO = 5;       // ms por cuadro para hornear por adelantado
const ALTO = T * 0.55;       // px de mundo por unidad de `alto`
const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

export function crearEscenario(planta, { dpr = 1 } = {}) {
  const M = planta, cueva = crearCueva(M);

  /* Faroles: una rejilla holgada dentro de cada sala, solo sobre suelo. */
  const lamparas = [];
  M.salas.forEach((s, k) => {
    const nx = Math.max(1, Math.round(s.w / 7.5)), ny = Math.max(1, Math.round(s.h / 8));
    for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) {
      const x = s.x + (a + 0.5) * s.w / nx, y = s.y + (b + 0.5) * s.h / ny + 0.6;
      /* El farol cuelga unas tres casillas más arriba: que no le tape la cara a un mueble. */
      const tapa = M.objetos.some(m => m.w * m.h > 2 && x > m.x - 0.4 && x < m.x + m.w + 0.4 && y - 2.6 > m.y - (m.alto || 0) * 0.55 - 0.6 && y - 2.6 < m.y + m.h) || M.estaciones.some(e => Math.abs(e.x - x) < 1.5 && y - 2.8 > e.y - 2 && y - 2.8 < e.y + 0.4);
      if (!cueva.suelo(Math.floor(x), Math.floor(y))) continue;
      lamparas.push({ x: x * T, y: y * T, r: Math.max(3.4, Math.min(s.w / nx, s.h / ny) * 0.62) * T, color: s.luz || H.luz, sala: k, tapa });
    }
  });
  /* Los paseos de los bichos: tramos rectos y libres, uno por sala y algunos pasillos. */
  const paseos = [];
  const paseo = (x0, y0, x1, y1) => {
    let mejor = null;
    for (let j = y0; j < y1; j++) { let a = -1; for (let i = x0; i <= x1; i++) { const l = i < x1 && cueva.libre(i, j); if (l && a < 0) a = i; if (!l && a >= 0) { const n = i - a, q = n + azarMano(i, j, 5) * 2.4; if (n >= 3 && (!mejor || q > mejor.q)) mejor = { q, x0: a, x1: i, y: j }; a = -1; } } }
    if (mejor) paseos.push({ x0: (mejor.x0 + 0.5) * T, x1: (mejor.x1 - 0.5) * T, y: (mejor.y + 0.62) * T, k: paseos.length });
  };
  for (const s of M.salas) paseo(s.x, s.y + 1, s.x + s.w, s.y + s.h);
  for (const [a, b, c, d] of [[12, 20, 22, 24], [40, 22, 47, 24], [40, 14, 50, 15], [23, 43, 28, 45], [13, 6, 19, 8]]) paseo(a, b, c, d);

  /* ================= el terreno, horneado ================= */
  /* Los rieles y la luz de los faroles van pintados en el suelo. */
  function encima(g, x0, y0, x1, y1) {
    for (const m of M.objetos) if (m.tipo === "rieles") {
      const ax = m.x * T, ay = m.y * T, w = m.w * T, h = m.h * T;
      if (ax > x1 || ax + w < x0 || ay > y1 || ay + h < y0) continue;
      for (let yy = ay - 6, i = 0; yy < ay + h; yy += 15, i++) { g.save(); g.translate(ax + w / 2, yy + 3); g.rotate((azarMano(i, 3) - 0.5) * 0.16); g.beginPath(); g.roundRect(-w / 2 - 7, -3.6, w + 14, 7.4, 3); g.fillStyle = i % 3 ? H.madera : H.maderaCla; g.fill(); trazo(g, 1.8); g.restore(); }
      for (const xx of [ax + 6, ax + w - 6]) cordon(g, () => linea(g, xx, ay - 14, xx, ay + h, Math.round(xx), 0.01), 3.4, "#e9c58f", 3);
    }
    for (const m of M.objetos) if (m.tipo === "mesa") {
      /* La alfombra redonda de La Gran Sopa. */
      const cx = (m.x + m.w / 2) * T, cy = (m.y + m.h / 2) * T, rx = m.w * T * 0.66, ry = m.h * T * 1.12;
      for (const [k, c] of [[1, "#7a3f86"], [0.9, "#b564a8"], [0.78, "#ffb27a"], [0.7, "#a8509a"]]) { ovalo(g, cx, cy, rx * k, ry * k, 5, 0.012, 26); g.fillStyle = c; g.fill(); if (k === 1) trazo(g, 2.6); }
      for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; ovalo(g, cx + Math.cos(a) * rx * 0.84, cy + Math.sin(a) * ry * 0.84, 4, 3, i, 0.06, 7); g.fillStyle = "#ffe3a8"; g.fill(); }
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; g.beginPath(); g.moveTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); g.lineTo(cx + Math.cos(a) * (rx + 7), cy + Math.sin(a) * (ry + 6)); trazo(g, 2.2, "#7a3f86"); }
    }
    g.save(); g.globalCompositeOperation = "soft-light";
    for (const l of lamparas) {
      if (l.x + l.r < x0 || l.x - l.r > x1 || l.y + l.r < y0 || l.y - l.r > y1) continue;
      [[1, 0.28], [0.7, 0.3], [0.4, 0.34]].forEach(([k, a], i) => { g.fillStyle = alfa(mezcla(l.color, "#ffffff", 0.3), a); ovalo(g, l.x, l.y, l.r * k, l.r * k * 0.68, Math.round(l.x) + i, 0.045, 18); g.fill(); });
    }
    g.restore();
  }
  function* hornea(ci, cj, k, c) {
    const L = TROZO * T, x0 = ci * L, y0 = cj * L, g = c.getContext("2d");
    g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
    yield* cueva.pinta(g, x0, y0, x0 + L, y0 + L, encima);
    /* Grano de papel encima de todo: le quita lo «de computador». */
    const gp = granoPapel(lienzo);
    g.globalCompositeOperation = "multiply"; g.globalAlpha = 0.34; g.fillStyle = g.createPattern(gp, "repeat"); g.fillRect(x0, y0, L, L);
  }
  const trozos = new Map();   // "ci,cj" → { c, k, uso, obra } (`obra` = lo que falta por hornear)
  let reloj = 0;
  function trozo(ci, cj, k, prisa = true) {
    const id = ci + "," + cj; let t = trozos.get(id);
    if (!t || Math.abs(t.k - k) / k > 0.01) {
      const L = TROZO * T * k, c = lienzo(L, L); t = { c, k, uso: 0, obra: null }; t.obra = hornea(ci, cj, k, c); trozos.set(id, t);
      if (trozos.size > MAX_TROZOS) { let viejo = null; for (const [a, b] of trozos) if (a !== id && (!viejo || b.uso < trozos.get(viejo).uso)) viejo = a; trozos.delete(viejo); }
    }
    t.uso = ++reloj;
    if (t.obra) { const fin = performance.now() + (prisa ? 1e9 : PRESUPUESTO); while (performance.now() < fin) if (t.obra.next().done) { t.obra = null; break; } }
    return t;
  }
  /* La escala a la que se hornea: la del lienzo (con tope), para que copiar
     un trozo sea una copia de píxeles tal cual, sin reescalar (lo caro). */
  const escalaDe = g => { const m = g.getTransform ? g.getTransform() : null; return Math.max(0.5, Math.min(3, m ? Math.hypot(m.a, m.b) : dpr)); };

  /* ================= los recortes ================= */
  const recortes = new Map();
  /* Dibuja una vez `f(g)` en un lienzo que cubre (x0, y0)–(x1, y1) y después solo lo copia. */
  function recorte(g, id, k, x0, y0, x1, y1, f) {
    k = Math.min(3, Math.round(k * 8) / 8); const clave = id + "@" + k; let c = recortes.get(clave);
    if (!c) {
      if (recortes.size > 140) recortes.clear();
      c = lienzo((x1 - x0) * k, (y1 - y0) * k); const q = c.getContext("2d"); q.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); f(q); recortes.set(clave, c);
    }
    g.drawImage(c, x0, y0, x1 - x0, y1 - y0);
  }
  function mueble(g, m, i, t, luz) {
    const x = m.x * T, y = m.y * T, w = m.w * T, h = m.h * T, a = (m.alto || 0) * ALTO, k = escalaDe(g);
    if (MUEBLE[m.tipo]) recorte(g, "m" + i, k, x - MARGEN, y - a - MARGEN, x + w + MARGEN, y + h + 16, q => MUEBLE[m.tipo](q, x, y, w, h, a, i * 17 + 3));
    if (VIVO[m.tipo]) VIVO[m.tipo](g, x, y, w, h, a, t, luz);
  }
  /* Una estación o un punto de sabotaje, con su sombra; `mia` la hace latir. */
  function puesto(g, id, o, t, mia, luz, col) {
    const c = pxTp(o), k = escalaDe(g), e = o.mira === "o" ? -1 : 1;
    if (mia) { const p = 0.5 + 0.5 * Math.sin(t / 240); g.beginPath(); g.ellipse(c.x, c.y, 25 + p * 5, 10 + p * 2, 0, 0, TAU); g.fillStyle = alfa(col, 0.28); g.fill(); g.setLineDash([9, 6]); g.lineDashOffset = -t / 40; trazo(g, 5); trazo(g, 2.6, col); g.setLineDash([]); }
    g.save(); g.translate(c.x, c.y); if (e < 0) g.scale(-1, 1);
    recorte(g, "p" + id, k, -40, -66, 40, 14, q => { q.fillStyle = "rgba(66,16,84,.34)"; ovalo(q, 2, 1, 23, 6.4, 1, 0.04, 12); q.fill(); if (PUESTO[id]) PUESTO[id](q); });
    if (PUESTO_VIVO[id]) PUESTO_VIVO[id](g, t, mia, luz);
    g.restore();
  }
  function madriguera(g, tn, i, t, info) {
    const c = pxTp(tn); recorte(g, "h" + i, escalaDe(g), c.x - 32, c.y - 20, c.x + 32, c.y + 20, q => hoyo(q, c.x, c.y, i));
    if (info.topo) {
      const aqui = info.tunel === i; g.setLineDash([7, 5]); g.lineDashOffset = -t / 50; g.beginPath(); g.ellipse(c.x, c.y + 1, 27, 15, 0, 0, TAU); trazo(g, 5); trazo(g, 2.6, aqui ? "#ffe07a" : "#ff7ac8"); g.setLineDash([]);
      g.font = "900 13px " + TP_LETRA; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 4; g.lineJoin = "round"; g.strokeStyle = TINTA; g.strokeText(String(tn.red + 1), c.x, c.y - 22); g.fillStyle = "#ff9fd8"; g.fillText(String(tn.red + 1), c.x, c.y - 22);
    } else if ((t + i * 1700) % 9000 < 1500) {
      /* De vez en cuando, algo parpadea ahí abajo. */
      const q = (t + i * 1700) % 9000; if (q > 700 && q < 820) return; g.fillStyle = "#ffe89a"; for (const e of [-3.6, 3.6]) { g.beginPath(); g.ellipse(c.x + e, c.y, 1.7, 2.4, 0, 0, TAU); g.fill(); }
    }
  }

  /* ================= las capas ================= */
  const sobre = M.objetos.find(m => M.boton.x >= m.x && M.boton.x <= m.x + m.w && M.boton.y >= m.y && M.boton.y <= m.y + m.h);
  function capas(vista, t, info = {}) {
    const V = vista || { x0: 0, y0: 0, x1: M.w * T, y1: M.h * T }, luz = !info.apagon;
    const dentro = (x0, y0, x1, y1) => x1 >= V.x0 - 60 && x0 <= V.x1 + 60 && y1 >= V.y0 - 60 && y0 <= V.y1 + 120;
    const pend = new Set(info.pendientes || []), cerr = info.cerradas, B = info.sabotaje, ordenables = [];
    M.objetos.forEach((m, i) => {
      if (!m.alto) return;   // lo plano (rieles) va horneado en el suelo
      const x = m.x * T, y = m.y * T; if (dentro(x - 20, y - m.alto * ALTO - 60, x + m.w * T + 20, y + m.h * T)) ordenables.push({ y: y + m.h * T, pinta: g => mueble(g, m, i, t, luz) });
    });
    /* El botón va justo después del mueble sobre el que está (la mesa), no según su propia y. */
    const b = pxTp(M.boton); ordenables.push({ y: sobre ? (sobre.y + sobre.h) * T + 0.01 : b.y, pinta: g => rabanito(g, b.x, b.y - (sobre ? (sobre.alto || 0) * ALTO : 0), t) });
    const pon = (id, o, mia, col) => { if (!o) return; const c = pxTp(o); if (dentro(c.x - T, c.y - T * 2, c.x + T, c.y + T)) ordenables.push({ y: c.y - 2, pinta: g => puesto(g, id, o, t, mia, luz, col) }); };
    M.estaciones.forEach((e, i) => pon(e.id, e, pend.has(i), "#ffe07a"));
    const roto = "#ff5a6e"; pon("luces", M.luces, !!B && B.tipo === "luces", roto); pon("radio", M.radio, !!B && B.tipo === "radio", roto); pon("vigilancia", M.vigilancia, false, roto);
    (M.paneles || []).forEach((pn, i) => pon("panel" + i, pn, !!B && B.tipo === "gen" && !(B.paneles && B.paneles[i]), roto));
    for (const pt of M.puertas || []) if (cerr && cerr.has(pt.id) && dentro(pt.x * T, pt.y * T - T, (pt.x + pt.w) * T, (pt.y + pt.h) * T)) ordenables.push({ y: (pt.y + pt.h) * T, pinta: g => derrumbe(g, pt.x * T, pt.y * T, pt.w * T, pt.h * T, t) });
    for (const cam of M.camaras || []) { const c = pxTp(cam); if (dentro(c.x - 10, c.y - 60, c.x + 10, c.y + 4)) ordenables.push({ y: c.y, pinta: g => camara(g, c.x, c.y, t, info.miran) }); }
    /* Los bichos: van, se detienen a pensar y vuelven. */
    for (const p of paseos) {
      const tipo = p.k % 3, ms = (p.x1 - p.x0) * [38, 120, 62][tipo], f = ((t + p.k * 3100) % (ms * 2 + 3000)); let k, d = 1; if (f < ms) k = f / ms; else if (f < ms + 1500) k = 1; else if (f < ms * 2 + 1500) { k = 1 - (f - ms - 1500) / ms; d = -1; } else { k = 0; d = -1; }
      const x = p.x0 + (p.x1 - p.x0) * k; if (dentro(x - 10, p.y - 20, x + 10, p.y)) ordenables.push({ y: p.y, pinta: g => bicho(g, tipo, x, p.y + Math.sin(k * 14) * 3, d, k > 0 && k < 1 ? t : 0) });
    }

    function suelo(g) {
      const k = escalaDe(g), L = TROZO * T, nI = Math.ceil(M.w / TROZO), nJ = Math.ceil(M.h / TROZO);
      const ci0 = Math.max(0, Math.floor(V.x0 / L)), cj0 = Math.max(0, Math.floor(V.y0 / L)), ci1 = Math.min(nI - 1, Math.floor(V.x1 / L)), cj1 = Math.min(nJ - 1, Math.floor(V.y1 / L));
      g.fillStyle = H.tierra; g.fillRect(V.x0 - 4, V.y0 - 4, V.x1 - V.x0 + 8, V.y1 - V.y0 + 8);
      const m = g.getTransform ? g.getTransform() : null, recto = m && !m.b && !m.c && Math.abs(m.a - k) < 1e-6;
      if (recto) {
        /* Sin escala: se copia en píxeles enteros del lienzo. */
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round(m.e), oy = Math.round(m.f);
        for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) g.drawImage(trozo(ci, cj, k).c, ox + Math.round(ci * L * k), oy + Math.round(cj * L * k));
        g.restore();
      } else for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) g.drawImage(trozo(ci, cj, k).c, ci * L, cj * L, L, L);
      /* Un trozo vecino, de a poco. */
      busca: for (let cj = cj0 - 1; cj <= cj1 + 1; cj++) for (let ci = ci0 - 1; ci <= ci1 + 1; ci++) {
        if (ci < 0 || cj < 0 || ci >= nI || cj >= nJ) continue; const q = trozos.get(ci + "," + cj); if (q ? !q.obra : trozos.size >= MAX_TROZOS) continue;
        trozo(ci, cj, k, false); break busca;
      }
      M.tuneles.forEach((tn, i) => { const c = pxTp(tn); if (dentro(c.x - 30, c.y - 30, c.x + 30, c.y + 30)) madriguera(g, tn, i, t, info); });
    }
    function techo(g) {
      for (const l of lamparas) if (!l.tapa && dentro(l.x - 40, l.y - 170, l.x + 40, l.y - 40)) {
        /* Se vuelve transparente si te tapa. */
        const yo = info.yo, cerca = yo && Math.abs(yo.x - l.x) < 44 && yo.y - 30 > l.y - 150 && yo.y - 30 < l.y - 40;
        g.save(); if (cerca) g.globalAlpha = 0.25; farol(g, l.x, l.y, l.color, luz, t, Math.round(l.x + l.y) % 50); g.restore();
      }
      /* Polen que flota y una que otra luciérnaga suelta. */
      const W = V.x1 - V.x0 + 80, A = V.y1 - V.y0 + 80, mod = (a, n) => ((a % n) + n) % n;
      for (let i = 0; i < 26; i++) { const x = V.x0 - 40 + mod(azarMano(i, 1) * W + t * (0.004 + azarMano(i, 2) * 0.007) - V.x0, W), y = V.y0 - 40 + mod(azarMano(i, 3) * A - t * (0.005 + azarMano(i, 4) * 0.006) - V.y0, A), p = 0.5 + 0.5 * Math.sin(t / 700 + i * 2); if (i < 4 && luz) luciernaga(g, x, y, t, i, 1.7); else { g.fillStyle = `rgba(255,246,200,${0.2 + 0.45 * p})`; g.beginPath(); g.arc(x, y, 1 + azarMano(i, 5) * 1.4, 0, TAU); g.fill(); } }
      if (info.apagon) {
        g.fillStyle = "rgba(20,8,46,0.62)"; g.fillRect(V.x0 - 4, V.y0 - 4, V.x1 - V.x0 + 8, V.y1 - V.y0 + 8);
        const c = pxTp(M.luces), p = 0.5 + 0.5 * Math.sin(t / 170); g.save(); g.globalCompositeOperation = "lighter"; for (const [r, a] of [[120, 0.1], [76, 0.14], [40, 0.2]]) { g.fillStyle = `rgba(255,70,100,${a * (0.5 + p)})`; ovalo(g, c.x, c.y - 20, r, r * 0.8, Math.floor(t / 150) % 4, 0.05, 14); g.fill(); } g.restore();
      }
    }
    return { suelo, ordenables, techo, luces: info.apagon ? [] : lamparas.map(l => ({ x: l.x, y: l.y, r: l.r, color: l.color })) };
  }

  /* ================= el minimapa: un plano en papel ================= */
  let base = null;
  /* El nombre de una sala, en dos líneas si es largo. */
  const partes = n => { const p = n.split(" "); if (n.length < 12 || p.length < 2) return [n]; let a = "", i = 0; while (i < p.length - 1 && (a + p[i]).length < n.length / 2) a += (a ? " " : "") + p[i++]; return a ? [a, p.slice(i).join(" ")] : [p[0], p.slice(1).join(" ")]; };
  function hornearBase(w, h) {
    const c = lienzo(w, h), g = c.getContext("2d"), k = w / (M.w * T), px = 1 / k; g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = "#f3dcae"; g.fillRect(0, 0, M.w * T, M.h * T);
    for (let i = 0; i < 90; i++) { ovalo(g, azarMano(i, 1) * M.w * T, azarMano(i, 2) * M.h * T, 40 + azarMano(i, 3) * 130, 24 + azarMano(i, 4) * 60, i, 0.14, 10); g.fillStyle = i % 2 ? "rgba(214,170,104,.25)" : "rgba(255,244,214,.4)"; g.fill(); }
    g.save(); g.translate(5 * px, 6 * px); g.fillStyle = "rgba(110,60,60,.35)"; g.fill(cueva.F); g.restore();
    g.fillStyle = "#e9c387"; g.fill(cueva.F); g.save(); g.clip(cueva.F);
    for (const s of M.salas) { const b = (PISOS[s.piso] || PISOS.tierra)[0]; g.beginPath(); g.roundRect(s.x * T - 6, s.y * T - 6, s.w * T + 12, s.h * T + 12, 20); g.fillStyle = mezcla(b, s.luz || "#ffffff", 0.45); g.fill(); g.strokeStyle = "rgba(90,40,70,.4)"; g.lineWidth = 1.4 * px; g.setLineDash([5 * px, 4 * px]); g.stroke(); g.setLineDash([]); }
    for (const m of M.objetos) if (m.solido && m.w * m.h > 1) { g.beginPath(); g.roundRect(m.x * T, m.y * T, m.w * T, m.h * T, 12); g.fillStyle = "rgba(120,60,60,.3)"; g.fill(); }
    g.restore(); g.strokeStyle = TINTA; g.lineWidth = 2.6 * px; g.lineJoin = "round"; g.stroke(cueva.F);
    const b = pxTp(M.boton); g.beginPath(); g.arc(b.x, b.y, 6 * px, 0, TAU); g.fillStyle = "#ff4f64"; g.fill(); trazo(g, 2 * px);
    return c;
  }
  /* El mapa completo, encima del juego (tecla M). `canvas` ya tiene su tamaño. */
  function minimapa(canvas, { yo = null, pendientes = [], sabotaje = null, vistas = null, cerradas = null } = {}) {
    const k = canvas.width / (M.w * T), c = canvas.getContext("2d"), px = 1 / k, t = typeof performance !== "undefined" ? performance.now() : 0;
    if (!base || base.width !== canvas.width) base = hornearBase(canvas.width, canvas.height);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); c.drawImage(base, 0, 0); c.setTransform(k, 0, 0, k, 0, 0);
    /* Salas aún no visitadas: a lápiz. */
    if (vistas) M.salas.forEach((s, i) => { if (!vistas.has(i)) { c.save(); c.clip(cueva.F); c.fillStyle = "rgba(243,220,174,.62)"; c.fillRect(s.x * T, s.y * T, s.w * T, s.h * T); c.restore(); } });
    c.textAlign = "center"; c.textBaseline = "middle"; const fs = Math.max(8.4, canvas.width / (typeof devicePixelRatio === "number" ? devicePixelRatio : 1) / 52) * (typeof devicePixelRatio === "number" ? devicePixelRatio : 1) * px; c.font = `800 ${fs}px ${TP_LETRA}`; c.lineJoin = "round";
    for (const s of M.salas) { const L = partes(s.n), cx = (s.x + s.w / 2) * T, cy = (s.y + s.h / 2 - (s.id === "comedor" ? 3 : 0)) * T; L.forEach((l, i) => { const y = cy + (i - (L.length - 1) / 2) * fs * 1.06; c.lineWidth = fs * 0.34; c.strokeStyle = "rgba(255,246,222,.92)"; c.strokeText(l, cx, y); c.fillStyle = TINTA; c.fillText(l, cx, y); }); }
    for (const pt of M.puertas || []) if (cerradas && cerradas.has(pt.id)) { const x = (pt.x + pt.w / 2) * T, y = (pt.y + pt.h / 2) * T, r = 6 * px; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); trazo(c, 6 * px); trazo(c, 3 * px, "#ff4f64"); }
    const punto = (o, col, r) => { const q = pxTp(o), b = Math.abs(Math.sin(t / 300 + q.x)) * 2.4 * px; c.beginPath(); c.moveTo(q.x, q.y); c.bezierCurveTo(q.x - r * 1.5 * px, q.y - r * 1.3 * px - b, q.x - r * px, q.y - r * 2.6 * px - b, q.x, q.y - r * 2.6 * px - b); c.bezierCurveTo(q.x + r * px, q.y - r * 2.6 * px - b, q.x + r * 1.5 * px, q.y - r * 1.3 * px - b, q.x, q.y); c.fillStyle = col; c.fill(); trazo(c, 2 * px); c.fillStyle = "#fff"; c.beginPath(); c.arc(q.x, q.y - r * 1.6 * px - b, r * 0.38 * px, 0, TAU); c.fill(); };
    for (const i of pendientes) if (M.estaciones[i]) punto(M.estaciones[i], "#ffb52e", 6);
    const B = sabotaje; if (B && B.tipo === "luces") punto(M.luces, "#ff4f64", 7.4); if (B && B.tipo === "radio" && M.radio) punto(M.radio, "#ff4f64", 7.4); if (B && B.tipo === "gen") (M.paneles || []).forEach((pn, i) => { if (!B.paneles || !B.paneles[i]) punto(pn, "#ff4f64", 7.4); });
    if (yo) { const r = (7 + Math.sin(t / 220)) * px; c.beginPath(); c.arc(yo.x, yo.y, r * 1.9, 0, TAU); c.fillStyle = "rgba(255,255,255,.5)"; c.fill(); c.beginPath(); c.arc(yo.x, yo.y, r, 0, TAU); c.fillStyle = yo.color; c.fill(); trazo(c, 2.4 * px); }
  }
  return { capas, minimapa, dpr, lamparas };
}
