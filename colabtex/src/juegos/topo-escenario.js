/* ============================================================
   El Topo — cómo se pinta la planta (equipo Mapa).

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
     esc.minimapa(canvas, { yo, pendientes, sabotaje })

   `g` llega ya en coordenadas de mundo (px). `vista = { x0, y0, x1, y1 }`
   es el rectángulo visible en px de mundo, para no pintar de más.
   `info = { apagon, cerradas, pendientes, topo, tunel, sabotaje }`:
   `pendientes` son índices de estación que este jugador debe hacer,
   `topo` si quien mira es un topo vivo (ve las madrigueras),
   `tunel` la madriguera donde está (-1 si no), `sabotaje` el de `est`.

   Esqueleto: por ahora pinta la planta de antes del rediseño, plana. El
   equipo Mapa lo cambia por el escenario nuevo sin tocar la interfaz.
   ============================================================ */
import { TP_TILE, sueloTp, pxTp } from "./topo-mapa.js";
import { TP_LETRA } from "./topo-estilo.js";

export function crearEscenario(planta, { dpr = 1 } = {}) {
  const M = planta, T = TP_TILE;
  /* Los pasillos como rectángulos: cada mancha de ',' de la rejilla. */
  const pasillos = (() => {
    const visto = new Uint8Array(M.w * M.h), out = [];
    const es = (i, j) => i >= 0 && j >= 0 && i < M.w && j < M.h && (M.rejilla[j] || "")[i] === ",";
    for (let j = 0; j < M.h; j++) for (let i = 0; i < M.w; i++) {
      if (!es(i, j) || visto[j * M.w + i]) continue;
      let x0 = i, x1 = i, y0 = j, y1 = j;
      const pila = [[i, j]]; visto[j * M.w + i] = 1;
      while (pila.length) {
        const [a, b] = pila.pop();
        x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b);
        for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const c = a + da, d = b + db;
          if (es(c, d) && !visto[d * M.w + c]) { visto[d * M.w + c] = 1; pila.push([c, d]); }
        }
      }
      out.push([x0, y0, x1 - x0 + 1, y1 - y0 + 1]);
    }
    return out;
  })();
  /* Las caras de pared que miran al sur (roca encima del suelo): un muro con algo de altura. */
  const caras = (() => {
    const out = [];
    for (let j = 1; j < M.h; j++) {
      let ini = -1;
      for (let i = 0; i <= M.w; i++) {
        const es = i < M.w && sueloTp(i, j) && !sueloTp(i, j - 1);
        if (es && ini < 0) ini = i;
        if (!es && ini >= 0) { out.push([ini, j, i - ini]); ini = -1; }
      }
    }
    return out;
  })();

  /* [i, j, color, esSala] de cada casilla de suelo. */
  const losetas = (() => {
    const out = [];
    for (let j = 0; j < M.h; j++) for (let i = 0; i < M.w; i++) {
      const c = (M.rejilla[j] || "")[i] || "#";
      if (c === "#") continue;
      const s = (c === "." || c === "~") && M.salas.find(s => i >= s.x && i < s.x + s.w && j >= s.y && j < s.y + s.h);
      out.push([i, j, s ? s.color : c === "~" ? "#3a2c1f" : "#2a2a2e", !!s && c === "."]);
    }
    return out;
  })();

  function suelo(g, t, info) {
    g.fillStyle = "#14110e";
    g.fillRect(-T * 2, -T * 2, (M.w + 4) * T, (M.h + 4) * T);
    /* Vetas de roca. */
    g.fillStyle = "#1b1712";
    for (let j = 0; j < M.h; j += 3) for (let i = (j % 2) * 2; i < M.w; i += 5) g.fillRect(i * T + 6, j * T + 10, T * 1.4, 3);
    /* El suelo casilla por casilla: la rejilla manda (esquinas romas, pilares, la galería). */
    for (const [i, j, c] of losetas) { g.fillStyle = c; g.fillRect(i * T, j * T, T, T); }
    /* Baldosas. */
    g.strokeStyle = "rgba(255,255,255,0.045)"; g.lineWidth = 1;
    g.beginPath();
    for (const [i, j, , sala] of losetas) if (sala) { g.moveTo(i * T, j * T); g.lineTo((i + 1) * T, j * T); g.moveTo(i * T, j * T); g.lineTo(i * T, (j + 1) * T); }
    g.stroke();
    /* Rieles de la galería. */
    for (const m of M.objetos) if (m.tipo === "rieles") {
      g.fillStyle = "#4a3a2a"; for (let y = m.y * T; y < (m.y + m.h) * T; y += 12) g.fillRect(m.x * T, y, m.w * T, 5);
      g.fillStyle = "#8a8f94"; g.fillRect(m.x * T + 4, m.y * T, 3, m.h * T); g.fillRect((m.x + m.w) * T - 7, m.y * T, 3, m.h * T);
    }
    /* Derrumbes: abiertos, una franja de aviso; cerrados, un montón de rocas. */
    for (const pt of M.puertas || []) {
      const cerrada = info.cerradas && info.cerradas.has(pt.id);
      g.fillStyle = cerrada ? "#4a3b2c" : "rgba(229,72,77,0.22)";
      g.fillRect(pt.x * T, pt.y * T, pt.w * T, pt.h * T);
    }
    /* Franjas amarillas de los pasillos. */
    g.fillStyle = "rgba(245,195,80,0.18)";
    for (const [x, y, w, h] of pasillos) {
      if (w >= h) g.fillRect(x * T, (y + h / 2) * T - 1.5, w * T, 3); else g.fillRect((x + w / 2) * T - 1.5, y * T, 3, h * T);
    }
    /* Muros. */
    for (const [i, j, w] of caras) {
      g.fillStyle = "#3a332b"; g.fillRect(i * T, j * T - 10, w * T, 10);
      g.fillStyle = "#4b4237"; g.fillRect(i * T, j * T - 12, w * T, 3);
      g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(i * T, j * T, w * T, 5);
    }
    /* Nombres de las salas. */
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "700 15px " + TP_LETRA;
    for (const s of M.salas) { g.fillStyle = "rgba(255,255,255,0.13)"; g.fillText(s.n.toUpperCase(), (s.x + s.w / 2) * T, (s.y + s.h - 0.8) * T); }
    /* Madrigueras. */
    M.tuneles.forEach((tn, i) => {
      const c = pxTp(tn);
      g.fillStyle = "#3b2a1a"; g.beginPath(); g.ellipse(c.x, c.y, 15, 10, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#050302"; g.beginPath(); g.ellipse(c.x, c.y + 1, 10, 6, 0, 0, Math.PI * 2); g.fill();
      if (info.topo) { g.strokeStyle = info.tunel === i ? "#f5c350" : "rgba(245,195,80,0.35)"; g.lineWidth = 2; g.beginPath(); g.ellipse(c.x, c.y, 18, 13, 0, 0, Math.PI * 2); g.stroke(); }
    });
    /* Puntos de sabotaje. */
    const B = info.sabotaje, pulso = 0.5 + 0.5 * Math.sin(t / 160);
    const marca = (o, activo, ico) => {
      const c = pxTp(o);
      g.fillStyle = "#26222a"; g.strokeStyle = activo ? `rgba(255,90,80,${0.5 + pulso / 2})` : "#5c5160"; g.lineWidth = activo ? 3 : 1.5;
      g.beginPath(); g.roundRect(c.x - 10, c.y - 12, 20, 24, 3); g.fill(); g.stroke();
      g.font = "13px " + TP_LETRA; g.fillStyle = "#fff"; g.fillText(ico, c.x, c.y);
      if (activo) { g.strokeStyle = `rgba(255,90,80,${0.6 * (1 - pulso)})`; g.lineWidth = 2; g.beginPath(); g.arc(c.x, c.y, 18 + pulso * 16, 0, Math.PI * 2); g.stroke(); }
    };
    marca(M.luces, B && B.tipo === "luces", "💡");
    M.paneles.forEach((pn, i) => marca(pn, B && B.tipo === "gen" && !B.paneles[i], "⚡"));
  }

  function objeto(g, m) {
    const x = m.x * T, y = m.y * T, w = m.w * T, h = m.h * T;
    const caja = (f, b) => { g.fillStyle = f; g.strokeStyle = b; g.lineWidth = 2; g.beginPath(); g.roundRect(x, y, w, h, 5); g.fill(); g.stroke(); };
    if (m.tipo === "mesa") { caja("#6b4a32", "#3d2a1c"); g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(x + 6, y + 6, w - 12, 4); }
    else if (m.tipo === "banco") caja("#4e3826", "#2d2016");
    else if (m.tipo === "tanque") { g.fillStyle = "#3d5a66"; g.strokeStyle = "#22343c"; g.lineWidth = 3; g.beginPath(); g.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = "#7fb3c4"; g.beginPath(); g.arc(x + w / 2 - 8, y + h / 2 - 8, 6, 0, Math.PI * 2); g.fill(); }
    else if (m.tipo === "maquina") { caja("#5b4a1e", "#2f260f"); g.fillStyle = "#f5c350"; for (let k = 0; k < 4; k++) g.fillRect(x + 10 + k * 26, y + h / 2 - 4, 16, 8); }
    else if (m.tipo === "caja") { caja("#7a5a32", "#4a361d"); g.strokeStyle = "#4a361d"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + h); g.moveTo(x + w, y); g.lineTo(x, y + h); g.stroke(); }
    else if (m.tipo === "transformador") { caja("#3e4a5c", "#1f2633"); g.fillStyle = "#f5d90a"; g.beginPath(); g.moveTo(x + w / 2 - 6, y + 8); g.lineTo(x + w / 2 + 2, y + 8); g.lineTo(x + w / 2 - 2, y + h / 2); g.lineTo(x + w / 2 + 6, y + h / 2); g.lineTo(x + w / 2 - 6, y + h - 6); g.fill(); }
    else caja(m.tipo === "estante" ? "#4a4038" : "#38434a", "#1f2529");
  }
  /* El botón de emergencia: está encima de la mesa del Comedor. */
  function boton(g) {
    const b = pxTp(M.boton);
    g.fillStyle = "#5a0e0e"; g.beginPath(); g.arc(b.x, b.y, 13, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e5484d"; g.beginPath(); g.arc(b.x, b.y - 2, 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,0.4)"; g.beginPath(); g.arc(b.x - 3, b.y - 5, 3, 0, Math.PI * 2); g.fill();
  }
  function estacion(g, e, i, mia, t) {
    const c = pxTp(e);
    g.fillStyle = "#1c2a33"; g.strokeStyle = mia ? "#f5c350" : "#4a6170"; g.lineWidth = mia ? 2.5 : 1.5;
    g.beginPath(); g.roundRect(c.x - 11, c.y - 9, 22, 18, 4); g.fill(); g.stroke();
    g.fillStyle = mia ? "#f5c350" : "#7fd1b9"; g.fillRect(c.x - 7, c.y - 5, 14, 6);
    if (mia) {
      const b = Math.sin(t / 220 + i) * 2;
      g.fillStyle = "#f5c350"; g.font = "900 16px " + TP_LETRA; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText("!", c.x, c.y - 20 + b);
    }
  }

  function capas(vista, t, info = {}) {
    const pend = new Set(info.pendientes || []);
    const dentro = (x0, y0, x1, y1) => !vista || (x1 >= vista.x0 && x0 <= vista.x1 && y1 >= vista.y0 && y0 <= vista.y1);
    const ordenables = [];
    for (const m of M.objetos) {
      if (!m.alto) continue;   // lo plano (rieles) va en el suelo
      if (!dentro(m.x * T, m.y * T, (m.x + m.w) * T, (m.y + m.h) * T)) continue;
      ordenables.push({ y: (m.y + m.h) * T, pinta: g => objeto(g, m) });
    }
    /* El botón va justo después del objeto sobre el que está (la mesa), no según su propia y. */
    const sobre = M.objetos.find(m => M.boton.x >= m.x && M.boton.x <= m.x + m.w && M.boton.y >= m.y && M.boton.y <= m.y + m.h);
    ordenables.push({ y: sobre ? (sobre.y + sobre.h) * T + 0.01 : M.boton.y * T, pinta: boton });
    M.estaciones.forEach((e, i) => {
      const c = pxTp(e);
      if (!dentro(c.x - T, c.y - T, c.x + T, c.y + T)) return;
      ordenables.push({ y: c.y + 9, pinta: g => estacion(g, e, i, pend.has(i), t) });
    });
    return {
      suelo: g => suelo(g, t, info),
      ordenables,
      techo: () => {},
      luces: M.salas.map(s => ({ x: (s.x + s.w / 2) * T, y: (s.y + s.h / 2) * T, r: Math.max(s.w, s.h) * T * 0.6, color: s.luz }))
    };
  }

  /* El mapa completo, encima del juego (tecla M). `canvas` ya tiene su tamaño. */
  function minimapa(canvas, { yo = null, pendientes = [], sabotaje = null } = {}) {
    const k = canvas.width / (M.w * T), c = canvas.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "rgba(6,10,14,0.92)"; c.fillRect(0, 0, canvas.width, canvas.height);
    c.setTransform(k, 0, 0, k, 0, 0);
    for (const [i, j, , sala] of losetas) { c.fillStyle = sala ? "#30505e" : "#2a3a44"; c.fillRect(i * T, j * T, T + 0.5, T + 0.5); }
    c.textAlign = "center"; c.textBaseline = "middle"; c.font = "700 34px " + TP_LETRA; c.fillStyle = "rgba(255,255,255,0.75)";
    for (const s of M.salas) c.fillText(s.n, (s.x + s.w / 2) * T, (s.y + s.h / 2) * T);
    for (const i of pendientes) { const p0 = pxTp(M.estaciones[i]); c.fillStyle = "#f5c350"; c.beginPath(); c.arc(p0.x, p0.y, 14, 0, Math.PI * 2); c.fill(); }
    const B = sabotaje;
    const rojo = o => { const p0 = pxTp(o); c.fillStyle = "#ff5a50"; c.beginPath(); c.arc(p0.x, p0.y, 18, 0, Math.PI * 2); c.fill(); };
    if (B && B.tipo === "luces") rojo(M.luces);
    if (B && B.tipo === "gen") M.paneles.forEach((pn, i) => { if (!B.paneles[i]) rojo(pn); });
    if (yo) { c.fillStyle = yo.color; c.strokeStyle = "#fff"; c.lineWidth = 8; c.beginPath(); c.arc(yo.x, yo.y, 22, 0, Math.PI * 2); c.fill(); c.stroke(); }
  }

  return { capas, minimapa, dpr };
}
