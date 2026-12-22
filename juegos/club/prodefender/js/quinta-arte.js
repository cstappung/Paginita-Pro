// =====================================================================
//  PRO DEFENDER — Quinta Era: los mundos (fondo, lo que se mueve, el clima)
//
//  render.js llama aquí cuando el reino es de la quinta era (PD.arte5):
//    fondo()   el mapa quieto (se guarda; `clave()` dice cuándo repintarlo)
//    debajo()  lo animado del suelo          suelo()   lo que se pisa
//    medio()   sobre los enemigos de tierra  encima()  sobre las torres
//    clima()   por encima de todo
//  más el estado de cada enemigo y torre, los proyectiles y los efectos.
//  Solo dibuja: nada de aquí cambia la partida.
// =====================================================================
(function () {
  const PD = globalThis.PD, D = PD.dib, F5 = PD.figuras5, TAU = Math.PI * 2, W = PD.W, H = PD.H;
  const { circle, ell, poly, star, shape, rrect, sg, lg, shade, rgba, hash, addP, caja, pix } = D;
  const { linea, curva } = F5;
  const PW = PD.PATH_HALF * 2;
  const LUCES = ['#ff4a5a', '#ffd84d', '#5aff8a', '#5ac8ff', '#ff8af0'];
  const tmp = { x: 0, y: 0, a: 0 };

  // ------------------------------ utilidades ------------------------------
  function luz(c, x, y, r, col, a) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const sumando = (c, fn) => { c.globalCompositeOperation = 'lighter'; fn(); c.globalCompositeOperation = 'source-over'; };
  function trazo(c, paths, w, col, dash) {
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; if (dash) c.setLineDash(dash);
    for (const p of paths) { D.strokePath(c, p); c.stroke(); }
    if (dash) c.setLineDash([]);
  }
  // puntos a los dos lados del camino, cada `paso`, sin los que caen sobre otro tramo
  function orillas(paths, paso, sep) {
    const out = [];
    for (const [x, y, nx, ny, a] of D.pathSamples(paths, paso)) for (const s of [-1, 1]) {
      const X = x + nx * s * sep, Y = y + ny * s * sep;
      if (X < -6 || Y < -6 || X > W + 6 || Y > H + 6 || D.nearPath(paths, X, Y, sep - PD.PATH_HALF - 3)) continue;
      if (out.some(o => Math.abs(o[0] - X) < paso * 0.45 && Math.abs(o[1] - Y) < paso * 0.45)) continue;
      out.push([X, Y, a, s]);
    }
    return out;
  }
  // sitios para la decoración grande, ordenados de atrás adelante
  function sitios(L, paths, rng, n, min, max, margen, mas) {
    const it = [];
    for (let i = 0; i < 900 && it.length < n; i++) {
      const s = min + rng() * (max - min), x = rng() * (W + 40) - 20, y = rng() * (H + 40) - 20;
      if (D.nearPath(paths, x, y, margen + s)) continue;
      if (L.obstacles.some(o => Math.hypot(o.x - x, o.y - y) < o.r + s + 10)) continue;
      if (mas && !mas(x, y, s)) continue;
      if (it.some(o => Math.hypot(o[0] - x, o[1] - y) < o[2] + s + 3)) continue;
      it.push([x, y, s, rng()]);
    }
    return it.sort((a, b) => a[1] - b[1]);
  }
  function puertas(ctx, paths, deco, k) {
    const out = [];
    for (const p of paths) for (const fin of [false, true]) { const g = D.drawGate(ctx, p, fin, deco, k); if (!out.some(o => Math.hypot(o.x - g.x, o.y - g.y) < 10)) out.push(g); }
    return out;
  }
  function vineta(ctx, col, a, r0) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * (r0 || 0.45), W / 2, H / 2, W * 0.72);
    g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, a)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  // cartelito «tócame»: un anillo que late y la mano
  function invita(c, x, y, r, t, icono) {
    const p = (t * 0.9) % 1;
    c.globalAlpha = (1 - p) * 0.8; circle(c, x, y, r + p * 14, null, '#ffffff', 2.4); c.globalAlpha = 1;
    const by = y - r - 13 + Math.sin(t * 5) * 2.5;
    circle(c, x, by, 10, 'rgba(12,10,26,0.82)', '#ffe95a', 1.5);
    c.font = '12px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(icono, x, by + 0.5); c.textBaseline = 'alphabetic';
  }
  // lo que le falta para volver a usarse
  function reposo(c, x, y, r, f) {
    circle(c, x, y, r, null, 'rgba(10,10,24,0.55)', 4);
    c.strokeStyle = '#ffe95a'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, -TAU / 4, -TAU / 4 + TAU * (1 - f)); c.stroke();
  }

  const MU = {};

  // ============================== 21 · NAVIDAD ==============================
  function pinoNevado(c, x, y, s, luces) {
    ell(c, x + s * 0.35, y + s * 0.62, s * 0.95, s * 0.36, 0, 'rgba(8,16,40,0.4)');
    c.fillStyle = '#4a2e1a'; c.fillRect(x - s * 0.12, y + s * 0.3, s * 0.24, s * 0.4);
    for (let i = 0; i < 4; i++) {
      const w = s * (0.92 - i * 0.2), y0 = y + s * (0.45 - i * 0.42), h = s * 0.68;
      shape(c, [[x, y0 - h], [x + w * 0.55, y0 - h * 0.28], [x + w * 0.42, y0 - h * 0.26], [x + w, y0 + 2], [x + w * 0.35, y0 - 2], [x, y0 + 3], [x - w * 0.35, y0 - 2], [x - w, y0 + 2], [x - w * 0.42, y0 - h * 0.26], [x - w * 0.55, y0 - h * 0.28]], lg(c, x - w, 0, x + w, 0, ['#3f9a72', '#22694c', '#113a2c']), '#0a2a1e', 0.8);
      shape(c, [[x, y0 - h], [x + w * 0.52, y0 - h * 0.3], [x + w * 0.2, y0 - h * 0.38], [x, y0 - h * 0.24], [x - w * 0.24, y0 - h * 0.4], [x - w * 0.52, y0 - h * 0.3]], 'rgba(240,248,255,0.95)');
      ell(c, x - w * 0.72, y0 - 1, w * 0.22, s * 0.05, 0.25, 'rgba(240,248,255,0.9)'); ell(c, x + w * 0.72, y0 - 1, w * 0.22, s * 0.05, -0.25, 'rgba(240,248,255,0.9)');
    }
    if (luces) for (let i = 0; i < 6; i++) circle(c, x + Math.sin(i * 2.4) * s * 0.5 * (1 - i * 0.1), y + s * (0.3 - i * 0.24), s * 0.07, LUCES[i % 5]);
  }
  function cabana(c, x, y, r, k) {
    const s = r / 34;
    c.save(); c.translate(x, y); c.scale(s, s);
    ell(c, 6, 26, 42, 12, 0, 'rgba(8,16,40,0.45)');
    rrect(c, -27, -4, 54, 32, 2, lg(c, 0, -4, 0, 28, ['#a8683a', '#6a3c1e']), '#2a1408', 1.4);
    for (let i = 0; i < 5; i++) linea(c, [[-26, 2 + i * 6], [26, 2 + i * 6]], 'rgba(40,18,6,0.5)', 1);
    c.save(); c.shadowColor = '#ffc84a'; c.shadowBlur = 16 * k * s;
    rrect(c, -20, 4, 12, 11, 1, '#ffe08a', '#3a1c0a', 1.4); rrect(c, 9, 4, 12, 11, 1, '#ffe08a', '#3a1c0a', 1.4); c.restore();
    linea(c, [[-14, 4], [-14, 15]], '#3a1c0a', 1.1); linea(c, [[-20, 9.5], [-8, 9.5]], '#3a1c0a', 1.1); linea(c, [[15, 4], [15, 15]], '#3a1c0a', 1.1); linea(c, [[9, 9.5], [21, 9.5]], '#3a1c0a', 1.1);
    rrect(c, -5, 9, 10, 19, 1.5, '#8a1a24', '#2a0a0a', 1.2); circle(c, 0, 14, 3.4, null, '#3aa85a', 2); circle(c, 0, 17.6, 1.2, '#ff4a4a');
    rrect(c, 12, -38, 9, 18, 1, '#8a4a3a', '#2a1208', 1.2); rrect(c, 10.5, -41, 12, 5, 2, '#f4faff');
    shape(c, [[-36, 0], [0, -34], [36, 0], [30, 4], [0, -22], [-30, 4]], '#5a2e18', '#2a1208', 1.2);
    c.beginPath(); c.moveTo(-38, 1); c.quadraticCurveTo(-20, -22, 0, -39); c.quadraticCurveTo(20, -22, 38, 1); c.quadraticCurveTo(30, 5, 26, -1); c.quadraticCurveTo(18, 1, 14, -8); c.quadraticCurveTo(6, -8, 0, -20); c.quadraticCurveTo(-6, -10, -14, -8); c.quadraticCurveTo(-18, 2, -26, -1); c.quadraticCurveTo(-30, 5, -38, 1); c.closePath();
    c.fillStyle = lg(c, 0, -38, 0, 4, ['#ffffff', '#d4e4f8']); c.fill(); c.strokeStyle = '#8aa8cc'; c.lineWidth = 1; c.stroke();
    for (let i = 0; i < 7; i++) circle(c, -27 + i * 9, 0 + Math.sin(i * 1.7) * 1.4, 1.9, LUCES[i % 5]);
    c.restore();
  }
  function farola(c, x, y, s, k) {
    ell(c, x + 2, y + 2, 6 * s, 2.4 * s, 0, 'rgba(8,16,40,0.4)');
    linea(c, [[x, y], [x, y - 24 * s]], '#141a2a', 3 * s); linea(c, [[x, y], [x, y - 24 * s]], '#4a5470', 1.2 * s);
    c.save(); c.shadowColor = '#ffd07a'; c.shadowBlur = 18 * k; rrect(c, x - 4 * s, y - 34 * s, 8 * s, 10 * s, 2, '#ffe9a8', '#141a2a', 1.2); c.restore();
    shape(c, [[x - 6 * s, y - 34 * s], [x, y - 40 * s], [x + 6 * s, y - 34 * s]], '#f4faff', '#8aa8cc', 0.8);
    c.save(); c.translate(x, y - 22 * s); curva(c, -4 * s, 0, 0, 3 * s, 4 * s, 0, '#e8304a', 2.2); c.restore();
  }
  function baston(c, x, y, s) {
    ell(c, x + 2, y + 1, s * 0.4, s * 0.15, 0, 'rgba(8,16,40,0.35)');
    c.lineCap = 'butt';
    for (const [col, w, da] of [['#8a1424', s * 0.32, null], ['#fff', s * 0.24, null], ['#e8304a', s * 0.24, [s * 0.2, s * 0.2]]]) { c.strokeStyle = col; c.lineWidth = w; c.setLineDash(da || []); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - s * 1.1); c.arc(x + s * 0.32, y - s * 1.1, s * 0.32, Math.PI, 0); c.lineTo(x + s * 0.64, y - s * 0.95); c.stroke(); }
    c.setLineDash([]); c.lineCap = 'round';
  }
  MU.navidad = {
    fondo(ctx, L, paths, k) {
      const rng = PD.rng(L.seed), via = { seg: [], len: 0 };
      ctx.fillStyle = lg(ctx, 0, 0, W * 0.6, H, ['#5f8ac4', '#4068a4', '#2c4c86']); ctx.fillRect(0, 0, W, H);
      // lomas de nieve
      for (let i = 0; i < 70; i++) { const x = rng() * W, y = rng() * H, rx = 60 + rng() * 120, ry = rx * (0.3 + rng() * 0.2); const g = ctx.createRadialGradient(0, -rx * 0.3, 2, 0, 0, rx); g.addColorStop(0, i % 3 ? 'rgba(206,226,255,0.32)' : 'rgba(20,40,90,0.22)'); g.addColorStop(1, 'rgba(150,180,240,0)'); ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx); circle(ctx, 0, 0, rx, g); ctx.restore(); }
      for (let i = 0; i < 90; i++) { const x = rng() * W, y = rng() * H, l = 16 + rng() * 40; curva(ctx, x, y, x + l / 2, y - 5 - rng() * 5, x + l, y, 'rgba(230,242,255,0.3)', 1.6); }
      for (let i = 0; i < 700; i++) { ctx.globalAlpha = 0.25 + rng() * 0.7; const x = rng() * W, y = rng() * H; if (i % 9) circle(ctx, x, y, 0.4 + rng() * 0.9, '#ffffff'); else star(ctx, x, y, 2.6, 0.5, 4, 0, '#ffffff'); } ctx.globalAlpha = 1;
      // el sendero: nieve amontonada a los lados y adoquines
      ctx.save(); ctx.translate(3, 6); trazo(ctx, paths, PW + 16, 'rgba(10,20,56,0.4)'); ctx.restore();
      trazo(ctx, paths, PW + 15, '#dfeafc'); trazo(ctx, paths, PW + 9, '#ffffff'); trazo(ctx, paths, PW + 1, '#4a3c3a'); trazo(ctx, paths, PW - 3, L.theme.path);
      for (const [x, y, nx, ny, a] of D.pathSamples(paths, 11)) for (let q = -1; q <= 1; q++) {
        const o = q * 12.5 + (rng() - 0.5) * 3, X = x + nx * o + (rng() - 0.5) * 3, Y = y + ny * o + (rng() - 0.5) * 3, col = ['#9c8678', '#877266', '#ae998a', '#766258'][(rng() * 4) | 0];
        ell(ctx, X, Y, 5.4, 4.6, a + (rng() - 0.5) * 0.6, col, 'rgba(46,34,32,0.75)', 0.9); ell(ctx, X - 1, Y - 1.4, 2.6, 1.4, a, 'rgba(255,255,255,0.17)');
      }
      for (const [x, y, nx, ny] of D.pathSamples(paths, 24)) if (rng() < 0.55) { const o = (rng() < 0.5 ? -1 : 1) * (12 + rng() * 9); ell(ctx, x + nx * o, y + ny * o, 6 + rng() * 9, 3 + rng() * 3, rng() * 3, 'rgba(244,250,255,0.62)'); }
      // la vía del tren, con tablones donde cruza el sendero
      const R = L.riel, lado = d => { ctx.beginPath(); R.forEach((p, i) => { const a = R[(i + R.length - 1) % R.length], b = R[(i + 1) % R.length], an = Math.atan2(b[1] - a[1], b[0] - a[0]), X = p[0] - Math.sin(an) * d, Y = p[1] + Math.cos(an) * d; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); };
      for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.01) continue; via.seg.push({ ax: a[0], ay: a[1], bx: b[0], by: b[1], s: via.len, l, a: Math.atan2(b[1] - a[1], b[0] - a[0]) }); via.len += l; }
      ctx.save(); ctx.translate(2, 4); lado(0); ctx.strokeStyle = 'rgba(10,20,56,0.35)'; ctx.lineWidth = 26; ctx.stroke(); ctx.restore();
      lado(0); ctx.strokeStyle = 'rgba(94,108,142,0.75)'; ctx.lineWidth = 25; ctx.stroke();
      for (let s = 0; s < via.len; s += 10.5) { PD.enVia(via, s, tmp); ctx.save(); ctx.translate(tmp.x, tmp.y); ctx.rotate(tmp.a); const en = D.nearPath(paths, tmp.x, tmp.y, -4); rrect(ctx, -3.2, -12, en ? 9.6 : 6.4, 24, 1, en ? '#8a5a34' : ['#6a4428', '#7a5030', '#5a3820'][(s | 0) % 3], '#24140a', 0.8); if (!en && rng() < 0.5) ell(ctx, 0, (rng() - 0.5) * 16, 4, 2.4, 0, 'rgba(244,250,255,0.85)'); ctx.restore(); }
      for (const d of [-7, 7]) { lado(d); ctx.strokeStyle = '#1a2030'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = '#c4d2e8'; ctx.lineWidth = 2; ctx.stroke(); lado(d - 0.6); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.7; ctx.stroke(); }
      const libre = (x, y, m) => { for (const g of via.seg) if (PD.distSeg(x, y, g.ax, g.ay, g.bx, g.by) < 14 + m) return false; return true; };
      // el andén, donde el tren espera al empezar la ronda
      const ax = R[0][0] + 60, ay = R[0][1] - 26;
      rrect(ctx, ax - 46, ay - 9, 92, 16, 3, lg(ctx, 0, ay - 9, 0, ay + 7, ['#b88a5a', '#7a5230']), '#2a180a', 1.2); for (let i = 1; i < 9; i++) linea(ctx, [[ax - 46 + i * 10.2, ay - 8], [ax - 46 + i * 10.2, ay + 6]], 'rgba(40,20,8,0.5)', 0.9);
      farola(ctx, ax - 38, ay - 4, 0.85, k); farola(ctx, ax + 38, ay - 4, 0.85, k);
      caja(ctx, ax - 14, ay - 7, 6, '#e8304a', '#ffd84d'); caja(ctx, ax + 2, ay - 6, 5, '#3aa85a', '#fff'); caja(ctx, ax + 15, ay - 8, 7, '#4a7ae8', '#ffd84d');
      // obstáculos
      for (const o of L.obstacles) {
        if (o.kind === 'cabana') { sumando(ctx, () => luz(ctx, o.x, o.y + 14, o.r * 2.3, '#ffb84a', 0.28)); cabana(ctx, o.x, o.y, o.r, k); }
        else if (o.kind === 'lagoHelado') {
          ell(ctx, o.x, o.y + 3, o.r * 1.12, o.r * 0.9, 0, '#f0f7ff'); ell(ctx, o.x, o.y, o.r, o.r * 0.78, 0, lg(ctx, o.x - o.r, o.y - o.r, o.x + o.r, o.y + o.r, ['#d0f0ff', '#8acaf0', '#5a9ad4']), '#4a84bc', 1.2);
          for (let i = 0; i < 6; i++) { const a = rng() * 6, r = o.r * 0.5; curva(ctx, o.x + Math.cos(a) * r, o.y + Math.sin(a) * r * 0.7, o.x + Math.cos(a + 0.9) * r * 1.2, o.y + Math.sin(a + 0.9) * r * 0.8, o.x + Math.cos(a + 1.9) * r, o.y + Math.sin(a + 1.9) * r * 0.7, 'rgba(255,255,255,0.75)', 1); }
          ell(ctx, o.x - o.r * 0.35, o.y - o.r * 0.32, o.r * 0.3, o.r * 0.09, -0.4, 'rgba(255,255,255,0.7)');
        } else if (o.kind === 'munecoAdorno') { ctx.save(); ctx.translate(o.x, o.y); ell(ctx, 4, 16, 20, 7, 0, 'rgba(8,16,40,0.4)'); D.ART.munecoNieve(ctx, PD.ENEMIES.munecoNieve, 17, 0); ctx.restore(); }
        else if (o.kind === 'arbolNavidad') {
          const s = o.r;
          sumando(ctx, () => luz(ctx, o.x, o.y - 10, s * 2.4, '#ffd070', 0.3));
          pinoNevado(ctx, o.x, o.y - 2, s * 0.98, false);
          for (let i = 0; i < 4; i++) { const w = s * (0.8 - i * 0.18), y = o.y + s * (0.36 - i * 0.4); curva(ctx, o.x - w * 0.8, y - 5, o.x, y + 9, o.x + w * 0.8, y - 7, '#ffd84d', 2.2); for (let q = 0; q < 5 - i; q++) { const u = (q + 0.5) / (5 - i), X = o.x - w * 0.8 + u * w * 1.6, Y = y - 2 + Math.sin(u * Math.PI) * 4 - s * 0.09; circle(ctx, X, Y, s * 0.075, sg(ctx, X, Y, s * 0.075, LUCES[(q + i) % 5], 0.5), 'rgba(30,10,10,0.6)', 0.7); } }
          for (const [dx, dy, q, col, ci] of [[-34, 26, 8, '#e8304a', '#ffd84d'], [-18, 32, 6, '#4a7ae8', '#fff'], [18, 31, 7, '#3aa85a', '#ff5a5a'], [35, 25, 8, '#c07bff', '#ffe95a'], [2, 35, 5, '#ffd84d', '#e8304a']]) caja(ctx, o.x + dx, o.y + dy, q, col, ci);
        }
      }
      // pinos, faroles, bastones y regalos
      for (const [x, y, s, v] of sitios(L, paths, rng, 62, 11, 23, 17, (x, y, s) => libre(x, y, s + 4) && Math.hypot(x - ax, y - ay) > 60 + s)) {
        if (v < 0.66) pinoNevado(ctx, x, y, s, v < 0.2);
        else if (v < 0.78) { sumando(ctx, () => luz(ctx, x, y - 26, 58, '#ffc060', 0.3)); farola(ctx, x, y + 6, 1, k); }
        else if (v < 0.88) baston(ctx, x - 4, y + 8, s * 0.95);
        // (sin regalos de adorno: se confundirían con los que se tocan)
        else { ell(ctx, x, y, s * 1.2, s * 0.6, 0, '#e8f2ff'); ell(ctx, x - 3, y - 3, s * 0.8, s * 0.36, 0, '#ffffff'); }
      }
      const g = puertas(ctx, paths, 'navidad', k);
      ctx.fillStyle = lg(ctx, 0, 0, W, H, ['rgba(180,210,255,0.14)', 'rgba(0,0,0,0)', 'rgba(10,8,60,0.2)']); ctx.fillRect(0, 0, W, H);
      vineta(ctx, '#060c2c', 0.62);
      return g;
    },
    debajo(c, g, L, paths, t, E) {
      const O = E.orillas || (E.orillas = orillas(paths, 27, PD.PATH_HALF + 9));
      // guirnalda: los colores corren por las orillas del sendero
      for (let i = 0; i < O.length; i++) { const [x, y] = O[i], on = 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.6 - i * 0.9)), col = LUCES[i % 5]; circle(c, x, y, 2.5, shade(col, -0.25 + on * 0.35)); c.globalAlpha = on; circle(c, x - 0.7, y - 0.8, 0.9, '#fff'); c.globalAlpha = 1; }
      sumando(c, () => { for (let i = 0; i < O.length; i++) { const on = Math.max(0, Math.sin(t * 2.6 - i * 0.9)); if (on > 0.25) luz(c, O[i][0], O[i][1], 15, LUCES[i % 5], on * 0.42); } });
      for (const o of L.obstacles) {
        if (o.kind === 'arbolNavidad') {
          sumando(c, () => { for (let i = 0; i < 16; i++) { const lv = i % 4, w = o.r * (0.72 - lv * 0.17), x = o.x + Math.sin(i * 2.1) * w, y = o.y + o.r * (0.3 - lv * 0.4), on = Math.max(0, Math.sin(t * 3 + i * 1.9)); luz(c, x, y, 11, LUCES[i % 5], on * 0.75); } const p = 0.8 + 0.2 * Math.sin(t * 3); luz(c, o.x, o.y - o.r * 1.42, 34 * p, '#ffe08a', 0.7); });
          star(c, o.x, o.y - o.r * 1.42, 10, 4.4, 5, Math.sin(t) * 0.12, '#fff3a8', '#c88a10', 1);
        } else if (o.kind === 'cabana') for (let i = 0; i < 4; i++) { const p = (t * 0.22 + i / 4 + hash(o.x)) % 1, s = o.r / 34; c.globalAlpha = 0.34 * Math.sin(p * Math.PI); circle(c, o.x + 17 * s + Math.sin(p * 4 + i) * 6, o.y - 44 * s - p * 40, 4 + p * 10, '#e8f0ff'); c.globalAlpha = 1; }
        else if (o.kind === 'lagoHelado') {   // un pingüino que patina
          const a = t * 0.7, x = o.x + Math.cos(a) * o.r * 0.55, y = o.y + Math.sin(a) * o.r * 0.38 + Math.sin(a * 2) * 3;
          c.save(); c.translate(x, y); if (Math.sin(a) > 0) c.scale(-1, 1); c.rotate(0.14 * Math.sin(t * 4));
          ell(c, 0, 1, 5, 2, 0, 'rgba(20,50,100,0.3)'); ell(c, 0, -5, 4.2, 6, 0, '#1a2030'); ell(c, 1, -4.4, 2.7, 4.6, 0, '#fff'); circle(c, 0.4, -11, 3.3, '#1a2030'); circle(c, 1.4, -11, 1.9, '#fff'); circle(c, 1.9, -11.4, 0.7, '#111'); shape(c, [[3, -11], [6, -10.2], [3, -9.6]], '#ff9a2a'); rrect(c, -3.6, -8.6, 7.4, 2, 1, '#e8304a'); linea(c, [[-3, -8], [-7, -6 + Math.sin(t * 6)]], '#e8304a', 2);
          c.restore();
        }
      }
    },
    medio(c, g, t) {
      const mu = g.mu, Q = PD.QUINTA.tren, sil = mu.silbatoT > 0, s0 = g.active ? mu.s : 0;
      if (sil) sumando(c, () => { for (let i = 1; i < 12; i++) { PD.enVia(mu.via, s0 - Q.vagones * Q.sep - 20 - i * 9, tmp); luz(c, tmp.x, tmp.y, 20 - i, '#ffb84a', 0.4 * (1 - i / 12)); } });
      const COL = ['#c8283a', '#2f9a52', '#3a68c8', '#d8901a', '#8a3ac8'];
      for (let i = Q.vagones; i >= 0; i--) {
        PD.enVia(mu.via, s0 - i * Q.sep, tmp);
        const { x, y, a } = tmp, col = COL[i % 5], tr = g.active && mu.espera <= 0 ? Math.sin(t * 30 + i * 2) * 0.5 : 0;
        c.save(); c.translate(x, y); c.rotate(a);
        c.globalAlpha = 0.4; rrect(c, -18, -8, 38, 24, 5, '#040a20'); c.globalAlpha = 1; c.translate(0, tr);
        for (const wx of [-10, 9]) for (const wy of [-12.5, 9.5]) rrect(c, wx - 4.5, wy, 9, 3.4, 1.5, '#14161e', '#5a6070', 0.7);
        linea(c, [[-20, 0], [-16, 0]], '#c8a04a', 3);
        if (i) {
          rrect(c, -16, -11, 32, 22, 3.5, lg(c, 0, -11, 0, 11, [shade(col, 0.4), col, shade(col, -0.4)]), '#12080a', 1.3); rrect(c, -13, -8, 26, 16, 2, shade(col, -0.62), '#ffd84d', 1);
          if (i % 2) { caja(c, -6, -1, 6, '#ffd84d', '#e8304a'); caja(c, 7, 1, 5, '#5ad1ff', '#fff'); circle(c, 4, -5, 3, '#ff8af0'); } else { for (let q = 0; q < 5; q++) circle(c, -8 + q * 4, (q % 2) * 5 - 2.5, 3.6, sg(c, -8 + q * 4, (q % 2) * 5 - 2.5, 3.6, LUCES[q], 0.5), 'rgba(0,0,0,0.4)', 0.6); }
          for (let q = 0; q < 4; q++) circle(c, -12 + q * 8, -11, 1.7, LUCES[(q + ((t * 4) | 0)) % 5]);
        } else {
          shape(c, [[17, -11], [27, 0], [17, 11]], lg(c, 17, 0, 27, 0, ['#8a929e', '#e8eef6']), '#1a1c24', 1.2); linea(c, [[18, -6], [23, 0], [18, 6]], '#5a626e', 1);
          rrect(c, -4, -9, 23, 18, 6, lg(c, 0, -9, 0, 9, ['#5a6070', '#262a36', '#0e1016']), '#05060a', 1.3); for (const q of [2, 8, 14]) linea(c, [[q, -8.6], [q, 8.6]], '#ffd84d', 1.4);
          rrect(c, -18, -12, 17, 24, 3, lg(c, 0, -12, 0, 12, ['#ff6a7a', col, '#6a0e1a']), '#24060a', 1.4); rrect(c, -15, -8, 10, 16, 2, 'rgba(255,220,140,0.9)', '#5a1a10', 1); rrect(c, -19.5, -13.5, 20, 5, 2.5, '#f4faff', '#9ab4d4', 0.7);
          circle(c, 12, 0, 4.4, '#2a2e3a', '#ffd84d', 1.6); circle(c, 12, 0, 2.2, '#050608'); circle(c, 4.5, 0, 3, sg(c, 4.5, 0, 3, '#ffd84d', 0.5), '#6a4400', 0.8);
          star(c, 19, 0, 3.6, 1.5, 5, 0, '#fff3a8'); c.save(); c.translate(-9, 0); circle(c, 0, 0, 4.4, null, '#2f9a52', 2.6); circle(c, 0, 4.4, 1.3, '#ff3a4a'); c.restore();
          sumando(c, () => { const gr = c.createLinearGradient(22, 0, 104, 0); gr.addColorStop(0, sil ? 'rgba(255,230,140,0.75)' : 'rgba(255,240,190,0.5)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(22, -3); c.lineTo(104, -27); c.lineTo(104, 27); c.lineTo(22, 3); c.fill(); });
        }
        c.restore();
        if (!i && Math.random() < (g.active && mu.espera <= 0 ? (sil ? 0.9 : 0.42) : 0.1)) addP({ k: 'smoke', x: x + Math.cos(a) * 12, y: y + Math.sin(a) * 12, vx: -Math.cos(a) * 14, vy: -22 - Math.random() * 14, t: 0, T: 1.1, r: 5 });
        if (!i && g.active) { if (mu.cd <= 0) invita(c, x, y, 16, t, '🔔'); else reposo(c, x, y - 24, 6, mu.cd / Q.silbato); }
      }
    },
    encima(c, g, t) {
      const mu = g.mu, RG = { oro: ['#ffc83a', '#fff3b0'], energia: ['#3ac888', '#eafff4'], cacao: ['#a8602a', '#ffe0b0'], nieve: ['#5ab8ff', '#ffffff'] };
      for (const q of mu.regalos) {
        const y = q.y - Math.abs(Math.sin(t * 4 + q.x)) * 6, [a, b] = RG[q.tipo], f = q.t / PD.QUINTA.regalo.dur;
        if (f < 0.25 && Math.sin(t * 18) > 0.4) continue;
        sumando(c, () => luz(c, q.x, y, 34, a, 0.55)); ell(c, q.x, q.y + 11, 11, 4, 0, 'rgba(4,10,32,0.45)');
        c.save(); c.translate(q.x, y); c.rotate(Math.sin(t * 5 + q.y) * 0.1); caja(c, 0, 0, 10, a, b); c.restore();
        c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.globalAlpha = 0.85; c.beginPath(); c.arc(q.x, q.y, 19, -TAU / 4, -TAU / 4 + TAU * f); c.stroke(); c.globalAlpha = 1;
      }
      if (mu.trineo) {
        const T = mu.trineo, y = T.y - 46 + Math.sin(t * 7) * 3;
        c.globalAlpha = 0.3; ell(c, T.x + 10, T.y + 6, 90, 10, 0, '#000'); c.globalAlpha = 1;
        sumando(c, () => { for (let i = 0; i < 26; i++) { const x = T.x - 30 - i * 11; star(c, x, y + 6 + Math.sin(i * 1.7 + t * 9) * 8, 5 - i * 0.16, 1.6, 4, t * 3 + i, rgba('#ffe08a', 1 - i / 26)); } });
        for (let i = 0; i < 3; i++) {   // renos
          const x = T.x + 48 + i * 34, yy = y - 4 + Math.sin(t * 9 + i) * 3, m = Math.sin(t * 16 + i * 2) * 5;
          linea(c, [[x - 30, yy + 6], [x, yy + 2]], '#8a4a1a', 1.4);
          for (const [dx, k] of [[-8, 1], [-5, -1], [6, 1], [9, -1]]) linea(c, [[x + dx, yy + 5], [x + dx + m * k, yy + 14]], '#5a3018', 2.4);
          ell(c, x, yy + 1, 13, 6, 0, sg(c, x, yy + 1, 13, '#a86a3a'), '#3a1c0a', 1); shape(c, [[x + 7, yy], [x + 15, yy - 10], [x + 24, yy - 7], [x + 23, yy - 4], [x + 13, yy + 2]], '#a86a3a', '#3a1c0a', 1); circle(c, x + 24, yy - 6, i === 2 ? 2.8 : 1.7, i === 2 ? '#ff2a3a' : '#2a140a'); circle(c, x + 17, yy - 8.4, 1, '#111');
          for (const q of [-1, 1]) { linea(c, [[x + 15, yy - 10], [x + 12 + q * 3, yy - 19], [x + 16 + q * 5, yy - 23]], '#e8d0a0', 1.6); }
        }
        c.beginPath(); c.moveTo(T.x - 26, y - 10); c.quadraticCurveTo(T.x - 32, y + 12, T.x - 14, y + 12); c.lineTo(T.x + 20, y + 12); c.quadraticCurveTo(T.x + 34, y + 8, T.x + 30, y - 6); c.quadraticCurveTo(T.x + 10, y + 4, T.x - 26, y - 10); c.closePath(); c.fillStyle = lg(c, 0, y - 10, 0, y + 12, ['#ff6a6a', '#c81a2a', '#7a0a14']); c.fill(); c.strokeStyle = '#ffd84d'; c.lineWidth = 1.8; c.stroke();
        curva(c, T.x - 26, y + 18, T.x + 20, y + 21, T.x + 38, y + 8, '#ffd84d', 2.6);
        circle(c, T.x - 14, y - 14, 12, sg(c, T.x - 14, y - 14, 12, '#8a5a34'), '#2a140a', 1); caja(c, T.x - 20, y - 24, 5, '#3aa85a', '#fff'); caja(c, T.x - 8, y - 26, 5, '#4a8ae8', '#ffd84d');
        ell(c, T.x + 9, y - 6, 9, 11, 0, '#e8202e', '#5a0a10', 1); circle(c, T.x + 11, y - 20, 6, '#ffd8b8', '#7a4020', 0.8); ell(c, T.x + 13, y - 15, 6, 6, 0, '#fff'); shape(c, [[T.x + 5, y - 23], [T.x + 1, y - 34], [T.x + 17, y - 24]], '#e8202e', '#5a0a10', 0.8); circle(c, T.x + 1, y - 34, 2.6, '#fff'); rrect(c, T.x + 4, y - 25.5, 14, 3.4, 1.7, '#fff');
      }
    },
    clima(c, g, t) {
      const villa = g.evento && g.evento.id === 'villancico';
      sumando(c, () => { for (let i = 0; i < 3; i++) { const y = 34 + i * 20, gr = c.createLinearGradient(0, y - 50, 0, y + 60), k = 0.075 + 0.03 * Math.sin(t * 0.5 + i); gr.addColorStop(0, 'rgba(80,255,190,0)'); gr.addColorStop(0.5, i % 2 ? `rgba(150,120,255,${k})` : `rgba(80,255,190,${k})`); gr.addColorStop(1, 'rgba(80,255,190,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(0, y + 60); for (let x = 0; x <= W; x += 50) c.lineTo(x, y + Math.sin(x * 0.007 + t * 0.4 + i * 2) * 26 - 40); for (let x = W; x >= 0; x -= 50) c.lineTo(x, y + Math.sin(x * 0.007 + t * 0.4 + i * 2) * 26 + 60); c.fill(); } });
      c.fillStyle = '#fff';
      for (let i = 0; i < 120; i++) { const z = hash(i), x = (hash(i + 3) * W + t * (8 + z * 14) + Math.sin(t * 0.8 + i) * 14) % W, y = (hash(i + 9) * H + t * (22 + z * 42)) % H; c.globalAlpha = 0.35 + z * 0.55; c.beginPath(); c.arc(x, y, 0.8 + z * 2, 0, TAU); c.fill(); }
      c.globalAlpha = 1;
      if (villa) { c.font = '700 22px Fredoka, sans-serif'; c.textAlign = 'center'; for (let i = 0; i < 12; i++) { const p = (t * 0.16 + hash(i)) % 1; c.globalAlpha = Math.sin(p * Math.PI) * 0.8; c.fillStyle = LUCES[i % 5]; c.fillText(i % 2 ? '♪' : '♫', hash(i + 40) * W + Math.sin(t * 2 + i) * 18, H - p * H); } c.globalAlpha = 1; }
    }
  };
  PD.mundos5 = { MU, luz, sumando, trazo, orillas, sitios, puertas, vineta, invita, reposo, LUCES };

  // ===================== lo común a los cinco mundos ======================
  const ESTADO = new WeakMap();   // por reino: lo que se calcula una vez (orillas, sitios)
  const est = L => { let e = ESTADO.get(L); if (!e) ESTADO.set(L, e = {}); return e; };
  const mundo = L => MU[L.mundo] || {};
  let cambio = null;   // el fondo anterior, para pasar de uno a otro de a poco (estaciones)

  const A = PD.arte5 = {
    RECTO: F5.RECTO,
    // qué fondo toca: las estaciones y los mundos del Cartucho tienen varios
    variante(g) { const mu = g.mu; return mu.tipo === 'estaciones' ? mu.est : mu.tipo === 'cartucho' ? Math.min(3, Math.floor((g.active ? g.round : Math.max(0, g.round)) / 25)) : 0; },
    fondo(ctx, L, paths, v) { return mundo(L).fondo(ctx, L, paths, ctx.getTransform().a || 1, v || 0); },
    // el mapa entero quieto en un instante (la miniatura)
    mini(ctx, L, paths) { const m = mundo(L); if (m.debajo) m.debajo(ctx, null, L, paths, 1.3, est(L), 0); if (m.mini) m.mini(ctx, L, paths); },
    cambia(viejo, t) { cambio = { c: viejo, t }; },
    fundido(ctx, t) { if (!cambio) return; const k = (t - cambio.t) / 1.2; if (!(k >= 0 && k < 1)) { cambio = null; return; } ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - k; ctx.drawImage(cambio.c, 0, 0); ctx.restore(); },
    debajo(ctx, g, t) { const m = mundo(g.L); if (m.debajo) m.debajo(ctx, g, g.L, g.paths, t, est(g.L), A.variante(g)); },
    suelo(ctx, g, t) {
      const mu = g.mu, m = mundo(g.L);
      if (m.suelo) m.suelo(ctx, g, t, est(g.L));
      for (const q of mu.charcos) {
        const a = Math.min(1, q.t / 0.6); c0(ctx, a * 0.9, () => { ell(ctx, q.x, q.y, q.r, q.r * 0.72, 0, sg(ctx, q.x, q.y, q.r, '#6a3416', 0.25, -0.35), '#3a1a08', 1.6); for (let i = 0; i < 4; i++) { const an = i * 1.7 + q.x; ell(ctx, q.x + Math.cos(an) * q.r * 0.85, q.y + Math.sin(an) * q.r * 0.6, q.r * 0.25, q.r * 0.17, 0, '#5a2a10'); } ell(ctx, q.x - q.r * 0.3, q.y - q.r * 0.3, q.r * 0.3, q.r * 0.09, -0.3, 'rgba(255,220,180,0.5)'); });
        for (let i = 0; i < 3; i++) { const p = (t * 0.8 + i / 3) % 1; ctx.globalAlpha = (1 - p) * a; ctx.fillStyle = '#8aff9a'; ctx.font = '700 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('+', q.x + Math.sin(i * 2.4) * q.r * 0.5, q.y - p * 22); } ctx.globalAlpha = 1;
      }
      for (const b of mu.bolas) {
        ell(ctx, b.x + 2, b.y + b.r * 0.7, b.r * 1.05, b.r * 0.45, 0, 'rgba(6,14,40,0.35)');
        circle(ctx, b.x, b.y, b.r, sg(ctx, b.x, b.y, b.r, '#e8f3ff', 0.5, -0.28), '#86a8ce', 1.2);
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(-b.rot); for (let i = 0; i < 4; i++) { const an = i * 1.6; ctx.strokeStyle = 'rgba(110,150,200,0.5)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(Math.cos(an) * b.r * 0.4, Math.sin(an) * b.r * 0.4, b.r * 0.34, an, an + 2); ctx.stroke(); } ctx.restore();
        if (Math.random() < 0.5) addP({ k: 'gib', x: b.x + (Math.random() - 0.5) * b.r * 2, y: b.y + b.r * 0.6, vx: (Math.random() - 0.5) * 50, vy: -20 - Math.random() * 30, t: 0, T: 0.45, c: '#ffffff', r: 1.8 });
      }
      for (const o of mu.olas) { const n = 9; for (let i = 0; i < n; i++) { const u = (i / (n - 1) - 0.5) * o.r * 1.7, x = o.x - Math.sin(o.a) * u, y = o.y + Math.cos(o.a) * u, z = 13 + Math.sin(t * 11 + i) * 4; circle(ctx, x + Math.cos(o.a) * Math.abs(u) * 0.35, y + Math.sin(o.a) * Math.abs(u) * 0.35, z, sg(ctx, x, y, z, '#7a4020', 0.35, -0.35), '#3a1a08', 1); circle(ctx, x - Math.cos(o.a) * 9, y - Math.sin(o.a) * 9, z * 0.5, '#fff0dc'); } }
    },
    medio(ctx, g, t) { const m = mundo(g.L); if (m.medio) m.medio(ctx, g, t); },
    encima(ctx, g, t) {
      for (const h of g.mu.hilos) {   // los hilos de chicle, de uno a otro
        const es = h.es.filter(e => !e.dead); if (es.length < 2) continue;
        for (const [w, col] of [[6, 'rgba(190,40,120,0.5)'], [3.4, '#ff8ac8'], [1.2, '#ffe0f0']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); es.forEach((e, i) => { if (!i) ctx.moveTo(e.x, e.y); else { const a = es[i - 1]; ctx.quadraticCurveTo((a.x + e.x) / 2, (a.y + e.y) / 2 + 9 + Math.sin(t * 6 + i) * 3, e.x, e.y); } }); ctx.stroke(); }
        for (const e of es) circle(ctx, e.x, e.y + 2, 4.5, '#ff8ac8', '#b83a80', 1);
      }
      const m = mundo(g.L); if (m.encima) m.encima(ctx, g, t);
    },
    clima(ctx, g, t) { const m = mundo(g.L); if (m.clima) m.clima(ctx, g, t); },

    // ----------------------------- enemigos -----------------------------
    // otra versión del dibujo según cómo va (mordido, hecho bola, por pisos…)
    forma(e) {
      const d = e.d;
      if (d.mordidas) { const n = Math.min(2, Math.floor((1 - e.hp / e.maxHp) * 3)); return n ? 'galleta' + n : null; }
      if (e.bolaT > 0) return 'erizoBola';
      if (d.pisos && e.piso) return 'majestadPastel' + e.piso;
      if (d.ciclo4) return 'ciervoEterno' + (e.forma4 || 0);
      if (d.fases && e.fase) return 'jefeFinal' + e.fase;
      return null;
    },
    talla(e) { return e.fus > 1 ? 1 + 0.2 * (e.fus - 1) : e.crecido > 1 ? 0.8 + 0.42 * (e.crecido - 1) + 0.2 : e.comidos ? 1 + e.comidos * 0.05 : 1; },
    // detrás del enemigo: la cola de la serpiente
    detras(ctx, g, e, t) {
      if (!e.d.come) return;
      const n = 3 + e.comidos, path = g.paths[e.path], s = D.enemySprite(e.d, 0, 'serpienteSeg');
      for (let i = n; i > 0; i--) { PD.posAt(path, Math.max(0, e.dist - i * e.d.r * 1.25), tmp); ctx.save(); ctx.translate(Math.round(tmp.x / 3) * 3, Math.round(tmp.y / 3) * 3); D.blit(ctx, s); ctx.restore(); }
    },
    // encima del enemigo (el lienzo ya está en su sitio)
    estado(ctx, g, e, t, r) {
      const d = e.d;
      if (e.guard > 0) { ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 5); circle(ctx, 0, 0, r + 6, null, '#ffd84d', 2.4); ctx.globalAlpha = 1; for (let i = 0; i < e.guard; i++) { const a = -TAU / 4 + (i - (d.guardia - 1) / 2) * 0.36; shape(ctx, [[Math.cos(a) * (r + 9) - 3, Math.sin(a) * (r + 9) - 3], [Math.cos(a) * (r + 9) + 3, Math.sin(a) * (r + 9) - 3], [Math.cos(a) * (r + 9), Math.sin(a) * (r + 9) + 4]], '#ffd84d', '#6a4400', 0.8); } }
      if (e.racha > 0.35) { ctx.save(); ctx.rotate(e.a); sumando(ctx, () => { for (let i = 0; i < 4; i++) { const p = (t * 3 + i / 4) % 1; ctx.globalAlpha = (1 - p) * e.racha; ell(ctx, -r - p * 26, (i - 1.5) * 5, 10, 1.4, 0, i % 2 ? '#ff3ac8' : '#3affff'); } }); ctx.globalAlpha = 1; ctx.restore(); }
      if (d.giro) {   // el caramelo que gira y tapa la mitad
        ctx.save(); ctx.rotate(e.giroA); const R = r + 9;
        for (const [w, col] of [[8, '#8a1a34'], [6, '#ffffff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, R, -1.37, 1.37); ctx.stroke(); }
        ctx.strokeStyle = '#ff4a6a'; ctx.lineWidth = 6; ctx.setLineDash([7, 8]); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(0, 0, R, -1.37, 1.37); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'round'; ctx.restore();
      }
      if (e.cuentaT > 0) {   // la cuenta atrás del DJ
        const n = Math.ceil(e.cuentaT), p = 1 - (e.cuentaT % 1), f = Math.max(0, Math.min(1, (e.hp - e.cuentaHp) / (e.maxHp * d.cuenta.hp)));
        sumando(ctx, () => luz(ctx, 0, -r - 34, 60, n % 2 ? '#ff3ac8' : '#3affff', 0.6));
        ctx.font = `700 ${Math.round(40 + 16 * (1 - p))}px Fredoka, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 7; ctx.strokeStyle = '#0a0a1e'; ctx.fillStyle = n % 2 ? '#ff8ae0' : '#8affff'; ctx.strokeText(n, 0, -r - 22); ctx.fillText(n, 0, -r - 22);
        rrect(ctx, -44, -r - 14, 88, 8, 4, '#0a0a1e', '#ffffff', 1); if (f > 0) rrect(ctx, -42, -r - 12, 84 * f, 4, 2, '#8aff5a');
      }
      if (d.pisos) { const col = ['#d8dee6', '#c07bff', '#ff8a3d'][e.piso]; ctx.save(); ctx.rotate(-t); ctx.setLineDash([8, 7]); circle(ctx, 0, 0, r + 10, null, col, 3.4); ctx.setLineDash([]); ctx.restore(); }
      if (d.ciclo4) { const E = PD.ESTACIONES[e.forma4]; sumando(ctx, () => luz(ctx, 0, 0, r * 1.9, E.color, 0.28 + 0.1 * Math.sin(t * 3))); ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(E.icon, 0, -r * 2 - 4); if (e.forma4 === 3) poly(ctx, 0, 0, r + 12, 8, t * 0.4, 'rgba(180,235,255,0.2)', '#dff8ff', 2.4); }
      if (d.sonido) { const p = 1 - Math.max(0, e.sonidoT) / d.sonido.every; if (p > 0.75) { ctx.globalAlpha = (p - 0.75) * 3; circle(ctx, 0, 0, d.sonido.r * p, null, '#ff3ac8', 2); ctx.globalAlpha = 1; } }
      if (e.fus > 1) { ctx.font = '700 13px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#5a0a2a'; ctx.fillStyle = '#fff'; ctx.strokeText('x' + e.fus, 0, r * 1.5 + 8); ctx.fillText('x' + e.fus, 0, r * 1.5 + 8); }
      if (d.pinta && e.pintaT < 0.6) sumando(ctx, () => luz(ctx, r, -r * 0.6, 14, d.accent, 0.8));
    },

    // ------------------------------- torres -------------------------------
    torre(ctx, g, tw, t) {
      const mu = g.mu, s = tw.def.size;
      if (tw.type === 'guardian' && mu.est !== undefined) {   // la copa del guardián, de la estación
        const E = PD.ESTACIONES[mu.est], C = [['#ff9ad0', '#ffd0e8', '#8ad85a'], ['#5ac83a', '#9ae85a', '#ffd84d'], ['#ff8a3a', '#d8481a', '#ffc83a'], ['#eaf6ff', '#bfe4ff', '#ffffff']][mu.est];
        for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + Math.sin(t + i) * 0.05, R = i % 3 ? s * 0.62 : s * 0.4, x = tw.x + Math.cos(a) * R, y = tw.y - s * 0.62 + Math.sin(a) * R * 0.5; circle(ctx, x, y, s * 0.36, sg(ctx, x, y, s * 0.36, C[i % 3], 0.3, -0.3), 'rgba(20,20,10,0.35)', 0.7); }
        sumando(ctx, () => luz(ctx, tw.x, tw.y - s * 0.6, s * 1.9, E.color, 0.25 + 0.08 * Math.sin(t * 3)));
      }
      if (tw.type === 'arcade' && tw.combo > 1) { ctx.font = `700 ${11 + Math.min(7, tw.combo / 8)}px Fredoka, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3.4; ctx.strokeStyle = '#0a0a1e'; ctx.fillStyle = tw.combo >= tw.s.comboMax ? '#ffd84d' : '#8affff'; ctx.strokeText('x' + tw.combo, tw.x, tw.y - s - 9); ctx.fillText('x' + tw.combo, tw.x, tw.y - s - 9); }
      if (tw.carbonT > 0) { for (let i = 0; i < 6; i++) { const a = i * 1.1 + tw.x; poly(ctx, tw.x + Math.cos(a) * s * 0.62, tw.y + Math.sin(a) * s * 0.55, 5 + (i % 3), 5, a, '#1e1a1a', '#5a4a44', 1); } for (let i = 0; i < 3; i++) { const p = (t * 0.7 + i / 3) % 1; ctx.globalAlpha = 0.5 * (1 - p); circle(ctx, tw.x + Math.sin(i * 3 + t) * 7, tw.y - p * 28, 4 + p * 6, '#3a3434'); } ctx.globalAlpha = 1; }
      if (tw.pintadaT > 0) { ctx.globalAlpha = 0.85; const C = ['#aaff3a', '#ff3ac8', '#3affff']; for (let i = 0; i < 6; i++) { const a = i * 1.05 + tw.y; circle(ctx, tw.x + Math.cos(a) * s * 0.55, tw.y + Math.sin(a) * s * 0.5, 4 + (i % 3) * 2, C[i % 3]); linea(ctx, [[tw.x + Math.cos(a) * s * 0.55, tw.y + Math.sin(a) * s * 0.5], [tw.x + Math.cos(a) * s * 0.55, tw.y + Math.sin(a) * s * 0.5 + 9]], C[i % 3], 2.4); } ctx.globalAlpha = 1; }
      if (g.active && (mu.cacaoT > 0 || mu.estrellaT > 0)) { ctx.save(); ctx.translate(tw.x, tw.y); ctx.rotate(t * 3); ctx.setLineDash([5, 6]); circle(ctx, 0, 0, s + 8, null, mu.cacaoT > 0 ? '#ffb070' : `hsl(${(t * 260) % 360},95%,70%)`, 2.4); ctx.setLineDash([]); ctx.restore(); }
    },

    // --------------------- proyectiles, obuses y efectos ---------------------
    proyectil(ctx, p, t) {
      const C = ['#ff5ad8', '#3affff', '#ffd84d', '#8aff5a', '#ff7a4a'];
      if (p.kind.startsWith('chispa')) { const col = C[+p.kind[6]]; sumando(ctx, () => { ell(ctx, -7, 0, 10, 2.2, 0, rgba(col, 0.55)); luz(ctx, 0, 0, 9, col, 0.8); }); star(ctx, 0, 0, 3.6, 1.3, 4, t * 9, '#ffffff'); }
      else if (p.kind === 'estacion0') { sumando(ctx, () => luz(ctx, 0, 0, 10, '#ff8ad0', 0.6)); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t * 8; circle(ctx, Math.cos(a) * 3.2, Math.sin(a) * 3.2, 2.4, '#ff9ad0'); } circle(ctx, 0, 0, 1.8, '#ffe95a'); }
      else if (p.kind === 'estacion1') { sumando(ctx, () => { luz(ctx, 0, 0, 15, '#ff8a2a', 0.85); ell(ctx, -8, 0, 9, 3, 0, 'rgba(255,140,30,0.6)'); }); circle(ctx, 0, 0, 3.6, '#fff1a8'); }
      else if (p.kind === 'estacion2') { ctx.rotate(t * 13); D.leaf(ctx, 9, 4, '#ff7a2a'); ctx.rotate(Math.PI); D.leaf(ctx, 9, 4, '#d8381a'); }
      else if (p.kind === 'estacion3') { sumando(ctx, () => ell(ctx, -6, 0, 9, 2.6, 0, 'rgba(150,230,255,0.5)')); shape(ctx, [[9, 0], [-3, -3.4], [-7, 0], [-3, 3.4]], '#eafaff', '#4aa8dc', 0.9); }
      else if (p.kind === 'pixel') { ctx.rotate(-p.ang); sumando(ctx, () => luz(ctx, 0, 0, 12, '#5ad8ff', 0.6)); ctx.fillStyle = '#5ad8ff'; ctx.fillRect(-4, -4, 8, 8); ctx.fillStyle = '#fff'; ctx.fillRect(-2, -2, 4, 4); }
      else circle(ctx, 0, 0, 3, '#fff');
    },
    cohete(ctx, s, t) {
      const k = Math.max(0, s.t / s.T), x = s.x0 + (s.x1 - s.x0) * k, y0 = s.y0 + (s.y1 - s.y0) * k, h = Math.sin(k * Math.PI) * (s.cohete === 'cohete' ? 34 : 84), y = y0 - h;
      ctx.globalAlpha = 0.3; ell(ctx, x, y0, 6, 3, 0, '#000'); ctx.globalAlpha = 1;
      if (s.cohete === 'carbon') { ctx.save(); ctx.translate(x, y); ctx.rotate(k * 11); poly(ctx, 0, 0, 8, 6, 0.3, sg(ctx, 0, 0, 8, '#3a3230'), '#0a0808', 1); ctx.restore(); addP({ k: 'smoke', x, y, vx: 0, vy: -5, t: 0, T: 0.4, r: 3 }); return; }
      if (s.cohete === 'pixel') { sumando(ctx, () => luz(ctx, x, y, 22, '#ff3a5a', 0.7)); ctx.fillStyle = '#ff3a5a'; ctx.fillRect(Math.round(x / 3) * 3 - 7, Math.round(y / 3) * 3 - 7, 14, 14); ctx.fillStyle = '#ffd84d'; ctx.fillRect(Math.round(x / 3) * 3 - 3, Math.round(y / 3) * 3 - 3, 6, 6); return; }
      const col = ['#ff5ad8', '#3affff', '#ffd84d', '#8aff5a', '#ff7a4a'][s.col];
      const a = Math.atan2((s.y1 - s.y0) - Math.cos(k * Math.PI) * 34 * Math.PI, s.x1 - s.x0);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); sumando(ctx, () => { luz(ctx, -10, 0, 13, '#ffb040', 0.9); ell(ctx, -16, 0, 12, 2.6, 0, 'rgba(255,200,90,0.6)'); }); rrect(ctx, -7, -2.8, 13, 5.6, 1.5, col, '#1a0a24', 0.8); shape(ctx, [[5, -4], [11, 0], [5, 4]], '#ff3a4a', '#5a0a14', 0.7); ctx.restore();
      addP({ k: 'gib', x: x - Math.cos(a) * 9, y: y - Math.sin(a) * 9, vx: (Math.random() - 0.5) * 24, vy: 14, t: 0, T: 0.35, c: '#ffe08a', r: 1.6 });
    },
    efecto(ctx, f, k) {
      if (k < 0) return;
      if (f.k === 'fuego') {   // un fuego artificial
        const R = f.r * (0.25 + 0.95 * (1 - Math.pow(1 - k, 3)));
        sumando(ctx, () => {
          if (k < 0.3) luz(ctx, f.x, f.y, f.r * 1.2, '#ffffff', (0.3 - k) * 2.4);
          for (let v = 0; v < 2; v++) for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + v * 0.2 + f.x, rr = R * (v ? 0.6 : 1), x = f.x + Math.cos(a) * rr, y = f.y + Math.sin(a) * rr + k * k * 18; ctx.globalAlpha = (1 - k) * 0.95; linea(ctx, [[f.x + Math.cos(a) * rr * 0.72, f.y + Math.sin(a) * rr * 0.72 + k * k * 12], [x, y]], v ? '#ffffff' : f.color, 2.2 * (1 - k) + 0.6); circle(ctx, x, y, 2.6 * (1 - k) + 0.5, i % 2 ? '#ffffff' : f.color); }
          ctx.globalAlpha = 1;
        });
      } else if (f.k === 'viento') {
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(k * 7); sumando(ctx, () => { ctx.globalAlpha = 1 - k; for (let i = 0; i < 5; i++) { ctx.rotate(TAU / 5); ctx.strokeStyle = f.color; ctx.lineWidth = 7 * (1 - k) + 1; ctx.beginPath(); ctx.arc(f.r * 0.3, 0, f.r * (0.25 + 0.5 * k), -1.6, 0.9); ctx.stroke(); } }); ctx.restore(); ctx.globalAlpha = 1;
      } else if (f.k === 'glitch') {
        ctx.globalAlpha = 1 - k; for (let i = 0; i < 7; i++) { const w = f.r * (0.8 + hash(i + f.x) * 1.4); ctx.fillStyle = ['#3affff', '#ff3a5a', f.color][i % 3]; ctx.fillRect(f.x - w / 2 + (hash(i * 3 + f.y) - 0.5) * 34 * (0.3 + k), f.y - f.r + i * f.r * 0.3, w, 3); } ctx.globalAlpha = 1;
      }
    },
    hielo(ctx, p, a) { ctx.globalAlpha = 0.55 * a; ell(ctx, p.x, p.y, p.r, p.r * 0.8, 0, 'rgba(190,235,255,0.75)', '#ffffff', 1.2); for (let i = 0; i < 3; i++) star(ctx, p.x + Math.sin(i * 2.2 + p.x) * p.r * 0.5, p.y + Math.cos(i * 2.7) * p.r * 0.4, 5, 1.4, 6, i, '#ffffff'); ctx.globalAlpha = 1; },
    // la mira de los poderes que no son un círculo
    mira(ctx, P, m, ok, t) {
      const col = ok ? P.color : '#ff5a5a';
      ctx.setLineDash([14, 9]); ctx.lineDashOffset = -t * 60;
      if (P.banda) { ctx.fillStyle = rgba(col, 0.16); ctx.fillRect(0, m.y - P.r, W, P.r * 2); ctx.strokeStyle = col; ctx.lineWidth = 2.4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, m.y + s * P.r); ctx.lineTo(W, m.y + s * P.r); ctx.stroke(); } }
      else { ctx.fillStyle = rgba(col, 0.12); ctx.fillRect(0, 0, W, H); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.strokeRect(5, 5, W - 10, H - 10); }
      ctx.setLineDash([]); ctx.lineDashOffset = 0;
    }
  };
  function c0(ctx, a, fn) { const o = ctx.globalAlpha; ctx.globalAlpha = o * a; fn(); ctx.globalAlpha = o; }
})();
