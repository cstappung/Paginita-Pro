// =====================================================================
//  PRO DEFENDER — Quinta Era: las figuras (atacantes y defensas)
//
//  Suma a las tablas de render.js (PD.dib: ART, EXT, TART) el dibujo de
//  los enemigos y las torres de los reinos 21–25. Los enemigos de `RECTO`
//  van de frente, de pie: no giran con el camino, se dan vuelta.
// =====================================================================
(function () {
  const PD = globalThis.PD, D = PD.dib, TAU = Math.PI * 2;
  const { circle, ell, poly, star, shape, rrect, sg, lg, spec, glow, noGlow, shade, rgba, ART, EXT, TART } = D;
  const RECTO = {};
  const linea = (c, pts, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
  const curva = (c, x0, y0, cx, cy, x1, y1, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke(); };
  // ojos de frente, mirando un poco hacia donde camina (+x)
  function ojos(c, x, y, sep, r, o) {
    o = o || {};
    for (const s of [-1, 1]) {
      const px = x + s * sep;
      if (o.luz) { glow(c, o.luz, 6); ell(c, px, y, r, r * 0.8, 0, o.luz); noGlow(c); circle(c, px + r * 0.2, y, r * 0.4, '#fff'); }
      else { ell(c, px, y, r, r * 1.1, 0, '#fff', '#1a1210', 0.7); circle(c, px + r * 0.3, y + r * 0.1, r * 0.58, o.pupila || '#1a1210'); circle(c, px + r * 0.1, y - r * 0.3, r * 0.22, '#fff'); }
      if (o.enojo !== false) linea(c, [[px - s * r * 1.2, y - r * 1.9], [px + s * r * -0.2 + s * r * 1.2, y - r * (1.9 - 0.9 * -1) + r * 0.2]].map(([a, b], i) => i ? [px - s * r * 0.9, y - r * 1.1] : [px + s * r * 1.1, y - r * 1.9]), o.ceja || '#1a1210', Math.max(1, r * 0.4));
    }
  }
  // dos piernas que caminan, de frente
  function piernas(c, sep, y, l, w, col, bota, p) {
    for (const s of [-1, 1]) {
      const up = Math.max(0, Math.sin(p * TAU + (s > 0 ? Math.PI : 0))) * l * 0.45;
      linea(c, [[s * sep, y], [s * sep, y + l - up]], col, w);
      ell(c, s * sep + w * 0.25, y + l - up, w * 0.85, w * 0.55, 0, bota, shade(bota, -0.5), 0.7);
    }
  }

  // ============================ NAVIDAD ================================
  function galleta(c, d, r, p, mord) {
    const b = Math.sin(p * TAU), masa = lg(c, 0, -r * 1.3, 0, r * 1.2, ['#d8955a', d.color, '#8a4f22']), borde = '#5a3012';
    c.save(); c.translate(0, -Math.abs(b) * r * 0.12); c.rotate(b * 0.09);
    const miembro = (x0, y0, x1, y1) => { linea(c, [[x0, y0], [x1, y1]], borde, r * 0.62); linea(c, [[x0, y0], [x1, y1]], '#b8743a', r * 0.5); };
    miembro(-r * 0.3, r * 0.4, -r * 0.5, r * (1.0 - 0.15 * b)); miembro(r * 0.3, r * 0.4, r * 0.5, r * (1.0 + 0.15 * b));
    miembro(-r * 0.4, -r * 0.05, -r * 1.0, r * (-0.15 + 0.25 * b)); miembro(r * 0.4, -r * 0.05, r * 1.0, r * (-0.15 - 0.25 * b));
    ell(c, 0, r * 0.22, r * 0.62, r * 0.66, 0, masa, borde, 1.3);
    circle(c, 0, -r * 0.68, r * 0.62, masa, borde, 1.3);
    // glaseado
    for (const [x, y] of [[-1, -0.16], [1, -0.16]]) curva(c, x * r * 0.98, r * (y - 0.18 + (x < 0 ? 0.25 : -0.25) * b), x * r * 0.84, r * (y + (x < 0 ? 0.25 : -0.25) * b), x * r * 0.98, r * (y + 0.2 + (x < 0 ? 0.25 : -0.25) * b), '#fff', 1.4);
    curva(c, -r * 0.6, r * 0.8, -r * 0.42, r * 0.92, -r * 0.26, r * 0.8, '#fff', 1.4); curva(c, r * 0.6, r * 0.8, r * 0.42, r * 0.92, r * 0.26, r * 0.8, '#fff', 1.4);
    circle(c, 0, r * 0.12, r * 0.1, '#ff3a4a', '#8a0a1a', 0.6); circle(c, 0, r * 0.46, r * 0.1, '#3ad86a', '#0a6a2a', 0.6);
    shape(c, [[-r * 0.32, -r * 0.24], [-r * 0.32, 0], [0, -r * 0.12], [r * 0.32, 0], [r * 0.32, -r * 0.24], [0, -r * 0.12]], '#ff3a4a', '#8a0a1a', 0.7);
    ojos(c, r * 0.06, -r * 0.76, r * 0.24, r * 0.13);
    curva(c, -r * 0.2, -r * 0.46, r * 0.08, -r * 0.32, r * 0.34, -r * 0.5, '#fff', 1.5);
    c.globalCompositeOperation = 'destination-out';
    const muerde = (x, y, q) => { for (let i = 0; i < 4; i++) circle(c, x + Math.cos(i * 1.4) * q * 0.5, y + Math.sin(i * 1.4) * q * 0.5, q * 0.62, '#000'); };
    if (mord > 0) muerde(-r * 0.62, -r * 1.12, r * 0.36);
    if (mord > 1) muerde(-r * 1.02, -r * 0.05, r * 0.46);
    c.globalCompositeOperation = 'source-over';
    c.restore();
  }
  ART.galleta = (c, d, r, p) => galleta(c, d, r, p, 0);
  ART.galleta1 = (c, d, r, p) => galleta(c, d, r, p, 1);
  ART.galleta2 = (c, d, r, p) => galleta(c, d, r, p, 2);
  function caja(c, x, y, s, col, cinta) {
    rrect(c, x - s, y - s, s * 2, s * 2, s * 0.2, lg(c, x - s, y - s, x + s, y + s, [shade(col, 0.35), col, shade(col, -0.3)]), shade(col, -0.6), 0.9);
    c.fillStyle = cinta; c.fillRect(x - s * 0.22, y - s, s * 0.44, s * 2); c.fillRect(x - s, y - s * 0.22, s * 2, s * 0.44);
    ell(c, x - s * 0.36, y - s * 1.12, s * 0.42, s * 0.24, 0.5, cinta, shade(cinta, -0.5), 0.6); ell(c, x + s * 0.36, y - s * 1.12, s * 0.42, s * 0.24, -0.5, cinta, shade(cinta, -0.5), 0.6);
  }
  PD.dib.caja = caja;
  ART.duendeRegalo = (c, d, r, p) => {
    const b = Math.sin(p * TAU);
    c.save(); c.translate(0, -Math.abs(b) * r * 0.2);
    // el saco robado, a la espalda
    circle(c, -r * 0.75, -r * 0.05, r * 0.72, sg(c, -r * 0.75, -r * 0.05, r * 0.72, '#c83a3a'), '#5a1010', 1.2);
    caja(c, -r * 0.95, -r * 0.72, r * 0.27, '#ffd84d', '#fff'); caja(c, -r * 0.4, -r * 0.8, r * 0.22, '#5ad1ff', '#ff5a8a');
    piernas(c, r * 0.28, r * 0.45, r * 0.55, r * 0.26, '#e8f0e0', '#c83a3a', p);
    shape(c, [[-r * 0.5, r * 0.6], [-r * 0.4, -r * 0.15], [r * 0.4, -r * 0.15], [r * 0.5, r * 0.6]], lg(c, 0, -r * 0.2, 0, r * 0.6, ['#5ae07a', d.color, '#1e6a30']), '#0e4018', 1.1);
    c.fillStyle = '#3a2410'; c.fillRect(-r * 0.46, r * 0.22, r * 0.92, r * 0.16); rrect(c, -r * 0.13, r * 0.19, r * 0.26, r * 0.22, 1, '#ffd84d');
    circle(c, r * 0.08, -r * 0.55, r * 0.5, sg(c, r * 0.08, -r * 0.55, r * 0.5, '#ffd0a8', 0.25, -0.2), '#8a5030', 1);
    shape(c, [[-r * 0.36, -r * 0.6], [-r * 0.85, -r * 0.78], [-r * 0.32, -r * 0.38]], '#ffd0a8', '#8a5030', 0.8); shape(c, [[r * 0.5, -r * 0.6], [r * 0.98, -r * 0.78], [r * 0.46, -r * 0.38]], '#ffd0a8', '#8a5030', 0.8);
    ojos(c, r * 0.14, -r * 0.54, r * 0.2, r * 0.13); curva(c, -r * 0.05, -r * 0.28, r * 0.15, -r * 0.14, r * 0.38, -r * 0.32, '#8a3020', 1.4);
    c.beginPath(); c.moveTo(-r * 0.46, -r * 0.78); c.quadraticCurveTo(-r * 0.1, -r * 1.7, -r * 0.9, -r * (1.5 + b * 0.15)); c.quadraticCurveTo(r * 0.3, -r * 2, r * 0.6, -r * 0.78); c.closePath();
    c.fillStyle = lg(c, 0, -r * 1.8, 0, -r * 0.7, ['#6af08a', d.color, '#1e7a34']); c.fill(); c.strokeStyle = '#0e4018'; c.lineWidth = 1; c.stroke();
    rrect(c, -r * 0.54, -r * 0.92, r * 1.22, r * 0.24, r * 0.12, '#fff', '#a8b8b0', 0.6); circle(c, -r * 0.92, -r * (1.5 + b * 0.15), r * 0.17, '#fff', '#a8b8b0', 0.6);
    c.restore();
  };
  ART.cascanueces = (c, d, r, p) => {
    const b = Math.sin(p * TAU);
    c.save(); c.rotate(b * 0.06);
    piernas(c, r * 0.28, r * 0.45, r * 0.6, r * 0.32, '#1a2a5a', '#14100e', p);
    rrect(c, -r * 0.52, -r * 0.25, r * 1.04, r * 0.85, r * 0.12, lg(c, -r * 0.5, 0, r * 0.5, 0, [shade(d.color, 0.3), d.color, shade(d.color, -0.4)]), '#5a0a14', 1.2);
    for (let i = 0; i < 3; i++) linea(c, [[-r * 0.26, -r * 0.08 + i * r * 0.2], [r * 0.26, -r * 0.08 + i * r * 0.2]], '#ffd84d', 1.4);
    linea(c, [[-r * 0.62, -r * 0.1], [-r * 0.7, r * 0.4]], d.color, r * 0.26);
    linea(c, [[r * 0.6, -r * 0.1], [r * 0.82, r * (0.1 + b * 0.1)]], d.color, r * 0.26);
    for (const s of [-1, 1]) { ell(c, s * r * 0.58, -r * 0.2, r * 0.26, r * 0.15, 0, '#ffd84d', '#8a5a00', 0.8); for (let i = 0; i < 3; i++) linea(c, [[s * r * 0.58 + (i - 1) * r * 0.14, -r * 0.14], [s * r * 0.58 + (i - 1) * r * 0.14, r * 0.04]], '#e8b830', 1); }
    // sable
    linea(c, [[r * 0.84, r * 0.14], [r * 1.2, -r * 0.95]], '#4a5058', 3); linea(c, [[r * 0.84, r * 0.14], [r * 1.2, -r * 0.95]], '#f0f6ff', 1.7);
    rrect(c, -r * 0.4, -r * 0.95, r * 0.8, r * 0.75, r * 0.14, '#ffdcb8', '#8a5030', 1);
    ojos(c, r * 0.05, -r * 0.76, r * 0.19, r * 0.12, { ceja: '#fff' });
    rrect(c, -r * 0.3, -r * 0.54, r * 0.6, r * 0.32, 1.5, '#fff', '#3a1a10', 1); for (let i = 1; i < 5; i++) linea(c, [[-r * 0.3 + i * r * 0.12, -r * 0.53], [-r * 0.3 + i * r * 0.12, -r * 0.24]], '#8a7a70', 0.6);
    linea(c, [[-r * 0.3, -r * 0.38], [r * 0.3, -r * 0.38]], '#8a7a70', 0.8);
    curva(c, -r * 0.34, -r * 0.62, 0, -r * 0.5, r * 0.34, -r * 0.62, '#f4f4f4', 2.4);
    rrect(c, -r * 0.42, -r * 1.75, r * 0.84, r * 0.85, r * 0.12, lg(c, -r * 0.4, 0, r * 0.4, 0, ['#4a4a5a', '#1a1a24', '#0a0a10']), '#000', 1);
    linea(c, [[-r * 0.4, -r * 0.98], [r * 0.4, -r * 0.98]], '#ffd84d', 2.4); star(c, 0, -r * 1.35, r * 0.24, r * 0.1, 5, 0, '#ffd84d', '#8a5a00', 0.6);
    ell(c, 0, -r * 1.86, r * 0.13, r * 0.26, 0, '#ff5a5a', '#8a1010', 0.7);
    c.restore();
  };
  ART.krampus = (c, d, r, p) => {
    const b = Math.sin(p * TAU), pelo = (x, y, rx, ry, col, n) => { for (let i = 0; i < n; i++) { const a = i * TAU / n; shape(c, [[x + Math.cos(a - 0.16) * rx * 0.86, y + Math.sin(a - 0.16) * ry * 0.86], [x + Math.cos(a) * rx * 1.12, y + Math.sin(a) * ry * 1.12], [x + Math.cos(a + 0.16) * rx * 0.86, y + Math.sin(a + 0.16) * ry * 0.86]], shade(col, i % 2 ? -0.2 : 0)); } ell(c, x, y, rx, ry, 0, sg(c, x, y, Math.max(rx, ry), col, 0.25, -0.5)); };
    c.save(); c.translate(0, -Math.abs(b) * r * 0.05);
    // saco con torres atrapadas
    circle(c, -r * 0.78, -r * 0.15, r * 0.6, sg(c, -r * 0.78, -r * 0.15, r * 0.6, '#8a6a42'), '#3a2612', 2); linea(c, [[-r * 0.55, -r * 0.66], [-r * 0.3, -r * 0.4]], '#3a2612', 4);
    for (let i = 0; i < 3; i++) curva(c, -r * 1.2 + i * r * 0.22, -r * 0.1, -r * 1.05 + i * r * 0.22, r * 0.2, -r * 0.95 + i * r * 0.2, r * 0.1, 'rgba(40,24,8,0.5)', 1.6);
    for (const s of [-1, 1]) { const up = Math.max(0, s * b) * r * 0.12; linea(c, [[s * r * 0.28, r * 0.4], [s * r * 0.36, r * 0.82 - up]], '#3a1a14', r * 0.26); shape(c, [[s * r * 0.36 - r * 0.17, r * 0.95 - up], [s * r * 0.36, r * 0.7 - up], [s * r * 0.36 + r * 0.2, r * 0.95 - up]], '#1a120e', '#000', 1); }
    pelo(0, r * 0.12, r * 0.62, r * 0.56, d.color, 22);
    linea(c, [[r * 0.5, -r * 0.05], [r * 0.95, r * (0.2 + b * 0.08)]], '#4a221a', r * 0.22); for (let i = -1; i < 2; i++) shape(c, [[r * 0.96, r * (0.14 + b * 0.08 + i * 0.09)], [r * 1.18, r * (0.24 + b * 0.08 + i * 0.13)], [r * 0.96, r * (0.24 + b * 0.08 + i * 0.09)]], '#f0e0c0', '#3a2a1a', 0.6);
    linea(c, [[-r * 0.5, -r * 0.05], [-r * 0.6, -r * 0.45]], '#4a221a', r * 0.22);
    // cadenas y cencerro
    for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.3; ell(c, Math.cos(a) * r * 0.55, -r * 0.05 + Math.sin(a) * r * 0.36, r * 0.07, r * 0.045, a, null, '#c8ccd4', 2); }
    shape(c, [[-r * 0.12, r * 0.26], [r * 0.12, r * 0.26], [r * 0.18, r * 0.52], [-r * 0.18, r * 0.52]], lg(c, -r * 0.18, 0, r * 0.18, 0, ['#ffe58a', '#c8901a', '#7a4a00']), '#4a2a00', 1.2); circle(c, 0, r * 0.55, r * 0.05, '#4a2a00');
    pelo(0, -r * 0.5, r * 0.45, r * 0.42, d.color, 18);
    // cuernos anillados
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.2, -r * 0.78); c.bezierCurveTo(s * r * 0.4, -r * 1.35, s * r * 0.95, -r * 1.25, s * r * 0.82, -r * 1.75); c.bezierCurveTo(s * r * 1.25, -r * 1.2, s * r * 0.8, -r * 0.85, s * r * 0.42, -r * 0.62); c.closePath(); c.fillStyle = lg(c, 0, -r * 1.7, 0, -r * 0.6, ['#f4e4c0', '#a88a5a', '#4a3420']); c.fill(); c.strokeStyle = '#2a1a0c'; c.lineWidth = 1.6; c.stroke();
      for (let i = 0; i < 4; i++) curva(c, s * r * (0.36 + i * 0.13), -r * (0.72 + i * 0.13), s * r * (0.36 + i * 0.12), -r * (0.86 + i * 0.13), s * r * (0.26 + i * 0.14), -r * (0.9 + i * 0.13), 'rgba(50,30,10,0.6)', 1.6); }
    ell(c, 0, -r * 0.42, r * 0.3, r * 0.27, 0, sg(c, 0, -r * 0.42, r * 0.3, '#a8604a'), '#3a1410', 1);
    ojos(c, r * 0.03, -r * 0.56, r * 0.15, r * 0.09, { luz: '#ffd84d', ceja: '#1a0806' });
    ell(c, 0, -r * 0.3, r * 0.2, r * 0.13, 0, '#2a0608', '#1a0404', 1);
    for (const s of [-1, 1]) shape(c, [[s * r * 0.16, -r * 0.38], [s * r * 0.08, -r * 0.38], [s * r * 0.12, -r * 0.22]], '#fff');
    c.beginPath(); c.moveTo(-r * 0.08, -r * 0.24); c.quadraticCurveTo(-r * 0.1, r * 0.08, r * (0.05 + b * 0.06), r * 0.16); c.quadraticCurveTo(r * 0.1, 0, r * 0.08, -r * 0.24); c.closePath(); c.fillStyle = lg(c, 0, -r * 0.25, 0, r * 0.15, ['#c8203a', '#ff5a6a']); c.fill();
    c.restore();
  };

  // =========================== CIUDAD NEÓN =============================
  const NEON = (c, col, fn) => { glow(c, col, 7); fn(); noGlow(c); };
  ART.patineta = (c, d, r, p) => {
    const b = Math.sin(p * TAU);
    NEON(c, d.accent, () => { rrect(c, -r * 1.05, r * 0.72, r * 2.1, r * 0.2, r * 0.1, '#1a1a3a', d.accent, 1.8); });
    for (const s of [-1, 1]) NEON(c, '#ffe95a', () => circle(c, s * r * 0.66, r * 1.0, r * 0.15, '#ffe95a', '#5a4a00', 0.7));
    linea(c, [[-r * 0.1, r * 0.2], [-r * 0.48, r * 0.68]], '#2a3a7a', r * 0.3); linea(c, [[r * 0.1, r * 0.2], [r * 0.4, r * 0.68]], '#2a3a7a', r * 0.3);
    c.save(); c.rotate(0.14 + b * 0.05);
    rrect(c, -r * 0.42, -r * 0.5, r * 0.84, r * 0.82, r * 0.2, lg(c, 0, -r * 0.5, 0, r * 0.3, [shade(d.color, 0.3), d.color, shade(d.color, -0.4)]), '#5a0a40', 1.1);
    NEON(c, d.accent, () => linea(c, [[-r * 0.36, -r * 0.08], [r * 0.36, -r * 0.08]], d.accent, 1.8));
    linea(c, [[-r * 0.4, -r * 0.3], [-r * 0.95, -r * (0.1 + b * 0.2)]], d.color, r * 0.25); linea(c, [[r * 0.4, -r * 0.3], [r * 0.95, -r * (0.35 - b * 0.2)]], d.color, r * 0.25);
    circle(c, r * 0.05, -r * 0.86, r * 0.46, sg(c, 0, -r * 0.86, r * 0.46, '#e8b088', 0.25, -0.3), '#5a3018', 1);
    c.beginPath(); c.arc(r * 0.05, -r * 0.92, r * 0.5, Math.PI, 0); c.closePath(); c.fillStyle = '#1a1a3a'; c.fill();
    NEON(c, d.accent, () => rrect(c, -r * 0.34, -r * 0.98, r * 0.86, r * 0.26, r * 0.1, d.accent, '#0a5a6a', 0.7));
    curva(c, -r * 0.05, -r * 0.62, r * 0.15, -r * 0.54, r * 0.32, -r * 0.64, '#5a2010', 1.2);
    c.restore();
  };
  ART.grafitero = (c, d, r, p) => {
    const b = Math.sin(p * TAU);
    c.save(); c.rotate(b * 0.05);
    piernas(c, r * 0.26, r * 0.42, r * 0.55, r * 0.32, '#2a2a3a', '#f0f0f8', p);
    rrect(c, -r * 0.56, -r * 0.4, r * 1.12, r * 0.95, r * 0.28, lg(c, 0, -r * 0.4, 0, r * 0.5, [shade(d.color, 0.3), d.color, shade(d.color, -0.45)]), '#24104a', 1.1);
    for (const [x, y, col] of [[-0.3, 0.2, '#aaff3a'], [0.25, 0.32, '#ff3ac8'], [0.05, 0.05, '#3affff']]) circle(c, x * r, y * r, r * 0.11, col);
    c.beginPath(); c.arc(0, -r * 0.62, r * 0.6, 0, TAU); c.fillStyle = sg(c, 0, -r * 0.62, r * 0.6, d.color, 0.25, -0.4); c.fill(); c.strokeStyle = '#24104a'; c.lineWidth = 1.1; c.stroke();
    ell(c, r * 0.08, -r * 0.56, r * 0.42, r * 0.44, 0, '#120a24');
    ojos(c, r * 0.12, -r * 0.6, r * 0.18, r * 0.12, { luz: d.accent, ceja: d.accent });
    // mascarilla y aerosol
    rrect(c, -r * 0.18, -r * 0.42, r * 0.58, r * 0.3, r * 0.1, '#e8e8f0', '#5a5a70', 0.7);
    linea(c, [[r * 0.5, -r * 0.1], [r * 1.0, -r * (0.2 + b * 0.12)]], d.color, r * 0.26);
    rrect(c, r * 0.9, -r * (0.62 + b * 0.12), r * 0.28, r * 0.5, r * 0.06, lg(c, r * 0.9, 0, r * 1.2, 0, ['#fff', '#c8d0e0', '#5a6070']), '#2a2a3a', 0.8); NEON(c, d.accent, () => circle(c, r * 1.04, -r * (0.7 + b * 0.12), r * 0.11, d.accent));
    c.restore();
  };
  ART.altavoz = (c, d, r, p) => {
    const g = 1 + 0.12 * Math.max(0, Math.sin(p * TAU * 2));
    for (const s of [-1, 1]) { circle(c, s * r * 0.6, r * 0.86, r * 0.24, '#14141e', '#5a5a70', 1.6); circle(c, s * r * 0.6, r * 0.86, r * 0.08, '#c8d0e0'); }
    rrect(c, -r * 0.86, -r * 1.05, r * 1.72, r * 1.85, r * 0.16, lg(c, -r, -r, r, r, ['#4a4a7a', d.color, '#14142a']), '#08081a', 1.6);
    NEON(c, d.accent, () => rrect(c, -r * 0.76, -r * 0.95, r * 1.52, r * 1.65, r * 0.12, null, d.accent, 1.8));
    for (const [y, R, col] of [[-r * 0.52, r * 0.32, '#3affff'], [r * 0.22, r * 0.52, d.accent]]) {
      circle(c, 0, y, R * 1.05, '#0a0a14', '#6a6a8a', 1.4);
      circle(c, 0, y, R * 0.82 * g, sg(c, 0, y, R, '#3a3a50', 0.3, -0.5), '#16161f', 1);
      NEON(c, col, () => circle(c, 0, y, R * 0.36 * g, col)); circle(c, 0, y, R * 0.2 * g, '#14141e');
    }
    for (const s of [-1, 1]) NEON(c, '#ffe95a', () => ell(c, s * r * 0.56, -r * 0.6, r * 0.13, r * 0.09, s * 0.4, '#ffe95a'));
    rrect(c, -r * 0.3, -r * 1.22, r * 0.6, r * 0.18, r * 0.08, null, '#c8d0e0', 2);
  };
  ART.djMedianoche = (c, d, r, p) => {
    const b = Math.sin(p * TAU), g = 1 + 0.1 * Math.abs(b);
    // torres de sonido a los lados
    for (const s of [-1, 1]) { rrect(c, s * r * 0.98 - r * 0.24, -r * 0.55, r * 0.48, r * 1.35, r * 0.06, lg(c, 0, -r * 0.5, 0, r * 0.8, ['#3a3a6a', '#14142e']), '#05050f', 1.6); for (let i = 0; i < 3; i++) { circle(c, s * r * 0.98, -r * 0.3 + i * r * 0.42, r * 0.17, '#0a0a14', '#6a6a9a', 1.2); NEON(c, i % 2 ? '#3affff' : d.accent, () => circle(c, s * r * 0.98, -r * 0.3 + i * r * 0.42, r * 0.09 * g, i % 2 ? '#3affff' : d.accent)); } }
    // cuerpo
    c.save(); c.translate(0, -Math.abs(b) * r * 0.05);
    rrect(c, -r * 0.42, -r * 0.4, r * 0.84, r * 0.8, r * 0.2, lg(c, 0, -r * 0.4, 0, r * 0.4, ['#4a2a8a', '#1a103a']), '#0a0618', 1.6);
    NEON(c, '#ffe95a', () => star(c, 0, -r * 0.08, r * 0.15, r * 0.06, 5, 0, '#ffe95a'));
    linea(c, [[-r * 0.36, -r * 0.22], [-r * 0.62, r * 0.2]], '#3a2070', r * 0.2); linea(c, [[r * 0.36, -r * 0.22], [r * 0.66, -r * (0.62 + b * 0.12)]], '#3a2070', r * 0.2); circle(c, r * 0.67, -r * (0.7 + b * 0.12), r * 0.12, '#ffe0c0', '#5a3018', 1);
    circle(c, 0, -r * 0.74, r * 0.4, sg(c, 0, -r * 0.74, r * 0.4, '#f0f4ff', 0.2, -0.35), '#1a1a3a', 1.6);
    // cabeza de bola de espejos
    c.save(); c.beginPath(); c.arc(0, -r * 0.74, r * 0.39, 0, TAU); c.clip();
    for (let y = -5; y < 6; y++) for (let x = -5; x < 6; x++) { const k = (x * 7 + y * 3 + Math.floor(p * 8)) % 5; c.fillStyle = ['#ff3ac8', '#3affff', '#c8d0ff', '#8a5aff', '#ffffff'][(k + 5) % 5]; c.globalAlpha = 0.6; c.fillRect(x * r * 0.09 - r * 0.04, -r * 0.74 + y * r * 0.09 - r * 0.04, r * 0.075, r * 0.075); }
    c.restore(); c.globalAlpha = 1; circle(c, -r * 0.13, -r * 0.88, r * 0.1, 'rgba(255,255,255,0.7)');
    NEON(c, '#1affff', () => { shape(c, [[-r * 0.3, -r * 0.84], [-r * 0.03, -r * 0.78], [-r * 0.06, -r * 0.64], [-r * 0.27, -r * 0.66]], '#05101a', '#3affff', 1.8); shape(c, [[r * 0.3, -r * 0.84], [r * 0.03, -r * 0.78], [r * 0.06, -r * 0.64], [r * 0.27, -r * 0.66]], '#05101a', '#3affff', 1.8); });
    curva(c, -r * 0.42, -r * 0.8, 0, -r * 1.32, r * 0.42, -r * 0.8, '#14141e', 5); for (const s of [-1, 1]) NEON(c, d.accent, () => rrect(c, s * r * 0.44 - r * 0.09, -r * 0.92, r * 0.18, r * 0.34, r * 0.08, d.accent, '#5a0a40', 1.2));
    c.restore();
    // mesa con dos platos
    shape(c, [[-r * 0.86, r * 0.18], [r * 0.86, r * 0.18], [r * 0.74, r * 0.86], [-r * 0.74, r * 0.86]], lg(c, 0, r * 0.18, 0, r * 0.86, ['#3a3a6a', '#12122a']), '#05050f', 1.8);
    NEON(c, d.accent, () => linea(c, [[-r * 0.84, r * 0.2], [r * 0.84, r * 0.2]], d.accent, 2.6));
    for (const s of [-1, 1]) { ell(c, s * r * 0.42, r * 0.36, r * 0.28, r * 0.13, 0, '#0a0a10', '#8a8ab0', 1.4); ell(c, s * r * 0.42, r * 0.36, r * 0.1, r * 0.05, 0, s > 0 ? '#3affff' : '#ff3ac8'); }
    for (let i = 0; i < 9; i++) { const h = r * (0.08 + 0.2 * Math.abs(Math.sin(p * TAU + i * 1.3))); c.fillStyle = i % 3 === 0 ? '#ff3ac8' : i % 3 === 1 ? '#3affff' : '#aaff3a'; c.fillRect(-r * 0.5 + i * r * 0.115, r * 0.8 - h, r * 0.075, h); }
  };

  // ========================= REINO DE CARAMELO =========================
  ART.gomita = (c, d, r, p) => {
    const a = Math.sin(p * TAU);
    c.save(); c.scale(1 + a * 0.07, 1 - a * 0.07);
    const gel = (x, y, rx, ry) => { const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.4, 1, x, y, Math.max(rx, ry) * 1.1); g.addColorStop(0, 'rgba(255,230,240,0.95)'); g.addColorStop(0.45, rgba(d.color, 0.88)); g.addColorStop(1, rgba(d.color, 0.95, -0.35)); ell(c, x, y, rx, ry, 0, g, shade(d.color, -0.45), 1); };
    for (const s of [-1, 1]) { gel(s * r * 0.42, r * 0.82, r * 0.3, r * 0.27); gel(s * r * 0.62, r * 0.12, r * 0.24, r * 0.3); gel(s * r * 0.42, -r * 1.08, r * 0.22, r * 0.22); }
    gel(0, r * 0.3, r * 0.64, r * 0.62); gel(0, -r * 0.6, r * 0.6, r * 0.54);
    ell(c, 0, r * 0.36, r * 0.32, r * 0.34, 0, 'rgba(255,255,255,0.22)');
    ojos(c, r * 0.05, -r * 0.66, r * 0.23, r * 0.14); ell(c, r * 0.05, -r * 0.4, r * 0.2, r * 0.14, 0, 'rgba(255,255,255,0.4)'); circle(c, r * 0.05, -r * 0.45, r * 0.07, '#5a0a2a');
    spec(c, -r * 0.3, -r * 0.86, r * 0.14, 0.9); spec(c, -r * 0.3, r * 0.05, r * 0.14, 0.8);
    c.restore();
  };
  ART.piruleta = (c, d, r, p) => {
    const b = Math.sin(p * TAU);
    c.save(); c.rotate(b * 0.1);
    rrect(c, -r * 0.1, r * 0.2, r * 0.2, r * 1.0, r * 0.1, lg(c, -r * 0.1, 0, r * 0.1, 0, ['#fff', '#e0d8d0', '#a89a90']), '#7a6a60', 0.8);
    for (const s of [-1, 1]) { linea(c, [[0, r * 0.7], [s * r * 0.4, r * (0.95 - s * b * 0.12)]], '#c8203a', 2.2); }
    circle(c, 0, -r * 0.35, r * 0.88, '#fff', '#8a1a34', 1.4);
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, -r * 0.35); for (let q = 0; q <= 8; q++) { const a = i * TAU / 6 + q * 0.16, R = r * 0.86 * q / 8; c.lineTo(Math.cos(a) * R, -r * 0.35 + Math.sin(a) * R); } for (let q = 8; q >= 0; q--) { const a = i * TAU / 6 + 0.52 + q * 0.16, R = r * 0.86 * q / 8; c.lineTo(Math.cos(a) * R, -r * 0.35 + Math.sin(a) * R); } c.closePath(); c.fillStyle = i % 2 ? '#ff8a9a' : d.color; c.fill(); }
    const g = c.createRadialGradient(-r * 0.3, -r * 0.7, 1, 0, -r * 0.35, r); g.addColorStop(0, 'rgba(255,255,255,0.7)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,0,30,0.35)'); circle(c, 0, -r * 0.35, r * 0.88, g);
    ojos(c, r * 0.06, -r * 0.42, r * 0.28, r * 0.17); curva(c, -r * 0.2, -r * 0.02, r * 0.08, r * 0.14, r * 0.34, -r * 0.04, '#5a0a1a', 1.8);
    c.restore();
  };
  ART.chocolatin = (c, d, r, p) => {
    const b = Math.sin(p * TAU), choc = (x, y, rx, ry) => ell(c, x, y, rx, ry, 0, sg(c, x, y, Math.max(rx, ry), d.color, 0.4, -0.45), '#2a1206', 1.1);
    c.save(); c.translate(0, -Math.abs(b) * r * 0.05); c.rotate(b * 0.05);
    for (const s of [-1, 1]) { choc(s * r * 0.4, r * 0.82, r * 0.3, r * 0.24); choc(s * r * 0.72, r * (0.15 - s * b * 0.12), r * 0.24, r * 0.34); choc(s * r * 0.45, -r * 1.05, r * 0.24, r * 0.24); circle(c, s * r * 0.45, -r * 1.05, r * 0.12, '#a86a40'); }
    choc(0, r * 0.25, r * 0.72, r * 0.66);
    choc(0, -r * 0.55, r * 0.62, r * 0.55);
    // envoltorio dorado a medio abrir
    shape(c, [[-r * 0.74, r * 0.25], [-r * 0.5, r * 0.1], [-r * 0.25, r * 0.28], [0, r * 0.1], [r * 0.25, r * 0.28], [r * 0.5, r * 0.1], [r * 0.74, r * 0.25], [r * 0.6, r * 0.8], [-r * 0.6, r * 0.8]], lg(c, -r * 0.7, 0, r * 0.7, r * 0.8, ['#fff1a8', '#e8b030', '#a87010', '#ffd84d']), '#6a4400', 1);
    rrect(c, -r * 0.32, -r * 0.1, r * 0.64, r * 0.18, r * 0.06, '#d81a3a', '#6a0a1a', 0.7); circle(c, 0, r * 0.05, r * 0.12, '#ffd84d', '#8a5a00', 0.8);
    ell(c, r * 0.05, -r * 0.4, r * 0.28, r * 0.2, 0, '#f0d0a0', '#6a3a1e', 0.7); circle(c, r * 0.05, -r * 0.47, r * 0.09, '#1a0a04');
    ojos(c, r * 0.04, -r * 0.66, r * 0.26, r * 0.13);
    for (const [x, l] of [[-0.5, 0.35], [0.38, 0.28]]) { linea(c, [[x * r, -r * 0.2], [x * r, -r * 0.2 + l * r]], '#4a220e', r * 0.12); circle(c, x * r, -r * 0.2 + l * r, r * 0.08, '#4a220e'); }
    spec(c, -r * 0.28, -r * 0.84, r * 0.13, 0.6);
    c.restore();
  };
  function pastel(c, d, r, p, piso) {
    const b = Math.sin(p * TAU), T = [[r * 0.86, r * 0.5, '#ffb0d0', '#fff4e8'], [r * 0.64, r * 0.44, '#b8e8ff', '#fff4e8'], [r * 0.42, r * 0.4, '#fff1a8', '#ffb0d0']].slice(piso);
    c.save(); c.rotate(b * 0.035);
    ell(c, 0, r * 0.86, r * 1.05, r * 0.2, 0, lg(c, 0, r * 0.7, 0, r, ['#fff', '#c8ccd8', '#7a8090']), '#4a5060', 1.4);
    let y = r * 0.82;
    T.forEach(([w, h, col, crema], i) => {
      const y0 = y - h;
      rrect(c, -w, y0, w * 2, h, r * 0.08, lg(c, -w, 0, w, 0, [shade(col, 0.35), col, shade(col, -0.3)]), shade(col, -0.55), 1.4);
      ell(c, 0, y0, w, r * 0.13, 0, crema, shade(col, -0.4), 1);
      c.fillStyle = crema; for (let q = 0; q < 9; q++) { const x = -w + (q + 0.5) * w * 2 / 9, l = h * (0.24 + 0.2 * ((q * 7 + i) % 3) / 2); rrect(c, x - w * 0.09, y0 - 1, w * 0.18, l, w * 0.08, crema); }
      for (let q = 0; q < 7; q++) circle(c, -w * 0.84 + q * w * 0.28, y - r * 0.03, r * 0.055, q % 2 ? '#ff4a6a' : '#ffffff', shade(col, -0.4), 0.6);
      if (i === 0) { ojos(c, r * 0.05, y0 + h * 0.52, r * 0.2, r * 0.1, { ceja: '#8a1a4a' }); ell(c, r * 0.05, y0 + h * 0.86, r * 0.13, r * 0.06, 0, '#6a0a2a'); for (const s of [-1, 1]) ell(c, s * r * 0.42, y0 + h * 0.75, r * 0.09, r * 0.055, 0, 'rgba(255,80,120,0.5)'); }
      y = y0 + r * 0.02;
    });
    // corona de velas
    for (let i = -1; i < 2; i++) { const x = i * r * 0.2; rrect(c, x - r * 0.035, y - r * 0.3, r * 0.07, r * 0.28, 1, i ? '#5ad1ff' : '#ff5a8a', '#3a1a3a', 0.6); glow(c, '#ffd84d', 8); ell(c, x + b * 1.2, y - r * 0.38, r * 0.05, r * 0.1, 0, '#ffe95a'); noGlow(c); }
    shape(c, [[-r * 0.36, y], [-r * 0.44, y - r * 0.3], [-r * 0.2, y - r * 0.14], [0, y - r * 0.4], [r * 0.2, y - r * 0.14], [r * 0.44, y - r * 0.3], [r * 0.36, y]], lg(c, 0, y - r * 0.4, 0, y, ['#fff6b0', '#ffcf4d', '#b87a0a']), '#5a3a00', 1.3);
    circle(c, 0, y - r * 0.12, r * 0.06, '#ff3a5a', '#5a0a1a', 0.7);
    c.restore();
  }
  ART.majestadPastel = (c, d, r, p) => pastel(c, d, r, p, 0);
  ART.majestadPastel1 = (c, d, r, p) => pastel(c, d, r, p, 1);
  ART.majestadPastel2 = (c, d, r, p) => pastel(c, d, r, p, 2);

  // ===================== VALLE DE LAS CUATRO ESTACIONES =====================
  ART.oruga = (c, d, r, p) => {   // esta y la mariposa sí giran con el camino
    for (let i = 4; i >= 0; i--) {
      const x = r * 0.75 - i * r * 0.44, y = Math.sin(p * TAU + i * 1.2) * r * 0.16, q = r * (0.52 - i * 0.035), col = i % 2 ? '#c8f07a' : d.color;
      for (const s of [-1, 1]) circle(c, x, y + s * q * 0.95, r * 0.11, '#3a5a1a');
      circle(c, x, y, q, sg(c, x, y, q, col, 0.35, -0.35), '#3a6a1a', 1);
      if (i) circle(c, x, y, q * 0.3, d.accent, '#a87a00', 0.6);
    }
    const y = Math.sin(p * TAU) * r * 0.16;
    for (const s of [-1, 1]) { curva(c, r * 1.05, y + s * r * 0.2, r * 1.5, y + s * r * 0.3, r * 1.5, y + s * r * 0.62, '#3a5a1a', 1.6); circle(c, r * 1.5, y + s * r * 0.62, r * 0.1, '#ff5a5a'); circle(c, r * 0.95, y + s * r * 0.24, r * 0.16, '#fff', '#1a1a1a', 0.7); circle(c, r * 1.0, y + s * r * 0.24, r * 0.09, '#1a1a1a'); circle(c, r * 0.78, y + s * r * 0.42, r * 0.09, 'rgba(255,120,120,0.6)'); }
  };
  ART.mariposa = (c, d, r, p) => {
    const f = 0.35 + 0.65 * Math.abs(Math.cos(p * TAU));
    for (const s of [-1, 1]) {
      c.save(); c.scale(1, s * f);
      c.beginPath(); c.moveTo(r * 0.2, 0); c.bezierCurveTo(r * 1.1, -r * 1.7, -r * 0.6, -r * 2.1, -r * 0.3, 0); c.closePath(); c.fillStyle = lg(c, 0, 0, 0, -r * 1.7, ['#ffe08a', d.color, '#c84a0a']); c.fill(); c.strokeStyle = '#2a1206'; c.lineWidth = 1.6; c.stroke();
      c.beginPath(); c.moveTo(-r * 0.2, 0); c.bezierCurveTo(-r * 0.5, -r * 1.2, -r * 1.7, -r * 1.1, -r * 0.9, 0); c.closePath(); c.fillStyle = lg(c, 0, 0, 0, -r * 1.1, ['#bff0ff', d.accent, '#1a6ac8']); c.fill(); c.stroke();
      circle(c, r * 0.12, -r * 1.05, r * 0.2, '#fff6d0', '#2a1206', 0.8); circle(c, -r * 0.85, -r * 0.62, r * 0.13, '#fff', '#2a1206', 0.7);
      c.restore();
    }
    ell(c, 0, 0, r * 0.75, r * 0.17, 0, lg(c, 0, -r * 0.2, 0, r * 0.2, ['#6a4a3a', '#2a1a12']), '#120a06', 0.8);
    circle(c, r * 0.72, 0, r * 0.2, '#3a2a20', '#120a06', 0.8);
    for (const s of [-1, 1]) { curva(c, r * 0.8, s * r * 0.08, r * 1.2, s * r * 0.2, r * 1.3, s * r * 0.45, '#2a1a12', 1.2); circle(c, r * 0.8, s * r * 0.1, r * 0.07, '#fff'); }
  };
  ART.erizo = (c, d, r, p) => {
    const b = Math.sin(p * TAU);
    for (let i = 0; i < 4; i++) { const x = -r * 0.45 + i * r * 0.32; ell(c, x + b * (i % 2 ? 2 : -2), r * 0.72, r * 0.13, r * 0.18, 0, '#c89868', '#5a3418', 0.7); }
    for (let k = 0; k < 3; k++) for (let i = 0; i < 11; i++) { const a = Math.PI * (0.86 + i * 0.105), R = r * (1.15 - k * 0.22), x = -r * 0.12 + Math.cos(a) * R, y = r * 0.35 + Math.sin(a) * R * 0.98; shape(c, [[-r * 0.12 + Math.cos(a - 0.14) * R * 0.66, r * 0.35 + Math.sin(a - 0.14) * R * 0.66], [x, y], [-r * 0.12 + Math.cos(a + 0.14) * R * 0.66, r * 0.35 + Math.sin(a + 0.14) * R * 0.66]], k % 2 ? '#a87848' : '#6a4024', '#3a200e', 0.6); }
    c.beginPath(); c.moveTo(-r * 0.85, r * 0.6); c.quadraticCurveTo(-r * 0.4, -r * 0.1, r * 0.45, -r * 0.1); c.quadraticCurveTo(r * 0.85, r * 0.05, r * 1.25, r * 0.42); c.quadraticCurveTo(r * 0.7, r * 0.8, -r * 0.85, r * 0.6); c.fillStyle = lg(c, 0, -r * 0.1, 0, r * 0.8, ['#f8e0b0', d.accent, '#b88a50']); c.fill(); c.strokeStyle = '#5a3418'; c.lineWidth = 1; c.stroke();
    circle(c, r * 1.22, r * 0.4, r * 0.13, '#1a0e08'); ell(c, r * 0.36, -r * 0.05, r * 0.17, r * 0.19, -0.3, '#e0b080', '#5a3418', 0.8);
    circle(c, r * 0.72, r * 0.2, r * 0.12, '#1a0e08'); circle(c, r * 0.76, r * 0.15, r * 0.045, '#fff'); linea(c, [[r * 0.56, r * 0.02], [r * 0.86, r * 0.09]], '#3a200e', 1.6);
  };
  ART.erizoBola = (c, d, r, p) => {
    c.rotate(p * TAU);
    for (let i = 0; i < 20; i++) { const a = i * TAU / 20; shape(c, [[Math.cos(a - 0.12) * r * 0.8, Math.sin(a - 0.12) * r * 0.8], [Math.cos(a) * r * 1.3, Math.sin(a) * r * 1.3], [Math.cos(a + 0.12) * r * 0.8, Math.sin(a + 0.12) * r * 0.8]], i % 2 ? '#c89058' : '#6a4024', '#3a200e', 0.6); }
    circle(c, 0, 0, r * 0.92, sg(c, 0, 0, r * 0.92, '#8a5a34'), '#3a200e', 1); for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + 0.2; linea(c, [[Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3], [Math.cos(a + 0.2) * r * 0.75, Math.sin(a + 0.2) * r * 0.75]], '#d8a870', 1.6); }
  };
  ART.munecoNieve = (c, d, r, p) => {
    const b = Math.sin(p * TAU), n = (x, y, q) => circle(c, x, y, q, sg(c, x, y, q, '#eaf4ff', 0.5, -0.22), '#8aa8c8', 1.1);
    c.save(); c.rotate(b * 0.06);
    for (const s of [-1, 1]) { linea(c, [[s * r * 0.4, -r * 0.05], [s * r * 1.05, -r * (0.35 + s * b * 0.1)]], '#5a3a1e', 2.4); linea(c, [[s * r * 0.86, -r * (0.26 + s * b * 0.08)], [s * r * 0.98, -r * 0.6]], '#5a3a1e', 1.6); }
    n(0, r * 0.45, r * 0.68); n(0, -r * 0.22, r * 0.5); n(0, -r * 0.84, r * 0.42);
    for (let i = 0; i < 3; i++) circle(c, r * 0.04, -r * 0.3 + i * r * 0.26, r * 0.065, '#2a2a34');
    ell(c, 0, -r * 0.5, r * 0.44, r * 0.13, 0, '#e8304a', '#7a0a1a', 0.9); shape(c, [[-r * 0.32, -r * 0.45], [-r * 0.14, -r * 0.42], [-r * 0.2, r * 0.02], [-r * 0.42, 0]], '#e8304a', '#7a0a1a', 0.9);
    ojos(c, r * 0.06, -r * 0.94, r * 0.16, r * 0.09, { ceja: '#2a2a34' }); shape(c, [[r * 0.02, -r * 0.88], [r * 0.6, -r * 0.76], [r * 0.03, -r * 0.72]], d.accent, '#8a3a00', 0.8);
    rrect(c, -r * 0.46, -r * 1.24, r * 0.92, r * 0.12, r * 0.05, '#22222e', '#000', 0.8); rrect(c, -r * 0.3, -r * 1.72, r * 0.6, r * 0.52, r * 0.06, lg(c, -r * 0.3, 0, r * 0.3, 0, ['#4a4a5e', '#1a1a24']), '#000', 0.8); c.fillStyle = '#e8304a'; c.fillRect(-r * 0.3, -r * 1.36, r * 0.6, r * 0.12);
    c.restore();
  };
  // El Ciervo Eterno: el pelaje y la cornamenta de cada estación
  const CIERVO = [['#e8b0c0', '#8a4a5a', '#ff9ad0', '#8ae06a'], ['#e8a040', '#8a4a10', '#ffd84d', '#ff6a2a'], ['#a85a2a', '#5a2a10', '#ff8a3a', '#d83a1a'], ['#d0e4f8', '#5a7a9a', '#ffffff', '#8ae0ff']];
  function ciervo(c, d, r, p, f) {
    const [pel, osc, flor, luz] = CIERVO[f], b = Math.sin(p * TAU);
    c.save(); c.translate(0, -Math.abs(b) * r * 0.05);
    for (let i = 0; i < 4; i++) { const x = [-0.62, -0.38, 0.2, 0.42][i] * r, m = Math.sin(p * TAU + (i % 2) * Math.PI) * r * 0.12; linea(c, [[x, r * 0.35], [x + m * 0.5, r * 0.62], [x + m, r * 0.92]], i % 2 ? shade(pel, -0.35) : shade(pel, -0.1), r * 0.12); ell(c, x + m, r * 0.95, r * 0.08, r * 0.05, 0, '#1a120c'); }
    ell(c, -r * 0.1, r * 0.18, r * 0.76, r * 0.42, -0.06, lg(c, 0, -r * 0.2, 0, r * 0.6, [shade(pel, 0.35), pel, osc]), shade(osc, -0.5), 1.6);
    for (let i = 0; i < 6; i++) circle(c, -r * 0.55 + i * r * 0.17, r * (0.02 + (i % 2) * 0.13), r * 0.05, 'rgba(255,255,255,0.65)');
    ell(c, -r * 0.88, r * 0.02, r * 0.14, r * 0.1, -0.6, '#fff', osc, 0.8);
    shape(c, [[r * 0.22, r * 0.3], [r * 0.62, r * 0.12], [r * 0.82, -r * 0.5], [r * 0.5, -r * 0.6], [r * 0.2, -r * 0.05]], lg(c, 0, -r * 0.6, 0, r * 0.3, [shade(pel, 0.2), pel]), shade(osc, -0.4), 1.4);
    glow(c, luz, 10); for (let i = 0; i < 7; i++) circle(c, r * (0.28 + i * 0.06), r * (0.32 - i * 0.07), r * 0.075, i % 2 ? flor : luz); noGlow(c);
    c.beginPath(); c.moveTo(r * 0.44, -r * 0.62); c.quadraticCurveTo(r * 0.7, -r * 0.92, r * 0.95, -r * 0.62); c.lineTo(r * 1.28, -r * 0.4); c.quadraticCurveTo(r * 1.26, -r * 0.24, r * 1.05, -r * 0.27); c.quadraticCurveTo(r * 0.7, -r * 0.3, r * 0.5, -r * 0.42); c.closePath(); c.fillStyle = lg(c, 0, -r * 0.9, 0, -r * 0.25, [shade(pel, 0.3), pel, osc]); c.fill(); c.strokeStyle = shade(osc, -0.5); c.lineWidth = 1.4; c.stroke();
    ell(c, r * 0.42, -r * 0.72, r * 0.2, r * 0.09, 0.5, pel, osc, 1); circle(c, r * 1.25, -r * 0.35, r * 0.06, '#1a120c');
    glow(c, luz, 8); ell(c, r * 0.84, -r * 0.6, r * 0.075, r * 0.05, 0.3, luz); noGlow(c); circle(c, r * 0.86, -r * 0.6, r * 0.025, '#fff');
    // cornamenta
    for (const s of [0, 1]) {
      const x0 = r * (0.62 + s * 0.1), k = s ? 1 : -1, w = r * 0.07, col = f === 3 ? '#bfeaff' : '#6a4a2a';
      const rama = pts => { linea(c, pts, shade(col, -0.5), w + 2); linea(c, pts, col, w); };
      rama([[x0, -r * 0.8], [x0 + k * r * 0.16, -r * 1.2], [x0 + k * r * 0.5, -r * 1.5], [x0 + k * r * 0.5, -r * 1.85]]);
      rama([[x0 + k * r * 0.16, -r * 1.2], [x0 + k * r * 0.02, -r * 1.62]]); rama([[x0 + k * r * 0.34, -r * 1.36], [x0 + k * r * 0.72, -r * 1.42]]);
      glow(c, luz, 7);
      for (const [x, y] of [[0.5, -1.85], [0.02, -1.62], [0.72, -1.42], [0.5, -1.55], [0.16, -1.25]]) { const X = x0 + k * r * x, Y = r * y; if (f === 3) poly(c, X, Y, r * 0.1, 4, 0.4, '#eafaff', '#5ab8e8', 1); else if (f === 1) { ell(c, X, Y - r * 0.05, r * 0.07, r * 0.13, 0, '#ff8a2a'); ell(c, X, Y - r * 0.03, r * 0.035, r * 0.08, 0, '#fff1a8'); } else for (let q = 0; q < 5; q++) { const a = q * TAU / 5; circle(c, X + Math.cos(a) * r * 0.06, Y + Math.sin(a) * r * 0.06, r * 0.055, flor); } }
      noGlow(c);
    }
    c.restore();
  }
  ART.ciervoEterno = (c, d, r, p) => ciervo(c, d, r, p, 0);
  for (let f = 0; f < 4; f++) ART['ciervoEterno' + f] = (c, d, r, p) => ciervo(c, d, r, p, f);

  // ======================== EL CARTUCHO PERDIDO =========================
  // dibujos de píxeles: cada letra, un color
  function pix(c, rows, pal, r, alto) {
    const n = rows.length, m = rows[0].length, q = r * (alto || 2.2) / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < m; x++) { const k = rows[y][x]; if (k !== '.' && pal[k]) { c.fillStyle = pal[k]; c.fillRect((x - m / 2) * q, (y - n / 2) * q, q + 0.35, q + 0.35); } }
  }
  PD.dib.pix = pix;
  const INV = [['..a.....a..', '...a...a...', '..aaaaaaa..', '.aawaaawaa.', 'aaakaaakaaa', 'aaaaaaaaaaa', 'a.abbbbba.a', 'a.a.....a.a', '...aa.aa...'], ['..a.....a..', 'a..a...a..a', 'a.aaaaaaa.a', 'aaawaaawaaa', 'aaakaaakaaa', '.aaaaaaaaa.', '..abbbbba..', '..a.....a..', '.a.......a.']];
  ART.invasor = (c, d, r, p) => pix(c, INV[p < 0.5 ? 0 : 1], { a: d.color, b: shade(d.color, -0.35), w: '#fff', k: '#0a1a0a' }, r);
  const FAN = [['....aaaa....', '..aaaaaaaa..', '.aaaaaaaaaa.', '.awwaaaawwa.', 'awwwwaawwwwa', 'awwkkaawwkka', 'awwkkaawwkka', 'aawwaaaawwaa', 'aaaaaaaaaaaa', 'aaaaaaaaaaaa', 'aaaaaaaaaaaa', 'aa.aaa.aaa.a'], ['....aaaa....', '..aaaaaaaa..', '.aaaaaaaaaa.', '.awwaaaawwa.', 'awwwwaawwwwa', 'awwkkaawwkka', 'awwkkaawwkka', 'aawwaaaawwaa', 'aaaaaaaaaaaa', 'aaaaaaaaaaaa', 'aaaaaaaaaaaa', '.aaa.aa.aaa.']];
  ART.fantasmin = (c, d, r, p) => { const F = FAN[p < 0.5 ? 0 : 1]; c.globalAlpha = 0.55; c.save(); c.translate(-r * 0.16, 0); pix(c, F, { a: '#5ad8ff', w: '#5ad8ff', k: '#5ad8ff' }, r); c.translate(r * 0.32, 0); pix(c, F, { a: '#ff3a5a', w: '#ff3a5a', k: '#ff3a5a' }, r); c.restore(); c.globalAlpha = 1; pix(c, F, { a: d.color, w: '#fff', k: '#1a2aff' }, r); };
  ART.serpiente = (c, d, r) => pix(c, ['.aaaaaa.', 'aabbbbaa', 'abwkbwka', 'abwwbwwa', 'abbbbbba', 'aabbbbaa', '.aaaaaa.', '...rr...', '..r..r..'], { a: shade(d.color, -0.45), b: d.color, w: '#fff', k: '#14140a', r: d.accent }, r, 2.4);
  ART.serpienteSeg = (c, d, r) => pix(c, ['.aaaa.', 'abbbba', 'abccba', 'abccba', 'abbbba', '.aaaa.'], { a: shade(d.color, -0.45), b: d.color, c: shade(d.color, -0.2) }, r, 1.8);
  const JEFE = [
    '..yy....yy....yy..', '..yyy..yyyy..yyy..', '..yyyyyyyyyyyyyy..', '...yrryybbyyrry...', '..aaaaaaaaaaaaaa..', '.aaaaaaaaaaaaaaaa.',
    '.aawwwaaaaaawwwaa.', '.aawwrwaaaawrwwaa.', '.aawwrwwaawwrwwaa.', '.aaaaaaaaaaaaaaaa.', 'daawkwkwkwkwkwwaad', 'ddakkkkkkkkkkkkadd', 'ddawkwkwkwkwkwwadd', '.daaaaaaaaaaaaaad.',
    '..dccccccccccccd..', '..ddccccccccccdd..', '..ggg........ggg..', '.gggg........gggg.'];
  function jefePix(c, d, r, p, fase) {
    c.save(); c.translate(0, (p < 0.5 ? 0 : -1) * r * 0.05);
    const pal = { y: '#ffd84d', r: '#ff3a5a', b: '#5ad8ff', a: ['#5a2aff', '#c82a8a', '#d81a2a'][fase], d: ['#2a0a9a', '#7a0a5a', '#7a0a14'][fase], w: '#fff', k: '#12061a', c: ['#8a6aff', '#ff6ac8', '#ff8a4a'][fase], g: '#ffb03a' };
    if (fase) { c.globalAlpha = 0.5; c.save(); c.translate(-r * 0.07 * fase, 0); pix(c, JEFE, Object.fromEntries(Object.keys(pal).map(k => [k, '#3affff'])), r, 2.3); c.translate(r * 0.14 * fase, 0); pix(c, JEFE, Object.fromEntries(Object.keys(pal).map(k => [k, '#ff3a5a'])), r, 2.3); c.restore(); c.globalAlpha = 1; }
    pix(c, JEFE, pal, r, 2.3);
    c.restore();
  }
  ART.jefeFinal = (c, d, r, p) => jefePix(c, d, r, p, 0);
  ART.jefeFinal1 = (c, d, r, p) => jefePix(c, d, r, p, 1);
  ART.jefeFinal2 = (c, d, r, p) => jefePix(c, d, r, p, 2);

  Object.assign(EXT, { galleta: 1.75, galleta1: 1.75, galleta2: 1.75, duendeRegalo: 2.25, cascanueces: 2.3, krampus: 1.95, patineta: 1.75, grafitero: 1.75, altavoz: 1.6, djMedianoche: 1.6,
    gomita: 1.6, piruleta: 1.7, chocolatin: 1.6, majestadPastel: 1.6, majestadPastel1: 1.5, majestadPastel2: 1.5, oruga: 1.85, mariposa: 2.3, erizo: 1.6, erizoBola: 1.5, munecoNieve: 2.05,
    ciervoEterno: 2.1, ciervoEterno0: 2.1, ciervoEterno1: 2.1, ciervoEterno2: 2.1, ciervoEterno3: 2.1, invasor: 1.5, fantasmin: 1.5, serpiente: 1.5, serpienteSeg: 1.2, jefeFinal: 1.4, jefeFinal1: 1.5, jefeFinal2: 1.6 });
  for (const s of ['galleta', 'duendeRegalo', 'cascanueces', 'krampus', 'patineta', 'grafitero', 'altavoz', 'djMedianoche', 'gomita', 'piruleta', 'chocolatin', 'majestadPastel', 'erizo', 'munecoNieve', 'ciervoEterno', 'invasor', 'fantasmin', 'serpiente', 'jefeFinal']) RECTO[s] = 1;

  // ============================== DEFENSAS ==============================
  TART.bolanieve = {
    base: D.baseWood, spin: 'aim',
    top(c, s, t) {
      for (const k of [-1, 1]) { circle(c, -s * 0.15, k * s * 0.72, s * 0.3, lg(c, 0, k * s * 0.5, 0, k * s, ['#a87a4a', '#5a3a1e']), '#2a180a', 1); circle(c, -s * 0.15, k * s * 0.72, s * 0.1, '#ffd84d'); }
      const L = s * (1.25 + t[0] * 0.08), w = s * (0.44 + t[0] * 0.03);
      shape(c, [[-s * 0.65, -w * 0.8], [L, -w], [L, w], [-s * 0.65, w * 0.8]], lg(c, 0, -w, 0, w, ['#f0faff', '#8ac0e0', '#3a6a94']), '#16344e', 1.2);
      c.fillStyle = '#e8304a'; for (let i = 0; i < 3; i++) { const x = -s * 0.35 + i * s * 0.55; shape(c, [[x, -w * 0.96], [x + s * 0.17, -w * 0.96], [x + s * 0.28, w * 0.96], [x + s * 0.11, w * 0.96]], '#e8304a'); }
      ell(c, L, 0, s * 0.13, w, 0, '#16344e', '#cfeeff', 1.4);
      const R = s * (0.36 + 0.06 * t[0]); circle(c, L + s * 0.12, 0, R, sg(c, L + s * 0.12, 0, R, '#f0f8ff', 0.4, -0.2), '#8ab0d0', 1);
      circle(c, -s * 0.5, 0, s * 0.5, sg(c, -s * 0.5, 0, s * 0.5, '#eaf4ff', 0.4, -0.25), '#7a9aba', 1.1); ell(c, -s * 0.5, 0, s * 0.18, s * 0.5, 0, '#e8304a', '#7a0a1a', 0.8);
      if (t[1] >= 2) for (let i = 0; i < 3; i++) star(c, -s * 0.5 + Math.cos(i * 2.1) * s * 0.28, Math.sin(i * 2.1) * s * 0.28, 2.8, 1, 6, 0, '#5ac8ff');
      if (t[1] >= 4 || t[0] >= 4) { glow(c, '#9be7ff', 8); poly(c, s * 0.35, 0, s * 0.18, 6, 0, '#eafaff', '#2a8ac8', 1); noGlow(c); }
    }
  };
  TART.fuegos = {
    base: D.baseMetal, spin: 'aim',
    top(c, s, t) {
      const n = t[1] >= 4 ? 5 : t[1] >= 3 ? 2 : t[0] >= 3 ? 3 : 1;
      circle(c, 0, 0, s * 0.72, lg(c, 0, -s, 0, s, ['#5a3a8a', '#24104a']), '#10061e', 1.2);
      for (let i = 0; i < n; i++) {
        const y = (i - (n - 1) / 2) * s * 0.4, L = s * (1.15 - Math.abs(i - (n - 1) / 2) * 0.12), col = ['#ff5ad8', '#3affff', '#ffd84d', '#8aff5a', '#ff7a4a'][i];
        rrect(c, -s * 0.5, y - s * 0.15, L + s * 0.2, s * 0.3, s * 0.06, lg(c, 0, y - s * 0.15, 0, y + s * 0.15, [shade(col, 0.4), col, shade(col, -0.4)]), '#1a0a24', 0.9);
        for (let q = 0; q < 3; q++) { c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(-s * 0.3 + q * s * 0.32, y - s * 0.14, s * 0.1, s * 0.28); }
        shape(c, [[L - s * 0.3, y - s * 0.24], [L + s * 0.12, y], [L - s * 0.3, y + s * 0.24]], '#ff3a4a', '#5a0a14', 0.9);
      }
      curva(c, -s * 0.5, 0, -s * 0.9, -s * 0.3, -s * 0.95, s * 0.1, '#e8d8b0', 1.6); glow(c, '#ffb040', 8); star(c, -s * 0.95, s * 0.12, 4, 1.6, 6, 0, '#fff1a8'); noGlow(c);
      star(c, -s * 0.05, 0, s * 0.3, s * 0.13, 5, 0, '#ffe95a', '#8a5a00', 0.8);
    }
  };
  TART.chicle = {
    base: c => D.baseMetal(c, 17, '#ff8ac8'), spin: 'aim',
    top(c, s, t) {
      rrect(c, s * 0.2, -s * 0.24, s * (0.95 + t[0] * 0.05), s * 0.48, s * 0.14, lg(c, 0, -s * 0.24, 0, s * 0.24, ['#ffd0e8', '#ff6ab0', '#a82a6a']), '#5a0a34', 1); circle(c, s * (1.2 + t[0] * 0.05), 0, s * 0.27, sg(c, s * 1.2, 0, s * 0.27, '#ff9ad0'), '#a82a6a', 1);
      circle(c, -s * 0.1, 0, s * 0.8, '#d82a4a', '#5a0a1a', 1.3);
      circle(c, -s * 0.1, 0, s * 0.64, 'rgba(220,245,255,0.9)', '#8ab0c8', 1);
      const C = ['#ff5a8a', '#ffd84d', '#5ad1ff', '#8ae05a', '#c07bff', '#ff8a3a'];
      for (let i = 0; i < 7; i++) { const a = i * TAU / 6, R = i ? s * 0.38 : 0; circle(c, -s * 0.1 + Math.cos(a) * R, Math.sin(a) * R, s * 0.17, sg(c, -s * 0.1 + Math.cos(a) * R, Math.sin(a) * R, s * 0.17, C[i % 6]), shade(C[i % 6], -0.5), 0.6); }
      spec(c, -s * 0.35, -s * 0.3, s * 0.2, 0.75);
      if (t[1] >= 2) { glow(c, '#ff8ac8', 6); circle(c, s * 1.45, 0, s * (0.2 + 0.05 * t[1]), 'rgba(255,170,215,0.75)', '#ff5aa8', 1); noGlow(c); }
      if (t[0] >= 3) star(c, -s * 0.1, 0, s * 0.95, s * 0.78, 10, 0, null, '#ffd0e8', 1.3);
    }
  };
  TART.guardian = {
    base: D.baseSoil, spin: 'none',
    top(c, s, t) {
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; curva(c, 0, s * 0.3, Math.cos(a) * s * 0.7, s * 0.3 + Math.sin(a) * s * 0.4, Math.cos(a) * s * 1.05, s * 0.45 + Math.sin(a) * s * 0.5, '#5a3a1e', 3); }
      shape(c, [[-s * 0.5, s * 0.6], [-s * 0.42, -s * 0.35], [0, -s * 0.6], [s * 0.42, -s * 0.35], [s * 0.5, s * 0.6]], lg(c, -s * 0.5, 0, s * 0.5, 0, ['#a8784a', '#7a5230', '#4a2e16']), '#24140a', 1.3);
      for (let i = 0; i < 3; i++) curva(c, -s * 0.3 + i * s * 0.3, s * 0.5, -s * 0.24 + i * s * 0.22, 0, -s * 0.2 + i * s * 0.2, -s * 0.3, 'rgba(40,20,5,0.45)', 1);
      glow(c, '#d6ff7a', 7); for (const k of [-1, 1]) ell(c, k * s * 0.18, -s * 0.06, s * 0.1, s * 0.13, k * 0.3, '#eaffb0'); noGlow(c); curva(c, -s * 0.16, s * 0.26, 0, s * 0.36, s * 0.16, s * 0.26, '#24140a', 1.8);
      for (const k of [-1, 1]) { linea(c, [[k * s * 0.36, -s * 0.3], [k * s * 0.72, -s * 0.72]], '#6a4424', 3.4); if (t[0] >= 2) linea(c, [[k * s * 0.55, -s * 0.52], [k * s * 0.95, -s * 0.5]], '#6a4424', 2.6); }
      if (t[1] >= 2) { glow(c, '#8affa0', 6); poly(c, 0, s * 0.05, s * 0.1, 4, 0, '#8affa0', '#1a6a3a', 0.8); noGlow(c); }
    }
  };
  TART.arcade = {
    base: D.baseMetal, spin: 'none',
    top(c, s, t) {
      const col = t[1] >= 4 ? '#ffd84d' : t[0] >= 3 ? '#ff5ad8' : '#3a5aff';
      rrect(c, -s * 0.72, -s * 1.0, s * 1.44, s * 1.9, s * 0.14, lg(c, -s, 0, s, 0, [shade(col, 0.35), col, shade(col, -0.45)]), '#0a0a1e', 1.4);
      glow(c, '#ffe95a', 5); rrect(c, -s * 0.6, -s * 0.92, s * 1.2, s * 0.32, 2, '#ffe95a', '#8a5a00', 0.8); noGlow(c);
      D.pix(c, ['k.k.kkk.k.k', 'k.k.k.k.k.k', 'kkk.kkk..k.'], { k: '#c8203a' }, s * 0.11, 2.2);
      rrect(c, -s * 0.56, -s * 0.52, s * 1.12, s * 0.78, 2, '#05101a', '#1a2a4a', 1.2);
      c.save(); c.translate(0, -s * 0.13); D.pix(c, INV[0], { a: '#5aff6a', b: '#2a9a3a', w: '#fff', k: '#05101a' }, s * 0.24); c.restore();
      shape(c, [[-s * 0.66, s * 0.34], [s * 0.66, s * 0.34], [s * 0.78, s * 0.72], [-s * 0.78, s * 0.72]], lg(c, 0, s * 0.3, 0, s * 0.7, ['#4a4a6a', '#1e1e34']), '#0a0a1e', 1);
      linea(c, [[-s * 0.36, s * 0.55], [-s * 0.42, s * 0.36]], '#c8d0e0', 2.2); circle(c, -s * 0.42, s * 0.34, s * 0.12, '#ff3a4a', '#5a0a14', 0.7);
      for (let i = 0; i < 2 + Math.min(1, t[1]); i++) circle(c, s * (0.02 + i * 0.24), s * (0.56 - (i % 2) * 0.1), s * 0.09, ['#ffe95a', '#5aff6a', '#5ad8ff'][i], '#0a0a1e', 0.7);
    }
  };
  PD.figuras5 = { RECTO, INV, linea, curva };
})();
