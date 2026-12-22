// =====================================================================
//  PRO DEFENDER — Quinta Era: el dibujo de Ciudad Neón, Reino de Caramelo,
//  Valle de las Cuatro Estaciones y El Cartucho Perdido (el de Navidad y
//  lo común a los cinco, en quinta-arte.js, que va antes que este archivo).
// =====================================================================
(function () {
  const PD = globalThis.PD, D = PD.dib, F5 = PD.figuras5, TAU = Math.PI * 2, W = PD.W, H = PD.H;
  const { circle, ell, poly, star, shape, rrect, sg, lg, shade, rgba, hash } = D;
  const { linea, curva } = F5;
  const { MU, luz, sumando, trazo, orillas, sitios, puertas, vineta, invita, reposo } = PD.mundos5;
  const PW = PD.PATH_HALF * 2, tmp = { x: 0, y: 0, a: 0 };

  // ============================== 22 · NEÓN ==============================
  const NEON = ['#ff3ac8', '#3affff', '#aaff3a', '#ffd84d', '#9a6aff', '#ff6a3a'];
  // un edificio visto desde arriba y de frente: pared con ventanas y azotea
  function edificio(c, x, y, w, d, h, col, rng, k) {
    c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(x + 8, y + 8, w, d + h);
    c.fillStyle = lg(c, 0, y + d, 0, y + d + h, ['#24204a', '#0e0c22']); c.fillRect(x, y + d, w, h);
    const nx = Math.max(2, Math.floor(w / 9)), ny = Math.max(1, Math.floor(h / 9)), px = (w - 4) / nx, py = (h - 3) / ny;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const on = rng() < 0.55; c.fillStyle = on ? (rng() < 0.75 ? '#ffd88a' : col) : '#1a1838'; c.globalAlpha = on ? 0.6 + rng() * 0.4 : 1; c.fillRect(x + 3 + i * px, y + d + 3 + j * py, px * 0.62, py * 0.58); } c.globalAlpha = 1;
    c.fillStyle = lg(c, x, y, x + w, y + d, ['#3a3668', '#24214a']); c.fillRect(x, y, w, d);
    c.save(); c.shadowColor = col; c.shadowBlur = 11 * k; c.strokeStyle = col; c.lineWidth = 1.8; c.strokeRect(x + 1, y + 1, w - 2, d - 2); c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.09)'; c.lineWidth = 1; c.strokeRect(x + 5, y + 5, w - 10, d - 10);
    for (let i = 0; i < 2; i++) { const ax = x + 7 + rng() * (w - 22), ay = y + 7 + rng() * Math.max(1, d - 20); rrect(c, ax, ay, 9, 7, 1, '#54508a', '#12102a', 0.8); circle(c, ax + 4.5, ay + 3.5, 2.3, '#1a1838', '#8a86c0', 0.7); }
  }
  MU.neon = {
    fondo(ctx, L, paths, k) {
      const rng = PD.rng(L.seed);
      ctx.fillStyle = lg(ctx, 0, 0, W, H, ['#1c1844', '#12102e', '#1a1040']); ctx.fillRect(0, 0, W, H);
      // baldosas de la plaza
      for (let x = 0; x < W; x += 40) for (let y = 0; y < H; y += 40) { ctx.fillStyle = `rgba(120,110,220,${0.03 + rng() * 0.07})`; ctx.fillRect(x + 1, y + 1, 38, 38); if (rng() < 0.05) { ctx.fillStyle = rgba(NEON[(rng() * 5) | 0], 0.13); ctx.fillRect(x + 1, y + 1, 38, 38); } }
      sumando(ctx, () => { for (let i = 0; i < 26; i++) luz(ctx, rng() * W, rng() * H, 70 + rng() * 90, NEON[(rng() * 5) | 0], 0.09); });
      // calles: resplandor, borde de neón y asfalto mojado
      ctx.save(); ctx.shadowColor = '#ff3ac8'; ctx.shadowBlur = 24 * k; trazo(ctx, paths, PW + 9, '#ff3ac8'); ctx.restore();
      trazo(ctx, paths, PW + 9, '#ff3ac8'); trazo(ctx, paths, PW + 5.5, '#ffd0f4'); trazo(ctx, paths, PW + 3, '#0a0818'); trazo(ctx, paths, PW, '#201d3c'); trazo(ctx, paths, PW - 12, '#262348');
      for (const [x, y, nx, ny, a] of D.pathSamples(paths, 13)) { const o = (rng() - 0.5) * 34; ell(ctx, x + nx * o, y + ny * o, 5 + rng() * 12, 1.4 + rng() * 2, a, rgba(NEON[(rng() * 3) | 0], 0.1 + rng() * 0.12)); }
      for (const s of [-1, 1]) for (const [x, y, nx, ny, a] of D.pathSamples(paths, 22)) { ctx.save(); ctx.translate(x + nx * s * 17, y + ny * s * 17); ctx.rotate(a); ctx.fillStyle = 'rgba(58,255,255,0.5)'; ctx.fillRect(-5, -0.8, 10, 1.6); ctx.restore(); }
      // edificios
      const cosas = L.obstacles.map(o => [o.x, o.y, o.r, 0, o]);
      for (const [x, y, s, v] of sitios(L, paths, rng, 46, 15, 34, 14, (x, y, s) => L.desvios.every(d => Math.hypot(d.x - x, d.y - y) > 44 + s))) cosas.push([x, y, s, v]);
      cosas.sort((a, b) => a[1] - b[1]);
      const CARTEL = ['2027', '★', '♪', 'BAR', 'ZZZ', '♥'];
      cosas.forEach(([x, y, s, v, o], n) => {
        const col = NEON[n % NEON.length];
        if (o && o.kind === 'fuenteNeon') {
          ell(ctx, x, y + 5, s * 1.05, s * 0.86, 0, 'rgba(0,0,0,0.5)'); ell(ctx, x, y, s, s * 0.8, 0, '#4a4680', '#8a86c0', 2); ell(ctx, x, y, s * 0.82, s * 0.63, 0, sg(ctx, x, y, s, '#2a9ad8'), '#3affff', 1.6); ell(ctx, x, y - 3, s * 0.3, s * 0.2, 0, '#5a5694', '#a8a4e0', 1.2);
        } else if (o && o.kind === 'vallaNeon') {
          linea(ctx, [[x - 14, y + 16], [x - 14, y - 4]], '#3a3668', 3); linea(ctx, [[x + 14, y + 16], [x + 14, y - 4]], '#3a3668', 3);
          ctx.save(); ctx.shadowColor = '#ffd84d'; ctx.shadowBlur = 16 * k; rrect(ctx, x - 24, y - 22, 48, 22, 4, '#140e30', '#ffd84d', 2.2); ctx.font = '700 15px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff3a8'; ctx.fillText('2027', x, y - 6); ctx.restore();
        } else if (o) {   // torre alta con cartel
          const w = s * 1.35, h = s * 1.15; edificio(ctx, x - w / 2, y - s * 0.95, w, s * 0.75, h, col, rng, k);
          linea(ctx, [[x, y - s * 0.6], [x, y - s * 1.55]], '#a8a4e0', 2); circle(ctx, x, y - s * 1.55, 2.6, '#ff3a5a');
          ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 15 * k; rrect(ctx, x - s * 0.5, y + s * 0.02, s, s * 0.42, 3, '#0a0818', col, 2); ctx.font = `700 ${Math.round(s * 0.36)}px Fredoka, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(CARTEL[n % CARTEL.length], x, y + s * 0.36); ctx.restore();
        } else if (v < 0.62) { const w = s * 1.5, d = s * (0.8 + rng() * 0.4); edificio(ctx, x - w / 2, y - d * 0.75, w, d, s * 0.45, col, rng, k); }
        else if (v < 0.8) {   // palmera de luz
          ell(ctx, x + 3, y + 2, 9, 3.6, 0, 'rgba(0,0,0,0.5)'); curva(ctx, x, y, x + 4, y - 14, x + 1, y - 28, '#5a3a7a', 3.4);
          ctx.save(); ctx.shadowColor = '#aaff3a'; ctx.shadowBlur = 11 * k; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; curva(ctx, x + 1, y - 28, x + 1 + Math.cos(a) * 11, y - 36 + Math.sin(a) * 5, x + 1 + Math.cos(a) * 18, y - 25 + Math.sin(a) * 9, i % 2 ? '#aaff3a' : '#3affb0', 2.2); } ctx.restore();
        } else {   // auto estacionado
          const c2 = NEON[(v * 100 | 0) % 6]; ctx.save(); ctx.translate(x, y); ctx.rotate(v > 0.9 ? 0 : Math.PI / 2); sumando(ctx, () => luz(ctx, 18, 0, 24, '#fff3b0', 0.5)); rrect(ctx, -14, -7, 28, 14, 5, lg(ctx, 0, -7, 0, 7, [shade(c2, 0.3), shade(c2, -0.45)]), '#0a0818', 1.2); rrect(ctx, -6, -5.4, 13, 10.8, 3, '#12102a', shade(c2, -0.2), 0.8); circle(ctx, 13, -4, 1.7, '#fff'); circle(ctx, 13, 4, 1.7, '#fff'); circle(ctx, -13, -4, 1.4, '#ff3a3a'); circle(ctx, -13, 4, 1.4, '#ff3a3a'); ctx.restore();
        }
      });
      const g = puertas(ctx, [paths[0]], 'neon', k);
      vineta(ctx, '#04020e', 0.6);
      return g;
    },
    debajo(c, g, L, paths, t) {
      const via = g ? g.mu.via : [0, 0], T = 26;
      // flechas que corren por la calle abierta; la cerrada queda en rojo, apagada
      const flecha = (x, y, a, col, al) => { c.globalAlpha = al; c.save(); c.translate(x, y); c.rotate(a); linea(c, [[-5, -7], [3, 0], [-5, 7]], col, 3); c.restore(); c.globalAlpha = 1; };
      if (g) for (let i = 0; i < 2; i++) for (let v = 0; v < 2; v++) {
        const pi = v ? L.desvios[i].bit : 0, r = g.mu.tramos[pi][i], ab = via[i] === v;
        for (let d = r[0] + 34 + (ab ? (t * 46) % T : 0); d < r[1] - 20; d += ab ? T : T * 2) { PD.posAt(paths[pi], d, tmp); if (ab) flecha(tmp.x, tmp.y, tmp.a, '#3affff', 0.42 + 0.3 * Math.sin(d * 0.03 - t * 5)); else { c.globalAlpha = 0.34; linea(c, [[tmp.x - 5, tmp.y - 5], [tmp.x + 5, tmp.y + 5]], '#ff3a5a', 2.4); linea(c, [[tmp.x + 5, tmp.y - 5], [tmp.x - 5, tmp.y + 5]], '#ff3a5a', 2.4); c.globalAlpha = 1; } }
      }
      L.desvios.forEach((d, i) => {   // el disco del cruce
        const ab = via[i], rep = g ? g.mu.cds[i] : 0;
        sumando(c, () => luz(c, d.x, d.y, 50, rep > 0 ? '#ff6a3a' : '#3affff', 0.35 + 0.15 * Math.sin(t * 4)));
        circle(c, d.x, d.y, 21, '#0c0a22', rep > 0 ? '#8a86c0' : '#3affff', 2.6);
        c.save(); c.translate(d.x, d.y); c.rotate(ab ? Math.PI / 2 : -Math.PI / 2); shape(c, [[15, 0], [2, -11], [2, -4.5], [-13, -4.5], [-13, 4.5], [2, 4.5], [2, 11]], rep > 0 ? '#6a66a0' : '#ffffff', rep > 0 ? '#3a3668' : '#0a8a9a', 1.4); c.restore();
      });
      for (const o of L.obstacles) if (o.kind === 'fuenteNeon') {
        for (let i = 0; i < 14; i++) { const p = (t * 0.8 + i / 14) % 1, a = i * 2.4, x = o.x + Math.cos(a) * p * o.r * 0.6, y = o.y - 5 + Math.sin(a) * p * o.r * 0.42 - Math.sin(p * Math.PI) * 28; c.globalAlpha = 1 - p * 0.6; circle(c, x, y, 2.2, NEON[(i + (t | 0)) % 5]); } c.globalAlpha = 1;
      }
    },
    encima(c, g, t) {
      g.L.desvios.forEach((d, i) => { const rep = g.mu.cds[i]; if (rep > 0) reposo(c, d.x, d.y, 26, rep / PD.QUINTA.desvio.cd); else { const p = (t * 0.7 + i * 0.5) % 1; c.globalAlpha = (1 - p) * 0.8; circle(c, d.x, d.y, 22 + p * 15, null, '#ffffff', 2.2); c.globalAlpha = 1; } });
    },
    clima(c, g, t) {
      // papel picado y, a lo lejos, los fuegos de Nochevieja que tiñen todo un instante
      const fie = g.evento && g.evento.id === 'medianoche';
      for (let i = 0; i < 3; i++) { const per = fie ? 1.3 : 3.4, q = t / per + i / 3, n = Math.floor(q), p = q - n, x = hash(n * 3 + i) * W, y = hash(n * 7 + i) * H; c.save(); PD.arte5.efecto(c, { k: 'fuego', x, y, r: 58, color: NEON[(n + i) % 5] }, Math.min(1, p * 1.7)); c.restore(); if (p < 0.3) sumando(c, () => luz(c, x, y, 230, NEON[(n + i) % 5], (0.3 - p) * 0.5)); }
      for (let i = 0; i < 70; i++) { const z = hash(i), x = (hash(i + 5) * W + Math.sin(t * 1.2 + i) * 26 + W) % W, y = (hash(i + 11) * H + t * (20 + z * 34)) % H; c.globalAlpha = 0.75; c.fillStyle = NEON[i % 6]; c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.scale(1, Math.cos(t * 5 + i)); c.fillRect(-2.6, -1.5, 5.2, 3); c.restore(); } c.globalAlpha = 1;
    }
  };

  // ============================== 23 · CARAMELO ==============================
  const DUL = ['#ff8ac8', '#8ae8ff', '#fff08a', '#b8ff9a', '#c8a0ff', '#ffb07a'];
  const FUERTE = ['#ff4a9a', '#3ab8f0', '#ffc22a', '#6ad84a', '#9a5af0', '#ff7a3a'];
  function piruleta(c, x, y, r, col, a) {
    ell(c, x + 3, y + r * 1.5, r * 0.5, r * 0.16, 0, 'rgba(140,40,80,0.3)');
    linea(c, [[x, y + r * 1.5], [x, y]], '#c8a8b8', r * 0.2 + 1); linea(c, [[x, y + r * 1.5], [x, y]], '#ffffff', r * 0.2);
    circle(c, x, y, r, sg(c, x, y, r, col, 0.25, -0.15), shade(col, -0.45), 1.3);
    c.save(); c.translate(x, y); c.rotate(a || 0); c.strokeStyle = '#ffffff'; c.lineWidth = r * 0.2; c.beginPath(); for (let i = 0; i <= 44; i++) { const q = i / 44, an = q * TAU * 2.1, R = q * r * 0.86; i ? c.lineTo(Math.cos(an) * R, Math.sin(an) * R) : c.moveTo(0, 0); } c.stroke(); c.restore();
    ell(c, x - r * 0.4, y - r * 0.45, r * 0.26, r * 0.13, -0.7, 'rgba(255,255,255,0.75)');
  }
  function magdalena(c, x, y, s, col) {
    ell(c, x + 3, y + s * 0.55, s * 0.9, s * 0.28, 0, 'rgba(140,40,80,0.3)');
    shape(c, [[x - s * 0.62, y - s * 0.05], [x + s * 0.62, y - s * 0.05], [x + s * 0.44, y + s * 0.6], [x - s * 0.44, y + s * 0.6]], lg(c, x - s, 0, x + s, 0, [shade(col, 0.1), shade(col, -0.35)]), shade(col, -0.6), 1);
    for (let i = -2; i <= 2; i++) linea(c, [[x + i * s * 0.22, y], [x + i * s * 0.16, y + s * 0.56]], shade(col, -0.45), 0.9);
    for (const [q, w] of [[0, 0.72], [0.3, 0.54], [0.56, 0.34]]) ell(c, x, y - s * q - s * 0.08, s * w, s * 0.27, 0, lg(c, x - s * w, 0, x + s * w, 0, ['#fffaf4', '#ffe4f0', '#f4b8d4']), '#d890b4', 0.9);
    circle(c, x, y - s * 0.86, s * 0.17, sg(c, x, y - s * 0.86, s * 0.17, '#ff3a5a', 0.6), '#8a0a24', 0.7);
    for (let i = 0; i < 6; i++) { c.save(); c.translate(x + Math.sin(i * 2.3) * s * 0.45, y - s * (0.1 + (i % 3) * 0.2)); c.rotate(i); c.fillStyle = DUL[(i * 2 + 1) % 6]; c.fillRect(-2, -0.8, 4, 1.6); c.restore(); }
  }
  function algodon(c, x, y, s, col) {
    ell(c, x + 4, y + s * 0.95, s * 0.7, s * 0.24, 0, 'rgba(140,40,80,0.3)');
    linea(c, [[x, y + s * 0.95], [x, y]], '#c89a6a', s * 0.16); linea(c, [[x - 1, y + s * 0.95], [x - 1, y]], '#ffe8c8', s * 0.07);
    for (const [dx, dy, r] of [[-0.45, 0.05, 0.42], [0.45, 0.05, 0.42], [0, 0.12, 0.5], [-0.28, -0.35, 0.42], [0.3, -0.35, 0.4], [0, -0.62, 0.34]]) circle(c, x + dx * s, y + dy * s, r * s, sg(c, x + dx * s, y + dy * s, r * s, col, 0.55, -0.12));
    for (let i = 0; i < 4; i++) curva(c, x - s * 0.5, y - s * (0.4 - i * 0.2), x, y - s * (0.25 - i * 0.2), x + s * 0.5, y - s * (0.45 - i * 0.2), 'rgba(255,255,255,0.45)', 1.4);
  }
  MU.dulce = {
    fondo(ctx, L, paths, k) {
      const rng = PD.rng(L.seed);
      ctx.fillStyle = lg(ctx, 0, 0, W, H, ['#ffd8ea', '#ffc0dc', '#f8c8f0']); ctx.fillRect(0, 0, W, H);
      // remolinos de glaseado
      for (let i = 0; i < 46; i++) { const x = rng() * W, y = rng() * H, r = 26 + rng() * 52, a0 = rng() * 6; ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.42)' : 'rgba(240,120,180,0.17)'; ctx.lineWidth = 7 + rng() * 6; ctx.lineCap = 'round'; ctx.beginPath(); for (let q = 0; q <= 30; q++) { const u = q / 30, a = a0 + u * 8, R = u * r; q ? ctx.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R * 0.8) : ctx.moveTo(x, y); } ctx.stroke(); }
      for (let i = 0; i < 520; i++) { const x = rng() * W, y = rng() * H; ctx.save(); ctx.translate(x, y); ctx.rotate(rng() * 6); rrect(ctx, -3, -1, 6, 2.1, 1, DUL[i % 6], 'rgba(150,60,110,0.35)', 0.5); ctx.restore(); }
      // río de chocolate con orilla de crema
      ctx.save(); ctx.translate(3, 7); trazo(ctx, paths, PW + 16, 'rgba(150,50,90,0.35)'); ctx.restore();
      trazo(ctx, paths, PW + 12, '#e8b890'); trazo(ctx, paths, PW + 9, '#fff8ee');
      for (const [x, y, a] of orillas(paths, 13, PD.PATH_HALF + 4)) circle(ctx, x, y, 8, sg(ctx, x, y, 8, '#fff6ea', 0.6, -0.14));
      trazo(ctx, paths, PW + 1, '#5a2a12'); trazo(ctx, paths, PW - 3, '#8a4a26'); trazo(ctx, paths, PW - 18, '#965430');
      for (const [x, y, nx, ny, a] of D.pathSamples(paths, 24)) {   // onzas de chocolate
        for (const s of [-1, 1]) { ctx.save(); ctx.translate(x + nx * s * 10.5, y + ny * s * 10.5); ctx.rotate(a); rrect(ctx, -10, -8.6, 20, 17, 3, lg(ctx, 0, -8, 0, 8, ['#a4623a', '#82421f']), '#5a2a12', 1.1); rrect(ctx, -6.5, -5.2, 13, 10, 2, null, 'rgba(255,210,170,0.3)', 1); ctx.restore(); }
        if (rng() < 0.25) star(ctx, x + nx * (rng() - 0.5) * 24, y + ny * (rng() - 0.5) * 24, 3.4, 1.5, 5, rng() * 6, DUL[(rng() * 6) | 0]);
      }
      // la base de los carruseles
      for (const o of L.carruseles) { circle(ctx, o.x + 4, o.y + 9, o.R + 7, 'rgba(140,40,90,0.4)'); circle(ctx, o.x, o.y + 4, o.R + 6, '#a83a6a'); circle(ctx, o.x, o.y, o.R + 6, lg(ctx, 0, o.y - o.R, 0, o.y + o.R, ['#fff0b0', '#f0b030', '#b87010']), '#7a4408', 1.6); }
      const fuera = (x, y, s) => L.carruseles.every(o => Math.hypot(o.x - x, o.y - y) > o.R + s + 12);
      for (const o of L.obstacles) {
        const { x, y, r } = o;
        if (o.kind === 'casaDulce') {
          ell(ctx, x + 6, y + r * 0.72, r * 1.15, r * 0.32, 0, 'rgba(140,40,80,0.35)');
          rrect(ctx, x - r * 0.75, y - r * 0.2, r * 1.5, r * 0.95, 4, lg(ctx, 0, y - r * 0.2, 0, y + r * 0.75, ['#d89050', '#a8602a']), '#5a2a12', 1.6);
          shape(ctx, [[x - r * 1.02, y - r * 0.08], [x, y - r * 1.05], [x + r * 1.02, y - r * 0.08]], lg(ctx, 0, y - r, 0, y, ['#9a4a2a', '#6a2a14']), '#4a1a0a', 1.6);
          ctx.beginPath(); ctx.moveTo(x - r * 1.05, y - r * 0.06); ctx.lineTo(x, y - r * 1.1); ctx.lineTo(x + r * 1.05, y - r * 0.06); for (let i = 0; i < 7; i++) { const q = x + r * 1.05 - (i + 0.5) * r * 0.3; ctx.quadraticCurveTo(q + r * 0.05, y + r * (i % 2 ? 0.1 : 0.2), q - r * 0.15, y - r * 0.1); } ctx.closePath(); ctx.fillStyle = lg(ctx, 0, y - r, 0, y + r * 0.1, ['#ffffff', '#ffe0ee']); ctx.fill(); ctx.strokeStyle = '#e0a0c0'; ctx.lineWidth = 1; ctx.stroke();
          for (let i = 0; i < 9; i++) circle(ctx, x + (hash(i) - 0.5) * r * (0.5 + (i % 3) * 0.45), y - r * (0.75 - (i % 3) * 0.25), 3.4, FUERTE[i % 6], 'rgba(120,40,80,0.5)', 0.7);
          rrect(ctx, x - r * 0.17, y + r * 0.2, r * 0.34, r * 0.55, r * 0.16, '#ff6aa8', '#8a1a4a', 1.4); circle(ctx, x + r * 0.08, y + r * 0.5, 1.6, '#ffe95a');
          for (const s of [-1, 1]) { rrect(ctx, x + s * r * 0.47 - r * 0.15, y + r * 0.18, r * 0.3, r * 0.3, 3, '#fff3b0', '#ffffff', 2.4); linea(ctx, [[x + s * r * 0.47, y + r * 0.18], [x + s * r * 0.47, y + r * 0.48]], '#ffffff', 1.6); }
          for (const s of [-1, 1]) { ctx.setLineDash([5, 5]); ctx.lineCap = 'butt'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(x + s * r * 0.76, y + r * 0.75); ctx.lineTo(x + s * r * 0.76, y - r * 0.12); ctx.stroke(); ctx.strokeStyle = '#ff3a5a'; ctx.setLineDash([5, 5]); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'round'; }
        } else if (o.kind === 'lagoChocolate') { ell(ctx, x, y + 3, r * 1.14, r * 0.92, 0, '#fff4e4'); ell(ctx, x, y, r, r * 0.78, 0, sg(ctx, x, y, r, '#7a3a1a', 0.35, -0.3), '#4a1e0a', 1.6); }
        else piruleta(ctx, x, y - r * 0.4, r * 0.95, x < 100 ? '#ff5a8a' : '#7a8aff', 0);
      }
      for (const [x, y, s, v] of sitios(L, paths, rng, 58, 10, 21, 17, fuera)) {
        const col = DUL[(v * 97 | 0) % 6], fu = FUERTE[(v * 97 | 0) % 6];
        if (v < 0.24) piruleta(ctx, x, y - s * 0.6, s * 0.72, fu, v * 9);
        else if (v < 0.46) magdalena(ctx, x, y, s * 0.9, col);
        else if (v < 0.68) algodon(ctx, x, y - s * 0.3, s * 1.1, v < 0.57 ? '#ffb0dc' : '#a8dcff');
        else if (v < 0.86) { ell(ctx, x + 2, y + s * 0.5, s * 0.75, s * 0.24, 0, 'rgba(140,40,80,0.3)'); ctx.beginPath(); ctx.moveTo(x - s * 0.62, y + s * 0.5); ctx.quadraticCurveTo(x - s * 0.55, y - s * 0.62, x, y - s * 0.65); ctx.quadraticCurveTo(x + s * 0.55, y - s * 0.62, x + s * 0.62, y + s * 0.5); ctx.closePath(); ctx.globalAlpha = 0.93; ctx.fillStyle = sg(ctx, x, y, s * 0.9, fu, 0.55, -0.1); ctx.fill(); ctx.globalAlpha = 1; for (let i = 0; i < 7; i++) circle(ctx, x + Math.sin(i * 2.2) * s * 0.4, y + (i % 3 - 1) * s * 0.28, 1.1, '#fff'); }
        else { ctx.save(); ctx.translate(x, y); ctx.rotate(v * 20); for (const q of [-1, 1]) shape(ctx, [[q * s * 0.45, 0], [q * s, -s * 0.38], [q * s * 0.9, 0], [q * s, s * 0.38]], shade(col, 0.2), shade(col, -0.5), 0.9); ell(ctx, 0, 0, s * 0.55, s * 0.4, 0, sg(ctx, 0, 0, s * 0.55, fu, 0.5, -0.2), shade(col, -0.5), 0.9); linea(ctx, [[-s * 0.2, -s * 0.3], [s * 0.05, s * 0.34]], '#fff', 2.4); ctx.restore(); }
      }
      const g = puertas(ctx, paths, 'dulce', k);
      vineta(ctx, '#a02a70', 0.34, 0.6);
      return g;
    },
    debajo(c, g, L, paths, t) {
      L.carruseles.forEach((o, i) => {
        const a = g ? g.mu.ang[i] : 0.3 + i, R = o.R, tu = g && g.mu.turboT[i] > 0;
        c.save(); c.translate(o.x, o.y); c.rotate(a);
        for (let q = 0; q < 12; q++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, q * TAU / 12, (q + 1) * TAU / 12); c.closePath(); c.fillStyle = q % 2 ? '#fff6fa' : ['#ff9acc', '#9ae4ff', '#ffe58a'][(q / 2) % 3]; c.fill(); }
        c.globalAlpha = 0.5; circle(c, 0, 0, R * 0.68, null, '#ffffff', 2); circle(c, 0, 0, R - 1, null, '#d06a9a', 2); c.globalAlpha = 1;
        for (let q = 0; q < 12; q++) { const an = q * TAU / 12, on = Math.sin(t * 6 + q * 2) > 0; circle(c, Math.cos(an) * (R + 1.5), Math.sin(an) * (R + 1.5), 3, on ? '#fffbd0' : '#ffb03a', '#a86010', 0.7); }
        circle(c, 0, 0, 14, sg(c, 0, 0, 14, '#ff4a8a', 0.5), '#8a1a4a', 1.4); star(c, 0, 0, 9, 4, 6, 0, '#fff3a8', '#c88a10', 0.8);
        c.restore();
        const s = (g ? g.mu.dir[i] : 1) * Math.sign(o.vel);   // hacia dónde gira
        for (let q = 0; q < 3; q++) { const an = t * s * (tu ? 3 : 0.7) + q * TAU / 3; c.globalAlpha = tu ? 0.95 : 0.6; c.strokeStyle = '#d02a78'; c.lineWidth = 3; c.beginPath(); c.arc(o.x, o.y, R * 0.36, Math.min(an, an + s * 0.9), Math.max(an, an + s * 0.9)); c.stroke(); const h = an + s * 0.9, hx = o.x + Math.cos(h) * R * 0.36, hy = o.y + Math.sin(h) * R * 0.36; c.save(); c.translate(hx, hy); c.rotate(h + s * Math.PI / 2); shape(c, [[7, 0], [-3, -6], [-3, 6]], '#d02a78'); c.restore(); } c.globalAlpha = 1;
        if (tu) sumando(c, () => luz(c, o.x, o.y, R * 1.3, '#ffd0f0', 0.4));
      });
      for (const o of L.obstacles) if (o.kind === 'lagoChocolate') {
        for (let i = 0; i < 4; i++) { const p = (t * 0.4 + i / 4) % 1, x = o.x + (hash(i + 2) - 0.5) * o.r * 1.2, y = o.y + (hash(i + 5) - 0.5) * o.r * 0.8; c.globalAlpha = 1 - p; circle(c, x, y, 2 + p * 5, null, '#d89a6a', 1.6); } c.globalAlpha = 1;
        const x = o.x + Math.cos(t * 0.5) * o.r * 0.4, y = o.y + Math.sin(t * 0.5) * o.r * 0.25 + Math.sin(t * 3); ell(c, x, y + 2, 9, 3, 0, 'rgba(40,14,4,0.4)'); rrect(c, x - 7, y - 7, 14, 10, 4, '#ffffff', '#e0b0c8', 1); circle(c, x - 2.4, y - 3, 1, '#5a2a3a'); circle(c, x + 2.4, y - 3, 1, '#5a2a3a'); curva(c, x - 1.6, y - 1, x, y + 0.6, x + 1.6, y - 1, '#5a2a3a', 0.9);   // un malvavisco que flota
      }
    },
    encima(c, g, t) { if (g.active) g.L.carruseles.forEach((o, i) => { const q = g.mu.cds[i]; if (q > 0) reposo(c, o.x, o.y, 18, q / PD.QUINTA.carrusel.cd); else { const p = (t * 0.6 + i / 3) % 1; c.globalAlpha = (1 - p) * 0.7; circle(c, o.x, o.y, 15 + p * 12, null, '#ffffff', 2.4); c.globalAlpha = 1; } }); },
    clima(c, g, t) {
      const az = g.evento && g.evento.id === 'azucar';
      for (let i = 0; i < 5; i++) { const x = (hash(i + 2) * (W + 300) + t * (7 + i * 2)) % (W + 300) - 150, y = hash(i + 6) * H; c.globalAlpha = 0.16; for (const [dx, dy, r] of [[-34, 6, 26], [0, 0, 36], [36, 8, 24]]) circle(c, x + dx, y + dy, r, '#ffffff'); } c.globalAlpha = 1;
      for (let i = 0; i < (az ? 90 : 42); i++) { const p = (t * (az ? 0.5 : 0.14) + hash(i)) % 1; c.globalAlpha = Math.sin(p * Math.PI) * 0.9; star(c, hash(i + 20) * W + Math.sin(t + i) * 12, hash(i + 50) * H - p * 50, 3.4, 1, 4, t + i, i % 3 ? '#ffffff' : DUL[i % 6]); } c.globalAlpha = 1;
    }
  };

  // ============================ 24 · ESTACIONES ============================
  const TEMP = [
    { suelo: ['#a8e07a', '#7cc85c', '#62b450'], mancha: '#d0f09a', borde: '#5a8a3a', cam: ['#c8a06a', '#b48a54'], hoja: ['#ffb0d8', '#ff8ac4', '#ffd8ec'], pasto: '#4a9a3a', vin: '#1a4a2a' },
    { suelo: ['#d8d86a', '#a8c84c', '#88b040'], mancha: '#f0e88a', borde: '#8a7a34', cam: ['#e0c080', '#c8a462'], hoja: ['#5ac040', '#3a9a30', '#8adc58'], pasto: '#6a9a2a', vin: '#5a3a0a' },
    { suelo: ['#d8a05a', '#b87a40', '#985c34'], mancha: '#f0c070', borde: '#6a3a1c', cam: ['#a87c50', '#8c6238'], hoja: ['#ff8a2a', '#d84a1c', '#ffc23a'], pasto: '#9a6a2a', vin: '#3a1408' },
    { suelo: ['#f0f8ff', '#cfe2f4', '#a8c6e4'], mancha: '#ffffff', borde: '#8aa8cc', cam: ['#a8a4b0', '#8c8898'], hoja: ['#ffffff', '#dceeff', '#b8d8f4'], pasto: '#8ab0d0', vin: '#1a2a5a' }
  ];
  function arbolito(c, x, y, s, T, v, n) {
    ell(c, x + s * 0.3, y + s * 0.62, s * 0.85, s * 0.3, 0, 'rgba(20,20,20,0.3)');
    shape(c, [[x - s * 0.13, y + s * 0.62], [x - s * 0.07, y - s * 0.2], [x + s * 0.07, y - s * 0.2], [x + s * 0.13, y + s * 0.62]], '#6a4428', '#2e1a0c', 1);
    if (v === 3) { for (const [a, l] of [[-2.5, 0.8], [-2, 0.95], [-1.57, 1.05], [-1.1, 0.95], [-0.6, 0.8]]) { const ex = x + Math.cos(a) * s * l, ey = y - s * 0.05 + Math.sin(a) * s * l; linea(c, [[x, y], [ex, ey]], '#5a4236', s * 0.09); linea(c, [[x + (ex - x) * 0.4, y - 1.5 + (ey - y) * 0.4], [ex, ey - 1.5]], '#ffffff', s * 0.08); } ell(c, x, y + s * 0.62, s * 0.4, s * 0.13, 0, '#fff'); return; }
    for (const [dx, dy, r] of [[-0.42, -0.2, 0.46], [0.42, -0.2, 0.46], [0, -0.1, 0.5], [-0.24, -0.62, 0.46], [0.26, -0.6, 0.44], [0, -0.85, 0.36]]) circle(c, x + dx * s, y + dy * s, r * s, sg(c, x + dx * s, y + dy * s, r * s, T.hoja[n % 2], 0.32, -0.38));
    for (let i = 0; i < 14; i++) circle(c, x + (hash(i + x) - 0.5) * s * 1.5, y - s * 0.4 + (hash(i + y) - 0.5) * s * 1.1, s * 0.07, T.hoja[2]);
  }
  // el Gran Árbol, con su cara
  function granArbol(c, x, y, r, T, v) {
    ell(c, x + 10, y + r * 0.9, r * 1.35, r * 0.36, 0, 'rgba(10,14,10,0.36)');
    for (const [a, b] of [[-1.1, 0.95], [-0.5, 1.08], [0.5, 1.06], [1.15, 0.92]]) curva(c, x + a * r * 0.3, y + r * 0.5, x + a * r * 0.6, y + r * 0.85, x + a * r, y + r * b, '#4a2e1a', r * 0.17);
    c.beginPath(); c.moveTo(x - r * 0.5, y + r * 0.95); c.quadraticCurveTo(x - r * 0.26, y + r * 0.3, x - r * 0.4, y - r * 0.35); c.lineTo(x + r * 0.4, y - r * 0.35); c.quadraticCurveTo(x + r * 0.26, y + r * 0.3, x + r * 0.5, y + r * 0.95); c.quadraticCurveTo(x, y + r * 1.06, x - r * 0.5, y + r * 0.95); c.closePath(); c.fillStyle = lg(c, x - r * 0.5, 0, x + r * 0.5, 0, ['#a87848', '#7a5230', '#4a2e1a']); c.fill(); c.strokeStyle = '#2a180c'; c.lineWidth = 1.8; c.stroke();
    for (let i = 0; i < 6; i++) curva(c, x - r * 0.3 + i * r * 0.12, y + r * 0.88, x - r * 0.2 + i * r * 0.08, y + r * 0.4, x - r * 0.28 + i * r * 0.11, y - r * 0.1, 'rgba(40,22,10,0.4)', 1.4);
    for (const s of [-1, 1]) { ell(c, x + s * r * 0.15, y + r * 0.24, r * 0.09, r * 0.12, 0, '#1e1008'); circle(c, x + s * r * 0.15 + 1, y + r * 0.2, r * 0.035, '#fff6c0'); curva(c, x + s * r * 0.05, y + r * 0.09, x + s * r * 0.16, y + r * 0.03, x + s * r * 0.26, y + r * 0.1, '#2a180c', 3); }
    ell(c, x, y + r * 0.37, r * 0.06, r * 0.08, 0, '#8a5c38', '#2a180c', 1); curva(c, x - r * 0.16, y + r * 0.5, x, y + r * 0.64, x + r * 0.16, y + r * 0.5, '#2a180c', 3);
    if (v === 3) {
      const rama = (x0, y0, a, l, g) => { if (l < r * 0.13) return; const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; linea(c, [[x0, y0], [x1, y1]], '#5a4030', g); linea(c, [[x0, y0 - g * 0.35], [x1, y1 - g * 0.35]], '#ffffff', g * 0.45); rama(x1, y1, a - 0.42, l * 0.72, g * 0.66); rama(x1, y1, a + 0.4, l * 0.72, g * 0.66); };
      for (const [q, a] of [[-0.28, -2.5], [-0.12, -1.95], [0.02, -1.5], [0.16, -1.1], [0.3, -0.62]]) rama(x + q * r, y - r * 0.3, a, r * 0.42, r * 0.13);
      ell(c, x, y - r * 0.33, r * 0.4, r * 0.09, 0, '#ffffff');
    } else {
      const P = []; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; P.push([Math.cos(a) * 1.02, -0.75 + Math.sin(a) * 0.52, 0.42]); } for (let i = 0; i < 7; i++) { const a = i * TAU / 7; P.push([Math.cos(a) * 0.52, -0.88 + Math.sin(a) * 0.3, 0.46]); } P.push([0, -0.98, 0.5]);
      P.sort((a, b) => b[1] - a[1]).reverse();
      P.forEach(([a, b, q], i) => circle(c, x + a * r, y + b * r, q * r, sg(c, x + a * r, y + b * r, q * r, T.hoja[i % 2], 0.3, -0.4)));
      for (let i = 0; i < 90; i++) { const a = hash(i) * TAU, R = Math.sqrt(hash(i + 90)) * 1.25; const X = x + Math.cos(a) * R * r, Y = y - r * 0.8 + Math.sin(a) * R * r * 0.66; if (v === 0) star(c, X, Y, 4.6, 2.2, 5, i, i % 4 ? '#fff0f8' : '#ff6ab0'); else if (v === 1) { if (i % 5) ell(c, X, Y, 3.6, 2, i, T.hoja[2]); else circle(c, X, Y, 3.4, sg(c, X, Y, 3.4, '#ff4a3a', 0.6), '#7a140a', 0.7); } else ell(c, X, Y, 4.4, 2.6, i, i % 3 ? T.hoja[2] : '#e8301c'); }
    }
  }
  MU.estaciones = {
    fondo(ctx, L, paths, k, v) {
      const rng = PD.rng(L.seed), T = TEMP[v];
      ctx.fillStyle = lg(ctx, 0, 0, W * 0.7, H, T.suelo); ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 80; i++) { const x = rng() * W, y = rng() * H, r = 40 + rng() * 100; const g = ctx.createRadialGradient(x, y, 2, x, y, r); const col = i % 2 ? T.mancha : T.borde; g.addColorStop(0, rgba(col, i % 2 ? 0.3 : 0.14)); g.addColorStop(1, rgba(col, 0)); circle(ctx, x, y, r, g); }
      for (let i = 0; i < 620; i++) { const x = rng() * W, y = rng() * H, l = 3 + rng() * 5; ctx.globalAlpha = v === 3 ? 0.35 : 0.5; linea(ctx, [[x - 2, y], [x - 3, y - l]], T.pasto, 1.2); linea(ctx, [[x, y], [x, y - l - 2]], shade(T.pasto, 0.25), 1.2); linea(ctx, [[x + 2, y], [x + 4, y - l]], T.pasto, 1.2); } ctx.globalAlpha = 1;
      // lo que cubre el suelo en cada estación
      for (let i = 0; i < 260; i++) {
        const x = rng() * W, y = rng() * H, a = rng() * 6, z = rng();
        if (v === 0) { const col = ['#ffffff', '#ffd84d', '#ff8ac8', '#b08aff'][i % 4]; for (let q = 0; q < 5; q++) circle(ctx, x + Math.cos(a + q * TAU / 5) * 2.7, y + Math.sin(a + q * TAU / 5) * 2.7, 1.9, col); circle(ctx, x, y, 1.6, i % 4 === 1 ? '#ff8a2a' : '#ffe04a'); }
        else if (v === 1) { if (i % 6 === 0) { linea(ctx, [[x, y + 9], [x, y]], '#4a8a2a', 1.6); for (let q = 0; q < 9; q++) ell(ctx, x + Math.cos(q * 0.7) * 4.6, y + Math.sin(q * 0.7) * 4.6, 2.6, 1.4, q * 0.7, '#ffc81a'); circle(ctx, x, y, 3, '#6a3a14'); } else linea(ctx, [[x, y], [x + 1.4, y - 8]], '#d8c04a', 1.4); }
        else if (v === 2) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); D.leaf(ctx, 8 + z * 5, 4 + z * 2, ['#ff8a2a', '#d8401a', '#ffc23a', '#a8541c'][i % 4]); ctx.restore(); }
        else { ell(ctx, x, y, 14 + z * 30, 5 + z * 9, 0, 'rgba(255,255,255,0.4)'); if (i % 3 === 0) star(ctx, x, y, 3, 0.6, 4, 0, '#ffffff'); }
      }
      // sendero de tierra
      ctx.save(); ctx.translate(2, 5); trazo(ctx, paths, PW + 10, 'rgba(20,20,10,0.3)'); ctx.restore();
      trazo(ctx, paths, PW + 9, T.borde); trazo(ctx, paths, PW + 3, shade(T.cam[1], -0.25)); trazo(ctx, paths, PW - 2, T.cam[0]); trazo(ctx, paths, PW - 22, shade(T.cam[0], 0.08));
      for (const [x, y, nx, ny, a] of D.pathSamples(paths, 8)) { const o = (rng() - 0.5) * 42; ell(ctx, x + nx * o, y + ny * o, 1.5 + rng() * 4.5, 1 + rng() * 2.6, a, rng() < 0.5 ? shade(T.cam[0], 0.22) : T.cam[1], 'rgba(50,30,10,0.25)', 0.6); }
      for (const [x, y] of orillas(paths, 17, PD.PATH_HALF + 3)) { const z = rng(); if (v === 3) ell(ctx, x, y, 11 + z * 5, 7, 0, '#ffffff'); else if (z < 0.6) ell(ctx, x, y, 4 + z * 6, 3 + z * 4, z * 3, sg(ctx, x, y, 8, '#a8a498', 0.3), '#4a4640', 0.9); else for (let q = -2; q <= 2; q++) curva(ctx, x, y + 3, x + q, y - 3, x + q * 3, y - 8 + Math.abs(q) * 2, T.pasto, 1.8); }
      for (const o of L.obstacles) {
        const { x, y, r } = o;
        if (o.kind === 'granArbol') { ell(ctx, x, y + r * 0.8, r * 1.5, r * 0.55, 0, rgba(v === 3 ? '#ffffff' : T.hoja[1], 0.4)); granArbol(ctx, x, y, r, T, v); }
        else if (o.kind === 'estanque') {
          ell(ctx, x, y + 2, r * 1.14, r * 0.9, 0, v === 3 ? '#fff' : '#8a8478'); ell(ctx, x, y, r, r * 0.76, 0, v === 3 ? lg(ctx, x - r, y - r, x + r, y + r, ['#e4f6ff', '#a4d4f0']) : sg(ctx, x, y, r, v === 2 ? '#4a8a9a' : '#3aa0d8', 0.4, -0.3), v === 3 ? '#7ab0d8' : '#1a5a7a', 1.4);
          if (v < 2) for (const [dx, dy] of [[-0.4, 0.1], [0.3, -0.3], [0.2, 0.35]]) { ell(ctx, x + dx * r, y + dy * r, 8, 5.4, 0, '#4ab04a', '#1a6a2a', 0.9); star(ctx, x + dx * r, y + dy * r - 2, 4.6, 2, 6, 0, v ? '#fff' : '#ff9ad0'); }
          else if (v === 2) for (let i = 0; i < 7; i++) { ctx.save(); ctx.translate(x + (hash(i) - 0.5) * r * 1.3, y + (hash(i + 4) - 0.5) * r * 0.9); ctx.rotate(i); D.leaf(ctx, 10, 5, ['#ff8a2a', '#d8401a', '#ffc23a'][i % 3]); ctx.restore(); }
          else for (let i = 0; i < 4; i++) curva(ctx, x - r * 0.6 + i * 9, y - 6 + i * 3, x + i * 4, y - 12, x + r * 0.4, y - 4 + i * 4, 'rgba(255,255,255,0.9)', 1);
        } else { for (const [dx, dy, q] of [[-0.35, 0.1, 0.75], [0.45, 0.2, 0.6], [0.05, -0.3, 0.7]]) { ell(ctx, x + dx * r + 3, y + dy * r + r * 0.4, q * r, q * r * 0.4, 0, 'rgba(10,14,10,0.3)'); poly(ctx, x + dx * r, y + dy * r, q * r, 7, dx * 3, sg(ctx, x + dx * r, y + dy * r, q * r, '#8e8c88', 0.35), '#3a3834', 1.4); ell(ctx, x + dx * r - 2, y + dy * r - q * r * 0.55, q * r * 0.6, q * r * 0.25, 0, v === 3 ? '#ffffff' : T.pasto); } }
      }
      const it = sitios(L, paths, rng, 50, 13, 25, 15);
      it.forEach(([x, y, s, q], n) => { if (q < 0.8) arbolito(ctx, x, y, s, T, v, n); else { ell(ctx, x + 2, y + s * 0.3, s * 0.9, s * 0.3, 0, 'rgba(20,20,20,0.25)'); for (const [dx, r] of [[-0.45, 0.4], [0.45, 0.4], [0, 0.55]]) circle(ctx, x + dx * s, y, r * s, sg(ctx, x + dx * s, y, r * s, v === 3 ? '#eaf4ff' : v === 2 ? '#c8702a' : '#4aa83a', 0.3, -0.35)); for (let i = 0; i < 6; i++) circle(ctx, x + (hash(i + n) - 0.5) * s * 1.3, y - s * 0.1 + (hash(i + n + 9) - 0.5) * s * 0.6, 2, v === 0 ? '#ff8ac8' : v === 1 ? '#ff4a3a' : v === 2 ? '#ffd84d' : '#ff3a4a'); } });
      const g = puertas(ctx, paths, 'grass', k);
      vineta(ctx, T.vin, v === 3 ? 0.42 : 0.45, 0.55);
      return g;
    },
    debajo(c, g, L, paths, t, E, v) {
      v = v || 0; const A = L.arbol, C = PD.ESTACIONES[v].color, p = (g && g.mu.cd > 0 ? 0.08 : 0.2 + 0.08 * Math.sin(t * 2.4)) * (v === 3 ? 0.6 : 1);
      sumando(c, () => { luz(c, A.x, A.y - A.r * 0.6, A.r * 2.3, C, p); for (let i = 0; i < 12; i++) { const a = t * 0.4 + i * TAU / 12, R = A.r * (1.25 + 0.2 * Math.sin(t + i)); luz(c, A.x + Math.cos(a) * R, A.y - A.r * 0.4 + Math.sin(a) * R * 0.75, 8, i % 2 ? '#ffffff' : C, 0.7); } });
    },
    encima(c, g, t) { const A = g.L.arbol; if (!g.active) return; if (g.mu.cd > 0) reposo(c, A.x, A.y - A.r * 1.65, 11, g.mu.cd / PD.QUINTA.estacion.cd); else invita(c, A.x, A.y - A.r * 0.5, A.r * 0.95, t, PD.ESTACIONES[g.mu.est].icon); },
    clima(c, g, t) {
      const v = g.mu.est;
      if (v === 1) {
        sumando(c, () => { c.save(); c.translate(W * 0.8, -60); for (let i = 0; i < 6; i++) { c.rotate(0.22); const gr = c.createLinearGradient(0, 0, 0, 760); gr.addColorStop(0, `rgba(255,230,140,${0.17 + 0.05 * Math.sin(t * 0.7 + i)})`); gr.addColorStop(1, 'rgba(255,230,140,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.lineTo(66, 780); c.lineTo(-66, 780); c.fill(); } c.restore(); for (let i = 0; i < 26; i++) { const x = hash(i) * W + Math.sin(t * 0.7 + i) * 34, y = hash(i + 9) * H + Math.cos(t * 0.5 + i * 2) * 26; luz(c, x, y, 9, '#ffe95a', 0.6 * Math.max(0, Math.sin(t * 2 + i))); } });
        for (let i = 0; i < 4; i++) { const x = (hash(i + 3) * W + t * 26) % (W + 40) - 20, y = 90 + hash(i + 8) * 440 + Math.sin(t * 2 + i) * 18, al = Math.abs(Math.sin(t * 10 + i)); for (const s of [-1, 1]) ell(c, x + s * 3.4 * al, y - 1, 3.6 * al + 0.6, 5, s * 0.4, ['#ffb03a', '#5ac8ff', '#ff8ac8', '#fff08a'][i], '#3a2410', 0.7); linea(c, [[x, y - 4], [x, y + 4]], '#2a180c', 1.4); }
      } else if (v === 3) { c.fillStyle = '#fff'; for (let i = 0; i < 120; i++) { const z = hash(i), x = (hash(i + 3) * W + t * (14 + z * 20) + Math.sin(t + i) * 10) % W, y = (hash(i + 9) * H + t * (24 + z * 46)) % H; c.globalAlpha = 0.4 + z * 0.6; circle(c, x, y, 0.9 + z * 2, '#ffffff', 'rgba(110,150,200,0.45)', 0.5); } c.globalAlpha = 1; }
      else for (let i = 0; i < 46; i++) { const z = hash(i), x = (hash(i + 3) * W + t * (20 + z * 30)) % (W + 30) - 15, y = (hash(i + 9) * H + t * (16 + z * 26) + Math.sin(t * 1.4 + i) * 16) % H; c.save(); c.translate(x, y); c.rotate(t * (1 + z) + i); c.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(t * 1.8 + i))); if (v === 0) ell(c, 0, 0, 4.4, 2.8, 0, i % 3 ? '#ffc0e0' : '#ff9acc', 'rgba(200,80,140,0.5)', 0.6); else D.leaf(c, 12, 5, ['#ff8a2a', '#d8401a', '#ffc23a'][i % 3]); c.restore(); }
    }
  };

  // ============================== 25 · CARTUCHO ==============================
  // Todo a cuadritos de 4: se pinta en un lienzo de 250 × 160 y se agranda sin suavizar.
  const P4 = 4, NES = [
    { cielo: '#5c94fc', luz: '#7cb0ff', bloque: ['#c84c0c', '#fcbcb0', '#000000'], a: '#00a800', a2: '#80d010', b: '#ffffff', b2: '#a4e4fc', nombre: '1-1' },
    { cielo: '#0c0c28', luz: '#181848', bloque: ['#008088', '#9cfcf0', '#000000'], a: '#5a2ad8', a2: '#a88cff', b: '#fc7460', b2: '#fcd8a8', nombre: '2-1' },
    { cielo: '#3a0c14', luz: '#54141c', bloque: ['#7c7c7c', '#d8d8d8', '#000000'], a: '#d82800', a2: '#fc9838', b: '#fce0a8', b2: '#fc7460', nombre: '3-1' },
    { cielo: '#18082c', luz: '#2c1050', bloque: ['#b8189c', '#fcb8fc', '#000000'], a: '#00b8b8', a2: '#a4fcfc', b: '#fcfcfc', b2: '#b8b8f8', nombre: '4-1' }
  ];
  // dibujos con letras: cada letra, un color; el punto no pinta
  function sello(c, filas, x, y, pal, z) { z = z || 1; for (let j = 0; j < filas.length; j++) for (let i = 0; i < filas[j].length; i++) { const q = pal[filas[j][i]]; if (q) { c.fillStyle = q; c.fillRect(x + i * z, y + j * z, z, z); } } }
  const NUBE = ['....kkkk......', '..kkwwwwkk.kk.', '.kwwwwwwwwkwwk', 'kwwwwbwwwwwwwk', 'kwwbwwwwbwwwwk', '.kkbbkkbbbkkk.', '...kk..kkk....'];
  const MATA = ['.....kkk......', '...kkgggkkk...', '..kgghggggkkk.', '.kghgggghgggk.', 'kgggggggggghgk', 'kgghgggghggggk', 'kkkkkkkkkkkkkk'];
  const LOMA = ['.......kk.......', '.....kkggkk.....', '....kgggggGk....', '...kggGggggGk...', '..kgggGggggggk..', '.kggggggggGgggk.', 'kgggggggggGggggk'];
  const FLOR = ['.rrr.', 'rywyr', '.rrr.', '..g..', 'g.g.g', '.ggg.'];
  const ESTRE = ['..k..', '.kyk.', 'kyyyk', '.yyy.', '.k.k.'];
  const HONGO = ['..kkkk..', '.krrwrk.', 'kwrrrrwk', 'krrwwrrk', 'kkkkkkkk', '.kwkwkk.', '.kwwwwk.', '..kkkk..'];
  const LLAMA = ['...r...', '..rr.r.', '.rroorr', 'rroyyor', 'royyyor', '.rooor.'];
  const TUBO = ['kkkkkkkkkkkkkkkk', 'kghhggggggggGGGk', 'kghhggggggggGGGk', 'kghhggggggggGGGk', 'kkkkkkkkkkkkkkkk', '.kghhgggggggGGk.', '.kghhgggggggGGk.', '.kghhgggggggGGk.', '.kghhgggggggGGk.', '.kghhgggggggGGk.', '.kkkkkkkkkkkkkk.'];
  const QUE = ['ooooooooooo', 'okyyyyyyyko', 'oyykkkkkyyk', 'oykkyyykkyk', 'oyyyyyykkyk', 'oyyyykkkyyk', 'oyyyykkyyyk', 'oyyyyyyyyyk', 'oyyyykkyyyk', 'okyyyyyyykk', 'okkkkkkkkkk'];
  MU.cartucho = {
    fondo(ctx, L, paths, k, v) {
      const rng = PD.rng(L.seed), N = NES[v], w = W / P4, h = H / P4;
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
      c.fillStyle = N.cielo; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) if (((x + y) / 8) % 2 === 0) { c.fillStyle = rgba(N.luz, 0.35); c.fillRect(x, y, 8, 8); }
      if (v === 3 || v === 1) for (let i = 0; i < 150; i++) { c.fillStyle = [N.b, N.a2, N.b2][i % 3]; c.fillRect((rng() * w) | 0, (rng() * h) | 0, 1, 1); }
      // camino de ladrillos: se decide cuadrito a cuadrito
      const cerca = (x, y, m) => D.nearPath(paths, x * P4 + 2, y * P4 + 2, m), [B, Bl, Bk] = N.bloque;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!cerca(x, y, 3)) { if (cerca(x - 1, y - 2, 3)) { c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x, y, 1, 1); } continue; }
        if (!cerca(x, y, -1)) { c.fillStyle = Bk; c.fillRect(x, y, 1, 1); continue; }
        const f = Math.floor(y / 4), X = x + (f % 2) * 4;
        c.fillStyle = y % 4 === 3 || X % 8 === 7 ? Bk : y % 4 === 0 || X % 8 === 0 ? Bl : ((X >> 3) * 7 + f * 3) % 5 ? B : shade(B, -0.16); c.fillRect(x, y, 1, 1);
      }
      const pal = { k: '#000', w: N.b, b: N.b2, g: N.a, h: N.a2, G: shade(N.a, -0.4), r: '#e83a2a', y: '#ffe04a', o: '#fc9838' };
      const ocupa = (x, y, s) => L.bloques.every(b => Math.hypot(b.x - x, b.y - y) > s + 28);
      const it = sitios(L, paths, rng, 44, 18, 30, 12, ocupa);
      it.forEach(([x, y, s, q]) => {
        const S = v === 0 ? (q < 0.3 ? NUBE : q < 0.55 ? MATA : q < 0.75 ? LOMA : q < 0.9 ? FLOR : HONGO) : v === 1 ? (q < 0.4 ? HONGO : q < 0.7 ? LOMA : ESTRE) : v === 2 ? (q < 0.5 ? LLAMA : q < 0.8 ? LOMA : ESTRE) : (q < 0.4 ? ESTRE : q < 0.75 ? NUBE : MATA);
        sello(c, S, Math.round(x / P4 - S[0].length / 2), Math.round(y / P4 - S.length / 2), pal);
      });
      for (const o of L.obstacles) {
        const x = Math.round(o.x / P4), y = Math.round(o.y / P4);
        if (o.kind === 'tuberia') { const z = o.r > 30 ? 1 : 0; sello(c, TUBO, x - 8, y - 6, { k: '#000', g: '#00a800', h: '#b8f818', G: '#005800' }); if (z) sello(c, FLOR, x - 2, y - 12, { r: '#e83a2a', y: '#ffe04a', w: '#fff', g: '#00a800' }); }
        else sello(c, MATA, x - 7, y - 4, Object.assign({}, pal, { g: '#00a800', h: '#80d010' }));
      }
      // las dos bocas del tubo por el que saltan
      for (const [px, py] of [[432, 304], [592, 128]]) { const x = px / P4, y = py / P4; c.fillStyle = '#000'; c.fillRect(x - 8, y - 6, 16, 12); c.fillRect(x - 6, y - 8, 12, 16); c.fillStyle = '#00a800'; c.fillRect(x - 7, y - 5, 14, 10); c.fillRect(x - 5, y - 7, 10, 14); c.fillStyle = '#b8f818'; c.fillRect(x - 6, y - 4, 2, 7); c.fillRect(x - 4, y - 6, 6, 1); c.fillStyle = '#000'; c.fillRect(x - 4, y - 4, 8, 8); c.fillStyle = '#003800'; c.fillRect(x - 3, y - 3, 6, 2); }
      c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(3, h - 11, 25, 8); ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, W, H); ctx.imageSmoothingEnabled = true;
      ctx.font = '700 20px "Courier New", monospace'; ctx.textAlign = 'left'; ctx.fillStyle = '#ffffff'; ctx.fillText('MUNDO', 20, H - 18); ctx.textAlign = 'center';
      const g = puertas(ctx, [paths[0]], 'cartucho', k);
      vineta(ctx, '#000000', 0.45, 0.6);
      return g;
    },
    bloque(c, b, on, t, f) {
      const y = b.y - (on ? Math.round(Math.abs(Math.sin(t * 4)) * 2) * 3 : 0), z = 3, x = b.x - 16.5, br = on && Math.floor(t * 6) % 3 === 0;
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(b.x - 15, b.y + 15, 33, 6);
      if (on) sumando(c, () => luz(c, b.x, y, 58, '#ffd84d', 0.6));
      sello(c, QUE, x, y - 16.5, on ? { o: '#fcbcb0', k: br ? '#c84c0c' : '#7a2a00', y: br ? '#ffffff' : '#fcb000' } : { o: '#a87858', k: '#2a1408', y: '#6a4028' }, z);
      if (on && f !== undefined) { c.fillStyle = '#000'; c.fillRect(b.x - 20, y - 32, 40, 8); c.fillStyle = f < 0.3 ? '#ff3a3a' : '#80f010'; c.fillRect(b.x - 18, y - 30, Math.max(0, Math.round(36 * f / 3) * 3), 4); }
    },
    debajo(c, g, L, paths, t, E, v) {
      const mu = g && g.mu; L.bloques.forEach((b, i) => { if (!mu || !mu.bloque || mu.bloque.i !== i) MU.cartucho.bloque(c, b, !mu && i === 2, t); });
      if (g) { c.font = '700 20px "Courier New", monospace'; c.textAlign = 'left'; c.fillStyle = '#ffd84d'; c.fillText(NES[v || 0].nombre, 84, H - 18); c.textAlign = 'center'; }
    },
    encima(c, g, t) { const b = g.mu.bloque; if (b) { const B = g.L.bloques[b.i], p = (t * 0.9) % 1; MU.cartucho.bloque(c, B, true, t, b.t / PD.QUINTA.bloque.dur); c.globalAlpha = 1 - p; c.strokeStyle = '#fff'; c.lineWidth = 3; const q = Math.round((22 + p * 16) / 4) * 4; c.strokeRect(B.x - q, B.y - q, q * 2, q * 2); c.globalAlpha = 1; } },
    clima(c, g, t) {
      const v = PD.arte5.variante(g), N = NES[v];
      for (let i = 0; i < 26; i++) { const z = hash(i), x = Math.floor(((hash(i + 3) * W + t * (v ? 10 : 24) * (0.5 + z)) % W) / 4) * 4, y = Math.floor(((hash(i + 9) * H + (v === 2 ? -1 : v ? 1 : 0) * t * 30 * (0.5 + z) + H * 9) % H) / 4) * 4; c.globalAlpha = 0.6; c.fillStyle = v === 2 ? (i % 2 ? '#fc9838' : '#ffe04a') : i % 2 ? N.b : N.a2; c.fillRect(x, y, 4, 4); } c.globalAlpha = 1;
      // la pantalla de tubo: rayas finas y, a ratos, un salto de imagen
      c.fillStyle = 'rgba(0,0,0,0.1)'; for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1.4);
      const j = g.enemies.find(e => e.d.fases && e.fase); if (j && Math.sin(t * 7) > 0.86) { c.globalAlpha = 0.25; for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#3affff' : '#ff3a8a'; c.fillRect(0, hash(i + Math.floor(t * 12)) * H, W, 4 + i); } c.globalAlpha = 1; }
    }
  };
})();
